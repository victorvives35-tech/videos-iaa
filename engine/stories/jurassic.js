// "Me he extinguido" (1991-1994). Sets, cast, shots and cards for videos/jurassic.txt. The dinosaurs of Jurassic Park were
// going to be stop-motion puppets (go-motion) animated by Phil Tippett. At ILM, two animators made a computer T-rex on their
// own: first a walking skeleton, then with skin. Spielberg saw it and changed his mind; Tippett said "I think I'm extinct".
// Spielberg kept him on to teach the computer dinosaurs to move: his puppet, fitted with sensors (the Dinosaur Input Device),
// became a controller for the computer model. The film was the top-grossing film ever at the time, Tippett won the Oscar,
// and his line went into the film. Told in the second person: you are Phil Tippett.
// Nothing from the film is shown: no logo, no vehicles, no characters, no costumes; a generic toon T-rex, the people, their
// workshop, the computer room, the inside of the computer, the screening room, a jungle film set, a cinema and a gala.
// Sets: the workshop (and the workshop at night), the computer room, the inside of the computer, the jungle (film set),
// the screening room, the cinema in 1993 (night), the gala stage.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as WR from '../war.js';
import * as A from '../alaska.js';
import * as P from '../paris.js';
import * as B from '../blue.js';
import * as K from '../kit.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const box = F.box;
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, 24), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, { cast: false }); m.position.set(x, y, z); return m; };
const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, typeof col === 'string' ? toonMat(col) : col); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m; };
const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006) => { const m = mesh(new THREE.SphereGeometry(r, 16, 12), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const FONT = '"DejaVu Sans", sans-serif', SERIF = '"DejaVu Serif", serif', MONO = '"DejaVu Sans Mono", monospace';

function blinkAt(t) {
  const period = 3.1, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}


// ---------------------------------------------------------------- cast palettes
const SK = '#f2efe8', HAND = '#f0e2cf';
const shirt = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#2a2420', outfit: 'shirt', button: o.button || '#efe8dc', hair: o.hair, mop: o.mop,
  mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, blush: o.blush || '#e8a0a0',
  hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket });
const suit = (top, top2, tie, o = {}) => ({ ...shirt(top, top2, o), outfit: 'suit', tie, button: o.button || '#f4f0e8' });
const uni = (top, top2, o = {}) => ({ ...shirt(top, top2, o), outfit: 'uniform', belt: o.belt || '#3a2a1a', badge: o.badge });
const hoodie = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: null, glasses: o.glasses, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090', mustache: o.mustache, shortBeard: o.shortBeard });
const PAL = {
  // you: brown hair, a short beard, a red flannel shirt; in a dinner jacket at the gala
  tip: shirt('#b8443a', '#963630', { mop: '#6a4426', shortBeard: '#6a4426', button: '#f4e0d0', pocket: '#963630' }),
  tipTux: suit('#1e1e26', '#16161c', '#111114', { mop: '#6a4426', shortBeard: '#6a4426', button: '#ffffff' }),
  // the director: beard, glasses, a baseball cap
  steven: shirt('#4a7aa8', '#3a6288', { mop: '#3a2a1e', shortBeard: '#3a2a1e', glasses: '#2a2a2a', style: 'cap', hat: '#c8322a', trim: '#a8222a', button: '#e8e0d0' }),
  // the two computer animators: long hair and a goatee; dark hair and glasses
  will: hoodie('#3a3a44', '#2e2e36', { bob: '#3a2618', shortBeard: '#3a2618' }),
  dippe: shirt('#5a8a9a', '#467484', { mop: '#1e1a18', glasses: '#2a2a2a', button: '#e8f0f4' }),
  // the two actors in the jungle scene (generic scientists)
  actA: shirt('#c8b48a', '#a8966c', { mop: '#8a5a32', shortBeard: '#8a5a32', button: '#f4ecd8', pocket: '#a8966c' }),
  actB: shirt('#5a6a7a', '#465664', { mop: '#1e1a18', glasses: '#2a2a2a', button: '#e8eef4' }),
};
// the film crew: caps and work shirts
const CREW = [shirt('#e8a83a', '#c88a24', { mop: '#6a4a2a', style: 'cap', hat: '#2a5aa8', trim: '#1e4a8a' }), hoodie('#5a9a6a', '#467a54', { bob: '#c8903a' }),
  shirt('#c8c0a8', '#a8a088', { mop: '#2a1e14', shortBeard: '#2a1e14' }), hoodie('#c84a5a', '#a83a4a', { mop: '#3a2a1e', style: 'cap', hat: '#1a1a1e', trim: '#111' })];
// the public: the TV audience, the queue
const PUB = [shirt('#e85a7a', '#c84a68', { bob: '#3a2a1a', skirt: true }), hoodie('#4ab8a8', '#38988a', { mop: '#c8903a' }), shirt('#f0c050', '#d0a030', { mop: '#2a1e14', mustache: '#2a1e14' }),
  shirt('#7a5ad8', '#5e44b0', { bob: '#c8903a', skirt: true }), shirt('#e87a3a', '#c8622a', { mop: '#6a4a2a', glasses: '#2a2a2a' }), hoodie('#5ab84a', '#48983a', { bob: '#2a2420' }),
  shirt('#c8c8d8', '#a8a8b8', { mop: '#8a5a2a', mustache: '#8a5a2a' }), shirt('#f08ab0', '#d06a90', { bob: '#e8c070', skirt: true }),
  hoodie('#3a6a8a', '#2a5470', { mop: '#2a2420' }), hoodie('#d8a03a', '#b8862a', { bob: '#6a3a1a' }), shirt('#8ac8e8', '#6aa8c8', { mop: '#c8903a', glasses: '#2a2a2a' }),
  shirt('#c84a4a', '#a83a3a', { bob: '#2a1e14', skirt: true }), hoodie('#7a7ae8', '#5e5ec8', { mop: '#3a2a1e' }), shirt('#4ac88a', '#3aa870', { bob: '#c8a060', skirt: true })];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.red { background: #ff5a4a; color: #fff; }
.sc.loc i.blue { background: #3ab4ff; color: #fff; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 92px; -webkit-text-stroke-width: 17px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 128px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 14px; font-size: 74px; color: #6ad8ff; letter-spacing: -1px; -webkit-text-stroke-width: 15px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 200px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big b.gold { color: #ffd43b; font-size: 150px; letter-spacing: -4px; -webkit-text-stroke-width: 22px; }
.sc.big b.blue { color: #6ad8ff; font-size: 170px; letter-spacing: -4px; -webkit-text-stroke-width: 24px; }
.sc.big small { display: inline-block; font: 900 64px/1 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.big small.red { background: #ff5a4a; color: #fff; }
.sc.big b.green { color: #7aff9a; font-size: 170px; letter-spacing: -4px; -webkit-text-stroke-width: 24px; }
`;
const CARDS = {
  hook: { html: `<i class="red">JURASSIC PARK</i><b class="sm">DINOSAURIOS<br>DE MUÑECO</b>`, cls: 'loc', style: 'left:56px; top:110px', anim: 'slam', rot: -4, hold: true, dur: 3.2 },
  oneday: { html: `<b class="gold">¡EN UN<br>SOLO DÍA!</b>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: -4 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">PHIL TIPPETT<b>«ME HE EXTINGUIDO»</b></div>`, cls: 'title', style: 'left:0; top:100px; width:1080px', anim: 'pop', delay: 0.05 },
  24: { html: `<b>24</b><small>FOTOS = 1 SEGUNDO</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -3 },
  ilm: { html: `<i class="blue">ILM</i><b class="sm">LOS EFECTOS<br>DE STAR WARS</b>`, cls: 'loc', style: 'left:56px; top:110px', anim: 'slide', rot: -3 },
  did: { html: `<i>DINOSAUR INPUT DEVICE</i><b class="sm">EL MUÑECO<br>MANDO</b>`, cls: 'loc', style: 'left:56px; top:110px', anim: 'slam', rot: -3 },
  record: { html: `<b class="gold">¡RÉCORD!</b><small>LA MÁS TAQUILLERA<br>DE LA HISTORIA</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -3 },
  oscar: { html: `<i class="red">1994</i><b class="sm">ÓSCAR A LOS<br>EFECTOS VISUALES</b>`, cls: 'loc', style: 'left:56px; top:110px', anim: 'pop', rot: -3 },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function stars(c, W, H, n, seed, col = '#ffe86a', r0 = 4, r1 = 9) { c.fillStyle = col; for (let i = 0; i < n; i++) { const x = hash(i, seed) * W, y = hash(i, seed + 1) * H, r = r0 + hash(i, seed + 2) * (r1 - r0); c.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.42 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); } }
const signDraw = (lines, bg, fg) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(8, 8, W - 16, H - 16); lines.forEach((s, i) => letter(c, s, W / 2, H * (i + 0.5) / lines.length + 4, Math.min(H / lines.length * 0.62, W / (s.length * 0.8)), fg)); };
const PAPER = '#fbf8ec';
const posterDraw = (seed, a = '#0a0e2a', b = '#3a1a4a') => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); stars(c, W, H, 24, seed, '#fff6c8', 2, 5);
  c.fillStyle = ['#ff8a3a', '#6ad8ff', '#ffd43b'][seed % 3]; c.beginPath(); c.arc(W * (0.3 + hash(seed, 2) * 0.4), H * 0.45, W * 0.22, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(W * 0.12, H * 0.78, W * 0.76, H * 0.06); c.fillRect(W * 0.22, H * 0.87, W * 0.56, H * 0.04); };
const clapDraw = (l1, l2) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 20); c.beginPath(); c.moveTo(10, H / 2); c.lineTo(W - 10, H / 2); c.stroke();
  letter(c, l1, W / 2, H * 0.3, H * 0.2, '#ffffff', MONO, 700); letter(c, l2, W / 2, H * 0.72, H * 0.2, '#ffffff', MONO, 700); };
const chairDraw = (s) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); letter(c, s, W / 2, H / 2 + 3, H * 0.5, '#ffffff'); };
const MONTHS = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
const rot2 = (dx, dy, a) => [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
// a toon T-rex in profile, facing right, feet at (x, y), s px per unit (it is about 3.5 units tall and 9.5 long).
// o.mode: skin, puppet, sil (silhouette), wire, bones, sketch; o.t and o.walk animate the walk; o.lift = [near, far] raises a leg
function rexSide(c, x, y, s, o = {}) {
  const mode = o.mode || 'skin', t = o.t || 0, w = o.walk ?? 1, ph = t * (o.speed || 5);
  const fill = { skin: '#5a9a4a', puppet: '#8a7a4a', sil: '#141414' }[mode] || null, fill2 = { skin: '#467a3a', puppet: '#6a5a34', sil: '#141414' }[mode] || null;
  const ink = { wire: '#6aff9a', bones: '#f4f0e0', sketch: '#4a4a56' }[mode] || '#141414', thin = !fill;
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); c.translate(0, -Math.abs(Math.sin(ph)) * 0.08 * w);
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = thin ? 0.06 : 0.09;
  if (mode === 'wire' || mode === 'bones') { c.shadowColor = ink; c.shadowBlur = 8; }
  const P = (f, col = fill) => { c.beginPath(); f(); if (col) { c.fillStyle = col; c.fill(); } c.stroke(); };
  const line = (pts, wd) => { c.beginPath(); pts.forEach((q, k) => (k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); if (thin) { c.stroke(); return; } c.save(); c.lineWidth = wd + 0.18; c.strokeStyle = ink; c.stroke(); c.lineWidth = wd; c.strokeStyle = this_fill; c.stroke(); c.restore(); };
  let this_fill = fill;
  const leg = (i) => {
    const p = ph + i * Math.PI, L = o.lift ? o.lift[i] : 0, a = Math.sin(p) * 0.45 * w - 0.8 * L, kb = Math.max(0, Math.cos(p)) * 0.6 * w + 1.3 * L;
    const H = [0.25 - i * 0.12, -2.0], dk = rot2(0.3, 0.95, a), K = [H[0] + dk[0], H[1] + dk[1]], da = rot2(-0.33, 0.78, a + kb), A = [K[0] + da[0], K[1] + da[1]], dt = rot2(0.5, 0.2, -0.4 * L), T = [A[0] + dt[0], A[1] + dt[1]];
    this_fill = i ? fill2 : fill;
    if (mode === 'bones') { line([H, K, A, T], 0); c.beginPath(); for (const q of [H, K, A]) { c.moveTo(q[0] + 0.1, q[1]); c.arc(q[0], q[1], 0.1, 0, 7); } c.stroke(); return; }
    line([K, A, T], 0.34);
    c.save(); c.translate((H[0] + K[0]) / 2 + 0.05, (H[1] + K[1]) / 2 - 0.12); c.rotate(-a * 0.8); P(() => c.ellipse(0, 0, 0.52, 0.74, 0, 0, 7), this_fill); c.restore();
    if (mode === 'wire') { c.save(); c.translate((H[0] + K[0]) / 2 + 0.05, (H[1] + K[1]) / 2 - 0.12); c.rotate(-a * 0.8); for (const k of [-0.4, 0, 0.4]) { c.beginPath(); c.ellipse(0, k * 0.74, 0.52 * Math.sqrt(1 - k * k), 0.08, 0, 0, 7); c.stroke(); } c.restore(); }
  };
  leg(1);
  const wag = Math.sin(t * 2.2) * 0.25 * (o.sway ?? 1), jaw = o.jaw ?? 0.06, hd = o.head || 0;
  if (mode === 'bones') {
    c.beginPath(); c.moveTo(-5.6, -2.0 + wag * 2); c.quadraticCurveTo(-2.5, -2.9 + wag, 0.4, -2.95); c.quadraticCurveTo(1.6, -2.95, 2.4, -3.0); c.stroke();
    for (let k = 0; k < 9; k++) { const u = k / 8, px = -5.4 + u * 7.6, py = -2.05 - u * 0.9 + wag * 2 * (1 - u); c.beginPath(); c.moveTo(px, py); c.lineTo(px - 0.05, py - 0.2); c.stroke(); }
    for (let k = 0; k < 7; k++) { const px = -0.4 + k * 0.33; c.beginPath(); c.moveTo(px, -2.92); c.quadraticCurveTo(px + 0.35, -2.3, px + 0.1, -1.5 + Math.abs(k - 3) * 0.1); c.stroke(); }
    c.beginPath(); c.ellipse(0.2, -2.15, 0.45, 0.3, 0.3, 0, 7); c.stroke();
  } else {
    P(() => { c.moveTo(-0.5, -2.8); c.quadraticCurveTo(-3.0, -2.6 + wag, -5.6, -2.05 + wag * 2); c.quadraticCurveTo(-3.0, -1.95 + wag, -0.3, -1.5); c.closePath(); });
    P(() => c.ellipse(0.55, -2.15, 1.6, 0.95, -0.08, 0, 7));
    if (fill) { c.fillStyle = mode === 'sil' ? '#141414' : '#c8d88a'; c.beginPath(); c.ellipse(0.85, -1.75, 1.1, 0.45, -0.1, 0, Math.PI); c.fill(); }
    if (mode === 'wire') { for (let k = -3; k <= 3; k++) { c.beginPath(); c.ellipse(0.55 + k * 0.45, -2.15, 0.12, 0.95 * Math.sqrt(1 - (k / 3.6) ** 2), 0, 0, 7); c.stroke(); } for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.ellipse(0.55, -2.15 + k * 0.95, 1.6 * Math.sqrt(1 - k * k), 0.06, 0, 0, 7); c.stroke(); } for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(-0.5 - k * 1.0, -2.75 + k * 0.13 + wag * k / 5); c.lineTo(-0.4 - k * 1.0, -1.6 - k * 0.08 + wag * k / 5); c.stroke(); } }
    P(() => c.ellipse(2.2, -2.75, 0.62, 0.5, -0.5, 0, 7));
  }
  leg(0); this_fill = fill;
  // the little arm
  if (mode === 'bones') line([[1.75, -2.2], [2.0, -1.85], [2.15, -1.9]], 0); else line([[1.75, -2.2], [2.0, -1.85], [2.15, -1.9]], 0.12);
  // the head: the lower jaw hinges open, then the skull, teeth, eye
  c.save(); c.translate(2.55, -3.05); c.rotate(hd);
  c.save(); c.translate(0.05, 0.12); c.rotate(jaw); P(() => c.roundRect(0, 0, 1.35, 0.27, 0.1)); if (fill && jaw > 0.15) { c.fillStyle = '#c84a5a'; c.fillRect(0.1, 0.0, 1.1, 0.08); } c.restore();
  if (fill && jaw > 0.15) { c.fillStyle = '#5a1a22'; c.beginPath(); c.moveTo(0.1, 0.2); c.lineTo(1.25, 0.25); c.lineTo(1.25 * Math.cos(jaw) + 0.05, 0.12 + 1.25 * Math.sin(jaw)); c.closePath(); c.fill(); }
  P(() => c.roundRect(-0.25, -0.3, 1.55, 0.6, 0.2));
  if (fill) { c.fillStyle = '#fffaf0'; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(0.3 + k * 0.16, 0.28); c.lineTo(0.42 + k * 0.16, 0.28); c.lineTo(0.36 + k * 0.16, 0.44); c.closePath(); c.fill(); c.lineWidth = 0.04; c.stroke(); } c.lineWidth = 0.09; }
  if (mode === 'bones') { c.fillStyle = '#000'; c.beginPath(); c.arc(0.2, -0.05, 0.14, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0.5, 0.0); c.lineTo(1.1, 0.05); c.stroke(); }
  else if (mode === 'wire') { for (const k of [0.25, 0.65, 1.0]) { c.beginPath(); c.moveTo(k, -0.3); c.lineTo(k, 0.3); c.stroke(); } c.beginPath(); c.arc(0.2, -0.08, 0.09, 0, 7); c.stroke(); }
  else { c.fillStyle = mode === 'sil' ? '#e8e8e8' : '#ffffff'; c.beginPath(); c.arc(0.2, -0.08, 0.11, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(0.24, -0.07, 0.055, 0, 7); c.fill();
    c.strokeStyle = ink; c.lineWidth = 0.12; c.beginPath(); c.moveTo(0.02, -0.26); c.lineTo(0.42, -0.2); c.stroke(); }
  c.restore(); c.restore();
}
// the painted backdrop behind the miniature jungle: an orange sky, a smoking volcano, layers of palms
const backdropDraw = (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff8a5a'); g.addColorStop(0.55, '#ffd49a'); g.addColorStop(1, '#ffe8c0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff4d0'; c.beginPath(); c.arc(W * 0.72, H * 0.4, 46, 0, 7); c.fill();
  c.fillStyle = '#8a5a6a'; c.beginPath(); c.moveTo(W * 0.08, H * 0.75); c.lineTo(W * 0.3, H * 0.28); c.lineTo(W * 0.38, H * 0.28); c.lineTo(W * 0.62, H * 0.75); c.fill();
  for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(120,100,110,${0.5 - i * 0.06})`; c.beginPath(); c.arc(W * (0.34 + i * 0.035), H * (0.22 - i * 0.04), 22 + i * 7, 0, 7); c.fill(); }
  c.fillStyle = '#ff6a2a'; c.beginPath(); c.moveTo(W * 0.315, H * 0.3); c.lineTo(W * 0.34, H * 0.42); c.lineTo(W * 0.36, H * 0.3); c.fill();
  [['#7a8a6a', 0.7, 14, 1], ['#4a6a3a', 0.8, 18, 2], ['#2e4a2a', 0.9, 22, 3]].forEach(([col, yy, n, sd]) => { c.fillStyle = col; c.fillRect(0, H * yy, W, H); for (let i = 0; i < n; i++) { const px = (i + hash(i, sd)) * W / n, h = H * (0.1 + hash(i, sd + 5) * 0.12), py = H * yy; c.fillRect(px - 2, py - h, 5, h); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55; c.beginPath(); c.ellipse(px + Math.cos(a) * 18, py - h + Math.sin(a) * 10 + 6, 22, 6, a, 0, 7); c.fill(); } c.beginPath(); c.arc(px + 30, py, 20 + hash(i, sd + 9) * 16, Math.PI, 0); c.fill(); } });
};
const woodDraw = (base, line) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'; c.fillRect(0, i * H / 8, W, H / 8); c.fillStyle = line; c.fillRect(0, i * H / 8, W, 3); c.fillRect(hash(i, 5) * W, i * H / 8, 3, H / 8); } };
const windowView = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5aa8e8'); g.addColorStop(1, '#cfe8f8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#a89a6a'; c.beginPath(); c.moveTo(0, H * 0.7); c.quadraticCurveTo(W * 0.3, H * 0.45, W * 0.6, H * 0.62); c.quadraticCurveTo(W * 0.8, H * 0.5, W, H * 0.6); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = '#6a8a4a'; c.fillRect(0, H * 0.8, W, H); c.fillStyle = '#2a3a2a'; for (const [px, h] of [[0.2, 0.55], [0.32, 0.45], [0.78, 0.6]]) { c.fillRect(W * px - 2, H * (0.82 - h), 5, H * h); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.5; c.beginPath(); c.ellipse(W * px + Math.cos(a) * 16, H * (0.82 - h) + Math.sin(a) * 8 + 4, 18, 4, a, 0, 7); c.fill(); } } };
const calDraw = (m) => (c, W, H) => { c.fillStyle = '#fbf8ec'; c.fillRect(0, 0, W, H); c.fillStyle = '#d8322a'; c.fillRect(0, 0, W, H * 0.3); letter(c, MONTHS[m % 12], W / 2, H * 0.12, Math.min(40, W / (MONTHS[m % 12].length * 0.72)), '#ffffff'); letter(c, `${1991 + Math.floor((m) / 12)}`, W / 2, H * 0.24, 26, '#ffe0d0');
  c.fillStyle = '#3a3a3a'; for (let k = 0; k < 30; k++) { const cx = 26 + (k % 7) * ((W - 40) / 7), cy = H * 0.38 + Math.floor(k / 7) * (H * 0.12); letter(c, `${k + 1}`, cx, cy, 18, k % 7 === 6 ? '#d8322a' : '#3a3a3a', FONT, 700); } };
// a sheet of dinosaur sketches (pencil), for the director's drawing and the workshop walls
const sketchDraw = (seed) => (c, W, H) => { c.fillStyle = PAPER; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8c0a8'; c.lineWidth = 2; c.strokeRect(10, 10, W - 20, H - 20);
  rexSide(c, W * 0.52, H * 0.55, W / 13, { mode: 'sketch', t: seed * 0.37, walk: 1, jaw: seed % 2 ? 0.5 : 0.05 });
  if (seed % 3 !== 1) rexSide(c, W * 0.6, H * 0.92, W / 30, { mode: 'sketch', t: seed, walk: 0.6, flip: true });
  c.fillStyle = '#6a6a74'; for (let i = 0; i < 3; i++) c.fillRect(W * 0.08, H * (0.08 + i * 0.04), W * (0.3 - hash(i, seed) * 0.15), 3); };
// a strip of film: frames of the walk, sprocket holes top and bottom; off scrolls it
const stripDraw = (off) => (c, W, H) => { c.fillStyle = '#1a1612'; c.fillRect(0, 0, W, H); const fw = H * 0.9;
  for (let i = -1; i < W / fw + 1; i++) { const x = i * fw - (off % 1) * fw, n = (Math.floor(off) + i) % 24, k = (n + 24) % 24;
    c.fillStyle = '#fff4dc'; c.fillRect(x + 8, H * 0.16, fw - 16, H * 0.68); rexSide(c, x + fw * 0.6, H * 0.8, fw / 15, { mode: 'sil', t: k / 24 * 1.26, walk: 1 });
    letter(c, `${k + 1}`, x + 26, H * 0.24, 18, '#a8322a', FONT, 900);
    c.fillStyle = '#fff4dc'; for (let s = 0; s < 4; s++) { c.fillRect(x + 10 + s * fw / 4, H * 0.04, fw / 8, H * 0.07); c.fillRect(x + 10 + s * fw / 4, H * 0.89, fw / 8, H * 0.07); } } };
// the computer screens
const gridFloor = (c, W, H, col, y0 = 0.62) => { c.strokeStyle = col; c.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const y = H * y0 + (H * (1 - y0)) * (i / 8) ** 1.6; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(W / 2 + i * 10, H * y0); c.lineTo(W / 2 + i * 80, H); c.stroke(); } };
const scan = (c, W, H) => { c.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2); };
const monDraw = (t, mode = 'wire', o = {}) => (c, W, H) => { c.fillStyle = '#04100a'; c.fillRect(0, 0, W, H); gridFloor(c, W, H, 'rgba(90,255,150,0.35)');
  rexSide(c, W * 0.55, H * 0.86, H / 5.2, { mode, t, walk: o.walk ?? 1, lift: o.lift, jaw: o.jaw });
  c.fillStyle = '#6aff9a'; c.font = `700 ${Math.round(H / 14)}px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(o.label || 'T-REX  TEST_01', 10, 8); if (Math.floor(t * 2) % 2) c.fillRect(10, H - 22, 12, 14); scan(c, W, H); };
