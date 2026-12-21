// ui.js — the film's 2-D graphic language, built on top of overlay.js.
//   A) overlay widgets   name(S, t, opts)            → queue drawings on S.ov (pixels, frame = 1920×1080)
//   B) screen painters   draw*(ctx, w, h, opts)      → use inside canvasTex(...).redraw (phones, laptops, TVs, billboards, holo cards)
//   C) 3-D cards         holo(S, opts) / screenCard(S, opts)
// Everything is a PURE function of `t` (seconds since the shot started) and its options: frames render out of order.
// Docs: docs/api/ui.md · catalogue: docs/api/img/ui_1..4.jpg · gallery: src/shots/gallery_ui.js
import { THREE, W, H, clamp, lerp, ease, tw, kf, bump, pop, wobble, hash, noise1, mesh, group, geo, toon, canvasTex, V3, track } from './core.js';
import { FONT, drawAIFace } from './overlay.js';
import { C, css } from './palette.js';

// ───────────────────────── palette + tiny helpers ─────────────────────────
/** CSS colours of the graphic language (AI UI = navy/mint, human = paper/ink/markers). */
export const UI = {
  mint: '#63f5e1', mintD: '#2fbfae', mintL: '#b9fff4', navy: '#141a33', navyD: '#0c1024', panel: '#2a2d45', panelL: '#3a3f63', mute: '#8fa3c7',
  paper: '#fff6e6', paperD: '#f1e3c9', ink: '#1d1420', coral: '#ef6f6c', sunny: '#ffd166', green: '#3fae6a', purple: '#9b5de5', blue: '#6f7fd9', white: '#ffffff',
  SAFE: 90,
};
const PI = Math.PI, TAU = PI * 2, SAFE = UI.SAFE;
const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const F = (weight, px, fam = FONT) => `${weight} ${Math.round(px * 100) / 100}px ${fam}`;
const MC = document.createElement('canvas').getContext('2d'); // measuring context
const textW = (text, font) => { MC.font = font; return MC.measureText(text).width; };
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
const mix = (a, b, k) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), f = (s) => Math.round(lerp(x >> s & 255, y >> s & 255, k)); return `rgb(${f(16)},${f(8)},${f(0)})`; };
const sgn = (i) => (i % 2 ? -1 : 1);
const rnd = (i, seed = 0) => hash(i * 1.37 + seed * 17.13 + 0.5);         // deterministic 0..1
const jit = (i, seed = 0) => rnd(i, seed) * 2 - 1;                        // deterministic -1..1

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
const point = (S, p) => anchor(S, { at: p });

// offscreen layer cache (LRU by pixel budget). Keys contain every option that changes the look → independent of call order.
const _sp = new Map(); let _spPx = 0; const SPRITE_BUDGET = 22e6;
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
/** a hand-drawn (slightly wavy) straight stroke as points */
function wavy(x0, y0, x1, y1, amp = 3, seed = 0, n = 14) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, e = Math.sin(u * PI), o = (noise1(u * 3.1 + seed * 7.7, seed) * amp + Math.sin(u * PI) * amp * 0.5 * jit(1, seed)) * (0.35 + 0.65 * e); pts.push([x0 + dx * u + nx * o, y0 + dy * u + ny * o]); }
  return pts;
}
/** marker stroke with a soft dark under-stroke (reads on any picture) */
function marker(c, pts, k, width, color, under = 0.32) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (under > 0) { c.strokeStyle = `rgba(20,16,40,${under})`; c.lineWidth = width * 1.75; partial(c, pts, k); }
  c.strokeStyle = color; c.lineWidth = width; return partial(c, pts, k);
}
/** label-style text exactly like Overlay.label: white Inter 900, soft dark outline + shadow */
function labelText(c, text, x, y, size, color = '#fff', align = 'center', weight = 900) {
  c.font = F(weight, size); c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = size * 0.22; c.shadowOffsetY = size * 0.06;
  c.strokeStyle = 'rgba(20,16,40,0.55)'; c.lineWidth = size * 0.1; c.strokeText(text, x, y);
  c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; c.fillStyle = color; c.fillText(text, x, y);
}
function labelSprite(text, size, color = '#fff', weight = 900) {
  return sprite(`L|${text}|${size}|${color}|${weight}`, () => {
    const w = textW(text, F(weight, size)), pad = Math.ceil(size * 0.45), [c, x] = mk(w + pad * 2, size * 1.25 + pad * 2);
    labelText(x, text, pad, c.height / 2, size, color, 'left', weight);
    return { c, w, pad };
  });
}
/** draw a label sprite: text box aligned at x ('left' | 'center' | 'right'), vertically centred on y */
function blit(c, s, x, y, align = 'center') { c.drawImage(s.c, x - s.pad - (align === 'left' ? 0 : align === 'right' ? s.w : s.w / 2), y - s.c.height / 2); }
/** the hand-drawn curved arrow of Overlay.label (pr = 0..1 drawn amount) */
function handArrow(c, x0, y0, x2, y2, bend, pr, color, size) {
  if (pr <= 0.01) return;
  const mx = (x0 + x2) / 2, my = (y0 + y2) / 2, dx = x2 - x0, dy = y2 - y0, cx = mx - dy * bend, cy = my + dx * bend;
  const q = (u) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x2, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y2];
  c.lineCap = 'round'; c.lineJoin = 'round';
  const draw = (lw, col) => {
    c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0);
    const n = 24; for (let i = 1; i <= n; i++) { const p = q(pr * i / n); c.lineTo(p[0], p[1]); } c.stroke();
    const e = q(pr), b = q(Math.max(0, pr - 0.06)), ang = Math.atan2(e[1] - b[1], e[0] - b[0]), hl = size * 0.36 * clamp(pr * 2);
    c.beginPath(); c.moveTo(e[0] - Math.cos(ang - 0.55) * hl, e[1] - Math.sin(ang - 0.55) * hl); c.lineTo(e[0], e[1]); c.lineTo(e[0] - Math.cos(ang + 0.55) * hl, e[1] - Math.sin(ang + 0.55) * hl); c.stroke();
  };
  draw(size * 0.2, 'rgba(20,16,40,0.35)'); draw(size * 0.11, color);
}

// ───────────────────────── icons (centred on 0,0 in a box of side s) ─────────────────────────
const glyph = (c, ch, s, col, dy = 0.04) => { c.font = F(900, s); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(ch, 0, s * dy); };
const spark4 = (c, x, y, r) => { const k = r * 0.17; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x + k, y - k, x + r, y); c.quadraticCurveTo(x + k, y + k, x, y + r); c.quadraticCurveTo(x - k, y + k, x - r, y); c.quadraticCurveTo(x - k, y - k, x, y - r); c.fill(); };
const cloudShape = (c, s, y = 0) => { c.beginPath(); c.arc(-0.2 * s, y + 0.06 * s, 0.17 * s, 0, TAU); c.arc(0.02 * s, y - 0.08 * s, 0.24 * s, 0, TAU); c.arc(0.24 * s, y + 0.08 * s, 0.15 * s, 0, TAU); c.fill(); rr(c, -0.37 * s, y + 0.03 * s, 0.76 * s, 0.2 * s, 0.1 * s); c.fill(); };
const ICONS = {
  check(c, s, col, o) { c.strokeStyle = col; c.lineWidth = s * 0.17; partial(c, [[-0.3 * s, 0.02 * s], [-0.08 * s, 0.25 * s], [0.33 * s, -0.25 * s]], o.k ?? 1); },
  cross(c, s, col, o) { const k = o.k ?? 1, a = 0.25 * s; c.strokeStyle = col; c.lineWidth = s * 0.17; partial(c, [[-a, -a], [a, a]], clamp(k * 2)); partial(c, [[a, -a], [-a, a]], clamp(k * 2 - 1)); },
  star(c, s, col) { c.fillStyle = c.strokeStyle = col; c.lineWidth = s * 0.09; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = (i % 2 ? 0.19 : 0.42) * s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r + 0.02 * s); } c.closePath(); c.fill(); c.stroke(); },
  sparkle(c, s, col) { c.fillStyle = col; spark4(c, -0.07 * s, 0.06 * s, 0.4 * s); spark4(c, 0.3 * s, -0.3 * s, 0.17 * s); },
  warn(c, s, col, o) { c.fillStyle = c.strokeStyle = col; c.lineWidth = s * 0.15; c.beginPath(); c.moveTo(0, -0.3 * s); c.lineTo(0.33 * s, 0.26 * s); c.lineTo(-0.33 * s, 0.26 * s); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = o.ink || UI.ink; rr(c, -0.05 * s, -0.2 * s, 0.1 * s, 0.26 * s, 0.05 * s); c.fill(); c.beginPath(); c.arc(0, 0.2 * s, 0.06 * s, 0, TAU); c.fill(); },
  heart(c, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(0, 0.36 * s); c.bezierCurveTo(-0.58 * s, -0.02 * s, -0.36 * s, -0.5 * s, 0, -0.17 * s); c.bezierCurveTo(0.36 * s, -0.5 * s, 0.58 * s, -0.02 * s, 0, 0.36 * s); c.fill(); },
  bulb(c, s, col) { c.fillStyle = c.strokeStyle = col; c.beginPath(); c.arc(0, -0.06 * s, 0.25 * s, 0, TAU); c.fill(); rr(c, -0.13 * s, 0.13 * s, 0.26 * s, 0.11 * s, 0.03 * s); c.fill(); rr(c, -0.09 * s, 0.27 * s, 0.18 * s, 0.09 * s, 0.04 * s); c.fill();
    c.lineWidth = s * 0.07; for (const a of [-2.55, -1.57, -0.59]) { c.beginPath(); c.moveTo(Math.cos(a) * 0.35 * s, -0.06 * s + Math.sin(a) * 0.35 * s); c.lineTo(Math.cos(a) * 0.45 * s, -0.06 * s + Math.sin(a) * 0.45 * s); c.stroke(); } },
  question(c, s, col) { glyph(c, '?', s * 0.92, col); },
  exclaim(c, s, col) { glyph(c, '!', s * 0.92, col); },
  zzz(c, s, col) { c.save(); c.rotate(-0.12); c.translate(-0.24 * s, 0.2 * s); glyph(c, 'z', s * 0.42, col, 0); c.translate(0.24 * s, -0.2 * s); glyph(c, 'z', s * 0.56, col, 0); c.translate(0.26 * s, -0.24 * s); glyph(c, 'z', s * 0.7, col, 0); c.restore(); },
  dots(c, s, col, o) { c.fillStyle = col; for (let i = -1; i <= 1; i++) { const b = o.t === undefined ? 0 : Math.max(0, Math.sin(o.t * 7 - i * 0.9)) * 0.14 * s; c.beginPath(); c.arc(i * 0.3 * s, 0.02 * s - b, 0.105 * s, 0, TAU); c.fill(); } },
  music(c, s, col) { c.fillStyle = c.strokeStyle = col; c.lineWidth = s * 0.09; c.beginPath(); c.ellipse(-0.14 * s, 0.24 * s, 0.15 * s, 0.11 * s, -0.3, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-0.01 * s, 0.22 * s); c.lineTo(-0.01 * s, -0.34 * s); c.quadraticCurveTo(0.14 * s, -0.3 * s, 0.27 * s, -0.08 * s); c.stroke(); },
  coin(c, s, col, o) { c.fillStyle = col; c.beginPath(); c.arc(0, 0, 0.42 * s, 0, TAU); c.fill(); c.strokeStyle = o.ink || 'rgba(29,20,32,0.28)'; c.lineWidth = s * 0.05; c.beginPath(); c.arc(0, 0, 0.31 * s, 0, TAU); c.stroke(); glyph(c, '$', s * 0.46, o.ink || 'rgba(29,20,32,0.7)'); },
  sun(c, s, col) { c.fillStyle = c.strokeStyle = col; c.beginPath(); c.arc(0, 0, 0.22 * s, 0, TAU); c.fill(); c.lineWidth = s * 0.08; for (let i = 0; i < 8; i++) { const a = i * PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * 0.32 * s, Math.sin(a) * 0.32 * s); c.lineTo(Math.cos(a) * 0.43 * s, Math.sin(a) * 0.43 * s); c.stroke(); } },
  cloud(c, s, col) { c.fillStyle = col; cloudShape(c, s); },
  rain(c, s, col) { c.fillStyle = c.strokeStyle = col; cloudShape(c, s, -0.12 * s); c.lineWidth = s * 0.07; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 0.2 * s + 0.04 * s, 0.2 * s); c.lineTo(i * 0.2 * s - 0.04 * s, 0.4 * s); c.stroke(); } },
  bolt(c, s, col) { c.fillStyle = c.strokeStyle = col; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(0.1 * s, -0.44 * s); c.lineTo(-0.24 * s, 0.06 * s); c.lineTo(-0.02 * s, 0.06 * s); c.lineTo(-0.12 * s, 0.44 * s); c.lineTo(0.26 * s, -0.1 * s); c.lineTo(0.03 * s, -0.1 * s); c.closePath(); c.fill(); c.stroke(); },
  atom(c, s, col) { c.strokeStyle = c.fillStyle = col; c.lineWidth = s * 0.055; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 0, 0.44 * s, 0.17 * s, i * PI / 3, 0, TAU); c.stroke(); } c.beginPath(); c.arc(0, 0, 0.09 * s, 0, TAU); c.fill(); },
  dna(c, s, col) { c.strokeStyle = col; c.lineWidth = s * 0.07; for (const ph of [0, PI]) { c.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, y = (u - 0.5) * 0.84 * s; c.lineTo(Math.sin(u * 5.2 + ph) * 0.2 * s, y); } c.stroke(); }
    c.lineWidth = s * 0.045; for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, x = Math.sin(u * 5.2) * 0.2 * s; if (Math.abs(x) > 0.05 * s) { c.beginPath(); c.moveTo(-x, (u - 0.5) * 0.84 * s); c.lineTo(x, (u - 0.5) * 0.84 * s); c.stroke(); } } },
  pill(c, s, col, o) { c.save(); c.rotate(-0.7); c.fillStyle = col; rr(c, -0.4 * s, -0.17 * s, 0.8 * s, 0.34 * s, 0.17 * s); c.fill(); c.fillStyle = o.ink || 'rgba(255,255,255,0.55)'; c.beginPath(); c.roundRect(0, -0.17 * s, 0.4 * s, 0.34 * s, [0, 0.17 * s, 0.17 * s, 0]); c.fill(); c.restore(); },
  rocket(c, s, col, o) { c.save(); c.rotate(0.7); c.fillStyle = col; c.beginPath(); c.moveTo(0, -0.46 * s); c.bezierCurveTo(0.24 * s, -0.24 * s, 0.2 * s, 0.1 * s, 0.14 * s, 0.24 * s); c.lineTo(-0.14 * s, 0.24 * s); c.bezierCurveTo(-0.2 * s, 0.1 * s, -0.24 * s, -0.24 * s, 0, -0.46 * s); c.fill();
    c.beginPath(); c.moveTo(-0.14 * s, 0.04 * s); c.lineTo(-0.32 * s, 0.3 * s); c.lineTo(-0.12 * s, 0.24 * s); c.fill(); c.beginPath(); c.moveTo(0.14 * s, 0.04 * s); c.lineTo(0.32 * s, 0.3 * s); c.lineTo(0.12 * s, 0.24 * s); c.fill();
    c.fillStyle = o.ink || UI.navy; c.beginPath(); c.arc(0, -0.12 * s, 0.085 * s, 0, TAU); c.fill(); c.fillStyle = UI.sunny; c.beginPath(); c.moveTo(-0.09 * s, 0.28 * s); c.quadraticCurveTo(0, 0.56 * s, 0.09 * s, 0.28 * s); c.fill(); c.restore(); },
  leaf(c, s, col, o) { c.save(); c.rotate(0.6); c.fillStyle = col; c.beginPath(); c.moveTo(0, -0.44 * s); c.quadraticCurveTo(0.4 * s, -0.05 * s, 0, 0.4 * s); c.quadraticCurveTo(-0.4 * s, -0.05 * s, 0, -0.44 * s); c.fill(); c.strokeStyle = o.ink || 'rgba(20,26,51,0.45)'; c.lineWidth = s * 0.045; c.beginPath(); c.moveTo(0, -0.24 * s); c.lineTo(0, 0.46 * s); c.stroke(); c.restore(); },
  moon(c, s, col) { c.fillStyle = col; c.beginPath(); c.arc(0, 0, 0.38 * s, 0.5, TAU - 1.3); c.arc(0.2 * s, -0.14 * s, 0.3 * s, TAU - 2.0, 1.15, true); c.closePath(); c.fill(); },
  magnifier(c, s, col) { c.strokeStyle = col; c.lineWidth = s * 0.12; c.beginPath(); c.arc(-0.08 * s, -0.08 * s, 0.27 * s, 0, TAU); c.stroke(); c.lineWidth = s * 0.16; c.beginPath(); c.moveTo(0.13 * s, 0.13 * s); c.lineTo(0.37 * s, 0.37 * s); c.stroke(); },
  clock(c, s, col) { c.strokeStyle = col; c.lineWidth = s * 0.1; c.beginPath(); c.arc(0, 0, 0.37 * s, 0, TAU); c.stroke(); c.lineWidth = s * 0.09; c.beginPath(); c.moveTo(0, -0.2 * s); c.lineTo(0, 0); c.lineTo(0.15 * s, 0.09 * s); c.stroke(); },
  lock(c, s, col, o) { c.strokeStyle = c.fillStyle = col; c.lineWidth = s * 0.1; c.beginPath(); c.arc(0, -0.1 * s, 0.17 * s, PI, 0); c.lineTo(0.17 * s, 0.02 * s); c.moveTo(-0.17 * s, -0.1 * s); c.lineTo(-0.17 * s, 0.02 * s); c.stroke(); rr(c, -0.3 * s, -0.02 * s, 0.6 * s, 0.42 * s, 0.09 * s); c.fill(); c.fillStyle = o.ink || UI.navy; c.beginPath(); c.arc(0, 0.17 * s, 0.065 * s, 0, TAU); c.fill(); },
  mail(c, s, col, o) { c.fillStyle = col; rr(c, -0.4 * s, -0.27 * s, 0.8 * s, 0.54 * s, 0.08 * s); c.fill(); c.strokeStyle = o.ink || UI.navy; c.lineWidth = s * 0.065; c.beginPath(); c.moveTo(-0.3 * s, -0.15 * s); c.lineTo(0, 0.07 * s); c.lineTo(0.3 * s, -0.15 * s); c.stroke(); },
  play(c, s, col) { c.fillStyle = c.strokeStyle = col; c.lineWidth = s * 0.12; c.beginPath(); c.moveTo(-0.17 * s, -0.25 * s); c.lineTo(0.27 * s, 0); c.lineTo(-0.17 * s, 0.25 * s); c.closePath(); c.fill(); c.stroke(); },
  pin(c, s, col, o) { c.fillStyle = col; c.beginPath(); c.arc(0, -0.13 * s, 0.27 * s, PI * 0.85, PI * 0.15); c.lineTo(0, 0.44 * s); c.closePath(); c.fill(); c.fillStyle = o.ink || UI.navy; c.beginPath(); c.arc(0, -0.13 * s, 0.1 * s, 0, TAU); c.fill(); },
  gear(c, s, col, o) { c.fillStyle = c.strokeStyle = col; c.lineWidth = s * 0.13; for (let i = 0; i < 8; i++) { const a = i * PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * 0.26 * s, Math.sin(a) * 0.26 * s); c.lineTo(Math.cos(a) * 0.4 * s, Math.sin(a) * 0.4 * s); c.stroke(); } c.beginPath(); c.arc(0, 0, 0.3 * s, 0, TAU); c.fill(); c.fillStyle = o.ink || UI.navy; c.beginPath(); c.arc(0, 0, 0.12 * s, 0, TAU); c.fill(); },
  home(c, s, col, o) { c.fillStyle = c.strokeStyle = col; c.lineWidth = s * 0.08; c.beginPath(); c.moveTo(-0.38 * s, -0.02 * s); c.lineTo(0, -0.36 * s); c.lineTo(0.38 * s, -0.02 * s); c.closePath(); c.fill(); c.stroke(); rr(c, -0.27 * s, -0.06 * s, 0.54 * s, 0.42 * s, 0.05 * s); c.fill(); c.fillStyle = o.ink || UI.navy; rr(c, -0.08 * s, 0.1 * s, 0.16 * s, 0.26 * s, 0.03 * s); c.fill(); },
  chat(c, s, col) { c.fillStyle = col; rr(c, -0.38 * s, -0.3 * s, 0.76 * s, 0.5 * s, 0.16 * s); c.fill(); c.beginPath(); c.moveTo(-0.2 * s, 0.14 * s); c.lineTo(-0.26 * s, 0.4 * s); c.lineTo(0.04 * s, 0.16 * s); c.fill(); },
  cal(c, s, col, o) { c.fillStyle = col; rr(c, -0.35 * s, -0.3 * s, 0.7 * s, 0.66 * s, 0.09 * s); c.fill(); c.fillStyle = o.ink || UI.navy; c.fillRect(-0.35 * s, -0.14 * s, 0.7 * s, 0.05 * s); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc((i % 3 - 1) * 0.19 * s, (i < 3 ? 0.04 : 0.21) * s, 0.045 * s, 0, TAU); c.fill(); } },
  cam(c, s, col, o) { c.fillStyle = col; rr(c, -0.4 * s, -0.22 * s, 0.8 * s, 0.52 * s, 0.1 * s); c.fill(); rr(c, -0.14 * s, -0.33 * s, 0.28 * s, 0.16 * s, 0.05 * s); c.fill(); c.fillStyle = o.ink || UI.navy; c.beginPath(); c.arc(0, 0.04 * s, 0.15 * s, 0, TAU); c.fill(); },
  cart(c, s, col) { c.strokeStyle = c.fillStyle = col; c.lineWidth = s * 0.085; c.beginPath(); c.moveTo(-0.42 * s, -0.3 * s); c.lineTo(-0.28 * s, -0.3 * s); c.lineTo(-0.16 * s, 0.14 * s); c.lineTo(0.28 * s, 0.14 * s); c.lineTo(0.36 * s, -0.14 * s); c.lineTo(-0.22 * s, -0.14 * s); c.stroke(); for (const x of [-0.1, 0.22]) { c.beginPath(); c.arc(x * s, 0.31 * s, 0.07 * s, 0, TAU); c.fill(); } },
  face(c, s, col, o) { drawAIFace(c, 0, 0.03 * s, s * 0.82, { color: col, blink: o.blink || 0, wink: o.wink || 0 }); },
};
/** Draw one of the built-in icons centred on (x, y) in a box of side `size`. o: { k: draw-on 0..1 (check/cross), t: time (dots), ink: second colour } */
export function drawIcon(c, name, x, y, size, color = '#fff', o = {}) {
  const fn = ICONS[name]; if (!fn) return;
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round'; fn(c, size, color, o); c.restore();
}
export const ICON_NAMES = Object.keys(ICONS);

