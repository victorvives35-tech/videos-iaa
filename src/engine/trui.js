// trui.js — the translator's graphic language (film 2: "What Happens When AI Lets Animals Talk?"). 2-D only, same conventions as ui.js:
//   A) overlay widgets   name(S, t, opts)            → queue drawings on S.ov (pixels, frame = W×H = 1920×1080)
//   B) pictograms        drawSpecies / paw / pigeonScript / drawChip / drawWave / drawAppIcon   (plain ctx helpers)
//   C) screen painters   draw*(ctx, w, h, opts)      → inside canvasTex(...).redraw or ui.holo({ draw }) (phones, laptops, cards)
// Everything is a PURE function of `t` (seconds since the shot started) and its options: frames render out of order.
// Docs: docs/api/trui.md · catalogue: docs/api/img/trui_*.jpg · gallery: src/shots/gallery_trui.js
import { W, H, clamp, lerp, ease, bump, pop, wobble, hash, noise1 } from './core.js';
import { FONT, drawAIFace } from './overlay.js';
import { UI, drawIcon } from './ui.js';

// ───────────────────────── tiny helpers (ui.js keeps its own private: same behaviour, re-implemented) ─────────────────────────
const PI = Math.PI, TAU = PI * 2, SAFE = UI.SAFE;
const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const GREY = '#8b91a3', MUD = '#7a4a2a', SOFT = '#5b4d3c';
const F = (weight, px, fam = FONT) => `${weight} ${Math.round(px * 100) / 100}px ${fam}`;
const MC = document.createElement('canvas').getContext('2d'); // measuring context
const textW = (s, font) => { MC.font = font; return MC.measureText(s).width; };
const hex6 = (h) => (h.length === 4 ? '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h);
const rgba = (hex, a) => { if (hex[0] !== '#') return hex; const n = parseInt(hex6(hex).slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
const mix = (a, b, k) => { if (a[0] !== '#' || b[0] !== '#') return k < 0.5 ? a : b; const x = parseInt(hex6(a).slice(1), 16), y = parseInt(hex6(b).slice(1), 16), f = (s) => Math.round(lerp(x >> s & 255, y >> s & 255, k)); return `rgb(${f(16)},${f(8)},${f(0)})`; };
const rnd = (i, seed = 0) => hash(i * 1.37 + seed * 17.13 + 0.5);         // deterministic 0..1
const jit = (i, seed = 0) => rnd(i, seed) * 2 - 1;                        // deterministic -1..1
const sstep = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const fmtNum = (v) => (typeof v === 'number' ? String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : String(v));
const strHash = (s) => { let v = 7; for (const ch of String(s)) v = (v * 31 + ch.charCodeAt(0)) % 9973; return v; };

/** standard pop envelope: null while invisible, else { s: scale with overshoot, a: alpha, i: 0..1 in, o: 0..1 out } */
function env(t, t0 = 0, t1 = 1e9, din = 0.26, dout = 0.18) {
  if (t < t0 || t > t1 + dout) return null;
  const i = clamp((t - t0) / din), o = clamp((t - t1) / dout);
  return { s: ease.outBack(i) * (1 - ease.in(o)), a: clamp(i * 3) * (1 - o), i, o };
}
/** `at` (THREE.Vector3 | [x,y,z] world | [x,y] px) or x/y px → lazy () => [px, py, depth]; projected at compose time so the camera is final */
function anchor(S, o, key = 'at') {
  const a = o[key];
  if (a == null) { const x = o.x ?? W / 2, y = o.y ?? H / 2; return () => [x, y, 0]; }
  const v = a.isVector3 ? [a.x, a.y, a.z] : Array.from(a);
  if (v.length < 3) return () => [v[0], v[1], 0];
  return () => S.stage.project(v);
}
// offscreen layer cache (LRU by pixel budget). Keys contain every option that changes the look → independent of call order.
const _sp = new Map(); let _spPx = 0; const SPRITE_BUDGET = 16e6;
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return [c, c.getContext('2d')]; }
function sprite(key, make) {
  let s = _sp.get(key);
  if (s) { _sp.delete(key); _sp.set(key, s); return s; }
  s = make(); _sp.set(key, s); _spPx += s.c.width * s.c.height;
  for (const [k, v] of _sp) { if (_spPx <= SPRITE_BUDGET || k === key) break; _sp.delete(k); _spPx -= v.c.width * v.c.height; }
  return s;
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
function wrapLines(c, text, maxW) {
  const out = [];
  for (const para of String(text).split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const test = line ? line + ' ' + word : word;
      if (line && c.measureText(test).width > maxW) { out.push(line); line = word; } else line = test;
    }
    out.push(line);
  }
  return out;
}
/** greedy wrap, then narrow the box as far as the line count allows → evenly filled lines */
function wrapBalanced(c, text, maxW) {
  const base = wrapLines(c, text, maxW); if (base.length < 2) return base;
  let lo = 0, hi = maxW, best = base;
  for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2, l = wrapLines(c, text, mid); if (l.length <= base.length) { hi = mid; best = l; } else lo = mid; }
  return best;
}
/** shrink a font until `text` fits maxW; returns the px size and leaves c.font set */
function fit(c, text, maxW, size, weight = 900, min = 8, fam = FONT) {
  let s = size; c.font = F(weight, s, fam);
  const w = c.measureText(text).width; if (w > maxW && w > 0) { s = Math.max(min, s * maxW / w); c.font = F(weight, s, fam); }
  return s;
}
/** stroke the first fraction k of a polyline (by length); returns the pen position [x, y, angle] */
function partial(c, pts, k = 1) {
  if (k <= 0 || pts.length < 2) return null;
  let tot = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  let left = tot * Math.min(1, k), ex = pts[0][0], ey = pts[0][1], ang = 0;
  c.beginPath(); c.moveTo(ex, ey);
  for (let i = 1; i < pts.length; i++) {
    const d = seg[i - 1], a = pts[i - 1], b = pts[i]; if (d > 0) ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (left >= d) { c.lineTo(b[0], b[1]); ex = b[0]; ey = b[1]; left -= d; } else { const u = d ? left / d : 0; ex = a[0] + (b[0] - a[0]) * u; ey = a[1] + (b[1] - a[1]) * u; c.lineTo(ex, ey); break; }
  }
  c.stroke(); return [ex, ey, ang];
}
/** marker stroke with a soft dark under-stroke (reads on any picture) */
function marker(c, pts, k, width, color, under = 0.32) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (under > 0) { c.strokeStyle = `rgba(20,16,40,${under})`; c.lineWidth = width * 1.75; partial(c, pts, k); }
  c.strokeStyle = color; c.lineWidth = width; return partial(c, pts, k);
}
/** label-style text exactly like Overlay.label: white Inter 900, soft dark outline + shadow */
function labelText(c, text, x, y, size, color = '#fff', align = 'center') {
  c.font = F(900, size); c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = size * 0.22; c.shadowOffsetY = size * 0.06;
  c.strokeStyle = 'rgba(20,16,40,0.55)'; c.lineWidth = size * 0.1; c.strokeText(text, x, y);
  c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; c.fillStyle = color; c.fillText(text, x, y);
}
/** navy AI card with mint rim + glow, cached (same card as ui.js) */
function cardSprite(w, h, o = {}) {
  const { radius = 34, color = UI.navy, rim = UI.mint, glowA = 0.35 } = o;
  w = Math.round(w); h = Math.round(h);
  return sprite(`K|${w}|${h}|${radius}|${color}|${rim}|${glowA}`, () => {
    const pad = 48, [cv, c] = mk(w + pad * 2, h + pad * 2);
    c.save(); c.shadowColor = 'rgba(8,10,30,0.5)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = color; rr(c, pad, pad, w, h, radius); c.fill(); c.restore();
    if (rim) { c.save(); c.shadowColor = rgba(rim, glowA); c.shadowBlur = 22; c.strokeStyle = rgba(rim, 0.85); c.lineWidth = 3; rr(c, pad + 1.5, pad + 1.5, w - 3, h - 3, radius - 1.5); c.stroke(); c.restore(); }
    const g = c.createLinearGradient(0, pad, 0, pad + h); g.addColorStop(0, 'rgba(255,255,255,0.07)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); c.fillStyle = g; rr(c, pad + 3, pad + 3, w - 6, h - 6, radius - 3); c.fill();
    return { c: cv, pad };
  });
}
/** the pill of ui.tag / ui.realityCheck, centred on 0,0 (k = draw-on of a check) */
function drawPill(c, text, size, bg, fg, icon, k = 1) {
  c.font = F(900, size);
  const tw_ = c.measureText(text).width, ic = icon ? size * 1.05 : 0, w = tw_ + ic + size * 1.2, h = size * 1.6;
  c.save(); c.shadowColor = 'rgba(20,16,40,0.35)'; c.shadowBlur = size * 0.35; c.shadowOffsetY = size * 0.12; c.fillStyle = bg; rr(c, -w / 2, -h / 2, w, h, h / 2); c.fill(); c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = size * 0.09; rr(c, -w / 2, -h / 2, w, h, h / 2); c.stroke();
  if (icon) drawIcon(c, icon, -w / 2 + size * 0.6 + ic * 0.42, 0, size, fg, { ink: bg, k });
  c.fillStyle = fg; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = F(900, size); c.fillText(text, -w / 2 + size * 0.6 + ic, size * 0.04);
  return w;
}
/** common wrapper: pop around the widget's centre */
function popped(S, e, cx, cy, fn) { S.ov.add((c) => { c.save(); c.globalAlpha = e.a; c.translate(cx, cy); c.scale(e.s, e.s); c.translate(-cx, -cy); fn(c); c.restore(); }); }

// ═════════════════════════ A) OVERLAY WIDGETS ═════════════════════════

// ───────────────────────── the language chip ─────────────────────────
const CHIP = {
  ok: { bg: UI.navy, rim: rgba(UI.mint, 0.92), fg: '#ffffff', acc: UI.mint },
  listening: { bg: UI.navy, rim: rgba(UI.mint, 0.92), fg: '#ffffff', acc: UI.mint },
  error: { bg: UI.coral, rim: 'rgba(255,255,255,0.92)', fg: '#ffffff', acc: '#ffffff' },
  nothing: { bg: GREY, rim: 'rgba(255,255,255,0.85)', fg: '#ffffff', acc: '#ffffff' },
};
/** measure a chip: segments [kind, value, width, colour] and the pill's size */
function chipLayout(o) {
  const { state = 'ok', from = 'dog', to = 'english', text } = o, fs = o.size ?? 34, st = CHIP[state] || CHIP.ok, font = F(900, fs), seg = [];
  if (state === 'error') seg.push(['icon', 'warn', fs * 0.96], ['txt', String(text ?? 'meaning unclear'), 0, st.fg]);
  else {
    seg.push(['face', null, fs * 0.84]);
    if (state === 'nothing') seg.push(['txt', String(text ?? '(nothing)'), 0, st.fg]);
    else if (state === 'listening') seg.push(['txt', String(from), 0, st.fg], ['bars', null, fs * 0.74], ['txt', String(text ?? 'listening…'), 0, st.acc]);
    else if (text != null) seg.push(['txt', String(text), 0, st.acc]);
    else seg.push(['txt', String(from), 0, st.fg], ['arrow', null, fs * 0.72], ['txt', String(to), 0, st.acc]);
  }
  for (const s of seg) if (s[0] === 'txt') s[2] = textW(s[1], font);
  const g = fs * 0.3, padL = fs * (state === 'error' ? 0.36 : 0.42), padR = fs * 0.62;
  return { st, fs, font, seg, g, padL, w: Math.ceil(padL + padR + seg.reduce((a, s) => a + s[2], 0) + g * (seg.length - 1)), h: Math.round(fs * 1.64) };
}
function chipBars(c, x, cy, w, fs, t, color) {
  const bw = w * 0.22; c.fillStyle = color;
  for (let i = 0; i < 3; i++) { const v = 0.28 + 0.72 * Math.abs(Math.sin(t * 7.3 + i * 1.9 + Math.sin(t * 3.1 + i))), bh = fs * 0.86 * v; rr(c, x + w * (0.17 + i * 0.33) - bw / 2, cy - bh / 2, bw, bh, bw / 2); c.fill(); }
}
/** paint a chip with its left edge at x0, vertical centre cy. t = null leaves the animated bars out (sprites). Returns the bars slot [x, w]. */
function paintChip(c, L, x0, cy, t, shadow = true) {
  const { st, fs, font, seg, g, w, h } = L, y0 = cy - h / 2, lw = Math.max(2, fs * 0.075);
  c.save(); if (shadow) { c.shadowColor = 'rgba(8,10,30,0.42)'; c.shadowBlur = fs * 0.34; c.shadowOffsetY = fs * 0.1; } c.fillStyle = st.bg; rr(c, x0, y0, w, h, h / 2); c.fill(); c.restore();
  c.strokeStyle = st.rim; c.lineWidth = lw; rr(c, x0 + lw / 2, y0 + lw / 2, w - lw, h - lw, h / 2); c.stroke();
  let x = x0 + L.padL, bars = null; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [kind, v, sw, col] of seg) {
    if (kind === 'txt') { c.font = font; c.fillStyle = col; c.fillText(v, x, cy + fs * 0.04); }
    else if (kind === 'face') drawAIFace(c, x + sw / 2, cy + fs * 0.03, fs * 0.98, { color: st.acc });
    else if (kind === 'icon') drawIcon(c, v, x + sw / 2, cy - fs * 0.02, fs * 1.02, '#ffffff', { ink: st.bg });
    else if (kind === 'arrow') { const a = fs * 0.2, xa = x + fs * 0.05, xb = x + sw - fs * 0.07; c.strokeStyle = st.acc; c.lineWidth = fs * 0.13; c.beginPath(); c.moveTo(xa, cy); c.lineTo(xb, cy); c.moveTo(xb - a, cy - a); c.lineTo(xb, cy); c.lineTo(xb - a, cy + a); c.stroke(); }
    else if (kind === 'bars') { bars = [x - x0, sw]; if (t != null) chipBars(c, x, cy, sw, fs, t, st.acc); }
    x += sw + g;
  }
  return bars;
}
function chipSprite(o) {
  const size = Math.round(o.size ?? 34), state = o.state ?? 'ok', from = o.from ?? 'dog', to = o.to ?? 'english';
  return sprite(`C|${state}|${from}|${to}|${o.text}|${size}`, () => {
    const L = chipLayout({ state, from, to, text: o.text, size }), pad = Math.ceil(size * 0.62), [cv, c] = mk(L.w + pad * 2, L.h + pad * 2);
    const bars = paintChip(c, L, pad, pad + L.h / 2, null);
    return { c: cv, pad, w: L.w, h: L.h, fs: size, bars, acc: L.st.acc };
  });
}
/** draw a chip sprite centred on (cx, cy); the listening bars are animated live */
function blitChip(c, sp, cx, cy, t = 0) {
  c.drawImage(sp.c, cx - sp.w / 2 - sp.pad, cy - sp.h / 2 - sp.pad);
  if (sp.bars) chipBars(c, cx - sp.w / 2 + sp.bars[0], cy, sp.bars[1], sp.fs, t, sp.acc);
}
/** The language chip painted straight into any canvas (screen painters), centred on (cx, cy). o: { from, to, state, text, size: 34, t } → its width */
export function drawChip(c, cx, cy, o = {}) { const L = chipLayout(o); paintChip(c, L, cx - L.w / 2, cy, o.t ?? 0, o.shadow !== false); return L.w; }
/**
 * The language chip on its own. o: { from: 'dog', to: 'english', x, y (centre) | at, dy, t0, t1, size: 34, rot,
 *   state: 'ok' (smiley dog → english) | 'listening' (dog ▮▮▮ listening…) | 'error' (coral, warning + text) | 'nothing' (grey "(nothing)"), text }
 */
