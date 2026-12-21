// Pure timeline logic, shared by the browser engine and the Node build scripts.
// A timeline comes from scripts/tts.mjs: words with times plus cues anchored to words.

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// How fast simulated time runs for each time cue, and how long the change takes.
export const TIME_MODES = {
  run:    { scale: 1,     ramp: 0.2,  label: '▶ EN MARCHA' },
  play:   { scale: 1,     ramp: 0.25, label: '▶ EN MARCHA' },
  freeze: { scale: 0,     ramp: 0.14, label: '❚❚ PARADO' },
  rewind: { scale: -0.45, ramp: 0.18, label: '◀◀ REBOBINANDO' },
  slip:   { scale: 0.05,  ramp: 0.5,  label: '▶ SE ESCAPA' },
  slow:   { scale: 0.25,  ramp: 0.3,  label: '▶ CÁMARA LENTA' },
};

export class Timeline {
  constructor(raw) {
    this.raw = raw;
    this.duration = raw.duration;
    this.words = raw.words;
    this.cues = [...raw.cues].sort((a, b) => a.t - b.t);
    this.chars = raw.chars || [];
    this.settings = raw.settings || {};

    // time-scale segments
    this.timeSegs = [{ t: 0, mode: 'run', ...TIME_MODES.run, from: 1 }];
    for (const c of this.cues) {
      if (TIME_MODES[c.name]) {
        // a mode can carry its own speed, e.g. {slow:0.1}
        const m = { ...TIME_MODES[c.name] };
        if (c.arg && !isNaN(+c.arg)) m.scale = +c.arg;
        const from = this._scaleRaw(c.t);
        this.timeSegs.push({ t: c.t, mode: c.name, ...m, from });
      }
    }
    // gravity segments: 1 = normal, 0 = off
    this.gravSegs = this._toggle('nograv', 'grav', 0);
    this.debugSegs = this._toggle('debug', 'nodebug', 0);
    this.codeSegs = this._toggle('code', 'nocode', 0);
    this.commentSegs = this._toggle('comment', 'nocomment', 0);
    this.hudSegs = this._list('hud', 'on');
    this.shots = this._list('cam', 'hero');
    this.exprs = this._list('expr', 'shock');
    this.poses = this._list('pose', 'run');
    this.booms = this.cues.filter((c) => c.name === 'boom').map((c) => c.t);
    this.walkSegs = this._toggle('walk', 'stop', 0);
    this.docSegs = this._toggle('doc', 'nodoc', 0);
    this.spins = this.cues.filter((c) => c.name === 'spin').map((c) => c.t);
    // story mode draws its own cards (engine/cards.js)
    this.cards = this.settings.engine === 'story' ? [] : this.cues.filter((c) => c.name === 'card').map((c) => ({ t: c.t, key: c.arg }));
    const w = this.cues.find((c) => c.name === 'walk'), st = this.cues.find((c) => c.name === 'stop');
    this.walk = w ? { t0: w.t, t1: st ? st.t : w.t + 2 } : null;
    this.firstFreeze = (this.cues.find((c) => c.name === 'freeze') || { t: 0.6 }).t;
    // story overlays: editable guion.txt, viewers chart, white flashes
    const times = (n) => this.cues.filter((c) => c.name === n).map((c) => c.t);
    this.docMarks = times('docmark'); this.docDels = times('docdel'); this.docAdds = times('docadd');
    this.flashes = times('flash');
    this.retSegs = [{ t: -1, v: null }];
    for (const c of this.cues) {
      if (c.name === 'retention') this.retSegs.push({ t: c.t, v: c.arg || 'down' });
      if (c.name === 'noretention') this.retSegs.push({ t: c.t, v: null });
    }

    // integrate simulated time with a fine fixed step for lookups
    this.HZ = 480;
    const n = Math.ceil((this.duration + 0.5) * this.HZ) + 2;
    this.simTable = new Float64Array(n);
    let s = 0;
    for (let i = 0; i < n; i++) {
      this.simTable[i] = s;
      const t = (i + 0.5) / this.HZ;
      s += this.scaleAt(t) / this.HZ;
    }

    // visemes: mouth openness sampled at 100 Hz from character alignment
    this.VHZ = 100;
    const vn = Math.ceil((this.duration + 0.5) * this.VHZ);
    const raw2 = new Float32Array(vn);
    for (const ch of this.chars) {
      const c = ch.c.toLowerCase();
      let v = 0;
      if ('aá'.includes(c)) v = 1;
      else if ('eéoóíi'.includes(c)) v = 0.75;
      else if ('uú'.includes(c)) v = 0.55;
      else if ('mbp'.includes(c)) v = 0.0;
      else if (/[a-zñ]/.test(c)) v = 0.35;
      else continue;
      const i0 = Math.floor(ch.start * this.VHZ), i1 = Math.ceil(ch.end * this.VHZ);
      for (let i = i0; i <= i1 && i < vn; i++) if (i >= 0) raw2[i] = Math.max(raw2[i], v);
    }
    // light smoothing
    this.visemes = new Float32Array(vn);
    for (let i = 0; i < vn; i++) {
      let acc = 0, w = 0;
      for (let k = -3; k <= 3; k++) {
        const j = i + k; if (j < 0 || j >= vn) continue;
        const ww = 1 - Math.abs(k) / 4; acc += raw2[j] * ww; w += ww;
      }
      this.visemes[i] = acc / w;
    }
    this.captions = buildCaptions(this.words);
    // motor 2: each caption chunk appears 2 frames before its first word is heard (the eye reads a beat ahead of the ear;
    // on the exact frame it looks late) and leaves 2 frames earlier, so the chunks keep their order and their gaps.
    // A chunk whose first word opens a shot ({cam} cue on it, or up to 2 frames before it) appears with the cut instead:
    // 2 frames early it would flash over the end of the previous shot (a stutter on every cut). A chunk that ran up to
    // the next one still hands over on the frame the next one appears.
    if (+(raw.settings?.motor || 1) >= 2) {
      const LEAD = 0.067, cuts = this.cues.filter((c) => c.name === 'cam').map((c) => c.t), orig = this.captions.map((c) => c.start);
      for (const c of this.captions) { const k = cuts.find((x) => x > c.start - LEAD - 1e-6 && x <= c.start + 1e-3); c.start = k ?? c.start - LEAD; }
      for (let i = 0; i < this.captions.length; i++) {
        const c = this.captions[i], n = this.captions[i + 1];
        c.until = n && Math.abs(c.until - orig[i + 1]) < 1e-9 ? n.start : c.until - LEAD;
      }
    }
  }