// ───────────────────────── paper (the "human" surface) ─────────────────────────
/** cached cream paper sheet with baked soft shadow, grain and a slightly wonky outline. Returns { c, pad } – draw at (x - pad, y - pad). */
function paperSprite(w, h, o = {}) {
  const { seed = 1, color = UI.paper, tape = 0, radius = 14, lines = 0 } = o;
  return sprite(`P|${w}|${h}|${seed}|${color}|${tape}|${radius}|${lines}`, () => {
    const pad = 44, [cv, c] = mk(w + pad * 2, h + pad * 2), j = Math.min(5, w * 0.006);
    const K = [[0, 0], [w, 0], [w, h], [0, h]].map(([x, y], i) => [pad + x + jit(i, seed) * j, pad + y + jit(i + 9, seed) * j]);
    const path = () => { c.beginPath(); c.moveTo((K[3][0] + K[0][0]) / 2, (K[3][1] + K[0][1]) / 2); for (let i = 0; i < 4; i++) { const a = K[i], b = K[(i + 1) % 4]; c.arcTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, radius); } c.closePath(); };
    c.save(); c.shadowColor = 'rgba(20,16,40,0.38)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = color; path(); c.fill(); c.restore();
    c.save(); path(); c.clip();
    const g = c.createLinearGradient(0, pad, 0, pad + h); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(150,110,60,0.13)'); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
    const n = Math.round(w * h / 900);
    for (let i = 0; i < n; i++) { c.fillStyle = rnd(i, seed + 3) > 0.5 ? 'rgba(120,84,40,0.05)' : 'rgba(255,255,255,0.22)'; const r = 1 + rnd(i, seed + 4) * 2.2; c.fillRect(pad + rnd(i, seed + 1) * w, pad + rnd(i, seed + 2) * h, r * (1 + 3 * rnd(i, seed + 5)), r); }
    if (lines) { c.strokeStyle = 'rgba(111,127,217,0.2)'; c.lineWidth = 2; for (let y = pad + lines; y < pad + h - 10; y += lines) { c.beginPath(); c.moveTo(pad, y); c.lineTo(pad + w, y); c.stroke(); } }
    c.restore();
    c.strokeStyle = 'rgba(120,84,40,0.22)'; c.lineWidth = 2.5; path(); c.stroke();
    for (let i = 0; i < tape; i++) { const tx = pad + (tape === 1 ? w / 2 : i ? w - 90 : 90), a = (tape === 1 ? -0.04 : i ? 0.5 : -0.5) + jit(i, seed + 6) * 0.08; c.save(); c.translate(tx, pad + (tape === 1 ? 2 : 16)); c.rotate(a); c.fillStyle = 'rgba(255,209,102,0.86)'; c.fillRect(-62, -19, 124, 38); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-62, -19, 124, 9); c.restore(); }
    return { c: cv, pad };
  });
}
/** navy AI card with mint rim + glow, cached */
function cardSprite(w, h, o = {}) {
  const { radius = 34, color = UI.navy, rim = UI.mint, glowA = 0.35 } = o;
  return sprite(`K|${w}|${h}|${radius}|${color}|${rim}|${glowA}`, () => {
    const pad = 48, [cv, c] = mk(w + pad * 2, h + pad * 2);
    c.save(); c.shadowColor = 'rgba(8,10,30,0.5)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = color; rr(c, pad, pad, w, h, radius); c.fill(); c.restore();
    if (rim) { c.save(); c.shadowColor = rgba(rim, glowA); c.shadowBlur = 22; c.strokeStyle = rgba(rim, 0.85); c.lineWidth = 3; rr(c, pad + 1.5, pad + 1.5, w - 3, h - 3, radius - 1.5); c.stroke(); c.restore(); }
    const g = c.createLinearGradient(0, pad, 0, pad + h); g.addColorStop(0, 'rgba(255,255,255,0.07)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); c.fillStyle = g; rr(c, pad + 3, pad + 3, w - 6, h - 6, radius - 3); c.fill();
    return { c: cv, pad };
  });
}

// ═════════════════════════ A) OVERLAY WIDGETS ═════════════════════════

// ───────────────────────── 1. bubbles ─────────────────────────
const BUB = {
  speech: { fill: '#ffffff', ink: UI.ink, weight: 900 },
  thought: { fill: '#ffffff', ink: UI.ink, weight: 900 },
  shout: { fill: '#ffffff', ink: UI.ink, weight: 900 },
  ai: { fill: UI.navy, ink: UI.mint, weight: 700 },
};
/**
 * Comic bubble anchored to a speaker: the tail points at `at`, the body sits above / beside it and is clamped into the title-safe area.
 * o: { text | draw(ctx,w,h)+w+h | icon, at (world Vector3 / [x,y,z] / [x,y] px), t0, t1, kind: 'speech'|'thought'|'shout'|'ai', side: 'up'|'left'|'right',
 *      maxWidth: 620, size: 52, dy: 0 (extra px offset of the body), color, bg, type: chars/s (0 = all at once), tail: true }
 */
export function bubble(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9, kind = 'speech', side = 'up', dy = 0 } = o;
  const e = env(t, t0, t1, 0.26, 0.15); if (!e || e.s < 0.004) return;
  const A = anchor(S, o), st = BUB[kind] || BUB.speech, fs = Math.max(34, o.size ?? (kind === 'shout' ? 64 : 52)) , seed = o.seed ?? 1;
  S.ov.add((c) => {
    const [ax, ay, az] = A(); if (az > 1) return;
    const fill = o.bg || st.fill, ink = o.color || st.ink, lh = fs * 1.16, isAI = kind === 'ai';
    c.save(); c.font = F(st.weight, fs);
    let lines = null, cw, ch;
    if (o.draw || o.icon) { cw = o.w ?? fs * 2.1; ch = o.h ?? fs * 2.1; } else { lines = wrapBalanced(c, o.text ?? '', o.maxWidth ?? 620); cw = Math.max(...lines.map((l) => c.measureText(l).width)); ch = lines.length * lh; }
    const padX = fs * (kind === 'shout' ? 0.9 : 0.62), padY = fs * (kind === 'shout' ? 0.62 : 0.42), av = isAI ? fs * 1.5 : 0;
    const bw = cw + padX * 2 + av, bh = Math.max(ch + padY * 2, isAI ? fs * 1.86 : 0), grow = kind === 'thought' ? fs * 0.5 : kind === 'shout' ? fs * 0.75 : 0;
    const gap = fs * (kind === 'thought' ? 1.75 : 1.05) + grow;
    let bx = side === 'left' ? ax - gap * 0.55 - bw : side === 'right' ? ax + gap * 0.55 : ax - bw / 2, by = (side === 'up' ? ay - gap : ay - gap * 0.72) - bh + dy;
    bx = clamp(bx, SAFE + grow, Math.max(SAFE + grow, W - SAFE - grow - bw)); by = clamp(by, SAFE + grow, Math.max(SAFE + grow, H - SAFE - grow - bh));
    const cx = bx + bw / 2, cy = by + bh / 2, r = Math.min(bh / 2, fs * (isAI ? 0.62 : 0.82));
    // pop from the speaker
    c.translate(ax, ay); c.rotate(0.05 * wobble(t, t0, 3.2, 6) + (kind === 'shout' ? 0.035 * wobble(t, t0 + 0.05, 9, 7) : 0)); c.scale(e.s, e.s); c.translate(-ax, -ay); c.globalAlpha = e.a;
    // tail geometry: leaves the body on the edge that faces the anchor
    let tail = null;
    const inside = ax > bx - grow - 6 && ax < bx + bw + grow + 6 && ay > by - grow - 6 && ay < by + bh + grow + 6;
    if (!inside && o.tail !== false) {
      const dx = ax - cx, dyy = ay - cy, hw = fs * (isAI ? 0.3 : 0.4), horiz = Math.abs(dyy) * bw >= Math.abs(dx) * bh;
      let px, py, tx, ty;
      if (horiz) { py = dyy > 0 ? by + bh : by; const lo = bx + r * 0.6 + hw, hi = bx + bw - r * 0.6 - hw; px = lo < hi ? clamp(lerp(cx, ax, 0.82), lo, hi) : cx; tx = 1; ty = 0; }
      else { px = dx > 0 ? bx + bw : bx; const lo = by + r * 0.6 + hw, hi = by + bh - r * 0.6 - hw; py = lo < hi ? clamp(lerp(cy, ay, 0.82), lo, hi) : cy; tx = 0; ty = 1; }
      const L = Math.hypot(ax - px, ay - py) || 1, ux = (ax - px) / L, uy = (ay - py) / L, tg = Math.min(fs * 0.3, L * 0.25);
      tail = { px, py, tx, ty, hw, L, ux, uy, tipx: ax - ux * tg, tipy: ay - uy * tg, in: horiz ? [0, dyy > 0 ? -1 : 1] : [dx > 0 ? -1 : 1, 0] };
    }
    const body = new Path2D();
    if (kind === 'thought') {
      body.roundRect(bx, by, bw, bh, r);
      const nx = Math.max(2, Math.round(bw / (fs * 1.55))), ny = Math.max(1, Math.round(bh / (fs * 1.7)));
      const puff = (x, y, i) => { const pr = fs * (0.62 + 0.16 * rnd(i, seed)); body.moveTo(x + pr, y); body.arc(x, y, pr, 0, TAU); };
      for (let i = 0; i < nx; i++) { const u = (i + 0.5) / nx; puff(bx + bw * u, by + fs * 0.12, i); puff(bx + bw * (1 - u) , by + bh - fs * 0.12, i + 20); }
      for (let i = 0; i < ny; i++) { const u = (i + 0.5) / ny; puff(bx + fs * 0.1, by + bh * u, i + 40); puff(bx + bw - fs * 0.1, by + bh * u, i + 60); }
    } else if (kind === 'shout') {
      const rx = bw / 2 * 1.16, ry = bh / 2 * 1.3, n = Math.max(12, Math.round((rx + ry) * PI / (fs * 1.25)));
      for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU - PI / 2, k = i % 2 ? 1 : 1.2 + 0.16 * rnd(i, seed), x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k; if (i) body.lineTo(x, y); else body.moveTo(x, y); }
      body.closePath();
    } else body.roundRect(bx, by, bw, bh, r);
    if (tail && kind !== 'thought') {
      const { px, py, tx, ty, hw, L, ux, uy, tipx, tipy } = tail, ix = tail.in[0] * (r * 0.5 + 4), iy = tail.in[1] * (r * 0.5 + 4);
      if (kind === 'shout') { const qx = cx + (px - cx) * 0.8, qy = cy + (py - cy) * 0.8; body.moveTo(qx - tx * hw * 1.2, qy - ty * hw * 1.2); body.lineTo(tipx, tipy); body.lineTo(qx + tx * hw * 1.2, qy + ty * hw * 1.2); body.closePath(); }
      else {
        const nx = -uy, ny = ux, bd = L * 0.14 * (tx ? Math.sign(ax - cx) || 1 : Math.sign(ay - cy) || 1) * (tail.in[1] > 0 || tail.in[0] > 0 ? -1 : 1);
        const b1 = [px - tx * hw + ix, py - ty * hw + iy], b2 = [px + tx * hw + ix, py + ty * hw + iy];
        body.moveTo(b1[0], b1[1]); body.quadraticCurveTo((b1[0] + tipx) / 2 + nx * bd, (b1[1] + tipy) / 2 + ny * bd, tipx, tipy); body.quadraticCurveTo((b2[0] + tipx) / 2 + nx * bd, (b2[1] + tipy) / 2 + ny * bd, b2[0], b2[1]); body.closePath();
      }
    }
    // trailing circles of a thought
    if (tail && kind === 'thought') [[0.3, 0.33], [0.58, 0.23], [0.84, 0.14]].forEach(([u, rad], i) => {
      const k = pop(t, t0 + 0.02 + (2 - i) * 0.05, 0.22) * (1 - e.o); if (k <= 0.01) return;
      const sx = tail.px - tail.in[0] * grow, sy = tail.py - tail.in[1] * grow, x = lerp(sx, tail.tipx, u), y = lerp(sy, tail.tipy, u) + Math.sin(u * PI) * fs * 0.12; body.moveTo(x + fs * rad * k, y); body.arc(x, y, fs * rad * k, 0, TAU);
    });
    if (kind === 'shout') { c.save(); c.translate(fs * 0.14, fs * 0.16); c.fillStyle = o.back || UI.coral; c.fill(body); c.restore(); }
    c.save(); c.shadowColor = isAI ? rgba(UI.mint, 0.45) : 'rgba(20,16,40,0.4)'; c.shadowBlur = isAI ? fs * 0.5 : fs * 0.42; c.shadowOffsetY = isAI ? 0 : fs * 0.14; c.fillStyle = fill; c.fill(body); c.restore();
    c.lineJoin = 'round'; c.strokeStyle = isAI ? UI.mint : 'rgba(20,16,40,0.62)'; c.lineWidth = isAI ? 5 : Math.max(5, fs * 0.11); c.stroke(body); c.fillStyle = fill; c.fill(body);
    // content
    if (isAI) { const acx = bx + padX * 0.7 + fs * 0.62, k = Math.floor(t / 2.6), tb = k * 2.6 + 0.9 + hash(k + seed) * 1.2; c.fillStyle = UI.panel; c.beginPath(); c.arc(acx, cy, fs * 0.66, 0, TAU); c.fill(); drawAIFace(c, acx, cy + fs * 0.03, fs * 0.84, { blink: bump(t, tb, 0.16) }); }
    if (lines) {
      c.font = F(st.weight, fs); c.fillStyle = ink; c.textBaseline = 'middle'; c.textAlign = isAI ? 'left' : 'center';
      let left = o.type ? Math.floor((t - t0 - 0.12) * o.type) : 1e9; const tx0 = isAI ? bx + padX * 0.7 + av : cx + (isAI ? av / 2 : 0);
      lines.forEach((ln, i) => { if (left <= 0) return; const s = ln.slice(0, left); left -= ln.length + 1; const yy = cy + (i - (lines.length - 1) / 2) * lh + fs * 0.03;
        if (isAI || !o.type) c.fillText(s, tx0, yy); else { c.textAlign = 'left'; c.fillText(s, cx - c.measureText(ln).width / 2, yy); } });
    } else { c.translate(cx - cw / 2 + av / 2, cy - ch / 2); if (o.draw) o.draw(c, cw, ch); else drawIcon(c, o.icon, cw / 2, ch / 2, Math.min(cw, ch), o.color || (isAI ? UI.mint : UI.coral), { t }); }
    c.restore();
  });
}
/** A bubble with a picture instead of text. o: bubble options + { icon: name from ICON_NAMES | draw(ctx, w, h), w, h } */
export function iconBubble(S, t, o = {}) { return bubble(S, t, { icon: 'question', ...o, text: undefined }); }

