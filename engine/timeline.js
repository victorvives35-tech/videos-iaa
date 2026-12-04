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