  _toggle(on, off, init) {
    const segs = [{ t: -1, v: init }];
    for (const c of this.cues) {
      if (c.name === on) segs.push({ t: c.t, v: 1 });
      if (c.name === off) segs.push({ t: c.t, v: 0 });
    }
    return segs;
  }
  _list(name, def) {
    const out = [{ t: -1, v: def }];
    for (const c of this.cues) if (c.name === name) out.push({ t: c.t, v: c.arg || def });
    return out;
  }
  // current segment of a list and the time since it started
  at(list, t) {
    let cur = list[0], prev = null;
    for (const s of list) { if (s.t <= t) { prev = cur; cur = s; } else break; }
    return { v: cur.v, since: t - cur.t, t0: cur.t, prev: prev ? prev.v : cur.v, seg: cur };
  }
  // 0..1 blend of a toggle, with a ramp
  toggle(list, t, ramp = 0.2) {
    const a = this.at(list, t);
    const k = smooth(a.since / ramp);
    return lerp(a.prev, a.v, k);
  }
  _scaleRaw(t) {
    let seg = null;
    for (const s of this.timeSegs || []) if (s.t <= t) seg = s;
    if (!seg) return 1;
    return lerp(seg.from, seg.scale, smooth((t - seg.t) / seg.ramp));
  }
  scaleAt(t) { return this._scaleRaw(t); }
  timeMode(t) {
    let seg = this.timeSegs[0];
    for (const s of this.timeSegs) if (s.t <= t) seg = s;
    return seg;
  }
  simTime(t) {
    const x = clamp(t * this.HZ, 0, this.simTable.length - 1.001);
    const i = Math.floor(x), f = x - i;
    return lerp(this.simTable[i], this.simTable[i + 1], f);
  }
  gravity(t) { return 1 - this.toggle(this.gravSegs, t, 0.3); }
  mouth(t) {
    const x = t * this.VHZ; const i = Math.floor(x);
    if (i < 0 || i + 1 >= this.visemes.length) return 0;
    return lerp(this.visemes[i], this.visemes[i + 1], x - i);
  }
  speaking(t) {
    for (const w of this.words) if (t >= w.start - 0.05 && t <= w.end + 0.1) return 1;
    return 0;
  }
  // C3 lip sync: { open 0..1, round 0..1 } at time t. With raw.env (the voice amplitude, 100 Hz uint8 on the timeline
  // clock, written by scripts/tts.mjs) the opening follows the real voice, shaped by the visemes; m/b/p close the lips
  // and o/u round them. Without env it falls back to the visemes (tl.mouth). Built on first use; tl.mouth is unchanged.
  lips(t) {
    if (!this._lips) this._lipsInit();
    const L = this._lips, x = t * this.VHZ, i = Math.floor(x);
    if (i < 0 || i + 1 >= L.open.length) return { open: 0, round: 0 };
    const f = x - i;
    return { open: lerp(L.open[i], L.open[i + 1], f), round: lerp(L.round[i], L.round[i + 1], f) };
  }
  _lipsInit() {
    const n = this.visemes.length, open = new Float32Array(n), round = new Float32Array(n), shut = new Uint8Array(n), rr = new Float32Array(n);
    for (const ch of this.chars) {
      const c = (ch.c || '').toLowerCase(), i0 = Math.floor(ch.start * this.VHZ), i1 = Math.ceil(ch.end * this.VHZ);
      const r = 'oó'.includes(c) ? 0.6 : 'uú'.includes(c) ? 1 : 0, m = 'mbp'.includes(c);
      // a bilabial closes the lips over the middle of its span
      const a = m ? Math.round(lerp(i0, i1, 0.2)) : i0, b = m ? Math.round(lerp(i0, i1, 0.8)) : i1;
      for (let i = Math.max(0, a); i <= b && i < n; i++) { if (m) shut[i] = 1; if (r) rr[i] = Math.max(rr[i], r); }
    }
    for (let i = 0; i < n; i++) {
      let acc = 0, w = 0;
      for (let k = -4; k <= 4; k++) { const j = i + k; if (j < 0 || j >= n) continue; const ww = 1 - Math.abs(k) / 5; acc += rr[j] * ww; w += ww; }
      round[i] = acc / w;
    }
    const env = this.raw.env && Array.isArray(this.raw.env.data) && this.raw.env.data.length ? this.raw.env : null;
    const er = env ? (env.rate || 100) : 100;
    const envAt = (tt) => { const x = tt * er, j = Math.floor(x); if (j < 0 || j + 1 >= env.data.length) return 0; return lerp(env.data[j], env.data[j + 1], x - j) / 255; };
    for (let i = 0; i < n; i++) {
      const vis = this.visemes[i];
      // the mouth shape leads the sound by ~30 ms
      let o = env ? Math.max(0, Math.pow(envAt(i / this.VHZ + 0.03), 0.7) - 0.14) / 0.86 * (0.45 + 0.55 * Math.min(1, vis * 1.4)) : vis;
      if (shut[i]) o = Math.min(o, 0.02);
      open[i] = clamp(o, 0, 1);
    }
    this._lips = { open, round };
  }
  caption(t) {
    let cur = null;
    for (const c of this.captions) { if (c.start <= t && t < c.until) cur = c; }
    return cur;
  }
}