// ───────────────────────── 2. tags & 3. stamp ─────────────────────────
const TAG_BG = { check: UI.green, star: UI.purple, cross: UI.coral, warn: UI.sunny };
/** pill body used by tag() and the reality check; centred on 0,0 */
function drawPill(c, text, size, bg, fg, icon) {
  c.font = F(900, size);
  const tw_ = c.measureText(text).width, ic = icon ? size * 1.05 : 0, w = tw_ + ic + size * 1.2, h = size * 1.6;
  c.save(); c.shadowColor = 'rgba(20,16,40,0.35)'; c.shadowBlur = size * 0.35; c.shadowOffsetY = size * 0.12; c.fillStyle = bg; rr(c, -w / 2, -h / 2, w, h, h / 2); c.fill(); c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = size * 0.09; rr(c, -w / 2, -h / 2, w, h, h / 2); c.stroke();
  if (icon) drawIcon(c, icon === 'star' && bg === UI.purple ? 'sparkle' : icon, -w / 2 + size * 0.6 + ic * 0.42, 0, size, fg, { ink: bg });
  c.fillStyle = fg; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = F(900, size); c.fillText(text, -w / 2 + size * 0.6 + ic, size * 0.04);
  return w;
}
/** Pill tag. o: { text, x, y (centre), t0, t1, color (text), bg, rot, icon: 'check'|'star'|'cross'|'warn'|null, size: 40 } */
export function tag(S, t, o = {}) {
  const e = env(t, o.t0, o.t1); if (!e || e.s < 0.004) return;
  const A = anchor(S, o), size = Math.max(34, o.size ?? 40), icon = o.icon ?? null;
  const bg = o.bg || TAG_BG[icon] || UI.paper, fg = o.color || (bg === UI.paper || bg === UI.sunny ? UI.ink : '#fff');
  S.ov.add((c) => {
    const [x, y, z] = A(); if (z > 1) return;
    c.save(); c.globalAlpha = e.a; c.translate(x, y); c.rotate((o.rot ?? -0.035) + 0.09 * wobble(t, o.t0 ?? 0, 3, 6)); c.scale(e.s, e.s);
    drawPill(c, o.text ?? '', size, bg, fg, icon); c.restore();
  });
}
function stampSprite(text, color, size) {
  return sprite(`S|${text}|${color}|${size}`, () => {
    const w = textW(text, F(900, size)) + size * 1.1, h = size * 1.6, pad = 30, [cv, c] = mk(w + pad * 2, h + pad * 2), x = pad, y = pad;
    c.fillStyle = 'rgba(255,246,230,0.9)'; rr(c, x, y, w, h, size * 0.22); c.fill();
    c.strokeStyle = color; c.lineWidth = size * 0.11; rr(c, x, y, w, h, size * 0.22); c.stroke();
    c.lineWidth = size * 0.035; rr(c, x + size * 0.15, y + size * 0.15, w - size * 0.3, h - size * 0.3, size * 0.13); c.stroke();
    c.fillStyle = color; c.font = F(900, size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x + w / 2, y + h / 2 + size * 0.05);
    // distress: bite speckles out of the ink
    c.globalCompositeOperation = 'destination-out';
    const n = Math.round(w * h / 260);
    for (let i = 0; i < n; i++) { c.fillStyle = `rgba(0,0,0,${0.25 + 0.55 * rnd(i, 5)})`; c.beginPath(); c.arc(x + rnd(i, 1) * w, y + rnd(i, 2) * h, 0.6 + Math.pow(rnd(i, 3), 3) * size * 0.045, 0, TAU); c.fill(); }
    return { c: cv, pad };
  });
}
/** Rubber stamp slammed on the frame; the hit lands at t0 + 0.14. o: { text, x, y, t0, t1, rot: -0.14, color: coral-red, size: 110 } */
export function stamp(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9 } = o; if (t < t0 || t > t1 + 0.18) return;
  const A = anchor(S, o), sp = stampSprite(o.text ?? 'approved', o.color || '#d8434a', o.size ?? 110);
  const i = clamp((t - t0) / 0.14), out = clamp((t - t1) / 0.18), hit = t0 + 0.14;
  S.ov.add((c) => {
    const [x, y] = A(), sc = lerp(2.6, 1, ease.inCubic(i)) * (1 + 0.07 * wobble(t, hit, 5, 12)) * (1 - 0.2 * out);
    c.save(); c.globalAlpha = clamp(i * 2) * (1 - out);
    c.translate(x + 9 * wobble(t, hit, 13, 11), y + 7 * wobble(t, hit, 17, 11)); c.rotate(o.rot ?? -0.14); c.scale(sc, sc);
    c.drawImage(sp.c, -sp.c.width / 2, -sp.c.height / 2); c.restore();
    const k = clamp((t - hit) / 0.3);
    if (t >= hit && k < 1) { c.save(); c.translate(x, y); c.rotate(o.rot ?? -0.14); c.strokeStyle = `rgba(255,255,255,${0.8 * (1 - k)})`; c.lineWidth = 8 * (1 - k) + 2; const rx = sp.c.width / 2, ry = sp.c.height / 2;
      for (let j = 0; j < 12; j++) { const a = j * TAU / 12 + 0.2, r0 = 1.02 + k * 0.25, r1 = r0 + 0.12 * (1 - k); c.beginPath(); c.moveTo(Math.cos(a) * rx * r0, Math.sin(a) * ry * r0 * 1.2); c.lineTo(Math.cos(a) * rx * r1, Math.sin(a) * ry * r1 * 1.2); c.stroke(); } c.restore(); }
  });
}

// ───────────────────────── 4. counter ─────────────────────────
const fmtNum = (v, d = 0) => { const [a, b] = Math.abs(v).toFixed(d).split('.'); return (v < 0 && +v.toFixed(d) ? '-' : '') + a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b ? '.' + b : ''); };
/** Ticking number centred on (x, y). o: { x, y, value | from,to,t0,t1 (ease) | fn(t), size: 120, prefix, suffix, decimals: 0, color, mono: true, label (above), card: false, tIn, tOut } */
export function counter(S, t, o = {}) {
  const { t0 = 0, t1 = t0 + 1, size = 120, prefix = '', suffix = '', decimals = 0, mono = true } = o;
  const e = env(t, o.tIn ?? t0, o.tOut ?? 1e9); if (!e || e.s < 0.004) return;
  const v = o.fn ? o.fn(t) : o.value ?? lerp(o.from ?? 0, o.to ?? 100, (o.ease || ease.outCubic)(clamp((t - t0) / (t1 - t0))));
  const A = anchor(S, o), text = prefix + fmtNum(v, decimals) + suffix, color = o.color || (o.card ? UI.mint : '#fff');
  const cell = (ch) => (!mono ? textW(ch, F(900, size)) : /\d/.test(ch) ? size * 0.66 : /[,.]/.test(ch) ? size * 0.32 : textW(ch, F(900, size)));
  const ws = [...text].map(cell), total = ws.reduce((a, b) => a + b, 0), ls = Math.max(34, size * 0.36), lw = o.label ? textW(o.label, F(900, ls)) : 0;
  S.ov.add((c) => {
    const [x, y, z] = A(); if (z > 1) return;
    c.save(); c.globalAlpha = e.a; c.translate(x, y); c.scale(e.s, e.s);
    if (o.card) { const w = Math.round((Math.max(total, lw) + size) / 40) * 40, h = Math.round(size * 1.4 + (o.label ? ls * 1.3 : 0)), k = cardSprite(w, h); c.drawImage(k.c, -w / 2 - k.pad, -(o.label ? ls * 1.3 : 0) - size * 0.7 - k.pad); }
    let px = -total / 2;
    [...text].forEach((ch, i) => { labelText(c, ch, px + ws[i] / 2, 0, size, color); px += ws[i]; });
    if (o.label) labelText(c, o.label, 0, -size * 0.55 - ls * 0.6, ls, o.card ? '#fff' : color);
    c.restore();
  });
}

// ───────────────────────── 5. progress, dial, charts, checklist ─────────────────────────
/** common wrapper: pop around the widget's centre */
function popped(S, e, cx, cy, fn) { S.ov.add((c) => { c.save(); c.globalAlpha = e.a; c.translate(cx, cy); c.scale(e.s, e.s); c.translate(-cx, -cy); fn(c); c.restore(); }); }
function bar(c, x, y, w, h, v, color, back = UI.panelL) {
  c.fillStyle = back; rr(c, x, y, w, h, h / 2); c.fill();
  const fw = Math.max(v > 0 ? h : 0, w * clamp(v)); if (fw > 0) { c.fillStyle = color; rr(c, x, y, fw, h, h / 2); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; rr(c, x + h * 0.3, y + h * 0.16, Math.max(0, fw - h * 0.6), h * 0.2, h * 0.1); c.fill(); }
}
const valOf = (v, t) => (typeof v === 'function' ? v(t) : v ?? 0);
/** Progress bar on a navy card. o: { x, y (top-left of bar), w: 800, h: 56, value 0..1 | fn(t), label, color, t0, t1 } */
export function progress(S, t, o = {}) {
  const e = env(t, o.t0, o.t1); if (!e || e.s < 0.004) return;
  const { x = 560, y = 800, w = 800, h = 56, label, color = UI.mint } = o, v = clamp(valOf(o.value, t)), top = label ? 90 : 36;
  popped(S, e, x + w / 2, y + h / 2, (c) => {
    const k = cardSprite(w + 80, h + top + 36); c.drawImage(k.c, x - 40 - k.pad, y - top - k.pad);
    if (label) { c.font = F(900, 40); c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(label, x + 4, y - 42); c.textAlign = 'right'; c.fillStyle = color; c.fillText(Math.round(v * 100) + '%', x + w - 4, y - 42); }
    bar(c, x, y, w, h, v, color);
  });
}
/**
 * Gauge. (x, y) = needle pivot, r = arc radius; the 50% mark is at 12 o'clock. o: { x, y, r: 260, value 0..1 | fn(t), label,
 *   zones: ['people','machines'], colors: [sunny, mint], readout: true, t0, t1 }
 */