const codeDraw = (seed, col = '#6aff9a') => (c, W, H) => { c.fillStyle = '#04080e'; c.fillRect(0, 0, W, H); c.fillStyle = col; for (let i = 0; i < 12; i++) { const y = 10 + i * (H - 20) / 12; c.fillRect(10 + (hash(i, seed) > 0.7 ? 20 : 0), y, (W - 40) * (0.3 + hash(i, seed + 1) * 0.6), (H - 20) / 24); } scan(c, W, H); };
// the screening-room film: the computer T-rex walking through a jungle
const screenDraw = (t, o = {}) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8ad0f0'); g.addColorStop(1, '#e8f4d0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#7a9a6a'; c.fillRect(0, H * 0.6, W, H); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#2e5a2a' : '#3a6a32'; const px = ((i * 70 - t * 30) % (W + 80) + W + 80) % (W + 80) - 40; c.fillRect(px, H * 0.2, 8, H * 0.45); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.5; c.beginPath(); c.ellipse(px + 4 + Math.cos(a) * 30, H * 0.2 + Math.sin(a) * 12, 34, 7, a, 0, 7); c.fill(); } }
  c.fillStyle = '#4a7a3a'; c.fillRect(0, H * 0.82, W, H);
  const x = o.x ?? (W * 0.1 + ((t * 40) % (W * 0.9))); rexSide(c, x, H * 0.9, H / 5, { mode: o.mode || 'skin', t, walk: 1, jaw: o.jaw });
  c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(0, 0, W, H); };
const boxDraw = (c, W, H) => { c.fillStyle = '#c8a06a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a6a3a'; c.lineWidth = 6; c.strokeRect(10, 10, W - 20, H - 20); letter(c, 'ARCHIVO', W / 2, H / 2 + 4, H * 0.27, '#3a2a1a'); };
const starsBack = (c, W, H) => { const g = c.createRadialGradient(W / 2, H * 0.4, 20, W / 2, H * 0.5, W * 0.7); g.addColorStop(0, '#3a4ab8'); g.addColorStop(1, '#0e1240'); c.fillStyle = g; c.fillRect(0, 0, W, H); stars(c, W, H, 60, 7, '#ffe8a0', 4, 14); };
const marqDraw = (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); letter(c, 'JURASSIC', W / 2, H * 0.22, 150, '#1a1a1a'); letter(c, 'PARK', W / 2, H * 0.53, 150, '#1a1a1a'); letter(c, '¡ESTRENO!  ·  1993', W / 2, H * 0.84, 68, '#c8322a'); };

// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'q') txt('?', '#fff');
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'note') txt('♪', '#fff', 104);
    else if (kind === 'zz') txt('z', '#9ad8ff', 96);
    else if (kind === 'anger') { c.strokeStyle = '#e8322a'; c.lineWidth = 16; for (const [a, b] of [[[30, 50], [54, 54]], [[50, 30], [54, 54]], [[98, 50], [74, 54]], [[78, 30], [74, 54]], [[30, 78], [54, 74]], [[50, 98], [54, 74]], [[98, 78], [74, 74]], [[78, 98], [74, 74]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'bulb') { c.fillStyle = '#ffe04a'; c.beginPath(); c.arc(64, 52, 36, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#b8b8c0'; c.fillRect(46, 84, 36, 24); c.strokeRect(46, 84, 36, 24); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(56, 46, 14, 3.4, 4.6); c.stroke(); }
    else if (kind === 'drop') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(64, 14); c.bezierCurveTo(64, 14, 104, 66, 100, 84); c.arc(64, 84, 36, 0, Math.PI); c.bezierCurveTo(24, 66, 64, 14, 64, 14); c.closePath(); c.fill(); }
    else if (kind === 'ray') { const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); const v = c.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.15, 'rgba(0,0,0,0)'); v.addColorStop(0.85, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = v; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
    else if (kind === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'spark') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 12 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'bubble') { c.strokeStyle = 'rgba(235,250,255,0.95)'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); c.fillStyle = 'rgba(200,240,255,0.25)'; c.fill(); c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.arc(46, 44, 12, 0, 7); c.fill(); }
    else if (kind === 'foam') { c.fillStyle = 'rgba(255,255,255,0.95)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(30 + hash(i, 1) * 68, 30 + hash(i, 2) * 68, 14 + hash(i, 3) * 18, 0, 7); c.fill(); } }
    else if (kind === 'smoke') { c.fillStyle = 'rgba(236,236,242,0.8)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 16, 0, 7); c.fill(); } }
    else if (kind === 'salt') { c.lineWidth = 6; c.strokeStyle = '#5a8ab0'; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(64, 20); c.lineTo(104, 40); c.lineTo(64, 60); c.lineTo(24, 40); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#dceef8'; c.beginPath(); c.moveTo(24, 40); c.lineTo(64, 60); c.lineTo(64, 104); c.lineTo(24, 84); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#b8d8ec'; c.beginPath(); c.moveTo(104, 40); c.lineTo(64, 60); c.lineTo(64, 104); c.lineTo(104, 84); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'bill') { c.fillStyle = '#9ad88a'; c.strokeStyle = '#2a5a2a'; c.lineWidth = 5; c.fillRect(8, 34, 112, 60); c.strokeRect(8, 34, 112, 60); c.beginPath(); c.arc(64, 64, 18, 0, 7); c.stroke(); c.fillStyle = '#2a5a2a'; c.font = '900 30px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 64, 66); }
    else if (kind === 'popcorn') { c.fillStyle = '#fff6d8'; c.strokeStyle = '#c8a050'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(44 + (i % 2) * 40, 44 + Math.floor(i / 2) * 40, 26, 0, 7); c.fill(); c.stroke(); } }
    else if (kind === 'page') { c.fillStyle = '#fbf6e8'; c.strokeStyle = '#2a2a2a'; c.lineWidth = 5; c.fillRect(20, 10, 88, 108); c.strokeRect(20, 10, 88, 108); c.fillStyle = '#c8322a'; c.fillRect(20, 10, 88, 22); c.fillStyle = '#2a2a2a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c.fillRect(28 + j * 20, 42 + i * 18, 12, 10); }
    else if (kind === 'gull') { c.strokeStyle = '#2a2a2a'; c.lineWidth = 8; c.beginPath(); c.moveTo(10, 60); c.quadraticCurveTo(36, 36, 64, 64); c.quadraticCurveTo(92, 36, 118, 60); c.stroke(); }
    else if (kind === 'clock') { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill(); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 28); c.moveTo(64, 64); c.lineTo(90, 70); c.stroke(); }
    else if (kind === 'check') { c.fillStyle = '#3ac85a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(38, 66); c.lineTo(56, 84); c.lineTo(92, 44); c.stroke(); }
    else if (kind === 'cross') { c.fillStyle = '#e8322a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(42, 42); c.lineTo(86, 86); c.moveTo(86, 42); c.lineTo(42, 86); c.stroke(); }
    else if (kind === 'file') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(30, 12); c.lineTo(80, 12); c.lineTo(100, 32); c.lineTo(100, 116); c.lineTo(30, 116); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#7a8ab0'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(42, 50 + i * 16); c.lineTo(88, 50 + i * 16); c.stroke(); } }
    else if (kind === 'folder') { c.fillStyle = '#f4c43a'; c.beginPath(); c.moveTo(14, 30); c.lineTo(52, 30); c.lineTo(60, 40); c.lineTo(114, 40); c.lineTo(114, 104); c.lineTo(14, 104); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffd860'; c.fillRect(18, 52, 92, 48); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(34, 50, 60, 28); }
    else if (kind === 'pixel') { c.fillStyle = '#ffffff'; c.fillRect(20, 20, 88, 88); c.strokeRect(20, 20, 88, 88); }
    else if (kind === 'sand') { c.fillStyle = 'rgba(214,180,120,0.8)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(30 + hash(i, 14) * 68, 30 + hash(i, 15) * 68, 16 + hash(i, 16) * 18, 0, 7); c.fill(); } }
    else if (kind === 'scrap') { c.fillStyle = '#d8322a'; c.beginPath(); c.moveTo(14, 30); c.lineTo(100, 14); c.lineTo(116, 70); c.lineTo(88, 112); c.lineTo(20, 100); c.closePath(); c.fill(); c.strokeStyle = '#ffd43b'; c.lineWidth = 10; c.beginPath(); c.moveTo(30, 96); c.lineTo(96, 26); c.stroke(); c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(50, 50, 8, 0, 7); c.arc(84, 84, 7, 0, 7); c.fill(); }
    else if (kind === 'scrap2') { c.fillStyle = '#2a8a4a'; c.beginPath(); c.moveTo(20, 20); c.lineTo(110, 30); c.lineTo(100, 104); c.lineTo(30, 112); c.lineTo(10, 64); c.closePath(); c.fill(); c.strokeStyle = '#f4ecd8'; c.lineWidth = 8; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(20 + k * 34, 20); c.lineTo(50 + k * 34, 110); c.stroke(); } }
    else if (kind === 'petal') { c.fillStyle = '#ffb8d0'; c.beginPath(); c.ellipse(64, 64, 40, 24, 0.6, 0, 7); c.fill(); c.strokeStyle = '#e888a8'; c.lineWidth = 4; c.stroke(); }
  });
}



// ---------------------------------------------------------------- props (built once, placed per shot)
// a big film camera on a tripod (two reels on top)
function filmCamera() {
  const g = new THREE.Group(), head = new THREE.Group(); head.position.y = 1.35; g.add(head); g.userData.head = head;
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, l = cylM(0.025, 0.02, 1.45, '#3a3a3e', Math.sin(a) * 0.3, 0.68, Math.cos(a) * 0.3, 0.004); l.rotation.set(Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22); g.add(l); }
  head.add(box(0.26, 0.3, 0.5, '#2a2a30', 0, 0.12, 0, 0.008));
  const lens = cylM(0.08, 0.07, 0.22, '#1a1a1e', 0, 0.12, 0.34, 0.006); lens.rotation.x = Math.PI / 2; head.add(lens);
  head.add(box(0.26, 0.22, 0.04, '#1a1a1e', 0, 0.14, 0.47, 0.004));
  const reels = [];
  for (const z of [-0.12, 0.14]) { const r = cylM(0.17, 0.17, 0.06, '#3a3a40', 0, 0.42 + (z > 0 ? 0 : 0.02), z, 0.006); r.rotation.z = Math.PI / 2; head.add(r); reels.push(r); }
  g.userData.reels = reels; return g;
}
function directorChair(t) {
  const g = new THREE.Group(), wd = '#8a5a34';
  for (const s of [-1, 1]) { for (const r of [-1, 1]) { const l = box(0.04, 0.62, 0.04, wd, s * 0.25, 0.3, 0, 0.004); l.rotation.x = r * 0.55; g.add(l); } g.add(box(0.04, 0.5, 0.04, wd, s * 0.25, 0.8, -0.2, 0.004)); g.add(box(0.06, 0.04, 0.42, wd, s * 0.25, 0.68, -0.02, 0.004)); }
  g.add(box(0.5, 0.03, 0.38, '#1a1a1a', 0, 0.52, 0, 0.004));
  g.add(box(0.52, 0.18, 0.03, toonMat('#ffffff', { map: t }), 0, 0.92, -0.2, 0.004));
  return g;
}
function clapper(t) { const g = new THREE.Group(); g.add(box(0.32, 0.24, 0.015, toonMat('#ffffff', { map: t }), 0, 0.12, 0, 0.004)); const stick = new THREE.Group(); stick.position.set(-0.16, 0.25, 0); g.add(stick); stick.add(box(0.32, 0.045, 0.016, '#f4f0e8', 0.16, 0.022, 0, 0.004)); for (let i = 0; i < 4; i++) stick.add(box(0.035, 0.046, 0.017, '#1a1a1a', 0.04 + i * 0.08, 0.022, 0, 0)); g.userData.stick = stick; return g; }
// a cinema projector with two big reels and a lens (userData.reels)
function projector() {
  const g = new THREE.Group(); g.add(cylM(0.12, 0.16, 1.0, '#3a3a44', 0, 0.5, 0, 0.008)); g.add(box(0.5, 0.45, 0.9, '#5a6a7a', 0, 1.2, 0, 0.01));
  const lens = cylM(0.09, 0.08, 0.3, '#1a1a1e', 0, 1.2, 0.58, 0.006); lens.rotation.x = Math.PI / 2; g.add(lens);
  const reels = [];
  for (const [y, z] of [[1.95, -0.25], [0.95, -0.25]]) { const r = new THREE.Group(); r.position.set(0.3, y, z); g.add(r); const d = cylM(0.42, 0.42, 0.05, '#9aa0a8', 0, 0, 0, 0.008); d.rotation.z = Math.PI / 2; r.add(d); for (let k = 0; k < 3; k++) { const sp = box(0.06, 0.7, 0.05, '#5a6068', 0.03, 0, 0, 0); sp.rotation.x = k * Math.PI / 3; r.add(sp); } reels.push(r); }
  g.add(box(0.06, 1.2, 0.06, '#3a3a44', 0.3, 1.45, -0.25, 0.004)); g.userData.reels = reels; return g;
}
function filmCan(lbl = '#d8322a') { const g = new THREE.Group(); g.add(cylM(0.18, 0.18, 0.05, '#b8bcc4', 0, 0, 0, 0.004)); g.add(cylM(0.07, 0.07, 0.052, lbl, 0, 0, 0, 0)); return g; }
// a studio lamp on a stand (userData.face: the glowing front)
function studioLight(col = '#fff0d0') { const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, l = cylM(0.02, 0.02, 0.9, '#2a2a2e', Math.sin(a) * 0.22, 0.42, Math.cos(a) * 0.22, 0.003); l.rotation.set(Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3); g.add(l); }
  g.add(cylM(0.025, 0.025, 1.4, '#2a2a2e', 0, 1.4, 0, 0.003)); const h = new THREE.Group(); h.position.y = 2.15; g.add(h);
  const can = cylM(0.24, 0.2, 0.36, '#3a3a40', 0, 0, 0, 0.006); can.rotation.x = Math.PI / 2; h.add(can); const f = mesh(new THREE.CircleGeometry(0.22, 20), glowMat(col), { cast: false }); f.position.z = 0.19; h.add(f);
  for (const s of [-1, 1]) { const bd = box(0.02, 0.4, 0.2, '#2a2a2e', s * 0.25, 0, 0.26, 0.003); bd.rotation.y = s * 0.5; h.add(bd); }
  g.userData.head = h; g.userData.face = f; return g; }
function trophy() { const g = new THREE.Group(); g.add(box(0.14, 0.06, 0.14, '#3a2a1e', 0, 0.03, 0, 0.003)); g.add(cylM(0.02, 0.03, 0.1, '#e8c040', 0, 0.11, 0, 0.003)); g.add(cylM(0.07, 0.03, 0.12, '#e8c040', 0, 0.22, 0, 0.003)); return g; }
// the toon T-rex (a generic one). Root on the ground between the feet, facing +z; about 3.5 tall and 9.5 long at scale 1.
// Looks (setMode): 'skin' and 'puppet' (flesh), 'wire' (a green wireframe), 'bones' (a white skeleton), 'metal' (the steel
// armature with brass joints). pose(o) moves it: walk, speed, t, pitch, yaw, neck, neckYaw, head, jaw, tailUp, sway, lift.
function rex(o = {}) {
  const th = o.th ?? 0.02, col = o.col || '#5a9a4a', belly = o.belly || '#c8d88a', dark = o.dark || '#3a6a32';
  const g = new THREE.Group(), flesh = [], bones = [], eyes = [], sockets = [];
  const wire = new THREE.MeshBasicMaterial({ color: '#6aff9a', wireframe: true, toneMapped: false });
  const boneM = toonMat('#f4f0e0'), steel = toonMat('#a8b0bc'), brass = toonMat('#d8a83a');
  const sph = (r) => new THREE.SphereGeometry(r, 18, 14);
  const F_ = (geo, c, parent, x, y, z, sc = [1, 1, 1], skull = false) => { const m = outline(mesh(geo, toonMat(c)), th); m.position.set(x, y, z); m.scale.set(...sc); m.userData.mat = m.material; m.userData.skull = skull; parent.add(m); flesh.push(m); return m; };
  const Bn = (parent, a, b, r) => { const A = V(...a), d = V(...b).sub(A), L = d.length(); const m = outline(mesh(new THREE.CylinderGeometry(r, r * 0.8, L, 8), boneM), th * 0.6); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); parent.add(m); bones.push(m);
    const j = outline(mesh(new THREE.SphereGeometry(r * 1.6, 10, 8), boneM), th * 0.6); j.position.copy(A); j.userData.joint = true; parent.add(j); bones.push(j); return m; };
  const hips = new THREE.Group(); hips.position.y = 2.0; g.add(hips);
  const body = new THREE.Group(); hips.add(body);
  F_(sph(1), col, body, 0, 0.15, 0.55, [0.85, 0.95, 1.6]);
  F_(sph(1), belly, body, 0, -0.2, 0.85, [0.68, 0.7, 1.28]);
  for (let i = 0; i < 7; i++) { const z = -0.55 + i * 0.42, y = 0.15 + 0.95 * Math.sqrt(Math.max(0.05, 1 - ((z - 0.55) / 1.6) ** 2)); F_(sph(0.15), dark, body, 0, y - 0.02, z, [0.6, 0.8, 1.3]); }
  // the skeleton of the body: spine, ribs, hips
  Bn(body, [0, 0.72, -0.6], [0, 0.8, 1.9], 0.07);
  for (let i = 0; i < 6; i++) { const z = 0.1 + i * 0.3, R = 0.72 * Math.sqrt(Math.max(0.2, 1 - ((z - 0.55) / 1.7) ** 2)); const rb = outline(mesh(new THREE.TorusGeometry(R, 0.035, 6, 16, Math.PI), boneM), th * 0.5); rb.rotation.set(0, 0, Math.PI); rb.position.set(0, 0.76, z); rb.scale.set(1, 1.25, 1); body.add(rb); bones.push(rb); }
  const pel = outline(mesh(new RoundedBoxGeometry(0.5, 0.5, 0.9, 2, 0.1), boneM), th * 0.6); pel.position.set(0, 0.35, 0.1); body.add(pel); bones.push(pel);
  // neck and head
  const neck = new THREE.Group(); neck.position.set(0, 0.55, 1.85); body.add(neck);
  F_(sph(0.5), col, neck, 0, 0.2, 0.35, [1.0, 1.1, 1.2]);
  Bn(neck, [0, 0.0, -0.3], [0, 0.55, 0.62], 0.07);
  const head = new THREE.Group(); head.position.set(0, 0.55, 0.65); neck.add(head);
  F_(new RoundedBoxGeometry(0.9, 0.62, 1.55, 3, 0.22), col, head, 0, 0.1, 0.55, [1, 1, 1], true);
  for (const s of [-1, 1]) F_(new RoundedBoxGeometry(0.26, 0.12, 0.36, 2, 0.05), dark, head, s * 0.3, 0.42, 0.32, [1, 1, 1], true);
  for (const s of [-1, 1]) { F_(sph(0.05), '#1a1a1a', head, s * 0.18, 0.3, 1.28, [1, 0.6, 1]); }
  for (const s of [-1, 1]) { const e = ball(0.12, '#ffffff', s * 0.42, 0.24, 0.42, th * 0.6); head.add(e); const p = ball(0.065, '#111111', s * 0.5, 0.25, 0.47, 0); head.add(p); eyes.push(e, p); const so = ball(0.13, '#1a1a1a', s * 0.4, 0.24, 0.42, 0); head.add(so); sockets.push(so); }
  const toothD = new THREE.ConeGeometry(0.045, 0.16, 6); toothD.rotateX(Math.PI);
  const toothU = new THREE.ConeGeometry(0.04, 0.14, 6);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) F_(toothD, '#fffaf0', head, s * 0.4, -0.26, 0.32 + i * 0.17, [1, 1, 1], true);
  F_(new RoundedBoxGeometry(0.74, 0.06, 1.2, 2, 0.02), '#7a2a32', head, 0, -0.2, 0.6);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.14, 0.05); head.add(jaw);
  F_(new RoundedBoxGeometry(0.8, 0.26, 1.35, 3, 0.1), col, jaw, 0, -0.12, 0.6, [1, 1, 1], true);
  F_(new RoundedBoxGeometry(0.56, 0.06, 1.05, 2, 0.02), '#c84a5a', jaw, 0, 0.02, 0.55);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) F_(toothU, '#fffaf0', jaw, s * 0.3, 0.06, 0.4 + i * 0.17, [1, 1, 1], true);
  // the little arms
  const arms = [];
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.55, -0.25, 1.62); body.add(a); const up = F_(new THREE.CylinderGeometry(0.09, 0.07, 0.42, 8), col, a, 0, -0.18, 0.06); up.rotation.x = 0.5;
    for (const k of [-1, 1]) { const cl = F_(new THREE.ConeGeometry(0.035, 0.12, 6), '#fffaf0', a, k * 0.04, -0.38, 0.2); cl.rotation.x = 2.2; }
    Bn(a, [0, 0, 0], [0, -0.36, 0.2], 0.03); arms.push(a); }
  // the legs (in the root, so the body can lean without moving them)
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * 0.6, 2.0, 0.25); g.add(hip);
    F_(sph(1), col, hip, s * 0.04, -0.35, 0.1, [0.42, 0.8, 0.62]);
    const knee = new THREE.Group(); knee.position.set(0, -0.95, 0.3); hip.add(knee);
    const sh = F_(new THREE.CylinderGeometry(0.2, 0.15, 0.88, 10), col, knee, 0, -0.38, -0.17); sh.rotation.x = -0.42;
    const ankle = new THREE.Group(); ankle.position.set(0, -0.78, -0.33); knee.add(ankle);
    const mt = F_(new THREE.CylinderGeometry(0.14, 0.12, 0.3, 8), col, ankle, 0, -0.08, 0.04); mt.rotation.x = 0.4;
    for (const k of [-1, 0, 1]) { const toe = F_(new RoundedBoxGeometry(0.14, 0.12, 0.44, 2, 0.05), col, ankle, k * 0.13, -0.18, 0.24 - Math.abs(k) * 0.04); toe.rotation.y = k * 0.25;
      const cl = F_(new THREE.ConeGeometry(0.045, 0.14, 6), '#2a2a22', ankle, k * 0.19, -0.2, 0.48 - Math.abs(k) * 0.05); cl.rotation.x = Math.PI / 2; cl.rotation.z = -k * 0.25; Bn(ankle, [0, -0.18, 0.05], [k * 0.15, -0.22, 0.46], 0.025); }
    Bn(hip, [0, 0, 0], [0, -0.95, 0.3], 0.07); Bn(knee, [0, 0, 0], [0, -0.78, -0.33], 0.06); Bn(ankle, [0, 0, 0], [0, -0.18, 0.05], 0.05);
    legs.push({ hip, knee, ankle });
  }
  // the tail, five segments
  const tail = []; let par = body, pos = [0, 0.2, -0.6];
  const TR = [0.6, 0.46, 0.33, 0.21, 0.11];
  for (let i = 0; i < 5; i++) { const seg = new THREE.Group(); seg.position.set(...pos); par.add(seg); const r1 = i < 4 ? TR[i + 1] : 0.02;
    const geo = new THREE.CylinderGeometry(r1, TR[i], 1.15, 12); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -0.5); F_(geo, col, seg, 0, 0, 0);
    if (i < 4) F_(sph(0.12), dark, seg, 0, TR[i] * 0.9, -0.4, [0.6, 0.8, 1.3]);
    Bn(seg, [0, 0, 0], [0, -0.04, -1.0], 0.06 * (1 - i * 0.15)); tail.push(seg); par = seg; pos = [0, -0.04, -1.0]; }
  g.userData = { body, hips, neck, head, jaw, legs, tail, arms };
  g.userData.setMode = (m) => {
    const skel = m === 'bones' || m === 'metal';
    for (const f of flesh) { f.visible = !skel || f.userData.skull; f.material = m === 'wire' ? wire : m === 'bones' && f.userData.skull ? boneM : m === 'metal' && f.userData.skull ? steel : f.userData.mat; for (const ch of f.children) if (ch.userData.outline) ch.visible = m !== 'wire'; }
    for (const b of bones) { b.visible = skel; b.material = m === 'metal' ? (b.userData.joint ? brass : steel) : boneM; }
    for (const e of eyes) e.visible = !skel && m !== 'wire';
    for (const s of sockets) s.visible = skel;
  };
  g.userData.pose = (p = {}) => {
    const t = p.t || 0, w = p.walk || 0, ph = t * (p.speed || 5), L = p.lift || [0, 0];
    hips.position.y = 2.0 - Math.abs(Math.sin(ph)) * 0.1 * w + Math.sin(t * 2.2) * 0.02 + (p.dy || 0);
    body.rotation.set((p.pitch || 0) + Math.sin(ph * 2) * 0.02 * w, (p.yaw || 0) + Math.sin(ph) * 0.05 * w, (p.roll || 0) + Math.sin(ph) * 0.04 * w);
    neck.rotation.set((p.neck || 0) + Math.sin(ph * 2 + 0.6) * 0.05 * w + Math.sin(t * 2.2 + 0.5) * 0.02, p.neckYaw || 0, 0);
    head.rotation.set(p.head || 0, p.headYaw || 0, p.headRoll || 0); jaw.rotation.x = p.jaw || 0;
    legs.forEach((l, i) => { const q = ph + i * Math.PI; l.hip.rotation.x = Math.sin(q) * 0.5 * w - 0.9 * L[i]; l.knee.rotation.x = Math.max(0, Math.cos(q)) * 0.7 * w + 1.3 * L[i]; l.ankle.rotation.x = -Math.sin(q) * 0.25 * w - 0.4 * L[i]; });
    tail.forEach((s, i) => s.rotation.set((i ? 0.04 : (p.tailUp || 0)) + Math.sin(ph * 2 - i * 0.6) * 0.03 * w, Math.sin(t * (p.tailSp || 1.8) - i * 0.7) * (p.sway ?? 0.08), 0));
    arms.forEach((a, i) => { a.rotation.x = (p.arms || 0) + Math.sin(t * 3 + i) * 0.12; });
  };
  g.userData.setMode(o.mode || 'skin'); g.userData.pose({});
  return g;
}
// a fern: arching fronds from the ground
function fern(seed = 1, s = 1, col = '#4a8a3a') { const g = new THREE.Group(); const n = 7 + Math.floor(hash(seed, 1) * 4);
  for (let i = 0; i < n; i++) { const L = (0.7 + hash(i, seed) * 0.5) * s, geo = new THREE.ConeGeometry(0.16 * s, L, 4, 1); geo.translate(0, L / 2, 0); geo.scale(1, 1, 0.2);
    const f = outline(mesh(geo, toonMat(i % 2 ? col : new THREE.Color(col).offsetHSL(0, 0, -0.06).getStyle())), 0.006); f.rotation.set(0, i / n * Math.PI * 2 + hash(i, seed + 3), 0); f.rotateX(0.7 + hash(i, seed + 4) * 0.5); g.add(f); }
  return g; }