export function chip(S, t, o = {}) {
  const e = env(t, o.t0, o.t1); if (!e || e.s < 0.004) return;
  const A = anchor(S, o), sp = chipSprite({ ...o, size: Math.max(24, o.size ?? 34) });
  S.ov.add((c) => {
    const [ax, ay, az] = A(); if (az > 1) return;
    const x = clamp(ax, SAFE + sp.w / 2, Math.max(SAFE + sp.w / 2, W - SAFE - sp.w / 2)), y = clamp(ay + (o.dy ?? 0), SAFE + sp.h / 2, H - SAFE - sp.h / 2);
    c.save(); c.globalAlpha = e.a; c.translate(x, y); c.rotate((o.rot ?? 0) + 0.07 * wobble(t, o.t0 ?? 0, 3, 6)); c.scale(e.s, e.s); blitChip(c, sp, 0, 0, t); c.restore();
  });
}

// ───────────────────────── say: THE translated bubble ─────────────────────────
const MOODS = {
  normal: { k: 1, weight: 900, ink: UI.ink, line: 1, glow: 1 },
  shout: { k: 1.3, weight: 900, ink: UI.ink, line: 1.3, glow: 1.5 },
  quiet: { k: 0.8, weight: 700, ink: '#767d92', line: 0.55, glow: 0.45 },
};
/**
 * The translated speech bubble (an animal speaking through the app): white body, mint outline + glow, a tail pointing at `at`,
 * and the language chip ("☺ dog → english") riding its top-left edge. Pops out of the anchor, shows a wiggling waveform
 * scribble for `decode` seconds, then a mint scan line turns the scribble into the text (0.22 s).
 * o: { text, at (world Vector3 / [x,y,z] / [x,y] px), from: 'dog', to: 'english', t0, t1, side: 'up'|'left'|'right'|'down', size: 52,
 *      maxWidth: 620, dy: 0, type: 0 (chars/s after the decode; 0 = scan-wipe), mood: 'normal'|'shout'|'quiet', decode: 0.28, seed, chip: true, tail: true }
 * Clamped into the 90 px safe area; if that would put the body on top of its own anchor it moves beside / below the anchor instead.
 */
export function say(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9, side = 'up', dy = 0, mood = 'normal', seed = 1 } = o;
  const e = env(t, t0, t1, 0.26, 0.15); if (!e || e.s < 0.004) return;
  const A = anchor(S, o), M = MOODS[mood] || MOODS.normal, base = Math.max(34, o.size ?? 52), fs = Math.max(30, base * M.k), u = t - t0;
  const font = F(M.weight, fs), track = (mood === 'shout' ? Math.round(fs * 0.035) : 0) + 'px'; MC.font = font; MC.letterSpacing = track;
  const lines = wrapBalanced(MC, String(o.text ?? ''), o.maxWidth ?? 620), lws = lines.map((l) => MC.measureText(l).width); MC.letterSpacing = '0px';
  const cw = Math.max(1, ...lws), lh = fs * 1.16, ch = lines.length * lh;
  const cp = o.chip === false ? null : chipSprite({ from: o.from ?? 'dog', to: o.to ?? 'english', size: clamp(base * 0.54, 24, 38) });
  const over = cp ? cp.h * 0.56 : 0, dip = cp ? cp.h - over : 0, inset = fs * 0.46, padX = fs * 0.62, padY = fs * 0.4;   // chip: `over` px outside the edge, `dip` px inside
  const bw = Math.max(cw + padX * 2, cp ? cp.w + inset * 2 : 0), bh = ch + padY * 2 + dip * 0.5;
  const dk = Math.max(0, o.decode ?? 0.28), RV = 0.22;
  S.ov.add((c) => {
    const [ax, ay, az] = A(); if (az > 1) return;
    // placement: the wanted side first; if the clamped body would sit on the anchor, try beside it (roomier side first), then below
    const gap = base * 1.05, m = fs * 0.3;
    const spot = (sd) => {
      const dn = sd === 'down';
      let bx = sd === 'left' ? ax - gap * 0.55 - bw : sd === 'right' ? ax + gap * 0.55 : ax - bw / 2;
      let by = dn ? ay + gap - dy : (sd === 'left' || sd === 'right' ? ay - gap * 0.72 : ay - gap) - bh + dy;
      bx = clamp(bx, SAFE, Math.max(SAFE, W - SAFE - bw)); by = clamp(by, SAFE + (dn ? 0 : over), Math.max(SAFE + over, H - SAFE - bh - (dn ? over : 0)));
      return { bx, by, hit: ax > bx - m && ax < bx + bw + m && ay > by - m - (dn ? 0 : over) && ay < by + bh + m + (dn ? over : 0) };
    };
    let P = null;
    for (const sd of [side, ...(ax > W / 2 ? ['left', 'right'] : ['right', 'left']), 'down', 'up']) { const q = spot(sd); if (!P) P = q; if (!q.hit) { P = q; break; } }
    let { bx, by } = P;
    if (mood === 'shout') { const q = Math.floor(t * 15), a = fs * (0.028 + 0.06 * Math.exp(-u * 2.5)); bx += jit(q, seed) * a; by += jit(q, seed + 7) * a; }
    const cx = bx + bw / 2, cy = by + bh / 2, r = Math.min(bh / 2, fs * 0.78);
    // tail: leaves the body on the edge that faces the anchor; the chip takes the bottom-left corner when the tail needs the top edge
    const dx = ax - cx, dyy = ay - cy, hw = base * 0.45, horiz = Math.abs(dyy) * bw >= Math.abs(dx) * bh, low = horiz && dyy < 0;
    const body = new Path2D(); body.roundRect(bx, by, bw, bh, r); let tail = null;
    if (o.tail !== false && !P.hit) {
      let px, py, tx, ty;
      if (horiz) { py = dyy > 0 ? by + bh : by; const lo = bx + r * 0.6 + hw, hi = bx + bw - r * 0.6 - hw; px = lo < hi ? clamp(lerp(cx, ax, 0.82), lo, hi) : cx; tx = 1; ty = 0; }
      else { px = dx > 0 ? bx + bw : bx; const lo = Math.max(by + r * 0.6, dx < 0 ? by + dip + 4 : 0) + hw, hi = by + bh - r * 0.6 - hw; py = lo < hi ? clamp(lerp(cy, ay, 0.82), lo, hi) : Math.max(cy, Math.min(lo, by + bh - hw - 4)); tx = 0; ty = 1; }
      const L = Math.hypot(ax - px, ay - py) || 1, ux = (ax - px) / L, uy = (ay - py) / L, tg = Math.min(base * 0.3, L * 0.25), tipx = ax - ux * tg, tipy = ay - uy * tg;
      const inn = horiz ? [0, dyy > 0 ? -1 : 1] : [dx > 0 ? -1 : 1, 0], ix = inn[0] * (r * 0.5 + 4), iy = inn[1] * (r * 0.5 + 4);
      const nx = -uy, ny = ux, bd = L * 0.1 * (tx ? Math.sign(ax - cx) || 1 : Math.sign(ay - cy) || 1) * (inn[1] > 0 || inn[0] > 0 ? -1 : 1);
      const b1 = [px - tx * hw + ix, py - ty * hw + iy], b2 = [px + tx * hw + ix, py + ty * hw + iy];
      const tw = base * 0.075 * (-Math.sign(tx * nx + ty * ny) || 1), p1 = [tipx + nx * tw, tipy + ny * tw], p2 = [tipx - nx * tw, tipy - ny * tw];   // blunt tip
      tail = new Path2D(); tail.moveTo(b1[0], b1[1]); tail.quadraticCurveTo((b1[0] + p1[0]) / 2 + nx * bd, (b1[1] + p1[1]) / 2 + ny * bd, p1[0], p1[1]); tail.lineTo(p2[0], p2[1]);
      tail.quadraticCurveTo((b2[0] + p2[0]) / 2 + nx * bd, (b2[1] + p2[1]) / 2 + ny * bd, b2[0], b2[1]); tail.closePath();
    }
    // body and tail are stroked first and filled afterwards, each on its own: the outline wraps their union and no seam shows where they overlap
    const fillB = () => { c.fill(body); if (tail) c.fill(tail); }, strokeB = () => { c.stroke(body); if (tail) c.stroke(tail); };
    c.save();
    // pop out of the speaker
    c.translate(ax, ay); c.rotate(0.045 * wobble(t, t0, 3.2, 6)); c.scale(e.s, e.s); c.translate(-ax, -ay); c.globalAlpha = e.a;
    const lw = Math.max(7, base * 0.19) * M.line, ding = dk > 0 ? bump(u, dk + RV * 0.4, 0.5) : 0;
    c.lineJoin = 'round';
    c.save(); c.shadowColor = 'rgba(14,18,44,0.42)'; c.shadowBlur = base * 0.42; c.shadowOffsetY = base * 0.13; c.fillStyle = '#ffffff'; fillB(); c.restore();
    c.strokeStyle = UI.mintD; c.lineWidth = lw + 3; strokeB();
    c.save(); c.shadowColor = rgba(UI.mint, clamp(0.8 * M.glow + 0.3 * ding)); c.shadowBlur = base * (0.46 + 0.34 * ding) * Math.sqrt(M.glow); c.strokeStyle = UI.mint; c.lineWidth = lw; strokeB(); c.restore();
    c.fillStyle = '#ffffff'; fillB();
    // content: scribble → (scan line) → text
    const top = by + padY + (low ? 0 : dip * 0.5), typed = o.type > 0, k = dk <= 0 ? 1 : typed ? (u >= dk ? 1 : 0) : clamp((u - dk) / RV);
    const X0 = cx - cw / 2 - fs * 0.14, X1 = cx + cw / 2 + fs * 0.14, fx = lerp(X0, X1, ease.inOut(k)), lineY = (i) => top + (i + 0.5) * lh + fs * 0.03;
    if (k > 0) {
      c.save(); if (k < 1) { c.beginPath(); c.rect(X0 - 30, by, fx - X0 + 30, bh); c.clip(); }
      c.font = font; c.letterSpacing = track; c.fillStyle = M.ink; c.textBaseline = 'middle'; c.textAlign = 'left';
      if (mood === 'shout') { c.strokeStyle = M.ink; c.lineWidth = fs * 0.036; c.lineJoin = 'round'; }
      let left = typed ? Math.floor((u - dk) * o.type) + 1 : 1e9;
      lines.forEach((ln, i) => { if (left <= 0) return; const s = ln.slice(0, left); left -= ln.length + 1; if (mood === 'shout') c.strokeText(s, cx - lws[i] / 2, lineY(i)); c.fillText(s, cx - lws[i] / 2, lineY(i)); });
      c.letterSpacing = '0px'; c.restore();
    }
    const sa = dk <= 0 ? 0 : typed ? 1 - clamp((u - dk) / 0.14) : k < 1 ? 1 : 0;
    if (sa > 0) {
      c.save(); c.globalAlpha = e.a * sa; if (!typed && k > 0) { c.beginPath(); c.rect(fx, by, X1 + 30 - fx, bh); c.clip(); }
      c.strokeStyle = UI.mintD; c.lineWidth = Math.max(4.5, fs * 0.125); c.lineCap = 'round'; c.lineJoin = 'round';
      const amp = fs * 0.3 * (1 - 0.45 * k), K = 52 / fs;
      lines.forEach((ln, i) => {
        const wl = Math.max(lws[i], fs * 1.4), x0 = cx - wl / 2, n = Math.max(8, Math.round(wl / 5)), yy = lineY(i);
        c.beginPath();
        for (let j = 0; j <= n; j++) {
          const x = x0 + wl * j / n, q = (x - cx) * K, tp = clamp(Math.min(x - x0, x0 + wl - x) / (fs * 0.45)), en = 0.3 + 0.7 * Math.abs(noise1(q * 0.021 + u * 3.3 + i * 7.3, seed));
          const y = yy + amp * tp * en * (0.62 * Math.sin(q * 0.09 + u * 24 + i * 1.7) + 0.38 * Math.sin(q * 0.21 - u * 33 + i));
          if (j) c.lineTo(x, y); else c.moveTo(x, y);
        }
        c.stroke();
      });
      c.restore();
      if (!typed && k > 0) { c.save(); c.shadowColor = UI.mint; c.shadowBlur = 14; c.fillStyle = UI.mintD; rr(c, fx - fs * 0.05, top + lh * 0.1, fs * 0.1, ch - lh * 0.2, fs * 0.05); c.fill(); c.restore(); }
    }
    // the chip pops a beat after the body
    if (cp) { const k2 = pop(t, t0 + 0.07, 0.26); if (k2 > 0.01) { c.save(); c.translate(bx + inset + cp.w / 2, low ? by + bh + over - cp.h / 2 : by - over + cp.h / 2); c.scale(k2, k2); blitChip(c, cp, 0, 0, t); c.restore(); } }
    c.restore();
  });
}

// ───────────────────────── raw: the untranslated sound ─────────────────────────
function notePath(double, s) {
  const p = new Path2D(), head = (x, y) => { p.moveTo(x + 0.17 * s, y); p.ellipse(x, y, 0.17 * s, 0.125 * s, -0.35, 0, TAU); };
  if (!double) { head(-0.07 * s, 0.26 * s); p.rect(0.03 * s, -0.4 * s, 0.075 * s, 0.66 * s); p.moveTo(0.1 * s, -0.4 * s); p.quadraticCurveTo(0.36 * s, -0.3 * s, 0.3 * s, 0.02 * s); p.quadraticCurveTo(0.27 * s, -0.16 * s, 0.1 * s, -0.2 * s); p.closePath(); }
  else { head(-0.26 * s, 0.28 * s); head(0.22 * s, 0.2 * s); p.rect(-0.165 * s, -0.33 * s, 0.075 * s, 0.61 * s); p.rect(0.315 * s, -0.41 * s, 0.075 * s, 0.61 * s); p.moveTo(-0.165 * s, -0.33 * s); p.lineTo(0.39 * s, -0.41 * s); p.lineTo(0.39 * s, -0.25 * s); p.lineTo(-0.165 * s, -0.17 * s); p.closePath(); }
  return p;
}
const NOTE = { '♪': 0, '♩': 0, '♫': 1, '♬': 1 };
/**
 * The UNtranslated sound, before the app: chunky hand-lettered sound-effect text (colour + ink outline, no bubble) that bursts out of
 * the animal at a jaunty angle and keeps wobbling. o: { text: 'woof!', at, t0, t1, size: 60, color: sunny, seed, side: 'left'|'right' (default by seed), dy }
 * ♪ and ♫ are drawn as chunky notes.
 */