export function dial(S, t, o = {}) {
  const e = env(t, o.t0, o.t1); if (!e || e.s < 0.004) return;
  const { x = 960, y = 620, r = 260, zones = ['people', 'machines'], colors = [UI.sunny, UI.mint], label } = o, v = clamp(valOf(o.value, t));
  popped(S, e, x, y, (c) => {
    const w = Math.round(r * 2 + 150), top = r + 80, h = Math.round(top + (label ? 230 : 170)), k = cardSprite(w, h); c.drawImage(k.c, x - w / 2 - k.pad, y - top - k.pad);
    c.lineWidth = r * 0.24; c.lineCap = 'butt';
    colors.forEach((col, i) => { c.strokeStyle = col; c.beginPath(); c.arc(x, y, r * 0.85, PI + i * PI / 2 + 0.008, PI + (i + 1) * PI / 2 - 0.008); c.stroke(); });
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y - r * 0.68); c.lineTo(x, y - r - 18); c.stroke();
    c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = F(900, 34); c.fillText('50%', x, y - r - 46);
    const a = PI + v * PI + 0.006 * Math.sin(t * 17);
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 14; c.beginPath(); c.moveTo(-10, -18); c.lineTo(r * 0.9, 0); c.lineTo(-10, 18); c.closePath(); c.fill(); c.restore();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill(); drawAIFace(c, x, y + 2, 34, { color: UI.navy });
    zones.forEach((z, i) => { c.fillStyle = colors[i]; fit(c, z, r * 0.82, 44); c.textAlign = 'center'; c.fillText(z, x + (i ? 1 : -1) * r * 0.62, y + 50); });
    if (o.readout !== false) { c.fillStyle = v > 0.5 ? colors[1] : colors[0]; c.font = F(900, 70); c.fillText(Math.round(v * 100) + '%', x, y + 98); }
    if (label) { c.fillStyle = '#fff'; fit(c, label, w - 60, 40, 700); c.fillText(label, x, y + 172); }
  });
}
/** Bar chart on paper. o: { x, y (top-left), w: 1000, h: 600, title, bars: [{label, value, color, text}], max, t0: 0, grow: 0.7, stagger: 0.15, t1 } */
export function barChart(S, t, o = {}) {
  const { t0 = 0, grow = 0.7, stagger = 0.15, x = 460, y = 240, w = 1000, h = 600, bars = [], title } = o;
  const e = env(t, t0, o.t1); if (!e || e.s < 0.004) return;
  const max = o.max ?? Math.max(1e-9, ...bars.map((b) => b.value)), P = [UI.coral, UI.blue, UI.green, UI.purple, UI.sunny];
  popped(S, e, x + w / 2, y + h / 2, (c) => {
    const p = paperSprite(w, h, { tape: 2, seed: 3 }); c.drawImage(p.c, x - p.pad, y - p.pad);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = UI.ink;
    if (title) { fit(c, title, w - 80, 52); c.fillText(title, x + w / 2, y + 70); }
    const base = y + h - 90, top = y + (title ? 180 : 100), sw = (w - 80) / Math.max(1, bars.length), bw = Math.min(180, sw * 0.66);
    bars.forEach((b, i) => {
      const k = ease.outBack(clamp((t - t0 - 0.2 - i * stagger) / grow)), cx = x + 40 + sw * (i + 0.5), bh = Math.max(0, (base - top) * (b.value / max) * k);
      c.fillStyle = b.color || P[i % P.length]; rr(c, cx - bw / 2, base - bh, bw, bh, 16); c.fill(); c.strokeStyle = UI.ink; c.lineWidth = 4; if (bh > 6) c.stroke();
      c.fillStyle = UI.ink; fit(c, b.label, sw - 12, 40); c.textAlign = 'center'; c.fillText(b.label, cx, base + 45);
      if (k > 0.5) { c.font = F(900, 40); c.fillText(b.text ?? fmtNum(b.value), cx, base - bh - 34); }
    });
    c.strokeStyle = UI.ink; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 40, base); c.lineTo(x + w - 40, base); c.stroke();
  });
}
/** Curve drawing on, on a navy card. o: { x, y (top-left), w: 1000, h: 600, title, pts: [[u,v] 0..1] (default exponential), xLabel, yLabel, color, t0, dur: 1.8, t1 } */
export function lineChart(S, t, o = {}) {
  const { t0 = 0, dur = 1.8, x = 460, y = 240, w = 1000, h = 600, title, color = UI.mint } = o;
  const e = env(t, t0, o.t1); if (!e || e.s < 0.004) return;
  const pts = o.pts || Array.from({ length: 41 }, (_, i) => [i / 40, (Math.exp(i / 40 * 4.2) - 1) / (Math.exp(4.2) - 1)]);
  const k = ease.inOut(clamp((t - t0 - 0.2) / dur));
  popped(S, e, x + w / 2, y + h / 2, (c) => {
    const card = cardSprite(w, h); c.drawImage(card.c, x - card.pad, y - card.pad);
    c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#fff';
    if (title) { fit(c, title, w - 100, 52); c.fillText(title, x + 50, y + 66); }
    const L = x + 90, R = x + w - 80, T = y + (title ? 150 : 70), B = y + h - 90;
    c.strokeStyle = UI.panelL; c.lineWidth = 3; for (let i = 0; i <= 3; i++) { const yy = lerp(B, T, i / 3); c.beginPath(); c.moveTo(L, yy); c.lineTo(R, yy); c.stroke(); }
    c.fillStyle = UI.mute; c.font = F(900, 34);
    if (o.xLabel) { c.textAlign = 'right'; c.fillText(o.xLabel, R, B + 46); }
    if (o.yLabel) { c.save(); c.translate(x + 46, (T + B) / 2); c.rotate(-PI / 2); c.textAlign = 'center'; c.fillText(o.yLabel, 0, 0); c.restore(); }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = color; c.lineWidth = 12; c.shadowColor = color; c.shadowBlur = 18;
    const p = partial(c, pts.map(([u, v]) => [lerp(L, R, u), lerp(B, T, v)]), k); c.restore();
    if (p) { c.fillStyle = '#fff'; c.beginPath(); c.arc(p[0], p[1], 34, 0, TAU); c.fill(); drawAIFace(c, p[0], p[1] + 2, 40, { color: UI.navy }); }
  });
}
/** Checklist on paper; rows tick at their own time. o: { x, y (top-left), w: 760, title, items: [{text, at}], t0: 0, t1 }. Height = 60 + (title?110:0) + 100·rows */
export function checklist(S, t, o = {}) {
  const { t0 = 0, x = 580, y = 260, w = 760, items = [], title } = o;
  const e = env(t, t0, o.t1); if (!e || e.s < 0.004) return;
  const head = title ? 110 : 0, h = 60 + head + items.length * 100;
  popped(S, e, x + w / 2, y + h / 2, (c) => {
    const p = paperSprite(w, h, { tape: 1, seed: 7 }); c.drawImage(p.c, x - p.pad, y - p.pad);
    c.textBaseline = 'middle'; c.textAlign = 'left';
    if (title) { c.fillStyle = UI.ink; fit(c, title, w - 80, 54); c.fillText(title, x + 50, y + 86); }
    items.forEach((it, i) => {
      const yy = y + 30 + head + i * 100 + 50, k = clamp((t - (it.at ?? t0 + 0.4 + i * 0.5)) / 0.28);
      c.strokeStyle = UI.ink; c.lineWidth = 5; rr(c, x + 50, yy - 28, 56, 56, 12); c.stroke();
      if (k > 0) marker(c, [[x + 58, yy - 2], [x + 76, yy + 20], [x + 122, yy - 36]], ease.out(k), 14, UI.green, 0);
      c.fillStyle = UI.ink; fit(c, it.text, w - 200, 46, 700); c.fillText(it.text, x + 145, yy + 2);
    });
  });
}

// ───────────────────────── 6. title & 7. lower third ─────────────────────────
/** Film / chapter title, words pop in one by one. o: { lines: [..], t0: 0, t1, y: 540 (block centre), x: 960, size: 140, accent: {word | 'two words', color: mint}, perWord: 0.09 } */
export function bigTitle(S, t, o = {}) {
  const { lines = [], t0 = 0, t1 = 1e9, x = 960, y = 540, size = 140, perWord = 0.09, accent } = o;
  if (t < t0 || t > t1 + 0.25) return;
  const fs = Math.min(size, ...lines.map((l) => size * (W - 2 * SAFE) / textW(l, F(900, size))));
  const lh = fs * 1.14, space = textW(' ', F(900, fs)) * 1.15, acc = accent ? String(accent.word).toLowerCase().split(' ') : [];
  S.ov.add((c) => {
    let n = 0;
    lines.forEach((line, li) => {
      const words = line.split(' '), ws = words.map((w) => textW(w, F(900, fs))), total = ws.reduce((a, b) => a + b, 0) + space * (words.length - 1), cy = y + (li - (lines.length - 1) / 2) * lh;
      let px = x - total / 2;
      const hits = words.map((w) => acc.includes(w.toLowerCase().replace(/[?!.,]/g, '')));
      const first = hits.indexOf(true), last = hits.lastIndexOf(true);
      if (first >= 0) {
        const bx = px + ws.slice(0, first).reduce((a, b) => a + b + space, 0), bw = ws.slice(first, last + 1).reduce((a, b) => a + b, 0) + space * (last - first);
        const k = ease.outCubic(clamp((t - t0 - (n + last) * perWord - 0.15) / 0.25)) * (1 - clamp((t - t1) / 0.15));
        if (k > 0) { c.save(); c.translate(bx - fs * 0.12, cy); c.rotate(-0.012); c.fillStyle = accent.color || UI.mint; rr(c, 0, -fs * 0.5, (bw + fs * 0.24) * k, fs * 1.04, fs * 0.16); c.fill(); c.restore(); }
      }
      words.forEach((w, i) => {
        const at = t0 + n * perWord, k = clamp((t - at) / 0.26), out = clamp((t - t1 - i * 0.02) / 0.18), sc = ease.outBack(k) * (1 - ease.in(out));
        if (k > 0 && sc > 0.004) {
          c.save(); c.globalAlpha = clamp(k * 3) * (1 - out); c.translate(px + ws[i] / 2, cy + (1 - ease.out(k)) * fs * 0.3); c.rotate(jit(n, 4) * 0.028 + 0.1 * jit(n, 8) * wobble(t, at, 3, 7)); c.scale(sc, sc);
          if (hits[i]) { c.font = F(900, fs); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = UI.navy; c.fillText(w, 0, 0); } else blit(c, labelSprite(w, fs), 0, 0);
          c.restore();
        }
        px += ws[i] + space; n++;
      });
    });
  });
}
/** Character name card. o: { name, role, t0: 0, t1, side: 'left'|'right', y: 860 (name centre), color: mint } */
export function lowerThird(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9, side = 'left', y = 860, color = UI.mint, name = '', role } = o;
  const e = env(t, t0, t1); if (!e) return;
  const nw = textW(name, F(900, 88)), rw = role ? textW(role, F(900, 40)) + 48 : 0, x = side === 'left' ? SAFE + 30 : W - SAFE - 30 - Math.max(nw, rw), dir = side === 'left' ? 1 : -1;
  S.ov.add((c) => {
    c.save(); c.globalAlpha = e.a; c.translate(x + Math.max(nw, rw) / 2, y); c.scale(e.s, e.s); c.rotate(-0.025 * dir); c.translate(-Math.max(nw, rw) / 2, 0);
    labelText(c, name, 0, 0, 88, '#fff', 'left');
    marker(c, wavy(4, 56, nw - 4, 52, 4, 3), ease.out(clamp((t - t0 - 0.15) / 0.3)), 10, color);
    const k = pop(t, t0 + 0.25, 0.3);
    if (role && k > 0) { c.translate(rw / 2 + 4, 108); c.scale(k, k); c.rotate(0.02); drawPill(c, role, 40, color, UI.navy, null); }
    c.restore();
  });
}

// ───────────────────────── 8. reality check (fact vs fiction) ─────────────────────────
const RC = { head: 176, row: 142, note: 74, foot: 26 };
/** Settled pixel rect of the chart: { x, y, w, h, rows: [{x,y,w,h}] }. Pass the same opts as realityCheck(). */
function rcRect(o = {}) {
  const w = o.w ?? 1080, x = o.x ?? W - SAFE - w, y = o.y ?? 96, n = Math.min(4, (o.rows || []).length);
  const h = RC.head + n * RC.row + (o.note ? RC.note : 0) + RC.foot;
  return { x, y, w, h, rows: Array.from({ length: n }, (_, i) => ({ x: x + 30, y: y + RC.head + i * RC.row, w: w - 60, h: RC.row })) };
}
/**
 * THE fact-vs-fiction chart. Drops from the top on two strings, swings, settles; rolls back up at t1.
 * o: { t0: 0, t1, title: 'reality check', rows: [{text, kind: 'real'|'made', at (s), tag}], x, y: 96, w: 1080, note }
 * Row `at` defaults to t0 + 0.7 + i·0.9. Up to 4 rows, ≤ 34 characters each.
 */
export function realityCheck(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9, title = 'reality check', note } = o, ROLL = 0.45;
  if (t < t0 || t > t1 + ROLL) return;
  const R = rcRect(o), rows = (o.rows || []).slice(0, 4), { x, y, w, h } = R;
  S.ov.add((c) => {
    const drop = ease.outBack(clamp((t - t0) / 0.55)), roll = ease.inCubic(clamp((t - t1) / ROLL));
    const vis = Math.max(70, h * (1 - roll)), lift = -(y + 200) * (1 - drop) - (y + 120) * clamp(roll * 2.2 - 1.2);
    const swing = 0.035 * Math.sin((t - t0 - 0.35) * 7.5) * Math.exp(-Math.max(0, t - t0 - 0.35) * 2.6) * clamp((t - t0) / 0.3);
    c.save(); c.translate(x + w / 2, -40); c.rotate(swing); c.translate(-(x + w / 2), 40 + lift);
    c.strokeStyle = UI.ink; c.lineWidth = 5; for (const sx of [x + 110, x + w - 110]) { c.beginPath(); c.moveTo(sx, -500); c.lineTo(sx, y + 14); c.stroke(); }
    c.save(); c.beginPath(); c.rect(x - 60, y - 60, w + 120, roll > 0 ? vis + 60 : h + 120); c.clip();
    const p = paperSprite(w, h, { seed: 11 }); c.drawImage(p.c, x - p.pad, y - p.pad);
    // header
    const hs = fit(c, title, w - 220, 76), tw_ = c.measureText(title).width, hx = x + (w - tw_ - 96) / 2;
    c.fillStyle = UI.ink; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(title, hx + 96, y + 88);
    drawIcon(c, 'magnifier', hx + 36, y + 90 + 4 * Math.sin(t * 2.4), hs * 1.15, UI.ink);
    marker(c, wavy(hx + 90, y + 136, hx + 104 + tw_, y + 132, 4, 5), ease.out(clamp((t - t0 - 0.45) / 0.4)), 10, UI.sunny, 0);
    rows.forEach((row, i) => {
      const ry = y + RC.head + i * RC.row, at = row.at ?? t0 + 0.7 + i * 0.9, real = row.kind !== 'made';
      marker(c, wavy(x + 40, ry, x + w - 40, ry, 2, 20 + i), 1, 3, 'rgba(29,20,32,0.18)', 0);
      const k = clamp((t - at) / 0.55);
      if (k <= 0) { c.fillStyle = 'rgba(29,20,32,0.12)'; c.beginPath(); c.arc(x + 88, ry + RC.row / 2, 30, 0, TAU); c.fill(); return; }
      const ik = pop(t, at, 0.3), col = real ? UI.green : UI.purple;
      c.save(); c.translate(x + 88, ry + RC.row / 2); c.scale(ik, ik); c.rotate(jit(i, 2) * 0.08); c.fillStyle = col; c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.fill(); drawIcon(c, real ? 'check' : 'sparkle', 0, 0, 62, '#fff', { k: clamp((t - at - 0.08) / 0.25) }); c.restore();
      const fs = fit(c, row.text, w - 190, 52, 900, 30), lw = c.measureText(row.text).width, wipeK = clamp((t - at - 0.05) / 0.5), tx = x + 150;
      c.save(); c.beginPath(); c.rect(tx - 6, ry, (lw + 14) * wipeK, RC.row); c.clip(); c.fillStyle = UI.ink; c.font = F(900, fs); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(row.text, tx, ry + 46); c.restore();
      if (wipeK > 0 && wipeK < 1) { c.fillStyle = col; c.save(); c.translate(tx + lw * wipeK + 10, ry + 46); c.rotate(0.6); rr(c, -7, -34, 16, 44, 7); c.fill(); c.restore(); }
      const tk = pop(t, at + 0.42, 0.3);
      if (tk > 0.01) { const label = row.tag || (real ? 'real today' : 'made up (for now)'), pw = textW(label, F(900, 34)) + 34 * 2.25; c.save(); c.translate(tx + pw / 2, ry + 103); c.scale(tk, tk); c.rotate(jit(i, 9) * 0.025); drawPill(c, label, 34, col, '#fff', real ? 'check' : 'sparkle'); c.restore(); }
    });
    if (note) { c.fillStyle = 'rgba(29,20,32,0.66)'; fit(c, note, w - 80, 38, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(note, x + w / 2, y + h - 58); }
    c.restore();
    // top clip bar + roller
    const rod = (yy) => { c.fillStyle = '#9a6240'; rr(c, x - 22, yy - 15, w + 44, 30, 15); c.fill(); c.fillStyle = '#ffd166'; for (const rx of [x - 26, x + w + 26]) { c.beginPath(); c.arc(rx, yy, 20, 0, TAU); c.fill(); } };
    rod(y + 4); if (roll > 0) rod(y + vis);
    c.restore();
  });
}
realityCheck.rect = rcRect;

