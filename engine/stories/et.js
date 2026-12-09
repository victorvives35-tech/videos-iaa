// "Los caramelos de E.T." (1982). Sets, cast, shots and cards for videos/et.txt. In the autumn of 1981, for the scene where
// the boy lures the creature with a trail of sweets, the production asked Mars to use M&M's and Mars said no (why is not
// clear: some say they wanted to read the script first and the director would not show it; others that they feared the
// creature would scare children). The offer went to Hershey, which said yes with Reese's Pieces: it paid nothing to appear
// but promised about a million dollars of advertising tied to the film. It opened in June 1982 and the sales jumped (Time:
// +65 %; others say they tripled). In the novel of the film the sweets are still M&M's.
// Told in the second person from you2 on (you are a Hershey executive). Nothing from the film is shown: no creature, no
// music, no likeness, no logo, no bike. Generic toons: a small round lavender alien with two antennae; a boy in a denim
// jacket; sweets without letters (red/green/blue/yellow = the ones Mars made; orange/yellow/brown = Hershey's); bags with no
// brand. Sets: a Californian backyard at night (with the night shoot), the production office, the Mars office and its
// boardroom, your office (and an ad studio), the factory (line and loading dock), a cinema street at night and its hall,
// a sweet shop and a bookshop, all in 1981-82. Built on the new engine (people.js, shot.js, rig.js, cine).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { makeCamera } from '../shot.js';
import { people } from '../people.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const pulse = (t, a, b, e = 0.12) => sstep(a, a + e, t) * (1 - sstep(b - e, b, t));
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const box = F.box;
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 24) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, { cast: false }); m.position.set(x, y, z); return m; };
const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, typeof col === 'string' ? toonMat(col) : col); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m; };
const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006) => { const m = mesh(new THREE.SphereGeometry(r, 16, 12), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const FONT = '"DejaVu Sans", sans-serif', SERIF = '"DejaVu Serif", serif';
const PI = Math.PI;

// the sweets: Hershey's (orange, yellow, brown) and the ones Mars made (red, green, blue, yellow), never with a letter
const HER = ['#f07a1e', '#f2c230', '#6a3a1e'];
const MMC = ['#d8322a', '#2a9a4a', '#2a6ad8', '#f2d02a'];

// ---------------------------------------------------------------- people (1981-82, generic toons, no likeness)
const SK = '#f2efe8', HAND = '#f0e2cf', WSK = '#f0d2b4', KSK = '#f6dcc4';
const dress = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#2a2420', outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', tie: o.tie,
  hair: o.hair, mop: o.mop, mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: o.flare,
  blush: o.blush || '#e8a0a0', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket, belt: o.belt });
const hood = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: null, glasses: o.glasses, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090', mustache: o.mustache, shortBeard: o.shortBeard });
const PAL = {
  // the boy of the film's story: ten years old, a denim jacket (never a red sweatshirt)
  kid: dress('#4f74a8', '#2f3a52', { skin: KSK, mop: '#8a5a2e', boot: '#eeeeea', button: '#c8b890', pocket: '#43669a' }),
  // the director: beard, glasses and a cap (a generic toon)
  director: dress('#6a4a32', '#3a4660', { mop: '#2e2218', shortBeard: '#2e2218', glasses: '#1e1e1e', style: 'cap', hat: '#2a4a8a', trim: '#1a2e5a', button: '#2a2018', pocket: '#5a3e2a' }),
  // the producer: a 1980s woman, curly hair (curls added below), a pink jacket with shoulder pads
  producer: dress('#d47a9c', '#3a3444', { skin: WSK, mop: '#8a3e1e', skirt: '#3a3444', skirtLen: 0.46, button: '#f4f0e4', blush: '#f0a0a8' }),
  // the Mars executive: grey suit, tie, slicked hair
  mars: dress('#7c8088', '#565a62', { outfit: 'suit', tie: '#2a3a6a', mop: '#141418', boot: '#111111' }),
  board0: dress('#2a3450', '#1e2438', { outfit: 'suit', tie: '#a8322a', mop: '#a8a8a8', glasses: '#2a2a2a', boot: '#111111' }),
  board1: dress('#5a4a3a', '#3e3228', { outfit: 'suit', tie: '#c8a040', hair: '#8a8a8a', mustache: '#8a8a8a', boot: '#111111', skin: WSK }),
  board2: dress('#7a2a3a', '#2e2a34', { bob: '#c8a060', skirt: '#2e2a34', skirtLen: 0.46, button: '#e8d8a0' }),
  // you: a Hershey executive in 1981, a brown suit, a moustache, big glasses
  you: dress('#7a5232', '#5a3a22', { outfit: 'suit', tie: '#d0a030', skin: WSK, mop: '#5a3a24', mustache: '#4a2e1a', glasses: '#2a2a2a', boot: '#3a2a1e' }),
  crew0: dress('#a83a3a', '#3a4660', { mop: '#3a2a1e', style: 'cap', hat: '#2a2a30', trim: '#1a1a20', pocket: '#8a2a2a' }),
  crew1: hood('#3a6a4a', '#3a3a44', { mop: '#c8903a', shortBeard: '#c8903a' }),
  crew2: dress('#e8c050', '#3a4660', { bob: '#2a1e14', button: '#e8e4dc', skin: WSK }),
  worker0: dress('#f4f4f0', '#3a3a4a', { style: 'cap', hat: '#f8f8f4', trim: '#d8d8d0', mop: '#5a3a22', button: '#c8c8c0' }),
  worker1: dress('#f4f4f0', '#3a3a4a', { bob: '#2a1e14', button: '#c8c8c0', skin: WSK }),
  actorKid: dress('#f0b030', '#2f3a52', { skin: KSK, mop: '#e8c070', boot: '#eeeeea', button: '#f4f0e4' }),
  cashier: dress('#5ab0a0', '#3a3a4a', { skin: WSK, bob: '#a83a22', glasses: '#8a3a5a', button: '#f4f0e4', skirt: '#3a3a4a', skirtLen: 0.46 }),
};
// the public in 1982: windbreakers, polo shirts, big hair, caps
const PUB = [
  hood('#3ab0c8', '#2a2a3a', { mop: '#2a1e14', style: 'cap', hat: '#f0d040', trim: '#c8a020', skin: KSK }),
  dress('#e86a9a', '#2e2e3a', { bob: '#3a2a1a', skin: WSK, skirt: '#2e2e3a' }),
  dress('#f0d040', '#3a4a8a', { mop: '#8a5a2e', mustache: '#6a4a2a' }),
  hood('#7a3ab8', '#2a2a3a', { mop: '#1a1410' }),
  dress('#e8e0cc', '#3a4a8a', { mop: '#c8a060', glasses: '#2a2a2a', skin: WSK }),
  hood('#e8582a', '#2a2a3a', { bob: '#e8c070' }),
  dress('#3a8a5a', '#3a3a44', { hair: '#5a4a3a', mustache: '#5a4a3a', glasses: '#2a2a2a' }),
  dress('#2a4a8a', '#c8c0a8', { bob: '#1a1410', skirt: '#c8c0a8', skin: WSK }),
];
const PUBS = [0.68, 0.96, 1.02, 0.98, 1.0, 0.94, 1.03, 0.95];
// children in the sweet shop (one of them later in the bookshop)
const SKIDS = [
  dress('#e8b030', '#3a5a8a', { skin: KSK, mop: '#3a2a1e', boot: '#eeeeea' }),
  hood('#3a8ad8', '#2f3a52', { mop: '#c87a3a', style: 'cap', hat: '#c8322a', trim: '#8a2a1e', skin: KSK, boot: '#eeeeea' }),
  dress('#e86aa8', '#3a3a5a', { bob: '#5a3a1e', skin: KSK, boot: '#eeeeea' }),
];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.red { background: #ff5a4a; color: #fff; }
.sc.loc i.blue { background: #4a8aff; color: #fff; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 92px; -webkit-text-stroke-width: 17px; }
.sc.loc b.or { color: #ff9a3a; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 112px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 14px; font-size: 74px; color: #ffd43b; letter-spacing: -1px; -webkit-text-stroke-width: 15px; }
`;
const CARDS = {
  hook: { html: `<i class="red">E.T. · 1982</i><b class="sm or">LOS CARAMELOS</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slam', rot: -4, hold: true, dur: 3.15 },
  title: { html: `<div class="yr">OTOÑO DE 1981</div><div class="tt">EL RODAJE<b>CALIFORNIA</b></div>`, cls: 'title', style: 'left:0; top:96px; width:1080px', anim: 'pop', delay: 0.05 },
  deal: { html: `<i>EL TRATO</i><b class="sm">0 $ POR SALIR</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slam', rot: -3 },
  sales: { html: `<i class="blue">VERANO DE 1982</i><b class="sm or">¡VENTAS!</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slide' },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function stroked(c, s, x, y, size, col, sw = 10, font = FONT) { c.font = `900 ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
const lines = (c, x0, y0, w, n, gap, col = '#c8c8c0', th = 5, seed = 1) => { c.fillStyle = col; for (let i = 0; i < n; i++) c.fillRect(x0, y0 + i * gap, w * (0.55 + 0.45 * hash(i, seed)), th); };
const grassDraw = (c, W, H) => { c.fillStyle = '#3a5832'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H; c.strokeStyle = ['rgba(20,40,20,0.5)', 'rgba(90,130,70,0.35)', 'rgba(40,70,40,0.5)'][i % 3]; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (hash(i, 3) - 0.5) * 6, y - 6 - hash(i, 4) * 8); c.stroke(); } };
const plankDraw = (base, n = 8) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { c.fillStyle = `rgba(0,0,0,${0.04 + 0.08 * hash(i, 5)})`; c.fillRect(i * W / n, 0, W / n - 3, H); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect((i + 1) * W / n - 3, 0, 3, H); }
  c.strokeStyle = 'rgba(30,18,8,0.18)'; c.lineWidth = 1.5; for (let k = 0; k < 30; k++) { const x = hash(k, 7) * W; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 4, H * 0.3, x - 4, H * 0.6, x + 2, H); c.stroke(); } };
const sidingDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.14)'; for (let y = 0; y < H; y += 26) c.fillRect(0, y, W, 3); c.fillStyle = 'rgba(255,255,255,0.06)'; for (let y = 4; y < H; y += 26) c.fillRect(0, y, W, 2); };
const shingleDraw = (c, W, H) => { c.fillStyle = '#4a3e3a'; c.fillRect(0, 0, W, H); for (let r = 0; r < 16; r++) for (let k = 0; k < 9; k++) { c.fillStyle = `rgba(${20 + 30 * hash(r, k)},${16 + 20 * hash(k, r)},16,0.35)`; c.fillRect(k * 30 + (r % 2) * 15, r * 16, 28, 14); } };
// a page of script, a storyboard card (pencil sketches of nothing from the film), the director's chair, the slate
const scriptDraw = (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); letter(c, 'GUION', W / 2, H * 0.12, H * 0.08, '#1a1a1a', MONO_F(), 700);
  lines(c, W * 0.12, H * 0.24, W * 0.76, 14, H * 0.05, '#9a9a96', 4, 3); c.fillStyle = '#c8322a'; c.fillRect(W * 0.7, H * 0.88, W * 0.2, 6); };
function MONO_F() { return '"DejaVu Sans Mono", monospace'; }
const storyDraw = (seed) => (c, W, H) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a2a'; c.lineWidth = 4; c.strokeRect(12, 12, W - 24, H * 0.7);
  c.strokeStyle = 'rgba(40,40,40,0.75)'; c.lineWidth = 3; const k = seed % 6, x0 = 12, y0 = 12, w = W - 24, h = H * 0.7;
  c.beginPath(); c.moveTo(x0, y0 + h * 0.72); c.lineTo(x0 + w, y0 + h * 0.72); c.stroke();
  if (k === 0) { c.strokeRect(x0 + w * 0.2, y0 + h * 0.38, w * 0.45, h * 0.34); c.beginPath(); c.moveTo(x0 + w * 0.15, y0 + h * 0.4); c.lineTo(x0 + w * 0.42, y0 + h * 0.18); c.lineTo(x0 + w * 0.7, y0 + h * 0.4); c.stroke(); }
  else if (k === 1) { for (let i = 0; i < 5; i++) { const x = x0 + w * (0.12 + i * 0.18); c.beginPath(); c.moveTo(x, y0 + h * 0.72); c.lineTo(x + w * 0.07, y0 + h * 0.2); c.lineTo(x + w * 0.14, y0 + h * 0.72); c.stroke(); } }
  else if (k === 2) { c.beginPath(); c.arc(x0 + w * 0.45, y0 + h * 0.35, h * 0.1, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x0 + w * 0.45, y0 + h * 0.45); c.lineTo(x0 + w * 0.45, y0 + h * 0.62); c.moveTo(x0 + w * 0.45, y0 + h * 0.5); c.lineTo(x0 + w * 0.72, y0 + h * 0.4); c.stroke();
    c.fillStyle = 'rgba(40,40,40,0.18)'; c.beginPath(); c.moveTo(x0 + w * 0.72, y0 + h * 0.4); c.lineTo(x0 + w, y0 + h * 0.2); c.lineTo(x0 + w, y0 + h * 0.62); c.fill(); }
  else if (k === 3) { c.strokeRect(x0 + w * 0.3, y0 + h * 0.3, w * 0.4, h * 0.42); c.strokeRect(x0 + w * 0.42, y0 + h * 0.42, w * 0.16, h * 0.3); }
  else if (k === 4) { for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x0 + w * (0.1 + i * 0.1), y0 + h * (0.78 - 0.02 * i), 4, 0, 7); c.stroke(); } c.beginPath(); c.arc(x0 + w * 0.8, y0 + h * 0.22, h * 0.09, 0, 7); c.stroke(); }
  else { c.beginPath(); c.arc(x0 + w * 0.5, y0 + h * 0.36, h * 0.16, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x0 + w * 0.2, y0 + h * 0.66); c.quadraticCurveTo(x0 + w * 0.5, y0 + h * 0.5, x0 + w * 0.8, y0 + h * 0.66); c.stroke(); }
  lines(c, 22, H * 0.78, W - 44, 3, H * 0.06, '#8a8a86', 3, seed + 3); };
const clapDraw = (l1, l2, l3) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(8, 8, W - 16, H - 16);
  c.beginPath(); c.moveTo(8, H * 0.4); c.lineTo(W - 8, H * 0.4); c.moveTo(W / 2, H * 0.4); c.lineTo(W / 2, H - 8); c.stroke();
  letter(c, l1, W / 2, H * 0.22, H * 0.15, '#ffffff'); letter(c, l2, W / 4, H * 0.7, H * 0.14, '#ffffff'); letter(c, l3, W * 0.75, H * 0.7, H * 0.14, '#ffffff'); };
const chairDraw = (s) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); letter(c, s, W / 2, H / 2 + 3, H * 0.46, '#ffffff'); };
// the views through the windows: California palms (the production office), a city skyline (Mars), the chocolate factory
// with its chimneys and drifting smoke (your office; k moves the smoke)
const palmsDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a90e0'); g.addColorStop(0.7, '#bfe0f4'); g.addColorStop(1, '#f4ead0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#b8b48a'; c.beginPath(); c.moveTo(0, H * 0.72); for (let x = 0; x <= W; x += W / 10) c.lineTo(x, H * (0.6 + 0.08 * Math.sin(x * 0.02))); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = '#e8dcc0'; c.fillRect(W * 0.55, H * 0.66, W * 0.3, H * 0.2); c.fillStyle = '#b86a4a'; c.beginPath(); c.moveTo(W * 0.53, H * 0.67); c.lineTo(W * 0.7, H * 0.58); c.lineTo(W * 0.87, H * 0.67); c.fill();
  for (const [x, h] of [[0.18, 0.55], [0.34, 0.42], [0.9, 0.5]]) { c.strokeStyle = '#6a5a3a'; c.lineWidth = 7; c.beginPath(); c.moveTo(W * x, H); c.quadraticCurveTo(W * (x + 0.03), H * (1 - h / 2), W * (x + 0.02), H * (1 - h)); c.stroke();
    c.strokeStyle = '#2e6a3a'; c.lineWidth = 9; for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; c.beginPath(); c.moveTo(W * (x + 0.02), H * (1 - h)); c.quadraticCurveTo(W * (x + 0.02) + Math.cos(a) * 40, H * (1 - h) - 22, W * (x + 0.02) + Math.cos(a) * 70, H * (1 - h) + Math.abs(Math.sin(a)) * 30 + 10); c.stroke(); } } };
const cityDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a8ad0'); g.addColorStop(1, '#d8e6f0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  let x = 0; let i = 0; while (x < W) { const bw = 40 + hash(i, 1) * 60, bh = H * (0.3 + hash(i, 2) * 0.55); c.fillStyle = ['#7a8aa0', '#8a96a8', '#6a7a90'][i % 3]; c.fillRect(x, H - bh, bw, bh);
    c.fillStyle = 'rgba(230,240,250,0.5)'; for (let yy = H - bh + 8; yy < H - 6; yy += 14) for (let xx = x + 5; xx < x + bw - 8; xx += 11) c.fillRect(xx, yy, 6, 7); x += bw + 3; i++; } };
const factoryDraw = (k) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a92d8'); g.addColorStop(0.75, '#cfe2f0'); g.addColorStop(1, '#e8e0c8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#9ab08a'; c.beginPath(); c.moveTo(0, H * 0.7); for (let x = 0; x <= W; x += W / 8) c.lineTo(x, H * (0.62 + 0.05 * Math.sin(x * 0.03 + 1))); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  // chimneys and smoke
  const ch = [[0.22, 0.12], [0.36, 0.18], [0.71, 0.1]];
  for (const [x, top] of ch) { c.fillStyle = '#8a3a2a'; c.fillRect(W * x - 12, H * top, 24, H * 0.6); c.fillStyle = '#6a2a1e'; c.fillRect(W * x - 15, H * top, 30, 10); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(W * x - 12, H * (top + 0.08), 24, 6);
    for (let i = 0; i < 6; i++) { const u = ((k + i / 6) % 1), r = 10 + 26 * u; c.fillStyle = `rgba(236,236,240,${0.75 * (1 - u)})`; c.beginPath(); c.arc(W * x + 60 * u + 8 * Math.sin(i), H * top - 10 - 120 * u, r, 0, 7); c.fill(); } }
  // the long brick factory with rows of windows
  c.fillStyle = '#a8503a'; c.fillRect(0, H * 0.5, W, H * 0.32); c.fillStyle = '#8a3e2e'; c.fillRect(0, H * 0.5, W, 10);
  c.fillStyle = '#f4e8c8'; for (let r = 0; r < 3; r++) for (let i = 0; i < 18; i++) c.fillRect(12 + i * W / 18, H * (0.55 + r * 0.085), W / 18 - 20, H * 0.05);
  c.fillStyle = '#c8b8a0'; c.fillRect(W * 0.82, H * 0.24, 10, H * 0.26); c.fillStyle = '#d8d0c0'; c.beginPath(); c.ellipse(W * 0.84, H * 0.24, 40, 30, 0, 0, 7); c.fill(); c.fillStyle = '#7a4a2a'; letter(c, 'CHOCOLATE', W * 0.5, H * 0.535, H * 0.035, '#f4e8c8');
  c.fillStyle = '#6a6a62'; c.fillRect(0, H * 0.82, W, H * 0.18); c.fillStyle = '#3a6a3a'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(i * W / 11, H * 0.84, 22, 0, 7); c.fill(); } };
// the boardroom easel: a cover sheet and the sketch of a creature (generic: a round head, big eyes, two antennae) that
// makes a small child cry
const coverDraw = (c, W, H) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, W, H); letter(c, 'CONFIDENCIAL', W / 2, H * 0.4, H * 0.09, '#c8322a'); lines(c, W * 0.2, H * 0.55, W * 0.6, 4, H * 0.06, '#9a9a96', 5, 9); };
const sketchDraw = (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a2e'; c.lineWidth = 6; c.lineCap = 'round';
  const cx = W * 0.4, cy = H * 0.4; c.beginPath(); c.arc(cx, cy, H * 0.17, 0, 7); c.stroke();
  c.fillStyle = '#1a1a1e'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * H * 0.07, cy - H * 0.01, H * 0.045, H * 0.065, s * 0.3, 0, 7); c.fill(); }
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * H * 0.06, cy - H * 0.16); c.lineTo(cx + s * H * 0.12, cy - H * 0.3); c.stroke(); c.beginPath(); c.arc(cx + s * H * 0.12, cy - H * 0.31, H * 0.025, 0, 7); c.stroke(); }
  c.beginPath(); c.ellipse(cx, cy + H * 0.3, H * 0.12, H * 0.14, 0, 0, 7); c.stroke();
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * H * 0.1, cy + H * 0.24); c.lineTo(cx + s * H * 0.2, cy + H * 0.36); c.stroke(); }
  const kx = W * 0.8, ky = H * 0.62; c.beginPath(); c.arc(kx, ky, H * 0.07, 0, 7); c.stroke(); c.beginPath(); c.moveTo(kx, ky + H * 0.07); c.lineTo(kx, ky + H * 0.2); c.moveTo(kx - H * 0.06, ky + H * 0.12); c.lineTo(kx + H * 0.06, ky + H * 0.12); c.stroke();
  c.fillStyle = '#4a8ad8'; for (const s of [-1, 1]) { c.beginPath(); c.arc(kx + s * H * 0.025, ky + H * 0.02, 5, 0, 7); c.fill(); } c.beginPath(); c.arc(kx, ky + H * 0.035, H * 0.02, PI, 2 * PI); c.stroke();
  c.strokeStyle = '#c8322a'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(kx - H * 0.1 + i * H * 0.09, ky - H * 0.12); c.lineTo(kx - H * 0.12 + i * H * 0.1, ky - H * 0.2); c.stroke(); }
  letter(c, 'BOCETO', W * 0.18, H * 0.9, H * 0.05, '#6a6a66', FONT, 700); };
// your contract (k: how much of the signature is drawn), the name plate, the orange bag (no brand), the ad posters, the
// starry backdrop of the ad studio, the rising chart
const contractDraw = (k, hl = 0) => (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); letter(c, 'CONTRATO', W / 2, H * 0.09, H * 0.065, '#1a1a1a', SERIF, 900);
  lines(c, W * 0.1, H * 0.18, W * 0.8, 5, H * 0.045, '#a8a8a2', 4, 11);
  c.fillStyle = '#1a1a1a'; c.font = `800 ${H * 0.034}px ${FONT}`; c.textAlign = 'left'; c.fillText('SALIR EN LA PELÍCULA:', W * 0.1, H * 0.46); c.textAlign = 'right'; c.fillStyle = '#2a8a3a'; c.font = `900 ${H * 0.05}px ${FONT}`; c.fillText('0 $', W * 0.9, H * 0.465);
  c.fillStyle = '#1a1a1a'; c.textAlign = 'left'; c.font = `800 ${H * 0.034}px ${FONT}`; c.fillText('PUBLICIDAD:', W * 0.1, H * 0.54); c.textAlign = 'right'; c.fillStyle = '#c8322a'; c.font = `900 ${H * 0.04}px ${FONT}`; c.fillText('1.000.000 $', W * 0.9, H * 0.545);
  if (hl > 0) { c.strokeStyle = '#2a9a3a'; c.lineWidth = 5; c.beginPath(); c.ellipse(W * 0.84, H * 0.448, W * 0.1, H * 0.04, -0.1, -PI / 2, -PI / 2 + 2 * PI * hl); c.stroke(); }
  lines(c, W * 0.1, H * 0.62, W * 0.8, 3, H * 0.045, '#a8a8a2', 4, 13); c.fillStyle = '#5a5a56'; c.fillRect(W * 0.45, H * 0.88, W * 0.45, 3);
  if (k > 0) { c.strokeStyle = '#1a3a8a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); const n = Math.floor(60 * k); for (let i = 0; i <= n; i++) { const u = i / 60; const x = W * (0.47 + 0.4 * u), y = H * (0.86 - 0.035 * Math.sin(u * 23) - 0.02 * Math.sin(u * 7)); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } };
const nameDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e8c868'); g.addColorStop(1, '#b88a30'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = '#7a5a1a'; c.lineWidth = 6; c.strokeRect(5, 5, W - 10, H - 10); letter(c, 'DIRECTIVO', W / 2, H / 2 + 2, H * 0.5, '#3a2a0a', SERIF, 900); };
const candyDots = (c, cx, cy, n, r, cols, seed = 1) => { for (let i = 0; i < n; i++) { const a = hash(i, seed) * PI * 2, d = Math.sqrt(hash(i, seed + 1)) * r; c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, 9, 6, a, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 2; c.stroke(); } };
const bagDraw = (c, W, H) => { c.fillStyle = '#f07a1e'; c.fillRect(0, 0, W, H); c.fillStyle = '#5a2e14'; c.fillRect(0, 0, W, H * 0.16); c.fillStyle = '#ffd43b';
  c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2, r = i % 2 ? W * 0.26 : W * 0.36; c.lineTo(W / 2 + Math.cos(a) * r, H * 0.55 + Math.sin(a) * r); } c.fill();
  candyDots(c, W / 2, H * 0.58, 16, W * 0.2, HER, 3); stroked(c, 'CARAMELOS', W / 2, H * 0.3, H * 0.09, '#ffffff', 10); letter(c, 'DE CACAHUETE', W / 2, H * 0.88, H * 0.06, '#5a2e14', FONT, 900); };
const adDraw = (seed) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1638'); g.addColorStop(1, '#3a2a6a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff6d8'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(W * hash(i, seed), H * 0.7 * hash(i, seed + 2), 1.5 + 2.5 * hash(i, 4), 0, 7); c.fill(); }
  c.save(); c.translate(W * 0.5, H * 0.56); c.rotate(-0.1); c.fillStyle = '#f07a1e'; c.fillRect(-W * 0.22, -H * 0.2, W * 0.44, H * 0.42); c.fillStyle = '#5a2e14'; c.fillRect(-W * 0.22, -H * 0.2, W * 0.44, H * 0.06); candyDots(c, 0, H * 0.04, 10, W * 0.12, HER, 5); c.restore();
  stroked(c, seed % 2 ? '¡EL DULCE' : '¡NUEVOS', W / 2, H * 0.12, H * 0.08, '#ffd43b', 10); stroked(c, seed % 2 ? 'DEL VERANO!' : 'CARAMELOS!', W / 2, H * 0.22, H * 0.08, '#ffd43b', 10);
  candyDots(c, W * 0.2, H * 0.9, 6, 40, HER, 7); candyDots(c, W * 0.8, H * 0.9, 6, 40, HER, 9); };
const starsDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0e2e'); g.addColorStop(1, '#2a1e5a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,250,230,${0.5 + 0.5 * hash(i, 3)})`; c.beginPath(); c.arc(W * hash(i, 1), H * hash(i, 2), 1 + 2.5 * hash(i, 4), 0, 7); c.fill(); }
  c.fillStyle = '#e8a05a'; c.beginPath(); c.arc(W * 0.78, H * 0.3, H * 0.12, 0, 7); c.fill(); c.strokeStyle = '#f4d8a0'; c.lineWidth = 9; c.beginPath(); c.ellipse(W * 0.78, H * 0.3, H * 0.22, H * 0.05, -0.3, 0, 7); c.stroke();
  for (const [x, y, r] of [[0.15, 0.2, 26], [0.4, 0.12, 18], [0.6, 0.4, 14]]) { c.fillStyle = '#ffe680'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 - PI / 2, rr = i % 2 ? r * 0.45 : r; c.lineTo(W * x + Math.cos(a) * rr, H * y + Math.sin(a) * rr); } c.fill(); } };
const chartDraw = (k) => (c, W, H) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, W, H); letter(c, 'VENTAS', W / 2, H * 0.08, H * 0.07, '#3a3a3a', FONT, 900);
  const x0 = W * 0.1, x1 = W * 0.92, y0 = H * 0.86, y1 = H * 0.18; c.strokeStyle = '#3a3a3a'; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, y1); c.lineTo(x0, y0); c.lineTo(x1, y0); c.stroke();
  const f = (u) => 0.12 + 0.1 * u + (u > 0.45 ? 0.75 * Math.pow((u - 0.45) / 0.55, 1.6) : 0) + 0.02 * Math.sin(u * 30);
  c.strokeStyle = '#f07a1e'; c.lineWidth = 12; c.lineJoin = 'round'; c.beginPath(); const n = Math.max(1, Math.floor(40 * k)); for (let i = 0; i <= n; i++) { const u = i / 40; const x = lerp(x0, x1, u), y = lerp(y0, y1, f(u)); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  if (k > 0.95) { c.fillStyle = '#2a9a3a'; c.beginPath(); c.moveTo(x1 + 4, y1 - 22); c.lineTo(x1 - 34, y1 + 8); c.lineTo(x1 + 10, y1 + 22); c.fill(); }
  letter(c, '1981', x0 + 40, y0 + H * 0.06, H * 0.05, '#3a3a3a', FONT, 800); letter(c, '1982', x1 - 40, y0 + H * 0.06, H * 0.05, '#3a3a3a', FONT, 800); };
// the cinema: marquee and posters (generic science fiction: stars and a ringed planet; nothing from the film)
const marqDraw = (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); letter(c, '¡ESTRENO!', W / 2, H * 0.26, 120, '#c8322a'); letter(c, 'HOY · 21 H', W / 2, H * 0.58, 96, '#1a1a1a'); letter(c, 'JUNIO · 1982', W / 2, H * 0.85, 62, '#1a1a1a'); };
const posterDraw = (seed) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, ['#0a0e2a', '#1a0e2a', '#0a1a2a'][seed % 3]); g.addColorStop(1, ['#3a2a6a', '#6a2a4a', '#1a5a6a'][seed % 3]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,250,230,0.9)'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(W * hash(seed, i), H * 0.7 * hash(seed, i + 30), 1.5 + 1.5 * hash(i, 2), 0, 7); c.fill(); }
  c.fillStyle = ['#e8a05a', '#8ad0e8', '#e86a8a'][seed % 3]; c.beginPath(); c.arc(W * 0.5, H * 0.48, W * 0.2, 0, 7); c.fill(); c.strokeStyle = '#fff0c8'; c.lineWidth = 5; c.beginPath(); c.ellipse(W * 0.5, H * 0.48, W * 0.36, W * 0.08, -0.3, 0, 7); c.stroke();
  letter(c, 'ESTRENO', W / 2, H * 0.84, H * 0.08, '#fff6dc'); letter(c, 'JUNIO', W / 2, H * 0.93, H * 0.05, '#ffd43b', FONT, 800); };
const billDraw = (c, W, H) => { adDraw(1)(c, W, H); c.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 1; i < 4; i++) c.fillRect(i * W / 4, 0, 3, H); };
// the shop: a weekly magazine (generic masthead, no red frame), its inside page with the +65 % chart, the shop sign
const magCoverDraw = (c, W, H) => { c.fillStyle = '#f8f6ee'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a5ab8'; c.fillRect(0, 0, W, H * 0.16); letter(c, 'SEMANAL', W / 2, H * 0.085, H * 0.1, '#ffffff', SERIF, 900);
  c.fillStyle = '#f07a1e'; c.fillRect(W * 0.12, H * 0.24, W * 0.76, H * 0.5); candyDots(c, W / 2, H * 0.5, 22, W * 0.3, HER, 11); stroked(c, '¡FIEBRE DEL', W / 2, H * 0.8, H * 0.06, '#ffd43b', 8); stroked(c, 'CARAMELO!', W / 2, H * 0.88, H * 0.06, '#ffd43b', 8);
  letter(c, 'JULIO 1982', W * 0.78, H * 0.2, H * 0.03, '#3a3a3a', FONT, 700); };
const magPageDraw = (k) => (c, W, H) => { c.fillStyle = '#fbfaf2'; c.fillRect(0, 0, W, H); letter(c, 'VENTAS', W / 2, H * 0.08, H * 0.07, '#1a1a1a', SERIF, 900);
  const base = H * 0.82; c.strokeStyle = '#3a3a3a'; c.lineWidth = 4; c.beginPath(); c.moveTo(W * 0.1, base); c.lineTo(W * 0.92, base); c.stroke();
  const bar = (x, v, col, lab) => { c.fillStyle = col; c.fillRect(W * x, base - v, W * 0.3, v); c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.strokeRect(W * x, base - v, W * 0.3, v); letter(c, lab, W * (x + 0.15), base + H * 0.05, H * 0.04, '#1a1a1a', FONT, 800); };
  bar(0.13, H * 0.3, '#a8a8a2', 'ANTES'); bar(0.55, H * 0.3 * (1 + 0.65 * k), '#f07a1e', 'DESPUÉS');
  if (k > 0.95) { stroked(c, '+65 %', W * 0.68, H * 0.2, H * 0.11, '#ff4a3a', 12); } lines(c, W * 0.1, H * 0.92, W * 0.8, 2, H * 0.035, '#b8b8b2', 4, 17); };
const signDraw = (s, bg, fg, sub) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12); letter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, H * (sub ? 0.36 : 0.5), fg); if (sub) letter(c, sub, W / 2, H * 0.78, H * 0.2, fg, FONT, 700); };
// the bookshop: the novel's cover (generic: stars and a glow) and the open book: text on the left, on the right an ink
// illustration of a boy laying a trail of round sweets (n of them coloured in)
const novelDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1236'); g.addColorStop(1, '#2a1a4a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff6d8'; for (let i = 0; i < 50; i++) { c.beginPath(); c.arc(W * hash(i, 21), H * 0.75 * hash(i, 22), 1 + 2 * hash(i, 23), 0, 7); c.fill(); }
  const rg = c.createRadialGradient(W / 2, H * 0.55, 4, W / 2, H * 0.55, W * 0.35); rg.addColorStop(0, 'rgba(255,240,200,0.95)'); rg.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = rg; c.fillRect(0, 0, W, H);
  letter(c, 'LA NOVELA', W / 2, H * 0.16, H * 0.085, '#ffd43b', SERIF, 900); letter(c, '1982', W / 2, H * 0.9, H * 0.06, '#f4ecd8', SERIF, 700); };
const pageDraw = (n) => (c, W, H) => { c.fillStyle = '#f6efdc'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(W / 2 - 3, 0, 6, H);
  lines(c, W * 0.06, H * 0.1, W * 0.38, 16, H * 0.05, '#6a6a64', 5, 31);
  const x0 = W * 0.54, y0 = H * 0.08, w = W * 0.42, h = H * 0.84; c.strokeStyle = '#2a2a2e'; c.lineWidth = 4; c.strokeRect(x0, y0, w, h);
  c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0 + h * 0.6); c.lineTo(x0 + w, y0 + h * 0.6); c.stroke();
  for (let i = 0; i < 4; i++) { const x = x0 + w * (0.62 + i * 0.1); c.beginPath(); c.moveTo(x, y0 + h * 0.6); c.lineTo(x + w * 0.05, y0 + h * 0.25); c.lineTo(x + w * 0.1, y0 + h * 0.6); c.stroke(); }
  c.strokeRect(x0 + w * 0.06, y0 + h * 0.36, w * 0.22, h * 0.24); c.beginPath(); c.moveTo(x0 + w * 0.03, y0 + h * 0.38); c.lineTo(x0 + w * 0.17, y0 + h * 0.26); c.lineTo(x0 + w * 0.31, y0 + h * 0.38); c.stroke();
  const bx = x0 + w * 0.36, by = y0 + h * 0.62; c.beginPath(); c.arc(bx, by - h * 0.12, h * 0.05, 0, 7); c.stroke(); c.beginPath(); c.moveTo(bx, by - h * 0.07); c.lineTo(bx + w * 0.04, by); c.moveTo(bx, by - h * 0.05); c.lineTo(bx + w * 0.08, by - h * 0.01); c.stroke();
  for (let i = 0; i < 9; i++) { const x = x0 + w * (0.46 + i * 0.055), y = y0 + h * (0.66 + 0.012 * Math.sin(i * 1.3)); c.beginPath(); c.arc(x, y, 9, 0, 7); c.lineWidth = 3; c.strokeStyle = '#2a2a2e'; if (i < n) { c.fillStyle = MMC[i % 4]; c.fill(); } c.stroke(); }
  lines(c, x0, y0 + h * 0.76, w, 4, h * 0.05, '#6a6a64', 4, 33); };
const sackDraw = (c, W, H) => { c.fillStyle = '#c8a878'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(90,60,30,0.25)'; c.lineWidth = 2; for (let x = 0; x < W; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } letter(c, 'CACAHUETES', W / 2, H * 0.5, H * 0.13, '#5a2e14', FONT, 900); };
const cartonDraw = (c, W, H) => { c.fillStyle = '#c89a5a'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(90,50,20,0.25)'; c.fillRect(0, H * 0.45, W, H * 0.1); letter(c, 'CARAMELOS', W / 2, H * 0.28, H * 0.16, '#5a2e14', FONT, 900); letter(c, '↑ ↑', W / 2, H * 0.75, H * 0.2, '#5a2e14', FONT, 900); };

// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); };
    const word = (s, col, size) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeText(s, 64, 66); c.fillText(s, 64, 66); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'q') txt('?', '#fff');
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'spark') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 12 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'smoke') { c.fillStyle = 'rgba(236,236,242,0.8)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 16, 0, 7); c.fill(); } }
    else if (kind === 'impact') burst(8, 26, 60, '#fff4a8');
    else if (kind === 'zas') { burst(6, 34, 62, '#ffffff'); word('¡ZAS!', '#e8a020', 38); }
    else if (kind === 'pop') { c.fillStyle = '#fffaf0'; for (const [x, y, r] of [[52, 58, 22], [76, 54, 20], [64, 78, 22], [60, 44, 16]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = 4; c.stroke(); } c.fillStyle = '#f0c040'; c.beginPath(); c.arc(64, 64, 8, 0, 7); c.fill(); }
    else if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'ring') { burst(10, 38, 62, '#ffd43b'); word('RING', '#c8322a', 34); }
    else if (kind === 'no') { c.save(); c.translate(64, 64); c.rotate(-0.2); c.strokeStyle = '#e8322a'; c.lineWidth = 11; c.beginPath(); c.arc(0, 0, 52, 0, 7); c.stroke(); c.fillStyle = '#e8322a'; c.font = '900 62px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NO', 0, 4); c.restore(); }
    else if (kind === 'lock') { c.strokeStyle = '#111'; c.lineWidth = 12; c.beginPath(); c.arc(64, 52, 24, PI, 0); c.lineTo(88, 66); c.moveTo(40, 66); c.lineTo(40, 52); c.stroke(); c.strokeStyle = '#c8c8d0'; c.lineWidth = 6; c.beginPath(); c.arc(64, 52, 24, PI, 0); c.stroke();
      c.lineWidth = 7; c.strokeStyle = '#111'; c.fillStyle = '#f0c040'; c.fillRect(30, 62, 68, 52); c.strokeRect(30, 62, 68, 52); c.fillStyle = '#111'; c.beginPath(); c.arc(64, 82, 7, 0, 7); c.fill(); c.fillRect(61, 84, 6, 16); }
    else if (kind === 'x3') { burst(9, 40, 62, '#4aff8a'); word('×3', '#111111', 54); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(40, 30, 48, 68); }
    else if (kind === 'tear') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 10); c.quadraticCurveTo(108, 76, 64, 114); c.quadraticCurveTo(20, 76, 64, 10); c.fill(); c.stroke(); }
    else if (kind === 'bubble') { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(70, 54, 52, 42, 0, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); for (const [x, y, r] of [[30, 100, 10], [16, 118, 6]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }
      c.fillStyle = '#fbf8ee'; c.fillRect(52, 26, 36, 50); c.lineWidth = 4; c.strokeRect(52, 26, 36, 50); c.fillStyle = '#8a8a86'; for (let i = 0; i < 5; i++) c.fillRect(58, 36 + i * 8, 24 - (i % 2) * 8, 3); }
    else if (kind === 'peanut') { c.fillStyle = '#d8a868'; c.beginPath(); c.ellipse(52, 64, 26, 34, 0.5, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(80, 56, 24, 30, 0.5, 0, 7); c.fill(); c.stroke(); c.strokeStyle = 'rgba(90,50,20,0.5)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(64, 60, 12 + i * 7, 0.2, 1.4); c.stroke(); } }
    else if (kind === 'mill') { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); }
  });
}
// a wide price sticker: "1.000.000 $"
const millTex = () => canvasTex(512, 160, (c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(-0.05); c.fillStyle = '#ffd43b'; c.strokeStyle = '#111'; c.lineWidth = 10;
  const r = 30, w = W - 30, h = H - 30; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r); c.fill(); c.stroke(); c.fillStyle = '#2a8a3a'; c.font = '900 84px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1.000.000 $', 0, 6); c.restore(); });

// ---------------------------------------------------------------- props
const CANDY_G = new THREE.SphereGeometry(0.03, 14, 10); CANDY_G.scale(1, 0.55, 1);
const candyMats = {};
const candyMat = (col) => candyMats[col] || (candyMats[col] = toonMat(col));
const candy = (col, th = 0.003) => { const m = mesh(CANDY_G, candyMat(col)); return th ? outline(m, th) : m; };
// a bag of peanut-butter sweets with no brand (origin at its centre)
function orangeBag(t) { const g = new THREE.Group(); g.add(rbox(0.16, 0.22, 0.05, 0.02, '#f07a1e', 0, 0, 0, 0.004));
  const f = plane(0.15, 0.2, toonMat('#ffffff', { map: t }), 0, 0, 0.0262); g.add(f); const bk = plane(0.15, 0.2, toonMat('#ffffff', { map: t }), 0, 0, -0.0262); bk.rotation.y = PI; g.add(bk);
  g.add(box(0.168, 0.026, 0.034, '#c85a14', 0, 0.112, 0, 0.003)); return g; }
// the glass jar of coloured sweets on the Mars desk
function candyJar() { const g = new THREE.Group();
  const glass = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 28, 1, true), new THREE.MeshPhongMaterial({ color: '#d8eef8', transparent: true, opacity: 0.3, shininess: 90, depthWrite: false, side: THREE.DoubleSide }), { cast: false }); glass.position.y = 0.12; g.add(glass);
  g.add(cylM(0.112, 0.112, 0.012, '#bfd8e4', 0, 0.006, 0, 0.003)); g.add(cylM(0.12, 0.12, 0.04, '#c8322a', 0, 0.26, 0, 0.004)); g.add(ball(0.03, '#c8322a', 0, 0.295, 0, 0.003));
  for (let i = 0; i < 80; i++) { const a = hash(i, 1) * PI * 2, r = Math.sqrt(hash(i, 2)) * 0.088, y = 0.02 + hash(i, 3) * 0.17; const c = candy(MMC[i % 4], 0); c.position.set(Math.cos(a) * r, y, Math.sin(a) * r); c.rotation.set(hash(i, 4) * 3, hash(i, 5) * 3, 0); g.add(c); }
  return g; }
// a 1980s desk phone (rotary dial) and its handset
function phoneBase(col = '#1a1a1a', dial = '#f4f0e8') { const g = new THREE.Group(); g.add(rbox(0.22, 0.09, 0.24, 0.025, col, 0, 0.045, 0, 0.005)); const top = cylM(0.1, 0.11, 0.06, col, 0, 0.11, 0.02, 0.004); g.add(top);
  const d = cylM(0.06, 0.06, 0.012, dial, 0, 0.1, 0.11, 0.003); d.rotation.x = 1.0; g.add(d); for (const s of [-1, 1]) g.add(box(0.03, 0.04, 0.05, col, s * 0.085, 0.15, -0.01, 0.003)); return g; }
function handset(col = '#1a1a1a') { const g = new THREE.Group(); g.add(box(0.045, 0.2, 0.035, col, 0, 0, 0, 0.004)); for (const s of [-1, 1]) g.add(cylM(0.034, 0.034, 0.045, col, 0, s * 0.1, 0.02, 0.004)); return g; }
function typewriter() { const g = new THREE.Group(); g.add(box(0.46, 0.1, 0.36, '#3a4a5a', 0, 0.05, 0, 0.008)); g.add(box(0.44, 0.06, 0.16, '#2e3c4a', 0, 0.13, -0.08, 0.006));
  for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) g.add(cylM(0.012, 0.012, 0.012, '#f4f0e8', -0.17 + k * 0.038 + (r % 2) * 0.012, 0.11 + r * 0.012, 0.13 - r * 0.035, 0.002));
  const roll = cylM(0.03, 0.03, 0.5, '#1a1a1a', 0, 0.19, -0.1, 0.004); roll.rotation.z = PI / 2; g.add(roll);
  const page = plane(0.24, 0.3, toonMat('#ffffff', { map: tex(128, 160, scriptDraw), side: THREE.DoubleSide }), 0, 0.33, -0.13); page.rotation.x = -0.25; g.add(page); return g; }
function execDesk(wood = '#5a3a22', top = '#3e2818', w = 2.0) { const g = new THREE.Group(); g.add(box(w, 0.74, 0.95, wood, 0, 0.37, 0, 0.01)); g.add(box(w + 0.08, 0.05, 1.02, top, 0, 0.765, 0, 0.004));
  g.add(box(0.8, 0.012, 0.5, '#2e4a3a', 0, 0.795, -0.05, 0.002)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.add(box(0.5, 0.04, 0.02, '#c8a050', s * w * 0.3, 0.6 - i * 0.2, 0.48, 0.002)); return g; }
function bossChair(col = '#5a1e1a') { const g = new THREE.Group(); g.add(cylM(0.05, 0.06, 0.4, '#2a2a2a', 0, 0.2, 0, 0.003)); g.add(rbox(0.62, 0.14, 0.58, 0.06, col, 0, 0.47, 0, 0.006)); g.add(rbox(0.66, 0.9, 0.16, 0.08, col, 0, 0.95, -0.26, 0.008));
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, l = box(0.32, 0.04, 0.05, '#2a2a2a', Math.cos(a) * 0.16, 0.04, Math.sin(a) * 0.16, 0.002); l.rotation.y = -a; g.add(l); } return g; }
function plainChair(col = '#6a4a32', seat = '#8a3a2a') { const g = new THREE.Group(); for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(box(0.04, 0.46, 0.04, col, x * 0.2, 0.23, z * 0.2, 0.003));
  g.add(rbox(0.48, 0.07, 0.46, 0.02, seat, 0, 0.47, 0, 0.004)); g.add(box(0.46, 0.5, 0.05, col, 0, 0.78, -0.22, 0.004)); return g; }
function moneyBrick() { const g = new THREE.Group(); g.add(box(0.17, 0.04, 0.08, '#8acb7a', 0, 0.02, 0, 0.003)); g.add(box(0.04, 0.042, 0.082, '#f4ecd0', 0, 0.02, 0, 0)); return g; }
function briefcase() { const g = new THREE.Group(); g.add(rbox(0.5, 0.06, 0.34, 0.015, '#3a2416', 0, 0.03, 0, 0.005));
  for (let i = 0; i < 12; i++) { const b = moneyBrick(); b.position.set(-0.17 + (i % 3) * 0.17, 0.055, -0.1 + Math.floor(i / 3) % 2 * 0.1 + (i >= 6 ? 0.05 : 0)); b.position.y = 0.055 + (i >= 6 ? 0.04 : 0); g.add(b); }
  const lid = new THREE.Group(); lid.position.set(0, 0.06, -0.17); g.add(lid); lid.add(rbox(0.5, 0.06, 0.34, 0.015, '#4a2e1c', 0, 0.03, 0.17, 0.005)); lid.add(box(0.12, 0.03, 0.03, '#c8a050', 0, 0.03, 0.345, 0.002));
  const hd = mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12, PI), toonMat('#2a1a10')); hd.position.set(0, 0.035, 0.35); hd.rotation.x = -PI / 2; lid.add(hd);
  g.userData.lid = lid; return g; }
function filmCamera() { const g = new THREE.Group(), head = new THREE.Group(); head.position.y = 1.35; g.add(head); g.userData.head = head;
  for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3, l = cylM(0.025, 0.02, 1.45, '#3a3a3e', Math.sin(a) * 0.3, 0.68, Math.cos(a) * 0.3, 0.004); l.rotation.set(Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22); g.add(l); }
  head.add(box(0.26, 0.3, 0.5, '#2a2a30', 0, 0.12, 0, 0.008)); const lens = cylM(0.08, 0.07, 0.22, '#1a1a1e', 0, 0.12, 0.34, 0.006); lens.rotation.x = PI / 2; head.add(lens);
  head.add(box(0.26, 0.22, 0.04, '#1a1a1e', 0, 0.14, 0.47, 0.004)); for (const z of [-0.12, 0.14]) { const r = cylM(0.17, 0.17, 0.06, '#3a3a40', 0, 0.42 + (z > 0 ? 0 : 0.02), z, 0.006); r.rotation.z = PI / 2; head.add(r); }
  const vf = cylM(0.03, 0.035, 0.18, '#1a1a1e', -0.16, 0.2, -0.22, 0.003); vf.rotation.x = PI / 2; head.add(vf); return g; }
function directorChair(t) { const g = new THREE.Group(), wd = '#8a5a34';
  for (const s of [-1, 1]) { for (const r of [-1, 1]) { const l = box(0.04, 0.62, 0.04, wd, s * 0.25, 0.3, 0, 0.004); l.rotation.x = r * 0.55; g.add(l); } g.add(box(0.04, 0.5, 0.04, wd, s * 0.25, 0.8, -0.2, 0.004)); g.add(box(0.06, 0.04, 0.42, wd, s * 0.25, 0.68, -0.02, 0.004)); }
  g.add(box(0.5, 0.03, 0.38, '#1a1a1a', 0, 0.52, 0, 0.004)); g.add(box(0.52, 0.18, 0.03, toonMat('#ffffff', { map: t }), 0, 0.92, -0.2, 0.004)); return g; }
function clapper(t) { const g = new THREE.Group(); g.add(box(0.32, 0.24, 0.015, toonMat('#ffffff', { map: t }), 0, 0, 0, 0.004)); const stick = new THREE.Group(); stick.position.set(-0.16, 0.13, 0); g.add(stick);
  stick.add(box(0.32, 0.045, 0.016, '#f4f0e8', 0.16, 0.022, 0, 0.004)); for (let i = 0; i < 4; i++) stick.add(box(0.035, 0.046, 0.017, '#1a1a1a', 0.04 + i * 0.08, 0.022, 0, 0)); g.userData.stick = stick; return g; }
function foldTable(w, d = 0.8, h = 0.74, top = '#eeece6') { const g = new THREE.Group(); g.add(box(w, 0.04, d, top, 0, h, 0, 0.008)); g.add(box(w - 0.04, 0.06, 0.02, '#c8c4b8', 0, h - 0.05, d / 2 - 0.02, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(box(0.035, h, 0.035, '#5a5a62', x * (w / 2 - 0.12), h / 2, z * (d / 2 - 0.08), 0.003)); return g; }
function hmi() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.1, l = cylM(0.02, 0.02, 1.3, '#3a3a40', Math.sin(a) * 0.32, 0.55, Math.cos(a) * 0.32, 0.003); l.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); g.add(l); }
  g.add(cylM(0.03, 0.03, 1.8, '#3a3a40', 0, 1.6, 0, 0.004)); const head = new THREE.Group(); head.position.y = 2.6; g.add(head); g.userData.head = head;
  const body = cylM(0.32, 0.3, 0.5, '#2a2a30', 0, 0, 0, 0.008); body.rotation.x = PI / 2; head.add(body);
  const lens = mesh(new THREE.CircleGeometry(0.28, 28), K.emissive('#eef4ff', 6), { cast: false }); lens.position.z = 0.26; head.add(lens);
  for (const [x, y, rz] of [[0, 0.36, 0], [0, -0.36, PI], [0.36, 0, -PI / 2], [-0.36, 0, PI / 2]]) { const d = box(0.56, 0.02, 0.3, '#2a2a30', x, y, 0.38, 0.004); d.rotation.z = rz; head.add(d); } return g; }
function lampPost(col = '#ffb050') { const g = new THREE.Group(); g.add(cylM(0.07, 0.09, 5.2, '#3a3a42', 0, 2.6, 0, 0.006)); g.add(box(0.9, 0.06, 0.06, '#3a3a42', 0.4, 5.1, 0, 0.004));
  g.add(rbox(0.5, 0.14, 0.26, 0.05, '#3a3a42', 0.85, 5.04, 0, 0.006)); const b = plane(0.42, 0.2, glowMat(col), 0.85, 4.96, 0); b.rotation.x = PI / 2; g.add(b); return g; }
// an easel with a board (a texture), board centre at y 1.4
function easel(t) { const g = new THREE.Group(); for (const s of [-1, 1]) { const l = box(0.05, 2.2, 0.05, '#6a4a2e', s * 0.55, 1.05, 0, 0.004); l.rotation.z = s * 0.08; g.add(l); } { const l = box(0.05, 2.0, 0.05, '#6a4a2e', 0, 0.95, -0.45, 0.004); l.rotation.x = -0.25; g.add(l); }
  g.add(box(1.5, 0.06, 0.12, '#6a4a2e', 0, 0.55, 0.04, 0.004)); g.add(box(1.4, 1.6, 0.04, '#f4f2ea', 0, 1.4, 0.04, 0.006)); const b = plane(1.3, 1.5, toonMat('#ffffff', { map: t }), 0, 1.4, 0.065); g.add(b); g.userData.board = b; return g; }
