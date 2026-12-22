// SHORTS KIT — builds a vertical Short (1080×1920, under a minute) as a re-edit of the film.
//
// A Short is a list of CLIPS, each a stretch of film time. Picture and sound effects of a clip are always taken together, and so is the
// film narration unless the clip says otherwise, so everything stays in sync by construction. Every film shot is re-framed for 9:16
// (same camera position, new aim and lens); its 16:9 overlay is dropped, kept or remapped, and the Short adds its own title, a pinned
// header and word-by-word captions. Extra narration lines recorded for a Short (script/tts_short.py) are laid over silent clips.
//
//   clip   { a, b }            film seconds (picture + effects + narration)
//          { va, vb }          the part of a…b whose film narration is kept (default all; va = vb → none)
//          { shot: 'id' }      render the whole clip with this one film shot, even before its start or after its end (a pre-roll or a hold)
//          { rate }            film seconds per Short second (default 1; only for clips without narration)
//   view   per film shot id:   { k, cx, cy, ov, fade, mute, hide, place, under, extra, sfx(fs) }
//          k       fraction of the film frame's width that the 9:16 frame shows        cx, cy  film-frame point (−1…1) it is centred on
//          ov      the film shot's own overlay: 'drop' | 'keep' (as queued) | 'fit' (scaled and moved with the re-framed picture) | [scale, dx, dy]
//          fade    false: ignore the film's fade in that shot
//          hide    names of set pieces to leave out (they would sit behind the Short's own labels)
//          under   (S, t, R, fs) drawn below the film shot's own overlay (a backdrop for a shot that is all 2-D)      extra   the same, drawn above it
//          place   (x, y, dist) => [x, y]: where a 3D card that the film pins to a screen position goes in the vertical frame
//          mute    names of film sound effects to leave out                            (k, cx, cy may be functions of the shot's local time)
import { THREE, W, H, clamp, ease, lerp, bump } from '../engine/core.js';
import { TL, at } from '../engine/timeline.js';
import { FONT, drawAIFace } from '../engine/overlay.js';
import * as ui from '../engine/ui.js';
import { shots as FILM } from './film.js';
import { LINES } from './shortlines.gen.js';

if (W !== 1080) throw new Error('Shorts are vertical programmes: run the tools with VERT=1');
export const MINT = ui.UI.mint, YELLOW = '#ffe14a', INK = '#141230', CAP_Y = 1262;
export const film = (id) => { const f = FILM.find((x) => x.id === id); if (!f) throw new Error(`no film shot “${id}”`); return f; };
/** time of a spoken phrase, local to a film shot */
export const loc = (fs, id, phrase, n = 1, edge = 's') => at(id, phrase, n, edge) - fs.start;
/** eased keyframes [[t, value], …] */
export const kfe = (t, pts) => { for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], ease.inOut(clamp((t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])))); return pts[pts.length - 1][1]; };
/** run fn (which queues overlay drawings) and wrap everything it queued in a canvas transform */
export function wrap(S, pre, fn) { const q0 = S.ov.q.length; fn(); for (const d of S.ov.q.splice(q0)) S.ov.add((c) => { c.save(); pre(c); d(c); c.restore(); }); }

/** re-aim and re-lens the film camera: the 9:16 frame shows the fraction k of the film frame's width, centred on the film-frame point (cx, cy) */
function reframe(st, v, tl) {
  const c = st.camera, val = (x) => (typeof x === 'function' ? x(tl) : x), k = val(v.k), cx = val(v.cx), cy = val(v.cy), th = Math.tan(c.fov * Math.PI / 360);
  if (cx || cy) {
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(c.quaternion), dir = new THREE.Vector3(cx * th * 16 / 9, cy * th, -1).normalize().applyQuaternion(c.quaternion);
    c.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(fwd, dir));
  }
  c.fov = 2 * Math.atan(k * (256 / 81) * th) * 180 / Math.PI; c.updateProjectionMatrix(); c.updateMatrixWorld(true);
}
const DEF = { k: 0.52, cx: 0, cy: -0.22, ov: 'drop' };
const tidy = (w) => w.replace(/^"/, '“').replace(/"([.,?!]*)$/, '”$1').replace(/\.\.\.$/, '…').replace(/[.,:;]+$/, '');