// ───────────────────────── 9. chapter sting & end card ─────────────────────────
function aiBackground(c, t) {
  c.fillStyle = UI.navy; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(99,245,225,0.09)'; c.lineWidth = 2; const d = (t * 40) % 96; c.beginPath();
  for (let x = -96 + d; x < W; x += 96) { c.moveTo(x, 0); c.lineTo(x, H); }
  for (let y = -96 + d * 0.6; y < H; y += 96) { c.moveTo(0, y); c.lineTo(W, y); }
  c.stroke();
}
function typed(c, text, x, y, k) { const w = c.measureText(text).width; c.textAlign = 'left'; const s = text.slice(0, Math.round(text.length * clamp(k))); c.fillText(s, x - w / 2, y); }
/**
 * Full-frame chapter sting (replaces the picture). Circle-wipes in over 0.25 s and out over the last 0.25 s of `dur`.
 * o: { t0: 0, dur: 2.4, from: 0, pct, line (status), part, title, head: 'installing the future…' }
 */
export function sting(S, t, o = {}) {
  const { t0 = 0, dur = 2.4, from = 0, pct = 50, line = '', part, title, head = 'installing the future…' } = o, u = t - t0;
  if (u < 0 || u >= dur) return;
  S.ov.add((c) => {
    const full = Math.hypot(W, H) / 2 + 10, rin = ease.inCubic(clamp(u / 0.25)), rout = ease.inCubic(clamp((u - dur + 0.25) / 0.25));
    c.save(); c.beginPath(); c.arc(W / 2, H / 2, Math.max(0.1, full * rin), 0, TAU); if (rout > 0) c.arc(W / 2, H / 2, full * rout, 0, TAU, true); c.clip('evenodd');
    aiBackground(c, u);
    const fk = pop(u, 0.12, 0.4), v = lerp(from, pct, ease.inOut(clamp((u - 0.4) / (dur - 1.1))));
    c.save(); c.translate(W / 2, 320 + 8 * Math.sin(u * 3)); c.scale(fk, fk); drawAIFace(c, 0, 0, 300, { blink: bump(u, 1.25, 0.18) }); c.restore();
    c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = F(900, 72); c.fillText(head, W / 2, 568);
    bar(c, 460, 640, 1000, 48, v / 100, UI.mint);
    c.textAlign = 'center'; c.fillStyle = UI.mint; c.font = F(900, 56); c.fillText(Math.round(v) + '%', 1565, 667);
    c.fillStyle = UI.mute; fit(c, line, 1500, 42, 700); typed(c, line, W / 2, 755, (u - 0.55) / Math.max(0.5, line.length * 0.025));
    if (title) { const ck = pop(u, 0.3, 0.35), label = (part != null ? `part ${part} · ` : '') + title; c.save(); c.translate(W / 2, 915); c.scale(ck, ck); drawPill(c, label, 48, UI.panelL, '#fff', null); c.restore(); }
    c.restore();
    if (rin < 1 || (rout > 0 && rout < 1)) { c.strokeStyle = UI.mint; c.lineWidth = 14; c.beginPath(); c.arc(W / 2, H / 2, full * (rin < 1 ? rin : rout), 0, TAU); c.stroke(); }
  });
}
/**
 * Outro card (full frame, opaque). Countdown 3-2-1 starts at t0+1.6 (1 s per digit); smiley winks on "1"; [cancel] dodges a cursor.
 * o: { t0: 0, headline, sub, upNext: 'up next: chosen for you', note }
 */
export function endCard(S, t, o = {}) {
  const { t0 = 0, headline = '100% – installation complete.', sub = 'thanks for accepting the terms.', upNext = 'up next: chosen for you', note = 'this was a thought experiment. the button is real.' } = o, u = t - t0;
  if (u < 0) return;
  S.ov.add((c) => {
    aiBackground(c, u); c.textBaseline = 'middle'; c.textAlign = 'center';
    const popAt = (at, x, y, fn) => { const k = pop(u, at, 0.4); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); fn(); c.restore(); };
    popAt(0.1, W / 2, 180, () => { c.fillStyle = '#fff'; fit(c, headline, 1700, 80); c.fillText(headline, 0, 0); });
    popAt(0.5, W / 2, 275, () => { c.fillStyle = UI.mint; fit(c, sub, 1700, 48, 700); c.fillText(sub, 0, 0); });
    const count = 3 - Math.floor(clamp((u - 1.6) / 1, 0, 2.999)), ring = clamp((u - 1.6) / 3);
    popAt(0.9, W / 2, 610, () => {
      const k = cardSprite(1000, 460); c.drawImage(k.c, -500 - k.pad, -230 - k.pad);
      c.fillStyle = UI.panel; rr(c, -460, -190, 560, 320, 26); c.fill();
      drawAIFace(c, -180, -30, 210, { wink: u > 3.6 ? clamp((u - 3.6) / 0.1) : 0, blink: bump(u, 2.2, 0.16) });
      c.fillStyle = '#fff'; fit(c, upNext, 880, 44); c.textAlign = 'left'; c.fillText(upNext, -460, 180); c.textAlign = 'center';
      c.lineWidth = 18; c.strokeStyle = UI.panelL; c.beginPath(); c.arc(300, -60, 100, 0, TAU); c.stroke();
      c.strokeStyle = UI.mint; c.lineCap = 'round'; c.beginPath(); c.arc(300, -60, 100, -PI / 2, -PI / 2 + TAU * Math.max(0.001, ring)); c.stroke();
      c.fillStyle = '#fff'; c.font = F(900, 110); c.fillText(u < 1.6 ? '3' : String(count), 300, -54);
      const d = ease.outBack(clamp((u - 2.7) / 0.25)), bx = 300 + 90 * d, by = 130 + 40 * d;
      c.save(); c.translate(bx, by); drawPill(c, 'cancel', 34, UI.panelL, '#fff', null); c.restore();
      if (u > 1.8) { const m = ease.inOut(clamp((u - 1.8) / 0.9)), n = ease.inOut(clamp((u - 3.0) / 0.9)); pointer(c, lerp(560, 310, m) + 90 * n, lerp(330, 140, m) + 44 * n, 1); }
    });
    popAt(1.2, W / 2, 955, () => { c.fillStyle = UI.mute; fit(c, note, 1700, 38, 700); c.textAlign = 'center'; c.fillText(note, 0, 0); });
  });
}