// a computer of the early nineties: a big monitor (userData.screen) on a desk tower, a keyboard
function crt(map, o = {}) { const g = new THREE.Group(), c = o.col || '#d8d4c8';
  g.add(rbox(0.56, 0.48, 0.5, 0.04, c, 0, 0.24, 0, 0.006)); g.add(box(0.36, 0.3, 0.2, c, 0, 0.2, -0.32, 0.006));
  g.add(box(0.48, 0.38, 0.02, '#1a1a1e', 0, 0.25, 0.25, 0));
  const sc = plane(0.44, 0.33, glowMat('#ffffff', { map }), 0, 0.25, 0.262); g.add(sc); g.userData.screen = sc;
  if (o.kb !== false) { g.add(box(0.5, 0.03, 0.18, c, 0, -0.035, 0.42, 0.004)); for (let r = 0; r < 3; r++) g.add(box(0.44, 0.012, 0.035, '#8a8680', 0, -0.012, 0.37 + r * 0.045, 0)); }
  return g; }
// a generic model spaceship hanging from the ceiling
function shipModel() { const g = new THREE.Group(); const b = cylM(0.18, 0.32, 1.8, '#d8d8dc', 0, 0, 0, 0.008); b.rotation.x = Math.PI / 2; g.add(b);
  const n = cylM(0.0, 0.18, 0.5, '#d8d8dc', 0, 0, 1.15, 0.008); n.rotation.x = Math.PI / 2; g.add(n);
  for (const s of [-1, 1]) { const w = box(1.1, 0.05, 0.6, '#c8c8cc', s * 0.6, 0, -0.4, 0.006); w.rotation.z = s * 0.15; g.add(w); g.add(cylM(0.08, 0.08, 0.5, '#9a9aa0', s * 1.1, 0.06, -0.5, 0.004)); g.children.at(-1).rotation.x = Math.PI / 2; }
  for (const s of [-1, 1]) g.add(ball(0.09, glowMat('#ff8a3a'), s * 0.14, 0, -0.95, 0));
  g.add(box(0.05, 0.4, 0.5, '#c8c8cc', 0, 0.2, -0.6, 0.004)); return g; }