export function makeShort(cfg) {
  // ───────────── the cut ─────────────
  const clips = cfg.clips.map((c) => ({ ...c }));
  let total = 0;
  for (const c of clips) {
    c.rate = c.rate || 1; c.va = c.va ?? c.a; c.vb = c.vb ?? c.b; c.s = total; c.len = (c.b - c.a) / c.rate; total += c.len;
    if ((c.rate !== 1 || c.shot) && c.vb - c.va > 1e-6 && (c.rate !== 1 || c.va < film(c.shot).start - 1e-6)) throw new Error('a re-timed or pre-rolled clip cannot keep the film narration: set va = vb');
  }
  const END = total;
  const clipAt = (T) => clips.find((c) => T >= c.s - 1e-6 && T < c.s + c.len - 1e-6) || clips[clips.length - 1];
  /** film seconds → Short seconds */
  const toShort = (f) => { const c = clips.find((x) => f >= x.a - 1e-6 && f < x.b + 1e-6); if (!c) throw new Error(`film time ${f.toFixed(2)} is not in the Short`); return c.s + (f - c.a) / c.rate; };

  // picture: one piece per (clip × film shot); slivers shorter than 0.3 s at the ends of a clip are swallowed by the piece before them
  const pieces = [];
  for (const c of clips) {
    const mine = [];
    if (c.shot) { const fs = film(c.shot); mine.push({ fs, clip: c, in: c.a - fs.start, start: c.s, end: c.s + c.len }); }
    else for (const fs of FILM) { const i0 = Math.max(c.a, fs.start), i1 = Math.min(c.b, fs.end); if (i1 - i0 > 1e-6) mine.push({ fs, clip: c, in: i0 - fs.start, start: c.s + (i0 - c.a) / c.rate, end: c.s + (i1 - c.a) / c.rate }); }
    mine.forEach((p, i) => { const prev = pieces[pieces.length - 1]; if (p.end - p.start < 0.3 && prev && (i === 0 || i === mine.length - 1)) prev.end = p.end; else pieces.push(p); });
  }

  // ───────────── narration that survives the cut, in Short time ─────────────
  const WORDS = [];
  for (const c of clips) if (c.vb - c.va > 1e-6) for (const id of Object.keys(TL.beats)) for (const [w, s0, e0] of TL.beats[id].words)
    if (s0 >= c.va - 0.02 && s0 < c.vb - 0.05) WORDS.push({ w, s: c.s + s0 - c.a, e: c.s + Math.min(e0, c.vb) - c.a, clip: c });
  const lines = (cfg.lines || []).map((l) => { const L = LINES[l.id]; if (!L) throw new Error(`no recorded line “${l.id}” (script/tts_short.py)`); return { ...l, file: L.file, end: l.t + L.speech[1] }; });
  for (const l of lines) for (const [w, s0, e0] of LINES[l.id].words) WORDS.push({ w, s: l.t + s0, e: l.t + e0, clip: clipAt(l.t + s0) });
  WORDS.sort((x, y) => x.s - y.s);

  // ───────────── captions: cards broken by hand ( | = next card), checked word by word against the narration ─────────────
  const CHUNKS = [];
  { const cap = WORDS.filter((x) => x.s >= (cfg.captionsFrom || 0) - 0.05), cards = cfg.cards.split('|').map((x) => x.trim().split(/\s+/)); let i = 0;
    for (const card of cards) {
      const ws = cap.slice(i, i + card.length); i += card.length;
      if (ws.length !== card.length || ws.some((x, k) => x.w !== card[k])) throw new Error(`captions: card “${card.join(' ')}” does not match the narration “${ws.map((x) => x.w).join(' ')}”`);
      CHUNKS.push({ words: ws.map((x) => ({ ...x, txt: tidy(x.w) })) });
    }
    if (i !== cap.length) throw new Error(`captions: ${cap.length - i} narration words have no card: ${cap.slice(i).map((x) => x.w).join(' ')}`);
    CHUNKS.forEach((c, k) => {                              // a card stays until the next one of the same clip, but never across a cut to another part of the film
      c.t0 = c.words[0].s - 0.06; const last = c.words[c.words.length - 1], nx = CHUNKS[k + 1], cut = last.clip.s + last.clip.len;
      c.t1 = nx && nx.words[0].clip === last.clip && nx.words[0].s - 0.06 - last.e < 0.7 ? nx.words[0].s - 0.06 : Math.min(last.e + 0.4, Math.max(last.e + 0.05, cut - 0.1));
      if (nx) c.t1 = Math.min(c.t1, nx.words[0].s - 0.06);
      for (const p of pieces.slice(1)) if (p.start > last.s + 0.3 && p.start < c.t1 && p.start > c.t1 - 0.3) c.t1 = p.start - 0.02;   // …nor for a few frames into the next shot
    });
  }
  function captions(S, T) {
    const ch = CHUNKS.find((c) => T >= c.t0 && T < c.t1); if (!ch) return;
    S.ov.add((c) => {
      let size = 100; c.font = `900 ${size}px ${FONT}`;
      let wd = ch.words.map((w) => c.measureText(w.txt).width), gap = size * 0.34, tot = wd.reduce((a, b) => a + b, 0) + gap * (wd.length - 1);
      if (tot > 830) { const f = 830 / tot; size *= f; gap *= f; tot = 830; wd = wd.map((x) => x * f); c.font = `900 ${size}px ${FONT}`; }
      const k = ease.outBack(clamp((T - ch.t0) / 0.13));
      c.save(); c.translate(W / 2, CAP_Y); c.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); c.globalAlpha = clamp((T - ch.t0) / 0.05);
      c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineJoin = 'round';
      let x = -tot / 2;
      ch.words.forEach((w, i) => {
        const nx = ch.words[i + 1], on = T >= w.s - 0.05 && (!nx || T < nx.s - 0.05), b = on ? 1 + 0.1 * (1 - clamp((T - w.s + 0.05) / 0.18)) : 1;   // a quick bump, then back to size
        c.save(); c.translate(x + wd[i] / 2, 0); c.scale(b, b);
        c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.lineWidth = size * 0.22; c.strokeStyle = INK; c.strokeText(w.txt, 0, 0);
        c.shadowColor = 'transparent'; c.fillStyle = on ? YELLOW : '#fff'; c.fillText(w.txt, 0, 0); c.restore();
        x += wd[i] + gap;
      });
      c.restore();
    });
  }

  // ───────────── the title: big on the very first frame, then pinned as a small header for the rest of the Short ─────────────
  const title = cfg.title;
  function bigTitle(S, T) {
    const out = clamp((T - title.end + 0.14) / 0.14); if (out >= 1) return;
    S.ov.add((c) => {
      const bottom = title.lines[title.lines.length - 1].y + 260, g = c.createLinearGradient(0, 0, 0, bottom); g.addColorStop(0, 'rgba(12,10,36,0.66)'); g.addColorStop(0.72, 'rgba(12,10,36,0.34)'); g.addColorStop(1, 'rgba(12,10,36,0)');
      c.save(); c.globalAlpha = 1 - out; c.fillStyle = g; c.fillRect(0, 0, W, bottom); c.restore();
      c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineJoin = 'round';
      title.lines.forEach((l, li) => {
        c.font = `900 ${l.size}px ${FONT}`; const words = l.text.split(' '), sp = l.size * 0.31, wd = words.map((x) => c.measureText(x).width); let x = W / 2 - (wd.reduce((a, b) => a + b, 0) + sp * (wd.length - 1)) / 2;
        const s = (1 + 0.06 * (1 - ease.out(clamp(T / 0.3)))) * (1 + 0.05 * bump(T, 0.35 + li * 0.12, 0.3)) * (1 - 0.25 * out);
        words.forEach((w, i) => {
          c.save(); c.translate(x + wd[i] / 2, l.y - 60 * out); c.scale(s, s); c.globalAlpha = 1 - out;
          c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 22; c.shadowOffsetY = 9; c.lineWidth = l.size * 0.2; c.strokeStyle = INK; c.strokeText(w, 0, 0);
          c.shadowColor = 'transparent'; c.fillStyle = (l.hi || []).includes(w) ? (l.color || MINT) : '#fff'; c.fillText(w, 0, 0); c.restore();
          x += wd[i] + sp;
        });
      });
    });
    if (title.tag) ui.tag(S, T, { text: title.tag, icon: 'star', x: 540, y: title.tagY, t0: 0.5, t1: title.end - 0.2, size: 44 });      // honesty rule: this is fiction
  }
  function header(S, T) {
    const k = clamp((T - title.end + 0.06) / 0.22); if (!title.header || k <= 0) return;
    S.ov.add((c) => {
      c.font = `800 42px ${FONT}`; const tw = c.measureText(title.header).width, w = tw + 124, h = 76, y = 172, s = ease.outBack(k);
      c.save(); c.translate(W / 2, y); c.scale(s, s); c.globalAlpha = clamp(k * 2.5);
      c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 18; c.shadowOffsetY = 6; c.fillStyle = 'rgba(18,16,48,0.86)'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.fill();
      c.shadowColor = 'transparent'; drawAIFace(c, -w / 2 + 44, 0, 46, {});
      c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(title.header, -w / 2 + 84, 2); c.restore();
    });
  }
  function hud(S, T) { if (T < title.end) bigTitle(S, T); header(S, T); captions(S, T); if (cfg.hud) cfg.hud(S, T); }

  // ───────────── the programme ─────────────
  const seen = {}, mySfx = typeof cfg.sfx === 'function' ? cfg.sfx({ clips, END, toShort }) : (cfg.sfx || []);
  const shots = pieces.map((p) => {
    const fs = p.fs, c = p.clip, v = { ...DEF, ...(cfg.def || {}), ...((cfg.view || {})[fs.id] || {}), ...((c.view || {})[fs.id] || {}) }, dur = fs.end - fs.start, len = p.end - p.start, lenF = len * c.rate;
    const ctx = (S, tl) => ({ ...S, dur, shot: fs, T: fs.start + tl });
    const sfx = [];
    for (const [t0, name, o] of [...(fs.sfx || []), ...(v.sfx ? v.sfx(fs) : [])]) {
      if ((v.mute || []).includes(name)) continue;
      const running = o && o.dur && t0 < p.in && t0 + o.dur > p.in + 0.3;                         // an ambience that started before we cut in
      if (!running && (t0 < p.in - 0.03 || t0 >= p.in + lenF - 0.02)) continue;
      const t1 = Math.max(0, t0 - p.in) / c.rate;
      sfx.push([t1, name, o && o.dur ? { ...o, dur: Math.min((o.dur - (running ? p.in - t0 : 0)) / c.rate, len - t1 + 0.15) } : o]);
    }
    for (const [T, name, o] of mySfx) if (T >= p.start - 1e-6 && T < p.end - 1e-6) sfx.push([T - p.start, name, o]);
    seen[fs.id] = (seen[fs.id] || 0) + 1;
    return {
      id: seen[fs.id] > 1 ? `${fs.id}+${seen[fs.id] - 1}` : fs.id, start: p.start, end: p.end, sfx, doc: fs.doc || null,
      build(S) {
        S.stage._ff = 35; const R = fs.build ? fs.build(ctx(S, p.in)) : {};
        if (v.hide) S.scene.traverse((o) => { if (v.hide.includes(o.name)) o.visible = false; });
        return R;
      },
      update(S, t, R) {
        const tl = p.in + t * c.rate, st = S.stage, cam0 = st.cam, proj0 = st.project, val = (x) => (typeof x === 'function' ? x(tl) : x);
        if (v.under) v.under(S, tl, R, fs, p.start + t);
        const q0 = S.ov.q.length;
        // 'fit': where a point of the film's 1920×1080 overlay lands once the picture has been re-framed
        const m = v.ov === 'fit' ? [0.5625 / val(v.k), 540 - 540 * (1 + val(v.cx)) / val(v.k), 960 - 303.75 * (1 - val(v.cy)) / val(v.k)] : v.ov;
        st.cam = function (pos, target, fov, roll, up) { st._ff = fov || st._ff; cam0.call(st, pos, target, st._ff, roll, up); reframe(st, v, tl); };
        if (Array.isArray(m)) st.project = function (x) { const r = proj0.call(st, x); return [(r[0] - m[1]) / m[0], (r[1] - m[2]) / m[0], r[2]]; };
        const s2w0 = st.screenToWorld;
        if (v.place || Array.isArray(m)) st.screenToWorld = function (x, y, d) { const q = v.place ? v.place(x, y, d, tl) : [x * m[0] + m[1], y * m[0] + m[2]]; return s2w0.call(st, q[0], q[1], d); };
        try { fs.update(ctx(S, tl), tl, R); } finally { delete st.cam; delete st.project; delete st.screenToWorld; }
        const mine = S.ov.q.splice(q0);
        if (m === 'keep') S.ov.q.push(...mine);
        else if (Array.isArray(m)) for (const d of mine) S.ov.add((cx) => { cx.save(); cx.translate(m[1], m[2]); cx.scale(m[0], m[0]); d(cx); cx.restore(); });
        if (v.fade === false) S.ov.fade = 0;
        if (v.extra) v.extra(S, tl, R, fs, p.start + t);
        hud(S, p.start + t);
      },
    };
  });

  const k = { clips, END, toShort, WORDS };
  const lastword = WORDS.length ? Math.max(...WORDS.map((x) => x.e)) : END;
  /** for the sound mix (src/audio/mix_short.py) */
  const META = {
    total: END,
    clips: clips.map((c) => ({ a: c.a, b: c.b, va: c.va, vb: c.vb, s: c.s, rate: c.rate })),
    lines: lines.map((l) => ({ id: l.id, file: l.file, t: l.t })),
    music: typeof cfg.music === 'function' ? cfg.music(k) : cfg.music,
    lastword: typeof cfg.musicEnd === 'function' ? cfg.musicEnd(k) : (cfg.musicEnd ?? lastword),
    words: WORDS.map((x) => [x.w, +x.s.toFixed(3), +x.e.toFixed(3)]),
    captions: CHUNKS.map((c) => [c.words.map((x) => x.txt).join(' '), +c.t0.toFixed(2), +c.t1.toFixed(2)]),
    pieces: pieces.map((p, i) => [shots[i].id, +p.start.toFixed(3), +p.end.toFixed(3), +p.in.toFixed(3)]),
  };
  return { shots, META, END, toShort, clips, WORDS };
}