// ───────────────────────── 10. transitions (call last in update) ─────────────────────────
function fill(S, color, a) { if (a <= 0.001) return; S.ov.add((c) => { c.save(); c.globalAlpha = clamp(a); c.fillStyle = color; c.fillRect(0, 0, W, H); c.restore(); }); }
export function fadeIn(S, t, dur = 0.35, color = '#000') { fill(S, color, 1 - clamp(t / dur)); }
export function fadeOut(S, t, t0, dur = 0.35, color = '#000') { fill(S, color, clamp((t - t0) / dur)); }
export function flash(S, t, t0, dur = 0.25, color = '#fff') { if (t >= t0 && t < t0 + dur) fill(S, color, 1 - ease.out(clamp((t - t0) / dur))); }
export function tint(S, color, alpha = 0.25) { fill(S, color, alpha); }
function band(S, k0, k1, dir, color, soft) {   // covers the fraction [k0, k1] of the travel axis, slanted leading edges
  if (k1 - k0 <= 0.0005) return;
  S.ov.add((c) => {
    const horiz = dir === 'left' || dir === 'right', L = horiz ? W : H, T = horiz ? H : W, sl = 160, a = k0 <= 0 ? -sl - 80 : k0 * (L + sl) - sl, b = k1 >= 1 ? L + sl + 80 : k1 * (L + sl);
    c.save();
    if (dir === 'left') { c.translate(W, 0); c.scale(-1, 1); } else if (dir === 'down') c.transform(0, 1, 1, 0, 0, 0); else if (dir === 'up') c.transform(0, -1, 1, 0, 0, H);
    const q = (e, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(a - e, 0); c.lineTo(b + sl + e, 0); c.lineTo(b + e, T); c.lineTo(a - sl - e, T); c.fill(); };
    if (soft) q(soft, rgba(color, 0.5)); q(0, color); c.restore();
  });
}
/** end of shot A: the band covers the frame over [t0, t0+dur]. o: { t0, dur: 0.25, dir: 'right', color: mint, soft: 60 (px of half-alpha lip) } */
export function wipeOut(S, t, o = {}) { const { t0 = 0, dur = 0.25, dir = 'right', color = UI.mint, soft = 60 } = o; if (t >= t0) band(S, 0, ease.in(clamp((t - t0) / dur)), dir, color, soft); }
/** start of shot B: the band leaves the frame over [t0, t0+dur] (t0 default 0). */
export function wipeIn(S, t, o = {}) { const { t0 = 0, dur = 0.25, dir = 'right', color = UI.mint, soft = 60 } = o; if (t < t0 + dur) band(S, ease.out(clamp((t - t0) / dur)), 1, dir, color, soft); }
/** cover then uncover inside one shot: covered at t0 + dur/2 (dur 0.5) */
export function wipe(S, t, o = {}) { const { t0 = 0, dur = 0.5 } = o, h = dur / 2; if (t < t0 || t > t0 + dur) return; (t < t0 + h ? wipeOut : wipeIn)(S, t, { ...o, t0: t < t0 + h ? t0 : t0 + h, dur: h }); }
function hole(c, cx, cy, r, style) { c.fillStyle = style; c.beginPath(); c.rect(0, 0, W, H); if (r > 0.5) { c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, TAU, true); } c.fill('evenodd'); }
/** Cartoon iris. o: { t0, dur: 0.6, cx, cy, close: true (false = opens) } */
export function iris(S, t, o = {}) {
  const { t0 = 0, dur = 0.6, cx = W / 2, cy = H / 2, close = true } = o, k = clamp((t - t0) / dur);
  if (close ? k <= 0 : k >= 1) return;
  const full = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  S.ov.add((c) => hole(c, cx, cy, full * (close ? 1 - ease.inOut(k) : ease.inOut(k)), '#000'));
}
/** darken all but a circle. o: { cx, cy, r: 260, alpha: 0.7 } */
export function spotMask(S, o = {}) { const { cx = W / 2, cy = H / 2, r = 260, alpha = 0.7 } = o; if (alpha <= 0) return; S.ov.add((c) => { c.save(); hole(c, cx, cy, r * 1.06, `rgba(10,8,30,${alpha * 0.5})`); hole(c, cx, cy, r * 1.14, `rgba(10,8,30,${alpha})`); c.restore(); }); }
/** cinema bars, amount 0..1 (1 = 132 px each) */
export function letterbox(S, amount = 1) { const h = 132 * clamp(amount); if (h < 1) return; S.ov.add((c) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h); }); }
export function scanlines(S, alpha = 0.12) { S.ov.add((c) => { c.fillStyle = `rgba(0,0,0,${alpha})`; for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 2); }); }
/** Rewind look. o: { amount: 1, label: '◀◀ rew', timecode: 'm:ss' string | seconds | fn(t) (default counts down from 20:00) } */
export function vhs(S, t, o = {}) {
  const { amount = 1, label = '◀◀ rew' } = o; if (amount <= 0) return;
  let tc = typeof o.timecode === 'function' ? o.timecode(t) : o.timecode ?? Math.max(0, 1200 - t * 240);
  if (typeof tc === 'number') { const p = (n) => String(Math.floor(n)).padStart(2, '0'); tc = `${p(tc / 60)}:${p(tc % 60)}:${p((tc * 30) % 30)}`; }
  scanlines(S, 0.2 * amount);
  S.ov.add((c) => {
    c.save(); c.globalAlpha = clamp(amount); const f = Math.floor(t * 30);
    for (let b = 0; b < 3; b++) {
      const y = ((b * 0.37 + t * (0.55 + b * 0.21)) % 1) * H, h = 26 + 50 * rnd(b, 3);
      c.fillStyle = 'rgba(255,255,255,0.13)'; c.fillRect(0, y, W, h);
      for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * rnd(i, f + b)})`; c.fillRect(rnd(i, f + b * 7) * W - 40, y + rnd(i, f + b * 11) * h, 20 + 90 * rnd(i, f + 2), 3); }
      c.fillStyle = 'rgba(255,40,90,0.22)'; c.fillRect(0, y - 9, W, 9); c.fillStyle = 'rgba(40,230,255,0.22)'; c.fillRect(0, y + h, W, 9);
    }
    c.fillStyle = 'rgba(255,40,90,0.14)'; c.fillRect(0, 0, 22, H); c.fillStyle = 'rgba(40,230,255,0.14)'; c.fillRect(W - 22, 0, 22, H);
    labelText(c, label, 120, 140, 76, '#fff', 'left'); c.font = F(900, 56, MONO); c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.shadowColor = '#000'; c.shadowBlur = 8; c.fillText(tc, W - 120, H - 130);
    c.restore();
  });
}
/** coloured block glitch. o: { t0, dur: 0.25 } */
export function glitch(S, t, o = {}) {
  const { t0 = 0, dur = 0.25 } = o; if (t < t0 || t >= t0 + dur) return;
  const f = Math.floor(t * 30), cols = ['rgba(99,245,225,0.6)', 'rgba(255,40,90,0.45)', 'rgba(20,26,51,0.85)', 'rgba(255,255,255,0.5)'];
  S.ov.add((c) => { for (let i = 0; i < 22; i++) { c.fillStyle = cols[i % 4]; c.fillRect(rnd(i, f) * W - 200, rnd(i, f + 1) * H, 80 + rnd(i, f + 2) * 600, 6 + rnd(i, f + 3) * 46); } });
}

// ───────────────────────── 11. hand-drawn helpers ─────────────────────────
/** the label arrow on its own. o: { from: [x,y]|world, to, bend: 0.28, t0, t1, color, size: 84 (stroke ∝ size) } */
export function arrow(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9 } = o; if (t < t0 || t > t1 + 0.2) return;
  const A = point(S, o.from ?? [0, 0]), B = point(S, o.to ?? [200, 200]);
  S.ov.add((c) => { const a = A(), b = B(); if (a[2] > 1 || b[2] > 1) return; c.save(); c.globalAlpha = 1 - clamp((t - t1) / 0.2); handArrow(c, a[0], a[1], b[0], b[1], o.bend ?? 0.28, ease.outCubic(clamp((t - t0) / 0.3)), o.color || '#fff', o.size ?? 84); c.restore(); });
}
function strokeFx(S, t, t0, t1, fn) { if (t < t0 || t > t1 + 0.2) return; S.ov.add((c) => { c.save(); c.globalAlpha = 1 - clamp((t - t1) / 0.2); fn(c); c.restore(); }); }
/** marker ellipse drawn around something. o: { x, y | at, rx: 160, ry: 100, t0, t1, dur: 0.45, color, width: 12 } */
export function circleMark(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9, rx = 160, ry = 100 } = o, A = anchor(S, o);
  strokeFx(S, t, t0, t1, (c) => { const [x, y] = A(), pts = Array.from({ length: 49 }, (_, i) => { const u = i / 48, a = -2.5 + u * TAU * 1.12, k = 1 + 0.035 * noise1(u * 5, 3) + 0.07 * (u - 0.5); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; }); marker(c, pts, ease.inOut(clamp((t - t0) / (o.dur ?? 0.45))), o.width ?? 12, o.color || UI.coral); });
}
/** o: { x, y (left end), w: 300, t0, t1, color, width: 14 } */
export function underline(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9, x = 800, y = 600, w = 300 } = o;
  strokeFx(S, t, t0, t1, (c) => marker(c, wavy(x, y, x + w, y - 6, 6, 2), ease.out(clamp((t - t0) / 0.3)), o.width ?? 14, o.color || UI.sunny));
}
/** two marker strokes over the box (x, y = centre). o: { x, y, w: 300, h: 160, t0, t1, color, width: 18 } */
export function crossOut(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9, x = 960, y = 540, w = 300, h = 160 } = o;
  strokeFx(S, t, t0, t1, (c) => { [[-1, 1], [1, -1]].forEach(([a, b], i) => marker(c, wavy(x - w / 2, y + a * h / 2, x + w / 2, y + b * h / 2, 7, 8 + i), ease.out(clamp((t - t0 - i * 0.18) / 0.2)), o.width ?? 18, o.color || UI.coral)); });
}
/** marker text written on with a wipe. o: { text, x, y (centre), t0, t1, dur: 0.8, size: 72, color: '#fff', rot: -0.03, outline: true } */
export function handwrite(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9, dur = 0.8, text = '', x = 960, y = 540, color = '#fff' } = o, size = Math.max(34, o.size ?? 72);
  strokeFx(S, t, t0, t1, (c) => {
    const w = textW(text, F(900, size)), k = clamp((t - t0) / dur);
    c.translate(x, y); c.rotate(o.rot ?? -0.03); c.beginPath(); c.rect(-w / 2 - 20, -size, (w + 40) * k, size * 2); c.clip();
    if (o.outline === false) { c.font = F(900, size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(text, 0, 0); } else labelText(c, text, 0, 0, size, color);
  });
}
/** keyboard key. o: { x, y, text: 'enter', size: 80 (cap height of key), t0, t1, press: [times] } */
export function keycap(S, t, o = {}) {
  const e = env(t, o.t0, o.t1); if (!e || e.s < 0.004) return;
  const A = anchor(S, o), s = o.size ?? 110, text = o.text ?? 'enter', w = Math.max(s, textW(text, F(900, s * 0.4)) + s * 0.6), d = Math.max(0, ...(o.press || []).map((p) => bump(t, p, 0.2)));
  S.ov.add((c) => { const [x, y] = A(); c.save(); c.globalAlpha = e.a; c.translate(x, y); c.scale(e.s, e.s);
    c.fillStyle = '#8d97a8'; rr(c, -w / 2, -s / 2 + 14, w, s, s * 0.2); c.fill(); c.fillStyle = '#fbf7ef'; rr(c, -w / 2, -s / 2 + d * 12, w, s, s * 0.2); c.fill(); c.strokeStyle = UI.ink; c.lineWidth = 5; c.stroke();
    c.fillStyle = UI.ink; c.font = F(900, s * 0.4); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, d * 12); c.restore(); });
}
/** chunky mouse pointer with its tip at (x, y) */
function pointer(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); [[0, 0], [0, 84], [22, 66], [37, 99], [58, 89], [43, 58], [70, 56]].forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath();
  c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = '#fff'; c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = UI.ink; c.lineWidth = 7; c.stroke(); c.restore();
}
/** Mouse pointer on keyframes. o: { path: [[t, x, y], ...], clicks: [times], size: 1, t0, t1 } */
export function cursor(S, t, o = {}) {
  const path = o.path || [[0, 960, 540]], { t0 = path[0][0], t1 = 1e9, size = 1 } = o; if (t < t0 || t > t1) return;
  const [x, y] = kf(t, path.map(([tt, px, py]) => [tt, [px, py]])), clicks = o.clicks || [], d = Math.max(0, ...clicks.map((k) => bump(t, k - 0.06, 0.18)));
  S.ov.add((c) => { for (const k of clicks) { const u = (t - k) / 0.4; if (u > 0 && u < 1) { c.strokeStyle = rgba(UI.mint, 1 - u); c.lineWidth = 10 * (1 - u) + 2; c.beginPath(); c.arc(x, y, 14 + 70 * ease.out(u), 0, TAU); c.stroke(); } } pointer(c, x, y, size * (1 - 0.14 * d)); });
}

// ═════════════════════════ B) SCREEN PAINTERS  (ctx, canvasW, canvasH, opts) ═════════════════════════
// Each paints the whole canvas in virtual units: landscape = 600 tall, portrait = 400 wide, so any canvas size/aspect works.

/** THE button. (cx, cy) centre, w width (height = 0.26·w). o: { label, pressed 0..1, glow 0..1, hover 0..1 } */
export function drawAIButton(c, cx, cy, w, o = {}) {
  const { label = 'let AI handle it?', pressed = 0, glow: gl = 0.5, hover = 0 } = o, h = w * 0.26, p = clamp(pressed);
  c.save(); c.translate(cx, cy + p * h * 0.08); c.scale(1 + 0.03 * hover + 0.04 * p, 1 + 0.03 * hover - 0.13 * p);
  c.shadowColor = rgba(UI.mint, clamp(0.35 + 0.6 * gl)); c.shadowBlur = h * (0.3 + 0.5 * gl + 0.5 * p); c.fillStyle = UI.mintD; rr(c, -w / 2, -h / 2 + h * 0.1 * (1 - p), w, h, h / 2); c.fill();
  c.shadowColor = 'transparent'; c.fillStyle = p > 0 ? mix(UI.mint, '#ffffff', p * 0.75) : UI.mint; rr(c, -w / 2, -h / 2, w, h, h / 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.35)'; rr(c, -w / 2 + h * 0.5, -h / 2 + h * 0.08, w - h, h * 0.13, h * 0.07); c.fill();
  const fx = -w / 2 + h * 0.52; c.fillStyle = UI.navy; c.beginPath(); c.arc(fx, 0, h * 0.36, 0, TAU); c.fill(); drawAIFace(c, fx, h * 0.02, h * 0.47);
  c.fillStyle = UI.navy; const tx = -w / 2 + h * 1.02, room = w - h * 1.38; fit(c, label, room, h * 0.37); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, tx + room / 2, h * 0.02);
  c.restore();
}
/** The button sliding up from the bottom edge. o: { x: 960, y: 930 (centre), w: 720, t0, t1, press: [times], label, pulse: true } */
export function aiButton(S, t, o = {}) {
  const { t0 = 0, t1 = 1e9, x = W / 2, y = 930, w = 720 } = o; if (t < t0 || t > t1 + 0.3) return;
  const up = ease.outBack(clamp((t - t0) / 0.45)) * (1 - ease.inBack(clamp((t - t1) / 0.3))), press = o.press || [], p = Math.max(0, ...press.map((k) => bump(t, k, 0.3)));
  const A = anchor(S, { at: o.at, x, y });
  S.ov.add((c) => { const [ax, ay] = A(), yy = lerp(H + w * 0.2, ay, up);
    for (const k of press) { const u = (t - k - 0.1) / 0.45; if (u > 0 && u < 1) { c.strokeStyle = rgba(UI.mint, 1 - u); c.lineWidth = 12 * (1 - u) + 2; rr(c, ax - w / 2 - 90 * u, yy - w * 0.13 - 60 * u, w + 180 * u, w * 0.26 + 120 * u, w * 0.13 + 60 * u); c.stroke(); } }
    drawAIButton(c, ax, yy, w, { label: o.label, pressed: p, glow: o.pulse === false ? 0.5 : 0.5 + 0.35 * Math.sin((t - t0) * 4) }); });
}

function page(c, w, h, bg, fn) {
  const k = w >= h ? h / 600 : w / 400, vw = w / k, vh = h / k;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.scale(k, k); c.textBaseline = 'middle'; c.textAlign = 'left';
  c.fillStyle = bg; c.fillRect(0, 0, vw, vh); fn(vw, vh); c.restore();
}
function text(c, s, x, y, size, color = '#fff', o = {}) {
  c.fillStyle = color; c.textAlign = o.align || 'left'; c.textBaseline = 'middle';
  fit(c, String(s), o.max ?? 1e9, size, o.weight ?? 900, 8, o.fam || FONT); c.fillText(String(s), x, y);
}
function para(c, s, x, y, maxW, size, color, o = {}) {
  c.font = F(o.weight ?? 700, size); const lines = wrapBalanced(c, s, maxW), lh = size * 1.2;
  lines.forEach((l, i) => text(c, l, x, y + i * lh, size, color, { align: o.align, weight: o.weight ?? 700 })); return lines.length * lh;
}
const box = (c, x, y, w, h, r, col) => { c.fillStyle = col; rr(c, x, y, w, h, r); c.fill(); };
const line = (c, x0, y0, x1, y1, col, lw = 3) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
const face = (c, x, y, r, o) => { c.fillStyle = UI.navy; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); drawAIFace(c, x, y + r * 0.04, r * 1.25, o); };
const TILE = [['#ef6f6c', '#ffd166'], ['#6f7fd9', '#63f5e1'], ['#9b5de5', '#ff8fb3'], ['#3fae6a', '#a8d672'], ['#f08a52', '#fff6e6'], ['#4f8fe8', '#bfe9ff']];
/** generic picture tile: a colour field with a simple shape (sun+hills / blob creature / star) */
function thumb(c, x, y, w, h, i) {
  const [a, b] = TILE[Math.floor(rnd(i, 2) * TILE.length)], kind = Math.floor(rnd(i, 3) * 3);
  c.save(); rr(c, x, y, w, h, Math.min(w, h) * 0.1); c.clip(); c.fillStyle = a; c.fillRect(x, y, w, h); c.fillStyle = b;
  if (kind === 0) { c.beginPath(); c.arc(x + w * 0.7, y + h * 0.3, Math.min(w, h) * 0.16, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + w * 0.3, y + h, w * 0.55, h * 0.42, 0, 0, TAU); c.fill(); }
  else if (kind === 1) { c.beginPath(); c.ellipse(x + w / 2, y + h * 0.85, w * 0.3, h * 0.5, 0, 0, TAU); c.fill(); c.fillStyle = UI.ink; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + w / 2 + d * w * 0.11, y + h * 0.58, Math.min(w, h) * 0.05, 0, TAU); c.fill(); } }
  else drawIcon(c, 'star', x + w / 2, y + h / 2, Math.min(w, h) * 0.8, b);
  c.restore();
}
/** phone home screen. o: { time: '7:00', notify (banner text), button: true, pressed } */
export function drawPhoneHome(c, w, h, o = {}) {
  page(c, w, h, '#3d3a8c', (W_, H_) => {
    const g = c.createLinearGradient(0, 0, 0, H_); g.addColorStop(0, '#6f7fd9'); g.addColorStop(1, '#ff8fb3'); c.fillStyle = g; c.fillRect(0, 0, W_, H_);
    text(c, o.time ?? '7:00', W_ / 2, H_ * 0.13, 96, '#fff', { align: 'center' });
    const n = W_ > 500 ? 6 : 4, s = Math.min(70, W_ / (n * 1.5)), names = ['mail', 'cal', 'cam', 'music', 'chat', 'pin', 'gear', 'cart', 'sun', 'home', 'clock', 'face'];
    for (let i = 0; i < Math.min(12, n * 3); i++) { const x = W_ / 2 + (i % n - (n - 1) / 2) * s * 1.35, y = H_ * 0.27 + Math.floor(i / n) * s * 1.35; box(c, x - s / 2, y - s / 2, s, s, s * 0.26, names[i] === 'face' ? UI.navy : TILE[i % 6][0]); drawIcon(c, names[i], x, y, s * 0.75, names[i] === 'face' ? UI.mint : '#fff', { ink: TILE[i % 6][0] }); }
    const bw = Math.min(W_ - 36, 520);
    if (o.notify) { c.font = F(700, 28); const n = wrapBalanced(c, o.notify, bw - 112).length, nh = Math.max(92, n * 34 + 36), ny = H_ - 140 - nh; box(c, W_ / 2 - bw / 2, ny, bw, nh, 28, UI.navy); face(c, W_ / 2 - bw / 2 + 48, ny + nh / 2, 30); para(c, o.notify, W_ / 2 - bw / 2 + 92, ny + nh / 2 - (n - 1) * 16.8, bw - 112, 28, '#fff'); }
    if (o.button !== false) drawAIButton(c, W_ / 2, H_ - 80, bw, { pressed: o.pressed });
  });
}
/** o: { rows: [{from, subject}] | n, answered: 0 (rows from top marked done by AI), unread (badge) } */
export function drawInbox(c, w, h, o = {}) {
  const rows = o.rows || [['boss', 'quick question'], ['landlord', 're: the noise'], ['mum', 'call me?'], ['gym', 'we miss you'], ['bank', 'your statement'], ['dentist', 'overdue visit'], ['brad', 'per my last email']].map(([from, subject]) => ({ from, subject }));
  const answered = o.answered ?? 0, unread = o.unread ?? Math.max(0, rows.length - answered);
  page(c, w, h, '#eef0fb', (W_, H_) => {
    c.fillStyle = UI.navy; c.fillRect(0, 0, W_, 104); text(c, 'inbox', 28, 54, 52); box(c, W_ - 132, 24, 108, 58, 29, unread ? UI.coral : UI.mint); text(c, unread, W_ - 78, 54, 38, unread ? '#fff' : UI.navy, { align: 'center', max: 92 });
    rows.forEach((r, i) => { const y = 118 + i * 96; if (y > H_) return; const done = i < answered; box(c, 14, y, W_ - 28, 86, 20, done ? '#d8fbf5' : '#fff'); if (done) face(c, 58, y + 43, 28); else { c.fillStyle = TILE[i % 6][0]; c.beginPath(); c.arc(58, y + 43, 28, 0, TAU); c.fill(); }
      text(c, r.from, 102, y + 27, 30, UI.ink, { max: W_ - 130 }); text(c, done ? 'answered by AI' : r.subject, 102, y + 62, 28, done ? '#1c8f80' : '#5b607c', { weight: 700, max: W_ - 130 }); });
  });
}
/** one open email. o: { subject, from, age: '3 weeks ago', body } */
export function drawEmail(c, w, h, o = {}) {
  page(c, w, h, '#fff', (W_, H_) => {
    c.fillStyle = UI.navy; c.fillRect(0, 0, W_, 70); drawIcon(c, 'mail', 46, 35, 44, UI.mint); text(c, o.from || 'gary', 86, 36, 34, '#fff', { max: W_ - 110 });
    const n = para(c, o.subject || 'did you get my email?', 28, 120, W_ - 56, 46, UI.ink, { weight: 900 });
    box(c, 28, 96 + n + 16, Math.min(W_ - 56, 300), 52, 26, UI.coral); text(c, o.age || '3 weeks ago', 28 + Math.min(W_ - 56, 300) / 2, 96 + n + 43, 30, '#fff', { align: 'center', max: 270 });
    const y = 96 + n + 100; if (o.body) para(c, o.body, 28, y + 20, W_ - 56, 32, '#4a4f63'); else for (let i = 0; i < 6 && y + i * 44 < H_ - 20; i++) box(c, 28, y + i * 44, (W_ - 56) * (0.6 + 0.4 * rnd(i, 6)), 18, 9, '#d9dcea');
  });
}
/** permission dialog. o: { title: 'enable smart wake-up?', body, buttons: ['yes'], pressed 0..1 (first/primary button) } */
export function drawPopup(c, w, h, o = {}) {
  page(c, w, h, '#2a2d45', (W_, H_) => {
    const bw = Math.min(W_ - 30, 640), x = W_ / 2 - bw / 2, bh = Math.min(H_ - 30, 470), y = H_ / 2 - bh / 2, btn = o.buttons || ['yes'];
    box(c, x, y, bw, bh, 44, '#fff'); face(c, W_ / 2, y + 90, 56);
    const n = para(c, o.title || 'enable smart wake-up?', W_ / 2, y + 190, bw - 50, 46, UI.ink, { weight: 900, align: 'center' });
    if (o.body) para(c, o.body, W_ / 2, y + 190 + n + 12, bw - 60, 28, '#5b607c', { align: 'center' });
    const gw = (bw - 40) / btn.length, p = o.pressed || 0;
    btn.forEach((b, i) => { const prim = i === btn.length - 1, k = prim ? p : 0; box(c, x + 20 + i * gw + 6, y + bh - 104 + k * 5, gw - 12, 82, 41, prim ? mix(UI.mint, '#ffffff', k * 0.7) : '#dfe2f0'); text(c, b, x + 20 + i * gw + gw / 2, y + bh - 62 + k * 5, 40, UI.navy, { align: 'center', max: gw - 30 }); });
  });
}
/** endless poster grid. o: { scroll: 0 (virtual px, any size), title: 'what to watch?' } */
export function drawMoviePicker(c, w, h, o = {}) {
  page(c, w, h, UI.navyD, (W_, H_) => {
    const cols = Math.max(3, Math.round(W_ / 170)), tw_ = (W_ - 20) / cols, th = tw_ * 1.4, sc = o.scroll || 0, r0 = Math.floor(sc / th);
    for (let r = r0; r * th - sc + 90 < H_; r++) for (let i = 0; i < cols; i++) { const x = 10 + i * tw_ + 7, y = 92 + r * th - sc; thumb(c, x, y, tw_ - 14, th - 14, r * 31 + i); box(c, x + 10, y + th - 52, (tw_ - 34) * (0.5 + 0.5 * rnd(r * 31 + i, 9)), 14, 7, 'rgba(255,255,255,0.85)'); }
    c.fillStyle = UI.navy; c.fillRect(0, 0, W_, 82); text(c, o.title || 'what to watch?', 26, 43, 42, UI.mint, { max: W_ - 50 });
  });
}
/** receipt. o: { title, items: [[name, price]], total, split: n (adds "split n ways: …") } */
export function drawBill(c, w, h, o = {}) {
  const items = o.items || [['soup', '6.00'], ['noodles', '14.50'], ['lemonade ×3', '9.00'], ['cake (shared?)', '7.50']];
  page(c, w, h, UI.paper, (W_, H_) => {
    const cx = W_ / 2, bw = Math.min(W_ - 50, 560), x = cx - bw / 2;
    text(c, o.title || 'the bill', cx, 56, 56, UI.ink, { align: 'center', max: bw });
    const lh = Math.min(58, (H_ - 270) / Math.max(1, items.length));
    items.forEach(([n, pr], i) => { const y = 130 + i * lh; text(c, n, x, y, 34, UI.ink, { weight: 700, max: bw * 0.65 }); text(c, pr, x + bw, y, 34, UI.ink, { align: 'right', fam: MONO, weight: 700 }); });
    const y = 130 + items.length * lh; c.setLineDash([10, 9]); line(c, x, y - 8, x + bw, y - 8, UI.ink, 4); c.setLineDash([]);
    text(c, 'total', x, y + 34, 46, UI.ink); text(c, o.total ?? items.reduce((a, b) => a + (parseFloat(b[1]) || 0), 0).toFixed(2), x + bw, y + 34, 46, UI.ink, { align: 'right' });
    if (o.split) { box(c, x, y + 72, bw, 62, 31, UI.mint); text(c, `split ${o.split} ways, to the cent`, cx, y + 104, 34, UI.navy, { align: 'center', max: bw - 40 }); }
  });
}
/** month grid. o: { month: 'march', days: 31, start: 0..6, events: {day: label|colour}, highlight: day, strike: [days] } */
export function drawCalendar(c, w, h, o = {}) {
  const { month = 'march', days = 31, start = 2, events = {}, highlight, strike = [] } = o;
  page(c, w, h, '#fff', (W_, H_) => {
    c.fillStyle = UI.coral; c.fillRect(0, 0, W_, 96); text(c, month, W_ / 2, 50, 56, '#fff', { align: 'center', max: W_ - 40 });
    const cw = (W_ - 30) / 7, rows = Math.ceil((days + start) / 7), ch = (H_ - 116) / rows;
    for (let d = 1; d <= days; d++) { const i = d - 1 + start, x = 15 + (i % 7) * cw, y = 108 + Math.floor(i / 7) * ch, ev = events[d];
      box(c, x + 3, y + 3, cw - 6, ch - 6, 12, d === highlight ? UI.sunny : '#eef0fb'); text(c, d, x + 12, y + 24, 28, UI.ink);
      if (ev) { box(c, x + 7, y + ch * 0.5, cw - 14, ch * 0.4, 8, String(ev)[0] === '#' ? ev : UI.blue); if (String(ev)[0] !== '#') text(c, ev, x + cw / 2, y + ch * 0.7, 24, '#fff', { align: 'center', max: cw - 20 }); }
      if (strike.includes(d)) { line(c, x + 12, y + 14, x + cw - 12, y + ch - 14, UI.coral, 9); line(c, x + cw - 12, y + 14, x + 12, y + ch - 14, UI.coral, 9); } }
  });
}
/** week of tightly packed blocks. o: { days, blocks: [{day, start 0..1, len 0..1, label, color}], k: 0..1 (blocks fly into place) } */
export function drawWeek(c, w, h, o = {}) {
  const days = o.days || ['mon', 'tue', 'wed', 'thu', 'fri'], k = o.k ?? 1;
  let blocks = o.blocks; if (!blocks) { blocks = []; const names = ['gym', 'work', 'lunch', 'nap', 'call mum', 'focus', 'walk', 'dinner']; days.forEach((_, d) => { let y = 0, i = 0; while (y < 0.98) { const len = Math.min(1 - y, 0.14 + 0.2 * rnd(d * 9 + i, 4)); blocks.push({ day: d, start: y, len, label: names[(d * 3 + i) % 8], color: ['#ef6f6c', '#6f7fd9', '#3fae6a', '#9b5de5', '#f08a52', '#2fbfae'][(d + i * 2) % 6] }); y += len; i++; } }); }
  page(c, w, h, UI.navy, (W_, H_) => {
    const cw = (W_ - 24) / days.length, T = 76, bh = H_ - T - 14;
    days.forEach((d, i) => text(c, d, 12 + cw * (i + 0.5), 40, 36, UI.mint, { align: 'center' }));
    blocks.forEach((b, i) => { const u = ease.outBack(clamp(k * 1.6 - rnd(i, 7) * 0.6)), x = 12 + b.day * cw + jit(i, 1) * W_ * (1 - u), y = T + b.start * bh - (1 - u) * (H_ * rnd(i, 2)); box(c, x + 4, y + 3, cw - 8, b.len * bh - 6, 14, b.color); if (b.label && b.len * bh > 40) text(c, b.label, x + cw / 2, y + b.len * bh / 2, 28, '#fff', { align: 'center', max: cw - 22 }); });
  });
}
/** o: { title, fields: [label | [label, value]], signature: 'approved by', signed: name, stamped: text } */
export function drawForm(c, w, h, o = {}) {
  const fields = (o.fields || ['request', 'reason', 'date']).map((f) => (Array.isArray(f) ? f : [f, '']));
  page(c, w, h, UI.paper, (W_, H_) => {
    text(c, o.title || 'approval form', W_ / 2, 60, 50, UI.ink, { align: 'center', max: W_ - 50 }); line(c, 30, 102, W_ - 30, 102, UI.ink, 5);
    const lh = Math.min(92, (H_ - 260) / Math.max(1, fields.length));
    fields.forEach(([l, v], i) => { const y = 148 + i * lh; text(c, l, 34, y, 26, '#7a6f66', { weight: 700 }); if (v) text(c, v, 34, y + 34, 34, UI.ink, { max: W_ - 70 }); line(c, 34, y + 56, W_ - 34, y + 56, 'rgba(29,20,32,0.3)'); });
    const y = H_ - 62, lab = (o.signature ?? 'approved by') + ':'; box(c, 20, y - 46, W_ - 40, 84, 16, 'rgba(255,209,102,0.45)'); text(c, lab, 38, y, 36, UI.ink, { max: W_ * 0.5 }); const x = 38 + Math.min(W_ * 0.5, c.measureText(lab).width) + 16; line(c, x, y + 22, W_ - 40, y + 22, UI.ink, 4);
    if (o.signed) text(c, o.signed, x + 10, y - 2, 40, '#3d5afe', { max: W_ - x - 50 });
    if (o.stamped) { c.save(); c.translate(W_ * 0.6, H_ * 0.55); c.rotate(-0.2); c.strokeStyle = '#d8434a'; c.lineWidth = 8; const sw = Math.min(W_ * 0.7, textW(o.stamped, F(900, 60)) + 50); rr(c, -sw / 2, -46, sw, 92, 16); c.stroke(); text(c, o.stamped, 0, 3, 60, '#d8434a', { align: 'center', max: sw - 30 }); c.restore(); }
  });
}
export function drawTaxForm(c, w, h, o = {}) { drawForm(c, w, h, { title: 'tax return', fields: [['income', o.income ?? '42,000'], ['deductions', o.deductions ?? 'all of them, legally'], ['refund', o.refund ?? '+ 1,204']], signature: 'filed by', signed: o.signed ?? 'AI', ...o }); }
export function drawDiagnosis(c, w, h, o = {}) {
  page(c, w, h, UI.navy, (W_, H_) => {
    face(c, 56, 56, 34); text(c, o.title || 'scan result', 104, 58, 40, UI.mint, { max: W_ - 120 });
    const r = Math.min(W_, H_) * 0.17, cx = W_ / 2, cy = 120 + r; c.strokeStyle = UI.panelL; c.lineWidth = 6; for (const k of [1, 0.66, 0.33]) { c.beginPath(); c.arc(cx, cy, r * k, 0, TAU); c.stroke(); } c.fillStyle = UI.sunny; c.beginPath(); c.arc(cx + r * 0.3, cy - r * 0.2, r * 0.12, 0, TAU); c.fill(); c.strokeStyle = UI.sunny; c.lineWidth = 5; c.beginPath(); c.arc(cx + r * 0.3, cy - r * 0.2, r * 0.26, 0, TAU); c.stroke();
    text(c, o.finding || 'caught early', W_ / 2, cy + r + 56, 56, '#fff', { align: 'center', max: W_ - 40 }); text(c, o.detail || 'very treatable. see dr. lee.', W_ / 2, cy + r + 112, 32, UI.mute, { align: 'center', weight: 700, max: W_ - 40 });
  });
}
export function drawTicket(c, w, h, o = {}) {
  page(c, w, h, UI.sunny, (W_, H_) => {
    c.fillStyle = UI.ink; c.fillRect(0, 0, W_, 120); text(c, o.title || 'parking ticket', W_ / 2, 62, 52, UI.sunny, { align: 'center', max: W_ - 40 });
    text(c, o.reason || 'parked on a feeling', W_ / 2, 190, 40, UI.ink, { align: 'center', max: W_ - 50 }); text(c, o.amount || '$40', W_ / 2, 295, 140, '#d8434a', { align: 'center', max: W_ - 40 }); text(c, o.note || 'issued automatically', W_ / 2, H_ - 122, 32, UI.ink, { align: 'center', weight: 700, max: W_ - 40 });
    for (let x = 30, i = 0; x < W_ - 40; i++) { const bw = 3 + 9 * rnd(i, 12); c.fillStyle = UI.ink; c.fillRect(x, H_ - 90, bw, 60); x += bw + 5; }
  });
}
/** o: { route: [[u,v]...], k: 0..1 drawn, label } */
export function drawMap(c, w, h, o = {}) {
  page(c, w, h, '#dff0d8', (W_, H_) => {
    for (let i = 0; i < 14; i++) box(c, rnd(i, 1) * W_, rnd(i, 2) * H_, 60 + 90 * rnd(i, 3), 40 + 80 * rnd(i, 4), 14, i % 4 ? '#c8e6bd' : '#bfe9ff');
    for (let i = 1; i < 6; i++) { line(c, 0, H_ * i / 6 + jit(i, 3) * 30, W_, H_ * i / 6 + jit(i, 4) * 30, '#fff', 20); line(c, W_ * i / 6 + jit(i, 5) * 30, 0, W_ * i / 6 + jit(i, 6) * 30, H_, '#fff', 20); }
    const pts = (o.route || [[0.1, 0.85], [0.3, 0.85], [0.3, 0.5], [0.66, 0.5], [0.66, 0.2], [0.9, 0.2]]).map(([u, v]) => [u * W_, v * H_]);
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#3d5afe'; c.lineWidth = 16; const p = partial(c, pts, o.k ?? 1);
    drawIcon(c, 'pin', pts[pts.length - 1][0], pts[pts.length - 1][1] - 32, 80, UI.coral, { ink: '#fff' }); if (p) face(c, p[0], p[1], 26);
    if (o.label) { const bw = Math.min(W_ - 30, 420); box(c, W_ / 2 - bw / 2, 18, bw, 74, 37, UI.navy); text(c, o.label, W_ / 2, 56, 36, '#fff', { align: 'center', max: bw - 40 }); }
  });
}
/** line graph. o: { pts: [[u,v]], k: 0..1, title, value, color } (drawStock is an alias) */
export function drawGraph(c, w, h, o = {}) {
  const pts = o.pts || Array.from({ length: 24 }, (_, i) => [i / 23, clamp(0.12 + 0.75 * Math.pow(i / 23, 2) + jit(i, 8) * 0.05)]);
  page(c, w, h, UI.navy, (W_, H_) => {
    text(c, o.title || 'things going up', 30, 52, 40, '#fff', { max: W_ - 60 }); if (o.value) text(c, o.value, 30, 112, 56, UI.mint, { max: W_ - 60 });
    const T = 160, B = H_ - 30; for (let i = 0; i < 4; i++) line(c, 30, lerp(B, T, i / 3), W_ - 30, lerp(B, T, i / 3), UI.panelL);
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = o.color || UI.mint; c.lineWidth = 11; const p = partial(c, pts.map(([u, v]) => [lerp(36, W_ - 40, u), lerp(B, T, v)]), o.k ?? 1); if (p) { c.fillStyle = '#fff'; c.beginPath(); c.arc(p[0], p[1], 14, 0, TAU); c.fill(); }
  });
}
export const drawStock = drawGraph;
/** o: { scroll: lines, k: 0..1 typed, title } */
export function drawCode(c, w, h, o = {}) {
  page(c, w, h, UI.navyD, (W_, H_) => {
    const sc = o.scroll || 0, lh = 40, cols = [UI.mint, '#ff8fb3', UI.sunny, '#9fdcff', UI.mute];
    for (let i = Math.floor(sc); i < sc + H_ / lh; i++) { const y = 90 + (i - sc) * lh; if (i - sc > (o.k ?? 1) * (H_ / lh)) break; let x = 30 + 34 * Math.floor(rnd(i, 1) * 3); for (let j = 0; j < 4 && x < W_ - 80; j++) { const bw = 30 + 110 * rnd(i * 7 + j, 2); box(c, x, y - 9, Math.min(bw, W_ - 30 - x), 18, 9, cols[Math.floor(rnd(i * 5 + j, 3) * 5)]); x += bw + 16; } }
    c.fillStyle = UI.panel; c.fillRect(0, 0, W_, 62); text(c, o.title || 'writing better code', 24, 33, 30, '#fff', { max: W_ - 40 });
  });
}
/** o: { pct 0..100, text } */
export function drawLoading(c, w, h, o = {}) {
  page(c, w, h, UI.navy, (W_, H_) => {
    drawAIFace(c, W_ / 2, H_ * 0.32, Math.min(W_, H_) * 0.36); bar(c, W_ * 0.12, H_ * 0.62, W_ * 0.76, 40, (o.pct ?? 62) / 100, UI.mint);
    text(c, Math.round(o.pct ?? 62) + '%', W_ / 2, H_ * 0.62 + 86, 52, UI.mint, { align: 'center' }); text(c, o.text || 'thinking very politely…', W_ / 2, H_ * 0.62 - 44, 34, '#fff', { align: 'center', max: W_ - 40 });
  });
}
/** newspaper front. o: { paper: 'the daily toast', headline, sub } */
export function drawNewsFront(c, w, h, o = {}) {
  page(c, w, h, UI.paper, (W_, H_) => {
    text(c, o.paper || 'the daily toast', W_ / 2, 50, 46, UI.ink, { align: 'center', max: W_ - 40 }); line(c, 20, 86, W_ - 20, 86, UI.ink, 6); line(c, 20, 96, W_ - 20, 96, UI.ink, 2);
    const hs = W_ > 500 ? 74 : 52, n = para(c, o.headline || 'everything fine, say experts', W_ / 2, 100 + hs * 0.8, W_ - 40, hs, UI.ink, { weight: 900, align: 'center' });
    let y = 116 + n; if (o.sub) y += para(c, o.sub, W_ / 2, y + 16, W_ - 60, 30, '#4a4048', { align: 'center' }) + 10;
    if (H_ - y > 90) { thumb(c, 24, y + 10, W_ * 0.46, H_ - y - 30, 5); for (let i = 0, yy = y + 20; yy < H_ - 30; yy += 26, i++) box(c, W_ * 0.54, yy, W_ * 0.42 * (0.7 + 0.3 * rnd(i, 3)), 11, 5, '#b8ab98'); }
  });
}
/** o: { title, rows: [{subject, grade}], note } */
export function drawReportCard(c, w, h, o = {}) {
  const rows = o.rows || [{ subject: 'helpfulness', grade: 'A+' }, { subject: 'honesty', grade: '?' }, { subject: 'sharing toys', grade: 'B' }];
  page(c, w, h, UI.paper, (W_, H_) => {
    text(c, o.title || 'report card', W_ / 2, 62, 58, UI.ink, { align: 'center', max: W_ - 40 });
    const lh = Math.min(100, (H_ - 200) / rows.length);
    rows.forEach((r, i) => { const y = 160 + i * lh; line(c, 30, y + lh * 0.45, W_ - 30, y + lh * 0.45, 'rgba(29,20,32,0.25)'); text(c, r.subject, 36, y, 40, UI.ink, { weight: 700, max: W_ - 190 }); text(c, r.grade, W_ - 80, y, 60, String(r.grade).startsWith('A') ? UI.green : UI.coral, { align: 'center', max: 110 }); });
    if (o.note) text(c, o.note, W_ / 2, H_ - 40, 32, UI.purple, { align: 'center', weight: 700, max: W_ - 40 });
  });
}
/** o: { stars 0..5, title, text, by } */
export function drawReview(c, w, h, o = {}) {
  page(c, w, h, '#fff', (W_, H_) => {
    const s = Math.min(70, (W_ - 60) / 5.5);
    for (let i = 0; i < 5; i++) drawIcon(c, 'star', W_ / 2 + (i - 2) * s * 1.05, 80, s * 1.2, i < (o.stars ?? 5) ? '#ffc83d' : '#d9dcea');
    const n = para(c, o.title || 'life changing toaster', W_ / 2, 185, W_ - 50, 60, UI.ink, { weight: 900, align: 'center' });
    para(c, o.text || 'it knew i wanted toast before i did.', W_ / 2, 210 + n, W_ - 60, 44, '#4a4f63', { align: 'center' });
    text(c, '— ' + (o.by || 'a verified human'), W_ / 2, H_ - 52, 30, '#8d97a8', { align: 'center', max: W_ - 40 });
  });
}
/** endless legal text. o: { scroll (virtual px), clause (the one readable line), at: 0..1 clause height on screen, title, agree: 0..1 } */
export function drawTerms(c, w, h, o = {}) {
  page(c, w, h, '#fff', (W_, H_) => {
    const sc = o.scroll || 0, lh = 17;
    for (let i = Math.floor(sc / lh); i * lh - sc < H_; i++) { let x = 30; const y = 90 + i * lh - sc; for (let j = 0; x < W_ - 40 && j < 24; j++) { const bw = 12 + 46 * rnd(i * 41 + j, 1); box(c, x, y, Math.min(bw, W_ - 30 - x), 6, 3, '#b9bdd0'); x += bw + 7; } }
    if (o.clause) { const y = H_ * (o.at ?? 0.48); c.font = F(700, 34); const n = wrapBalanced(c, o.clause, W_ - 70).length; box(c, 16, y - 34, W_ - 32, n * 41 + 26, 14, '#fff3c4'); para(c, o.clause, W_ / 2, y, W_ - 70, 34, UI.ink, { align: 'center' }); }
    c.fillStyle = UI.navy; c.fillRect(0, 0, W_, 74); text(c, o.title || 'terms and conditions', 24, 38, 34, '#fff', { max: W_ - 40 });
    c.fillStyle = '#fff'; c.fillRect(0, H_ - 100, W_, 100); box(c, W_ * 0.15, H_ - 84, W_ * 0.7, 68, 34, mix(UI.mint, '#ffffff', o.agree || 0)); text(c, 'i agree', W_ / 2, H_ - 48, 36, UI.navy, { align: 'center' });
  });
}
/** generic video site. o: { title, progress 0..1, recommended: [titles], glow 0..1 (sidebar), chosen: index of the "chosen for you" ribbon (-1 none), frame(ctx,x,y,w,h) paints the video } */
export function drawVideoPlayer(c, w, h, o = {}) {
  const rec = o.recommended || ['a cat learns chess', 'robots fold laundry', 'what happens next?', 'soup, but faster'];
  page(c, w, h, '#f1f0fa', (W_, H_) => {
    const wide = W_ > 700, sw = wide ? Math.min(330, W_ * 0.31) : 0, vw = W_ - sw - 40, vh = Math.min(vw * 0.5625, H_ - 160), x = 20, y = 20;
    c.save(); rr(c, x, y, vw, vh, 18); c.clip(); if (o.frame) o.frame(c, x, y, vw, vh); else { c.fillStyle = UI.navy; c.fillRect(x, y, vw, vh); drawAIFace(c, x + vw / 2, y + vh * 0.45, vh * 0.55); } c.restore();
    box(c, x, y + vh + 14, vw, 12, 6, '#c9ced8'); const p = clamp(o.progress ?? 0.93); box(c, x, y + vh + 14, Math.max(12, vw * p), 12, 6, UI.purple); c.fillStyle = UI.purple; c.beginPath(); c.arc(x + vw * p, y + vh + 20, 14, 0, TAU); c.fill();
    para(c, o.title || 'what happens when AI takes over the world?', x, y + vh + 66, vw, 34, UI.ink, { weight: 900 });
    if (wide) {
      const sx = W_ - sw - 4, gl = o.glow || 0; if (gl > 0) { c.save(); c.shadowColor = UI.mint; c.shadowBlur = 30; c.strokeStyle = rgba(UI.mintD, gl); c.lineWidth = 8; rr(c, sx - 8, 12, sw - 4, H_ - 24, 20); c.stroke(); c.restore(); }
      face(c, sx + 20, 38, 17); text(c, 'recommended for you', sx + 44, 39, 26, UI.ink, { max: sw - 64 });
      const ih = (H_ - 80) / Math.max(1, rec.length);
      rec.forEach((r, i) => { const yy = 68 + i * ih, th = Math.min(ih - 52, sw * 0.5); thumb(c, sx, yy, sw - 24, th, i + 2); para(c, r, sx, yy + th + 18, sw - 24, 22, UI.ink); if (i === (o.chosen ?? -1)) { box(c, sx - 6, yy + 8, 190, 36, 8, UI.mint); text(c, 'chosen for you', sx + 89, yy + 27, 22, UI.navy, { align: 'center' }); } });
    }
  });
}
/** 5-day forecast. o: { title, days: [{label, icon (ICON_NAMES), text}], k: 0..1 reveal } */
export function drawForecast(c, w, h, o = {}) {
  const days = o.days || [['mon', 'pill', 'new medicine'], ['tue', 'bolt', 'clean power'], ['wed', 'leaf', 'better crops'], ['thu', 'atom', 'new material'], ['fri', 'rocket', 'mars plan']].map(([label, icon, t_]) => ({ label, icon, text: t_ }));
  page(c, w, h, UI.navy, (W_, H_) => {
    text(c, o.title || 'discovery forecast', W_ / 2, 56, 46, '#fff', { align: 'center', max: W_ - 40 });
    const cw = (W_ - 24) / days.length, ch = H_ - 130;
    days.forEach((d, i) => { if (i > (o.k ?? 1) * days.length - 0.5) return; const x = 12 + i * cw + 6, cx = 12 + (i + 0.5) * cw; box(c, x, 108, cw - 12, ch, 24, UI.panel); text(c, d.label, cx, 148, 36, UI.mint, { align: 'center', max: cw - 24 }); drawIcon(c, d.icon || 'sun', cx, 108 + ch * 0.45, Math.min(cw * 0.66, ch * 0.34), UI.sunny, { ink: UI.panel }); c.font = F(700, 28); wrapBalanced(c, d.text || '', cw - 26).forEach((l, j) => text(c, l, cx, 108 + ch * 0.73 + j * 34, 28, '#fff', { align: 'center', weight: 700, max: cw - 22 })); });
  });
}
/** tennis scoreboard. o: { a: {name, sets: [..], points}, b: {...}, note } */
export function drawScore(c, w, h, o = {}) {
  const A = o.a || { name: 'human', sets: [6, 2, 1], points: 15 }, B = o.b || { name: 'bot', sets: [4, 6, 6], points: 40 };
  page(c, w, h, '#1f5c46', (W_, H_) => {
    [A, B].forEach((p, i) => { const y = H_ * 0.2 + i * H_ * 0.25; box(c, 16, y, W_ - 32, H_ * 0.22, 18, UI.navy); const cy = y + H_ * 0.11, sets = p.sets || [], cw = Math.min(80, W_ * 0.11); text(c, p.name, 40, cy, 52, '#fff', { max: W_ - 180 - sets.length * cw });
      sets.forEach((s_, j) => text(c, s_, W_ - 150 - (sets.length - 1 - j) * cw, cy, 56, UI.sunny, { align: 'center' })); box(c, W_ - 116, y + 12, 86, H_ * 0.22 - 24, 14, UI.mint); text(c, p.points ?? 0, W_ - 73, cy, 46, UI.navy, { align: 'center', max: 76 }); });
    if (o.note) text(c, o.note, W_ / 2, H_ * 0.82, 40, '#fff', { align: 'center', max: W_ - 40 });
  });
}
/** o: { text, sub, bg, fg } – one huge line (wraps) */
export function drawSign(c, w, h, o = {}) {
  const bg = o.bg || UI.sunny, fg = o.fg || UI.ink;
  page(c, w, h, bg, (W_, H_) => {
    c.strokeStyle = fg; c.lineWidth = 12; rr(c, 20, 20, W_ - 40, H_ - 40, 30); c.stroke();
    let fs = Math.min(180, H_ * 0.36), lines; for (;;) { c.font = F(900, fs); lines = wrapBalanced(c, o.text ?? 'open', W_ - 90); if (fs < 30 || (lines.length * fs * 1.1 < H_ * (o.sub ? 0.6 : 0.8) && lines.every((l) => c.measureText(l).width <= W_ - 80))) break; fs *= 0.9; }
    const cy = H_ * (o.sub ? 0.42 : 0.5); lines.forEach((l, i) => text(c, l, W_ / 2, cy + (i - (lines.length - 1) / 2) * fs * 1.1, fs, fg, { align: 'center' }));
    if (o.sub) text(c, o.sub, W_ / 2, H_ * 0.82, 44, fg, { align: 'center', weight: 700, max: W_ - 90 });
  });
}
/** movie poster. o: { title: 'mango: the movie', sub, palette: [top, bottom, accent], art(ctx,cx,cy,r) } */
export function drawPoster(c, w, h, o = {}) {
  const [a, b, acc] = o.palette || ['#3d3a8c', '#ef6f6c', '#ffd166'];
  page(c, w, h, a, (W_, H_) => {
    const g = c.createLinearGradient(0, 0, 0, H_); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W_, H_);
    const cx = W_ / 2, cy = H_ * 0.38, r = Math.min(W_, H_) * 0.27;
    c.fillStyle = 'rgba(255,255,255,0.14)'; for (let i = 0; i < 12; i++) { const an = i * TAU / 12; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r * 3, an, an + 0.24); c.fill(); }
    if (o.art) o.art(c, cx, cy, r); else { c.fillStyle = acc; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); drawIcon(c, 'star', cx, cy, r * 1.6, '#fff'); }
    c.font = F(900, 64); const lines = wrapBalanced(c, o.title || 'mango: the movie', W_ - 30); lines.forEach((l, i) => text(c, l, cx, H_ * 0.74 + (i - (lines.length - 1) / 2) * 68, 64, '#fff', { align: 'center', max: W_ - 30 }));
    text(c, o.sub || 'this time it’s personal(ised)', cx, H_ * 0.91, 28, acc, { align: 'center', weight: 700, max: W_ - 40 });
  });
}

// ═════════════════════════ C) 3-D CARDS ═════════════════════════
function roundedShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
/**
 * Floating holo card. o: { w: 1.2, h: 0.75 (metres), res: 640 (canvas px wide), draw(ctx, W, H, t), glow: true, parent, pos, rot, scale }
 * → { root, tex, draw(fn?, t?) repaint, setPop(k) scale in/out (0 hides) }. Origin = card centre, faces +Z.
 */
export function holo(S, o = {}) {
  const { w = 1.2, h = 0.75, res = 640 } = o, root = group({ parent: o.parent || S.scene, pos: o.pos, rot: o.rot }), inner = group({ parent: root });
  const base = o.scale ?? 1, pad = Math.min(w, h) * 0.06, r = Math.min(w, h) * 0.14;
  const shape = (W2, H2, R, col, z, op = 1) => mesh(track(new THREE.ShapeGeometry(roundedShape(W2, H2, R), 8)), toon(col, { flat: 1, rim: 0, transparent: op < 1, opacity: op }), { parent: inner, pos: [0, 0, z], cast: false });
  if (o.glow !== false) shape(w + pad * 1.4, h + pad * 1.4, r + pad * 0.7, C.mint, -0.012, 0.25);
  shape(w + pad * 0.5, h + pad * 0.5, r + pad * 0.25, C.mint, -0.008);
  shape(w, h, r, C.navy, -0.004);
  const cw = Math.round(res), ch = Math.round(res * (h - pad * 2) / (w - pad * 2)), tex = canvasTex(cw, ch, null, { dynamic: true });
  mesh(geo.plane(w - pad * 2, h - pad * 2), toon(0xffffff, { map: tex.tex, flat: 1, rim: 0, transparent: true }), { parent: inner, cast: false });
  const api = {
    root, tex,
    draw(fn = o.draw, t = 0) { tex.redraw((c, W2, H2) => { c.clearRect(0, 0, W2, H2); c.save(); rr(c, 0, 0, W2, H2, W2 * 0.06); c.clip(); if (fn) fn(c, W2, H2, t); else drawLoading(c, W2, H2); c.restore(); }); return api; },
    setPop(k) { root.visible = k > 0.001; root.scale.setScalar(base * Math.max(0.001, k)); return api; },
  };
  api.draw(); api.setPop(1); return api;
}
/**
 * Holo card pinned to the screen. o: holo options (without w/h in metres) + { px: 400, py: 300 (screen centre), pw: 560, ph: 340 (screen size), dist: 3, bob: 6 }
 * Call card.update(t, k) AFTER S.stage.cam(...) each frame (k = pop 0..1, default 1).
 */
export function screenCard(S, o = {}) {
  const { px = 400, py = 300, pw = 560, ph = 340, dist = 3, bob = 6 } = o;
  const card = holo(S, { res: Math.min(768, pw), ...o, w: pw / 1000, h: ph / 1000, scale: 1, pos: undefined });
  card.update = (t = 0, k = 1, fn) => {
    const cam = S.stage.camera, ppm = H / (2 * dist * Math.tan(cam.fov * PI / 360));
    const x = px, y = py + bob * Math.sin(t * 2.2);
    // distance along the view axis stays `dist`, so the card keeps its pixel size anywhere on screen
    const p = S.stage.screenToWorld(x, y, 1).sub(cam.position), f = V3(0, 0, -1).applyQuaternion(cam.quaternion);
    card.root.position.copy(cam.position).addScaledVector(p, dist / p.dot(f));
    card.root.quaternion.copy(cam.quaternion);
    card.root.visible = k > 0.001; card.root.scale.setScalar(Math.max(0.001, k) * 1000 / ppm);
    card.draw(fn, t); return card;
  };
  return card;
}
