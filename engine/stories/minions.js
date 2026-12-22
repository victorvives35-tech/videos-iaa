// minions: «Gru, mi villano favorito» (2010): the voice of the little helpers was a temp track the co-director recorded
// himself, meant for the bin... and it stayed. You are the director (a generic toon: round face, black curly hair in a low
// ponytail, no glasses or beard, a bottle-green knitted jumper with elbow patches, big studio headphones). Nothing from the
// films: the helpers are our own design (mandarin-orange gumdrops with a cream belly, two big marble eyes with heavy lids,
// a huge mouth with two square front teeth, a spring aerial with a green ball, jug ears, a short red waistcoat with two gold
// buttons, lime mittens, red trainers); the villain is ours (short, pot-bellied, olive skin, a slicked black quiff, a thin
// moustache, a maroon high-collared cape, white gloves, riding boots); the discarded orcs are slate-grey brutes. The people
// (the studio boss, the sound expert, the animators, the parade) are generic toons with their name tags.
// Sets: the store-room booth at the Paris studio (night, 2009; again in 2026), the attic workshop with the clay maquettes,
// the rented sound studio, the boss's office in Santa Monica, the Paris flat at night, the premiere parade (2010) and the
// foam recording room (2014).

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as RIG from '../rig.js';
import { people, babble } from '../people.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';
import * as K from '../kit.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const pulse = (t, a, b, e = 0.12) => sstep(a, a + e, t) * (1 - sstep(b - e, b, t));
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const box = F.box;
const PI = Math.PI;
const M = (x) => (typeof x === 'string' ? toonMat(x) : x);
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 24) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), M(col)); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, { cast: false }); m.position.set(x, y, z); return m; };
const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, M(col)); m.rotation.x = -PI / 2; m.position.set(x, y, z); return m; };
const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), M(col)); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006, seg = 18) => { const m = mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.75))), M(col)); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const adx = (p, o) => { p.add(o); return o; };
const tube = (a, b, r, col, th = 0.004, seg = 8) => { const d = b.clone().sub(a), L = d.length(); const m = cylM(r, r, L, col, 0, 0, 0, th, seg); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
const FONT = '"DejaVu Sans", sans-serif', CH = '"Inter Display", "DejaVu Sans", sans-serif', MONO = '"DejaVu Sans Mono", monospace';
const wob = (x, hz = 3, d = 0.3) => (x > 0 ? Math.exp(-x / d) * Math.sin(2 * PI * hz * x) : 0);
const popK = (t, t0, d = 0.25) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 0.35 * Math.sin(u * PI) * (1 - u) * 2 - (1 - u) * (1 - u) * (1 - u); };
const kf = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, va] = ks[i - 1], [b, vb] = ks[i]; return lerp(va, vb, smooth((t - a) / (b - a))); } return ks[ks.length - 1][1]; };
const q20 = (x) => Math.round(x * 20) / 20;
// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
const rtex = (w, h, draw, rx = 1, ry = 1) => { const t = tex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function fitLetter(c, s, x, y, maxW, size, col = '#111', font = FONT, w = 900) { let z = size; c.font = `${w} ${z}px ${font}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `${w} ${z}px ${font}`; } letter(c, s, x, y, z, col, font, w); }
function chLetter(c, s, x, y, maxW, size, col = '#ffffff', sw = 0.16) { let z = size; c.font = `900 ${z}px ${CH}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `900 ${z}px ${CH}`; }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (sw > 0) { c.lineWidth = z * sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); return z; }
// handwriting (felt pen): italic, letters a little rotated
function marker(c, s, x, y, size, col = '#1a1a2a', o = {}) { c.save(); c.font = `italic ${o.w ?? 800} ${size}px ${CH}`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = col;
  const total = c.measureText(s).width, x0 = o.center === false ? x : x - total / 2; let cx = x0;
  for (let i = 0; i < s.length; i++) { const ch = s[i], w = c.measureText(ch).width; c.save(); c.translate(cx + w / 2, y + 2 * Math.sin(i * 2.3)); c.rotate(0.05 * Math.sin(i * 1.7) - 0.03); c.fillText(ch, -w / 2, 0); c.restore(); cx += w; }
  c.restore(); }
const speckDraw = (base, seed = 1, a = 0.05, n = 260) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${hash(i, seed) > 0.5 ? '255,255,255' : '0,0,0'},${a * 0.6 + a * hash(i, seed + 1)})`; c.beginPath(); c.arc(hash(i, seed + 2) * W, hash(i, seed + 3) * H, 2 + 6 * hash(i, seed + 4), 0, 7); c.fill(); } };
const knitDraw = (base, dark) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); c.strokeStyle = dark; c.lineWidth = 3;
  for (let x = 8; x < W; x += 16) for (let y = 0; y < H; y += 10) { c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x, y + 8); c.lineTo(x + 6, y); c.stroke(); } };
const denimDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = -H; i < W; i += 5) { c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 2; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + H, H); c.stroke(); } };
const stripeDraw = (a, b, n = 6, vert = true) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; for (let i = 0; i < n; i++) vert ? c.fillRect(i * W / n, 0, W / n * 0.45, H) : c.fillRect(0, i * H / n, W, H / n * 0.45); };
// grey quilted moving blankets (diamond stitching, puffy cells)
const quiltDraw = (base, seam) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); const n = 4, s = W / n;
  for (let i = -1; i <= n; i++) for (let j = -1; j <= n; j++) { const x = i * s + (j % 2 ? s / 2 : 0), y = j * s * 0.5; const g = c.createRadialGradient(x, y, 2, x, y, s * 0.55); g.addColorStop(0, 'rgba(255,255,255,0.13)'); g.addColorStop(1, 'rgba(0,0,0,0.12)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - s * 0.5); c.lineTo(x + s / 2, y); c.lineTo(x, y + s * 0.5); c.lineTo(x - s / 2, y); c.closePath(); c.fill(); }
  c.strokeStyle = seam; c.lineWidth = 2.5; for (let i = -n; i <= 2 * n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s + W, H); c.stroke(); c.beginPath(); c.moveTo(i * s, H); c.lineTo(i * s + W, 0); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(0, 0, W, 5); c.fillRect(0, H - 5, W, 5); };
// egg-carton foam: a grid of cups, shaded from the top
const eggDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); const n = 6, s = W / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + 0.5) * s, y = (j + 0.5) * s, cup = (i + j) % 2 === 0;
    const g = c.createRadialGradient(x, y - s * (cup ? 0.18 : -0.18), 1, x, y, s * 0.6); g.addColorStop(0, cup ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.32)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - s / 2, y - s / 2, s, s); } };
const foamDraw = (a, b) => (c, W, H) => { const n = 2, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * s, j * s, s, s);
  for (let k = 0; k < 4; k++) { const g = c.createLinearGradient(i * s, j * s + k * s / 4, i * s, j * s + (k + 1) * s / 4); g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0.22)'); c.fillStyle = g; c.fillRect(i * s, j * s + k * s / 4, s, s / 4); } } };

// ---------------------------------------------------------------- the helpers, drawn (monitors, screens, sketches)
const HC = { body: '#f7891f', body2: '#d86c10', belly: '#fbe3b6', vest: '#d6262e', btn: '#f2c230', mit: '#a6e03a', shoe: '#d6262e', sole: '#f4efe6', ball: '#5ad04a', ink: '#1a1208', mouth: '#4a0f14', tongue: '#e8606a', iris: '#3a2410' };
// the mouth: (x, y) = centre of its top edge, w = width; open 0..1; o.robot: a grille; o.sad: turned down
function mouthArt(c, x, y, w, open, o = {}) {
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = o.ink || HC.ink; c.lineWidth = o.lw ?? Math.max(1.5, w * 0.07);
  const tw = w * 0.15, th = w * 0.15;
  if (o.robot) { const h = w * (0.25 + 0.45 * open); c.fillStyle = '#20262a'; c.beginPath(); c.rect(-w / 2, 0, w, h); c.fill(); c.stroke();
    c.strokeStyle = '#8af0e8'; c.lineWidth = Math.max(1, w * 0.04); for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-w / 2 + i * w / 5, 2); c.lineTo(-w / 2 + i * w / 5, h - 2); c.stroke(); } c.restore(); return; }
  if (open < 0.08) {
    const d = o.sad ? -w * 0.16 : w * 0.24;
    c.beginPath(); c.moveTo(-w / 2, 0); c.quadraticCurveTo(0, d, w / 2, 0); c.stroke();
    if (!o.sad) { c.fillStyle = '#ffffff'; for (const s of [-1, 1]) { c.beginPath(); c.rect(s > 0 ? 1 : -tw - 1, d * 0.5 - 1, tw, th); c.fill(); c.stroke(); } }
  } else {
    const h = w * (0.14 + 0.72 * open), top = o.sad ? w * 0.08 : -w * 0.05;
    c.beginPath(); c.moveTo(-w / 2, 0); c.quadraticCurveTo(0, top, w / 2, 0); c.bezierCurveTo(w / 2, h * 0.8, w * 0.25, h, 0, h); c.bezierCurveTo(-w * 0.25, h, -w / 2, h * 0.8, -w / 2, 0); c.closePath();
    c.fillStyle = HC.mouth; c.fill(); c.save(); c.clip(); c.fillStyle = HC.tongue; c.beginPath(); c.ellipse(0, h * 0.95, w * 0.28, h * 0.32, 0, 0, 7); c.fill();
    c.fillStyle = '#ffffff'; c.lineWidth *= 0.7; for (const s of [-1, 1]) { c.beginPath(); c.rect(s > 0 ? 1 : -tw - 1, top * 0.5 - 2, tw, th + 2); c.fill(); c.stroke(); } c.restore();
    c.beginPath(); c.moveTo(-w / 2, 0); c.quadraticCurveTo(0, top, w / 2, 0); c.bezierCurveTo(w / 2, h * 0.8, w * 0.25, h, 0, h); c.bezierCurveTo(-w * 0.25, h, -w / 2, h * 0.8, -w / 2, 0); c.closePath(); c.stroke();
  }
  c.restore();
}
// a marble eye: (x, y) centre, r; look [-1..1, -1..1]; lid 0..1 (1 = shut); tilt: the lid's slant (sad +, cross -)
function eyeArt(c, x, y, r, look = [0, 0], lid = 0, tilt = 0, o = {}) {
  c.save(); c.lineWidth = o.lw ?? Math.max(1.5, r * 0.16); c.strokeStyle = o.ink || HC.ink;
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#ffffff'; c.fill();
  if (!o.x) { c.fillStyle = o.iris || HC.iris; c.beginPath(); c.arc(x + look[0] * r * 0.38, y + look[1] * r * 0.38, r * (o.pr ?? 0.46), 0, 7); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(x + look[0] * r * 0.42, y + look[1] * r * 0.42, r * (o.pr ?? 0.46) * 0.55, 0, 7); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + look[0] * r * 0.38 - r * 0.15, y + look[1] * r * 0.38 - r * 0.17, r * 0.13, 0, 7); c.fill(); }
  else { c.lineWidth *= 1.2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x - r * 0.45, y - s * r * 0.45); c.lineTo(x + r * 0.45, y + s * r * 0.45); c.stroke(); } c.lineWidth /= 1.2; }
  if (lid > 0.02) { c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.translate(x, y); c.rotate(tilt); c.fillStyle = o.skin || HC.body; c.fillRect(-r * 1.6, -r * 1.6, r * 3.2, r * 0.6 + lid * 2 * r); c.lineWidth *= 1.5;
    c.beginPath(); c.moveTo(-r * 1.6, -r + lid * 2 * r); c.lineTo(r * 1.6, -r + lid * 2 * r); c.stroke(); c.restore(); }
  c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  c.restore();
}
// one helper: (x, y) = the ground between its feet, s = its full height (px). o: h, w (build), sq (+squash / -stretch), rot,
// mouth 0..1, look, lid, tilt, arms: 'down'|'up'|'mouth'|'wave'|'belly'|'point'|'cheer'|'grab'|'wide', ant: 1|2|3 (curl),
// antA (sway rad), step (walk phase), ink (one colour: a sketch), flat (pressed on the glass), spark, robot, sad
function henchArt(c, x, y, s, o = {}) {
  const ink = o.ink || HC.ink, sk = !!o.sketch, LW = Math.max(1.4, s * 0.022);
  const hk = o.h ?? 1, wk = o.w ?? 1, sq = o.sq ?? 0;
  const H = s * 0.84 * hk * (1 - 0.28 * sq), Wd = s * 0.66 * wk * (1 + 0.32 * sq), legH = s * 0.08, y0 = -legH;
  const fill = (col) => { if (!sk) { c.fillStyle = col; c.fill(); } };
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = LW;
  // legs and trainers
  for (const sd of [-1, 1]) { const ph = o.step != null ? Math.sin(o.step + (sd > 0 ? PI : 0)) : 0, lx = sd * Wd * 0.2, lift = Math.max(0, ph) * s * 0.035;
    c.beginPath(); c.moveTo(lx, y0 + 2); c.lineTo(lx + ph * s * 0.02, -s * 0.03 - lift); c.lineWidth = s * 0.07 + LW * 2; c.stroke(); if (!sk) { c.lineWidth = s * 0.07; c.strokeStyle = HC.body2; c.stroke(); c.strokeStyle = ink; } c.lineWidth = LW;
    c.beginPath(); c.roundRect(lx + ph * s * 0.02 - Wd * 0.14 + sd * Wd * 0.02, -s * 0.06 - lift, Wd * 0.28, s * 0.06, s * 0.025); fill(HC.shoe); c.stroke();
    if (!sk) { c.fillStyle = HC.sole; c.fillRect(lx + ph * s * 0.02 - Wd * 0.13 + sd * Wd * 0.02, -s * 0.018 - lift, Wd * 0.26, s * 0.012); } }
  // the gumdrop body
  const body = () => { c.beginPath(); c.moveTo(-Wd * 0.46, y0); c.quadraticCurveTo(-Wd * 0.52, y0 - H * 0.08, -Wd * 0.5, y0 - H * 0.3); c.bezierCurveTo(-Wd * 0.49, y0 - H * 0.78, -Wd * 0.3, y0 - H, 0, y0 - H);
    c.bezierCurveTo(Wd * 0.3, y0 - H, Wd * 0.49, y0 - H * 0.78, Wd * 0.5, y0 - H * 0.3); c.quadraticCurveTo(Wd * 0.52, y0 - H * 0.08, Wd * 0.46, y0); c.closePath(); };
  // arms behind (raised ones are drawn after the body)
  const sh = [[-Wd * 0.47, y0 - H * 0.36], [Wd * 0.47, y0 - H * 0.36]];
  const armTo = { down: [[-0.62, -0.12], [0.62, -0.12]], up: [[-0.7, -0.95], [0.7, -0.95]], cheer: [[-0.75, -0.85], [0.75, -0.85]], wave: [[-0.62, -0.12], [0.72, -0.92]],
    mouth: [[-0.08, -0.5], [0.08, -0.5]], belly: [[-0.22, -0.22], [0.22, -0.22]], point: [[-0.62, -0.12], [0.95, -0.5]], grab: [[-0.85, -0.55], [0.85, -0.55]], wide: [[-0.95, -0.45], [0.95, -0.45]],
    body: [[-0.3, -0.12], [0.3, -0.12]], head: [[-0.62, -0.9], [0.62, -0.9]], shake: [[-0.62, -0.12], [0.9, -0.35]] }[o.arms || 'down'];
  const arm = (i, front) => { const [hx, hy] = armTo[i]; const S = sh[i], E = [hx * Wd + (o.armWob || 0) * Math.sin(i * 3) * s * 0.03, y0 - H * 0.36 + (hy + 0.36) * H * 0.9];
    const inFront = ['mouth', 'belly', 'body'].includes(o.arms || 'down') || (o.arms === 'shake' && i === 1);
    if (inFront !== front) return;
    c.beginPath(); c.moveTo(S[0], S[1]); c.quadraticCurveTo((S[0] + E[0]) / 2 + (i ? 1 : -1) * s * 0.05, (S[1] + E[1]) / 2 + s * 0.02, E[0], E[1]); c.lineWidth = s * 0.075 + LW * 2; c.stroke();
    if (!sk) { c.lineWidth = s * 0.075; c.strokeStyle = HC.body; c.stroke(); c.strokeStyle = ink; } c.lineWidth = LW;
    c.beginPath(); c.ellipse(E[0], E[1], s * 0.065, s * 0.075, 0, 0, 7); fill(HC.mit); c.stroke();
    c.beginPath(); c.ellipse(E[0] + (i ? -1 : 1) * s * 0.045, E[1] - s * 0.03, s * 0.028, s * 0.034, 0, 0, 7); fill(HC.mit); c.stroke(); };
  arm(0, false); arm(1, false);
  body(); fill(HC.body); c.stroke();
  if (!sk) { c.save(); body(); c.clip(); c.fillStyle = HC.belly; c.beginPath(); c.ellipse(0, y0 - H * 0.12, Wd * 0.3, H * 0.2, 0, 0, 7); c.fill();
    // the short red waistcoat (open at the front), two gold buttons
    c.fillStyle = HC.vest; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * Wd * 0.6, y0 - H * 0.42); c.lineTo(sd * Wd * 0.13, y0 - H * 0.42); c.quadraticCurveTo(sd * Wd * 0.06, y0 - H * 0.25, sd * Wd * 0.2, y0 - H * 0.12); c.lineTo(sd * Wd * 0.6, y0 - H * 0.12); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = HC.btn; for (const sd of [-1, 1]) for (const k of [0.3, 0.2]) { c.beginPath(); c.arc(sd * Wd * 0.17, y0 - H * k, s * 0.018, 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.beginPath(); c.ellipse(Wd * 0.3, y0 - H * 0.5, Wd * 0.25, H * 0.5, 0, 0, 7); c.fill(); c.restore(); body(); c.stroke(); }
  else { c.beginPath(); c.moveTo(-Wd * 0.45, y0 - H * 0.42); c.lineTo(-Wd * 0.12, y0 - H * 0.42); c.moveTo(Wd * 0.12, y0 - H * 0.42); c.lineTo(Wd * 0.45, y0 - H * 0.42); c.stroke(); }
  // jug ears
  for (const sd of [-1, 1]) { c.beginPath(); c.ellipse(sd * Wd * 0.5, y0 - H * 0.62, s * 0.05, s * 0.065, sd * 0.3, sd > 0 ? -PI / 2 : PI / 2, sd > 0 ? PI / 2 : PI * 1.5); fill(HC.body); c.stroke(); }
  // the spring aerial and its green ball
  const nA = o.ant ?? 1;
  for (let k = 0; k < (nA === 2 ? 2 : 1); k++) { const ax = nA === 2 ? (k ? 1 : -1) * Wd * 0.12 : 0, a = (o.antA || 0) + (nA === 2 ? (k ? 0.25 : -0.25) : 0), L = s * 0.2;
    c.save(); c.translate(ax, y0 - H + s * 0.01); c.rotate(a); c.beginPath(); c.moveTo(0, 0);
    if (nA === 3) { for (let i = 1; i <= 24; i++) { const u = i / 24; c.lineTo(Math.sin(u * PI * 4) * s * 0.035 * (1 - u * 0.5), -u * L); } }
    else { for (let i = 1; i <= 12; i++) c.lineTo((i % 2 ? 1 : -1) * s * 0.025, -i / 12 * L); }
    c.lineWidth = LW * 0.9; c.stroke(); c.beginPath(); c.arc(0, -L - s * 0.03, s * 0.038, 0, 7); fill(o.spark ? '#ffffff' : HC.ball); c.lineWidth = LW; c.stroke();
    if (o.spark) { c.strokeStyle = '#ffe040'; c.lineWidth = LW * 1.2; for (let i = 0; i < 6; i++) { const an = i / 6 * PI * 2 + o.spark * 9; c.beginPath(); c.moveTo(Math.cos(an) * s * 0.06, -L - s * 0.03 + Math.sin(an) * s * 0.06); c.lineTo(Math.cos(an) * s * 0.12, -L - s * 0.03 + Math.sin(an) * s * 0.12); c.stroke(); } }
    c.restore(); }
  // the two marble eyes, the mouth
  const er = Wd * 0.17 * (o.big ?? 1), ey = y0 - H * 0.68, look = o.look || [0, 0];
  for (const sd of [-1, 1]) eyeArt(c, sd * Wd * 0.19, ey, er, look, o.lid ?? 0.18, (o.tilt || 0) * sd, { lw: LW, skin: sk ? '#f2ecdc' : HC.body, ink, x: o.xeyes });
  mouthArt(c, 0, y0 - H * 0.47, Wd * 0.5 * (o.mw ?? 1), o.mouth ?? 0, { lw: LW, robot: o.robot, sad: o.sad, ink });
  arm(0, true); arm(1, true);
  c.restore();
}
// the villain, drawn: short, pot-bellied, olive skin, a black quiff, thin moustache, a maroon high-collared cape, white
// gloves, riding boots. (x, y) = the ground, s = height. o: mood 'patient'|'happy'|'cross', arms 'hips'|'down'|'up'
function villainArt(c, x, y, s, o = {}) {
  const LW = Math.max(1.5, s * 0.02), ink = HC.ink;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = LW;
  const fillS = (col) => { c.fillStyle = col; c.fill(); c.stroke(); };
  // the cape behind
  c.beginPath(); c.moveTo(-s * 0.2, -s * 0.66); c.quadraticCurveTo(-s * 0.36, -s * 0.3, -s * 0.32, -s * 0.06); c.lineTo(s * 0.32, -s * 0.06); c.quadraticCurveTo(s * 0.36, -s * 0.3, s * 0.2, -s * 0.66); c.closePath(); fillS('#7a1e2e');
  // boots, legs
  for (const sd of [-1, 1]) { c.beginPath(); c.roundRect(sd * s * 0.1 - s * 0.06, -s * 0.24, s * 0.12, s * 0.22, s * 0.03); fillS('#1a1416'); c.beginPath(); c.roundRect(sd * s * 0.1 - s * 0.05 + sd * s * 0.02, -s * 0.04, s * 0.13, s * 0.045, s * 0.02); fillS('#1a1416'); }
  // the belly (dark green suit), gloves
  c.beginPath(); c.ellipse(0, -s * 0.38, s * 0.22, s * 0.2, 0, 0, 7); fillS('#3a4436'); c.beginPath(); c.moveTo(0, -s * 0.56); c.lineTo(0, -s * 0.2); c.stroke();
  const arms = o.arms || 'hips';
  for (const sd of [-1, 1]) { const E = arms === 'up' ? [sd * s * 0.3, -s * 0.78] : arms === 'down' ? [sd * s * 0.27, -s * 0.28] : [sd * s * 0.2, -s * 0.36];
    c.beginPath(); c.moveTo(sd * s * 0.17, -s * 0.52); c.quadraticCurveTo(sd * s * 0.32, -s * 0.48, E[0], E[1]); c.lineWidth = s * 0.07 + LW * 2; c.stroke(); c.lineWidth = s * 0.07; c.strokeStyle = '#3a4436'; c.stroke(); c.strokeStyle = ink; c.lineWidth = LW;
    c.beginPath(); c.arc(E[0], E[1], s * 0.045, 0, 7); fillS('#f4f2ea'); }
  // the high collar of the cape (two points either side of the head)
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * s * 0.05, -s * 0.58); c.lineTo(sd * s * 0.24, -s * 0.84); c.lineTo(sd * s * 0.18, -s * 0.56); c.closePath(); fillS('#9a2a3a'); }
  // head, the quiff, moustache, face
  const hy = -s * 0.72, hr = s * 0.14;
  c.beginPath(); c.arc(0, hy, hr, 0, 7); fillS('#c4a57a');
  c.beginPath(); c.moveTo(-hr * 0.95, hy - hr * 0.25); c.quadraticCurveTo(-hr * 1.1, hy - hr * 1.3, hr * 0.2, hy - hr * 1.5); c.quadraticCurveTo(hr * 1.45, hy - hr * 1.55, hr * 1.25, hy - hr * 0.95); c.quadraticCurveTo(hr * 0.8, hy - hr * 1.05, hr * 0.95, hy - hr * 0.3); c.quadraticCurveTo(0, hy - hr * 0.75, -hr * 0.95, hy - hr * 0.25); c.closePath(); fillS('#141216');
  const mood = o.mood || 'patient';
  for (const sd of [-1, 1]) { c.beginPath(); c.arc(sd * hr * 0.38, hy - hr * 0.08, hr * 0.13, 0, 7); c.fillStyle = ink; c.fill();
    if (mood === 'patient') { c.fillStyle = '#c4a57a'; c.fillRect(sd * hr * 0.38 - hr * 0.16, hy - hr * 0.26, hr * 0.32, hr * 0.16); c.beginPath(); c.moveTo(sd * hr * 0.38 - hr * 0.16, hy - hr * 0.1); c.lineTo(sd * hr * 0.38 + hr * 0.16, hy - hr * 0.1); c.stroke(); }
    c.beginPath(); c.moveTo(sd * hr * 0.6, hy - hr * (mood === 'cross' ? 0.42 : 0.36)); c.lineTo(sd * hr * 0.16, hy - hr * (mood === 'cross' ? 0.28 : 0.4)); c.lineWidth = LW * 1.6; c.stroke(); c.lineWidth = LW; }
  c.beginPath(); c.moveTo(-hr * 0.45, hy + hr * 0.25); c.quadraticCurveTo(0, hy + hr * 0.12, hr * 0.45, hy + hr * 0.25); c.lineWidth = LW * 1.8; c.stroke(); c.lineWidth = LW;
  if (mood === 'happy') { c.beginPath(); c.moveTo(-hr * 0.3, hy + hr * 0.45); c.quadraticCurveTo(0, hy + hr * 0.75, hr * 0.3, hy + hr * 0.45); c.closePath(); fillS('#5a1818'); }
  else { c.beginPath(); c.moveTo(-hr * 0.25, hy + hr * 0.52); c.lineTo(hr * 0.25, hy + hr * (mood === 'cross' ? 0.58 : 0.52)); c.stroke(); }
  c.restore();
}
// a discarded orc, in charcoal on paper: (x, y) the ground, s height, k: the stride phase, mace: raised 0..1
function orcArt(c, x, y, s, o = {}) {
  const ink = o.ink || 'rgba(40,40,44,0.92)', LW = Math.max(1.5, s * 0.016);
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = LW; c.fillStyle = o.wash || 'rgba(90,100,90,0.35)';
  const k = o.k || 0;
  for (const sd of [-1, 1]) { const st = Math.sin(k + (sd > 0 ? PI : 0)) * s * 0.06; c.beginPath(); c.moveTo(sd * s * 0.1, -s * 0.36); c.quadraticCurveTo(sd * s * 0.16 + st, -s * 0.18, sd * s * 0.12 + st, 0); c.lineWidth = s * 0.11; c.strokeStyle = o.wash || 'rgba(90,100,90,0.35)'; c.stroke(); c.lineWidth = LW; c.strokeStyle = ink; c.stroke(); }
  // the loincloth, the torso (a wardrobe of shoulders), the tiny head with its rock brow, the underbite and tusks
  c.beginPath(); c.moveTo(-s * 0.16, -s * 0.4); c.lineTo(s * 0.16, -s * 0.4); c.lineTo(s * 0.1, -s * 0.26); c.lineTo(-s * 0.12, -s * 0.27); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-s * 0.15, -s * 0.4); c.quadraticCurveTo(-s * 0.36, -s * 0.62, -s * 0.34, -s * 0.78); c.quadraticCurveTo(0, -s * 0.86, s * 0.34, -s * 0.78); c.quadraticCurveTo(s * 0.36, -s * 0.62, s * 0.15, -s * 0.4); c.closePath(); c.fill(); c.stroke();
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-s * 0.22 + i * s * 0.05, -s * 0.72); c.lineTo(-s * 0.28 + i * s * 0.05, -s * 0.5); c.lineWidth = LW * 0.5; c.stroke(); } c.lineWidth = LW;
  c.beginPath(); c.arc(0, -s * 0.86, s * 0.07, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-s * 0.08, -s * 0.89); c.lineTo(s * 0.08, -s * 0.89); c.lineWidth = LW * 2.2; c.stroke(); c.lineWidth = LW;
  c.beginPath(); c.moveTo(-s * 0.05, -s * 0.81); c.lineTo(s * 0.05, -s * 0.81); c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * s * 0.03, -s * 0.81); c.lineTo(sd * s * 0.035, -s * 0.85); c.stroke(); }
  // arms: one swings, one holds the spiked mace up
  c.beginPath(); c.moveTo(-s * 0.32, -s * 0.74); c.quadraticCurveTo(-s * 0.45, -s * 0.55, -s * 0.38, -s * 0.38); c.lineWidth = s * 0.09; c.strokeStyle = o.wash || 'rgba(90,100,90,0.35)'; c.stroke(); c.lineWidth = LW; c.strokeStyle = ink; c.stroke();
  c.beginPath(); c.arc(-s * 0.38, -s * 0.35, s * 0.06, 0, 7); c.fill(); c.stroke();
  const m = o.mace ?? 1, ex = s * 0.42, ey = -s * (0.6 + 0.25 * m);
  c.beginPath(); c.moveTo(s * 0.32, -s * 0.74); c.quadraticCurveTo(s * 0.46, -s * 0.7, ex, ey); c.lineWidth = s * 0.09; c.strokeStyle = o.wash || 'rgba(90,100,90,0.35)'; c.stroke(); c.lineWidth = LW; c.strokeStyle = ink; c.stroke();
  c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - s * 0.08, ey - s * 0.3); c.lineWidth = LW * 2; c.stroke(); c.lineWidth = LW;
  c.beginPath(); c.arc(ex - s * 0.09, ey - s * 0.34, s * 0.06, 0, 7); c.fill(); c.stroke();
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; c.beginPath(); c.moveTo(ex - s * 0.09 + Math.cos(a) * s * 0.06, ey - s * 0.34 + Math.sin(a) * s * 0.06); c.lineTo(ex - s * 0.09 + Math.cos(a) * s * 0.1, ey - s * 0.34 + Math.sin(a) * s * 0.1); c.stroke(); }
  c.restore();
}
// the animation software's window (2009): grey chrome, the viewport, the timeline with its playhead; returns the viewport
// rectangle [x, y, w, h]; o.sky / o.floor colours, o.t playhead time, o.rec (a red dot)
function appFrame(c, W, H, o = {}) {
  c.fillStyle = '#2a2c32'; c.fillRect(0, 0, W, H);
  const vx = W * 0.02, vy = H * 0.07, vw = W * 0.96, vh = H * 0.74;
  const g = c.createLinearGradient(0, vy, 0, vy + vh); g.addColorStop(0, o.sky || '#9fd6ee'); g.addColorStop(0.62, o.sky2 || '#d8f0f6'); g.addColorStop(0.62, o.floor || '#e8d2a6'); g.addColorStop(1, o.floor2 || '#d0b484');
  c.fillStyle = g; c.fillRect(vx, vy, vw, vh);
  // a simple layout set (pipes, a crate) so the animatic reads as a scene
  if (o.set !== false) { c.fillStyle = 'rgba(120,150,170,0.55)'; c.fillRect(vx + vw * 0.06, vy + vh * 0.12, vw * 0.04, vh * 0.5); c.fillRect(vx + vw * 0.06, vy + vh * 0.12, vw * 0.3, vh * 0.04);
    c.fillStyle = 'rgba(200,150,90,0.6)'; c.fillRect(vx + vw * 0.8, vy + vh * 0.42, vw * 0.14, vh * 0.2); c.strokeStyle = 'rgba(90,60,30,0.6)'; c.lineWidth = 2; c.strokeRect(vx + vw * 0.8, vy + vh * 0.42, vw * 0.14, vh * 0.2); }
  c.fillStyle = '#3a3d45'; c.fillRect(0, 0, W, H * 0.055); c.fillStyle = '#c8ccd6'; c.font = `700 ${H * 0.032}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(o.title || 'escena_042_v12', W * 0.02, H * 0.028);
  if (o.rec) { c.fillStyle = (o.t || 0) % 1 < 0.6 ? '#ff3020' : '#6a1a14'; c.beginPath(); c.arc(W * 0.95, H * 0.028, H * 0.016, 0, 7); c.fill(); }
  c.fillStyle = '#1e2026'; c.fillRect(0, H * 0.83, W, H * 0.17);
  for (let i = 0; i < 40; i++) { c.fillStyle = i % 5 ? '#3a3d45' : '#5a5e68'; c.fillRect(W * 0.02 + i * W * 0.024, H * 0.86, 2, i % 5 ? H * 0.025 : H * 0.04); }
  c.fillStyle = '#4a7ac8'; c.fillRect(W * 0.02, H * 0.92, W * 0.96, H * 0.035); c.fillStyle = '#e8a03a'; for (let i = 0; i < 9; i++) c.fillRect(W * 0.04 + i * W * 0.105, H * 0.925, W * 0.06, H * 0.025);
  const ph = W * 0.02 + ((((o.t || 0) * 0.13) % 1) * W * 0.96); c.fillStyle = '#ff4a3a'; c.fillRect(ph, H * 0.84, 3, H * 0.15);
  return [vx, vy, vw, vh];
}

// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(256, 256, (c) => { const W = 128, H = 128; c.scale(2, 2);
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); };
    const soft = (r, a) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    const say = (s, col = '#111', size = 36, bg = '#ffffff', flip = false) => { c.save(); if (flip) { c.translate(W, 0); c.scale(-1, 1); } c.fillStyle = bg; c.beginPath(); c.ellipse(64, 60, 60, 38, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(40, 92); c.lineTo(30, 118); c.lineTo(62, 98); c.fill(); c.restore(); c.font = `900 ${size}px ${CH}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 64, 62); };
    const word = (s, col, size, bcol) => { burst(9, 34, 60, bcol); c.font = `900 ${size}px ${CH}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = col === '#111' ? '#ffffff' : '#111'; c.lineWidth = 6; c.strokeText(s, 64, 66); c.fillText(s, 64, 66); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'q') txt('?', '#ffffff');
    else if (kind === 'glow') soft(64, 0.95);
    else if (kind === 'spark') { c.fillStyle = '#fffbe0'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 9 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'dust') { for (let i = 0; i < 7; i++) { const x = 30 + hash(i, 4) * 68, y = 36 + hash(i, 5) * 56, r = 20 + hash(i, 6) * 18, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(226,214,190,0.6)'); g.addColorStop(1, 'rgba(226,214,190,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'steam') { for (let i = 0; i < 5; i++) { const x = 44 + hash(i, 4) * 40, y = 30 + i * 16, r = 14 + i * 3, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'rain') { const g = c.createLinearGradient(64, 0, 64, H); g.addColorStop(0, 'rgba(210,225,255,0)'); g.addColorStop(1, 'rgba(210,225,255,0.9)'); c.fillStyle = g; c.fillRect(61, 0, 6, H); }
    else if (kind === 'note') txt('♪', '#ffd43b', 96);
    else if (kind === 'note2') txt('♫', '#8af0e8', 96);
    else if (kind === 'gib') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(64, 60, 60, 40, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(86, 90); c.lineTo(104, 118); c.lineTo(70, 96); c.fill(); c.font = `900 30px ${CH}`; c.fillStyle = '#e8501a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('¡BLA-BU!', 64, 62); }
    else if (kind === 'gib2') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(64, 60, 60, 40, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(42, 90); c.lineTo(24, 118); c.lineTo(58, 96); c.fill(); c.font = `900 30px ${CH}`; c.fillStyle = '#e8501a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('¡PAPUÍ!', 64, 62); }
    else if (kind === 'clonk') word('¡CLONC!', '#111', 24, '#ffffff');
    else if (kind === 'plof') word('¡PLOF!', '#111', 30, '#ffd43b');
    else if (kind === 'plaf') word('¡PLAF!', '#ffffff', 28, '#e8501a');
    else if (kind === 'clic') word('CLIC', '#111', 32, '#ffffff');
    else if (kind === 'achis') word('¡ACHÍS!', '#111', 24, '#ffffff');
    else if (kind === 'bzz') word('BZZT', '#111', 30, '#8af0e8');
    else if (kind === 'oooh') say('¡OOOH!', '#111', 30, '#fff4c0');
    else if (kind === 'oooh2') say('¡OOOH!', '#111', 30, '#fff4c0', true);
    else if (kind === 'ja') say('¡JA!', '#111', 40, '#ffd43b');
    else if (kind === 'jaR') say('¡JA!', '#111', 40, '#ffd43b', true);
    else if (kind === 'bello') say('¡BELLO!', '#e8501a', 28, '#ffffff');
    else if (kind === 'belloR') say('¡BELLO!', '#e8501a', 28, '#ffffff', true);
    else if (kind === 'hola') say('¿HOLA?', '#1a5ab8', 30, '#ffffff');
    else if (kind === 'yuju') word('¡YUJU!', '#111', 26, '#8af0e8');
    else if (kind === 'confA' || kind === 'confB' || kind === 'confC' || kind === 'confD') { c.fillStyle = { confA: '#ffd43b', confB: '#e8323a', confC: '#3ab0e8', confD: '#f7891f' }[kind]; c.lineWidth = 6; c.beginPath(); c.roundRect(40, 22, 48, 84, 10); c.fill(); c.stroke(); }
    else if (kind === 'heart') { c.fillStyle = '#ff5a7a'; c.beginPath(); c.moveTo(64, 104); c.bezierCurveTo(10, 66, 30, 20, 64, 44); c.bezierCurveTo(98, 20, 118, 66, 64, 104); c.fill(); c.stroke(); }
    else if (kind === 'tick') word('TIC', '#111', 34, '#ffffff');
    else if (kind === 'web') { c.strokeStyle = 'rgba(240,240,240,0.85)'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const a = i / 7 * PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 128, Math.sin(a) * 128); c.stroke(); }
      for (let r = 20; r < 128; r += 18) { c.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; c.lineTo(Math.cos(a) * r * (0.9 + 0.1 * Math.sin(i * 3)), Math.sin(a) * r); } c.stroke(); } }
  });
}

// ---------------------------------------------------------------- palettes (generic toons, no likeness)
const dress = (top, top2, o = {}) => { const { style, hat, trim, skirt, flare, ...rest } = o;
  return { skin: o.skin || '#f0d2b4', top, top2, glove: o.glove || o.skin || '#f0d2b4', boot: o.boot || '#2a2420', outfit: o.outfit || 'plain', button: o.button || '#efe8dc',
    blush: o.blush || 'rgba(0,0,0,0)', hatStyle: style || null, hat, hatTrim: trim, skirt, skirtLen: skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: flare, ...rest }; };
const PAL = {
  // you, the director (2009; 2026 greyer, a mustard jumper)
  dir: dress('#1f5e3c', '#174a2e', { skin: '#f2d2b0', boot: '#e8e4dc', blush: 'rgba(226,120,100,0.4)' }),
  // the studio boss: short and broad, bald, a short dark-grey beard, round red glasses, a brown cardigan over a white polo
  boss: dress('#f4f2ec', '#dcd8d0', { skin: '#e8c4a0', boot: '#4a3a2a', shortBeard: '#4a4646', glasses: '#d8282a', blush: 'rgba(220,120,100,0.35)' }),
  // the sound expert: burly, a blond ponytail, a goatee, a vest with many pockets, green-tinted glasses
  exp: dress('#3a3c46', '#2e3038', { skin: '#f0cfae', boot: '#2a2420', glasses: '#2f8a56', blush: 'rgba(220,120,100,0.3)' }),
  // the sculptors and animators of the Paris studio
  an1: dress('#ece6d8', '#d8d0c0', { outfit: 'shirt', skin: '#e8c4a0', boot: '#3a3a42', mop: '#5a3a22', button: '#e8e0d0' }),
  an2: dress('#3a6aa8', '#2e5690', { skin: '#c88a60', boot: '#e8e8e8', style: 'beanie', hat: '#c8322a', trim: '#a8262a' }),
  an3: dress('#8a5aa8', '#6e4890', { skin: '#f4d8c0', boot: '#2a2a2a', bob: '#2a1a14' }),
  an4: dress('#d8b04a', '#b8902a', { skin: '#9a6844', boot: '#3a2a20', mop: '#1a1410' }),
  walk: dress('#c84a3a', '#a83a2a', { skin: '#f0d2b4', boot: '#2a2420', mop: '#7a4a22' }),
  // the premiere (2010): a band, families
  tuba: dress('#c8322a', '#a8262a', { outfit: 'uniform', skin: '#e8c4a0', boot: '#1a1a1a', style: 'helmet', hat: '#f4f0e4', trim: '#d8b04a' }),
  drum: dress('#2a4a8a', '#1e3a70', { outfit: 'uniform', skin: '#c88a60', boot: '#1a1a1a', style: 'helmet', hat: '#f4f0e4', trim: '#d8b04a' }),
  p1: dress('#4a7a3a', '#3a622e', { outfit: 'shirt', skin: '#e8c4a0', boot: '#3a3a42', style: 'cap', hat: '#c8322a', trim: '#a8262a' }),
  p2: dress('#e85a8a', '#c84a72', { skin: '#f4d8c0', boot: '#f0f0f0', bob: '#c88a3a' }),
  p3: dress('#3ab0b8', '#2a9098', { skin: '#8a5634', boot: '#e8e8e8', mop: '#1a1410' }),
  k1: dress('#f4c430', '#d8a820', { skin: '#f6dcc4', boot: '#3a6ab0', mop: '#8a5a2a', blush: 'rgba(240,130,120,0.5)' }),
  k2: dress('#7a4ab8', '#5e3896', { skin: '#c88a60', boot: '#f4f4f4', bob: '#1e1410', blush: 'rgba(240,130,120,0.5)' }),
  k3: dress('#3a8ae8', '#2a70c8', { skin: '#f0d2b4', boot: '#e8323a', mop: '#e8c070', blush: 'rgba(240,130,120,0.5)' }),
  // the villain maquette (clay): olive skin, dark-green suit, black riding boots, white gloves, a thin moustache
  vil: dress('#3a4436', '#2e3a2c', { skin: '#c4a57a', glove: '#f4f2ea', boot: '#1a1416', mustache: '#141216' }),
};

// ---------------------------------------------------------------- cards (the channel's lettering)
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc.r { align-items: flex-end; transform-origin: 100% 50%; }
.sc.loc.c { align-items: center; transform-origin: 50% 50%; }
.sc.loc i { font-style: normal; background: #ffb43a; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.sm { font-size: 42px; padding: 10px 22px 6px; border-width: 6px; }
.sc.loc i.xsm { font-size: 34px; padding: 9px 20px 5px; border-width: 6px; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.loc b.xs { font-size: 96px; -webkit-text-stroke-width: 17px; }
.sc.loc b.xxs { font-size: 80px; -webkit-text-stroke-width: 15px; }
.sc.loc b.x3 { font-size: 68px; -webkit-text-stroke-width: 13px; letter-spacing: -1px; }
.sc.loc b em { font-style: normal; color: #ffd43b; }
.sc.loc u { text-decoration: none; display: inline-block; background: #111; color: #ffb43a; border-radius: 16px; padding: 9px 20px 7px; font: 800 36px/1 'Inter Display'; transform: rotate(-2deg); box-shadow: 0 7px 0 rgba(0,0,0,.3); }
.sc.title { text-align: center; }
.sc.title .tt { font: 900 104px/0.95 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 19px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 11px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.title .yr { display: inline-block; background: #e8501a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); margin-top: 10px; }
.sc.quote { text-align: center; }
.sc.quote .q { display: inline-block; text-align: center; background: #fffaf0; border: 8px solid #111; border-radius: 34px; padding: 22px 34px 18px; box-shadow: 0 12px 0 rgba(0,0,0,.3); font: 900 64px/1.04 'Inter Display'; color: #111; letter-spacing: -1px; }
.sc.quote .q em { font-style: normal; color: #e8501a; }
.sc.quote .by { display: inline-block; margin-top: 14px; background: #111; color: #ffb43a; border-radius: 18px; padding: 10px 22px 8px; font: 800 34px/1.1 'Inter Display'; transform: rotate(-2deg); }
.sc.chip { text-align: center; }
.sc.chip .c { display: inline-block; background: #3ab0b8; color: #fff; border: 8px solid #111; border-radius: 30px; padding: 12px 32px 8px; font: 900 54px/1 'Inter Display'; letter-spacing: -1px; box-shadow: 0 10px 0 rgba(0,0,0,.35); -webkit-text-stroke: 3px #111; paint-order: stroke fill; white-space: nowrap; }
.sc.chip .c.red { background: #e8323a; }
.sc.chip .c.ink { background: #1e2a4a; color: #ffd43b; }
.sc.chip .c.grn { background: #2fae5a; }
.sc.chip .c.org { background: #f7891f; }
.sc.chip .c.big { font-size: 84px; padding: 14px 40px 10px; }
.sc.chip .c small { display: block; font: 800 34px/1.1 'Inter Display'; -webkit-text-stroke: 0; margin-top: 6px; color: #ffe9b0; }
.sc.stamp { text-align: center; }
.sc.stamp .s { display: inline-block; background: rgba(255,250,240,0.93); color: #d8202a; border: 9px solid #d8202a; border-radius: 16px; padding: 12px 28px 6px; font: 900 70px/1 'Inter Display'; letter-spacing: 4px; box-shadow: 0 8px 0 rgba(0,0,0,.25); white-space: nowrap; }
.sc.stamp .s.sm { font-size: 50px; border-width: 7px; }
.sc.stamp .s small { display: block; font: 800 30px/1.2 'Inter Display'; letter-spacing: 1px; color: #7a1a1a; margin-top: 4px; }
.mn-tag { position: absolute; display: inline-block; font-style: normal; background: #ffb43a; color: #111; border: 6px solid #111; border-radius: 22px; padding: 10px 22px 6px; font: 900 38px/1 'Inter Display'; box-shadow: 0 8px 0 rgba(0,0,0,.3); white-space: nowrap; transform: translate(-50%, -100%); font-family: 'Inter Display', Inter, sans-serif; }
.mn-tag em { font-style: normal; color: #c8323a; }
.mn-tag.g { background: #8af0e8; }
.mn-lang { display: inline-block; margin: 0 8px; background: #fffaf0; color: #111; border: 7px solid #111; border-radius: 20px; padding: 10px 22px 6px; font: 900 46px/1 'Inter Display'; box-shadow: 0 8px 0 rgba(0,0,0,.3); }
.mn-lang.y { background: #ffd43b; } .mn-lang.b { background: #8ad0ff; } .mn-lang.p { background: #ffb0c8; } .mn-lang.g { background: #a6e03a; }
#mn-stamp { position: absolute; transform: rotate(-8deg); background: rgba(255,250,240,0.93); color: #d8202a; border: 9px solid #d8202a; border-radius: 16px; padding: 12px 28px 6px; font: 900 70px/1 'Inter Display', Inter, sans-serif; letter-spacing: 4px; box-shadow: 0 8px 0 rgba(0,0,0,.25); white-space: nowrap; }
`;
const CARDS = {
  // on screen from the very first frame (motor 3 takes it away at 1.2 s)
  title: { html: `<div class="tt">GRU, MI VILLANO<br>FAVORITO</div><div class="yr">2010</div>`, cls: 'title', style: 'left:0; top:64px; width:1080px', anim: 'pop', hold: true, dur: 3.3 },
  name: { html: `<i class="xsm">LA VOZ DE LOS MINIONS · CODIRECTOR</i><b class="xs">PIERRE COFFIN</b><u>PARÍS · 2009</u>`, cls: 'loc', style: 'left:44px; top:120px', anim: 'slide', dur: 1.95 },
  pitch: { html: `<div class="c org big">+6 SEMITONOS ▲</div>`, cls: 'chip', style: 'left:0; top:170px; width:1080px', anim: 'drop', rot: -3, hold: true, dur: 3.9 },
  temp: { html: `<div class="s">VOZ PROVISIONAL</div>`, cls: 'stamp', style: 'left:0; top:170px; width:1080px', anim: 'slam', rot: -8, hold: true, dur: 1.05, delay: 0.2 },
  orcs: { html: `<div class="s sm">PRIMER DISEÑO · DESCARTADO</div><br><div style="display:inline-block;margin-top:16px;background:#111;color:#ffb43a;border-radius:16px;padding:9px 20px 7px;font:800 34px/1 'Inter Display';transform:rotate(-2deg)">LO CUENTA COFFIN, 2013</div>`, cls: 'stamp', style: 'left:0; top:150px; width:1080px', anim: 'slam', rot: -6, delay: 0.25 },
  villain: { html: `<div class="c ink">EL VILLANO · <span style="color:#fff">GRU</span></div>`, cls: 'chip', style: 'left:0; top:200px; width:1080px', anim: 'pop', delay: 0.15 },
  robot: { html: `<i class="xsm">LA VOZ «DE VERDAD» · PRIMER INTENTO</i><b class="x3">UN EXPERTO EN SONIDO</b>`, cls: 'loc', style: 'left:40px; top:120px', anim: 'slide', dur: 2.45 },
  boss: { html: `<i class="xsm">EL JEFE DEL ESTUDIO · PRODUCTOR</i><b class="xxs">CHRIS MELEDANDRI</b>`, cls: 'loc', style: 'left:40px; top:120px', anim: 'slide', dur: 1.9 },
  quote: { html: `<div class="q">«¿Y NO PUEDES<br>PONERLES LA VOZ <em>TÚ</em>?»</div><br><div class="by">— según Coffin (Variety, 2026)</div>`, cls: 'quote', style: 'left:40px; top:120px; width:1000px', anim: 'pop', delay: 0.1 },
  langs: { html: `<div id="mn-langs"><span class="mn-lang y">ESPAÑOL</span><span class="mn-lang b">ITALIANO</span><br><span class="mn-lang p">JAPONÉS</span><span class="mn-lang g">INDONESIO</span></div>`, cls: 'chip', style: 'left:0; top:150px; width:1080px', anim: 'rise', hold: true, dur: 3.8 },
  menu: { html: `<div class="c ink">LO CUENTA COFFIN, 2015</div>`, cls: 'chip', style: 'left:0; top:190px; width:1080px', anim: 'drop', rot: 2, delay: 0.65, dur: 1.4 },
  money: { html: `<i class="xsm">GRU, MI VILLANO FAVORITO · 2010</i><b class="xs">543 MILLONES $</b>`, cls: 'loc', style: 'left:44px; top:130px', anim: 'slide', delay: 0.3, dur: 1.4 },
  spin: { html: `<i class="xsm">LOS MINIONS · 2015</i><b class="xxs">+ DE 1.150 MILLONES $</b><u>TODAS LAS VOCES: COFFIN</u>`, cls: 'loc', style: 'left:40px; top:120px', anim: 'slide', delay: 0.2 },
  end: { html: `<div class="c ink">2010 → 2026 · 7 PELÍCULAS</div>`, cls: 'chip', style: 'left:0; top:180px; width:1080px', anim: 'drop', rot: -2, delay: 0.15 },
};

// ================================================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { box: V(0, 0, 0), atel: V(1000, 0, 0), sound: V(-1000, 0, 0), office: V(0, 0, 1000), flat: V(1000, 0, 1000), parade: V(-1000, 0, 1000), rec: V(0, 0, -1000) };
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, place, cast, holdIn, holdBoth, handsToFace, crossArms, chin, scratchHead, handOf, fwd, rightOf, seatY, clap } = P;
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // ---------------------------------------------------------------- effects: sprites, dynamic canvases, props
  const TEX = Object.fromEntries(['star', 'excl', 'q', 'glow', 'spark', 'dust', 'steam', 'rain', 'note', 'note2', 'gib', 'gib2', 'clonk', 'plof', 'plaf', 'clic', 'achis', 'bzz', 'oooh', 'oooh2', 'ja', 'jaR', 'bello', 'belloR', 'hola', 'yuju', 'confA', 'confB', 'confC', 'confD', 'heart', 'tick', 'web'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 420 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || o.map || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? !o.top; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.sx) s.scale.x = size * o.sx; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const sparkle = (t, P0, t0, o = {}) => { const a = t - t0; if (a < 0 || a > (o.dur ?? 0.6)) return; const n = o.n ?? 8, R = o.r ?? 0.5, k = 1 - a / (o.dur ?? 0.6);
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 7); spr(i % 2 ? 'spark' : 'star', P0.clone().add(V(Math.cos(ang) * R * (0.4 + a * 2), Math.sin(ang) * R * (0.4 + a * 2) * 0.8, 0.05)), (o.s ?? 0.16) * k * (0.7 + 0.5 * hash(i, 8)), { rot: ang + a * 4, add: !!o.add, top: !!o.top }); } };
  const puff = (t, P0, t0, o = {}) => { const a = t - t0, d = o.dur ?? 0.9; if (a < 0 || a > d) return; const n = o.n ?? 10;
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 3), r = (o.r ?? 0.6) * (0.3 + 1.2 * smooth(a / d)); spr(o.kind || 'dust', P0.clone().add(V(Math.cos(ang) * r, (o.up ?? 0.3) * a + 0.15 * Math.sin(i) * (o.r ?? 0.6), Math.sin(ang) * r * (o.flat ?? 1))), (o.s ?? 0.9) * (0.6 + 0.8 * a / d), { op: (o.op ?? 0.7) * (1 - a / d), rot: i + a }); } };
  const steam = (t, P0, o = {}) => { for (let i = 0; i < (o.n ?? 4); i++) { const a = ((t * (o.v ?? 0.5)) + i / (o.n ?? 4)) % 1; spr('steam', P0.clone().add(V((o.w ?? 0.03) * Math.sin(i * 2 + t * 2), a * (o.h ?? 0.35), 0)), (o.s ?? 0.16) * (0.6 + a), { op: (o.op ?? 0.55) * Math.sin(PI * a), rot: i + a }); } };
  const motes = (t, C, o = {}) => { for (let i = 0; i < (o.n ?? 18); i++) { const ph = (t * (o.v ?? 0.05) + hash(i, 1)) % 1; spr('glow', C.clone().add(V((hash(i, 2) - 0.5) * (o.sx ?? 1.5) + 0.05 * Math.sin(t * 0.7 + i), (ph - 0.5) * (o.sy ?? 2), (hash(i, 3) - 0.5) * (o.sz ?? 1.5))), (o.s ?? 0.03) * (0.6 + hash(i, 4)), { add: true, op: (o.op ?? 0.5) * Math.sin(PI * ph), col: o.col || '#fff4d8' }); } };
  const rainAt = (t, C, o = {}) => { for (let i = 0; i < (o.n ?? 30); i++) { const ph = (t * (o.v ?? 1.6) + hash(i, 11)) % 1; spr('rain', C.clone().add(V((hash(i, 12) - 0.5) * (o.sx ?? 3), (0.5 - ph) * (o.sy ?? 3), (hash(i, 13) - 0.5) * (o.sz ?? 0.2))), o.s ?? 0.16, { op: o.op ?? 0.55, sx: 0.12 }); } };
  const confetti = (t, C, t0, o = {}) => { const a = t - t0; if (a < 0 || a > (o.dur ?? 2.2)) return; for (let i = 0; i < (o.n ?? 30); i++) { const v = V((hash(i, 31) - 0.5) * (o.sx ?? 3), 2 + 2.5 * hash(i, 32), (hash(i, 33) - 0.5) * (o.sz ?? 2)).multiplyScalar(o.s ?? 1);
    const p = C.clone().add(V(v.x * a, v.y * a - 4.5 * a * a * (o.s ?? 1), v.z * a)); spr(['confA', 'confB', 'confC', 'confD'][i % 4], p, (o.size ?? 0.1) * (0.7 + 0.5 * hash(i, 34)), { rot: a * 7 + i }); } };
  // confetti falling steadily over an area (C centre, size sx, sy, sz)
  const confRain = (t, C, o = {}) => { for (let i = 0; i < (o.n ?? 40); i++) { const ph = (t * (o.v ?? 0.22) + hash(i, 41)) % 1; spr(['confA', 'confB', 'confC', 'confD'][i % 4], C.clone().add(V((hash(i, 42) - 0.5) * (o.sx ?? 6) + 0.3 * Math.sin(t * 2 + i), (0.5 - ph) * (o.sy ?? 6), (hash(i, 43) - 0.5) * (o.sz ?? 4))), (o.size ?? 0.12) * (0.7 + 0.5 * hash(i, 44)), { rot: t * 4 + i, sx: 0.6 + 0.4 * Math.sin(t * 7 + i) }); } };

  // ---- gesture helpers
  const sideOf = (c, side) => c.arms.find((a) => a.side === side);
  const blendReach = (c, side, T, k, o = {}) => { if (k <= 0) return; const a = sideOf(c, side), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
    reach(c, side, T, o); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };
  const pointAt = (c, side, T, k = 1, o = {}) => { if (k <= 0) return; c.root.updateMatrixWorld(true); const a = sideOf(c, side), S0 = a.sh.getWorldPosition(V()), d = T.clone().sub(S0).normalize();
    blendReach(c, side, S0.addScaledVector(d, (o.ext ?? 0.6) * c.root.scale.x), k, { pole: o.pole || [side * 0.5, -1, 0] }); a.finger.visible = k > 0.4; };
  const inHand = (c, side, p, o = {}) => { c.root.updateMatrixWorld(true); const a = sideOf(c, side); p.visible = true; a.grip.getWorldPosition(p.position); a.grip.getWorldQuaternion(p.quaternion);
    if (o.rot) p.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.rot))); if (o.off) p.position.add(V(...o.off).applyQuaternion(p.quaternion)); p.scale.setScalar((o.s ?? 1) * (p.userData.s0 || 1)); return p; };
  const handsOnHead = (c, k = 1) => { if (k <= 0) return; for (const s of [-1, 1]) blendReach(c, s, front(c, 0.05, (s < 0 ? 1 : -1) * 0.32, 0.16), k, { toFace: true, pole: [s, 0.3, 0] }); };
  const mouthW = (c) => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V(0, -0.24, 0.29)); };
  // ---- set helpers
  const ad = (g, m) => { g.add(m); return m; };
  const textPlane = (g, draw, w, h, x, y, z, ry = 0, res = 256, basic = false) => { const t2 = tex(Math.round(res * w / Math.max(w, h)) * 2, Math.round(res * h / Math.max(w, h)) * 2, draw); const m = plane(w, h, basic ? new THREE.MeshBasicMaterial({ map: t2, toneMapped: false }) : toonMat('#ffffff', { map: t2 }), x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const glowSpr = (g, col, s, x, y, z, op = 0.8) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op })); sp.position.set(x, y, z); sp.scale.setScalar(s); g.add(sp); return sp; };
  const emis = (col, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: false });
  // a screen: a plane with a dynamic canvas (MeshBasic, unlit, glows a little): returns { mesh, d (dyn) }
  const screen = (g, w, h, x, y, z, ry = 0, res = 512, k = 1.0) => { const d = dyn(res, Math.round(res * h / w)); const m = plane(w, h, new THREE.MeshBasicMaterial({ map: d.tex, toneMapped: false, color: new THREE.Color(k, k, k) }), x, y, z); m.rotation.y = ry; m.userData.noRim = true; g.add(m); return { mesh: m, d }; };

  // ---- camera helpers: aim(H, o) frames the point H at screen (o.sx, o.sy) from o.d away, azimuth o.az (0 = +z side),
  // elevation o.el, fov o.fov
  const ASPECT = 1080 / 1920;
  const aim = (H, o = {}) => { const d = o.d ?? 2, az = o.az ?? 0, el = o.el ?? 0, fov = o.fov ?? 45, sx = o.sx ?? 0.5, sy = o.sy ?? 0.4;
    const pos = H.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d));
    const f = H.clone().sub(pos).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), th = Math.tan(fov * PI / 360);
    const look = H.clone().addScaledVector(u, -(0.5 - sy) * 2 * th * d).addScaledVector(r, -(sx - 0.5) * 2 * th * ASPECT * d);
    return { pos, look, fov, roll: o.roll || 0 }; };
  const mixCam = (A, B, u) => ({ pos: A.pos.clone().lerp(B.pos, u), look: A.look.clone().lerp(B.look, u), fov: lerp(A.fov, B.fov, u), roll: lerp(A.roll || 0, B.roll || 0, u) });
  const PCAM = new THREE.PerspectiveCamera(45, ASPECT, 0.05, 500);
  const project = (C, Pw) => { PCAM.position.copy(C.pos); PCAM.fov = C.fov; PCAM.updateProjectionMatrix(); PCAM.lookAt(C.look); PCAM.rotateZ(C.roll || 0); PCAM.updateMatrixWorld(true); const q = Pw.clone().project(PCAM); return [(q.x + 1) / 2, (1 - q.y) / 2, q.z]; };

  // ================================================================ the cast (generic toons, no likeness)
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  // the front of the torso capsule (radius 0.27, straight part y 0.26..0.46), as in Character._outfit
  const RZ = (y) => { const d = y > 0.46 ? y - 0.46 : y < 0.26 ? 0.26 - y : 0; return Math.sqrt(Math.max(0, 0.0729 - d * d)); };
  const FZ = (x, y, sx = 1, sy = 1, sz = 0.82) => { const yy = 0.36 + (y - 0.36) / sy, r = RZ(yy), xx = x / sx; return sz * Math.sqrt(Math.max(0, r * r - xx * xx)); };
  const lathe = (y0, y1, off, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const y = lerp(y0, y1, i / n); return new THREE.Vector2(RZ(y) + off, y); });
  const headSpace = (c) => { const g = new THREE.Group(); g.scale.copy(c.headMesh.scale); c.head.add(g); return g; };
  const onSphere = (r, th, ph) => V(r * Math.sin(th) * Math.sin(ph), r * Math.cos(th), r * Math.sin(th) * Math.cos(ph));
  const limbs = (c, o) => { const out = []; if (o.body) c.bodyMesh.scale.set(o.body[0], o.body[1], o.body[2]);
    for (const a of c.arms) { if (o.upper) { const up = outline(mesh(new THREE.CapsuleGeometry(o.upR ?? 0.075, 0.15, 4, 12), M(o.upper)), 0.009); up.position.y = -0.15; a.sh.add(up); out.push(up); }
      if (o.fore) { const fo = outline(mesh(new THREE.CapsuleGeometry(o.foR ?? 0.065, 0.13, 4, 12), M(o.fore)), 0.009); fo.position.y = -0.12; a.el.add(fo); out.push(fo); } }
    if (o.legs) for (const L of c.legs) { const th = outline(mesh(new THREE.CylinderGeometry(o.legR ?? 0.1, (o.legR ?? 0.1) * 0.9, 0.29, 16), M(o.legs)), 0.008); th.position.y = -0.14; L.pivot.add(th);
      const sh = outline(mesh(new THREE.CylinderGeometry((o.legR ?? 0.1) * 0.88, (o.legR ?? 0.1) * 0.92, 0.22, 16), M(o.legs)), 0.008); sh.position.y = -0.11; L.knee.add(sh); }
    return out; };
  const curls = (c, cols, o = {}) => { const g = o.g || headSpace(c), mats = cols.map((x) => toonMat(x)), R = 0.42; const cap = outline(mesh(new THREE.SphereGeometry(R * 1.04, 36, 16, 0, PI * 2, 0, o.cap ?? 1.05), mats[0]), 0.012); cap.position.set(0, 0.02, -0.03); g.add(cap);
    let i = 0; for (let th = 0.3; th < (o.thMax ?? 2.0); th += 0.17) { const n = Math.max(1, Math.round(15 * Math.sin(th))); for (let k = 0; k < n; k++) { const ph = (k / n) * PI * 2 + th * 1.3, a = Math.abs(Math.atan2(Math.sin(ph), Math.cos(ph)));
      const lim = a < 0.9 ? (o.front ?? 1.0) : a < 1.4 ? (o.side ?? 1.45) : (o.back ?? 2.0); if (th > lim) continue; if (hash(i, 3) < 0.35 && th < lim - 0.3) { i++; continue; }
      const r = (o.r ?? 0.07) * (0.85 + 0.3 * hash(i, 5)), m = outline(mesh(new THREE.SphereGeometry(r, 12, 9), mats[hash(i, 9) < (o.mix ?? 0.4) ? 1 : 0], { cast: false }), 0.007); m.position.copy(onSphere(R * 1.0, th, ph)); g.add(m); i++; } }
    return g; };
  // big studio headphones on the head (band over the crown, cups on the ears): returns the group
  const phonesOn = (c, col = '#2a2a30', acc = '#c8322a') => { const g = headSpace(c), P2 = new THREE.Group(); g.add(P2);
    const band = outline(mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 30, PI), toonMat(col)), 0.006); P2.add(band);
    for (const s of [-1, 1]) { const cp = outline(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.11, 22), toonMat(col)), 0.008); cp.rotation.z = PI / 2; cp.position.set(s * 0.49, -0.06, 0); P2.add(cp); adx(P2, cylM(0.1, 0.1, 0.02, acc, s * 0.555, -0.06, 0, 0.003, 16)).rotation.z = PI / 2; }
    P2.rotation.x = -0.12; return P2; };

  // ---- you, the director: black curls in a low ponytail, the bottle-green jumper with elbow patches, jeans, trainers, the
  // headphones (2026: grey temples and ponytail, a mustard jumper)
  const dir = mk(PAL.dir, 41, 1.0);
  const DR = {};
  { const g = headSpace(dir); DR.hair = [toonMat('#1e1612'), toonMat('#2e241c')];
    curls(dir, ['#1e1612', '#2e241c'], { g, front: 0.92, side: 1.38, back: 2.0, r: 0.085, mix: 0.35 });
    { const bk = mesh(new THREE.SphereGeometry(0.435, 36, 14, PI * 1.5 - 1.62, 3.24, 0.9, 1.12), toonMat('#1e1612', { side: THREE.DoubleSide }), { cast: false }); g.add(bk); }
    DR.pony = outline(mesh(new THREE.CapsuleGeometry(0.085, 0.17, 4, 10), toonMat('#1e1612')), 0.007); DR.pony.position.set(0, -0.27, -0.42); DR.pony.rotation.x = -0.28; DR.pony.scale.set(1.2, 1, 1); g.add(DR.pony);
    g.add(ball(0.04, '#c8322a', 0, -0.13, -0.46, 0.004, 8));
    DR.grey = [-1, 1].map((s) => { const m = outline(mesh(new THREE.SphereGeometry(0.11, 12, 10), toonMat('#c0bcb6')), 0.007); m.scale.set(0.6, 0.95, 1.05); m.position.set(s * 0.405, -0.02, -0.04); g.add(m); m.visible = false; return m; });
    DR.ponyGrey = toonMat('#8a8680'); DR.ponyBlack = DR.pony.material;
    DR.knitG = toonMat('#ffffff', { map: rtex(64, 64, knitDraw('#1f5e3c', 'rgba(0,24,10,0.4)'), 3, 2) });
    DR.knitM = toonMat('#ffffff', { map: rtex(64, 64, knitDraw('#d4a028', 'rgba(70,46,0,0.32)'), 3, 2) });
    dir.bodyMesh.material = DR.knitG; dir.bodyMesh.scale.set(1.04, 1.02, 0.86);
    const jeans = toonMat('#ffffff', { map: rtex(64, 64, denimDraw('#3a5a8a'), 2, 2) });
    DR.sleeves = limbs(dir, { upper: DR.knitG, upR: 0.082, fore: DR.knitG, foR: 0.072, legs: jeans, legR: 0.1 });
    for (const a of dir.arms) { const p2 = outline(mesh(new THREE.SphereGeometry(0.05, 12, 10), toonMat('#7a5232')), 0.004); p2.scale.set(1, 1.3, 0.5); p2.position.set(0, -0.01, -0.07); a.el.add(p2); }
    const col = outline(mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 24), toonMat('#8a8c92')), 0.005); col.rotation.x = PI / 2; col.position.y = 0.66; col.scale.set(1, 0.85, 1); dir.torso.add(col);
    const rib = outline(mesh(new THREE.TorusGeometry(0.27, 0.03, 8, 30), DR.knitG), 0.006); rib.rotation.x = PI / 2; rib.scale.set(1.04, 0.86, 1); rib.position.y = 0.1; dir.torso.add(rib); DR.sleeves.push(rib);
    DR.phones = phonesOn(dir); }
  const boss = mk(PAL.boss, 61, 0.96);
  const BS = {};
  { const knit = toonMat('#ffffff', { map: rtex(64, 64, knitDraw('#7a5034', 'rgba(40,20,6,0.35)'), 3, 2), side: THREE.DoubleSide });
    boss.bodyMesh.scale.set(1.24, 0.98, 0.96);
    limbs(boss, { upper: knit, upR: 0.09, fore: knit, foR: 0.08, legs: '#5a5048', legR: 0.11 });
    const jk = outline(mesh(new THREE.LatheGeometry(lathe(0.06, 0.66, 0.035, 14), 36, 0.6, 2 * PI - 1.2), knit), 0.012); jk.scale.set(1.24, 0.98, 0.98); boss.torso.add(jk);
    for (const y of [0.5, 0.38, 0.26]) boss.torso.add(ball(0.02, '#3a2414', 0.12, y, FZ(0.12, y, 1.24, 0.98, 0.96) + 0.035, 0.002, 8));
    for (const s of [-1, 1]) { const cl = outline(mesh(new RoundedBoxGeometry(0.12, 0.07, 0.025, 2, 0.01), toonMat('#f4f2ec')), 0.005); cl.position.set(s * 0.08, 0.64, RZ(0.64) * 0.96 + 0.03); cl.rotation.set(-0.5, 0, s * 0.5); boss.torso.add(cl); }
    const a = boss.arms.find((x) => x.side === 1); a.el.add(cylM(0.075, 0.075, 0.05, '#2a2a2e', 0, -0.25, 0, 0.004, 16)); adx(a.el, cylM(0.05, 0.05, 0.02, '#d8c070', 0, -0.25, 0.07, 0.002, 14)).rotation.x = PI / 2;
    BS.phones = phonesOn(boss, '#e8e4dc', '#2a2a30'); BS.phones.scale.setScalar(1.12); }
  const exp = mk(PAL.exp, 71, 1.06);
  const EX = {};
  { const g = headSpace(exp), hm = toonMat('#e8c868');
    const cap = outline(mesh(new THREE.SphereGeometry(0.445, 40, 18, 0, PI * 2, 0, 1.25), hm), 0.012); cap.rotation.x = -0.3; cap.position.set(0, 0.02, -0.03); g.add(cap);
    const pony = outline(mesh(new THREE.CapsuleGeometry(0.07, 0.22, 4, 10), hm), 0.007); pony.position.set(0, -0.2, -0.43); pony.rotation.x = -0.2; g.add(pony); EX.pony = pony;
    const gt = outline(mesh(new THREE.ConeGeometry(0.08, 0.16, 12), toonMat('#c8a048')), 0.006); gt.rotation.x = PI; gt.position.set(0, -0.44, 0.24); g.add(gt);
    exp.bodyMesh.scale.set(1.26, 1.03, 0.96);
    limbs(exp, { upper: '#3a3c46', upR: 0.09, fore: '#f0cfae', foR: 0.075, legs: '#4a4a3a', legR: 0.115 });
    const vm = toonMat('#8a8a5a', { side: THREE.DoubleSide });
    const vest = outline(mesh(new THREE.LatheGeometry(lathe(0.12, 0.62, 0.035, 14), 36, 0.55, 2 * PI - 1.1), vm), 0.012); vest.scale.set(1.26, 1.03, 0.98); exp.torso.add(vest);
    for (const [x, y] of [[-0.16, 0.42], [0.16, 0.42], [-0.17, 0.24], [0.17, 0.24]]) { const p2 = box(0.11, 0.09, 0.03, '#76764a', x, y, FZ(x, y, 1.26, 1.03, 0.96) + 0.045, 0.004); exp.torso.add(p2); }
    for (const [x, y, col] of [[-0.14, 0.47, '#e8323a'], [0.18, 0.47, '#3ab0e8'], [-0.18, 0.29, '#ffd43b']]) { const cb = tube(V(x, y, FZ(x, y, 1.26, 1.03, 0.96) + 0.05), V(x + 0.03, y + 0.12, FZ(x, y, 1.26, 1.03, 0.96) + 0.03), 0.012, col, 0.002, 6); exp.torso.add(cb); } }
  const an1 = mk(PAL.an1, 81, 1.0), an2 = mk(PAL.an2, 83, 0.96), an3 = mk(PAL.an3, 85, 0.94), an4 = mk(PAL.an4, 87, 1.02);
  { // the sculptor's smock with clay stains, the others' sleeves
    an1.bodyMesh.material = toonMat('#ffffff', { map: tex(128, 128, (c, W, H) => { c.fillStyle = '#ece6d8'; c.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { c.fillStyle = ['#f7891f', '#7a8a7a', '#c4a57a'][i % 3]; c.beginPath(); c.ellipse(hash(i, 2) * W, H * 0.3 + hash(i, 3) * H * 0.6, 4 + 8 * hash(i, 4), 3 + 5 * hash(i, 5), hash(i, 6) * 3, 0, 7); c.fill(); } }) });
    limbs(an1, { upper: '#ece6d8', fore: '#ece6d8', legs: '#3a3a44' }); limbs(an2, { upper: '#3a6aa8', fore: '#3a6aa8', legs: '#4a4e5a' }); limbs(an3, { upper: '#8a5aa8', fore: '#8a5aa8', legs: '#2a2a34' });
    an4.bodyMesh.scale.set(1.1, 1, 0.9); limbs(an4, { upper: '#d8b04a', fore: '#d8b04a', legs: '#4a3a2a' });
    const ap = outline(mesh(new THREE.LatheGeometry(lathe(0.05, 0.5, 0.02, 10), 24, PI - 0.6, 1.2), toonMat('#5a4a3a', { side: THREE.DoubleSide })), 0.008); ap.scale.set(1.1, 1, 0.92); an4.torso.add(ap); }
  const walker = mk(PAL.walk, 91, 0.98); limbs(walker, { upper: '#c84a3a', fore: '#c84a3a', legs: '#3a3a44' });
  const tuba = mk(PAL.tuba, 101, 1.0), drum = mk(PAL.drum, 103, 0.98), p1 = mk(PAL.p1, 105, 1.04), p2 = mk(PAL.p2, 107, 0.96), p3 = mk(PAL.p3, 109, 1.0);
  const k1 = mk(PAL.k1, 111, 0.62), k2 = mk(PAL.k2, 113, 0.58), k3 = mk(PAL.k3, 115, 0.6);
  for (const c of [tuba, drum]) limbs(c, { upper: c.p.top, fore: c.p.top, legs: '#f4f0e4' });
  limbs(p1, { upper: '#4a7a3a', fore: '#e8c4a0', legs: '#3a4a6a' }); limbs(p2, { upper: '#e85a8a', fore: '#e85a8a', legs: '#3a4a7a' }); limbs(p3, { upper: '#3ab0b8', fore: '#3ab0b8', legs: '#4a4a52' });
  for (const k of [k1, k2, k3]) limbs(k, { upper: k.p.top, fore: k.p.top, legs: '#3a4a7a', legR: 0.09 });
  // the villain maquette (clay, on the turntable and in the recording room): the quiff, the cape with its high collar
  const vil = mk(PAL.vil, 121, 0.26);
  { const g = headSpace(vil), hm = toonMat('#141216');
    const cap = outline(mesh(new THREE.SphereGeometry(0.44, 32, 14, 0, PI * 2, 0, 1.0), hm), 0.004); cap.position.set(0, 0.04, -0.04); g.add(cap);
    const q = outline(mesh(new THREE.CapsuleGeometry(0.16, 0.3, 6, 12), hm), 0.004); q.rotation.set(0.5, 0, PI / 2 + 0.2); q.position.set(0.05, 0.42, 0.18); q.scale.set(1, 1, 1.1); g.add(q);
    vil.bodyMesh.scale.set(1.35, 0.95, 1.2);
    limbs(vil, { upper: '#3a4436', fore: '#3a4436', legs: '#1a1416', legR: 0.11 });
    const cape = outline(mesh(new THREE.CylinderGeometry(0.3, 0.46, 0.62, 28, 1, true, PI * 0.2, PI * 1.6), toonMat('#7a1e2e', { side: THREE.DoubleSide })), 0.004); cape.position.set(0, 0.34, -0.02); cape.rotation.y = PI; vil.torso.add(cape);
    for (const s of [-1, 1]) { const cl = outline(mesh(new THREE.ConeGeometry(0.12, 0.42, 4), toonMat('#9a2a3a')), 0.003); cl.position.set(s * 0.22, 0.82, -0.12); cl.rotation.set(-0.2, 0, -s * 0.35); vil.torso.add(cl); } }
  cast({ director: dir, jefe: boss, experto: exp, animador1: an1, animador2: an2, animadora3: an3, animador4: an4, paseante: walker, tuba, tambor: drum, padre: p1, madre: p2, publico3: p3, nino1: k1, nina2: k2, nino3: k3, villano: vil });
  const ALL = [dir, boss, exp, an1, an2, an3, an4, walker, tuba, drum, p1, p2, p3, k1, k2, k3, vil];
  for (const c of [vil, k1, k2, k3]) c.root.userData.small = true;

  // ================================================================ the helpers in 3D (our design): pool of rigs
  // mkHench({ h, w, ant, th }): a unit-high (1 m) gumdrop on legs; scale the group. Parts: body (squash), eyes (look), lids, mouth
  // (a canvas decal), aerial (sway), arms (shoulder pivots: rotation x forward, z out), legs. H.pose(o) sets everything.
  const BODYP = [[0.0, 0.0], [0.4, 0.0], [0.45, 0.05], [0.47, 0.2], [0.46, 0.4], [0.42, 0.6], [0.34, 0.77], [0.22, 0.9], [0.0, 0.96]].map(([r, y]) => new THREE.Vector2(r, y));
  const RB = (y) => { for (let i = 1; i < BODYP.length; i++) if (y <= BODYP[i].y) { const a = BODYP[i - 1], b = BODYP[i]; return lerp(a.x, b.x, (y - a.y) / Math.max(1e-6, b.y - a.y)); } return 0; };
  const HM = { body: toonMat(HC.body), belly: toonMat(HC.belly), vest: toonMat(HC.vest, { side: THREE.DoubleSide }), btn: toonMat(HC.btn), mit: toonMat(HC.mit), shoe: toonMat(HC.shoe), sole: toonMat(HC.sole), ball: toonMat(HC.ball), white: toonMat('#ffffff'), dark: toonMat('#141010'), iris: toonMat(HC.iris), grey: toonMat('#9a9a96'), ant: toonMat('#2a2a2a') };
  function mkHench(o = {}) {
    const th = o.th ?? 0.012, g = new THREE.Group(), H = { g, o };
    const B = new THREE.Group(); B.position.y = 0.09; g.add(B); H.B = B;
    const bodyGeo = new THREE.LatheGeometry(BODYP, 40);
    const body = outline(mesh(bodyGeo, o.mat || HM.body), th); B.add(body); H.body = body;
    const belly = mesh(new THREE.SphereGeometry(0.3, 24, 16), HM.belly); belly.scale.set(0.95, 0.75, 0.55); belly.position.set(0, 0.22, RB(0.22) - 0.12); B.add(belly);
    // the short red waistcoat, open at the front, with two gold buttons a side
    const vp = []; for (let i = 0; i <= 8; i++) { const y = lerp(0.12, 0.46, i / 8); vp.push(new THREE.Vector2(RB(y) + 0.018, y)); }
    const vest = outline(mesh(new THREE.LatheGeometry(vp, 36, 0.42, 2 * PI - 0.84), HM.vest), th * 0.8); vest.rotation.y = 0; B.add(vest);
    for (const s of [-1, 1]) for (const y of [0.36, 0.24]) { const a = s * 0.5, r = RB(y) + 0.03; B.add(ball(0.022, HM.btn, Math.sin(a) * r, y, Math.cos(a) * r, th * 0.3, 8)); }
    // eyes (white marbles), pupils, heavy lids (shells that turn down over the eye)
    H.eyes = []; const ey = 0.62, ez = RB(ey);
    for (const s of [-1, 1]) { const E = new THREE.Group(); E.position.set(s * 0.15, ey, ez - 0.05); B.add(E);
      const w = outline(mesh(new THREE.SphereGeometry(0.135, 22, 16), HM.white), th * 0.7); E.add(w);
      const pu = new THREE.Group(); E.add(pu); const ir = mesh(new THREE.SphereGeometry(0.068, 14, 10), HM.iris); ir.position.z = 0.1; ir.scale.z = 0.5; pu.add(ir); const pp = mesh(new THREE.SphereGeometry(0.04, 10, 8), HM.dark); pp.position.z = 0.125; pp.scale.z = 0.5; pu.add(pp);
      const hl = mesh(new THREE.SphereGeometry(0.018, 8, 6), HM.white); hl.position.set(-0.025, 0.03, 0.135); pu.add(hl);
      const lidG = new THREE.Group(); E.add(lidG); const lid = outline(mesh(new THREE.SphereGeometry(0.148, 22, 12, 0, PI * 2, 0, PI / 2), o.mat || HM.body), th * 0.7); lid.rotation.x = 0; lidG.add(lid);
      const lo = mesh(new THREE.SphereGeometry(0.146, 22, 8, 0, PI * 2, PI * 0.72, PI * 0.28), o.mat || HM.body); E.add(lo);
      H.eyes.push({ E, pu, lidG }); }
    // the mouth: a curved canvas decal on the body (open, closed, robot) with its own texture
    H.md = dyn(128, 96);
    const my = 0.42, mr = RB(my) + 0.004, mg = new THREE.CylinderGeometry(mr, mr * 1.01, 0.3, 24, 1, true, -0.62, 1.24);
    const mm = mesh(mg, new THREE.MeshToonMaterial({ map: H.md.tex, transparent: true, gradientMap: HM.body.gradientMap, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), { cast: false }); mm.position.y = my - 0.06; mm.renderOrder = 2; B.add(mm); H.mouthMesh = mm;
    // jug ears
    for (const s of [-1, 1]) { const e = outline(mesh(new THREE.SphereGeometry(0.075, 14, 10), o.mat || HM.body), th * 0.7); e.scale.set(0.45, 1.05, 0.9); e.position.set(s * (RB(0.6) + 0.02), 0.6, -0.02); e.rotation.z = s * 0.3; B.add(e); }
    // the spring aerial(s) and the green ball
    H.ants = []; const nA = o.ant ?? 1;
    for (let k = 0; k < (nA === 2 ? 2 : 1); k++) { const A = new THREE.Group(); A.position.set(nA === 2 ? (k ? 0.1 : -0.1) : 0, 0.94, 0); A.rotation.z = nA === 2 ? (k ? -0.25 : 0.25) : 0; B.add(A);
      const pts = []; const turns = nA === 3 ? 2.5 : 5, L = 0.24; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push(V(Math.cos(u * turns * PI * 2) * 0.032 * (nA === 3 ? 1.6 - u : 1), u * L, Math.sin(u * turns * PI * 2) * 0.032 * (nA === 3 ? 1.6 - u : 1))); }
      const sp = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.009, 6), HM.ant); A.add(sp); A.add(ball(0.05, HM.ball, 0, L + 0.04, 0, th * 0.6, 14)); H.ants.push(A); }
    // arms (shoulder pivots), mittens with a thumb; legs and red trainers
    H.arms = [];
    for (const s of [-1, 1]) { const S = new THREE.Group(); S.position.set(s * (RB(0.35) - 0.03), 0.35, 0); B.add(S);
      const up = outline(mesh(new THREE.CapsuleGeometry(0.05, 0.14, 4, 10), o.mat || HM.body), th * 0.7); up.position.y = -0.1; S.add(up);
      const mit = outline(mesh(new THREE.SphereGeometry(0.075, 14, 10), HM.mit), th * 0.7); mit.scale.set(1, 1.1, 0.85); mit.position.y = -0.22; S.add(mit);
      const thb = outline(mesh(new THREE.SphereGeometry(0.03, 10, 8), HM.mit), th * 0.5); thb.position.set(-s * 0.06, -0.19, 0.03); S.add(thb);
      const grip = new THREE.Group(); grip.position.y = -0.24; S.add(grip);
      S.rotation.z = s * 0.25; H.arms.push({ S, grip, side: s }); }
    H.legs = [];
    for (const s of [-1, 1]) { const L = new THREE.Group(); L.position.set(s * 0.15, 0.1, 0); g.add(L);
      L.add(cylM(0.045, 0.045, 0.08, o.mat || HM.body, 0, -0.04, 0, th * 0.5, 10));
      const sh = outline(mesh(new RoundedBoxGeometry(0.13, 0.07, 0.2, 2, 0.03), HM.shoe), th * 0.6); sh.position.set(0, -0.075, 0.03); L.add(sh);
      const so = mesh(new THREE.BoxGeometry(0.135, 0.018, 0.205), HM.sole); so.position.set(0, -0.105, 0.03); L.add(so); H.legs.push(L); }
    if (o.base) { const b2 = cylM(0.42, 0.45, 0.05, '#8a6040', 0, -0.025, 0, th * 0.6, 24); g.add(b2); H.base = b2; }
    H.mouthKey = null;
    // pose: mouth 0..1, robot, sad, look [x, y], lid 0..1, tilt, arms [[rx, rz] right, [rx, rz] left] (rad), legs [rx, rx],
    // ant (sway rad), squash (+ flat, - tall), lean (rad forward), spin (yaw of the body)
    H.pose = (p = {}) => {
      const sq = p.squash || 0; B.scale.set(1 + 0.25 * sq, 1 - 0.3 * sq, 1 + 0.25 * sq); B.rotation.set(p.lean || 0, p.twist || 0, p.roll || 0);
      for (const [i, e] of H.eyes.entries()) { const lk = p.look || [0, 0]; e.pu.rotation.set(-lk[1] * 0.45, lk[0] * 0.5, 0); const lid = p.lid ?? 0.2, tilt = (p.tilt || 0) * (i ? -1 : 1);
        e.lidG.rotation.set(-1.45 + 1.55 * lid, 0, tilt); e.E.scale.setScalar(p.big ?? 1); }
      const mo = clamp01(p.mouth || 0), key = `${q20(mo)}|${p.robot ? 1 : 0}|${p.sad ? 1 : 0}`;
      if (key !== H.mouthKey) { H.mouthKey = key; H.md.draw(key, (c, W2, H2) => mouthArt(c, W2 / 2, H2 * 0.22, W2 * 0.62, mo, { robot: p.robot, sad: p.sad, lw: 4.5 })); }
      for (const A of H.ants) A.rotation.x = p.ant || 0;
      const ar = p.arms || [[0, 0.25], [0, 0.25]];
      for (const [i, a] of H.arms.entries()) { const v = ar[i]; a.S.rotation.set(-(v[0] || 0), 0, a.side * (v[1] ?? 0.25)); }
      const lg = p.legs || [0, 0]; H.legs.forEach((L, i) => { L.rotation.x = lg[i] || 0; });
    };
    H.pose({});
    return H;
  }
  const HN = [{ ant: 1 }, { ant: 2, h: 1.0 }, { ant: 3 }, { ant: 1 }, { ant: 2 }, { ant: 1 }, { ant: 3 }, { ant: 1 }].map((o, i) => { const H = mkHench({ ...o, th: 0.016 }); prop(H.g); H.i = i; return H; });
  // build variety: tall and thin, short and wide (the body group's own scale is set by pose; the variety is on g)
  const HVAR = [[1, 1], [0.9, 1.18], [1.15, 0.86], [1.05, 1.05], [0.95, 1.1], [1.12, 0.9], [1, 1.12], [1.08, 0.94]];
  // a helper placed: H = rig, pos (world), yaw, size (m), pose
  const hench = (H, pos, yaw, size, p = {}) => { const [wx, hy] = HVAR[H.i % HVAR.length]; H.g.visible = true; H.g.position.copy(pos); H.g.rotation.set(p.tip || 0, yaw, p.rollG || 0); H.g.scale.set(size * wx, size * hy, size * wx); H.pose(p); H.g.updateMatrixWorld(true); return H; };
  const henchHead = (H) => { H.g.updateMatrixWorld(true); return H.B.localToWorld(V(0, 0.62, 0.2)); };
  // a gentle living cycle for a standing helper (breath, aerial sway, blink); merge into a pose
  const henchLife = (t, i, p = {}) => { const bl = (t * 0.7 + hash(i, 7) * 5) % 3.1 < 0.12 ? 1 : 0;
    return { squash: 0.03 * Math.sin(t * 3 + i), ant: 0.18 * Math.sin(t * 2.6 + i * 1.7), lid: bl ? 1 : (p.lid ?? 0.22), ...p, ...(bl && p.lid == null ? { lid: 1 } : {}) }; };

  // ---- the clay orc (life size in the workshop; small ones on the long table): slate green-grey, shoulders like wardrobes, a small
  // head with a rock brow, an underbite with two tusks, huge knuckles, iron bracelets, a leather loincloth. O.pose({ flex, roar, look })
  function mkOrc(o = {}) {
    const th = o.th ?? 0.014, g = new THREE.Group(), Q = { g }, sk = toonMat(o.col || '#a3b89c'), sk2 = toonMat(o.col2 || '#87a081'), dk = toonMat('#5f755c'), iron = toonMat('#4a4a50'), lea = toonMat('#6a4424');
    const hips = new THREE.Group(); hips.position.y = 0.95; g.add(hips); Q.hips = hips;
    for (const s of [-1, 1]) { const L = outline(mesh(new THREE.CapsuleGeometry(0.17, 0.55, 6, 14), sk), th); L.position.set(s * 0.24, -0.5, 0); hips.add(L); adx(hips, outline(mesh(new THREE.SphereGeometry(0.2, 14, 10), sk2), th)).position.set(s * 0.26, -0.92, 0.08); }
    hips.add(box(0.6, 0.32, 0.4, lea, 0, -0.08, 0.02, th));
    const T = new THREE.Group(); hips.add(T); Q.T = T;
    const ch = outline(mesh(new THREE.SphereGeometry(0.5, 24, 16), sk), th); ch.scale.set(1.25, 0.95, 0.8); ch.position.y = 0.5; T.add(ch);
    for (const s of [-1, 1]) { const sh2 = outline(mesh(new THREE.SphereGeometry(0.3, 18, 12), sk2), th); sh2.position.set(s * 0.6, 0.78, 0); T.add(sh2); }
    // muscles: pecs, a six-pack, traps
    for (const s of [-1, 1]) { const pc = outline(mesh(new THREE.SphereGeometry(0.27, 20, 14), sk), th * 0.7); pc.scale.set(1.12, 0.8, 0.5); pc.position.set(s * 0.27, 0.66, 0.3); pc.rotation.set(-0.15, s * 0.3, s * 0.12); T.add(pc);
      const tr = outline(mesh(new THREE.SphereGeometry(0.2, 14, 10), sk2), th * 0.7); tr.scale.set(1.3, 0.8, 0.8); tr.position.set(s * 0.28, 0.98, -0.02); tr.rotation.z = -s * 0.45; T.add(tr);
      for (let i = 0; i < 3; i++) { const ab = outline(mesh(new THREE.SphereGeometry(0.1, 14, 10), sk), th * 0.5); ab.scale.set(1.15, 0.8, 0.5); ab.position.set(s * 0.115, 0.4 - i * 0.145, 0.385 - 0.025 * i - 0.012 * i * i); T.add(ab); } }
    const Hd = new THREE.Group(); Hd.position.set(0, 1.08, 0.16); Hd.scale.setScalar(1.45); T.add(Hd); Q.head = Hd;
    Hd.add(outline(mesh(new THREE.SphereGeometry(0.17, 18, 12), sk), th));
    Hd.add(box(0.34, 0.08, 0.12, sk2, 0, 0.06, 0.1, th));
    const jaw = new THREE.Group(); jaw.position.set(0, -0.06, 0.06); Hd.add(jaw); Q.jaw = jaw;
    jaw.add(rbox(0.3, 0.12, 0.2, 0.04, sk2, 0, -0.05, 0.06, th));
    for (const s of [-1, 1]) { const tk = outline(mesh(new THREE.ConeGeometry(0.025, 0.1, 8), toonMat('#f0e8d0')), th * 0.5); tk.position.set(s * 0.09, 0.04, 0.13); jaw.add(tk); }
    for (const s of [-1, 1]) { const e = ball(0.04, '#fff2b0', s * 0.075, 0.0, 0.135, th * 0.35, 14); e.scale.set(1.1, 0.85, 0.8); Hd.add(e); Hd.add(ball(0.017, '#1a1208', s * 0.068, -0.002, 0.168, 0, 8));
      const bw = box(0.15, 0.045, 0.07, dk, s * 0.08, 0.052, 0.15, th * 0.4); bw.rotation.z = s * 0.32; Hd.add(bw);
      const er = outline(mesh(new THREE.ConeGeometry(0.05, 0.16, 8), sk2), th * 0.5); er.position.set(s * 0.2, 0.05, -0.01); er.rotation.z = -s * 1.15; Hd.add(er); }
    Q.mouthIn = mesh(new THREE.SphereGeometry(0.08, 12, 8), toonMat('#3a1010')); Q.mouthIn.scale.set(1.3, 0.2, 0.5); Q.mouthIn.position.set(0, -0.07, 0.13); Hd.add(Q.mouthIn);
    Q.arms = [];
    for (const s of [-1, 1]) { const S = new THREE.Group(); S.position.set(s * 0.68, 0.78, 0); T.add(S);
      adx(S, outline(mesh(new THREE.CapsuleGeometry(0.16, 0.3, 6, 12), sk), th)).position.y = -0.24;
      const bi = outline(mesh(new THREE.SphereGeometry(0.17, 18, 12), sk), th * 0.8); bi.position.set(-s * 0.05, -0.27, 0.06); S.add(bi);
      const E = new THREE.Group(); E.position.y = -0.5; S.add(E);
      adx(E, outline(mesh(new THREE.CapsuleGeometry(0.14, 0.26, 6, 12), sk), th)).position.y = -0.2;
      const br = outline(mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 18), iron), th * 0.6); br.rotation.x = PI / 2; br.position.y = -0.3; E.add(br);
      const fist = outline(mesh(new THREE.SphereGeometry(0.2, 16, 12), sk2), th); fist.position.y = -0.5; E.add(fist);
      for (let i = 0; i < 4; i++) E.add(ball(0.05, sk2, -0.1 + i * 0.065, -0.48, 0.17, th * 0.5, 8));
      Q.arms.push({ S, E, bi, side: s }); }
    Q.pose = (p = {}) => { const fl = p.flex || 0, ro = p.roar || 0;
      for (const a of Q.arms) { a.S.rotation.set(-0.12 * fl, 0, a.side * lerp(0.22, 1.5, fl)); a.E.rotation.set(0, 0, a.side * lerp(-0.12, 2.15, fl)); const b = 0.9 + 0.42 * fl; a.bi.scale.set(b, 1, b); a.bi.position.set(a.side * lerp(-0.05, 0.12, fl), -0.27, 0.06); }
      jaw.rotation.x = 0.5 * ro; Q.mouthIn.scale.y = 0.2 + 1.6 * ro; Hd.rotation.set(-0.25 * ro + (p.nod || 0), p.turn || 0, 0); T.rotation.set(p.lean || 0, p.twist || 0, 0); };
    Q.pose({});
    return Q;
  }

  // ================================================================ set 1: the store-room booth (Paris studio, night 2009 / 2026)
  // x: -1.8 (left) .. 1.8; z: -1.7 (back wall) .. 1.7 (open front). The director at the mic in the middle faces the front; the
  // big monitor on the desk against the back wall behind him (left); his laptop and the clay maquette on a rolling cart at his
  // left hand (+x); the folding chair «RESERVADO» at his right; the BASURA bin by the desk; the door ajar in the back wall (right)
  // onto the animation floor
  const BX = {};
  const BW = (x, y, z) => W3('box', x, y, z);
  { const g = G.box;
    const quilt = (rx, ry) => toonMat('#ffffff', { map: rtex(256, 256, quiltDraw('#8a9098', 'rgba(40,44,52,0.55)'), rx, ry) });
    const egg = (rx, ry) => toonMat('#ffffff', { map: rtex(256, 256, eggDraw('#a8a094'), rx, ry) });
    g.add(flat(3.7, 3.5, toonMat('#ffffff', { map: rtex(128, 128, speckDraw('#5a524a', 3, 0.06), 3, 3) }), 0, 0, 0));
    // the back wall in pieces round the door (door: x 0.78..1.62, h 2.05)
    const bw = (x0, x1, y0, y1, m) => { const p2 = mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.1), m); p2.position.set((x0 + x1) / 2, (y0 + y1) / 2, -1.75); g.add(p2); return p2; };
    bw(-1.85, 0.78, 0, 2.7, quilt(3, 2.2)); bw(1.62, 1.85, 0, 2.7, quilt(0.3, 2.2)); bw(0.78, 1.62, 2.05, 2.7, quilt(0.8, 0.6));
    for (const s of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(0.1, 2.7, 3.5), quilt(3, 2.2)); w.position.set(s * 1.85, 1.35, 0); g.add(w); }
    const ceil = mesh(new THREE.BoxGeometry(3.8, 0.1, 3.5), toonMat('#3a3c40')); ceil.position.set(0, 2.75, 0); g.add(ceil); BX.ceil = ceil;
    // egg-carton foam panels
    const eggP = (w, h, x, y, z, ry) => { const p2 = mesh(new THREE.BoxGeometry(w, h, 0.05), egg(w / 0.6, h / 0.6)); p2.position.set(x, y, z); p2.rotation.y = ry; g.add(p2); return p2; };
    eggP(0.7, 0.5, -0.45, 2.3, -1.68, 0); eggP(1.1, 1.0, -1.78, 1.65, -0.2, PI / 2); eggP(0.6, 0.6, -1.78, 1.9, 0.9, PI / 2); eggP(0.8, 0.9, 1.78, 1.7, 0.7, -PI / 2);
    // the door ajar (hinged on its right jamb) and its frame; the animation floor beyond
    const jm = toonMat('#4a4038');
    for (const s of [-1, 1]) g.add(box(0.07, 2.1, 0.14, jm, 1.2 + s * 0.455, 1.05, -1.72, 0.006));
    g.add(box(0.98, 0.07, 0.14, jm, 1.2, 2.08, -1.72, 0.006));
    BX.hinge = new THREE.Group(); BX.hinge.position.set(1.6, 0, -1.7); g.add(BX.hinge);
    BX.hinge.add(box(0.82, 2.02, 0.05, '#6a7078', -0.41, 1.01, 0, 0.008));
    BX.hinge.add(ball(0.035, '#d8c070', -0.74, 1.0, 0.05, 0.003, 10));
    textPlane(BX.hinge, (c, W, H) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8322a'; c.lineWidth = 10; c.strokeRect(6, 6, W - 12, H - 12); fitLetter(c, 'SILENCIO', W / 2, H * 0.42, W * 0.84, H * 0.36, '#c8322a', CH); fitLetter(c, 'GRABANDO', W / 2, H * 0.76, W * 0.7, H * 0.2, '#1a1a1a', CH, 800); }, 0.5, 0.26, -0.41, 1.55, 0.03);
    BX.door = (a) => { BX.hinge.rotation.y = a; };
    BX.door(0.55);
    const FL = new THREE.Group(); FL.position.set(0, 0, -1.8); g.add(FL); BX.floor2 = FL;
    FL.add(flat(6, 9, '#6a6e78', 1.5, 0.005, -4.5));
    const fc = mesh(new THREE.BoxGeometry(6, 0.1, 9), toonMat('#c8ccd4')); fc.position.set(1.5, 3.0, -4.5); FL.add(fc);
    for (const s of [-1, 1]) { const fw = mesh(new THREE.BoxGeometry(0.1, 3, 9), toonMat('#b8bcc8')); fw.position.set(1.5 + s * 3, 1.5, -4.5); FL.add(fw); }
    const fb = mesh(new THREE.BoxGeometry(6, 3, 0.1), toonMat('#b8bcc8')); fb.position.set(1.5, 1.5, -9); FL.add(fb);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) adx(FL, plane(1.2, 0.3, emis('#e8f0ff', 1.6), 0.5 + j * 2.2, 2.94, -1.5 - i * 2.1)).rotation.x = PI / 2;
    BX.floorScreens = [];
    const scrCols = ['#7ad0f0', '#ffb43a', '#a6e03a', '#f7891f', '#c8a0ff', '#7ad0f0', '#ff8a6a', '#ffe04a'];
    for (let row = 0; row < 3; row++) for (let k = 0; k < 3; k++) { const x = 0.2 + k * 1.35, z = -1.4 - row * 2.2;
      FL.add(box(1.1, 0.06, 0.6, '#8a7a64', x, 0.76, z, 0.005)); for (const s of [-1, 1]) FL.add(box(0.05, 0.74, 0.5, '#4a4a52', x + s * 0.5, 0.38, z, 0.004));
      for (const s of [-1, 1]) { const m = plane(0.42, 0.26, new THREE.MeshBasicMaterial({ color: new THREE.Color(scrCols[(row * 3 + k + (s > 0 ? 1 : 0)) % 8]).multiplyScalar(1.15), toneMapped: false, transparent: true, opacity: 0.95 }), x + s * 0.23, 1.06, z + 0.12); FL.add(m); BX.floorScreens.push(m); FL.add(box(0.46, 0.3, 0.03, '#1a1a1e', x + s * 0.23, 1.06, z + 0.1, 0.003)); }
      FL.add(box(0.42, 0.04, 0.42, '#2a2a30', x, 0.46, z + 0.55, 0.004)); }
    BX.floorL = new THREE.PointLight('#cfe0ff', 2.4, 7, 1.4); BX.floorL.position.set(1.2, 2.4, -2.0); FL.add(BX.floorL);
    // the desk against the back wall: the big flat monitor on a stand between two small speakers, a mug, storyboards, cables
    const DESK = { x: -0.62, z: -1.38, w: 2.3, d: 0.6, y: 0.76 }; BX.DESK = DESK;
    g.add(box(DESK.w, 0.05, DESK.d, '#b8946a', DESK.x, DESK.y - 0.025, DESK.z, 0.008));
    for (const s of [-1, 1]) for (const zz of [-1, 1]) g.add(box(0.05, DESK.y - 0.05, 0.05, '#3a3a40', DESK.x + s * (DESK.w / 2 - 0.06), (DESK.y - 0.05) / 2, DESK.z + zz * (DESK.d / 2 - 0.05), 0.004));
    const MON = { x: -0.45, y: 1.66, z: -1.5, w: 1.16, h: 0.66, ry: 0.06 }; BX.MON = MON;
    const mg = new THREE.Group(); mg.position.set(MON.x, MON.y, MON.z); mg.rotation.y = MON.ry; g.add(mg); BX.monG = mg;
    mg.add(box(MON.w + 0.08, MON.h + 0.08, 0.06, '#18181c', 0, 0, -0.035, 0.008));
    mg.add(box(0.08, 0.66, 0.06, '#2a2a30', 0, -0.6, -0.08, 0.005)); mg.add(box(0.36, 0.03, 0.22, '#2a2a30', 0, -MON.y + DESK.y + 0.015, -0.02, 0.005));
    BX.mon = screen(mg, MON.w, MON.h, 0, 0, 0.0, 0, 640, 0.9);
    BX.monL = new THREE.PointLight('#bfe4ff', 1.6, 4.5, 1.5); BX.monL.position.set(MON.x - 0.1, MON.y - 0.1, MON.z + 0.22); g.add(BX.monL);
    BX.spk = [-1, 1].map((s) => { const sg = new THREE.Group(); sg.position.set(MON.x + s * 0.8, DESK.y, -1.4); sg.rotation.y = -s * 0.2; g.add(sg); sg.add(rbox(0.2, 0.3, 0.2, 0.02, '#26262c', 0, 0.15, 0, 0.005));
      const cone = cylM(0.065, 0.065, 0.02, '#4a4a52', 0, 0.12, 0.1, 0.003, 18); cone.rotation.x = PI / 2; sg.add(cone); const tw = cylM(0.025, 0.025, 0.02, '#4a4a52', 0, 0.24, 0.1, 0.002, 12); tw.rotation.x = PI / 2; sg.add(tw); sg.cone = cone; return sg; });
    // the mug (steaming), a pile of storyboards, a keyboard, cables
    BX.mug = cylM(0.045, 0.04, 0.1, '#e8e2d4', 0.25, DESK.y + 0.05, -1.22, 0.003, 14); g.add(BX.mug); adx(BX.mug, mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), toonMat('#e8e2d4'))).position.set(0.05, 0, 0);
    BX.mug.add(cylM(0.04, 0.04, 0.005, '#5a3a1e', 0, 0.042, 0, 0, 12));
    for (let i = 0; i < 4; i++) adx(g, box(0.3, 0.006, 0.21, i % 2 ? '#f4f0e4' : '#ece6d4', -1.45 + 0.02 * i, DESK.y + 0.004 + i * 0.006, -1.3 + 0.01 * i, 0.002)).rotation.y = 0.1 * (i - 1.5);
    g.add(box(0.36, 0.014, 0.13, '#2a2a30', MON.x, DESK.y + 0.007, -1.17, 0.003));
    for (let i = 0; i < 3; i++) g.add(tube(V(-0.4 + i * 0.12, DESK.y + 0.005, -1.6), V(-0.2 + i * 0.3, 0.01, -1.0 + i * 0.25), 0.008, '#1a1a1e', 0.002, 6));
    // the rolling cart at the director's left hand: the 2009 laptop (thick, silver, a CD tray on its side), a mouse
    const CART = { x: 0.86, z: -0.42, y: 0.9, ry: -0.47 }; BX.CART = CART;
    const ct = new THREE.Group(); ct.position.set(CART.x, 0, CART.z); ct.rotation.y = CART.ry; g.add(ct); BX.cart = ct;
    ct.add(box(0.62, 0.035, 0.46, '#5a6068', 0, CART.y - 0.018, 0, 0.005)); ct.add(box(0.58, 0.03, 0.42, '#5a6068', 0, 0.22, 0, 0.004));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { ct.add(cylM(0.014, 0.014, CART.y - 0.06, '#8a9098', sx * 0.27, (CART.y - 0.06) / 2 + 0.06, sz * 0.19, 0.003, 8)); ct.add(ball(0.035, '#1a1a1e', sx * 0.27, 0.035, sz * 0.19, 0.003, 10)); }
    for (let i = 0; i < 3; i++) ct.add(box(0.2, 0.05, 0.28, ['#c8322a', '#3a7ac8', '#e8e4dc'][i], -0.15 + i * 0.05, 0.27 + i * 0.05, 0.02, 0.003));
    const lg = new THREE.Group(); lg.position.set(0.08, CART.y, 0.02); ct.add(lg); BX.lapG = lg;
    lg.add(box(0.4, 0.03, 0.28, '#b8bcc4', 0, 0.015, 0, 0.004));
    const kb = textPlane(lg, (c, W, H) => { c.fillStyle = '#2a2a30'; c.fillRect(0, 0, W, H); c.fillStyle = '#4a4a52'; for (let i = 0; i < 4; i++) for (let j = 0; j < 12; j++) c.fillRect(8 + j * 20, 8 + i * 22, 17, 18); c.fillStyle = '#5a5a62'; c.fillRect(W * 0.35, H * 0.78, W * 0.3, H * 0.16); }, 0.36, 0.16, 0, 0.032, 0.03);
    kb.rotation.x = -PI / 2;
    const lid = new THREE.Group(); lid.position.set(0, 0.03, -0.14); lid.rotation.x = -0.32; lg.add(lid); BX.lapLid = lid;
    lid.add(box(0.4, 0.27, 0.015, '#b8bcc4', 0, 0.135, -0.004, 0.004));
    BX.lap = screen(lid, 0.36, 0.225, 0, 0.14, 0.006, 0, 384, 0.95);
    BX.tray = box(0.12, 0.008, 0.12, '#2a2a30', 0.2, 0.016, 0.02, 0.002); BX.tray.rotation.y = PI / 2; lg.add(BX.tray);
    BX.mouse = new THREE.Group(); BX.mouse.position.set(-0.2, CART.y, 0.12); ct.add(BX.mouse); { const ms2 = outline(mesh(new THREE.SphereGeometry(0.035, 14, 10), toonMat('#e8e8ec')), 0.003); ms2.scale.set(0.85, 0.5, 1.3); ms2.position.y = 0.015; BX.mouse.add(ms2); }
    BX.MAQ0 = [-0.18, -0.1];   // the maquette's spot on the cart (cart local x, z)
    // the BASURA bin (metal mesh, a paper sign taped on), between the director and the desk
    const BIN = { x: -0.5, z: -0.86, h: 0.42, r: 0.17 }; BX.BIN = BIN;
    const bg = new THREE.Group(); bg.position.set(BIN.x, 0, BIN.z); bg.rotation.y = 0.25; g.add(bg); BX.binG = bg;
    adx(bg, outline(mesh(new THREE.CylinderGeometry(BIN.r, BIN.r * 0.82, BIN.h, 22, 1, true), toonMat('#9aa0a8', { side: THREE.DoubleSide })), 0.006)).position.y = BIN.h / 2;
    bg.add(cylM(BIN.r * 0.82, BIN.r * 0.82, 0.01, '#6a6e74', 0, 0.005, 0, 0.003, 18));
    const rim = adx(bg, outline(mesh(new THREE.TorusGeometry(BIN.r, 0.012, 6, 24), toonMat('#7a7e86')), 0.003)); rim.rotation.x = PI / 2; rim.position.y = BIN.h;
    for (let i = 0; i < 3; i++) bg.add(ball(0.06, '#f4f0e4', -0.05 + i * 0.05, BIN.h - 0.1, -0.03 * i, 0.003, 8));
    const bsign = textPlane(bg, (c, W, H) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); fitLetter(c, 'BASURA', W / 2, H / 2 + 2, W * 0.86, H * 0.6, '#c8322a', CH); }, 0.24, 0.09, 0, 0.26, BIN.r * 0.93 + 0.01);
    bsign.rotation.x = -0.12;
    // the mic: a stand, the shock mount, a fat condenser capsule; the home-made pop filter (a coat-hanger hoop with a stocking)
    const MIC = { x: -0.1, z: -0.29, y: 1.36, ry: -0.84 }; BX.MIC = MIC;
    const ms = new THREE.Group(); ms.position.set(MIC.x, 0, MIC.z); ms.rotation.y = MIC.ry; g.add(ms); BX.micStand = ms;
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; ms.add(tube(V(0, 0.08, 0), V(Math.cos(a) * 0.3, 0.01, Math.sin(a) * 0.3), 0.012, '#2a2a30', 0.003, 6)); }
    BX.pole = cylM(0.014, 0.014, MIC.y - 0.12, '#3a3a42', 0, (MIC.y - 0.12) / 2, 0, 0.003, 8); ms.add(BX.pole);
    BX.knob = ball(0.028, '#c8322a', 0.02, 1.0, 0, 0.003, 10); ms.add(BX.knob);
    BX.mic = new THREE.Group(); BX.mic.position.set(0, MIC.y, 0); ms.add(BX.mic);
    BX.mic.add(outline(mesh(new THREE.TorusGeometry(0.075, 0.008, 6, 20), toonMat('#2a2a30')), 0.002));
    BX.mic.add(cylM(0.042, 0.042, 0.17, '#c8ccd4', 0, 0.02, 0, 0.004, 18)); BX.mic.add(ball(0.043, toonMat('#ffffff', { map: rtex(32, 32, (c, W, H) => { c.fillStyle = '#9aa0a8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#5a5e66'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 4, 0); c.lineTo(i * 4, H); c.stroke(); c.beginPath(); c.moveTo(0, i * 4); c.lineTo(W, i * 4); c.stroke(); } }, 2, 2) }), 0, 0.11, 0, 0.004, 16));
    BX.mic.add(ball(0.012, '#e8b040', 0, 0.03, 0.043, 0, 8));
    BX.pop = new THREE.Group(); BX.pop.position.set(0, MIC.y + 0.05, -0.15); ms.add(BX.pop);
    BX.pop.add(outline(mesh(new THREE.TorusGeometry(0.1, 0.006, 6, 24), toonMat('#b8bcc4')), 0.002));
    BX.pop.add(mesh(new THREE.CircleGeometry(0.098, 24), new THREE.MeshToonMaterial({ color: '#2a2224', transparent: true, opacity: 0.5, side: THREE.DoubleSide, gradientMap: HM.body.gradientMap, depthWrite: false })));
    ms.add(tube(V(0, MIC.y - 0.1, 0), V(0, MIC.y - 0.05, -0.08), 0.006, '#b8bcc4', 0.002, 6)); ms.add(tube(V(0, MIC.y - 0.05, -0.08), V(0, MIC.y - 0.04, -0.15), 0.006, '#b8bcc4', 0.002, 6));
    // the folding chair at the director's right, kept for the real voice: a tent card «RESERVADO» on the seat
    const CHR = { x: -0.66, z: -0.3, ry: 0.45 }; BX.CHR = CHR;
    const cg = new THREE.Group(); cg.position.set(CHR.x, 0, CHR.z); cg.rotation.y = CHR.ry; g.add(cg); BX.chair = cg;
    const mt = toonMat('#4a5058');
    for (const s of [-1, 1]) { cg.add(tube(V(s * 0.2, 0, 0.2), V(s * 0.2, 0.9, -0.2), 0.014, mt, 0.003, 6)); cg.add(tube(V(s * 0.2, 0, -0.2), V(s * 0.2, 0.46, 0.15), 0.014, mt, 0.003, 6)); }
    cg.add(box(0.44, 0.03, 0.38, '#6a7078', 0, 0.46, 0.0, 0.005)); adx(cg, box(0.42, 0.18, 0.025, '#6a7078', 0, 0.8, -0.17, 0.005)).rotation.x = -0.25;
    const tentDraw = (c, W, H) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a1a1a'; c.lineWidth = 6; c.strokeRect(5, 5, W - 10, H - 10); fitLetter(c, 'RESERVADO', W / 2, H * 0.42, W * 0.86, H * 0.42, '#c8322a', CH); fitLetter(c, 'voz de verdad', W / 2, H * 0.78, W * 0.8, H * 0.2, '#3a3a3a', CH, 700); };
    BX.tent = new THREE.Group(); BX.tent.position.set(0.04, 0.475, 0.06); cg.add(BX.tent);
    for (const s of [-1, 1]) { const tp = textPlane(BX.tent, tentDraw, 0.3, 0.14, 0, 0.065, s * 0.03, s > 0 ? 0 : PI, 256); tp.rotation.x = s * 0.42; tp.material.side = THREE.DoubleSide; }
    BX.chairPhones = new THREE.Group(); { const P2 = BX.chairPhones; P2.add(outline(mesh(new THREE.TorusGeometry(0.11, 0.014, 6, 20, PI), toonMat('#2a2a30')), 0.003)); for (const s of [-1, 1]) { const cp = cylM(0.05, 0.05, 0.04, '#2a2a30', s * 0.11, -0.01, 0, 0.003, 14); cp.rotation.z = PI / 2; P2.add(cp); adx(P2, cylM(0.032, 0.032, 0.01, '#c8322a', s * 0.135, -0.01, 0, 0.002, 12)).rotation.z = PI / 2; } }
    prop(BX.chairPhones);
    // dust (2026)
    BX.dust26 = new THREE.Group(); cg.add(BX.dust26);
    BX.dust26.add(box(0.44, 0.006, 0.38, toonMat('#c8c2b4', { transparent: true, opacity: 0.85 }), 0, 0.478, 0, 0));
    // the hanging bulb (swings) in front of the director, a shelf with paint pots and cable rolls, a broom and a mop in the corner
    BX.bulb = K.lamp(g, { kind: 'pendant', x: 0.15, y: 2.3, z: 0.55, drop: 0.42, shade: '#3a3a40', color: '#ffc880', power: 1.25, sway: 0, light: { intensity: 2.4, distance: 5.5 } });
    BX.bulb.shade.visible = false;
    const shf = new THREE.Group(); shf.position.set(1.72, 0, 0.55); shf.rotation.y = -PI / 2; g.add(shf);
    for (const y of [1.25, 1.7]) shf.add(box(1.0, 0.03, 0.28, '#8a6a48', 0, y, 0.12, 0.004));
    for (let i = 0; i < 5; i++) { shf.add(cylM(0.07, 0.07, 0.13, ['#c8322a', '#3a7ac8', '#f0c030', '#2fae5a', '#e8e4dc'][i], -0.38 + i * 0.18, 1.335, 0.12, 0.003, 14)); }
    for (let i = 0; i < 3; i++) { const r = outline(mesh(new THREE.TorusGeometry(0.08, 0.03, 8, 16), toonMat(['#1a1a1e', '#c8322a', '#2a6ac8'][i])), 0.003); r.position.set(-0.3 + i * 0.26, 1.81, 0.12); shf.add(r); }
    const brm = new THREE.Group(); brm.position.set(-1.68, 0, 1.05); brm.rotation.z = -0.12; g.add(brm); brm.add(cylM(0.015, 0.015, 1.35, '#c8a060', 0, 0.75, 0, 0.003, 6)); brm.add(box(0.26, 0.1, 0.06, '#c8322a', 0, 0.06, 0, 0.004));
    const mop = new THREE.Group(); mop.position.set(-1.7, 0, 0.75); mop.rotation.z = -0.18; g.add(mop); mop.add(cylM(0.015, 0.015, 1.35, '#3a7ac8', 0, 0.78, 0, 0.003, 6)); mop.add(cylM(0.1, 0.13, 0.14, '#e8e4dc', 0, 0.07, 0, 0.004, 12));
    // a poster of the helpers' model sheet on the left wall; a wall clock (2026 only) on the back wall
    textPlane(g, (c, W, H) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, W, H); fitLetter(c, 'HOJA DE MODELO · AYUDANTES', W / 2, H * 0.08, W * 0.9, H * 0.06, '#1a1a1a', CH); for (let i = 0; i < 3; i++) henchArt(c, W * (0.2 + i * 0.3), H * 0.92, H * 0.62, { h: [1, 1.15, 0.85][i], w: [1, 0.9, 1.15][i], ant: i + 1, arms: ['down', 'wave', 'belly'][i], mouth: [0, 0.4, 0][i] }); }, 0.62, 0.8, -1.78, 1.5, 0.75, PI / 2, 256);
    BX.clock = new THREE.Group(); BX.clock.position.set(0.3, 2.25, -1.67); g.add(BX.clock);
    adx(BX.clock, cylM(0.15, 0.15, 0.04, '#f4f0e4', 0, 0, 0, 0.005, 24)).rotation.x = PI / 2;
    BX.hands = [0, 1].map((i) => { const h2 = new THREE.Group(); h2.position.z = 0.025; BX.clock.add(h2); h2.add(box(0.012, i ? 0.12 : 0.085, 0.006, '#1a1a1a', 0, i ? 0.055 : 0.04, 0, 0)); return h2; });
    BX.webs = [[-1.75, 2.55, -1.65, 0], [1.75, 2.55, -1.2, -PI / 2], [-1.75, 2.55, 1.3, PI / 2]].map(([x, y, z, ry]) => { const m = plane(0.7, 0.7, new THREE.MeshBasicMaterial({ map: TEX.web, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(0, ry, PI); g.add(m); return m; });
    BX.webChair = plane(0.42, 0.42, new THREE.MeshBasicMaterial({ map: TEX.web, transparent: true, depthWrite: false, side: THREE.DoubleSide })); BX.webChair.position.set(0.2, 0.68, -0.16); BX.webChair.rotation.set(-0.25, 0, PI / 2); cg.add(BX.webChair);
    BX.lap26 = new THREE.Group(); BX.lap26.position.copy(lg.position); ct.add(BX.lap26);
    BX.lap26.add(box(0.36, 0.015, 0.25, '#3a3c44', 0, 0.008, 0, 0.003)); const l26 = new THREE.Group(); l26.position.set(0, 0.015, -0.125); l26.rotation.x = -0.3; BX.lap26.add(l26); l26.add(box(0.36, 0.24, 0.008, '#3a3c44', 0, 0.12, -0.002, 0.003)); BX.lap26s = screen(l26, 0.33, 0.21, 0, 0.12, 0.005, 0, 256, 0.95);
    // the clay maquette of a helper (lives on the cart next to the laptop)
    BX.maq = mkHench({ ant: 1, th: 0.005, base: true }); prop(BX.maq.g); BX.maq.i = 0;
    // the CD, the flip phone, the sticker, a feather duster, a banana
    BX.cd = prop(new THREE.Group()); { const d2 = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.003, 36), toonMat('#ffffff', { map: tex(512, 512, (c, W, H) => { c.fillStyle = '#dfe6ee'; c.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { c.fillStyle = ['rgba(255,190,235,0.6)', 'rgba(185,235,255,0.6)', 'rgba(235,255,185,0.6)'][i % 3]; c.beginPath(); c.moveTo(W / 2, H / 2); c.arc(W / 2, H / 2, W / 2, i, i + 0.5); c.fill(); }
      c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.43, 0, 7); c.fill(); fitLetter(c, 'VOZ DE', W / 2, H * 0.28, W * 0.56, H * 0.19, '#c8201a', CH); fitLetter(c, 'PRUEBA', W / 2, H * 0.72, W * 0.62, H * 0.2, '#c8201a', CH); c.fillStyle = '#4a4a52'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.07, 0, 7); c.fill(); c.fillStyle = '#e8e8ec'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.035, 0, 7); c.fill(); }) }));
      BX.cd.add(outline(d2, 0.002)); }
    BX.phone = prop(new THREE.Group()); { BX.phone.add(box(0.066, 0.116, 0.018, '#dfe4ec', 0, 0, 0, 0.003)); BX.phoneS = screen(BX.phone, 0.05, 0.075, 0, 0.008, 0.0095, 0, 128, 1); BX.phone.add(box(0.066, 0.075, 0.014, '#c2c8d4', 0, -0.098, 0.004, 0.003)); }
    BX.sticker = prop(new THREE.Group()); textPlane(BX.sticker, (c, W, H) => { c.fillStyle = '#e8323a'; c.beginPath(); c.roundRect(2, 2, W - 4, H - 4, 14); c.fill(); c.strokeStyle = '#fffaf0'; c.lineWidth = 6; c.beginPath(); c.roundRect(10, 10, W - 20, H - 20, 10); c.stroke(); fitLetter(c, 'VOZ', W / 2, H * 0.33, W * 0.7, H * 0.32, '#fffaf0', CH); fitLetter(c, 'PROVISIONAL', W / 2, H * 0.7, W * 0.84, H * 0.24, '#fffaf0', CH); }, 0.22, 0.13, 0, 0, 0, 0, 256, true);
    BX.wad = prop(new THREE.Group()); { const wg = new THREE.IcosahedronGeometry(0.075, 1), wp = wg.attributes.position; for (let i = 0; i < wp.count; i++) { const k = 0.82 + 0.36 * hash(Math.round((wp.getX(i) * 31 + wp.getY(i) * 57 + wp.getZ(i) * 83) * 10), 5); wp.setXYZ(i, wp.getX(i) * k, wp.getY(i) * k, wp.getZ(i) * k); } wg.computeVertexNormals(); BX.wad.add(outline(mesh(wg, toonMat('#f03a3a')), 0.007)); for (let i = 0; i < 4; i++) { const st = box(0.05, 0.012, 0.012, '#fffaf0', 0.05 * Math.cos(i * 1.7), 0.045 * Math.sin(i * 2.3), 0.055 * Math.sin(i * 1.7 + 0.6), 0); st.rotation.set(i, i * 2, i * 0.7); BX.wad.add(st); } }
    BX.duster = prop(new THREE.Group()); { BX.duster.add(cylM(0.006, 0.006, 0.16, '#8a5a2a', 0, 0.08, 0, 0.001, 6)); for (let i = 0; i < 7; i++) { const f2 = outline(mesh(new THREE.ConeGeometry(0.025, 0.08, 6), toonMat(['#e8a0c0', '#ffd0e0', '#c87aa0'][i % 3])), 0.002); f2.position.set(0.02 * Math.cos(i), 0.18 + 0.01 * (i % 3), 0.02 * Math.sin(i)); f2.rotation.set(Math.sin(i) * 0.6, 0, Math.cos(i) * 0.6); BX.duster.add(f2); } }
    BX.banana = prop(new THREE.Group()); { const pts = []; for (let i = 0; i <= 12; i++) { const a = -0.7 + i / 12 * 1.4; pts.push(V(Math.sin(a) * 0.12, Math.cos(a) * 0.12 - 0.12, 0)); } const bn = outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.022, 8), toonMat('#f6d43a')), 0.002); BX.banana.add(bn); BX.banana.add(ball(0.012, '#5a3a1e', pts[0].x, pts[0].y, 0, 0.001, 6)); }
  }
  const DIRP = [0.25, -0.62];   // the director's mark at the mic (box)
  const monW = (u = 0.5, v = 0.5) => { BX.monG.updateMatrixWorld(true); return BX.monG.localToWorld(V((u - 0.5) * BX.MON.w, (0.5 - v) * BX.MON.h, 0.01)); };
  const lapW = (u = 0.5, v = 0.5) => { BX.lapLid.updateMatrixWorld(true); return BX.lapLid.localToWorld(V((u - 0.5) * 0.36, 0.14 + (0.5 - v) * 0.225, 0.01)); };
  const lapL = (x, y, z) => { BX.lapG.updateMatrixWorld(true); return BX.lapG.localToWorld(V(x, y, z)); };
  const cartW = (x, y, z) => { BX.cart.updateMatrixWorld(true); return BX.cart.localToWorld(V(x, y, z)); };
  const chairW = (x, y, z) => { BX.chair.updateMatrixWorld(true); return BX.chair.localToWorld(V(x, y, z)); };
  const binTop = () => BW(BX.BIN.x, BX.BIN.h, BX.BIN.z);

  // ---- the booth monitor: the animation software with the three helpers (our design). mode: 'hook' | 'gibber' | 'cover' | 'tiny' |
  // 'sad' | 'peek' | 'look' | 'joy' | 'end'; k: the action; m: mouth (the director's, synced)
  const BOX3 = [{ x: 0.24, h: 1, w: 1, ant: 1 }, { x: 0.5, h: 1.15, w: 0.92, ant: 2 }, { x: 0.76, h: 0.86, w: 1.14, ant: 3 }];
  const monDraw = (c, W, H, o) => { const t = o.t, mode = o.mode, [vx, vy, vw, vh] = appFrame(c, W, H, { t, rec: o.rec ?? true, title: o.title || 'ayudantes_prueba_voz_v03' });
    c.save(); c.beginPath(); c.rect(vx, vy, vw, vh); c.clip();
    const gy = vy + vh * 0.9, S = vh * 0.62;
    if (mode === 'hook' || mode === 'end') {
      // the three run and jump at the lens, shouting; the middle one splats against the glass and slides down
      const a = o.k, SPL = o.splat ?? 0.6, SLD = o.slide ?? 1.9;   // seconds into the action; the splat; the slide
      const SP2 = o.splat2 ?? 1e9, order = [0, 2, 1];   // the second splat (the short wide one)
      for (const i of order) { const B2 = BOX3[i], d0 = i === 1 ? 0.0 : 0.08, dur = i === 1 ? SPL : 1.0, jp = clamp01((a - d0) / dur), near = i === 1 ? jp * jp : 0.6 * smooth(jp);
        const sc = lerp(0.7, i === 1 ? 2.6 : 1.3, near), hop = Math.abs(Math.sin((a - d0) * (i === 1 ? 5 : 7.5))) * vh * 0.12 * (1 - near * 0.6);
        const x = vx + vw * lerp(B2.x, i === 1 ? 0.5 : B2.x + (i ? 0.1 : -0.1), near), y = gy + vh * 0.25 * near - hop;
        if ((i === 1 && a > SPL) || (i === 2 && a > SP2)) continue;
        const run = i === 2 ? clamp01((a - (SP2 - 0.5)) / 0.5) : 0, r2 = run * run, back = i === 0 ? sstep(SP2 + 0.05, SP2 + 0.35, a) : 0;   // its run-up; the third peeks between the two
        const laugh = i !== 1 && a > SPL + 0.25 && run <= 0;
        henchArt(c, lerp(lerp(x, vx + vw * 0.66, r2), vx + vw * 0.47, back), y + vh * 0.34 * r2 - vh * 0.2 * Math.sin(PI * run) - back * vh * (0.36 + 0.16 * Math.abs(Math.sin(a * 8))), S * lerp(sc, 2.5, r2), { h: B2.h, w: B2.w, ant: B2.ant, mouth: laugh ? 0.7 + 0.25 * Math.sin(a * 22 + i) : 0.35 + 0.6 * Math.abs(Math.sin((a + i) * 11)), arms: laugh ? (back > 0.5 ? 'cheer' : 'belly') : i === 1 || run > 0 ? 'up' : 'cheer', look: laugh ? [i ? -0.7 : 0.7, -0.3] : [0, 0.1], lid: laugh ? 0.55 : 0.05, tilt: laugh ? -0.2 : 0, antA: 0.3 * Math.sin(a * 9 + i), sq: laugh ? 0.12 * Math.sin(a * 24 + i) : -0.1 * Math.sin(a * 15 + i), rot: laugh ? (i ? 0.12 : -0.12) * Math.sin(a * 12) : 0 });
      }
      if (a > SPL) { // the splat: pressed flat on the glass (big, wide), then sliding down slowly
        const u = a - SPL, slide = smooth(clamp01((a - SLD) / 2.0)), sq = 0.55 * (1 - 0.3 * smooth(clamp01(u / 0.2))), k2 = sstep(SP2, SP2 + 0.1, a), w2 = a > SP2 ? wob(a - SP2, 6, 0.18) : 0;
        c.save(); c.globalAlpha = 1; henchArt(c, vx + vw * (0.5 - 0.2 * k2), vy + vh * (1.42 + 0.55 * slide), vh * 1.55, { h: 1.15, w: 0.92, ant: 2, sq: sq + 0.25 * w2, mouth: 0.25 + 0.25 * k2, mw: 1.25, arms: 'wide', lid: lerp(0.35, 0.15, k2), look: [0.8 * k2, 0], big: 1.15, rot: -0.1 * k2 + 0.06 * w2 }); c.restore();
        if (a > SP2) { const v = a - SP2, s2 = smooth(clamp01((v - 0.45) / 1.6)), q2 = 0.6 * (1 - 0.35 * smooth(clamp01(v / 0.2))); henchArt(c, vx + vw * 0.73, vy + vh * (1.36 + 0.4 * s2), vh * 1.5, { h: 0.86, w: 1.14, ant: 3, sq: q2, mouth: 0.4, mw: 1.2, arms: 'wide', lid: 0.1, look: [0, 0], big: 1.2, rot: 0.1 }); }
        c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(vx + vw * 0.2, vy + vh * 0.1); c.lineTo(vx + vw * 0.32, vy + vh * 0.04); c.stroke();
        if (u > 0.4) { c.fillStyle = 'rgba(247,137,31,0.25)'; c.fillRect(vx + vw * 0.38, vy, vw * 0.24, vh * 0.55 * slide); }
      }
    } else {
      // the three in a row, facing out; poses by mode
      for (let i = 0; i < 3; i++) { const B2 = BOX3[i], x = vx + vw * B2.x, ph = t * 2.2 + i * 1.3; let p = { h: B2.h, w: B2.w, ant: B2.ant, antA: 0.25 * Math.sin(t * 3 + i * 2), look: [0, 0], lid: 0.2, arms: 'down', mouth: 0 }, y = gy;
        if (mode === 'gibber') { const f = o.face || 0; p = { ...p, mouth: o.m, arms: ['wide', 'head', 'up', 'belly'][f % 4], tilt: [0.3, -0.3, 0, 0.2][f % 4], lid: [0.1, 0.45, 0.0, 0.3][f % 4], sq: [0.2, -0.15, 0.1, -0.1][f % 4] * (0.5 + o.m), look: [0, 0], rot: [0.08, -0.1, 0.0, 0.12][f % 4] * (i % 2 ? -1 : 1), mw: 1 + 0.3 * o.m }; y = gy - Math.abs(Math.sin(t * 6 + i)) * vh * 0.04; }
        else if (mode === 'cover') { const k = o.k; p = { ...p, arms: k > 0.3 ? 'mouth' : 'up', lid: 0, big: 1 + 0.15 * k, look: [i === 0 ? 0.6 : i === 2 ? -0.6 : 0, -0.2], mouth: k > 0.3 ? 0 : 0.6 }; y = gy - (k < 0.3 ? Math.abs(Math.sin(t * 9 + i)) * vh * 0.06 : 0); }
        else if (mode === 'tiny') { p = { ...p, mouth: o.m, arms: ['wave', 'cheer', 'belly'][i], lid: 0.05, tilt: 0, look: [0, -0.1], sq: 0.08 * Math.sin(t * 10 + i) }; y = gy - Math.abs(Math.sin(t * 5 + i * 1.7)) * vh * 0.07; }
        else if (mode === 'sad') { const k = o.k; p = { ...p, look: [0.75 * k + (i - 1) * 0.1 * (1 - k), -0.75 * k], lid: 0.2 + 0.3 * k, tilt: 0.45 * k, sad: k > 0.4, arms: k > 0.5 ? 'body' : 'down', mouth: 0 }; }
        else if (mode === 'peek' || mode === 'look') { const k = o.k; p = { ...p, look: [-0.9 * k, 0.2 * k], lid: mode === 'look' ? 0.3 : 0.1, arms: mode === 'peek' ? (i === 0 ? 'grab' : 'down') : 'body', rot: -0.22 * k * (mode === 'peek' ? 1 : 0.4), tilt: mode === 'look' ? 0.35 * k : 0, sad: mode === 'look' && k > 0.5 }; }
        else if (mode === 'watch') { const k = o.k || 0; p = { ...p, look: o.look || [0.7, 0.1], lid: 0.25 - 0.2 * k, big: 1 + 0.12 * k, arms: i === 1 ? 'grab' : 'down', antA: 0.2 * Math.sin(t * 3 + i) + 0.4 * k * Math.sin(t * 30), rot: 0.06 * Math.sin(t * 1.5 + i) }; }
        else if (mode === 'joy') { const k = o.k; p = { ...p, mouth: 0.5 + 0.4 * Math.abs(Math.sin(t * 10 + i)), arms: 'cheer', lid: 0, look: [0, -0.3] }; y = gy - Math.abs(Math.sin(t * 7 + i * 2)) * vh * 0.18 * k; }
        else { p.mouth = 0.1; }
        henchArt(c, x, y, S * 0.78 * (p.h > 1.05 ? 1 : 1), p); }
      if (mode === 'tiny' && o.m > 0.2) { c.fillStyle = '#ffffff'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; const bx2 = vx + vw * 0.74, by = vy + vh * 0.12; c.beginPath(); c.ellipse(bx2, by, vw * 0.11, vh * 0.08, 0, 0, 7); c.fill(); c.stroke(); letter(c, '♪ ¡pipí!', bx2, by + 2, vh * 0.07, '#e8501a', CH); }
    }
    c.restore();
    if (o.sticker) { c.save(); c.translate(W * 0.84, H * 0.17); c.rotate(0.12); c.scale(o.sticker, o.sticker); c.fillStyle = '#e8323a'; c.beginPath(); c.roundRect(-W * 0.12, -H * 0.07, W * 0.24, H * 0.14, 10); c.fill(); fitLetter(c, 'VOZ PROVISIONAL', 0, 2, W * 0.21, H * 0.06, '#fffaf0', CH); c.restore(); }
  };
  const monAt = (t, mode, o = {}) => { const key = `${mode}|${q20(o.k ?? 0)}|${q20(o.m ?? 0)}|${o.face ?? 0}|${q20(o.sticker ?? 0)}|${Math.floor(t * 15)}`; BX.mon.d.draw(key, (c, W, H) => monDraw(c, W, H, { ...o, t, mode })); };
  // the laptop: 'wave' (the voice in the editor; p = pitch 0..1 = 0..+6), 'play' (p: playing), 'mail' (k: the send button)
  const lapDraw = (c, W, H, o) => { const t = o.t;
    c.fillStyle = '#e8eaee'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a6ac8'; c.fillRect(0, 0, W, H * 0.09); c.fillStyle = '#fff'; c.font = `700 ${H * 0.055}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    if (o.mode === 'mail') { c.fillText('Correo · Nuevo mensaje', W * 0.03, H * 0.045);
      c.fillStyle = '#1a1a1a'; c.font = `600 ${H * 0.06}px ${FONT}`; c.fillText('Para:  Chris (Santa Mónica)', W * 0.05, H * 0.18); c.fillText('Asunto:  la voz de los bichitos', W * 0.05, H * 0.29);
      c.fillStyle = '#d8dce4'; c.fillRect(W * 0.04, H * 0.36, W * 0.92, 2);
      c.fillStyle = '#fff'; c.strokeStyle = '#8a9ab8'; c.lineWidth = 2; c.beginPath(); c.roundRect(W * 0.06, H * 0.42, W * 0.6, H * 0.14, 8); c.fill(); c.stroke();
      c.fillStyle = '#e8a03a'; c.fillRect(W * 0.08, H * 0.45, H * 0.08, H * 0.08); c.fillStyle = '#1a1a1a'; c.font = `700 ${H * 0.058}px ${MONO}`; c.fillText('prueba_voz_+6.wav', W * 0.08 + H * 0.11, H * 0.49);
      c.fillStyle = '#3a3a3a'; c.font = `500 ${H * 0.055}px ${FONT}`; c.fillText('Es solo de relleno. ¿Qué te parece?', W * 0.06, H * 0.66);
      const k = o.k || 0, bx2 = W * 0.66, by = H * 0.78; c.fillStyle = k > 0.5 ? '#1e4a9a' : '#2a6ad8'; c.beginPath(); c.roundRect(bx2, by + k * 3, W * 0.28, H * 0.14, 10); c.fill(); c.fillStyle = '#fff'; c.font = `900 ${H * 0.075}px ${CH}`; c.textAlign = 'center'; c.fillText(k > 0.95 ? '¡ENVIADO!' : 'ENVIAR', bx2 + W * 0.14, by + H * 0.072 + k * 3);
      if (k > 0.95) { c.fillStyle = 'rgba(46,174,90,0.9)'; c.fillRect(0, H * 0.94, W * Math.min(1, (o.since || 0) * 2), H * 0.06); }
      return; }
    c.fillText('Audio · prueba_voz.wav', W * 0.03, H * 0.045);
    const p = o.p || 0, pk = Math.round(p * 6), pan = o.panel ?? 1;
    c.fillStyle = '#16181e'; c.fillRect(W * 0.03, H * 0.14, W * 0.94, H * 0.5);
    c.strokeStyle = p > 0.5 ? '#ffb43a' : '#5ad08a'; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i <= 200; i++) { const x = W * 0.04 + i / 200 * W * 0.92, f = 0.06 + 0.12 * p, env = 0.4 + 0.6 * Math.abs(Math.sin(i * 0.09)) * Math.abs(Math.sin(i * 0.023 + 1));
      const v = Math.sin(i * f * 9 + t * 4) * env * (1 - 0.35 * p) + (p > 0.3 ? 0.25 * p * Math.sign(Math.sin(i * f * 21)) * env : 0); c.lineTo(x, H * 0.39 + v * H * 0.2); } c.stroke();
    if (o.play != null) { const ph = W * 0.04 + (o.play % 1) * W * 0.92; c.fillStyle = '#ff4a3a'; c.fillRect(ph, H * 0.14, 3, H * 0.5); }
    if (pan < 0.5) { c.fillStyle = '#3a3a3a'; c.font = `600 ${H * 0.055}px ${FONT}`; c.textAlign = 'left'; c.fillText('Efectos  ▸  Tono…', W * 0.05, H * 0.74); return; }
    c.fillStyle = '#1a1a1a'; c.font = `700 ${H * 0.06}px ${FONT}`; c.textAlign = 'left'; c.fillText('Tono', W * 0.05, H * 0.74);
    c.fillStyle = '#b8bcc8'; c.fillRect(W * 0.22, H * 0.73, W * 0.56, H * 0.02); for (let i = 0; i <= 6; i++) c.fillRect(W * 0.22 + i / 6 * W * 0.56, H * 0.7, 2, H * 0.08);
    const kx = W * 0.22 + p * W * 0.56; c.fillStyle = '#3a6ac8'; c.beginPath(); c.roundRect(kx - W * 0.02, H * 0.68, W * 0.04, H * 0.12, 5); c.fill(); c.strokeStyle = '#1a2a5a'; c.lineWidth = 2; c.stroke();
    c.fillStyle = pk >= 6 ? '#e8501a' : '#1a1a1a'; c.font = `900 ${H * (pk >= 6 ? 0.1 : 0.07)}px ${CH}`; c.textAlign = 'center'; c.fillText(`+${pk}`, W * 0.88, H * 0.745);
    c.fillStyle = o.play != null ? '#e8501a' : '#2fae5a'; c.beginPath(); if (o.play != null) { c.fillRect(W * 0.07, H * 0.86, W * 0.025, H * 0.08); c.fillRect(W * 0.105, H * 0.86, W * 0.025, H * 0.08); } else { c.moveTo(W * 0.07, H * 0.85); c.lineTo(W * 0.13, H * 0.9); c.lineTo(W * 0.07, H * 0.95); c.fill(); }
    c.fillStyle = '#3a3a3a'; c.font = `600 ${H * 0.05}px ${FONT}`; c.textAlign = 'left'; c.fillText(o.play != null ? 'Reproduciendo…' : 'Reproducir', W * 0.16, H * 0.9);
  };
  const lapAt = (t, mode, o = {}) => { const key = `${mode}|${q20(o.p ?? 0)}|${q20(o.k ?? 0)}|${(o.panel ?? 1) < 0.5 ? 0 : 1}|${o.play != null ? q20(o.play) : 'x'}|${Math.floor(t * 12)}`; BX.lap.d.draw(key, (c, W, H) => lapDraw(c, W, H, { ...o, t, mode })); };
  const phoneAt = (t, o = {}) => BX.phoneS.d.draw(`${Math.floor(t * 10)}|${o.on ? 1 : 0}`, (c, W, H) => { c.fillStyle = '#1a2a4a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.font = `900 ${W * 0.12}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CHRIS', W / 2, H * 0.18); c.font = `600 ${W * 0.08}px ${FONT}`; c.fillText('en llamada', W / 2, H * 0.3);
    c.strokeStyle = '#8af0e8'; c.lineWidth = W * 0.03; for (let i = 0; i < 3; i++) { const r = W * (0.12 + 0.1 * i), a = 0.6 + 0.4 * Math.sin(t * 9 - i); c.globalAlpha = o.on ? a : 0.3; c.beginPath(); c.arc(W / 2, H * 0.62, r, -0.7, 0.7); c.stroke(); c.beginPath(); c.arc(W / 2, H * 0.62, r, PI - 0.7, PI + 0.7); c.stroke(); } c.globalAlpha = 1;
    c.fillStyle = '#e8eef8'; c.beginPath(); c.arc(W / 2, H * 0.62, W * 0.07, 0, 7); c.fill(); });

  // ---- booth life: the bulb swings and hums, the mug steams, the animation floor flickers through the door, a passer-by crosses
  // (o.walkT: when he crosses the doorway; o.y26: dust, cobwebs, the clock, the new laptop)
  const boxLife = (t, c, o = {}) => { c.sway(BX.bulb.group, o.bulb ?? 0.05, 0.45, 'z'); c.sway(BX.bulb.group, (o.bulb ?? 0.05) * 0.6, 0.38, 'x'); BX.bulb.light.intensity = o.dim ? 1.5 : 2.4; c.flicker(BX.bulb.light, 0.06, 6);
    BX.floorL.intensity = 2.4; c.flicker(BX.floorL, 0.08, 2.5); BX.monL.intensity = o.monL ?? 1.6; c.flicker(BX.monL, 0.12, 8);
    for (const [i, m] of BX.floorScreens.entries()) { m.material.opacity = 0.95; c.flicker(m, 0.35, 3 + (i % 4)); }
    if (o.steam !== false) steam(t, BW(0.25, BX.DESK.y + 0.12, -1.22), { n: 4, s: 0.1, h: 0.22, op: o.y26 ? 0 : 0.45 });
    if (o.walkT != null) { const x = 1.2 + (t - o.walkT) * 0.9; if (x > 0.45 && x < 2.3) guy(walker, t, 'box', x, -4.0, { yaw: PI / 2, walk: 1, pose: 'hold', expr: 'neutral', at: BW(4, 1.5, -4.0) }); }
    if (o.motes !== false) motes(t, BW(0.0, 1.7, 0.1), { n: 14, sx: 1.6, sy: 1.0, sz: 1.4, op: 0.4, s: 0.022, col: '#ffe0b0' });
    BX.dust26.visible = !!o.y26; for (const w of BX.webs) w.visible = !!o.y26; BX.webChair.visible = !!o.y26; BX.clock.visible = !!o.y26; BX.lapG.visible = !o.y26; BX.lap26.visible = !!o.y26;
    if (o.y26) { BX.hands[0].rotation.z = -t * 0.02 - 1.2; BX.hands[1].rotation.z = -Math.floor(t) * PI / 30; }
    // the headphones he leaves on the chair (wait) stay there
    if (t >= 16.05) place(BX.chairPhones, chairW(-0.08, 0.5, 0.05), BX.CHR.ry + 0.4, { rx: -PI / 2 + 0.15 });
  };
  // the director at his mark (box). o: the guy() options; returns dir
  const dirAt = (t, x, z, o = {}) => { guy(dir, t, 'box', x, z, Object.assign({ pose: 'idle', expr: 'neutral', mouth: 0 }, o)); return dir; };
  // the clay maquette on the cart (next to the laptop): p = pose (merged with life); o.pos/yaw/size override
  const MAQP = () => cartW(BX.MAQ0[0], BX.CART.y, BX.MAQ0[1]);
  const maqAt = (t, p = {}, o = {}) => { hench(BX.maq, o.pos || MAQP(), o.yaw ?? (BX.CART.ry + 0.5), o.size ?? 0.2, henchLife(t, 3, p)); return BX.maq; };

  // ================================================================ time helpers
  let NOW = 0;
  const TLW = ctx.tl.words || [], nw = (x) => String(x).toLowerCase().replace(/[¡!¿?.,;:…"«»*]/g, '');
  const wAt = (text, after = 0) => TLW.find((w) => w.start >= after - 1e-6 && nw(w.text) === nw(text)) || { start: after, end: after };
  const ws = (text, after) => wAt(text, after).start, we = (text, after) => wAt(text, after).end;
  const cueT = (name) => { const q = (ctx.tl.cues || []).find((x) => x.name === 'cam' && String(x.arg).replace(/[!~^|]$/, '') === name); return q ? q.t : 0; };
  const cam = (fn, cuts = []) => Object.assign(fn, { meta: null, cutTimes: () => cuts });
  const gib = (t, k = 1) => babble(t, 7, k);   // the director's gibberish (the screen helpers share it)
  const tinyV = (t, k = 1) => babble(t * 1.9, 13, k);   // the same voice, pitched up (faster)

  // ================================================================ sets (lighting)
  const sets = {
    box: { group: G.box, env: RIG.interior({ night: true, az: 25, el: 62, practical: '#ffc890', exposure: 1.18, hemi: ['#8a90b8', '#3a2a24', 0.7], sun: ['#ffd8a8', 1.6, RIG.dir(25, 62)], fill: ['#9ab8e8', 0.55, 'cam', -1], rim: ['#bcd8ff', 1.2, 'cam', 1], warm: 0.1, sat: 1.06, fog: ['#1e2230', 8, 30], bg: '#1e2230', bloom: 0.32, bloomThreshold: 1.0, shadowSize: 5, vig: 0.42 }) },
    box26: { group: G.box, env: RIG.interior({ night: true, az: 25, el: 62, practical: '#ffc890', exposure: 1.14, hemi: ['#8a8ab0', '#3a2a24', 0.66], sun: ['#ffd0a0', 1.5, RIG.dir(25, 62)], fill: ['#9ab0d8', 0.5, 'cam', -1], rim: ['#bcd0f0', 1.1, 'cam', 1], warm: 0.18, sat: 1.0, fog: ['#1e2230', 8, 30], bg: '#1e2230', bloom: 0.32, bloomThreshold: 1.0, shadowSize: 5, vig: 0.46 }) },
  };

  // ================================================================ shots
  const shots = {};
  const DH = () => headW(dir);
  // ---------------------------------------------------------------- hook (0.05 - 3.49): low, from the desk: the monitor big; the three
  // helpers run and jump at the lens shouting; the middle one splats against the glass (0.62) and slides down (1.95); the other two
  // laugh. A slow pull-back. (The director stands at the mic, off frame right; the camera is where his laptop cart is not.)
  const HK0 = aim(BW(-0.45, 1.61, -1.5), { d: 1.04, az: -0.08, el: -0.2, fov: 50, sx: 0.5, sy: 0.53 }), HK1 = aim(BW(-0.45, 1.58, -1.5), { d: 1.3, az: -0.14, el: -0.2, fov: 50, sx: 0.5, sy: 0.51 }), HK2 = aim(BW(-0.42, 1.6, -1.5), { d: 1.62, az: 0.12, el: -0.16, fov: 50, sx: 0.5, sy: 0.46 });
  const HSP2 = 2.0;
  shots.hook = { set: 'box', cap: 0.85, dof: 'auto', hand: 0.004, focus: () => monW(0.5, 0.45), get motionBlur() { return NOW > 0.5 && NOW < 0.75 ? 0.014 : 0.008; },
    cam: cam((c) => { const t = c.t, C = t < HSP2 ? mixCam(HK0, HK1, smooth(clamp01((t - 0.05) / 1.95))) : mixCam(HK1, HK2, 1 - Math.pow(1 - clamp01((t - HSP2) / 1.5), 3)); const j1 = wob(t - 0.62, 9, 0.12), j2 = wob(t - HSP2, 8, 0.16);
      C.pos.add(V(0.016 * j2, 0.014 * j1 + 0.02 * j2, 0)); C.look.add(V(0.022 * j2, 0.018 * j1 + 0.03 * j2, 0)); C.roll = 0.025 * j2; return C; }),
    act: (c) => { const t = c.t; c.mark('saltan', 0.08); const SP = c.mark('cristal', 0.62); c.mark('resbala', 1.3); const S2 = c.mark('cristal2', HSP2); boxLife(t, c, {}); c.key(BX.mon.mesh);
      monAt(t, 'hook', { k: t, splat: SP, slide: 1.3, splat2: S2 });
      if (t > SP) spr('plaf', monW(0.61, 0.86), 0.24 * popK(t, SP, 0.12) * (1 - sstep(SP + 0.5, SP + 0.66, t)), { top: true, rot: -0.12 });
      if (t > S2) spr('plaf', monW(0.6, 1.0), 0.26 * popK(t, S2, 0.12) * (1 - sstep(S2 + 0.5, S2 + 0.66, t)), { top: true, rot: 0.1 });
      if (t > 2.5 && t < 3.49) for (let i = 0; i < 2; i++) spr(i ? 'jaR' : 'ja', monW(i ? 0.82 : 0.2, -0.07 + 0.03 * Math.sin(t * 6 + i)), 0.13 * popK(t, 2.5 + 0.3 * i, 0.15), { top: true });
      dirAt(t, 1.35, -0.3, { yaw: -0.6, expr: 'happy', mouth: gib(t, 0.9), pose: 'open', at: monW(0.5, 0.5) });
      maqAt(t, { look: [-0.4, 0], arms: [[0.3, 1.2], [0.3, 1.2]], mouth: 0.4 });
    },
  };
  // ---------------------------------------------------------------- hookb (3.49 - 4.94): handheld, wide: the voice was his: the director at
  // the mic (headphones on) ejects the CD «VOZ DE PRUEBA» from the laptop on the cart (3.52), flicks it backhand at the BASURA bin
  // (3.85): it clangs off the rim (4.15) and drops onto the desk (4.72), spinning flat; the screen helpers cover their mouths
  const CD_T = 3.82, CD_RIM = 4.15, CD_LAND = 4.6, CD_S = 2.3;
  const CD_RIMP = () => binTop().add(V(0.1, 0.13, 0.26)), CD_END = () => binTop().add(V(0.0, 0.05, 0.02));
  const cdPath = (t, P0) => { if (t < CD_RIM) { const u = clamp01((t - CD_T) / (CD_RIM - CD_T)); const p = P0.clone().lerp(CD_RIMP(), u); p.y += 0.22 * Math.sin(PI * u); p.z += 0.3 * Math.sin(PI * u); return { p, r: -u * 2 * PI }; }
    const u = clamp01((t - CD_RIM) / (CD_LAND - CD_RIM)); const p = CD_RIMP().lerp(CD_END(), smooth(u) * 0.4 + u * 0.6); p.y += 0.34 * Math.sin(PI * u); p.z += 0.42 * Math.sin(PI * u); return { p, r: -2 * PI * (1 + u), landed: u >= 1 }; };
  // the CD's label turned to the lens, tumbling r rad about its horizontal axis
  const cdFace = (C, r, z = 0) => { BX.cd.scale.setScalar(CD_S); BX.cd.lookAt(C.pos); BX.cd.rotateZ(z); BX.cd.rotateX(PI / 2 + r); BX.cd.rotateY(PI / 2); };
  const HB0 = aim(BW(0.24, 1.32, -0.7), { d: 2.3, az: 0.08, el: 0.06, fov: 48, sx: 0.5, sy: 0.44 }), HB1 = aim(BW(-0.08, 0.92, -0.75), { d: 2.95, az: -0.07, el: 0.2, fov: 48, sx: 0.5, sy: 0.45 });
  shots.hookb = { set: 'box', cap: 0.87, dof: 'auto', hand: 0.01, focus: () => (NOW < CD_T + 0.1 ? DH() : binTop()), get motionBlur() { return NOW > CD_T && NOW < CD_LAND ? 0.012 : 0.007; },
    cam: cam((c) => mixCam(HB0, HB1, smooth(clamp01((c.t - 3.76) / 0.42)))),
    act: (c) => { const t = c.t; c.mark('cd', 3.52); const RIM = c.mark('papelera', CD_RIM), LD = c.mark('cdmesa', CD_LAND); boxLife(t, c, { walkT: 4.3 }); c.key(BX.binG); BX.micStand.position.x = -1.3; BX.chair.position.x = BX.CHR.x - 0.42;
      monAt(t, 'cover', { k: sstep(CD_T, CD_T + 0.12, t) });
      // the director shows the CD «VOZ DE PRUEBA» to the lens, a glance at the bin, the backhand flick across his body, a wince at the clang
      const C = shots.hookb.cam(c);
      const look = t < CD_T - 0.06 ? 'cam' : t < LD + 0.02 ? binTop().add(V(0, 0.15, 0)) : 'cam';
      dirAt(t, DIRP[0], DIRP[1], { yaw: lerp(0.12, -0.22, sstep(CD_T - 0.04, CD_T + 0.18, t)) + 0.15 * sstep(LD, LD + 0.2, t), expr: [[3.49, 'smirk'], [RIM, 'shock'], [LD, 'happy']], at: look, mouth: t < 3.6 ? gib(t, 0.6) : 0, react: [[RIM, 'take', { k: 0.3 }]], lean: [[3.49, 0], [CD_T, 0.02], [CD_T + 0.15, 0.1], [LD, 0.02]] });
      const L = 1, eject = front(dir, 0.4, -0.42, -0.62), hold = front(dir, 0.46, -0.2, -0.52), wind = front(dir, 0.36, -0.36, -0.42), rel = front(dir, 0.52, 0.34, -0.5);
      const T0 = t < 3.6 ? eject.clone().lerp(hold, sstep(3.44, 3.57, t)) : t < CD_T - 0.02 ? hold.clone().lerp(wind, sstep(3.74, CD_T - 0.02, t)) : wind.clone().lerp(rel, sstep(CD_T - 0.02, CD_T + 0.09, t));
      blendReach(dir, L, T0, 1 - sstep(CD_T + 0.12, CD_T + 0.34, t), { pole: [1, -0.6, -0.2] });
      BX.cd.visible = true; const hp = handOf(dir, L), up = hp.clone().add(V(0.0, 0.1, 0.0)).add(C.pos.clone().sub(hp).normalize().multiplyScalar(0.09));
      if (t < CD_T) { BX.cd.position.copy(up); cdFace(C, 0, 0.12 * Math.sin((t - 3.49) * 9)); }
      else { const P2 = cdPath(t, up); BX.cd.position.copy(P2.p); cdFace(C, P2.r, P2.landed ? 0.14 + 0.16 * wob(t - LD, 6, 0.12) : 0.14 * clamp01((t - RIM) / 0.4)); }
      if (t > RIM) spr('clonk', binTop().add(V(0.38, 0.02, 0.35)), 0.36 * popK(t, RIM, 0.12) * (1 - sstep(RIM + 0.42, RIM + 0.56, t)), { top: true, rot: 0.15 });
      BX.binG.rotation.z = 0.07 * wob(t - RIM, 5, 0.22) + 0.04 * wob(t - LD, 6, 0.15);
      if (t > LD) puff(t, binTop(), LD, { n: 6, r: 0.16, s: 0.14, dur: 0.4, op: 0.5 });
      maqAt(t, { look: t > CD_T ? [-0.6, -0.1] : [0.3, -0.2], lid: 0.1, arms: t > RIM ? [[0.6, 1.9], [0.6, 1.9]] : [[0, 0.3], [0, 0.3]], mouth: t > RIM && t < LD + 0.4 ? 0.5 : 0, big: t > RIM ? 1.12 : 1 });
    },
  };
  // ---------------------------------------------------------------- you! (4.94 - 6.94): medium, lateral travelling: the director gets
  // serious: loosens the stand's knob (5.20) and raises the mic to his mouth, then takes hold of the mic (6.25) and taps it twice; the
  // clay maquette on the cart copies him (its aerial is its mic); the monitor behind, the helpers watch
  const YO0 = aim(BW(0.2, 1.5, -0.62), { d: 3.3, az: 0.2, el: 0.08, fov: 44, sx: 0.5, sy: 0.4 }), YO1 = aim(BW(0.2, 1.5, -0.62), { d: 3.2, az: 0.0, el: 0.08, fov: 44, sx: 0.5, sy: 0.4 });
  shots.you = { set: 'box', dof: 'auto', hand: 0.006, focus: () => DH(),
    cam: cam((c) => mixCam(YO0, YO1, smooth(clamp01((c.t - 4.94) / 2.0)))),
    act: (c) => { const t = c.t, PIE = c.mark('pie', 5.2), MIC = c.mark('micro', 6.25); boxLife(t, c, { walkT: 6.0 }); c.key(BX.mon.mesh, BX.maq.g);
      monAt(t, 'watch', { look: [0.75, 0.1], k: sstep(MIC, MIC + 0.15, t) });
      BX.micStand.updateMatrixWorld(true); const knob = BX.micStand.localToWorld(V(0.02, 1.0, 0)), micB = BX.micStand.localToWorld(V(0, BX.MIC.y + 0.03 + 0.04 * sstep(5.3, 5.7, t), 0));
      // the stand: the knob spins (5.2), the mic dips then rises to his mouth
      BX.knob.rotation.y = 6 * sstep(PIE - 0.1, PIE + 0.25, t); BX.mic.position.y = BX.MIC.y - 0.05 * pulse(t, PIE, 5.45, 0.08) + 0.04 * sstep(5.3, 5.7, t); BX.pop.position.y = BX.MIC.y + 0.05 + 0.04 * sstep(5.3, 5.7, t);
      BX.mic.rotation.x = 0.25 * sstep(MIC - 0.05, MIC + 0.15, t);
      const R = -1, kKnob = sstep(4.98, 5.1, t) * (1 - sstep(5.55, 5.75, t)), kMic = sstep(5.95, 6.15, t);
      dirAt(t, DIRP[0], DIRP[1], { yaw: -0.12, expr: [[4.94, 'happy'], [5.55, 'neutral'], [6.6, 'smirk']], at: t < 5.72 ? 'cam' : t < 6.1 ? micB : 'cam', lean: [[4.94, 0], [5.05, 0.05], [5.5, 0.05], [5.7, 0]], headPitch: [[4.94, 0], [5.05, 0.03], [5.5, 0.03], [5.75, 0.06], [6.05, 0]], mouth: t > 6.45 && t < 6.9 ? 0.25 : 0 });
      blendReach(dir, R, knob.clone().add(V(0.03, 0.0, 0.04)), kKnob, { pole: [-1, -0.5, 0] });
      if (kMic > 0) blendReach(dir, R, micB.clone().add(V(0.0, -0.02, 0.0)), kMic, { pole: [-1, -0.6, 0.2] });
      // the left index taps the grille twice (6.3, 6.5)
      const tap = Math.max(pulse(t, 6.28, 6.4, 0.05), pulse(t, 6.46, 6.58, 0.05)), kTap = sstep(6.15, 6.25, t) * (1 - sstep(6.7, 6.85, t));
      if (kTap > 0) { pointAt(dir, 1, micB.clone().add(V(0, 0.1, 0.04 - 0.05 * tap)), kTap, { ext: 0.55 + 0.05 * tap }); }
      if (t > 6.28 && t < 6.7) spr('tick', micB.clone().add(V(-0.2, 0.2, 0.05)), 0.2 * popK(t, 6.28, 0.1) * (1 - sstep(6.62, 6.7, t)), { top: true });
      // the maquette copies him: grabs its own aerial, taps it, a serious face
      const mk2 = sstep(5.1, 5.35, t);
      maqAt(t, { look: [-0.5, -0.1], lid: 0.2 + 0.3 * sstep(5.55, 5.8, t), tilt: -0.25 * sstep(5.55, 5.8, t), arms: [[lerp(0, 2.6, mk2), lerp(0.3, 0.2, mk2)], [0.2 + 2.2 * Math.max(pulse(t, 6.33, 6.45, 0.04), pulse(t, 6.51, 6.63, 0.04)) * sstep(6.2, 6.3, t), 0.3]], ant: 0.3 * wob(t - 6.33, 5, 0.3) + 0.3 * wob(t - 6.51, 5, 0.3), squash: -0.08 * mk2 });
    },
  };
  // ---------------------------------------------------------------- gibber (6.94 - 9.99): close-up, slow orbit: he babbles nonsense with
  // huge grimaces (7.1, 7.72, 8.45, 8.95); on the monitor at his side the three helpers pull the same face at the same moment
  const FACES = [[6.94, 0], [7.1, 1], [7.72, 2], [8.45, 3], [8.95, 0], [9.34, 1]];
  const faceAt = (t) => { let f = 0; for (const [a, k] of FACES) if (t >= a) f = k; return f; };
  const GB0 = aim(BW(0.25, 1.5, -0.62), { d: 2.35, az: 0.28, el: 0.42, fov: 46, sx: 0.57, sy: 0.53 }), GB1 = aim(BW(0.25, 1.5, -0.62), { d: 2.3, az: 0.44, el: 0.4, fov: 46, sx: 0.6, sy: 0.53 });
  shots.gibber = { set: 'box', dof: 'auto', hand: 0.006, focus: () => DH(),
    cam: cam((c) => mixCam(GB0, GB1, smooth(clamp01((c.t - 6.94) / 3.05)))),
    act: (c) => { const t = c.t, F1 = c.mark('farfulla', 7.12), MU = c.mark('mueca', 8.45); boxLife(t, c, { walkT: 9.0 }); c.key(BX.mon.mesh);
      const f = faceAt(t), m = t > 7.08 && t < 9.9 ? gib(t, 1) : 0;
      monAt(t, 'gibber', { m: t > 7.08 ? m : 0, face: f });
      BX.mic.rotation.x = 0.25; BX.mic.position.y = BX.MIC.y + 0.04; BX.pop.position.y = BX.MIC.y + 0.09;
      const EX = ['smirk', 'happy', 'shock', 'angry', 'dizzy']; BX.micStand.position.x = BX.MIC.x - 0.14;
      dirAt(t, DIRP[0], DIRP[1], { yaw: -0.18, expr: [[6.94, 'smirk'], [7.1, 'happy'], [7.72, 'shock'], [8.45, 'angry'], [8.95, 'dizzy'], [9.34, 'smirk']], mouth: m, at: 'cam',
        pose: [[6.94, 'idle'], [7.1, 'open'], [7.72, 'flail'], [8.45, 'armsUp'], [8.95, 'shrug'], [9.34, 'point']],
        headRoll: [[6.94, 0], [7.1, 0.22], [7.72, -0.18], [8.45, 0.05], [8.95, 0.25], [9.34, 0]], headPitch: [[6.94, 0], [7.72, -0.15], [8.45, 0.12], [8.95, 0], [9.34, 0.05]],
        lean: [[6.94, 0], [7.72, 0.08], [8.45, -0.05], [8.95, 0.05]], browLift: f === 1 ? 0.6 : f === 2 ? 1 : 0, react: [[MU, 'take', { k: 0.4 }]] });
      void EX; void F1;
      if (t > MU && t < MU + 0.5) for (let i = 0; i < 3; i++) spr('star', monW(0.24 + i * 0.26, 0.2), 0.07 * popK(t, MU + i * 0.04, 0.12) * (1 - sstep(MU + 0.35, MU + 0.5, t)), { top: true, rot: t * 4 + i });
      maqAt(t, { mouth: m * 0.8, look: [-0.3, 0], arms: [[0.4 + 0.6 * m, 1.2], [0.4 + 0.6 * m, 1.2]], squash: 0.1 * Math.sin(t * 9) });
    },
  };
  // ---------------------------------------------------------------- pitch! (9.99 - 11.91): high angle over the laptop, drifting: a click
  // (10.05) opens the pitch slider on the waveform; his hand on the mouse drags it up to +6 in six steps (11.40-11.85): the wave
  // shrinks and turns spiky; the clay maquette stands on tiptoe next to the screen to look
  const PSTEP = (t) => Math.floor(clamp01((t - 11.4) / 0.45) * 6 + 1e-6) / 6;
  shots.pitch = { set: 'box', dof: 'auto', hand: 0.004, focus: () => lapW(0.5, 0.6), get motionBlur() { return 0.006; },
    cam: cam((c) => { const u = smooth(clamp01((c.t - 9.99) / 1.92)), H = lapW(0.52, 0.72); const yaw = BX.CART.ry; return aim(H, { d: lerp(1.0, 0.9, u), az: yaw + lerp(0.12, -0.05, u), el: lerp(0.85, 0.75, u), fov: 50, sx: 0.32, sy: 0.42 }); }),
    act: (c) => { const t = c.t, CL = c.mark('clic', 10.05), SL = c.mark('slider', 11.4); boxLife(t, c, { motes: false }); c.key(BX.lap.mesh, BX.maq.g);
      const p = PSTEP(t);
      lapAt(t, 'wave', { p, t, panel: sstep(CL, CL + 0.15, t) });
      // the mouse slides right with each step; his left hand on it
      BX.mouse.position.x = -0.2; BX.mouse.position.z = 0.12 + 0.07 * p; BX.mouse.position.x = -0.2 - 0.02 * Math.sin(p * 6 * PI);
      dirAt(t, DIRP[0], DIRP[1], { yaw: 0.55, expr: [[9.99, 'neutral'], [11.5, 'happy']], at: lapW(0.5, 0.6), lean: 0.12, headPitch: 0.25 });
      const mw = cartW(BX.mouse.position.x, BX.CART.y + 0.05, BX.mouse.position.z);
      blendReach(dir, 1, mw.clone().add(V(0, 0.01 - 0.008 * pulse(t, CL, CL + 0.1, 0.03), 0)), 1, { pole: [1, -0.5, -0.3] });
      if (t > CL && t < CL + 0.3) spr('clic', mw.clone().add(V(0, 0.12, 0)), 0.08 * popK(t, CL, 0.1), { top: true });
      // the maquette on tiptoe, leaning in to look at the screen; its aerial bounces with each step of the slider
      const tip = sstep(10.2, 10.6, t), step = t > 11.4 ? wob((t - 11.4) % 0.075, 8, 0.05) : 0;
      maqAt(t, { look: [-0.6, 0.35], lid: 0.05, big: 1 + 0.12 * sstep(11.4, 11.85, t), lean: 0.25 * tip, legs: [-0.25 * tip, 0.25 * tip], squash: -0.12 * tip, ant: 0.4 * step, arms: [[0.5 * tip, 0.5], [0.5 * tip, 0.5]], mouth: t > 11.85 ? 0.5 : 0 }, { pos: lapL(0.25, 0.015 * tip, 0.0), yaw: BX.CART.ry - 0.8 });
      for (let i = 1; i <= 6; i++) { const ti = 11.4 + (i - 0.5) * 0.075; if (t > ti && t < ti + 0.4) spr('note', lapW(0.15 + i * 0.12, 0.05).add(V(0, 0.04 + (t - ti) * 0.2, 0.02)), 0.05 * popK(t, ti, 0.08), { op: 1 - (t - ti) / 0.4 }); }
    },
  };
  // ---------------------------------------------------------------- tiny (11.91 - 14.32): low angle, a crane coming down: he hits play
  // (11.95): his voice comes out of the speakers tiny and squeaky (12.74); on the monitor the helpers chatter happily with it; he
  // laughs at himself and covers his mouth (14.1); the maquette's aerial wobbles
  const TN0 = aim(BW(0.0, 1.3, -1.0), { d: 2.75, az: 0.5, el: 0.14, fov: 46, sx: 0.5, sy: 0.44 }), TN1 = aim(BW(0.0, 1.36, -1.0), { d: 2.85, az: 0.34, el: -0.1, fov: 46, sx: 0.5, sy: 0.47 });
  shots.tiny = { set: 'box', dof: 'auto', hand: 0.006, focus: () => DH(),
    cam: cam((c) => mixCam(TN0, TN1, smooth(clamp01((c.t - 11.91) / 2.41)))),
    act: (c) => { const t = c.t, PL = c.mark('play', 11.95), VC = c.mark('vocecita', 12.74), RI = c.mark('risa', 14.1); boxLife(t, c, { walkT: 13.2 }); c.key(BX.mon.mesh, BX.maq.g);
      const v = t > 12.0 && t < 14.3 ? tinyV(t, 1) : 0;
      monAt(t, 'tiny', { m: v });
      lapAt(t, 'wave', { p: 1, t, play: t > PL ? (t - PL) * 0.4 : null });
      BX.mic.rotation.x = 0.25; BX.mic.position.y = BX.MIC.y + 0.04; BX.pop.position.y = BX.MIC.y + 0.09;
      for (const s of BX.spk) { const k = 1 + 0.18 * v; s.cone.scale.set(k, 1, k); }
      if (t > 12.0) for (let i = 0; i < 4; i++) { const ph = ((t - 12.0) * 1.2 + i / 4) % 1, sp = BX.spk[i % 2]; sp.updateMatrixWorld(true); spr(i % 2 ? 'note2' : 'note', sp.localToWorld(V(0, 0.3 + ph * 0.4, 0.12)).add(V(0.08 * Math.sin(ph * 7 + i), 0, 0)), 0.09 * Math.sin(PI * ph), { op: 0.95 }); }
      const laugh = sstep(13.05, 13.25, t), cover = sstep(RI - 0.12, RI, t);
      dirAt(t, DIRP[0], DIRP[1], { yaw: lerp(0.5, 0.0, sstep(12.0, 12.4, t)), expr: [[11.91, 'neutral'], [12.74, 'shock'], [13.05, 'happy']], at: t < 12.7 ? lapW(0.5, 0.8) : t < 13.0 ? BX.spk[1].position.clone().add(G.box.position).add(V(0, 0.3, 0)) : 'cam',
        mouth: t > 13.05 && t < RI ? 0.5 + 0.3 * Math.abs(Math.sin(t * 18)) : 0, react: [[VC, 'take', { k: 0.7 }], [13.08, 'laugh', { k: 0.8 }]], lean: [[11.91, 0.1], [12.1, 0], [13.1, -0.08], [13.6, 0.12], [RI, 0.06]] });
      blendReach(dir, 1, cartW(0.12, BX.CART.y + 0.04 - 0.01 * pulse(t, PL - 0.03, PL + 0.06, 0.02), 0.06), sstep(11.91, 11.93, t) * (1 - sstep(12.1, 12.35, t)), { pole: [1, -0.5, -0.3] });
      if (cover > 0) { blendReach(dir, -1, front(dir, 0.3, 0.02, -0.3), cover, { toFace: true, pole: [-0.8, -1, 0] }); }
      if (laugh > 0 && cover < 1) blendReach(dir, 1, front(dir, 0.3, -0.15, -0.72), laugh * (1 - cover * 0.5), { pole: [1, -0.5, 0.2] });
      if (t > VC && t < VC + 0.8) spr('excl', DH().add(V(0.0, 0.42, 0)), 0.12 * popK(t, VC, 0.12), { top: true });
      maqAt(t, { mouth: v * 0.7, look: [-0.6, 0.1], ant: 0.6 * Math.sin(t * 17) * (t > 12.0 ? 1 : 0), arms: [[0.5, 2.6 * (t > 13.1 ? 1 : 0.2)], [0.5, 2.6 * (t > 13.1 ? 1 : 0.2)]], squash: 0.1 * Math.sin(t * 14) * (t > 13.1 ? 1 : 0), lid: 0.1 });
    },
  };
  // ---------------------------------------------------------------- temp! (14.32 - 15.56): detail to medium, pulling back: his hand slaps
  // the red «VOZ PROVISIONAL» sticker onto the monitor's corner (14.36); the shot opens: the helpers on screen look up at it, sad (15.3)
  const STK = () => monW(0.86, 0.13).add(V(0, 0, 0.012));
  const TP0 = aim(BW(-0.03, 1.86, -1.49), { d: 0.55, az: 0.32, el: -0.05, fov: 44, sx: 0.5, sy: 0.4 }), TP1 = aim(BW(-0.3, 1.64, -1.5), { d: 1.65, az: 0.26, el: -0.04, fov: 44, sx: 0.5, sy: 0.44 });
  shots.temp = { set: 'box', dof: 'auto', hand: 0.004, focus: () => STK(), get motionBlur() { return 0.005; },
    cam: cam((c) => mixCam(TP0, TP1, smooth(clamp01((c.t - 14.38) / 1.15)))),
    act: (c) => { const t = c.t, PG = c.mark('pegatina', 14.36); c.mark('sello_temp', 14.52); const PN = c.mark('pena', 15.3); boxLife(t, c, { motes: false }); c.key(BX.mon.mesh, BX.sticker);
      monAt(t, 'sad', { k: sstep(14.6, PN, t), sticker: 0 });
      // the director beside the monitor: his right hand presses the sticker on, smooths it, then withdraws
      dirAt(t, 0.62, -1.0, { yaw: -2.0, expr: 'sad', at: STK(), lean: 0.08 });
      const P = STK(), kH = 1 - sstep(14.75, 15.1, t);
      blendReach(dir, -1, P.clone().add(V(0.02 + 0.02 * Math.sin(t * 20) * pulse(t, 14.42, 14.7, 0.05), -0.01, 0.06 - 0.05 * sstep(14.3, PG, t))), kH, { pole: [-1, -0.4, 0.3] });
      BX.sticker.visible = true; BX.sticker.position.copy(t < PG ? handOf(dir, -1).add(V(0, 0, 0.01)) : P); BX.monG.getWorldQuaternion(BX.sticker.quaternion); BX.sticker.rotateZ(-0.12);
      BX.sticker.scale.setScalar(t < PG ? 1 : 1 + 0.12 * wob(t - PG, 6, 0.08));
      if (t > PG && t < PG + 0.3) puff(t, P.clone().add(V(0, 0, 0.03)), PG, { n: 6, r: 0.1, s: 0.08, dur: 0.3, op: 0.5 });
      if (t > PN - 0.1) for (let i = 0; i < 3; i++) spr('q', monW(0.22 + i * 0.27, 0.28), 0.05 * popK(t, PN - 0.1 + i * 0.05, 0.12), { top: true, op: 0.9 });
    },
  };
  // ---------------------------------------------------------------- wait (15.56 - 17.14): wide, slow lateral travelling to the right: he
  // takes off his headphones and lays them on the folding chair «RESERVADO» (16.05), keeping the seat for the real voice; the helpers
  // on the monitor peek over to look at the chair; through the door ajar, the animation floor flickers and someone crosses
  const WT0 = aim(BW(-0.22, 1.12, -0.85), { d: 3.6, az: -0.05, el: 0.1, fov: 46, sx: 0.5, sy: 0.42 }), WT1 = aim(BW(-0.12, 1.12, -0.85), { d: 3.55, az: 0.14, el: 0.1, fov: 46, sx: 0.5, sy: 0.42 });
  shots.wait = { set: 'box', dof: 'auto', hand: 0.005, focus: () => DH(),
    cam: cam((c) => mixCam(WT0, WT1, smooth(clamp01((c.t - 15.56) / 1.58)))),
    act: (c) => { const t = c.t, SI = c.mark('silla', 16.05); boxLife(t, c, { walkT: 16.3 }); c.key(BX.tent, BX.mon.mesh);
      monAt(t, 'peek', { k: sstep(15.7, 16.1, t) }); BX.micStand.position.x = -1.3;
      BX.mic.rotation.x = 0.25; BX.mic.position.y = BX.MIC.y + 0.04; BX.pop.position.y = BX.MIC.y + 0.09;
      const seat = chairW(-0.08, 0.5, 0.05), turn = sstep(15.75, 15.95, t);
      dirAt(t, DIRP[0], DIRP[1], { yaw: lerp(0, -1.05, turn), expr: [[15.56, 'neutral'], [16.3, 'happy']], at: t < 16.4 ? seat : 'cam', lean: [[15.56, 0], [15.9, 0.25], [16.15, 0.25], [16.35, 0]], pose: [[15.56, 'idle'], [16.25, 'present']] });
      // both hands lift the headphones off (15.56-15.75), the right hand carries them down to the seat (16.05), then presents the chair
      const hpOff = sstep(15.56, 15.72, t);
      if (t < 15.75) { const hp = DH().add(V(0, 0.38 - 0.05 * hpOff, 0)); for (const s of [-1, 1]) blendReach(dir, s, hp.clone().add(rightOf(dir.root).multiplyScalar(s * -0.36)), sstep(15.56, 15.62, t), { toFace: true, pole: [s, 0.3, 0] }); }
      const carry = t < 16.05 ? DH().add(V(0, 0.3, 0)).lerp(seat.clone().add(V(0, 0.08, 0)), sstep(15.75, 16.05, t)) : seat.clone().add(V(0, 0.08, 0));
      if (t >= 15.72) blendReach(dir, -1, carry, 1 - sstep(16.12, 16.3, t), { pole: [-1, -0.4, 0.2] });
      if (t >= 15.72 && t < 16.05) { inHand(dir, -1, BX.chairPhones, { rot: [PI / 2, 0, 0] }); }
      if (t > 16.4) pointAt(dir, -1, BX.tent.getWorldPosition(V()), sstep(16.4, 16.6, t), { ext: 0.6 });
      if (t > SI && t < SI + 0.35) puff(t, seat.clone().add(V(0, 0.02, 0)), SI, { n: 6, r: 0.12, s: 0.12, dur: 0.35, op: 0.35 });
      c.sway(BX.chair, 0.03 * wob(t - SI, 5, 0.2), 1, 'z');
      maqAt(t, { look: [0.7, 0.1], lid: 0.2, arms: [[0.4, 0.4], [0.4, 0.4]], lean: 0.12 * sstep(15.8, 16.1, t), tilt: 0.3 * sstep(16.3, 16.6, t), mouth: 0 });
    },
  };

  // ================================================================ set 2: the attic workshop of the Paris studio (day): sloped roof with
  // skylights, the giant clay orc under a sheet, charcoal sketches pinned on strings (a fan sways them), a long table with a row of
  // maquettes from big to small, the villain's turntable under a lamp, a workbench with the test-animation monitor
  const AT = {};
  const AW = (x, y, z) => W3('atel', x, y, z);
  { const g = G.atel;
    const plank = toonMat('#ffffff', { map: rtex(256, 256, (c, W, H) => { c.fillStyle = '#b08a5e'; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)'; c.fillRect(0, i * H / 8, W, H / 8); c.fillStyle = 'rgba(60,36,16,0.5)'; c.fillRect(0, i * H / 8, W, 2); c.fillRect((hash(i, 3) * W) | 0, i * H / 8, 2, H / 8); } }, 4, 3) });
    g.add(flat(7.2, 6.2, plank, 0, 0, 0));
    const plaster = (rx, ry) => toonMat('#ffffff', { map: rtex(128, 128, speckDraw('#e8dcc8', 5, 0.05, 160), rx, ry) });
    const back = mesh(new THREE.BoxGeometry(7.2, 3.5, 0.12), plaster(4, 2)); back.position.set(0, 1.75, -3.05); g.add(back);
    const left = mesh(new THREE.BoxGeometry(0.12, 3.5, 6.2), plaster(3, 2)); left.position.set(-3.6, 1.75, 0); g.add(left);
    const right = mesh(new THREE.BoxGeometry(0.12, 1.6, 6.2), plaster(3, 1)); right.position.set(3.6, 0.8, 0); g.add(right);
    const ceil = mesh(new THREE.BoxGeometry(5.2, 0.1, 6.2), toonMat('#d8ccb8')); ceil.position.set(-1.0, 3.5, 0); g.add(ceil);
    // the sloped roof (x 1.6 -> 3.6, y 3.5 -> 1.6) with two skylights; exposed beams
    const slope = new THREE.Group(); slope.position.set(2.6, 2.55, 0); slope.rotation.z = -Math.atan2(1.9, 2.0); g.add(slope);
    const sl = Math.hypot(2.0, 1.9);
    for (const [z0, z1] of [[-3.1, -1.95], [-1.05, 0.15], [1.05, 3.1]]) { const p2 = mesh(new THREE.BoxGeometry(sl, 0.1, z1 - z0), toonMat('#d8ccb8')); p2.position.set(0, 0, (z0 + z1) / 2); slope.add(p2); }
    for (const [z0, z1] of [[-1.95, -1.05], [0.15, 1.05]]) { for (const [x0, x1] of [[-sl / 2, -0.55], [0.55, sl / 2]]) { const p2 = mesh(new THREE.BoxGeometry(x1 - x0, 0.1, z1 - z0), toonMat('#d8ccb8')); p2.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); slope.add(p2); }
      const sky = plane(1.1, z1 - z0, emis('#cfe8ff', 1.25), 0, -0.02, (z0 + z1) / 2); sky.rotation.x = PI / 2; slope.add(sky);
      for (const s of [-1, 1]) slope.add(box(1.14, 0.12, 0.06, '#7a5a3a', 0, -0.02, (z0 + z1) / 2 + s * (z1 - z0) / 2, 0.005)); slope.add(box(0.06, 0.12, z1 - z0, '#7a5a3a', 0, -0.02, (z0 + z1) / 2, 0.004)); }
    for (let i = 0; i < 5; i++) g.add(box(5.2, 0.16, 0.14, '#8a6440', -1.0, 3.38, -2.6 + i * 1.3, 0.006));
    // light through the skylights: shafts, pools and dust
    AT.shafts = [[-1.5, -0.2], [0.6, -1.1]].map(([zc, tx], i) => K.shaft(g, { from: [2.55, 2.6, zc], to: [tx, 0, zc + 0.3], w: 0.9, h: 0.8, color: '#fff0d0', opacity: 0.0 }));
    for (const sh of AT.shafts) sh.visible = false;
    AT.dust = K.dust(g, { center: [0.2, 1.6, -0.6], size: [5, 3, 4], n: 160, shaft: AT.shafts[0], scale: 0.02, ambient: 0.1, bright: 1.6 });
    // the charcoal sketches pinned on two strings along the back wall (they sway in the fan's breeze); the drawn orc army
    AT.sheets = [];
    for (let r = 0; r < 2; r++) { const y = r ? 2.32 : 2.95; g.add(tube(V(-3.5, y + 0.02, -2.92), V(1.4, y + 0.02, -2.92), 0.006, '#e8e0d0', 0.001, 4));
      for (let i = 0; i < 7; i++) { const x = -3.05 + i * 0.66 + (r ? 0.3 : 0); if (x > 1.2) continue; const sg = new THREE.Group(); sg.position.set(x, y, -2.9); g.add(sg);
        const d2 = dyn(192, 256); const pm = plane(0.46, 0.6, toonMat('#ffffff', { map: d2.tex, side: THREE.DoubleSide }), 0, -0.3, 0.01); sg.add(pm);
        for (const s of [-1, 1]) sg.add(box(0.03, 0.06, 0.02, '#c8a060', s * 0.15, -0.01, 0.02, 0.002));
        AT.sheets.push({ g: sg, d: d2, i: AT.sheets.length, x, y, mesh: pm }); } }
    AT.drawSheets = (k, army) => { for (const S of AT.sheets) S.d.draw(`${S.i}|${army ? q20(k) : 'x'}`, (c, W, H) => { c.fillStyle = '#f2ecdc'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(0,0,0,0.12)'; c.strokeRect(3, 3, W - 6, H - 6);
      if (!army || S.i % 3 === 2) { orcArt(c, W * 0.5, H * 0.9, H * 0.72, { k: S.i, mace: 0.5 + 0.5 * hash(S.i, 2) }); marker(c, ['ORCO v1', 'ORCO v2', 'GUERRERO', 'ORCO v4', 'JEFE ORCO', 'ORCO v7'][S.i % 6], W * 0.5, H * 0.08, H * 0.06, '#333'); return; }
      for (let j = 0; j < 3; j++) for (let q = 0; q < 2; q++) orcArt(c, W * (0.2 + j * 0.32) + 8 * Math.sin(k * PI + j), H * (0.5 + q * 0.42), H * 0.36, { k: k * PI + j + q, mace: 0.6 + 0.4 * Math.sin(k * PI * 2 + j), wash: 'rgba(90,100,90,0.25)' });
      marker(c, 'EJÉRCITO', W * 0.5, H * 0.07, H * 0.06, '#333'); }); };
    // the fan on a stool (its head oscillates)
    AT.fan = new THREE.Group(); AT.fan.position.set(-0.1, 0, -2.3); g.add(AT.fan);
    AT.fan.add(cylM(0.2, 0.22, 0.05, '#4a3a2a', 0, 0.62, 0, 0.004, 18)); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; AT.fan.add(tube(V(Math.cos(a) * 0.05, 0.6, Math.sin(a) * 0.05), V(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22), 0.015, '#4a3a2a', 0.003, 6)); }
    AT.fanHead = new THREE.Group(); AT.fanHead.position.set(0, 0.95, 0); AT.fan.add(AT.fanHead); AT.fan.add(cylM(0.02, 0.02, 0.32, '#c8ccd4', 0, 0.8, 0, 0.003, 8));
    AT.fanHead.add(outline(mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 28), toonMat('#c8ccd4')), 0.003)); AT.fanHead.add(ball(0.06, '#c8ccd4', 0, 0, -0.06, 0.003, 12));
    AT.blades = new THREE.Group(); AT.fanHead.add(AT.blades); for (let i = 0; i < 3; i++) { const b2 = mesh(new THREE.CircleGeometry(0.16, 12, 0, 0.8), toonMat('#7ab0d8', { side: THREE.DoubleSide, transparent: true, opacity: 0.7 })); b2.rotation.z = i / 3 * PI * 2; AT.blades.add(b2); }
    AT.fanHead.rotation.y = -PI / 2 - 0.3;
    // the pallet for the giant orc, the sheet (a draped bell), the giant clay orc
    AT.ORC = { x: -1.3, z: -1.45 };
    AT.orcL = new THREE.PointLight('#fff2dc', 0, 7, 1.2); AT.orcL.position.set(AT.ORC.x + 0.9, 2.7, AT.ORC.z + 2.5); g.add(AT.orcL);
    g.add(box(1.4, 0.12, 1.1, '#9a7448', AT.ORC.x, 0.06, AT.ORC.z, 0.006));
    AT.orc = mkOrc({ th: 0.018 }); prop(AT.orc.g, 1.15);
    { const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14, y = u * 2.55; const r = u < 0.15 ? 0.85 - u * 0.4 : u < 0.72 ? 0.8 - (u - 0.15) * 0.25 + 0.03 * Math.sin(u * 40) : 0.66 * Math.cos((u - 0.72) / 0.28 * PI / 2) + 0.05; pts.push(new THREE.Vector2(Math.max(0.01, r), y)); }
      const sg = new THREE.LatheGeometry(pts, 40); const pos = sg.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), a = Math.atan2(z, x), y = pos.getY(i); const k = 1 + 0.05 * Math.sin(a * 7 + y * 2) * (y < 2 ? 1 : 0.3); pos.setX(i, x * k); pos.setZ(i, z * k); } sg.computeVertexNormals();
      AT.sheet = prop(new THREE.Group()); AT.sheet.add(outline(mesh(sg, toonMat('#f2eee4', { side: THREE.DoubleSide })), 0.014)); }
    AT.heap = prop(new THREE.Group()); { const hg = new THREE.SphereGeometry(0.5, 20, 10, 0, PI * 2, 0, PI / 2); const hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) hp.setY(i, hp.getY(i) * (0.4 + 0.2 * Math.sin(hp.getX(i) * 9) * Math.cos(hp.getZ(i) * 7))); hg.computeVertexNormals(); AT.heap.add(outline(mesh(hg, toonMat('#f2eee4')), 0.01)); AT.heap.scale.set(1.4, 1, 1); }
    // the long table with the row of maquettes from big to small (orc -> our helper), modeling sticks, clay bricks, a lamp
    AT.TBL = { x0: 0.2, x1: 3.2, z: 1.3, y: 0.88 };
    g.add(box(3.1, 0.06, 0.8, '#c8a878', 1.7, AT.TBL.y - 0.03, AT.TBL.z, 0.008));
    for (const x of [0.3, 3.1]) for (const s of [-1, 1]) g.add(box(0.06, AT.TBL.y - 0.06, 0.06, '#7a5a3a', x, (AT.TBL.y - 0.06) / 2, AT.TBL.z + s * 0.33, 0.004));
    AT.mini = [mkOrc({ th: 0.006 }), mkOrc({ th: 0.005, col: '#a8b886', col2: '#8ea070' })]; for (const m of AT.mini) prop(m.g);
    AT.mid = mkHench({ ant: 2, th: 0.006, mat: toonMat('#b0b070'), base: true }); prop(AT.mid.g); AT.mid.i = 2;
    AT.pale = mkHench({ ant: 3, th: 0.005, mat: toonMat('#e8b070'), base: true }); prop(AT.pale.g); AT.pale.i = 4;
    AT.last = mkHench({ ant: 1, th: 0.004, base: true }); prop(AT.last.g); AT.last.i = 0;
    for (let i = 0; i < 5; i++) g.add(box(0.12, 0.05, 0.08, ['#6f7d6e', '#f7891f', '#c4a57a', '#7a1e2e', '#f7891f'][i], 0.5 + i * 0.6, AT.TBL.y + 0.025, AT.TBL.z + 0.28, 0.003));
    AT.stick = new THREE.Group(); g.add(AT.stick); AT.stick.add(cylM(0.006, 0.004, 0.2, '#d8b070', 0, 0, 0, 0.001, 6)); AT.stick.rotation.set(0, 0.3, PI / 2); AT.stick.position.set(2.8, AT.TBL.y + 0.008, AT.TBL.z + 0.06);
    const jar = cylM(0.05, 0.05, 0.12, '#c8d8d8', 0.35, AT.TBL.y + 0.06, AT.TBL.z - 0.25, 0.003, 14); g.add(jar); for (let i = 0; i < 5; i++) g.add(tube(V(0.35 + 0.01 * i - 0.02, AT.TBL.y + 0.05, AT.TBL.z - 0.25), V(0.33 + 0.02 * i, AT.TBL.y + 0.24, AT.TBL.z - 0.27 + 0.01 * i), 0.004, '#d8b070', 0.001, 4));
    // the villain's turntable (a modeling stand) under a clamp lamp
    AT.TT = { x: -2.55, z: 1.95, y: 1.02 };
    const st = new THREE.Group(); st.position.set(AT.TT.x, 0, AT.TT.z); g.add(st);
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.3; st.add(tube(V(0, 0.75, 0), V(Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32), 0.018, '#5a4030', 0.003, 6)); }
    st.add(cylM(0.035, 0.035, 0.3, '#5a4030', 0, 0.87, 0, 0.003, 8));
    AT.disc = new THREE.Group(); AT.disc.position.y = AT.TT.y; st.add(AT.disc); AT.disc.add(cylM(0.3, 0.3, 0.04, '#9a9aa0', 0, 0, 0, 0.005, 28)); AT.disc.add(cylM(0.27, 0.27, 0.042, '#c8a878', 0, 0.002, 0, 0, 28));
    for (let i = 0; i < 8; i++) AT.disc.add(box(0.03, 0.044, 0.008, '#5a5a60', Math.cos(i / 8 * PI * 2) * 0.29, 0, Math.sin(i / 8 * PI * 2) * 0.29, 0));
    // the workbench against the back wall with the monitor (the villain's test animation), shelves with clay boxes and tool boxes
    AT.WB = { x: 1.2, z: -2.55, y: 0.8 };
    g.add(box(1.8, 0.06, 0.7, '#a8845a', AT.WB.x, AT.WB.y - 0.03, AT.WB.z, 0.008)); for (const s of [-1, 1]) g.add(box(0.06, AT.WB.y - 0.06, 0.6, '#6a4a30', AT.WB.x + s * 0.85, (AT.WB.y - 0.06) / 2, AT.WB.z, 0.004));
    AT.AV = { x: 0.55, z: -1.55 }; const av = new THREE.Group(); AT.avG = av; av.position.set(AT.AV.x, 0, AT.AV.z); av.rotation.y = 0.9; g.add(av);
    for (const y of [0.16, 0.6]) av.add(box(0.62, 0.04, 0.46, '#3a3a40', 0, y, 0, 0.005)); for (const sx2 of [-1, 1]) for (const sz of [-1, 1]) { av.add(box(0.03, 0.6, 0.03, '#8a8a90', sx2 * 0.29, 0.33, sz * 0.21, 0.003)); av.add(ball(0.03, '#1a1a1a', sx2 * 0.29, 0.03, sz * 0.21, 0.002, 8)); }
    av.add(box(0.4, 0.09, 0.3, '#222228', 0, 0.225, 0, 0.004)); av.add(box(0.06, 0.012, 0.005, '#ff4030', 0.12, 0.23, 0.152, 0));
    const amg = new THREE.Group(); amg.position.set(0, 1.32, 0); av.add(amg); AT.monG = amg;
    amg.add(box(1.0, 0.6, 0.06, '#18181c', 0, 0, -0.035, 0.007)); amg.add(box(0.08, 0.5, 0.05, '#2a2a30', 0, -0.45, -0.08, 0.004));
    AT.mon = screen(amg, 0.92, 0.52, 0, 0, 0.0, 0, 512, 0.9);
    for (let i = 0; i < 3; i++) g.add(box(0.28, 0.2, 0.22, ['#c8322a', '#3a6ac8', '#d8b04a'][i], AT.WB.x - 0.6 + i * 0.6, AT.WB.y + 0.1, AT.WB.z + 0.18, 0.004));
    const shl = new THREE.Group(); shl.position.set(-3.45, 0, -0.8); shl.rotation.y = PI / 2; g.add(shl);
    for (const y of [0.5, 1.1, 1.7]) shl.add(box(1.6, 0.04, 0.35, '#8a6a48', 0, y, 0.17, 0.004));
    for (let i = 0; i < 10; i++) shl.add(rbox(0.22, 0.16, 0.2, 0.02, ['#f7891f', '#6f7d6e', '#c4a57a', '#e8e4dc', '#7a1e2e'][i % 5], -0.65 + (i % 5) * 0.32, 0.6 + Math.floor(i / 5) * 0.6, 0.17, 0.004));
    for (let i = 0; i < 4; i++) shl.add(ball(0.08 + 0.02 * (i % 2), ['#f7891f', '#8a9a6a', '#c4a57a', '#f7891f'][i], -0.6 + i * 0.4, 1.8, 0.15, 0.004, 12));
    // a poster on the left wall: «ESTUDIO DE DISEÑO» schedule board
    textPlane(g, (c, W, H) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, W, H); fitLetter(c, 'CALENDARIO DE DISEÑO', W / 2, H * 0.08, W * 0.9, H * 0.07, '#1a1a1a', CH); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { c.strokeStyle = '#888'; c.strokeRect(W * 0.06 + i * W * 0.18, H * 0.18 + j * H * 0.2, W * 0.17, H * 0.18); if (hash(i, j) > 0.5) { c.fillStyle = ['#ffd43b', '#8ad0ff', '#ffb0c8'][(i + j) % 3]; c.fillRect(W * 0.07 + i * W * 0.18, H * 0.2 + j * H * 0.2, W * 0.15, H * 0.06); } } }, 1.2, 0.9, -3.53, 1.65, 1.5, PI / 2, 256);
  }
  const ATT = () => AW(AT.TT.x, AT.TT.y + 0.02, AT.TT.z);
  // the drawn test animation on the workshop monitor: the villain walks, his helpers trip all round him
  const atMonAt = (t, big) => AT.mon.d.draw(`${Math.floor(t * 12)}|${big ? 1 : 0}`, (c, W, H) => { const [vx, vy, vw, vh] = appFrame(c, W, H, { t, title: 'villano_prueba_anim_v07', sky: '#c8b0e8', sky2: '#e8dcf4', floor: '#9a8a7a', floor2: '#7a6a5a', rec: false });
    c.save(); c.beginPath(); c.rect(vx, vy, vw, vh); c.clip(); const gy = vy + vh * 0.92, walk = (t * 0.12) % 1;
    const vxp = big ? vx + vw * (0.5 + 0.05 * Math.sin(t * 1.6)) : vx + vw * (0.2 + 0.5 * walk), K1 = big ? 1.32 : 1; villainArt(c, vxp, gy + (big ? vh * 0.05 : 0), vh * 0.72 * (big ? 1.22 : 1), { mood: 'patient', arms: 'hips', rot: 0.03 * Math.sin(t * 8) });
    for (let i = 0; i < 4; i++) { const ph = t * 5 + i * 1.7, fall = (i === 1 && Math.sin(t * 2) > 0.6); henchArt(c, vxp + (i - 1.5) * vh * 0.22 * (big ? 1.9 : 1) + 10 * Math.sin(ph), gy + (big ? vh * 0.05 : 0) - (i === 2 ? vh * 0.42 * (big ? 0 : 1) : 0) - Math.abs(Math.sin(ph)) * vh * 0.05, vh * 0.3 * K1, { ant: 1 + (i % 3), arms: fall ? 'up' : ['grab', 'cheer', 'head', 'wave'][i], mouth: 0.3 + 0.3 * Math.abs(Math.sin(ph * 2)), rot: fall ? 1.4 : 0.15 * Math.sin(ph), step: ph, lid: 0.1 }); }
    c.restore(); });
  const atelLife = (t, c, o = {}) => { c.spin(AT.blades, 22); AT.fanHead.rotation.y = -PI / 2 - 0.3 + 0.5 * Math.sin(t * 0.9);
    for (const S of AT.sheets) { const wind = 0.5 + 0.5 * Math.sin(t * 0.9 + S.x * 0.6); c.sway(S.g, (0.08 + 0.12 * wind) * (S.x > -1.6 ? 1 : 0.6), 1.3 + 0.2 * hash(S.i, 1), 'x'); c.sway(S.g, 0.04, 0.9, 'z'); }
    AT.drawSheets(o.march ?? 0, !!o.army); atMonAt(t, !!o.big); };
  const OSC = 1.15;   // the giant orc's scale
  const orcAt = (t, p = {}) => { place(AT.orc.g, AW(AT.ORC.x, 0.12, AT.ORC.z), p.yaw ?? 0.25); AT.orc.pose({ ...p, nod: (p.nod || 0) + 0.02 * Math.sin(t * 1.3) }); return AT.orc; };
  const orcHead = () => { AT.orc.g.updateMatrixWorld(true); return AT.orc.head.getWorldPosition(V()); };
  // the long table's row: [orc 0.5 m, orc 0.36 m, grey-green 0.27 m, pale 0.2 m, ours 0.15 m] at x
  const ROWX = [0.62, 1.32, 1.95, 2.45, 2.86];
  const rowAt = (t, c, o = {}) => { const Y = AT.TBL.y, Z = AT.TBL.z;
    const hop = (i) => (o.hops ? pulse(t, o.hops[i], o.hops[i] + 0.22, 0.08) : 0);
    place(AT.mini[0].g, AW(ROWX[0], Y + 0.03 * hop(0), Z), 0.15, { s: 0.24 }); AT.mini[0].pose({ flex: 0.3 + 0.5 * hop(0), roar: 0.2 * hop(0), nod: 0.05 * Math.sin(t * 2) });
    place(AT.mini[1].g, AW(ROWX[1], Y + 0.03 * hop(1), Z), -0.1, { s: 0.17 }); AT.mini[1].pose({ flex: 0.6 * hop(1), turn: 0.2 * Math.sin(t * 1.5) });
    hench(AT.mid, AW(ROWX[2], Y + 0.04 * hop(2), Z), 0.1, 0.27, henchLife(t, 5, { arms: [[0.3 + 1.5 * hop(2), 0.5], [0.3, 0.5]], mouth: 0.4 * hop(2), look: [0, 0.1] }));
    const fall = o.fall != null ? sstep(o.fall - 0.25, o.fall, t) : 0;
    hench(AT.pale, AW(ROWX[3], Y + 0.03 * hop(3) * (1 - fall), Z + 0.1 * fall), -0.15, 0.2, { ...henchLife(t, 6, { arms: fall > 0 ? [[2.6 * fall, 0.6], [2.6 * fall, 0.6]] : [[0.2, 0.4], [0.2, 0.4]], mouth: fall > 0.9 ? 0.4 : 0.3 * hop(3), lid: fall > 0.9 ? 1 : 0.2, look: [0, 0.2] }), tip: 1.45 * fall + 0.15 * wob(t - (o.fall ?? 99), 5, 0.15) });
    const trip = o.trip != null ? sstep(o.trip - 0.35, o.trip, t) : 0, grab = o.trip != null ? sstep(o.trip - 0.12, o.trip + 0.05, t) : 0;
    hench(AT.last, AW(ROWX[4] - 0.18 * trip, Y + 0.02 * Math.abs(Math.sin(t * 9)) * (1 - trip), Z + 0.02), 0.25 - 0.5 * trip, 0.15, { ...henchLife(t, 7, { arms: [[2.4 * grab, 1.0 * grab + 0.3], [0.4 + 1.5 * trip, 0.6]], legs: [Math.sin(t * 9) * 0.5 * (1 - trip), -Math.sin(t * 9) * 0.5 * (1 - trip)], mouth: trip > 0.5 ? 0.7 : 0.1, lid: 0.1, big: 1 + 0.2 * trip, look: [-0.7 * trip, 0.2] }), tip: 0.5 * trip });
  };

  Object.assign(sets, {
    parade: { group: G.parade, env: RIG.interior({ night: true, az: -40, el: 35, exposure: 1.15, hemi: ['#f8b8a0', '#3a2a4a', 0.7], sun: ['#ffc890', 1.8, RIG.dir(-40, 35)], fill: ['#8a7ad8', 0.45, 'cam', -1], rim: ['#ff9ac0', 1.3, 'cam', 1], warm: 0.45, sat: 1.12, fog: ['#a06a8a', 16, 60], bg: '#2a2a6a', bloom: 0.45, bloomThreshold: 1.0, vig: 0.36, shadowSize: 16 }) },
    rec: { group: G.rec, env: RIG.interior({ night: true, az: 195, el: 40, exposure: 1.2, hemi: ['#c8b8e8', '#2a2030', 0.66], sun: ['#ffe0c0', 1.7, RIG.dir(15, 50)], fill: ['#7a8ae8', 0.5, 'cam', -1], rim: ['#8ac8ff', 1.3, 'cam', 1], warm: 0.3, sat: 1.1, fog: ['#2a2434', 12, 50], bg: '#1a1622', bloom: 0.36, bloomThreshold: 1.0, vig: 0.4, shadowSize: 12 }) },
    flat: { group: G.flat, env: RIG.interior({ night: true, az: 20, el: 55, exposure: 1.18, hemi: ['#ffd8a8', '#2a2438', 0.6], sun: ['#ffd0a0', 1.4, RIG.dir(20, 55)], fill: ['#8a9ad8', 0.45, 'cam', -1], rim: ['#9ab8ff', 1.1, 'cam', 1], warm: 0.55, sat: 1.08, fog: ['#2a2a3a', 9, 40], bg: '#141c38', bloom: 0.34, bloomThreshold: 1.0, vig: 0.42 }) },
    sound: { group: G.sound, env: RIG.interior({ night: true, az: 30, el: 50, exposure: 1.2, hemi: ['#b8a8e8', '#2a2030', 0.62], sun: ['#ffd8b0', 1.6, RIG.dir(30, 50)], fill: ['#8a7ad8', 0.45, 'cam', -1], rim: ['#ff7ab0', 1.2, 'cam', 1], warm: 0.2, sat: 1.12, fog: ['#2a2434', 9, 40], bg: '#1a1622', bloom: 0.4, bloomThreshold: 1.0, vig: 0.44 }) },
    office: { group: G.office, env: RIG.interior({ az: -30, el: 45, exposure: 1.05, hemi: ['#f4f8ff', '#a89878', 0.7], sun: ['#fff4e4', 2.2, RIG.dir(-30, 45)], fill: ['#d8e8ff', 0.4, 'cam', -1], rim: ['#ffffff', 0.9, 'cam', 1], warm: 0.35, sat: 1.06, fog: ['#e8f0f8', 12, 50], bg: '#bfe4f8', bloom: 0.3, bloomThreshold: 1.1, vig: 0.3 }) },
    atel: { group: G.atel, env: RIG.interior({ az: -65, el: 58, exposure: 1.0, hemi: ['#fff2e0', '#6a5440', 0.6], sun: ['#fff0d8', 1.9, RIG.dir(-65, 58)], fill: ['#ffd8a8', 0.4, 'cam', -1], rim: ['#ffe8c8', 0.9, 'cam', 1], warm: 0.45, sat: 1.08, fog: ['#e8d8c0', 9, 40], bg: '#3a2e26', bloom: 0.35, bloomThreshold: 1.05, shadowSize: 9, vig: 0.36 }) },
  });
  // ---------------------------------------------------------------- orcs! (17.14 - 18.72): wide, a crane rising: the sculptor yanks the
  // sheet (17.16): under it, a giant clay orc, taller than him (17.65, a cloud of dust); at its feet, the tiny orange helper looks up
  const OR0 = aim(AW(-0.92, 1.3, -1.3), { d: 5.6, az: 0.12, el: -0.04, fov: 52, sx: 0.5, sy: 0.6 }), OR1 = aim(AW(-0.95, 1.5, -1.3), { d: 5.8, az: 0.02, el: 0.12, fov: 52, sx: 0.5, sy: 0.62 });
  shots.orcs = { set: 'atel', dof: 'auto', hand: 0.005, focus: () => AW(AT.ORC.x, 1.4, AT.ORC.z),
    cam: cam((c) => mixCam(OR0, OR1, smooth(clamp01((c.t - 17.14) / 1.58)))),
    act: (c) => { const t = c.t, SB = c.mark('sabana', 17.16), OC = c.mark('orco', 17.65); c.mark('sello_orcs', 17.94); atelLife(t, c); c.key(AT.orc.g, HN[0].g); AT.orcL.intensity = 2.2;
      const pull = sstep(SB, SB + 0.42, t), fly = clamp01((t - SB) / 0.45);
      orcAt(t, { flex: 0.05, nod: -0.05 * wob(t - OC, 3, 0.3), lean: 0.03 * wob(t - OC, 3, 0.3) });
      if (t < SB + 0.48) { const S = AT.sheet; S.visible = true; S.position.copy(AW(AT.ORC.x + 1.6 * fly * fly, 0.12 + 1.2 * Math.sin(PI * fly * 0.8) * fly, AT.ORC.z + 0.4 * fly)); S.rotation.set(0, 0.3, -1.3 * fly); S.scale.set(1 - 0.4 * fly, 1 - 0.5 * fly, 1 - 0.2 * fly); }
      else place(AT.heap, AW(AT.ORC.x + 1.55, 0, AT.ORC.z + 0.55), 0.4, { s: 0.9 });
      if (t > OC - 0.1) puff(t, AW(AT.ORC.x, 0.25, AT.ORC.z + 0.3), OC - 0.1, { n: 14, r: 0.9, s: 0.9, dur: 1.0, op: 0.5, up: 0.4 });
      // the sculptor pulls with both hands and stumbles back; two colleagues watch, impressed
      const sx = -0.32 + 0.22 * pull;
      guy(an1, t, 'atel', sx, -0.6, { yaw: -1.2, expr: [[17.14, 'happy'], [17.5, 'shock'], [17.9, 'happy']], at: [[17.14, AW(AT.ORC.x, 1.4, AT.ORC.z)], [17.6, orcHead()]], lean: [[17.14, 0.15], [SB + 0.2, -0.25], [17.9, -0.05]], react: [[OC, 'take', { k: 0.5 }]] });
      if (t < SB + 0.45) { const hp = AT.sheet.visible ? AW(AT.ORC.x + 0.5 + 1.2 * fly, 1.3 + 0.5 * fly, AT.ORC.z + 0.2) : null; if (hp) for (const s of [-1, 1]) blendReach(an1, s, hp.clone().add(V(0, 0, s * 0.08)), 1 - sstep(SB + 0.3, SB + 0.45, t), { pole: [s, -0.5, 0] }); }
      guy(an3, t, 'atel', 1.05, -0.35, { yaw: -1.3, expr: [[17.14, 'neutral'], [OC + 0.1, 'happy']], at: orcHead(), react: [[OC + 0.15, 'clap', { k: 0.7 }]] });
      // the tiny helper at the orc's feet: looks up, gulps
      hench(HN[0], AW(AT.ORC.x + 0.45, 0.12, AT.ORC.z + 0.5), 0.5, 0.24, henchLife(t, 0, { look: [0, -1], lid: 0, big: 1 + 0.2 * sstep(OC, OC + 0.2, t), arms: t > OC ? [[0.3, 2.3], [0.3, 2.3]] : [[0, 0.3], [0, 0.3]], mouth: t > OC && t < OC + 0.5 ? 0.6 : 0, lean: -0.3, squash: -0.1 * pulse(t, OC, OC + 0.3, 0.08) }));
      if (t > OC && t < OC + 0.6) spr('excl', henchHead(HN[0]).add(V(0, 0.25, 0)), 0.13 * popK(t, OC, 0.12), { top: true });
    },
  };
  // ---------------------------------------------------------------- orcs2 (18.72 - 21.08): medium, low angle, travelling along the strings:
  // charcoal sketches of an orc army with maces; the sheets sway in the fan's breeze; the sculptors below point and argue; on
  // «ejército» (20.0) the drawn army marches (four steps)
  const MARCH = [20.0, 20.18, 20.36, 20.54];
  const O20 = aim(AW(-1.72, 2.24, -2.9), { d: 4.15, az: -0.1, el: 0.0, fov: 44, sx: 0.5, sy: 0.5 }), O21 = aim(AW(-1.5, 2.24, -2.9), { d: 3.95, az: 0.1, el: -0.03, fov: 44, sx: 0.5, sy: 0.5 });
  shots.orcs2 = { set: 'atel', cap: 0.2, dof: 'auto', hand: 0.005, focus: () => AW(-1.6, 2.0, -2.85),
    cam: cam((c) => mixCam(O20, O21, smooth(clamp01((c.t - 18.72) / 2.36)))),
    act: (c) => { const t = c.t; c.mark('bocetos', 18.75); c.mark('marcha', 20.0); let mk2 = 0; for (const m of MARCH) if (t >= m) mk2++;
      atelLife(t, c, { army: t > 19.9, march: mk2 + clamp01((t - 20.54) * 2) * 0 }); AT.orcL.intensity = 1.6; AT.orcL.position.set(-1.0, 2.6, -0.4); for (const S of AT.sheets) S.g.scale.set(1.28, 1.1, 1);
      if (t > 19.98 && t < 20.8) for (let i = 0; i < 4; i++) if (t > MARCH[i] && t < MARCH[i] + 0.25) spr('star', AW(-2.6 + i * 0.6, 3.0, -2.75), 0.12 * popK(t, MARCH[i], 0.08) * (1 - sstep(MARCH[i] + 0.15, MARCH[i] + 0.25, t)), { top: true });
      // the two animators, low at the sides, three quarters to us: one points at the drawings, the other can't believe it
      guy(an1, t, 'atel', -2.08, -2.42, { yaw: 0.55, size: 0.9, y: -0.12, pose: [[18.72, 'point'], [19.6, 'talk'], [20.3, 'point']], expr: [[18.72, 'happy'], [20.0, 'smirk']], at: [[18.72, AW(-1.2, 2.3, -1.6)], [19.4, 'cam'], [20.0, AW(-1.2, 2.3, -1.6)]], mouth: 0.25 });
      guy(an2, t, 'atel', -1.12, -2.42, { yaw: -0.55, size: 0.9, y: -0.12, pose: [[18.72, 'shrug'], [19.5, 'facepalm'], [20.2, 'talk']], expr: [[18.72, 'neutral'], [19.5, 'bored'], [20.0, 'shock']], at: [[18.72, an1], [19.9, AW(-1.9, 2.4, -1.6)]], mouth: 0, react: [[20.0, 'take', { k: 0.8 }]] });
    },
  };
  // ---------------------------------------------------------------- orcs3 (21.08 - 22.65): close-up, low angle, slight drift: the clay orc
  // comes alive for a moment: flexes its biceps (21.15)... opens its mouth to roar (22.36) and out comes a tiny squeak; it looks
  // at its own mouth, baffled
  const O30 = aim(AW(AT.ORC.x, 1.62, AT.ORC.z), { d: 5.3, az: 0.2, el: -0.2, fov: 52, sx: 0.5, sy: 0.53 }), O31 = aim(AW(AT.ORC.x, 1.75, AT.ORC.z), { d: 5.0, az: -0.12, el: -0.22, fov: 53, sx: 0.5, sy: 0.55 });
  shots.orcs3 = { set: 'atel', cap: 0.17, dof: 'auto', hand: 0.005, focus: () => AW(AT.ORC.x, 2.1, AT.ORC.z + 0.3),
    cam: cam((c) => { const t = c.t, C = mixCam(O30, O31, smooth(clamp01((t - 21.08) / 1.45))), j = wob(t - 21.2, 8, 0.1) + wob(t - 21.76, 8, 0.12); C.pos.y += 0.02 * j; C.look.y += 0.035 * j; return C; }),
    act: (c) => { const t = c.t, BI = c.mark('biceps', 21.15), RU = c.mark('rugido', 22.36), B2 = 21.72; atelLife(t, c); c.key(AT.orc.g); AT.orcL.intensity = 2.8; place(AT.heap, AW(AT.ORC.x + 1.55, 0, AT.ORC.z + 0.55), 0.4, { s: 0.9 });
      const f1 = sstep(BI - 0.07, BI + 0.13, t), dip = pulse(t, BI + 0.3, B2 + 0.06, 0.12), back = 1 - 0.85 * sstep(RU + 0.12, RU + 0.24, t);
      const fl = f1 * (1 - 0.42 * dip) * (1 + 0.07 * Math.sin(t * 34) * pulse(t, B2 + 0.05, 22.2, 0.08)) * back, ro = pulse(t, RU - 0.1, RU + 0.3, 0.06);
      orcAt(t, { yaw: 0.2, flex: Math.min(1.08, fl), roar: ro, lean: -0.1 * sstep(22.05, RU - 0.05, t) + 0.05 * dip, nod: 0.3 * sstep(RU + 0.12, RU + 0.24, t), twist: 0.32 * (sstep(BI, BI + 0.2, t) - 2 * sstep(B2 - 0.12, B2 + 0.08, t) * 0.8), turn: -0.2 * sstep(BI, BI + 0.2, t) + 0.35 * sstep(B2 - 0.12, B2 + 0.08, t) });
      AT.orc.g.updateMatrixWorld(true); for (const T0 of [BI + 0.08, B2]) for (const a of AT.orc.arms) sparkle(t, a.bi.getWorldPosition(V()).add(V(0, 0.15, 0.25)), T0, { n: 6, r: 0.28, s: 0.16, dur: 0.4 });
      // the tiny helper at its feet copies the pose
      const h1 = sstep(BI + 0.05, BI + 0.25, t); hench(HN[0], AW(AT.ORC.x + 0.72, 0.12, AT.ORC.z + 0.62), 0.3, 0.36, henchLife(t, 0, { arms: [[0, 0.3 + 2.0 * h1], [0, 0.3 + 2.0 * h1]], squash: 0.18 * Math.sin(t * 20) * pulse(t, B2, 22.2, 0.1), lid: t > RU ? 0 : 0.35, big: t > RU ? 1.2 : 1, look: t > RU ? [-0.5, -1] : [0, 0], mouth: t > RU ? 0.7 : 0.1 }));
      if (t > RU) spr('note', orcHead().add(V(0.3, 0.1 + (t - RU) * 0.5, 0.3)), 0.24 * popK(t, RU, 0.08), { top: true, rot: 0.2 });
      if (t > RU + 0.12) spr('q', orcHead().add(V(-0.35, 0.42, 0.1)), 0.26 * popK(t, RU + 0.12, 0.1), { top: true });
    },
  };
  // ---------------------------------------------------------------- shrink~ (22.65 - 26.50): medium, travelling along the long table: the
  // maquettes from big to small, each one smaller and clumsier (23.0, 23.7, 24.4, 25.0); the second-to-last falls on its face (25.18);
  // the last one, our helper, trips over a modeling stick and grabs its neighbour's aerial (26.22)
  const HOPS = [23.0, 23.7, 24.4, 25.0, 25.5];
  const SH = (x, y, d) => aim(AW(x, y, AT.TBL.z), { d, az: 0.08, el: 0.12, fov: 42, sx: 0.5, sy: 0.5 });
  shots.shrink = { set: 'atel', dof: 'auto', hand: 0.004, focus: () => AW(lerp(ROWX[0], ROWX[4], smooth(clamp01((NOW - 22.65) / 3.6))), AT.TBL.y + 0.2, AT.TBL.z),
    cam: cam((c) => { const t = c.t, x = kf(t, [[22.65, ROWX[0] - 0.12], [23.1, ROWX[0]], [23.75, ROWX[1]], [24.45, ROWX[2]], [25.05, ROWX[3] - 0.04], [25.6, ROWX[3] + 0.06], [26.15, ROWX[4] - 0.12], [26.5, ROWX[4] - 0.16]]), us = clamp01((x - ROWX[0]) / (ROWX[4] - ROWX[0])); return SH(x, lerp(AT.TBL.y + 0.36, AT.TBL.y + 0.17, us), lerp(1.75, 1.3, us)); }),
    act: (c) => { const t = c.t; for (const h of HOPS.slice(0, 4)) c.mark('maqueta', h); const CA = c.mark('cae', 25.18), TR = c.mark('tropieza', 26.22); atelLife(t, c); c.key(AT.last.g, AT.pale.g);
      rowAt(t, c, { hops: HOPS, fall: CA, trip: TR });
      if (t > CA) { puff(t, AW(ROWX[3], AT.TBL.y + 0.02, AT.TBL.z + 0.15), CA, { n: 6, r: 0.08, s: 0.1, dur: 0.4, op: 0.5 }); spr('plof', AW(ROWX[3], AT.TBL.y + 0.25, AT.TBL.z + 0.15), 0.17 * popK(t, CA, 0.1) * (1 - sstep(CA + 0.45, CA + 0.6, t)), { top: true }); }
      AT.stick.rotation.z = PI / 2 + 0.25 * wob(t - (TR - 0.3), 6, 0.15);
      if (t > TR) spr('excl', AW(ROWX[4] + 0.02, AT.TBL.y + 0.2, AT.TBL.z + 0.05), 0.07 * popK(t, TR, 0.1), { top: true });

    },
  };
  // ---------------------------------------------------------------- villain! (26.50 - 28.46): medium, slow orbit: on a turntable (it starts
  // turning at 26.52), the villain maquette, short, maroon cape; tiny helpers clamber all over him: one steps on his cape, one pulls
  // his quiff (26.95), one dangles from his arm; he wears a face of infinite patience
  const VILP = () => ATT();
  const VI0 = () => aim(VILP().add(V(0, 0.28, 0)), { d: 1.55, az: 0.6, el: 0.14, fov: 44, sx: 0.5, sy: 0.54 }), VI1 = () => aim(VILP().add(V(0, 0.28, 0)), { d: 1.5, az: 0.18, el: 0.1, fov: 44, sx: 0.5, sy: 0.54 });
  shots.villain = { set: 'atel', cap: 0.86, dof: 'auto', hand: 0.004, focus: () => VILP().add(V(0, 0.35, 0)),
    cam: cam((c) => mixCam(VI0(), VI1(), smooth(clamp01((c.t - 26.5) / 1.96)))),
    act: (c) => { const t = c.t, TO = c.mark('torno', 26.52), TU = c.mark('tupe', 26.95); atelLife(t, c); c.key(vil.root);
      const rot = 0.5 * Math.max(0, t - TO) * Math.min(1, (t - TO) * 2);
      AT.disc.rotation.y = rot;
      const P0 = VILP(), yaw0 = 0.3 + rot;
      guy(vil, t, 'atel', P0.x - O.atel.x, P0.z - O.atel.z, { y: P0.y - O.atel.y, yaw: yaw0, pose: 'hips', expr: [[26.5, 'bored'], [TU, 'tired']], blink: t > TU + 0.1 ? 1 : undefined, headRoll: [[26.5, 0], [TU, 0.18], [TU + 0.4, 0.08]], life: { gaze: false } });
      // three helpers (0.11 m): on his head pulling the quiff, on the cape hem, dangling from his arm
      vil.root.updateMatrixWorld(true);
      const top = vil.head.localToWorld(V(0, 0.55, -0.05)), pullQ = sstep(TU - 0.15, TU, t) * (1 - sstep(TU + 0.35, TU + 0.6, t));
      hench(HN[1], top.clone().add(V(0, -0.02, 0)), yaw0 + PI, 0.1, henchLife(t, 1, { arms: [[2.2 + 0.4 * pullQ, 0.3], [2.2 + 0.4 * pullQ, 0.3]], lean: -0.5 * pullQ, mouth: 0.5, lid: 0.1, look: [0, 0.3] }));
      if (t > TU && t < TU + 0.5) spr('star', top.clone().add(V(0, 0.12, 0)), 0.06 * popK(t, TU, 0.1), { top: true, rot: t * 5 });
      const hem = vil.root.localToWorld(V(0.18, 0.02, -0.15));
      hench(HN[2], hem, yaw0 + 0.6, 0.11, henchLife(t, 2, { arms: [[0.4, 1.5], [0.4, 1.5]], mouth: 0.4 * Math.abs(Math.sin(t * 7)), legs: [0.5 * Math.sin(t * 10), -0.5 * Math.sin(t * 10)], look: [0.3, 0] }));
      vil.root.updateMatrixWorld(true); const hand = handOf(vil, 1);
      hench(HN[3], hand.clone().add(V(0, -0.1, 0)), yaw0 + 0.4, 0.1, { ...henchLife(t, 3, { arms: [[3.0, 0.1], [3.0, 0.1]], legs: [0.6 * Math.sin(t * 6), -0.6 * Math.sin(t * 6)], mouth: 0.6, lid: 0.0 }), rollG: 0.25 * Math.sin(t * 4) });
      // a fourth tumbles off the disc edge
      const fa = clamp01((t - 27.6) / 0.6); hench(HN[4], AW(AT.TT.x + Math.cos(rot + 2) * 0.24, AT.TT.y + 0.02 - 0.6 * fa * fa, AT.TT.z + Math.sin(rot + 2) * 0.24), rot, 0.1, { ...henchLife(t, 4, { arms: [[2.5 * fa, 2], [2.5 * fa, 2]], mouth: 0.5 * fa }), tip: 2.5 * fa });
      spr('steam', vil.head.localToWorld(V(0.3, -0.1, 0.5)), 0.08 * pulse(t, 27.9, 28.4, 0.15), { op: 0.6 });
    },
  };
  // ---------------------------------------------------------------- villain2 (28.46 - 30.36): wide, panning to the animators: on the
  // workshop monitor, the villain's test animation with his useless helpers; the four animators in front laugh and go «ooohh» (29.4),
  // one with a hand on her heart; laughter (30.12)
  const V20 = aim(AW(0.1, 1.6, -1.3), { d: 4.25, az: 0.08, el: -0.02, fov: 48, sx: 0.5, sy: 0.47 }), V21 = aim(AW(0.1, 1.66, -1.3), { d: 4.05, az: -0.04, el: 0.24, fov: 48, sx: 0.5, sy: 0.47 });
  shots.villain2 = { set: 'atel', cap: 0.87, dof: 'auto', hand: 0.005, focus: () => AW(0.1, 1.5, -1.0),
    cam: cam((c) => mixCam(V20, V21, smooth(clamp01((c.t - 28.46) / 1.9)))),
    act: (c) => { const t = c.t, OH = c.mark('ooh', 29.4), RS = c.mark('risas', 30.12); atelLife(t, c, { big: true }); c.key(AT.mon.mesh); AT.orcL.intensity = 3; AT.orcL.position.set(0.3, 2.5, 1.2);
      // the test monitor wheeled to the middle, higher and bigger: the villain and his useless helpers
      AT.avG.position.set(0.1, 0, -1.75); AT.avG.rotation.y = 0; AT.monG.position.y = 1.86; AT.monG.scale.setScalar(1.42);
      const MON = AW(0.1, 1.86, -1.2);
      guy(an1, t, 'atel', -0.56, -1.12, { yaw: 0.75, expr: [[28.46, 'happy']], at: [[28.46, MON], [29.55, 'cam'], [30.0, MON]], react: [[OH + 0.05, 'laugh', { k: 0.6 }], [RS, 'laugh', { k: 0.8 }]], pose: [[28.46, 'idle'], [28.6, 'point'], [29.4, 'belly']], mouth: t > RS ? 0.6 : 0.2 });
      guy(an3, t, 'atel', 0.76, -1.12, { yaw: -0.75, expr: [[28.46, 'happy'], [OH, 'sad'], [RS - 0.08, 'happy']], at: [[28.46, MON], [29.3, 'cam'], [29.9, MON]], mouth: t > OH && t < OH + 0.6 ? 0.5 : t > RS ? 0.5 : 0, headRoll: [[28.46, 0], [OH, 0.25], [RS, 0.05]], react: [[RS, 'laugh', { k: 0.6 }]] });
      blendReach(an3, 1, front(an3, 0.3, -0.08, -0.72), sstep(OH - 0.12, OH + 0.08, t) * (1 - sstep(RS, RS + 0.2, t)), { pole: [1, -0.5, 0.2] });
      if (t > OH) for (let i = 0; i < 3; i++) spr('heart', AW(0.5 - 0.26 * i, 2.02 + (t - OH) * 0.45 + 0.1 * (i % 2), -0.95), (0.2 - 0.03 * i) * popK(t, OH + 0.1 * i, 0.12), { top: true, op: 1 - clamp01((t - OH - 0.45) / 0.5) });
      if (t > OH) spr('oooh2', AW(0.5, 2.1, -0.95), 0.42 * popK(t, OH, 0.15) * (1 - sstep(OH + 0.58, OH + 0.7, t)), { top: true });
      if (t > RS) spr('ja', AW(-0.2, 2.08, -0.95), 0.36 * popK(t, RS, 0.1), { top: true });
    },
  };

  // ---------------------------------------------------------------- robot (30.36 - 31.44): back in the booth, slow push-in: the bulb
  // buzzes (30.38); he looks up, then at the folding chair «RESERVADO» with the headphones on it; the helpers on the monitor peek at it too
  const RB0 = aim(BW(-0.2, 1.3, -0.5), { d: 3.55, az: -0.38, el: 0.06, fov: 46, sx: 0.5, sy: 0.46 }), RB1 = aim(BW(-0.18, 1.34, -0.52), { d: 3.15, az: -0.34, el: 0.05, fov: 46, sx: 0.5, sy: 0.45 });
  shots.robot = { set: 'box', dof: 'auto', hand: 0.004, focus: () => DH(),
    cam: cam((c) => mixCam(RB0, RB1, smooth(clamp01((c.t - 30.36) / 1.08)))),
    act: (c) => { const t = c.t, BO = c.mark('bombilla', 30.38); boxLife(t, c, { bulb: 0.05 + 0.08 * pulse(t, BO, BO + 0.5, 0.1) }); c.key(BX.tent);
      if (t > BO && t < BO + 0.45) { const on = Math.sin(t * 60) > -0.2; BX.bulb.light.intensity = on ? 2.4 : 0.6; }
      monAt(t, 'peek', { k: sstep(30.7, 31.0, t) }); BX.micStand.position.x = BX.MIC.x - 0.42;
      const seat = chairW(-0.08, 0.5, 0.05);
      dirAt(t, DIRP[0], DIRP[1], { yaw: lerp(0.1, -0.7, sstep(30.62, 30.9, t)), expr: [[30.36, 'neutral'], [30.6, 'smirk']], at: [[30.36, BW(0.15, 2.2, 0.5)], [30.66, seat]], mouth: 0,
        headPitch: [[30.36, 0], [30.45, -0.22], [30.66, 0.12]], pose: [[30.36, 'idle'], [30.75, 'scratch']], browLift: kf(t, [[30.36, 0], [30.45, 10], [30.75, 4]]) });
      maqAt(t, { look: [0.7, 0.0], lid: 0.1, arms: [[0.4, 0.4], [0.4, 0.4]], tilt: 0.25, mouth: 0 });
    },
  };

  // ================================================================ set 3: the sound studio (another building; night): acoustic foam,
  // a big mixing desk with meters, a modular synth full of patch cables, a reel-to-reel, the booth behind glass with its ON AIR lamp
  const SD = {};
  const SW = (x, y, z) => W3('sound', x, y, z);
  { const g = G.sound;
    g.add(flat(7, 6, '#3a3442', 0, 0, 0)); g.add(flat(3.2, 2.6, '#5a2a3a', 0.3, 0.012, 0.2));
    const foam = toonMat('#ffffff', { map: rtex(128, 128, eggDraw('#3a3a6a'), 6, 3) });
    const wb = mesh(new THREE.BoxGeometry(7, 3, 0.1), foam); wb.position.set(0, 1.5, -2.3); g.add(wb);
    const wl = mesh(new THREE.BoxGeometry(0.1, 3, 6), foam); wl.position.set(-3.0, 1.5, 0); g.add(wl);
    const wr = mesh(new THREE.BoxGeometry(0.1, 3, 6), toonMat('#4a3a5a')); wr.position.set(3.0, 1.5, 0); g.add(wr);
    g.add(box(7, 0.1, 6, '#26222e', 0, 3.0, 0, 0.004));
    for (let i = 0; i < 9; i++) g.add(box(0.08, 3, 0.05, '#7a5a3a', -2.9 + i * 0.12, 1.5, -2.22, 0.002));
    // the booth window on the back wall (warm light inside, a mic and a stool), the ON AIR lamp above it
    SD.win = { x: 1.35, y: 1.45, w: 1.5, h: 0.9 };
    g.add(plane(SD.win.w, SD.win.h, emis('#8a6a4a', 0.9), SD.win.x, SD.win.y, -2.24));
    const bmic = new THREE.Group(); bmic.position.set(SD.win.x + 0.15, 0, -2.235); g.add(bmic);
    textPlane(bmic, (c, W, H) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, W, H); c.fillStyle = '#2a1a12'; c.fillRect(W * 0.48, H * 0.3, W * 0.04, H * 0.7); c.beginPath(); c.ellipse(W * 0.5, H * 0.24, W * 0.09, H * 0.11, 0, 0, 7); c.fill(); c.strokeStyle = '#2a1a12'; c.lineWidth = 5; c.beginPath(); c.arc(W * 0.5, H * 0.24, W * 0.16, 0, 7); c.stroke(); c.fillRect(W * 0.25, H * 0.75, W * 0.5, H * 0.05); }, 0.6, 0.9, -0.15, SD.win.y, 0.002, 0, 128);
    for (const [w2, h2, x, y] of [[SD.win.w + 0.12, 0.08, 0, SD.win.h / 2 + 0.04], [SD.win.w + 0.12, 0.08, 0, -SD.win.h / 2 - 0.04], [0.08, SD.win.h, -SD.win.w / 2 - 0.02, 0], [0.08, SD.win.h, SD.win.w / 2 + 0.02, 0], [0.04, SD.win.h, 0.1, 0]]) g.add(box(w2, h2, 0.08, '#1a1a22', SD.win.x + x, SD.win.y + y, -2.2, 0.003));
    SD.air = plane(0.46, 0.14, emis('#ff3030', 1.6), SD.win.x, SD.win.y + 0.62, -2.23); g.add(SD.air);
    textPlane(g, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#fff'; fitLetter(c, 'ON AIR', W / 2, H / 2, W * 0.8, H * 0.7, '#ffffff', CH); }, 0.44, 0.12, SD.win.x, SD.win.y + 0.62, -2.22, 0, 128, true);
    // the mixing desk: a slanted top with rows of faders and knobs, LED meters
    SD.DK = { x: -0.1, z: -0.45, y: 0.82 };
    const dk = new THREE.Group(); dk.position.set(SD.DK.x, 0, SD.DK.z); dk.rotation.y = PI; g.add(dk);
    dk.add(box(2.4, 0.78, 0.9, '#2a2a32', 0, 0.39, 0, 0.008));
    const top = new THREE.Group(); top.position.set(0, 0.8, 0); top.rotation.x = 0.28; dk.add(top);
    top.add(box(2.4, 0.06, 0.92, '#3a3a44', 0, 0, 0, 0.006));
    SD.faders = [];
    for (let i = 0; i < 16; i++) { const x = -1.08 + i * 0.144; top.add(box(0.012, 0.004, 0.22, '#111', x, 0.032, 0.18, 0)); const f = box(0.05, 0.03, 0.03, ['#e8e8e8', '#e83a3a', '#3a8ae8', '#e8c83a'][i % 4], x, 0.05, 0.18, 0.002); top.add(f); SD.faders.push(f);
      for (let j = 0; j < 4; j++) top.add(cylM(0.016, 0.016, 0.02, ['#d8d8d8', '#e8a03a', '#5ad08a', '#d8d8d8'][j], x, 0.04, -0.06 - j * 0.07, 0.002, 10)); }
    // LED meters (a dyn strip) on the desk's bridge
    top.add(box(2.4, 0.16, 0.06, '#1a1a22', 0, 0.09, -0.42, 0.004)); SD.meter = screen(top, 2.2, 0.1, 0, 0.09, -0.388, 0, 512, 1.1);
    // the keyboard on the desk's front shelf
    SD.kb = new THREE.Group(); SD.kb.position.set(0.55, 0.86, 0.5); dk.add(SD.kb); SD.kb.add(box(0.5, 0.025, 0.16, '#d8d8dc', 0, 0, 0, 0.003)); for (let i = 0; i < 4; i++) SD.kb.add(box(0.46, 0.006, 0.025, '#8a8a92', 0, 0.015, -0.055 + i * 0.037, 0));
    // the computer screen above the desk (the helpers, synthesised): turned towards the front
    SD.scrG = new THREE.Group(); SD.scrG.position.set(-0.5, 2.18, -1.95); SD.scrG.rotation.y = 0.1; SD.scrG.scale.setScalar(1.5); g.add(SD.scrG);
    SD.scrG.add(box(1.02, 0.62, 0.05, '#101014', 0, 0, -0.03, 0.006)); SD.scrG.add(box(0.06, 0.5, 0.04, '#2a2a30', 0, -0.5, -0.06, 0.004));
    SD.scr = screen(SD.scrG, 0.95, 0.55, 0, 0, 0.0, 0, 512, 0.95);
    // two big monitor speakers on stands
    SD.spk = [-1.65, 1.05].map((x) => { const s2 = new THREE.Group(); s2.position.set(x, 0, -1.55); g.add(s2); s2.add(cylM(0.03, 0.03, 1.0, '#222', 0, 0.5, 0, 0.003, 8)); s2.add(rbox(0.32, 0.48, 0.3, 0.03, '#1a1a1e', 0, 1.24, 0, 0.006)); const cn = cylM(0.11, 0.09, 0.03, '#3a3a42', 0, 1.18, 0.16, 0.003, 18); cn.rotation.x = PI / 2; s2.add(cn); s2.cone = cn; s2.add(cylM(0.04, 0.04, 0.02, '#5a5a62', 0, 1.38, 0.155, 0.002, 12)); return s2; });
    for (const s2 of SD.spk) s2.children[s2.children.length - 1].rotation.x = PI / 2;
    // the modular synth cabinet (left): panels of knobs and blinking LEDs, patch cables hanging in loops
    SD.SY = { x: -1.95, z: -1.0 };
    const sy = new THREE.Group(); sy.position.set(SD.SY.x, 0, SD.SY.z); sy.rotation.y = 0.75; g.add(sy); SD.syG = sy;
    sy.add(box(1.1, 1.9, 0.4, '#5a3a22', 0, 0.95, 0, 0.008));
    SD.leds = [];
    for (let r = 0; r < 4; r++) { sy.add(box(1.0, 0.36, 0.02, '#c8c8c0', 0, 0.55 + r * 0.4, 0.21, 0.003));
      for (let i = 0; i < 7; i++) { adx(sy, cylM(0.022, 0.022, 0.03, ['#1a1a1a', '#e8e8e8'][(i + r) % 2], -0.42 + i * 0.14, 0.62 + r * 0.4, 0.23, 0.002, 10)).rotation.x = PI / 2; const L = ball(0.012, '#ff4030', -0.42 + i * 0.14, 0.47 + r * 0.4, 0.225, 0, 8); L.material = emis(['#ff4030', '#3aff6a', '#ffd040'][(i + r) % 3], 1.4); sy.add(L); SD.leds.push(L); } }
    for (let i = 0; i < 12; i++) { const a = V(-0.42 + (i % 7) * 0.14, 0.62 + (i % 4) * 0.4, 0.25), b = V(-0.42 + ((i * 3) % 7) * 0.14, 0.62 + ((i + 2) % 4) * 0.4, 0.25), m2 = a.clone().lerp(b, 0.5).add(V(0, -0.25, 0.08));
      const cv = new THREE.QuadraticBezierCurve3(a, m2, b); const tg = new THREE.TubeGeometry(cv, 14, 0.008, 5); sy.add(outline(mesh(tg, toonMat(['#e83a3a', '#3a8ae8', '#e8c83a', '#5ad08a', '#e87ad8'][i % 5])), 0.002)); }
    // the reel-to-reel on a stand (right): two spinning reels
    const rr = new THREE.Group(); rr.position.set(2.05, 0, -1.35); rr.rotation.y = -0.45; g.add(rr);
    rr.add(box(0.7, 0.9, 0.5, '#3a3a40', 0, 0.45, 0, 0.006)); rr.add(box(0.72, 0.7, 0.22, '#d8d4c8', 0, 1.25, 0, 0.006));
    SD.reels = [-0.17, 0.17].map((x) => { const r2 = new THREE.Group(); r2.position.set(x, 1.38, 0.115); rr.add(r2); const d2 = cylM(0.14, 0.14, 0.012, '#9a9aa2', 0, 0, 0, 0.003, 24); d2.rotation.x = PI / 2; r2.add(d2); for (let k = 0; k < 3; k++) { const h2 = box(0.04, 0.2, 0.016, '#3a3a40', 0, 0, 0.004, 0); h2.rotation.z = k * PI / 3; r2.add(h2); } const tp = cylM(0.09, 0.09, 0.014, '#4a3020', 0, 0, 0.002, 0, 20); tp.rotation.x = PI / 2; r2.add(tp); return r2; });
    // a lava lamp and a plant on the desk's side, framed gold records on the walls (our own), cables on the floor
    SD.lava = new THREE.Group(); SD.lava.position.set(0.95, 0.82, -0.3); g.add(SD.lava); SD.lava.add(cylM(0.05, 0.07, 0.08, '#aaa', 0, 0.04, 0, 0.002, 12)); SD.lava.add(cylM(0.04, 0.05, 0.24, '#ff7a3a', 0, 0.2, 0, 0.002, 12)); SD.blobs = [0, 1, 2].map((i) => { const b2 = ball(0.022, '#ffd040', 0, 0.15 + i * 0.05, 0, 0, 10); b2.material = emis('#ffd040', 1.2); SD.lava.add(b2); return b2; });
    for (let i = 0; i < 2; i++) { const fr = new THREE.Group(); fr.position.set(-1.6 + i * 0.75, 2.2, -2.24); g.add(fr); fr.add(box(0.5, 0.62, 0.03, '#1a1a1a', 0, 0, 0, 0.003)); const disc = cylM(0.17, 0.17, 0.01, '#e8c040', 0, 0.04, 0.02, 0, 24); disc.rotation.x = PI / 2; fr.add(disc); fr.add(box(0.36, 0.08, 0.01, '#e8e4dc', 0, -0.22, 0.02, 0)); }
    for (let i = 0; i < 5; i++) g.add(tube(V(-1.0 + i * 0.4, 0.01, -0.4), V(-0.6 + i * 0.5, 0.01, 0.6 + 0.1 * i), 0.012, '#1a1a1a', 0, 5));
    SD.chair = new THREE.Group(); g.add(SD.chair); SD.chair.add(cylM(0.24, 0.24, 0.07, '#1a1a1e', 0, 0.5, 0, 0.004, 18)); SD.chair.add(rbox(0.44, 0.5, 0.06, 0.03, '#1a1a1e', 0, 0.82, -0.22, 0.004)); SD.chair.add(cylM(0.025, 0.025, 0.42, '#888', 0, 0.25, 0, 0.002, 8)); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; SD.chair.add(tube(V(0, 0.05, 0), V(Math.cos(a) * 0.26, 0.03, Math.sin(a) * 0.26), 0.015, '#333', 0.002, 5)); }
    SD.lamp = K.lamp(g, { kind: 'desk', x: -1.1, y: 0.82, z: -0.35, shade: '#3a3a44', color: '#ffe0b0', power: 0.6 });
  }
  const sdScrAt = (t, o = {}) => SD.scr.d.draw(`${Math.floor(t * 15)}|${q20(o.robot ?? 0)}|${q20(o.stamp ?? 0)}`, (c, W, H) => { const [vx, vy, vw, vh] = appFrame(c, W, H, { t, title: 'voz_sintetizada_v3.wav', sky: '#28304a', sky2: '#3a4a6a', floor: '#4a4a5a', floor2: '#3a3a4a', rec: false });
    c.save(); c.beginPath(); c.rect(vx, vy, vw, vh); c.clip(); const gy = vy + vh * 0.9, R = o.robot ?? 0;
    for (let i = 0; i < 3; i++) { const ph = t * (R > 0.5 ? 14 : 4) + i * 2; const stiff = R > 0.5; henchArt(c, vx + vw * (0.22 + i * 0.28), gy - (stiff ? Math.abs(Math.round(Math.sin(ph))) * 6 : 0), vh * 0.55, { ant: 1 + i, robot: R > 0.5, mouth: R > 0.3 ? (Math.sin(ph * 2) > 0 ? 0.7 : 0.1) : 0, arms: stiff ? (Math.floor(ph) % 2 ? 'up' : 'down') : 'down', rot: stiff ? 0 : 0.05 * Math.sin(ph), lid: stiff ? 0.45 : 0.1, look: [0, 0] }); }
    if (R > 0.3) { c.strokeStyle = '#5ad0ff'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 60; i++) { const x = vx + vw * 0.05 + i / 60 * vw * 0.9; c.lineTo(x, vy + vh * 0.16 + (Math.sign(Math.sin(i * 1.3 + t * 30)) * 0.5 + 0.5) * vh * 0.1 * R); } c.stroke(); }
    c.restore();
    const S = o.stamp ?? 0; if (S > 0) { c.save(); c.translate(W / 2, H * 0.52); c.rotate(-0.18); const sc = 1 + 1.2 * (1 - Math.min(1, S * 1.6)); c.scale(sc, sc); c.globalAlpha = Math.min(1, S * 3); c.strokeStyle = '#e8323a'; c.lineWidth = H * 0.03; c.fillStyle = 'rgba(255,250,240,0.95)'; c.fillRect(-W * 0.4, -H * 0.13, W * 0.8, H * 0.26); c.strokeRect(-W * 0.4, -H * 0.13, W * 0.8, H * 0.26); fitLetter(c, 'DESCARTADO', 0, 0, W * 0.66, H * 0.16, '#e8323a', CH); c.restore(); } });
  const meterAt = (t, k) => SD.meter.d.draw(`${Math.floor(t * 20)}`, (c, W, H) => { c.fillStyle = '#0a0a0e'; c.fillRect(0, 0, W, H); for (let i = 0; i < 32; i++) { const v = (0.3 + 0.7 * Math.abs(Math.sin(t * (3 + i % 5) + i))) * k; for (let j = 0; j < 10; j++) { if (j / 10 > v) break; c.fillStyle = j > 7 ? '#ff4030' : j > 5 ? '#ffd040' : '#3aff6a'; c.fillRect(i * W / 32 + 2, H - (j + 1) * H / 10 + 1, W / 32 - 4, H / 10 - 2); } } });
  const soundLife = (t, c, o = {}) => { for (const [i, L] of SD.leds.entries()) L.visible = Math.sin(t * (2 + (i % 5)) + i * 1.7) > -0.3; for (const r of SD.reels) c.spin(r, -2.2, 'z');
    for (const [i, b] of SD.blobs.entries()) b.position.y = 0.12 + 0.09 * (0.5 + 0.5 * Math.sin(t * 0.8 + i * 2.1)); SD.air.material.opacity = 1; c.flicker(SD.air, 0.1, 1.2);
    for (const [i, f] of SD.faders.entries()) f.position.z = 0.18 + 0.07 * Math.sin(t * 0.7 + i) * (o.faders ?? 0.3);
    meterAt(t, o.meter ?? 0.7); for (const s2 of SD.spk) s2.cone.scale.setScalar(1 + 0.08 * (o.pump ?? 0.3) * Math.abs(Math.sin(t * 13 + s2.position.x))); };
  // ---------------------------------------------------------------- robot2! (31.44 - 34.80): wide, travelling left along the desk: the sound
  // expert types (31.65), all pride; on the screen the helpers speak like robots (33.15), DESCARTADO stamps the screen (34.05), the synth
  // sparks and spits smoke (34.52); he jumps back
  const R20 = aim(SW(-0.1, 1.55, -1.3), { d: 3.75, az: 0.22, el: 0.12, fov: 48, sx: 0.5, sy: 0.47 }), R21 = aim(SW(-0.28, 1.6, -1.3), { d: 3.5, az: -0.06, el: 0.14, fov: 48, sx: 0.5, sy: 0.47 });
  shots.robot2 = { set: 'sound', cap: 0.85, dof: 'auto', hand: 0.005, focus: () => headW(exp),
    cam: cam((c) => mixCam(R20, R21, smooth(clamp01((c.t - 31.44) / 3.36)))),
    act: (c) => { const t = c.t, TE = c.mark('teclea', 31.65), RO = c.mark('robot', 33.15), SE = c.mark('sello', 34.05), CH2 = c.mark('chispazo', 34.52);
      soundLife(t, c, { pump: t > RO ? 1 : 0.2, meter: t > RO ? 1 : 0.5 }); c.key(exp, SD.scr.mesh);
      sdScrAt(t, { robot: sstep(RO - 0.05, RO + 0.1, t), stamp: clamp01((t - SE) / 0.35) });
      place(SD.chair, SW(0.9, 0, -1.45), 0.9 + 0.08 * Math.sin(t * 1.3));
      // the expert: types fast (hands bobbing on the keyboard), shows off at «robot», shrugs at the stamp, jumps at the spark
      const jump = sstep(CH2, CH2 + 0.15, t);
      guy(exp, t, 'sound', 0.15 + 0.2 * jump, -1.15 - 0.1 * jump, { yaw: -0.15 + 0.5 * jump, expr: [[31.44, 'smirk'], [RO, 'happy'], [SE, 'shock'], [SE + 0.3, 'sad'], [CH2, 'shock']], at: [[31.44, 'cam'], [32.05, SW(-0.9, 1.9, 0.2)], [32.55, 'cam'], [SE, SW(-1.0, 2.1, -0.2)], [CH2, SW(SD.SY.x + 0.4, 1.3, 0.0)]], mouth: t > RO && t < SE ? 0.35 : 0,
        react: [[CH2, 'take', { k: 1 }]], pose: [[31.44, 'idle'], [RO + 0.2, 'fist'], [SE + 0.1, 'shrug']] });
      const kbP = SD.kb.getWorldPosition(V());
      if (t < RO + 0.15) for (const s of [-1, 1]) blendReach(exp, s, kbP.clone().add(V(s * -0.12, 0.05 + 0.03 * Math.abs(Math.sin(t * 22 + s)) * sstep(TE - 0.1, TE, t), 0)), sstep(31.44, 31.6, t) * (1 - sstep(RO, RO + 0.15, t)), { pole: [s, -0.6, 0] });
      if (t > RO && t < RO + 0.9) for (let i = 0; i < 2; i++) spr('bzz', SD.scr.mesh.getWorldPosition(V()).add(V(-0.5 + i * 1.02, -0.4 + 0.8 * i, 0.12)), 0.34 * popK(t, RO + i * 0.15, 0.1) * (1 - sstep(RO + 0.7, RO + 0.9, t)), { top: true, rot: 0.15 * (i ? 1 : -1) });
      if (t > CH2 - 0.02) { const P = SW(SD.SY.x + 0.25, 1.35, SD.SY.z + 0.35); sparkle(t, P, CH2, { n: 12, r: 0.5, s: 0.16, dur: 0.6 }); puff(t, P.clone().add(V(0, 0.1, 0)), CH2 + 0.05, { n: 8, r: 0.35, s: 0.3, dur: 0.9, op: 0.55, up: 0.6 }); spr('star', P, 0.3 * popK(t, CH2, 0.06) * (1 - sstep(CH2 + 0.12, CH2 + 0.22, t)), { add: true }); }
    },
  };
  // ---------------------------------------------------------------- send! (34.80 - 35.89): detail, high top shot over the cart: the e-mail
  // with «prueba_voz_+6.wav»; his hand on the mouse clicks ENVIAR (35.70); the maquette beside it crosses its mittens
  const SN0 = aim(lapW(0.55, 0.4), { d: 0.75, az: BX.CART.ry + 0.55, el: 0.95, fov: 46, sx: 0.4, sy: 0.46, roll: 0.06 }), SN1 = aim(lapW(0.6, 0.45), { d: 0.9, az: BX.CART.ry + 0.3, el: 1.05, fov: 46, sx: 0.4, sy: 0.48, roll: -0.02 });
  shots.send = { set: 'box', dof: 'auto', hand: 0.003, focus: () => lapW(0.66, 0.2), get motionBlur() { return 0.004; },
    cam: cam((c) => mixCam(SN0, SN1, smooth(clamp01((c.t - 34.8) / 1.09)))),
    act: (c) => { const t = c.t, EN = c.mark('enviar', 35.7); boxLife(t, c, { motes: false }); c.key(BX.lap.mesh);
      lapAt(t, 'mail', { k: clamp01((t - EN) / 0.08), since: t - EN });
      // the director stands at the cart (only his hand and sleeve reach into the shot)
      dirAt(t, DIRP[0], DIRP[1], { yaw: 0.55, expr: [[34.8, 'neutral'], [EN, 'smirk']], at: lapW(0.6, 0.3), lean: 0.12, headPitch: 0.25 });
      const click = pulse(t, EN - 0.05, EN + 0.1, 0.04); BX.mouse.position.z = 0.12 + 0.05 * sstep(34.8, 35.5, t); BX.mouse.position.x = -0.2 + 0.03 * sstep(35.1, 35.55, t);
      const mw = cartW(BX.mouse.position.x, BX.CART.y + 0.05, BX.mouse.position.z);
      blendReach(dir, 1, mw.clone().add(V(0, 0.01 - 0.008 * click, 0)), 1, { pole: [1, -0.5, -0.3] });
      maqAt(t, { look: [-0.4, 0.5], lid: 0, big: 1.1, arms: [[1.6, -0.5], [1.6, -0.5]], squash: 0.05 * Math.sin(t * 9), mouth: 0, tilt: 0.15 * Math.sin(t * 2) }, { pos: lapL(0.3, 0, -0.06), yaw: BX.CART.ry - 0.8, size: 0.2 });
      if (t > EN) { sparkle(t, lapW(0.8, 0.15), EN, { n: 6, r: 0.08, s: 0.03, dur: 0.4 }); spr('clic', lapW(0.9, 0.5).add(V(0, 0.08, 0)), 0.12 * popK(t, EN, 0.08) * (1 - sstep(EN + 0.15, EN + 0.19, t)), { top: true }); }
    },
  };

  // ================================================================ set 4: the studio boss's office (Santa Monica, morning): a wall of
  // glass over palms and the sea, a glass desk, a Newton's cradle, a big plant; he listens with huge headphones
  const OF = {};
  const OW = (x, y, z) => W3('office', x, y, z);
  { const g = G.office;
    g.add(flat(8, 6, '#d8cbb4', 0, 0, 0)); g.add(flat(3.6, 2.4, '#7a8aa8', 0.2, 0.012, 0.2));
    g.add(box(0.1, 3.2, 6, '#efe8dc', -3.0, 1.6, 0, 0.004)); g.add(box(0.1, 3.2, 6, '#e8e0d2', 3.0, 1.6, 0, 0.004)); g.add(box(8, 0.1, 6, '#f4efe6', 0, 3.2, 0, 0.004));
    // the glass wall (back, z -2.2): mullions; beyond, the view: sky, the sea with glints, palms swaying, a pier
    for (let i = 0; i < 6; i++) g.add(box(0.06, 3.2, 0.08, '#d8d8dc', -2.95 + i * 1.18, 1.6, -2.2, 0.003)); g.add(box(8, 0.08, 0.08, '#d8d8dc', 0, 0.1, -2.2, 0.003));
    OF.view = textPlane(g, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H * 0.6); gr.addColorStop(0, '#5aa8e8'); gr.addColorStop(1, '#bfe4f8'); c.fillStyle = gr; c.fillRect(0, 0, W, H * 0.6); c.fillStyle = '#2a7ab8'; c.fillRect(0, H * 0.6, W, H * 0.16); c.fillStyle = '#e8d8a8'; c.fillRect(0, H * 0.76, W, H * 0.24);
      c.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(W * (0.15 + i * 0.25), H * (0.15 + 0.06 * (i % 2)), W * 0.07, H * 0.03, 0, 0, 7); c.fill(); }
      c.fillStyle = '#8a6a4a'; c.fillRect(W * 0.62, H * 0.58, W * 0.36, H * 0.02); for (let i = 0; i < 9; i++) c.fillRect(W * (0.63 + i * 0.04), H * 0.58, W * 0.006, H * 0.07); }, 9, 4.2, 0.3, 1.7, -3.6, 0, 512, true);
    OF.palms = []; for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.position.set(-2.4 + i * 1.6 + hash(i, 2) * 0.4, 0, -3.2); g.add(p); const h = 2.6 + hash(i, 3) * 0.9; p.add(tube(V(0, 0, 0), V(0.15, h, 0), 0.07, '#8a6a4a', 0.004, 6)); const crown = new THREE.Group(); crown.position.set(0.15, h, 0); p.add(crown); for (let k = 0; k < 7; k++) { const lf = new THREE.Group(); lf.rotation.set(0, k / 7 * PI * 2, 0); crown.add(lf); const l2 = mesh(new THREE.ConeGeometry(0.12, 1.0, 4), toonMat('#3a8a4a')); l2.rotation.z = -1.9; l2.position.set(0.45, -0.12, 0); outline(l2, 0.004); lf.add(l2); } OF.palms.push(crown); }
    OF.glint = []; for (let i = 0; i < 8; i++) { const gl = plane(0.18, 0.03, emis('#ffffff', 1.4), -2.8 + i * 0.8, 0.45 + 0.08 * (i % 3), -3.55); g.add(gl); OF.glint.push(gl); }
    // the glass desk on chrome legs; a laptop; the desk phone with its curly cord; a Newton's cradle; a plant; framed posters (our own art)
    OF.DK = { x: 0.1, z: -0.7, y: 0.74 };
    const gl2 = mesh(new THREE.BoxGeometry(1.8, 0.03, 0.85), new THREE.MeshStandardMaterial({ color: '#bfe8f0', transparent: true, opacity: 0.45, roughness: 0.1 })); gl2.position.set(OF.DK.x, OF.DK.y, OF.DK.z); g.add(gl2); outline(gl2, 0.006);
    for (const sx of [-1, 1]) g.add(tube(V(OF.DK.x + sx * 0.8, 0, OF.DK.z - 0.3), V(OF.DK.x + sx * 0.8, OF.DK.y, OF.DK.z + 0.3), 0.018, '#c8ccd4', 0.003, 8)), g.add(tube(V(OF.DK.x + sx * 0.8, 0, OF.DK.z + 0.3), V(OF.DK.x + sx * 0.8, OF.DK.y, OF.DK.z - 0.3), 0.018, '#c8ccd4', 0.003, 8));
    OF.lapG = new THREE.Group(); OF.lapG.position.set(OF.DK.x - 0.35, OF.DK.y + 0.015, OF.DK.z + 0.05); OF.lapG.rotation.y = PI - 0.35; g.add(OF.lapG); OF.lapG.add(box(0.36, 0.015, 0.25, '#b8bcc4', 0, 0, 0, 0.003)); const lid = new THREE.Group(); lid.position.set(0, 0.01, -0.12); lid.rotation.x = -0.25; OF.lapG.add(lid); lid.add(box(0.36, 0.24, 0.012, '#b8bcc4', 0, 0.12, 0, 0.003)); OF.lap = screen(lid, 0.33, 0.21, 0, 0.12, 0.008, 0, 256, 1.0);
    OF.phone = new THREE.Group(); OF.phone.position.set(OF.DK.x + 0.45, OF.DK.y + 0.015, OF.DK.z + 0.1); OF.phone.rotation.y = PI + 0.4; g.add(OF.phone); OF.phone.add(rbox(0.2, 0.06, 0.2, 0.02, '#2a2a30', 0, 0.03, 0, 0.003)); for (let i = 0; i < 9; i++) OF.phone.add(box(0.025, 0.006, 0.025, '#d8d8d8', -0.04 + (i % 3) * 0.04, 0.062, -0.02 + Math.floor(i / 3) * 0.04, 0));
    OF.hand = prop(new THREE.Group()); OF.hand.add(rbox(0.05, 0.05, 0.2, 0.02, '#2a2a30', 0, 0, 0, 0.003)); OF.hand.add(rbox(0.06, 0.04, 0.06, 0.015, '#2a2a30', 0, -0.02, -0.09, 0.003)); OF.hand.add(rbox(0.06, 0.04, 0.06, 0.015, '#2a2a30', 0, -0.02, 0.09, 0.003));
    OF.HS0 = V(OF.DK.x + 0.45, OF.DK.y + 0.085, OF.DK.z + 0.06);
    OF.cradle = new THREE.Group(); OF.cradle.position.set(OF.DK.x + 0.05, OF.DK.y + 0.015, OF.DK.z - 0.25); g.add(OF.cradle); OF.cradle.add(box(0.3, 0.015, 0.14, '#2a2a30', 0, 0, 0, 0.002)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) OF.cradle.add(tube(V(sx * 0.14, 0, sz * 0.06), V(sx * 0.14, 0.2, sz * 0.06), 0.004, '#c8ccd4', 0, 4)); OF.cradle.add(tube(V(-0.14, 0.2, -0.06), V(0.14, 0.2, -0.06), 0.004, '#c8ccd4', 0, 4)); OF.cradle.add(tube(V(-0.14, 0.2, 0.06), V(0.14, 0.2, 0.06), 0.004, '#c8ccd4', 0, 4));
    OF.balls = [0, 1, 2, 3, 4].map((i) => { const pv = new THREE.Group(); pv.position.set(-0.08 + i * 0.04, 0.2, 0); OF.cradle.add(pv); pv.add(tube(V(0, 0, -0.06), V(0, -0.14, 0), 0.0015, '#888', 0, 3)); pv.add(tube(V(0, 0, 0.06), V(0, -0.14, 0), 0.0015, '#888', 0, 3)); pv.add(ball(0.02, '#d8dce4', 0, -0.15, 0, 0.002, 12)); return pv; });
    OF.plant = new THREE.Group(); OF.plant.position.set(-1.7, 0, -1.3); g.add(OF.plant); OF.plant.add(cylM(0.2, 0.15, 0.4, '#e8e4dc', 0, 0.2, 0, 0.005, 18)); for (let k = 0; k < 9; k++) { const lf = new THREE.Group(); lf.position.y = 0.4; lf.rotation.set(0.3 + 0.2 * hash(k, 1), k * 0.7, 0); OF.plant.add(lf); const l2 = mesh(new THREE.SphereGeometry(0.16, 10, 8), toonMat('#3a7a3a')); l2.scale.set(0.45, 1.6, 0.15); l2.position.y = 0.3; outline(l2, 0.004); lf.add(l2); }
    for (let i = 0; i < 2; i++) textPlane(g, (c, W, H) => { c.fillStyle = '#1a1a22'; c.fillRect(0, 0, W, H); c.fillStyle = i ? '#f7891f' : '#5aa8e8'; c.fillRect(W * 0.06, H * 0.05, W * 0.88, H * 0.72); henchArt(c, W * 0.5, H * 0.7, H * 0.55, { ant: 1 + i, arms: i ? 'cheer' : 'wave', mouth: 0.4, lid: 0.1 }); fitLetter(c, i ? 'PROYECTO B' : 'PROYECTO A', W / 2, H * 0.87, W * 0.8, H * 0.08, '#ffffff', CH); }, 0.7, 1.0, -2.94, 1.75, -0.4 + i * 1.1, PI / 2, 256);
    OF.chair = new THREE.Group(); g.add(OF.chair); OF.chair.add(cylM(0.26, 0.26, 0.08, '#e8e4dc', 0, 0.48, 0, 0.004, 18)); OF.chair.add(rbox(0.5, 0.7, 0.08, 0.04, '#e8e4dc', 0, 0.9, -0.24, 0.004)); OF.chair.add(cylM(0.025, 0.025, 0.42, '#888', 0, 0.25, 0, 0.002, 8));
  }
  const ofLapAt = (t) => OF.lap.d.draw(`${Math.floor(t * 8)}`, (c, W, H) => { c.fillStyle = '#e8eaee'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a6ac8'; c.fillRect(0, 0, W, H * 0.12); c.fillStyle = '#1a1a1a'; c.font = `700 ${H * 0.08}px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('prueba_voz_+6.wav', W * 0.05, H * 0.24);
    c.strokeStyle = '#ffb43a'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 100; i++) c.lineTo(W * 0.05 + i / 100 * W * 0.9, H * 0.55 + Math.sin(i * 1.1 + t * 9) * H * 0.18 * Math.abs(Math.sin(i * 0.07))); c.stroke(); const ph = W * 0.05 + ((t * 0.3) % 1) * W * 0.9; c.fillStyle = '#ff4a3a'; c.fillRect(ph, H * 0.35, 2, H * 0.4); });
  const officeLife = (t, c) => { for (const [i, p] of OF.palms.entries()) { c.sway(p, 0.08, 0.5 + 0.1 * i, 'z'); c.sway(p, 0.05, 0.4 + 0.07 * i, 'x'); } for (const [i, gl] of OF.glint.entries()) gl.visible = Math.sin(t * (1.5 + i * 0.3) + i * 2) > 0.2;
    for (const [i, b] of OF.balls.entries()) { const s = Math.sin(t * 7.5); b.rotation.z = i === 0 ? Math.min(0, s) * 0.5 : i === 4 ? Math.max(0, s) * 0.5 : 0; } for (const ch of OF.plant.children.slice(1)) c.sway(ch, 0.02, 0.6, 'x'); ofLapAt(t); };
  // ---------------------------------------------------------------- boss (35.89 - 37.92): medium, lateral along the window: the studio boss
  // listens with huge headphones; he grins, drums on the glass (36.05); then picks up the phone (37.75)
  const BO0 = aim(OW(0.0, 1.05, -1.0), { d: 3.2, az: -0.42, el: 0.12, fov: 46, sx: 0.5, sy: 0.5 }), BO1 = aim(OW(0.1, 1.05, -1.0), { d: 3.0, az: -0.1, el: 0.1, fov: 46, sx: 0.5, sy: 0.5 });
  shots.boss = { set: 'office', cap: 0.85, dof: 'auto', hand: 0.004, focus: () => headW(boss),
    cam: cam((c) => mixCam(BO0, BO1, smooth(clamp01((c.t - 35.89) / 2.03)))),
    act: (c) => { const t = c.t, TB = c.mark('tamborilea', 36.05), TF = c.mark('telefono', 37.75); officeLife(t, c); c.key(OF.phone);
      place(OF.chair, OW(0.12, 0, -1.3), PI + 0.1 * Math.sin(t * 1.4));
      guy(boss, t, 'office', 0.12, -1.3, { yaw: 0.0, sit: 1, expr: [[35.89, 'neutral'], [36.0, 'happy'], [37.3, 'smirk']], at: [[35.89, OF.lap.mesh.getWorldPosition(V())], [37.5, OF.phone.getWorldPosition(V())]], headRoll: [[35.89, 0], [36.2, 0.12], [36.5, -0.1], [36.8, 0.12], [37.1, -0.08], [37.4, 0]], mouth: 0, life: { listen: true } });
      BS.phones.visible = true;
      // the right hand drums on the glass (four fingers' worth of bounces), the left lifts the handset at 37.75
      const dr = sstep(TB - 0.1, TB, t) * (1 - sstep(37.35, 37.5, t)); if (dr > 0) blendReach(boss, -1, OW(OF.DK.x - 0.12, OF.DK.y + 0.04 + 0.035 * Math.abs(Math.sin(t * 16)), OF.DK.z + 0.32), dr, { pole: [-1, -0.6, 0] });
      if (dr > 0.5 && Math.sin(t * 16) < -0.92) spr('note', OW(OF.DK.x - 0.12, OF.DK.y + 0.2, OF.DK.z + 0.3), 0.06, { top: true, rot: 0.3 * Math.sin(t) });
      const up = sstep(TF - 0.2, TF, t), hs = OF.HS0.clone().lerp(headW(boss).add(rightOf(boss.root).multiplyScalar(-0.3)), sstep(TF, TF + 0.3, t));
      blendReach(boss, 1, hs, up, { pole: [1, -0.5, 0.2], toFace: t > TF });
      OF.hand.visible = true; if (t >= TF) inHand(boss, 1, OF.hand, { rot: [0, PI / 2, 0] }); else { OF.hand.position.copy(OF.HS0); OF.hand.rotation.set(0, -0.4, 0); }
      if (t > TF && t < TF + 0.2) spr('excl', OF.HS0.clone().add(V(0, 0.15, 0)), 0.07 * popK(t, TF, 0.08), { top: true });
    },
  };
  // his flip phone at the left ear: a bit bigger than life, outside the curls, the handset along the cheek
  const phoneEar = (t) => { const R = rightOf(dir.root), Fw = fwd(dir.root), h = DH(); blendReach(dir, 1, h.clone().addScaledVector(R, -0.53).addScaledVector(Fw, 0.12).add(V(0, -0.3, 0)), 1, { pole: [1, -0.6, 0.2], toFace: true });
    BX.phone.visible = true; BX.phone.scale.setScalar(2.1); BX.phone.position.copy(h).addScaledVector(R, -0.56).addScaledVector(Fw, 0.17).add(V(0, -0.03, 0)); BX.phone.rotation.set(0, dir.root.rotation.y + PI / 2 - 0.55, 0); BX.phone.rotateZ(-0.25); phoneAt(t, { on: true }); };
  // ---------------------------------------------------------------- quote^ (37.92 - 39.67): close-up, push-in: in the booth, the director
  // with his flip phone at his ear; the boss's line on screen; his eyes go wide and his mouth falls open
  const QH = BW(DIRP[0] + 0.03, 1.4, DIRP[1] + 0.04), QT0 = aim(QH, { d: 2.5, az: 0.56, el: 0.05, fov: 46, sx: 0.44, sy: 0.55 }), QT1 = aim(QH, { d: 2.25, az: 0.62, el: 0.03, fov: 46, sx: 0.43, sy: 0.56 });
  shots.quote = { set: 'box', dof: 'auto', hand: 0.003, focus: () => DH(),
    cam: cam((c) => { const C = mixCam(QT0, QT1, smooth(clamp01((c.t - 37.92) / 1.25))); const j = wob(c.t - 39.24, 7, 0.12); C.look.y += 0.02 * j; return C; }),
    act: (c) => { const t = c.t; boxLife(t, c, {});
      const HIT = 39.2, hk = sstep(HIT - 0.02, HIT + 0.12, t); BX.micStand.position.x = -1.3;
      dirAt(t, DIRP[0], DIRP[1], { yaw: 0.25, expr: [[37.92, 'smirk'], [38.6, 'neutral'], [HIT, 'shock']], at: [[37.92, BW(1.2, 1.6, 1.2)], [38.9, BW(0.9, 1.45, 1.6)], [HIT - 0.04, 'cam']], mouth: 0, browLift: kf(t, [[37.92, 0], [38.5, 5], [HIT - 0.05, 2], [HIT + 0.12, 22]]), lean: -0.12 * hk, headPitch: kf(t, [[37.92, 0.06], [38.2, -0.03], [38.5, 0.05], [38.8, -0.02], [HIT - 0.05, 0.05], [HIT + 0.12, -0.12]]), headRoll: kf(t, [[37.92, 0.1], [38.9, 0.12], [HIT, 0]]), react: [[HIT, 'take', { k: 1 }]] });
      phoneEar(t);
      
      monAt(t, t < 39.24 ? 'look' : 'watch', { k: t < 39.24 ? 1 : sstep(39.24, 39.4, t), look: [0.6, 0.2] });
    },
  };
  // ---------------------------------------------------------------- keep! (39.67 - 42.26): medium, low angle, handheld: still on the phone,
  // he rips the «VOZ PROVISIONAL» sticker off the monitor (40.30), screws it up and shoots it into the bin: in (41.20); the helpers on the
  // monitor jump for joy: «¡YUJU!» (41.65)
  const KP0 = aim(BW(0.12, 1.12, -1.0), { d: 3.05, az: 0.1, el: -0.12, fov: 50, sx: 0.5, sy: 0.43 }), KP1 = aim(BW(0.08, 1.12, -1.0), { d: 3.2, az: -0.14, el: -0.1, fov: 50, sx: 0.5, sy: 0.43 });
  shots.keep = { set: 'box', cap: 0.88, dof: 'auto', hand: 0.01, focus: () => DH(), get motionBlur() { return 0.004; },
    cam: cam((c) => mixCam(KP0, KP1, smooth(clamp01((c.t - 39.67) / 2.59)))),
    act: (c) => { const t = c.t, AR = c.mark('arranca', 40.3), EC = c.mark('encesta', 41.2), YU = c.mark('yuju', 41.45), TH = 40.82; boxLife(t, c, { monL: 0.5, dim: false }); c.key(BX.mon.mesh, BX.binG); BX.micStand.position.x = -1.3; BX.chair.position.x = BX.CHR.x - 0.55;
      monAt(t, t < YU - 0.03 ? 'look' : 'joy', { k: 1, look: [0.6, 0.1], sticker: 0 });
      // in profile to the monitor: rips the sticker off, screws it up, throws; then to us, arms up
      const toUs = sstep(41.28, 41.5, t), rip = sstep(AR - 0.02, AR + 0.12, t);
      dirAt(t, 0.66, -0.98, { yaw: lerp(lerp(-0.6, -1.25, sstep(39.8, 40.05, t)), -0.25, toUs), expr: [[39.67, 'shock'], [39.95, 'smirk'], [TH, 'neutral'], [EC + 0.03, 'happy']], at: [[39.67, 'cam'], [39.9, STK().add(V(0.02, -0.1, 0.5))], [40.48, BW(0.1, 1.2, -0.2)], [40.66, binTop()], [EC + 0.08, 'cam']], mouth: [[39.67, 0.4], [39.95, 0.1], [EC, 0.1], [EC + 0.1, 0.7]], lean: [[39.8, 0], [40.15, 0.1], [AR + 0.1, -0.08], [40.6, 0], [TH - 0.06, -0.1], [TH + 0.08, 0.14], [EC, 0.05]], react: [[YU, 'cheer', { k: 0.6 }]] });
      phoneEar(t);
      // the right hand: reaches the corner (40.3), tears it off, balls it up in front of him, winds up and throws (40.82): a high arc into the bin
      const P = STK(), F0 = fwd(dir.root), ballP = DH().addScaledVector(F0, 0.56).add(V(0, -0.42, 0.18)), wndP = DH().addScaledVector(F0, 0.18).add(V(0, 0.3, 0.34)), relP = DH().addScaledVector(F0, 0.72).add(V(0, -0.02, 0.22));
      const jig = V(0.02 * Math.sin(t * 38), 0.02 * Math.cos(t * 31), 0).multiplyScalar(pulse(t, 40.42, 40.64, 0.05));
      const T1 = t < AR ? P.clone().add(V(0.02, 0, 0.05)) : t < 40.62 ? P.clone().add(V(0.02, 0, 0.05)).lerp(ballP, sstep(AR, AR + 0.14, t)).add(jig) : t < TH - 0.02 ? ballP.clone().lerp(wndP, sstep(40.62, TH - 0.04, t)) : wndP.clone().lerp(relP, sstep(TH - 0.02, TH + 0.07, t));
      blendReach(dir, -1, T1, sstep(39.9, AR - 0.08, t) * (1 - sstep(TH + 0.2, TH + 0.45, t)), { pole: [-1, -0.4, 0.3] });
      const wad = sstep(AR + 0.1, AR + 0.2, t);
      if (t < AR) { BX.sticker.visible = true; BX.sticker.position.copy(P); BX.monG.getWorldQuaternion(BX.sticker.quaternion); BX.sticker.rotateZ(-0.12); }
      else if (wad < 1) { BX.sticker.visible = true; BX.sticker.position.copy(handOf(dir, -1)).add(V(0, 0.02, 0.05)); BX.sticker.rotation.set(0.2, 0.2, 0.5 * rip); BX.sticker.scale.setScalar(1 - 0.5 * wad); }
      if (wad > 0) { const bin = binTop(); BX.wad.visible = true;
        if (t < TH) { BX.wad.position.copy(handOf(dir, -1)).add(V(0, 0.05, 0.06)); BX.wad.scale.setScalar(lerp(1.6, 1.15, sstep(40.45, 40.62, t)) * wad); BX.wad.rotation.set(t * 15 * pulse(t, 40.4, 40.64, 0.05), t * 5, 0); }
        else { const u = clamp01((t - TH) / (EC - TH)), A = relP.clone().add(V(0, 0.1, 0.05)), p = A.lerp(bin.clone().add(V(0, 0.02, 0)), u); p.y += Math.sin(PI * u) * 0.42; if (t > EC) p.y = bin.y + 0.02 - 0.03 * sstep(EC, EC + 0.08, t); BX.wad.position.copy(p); BX.wad.scale.setScalar(1.15); BX.wad.rotation.set(Math.min(t, EC) * 13, Math.min(t, EC) * 9, 0); } }
      if (t > AR && t < AR + 0.35) spr('star', P.clone().add(V(0.05, 0.12, 0.08)), 0.2 * popK(t, AR, 0.08) * (1 - sstep(AR + 0.22, AR + 0.35, t)), { top: true, rot: 0.3 });
      if (t > EC) { const bin = binTop(); BX.binG.rotation.z = 0.08 * wob(t - EC, 7, 0.25); sparkle(t, bin.clone().add(V(0, 0.12, 0.15)), EC, { n: 8, r: 0.24, s: 0.12, dur: 0.4, top: true }); puff(t, bin, EC, { n: 5, r: 0.14, s: 0.1, dur: 0.35, op: 0.45 }); }
      if (t > YU) { spr('yuju', monW(0.36, -0.12).add(V(0, 0.02, 0.1)), 0.46 * popK(t, YU, 0.12), { top: true, rot: 0.1 }); confetti(t, monW(0.5, 0.6).add(V(0.1, 0, 0.3)), YU, { n: 34, sx: 1.8, sz: 0.8, dur: 0.9 }); }
      maqAt(t, { look: [0.6, 0.3], lid: 0, arms: t > YU ? [[2.8, 0.3], [2.8, 0.3]] : [[0.3, 0.4], [0.3, 0.4]], mouth: t > YU ? 0.7 : 0.2, squash: t > YU ? 0.1 * Math.abs(Math.sin(t * 12)) : 0 });
    },
  };

  // ================================================================ set 5: his flat in Paris (night, rain): a round kitchen table under a
  // pendant lamp, the window over zinc roofs and smoking chimneys, a bookcase, the fridge, a cat asleep on the radiator
  const FL = {};
  const FW = (x, y, z) => W3('flat', x, y, z);
  { const g = G.flat;
    const parquet = toonMat('#ffffff', { map: rtex(256, 256, (c, W, H) => { c.fillStyle = '#9a6a42'; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.05)'; c.save(); c.translate(i * W / 8, j * H / 4); c.rotate((i + j) % 2 ? 0.0 : 0); c.fillRect(0, 0, W / 8 - 2, H / 4 - 2); c.restore(); } }, 4, 3) });
    g.add(flat(6, 5, parquet, 0, 0, 0)); g.add(flat(2.2, 1.6, '#7a2a2a', 0.3, 0.012, -0.3));
    const paper = toonMat('#ffffff', { map: rtex(128, 128, stripeDraw('#e8d8b4', '#dcc8a0', 8), 4, 2) });
    for (const [w, h, x, y, z] of [[1.8, 2.7, -1.6, 1.35, -2.0], [1.4, 2.7, 2.2, 1.35, -2.0], [2.0, 0.85, 0.6, 0.42, -2.0], [2.0, 0.35, 0.6, 2.52, -2.0]]) { const m2 = mesh(new THREE.BoxGeometry(w, h, 0.1), paper); m2.position.set(x, y, z); g.add(m2); }
    const lw = mesh(new THREE.BoxGeometry(0.1, 2.7, 5), paper); lw.position.set(-2.5, 1.35, 0); g.add(lw);
    const rw = mesh(new THREE.BoxGeometry(0.1, 2.7, 5), paper); rw.position.set(2.9, 1.35, 0); g.add(rw);
    g.add(box(6, 0.1, 5, '#efe6d6', 0, 2.72, 0, 0.004)); g.add(box(6, 0.1, 0.06, '#f4ece0', 0, 2.62, -1.94, 0.003));
    // the window: frame, mullions, the night view (zinc roofs, chimneys, lit windows, a far tower), rain on the glass
    FL.WIN = { x: 0.6, y: 1.67, w: 2.0, h: 1.65 };
    FL.view = textPlane(g, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141c38'); gr.addColorStop(0.6, '#2a3458'); gr.addColorStop(1, '#3a3a5a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      c.fillStyle = '#0e1226'; c.beginPath(); c.moveTo(W * 0.78, H * 0.62); c.lineTo(W * 0.8, H * 0.2); c.lineTo(W * 0.82, H * 0.62); c.fill(); c.fillRect(W * 0.795, H * 0.12, W * 0.01, H * 0.1);
      for (let i = 0; i < 7; i++) { const x0 = i * W / 6 - W * 0.05, y0 = H * (0.55 + 0.08 * hash(i, 4)); c.fillStyle = ['#5a6478', '#4a5468', '#66708a'][i % 3]; c.beginPath(); c.moveTo(x0, H); c.lineTo(x0, y0 + H * 0.08); c.lineTo(x0 + W * 0.08, y0); c.lineTo(x0 + W * 0.17, y0 + H * 0.08); c.lineTo(x0 + W * 0.17, H); c.fill();
        c.fillStyle = '#c86a4a'; c.fillRect(x0 + W * 0.04, y0 - H * 0.06, W * 0.025, H * 0.08); c.fillStyle = '#ffd890'; for (let k = 0; k < 3; k++) if (hash(i, k) > 0.4) c.fillRect(x0 + W * (0.02 + k * 0.05), y0 + H * 0.16, W * 0.025, H * 0.05); } }, 6, 3.4, 0.6, 1.7, -3.6, 0, 512, true);
    FL.chims = [[-0.35, 1.95], [0.25, 1.85], [1.15, 2.0], [1.8, 1.92]].map(([x, y]) => FW(x, y, -3.5));
    for (const [w, h, x, y] of [[FL.WIN.w + 0.1, 0.07, 0, FL.WIN.h / 2], [FL.WIN.w + 0.1, 0.1, 0, -FL.WIN.h / 2], [0.07, FL.WIN.h, -FL.WIN.w / 2, 0], [0.07, FL.WIN.h, FL.WIN.w / 2, 0], [0.05, FL.WIN.h, 0, 0], [FL.WIN.w, 0.04, 0, 0.25]]) g.add(box(w, h, 0.08, '#f2ede4', FL.WIN.x + x, FL.WIN.y + y, -1.97, 0.003));
    g.add(box(FL.WIN.w + 0.3, 0.05, 0.25, '#f2ede4', FL.WIN.x, FL.WIN.y - FL.WIN.h / 2 - 0.05, -1.88, 0.003));
    for (let i = 0; i < 2; i++) { const cu = new THREE.Group(); cu.position.set(FL.WIN.x + (i ? 1.18 : -1.18), 2.5, -1.9); g.add(cu); const cm = mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.3, 10, 1, true), toonMat('#b8423a', { side: THREE.DoubleSide })); cm.position.y = -1.15; cm.scale.z = 0.4; cu.add(outline(cm, 0.005)); FL['cur' + i] = cu; }
    // the radiator under the window and the cat asleep on it
    for (let i = 0; i < 9; i++) g.add(rbox(0.09, 0.55, 0.12, 0.03, '#efe8dc', FL.WIN.x - 0.5 + i * 0.12, 0.42, -1.85, 0.003));
    FL.cat = new THREE.Group(); FL.cat.position.set(FL.WIN.x + 0.05, 0.72, -1.85); g.add(FL.cat);
    FL.catB = ball(0.17, '#3a3a3a', 0, 0.06, 0, 0.005, 16); FL.catB.scale.set(1.5, 0.7, 0.8); FL.cat.add(FL.catB); FL.cat.add(ball(0.1, '#3a3a3a', 0.24, 0.08, 0.05, 0.004, 14));
    for (const s of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.035, 0.07, 4), toonMat('#3a3a3a')); e.position.set(0.25 + s * 0.04, 0.17, 0.04); outline(e, 0.003); FL.cat.add(e); }
    FL.tail = new THREE.Group(); FL.tail.position.set(-0.24, 0.05, 0); FL.cat.add(FL.tail); FL.tail.add(tube(V(0, 0, 0), V(-0.1, -0.15, 0.08), 0.022, '#3a3a3a', 0.003, 6));
    // the bookcase (left), the fridge and the counter (right), a coat on a hook, plants
    const bc = new THREE.Group(); bc.position.set(-2.38, 0, -0.6); bc.rotation.y = PI / 2; g.add(bc);
    bc.add(box(1.4, 2.1, 0.35, '#6a4a30', 0, 1.05, 0, 0.006)); for (let r = 0; r < 5; r++) { bc.add(box(1.3, 0.03, 0.3, '#8a6a48', 0, 0.2 + r * 0.42, 0.02, 0.002)); for (let i = 0; i < 9; i++) { const h = 0.24 + 0.1 * hash(r, i); bc.add(box(0.1, h, 0.22, ['#c8322a', '#2a5a9a', '#e8b040', '#3a8a4a', '#7a3a8a', '#e8e4dc'][(r + i) % 6], -0.55 + i * 0.13, 0.22 + r * 0.42 + h / 2, 0.04, 0.002)); } }
    const fr2 = new THREE.Group(); fr2.position.set(2.45, 0, -1.55); fr2.rotation.y = -0.2; g.add(fr2); fr2.add(rbox(0.7, 1.8, 0.65, 0.06, '#e8eef0', 0, 0.9, 0, 0.006)); fr2.add(box(0.04, 0.4, 0.04, '#b8bcc4', -0.28, 1.25, 0.34, 0.002)); for (let i = 0; i < 5; i++) fr2.add(box(0.08, 0.08, 0.02, ['#ffd43b', '#e8323a', '#3a8ae8', '#5ad08a', '#f7891f'][i], -0.15 + (i % 3) * 0.12, 1.3 + Math.floor(i / 3) * 0.15, 0.335, 0.002));
    g.add(box(1.4, 0.9, 0.6, '#c8a878', 2.55, 0.45, 0.1, 0.006)); g.add(box(1.45, 0.05, 0.64, '#e8e4dc', 2.55, 0.92, 0.1, 0.004));
    FL.kettle = new THREE.Group(); FL.kettle.position.set(2.4, 0.95, 0.0); g.add(FL.kettle); FL.kettle.add(ball(0.1, '#c8322a', 0, 0.08, 0, 0.004, 14)); FL.kettle.add(tube(V(0.08, 0.1, 0), V(0.16, 0.16, 0), 0.015, '#c8322a', 0.002, 6));
    // the round table, two chairs, the pendant lamp above it
    FL.T = { x: 0.3, z: -0.3, y: 0.76, r: 0.6 };
    g.add(cylM(FL.T.r, FL.T.r, 0.04, '#b8875a', FL.T.x, FL.T.y - 0.02, FL.T.z, 0.008, 36)); g.add(cylM(0.05, 0.07, FL.T.y - 0.04, '#6a4a30', FL.T.x, (FL.T.y - 0.04) / 2, FL.T.z, 0.004, 10)); g.add(cylM(0.28, 0.3, 0.04, '#6a4a30', FL.T.x, 0.02, FL.T.z, 0.004, 18));
    const cloth = textPlane(g, (c, W, H) => { c.fillStyle = '#f4efe6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8423a'; c.lineWidth = 6; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * W / 8, 0); c.lineTo(i * W / 8, H); c.stroke(); c.beginPath(); c.moveTo(0, i * H / 8); c.lineTo(W, i * H / 8); c.stroke(); } }, 0.8, 0.8, FL.T.x + 0.1, FL.T.y + 0.003, FL.T.z + 0.05, 0, 256); cloth.rotation.set(-PI / 2, 0, 0.3);
    FL.chairs = [[FL.T.x, FL.T.z - 0.78, 0], [FL.T.x + 0.85, FL.T.z + 0.35, -2.0]].map(([x, z, ry]) => { const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; g.add(ch); ch.add(box(0.44, 0.04, 0.42, '#8a5a3a', 0, 0.45, 0, 0.004)); ch.add(box(0.44, 0.5, 0.04, '#8a5a3a', 0, 0.72, -0.2, 0.004)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) ch.add(box(0.035, 0.45, 0.035, '#6a4a30', sx * 0.19, 0.225, sz * 0.18, 0.002)); return ch; });
    FL.lamp = K.lamp(g, { kind: 'pendant', x: FL.T.x, y: 2.05, z: FL.T.z, drop: 0.6, color: '#ffc880', power: 0.8, sway: 0, shade: '#2f5a4a', glowShade: false, light: { intensity: 1.0, distance: 4 } });
    // the dictionaries (they slam open), a pencil and a pad of post-its, a mug of tea, the folded Indian menu, the takeaway box
    FL.books = [['ESPAÑOL', '#ffd43b'], ['ITALIANO', '#8ad0ff'], ['JAPONÉS', '#ffb0c8']].map(([w, col], i) => { const bk = new THREE.Group(); bk.position.set(FL.T.x - 0.32 + i * 0.27, FL.T.y + 0.004, FL.T.z + 0.18 - 0.06 * i); bk.rotation.y = -0.3 + 0.25 * i; g.add(bk);
      bk.add(box(0.2, 0.05, 0.27, '#f4f0e4', 0.0, 0.025, 0, 0.003)); bk.add(box(0.2, 0.01, 0.27, col, 0, 0.005, 0, 0.002)); const cv = new THREE.Group(); cv.position.set(-0.1, 0.055, 0); bk.add(cv);
      const cov = box(0.2, 0.012, 0.27, col, 0.1, 0, 0, 0.003); cv.add(cov); const lab = textPlane(cv, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); fitLetter(c, w, W / 2, H * 0.45, W * 0.86, H * 0.2, '#1a1a1a', CH); c.fillStyle = '#1a1a1a'; c.fillRect(W * 0.1, H * 0.62, W * 0.8, H * 0.02); }, 0.19, 0.26, 0.1, 0.0065, 0, 0, 256); lab.rotation.x = -PI / 2;
      const pg = textPlane(bk, (c, W, H) => { c.fillStyle = '#f8f4e8'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a3a3a'; for (let k = 0; k < 14; k++) c.fillRect(W * 0.1, H * (0.08 + k * 0.065), W * (0.5 + 0.3 * hash(i, k)), H * 0.02); c.fillStyle = '#c8322a'; c.fillRect(W * 0.1, H * (0.08 + 5 * 0.065), W * 0.45, H * 0.035); }, 0.19, 0.26, 0, 0.052, 0, 0, 128); pg.rotation.x = -PI / 2;
      return { g: bk, cv, word: w, p0: bk.position.clone(), ry: bk.rotation.y }; });
    FL.pad = new THREE.Group(); FL.pad.position.set(FL.T.x + 0.38, FL.T.y + 0.01, FL.T.z - 0.05); g.add(FL.pad); FL.pad.add(box(0.08, 0.02, 0.08, '#ffe14a', 0, 0, 0, 0.002));
    FL.pencil = new THREE.Group(); FL.pencil.add(cylM(0.006, 0.006, 0.16, '#e8b040', 0, 0, 0, 0.001, 6)); FL.pencil.add(cylM(0.006, 0.001, 0.02, '#3a2a1a', 0, 0.09, 0, 0, 6)); prop(FL.pencil);
    FL.mug = new THREE.Group(); FL.mug.position.set(FL.T.x - 0.42, FL.T.y, FL.T.z - 0.25); g.add(FL.mug); FL.mug.add(cylM(0.045, 0.04, 0.1, '#3a8ae8', 0, 0.05, 0, 0.003, 14));
    FL.posts = [0, 1].map((i) => { const p = prop(new THREE.Group()); textPlane(p, (c, W, H) => { c.fillStyle = '#ffe14a'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, 0, W, H * 0.12); fitLetter(c, i ? 'HOLA = BELLO' : 'GRACIAS = TANK YU', W / 2, H * 0.55, W * 0.86, H * 0.2, '#1a1a1a', CH); }, 0.09, 0.09, 0, 0, 0, 0, 128); return p; });
    FL.menu = new THREE.Group(); FL.menu.position.set(FL.T.x + 0.05, FL.T.y + 0.006, FL.T.z + 0.32); FL.menu.rotation.y = 0.15; g.add(FL.menu);
    const mDraw = (k) => (c, W, H) => { c.fillStyle = '#7a1a2a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8b040'; c.lineWidth = 6; c.strokeRect(10, 10, W - 20, H - 20); c.fillStyle = '#f8e8c0';
      if (k === 0) { fitLetter(c, 'RESTAURANTE', W / 2, H * 0.3, W * 0.8, H * 0.08, '#e8b040', CH); fitLetter(c, 'INDIO', W / 2, H * 0.45, W * 0.7, H * 0.16, '#f8e8c0', CH); c.beginPath(); c.arc(W / 2, H * 0.72, W * 0.16, 0, 7); c.strokeStyle = '#e8b040'; c.stroke(); }
      else { fitLetter(c, k === 1 ? 'ENTRANTES' : 'PRINCIPALES', W / 2, H * 0.12, W * 0.8, H * 0.07, '#e8b040', CH); c.font = `600 ${H * 0.045}px ${FONT}`; c.textAlign = 'left'; const L = k === 1 ? ['Samosa', 'Pakora', 'Papadum', 'Bhaji', 'Raita'] : ['Pollo tikka', 'Korma', 'Biryani', 'Dal', 'Naan']; L.forEach((s, j) => { c.fillText(s, W * 0.12, H * (0.26 + j * 0.13)); c.fillText('· · · ' + (4 + j) + ' €', W * 0.55, H * (0.26 + j * 0.13)); }); } };
    // page (PRINCIPALES) on the table; the cover (RESTAURANTE INDIO, the starters inside) hinged on its left edge: menuOpen(k)
    { const card = (p, k, y) => { const pl = textPlane(p, mDraw(k), 0.17, 0.25, 0.085, y, 0, 0, 512); pl.rotation.x = -PI / 2; return pl; };
      FL.menu.add(box(0.172, 0.003, 0.252, '#5a121e', 0.085, 0.0, 0, 0.002)); card(FL.menu, 2, 0.0025);
      FL.cover = new THREE.Group(); FL.cover.position.y = 0.005; FL.menu.add(FL.cover); FL.cover.add(box(0.172, 0.003, 0.252, '#5a121e', 0.085, 0.002, 0, 0.002)); card(FL.cover, 0, 0.0045);
      const inn = textPlane(FL.cover, mDraw(1), 0.17, 0.25, 0.085, -0.0005, 0, 0, 512); inn.rotation.order = 'ZYX'; inn.rotation.set(-PI / 2, 0, PI); }
    FL.menuP0 = FL.menu.position.clone();
    FL.box = new THREE.Group(); FL.box.position.set(FL.T.x + 0.28, FL.T.y, FL.T.z + 0.02); FL.box.rotation.y = -0.4; g.add(FL.box);
    FL.box.add(box(0.2, 0.15, 0.17, '#f4f0e8', 0, 0.075, 0, 0.004)); textPlane(FL.box, (c, W, H) => { c.fillStyle = '#f4f0e8'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8322a'; c.beginPath(); c.arc(W / 2, H / 2, H * 0.3, 0, 7); c.fill(); fitLetter(c, 'CURRY', W / 2, H / 2, W * 0.5, H * 0.2, '#fff', CH); }, 0.2, 0.15, 0, 0.075, 0.0855, 0, 128);
    FL.boxLid = new THREE.Group(); FL.boxLid.position.set(0, 0.15, -0.085); FL.box.add(FL.boxLid); FL.boxLid.add(box(0.2, 0.01, 0.17, '#f4f0e8', 0, 0, 0.085, 0.003)); FL.boxLid.rotation.x = -1.9;
  }
  const flatLife = (t, c, o = {}) => { c.sway(FL.lamp.group, 0.03, 0.4, 'z'); FL.lamp.light.intensity = 1.0; c.flicker(FL.lamp.light, 0.04, 4); FL.catB.scale.y = 0.7 * (1 + 0.04 * Math.sin(t * 2.2)); c.sway(FL.tail, 0.25, 0.6, 'z');
    for (const [i, P] of FL.chims.entries()) steam(t + i * 0.7, P, { n: 3, s: 0.35, h: 0.8, w: 0.12, op: 0.35, v: 0.25 });
    rainAt(t, FW(FL.WIN.x, FL.WIN.y, -2.15), { n: 26, sx: 2.0, sy: 1.6, sz: 0.1, op: 0.35, s: 0.14, v: 1.4 });
    for (let i = 0; i < 2; i++) c.sway(FL['cur' + i], 0.03, 0.3 + 0.1 * i, 'z');
    if (o.steamBox !== false) steam(t, FW(FL.T.x + 0.28, FL.T.y + 0.17, FL.T.z + 0.02), { n: 4, s: 0.1, h: 0.25, op: 0.5 }); steam(t + 1, FW(FL.T.x - 0.42, FL.T.y + 0.11, FL.T.z - 0.25), { n: 3, s: 0.07, h: 0.18, op: 0.4 }); };
  // the director at the table (sitting, facing the camera side), and the two helpers on the tablecloth
  const flatDir = (t, o = {}) => { place(FL.chairs[0], FW(FL.T.x, 0, FL.T.z - 0.78), 0); guy(dir, t, 'flat', FL.T.x, FL.T.z - 0.72, Object.assign({ yaw: 0, sit: 1, pose: 'idle', expr: 'neutral', mouth: 0 }, o)); return dir; };
  const TOP = (x, z) => FW(FL.T.x + x, FL.T.y, FL.T.z + z);
  const menuOpen = (k) => { FL.cover.rotation.z = PI * k; };
  const bookOpen = (i, k) => { FL.books[i].cv.rotation.z = PI * 0.92 * k; };
  // ---------------------------------------------------------------- langs! (42.26 - 43.51): wide, craning down from the rainy window to the
  // table: two clay helpers babble at each other (43.22); he scratches his head: what language do they speak?
  shots.langs = { set: 'flat', dof: 'auto', hand: 0.005, focus: () => TOP(0.0, 0.1).add(V(0, 0.15, 0)),
    cam: cam((c) => { const u = smooth(clamp01((c.t - 42.26) / 1.25)); return { pos: FW(lerp(1.1, 0.95, u), lerp(1.7, 1.55, u), lerp(2.2, 1.55, u)), look: FW(lerp(0.4, 0.3, u), lerp(1.2, 0.98, u), lerp(-1.4, -0.4, u)), fov: 50, roll: 0 }; }),
    act: (c) => { const t = c.t, PA = c.mark('parloteo', 43.22); flatLife(t, c); c.key(HN[0].g, HN[1].g);
      flatDir(t, { expr: [[42.26, 'neutral'], [42.7, 'bored']], at: TOP(0.05, 0.1), pose: [[42.26, 'idle'], [42.55, 'scratch']] });
      for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, tk = t > PA - 0.1;
        hench(HN[i], TOP(-0.02 + 0.16 * s, 0.12), -s * 1.2, 0.24, henchLife(t, i, { mouth: tk ? 0.2 + 0.6 * Math.abs(Math.sin(t * 13 + i * 2)) : 0.1, arms: tk ? [[1.0 + 0.6 * Math.sin(t * 9 + i), 0.8], [0.6 + 0.5 * Math.sin(t * 7 + i), 0.6]] : [[0.2, 0.4], [0.2, 0.4]], look: [s * 0.8, 0.1], squash: 0.06 * Math.sin(t * 11 + i) * (tk ? 1 : 0.3) }));
        if (t > PA - 0.1 + i * 0.12) spr(i ? 'gib2' : 'gib', henchHead(HN[i]).add(V(0.1 * s, 0.16, 0)), 0.13 * popK(t, PA - 0.1 + i * 0.12, 0.1), { top: true, rot: 0.15 * s }); }
      for (let i = 0; i < 3; i++) bookOpen(i, 0);
    },
  };
  // ---------------------------------------------------------------- langs2 (43.51 - 47.31): medium, slow orbit round the table: the three
  // dictionaries slam open, one per language (44.95 español, 45.81 italiano, 46.47 japonés); he jots on post-its and the helpers
  // stick them on their bellies (47.0); one reads its own upside down
  const OPEN = [44.95, 45.81, 46.47];
  shots.langs2 = { set: 'flat', dof: 'auto', hand: 0.004, focus: () => TOP(-0.05, 0.12).add(V(0, 0.15, 0)),
    cam: cam((c) => aim(TOP(-0.02, 0.1).add(V(0, 0.12, 0)), { d: 2.1, az: lerp(-0.6, 0.4, smooth(clamp01((c.t - 43.51) / 3.8))), el: 0.3, fov: 48, sx: 0.5, sy: 0.65 })),
    act: (c) => { const t = c.t; for (const o2 of OPEN) c.mark('dicc', o2); const PO = c.mark('posit', 47.0); flatLife(t, c); c.key(HN[0].g, HN[1].g, ...FL.books.map((b) => b.g));
      let cur = -1; for (let i = 0; i < 3; i++) { const k = sstep(OPEN[i] - 0.12, OPEN[i], t); bookOpen(i, k > 0.99 ? 1 - 0.06 * wob(t - OPEN[i], 7, 0.12) : k); if (t > OPEN[i] - 0.2) cur = i;
        if (t > OPEN[i] && t < OPEN[i] + 0.35) { puff(t, FL.books[i].g.getWorldPosition(V()).add(V(0, 0.05, 0)), OPEN[i], { n: 5, r: 0.1, s: 0.07, dur: 0.35, op: 0.4 }); spr('star', FL.books[i].g.getWorldPosition(V()).add(V(0, 0.2, 0)), 0.06 * popK(t, OPEN[i], 0.08), { top: true }); } }
      // he slams each one open with his right hand, then reads it (leaning in)
      const B = cur >= 0 ? FL.books[cur].g.getWorldPosition(V()) : TOP(0, 0.1); const slap = cur >= 0 ? pulse(t, OPEN[cur] - 0.25, OPEN[cur] + 0.2, 0.08) : 0;
      flatDir(t, { expr: [[43.51, 'smirk'], [44.9, 'happy'], [46.9, 'smirk']], at: B, lean: 0.2, headPitch: 0.2, mouth: 0 });
      if (slap > 0) blendReach(dir, -1, B.clone().add(V(0, 0.08 + 0.1 * (1 - slap), 0)), slap, { pole: [-1, -0.5, 0.2] });
      // the left hand writes on the pad (pencil wiggles) between the slams
      const pad = FL.pad.getWorldPosition(V()); blendReach(dir, 1, pad.clone().add(V(0.01 * Math.sin(t * 20), 0.05, 0)), 0.9, { pole: [1, -0.5, 0.2] }); inHand(dir, 1, FL.pencil, { rot: [0.5, 0, 0] });
      for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, stick = sstep(PO - 0.2, PO, t);
        hench(HN[i], TOP(-0.04 + 0.2 * s, 0.08 + 0.05 * i), -s * 0.4 + (i ? 0.2 : -0.2), 0.24, henchLife(t, i, { mouth: 0.15 + 0.4 * Math.abs(Math.sin(t * 6 + i)) * (t < 44.8 ? 1 : 0.3), look: i && t > PO + 0.1 ? [0, -0.9] : [s * 0.3, 0.2], arms: stick > 0 ? [[1.6 - 1.2 * stick, -0.4], [1.6 - 1.2 * stick, -0.4]] : [[0.4 + 0.4 * Math.sin(t * 5 + i), 0.5], [0.3, 0.5]], tilt: i && t > PO + 0.1 ? 0.6 : 0, lid: 0.1 }));
        if (t > PO - 0.25) { const P = FL.posts[i]; P.visible = true; HN[i].B.updateMatrixWorld(true); P.position.copy(HN[i].B.localToWorld(V(0, 0.32, 0.47 + 0.1 * (1 - stick)))); P.quaternion.copy(HN[i].g.quaternion); if (i) P.rotateZ(PI); P.scale.setScalar(0.8); } }
    },
  };
  // ---------------------------------------------------------------- menu (47.31 - 50.35): detail rising to a medium: the folded Indian
  // menu flaps open (48.80); the camera cranes up as the two helpers clamber onto the steaming takeaway box (50.15)
  // the dictionaries closed in a pile at the back of the table, the menu in the middle, in front of him
  const booksAside = () => FL.books.forEach((b, i) => { b.g.position.set(FL.T.x - 0.38 + 0.012 * i, FL.T.y + 0.004 + 0.063 * i, FL.T.z + 0.02); b.g.rotation.y = 0.5 - 0.14 * i; b.cv.rotation.z = 0; });
  const MN = () => TOP(-0.06, 0.24);
  shots.menu = { set: 'flat', cap: 0.86, dof: 'auto', hand: 0.004, focus: () => (NOW < 49.4 ? FL.menu.getWorldPosition(V()) : FL.box.getWorldPosition(V()).add(V(0, 0.18, 0))),
    cam: cam((c) => { const t = c.t, u = smooth(clamp01((t - 49.1) / 1.0)), w = smooth(clamp01((t - 47.31) / 1.5)), H = MN().add(V(lerp(0.12, 0.0, smooth(clamp01((t - 48.62) / 0.35))), 0, 0));
      const A = aim(H, { d: lerp(0.98, 0.84, w), az: lerp(0.34, 0.1, w), el: lerp(0.86, 1.08, w), fov: 46, sx: 0.5, sy: 0.5 }), B = aim(TOP(0.18, 0.12).add(V(0, 0.12, 0)), { d: 1.8, az: 0.2, el: 0.2, fov: 48, sx: 0.5, sy: 0.6 }); return mixCam(A, B, u); }),
    act: (c) => { const t = c.t, CA = c.mark('carta', 48.8), CJ = c.mark('caja', 50.15); flatLife(t, c); c.key(FL.menu, FL.box, HN[0].g, HN[1].g); booksAside();
      FL.menu.position.set(FL.T.x - 0.06, FL.T.y + 0.006, FL.T.z + 0.24); FL.menu.rotation.y = 0.06; FL.menu.scale.setScalar(1.35);
      // the cover: tapped, lifted a little, then flapped open on «carta»
      const op = sstep(CA - 0.16, CA + 0.04, t); menuOpen(op > 0.99 ? 1 - 0.05 * Math.abs(wob(t - CA, 6, 0.14)) : Math.max(op, 0.06 * pulse(t, 48.3, CA - 0.1, 0.12)));
      const mW = (x, z) => { FL.menu.updateMatrixWorld(true); return FL.menu.localToWorld(V(x, 0.03, z)); };
      if (t > CA && t < CA + 0.35) puff(t, mW(-0.08, 0), CA, { n: 6, r: 0.1, s: 0.07, dur: 0.35, op: 0.4 });
      // his finger runs along the name of the restaurant from the first frame, opens the cover, then goes down the dishes
      const fx = t < 48.35 ? kf(t, [[47.31, 0.02], [47.75, 0.15], [47.95, 0.04], [48.35, 0.15]]) : kf(t, [[48.35, 0.16], [CA, -0.12], [48.95, 0.03], [49.2, 0.05], [49.5, 0.05]]), fz = t < 48.35 ? kf(t, [[47.31, -0.02], [47.75, -0.02], [47.95, 0.04], [48.35, 0.04]]) : kf(t, [[48.35, 0.02], [CA, 0.0], [48.95, -0.07], [49.45, 0.09]]);
      flatDir(t, { expr: [[47.31, 'tired'], [47.9, 'bored'], [CA, 'happy']], at: [[47.31, mW(0.08, 0)], [49.6, FL.box.getWorldPosition(V())]], lean: 0.3, headPitch: 0.12 });
      pointAt(dir, -1, mW(fx, fz), 1 - sstep(49.5, 49.7, t), { ext: DH().distanceTo(mW(fx, fz)) }); if (t < 49.6) reach(dir, -1, mW(fx, fz).add(V(0, 0.05, -0.05)), { pole: [-0.8, 0.2, -0.3] });
      if (t > 49.6) pointAt(dir, -1, FL.box.getWorldPosition(V()).add(V(0, 0.1, 0)), sstep(49.6, 49.8, t), { ext: 0.5 });
      FL.boxLid.rotation.x = -1.9 - 0.1 * Math.sin(t * 2);
      // the helpers: watching the menu, then they climb the box (one boosts the other)
      const cl = clamp01((t - (CJ - 0.5)) / 0.5), Bx = FL.box.getWorldPosition(V());
      hench(HN[0], Bx.clone().add(V(0.1, 0, 0.12)).lerp(Bx.clone().add(V(-0.125, 0.15, 0.03)), cl).add(V(0, 0.05 * Math.sin(PI * cl), 0)), lerp(-1.1, 0.4, cl), 0.24, henchLife(t, 0, { arms: cl > 0 && cl < 1 ? [[2.6, 0.2], [2.6, 0.2]] : t > CA && t < CA + 0.5 ? [[0.5, 2.0], [0.5, 2.0]] : [[0.3, 0.4], [0.3, 0.4]], legs: cl > 0 && cl < 1 ? [0.6 * Math.sin(t * 14), -0.6 * Math.sin(t * 14)] : [0, 0], look: cl > 0 ? [0.3, 0.3] : [0, 0.6], mouth: cl >= 1 || (t > CA && t < CA + 0.5) ? 0.5 : 0.1 }));
      const cl2 = clamp01((t - CJ) / 0.4);
      hench(HN[1], Bx.clone().add(V(0.26, 0, -0.14)).lerp(Bx.clone().add(V(0.125, 0.15, 0.02)), cl2).add(V(0, 0.05 * Math.sin(PI * cl2), 0)), -0.3, 0.24, henchLife(t, 1, { arms: cl2 > 0 && cl2 < 1 ? [[2.6, 0.2], [2.6, 0.2]] : [[0.4, 0.4], [0.4, 0.4]], legs: cl2 > 0 && cl2 < 1 ? [0.6 * Math.sin(t * 14), -0.6 * Math.sin(t * 14)] : [0, 0], look: [-0.3, 0.2], mouth: 0.2 }));
      for (let i = 0; i < 2; i++) { const P = FL.posts[i]; P.visible = true; HN[i].B.updateMatrixWorld(true); P.position.copy(HN[i].B.localToWorld(V(0, 0.32, 0.47))); P.quaternion.copy(HN[i].g.quaternion); if (i) P.rotateZ(PI); P.scale.setScalar(0.8); }
    },
  };
  // ---------------------------------------------------------------- words! (50.35 - 52.61): medium, handheld: on top of the takeaway box one
  // helper waves its post-it «HOLA = BELLO» (51.05), «bello!»; they shake hands so hard both tumble off the box (52.36)
  shots.words = { set: 'flat', cap: 0.86, dof: 'auto', hand: 0.008, focus: () => FL.box.getWorldPosition(V()).add(V(0, 0.25, 0)),
    cam: cam((c) => aim(FL.box.getWorldPosition(V()).add(V(0.0, 0.3, 0)), { d: lerp(1.68, 1.42, smooth(clamp01((c.t - 50.35) / 2.26))), az: lerp(0.3, 0.02, smooth(clamp01((c.t - 50.35) / 2.26))), el: 0.07, fov: 48, sx: 0.5, sy: 0.55 })),
    act: (c) => { const t = c.t, SA = c.mark('saluda', 51.05), PL = c.mark('plof', 52.38); flatLife(t, c); c.key(HN[0].g, HN[1].g, FL.posts[1]); booksAside();
      menuOpen(1); FL.menu.position.set(FL.T.x - 0.12, FL.T.y + 0.006, FL.T.z + 0.34); FL.menu.rotation.y = 0.2;
      const Bx = FL.box.getWorldPosition(V()), BE = 51.98, LEAP = 52.14, off = clamp01((t - LEAP) / (PL - LEAP)), hug = sstep(LEAP - 0.06, LEAP + 0.06, t), hi = sstep(50.6, 50.75, t) * (1 - sstep(51.0, 51.2, t));
      // «hola»: the left one waves; the right one lifts its note over its head: «HOLA = BELLO»; «¡bello!» and it leaps on its friend: both off the box
      for (let i = 0; i < 2; i++) { const s = i ? 1 : -1;
        const base = Bx.clone().add(V(0.125 * s - (i ? 0.1 * hug : 0), 0.15, 0.02 + 0.01 * i)), out = Bx.clone().add(V(i ? -0.02 : -0.27, 0.0, 0.19 - 0.05 * i));
        const pos = base.clone().lerp(out, off); pos.y = lerp(base.y, out.y, off * off) + 0.1 * Math.sin(PI * off);
        const hold = i === 1 ? sstep(SA - 0.22, SA - 0.02, t) * (1 - sstep(LEAP - 0.03, LEAP + 0.05, t)) : 0, bounce = i === 1 ? Math.abs(Math.sin((t - SA) * 9)) * sstep(SA, SA + 0.1, t) * (1 - hug) : 0;
        pos.y += 0.02 * bounce;
        const arms = i === 0 ? (hug > 0 ? [[1.2 * hug, 1.5], [1.2 * hug, 1.5]] : [[0.2, 0.3 + 2.3 * hi + 0.35 * hi * Math.sin(t * 22)], [0.3, 0.4]]) : hug > 0 ? [[1.6, 0.1], [1.6, 0.1]] : [[lerp(0.3, 3.0, hold), lerp(0.4, 0.12, hold)], [lerp(0.3, 3.0, hold), lerp(0.4, 0.12, hold)]];
        hench(HN[i], pos, i ? lerp(-0.28, -1.2, hug) : lerp(0.55, 0.9, hug), 0.24, { ...henchLife(t, i, { mouth: i === 1 ? (t > BE - 0.03 && t < 52.36 ? 0.55 + 0.4 * Math.abs(Math.sin((t - BE) * 11)) : 0.25) : hi > 0.3 ? 0.55 : off > 0 ? 0.7 : 0.15, look: i ? [t > BE ? 0 : -0.3, 0] : t > SA ? [0.8, -0.5] : [0.5, 0], lid: t > PL - 0.02 ? 1 : i ? 0.05 : t > SA ? 0 : 0.2, big: i === 0 && t > SA ? 1.12 : 1, arms, squash: i ? 0.12 * bounce - 0.14 * pulse(t, BE - 0.02, BE + 0.16, 0.05) : 0 }), rollG: (i ? 0.9 : 1.35) * off, tip: 0.35 * off });
        const P = FL.posts[i]; P.visible = true; HN[i].B.updateMatrixWorld(true);
        if (i === 1 && hold > 0) { const C = shots.words.cam(c), hp = HN[1].B.localToWorld(V(0, 1.14, 0.12)); P.position.copy(hp).add(V(0, 0.06 * hold, 0)); P.lookAt(C.pos); P.rotateZ(0.09 * Math.sin((t - SA) * 9)); P.scale.setScalar(lerp(0.8, 2.3, hold)); }
        else if (i === 1 && hug > 0) { P.position.copy(Bx).add(V(0.16 + 0.1 * off, 0.5 + 0.08 * Math.sin(PI * off * 0.7), 0.05)); P.rotation.set(0, 0, -0.9 * off); P.scale.setScalar(2.3); }
        else { P.position.copy(HN[i].B.localToWorld(V(0, 0.32, 0.47))); P.quaternion.copy(HN[i].g.quaternion); P.scale.setScalar(0.8); } }
      if (t > 50.62 && t < 51.3) spr('hola', henchHead(HN[0]).add(V(-0.03, 0.2, 0.05)), 0.2 * popK(t, 50.62, 0.12) * (1 - sstep(51.2, 51.3, t)), { top: true });
      if (t > BE) spr('belloR', Bx.clone().add(V(-0.06, 0.62, 0.02)), 0.3 * popK(t, BE, 0.1), { top: true, rot: 0.05 });
      if (t > PL) { spr('plof', Bx.clone().add(V(0.2, 0.13, 0.2)), 0.22 * popK(t, PL, 0.07), { top: true, rot: -0.1 }); puff(t, Bx.clone().add(V(-0.1, 0.02, 0.18)), PL, { n: 8, r: 0.2, s: 0.12, dur: 0.35, op: 0.5 }); }
      // behind, the director laughs, his chin on his hand
      flatDir(t, { expr: [[50.35, 'happy']], at: Bx, react: [[PL, 'laugh', { k: 0.7 }]], lean: 0.15, pose: [[50.35, 'idle'], [50.6, 'think']] });
    },
  };

  // ================================================================ set 6: the premiere (dusk): the cinema with its marquee of chasing bulbs
  // and the box-office board, a red carpet, a band, the crowd behind ropes, a giant inflatable helper on ropes, searchlights
  const PR = {};
  const PW = (x, y, z) => W3('parade', x, y, z);
  { const g = G.parade;
    g.add(flat(30, 24, '#4a4a54', 0, 0, 0)); g.add(flat(30, 2.5, '#8a8478', 0, 0.015, -4.0)); g.add(flat(2.2, 7, '#b8202a', 0, 0.02, -1.0));
    // the cinema facade
    const fa = new THREE.Group(); fa.position.set(0, 0, -5.4); g.add(fa); PR.fa = fa;
    fa.add(box(14, 9, 0.4, '#c8a878', 0, 4.5, 0, 0.01)); fa.add(box(4.0, 3.0, 0.42, '#1a1418', 0, 1.5, 0.02, 0.006));
    for (let i = 0; i < 3; i++) fa.add(box(1.1, 2.6, 0.05, '#3a2a20', -1.3 + i * 1.3, 1.3, 0.24, 0.004));
    fa.add(box(7.2, 1.5, 0.8, '#2a1a22', 0, 3.85, 0.6, 0.008));
    PR.marq = screen(fa, 6.8, 1.15, 0, 3.85, 1.01, 0, 1024, 1.0);
    PR.bulbs = []; for (let i = 0; i < 44; i++) { const tt = i / 44, per = 2 * (7.2 + 1.5); let d = tt * per, x, y; if (d < 7.2) { x = -3.6 + d; y = 4.6; } else if (d < 8.7) { x = 3.6; y = 4.6 - (d - 7.2); } else if (d < 15.9) { x = 3.6 - (d - 8.7); y = 3.1; } else { x = -3.6; y = 3.1 + (d - 15.9); }
      const b = ball(0.05, '#ffe8a0', x, y, 1.02, 0, 8); b.material = emis('#ffe0a0', 1.6); fa.add(b); PR.bulbs.push(b); }
    PR.board = screen(fa, 2.0, 0.95, 3.1, 2.25, 0.22, 0, 512, 1.0); fa.add(box(2.2, 1.15, 0.1, '#1a1a1a', 3.1, 2.25, 0.16, 0.005));
    for (let i = 0; i < 2; i++) textPlane(fa, (c, W, H) => { c.fillStyle = '#1a1a22'; c.fillRect(0, 0, W, H); c.fillStyle = i ? '#f7891f' : '#ffd43b'; c.fillRect(W * 0.06, H * 0.04, W * 0.88, H * 0.8); henchArt(c, W * 0.5, H * 0.78, H * 0.6, { ant: 1 + i, arms: i ? 'cheer' : 'wave', mouth: 0.5, lid: 0.1, big: 1.1 }); fitLetter(c, '¡ESTRENO!', W / 2, H * 0.92, W * 0.8, H * 0.07, '#ffffff', CH); }, 1.3, 2.0, i ? 5.2 : -3.0, 1.6, 0.22, 0, 256);
    for (let i = 0; i < 6; i++) { const w2 = box(0.9, 1.2, 0.05, '#ffd890', -5.5 + i * 2.2 - (i > 2 ? -2.2 : 0), 6.8, 0.22, 0.003); w2.material = emis(hash(i, 5) > 0.4 ? '#ffd890' : '#4a4a5a', 0.9); fa.add(w2); }
    // the sky (dusk gradient) and the searchlights
    textPlane(g, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a2a6a'); gr.addColorStop(0.55, '#a04a7a'); gr.addColorStop(1, '#f8a85a'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }, 60, 30, 0, 12, -14, 0, 256, true);
    PR.lights = [-5, 5].map((x) => { const L = new THREE.Group(); L.position.set(x, 9, -6.5); g.add(L); const cone = mesh(new THREE.CylinderGeometry(0.6, 0.15, 14, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff4d0', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), { cast: false, receive: false }); cone.position.y = 7; L.add(cone); return L; });
    // ropes and posts along the carpet, string lights
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = 1.5 - i * 1.4; g.add(cylM(0.04, 0.05, 0.9, '#d8b040', s * 1.3, 0.45, z, 0.003, 8)); g.add(ball(0.06, '#d8b040', s * 1.3, 0.92, z, 0.003, 10)); if (i < 4) { const cv = new THREE.QuadraticBezierCurve3(V(s * 1.3, 0.85, z), V(s * 1.3, 0.62, z - 0.7), V(s * 1.3, 0.85, z - 1.4)); g.add(outline(mesh(new THREE.TubeGeometry(cv, 10, 0.025, 6), toonMat('#a01a2a')), 0.003)); } }
    PR.str = []; for (let i = 0; i < 24; i++) { const u = i / 23, x = -7 + 14 * u, y = 5.8 - 0.8 * Math.sin(PI * ((u * 3) % 1)); const b = ball(0.06, '#fff', x, y, -3.2, 0, 8); b.material = emis(['#ff6a5a', '#ffd43b', '#5ad0ff', '#8aff8a'][i % 4], 1.4); g.add(b); PR.str.push(b); }
    // the giant inflatable helper (our design), tethered by four ropes
    PR.ball = mkHench({ ant: 2, th: 0.06 }); PR.ball.i = 1; prop(PR.ball.g);
    PR.ropes = [0, 1, 2, 3].map(() => prop(cylM(0.015, 0.015, 1, '#e8e4dc', 0, 0, 0, 0.002, 5)));
  }
  const prMarqAt = (t) => PR.marq.d.draw(`${Math.floor(t * 6)}`, (c, W, H) => { c.fillStyle = '#1a0e14'; c.fillRect(0, 0, W, H); fitLetter(c, 'ESTRENO · HOY', W / 2, H * 0.32, W * 0.8, H * 0.3, '#ffd43b', CH); fitLetter(c, 'UNA PELÍCULA CON AYUDANTES MUY RAROS', W / 2, H * 0.72, W * 0.86, H * 0.18, '#fff4e0', CH); });
  const prBoardAt = (t, k) => PR.board.d.draw(`${q20(k)}|${Math.floor(t * 10)}`, (c, W, H) => { c.fillStyle = '#0e0e12'; c.fillRect(0, 0, W, H); fitLetter(c, 'TAQUILLA MUNDIAL', W / 2, H * 0.18, W * 0.8, H * 0.14, '#ffb43a', CH); const v = Math.round(543 * Math.pow(k, 0.6)); c.fillStyle = k >= 1 ? '#5aff8a' : '#ffffff'; fitLetter(c, `${v} MILLONES $`, W / 2, H * 0.6, W * 0.9, H * 0.36, k >= 1 ? '#5aff8a' : '#ffffff', CH); });
  const paradeLife = (t, c) => { for (const [i, b] of PR.bulbs.entries()) b.visible = ((i + Math.floor(t * 12)) % 4) !== 0; for (const [i, b] of PR.str.entries()) b.visible = Math.sin(t * 3 + i * 1.3) > -0.6;
    for (const [i, L] of PR.lights.entries()) L.rotation.z = 0.5 * Math.sin(t * 0.7 + i * 2.2) + (i ? -0.25 : 0.25); prMarqAt(t); };
  // ---------------------------------------------------------------- premiere! (52.61 - 54.33): wide, crane rising past the giant balloon:
  // confetti (52.63), the band, the crowd; the box office rolls up to 543 MILLONES (54.02)
  shots.premiere = { set: 'parade', dof: 'auto', hand: 0.006, focus: () => PW(0, 3.0, -4.5),
    cam: cam((c) => { const u = smooth(clamp01((c.t - 52.61) / 1.72)); return { pos: PW(lerp(1.7, 2.6, u), lerp(1.2, 3.2, u), lerp(6.6, 7.2, u)), look: PW(lerp(0.1, 0.9, u), lerp(2.7, 3.0, u), -4.0), fov: 54, roll: 0 }; }),
    act: (c) => { const t = c.t, CF = c.mark('confeti', 52.63), TQ = c.mark('taquilla', 54.02); paradeLife(t, c); c.key(PR.ball.g, PR.board.mesh);
      prBoardAt(t, clamp01((t - 52.9) / (TQ - 52.9)));
      // the balloon bobs on its ropes
      const BP = PW(-0.75 + 0.15 * Math.sin(t * 0.9), 2.25 + 0.2 * Math.sin(t * 1.3), -2.6); hench(PR.ball, BP, 0.34 + 0.1 * Math.sin(t * 0.7), 2.9, { ...henchLife(t, 2, { arms: [[2.4 + 0.2 * Math.sin(t * 2), 0.6], [2.2, 0.6]], mouth: 0.5, lid: 0, big: 1.05, look: [0.4, -0.3] }), rollG: 0.08 * Math.sin(t * 1.1) });
      const hands = [[-2.0, -0.6], [0.6, -0.4], [-2.2, -3.2], [0.9, -3.3]];
      for (const [i, R] of PR.ropes.entries()) { const A = PW(hands[i][0], 1.0, hands[i][1]), B2 = PR.ball.B.localToWorld(V((i % 2 ? 0.45 : -0.45), 0.1, i < 2 ? 0.3 : -0.3)); R.visible = true; R.position.copy(A).add(B2).multiplyScalar(0.5); R.scale.set(1, A.distanceTo(B2), 1); R.quaternion.setFromUnitVectors(V(0, 1, 0), B2.clone().sub(A).normalize()); }
      // handlers, the band marching along the carpet, the crowd cheering behind the ropes
      for (const [i, ch] of [p1, p2, k1, k2].entries()) guy(ch, t, 'parade', hands[i][0] + (i % 2 ? 0.25 : -0.25), hands[i][1] + 0.15, { yaw: 0.35, pose: 'armsUp', expr: 'happy', mouth: 0.5, at: i % 2 ? BP : 'cam', lean: -0.08 });
      guy(tuba, t, 'parade', 0.8, 0.3 + (t - 52.61) * 0.7, { yaw: 0.12, walk: 1, pose: 'cheer', expr: 'happy', mouth: 0.5, at: 'cam' });
      guy(drum, t, 'parade', -0.45, -0.3 + (t - 52.61) * 0.7, { yaw: 0.2, walk: 1, pose: 'armsUp', expr: 'happy', mouth: 0.4, at: 'cam', react: [[52.65, 'cheer', { k: 0.4 }]] });
      for (const [i, ch] of [p3, k3, an1, an2].entries()) guy(ch, t, 'parade', 1.45 + 0.38 * i, 0.8 - 0.9 * (i % 2), { yaw: i % 2 ? -0.9 : -0.1, at: i % 2 ? BP : 'cam', pose: 'cheer', expr: 'happy', mouth: 0.4 + 0.2 * Math.sin(t * 8 + i), react: [[CF + 0.05 * i, 'cheer', { k: 0.8 }]] });
      confetti(t, PW(0.5, 3.5, -1.0), CF, { n: 60, sx: 7, sz: 4, dur: 1.8 }); confRain(t, PW(0.8, 3.5, -1.5), { n: 30, sx: 8, sy: 6, sz: 5 });
      if (t > TQ) { sparkle(t, PR.board.mesh.getWorldPosition(V()), TQ, { n: 12, r: 1.2, s: 0.35, dur: 0.6 }); spr('excl', PR.board.mesh.getWorldPosition(V()).add(V(0, 0.9, 0.3)), 0.4 * popK(t, TQ, 0.1), { top: true }); }
    },
  };

  // ================================================================ set 7: the dubbing stage (2014): a cinema screen on the back wall full of
  // helpers, the mic with its pop filter and a music stand, the console window, the old villain maquette on a plinth among helper maquettes
  const RC = {};
  const RW = (x, y, z) => W3('rec', x, y, z);
  { const g = G.rec;
    g.add(flat(10, 10, '#2a2630', 0, 0, 0)); g.add(flat(3, 3, '#5a2a3a', 0, 0.012, 0.2));
    const pan = toonMat('#ffffff', { map: rtex(128, 128, quiltDraw('#3a3048', '#2a2236'), 6, 3) });
    const bw = mesh(new THREE.BoxGeometry(10, 5, 0.1), pan); bw.position.set(0, 2.5, -4.2); g.add(bw);
    for (const s of [-1, 1]) { const sw = mesh(new THREE.BoxGeometry(0.1, 5, 10), pan); sw.position.set(s * 5, 2.5, 0); g.add(sw); }
    // the big screen with its frame
    RC.scr = screen(g, 7.2, 3.6, 0, 2.6, -4.1, 0, 1024, 1.05); g.add(box(7.5, 3.9, 0.08, '#101014', 0, 2.6, -4.16, 0.008));
    // the mic, pop filter, music stand with the script, a stool; the console window (side) with two silhouettes
    RC.MIC = { x: 0.15, z: -0.3 };
    g.add(cylM(0.18, 0.2, 0.03, '#222', RC.MIC.x + 0.45, 0.015, RC.MIC.z - 0.2, 0.003, 16)); g.add(cylM(0.015, 0.015, 1.4, '#888', RC.MIC.x + 0.45, 0.7, RC.MIC.z - 0.2, 0.002, 8));
    g.add(tube(V(RC.MIC.x + 0.45, 1.4, RC.MIC.z - 0.2), V(RC.MIC.x + 0.24, 1.4, RC.MIC.z - 0.25), 0.012, '#888', 0.002, 6));
    RC.mic = new THREE.Group(); RC.mic.position.set(RC.MIC.x + 0.22, 1.4, RC.MIC.z - 0.26); g.add(RC.mic); RC.mic.add(cylM(0.04, 0.035, 0.16, '#c8ccd4', 0, 0, 0, 0.003, 14)); RC.mic.add(ball(0.045, '#555', 0, 0.09, 0, 0.003, 12));
    const pop = mesh(new THREE.CircleGeometry(0.11, 20), new THREE.MeshBasicMaterial({ color: '#2a2a2a', transparent: true, opacity: 0.55, side: THREE.DoubleSide })); pop.position.set(RC.MIC.x + 0.21, 1.44, RC.MIC.z - 0.4); g.add(pop); { const ring = outline(mesh(new THREE.TorusGeometry(0.11, 0.008, 6, 24), toonMat('#1a1a1a')), 0.002); ring.position.copy(pop.position); g.add(ring); }
    const ms = new THREE.Group(); ms.position.set(RC.MIC.x + 0.75, 0, RC.MIC.z - 0.6); ms.rotation.y = -0.3; g.add(ms); ms.add(cylM(0.012, 0.012, 1.1, '#333', 0, 0.55, 0, 0.002, 6)); const sheet2 = new THREE.Group(); sheet2.position.set(0, 1.15, 0); sheet2.rotation.x = -0.5; ms.add(sheet2); sheet2.add(box(0.42, 0.3, 0.01, '#333', 0, 0, 0, 0.002)); textPlane(sheet2, (c, W, H) => { c.fillStyle = '#f8f4e8'; c.fillRect(0, 0, W, H); fitLetter(c, 'GUION · ESCENA 12', W / 2, H * 0.1, W * 0.8, H * 0.08, '#1a1a1a', CH); c.fillStyle = '#3a3a3a'; for (let k = 0; k < 9; k++) c.fillRect(W * 0.1, H * (0.24 + k * 0.08), W * (0.4 + 0.4 * hash(k, 9)), H * 0.025); }, 0.4, 0.28, 0, 0, 0.007, 0, 128);
    RC.win = plane(1.6, 0.9, emis('#4a6a8a', 0.9), 4.94, 1.6, -1.6); RC.win.rotation.y = -PI / 2; g.add(RC.win);
    { const fw = mesh(new THREE.BoxGeometry(10, 5, 0.1), pan); fw.position.set(0, 2.5, 4.2); g.add(fw); RC.glass = plane(3.6, 1.3, emis('#3a5a7a', 1.0), 0.2, 1.75, 4.14); RC.glass.rotation.y = PI; g.add(RC.glass); g.add(box(3.8, 1.5, 0.06, '#151518', 0.2, 1.75, 4.17, 0.006)); g.add(box(3.8, 0.9, 0.6, '#2a2a32', 0.2, 0.45, 3.85, 0.006));
      RC.leds = []; for (let i = 0; i < 18; i++) { const L = ball(0.02, '#fff', -1.4 + i * 0.19, 0.93, 3.62, 0, 6); L.material = emis(['#ff4030', '#3aff6a', '#ffd040'][i % 3], 1.4); g.add(L); RC.leds.push(L); }
      RC.eng = textPlane(g, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(10,14,24,0.85)'; for (const [x, s2] of [[0.3, 1], [0.66, 0.9]]) { c.beginPath(); c.arc(W * x, H * 0.42, H * 0.17 * s2, 0, 7); c.fill(); c.beginPath(); c.ellipse(W * x, H * 0.95, H * 0.3 * s2, H * 0.36 * s2, 0, PI, 0); c.fill(); } }, 3.4, 1.2, 0.2, 1.72, 4.1, PI, 256); }
    // nothing between the key and his face throws a shadow on it; a soft fill in front of him
    for (const o of [RC.mic, pop, ms, ...g.children.filter((o) => Math.abs(o.position.x - (RC.MIC.x + 0.35)) < 0.25 && Math.abs(o.position.z - RC.MIC.z) < 0.3 && o.position.y > 0.3)]) o.traverse((m) => { m.castShadow = false; });
    RC.fill = new THREE.PointLight('#ffe8d0', 0, 5, 1.3); RC.fill.position.set(0.5, 1.75, -1.75); g.add(RC.fill);
    // the plinth by the screen: the old villain maquette and the helper maquettes that will shove him off
    RC.PL = { x: -0.62, z: -0.4, y: 0.82 };
    g.add(box(0.55, RC.PL.y, 0.4, '#c8b8a8', RC.PL.x, RC.PL.y / 2, RC.PL.z, 0.006));
    RC.vil = mkHench({ ant: 0, th: 0.003 }); prop(RC.vil.g);
    RC.slate = prop(new THREE.Group()); { RC.slate.add(box(0.36, 0.26, 0.02, '#1a1a1a', 0, 0, 0, 0.003)); textPlane(RC.slate, (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(6, 6, W - 12, H - 12); fitLetter(c, 'LOS MINIONS', W / 2, H * 0.36, W * 0.8, H * 0.2, '#ffffff', CH); fitLetter(c, '2015 · DOBLAJE · TOMA 1', W / 2, H * 0.68, W * 0.8, H * 0.12, '#ffd43b', CH); }, 0.34, 0.24, 0, 0, 0.011, 0, 256);
      RC.clap = new THREE.Group(); RC.clap.position.set(-0.18, 0.13, 0.0); RC.slate.add(RC.clap); RC.clap.add(box(0.36, 0.05, 0.02, '#1a1a1a', 0.18, 0.025, 0, 0.003)); for (let i = 0; i < 5; i++) { const st = box(0.04, 0.05, 0.021, '#ffffff', 0.04 + i * 0.075, 0.025, 0.001, 0); st.rotation.z = 0.5; RC.clap.add(st); } }
  }
  // the villain maquette on the plinth is the clay one from the workshop (the guy 'vil'): reuse it
  const recScrAt = (t, o = {}) => RC.scr.d.draw(`${Math.floor(t * 12)}|${q20(o.army ?? 0)}|${q20(o.sing ?? 0)}`, (c, W, H) => { const A = o.army ?? 0, S = o.sing ?? 0;
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6ab0e8'); gr.addColorStop(1, '#c8e8f8'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (A <= 0) { c.fillStyle = '#8ac86a'; c.fillRect(0, H * 0.8, W, H * 0.2); for (let i = 0; i < 3; i++) { const ph = t * 5 + i * 2; henchArt(c, W * (0.3 + i * 0.2), H * 0.84 - Math.abs(Math.sin(ph)) * H * 0.04, H * 0.42, { ant: 1 + i, arms: ['wave', 'cheer', 'point'][i], mouth: 0.3 + 0.3 * Math.abs(Math.sin(ph * 2)), lid: 0.1, step: ph }); } return; }
    // tiers of helpers, hundreds, each row smaller (a stadium)
    for (let r = 0; r < 9; r++) { const y = H * (0.18 + r * 0.095), s = H * (0.06 + r * 0.016), n = Math.round(W / (s * 0.75)); c.fillStyle = r % 2 ? '#c8a878' : '#b8986a'; c.fillRect(0, y + s * 0.05, W, H * 0.02);
      for (let i = 0; i < n; i++) { if (hash(r, i) > 0.15 + 0.85 * A) continue; const x = (i + 0.5) * W / n + (r % 2 ? s * 0.2 : 0), ph = t * 6 + i * 0.7 + r; henchArt(c, x, y + s * 0.05 - Math.abs(Math.sin(ph)) * s * 0.08 * (1 - S), s, { ant: 1 + ((i + r) % 3), arms: S > 0.5 ? 'cheer' : ['down', 'wave', 'belly'][(i + r) % 3], mouth: S > 0.5 ? 0.85 : 0.1 + 0.2 * Math.abs(Math.sin(ph)), lid: 0.1 }); }
      if (r < 3) { c.fillStyle = `rgba(70,110,160,${0.26 - r * 0.08})`; c.fillRect(0, y - s * 1.05, W, s * 1.1 + H * 0.02); } } });
  const recLife = (t, c) => { RC.win.material.opacity = 1; RC.glass.material.opacity = 1; c.flicker(RC.win, 0.15, 0.8); c.flicker(RC.glass, 0.08, 0.6); for (const [i, L] of RC.leds.entries()) L.visible = Math.sin(t * (2 + i % 4) + i * 1.9) > -0.2; c.sway(RC.eng, 0.01, 0.3, 'z'); };
  // ---------------------------------------------------------------- spin (54.33 - 56.70): medium, low angle, frontal travelling: the slate
  // «LOS MINIONS · 2015» claps (54.36); he records at the mic; on the plinth two helper maquettes shove the villain maquette out of
  // shot (56.35)
  const SP0 = aim(RW(-0.15, 1.2, -0.3), { d: 2.6, az: PI + 0.42, el: -0.12, fov: 50, sx: 0.5, sy: 0.46 }), SP1 = aim(RW(-0.22, 1.2, -0.3), { d: 2.45, az: PI + 0.25, el: -0.1, fov: 50, sx: 0.5, sy: 0.46 });
  shots.spin = { set: 'rec', cap: 0.85, dof: 'auto', hand: 0.005, focus: () => headW(dir),
    cam: cam((c) => mixCam(SP0, SP1, smooth(clamp01((c.t - 54.33) / 2.37)))),
    act: (c) => { const t = c.t, CL = c.mark('claqueta', 54.36), EM = c.mark('empujon', 56.35); recLife(t, c); c.key(dir, vil.root); recScrAt(t, { army: 0 });
      // the slate in front of the lens, held by a hand from below frame; it claps and is pulled away
      if (t < CL + 0.35) { const C = shots.spin.cam(c), f = C.look.clone().sub(C.pos).normalize(); const P = C.pos.clone().addScaledVector(f, 0.55).add(V(0, -0.05 - 0.6 * sstep(CL + 0.12, CL + 0.35, t), 0)); RC.slate.visible = true; RC.slate.position.copy(P); RC.slate.lookAt(C.pos); RC.clap.rotation.z = 0.5 * (1 - sstep(CL - 0.1, CL, t)); }
      guy(dir, t, 'rec', RC.MIC.x, RC.MIC.z + 0.25, { yaw: PI - 0.1, expr: [[54.33, 'happy']], at: [[54.33, RW(0, 2.3, -4.1)], [56.2, RW(RC.PL.x, RC.PL.y + 0.2, RC.PL.z)]], mouth: gib(t, 0.9), pose: [[54.33, 'open'], [55.3, 'cheer'], [56.0, 'open']], lean: 0.1 });
      DR.phones.visible = true;
      // the plinth: the villain maquette slides off at 56.35, shoved by two helpers
      const sh = sstep(EM - 0.15, EM + 0.25, t), P0 = RW(RC.PL.x - 0.05 - 0.9 * sh * sh, RC.PL.y - 0.4 * Math.max(0, sh - 0.6), RC.PL.z);
      guy(vil, t, 'rec', P0.x - O.rec.x, P0.z - O.rec.z, { y: P0.y - O.rec.y, yaw: PI + 0.3 - 0.6 * sh, pose: 'hips', expr: sh > 0.2 ? 'shock' : 'bored', headRoll: 0.4 * sh });
      vil.root.rotation.z = 0.8 * sh;
      for (let i = 0; i < 2; i++) { const push = sstep(EM - 0.3, EM, t); hench(HN[i], RW(RC.PL.x + 0.2 + 0.07 * i - 0.22 * push, RC.PL.y, RC.PL.z - 0.07 + 0.14 * i), -1.4 - 0.4, 0.14, henchLife(t, i, { arms: [[1.5, 0.1], [1.5, 0.1]], legs: [0.5 * Math.sin(t * 12) * push, -0.5 * Math.sin(t * 12) * push], mouth: 0.4 + 0.3 * push, look: [-0.8, 0], squash: -0.05 * push })); }
      if (t > EM && t < EM + 0.3) spr('excl', RW(RC.PL.x - 0.3, RC.PL.y + 0.5, RC.PL.z), 0.12 * popK(t, EM, 0.08), { top: true });
    },
  };
  // ---------------------------------------------------------------- army (56.70 - 59.49): a big pull-back: from him at the mic to the whole
  // screen: hundreds of helpers in tiers (56.72); all of them open their mouths with his (58.22)
  shots.army = { set: 'rec', dof: 'auto', hand: 0.004, focus: () => RW(0, 2.4, -4.1),
    cam: cam((c) => { const u = smooth(clamp01((c.t - 56.7) / 2.79)); return mixCam({ pos: RW(0.39, 1.31, 2.2), look: RW(0.06, 2.34, -4.1), fov: 52, roll: 0 }, { pos: RW(0.6, 1.45, 3.6), look: RW(0.0, 2.35, -4.1), fov: 56, roll: 0 }, u); }),
    act: (c) => { const t = c.t, CI = c.mark('cientos', 56.72), TO = c.mark('todos', 58.22); recLife(t, c); c.key(RC.scr.mesh, dir); recScrAt(t, { army: sstep(CI - 0.05, CI + 0.5, t), sing: t > TO - 0.04 ? 1 : 0 });
      guy(dir, t, 'rec', RC.MIC.x, RC.MIC.z + 0.25, { yaw: PI - 0.1, expr: [[56.7, 'happy']], at: RW(0, 2.4, -4.1), mouth: t > TO - 0.04 ? 0.85 : gib(t, 0.6), pose: [[56.7, 'open'], [TO, 'armsUp']], react: [[TO, 'cheer', { k: 0.6 }]] });
      DR.phones.visible = true;
      if (t > TO) for (let i = 0; i < 4; i++) spr('note', RW(-2.5 + i * 1.7, 3.6 + 0.3 * Math.sin(t * 3 + i) + (t - TO) * 0.5, -3.9), 0.35 * popK(t, TO + i * 0.06, 0.12), { top: true, op: 1 - 0.5 * clamp01(t - TO - 0.6) });
      const P0 = RW(RC.PL.x - 0.85, RC.PL.y - 0.4, RC.PL.z); guy(vil, t, 'rec', P0.x - O.rec.x, P0.z - O.rec.z, { y: 0.0, yaw: 0.8, pose: 'hips', expr: 'tired' }); vil.root.rotation.z = 1.3;
    },
  };

  // ================================================================ the end: the booth, sixteen years later (2026: dust, cobwebs, a clock,
  // the new laptop; he is greyer, in a mustard jumper); the chair «RESERVADO» still waits with the same headphones on it
  // ---------------------------------------------------------------- end! (59.49 - 61.48): medium, lateral (the match of «wait»): the clock
  // ticks (59.52); he glances at the dusty chair; on the monitor the helpers look at it too
  const EN0 = aim(BW(-0.2, 1.15, -0.85), { d: 3.6, az: -0.45, el: 0.12, fov: 46, sx: 0.5, sy: 0.44 }), EN1 = aim(BW(-0.12, 1.15, -0.85), { d: 3.5, az: -0.3, el: 0.12, fov: 46, sx: 0.5, sy: 0.44 });
  shots.end = { set: 'box26', dof: 'auto', hand: 0.004, focus: () => DH(),
    cam: cam((c) => mixCam(EN0, EN1, smooth(clamp01((c.t - 59.49) / 1.99)))),
    act: (c) => { const t = c.t, RE = c.mark('reloj', 59.52); boxLife(t, c, { y26: true, steam: false, dim: true, monL: 0.8 }); c.key(BX.tent, BX.clock);
      monAt(t, 'peek', { k: sstep(59.9, 60.3, t) }); BX.micStand.position.x = BX.MIC.x - 0.42;
      if (t > RE && t < RE + 0.4) spr('tick', BX.clock.getWorldPosition(V()).add(V(0.2, 0.16, 0.05)), 0.17 * popK(t, RE, 0.08), { top: true });
      const seat = chairW(-0.08, 0.5, 0.05);
      dirAt(t, DIRP[0], DIRP[1], { yaw: lerp(0.1, -0.6, sstep(59.95, 60.3, t)), expr: [[59.49, 'tired'], [60.4, 'bored']], at: [[59.49, BX.clock.getWorldPosition(V())], [60.2, seat]], headPitch: [[59.49, -0.1], [60.2, 0.1]] });
      DR.phones.visible = true;
      maqAt(t, { look: [0.7, 0.1], lid: 0.4, arms: [[0.2, 0.4], [0.2, 0.4]], tilt: 0.2, mouth: 0 });
    },
  };
  // ---------------------------------------------------------------- end2 (61.48 - 64.36): wide, panning towards the door: the maquette has
  // climbed onto the chair and dusts the headphones with a feather duster (62.10); a cloud of dust; it sneezes (64.00)
  shots.end2 = { set: 'box26', cap: 0.86, dof: 'auto', hand: 0.005, focus: () => chairW(0, 0.6, 0),
    cam: cam((c) => { const t = c.t, u = smooth(clamp01((t - 61.48) / 2.5)), j = wob(t - 64.0, 8, 0.12); const C = aim(BW(lerp(-0.72, -0.64, u), lerp(0.7, 0.76, u), -0.27), { d: lerp(1.92, 1.64, u), az: lerp(0.74, 0.08, u), el: lerp(0.24, 0.12, u), fov: 48, sx: 0.5, sy: 0.5 }); C.look.y += 0.02 * j; C.pos.x += 0.012 * j; return C; }),
    act: (c) => { const t = c.t, PL = c.mark('plumero', 62.1), ES = c.mark('estornudo', 64.0); boxLife(t, c, { y26: true, steam: false, dim: true, monL: 0.8 }); c.key(BX.chair, BX.maq.g);
      monAt(t, 'look', { k: 1, look: [0.6, 0.3] }); BX.micStand.position.x = -1.45; BX.micStand.position.z = 0.35;
      const seat = chairW(-0.08, 0.5, 0.05), sneeze = pulse(t, ES - 0.25, ES + 0.2, 0.05), pre = sstep(ES - 0.5, ES - 0.1, t) * (1 - sstep(ES, ES + 0.1, t));
      maqAt(t, { look: [0.0, -0.6], lid: pre > 0.3 ? 0.8 : 0.1, arms: [[1.6 + 0.6 * Math.sin(t * 14) * sstep(PL - 0.1, PL, t) * (1 - pre), 0.2], [0.4, 0.4]], mouth: pre > 0.2 ? 0.7 : 0.1, lean: -0.3 * pre + 0.5 * sneeze, squash: 0.1 * sneeze, big: 1 + 0.15 * pre }, { pos: seat.clone().add(V(0.1, 0.05, 0.08)), yaw: BX.CHR.ry + 0.6, size: 0.2 });
      const g2 = BX.maq.arms[0].grip.getWorldPosition(V()); BX.duster.visible = true; BX.duster.position.copy(g2); BX.duster.rotation.set(0.4 + 0.3 * Math.sin(t * 14), BX.CHR.ry, -0.6);
      if (t > PL) puff(t, seat.clone().add(V(-0.05, 0.08, 0)), PL + ((t - PL) % 0.6) - ((t - PL) % 0.6), { n: 6, r: 0.25, s: 0.12, dur: 2.0, op: 0.4 });
      if (t > ES) { puff(t, seat.clone().add(V(0.1, 0.15, 0.1)), ES, { n: 14, r: 0.6, s: 0.25, dur: 0.5, op: 0.6, up: 0.3 }); spr('achis', seat.clone().add(V(0.3, 0.42, 0.1)), 0.36 * popK(t, ES, 0.1), { top: true, rot: 0.12 }); }
      dirAt(t, DIRP[0], DIRP[1], { yaw: -0.6, expr: [[61.48, 'bored'], [ES, 'shock']], at: seat, react: [[ES + 0.05, 'take', { k: 0.4 }]] });
      DR.phones.visible = true;
    },
  };
  // ---------------------------------------------------------------- end3 (64.36 - 67.17): low, over his shoulder from the desk: the door
  // creaks open (64.40), he turns, hopeful... a colleague pokes in a banana (65.20); he shrugs, takes it; the camera pushes in on the
  // monitor where the helpers leap at the lens and splat against the glass, like the first shot (end 65.80); they slide down, giggling
  const E30 = { pos: BW(1.5, 1.18, 2.35), look: BW(0.58, 1.1, -1.4), fov: 54, roll: 0 }, E31 = { pos: BW(1.3, 1.18, 1.85), look: BW(0.55, 1.1, -1.4), fov: 54, roll: 0 };
  const E3C = BW(-2.2, 1.45, 0.2);
  shots.end3 = { set: 'box26', dof: 'auto', hand: 0.004, focus: () => (NOW < 65.5 ? DH() : monW(0.5, 0.45)), motionBlur: 0.01,
    cam: cam((c) => { const t = c.t, a = mixCam(E30, E31, smooth(clamp01((t - 64.36) / 1.1))); const u = smooth(clamp01((t - 65.48) / 0.38)); if (u <= 0) return a;
      const q = 1 - u, P = a.pos.clone().multiplyScalar(q * q).addScaledVector(E3C, 2 * q * u).addScaledVector(HK0.pos, u * u); return { pos: P, look: a.look.clone().lerp(HK0.look, clamp01(u * 1.6)), fov: lerp(a.fov, HK0.fov, u), roll: 0 }; }),
    act: (c) => { const t = c.t, PU = c.mark('puerta', 64.4), EN = c.mark('entra', 65.2), END = c.mark('end', 65.8); boxLife(t, c, { y26: true, steam: false, dim: true, monL: 0.8 }); c.key(dir, BX.mon.mesh);
      BX.micStand.position.x = -1.45; BX.micStand.position.z = 0.35; BX.door(0.55 + 1.07 * sstep(PU, PU + 0.45, t) + 0.04 * wob(t - PU - 0.45, 4, 0.3));
      // a little helper waddles in through the door with a banana over its head, stops in the doorway and lobs it to him; he catches it
      // one-handed and gives us a deadpan look
      const wk = sstep(64.6, 65.0, t), hp = BW(lerp(1.22, 1.25, wk), 0, lerp(-2.1, -1.45, wk)), TOSS = 65.14, CATCH = 65.36;
      const thr = sstep(TOSS - 0.04, TOSS + 0.1, t), hop = Math.sin(PI * clamp01((t - TOSS + 0.1) / 0.3)); hench(HN[0], hp.clone().add(V(0, 0.12 * hop, 0)), -0.45, 0.5, henchLife(t, 0, { arms: [[2.7 - 1.3 * thr, 0.3], [2.7 - 1.3 * thr, 0.3]], legs: [0.5 * Math.sin(t * 16) * (wk > 0 && wk < 1 ? 1 : 0), -0.5 * Math.sin(t * 16) * (wk > 0 && wk < 1 ? 1 : 0)], mouth: t > TOSS ? 0.6 : 0.25, lid: 0, look: [-0.4, 0.2], big: 1.05, squash: t < TOSS - 0.1 ? 0.12 * sstep(TOSS - 0.3, TOSS - 0.1, t) : -0.1 * hop }));
      c.key(HN[0].g); HN[0].g.updateMatrixWorld(true);
      const hands = HN[0].arms[0].grip.getWorldPosition(V()).lerp(HN[0].arms[1].grip.getWorldPosition(V()), 0.5); hands.y = Math.max(hands.y, hp.y + 0.6 + 0.12 * hop); const catchP = BW(0.62, 1.5, -0.72);
      const tossK = clamp01((t - TOSS) / (CATCH - TOSS)), banP = t < TOSS ? hands.clone().add(V(0, 0.06, 0)) : hands.clone().add(V(0, 0.06, 0)).lerp(catchP, tossK).add(V(0, 0.45 * Math.sin(PI * tossK), 0));
      const helperHead = hp.clone().add(V(0, 0.45, 0));
      dirAt(t, DIRP[0], DIRP[1], { yaw: kf(t, [[64.36, 0.1], [64.55, 0.1], [64.8, 0.85], [65.25, 0.85], [65.5, 0.2]]), expr: [[64.36, 'bored'], [64.68, 'happy'], [CATCH + 0.02, 'tired'], [END + 0.1, 'happy']],
        at: t < TOSS ? helperHead : t < CATCH ? banP : t < END - 0.05 ? 'cam' : monW(0.5, 0.5), browLift: kf(t, [[64.6, 0], [64.8, 14], [65.2, 14], [65.4, 0]]), react: [[END + 0.1, 'laugh', { k: 0.5 }]] });
      DR.phones.visible = true;
      if (t > 64.7 && t < 65.0) spr('excl', DH().add(V(0.12, 0.45, 0)), 0.1 * popK(t, 64.7, 0.08), { top: true });
      const reachK = sstep(CATCH - 0.2, CATCH - 0.02, t) * (1 - sstep(65.55, 65.8, t));
      if (reachK > 0) blendReach(dir, 1, t < CATCH ? catchP : catchP.clone().add(V(0, -0.1 * sstep(CATCH, CATCH + 0.15, t), 0)), reachK, { pole: [1, -0.4, 0.3] });
      BX.banana.visible = true; BX.banana.scale.setScalar(1.8); BX.banana.position.copy(t < CATCH ? banP : handOf(dir, 1)); BX.banana.rotation.set(0.3 + (t < CATCH ? 9 * tossK : 0), 0.5, 1.3);
      // the monitor: the helpers jump at the lens and splat (the hook again)
      const A0 = 65.18; monAt(t, t < A0 ? 'look' : 'end', { k: t < A0 ? 1 : t - A0, look: [0.6, 0.1], splat: END - A0, slide: END - A0 + 0.7 });
      if (t > END) spr('plaf', monW(0.61, 0.86), 0.24 * popK(t, END, 0.12) * (1 - sstep(END + 0.45, END + 0.62, t)), { top: true, rot: -0.12 });
      if (t > END + 0.6) for (let i = 0; i < 2; i++) spr(i ? 'jaR' : 'ja', monW(i ? 0.86 : 0.14, 0.14 + 0.03 * Math.sin(t * 6 + i)), 0.13 * popK(t, END + 0.6 + 0.3 * i, 0.15), { top: true });
      maqAt(t, { look: [-0.4, 0], arms: t > END ? [[0.3, 1.2], [0.3, 1.2]] : [[0.2, 0.4], [0.2, 0.4]], mouth: t > END ? 0.4 : 0, lid: 0.1 });
    },
  };
  // every cue has its shot
  for (const k of ['you', 'gibber', 'pitch', 'tiny', 'temp', 'wait', 'orcs', 'orcs2', 'orcs3', 'shrink', 'villain', 'villain2', 'robot', 'robot2', 'send', 'boss', 'quote', 'keep', 'langs', 'langs2', 'menu', 'words', 'premiere', 'spin', 'army', 'end', 'end2', 'end3']) if (!shots[k]) throw new Error(`minions: shot ${k} missing`);

  // ================================================================ DOM: projected name tags, the «DESCARTADO» stamp, the language chips
  const domEl = (id, cls, html) => { if (typeof document === 'undefined') return null; let el = document.getElementById(id); if (!el) { const host = document.getElementById('scards') || document.body; el = document.createElement('div'); el.id = id; if (cls) el.className = cls; el.innerHTML = html; el.style.visibility = 'hidden'; host.appendChild(el); } return el; };
  const TAGS = {};
  const tagsAt = (t, c) => { if (typeof document === 'undefined') return;
    for (const id of Object.keys(TAGS)) { const T = TAGS[id], el = domEl(id, 'mn-tag ' + (T.cls || ''), T.html); if (!el) continue; const on = c && T.shots.includes(c.shot) && t >= (T.t0 ?? 0) && t < (T.t1 ?? 1e9); el.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue;
      const C = shots[c.shot].cam(c), Hh = T.at(), [x, y] = project(C, Hh);
      el.style.left = `${(Math.max(0.28, Math.min(0.72, x)) * 1080).toFixed(1)}px`; el.style.top = `${(Math.max(T.minY ?? 0.15, Math.min(T.maxY ?? 0.58, y)) * 1920).toFixed(1)}px`; el.style.transform = `translate(-50%, -100%) scale(${popK(t, (T.t0 ?? cueT(c.shot)) + 0.1, 0.22).toFixed(3)})`; } };
  const EXTRA = [];
  const extrasAt = (t, c) => { for (const f of EXTRA) f(t, c); };

  // ================================================================ frame(t): everything a shot changes is reset here; after(): faces, tags
  const frame = (t, c) => {
    NOW = t; nSpr = 0; for (const s2 of sprites) s2.visible = false;
    for (const p2 of props) { p2.visible = false; p2.position.set(0, -50, 0); p2.rotation.set(0, 0, 0); p2.quaternion.identity(); p2.scale.setScalar(p2.userData.s0 || 1); }
    for (const ch of ALL) { ch.root.scale.setScalar(ch.root.userData.s0); ch.root.rotation.set(0, 0, 0); ch.root.position.set(0, -100, 0); for (const a of ch.arms) { a.finger.visible = false; a.finger.scale.setScalar(1); } ch.head.visible = true; }
    for (const H of HN) H.pose({}); BX.maq.pose({});
    const y26 = c && c.shot ? /^end/.test(c.shot) : t >= 59.489; for (const m of DR.sleeves) m.material = y26 ? DR.knitM : DR.knitG; dir.bodyMesh.material = y26 ? DR.knitM : DR.knitG; for (const m of DR.grey) m.visible = y26; DR.pony.material = y26 ? DR.ponyGrey : DR.ponyBlack;
    DR.phones.visible = t < 15.72; BS.phones.visible = false;
    BX.door(0.55); BX.tray.position.set(0.2, 0.016, 0.02); BX.lapLid.rotation.x = -0.32; BX.binG.rotation.set(0, 0.25, 0);
    BX.micStand.position.x = BX.MIC.x; BX.micStand.position.z = BX.MIC.z; BX.chair.position.x = BX.CHR.x; BX.mic.position.set(0, BX.MIC.y, 0); BX.mic.rotation.set(0, 0, 0); BX.pop.position.set(0, BX.MIC.y + 0.05, -0.15); BX.knob.rotation.set(0, 0, 0); BX.mouse.position.set(-0.2, BX.CART.y, 0.12);
    for (const s2 of BX.spk) s2.cone.scale.set(1, 1, 1);
    AT.disc.rotation.set(0, 0, 0); AT.stick.rotation.set(0, 0.3, PI / 2);
    menuOpen(0); FL.menu.position.copy(FL.menuP0); FL.menu.rotation.y = 0.15; FL.menu.scale.setScalar(1);
    for (const b of FL.books) { b.g.position.copy(b.p0); b.g.rotation.y = b.ry; }
    AT.avG.position.set(AT.AV.x, 0, AT.AV.z); AT.avG.rotation.y = 0.9; AT.monG.position.y = 1.32; AT.monG.scale.setScalar(1);
    AT.orcL.intensity = 0; AT.orcL.position.set(AT.ORC.x + 0.9, 2.7, AT.ORC.z + 2.5); for (const S of AT.sheets) S.g.scale.set(1, 1, 1);
    RC.fill.intensity = 2.2;
  };
  const after = (t, c) => { tagsAt(t, c); extrasAt(t, c); };

  const dbg = { dir, boss, exp, W3, shots, BX, project, aim };
  return { dbg, sets, shots, cards: CARDS, css: CSS, cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' }, frame, after };
}