// Group words into short caption chunks (1–3 words), like vertical-video captions.
export function buildCaptions(words) {
  const out = [];
  let chunk = null;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const punct = /[.,!?…:;]$/.test(w.text);
    if (!chunk) chunk = { words: [w], start: w.start, end: w.end };
    else chunk.words.push(w), (chunk.end = w.end);
    const dur = chunk.end - chunk.start;
    const next = words[i + 1];
    const letters = chunk.words.map((x) => x.text).join(' ').length;
    const close = punct || !next || chunk.words.length >= 3 || dur > 0.42 || letters > 12 ||
      (next && (next.hl !== w.hl)) || (next && next.text.length + letters > 14);
    if (close) { out.push(chunk); chunk = null; }
  }
  for (let i = 0; i < out.length; i++) {
    const nxt = out[i + 1];
    out[i].until = nxt ? nxt.start : out[i].end + 0.6;
    if (nxt && nxt.start - out[i].end > 0.6) out[i].until = out[i].end + 0.35;
    out[i].text = out[i].words.map((w) => w.text).join(' ');
    out[i].id = i;
  }
  return out;
}

// Motor 3, TIMEBASE 2 (scripts/tts.mjs): a story written on the motor 2 timeline runs on that clock (t2) while the video
// plays the motor 3 one (t, the voice with its silences trimmed tighter). knots = [[t, t2], ...] at every word's start and
// end and every cue (increasing on both). Inside a word both clocks run together (rate 1: the lips, the beats and every
// mark on a word stay on it); a trimmed gap runs faster on the story clock, with a smooth speed-up that is back to rate 1
// at both ends (no jolt where the words start and stop). fwd(t) = t2, inv(t2) = t, rate(t) = dt2/dt.
export class Clock {
  constructor(knots, d, d2) {
    const K = (knots || []).map(([a, b]) => [+a, +b]).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
    if (!K.length || K[0][0] > 1e-9 || K[0][1] > 1e-9) K.unshift([0, 0]);
    const L = K[K.length - 1];
    if (d > L[0] + 1e-6 && d2 > L[1] + 1e-6) K.push([d, d2]);
    this.K = K; this.R = 0.3; this.Hk = 1 / (1 - this.R);
    // each piece: the trimmed time E, and plain linear when the smooth profile would nearly stop the story clock
    this.P = [];
    for (let i = 0; i + 1 < K.length; i++) {
      const d3 = K[i + 1][0] - K[i][0], d2_ = K[i + 1][1] - K[i][1], E = d2_ - d3;
      this.P.push({ d3, d2: d2_, E, lin: Math.abs(E) < 1e-9 || 1 + this.Hk * E / d3 < 0.25 });
    }
  }
  _find(x, s) { const K = this.K; let lo = 0, hi = K.length - 1; if (x <= K[0][s]) return -1; if (x >= K[hi][s]) return hi; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (K[m][s] <= x) lo = m; else hi = m; } return lo; }
  // the share of the trimmed time spent by u (0..1): flat rate in the middle, smoothstep ramps of R at both ends
  _G(u) {
    const R = this.R, S = (x) => x * x * x - x * x * x * x / 2;
    if (u <= 0) return 0; if (u >= 1) return 1;
    if (u < R) return this.Hk * R * S(u / R);
    if (u > 1 - R) return this.Hk * (1 - R - R * S((1 - u) / R));
    return this.Hk * (R / 2 + u - R);
  }
  _g(u) { const R = this.R, ss = (x) => x * x * (3 - 2 * x); return u <= 0 || u >= 1 ? 0 : this.Hk * (u < R ? ss(u / R) : u > 1 - R ? ss((1 - u) / R) : 1); }
  fwd(t) {
    const i = this._find(t, 0), K = this.K;
    if (i < 0) return t;
    if (i >= this.P.length) return K[K.length - 1][1] + (t - K[K.length - 1][0]);
    const p = this.P[i], s = t - K[i][0];
    if (s <= 0) return K[i][1];
    return K[i][1] + (p.lin ? s * p.d2 / p.d3 : s + p.E * this._G(s / p.d3));
  }
  inv(t2) {
    const i = this._find(t2, 1), K = this.K;
    if (i < 0) return t2;
    if (i >= this.P.length) return K[K.length - 1][0] + (t2 - K[K.length - 1][1]);
    const p = this.P[i], y = t2 - K[i][1];
    if (y <= 0) return K[i][0];
    if (p.lin) return K[i][0] + y * p.d3 / p.d2;
    let lo = 0, hi = p.d3;   // s + E G(s / d3) = y, increasing in s
    for (let k = 0; k < 48 && hi - lo > 1e-10; k++) { const m = (lo + hi) / 2; if (m + p.E * this._G(m / p.d3) < y) lo = m; else hi = m; }
    return K[i][0] + (lo + hi) / 2;
  }
  rate(t) {
    const i = this._find(t, 0);
    if (i < 0 || i >= this.P.length) return 1;
    const p = this.P[i]; return p.lin ? p.d2 / p.d3 : 1 + p.E / p.d3 * this._g((t - this.K[i][0]) / p.d3);
  }
}