// a boxy 1970s-80s sedan (generic)
function makeCar({ paint = '#7a1e26', roof = '#efe8d8' } = {}) { const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const P = toonMat(paint), glass = toonMat('#2a3a4a', { transparent: true, opacity: 0.5, depthWrite: false });
  const L = 4.9, Wd = 1.8, zf = 0.7, zb = -1.2, yb = 0.92, yt = 1.5;
  body.add(box(Wd, 0.56, L, P, 0, 0.62, 0, 0.016)); body.add(box(Wd - 0.12, 0.07, zf - zb, toonMat(roof), 0, yt, (zf + zb) / 2, 0.012));
  for (const s of [-1, 1]) { for (const z of [zb + 0.04, -0.25, zf - 0.04]) body.add(box(0.07, yt - yb, 0.08, P, s * (Wd / 2 - 0.08), (yb + yt) / 2, z, 0.006));
    const side = mesh(new THREE.PlaneGeometry(zf - zb - 0.1, yt - yb - 0.06), glass, { cast: false }); side.rotation.y = s * PI / 2; side.position.set(s * (Wd / 2 - 0.075), (yb + yt) / 2, (zf + zb) / 2); body.add(side);
    body.add(box(0.05, 0.06, L - 0.2, '#d8d8d4', s * (Wd / 2 + 0.01), 0.68, 0, 0.003)); }
  for (const z of [zf, zb]) { const ws = mesh(new THREE.PlaneGeometry(Wd - 0.2, yt - yb), glass, { cast: false }); ws.position.set(0, (yb + yt) / 2, z); body.add(ws); }
  body.add(box(Wd + 0.04, 0.12, 0.1, '#d8d8d4', 0, 0.45, L / 2, 0.003)); body.add(box(Wd + 0.04, 0.12, 0.1, '#d8d8d4', 0, 0.45, -L / 2, 0.003));
  for (const s of [-1, 1]) { const hl = plane(0.34, 0.16, glowMat('#fff4d0'), s * 0.6, 0.7, L / 2 + 0.012); body.add(hl); const tl = plane(0.3, 0.12, glowMat('#ff3a2a'), s * 0.62, 0.72, -L / 2 - 0.012); tl.rotation.y = PI; body.add(tl); }
  for (const [x, z] of [[-1, 1.5], [1, 1.5], [-1, -1.5], [1, -1.5]]) { const ty = cylM(0.33, 0.33, 0.22, '#1a1a1e', x * 0.8, 0.33, z, 0.008); ty.rotation.z = PI / 2; g.add(ty); const hb = cylM(0.16, 0.16, 0.235, '#b8b8c0', x * 0.8, 0.33, z, 0); hb.rotation.z = PI / 2; g.add(hb); }
  return g; }
// a supermarket register
function register() { const g = new THREE.Group(); g.add(box(0.5, 0.22, 0.45, '#c8a03a', 0, 0.11, 0, 0.008)); const k = box(0.46, 0.2, 0.2, '#b8902a', 0, 0.28, 0.05, 0.006); k.rotation.x = -0.5; g.add(k);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) g.add(cylM(0.018, 0.018, 0.02, '#f4f0e8', -0.16 + i * 0.08, 0.33 + r * 0.04, 0.09 - r * 0.06, 0.002));
  g.add(box(0.3, 0.14, 0.08, '#1a1a1a', 0, 0.48, -0.12, 0.004)); return g; }
// the factory conveyor: a belt that runs (userData.tex.offset), on legs
function conveyor(len = 6) { const g = new THREE.Group(), bt = texOf(mkCanvas(64, 64, (c, W, H) => { c.fillStyle = '#3a3a40'; c.fillRect(0, 0, W, H); c.fillStyle = '#4a4a52'; c.fillRect(0, 0, W, 12); })); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(len * 3, 1);
  const belt = mesh(new THREE.BoxGeometry(len, 0.06, 0.7), toonMat('#ffffff', { map: bt })); belt.position.y = 0.9; g.add(outline(belt, 0.008));
  for (const s of [-1, 1]) g.add(box(len, 0.12, 0.05, '#c8a03a', 0, 0.92, s * 0.38, 0.006));
  for (let i = 0; i <= len; i += 1.5) for (const s of [-1, 1]) g.add(box(0.06, 0.88, 0.06, '#5a5a64', -len / 2 + i, 0.44, s * 0.32, 0.004)); g.userData.tex = bt; return g; }
function machine(col = '#4a7ab8') { const g = new THREE.Group(); g.add(box(1.4, 2.2, 1.2, col, 0, 1.1, 0, 0.012)); g.add(box(1.0, 0.5, 0.9, '#2a2a30', 0, 2.45, 0, 0.008)); const p = new THREE.Group(); p.position.set(0, 1.05, 0.9); g.add(p); p.add(box(0.5, 0.2, 0.5, '#9aa0a8', 0, 0, 0, 0.006)); p.add(cylM(0.06, 0.06, 0.8, '#c8c8d0', 0, 0.45, 0, 0.004));
  g.add(box(1.0, 0.1, 0.9, '#3a3a40', 0, 0.85, 0.75, 0.006)); const lights = [0, 1, 2].map((i) => { const l = mesh(new THREE.SphereGeometry(0.06, 10, 8), glowMat(['#ff4a4a', '#ffd43b', '#4aff6a'][i]), { cast: false }); l.position.set(-0.4 + i * 0.4, 1.95, 0.61); g.add(l); return l; });
  g.userData.piston = p; g.userData.lights = lights; return g; }
// a 1980s studio TV camera on a pedestal
function tvCamera() { const g = new THREE.Group(); g.add(cylM(0.35, 0.4, 0.12, '#3a3a40', 0, 0.06, 0, 0.006)); g.add(cylM(0.07, 0.08, 1.2, '#5a5a62', 0, 0.7, 0, 0.004));
  const h = new THREE.Group(); h.position.y = 1.4; g.add(h); h.add(rbox(0.36, 0.36, 0.62, 0.04, '#d8d4c8', 0, 0, 0, 0.008)); const ln = cylM(0.1, 0.12, 0.3, '#1a1a1e', 0, 0, 0.45, 0.006); ln.rotation.x = PI / 2; h.add(ln);
  h.add(box(0.26, 0.2, 0.12, '#2a2a30', 0, 0.05, -0.36, 0.004)); h.add(plane(0.2, 0.14, glowMat('#9ac8ff'), 0, 0.05, -0.425)); h.children.at(-1).rotation.y = PI; h.add(plane(0.08, 0.05, glowMat('#ff3a2a'), 0.12, 0.2, 0.311)); g.userData.head = h; return g; }
// pines for the forest (instanced, no outlines: silhouettes against the night sky)
function forest(root, list) { const n = list.length, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  const parts = [[new THREE.CylinderGeometry(0.12, 0.17, 1.8, 8), '#3a2a20', 0.9], [new THREE.ConeGeometry(1.5, 2.6, 9), '#1c3a2c', 2.4], [new THREE.ConeGeometry(1.15, 2.2, 9), '#22442f', 3.7], [new THREE.ConeGeometry(0.75, 1.8, 9), '#284c34', 4.8]];
  for (const [geo, col, y] of parts) { const im = new THREE.InstancedMesh(geo, toonMat(col), n); im.castShadow = true; im.receiveShadow = true;
    list.forEach(([x, z, s], i) => { p.set(x, y * s, z); q.setFromAxisAngle(V(0, 1, 0), hash(i, 9) * 6); sc.setScalar(s); m4.compose(p, q, sc); im.setMatrixAt(i, m4); }); root.add(im); } }
// a fence run of boards (along z)
function fenceRun(root, x, z0, z1, t) { const len = z1 - z0, m = toonMat('#ffffff', { map: t }); const b = box(0.06, 1.7, len, m, x, 0.85, (z0 + z1) / 2, 0.008); root.add(b);
  for (let z = z0; z <= z1; z += 2.4) root.add(box(0.12, 1.85, 0.12, '#5a4030', x, 0.92, z, 0.005)); }
// a little palm tree (the cinema street, California)
function palm(h = 6, seed = 1) { const g = new THREE.Group(); const n = 7; for (let i = 0; i < n; i++) { const u = i / n, s = cylM(0.16 - 0.05 * u, 0.18 - 0.05 * u, h / n + 0.05, '#7a6040', 0.3 * Math.sin(u * 1.6) * (hash(seed, 2) - 0.3), (i + 0.5) * h / n, 0, 0.005, 10); g.add(s); }
  for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2 + hash(seed, 3); const f = new THREE.Group(); f.position.set(0.3 * Math.sin(1.6) * (hash(seed, 2) - 0.3), h, 0); f.rotation.y = a; g.add(f);
    const leaf = box(0.32, 0.03, 1.9, '#2e6a3a', 0, -0.2, 0.9, 0.005); leaf.rotation.x = 0.45; f.add(leaf); } return g; }
// the generic alien: small, round, pale lavender, two big black eyes, two little antennae (nothing from the film)
function makeAlien() {
  const g = new THREE.Group(), L = '#c8b6ea', D = '#ad98d8', B = '#ece4f8';
  const body = new THREE.Group(); g.add(body);
  const torso = ball(0.2, L, 0, 0.37, 0, 0.012); torso.scale.set(1, 1.1, 0.88); body.add(torso);
  const belly = ball(0.13, B, 0, 0.34, 0.1, 0.005); belly.scale.set(1, 1.15, 0.55); body.add(belly);
  const legs = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.09, 0.2, 0); g.add(p); p.add(cylM(0.055, 0.05, 0.16, D, 0, -0.08, 0, 0.008)); const f = ball(0.07, D, 0, -0.17, 0.04, 0.008); f.scale.set(1, 0.55, 1.3); p.add(f); return p; });
  const arms = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.19, 0.47, 0); body.add(p); p.add(cylM(0.035, 0.03, 0.2, L, 0, -0.1, 0, 0.007)); const h = ball(0.045, L, 0, -0.21, 0, 0.006); p.add(h);
    for (let k = 0; k < 3; k++) p.add(ball(0.018, L, (k - 1) * 0.026, -0.255, 0.012, 0.004)); p.userData.hand = h; return p; });
  const head = new THREE.Group(); head.position.set(0, 0.74, 0); body.add(head);
  const hm = ball(0.2, L, 0, 0, 0, 0.014); hm.scale.set(1.12, 1, 1); head.add(hm);
  const eyeM = new THREE.MeshPhongMaterial({ color: '#0e0c16', shininess: 120, specular: '#9a9ab8' });
  const eyes = [-1, 1].map((s) => { const e = mesh(new THREE.SphereGeometry(0.062, 18, 14), eyeM); e.position.set(s * 0.08, 0.02, 0.158); e.scale.set(0.95, 1.3, 0.55); e.rotation.z = -s * 0.25; head.add(e);
    const h1 = ball(0.017, glowMat('#ffffff'), s * 0.068, 0.055, 0.19, 0); head.add(h1); const h2 = ball(0.008, glowMat('#ffffff'), s * 0.09, 0.0, 0.192, 0); head.add(h2); return { e, h1, h2 }; });
  const mouth = mesh(new THREE.TorusGeometry(0.034, 0.009, 6, 16, PI), toonMat('#4a2a5a')); mouth.position.set(0, -0.085, 0.178); mouth.rotation.z = PI; head.add(mouth);
  for (const s of [-1, 1]) { const ch = ball(0.03, '#f4a8c8', s * 0.135, -0.055, 0.148, 0); ch.scale.set(1, 0.6, 0.3); head.add(ch); }
  const ants = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.07, 0.17, 0); head.add(p); p.add(cylM(0.009, 0.009, 0.16, D, 0, 0.08, 0, 0.003)); const tip = ball(0.03, glowMat('#ff9ad8'), 0, 0.17, 0, 0.004); p.add(tip); return { p, tip, s }; });
  g.userData = { body, legs, arms, head, eyes, mouth, ants, actor: { head, R: 0.22, name: 'alien' } };
  // o: { walk (metres walked), wk (0..1 walking), crouch, lean, yaw, pitch, roll, armL, armR (raise, rad), reachL, blink, mouth, glow }
  g.userData.pose = (t, o = {}) => {
    const wk = o.wk ?? 0, ph = (o.walk ?? 0) / 0.18 * PI;
    body.position.y = 0.01 * Math.sin(t * 2.6) + wk * 0.025 * Math.abs(Math.sin(ph)) - (o.crouch || 0) * 0.13;
    body.rotation.set((o.lean || 0) + (o.crouch || 0) * 0.35, 0, 0.035 * Math.sin(t * 1.3) + wk * 0.06 * Math.sin(ph));
    legs.forEach((l, i) => { l.rotation.x = wk * 0.55 * Math.sin(ph + i * PI) - (o.crouch || 0) * 0.6; l.position.y = 0.2 - (o.crouch || 0) * 0.05; });
    arms[0].rotation.set(-(o.armR || 0) + wk * 0.4 * Math.sin(ph + PI), 0, -0.22 - 0.05 * Math.sin(t * 1.7)); arms[1].rotation.set(-(o.armL || 0) + wk * 0.4 * Math.sin(ph), 0, 0.22 + 0.05 * Math.sin(t * 1.5));
    head.rotation.set((o.pitch || 0) + 0.03 * Math.sin(t * 1.1), (o.yaw || 0) + 0.06 * Math.sin(t * 0.7), (o.roll || 0) + 0.06 * Math.sin(t * 0.9));
    const bl = o.blink ?? (pulse(((t + 0.7) % 3.1), 2.9, 3.05, 0.05)), sy = 1.3 * (1 - 0.92 * bl);
    eyes.forEach((e) => { e.e.scale.y = sy; e.h1.visible = e.h2.visible = bl < 0.5; });
    mouth.scale.set(1, 1 + 1.6 * (o.mouth || 0), 1);
    ants.forEach((a) => { a.p.rotation.set(0.15 * Math.sin(t * 4.2 + a.s), 0, -a.s * 0.35 + 0.14 * Math.sin(t * 5.1 + a.s * 1.3) + (o.antWob || 0) * Math.sin(t * 22)); a.tip.material.color.set('#ff9ad8').multiplyScalar(1 + (o.glow || 0) * 1.5); });
  };
  return g;
}
// the ranch house seen from the back yard (local: back face at z = +3.5, facing +z)
function ranchHouse(sideT, roofT, insideT, kitT, tvT) {
  const g = new THREE.Group(), sm = toonMat('#ffffff', { map: sideT }), rm = toonMat('#ffffff', { map: roofT });
  g.add(box(13, 2.8, 7, sm, 0, 1.4, 0, 0.016)); g.add(box(13.1, 0.25, 7.1, '#8a8478', 0, 0.12, 0, 0.006));
  const a = 0.45;
  for (const s of [-1, 1]) { const r = box(14, 0.14, 4.39, rm, 0, 3.53, s * 1.975, 0.012); r.rotation.x = s * a; g.add(r); }
  { const sh = new THREE.Shape(); sh.moveTo(-3.5, 2.8); sh.lineTo(3.5, 2.8); sh.lineTo(0, 4.49); sh.closePath();
    for (const s of [-1, 1]) { const m = outline(mesh(new THREE.ShapeGeometry(sh), toonMat('#ffffff', { map: sideT, side: THREE.DoubleSide })), 0.012); m.rotation.y = PI / 2; m.position.x = s * 6.5; g.add(m); } }
  g.add(box(13.2, 0.18, 0.12, '#e8e4da', 0, 2.72, 3.56, 0.006));
  // sliding glass door (lit room inside), kitchen window, the window of the TV room
  const win = (x, y, w, h, mat) => { g.add(box(w + 0.16, h + 0.16, 0.08, '#e8e4da', x, y, 3.52, 0.006)); const p = plane(w, h, mat, x, y, 3.565); g.add(p); g.add(box(0.05, h, 0.04, '#e8e4da', x, y, 3.58, 0.003)); return p; };
  win(-2.0, 1.12, 1.8, 2.04, glowMat('#ffffff', { map: insideT }));
  win(2.2, 1.6, 1.4, 1.0, glowMat('#ffffff', { map: kitT }));
  const tv = win(5.0, 1.5, 1.2, 0.9, glowMat('#ffffff', { map: tvT }));
  for (const x of [1.25, 3.15, 4.15, 5.85]) g.add(box(0.35, 1.2, 0.05, '#4a5a6a', x, 1.6, 3.55, 0.004));
  // the patio cover on four posts
  for (const x of [-5.2, -3.2, -1.2, 0.8]) g.add(box(0.12, 2.45, 0.12, '#e8e4da', x, 1.22, 5.9, 0.005));
  g.add(box(6.3, 0.16, 0.14, '#e8e4da', -2.2, 2.46, 5.9, 0.005)); { const r = box(6.6, 0.08, 2.6, '#c8c0b0', -2.2, 2.6, 4.7, 0.008); r.rotation.x = 0.06; g.add(r); }
  g.userData.tv = tv; return g;
}
// the garden shed (local: door on the +z face, hinge at x = -0.425)
function gardenShed(plankT) {
  const g = new THREE.Group(), pm = toonMat('#ffffff', { map: plankT }), trim = '#eeeae0';
  g.add(box(2.4, 2.1, 0.08, pm, 0, 1.05, -0.96, 0.01)); for (const s of [-1, 1]) g.add(box(0.08, 2.1, 2.0, pm, s * 1.16, 1.05, 0, 0.01));
  g.add(box(0.775, 2.1, 0.08, pm, -0.8125, 1.05, 0.96, 0.01)); g.add(box(0.775, 2.1, 0.08, pm, 0.8125, 1.05, 0.96, 0.01)); g.add(box(0.85, 0.2, 0.08, pm, 0, 2.0, 0.96, 0.008));
  for (const s of [-1, 1]) { g.add(box(0.08, 1.92, 0.1, trim, s * 0.465, 0.96, 1.0, 0.004)); g.add(box(0.1, 2.12, 0.1, trim, s * 1.2, 1.06, 1.0, 0.004)); } g.add(box(1.02, 0.08, 0.1, trim, 0, 1.92, 1.0, 0.004));
  g.add(box(2.2, 2.0, 1.8, toonMat('#0c0a10', { side: THREE.BackSide }), 0, 1.0, 0, 0));
  g.add(flat(2.3, 1.9, '#1a1612', 0, 0.02, 0));
  for (const s of [-1, 1]) { const r = box(1.5, 0.08, 2.3, '#5a3a2a', s * 0.66, 2.34, 0, 0.008); r.rotation.z = -s * 0.395; g.add(r); }
  { const sh = new THREE.Shape(); sh.moveTo(-1.2, 2.1); sh.lineTo(1.2, 2.1); sh.lineTo(0, 2.6); sh.closePath(); for (const z of [1.0, -1.0]) { const m = mesh(new THREE.ShapeGeometry(sh), toonMat('#ffffff', { map: plankT, side: THREE.DoubleSide })); m.position.z = z; g.add(m); } }
  const piv = new THREE.Group(); piv.position.set(-0.425, 0, 1.03); g.add(piv);
  piv.add(box(0.83, 1.88, 0.05, pm, 0.425, 0.95, 0, 0.01)); for (const y of [0.3, 1.6]) piv.add(box(0.8, 0.1, 0.03, trim, 0.425, y, 0.035, 0.003)); { const br = box(0.08, 1.4, 0.03, trim, 0.425, 0.95, 0.035, 0.003); br.rotation.z = -0.62; piv.add(br); }
  const handle = ball(0.03, '#c8c8c8', 0.76, 0.95, 0.06, 0.003); piv.add(handle);
  // a bare bulb over the door
  g.add(cylM(0.04, 0.04, 0.08, '#2a2a2a', 0, 2.3, 1.05, 0.003)); g.add(ball(0.05, glowMat('#ffe6b0'), 0, 2.22, 1.07, 0));
  g.userData = { piv, handle }; return g;
}
// a rack of books on a wall shelf (instanced spines)
function bookShelf(w, h, seed = 1) { const g = new THREE.Group(); g.add(box(w, h, 0.36, '#5a3a22', 0, h / 2, -0.04, 0.01)); g.add(box(w - 0.1, h - 0.1, 0.02, '#3a2414', 0, h / 2, 0.13, 0));
  const rows = Math.floor((h - 0.2) / 0.42), per = Math.floor((w - 0.16) / 0.05), n = rows * per, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 1, 0.24), toonMat('#ffffff'), n), m4 = new THREE.Matrix4(), col = new THREE.Color();
  const cols = ['#c8322a', '#2a5ab8', '#e8b030', '#3a8a4a', '#7a3ab8', '#e86a2a', '#f4ecd8', '#2a2a3a', '#a8a8a2'];
  let k = 0; for (let r = 0; r < rows; r++) { const y = 0.12 + r * 0.42; g.add(box(w - 0.1, 0.03, 0.34, '#6a4a2e', 0, y - 0.015, -0.02, 0.003)); for (let i = 0; i < per; i++, k++) { const hh = 0.26 + 0.1 * hash(k, seed), x = -w / 2 + 0.1 + i * 0.05; if (hash(k, seed + 2) < 0.06) { m4.makeScale(0, 0, 0); } else { m4.makeScale(1, hh, 1); m4.setPosition(x, y + hh / 2, 0.02); } im.setMatrixAt(k, m4); im.setColorAt(k, col.set(cols[Math.floor(hash(k, seed + 1) * cols.length)])); } }
  g.add(im); return g; }