export function raw(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9, seed = 1 } = o, text = String(o.text ?? 'woof!'), size = Math.max(34, o.size ?? 60), color = o.color || UI.sunny, u = t - t0;
  if (u < 0 || t > t1 + 0.25) return;
  const A = anchor(S, o), font = F(900, size), chars = [...text], xs = [], ws = [];
  MC.font = font; let total = 0;
  for (const ch of chars) { const w = ch in NOTE ? size * (NOTE[ch] ? 1.0 : 0.72) : MC.measureText(ch).width + size * 0.045; xs.push(total); ws.push(w); total += w; }
  const sd = o.side === 'left' ? -1 : o.side === 'right' ? 1 : rnd(3, seed) > 0.5 ? 1 : -1, notes = {};
  S.ov.add((c) => {
    const [ax, ay, az] = A(); if (az > 1) return;
    const out = clamp((t - t1) / 0.25), k = ease.outBack(clamp(u / 0.3)), rot0 = -sd * (0.13 + 0.08 * rnd(5, seed));
    const rx = clamp(ax + sd * (size * 0.75 + total * 0.5), SAFE + total / 2, Math.max(SAFE + total / 2, W - SAFE - total / 2)), ry = clamp(ay - size * 1.3 + (o.dy ?? 0), SAFE + size * 0.8, H - SAFE - size * 0.8);
    const x = lerp(ax, rx, k), y = lerp(ay, ry, k) - out * size * 0.5, sc = Math.max(0.001, k) * (1 - 0.2 * out), al = clamp(u / 0.07) * (1 - out);
    // two action ticks flanking the path of the text
    if (u < 0.45) {
      const bk = u / 0.45, dir = Math.atan2(ry - ay, rx - ax); c.save(); c.globalAlpha = (1 - bk) * al; c.lineCap = 'round';
      for (const [lw, col] of [[size * 0.24, UI.ink], [size * 0.11, color]]) { c.strokeStyle = col; c.lineWidth = lw; for (const j of [-1, 1]) { const a = dir + j * 0.85, r0 = size * (0.5 + 0.7 * ease.out(bk)), r1 = r0 + size * 0.4 * (1 - bk * 0.6); c.beginPath(); c.moveTo(ax + Math.cos(a) * r0, ay + Math.sin(a) * r0); c.lineTo(ax + Math.cos(a) * r1, ay + Math.sin(a) * r1); c.stroke(); } }
      c.restore();
    }
    c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(rot0 + 0.07 * wobble(t, t0 + 0.12, 3.4, 4.5) + 0.02 * Math.sin(t * 4.3 + seed)); c.scale(sc, sc); c.transform(1, 0, -0.14, 1, 0, 0);
    c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineCap = 'round';
    const each = (fn) => chars.forEach((ch, i) => {
      if (ch === ' ') return; const kk = ease.outBack(clamp((u - 0.03 - i * 0.028) / 0.22)); if (kk <= 0) return;
      c.save(); c.translate(-total / 2 + xs[i] + ws[i] / 2, jit(i + 20, seed) * size * 0.07 + Math.sin(t * 7.5 - i * 0.85) * size * 0.035); c.rotate(jit(i, seed) * 0.11); const s2 = kk * (1 + jit(i + 40, seed) * 0.09); c.scale(s2, s2);
      fn(ch, ch in NOTE ? notes[ch] || (notes[ch] = notePath(NOTE[ch], size)) : null); c.restore();
    });
    c.strokeStyle = UI.ink; c.lineWidth = size * 0.3;
    each((ch, np) => { c.save(); c.translate(size * 0.05, size * 0.1); if (np) c.stroke(np); else c.strokeText(ch, 0, 0); c.restore(); if (np) c.stroke(np); else c.strokeText(ch, 0, 0); });
    c.fillStyle = color; each((ch, np) => { if (np) c.fill(np); else c.fillText(ch, 0, 0); });
    c.restore();
  });
}

// ───────────────────────── listen: the app's viewfinder ─────────────────────────
/** Mint corner-bracket square that locks on (0.36 s) with two concentric rings pulsing out of its centre. o: { at | x, y, r: 150 (half side), t0, t1, color } */
export function listen(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9, r = 150, color = UI.mint } = o; if (t < t0 || t > t1 + 0.22) return;
  const A = anchor(S, o), u = t - t0, LOCK = 0.36, k = clamp(u / LOCK), out = clamp((t - t1) / 0.22);
  S.ov.add((c) => {
    const [x, y, z] = A(); if (z > 1) return;
    const sc = lerp(1.6, 1, ease.outBack(k)) * (1 + 0.012 * Math.sin(u * 3.1)) * (1 + 0.16 * out), a = clamp(k * 2.5) * (1 - out);
    const lw = Math.max(6, r * 0.055), L = r * 0.38, cr = r * 0.16, flash = bump(u, LOCK - 0.05, 0.25);
    c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
    if (u > LOCK) for (let j = 0; j < 2; j++) {
      const v = (u - LOCK) / 1.3 - j * 0.5; if (v < 0) continue;
      const ph = v % 1, rad = r * (0.16 + 0.74 * ease.out(ph)), al = Math.pow(1 - ph, 1.4) * (1 - out);
      c.globalAlpha = al * 0.35; c.strokeStyle = '#0c1024'; c.lineWidth = lw * (1.7 - 0.8 * ph); c.beginPath(); c.arc(0, 0, rad, 0, TAU); c.stroke();
      c.globalAlpha = al; c.strokeStyle = color; c.lineWidth = lw * (1.05 - 0.5 * ph); c.beginPath(); c.arc(0, 0, rad, 0, TAU); c.stroke();
    }
    c.globalAlpha = a; c.rotate((1 - ease.outCubic(k)) * 0.5); c.scale(sc, sc);
    const br = new Path2D(); for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { br.moveTo(sx * r, sy * (r - L)); br.arcTo(sx * r, sy * r, sx * (r - L), sy * r, cr); br.lineTo(sx * (r - L), sy * r); }
    c.strokeStyle = 'rgba(12,16,36,0.4)'; c.lineWidth = lw + 6; c.stroke(br);
    c.shadowColor = color; c.shadowBlur = 16; c.strokeStyle = flash > 0 ? mix(color, '#ffffff', flash) : color; c.lineWidth = lw; c.stroke(br);
    c.shadowBlur = 0; c.fillStyle = color; c.beginPath(); c.arc(0, 0, lw * 0.75, 0, TAU); c.fill();
    c.restore();
  });
}

// ───────────────────────── wave + codas ─────────────────────────
const WBAR = {
  noise: (i, s) => 0.26 + 0.74 * rnd(i, s),
  speech: (i, s) => 0.07 + sstep(-0.62, -0.25, noise1(i * 0.12, s + 3)) * (0.3 + 0.7 * Math.pow(Math.abs(Math.sin(i * 0.21 + 2.2 * noise1(i * 0.04, s))), 0.8)) * (0.25 + 0.68 * (0.4 + 0.6 * rnd(i, s))),   // syllables, short pauses
  clicks: (i, s) => { const g = Math.floor(i / 34), m = i - g * 34, pat = [3, 7, 11, 19 + Math.floor(rnd(g, s) * 7)]; return pat.includes(m) ? 1 : pat.includes(m - 1) ? 0.4 : 0.07; },
};
const WLINE = {
  song: (q, s) => Math.sin(q * 5.4 + 2.8 * Math.sin(q * 0.85 + s)) * (0.42 + 0.58 * Math.pow(Math.sin(q * 0.62 + s * 2.1), 2)),
  rumble: (q, s) => 0.8 * Math.sin(q * 1.9 + s) * (0.72 + 0.28 * noise1(q * 0.8, s)) + 0.13 * noise1(q * 9, s + 1),
};
/** A waveform painted into any canvas, box (x, y, w, h). o: { kind, color, seed, amp: 1, k: 1 (drawn from the left), phase: px scrolled } */
export function drawWave(c, x, y, w, h, o = {}) {
  const { kind = 'speech', color = UI.mint, seed = 1, amp = 1, phase = 0 } = o, k = clamp(o.k ?? 1), cy = y + h / 2;
  if (k <= 0) return;
  c.save(); c.beginPath(); c.rect(x - 3, y - 6, w * k + 6, h + 12); c.clip(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.save(); c.globalAlpha *= 0.28; c.strokeStyle = color; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, cy); c.lineTo(x + w, cy); c.stroke(); c.restore();
  if (WBAR[kind]) {
    const pitch = Math.max(6, h * 0.105), bw = pitch * 0.58, i0 = Math.floor(phase / pitch), n = Math.ceil(w / pitch) + 1; c.fillStyle = color;
    for (let j = 0; j <= n; j++) {
      const i = i0 + j, bx = x + i * pitch - phase + pitch / 2; if (bx < x + bw / 2 || bx > x + w - bw / 2) continue;
      const v = clamp(WBAR[kind](i, seed) * amp) * sstep(0, pitch * 2.5, Math.min(bx - x, x + w - bx)), bh = Math.max(bw, v * h); rr(c, bx - bw / 2, cy - bh / 2, bw, bh, bw / 2); c.fill();
    }
  } else {
    const f = WLINE[kind] || WLINE.song, lw = Math.max(4, h * (kind === 'rumble' ? 0.11 : 0.075)); c.strokeStyle = color; c.lineWidth = lw; c.beginPath();
    for (let px = 0; px <= w; px += 3) { const v = clamp(f((px + phase) / 100, seed) * amp, -1, 1) * sstep(0, 34, Math.min(px, w - px)), yy = cy - v * (h / 2 - lw / 2); if (px) c.lineTo(x + px, yy); else c.moveTo(x + px, yy); }
    c.stroke();
  }
  c.restore();
  if (k < 1) { c.fillStyle = '#ffffff'; rr(c, x + w * k - 3, y - 2, 6, h + 4, 3); c.fill(); }
}
/**
 * Waveform strip on a navy card, scrolling with t. (x, y) = top-left of the w×h wave box (the card is 22 % of h bigger all round).
 * o: { x, y, w: 1000, h: 120, t0, t1, kind: 'noise'|'speech'|'clicks'|'song'|'rumble', color: mint, seed, amp: 1, k: 1 (draws on from the left), speed: 160 px/s, bg: true }
 */
export function wave(S, t, o = {}) {
  const { x = 460, y = 480, w = 1000, h = 120, speed = 160 } = o;
  const e = env(t, o.t0, o.t1); if (!e || e.s < 0.004) return;
  popped(S, e, x + w / 2, y + h / 2, (c) => {
    if (o.bg !== false) { const pd = Math.round(h * 0.22), card = cardSprite(w + pd * 2, h + pd * 2, { radius: Math.min(34, Math.round(h / 2 + pd)) }); c.drawImage(card.c, x - pd - card.pad, y - pd - card.pad); }
    drawWave(c, x, y, w, h, { kind: o.kind, color: o.color, seed: o.seed, amp: o.amp, k: o.k, phase: t * speed });
  });
}
/**
 * Sperm-whale click patterns: one row per call, fat dots on a faint time axis, appearing click by click (rows play one after another).
 * o: { x, y (top-left), w: 900, rows: [[0, .2, .4, .8], …] (click times, any unit), labels: ['1 + 1 + 3', …], title, t0, t1, per: 0.25 (s per click),
 *      highlight: row index ringed with a marker when everything is on (or at `highlightAt`), color }.  Height = 52 (+66 with title) + 96·rows.
 */
export function codas(S, t, o = {}) {
  const { x = 510, y = 300, w = 900, t0 = 0, per = 0.25, color = UI.mint, labels = [], title, highlight } = o;
  const rows = o.rows || [[0, 0.25, 0.5, 0.75, 1], [0, 0.42, 0.58, 0.72, 0.86], [0, 0.14, 0.28, 0.42, 1]];
  const e = env(t, t0, o.t1); if (!e || e.s < 0.004) return;
  const RH = 96, head = title ? 92 : 26, h = head + rows.length * RH + 26, tmax = Math.max(1e-6, ...rows.flat()), hasL = labels.some(Boolean);
  const lw = hasL ? Math.min(w * 0.34, Math.max(...labels.map((l) => (l ? textW(l, F(900, 40)) : 0)))) : 0, xa = x + 70, xb = x + w - 70 - (hasL ? lw + 40 : 0);
  const st = []; let acc = t0 + 0.4; for (const r of rows) { st.push(acc); acc += r.length * per + 0.3; }
  popped(S, e, x + w / 2, y + h / 2, (c) => {
    const card = cardSprite(w, h); c.drawImage(card.c, x - card.pad, y - card.pad); c.textBaseline = 'middle'; c.lineCap = 'round';
    if (title) { c.fillStyle = '#ffffff'; fit(c, title, w - 100, 44); c.textAlign = 'left'; c.fillText(title, x + 44, y + 54); }
    rows.forEach((r, i) => {
      const yy = y + head + (i + 0.5) * RH;
      c.strokeStyle = UI.panelL; c.lineWidth = 4; c.beginPath(); c.moveTo(xa - 30, yy); c.lineTo(xb + 30, yy);
      for (let q = 0; q <= 8; q++) { const tx = lerp(xa, xb, q / 8); c.moveTo(tx, yy + 26); c.lineTo(tx, yy + (q % 4 ? 32 : 38)); } c.stroke();
      r.forEach((v, j) => {
        const at = st[i] + j * per, k = clamp((t - at) / 0.2); if (k <= 0) return;
        const px = lerp(xa, xb, v / tmax), pu = (t - at) / 0.42;
        if (pu < 1) { c.strokeStyle = rgba(color, 0.9 * (1 - pu)); c.lineWidth = 6 * (1 - pu) + 1.5; c.beginPath(); c.arc(px, yy, 18 + 30 * ease.out(pu), 0, TAU); c.stroke(); }
        c.fillStyle = color; c.beginPath(); c.arc(px, yy, 18 * ease.outBack(k), 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(px - 5, yy - 6, 5 * k, 0, TAU); c.fill();
      });
      if (labels[i]) { const k = pop(t, st[i] + r.length * per, 0.3); if (k > 0.01) { c.save(); c.translate(x + w - 44 - lw / 2, yy); c.scale(k, k); c.fillStyle = '#ffffff'; fit(c, labels[i], lw, 40); c.textAlign = 'center'; c.fillText(labels[i], 0, 2); c.restore(); } }
    });
    if (highlight != null && rows[highlight]) {
      const r = rows[highlight], yy = y + head + (highlight + 0.5) * RH, x0 = lerp(xa, xb, Math.min(...r) / tmax), x1 = lerp(xa, xb, Math.max(...r) / tmax), mx = (x0 + x1) / 2, rx = (x1 - x0) / 2 + 48, ry = 41;
      const pts = Array.from({ length: 49 }, (_, q) => { const v = q / 48, a = -2.5 + v * TAU * 1.1, kk = 1 + 0.03 * noise1(v * 5, 3) + 0.06 * (v - 0.5); const ca = Math.cos(a), sa = Math.sin(a); return [mx + Math.sign(ca) * Math.pow(Math.abs(ca), 0.7) * rx * kk, yy + Math.sign(sa) * Math.pow(Math.abs(sa), 0.7) * ry * kk]; });   // squarish loop: clears the first and last dot
      marker(c, pts, ease.inOut(clamp((t - (o.highlightAt ?? acc - 0.1)) / 0.45)), 9, UI.sunny, 0.3);
    }
  });
}

// ───────────────────────── subtitle (what a PERSON says) ─────────────────────────
/**
 * Film-style subtitle bar for a person's line, with the translator's verdict riding its bottom edge as a chip.
 * o: { text, note, state: 'ok' (navy chip, smiley + note) | 'error' (coral chip, default note "meaning unclear"), t0, t1, y: 900 (bar centre), x: 960,
 *      size: 52, maxWidth, noteAt: t0 + 0.5 }.  No note and state 'ok' → plain subtitle.
 */
export function subtitle(S, t, o = {}) {
  const { state = 'ok', t0 = 0, t1 = 1e9, y = 900, x = W / 2 } = o, size = Math.max(34, o.size ?? 52);
  if (t < t0 || t > t1 + 0.2) return;
  const font = F(900, size); MC.font = font;
  const lines = wrapBalanced(MC, String(o.text ?? ''), o.maxWidth ?? W - 2 * SAFE - size * 3), cw = Math.max(1, ...lines.map((l) => MC.measureText(l).width)), lh = size * 1.18;
  const bw = cw + size * 1.5, bh = lines.length * lh + size * 0.62, i = clamp((t - t0) / 0.2), out = clamp((t - t1) / 0.2);
  const note = o.note ?? (state === 'error' ? 'meaning unclear' : null), na = o.noteAt ?? t0 + 0.5;
  const sp = note ? chipSprite({ state: state === 'error' ? 'error' : 'ok', text: note, size: Math.max(30, size * 0.65) }) : null;
  S.ov.add((c) => {
    c.save(); c.globalAlpha = ease.out(i) * (1 - out); c.translate(x, y + (1 - ease.out(i)) * 18 + out * 10);
    const ex = sp ? size * 0.14 : 0;                                                    // a little more bar under the text for the chip to sit on
    c.fillStyle = 'rgba(12,16,36,0.86)'; rr(c, -bw / 2, -bh / 2, bw, bh + ex, size * 0.34); c.fill();
    c.font = font; c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    lines.forEach((l, j) => c.fillText(l, 0, (j - (lines.length - 1) / 2) * lh + size * 0.04));
    if (sp) { const k = pop(t, na, 0.3); if (k > 0.01) { c.translate(0, bh / 2 + ex + sp.h * 0.3); c.rotate(-0.02 + 0.08 * wobble(t, na, 3, 6)); c.scale(k, k); blitChip(c, sp, 0, 0, t); } }
    c.restore();
  });
}

// ───────────────────────── lineup of species badges ─────────────────────────
function badgeSprite(name, size, style) {   // style: 'on' mint | 'q' dark question mark | 'hit' sunny (revealed)
  return sprite(`B|${name}|${size}|${style}`, () => {
    const pad = Math.ceil(size * 0.16), [cv, c] = mk(size + pad * 2, size + pad * 2), r = size / 2, cx = pad + r, cy = pad + r, q = style === 'q';
    c.save(); c.shadowColor = 'rgba(14,18,44,0.45)'; c.shadowBlur = size * 0.1; c.shadowOffsetY = size * 0.045; c.fillStyle = q ? UI.panel : style === 'hit' ? UI.sunny : UI.mint; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); c.restore();
    c.lineWidth = size * 0.05; c.strokeStyle = q ? UI.mute : '#ffffff'; if (q) { c.lineCap = 'round'; c.setLineDash([size * 0.085, size * 0.1]); } c.beginPath(); c.arc(cx, cy, r - size * 0.025, 0, TAU); c.stroke(); c.setLineDash([]);
    drawSpecies(c, q ? '?' : name, cx, cy, size * 0.74, q ? UI.mint : style === 'hit' ? UI.ink : UI.navy);
    return { c: cv, pad };
  });
}
/**
 * A row of round species badges that pop in one by one, with their names underneath. o: { items: ['dog', 'cat', …, '?'], x: 960, y: 540 (badge centres),
 *   size: 150 (shrinks to fit the safe width), t0, t1, per: 0.12, ok: [indices that get a green check], labels: true,
 *   reveal: { index, name: 'human', t0 } → that badge flips (0.44 s) and shows the species on sunny yellow }.  '?' = dark badge with a question mark.
 */