// a palm and a fern with outlines to scale (for the miniature jungle on the animation table)
function palmT(seed = 1, s = 1, th = 0.012) {
  const R = (k) => hash(seed, k), g = new THREE.Group(), lean = (R(1) - 0.5) * 0.5, H = (5 + R(2) * 2) * s;
  const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(V(Math.sin(u * 1.2) * lean * H * 0.3, u * H, 0)); }
  const curve = new THREE.CatmullRomCurve3(pts); g.add(outline(mesh(new THREE.TubeGeometry(curve, 16, 0.18 * s, 7), toonMat('#8a6a48')), th));
  const top = curve.getPoint(1);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + R(3 + i), L = (2.2 + R(20 + i) * 0.8) * s; const fg = new THREE.ConeGeometry(0.32 * s, L, 4, 1); fg.translate(0, L / 2, 0); fg.scale(1, 1, 0.18);
    const f = outline(mesh(fg, toonMat(i % 2 ? '#5a8a3a' : '#4a7a32')), th); f.position.copy(top); f.rotation.set(0, a, 0); f.rotateX(1.25 + R(40 + i) * 0.5); g.add(f); }
  return g;
}
export async function build(ctx) {
  const { scene, actor, show } = ctx;
  const O = { studio: V(0, 0, 0), ilm: V(-3000, 0, 0), cg: V(3000, 0, 0), jungle: V(0, 0, 3000), screen: V(-3000, 0, 3000), cinema: V(3000, 0, 3000), oscar: V(0, 0, -3000) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const W3 = (s, x, y, z) => V(...at(s, x, y, z));
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const sky = K.sky(scene, {});
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { o.position.set(cam.position.x + off[0], cam.position.y + off[1], cam.position.z + off[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const TEX = Object.fromEntries(['heart', 'star', 'q', 'excl', 'note', 'zz', 'anger', 'sweat', 'bulb', 'glow', 'spark', 'smoke', 'bill', 'clock', 'check', 'cross', 'conf', 'drop', 'ray', 'sand', 'scrap', 'scrap2', 'petal', 'page'].map((k) => [k, spriteTex(k)]));
  const sun = follow(mesh(new THREE.CircleGeometry(14, 32), new THREE.MeshBasicMaterial({ color: '#fff4d0', fog: false }), { cast: false }), [120, 70, -300], true); scene.add(sun);
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#ffe0a0', transparent: true, opacity: 0.6, depthWrite: false, fog: false })); sunGlow.scale.setScalar(110); follow(sunGlow, [120, 70, -299]); scene.add(sunGlow);
  const moon = follow(mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#f4f0dc', fog: false }), { cast: false }), [-90, 110, -300], true); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#bcd0ff', transparent: true, opacity: 0.45, depthWrite: false, fog: false })); moonGlow.scale.setScalar(70); follow(moonGlow, [-90, 110, -299]); scene.add(moonGlow);
  const starsM = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => { const k = Math.floor(i / 3), a = hash(k, 1) * Math.PI * 2, e = 0.08 + hash(k, 2) * 1.3; return [Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500][i % 3]; }), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 }));
  starsM.frustumCulled = false; starsM.onBeforeRender = (r, sc, cam) => { starsM.position.copy(cam.position); starsM.updateMatrixWorld(); }; scene.add(starsM);
  const skyMode = (mode, cols) => () => { sky.visible = true; sky.setColors(...cols); const day = mode === 'day'; sun.visible = day; sunGlow.visible = day; moon.visible = !day; moonGlow.visible = !day; starsM.visible = !day; };
  const daySky = (a = '#3a7ac9', b = '#a9d0ee', c = '#fff0d0') => skyMode('day', [a, b, c]);
  const nightSky = (a = '#0a1230', b = '#1a2a5a', c = '#3a4a7a') => skyMode('night', [a, b, c]);
  const indoor = () => { sky.visible = false; sun.visible = false; sunGlow.visible = false; moon.visible = false; moonGlow.visible = false; starsM.visible = false; };

  // ---------------------------------------------------------------- effects
  const sprites = Array.from({ length: 160 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.heart, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; return s; };
  const LIGHTS = Array.from({ length: 6 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const monD = dyn(320, 240), didD = dyn(320, 240), screenD = dyn(512, 288), calD = dyn(256, 320), stripD = dyn(1024, 160), twistD = dyn(320, 240);
  const codeT = [0, 1, 2, 3, 4, 5].map((i) => tex(160, 120, codeDraw(i * 7 + 1, i % 3 === 2 ? '#ffb84a' : i % 3 === 1 ? '#7ad8ff' : '#6aff9a')));

  // ================================================================ your workshop, 1991: the animation table with its miniature jungle
  const st = G.studio;
  const TY = 0.905, PUP = V(0, TY, 0.45), DID = V(1.7, 1.02, -1.5), CRTD = V(2.75, 0.79, -1.55), LBOX = V(3.3, 0.93, 1.2);
  const shelfRex = [];
  {
    st.add(flat(12, 12, toonMat('#ffffff', { map: tex(512, 512, woodDraw('#9a6a42', '#6a4428')) }), 0, 0.005, 0));
    const wallM = toonMat('#d8c8a6'), wall2 = toonMat('#c8b894');
    st.add(box(10.6, 4.0, 0.2, wallM, 0, 2.0, -4.6, 0.01)); st.add(box(0.2, 4.0, 10, wall2, -5.2, 2.0, 0, 0.01)); st.add(box(0.2, 4.0, 10, wall2, 5.2, 2.0, 0, 0.01));
    st.add(box(10.6, 0.2, 10, '#b8a888', 0, 4.0, 0, 0));
    // the window in the right wall: palm trees and the hills outside
    const win = plane(1.8, 1.3, glowMat('#ffffff', { map: tex(256, 192, windowView) }), 5.08, 2.0, -2.6); win.rotation.y = -Math.PI / 2; st.add(win);
    for (const [y, h] of [[2.68, 0.08], [1.32, 0.08]]) st.add(box(0.1, h, 1.96, '#f4efe4', 5.06, y, -2.6, 0.004)); for (const z of [-3.56, -1.64, -2.6]) st.add(box(0.1, 1.4, 0.07, '#f4efe4', 5.06, 2.0, z, 0.003));
    // the animation table, the clay ground, rocks, palms and ferns of the miniature jungle
    st.add(box(2.4, 0.08, 1.6, '#5a3a24', 0, 0.86, 0, 0.008)); st.add(box(2.3, 0.7, 1.5, '#3a2a20', 0, 0.45, 0, 0.008));
    st.add(flat(2.3, 1.5, toonMat('#ffffff', { map: tex(256, 160, (c, W, H) => { c.fillStyle = '#7a6a3e'; c.fillRect(0, 0, W, H); for (let i = 0; i < 400; i++) { c.fillStyle = ['#6a8a3a', '#5a7a32', '#8a7a4a', '#4a6a2a'][i % 4]; c.beginPath(); c.arc(hash(i, 1) * W, hash(i, 2) * H, 2 + hash(i, 3) * 5, 0, 7); c.fill(); } }) }), 0, TY, 0));
    const mini = new THREE.Group(); mini.position.y = TY - 0.005; st.add(mini);
    WR.rocks(mini, [[-0.75, -0.3, 0.12, 0.1], [0.7, -0.45, 0.14, 0.12], [0.55, 0.5, 0.07, 0.05], [-0.4, 0.55, 0.06, 0.04], [-0.95, 0.35, 0.09, 0.07]], '#8a7a6a', { th: 0.003 });
    for (const [x, z, s, sd] of [[-0.85, -0.45, 0.065, 1], [-0.5, -0.6, 0.075, 2], [0.85, -0.25, 0.07, 3], [0.6, -0.62, 0.06, 4], [-1.0, 0.1, 0.05, 5], [0.98, 0.25, 0.055, 6]]) { const p = palmT(sd, s, 0.0035); p.position.set(x, 0, z); mini.add(p); }
    for (const [x, z, s, sd] of [[-0.6, 0.2, 0.22, 1], [0.45, 0.25, 0.2, 2], [-0.25, -0.5, 0.18, 3], [0.25, -0.55, 0.2, 4], [0.95, 0.6, 0.16, 5], [-0.95, 0.62, 0.17, 6], [-0.2, 0.62, 0.12, 7]]) { const f = fern(sd, s, '#4a8a3a'); f.position.set(x, 0, z); mini.add(f); }
    // the painted backdrop on two stands
    const bd = plane(2.8, 1.45, glowMat('#f2f2f2', { map: tex(1024, 532, backdropDraw) }), 0, TY + 0.66, -0.86); st.add(bd);
    for (const s of [-1, 1]) st.add(box(0.05, 1.7, 0.05, '#3a3a40', s * 1.42, 0.85 + 0.6, -0.9, 0.004));
    // the pendant lamp over the table
    st.add(cylM(0.01, 0.01, 1.0, '#1a1a1a', 0, 3.5, 0, 0)); st.add(cylM(0.06, 0.34, 0.26, '#3a5a4a', 0, 2.9, 0, 0.006)); st.add(ball(0.08, glowMat('#fff2c8'), 0, 2.78, 0, 0));
    // the workbench: a vice, clay, tools, a pegboard
    const wb = new THREE.Group(); wb.position.set(-3.4, 0, -3.7); st.add(wb);
    wb.add(box(2.6, 0.08, 0.9, '#8a5a34', 0, 0.88, 0, 0.008)); for (const sx of [-1.2, 1.2]) for (const sz of [-0.38, 0.38]) wb.add(box(0.08, 0.86, 0.08, '#6a4428', sx, 0.43, sz, 0.004));
    wb.add(box(0.2, 0.12, 0.14, '#4a5a6a', -0.9, 0.98, 0.25, 0.004)); wb.add(box(0.06, 0.12, 0.2, '#4a5a6a', -0.82, 1.08, 0.25, 0.003));
    for (let i = 0; i < 5; i++) wb.add(ball(0.05 + hash(i, 3) * 0.04, ['#c86a4a', '#7a9a4a', '#d8c08a', '#6a8ac8', '#8a6a4a'][i], 0.4 + i * 0.13, 0.95, -0.2 + hash(i, 4) * 0.2, 0.003));
    wb.add(plane(2.4, 1.1, toonMat('#ffffff', { map: tex(256, 128, (c, W, H) => { c.fillStyle = '#c8a878'; c.fillRect(0, 0, W, H); c.fillStyle = '#8a6a48'; for (let y = 8; y < H; y += 14) for (let x = 8; x < W; x += 14) c.fillRect(x, y, 3, 3); c.strokeStyle = '#3a3a44'; c.lineWidth = 5; for (let i = 0; i < 9; i++) { const x = 20 + i * 26; c.beginPath(); c.moveTo(x, 20); c.lineTo(x + (i % 2) * 6, 70 + hash(i, 2) * 30); c.stroke(); } }) }), 0, 1.75, -0.4));
    // shelves of puppets on the back wall
    const sh = new THREE.Group(); sh.position.set(2.7, 0, -4.3); st.add(sh);
    for (const y of [1.0, 1.6, 2.2]) sh.add(box(2.6, 0.05, 0.4, '#7a5234', 0, y, 0, 0.005)); for (const sx of [-1.3, 1.3]) sh.add(box(0.05, 2.4, 0.4, '#6a4428', sx, 1.2, 0, 0.005));
    [['#c86a4a', '#f0c8a0'], ['#6a8ac8', '#c8d8f0'], ['#5aa84a', '#d0f0b8'], ['#8a6ab8', '#d8c8f0'], ['#c8a03a', '#f0e0a0'], ['#4ab8a8', '#c8f0e8'], ['#d86a8a', '#f8d0dc'], ['#7a7a8a', '#d8d8e0'], ['#e08a3a', '#f8dcb8']].forEach(([c, b], i) => { const row = Math.floor(i / 3), k = i % 3;
      const r = rex({ th: 0.003, col: c, belly: b, dark: new THREE.Color(c).offsetHSL(0, 0, -0.12).getStyle() }); r.scale.setScalar(0.05); r.position.set(row === 2 ? -0.95 + k * 0.6 : -0.85 + k * 0.8 + row * 0.15, 1.03 + row * 0.6, 0.02); r.rotation.y = 0.6 - k * 0.45 + row * 0.2; r.userData.pose({ t: i, neck: -0.2 * (i % 2), jaw: 0.2 * (i % 2) }); sh.add(r); shelfRex.push(r); });
    for (let i = 0; i < 2; i++) { const fc = filmCan(['#d8322a', '#2a6ad8'][i]); fc.position.set(0.72 + i * 0.36, 2.4, 0); fc.rotation.x = Math.PI / 2; sh.add(fc); }
    // storyboards pinned on the left wall, a calendar
    for (let i = 0; i < 4; i++) { const sb = plane(0.62, 0.48, toonMat('#ffffff', { map: tex(256, 200, sketchDraw(i + 3)) }), -5.08, 1.7 + (i % 2) * 0.62, -2.4 + Math.floor(i / 2) * 0.8 + (i % 2) * 0.1); sb.rotation.y = Math.PI / 2; sb.rotation.z = (hash(i, 9) - 0.5) * 0.1; st.add(sb); }
    // the light box (for looking at film), a desk, the computer for the dinosaur controller
    st.add(box(1.8, 0.08, 0.8, '#5a5a64', LBOX.x, 0.86, LBOX.z, 0.006)); st.add(box(1.6, 0.03, 0.6, glowMat('#e8e4d8'), LBOX.x, 0.905, LBOX.z, 0.003)); for (const sx of [-0.8, 0.8]) for (const sz of [-0.32, 0.32]) st.add(box(0.06, 0.84, 0.06, '#3a3a40', LBOX.x + sx, 0.42, LBOX.z + sz, 0.003));
    st.add(box(1.3, 0.06, 0.8, '#6a6a74', CRTD.x, 0.76, CRTD.z, 0.006)); for (const sx of [-0.6, 0.6]) for (const sz of [-0.34, 0.34]) st.add(box(0.06, 0.74, 0.06, '#3a3a40', CRTD.x + sx, 0.37, CRTD.z + sz, 0.003));
    // the controller's stand and its cable to the computer
    st.add(box(0.5, 0.05, 0.5, '#3a3a40', DID.x, 0.025, DID.z, 0.004)); st.add(cylM(0.04, 0.05, DID.y - 0.05, '#5a5a64', DID.x, (DID.y - 0.05) / 2 + 0.05, DID.z, 0.004)); st.add(box(0.36, 0.04, 0.3, '#2a2a30', DID.x, DID.y - 0.02, DID.z, 0.004));
    const cable = new THREE.CatmullRomCurve3([V(DID.x + 0.1, DID.y - 0.05, DID.z - 0.1), V(DID.x + 0.4, 0.4, DID.z - 0.4), V(CRTD.x - 0.4, 0.06, CRTD.z - 0.2), V(CRTD.x, 0.5, CRTD.z - 0.45), V(CRTD.x, 0.85, CRTD.z - 0.35)]);
    st.add(outline(mesh(new THREE.TubeGeometry(cable, 30, 0.014, 6), toonMat('#1a1a1a')), 0.003));
  }
  const calP = plane(0.48, 0.6, toonMat('#ffffff', { map: calD.tex }), -0.95, 2.72, -4.48); st.add(calP);
  const fcam = filmCamera(); fcam.position.set(1.0, 0, 1.7); fcam.rotation.y = yawTo(1.0, 1.7, 0, 0.45); fcam.userData.head.rotation.x = 0.28; st.add(fcam);
  const lamps = [[-1.9, 0.9], [1.45, -0.55]].map(([x, z]) => { const l = studioLight('#fff2d8'); l.position.set(x, 0, z); l.rotation.y = yawTo(x, z, 0, 0); l.userData.head.rotation.x = 0.45; st.add(l); return l; });
  const crtS = crt(didD.tex); crtS.position.copy(CRTD); crtS.rotation.y = -0.25; st.add(crtS);
  const stripP = plane(1.5, 0.234, glowMat('#ffffff', { map: stripD.tex }), LBOX.x, 0.925, LBOX.z); stripP.rotation.x = -Math.PI / 2; stripP.rotation.z = 0.12; st.add(stripP);

  // ================================================================ the computer room at ILM: rows of glowing monitors, model ships, servers
  const il = G.ilm;
  const MON = V(0, 0.79, -0.75);
  const rackLeds = [];
  {
    il.add(flat(14, 12, '#2a3040', 0, 0.005, 0)); const wm = toonMat('#262a38');
    il.add(box(12.4, 4.2, 0.2, wm, 0, 2.1, -4.6, 0.01)); for (const s of [-1, 1]) il.add(box(0.2, 4.2, 10, wm, s * 6.1, 2.1, 0, 0.01)); il.add(box(12.4, 0.2, 10, '#1a1e28', 0, 4.2, 0, 0));
    for (let i = 0; i < 4; i++) il.add(box(1.6, 0.04, 0.3, glowMat('#cfe0ff'), -3 + i * 2, 4.08, -1, 0));
    const desk = (x, z, n, seed) => { il.add(box(n * 0.8 + 0.4, 0.06, 0.9, '#8a8a94', x, 0.73, z, 0.006)); for (const sx of [-1, 1]) il.add(box(0.06, 0.7, 0.8, '#5a5a64', x + sx * (n * 0.4 + 0.1), 0.36, z, 0.004));
      for (let k = 0; k < n; k++) { if ((x === 0 && z === -0.6 && k === 1) || (x === 3.4 && z === -2.4 && k === 0)) continue; const m = crt(codeT[(seed + k) % codeT.length]); m.position.set(x + (k - (n - 1) / 2) * 0.8, 0.79, z - 0.15); il.add(m); } };
    desk(0, -0.6, 3, 0); desk(-3.4, -2.4, 2, 2); desk(3.4, -2.4, 2, 4); desk(-3.6, 1.6, 2, 1); desk(3.6, 1.4, 2, 3);
    // server racks with blinking lights along the back wall
    for (let i = 0; i < 7; i++) { const x = -4.8 + i * 1.6; il.add(box(1.2, 2.2, 0.6, '#1a1c24', x, 1.1, -4.1, 0.008)); for (let k = 0; k < 10; k++) { const l = ball(0.025, glowMat(['#6aff9a', '#ff5a4a', '#ffd43b', '#5ac8ff'][(i + k) % 4]), x - 0.4 + (k % 5) * 0.2, 0.6 + Math.floor(k / 5) * 1.0 + hash(i, k) * 0.4, -3.79, 0); il.add(l); rackLeds.push(l); } }
    // posters: a star field and a planet
    for (const [x, sd] of [[-2.2, 3], [2.2, 9]]) { const p = plane(1.2, 1.7, glowMat('#ffffff', { map: tex(192, 272, (c, W, H) => { c.fillStyle = '#0a0e2a'; c.fillRect(0, 0, W, H); stars(c, W, H, 30, sd, '#ffffff', 1, 3); c.fillStyle = sd > 5 ? '#ff8a3a' : '#6ad8ff'; c.beginPath(); c.arc(W * 0.6, H * 0.45, 40, 0, 7); c.fill(); }) }), x, 2.9, -4.48); il.add(p); }
    // a pizza box and coffee on the main desk
    il.add(box(0.36, 0.04, 0.36, '#f4efe4', 1.05, 0.78, -0.45, 0.004)); il.add(cylM(0.04, 0.035, 0.1, '#f4f0e8', -1.0, 0.81, -0.35, 0.003));
    // office chairs
    for (const x of [-0.42, 0.46]) { il.add(cylM(0.03, 0.03, 0.4, '#2a2a30', x, 0.22, 0.25, 0.003)); il.add(box(0.5, 0.08, 0.48, '#3a3a44', x, 0.46, 0.25, 0.004)); il.add(box(0.48, 0.55, 0.08, '#3a3a44', x, 0.8, 0.5, 0.004)); }
  }
  const monM = crt(monD.tex, { col: '#c8c8d0' }); monM.position.copy(MON); il.add(monM);
  const ship = shipModel(); ship.position.set(1.4, 3.2, -1.8); ship.rotation.set(0.1, 0.6, 0.05); il.add(ship); il.add(cylM(0.006, 0.006, 0.9, '#1a1a1a', 1.4, 3.7, -1.8, 0));
  const crtT = crt(twistD.tex, { col: '#c8c8d0' }); crtT.position.set(3.0, 0.79, -2.55); il.add(crtT);

  // ================================================================ inside the computer: a black void and a green grid
  const cgG = G.cg;
  { const grid = new THREE.GridHelper(400, 160, '#3aff8a', '#0e5a2e'); grid.material.transparent = true; grid.material.opacity = 0.75; grid.material.toneMapped = false; cgG.add(grid);
    const g2 = new THREE.GridHelper(400, 32, '#5affa0', '#5affa0'); g2.position.y = 0.002; g2.material.toneMapped = false; cgG.add(g2); }

  // ================================================================ the jungle: a clearing among palms (and, for the last scene, the film crew)
  const jg = G.jungle;
  const jcrew = new THREE.Group(); jg.add(jcrew);
  {
    K.ground(jg, { size: 500, base: '#4a7a32', specks: ['#3e6a2a', '#5a8a3a', '#6a9a42', '#36602a'], n: 2600, repeat: 70, seed: 4 });
    jg.add(flat(14, 10, toonMat('#ffffff', { map: tex(256, 192, (c, W, H) => { c.fillStyle = '#8a7a4a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { c.fillStyle = ['#7a6a3e', '#9a8a5a', '#6a8a3a'][i % 3]; c.beginPath(); c.arc(hash(i, 5) * W, hash(i, 6) * H, 2 + hash(i, 7) * 6, 0, 7); c.fill(); } }) }), 0, 0.012, 0));
    WR.mountains(jg, { seed: 6, n: 16, dist: 160, arc: Math.PI * 2, center: 0, h: [30, 60], colors: ['#3a6a4a', '#4a7a52', '#2e5a40'] });
    for (let i = 0; i < 46; i++) { const a = hash(i, 11) * Math.PI * 2, r = 9 + hash(i, 12) * 34, p = palmT(i + 3, 1.0 + hash(i, 13) * 0.5, 0.012); p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 2); jg.add(p); }
    const bm = toonMat('#ffffff', { vertexColors: true });
    for (let i = 0; i < 40; i++) { const a = hash(i, 21) * Math.PI * 2, r = 6.5 + hash(i, 22) * 20, b = outline(mesh(K.bushGeo(i + 2, 0.9, ['#2e5a26', '#3a6a2e', '#4a7a32'][i % 3]), bm), 0.01); b.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 1); b.scale.setScalar(0.9 + hash(i, 23) * 0.9); jg.add(b); }
    for (let i = 0; i < 40; i++) { const a = hash(i, 31) * Math.PI * 2, r = 5.5 + hash(i, 32) * 14, f = fern(i + 5, 1.1 + hash(i, 33) * 0.6, i % 2 ? '#4a8a3a' : '#5a9a42'); f.position.set(Math.cos(a) * r, 0, Math.sin(a) * r - 1); jg.add(f); }
    for (const [x, z, s, sd] of [[-2.7, 5.0, 1.3, 71], [-4.0, 5.3, 1.5, 72], [-3.1, 4.2, 1.0, 73]]) { const f = fern(sd, s, '#3a7a32'); f.position.set(x, 0, z); jg.add(f); }
    WR.rocks(jg, [[-5.5, -3.5, 1.2, 1.0], [6.2, -4.5, 1.5, 1.2], [-7, 3.5, 1.0], [7.5, 2.5, 0.9]], '#7a7468');
    // the film crew: a camera on a dolly and its track, lamps with reflectors, a boom, the director's chair, a monitor
    for (const s of [-1, 1]) jcrew.add(box(0.06, 0.05, 6, '#8a8a94', 0.7 + s * 0.3, 0.03, 5.6, 0.003)); for (let k = 0; k < 10; k++) jcrew.add(box(0.8, 0.04, 0.1, '#6a4a2a', 0.7, 0.02, 2.9 + k * 0.6, 0.003));
    jcrew.add(box(0.7, 0.3, 0.9, '#3a3a42', 0.7, 0.25, 4.6, 0.006));
  }
  const jcam = filmCamera(); jcam.position.set(0.7, 0.35, 4.6); jcam.rotation.y = Math.PI + 0.12; jcrew.add(jcam);
  const jlamps = [[-3.2, 3.4], [3.6, 2.8]].map(([x, z]) => { const l = studioLight('#fff6e0'); l.position.set(x, 0, z); l.rotation.y = yawTo(x, z, 0, 0); l.userData.head.rotation.x = 0.3; jcrew.add(l); return l; });
  const refl = new THREE.Group(); refl.position.set(-2.4, 0, -1.6); refl.rotation.y = 0.9; jcrew.add(refl); refl.add(box(1.2, 1.2, 0.03, '#f4f0e0', 0, 1.3, 0, 0.004)); refl.add(box(0.04, 1.4, 0.04, '#2a2a30', 0, 0.7, -0.05, 0.003));
  const jchair = directorChair(tex(256, 96, chairDraw('DIRECTOR'))); jchair.position.set(2.7, 0, 5.4); jchair.rotation.y = yawTo(2.7, 5.4, 0, 0); jcrew.add(jchair);
  const boom = new THREE.Group(); jcrew.add(boom); { const pole = cylM(0.02, 0.02, 3.2, '#3a3a40', 0, 0, 0, 0.003); pole.rotation.z = Math.PI / 2; boom.add(pole); const mic = cylM(0.07, 0.07, 0.36, '#5a5a64', 1.6, -0.05, 0, 0.004); mic.rotation.z = Math.PI / 2; boom.add(mic); }
  boom.position.set(1.6, 2.7, 1.0); boom.rotation.set(0, 0.9, -0.1);

  // ================================================================ the screening room
  const sc = G.screen;
  {
    sc.add(flat(9, 11, '#6a1a22', 0, 0.005, 0)); const fab = toonMat('#3a2a30');
    sc.add(box(9, 4.4, 0.2, fab, 0, 2.2, -5.3, 0.01)); sc.add(box(9, 4.4, 0.2, fab, 0, 2.2, 4.4, 0.01)); for (const s of [-1, 1]) sc.add(box(0.2, 4.4, 10, fab, s * 3.6, 2.2, 0, 0.01));
    sc.add(box(5.2, 3.0, 0.08, '#111114', 0, 2.1, -5.15, 0.006));
    for (const s of [-1, 1]) { const cu = box(0.6, 3.6, 0.3, '#8a1a22', s * 2.9, 2.0, -5.0, 0.008); sc.add(cu); }
    sc.add(plane(0.6, 0.4, glowMat('#fff4d0'), 0, 2.9, 4.29)); sc.children.at(-1).rotation.y = Math.PI;
    for (const s of [-1, 1]) for (const z of [-2.5, 1.5]) sc.add(ball(0.1, glowMat('#ffb870'), s * 3.48, 2.6, z, 0));
    // three rows of five seats, each row a step higher
    for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { const x = -2.0 + k * 1.0, z = 0.4 + r * 1.3, y = r * 0.25; if (r) sc.add(box(4.8, y, 1.3, '#5a141c', 0, y / 2, z, 0)); const st = new THREE.Group(); st.position.set(x, y, z); sc.add(st);
      st.add(box(0.7, 0.14, 0.6, '#a82a32', 0, 0.45, 0, 0.005)); st.add(box(0.7, 0.75, 0.12, '#a82a32', 0, 0.85, 0.32, 0.005)); for (const s of [-1, 1]) st.add(box(0.06, 0.55, 0.6, '#3a1a1e', s * 0.38, 0.4, 0, 0.004)); }
  }
  const screenM = plane(4.9, 2.76, glowMat('#ffffff', { map: screenD.tex }), 0, 2.1, -5.1); sc.add(screenM);
  const scBeamGeo = new THREE.ConeGeometry(1.0, 9.4, 24, 1, true); scBeamGeo.translate(0, -4.7, 0); scBeamGeo.rotateX(-Math.PI / 2);
  const scBeam = mesh(scBeamGeo, new THREE.MeshBasicMaterial({ color: '#fff4d0', transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), { cast: false });
  scBeam.position.set(0, 2.9, 4.25); scBeam.lookAt(...at('screen', 0, 2.1, -5.1)); scBeam.rotateY(Math.PI); sc.add(scBeam);

  // ================================================================ the cinema, summer 1993, at night: the marquee, the queue
  const cn = G.cinema;
  const bulbs = [];
  {
    cn.add(flat(140, 12, '#2a2a32', 0, 0.005, 6)); cn.add(flat(140, 4, '#6a6670', 0, 0.02, -0.5)); cn.add(box(140, 0.18, 0.3, '#8a8690', 0, 0.09, 1.5, 0.004));
    const fac = new THREE.Group(); fac.position.set(0, 0, -2.6); cn.add(fac);
    fac.add(box(15, 10, 1, '#3a2a5a', 0, 5, -0.5, 0.02)); fac.add(box(15.2, 0.4, 1.2, '#ff4a9a', 0, 10.1, -0.5, 0)); fac.children.at(-1).material = glowMat('#ff4a9a');
    fac.add(box(4, 2.6, 0.1, '#1a1018', 0, 1.3, 0.02, 0.008)); for (const sx of [-1, 1]) fac.add(plane(1.6, 2.4, glowMat('#ffe0a0'), sx * 3.2, 1.6, 0.04));
    for (const [sx, sd2] of [[-1, 13], [1, 14]]) { fac.add(box(1.3, 1.9, 0.06, '#1a1a1a', sx * 5.6, 1.8, 0.05, 0.006)); fac.add(plane(1.15, 1.75, glowMat('#ffffff', { map: tex(128, 192, posterDraw(sd2, '#2a0a3a', '#0a3a5a')) }), sx * 5.6, 1.8, 0.09)); }
    const marq = new THREE.Group(); marq.position.set(0, 4.65, 0.9); fac.add(marq);
    marq.add(box(6.0, 3.0, 1.6, '#1a1a24', 0, 0, 0, 0.02)); marq.add(plane(5.6, 2.6, glowMat('#ffffff', { map: tex(1024, 476, marqDraw) }), 0, 0, 0.81));
    for (let i = 0; i < 40; i++) { const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), glowMat('#ffe08a'), { cast: false }); const k = i % 20, top = i < 20; b.position.set(i < 32 ? -2.85 + (i % 16) * 0.38 : (i < 36 ? -2.95 : 2.95), i < 32 ? (i < 16 ? 1.42 : -1.42) : -0.9 + (i % 4) * 0.6, 0.86); marq.add(b); bulbs.push(b); }
    const vs = new THREE.Group(); vs.position.set(0, 8.1, 0.6); fac.add(vs); vs.add(box(1.3, 3.6, 0.4, '#1a1a24', 0, 0, 0, 0.012));
    vs.add(plane(1.1, 3.3, glowMat('#ffffff', { map: tex(96, 320, (c, W, H) => { c.fillStyle = '#1a1a24'; c.fillRect(0, 0, W, H); 'CINE'.split('').forEach((ch, i) => letter(c, ch, W / 2, 44 + i * 76, 70, '#5af0ff')); }) }), 0, 0, 0.21));
    const tb = F.ticketBooth('$5'); tb.position.set(-4.6, 0, -1.3); cn.add(tb);
    for (let i = 0; i < 6; i++) { const h = 7 + hash(i, 1) * 6, left = i < 3, x = left ? -12.5 - i * 8.5 : 12.5 + (i - 3) * 8.5; cn.add(box(8, h, 8, ['#4a4a5a', '#5a4a4a', '#3a4a5a'][i % 3], x, h / 2, -7, 0.02));
      for (let k = 0; k < 8; k++) cn.add(plane(0.9, 1.1, hash(i * 9 + k, 3) > 0.45 ? glowMat('#ffd890') : toonMat('#1a2030'), x - 2.7 + (k % 4) * 1.8, 3 + Math.floor(k / 4) * 2.6, -2.95)); }
    for (const x of [-9, 9.8, 22]) { cn.add(cylM(0.08, 0.1, 4.4, '#2a2a30', x, 2.2, 1.2, 0.006)); cn.add(cylM(0.22, 0.12, 0.3, '#2a2a30', x, 4.5, 1.2, 0.006)); cn.add(ball(0.14, glowMat('#ffe8b0'), x, 4.3, 1.2, 0)); }
    const c1 = B.pickup({ paint: '#c83a3a', roof: '#e8e0d0' }).group; c1.position.set(-8, 0, 7.2); c1.rotation.y = Math.PI / 2; cn.add(c1);
    const c2 = B.pickup({ paint: '#3a3a3a', roof: '#c8c8c8' }).group; c2.position.set(19, 0, 7.2); c2.rotation.y = -Math.PI / 2; cn.add(c2);
  }
  const beams = [-1, 1].map((s) => { const geo = new THREE.ConeGeometry(2.2, 60, 20, 1, true); geo.translate(0, -30, 0); const b = mesh(geo, new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), { cast: false }); b.position.set(s * 6.5, 10.4, -3.4); cn.add(b); return b; });
  const QUEUE = Array.from({ length: 14 }, (_, i) => [-3.3 + i * 0.95, 0.9 + (i % 2) * 0.15]);


  // ================================================================ the gala, 1994: a stage, red curtains, a starry backdrop, the audience below
  const os = G.oscar;
  const SY = 0.8;
  {
    os.add(flat(30, 30, '#2a1418', 0, 0.005, 4)); os.add(box(14, SY, 6, '#4a2a1e', 0, SY / 2, -1.2, 0.01)); os.add(box(14.1, 0.08, 0.1, '#e8c040', 0, SY, 1.8, 0.004));
    os.add(box(3.2, 0.2, 0.6, '#5a3426', 0, 0.1, 2.1, 0.006)); os.add(box(3.2, 0.2, 0.6, '#5a3426', 0, 0.3, 1.9, 0)); os.add(box(3.2, 0.2, 0.6, '#5a3426', 0, 0.5, 1.7, 0));
    os.add(plane(14, 7.5, glowMat('#ffffff', { map: tex(1024, 560, starsBack) }), 0, SY + 3.6, -4.1));
    const red = toonMat('#b81e2a'), red2 = toonMat('#981822');
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const x = s * (4.2 + k * 0.36); const c = cylM(0.22, 0.22, 7.6, k % 2 ? red : red2, x, SY + 3.8, -3.6 + k * 0.05, 0.006); os.add(c); }
    os.add(box(16, 1.0, 0.5, '#981822', 0, SY + 7.4, -3.3, 0.008)); for (let k = 0; k < 20; k++) os.add(ball(0.12, '#e8c040', -7.5 + k * 0.79, SY + 6.85, -3.0, 0.003));
    for (const s of [-1, 1]) os.add(box(0.6, 8.6, 0.6, '#d8a830', s * 7.6, 4.3, 1.4, 0.01)); os.add(box(15.8, 0.8, 0.6, '#d8a830', 0, 8.6, 1.4, 0.01));
    // two giant gold stars and the steps of light on the backdrop
    for (const s of [-1, 1]) { const g = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + Math.PI / 2, r = k % 2 ? 0.45 : 1.1; k ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      const m = outline(mesh(new THREE.ExtrudeGeometry(g, { depth: 0.15, bevelEnabled: false }), toonMat('#f0c030')), 0.01); m.position.set(s * 2.8, SY + 4.6, -3.9); os.add(m); }
    // the lectern and its microphone
    const lec = new THREE.Group(); lec.position.set(1.5, SY, 0.4); lec.rotation.y = -0.4; os.add(lec); lec.add(box(0.7, 1.1, 0.5, '#3a2418', 0, 0.55, 0, 0.008)); lec.add(box(0.6, 0.06, 0.06, '#e8c040', 0, 0.8, 0.26, 0)); const ms = cylM(0.012, 0.012, 0.4, '#2a2a2e', 0, 1.3, 0.1, 0.003); ms.rotation.x = -0.4; lec.add(ms); lec.add(ball(0.04, '#1a1a1a', 0, 1.5, 0.18, 0.003));
    // the seats of the audience
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const s = new THREE.Group(); s.position.set(-4 + k * 1.0, 0, 4.2 + r * 1.3); os.add(s); s.add(box(0.7, 0.12, 0.6, '#8a1a22', 0, 0.45, 0, 0.004)); s.add(box(0.7, 0.75, 0.12, '#8a1a22', 0, 0.85, 0.3, 0.004)); }
  }
  const spotGeo = new THREE.ConeGeometry(1.3, 12, 24, 1, true); spotGeo.translate(0, -6, 0);
  const spot = mesh(spotGeo, new THREE.MeshBasicMaterial({ color: '#fff4d8', transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), { cast: false });
  spot.position.set(-2, 11, 8); spot.lookAt(...at('oscar', 0, SY, 0.2)); spot.rotateX(-Math.PI / 2); os.add(spot);

  // ---------------------------------------------------------------- the cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); return c; };
  const tip = mk(PAL.tip, 3), tipT = mk(PAL.tipTux, 3), steven = mk(PAL.steven, 9), will = mk(PAL.will, 11), dippe = mk(PAL.dippe, 13);
  const actA = mk(PAL.actA, 15), actB = mk(PAL.actB, 17);
  const crew = CREW.map((p, i) => mk(p, 41 + i * 2)), pub = PUB.map((p, i) => mk(p, 61 + i * 2));
  const people = [tip, tipT, steven, will, dippe, actA, actB, ...crew, ...pub];
  for (const p of people) { p.root.userData.s0 = p.root.scale.x; p.headMesh.userData.c0 = p.headMesh.material.color.clone(); }

  // ---------------------------------------------------------------- props
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const rexP = prop(rex({ th: 0.003, col: '#7a8a4a', belly: '#d8c88a', dark: '#5a6a34', mode: 'puppet' }), 0.07);
  const rexA = prop(rex({ th: 0.003, mode: 'metal' }), 0.07);
  const sensors = []; rexA.userData.legs.forEach((l) => { for (const j of [l.hip, l.knee]) { const b = box(0.35, 0.3, 0.35, '#2a2a30', 0, 0, 0, 0.002); const led = ball(0.06, glowMat('#ff4a3a'), 0, 0.12, 0.17, 0); b.add(led); b.userData.led = led; j.add(b); sensors.push(b); } });
  const rexC = prop(rex({ th: 0.02 }), 1);
  const trophyP = prop(trophy(), 1.6);
  const sketchP = prop(plane(0.5, 0.38, toonMat('#ffffff', { map: tex(256, 196, sketchDraw(1)), side: THREE.DoubleSide })));
  const clapJ = prop(clapper(tex(256, 192, clapDraw('ESCENA 21', 'TOMA 1'))));
  const boxP = prop((() => { const g = new THREE.Group(); const geo = new THREE.BoxGeometry(0.6, 0.42, 0.45); geo.groups = geo.groups.filter((q, i) => i !== 2); const m = mesh(geo, [0, 1, 2, 3, 4, 5].map((i) => toonMat('#ffffff', { map: i === 4 ? tex(256, 180, boxDraw) : null, color: i === 4 ? '#ffffff' : '#c8a06a', side: THREE.DoubleSide }))); m.position.y = 0.21; g.add(outline(m, 0.004));
    const flaps = [-1, 1].map((s) => { const f = new THREE.Group(); f.position.set(s * 0.3, 0.42, 0); g.add(f); f.add(box(0.3, 0.01, 0.45, '#b8905a', -s * 0.15, 0, 0, 0.003)); return f; }); g.userData.flaps = flaps; return g; })());
  const loupe = prop((() => { const g = new THREE.Group(); const r = outline(mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 20), toonMat('#2a2a30')), 0.003); g.add(r); g.add(mesh(new THREE.CircleGeometry(0.06, 20), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.35 }), { cast: false })); const h = cylM(0.012, 0.012, 0.14, '#3a2a1a', 0, -0.13, 0, 0.003); g.add(h); return g; })());
  const wrench = prop((() => { const g = new THREE.Group(); g.add(box(0.025, 0.2, 0.01, '#a8b0bc', 0, 0, 0, 0.002)); const hd = outline(mesh(new THREE.TorusGeometry(0.025, 0.01, 6, 12, Math.PI * 1.5), toonMat('#a8b0bc')), 0.002); hd.position.y = 0.11; g.add(hd); return g; })());
  const cups = [0, 1].map(() => prop((() => { const g = new THREE.Group(); g.add(cylM(0.045, 0.04, 0.11, '#f4f0e8', 0, 0.055, 0, 0.003)); g.add(cylM(0.04, 0.04, 0.004, '#5a3a20', 0, 0.108, 0, 0)); return g; })()));
  const popP = prop((() => { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.22, 16, 1, true), toonMat('#ffffff', { map: tex(64, 32, (c, W, H) => { for (let x = 0; x < W; x += 16) { c.fillStyle = (x / 16) % 2 ? '#ffffff' : '#d8322a'; c.fillRect(x, 0, 16, H); } }), side: THREE.DoubleSide })); b.position.y = 0.11; g.add(outline(b, 0.004)); for (let i = 0; i < 8; i++) g.add(ball(0.035, '#fff6d8', Math.cos(i) * 0.06, 0.23 + (i % 3) * 0.02, Math.sin(i) * 0.06, 0.002)); return g; })());
  const soldP = prop(box(1.1, 0.4, 0.04, toonMat('#ffffff', { map: tex(256, 96, signDraw(['¡AGOTADO!'], '#d8322a', '#ffffff')) }), 0, 0, 0, 0.004));

  // ---------------------------------------------------------------- lighting rigs per set
  const IND = { shadows: false };
  const sets = {
    studio: { group: st, env: { fog: ['#3a2c24', 14, 40], bg: '#3a2c24', hemi: ['#fff0dc', '#5a4030', 1.0], sun: ['#fff0d0', 1.5, [2, 8, 5]], fill: ['#ffd8b0', 0.6, [-5, 3, 6]], rim: ['#ffe0a8', 0.8, [-2, 5, -8]], exposure: 1.07, sat: 1.14, warm: 1.08, vig: 0.4, bloom: 0.7, ...IND }, apply: indoor },
    studioDim: { group: st, env: { fog: ['#141a2a', 10, 30], bg: '#141a2a', hemi: ['#8a9ac8', '#1a1a24', 0.6], sun: ['#ffe0b0', 0.8, [0, 8, 2]], fill: ['#7a8ac8', 0.4, [-5, 3, 6]], rim: ['#9ab0ff', 0.8, [3, 5, -8]], exposure: 1.12, sat: 0.95, warm: 0.95, vig: 0.55, bloom: 0.8, ...IND }, apply: indoor },
    ilm: { group: il, env: { fog: ['#0c1020', 12, 38], bg: '#0c1020', hemi: ['#a8b4e8', '#1e2230', 1.2], sun: ['#e0ecff', 1.2, [1, 8, 4]], fill: ['#6aff9a', 0.35, [0, 2, -6]], rim: ['#7ad8ff', 0.8, [-3, 5, -8]], exposure: 1.2, sat: 1.1, warm: 0.96, vig: 0.45, bloom: 1.0, ...IND }, apply: indoor },
    cg: { group: cgG, env: { fog: ['#020806', 20, 120], bg: '#020806', hemi: ['#9affc8', '#0a1a10', 0.9], sun: ['#d8ffe8', 1.3, [4, 10, 6]], fill: ['#5aff9a', 0.6, [-6, 3, 6]], rim: ['#9affd8', 1.2, [0, 6, -10]], exposure: 1.08, sat: 1.1, warm: 0.96, vig: 0.5, bloom: 1.1, ...IND }, apply: indoor },
    jungle: { group: jg, env: { fog: ['#c8dcc0', 30, 170], hemi: ['#f4fff0', '#3a5a2a', 1.05], sun: ['#fff4d8', 2.1, [7, 13, 8]], fill: ['#d8f0c8', 0.6, [-6, 4, 10]], rim: ['#ffffff', 0.7, [-4, 6, -12]], exposure: 1.05, sat: 1.16, warm: 1.02, vig: 0.32, bloom: 0.55 }, apply: daySky('#4a9ad8', '#cfe8e0', '#f0f4d8') },
    screen: { group: sc, env: { fog: ['#120c10', 10, 30], bg: '#120c10', hemi: ['#8a7a9a', '#1a1014', 0.55], sun: ['#fff0d0', 0.6, [0, 6, 8]], fill: ['#cfe0ff', 0.7, [0, 2, -8]], rim: ['#ffd8a0', 0.6, [2, 5, 8]], exposure: 1.14, sat: 1.08, warm: 1.0, vig: 0.55, bloom: 0.9, ...IND }, apply: indoor },
    cinema: { group: cn, env: { fog: ['#14102a', 26, 140], hemi: ['#9a8ad8', '#2a1a2a', 0.8], sun: ['#ffd8a0', 1.2, [-4, 8, 8]], fill: ['#ff9ad8', 0.5, [6, 3, 6]], rim: ['#9ae8ff', 0.8, [2, 6, -10]], exposure: 1.1, sat: 1.14, warm: 1.0, vig: 0.38, bloom: 1.1 }, apply: nightSky('#0a0820', '#1e1a4a', '#3a2a5a') },
    oscar: { group: os, env: { fog: ['#140a14', 16, 60], bg: '#140a14', hemi: ['#d8c8f0', '#2a1418', 0.75], sun: ['#fff0d0', 1.6, [-2, 10, 8]], fill: ['#ff9ab0', 0.5, [6, 3, 6]], rim: ['#ffd890', 1.0, [0, 6, -8]], exposure: 1.1, sat: 1.16, warm: 1.04, vig: 0.45, bloom: 1.1, ...IND }, apply: indoor },
  };
  // ---------------------------------------------------------------- helpers: people and props
  function guy(c, t, set, x, z, o = {}) {
    show(c.root);
    c.root.position.set(O[set].x + x, (o.y || 0) + O[set].y, O[set].z + z);
    c.root.rotation.set(0, o.face ? yawTo(x, z, o.face[0], o.face[1]) : (o.yaw || 0), 0);
    c.root.scale.setScalar(o.size || c.root.userData.s0 || 1);
    const ps = o.pose || 'idle';
    c.applyPose(o.from || ps, ps, o.k ?? 1, t, { talk: o.talk || 0, walk: o.walk || 0, run: o.run || 0, flail: o.flail || 0 });
    if (ps === 'wave') c.arms[0].el.rotation.z = Math.sin(t * 11) * 0.45;
    if (o.headPitch) c.head.rotation.x += o.headPitch;
    if (o.headYaw) c.head.rotation.y += o.headYaw;
    if (o.headRoll) c.head.rotation.z += o.headRoll;
    if (o.lean) c.torso.rotation.x += o.lean;
    if (o.sit) sitDown(c, o.sit, o.flat);
    const blink = o.expr === 'happy' ? 0 : (o.blink ?? blinkAt(t + c.seed * 1.7));
    const look = o.look || [0, 0], mouth = o.expr === 'shock' ? Math.min(0.12, o.mouth || 0) : (o.mouth || 0);
    const key = `${o.expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
    if (c._fk !== key) { c.drawFace({ expr: o.expr || 'neutral', mouth, blink, look }); c._fk = key; }
    return c;
  }
  function sitDown(c, k, flatLegs = false) { c.root.position.y -= 0.14 * k; for (const L of c.legs) { L.pivot.rotation.x = -(flatLegs ? 1.45 : 1.5) * k; L.knee.rotation.x = (flatLegs ? 0.12 : 1.5) * k; } }
  const _q = new THREE.Quaternion();
  function reach(c, side, target) {
    const a = c.arms.find((x) => x.side === side);
    c.root.updateMatrixWorld(true);
    const S = a.sh.getWorldPosition(new THREE.Vector3());
    const d = target.clone().sub(S);
    c.torso.getWorldQuaternion(_q); d.applyQuaternion(_q.invert());
    const sc = c.root.scale.x, D = Math.min(0.63, d.length() / sc); d.normalize();
    const rz = Math.asin(THREE.MathUtils.clamp(d.x, -1, 1)), cz = Math.cos(rz);
    let rx = Math.atan2(-d.z / cz, -d.y / cz);
    const cosB = THREE.MathUtils.clamp((0.09 + 0.1089 - D * D) / (2 * 0.3 * 0.33), -1, 1), bend = Math.PI - Math.acos(cosB);
    rx += Math.asin(THREE.MathUtils.clamp(0.33 * Math.sin(bend) / Math.max(D, 0.05), -1, 1));
    a.sh.rotation.set(rx, 0, rz); a.el.rotation.set(-bend, 0, 0);
  }
  const fwd = (o) => V(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y));
  const rightOf = (o) => { const f = fwd(o); return V(-f.z, 0, f.x); };
  const headW = (c) => { c.root.updateMatrixWorld(true); return c.head.getWorldPosition(V(0, 0, 0)); };
  const handOf = (c, side) => { c.root.updateMatrixWorld(true); return c.arms.find((a) => a.side === side).grip.getWorldPosition(V(0, 0, 0)); };
  const place = (p, pos, yaw = 0, o = {}) => { p.visible = true; p.position.copy(pos); p.rotation.set(o.rx || 0, yaw + (o.ry || 0), o.rz || 0); p.scale.setScalar((o.s ?? 1) * (p.userData.s0 || 1)); return p; };
  // hold a prop in one hand (side -1: the right hand), in front of the chest
  function holdIn(c, p, side = -1, o = {}) { const H = headW(c), f = fwd(c.root), r = rightOf(c.root).multiplyScalar(side < 0 ? 1 : -1), sc = c.root.scale.x;
    const q = H.clone().addScaledVector(f, (o.f ?? 0.42) * sc).addScaledVector(r, (o.r ?? 0.3) * sc).add(V(0, (o.dy ?? -0.62) * sc, 0)); place(p, q, c.root.rotation.y + (o.yaw || 0), { rx: o.rx || 0, rz: o.rz || 0, s: o.s ?? 1 }); reach(c, side, q); return q; }
  // hold something in both hands, in front
  function holdBoth(c, p, o = {}) { const H = headW(c), f = fwd(c.root), r = rightOf(c.root), sc = c.root.scale.x;
    const q = H.clone().addScaledVector(f, (o.f ?? 0.45) * sc).add(V(0, (o.dy ?? -0.6) * sc, 0)); place(p, q, c.root.rotation.y + (o.yaw || 0), { rx: o.rx || 0, rz: o.rz || 0, s: o.s ?? 1 });
    const w = (o.w ?? 0.22) * (o.s ?? 1), gy = o.gy ?? 0; reach(c, -1, q.clone().addScaledVector(r, w).add(V(0, gy, 0))); reach(c, 1, q.clone().addScaledVector(r, -w).add(V(0, gy, 0))); return q; }
  function holdPhone(c, hs, side = -1) { const H = headW(c), f = fwd(c.root), r = rightOf(c.root).multiplyScalar(side < 0 ? 1 : -1), sc = c.root.scale.x;
    const p = H.clone().addScaledVector(r, 0.43 * sc).addScaledVector(f, 0.05 * sc).add(V(0, -0.1 * sc, 0)); place(hs, p, c.root.rotation.y + (side < 0 ? 0 : Math.PI), { rz: 0.25 * (side < 0 ? -1 : 1), s: sc }); reach(c, side, p.clone().addScaledVector(r, 0.04 * sc)); return p; }
  // seat heights: o.y so that the hips rest on a seat whose top is at `top`
  const seatY = (c, top, o = {}) => top - 0.6 * (o.size || c.root.userData.s0 || 1) + 0.14;
  // sitting on the floor (or the sand), legs out in front
  function floorSit(c, t, set, x, z, o = {}) { return guy(c, t, set, x, z, { ...o, y: seatY(c, o.floor || 0) + (o.dy || 0), sit: 1, flat: true }); }
  // a pop of sprites from P (paper scraps, stars, bills...)
  function burst(kind, P, t, t0, n = 10, o = {}) { const a0 = t - t0; if (a0 < 0) return; const life = o.life || 1.1;
    for (let i = 0; i < n; i++) { const a = a0 - (o.stagger || 0) * i; if (a < 0 || a > life) continue; const sp = o.speed || 1.6, k = hash(i, 21) * Math.PI * 2;
      const v = V(Math.cos(k) * (0.4 + hash(i, 22)) * (o.spread ?? 1), 0.6 + hash(i, 23) * 1.2, Math.sin(k) * (0.4 + hash(i, 24)) * (o.spread ?? 1) + (o.toward || 0)).multiplyScalar(sp);
      const p = P.clone().addScaledVector(v, a); p.y -= (o.grav ?? 2.2) * a * a; spr(Array.isArray(kind) ? kind[i % kind.length] : kind, p, (o.size || 0.12) * (0.7 + 0.6 * hash(i, 25)), { rot: a * 6 * (hash(i, 26) - 0.5) + i, op: (o.op ?? 1) * (1 - sstep(life * 0.7, life, a)), col: o.col }); } }
  // falling sprites over an area (money rain)
  function rainOf(kind, C, t, n, o = {}) { const w = o.w || 2.4, h = o.h || 3, sp = o.speed || 0.9;
    for (let i = 0; i < n; i++) { const ph = (t * sp / h + hash(i, 31)) % 1; const p = C.clone().add(V((hash(i, 32) - 0.5) * w + Math.sin(t * 2 + i) * 0.15, h * (1 - ph), (hash(i, 33) - 0.5) * (o.d || w))); spr(kind, p, (o.size || 0.16), { rot: Math.sin(t * 3 + i) * 1.2 }); } }
  // sand streaming on the wind
  function sandWind(C, t, n = 30, o = {}) { for (let i = 0; i < n; i++) { const ph = (t * (o.speed || 0.7) + hash(i, 41)) % 1; const p = C.clone().add(V(-6 + ph * 12, 0.2 + hash(i, 42) * (o.h || 3), (hash(i, 43) - 0.5) * (o.d || 6))); spr('sand', p, (o.size || 0.7) * (0.6 + hash(i, 44)), { op: Math.sin(ph * Math.PI) * (o.op || 0.75), rot: ph * 3 + i }); } }
  // a cam function from local key frames: parts = [{ t1, pos, to, look, lookTo, fov, fovTo, roll, ease }], each part runs until t1
  function cams(set, parts) {
    return (c) => { const t0 = c.t - c.s; let i = parts.findIndex((p) => c.t < p.t1); if (i < 0) i = parts.length - 1; const p = parts[i]; const a = i ? parts[i - 1].t1 : t0, b = p.t1 ?? (t0 + c.dur);
      const u = THREE.MathUtils.clamp((c.t - a) / Math.max(0.01, b - a), 0, 1), k = p.ease === 'lin' ? u : p.ease === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u);
      const S = p.set || set, pos = W3(S, ...p.pos), look = W3(S, ...p.look); if (p.to) pos.lerp(W3(S, ...p.to), k); if (p.lookTo) look.lerp(W3(S, ...p.lookTo), k);
      return { pos, look, fov: lerp(p.fov ?? 40, p.fovTo ?? p.fov ?? 40, k), roll: lerp(p.roll || 0, p.rollTo ?? p.roll ?? 0, k) }; };
  }
  // a camera that frames T (local) from direction yaw (0: from +z) and pitch, at distance d or so that a head of radius R is r px,
  // with T at screen (sx, sy) (0..1 from the top left)
  function aim(T, o = {}) {
    const fov = o.fov ?? 40, th = Math.tan(fov * Math.PI / 360), d = o.d ?? (960 * (o.R ?? 0.42) / ((o.r ?? 220) * th));
    const yaw = o.yaw ?? 0, pit = o.pitch ?? 0.08, X = V(...T);
    const cam = X.clone().add(V(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)).multiplyScalar(d));
    let f = X.clone().sub(cam).normalize(); const right = f.clone().cross(V(0, 1, 0)).normalize();
    const phi = Math.atan(((o.sx ?? 0.5) - 0.5) * 2 * th * 0.5625); f = f.multiplyScalar(Math.cos(phi)).addScaledVector(right, -Math.sin(phi)).normalize();
    const up = right.clone().cross(f).normalize(), theta = Math.atan((0.5 - (o.sy ?? 0.42)) * 2 * th); f = f.multiplyScalar(Math.cos(theta)).addScaledVector(up, -Math.sin(theta)).normalize();
    return { pos: cam.toArray(), look: cam.clone().addScaledVector(f, d).toArray(), fov };
  }
  // a move from one framing to another
  const mv = (T0, o0, T1 = T0, o1 = o0, x = {}) => { const a = aim(T0, o0), b = aim(T1, { ...o0, ...o1 }); return { pos: a.pos, to: b.pos, look: a.look, lookTo: b.look, fov: a.fov, fovTo: b.fov, ...x }; };
  const talkM = (t, k = 1, sp = 9) => k * (0.22 + 0.25 * Math.abs(Math.sin(t * sp)) * Math.abs(Math.sin(t * sp * 0.37 + 1)));


  // ---------------------------------------------------------------- helpers for this story
  const TIPP = [-0.4, 1.12];
  const walkTo = (t, a, b, P0, P1) => { const u = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1); return { x: lerp(P0[0], P1[0], u), z: lerp(P0[1], P1[1], u), moving: u > 0 && u < 1 }; };
  const pup = (t, o = {}) => { place(rexP, o.at || PUP, o.yaw ?? 0, { rx: o.rx || 0, rz: o.rz || 0, s: o.s ?? 1 }); rexP.userData.pose({ t, ...o }); return rexP; };
  const ankleW = (r, i) => { r.updateMatrixWorld(true); return r.userData.legs[i].ankle.getWorldPosition(V(0, 0, 0)); };
  const headR = (r) => { r.updateMatrixWorld(true); return r.userData.head.localToWorld(V(0, 0.1, 0.9)); };
  const atTable = (t, o = {}) => guy(tip, t, 'studio', TIPP[0], TIPP[1], { face: [0, 0.5], lean: 0.22, ...o });
  // the computer T-rex walking from P0 to P1 (set S) between t0 and t1; v (m/s) sets the stride
  function cgWalk(t, S, t0, t1, P0, P1, o = {}) { const u = THREE.MathUtils.clamp((t - t0) / (t1 - t0), 0, 1), d = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), v = d / (t1 - t0);
    const yaw = o.yaw ?? Math.atan2(P1[0] - P0[0], P1[1] - P0[1]), moving = u > 0 && u < 1;
    place(rexC, W3(S, lerp(P0[0], P1[0], u), 0, lerp(P0[1], P1[1], u)), yaw); rexC.userData.pose({ t, walk: moving ? 1 : (o.idle || 0), speed: o.speed || Math.max(2.5, 1.75 * v), ...o }); return rexC; }
  // glowing bits of data floating up inside the computer
  function dataBits(C, t, n = 26, o = {}) { for (let i = 0; i < n; i++) { const ph = (t * (o.speed || 0.3) + hash(i, 61)) % 1; const p = C.clone().add(V((hash(i, 62) - 0.5) * (o.w || 16), ph * (o.h || 7), (hash(i, 63) - 0.5) * (o.d || 12)));
    spr('spark', p, (o.size || 0.14) * (0.6 + hash(i, 64)), { col: '#7aff9a', add: true, op: Math.sin(ph * Math.PI) * 0.8, rot: t + i }); } }
  // a little rain cloud over someone's head
  function rainCloud(c, t, k) { const H = headW(c).add(V(0, 0.85, 0)); for (let i = 0; i < 6; i++) spr('smoke', H.clone().add(V((i - 2.5) * 0.16, Math.sin(i * 2) * 0.06, Math.cos(i) * 0.05)), 0.42 * k, { col: '#7a8494', op: 0.95 * k });
    for (let i = 0; i < 8; i++) { const ph = (t * 1.6 + hash(i, 71)) % 1; spr('drop', H.clone().add(V((hash(i, 72) - 0.5) * 0.7, -0.1 - ph * 0.9, 0.05)), 0.07 * k, { col: '#9ad0ff', op: k * (1 - ph) }); } }
  // the people in the screening room (row 0: z 0.4, each row 1.3 deeper and 0.25 higher)
  const seat = (c, t, x, r, o = {}) => guy(c, t, 'screen', x, 0.4 + r * 1.3, { yaw: Math.PI, y: seatY(c, 0.52 + r * 0.25), sit: 1, ...o });
  function screening(t, o = {}) { screenD.draw(`s${Math.floor(t * 12)}`, screenDraw(t)); light(W3('screen', 0, 2.0, -2.5), '#cfe0ff', 1.6 + 0.3 * Math.sin(t * 9), 9);
    projOn(t); if (!o.noWill) seat(will, t, -2.0, 0, { headYaw: -0.05, mouth: o.wow ? 0.3 : 0 }); seat(dippe, t, -1.0, 0, { headYaw: 0.05, expr: o.wow ? 'happy' : 'neutral' }); }
  function projOn(t) { scBeam.material.opacity = 0.08 + 0.02 * Math.sin(t * 23); }
  // the queue at the cinema
  function cinemaLife(t, cheer) { bulbs.forEach((b, i) => { b.material.color.set((i + Math.floor(t * 6)) % 3 ? '#ffe08a' : '#fff8e0'); }); beams.forEach((b, i) => { b.rotation.set(0.35 * Math.sin(t * 0.7 + i * 2), 0, 0.3 * Math.sin(t * 0.5 + i)); });
    QUEUE.forEach(([x, z], i) => { const p = pub[i % pub.length], up = cheer && hash(i, 91) > 0.25; guy(p, t + i, 'cinema', x, z, { yaw: (up ? -0.25 : -Math.PI / 2 + 0.85) + (hash(i, 92) - 0.5) * 0.6, pose: up ? 'cheer' : (i % 3 ? 'idle' : 'talk'), talk: up ? 0 : 1, expr: up ? 'happy' : (i % 2 ? 'happy' : 'neutral'), mouth: up ? 0.6 + 0.3 * Math.sin(t * 8 + i) : talkM(t + i, 0.6), headYaw: (hash(i, 93) - 0.5) * 0.6 }); }); }
  // the gala audience: the backs of their heads in the dark
  function audience(t, clap) { for (let i = 0; i < 12; i++) { const r = Math.floor(i / 6), k = i % 6, x = -3.0 + k * 1.0 + (r % 2) * 0.5; guy(pub[i], t + i, 'oscar', x, 4.2 + r * 1.3, { yaw: Math.PI, y: seatY(pub[i], 0.51), sit: 1, pose: clap ? 'cheer' : 'idle', expr: 'happy', headYaw: (hash(i, 95) - 0.5) * 0.3 }); } }
  // the film crew in the jungle
  function crewLife(t, o = {}) { guy(crew[0], t, 'jungle', 1.4, 4.4, { face: [0, 0], pose: 'idle' }); reach(crew[0], -1, W3('jungle', 1.0, 1.5, 4.6));
    guy(crew[1], t, 'jungle', 2.1, 1.9, { face: [0, 0], pose: 'hold' }); boom.position.copy(W3('jungle', 1.4, 2.75, 1.0)); boom.rotation.set(0, 0.55, -0.12);
    guy(crew[2], t, 'jungle', -3.7, 2.6, { face: [0, 0] }); guy(crew[3], t, 'jungle', 4.7, 3.4, { face: [0, 0], pose: 'hips' });
    jlamps.forEach((l) => { l.userData.face.material.color.set('#fff6e0'); }); }

  // ---------------------------------------------------------------- shots
  const shots = {
    // the hook: a T-rex roaring over the jungle... a puppet on a table
    hook: { set: 'studio', cap: 0.86, hand: 0.003, cam: cams('studio', [mv([0, 1.13, 0.66], { d: 0.64, yaw: 0.36, pitch: -0.2, fov: 50, sy: 0.56 }, [0, 1.15, 0.66], { d: 0.47, yaw: 0.24 })]),
      act(c) { const t = c.t, k = sstep(0.32, 0.6, t), r = sstep(1.5, 1.85, t);
        pup(t, { neck: -0.38 * k * (1 - r), head: -0.12 * k, jaw: (0.75 + 0.08 * Math.sin(t * 30)) * k * (1 - r * 0.7), pitch: -0.1 * k, tailUp: 0.12 * k, sway: 0.18, arms: -0.5 * k, headRoll: 0.1 * Math.sin(t * 6) * k });
        if (t > 0.45 && t < 1.4) c.shake = 0.004; burst('smoke', W3('studio', 0, TY + 0.02, 0.5), t, 0.5, 8, { speed: 0.25, spread: 1.4, size: 0.08, grav: -0.05, life: 1.2, col: '#c8b088', op: 0.6 });
        light(W3('studio', 0.4, 1.4, 1.1), '#ffd8a0', 1.2, 3); c.focus = W3('studio', 0, 1.13, 0.66); } },
    // the camera pulls back: a table, a miniature jungle, and you, adjusting its leg
    hookb: { set: 'studio', cap: 0.86, hand: 0.004, cam: cams('studio', [{ t1: 2.08, ...mv([0, 1.1, 0.62], { d: 0.5, yaw: 0.3, pitch: -0.1, fov: 50, sy: 0.56 }, [0, 1.1, 0.62], { d: 0.58, yaw: 0.36 }), ease: 'lin' },
      { t1: 3.51, ...mv([0, 1.1, 0.62], { d: 0.58, yaw: 0.36, pitch: -0.1, fov: 50, sy: 0.56 }, [-0.2, 1.3, 0.8], { d: 3.4, yaw: 1.55, pitch: 0.18, fov: 44, sy: 0.6 }), ease: 'out' }]),
      act(c) { const t = c.t, h = sstep(1.95, 2.35, t);
        pup(t, { neck: -0.1, jaw: 0.1, lift: [0, 0.35 * h] }); atTable(t, { expr: 'happy', mouth: 0.15, headPitch: 0.25, look: [0.2, 0.4] });
        reach(tip, -1, h > 0 ? ankleW(rexP, 1).add(V(0.02, 0.03, 0.03)) : W3('studio', 0.1, 1.0, 1.3)); if (t > 2.9) { tip.head.rotation.y -= 0.75 * sstep(2.9, 3.3, t); tip.head.rotation.x -= 0.25 * sstep(2.9, 3.3, t); }
        lamps[0].visible = false; c.focus = t < 2.5 ? W3('studio', 0, 1.1, 0.62) : headW(tip); } },
    // ...and its creator lost his job: the workshop in the dark, the puppet hanging from your hands
    hook2: { set: 'studioDim', cap: 0.86, cam: cams('studio', [mv([-0.4, 1.45, 1.12], { r: 150, yaw: 0.3, pitch: 0.12, fov: 38, sy: 0.5 }, [-0.4, 1.45, 1.12], { r: 185, yaw: 0.14 })]),
      act(c) { const t = c.t, d = sstep(4.6, 5.2, t);
        guy(tip, t, 'studio', TIPP[0], TIPP[1], { yaw: 0.15, expr: 'sad', headPitch: 0.3 + 0.1 * d, look: [0, 0.6], lean: 0.08 + 0.1 * d });
        holdBoth(tip, rexP, { f: 0.5, dy: -0.75, s: 0.8, yaw: Math.PI / 2 }); rexP.userData.pose({ t, neck: 0.55, head: 0.3, jaw: 0.15, tailUp: 0.35, sway: 0.02, arms: 0.6 });
        light(W3('studio', 0.2, 2.75, 0.8), '#ffe0a8', 2.0 - 0.6 * d, 5); light(W3('studio', -1.2, 1.5, 2.6), '#6a8ac8', 0.6, 6); c.focus = headW(tip); } },
    // in a single day! a crash zoom on your face, the puppet falls
    hook3: { set: 'studioDim', cap: 0.86, cam: cams('studio', [{ t1: 6.25, ...mv([-0.4, 1.6, 1.12], { r: 130, yaw: -0.35, pitch: 0.05, fov: 40, sy: 0.55 }, [-0.4, 1.6, 1.12], { r: 270, yaw: -0.2, fov: 38 }), ease: 'out', roll: 0, rollTo: -0.12 },
      { t1: 7.14, ...mv([-0.4, 1.6, 1.12], { r: 270, yaw: -0.2, pitch: 0.05, fov: 38, sy: 0.55 }, [-0.4, 1.6, 1.12], { r: 290, yaw: -0.16 }), roll: -0.12, rollTo: -0.14 }]),
      act(c) { const t = c.t, f = sstep(5.85, 6.5, t);
        guy(tip, t, 'studio', TIPP[0], TIPP[1], { yaw: 0.15, expr: 'shock', mouth: 0.12, headPitch: -0.05, pose: t > 5.9 ? 'open' : 'hold', look: [0.1, 0] });
        place(rexP, W3('studio', -0.25, 1.0 - 1.4 * f * f, 1.5), 0.4 + f * 2, { rz: f * 2.4, s: 0.8 }); rexP.userData.pose({ t, neck: 0.4, jaw: 0.4, arms: -0.6 });
        if (t > 6.45 && t < 6.9) spr('excl', headW(tip).add(V(0.45, 0.55, 0)), 0.32, { rot: 0.2 });
        light(W3('studio', 0.6, 2.4, 2.4), '#ffe0a8', 1.6, 5); c.focus = headW(tip); } },

    // you: Phil Tippett, holding up your T-rex
    title: { set: 'studio', cap: 0.86, cam: cams('studio', [mv([-0.35, 1.5, 1.17], { r: 170, yaw: 0.3, pitch: 0.1, fov: 38, sy: 0.56 }, [-0.35, 1.5, 1.17], { r: 195, yaw: 0.12 })]),
      act(c) { const t = c.t, a = t - 7.14;
        guy(tip, t, 'studio', TIPP[0], TIPP[1] + 0.05, { yaw: 0.25, expr: 'happy', mouth: 0.25, headYaw: 0.1, headRoll: 0.08 * Math.sin(a * 3) });
        holdBoth(tip, rexP, { f: 0.5, dy: -0.38 + 0.04 * Math.sin(a * 5), s: 0.85, yaw: 0.8 }); rexP.userData.pose({ t, neck: -0.2, jaw: 0.3 + 0.2 * Math.sin(a * 6), tailUp: 0.1, sway: 0.3 });
        c.focus = headW(tip); } },
    // the best puppet animator in Hollywood: shelves of puppets, palm trees through the window
    studio: { set: 'studio', cap: 0.86, cam: cams('studio', [{ t1: 9.55, pos: [1.0, 1.55, -1.7], to: [2.0, 1.6, -1.9], look: [2.1, 1.6, -4.3], lookTo: [3.0, 1.62, -4.3], fov: 46, ease: 'io' },
      { t1: 10.87, pos: [2.0, 1.6, -1.9], to: [0.0, 1.75, -1.6], look: [3.0, 1.62, -4.3], lookTo: [4.9, 1.75, -2.2], fov: 46, fovTo: 50, ease: 'io' }]),
      act(c) { const t = c.t, a = t - 8.46;
        shelfRex.forEach((r, i) => r.userData.pose({ t: t + i, neck: -0.2 * (i % 2), jaw: 0.2 * (i % 2) * (0.5 + 0.5 * Math.sin(t * 4 + i)) }));
        guy(tip, t, 'studio', 4.4, -1.6, { face: [0.0, -1.5], expr: 'happy', mouth: t > 9.9 ? 0.35 : 0.2, headYaw: t > 9.9 ? -0.35 : 0, headRoll: 0.06 * Math.sin(t * 4) });
        if (t > 9.9) reach(tip, -1, W3('studio', 4.95, 2.05 + 0.04 * Math.sin(t * 6), -2.45));
        c.focus = t < 9.6 ? W3('studio', 2.6, 1.6, -4.3) : headW(tip); } },
    // you move the figure a millimetre... take a picture
    frames: { set: 'studio', cap: 0.86, hand: 0.004, cam: cams('studio', [{ t1: 12.55, ...mv([0.02, 0.98, 0.5], { d: 0.95, yaw: 0.75, pitch: 0.2, fov: 40, sy: 0.52 }, [0.02, 0.98, 0.5], { d: 0.8, yaw: 0.62 }), ease: 'io' },
      { t1: 13.82, ...mv([0.02, 1.05, 0.45], { d: 1.15, yaw: 0.1, pitch: -0.02, fov: 46, sy: 0.52 }, [0.02, 1.05, 0.45], { d: 1.0, yaw: 0.2 }), ease: 'io' }]),
      act(c) { const t = c.t, step = Math.min(3, Math.max(0, Math.floor((t - 11.6) * 2.2))), shot = t - 13.14;
        pup(t, { lift: [0, 0.12 + step * 0.06], neck: -0.05 });
        if (t < 12.55) { atTable(t, { expr: 'neutral', headPitch: 0.35, look: [0.3, 0.6], blink: 0 }); reach(tip, -1, ankleW(rexP, 1).add(V(0.03, 0.02, 0.03))); }
        else guy(tip, t, 'studio', -1.0, 1.65, { face: [0, 0.45], expr: 'neutral', headPitch: 0.2, look: [0.2, 0.4] });
        fcam.userData.reels.forEach((r, i) => { r.rotation.x = (shot > 0 ? 0.5 : 0) * (i ? -1 : 1); });
        if (shot > 0 && shot < 0.25) { c.flash = 0.3 * (1 - shot / 0.25); spr('glow', fcam.userData.head.localToWorld(V(0, 0.12, 0.5)), 0.5, { col: '#ffffff', add: true }); }
        if (t > 11.75 && t < 12.5) for (let i = 0; i < 3; i++) spr('spark', ankleW(rexP, 1).add(V(0.05, 0.04 + i * 0.02, 0.05)), 0.02, { col: '#ffe08a', add: true, rot: t * 5 + i });
        c.focus = t < 12.55 ? W3('studio', 0.05, 1.0, 0.5) : W3('studio', 0.3, 1.05, 0.6); } },
    // and again: the puppet walks in jumps, a flash for every picture
    frames2: { set: 'studio', cap: 0.86, hand: 0.003, cam: cams('studio', [mv([0, 1.03, 0.45], { d: 1.2, yaw: 0.65, pitch: 0.1, fov: 40, sy: 0.55 }, [0, 1.03, 0.5], { d: 1.08, yaw: 0.55 })]),
      act(c) { const t = c.t, q = Math.floor((t - 13.82) * 5), f = ((t - 13.82) * 5) % 1;
        pup(q / 5 + 13.82, { walk: 0.8, speed: 5, at: W3('studio', 0, TY, 0.45 + q * 0.015), neck: -0.08 });
        if (f < 0.35) c.flash = 0.22 * (1 - f / 0.35); else reach(tip, -1, ankleW(rexP, q % 2).add(V(0, 0.05, 0.02)));
        atTable(t, { headPitch: 0.35, look: [0.2, 0.6] }); c.focus = W3('studio', 0, 1.05, 0.5); } },
    // twenty-four pictures for every second of film: the strip on the light box
    frames3: { set: 'studio', cap: 0.86, hand: 0.004, cam: cams('studio', [mv([3.3, 0.93, 1.2], { d: 1.05, yaw: 0.2, pitch: 0.85, fov: 46, sy: 0.6 }, [3.3, 0.93, 1.2], { d: 0.85, yaw: 0.05 })]),
      act(c) { const t = c.t, a = t - 14.82;
        stripD.draw(`f${Math.floor(a * 12)}`, stripDraw(a * 6)); light(W3('studio', 3.3, 1.3, 1.2), '#fff8e8', 0.6, 3);
        c.focus = W3('studio', 3.3, 0.93, 1.2); } },

    // Spielberg comes in: a handshake, then a sheet of dinosaur sketches
    hire: { set: 'studio', cap: 0.86, cam: cams('studio', [{ t1: 19.6, ...mv([0.45, 1.35, 2.35], { d: 5.4, yaw: 0.12, pitch: 0.06, fov: 40, sy: 0.5 }, [0.45, 1.35, 2.35], { d: 4.8, yaw: 0.05 }), ease: 'io' },
      { t1: 21.46, ...mv([0.65, 1.38, 2.3], { d: 4.4, yaw: -0.95, pitch: 0.08, fov: 38, sy: 0.5 }, [0.65, 1.4, 2.3], { d: 3.9, yaw: -1.05 }), ease: 'io' }]),
      act(c) { const t = c.t, w = walkTo(t, 17.98, 18.95, [2.9, 3.1], [0.85, 2.35]), shake = t > 19.0 && t < 19.55, show = t > 19.62;
        guy(steven, t, 'studio', w.x, w.z, { face: w.moving ? [0.85, 2.35] : [-0.2, 2.25], walk: w.moving ? 1 : 0, expr: 'happy', mouth: t > 19.1 ? talkM(t, 0.8) : 0.2, pose: w.moving ? 'idle' : 'talk', talk: w.moving ? 0 : 1 });
        guy(tip, t, 'studio', -0.25, 2.25, { face: [w.x, w.z], expr: t > 18.6 ? 'happy' : 'neutral', mouth: t > 19.3 ? 0.35 : 0, headPitch: show ? 0.2 : 0, look: show ? [0, 0.4] : [0, 0] });
        if (shake) { const P = W3('studio', 0.32, 0.98 + 0.04 * Math.sin(t * 22), 2.32); reach(steven, -1, P); reach(tip, -1, P); }
        if (show) { holdBoth(steven, sketchP, { f: 0.5, dy: -0.42, s: 1.25, w: 0.25 }); spr('star', W3('studio', 0.4, 1.4, 2.4), 0.1 * sstep(19.62, 19.9, t), { col: '#ffd43b', rot: t }); }
        c.focus = show ? W3('studio', 0.45, 1.1, 2.3) : W3('studio', 0.4, 1.5, 2.3); } },
    // you build a T-rex on a skeleton of metal: the armature on the workbench
    puppet: { set: 'studio', cap: 0.86, hand: 0.006, cam: cams('studio', [{ t1: 22.55, ...mv([-4.12, 1.22, -3.42], { d: 2.9, yaw: 1.05, pitch: 0.16, fov: 44, sy: 0.52 }, [-4.08, 1.2, -3.42], { d: 2.5, yaw: 0.95 }), ease: 'io' },
      { t1: 23.62, ...mv([-3.75, 1.06, -3.55], { d: 1.05, yaw: 0.9, pitch: 0.6, fov: 40, sy: 0.55 }, [-3.75, 1.06, -3.55], { d: 0.9, yaw: 1.0 }), ease: 'out' }]),
      act(c) { const t = c.t, a = t - 21.46;
        place(rexA, W3('studio', -3.75, 0.92, -3.55), 0.45); rexA.userData.setMode('metal'); rexA.userData.pose({ t, neck: -0.1, jaw: 0.25, lift: [0.2 + 0.1 * Math.sin(a * 2), 0], arms: -0.3 });
        guy(tip, t, 'studio', -4.5, -3.25, { face: [-3.75, -3.55], lean: 0.3, headPitch: 0.3, look: [-0.2, 0.6], expr: 'happy', mouth: 0.1 });
        const J = ankleW(rexA, 0).add(V(-0.03, 0.06, 0.02)); holdIn(tip, wrench, -1, { f: 0.45, r: 0.2, dy: -0.75, rz: Math.sin(a * 9) * 0.5 }); wrench.position.copy(J); reach(tip, -1, J);
        if (Math.sin(a * 9) > 0.8) for (let i = 0; i < 3; i++) spr('spark', J.clone().add(V(0.02 * i, 0.02, 0.03)), 0.025, { col: '#ffe08a', add: true, rot: t * 9 + i });
        if (t > 22.66) spr('glow', W3('studio', -3.75, 1.08, -3.5), 0.4 * sstep(22.66, 22.9, t) * (1 - sstep(23.2, 23.6, t)), { col: '#ffe8b0', add: true, op: 0.5 });
        c.focus = W3('studio', -3.75, 1.08, -3.55); } },
    // and you rehearse it for months: the calendar flies, cups pile up
    puppet2: { set: 'studio', cap: 0.86, cam: cams('studio', [mv([-0.45, 1.62, 0.8], { r: 140, yaw: 0.32, pitch: 0.1, fov: 42, sy: 0.56 }, [-0.45, 1.62, 0.8], { r: 160, yaw: 0.22 })]),
      act(c) { const t = c.t, a = t - 23.62, q = Math.floor(a * 6), m = Math.min(13, Math.floor(a * 6.5));
        calD.draw(`m${m}`, calDraw(m)); burst('page', W3('studio', -0.95, 2.72, -4.4), t, 23.62 + (m % 3) * 0.15, 3, { speed: 0.8, size: 0.12, toward: 0.6, life: 0.6 });
        const ph = q % 3; pup(q * 0.2, { walk: 0.8, neck: [-0.2, 0.1, -0.35][ph], jaw: [0.1, 0.5, 0.2][ph], lift: [0, [0.3, 0, 0.5][ph]] });
        atTable(q * 0.31, { expr: a > 1.3 ? 'tired' : 'neutral', headPitch: 0.3 + 0.1 * Math.sin(q), look: [0.2 * Math.sin(q * 2), 0.5] }); reach(tip, -1, (ph === 1 ? headR(rexP) : ankleW(rexP, ph ? 1 : 0)).add(V(0.02, 0.03, 0.03)));
        cups.forEach((cp, i) => { if (a > 0.6 + i * 0.6) place(cp, W3('studio', -0.85 - i * 0.14, TY, 0.62 + i * 0.05), i); });
        light(W3('studio', 3.5, 2.2, -2.0), ph ? '#ffe0a8' : '#6a8ad8', 1.3, 8); c.focus = headW(tip); } },

    // ILM: a dark room full of glowing computers, model spaceships hanging from the ceiling
    ilm: { set: 'ilm', cap: 0.86, cam: cams('ilm', [{ pos: [-3.2, 2.9, -3.4], to: [-1.8, 3.4, -3.6], look: [0, 1.25, 0.25], lookTo: [1.4, 3.15, -1.8], fov: 48, fovTo: 44, ease: 'io' }]),
      act(c) { const t = c.t; ilmLife(t); guy(will, t, 'ilm', -0.42, 0.25, { yaw: Math.PI, y: seatY(will, 0.5), sit: 1, headPitch: 0.1 }); guy(dippe, t, 'ilm', 0.46, 0.25, { yaw: Math.PI, y: seatY(dippe, 0.5), sit: 1, headPitch: 0.1 });
        for (const [g, s] of [[will, 1], [dippe, -1]]) for (const sd of [-1, 1]) reach(g, sd, W3('ilm', g.root.position.x - O.ilm.x + sd * -0.12, 0.8 + 0.02 * Math.max(0, Math.sin(t * 18 + sd + s)), -0.25));
        ship.rotation.y = 0.6 + Math.sin(t * 0.4) * 0.1; light(W3('ilm', 1.2, 2.4, -0.6), '#cfe0ff', 1.6, 6); light(W3('ilm', -1.5, 2.0, 1.5), '#9ab8ff', 1.0, 7); light(W3('ilm', -3.5, 2.6, -0.4), '#9ab8ff', 1.2, 8); light(W3('ilm', 3.5, 2.6, -0.4), '#9affc8', 1.0, 8); c.focus = t < 27.3 ? W3('ilm', -0.2, 1.2, 0) : W3('ilm', 1.4, 3.2, -1.8); } },
    // two animators do something nobody asked for: they glance around, then type like mad
    ilm2: { set: 'ilm', cap: 0.86, cam: cams('ilm', [mv([0.02, 1.5, 0.25], { d: 3.5, yaw: Math.PI, pitch: 0.16, fov: 52, sy: 0.46 }, [0.02, 1.5, 0.25], { d: 3.15, yaw: Math.PI - 0.08 })]),
      act(c) { const t = c.t, sneak = t > 30.2 && t < 31.3, k = sstep(30.2, 30.45, t) * (1 - sstep(31.1, 31.3, t));
        ilmLife(t); monD.draw(`w${Math.floor(t * 8)}`, monDraw(t, 'wire', { walk: 0.3 }));
        guy(will, t, 'ilm', -0.42, 0.25, { yaw: Math.PI, y: seatY(will, 0.5), sit: 1, headYaw: -0.7 * k + 0.25 * (1 - k) * sstep(29.0, 29.4, t), expr: sneak ? 'smirk' : 'happy', mouth: sneak ? 0 : 0.2, look: sneak ? [-0.8, 0] : [0.4, 0], lean: 0.12 });
        guy(dippe, t, 'ilm', 0.46, 0.25, { yaw: Math.PI, y: seatY(dippe, 0.5), sit: 1, headYaw: 0.7 * k - 0.25 * (1 - k) * sstep(29.0, 29.4, t), expr: sneak ? 'smirk' : 'happy', mouth: sneak ? 0 : talkM(t, 0.5), look: sneak ? [0.8, 0] : [-0.4, 0], lean: 0.12 });
        for (const [g, s] of [[will, 1], [dippe, -1]]) for (const sd of [-1, 1]) reach(g, sd, W3('ilm', g.root.position.x - O.ilm.x + sd * -0.12, 0.8 + 0.03 * Math.max(0, Math.sin(t * (sneak ? 6 : 24) + sd + s)), -0.25));
        if (sneak) { spr('sweat', headW(will).add(V(-0.4, 0.35, 0)), 0.14); } if (t > 31.3) spr('note', headW(dippe).add(V(0.4, 0.5 + (t - 31.3) * 0.4, 0)), 0.16, { rot: Math.sin(t * 5) * 0.3 });
        c.focus = W3('ilm', 0, 1.45, 0.25); } },
    // a T-rex... on the screen, in green lines
    wire: { set: 'ilm', cap: 0.86, hand: 0.005, cam: cams('ilm', [mv([0, 1.04, -0.49], { d: 1.25, yaw: 0.12, pitch: 0.12, fov: 42, sy: 0.48 }, [0, 1.04, -0.49], { d: 0.85, yaw: 0.03 })]),
      act(c) { const t = c.t; ilmLife(t); monD.draw(`w${Math.floor(t * 10)}`, monDraw(t, 'wire', { walk: 1 })); light(W3('ilm', 0, 1.1, -0.2), '#6aff9a', 0.8, 3); c.focus = W3('ilm', 0, 1.04, -0.49); } },
    // ...inside a computer: the wireframe T-rex on the green grid
    wire2: { set: 'cg', cap: 0.86, cam: cams('cg', [{ pos: [4.5, 7.0, 15], to: [3.2, 2.8, 9.4], look: [0.6, 1.8, 0], lookTo: [2.4, 2.4, 0.4], fov: 50, fovTo: 44, ease: 'out' }]),
      act(c) { const t = c.t; rexC.userData.setMode('wire'); cgWalk(t, 'cg', 32.94, 35.5, [-1.6, -0.2], [1.4, 0.6], { headYaw: 0.6 * sstep(33.4, 33.9, t), neckYaw: 0.2 * sstep(33.4, 33.9, t) });
        dataBits(W3('cg', 0, 0, 0), t); c.focus = W3('cg', 0, 2.2, 0); } },
    // first, a skeleton that walks
    bones: { set: 'cg', cap: 0.86, cam: cams('cg', [{ pos: [0.2, 2.7, 11.5], to: [3.0, 2.5, 10.6], look: [0.6, 2.4, 0], lookTo: [3.0, 2.5, 0], fov: 46, ease: 'io' }]),
      act(c) { const t = c.t; rexC.userData.setMode('bones'); cgWalk(t, 'cg', 35.3, 36.6, [-1.4, 0], [1.6, 0], { idle: 0, neck: -0.05, jaw: 0.1 + 0.1 * Math.sin(t * 3) });
        if (t < 35.3) rexC.userData.pose({ t, neck: -0.15 * Math.sin(t * 2), headYaw: 0.4 * Math.sin(t * 1.5), jaw: 0.1 });
        if (t > 35.06 && t < 35.4) light(W3('cg', 0, 2.5, 2), '#ffffff', 2.5 * (1 - (t - 35.06) / 0.34), 8);
        dataBits(W3('cg', 0, 0, 0), t); c.focus = rexC.position.clone().add(V(0, 2, 0)); } },
    // then, with skin: a sweep of light turns the skeleton into an animal
    skin: { set: 'cg', cap: 0.86, cam: cams('cg', [mv([0.5, 2.5, 1.2], { d: 11.0, yaw: 0.8, pitch: 0.1, fov: 44, sy: 0.55 }, [0.5, 2.5, 1.2], { d: 10.0, yaw: 0.6 })]),
      act(c) { const t = c.t, m = t < 36.95 ? 'bones' : t < 37.14 ? 'wire' : 'skin'; rexC.userData.setMode(m);
        place(rexC, W3('cg', 0, 0, 0), 0.25); rexC.userData.pose({ t, walk: 0.35, speed: 3, neck: -0.05, jaw: 0.08, headYaw: 0.25 * sstep(37.3, 37.7, t) });
        if (t > 37.1 && t < 37.6) { const k = 1 - (t - 37.1) / 0.5; for (let i = 0; i < 14; i++) spr('spark', W3('cg', (hash(i, 7) - 0.5) * 1.6, 0.4 + hash(i, 8) * 3, -4 + hash(i, 9) * 8), 0.3 * k, { col: '#bfffd8', add: true, rot: t * 4 + i }); c.flash = 0.25 * k; }
        dataBits(W3('cg', 0, 0, 0), t); c.focus = W3('cg', 0.4, 2.5, 1.0); } },
    // and it moves like a real animal: through the jungle, then it turns to look at you
    skin2: { set: 'jungle', cap: 0.86, hand: 0.02, cam: cams('jungle', [{ pos: [-3.4, 0.75, 6.3], to: [-3.0, 0.9, 5.9], look: [3.8, 2.2, -5.6], lookTo: [1.0, 2.6, -2.2], fov: 46, fovTo: 42, ease: 'io' }]),
      act(c) { const t = c.t; jcrew.visible = false; rexC.userData.setMode('skin'); const turn = sstep(39.1, 39.6, t);
        cgWalk(t, 'jungle', 37.93, 39.3, [6.0, -7.5], [1.2, -2.6], { idle: 0, neck: -0.1 * turn, neckYaw: 0.4 * turn, headYaw: 0.55 * turn, jaw: 0.08 + 0.25 * sstep(39.5, 39.7, t) * (1 - sstep(39.9, 40.2, t)) });
        if (t > 39.55) { const N = headR(rexC); burst('smoke', N, t, 39.6, 6, { speed: 0.6, spread: 0.6, toward: 0.9, size: 0.3, grav: -0.2, life: 0.8, col: '#ffffff', op: 0.5 }); }
        if (rexC.userData.legs && t < 39.3) { const ph = ((t - 37.93) * 6.2) % Math.PI; if (ph < 0.25) c.shake = 0.01; }
        c.focus = rexC.position.clone().add(V(0, 2.6, 0)); } },

    // Spielberg sees it: the screening room, the film on the screen
    screen: { set: 'screen', cap: 0.86, cam: cams('screen', [{ pos: [-0.9, 2.75, 4.15], to: [-0.6, 2.6, 3.6], look: [0.1, 1.85, -5.1], lookTo: [0.0, 1.8, -5.1], fov: 50, ease: 'io' }]),
      act(c) { const t = c.t; screening(t); seat(steven, t, 0, 0, { headPitch: -0.05 }); seat(tip, t, 1.0, 1, { headPitch: -0.04 }); c.focus = W3('screen', 0, 2.0, -5.1); } },
    // ...and his jaw drops; the popcorn goes flying
    screen2: { set: 'screen', cap: 0.86, cam: cams('screen', [mv([0, 1.46, 0.4], { r: 190, yaw: Math.PI + 0.28, pitch: 0.06, fov: 40, sy: 0.5 }, [0, 1.46, 0.4], { r: 235, yaw: Math.PI + 0.16 })]),
      act(c) { const t = c.t, o = t > 42.3; screening(t, { wow: o });
        seat(steven, t, 0, 0, { expr: o ? 'shock' : 'neutral', mouth: o ? 0.12 : 0, headPitch: o ? -0.12 : -0.03, lean: o ? -0.12 : 0, look: [0, -0.1] });
        if (!o) holdIn(steven, popP, -1, { f: 0.42, r: 0.25, dy: -0.75 }); else { place(popP, W3('screen', 0.32, Math.max(0.6, 0.95 - (t - 42.3) * 1.6), 0.0), 0, { rz: (t - 42.3) * 4 }); burst('smoke', W3('screen', 0.3, 0.95, 0.0), t, 42.32, 14, { speed: 1.4, spread: 1.2, toward: -0.4, size: 0.05, grav: 2.5, life: 1.0, col: '#fff6d8' }); }
        if (o && t < 43.0) spr('excl', headW(steven).add(V(0.5, 0.5, -0.1)), 0.3);
        c.focus = headW(steven); } },
    // you see it too
    sad: { set: 'screen', cap: 0.86, cam: cams('screen', [mv([1.0, 1.6, 1.7], { r: 160, yaw: Math.PI - 0.24, pitch: 0.2, fov: 40, sy: 0.45 }, [1.0, 1.6, 1.7], { r: 185, yaw: Math.PI - 0.14 })]),
      act(c) { const t = c.t, s = sstep(43.8, 44.6, t); screening(t);
        seat(tip, t, 1.0, 1, { expr: s > 0.5 ? 'sad' : 'neutral', headPitch: -0.04 + 0.12 * s, look: [0, -0.1 + 0.2 * s] });
        holdBoth(tip, rexP, { f: 0.45, dy: -0.6, s: 0.75, yaw: Math.PI / 2 }); rexP.userData.pose({ t, neck: 0.2 * s, jaw: 0.05, arms: 0.3 });
        light(W3('screen', 1.0, 2.0, 0.2), '#cfe0ff', 1.0 + 0.3 * Math.sin(t * 11), 4); c.focus = headW(tip); } },
    // "I think I'm extinct": a little rain cloud, you sink into your seat
    sad2: { set: 'screen', cap: 0.86, cam: cams('screen', [mv([1.0, 1.72, 1.7], { r: 225, yaw: Math.PI + 0.12, pitch: 0.02, fov: 40, sy: 0.52 }, [1.0, 1.68, 1.7], { r: 245, yaw: Math.PI + 0.06 })]),
      act(c) { const t = c.t, k = sstep(45.0, 45.5, t), d = sstep(45.4, 46.2, t); screening(t);
        seat(tip, t, 1.0, 1, { expr: 'sad', dy: 0, headPitch: 0.15, mouth: t < 46.0 ? talkM(t, 0.4) : 0, look: [0, 0.2] }); tip.root.position.y -= 0.12 * d;
        holdBoth(tip, rexP, { f: 0.45, dy: -0.78, s: 0.75, yaw: Math.PI / 2 }); rexP.userData.pose({ t, neck: 0.5 * d, head: 0.2 * d, jaw: 0.05, tailUp: 0.2 * d, arms: 0.5 });
        rainCloud(tip, t, k); light(W3('screen', 1.0, 2.0, 0.2), '#9ab0e0', 0.9, 4); c.focus = headW(tip); } },

    // your puppets are no use now: into the box
    fire: { set: 'studioDim', cap: 0.86, cam: cams('studio', [mv([-0.38, 0.95, 1.6], { d: 4.2, yaw: 0.38, pitch: 0.32, fov: 42, sy: 0.47 }, [-0.38, 0.95, 1.6], { d: 3.8, yaw: 0.26 })]),
      act(c) { const t = c.t, lo = sstep(46.85, 47.3, t), cl = sstep(47.35, 47.65, t), B = W3('studio', -0.35, 0, 1.95);
        place(boxP, B, 0.1); boxP.userData.flaps.forEach((f, i) => { const s = i ? 1 : -1; f.rotation.z = -s * 2.1 * (1 - cl); });
        guy(tip, t, 'studio', -0.4, 1.2, { yaw: 0, expr: 'sad', headPitch: 0.35, look: [0, 0.7], lean: 0.12 + 0.28 * lo });
        if (cl < 0.4) { holdBoth(tip, rexP, { f: 0.5, dy: -0.62 - 0.25 * lo, s: 0.85, yaw: -0.7 }); rexP.position.lerp(B.clone().add(V(0.05, 0.1, 0)), lo); rexP.userData.pose({ t, neck: 0.5, head: 0.3, tailUp: 0.3, arms: 0.6 }); }
        else { reach(tip, -1, B.clone().add(V(-0.18, 0.5, 0))); reach(tip, 1, B.clone().add(V(0.18, 0.5, 0))); }
        burst('smoke', B.clone().add(V(0, 0.45, 0)), t, 47.6, 8, { speed: 0.5, spread: 1.6, size: 0.12, grav: -0.1, life: 0.9, col: '#c8b898', op: 0.6 });
        light(W3('studio', 0.2, 2.75, 1.6), '#ffe0a8', 1.4, 5); c.focus = W3('studio', -0.38, 1.0, 1.6); } },
    // but Spielberg does not fire you: a hand on your shoulder
    fire2: { set: 'studioDim', cap: 0.86, cam: cams('studio', [mv([0.08, 1.4, 1.35], { d: 4.7, yaw: 0.2, pitch: 0.08, fov: 42, sy: 0.5 }, [0.08, 1.4, 1.35], { d: 4.3, yaw: 0.08 })]),
      act(c) { const t = c.t, w = walkTo(t, 48.31, 48.95, [1.9, 2.7], [0.55, 1.45]), up = sstep(49.2, 49.5, t);
        place(boxP, W3('studio', -0.35, 0, 1.95), 0.1);
        guy(tip, t, 'studio', -0.4, 1.2, { yaw: 0.35 * up, expr: up > 0.5 ? 'happy' : 'sad', mouth: up > 0.5 ? 0.3 : 0, headPitch: 0.35 * (1 - up), headYaw: 0.45 * up, look: [0.6 * up, 0.6 * (1 - up)] });
        guy(steven, t, 'studio', w.x, w.z, { face: w.moving ? [0.55, 1.45] : [-0.2, 3.0], walk: w.moving ? 1 : 0, headYaw: w.moving ? 0 : -0.35, expr: 'happy', mouth: t > 49.1 ? talkM(t, 0.7) : 0.15 });
        if (!w.moving) reach(steven, -1, headW(tip).add(V(0.3, -0.55, 0.05)));
        if (t > 49.35 && t < 50.0) spr('heart', headW(tip).add(V(0.35, 0.55 + (t - 49.35) * 0.4, 0)), 0.18 * sstep(49.35, 49.5, t));
        light(W3('studio', 2.0, 2.0, 2.6), '#ffe8c0', 1.6 * sstep(48.31, 48.7, t), 6); c.focus = W3('studio', 0.05, 1.5, 1.3); } },
    // he asks you to teach the computer to move: on the screen, the computer T-rex falls flat on its face
    twist: { set: 'ilm', cap: 0.86, cam: cams('ilm', [{ t1: 51.4, ...mv([2.95, 1.3, -1.6], { d: 4.6, yaw: -0.28, pitch: 0.1, fov: 52, sy: 0.5 }, [2.95, 1.3, -1.6], { d: 4.1, yaw: -0.2 }), ease: 'io' },
      { t1: 52.5, ...mv([2.95, 1.3, -1.6], { d: 4.1, yaw: -0.2, pitch: 0.1, fov: 52, sy: 0.5 }, [3.5, 1.5, -1.45], { d: 2.6, yaw: -0.28, fov: 46 }), ease: 'io' }]),
      act(c) { const t = c.t, fall = sstep(51.55, 51.9, t);
        ilmLife(t); twistD.draw(`t${Math.floor(t * 10)}`, (cx, W, H) => { cx.fillStyle = '#04100a'; cx.fillRect(0, 0, W, H); gridFloor(cx, W, H, 'rgba(90,255,150,0.35)'); cx.save(); cx.translate(W * 0.5, H * 0.86); cx.rotate(fall * 1.45); rexSide(cx, 0, 0, H / 5.2, { mode: 'skin', t: Math.floor(t * 3) / 3, walk: fall ? 0 : 0.6, jaw: fall * 0.5 }); cx.restore(); if (fall > 0.9) { cx.fillStyle = '#ff5a4a'; cx.font = `900 34px ${FONT}`; cx.textAlign = 'center'; cx.fillText('ERROR', W / 2, 40); } scan(cx, W, H); });
        const pt = t > 50.4 && t < 51.3;
        guy(steven, t, 'ilm', 2.25, -1.35, { face: fall > 0.3 ? [2.6, 0.4] : [3.2, -0.4], pose: 'talk', talk: fall > 0.3 ? 0 : 1, headYaw: pt ? 0.6 : 0, expr: fall > 0.5 ? 'shock' : 'happy', mouth: fall > 0.5 ? 0.12 : talkM(t, 0.7) });
        if (pt) reach(steven, 1, W3('ilm', 2.85, 1.12, -2.2));
        guy(tip, t, 'ilm', 3.7, -1.4, { face: fall > 0.2 && t < 51.95 ? [2.75, -1.6] : [2.6, -0.3], expr: t > 52.0 ? 'happy' : fall > 0.5 ? 'smirk' : 'neutral', headYaw: t > 51.95 ? 0.4 : fall > 0.2 ? -0.5 : 0, mouth: t > 52.0 ? 0.3 : 0 });
        if (t > 51.95) spr('bulb', headW(tip).add(V(0.1, 0.62, 0)), 0.26 * sstep(51.95, 52.1, t), { add: false });
        light(W3('ilm', 3.0, 1.1, -1.9), '#6aff9a', 0.7, 3); light(W3('ilm', 3.0, 2.3, 0.2), '#cfe0ff', 1.4, 6); c.focus = t < 52.5 ? W3('ilm', 3.0, 1.3, -1.6) : headW(tip); } },

    // the Dinosaur Input Device: your puppet's skeleton on a stand, covered in sensors, a cable to the computer
    did: { set: 'studio', cap: 0.86, cam: cams('studio', [mv([2.15, 1.25, -1.6], { d: 3.6, yaw: 0.18, pitch: 0.12, fov: 52, sy: 0.55 }, [2.15, 1.25, -1.6], { d: 3.1, yaw: 0.06 })]),
      act(c) { const t = c.t, on = sstep(54.0, 54.25, t);
        place(rexA, DID.clone().add(O.studio), 0); rexA.userData.setMode('metal'); rexA.userData.pose({ t, neck: -0.05, jaw: 0.1 });
        sensors.forEach((s, i) => { s.visible = t > 52.85 + i * 0.25; s.scale.setScalar(sstep(52.85 + i * 0.25, 53.0 + i * 0.25, t)); s.userData.led.material.color.set(on > 0.5 ? '#6aff9a' : '#ff4a3a'); });
        didD.draw(on > 0.5 ? `d${Math.floor(t * 8)}` : 'off', on > 0.5 ? monDraw(t, 'skin', { walk: 0, label: 'DID  ON' }) : (cx, W, H) => { cx.fillStyle = '#0a0e10'; cx.fillRect(0, 0, W, H); });
        guy(tip, t, 'studio', 1.75, -2.2, { face: [1.8, -0.9], expr: on > 0.5 ? 'happy' : 'neutral', mouth: on > 0.5 ? 0.3 : 0, headPitch: 0.2, headYaw: on > 0.5 ? 0.4 : 0, look: [0.2, 0.4], lean: 0.15 });
        reach(tip, 1, t < 53.9 ? DID.clone().add(V(0.04 + 0.04 * Math.sin(t * 6), 0.12, -0.05)) : W3('studio', 2.15, 0.84, -1.85));
        if (t > 54.0 && t < 54.5) for (let i = 0; i < 6; i++) spr('spark', W3('studio', lerp(1.85, 2.6, i / 5), 0.3 + 0.2 * Math.sin(i), lerp(-1.6, -1.8, i / 5)), 0.08, { col: '#9affc8', add: true, rot: t * 8 + i });
        light(W3('studio', 2.6, 1.2, -1.0), '#6aff9a', 0.9 * on, 3); c.focus = W3('studio', 2.0, 1.2, -1.45); } },
    // you move one leg...
    did2: { set: 'studio', cap: 0.86, hand: 0.004, cam: cams('studio', [mv([1.72, 1.3, -1.6], { d: 1.95, yaw: 0.6, pitch: 0.1, fov: 40, sy: 0.62 }, [1.72, 1.3, -1.6], { d: 1.75, yaw: 0.5 })]),
      act(c) { const t = c.t, L = sstep(54.95, 55.45, t);
        place(rexA, DID.clone().add(O.studio), 0); rexA.userData.setMode('metal'); rexA.userData.pose({ t, neck: -0.05, jaw: 0.1, lift: [0, 0.6 * L] }); sensors.forEach((s) => { s.visible = true; s.userData.led.material.color.set('#6aff9a'); });
        guy(tip, t, 'studio', 1.75, -2.2, { face: [1.8, -0.9], lean: 0.2, headPitch: 0.35, look: [0, 0.5] }); rexA.updateMatrixWorld(true); reach(tip, 1, rexA.userData.legs[1].knee.getWorldPosition(V(0, 0, 0)).add(V(0.01, 0.02, -0.04)));
        if (t > 55.3) spr('spark', ankleW(rexA, 1).add(V(0.05, 0.08, 0.05)), 0.04, { col: '#9affc8', add: true, rot: t * 6 });
        didD.draw(`d${Math.floor(t * 8)}`, monDraw(t, 'skin', { walk: 0, label: 'DID  ON', lift: [0, 0.6 * L] })); c.focus = W3('studio', 1.7, 1.15, -1.45); } },
    // ...and the dinosaur in the computer moves its own!
    did3: { set: 'studio', cap: 0.86, cam: cams('studio', [mv([2.2, 1.2, -1.6], { d: 3.1, yaw: 0.32, pitch: 0.03, fov: 52, sy: 0.54 }, [2.2, 1.2, -1.6], { d: 2.8, yaw: 0.24 })]),
      act(c) { const t = c.t, L = 0.6 * (1 - sstep(56.2, 56.6, t)) + 0.8 * sstep(57.5, 57.85, t), ch = t > 57.85;
        place(rexA, DID.clone().add(O.studio), 0); rexA.userData.setMode('metal'); rexA.userData.pose({ t, neck: -0.05, jaw: 0.1, lift: [0, L] }); sensors.forEach((s) => { s.visible = true; s.userData.led.material.color.set('#6aff9a'); });
        guy(tip, t, 'studio', 1.75, -2.2, { face: [1.8, -0.9], lean: ch ? -0.05 : 0.15, headYaw: ch ? 0.7 : 0.3, expr: ch ? 'happy' : 'neutral', mouth: ch ? 0.7 : 0, look: [0.6, 0.2], pose: ch ? 'cheer' : 'idle' });
        if (!ch) reach(tip, 1, ankleW(rexA, 1).add(V(0.03, 0.03, 0.04)));
        didD.draw(`d${Math.floor(t * 8)}`, monDraw(t, 'skin', { walk: 0, label: 'DID  ON', lift: [0, L], jaw: ch ? 0.5 : 0.06 }));
        if (ch) burst('star', W3('studio', 2.69, 1.3, -1.25), t, 57.85, 10, { speed: 1.0, spread: 1.2, toward: 0.5, size: 0.08, grav: 0.6, life: 0.8, col: '#ffd43b' });
        light(W3('studio', 2.6, 1.2, -1.0), '#6aff9a', 0.9, 3); c.focus = W3('studio', 2.3, 1.12, -1.4); } },

    // 1993: the premiere, the marquee
    premiere: { set: 'cinema', cap: 0.86, cam: cams('cinema', [{ pos: [1.4, 6.2, 14.5], to: [0.6, 2.6, 9.0], look: [0, 4.9, -1.7], lookTo: [-0.5, 3.0, 0.0], fov: 44, ease: 'io' }]),
      act(c) { const t = c.t; cinemaLife(t, false); c.focus = W3('cinema', 0, 3.4, 0); } },
    // the top-grossing film in history: sold out, the queue cheers
    premiere2: { set: 'cinema', cap: 0.86, cam: cams('cinema', [{ pos: [0.9, 1.7, 6.2], to: [-1.4, 1.65, 4.8], look: [-2.0, 1.6, 0.6], lookTo: [-3.9, 2.0, -0.5], fov: 46, ease: 'io' }]),
      act(c) { const t = c.t, sold = sstep(62.0, 62.2, t); cinemaLife(t, t > 62.1);
        if (sold > 0) place(soldP, W3('cinema', -4.6, 2.9 - 0.6 * sold + 0.05 * Math.sin((t - 62.0) * 30) * (1 - sstep(62.2, 62.6, t)), -0.55), 0, { rz: 0.08 });
        if (t > 62.8) rainOf('bill', W3('cinema', -1.0, 0, 1.2), t, 22, { w: 7, h: 4, speed: 1.1, size: 0.18 });
        c.focus = W3('cinema', -2.5, 1.5, 0.5); } },
    // and you win the Oscar
    oscar: { set: 'oscar', cap: 0.86, cam: cams('oscar', [{ ...mv([0, SY + 1.5, 0.3], { d: 6.4, yaw: 0.1, pitch: -0.02, fov: 40, sy: 0.5 }, [0, SY + 1.6, 0.3], { d: 5.2, yaw: 0.02 }), ease: 'io' }]),
      act(c) { const t = c.t, up = sstep(64.1, 64.5, t), cf = t > 64.55;
        guy(tipT, t, 'oscar', 0, 0.3, { y: SY, yaw: 0.05, expr: 'happy', mouth: up > 0.5 ? 0.6 : 0.25, pose: up > 0.5 ? 'cheer' : 'idle' });
        if (up > 0.5) { const H = headW(tipT); place(trophyP, H.clone().add(V(-0.32, 0.22, 0.1)), 0); reach(tipT, -1, H.clone().add(V(-0.32, 0.22, 0.1))); } else holdIn(tipT, trophyP, -1, { f: 0.4, r: 0.25, dy: -0.75 + 0.4 * up });
        audience(t, cf); if (cf) rainOf('conf', W3('oscar', 0, SY, 0.8), t, 40, { w: 6, h: 5, speed: 1.2, size: 0.12 });
        spr('glow', W3('oscar', 0, SY + 1.4, 0.4), 2.6, { col: '#fff0c8', add: true, op: 0.25 }); light(W3('oscar', 0, SY + 3, 2.5), '#fff0d0', 2.0, 8); c.focus = headW(tipT); } },
    // and your line?
    end: { set: 'oscar', cap: 0.86, cam: cams('oscar', [mv([0, SY + 1.6, 0.3], { r: 210, yaw: 0.55, pitch: 0.02, fov: 38, sy: 0.5 }, [0, SY + 1.6, 0.3], { r: 230, yaw: 0.45 })]),
      act(c) { const t = c.t; guy(tipT, t, 'oscar', 0, 0.3, { y: SY, yaw: 0.25, expr: 'happy', mouth: 0.2, headYaw: 0.3, headRoll: 0.12 }); holdIn(tipT, trophyP, -1, { f: 0.4, r: 0.25, dy: -0.5 });
        spr('q', headW(tipT).add(V(0.35, 0.6, 0)), 0.28 * sstep(65.35, 65.55, t), { rot: 0.15 }); rainOf('conf', W3('oscar', 0, SY, 0.8), t, 20, { w: 4, h: 4, speed: 1.0, size: 0.1 }); light(W3('oscar', 1.5, SY + 2, 2.0), '#fff0d0', 1.6, 6); c.focus = headW(tipT); } },
    // Spielberg put it in the film: on the jungle set, the clapperboard snaps
    end2: { set: 'jungle', cap: 0.86, cam: cams('jungle', [{ t1: 66.85, ...mv([2.7, 1.45, 5.4], { r: 150, yaw: -2.45, pitch: 0.06, fov: 40, sy: 0.5 }, [2.7, 1.45, 5.4], { r: 165, yaw: -2.6 }), ease: 'io' },
      { t1: 67.94, pos: [-0.2, 1.2, 5.0], to: [-0.15, 1.22, 4.6], look: [0.05, 1.3, 0.2], lookTo: [0.05, 1.32, 0.2], fov: 50, ease: 'io' }]),
      act(c) { const t = c.t; crewLife(t); const cl = sstep(67.05, 67.15, t);
        guy(steven, t, 'jungle', 2.7, 5.4, { face: [0, 0], y: seatY(steven, 0.54), sit: 1, expr: t > 66.4 ? 'smirk' : 'happy', mouth: t > 66.4 ? 0 : 0.3, headPitch: 0.1, look: [0.3, 0.3] }); holdIn(steven, sketchP, -1, { f: 0.38, r: 0.15, dy: -0.72, rx: -1.0, s: 0.7 });
        guy(actA, t, 'jungle', -0.5, 0, { face: [0.7, 4.6], expr: 'neutral' }); guy(actB, t, 'jungle', 0.6, 0.4, { face: [0.7, 4.6], expr: 'neutral' });
        guy(crew[0], t, 'jungle', 0.95, 2.35, { face: [-0.6, 2.7], pose: 'idle' }); const q = W3('jungle', 0.3, 0.98, 2.45); place(clapJ, q, 0); reach(crew[0], 1, q.clone().add(V(0.12, -0.08, 0))); clapJ.userData.stick.rotation.z = 0.5 * (1 - cl);
        if (t > 67.15 && t < 67.4) spr('star', q.clone().add(V(-0.1, 0.3, 0.05)), 0.14, { col: '#ffffff' });
        c.focus = t < 66.85 ? headW(steven) : q; } },
    // a scientist says "I think we're out of a job"...
    end3: { set: 'jungle', cap: 0.86, cam: cams('jungle', [mv([-0.5, 1.6, 0], { r: 175, yaw: 0.04, pitch: 0.06, fov: 34, sy: 0.48 }, [-0.5, 1.6, 0], { r: 205, yaw: -0.02 })]),
      act(c) { const t = c.t; crewLife(t); guy(steven, t, 'jungle', 2.7, 5.4, { face: [0, 0], y: seatY(steven, 0.54), sit: 1, expr: 'happy' });
        guy(actA, t, 'jungle', -0.5, 0, { face: [0.7, 4.6], headYaw: -0.35, headPitch: -0.12, expr: t > 69.2 ? 'sad' : 'shock', mouth: t > 68.45 && t < 70.6 ? talkM(t, 0.7) : t < 69.2 ? 0.1 : 0, look: [-0.4, -0.2], pose: t > 69.4 ? 'shrug' : 'idle' });
        guy(actB, t, 'jungle', 0.6, 0.4, { face: [-2.0, -2.0], expr: 'neutral' }); c.focus = headW(actA); } },
    // ...and the other one replies:
    end4: { set: 'jungle', cap: 0.86, cam: cams('jungle', [mv([0.6, 1.6, 0.4], { r: 195, yaw: -0.62, pitch: 0.04, fov: 38, sy: 0.48 }, [0.6, 1.6, 0.4], { r: 220, yaw: -0.52 })]),
      act(c) { const t = c.t, tn = sstep(71.3, 71.7, t); crewLife(t);
        guy(actB, t, 'jungle', 0.6, 0.4, { yaw: lerp(yawTo(0.6, 0.4, -2, -2), yawTo(0.6, 0.4, -1.2, 2.4), tn), expr: tn > 0.5 ? 'smirk' : 'neutral', headYaw: -0.35 * tn, headPitch: -0.05 * tn, look: [-0.5 * tn, 0] });
        guy(actA, t, 'jungle', -0.5, 0, { face: [0.7, 4.6], headYaw: -0.35, expr: 'sad', pose: 'shrug' }); c.focus = headW(actB); } },
    // "Extinct, you mean": then you, behind the camera, laughing, your T-rex in your hands
    end5: { set: 'jungle', cap: 0.86, cam: cams('jungle', [{ t1: 73.95, ...mv([0.6, 1.6, 0.4], { r: 215, yaw: -0.45, pitch: 0.04, fov: 38, sy: 0.48 }, [0.6, 1.6, 0.4], { r: 232, yaw: -0.38 }), ease: 'io' },
      { t1: 74.5, ...mv([0.6, 1.6, 0.4], { r: 232, yaw: -0.38, pitch: 0.04, fov: 38, sy: 0.48 }, [3.05, 1.5, 5.2], { d: 4.3, yaw: -2.56, pitch: 0.06, fov: 48, sy: 0.5 }), ease: 'io' },
      { t1: 75.7, ...mv([3.05, 1.5, 5.2], { d: 4.3, yaw: -2.56, pitch: 0.06, fov: 48, sy: 0.5 }, [3.2, 1.48, 5.1], { d: 3.7, yaw: -2.62 }), ease: 'out' }]),
      act(c) { const t = c.t, lol = t > 73.9; crewLife(t);
        guy(actB, t, 'jungle', 0.6, 0.4, { face: [-1.2, 2.4], headYaw: -0.3, expr: 'smirk', mouth: t < 73.9 ? talkM(t, 0.6) : 0, look: [0.3, 0] }); guy(actA, t, 'jungle', -0.5, 0, { face: [0.6, 0.4], expr: 'sad' });
        guy(steven, t, 'jungle', 2.7, 5.4, { face: [0.75, 1.7], y: seatY(steven, 0.54), sit: 1, expr: lol ? 'happy' : 'smirk', mouth: lol ? 0.6 + 0.2 * Math.sin(t * 14) : 0, headRoll: lol ? 0.1 * Math.sin(t * 9) : 0 });
        guy(tip, t, 'jungle', 3.45, 4.95, { face: [0.75, 1.7], expr: lol ? 'happy' : 'smirk', mouth: lol ? 0.7 + 0.2 * Math.sin(t * 13) : 0, headYaw: lol ? -0.25 : 0, headRoll: lol ? 0.12 * Math.sin(t * 10) : 0, lean: lol ? -0.08 : 0 });
        holdBoth(tip, rexP, { f: 0.5, dy: -0.58, s: 0.8, yaw: -0.9 }); const w = sstep(74.6, 74.9, t) * (1 - sstep(75.3, 75.55, t));
        rexP.userData.pose({ t, neck: -0.25 * w, neckYaw: 0.5 * w, headYaw: 0.5 * w, headRoll: -0.2 * w, jaw: 0.65 * w, arms: -0.5 * w });
        if (t > 73.95 && t < 74.5) c.blur = 0.05 * Math.sin(Math.PI * (t - 73.95) / 0.55); c.focus = t < 74.2 ? headW(actB) : headW(tip); } },
  };

  // ---------------------------------------------------------------- per-set life
  function ilmLife(t) { rackLeds.forEach((l, i) => { l.visible = Math.sin(t * (3 + (i % 5)) + i * 1.7) > -0.3; }); }

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { tip, rexP, rexA, rexC, people },
    frame(t) {
      nSpr = 0; nLight = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); s.scale.set(1, 1, 1); }
      for (const L of LIGHTS) L.intensity = 0;
      for (const p of props) { p.visible = false; p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      for (const p of people) { p.root.rotation.order = 'XYZ'; p.root.rotation.set(0, p.root.rotation.y, 0); p.torso.rotation.x = 0; if (p.headMesh.userData.c0) p.headMesh.material.color.copy(p.headMesh.userData.c0); }
      rexP.userData.setMode('puppet'); rexP.userData.pose({ t }); rexA.userData.pose({ t }); rexC.userData.pose({ t });
      sensors.forEach((s) => { s.visible = false; s.scale.setScalar(1); });
      jcrew.visible = true; clapJ.userData.stick.rotation.z = 0; boxP.userData.flaps.forEach((f) => { f.rotation.z = 0; });
      calD.draw('m0', calDraw(0)); screenD.draw('idle', screenDraw(0)); monD.draw('idle', monDraw(0, 'wire', { walk: 0 })); didD.draw('off', (cx, W, H) => { cx.fillStyle = '#0a0e10'; cx.fillRect(0, 0, W, H); });
      stripD.draw('f0', stripDraw(0)); twistD.draw('t0', monDraw(0, 'skin', { walk: 0 }));
      fcam.userData.reels.forEach((r) => { r.rotation.x = 0; }); scBeam.material.opacity = 0.1;
      boom.position.copy(W3('jungle', 1.6, 2.7, 1.0)); boom.rotation.set(0, 0.9, -0.1); lamps.forEach((l) => { l.visible = true; });
    },
  };
}