// ================================================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { yard: V(0, 0, 0), prod: V(3000, 0, 0), mars: V(0, 0, 3000), hershey: V(-3000, 0, 0), factory: V(-3000, 0, 3000), street: V(3000, 0, 3000), theater: V(3000, 0, -3000), store: V(0, 0, -3000), books: V(-3000, 0, -3000) };
  O.marsDim = O.mars;
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const loc = (s, v) => [v.x - O[s].x, v.y - O[s].y, v.z - O[s].z];
  const G = {};
  for (const k of Object.keys(O)) { if (k === 'marsDim') continue; G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  G.marsDim = G.mars;
  const S = makeCamera(ctx, W3);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, handOf, place, crowd, clap, handsToFace, crossArms, chin, scratchHead, cast, seatY, holdIn, holdBoth, kneel, rightOf, fwd } = P;
  const hl = (s, c) => loc(s, headW(c));
  const PL = (pos, look, fov = 40, roll = 0) => { const d = Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
    return { pos, look, fov, roll, meta: { r: 90, size: 'ws', yaw: Math.atan2(pos[0] - look[0], pos[2] - look[2]), pitch: Math.asin(Math.max(-1, Math.min(1, (pos[1] - look[1]) / Math.max(1e-6, d)))), sx: 0.5, sy: 0.5, T: look, d } }; };
  // word start times from the timeline (accents and punctuation ignored): WT('no', 2) = the third "no"
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9&%]/g, '');
  const WT = (w, n = 0) => { let i = 0; for (const x of ctx.tl.words || []) if (norm(x.text) === norm(w) && i++ === n) return x.start; console.warn('word?', w, n); return 0; };

  // ---------------------------------------------------------------- sky, moon and stars
  const sky = K.sky(scene, {});
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { const f = off(); o.position.set(cam.position.x + f[0], cam.position.y + f[1], cam.position.z + f[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const TEX = Object.fromEntries(['star', 'q', 'excl', 'sweat', 'glow', 'spark', 'smoke', 'impact', 'zas', 'pop', 'heart', 'ring', 'no', 'lock', 'x3', 'conf', 'tear', 'bubble', 'peanut'].map((k) => [k, spriteTex(k)]));
  TEX.mill = millTex();
  const MOON = [-40, 112, 265];
  const moon = follow(mesh(new THREE.CircleGeometry(8, 32), new THREE.MeshBasicMaterial({ color: '#f6f2de', fog: false }), { cast: false }), () => MOON, true); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#bcd0ff', transparent: true, opacity: 0.5, depthWrite: false, fog: false })); moonGlow.scale.setScalar(62); follow(moonGlow, () => [MOON[0] * 0.997, MOON[1] * 0.997, MOON[2] * 0.997]); scene.add(moonGlow);
  const starsM = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 1800 }, (_, i) => { const k = Math.floor(i / 3), a = hash(k, 1) * PI * 2, e = 0.08 + hash(k, 2) * 1.3; return [Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500][i % 3]; }), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 1.8, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }));
  starsM.frustumCulled = false; starsM.onBeforeRender = (r, sc, cam) => { starsM.position.copy(cam.position); starsM.updateMatrixWorld(); }; scene.add(starsM);
  const nightSky = (cols, moonOn = true) => () => { sky.visible = true; sky.setColors(cols.top, cols.mid, cols.hor); moon.visible = moonOn; moonGlow.visible = moonOn; starsM.visible = true; };
  const indoor = () => { sky.visible = false; moon.visible = false; moonGlow.visible = false; starsM.visible = false; };

  // ---------------------------------------------------------------- effects: sprite and light pools, dynamic canvases
  const sprites = Array.from({ length: 220 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const ptLight = (root, pos, col, I, dist, decay = 1.4) => { const L = new THREE.PointLight(col, I, dist, decay); L.position.set(...pos); L.castShadow = false; root.add(L); return L; };
  // a pop: 0 -> overshoot -> 1 over d seconds from t0
  const popK = (t, t0, d = 0.25) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 0.35 * Math.sin(u * PI) * (1 - u) * 2 - (1 - u) * (1 - u) * (1 - u); };
  // a point in front of the camera (screen x, y 0..1 at depth d), for stamps and stickers

  // ---------------------------------------------------------------- props that move
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const BAG_T = tex(256, 352, bagDraw);

  // ================================================================ the back yard of a ranch house in a Californian suburb, autumn 1981, at night: the lit sliding door
  // and the patio, the shed with a bare bulb, a lawn, a swing set, fences, the edge of a pine wood in the mist, the moon;
  // and, only during the shoot, the crew: a camera on a dolly, two HMIs with their beams, the director's chair, a table
  const ya = G.yard;
  const TRAIL = [[-1.9, -4.1], [-1.85, -1.6], [-1.25, 1.4], [-0.35, 4.3], [-0.65, 7.3], [-0.35, 10.6], [-0.1, 13.0]];
  const trail = [];
  const trailG = new THREE.Group(); ya.add(trailG);
  const SHED = [5.6, -1.4];
  let shedG, houseG, crewG, dollyCam, hmiA, hmiB, beamA, beamB, chairD, scriptTB, pileTB, flashBeam, flashSpot, hmiL, workL, tvL, sceneClap;
  {
    const gt = tex(256, 256, grassDraw); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(36, 36);
    ya.add(flat(140, 140, toonMat('#ffffff', { map: gt }), 0, 0, 0));
    ya.add(flat(90, 60, '#1a2a1e', 0, 0.006, 38));
    ya.add(flat(6.6, 2.6, '#a8a296', -2.2, 0.02, -5.2));
    for (let i = 0; i < 9; i++) ya.add(flat(0.55, 0.4, '#9a958a', -1.9 + (hash(i, 3) - 0.5) * 0.1, 0.018, -3.6 + i * 0.62));
    houseG = ranchHouse(tex(256, 256, sidingDraw('#d8ccb4')), tex(256, 256, shingleDraw),
      tex(256, 256, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffe2b0'); g.addColorStop(1, '#e8a868'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.fillStyle = 'rgba(120,70,40,0.55)'; c.fillRect(W * 0.08, H * 0.62, W * 0.5, H * 0.2); c.fillRect(W * 0.1, H * 0.55, W * 0.46, H * 0.1); c.fillStyle = 'rgba(255,250,220,0.9)'; c.beginPath(); c.arc(W * 0.78, H * 0.35, 18, 0, 7); c.fill();
        c.fillStyle = 'rgba(90,60,40,0.6)'; c.fillRect(W * 0.76, H * 0.38, 6, H * 0.4); c.fillStyle = 'rgba(200,150,100,0.35)'; for (let x = 0; x < W; x += 22) c.fillRect(x, 0, 10, H * 0.25); }),
      tex(128, 96, (c, W, H) => { c.fillStyle = '#ffe0a8'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(150,90,50,0.5)'; c.fillRect(0, H * 0.7, W, H * 0.3); c.fillRect(0, 0, W, H * 0.22); c.fillStyle = '#c84a3a'; c.fillRect(W * 0.1, H * 0.12, W * 0.8, 6); }),
      tex(128, 96, (c, W, H) => { c.fillStyle = '#5a7ab8'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(160,200,255,0.8)'; c.fillRect(W * 0.3, H * 0.3, W * 0.4, H * 0.35); c.fillStyle = 'rgba(20,20,40,0.5)'; c.fillRect(0, H * 0.75, W, H * 0.25); }));
    houseG.position.set(0, 0, -10); ya.add(houseG);
    K.lamp(ya, { kind: 'sconce', x: -3.4, y: 2.0, z: -6.45, color: '#ffd8a0', light: { intensity: 1.6, distance: 7 } });
    ptLight(ya, [-2.0, 1.3, -5.6], '#ffc890', 2.2, 7);
    tvL = ptLight(ya, [5.0, 1.5, -6.0], '#8ab0ff', 0.6, 5);
    // the shed (door towards -x, at x = 4.6)
    shedG = gardenShed(tex(256, 256, plankDraw('#8a4a32', 8))); shedG.position.set(SHED[0], 0, SHED[1]); shedG.rotation.y = -PI / 2; ya.add(shedG);
    ptLight(ya, [4.35, 2.05, -1.4], '#ffd8a0', 1.5, 6);
    // the patio: two lawn chairs, a kettle grill; the swing set, a wagon, the bins, a hose
    for (const [x, z, yw] of [[-4.3, -5.0, 0.5], [-3.3, -4.6, -0.3]]) { const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = yw; ya.add(ch);
      for (const s of [-1, 1]) { ch.add(box(0.03, 0.04, 0.6, '#c8ccd0', s * 0.28, 0.38, 0, 0.003)); ch.add(box(0.03, 0.4, 0.03, '#c8ccd0', s * 0.28, 0.2, 0.25, 0.002)); ch.add(box(0.03, 0.4, 0.03, '#c8ccd0', s * 0.28, 0.2, -0.25, 0.002)); }
      for (let i = 0; i < 5; i++) ch.add(box(0.56, 0.015, 0.08, i % 2 ? '#3a8a6a' : '#f0e8d0', 0, 0.4, -0.22 + i * 0.11, 0.002)); const bk = box(0.56, 0.6, 0.03, '#3a8a6a', 0, 0.68, -0.3, 0.003); bk.rotation.x = -0.25; ch.add(bk); }
    { const gr = new THREE.Group(); gr.position.set(0.7, 0, -5.4); ya.add(gr); gr.add(ball(0.28, '#1a1a1a', 0, 0.85, 0, 0.006)); gr.children[0].scale.y = 0.8; for (let i = 0; i < 3; i++) { const a = i * 2.1, l = cylM(0.015, 0.015, 0.8, '#2a2a2a', Math.sin(a) * 0.18, 0.4, Math.cos(a) * 0.18, 0.002); l.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); ya.add(l); l.position.add(gr.position); } }
    { const sw = new THREE.Group(); sw.position.set(-7.4, 0, 0.6); sw.rotation.y = 0.3; ya.add(sw);
      for (const x of [-1.3, 1.3]) for (const s of [-1, 1]) { const l = cylM(0.04, 0.04, 2.3, '#c84a3a', x, 1.1, s * 0.45, 0.004); l.rotation.x = s * 0.4; sw.add(l); }
      { const bar = cylM(0.05, 0.05, 2.8, '#c84a3a', 0, 2.15, 0, 0.004); bar.rotation.z = PI / 2; sw.add(bar); }
      for (const x of [-0.55, 0.55]) { for (const s of [-1, 1]) sw.add(cylM(0.006, 0.006, 1.6, '#9a9a9a', x + s * 0.18, 1.35, 0, 0)); sw.add(box(0.42, 0.04, 0.16, '#2a2a2a', x, 0.55, 0, 0.003)); } }
    { const wg = new THREE.Group(); wg.position.set(3.2, 0, -3.1); wg.rotation.y = 0.6; ya.add(wg); wg.add(box(0.5, 0.18, 0.9, '#c8322a', 0, 0.28, 0, 0.005)); for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const w = cylM(0.08, 0.08, 0.04, '#1a1a1a', x * 0.26, 0.09, z * 0.3, 0.003); w.rotation.z = PI / 2; wg.add(w); }
      const hd = cylM(0.012, 0.012, 0.7, '#2a2a2a', 0, 0.4, 0.75, 0.002); hd.rotation.x = 1.1; wg.add(hd); }
    for (const x of [6.9, 7.6]) { ya.add(cylM(0.28, 0.25, 0.9, '#5a6a5a', x, 0.45, -6.0, 0.005)); ya.add(cylM(0.3, 0.3, 0.06, '#4a5a4a', x, 0.92, -6.0, 0.004)); }
    { const hz = mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 24), toonMat('#3a8a3a')); hz.rotation.x = PI / 2; hz.position.set(-5.9, 0.04, -6.0); ya.add(hz); }
    // fences and the neighbours' houses
    const ft = tex(256, 256, plankDraw('#9a7a5a', 10)); ft.wrapS = THREE.RepeatWrapping; ft.repeat.set(6, 1);
    for (const x of [-11, 11]) fenceRun(ya, x, -7.5, 7.2, ft);
    for (const [x, z, col] of [[-19, -6, '#c8b8a0'], [19, -4, '#a8b4c0'], [-20, 4, '#b8a890']]) { ya.add(box(8, 2.8, 7, col, x, 1.4, z, 0.014)); const r = box(8.6, 0.12, 7.6, '#3a3030', x, 3.0, z, 0.008); ya.add(r);
      for (let k = 0; k < 2; k++) ya.add(plane(1.0, 0.8, glowMat(k ? '#ffd890' : '#9ab8ff'), x + (x < 0 ? 4.02 : -4.02), 1.6, z - 1.5 + k * 2.6)); ya.children.at(-1).rotation.y = x < 0 ? PI / 2 : -PI / 2; ya.children.at(-2).rotation.y = x < 0 ? PI / 2 : -PI / 2; }
    // the wood: pines from z = 7.5, a gap where the trail goes in
    const pines = [];
    for (let i = 0; i < 520; i++) { const x = -34 + hash(i, 1) * 68, z = 7.6 + Math.pow(hash(i, 2), 1.4) * 40; if (z < 13 && x > -1.9 && x < 0.9) continue; pines.push([x, z, 0.8 + hash(i, 3) * 0.75]); }
    forest(ya, pines);
    for (let i = 0; i < 40; i++) { const x = -18 + hash(i, 11) * 36, z = 6.8 + hash(i, 12) * 2.2; if (x > -2.2 && x < 1.2) continue; const b = ball(0.4 + hash(i, 13) * 0.35, '#1e3a26', x, 0.25, z, 0.006); b.scale.y = 0.65; ya.add(b); }
    K.haze(ya, { center: [0, 0.9, 10], size: [40, 2.0, 7], color: '#7a90c0', opacity: 0.13, layers: 6 });
    // the trail of sweets: from the sliding door into the wood
    const seg = []; let Ltot = 0; for (let i = 0; i < TRAIL.length - 1; i++) { const a = TRAIL[i], b = TRAIL[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push([a, b, Ltot, l]); Ltot += l; }
    const at = (s) => { for (const [a, b, s0, l] of seg) if (s <= s0 + l) { const u = (s - s0) / l; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[0] - a[0], b[1] - a[1])]; } const l = seg.at(-1); return [l[1][0], l[1][1], 0]; };
    for (let s = 0.2, i = 0; s < Ltot; s += 0.4, i++) { const [x, z, yw] = at(s), jx = (hash(i, 31) - 0.5) * 0.12, jz = (hash(i, 32) - 0.5) * 0.12;
      const m = candy(HER[i % 3], 0.004); m.position.set(x + jx, 0.017, z + jz); m.rotation.y = hash(i, 33) * 3; trailG.add(m); trail.push({ m, x: x + jx, z: z + jz, s, i, yaw: yw }); }
    // the crew (only during the shoot)
    crewG = new THREE.Group(); ya.add(crewG);
    const DOLLY = [-0.4, 2.4], aimYaw = Math.atan2(4.6 - DOLLY[0], -1.3 - DOLLY[1]);
    { const d = new THREE.Group(); d.position.set(DOLLY[0], 0, DOLLY[1]); d.rotation.y = aimYaw; crewG.add(d);
      d.add(box(0.9, 0.22, 1.2, '#3a3a42', 0, 0.2, 0, 0.008)); for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const w = cylM(0.09, 0.09, 0.06, '#1a1a1a', x * 0.4, 0.09, z * 0.5, 0.003); w.rotation.z = PI / 2; d.add(w); }
      dollyCam = filmCamera(); dollyCam.position.y = 0.3; d.add(dollyCam);
      for (const s of [-1, 1]) { const r = box(0.06, 0.04, 6, '#8a8a92', s * 0.42, 0.02, 0, 0.003); r.rotation.y = PI / 2; r.position.set(s * 0.42, 0.02, 0); d.add(r); } }
    for (let k = -3; k <= 3; k++) { const p = V(DOLLY[0], 0, DOLLY[1]).addScaledVector(V(Math.cos(aimYaw), 0, -Math.sin(aimYaw)), k * 0.8); crewG.add(box(0.12, 0.05, 1.1, '#6a4a2e', p.x, 0.025, p.z, 0.003)); crewG.children.at(-1).rotation.y = aimYaw; }
    chairD = directorChair(tex(256, 96, chairDraw('DIRECTOR'))); chairD.position.set(-2.1, 0, 3.1); chairD.rotation.y = aimYaw - 0.3; crewG.add(chairD);
    const aimH = (g, x, z, T) => { g.position.set(x, 0, z); g.rotation.y = Math.atan2(T[0] - x, T[2] - z); g.userData.head.rotation.x = Math.atan2(2.6 - T[1], Math.hypot(T[0] - x, T[2] - z)); };
    hmiA = hmi(); aimH(hmiA, 0.6, 4.5, [4.4, 1.0, -0.9]); crewG.add(hmiA);
    hmiB = hmi(); aimH(hmiB, 1.6, -4.4, [4.4, 1.0, -0.9]); crewG.add(hmiB);
    beamA = K.shaft(crewG, { from: [0.6, 2.6, 4.5], to: [4.4, 0.6, -0.9], r0: 0.3, r1: 1.5, color: '#e8f0ff', opacity: 0.09 });
    beamB = K.shaft(crewG, { from: [1.6, 2.6, -4.4], to: [4.4, 0.6, -0.9], r0: 0.3, r1: 1.3, color: '#e8f0ff', opacity: 0.08 });
    { const tb = foldTable(1.3, 0.72, 0.74, '#e8e4da'); tb.position.set(-2.9, 0, 1.5); crewG.add(tb);
      scriptTB = plane(0.3, 0.4, toonMat('#ffffff', { map: tex(192, 256, scriptDraw) }), -2.86, 0.763, 1.32); scriptTB.rotation.set(-PI / 2, 0, 0.2); crewG.add(scriptTB);
      pileTB = new THREE.Group(); pileTB.position.set(-2.85, 0.77, 1.32); crewG.add(pileTB);
      for (let i = 0; i < 46; i++) { const a = hash(i, 41) * PI * 2, r = Math.sqrt(hash(i, 42)) * 0.11, h = Math.max(0, 0.05 - r * 0.42); const m = candy(MMC[i % 4], 0.003); m.position.set(Math.cos(a) * r, 0.008 + h * hash(i, 43), Math.sin(a) * r * 0.8); m.rotation.set((hash(i, 44) - 0.5) * 0.8, hash(i, 45) * 3, (hash(i, 46) - 0.5) * 0.8); pileTB.add(m); }
      for (const [x, z, col] of [[-3.35, 1.32, '#f4f0e8'], [-3.25, 1.62, '#c8322a']]) { crewG.add(cylM(0.04, 0.035, 0.1, col, x, 0.81, z, 0.003)); }
      crewG.add(cylM(0.06, 0.06, 0.3, '#3a6ab8', -2.4, 0.91, 1.62, 0.004)); crewG.add(box(0.36, 0.06, 0.26, '#d8a050', -2.45, 0.79, 1.3, 0.003)); }
    const cable = (pts, col = '#151515') => { const cv = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0.02, z))); crewG.add(mesh(new THREE.TubeGeometry(cv, 40, 0.018, 6, false), toonMat(col), { cast: false })); };
    cable([[0.6, 4.5], [-0.8, 5.0], [-3.0, 4.6], [-4.6, 4.2]]); cable([[1.6, -4.4], [0.6, -3.0], [-0.4, -0.5], [-2.6, 2.6], [-4.6, 4.0]]); cable([[-0.4, 2.4], [-1.4, 3.6], [-4.4, 4.0]]);
    { const gen = box(0.9, 0.6, 0.6, '#c8a03a', -4.9, 0.3, 4.2, 0.008); crewG.add(gen); crewG.add(box(0.5, 0.2, 0.3, '#2a2a2a', -4.9, 0.7, 4.2, 0.004)); }
    for (const [x, z] of [[0.6, 4.5], [1.6, -4.4]]) for (let k = 0; k < 3; k++) { const a = k * 2.1; crewG.add(box(0.22, 0.12, 0.14, '#3a2a1e', x + Math.sin(a) * 0.36, 0.06, z + Math.cos(a) * 0.36, 0.003)); }
    // a flashlight beam for the hook
    flashSpot = new THREE.SpotLight('#fff2d0', 0, 14, 0.42, 0.55, 1.3); flashSpot.castShadow = false; ya.add(flashSpot); ya.add(flashSpot.target);
    flashBeam = K.shaft(ya, { from: [0, 1, 0], to: [0, 0, 1], r0: 0.04, r1: 0.7, color: '#fff2d0', opacity: 0.12 }); flashBeam.visible = false;
    hmiL = ptLight(ya, [3.2, 2.4, 0.6], '#eef4ff', 0, 9); workL = ptLight(ya, [-2.6, 1.9, 2.1], '#ffd8a0', 0, 5);
  }
  const shedDoor = shedG.userData.piv, shedHandle = shedG.userData.handle;
  const handleW = () => { shedG.updateMatrixWorld(true); return shedHandle.getWorldPosition(V()); };

  // ================================================================ the production office, Los Angeles 1981: cream walls, a wooden dado, a carpet, blinds and palms in the
  // window, the producer's desk (beige phone, typewriter, scripts, ashtray, lamp), a corkboard with storyboards, a poster,
  // the director's filing cabinet with a lock
  const pr = G.prod;
  const prodRoom = K.room({ w: 6.5, d: 5.5, h: 2.9, wall: 'plaster', wallColor: '#e6d8bc', wainscot: { color: '#7a5638', h: 0.9 }, floor: 'carpet', floorColor: '#a8683a', seed: 21,
    window: { wall: 'left', x: -0.4, y: 1.6, w: 1.7, h: 1.3, light: 1.5, view: 'day' } }); pr.add(prodRoom.group);
  prodRoom.window.glass.material.map = tex(512, 400, palmsDraw); prodRoom.window.glass.material.needsUpdate = true;
  const PDESK = [0.3, -1.2], PROD = [0.3, -1.9];
  let prodPhone, prodHs, cabDrawer, cabKey, prodScript;
  {
    const bl = prodRoom.decor('left'); for (let i = 0; i < 6; i++) { const s = box(1.78, 0.018, 0.07, '#f0ece0', -0.4, 2.0 + i * 0.05, 0.08, 0.002); s.rotation.x = 0.6; bl.add(s); } bl.add(box(1.82, 0.08, 0.06, '#e8e4d8', -0.4, 2.3, 0.08, 0.003));
    const dk = execDesk('#8a5a34', '#6a4224', 1.7); dk.position.set(PDESK[0], 0, PDESK[1]); pr.add(dk);
    const ch = plainChair('#3a3a3a', '#7a2a2a'); ch.position.set(PROD[0], 0, PROD[1] - 0.05); pr.add(ch);
    prodPhone = phoneBase('#e8dcc0', '#c8b890'); prodPhone.position.set(-0.2, 0.79, -1.15); prodPhone.rotation.y = 0.25; pr.add(prodPhone);
    prodHs = prop(handset('#e8dcc0'));
    { const tw = typewriter(); tw.position.set(0.85, 0.79, -1.3); tw.rotation.y = -0.3; pr.add(tw); }
    for (let i = 0; i < 4; i++) { const s = box(0.24, 0.025, 0.32, ['#f4f0e4', '#e8d8b8', '#f4f0e4', '#d8e4f0'][i], 0.85, 0.8 + i * 0.026, -0.82, 0.002); s.rotation.y = (hash(i, 4) - 0.5) * 0.3; pr.add(s); }
    pr.add(cylM(0.07, 0.06, 0.03, '#3a8a9a', -0.45, 0.805, -0.85, 0.003));
    K.lamp(pr, { kind: 'desk', x: -0.55, y: 0.79, z: -1.45, shade: '#2f5a4a', light: { intensity: 1.2, distance: 4 } });
    const cork = new THREE.Group(); cork.position.set(-0.4, 1.75, -2.73); pr.add(cork); cork.add(box(2.2, 1.1, 0.04, '#b88a5a', 0, 0, 0, 0.006));
    for (let i = 0; i < 8; i++) { const c = plane(0.42, 0.36, toonMat('#ffffff', { map: tex(160, 136, storyDraw(i)) }), -0.82 + (i % 4) * 0.54, 0.24 - Math.floor(i / 4) * 0.46, 0.025); c.rotation.z = (hash(i, 7) - 0.5) * 0.08; cork.add(c); cork.add(ball(0.015, ['#c8322a', '#2a5ab8', '#e8b030'][i % 3], c.position.x, c.position.y + 0.16, 0.04, 0)); }
    { const ps = plane(0.8, 1.15, toonMat('#ffffff', { map: tex(256, 368, posterDraw(1)) }), 1.75, 1.6, -2.72); pr.add(ps); pr.add(box(0.86, 1.21, 0.02, '#1a1a1a', 1.75, 1.6, -2.735, 0.004)); }
    // the filing cabinet (front towards -x) with its top drawer and key
    const cab = new THREE.Group(); cab.position.set(3.0, 0, -1.2); cab.rotation.y = -PI / 2; pr.add(cab);
    cab.add(box(0.5, 1.32, 0.6, '#7a7e84', 0, 0.66, 0, 0.008)); for (let i = 0; i < 3; i++) { cab.add(box(0.44, 0.36, 0.02, '#8a8e94', 0, 0.26 + i * 0.4, 0.305, 0.003)); cab.add(box(0.14, 0.03, 0.03, '#c8c8cc', 0, 0.36 + i * 0.4, 0.32, 0.002)); }
    cabDrawer = new THREE.Group(); cabDrawer.position.set(0, 1.06, 0.31); cab.add(cabDrawer); cabDrawer.add(box(0.44, 0.36, 0.03, '#8a8e94', 0, 0, 0, 0.004)); cabDrawer.add(box(0.14, 0.03, 0.03, '#c8c8cc', 0, 0.06, 0.02, 0.002)); cabDrawer.add(box(0.4, 0.3, 0.55, '#6a6e74', 0, -0.02, -0.29, 0.004));
    cabKey = new THREE.Group(); cabKey.position.set(0.16, 0.13, 0.025); cabDrawer.add(cabKey); cabKey.add(cylM(0.015, 0.015, 0.02, '#d8b040', 0, 0, 0, 0.002)); cabKey.children[0].rotation.x = PI / 2; cabKey.add(box(0.05, 0.012, 0.008, '#d8b040', 0, 0, 0.02, 0.001));
    pr.add(cylM(0.12, 0.1, 0.3, '#8a5a3a', 3.0, 1.47, -1.2, 0.004)); for (let i = 0; i < 3; i++) pr.add(ball(0.08, '#3a8a4a', 3.0 + (i - 1) * 0.06, 1.68 + (i % 2) * 0.05, -1.2, 0.004));
    prodScript = prop(new THREE.Group()); prodScript.add(box(0.24, 0.32, 0.03, '#c8322a', 0, 0, 0, 0.003)); prodScript.add(plane(0.2, 0.26, toonMat('#ffffff', { map: tex(160, 208, scriptDraw) }), 0, 0, 0.016));
    { const pt = new THREE.Group(); pt.position.set(-2.6, 0, -2.2); pr.add(pt); pt.add(cylM(0.2, 0.16, 0.36, '#c86a3a', 0, 0.18, 0, 0.004)); for (let i = 0; i < 6; i++) { const l = box(0.12, 0.02, 0.7, '#3a7a3a', 0, 0.6, 0.25, 0.003); const gg = new THREE.Group(); gg.position.y = 0.3; gg.rotation.y = i; gg.add(l); l.rotation.x = -0.7; pt.add(gg); } }
    { const sofa = new THREE.Group(); sofa.position.set(-2.4, 0, 0.6); sofa.rotation.y = PI / 2; pr.add(sofa); sofa.add(rbox(1.8, 0.42, 0.8, 0.08, '#6a7a5a', 0, 0.21, 0, 0.008)); sofa.add(rbox(1.8, 0.5, 0.2, 0.08, '#6a7a5a', 0, 0.62, -0.32, 0.008)); }
  }

  // ================================================================ Mars, 1981: a wood-panelled executive office (big desk, the jar of coloured sweets, a black phone, a
  // globe, books, a city in the window) and, next door, the boardroom (long table, leather chairs, pendant lamps, an easel)
  const ma = G.mars;
  const marsRoom = K.room({ w: 7, d: 6, h: 3.1, wall: 'wood', wallColor: '#6a4630', floor: 'carpet', floorColor: '#2e4a3a', seed: 31,
    window: { wall: 'back', x: 1.6, y: 1.7, w: 2.2, h: 1.5, light: 1.4, view: 'day', curtains: '#7a2a2a' } }); ma.add(marsRoom.group);
  marsRoom.window.glass.material.map = tex(512, 360, cityDraw); marsRoom.window.glass.material.needsUpdate = true;
  const MEXEC = [0, -1.8], JAR = [0.62, 0.79, -0.78];
  let marsPhone, marsHs, jarG, boardEasel, coverPiv, sketchB;
  {
    const dk = execDesk('#5a3a22', '#3e2818', 2.0); dk.position.set(0, 0, -1.0); ma.add(dk);
    const bc = bossChair('#2a1e1a'); bc.position.set(MEXEC[0], 0, MEXEC[1] - 0.08); ma.add(bc);
    marsPhone = phoneBase('#141414'); marsPhone.position.set(-0.6, 0.79, -0.95); marsPhone.rotation.y = 0.2; ma.add(marsPhone);
    marsHs = prop(handset('#141414'));
    jarG = candyJar(); jarG.position.set(...JAR); ma.add(jarG);
    ma.add(box(0.36, 0.05, 0.26, '#2a2018', 0.15, 0.81, -0.75, 0.003)); ma.add(cylM(0.012, 0.012, 0.16, '#c8a050', 0.25, 0.86, -0.72, 0.002));
    K.lamp(ma, { kind: 'desk', x: -0.85, y: 0.79, z: -1.3, shade: '#1e4a2e', light: { intensity: 1.0, distance: 4 } });
    { const bs = bookShelf(2.0, 2.4, 3); bs.position.set(-2.2, 0, -2.78); ma.add(bs); }
    { const gl = new THREE.Group(); gl.position.set(2.6, 0, -1.6); ma.add(gl); gl.add(cylM(0.2, 0.25, 0.06, '#5a3a22', 0, 0.03, 0, 0.003)); gl.add(cylM(0.03, 0.03, 0.8, '#5a3a22', 0, 0.45, 0, 0.003)); const gb = ball(0.28, '#3a7ab8', 0, 1.0, 0, 0.006); gl.add(gb); const ld = ball(0.282, '#5a9a4a', 0, 1.0, 0, 0); ld.scale.set(0.6, 0.8, 0.7); ld.position.x = 0.05; gl.add(ld); }
    { const pt = plane(1.1, 0.8, toonMat('#ffffff', { map: tex(256, 186, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#e8c88a'); g.addColorStop(1, '#8aa86a'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#5a7a4a'; c.beginPath(); c.moveTo(0, H * 0.7); c.quadraticCurveTo(W * 0.4, H * 0.4, W, H * 0.66); c.lineTo(W, H); c.lineTo(0, H); c.fill(); }) }), -3.43, 1.7, -0.4); pt.rotation.y = PI / 2; ma.add(pt); ma.add(box(0.04, 0.9, 1.2, '#c8a050', -3.45, 1.7, -0.4, 0.004)); }
    for (const x of [-0.6, 0.6]) { const c = plainChair('#4a2e1c', '#6a2a22'); c.position.set(x, 0, 0.35); c.rotation.y = PI; ma.add(c); }
    // the boardroom (x + 14)
    const brd = K.room({ w: 8, d: 6, h: 3.1, wall: 'wood', wallColor: '#4a3a2e', floor: 'carpet', floorColor: '#3a2a3a', seed: 33 }); brd.group.position.x = 14; ma.add(brd.group);
    ma.add(rbox(3.9, 0.08, 1.4, 0.04, '#3a2416', 14, 0.76, -0.5, 0.008)); for (const x of [12.5, 15.5]) ma.add(box(0.2, 0.72, 0.9, '#2a1a10', x, 0.36, -0.5, 0.006));
    for (const x of [13.25, 14.1, 14.95]) { const c = bossChair('#1e1a1a'); c.position.set(x, 0, -1.55); ma.add(c); ma.add(box(0.3, 0.012, 0.22, '#f4f0e4', x, 0.805, -0.7, 0.002)); ma.add(cylM(0.035, 0.03, 0.12, '#e8e8ee', x + 0.3, 0.86, -0.75, 0.003)); }
    for (const x of [13.0, 15.0]) K.lamp(ma, { kind: 'pendant', x, y: 2.55, z: -0.5, drop: 0.55, shade: '#2a3a2a', light: { intensity: 1.6, distance: 6 } });
    ma.add(cylM(0.07, 0.06, 0.22, '#c8e0f0', 14.6, 0.91, -0.35, 0.003));
    { const p = plane(1.6, 1.0, toonMat('#ffffff', { map: tex(256, 160, cityDraw) }), 14, 1.75, -2.93); ma.add(p); ma.add(box(1.7, 1.1, 0.03, '#c8a050', 14, 1.75, -2.95, 0.004)); }
    // the easel at the end of the table: a cover sheet that flips over, the sketch under it
    sketchB = tex(512, 576, sketchDraw);
    boardEasel = easel(sketchB); boardEasel.position.set(16.75, 0, -0.75); boardEasel.rotation.y = Math.atan2(14 - 16.75, 1.6 + 0.75); boardEasel.scale.setScalar(0.85); ma.add(boardEasel);
    coverPiv = new THREE.Group(); coverPiv.position.set(0, 2.17, 0.08); boardEasel.add(coverPiv); { const cv = plane(1.34, 1.54, toonMat('#ffffff', { map: tex(256, 296, coverDraw) }), 0, -0.77, 0); coverPiv.add(cv); const bk = plane(1.34, 1.54, toonMat('#e8e2d2'), 0, -0.77, -0.003); bk.rotation.y = PI; coverPiv.add(bk); }
    ptLight(ma, [14.4, 2.6, 1.6], '#ffe8c8', 1.0, 7);
  }

  // ================================================================ your office at Hershey, 1981: patterned wallpaper, a dado, the window with the chocolate factory and
  // its chimneys, a desk (red phone, name plate, contract, candy bowl), easels with ad posters; next door the studio
  // where the TV ad is shot (starry backdrop, a giant bag, a TV camera on a pedestal, lights, a billboard proof)
  const he = G.hershey;
  const herRoom = K.room({ w: 7, d: 6, h: 3, wall: 'wallpaper', wallColor: '#d8c49a', wainscot: { color: '#6a4228', h: 1.0 }, floor: 'carpet', floorColor: '#7a3a2a', seed: 41,
    window: { wall: 'back', x: -0.9, y: 1.7, w: 2.6, h: 1.55, light: 1.4, view: 'day', curtains: '#8a5a2a' } }); he.add(herRoom.group);
  const facD = dyn(640, 400); facD.draw(0, factoryDraw(0)); herRoom.window.glass.material.map = facD.tex; herRoom.window.glass.material.needsUpdate = true;
  const YOU = [0.4, -1.75], HDESK = [0.4, -1.0];
  let herPhone, herHs, contractD, contractP, nameP, caseP, penP, chartD, easelR, easelL;
  {
    const dk = execDesk('#7a4a2a', '#5a3218', 2.0); dk.position.set(HDESK[0], 0, HDESK[1]); he.add(dk);
    const bc = bossChair('#5a2a1a'); bc.position.set(YOU[0], 0, YOU[1] - 0.08); he.add(bc);
    herPhone = phoneBase('#b8302a', '#f4f0e8'); herPhone.position.set(-0.25, 0.79, -0.85); herPhone.rotation.y = 0.25; he.add(herPhone);
    herHs = prop(handset('#b8302a'));
    nameP = new THREE.Group(); nameP.position.set(0.95, 0.79, -0.6); nameP.rotation.y = -0.15; he.add(nameP); { const p = box(0.42, 0.1, 0.06, '#5a3a1a', 0, 0.05, 0, 0.003); p.rotation.x = -0.35; nameP.add(p); const f = plane(0.4, 0.085, toonMat('#ffffff', { map: tex(320, 68, nameDraw) }), 0, 0.055, 0.035); f.rotation.x = -0.35; nameP.add(f); }
    contractD = dyn(384, 512); contractD.draw(0, contractDraw(0));
    contractP = plane(0.3, 0.4, toonMat('#ffffff', { map: contractD.tex }), 0.45, 0.807, -1.22); contractP.rotation.set(-PI / 2, 0, 0); he.add(contractP);
    penP = prop(new THREE.Group()); { const b = cylM(0.008, 0.006, 0.14, '#1a1a2a', 0, 0.07, 0, 0.002); penP.add(b); penP.add(cylM(0.009, 0.009, 0.02, '#c8a050', 0, 0.13, 0, 0.001)); }
    caseP = prop(briefcase());
    { const bw = new THREE.Group(); bw.position.set(-0.3, 0.79, -0.6); he.add(bw); bw.add(cylM(0.12, 0.07, 0.06, '#d8e8f0', 0, 0.03, 0, 0.003)); for (let i = 0; i < 18; i++) { const c = candy(HER[i % 3], 0.002); const a = hash(i, 5) * 6.28, r = Math.sqrt(hash(i, 6)) * 0.09; c.position.set(Math.cos(a) * r, 0.065, Math.sin(a) * r); bw.add(c); } }
    K.lamp(he, { kind: 'desk', x: 1.25, y: 0.79, z: -1.3, shade: '#5a3a1a', light: { intensity: 1.0, distance: 4 } });
    easelL = easel(tex(320, 368, adDraw(0))); easelL.position.set(2.45, 0, -1.9); easelL.rotation.y = -0.55; he.add(easelL);
    chartD = dyn(320, 368); chartD.draw(-1, adDraw(1));
    easelR = easel(chartD.tex); easelR.position.set(2.75, 0, -0.35); easelR.rotation.y = -0.95; he.add(easelR);
    { const bs = bookShelf(1.6, 2.2, 7); bs.position.set(-3.38, 0, -0.6); bs.rotation.y = PI / 2; he.add(bs); }
    { const fr = new THREE.Group(); fr.position.set(1.6, 1.85, -2.93); he.add(fr); fr.add(box(0.8, 0.6, 0.03, '#c8a050', 0, 0, 0, 0.004)); fr.add(plane(0.7, 0.5, toonMat('#ffffff', { map: tex(256, 184, factoryDraw(0.3)) }), 0, 0, 0.018)); }
    for (const x of [-0.2, 1.0]) { const c = plainChair('#5a3a22', '#8a3a2a'); c.position.set(x, 0, 0.35); c.rotation.y = PI; he.add(c); }
    // the ad studio (x + 16)
    he.add(flat(14, 10, '#2a2a30', 16, 0.004, 0)); const bd = plane(9, 4.6, glowMat('#ffffff', { map: tex(1024, 524, starsDraw) }), 16, 2.3, -3.2); he.add(bd);
    { const cyc = mesh(new THREE.CylinderGeometry(1.2, 1.2, 9, 16, 1, true, PI / 2, PI / 2), toonMat('#1a1a3a', { side: THREE.DoubleSide })); cyc.rotation.z = PI / 2; cyc.position.set(16, 1.2, -2.0); he.add(cyc); }
    const gb = orangeBag(BAG_T); gb.scale.setScalar(7); gb.position.set(17.9, 0.78, -2.3); gb.rotation.set(0, -0.35, -0.08); he.add(gb);
    for (let i = 0; i < 14; i++) { const c = candy(HER[i % 3], 0.006); c.scale.setScalar(5); c.position.set(16.6 + hash(i, 61) * 2.4, 0.09, -1.6 + hash(i, 62) * 1.0); c.rotation.y = hash(i, 63) * 3; he.add(c); }
    const tvc = tvCamera(); tvc.position.set(15.2, 0, 1.4); tvc.rotation.y = PI - 0.05; he.add(tvc);
    for (const [x, z, yw] of [[12.8, 0.2, 0.9], [19.2, 0.4, -0.9]]) { const h = hmi(); h.position.set(x, 0, z); h.rotation.y = yw + PI; h.userData.head.rotation.x = 0.25; he.add(h); }
    { const bb = new THREE.Group(); bb.position.set(12.3, 0, -1.4); bb.rotation.y = 0.7; he.add(bb); for (const s of [-1, 1]) bb.add(box(0.08, 1.2, 0.08, '#3a3a40', s * 0.9, 0.6, 0, 0.003)); bb.add(box(2.1, 1.1, 0.06, '#1a1a1e', 0, 1.7, 0, 0.006)); bb.add(plane(2.0, 1.0, toonMat('#ffffff', { map: tex(512, 256, billDraw) }), 0, 1.7, 0.035)); }
    ptLight(he, [16.4, 2.6, 0.6], '#fff0e0', 2.2, 9); ptLight(he, [14.0, 2.0, -0.5], '#c8d8ff', 1.0, 6);
  }

  // ================================================================ the factory: a brick hall with high windows, the line (a hopper pours the orange, yellow and brown
  // sweets onto a belt, the bagging machine), sacks of peanuts, workers in white; and the loading dock (three trucks)
  const fa = G.factory;
  const facRoom = K.room({ w: 18, d: 12, h: 6, wall: 'brick', wallColor: '#9a5a44', floor: 'concrete', floorColor: '#8a8a84', seed: 51,
    window: { wall: 'back', x: -3.5, y: 4.3, w: 6, h: 1.6, light: 1.6, view: 'day' } }); fa.add(facRoom.group);
  const NC = 170, NF = 36;
  let beltC, fallC, beltTex, bagger, dockBoxes = [];
  {
    const cv = conveyor(10); cv.position.set(0, 0, -1); fa.add(cv); beltTex = cv.userData.tex;
    beltC = new THREE.InstancedMesh(CANDY_G, toonMat('#ffffff'), NC); fallC = new THREE.InstancedMesh(CANDY_G, toonMat('#ffffff'), NF); const col = new THREE.Color();
    for (let i = 0; i < NC; i++) beltC.setColorAt(i, col.set(HER[i % 3])); for (let i = 0; i < NF; i++) fallC.setColorAt(i, col.set(HER[(i + 1) % 3]));
    beltC.frustumCulled = fallC.frustumCulled = false; fa.add(beltC); fa.add(fallC);
    { const hp = new THREE.Group(); hp.position.set(-4.6, 0, -1); fa.add(hp); hp.add(cylM(0.7, 0.14, 0.9, '#b8bcc4', 0, 1.95, 0, 0.01)); hp.add(cylM(0.72, 0.72, 0.3, '#b8bcc4', 0, 2.55, 0, 0.008)); hp.add(cylM(0.1, 0.1, 0.3, '#9aa0a8', 0, 1.4, 0, 0.004));
      const top = cylM(0.66, 0.66, 0.02, '#f07a1e', 0, 2.68, 0, 0); hp.add(top); for (let i = 0; i < 30; i++) { const c = candy(HER[i % 3], 0); const a = hash(i, 71) * 6.28, r = Math.sqrt(hash(i, 72)) * 0.6; c.position.set(Math.cos(a) * r, 2.7, Math.sin(a) * r); c.scale.setScalar(1.3); hp.add(c); }
      for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) hp.add(box(0.08, 2.6, 0.08, '#6a6a72', x, 1.3, z, 0.004)); hp.add(box(0.5, 0.05, 1.6, '#c8a03a', -0.9, 2.2, 0, 0.004)); }
    bagger = machine('#c8622a'); bagger.position.set(5.6, 0, -1.0); bagger.rotation.y = -PI / 2; fa.add(bagger);
    { const t = foldTable(1.4, 0.9, 0.85, '#b8bcc4'); t.position.set(6.6, 0, 0.6); fa.add(t); for (let i = 0; i < 10; i++) { const b = orangeBag(BAG_T); b.position.set(6.1 + (i % 5) * 0.24, 0.99 + Math.floor(i / 5) * 0.06, 0.45 + Math.floor(i / 5) * 0.2); b.rotation.set(-PI / 2 + 0.15, 0, (hash(i, 9) - 0.5) * 0.4); fa.add(b); } }
    const sk = tex(256, 160, sackDraw); for (let i = 0; i < 5; i++) { const s = rbox(0.62, 0.34, 0.42, 0.12, toonMat('#ffffff', { map: sk }), -3.4 + (i % 3) * 0.64 - (i >= 3 ? -0.3 : 0), 0.17 + (i >= 3 ? 0.33 : 0), 0.5, 0.008); s.rotation.y = (hash(i, 8) - 0.5) * 0.3; fa.add(s); }
    { const op = cylM(0.4, 0.3, 0.3, '#c8a878', -2.0, 0.15, 0.6, 0.006); fa.add(op); }
    for (const x of [-6, -2, 2, 6]) K.lamp(fa, { kind: 'pendant', x, y: 4.6, z: -1.0, drop: 1.3, shade: '#3a5a4a', light: { intensity: 2.0, distance: 9 } });
    for (let i = 0; i < 4; i++) { const p = box(0.3, 6, 0.3, '#6a3a2a', -8.7 + i * 5.8, 3, -5.8, 0.006); fa.add(p); }
    fa.add(box(1.6, 2.2, 0.6, '#3a6a8a', -7.6, 1.1, -5.4, 0.008)); fa.add(plane(1.0, 0.5, glowMat('#9ae0a0'), -7.6, 1.6, -5.09));
    { const sg = plane(3.2, 0.7, toonMat('#ffffff', { map: tex(512, 112, signDraw('LÍNEA 3', '#f4f0e4', '#5a2e14')) }), 0, 4.0, -5.88); fa.add(sg); }
    // the loading dock (z ~ 40): a wall with three bays, a truck backed into each one
    fa.add(flat(26, 16, '#8a8a84', 0, 0.004, 40));
    for (const [x0, x1] of [[-13, -6.5], [-3.5, -1.5], [1.5, 3.5], [6.5, 13]]) fa.add(box(x1 - x0, 5, 0.4, '#9a5a44', (x0 + x1) / 2, 2.5, 32.6, 0.012));
    for (const x of [-5, 0, 5]) { fa.add(box(3.0, 1.6, 0.4, '#9a5a44', x, 4.2, 32.6, 0.01)); fa.add(box(3.1, 0.12, 0.5, '#e8c040', x, 3.38, 32.6, 0.004)); for (const s of [-1, 1]) fa.add(box(0.14, 3.4, 0.5, '#e8c040', x + s * 1.5, 1.7, 32.62, 0.004)); }
    const ct = tex(256, 160, cartonDraw);
    for (const x of [-5, 0, 5]) {
      const tr = new THREE.Group(); tr.position.set(x, 0, 30.3); fa.add(tr); const tw = '#e4e2dc';
      for (const s of [-1, 1]) tr.add(box(0.06, 2.6, 5.0, tw, s * 1.3, 1.6, 0, 0.012)); tr.add(box(2.66, 0.06, 5.0, tw, 0, 2.9, 0, 0.012)); tr.add(box(2.6, 0.06, 5.0, '#6a5a4a', 0, 0.3, 0, 0.006)); tr.add(box(2.6, 2.6, 0.06, '#9a9890', 0, 1.6, -2.5, 0));
      tr.add(box(2.66, 0.2, 0.1, '#c8322a', 0, 0.22, 2.5, 0.003)); for (const s of [-1, 1]) tr.add(plane(0.12, 0.2, glowMat('#ff3a2a'), s * 1.15, 0.5, 2.53));
      const boxes = []; for (let i = 0; i < 18; i++) { const b = box(0.5, 0.42, 0.42, toonMat('#ffffff', { map: ct }), -0.75 + (i % 4) * 0.5, 0.54 + Math.floor(i / 8) * 0.43, 2.1 - Math.floor((i % 8) / 4) * 0.5, 0.004); if (i >= 16) b.position.set(-0.25 + (i - 16) * 0.5, 1.4, 2.1); tr.add(b); boxes.push(b); } dockBoxes.push(boxes);
      for (let i = 0; i < 6; i++) fa.add(box(0.5, 0.42, 0.42, toonMat('#ffffff', { map: ct }), x - 0.8 + (i % 3) * 0.52, 0.21 + Math.floor(i / 3) * 0.43, 35.0 + (i % 2) * 0.1, 0.004));
      fa.add(box(1.2, 0.14, 1.0, '#a88a5a', x + 0.9, 0.07, 36.2, 0.004));
    }
    for (const x of [-7.5, -2.5, 2.5, 7.5]) { const l = K.lamp(fa, { kind: 'pendant', x, y: 4.6, z: 34.5, drop: 0.4, shade: '#3a3a3a', light: { intensity: 1.6, distance: 8 } }); }
    { const sg = plane(3.4, 0.7, toonMat('#ffffff', { map: tex(512, 106, signDraw('MUELLE DE CARGA', '#f0d040', '#1a1a1a')) }), 0, 4.1, 33.02); fa.add(sg); }
  }

  // ================================================================ a cinema in June 1982, at night: the marquee with chasing bulbs (¡ESTRENO!), science-fiction posters with
  // no title, the box office, a queue in 1980s clothes, palms, lamp posts, boxy cars, searchlights in the sky, a billboard
  const st = G.street;
  const QUEUE = Array.from({ length: 8 }, (_, i) => [-2.6 + i * 0.9, 1.15 + (i % 2) * 0.22]);
  const mbA = glowMat('#ffe08a'), mbB = glowMat('#ffe08a');
  let carP, searchA, searchB;
  {
    st.add(flat(140, 14, '#3a3a44', 0, 0.005, 9)); st.add(flat(140, 4.6, '#b8b0a0', 0, 0.02, -0.3)); st.add(box(140, 0.18, 0.3, '#a8a8b0', 0, 0.09, 2.05, 0.004));
    for (let i = 0; i < 12; i++) st.add(box(2.0, 0.01, 0.14, '#e8d870', -30 + i * 6, 0.012, 9.0, 0));
    const fac = new THREE.Group(); fac.position.set(0, 0, -2.6); st.add(fac);
    fac.add(box(16, 10, 1, '#c8a878', 0, 5, -0.5, 0.02)); fac.add(box(16.2, 0.4, 1.2, '#e86a4a', 0, 10.1, -0.5, 0.008)); for (let i = 0; i < 8; i++) fac.add(box(0.4, 9.6, 0.2, '#a8805a', -7 + i * 2, 5, 0.05, 0.006));
    fac.add(box(4.4, 2.6, 0.1, '#1a1018', 0, 1.3, 0.12, 0.008)); for (const sx of [-1, 1]) fac.add(plane(1.8, 2.4, glowMat('#ffe0a0'), sx * 1.05, 1.25, 0.18));
    for (const [sx, sd] of [[-1, 0], [1, 1], [-2, 2], [2, 0]]) { const x = sx * 2.9 - Math.sign(sx) * 0.1; fac.add(box(1.3, 1.9, 0.06, '#1a1a1a', x + Math.sign(sx) * 0.6, 1.8, 0.15, 0.006)); fac.add(plane(1.15, 1.75, glowMat('#ffffff', { map: tex(128, 192, posterDraw(sd)) }), x + Math.sign(sx) * 0.6, 1.8, 0.19)); }
    const marq = new THREE.Group(); marq.position.set(0, 4.65, 0.9); fac.add(marq);
    marq.add(box(7.2, 3.0, 1.6, '#1a1a24', 0, 0, 0, 0.02)); marq.add(plane(6.8, 2.6, glowMat('#ffffff', { map: tex(1024, 392, marqDraw) }), 0, 0, 0.81));
    for (let i = 0; i < 46; i++) { const top = i < 19, bot = i >= 19 && i < 38; const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), i % 2 ? mbA : mbB, { cast: false });
      if (top || bot) b.position.set(-3.45 + (i % 19) * 0.383, top ? 1.42 : -1.42, 0.86); else b.position.set((i - 38) < 4 ? -3.55 : 3.55, -0.9 + ((i - 38) % 4) * 0.6, 0.86); marq.add(b); }
    const vs = new THREE.Group(); vs.position.set(0, 8.1, 0.6); fac.add(vs); vs.add(box(1.3, 3.6, 0.4, '#1a1a24', 0, 0, 0, 0.012));
    vs.add(plane(1.1, 3.3, glowMat('#ffffff', { map: tex(96, 320, (c, W, H) => { c.fillStyle = '#1a1a24'; c.fillRect(0, 0, W, H); 'CINE'.split('').forEach((ch, i) => letter(c, ch, W / 2, 44 + i * 76, 70, '#ff5a4a')); }) }), 0, 0, 0.21));
    const tb = F.ticketBooth('$3'); tb.position.set(-4.4, 0, -1.3); st.add(tb);
    for (let i = 0; i < 6; i++) { const h = 8 + hash(i, 1) * 6, x = i < 3 ? -13 - i * 8.5 : 13 + (i - 3) * 8.5; st.add(box(8, h, 8, ['#8a6a5a', '#6a7280', '#9a8a7a'][i % 3], x, h / 2, -7, 0.02));
      for (let k = 0; k < 8; k++) st.add(plane(0.9, 1.1, hash(i * 9 + k, 3) > 0.45 ? glowMat('#ffd890') : toonMat('#2a3040'), x - 2.7 + (k % 4) * 1.8, 3 + Math.floor(k / 4) * 2.6, -2.95)); }
    { const bb = new THREE.Group(); bb.position.set(-12.5, 7.2, -2.7); st.add(bb); bb.add(box(6.4, 3.2, 0.2, '#1a1a1e', 0, 0, 0, 0.01)); bb.add(plane(6.2, 3.0, glowMat('#ffffff', { map: tex(512, 248, billDraw) }), 0, 0, 0.11)); for (const s of [-1, 1]) bb.add(box(0.12, 2.6, 0.12, '#3a3a40', s * 2.4, -2.9, 0.1, 0.003)); }
    for (const x of [-9, 9.5, 21]) { const lp = lampPost('#ffe0b0'); lp.position.set(x, 0, 2.4); lp.rotation.y = PI / 2; st.add(lp); }
    for (const [x, s] of [[-7.2, 6.4], [7.4, 7.2], [-15, 5.8], [16, 6.8]]) { const p = palm(s, x); p.position.set(x, 0, 1.6); st.add(p); }
    for (const [x, p, yaw] of [[-8, '#6a8aa8', PI / 2], [12, '#8a2a2a', -PI / 2], [-16, '#c8b87a', PI / 2], [4.5, '#3a5a3a', -PI / 2]]) { const car = makeCar({ paint: p }); car.position.set(x, 0, 5.2); car.rotation.y = yaw; st.add(car); }
    carP = prop(makeCar({ paint: '#d8a030', roof: '#3a2a1e' }));
    searchA = K.shaft(st, { from: [-6, 10.5, -6], to: [-12, 60, -30], r0: 0.6, r1: 3.5, color: '#e8eeff', opacity: 0.1 });
    searchB = K.shaft(st, { from: [6, 10.5, -6], to: [12, 60, -30], r0: 0.6, r1: 3.5, color: '#e8eeff', opacity: 0.1 });
    ptLight(st, [0, 3.0, 1.5], '#ffd8a0', 3.2, 12); ptLight(st, [5.6, 3.0, 0.4], '#ffe8b0', 1.2, 6); ptLight(st, [-4.4, 2.2, 0.2], '#ffe0b0', 1.0, 5);
  }

  // ================================================================ the cinema hall: rows of red seats full of people lit by the screen, the projector beam from the
  // booth, curtains and sconces on the walls
  const th = G.theater;
  const SEAT_Y = 0.45;
  {
    th.add(flat(30, 24, '#2a1a22', 0, 0.004, 2));
    for (let r = 1; r < 9; r++) th.add(box(16, r * 0.16, 1.0, '#2a1a22', 0, r * 0.08, r * 1.0, 0));
    const sb = new THREE.BoxGeometry(0.56, 0.62, 0.1), ss = new THREE.BoxGeometry(0.56, 0.1, 0.48), mat = toonMat('#8a1a26'), n = 9 * 18;
    const ib = new THREE.InstancedMesh(sb, mat, n), is2 = new THREE.InstancedMesh(ss, mat, n), heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.26, 12, 8), toonMat('#3a2a30'), n), sh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 10, 8), toonMat('#4a3a4a'), n), m4 = new THREE.Matrix4(), col = new THREE.Color();
    let k = 0; for (let r = 0; r < 9; r++) for (let i = 0; i < 18; i++, k++) { const x = -6.8 + i * 0.8 + (r % 2) * 0.2, z = r * 1.0, y = r * 0.16;
      m4.makeTranslation(x, y + 0.8, z + 0.26); ib.setMatrixAt(k, m4); m4.makeTranslation(x, y + 0.42, z); is2.setMatrixAt(k, m4);
      const real = r === 0 && Math.abs(x) < 1.6; const hy = real ? -9 : y + 1.3 + hash(k, 3) * 0.12;
      m4.makeTranslation(x, hy, z - 0.02); heads.setMatrixAt(k, m4); heads.setColorAt(k, col.set(['#3a2a20', '#6a4a2a', '#2a1a14', '#c8a060', '#8a3a1e'][Math.floor(hash(k, 4) * 5)]));
      m4.compose(V(x, real ? -9 : y + 0.95, z + 0.02), new THREE.Quaternion(), V(1, 0.9, 0.7)); sh.setMatrixAt(k, m4); sh.setColorAt(k, col.set(['#3a6ab8', '#c84a6a', '#e8c040', '#5a8a5a', '#e8e0d0', '#7a3ab8'][Math.floor(hash(k, 5) * 6)])); }
    th.add(ib); th.add(is2); th.add(heads); th.add(sh);
    for (const s of [-1, 1]) { const cg = new THREE.CylinderGeometry(0.3, 0.3, 6, 12, 1, true, 0, PI); const cm = toonMat('#5a1420', { side: THREE.DoubleSide }); for (let i = 0; i < 14; i++) { const c = mesh(cg, cm); c.position.set(s * 8.2, 3, -2 + i * 0.75); c.rotation.y = s * PI / 2; th.add(c); } }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) K.lamp(th, { kind: 'sconce', x: s * 7.9, y: 2.6, z: 0.5 + i * 3, color: '#ffb070', light: false });
    th.add(box(18, 7, 0.4, '#1a1016', 0, 3.5, 10, 0.01)); th.add(plane(0.5, 0.35, glowMat('#fff4d0'), 0, 4.6, 9.78)); th.children.at(-1).rotation.y = PI;
    K.shaft(th, { from: [0, 4.6, 9.7], to: [0, 3.2, -8], r0: 0.12, r1: 2.6, color: '#d8e8ff', opacity: 0.1 });
    K.haze(th, { center: [0, 3.2, 3], size: [14, 3, 12], color: '#8a9ac8', opacity: 0.07, layers: 5 });
  }

  // ================================================================ a sweet shop, summer 1982: checked floor, shelves of sweets, the tiered stand of orange bags, the
  // counter with the register and the cashier, a magazine rack, a gumball machine, the shop window
  const sh = G.store;
  const storeRoom = K.room({ w: 9, d: 7, h: 3, wall: 'plaster', wallColor: '#f0e2c0', floor: 'checker', floorColor: '#d8d0c0', seed: 61, open: [],
    window: { wall: 'front', x: -1.6, y: 1.5, w: 3.2, h: 1.6, light: 1.5, view: 'day' } }); sh.add(storeRoom.group);
  const STAND = [0, -0.8];
  const standBags = [];
  let magP, magOpenP, magD, regG, standSign;
  {
    // the display: a red bin full of bags, a NUEVOS sign on a pole (the bags are snatched one by one)
    sh.add(box(1.7, 0.58, 1.0, '#c8322a', STAND[0], 0.29, STAND[1], 0.01)); sh.add(box(1.76, 0.05, 1.06, '#f4f0e4', STAND[0], 0.6, STAND[1], 0.005));
    sh.add(plane(1.5, 0.3, toonMat('#ffffff', { map: tex(512, 102, signDraw('CARAMELOS', '#ffd43b', '#c8322a')) }), STAND[0], 0.32, STAND[1] + 0.502));
    standSign = new THREE.Group(); sh.add(standSign); standSign.add(cylM(0.02, 0.02, 0.9, '#c8c8cc', STAND[0] - 0.7, 1.05, STAND[1] - 0.35, 0.003)); standSign.add(box(0.62, 0.3, 0.03, '#f4f0e4', STAND[0] - 0.7, 1.55, STAND[1] - 0.35, 0.004));
    standSign.add(plane(0.58, 0.26, toonMat('#ffffff', { map: tex(512, 224, signDraw('¡NUEVOS!', '#ffd43b', '#c8322a')) }), STAND[0] - 0.7, 1.55, STAND[1] - 0.333));
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const b = orangeBag(BAG_T); const x = STAND[0] - 0.65 + i * 0.26 + (r % 2) * 0.06, y = 0.66 + (i % 2) * 0.02, z = STAND[1] - 0.36 + r * 0.21; b.position.set(x, y, z); b.rotation.set(-PI / 2 + 0.45, (hash(r * 6 + i, 3) - 0.5) * 0.5, 0); sh.add(b); standBags.push({ m: b, x, y, z, r, i }); }
    // shelves of sweets on the back and side walls
    const shelfW = (x, z, ry, w) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; sh.add(g); g.add(box(w, 2.2, 0.4, '#e8e0cc', 0, 1.1, -0.05, 0.008));
      const cols = ['#c8322a', '#2a5ab8', '#e8b030', '#3a9a4a', '#e86aa8', '#f07a1e', '#7a3ab8']; for (let r = 0; r < 4; r++) { g.add(box(w - 0.06, 0.03, 0.38, '#c8c0a8', 0, 0.35 + r * 0.5, 0.0, 0.002));
        for (let i = 0; i < Math.floor(w / 0.2); i++) { const c = cols[Math.floor(hash(r * 40 + i, x * 3) * cols.length)]; g.add(box(0.16, 0.22 + 0.1 * hash(i, r), 0.14, c, -w / 2 + 0.12 + i * 0.2, 0.48 + r * 0.5, 0.06, 0.003)); } } return g; };
    shelfW(-2.2, -3.25, 0, 3.6); shelfW(2.4, -3.25, 0, 3.4); shelfW(-4.25, -0.6, PI / 2, 3.2);
    // counter, register, cashier side
    sh.add(box(2.4, 1.0, 0.7, '#8a5a34', 3.1, 0.5, 1.3, 0.01)); sh.add(box(2.5, 0.05, 0.78, '#e8e0cc', 3.1, 1.02, 1.3, 0.004));
    regG = register(); regG.position.set(3.6, 1.04, 1.25); regG.rotation.y = -PI / 2 + 0.3; sh.add(regG);
    for (let i = 0; i < 4; i++) { const j = new THREE.Group(); j.position.set(3.85 + (i % 2) * 0.18, 1.04, 1.0 + Math.floor(i / 2) * 0.16); sh.add(j); j.add(cylM(0.07, 0.07, 0.18, '#d8eef8', 0, 0.09, 0, 0.003)); j.add(cylM(0.075, 0.075, 0.03, '#c8322a', 0, 0.2, 0, 0.002)); for (let q = 0; q < 6; q++) j.add(ball(0.025, ['#ff6a9a', '#ffd43b', '#6ad0ff', '#8aff6a'][(i + q) % 4], (hash(q, i) - 0.5) * 0.08, 0.03 + q * 0.025, (hash(q, i + 3) - 0.5) * 0.08, 0)); }
    { const rk = new THREE.Group(); rk.position.set(1.4, 0, 1.75); rk.rotation.y = -0.3; sh.add(rk); rk.add(box(1.0, 1.4, 0.3, '#6a4a2e', 0, 0.7, 0, 0.006));
      const mt = tex(192, 256, magCoverDraw); for (let i = 0; i < 3; i++) { const m = plane(0.26, 0.34, toonMat('#ffffff', { map: i === 1 ? mt : tex(192, 256, posterDraw(i + 3)) }), -0.3 + i * 0.3, 1.05, 0.16); m.rotation.x = -0.2; rk.add(m); const m2 = plane(0.26, 0.34, toonMat('#ffffff', { map: i === 0 ? mt : tex(192, 256, adDraw(i)) }), -0.3 + i * 0.3, 0.6, 0.16); m2.rotation.x = -0.2; rk.add(m2); } }
    { const gm = new THREE.Group(); gm.position.set(-2.8, 0, 1.6); sh.add(gm); gm.add(cylM(0.06, 0.12, 0.9, '#c8322a', 0, 0.45, 0, 0.004)); gm.add(box(0.3, 0.25, 0.3, '#c8322a', 0, 1.0, 0, 0.004)); const gl = ball(0.25, new THREE.MeshPhongMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.35, depthWrite: false }), 0, 1.35, 0, 0.004); gm.add(gl);
      for (let i = 0; i < 26; i++) gm.add(ball(0.035, ['#ff6a9a', '#ffd43b', '#6ad0ff', '#8aff6a', '#ff8a3a'][i % 5], (hash(i, 1) - 0.5) * 0.3, 1.2 + hash(i, 2) * 0.2, (hash(i, 3) - 0.5) * 0.3, 0)); }
    sh.add(plane(2.4, 0.5, toonMat('#ffffff', { map: tex(512, 106, signDraw('DULCES · CARAMELOS', '#f4ecd8', '#c8322a')) }), 0, 2.6, -3.38));
    for (const x of [-2, 2]) K.lamp(sh, { kind: 'pendant', x, y: 2.75, z: 0, drop: 0.25, shade: '#f4f0e4', light: { intensity: 1.4, distance: 7 } });
    // the magazine: closed (cover) and open (the chart page)
    magP = prop(new THREE.Group()); magP.add(box(0.3, 0.4, 0.012, '#f4f4ee', 0, 0, 0, 0.002)); magP.add(plane(0.29, 0.39, toonMat('#ffffff', { map: tex(192, 256, magCoverDraw) }), 0, 0, 0.0065));
    magD = dyn(384, 256); magD.draw(-1, magPageDraw(0));
    magOpenP = new THREE.Group(); magOpenP.position.set(2.7, 1.05, 1.32); magOpenP.rotation.y = PI + 0.1; sh.add(magOpenP); { const pg = new THREE.PlaneGeometry(0.6, 0.4, 8, 1); const p = pg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.06); pg.computeVertexNormals();
      const pm = mesh(pg, toonMat('#ffffff', { map: magD.tex })); pm.rotation.x = -PI / 2; magOpenP.add(pm); magOpenP.add(box(0.61, 0.004, 0.41, '#e8e8e0', 0, -0.004, 0, 0)); }
    magOpenP.visible = false;
  }

  // ================================================================ a bookshop in 1982: green walls, shelves of books, a display table with a pyramid of the paperback
  // (a generic starry cover), a NOVEDAD sign, lamps
  const bk = G.books;
  const bookRoom = K.room({ w: 8, d: 6, h: 3.2, wall: 'wallpaper', wallColor: '#3a5a4a', wainscot: { color: '#5a3a22', h: 0.9 }, floor: 'boards', floorColor: '#7a5434', seed: 71,
    window: { wall: 'left', x: 0.5, y: 1.6, w: 1.6, h: 1.4, light: 1.4, view: 'day', curtains: '#8a6a3a' } }); bk.add(bookRoom.group);
  const BTAB = [0, -0.2];
  let novelP, openBookP, pageD, novelTop;
  {
    for (const [x, z, ry, w] of [[-2.0, -2.8, 0, 3.4], [2.2, -2.8, 0, 3.2], [3.8, -0.4, -PI / 2, 3.6]]) { const s = bookShelf(w, 2.6, Math.floor(x * 7 + 11)); s.position.set(x, 0, z); s.rotation.y = ry; bk.add(s); }
    bk.add(box(1.7, 0.78, 1.0, '#6a4428', BTAB[0], 0.39, BTAB[1], 0.01)); bk.add(box(1.8, 0.04, 1.08, '#4a2e18', BTAB[0], 0.8, BTAB[1], 0.004));
    const nt = tex(192, 288, novelDraw), nm = toonMat('#ffffff', { map: nt });
    const novel = () => { const g = new THREE.Group(); g.add(box(0.14, 0.2, 0.025, '#1a1a3a', 0, 0, 0, 0.002)); const f = plane(0.135, 0.195, nm, 0, 0, 0.0128); g.add(f); return g; };
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) for (const zz of [-0.25, 0.1]) { const n = novel(); n.position.set(BTAB[0] - 0.36 + i * 0.18 + r * 0.09, 0.95 + r * 0.03, BTAB[1] + zz + r * 0.0); n.rotation.set(-0.42, 0, 0); n.position.y = 0.92 + r * 0.205 * 0.45; n.position.z = BTAB[1] + zz - r * 0.06; bk.add(n); }
    novelTop = new THREE.Group(); { const n = novel(); n.rotation.set(-PI / 2, 0, 0); novelTop.add(n); } novelTop.position.set(BTAB[0] + 0.77, 0.835, BTAB[1] - 0.12); novelTop.rotation.y = -0.3; bk.add(novelTop);
    { const sg = new THREE.Group(); sg.position.set(BTAB[0] - 0.62, 0.82, BTAB[1] + 0.3); sg.rotation.y = 0.3; bk.add(sg); sg.add(box(0.36, 0.22, 0.02, '#f4ecd8', 0, 0.13, 0, 0.003)); sg.children[0].rotation.x = -0.25; const p = plane(0.34, 0.2, toonMat('#ffffff', { map: tex(256, 150, signDraw('NOVEDAD', '#ffd43b', '#c8322a', '1982')) }), 0, 0.135, 0.012); p.rotation.x = -0.25; sg.add(p); }
    novelP = prop(novel());
    pageD = dyn(768, 512); pageD.draw(-1, pageDraw(0));
    openBookP = prop(new THREE.Group()); { const pg = new THREE.PlaneGeometry(0.42, 0.28, 10, 1); const p = pg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.pow(Math.abs(p.getX(i)) / 0.21, 0.7) * 0.035); pg.computeVertexNormals(); openBookP.add(mesh(pg, toonMat('#ffffff', { map: pageD.tex }))); const cv = box(0.43, 0.29, 0.01, '#1a1a3a', 0, 0, -0.006, 0.002); openBookP.add(cv); }
    for (const x of [-2, 2]) K.lamp(bk, { kind: 'pendant', x, y: 2.95, z: 0, drop: 0.3, shade: '#2a4a3a', light: { intensity: 1.5, distance: 7 } });
    { const pl = new THREE.Group(); pl.position.set(-3.3, 0, 1.4); bk.add(pl); pl.add(cylM(0.22, 0.18, 0.4, '#a85a3a', 0, 0.2, 0, 0.004)); for (let i = 0; i < 7; i++) { const l = box(0.1, 0.02, 0.6, '#3a7a3a', 0, 0, 0.25, 0.003); const gg = new THREE.Group(); gg.position.y = 0.4; gg.rotation.y = i * 0.9; gg.add(l); l.rotation.x = -0.6; pl.add(gg); } }
    { const r = flat(2.6, 1.6, '#7a2a2a', 0, 0.006, 1.4); bk.add(r); }
  }

  // ================================================================ cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const kid = mk(PAL.kid, 3, 0.64), director = mk(PAL.director, 5), producer = mk(PAL.producer, 7, 0.95), mars = mk(PAL.mars, 9), you = mk(PAL.you, 11, 1.05);
  const board = [mk(PAL.board0, 13), mk(PAL.board1, 15), mk(PAL.board2, 17, 0.95)];
  const crew = [mk(PAL.crew0, 21), mk(PAL.crew1, 23), mk(PAL.crew2, 25, 0.95)];
  const workers = [mk(PAL.worker0, 31), mk(PAL.worker1, 33, 0.95)];
  const actorKid = mk(PAL.actorKid, 35, 0.62), cashier = mk(PAL.cashier, 37, 0.95);
  const skids = SKIDS.map((p, i) => mk(p, 41 + i * 2, [0.64, 0.62, 0.6][i]));
  const pub = PUB.map((p, i) => mk(p, 61 + i * 2, PUBS[i]));
  cast({ kid, director, producer, marsExec: mars, you, actorKid, cashier });
  board.forEach((c, i) => cast({ ['board' + i]: c })); crew.forEach((c, i) => cast({ ['crew' + i]: c })); workers.forEach((c, i) => cast({ ['worker' + i]: c }));
  skids.forEach((c, i) => cast({ ['shopKid' + i]: c })); pub.forEach((c, i) => cast({ ['pub' + i]: c }));
  const everyone = [kid, director, producer, mars, you, ...board, ...crew, ...workers, actorKid, cashier, ...skids, ...pub];
  // the producer's 1980s curls and shoulder pads
  { const cm = toonMat('#8a3e1e'); for (let i = 0; i < 40; i++) { const e = 0.05 + hash(i, 91) * 1.35, a = hash(i, 92) * PI * 2, R = 0.45; const x = Math.sin(a) * Math.cos(e) * R, y = Math.sin(e) * R + 0.04, z = Math.cos(a) * Math.cos(e) * R;
      if (z > 0.12 && y < 0.36) continue; const b = outline(mesh(new THREE.SphereGeometry(0.1 + 0.04 * hash(i, 93), 10, 8), cm), 0.012); b.position.set(x, y, z); producer.hatG.add(b); }
    for (const s of [-1, 1]) producer.torso.add(rbox(0.24, 0.08, 0.26, 0.03, PAL.producer.top, s * 0.26, 0.6, 0, 0.01)); }
  // the alien
  const alien = makeAlien(); alien.name = 'alien'; scene.add(alien); actor(alien);
  const alienAt = (set, x, z, yaw, t, o = {}) => { alien.visible = true; alien.position.copy(W3(set, x, o.y || 0, z)); alien.rotation.set(0, yaw, 0); alien.scale.setScalar(o.s || 1); alien.userData.pose(t, o); alien.updateMatrixWorld(true); return alien; };
  const alienHead = () => { alien.updateMatrixWorld(true); return alien.userData.head.getWorldPosition(V()); };
  const alienHand = (side = -1) => { alien.updateMatrixWorld(true); return alien.userData.arms[side < 0 ? 0 : 1].userData.hand.getWorldPosition(V()); };

  // small props
  const bagP = [0, 1, 2, 3].map(() => prop(orangeBag(BAG_T)));
  const candyP = [0, 1].map(() => prop(candy(MMC[0], 0.004)));
  const reflP = prop(new THREE.Group()); { const d = cylM(0.42, 0.42, 0.02, '#e8eef4', 0, 0, 0, 0.005); d.rotation.x = PI / 2; reflP.add(d); const r = mesh(new THREE.TorusGeometry(0.42, 0.015, 6, 30), toonMat('#3a3a40')); reflP.add(r); }
  const clapP = prop(clapper(tex(256, 192, clapDraw('NOCHE · 1981', 'ESC. 41', 'TOMA 3'))));
  const clapAdP = prop(clapper(tex(256, 192, clapDraw('ANUNCIO', 'ESC. 1', 'TOMA 7'))));
  const cartonP = [0, 1].map(() => prop(box(0.5, 0.42, 0.42, toonMat('#ffffff', { map: tex(256, 160, cartonDraw) }), 0, 0, 0, 0.004)));
  const flashP = prop(new THREE.Group()); { const b = cylM(0.03, 0.03, 0.2, '#c8c8cc', 0, 0, 0, 0.003); b.rotation.x = PI / 2; flashP.add(b); const h = cylM(0.045, 0.032, 0.06, '#c8c8cc', 0, 0, 0.12, 0.003); h.rotation.x = PI / 2; flashP.add(h); }

  // ================================================================ helpers
  // the camera of this shot at time c.t (world), and a point in front of it at screen (sx, sy), depth d
  const camNow = (c) => { const r = shots[c.shot].cam(c); return { pos: r.pos.clone(), look: r.look.clone(), fov: r.fov }; };
  const camPt = (c, sx, sy, d) => { const k = camNow(c), f = k.look.clone().sub(k.pos).normalize(), rt = f.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(f), th = Math.tan(k.fov * PI / 360);
    return k.pos.clone().addScaledVector(f, d).addScaledVector(rt, (sx - 0.5) * 2 * th * 0.5625 * d).addScaledVector(up, (0.5 - sy) * 2 * th * d); };
  // a phone: k = 0 the handset on its cradle, 1 at the ear (side -1: the right hand)
  function phoneAt(c, hs, base, k, side = -1, o = {}) {
    base.updateMatrixWorld(true);
    const cr = base.localToWorld(V(0, 0.17, 0)), s = side < 0 ? 1 : -1, kk = smooth(clamp01(k));
    const ear = front(c, 0.08, s * 0.37, -0.1);
    const p = cr.clone().lerp(ear, kk).add(V(0, 0.12 * Math.sin(PI * kk), 0));
    place(hs, p, lerp(base.rotation.y, c.root.rotation.y, kk), { rz: lerp(PI / 2, -s * 0.15, kk) + (o.jig || 0), rx: lerp(0, -0.55, kk) });
    if (o.jig) hs.position.y += Math.abs(o.jig) * 0.08;
    if (k > 0.01) reach(c, side, p.clone().add(V(0, -0.02, 0)), { toFace: kk > 0.3 });
    return p;
  }
  // a ringing phone: ring bursts above the base; returns the jiggle for the handset
  const ringFx = (base, t, t0, t1) => { if (t < t0 || t > t1) return 0; const ph = (t - t0) % 0.9 < 0.55; if (!ph) return 0; base.updateMatrixWorld(true);
    spr('ring', base.localToWorld(V(0, 0.42, 0)).add(V(0, 0.02 * Math.sin(t * 40), 0)), 0.3, { rot: 0.12 * Math.sin(t * 31) }); return 0.08 * Math.sin(t * 75); };
  // the trail: show it (Hershey colours); before/after: show only the candies with s in [a, b]
  const showTrail = (a = -1, b = 99) => { trailG.visible = true; for (const q of trail) { q.m.visible = q.s >= a && q.s <= b; q.m.material = candyMat(HER[q.i % 3]); q.m.position.y = 0.017; q.m.rotation.set(0, hash(q.i, 33) * 3, 0); } };
  const flashOn = (from, to, I = 1) => { flashSpot.intensity = 7 * I; flashSpot.position.copy(from); flashSpot.target.position.copy(to); flashSpot.target.updateMatrixWorld();
    const d = to.clone().sub(from), L = d.length(); flashBeam.visible = true; flashBeam.position.copy(from); flashBeam.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); flashBeam.scale.set(1, L, 1); flashBeam.material.uniforms.opacity.value = 0.1 * I; };
  const fireflies = (t, n = 24) => { for (let i = 0; i < n; i++) { const x = -8 + hash(i, 81) * 16, z = 6.6 + hash(i, 82) * 5, y = 0.4 + hash(i, 83) * 1.5 + 0.2 * Math.sin(t * 0.7 + i); const b = 0.5 + 0.5 * Math.sin(t * (2 + hash(i, 84) * 2) + i * 1.7);
    spr('glow', V(x + 0.3 * Math.sin(t * 0.5 + i * 2), y, z + 0.3 * Math.cos(t * 0.4 + i)), 0.1, { col: '#d8ff8a', op: 0.25 + 0.75 * b, add: true }); } };
  const crewOn = () => { crewG.visible = true; hmiL.intensity = 3.2; workL.intensity = 2.2; };
  const shedAngle = (a) => { shedDoor.rotation.y = -a; };
  const PROD_SEAT = 0.505, BOSS_SEAT = 0.54;
  const hProd = () => [PROD[0], PROD_SEAT + 0.95 * 0.95, PROD[1]], hMars = () => [MEXEC[0], BOSS_SEAT + 0.95, MEXEC[1]], hYou = () => [YOU[0], BOSS_SEAT + 0.95 * 1.05, YOU[1]];
  // seated people
  const seated = (c, t, set, x, z, top, o = {}) => guy(c, t, set, x, z, { y: seatY(c, top), sit: 1, ...o });
  const producerAt = (t, o = {}) => seated(producer, t, 'prod', PROD[0], PROD[1], PROD_SEAT, { yaw: 0, ...o });
  const marsAt = (t, set, o = {}) => seated(mars, t, set, MEXEC[0], MEXEC[1], BOSS_SEAT, { yaw: 0, ...o });
  const youAt = (t, o = {}) => seated(you, t, 'hershey', YOU[0], YOU[1], BOSS_SEAT, { yaw: 0, ...o });
  // the Mars executive's phone call: listening, the head shake, the slam at tS (the shot 'no' and its slow replay in 'end')
  function marsCall(t, set, tS, o = {}) {
    const k = t < tS - 0.22 ? 1 : 1 - EASEIN(clamp01((t - (tS - 0.22)) / 0.22));
    marsAt(t, set, { expr: t > tS - 0.05 ? (t > tS + 0.35 ? 'smirk' : 'angry') : 'bored', mouth: t > tS - 0.4 && t < tS - 0.1 ? 0.5 : 0, react: [[tS - 0.75, 'shake', { dur: 0.6 }]], lean: t > tS - 0.25 && t < tS + 0.3 ? 0.18 : 0, at: o.at, headPitch: t > tS - 0.1 && t < tS + 0.25 ? 0.12 : 0 });
    phoneAt(mars, marsHs, marsPhone, k, -1);
    if (t >= tS && t < tS + 0.4) { marsPhone.updateMatrixWorld(true); const p = marsPhone.localToWorld(V(0, 0.25, 0)); spr('zas', p, 0.45 * popK(t, tS, 0.12), { rot: -0.2, depthTest: false, top: true }); spr('impact', p.clone().add(V(0, -0.05, 0.05)), 0.35 * (1 - clamp01((t - tS) / 0.4)), { op: 0.8 }); }
    return k;
  }
  const EASEIN = (x) => x * x * x;

  // ================================================================ shots
  const tw = (w, n = 0) => WT(w, n);
  const tCar = tw('caramelos'), tOtros = tw('otros'), tSpiel = tw('spielberg'), tRueda = tw('rueda'), tEsc = tw('esconde'), tET = tw('extraterrestre'), tRastro = tw('rastro'), tCar2 = tw('caramelos', 1);
  const tMM = tw('m&ms'), tLlaman = tw('llaman'), tMars = tw('mars'), tMars2 = tw('mars', 1), tNo = tw('no'), tGuion = tw('guion'), tAntes = tw('antes'), tNo2 = tw('no', 1), tEns = tw('enseñarlo'), tET2 = tw('extraterrestre', 1), tAsust = tw('asustara'), tNinos = tw('niños');
  const tTel = tw('teléfono'), tHer = tw('hershey'), tCoges = tw('coges'), tTu = tw('tú'), tEres = tw('eres'), tCaram = tw('caramelos', 2), tCaca = tw('cacahuete'), tReese = tw('reeses'), tPieces = tw('pieces');
  const tPagas = tw('pagas'), tProm = tw('prometes'), tMillon = tw('millón'), tAnun = tw('anuncios'), tPeli = tw('película'), tJunio = tw('junio'), tET3 = tw('et', 1), tEstrena = tw('estrena'), tArrasa = tw('arrasa'), tMundo = tw('mundo');
  const tVentas = tw('ventas'), tDisp = tw('disparan'), tRevista = tw('revista'), tTime = tw('time'), t65 = tw('65'), tPct = tw('%'), tTripl = tw('triplicadas'), tMM2 = tw('m&ms', 1), tLibro = tw('libro'), tUsa = tw('usa'), tMM3 = tw('m&ms', 2);
  const tNo3 = tw('no', 3), tRegalo = tw('regaló'), tRival = tw('rival'), tExito = tw('éxito'), tEnorme = tw('enorme'), tPor = tw('por', 2), tDij = tw('dijeron');
  // the macro of the trail for hookb: the first candies past z = 4.45
  const HB = (() => { const k0 = trail.findIndex((q) => q.z > 4.45); const a = trail[k0], b = trail[k0 + 3], d = V(b.x - a.x, 0, b.z - a.z).normalize(); return { k0, a, b, d }; })();
  // the candy the alien picks up in end4
  const KC = trail.reduce((best, q) => (Math.abs(q.z - 8.3) < Math.abs(best.z - 8.3) ? q : best), trail[0]);
  // the kid laying the trail: candies with s below sHand(t) are not there yet
  const TRA = trail.filter((q) => q.z > 2.0 && q.z < 3.45).sort((a, b) => b.z - a.z), TRB = trail.filter((q) => q.z > -0.6 && q.z < 1.5).sort((a, b) => b.z - a.z);
  const BX = [13.25, 14.1, 14.95];
  const DIRP = [-1.1, 1.85], DIRY = Math.atan2(4.4 + 1.1, -0.9 - 1.85);
  const TG = standBags.map((b, n) => 52.0 + (b.r * 6 + b.i) / 18 * 1.85 + 0.12 * hash(n, 5));

  const shots = {
    // the trail of orange, yellow and brown sweets in a flashlight beam, at ground level, towards the wood
    hook: { set: 'yard', cap: 0.86,
      cam: S.path('yard', [{ t: 0.15, ...PL([-1.62, 0.36, 0.35], [-0.62, 0.04, 3.6], 50) }, { t: 2.04, ...PL([-0.82, 0.3, 2.85], [-0.32, 0.06, 6.4], 50) }], { end: 'move' }),
      act(c) { const t = c.t; showTrail(); fireflies(t);
        const k = camNow(c), f = k.look.clone().sub(k.pos).setY(0).normalize(); const from = k.pos.clone().add(V(0.32, 0.5, 0)).addScaledVector(f, -0.25), to = k.pos.clone().addScaledVector(f, 2.4).setY(0);
        flashOn(from, to, 1);
        for (const q of trail) { const d = Math.hypot(q.x - to.x, q.z - to.z); if (d < 1.3 && (Math.sin(t * 7 + q.i * 2.3) > 0.55)) spr('spark', V(q.x, 0.05, q.z), 0.06, { add: true, op: 0.8 * (1 - d / 1.3), col: '#fff0c0' }); } } },
    // they were going to be others: the sweets hop, flip over and come down red, green, blue and yellow
    hookb: { set: 'yard', cap: 0.86,
      cam: S.cams('yard', [S.move(PL([HB.a.x - HB.d.x * 0.46 + 0.05, 0.11, HB.a.z - HB.d.z * 0.46], [HB.b.x, 0.0, HB.b.z], 40), PL([HB.a.x - HB.d.x * 0.3 + 0.03, 0.085, HB.a.z - HB.d.z * 0.3], [HB.b.x, 0.012, HB.b.z], 36), { ease: 'linear' })]),
      act(c) { const t = c.t; showTrail(); fireflies(t);
        const k = camNow(c); flashOn(k.pos.clone().add(V(0.25, 0.6, 0)).addScaledVector(HB.d, -0.4), V(HB.b.x, 0, HB.b.z), 0.9);
        for (const q of trail) { const j = q.i - HB.k0; if (j < -2) continue; const tf = tOtros - 0.1 + Math.max(0, j) * 0.09, u = clamp01((t - tf) / 0.24);
          if (u > 0.5) q.m.material = candyMat(MMC[(q.i + 1) % 4]); q.m.position.y = 0.017 + 0.06 * Math.sin(PI * u); q.m.rotation.set(PI * 2 * u, hash(q.i, 33) * 3, 0.3 * Math.sin(PI * u));
          if (u > 0.3 && u < 0.9 && j < 6) spr('spark', V(q.x, 0.04 + 0.06 * Math.sin(PI * u), q.z), 0.05 + 0.05 * Math.sin(PI * u), { add: true, col: '#ffffff' }); } } },
    // the night shoot: the camera on its dolly, HMIs, the crew; then the director
    title: { set: 'yard', cap: 0.86,
      cam: S.cams('yard', [{ t1: tSpiel, ...S.move(PL([1.6, 3.3, 7.4], [3.4, 1.55, -0.4], 44), PL([2.1, 2.3, 6.1], [3.45, 1.6, -0.4], 40), { ease: 'io' }) },
        { cut: true, ...S.push([DIRP[0], 1.55, DIRP[1]], { size: 'ms', yaw: DIRY + 0.6, sy: 0.42 }, 0.8) }]),
      act(c) { const t = c.t; crewOn(); shedAngle(1.3);
        guy(kid, t, 'yard', 4.15, -0.5, { face: [-0.4, 2.4], expr: 'neutral', pose: 'idle', at: 'cam' });
        guy(director, t, 'yard', DIRP[0], DIRP[1], { yaw: DIRY, expr: t > tSpiel + 0.2 ? 'happy' : 'neutral', mouth: t > tRueda - 0.1 && t < tRueda + 0.5 ? 0.7 : 0, pose: [[3.3, 'idle'], [tRueda - 0.25, 'point'], [tRueda + 0.6, 'talk']], at: t < tSpiel ? W3('yard', 4.2, 1.0, -0.6) : [[tSpiel, W3('yard', 4.2, 1.0, -0.6)], [tRueda + 0.5, 'cam']] });
        guy(crew[0], t, 'yard', -0.92, 2.8, { yaw: DIRY, pose: 'hold', headPitch: 0.15, at: W3('yard', 4.2, 1.0, -0.6) }); reach(crew[0], -1, W3('yard', -0.62, 1.72, 2.6)); reach(crew[0], 1, W3('yard', -0.55, 1.78, 2.85));
        guy(crew[1], t, 'yard', 5.6, 0.7, { face: [4.2, -0.5], pose: 'hold', at: kid }); holdBoth(crew[1], reflP, { f: 0.5, dy: -0.35, rx: 0.2 });
        const cl = clamp01((t - 4.2) / 0.3), out = sstep(5.0, 5.9, t);
        guy(crew[2], t, 'yard', 3.0, 0.6, { face: [-0.4, 2.4], pose: 'hold', expr: 'happy', mouth: t > 4.3 && t < 4.7 ? 0.6 : 0, at: out > 0.3 ? kid : 'cam' });
        if (out < 0.4) { holdIn(crew[2], clapP, -1, { f: 0.45, dy: -0.35, r: 0.1 }); clapP.userData.stick.rotation.z = t < 4.75 ? 0.45 : t < 4.8 ? 0.45 * (1 - (t - 4.75) / 0.05) : 0; if (t > 4.8 && t < 5.0) spr('impact', clapP.position.clone().add(V(0, 0.18, 0)), 0.25, { op: 0.8 }); }
        else holdIn(crew[2], clapP, -1, { f: 0.3, dy: -0.75, r: 0.2 }); } },
    // a boy who hides an alien: he shuts the shed door, a little lavender head peeks out, "shh"
    kid: { set: 'yard', cap: 0.82,
      cam: S.cams('yard', [S.move(PL([2.4, 1.08, -3.4], [4.55, 0.85, -0.7], 44), PL([2.7, 1.02, -3.0], [4.52, 0.85, -0.72], 42), { ease: 'glide' })]),
      act(c) { const t = c.t; fireflies(t, 10);
        // he pushes the door shut (it opens outwards); the alien then eases it inwards and peeks out of the gap
        const A = lerp(-0.75, 0, sstep(7.3, 7.95, t)) - 0.4 * pulse(t, tET - 0.15, 9.5, 0.18); shedAngle(A);
        const push = t > 7.1 && t < 7.95;
        guy(kid, t, 'yard', 4.22, -0.62, { yaw: [[7.0, 2.0], [7.95, 2.0], [8.3, 3.75]], expr: [[7.0, 'shock'], [8.05, 'neutral'], [tET + 0.12, 'shock'], [8.95, 'smirk']],
          at: t > tET + 0.1 ? [[tET + 0.1, alienHead()], [9.3, 'cam']] : t > 7.25 ? 'cam' : undefined, react: [[tET + 0.1, 'take', { dur: 0.5 }]], lean: push ? 0.22 : 0 });
        if (push) reach(kid, 1, handleW().add(V(-0.02, 0, 0)));
        if (t > 8.85) { const k = sstep(8.85, 9.1, t); const q = front(kid, 0.3, -0.03, -0.12); const a = kid.arms.find((x) => x.side === 1); const q0 = a.sh.quaternion.clone(); reach(kid, 1, q, { toFace: true, pole: [0.9, -1, 0] }); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); } }
        const pk = sstep(tET - 0.2, tET + 0.15, t);
        if (pk > 0) alienAt('yard', lerp(4.95, 4.68, pk), lerp(-1.16, -1.05, pk), -PI / 2, t, { lean: 0.32 * pk, yaw: t > 8.95 ? -0.85 : -0.55, roll: t > 9.1 ? -0.25 : 0, blink: t > 8.75 && t < 8.85 ? 1 : undefined, antWob: pulse(t, tET, tET + 0.5) * 0.3, mouth: t > 9.15 ? 0.2 : 0 });
        if (t > 9.0) spr('excl', W3('yard', 4.22, 1.45, -0.62), 0.22 * popK(t, 9.0), {}); } },
    // he leaves a trail: kneeling, placing the sweets one by one towards the house (then seen from the wood)
    trail: { set: 'yard', cap: 0.84,
      cam: S.cams('yard', [{ t1: tRastro, ...S.move(PL([-0.2, 0.9, 0.9], [-0.85, 0.5, 3.6], 42), PL([-0.5, 0.85, -0.1], [-1.15, 0.5, 2.4], 42), { ease: 'linear' }) },
        { cut: true, ...S.move(PL([-0.28, 0.24, 7.7], [-1.25, 0.62, -2.0], 44), PL([-0.42, 0.3, 7.0], [-1.3, 0.62, -2.0], 44), { ease: 'glide' }) }]),
      act(c) { const t = c.t; fireflies(t, 14);
        // the kid knee-walks from candy to candy: candy j is put down at t0 + j * dt (its hand there), the ones not yet put down are hidden
        const lay = (L, t0, dt, off, yaw, o) => { const n = L.length, j = Math.max(0, Math.min(n - 1, Math.floor((t - t0) / dt))), ph = clamp01((t - t0 - j * dt) / dt);
          const placed = t < t0 ? -1 : Math.min(n - 1, Math.floor((t - t0) / dt + 0.35));
          showTrail(placed >= 0 ? L[placed].s - 0.001 : L[0].s + 0.001, 99);
          const q = L[j], qp = L[Math.max(0, j - 1)], k = smooth(clamp01(ph / 0.35)), X = lerp(qp.x, q.x, k) + off[0], Z = lerp(qp.z, q.z, k) + off[1];
          guy(kid, t, 'yard', X, Z, { yaw, kneel: 1, lean: 0.45, ...o });
          const lift = 0.14 * Math.sin(PI * clamp01((ph - 0.3) / 0.7)); reach(kid, -1, V(q.x, 0.045 + (ph < 0.35 ? 0.14 : lift), q.z), { pole: [-0.6, -1, 0.2] });
          holdIn(kid, bagP[0], 1, { f: 0.3, dy: -0.6, r: 0.2 }); };
        if (t < tRastro) lay(TRA, 10.0, 0.55, [-0.26, 0.26], PI - 0.35, { expr: [[9.8, 'neutral'], [10.8, 'shock'], [11.2, 'smirk']], headYaw: [[9.8, 0], [10.65, 0], [10.9, 0.9], [11.25, 0.9], [11.5, 0]], at: t > 10.75 && t < 11.3 ? W3('yard', -0.6, 0.8, 9.0) : undefined });
        else {
          lay(TRB, tRastro + 0.05, 0.5, [0.27, 0.1], -PI / 2 - 0.25, { expr: [[11.6, 'neutral'], [12.5, 'happy']], headYaw: [[11.6, 0], [12.35, 0], [12.7, -1.0]], at: t > 12.5 ? 'cam' : undefined });
          if (t > tCar2 - 0.1) for (const q2 of trail) { const tt = tCar2 + (q2.z - 1.2) * 0.08; if (q2.m.visible && t > tt && t < tt + 0.35) spr('spark', V(q2.x, 0.06, q2.z), 0.09, { add: true, col: '#fff0c0', op: 1 - (t - tt) / 0.35 }); }
        } } },
    // the idea was M&M's: a pile of coloured sweets on the script; the director takes one and eats it
    mars: { set: 'yard', cap: 0.88,
      cam: S.path('yard', [{ t: 13.23, ...PL([-2.7, 0.98, 1.88], [-2.86, 0.775, 1.32], 40) }, { t: 14.0, ...PL([-2.72, 1.08, 2.4], [-2.86, 0.85, 1.25], 40) }, { t: 15.51, ...PL([-2.5, 1.5, 4.3], [-2.9, 1.2, 0.92], 40) }]),
      act(c) { const t = c.t; crewOn(); shedAngle(1.3);
        guy(director, t, 'yard', -2.9, 0.92, { yaw: 0.05, expr: [[13.2, 'neutral'], [14.6, 'happy']], mouth: t > 14.3 && t < 14.6 ? 0.8 : t > 14.7 && t < 15.4 ? 0.25 + 0.2 * Math.sin(t * 18) : 0, lean: t > 13.6 && t < 14.2 ? 0.22 : 0.05, at: t < 14.1 ? W3('yard', -2.85, 0.78, 1.32) : 'cam', headPitch: t < 14.1 ? 0.2 : 0 });
        const tp = 13.95, ta = 14.42;
        if (t < tp + 0.05) { const k = sstep(13.55, tp, t); const P0 = front(director, 0.35, 0.25, -0.75), P1 = W3('yard', -2.83, 0.8, 1.3); reach(director, -1, P0.clone().lerp(P1, k), {}); }
        else if (t < ta + 0.12) { const k = sstep(tp + 0.05, ta, t); const P1 = W3('yard', -2.83, 0.8, 1.3), P2 = front(director, 0.22, 0.02, -0.2); const p = P1.clone().lerp(P2, k); reach(director, -1, p, { toFace: k > 0.5 }); const cp = candyP[0]; place(cp, p.clone().add(V(0, 0.02, 0)), 0); cp.material = candyMat(MMC[0]); }
        else reach(director, -1, front(director, 0.32, 0.25, -0.6), {});
        if (t > tMM - 0.05 && t < tMM + 0.5) for (let i = 0; i < 4; i++) spr('spark', W3('yard', -2.85 + 0.12 * Math.cos(i * 1.6 + t * 3), 0.86, 1.32 + 0.08 * Math.sin(i * 1.6 + t * 3)), 0.06, { add: true, col: MMC[i] }); } },
    // the producers call Mars ... Mars answers
    mars2: { set: (c) => (c.t < tMars ? 'prod' : 'mars'),
      cam: S.cams('prod', [{ t1: tMars, ...S.push(hProd(), { size: 'ms', yaw: -0.3, sy: 0.4 }, 0.8) }, { cut: true, set: 'mars', ...S.push(hMars(), { size: 'mcu', yaw: 0.35, pitch: 0.12 }, 0.9) }]),
      act(c) { const t = c.t;
        if (t < tMars) {
          producerAt(t, { expr: [[15.5, 'neutral'], [tLlaman, 'happy']], mouth: t > tLlaman - 0.05 ? 'babble' : 0, pose: 'talk', at: t < tLlaman ? prodPhone : 'cam' });
          phoneAt(producer, prodHs, prodPhone, sstep(15.5, 15.85, t), -1);
          if (t < tLlaman + 0.1) { prodPhone.updateMatrixWorld(true); const d = prodPhone.localToWorld(V(0.03 * Math.cos(t * 9), 0.13, 0.12 + 0.03 * Math.sin(t * 9))); reach(producer, 1, d); }
        } else {
          const jig = ringFx(marsPhone, t, tMars - 0.15, tMars + 0.3);
          marsAt(t, 'mars', { expr: 'bored', at: t < tMars + 0.4 ? marsPhone : 'cam', mouth: t > 18.7 ? 0.3 : 0 });
          phoneAt(mars, marsHs, marsPhone, sstep(tMars + 0.25, tMars + 0.65, t), -1, { jig });
        } } },
    // ... and Mars says no: a head shake, the handset slammed down, a NO stamp
    no: { set: 'mars', cap: 0.76,
      cam: S.cams('mars', [S.push(hMars(), { size: 'mcu', yaw: -0.4, sy: 0.38 }, 0.84)]),
      act(c) { const t = c.t; marsCall(t, 'mars', tNo, { at: 'cam' });
        if (t > tNo) { c.shake = 0.03 * Math.max(0, 1 - (t - tNo) / 0.35); spr('no', W3('mars', -0.15, 1.12, -0.5), 0.62 * popK(t, tNo + 0.02, 0.18), { rot: 0.18, depthTest: false, top: true }); } } },
    // why? the producer stares at the handset
    why: { set: 'prod', cap: 0.74,
      cam: S.cams('prod', [S.push(hProd(), { size: 'mcu', yaw: 0.35, sy: 0.4 }, 0.76)]),
      act(c) { const t = c.t; producerAt(t, { expr: 'shock', at: prodHs, headRoll: [[20.7, 0], [21.1, 0.18]] });
        holdIn(producer, prodHs, -1, { f: 0.44, dy: -0.24, r: 0.12, toFace: true, rz: 0.4 });
        const h = headW(producer); spr('q', h.clone().add(V(-0.32, 0.5, 0.1)), 0.24 * popK(t, 20.8), {}); spr('q', h.clone().add(V(0.3, 0.6, 0.05)), 0.18 * popK(t, 21.05), { rot: 0.2 }); } },
    // nobody knows for sure: the boardroom in half light, three shrugs
    why2: { set: 'marsDim',
      cam: S.cams('mars', [S.move(PL([13.85, 1.8, 3.45], [14.0, 1.32, -1.55], 54), PL([14.3, 1.74, 3.25], [14.2, 1.32, -1.55], 54), { ease: 'glide' })]),
      act(c) { const t = c.t;
        board.forEach((b, i) => { const x = BX[i], ts = 21.65 + i * 0.32;
          seated(b, t, 'mars', x, -1.55, BOSS_SEAT, { yaw: 0, pose: [[21.4, 'idle'], [ts, 'shrug'], [ts + 1.1, 'idle']], expr: [[21.4, 'neutral'], [ts, ['sad', 'bored', 'sad'][i]]], headRoll: [[21.4, 0], [ts + 0.1, [0.2, -0.18, 0.15][i]]], at: i === 1 ? board[0] : board[1], mouth: t > ts && t < ts + 0.3 ? 0.3 : 0 }); }); } },
    // some say they wanted to read the script first: the Mars man holds out his hand for it
    why3: { set: 'mars',
      cam: S.cams('mars', [S.move(PL([0.15, 1.12, 2.15], [0.0, 1.4, -1.55], 42), PL([0.24, 1.18, 1.6], [0.0, 1.44, -1.55], 40), { ease: 'glide' })]),
      act(c) { const t = c.t;
        guy(mars, t, 'mars', 0, -1.55, { yaw: 0, expr: [[23.0, 'smirk'], [tAntes, 'angry']], mouth: 'babble', lean: 0.22, pose: [[23.0, 'present'], [tAntes, 'point']], at: 'cam' });
        if (t < tAntes) reach(mars, -1, front(mars, 0.66, 0.12, -0.52 + 0.04 * Math.sin(t * 5)), {}); else reach(mars, 1, W3('mars', 0.12, 0.84 + 0.05 * Math.abs(Math.sin((t - tAntes) * 14)), -0.85), {});
        const h = headW(mars); spr('bubble', h.clone().add(V(0.55, 0.38, 0.2)), 0.42 * popK(t, tGuion - 0.1), {}); } },
    // and the director would not show it: he hugs it, puts it in the drawer and locks it
    why4: { set: 'prod',
      cam: S.cams('prod', [S.move(PL([0.0, 1.5, 2.4], [2.4, 1.1, -1.15], 42), PL([0.5, 1.45, 1.9], [2.5, 1.1, -1.15], 42), { ease: 'glide' })]),
      act(c) { const t = c.t; const tT = tEns - 0.15;
        guy(director, t, 'prod', 2.25, -1.1, { yaw: [[25.5, -0.15], [tT, -0.15], [tT + 0.35, PI / 2 - 0.1]], expr: [[25.5, 'smirk'], [tNo2, 'angry'], [27.35, 'smirk']], react: [[tNo2 - 0.05, 'shake', { dur: 0.55 }]],
          headYaw: [[25.5, 0], [27.3, 0], [27.55, -1.0]], at: t < tT ? 'cam' : t < 27.4 ? W3('prod', 2.69, 1.06, -1.15) : 'cam', mouth: t > tNo2 - 0.05 && t < tNo2 + 0.25 ? 0.4 : 0 });
        const dOut = sstep(tEns, tEns + 0.22, t) * (1 - sstep(27.12, 27.32, t)); cabDrawer.position.z = 0.31 + 0.34 * dOut;
        if (t < tEns + 0.15) holdBoth(director, prodScript, { f: 0.26, dy: -0.62, rx: 0.1, w: 0.14 });
        else if (t < 27.12) { cabDrawer.updateMatrixWorld(true); const into = cabDrawer.localToWorld(V(0, 0.08, -0.25)), k = sstep(tEns + 0.15, 26.98, t); const p0 = front(director, 0.32, 0, -0.62), p = p0.clone().lerp(into, k); place(prodScript, p, director.root.rotation.y, { rx: -PI / 2 * k }); reach(director, -1, p.clone().add(V(0, 0.04, 0))); reach(director, 1, p.clone().add(V(0, 0.04, -0.06))); }
        else if (t < 27.55) { cabDrawer.updateMatrixWorld(true); const kp = cabKey.getWorldPosition(V()); reach(director, -1, kp.clone().add(V(-0.06, 0, 0))); cabKey.rotation.z = sstep(27.38, 27.5, t) * PI / 2; }
        else cabKey.rotation.z = PI / 2;
        if (t > 27.42) { cabDrawer.updateMatrixWorld(true); spr('lock', cabKey.getWorldPosition(V()).add(V(-0.2, 0.3, 0.1)), 0.3 * popK(t, 27.42), {}); } } },
    // others, that the alien would frighten children: the cover comes off the sketch, the board recoils
    why5: { set: 'mars', cap: 0.8,
      cam: S.cams('mars', [{ t1: tAsust, ...S.move(PL([12.6, 1.7, 2.85], [17.15, 1.3, -0.35], 52), PL([12.9, 1.62, 2.55], [17.15, 1.3, -0.35], 50), { ease: 'glide' }) },
        { cut: true, ...S.move(PL([14.3, 1.08, 2.8], [14.1, 1.5, -1.55], 58), PL([14.1, 1.22, 2.75], [14.1, 1.52, -1.55], 58), { ease: 'glide' }) }]),
      act(c) { const t = c.t; const tf = tET2 - 0.05;
        boardEasel.updateMatrixWorld(true); const eP = boardEasel.localToWorld(V(0, 1.45, 0.1));
        coverPiv.rotation.x = -2.9 * EASEIN(clamp01((t - tf) / 0.3)) ;
        guy(mars, t, 'mars', 16.99, 0.3, { face: [14.2, -0.8], pose: [[27.7, 'present'], [tf - 0.1, 'idle']], expr: [[27.7, 'smirk'], [tAsust + 0.3, 'shock']], mouth: t < tf ? 'babble' : 0, at: t < tf ? board[1] : [[tf, eP], [tAsust + 0.2, board[0]]] });
        if (t > tf - 0.3 && t < tf + 0.25) reach(mars, -1, boardEasel.localToWorld(V(0.62, 1.95 - 0.5 * sstep(tf, tf + 0.25, t), 0.15)), {});
        board.forEach((b, i) => { const x = BX[i], tr = tAsust + 0.08 * i;
          seated(b, t, 'mars', x, -1.55, BOSS_SEAT, { yaw: 0.25, lean: [[27.7, 0], [28.6, 0.18], [tr, -0.22]], at: eP, expr: t > tr ? 'shock' : 'neutral', react: [[tr, ['take', 'flinch', 'take'][i], { dur: 1.4 }]], mouth: t > tr ? 0.5 : 0 });
          if (t > tr && i === 0) handsToFace(b, sstep(tr, tr + 0.25, t));
          if (t > tNinos) spr(i === 1 ? 'sweat' : 'excl', headW(b).add(V(0.25, 0.42, 0.1)), 0.2 * popK(t, tNinos + 0.1 * i), {}); }); } },
    // then the phone rings at Hershey: the ringing phone, up to the window and the chocolate factory
    you: { set: 'hershey', cap: 0.86,
      cam: S.path('hershey', [{ t: 31.35, ...PL([-0.75, 1.0, 1.4], [0.0, 1.15, -1.2], 40) }, { t: 32.3, ...PL([-0.8, 1.15, 1.45], [-0.4, 1.3, -1.6], 42) }, { t: 33.39, ...PL([-1.0, 1.55, 1.2], [-0.95, 1.75, -3.0], 46) }], { end: 'move' }),
      act(c) { const t = c.t; facD.draw(Math.floor(t * 8), factoryDraw((t * 0.25) % 1));
        const jig = ringFx(herPhone, t, 31.4, 33.6);
        phoneAt(you, herHs, herPhone, 0, -1, { jig }); } },
    // and you pick it up: you are one of its executives
    you2: { set: 'hershey', cap: 0.8,
      cam: S.cams('hershey', [{ t1: tEres, ...S.push(hYou(), { size: 'ms', yaw: 0.28, sy: 0.4 }, 0.9) }, { cut: true, ...S.move(PL([1.6, 1.15, 1.3], [0.42, 1.35, -1.75], 46), PL([1.45, 1.15, 1.05], [0.42, 1.36, -1.75], 44), { ease: 'glide' }) }]),
      act(c) { const t = c.t; facD.draw(Math.floor(t * 8), factoryDraw((t * 0.25) % 1));
        const jig = ringFx(herPhone, t, 33.3, tCoges + 0.05);
        youAt(t, { expr: [[33.3, 'shock'], [34.2, 'happy'], [tEres + 0.3, 'smirk']], mouth: t > 34.0 && t < tEres ? 'babble' : t > 35.4 ? 'babble' : 0, at: 'cam', lean: t > tEres ? -0.06 : 0 });
        phoneAt(you, herHs, herPhone, sstep(tCoges - 0.05, tCoges + 0.3, t), -1, { jig: t < tCoges ? jig : 0 });
        if (t > 35.0 && t < 35.8) reach(you, 1, front(you, 0.27, 0.0, -0.5 - 0.03 * Math.sin(t * 10)), { toFace: false });
        if (t > tTu && t < tTu + 0.5) spr('excl', headW(you).add(V(0.35, 0.5, 0.1)), 0.24 * popK(t, tTu), {}); } },
    // you are offered your peanut-butter sweets: the line pours them; Reese's Pieces, the bag held up
    you3: { set: 'factory',
      cam: S.cams('factory', [{ t1: tReese, ...S.move(PL([-1.3, 1.6, 1.6], [-2.8, 0.95, -1.0], 44), PL([-1.1, 1.5, 1.3], [-2.5, 0.95, -1.0], 42), { ease: 'glide' }) },
        { cut: true, ...S.push([1.3, 1.63, 0.35], S.low({ size: 'ms', yaw: 0.22, sy: 0.4 }), 0.84) }]),
      act(c) { const t = c.t;
        guy(workers[0], t, 'factory', -3.3, -1.85, { yaw: 0.15, pose: 'hold', headPitch: 0.35, expr: 'happy', at: W3('factory', -3.3, 0.95, -1.0) }); reach(workers[0], -1, W3('factory', -3.45 + 0.08 * Math.sin(t * 6), 0.98, -1.05)); reach(workers[0], 1, W3('factory', -3.1, 0.98, -1.1 + 0.05 * Math.cos(t * 5)));
        guy(workers[1], t, 'factory', 3.4, -1.85, { yaw: -0.2, pose: 'idle', expr: 'happy', at: t < tReese ? W3('factory', 2.7, 0.95, -1.0) : you });
        if (t < tReese) { if (t > tCaca) for (let i = 0; i < 3; i++) spr('peanut', W3('factory', -3.4 + i * 0.5, 0.75 + 0.25 * popK(t, tCaca + i * 0.08), 0.6), 0.22 * popK(t, tCaca + i * 0.08), { rot: i * 0.4 }); }
        else { guy(you, t, 'factory', 1.3, 0.35, { yaw: 0.1, expr: 'happy', mouth: 'babble', pose: 'idle', at: 'cam' });
          const p = holdIn(you, bagP[0], -1, { f: 0.42, dy: -0.18 + 0.03 * Math.sin(t * 6), r: 0.32, toFace: true, rz: t > tPieces ? 0.15 * Math.sin(t * 20) * Math.max(0, 1 - (t - tPieces) / 0.6) : 0 });
          if (t > tPieces) for (let i = 0; i < 3; i++) spr('star', p.clone().add(V(Math.cos(i * 2.1 + t) * 0.22, 0.1 + Math.sin(i * 2.1 + t) * 0.18, 0.1)), 0.12 * popK(t, tPieces + i * 0.06), { add: false }); } } },
    // you don't pay to be in it: the contract, the signature
    deal: { set: 'hershey', cap: 0.88,
      cam: S.cams('hershey', [S.move(PL([0.5, 1.8, -0.9], [0.47, 0.8, -1.2], 36, PI), PL([0.52, 1.72, -0.94], [0.48, 0.8, -1.22], 34, PI), { ease: 'glide' })]),
      act(c) { const t = c.t; const k = clamp01((t - 40.45) / 0.85), hl = sstep(tPagas, tPagas + 0.3, t); contractD.draw(Math.round(k * 30) * 100 + Math.round(hl * 20) + 1, contractDraw(k, hl));
        contractP.rotation.set(-PI / 2, 0, PI);
        youAt(t, { expr: 'smirk', lean: 0.04, at: W3('hershey', 0.5, 0.8, -1.4), headPitch: 0.2 });
        // signature line of the turned sheet: u 0.47..0.87, v 0.88 (sheet centre x 0.45, z -1.3, 0.3 x 0.4)
        const u = 0.47 + 0.4 * k, tip = W3('hershey', 0.45 + 0.15 - u * 0.3, 0.81, -1.02 - 0.87 * 0.4 + 0.012 * Math.sin(k * 23));
        reach(you, -1, tip.clone().add(V(0.02, 0.07, -0.06)), {});
        const h = handOf(you, -1), d = h.clone().sub(tip).normalize(); penP.visible = true; penP.scale.setScalar(penP.userData.s0 || 1); penP.position.copy(tip); penP.quaternion.setFromUnitVectors(V(0, 1, 0), d);
      } },
    // you promise about a million dollars: the briefcase opens
    deal2: { set: 'hershey',
      cam: S.cams('hershey', [S.push(hYou(), { size: 'ms', yaw: 0.45, sy: 0.38 }, 0.84)]),
      act(c) { const t = c.t; contractP.visible = false;
        youAt(t, { expr: [[41.4, 'smirk'], [tProm, 'happy'], [tMillon + 0.2, 'smirk']], mouth: 'babble', at: 'cam', lean: t > tMillon - 0.3 && t < tMillon + 0.4 ? 0.2 : 0 });
        place(caseP, W3('hershey', 0.42, 0.79, -1.02), 0); const lk = sstep(tMillon - 0.15, tMillon + 0.15, t); caseP.userData.lid.rotation.x = -1.95 * lk;
        if (t > tProm - 0.1 && t < tMillon - 0.3) reach(you, -1, front(you, 0.2, 0.33, 0.22 + 0.02 * Math.sin(t * 4)), { toFace: true, pole: [-0.9, -0.6, -0.3] });
        else if (t >= tMillon - 0.3) { caseP.updateMatrixWorld(true); const L = caseP.userData.lid.localToWorld(V(0, 0.04, 0.34)); reach(you, -1, L.clone().add(V(-0.12, 0, 0))); reach(you, 1, L.clone().add(V(0.12, 0, 0))); }
        if (t > tMillon) { spr('mill', camPt(c, 0.5, 0.6 - 0.02 * popK(t, tMillon + 0.05), 1.6), 0.4 * popK(t, tMillon + 0.05, 0.22), { sy: 0.3125, depthTest: false, top: true }); for (let i = 0; i < 5; i++) spr('spark', W3('hershey', 0.2 + i * 0.1, 0.98 + 0.06 * Math.sin(t * 9 + i), -0.95), 0.08, { add: true, col: '#d8ffd0' }); } } },
    // in ads with the film: the TV ad being shot, the boy with the bag under the stars
    deal3: { set: 'hershey', cap: 0.76,
      cam: S.cams('hershey', [S.move(PL([13.0, 1.55, 3.2], [16.3, 1.1, -1.0], 44), PL([13.5, 1.45, 2.6], [16.45, 1.05, -1.1], 40), { ease: 'glide' })]),
      act(c) { const t = c.t;
        guy(actorKid, t, 'hershey', 16.55, -1.15, { yaw: -0.25, expr: 'happy', mouth: 'babble', jump: [tAnun + 0.05, { h: 0.22, dur: 0.5 }], at: 'cam' });
        holdIn(actorKid, bagP[1], -1, { f: 0.42, dy: -0.15, r: 0.36, toFace: true });
        guy(crew[0], t, 'hershey', 15.25, 2.05, { yaw: PI, pose: 'hold', at: actorKid }); reach(crew[0], -1, W3('hershey', 15.05, 1.55, 1.75)); reach(crew[0], 1, W3('hershey', 15.4, 1.55, 1.8));
        const out = sstep(44.75, 45.4, t);
        guy(crew[2], t, 'hershey', lerp(15.55, 13.4, out), lerp(-0.75, 0.6, out), { face: out > 0.2 ? [13.0, 0.5] : [15.2, 1.4], pose: 'hold', expr: 'happy' });
        holdIn(crew[2], clapAdP, -1, { f: 0.45, dy: -0.35, r: 0.1 }); clapAdP.userData.stick.rotation.z = t < 44.55 ? 0.45 : 0; if (t > 44.55 && t < 44.75) spr('impact', clapAdP.position.clone().add(V(0, 0.18, 0)), 0.25, { op: 0.8 });
        if (t > tPeli) for (let i = 0; i < 6; i++) spr('star', W3('hershey', 15.5 + i * 0.5, 2.4 + 0.3 * Math.sin(t * 2 + i), -2.9), 0.25 * popK(t, tPeli + i * 0.05), { add: true }); } },
    // June 1982, the premiere: down the marquee to the queue; a car drives by
    premiere: { set: 'street', cap: 0.74,
      cam: S.cams('street', [{ t1: tET3, ...S.move(PL([0.5, 2.6, 13.0], [0.0, 4.1, -1.0], 50), PL([0.2, 3.0, 11.0], [0.0, 4.3, -1.0], 50), { ease: 'io' }) },
        { cut: true, ...S.move(PL([-5.0, 1.3, 3.0], [0.3, 1.55, 1.0], 40), PL([-4.6, 1.28, 2.8], [0.4, 1.55, 1.0], 40), { ease: 'glide' }) }]),
      act(c) { const t = c.t; mbA.color.set(Math.floor(t * 5) % 2 ? '#ffe08a' : '#7a5a2a'); mbB.color.set(Math.floor(t * 5) % 2 ? '#7a5a2a' : '#ffe08a');
        if (t > tET3) crowd(t, pub.slice(2).map((p, i) => [p, QUEUE[i + 2][0], QUEUE[i + 2][1], i === 0 ? { jump: [tEstrena, { h: 0.25, dur: 0.45 }], expr: 'happy' } : {}]), { set: 'street', mood: 'cheer', t0: tEstrena + 0.1, before: 'talk', face: [-4.4, -1.3], dur: 2, target: W3('street', 0, 4.6, -1.7) });
        else { const u = clamp01((t - 46.3) / 1.8); place(carP, W3('street', lerp(-7, 7, u), 0, 5.8), PI / 2); } } },
    // and it sweeps the world: a full hall lit by the screen, open mouths, then cheers
    premiere2: { set: 'theater',
      cam: S.cams('theater', [S.move(PL([0.0, 1.22, -5.6], [0.0, 1.5, 0.5], 56), PL([0.0, 1.32, -5.25], [0.0, 1.5, 0.5], 56), { ease: 'glide' })]),
      act(c) { const t = c.t;
        const xs = [-1.2, -0.4, 0.4, 1.2];
        pub.slice(0, 4).forEach((p, i) => { const tr = tArrasa + 0.06 * i;
          seated(p, t, 'theater', xs[i], 0, 0.47, { yaw: PI, at: W3('theater', 0, 2.4, -8), expr: t > tMundo + 0.05 * i ? 'happy' : t > tr ? 'shock' : 'neutral', mouth: t > tr && t < tMundo ? 0.8 : 0, lean: t > tr && t < tMundo ? -0.15 : 0,
            react: [[tMundo + 0.05 * i, ['cheer', 'clap', 'fist', 'clap', 'cheer', 'clap'][i], { dur: 3 }]] }); }); } },
    // the sales shoot up: from inside the stand, children snatch the bags until it is empty
    sales: { set: 'store', cap: 0.88,
      cam: S.cams('store', [S.move(PL([0.2, 1.4, 2.7], [0, 0.86, -1.0], 46), PL([0.05, 1.32, 2.3], [0, 0.88, -1.0], 44), { ease: 'glide' })]),
      act(c) { const t = c.t;
        const kx = [-0.5, 0, 0.5];
        skids.forEach((s, k) => { const mine = standBags.map((b, n) => [b, TG[n]]).filter((x) => Math.floor(x[0].i / 2) === k), next = mine.find((x) => t < x[1]), got = mine.some((x) => t >= x[1]);
          guy(s, t, 'store', kx[k], STAND[1] - 0.7, { yaw: -0.1 * (k - 1), expr: 'happy', mouth: 'babble', lean: 0.3, at: next && t < tDisp ? next[0].m : 'cam', react: [[tDisp + 0.12 * k, 'cheer', { dur: 2 }]] });
          if (next && t < tDisp + 0.2) { const kk = sstep(next[1] - 0.4, next[1] - 0.05, t); reach(s, -1, front(s, 0.32, 0.2, -0.6).lerp(next[0].m.getWorldPosition(V()).add(V(0, 0.05, 0)), kk), {}); }
          if (got) holdIn(s, bagP[k], 1, { f: 0.36, dy: t > tDisp ? 0.05 : -0.5, r: 0.3, toFace: t > tDisp }); });
        standBags.forEach((b, n) => { b.m.visible = t < TG[n]; }); } },
    // according to Time magazine, 65 %: the cashier shows the magazine; the chart inside
    sales2: { set: 'store', cap: 0.8,
      cam: S.cams('store', [{ t1: 55.6, ...S.push([3.1, 1.3, 1.95], { size: 'ms', yaw: PI + 0.35, sy: 0.42 }, 0.78) },
        { cut: true, ...S.move(PL([2.76, 1.8, 0.9], [2.7, 1.05, 1.32], 40, 0.1), PL([2.73, 1.7, 0.98], [2.7, 1.05, 1.32], 38, 0.04), { ease: 'glide' }) }]),
      act(c) { const t = c.t;
        guy(cashier, t, 'store', 3.1, 1.95, { yaw: PI + 0.2, expr: [[54.3, 'happy'], [55.6, 'smirk']], mouth: 'babble', at: t < 55.6 ? 'cam' : W3('store', 2.7, 1.05, 1.3), headPitch: t > 55.6 ? 0.4 : 0 });
        if (t < 55.6) holdBoth(cashier, magP, { f: 0.42, dy: -0.4 + 0.12 * sstep(54.4, tRevista, t), rx: -0.1, w: 0.17 });
        else { magOpenP.visible = true; const k = clamp01((t - 55.75) / (tPct - 55.75)); magD.draw(Math.round(k * 24), magPageDraw(k)); if (t > tPct) reach(cashier, -1, W3('store', 2.6, 1.1 + 0.03 * Math.abs(Math.sin((t - tPct) * 9)), 1.42)); }
        if (t > tPct) spr('star', W3('store', 2.55, 1.15, 1.2), 0.1 * popK(t, tPct), { add: true }); } },
    // others say the sales tripled: three trucks filling at the dock, ×3
    sales3: { set: 'factory', cap: 0.78,
      cam: S.cams('factory', [S.move(PL([0, 2.2, 44.6], [0, 1.4, 33.0], 46), PL([0.2, 1.95, 42.2], [0, 1.3, 33.0], 44), { ease: 'glide' })]),
      act(c) { const t = c.t;
        dockBoxes.forEach((bx, i) => { const n = Math.floor(lerp(4, 18, clamp01((t - 57.9 - i * 0.15) / 2.1))); bx.forEach((b, j) => { b.visible = j < n; }); });
        const W = (k, x0, x1) => walkPath(t, [[57.9, x0, 37.6], [59.2, x1, 34.4], [59.6, x1, 34.4], [60.4, x0, 37.6]], { face: [x1, 33] });
        workers.forEach((w, k) => { const P0 = [[-0.9, -0.5], [0.9, 0.5]][k]; const wp = W(k, P0[0], P0[1]); guy(w, t, 'factory', null, null, { walk: wp, expr: 'happy', mouth: t > tTripl ? 0.5 : 0 }); if (t < 59.35) holdBoth(w, cartonP[k], { f: 0.42, dy: -0.75, w: 0.24 }); });
        if (t > tTripl) { spr('x3', W3('factory', 0, 3.0, 35.6), 1.4 * popK(t, tTripl, 0.22), { depthTest: false, top: true }); for (let i = 0; i < 3; i++) spr('star', W3('factory', -5 + i * 5, 3.0 + 0.1 * Math.sin(t * 5 + i), 33.6), 0.45 * popK(t, tTripl + 0.1 + i * 0.08), { add: true }); } } },
    // and the M&M's? the jar on the Mars desk, in a sad light
    book: { set: 'marsDim', cap: 0.8,
      cam: S.cams('mars', [S.move(PL([1.35, 1.1, 0.8], [0.3, 1.12, -1.1], 42), PL([1.2, 1.08, 0.55], [0.3, 1.12, -1.1], 40), { ease: 'glide' })]),
      act(c) { const t = c.t; marsAt(t, 'marsDim', { expr: 'sad', headPitch: 0.3, react: [[60.6, 'slump', { dur: 2 }]], at: jarG });
        if (t > tMM2) spr('q', W3('mars', JAR[0], JAR[1] + 0.48, JAR[2]), 0.2 * popK(t, tMM2), {}); } },
    // they are in it...: the bookshop, a quick dolly to the display of the paperback
    book2: { set: 'books', cap: 0.8,
      cam: S.cams('books', [S.move(PL([-2.7, 1.55, 2.5], [-0.1, 1.0, -0.3], 44), PL([-1.15, 1.35, 1.75], [0.05, 0.95, -0.35], 42), { ease: 'cutIn' })]),
      act(c) { const t = c.t; const wp = walkPath(t, [[61.6, -1.8, -1.6], [62.5, 0.3, -0.95]], { face: [0.3, 0] }); guy(skids[0], t, 'books', null, null, { walk: wp, expr: 'happy', at: W3('books', 0.2, 0.9, -0.2) }); } },
    // in the novel of the film: the boy takes a copy and opens it
    book3: { set: 'books', cap: 0.84,
      cam: S.cams('books', [S.move(PL([1.6, 1.16, 2.35], [0.95, 0.8, -0.4], 42), PL([1.48, 1.12, 1.95], [0.95, 0.8, -0.4], 40), { ease: 'glide' })]),
      act(c) { const t = c.t; const ko = sstep(63.35, 63.6, t);
        guy(skids[0], t, 'books', 1.12, -0.42, { yaw: [[62.5, -0.8], [62.98, -0.8], [63.3, 0.15]], expr: [[62.5, 'happy'], [63.5, 'shock'], [63.9, 'happy']], at: t < 62.95 ? novelTop : 'cam', headPitch: t < 62.95 ? 0.25 : 0 });
        if (t < 62.95) { const k = sstep(62.6, 62.93, t); reach(skids[0], 1, front(skids[0], 0.3, -0.2, -0.6).lerp(novelTop.getWorldPosition(V()).add(V(0, 0.03, 0)), k)); }
        else { novelTop.visible = false; if (ko < 0.5) holdBoth(skids[0], novelP, { f: 0.45, dy: -0.6, rx: -0.15, w: 0.1 }); else holdBoth(skids[0], openBookP, { f: 0.48, dy: -0.66, rx: -0.2, w: 0.22 }); }
        pageD.draw(0, pageDraw(0));
        if (t > tLibro) spr('star', W3('books', 1.32, 1.32, -0.3), 0.14 * popK(t, tLibro), { add: true }); } },
    // there, the boy uses M&M's: the ink trail in the illustration fills with colour
    book4: { set: 'books', cap: 0.84,
      cam: S.cams('books', [S.move(PL([0.74, 1.72, 0.75], [0.62, 0.9, -0.66], 40, 0.04), PL([0.71, 1.66, 0.58], [0.62, 0.9, -0.66], 38, -0.02), { ease: 'glide' })]),
      act(c) { const t = c.t; novelTop.visible = false;
        const n = Math.floor(clamp01((t - tUsa + 0.05) / (tMM3 + 0.45 - tUsa)) * 9.99); pageD.draw(n, pageDraw(n));
        place(openBookP, W3('books', 0.62, 0.835, -0.5), 0, { rx: -PI / 2 });
        guy(skids[0], t, 'books', 0.62, -1.1, { yaw: 0, expr: t > tUsa ? 'happy' : 'smirk', headPitch: 0.2, lean: 0.15, at: openBookP });
        const dot = (i) => W3('books', 0.41 + 0.42 * (0.54 + 0.42 * (0.46 + i * 0.055)), 0.865, -0.64 + 0.28 * 0.634);
        if (t > tUsa - 0.4) reach(skids[0], 1, dot(Math.min(8, n)).add(V(0, 0.03, 0.03)), {});
        for (let i = 0; i < n; i++) if (t < tUsa + i * 0.11 + 0.45) spr('spark', dot(i), 0.05, { add: true, col: MMC[i % 4] }); } },
    // a simple no: the slam again, in slow motion
    end: { set: 'mars', cap: 0.78,
      cam: S.cams('mars', [S.move(PL([-1.6, 0.95, 0.1], [-0.5, 1.0, -1.05], 40), PL([-1.45, 0.93, -0.05], [-0.5, 1.0, -1.05], 38), { ease: 'linear' })]),
      act(c) { const t = c.t; const tr = tNo + (t - tNo3 - 0.04) * 0.3; marsCall(tr, 'mars', tNo, { at: marsHs });
        if (tr > tNo) { c.shake = 0.02 * Math.max(0, 1 - (tr - tNo) / 0.25); spr('no', W3('mars', -0.5, 1.15, -0.75), 0.45 * popK(tr, tNo + 0.02, 0.1), { rot: 0.18, depthTest: false, top: true }); } } },
    // gave its rival an enormous success: you, the bag, the chart, confetti
    end2: { set: 'hershey', cap: 0.8,
      cam: S.cams('hershey', [S.move(PL([0.3, 1.42, 3.6], [2.2, 1.3, -0.2], 42), PL([0.75, 1.38, 3.35], [2.25, 1.3, -0.2], 42), { ease: 'glide' })]),
      act(c) { const t = c.t; const k = clamp01((t - 68.0) / 1.25); chartD.draw(Math.round(k * 30), chartDraw(k));
        guy(you, t, 'hershey', 1.95, 0.25, { yaw: -0.25, expr: [[67.9, 'happy'], [tRival, 'smirk'], [tExito, 'happy']], mouth: 'babble', at: [[67.9, 'cam'], [68.3, easelR], [tRival - 0.1, 'cam']], react: [[tEnorme, 'cheer', { dur: 2 }]] });
        if (t < tEnorme) holdIn(you, bagP[0], -1, { f: 0.42, dy: -0.2 + 0.05 * Math.sin(t * 5), r: 0.34, toFace: true });
        else { const h = front(you, 0.15, 0.3, 0.55); place(bagP[0], h, you.root.rotation.y, { rz: 0.2 * Math.sin(t * 9) }); reach(you, -1, h.clone().add(V(0, -0.08, 0)), { toFace: true }); }
        if (t > tRival - 0.1 && t < tExito) reach(you, 1, front(you, 0.22, -0.05, -0.45), {});
        if (t > tExito) for (let i = 0; i < 70; i++) { const u = t - tExito, x = 2.0 + (hash(i, 101) - 0.5) * 3.2 + 0.25 * Math.sin(u * 3 + i), y = 2.9 - u * (0.9 + 0.6 * hash(i, 102)) + 0.6 * hash(i, 103) - 0.3 * (1 - Math.min(1, u * 4)), z = -0.6 + hash(i, 104) * 1.8;
          if (y > 0.05) spr('conf', W3('hershey', x, y, z), 0.07, { col: ['#ff4a4a', '#ffd43b', '#4a8aff', '#4aff8a', '#ff8a3a', '#e86aff'][i % 6], rot: u * (3 + 4 * hash(i, 105)) + i, sy: 0.6 }); } } },
    // and still today: the wood at night, the trail into the trees
    end3: { set: 'yard', cap: 0.8,
      cam: S.cams('yard', [S.move(PL([-1.1, 2.45, 2.4], [-0.5, 0.35, 9.0], 46), PL([-0.92, 1.25, 4.1], [-0.45, 0.42, 9.6], 46), { ease: 'glide' })]),
      act(c) { const t = c.t; showTrail(); fireflies(t);
        alienAt('yard', KC.x + 0.12, KC.z + 1.9, PI + 0.05, t, { glow: 0.75 + 0.25 * Math.sin(t * 6), antWob: 0.15 }); } },
    // nobody fully knows why they said it: the alien picks up a sweet, looks at it, eats it, looks up at the moon
    end4: { set: 'yard', cap: 0.82,
      cam: S.path('yard', [{ t: 71.91, ...PL([KC.x - 0.12, 0.6, KC.z - 2.3], [KC.x, 0.62, KC.z + 0.6], 42) }, { t: 74.0, ...PL([KC.x - 0.25, 0.75, KC.z - 2.9], [KC.x, 0.75, KC.z + 0.6], 42) }, { t: 75.59, ...PL([KC.x - 0.6, 1.5, KC.z - 4.6], [KC.x - 0.1, 1.95, KC.z + 2.0], 48) }], { start: 'move' }),
      act(c) { const t = c.t; showTrail(); fireflies(t);
        const z0 = KC.z + 1.9, z1 = KC.z + 0.32, wk = t > 71.95 && t < 72.85 ? 1 : 0, u = sstep(71.95, 72.85, t);
        const crouch = pulse(t, 72.85, 73.35, 0.2) * 0.9;
        const pick = t > 73.05, eat = t > tDij + 0.1;
        const ar = t < 72.85 ? 0 : t < 73.1 ? 0.9 * sstep(72.85, 73.05, t) : t < tDij - 0.1 ? 1.5 : t < tDij + 0.15 ? 2.3 : lerp(2.3, 0.2, sstep(tDij + 0.15, tDij + 0.5, t));
        alienAt('yard', lerp(KC.x + 0.12, KC.x + 0.02, u), lerp(z0, z1, u), PI + 0.05, t, { walk: u * (z0 - z1), wk, crouch, armR: ar, pitch: t > 73.1 && t < tDij ? 0.25 : t > 74.4 ? -0.45 * sstep(74.4, 74.9, t) : 0, roll: t > tPor && t < tDij ? 0.25 : 0, yaw: t > 74.4 ? -0.15 * sstep(74.4, 74.9, t) : 0,
          mouth: t > tDij && t < tDij + 0.35 ? 0.9 : t > tDij + 0.5 && t < 74.3 ? 0.25 + 0.25 * Math.sin(t * 20) : 0, blink: t > 74.05 && t < 74.35 ? 1 : undefined, glow: t > 74.1 ? sstep(74.1, 74.5, t) : 0, antWob: pulse(t, 74.0, 74.6) * 0.4 });
        KC.m.visible = !pick;
        if (pick && !eat) { const h = alienHand(-1); place(candyP[1], h.add(V(0, -0.05, 0.02)), 0); candyP[1].material = candyMat(HER[KC.i % 3]); }
        if (t > tPor) spr('q', alienHead().add(V(0.18, 0.32, 0)), 0.2 * popK(t, tPor) * (t < tDij + 0.1 ? 1 : 0), {});
        if (t > 74.0 && t < 74.9) spr('heart', alienHead().add(V(-0.05, 0.36 + 0.2 * (t - 74.0), 0)), 0.14 * popK(t, 74.0), { op: 1 - sstep(74.6, 74.9, t) }); } },
  };

  // ================================================================ sets
  const { sky: _s1, ...YARD } = RIG.night({ az: -15, el: 34, practical: '#ffb070', fog: ['#0d1530', 14, 80], exposure: 1.32 });
  const { sky: _s2, ...STREET } = RIG.night({ az: 35, el: 40, practical: '#ffc880', fog: ['#1a1830', 18, 100], exposure: 1.3 });
  const NIGHT = { top: '#060a1e', mid: '#142252', hor: '#34407a' }, CITY = { top: '#0a0e26', mid: '#2a2a5a', hor: '#6a4a6a' };
  const sets = {
    yard: { group: G.yard, env: YARD, apply: nightSky(NIGHT, true) },
    prod: { group: G.prod, env: RIG.interior({ window: prodRoom.window, warm: 0.45 }), apply: indoor },
    mars: { group: G.mars, env: RIG.interior({ window: marsRoom.window, warm: 0.15 }), apply: indoor },
    marsDim: { group: G.mars, env: { ...RIG.interior({ night: true, practical: '#ffc888' }), exposure: 1.02 }, apply: indoor },
    hershey: { group: G.hershey, env: RIG.interior({ window: herRoom.window, warm: 0.5 }), apply: indoor },
    factory: { group: G.factory, env: RIG.interior({ window: facRoom.window, warm: 0.2 }), apply: indoor },
    street: { group: G.street, env: STREET, apply: nightSky(CITY, false) },
    theater: { group: G.theater, env: RIG.screenGlow({ color: '#c8dcff', side: 1 }), apply: indoor },
    store: { group: G.store, env: RIG.interior({ window: storeRoom.window, warm: 0.35 }), apply: indoor },
    books: { group: G.books, env: RIG.interior({ window: bookRoom.window, warm: 0.55 }), apply: indoor },
  };
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(1.25, 1.25, 1.25), p4 = new THREE.Vector3(), e4 = new THREE.Euler();

  return {
    sets, shots, cards: CARDS, css: CSS,
    dbg: { O, kid, director, producer, mars, you, board, crew, workers, actorKid, cashier, skids, pub, alien, trail, HB, KC },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      nSpr = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); s.scale.set(1, 1, 1); s.renderOrder = 0; }
      for (const p of props) { p.visible = false; p.rotation.set(0, 0, 0); p.quaternion.identity(); p.scale.setScalar(p.userData.s0 || 1); }
      for (const c of everyone) { c.root.rotation.order = 'XYZ'; c.root.rotation.set(0, c.root.rotation.y, 0); c.torso.rotation.x = 0; c.torso.scale.set(1, 1, 1); c.headMesh.material.color.set(c.p.skin); }
      trailG.visible = false; crewG.visible = false; flashSpot.intensity = 0; flashBeam.visible = false; hmiL.intensity = 0; workL.intensity = 0;
      shedAngle(0.12); tvL.intensity = 0.6 * (0.75 + 0.25 * Math.sin(t * 13) * Math.sin(t * 7.3));
      standSign.visible = true; for (const b of standBags) b.m.visible = true; novelTop.visible = true; contractP.visible = true; contractP.rotation.set(-PI / 2, 0, 0); magOpenP.visible = false;
      coverPiv.rotation.x = 0; cabDrawer.position.z = 0.31; cabKey.rotation.z = 0; for (const bx of dockBoxes) for (const b of bx) b.visible = true;
      contractD.draw(0, contractDraw(0)); chartD.draw(-1, adDraw(1)); pageD.draw(-1, pageDraw(0)); magD.draw(-1, magPageDraw(0));
      facD.draw(Math.floor(t * 8), factoryDraw((t * 0.25) % 1));
      // the line runs: sweets ride the belt from the hopper to the bagger, more fall from the hopper
      beltTex.offset.x = -(t * 0.55) % 1;
      for (let i = 0; i < NC; i++) { const u = ((i / NC) + t * 0.075) % 1; p4.set(-4.55 + u * 9.3, 0.948, -1 + (hash(i, 1) - 0.5) * 0.46); e4.set(hash(i, 2) * 0.4, hash(i, 3) * 6, 0); q4.setFromEuler(e4); m4.compose(p4, q4, s4); beltC.setMatrixAt(i, m4); }
      for (let i = 0; i < NF; i++) { const u = ((i / NF) + t * 1.3) % 1; p4.set(-4.6 + (hash(i, 4) - 0.5) * 0.14, 1.3 - u * 0.34, -1 + (hash(i, 5) - 0.5) * 0.14); e4.set(t * 3 + i, i, 0); q4.setFromEuler(e4); m4.compose(p4, q4, s4); fallC.setMatrixAt(i, m4); }
      beltC.instanceMatrix.needsUpdate = true; fallC.instanceMatrix.needsUpdate = true;
      bagger.userData.piston.position.y = 1.05 + 0.18 * Math.abs(Math.sin(t * 4)); bagger.userData.lights.forEach((l, i) => { l.visible = Math.floor(t * 3 + i) % 3 !== 0; });
      // the searchlights sweep, the marquee bulbs chase
      for (const [m, s] of [[searchA, -1], [searchB, 1]]) { const a = s * 0.35 + 0.45 * Math.sin(t * 0.5 + (s > 0 ? 1.6 : 0)); m.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.sin(a), 0.9, -0.35).normalize()); }
      mbA.color.set(Math.floor(t * 5) % 2 ? '#ffe08a' : '#7a5a2a'); mbB.color.set(Math.floor(t * 5) % 2 ? '#7a5a2a' : '#ffe08a');
    },
  };
}