export function lineup(S, t, o = {}) {
  const { items = ['dog', 'cat', 'bird', 'whale', 'cow', 'bee', '?'], y = 540, x = W / 2, t0 = 0, t1 = 1e9, per = 0.12, ok = [], reveal } = o;
  if (t < t0 || t > t1 + 0.2) return;
  const n = items.length, PITCH = 1.26, size = Math.round(Math.min(o.size ?? 150, (W - 2 * SAFE) / (n * PITCH - 0.26))), out = clamp((t - t1) / 0.2), ls = clamp(size * 0.25, 26, 40);
  S.ov.add((c) => {
    items.forEach((item, i) => {
      const ti = t0 + i * per, k = clamp((t - ti) / 0.3); if (k <= 0) return;
      const cx = x + (i - (n - 1) / 2) * size * PITCH, rv = reveal && reveal.index === i ? reveal : null, rt = rv ? rv.t0 ?? 0 : 0;
      const fk = rv ? clamp((t - rt) / 0.44) : 0, flipped = fk >= 0.5, name = flipped ? rv.name ?? 'human' : item, isQ = name === '?';
      const sp = badgeSprite(name, size, isQ ? 'q' : flipped ? 'hit' : 'on'), a = clamp(k * 3) * (1 - out);
      const sc = ease.outBack(k) * (1 - ease.in(out)) * (1 + (rv ? 0.16 * bump(t, rt + 0.3, 0.36) : 0)), cy = y - (rv ? Math.sin(PI * fk) * size * 0.16 : 0) + (1 - ease.out(k)) * size * 0.2;
      if (rv) { const ru = (t - rt - 0.22) / 0.5; if (ru > 0 && ru < 1) { c.save(); c.globalAlpha = (1 - ru) * (1 - out); c.strokeStyle = UI.sunny; c.lineWidth = 9 * (1 - ru) + 2; c.beginPath(); c.arc(cx, y, size * (0.5 + 0.45 * ease.out(ru)), 0, TAU); c.stroke(); c.restore(); } }
      c.save(); c.globalAlpha = a; c.translate(cx, cy); c.rotate(0.12 * jit(i, 3) * wobble(t, ti, 3, 6)); c.scale(sc * (fk > 0 && fk < 1 ? Math.max(0.04, Math.abs(Math.cos(PI * fk))) : 1), sc);
      c.drawImage(sp.c, -size / 2 - sp.pad, -size / 2 - sp.pad); c.restore();
      if (ok.includes(i) && !isQ) {
        const tk = pop(t, Math.max(ti + 0.24, flipped ? rt + 0.4 : 0), 0.26) * (1 - out);
        if (tk > 0.01) { c.save(); c.globalAlpha = 1 - out; c.translate(cx + size * 0.34, y + size * 0.33); c.scale(tk, tk); c.fillStyle = UI.green; c.beginPath(); c.arc(0, 0, size * 0.17, 0, TAU); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = size * 0.035; c.stroke(); drawIcon(c, 'check', 0, 0, size * 0.27, '#ffffff', { k: clamp((t - ti - 0.3) / 0.2) }); c.restore(); }
      }
      if (o.labels !== false) {
        const lk = clamp((t - ti - 0.12) / 0.2) * (1 - out) * (fk > 0 && fk < 1 ? Math.abs(Math.cos(PI * fk)) : 1);
        if (lk > 0.01) { const fsz = Math.min(ls, ls * size * 1.16 / Math.max(1, textW(name, F(900, ls)))); c.save(); c.globalAlpha = lk; labelText(c, name, cx, y + size * 0.5 + ls * 0.95, fsz, flipped ? UI.sunny : '#ffffff'); c.restore(); }
      }
    });
  });
}

// ───────────────────────── paw stamp + fact pill ─────────────────────────
function pawStampSprite(size, color, ring) {
  return sprite(`W|${size}|${color}|${ring}`, () => {
    const pad = 26, [cv, c] = mk(size + pad * 2, size + pad * 2), cx = pad + size / 2, r = size / 2;
    if (ring) { c.fillStyle = 'rgba(255,246,230,0.9)'; c.beginPath(); c.arc(cx, cx, r, 0, TAU); c.fill(); c.strokeStyle = color; c.lineWidth = size * 0.055; c.beginPath(); c.arc(cx, cx, r - size * 0.03, 0, TAU); c.stroke(); c.lineWidth = size * 0.017; c.beginPath(); c.arc(cx, cx, r - size * 0.095, 0, TAU); c.stroke(); }
    paw(c, cx, cx + size * 0.012, size * (ring ? 0.68 : 1), color, 0);
    c.globalCompositeOperation = 'destination-out'; const n = Math.round(size * size / 230);   // distress: bite speckles out of the ink
    for (let i = 0; i < n; i++) { c.fillStyle = `rgba(0,0,0,${0.25 + 0.55 * rnd(i, 5)})`; c.beginPath(); c.arc(pad + rnd(i, 1) * size, pad + rnd(i, 2) * size, 0.6 + Math.pow(rnd(i, 3), 3) * size * 0.032, 0, TAU); c.fill(); }
    return { c: cv, pad };
  });
}
/** A paw-print rubber stamp slammed on the frame like ui.stamp; the hit lands at t0 + 0.14. o: { x, y | at, t0, t1, size: 150, color: stamp red, rot: -0.2, ring: true (false = bare paw print) } */
export function pawStamp(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9, size = 150, color = '#d8434a', rot = -0.2 } = o; if (t < t0 || t > t1 + 0.18) return;
  const A = anchor(S, o), sp = pawStampSprite(Math.round(size), color, o.ring !== false), i = clamp((t - t0) / 0.14), out = clamp((t - t1) / 0.18), hit = t0 + 0.14;
  S.ov.add((c) => {
    const [x, y] = A(), sc = lerp(2.6, 1, ease.inCubic(i)) * (1 + 0.07 * wobble(t, hit, 5, 12)) * (1 - 0.2 * out);
    c.save(); c.globalAlpha = clamp(i * 2) * (1 - out); c.translate(x + 9 * wobble(t, hit, 13, 11), y + 7 * wobble(t, hit, 17, 11)); c.rotate(rot); c.scale(sc, sc); c.drawImage(sp.c, -sp.c.width / 2, -sp.c.height / 2); c.restore();
    const k = clamp((t - hit) / 0.3);
    if (t >= hit && k < 1) { c.save(); c.translate(x, y); c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - k)})`; c.lineWidth = 8 * (1 - k) + 2; c.lineCap = 'round'; const rad = size * 0.5;
      for (let j = 0; j < 12; j++) { const a = j * TAU / 12 + 0.2, r0 = 1.12 + k * 0.3, r1 = r0 + 0.16 * (1 - k); c.beginPath(); c.moveTo(Math.cos(a) * rad * r0, Math.sin(a) * rad * r0); c.lineTo(Math.cos(a) * rad * r1, Math.sin(a) * rad * r1); c.stroke(); } c.restore(); }
  });
}
const FACT = { real: ['real today', UI.green, '#ffffff', 'check'], made: ['made up (for now)', UI.purple, '#ffffff', 'sparkle'], debated: ['scientists disagree', UI.sunny, UI.ink, 'question'] };
/**
 * The small pill that labels a whole shot (same pill as inside ui.realityCheck). o: { kind: 'real' (green ✓ "real today") | 'made' (purple ✦ "made up (for now)") |
 *   'debated' (sunny ? "scientists disagree"), text, corner: 'tl'|'tr'|'bl'|'br' (default 'tl', inside the safe area) | x, y (centre), t0, t1, size: 40, rot }
 */
export function fact(S, t, o = {}) {
  const e = env(t, o.t0, o.t1); if (!e || e.s < 0.004) return;
  const [dflt, bg, fg, icon] = FACT[o.kind] || FACT.real, text = o.text ?? dflt, size = Math.max(34, o.size ?? 40);
  const w = textW(text, F(900, size)) + size * 2.25, h = size * 1.6, cn = o.corner || 'tl';
  const x = o.x ?? (cn[1] === 'r' ? W - SAFE - w / 2 : SAFE + w / 2), y = o.y ?? (cn[0] === 'b' ? H - SAFE - h / 2 : SAFE + h / 2);
  S.ov.add((c) => { c.save(); c.globalAlpha = e.a; c.translate(x, y); c.rotate((o.rot ?? -0.02) + 0.07 * wobble(t, o.t0 ?? 0, 3, 6)); c.scale(e.s, e.s); drawPill(c, text, size, bg, fg, icon, clamp((t - (o.t0 ?? 0) - 0.14) / 0.25)); c.restore(); });
}

// ═════════════════════════ B) PICTOGRAMS ═════════════════════════
// One-colour silhouettes in a unit box (−0.5..0.5, ctx already scaled, facing the viewer or to the right). Eyes and details are
// CUT OUT (destination-out), so a pictogram is only ever painted into its own offscreen sprite – drawSpecies does that.
const cut = (c, fn) => { c.globalCompositeOperation = 'destination-out'; fn(); c.globalCompositeOperation = 'source-over'; };
const el = (c, x, y, rx, ry = rx, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const ring = (c, x, y, rx, ry, lw, a0 = 0, a1 = TAU) => { c.lineWidth = lw; c.beginPath(); c.ellipse(x, y, rx, ry, 0, a0, a1); c.stroke(); };
const poly = (c, pts, lw = 0) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); if (lw) { c.lineWidth = lw; c.stroke(); } };
const path = (c, lw, fn) => { c.lineWidth = lw; c.beginPath(); fn(); c.stroke(); };
const both = (fn) => { fn(-1); fn(1); };
const eyes = (c, x, y, rx, ry = rx) => cut(c, () => both((s) => el(c, s * x, y, rx, ry)));
const PICS = {
  dog(c) {
    both((s) => el(c, s * 0.335, 0.02, 0.115, 0.27, -s * 0.22));
    cut(c, () => ring(c, 0, -0.03, 0.3, 0.29, 0.035)); el(c, 0, -0.03, 0.29, 0.28); el(c, 0, 0.17, 0.2, 0.15);
    eyes(c, 0.115, -0.08, 0.046); cut(c, () => { el(c, 0, 0.1, 0.07, 0.048); path(c, 0.028, () => { c.moveTo(0, 0.14); c.lineTo(0, 0.2); c.moveTo(-0.075, 0.2); c.quadraticCurveTo(0, 0.275, 0.075, 0.2); }); });
  },
  cat(c) {
    both((s) => poly(c, [[s * 0.33, 0.0], [s * 0.3, -0.4], [s * 0.04, -0.2]], 0.05)); el(c, 0, 0.07, 0.34, 0.27);
    path(c, 0.032, () => both((s) => { c.moveTo(s * 0.22, 0.13); c.lineTo(s * 0.47, 0.08); c.moveTo(s * 0.22, 0.18); c.lineTo(s * 0.46, 0.23); }));
    eyes(c, 0.135, 0.03, 0.042, 0.064); cut(c, () => { poly(c, [[-0.036, 0.115], [0.036, 0.115], [0, 0.156]]); path(c, 0.024, () => { c.moveTo(-0.07, 0.2); c.quadraticCurveTo(-0.03, 0.23, 0, 0.165); c.quadraticCurveTo(0.03, 0.23, 0.07, 0.2); }); });
  },
  bird(c) {
    el(c, -0.04, 0.09, 0.27, 0.195, -0.38); el(c, 0.16, -0.13, 0.155); poly(c, [[0.28, -0.2], [0.47, -0.12], [0.28, -0.05]], 0.02); poly(c, [[-0.16, 0.08], [-0.47, 0.27], [-0.4, 0.37], [-0.1, 0.24]], 0.02);
    path(c, 0.042, () => { c.moveTo(-0.02, 0.24); c.lineTo(-0.02, 0.41); c.moveTo(0.08, 0.22); c.lineTo(0.08, 0.41); c.moveTo(-0.07, 0.41); c.lineTo(0.15, 0.41); });
    cut(c, () => { el(c, 0.2, -0.16, 0.037); path(c, 0.03, () => { c.moveTo(-0.2, 0.06); c.quadraticCurveTo(-0.06, 0.2, 0.1, 0.1); }); });
  },
  fish(c) {
    el(c, 0.05, 0, 0.3, 0.2); poly(c, [[-0.18, 0], [-0.46, -0.21], [-0.38, 0], [-0.46, 0.21]], 0.03); poly(c, [[-0.06, -0.17], [0.07, -0.31], [0.17, -0.16]], 0.03); poly(c, [[0.0, 0.17], [0.06, 0.29], [0.14, 0.16]], 0.03);
    cut(c, () => { el(c, 0.2, -0.045, 0.042); path(c, 0.028, () => c.arc(-0.03, 0, 0.13, -0.85, 0.85)); });
  },
  whale(c) {
    el(c, -0.1, 0.1, 0.35, 0.235); path(c, 0.13, () => { c.moveTo(0.12, 0.14); c.quadraticCurveTo(0.33, 0.14, 0.33, -0.1); }); both((s) => el(c, 0.33 + s * 0.075, -0.165, 0.1, 0.048, -s * 0.7));
    el(c, -0.03, 0.33, 0.11, 0.045, 0.45); path(c, 0.046, () => { c.moveTo(-0.21, -0.2); c.quadraticCurveTo(-0.21, -0.34, -0.32, -0.36); c.moveTo(-0.21, -0.2); c.quadraticCurveTo(-0.21, -0.34, -0.1, -0.36); });
    cut(c, () => { el(c, -0.28, 0.07, 0.035); path(c, 0.026, () => { c.moveTo(-0.44, 0.17); c.quadraticCurveTo(-0.32, 0.25, -0.19, 0.2); }); });
  },
  cow(c) {
    both((s) => { el(c, s * 0.165, -0.33, 0.05, 0.12, s * 0.55); el(c, s * 0.35, -0.13, 0.14, 0.075, s * 0.3); });
    cut(c, () => ring(c, 0, -0.05, 0.25, 0.27, 0.03)); el(c, 0, -0.05, 0.24, 0.26); el(c, 0, 0.2, 0.25, 0.175);
    cut(c, () => { ring(c, 0, 0.2, 0.25, 0.175, 0.028, PI * 1.08, PI * 1.92); both((s) => el(c, s * 0.095, 0.21, 0.04, 0.055)); }); eyes(c, 0.115, -0.09, 0.044);
  },
  pig(c) {
    both((s) => poly(c, [[s * 0.33, -0.08], [s * 0.37, -0.42], [s * 0.06, -0.26]], 0.05)); cut(c, () => ring(c, 0, 0.04, 0.33, 0.31, 0.03)); el(c, 0, 0.04, 0.32, 0.3);
    cut(c, () => el(c, 0, 0.13, 0.175, 0.13)); el(c, 0, 0.13, 0.14, 0.096); cut(c, () => both((s) => el(c, s * 0.055, 0.13, 0.027, 0.045))); eyes(c, 0.15, -0.08, 0.041);
  },
  chicken(c) {
    el(c, -0.1, -0.29, 0.07); el(c, 0.0, -0.335, 0.08); el(c, 0.1, -0.28, 0.065);
    c.beginPath(); c.moveTo(-0.18, -0.04); c.quadraticCurveTo(-0.32, 0.3, -0.27, 0.44); c.lineTo(0.21, 0.44); c.quadraticCurveTo(0.21, 0.2, 0.15, 0.0); c.closePath(); c.fill();
    cut(c, () => ring(c, 0, -0.09, 0.21, 0.21, 0.028, PI, TAU)); el(c, 0, -0.09, 0.2); poly(c, [[0.17, -0.15], [0.4, -0.07], [0.17, 0.02]], 0.02); el(c, 0.215, 0.1, 0.055, 0.09);
    cut(c, () => el(c, 0.07, -0.12, 0.039));
  },
  bee(c) {
    c.globalAlpha = 0.6; both((s) => el(c, s * 0.25, -0.08, 0.2, 0.105, -s * 0.45)); c.globalAlpha = 1;
    path(c, 0.036, () => both((s) => { c.moveTo(s * 0.05, -0.3); c.lineTo(s * 0.13, -0.42); })); both((s) => el(c, s * 0.14, -0.43, 0.03));
    cut(c, () => ring(c, 0, 0.09, 0.2, 0.27, 0.03)); el(c, 0, 0.09, 0.19, 0.26); el(c, 0, -0.22, 0.125); poly(c, [[-0.04, 0.33], [0.04, 0.33], [0, 0.45]], 0.02);
    cut(c, () => { c.fillRect(-0.2, 0.03, 0.4, 0.06); c.fillRect(-0.2, 0.16, 0.4, 0.06); }); eyes(c, 0.05, -0.24, 0.027);
  },
  elephant(c) {
    both((s) => el(c, s * 0.3, -0.04, 0.19, 0.27)); cut(c, () => ring(c, 0, -0.07, 0.21, 0.25, 0.03)); el(c, 0, -0.07, 0.2, 0.24);
    path(c, 0.135, () => { c.moveTo(0, 0.08); c.quadraticCurveTo(-0.02, 0.36, 0.13, 0.36); });
    eyes(c, 0.095, -0.1, 0.037); cut(c, () => path(c, 0.022, () => { c.moveTo(-0.045, 0.2); c.lineTo(0.05, 0.2); c.moveTo(-0.04, 0.27); c.lineTo(0.05, 0.28); }));
  },
  bat(c) {
    both((s) => { c.beginPath(); c.moveTo(s * 0.04, -0.07); c.lineTo(s * 0.2, -0.24); c.lineTo(s * 0.48, -0.15); c.quadraticCurveTo(s * 0.39, -0.03, s * 0.37, 0.12); c.quadraticCurveTo(s * 0.27, 0.0, s * 0.2, 0.18); c.quadraticCurveTo(s * 0.13, 0.06, s * 0.04, 0.16); c.closePath(); c.fill(); c.lineWidth = 0.02; c.stroke();
      poly(c, [[s * 0.1, -0.17], [s * 0.085, -0.36], [s * 0.01, -0.22]], 0.02); });
    el(c, 0, 0.05, 0.1, 0.17); el(c, 0, -0.13, 0.115); eyes(c, 0.046, -0.14, 0.029); cut(c, () => path(c, 0.02, () => c.arc(0, -0.1, 0.05, 0.25 * PI, 0.75 * PI)));
  },
  squirrel(c) {
    path(c, 0.18, () => { c.moveTo(-0.1, 0.33); c.bezierCurveTo(-0.42, 0.36, -0.46, -0.02, -0.28, -0.18); c.bezierCurveTo(-0.2, -0.26, -0.1, -0.24, -0.12, -0.14); });
    cut(c, () => ring(c, 0.07, 0.19, 0.175, 0.225, 0.03)); el(c, 0.07, 0.19, 0.165, 0.215); el(c, 0.16, -0.13, 0.135); el(c, 0.27, -0.09, 0.07, 0.06); el(c, 0.09, -0.27, 0.045, 0.075, -0.2);
    el(c, 0.16, 0.4, 0.13, 0.045); path(c, 0.065, () => { c.moveTo(0.13, 0.1); c.lineTo(0.27, 0.07); }); el(c, 0.32, 0.06, 0.052); cut(c, () => el(c, 0.2, -0.15, 0.033));
  },
  deer(c) {
    path(c, 0.054, () => both((s) => { c.moveTo(s * 0.07, -0.1); c.quadraticCurveTo(s * 0.2, -0.22, s * 0.22, -0.45); c.moveTo(s * 0.15, -0.2); c.lineTo(s * 0.05, -0.36); c.moveTo(s * 0.21, -0.32); c.lineTo(s * 0.36, -0.42); }));
    both((s) => el(c, s * 0.24, -0.03, 0.12, 0.055, -s * 0.5)); el(c, 0, 0.07, 0.15, 0.2); el(c, 0, 0.25, 0.105, 0.115);
    eyes(c, 0.075, 0.03, 0.033); cut(c, () => el(c, 0, 0.3, 0.05, 0.034));
  },
  octopus(c) {
    el(c, 0, -0.11, 0.27, 0.27);
    path(c, 0.09, () => both((s) => { c.moveTo(s * 0.18, 0.06); c.bezierCurveTo(s * 0.2, 0.32, s * 0.4, 0.3, s * 0.4, 0.14); c.moveTo(s * 0.07, 0.1); c.bezierCurveTo(s * 0.04, 0.3, s * 0.2, 0.28, s * 0.17, 0.42); }));
    eyes(c, 0.1, -0.09, 0.047); cut(c, () => path(c, 0.024, () => c.arc(0, -0.02, 0.06, 0.2 * PI, 0.8 * PI)));
  },
  goose(c) {
    el(c, -0.15, 0.29, 0.29, 0.17); poly(c, [[-0.3, 0.16], [-0.48, 0.12], [-0.38, 0.32]], 0.03); path(c, 0.115, () => { c.moveTo(0.0, 0.24); c.bezierCurveTo(0.2, 0.14, -0.14, -0.08, 0.06, -0.27); }); el(c, 0.09, -0.3, 0.115, 0.095);
    cut(c, () => path(c, 0.026, () => { c.moveTo(-0.3, 0.27); c.quadraticCurveTo(-0.16, 0.4, 0.0, 0.3); }));
    c.beginPath(); c.moveTo(0.17, -0.36); c.lineTo(0.41, -0.31); c.quadraticCurveTo(0.48, -0.27, 0.41, -0.24); c.lineTo(0.17, -0.23); c.closePath(); c.fill();
    cut(c, () => { el(c, 0.1, -0.32, 0.03); path(c, 0.022, () => { c.moveTo(0.2, -0.38); c.lineTo(0.2, -0.21); }); });
  },
  mosquito(c) {
    c.globalAlpha = 0.6; el(c, 0.13, -0.2, 0.2, 0.07, -0.55); el(c, 0.21, -0.12, 0.2, 0.06, -0.22); c.globalAlpha = 1;
    path(c, 0.042, () => { c.moveTo(-0.04, 0.04); c.lineTo(-0.16, 0.2); c.lineTo(-0.11, 0.43); c.moveTo(0.02, 0.06); c.lineTo(0.05, 0.25); c.lineTo(0.13, 0.43); c.moveTo(0.07, 0.04); c.lineTo(0.25, 0.19); c.lineTo(0.37, 0.41); });
    path(c, 0.036, () => { c.moveTo(-0.16, 0.05); c.lineTo(-0.43, 0.3); }); el(c, 0, -0.02, 0.1, 0.09); el(c, -0.14, 0.01, 0.066); el(c, 0.2, 0.01, 0.17, 0.058, 0.2);
    cut(c, () => el(c, -0.15, 0.0, 0.025));
  },
  human(c) {
    el(c, 0, -0.14, 0.19); c.beginPath(); c.moveTo(-0.36, 0.45); c.bezierCurveTo(-0.36, 0.2, -0.2, 0.12, 0, 0.12); c.bezierCurveTo(0.2, 0.12, 0.36, 0.2, 0.36, 0.45); c.closePath(); c.fill();
    eyes(c, 0.07, -0.16, 0.03); cut(c, () => path(c, 0.026, () => c.arc(0, -0.12, 0.085, 0.2 * PI, 0.8 * PI)));
  },
  paw(c) {
    el(c, 0, 0.1, 0.16, 0.15); both((s) => { el(c, s * 0.11, 0.2, 0.125, 0.115); el(c, s * 0.26, -0.06, 0.085, 0.11, s * 0.35); el(c, s * 0.095, -0.25, 0.085, 0.115, s * 0.1); });
  },
  '?'(c) { c.save(); c.scale(0.01, 0.01); c.font = F(900, 84); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 5); c.restore(); },
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/** names drawSpecies knows (anything else that contains one of them, a plural or a common alias resolves too; unknown → a paw print) */
export const SPECIES = Object.keys(PICS).filter((k) => k !== 'paw' && k !== '?');
const ALIAS = { goldfish: 'fish', salmon: 'fish', shark: 'fish', pigeon: 'bird', parrot: 'bird', crow: 'bird', sparrow: 'bird', owl: 'bird', robin: 'bird', duck: 'goose', geese: 'goose', swan: 'goose', hen: 'chicken', rooster: 'chicken',
  puppy: 'dog', kitten: 'cat', person: 'human', people: 'human', humanity: 'human', dolphin: 'whale', orca: 'whale', moose: 'deer', elk: 'deer', reindeer: 'deer', squid: 'octopus', octopuses: 'octopus', mosquitoes: 'mosquito',
  wasp: 'bee', bumblebee: 'bee', piglet: 'pig', calf: 'cow', bull: 'cow', chipmunk: 'squirrel' };
function speciesKey(name) {
  const n = String(name ?? '').toLowerCase().trim(); if (own(PICS, n)) return n; if (own(ALIAS, n)) return ALIAS[n];
  for (const w of n.split(/[^a-z?]+/)) for (const q of [w, w.replace(/s$/, '')]) { if (own(PICS, q)) return q; if (own(ALIAS, q)) return ALIAS[q]; }
  return 'paw';
}
/** Friendly one-colour pictogram (head / body silhouette, eyes cut out) centred on (x, y) in a box of side `size`. name: one of SPECIES, 'paw', '?' (also '300 birds', 'goldfish', 'the dog'…) */
export function drawSpecies(c, name, x, y, size, color = '#ffffff') {
  const key = speciesKey(name), m = c.getTransform(), dev = Math.max(8, size * Math.hypot(m.a, m.b)), px = Math.min(1024, Math.ceil(Math.pow(2, Math.ceil(Math.log2(dev) * 2) / 2)));
  const sp = sprite(`A|${key}|${px}|${color}`, () => { const [cv, g] = mk(px, px); g.translate(px / 2, px / 2); g.scale(px, px); g.fillStyle = g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round'; PICS[key](g); return { c: cv }; });
  c.drawImage(sp.c, x - size / 2, y - size / 2, size, size);
}
/** A paw print (drawIcon-style: centred on (x, y) in a box of side `size`), rotated by `rot` radians */
export function paw(c, x, y, size, color = '#ffffff', rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(size, size); c.fillStyle = color; PICS.paw(c); c.restore(); }
/** One line of "pigeon": a made-up script of three-toed footprints, pecks and scratches filling the box (x, y, w, h). Colour = `color` or the current fillStyle. */
export function pigeonScript(c, x, y, w, h, seed = 1, color) {
  c.save(); const col = color || c.fillStyle; c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  const g = h, lw = Math.max(1.5, g * 0.125); c.lineWidth = lw;
  for (let px = x + g * 0.4, i = 0; px < x + w - g * 0.35 && i < 200; i++) {
    const r = rnd(i, seed), cy = y + h / 2 + jit(i, seed + 2) * g * 0.07;
    if (i && rnd(i, seed + 9) < 0.22) px += g * 0.55;                                     // word gap
    if (r < 0.6) { const L = g * 0.38; c.save(); c.translate(px, cy); c.rotate(Math.round(jit(i, seed + 3) * 2) * PI / 4 + jit(i, seed + 4) * 0.2); c.beginPath(); for (const ta of [-0.62, 0, 0.62]) { c.moveTo(0, g * 0.1); c.lineTo(Math.sin(ta) * L, g * 0.1 - Math.cos(ta) * L); } c.moveTo(0, g * 0.1); c.lineTo(0, g * 0.32); c.stroke(); c.restore(); px += g * 0.8; }
    else if (r < 0.82) { c.beginPath(); c.arc(px - g * 0.08, cy + g * 0.2, lw * 0.8, 0, TAU); c.fill(); if (rnd(i, seed + 5) > 0.45) { c.beginPath(); c.arc(px + g * 0.08, cy - g * 0.16, lw * 0.8, 0, TAU); c.fill(); } px += g * 0.46; }
    else { c.beginPath(); c.moveTo(px - g * 0.1, cy - g * 0.2); c.lineTo(px + g * 0.08, cy + g * 0.22); c.stroke(); px += g * 0.44; }
  }
  c.restore();
}
/** The app's icon centred on (x, y) in a box of side `size`: rounded navy square with a small speech-bubble tail, the mint smiley inside. o: { blink, rim: true } */
export function drawAppIcon(c, x, y, size, o = {}) {
  const s = size, q = s * 0.86, L = x - q / 2, T = y - s * 0.5, B = T + q, p = new Path2D();
  p.roundRect(L, T, q, q, q * 0.27);
  p.moveTo(L + q * 0.2, B - 2); p.quadraticCurveTo(L + q * 0.16, B + s * 0.1, L + q * 0.04, B + s * 0.14); p.quadraticCurveTo(L + q * 0.3, B + s * 0.12, L + q * 0.46, B - 2); p.closePath();
  c.save(); c.lineJoin = 'round';
  if (o.rim !== false) { c.strokeStyle = UI.mint; c.lineWidth = s * 0.075; c.stroke(p); }
  const g = c.createLinearGradient(0, T, 0, B); g.addColorStop(0, '#2c3566'); g.addColorStop(1, UI.navy); c.fillStyle = g; c.fill(p);
  drawAIFace(c, x, T + q * 0.53, q * 0.6, { blink: o.blink || 0 });
  c.restore();
}

// ═════════════════════════ C) SCREEN PAINTERS  (ctx, canvasW, canvasH, opts) ═════════════════════════
// Same convention as ui.js: each paints the whole canvas in virtual units (landscape = 600 tall, portrait = 400 wide), so any
// canvas size / aspect works. App screens are a 400-wide column (centred on wider canvases) and need ≥ 600 virtual px of height.
function page(c, w, h, bg, fn) {
  const k = w >= h ? h / 600 : w / 400, vw = w / k, vh = h / k;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.scale(k, k); c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineCap = 'round'; c.lineJoin = 'round';
  c.fillStyle = bg; c.fillRect(0, 0, vw, vh); fn(vw, vh); c.restore();
}
function text(c, s, x, y, size, color = '#fff', o = {}) { c.fillStyle = color; c.textAlign = o.align || 'left'; c.textBaseline = 'middle'; fit(c, String(s), o.max ?? 1e9, size, o.weight ?? 900, 8, o.fam || FONT); c.fillText(String(s), x, y); }
function para(c, s, x, y, maxW, size, color, o = {}) { c.font = F(o.weight ?? 700, size); const lines = wrapBalanced(c, s, maxW), lh = size * 1.2; lines.forEach((l, i) => text(c, l, x, y + i * lh, size, color, { align: o.align, weight: o.weight ?? 700 })); return lines.length * lh; }
const box = (c, x, y, w, h, r, col) => { c.fillStyle = col; rr(c, x, y, w, h, r); c.fill(); };
const line = (c, x0, y0, x1, y1, col, lw = 3) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
const disc = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const badge = (c, name, x, y, r, bg = UI.mint, fg = UI.navy) => { disc(c, x, y, r, bg); drawSpecies(c, name, x, y, r * 1.5, fg); };
function bar(c, x, y, w, h, v, color, back = UI.panelL) {
  box(c, x, y, w, h, h / 2, back); const fw = Math.max(v > 0 ? h : 0, w * clamp(v));
  if (fw > 0) { box(c, x, y, fw, h, h / 2, color); box(c, x + h * 0.3, y + h * 0.16, Math.max(0, fw - h * 0.6), h * 0.2, h * 0.1, 'rgba(255,255,255,0.35)'); }
}
/** tiny translated bubble for painters (white, mint outline, smiley dot, tail pointing up): left edge x, centre y */
function miniSay(c, x, y, s, fs, maxW, k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k);
  const tfs = fit(c, s, maxW - fs * 2.3, fs), h = fs * 1.75, w = c.measureText(s).width + fs * 2.25, p = new Path2D();
  p.roundRect(0, -h / 2, w, h, h / 2); p.moveTo(fs * 0.7, -h / 2 + 3); p.lineTo(fs * 0.62, -h / 2 - fs * 0.4); p.lineTo(fs * 1.6, -h / 2 + 3); p.closePath();
  c.lineJoin = 'round'; c.strokeStyle = UI.mint; c.lineWidth = Math.max(4, fs * 0.2); c.stroke(p); c.fillStyle = '#ffffff'; c.fill(p);
  disc(c, fs * 0.92, 0, fs * 0.58, UI.navy); drawAIFace(c, fs * 0.92, fs * 0.03, fs * 0.74);
  c.font = F(900, tfs); c.fillStyle = UI.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s, fs * 1.75, fs * 0.04);
  c.restore();
}

/** The app's page in a store. o: { name: 'translate', version: '1.0', speaks: 'dog', price: '$4.99', pressed: 0..1, installing: null | 0..1 (1 = "open") } */
export function drawStore(c, w, h, o = {}) {
  const { name = 'translate', version = '1.0', speaks = 'dog', price = '$4.99', installing = null } = o, p = clamp(o.pressed ?? 0);
  page(c, w, h, UI.navy, (W_, H_) => {
    const cx = W_ / 2, X = cx - 200, f = clamp((H_ - 600) / 120), by = H_ - 76;
    c.strokeStyle = UI.mute; c.lineWidth = 5; c.beginPath(); c.moveTo(X + 38, 32); c.lineTo(X + 26, 44); c.lineTo(X + 38, 56); c.stroke(); text(c, 'store', X + 54, 45, 28, UI.mute);
    drawAppIcon(c, cx, 148 + 20 * f, 150);
    text(c, name, cx, 266 + 30 * f, 56, '#ffffff', { align: 'center', max: 360 }); text(c, 'version ' + version, cx, 312 + 32 * f, 24, UI.mute, { align: 'center', weight: 700 });
    c.font = F(900, 34); const lab = 'speaks: ' + speaks, sw = Math.min(372, c.measureText(lab).width + 96), sy = 386 + 44 * f;
    box(c, cx - sw / 2, sy - 34, sw, 68, 34, UI.panel); badge(c, speaks, cx - sw / 2 + 36, sy, 26); text(c, lab, cx - sw / 2 + 74, sy + 1, 34, '#ffffff', { max: sw - 96 });
    if (installing == null) {
      for (let i = 0; i < 5; i++) drawIcon(c, 'star', cx + (i - 2) * 38, 452 + 52 * f, 34, UI.sunny);
      c.save(); c.translate(cx, by + 5 * p); c.scale(1 - 0.04 * p, 1 - 0.06 * p); box(c, -170, -42, 340, 84, 42, p > 0 ? mix(UI.mint, '#ffffff', p * 0.7) : UI.mint); text(c, 'get · ' + price, 0, 2, 40, UI.navy, { align: 'center', max: 300 }); c.restore();
    } else {
      const v = clamp(installing), done = v >= 1, pc = Math.round(v * 100) + '%';
      text(c, done ? 'installed' : 'installing…', cx, 452 + 52 * f, 32, UI.mint, { align: 'center' });
      if (done) { box(c, cx - 170, by - 42, 340, 84, 42, UI.mint); drawIcon(c, 'check', cx - 66, by, 44, UI.navy); text(c, 'open', cx + 16, by + 2, 40, UI.navy, { align: 'center' }); }
      else { const fw = Math.max(84, 340 * v); box(c, cx - 170, by - 42, 340, 84, 42, UI.panelL); box(c, cx - 170, by - 42, fw, 84, 42, UI.mint); text(c, pc, cx, by + 2, 40, '#ffffff', { align: 'center' }); c.save(); c.beginPath(); c.rect(cx - 170, by - 42, fw, 84); c.clip(); text(c, pc, cx, by + 2, 40, UI.navy, { align: 'center' }); c.restore(); }
    }
  });
}
/** The app in use. o: { from: 'dog', to: 'english', state: 'listening' | 'result' | 'error' | 'nothing', text, t (animates), level: 0..1 (mic level; default wiggles with t) } */
export function drawLive(c, w, h, o = {}) {
  const { from = 'dog', to = 'english', state = 'listening', t = 0 } = o, hear = state === 'listening', err = state === 'error', none = state === 'nothing';
  const level = clamp(o.level ?? (hear ? 0.55 + 0.45 * Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1) : 0.3)), acc = err ? UI.coral : none ? UI.mute : UI.mint;
  page(c, w, h, UI.navy, (W_, H_) => {
    const cx = W_ / 2, X = cx - 200, R = clamp((H_ - 392) / 2, 66, 122), vy = 98 + R, q = R + 10, L = q * 0.36;
    drawChip(c, cx, 46, { from, to, size: 28, shadow: false });
    c.strokeStyle = UI.panelL; c.lineWidth = 5; c.beginPath(); c.arc(cx, vy, R, 0, TAU); c.stroke();
    if (hear) for (let j = 0; j < 2; j++) { const ph = (t / 1.3 + j * 0.5) % 1; c.strokeStyle = rgba(UI.mint, 0.8 * (1 - ph)); c.lineWidth = 5 - 3 * ph; c.beginPath(); c.arc(cx, vy, R * (0.3 + 0.7 * ph), 0, TAU); c.stroke(); }
    c.strokeStyle = acc; c.lineWidth = 7; c.beginPath();
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(cx + sx * q, vy + sy * (q - L)); c.arcTo(cx + sx * q, vy + sy * q, cx + sx * (q - L), vy + sy * q, q * 0.16); c.lineTo(cx + sx * (q - L), vy + sy * q); }
    c.stroke();
    drawSpecies(c, from, cx, vy, R * (1.12 + 0.06 * level), err || none ? acc : '#ffffff');
    drawWave(c, X + 40, vy + R + 30, 320, 58, { kind: err ? 'noise' : 'speech', color: acc, seed: 2, amp: hear ? 0.3 + 0.7 * level : none ? 0.04 : err ? 0.9 : 0.45, phase: hear ? t * 150 : 40 });
    const ty = vy + R + 112, th = H_ - 22 - ty, tx = X + 20, tw_ = 360;
    if (hear) { box(c, tx, ty, tw_, th, 30, UI.panel); drawIcon(c, 'dots', cx - 108, ty + th / 2, 56, UI.mint, { t }); text(c, 'listening…', cx - 66, ty + th / 2 + 1, 34, UI.mint); }
    else if (err) { box(c, tx, ty, tw_, th, 30, UI.coral); drawIcon(c, 'warn', cx, ty + th * 0.34, Math.min(64, th * 0.42), '#ffffff', { ink: UI.coral }); text(c, o.text ?? 'meaning unclear', cx, ty + th * 0.72, 34, '#ffffff', { align: 'center', max: tw_ - 40 }); }
    else if (none) { box(c, tx, ty, tw_, th, 30, UI.panel); text(c, o.text ?? '(nothing)', cx, ty + th / 2, 40, UI.mute, { align: 'center', max: tw_ - 40 }); }
    else {
      box(c, tx, ty, tw_, th, 30, '#ffffff'); c.strokeStyle = UI.mint; c.lineWidth = 6; rr(c, tx, ty, tw_, th, 30); c.stroke();
      const s = String(o.text ?? "you're back! you're back!"); let fs = 46, ls;
      for (;;) { c.font = F(900, fs); ls = wrapBalanced(c, s, tw_ - 44); if (fs <= 20 || ls.length * fs * 1.14 <= th - 30) break; fs *= 0.92; }
      ls.forEach((l, i) => text(c, l, cx, ty + th / 2 + (i - (ls.length - 1) / 2) * fs * 1.14 + 1, fs, UI.ink, { align: 'center', max: tw_ - 30 }));
    }
  });
}
const LANG40 = ['dog', 'cat', 'bird', 'goldfish', 'cow', 'pig', 'chicken', 'bee', 'whale', 'elephant', 'bat', 'squirrel', 'deer', 'octopus', 'goose', 'mosquito', 'hamster', 'horse', 'sheep', 'goat',
  'rabbit', 'pigeon', 'crow', 'parrot', 'duck', 'frog', 'snail', 'ant', 'spider', 'mouse', 'fox', 'owl', 'seal', 'dolphin', 'crab', 'turtle', 'lizard', 'moth', 'worm', 'slug'];
/**
 * The list of languages. o: { items: [name | { name, state: 'ok' (tick) | 'new' (badge) | 'loading' (spinner) | 'error' (coral row) }], scroll: 0 (virtual px, any size),
 *   t (spins the spinners), title: 'languages' }.  Default = 40 languages; ≤ 5 items get taller rows (row pitch = 88..132).
 */
export function drawLangs(c, w, h, o = {}) {
  const { scroll = 0, t = 0, title = 'languages' } = o;
  const items = (o.items || LANG40.map((name, i) => ({ name, state: i === 2 ? 'new' : i === 3 ? 'loading' : i === 6 ? 'error' : i > 7 && rnd(i, 4) < 0.22 ? 'new' : 'ok' }))).map((it) => (typeof it === 'string' ? { name: it, state: 'ok' } : it));
  page(c, w, h, UI.navy, (W_, H_) => {
    const cx = W_ / 2, X = cx - 200, head = 96, n = items.length, rh = clamp((H_ - head - 12) / Math.max(1, n), 88, 150), bh = rh - 14, r = Math.min(34, bh * 0.36);
    for (let i = Math.max(0, Math.floor((scroll - 8) / rh)); i < n; i++) {
      const y = head + 8 + i * rh - scroll; if (y > H_) break;
      const it = items[i], err = it.state === 'error', bx = X + 14, ix = bx + 372 - 46, iy = y + bh / 2;
      box(c, bx, y, 372, bh, Math.min(28, bh / 2), err ? UI.coral : UI.panel); badge(c, it.name, bx + 16 + r, iy, r, err ? '#ffffff' : UI.mint, err ? UI.coral : UI.navy);
      text(c, it.name, bx + 30 + r * 2, iy + 1, 36, '#ffffff', { max: 372 - (30 + r * 2) - 96 });
      if (it.state === 'new') { box(c, ix - 44, iy - 21, 78, 42, 21, UI.sunny); text(c, 'new', ix - 5, iy + 1, 26, UI.ink, { align: 'center' }); }
      else if (it.state === 'loading') { c.lineWidth = 7; c.strokeStyle = UI.panelL; c.beginPath(); c.arc(ix, iy, 17, 0, TAU); c.stroke(); c.strokeStyle = UI.mint; c.beginPath(); c.arc(ix, iy, 17, t * 6 + i, t * 6 + i + 1.9); c.stroke(); }
      else if (err) drawIcon(c, 'warn', ix, iy, 46, '#ffffff', { ink: UI.coral });
      else drawIcon(c, 'check', ix, iy, 44, UI.mint);
    }
    c.fillStyle = UI.navy; c.fillRect(0, 0, W_, head - 2); const g = c.createLinearGradient(0, head - 2, 0, head + 14); g.addColorStop(0, UI.navy); g.addColorStop(1, rgba(UI.navy, 0)); c.fillStyle = g; c.fillRect(0, head - 2, W_, 16);
    drawAppIcon(c, X + 48, 50, 58); text(c, title, X + 90, 52, 40, '#ffffff', { max: 208 }); box(c, X + 400 - 14 - 84, 29, 84, 46, 23, UI.panelL); text(c, n, X + 400 - 56, 53, 28, UI.mint, { align: 'center', max: 70 });
  });
}
/** An update card. o: { title: 'now speaks: cat' (the part after ':' is shown big, with its pictogram), pct: 0..1 (1 = "ready"), note } */
export function drawUpdate(c, w, h, o = {}) {
  const { title = 'now speaks: cat' } = o, p = clamp(o.pct ?? 0.62), done = p >= 1, [a, b] = String(title).split(/:\s*/, 2);
  page(c, w, h, UI.navy, (W_, H_) => {
    const cx = W_ / 2, X = cx - 200, f = clamp((H_ - 600) / 120), by = 430 + 56 * f;
    drawAppIcon(c, cx, 100 + 14 * f, 112); text(c, 'update', cx, 192 + 22 * f, 26, UI.mute, { align: 'center', weight: 700 });
    if (b) {
      text(c, a + ':', cx, 244 + 30 * f, 44, '#ffffff', { align: 'center', max: 360 });
      const R = 44, fs = fit(c, b, 232, 84), bw = c.measureText(b).width, x0 = cx - (R * 2 + 20 + bw) / 2, yy = 334 + 40 * f;
      badge(c, b, x0 + R, yy, R); text(c, b, x0 + R * 2 + 20, yy + 3, fs, UI.mint);
    } else para(c, title, cx, 264 + 30 * f, 360, 50, '#ffffff', { weight: 900, align: 'center' });
    bar(c, X + 40, by, 320, 36, p, UI.mint);
    if (done) { drawIcon(c, 'check', cx - 72, by + 79, 46, UI.mint); text(c, 'ready', cx - 38, by + 80, 44, UI.mint); } else text(c, Math.round(p * 100) + '%', cx, by + 80, 44, UI.mint, { align: 'center' });
    text(c, o.note ?? `keep your ${b || 'pet'} nearby`, cx, by + 134, 26, UI.mute, { align: 'center', weight: 700, max: 360 });
  });
}
/** A running log of translated lines. o: { title: 'today', lines: [...], scroll (virtual px; default = pinned to the newest line), highlight: 'hey' (word marked in every line), count: 4000 } */
export function drawTranscript(c, w, h, o = {}) {
  const { title = 'today', highlight = 'hey', count = 4000 } = o, lines = o.lines || ['hey.', 'hey!', 'food?', 'hey.', 'hey hey hey.', 'ball!', 'hey.', 'you are back!', 'hey.', 'hey!'];
  page(c, w, h, UI.navy, (W_, H_) => {
    const cx = W_ / 2, X = cx - 200, head = 96, rh = 76, sc = o.scroll ?? Math.max(0, lines.length * rh + 16 - (H_ - head)), hl = String(highlight || '').toLowerCase();
    lines.forEach((ln0, i) => {
      const ln = String(ln0 ?? ''), y = head + 10 + i * rh - sc; if (y > H_ || y < head - rh) return;
      const fs = fit(c, ln, 320, 34), tw_ = c.measureText(ln).width, bx = X + 22, low = ln.toLowerCase();
      box(c, bx, y, tw_ + 48, rh - 14, 24, '#ffffff'); c.strokeStyle = UI.mint; c.lineWidth = 4; rr(c, bx, y, tw_ + 48, rh - 14, 24); c.stroke();
      for (let from = 0, j; hl && (j = low.indexOf(hl, from)) >= 0; from = j + hl.length) { c.font = F(900, fs); const x0 = c.measureText(ln.slice(0, j)).width, x1 = c.measureText(ln.slice(0, j + hl.length)).width; box(c, bx + 24 + x0 - 5, y + 9, x1 - x0 + 10, rh - 32, 10, UI.sunny); }
      c.font = F(900, fs); c.fillStyle = UI.ink; c.textAlign = 'left'; c.fillText(ln, bx + 24, y + (rh - 14) / 2 + 1);
    });
    c.fillStyle = UI.navy; c.fillRect(0, 0, W_, head - 2); text(c, title, X + 26, 52, 44, '#ffffff', { max: 190 });
    const cs = fmtNum(count), cw_ = textW(cs, F(900, 34)) + 78; box(c, X + 380 - cw_, 24, cw_, 56, 28, UI.mint); drawIcon(c, 'chat', X + 380 - cw_ + 34, 54, 34, UI.navy); text(c, cs, X + 380 - 20, 53, 34, UI.navy, { align: 'right' });
  });
}
const AVA = [UI.coral, UI.sunny, UI.blue, UI.purple, UI.green, '#f08a52', '#ff8fb3', UI.mintD];
/** A group chat; avatars are paw prints. o: { title: 'lamp post', sub: '14 members', msgs: [{ who, text, time, me }], k: 0..1 (messages arrive one by one; the newest stays in view) } */
export function drawChat(c, w, h, o = {}) {
  const { title = 'lamp post', sub = '14 members' } = o;
  const msgs = o.msgs || [{ who: 'rex', text: 'who was here??', time: '7:02' }, { who: 'bella', text: 'me.', time: '7:02' }, { who: 'max', text: 'also me. twice.', time: '7:03' }, { text: 'on my way!', time: '7:04', me: true }, { who: 'rex', text: 'bring the ball', time: '7:04' }];
  page(c, w, h, UI.navyD, (W_, H_) => {
    const cx = W_ / 2, X = cx - 200, head = 100, vis = clamp(o.k ?? 1) * msgs.length, nv = Math.min(msgs.length, Math.ceil(vis - 1e-6)), L = []; let yAcc = 0;
    for (let i = 0; i < nv; i++) {
      const m = msgs[i], fr = clamp(vis - i); c.font = F(700, 30);
      const ls = wrapLines(c, String(m.text ?? ''), 236), bw = Math.max(...ls.map((l) => c.measureText(l).width)) + 40, bh = ls.length * 36 + 26, top = m.me ? 0 : 30;
      L.push({ m, ls, bw, bh, y: yAcc + top, fr }); yAcc += (top + bh + 16) * ease.out(fr);
    }
    const off = Math.max(0, yAcc - (H_ - head - 20));
    c.save(); c.beginPath(); c.rect(0, head, W_, H_ - head); c.clip();
    for (const { m, ls, bw, bh, y, fr } of L) {
      const yy = head + 16 + y - off, col = AVA[strHash(m.who) % AVA.length], bx = m.me ? X + 380 - bw : X + 78, sc = ease.outBack(clamp(fr / 0.7));
      c.save(); c.translate(m.me ? X + 380 : X + 78, yy + bh); c.scale(sc, sc); c.translate(-(m.me ? X + 380 : X + 78), -(yy + bh)); c.globalAlpha = clamp(fr * 3);
      if (!m.me) { disc(c, X + 44, yy + bh - 24, 24, col); paw(c, X + 44, yy + bh - 23, 31, '#ffffff', -0.2); text(c, m.who ?? '', bx + 4, yy - 13, 22, col); if (m.time) { const nw = c.measureText(String(m.who ?? '')).width; text(c, m.time, bx + 12 + nw, yy - 13, 20, UI.mute, { weight: 700 }); } }
      else if (m.time) text(c, m.time, bx - 10, yy + bh - 16, 20, UI.mute, { weight: 700, align: 'right' });
      box(c, bx, yy, bw, bh, 22, m.me ? UI.mint : '#ffffff');
      ls.forEach((l, j) => text(c, l, bx + 20, yy + 13 + 18 + j * 36, 30, m.me ? UI.navy : UI.ink, { weight: 700 }));
      c.restore();
    }
    c.restore();
    c.fillStyle = UI.panel; c.fillRect(0, 0, W_, head); disc(c, X + 50, 50, 31, UI.mint); paw(c, X + 50, 51, 40, UI.navy, 0.15);
    text(c, title, X + 96, 38, 36, '#ffffff', { max: 290 }); text(c, sub, X + 96, 73, 24, UI.mute, { weight: 700, max: 290 });
  });
}
/** A restaurant menu card (portrait or landscape). o: { title: 'menu', items: [{ name, price, note }], k: 0..1 (the notes pop in one by one) }; a `note` is a tiny translated bubble under its dish */
export function drawMenu(c, w, h, o = {}) {
  const { title = 'menu' } = o, items = o.items || [{ name: 'fish of the day', price: '18', note: 'his name was carl.' }, { name: 'chicken soup', price: '9', note: 'rude.' }, { name: 'garden salad', price: '7' }, { name: 'honey cake', price: '6', note: 'we want it back.' }];
  page(c, w, h, UI.paper, (W_, H_) => {
    c.strokeStyle = UI.ink; c.lineWidth = 5; rr(c, 14, 14, W_ - 28, H_ - 28, 24); c.stroke(); c.lineWidth = 2; rr(c, 24, 24, W_ - 48, H_ - 48, 16); c.stroke();
    text(c, title, W_ / 2, 76, 62, UI.ink, { align: 'center', max: W_ - 120 });
    line(c, W_ / 2 - 74, 120, W_ / 2 - 18, 120, UI.ink, 4); line(c, W_ / 2 + 18, 120, W_ / 2 + 74, 120, UI.ink, 4); disc(c, W_ / 2, 120, 7, UI.coral);
    const top = 142, rh = Math.min(118, (H_ - top - 46) / Math.max(1, items.length)), L = 46, R = W_ - 46, nn = items.filter((it) => it.note).length; let ni = 0;
    items.forEach((it, i) => {
      const y = top + i * rh + Math.min(34, rh * 0.32), pr = String(it.price ?? '');
      c.font = F(700, 32, MONO); const pw = c.measureText(pr).width; c.fillStyle = UI.ink; c.textAlign = 'right'; c.fillText(pr, R, y);
      fit(c, it.name, R - L - pw - 40, 34); const nw = c.measureText(it.name).width; c.textAlign = 'left'; c.fillText(it.name, L, y);
      if (R - pw - 14 > L + nw + 14) { c.setLineDash([2, 10]); line(c, L + nw + 14, y + 11, R - pw - 14, y + 11, 'rgba(29,20,32,0.55)', 4); c.setLineDash([]); }
      if (it.note) { const kk = ease.outBack(clamp(clamp(o.k ?? 1) * nn - ni)); ni++; if (kk > 0.01) miniSay(c, L + 26, y + Math.min(57, rh * 0.54), String(it.note), Math.min(26, rh * 0.25), R - L - 30, kk); }
    });
  });
}
const XTHING = {
  sock(c) {
    const p = new Path2D(); p.moveTo(-24, -52); p.lineTo(22, -52); p.lineTo(22, 6); p.quadraticCurveTo(24, 22, 40, 24); p.bezierCurveTo(84, 26, 86, 66, 52, 66); p.lineTo(4, 66); p.bezierCurveTo(-24, 66, -24, 40, -24, 24); p.closePath();
    c.fill(p); c.shadowBlur = 0; c.save(); c.clip(p); c.fillStyle = 'rgba(9,16,38,0.82)'; c.fillRect(-30, -41, 60, 9); c.fillRect(-30, -24, 60, 9); c.strokeStyle = 'rgba(9,16,38,0.7)'; c.lineWidth = 4.5; c.beginPath(); c.arc(74, 46, 26, 1.9, 4.4); c.stroke(); c.beginPath(); c.arc(-24, 66, 27, -1.45, -0.1); c.stroke(); c.restore();
  },
  ball(c) { c.beginPath(); c.arc(8, 8, 38, 0, TAU); c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(9,16,38,0.75)'; c.lineWidth = 5; c.beginPath(); c.arc(-38, 8, 40, -0.75, 0.75); c.stroke(); c.beginPath(); c.arc(54, 8, 40, PI - 0.75, PI + 0.75); c.stroke(); },
  key(c) { c.lineWidth = 12; c.strokeStyle = c.fillStyle; c.beginPath(); c.arc(-34, 8, 17, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-17, 8); c.lineTo(60, 8); c.moveTo(38, 8); c.lineTo(38, 28); c.moveTo(56, 8); c.lineTo(56, 24); c.stroke(); },
};
/** Landscape light-box X-ray of a dog with one unmistakable thing inside. o: { thing: 'sock' | 'ball' | 'key', label: 'x-ray · biscuit' } */
export function drawXray(c, w, h, o = {}) {
  const { thing = 'sock', label = 'x-ray · biscuit' } = o;
  page(c, w, h, '#e6ecf8', (W_, H_) => {
    const fx = 24, fy = 24, fw = W_ - 48, fh = H_ - 48, g = c.createLinearGradient(0, fy, 0, fy + fh); g.addColorStop(0, '#0e1c3e'); g.addColorStop(1, '#070d20');
    c.fillStyle = g; rr(c, fx, fy, fw, fh, 22); c.fill(); c.save(); rr(c, fx, fy, fw, fh, 22); c.clip();
    const rg = c.createRadialGradient(W_ / 2, H_ / 2, 40, W_ / 2, H_ / 2, H_ * 0.8); rg.addColorStop(0, 'rgba(120,170,255,0.22)'); rg.addColorStop(1, 'rgba(120,170,255,0)'); c.fillStyle = rg; c.fillRect(fx, fy, fw, fh);
    if (label) text(c, label, fx + 26, fy + fh - 30, 24, 'rgba(200,225,255,0.62)', { fam: MONO, weight: 700 });
    const u = Math.min(fh / 470, fw / 720), bone = 'rgba(236,246,255,0.86)'; c.translate(W_ / 2 - 33 * u, H_ / 2 + 14 * u); c.scale(u, u);
    // soft tissue: one path (union) so the overlaps do not add up
    const b = new Path2D(), E = (x, y, rx, ry, rot = 0) => { b.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); b.ellipse(x, y, rx, ry, rot, 0, TAU); };
    E(-20, 0, 195, 88); E(95, -8, 95, 98); E(-150, -6, 90, 86); E(215, -140, 70, 62); E(175, -128, 30, 58, 0.35); E(-255, -78, 20, 62, -0.55);
    b.moveTo(100, -90); b.lineTo(150, -150); b.lineTo(240, -105); b.lineTo(190, -20); b.closePath(); b.roundRect(250, -140, 92, 52, 24);
    for (const lx of [100, 152, -205, -150]) b.roundRect(lx, 30, 47, 150, 22);
    c.save(); c.shadowColor = 'rgba(150,200,255,0.55)'; c.shadowBlur = 22; c.fillStyle = 'rgba(160,210,255,0.2)'; c.fill(b); c.restore();
    c.strokeStyle = 'rgba(200,232,255,0.32)'; c.lineWidth = 3; c.stroke(b); c.fillStyle = 'rgba(160,210,255,0.1)'; c.fill(b);
    // bones
    c.strokeStyle = bone; c.fillStyle = bone;
    c.lineWidth = 7; for (let i = 0; i < 4; i++) { const x0 = 132 - i * 30; c.beginPath(); c.moveTo(x0, -54); c.quadraticCurveTo(x0 + 24, 6, x0 - 14, 52 - i * 5); c.stroke(); }
    c.lineWidth = 12; c.setLineDash([15, 9]); c.lineCap = 'butt'; c.beginPath(); c.moveTo(170, -104); c.quadraticCurveTo(110, -62, 20, -58); c.quadraticCurveTo(-120, -52, -215, -62); c.quadraticCurveTo(-248, -72, -268, -122); c.stroke(); c.setLineDash([]); c.lineCap = 'round';
    c.lineWidth = 10; for (const [x0, x1] of [[120, 123], [172, 175], [-175, -181], [-122, -126]]) { c.beginPath(); c.moveTo(x0, -22); c.lineTo(x1, 80); c.lineTo(x1 + 2, 164); c.lineTo(x1 + 26, 166); c.stroke(); disc(c, x1, 80, 9, bone); }
    c.lineWidth = 8; c.beginPath(); c.ellipse(-150, -26, 42, 28, 0, 0, TAU); c.stroke();
    el(c, 212, -142, 52, 46); c.beginPath(); c.roundRect(246, -137, 86, 38, 16); c.fill(); disc(c, 232, -150, 13, '#0b1630'); disc(c, 322, -124, 6, '#0b1630'); line(c, 250, -92, 326, -92, bone, 6);
    // the thing: brightest object on the film
    c.save(); c.translate(-52, 8); c.rotate(-0.38); c.scale(1.34, 1.34); c.shadowColor = 'rgba(200,230,255,0.95)'; c.shadowBlur = 26; c.fillStyle = '#ffffff'; (XTHING[thing] || XTHING.sock)(c); c.restore();
    c.restore();
  });
}
function raggedHole(c, x, y, w, h, seed) {
  const n = 24, pts = [], cx = x + w / 2, cy = y + h / 2;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, k = (i % 2 ? 0.9 : 1) - 0.13 * rnd(i, seed), ca = Math.cos(a), sa = Math.sin(a); pts.push([cx + Math.sign(ca) * Math.pow(Math.abs(ca), 0.7) * w / 2 * k, cy + Math.sign(sa) * Math.pow(Math.abs(sa), 0.7) * h / 2 * (0.84 + 0.16 * rnd(i + 50, seed))]); }
  const p = new Path2D(); pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); p.closePath();
  c.save(); c.lineJoin = 'bevel';
  c.strokeStyle = 'rgba(70,45,20,0.4)'; c.lineWidth = 12; c.stroke(p); c.strokeStyle = '#fffdf6'; c.lineWidth = 8; c.stroke(p);              // torn, lighter paper edge
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#0b0805'); g.addColorStop(1, '#3b2c21'); c.fillStyle = g; c.fill(p);   // deep, lit from below
  c.fillStyle = '#eadbb9'; c.strokeStyle = 'rgba(70,45,20,0.5)'; c.lineWidth = 1.5;
  for (const i of [3, 10, 15, 21]) { const a = pts[i], b = pts[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(lerp(mx, cx, 0.34), lerp(my, cy, 0.42)); c.closePath(); c.fill(); c.stroke(); }   // little flaps hanging in
  c.restore();
}
/** Landscape: an open dictionary spread. o: { title: 'dog – english', entries: [{ word, def }] (first half on the left page), holes: [indices whose definition is a ragged hole] } */
export function drawDictionary(c, w, h, o = {}) {
  const entries = o.entries || [{ word: 'sit', def: 'a suggestion.' }, { word: 'walk', def: 'the best word. say it again.' }, { word: 'later', def: '' }, { word: 'squirrel', def: 'emergency.' },
    { word: 'bath', def: 'betrayal.' }, { word: 'tomorrow', def: '' }, { word: 'good boy', def: 'me. always me.' }, { word: 'vet', def: 'a car ride. no further comment.' }];
  const holes = o.holes || (o.entries ? [] : [2, 5]), title = o.title ?? 'dog – english';
  page(c, w, h, '#f7ecd4', (W_, H_) => {
    const mid = W_ / 2, g = c.createLinearGradient(0, 0, W_, 0);
    for (const [s, col] of [[0, '#e9d9b8'], [0.05, '#fbf3e0'], [0.44, '#f7ecd4'], [0.5, '#c9b38a'], [0.56, '#f7ecd4'], [0.95, '#fbf3e0'], [1, '#e9d9b8']]) g.addColorStop(s, col);
    c.fillStyle = g; c.fillRect(0, 0, W_, H_); line(c, mid, 0, mid, H_, 'rgba(90,60,30,0.4)', 3);
    const per = Math.ceil(entries.length / 2), pw = mid - 78, top = 82, eh = (H_ - top - 22) / Math.max(1, per);
    for (const pg of [0, 1]) { const x0 = pg ? mid + 40 : 38; text(c, title, pg ? x0 + pw : x0, 40, 24, '#8a7355', { align: pg ? 'right' : 'left', weight: 700 }); line(c, x0, 62, x0 + pw, 62, 'rgba(90,60,30,0.45)', 3); }
    entries.forEach((en, i) => {
      const pg = i < per ? 0 : 1, x0 = pg ? mid + 40 : 38, y = top + (i - pg * per) * eh;
      text(c, en.word, x0, y + 26, Math.min(42, eh * 0.36), UI.ink, { max: pw });
      if (holes.includes(i)) raggedHole(c, x0 + 6, y + 50, pw * 0.56, Math.min(86, eh - 54), i + 1);
      else { c.font = F(700, 26); wrapLines(c, String(en.def || ''), pw).slice(0, 2).forEach((l, j) => text(c, l, x0, y + 66 + j * 31, 26, SOFT, { weight: 700, max: pw })); }
    });
  });
}
/** A study card with room for a pictogram. o: { title: 'woof', sub, n: '1/5', species: 'dog' | draw(ctx, cx, cy, r) } */
export function drawFlashcard(c, w, h, o = {}) {
  const { title = 'woof', sub = '= hello. probably.', n = '1/5' } = o;
  page(c, w, h, UI.paper, (W_, H_) => {
    c.strokeStyle = UI.ink; c.lineWidth = 6; rr(c, 14, 14, W_ - 28, H_ - 28, 34); c.stroke();
    const cx = W_ / 2, r = Math.min(W_ * 0.3, H_ * 0.2), cy = 92 + r, ty = cy + r + 40 + (H_ - cy - r - 150) * 0.32;
    if (n) { c.font = F(900, 28); const nw = c.measureText(n).width + 36; box(c, W_ - 36 - nw, 34, nw, 46, 23, UI.ink); text(c, n, W_ - 36 - nw / 2, 58, 28, UI.paper, { align: 'center' }); }
    disc(c, cx, cy, r, UI.mint); c.strokeStyle = UI.ink; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
    if (o.draw) { c.save(); o.draw(c, cx, cy, r); c.restore(); } else drawSpecies(c, o.species || 'dog', cx, cy, r * 1.5, UI.navy);
    text(c, title, cx, ty, 84, UI.ink, { align: 'center', max: W_ - 70 }); if (sub) para(c, sub, cx, ty + 76, W_ - 70, 32, SOFT, { align: 'center' });
  });
}
/** A contract page whose second signature is a paw print. o: { title: 'agreement', parties: ['gary', 'the dog'], clauses: [...], signed: 0..1 (first signature writes on), paw: 0..1 (the paw slams down) } */
export function drawDeal(c, w, h, o = {}) {
  const { title = 'agreement', parties = ['gary', 'the dog'] } = o, clauses = o.clauses || ['one walk a day. minimum.', 'the sofa is shared.', 'no more vacuum cleaner.'], k1 = clamp(o.signed ?? 1), k2 = clamp(o.paw ?? 1);
  page(c, w, h, UI.paper, (W_, H_) => {
    const cx = W_ / 2, L = 34, R = W_ - 34, sy = H_ - 90, half = (R - L - 30) / 2;
    text(c, title, cx, 60, 52, UI.ink, { align: 'center', max: W_ - 60 }); line(c, L, 100, R, 100, UI.ink, 5);
    text(c, `between ${parties[0]} and ${parties[1]}`, cx, 134, 26, '#7a6f66', { align: 'center', weight: 700, max: W_ - 60 });
    let y = 190; clauses.forEach((cl, i) => { if (y > sy - 110) return; disc(c, L + 20, y, 20, UI.ink); text(c, i + 1, L + 20, y + 1, 24, UI.paper, { align: 'center' }); y += para(c, cl, L + 54, y, R - L - 54, 30, UI.ink) + 24; });
    [0, 1].forEach((i) => { const x0 = L + i * (half + 30); line(c, x0, sy, x0 + half, sy, UI.ink, 4); text(c, parties[i], x0 + half / 2, sy + 30, 24, '#7a6f66', { align: 'center', weight: 700, max: half }); });
    if (k1 > 0) { const pts = [], sw = Math.min(half - 40, 190); for (let i = 0; i <= 130; i++) { const v = i / 130, th = v * TAU * 5, am = 13 + 22 * Math.exp(-v * 7); pts.push([L + 16 + v * sw - am * 0.85 * Math.sin(th), sy - 10 - am * (1 - Math.cos(th)) * 0.95]); } pts.push([L + 16 + sw + 26, sy - 22]); c.strokeStyle = '#3d5afe'; c.lineWidth = 4.5; partial(c, pts, k1); }
    if (k2 > 0) { c.save(); c.globalAlpha = clamp(k2 * 2.5); paw(c, L + half + 30 + half / 2, sy - 42, 88 * lerp(2.4, 1, ease.inCubic(k2)), MUD, 0.22); c.restore(); }
  });
}
/** An invoice. o: { from: 'the bees', to: 'humanity', lines: [[item, amount]], total (default: the sum), stamp: text of a red stamp (e.g. 'overdue') } */
export function drawInvoice(c, w, h, o = {}) {
  const { from = 'the bees', to = 'humanity', stamp: st } = o, lines = o.lines || [['pollination', '1,000,000'], ['honey (borrowed)', '40,000'], ['being swatted at', '12']];
  const total = o.total ?? fmtNum(lines.reduce((a, l) => a + (parseFloat(String(l[1]).replace(/[^0-9.]/g, '')) || 0), 0));
  page(c, w, h, UI.paper, (W_, H_) => {
    const L = 30, R = W_ - 30, lh = clamp((H_ - 228 - (st ? 250 : 150)) / Math.max(1, lines.length), 34, 72), fs = Math.min(30, lh * 0.58), ty = Math.min(H_ - 58, 228 + lh * lines.length + 52);
    c.fillStyle = UI.ink; c.fillRect(0, 0, W_, 104); text(c, 'invoice', L, 54, 54, UI.sunny, { max: W_ - 150 }); badge(c, from, R - 36, 52, 34, UI.sunny, UI.ink);
    [['from', from], ['to', to]].forEach(([l, v], i) => { text(c, l, L, 147 + i * 46, 24, '#7a6f66', { weight: 700 }); text(c, v, L + 76, 146 + i * 46, 34, UI.ink, { max: R - L - 80 }); });
    line(c, L, 222, R, 222, UI.ink, 4);
    lines.forEach(([n, a], i) => { const y = 228 + lh * (i + 0.5); text(c, a, R, y, fs, UI.ink, { align: 'right', fam: MONO, weight: 700 }); const aw = c.measureText(String(a)).width; text(c, n, L, y, fs, UI.ink, { weight: 700, max: R - L - aw - 20 }); line(c, L, y + lh * 0.48, R, y + lh * 0.48, 'rgba(29,20,32,0.16)', 2); });
    box(c, L - 8, ty - 36, R - L + 16, 72, 16, 'rgba(255,209,102,0.6)'); text(c, 'total', L + 8, ty + 1, 40, UI.ink); text(c, total, R - 8, ty + 1, 40, UI.ink, { align: 'right', max: R - L - 150 });
    if (st) { c.save(); c.translate(W_ * 0.56, Math.min(H_ - 78, ty + 128)); c.rotate(-0.13); c.strokeStyle = '#d8434a'; c.lineWidth = 8; const sw = Math.min(W_ * 0.74, textW(st, F(900, 60)) + 50); rr(c, -sw / 2, -46, sw, 92, 16); c.stroke(); text(c, st, 0, 3, 60, '#d8434a', { align: 'center', max: sw - 30 }); c.restore(); }
  });
}
/** Landscape street sign: the same word in several languages; the last line is in "pigeon". o: { lines: ['welcome', 'bienvenue', …], pigeon: true, bg, seed } */
export function drawPigeonSign(c, w, h, o = {}) {
  const lines = o.lines || ['welcome', 'bienvenue', 'willkommen', 'bienvenidos'], pig = o.pigeon !== false;
  page(c, w, h, o.bg || '#3554d1', (W_, H_) => {
    c.strokeStyle = '#ffffff'; c.lineWidth = 10; rr(c, 20, 20, W_ - 40, H_ - 40, 40); c.stroke();
    const ws = lines.map((_, i) => (i ? 0.84 : 1.3)), PR = 1.25, u = (H_ - 104) / (ws.reduce((a, b) => a + b, 0) + (pig ? PR : 0)); let y = 52;
    lines.forEach((l, i) => { const rh = ws[i] * u; text(c, l, W_ / 2, y + rh / 2 + 2, rh * (i ? 0.74 : 0.8), i ? 'rgba(255,255,255,0.9)' : '#ffffff', { align: 'center', max: W_ - 130 }); y += rh; });
    if (pig) { const rh = PR * u, gh = rh * 0.6, pw = Math.min(W_ - 250, gh * 8.4), x0 = W_ / 2 - pw / 2 + gh * 0.62; drawSpecies(c, 'bird', x0 - gh * 0.8, y + rh * 0.5, gh * 1.35, UI.sunny); pigeonScript(c, x0, y + (rh - gh) / 2, pw, gh, o.seed ?? 3, UI.sunny); }
  });
}
/**
 * Landscape diagram: a dog's face and a wolf's face, simple line art. The small muscle above the dog's inner eyebrow is mint and lifts the brow as
 * k goes 0 → 1 (the eye opens too: "puppy eyes"); the wolf's is a faint dotted outline and nothing moves. o: { k: 0..1, labels: true, names: ['dog', 'wolf'] }
 */
export function drawBrow(c, w, h, o = {}) {
  const k = clamp(o.k ?? 0), labels = o.labels !== false, names = o.names || ['dog', 'wolf'];
  page(c, w, h, UI.navy, (W_, H_) => {
    const R = Math.min(142, W_ * 0.155), cy = labels ? 292 : 310;
    const art = (cx, wolf) => {
      const kk = wolf ? 0 : k, ink = wolf ? '#c3cde4' : '#ffffff', ey = wolf ? -0.2 : -0.16;
      c.save(); c.translate(cx, cy); c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 7;
      for (const s of [-1, 1]) {                                                           // ears
        c.beginPath();
        if (wolf) { c.moveTo(s * 0.3 * R, -0.8 * R); c.lineTo(s * 0.62 * R, -1.38 * R); c.lineTo(s * 0.8 * R, -0.46 * R); }
        else { c.moveTo(s * 0.6 * R, -0.8 * R); c.bezierCurveTo(s * 1.25 * R, -0.95 * R, s * 1.42 * R, 0.2 * R, s * 1.08 * R, 0.54 * R); c.bezierCurveTo(s * 0.98 * R, 0.4 * R, s * 0.95 * R, 0.1 * R, s * 0.93 * R, -0.22 * R); }
        c.stroke();
      }
      c.beginPath();                                                                       // head
      if (wolf) { [[0, -0.86], [0.62, -0.7], [0.98, -0.02], [0.6, 0.3], [0.3, 0.92], [-0.3, 0.92], [-0.6, 0.3], [-0.98, -0.02], [-0.62, -0.7]].forEach(([x, y], i) => (i ? c.lineTo(x * R, y * R) : c.moveTo(x * R, y * R))); c.closePath(); }
      else c.ellipse(0, -0.07 * R, 0.95 * R, 0.98 * R, 0, 0, TAU);
      c.stroke();
      if (wolf) { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.2 * R, 0.0); c.lineTo(s * 0.21 * R, 0.56 * R); c.stroke(); } el(c, 0, 0.66 * R, 0.15 * R, 0.1 * R); c.beginPath(); c.moveTo(0, 0.74 * R); c.lineTo(0, 0.82 * R); c.stroke(); }
      else { c.beginPath(); c.ellipse(0, 0.42 * R, 0.44 * R, 0.33 * R, 0, 0, TAU); c.stroke(); el(c, 0, 0.26 * R, 0.15 * R, 0.1 * R); c.beginPath(); c.moveTo(0, 0.36 * R); c.lineTo(0, 0.5 * R); c.moveTo(-0.16 * R, 0.5 * R); c.quadraticCurveTo(0, 0.66 * R, 0.16 * R, 0.5 * R); c.stroke(); }
      for (const s of [-1, 1]) {
        // eye
        c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 6; c.beginPath();
        if (wolf) c.ellipse(s * 0.42 * R, ey * R, 0.17 * R, 0.1 * R, -s * 0.28, 0, TAU); else c.ellipse(s * 0.4 * R, ey * R, 0.19 * R, 0.2 * R * (1 + 0.16 * kk), 0, 0, TAU);
        c.stroke(); el(c, s * (wolf ? 0.42 : 0.4) * R, ey * R, (wolf ? 0.07 : 0.11 * (1 + 0.14 * kk)) * R); disc(c, s * (wolf ? 0.42 : 0.4) * R + 0.04 * R, ey * R - 0.04 * R, 0.03 * R, UI.navy);
        // brow + the muscle (anchored on the forehead, inserted at the inner end of the brow)
        const p0 = wolf ? [s * 0.17 * R, -0.37 * R] : [s * 0.2 * R, (-0.5 - 0.17 * kk) * R], p1 = wolf ? [s * 0.11 * R, -0.72 * R] : [s * 0.1 * R, -0.95 * R], hw = (wolf ? 0.05 : 0.05 + 0.045 * kk) * R;
        c.strokeStyle = ink; c.lineWidth = 9; c.beginPath();
        if (wolf) { c.moveTo(s * 0.68 * R, -0.5 * R); c.lineTo(p0[0], p0[1]); } else { c.moveTo(s * 0.66 * R, -0.44 * R); c.quadraticCurveTo(s * 0.44 * R, (-0.6 - 0.05 * kk) * R, p0[0], p0[1]); }
        c.stroke();
        const dx = p1[0] - p0[0], dy = p1[1] - p0[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len * hw * 2, ny = dx / len * hw * 2, mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, m = new Path2D();
        m.moveTo(p0[0], p0[1]); m.quadraticCurveTo(mx + nx, my + ny, p1[0], p1[1]); m.quadraticCurveTo(mx - nx, my - ny, p0[0], p0[1]); m.closePath();
        if (wolf) { c.strokeStyle = UI.mute; c.lineWidth = 3.5; c.setLineDash([3, 8]); c.stroke(m); c.setLineDash([]); }
        else { c.save(); c.shadowColor = UI.mint; c.shadowBlur = 10 + 16 * kk; c.fillStyle = UI.mint; c.fill(m); c.restore(); }
      }
      c.restore();
      if (labels) text(c, names[wolf ? 1 : 0], cx, cy + R + 96, 46, ink, { align: 'center' });
    };
    art(W_ * 0.27, false); art(W_ * 0.73, true);
    if (labels) { const ly = Math.max(40, cy - R * 1.72), lab = o.label ?? 'eyebrow muscle', hwd = textW(lab, F(900, 32)) / 2 + 14; text(c, lab, W_ / 2, ly, 32, UI.mint, { align: 'center' });
      line(c, W_ / 2 - hwd, ly + 6, W_ * 0.27 + 0.24 * R, cy - R * (0.76 + 0.08 * k), UI.mint, 3.5); c.setLineDash([3, 8]); line(c, W_ / 2 + hwd, ly + 6, W_ * 0.73 - 0.22 * R, cy - R * 0.58, UI.mute, 3.5); c.setLineDash([]); }
  });
}
