// woody: «Toy Story» (1995): the first cowboy was so unbearable that Disney stopped the film. You are the cowboy toy (1993:
// the tyrant Disney stopped; 1994: the sheriff who looks after everyone). Our own toon designs, no likeness, nothing from the
// saga: the cowboy is a jointed wooden toy with a red handlebar moustache, a grey wide-brimmed felt hat with a red band, a
// burgundy western shirt with white piping, a green neckerchief, ochre trousers with brown chaps, black boots with silver
// spurs and a ROUND brass badge (never a star); the astronaut is a chubby tin toy in orange and teal with a fishbowl helmet,
// an aerial with a red bulb, a rocket backpack with two fins (no wings) and one round chest light. The other toys: a tin
// wind-up elephant with a drum, a patchwork bear, a jack-in-the-box clown, a rubber duck, a rag doll, a ring tower. The room
// is generic (terracotta walls, a stencilled train frieze, a bunk bed, green shutters), never Andy's. The people (Disney
// 1993-1994, Pixar 1993-1996, the voice in 1994, the public in 1995) are generic toons with their name tags.
// Sets: the toy room (toy scale: the toys are human sized, the furniture giant), the corner office in Burbank, Pixar's story
// room in Point Richmond, the recording room in Los Angeles, a mall atrium with a multiplex (1995) and the box-office board.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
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
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 24) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, { cast: false }); m.position.set(x, y, z); return m; };
const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, typeof col === 'string' ? toonMat(col) : col); m.rotation.x = -PI / 2; m.position.set(x, y, z); return m; };
const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006, seg = 18) => { const m = mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.75))), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const adx = (p, o) => { p.add(o); return o; };
const tube = (a, b, r, col, th = 0.004, seg = 8) => { const d = b.clone().sub(a), L = d.length(); const m = cylM(r, r, L, col, 0, 0, 0, th, seg); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
const FONT = '"DejaVu Sans", sans-serif', CH = '"Inter Display", "DejaVu Sans", sans-serif', SERIF = '"FreeSerif", "DejaVu Serif", serif', MONO = '"DejaVu Sans Mono", monospace';
const wob = (x, hz = 3, d = 0.3) => (x > 0 ? Math.exp(-x / d) * Math.sin(2 * PI * hz * x) : 0);
const popK = (t, t0, d = 0.25) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 0.35 * Math.sin(u * PI) * (1 - u) * 2 - (1 - u) * (1 - u) * (1 - u); };
const kf = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, va] = ks[i - 1], [b, vb] = ks[i]; return lerp(va, vb, smooth((t - a) / (b - a))); } return ks[ks.length - 1][1]; };
const q20 = (x) => Math.round(x * 20) / 20;
// a ballistic fall: from P0 with velocity v0 (per s), gravity g, until the floor y; returns { p, landed }
const fallAt = (a, P0, v0, g = 18, floorY = -1e9) => { const tl = a; const p = V(P0.x + v0.x * tl, P0.y + v0.y * tl - 0.5 * g * tl * tl, P0.z + v0.z * tl); if (p.y < floorY) p.y = floorY; return { p, landed: p.y <= floorY + 1e-6 }; };
// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
const rtex = (w, h, draw, rx = 1, ry = 1) => { const t = tex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function fitLetter(c, s, x, y, maxW, size, col = '#111', font = FONT, w = 900) { let z = size; c.font = `${w} ${z}px ${font}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `${w} ${z}px ${font}`; } letter(c, s, x, y, z, col, font, w); }
function chLetter(c, s, x, y, maxW, size, col = '#ffffff', sw = 0.16) { let z = size; c.font = `900 ${z}px ${CH}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `900 ${z}px ${CH}`; }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (sw > 0) { c.lineWidth = z * sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); return z; }
// marker handwriting (red felt pen): italic, letters a little rotated, revealed left to right (k)
function marker(c, s, x, y, size, k = 1, col = '#d8202a', o = {}) { c.save(); c.font = `italic ${o.w ?? 900} ${size}px ${CH}`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = col;
  const total = c.measureText(s).width, x0 = o.center ? x - total / 2 : x, lim = x0 + total * clamp01(k); let cx = x0;
  for (let i = 0; i < s.length; i++) { const ch = s[i], w = c.measureText(ch).width; if (cx >= lim) break; c.save(); c.translate(cx + w / 2, y + 2 * Math.sin(i * 2.3)); c.rotate(0.05 * Math.sin(i * 1.7) - 0.03); c.fillText(ch, -w / 2, 0); c.restore(); cx += w; }
  c.restore(); }
const woodDraw = (base, line, n = 8) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { c.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'; c.fillRect(0, i * H / n, W, H / n); c.fillStyle = line; c.fillRect(0, i * H / n, W, 3); c.fillRect(hash(i, 5) * W, i * H / n, 3, H / n); }
  c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const y = hash(i, 9) * H; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 16) c.lineTo(x, y + 3 * Math.sin(x * 0.03 + i)); c.stroke(); } };
const speckDraw = (base, seed = 1, a = 0.05) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hash(i, seed) > 0.5 ? '255,255,255' : '0,0,0'},${a * 0.6 + a * hash(i, seed + 1)})`; c.beginPath(); c.arc(hash(i, seed + 2) * W, hash(i, seed + 3) * H, 2 + 6 * hash(i, seed + 4), 0, 7); c.fill(); } };
const stripeDraw = (a, b, n = 6, vert = true) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; for (let i = 0; i < n; i++) vert ? c.fillRect(i * W / n, 0, W / n * 0.45, H) : c.fillRect(0, i * H / n, W, H / n * 0.45); };
const checkDraw = (a, b, n = 8) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; c.globalAlpha = 0.55; for (let i = 0; i < n; i++) { c.fillRect(i * W / n, 0, W / n * 0.4, H); c.fillRect(0, i * H / n, W, H / n * 0.4); } c.globalAlpha = 1; };
const knitDraw = (base, dark) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); c.strokeStyle = dark; c.lineWidth = 3;
  for (let x = 8; x < W; x += 16) for (let y = 0; y < H; y += 10) { c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x, y + 8); c.lineTo(x + 6, y); c.stroke(); } };
const denimDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = -H; i < W; i += 5) { c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 2; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + H, H); c.stroke(); } };
const corkDraw = (c, W, H) => { c.fillStyle = '#c89a62'; c.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { c.fillStyle = ['rgba(120,74,32,0.5)', 'rgba(230,190,130,0.5)', 'rgba(90,56,22,0.35)'][i % 3]; c.beginPath(); c.arc(hash(i, 1) * W, hash(i, 2) * H, 1 + 2.5 * hash(i, 3), 0, 7); c.fill(); } };
const signDraw = (s, bg, fg, sub) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = Math.max(4, H / 18); c.strokeRect(H / 18, H / 18, W - H / 9, H - H / 9);
  fitLetter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, W * 0.84, H * (sub ? 0.4 : 0.56), fg, CH); if (sub) fitLetter(c, sub, W / 2, H * 0.74, W * 0.8, H * 0.2, fg, CH, 800); };

// ---------------------------------------------------------------- palettes (generic toons, no likeness)
const dress = (top, top2, o = {}) => { const { style, hat, trim, skirt, flare, ...rest } = o;
  return { skin: o.skin || '#f0d2b4', top, top2, glove: o.glove || o.skin || '#f0d2b4', boot: o.boot || '#2a2420', outfit: o.outfit || 'plain', button: o.button || '#efe8dc',
    blush: o.blush || 'rgba(0,0,0,0)', hatStyle: style || null, hat, hatTrim: trim, skirt, skirtLen: skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: flare, ...rest }; };
// the cowboy toy (painted wood): the face colours; his clothes are built below (dressCowboy)
const WOOD = '#f2c69c';
const COW = { shirt: '#7c1f32', shirt2: '#5e1626', pipe: '#f6f0e2', scarf: '#2f8a4c', pants: '#c99430', chaps: '#6e4224', stud: '#e8d8a0', belt: '#3a2414', buckle: '#dfe3ea', badge: '#d9a63a', hat: '#848a92', hat2: '#6a7078', band: '#c8322a', boot: '#1a1a1e', spur: '#dde2ea', wood: '#d8a464', tache: '#c8501e' };
// the clay maquette (grey-green modelling clay, the same design)
const CLAY = { shirt: '#8e9c86', shirt2: '#7a8872', pipe: '#a8b4a0', scarf: '#86947e', pants: '#93a08a', chaps: '#7c8a74', stud: '#a2ae9a', belt: '#76846e', buckle: '#a8b4a0', badge: '#9aa892', hat: '#828f7a', hat2: '#76836e', band: '#8a977f', boot: '#6e7b66', spur: '#a8b4a0', wood: '#97a48e', tache: '#6e7b66' };
const PAL = {
  cow: dress(COW.shirt, COW.shirt2, { skin: WOOD, glove: WOOD, boot: COW.boot, blush: 'rgba(236,104,96,0.75)', mustache: COW.tache, iris: '#24160e' }),
  clay: dress(CLAY.shirt, CLAY.shirt2, { skin: '#9aa792', glove: '#9aa792', boot: CLAY.boot, mustache: CLAY.tache, iris: '#3a4436', clay: true }),
  // the astronaut: tin and plastic, orange and teal; dark skin, black curls inside the helmet, a gap in his teeth
  astro: dress('#ec7a28', '#c85e18', { skin: '#8a5634', glove: '#1f8f8c', boot: '#1f8f8c', blush: 'rgba(210,90,70,0.45)', iris: '#2a1a10', gap: true }),
  // the rag doll: orange wool hair, a blue cotton dress, button eyes
  doll: dress('#4a7cc8', '#3a66aa', { skin: '#f6dcc4', glove: '#f6dcc4', boot: '#c8322a', blush: 'rgba(240,110,110,0.8)', iris: '#1a1a1a', skirt: '#4a7cc8', skirtLen: 0.36, flare: 0.42 }),
  // Disney (1993-1994): Schneider (tall, grey hair slicked back, a navy double-breasted jacket, a red pocket square)
  schn: dress('#1f2a48', '#18213a', { outfit: 'suit', tie: '#8a1e2e', skin: '#f0cfb2', boot: '#1a1414', iris: '#3a4a5a', blush: 'rgba(226,120,100,0.35)' }),
  ex1: dress('#6a4a34', '#54382a', { outfit: 'suit', tie: '#c8a032', skin: '#e8c0a0', boot: '#2a1e16', iris: '#4a3020' }),
  ex2: dress('#7a2a3a', '#5e2030', { outfit: 'suit', tie: '#2a4a8a', skin: '#f4d8c0', boot: '#2a2420', iris: '#3a5a6a', bob: '#2a1a14', glasses: '#8a2a3a', skirt: '#3a3a4a', skirtLen: 0.44 }),
  ex3: dress('#4a4e56', '#3a3e46', { outfit: 'shirt', skin: '#d8a880', boot: '#1a1a1a', iris: '#3a2a1a', mustache: '#2a1e16', button: '#f0ece0' }),
  ex4: dress('#3a4a3a', '#2e3a2e', { outfit: 'suit', tie: '#d8602a', skin: '#f0d2b4', boot: '#2a2420', mop: '#8a5a2a', iris: '#4a6a3a' }),
  // Pixar (1993): the producers at Disney, from behind (a beige jacket; a dark bob and a red cardigan)
  pr1: dress('#c8b48a', '#a8946a', { skin: '#e8c4a0', boot: '#3a2a20', mop: '#6a5a4a' }),
  pr2: dress('#a83a3a', '#8a2a2a', { skin: '#f0d2b4', boot: '#2a2a2a', bob: '#1e1612' }),
  // the director (1993-1996): slim, tall, wavy chestnut hair in a ponytail, a denim jacket over a striped T-shirt (no
  // Hawaiian shirt, no glasses)
  dir: dress('#f4f0e6', '#dcd6ca', { skin: '#f2d4b6', boot: '#6a4a30', iris: '#3a6a5a', blush: 'rgba(226,120,100,0.4)' }),
  // the three writers (no likeness): a black beanie and a goatee; spiky blond hair and a green sweatshirt; grey curls and braces
  w1: dress('#7a3a2a', '#5a2a1e', { outfit: 'shirt', skin: '#e8c4a0', boot: '#2a2a2a', style: 'beanie', hat: '#1e1e22', trim: '#16161a', goatee: '#2a1e16', iris: '#4a3020', button: '#e8e0d0' }),
  w2: dress('#3a8a4a', '#2e6e3a', { outfit: 'hoodie', skin: '#f4d8c0', boot: '#e8e4dc', mop: '#f0d050', iris: '#3a6aa8' }),
  w3: dress('#4a6a9a', '#3a5a88', { outfit: 'shirt', skin: '#f0c8a8', boot: '#3a2a1e', iris: '#4a4a4a', button: '#e8e0d0' }),
  // the voice (1994): burly, black curls with grey temples, a full beard, an olive cardigan, big studio headphones
  voice: dress('#f0ece0', '#d8d2c4', { skin: '#f2cfae', boot: '#3a2a20', shortBeard: '#1e1814', iris: '#4a3020' }),
  tech: dress('#5a7aa8', '#4a6a98', { outfit: 'shirt', skin: '#c88a60', boot: '#2a2a2a', mop: '#1a1410', iris: '#2a1a10', button: '#e8e4dc' }),
  // the public of 1995 (flannel, puffers, caps, scrunchies, light-up trainers)
  m1: dress('#b8322a', '#8a2620', { outfit: 'shirt', skin: '#e8c4a0', boot: '#4a4a52', style: 'cap', hat: '#1e3a6a', trim: '#142a50', button: '#f0e8d8' }),
  m2: dress('#7a4ab8', '#5e3896', { skin: '#f4d8c0', boot: '#f0f0f0', bob: '#c88a3a' }),
  m3: dress('#2a8a7a', '#1e6e62', { skin: '#9a6844', boot: '#e8e8e8', mop: '#1a1410' }),
  k1: dress('#f4c430', '#d8a820', { skin: '#f6dcc4', boot: '#3a6ab0', mop: '#8a5a2a', iris: '#5a7aa8', blush: 'rgba(240,130,120,0.5)' }),
  k2: dress('#e85a8a', '#c84a72', { skin: '#c88a60', boot: '#f4f4f4', bob: '#1e1410', iris: '#2a1a10', blush: 'rgba(240,130,120,0.5)' }),
  k3: dress('#3ab0e8', '#2a90c8', { skin: '#f0d2b4', boot: '#e8323a', mop: '#e8c070', iris: '#4a6a3a', blush: 'rgba(240,130,120,0.5)' }),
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
.sc.loc u.stp { background: rgba(255,250,240,0.92); color: #d8202a; border: 8px solid #d8202a; border-radius: 14px; padding: 10px 26px 6px; font: 900 64px/1 'Inter Display'; letter-spacing: 4px; transform: rotate(-8deg); box-shadow: none; margin-left: 30px; }
.sc.title { text-align: center; }
.sc.title .tt { font: 900 136px/0.92 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 60px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); margin-top: 10px; }
.sc.quote { text-align: right; }
.sc.quote .q { display: inline-block; text-align: center; background: #fffaf0; border: 8px solid #111; border-radius: 34px; padding: 22px 34px 18px; box-shadow: 0 12px 0 rgba(0,0,0,.3); font: 900 62px/1.04 'Inter Display'; color: #111; letter-spacing: -1px; }
.sc.quote .q em { font-style: normal; color: #e8323a; }
.sc.quote .by { display: inline-block; margin-top: 14px; background: #111; color: #ffb43a; border-radius: 18px; padding: 10px 22px 8px; font: 800 34px/1.1 'Inter Display'; transform: rotate(-2deg); }
.sc.chip { text-align: center; }
.sc.chip .c { display: inline-block; background: #3ab0b8; color: #fff; border: 8px solid #111; border-radius: 30px; padding: 12px 32px 8px; font: 900 54px/1 'Inter Display'; letter-spacing: -1px; box-shadow: 0 10px 0 rgba(0,0,0,.35); -webkit-text-stroke: 3px #111; paint-order: stroke fill; white-space: nowrap; }
.sc.chip .c.red { background: #e8323a; }
.sc.chip .c.ink { background: #1e2a4a; color: #ffd43b; }
.sc.chip .c.grn { background: #2fae5a; }
.sc.chip .c.big { font-size: 84px; padding: 14px 40px 10px; }
.sc.chip .c small { display: block; font: 800 34px/1.1 'Inter Display'; -webkit-text-stroke: 0; margin-top: 6px; color: #ffe9b0; }
.wd-tag { position: absolute; display: inline-block; font-style: normal; background: #ffb43a; color: #111; border: 6px solid #111; border-radius: 22px; padding: 10px 22px 6px; font: 900 38px/1 'Inter Display'; box-shadow: 0 8px 0 rgba(0,0,0,.3); white-space: nowrap; transform: translate(-50%, -100%); font-family: 'Inter Display', Inter, sans-serif; }
.wd-tag em { font-style: normal; color: #c8323a; }
.wd-tag.g { background: #8af0e8; }
#wd-stamp { position: absolute; right: 34px; top: 46px; transform: rotate(6deg); background: rgba(255,250,240,0.9); color: #d8202a; border: 6px solid #d8202a; border-radius: 12px; padding: 8px 16px 4px; font: 900 30px/1.08 'Inter Display', Inter, sans-serif; letter-spacing: 2px; text-align: center; box-shadow: 0 6px 0 rgba(0,0,0,.25); }
`;
const CARDS = {
  // on screen from the very first frame (the cue is on the first word); motor 3 takes it away at 1.2 s
  title: { html: `<div class="tt">TOY STORY</div><div class="yr">1995</div>`, cls: 'title', style: 'left:0; top:58px; width:1080px', anim: 'pop', delay: -0.45, hold: true, dur: 3.3 },
  name: { html: `<i class="sm">ASÍ ERA</i><b class="xs">EL PRIMER WOODY</b>`, cls: 'loc', style: 'left:44px; top:150px', anim: 'slide', dur: 1.74 },
  friday: { html: `<div class="c ink">«VIERNES NEGRO» · 19 NOV. 1993</div>`, cls: 'chip', style: 'left:0; top:190px; width:1080px', anim: 'drop', rot: -2, dur: 2.75 },
  schneider: { html: `<i class="sm">JEFE DE ANIMACIÓN DE DISNEY</i><b class="xs">PETER SCHNEIDER</b>`, cls: 'loc', style: 'left:44px; top:170px', anim: 'slide', dur: 2.1 },
  weeks: { html: `<div class="c red big"><span data-count="0" data-from="14" data-dur="2.0" data-delay="0.75" data-prefix="DÍAS: "></span></div>`, cls: 'chip', style: 'left:0; top:180px; width:1080px', anim: 'drop', rot: 3 },
  katz: { html: `<i class="xsm">LA NOTA DEL JEFE DE CINE DE DISNEY</i><b class="x3">JEFFREY KATZENBERG</b><u>1993</u>`, cls: 'loc', style: 'left:40px; top:120px', anim: 'slide' },
  quote: { html: `<div class="q">«WOODY ERA<br>UN <em>CRETINO</em>»</div><br><div class="by">— John Lasseter, 2015</div>`, cls: 'quote', style: 'right:40px; top:110px; width:1000px', anim: 'pop', delay: 1.3 },
  team: { html: `<i class="sm">LOS GUIONISTAS</i><b class="x3">STANTON · DOCTER · RANFT</b>`, cls: 'loc c', style: 'left:0; top:120px; width:1080px', anim: 'drop', dur: 1.42, delay: 0.2 },
  new: { html: `<div class="c grn">VERSIÓN NUEVA · 1994</div>`, cls: 'chip', style: 'left:0; top:150px; width:1080px', anim: 'drop', rot: -2, hold: true, dur: 3.4 },
  green: { html: `<div class="c grn">FEBRERO DE 1994</div>`, cls: 'chip', style: 'left:0; top:160px; width:1080px', anim: 'drop', rot: 2, dur: 1.85 },
  hanks: { html: `<div id="hk1" style="display:flex;flex-direction:column;align-items:flex-start;gap:12px"><i class="sm">LA VOZ DE WOODY</i><b class="xs">TOM HANKS</b></div>`, cls: 'loc', style: 'left:44px; top:150px', anim: 'slide' },
  premiere: { html: `<div class="c">ESTRENO EN EE. UU. · 22 NOV. 1995</div>`, cls: 'chip', style: 'left:0; top:160px; width:1080px', anim: 'drop', rot: -2, dur: 1.5 },
  money: { html: `<i class="sm">N.º 1 DE 1995 EN EE. UU.</i><b class="xs">191,8 MILLONES $</b>`, cls: 'loc', style: 'left:44px; top:130px; background:rgba(18,24,44,0.94); padding:12px 20px 14px; border-radius:18px', anim: 'slide', dur: 1.6, delay: 1.2 },
  oscar: { html: `<i class="sm">NOMINADA AL ÓSCAR</i><b class="xxs">MEJOR GUION ORIGINAL</b><u>LA 1.ª DE ANIMACIÓN · 1996</u>`, cls: 'loc', style: 'left:40px; top:120px', anim: 'slide' },
  song: { html: `<i class="xsm">EN LATINOAMÉRICA, «YO SOY TU AMIGO FIEL»</i><b class="xxs">«HAY UN AMIGO EN MÍ»</b>`, cls: 'loc c', style: 'left:0; top:130px; width:1080px', anim: 'pop', delay: 0.95, hold: true },
};

// ---------------------------------------------------------------- the cowboy and the astronaut drawn (the 1993 story reel on
// the TV, the storyboard panels on the cork, the panel redrawn). (x, y) = head centre, s = head radius px.
// o: pose 'stand'|'kick'|'push'|'shout'|'wave'|'hug'|'thumbs' (k 0..1 = the action), mood 'bad' (hat down, brows sunk,
// a toothpick, a crooked grin) | 'good' (hat back, a big smile), ink: pencil only (storyboard), col: line colour, smile:
// 0..1 (the redraw: frown -> smile), erase: 0..1 the frown rubbed out, flip: face left
function cowArt(c, x, y, s, o = {}) {
  const ink = o.ink ? (o.col || '#2a3448') : '#161616', LW = Math.max(1.5, s * (o.ink ? 0.07 : 0.085)), bad = o.mood !== 'good', k = o.k ?? 0, pose = o.pose || 'stand';
  const fill = (col) => { if (!o.ink || o.wash) { c.fillStyle = o.wash ? col + '99' : col; c.fill(); } };
  c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = LW;
  const limb = (pts, w, col) => { c.save(); c.lineWidth = w + LW * 2; c.strokeStyle = ink; c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a * s, b * s) : c.moveTo(a * s, b * s))); c.stroke();
    if (!o.ink || o.wash) { c.lineWidth = w; c.strokeStyle = o.wash ? col + '99' : col; c.stroke(); } c.restore(); };
  // legs (ochre with brown chaps, black boots); kick: the right leg swings up and forward
  const kickA = pose === 'kick' ? lerp(0.2, -1.35, k) : 0;
  const legPts = (side, a) => { const hx = side * 0.32, hy = 2.55; return [[hx, hy], [hx + Math.sin(a) * 0.95, hy + Math.cos(a) * 0.95], [hx + Math.sin(a) * 1.85, hy + Math.cos(a) * 1.85]]; };
  for (const side of [-1, 1]) { const a = side > 0 ? kickA : (pose === 'push' ? -0.35 : 0.05), P = legPts(side, a); limb(P, s * 0.42, '#c99430'); limb([P[1], P[2]], s * 0.5, '#6e4224');
    c.beginPath(); c.ellipse(P[2][0] * s + 0.18 * s, P[2][1] * s + 0.12 * s, s * 0.34, s * 0.18, a, 0, 7); fill('#1a1a1e'); c.stroke(); }
  // body: burgundy shirt, the white yoke, the green neckerchief, the round brass badge, the belt
  c.beginPath(); c.roundRect(-0.72 * s, 0.95 * s, 1.44 * s, 1.7 * s, 0.35 * s); fill('#7c1f32'); c.stroke();
  c.save(); c.strokeStyle = o.ink ? ink : '#f6f0e2'; c.lineWidth = LW * 0.8; c.beginPath(); c.moveTo(-0.7 * s, 1.25 * s); c.lineTo(-0.35 * s, 1.5 * s); c.lineTo(0, 1.3 * s); c.lineTo(0.35 * s, 1.5 * s); c.lineTo(0.7 * s, 1.25 * s); c.stroke(); c.restore();
  c.beginPath(); c.moveTo(-0.3 * s, 0.98 * s); c.lineTo(0.3 * s, 0.98 * s); c.lineTo(0, 1.42 * s); c.closePath(); fill('#2f8a4c'); c.stroke();
  c.beginPath(); c.arc(0.4 * s, 1.75 * s, 0.17 * s, 0, 7); fill('#d9a63a'); c.stroke();
  c.beginPath(); c.rect(-0.72 * s, 2.35 * s, 1.44 * s, 0.18 * s); fill('#3a2414'); c.stroke();
  // arms by pose
  const sh = [[-0.7, 1.15], [0.7, 1.15]];
  const arm = (side, pts) => { limb([sh[side > 0 ? 1 : 0], ...pts], s * 0.36, '#7c1f32'); const h = pts[pts.length - 1]; c.beginPath(); c.arc(h[0] * s, h[1] * s, 0.2 * s, 0, 7); fill('#f2c69c'); c.stroke(); };
  if (pose === 'push') { const e = lerp(0.6, 1.5, k); arm(-1, [[-0.4 + e * 0.6, 1.55], [0.3 + e, 1.45]]); arm(1, [[0.9 + e * 0.4, 1.4], [1.2 + e, 1.3]]); }
  else if (pose === 'shout') { arm(-1, [[-1.0, 1.9], [-0.95, 2.35]]); arm(1, [[1.05, 1.2], [0.75, 0.55]]);
    c.save(); c.translate(0.9 * s, 0.35 * s); c.rotate(-0.25); c.beginPath(); c.moveTo(0, -0.12 * s); c.lineTo(1.1 * s, -0.55 * s); c.lineTo(1.1 * s, 0.45 * s); c.lineTo(0, 0.12 * s); c.closePath(); fill('#efe6cf'); c.stroke(); c.restore(); }
  else if (pose === 'wave') { arm(-1, [[-1.0, 1.9], [-0.9, 2.4]]); arm(1, [[1.2, 0.8], [1.35, 0.1 + 0.15 * Math.sin(k * 12)]]); }
  else if (pose === 'hug') { arm(-1, [[-1.1, 1.5], [-1.7, 1.2]]); arm(1, [[1.1, 1.5], [1.7, 1.2]]); }
  else if (pose === 'thumbs') { arm(-1, [[-1.0, 1.9], [-0.9, 2.4]]); arm(1, [[0.3, 1.9], [0.25, 1.5]]); }
  else { arm(-1, [[-0.95, 1.85], [-0.55, 2.35]]); arm(1, [[0.95, 1.85], [0.55, 2.35]]); }
  // head (painted wood), rosy cheeks, button eyes, brows, the handlebar moustache, the mouth
  c.beginPath(); c.arc(0, 0, s, 0, 7); fill('#f2c69c'); c.stroke();
  if (!o.ink || o.wash) { c.fillStyle = 'rgba(236,104,96,0.55)'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 0.55 * s, 0.32 * s, 0.2 * s, 0.13 * s, 0, 0, 7); c.fill(); } }
  const sm = o.smile ?? (bad ? 0 : 1), er = o.erase ?? 0;
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 0.33 * s, -0.08 * s, 0.13 * s, 0.17 * s, 0, 0, 7); c.fillStyle = ink; c.fill();
    if (!o.ink) { c.fillStyle = '#fff'; c.beginPath(); c.arc(sx * 0.33 * s - 0.04 * s, -0.14 * s, 0.04 * s, 0, 7); c.fill(); }
    // brows: sunk and angry (bad, faded out by erase) or raised (good, drawn in by smile)
    c.save(); c.lineWidth = LW * 1.6;
    if (sm < 0.5 && er < 0.98) { c.globalAlpha = 1 - er; c.beginPath(); c.moveTo(sx * 0.58 * s, -0.42 * s); c.lineTo(sx * 0.12 * s, -0.25 * s); c.stroke(); }
    if (sm >= 0.5) { c.beginPath(); c.moveTo(sx * 0.55 * s, -0.33 * s); c.quadraticCurveTo(sx * 0.33 * s, -0.5 * s, sx * 0.12 * s, -0.36 * s); c.stroke(); }
    c.restore(); }
  // the moustache (red handlebar, curled tips)
  c.beginPath(); c.moveTo(0, 0.22 * s); c.bezierCurveTo(0.25 * s, 0.12 * s, 0.6 * s, 0.18 * s, 0.68 * s, 0.38 * s); c.arc(0.6 * s, 0.3 * s, 0.1 * s, 0.6, -2.4, true);
  c.bezierCurveTo(0.45 * s, 0.32 * s, 0.2 * s, 0.36 * s, 0, 0.3 * s); c.bezierCurveTo(-0.2 * s, 0.36 * s, -0.45 * s, 0.32 * s, -0.55 * s, 0.24 * s); c.arc(-0.6 * s, 0.3 * s, 0.1 * s, -0.6, 2.4 + PI * 0.0, true);
  c.bezierCurveTo(-0.6 * s, 0.18 * s, -0.25 * s, 0.12 * s, 0, 0.22 * s); fill('#c8501e'); c.stroke();
  // mouth: the crooked grin with a toothpick (bad) or the open smile (good, k of the redraw)
  if (sm < 0.5) { c.save(); c.globalAlpha = 1 - er; c.beginPath(); c.moveTo(-0.25 * s, 0.58 * s); c.quadraticCurveTo(0.05 * s, 0.6 * s, 0.32 * s, 0.46 * s); c.stroke(); c.restore();
    if (!o.ink || o.pick) { c.save(); c.globalAlpha = 1 - er; c.strokeStyle = '#d8b070'; c.lineWidth = LW * 0.9; c.beginPath(); c.moveTo(0.3 * s, 0.48 * s); c.lineTo(0.78 * s, 0.32 * s); c.stroke(); c.restore(); } }
  else { const w = 0.34 * s * Math.min(1, (sm - 0.5) * 2 + 0.2); c.beginPath(); c.moveTo(-w, 0.48 * s); c.quadraticCurveTo(0, 0.48 * s + w * 1.3, w, 0.48 * s); c.closePath(); fill('#5a1818'); c.stroke(); }
  // hat (grey felt, a red band, a wide brim curled at the sides): low and tipped forward (bad) or pushed back (good)
  c.save(); c.translate(0, bad ? -0.62 * s : -0.86 * s); c.rotate(bad ? 0.1 : -0.16);
  c.beginPath(); c.moveTo(-1.55 * s, -0.08 * s); c.quadraticCurveTo(-1.75 * s, -0.42 * s, -1.35 * s, -0.32 * s); c.quadraticCurveTo(0, -0.12 * s, 1.35 * s, -0.32 * s); c.quadraticCurveTo(1.75 * s, -0.42 * s, 1.55 * s, -0.08 * s); c.quadraticCurveTo(0, 0.2 * s, -1.55 * s, -0.08 * s); fill('#848a92'); c.stroke();
  c.beginPath(); c.moveTo(-0.72 * s, -0.22 * s); c.lineTo(-0.66 * s, -0.98 * s); c.quadraticCurveTo(0, -1.08 * s, 0.66 * s, -0.98 * s); c.lineTo(0.72 * s, -0.22 * s); c.closePath(); fill('#848a92'); c.stroke();
  c.beginPath(); c.rect(-0.71 * s, -0.42 * s, 1.42 * s, 0.18 * s); fill('#c8322a'); c.stroke();
  c.restore();
  c.restore();
}
function astroArt(c, x, y, s, o = {}) {
  const ink = o.ink ? (o.col || '#2a3448') : '#161616', LW = Math.max(1.5, s * 0.08);
  const fill = (col) => { if (!o.ink) { c.fillStyle = col; c.fill(); } };
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = LW;
  // the chubby orange body, teal limbs, the rocket backpack fins, the chest light
  for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 0.9 * s, 1.3 * s); c.lineTo(sx * 1.35 * s, 2.3 * s); c.lineTo(sx * 0.8 * s, 2.1 * s); c.closePath(); fill('#1f8f8c'); c.stroke(); }
  c.beginPath(); c.ellipse(0, 1.65 * s, 0.95 * s, 0.85 * s, 0, 0, 7); fill('#ec7a28'); c.stroke();
  c.beginPath(); c.arc(0, 1.55 * s, 0.2 * s, 0, 7); fill('#fff2a0'); c.stroke();
  const a = o.arms ?? 0.3;
  for (const sx of [-1, 1]) { c.save(); c.lineWidth = s * 0.34 + LW * 2; c.beginPath(); c.moveTo(sx * 0.8 * s, 1.35 * s); c.lineTo(sx * (1.3 + 0.2 * a) * s, (1.7 - 1.2 * a) * s); c.stroke(); if (!o.ink) { c.lineWidth = s * 0.34; c.strokeStyle = '#1f8f8c'; c.stroke(); } c.restore(); }
  for (const sx of [-1, 1]) { c.save(); c.lineWidth = s * 0.4 + LW * 2; c.beginPath(); c.moveTo(sx * 0.4 * s, 2.3 * s); c.lineTo(sx * (0.5 + 0.3 * (o.legs ?? 0)) * s, 3.2 * s); c.stroke(); if (!o.ink) { c.lineWidth = s * 0.4; c.strokeStyle = '#ec7a28'; c.stroke(); } c.restore(); }
  // the face (dark skin), black curls, a grin with a gap; the fishbowl helmet, the aerial with its red bulb
  c.beginPath(); c.arc(0, 0, s, 0, 7); fill('#8a5634'); c.stroke();
  if (!o.ink) { c.fillStyle = '#16110e'; for (let i = 0; i < 9; i++) { const an = PI * (1.05 + 0.9 * i / 8); c.beginPath(); c.arc(Math.cos(an) * 0.82 * s, -0.1 * s + Math.sin(an) * 0.82 * s, 0.25 * s, 0, 7); c.fill(); } }
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 0.33 * s, -0.02 * s, 0.17 * s, 0.2 * s, 0, 0, 7); fill('#ffffff'); c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(sx * 0.33 * s, 0.02 * s, 0.08 * s, 0, 7); c.fill(); }
  if (o.scared) { c.beginPath(); c.ellipse(0, 0.5 * s, 0.16 * s, 0.22 * s, 0, 0, 7); fill('#3a0e10'); c.stroke(); }
  else { c.beginPath(); c.moveTo(-0.35 * s, 0.42 * s); c.quadraticCurveTo(0, 0.85 * s, 0.35 * s, 0.42 * s); c.closePath(); fill('#ffffff'); c.stroke(); c.fillStyle = ink; c.fillRect(-0.03 * s, 0.42 * s, 0.09 * s, 0.14 * s); }
  c.save(); c.strokeStyle = o.ink ? ink : '#9ad8f0'; c.lineWidth = LW * 1.1; c.beginPath(); c.arc(0, 0.05 * s, 1.35 * s, 0, 7); c.stroke();
  if (!o.ink) { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = LW * 1.4; c.beginPath(); c.arc(0, 0.05 * s, 1.15 * s, PI * 1.15, PI * 1.45); c.stroke(); } c.restore();
  c.beginPath(); c.moveTo(0, -1.3 * s); c.lineTo(0.15 * s, -1.85 * s); c.stroke(); c.beginPath(); c.arc(0.15 * s, -1.95 * s, 0.16 * s, 0, 7); fill('#ff3a2a'); c.stroke();
  c.restore();
}
// the 1993 story reel on the TV: a pencil room half coloured («a medio hacer»), the cowboy (and the astronaut), a burnt-in
// timecode and the reel's slate; mode: 'kick' | 'push' | 'shout' | 'new' (1994: the sheriff, laughing toys) | 'blue' (no
// tape); k: the action; paused: the frame frozen with trembling tracking bars and the VCR's «STOP»; t: noise
function reelDraw(c, W, H, o = {}) {
  const t = o.t || 0, mode = o.mode || 'kick', k = o.k ?? 0;
  if (mode === 'blue') { c.fillStyle = '#1838c8'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8f0ff'; c.font = `700 ${H * 0.07}px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText('VIDEO 1', W * 0.07, H * 0.08); crtOver(c, W, H, t); return; }
  // paper and pencil: the room (window with two leaves, curtains, the desk), coloured flat on the left, pencil on the right
  c.fillStyle = '#f2ecde'; c.fillRect(0, 0, W, H);
  const good = mode === 'new';
  c.save(); c.beginPath(); c.rect(0, 0, W * (good ? 1 : 0.62), H); c.clip();
  c.fillStyle = good ? '#e8a070' : '#9a6a5a'; c.fillRect(0, 0, W, H * 0.66); c.fillStyle = good ? '#c89060' : '#7a5040'; c.fillRect(0, H * 0.66, W, H * 0.34);
  c.fillStyle = good ? '#bfe0f0' : '#38486a'; c.fillRect(W * 0.46, H * 0.12, W * 0.34, H * 0.42);
  c.restore();
  c.strokeStyle = 'rgba(40,52,80,0.85)'; c.lineWidth = 2.5; c.lineJoin = 'round';
  for (const d of [0, 2]) { c.beginPath(); c.rect(W * 0.46 + d, H * 0.12 + d, W * 0.34, H * 0.42); c.moveTo(W * 0.63 + d, H * 0.12); c.lineTo(W * 0.63 + d, H * 0.54); c.stroke(); }
  c.beginPath(); c.moveTo(0, H * 0.66); c.lineTo(W, H * 0.66); c.moveTo(W * 0.4, H * 0.66); c.lineTo(W * 0.4, H); c.stroke();
  c.strokeStyle = 'rgba(80,110,170,0.35)'; c.lineWidth = 1; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(hash(i, 3) * W, 0); c.lineTo(hash(i, 4) * W, H); c.stroke(); }
  if (!good) { c.strokeStyle = 'rgba(200,220,255,0.7)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = W * (0.47 + 0.32 * hash(i, 7)), y = H * (0.13 + 0.38 * ((hash(i, 8) + t * 1.3) % 1)); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 14); c.stroke(); } }
  // the action
  if (mode === 'kick') {
    cowArt(c, W * 0.34, H * 0.36, H * 0.085, { pose: 'kick', k, mood: 'bad' });
    for (let i = 0; i < 5; i++) { const a = k > 0.6 ? (k - 0.6) * 2.5 : 0; c.save(); c.translate(W * (0.58 + 0.03 * i + 0.25 * a * (i % 2 ? 1 : 0.6)), H * (0.62 - i * 0.09 + 0.3 * a * a)); c.rotate(a * (i - 2) * 0.8); c.fillStyle = ['#e8c43a', '#3a8ad8', '#e8503a', '#4ab05a', '#f0a030'][i]; c.strokeStyle = '#2a3448'; c.lineWidth = 2; c.fillRect(-14, -14, 28, 28); c.strokeRect(-14, -14, 28, 28); c.restore(); }
  } else if (mode === 'push') {
    const fallK = clamp01((k - 0.45) / 0.55);
    astroArt(c, W * (0.68 + 0.06 * fallK), H * (0.36 + 0.5 * fallK * fallK), H * 0.092, { rot: -1.2 * fallK, scared: fallK > 0.05, arms: fallK > 0.05 ? 1 : 0.3 });
    cowArt(c, W * (0.34 + 0.08 * Math.min(1, k * 2.2)), H * 0.36, H * 0.112, { pose: 'push', k: Math.min(1, k * 2.2), mood: 'bad' });
  } else if (mode === 'shout') {
    cowArt(c, W * 0.42, H * 0.33, H * 0.105, { pose: 'shout', k, mood: 'bad' });
    c.save(); c.fillStyle = '#fff'; c.strokeStyle = '#2a3448'; c.lineWidth = 3; c.beginPath(); c.ellipse(W * 0.8, H * 0.18, W * 0.12, H * 0.1, 0, 0, 7); c.fill(); c.stroke(); c.font = `900 ${H * 0.09}px ${CH}`; c.fillStyle = '#d8202a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('#@!%', W * 0.8, H * 0.185); c.restore();
  } else if (mode === 'new') {
    cowArt(c, W * 0.36, H * 0.34, H * 0.085, { pose: 'wave', k: t, mood: 'good' });
    astroArt(c, W * 0.7, H * 0.42, H * 0.062, { arms: 0.9 });
    c.save(); c.fillStyle = '#ffd43b'; c.strokeStyle = '#2a3448'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; c.beginPath(); c.arc(W * (0.55 + 0.08 * Math.cos(a)), H * (0.2 + 0.05 * Math.sin(a)), 7, 0, 7); c.fill(); c.stroke(); } c.restore();
  }
  // the reel's slate and the burnt-in timecode
  c.fillStyle = 'rgba(0,0,0,0.72)'; c.fillRect(0, H * 0.9, W, H * 0.1); c.font = `700 ${H * 0.04}px ${MONO}`; c.fillStyle = '#f4f4f4'; c.textAlign = 'left'; c.textBaseline = 'middle';
  const f = Math.floor((o.tc ?? t) * 24), tc = `01:${String(12 + Math.floor(f / 1440) % 40).padStart(2, '0')}:${String(Math.floor(f / 24) % 60).padStart(2, '0')}:${String(f % 24).padStart(2, '0')}`;
  c.fillText(good ? 'TOY STORY · BOB. 1 · FEB. 94' : 'TOY STORY · BOB. 1 · 19/11/93', W * 0.03, H * 0.95); c.textAlign = 'right'; c.fillStyle = '#ffe070'; c.fillText(tc, W * 0.97, H * 0.95);
  if (o.paused) {
    // the paused U-matic: two trembling noise bars and «STOP» on screen
    for (const [y0, hh] of [[0.24 + 0.012 * Math.sin(t * 37), 0.05], [0.71 + 0.01 * Math.sin(t * 29 + 1), 0.035]]) for (let i = 0; i < 90; i++) { c.fillStyle = hash(i + Math.floor(t * 30) * 7, 5) > 0.5 ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.6)'; c.fillRect(hash(i, 6 + Math.floor(t * 30)) * W, H * (y0 + hh * hash(i, 9)), 6 + 40 * hash(i, 10), 2); }
    c.font = `700 ${H * 0.085}px ${MONO}`; c.fillStyle = '#5aff7a'; c.textAlign = 'right'; c.textBaseline = 'top'; c.fillText('■ STOP', W * 0.95, H * 0.05);
  }
  crtOver(c, W, H, t);
}
// the tube: scanlines, a bright centre and dark rounded corners
function crtOver(c, W, H, t) {
  c.fillStyle = 'rgba(0,0,0,0.13)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2);
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.85); g.addColorStop(0, 'rgba(255,255,255,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = `rgba(255,255,255,${0.025 + 0.02 * Math.sin(t * 47)})`; c.fillRect(0, ((t * 0.6) % 1) * H, W, H * 0.05);
}

// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); };
    const soft = (r, a) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    const say = (s, col = '#111', size = 36, bg = '#ffffff', flip = false) => { c.save(); if (flip) { c.translate(W, 0); c.scale(-1, 1); } c.fillStyle = bg; c.beginPath(); c.ellipse(64, 60, 60, 38, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(40, 92); c.lineTo(30, 118); c.lineTo(62, 98); c.fill(); c.restore(); c.font = `900 ${size}px ${CH}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 64, 62); };
    const word = (s, col, size, bcol) => { burst(9, 34, 60, bcol); c.font = `900 ${size}px ${CH}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeText(s, 64, 66); c.fillText(s, 64, 66); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'q') txt('?', '#ffffff');
    else if (kind === 'qy') txt('?', '#ffd43b');
    else if (kind === 'glow') soft(64, 0.95);
    else if (kind === 'spark') { c.fillStyle = '#fffbe0'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 9 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'dust') { for (let i = 0; i < 7; i++) { const x = 30 + hash(i, 4) * 68, y = 36 + hash(i, 5) * 56, r = 20 + hash(i, 6) * 18, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(226,214,190,0.55)'); g.addColorStop(1, 'rgba(226,214,190,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'mud') { c.fillStyle = '#5a3a1e'; c.lineWidth = 6; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(30 + hash(i, 4) * 68, 40 + hash(i, 5) * 50, 10 + 12 * hash(i, 6), 0, 7); c.fill(); c.stroke(); } }
    else if (kind === 'puf') { c.fillStyle = '#ffffff'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; c.moveTo(64 + Math.cos(a) * 30 + 24, 64 + Math.sin(a) * 30); c.arc(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30, 24, 0, 7); } c.fill(); c.stroke(); c.beginPath(); c.arc(64, 64, 34, 0, 7); c.fill(); }
    else if (kind === 'drop') { c.fillStyle = '#eaf8ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(100, 74, 64, 112); c.quadraticCurveTo(28, 74, 64, 14); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2a6a9a'; c.stroke(); }
    else if (kind === 'sweat') { c.fillStyle = '#bfe8ff'; c.beginPath(); c.moveTo(64, 10); c.quadraticCurveTo(104, 76, 64, 114); c.quadraticCurveTo(24, 76, 64, 10); c.fill(); c.lineWidth = 7; c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(54, 78, 8, 14, 0.3, 0, 7); c.fill(); }
    else if (kind === 'rain') { const g = c.createLinearGradient(64, 0, 64, H); g.addColorStop(0, 'rgba(210,225,255,0)'); g.addColorStop(1, 'rgba(210,225,255,0.9)'); c.fillStyle = g; c.fillRect(61, 0, 6, H); }
    else if (kind === 'note') txt('♪', '#ffd43b', 96);
    else if (kind === 'note2') txt('♫', '#8af0e8', 96);
    else if (kind === 'grawl') { c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 22; i++) { const a = (i / 22) * PI * 2, r = i % 2 ? 44 : 60; c.lineTo(64 + Math.cos(a) * r, 60 + Math.sin(a) * r * 0.72); } c.closePath(); c.fill(); c.stroke(); c.font = `900 34px ${CH}`; c.fillStyle = '#d8202a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('#@!%', 64, 62); }
    else if (kind === 'clac') word('¡CLAC!', '#111', 28, '#ffffff');
    else if (kind === 'clonk') word('¡CLONC!', '#111', 24, '#ffffff');
    else if (kind === 'paf') word('¡PAF!', '#111', 34, '#ffd43b');
    else if (kind === 'plaf') word('¡PLAF!', '#ffffff', 28, '#7a4a22');
    else if (kind === 'riip') word('¡RIIIP!', '#111', 24, '#ffffff');
    else if (kind === 'pap') word('¡PAP!', '#111', 32, '#ffffff');
    else if (kind === 'cruj') word('¡CRUNCH!', '#111', 20, '#ffd43b');
    else if (kind === 'cuac') word('¡CUAC!', '#111', 26, '#ffe04a');
    else if (kind === 'oh') word('¡OH!', '#111', 38, '#ffd43b');
    else if (kind === 'oooh') say('¡OOOH!', '#111', 30, '#fff4c0');
    else if (kind === 'no') say('¡NO, NO!', '#e8323a', 25);
    else if (kind === 'ja') say('¡JA!', '#111', 40, '#ffd43b');
    else if (kind === 'jaR') say('¡JA!', '#111', 40, '#ffd43b', true);
    else if (kind === 'hop') word('¡HOP!', '#111', 32, '#8af0e8');
    else if (kind === 'bien') word('¡SÍ!', '#111', 40, '#8af0e8');
    else if (kind === 'gulp') say('GLUP', '#111', 34, '#e8f4ff');
    else if (kind === 'tic') word('TIC', '#111', 34, '#ffffff');
    else if (kind === 'confA' || kind === 'confB' || kind === 'confC') { c.fillStyle = { confA: '#ffd43b', confB: '#e8323a', confC: '#3ab0e8' }[kind]; c.lineWidth = 6; c.beginPath(); c.roundRect(40, 22, 48, 84, 10); c.fill(); c.stroke(); }
    else if (kind === 'heart') { c.fillStyle = '#ff5a7a'; c.beginPath(); c.moveTo(64, 104); c.bezierCurveTo(10, 66, 30, 20, 64, 44); c.bezierCurveTo(98, 20, 118, 66, 64, 104); c.fill(); c.stroke(); }
    else if (kind === 'tap') { c.strokeStyle = '#ffffff'; c.lineWidth = 8; for (let i = 0; i < 3; i++) { const a = -0.9 + i * 0.9; c.beginPath(); c.moveTo(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30); c.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); c.stroke(); } }
    else if (kind === 'steam') { for (let i = 0; i < 5; i++) { const x = 44 + hash(i, 4) * 40, y = 30 + i * 16, r = 14 + i * 3, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'flash') { soft(64, 1); c.fillStyle = '#ffffff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 8 : 62; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'zz') { c.strokeStyle = '#ffffff'; c.lineWidth = 7; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(20 + i * 30, 30); c.lineTo(36 + i * 30, 64); c.lineTo(24 + i * 30, 64); c.lineTo(40 + i * 30, 98); c.stroke(); } }
  });
}

// ---------------------------------------------------------------- the toon: Character + an iris (p.iris: big button eyes), a
// goatee (p.goatee), a gap in the teeth (p.gap), the cowboy's curled moustache tips (p.mustache on a toy); per frame:
// this.wink (the viewer's right eye shut), this.sweat (0..1 a drop on the brow)
class Toon extends Character {
  drawFace(args) {
    if ((this.life ?? Character.life) && !this._painting) return super.drawFace(args);
    const ctx = this.faceCtx, p = this.p;
    let arc0 = null;
    if (p.iris) { arc0 = ctx.arc; ctx.arc = function (x, y, r, a0, a1, ccw) { if ((r === 17 || r === 11) && a0 === 0) { const fs = this.fillStyle; this.fillStyle = p.iris; arc0.call(this, x, y, r * (p.clay || p === PAL.cow ? 2.3 : 1.75), 0, PI * 2); this.fill(); this.fillStyle = '#0b0b0b'; this.beginPath(); this.fillStyle = fs; } return arc0.call(this, x, y, r, a0, a1, ccw); }; }
    try { super.drawFace(args); } finally { if (arc0) ctx.arc = arc0; }
    const cx = 320, ey = 176, dx = 92, my = 326, wk = this.wink || 0;
    this._xDrawn = this.xKey();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b0b0b';
    if (p.mustache && (p === PAL.cow || p.clay)) { ctx.fillStyle = p.mustache; ctx.lineWidth = 7;
      // handlebar tips curled up
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 96, my - 10); ctx.quadraticCurveTo(cx + s * 150, my - 4, cx + s * 148, my - 50); ctx.quadraticCurveTo(cx + s * 146, my - 74, cx + s * 126, my - 66); ctx.quadraticCurveTo(cx + s * 136, my - 50, cx + s * 128, my - 34); ctx.quadraticCurveTo(cx + s * 118, my - 16, cx + s * 92, my - 22); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
    if (wk >= 0.3) { const x = cx + dx; ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(x, ey + 4, 76, 80, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(x - 52, ey - 4); ctx.quadraticCurveTo(x, ey + 36, x + 52, ey - 4); ctx.stroke(); }
    if (p.goatee) { const y0 = my + 50; ctx.fillStyle = p.goatee; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(cx - 40, y0); ctx.quadraticCurveTo(cx, y0 - 12, cx + 40, y0); ctx.quadraticCurveTo(cx + 34, y0 + 46, cx + 4, y0 + 92); ctx.lineTo(cx - 4, y0 + 92); ctx.quadraticCurveTo(cx - 34, y0 + 46, cx - 40, y0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if (p.gap && ((args.mouth || 0) > 0.12 || args.expr === 'happy' || args.expr2 === 'happy')) { ctx.fillStyle = '#2a0a0c'; ctx.fillRect(cx - 4, my - 22, 13, 17); }
    const sw = this.sweat || 0;
    if (sw > 0.05) { ctx.save(); ctx.globalAlpha = Math.min(1, sw * 1.5); ctx.fillStyle = '#bfe8ff'; ctx.lineWidth = 6; const x = cx + 196, y = 60 + 70 * ((sw * 1.7) % 1);
      ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.quadraticCurveTo(x + 24, y + 6, x, y + 22); ctx.quadraticCurveTo(x - 24, y + 6, x, y - 30); ctx.fill(); ctx.stroke(); ctx.restore(); }
    this.faceTex.needsUpdate = true;
  }
  xKey() { return `${(this.wink || 0) >= 0.3 ? 1 : 0}|${q20(this.sweat || 0)}|${this.p.glasses ? 1 : 0}`; }
}
// this frame's face extras (the face repaints only when they change)
const fx = (ch, o = {}) => { ch.wink = o.wink || 0; ch.sweat = o.sweat || 0; if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } };

// ================================================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { room: V(0, 0, 0), office: V(1000, 0, 0), story: V(-1000, 0, 0), studio: V(0, 0, 1000), mall: V(1000, 0, 1000), board: V(-1000, 0, 1000) };
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, place, cast, holdIn, holdBoth, handsToFace, crossArms, chin, scratchHead, handOf, fwd, rightOf, seatY } = P;
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // ---------------------------------------------------------------- effects: sprites, dynamic canvases, props
  const TEX = Object.fromEntries(['star', 'excl', 'q', 'qy', 'glow', 'spark', 'dust', 'mud', 'puf', 'drop', 'sweat', 'rain', 'note', 'note2', 'grawl', 'clac', 'paf', 'plaf', 'cuac', 'oh', 'oooh', 'no', 'ja', 'jaR', 'hop', 'bien', 'gulp', 'tic', 'confA', 'confB', 'confC', 'heart', 'tap', 'steam', 'flash', 'zz', 'riip', 'pap', 'cruj', 'clonk'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 460 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || o.map || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? !o.top; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.sx) s.scale.x = size * o.sx; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const sparkle = (t, P0, t0, o = {}) => { const a = t - t0; if (a < 0 || a > (o.dur ?? 0.6)) return; const n = o.n ?? 8, R = o.r ?? 0.5, k = 1 - a / (o.dur ?? 0.6);
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 7); spr(i % 2 ? 'spark' : 'star', P0.clone().add(V(Math.cos(ang) * R * (0.4 + a * 2), Math.sin(ang) * R * (0.4 + a * 2) * 0.8, 0.05)), (o.s ?? 0.16) * k * (0.7 + 0.5 * hash(i, 8)), { rot: ang + a * 4, add: !!o.add, top: !!o.top }); } };
  const puff = (t, P0, t0, o = {}) => { const a = t - t0, d = o.dur ?? 0.9; if (a < 0 || a > d) return; const n = o.n ?? 10;
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 3), r = (o.r ?? 0.6) * (0.3 + 1.2 * smooth(a / d)); spr(o.kind || 'dust', P0.clone().add(V(Math.cos(ang) * r, (o.up ?? 0.3) * a + 0.15 * Math.sin(i), Math.sin(ang) * r * (o.flat ?? 1))), (o.s ?? 0.9) * (0.6 + 0.8 * a / d), { op: (o.op ?? 0.7) * (1 - a / d), rot: i + a }); } };
  const steam = (t, P0, o = {}) => { for (let i = 0; i < (o.n ?? 4); i++) { const a = ((t * 0.5) + i / (o.n ?? 4)) % 1; spr('steam', P0.clone().add(V(0.03 * Math.sin(i * 2 + t * 2), a * (o.h ?? 0.35), 0)), (o.s ?? 0.16) * (0.6 + a), { op: 0.55 * Math.sin(PI * a), rot: i + a }); } };
  const motes = (t, C, o = {}) => { for (let i = 0; i < (o.n ?? 18); i++) { const ph = (t * (o.v ?? 0.05) + hash(i, 1)) % 1; spr('glow', C.clone().add(V((hash(i, 2) - 0.5) * (o.sx ?? 1.5) + 0.05 * Math.sin(t * 0.7 + i), (ph - 0.5) * (o.sy ?? 2), (hash(i, 3) - 0.5) * (o.sz ?? 1.5))), (o.s ?? 0.03) * (0.6 + hash(i, 4)), { add: true, op: (o.op ?? 0.5) * Math.sin(PI * ph), col: o.col || '#fff4d8' }); } };
  const rainAt = (t, C, o = {}) => { for (let i = 0; i < (o.n ?? 30); i++) { const ph = (t * (o.v ?? 1.6) + hash(i, 11)) % 1; spr('rain', C.clone().add(V((hash(i, 12) - 0.5) * (o.sx ?? 3), (0.5 - ph) * (o.sy ?? 3), (hash(i, 13) - 0.5) * (o.sz ?? 0.2))), o.s ?? 0.16, { op: o.op ?? 0.55, sx: 0.12 }); } };
  const confetti = (t, C, t0, o = {}) => { const a = t - t0; if (a < 0 || a > (o.dur ?? 2.2)) return; for (let i = 0; i < (o.n ?? 30); i++) { const v = V((hash(i, 31) - 0.5) * (o.sx ?? 3), 2 + 2.5 * hash(i, 32), (hash(i, 33) - 0.5) * (o.sz ?? 2)).multiplyScalar(o.s ?? 1);
    const p = C.clone().add(V(v.x * a, v.y * a - 4.5 * a * a * (o.s ?? 1), v.z * a)); spr(['confA', 'confB', 'confC'][i % 3], p, (o.size ?? 0.1) * (0.7 + 0.5 * hash(i, 34)), { rot: a * 7 + i }); } };

  // ---- gesture helpers
  const sideOf = (c, side) => c.arms.find((a) => a.side === side);
  const blendReach = (c, side, T, k, o = {}) => { if (k <= 0) return; const a = sideOf(c, side), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
    reach(c, side, T, o); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };
  const pointAt = (c, side, T, k = 1, o = {}) => { if (k <= 0) return; c.root.updateMatrixWorld(true); const a = sideOf(c, side), S0 = a.sh.getWorldPosition(V()), d = T.clone().sub(S0).normalize();
    blendReach(c, side, S0.addScaledVector(d, (o.ext ?? 0.6) * c.root.scale.x), k, { pole: o.pole || [side * 0.5, -1, 0] }); a.finger.visible = k > 0.4; };
  const inHand = (c, side, p, o = {}) => { c.root.updateMatrixWorld(true); const a = sideOf(c, side); p.visible = true; a.grip.getWorldPosition(p.position); a.grip.getWorldQuaternion(p.quaternion);
    if (o.rot) p.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.rot))); if (o.off) p.position.add(V(...o.off).applyQuaternion(p.quaternion)); p.scale.setScalar((o.s ?? 1) * (p.userData.s0 || 1)); return p; };
  // both hands rubbing in front of the belly (the villain's «frotarse las manos»): u = time
  const rubHands = (c, t, k = 1) => { if (k <= 0) return; const r = rightOf(c.root), w = 0.05 * Math.sin(t * 16), C = front(c, 0.38, 0, -0.66);
    blendReach(c, -1, C.clone().addScaledVector(r, 0.06 + w).add(V(0, 0.03 * Math.cos(t * 16), 0)), k, { pole: [-0.8, -1, -0.2] }); blendReach(c, 1, C.clone().addScaledVector(r, -0.06 + w).add(V(0, -0.03 * Math.cos(t * 16), 0)), k, { pole: [0.8, -1, -0.2] }); };
  // thumbs in the belt (the strut)
  const thumbsBelt = (c, k = 1) => { if (k <= 0) return; for (const s of [-1, 1]) blendReach(c, s, front(c, 0.22, (s < 0 ? 1 : -1) * 0.2, -0.98), k, { pole: [s * 1, -0.3, -0.1] }); };
  const handsOnHead = (c, k = 1) => { if (k <= 0) return; for (const s of [-1, 1]) blendReach(c, s, front(c, 0.05, (s < 0 ? 1 : -1) * 0.32, 0.16), k, { toFace: true, pole: [s, 0.3, 0] }); };
  // ---------------------------------------------------------------- set helpers
  const ad = (g, m) => { g.add(m); return m; };
  const textPlane = (g, draw, w, h, x, y, z, ry = 0, res = 256, basic = false) => { const t2 = tex(Math.round(res * w / Math.max(w, h)) * 2, Math.round(res * h / Math.max(w, h)) * 2, draw); const m = plane(w, h, basic ? new THREE.MeshBasicMaterial({ map: t2, toneMapped: false }) : toonMat('#ffffff', { map: t2 }), x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const glowSpr = (g, col, s, x, y, z, op = 0.8) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op })); sp.position.set(x, y, z); sp.scale.setScalar(s); g.add(sp); return sp; };
  const emis = (col, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), toneMapped: false });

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
  const mk = (p, seed, scale = 1) => { const c = new Toon({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  // the front of the torso capsule (radius 0.27, straight part y 0.26..0.46), as in Character._outfit
  const RZ = (y) => { const d = y > 0.46 ? y - 0.46 : y < 0.26 ? 0.26 - y : 0; return Math.sqrt(Math.max(0, 0.0729 - d * d)); };
  const FZ = (x, y, sx = 1, sy = 1, sz = 0.82) => { const yy = 0.36 + (y - 0.36) / sy, r = RZ(yy), xx = x / sx; return sz * Math.sqrt(Math.max(0, r * r - xx * xx)); };
  const lathe = (y0, y1, off, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const y = lerp(y0, y1, i / n); return new THREE.Vector2(RZ(y) + off, y); });
  const headSpace = (c) => { const g = new THREE.Group(); g.scale.copy(c.headMesh.scale); c.head.add(g); return g; };
  const onSphere = (r, th, ph) => V(r * Math.sin(th) * Math.sin(ph), r * Math.cos(th), r * Math.sin(th) * Math.cos(ph));
  const M = (x) => (typeof x === 'string' ? toonMat(x) : x);
  const limbs = (c, o) => { if (o.body) c.bodyMesh.scale.set(o.body[0], o.body[1], o.body[2]);
    for (const a of c.arms) { if (o.upper) { const up = outline(mesh(new THREE.CapsuleGeometry(o.upR ?? 0.075, 0.15, 4, 12), M(o.upper)), 0.009); up.position.y = -0.15; a.sh.add(up); }
      if (o.fore) { const fo = outline(mesh(new THREE.CapsuleGeometry(o.foR ?? 0.065, 0.13, 4, 12), M(o.fore)), 0.009); fo.position.y = -0.12; a.el.add(fo); }
      if (o.cuff) { const cf = outline(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 14), M(o.cuff)), 0.005); cf.position.y = -0.23; a.el.add(cf); } }
    if (o.legs) for (const L of c.legs) { const th = outline(mesh(new THREE.CylinderGeometry(o.legR ?? 0.1, (o.legR ?? 0.1) * 0.9, 0.29, 16), M(o.legs)), 0.008); th.position.y = -0.14; L.pivot.add(th);
      const sh = outline(mesh(new THREE.CylinderGeometry((o.legR ?? 0.1) * 0.88, (o.legR ?? 0.1) * 0.92, 0.22, 16), M(o.legs)), 0.008); sh.position.y = -0.11; L.knee.add(sh); } };
  const curls = (c, cols, o = {}) => { const g = o.g || headSpace(c), mats = cols.map((x) => toonMat(x)), R = 0.42; const cap = outline(mesh(new THREE.SphereGeometry(R * 1.04, 36, 16, 0, PI * 2, 0, o.cap ?? 1.05), mats[0]), 0.012); cap.position.set(0, 0.02, -0.03); g.add(cap);
    let i = 0; for (let th = 0.3; th < (o.thMax ?? 2.0); th += 0.17) { const n = Math.max(1, Math.round(15 * Math.sin(th))); for (let k = 0; k < n; k++) { const ph = (k / n) * PI * 2 + th * 1.3, a = Math.abs(Math.atan2(Math.sin(ph), Math.cos(ph)));
      const lim = a < 0.9 ? (o.front ?? 1.0) : a < 1.4 ? (o.side ?? 1.45) : (o.back ?? 2.0); if (th > lim) continue; if (hash(i, 3) < 0.35 && th < lim - 0.3) { i++; continue; }
      const r = (o.r ?? 0.07) * (0.85 + 0.3 * hash(i, 5)), m = outline(mesh(new THREE.SphereGeometry(r, 12, 9), mats[hash(i, 9) < (o.mix ?? 0.4) ? 1 : 0]), 0.007); m.position.copy(onSphere(R * 1.0, th, ph)); g.add(m); i++; } }
    return g; };
  // thinner outlines for the small figures (the outline width is in world units, not scaled with the mesh)
  const thinLines = (c, k) => c.root.traverse((o) => { if (o.userData.outline && o.material.uniforms) o.material = outlineMatK(o.material.uniforms.thickness.value * k); });
  const OLK = new Map();
  const outlineMatK = (th) => { const key = th.toFixed(5); if (!OLK.has(key)) { const tmp = outline(new THREE.Mesh(new THREE.BufferGeometry()), th); OLK.set(key, tmp.children[0].material); } return OLK.get(key); };

  // ---- the cowboy: the jointed wooden toy (o.K = colours: COW or CLAY). Returns { hat, pick, badge, mode(k) }:
  // mode 1 = 1993 (the hat pulled down, the toothpick), 0 = 1994 (the hat pushed back)
  function dressCowboy(c, K) {
    const R = {};
    c.bodyMesh.scale.set(0.98, 1, 0.82);
    for (const a of c.arms) {
      const up = outline(mesh(new THREE.CapsuleGeometry(0.066, 0.12, 4, 12), M(K.shirt)), 0.009); up.position.y = -0.125; a.sh.add(up);
      a.sh.add(ball(0.078, K.shirt, 0, 0, 0, 0.008, 16));
      a.el.add(ball(0.06, K.wood, 0, 0, 0, 0.006, 14));
      const fo = outline(mesh(new THREE.CapsuleGeometry(0.058, 0.08, 4, 12), M(K.shirt)), 0.009); fo.position.y = -0.15; a.el.add(fo);
      a.el.add(cylM(0.064, 0.068, 0.034, K.pipe, 0, -0.226, 0, 0.004, 14));
    }
    for (const L of c.legs) {
      const s = L.pivot.position.x < 0 ? -1 : 1;
      L.pivot.add(cylM(0.104, 0.094, 0.24, K.pants, 0, -0.13, 0, 0.008, 16));
      L.knee.add(ball(0.076, K.wood, 0, 0, 0, 0.006, 14));
      L.knee.add(cylM(0.086, 0.084, 0.1, K.pants, 0, -0.1, 0, 0.008, 16));
      const a0 = s * 0.75;
      for (const [grp, y, h, r] of [[L.pivot, -0.13, 0.26, 0.116], [L.knee, -0.1, 0.13, 0.1]]) {
        const ch = outline(mesh(new THREE.CylinderGeometry(r, r * 0.96, h, 18, 1, true, a0 - 1.2, 2.4), toonMat(K.chaps, { side: THREE.DoubleSide })), 0.006); ch.position.y = y; grp.add(ch);
        const an = a0 + s * 1.15; for (let i = 0; i < 4; i++) grp.add(box(0.012, 0.04, 0.05, K.chaps, Math.sin(an) * (r + 0.02), y + h * (0.38 - i * 0.25), Math.cos(an) * (r + 0.02), 0));
        for (let i = 0; i < 2; i++) { const st = ball(0.014, K.stud, Math.sin(a0) * (r + 0.004), y + h * (0.25 - i * 0.5), Math.cos(a0) * (r + 0.004), 0, 8); grp.add(st); }
      }
      for (const ch of L.boot.children) if (!ch.userData.outline) ch.visible = false;
      L.knee.add(cylM(0.088, 0.082, 0.11, K.boot, 0, -0.2, 0.005, 0.008, 16));
      L.knee.add(box(0.1, 0.05, 0.07, K.boot, 0, -0.33, -0.06, 0.006));
      const sp = new THREE.Group(); sp.position.set(0, -0.3, -0.12); L.knee.add(sp);
      sp.add(box(0.012, 0.012, 0.07, K.spur, 0, 0, 0.0, 0)); const wh = cylM(0.034, 0.034, 0.012, K.spur, 0, 0, -0.045, 0.003, 8); wh.rotation.z = PI / 2; sp.add(wh); R.spurs = (R.spurs || []).concat([wh]);
    }
    // the western shirt: white piping on the yoke, pearl snaps; the green neckerchief; the round brass badge; the belt
    const sx = 0.98;
    const pts = [[-0.25, 0.555], [-0.19, 0.5], [-0.12, 0.46], [-0.05, 0.51], [0, 0.53], [0.05, 0.51], [0.12, 0.46], [0.19, 0.5], [0.25, 0.555]].map(([x, y]) => V(x, y, FZ(x, y, sx) + 0.007));
    c.torso.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.0095, 6), toonMat(K.pipe), { cast: false }));
    for (const y of [0.42, 0.33, 0.24]) c.torso.add(ball(0.016, K.pipe, 0, y, FZ(0, y, sx) + 0.008, 0.002, 8));
    const nk = outline(mesh(new THREE.TorusGeometry(0.15, 0.034, 8, 24), toonMat(K.scarf)), 0.006); nk.rotation.x = PI / 2 - 0.3; nk.position.set(0, 0.6, 0.02); c.torso.add(nk);
    c.torso.add(ball(0.045, K.scarf, 0, 0.56, FZ(0, 0.56, sx) + 0.03, 0.005, 12));
    { const tri = outline(mesh(new THREE.ConeGeometry(0.1, 0.17, 3), toonMat(K.scarf)), 0.005); tri.rotation.set(PI, 0, 0); tri.scale.set(1, 1, 0.35); tri.position.set(0, 0.47, FZ(0, 0.47, sx) + 0.022); c.torso.add(tri); R.scarf = tri; }
    { const bd = cylM(0.058, 0.058, 0.016, K.badge, 0.135, 0.44, FZ(0.135, 0.44, sx) + 0.006, 0.003, 24); bd.rotation.x = PI / 2; c.torso.add(bd); R.badge = bd;
      const rg = mesh(new THREE.TorusGeometry(0.04, 0.006, 6, 20), toonMat(K === COW ? '#a8781e' : K.badge), { cast: false }); rg.position.set(0, 0.009, 0); rg.rotation.x = PI / 2; bd.add(rg); bd.add(ball(0.012, K === COW ? '#a8781e' : K.badge, 0, 0.01, 0, 0, 8)); }
    { const bl = mesh(new THREE.TorusGeometry(0.262, 0.03, 10, 40), toonMat(K.belt)); bl.rotation.x = PI / 2; bl.scale.set(0.98, 0.82, 1); bl.position.y = 0.19; c.torso.add(bl);
      const bk = outline(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.018, 20), toonMat(K.buckle)), 0.004); bk.rotation.x = PI / 2; bk.scale.set(1.35, 1, 1); bk.position.set(0, 0.19, FZ(0, 0.19, sx) + 0.03); c.torso.add(bk); }
    // the hat: grey felt, a flat crown with a soft top, a red band, a wide brim curled up at the sides
    const g = headSpace(c), hat = new THREE.Group(); g.add(hat); R.hat = hat;
    { const crown = cylM(0.3, 0.335, 0.27, K.hat, 0, 0.47, 0, 0.012, 32); crown.scale.z = 0.9; hat.add(crown);
      const top = mesh(new THREE.SphereGeometry(0.3, 24, 8, 0, PI * 2, 0, PI / 2), toonMat(K.hat2)); top.scale.set(1, 0.16, 0.9); top.position.y = 0.6; hat.add(top);
      const band = cylM(0.338, 0.342, 0.075, K.band, 0, 0.375, 0, 0.004, 32); band.scale.z = 0.9; hat.add(band);
      const prof = []; for (const r of [0.28, 0.42, 0.56, 0.66, 0.73, 0.77]) prof.push(new THREE.Vector2(r, 0.013)); prof.push(new THREE.Vector2(0.785, 0)); for (const r of [0.77, 0.73, 0.66, 0.56, 0.42, 0.28]) prof.push(new THREE.Vector2(r, -0.013));
      const bg = new THREE.LatheGeometry(prof, 56); const pp = bg.attributes.position;
      for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i); pp.setY(i, pp.getY(i) + 0.19 * Math.pow(Math.abs(x) / 0.78, 2.4) - 0.035 * Math.pow(Math.abs(z) / 0.78, 2)); }
      bg.computeVertexNormals(); const brim = outline(mesh(bg, toonMat(K.hat, { side: THREE.DoubleSide })), 0.01); brim.position.y = 0.33; brim.scale.z = 0.9; hat.add(brim); }
    // the toothpick (1993) at the left corner of the mouth
    { const pk = new THREE.Group(); pk.position.set(0.06, -0.245, 0.33); g.add(pk); R.pick = pk; const st = cylM(0.009, 0.006, 0.24, '#dcb878', 0, 0.12, 0, 0.003, 6); pk.add(st); pk.rotation.set(0.35, 0, -1.2); }
    R.mode = (k) => { hat.rotation.set(lerp(-0.34, 0.2, k), 0, lerp(-0.05, 0.03, k)); hat.position.set(0, lerp(0.05, -0.07, k), lerp(-0.06, 0.035, k)); R.pick.visible = k > 0.5; };
    R.mode(1);
    return R;
  }
  const cow = mk(PAL.cow, 7, 1.0), CW = dressCowboy(cow, COW);
  const clay = mk(PAL.clay, 7, 0.17), CL = dressCowboy(clay, CLAY); thinLines(clay, 0.22);
  const dollC = mk(PAL.cow, 33, 0.16), DC = dressCowboy(dollC, COW); thinLines(dollC, 0.22);

  // ---- the astronaut: chubby tin toy, orange and teal, a fishbowl helmet, an aerial with a red bulb, a rocket backpack with
  // two fins, one round chest light, magnetic boots
  const astro = mk(PAL.astro, 9, 0.96), AS = {};
  { const c = astro, TE = '#1f8f8c', OR = '#ec7a28', sx = 1.22, sz = 1.0;
    c.bodyMesh.scale.set(sx, 1.0, sz);
    for (const a of c.arms) { const up = outline(mesh(new THREE.CapsuleGeometry(0.085, 0.12, 4, 12), toonMat(TE)), 0.009); up.position.y = -0.13; a.sh.add(up); a.sh.add(ball(0.1, OR, 0, 0.01, 0, 0.008, 16));
      const fo = outline(mesh(new THREE.CapsuleGeometry(0.075, 0.08, 4, 12), toonMat(OR)), 0.009); fo.position.y = -0.14; a.el.add(fo); a.el.add(cylM(0.08, 0.085, 0.05, TE, 0, -0.23, 0, 0.004, 14)); }
    for (const L of c.legs) { L.pivot.add(cylM(0.12, 0.11, 0.26, OR, 0, -0.13, 0, 0.008, 16)); L.knee.add(ball(0.09, TE, 0, 0, 0, 0.006, 12)); L.knee.add(cylM(0.1, 0.1, 0.14, OR, 0, -0.1, 0, 0.008, 16));
      L.knee.add(cylM(0.105, 0.1, 0.08, TE, 0, -0.21, 0.01, 0.006, 16)); const disc = cylM(0.12, 0.12, 0.03, '#c8ccd4', 0, -0.345, 0.05, 0.004, 20); L.knee.add(disc); }
    const pan = rbox(0.34, 0.24, 0.05, 0.03, TE, 0, 0.38, FZ(0, 0.38, sx, 1, sz) - 0.005, 0.006); c.torso.add(pan);
    AS.lightM = emis('#fff4a0', 1.6); const li = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 20), AS.lightM, { cast: false }); li.rotation.x = PI / 2; li.position.set(0, 0.39, FZ(0, 0.38, sx, 1, sz) + 0.03); c.torso.add(li); AS.light = li;
    adx(c.torso, cylM(0.07, 0.07, 0.02, '#c8ccd4', 0, 0.39, FZ(0, 0.38, sx, 1, sz) + 0.018, 0.004, 20)).rotation.x = PI / 2;
    const col = outline(mesh(new THREE.TorusGeometry(0.2, 0.05, 10, 28), toonMat(TE)), 0.007); col.rotation.x = PI / 2; col.position.set(0, 0.63, 0); c.torso.add(col);
    { const bl = mesh(new THREE.TorusGeometry(0.27, 0.03, 10, 40), toonMat(TE)); bl.rotation.x = PI / 2; bl.scale.set(sx, sz, 1); bl.position.y = 0.17; c.torso.add(bl); }
    // the rocket backpack: a teal tank, two orange fins pointing down and back, two nozzles
    const bp = new THREE.Group(); bp.position.set(0, 0.36, -0.3); c.torso.add(bp); AS.pack = bp;
    bp.add(rbox(0.4, 0.42, 0.18, 0.07, TE, 0, 0, -0.02, 0.008));
    for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0.12); sh.lineTo(0.2, -0.22); sh.lineTo(0.02, -0.16); sh.closePath();
      const fin = outline(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), toonMat(OR)), 0.005); fin.position.set(s * 0.2, -0.05, -0.04); fin.rotation.y = s > 0 ? 0 : PI; fin.rotation.x = 0.0; bp.add(fin);
      const nz = cylM(0.045, 0.07, 0.1, '#c8ccd4', s * 0.1, -0.26, -0.03, 0.004, 14); bp.add(nz); }
    // helmet: a fishbowl of glass (a fresnel edge, no hull outline), a collar ring, the aerial with the red bulb
    const g = headSpace(c);
    curls(c, ['#16110e', '#2a1e16'], { g, front: 0.95, side: 1.5, back: 2.0, r: 0.075, mix: 0.3 });
    const glass = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float a = 0.05 + 0.5 * pow(f, 3.0); vec3 c = mix(vec3(0.78, 0.92, 1.0), vec3(1.0), f); if (f > 0.955) { c = vec3(0.04); a = 0.95; } gl_FragColor = vec4(c, a); }` });
    const helm = mesh(new THREE.SphereGeometry(0.64, 40, 28), glass, { cast: false, receive: false }); helm.position.set(0, 0.03, 0.02); helm.renderOrder = 6; g.add(helm); AS.helm = helm;
    const hl = mesh(new THREE.SphereGeometry(0.642, 16, 8, PI * 0.62, 0.3, 0.55, 0.42), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false }), { cast: false }); hl.position.copy(helm.position); hl.renderOrder = 7; g.add(hl);
    const ring = outline(mesh(new THREE.TorusGeometry(0.46, 0.06, 10, 36), toonMat(OR)), 0.008); ring.rotation.x = PI / 2; ring.position.set(0, -0.46, 0.0); g.add(ring);
    g.add(tube(V(0.18, 0.6, -0.05), V(0.26, 0.92, -0.08), 0.012, '#c8ccd4', 0.003));
    AS.bulbM = emis('#ff3a2a', 1.4); const bulb = mesh(new THREE.SphereGeometry(0.05, 12, 10), AS.bulbM, { cast: false }); bulb.position.set(0.265, 0.95, -0.08); g.add(bulb); AS.bulb = bulb;
  }
  // ---- the rag doll: orange wool hair with two plaits, a blue cotton dress with a white collar, button eyes
  const rag = mk(PAL.doll, 11, 0.72);
  { const g = curls(rag, ['#e8782a', '#f4a04a'], { front: 0.9, side: 1.45, back: 2.0, r: 0.08, mix: 0.45 });
    for (const s of [-1, 1]) { const pl = outline(mesh(new THREE.CapsuleGeometry(0.06, 0.24, 4, 10), toonMat('#e8782a')), 0.008); pl.position.set(s * 0.42, -0.2, -0.05); pl.rotation.z = s * 0.25; g.add(pl); g.add(ball(0.05, '#3ab0b8', s * 0.47, -0.36, -0.05, 0.005, 10)); }
    limbs(rag, { upper: '#4a7cc8', fore: '#f6dcc4', legs: toonMat('#ffffff', { map: rtex(32, 32, stripeDraw('#f4f0e8', '#c8322a', 4, false), 1, 3) }), legR: 0.075 });
    for (const s of [-1, 1]) { const cl = outline(mesh(new RoundedBoxGeometry(0.12, 0.06, 0.02, 2, 0.01), toonMat('#f8f4ec')), 0.005); cl.position.set(s * 0.07, 0.62, RZ(0.62) * 0.82 + 0.03); cl.rotation.set(-0.6, 0, s * 0.5); rag.torso.add(cl); }
    rag.torso.add(ball(0.05, '#e8c43a', 0.12, 0.3, RZ(0.3) * 0.82 + 0.01, 0.004, 8)); }

  // ---- the people (Disney, Pixar, the recording, the premiere)
  const schn = mk(PAL.schn, 21, 1.1), ex1 = mk(PAL.ex1, 23, 1.0), ex2 = mk(PAL.ex2, 25, 0.94), ex3 = mk(PAL.ex3, 27, 1.04), ex4 = mk(PAL.ex4, 29, 0.98);
  const pr1 = mk(PAL.pr1, 31, 1.0), pr2 = mk(PAL.pr2, 35, 0.92);
  const dir = mk(PAL.dir, 41, 1.06), w1 = mk(PAL.w1, 43, 0.92), w2 = mk(PAL.w2, 45, 0.98), w3 = mk(PAL.w3, 47, 1.04);
  const voice = mk(PAL.voice, 51, 1.06), tech = mk(PAL.tech, 53, 0.98);
  const m1 = mk(PAL.m1, 61, 1.02), m2 = mk(PAL.m2, 63, 0.94), m3 = mk(PAL.m3, 65, 0.98), k1 = mk(PAL.k1, 67, 0.62), k2 = mk(PAL.k2, 69, 0.58), k3 = mk(PAL.k3, 71, 0.6);
  cast({ vaquero: cow, maqueta: clay, munecoNino: dollC, astronauta: astro, muneca: rag, schneider: schn, ejecutivo1: ex1, ejecutiva2: ex2, ejecutivo3: ex3, ejecutivo4: ex4, productor1: pr1, productora2: pr2,
    director: dir, guionista1: w1, guionista2: w2, guionista3: w3, voz: voice, tecnico: tech, padre: m1, madre: m2, publico3: m3, nino1: k1, nina2: k2, nino3: k3 });
  const ALL = [cow, clay, dollC, astro, rag, schn, ex1, ex2, ex3, ex4, pr1, pr2, dir, w1, w2, w3, voice, tech, m1, m2, m3, k1, k2, k3];
  // Schneider: grey hair slicked back, the double-breasted navy jacket (two rows of buttons), a red pocket square, white cuffs
  // with gold cufflinks (the hand that presses STOP)
  const SC = {};
  { const g = headSpace(schn), hairM = toonMat('#ffffff', { map: rtex(128, 64, (c, W, H) => { c.fillStyle = '#a4a8ae'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(60,64,72,0.3)'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = (i + 0.5) / 14 * W; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 5, H * 0.3, x - 5, H * 0.7, x + 2, H); c.stroke(); } }, 3, 1) });
    const cap = outline(mesh(new THREE.SphereGeometry(0.44, 40, 18, 0, PI * 2, 0, 1.3), hairM), 0.012); cap.rotation.x = -0.35; cap.position.set(0, 0.01, -0.03); g.add(cap);
    limbs(schn, { body: [1.06, 1, 0.86], upper: '#1f2a48', upR: 0.08, fore: '#1f2a48', foR: 0.07, legs: '#1f2a48', legR: 0.1 });
    for (const a of schn.arms) { a.el.add(cylM(0.06, 0.06, 0.05, '#f4f2ec', 0, -0.245, 0, 0.004, 14)); a.el.add(ball(0.018, '#e8c050', 0.0, -0.245, 0.06, 0.002, 8)); }
    for (const s of [-1, 1]) for (const y of [0.36, 0.24]) schn.torso.add(ball(0.018, '#c8b070', s * 0.08, y, FZ(s * 0.08, y, 1.06, 1, 0.86) + 0.006, 0.002, 8));
    schn.torso.add(box(0.07, 0.05, 0.02, '#d8202a', 0.16, 0.48, FZ(0.16, 0.48, 1.06, 1, 0.86) + 0.01, 0.003));
    // «dos semanas»: a second finger beside the index (a V), the thumb tucked away while he shows it
    { const a = schn.arms.find((x) => x.side === -1);
      const hand = a.el.children.find((m) => m.isMesh && Math.abs(m.position.y + 0.3) < 1e-6); SC.thumb = hand && hand.children.find((m) => m.geometry && m.geometry.parameters && m.geometry.parameters.radius === 0.032); } }
  // the other executives: a brown suit with a wide gold tie (rolled sleeves), the woman with glasses and shoulder pads, the bald one
  // with a moustache and braces, a green suit; yellow pads and mugs as props
  { limbs(ex1, { upper: '#6a4a34', fore: '#f0ece0', legs: '#54382a' }); limbs(ex2, { body: [1.1, 1, 0.86], upper: '#7a2a3a', fore: '#7a2a3a' }); limbs(ex3, { upper: '#4a4e56', fore: '#4a4e56', legs: '#2a2a30' }); limbs(ex4, { upper: '#3a4a3a', fore: '#3a4a3a', legs: '#2e3a2e' });
    for (const s of [-1, 1]) ex3.torso.add(box(0.035, 0.5, 0.02, '#8a2a2a', s * 0.1, 0.36, FZ(s * 0.1, 0.36) + 0.008, 0.002));
    for (const s of [-1, 1]) { const pad = rbox(0.16, 0.06, 0.2, 0.02, '#7a2a3a', s * 0.27, 0.6, 0, 0.004); ex2.torso.add(pad); }
    const gx = headSpace(ex3); for (const s of [-1, 1]) { const tuft = outline(mesh(new THREE.SphereGeometry(0.13, 16, 12), toonMat('#3a3028')), 0.01); tuft.scale.set(0.5, 0.7, 1.0); tuft.position.set(s * 0.38, 0.0, -0.08); gx.add(tuft); } }
  // the producers (from behind), the director's ponytail and denim, the writers
  limbs(pr1, { upper: '#c8b48a', fore: '#c8b48a', legs: '#4a4a52' }); limbs(pr2, { upper: '#a83a3a', fore: '#a83a3a', legs: '#2a2a30' });
  const DR = {};
  { const g = headSpace(dir), hm = toonMat('#7a4a26');
    const cap = outline(mesh(new THREE.SphereGeometry(0.445, 40, 18, 0, PI * 2, 0, 1.32), hm), 0.012); cap.rotation.x = -0.28; cap.position.set(0, 0.02, -0.03); g.add(cap);
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4, w = outline(mesh(new THREE.SphereGeometry(0.1, 12, 9), hm), 0.007); w.position.copy(onSphere(0.44, 0.55 + 0.1 * (i % 2), a)); w.position.z -= 0.02; g.add(w); }
    const pony = outline(mesh(new THREE.CapsuleGeometry(0.075, 0.12, 4, 10), hm), 0.007); pony.position.set(0, -0.24, -0.4); pony.rotation.x = -0.15; pony.scale.set(1.25, 1, 1); g.add(pony); DR.pony = pony;   // hangs down against the neck
    g.add(ball(0.04, '#2a2a2a', 0, -0.06, -0.45, 0.004, 8));
    dir.bodyMesh.material = toonMat('#ffffff', { map: rtex(64, 64, stripeDraw('#f4f0e6', '#2a3a6a', 6, false), 2, 2) }); dir.bodyMesh.scale.set(0.94, 1.02, 0.8);
    const den = toonMat('#ffffff', { map: rtex(64, 64, denimDraw('#5a7aaa'), 2, 2), side: THREE.DoubleSide });
    limbs(dir, { upper: den, upR: 0.078, fore: den, foR: 0.068, legs: toonMat('#ffffff', { map: rtex(64, 64, denimDraw('#2e3e5e'), 2, 2) }), legR: 0.095 });
    const jk = outline(mesh(new THREE.LatheGeometry(lathe(0.08, 0.68, 0.03, 14), 36, 0.6, 2 * PI - 1.2), den), 0.012); jk.scale.set(0.96, 1.02, 0.84); dir.torso.add(jk);
    for (const s of [-1, 1]) { const cl = outline(mesh(new RoundedBoxGeometry(0.12, 0.08, 0.025, 2, 0.01), den), 0.006); cl.position.set(s * 0.1, 0.63, RZ(0.63) * 0.84 + 0.04); cl.rotation.set(-0.55, 0, s * 0.6); dir.torso.add(cl);
      dir.torso.add(rbox(0.09, 0.08, 0.02, 0.01, '#4a6a9a', s * 0.16, 0.45, RZ(0.45) * 0.84 + 0.035, 0.004)); } }
  { const g = headSpace(w2); w2.spikes.visible = true; void g; limbs(w2, { upper: '#3a8a4a', fore: '#3a8a4a', legs: '#4a4e5a' });
    limbs(w1, { upper: toonMat('#ffffff', { map: rtex(32, 32, checkDraw('#7a3a2a', '#2a1a14', 4), 2, 2) }), fore: '#7a3a2a', legs: '#3a3a44' });
    w1.bodyMesh.material = toonMat('#ffffff', { map: rtex(64, 64, checkDraw('#7a3a2a', '#2a1a14', 6), 2, 2) });
    curls(w3, ['#9a9a9e', '#c0c0c4'], { front: 0.95, side: 1.5, back: 1.9, r: 0.075 });
    w3.bodyMesh.material = toonMat('#ffffff', { map: rtex(64, 64, checkDraw('#4a6a9a', '#d8d0c0', 6), 2, 2) }); w3.bodyMesh.scale.set(1.18, 1, 0.9);
    limbs(w3, { upper: '#4a6a9a', fore: '#f0c8a8', legs: '#5a4a3a', legR: 0.11 });
    for (const s of [-1, 1]) w3.torso.add(box(0.04, 0.55, 0.02, '#c83a2a', s * 0.12, 0.38, FZ(s * 0.12, 0.38, 1.18, 1, 0.9) + 0.008, 0.002)); }
  // the voice: black curls with grey temples, the olive cardigan, big studio headphones on the head
  const VO = {};
  { // his beard, trimmed here: shorter (a band along the jaw and a small chin), dark brown going grey, the mouth left clear
    const bm = toonMat('#4a3c32');
    for (const m of voice.head.children.filter((x) => x.isMesh && x.material && x.material.color && x.material.color.getHexString() === '1e1814')) {
      const P = m.geometry.parameters; let G = null;
      if (P.phiLength && P.phiLength < 2 * PI - 0.1) G = new THREE.SphereGeometry(P.radius, 36, 18, PI / 2 + 0.85, 2 * PI - 1.7, PI * 0.63, PI * 0.27);
      else if (P.thetaStart && P.thetaStart > 2) G = new THREE.SphereGeometry(P.radius, 36, 18, 0, 2 * PI, PI * 0.79, PI * 0.16);
      else if (Math.abs(P.radius - 0.15) < 1e-6) { m.scale.set(1.15, 0.5, 0.62); m.position.y -= 0.02; }
      else if (Math.abs(P.radius - 0.07) < 1e-6) { m.scale.set(1.35, 0.34, 0.55); m.position.y -= 0.03; }
      if (G) { m.geometry = G; for (const o of m.children) if (o.userData.outline) o.geometry = G; }
      m.material = bm; } }
  { const g = curls(voice, ['#1a1612', '#2a221c'], { front: 0.95, side: 1.35, back: 1.9, r: 0.075, mix: 0.3 });
    for (const s of [-1, 1]) { const t2 = outline(mesh(new THREE.SphereGeometry(0.1, 12, 10), toonMat('#b8b4ae')), 0.007); t2.scale.set(0.6, 1, 1); t2.position.set(s * 0.41, -0.02, -0.04); g.add(t2); }
    const knit = toonMat('#ffffff', { map: rtex(64, 64, knitDraw('#6e7240', 'rgba(30,34,10,0.35)'), 3, 2), side: THREE.DoubleSide });
    voice.bodyMesh.scale.set(1.2, 1.02, 0.92);
    limbs(voice, { upper: knit, upR: 0.088, fore: knit, foR: 0.078, legs: '#4a4038', legR: 0.11 });
    const jk = outline(mesh(new THREE.LatheGeometry(lathe(0.06, 0.66, 0.035, 14), 36, 0.55, 2 * PI - 1.1), knit), 0.012); jk.scale.set(1.2, 1.02, 0.94); voice.torso.add(jk);
    for (const y of [0.5, 0.38, 0.26]) voice.torso.add(ball(0.02, '#6a4a2a', 0.1, y, FZ(0.1, y, 1.2, 1.02, 0.92) + 0.03, 0.002, 8));
    VO.phones = new THREE.Group(); g.add(VO.phones);
    VO.phones.add(outline(mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 30, PI), toonMat('#2a2a30')), 0.006));
    for (const s of [-1, 1]) { const cp = outline(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 22), toonMat('#2a2a30')), 0.008); cp.rotation.z = PI / 2; cp.position.set(s * 0.49, -0.04, 0); VO.phones.add(cp); adx(VO.phones, cylM(0.1, 0.1, 0.02, '#c8322a', s * 0.55, -0.04, 0, 0.003, 16)).rotation.z = PI / 2; } }
  { const band = outline(mesh(new THREE.TorusGeometry(0.21, 0.025, 8, 30, PI * 1.1), toonMat('#2a2a30')), 0.004); band.rotation.set(PI / 2 + 0.3, 0, PI * 0.95); band.position.set(0, 0.7, -0.02); tech.torso.add(band);
    for (const s of [-1, 1]) { const cup = outline(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 18), toonMat('#2a2a30')), 0.006); cup.rotation.z = PI / 2; cup.position.set(s * 0.3, 0.56, 0.0); tech.torso.add(cup); }
    limbs(tech, { upper: '#5a7aa8', fore: '#5a7aa8', legs: '#3a3a44' }); }
  // the public of 1995: flannel, a puffer jacket with a scrunchie ponytail, light-up trainers on the kids
  { limbs(m1, { upper: toonMat('#ffffff', { map: rtex(32, 32, checkDraw('#b8322a', '#2a1a14', 4), 2, 2) }), fore: '#b8322a', legs: '#3a4a6a' });
    m1.bodyMesh.material = toonMat('#ffffff', { map: rtex(64, 64, checkDraw('#b8322a', '#2a1a14', 6), 2, 2) });
    m2.bodyMesh.scale.set(1.14, 1.04, 0.95); limbs(m2, { upper: '#7a4ab8', upR: 0.09, fore: '#7a4ab8', foR: 0.08, legs: '#3a4a7a' });
    for (const y of [0.22, 0.36, 0.5]) { const r = mesh(new THREE.TorusGeometry(0.27 * 1.14, 0.018, 6, 36), toonMat('#5e3896')); r.rotation.x = PI / 2; r.scale.set(1, 0.84, 1); r.position.y = y; m2.torso.add(r); }
    { const g = headSpace(m2); const pt = outline(mesh(new THREE.CapsuleGeometry(0.08, 0.22, 4, 10), toonMat('#c88a3a')), 0.007); pt.position.set(0, 0.1, -0.48); pt.rotation.x = 0.4; g.add(pt); g.add(ball(0.06, '#e85a8a', 0, 0.24, -0.43, 0.005, 10)); }
    limbs(m3, { upper: '#2a8a7a', fore: '#2a8a7a', legs: '#4a4a52' });
    for (const k of [k1, k2, k3]) { limbs(k, { upper: k.p.top, fore: k.p.top, legs: '#3a4a7a', legR: 0.09 }); for (const L of k.legs) L.boot.add(ball(0.03, '#ff4a6a', 0.07, 0.0, 0.1, 0, 8)); } }
  const KIDLIGHTS = [k1, k2, k3].flatMap((k) => k.legs.map((L) => L.boot.children[L.boot.children.length - 1]));

  // ---- the other toys (rigged groups): tin elephant, patchwork bear, jack-in-the-box, rubber duck, ring tower
  const eyeBall = (g, r, x, y, z, look = [0, 0]) => { const w = ball(r, '#ffffff', x, y, z, 0.004, 12); g.add(w); const pu = mesh(new THREE.SphereGeometry(r * 0.55, 10, 8), toonMat('#111'), { cast: false }); pu.position.set(look[0] * r * 0.3, look[1] * r * 0.3, r * 0.6); w.add(pu); w.add(ball(r * 0.16, '#ffffff', -r * 0.2, r * 0.25, r * 0.92, 0, 6)); return w; };
  function mkElephant() {
    const g = new THREE.Group(), E = { g }, tin = toonMat('#ffffff', { map: rtex(128, 64, (c, W, H) => { c.fillStyle = '#86a8c8'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8322a'; c.fillRect(0, H * 0.42, W, H * 0.16); c.fillStyle = '#f0c030'; c.fillRect(0, H * 0.38, W, H * 0.04); c.fillRect(0, H * 0.58, W, H * 0.04);
      c.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 6; i++) c.fillRect(i * W / 6, 0, 3, H); }, 1, 1) });
    const body = new THREE.Group(); body.position.y = 0.72; g.add(body); E.body = body;
    const bm = outline(mesh(new THREE.CapsuleGeometry(0.4, 0.42, 6, 20), tin), 0.012); bm.rotation.z = PI / 2; body.add(bm);
    E.legs = [];
    for (const [x, z] of [[0.36, 0.22], [0.36, -0.22], [-0.36, 0.22], [-0.36, -0.22]]) { const L = new THREE.Group(); L.position.set(x, -0.2, z); body.add(L); L.add(cylM(0.13, 0.14, 0.42, '#86a8c8', 0, -0.22, 0, 0.008, 16)); L.add(cylM(0.15, 0.15, 0.05, '#e8e2d0', 0, -0.42, 0, 0.004, 16)); E.legs.push(L); }
    const head = new THREE.Group(); head.position.set(0.62, 0.3, 0); body.add(head); E.head = head;
    head.add(ball(0.36, '#86a8c8', 0, 0, 0, 0.012, 24));
    for (const s of [-1, 1]) { const ear = outline(mesh(new THREE.SphereGeometry(0.28, 18, 12), toonMat('#9ab8d4')), 0.008); ear.scale.set(0.25, 1, 0.85); ear.position.set(-0.08, 0.02, s * 0.36); ear.rotation.y = s * 0.3; head.add(ear); adx(ear, ball(0.18, '#e88aa0', 0.2, 0, 0, 0, 12)).scale.set(0.3, 0.8, 0.8); }
    E.eyes = [eyeBall(head, 0.08, 0.27, 0.1, 0.16), eyeBall(head, 0.08, 0.27, 0.1, -0.16)]; for (const e of E.eyes) e.rotation.y = PI / 2;
    const trunk = new THREE.Group(); trunk.position.set(0.3, -0.06, 0); head.add(trunk); E.trunk = trunk;
    for (let i = 0; i < 6; i++) { const seg = ball(0.1 - i * 0.008, '#86a8c8', 0.08 + i * 0.07, -0.06 - i * i * 0.012, 0, 0.006, 12); trunk.add(seg); }
    const drum = new THREE.Group(); drum.position.set(0.1, -0.14, 0.43); body.add(drum); E.drum = drum;
    adx(drum, cylM(0.2, 0.2, 0.18, toonMat('#ffffff', { map: rtex(64, 32, stripeDraw('#e8e2d0', '#c8322a', 8), 1, 1) }), 0, 0, 0, 0.008, 22)).rotation.x = PI / 2;
    for (const s of [-1, 1]) adx(drum, cylM(0.21, 0.21, 0.02, '#f0c030', 0, 0, s * 0.09, 0.003, 22)).rotation.x = PI / 2;
    const key = new THREE.Group(); key.position.set(-0.2, 0.42, 0); body.add(key); E.key = key;
    key.add(cylM(0.025, 0.025, 0.16, '#d8a838', 0, 0.06, 0, 0.003, 8)); for (const s of [-1, 1]) { const lp = outline(mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 16), toonMat('#d8a838')), 0.003); lp.position.set(0, 0.18, s * 0.07); key.add(lp); }
    const cap = new THREE.Group(); head.add(cap); E.cap = cap; E.capRest = V(-0.04, 0.36, 0);
    cap.add(cylM(0.15, 0.16, 0.13, '#2f7a4a', 0, 0.065, 0, 0.006, 20)); cap.add(cylM(0.162, 0.162, 0.03, '#f0c030', 0, 0.02, 0, 0.003, 20)); cap.add(ball(0.035, '#f0c030', 0, 0.14, 0, 0.003, 8));
    cap.position.copy(E.capRest); cap.rotation.z = -0.15;
    return E;
  }
  function mkBear() {
    const g = new THREE.Group(), B = { g }, fur = toonMat('#ffffff', { map: rtex(128, 128, (c, W, H) => { const cols = ['#8a5a32', '#a06a3a', '#7a4a2a', '#b07a4a']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = cols[(i + j * 3) % 4]; c.fillRect(i * W / 4, j * H / 4, W / 4, H / 4); }
      c.strokeStyle = '#f0e0c0'; c.setLineDash([5, 5]); c.lineWidth = 2; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(i * W / 4, 0); c.lineTo(i * W / 4, H); c.moveTo(0, i * H / 4); c.lineTo(W, i * H / 4); c.stroke(); } }, 2, 2) });
    const body = new THREE.Group(); body.position.y = 0.45; g.add(body); B.body = body;
    adx(body, outline(mesh(new THREE.SphereGeometry(0.42, 24, 18), fur), 0.012)).scale.set(1, 1.08, 0.9);
    const patch = mesh(new THREE.CircleGeometry(0.15, 20), toonMat('#3a6ac8'), { cast: false }); patch.position.set(0.05, -0.05, 0.38); body.add(patch);
    const head = new THREE.Group(); head.position.set(0, 0.6, 0.02); body.add(head); B.head = head;
    head.add(outline(mesh(new THREE.SphereGeometry(0.36, 24, 18), fur), 0.012));
    for (const s of [-1, 1]) { head.add(ball(0.13, '#7a4a2a', s * 0.27, 0.26, -0.02, 0.008, 12)); head.add(ball(0.07, '#d8b08a', s * 0.27, 0.26, 0.06, 0, 10)); }
    adx(head, ball(0.15, '#d8b08a', 0, -0.08, 0.28, 0.008, 14)).scale.set(1.2, 0.85, 0.8); head.add(ball(0.05, '#1a1210', 0, -0.03, 0.4, 0.003, 8));
    B.eyes = [ball(0.045, '#111', -0.12, 0.08, 0.31, 0.003, 10), ball(0.045, '#111', 0.12, 0.08, 0.31, 0.003, 10)]; for (const e of B.eyes) { head.add(e); e.add(ball(0.012, '#fff', -0.012, 0.015, 0.04, 0, 6)); }
    B.arms = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.36, 0.22, 0.05); body.add(a); adx(a, outline(mesh(new THREE.CapsuleGeometry(0.11, 0.22, 4, 10), fur), 0.008)).position.y = -0.18; B.arms.push(a); }
    B.legs = []; for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.22, -0.3, 0.12); body.add(l); adx(l, outline(mesh(new THREE.CapsuleGeometry(0.13, 0.18, 4, 10), fur), 0.008)).rotation.x = PI / 2; l.children[0].position.z = 0.16; adx(l, ball(0.11, '#d8b08a', 0, 0, 0.36, 0.005, 10)).scale.set(1, 1, 0.4); B.legs.push(l); }
    return B;
  }
  function mkJack() {
    const g = new THREE.Group(), J = { g }, side = toonMat('#ffffff', { map: tex(128, 128, (c, W, H) => { c.fillStyle = '#2a6ac8'; c.fillRect(0, 0, W, H); c.fillStyle = '#f0c030'; c.fillRect(0, 0, W, 12); c.fillRect(0, H - 12, W, 12);
      c.fillStyle = '#e8323a'; c.beginPath(); c.arc(W / 2, H / 2, 30, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(W / 2, H / 2 - 22); c.lineTo(W / 2 + 22, H / 2); c.lineTo(W / 2, H / 2 + 22); c.lineTo(W / 2 - 22, H / 2); c.closePath(); c.fill(); }) });
    adx(g, outline(mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), side), 0.012)).position.y = 0.45;
    const lid = new THREE.Group(); lid.position.set(0, 0.9, -0.45); g.add(lid); J.lid = lid; lid.add(box(0.94, 0.06, 0.94, '#e8323a', 0, 0.03, 0.45, 0.008));
    const crank = new THREE.Group(); crank.position.set(0.47, 0.5, 0); g.add(crank); J.crank = crank; adx(crank, cylM(0.025, 0.025, 0.12, '#d8a838', 0.06, 0, 0, 0.003, 8)).rotation.z = PI / 2; crank.add(box(0.03, 0.2, 0.03, '#d8a838', 0.12, -0.08, 0, 0.003)); crank.add(ball(0.04, '#c8322a', 0.16, -0.18, 0, 0.003, 8));
    const clown = new THREE.Group(); g.add(clown); J.clown = clown;
    const spring = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => V(0.14 * Math.cos(i * 0.9), i * 0.012, 0.14 * Math.sin(i * 0.9)))), 120, 0.018, 6), toonMat('#c8ccd4')); clown.add(spring); J.spring = spring;
    const head = new THREE.Group(); head.position.y = 0.78; clown.add(head); J.head = head;
    adx(head, outline(mesh(new THREE.TorusGeometry(0.2, 0.08, 10, 20), toonMat('#ffffff', { map: rtex(64, 16, stripeDraw('#ffffff', '#e8323a', 8), 1, 1) })), 0.008)).rotation.x = PI / 2;
    head.add(ball(0.24, '#f8e070', 0, 0.22, 0, 0.01, 20)); head.add(ball(0.06, '#e8323a', 0, 0.2, 0.23, 0.004, 10));
    J.eyes = [eyeBall(head, 0.055, -0.09, 0.3, 0.19), eyeBall(head, 0.055, 0.09, 0.3, 0.19)];
    adx(head, mesh(new THREE.TorusGeometry(0.08, 0.016, 6, 16, PI), toonMat('#c8322a'), { cast: false })).position.set(0, 0.12, 0.21); head.children[head.children.length - 1].rotation.z = PI;
    for (const s of [-1, 1]) { const tuft = outline(mesh(new THREE.SphereGeometry(0.09, 10, 8), toonMat('#3ab0b8')), 0.005); tuft.position.set(s * 0.22, 0.32, -0.02); head.add(tuft); }
    J.pop = (k) => { clown.scale.y = Math.max(0.05, k); clown.visible = k > 0.08; head.scale.set(1, 1 / Math.max(0.3, k), 1); };
    return J;
  }
  function mkDuck() {
    const g = new THREE.Group(), D = { g };
    adx(g, outline(mesh(new THREE.SphereGeometry(0.32, 20, 14), toonMat('#f8d830')), 0.01)).scale.set(1.25, 0.8, 1); g.children[0].position.y = 0.25;
    const head = new THREE.Group(); head.position.set(0.25, 0.55, 0); g.add(head); D.head = head;
    head.add(ball(0.2, '#f8d830', 0, 0, 0, 0.008, 16)); adx(head, outline(mesh(new THREE.SphereGeometry(0.1, 12, 8), toonMat('#f08a20')), 0.006)).scale.set(1.4, 0.45, 1); head.children[head.children.length - 1].position.set(0.2, -0.03, 0);
    D.eyes = [eyeBall(head, 0.05, 0.12, 0.07, 0.11), eyeBall(head, 0.05, 0.12, 0.07, -0.11)]; for (const e of D.eyes) e.rotation.y = PI / 2;
    adx(g, outline(mesh(new THREE.ConeGeometry(0.12, 0.18, 8), toonMat('#f8d830')), 0.006)).position.set(-0.4, 0.38, 0); g.children[g.children.length - 1].rotation.z = 1.0;
    return D;
  }
  function mkRings() { const g = new THREE.Group(); g.add(cylM(0.36, 0.38, 0.1, '#d8a464', 0, 0.05, 0, 0.008, 24)); g.add(cylM(0.04, 0.05, 1.1, '#d8a464', 0, 0.6, 0, 0.005, 10)); g.add(ball(0.08, '#e8323a', 0, 1.18, 0, 0.005, 10));
    ['#e8323a', '#f08a20', '#f0d030', '#3ab05a', '#2a6ac8'].forEach((col, i) => { const r = outline(mesh(new THREE.TorusGeometry(0.3 - i * 0.04, 0.09 - i * 0.005, 10, 24), toonMat(col)), 0.006); r.rotation.x = PI / 2; r.position.y = 0.17 + i * 0.17; g.add(r); }); return g; }
  // the letter blocks (each its own mesh, for the topple)
  const BLK = 0.52;
  const blockMat = (ch, col) => toonMat('#ffffff', { map: tex(128, 128, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = '#f8f2e0'; c.fillRect(12, 12, W - 24, H - 24); c.lineWidth = 6; c.strokeStyle = col; c.strokeRect(20, 20, W - 40, H - 40); letter(c, ch, W / 2, H / 2 + 4, 78, col, CH); }) });
  const mkBlock = (i) => { const cols = ['#e8323a', '#2a6ac8', '#f0a020', '#3ab05a', '#8a4ab8', '#e8323a', '#2a6ac8', '#f0a020', '#3ab05a'], chs = 'ABCXYZJKP'; const m = outline(mesh(new THREE.BoxGeometry(BLK, BLK, BLK), blockMat(chs[i % chs.length], cols[i % cols.length])), 0.01); return m; };


  // ================================================================ set 1: the toy room (toy scale: 1 m = 5.5 units; the floor
  // y 0; the window wall z -9 (outside face -9.6) with the two-leaf window x -0.75..4.75, sill 4.0, top 11; the desk under
  // the window (top 3.95); the toy chest on the floor; the bunk bed on the left wall; the braided rug; the shelf on the
  // right wall; the garden outside (ground -2.5: a mud bed, a white fence, an oak))
  const RM = {};
  {
    const g = G.room, std = (col, o = {}) => toonMat(col, o);
    const wallM = std('#ffffff', { map: rtex(256, 256, speckDraw('#c46e4a', 3, 0.045), 3, 2) });
    const mk3 = (w, h, d, m, x, y, z) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
    g.add(flat(22, 22, std('#ffffff', { map: rtex(256, 256, woodDraw('#b88250', 'rgba(70,36,12,0.5)', 8), 4, 5) }), 0, 0, 1.5));
    // walls: the window wall in four pieces around the hole, the side walls, the door wall, the ceiling
    mk3(9.75, 13.5, 0.6, wallM, -5.625, 6.75, -9.3); mk3(5.75, 13.5, 0.6, wallM, 7.625, 6.75, -9.3); mk3(5.5, 4.0, 0.6, wallM, 2, 2.0, -9.3); mk3(5.5, 2.5, 0.6, wallM, 2, 12.25, -9.3);
    mk3(0.4, 13.5, 22, wallM, -10.7, 6.75, 1.5); mk3(0.4, 13.5, 22, wallM, 10.7, 6.75, 1.5); mk3(22, 13.5, 0.4, wallM, 0, 6.75, 12.6);
    { const c = mk3(22, 0.3, 22, std('#efe4d0'), 0, 13.65, 1.5); c.castShadow = false; RM.ceil = c; }
    // skirting, the stencilled train frieze (cream engines and carriages on the terracotta), a dado rail
    const frieze = rtex(512, 64, (c, W, H) => { c.fillStyle = '#c46e4a'; c.fillRect(0, 0, W, H); c.fillStyle = '#f2dcb0'; c.fillRect(0, 4, W, 4); c.fillRect(0, H - 8, W, 4);
      for (let k = 0; k < 2; k++) { const x0 = k * W / 2 + 20; c.fillRect(x0, 22, 46, 26); c.fillRect(x0 + 34, 12, 12, 12); c.fillRect(x0 + 6, 16, 10, 8); for (const wx of [x0 + 10, x0 + 34]) { c.beginPath(); c.arc(wx, 50, 7, 0, 7); c.fill(); }
        for (let j = 0; j < 3; j++) { const cx = x0 + 60 + j * 58; c.fillRect(cx, 22, 50, 24); for (const wx of [cx + 10, cx + 40]) { c.beginPath(); c.arc(wx, 50, 7, 0, 7); c.fill(); } c.fillRect(cx - 8, 36, 8, 3); }
        c.globalAlpha = 0.6; for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(x0 + 40 - j * 12, 6 - j * 2 + 4, 5 + j * 2, 0, 7); c.fill(); } c.globalAlpha = 1; } }, 6, 1);
    const friezeM = std('#ffffff', { map: frieze });
    for (const [w, x, z, ry] of [[9.75, -5.625, -8.99, 0], [5.75, 7.625, -8.99, 0], [22, -10.49, 1.5, PI / 2], [22, 10.49, 1.5, -PI / 2], [22, 0, 12.39, PI]]) { const f = plane(w, 1.1, friezeM, x, 9.6, z); f.rotation.y = ry; g.add(f); }
    for (const [w, x, z, ry] of [[22, 0, -8.98, 0], [22, -10.48, 1.5, PI / 2], [22, 10.48, 1.5, -PI / 2], [22, 0, 12.38, PI]]) { const sk = mk3(w, 0.5, 0.08, std('#f0e6d4'), x, 0.25, z); sk.rotation.y = ry; }
    // the window: white frame, a deep sill, two leaves (glazing bars and glass) hinged at the sides, opened inwards
    const WH = std('#f4f0e6');
    g.add(box(6.0, 0.25, 1.2, WH, 2, 3.9, -8.9, 0.012)); g.add(box(6.0, 0.35, 0.7, WH, 2, 11.1, -9.0, 0.012));
    g.add(box(0.3, 7.2, 0.7, WH, -0.85, 7.5, -9.0, 0.012)); g.add(box(0.3, 7.2, 0.7, WH, 4.85, 7.5, -9.0, 0.012));
    const glassM = new THREE.MeshBasicMaterial({ color: '#cfe6f4', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
    RM.leaves = [];
    for (const s of [-1, 1]) { const hinge = new THREE.Group(); hinge.position.set(s < 0 ? -0.62 : 4.62, 4.1, -8.75); g.add(hinge); const lf = new THREE.Group(); hinge.add(lf); const w = 2.62, dx = s < 0 ? w / 2 : -w / 2;
      for (const [bw, bh, x, y] of [[w, 0.16, dx, 0.08], [w, 0.16, dx, 6.82], [0.16, 6.9, dx - w / 2 + 0.08, 3.45], [0.16, 6.9, dx + w / 2 - 0.08, 3.45], [w, 0.09, dx, 2.3], [w, 0.09, dx, 4.6], [0.09, 6.9, dx, 3.45]]) lf.add(box(bw, bh, 0.12, WH, x, y, 0, 0.008));
      const gl = mesh(new THREE.PlaneGeometry(w - 0.2, 6.7), glassM, { cast: false, receive: false }); gl.position.set(dx, 3.45, 0); lf.add(gl);
      lf.add(ball(0.09, '#c8a040', dx + (s < 0 ? 1 : -1) * (w / 2 - 0.25), 3.4, 0.1, 0.004, 10));
      hinge.userData.s = s; RM.leaves.push(hinge); }
    // the curtains (mustard gingham) on a brass rod: two panels whose cloth billows in the storm (vertices moved per frame)
    adx(g, cylM(0.06, 0.06, 7.6, '#c8a040', 2, 11.75, -8.45, 0.004, 8)).rotation.z = PI / 2;
    const ging = rtex(64, 64, checkDraw('#f0c050', '#c88a20', 6), 3, 6);
    RM.curtains = [];
    for (const s of [-1, 1]) { const geo = new THREE.PlaneGeometry(1.9, 7.4, 10, 16), m = mesh(geo, std('#ffffff', { map: ging, side: THREE.DoubleSide }), { cast: true }); m.position.set(s < 0 ? -0.4 : 4.4, 8.0, -8.35); g.add(m);
      const p0 = Float32Array.from(geo.attributes.position.array); m.userData = { p0, s }; RM.curtains.push(m); }
    RM.curtainAt = (t, wind) => { for (const m of RM.curtains) { const pa = m.geometry.attributes.position, p0 = m.userData.p0, s = m.userData.s;
      for (let i = 0; i < pa.count; i++) { const x = p0[i * 3], y = p0[i * 3 + 1], hang = clamp01((3.7 - y) / 7.4), fold = 0.12 * Math.sin(x * 9 + s);
        const gust = wind * hang * (0.9 + 0.5 * Math.sin(t * 2.3 + y * 0.7 + s) + 0.3 * Math.sin(t * 5.1 + x * 3));
        pa.setX(i, x + s * -0.25 * gust * hang - (s < 0 ? -1 : 1) * 0.2 * hang * wind); pa.setZ(i, fold + 1.6 * gust * hang + 0.05 * Math.sin(t * 1.3 + x * 4)); pa.setY(i, y + 0.25 * gust * hang * hang); }
      pa.needsUpdate = true; m.geometry.computeVertexNormals(); } };
    // the desk under the window (pine, a drawer), the arm lamp, a pencil cup, books, a globe; things on it are toy scale
    const pine = std('#ffffff', { map: rtex(128, 128, woodDraw('#d8a86a', 'rgba(110,60,20,0.35)', 6), 2, 1) });
    g.add(box(6.6, 0.24, 3.3, pine, 1.8, 3.83, -7.35, 0.012));
    for (const [x, z] of [[-1.3, -8.85], [4.9, -8.85], [-1.3, -5.85], [4.9, -5.85]]) g.add(box(0.3, 3.71, 0.3, pine, x, 1.855, z, 0.01));
    g.add(box(2.6, 0.8, 0.12, pine, 3.2, 3.3, -5.72, 0.008)); g.add(ball(0.1, '#c8a040', 3.2, 3.3, -5.62, 0.004, 8));
    { const L = K.lamp(g, { kind: 'desk', x: -0.9, y: 3.95, z: -8.3, shade: '#2f6a8a', color: '#ffd9a0', power: 4.5, light: { intensity: 0, distance: 16, decay: 1.2 } }); L.group.scale.setScalar(5.2); L.group.rotation.y = 0.5; RM.lamp = L; RM.lampBulbM = L.bulb.material; }
    { const cl = new THREE.Group(); cl.position.set(-0.4, 3.95, -6.4); cl.scale.setScalar(5.5); g.add(cl); RM.clutter = cl; K.clutter(cl, { x0: -0.05, z0: -0.15, x1: 0.15, z1: 0.15, y: 0 }, ['books', 'pencils', 'papers'], { seed: 12, n: 4 }); }
    // the globe on the desk's left (a teal sea, cream land blobs) on a brass arc
    { const gl = new THREE.Group(); gl.position.set(4.55, 3.95, -8.55); g.add(gl); gl.add(cylM(0.35, 0.45, 0.15, '#3a2a1e', 0, 0.08, 0, 0.006, 16)); gl.add(cylM(0.05, 0.05, 0.6, '#c8a040', 0, 0.4, 0, 0.004, 8));
      const sp = outline(mesh(new THREE.SphereGeometry(0.62, 24, 16), std('#ffffff', { map: tex(256, 128, (c, W, H) => { c.fillStyle = '#3a8aa0'; c.fillRect(0, 0, W, H); c.fillStyle = '#efe2b8'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(hash(i, 4) * W, H * (0.2 + 0.6 * hash(i, 5)), 14 + 26 * hash(i, 6), 10 + 18 * hash(i, 7), hash(i, 8) * 3, 0, 7); c.fill(); } }) })), 0.008);
      sp.position.y = 1.3; sp.rotation.z = 0.4; gl.add(sp); RM.globe = sp; adx(gl, mesh(new THREE.TorusGeometry(0.72, 0.03, 6, 30, PI * 1.2), std('#c8a040'))).position.y = 1.3; }
    // the toy chest (painted: red with yellow bands and blue rhombs), on the floor: 4.4 x 2.5 x 2.6, the lid at y 2.62
    const chestTx = tex(256, 128, (c, W, H) => { c.fillStyle = '#c8322a'; c.fillRect(0, 0, W, H); c.fillStyle = '#f0c030'; c.fillRect(0, 8, W, 10); c.fillRect(0, H - 18, W, 10);
      for (let i = 0; i < 4; i++) { const x = W * (0.125 + i * 0.25); c.fillStyle = '#2a6ac8'; c.beginPath(); c.moveTo(x, 34); c.lineTo(x + 20, H / 2); c.lineTo(x, H - 34); c.lineTo(x - 20, H / 2); c.closePath(); c.fill(); c.fillStyle = '#f8f2e0'; c.beginPath(); c.arc(x, H / 2, 6, 0, 7); c.fill(); } });
    RM.chest = new THREE.Group(); RM.chest.position.set(-2.8, 0, -3.6); g.add(RM.chest);
    RM.chest.add(box(4.4, 2.5, 2.6, std('#ffffff', { map: chestTx }), 0, 1.25, 0, 0.014)); RM.chest.add(box(4.6, 0.24, 2.8, std('#a82822'), 0, 2.5, 0, 0.012));
    for (const s of [-1, 1]) RM.chest.add(box(0.5, 0.16, 0.18, '#c8a040', s * 1.2, 1.9, 1.32, 0.006));
    RM.LID = 2.62;
    // the bunk bed (left wall): pine posts, the lower mattress (top 2.5) with the patchwork quilt and a pillow, the upper bunk
    // (top 8.5), a ladder at the foot
    const quiltTx = rtex(256, 256, (c, W, H) => { const cols = ['#e8a040', '#3a8a6a', '#c84a4a', '#f0e0b8', '#4a6ab8', '#e8c860']; const n = 6; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = cols[(i * 2 + j * 3) % cols.length]; c.fillRect(i * W / n, j * H / n, W / n, H / n);
      if ((i + j) % 3 === 0) { c.fillStyle = 'rgba(255,255,255,0.45)'; for (let k = 0; k < 3; k++) for (let l = 0; l < 3; l++) { c.beginPath(); c.arc(i * W / n + 8 + k * 14, j * H / n + 8 + l * 14, 3, 0, 7); c.fill(); } } }
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.setLineDash([5, 4]); c.lineWidth = 2; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * W / n, 0); c.lineTo(i * W / n, H); c.moveTo(0, i * H / n); c.lineTo(W, i * H / n); c.stroke(); } }, 1, 2);
    RM.quiltM = std('#ffffff', { map: quiltTx });
    const BX = -8.25, BZ = -3.0;
    for (const [x, z] of [[-10.3, -8.5], [-6.2, -8.5], [-10.3, 2.5], [-6.2, 2.5]]) g.add(box(0.4, 11.0, 0.4, pine, x, 5.5, z, 0.01));
    g.add(box(4.5, 0.6, 11.2, pine, BX, 1.3, BZ, 0.01)); g.add(rbox(4.2, 0.7, 10.8, 0.25, '#f4f0e4', BX, 1.95, BZ, 0.01));
    g.add(rbox(4.5, 0.18, 9.6, 0.08, RM.quiltM, BX, 2.38, BZ + 0.6, 0.01));
    { const fl = mesh(new THREE.PlaneGeometry(9.6, 1.1), RM.quiltM); fl.rotation.y = PI / 2; fl.position.set(-6.0, 1.85, BZ + 0.6); g.add(fl); }
    g.add(rbox(3.0, 0.6, 1.6, 0.28, '#f8f4ec', BX, 2.65, -7.6, 0.01));
    g.add(box(4.5, 0.6, 11.2, pine, BX, 7.4, BZ, 0.01)); g.add(rbox(4.2, 0.6, 10.8, 0.25, '#e8e4d8', BX, 8.0, BZ, 0.01)); g.add(rbox(4.4, 0.16, 10.6, 0.07, std('#ffffff', { map: rtex(64, 64, stripeDraw('#3a6ab8', '#f0e0b8', 6, false), 1, 4) }), BX, 8.35, BZ, 0.01));
    for (const x of [-10.3, -6.2]) g.add(box(0.3, 0.3, 11, pine, x, 9.6, BZ, 0.008));
    for (let i = 0; i < 5; i++) g.add(box(0.2, 0.2, 1.6, pine, -6.0, 3.4 + i * 1.3, 1.7, 0.006));
    // the braided rug (concentric rings), the shelf (right wall), posters, the door, the ceiling pendant
    g.add(flat(10.4, 10.4, std('#ffffff', { map: tex(512, 512, (c, W, H) => { const cols = ['#c8503a', '#e8b84a', '#4a7aa8', '#f0e4c8', '#6a8a4a']; for (let i = 26; i >= 0; i--) { c.fillStyle = cols[i % 5]; c.beginPath(); c.arc(W / 2, H / 2, (i + 1) * W / 54, 0, 7); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 2; for (let k = 0; k < 40; k++) { const a = k / 40 * PI * 2; c.beginPath(); c.arc(W / 2 + Math.cos(a) * (i + 0.5) * W / 54, H / 2 + Math.sin(a) * (i + 0.5) * W / 54, 3, 0, 7); c.stroke(); } } }), transparent: true, alphaTest: 0.5 }), 1.5, 0.03, 1.5));
    { const sh = new THREE.Group(); sh.position.set(10.1, 0, -3.5); g.add(sh); const wd = std('#e8d8b8');
      sh.add(box(0.9, 10, 0.2, wd, 0, 5, -3.3, 0.01)); sh.add(box(0.9, 10, 0.2, wd, 0, 5, 3.3, 0.01)); for (const y of [0.2, 3.3, 6.4, 9.6]) sh.add(box(0.95, 0.22, 6.8, wd, 0, y, 0, 0.01));
      const bk = ['#c84a3a', '#2a5a8a', '#e8b84a', '#3a7a5a', '#8a4a7a', '#e87a3a'];
      for (let i = 0; i < 14; i++) { const h = 1.6 + 0.9 * hash(i, 3); sh.add(box(0.7, h, 0.32 + 0.1 * hash(i, 4), bk[i % 6], -0.05, 3.42 + h / 2, -3.0 + i * 0.36, 0.006)); }
      const drum = cylM(0.9, 0.9, 1.0, toonMat('#ffffff', { map: rtex(64, 32, stripeDraw('#2a6ac8', '#f8f2e0', 8), 1, 1) }), -0.1, 7.0, -1.2, 0.008, 22); sh.add(drum); sh.add(cylM(0.92, 0.92, 0.06, '#c8322a', -0.1, 7.52, -1.2, 0.004, 22));
      const rings = mkRings(); rings.position.set(-0.1, 6.5, 1.6); rings.scale.setScalar(1.7); sh.add(rings);
      const truck = new THREE.Group(); truck.position.set(-0.1, 0.32, 1.2); truck.rotation.y = PI / 2; sh.add(truck); truck.add(box(2.4, 0.9, 1.1, '#e8c030', 0, 0.7, 0, 0.01)); truck.add(box(0.9, 0.8, 1.0, '#c8322a', 1.0, 1.5, 0, 0.01)); for (const [x, z] of [[-0.8, 0.55], [0.8, 0.55], [-0.8, -0.55], [0.8, -0.55]]) adx(truck, cylM(0.32, 0.32, 0.2, '#222', x, 0.3, z, 0.006, 16)).rotation.x = PI / 2; }
    textPlane(g, (c, W, H) => { c.fillStyle = '#1e5a3a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f0e6'; c.lineWidth = 6; c.strokeRect(14, 14, W - 28, H - 28); c.beginPath(); c.arc(W / 2, H * 0.58, W * 0.24, 0, 7); c.fillStyle = '#f8f8f8'; c.fill(); c.stroke();
      c.fillStyle = '#111'; for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 - PI / 2; c.beginPath(); c.arc(W / 2 + Math.cos(a) * W * 0.14, H * 0.58 + Math.sin(a) * W * 0.14, W * 0.05, 0, 7); c.fill(); } c.beginPath(); c.arc(W / 2, H * 0.58, W * 0.06, 0, 7); c.fill();
      fitLetter(c, 'LIGA INFANTIL', W / 2, H * 0.14, W * 0.8, H * 0.09, '#f8d040', CH); fitLetter(c, '1993', W / 2, H * 0.88, W * 0.6, H * 0.1, '#f8f8f8', CH); }, 2.6, 3.6, 10.47, 9.2, 3.6, -PI / 2);
    textPlane(g, (c, W, H) => { c.fillStyle = '#e8dcbc'; c.fillRect(0, 0, W, H); c.fillStyle = '#8ab8c8'; c.fillRect(10, 10, W - 20, H - 20); c.fillStyle = '#d8b878';
      const blobs = [[0.2, 0.35, 0.12, 0.16], [0.24, 0.66, 0.06, 0.14], [0.5, 0.3, 0.08, 0.08], [0.52, 0.58, 0.08, 0.16], [0.72, 0.35, 0.16, 0.12], [0.84, 0.72, 0.07, 0.07]]; for (const [x, y, w, h] of blobs) { c.beginPath(); c.ellipse(x * W, y * H, w * W, h * H, 0.3, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(40,60,90,0.3)'; c.lineWidth = 1; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, i * H / 6); c.lineTo(W, i * H / 6); c.moveTo(i * W / 6, 0); c.lineTo(i * W / 6, H); c.stroke(); } }, 5.2, 3.4, 4.5, 8.4, 12.38, PI);
    { const dr = new THREE.Group(); dr.position.set(-4.5, 0, 12.36); g.add(dr); dr.add(box(4.8, 11, 0.2, std('#f0e8d8'), 0, 5.5, 0, 0.01)); dr.add(box(4.0, 10.4, 0.25, std('#e8d8bc'), 0, 5.2, 0, 0.01)); dr.add(ball(0.22, '#c8a040', 1.5, 5.0, -0.2, 0.004, 10)); }
    // the ceiling pendant (a big paper globe) and its light
    { const L = K.lamp(g, { kind: 'pendant', x: -3.5, y: 12.0, z: 2.5, shade: '#f4e8c8', color: '#ffe0b0', power: 3, drop: 0.55, light: { intensity: 0, distance: 30 } }); L.group.scale.setScalar(4); RM.pend = L; }
    // floor clutter: a toy drum, crayons, a ball, the marbles (the one in «window» is RM.marble, a prop)
    { const dr = cylM(0.55, 0.55, 0.6, toonMat('#ffffff', { map: rtex(64, 32, stripeDraw('#e8323a', '#f8f2e0', 8), 1, 1) }), 6.6, 0.3, 4.0, 0.008, 20); g.add(dr); g.add(cylM(0.57, 0.57, 0.05, '#2a6ac8', 6.6, 0.62, 4.0, 0.004, 20));
      g.add(ball(0.75, toonMat('#ffffff', { map: tex(128, 64, stripeDraw('#e8323a', '#f8f2e0', 6)) }), 7.6, 0.75, -1.8, 0.01, 20));
      for (let i = 0; i < 4; i++) { const cr = cylM(0.06, 0.06, 0.6, ['#e8323a', '#2a6ac8', '#3ab05a', '#f0c030'][i], 4.8 + i * 0.3, 0.07, 5.2 + 0.2 * hash(i, 3), 0.003, 8); cr.rotation.set(PI / 2, 0, hash(i, 2) * 2); g.add(cr); }
      for (let i = 0; i < 5; i++) g.add(ball(0.13, ['#3a9ad8', '#e8503a', '#4ab05a', '#f0c030', '#a050c8'][i], 5.6 + 1.4 * hash(i, 7), 0.13, 2.4 + 1.6 * hash(i, 8), 0.004, 12)); }
    // ---- outside: the house wall (pale blue clapboard), the green shutters, the mud bed, the lawn, the white fence, the oak,
    // a hedge, the sky (stormy dusk / warm afternoon / sunset, swapped by the set)
    const clap = std('#ffffff', { map: rtex(64, 128, (c, W, H) => { c.fillStyle = '#b8c8d0'; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(40,60,80,0.35)'; c.fillRect(0, i * H / 8, W, 3); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, i * H / 8 + 3, W, 3); } }, 6, 5) });
    { const ow = (w, h, x, y) => { const m = plane(w, h, clap, x, y, -9.62); m.rotation.y = PI; g.add(m); }; ow(14.25, 22, -7.875, 4.5); ow(14.25, 22, 11.875, 4.5); ow(5.5, 6.5, 2, 0.75); ow(5.5, 9.5, 2, 15.75); }
    g.add(box(6.2, 0.3, 0.9, WH, 2, 3.95, -9.85, 0.01));
    const shut = std('#ffffff', { map: tex(64, 160, (c, W, H) => { c.fillStyle = '#3a7a4a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 22; i++) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(6, 8 + i * 6.6, W - 12, 2); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(6, 10 + i * 6.6, W - 12, 2); } c.strokeStyle = '#2a5a36'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6); }) });
    RM.shutters = [];
    for (const s of [-1, 1]) { const hg = new THREE.Group(); hg.position.set(s < 0 ? -0.75 : 4.75, 7.5, -9.66); g.add(hg); const sp = box(2.7, 7.0, 0.12, shut, s * 1.35, 0, -0.08, 0.008); hg.add(sp); hg.rotation.y = s * 0.15; RM.shutters.push(hg); }
    const gr = new THREE.Group(); g.add(gr); RM.out = gr;
    gr.add(flat(80, 70, std('#ffffff', { map: rtex(128, 128, speckDraw('#5a8a3a', 7, 0.09), 14, 12) }), 0, -2.5, -44));
    gr.add(flat(14, 4.4, std('#ffffff', { map: rtex(128, 64, speckDraw('#6a4a2a', 9, 0.12), 3, 1) }), 2, -2.47, -11.8));
    for (let i = 0; i < 7; i++) { const fx2 = -3 + i * 1.6, st = cylM(0.04, 0.04, 1.0, '#3a7a3a', fx2, -2.0, -13.4 + 0.3 * hash(i, 2), 0.003, 6); gr.add(st); gr.add(ball(0.22, ['#e85a6a', '#f0c040', '#f4f0f0'][i % 3], fx2, -1.45, -13.4 + 0.3 * hash(i, 2), 0.004, 10)); }
    { const pk = new THREE.Group(); pk.position.set(0, -2.5, -26); gr.add(pk); for (let i = -14; i <= 14; i++) pk.add(box(0.5, 4.2, 0.18, '#f4f2ea', i * 1.3, 2.1, 0, 0.008)); pk.add(box(38, 0.3, 0.14, '#f4f2ea', 0, 3.2, 0.12, 0.006)); pk.add(box(38, 0.3, 0.14, '#f4f2ea', 0, 1.2, 0.12, 0.006)); }
    { const oak = new THREE.Group(); oak.position.set(-9, -2.5, -22); gr.add(oak); oak.add(cylM(1.0, 1.5, 12, '#5a3e2a', 0, 6, 0, 0.02, 12)); RM.oak = new THREE.Group(); RM.oak.position.y = 12; oak.add(RM.oak);
      for (let i = 0; i < 9; i++) RM.oak.add(ball(4 + 2 * hash(i, 3), ['#3e6e34', '#4e7e3a', '#345e2e'][i % 3], (hash(i, 1) - 0.5) * 11, (hash(i, 2) - 0.3) * 6, (hash(i, 4) - 0.5) * 7, 0.03, 14)); }
    for (let i = 0; i < 6; i++) gr.add(ball(2.6, '#3e6a34', 10 + i * 4.5, -1.0, -28 - 2 * hash(i, 2), 0.02, 12));
    { const nh = new THREE.Group(); nh.position.set(20, -2.5, -44); gr.add(nh); nh.add(box(16, 12, 10, '#e8d8c0', 0, 6, 0, 0.03)); const roof = mesh(new THREE.ConeGeometry(12, 6, 4), toonMat('#8a4a3a')); roof.rotation.y = PI / 4; roof.position.y = 15; roof.scale.set(1, 1, 0.75); nh.add(roof); for (const x of [-4, 4]) nh.add(box(2.4, 3, 0.2, '#f4f0e0', x, 7, 5.05, 0.01)); }
    RM.skyM = new THREE.MeshBasicMaterial({ toneMapped: true, fog: false });
    const skyP = plane(260, 120, RM.skyM, 0, 30, -70); gr.add(skyP);
    const skyTx = (top, mid, hor, clouds, seed) => tex(512, 256, (c, W, H) => { const gd = c.createLinearGradient(0, 0, 0, H); gd.addColorStop(0, top); gd.addColorStop(0.55, mid); gd.addColorStop(1, hor); c.fillStyle = gd; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) { const x = hash(i, seed) * W, y = H * (0.15 + 0.55 * hash(i, seed + 1)), r = 20 + 40 * hash(i, seed + 2); c.fillStyle = clouds; c.globalAlpha = 0.55; c.beginPath(); c.ellipse(x, y, r * 2.2, r * 0.7, 0, 0, 7); c.fill(); } c.globalAlpha = 1; });
    RM.skies = { storm: skyTx('#1a2238', '#3a4660', '#6a7088', '#2a3248', 3), day: skyTx('#5a9ad8', '#a8cce8', '#f4e8c8', '#ffffff', 5), sunset: skyTx('#4a5a9a', '#e8907a', '#ffcf7a', '#f8b890', 7) };
    // the lightning bolt (a jagged emissive ribbon in the sky) and its light; the window's storm light (cold) and sun (warm)
    RM.boltM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, toneMapped: false, fog: false, side: THREE.DoubleSide, map: tex(64, 256, (c, W, H) => { c.strokeStyle = '#ffffff'; c.lineWidth = 7; c.shadowColor = '#bfe0ff'; c.shadowBlur = 14; c.beginPath(); let x = W * 0.5; c.moveTo(x, 0); for (let y = 16; y <= H; y += 16) { x += (hash(y, 3) - 0.5) * 26; c.lineTo(x, y); } c.stroke(); }) });
    const bolt = plane(6, 30, RM.boltM, 8, 30, -60); gr.add(bolt); RM.bolt = bolt;
    RM.flashL = new THREE.PointLight('#cfe0ff', 0, 60, 1.1); RM.flashL.position.set(2, 9, -12); g.add(RM.flashL);
    RM.winL = new THREE.PointLight('#9ab0d8', 0, 30, 1.2); RM.winL.position.set(2, 8, -7.5); g.add(RM.winL);
    RM.lightning = (t, ts, o = {}) => { let k = 0; for (const t0 of ts) { const a = t - t0; if (a >= 0 && a < 0.5) k = Math.max(k, (a < 0.06 ? 1 : a < 0.12 ? 0.35 : a < 0.18 ? 0.9 : Math.exp(-(a - 0.18) / 0.08))); }
      RM.flashL.intensity = (o.amt ?? 26) * k; RM.boltM.opacity = k > 0.5 ? 1 : k * 1.6; return k; };
  }
  const RW = (x, y, z) => W3('room', x, y, z);


  // ================================================================ set 2: the corner office in Burbank (human scale; floor 0, ceiling 3.0;
  // the window wall x 5.8 with venetian blinds (palms and hills outside); the TV cart at (2.7, -0.5) facing -x; the U of
  // cream leather: the sofa x -2.9 (3 seats), Schneider's armchair (0.6, -2.3), the other armchair (0.6, 1.4); the glass
  // coffee table (-0.6, -0.5); the side table by the cart (2.2, -2.45) with the desk calendar; the big desk, the ficus, the
  // fish tank on the back wall, the wall clock, the prints; the waste bin by the armchair)
  const OF = {};
  const TVP = V(2.7, 0, -0.5), SCH_CH = [0.6, -2.3], EX4_CH = [0.6, 1.4], SOFA_X = -2.9, SOFA_Z = [-1.4, -0.5, 0.4], CTP = [-0.6, -0.5], SIDE_T = [2.15, -2.5];
  {
    const g = G.office, std = (col, o = {}) => toonMat(col, o);
    const wallM = std('#ffffff', { map: rtex(128, 128, speckDraw('#c9b48e', 5, 0.035), 4, 2) });
    const mk3 = (w, h, d, m, x, y, z) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
    g.add(flat(12, 10.4, std('#ffffff', { map: rtex(128, 128, speckDraw('#5e6e7e', 11, 0.06), 6, 5) }), 0, 0, -0.5));
    mk3(0.2, 3.0, 10.4, wallM, -5.9, 1.5, -0.5); mk3(12, 3.0, 0.2, wallM, 0, 1.5, -5.6); mk3(12, 3.0, 0.2, wallM, 0, 1.5, 4.6);
    // the window wall: a frame round a big opening (x 5.8, z -4.6..3.6, y 0.5..2.7)
    mk3(0.2, 0.5, 10.4, wallM, 5.9, 0.25, -0.5); mk3(0.2, 0.3, 10.4, wallM, 5.9, 2.85, -0.5); mk3(0.2, 3.0, 0.8, wallM, 5.9, 1.5, -5.1); mk3(0.2, 3.0, 0.8, wallM, 5.9, 1.5, 4.1);
    { const c = mk3(12, 0.12, 10.4, std('#f2ece0'), 0, 3.06, -0.5); c.castShadow = false; OF.ceilM = emis('#fbf6ec', 1.15); OF.ceilM.userData.c = OF.ceilM.color.clone(); for (const [x, z] of [[-2, -2.5], [2, -2.5], [-2, 1.5], [2, 1.5]]) { const l = plane(1.2, 0.6, OF.ceilM, x, 2.99, z); l.rotation.x = PI / 2; g.add(l); } }
    for (const [w, x, z, ry] of [[10.4, -5.79, -0.5, PI / 2], [12, 0, -5.49, 0], [12, 0, 4.49, PI]]) { const sk = mk3(w, 0.12, 0.04, std('#8a7458'), x, 0.06, z); sk.rotation.y = ry; }
    // outside: palms and the hills in the sun (a painted backdrop), then the blinds (34 slats; OF.blinds(k): 0 shut, 1 open)
    const outside = textPlane(g, (c, W, H) => { const gd = c.createLinearGradient(0, 0, 0, H); gd.addColorStop(0, '#7ab8e8'); gd.addColorStop(0.6, '#cfe4f0'); gd.addColorStop(1, '#f4e8c8'); c.fillStyle = gd; c.fillRect(0, 0, W, H);
      c.fillStyle = '#b8a888'; c.beginPath(); c.moveTo(0, H * 0.62); for (let x = 0; x <= W; x += 16) c.lineTo(x, H * (0.5 + 0.08 * Math.sin(x * 0.012) + 0.04 * Math.sin(x * 0.031))); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.fillStyle = '#8a9a6a'; c.beginPath(); c.moveTo(0, H * 0.72); for (let x = 0; x <= W; x += 16) c.lineTo(x, H * (0.66 + 0.04 * Math.sin(x * 0.02 + 1))); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      for (let i = 0; i < 5; i++) { const x = W * (0.1 + 0.2 * i + 0.05 * hash(i, 2)), y0 = H * 0.92, y1 = H * (0.25 + 0.12 * hash(i, 3)); c.strokeStyle = '#6a5a44'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + 14, (y0 + y1) / 2, x + 6, y1); c.stroke();
        c.strokeStyle = '#3e6a3a'; c.lineWidth = 9; for (let k = 0; k < 7; k++) { const a = -PI + k * PI / 6; c.beginPath(); c.moveTo(x + 6, y1); c.quadraticCurveTo(x + 6 + Math.cos(a) * 40, y1 - 20, x + 6 + Math.cos(a) * 70, y1 + 10 + 20 * Math.abs(Math.sin(a))); c.stroke(); } }
      c.fillStyle = '#d8d0c4'; c.fillRect(0, H * 0.84, W, H * 0.16); }, 14, 6, 9.0, 1.6, -0.5, -PI / 2, 512, true);
    OF.outside = outside;
    OF.slats = []; const slatM = std('#f2ece0');
    for (let i = 0; i < 34; i++) { const s = mesh(new THREE.BoxGeometry(0.02, 0.07, 8.2), slatM); s.position.set(5.72, 0.55 + i * 0.064, -0.5); g.add(s); OF.slats.push(s); }
    mk3(0.06, 0.1, 8.4, std('#e0d8c8'), 5.72, 2.72, -0.5);
    OF.blinds = (k) => { for (let i = 0; i < OF.slats.length; i++) { const sl = OF.slats[i]; sl.rotation.z = lerp(1.45, 0.25, k); sl.scale.y = 1; sl.position.y = lerp(0.55 + i * 0.064, 0.55 + i * 0.064, k); } };
    OF.blinds(0);
    OF.sunL = new THREE.PointLight('#fff0d0', 0, 14, 1.1); OF.sunL.position.set(5.0, 2.2, -0.5); g.add(OF.sunL);
    // the TV cart (chrome AV cart, two shelves), the big tube TV (wood-grain cabinet, the screen a live canvas), the U-matic deck
    // with piano keys, VU meters and a pop-up cassette well
    const cart = new THREE.Group(); cart.position.copy(TVP); cart.rotation.y = -PI / 2; g.add(cart); OF.cart = cart;
    const chrome = std('#c8ccd4');
    for (const [x, z] of [[-0.62, -0.38], [0.62, -0.38], [-0.62, 0.38], [0.62, 0.38]]) { cart.add(cylM(0.02, 0.02, 0.9, chrome, x, 0.5, z, 0.003, 8)); cart.add(ball(0.045, '#222', x, 0.045, z, 0.003, 8)); }
    for (const y of [0.92, 0.5, 0.16]) cart.add(box(1.32, 0.04, 0.84, std('#3a3e46'), 0, y, 0, 0.005));
    const tvc = new THREE.Group(); tvc.position.y = 0.94; cart.add(tvc); OF.tv = tvc;
    tvc.add(box(1.36, 1.0, 0.78, std('#ffffff', { map: rtex(128, 64, woodDraw('#6a4a30', 'rgba(30,16,6,0.5)', 5), 1, 1) }), 0, 0.5, -0.03, 0.01));
    tvc.add(box(1.2, 0.9, 0.06, std('#1e1e22'), 0, 0.52, 0.37, 0.006));
    OF.reel = dyn(512, 384); OF.screenM = new THREE.MeshBasicMaterial({ map: OF.reel.tex, toneMapped: false, color: new THREE.Color(0.78, 0.8, 0.86) });
    const scr = mesh(new THREE.PlaneGeometry(1.0, 0.75, 8, 8), OF.screenM, { cast: false, receive: false }); { const pa = scr.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i); pa.setZ(i, 0.035 * (1 - (x * x) / 0.25) * (1 - (y * y) / 0.14)); } }
    scr.position.set(-0.06, 0.55, 0.405); tvc.add(scr); OF.screen = scr;
    for (let i = 0; i < 3; i++) adx(tvc, cylM(0.025, 0.025, 0.02, '#c8c8c8', 0.53, 0.75 - i * 0.12, 0.41, 0.002, 10)).rotation.x = PI / 2;
    tvc.add(plane(0.08, 0.3, std('#111'), 0.53, 0.25, 0.405));
    OF.tvL = new THREE.PointLight('#7aa8ff', 0, 9, 1.1); OF.tvL.position.set(0, 0.6, 1.0); tvc.add(OF.tvL);
    // a soft fill for faces turned away from the TV (night 1993: the room lit only by the screen); off unless a shot sets it
    OF.faceL = new THREE.PointLight('#c8d4ff', 0, 6, 1.4); g.add(OF.faceL);
    OF.glowSpr = glowSpr(tvc, '#8ab8ff', 2.2, -0.06, 0.55, 0.5, 0.25);
    // the deck on the middle shelf: brushed metal, the well lid (pops up on eject), eight piano keys (the STOP key is 2), two VU
    // meters with needles, the red REC lamp; the cassette (U-matic: big, black, a paper label «TOY STORY · BOBINA 1»)
    const deck = new THREE.Group(); deck.position.set(0, 0.52, 0.02); cart.add(deck); OF.deck = deck;
    deck.add(box(1.16, 0.3, 0.72, std('#b8b4aa'), 0, 0.15, 0, 0.008)); deck.add(box(1.16, 0.02, 0.72, std('#8a8478'), 0, 0.31, 0, 0));
    OF.well = new THREE.Group(); OF.well.position.set(-0.12, 0.31, -0.2); deck.add(OF.well); OF.well.add(box(0.68, 0.035, 0.42, std('#9a968c'), 0, 0.017, 0.21, 0.005));
    OF.keys = []; for (let i = 0; i < 7; i++) { const k = box(0.1, 0.055, 0.11, std(i === 2 ? '#d8d0c0' : '#e8e2d4'), -0.42 + i * 0.115, 0.26, 0.33, 0.004); deck.add(k); OF.keys.push(k); }
    deck.add(textPlane(deck, (c, W, H) => { c.fillStyle = '#2a2a2a'; c.fillRect(0, 0, W, H); c.font = `700 ${H * 0.55}px ${FONT}`; c.fillStyle = '#e8e2d4'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['REW', 'PLAY', 'STOP', 'FF', 'REC', 'PAUSE', 'EJECT'].forEach((s2, i) => c.fillText(s2, (i + 0.5) * W / 7, H / 2)); }, 0.81, 0.05, -0.075, 0.18, 0.362, 0, 256));
    OF.vu = [];
    for (const x of [0.36, 0.5]) { deck.add(box(0.12, 0.09, 0.02, std('#f4e8b8'), x, 0.17, 0.36, 0.003)); const nd = new THREE.Group(); nd.position.set(x, 0.135, 0.372); deck.add(nd); nd.add(box(0.006, 0.07, 0.004, '#1a1a1a', 0, 0.035, 0, 0)); OF.vu.push(nd); }
    OF.recM = emis('#ff3020', 0.4); { const r = mesh(new THREE.SphereGeometry(0.014, 8, 6), OF.recM, { cast: false }); r.position.set(0.25, 0.25, 0.36); deck.add(r); }
    // the U-matic tape of reel 1: a big white label on both faces, legible on screen («TOY STORY · BOBINA 1»)
    const tapeTx = tex(512, 320, (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a1a1c'; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14);
      c.fillStyle = '#c8202a'; c.fillRect(14, H * 0.08, W - 28, H * 0.07);
      fitLetter(c, 'TOY STORY', W / 2, H * 0.4, W * 0.84, H * 0.27, '#111'); fitLetter(c, '· BOBINA 1 ·', W / 2, H * 0.66, W * 0.7, H * 0.17, '#111');
      marker(c, '19/11/93', W * 0.5, H * 0.86, H * 0.1, 1, '#c8202a', { center: true }); });
    OF.tape = prop(new THREE.Group()); OF.tape.add(box(0.6, 0.1, 0.38, std('#1a1a1c'), 0, 0, 0, 0.007));
    for (const sd of [1, -1]) { const lb = plane(0.5, 0.31, std('#ffffff', { map: tapeTx }), 0, 0.051 * sd, 0); lb.rotation.x = -PI / 2 * sd; OF.tape.add(lb); }
    // the side table by the cart (dark wood) with the desk calendar (a page of 30 days that get crossed out) and the clay
    // maquette (a prop-sized Toon: clay)
    const side = new THREE.Group(); side.position.set(SIDE_T[0], 0, SIDE_T[1]); g.add(side); OF.side = side;
    side.add(box(0.9, 0.06, 0.55, std('#4a3424'), 0, 0.72, 0, 0.006)); for (const [x, z] of [[-0.4, -0.22], [0.4, -0.22], [-0.4, 0.22], [0.4, 0.22]]) side.add(box(0.05, 0.72, 0.05, std('#4a3424'), x, 0.36, z, 0.004));
    OF.cal = dyn(256, 256); OF.calDraw = (n, tt) => OF.cal.draw(`${n}|${Math.floor(tt * 6)}`, (c, W, H) => { c.fillStyle = '#f8f6ee'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8202a'; c.fillRect(0, 0, W, H * 0.2); fitLetter(c, 'NOVIEMBRE 1993', W / 2, H * 0.1, W * 0.8, H * 0.11, '#ffffff', CH);
      for (let i = 0; i < 35; i++) { const cx = (i % 7 + 0.5) * W / 7, cy = H * 0.29 + Math.floor(i / 7) * H * 0.15, dec = i >= 30, d = dec ? i - 29 : i + 1; letter(c, String(d), cx, cy, H * 0.075, dec ? '#9a9a9a' : '#2a2a2a', CH, 800);
        if (!dec && d === 19) { c.strokeStyle = '#2a2a2a'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy - 2, 16, 0, Math.PI * 2); c.stroke(); }
        const k = dec ? 10 + d : d - 20; if (k >= 0 && k < n && (dec ? d <= 3 : d >= 20)) { c.strokeStyle = '#d8202a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 13, cy - 13); c.lineTo(cx + 13, cy + 13); c.moveTo(cx + 13, cy - 13); c.lineTo(cx - 13, cy + 13); c.stroke(); } } });
    OF.calDraw(0, 0);
    { const cg = new THREE.Group(); cg.position.set(-0.08, 0.75, 0.02); cg.rotation.y = PI / 2 - 0.1; side.add(cg); OF.calG = cg; const st = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 3), std('#2a2a2e')); st.rotation.z = PI / 2; st.position.y = 0.09; cg.add(outline(st, 0.004));
      const pg = plane(0.27, 0.27, std('#ffffff', { map: OF.cal.tex }), 0, 0.165, 0.1); pg.rotation.x = -0.45; cg.add(pg); }
    // the glass coffee table (a chrome frame), the candy bowl, mugs, the yellow pads, the toy traffic light (1994)
    const ct = new THREE.Group(); ct.position.set(CTP[0], 0, CTP[1]); g.add(ct); OF.ct = ct;
    ct.add(box(0.9, 0.03, 1.7, new THREE.MeshToonMaterial({ color: '#cfe8ee', gradientMap: toonMat('#fff').gradientMap, transparent: true, opacity: 0.45 }), 0, 0.42, 0, 0.004));
    for (const [x, z] of [[-0.42, -0.82], [0.42, -0.82], [-0.42, 0.82], [0.42, 0.82]]) ct.add(cylM(0.02, 0.02, 0.42, chrome, x, 0.21, z, 0.003, 8));
    ct.add(cylM(0.14, 0.09, 0.08, '#d8e8f0', 0.1, 0.48, -0.1, 0.004, 16)); for (let i = 0; i < 7; i++) ct.add(ball(0.025, ['#e8323a', '#f0c030', '#3ab05a', '#f8f8f8'][i % 4], 0.1 + 0.06 * Math.cos(i), 0.52, -0.1 + 0.06 * Math.sin(i), 0.002, 8));
    for (const [x, z, col] of [[-0.2, 0.5, '#f4f0e4'], [0.25, 0.55, '#2a4a8a'], [-0.25, -0.6, '#8a2a2a']]) { ct.add(cylM(0.045, 0.04, 0.1, col, x, 0.49, z, 0.003, 12)); }
    for (const [x, z, r] of [[0.15, 0.2, 0.3], [-0.2, -0.25, -0.2]]) { const pd = box(0.22, 0.012, 0.3, '#f8e070', x, 0.44, z, 0.002); pd.rotation.y = r; ct.add(pd); }
    OF.light = new THREE.Group(); OF.light.position.set(-0.1, 0.435, 0.15); ct.add(OF.light);
    OF.light.add(box(0.12, 0.3, 0.1, '#2a2a2e', 0, 0.2, 0, 0.004)); OF.light.add(cylM(0.015, 0.015, 0.05, '#2a2a2e', 0, 0.025, 0, 0.002, 6));
    OF.lamps = ['#e8301e', '#f0b020', '#30d05a'].map((col, i) => { const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false }); const l = mesh(new THREE.SphereGeometry(0.035, 12, 8), m, { cast: false }); l.position.set(0, 0.29 - i * 0.09, 0.05); OF.light.add(l); m.userData.c = new THREE.Color(col); return m; });
    OF.setLight = (i) => { OF.lamps.forEach((m, j) => m.color.copy(m.userData.c).multiplyScalar(j === i ? 2.2 : 0.18)); };
    // the cream leather sofa and the two armchairs (seat top 0.46), cushions
    const leather = std('#efe2c8'), seat = (w, x, z, yaw) => { const s2 = new THREE.Group(); s2.position.set(x, 0, z); s2.rotation.y = yaw; g.add(s2);
      s2.add(rbox(w, 0.3, 0.85, 0.08, leather, 0, 0.3, 0, 0.008)); s2.add(rbox(w, 0.62, 0.24, 0.1, leather, 0, 0.62, -0.38, 0.008)); for (const sx of [-1, 1]) s2.add(rbox(0.22, 0.5, 0.85, 0.1, leather, sx * (w / 2 - 0.08), 0.44, 0, 0.008));
      const n = Math.max(1, Math.round(w / 0.75)); for (let i = 0; i < n; i++) s2.add(rbox(w / n - 0.06, 0.1, 0.62, 0.05, leather, -w / 2 + (i + 0.5) * w / n, 0.5, 0.06, 0.006)); return s2; };
    seat(2.4, SOFA_X, -0.5, PI / 2); OF.schChair = seat(0.95, SCH_CH[0], SCH_CH[1], 0.6); seat(0.95, EX4_CH[0], EX4_CH[1], PI - 0.6);
    // the big desk (mahogany) with the triangular conference phone, a lamp, files; the executive chair
    { const dk = new THREE.Group(); dk.position.set(-3.4, 0, -4.6); g.add(dk); const mah = std('#ffffff', { map: rtex(128, 64, woodDraw('#6a3020', 'rgba(20,8,4,0.5)', 5), 2, 1) });
      dk.add(box(2.4, 0.08, 1.0, mah, 0, 0.76, 0, 0.008)); dk.add(box(0.7, 0.72, 0.9, mah, -0.82, 0.36, 0, 0.008)); dk.add(box(0.7, 0.72, 0.9, mah, 0.82, 0.36, 0, 0.008));
      const ph = mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 3), std('#2a2a2e')); ph.position.set(0.3, 0.83, 0.1); dk.add(outline(ph, 0.004)); dk.add(ball(0.015, '#40e060', 0.3, 0.86, 0.1, 0, 6));
      const L = K.lamp(dk, { kind: 'desk', x: -0.8, y: 0.8, z: -0.2, shade: '#2a5a3a', color: '#ffe0a8', power: 3.5, light: { intensity: 0.8, distance: 3 } }); OF.deskLamp = L;
      for (let i = 0; i < 3; i++) { const f = box(0.3, 0.02, 0.24, ['#e8d8a8', '#a8c8e8', '#f4f0e4'][i], -0.2 + 0.05 * i, 0.81 + 0.02 * i, 0.15, 0.002); f.rotation.y = 0.2 * i; dk.add(f); }
      const ch = new THREE.Group(); ch.position.set(0, 0, -0.85); dk.add(ch); ch.add(rbox(0.6, 0.12, 0.6, 0.04, '#2a2a2e', 0, 0.48, 0, 0.006)); ch.add(rbox(0.6, 0.85, 0.12, 0.05, '#2a2a2e', 0, 0.95, -0.28, 0.006)); ch.add(cylM(0.04, 0.04, 0.42, chrome, 0, 0.24, 0, 0.003, 8)); }
    // the ficus (a pot and leaf blobs that sway), the fish tank (blue water, a fish that swims and hides), the clock, the prints
    { const fc = new THREE.Group(); fc.position.set(5.0, 0, 3.7); g.add(fc); fc.add(cylM(0.3, 0.24, 0.5, '#c8a888', 0, 0.25, 0, 0.006, 16)); fc.add(cylM(0.03, 0.04, 1.3, '#6a4a2a', 0, 1.0, 0, 0.004, 6));
      OF.ficus = new THREE.Group(); OF.ficus.position.y = 1.6; fc.add(OF.ficus); for (let i = 0; i < 9; i++) OF.ficus.add(ball(0.28 + 0.1 * hash(i, 2), ['#3e7a3a', '#4e8a44', '#346a30'][i % 3], (hash(i, 3) - 0.5) * 0.8, (hash(i, 4) - 0.4) * 0.8, (hash(i, 5) - 0.5) * 0.8, 0.008, 12)); }
    { const ft = new THREE.Group(); ft.position.set(-5.5, 0, 2.6); g.add(ft); OF.tank = ft; ft.add(box(0.6, 0.85, 1.4, std('#3a2a22'), 0, 0.42, 0, 0.006));
      ft.add(box(0.5, 0.62, 1.3, new THREE.MeshBasicMaterial({ color: '#58a8d8', transparent: true, opacity: 0.55, toneMapped: false }), 0, 1.16, 0, 0.006)); ft.add(box(0.52, 0.04, 1.32, std('#2a2a2a'), 0, 1.49, 0, 0.004));
      for (let i = 0; i < 4; i++) ft.add(cylM(0.02, 0.03, 0.3 + 0.1 * hash(i, 2), '#3aa05a', 0.05, 1.0, -0.4 + i * 0.25, 0.002, 6));
      OF.fish = new THREE.Group(); ft.add(OF.fish); const fb = outline(mesh(new THREE.SphereGeometry(0.07, 12, 8), std('#f08a20')), 0.003); fb.scale.set(1, 0.7, 1.6); OF.fish.add(fb); const tl2 = outline(mesh(new THREE.ConeGeometry(0.05, 0.08, 6), std('#f08a20')), 0.003); tl2.rotation.x = -PI / 2; tl2.position.z = -0.14; OF.fish.add(tl2); OF.fish.add(ball(0.012, '#111', 0.05, 0.02, 0.07, 0, 6)); }
    OF.clock = dyn(128, 128); { const cm = mesh(new THREE.CircleGeometry(0.26, 32), std('#ffffff', { map: OF.clock.tex }), { cast: false }); cm.position.set(-5.78, 2.35, -0.5); cm.rotation.y = PI / 2; g.add(cm); const rim = outline(mesh(new THREE.TorusGeometry(0.27, 0.025, 6, 32), std('#2a2a2e')), 0.003); rim.position.copy(cm.position); rim.rotation.y = PI / 2; g.add(rim); }
    OF.clockAt = (h, m, sec) => OF.clock.draw(`${h}|${m}|${Math.floor(sec)}`, (c, W, H) => { c.fillStyle = '#f8f6f0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a2a'; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.lineWidth = 4; c.beginPath(); c.moveTo(W / 2 + Math.sin(a) * 50, H / 2 - Math.cos(a) * 50); c.lineTo(W / 2 + Math.sin(a) * 58, H / 2 - Math.cos(a) * 58); c.stroke(); }
      const hand = (a, L, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + Math.sin(a) * L, H / 2 - Math.cos(a) * L); c.stroke(); }; hand((h % 12 + m / 60) / 12 * PI * 2, 30, 7, '#1a1a1a'); hand(m / 60 * PI * 2, 46, 5, '#1a1a1a'); hand(Math.floor(sec) / 60 * PI * 2, 50, 2, '#c8202a'); });
    for (const [z, y, w, h, seed] of [[-2.9, 1.75, 1.1, 0.8, 3], [2.0 - 3.8, 1.75, 0.0, 0, 0], [0.9, 1.6, 0.0, 0, 0]]) if (w) textPlane(g, (c, W, H) => { c.fillStyle = '#f4f0e8'; c.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { c.fillStyle = ['#e8603a', '#2a6ac8', '#f0c030', '#1a1a1a', '#3ab0a0', '#e85a8a'][(i + seed) % 6]; c.beginPath(); if (i % 2) c.arc(W * (0.2 + 0.6 * hash(i, seed)), H * (0.2 + 0.6 * hash(i, seed + 1)), 18 + 30 * hash(i, seed + 2), 0, 7); else c.fillRect(W * hash(i, seed + 3) * 0.7, H * hash(i, seed + 4) * 0.7, 30 + 60 * hash(i, seed + 5), 20 + 40 * hash(i, seed + 6)); c.fill(); }
      c.strokeStyle = '#2a2a2a'; c.lineWidth = 12; c.strokeRect(0, 0, W, H); }, w, h, -5.78, y, z, PI / 2);
    textPlane(g, (c, W, H) => { c.fillStyle = '#f4f0e8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a1a1a'; c.lineWidth = 8; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(W * 0.1, H * (0.2 + i * 0.15)); c.bezierCurveTo(W * 0.4, H * (0.1 + i * 0.15), W * 0.6, H * (0.4 + i * 0.1), W * 0.9, H * (0.2 + i * 0.15)); c.stroke(); } c.fillStyle = '#e8323a'; c.beginPath(); c.arc(W * 0.7, H * 0.3, 30, 0, 7); c.fill(); c.lineWidth = 12; c.strokeRect(0, 0, W, H); }, 0.9, 1.1, 1.6, 1.7, -5.48, 0);
    // the waste bin (wire mesh, black) by Schneider's armchair
    OF.bin = new THREE.Group(); OF.bin.position.set(1.45, 0, -2.05); g.add(OF.bin);
    { const wm = std('#ffffff', { map: tex(64, 64, (c, W, H) => { c.fillStyle = '#2a2a2e'; c.fillRect(0, 0, W, H); c.fillStyle = '#6a6a70'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) c.fillRect(i * 8 + 2, j * 8 + 2, 4, 4); }), side: THREE.DoubleSide }); adx(OF.bin, outline(mesh(new THREE.CylinderGeometry(0.27, 0.22, 0.46, 22, 1, true), wm), 0.004)).position.y = 0.23; OF.bin.add(cylM(0.22, 0.22, 0.01, '#2a2a2e', 0, 0.005, 0, 0.002, 20)); OF.binBalls = []; for (let i = 0; i < 3; i++) { const bb = ball(0.065, '#f4f0e4', 0.09 * Math.cos(i * 2), 0.36, 0.09 * Math.sin(i * 2), 0.003, 8); bb.userData.p0 = bb.position.clone(); OF.bin.add(bb); OF.binBalls.push(bb); } }
    // the door (z 4.6) and a coat stand
    { const dr = new THREE.Group(); dr.position.set(-2.0, 0, 4.48); g.add(dr); dr.add(box(1.0, 2.2, 0.06, std('#6a4a30'), 0, 1.1, 0, 0.006)); dr.add(ball(0.04, '#c8a040', 0.38, 1.05, -0.05, 0.002, 8)); }
  }
  const OW = (x, y, z) => W3('office', x, y, z);


  // ================================================================ set 3: Pixar's story room in Point Richmond (human scale, low ceiling 2.6):
  // cork on the back wall (z -3.5) and the left wall (x -4) covered in storyboard panels of the 1993 cowboy; the cluster of old
  // fax notes on the cork (back wall, right); a low cabinet under it (top 0.95) where the clay maquette stands; the slanted
  // drawing table with its lamp (2.3, 0.6); the whiteboard «ACTO 1 / ACTO 2» (right wall x 4); the fax on a filing cabinet;
  // the table with pizza and Chinese boxes (0, 0.9); the sagging sofa and a pouf (left); the bay window at night (right
  // wall): refinery lights and a freight train; the door (z 3.5) with the «NO MOLESTAR» sign
  const SR = {};
  const NOTE_P = V(1.95, 1.95, -3.44), MAQ_CAB = [1.75, -3.05], DT = [2.4, 0.4];
  {
    const g = G.story, std = (col, o = {}) => toonMat(col, o);
    const wallM = std('#ffffff', { map: rtex(128, 128, speckDraw('#d8ccb4', 4, 0.04), 3, 2) });
    const cork = std('#ffffff', { map: rtex(128, 128, corkDraw, 4, 2) });
    const mk3 = (w, h, d, m, x, y, z) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
    g.add(flat(8.4, 7.4, std('#ffffff', { map: rtex(128, 128, speckDraw('#6a6e78', 13, 0.07), 4, 4) }), 0, 0, 0));
    mk3(8.4, 2.6, 0.2, wallM, 0, 1.3, -3.6); mk3(0.2, 2.6, 7.4, wallM, -4.1, 1.3, 0); mk3(8.4, 2.6, 0.2, wallM, 0, 1.3, 3.6);
    // the right wall with the bay window (z -1.2..1.6, y 0.9..2.2)
    mk3(0.2, 0.9, 7.4, wallM, 4.1, 0.45, 0); mk3(0.2, 0.4, 7.4, wallM, 4.1, 2.4, 0); mk3(0.2, 2.6, 2.3, wallM, 4.1, 1.3, -2.45); mk3(0.2, 2.6, 2.0, wallM, 4.1, 1.3, 2.6);
    { const c = mk3(8.4, 0.1, 7.4, std('#e8e4dc'), 0, 2.65, 0); c.castShadow = false; for (const [x, z] of [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.6], [1.5, 1.6]]) { const l = plane(1.0, 0.5, emis('#fff4e0', 1.1), x, 2.59, z); l.rotation.x = PI / 2; g.add(l); SR.tubes = (SR.tubes || []).concat([l]); } }
    for (const [w, h, x, y, z, ry] of [[7.8, 1.7, 0, 1.45, -3.49, 0], [6.6, 1.7, -3.99, 1.45, 0.0, PI / 2]]) { const p2 = plane(w, h, cork, x, y, z); p2.rotation.y = ry; g.add(p2); const fr = box(w + 0.1, 0.06, 0.06, '#8a6a44', x + (ry ? 0.03 : 0), y + h / 2, z + (ry ? 0 : 0.03), 0.003); fr.rotation.y = ry; g.add(fr); const fr2 = fr.clone(); fr2.position.y = y - h / 2; g.add(fr2); }
    // the storyboard panels: the 1993 cowboy in many poses (kick, push, shout), 4:3 cards with a frame number, pinned; ten
    // canvases drawn once, reused
    const PANELS = [];
    const panelTx = (i, o = {}) => tex(200, 150, (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a1a1a'; c.lineWidth = 3; c.strokeRect(8, 8, W - 16, H - 22);
      c.save(); c.beginPath(); c.rect(8, 8, W - 16, H - 22); c.clip(); const pose = ['kick', 'push', 'shout', 'stand', 'kick', 'shout', 'push', 'stand', 'shout', 'kick'][i % 10];
      c.strokeStyle = 'rgba(40,52,80,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(8, H * 0.68); c.lineTo(W - 8, H * 0.68 + 6 * hash(i, 3)); c.stroke();
      cowArt(c, W * (0.36 + 0.1 * hash(i, 2)), H * 0.3, H * 0.085, { ink: true, pose, k: 0.7, mood: o.mood || 'bad', pick: true, wash: hash(i, 5) > 0.55 });
      if (pose === 'push') astroArt(c, W * 0.74, H * 0.4, H * 0.065, { ink: true, rot: -0.6, scared: true });
      if (pose === 'shout') { c.font = `900 ${H * 0.1}px ${CH}`; c.fillStyle = '#c8202a'; c.textAlign = 'center'; c.fillText('¡#@!!', W * 0.78, H * 0.22); }
      c.restore(); c.font = `700 ${H * 0.08}px ${FONT}`; c.fillStyle = '#5a5a5a'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(`SEC ${12 + (i % 7)} · ${(i * 7) % 90 + 3}`, 12, H - 7); });
    for (let i = 0; i < 10; i++) PANELS.push(std('#ffffff', { map: panelTx(i) }));
    SR.pins = [];
    const pin = (P2, ry) => { const p2 = ball(0.018, ['#e8323a', '#2a6ac8', '#f0c030', '#3ab05a'][SR.pins.length % 4], P2.x, P2.y, P2.z, 0.002, 8); g.add(p2); SR.pins.push(p2); return p2; };
    // back wall: 3 rows x 8 (minus the space of the fax cluster at the right, x 1.2..3.2 top two rows), left wall: 3 rows x 7
    SR.panelList = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const x = -3.5 + k * 0.82, y = 2.0 - r * 0.55; if (x > 1.0 && x < 3.3 && r < 2) continue; const m = plane(0.62, 0.465, PANELS[(r * 9 + k) % 10], x, y, -3.47); if (SR.panelList.length === 8) SR.panelMat = PANELS[(r * 9 + k) % 10]; m.rotation.z = 0.04 * (hash(r * 9 + k, 3) - 0.5); g.add(m); pin(V(x, y + 0.2, -3.45)); SR.panelList.push(m); }
    for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) { const z = -2.9 + k * 0.8, y = 2.0 - r * 0.55; const m = plane(0.62, 0.465, PANELS[(r * 8 + k + 3) % 10], -3.97, y, z); SR.PANELS = PANELS; m.rotation.y = PI / 2; m.rotation.z = 0.04 * (hash(r * 8 + k, 5) - 0.5); g.add(m); pin(V(-3.95, y + 0.2, z)); }
    // the fax cluster: thermal paper notes, curled, on the cork (x 1.3..3.1, y 1.6..2.25); the note that falls is a prop
    const faxTx = (i) => tex(128, 160, (c, W, H) => { c.fillStyle = '#f2eedc'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a3a3a'; c.font = `700 ${H * 0.06}px ${MONO}`; c.textAlign = 'left'; c.fillText('DISNEY · FAX', 8, 16); c.fillRect(8, 22, W - 16, 2);
      for (let k = 0; k < 9; k++) c.fillRect(8, 34 + k * 12, (W - 16) * (0.4 + 0.6 * hash(i * 9 + k, 3)), 4); });
    for (let i = 0; i < 9; i++) { const x = 1.4 + (i % 4) * 0.45 + 0.05 * hash(i, 2), y = 2.2 - Math.floor(i / 4) * 0.36 - 0.05 * hash(i, 3); const m = plane(0.32, 0.4, std('#ffffff', { map: faxTx(i), side: THREE.DoubleSide }), x, y - 0.1, -3.44 + 0.005 * i); m.rotation.z = 0.12 * (hash(i, 4) - 0.5); g.add(m); pin(V(x, y + 0.08, -3.43)); }
    SR.noteTx = tex(256, 320, (c, W, H) => { c.fillStyle = '#f2eedc'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a3a3a'; c.font = `700 ${H * 0.05}px ${MONO}`; c.textAlign = 'left'; c.fillText('DISNEY · FAX · 1993', 14, 26); c.fillRect(14, 36, W - 28, 3);
      for (let k = 0; k < 3; k++) c.fillRect(14, 54 + k * 16, (W - 28) * (0.5 + 0.4 * hash(k, 9)), 5);
      c.save(); c.translate(W / 2, H * 0.58); c.rotate(-0.1); marker(c, 'MÁS', 0, -H * 0.09, H * 0.15, 1, '#d8202a', { center: true }); marker(c, 'ATREVIDO', 0, H * 0.07, H * 0.13, 1, '#d8202a', { center: true }); c.restore();
      marker(c, '— J. K.', W * 0.52, H * 0.88, H * 0.09, 1, '#d8202a'); });
    SR.note = prop(new THREE.Group()); { const geo = new THREE.PlaneGeometry(0.34, 0.425, 6, 8); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, -0.03 * Math.cos(pa.getY(i) * 6)); geo.computeVertexNormals(); SR.note.add(mesh(geo, std('#ffffff', { map: SR.noteTx, side: THREE.DoubleSide }), { cast: true })); }
    // the cabinet under the cork (the maquette's place), a mug of pencils, a reel of tape on it
    g.add(box(2.0, 0.95, 0.5, std('#7a5a3e'), MAQ_CAB[0], 0.475, MAQ_CAB[1], 0.008)); g.add(box(2.04, 0.04, 0.54, std('#5a3e28'), MAQ_CAB[0], 0.97, MAQ_CAB[1], 0.004));
    g.add(cylM(0.05, 0.045, 0.12, '#e8e0cc', MAQ_CAB[0] - 0.65, 1.05, MAQ_CAB[1] + 0.05, 0.003, 12)); for (let i = 0; i < 4; i++) { const pc = cylM(0.006, 0.006, 0.18, ['#e8b84a', '#c84a3a', '#2a5a8a', '#3a7a5a'][i], MAQ_CAB[0] - 0.65 + 0.015 * Math.cos(i * 2), 1.14, MAQ_CAB[1] + 0.05 + 0.015 * Math.sin(i * 2), 0.002, 5); pc.rotation.z = 0.15 * (i - 1.5); g.add(pc); }
    // the slanted drawing table (a white board on a tilted top), the lamp, the panel being redrawn (live canvas), pencils
    const dt = new THREE.Group(); dt.position.set(DT[0], 0, DT[1]); dt.rotation.y = -PI / 2 + 0.25; g.add(dt); SR.dt = dt;
    for (const [x, z] of [[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.35], [0.55, 0.35]]) dt.add(box(0.05, 0.85, 0.05, std('#c8ccd4'), x, 0.42, z, 0.003));
    const top = new THREE.Group(); top.position.set(0, 0.92, 0); top.rotation.x = 0.32; dt.add(top); SR.dtTop = top; top.add(box(1.3, 0.04, 0.9, std('#f4f2ec'), 0, 0, 0, 0.005)); top.add(box(1.3, 0.04, 0.04, std('#8a8e96'), 0, 0.03, 0.45, 0.003));
    SR.redraw = dyn(400, 300); SR.redrawM = std('#ffffff', { map: SR.redraw.tex }); { const pp = plane(0.62, 0.465, SR.redrawM, -0.1, 0.024, -0.02); pp.rotation.x = -PI / 2; top.add(pp); SR.redrawP = pp; }
    { const L = K.lamp(dt, { kind: 'desk', x: 0.55, y: 0.95, z: -0.35, shade: '#c8322a', color: '#ffe0a8', power: 1.2, glowShade: false, light: false }); L.group.rotation.y = -0.6; SR.dtLamp = L; }
    { const tb2 = new THREE.Group(); tb2.position.set(DT[0] + 0.52, 0, DT[1] - 0.22); tb2.rotation.y = dt.rotation.y; g.add(tb2); SR.taboret = tb2; tb2.add(box(0.36, 1.03, 0.36, std('#c8ccd4'), 0, 0.515, 0, 0.005)); for (let i = 0; i < 3; i++) tb2.add(box(0.01, 0.01, 0.3, '#8a8e96', 0.185, 0.25 + i * 0.3, 0, 0)); tb2.add(box(0.38, 0.03, 0.38, std('#a8acb4'), 0, 1.045, 0, 0.003)); }
    SR.eraser = prop(new THREE.Group()); SR.eraser.add(box(0.17, 0.045, 0.075, std('#f28aa8'), 0, 0, 0, 0.003)); SR.eraser.add(box(0.06, 0.047, 0.077, std('#4a6ac8'), -0.05, 0.0, 0, 0));
    SR.pencil = prop(new THREE.Group()); { const pc = cylM(0.007, 0.007, 0.17, '#f0c030', 0, 0.085, 0, 0.002, 6); SR.pencil.add(pc); const tip = mesh(new THREE.ConeGeometry(0.007, 0.025, 6), std('#e8c8a0')); tip.position.y = -0.012; tip.rotation.x = PI; SR.pencil.add(tip); SR.pencil.add(ball(0.0035, '#2a2a2a', 0, -0.025, 0, 0, 6)); }
    // the whiteboard (right wall): «ACTO 1 / ACTO 2» and arrows
    textPlane(g, (c, W, H) => { c.fillStyle = '#f8f8f6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#9a9ea6'; c.lineWidth = 10; c.strokeRect(0, 0, W, H); marker(c, 'ACTO 1', W * 0.08, H * 0.18, H * 0.11, 1, '#2a4ab8'); marker(c, 'ACTO 2', W * 0.55, H * 0.18, H * 0.11, 1, '#2a4ab8');
      c.strokeStyle = '#2a4ab8'; c.lineWidth = 4; c.beginPath(); c.moveTo(W * 0.5, H * 0.08); c.lineTo(W * 0.5, H * 0.92); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(W * 0.08, H * (0.36 + i * 0.13)); c.lineTo(W * (0.25 + 0.2 * hash(i, 3)), H * (0.36 + i * 0.13)); c.stroke(); c.beginPath(); c.moveTo(W * 0.56, H * (0.36 + i * 0.13)); c.lineTo(W * (0.7 + 0.2 * hash(i, 4)), H * (0.36 + i * 0.13)); c.stroke(); }
      c.strokeStyle = '#d8202a'; c.lineWidth = 5; c.beginPath(); c.arc(W * 0.8, H * 0.62, 34, 0, 7); c.stroke(); marker(c, '¿?', W * 0.76, H * 0.63, H * 0.1, 1, '#d8202a'); }, 1.5, 0.95, 3.98, 1.55, 2.4, -PI / 2);
    // the fax machine on the filing cabinet (front right corner)
    { const fc = new THREE.Group(); fc.position.set(3.55, 0, -2.95); g.add(fc); fc.add(box(0.5, 1.0, 0.6, std('#8a8e86'), 0, 0.5, 0, 0.006)); for (let i = 0; i < 3; i++) fc.add(box(0.36, 0.02, 0.02, '#5a5e56', 0, 0.25 + i * 0.3, 0.31, 0)); fc.add(box(0.42, 0.14, 0.36, std('#e8e4d8'), 0, 1.07, 0, 0.005)); fc.add(box(0.3, 0.01, 0.2, std('#f4f0e4'), 0, 1.15, -0.05, 0.002)); SR.faxLed = emis('#40e060', 1.2); const ld = mesh(new THREE.SphereGeometry(0.012, 6, 5), SR.faxLed); ld.position.set(0.15, 1.12, 0.18); fc.add(ld); }
    // the table: pizza boxes (open and shut), Chinese takeaway boxes with chopsticks, mugs, scripts
    const tb = new THREE.Group(); tb.position.set(-0.4, 0, 0.9); g.add(tb); SR.table = tb;
    tb.add(box(1.9, 0.05, 0.95, std('#d8c8a8'), 0, 0.74, 0, 0.006)); for (const [x, z] of [[-0.85, -0.4], [0.85, -0.4], [-0.85, 0.4], [0.85, 0.4]]) tb.add(cylM(0.025, 0.025, 0.74, '#8a8e96', x, 0.37, z, 0.003, 8));
    const pizzaTx = tex(128, 128, (c, W, H) => { c.fillStyle = '#d89a4a'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.47, 0, 7); c.fill(); c.fillStyle = '#e8b84a'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.4, 0, 7); c.fill(); c.fillStyle = '#c83a2a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(W / 2 + Math.cos(i * 2.3) * 30 * hash(i, 2), H / 2 + Math.sin(i * 2.3) * 30 * hash(i, 3), 7, 0, 7); c.fill(); } c.strokeStyle = 'rgba(120,70,20,0.6)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(W / 2, H / 2); c.lineTo(W / 2 + Math.cos(i * PI / 4) * W * 0.47, H / 2 + Math.sin(i * PI / 4) * W * 0.47); c.stroke(); } });
    SR.pizzaM = std('#ffffff', { map: pizzaTx });
    const pbox = (x, z, open, ry) => { const b = new THREE.Group(); b.position.set(x, 0.765, z); b.rotation.y = ry; tb.add(b); b.add(box(0.46, 0.05, 0.46, std('#efe6d2'), 0, 0.025, 0, 0.004)); if (open) { const pz = plane(0.42, 0.42, SR.pizzaM, 0, 0.052, 0); pz.rotation.x = -PI / 2; b.add(pz); const lid = box(0.46, 0.46, 0.012, std('#efe6d2'), 0, 0.27, -0.24, 0.004); lid.rotation.x = 0.15; b.add(lid); } else textPlane(b, (c, W, H) => { c.fillStyle = '#efe6d2'; c.fillRect(0, 0, W, H); fitLetter(c, 'PIZZA', W / 2, H * 0.5, W * 0.7, H * 0.25, '#c8322a', SERIF); }, 0.4, 0.4, 0, 0.052, 0).rotation.x = -PI / 2; return b; };
    SR.pboxes = [pbox(-0.5, -0.1, true, 0.2), pbox(0.1, 0.15, false, -0.1)];
    for (const [x, z] of [[0.6, -0.2], [0.75, 0.15]]) { const cb = new THREE.Group(); cb.position.set(x, 0.765, z); tb.add(cb); const m = mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.12, 4), std('#f8f6f0')); m.rotation.y = PI / 4; m.position.y = 0.06; cb.add(outline(m, 0.003)); cb.add(box(0.07, 0.02, 0.003, '#c8322a', 0, 0.07, 0.05, 0)); const ch = tube(V(0.0, 0.1, 0.0), V(0.05, 0.28, 0.02), 0.004, '#d8c090', 0.001); cb.add(ch); }
    for (const [x, z, col] of [[-0.05, -0.35, '#f4f0e4'], [0.35, 0.35, '#2a6ac8'], [-0.8, 0.3, '#e8b84a']]) tb.add(cylM(0.045, 0.04, 0.1, col, x, 0.815, z, 0.003, 12));
    SR.mugs = [V(-0.05, 0.87, -0.35), V(0.35, 0.87, 0.35), V(-0.8, 0.87, 0.3)];
    // the sagging sofa (left), the pouf
    { const sf = new THREE.Group(); sf.position.set(-3.3, 0, 1.8); sf.rotation.y = PI / 2; g.add(sf); const cl = std('#8a6a4a'); sf.add(rbox(2.0, 0.28, 0.8, 0.1, cl, 0, 0.26, 0, 0.008)); sf.add(rbox(2.0, 0.6, 0.22, 0.1, cl, 0, 0.6, -0.36, 0.008)); for (const sx of [-1, 1]) sf.add(rbox(0.2, 0.46, 0.8, 0.08, cl, sx * 0.92, 0.4, 0, 0.008)); adx(sf, rbox(0.9, 0.12, 0.6, 0.05, '#7a5a3a', -0.45, 0.42, 0.05, 0.006)).rotation.z = -0.08; adx(sf, rbox(0.9, 0.12, 0.6, 0.05, '#7a5a3a', 0.45, 0.4, 0.05, 0.006)).rotation.z = 0.06; }
    g.add(cylM(0.36, 0.38, 0.4, '#c8503a', -1.6, 0.2, 2.6, 0.006, 18));
    // the bay window at night: the dark bay, the refinery lights blinking on the far shore, a freight train crossing (1993);
    // day in 1996 (the same backdrop, the sky changes)
    SR.bay = dyn(512, 256); SR.bayM = new THREE.MeshBasicMaterial({ map: SR.bay.tex, toneMapped: false, fog: false }); { const bp = plane(9, 4.5, SR.bayM, 9.5, 1.8, 0.2); bp.rotation.y = -PI / 2; g.add(bp); }
    SR.bayAt = (t, night) => SR.bay.draw(`${night ? 1 : 0}|${Math.floor(t * 12)}`, (c, W, H) => { const gd = c.createLinearGradient(0, 0, 0, H); if (night) { gd.addColorStop(0, '#0a1028'); gd.addColorStop(0.55, '#1a2448'); gd.addColorStop(0.6, '#0c1430'); gd.addColorStop(1, '#060a18'); } else { gd.addColorStop(0, '#6aa8e0'); gd.addColorStop(0.55, '#cfe4f0'); gd.addColorStop(0.6, '#5a8ab0'); gd.addColorStop(1, '#3a6a90'); }
      c.fillStyle = gd; c.fillRect(0, 0, W, H); c.fillStyle = night ? '#141a2a' : '#8a8a80'; c.beginPath(); c.moveTo(0, H * 0.56); for (let x = 0; x <= W; x += 20) c.lineTo(x, H * (0.5 + 0.03 * Math.sin(x * 0.03))); c.lineTo(W, H * 0.6); c.lineTo(0, H * 0.6); c.fill();
      for (let i = 0; i < 6; i++) { const x = W * (0.15 + 0.13 * i), h = H * (0.08 + 0.1 * hash(i, 2)); c.fillStyle = night ? '#1a2030' : '#9a968a'; c.fillRect(x, H * 0.56 - h, 10, h); if (night) { const on = Math.sin(t * (2 + i) + i * 3) > 0; c.fillStyle = on ? '#ff5a3a' : '#5a2a2a'; c.beginPath(); c.arc(x + 5, H * 0.56 - h - 3, 3, 0, 7); c.fill(); } }
      if (night) for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,${180 + 60 * hash(i, 4)},120,${0.5 + 0.5 * Math.sin(t * 3 + i)})`; c.fillRect(W * hash(i, 5), H * (0.5 + 0.06 * hash(i, 6)), 3, 3); c.fillStyle = 'rgba(255,200,120,0.2)'; c.fillRect(W * hash(i, 5), H * (0.62 + 0.3 * hash(i, 7)), 2, 8); }
      // the freight train on the near shore: boxcars sliding left to right
      const tx = ((t * 120) % (W * 2)) - W * 0.8; for (let k = 0; k < 9; k++) { const x = tx - k * 64; if (x < -70 || x > W) continue; c.fillStyle = ['#5a3a2a', '#3a4a5a', '#6a4a2a'][k % 3]; c.fillRect(x, H * 0.66, 58, 22); if (night) { c.fillStyle = 'rgba(255,220,150,0.6)'; c.fillRect(x + 4, H * 0.66 + 4, 6, 4); } }
      c.fillStyle = night ? '#ffe8a0' : '#f0f0f0'; if (night) { c.beginPath(); c.arc(W * 0.82, H * 0.14, 10, 0, 7); c.fill(); } });
    { const wf = new THREE.Group(); wf.position.set(4.12, 0, 0.2); g.add(wf); for (const [w, h, y, z] of [[0.12, 0.08, 0.9, 0], [0.12, 0.08, 2.2, 0], [0.12, 1.4, 1.55, -1.4], [0.12, 1.4, 1.55, 1.4], [0.12, 1.4, 1.55, 0]]) wf.add(box(0.12, h, z === 0 && h > 1 ? 0.06 : w === 0.12 && h < 1 ? 2.86 : 0.08, std('#f0ece4'), 0, y, z, 0.004)); }
    // the door (z 3.5) with its sign: «NO MOLESTAR» (red) on one face, «PASE» (green) on the other: it flips in «lock»
    { const dr = new THREE.Group(); dr.position.set(1.4, 0, 3.48); g.add(dr); SR.door = dr; const hinge = new THREE.Group(); hinge.position.set(-0.5, 0, 0); dr.add(hinge); SR.doorHinge = hinge; hinge.add(box(1.0, 2.15, 0.06, std('#9a7a54'), 0.5, 1.075, 0, 0.006)); hinge.add(ball(0.04, '#c8c8c8', 0.88, 1.02, -0.06, 0.002, 8));
      SR.sign = new THREE.Group(); SR.sign.position.set(0.5, 1.6, -0.05); hinge.add(SR.sign); SR.sign.add(box(0.42, 0.22, 0.01, std('#2a2a2a'), 0, 0, 0, 0.002));
      const s1 = textPlane(SR.sign, signDraw('NO MOLESTAR', '#d8202a', '#ffffff'), 0.4, 0.2, 0, 0, -0.008, PI); const s2 = textPlane(SR.sign, signDraw('PASE', '#2fae5a', '#ffffff'), 0.4, 0.2, 0, 0, 0.008, 0); void s1; void s2;
      SR.key = prop(new THREE.Group()); SR.key.add(cylM(0.006, 0.006, 0.07, '#d8b040', 0, 0.035, 0, 0.001, 6)); adx(SR.key, mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 12), std('#d8b040'))).position.y = 0.085; }
    // 1996: balloons, the TV on a stand (a live canvas: the ceremony, «MEJOR GUION ORIGINAL» and the four names)
    SR.y96 = new THREE.Group(); g.add(SR.y96);
    SR.balloons = []; for (let i = 0; i < 9; i++) { const b = new THREE.Group(); b.position.set(-3 + 6.4 * hash(i, 2), 2.25 + 0.2 * hash(i, 3), -3.0 + 5.6 * hash(i, 4)); SR.y96.add(b); b.add(ball(0.17, ['#e8323a', '#f0c030', '#3ab0e8', '#3ab05a', '#e85a8a'][i % 5], 0, 0, 0, 0.005, 14)); b.children[0].scale.y = 1.18; b.add(tube(V(0, -0.2, 0), V(0, -0.9, 0), 0.003, '#f4f0e4', 0)); SR.balloons.push(b); }
    { const bn = textPlane(SR.y96, (c, W, H) => { c.fillStyle = '#f8f2e0'; c.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { c.fillStyle = ['#e8323a', '#f0c030', '#3ab0e8', '#3ab05a'][i % 4]; c.beginPath(); c.moveTo(i * W / 14, 0); c.lineTo((i + 1) * W / 14, 0); c.lineTo((i + 0.5) * W / 14, H * 0.35); c.fill(); } fitLetter(c, '¡¡ENHORABUENA, EQUIPO!!', W / 2, H * 0.68, W * 0.9, H * 0.36, '#c8322a', CH); }, 3.2, 0.5, -0.6, 2.25, -3.42, 0); SR.banner = bn; }
    const tv96 = new THREE.Group(); tv96.position.set(2.9, 0, -1.6); tv96.rotation.y = -PI / 2 - 0.45; SR.y96.add(tv96); SR.tv96 = tv96;
    tv96.add(box(0.6, 0.6, 0.5, std('#2a2a2e'), 0, 0.3, 0, 0.006)); tv96.add(box(0.78, 0.6, 0.55, std('#2e2e34'), 0, 0.9, 0, 0.008));
    SR.osc = dyn(320, 240); SR.oscM = new THREE.MeshBasicMaterial({ map: SR.osc.tex, toneMapped: false }); { const sc = plane(0.62, 0.465, SR.oscM, 0, 0.92, 0.28); tv96.add(sc); }
    SR.oscAt = (t, k) => SR.osc.draw(`${Math.floor(t * 10)}|${k > 0.5 ? 1 : 0}`, (c, W, H) => { const gd = c.createRadialGradient(W / 2, H * 0.3, 10, W / 2, H / 2, W * 0.7); gd.addColorStop(0, '#5a3a8a'); gd.addColorStop(1, '#14102a'); c.fillStyle = gd; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 7; i++) { c.fillStyle = `rgba(255,220,140,${0.15 + 0.15 * Math.sin(t * 4 + i)})`; c.beginPath(); c.moveTo(W * (0.1 + 0.13 * i), 0); c.lineTo(W * (0.05 + 0.13 * i), H); c.lineTo(W * (0.15 + 0.13 * i), H); c.fill(); }
      c.fillStyle = '#e8c050'; c.beginPath(); c.ellipse(W * 0.5, H * 0.36, 14, 34, 0, 0, 7); c.fill(); c.beginPath(); c.arc(W * 0.5, H * 0.2, 10, 0, 7); c.fill(); c.fillRect(W * 0.5 - 16, H * 0.5, 32, 10);
      c.fillStyle = 'rgba(0,0,0,0.7)'; c.fillRect(0, H * 0.62, W, H * 0.38); fitLetter(c, 'MEJOR GUION ORIGINAL', W / 2, H * 0.7, W * 0.9, H * 0.08, '#ffd43b', CH);
      if (k > 0.5) { const names = ['J. LASSETER · A. STANTON', 'J. WHEDON · J. COHEN', 'A. SOKOLOW']; names.forEach((n, i) => fitLetter(c, n, W / 2, H * (0.8 + i * 0.065), W * 0.9, H * 0.055, '#ffffff', FONT, 700)); }
      crtOver(c, W, H, t); });
    SR.ledM = emis('#ff3a2a', 1); { const ld = mesh(new THREE.SphereGeometry(0.012, 6, 5), SR.ledM); ld.position.set(0.32, 0.66, 0.28); tv96.add(ld); }
  }
  const SW = (x, y, z) => W3('story', x, y, z);

  // ================================================================ set 4: the recording room in Los Angeles (1994): light wood slat walls,
  // an orange carpet, music stands, the ribbon mic on a boom (0, 1.7, 0), the director on a stool, the technician at his cart
  // with the DAT recorder, the tower of DAT tapes «1993» next to the big bin
  const ST = {};
  const MIC = V(0, 1.68, -0.1), DAT_T = [1.7, -0.9], BIN_P = [1.55, 0.25];
  {
    const g = G.studio, std = (col, o = {}) => toonMat(col, o);
    const slat = std('#ffffff', { map: rtex(128, 128, (c, W, H) => { c.fillStyle = '#d8b480'; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(60,30,10,0.55)'; c.fillRect(i * W / 8, 0, 4, H); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(i * W / 8 + 5, 0, 3, H); } c.fillStyle = 'rgba(120,70,30,0.15)'; for (let i = 0; i < 20; i++) c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 2, 20); }, 4, 1) });
    const mk3 = (w, h, d, m, x, y, z) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
    g.add(flat(9, 9, std('#ffffff', { map: rtex(128, 128, speckDraw('#d8702a', 17, 0.08), 6, 6) }), 0, 0, 0));
    mk3(9, 3.2, 0.2, slat, 0, 1.6, -3.6); mk3(0.2, 3.2, 9, slat, -4.2, 1.6, 0); mk3(0.2, 3.2, 9, slat, 4.2, 1.6, 0); mk3(9, 3.2, 0.2, slat, 0, 1.6, 4.4);
    { const c = mk3(9, 0.1, 9, std('#e8e0d0'), 0, 3.2, 0); c.castShadow = false; }
    // acoustic panels (dark blue foam squares) and the control-room window (dark glass, a warm glow behind)
    for (let i = 0; i < 4; i++) g.add(box(1.0, 1.0, 0.1, std('#2a3a6a'), -3.0 + i * 1.3, 2.2, -3.48, 0.006));
    g.add(box(2.4, 1.0, 0.1, std('#3a2a1e'), 2.4, 1.7, -3.49, 0.006)); g.add(plane(2.2, 0.85, new THREE.MeshBasicMaterial({ color: '#3a3020', toneMapped: false }), 2.4, 1.7, -3.43)); g.add(glowSpr(g, '#ffb060', 1.2, 2.0, 1.75, -3.4, 0.35));
    g.add(plane(0.36, 0.14, emis('#ff3020', 0.4), 0.0, 2.85, -3.47)); ST.onAir = g.children[g.children.length - 1];
    // the ribbon mic on a boom stand (a chrome capsule with slots, a shock mount), the pop screen
    { const st = new THREE.Group(); st.position.set(-0.9, 0, -0.6); g.add(st); ST.stand = st; st.add(cylM(0.04, 0.04, 1.75, '#2a2a2e', 0, 0.875, 0, 0.004, 8)); for (let i = 0; i < 3; i++) { const lg = box(0.5, 0.04, 0.04, '#2a2a2e', 0.22 * Math.cos(i * 2.1), 0.03, 0.22 * Math.sin(i * 2.1), 0.003); lg.rotation.y = -i * 2.1; st.add(lg); }
      st.add(tube(V(0, 1.75, 0), V(0.9, 1.78, 0.5), 0.02, '#2a2a2e', 0.003)); }
    ST.mic = new THREE.Group(); ST.mic.position.copy(MIC); g.add(ST.mic);
    { const cap = outline(mesh(new THREE.CapsuleGeometry(0.07, 0.16, 6, 16), std('#d8dce4')), 0.005); ST.mic.add(cap); for (let i = 0; i < 6; i++) ST.mic.add(box(0.15, 0.006, 0.006, '#2a2a2e', 0, -0.08 + i * 0.032, 0.07, 0));
      ST.mic.add(mesh(new THREE.TorusGeometry(0.12, 0.008, 6, 20), std('#2a2a2e'))); ST.mic.children[ST.mic.children.length - 1].rotation.y = PI / 2;
      const pop = mesh(new THREE.CircleGeometry(0.13, 20), new THREE.MeshBasicMaterial({ color: '#202024', transparent: true, opacity: 0.45, side: THREE.DoubleSide })); pop.position.set(0, 0.02, 0.22); ST.mic.add(pop); adx(ST.mic, mesh(new THREE.TorusGeometry(0.13, 0.008, 6, 20), std('#2a2a2e'))).position.set(0, 0.02, 0.22); }
    // music stands (one with the script and the clay maquette on its ledge), a stack of stands in the corner, a stool for the
    // director, cables on the carpet
    const mstand = (x, z, ry, h = 1.15) => { const s2 = new THREE.Group(); s2.position.set(x, 0, z); s2.rotation.y = ry; g.add(s2); s2.add(cylM(0.015, 0.015, h, '#2a2a2e', 0, h / 2, 0, 0.003, 6)); for (let i = 0; i < 3; i++) { const lg = box(0.35, 0.02, 0.02, '#2a2a2e', 0.15 * Math.cos(i * 2.1), 0.02, 0.15 * Math.sin(i * 2.1), 0.002); lg.rotation.y = -i * 2.1; s2.add(lg); }
      const dk = box(0.55, 0.4, 0.02, '#2a2a2e', 0, h + 0.15, 0.02, 0.003); dk.rotation.x = -0.35; s2.add(dk); return s2; };
    ST.ms = mstand(0.05, 0.55, PI + 0.1); { const sc2 = textPlane(ST.ms, (c, W, H) => { c.fillStyle = '#f8f6ee'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2a2a'; c.font = `700 ${H * 0.07}px ${MONO}`; c.textAlign = 'left'; c.fillText('WOODY', W * 0.4, H * 0.12); for (let k = 0; k < 8; k++) c.fillRect(W * 0.12, H * (0.22 + k * 0.08), W * (0.5 + 0.3 * hash(k, 2)), 4); }, 0.4, 0.3, 0, 1.32, 0.04); sc2.rotation.x = -0.35; ST.ms.add(box(0.5, 0.03, 0.1, '#2a2a2e', 0, 1.13, 0.08, 0.002)); }
    for (let i = 0; i < 4; i++) { const s2 = mstand(-3.5 + i * 0.08, -3.0 + i * 0.05, 0.3, 1.0); s2.rotation.z = 0.05; }
    { const stl = new THREE.Group(); stl.position.set(-1.6, 0, 1.0); g.add(stl); ST.stool = stl; stl.add(cylM(0.22, 0.22, 0.06, '#c8322a', 0, 0.78, 0, 0.004, 16)); for (let i = 0; i < 4; i++) { const lg = cylM(0.015, 0.02, 0.78, '#8a8e96', 0.15 * Math.cos(i * PI / 2), 0.39, 0.15 * Math.sin(i * PI / 2), 0.002, 6); lg.rotation.set(0.15 * Math.sin(i * PI / 2), 0, -0.15 * Math.cos(i * PI / 2)); stl.add(lg); } }
    for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k < 8; k++) pts.push(V(-0.9 + k * 0.35 + 0.1 * Math.sin(k + i), 0.015, -0.4 + i * 0.3 + 0.2 * Math.sin(k * 1.3 + i))); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.012, 5), std('#1a1a1a'), { cast: false })); }
    // the technician's cart: the DAT recorder (slim black, an amber display, the red REC lamp), a small mixer with faders
    { const ct = new THREE.Group(); ct.position.set(DAT_T[0], 0, DAT_T[1]); ct.rotation.y = -0.5; g.add(ct); ST.cart = ct; for (const [x, z] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]]) ct.add(cylM(0.015, 0.015, 0.85, '#c8ccd4', x, 0.43, z, 0.002, 6)); for (const y of [0.85, 0.3]) ct.add(box(0.88, 0.03, 0.56, std('#3a3e46'), 0, y, 0, 0.004));
      ct.add(box(0.5, 0.09, 0.32, std('#1a1a1e'), -0.12, 0.91, 0, 0.004)); ST.datD = dyn(128, 32); const dd = plane(0.16, 0.04, new THREE.MeshBasicMaterial({ map: ST.datD.tex, toneMapped: false }), -0.22, 0.92, 0.161); ct.add(dd);
      ST.recM = emis('#ff2a1a', 0.3); const rl = mesh(new THREE.SphereGeometry(0.014, 8, 6), ST.recM); rl.position.set(0.05, 0.93, 0.162); ct.add(rl);
      ct.add(box(0.3, 0.05, 0.3, std('#5a5e66'), 0.26, 0.89, 0, 0.003)); for (let i = 0; i < 5; i++) ct.add(box(0.012, 0.03, 0.04, '#e8e2d4', 0.17 + i * 0.045, 0.925, 0.03 * Math.sin(i * 2), 0)); }
    ST.datAt = (t, rec) => ST.datD.draw(`${rec ? 1 : 0}|${Math.floor(t * 4)}`, (c, W, H) => { c.fillStyle = '#1a1206'; c.fillRect(0, 0, W, H); c.font = `700 ${H * 0.7}px ${MONO}`; c.fillStyle = rec ? '#ffb030' : '#7a5a20'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(rec ? `REC 0${Math.floor(t / 60) % 10}:${String(Math.floor(t) % 60).padStart(2, '0')}` : '-- : --', W / 2, H / 2); });
    // the DAT tapes «1993» (small cassettes) stacked in a tower on a crate; the big grey bin
    ST.datTx = tex(64, 48, (c, W, H) => { c.fillStyle = '#2a2a2e'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f0e4'; c.fillRect(4, 6, W - 8, H * 0.5); marker(c, '1993', W / 2, H * 0.32, H * 0.3, 1, '#d8202a', { center: true }); });
    ST.datM = std('#ffffff', { map: ST.datTx });
    g.add(box(0.5, 0.4, 0.4, std('#8a6a44'), BIN_P[0] + 0.55, 0.2, BIN_P[1] - 0.35, 0.005));
    ST.tapes = []; for (let i = 0; i < 16; i++) { const tp = prop(new THREE.Group()); tp.add(box(0.2, 0.045, 0.14, ST.datM, 0, 0, 0, 0.003)); tp.userData.i = i; ST.tapes.push(tp); }
    ST.bin = new THREE.Group(); ST.bin.position.set(BIN_P[0], 0, BIN_P[1]); g.add(ST.bin); adx(ST.bin, outline(mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.7, 22, 1, true), std('#6a7078', { side: THREE.DoubleSide })), 0.006)).position.y = 0.35; ST.bin.add(cylM(0.36, 0.36, 0.04, '#5a6068', 0, 0.7, 0, 0.004, 22)); ST.bin.add(cylM(0.28, 0.28, 0.01, '#2a2a2e', 0, 0.01, 0, 0, 22));
    // the ribbons of tape that unwind through the air (thin brown curves, built per frame)
    ST.ribbons = []; for (let i = 0; i < 4; i++) { const m = prop(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.1, 0.1, 0), V(0.2, 0, 0)]), 24, 0.006, 4), std('#5a3a1e'), { cast: false })); ST.ribbons.push(m); }
    // practical light: a warm pendant over the mic
    { const L = K.lamp(g, { kind: 'pendant', x: 0, y: 2.9, z: -0.1, shade: '#2a2a2e', color: '#ffd8a0', power: 4, drop: 0.3, light: { intensity: 1.8, distance: 6 } }); ST.lamp = L; }
  }
  const TW = (x, y, z) => W3('studio', x, y, z);

  // ================================================================ set 5: the mall atrium (November 1995): terrazzo, crossing escalators,
  // a fountain, neon, shopfronts, the multiplex box office upstairs, the hanging banner «TOY STORY · HOY», Thanksgiving
  // decorations (paper turkeys, leaves), balloons
  const MA = {};
  {
    const g = G.mall, std = (col, o = {}) => toonMat(col, o);
    g.add(flat(40, 40, std('#ffffff', { map: rtex(256, 256, (c, W, H) => { c.fillStyle = '#e8e0d0'; c.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { c.fillStyle = ['#c8503a', '#3a6a8a', '#8a8a80', '#d8a84a'][i % 4]; c.globalAlpha = 0.5; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 3, 3); } c.globalAlpha = 1; c.strokeStyle = '#a89a84'; c.lineWidth = 3; c.strokeRect(0, 0, W, H); }, 10, 10) }), 0, 0, 0));
    // upper gallery floor (y 5) with a glass balustrade, along the back (z -6..-12), the shops on both floors
    g.add(box(40, 0.5, 7, std('#e8e2d4'), 0, 4.95, -9.5, 0.01)); g.add(box(40, 1.1, 0.08, new THREE.MeshBasicMaterial({ color: '#cfe6ee', transparent: true, opacity: 0.35 }), 0, 5.75, -6.0, 0.006)); g.add(box(40, 0.1, 0.14, std('#c8ccd4'), 0, 6.3, -6.0, 0.004));
    g.add(box(40, 12, 0.4, std('#d8d0c0'), 0, 6, -13.2, 0));
    const shop = (x, y, z, w, name, col, sign) => { const s2 = new THREE.Group(); s2.position.set(x, y, z); g.add(s2); s2.add(box(w, 3.6, 0.3, std(col), 0, 1.8, 0, 0.008)); s2.add(plane(w - 0.6, 2.6, new THREE.MeshBasicMaterial({ color: '#f8e8c8', toneMapped: false }), 0, 1.4, 0.16));
      for (let i = 0; i < 5; i++) s2.add(box(0.5, 0.8 + 0.6 * hash(i + x, 2), 0.3, ['#e8323a', '#3ab0e8', '#f0c030', '#3ab05a', '#a050c8'][i % 5], -w / 2 + 0.8 + i * (w - 1.6) / 4, 0.6, 0.35, 0.005));
      const nm = textPlane(s2, (c, W, H) => { c.fillStyle = '#1a1a2a'; c.fillRect(0, 0, W, H); c.shadowColor = sign; c.shadowBlur = 18; fitLetter(c, name, W / 2, H / 2 + 2, W * 0.86, H * 0.66, sign, CH); }, w * 0.8, 0.7, 0, 3.25, 0.17, 0, 256, true); nm.userData.neon = true; return s2; };
    shop(-12, 0, -13.0, 7, 'JUGUETES', '#e8d8b8', '#ff5aa0'); shop(-4, 0, -13.0, 6, 'DISCOS', '#d8e0e8', '#5ae8ff'); shop(12, 0, -13.0, 7, 'DEPORTES', '#e8e0d0', '#ffe05a');
    shop(-12, 5.2, -13.0, 7, 'MODA 95', '#e0d8e8', '#ff8a3a'); shop(12, 5.2, -13.0, 7, 'VIDEOJUEGOS', '#d8e8d8', '#8aff5a');
    // the multiplex upstairs: the box office with a marquee of bulbs and posters (our own drawings: the cowboy, the astronaut)
    { const mx = new THREE.Group(); mx.position.set(1.5, 5.2, -12.9); g.add(mx); MA.mx = mx; mx.add(box(9, 4.2, 0.3, std('#2a1a3a'), 0, 2.1, 0, 0.01));
      MA.bulbs = []; for (let i = 0; i < 26; i++) { const x = -4.2 + (i % 13) * 0.7, y = i < 13 ? 3.95 : 2.9; const bm = new THREE.MeshBasicMaterial({ color: '#ffe8a0', toneMapped: false }); const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), bm, { cast: false }); b.position.set(x, y, 0.2); mx.add(b); MA.bulbs.push(bm); }
      textPlane(mx, (c, W, H) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, W, H); fitLetter(c, 'MULTICINES', W / 2, H / 2 + 2, W * 0.9, H * 0.6, '#c8202a', CH); }, 8, 0.7, 0, 3.42, 0.17, 0, 256, true);
      for (const [x, who] of [[-2.8, 'cow'], [2.8, 'astro']]) textPlane(mx, (c, W, H) => { c.fillStyle = who === 'cow' ? '#f0c040' : '#3ab0e8'; c.fillRect(0, 0, W, H); if (who === 'cow') cowArt(c, W * 0.5, H * 0.32, W * 0.13, { pose: 'thumbs', mood: 'good' }); else astroArt(c, W * 0.5, H * 0.36, W * 0.12, { arms: 1 }); c.fillStyle = '#111'; c.fillRect(0, H * 0.86, W, H * 0.14); fitLetter(c, 'HOY', W / 2, H * 0.93, W * 0.6, H * 0.1, '#ffd43b', CH); }, 1.6, 2.3, x, 1.35, 0.17, 0, 256);
      mx.add(box(3, 1.2, 0.6, std('#c8322a'), 0, 0.6, 0.5, 0.008)); }
    // the hanging banner «TOY STORY · HOY» (no logo: our lettering, a wood-yellow ribbon, drawn cowboy hat)
    MA.banner = new THREE.Group(); MA.banner.position.set(-2.8, 9.5, -4); g.add(MA.banner);
    MA.banner.add(textPlane(MA.banner, (c, W, H) => { c.fillStyle = '#2a6ac8'; c.fillRect(0, 0, W, H); c.fillStyle = '#f0c030'; c.fillRect(0, 0, W, H * 0.08); c.fillRect(0, H * 0.92, W, H * 0.08); chLetter(c, 'TOY STORY', W / 2, H * 0.42, W * 0.86, H * 0.36, '#ffd43b', 0.12); fitLetter(c, 'HOY · MULTICINES', W / 2, H * 0.76, W * 0.7, H * 0.16, '#ffffff', CH); }, 7, 2.2, 0, 0, 0, 0, 512));
    for (const s2 of [-1, 1]) MA.banner.add(tube(V(s2 * 3.3, 1.1, 0), V(s2 * 3.3, 4, 0), 0.02, '#2a2a2e', 0));
    // the escalators: two crossing ramps (steps as a texture that scrolls), metal sides, black handrails
    MA.steps = [];
    const esc = (x, dir) => { const e = new THREE.Group(); e.position.set(x, 0, -3.0); g.add(e); const L = 9.6, ang = Math.atan2(5, 8);
      const stTx = rtex(64, 64, (c, W, H) => { c.fillStyle = '#5a5e66'; c.fillRect(0, 0, W, H); c.fillStyle = '#8a8e96'; for (let i = 0; i < 8; i++) c.fillRect(0, i * 8, W, 3); c.fillStyle = '#f0c030'; c.fillRect(0, 0, 4, H); c.fillRect(W - 4, 0, 4, H); }, 1, 10);
      const ramp = plane(1.4, L, std('#ffffff', { map: stTx }), 0, 0, 0); ramp.rotation.x = -PI / 2 + ang * dir; ramp.position.set(0, 2.5, 0); ramp.rotation.order = 'YXZ'; e.add(ramp); MA.steps.push(stTx);
      for (const sx of [-0.8, 0.8]) { const side = box(0.12, 1.1, L, std('#7e828a'), sx, 2.9, 0, 0.006); side.rotation.x = ang * dir; e.add(side); const hr = box(0.14, 0.08, L, std('#1a1a1a'), sx, 3.5, 0, 0.003); hr.rotation.x = ang * dir; e.add(hr); } return e; };
    MA.esc1 = esc(-5.0, 1); MA.esc2 = esc(-2.8, -1);
    // the fountain (a round basin, three jets as animated sprites), planters with palms
    { const fn = new THREE.Group(); fn.position.set(4.5, 0, 1.0); g.add(fn); MA.fountain = fn; fn.add(cylM(2.2, 2.3, 0.6, '#d8d0c0', 0, 0.3, 0, 0.01, 32)); fn.add(cylM(2.0, 2.0, 0.05, new THREE.MeshBasicMaterial({ color: '#58b8e0', toneMapped: false }), 0, 0.56, 0, 0, 32)); fn.add(cylM(0.4, 0.5, 1.0, '#d8d0c0', 0, 0.9, 0, 0.006, 16)); }
    for (const [x, z] of [[-9, 2], [10, -1]]) { const pl = new THREE.Group(); pl.position.set(x, 0, z); g.add(pl); pl.add(box(1.4, 0.8, 1.4, std('#8a6a4a'), 0, 0.4, 0, 0.008)); pl.add(cylM(0.1, 0.14, 3.2, '#6a5a44', 0, 2.2, 0, 0.004, 8)); for (let i = 0; i < 7; i++) { const lf = outline(mesh(new THREE.SphereGeometry(0.6, 10, 8), std('#3e7a3a')), 0.006); lf.scale.set(1.8, 0.3, 0.6); lf.position.set(Math.cos(i * 0.9) * 0.8, 3.7, Math.sin(i * 0.9) * 0.8); lf.rotation.y = -i * 0.9; lf.rotation.z = -0.4; pl.add(lf); } }
    // Thanksgiving: paper leaves garlands, a big paper turkey on a pillar; the glass roof (bright)
    for (let i = 0; i < 18; i++) { const lf = ball(0.18, ['#e8803a', '#c8502a', '#e8b83a'][i % 3], -12 + i * 1.4, 7.2 + 0.4 * Math.sin(i * 1.2), -6.05, 0.004, 6); lf.scale.set(1, 0.5, 0.2); g.add(lf); }
    for (const [tx, ty, tz, ts] of [[9.5, 2.4, -5.8, 2.4], [-7.6, 6.75, -5.95, 1.7], [0.9, 6.75, -5.95, 1.7], [-7.4, 1.3, -1.4, 1.4]]) textPlane(g, (c, W, H) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, W, H); for (let i = 0; i < 7; i++) { c.fillStyle = ['#c8502a', '#e8b83a', '#8a5a2a', '#e8803a', '#3a7a3a', '#c8322a', '#e8b83a'][i]; c.beginPath(); c.ellipse(W * 0.5 + Math.cos(PI + i * PI / 6) * W * 0.3, H * 0.55 + Math.sin(PI + i * PI / 6) * H * 0.3, W * 0.12, H * 0.22, PI / 2 + i * PI / 6, 0, 7); c.fill(); }
      c.fillStyle = '#8a5a2a'; c.beginPath(); c.arc(W * 0.5, H * 0.6, W * 0.2, 0, 7); c.fill(); c.beginPath(); c.arc(W * 0.5, H * 0.36, W * 0.1, 0, 7); c.fill(); c.fillStyle = '#c8322a'; c.beginPath(); c.ellipse(W * 0.53, H * 0.42, 6, 14, 0, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(W * 0.48, H * 0.34, 4, 0, 7); c.fill(); }, ts, ts, tx, ty, tz, 0);
    { const roof = plane(40, 22, new THREE.MeshBasicMaterial({ color: '#e8f4ff', toneMapped: false, side: THREE.DoubleSide }), 0, 12, -2); roof.rotation.x = PI / 2; g.add(roof); for (let i = 0; i < 10; i++) g.add(box(0.2, 0.3, 22, std('#c8ccd4'), -18 + i * 4, 11.8, -2, 0)); }
    for (const [x, y, z, r] of [[-6.4, 0, 1.7, 0.3], [-6.9, 0, 1.2, 0.22], [-6.2, 0, 0.9, 0.18], [-1.6, 0, 1.6, 0.26], [-1.2, 0, 2.1, 0.2], [-6.5, 5.2, -6.4, 0.24], [-2.0, 5.2, -6.4, 0.2], [2.6, 5.2, -6.4, 0.26]]) {
      const pk = ball(r, '#e8742a', x, y + r * 0.8, z, 0.005, 14); pk.scale.set(1.25, 0.85, 1.25); g.add(pk); g.add(cylM(0.025, 0.035, r * 0.5, '#5a7a2a', x, y + r * 1.6, z, 0.003, 6)); }
    MA.shoppers = []; for (const [x, y, z, sc, col, skin, dir, sp] of [[-8.4, 5.2, -7.3, 1, '#3a6aa8', '#e8c4a0', 1, 0.5], [-7.8, 5.2, -7.3, 0.62, '#e8b83a', '#e8c4a0', 1, 0.5], [-3.8, 5.2, -7.6, 1.05, '#8a3a5a', '#c89870', -1, 0.4],
      [-3.2, 5.2, -7.6, 0.6, '#3ab05a', '#c89870', -1, 0.4], [-2.8, 5.2, -7.6, 0.55, '#e85a8a', '#c89870', -1, 0.4], [2.6, 5.2, -7.9, 1, '#5a4a8a', '#a87050', 1, 0.3], [3.2, 5.2, -7.9, 0.64, '#e8742a', '#a87050', 1, 0.3],
      [-9.0, 0, -1.0, 1, '#4a8a7a', '#e8c4a0', 1, 0.6], [-8.4, 0, -1.0, 0.6, '#d84a3a', '#e8c4a0', 1, 0.6], [1.2, 0, -1.6, 1.02, '#7a5a3a', '#d8b090', -1, 0.45], [0.6, 0, -1.6, 0.58, '#3a8ae8', '#d8b090', -1, 0.45]]) {
      const f = new THREE.Group(); f.position.set(x, y, z); g.add(f);
      for (const lx of [-0.12, 0.12]) f.add(cylM(0.08 * sc, 0.07 * sc, 0.8 * sc, '#2a3040', lx * sc, 0.4 * sc, 0, 0.004, 8));
      f.add(cylM(0.27 * sc, 0.24 * sc, 0.8 * sc, col, 0, 1.2 * sc, 0, 0.005, 12)); f.add(ball(0.3 * sc, skin, 0, 1.92 * sc, 0, 0.005, 14));
      f.userData = { x0: x, y0: y, dir, sp }; MA.shoppers.push(f); }
    MA.balloons = []; for (let i = 0; i < 8; i++) { const b = prop(new THREE.Group()); b.add(ball(0.24, ['#e8323a', '#f0c030', '#3ab0e8', '#3ab05a', '#e85a8a'][i % 5], 0, 0, 0, 0.006, 14)); b.children[0].scale.y = 1.2; b.add(tube(V(0, -0.28, 0), V(0, -1.3, 0), 0.004, '#f4f0e4', 0)); MA.balloons.push(b); }
  }
  const MW = (x, y, z) => W3('mall', x, y, z);

  // ================================================================ set 6: the box-office board «EE. UU. · 1995» (toy scale: the toy cowboy rides
  // the token): a tall wooden board with ten slots (n.º 1 at the top), the tokens are wooden plaques with invented titles;
  // a marquee of bulbs round the board; a dark red curtain behind
  const BD = {};
  const SLOT_Y = (n) => 2.0 + (10 - n) * 2.2;   // the top of slot n (1..10)
  {
    const g = G.board, std = (col, o = {}) => toonMat(col, o);
    g.add(plane(60, 50, std('#ffffff', { map: rtex(128, 64, (c, W, H) => { c.fillStyle = '#6a1a22'; c.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { const gd = c.createLinearGradient(i * W / 16, 0, (i + 1) * W / 16, 0); gd.addColorStop(0, 'rgba(0,0,0,0.35)'); gd.addColorStop(0.5, 'rgba(255,255,255,0.08)'); gd.addColorStop(1, 'rgba(0,0,0,0.35)'); c.fillStyle = gd; c.fillRect(i * W / 16, 0, W / 16, H); } }, 3, 1) }), 0, 14, -6));
    g.add(flat(60, 30, std('#3a2a22'), 0, 0, 0));
    const wood = std('#ffffff', { map: rtex(128, 128, woodDraw('#c8904a', 'rgba(80,40,10,0.4)', 6), 2, 6) });
    g.add(box(14, 25, 0.6, wood, 0, 12.5, -1.0, 0.02));
    textPlane(g, (c, W, H) => { c.fillStyle = '#1a2a4a'; c.fillRect(0, 0, W, H); chLetter(c, 'EE. UU. · 1995', W / 2, H * 0.4, W * 0.9, H * 0.42, '#ffd43b', 0.1); fitLetter(c, 'TAQUILLA DEL AÑO', W / 2, H * 0.78, W * 0.6, H * 0.18, '#ffffff', CH); }, 11, 2.4, 0, 25.6, -0.6, 0, 512);
    for (let n = 1; n <= 10; n++) { const y = SLOT_Y(n); g.add(box(12.5, 0.2, 0.9, std('#6a4024'), 0.5, y - 1.95, -0.4, 0.01));
      textPlane(g, (c, W, H) => { c.fillStyle = n === 1 ? '#f0c030' : '#e8dcc0'; c.beginPath(); c.arc(W / 2, H / 2, W * 0.45, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2a1a0e'; c.stroke(); letter(c, `${n}`, W / 2, H / 2 + 4, H * 0.55, '#2a1a0e', CH); }, 1.3, 1.3, -6.0, y - 1.0, -0.68, 0, 128); }
    BD.bulbs = []; for (let i = 0; i < 40; i++) { const side = i < 20 ? -1 : 1, y = 1.0 + (i % 20) * 1.25; const bm = new THREE.MeshBasicMaterial({ color: '#ffe8a0', toneMapped: false }); const b = mesh(new THREE.SphereGeometry(0.16, 10, 8), bm, { cast: false }); b.position.set(side * 7.3, y, -0.6); g.add(b); BD.bulbs.push(bm); }
    const TITLES = ['EL REY DEL RÍO', 'HURACÁN 3', 'AGENTE DOBLE', 'NOCHE DE ROBOTS', 'LA ISLA GIGANTE', 'CORAZÓN DE ACERO', 'SUPERNOVA', 'LOS MAPACHES', 'PLANETA BOXEO'];
    const token = (title, col, fg) => { const t2 = prop(new THREE.Group()); t2.add(box(9.6, 1.7, 0.5, std(col), 0, 0, 0, 0.012)); textPlane(t2, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16); fitLetter(c, title, W / 2, H / 2 + 3, W * 0.86, H * 0.6, fg, CH); }, 9.3, 1.5, 0, 0, 0.26, 0, 512); return t2; };
    BD.toks = TITLES.map((s2, i) => token(s2, ['#e8dcc0', '#d8c8a8', '#e0d4b8'][i % 3], '#3a2414'));
    BD.ts = token('TOY STORY', '#2a6ac8', '#ffd43b');
  }
  const BW = (x, y, z) => W3('board', x, y, z);


  // ================================================================ time helpers, toy props
  let NOW = 0;
  const TLW = ctx.tl.words || [], nw = (x) => String(x).toLowerCase().replace(/[¡!¿?.,;:…"«»*]/g, '');
  const wAt = (text, after = 0) => TLW.find((w) => w.start >= after - 1e-6 && nw(w.text) === nw(text)) || { start: after, end: after };
  const ws = (text, after) => wAt(text, after).start, we = (text, after) => wAt(text, after).end;
  const cueT = (name) => { const q = (ctx.tl.cues || []).find((x) => x.name === 'cam' && String(x.arg).replace(/[!~^|]$/, '') === name); return q ? q.t : 0; };
  const cam = (fn, cuts = []) => Object.assign(fn, { meta: null, cutTimes: () => cuts });
  const vel = (f, t, h = 0.02) => (f(t + h) - f(t - h)) / (2 * h);
  const dim = (m, k) => { const mt = m.material || m; if (!mt.userData.c0) mt.userData.c0 = mt.color.clone(); mt.color.copy(mt.userData.c0).multiplyScalar(k); };
  const mouthW = (c) => { c.root.updateMatrixWorld(true); return c.head.localToWorld(V(0, -0.24, 0.29)); };
  // a toss: from p0 with velocity v (per s), gravity g, one bounce on floorY and a slide to rest; spin w (rad/s per axis) that
  // settles flat (multiples of pi/2) after the landing. Returns { p, r: Euler, landed, a1 (time of the landing) }
  const toss = (a, p0, v, o = {}) => { const g = o.g ?? 20, fy = o.floor ?? 0, w = o.w || [0, 0, 0], e = o.bounce ?? 0.32;
    const a1 = (v.y + Math.sqrt(v.y * v.y + 2 * g * Math.max(0, p0.y - fy))) / g;
    if (a <= 0) return { p: p0.clone(), r: new THREE.Euler(0, 0, 0), landed: false, a1 };
    if (a < a1) return { p: V(p0.x + v.x * a, p0.y + v.y * a - 0.5 * g * a * a, p0.z + v.z * a), r: new THREE.Euler(w[0] * a, w[1] * a, w[2] * a), landed: false, a1 };
    const b = a - a1, vy1 = Math.abs(v.y - g * a1) * e, fr = 0.18, slide = fr * (1 - Math.exp(-b / fr)) * (o.slide ?? 0.5);
    const p1 = V(p0.x + v.x * a1, fy, p0.z + v.z * a1), hb = Math.max(0, vy1 * b - 0.5 * g * b * b);
    const r1 = w.map((x) => x * a1), q = PI / 2, rs = r1.map((x) => lerp(x + x / Math.max(1e-6, a1) * Math.min(b, 0.15) * 0.4, Math.round(x / q) * q, smooth(clamp01(b / 0.32))));
    return { p: V(p1.x + v.x * slide, fy + hb, p1.z + v.z * slide), r: new THREE.Euler(rs[0], rs[1], rs[2]), landed: true, a1 }; };

  const ELE = mkElephant(), BEAR = mkBear(), JACK = mkJack(), DUCK = mkDuck();
  for (const T of [ELE, BEAR, JACK, DUCK]) prop(T.g);
  ELE.reset = () => { ELE.body.position.set(0, 0.72, 0); ELE.body.rotation.set(0, 0, 0); ELE.head.rotation.set(0, 0, 0); ELE.trunk.rotation.set(0, 0, 0); ELE.cap.position.copy(ELE.capRest); ELE.cap.rotation.set(0, 0, -0.15); ELE.cap.visible = true; ELE.legs.forEach((L) => L.rotation.set(0, 0, 0)); ELE.key.rotation.set(0, 0, 0); };
  BEAR.reset = () => { BEAR.body.position.set(0, 0.45, 0); BEAR.body.rotation.set(0, 0, 0); BEAR.head.rotation.set(0, 0, 0); BEAR.arms.forEach((a, i) => a.rotation.set(0, 0, (i ? -1 : 1) * 0.35)); BEAR.legs.forEach((l) => l.rotation.set(0, 0, 0)); BEAR.g.visible = false; };
  JACK.reset = () => { JACK.lid.rotation.set(0, 0, 0); JACK.pop(0); JACK.crank.rotation.set(0, 0, 0); JACK.head.rotation.set(0, 0, 0); };
  DUCK.reset = () => { DUCK.head.rotation.set(0, 0, 0); DUCK.head.position.set(0.25, 0.55, 0); };
  const BLOCKS = Array.from({ length: 8 }, (_, i) => { const b = prop(new THREE.Group()); b.add(mkBlock(i)); return b; });
  // the paper cone (a megaphone: newspaper rolled, a red band), the harmonica (tin and red wood), the red spotted handkerchief,
  // the marble, the pencil box (1994), the quilt bump (the bear under the quilt), the tower of tapes etc. are props
  const CONE = prop(new THREE.Group()); { const m = outline(mesh(new THREE.CylinderGeometry(0.26, 0.045, 0.72, 22, 1, true), toonMat('#ffffff', { side: THREE.DoubleSide, map: tex(128, 64, (c, W, H) => { c.fillStyle = '#efe8d4'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(60,60,60,0.5)'; for (let i = 0; i < 12; i++) c.fillRect(6 + (i % 4) * 30, 6 + Math.floor(i / 4) * 18, 24, 3); c.fillStyle = '#c8322a'; c.fillRect(0, H * 0.8, W, H * 0.12); }) })), 0.008); CONE.add(m); }
  const HARM = prop(new THREE.Group()); { HARM.add(box(0.3, 0.07, 0.08, '#c8ccd4', 0, 0, 0, 0.004)); HARM.add(box(0.28, 0.05, 0.082, '#b8322a', 0, 0, 0, 0)); for (let i = 0; i < 6; i++) HARM.add(box(0.025, 0.02, 0.01, '#1a1a1a', -0.11 + i * 0.044, 0, 0.042, 0)); }
  const HANKY = prop(new THREE.Group()); { const geo = new THREE.PlaneGeometry(1.1, 0.8, 6, 4); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.06 * Math.sin(pa.getX(i) * 5) * Math.cos(pa.getY(i) * 4)); geo.computeVertexNormals();
    HANKY.add(mesh(geo, toonMat('#ffffff', { side: THREE.DoubleSide, map: tex(64, 64, (c, W, H) => { c.fillStyle = '#c8322a'; c.fillRect(0, 0, W, H); c.fillStyle = '#f8f2e8'; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(6 + i * 13 + (j % 2) * 6, 6 + j * 13, 3, 0, 7); c.fill(); } }) }), { cast: true })); }
  const MARBLE = prop(new THREE.Group()); { MARBLE.add(ball(0.13, new THREE.MeshToonMaterial({ color: '#58b8e8', gradientMap: toonMat('#fff').gradientMap, transparent: true, opacity: 0.85 }), 0, 0, 0, 0.004, 16)); MARBLE.add(ball(0.06, '#f0c030', 0.02, 0.0, 0.03, 0, 10)); MARBLE.add(ball(0.03, '#ffffff', -0.05, 0.06, 0.09, 0, 6)); }
  const PBOX = prop(new THREE.Group()); { PBOX.add(box(1.6, 0.6, 0.9, toonMat('#ffffff', { map: tex(128, 64, (c, W, H) => { c.fillStyle = '#c8904a'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8b84a'; c.fillRect(0, H * 0.4, W, H * 0.2); c.strokeStyle = 'rgba(60,30,10,0.5)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, i * 11); c.lineTo(W, i * 11 + 4); c.stroke(); } }) }), 0, 0.3, 0, 0.01)); PBOX.add(box(1.64, 0.08, 0.94, '#a8743a', 0, 0.62, 0, 0.008)); }
  const BUMP = prop(new THREE.Group()); { const m = mesh(new THREE.SphereGeometry(0.75, 20, 12, 0, PI * 2, 0, PI / 2), RM.quiltM); m.scale.set(1, 0.85, 1.25); BUMP.add(outline(m, 0.008)); }
  const CLAYNOTE = SR.note;
  const DATS = ST.tapes;
  // a tall mug for the execs, a pad held, the candy
  const PAD = prop(new THREE.Group()); PAD.add(box(0.22, 0.012, 0.3, '#f8e070', 0, 0, 0, 0.003));
  const MUG = prop(new THREE.Group()); MUG.add(cylM(0.045, 0.04, 0.1, '#f4f0e4', 0, 0, 0, 0.003, 12)); adx(MUG, mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), toonMat('#f4f0e4'))).position.set(0.05, 0, 0);
  const PIZZA = Array.from({ length: 6 }, () => { const p2 = prop(new THREE.Group()); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.16, 0.05); sh.quadraticCurveTo(0.17, 0, 0.16, -0.05); sh.closePath(); const m = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.015, bevelEnabled: false }), SR.pizzaM); m.rotation.x = -PI / 2; p2.add(outline(m, 0.003)); return p2; });
  const PANEL = prop(new THREE.Group()); { PANEL.add(plane(0.62, 0.465, toonMat('#ffffff', { map: SR.redraw.tex, side: THREE.DoubleSide }))); }
  const BALL93 = prop(new THREE.Group()); { const m = outline(mesh(new THREE.IcosahedronGeometry(0.16, 1), toonMat('#fbf8ee')), 0.005); BALL93.add(m); }
  // the kid's doll of our cowboy (the premiere): dollC posed static; the toy traffic light lives in the office

  // ================================================================ sets (lighting)
  const sets = {
    room93: { group: G.room, env: RIG.interior({ night: true, az: 180, el: 26, practical: '#ffc890', exposure: 1.3, hemi: ['#8a9ac8', '#3a2a24', 0.75], sun: ['#b8c8f0', 1.5, RIG.dir(180, 26)], fill: ['#ffd8b0', 0.6, 'cam', -1], rim: ['#b8d0ff', 1.3, 'cam', 1], warm: 0.05, sat: 1.06, fog: ['#2a3048', 30, 130], bg: '#222838', bloom: 0.5, bloomThreshold: 1.0, shadowSize: 30, vig: 0.42 }),
      apply: () => { RM.skyM.map = RM.skies.storm; RM.skyM.needsUpdate = true; RM.out.visible = true; } },
    room94: { group: G.room, env: RIG.interior({ az: 182, el: 30, practical: '#ffe0b0', exposure: 1.12, hemi: ['#fff0dc', '#6a4a34', 0.8], sun: ['#ffe2b8', 2.7, RIG.dir(182, 30)], fill: ['#ffe8d0', 0.45, 'cam', -1], rim: ['#fff0d8', 0.9, 'cam', 1], warm: 0.75, sat: 1.12, fog: ['#e8d0b0', 40, 150], bg: '#e8d0b0', bloom: 0.35, bloomThreshold: 1.2, shadowSize: 30, vig: 0.32 }),
      apply: () => { RM.skyM.map = RM.skies.day; RM.skyM.needsUpdate = true; } },
    roomEnd: { group: G.room, env: RIG.interior({ az: 186, el: 11, practical: '#ffc890', exposure: 1.14, hemi: ['#ffd8b8', '#5a3428', 0.7], sun: ['#ffb070', 2.9, RIG.dir(186, 11)], fill: ['#b8c0e8', 0.45, 'cam', -1], rim: ['#ffc080', 1.4, 'cam', 1], warm: 1.1, sat: 1.15, fog: ['#f0b890', 40, 160], bg: '#f0b890', bloom: 0.55, bloomThreshold: 1.0, shadowSize: 30, vig: 0.36 }),
      apply: () => { RM.skyM.map = RM.skies.sunset; RM.skyM.needsUpdate = true; } },
    out93: { group: G.room, env: RIG.overcast({ az: 160, el: 40, exposure: 1.2, hemi: ['#8a98b8', '#2a2a2a', 0.95], sun: ['#c0ccf0', 1.1, RIG.dir(160, 40)], fill: ['#ffd8b0', 0.35, 'cam', -1], rim: ['#c8d8ff', 1.1, 'cam', 1], warm: -0.2, sat: 1.0, fog: ['#3a4258', 30, 120], bg: '#3a4258', vig: 0.42, bloom: 0.5, bloomThreshold: 1.0, shadowSize: 30 }),
      apply: () => { RM.skyM.map = RM.skies.storm; RM.skyM.needsUpdate = true; } },
    outEnd: { group: G.room, env: RIG.golden({ az: -20, el: 12, exposure: 1.12, fog: ['#f0b890', 40, 160], bg: '#f0b890', shadowSize: 30, vig: 0.34 }),
      apply: () => { RM.skyM.map = RM.skies.sunset; RM.skyM.needsUpdate = true; } },
    office93: { group: G.office, env: RIG.interior({ night: true, az: 90, el: 14, practical: '#ffd8a0', exposure: 1.12, hemi: ['#7a84b0', '#2a2420', 0.5], sun: ['#c8d8ff', 0.7, RIG.dir(90, 14)], fill: ['#9ab8ff', 0.5, 'cam', -1], rim: ['#ffe8c8', 1.3, 'cam', 1], warm: 0.0, sat: 1.04, fog: ['#1e2232', 10, 40], bg: '#1e2232', bloom: 0.6, bloomThreshold: 1.1, shadowSize: 10, vig: 0.46 }),
      apply: () => { OF.blinds(0.06); OF.outside.material.color.setRGB(0.24, 0.29, 0.44); OF.ceilM.color.copy(OF.ceilM.userData.c).multiplyScalar(0.3); } },
    office94: { group: G.office, env: RIG.interior({ az: 90, el: 30, practical: '#fff0d8', exposure: 1.1, hemi: ['#fff4e4', '#6a5a48', 1.0], sun: ['#fff0d0', 2.4, RIG.dir(90, 30)], fill: ['#fff0e0', 0.45, 'cam', -1], rim: ['#ffffff', 0.9, 'cam', 1], warm: 0.55, sat: 1.12, fog: ['#e8dcc8', 14, 60], bg: '#e8dcc8', bloom: 0.4, bloomThreshold: 1.1, shadowSize: 10, vig: 0.3 }),
      apply: () => { OF.blinds(1); OF.outside.material.color.setScalar(1.0); OF.ceilM.color.copy(OF.ceilM.userData.c); } },
    story93: { group: G.story, env: RIG.interior({ night: true, az: -60, el: 50, practical: '#ffd8a0', exposure: 1.28, hemi: ['#9aa0c0', '#2a2420', 0.8], sun: ['#f0f0ff', 1.2, RIG.dir(-60, 50)], fill: ['#ffd8a8', 0.55, 'cam', -1], rim: ['#a8c8ff', 1.1, 'cam', 1], warm: 0.25, sat: 1.06, fog: ['#181c2c', 10, 40], bg: '#181c2c', bloom: 0.6, bloomThreshold: 0.95, shadowSize: 8, vig: 0.44 }),
      apply: () => { SR.y96.visible = false; } },
    story96: { group: G.story, env: RIG.interior({ az: 90, el: 30, practical: '#fff0d8', exposure: 1.12, hemi: ['#fff4e4', '#6a5a48', 1.0], sun: ['#fff0d0', 2.3, RIG.dir(90, 30)], fill: ['#fff0e0', 0.45, 'cam', -1], rim: ['#ffffff', 0.9, 'cam', 1], warm: 0.55, sat: 1.15, fog: ['#e8dcc8', 14, 60], bg: '#e8dcc8', bloom: 0.4, bloomThreshold: 1.1, shadowSize: 8, vig: 0.3 }),
      apply: () => { SR.y96.visible = true; } },
    studio: { group: G.studio, env: RIG.interior({ az: -40, el: 40, practical: '#ffd8a0', exposure: 1.14, hemi: ['#fff0dc', '#6a4a34', 0.9], sun: ['#fff0d8', 1.8, RIG.dir(-40, 40)], fill: ['#ffe0c0', 0.5, 'cam', -1], rim: ['#ffe8c8', 1.0, 'cam', 1], warm: 0.7, sat: 1.1, fog: ['#d8b890', 14, 50], bg: '#d8b890', bloom: 0.45, bloomThreshold: 1.05, shadowSize: 9, vig: 0.36 }) },
    mall: { group: G.mall, env: RIG.interior({ az: 30, el: 60, practical: '#fff0d8', exposure: 1.1, hemi: ['#f4f8ff', '#8a7a64', 1.05], sun: ['#fff4e0', 2.2, RIG.dir(30, 60)], fill: ['#fff0e0', 0.45, 'cam', -1], rim: ['#ffffff', 0.9, 'cam', 1], warm: 0.45, sat: 1.15, fog: ['#e8e4dc', 20, 90], bg: '#e8e4dc', bloom: 0.5, bloomThreshold: 1.0, shadowSize: 24, vig: 0.3 }) },
    board: { group: G.board, env: RIG.interior({ az: 25, el: 35, practical: '#ffd8a0', exposure: 1.16, hemi: ['#ffe8d0', '#3a2020', 0.8], sun: ['#fff0d8', 2.2, RIG.dir(25, 35)], fill: ['#ffd8b0', 0.5, 'cam', -1], rim: ['#ffd8a8', 1.2, 'cam', 1], warm: 0.6, sat: 1.15, fog: ['#3a1a22', 40, 160], bg: '#3a1a22', bloom: 0.6, bloomThreshold: 0.95, shadowSize: 30, vig: 0.4 }) },
  };

  // ================================================================ the cowboy and the astronaut (helpers)
  // cowAt: the cowboy toy at (x, z) on surface y; o.mode 1 = 1993 (hat down, toothpick chewed), 0 = 1994; o.wink
  const cowAt = (t, set, x, z, o = {}) => { const m = o.mode ?? 1; guy(cow, t, set, x, z, Object.assign({ pose: 'idle', expr: m ? 'smirk' : 'happy', mouth: 0 }, o)); CW.mode(m);
    CW.pick.rotation.set(0.35 + 0.12 * Math.sin(t * 7.3), 0.1 * Math.sin(t * 3.1), -1.2 + 0.18 * Math.sin(t * 5.1 + 1)); fx(cow, { wink: o.wink || 0 }); return cow; };
  const astroAt = (t, set, x, z, o = {}) => { guy(astro, t, set, x, z, Object.assign({ pose: 'idle', expr: 'happy', mouth: 0 }, o)); fx(astro, {}); AS.bulbM.color.set('#ff3a2a').multiplyScalar(0.6 + 1.0 * (Math.sin(t * 9) > 0 ? 1 : 0.2)); return astro; };
  // the reel on the TV (office): mode, k, paused, t
  const reelAt = (t, o) => { const key = `${o.mode}|${q20(o.k ?? 0)}|${o.paused ? 1 : 0}|${Math.floor(t * 24)}`; OF.reel.draw(key, (c, W, H) => reelDraw(c, W, H, { ...o, t })); };
  const vuAt = (t, on) => OF.vu.forEach((nd, i) => { nd.rotation.z = on ? 0.7 - 1.1 * clamp01(0.5 + 0.4 * Math.sin(t * 13 + i * 2) + 0.2 * Math.sin(t * 31 + i)) : 0.75; });
  const keyDown = (i, k) => { OF.keys[i].position.y = 0.26 - 0.03 * k; };
  const TVC = () => OW(2.26, 1.49, -0.56);   // the screen's centre (world)
  const STOPK = () => OW(2.33, 0.8, -0.69);  // the STOP key (world)

  // ================================================================ shots
  const shots = {};
  // ---------------------------------------------------------------- hook (0.05 - 3.68): on top of the toy chest, the cowboy looks at the lens with
  // his toothpick and kicks the block tower down towards it; the other toys cover their heads; the storm through the window
  const COWH = [-3.42, -3.8], TOW = [-2.5, -3.32];
  const BLK0 = Array.from({ length: 7 }, (_, i) => V(TOW[0], RM.LID + BLK * 0.5 + i * BLK, TOW[1]));
  const BLKV = [[1.2, -3.2, 3.4], [0.6, 0.4, 3.0], [0.2, 1.0, 3.4], [-0.2, 1.4, 3.8], [0.4, 1.6, 4.6], [0.9, 1.8, 5.4], [0.3, 2.4, 6.6]];
  const KICK = 0.9;
  const blkT0 = (i) => KICK + 0.02 + (i ? 0.05 + 0.035 * i : 0);
  const blkAt = (i, t) => toss(t - blkT0(i), BLK0[i], V(...BLKV[i]), { g: 22, floor: BLK * 0.5, w: [5 + 3 * hash(i, 2), 2 * hash(i, 3), -3 + 4 * hash(i, 4)] });
  const BLK_LAND = Math.min(...BLK0.map((_, i) => blkT0(i) + blkAt(i, 99).a1));
  const HK0 = aim(RW(-2.95, 3.65, -3.55), { d: 5.0, az: -0.06, el: -0.34, fov: 46, sx: 0.5, sy: 0.5 }), HK1 = aim(RW(-2.95, 3.7, -3.55), { d: 4.6, az: 0.06, el: -0.08, fov: 44, sx: 0.5, sy: 0.47 });
  // «insoportable» (1.97): a cut in to a low-angle medium shot from his right, a slow arc: he laughs at the cowering toys and
  // dusts his shoulder, the duck runs off, the bear hides
  const HK_CUT = 1.97, HK2 = aim(RW(-3.3, 3.35, -3.85), { d: 3.75, az: -0.55, el: -0.15, fov: 46, sx: 0.4, sy: 0.56 }), HK3 = aim(RW(-3.3, 3.4, -3.85), { d: 3.5, az: -0.43, el: -0.17, fov: 46, sx: 0.4, sy: 0.56 });
  shots.hook = { set: 'room93', dof: 'auto', hand: 0.004, focus: () => headW(cow), get motionBlur() { return NOW > 0.85 && NOW < 1.6 ? 0.016 : 0.008; },
    cam: cam((c) => (c.t < HK_CUT ? mixCam(HK0, HK1, smooth(clamp01(c.t / 2.1))) : mixCam(HK2, HK3, smooth(clamp01((c.t - HK_CUT) / 1.71)))), [HK_CUT]),
    act: (c) => { const t = c.t, F0 = c.mark('relampago', 0.05), P0 = c.mark('patada', KICK); c.mark('bloques', BLK_LAND); const TP = c.mark('tapan', 1.75);
      RM.lightning(t, [F0, 2.95], { amt: 30 }); RM.winL.intensity = 2.2; RM.curtainAt(t, 1); RM.lamp.light.intensity = 3; c.key(cow);
      // the cowboy: thumbs in the belt, a crooked grin at the lens; the knee comes up (0.6), the kick (0.9), the follow-through;
      // then he laughs at the cowering toys and dusts his shoulder («insoportable»)
      const ant = sstep(0.55, 0.84, t) * (1 - sstep(KICK, KICK + 0.06, t)), ext = sstep(KICK - 0.05, KICK + 0.03, t) * (1 - sstep(1.2, 1.55, t));
      cowAt(t, 'room', COWH[0], COWH[1], { y: RM.LID, yaw: lerp(1.12, 0.15, sstep(1.95, 2.3, t)), pose: [[0, 'hips'], [1.6, 'point'], [2.5, 'hips']], expr: [[0, 'smirk'], [0.85, 'angry'], [1.1, 'smirk'], [1.75, 'happy'], [2.7, 'smirk']],
        at: t < 0.55 ? HK0.pos : t < 1.6 ? RW(-2.0, 1.0, -1.6) : t < HK_CUT ? RW(-1.0, 0.8, -0.8) : t > 2.55 && t < 2.8 ? RW(-1.85, RM.LID + 1.0, -4.35) : HK3.pos, mouth: t > 1.75 && t < 2.6 ? 0.5 + 0.3 * Math.sin(t * 22) : 0,
        lean: -0.12 * ant + 0.1 * ext, react: [[1.78, 'laugh', { k: 0.9 }]] });
      const L = cow.legs[0]; L.pivot.rotation.x = -0.9 * ant - 1.35 * ext; L.knee.rotation.x = 1.4 * ant + 0.15 * ext;
      if (t < 1.6) thumbsBelt(cow, 1 - sstep(1.45, 1.6, t));
      if (t > 1.6 && t < 2.5) pointAt(cow, -1, RW(-0.8, 0.8, -0.6), sstep(1.6, 1.75, t) * (1 - sstep(2.35, 2.5, t)));
      if (t > 2.45) blendReach(cow, 1, front(cow, 0.15, 0.32, -0.42).add(V(0, 0.03 * Math.sin(t * 20), 0)), sstep(2.45, 2.65, t) * (1 - sstep(3.3, 3.5, t)), { pole: [1, -0.6, 0] });
      // the blocks
      BLOCKS.forEach((b, i) => { if (i >= 7) return; const S = blkAt(i, t); b.visible = true; b.position.copy(RW(S.p.x, S.p.y, S.p.z)); b.rotation.copy(S.r); if (S.landed && t - blkT0(i) - S.a1 < 0.4) puff(t, RW(S.p.x, 0.1, S.p.z), blkT0(i) + S.a1, { kind: 'dust', n: 6, r: 0.5, s: 0.7, op: 0.5, dur: 0.5 }); });
      if (t > KICK) spr('paf', RW(TOW[0] + 0.55, RM.LID + 0.25, TOW[1] + 0.6), 0.75 * popK(t, KICK, 0.16) * (1 - sstep(KICK + 0.45, KICK + 0.6, t)), { top: true, rot: -0.15 });
      // the toys on the floor cover their heads: the bear (arms up), the duck (head down), the elephant (trunk over the eyes)
      const cov = sstep(TP - 0.25, TP, t);
      place(BEAR.g, RW(-1.85, RM.LID, -4.35), -0.35); BEAR.g.visible = true; BEAR.arms.forEach((a, i) => a.rotation.set(-2.6 * cov - 0.2 * (1 - cov), 0, (i ? -1 : 1) * (0.35 + 0.35 * cov))); BEAR.head.rotation.x = 0.35 * cov + 0.05 * Math.sin(t * 30) * cov; BEAR.body.rotation.z = 0.04 * Math.sin(t * 2);
      // the duck: head down, then it waddles off along the lid in little hops (2.1 - 3.3)
      const run = sstep(2.1, 3.3, t), hopD = Math.abs(Math.sin((t - 2.1) * 13)) * (run > 0 && run < 1 ? 1 : 0);
      place(DUCK.g, RW(-4.05 - 1.1 * run, RM.LID + 0.14 * hopD, -4.45 + 0.35 * run), -1.25 - 1.6 * sstep(2.0, 2.2, t)); DUCK.head.rotation.z = -0.9 * cov * (1 - 0.6 * sstep(2.0, 2.2, t)); DUCK.head.position.y = 0.55 - 0.18 * cov; DUCK.g.rotation.z = 0.15 * Math.sin(t * 26) * (run > 0 && run < 1 ? 1 : 0);
      if (t > 2.15 && t < 3.0) spr('cuac', DUCK.g.position.clone().add(V(-0.35, 1.2, 0.1)), 0.42 * popK(t, 2.15, 0.15) * (1 - sstep(2.8, 3.0, t)), { top: true, rot: 0.12 });
      ELE.g.visible = false;
      if (t > TP) for (const [P, k] of [[RW(-1.85, RM.LID + 1.55, -4.35), 0], [DUCK.g.position.clone().add(V(0.1, 1.05, 0)), 1]]) if (!k || t < 2.15) spr(k ? 'excl' : 'q', P.add(V(0, 0.15 * Math.sin((t - TP) * 9), 0)), 0.45 * popK(t, TP + 0.1 * k, 0.2), { top: true });
      // living background: the lamp's light breathes, the globe turns, rain on the window, the oak sways
      c.flicker(RM.lamp.light, 0.06, 3); c.spin(RM.globe, 0.15); c.sway(RM.oak, 0.05, 0.5); rainAt(t, RW(2, 7.5, -9.9), { n: 34, sx: 6, sy: 7, sz: 0.4, op: 0.5, s: 0.5 });
      leavesAt(t, 1);
    },
  };


  // the window leaves (open inwards; wind: 1 the storm, 0.3 a breeze)
  const leavesAt = (t, wind = 1) => RM.leaves.forEach((h, i) => { h.rotation.y = (i ? 1 : -1) * (1.3 - 0.12 * wind * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 2))); });
  const roomLife = (t, c, o = {}) => { const storm = o.storm ?? true; RM.curtainAt(t, o.wind ?? (storm ? 1 : 0.25)); leavesAt(t, storm ? 1 : 0.25); c.sway(RM.oak, storm ? 0.05 : 0.02, 0.5); c.spin(RM.globe, 0.15);
    if (storm) { RM.winL.intensity = 2.2; RM.lamp.light.intensity = 3; c.flicker(RM.lamp.light, 0.06, 3); rainAt(t, RW(2, 7.5, -9.9), { n: 30, sx: 6, sy: 7, sz: 0.4, op: 0.5, s: 0.5 }); }
    else { RM.winL.intensity = 0; RM.lamp.light.intensity = 0; motes(t, RW(2.0, 6, -5), { n: 26, sx: 6, sy: 6, sz: 6, s: 0.09, op: 0.55, v: 0.03 }); }
    c.sway(RM.pend.group, 0.01, 0.3); };

  // ---------------------------------------------------------------- hookb (3.68 - 5.45): it was a TV: the drawn reel of the same kick fills the
  // frame and the camera pulls back fast: Disney's office in the dark, the big tube TV on its cart; Schneider's hand (navy cuff,
  // gold cufflink) comes in and presses STOP: the picture freezes with trembling tracking bars, the cowboy with his leg up
  const HB_P = [1.62, -1.5];
  const HB0 = aim(TVC(), { d: 0.78, az: -PI / 2 + 0.05, el: 0.02, fov: 44, sx: 0.5, sy: 0.5 }), HB1 = aim(TVC().add(V(0, -0.22, 0)), { d: 2.55, az: -PI / 2 + 0.16, el: 0.08, fov: 44, sx: 0.52, sy: 0.42 });
  shots.hookb = { set: 'office93', dof: 'auto', hand: 0.003, focus: () => TVC(), motionBlur: 0.012,
    cam: cam((c) => { const u = c.t - 3.68; return mixCam(HB0, HB1, 0.85 * (1 - Math.pow(1 - clamp01(u / 0.95), 3)) + 0.15 * clamp01(u / 1.77)); }),
    act: (c) => { const t = c.t, SB = c.mark('stopbtn', 4.21), k = clamp01((Math.min(t, SB) - 3.68) / 0.6) * 0.82 + 0.1;
      reelAt(t, { mode: 'kick', k, paused: t >= SB, tc: Math.min(t, SB) }); vuAt(t, t < SB); keyDown(2, pulse(t, SB - 0.03, SB + 0.35, 0.04)); c.key(OF.screen);
      OF.tvL.intensity = 2.2; c.flicker(OF.tvL, 0.25, 9); OF.glowSpr.material.opacity = 0.3;
      // Schneider beside the cart (his head above the frame): the right hand comes in, the finger presses, the hand stays
      guy(schn, t, 'office', HB_P[0], HB_P[1], { yaw: 1.15, pose: 'idle', expr: 'bored', at: TVC() });
      const kr = sstep(3.85, 4.12, t), push = sstep(SB - 0.06, SB, t) * (1 - sstep(SB + 0.25, SB + 0.45, t));
      blendReach(schn, -1, STOPK().add(V(-0.06, 0.07 - 0.03 * push, 0)), kr, { pole: [-0.6, -1, -0.4] }); pointAt(schn, -1, STOPK(), 0);
      sideOf(schn, -1).finger.visible = kr > 0.5;
      if (t > SB) spr('clac', STOPK().add(V(-0.1, 0.32, -0.3)), 0.22 * popK(t, SB, 0.15) * (1 - sstep(SB + 0.5, SB + 0.7, t)), { top: true });
      c.hit(SB, 0.35); motes(t, OW(1.5, 1.4, -0.6), { n: 14, sx: 1.5, sy: 1, sz: 1.5, op: 0.35, col: '#bcd4ff', s: 0.02 }); c.sway(OF.ficus, 0.02, 0.4);
      OF.fish.position.set(0.05, 1.15 + 0.05 * Math.sin(t * 1.3), 0.4 * Math.sin(t * 0.7)); OF.fish.rotation.y = Math.cos(t * 0.7) > 0 ? 0 : PI;
    },
  };

  // ---------------------------------------------------------------- you! (5.45 - 7.21): by the open window, the astronaut puffs out his chest and
  // poses at the storm; behind him the cowboy tiptoes along the desk rubbing his hands. A lateral track from the right
  const DESK = 3.95, SILL = 4.03, ASP = [2.6, -8.95];
  const COW_PATH = [[5.45, 0.55, -7.9], [6.25, 1.3, -7.95], [6.6, 1.55, -7.97]];
  const YOU0 = aim(RW(1.5, 5.1, -8.3), { d: 6.3, az: 0.1, el: 0.06, fov: 42, sx: 0.5, sy: 0.5 }), YOU1 = aim(RW(2.05, 5.1, -8.45), { d: 6.0, az: 0.2, el: 0.08, fov: 42, sx: 0.5, sy: 0.5 });
  shots.you = { set: 'room93', dof: 'auto', hand: 0.003, focus: () => headW(cow), motionBlur: 0.008,
    cam: cam((c) => mixCam(YOU0, YOU1, smooth(clamp01((c.t - 5.45) / 1.76)))),
    act: (c) => { const t = c.t, PO = c.mark('pose', 5.65), FR = c.mark('frota', 6.4); roomLife(t, c, { wind: 0.55 }); RM.lightning(t, [6.95], { amt: 5 }); c.key(cow, astro);
      astroAt(t, 'room', ASP[0], ASP[1], { y: SILL, yaw: 0.32, pose: [[0, 'idle'], [PO, 'hips']], expr: [[0, 'neutral'], [PO, 'happy']], headPitch: -0.22 * sstep(PO, PO + 0.25, t), lean: -0.1 * sstep(PO, PO + 0.25, t), react: [[PO, 'nod', { k: 0.5 }]] });
      AS.lightM.color.set('#fff4a0').multiplyScalar(1.2 + 0.6 * Math.sin(t * 6));
      if (t > PO) sparkle(t, headW(astro).add(V(0.4, 0.5, 0.3)), PO + 0.05, { n: 6, r: 0.5, s: 0.22, dur: 0.6 });
      const Wk = walkPath(t, COW_PATH, { scale: 1 });
      cowAt(t, 'room', null, null, { y: DESK, walk: Wk, pose: 'idle', expr: [[0, 'smirk'], [FR - 0.2, 'happy']], at: mixCam(YOU0, YOU1, 0.6).pos, headPitch: 0.05, lean: 0.12 + 0.06 * Math.sin(t * 9) * (Wk.moving ? 1 : 0), react: [[FR, 'nod', { k: 0.4 }]] });
      cow.root.position.y += 0.06 * Math.abs(Math.sin(t * 9)) * (Wk.moving ? 1 : 0);
      rubHands(cow, t, sstep(FR - 0.3, FR - 0.05, t));
      if (t < FR - 0.3) { for (const s2 of [-1, 1]) blendReach(cow, s2, front(cow, 0.25, (s2 < 0 ? 1 : -1) * 0.3, -0.25), 0.8, { pole: [s2, -0.4, 0] }); }
      if (t > FR) spr('star', mouthW(cow).add(V(0.35, 0.15, 0.2)), 0.2 * popK(t, FR, 0.15) * (1 - sstep(FR + 0.4, FR + 0.6, t)), { top: true });
    },
  };

  // ---------------------------------------------------------------- push (7.21 - 9.14): from outside, low: the cowboy shoves the astronaut out; he
  // flies, hangs a beat in the air (looking at us), and drops into the mud past the lens; up in the window the cowboy dusts his
  // hands and blows his finger-gun: «¡a propósito!»
  const PU_E = 7.45, PU_D = 8.52, PU_L = 8.92, COWP = [1.4, -8.05], COWS = [1.85, -8.95], HOP = [7.74, 7.98], LUNGE = [0.5, -0.45];
  const HANG = V(3.3, 3.7, -11.6), LAND = V(3.5, -2.5, -11.0);
  const flyAt = (t) => { // the astronaut's feet (room coords), world-x tilt and yaw: shoved backwards, a half turn in the air
    const A0 = V(ASP[0], SILL, ASP[1]);
    if (t < PU_E) return { p: A0, r: 0, y: 0.32 };
    if (t < 7.85) { const u = (t - PU_E) / 0.4, e = 1 - Math.pow(1 - u, 2), P2 = A0.clone().lerp(HANG, e); P2.y += 0.9 * Math.sin(e * PI); return { p: P2, r: -0.75 * Math.sin(e * PI * 0.5), y: lerp(0.32, PI - 0.2, e) }; }
    if (t < PU_D) { const u = (t - 7.85) / (PU_D - 7.85); return { p: HANG.clone().add(V(0, 0.1 * Math.sin(u * PI) - 0.1 * u, 0)), r: -0.75 + 0.6 * u, y: PI - 0.2 }; }
    const u = clamp01((t - PU_D) / (PU_L - PU_D)); return { p: V(lerp(HANG.x, LAND.x, u), lerp(HANG.y - 0.1, LAND.y + 1.6, u * u), lerp(HANG.z, LAND.z, u)), r: lerp(-0.15, -(PI - 0.35), u * u), y: PI - 0.2 }; };
  // nearer and a little higher than before: the sill at mid-frame, the two toys a third of the frame, the cowboy beside the
  // astronaut (not behind him); for the drop a crash zoom out and a tilt down: the cowboy on the sill at the top, the «¡PLAF!» below
  const PUSH0 = { pos: RW(2.8, 1.7, -19.5), look: RW(2.45, 4.6, -9.6), fov: 31, roll: -0.025 }, PUSH0b = { pos: RW(2.75, 1.65, -19.2), look: RW(2.4, 4.55, -9.6), fov: 30.5, roll: -0.02 },
    PUSH1 = { pos: RW(2.85, 0.4, -21.5), look: RW(2.7, 0.5, -10.6), fov: 64, roll: 0.01 };
  shots.push = { set: 'out93', cap: 0.85, dof: 'auto', hand: 0.005, focus: () => (NOW < 8.5 ? headW(cow) : headW(astro)), get motionBlur() { return NOW > PU_D - 0.1 ? 0.022 : 0.01; },
    cam: cam((c) => { const A = mixCam(PUSH0, PUSH0b, smooth(clamp01((c.t - 7.21) / 1.25))); return mixCam(A, PUSH1, smooth(clamp01((c.t - 8.47) / 0.45))); }),
    act: (c) => { const t = c.t, E = c.mark('empujon', PU_E), G0 = c.mark('grito', 7.6), L = c.mark('plaf', PU_L); roomLife(t, c); RM.lightning(t, [E - 0.02], { amt: 14 }); c.key(cow, astro);
      // the astronaut: back to us on the sill, the shove (backwards, a half turn), the hang (he looks at us: «¡NO, NO!»), the drop,
      // and head first into the mud, the boots up and kicking
      const F = flyAt(t), air = t >= PU_E, down = t >= L;
      astroAt(t, 'room', ASP[0], ASP[1], { y: SILL, yaw: 0.32, pose: t < E ? 'hips' : 'flail', flail: air ? 1 : 0, expr: t < E ? 'happy' : down ? 'dizzy' : 'shock', at: t > 7.8 && t < PU_D ? PUSH0.pos : null, headPitch: t < E ? -0.2 : 0, mouth: air && !down ? 0.85 : 0.2 });
      if (air) { astro.root.position.copy(RW(F.p.x, F.p.y, F.p.z)); astro.root.rotation.set(F.r, F.y, 0); }
      if (down) { const k2 = t - L; astro.root.position.copy(RW(LAND.x, LAND.y + 1.45 - 0.08 * Math.exp(-k2 * 8), LAND.z)); astro.root.rotation.set(-(PI - 0.3) + 0.06 * Math.sin(k2 * 14) * Math.exp(-k2 * 3), PI - 0.2, 0.05 * Math.sin(k2 * 9));
        astro.legs.forEach((Lg, i) => { Lg.pivot.rotation.x = 0.5 * Math.sin(k2 * 20 + i * PI); Lg.knee.rotation.x = 0.5 + 0.4 * Math.sin(k2 * 20 + i * PI + 1); }); }
      if (t > G0 && t < PU_D + 0.1) spr('no', headW(astro).add(V(-0.9, 0.35, 0.3)), 0.8 * popK(t, G0, 0.18) * (1 - sstep(PU_D, PU_D + 0.1, t)), { top: true, rot: -0.08 });
      if (air && !down) for (let i = 0; i < 3; i++) spr('sweat', headW(astro).add(V(-0.5 - 0.15 * i, 0.45 - 0.2 * i, -0.1)), 0.18, { top: true, rot: 0.4 });
      if (down) { puff(t, RW(LAND.x, -2.2, LAND.z), L, { kind: 'mud', n: 14, r: 1.6, s: 0.9, op: 1, dur: 0.6, up: 1.8 }); spr('plaf', RW(LAND.x - 1.1, 1.5, LAND.z - 0.6), 1.25 * popK(t, L, 0.14), { top: true, rot: -0.1 }); c.hit(L, 0.6);
        // the splash: blobs of mud flung up into the frame from below
        for (let i = 0; i < 10; i++) { const a = t - L, v = V((hash(i, 41) - 0.5) * 6, 14 + 6 * hash(i, 42), (hash(i, 43) - 0.5) * 3); spr('mud', RW(LAND.x + v.x * a, -2.2 + v.y * a - 20 * a * a, LAND.z + v.z * a), 0.6 * (0.7 + 0.5 * hash(i, 44)), { rot: i + a * 6 }); } }
      // the cowboy: hands pulled back (anticipation), the two-handed shove, the dusting of the hands, the finger-gun blown, the wink
      const ant = sstep(7.21, 7.36, t) * (1 - sstep(PU_E - 0.08, PU_E, t)), sh = sstep(PU_E - 0.08, PU_E + 0.02, t) * (1 - sstep(PU_E + 0.22, PU_E + 0.3, t)), gun = sstep(8.1, 8.2, t);
      // beside the astronaut (to his right on screen) he winds up, lunges in diagonally for the shove, then hops onto the sill
      const hp = sstep(HOP[0], HOP[1], t), lg = sstep(PU_E - 0.12, PU_E + 0.02, t), hx = lerp(COWP[0] + LUNGE[0] * lg, COWS[0], hp), hz = lerp(COWP[1] + LUNGE[1] * lg, COWS[1], hp), hy = lerp(DESK, SILL, hp) + 0.55 * Math.sin(PI * hp);
      cowAt(t, 'room', hx, hz, { y: hy, yaw: lerp(yawTo(COWP[0], COWP[1], ASP[0], ASP[1]), PI + 0.13, hp), pose: 'idle', expr: [[0, 'smirk'], [7.3, 'angry'], [7.72, 'smirk'], [8.2, 'happy']], at: t > 7.6 ? (t > PU_D ? RW(LAND.x, -1.0, LAND.z) : t > 8.1 ? PUSH0.pos : headW(astro)) : null, lean: 0.28 * sh - 0.08 * ant, mouth: gun * 0.3 * (t < 8.3 ? 1 : 0), wink: t > 8.3 && t < 8.48 ? 1 : 0,
        react: [[L + 0.03, 'laugh', { k: 0.8 }]] });
      for (const s2 of [-1, 1]) blendReach(cow, s2, front(cow, 0.12, (s2 < 0 ? 1 : -1) * 0.22, -0.4), ant, { pole: [s2, -0.6, -0.2] });
      for (const s2 of [-1, 1]) blendReach(cow, s2, front(cow, 0.6, (s2 < 0 ? 1 : -1) * 0.2, -0.42), sh, { pole: [s2, -0.4, 0] });
      if (hp > 0 && hp < 1) { cow.legs.forEach((Lg) => { Lg.pivot.rotation.x = -0.6 * Math.sin(PI * hp); Lg.knee.rotation.x = 1.1 * Math.sin(PI * hp); }); }
      if (t > HOP[1] && t < 8.12) for (const s2 of [-1, 1]) blendReach(cow, s2, front(cow, 0.3, (s2 < 0 ? 1 : -1) * 0.06 + 0.06 * Math.sin(t * 30) * s2, -0.6), pulse(t, HOP[1], 8.12, 0.04), { pole: [s2, -1, 0] });
      if (gun > 0) { blendReach(cow, -1, mouthW(cow).add(V(0.0, 0.02, 0)).addScaledVector(fwd(cow.root), 0.2), gun, { toFace: true, pole: [-0.5, -1, 0.3] }); sideOf(cow, -1).finger.visible = true; }
      if (t > 8.22 && t < 8.6) steam(t, mouthW(cow).addScaledVector(fwd(cow.root), 0.32).add(V(0, 0.1, 0)), { n: 3, s: 0.2, h: 0.4 });
      if (t > HOP[1] && t < 8.15) puff(t, front(cow, 0.32, 0, -0.6), HOP[1] + 0.02, { kind: 'dust', n: 5, r: 0.3, s: 0.25, op: 0.6, dur: 0.35 });
      rainAt(t, RW(2.6, 2, -13.5), { n: 46, sx: 8, sy: 10, sz: 6, op: 0.45, s: 0.55, v: 1.8 });
      c.sway(RM.shutters[0], 0.08, 0.6, 'y'); c.sway(RM.shutters[1], 0.08, 0.55, 'y');
    },
  };

  // ---------------------------------------------------------------- bossy~ (9.14 - 11.38): along the lower bunk he marches shouting through a paper
  // cone: the tin elephant stands to attention and drops his cap, the bear dives under the quilt, the jack-in-the-box slams shut
  const QY = 2.47, BOSS_X = -8.6;
  const BOSS_PATH = [[9.14, BOSS_X, -6.2], [11.15, BOSS_X, -1.1], [11.38, BOSS_X, -1.0]];   // he stops short of the jack-in-the-box: it slams shut to his side, never across his face
  const ELE_P = [-7.0, -3.4], BEAR_P = [-7.05, -1.85], JACK_P = [-7.0, 0.15], TOY_YAW = PI / 2 - 0.2;
  const bossCam = (t) => { const W = walkPath(t, BOSS_PATH, { scale: 1 }); return aim(RW(BOSS_X + 0.8, QY + 1.2, W.z + 0.25), { d: 4.2, az: PI / 2 - 0.42, el: 0.3, fov: 46, sx: 0.5, sy: 0.45 }); };
  shots.bossy = { set: 'room93', dof: 'auto', hand: 0.012, focus: () => headW(cow), motionBlur: 0.01,
    cam: cam((c) => bossCam(c.t)),
    act: (c) => { const t = c.t, CU = c.mark('cucurucho', 9.8), GO = c.mark('gorrito', 10.4), CJ = c.mark('cajasorpresa', 11.1); roomLife(t, c); RM.lightning(t, [CJ + 0.02], { amt: 12 }); c.key(cow);
      const Wk = walkPath(t, BOSS_PATH, { scale: 1 });
      const tgt = t < GO + 0.1 ? RW(ELE_P[0], QY + 1.2, ELE_P[1]) : t < 10.8 ? RW(BEAR_P[0], QY + 1.0, BEAR_P[1]) : RW(JACK_P[0], QY + 1.3, JACK_P[1]);
      cowAt(t, 'room', null, null, { y: QY, walk: Wk, pose: 'idle', expr: 'angry', at: tgt, mouth: t > CU ? 0.75 + 0.2 * Math.sin(t * 17) : 0.1, lean: 0.06 });
      // the cone at the mouth (right hand), the left hand on the hip
      const kc = sstep(9.4, CU, t), M0 = mouthW(cow), dir = tgt.clone().add(V(0, -0.75, 0)).sub(M0).normalize();   // the cone points down at the small toys: the face stays visible
      blendReach(cow, -1, M0.clone().addScaledVector(dir, 0.55).add(V(0, -0.05, 0)), kc, { toFace: true, pole: [-1, -0.5, 0] });
      blendReach(cow, 1, front(cow, 0.15, -0.3, -0.95), 0.9, { pole: [1, -0.2, -0.2] });
      if (kc > 0) { CONE.visible = true; CONE.position.copy(M0).addScaledVector(dir, 0.4 * kc + 0.15); CONE.quaternion.setFromUnitVectors(V(0, 1, 0), dir); }
      // the swearing comes out of the cone's mouth and flies along it, down at the toys (never over his face)
      if (t > CU) for (let i = 0; i < 3; i++) { const a = ((t - CU) * 1.6 + i / 3) % 1; spr('grawl', M0.clone().addScaledVector(dir, 1.0 + 0.4 * a).add(V(0, 0.12 + 0.35 * a, 0)), 0.42 * Math.sin(PI * a), { top: true, op: 1 }); }
      // the elephant: wound up, swaying; at «mandas» he snaps to attention (trunk up) and the cap flies off
      ELE.reset(); place(ELE.g, RW(ELE_P[0], QY, ELE_P[1]), TOY_YAW - PI / 2); const at2 = sstep(GO - 0.08, GO + 0.04, t);
      ELE.body.position.y = 0.72 + 0.12 * at2; ELE.body.rotation.z = -0.1 * at2 + 0.03 * Math.sin(t * 8) * (1 - at2); ELE.trunk.rotation.z = 1.6 * at2; ELE.key.rotation.x = t * 3;
      ELE.legs.forEach((L2, i) => { L2.rotation.z = (1 - at2) * 0.15 * Math.sin(t * 8 + i * PI); });
      if (t > GO) { const C = toss(t - GO, V(-0.04, 0.36, 0), V(-0.4, 2.2, 0.6), { g: 12, floor: -0.55, w: [3, 0, 6] }); ELE.cap.position.copy(C.p); ELE.cap.rotation.copy(C.r); spr('excl', RW(ELE_P[0], QY + 2.3, ELE_P[1]), 0.5 * popK(t, GO, 0.15) * (1 - sstep(GO + 0.5, GO + 0.7, t)), { top: true }); }
      // the bear: trembling, then under the quilt (the bump shakes)
      BEAR.reset(); const hide = sstep(10.6, 10.85, t); BEAR.g.visible = hide < 0.98; place(BEAR.g, RW(BEAR_P[0] + 0.2 * hide, QY - 0.9 * hide, BEAR_P[1]), TOY_YAW); BEAR.body.rotation.z = 0.05 * Math.sin(t * 40); BEAR.arms.forEach((a, i) => a.rotation.set(-2.2, 0, (i ? -1 : 1) * 0.6));
      if (t > 10.6) { BUMP.visible = true; place(BUMP, RW(BEAR_P[0] + 0.1, QY - 0.1, BEAR_P[1]), 0); BUMP.scale.set(1, sstep(10.6, 10.85, t) * (1 + 0.05 * Math.sin(t * 40)), 1); }
      // the jack-in-the-box: popped up and gawping; at the shout he slams back in
      JACK.reset(); place(JACK.g, RW(JACK_P[0], QY, JACK_P[1]), TOY_YAW); const shut = sstep(CJ - 0.1, CJ, t);
      JACK.lid.rotation.x = -2.75 * (1 - shut); JACK.pop((1 - shut) * (1 + 0.06 * Math.sin(t * 12))); JACK.head.rotation.z = 0.15 * Math.sin(t * 5);
      if (t > CJ) { spr('clac', RW(JACK_P[0] - 0.2, QY + 1.7, JACK_P[1] - 0.2), 0.6 * popK(t, CJ, 0.12) * (1 - sstep(CJ + 0.25, CJ + 0.3, t)), { top: true }); c.hit(CJ, 0.25); }
      // the rag doll at the pillow end hides her eyes
      guy(rag, t, 'room', -7.0, -4.9, { y: QY, yaw: PI / 2 - 0.25, pose: 'cower', expr: 'shock' }); handsToFace(rag, 0.9);
    },
  };

  // ---------------------------------------------------------------- bossy2 (11.38 - 13.06): a low close-up: «el jefe aquí… eres tú»: the thumb taps the
  // round badge (a lightning flash makes it blaze), he chews the toothpick; the thunder makes the room flicker
  const B2P = [BOSS_X + 0.15, -0.95];
  const B20 = aim(RW(B2P[0], QY + 1.5, B2P[1]), { d: 2.8, az: 0.22, el: -0.26, fov: 40, sx: 0.5, sy: 0.4 }), B21 = aim(RW(B2P[0], QY + 1.55, B2P[1]), { d: 2.35, az: 0.12, el: -0.22, fov: 40, sx: 0.5, sy: 0.4 });
  shots.bossy2 = { set: 'room93', dof: 'auto', hand: 0.004, focus: () => headW(cow), motionBlur: 0.006,
    cam: cam((c) => mixCam(B20, B21, smooth(clamp01((c.t - 11.38) / 1.68)))),
    act: (c) => { const t = c.t, PL = c.mark('placa', 11.9), TR = c.mark('trueno', 12.85); roomLife(t, c); const fl = RM.lightning(t, [PL - 0.03, TR, TR + 0.12], { amt: 22 }); c.key(cow);
      cowAt(t, 'room', B2P[0], B2P[1], { y: QY, yaw: 0.3, pose: 'idle', expr: [[0, 'smirk'], [PL, 'happy'], [12.3, 'smirk']], at: B20.pos, headPitch: -0.1, headRoll: 0.06, lean: -0.05 });
      const tap = sstep(11.6, PL, t) * (1 - sstep(12.55, 12.8, t));
      cow.root.updateMatrixWorld(true); const BG = CW.badge.getWorldPosition(V());
      blendReach(cow, 1, BG.clone().addScaledVector(fwd(cow.root), 0.1 - 0.04 * pulse(t, PL - 0.03, PL + 0.1, 0.03)).add(V(0.05, 0.03, 0)), tap, { pole: [1, -1, 0.3] });
      blendReach(cow, -1, front(cow, 0.18, 0.32, -0.95), 0.9, { pole: [-1, -0.2, -0.2] });
      if (t > PL) { sparkle(t, BG.clone().addScaledVector(fwd(cow.root), 0.06), PL, { n: 8, r: 0.25, s: 0.25, dur: 0.7, add: true, top: true }); spr('flash', BG.clone().addScaledVector(fwd(cow.root), 0.05), 0.32 * (1 - sstep(PL, PL + 0.3, t)), { add: true, top: true }); }
      c.hit(TR, 0.2); if (fl > 0.5) c.flash = Math.max(c.flash || 0, 0.12 * fl);
    },
  };

  // ---------------------------------------------------------------- placeholders (blocks 2-4 below replace them)

  // ================================================================ block 2: Disney's office, 19/11/1993 (screen, faces, stop, weeks, bin)
  const SEAT_TOP = 0.55;
  const EXS = [[ex1, SOFA_X + 0.08, -1.3, PI / 2], [ex2, SOFA_X + 0.08, -0.5, PI / 2], [ex3, SOFA_X + 0.08, 0.3, PI / 2], [ex4, EX4_CH[0] - 0.04, EX4_CH[1] + 0.05, PI - 0.6]];
  const SCH_SEAT = [SCH_CH[0] - 0.04, SCH_CH[1] - 0.05, 0.6];
  const TEAM = { dir: [3.3, -1.85], pr1: [3.42, -1.05], pr2: [3.5, 0.62] };
  const GLS = prop(new THREE.Group()); { const gm = toonMat('#8a2a3a'); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.045, 0.008, 6, 18), gm); r.position.x = s * 0.055; GLS.add(r); } GLS.add(box(0.03, 0.008, 0.008, '#8a2a3a', 0, 0.01, 0, 0)); }
  const CANDY = prop(new THREE.Group()); CANDY.add(ball(0.025, '#e8323a', 0, 0, 0, 0.002, 8)); for (const s of [-1, 1]) { const w = mesh(new THREE.ConeGeometry(0.018, 0.03, 6), toonMat('#f0f0f0')); w.rotation.z = s * PI / 2; w.position.x = s * 0.035; CANDY.add(w); }
  // the V of «dos semanas»: two fingers spread on the back of the hand, turned to face the lens
  const FING2 = prop(new THREE.Group()); for (const sd of [-1, 1]) { const f = outline(mesh(new THREE.CapsuleGeometry(0.027, 0.11, 4, 10), toonMat(PAL.schn.skin || '#f0cfb2')), 0.009); f.position.set(sd * 0.034, 0.095, 0.01); f.rotation.z = -sd * 0.3; FING2.add(f); }
  const officeLife = (t, c, o = {}) => { OF.clockAt(7, 41, 12 + t); c.sway(OF.ficus, 0.02, 0.4);
    OF.fish.position.set(0.05, 1.15 + 0.05 * Math.sin(t * 1.3), 0.4 * Math.sin(t * 0.7)); OF.fish.rotation.y = Math.cos(t * 0.7) > 0 ? 0 : PI;
    if (o.tv !== false) { OF.tvL.intensity = o.tvI ?? 2.4; c.flicker(OF.tvL, 0.2, 8); OF.glowSpr.material.opacity = o.glow ?? 0.32; vuAt(t, !o.paused); }
    motes(t, OW(0.6, 1.5, -0.5), { n: 16, sx: 3, sy: 1.2, sz: 1.8, op: 0.28, col: '#bcd4ff', s: 0.02 }); };
  const sitAt = (ch, t, x, z, yaw, o = {}) => guy(ch, t, 'office', x, z, Object.assign({ y: seatY(ch, SEAT_TOP), sit: 1, yaw, pose: 'idle', expr: 'bored', mouth: 0 }, o));
  const execsAt = (t, o = {}) => { EXS.forEach(([ch, x, z, yaw], i) => sitAt(ch, t, x, z, yaw, Object.assign({ at: TVC(), expr: ['bored', 'neutral', 'bored', 'tired'][i], pose: i === 3 ? 'think' : 'idle' }, (o.each && o.each[i]) || {})));
    if (!o.noSchn) sitAt(schn, t, ...SCH_SEAT, Object.assign({ at: TVC(), expr: 'bored', pose: 'idle' }, o.schn || {})); };
  const teamAt = (t, o = {}) => { for (const k of ['dir', 'pr1', 'pr2']) { const ch = { dir, pr1, pr2 }[k], P = (o.pos && o.pos[k]) || TEAM[k];
    guy(ch, t, 'office', P[0], P[1], Object.assign({ yaw: -PI / 2 + (k === 'pr2' ? 0.4 : -0.25), pose: k === 'pr1' ? 'think' : 'idle', expr: 'neutral', at: o.at || OW(-2.8, 1.1, -0.5), mouth: 0 }, (o.each && o.each[k]) || {})); } };
  const tapeWell = () => { OF.well.updateWorldMatrix(true, false); return OF.well.localToWorld(V(0, 0.05, 0.21)); };

  // ---------------------------------------------------------------- screen! (13.06 - 16.09): behind the sofa, a slow lateral track; the big TV
  // fills half the frame with the reel (pencil and flat colour: the push «a medio hacer»); the Pixar team stands by the cart in
  // the TV glow; the executives sunk in the sofa, in silhouette at the bottom; one of them coughs (15.82)
  const SC0 = { pos: OW(-3.0, 2.5, -1.5), look: OW(2.4, 1.42, -0.86), fov: 38, roll: 0.01 }, SC1 = { pos: OW(-3.0, 2.46, -1.26), look: OW(2.4, 1.4, -0.66), fov: 37, roll: -0.01 };
  const TEAM_SC = { dir: [3.3, -1.38], pr1: [3.78, -1.4], pr2: [3.45, 0.28] };
  shots.screen = { set: 'office93', cap: 0.85, dof: 'auto', hand: 0.003, focus: () => TVC(), motionBlur: 0.005,
    cam: cam((c) => mixCam(SC0, SC1, smooth(clamp01((c.t - 13.06) / 3.03)))),
    act: (c) => { const t = c.t, TS = c.mark('tos', 15.82); officeLife(t, c, { glow: 0.1, tvI: 2.0 }); c.key(OF.screen); OF.faceL.position.copy(OW(2.15, 1.85, -0.75)); OF.faceL.intensity = 1.6;
      reelAt(t, { mode: 'push', k: clamp01((t - 13.06) / 2.6), tc: t + 3 });
      const cough = pulse(t, TS - 0.05, TS + 0.45, 0.06);
      execsAt(t, { each: [{ mouth: 0.15 + 0.2 * Math.abs(Math.sin(t * 11)) }, { lean: 0.18 * cough, headPitch: 0.25 * cough }, { headRoll: 0.08 }, {}] });
      if (cough > 0) blendReach(ex2, -1, mouthW(ex2).addScaledVector(fwd(ex2.root), 0.08), cough, { toFace: true, pole: [-0.5, -1, 0.2] });
      teamAt(t, { pos: TEAM_SC, each: { dir: { pose: 'idle', expr: 'neutral', at: OW(-2.8, 1.0, -0.6) }, pr1: { at: TVC() }, pr2: { expr: 'neutral', at: OW(-2.8, 1.0, 0) } } });
      rubHands(dir, t, 0.85);
    },
  };

  // ---------------------------------------------------------------- faces (16.09 - 18.11): the reverse angle from the TV side, a slow pan along the
  // sofa in the blue TV light: the candy stops (16.20), someone shifts on the leather (16.78), the glasses come off (17.40), the
  // fingers drum on the armrest; not one smile; in the foreground, blurred, the toy traffic light glows red
  const FA0 = { pos: OW(1.7, 1.9, -0.7), look: OW(-2.85, 1.0, -0.5), fov: 50, roll: 0 }, FA1 = { pos: OW(1.7, 1.1, -0.48), look: OW(-2.85, 1.12, -0.42), fov: 49, roll: 0 };
  shots.faces = { set: 'office93', cap: 0.85, dof: 'auto', hand: 0.004, focus: () => headW(ex2), motionBlur: 0.005,
    cam: cam((c) => mixCam(FA0, FA1, smooth(clamp01((c.t - 16.09) / 2.02)))),
    act: (c) => { const t = c.t, CA = c.mark('caramelo', 16.2), CU = c.mark('cuero', 16.78), GA = c.mark('gafas', 17.4); officeLife(t, c, { tvI: 3.2 }); c.key(ex2);
      reelAt(t, { mode: 'shout', k: clamp01((t - 16.09) / 2.0), tc: t + 3 });
      OF.setLight(0);
      const off = sstep(GA - 0.12, GA + 0.05, t), hand = pulse(t, GA - 0.35, GA + 0.55, 0.12);
      ex2.p.glasses = off > 0.5 ? null : PAL.ex2.glasses;
      const shift = pulse(t, CU - 0.08, CU + 0.3, 0.06), sink = sstep(CA, CA + 0.6, t);
      execsAt(t, { noSchn: true, each: [
        { mouth: t < CA ? 0.15 + 0.25 * Math.abs(Math.sin(t * 12)) : 0.04, expr: t < CA ? 'bored' : 'sad', headPitch: t < CA ? 0 : 0.1 * sink, lean: -0.14 * sink },
        { expr: [[0, 'neutral'], [16.6, 'tired']], headPitch: -0.05 * off },
        { expr: 'sad', lean: 0.1 + 0.06 * shift, headRoll: 0.16 + 0.05 * shift, headPitch: 0.12 },
        {}] });
      // ex1: the candy at the lips, then frozen in mid-air
      inHand(ex1, -1, CANDY, {}); blendReach(ex1, -1, mouthW(ex1).addScaledVector(fwd(ex1.root), 0.12 + (t > CA ? 0.08 : 0)).add(V(0, -0.06, 0)), 0.9, { toFace: true, pole: [-0.5, -1, 0.2] });
      // ex2: the right hand to the glasses, down to the lap with them
      if (hand > 0) { const E = headW(ex2).addScaledVector(fwd(ex2.root), 0.36).add(V(0, 0.02 - 0.45 * off, 0)); blendReach(ex2, -1, E, hand, { toFace: off < 0.5, pole: [-0.5, -1, 0.2] }); }
      if (off > 0.5) { inHand(ex2, -1, GLS, { off: [0, 0.02, 0.04] }); } else if (hand > 0.3) { GLS.visible = false; }
      // ex3: his head in his hand, the cheek squashed in the palm, sighing
      blendReach(ex3, 1, headW(ex3).addScaledVector(fwd(ex3.root), 0.17).addScaledVector(rightOf(ex3.root), -0.19).add(V(0, -0.24 + 0.01 * Math.sin(t * 2.2), 0)), 1, { toFace: true, pole: [0.6, -1, 0.3] });
    },
  };

  // ---------------------------------------------------------------- stop! (18.11 - 20.38): a low wide angle: Schneider marches from his armchair to the
  // cart, turns to us and, without looking, his hand (gold cufflink) presses STOP (19.63, «para») staring at the lens; EJECT,
  // a glance down, and he yanks the tape out (20.15) and holds it up. The frozen cowboy on the TV behind him
  const STP = [1.85, -1.05], SP0 = { pos: OW(-1.85, 0.7, 1.95), look: OW(1.75, 1.35, -1.15), fov: 50, roll: 0.03 }, SP1 = { pos: OW(-1.55, 0.66, 1.72), look: OW(1.85, 1.42, -1.05), fov: 47, roll: 0.0 };
  shots.stop = { set: 'office93', cap: 0.85, dof: 'auto', hand: 0.004, focus: () => headW(schn), motionBlur: 0.008,
    cam: cam((c) => mixCam(SP0, SP1, smooth(clamp01((c.t - 18.11) / 2.27)))),
    act: (c) => { const t = c.t, S = c.mark('stop', 19.63), CI = c.mark('cinta', 20.15), paused = t >= S; officeLife(t, c, { paused, glow: 0.08, tvI: 0.9 }); c.key(schn, OF.screen); OF.faceL.position.copy(OW(0.55, 1.75, 0.35)); OF.faceL.intensity = 1.8;
      reelAt(t, { mode: 'shout', k: clamp01((Math.min(t, S) - 18.11) / 1.6), paused, tc: Math.min(t, S) + 5 });
      execsAt(t, { noSchn: true, each: [{ at: headW(schn) }, { at: headW(schn) }, { at: headW(schn) }, { at: headW(schn) }] });
      teamAt(t, { at: headW(schn), pos: { dir: TEAM.dir, pr1: [3.22, -1.25], pr2: TEAM.pr2 }, each: { dir: { expr: 'shock' }, pr1: { expr: 'sad' } } });
      const S0 = [1.08, -1.8], wk = smooth(clamp01((t - 18.11) / 0.85)), turn = sstep(19.05, 19.4, t), down = pulse(t, 19.9, 20.12, 0.05);
      guy(schn, t, 'office', lerp(S0[0], STP[0], wk), lerp(S0[1], STP[1], wk), { yaw: lerp(0.8, -0.45, turn), pose: 'idle', expr: [[18.11, 'bored'], [18.45, 'angry'], [S - 0.1, 'smirk']],
        walk: walkPath(t, [[18.11, S0[0], S0[1]], [18.96, STP[0], STP[1]]]), at: t < 19.2 ? TVC() : down > 0.5 ? tapeWell() : SP1.pos, headPitch: 0.25 * down, lean: 0.05 * turn });
      // the near hand (local +x) goes to the deck without looking, presses STOP, comes back; EJECT; the hand dives into the well
      const kr = sstep(19.3, 19.55, t) * (1 - sstep(19.72, 19.86, t)), press = sstep(S - 0.06, S, t);
      if (kr > 0) { blendReach(schn, 1, STOPK().add(V(-0.05, 0.07 - 0.03 * press, 0)), kr, { pole: [1, -1, -0.3] }); sideOf(schn, 1).finger.visible = kr > 0.5; }
      if (t > S) spr('clac', STOPK().add(V(-0.2, 0.32, 0.15)), 0.3 * popK(t, S, 0.15) * (1 - sstep(S + 0.4, S + 0.55, t)), { top: true });
      keyDown(2, pulse(t, S - 0.03, S + 0.3, 0.04)); keyDown(6, pulse(t, 19.86, 20.0, 0.03)); c.hit(S, 0.3);
      const ej = sstep(19.9, 19.98, t); OF.well.rotation.x = -0.55 * ej;
      const grab = sstep(19.88, 20.06, t), yank = sstep(CI - 0.04, CI + 0.14, t);
      const TP = tapeWell().lerp(headW(schn).addScaledVector(rightOf(schn.root), -0.78).addScaledVector(fwd(schn.root), 0.2).add(V(0, -0.22, 0)), yank);
      if (grab > 0) blendReach(schn, 1, TP.clone().add(V(0, 0.06, 0)), grab, { pole: [1, -1, -0.3] });
      if (t > 19.93) { OF.tape.visible = true; if (yank > 0.02) { OF.tape.position.copy(TP); OF.tape.rotation.set(0.3 * yank, -PI / 2 + 1.2 * yank, 0.2 * yank); } else { OF.tape.position.copy(tapeWell()); OF.tape.rotation.set(0, -PI / 2, 0); } }
      if (t > CI) { c.hit(CI, 0.2); puff(t, tapeWell().add(V(0, 0.1, 0)), CI, { kind: 'dust', n: 6, r: 0.25, s: 0.18, op: 0.5, dur: 0.4 }); }
    },
  };

  // ---------------------------------------------------------------- weeks^ (20.38 - 22.76): over the shoulders of the Pixar team: Schneider, the tape
  // in one hand, raises two fingers (21.15); the camera pushes through between them to the desk calendar on the side table: 14
  // red crosses at full speed (21.40 - 22.50, from the 20th of November to Friday the 3rd of December); beside it the clay
  // cowboy maquette sweats (22.0)
  const TEAM2 = { dir: [3.45, -1.28], pr1: [3.5, -0.2], pr2: [3.6, 0.6] }, SCHW = [1.8, -1.72], CALP = OW(2.13, 0.9, -2.46);
  const WK0 = { pos: OW(5.2, 2.1, -2.0), look: OW(1.8, 1.62, -1.8), fov: 50, roll: 0 }, WK1 = { pos: OW(2.95, 1.32, -2.72), look: OW(2.1, 0.95, -2.57), fov: 46, roll: 0.02 };
  const holdTape = (ch, side, k = 1) => { blendReach(ch, side, front(ch, 0.28, -0.32 * side, -0.72), k, { pole: [side, -0.5, 0] }); inHand(ch, side, OF.tape, { rot: [PI / 2, 0, 0], off: [0, -0.12, 0] }); };
  shots.weeks = { set: 'office93', cap: 0.85, dof: 'auto', hand: 0.003, get focus() { return NOW < 21.45 ? headW(schn) : CALP.clone(); }, get motionBlur() { return NOW > 21.35 && NOW < 21.9 ? 0.02 : 0.006; },
    cam: cam((c) => mixCam(WK0, WK1, smooth(smooth(clamp01((c.t - 21.35) / 0.55))))),
    act: (c) => { const t = c.t, DE = c.mark('dedos', 20.92), T0 = c.mark('tachar', 21.4), T1 = c.mark('tachafin', 22.5), SU = c.mark('suda', 22.0); officeLife(t, c, { paused: true, glow: 0.12 }); c.key(OF.calG, clay);
      reelAt(t, { mode: 'shout', k: 1, paused: true, tc: 20 });
      teamAt(t, { pos: { ...TEAM2, dir: [3.5, -0.95] }, at: headW(schn), each: { dir: { expr: 'sad', yaw: -PI / 2 - 0.15 }, pr1: { pose: 'idle', expr: 'shock', yaw: -PI / 2 + 0.2 } } });
      guy(schn, t, 'office', SCHW[0], SCHW[1], { yaw: 1.62, pose: 'idle', expr: [[0, 'angry'], [DE, 'smirk']], at: t < 21.45 ? WK0.pos : CALP, mouth: t > 20.5 && t < 21.0 ? 'babble' : 0, lean: -0.04 });
      holdTape(schn, 1);
      // two fingers up in a big V in front of his face, held through «dos» until the camera pushes in (21.35), then down
      const two = sstep(DE - 0.26, DE, t) * (1 - sstep(21.45, 21.65, t)); if (two > 0) { blendReach(schn, -1, headW(schn).addScaledVector(fwd(schn.root), 0.32).add(V(0, 0.06 + 0.05 * two, 0)).addScaledVector(rightOf(schn.root), 0.6), two, { pole: [-1, -1, 0] });
        const on = two > 0.5; if (SC.thumb) SC.thumb.visible = !on; if (on) { FING2.visible = true; FING2.position.copy(handOf(schn, -1)); FING2.lookAt(WK0.pos); FING2.scale.setScalar(1.45 * two); } }
      if (t > DE && t < 21.45) spr('tic', handOf(schn, -1).add(V(0, 0.32, 0)), 0.07 * popK(t, DE, 0.12), { top: true });
      const n = Math.floor(14 * clamp01((t - T0) / (T1 - T0)) + (t >= T1 ? 0.01 : 0)); OF.calDraw(n, t);
      if (t > T0 && t < T1 + 0.05) spr('tic', CALP.clone().add(V(0.05, 0.12, 0)), 0.05 * (0.7 + 0.3 * Math.sin(t * 40)), { top: true });
      guy(clay, t, 'office', 1.98, -2.66, { y: 0.75, yaw: PI / 2 + 0.1, pose: 'cower', expr: [[0, 'shock'], [SU - 0.3, 'sad']], at: WK1.pos, headPitch: 0.1 }); fx(clay, { sweat: sstep(21.6, SU, t) });
      if (t > SU) { const a = clamp01((t - SU) / 0.5); spr('drop', headW(clay).add(V(0.04, 0.02 - 0.09 * a * a, -0.03)), 0.025, { top: true, op: 1 - a }); }
    },
  };

  // ---------------------------------------------------------------- bin (22.76 - 23.90): back to the team's side: Schneider holds the tape of reel 1
  // out over the waste bin, label to the team; the camera dollies back and tilts down a little (his head stays in) as he lets go
  // (23.06): the tape drops and jams in the bin on «película» (23.32, cinta_cae), the paper balls jump; the team gulps (23.72)
  const SCHB = [1.28, -1.62], BN0 = { pos: OW(4.55, 2.82, -1.55), look: OW(1.3, 1.85, -1.72), fov: 40, roll: 0 }, BN1 = { pos: OW(5.55, 2.3, -2.0), look: OW(1.38, 0.64, -1.98), fov: 51, roll: -0.015 };
  const TAPE_Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, -1), V(1, 0, 0), V(0, -1, 0)));
  shots.bin = { set: 'office93', cap: 0.85, dof: 'auto', hand: 0.004, focus: () => OF.tape.position.clone(), motionBlur: 0.008,
    cam: cam((c) => mixCam(BN0, BN1, smooth(clamp01((c.t - 22.8) / 0.55)))),
    act: (c) => { const t = c.t, GU = c.mark('gulp', 23.72), LET = 23.06, CA = c.mark('cinta_cae', 23.32); officeLife(t, c, { paused: true, glow: 0.12 }); c.key(OF.tape, OF.bin);
      reelAt(t, { mode: 'shout', k: 1, paused: true, tc: 20 });
      const lean = sstep(GU - 0.15, GU, t), BT = OW(1.45, 0, -2.05).add(V(0, 0.6, 0));
      teamAt(t, { pos: TEAM2, at: BT, each: { dir: { expr: 'shock', lean: 0.2 * lean, yaw: -PI / 2 - 0.3 }, pr1: { pose: 'idle', expr: 'shock', lean: 0.2 * lean, yaw: -PI / 2 + 0.3 }, pr2: { lean: 0.15 * lean } } });
      guy(schn, t, 'office', SCHB[0], SCHB[1], { yaw: PI / 2, pose: 'idle', expr: [[0, 'smirk'], [CA + 0.08, 'happy'], [CA + 0.4, 'smirk']], at: t > LET - 0.06 && t < CA + 0.12 ? OW(1.45, 0.5, -2.05) : headW(pr1), headPitch: 0.05 });
      const BP = OW(1.47, 1.04 + 0.015 * Math.sin(t * 3), -2.05), down = sstep(CA + 0.15, CA + 0.5, t);
      blendReach(schn, 1, BP.clone().add(V(0, 0.1 - 0.25 * down, 0.05 * down)), 1 - 0.6 * down, { pole: [1, -0.2, 0.3] });
      // the tape: pinched by its top edge, label to +x (the team, the lens), tilted up a little; then the drop and the jam in the bin mouth
      OF.tape.visible = true; const HQ = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), 0.28 + 0.04 * Math.sin(t * 3)).multiply(TAPE_Q);
      if (t < LET) { OF.tape.position.copy(handOf(schn, 1)).add(V(0.03, -0.17, 0)); OF.tape.quaternion.copy(HQ); }
      else { const u = clamp01((t - LET) / (CA - LET)), P0 = BP.clone().add(V(0.03, -0.27, 0)), P1 = OW(1.47, 0.56, -2.05); const P = P0.clone().lerp(P1, u * u);
        const jolt = t > CA ? Math.exp(-(t - CA) * 9) * Math.sin((t - CA) * 40) : 0;
        OF.tape.position.copy(P).add(V(0, 0.02 * jolt, 0)); OF.tape.quaternion.copy(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), (0.42 + 0.08 * jolt) * sstep(0.2, 1, u)).multiply(HQ)); }
      if (t > CA) { const a = t - CA; OF.binBalls.forEach((b, i) => { const vy = 1.6 + 0.35 * i, h = Math.max(0, vy * a - 5 * a * a); b.position.copy(b.userData.p0).add(V(0.25 * a * Math.cos(i * 2.1), h, 0.25 * a * Math.sin(i * 2.1))); });
        spr('clonk', OW(1.6, 0.8, -1.45), 0.42 * popK(t, CA, 0.1), { top: true, op: 1 - sstep(CA + 0.35, CA + 0.55, t) }); }
      if (t > 22.85 && t < LET) spr('tic', BP.clone().add(V(0, 0.2, -0.18)), 0.05 * (0.7 + 0.3 * Math.sin(t * 30)), { top: true, op: 0.7 });
      if (t > GU) spr('gulp', headW(dir).add(V(-0.1, 0.45, 0.22)), 0.3 * popK(t, GU, 0.12), { top: true });
    },
  };

  // ================================================================ block 3: Pixar's story room, a night of 1993 (irony, note, jerk, lock, redraw)
  const CLAYP = [1.75, -3.02], CLAY_Y = 0.99;
  const storyLife = (t, c, o = {}) => { SR.bayAt(t, !o.day);
    motes(t, SW(0.4, 1.5, -1.2), { n: 14, sx: 4, sy: 1.1, sz: 3, op: 0.2, col: '#ffe8c0', s: 0.018 }); };
  const between = (m, A, B, r0 = 1) => { const d = B.clone().sub(A), L = d.length(); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(L || 1)); m.scale.set(r0, L, r0); return m; };

  // ---------------------------------------------------------------- irony! (23.90 - 26.14): a close-up, a slow arc around the clay maquette of the 1993
  // cowboy on the cabinet, in front of the cork full of his bad panels: hands on hips, toothpick, then the shrug «yo soy así» (25.76)
  const CLH = SW(CLAYP[0], 1.24, CLAYP[1]);
  const IR0 = aim(CLH, { d: 0.66, az: 1.42, el: 0.1, fov: 36, sy: 0.5 }), IR1 = aim(CLH, { d: 0.6, az: 1.02, el: 0.06, fov: 36, sy: 0.5 });
  shots.irony = { set: 'story93', cap: 0.85, dof: 'auto', hand: 0.002, focus: () => headW(clay), motionBlur: 0.004,
    cam: cam((c) => mixCam(IR0, IR1, smooth(clamp01((c.t - 23.9) / 2.24)))),
    act: (c) => { const t = c.t, EN = c.mark('encoge', 25.76); storyLife(t, c); c.key(clay);
      const sh = pulse(t, EN - 0.14, EN + 0.32, 0.1), bob = pulse(t, 24.3, 24.75, 0.12);
      guy(clay, t, 'story', CLAYP[0], CLAYP[1], { y: CLAY_Y + 0.012 * sh + 0.008 * bob, yaw: 1.2 - 0.12 * sh, pose: [[0, 'hips'], [EN - 0.16, 'shrug'], [EN + 0.42, 'hips']], expr: [[0, 'smirk'], [24.3, 'happy'], [24.85, 'smirk'], [EN - 0.1, 'bored'], [EN + 0.3, 'smirk']],
        at: mixCam(IR0, IR1, smooth(clamp01((t - 23.9) / 2.24))).pos, headRoll: 0.2 * sh, lean: -0.06 * sh + 0.03 * bob, mouth: 0, blink: pulse(t, 24.95, 25.07, 0.03) });
      CL.pick.rotation.set(0.35, 0.2 * Math.sin(t * 4.5), -1.2 + 0.18 * Math.sin(t * 6));
      if (t > EN - 0.05 && t < EN + 0.6) spr('dust', headW(clay).add(V(0, 0.16, 0)), 0.05 * popK(t, EN - 0.05, 0.1), { op: 0.5 * (1 - sstep(EN + 0.3, EN + 0.6, t)) });
    },
  };

  // ---------------------------------------------------------------- note (26.14 - 28.46): one of the old fax notes on the cork (before Black Friday) comes
  // unpinned (26.20), flutters down curling in lazy S-curves while the camera cranes down with it, and lands on the maquette's
  // head (28.22): «MÁS ATREVIDO — J. K.»; the maquette holds it up for us: «¿lo veis?»
  // a straight dolly along one line toward the maquette's head (it stays put at y ~0.6, above the caption) while the note falls to it
  const NT0 = { pos: SW(2.0, 1.736, -0.677), look: SW(1.75, 1.48, -3.02), fov: 44, roll: 0 }, NT1 = { pos: SW(1.871, 1.499, -1.897), look: SW(1.619, 1.242, -4.24), fov: 44, roll: 0 };
  const NOTE_S = 0.62;
  const noteAt = (t, D, N) => { const u = clamp01((t - D - 0.25) / (N - D - 0.25)), peel = sstep(D - 0.02, D + 0.25, t), e = u * u * (3 - 2 * u);
    const P0 = SW(NOTE_P.x, NOTE_P.y, NOTE_P.z + 0.03);
    const E = SW(CLAYP[0] + 0.01, 1.345 + 0.2 * NOTE_S, CLAYP[1] + 0.05);
    const P = P0.clone().lerp(E, e); P.x += 0.2 * Math.sin(2 * PI * 1.2 * u) * (1 - u); P.z += 0.22 * Math.sin(PI * u);
    if (t < D + 0.25) P.z += 0.04 * peel;
    const rot = [-0.6 * peel * (1 - u) + 0.45 * Math.sin(2 * PI * 1.2 * u + 0.6) * (1 - e), 0.3 * Math.sin(2 * PI * 0.9 * u) * (1 - e), 0.08 + 0.5 * Math.sin(2 * PI * 1.2 * u) * (1 - e)];
    return { P, rot, u }; };
  shots.note = { set: 'story93', cap: 0.85, dof: 'auto', hand: 0.003, get focus() { return SR.note.position.clone(); }, motionBlur: 0.006,
    cam: cam((c) => { const u = smooth(clamp01((c.t - 26.2) / 2.1)); const C = mixCam(NT0, NT1, u); return C; }),
    act: (c) => { const t = c.t, D = c.mark('despega', 26.2), N = c.mark('nota', 28.22); storyLife(t, c); c.key(SR.note, clay);
      const { P, rot, u } = noteAt(t, D, N), landed = t >= N;
      SR.note.visible = true; SR.note.position.copy(P); SR.note.rotation.set(...rot); SR.note.scale.setScalar(NOTE_S * (1 + 0.04 * pulse(t, N - 0.02, N + 0.12, 0.04)));
      if (t > D && t < D + 0.3) spr('spark', SW(NOTE_P.x - 0.12, NOTE_P.y + 0.2, NOTE_P.z + 0.05), 0.05 * popK(t, D, 0.08) * (1 - sstep(D + 0.15, D + 0.3, t)), { add: true });
      const look = landed ? mixCam(NT0, NT1, 1).pos : P;
      const hold = sstep(N - 0.25, N + 0.05, t);
      guy(clay, t, 'story', CLAYP[0], CLAYP[1], { y: CLAY_Y - 0.01 * pulse(t, N - 0.02, N + 0.18, 0.05), yaw: 0.55, pose: 'idle', expr: [[0, 'smirk'], [D + 0.1, 'neutral'], [N + 0.05, 'smirk']], at: look, headPitch: -0.1 * (1 - hold), mouth: 0, headRoll: 0.12 * sstep(N + 0.05, N + 0.2, t) });
      if (hold > 0) for (const sd of [-1, 1]) blendReach(clay, sd, SR.note.position.clone().add(V(0.0, -0.11 * NOTE_S, 0.01)).addScaledVector(rightOf(clay.root), -0.09 * sd * clay.root.scale.x / 0.17 * 0.17), hold, { pole: [sd, -0.6, 0.4] });
      if (landed) spr('pap', headW(clay).add(V(-0.22, 0.32, 0.05)), 0.14 * popK(t, N, 0.12) * (1 - sstep(N + 0.2, N + 0.24, t) * 0), { top: true, rot: 0.1 });
      void u;
    },
  };

  // ---------------------------------------------------------------- jerk! (28.46 - 31.26): a slow pull-back: the director, alone at night in front of
  // the cork, rubs his face, turns, tears one bad-cowboy panel off the wall (29.55), turns back to us looking at it and crumples it
  // in his fists (31.00); the quote card «WOODY ERA UN CRETINO», his tag
  const DJ = [-1.88, -2.62], TEAR = 8, TEAR_P = SW(-3.5 + 2 * 0.82, 1.45, -3.46);
  const TORN = prop(new THREE.Group()); { const m = plane(0.62, 0.465, toonMat('#ffffff'), 0, 0, 0); m.material.side = THREE.DoubleSide; TORN.add(m); TORN.userData.m = m; }
  const BALL = prop(new THREE.Group()); { const m = mesh(new THREE.IcosahedronGeometry(0.13, 1), toonMat('#f4efe0')); BALL.add(outline(m, 0.004)); }
  const JK0 = aim(SW(DJ[0], 1.55, DJ[1]), { d: 3.9, az: 0.5, el: 0.04, fov: 42, sy: 0.5 }), JK1 = aim(SW(DJ[0], 1.55, DJ[1]), { d: 4.7, az: 0.42, el: 0.07, fov: 42, sy: 0.52 });
  shots.jerk = { set: 'story93', cap: 0.85, dof: 'auto', hand: 0.003, focus: () => headW(dir), motionBlur: 0.006,
    cam: cam((c) => mixCam(JK0, JK1, smooth(clamp01((c.t - 28.46) / 2.8)))),
    act: (c) => { const t = c.t, AR = c.mark('arranca', 29.55), CR = c.mark('arruga', 31.0); storyLife(t, c); c.key(dir);
      if (!TORN.userData.ok) { TORN.userData.m.material = SR.panelMat || TORN.userData.m.material; TORN.userData.ok = !!SR.panelMat; }
      const toW = sstep(29.0, 29.3, t) * (1 - sstep(29.7, 30.0, t)), rub = pulse(t, 28.5, 29.0, 0.1);
      const camP = mixCam(JK0, JK1, 0.5).pos, faceYaw = Math.atan2(camP.x - SW(DJ[0], 0, 0).x, camP.z - DJ[1]);
      guy(dir, t, 'story', DJ[0], DJ[1], { yaw: lerp(faceYaw, PI + 0.1, toW), pose: [[0, 'facepalm'], [29.0, 'idle']], expr: [[0, 'tired'], [29.2, 'angry'], [30.0, 'sad'], [30.5, 'angry']],
        at: t < 29.0 ? camP : t < 29.75 ? TEAR_P : t < 30.5 ? TORN.position.clone() : camP, mouth: t > 29.85 && t < 30.7 ? 'babble' : 0, lean: 0.05 * rub + 0.06 * sstep(29.3, 29.5, t) * (1 - sstep(29.6, 29.8, t)), blink: pulse(t, 28.55, 28.95, 0.05) });
      if (rub > 0) handsToFace(dir, rub);
      // the tear: the right hand to the panel's corner, a yank (the panel comes off), the panel to his chest, then crumpled
      const reachP = sstep(29.15, 29.45, t) * (1 - sstep(29.62, 29.66, t)), held = t >= AR - 0.01;
      SR.panelList[TEAR].visible = !held;
      if (reachP > 0 && !held) blendReach(dir, -1, TEAR_P.clone().add(V(0.22, 0.18, 0.04)), reachP, { pole: [-0.6, -1, 0.3] });
      if (held && t < CR - 0.35) { const k = sstep(AR, AR + 0.35, t), C = front(dir, 0.45, 0, -0.55).lerp(TEAR_P.clone().add(V(0, 0, 0.1)), 1 - k);
        TORN.visible = true; TORN.position.copy(C); TORN.rotation.set(0.15 * (1 - k), dir.root.rotation.y + PI * (1 - k) + 0.3 * Math.sin(t * 9) * (1 - k), 0.25 * Math.sin(t * 7) * (1 - k));
        const sq = sstep(CR - 0.75, CR - 0.35, t); TORN.scale.set(1 - 0.7 * sq, 1 - 0.75 * sq, 1);
        for (const sd of [-1, 1]) blendReach(dir, sd, C.clone().addScaledVector(rightOf(dir.root), 0.25 * sd * (1 - 0.6 * sq)), k * (sd < 0 ? 1 : sstep(AR + 0.2, AR + 0.5, t)), { pole: [sd * 0.6, -1, 0.2] }); }
      if (t >= CR - 0.35) { const C = front(dir, 0.5, 0, -0.5); BALL.visible = true; BALL.position.copy(C); BALL.rotation.set(t * 2, t * 3, 0); BALL.scale.setScalar(1 + 0.25 * (1 - sstep(CR - 0.35, CR, t)));
        for (const sd of [-1, 1]) blendReach(dir, sd, C.clone().addScaledVector(rightOf(dir.root), 0.17 * sd).add(V(0, 0.02 * Math.sin(t * 30) * (t < CR ? 1 : 0), 0)), 1, { pole: [sd * 0.6, -1, 0.2] }); }
      if (t > AR) spr('riip', TEAR_P.clone().add(V(0.35, 0.4, 0.1)), 0.32 * popK(t, AR, 0.12) * (1 - sstep(AR + 0.45, AR + 0.6, t)), { top: true, rot: -0.1 });
      if (t > CR) spr('cruj', front(dir, 0.5, -0.4, -0.2), 0.3 * popK(t, CR, 0.12), { top: true, rot: 0.12 });
      if (t > AR && t < AR + 0.5) puff(t, TEAR_P.clone().add(V(0, 0.2, 0.05)), AR, { kind: 'dust', n: 5, r: 0.2, s: 0.1, op: 0.4, dur: 0.45 });
    },
  };

  // ---------------------------------------------------------------- lock (31.26 - 32.92): handheld, wide: the three writers come in with pizza boxes and
  // coffees and drop them on the table (31.60); the director shuts the door with his back, flips the sign behind him (PASE ->
  // NO MOLESTAR) and turns the key without looking, grinning (32.70)
  const PZ = prop(new THREE.Group()); { for (let i = 0; i < 2; i++) { PZ.add(box(0.46, 0.05, 0.46, toonMat('#efe6d2'), 0, i * 0.055, 0, 0.004)); PZ.add(box(0.2, 0.002, 0.08, '#c8322a', 0, i * 0.055 + 0.026, 0.1, 0)); } }
  const CUPS = prop(new THREE.Group()); for (const x of [-0.07, 0.07]) { CUPS.add(cylM(0.04, 0.032, 0.13, '#f4f0e4', x, 0, 0, 0.003, 12)); CUPS.add(cylM(0.042, 0.042, 0.015, '#3a2a1e', x, 0.07, 0, 0.002, 12)); }
  const CHN = prop(new THREE.Group()); for (const x of [-0.06, 0.07]) { const m = mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.12, 4), toonMat('#f8f6f0')); m.rotation.y = PI / 4; m.position.set(x, 0, 0); CHN.add(outline(m, 0.003)); CHN.add(box(0.07, 0.02, 0.003, '#c8322a', x, 0.01, 0.052, 0)); }
  const LK0 = { pos: SW(3.6, 2.35, -3.15), look: SW(-0.05, 0.92, 2.4), fov: 58, roll: -0.02 }, LK1 = { pos: SW(3.52, 2.33, -3.04), look: SW(0.1, 0.96, 2.55), fov: 57.5, roll: 0.015 };
  shots.lock = { set: 'story93', cap: 0.85, dof: 'auto', hand: 0.012, focus: () => headW(dir), motionBlur: 0.008,
    cam: cam((c) => mixCam(LK0, LK1, smooth(clamp01((c.t - 31.26) / 1.66)))),
    act: (c) => { const t = c.t, CJ = c.mark('cajas', 31.6), LL = c.mark('llave', 32.7); storyLife(t, c); c.key(dir, SR.sign);
      const tbl = (x, z) => SW(-0.4 + x, 0.765, 0.9 + z);
      // left to right as the card names them: w1 (beanie) still walking in with the coffees, w2 (blond) with the Chinese boxes, w3 (grey curls) with
      // the pizza boxes, all three on the far side of the table, three-quarter to us
      const d1 = sstep(CJ - 0.2, CJ, t), d2 = sstep(CJ - 0.1, CJ + 0.08, t);
      guy(w3, t, 'story', -1.12, 1.58, { yaw: PI - 0.5, pose: 'idle', expr: [[0, 'happy'], [CJ + 0.4, 'smirk']], at: t < CJ + 0.3 ? tbl(-0.55, 0.22) : headW(dir), lean: 0.12 * d1 * (1 - sstep(CJ + 0.2, CJ + 0.5, t)), mouth: t > 31.9 && t < 32.4 ? 'babble' : 0 });
      const PZP = SW(-1.0, 1.0, 1.25).lerp(tbl(-0.55, 0.22), d1); PZ.visible = true; PZ.position.copy(PZP); PZ.rotation.set(0, 0.2, 0.15 * (1 - d1));
      if (d1 < 1) for (const sd of [-1, 1]) blendReach(w3, sd, PZP.clone().add(V(0, 0.02, 0)).addScaledVector(rightOf(w3.root), 0.2 * sd), 1 - sstep(CJ, CJ + 0.15, t), { pole: [sd * 0.6, -1, 0.3] });
      guy(w2, t, 'story', -0.35, 1.72, { yaw: PI - 0.2, pose: [[0, 'idle'], [CJ + 0.25, 'cheer'], [32.3, 'idle']], expr: [[0, 'neutral'], [CJ + 0.2, 'happy']], at: t < CJ + 0.2 ? tbl(-0.3, 0.2) : headW(w1), lean: 0.1 * d2 * (1 - sstep(CJ + 0.15, CJ + 0.4, t)) });
      const CHP = SW(-0.35, 1.05, 1.32).lerp(tbl(-0.25, 0.25), d2); CHN.visible = true; CHN.position.copy(CHP);
      if (d2 < 1) blendReach(w2, -1, CHP.clone().add(V(0, 0.04, 0)), 1 - sstep(CJ + 0.08, CJ + 0.2, t), { pole: [-0.6, -1, 0.3] });
      const wk3 = smooth(clamp01((t - 31.26) / 0.95));
      guy(w1, t, 'story', lerp(0.62, 0.5, wk3), lerp(2.9, 1.9, wk3), { yaw: PI - 0.1, walk: walkPath(t, [[31.26, 0.62, 2.9], [32.21, 0.5, 1.9]]), pose: 'idle', expr: [[0, 'happy']], at: t < 32.2 ? tbl(0.9, 0.3) : headW(dir), mouth: 0 });
      const cp3 = sstep(32.15, 32.4, t); inHand(w1, -1, CUPS, {}); blendReach(w1, -1, front(w1, 0.4, 0.12, -0.62).lerp(tbl(0.78, 0.36).add(V(0, 0.08, 0)), cp3), 1, { pole: [-0.6, -1, 0.2] });
      if (cp3 >= 1) { CUPS.position.copy(tbl(0.78, 0.36).add(V(0, 0.065, 0))); CUPS.quaternion.identity(); }
      if (t > CJ) { c.hit(CJ, 0.15); puff(t, tbl(-0.55, 0.22), CJ, { kind: 'dust', n: 6, r: 0.25, s: 0.12, op: 0.45, dur: 0.4 }); }
      // the door swings shut under the director's back; the sign flips; the key turns
      const shut = sstep(31.3, 31.85, t); SR.doorHinge.rotation.y = 1.15 * (1 - shut);
      SR.sign.position.set(0.82, 1.3, -0.05); const flip = sstep(32.18, 32.42, t); SR.sign.rotation.set(0, PI * (1 - flip), 0.15 * Math.sin(t * 9) * (1 - sstep(32.42, 32.8, t)) * (flip > 0 ? 1 : 0));
      const back = smooth(clamp01((t - 31.26) / 0.6));
      guy(dir, t, 'story', lerp(0.85, 1.12, back), lerp(2.6, 3.02, back), { yaw: PI - 0.25 + 0.45 * sstep(32.42, 32.6, t) * (1 - sstep(32.85, 33.0, t)), walk: walkPath(t, [[31.26, 0.85, 2.6], [31.86, 1.12, 3.02]]), pose: 'idle', expr: [[0, 'neutral'], [31.9, 'smirk']], at: t < 32.0 ? headW(w3) : mixCam(LK0, LK1, 0.6).pos, lean: -0.05 * sstep(31.75, 31.95, t),
        wink: pulse(t, LL - 0.05, LL + 0.28, 0.04) > 0.5 ? 1 : 0 });
      SR.sign.updateWorldMatrix(true, false); SR.doorHinge.updateWorldMatrix(true, false); const SG = SR.sign.getWorldPosition(V()), KN = SR.doorHinge.localToWorld(V(0.88, 1.02, -0.07));
      const rs = sstep(32.05, 32.2, t) * (1 - sstep(32.42, 32.55, t)), rk = sstep(32.5, 32.62, t);
      if (rs > 0) blendReach(dir, 1, SG.clone().add(V(0, -0.02, -0.04)), rs, { pole: [0.6, -1, -0.5] });
      if (rk > 0) { blendReach(dir, 1, KN.clone().add(V(0, 0, -0.03)), rk, { pole: [0.6, -1, -0.5] }); }
      SR.key.visible = true; SR.key.position.copy(KN); SR.key.rotation.set(PI / 2, 0, -PI / 2 * sstep(LL - 0.08, LL, t));
      if (t > LL) spr('clac', KN.clone().add(V(0.2, 0.25, -0.1)), 0.22 * popK(t, LL, 0.1) * (1 - sstep(LL + 0.15, LL + 0.22, t)), { top: true });
      if (t > 31.85 && t < 32.1) puff(t, SW(1.4, 1.1, 3.35), 31.86, { kind: 'dust', n: 6, r: 0.4, s: 0.15, op: 0.35, dur: 0.3 });
    },
  };

  // ---------------------------------------------------------------- redraw (32.92 - 34.85): overhead on the drawing table, a slow turn: a hand rubs out the
  // frown on a panel (33.20) and pencils in a smile (34.00); beside it, on the taboret, the clay maquette swaps its scowl for a
  // smile when the hand pulls away (34.62): hat back, the toothpick gone
  const HANDG = prop(new THREE.Group()); { const sl = cylM(0.04, 0.046, 1, '#4f7ccc', 0, 0, 0, 0.004, 12); HANDG.add(sl); HANDG.userData.sl = sl; }
  // the hand: a fist (palm, four knuckles, thumb) whose knuckles point along the arm (+z, set with lookAt)
  const HANDB = prop(new THREE.Group()); { const sk = PAL.dir.skin || '#f2d4b6', pm = ball(0.045, sk, 0, 0, 0, 0.004, 14); pm.scale.set(1.1, 0.85, 1); HANDB.add(pm);
    for (let k = 0; k < 4; k++) HANDB.add(ball(0.017, sk, -0.03 + k * 0.02, 0.012, 0.042, 0.003, 8)); HANDB.add(ball(0.019, sk, 0.05, 0.0, 0.015, 0.003, 8)); }
  const paperW = (u, v, h = 0.012) => { SR.redrawP.updateWorldMatrix(true, false); return SR.redrawP.localToWorld(V((u - 0.5) * 0.62, (0.5 - v) * 0.465, h)); };
  const redrawDraw = (t, er, sm, hp) => SR.redraw.draw(`${q20(er)}|${q20(sm)}|${hp ? Math.floor(t * 8) : 0}`, (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.strokeRect(12, 12, W - 24, H - 40);
    c.strokeStyle = 'rgba(40,52,80,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(12, H * 0.72); c.lineTo(W - 12, H * 0.74); c.stroke();
    cowArt(c, W * 0.5, H * 0.33, H * 0.12, { ink: true, pose: sm > 0.5 ? 'wave' : 'stand', k: 0.6, mood: sm > 0.5 ? 'good' : 'bad', smile: sm, erase: er, pick: sm < 0.5 });
    if (er > 0.05 && er < 1) { c.fillStyle = 'rgba(240,138,160,0.7)'; for (let i = 0; i < 10; i++) c.fillRect(W * (0.42 + 0.16 * hash(i, 3)), H * (0.27 + 0.12 * hash(i, 4)), 4, 3); }
    c.font = `700 ${H * 0.045}px ${FONT}`; c.fillStyle = '#5a5a5a'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('SEC 14 · 22 · NUEVO', 20, H - 16); });
  shots.redraw = { set: 'story93', cap: 0.85, dof: 'auto', hand: 0.002, get focus() { return paperW(0.5, 0.35); }, motionBlur: 0.004,
    cam: cam((c) => { const u = smooth(clamp01((c.t - 32.92) / 1.93)); return rdCam(u); }),
    act: (c) => { const t = c.t, GO = c.mark('goma', 33.2), LA = c.mark('lapiz', 34.0), SO = c.mark('sonrisa', 34.62); storyLife(t, c); c.key(clay, SR.redrawP);
      const er = sstep(GO - 0.1, GO + 0.4, t), sm = sstep(LA - 0.12, LA + 0.42, t);
      redrawDraw(t, er, sm, (t > GO - 0.1 && t < GO + 0.45) || (t > LA - 0.15 && t < LA + 0.45)); SR.redrawM.map = SR.redraw.tex;
      // the hand: in from the bottom edge, rubbing, out, back with the pencil, the smile, away
      const inE = sstep(32.92, 33.1, t) * (1 - sstep(33.58, 33.72, t)), inP = sstep(33.72, 33.86, t) * (1 - sstep(34.42, 34.58, t)), k = Math.max(inE, inP);
      if (k > 0) { const rubT = t > GO - 0.12 && t < GO + 0.42, drawU = clamp01((t - LA + 0.12) / 0.54);
        let HP = inE > 0 ? paperW(0.5 + (rubT ? 0.06 * Math.sin(t * 34) : 0), 0.3 + (rubT ? 0.02 * Math.cos(t * 34) : 0)) : paperW(0.42 + 0.16 * drawU, 0.395 + 0.05 * Math.sin(PI * drawU));
        const OUT = paperW(0.55, 1.6, 0.25); HP = OUT.clone().lerp(HP, smooth(k)); const EL = HP.clone().add(paperW(0.6, 1.25, 0.22).sub(paperW(0.5, 0.3, 0)).setLength(0.3));
        HANDB.visible = true; HANDB.position.copy(HP).add(V(0, 0.05, 0)); HANDB.lookAt(HANDB.position.clone().add(HP.clone().sub(EL))); HANDG.visible = true; between(HANDG.userData.sl, HP, EL, 1); HANDG.position.set(0, 0, 0);
        const tool = inE > 0 ? SR.eraser : SR.pencil; tool.visible = true; tool.position.copy(HP).add(V(0, 0.022, 0)); if (inE > 0) { tool.quaternion.copy(HANDB.quaternion); tool.translateZ(0.035); } else tool.rotation.set(0.5, 0.4, -0.3); }
      // the maquette on the taboret watches the paper, then swaps the scowl for a smile (hat back, no toothpick)
      const TBW = SW(DT[0] + 0.52, 1.06, DT[1] - 0.22), good = t >= SO;
      CL.mode(1 - sstep(SO, SO + 0.18, t));
      guy(clay, t, 'story', TBW.x - O.story.x, TBW.z - O.story.z, { y: 1.06, yaw: dt0Yaw(), pose: good ? 'cheer' : 'hips', expr: good ? 'happy' : 'angry', at: (t > 33.15 && t < 33.5) || (t > 33.95 && t < 34.4) ? paperW(0.5, 0.33).add(V(0, 0.5, 0)) : camPos(), mouth: 0, headRoll: good ? 0.12 : 0, headPitch: -0.18 });
      if (t > SO) { sparkle(t, headW(clay).add(V(0, 0.15, 0)), SO, { n: 6, r: 0.18, s: 0.05 }); spr('spark', headW(clay).add(V(0.12, 0.18, 0)), 0.07 * popK(t, SO, 0.1), { add: true }); }
    },
  };
  const rdCam = (u) => { const P = paperW(0.5, -0.27 - 0.03 * u, 0), N = V(0, 0, 1).applyQuaternion(SR.redrawP.getWorldQuaternion(new THREE.Quaternion())), D = paperW(0.5, 1, 0).sub(paperW(0.5, 0, 0)).normalize();
    const a = 0.62 - 0.1 * u, dir = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(D, Math.sin(a)); return { pos: P.clone().addScaledVector(dir, 1.3 - 0.06 * u), look: P, fov: 47, roll: -0.1 + 0.2 * u }; };
  const dt0Yaw = () => { const D = paperW(0.5, 1, 0).sub(paperW(0.5, 0, 0)); return Math.atan2(D.x, D.z); };
  const camPos = () => rdCam(0.5).pos;

  // ================================================================ block 4a: the room in the 1994 afternoon (sheriff, sheriff2, jealous, window)
  // the toys on the braided rug (room coords); the elephant lies on his side until the cowboy stands him up (sheriff2)
  const RUG = { cow: [0.9, 2.3], ele: [2.3, 2.4], bear: [-0.95, 0.15], rag: [0.1, -1.1], jack: [3.75, -1.35], duck: [-1.35, 2.85] };
  const yawFace = (P, T) => Math.atan2(T[0] - P[0], T[1] - P[1]);
  // the elephant at P (room), facing angle phi (as a character's yaw), tipped over by tip (0 upright .. 1 on his side)
  const eleAt = (t, P, phi, o = {}) => { ELE.reset(); place(ELE.g, RW(P[0], 0, P[1]), phi - PI / 2); const tip = o.tip ?? 0;
    ELE.g.rotation.order = 'YXZ'; ELE.g.rotation.x = -tip * PI / 2 * 0.96; ELE.g.position.y += 0.42 * Math.sin(tip * PI / 2);
    ELE.key.rotation.x = t * (o.wind ?? 2); ELE.trunk.rotation.z = o.trunk ?? 0.15 * Math.sin(t * 2.2); ELE.head.rotation.y = o.headY ?? 0.08 * Math.sin(t * 1.3);
    if (!tip) ELE.body.position.y = 0.72 + 0.02 * Math.sin(t * 5); return ELE; };
  const bearAt = (t, P, phi, o = {}) => { BEAR.reset(); BEAR.g.visible = true; place(BEAR.g, RW(P[0], 0, P[1]), phi); BEAR.body.rotation.z = 0.04 * Math.sin(t * 1.7); BEAR.head.rotation.z = 0.08 * Math.sin(t * 1.1 + 1); return BEAR; };
  const jackAt = (t, P, phi, o = {}) => { JACK.reset(); place(JACK.g, RW(P[0], 0, P[1]), phi); JACK.lid.rotation.x = -1.9; JACK.pop((o.pop ?? 1) * (1 + 0.05 * Math.sin(t * 6))); JACK.head.rotation.z = 0.15 * Math.sin(t * 3); JACK.crank.rotation.x = t * 2; return JACK; };
  const duckAt = (t, P, phi) => { DUCK.reset(); place(DUCK.g, RW(P[0], 0, P[1]), phi - PI / 2); DUCK.g.rotation.z = 0.08 * Math.sin(t * 2.4); DUCK.head.rotation.z = 0.12 * Math.sin(t * 1.7); return DUCK; };

  // ---------------------------------------------------------------- sheriff~ (34.85 - 36.09): the drawing becomes the toy in the same pose (one arm up);
  // the crane comes down from the rug to his eye line: the new cowboy, in the afternoon sun, pushes his hat back and smiles
  const SHH = RW(RUG.cow[0], 2.0, RUG.cow[1]);
  const SH0 = aim(SHH, { d: 4.6, az: 0.16, el: 0.42, fov: 40, sx: 0.5, sy: 0.47 }), SH1 = aim(SHH, { d: 4.3, az: -0.06, el: 0.1, fov: 40, sx: 0.5, sy: 0.42 });
  shots.sheriff = { set: 'room94', cap: 0.85, dof: 'auto', hand: 0.003, focus: () => headW(cow), motionBlur: 0.008,
    cam: cam((c) => mixCam(SH0, SH1, 1 - Math.pow(1 - clamp01((c.t - 34.85) / 1.24), 2.2))),
    act: (c) => { const t = c.t, SB = c.mark('sombrero', 35.0); roomLife(t, c, { storm: false }); c.key(cow);
      const hb = sstep(SB - 0.12, SB + 0.02, t) * (1 - sstep(SB + 0.32, SB + 0.5, t));
      cowAt(t, 'room', RUG.cow[0], RUG.cow[1], { mode: 0, yaw: 0.1, pose: [[0, 'wave'], [SB - 0.1, 'idle'], [35.55, 'hips']], expr: [[0, 'happy'], [SB + 0.1, 'happy']], at: SH1.pos, headPitch: -0.12 * hb, headRoll: 0.08 * sstep(SB, SB + 0.3, t), react: [[SB + 0.08, 'nod', { k: 0.5 }]] });
      CW.mode(lerp(0.62, 0, sstep(SB - 0.02, SB + 0.16, t))); CW.pick.visible = false;
      cow.root.updateMatrixWorld(true); const BR = headW(cow).addScaledVector(fwd(cow.root), 0.62).add(V(0, 0.18 + 0.18 * sstep(SB - 0.02, SB + 0.16, t), 0)).addScaledVector(rightOf(cow.root), -0.12);
      blendReach(cow, 1, BR, hb, { toFace: true, pole: [1, 0.2, 0.4] });
      if (t > SB) { sparkle(t, headW(cow).add(V(0.25, 0.55, 0.3)), SB + 0.05, { n: 7, r: 0.45, s: 0.2, dur: 0.6 }); spr('star', headW(cow).add(V(0.7, 0.45, 0.4)), 0.3 * popK(t, SB + 0.05, 0.15) * (1 - sstep(SB + 0.45, SB + 0.6, t)), { top: true }); }
      // the toys around him on the rug: the elephant still on his side, the bear with the red hanky, the jack, the duck
      eleAt(t, RUG.ele, 1.2, { tip: 1 }); bearAt(t, RUG.bear, 0.5); jackAt(t, RUG.jack, -0.3); duckAt(t, RUG.duck, 0.6);
      guy(rag, t, 'room', RUG.rag[0], RUG.rag[1], { yaw: 0.25, pose: 'idle', expr: 'happy', at: headW(cow) });
      ELE.g.updateMatrixWorld(true); ELE.cap.position.copy(ELE.head.worldToLocal(RW(CAPF[0], 0.08, CAPF[1]))); ELE.cap.rotation.set(0.2, 0, 1.4);
    },
  };

  // ---------------------------------------------------------------- sheriff2 (36.09 - 38.30): a low orbit round the rug: he stands the fallen
  // elephant up and pops the cap back on (36.6); the bear sleeps under the red hanky; the toys applaud (37.98)
  const S2C = RW(1.7, 1.1, 2.4), S2P = [1.45, 2.85], CAPF = [1.95, 2.72];
  shots.sheriff2 = { set: 'room94', cap: 0.85, dof: 'auto', hand: 0.004, focus: () => headW(cow), motionBlur: 0.008,
    cam: cam((c) => { const u = clamp01((c.t - 36.09) / 2.21); return aim(S2C, { d: 6.9 - 0.5 * u, az: lerp(1.5, 1.12, smooth(u)), el: 0.2 + 0.04 * u, fov: 44, sx: 0.5, sy: 0.5 }); }),
    act: (c) => { const t = c.t, LV = c.mark('levanta', 36.6), AP = c.mark('aplausos', 37.98); roomLife(t, c, { storm: false }); c.key(cow, ELE.g);
      const Wk = walkPath(t, [[36.09, RUG.cow[0], RUG.cow[1]], [36.4, S2P[0], S2P[1]]], { scale: 1 });
      const lift = sstep(LV - 0.2, LV, t), KK = LV + 0.25, capK = clamp01((t - KK) / 0.32);
      cowAt(t, 'room', null, null, { mode: 0, walk: Wk, yaw: t > 36.4 ? yawFace(S2P, RUG.ele) + 0.9 * sstep(37.55, 37.85, t) : undefined, pose: 'idle', expr: [[0, 'happy'], [AP, 'happy']], at: t < 37.55 ? RW(RUG.ele[0], 1.0, RUG.ele[1]) : RW(8, 2.2, 6),
        lean: 0.28 * pulse(t, LV - 0.3, LV + 0.15, 0.12), react: [[AP + 0.02, 'nod', { k: 0.6 }]] });
      CW.pick.visible = false;
      // the lift: both hands under the elephant's back, he heaves him upright; then the right hand pops the cap on
      eleAt(t, RUG.ele, 1.2, { tip: 1 - lift, trunk: t > AP ? 1.4 * sstep(AP, AP + 0.15, t) : undefined }); ELE.g.updateMatrixWorld(true);
      const kick = pulse(t, KK - 0.12, KK + 0.18, 0.08); cow.legs[0].pivot.rotation.x -= 0.9 * kick; cow.legs[0].knee.rotation.x += 0.3 * kick;
      const EB = ELE.body.getWorldPosition(V());
      for (const s of [-1, 1]) blendReach(cow, s, EB.clone().addScaledVector(rightOf(cow.root), -s * 0.25).add(V(0, 0.15, 0)), pulse(t, LV - 0.3, LV + 0.12, 0.1), { pole: [s, -0.5, 0] });
      const CH = ELE.head.localToWorld(ELE.capRest.clone()), CF = RW(CAPF[0], 0.08, CAPF[1]);
      if (t < KK) { ELE.cap.position.copy(ELE.head.worldToLocal(CF)); ELE.cap.rotation.set(0.2, 0, 1.4); }
      else { const P = CF.clone().lerp(CH, capK).add(V(0, 1.3 * Math.sin(PI * capK), 0)); ELE.cap.position.copy(ELE.head.worldToLocal(P)); ELE.cap.rotation.set(0.2 * (1 - capK), 0, -0.15 * capK + (1.4 + 6.3 * capK) * (1 - capK)); }
      if (t > KK + 0.32) { sparkle(t, CH.clone().add(V(0, 0.15, 0)), KK + 0.32, { n: 6, r: 0.35, s: 0.16, dur: 0.5 }); spr('star', CH.clone().add(V(0.3, 0.5, 0.2)), 0.28 * popK(t, KK + 0.32, 0.14) * (1 - sstep(KK + 0.7, KK + 0.85, t)), { top: true }); }
      // the bear asleep under the red hanky (zz), awake and clapping at the applause; the rag doll and the jack applaud too
      const wake = sstep(AP - 0.15, AP, t);
      bearAt(t, RUG.bear, 0.55); BEAR.head.rotation.x = 0.35 * (1 - wake); BEAR.arms.forEach((a, i) => a.rotation.set(-1.3 * wake, 0, (i ? -1 : 1) * (0.35 + wake * (0.55 + 0.35 * Math.sin(t * 26)))));
      HANKY.visible = true; place(HANKY, RW(RUG.bear[0] + 0.18, 0.62, RUG.bear[1] + 0.32), 0.55, { rx: -PI / 2 + 0.35 + 0.25 * wake }); HANKY.scale.setScalar(0.95);
      if (t < AP) spr('zz', RW(RUG.bear[0] + 0.2, 1.9 + 0.2 * ((t * 0.8) % 1), RUG.bear[1] + 0.2), 0.3, { top: true, op: 0.9 });
      guy(rag, t, 'room', RUG.rag[0], RUG.rag[1], { yaw: yawFace(RUG.rag, S2P), pose: 'idle', expr: [[0, 'happy']], at: headW(cow), react: [[AP - 0.02, 'clap', { dur: 1.2 }]] });
      jackAt(t, RUG.jack, -0.5, { pop: 1 + 0.25 * pulse(t, AP, AP + 0.4, 0.1) }); duckAt(t, RUG.duck, 0.9);
      if (t > AP) { for (let i = 0; i < 3; i++) spr('star', RW(-0.6 + 1.6 * i, 2.4 + 0.3 * Math.sin(i * 2 + t * 6), -0.6 + 0.5 * i), 0.22 * popK(t, AP + 0.06 * i, 0.15), { top: true }); spr('cuac', RW(RUG.duck[0] + 0.3, 1.6, RUG.duck[1]), 0.36 * popK(t, AP + 0.1, 0.15), { top: true, rot: 0.1 }); }
    },
  };

  // ---------------------------------------------------------------- jealous! (38.30 - 39.76): a close-up, still, a focus pull: behind him, soft, the toys
  // ring the astronaut in his rocket pose («¡oooh!»); the focus comes to the cowboy in front: arms crossed, sulking (39.45)
  const JC = [3.9, 3.45], AJ = [0.6, -1.4];
  const JH = RW(JC[0], 1.85, JC[1]), JL0 = aim(JH, { d: 3.7, az: 0.34, el: -0.03, fov: 36, sx: 0.68, sy: 0.5 }), JL1 = aim(JH, { d: 3.5, az: 0.3, el: -0.02, fov: 36, sx: 0.67, sy: 0.49 });
  shots.jealous = { set: 'room94', cap: 0.85, dof: 'auto', hand: 0.002, get focus() { const k = sstep(38.85, 39.15, NOW); return headW(astro).lerp(headW(cow), k); }, motionBlur: 0.004,
    cam: cam((c) => mixCam(JL0, JL1, smooth(clamp01((c.t - 38.3) / 1.46)))),
    act: (c) => { const t = c.t, OO = c.mark('oooh', 38.35), CZ = c.mark('cruza', 39.45); roomLife(t, c, { storm: false }); c.key(cow);
      // the astronaut: crouch, hop, arms up together (the rocket), the helmet bulb and the chest light blinking
      astroAt(t, 'room', AJ[0], AJ[1], { yaw: yawFace(AJ, [JL0.pos.x - O.room.x, JL0.pos.z - O.room.z]) - 0.15, pose: [[0, 'hips'], [OO, 'armsUp']], expr: 'happy', jump: [OO + 0.05, { h: 0.5, dur: 0.5 }], at: JL0.pos, headPitch: -0.15 });
      AS.lightM.color.set('#fff4a0').multiplyScalar(1.2 + 0.8 * Math.sin(t * 12));
      if (t > OO + 0.5) puff(t, RW(AJ[0], 0.2, AJ[1]), OO + 0.55, { kind: 'dust', n: 6, r: 0.5, s: 0.4, op: 0.5, dur: 0.5 });
      if (t > OO) sparkle(t, headW(astro).add(V(0, 0.8, 0)), OO + 0.4, { n: 8, r: 0.7, s: 0.22, dur: 0.8 });
      // the toys in a ring round him, all looking up at him
      const AH = headW(astro);
      eleAt(t, [AJ[0] + 1.6, AJ[1] + 0.9], yawFace([AJ[0] + 1.6, AJ[1] + 0.9], AJ), { trunk: 1.2 + 0.2 * Math.sin(t * 5) });
      bearAt(t, [AJ[0] - 1.5, AJ[1] - 0.6], yawFace([AJ[0] - 1.5, AJ[1] - 0.6], AJ)); BEAR.head.rotation.x = -0.25; BEAR.arms.forEach((a, i) => a.rotation.set(-1.6, 0, (i ? -1 : 1) * (0.4 + 0.3 * Math.sin(t * 20))));
      guy(rag, t, 'room', AJ[0] - 1.4, AJ[1] + 0.75, { yaw: yawFace([AJ[0] - 1.4, AJ[1] + 0.75], AJ), pose: 'cheer', expr: 'happy', at: AH });
      jackAt(t, [AJ[0] - 0.5, AJ[1] - 1.4], yawFace([AJ[0] - 0.5, AJ[1] - 1.4], AJ)); duckAt(t, [AJ[0] + 1.2, AJ[1] - 1.0], yawFace([AJ[0] + 1.2, AJ[1] - 1.0], AJ));
      if (t > OO) for (let i = 0; i < 2; i++) spr('oooh', RW(AJ[0] + (i ? 1.7 : -1.6), 2.7 + 0.1 * i, AJ[1] + (i ? 0.9 : 0.2)), 0.4 * popK(t, OO + 0.1 + 0.15 * i, 0.18) * (1 - sstep(39.2, 39.4, t)), { top: true, rot: i ? 0.1 : -0.1 });
      // the cowboy in front: fists on hips, sulking; the arms cross with a huff and the head turns away
      const cr = sstep(CZ - 0.12, CZ + 0.02, t);
      cowAt(t, 'room', JC[0], JC[1], { mode: 0, yaw: 0.05, pose: 'hips', expr: [[0, 'sad'], [38.9, 'angry']], at: t < CZ ? headW(astro) : JL1.pos.clone().add(V(2.5, 0.4, 0)), headPitch: 0.08 - 0.12 * cr, headRoll: -0.1 * cr, browLift: 0, react: [[CZ, 'flinch']] });
      CW.pick.visible = false; crossArms(cow, cr);
      if (t > CZ) steam(t, headW(cow).add(V(0.1, 1.05, 0)), { n: 3, s: 0.22, h: 0.4 });
    },
  };

  // ---------------------------------------------------------------- window (39.76 - 42.37): on the desk, the cowboy shoves the pencil box at the
  // astronaut to hide him; he backs off, steps on a marble (40.55), rolls back over the sill and out of the open window (41.3);
  // the camera cranes up after him: head first into the mud bed below (42.1), the cowboy with his hands on his hat
  const AWP = [2.3, -7.85], MAR0 = [2.2, -8.4], BOX0 = [4.0, -6.9], BOX1 = [3.35, -7.35], OUTL = V(1.9, -2.5, -13.5);
  const WN0 = { pos: RW(-3.3, 5.7, -5.9), look: RW(2.3, 4.85, -7.45), fov: 54, roll: 0.01 }, WN0b = { pos: RW(-3.0, 6.0, -6.4), look: RW(2.6, 4.9, -7.85), fov: 52, roll: 0.0 },
    WN1 = { pos: RW(2.2, 9.8, -8.6), look: RW(1.4, -1.6, -15.0), fov: 44, roll: 0.03 }, WNB = RW(-0.2, 10.8, -6.0);
  const winAst = (t) => { // the astronaut's feet (room coords) and his backward tilt: the back-pedal, the roll on the marble, the fall
    const CN = 40.55, CA = 41.3, LD = 42.1;
    if (t < 40.3) return { p: V(AWP[0], 3.95, AWP[1]), r: 0 };
    if (t < CN) { const u = (t - 40.3) / 0.25; return { p: V(lerp(AWP[0], MAR0[0], u), 3.95, lerp(AWP[1], MAR0[1], u)), r: -0.08 * u }; }
    if (t < CA) { const u = (t - CN) / (CA - CN), e = u * u; return { p: V(lerp(MAR0[0], 2.1, e), 3.95 + 0.52 + 0.08 * e, lerp(MAR0[1], -9.55, e)), r: -0.12 - 0.35 * u + 0.12 * Math.sin(u * 18) }; }
    const u = clamp01((t - CA) / (LD - CA)); return { p: V(lerp(2.1, OUTL.x, u), lerp(4.55, OUTL.y + 1.45, u * u) + 0.8 * Math.sin(PI * Math.min(1, u * 1.6)) * (1 - u), lerp(-9.55, OUTL.z, u)), r: lerp(-0.6, -(PI - 0.35), Math.sqrt(u)) }; };
  shots.window = { set: 'room94', cap: 0.85, dof: 'auto', hand: 0.006, get focus() { return NOW < 41.2 ? headW(astro) : NOW < 41.6 ? headW(cow) : RW(OUTL.x, OUTL.y + 1, OUTL.z); }, get motionBlur() { return NOW > 41.2 && NOW < 42.0 ? 0.02 : 0.008; },
    cam: cam((c) => { const A = mixCam(WN0, WN0b, smooth(sstep(40.5, 41.35, c.t))), u = smooth(clamp01((c.t - 41.32) / 0.72)), M = mixCam(A, WN1, u);
      M.pos = A.pos.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(WNB, 2 * u * (1 - u)).addScaledVector(WN1.pos, u * u); return M; }),
    act: (c) => { const t = c.t, BA = c.mark('baul', 39.8), CN = c.mark('canica', 40.55), CA = c.mark('cae', 41.3), PL = c.mark('plaf2', 42.1); roomLife(t, c, { storm: false, wind: 0.08 }); c.key(cow, astro); RM.leaves[0].rotation.y = -2.75; RM.leaves[1].rotation.y = 2.75; RM.lamp.group.visible = false; RM.curtains[0].position.x = -1.25; RM.curtains[1].position.x = 5.1;
      // the pencil box shoved along the desk, the cowboy behind it
      const bk = smooth(clamp01((t - BA) / 0.75)), BX = lerp(BOX0[0], BOX1[0], bk), BZ = lerp(BOX0[1], BOX1[1], bk), byaw = Math.atan2(BOX1[0] - BOX0[0], BOX1[1] - BOX0[1]);
      PBOX.visible = true; place(PBOX, RW(BX, 3.95, BZ), byaw);
      const run = sstep(41.38, 41.75, t), CWP = [lerp(BX - 1.05 * Math.sin(byaw), 3.45, run), lerp(BZ - 1.05 * Math.cos(byaw), -8.8, run)];
      RM.clutter.visible = false;   // the giant books in the foreground read as an unexplained green block from this angle
      const pushK = 1 - sstep(40.6, 40.85, t);
      cowAt(t, 'room', CWP[0], CWP[1], { mode: 0, y: 3.95, yaw: t < 41.3 ? byaw : lerp(byaw, -1.0, sstep(41.3, 41.45, t)) - (PI - 1.0 - 0.25) * sstep(41.62, 41.8, t), pose: 'idle', expr: [[0, 'smirk'], [CN + 0.1, 'shock']], at: t < 41.3 ? headW(astro) : WN0b.pos,
        lean: 0.32 * pushK + 0.1 * Math.sin(t * 9) * pushK * (bk < 1 ? 1 : 0) + 0.4 * sstep(41.75, 41.95, t), headPitch: 0.35 * sstep(41.75, 41.95, t), mouth: t > CA ? 0.7 + 0.2 * Math.sin(t * 20) : 0, react: [[CN + 0.05, 'take', { dur: 0.6 }]] });
      CW.pick.visible = false;
      if (pushK > 0) for (const s of [-1, 1]) blendReach(cow, s, RW(BX, 4.42, BZ).addScaledVector(V(-Math.sin(byaw), 0, -Math.cos(byaw)), 0.47).addScaledVector(V(Math.cos(byaw), 0, -Math.sin(byaw)), s * 0.42), pushK, { pole: [s, -0.6, 0] });
      if (t > CA - 0.05) handsOnHead(cow, sstep(CA - 0.05, CA + 0.12, t), t);
      if (t > CA) spr('no', headW(cow).add(V(-0.2, 1.0, -0.75)), 0.62 * popK(t, CA + 0.05, 0.16) * (1 - sstep(41.75, 41.9, t)), { top: true, rot: -0.08 });
      // the marble: on the desk, flicked by the box into his path, then under his boot, rolling with him to the sill
      MARBLE.visible = true; MARBLE.scale.setScalar(2.1);
      const F = winAst(t), fl = smooth(clamp01((t - 40.15) / 0.35)), MP = t < CN ? V(lerp(2.85, MAR0[0], fl), 3.95 + 0.27, lerp(-7.7, MAR0[1], fl)) : t < CA ? V(F.p.x, 3.95 + 0.27 + 0.08 * ((t - CN) / (CA - CN)) ** 2, F.p.z) : (() => { const u = clamp01((t - CA - 0.08) / 0.7); return V(lerp(2.1, OUTL.x + 0.9, u), lerp(4.3, OUTL.y + 0.27, u * u) + 0.6 * Math.sin(PI * Math.min(1, u * 1.8)) * (1 - u), lerp(-9.45, OUTL.z + 0.7, u)); })();
      MARBLE.position.copy(RW(MP.x, MP.y, MP.z)); MARBLE.rotation.set(t * 9, 0, t * 4);
      // the astronaut: striking poses for the room, then backing off from the box, the marble, the wheel of arms, out
      const air = t >= CA, down = t >= PL;
      astroAt(t, 'room', F.p.x, F.p.z, { y: F.p.y, yaw: -1.05, pose: t < 40.1 ? [[0, 'hips'], [39.95, 'armsUp']] : 'flail', flail: t < 40.1 ? 0 : 1, expr: t < 40.1 ? 'happy' : down ? 'dizzy' : 'shock', at: t < 40.1 ? WN0.pos : null, mouth: t > CN && !down ? 0.8 : 0.1, headPitch: t < 40.1 ? -0.15 : 0 });
      if (t >= 40.3) { astro.root.rotation.order = 'YXZ'; astro.root.rotation.x = F.r; }
      if (t > CN && t < CA) astro.legs.forEach((Lg, i) => { Lg.pivot.rotation.x = 0.6 * Math.sin(t * 22 + i * PI); Lg.knee.rotation.x = 0.4 + 0.3 * Math.sin(t * 22 + i * PI + 1); });
      if (down) { const k2 = t - PL; astro.root.position.copy(RW(OUTL.x, OUTL.y + 1.45 - 0.08 * Math.exp(-k2 * 8), OUTL.z)); astro.root.rotation.x = -(PI - 0.3) + 0.05 * Math.sin(k2 * 14);
        astro.legs.forEach((Lg, i) => { Lg.pivot.rotation.x = 0.5 * Math.sin(k2 * 20 + i * PI); Lg.knee.rotation.x = 0.5 + 0.4 * Math.sin(k2 * 20 + i * PI + 1); });
        puff(t, RW(OUTL.x, -2.2, OUTL.z), PL, { kind: 'mud', n: 12, r: 1.3, s: 0.8, op: 1, dur: 0.5, up: 1.5 }); spr('plaf', RW(OUTL.x + 0.9, -0.9, OUTL.z + 0.4), 0.85 * popK(t, PL, 0.12), { top: true, rot: 0.1 }); c.hit(PL, 0.4); }
      if (t > CN && t < CA + 0.5) spr('sweat', headW(astro).add(V(0.5, 0.5, 0.2)), 0.2, { top: true, rot: -0.4 });
      AS.lightM.color.set('#fff4a0').multiplyScalar(1.2 + 0.6 * Math.sin(t * 6));
    },
  };

  // ================================================================ block 4b: Disney says yes (green), the recording in Los Angeles (hanks, trash)
  // ---------------------------------------------------------------- green! (42.37 - 44.38): the same office by day, the blinds open: a lateral track
  // past the coffee table along the sofa; the executives laugh at the new reel (43.05); Schneider punches the air; at «verde»
  // (43.81) the toy traffic light on the coffee table goes from red to green
  const GR0 = { pos: OW(1.2, 0.88, 0.48), look: OW(-2.75, 1.12, -0.1), fov: 54, roll: -0.012 }, GR1 = { pos: OW(1.2, 0.84, -0.14), look: OW(-2.75, 1.08, -0.5), fov: 54, roll: 0.01 };
  const GSEAT = [[ex1, SOFA_X + 0.08, -1.3, PI / 2], [schn, SOFA_X + 0.08, -0.5, PI / 2], [ex2, SOFA_X + 0.08, 0.3, PI / 2]];
  const LIGHTW = () => { OF.light.updateWorldMatrix(true, false); return OF.light.localToWorld(V(0, 0.2, 0.06)); };
  const THUMB = prop(new THREE.Group()); { const th = outline(mesh(new THREE.CapsuleGeometry(0.03, 0.075, 4, 10), toonMat(PAL.schn.skin || '#f0cfb2')), 0.009); th.position.set(0, 0.085, 0); THUMB.add(th); }
  shots.green = { set: 'office94', cap: 0.85, dof: 'auto', hand: 0.003, focus: () => NOW < 43.6 ? headW(schn) : LIGHTW(), motionBlur: 0.006,
    cam: cam((c) => mixCam(GR0, GR1, smooth(clamp01((c.t - 42.37) / 2.01)))),
    act: (c) => { const t = c.t, RI = c.mark('risas', 43.05), SE = c.mark('semaforo', 43.81);
      officeLife(t, c, { tvI: 0.9, glow: 0.04 }); OF.sunL.intensity = 2.0; c.key(schn, OF.light);
      reelAt(t, { mode: 'new', k: clamp01((t - 42.37) / 2.0), tc: t });
      OF.setLight(t < SE ? 0 : 2); OF.light.position.set(-0.35, 0.435, -0.05); OF.light.rotation.y = PI / 2; OF.light.scale.setScalar(1.6);
      GSEAT.forEach(([ch, x, z, yaw], i) => sitAt(ch, t, x, z, yaw, { at: i === 1 && t > 43.4 ? mixCam(GR0, GR1, 0.6).pos : TVC(), expr: [[0, i === 1 ? 'smirk' : 'happy'], ...(i === 1 ? [[RI, 'happy']] : [])], pose: 'idle', react: i === 1 ? [[RI + 0.05, 'laugh', { dur: 0.5 }], [43.52, 'nod', { k: 0.8 }]] : [[RI + 0.08 * i, 'laugh', { dur: 1.4 }]] }));
      // Schneider, happy, turns to us with a nod and a thumbs up (43.5 - 43.8 and held)
      { const up = pulse(t, 43.42, 44.32, 0.12); if (up > 0) { blendReach(schn, 1, headW(schn).addScaledVector(fwd(schn.root), 0.4).addScaledVector(rightOf(schn.root), 0.38).add(V(0, -0.44, 0)), up, { pole: [1, -0.6, 0.2] });
        if (up > 0.6) { THUMB.visible = true; THUMB.position.copy(handOf(schn, 1)); THUMB.rotation.set(0, 0, -0.15); THUMB.scale.setScalar(1.2 * sstep(0.6, 0.9, up)); } } }
      // ex2 slaps her knee, ex1 wipes a tear; ex3 behind the sofa, leaning on its back, doubled up
      blendReach(ex2, 1, front(ex2, 0.4, -0.2, -1.05).add(V(0, 0.05 * Math.abs(Math.sin(t * 14)), 0)), pulse(t, RI + 0.1, 44.3, 0.12), { pole: [1, -0.5, 0] });
      guy(ex3, t, 'office', SOFA_X - 0.75, -0.95, { yaw: PI / 2 - 0.15, pose: 'idle', expr: 'happy', at: TVC(), lean: 0.15, react: [[RI + 0.12, 'laugh', { dur: 1.4 }]] });
      if (t > RI) for (let i = 0; i < 3; i++) spr(i % 2 ? 'ja' : 'jaR', headW(GSEAT[i][0]).add(V(0.25, 0.55 + 0.05 * Math.sin(t * 9 + i), 0.15)), 0.22 * popK(t, RI + 0.08 * i, 0.15) * (1 - sstep(43.7, 43.85, t)), { top: true, rot: (i - 1) * 0.15 });
      // the light: the click to green, a little sparkle and the «ding»
      if (t > SE) { const LP = LIGHTW(); sparkle(t, LP.clone().add(V(0, -0.1, 0)), SE, { n: 7, r: 0.18, s: 0.06, dur: 0.5 }); spr('flash', LP.clone().add(V(0, -0.18, 0.05)), 0.16 * (1 - sstep(SE, SE + 0.3, t)), { add: true, top: true }); c.hit(SE, 0.15); }
    },
  };

  // ---------------------------------------------------------------- hanks! (44.38 - 47.78): the recording room in Los Angeles: a slow orbit round the ribbon
  // mic: the voice, headphones on, acts with his whole body; REC (44.45); he pushes back an imaginary hat (45.7), the director on
  // his stool copies him, and so does the clay maquette on the music stand
  const VP = [0.0, -0.55], HKC = TW(0, 1.6, -0.45), DIRS = [-2.0, -1.1], MSP = [0.85, -0.05], MSW = () => { ST.ms.updateWorldMatrix(true, false); return ST.ms.localToWorld(V(0.1, 1.49, -0.05)); };
  const hatPush = (ch, side, t0, t, k = 1) => { // the hand up to the brim of a hat that is not there, a push back, the hand away
    const a = sstep(t0 - 0.2, t0, t) * (1 - sstep(t0 + 0.35, t0 + 0.55, t)), up = sstep(t0, t0 + 0.2, t);
    if (a > 0) blendReach(ch, side, headW(ch).addScaledVector(fwd(ch.root), (0.5 - 0.15 * up) * ch.root.scale.x).add(V(0, (0.28 + 0.2 * up) * ch.root.scale.x, 0)).addScaledVector(rightOf(ch.root), -side * 0.1 * ch.root.scale.x), a * k, { toFace: true, pole: [side, 0.3, 0.3] });
    return a * up; };
  shots.hanks = { set: 'studio', cap: 0.85, dof: 'auto', hand: 0.003, focus: () => headW(voice), motionBlur: 0.006,
    cam: cam((c) => { const u = smooth(clamp01((c.t - 44.38) / 3.4)); return aim(HKC, { d: 4.1 - 0.15 * u, az: lerp(0.56, 0.46, u), el: lerp(0.0, 0.25, u), fov: 50, sx: 0.52, sy: 0.42 }); }),
    act: (c) => { const t = c.t, RC = c.mark('rec', 44.45), SH = c.mark('sombreroimag', 45.7); c.key(voice, clay);
      // the mic at mouth height, off to camera-left of his face (the boom stand follows it out of frame)
      ST.mic.position.set(-0.6, 1.45, -0.12); ST.stand.position.set(-1.5, 0, -0.62); ST.stand.scale.y = 1.45 / 1.78;
      ST.datAt(t, t >= RC); ST.recM.color.set('#ff2a1a').multiplyScalar(t >= RC ? 2.2 + 0.4 * Math.sin(t * 6) : 0.3); ST.onAir.material.color.set('#ff3020').multiplyScalar(t >= RC ? 2.0 : 0.4);
      ST.lamp.light.intensity = 0.7; c.flicker(ST.lamp.light, 0.04, 2); c.sway(ST.lamp.group, 0.006, 0.4); motes(t, TW(0, 1.9, 0), { n: 14, sx: 2.5, sy: 1.2, sz: 2, op: 0.3, s: 0.02 });
      // the voice: big gestures, the mouth going, the imaginary hat pushed back
      const ph = Math.floor((t - 44.38) / 0.55) % 3;
      // the imaginary hat: anticipation (a little crouch, chin down), the push (leans back, head back), follow-through (the hand flicks out, the head settles)
      const an = pulse(t, SH - 0.45, SH - 0.12, 0.1), fol = t > SH + 0.3 ? Math.exp(-(t - SH - 0.3) * 5) * Math.sin((t - SH - 0.3) * 14) : 0, hpk = sstep(SH, SH + 0.2, t) * (1 - sstep(SH + 0.4, SH + 0.8, t));
      guy(voice, t, 'studio', VP[0], VP[1], { yaw: 0.05 * Math.sin(t * 1.3), pose: t < SH - 0.25 ? ['open', 'talk', 'point'][ph] : 'idle', expr: [[0, 'happy'], [45.1, 'smirk'], [SH + 0.1, 'happy']], at: ST.mic.getWorldPosition(V()).add(V(0, 0.25, 0)),
        mouth: t < SH - 0.45 || t > SH + 0.5 ? 0.35 + 0.35 * Math.abs(Math.sin(t * 13)) : 0.1, lean: 0.06 * Math.sin(t * 2.4) * (1 - an) + 0.1 * an - 0.14 * hpk, headPitch: 0.14 * an, headRoll: 0.08 * Math.sin(t * 1.9) - 0.1 * fol });
      const hp = hatPush(voice, -1, SH, t); voice.head.rotation.x -= 0.22 * hp + 0.06 * fol;
      const fl = pulse(t, SH + 0.35, SH + 0.85, 0.15); if (fl > 0) blendReach(voice, -1, headW(voice).addScaledVector(rightOf(voice.root), -0.62).addScaledVector(fwd(voice.root), 0.3).add(V(0, 0.12 - 0.15 * sstep(SH + 0.5, SH + 0.85, t), 0)), fl, { pole: [-1, 0.2, 0.3] });
      if (t > SH) spr('star', headW(voice).add(V(0.35, 0.75, 0.3)), 0.22 * popK(t, SH + 0.1, 0.15) * (1 - sstep(SH + 0.5, SH + 0.65, t)), { top: true });
      // the director on the stool, script on his knees, copying the gesture a beat later
      const DIRH = [-2.2, -2.2]; ST.stool.position.set(DIRH[0], 0, DIRH[1]);   // back and to the left, clear of the voice and the mic
      guy(dir, t, 'studio', DIRH[0], DIRH[1], { y: seatY(dir, 0.81), sit: 1, yaw: yawFace(DIRH, VP), pose: 'idle', expr: [[0, 'happy'], [SH + 0.2, 'smirk']], at: headW(voice), react: [[44.9, 'nod', { k: 0.5 }]] });
      PAD.visible = true; place(PAD, front(dir, 0.42, 0.0, -1.05), dir.root.rotation.y); PAD.scale.setScalar(1.4);
      hatPush(dir, 1, SH + 0.22, t);
      // the clay maquette on the ledge of the music stand, the same gesture last
      const MS = MSW(); CL.mode(0); CL.pick.visible = false;
      guy(clay, t, 'studio', MS.x - O.studio.x, MS.z - O.studio.z, { y: MS.y, yaw: ST.ms.rotation.y + PI + 0.25, pose: 'hips', expr: 'happy', at: headW(voice) });
      CL.mode(lerp(0.4, 0, sstep(SH + 0.4, SH + 0.6, t))); CL.pick.visible = false; hatPush(clay, 1, SH + 0.42, t);
      // the technician at his cart, headphones round his neck, riding a fader
      guy(tech, t, 'studio', DAT_T[0] + 0.45, DAT_T[1] - 0.45, { yaw: -0.5 - PI + PI, pose: 'idle', expr: 'neutral', at: TW(DAT_T[0], 0.95, DAT_T[1]), headPitch: 0.25 });
      blendReach(tech, 1, TW(DAT_T[0] + 0.2 + 0.03 * Math.sin(t * 2), 0.96, DAT_T[1] + 0.05), 0.9, { pole: [1, -0.5, 0] });
    },
  };

  // ---------------------------------------------------------------- trash (47.78 - 50.09): on the shoulder: with a theatrical swipe the voice sends the
  // tower of DAT tapes «1993» flying; they turn and unspool in the air and rain into the bin (49.35); the technician clutches his
  // head, the director laughs (49.8); the chip «80 MIN A LA BASURA»
  const TWR = [2.1, -0.1], TBIN = [BIN_P[0], BIN_P[1]], VTP = [2.95, -0.55];
  const tapeFly = (i, t) => { const T0 = 47.92 + 0.014 * i, T1 = 49.22 + 0.012 * i + 0.05 * hash(i, 4), P0 = TW(TWR[0] + 0.02 * (hash(i, 1) - 0.5), 0.425 + i * 0.046, TWR[1]);
    if (t < T0) return { p: P0, r: [0, 0.05 * (hash(i, 2) - 0.5), 0], st: 0 };
    const P1 = TW(TBIN[0] + 0.3 * (hash(i, 3) - 0.5), 0.62, TBIN[1] + 0.3 * (hash(i, 5) - 0.5)), G = 2.6 + 1.6 * hash(i, 6), T = T1 - T0, a = Math.min(t, T1 + 0.25) - T0;
    const Vv = P1.clone().sub(P0).add(V(0, 0.5 * G * T * T, 0)).multiplyScalar(1 / T), P = P0.clone().addScaledVector(Vv, a).add(V(0, -0.5 * G * a * a, 0));
    if (a > T) P.y = Math.max(0.12, P.y);
    return { p: P, r: [a * (4 + 5 * hash(i, 7)), a * 3 * (hash(i, 8) - 0.5), a * (3 + 4 * hash(i, 9))], st: a > T ? 2 : 1 }; };
  const ribbonAt = (m, i, t) => { const pts = []; for (let k = 0; k < 9; k++) { const q = tapeFly(i, t - k * 0.05).p; pts.push(q.add(V(0.04 * Math.sin(t * 9 + k + i), -0.02 * k, 0.04 * Math.cos(t * 7 + k)))); }
    m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.006, 4); m.visible = true; m.position.set(0, 0, 0); };
  const TR0 = { pos: TW(-0.6, 1.55, 3.4), look: TW(1.9, 1.1, -0.4), fov: 48, roll: 0.02 }, TR1 = { pos: TW(-0.3, 1.6, 3.3), look: TW(1.95, 1.15, -0.4), fov: 48, roll: -0.02 }, TDP = [2.8, -2.05];
  shots.trash = { set: 'studio', cap: 0.85, dof: 'auto', hand: 0.012, focus: () => NOW < 49.5 ? headW(voice) : headW(dir), get motionBlur() { return NOW > 47.85 && NOW < 48.3 ? 0.016 : 0.009; },
    cam: cam((c) => { const A = mixCam(TR0, TR1, smooth(clamp01((c.t - 47.78) / 1.0))); A.look.y += 0.35 * pulse(c.t, 48.1, 49.3, 0.4); return A; }),
    act: (c) => { const t = c.t, MZ = c.mark('manotazo', 47.9), BS = c.mark('basura', 49.35), RS = c.mark('risa', 49.8); c.key(voice, ST.bin);
      ST.datAt(t, false); ST.lamp.light.intensity = 0.7; c.flicker(ST.lamp.light, 0.04, 2); c.sway(ST.lamp.group, 0.006, 0.4);
      // the tapes: the tower, the burst, the arcs, into the bin
      DATS.forEach((tp, i) => { const F = tapeFly(i, t); tp.visible = F.st < 2 || t < BS + 0.1; tp.position.copy(F.p); tp.rotation.set(...F.r); if (F.st === 2) tp.visible = false; });
      ST.ribbons.forEach((m, k) => { if (t > MZ + 0.05 && t < BS + 0.05) ribbonAt(m, 3 + k * 3, t); });
      if (t > BS - 0.05) { spr('paf', TW(TBIN[0] - 0.1, 1.15, TBIN[1] + 0.2), 0.45 * popK(t, BS, 0.12) * (1 - sstep(BS + 0.4, BS + 0.55, t)), { top: true, rot: -0.1 }); puff(t, TW(TBIN[0], 0.8, TBIN[1]), BS, { kind: 'dust', n: 6, r: 0.3, s: 0.2, op: 0.6, dur: 0.5 }); c.hit(BS, 0.35); }
      // the voice: wind-up, the swipe (right arm across), arms wide, then he laughs too
      const wind = sstep(47.78, 47.86, t) * (1 - sstep(47.88, 47.92, t)), sw = sstep(47.86, 47.98, t) * (1 - sstep(48.25, 48.5, t));
      guy(voice, t, 'studio', VTP[0], VTP[1], { yaw: yawFace(VTP, TWR) + 0.3 * wind - 0.5 * sw, pose: t < 48.4 ? 'idle' : 'open', expr: [[0, 'smirk'], [48.3, 'happy']], at: t < 49.3 ? tapeFly(8, t).p : TR1.pos, lean: 0.15 * sw, react: [[RS + 0.05, 'laugh', { dur: 1.0 }]] });
      blendReach(voice, 1, front(voice, 0.55, -0.55 + 1.0 * sw, -0.75), Math.max(wind, sw), { pole: [1, -0.3, 0] });
      // the technician behind his cart: hands to the head; the director by the bin, laughing at the end
      guy(tech, t, 'studio', DAT_T[0] + 0.45, DAT_T[1] - 0.45, { yaw: yawFace([DAT_T[0] + 0.45, DAT_T[1] - 0.45], TWR) + 0.2, pose: 'idle', expr: [[0, 'neutral'], [48.0, 'shock']], at: tapeFly(5, t).p, react: [[48.0, 'take', { dur: 0.8 }]] });
      handsOnHead(tech, sstep(48.05, 48.25, t));
      guy(dir, t, 'studio', TDP[0], TDP[1], { yaw: yawFace(TDP, TWR) + 0.5 * sstep(49.5, 49.8, t), pose: 'idle', expr: [[0, 'happy']], at: t < 49.5 ? tapeFly(10, t).p : TR1.pos, react: [[48.05, 'flinch'], [RS, 'laugh', { dur: 1.2 }]] });
      if (t > RS) spr('ja', headW(dir).add(V(0.25, 0.6, 0.2)), 0.3 * popK(t, RS + 0.05, 0.15), { top: true, rot: -0.12 });
    },
  };

  // ================================================================ block 4c: 1995-1996 (premiere, money, oscar)
  // ---------------------------------------------------------------- premiere! (50.09 - 52.69): the mall atrium, November 1995: a crane rises from the
  // foot of the escalator with a family going up to the multiplex; the kid turns round and shows us his toy cowboy (ours);
  // camera flashes up by the marquee; a bunch of balloons gets away to the glass roof (52.35); the banner «TOY STORY · HOY»
  const ESC_X = -5.0, escP = (u, dx = 0) => MW(ESC_X + dx, 5 * u, 1.07 - 8.14 * u), escU = (u0, t) => u0 + 0.075 * (t - 50.09);
  const PR0 = { pos: MW(-4.2, 2.6, 3.8), look: MW(-4.95, 2.45, -0.8), fov: 50, roll: 0.0 }, PR1 = { pos: MW(-5.2, 6.6, 6.6), look: MW(-3.8, 4.6, -5.0), fov: 70, roll: 0.0 };
  const FLASHES = [50.5, 51.0, 51.4, 51.85];
  const prCam = (t) => { const u = smooth(clamp01((t - 50.8) / 1.84)), A = mixCam(PR0, PR1, u), kh = escP(escU(0.15, t), 0.22).add(V(0, 0.95, 0)); A.look.lerp(kh, 0.25 * (1 - sstep(50.6, 51.9, t))); A.look.x += 0.3 * Math.sin(PI * u); return A; };   // mid-rise the view drifts right: the family sinks out past the caption's left end
  shots.premiere = { set: 'mall', cap: 0.85, dof: 'auto', hand: 0.003, focus: () => (NOW < 51.6 ? headW(k1) : MA.banner.getWorldPosition(V())), motionBlur: 0.008,
    cam: cam((c) => prCam(c.t)),
    act: (c) => { const t = c.t, FL = FLASHES.map((x, i) => c.mark('flash', x)), GB = c.mark('globos', 52.35); c.key(k1, dollC);
      // the mall alive: the escalator steps, the marquee bulbs chasing, the neon, the fountain, the balloons on the roof
      MA.steps[0].offset.y = (t * 0.55) % 1; MA.steps[1].offset.y = (-t * 0.55) % 1;
      MA.bulbs.forEach((bm, i) => bm.color.set('#ffe8a0').multiplyScalar(((i + Math.floor(t * 9)) % 3) === 0 ? 2.4 : 0.55));
      c.sway(MA.banner, 0.015, 0.35, 'z'); c.bob(MA.banner, 0.03, 0.4);
      MA.shoppers.forEach((f, i) => { const u = f.userData; f.position.x = u.x0 + u.dir * u.sp * (t - 50.09); f.position.y = u.y0 + 0.04 * Math.abs(Math.sin(t * 6.5 + i)); f.rotation.set(0, u.dir * PI / 2, 0.05 * Math.sin(t * 6.5 + i)); });
      // family 1 on the escalator: the mum a step up (back to us), the kid turns round with the doll and holds it up to us
      const uk = escU(0.15, t), turn = sstep(50.3, 50.65, t), show = sstep(50.55, 50.85, t);
      const mP = escP(uk + 0.09, -0.25), kP = escP(uk, 0.22);
      guy(m1, t, 'mall', mP.x - O.mall.x, mP.z - O.mall.z, { y: mP.y, yaw: PI + 0.15, pose: 'idle', expr: 'happy', at: MA.mx.getWorldPosition(V()).add(V(0, 3, 0)), headPitch: -0.15 });
      blendReach(m1, -1, front(m1, 0.15, 0.3, -0.35).add(V(0.15, 0.25, 0)), 1, { pole: [-1, -0.5, 0] });
      guy(k1, t, 'mall', kP.x - O.mall.x, kP.z - O.mall.z, { y: kP.y, yaw: lerp(PI - 0.1, 0.35, turn), pose: [[0, 'idle'], [50.6, 'present']], expr: [[0, 'neutral'], [50.45, 'happy']], at: prCam(t).pos, mouth: show > 0.5 ? 0.45 : 0.1,
        react: [[50.9, 'nod', { k: 0.5 }]], lean: 0.08 * show });
      blendReach(k1, -1, headW(k1).addScaledVector(fwd(k1.root), 0.3).addScaledVector(rightOf(k1.root), 0.3).add(V(0, -0.34 + 0.04 * Math.sin(t * 7) * show, 0)), show, { pole: [-1, -0.4, 0.2] });
      { const H = handOf(k1, -1); guy(dollC, t, 'mall', 0, 0, { pose: 'cheer', expr: 'happy' }); DC.mode(0); dollC.root.position.copy(H).add(V(0, 0.02, 0)); dollC.root.rotation.set(0, k1.root.rotation.y + 0.2 * Math.sin(t * 5) * show, 0.15 * Math.sin(t * 6) * show); }
      // family 2 further up (the kid with the bunch of balloons) and family 3 on the other escalator
      const u2 = escU(0.47, t), m2P = escP(u2 - 0.035, -0.22), k2P = escP(u2, 0.22);
      guy(m2, t, 'mall', m2P.x - O.mall.x, m2P.z - O.mall.z, { y: m2P.y, yaw: PI, pose: 'idle', expr: 'happy', at: MA.mx.getWorldPosition(V()).add(V(0, 3, 0)) });
      guy(k2, t, 'mall', k2P.x - O.mall.x, k2P.z - O.mall.z, { y: k2P.y, yaw: PI + 0.3, pose: 'idle', expr: [[0, 'happy'], [GB + 0.05, 'shock']], at: t < GB ? MW(-4.6, 4.2, -3.6) : MW(-4.5, 11, -6), react: [[GB + 0.05, 'take', { dur: 0.6 }]] });
      blendReach(k2, 1, front(k2, 0.2, -0.25, -0.1).add(V(0, 0.35 * (1 - sstep(GB, GB + 0.2, t)) + 0.4 * sstep(GB + 0.05, GB + 0.25, t), 0)), 1, { pole: [1, -0.4, 0] });
      const KH = handOf(k2, 1);
      MA.balloons.forEach((b, i) => { b.visible = true; const a = Math.max(0, t - GB - 0.04 * i), sp = V(0.3 * Math.cos(i * 1.3), 1.2 + 0.18 * (i % 3), 0.3 * Math.sin(i * 1.3));
        if (i < 5) { b.position.copy(KH).add(sp).add(V(0.25 * a * Math.cos(i), 2.2 * a * a + 1.2 * a, 0.25 * a * Math.sin(i))); b.rotation.z = 0.15 * Math.sin(t * 2 + i) + 0.3 * Math.min(1, a); }
        else { b.position.copy(MW(-6 + 2.2 * (i - 5), 11.2 + 0.1 * Math.sin(t + i), -4.5 + i * 0.6)); b.rotation.z = 0.1 * Math.sin(t * 1.3 + i); } });
      const u3 = 0.3 + 0.075 * (t - 50.09), m3P = MW(-2.6, 5 * u3, -7.07 + 8.14 * u3), k3P = MW(-3.05, 5 * (u3 - 0.05), -7.07 + 8.14 * (u3 - 0.05));
      guy(m3, t, 'mall', m3P.x - O.mall.x, m3P.z - O.mall.z, { y: m3P.y, yaw: 0.1, pose: 'idle', expr: 'happy', at: headW(k3) });
      guy(k3, t, 'mall', k3P.x - O.mall.x, k3P.z - O.mall.z, { y: k3P.y, yaw: -0.3, pose: 'idle', expr: 'happy', at: MA.banner.getWorldPosition(V()), react: [[51.2, 'point', { dur: 1.2 }]] });
      KIDLIGHTS.forEach((m, i) => { if (m.material && m.material.color) m.material.color.set(['#ff3a5a', '#3ae0ff', '#ffe03a'][i % 3]).multiplyScalar(Math.sin(t * 14 + i) > 0 ? 2.2 : 0.4); });
      // the camera flashes by the marquee and the balloons' little shine as they go
      FL.forEach((f, i) => { if (t > f && t < f + 0.18) spr('flash', MW(-1.5 + 1.6 * i, 6.4 + 0.3 * (i % 2), -9.8 - 0.5 * i), 1.4 * (1 - (t - f) / 0.18), { add: true, top: true }); });
      if (t > GB) sparkle(t, KH.clone().add(V(0, 1.6, 0)), GB, { n: 6, r: 0.5, s: 0.1, dur: 0.5 });
    },
  };

  // ---------------------------------------------------------------- money (52.69 - 55.50): the board «EE. UU. · 1995»: the TOY STORY token climbs slot
  // by slot with the toy cowboy riding it (a «clac» per swap: 53.0, 53.5, 54.0, 54.45); at the top he turns and shoves the n.º 1
  // (an invented title) off its shelf (54.9): it slides away and drops out of frame; the token clunks into slot 1 (55.3) and he
  // sits on it; the camera pans up with the token, from a detail to a medium shot
  const SWAPS = [53.0, 53.5, 54.0], TSBUMP = 54.45, TOKX = 0.5, TOKZ = -0.4, tokY = (n) => SLOT_Y(n) - 1.0;
  const swapU = (t, s0) => smooth(clamp01((t - s0 + 0.28) / 0.28));
  const MN = (t) => { let n = 5, k = 0; for (const s0 of SWAPS) { const u = swapU(t, s0); n -= u; if (u > 0 && u < 1) k = Math.max(k, Math.sin(PI * u)); }
    const ub = swapU(t, TSBUMP), up = sstep(55.05, 55.3, t); n -= 0.5 * ub + 0.5 * up; if (ub > 0 && ub < 1) k = Math.max(k, Math.sin(PI * ub));
    const fr = Math.max(k, 1 - sstep(55.18, 55.32, t)); return { p: BW(TOKX, tokY(n), TOKZ + 0.75 * fr), k }; };   // the climbing token rides in front of the others (the cowboy on it never cuts through the slot above)
  const mnCam = (t) => { const T = MN(t).p.lerp(BW(TOKX, tokY(1.25), TOKZ), sstep(54.6, 55.2, t)), u = smooth(clamp01((t - 52.69) / 2.81)); return aim(T.clone().add(V(0, 2.3, 0)), { d: lerp(16.8, 18.4, u), az: lerp(0.17, 0.06, u), el: lerp(0.1, 0.02, u), fov: 56, sx: 0.5, sy: 0.5 }); };   // the whole token in frame, the cowboy riding it, a pan up with it
  shots.money = { set: 'board', cap: 0.85, dof: 'auto', hand: 0.003, focus: () => headW(cow), motionBlur: 0.01,
    cam: cam((c) => mnCam(c.t)),
    act: (c) => { const t = c.t, CL0 = [...SWAPS, TSBUMP].map((x) => c.mark('ficha', x)), EM = c.mark('empujon2', 54.9), CJ = c.mark('caja', 55.3); c.key(cow, BD.ts);
      BD.bulbs.forEach((bm, i) => bm.color.set('#ffe8a0').multiplyScalar(((i + Math.floor(t * 10)) % 4) === 0 ? 2.6 : 0.5));
      // the tokens: the nine others hold slots 1-4, 6-10; each swap pushes one of them down a slot (it slides down behind)
      const M = MN(t);
      BD.toks.forEach((tk, i) => { tk.visible = true; let n = i < 4 ? i + 1 : i + 2; SWAPS.forEach((s0, j) => { if (i === 3 - j) n += swapU(t, s0); });
        if (i === 0) { const a = Math.max(0, t - EM), a1 = Math.max(0, a - 0.35); tk.position.copy(BW(TOKX + 3.4 * Math.min(1, a / 0.35) + 6 * a1, tokY(1) - 16 * a1 * a1, TOKZ + 0.3 * a1)); tk.rotation.set(0, 0, -2.6 * a1); return; }
        tk.position.copy(BW(TOKX, tokY(n), TOKZ)); });
      // the other plaques a little darker, so the TOY STORY token and the captions read over them
      BD.toks.forEach((tk) => tk.traverse((m) => { if (m.isMesh && !m.userData.outline && m.material && m.material.color) { const mt = m.material; mt.userData.c0 = mt.userData.c0 || mt.color.clone(); mt.color.copy(mt.userData.c0).multiplyScalar(0.3); } }));
      BD.ts.visible = true; BD.ts.position.copy(M.p); BD.ts.rotation.set(0, 0, 0.05 * M.k * Math.sin(t * 20));
      // the cowboy riding on top of the token: arms out for balance at each swap, then the turn, the shove, the sit
      const top = M.p.clone().add(V(-2.3, 0.85, 0.05)), tw = sstep(54.6, 54.8, t) * (1 - sstep(55.05, 55.25, t)), shv = pulse(t, EM - 0.12, EM + 0.25, 0.08), sit = sstep(55.25, 55.45, t);
      cowAt(t, 'board', top.x - O.board.x, top.z - O.board.z, { mode: 0, size: 1.5 * (cow.root.userData.s0 || 1), y: top.y - 0.5 * sit, yaw: PI * tw + 0.15 * (1 - tw), sit, pose: M.k > 0.1 ? 'flail' : t > 55.3 ? 'hips' : 'idle', flail: M.k, expr: [[0, 'happy'], [53.2, 'shock'], [53.4, 'happy'], [54.6, 'smirk'], [55.3, 'happy']],
        at: mnCam(t).pos, lean: 0.25 * shv, react: [[55.35, 'nod', { k: 0.6 }]] });
      if (shv > 0) for (const s2 of [-1, 1]) blendReach(cow, s2, front(cow, 0.7, s2 * -0.25, -0.35), shv, { pole: [s2, -0.4, 0] });
      [...SWAPS, TSBUMP].forEach((s0) => { if (t > s0 && t < s0 + 0.3) spr('clac', BD.ts.position.clone().add(V(4.3, 1.0, 0.6)), 0.9 * popK(t, s0, 0.1) * (1 - sstep(s0 + 0.2, s0 + 0.3, t)), { top: true, rot: 0.1 }); });
      if (t > EM && t < EM + 0.4) spr('pap', BW(TOKX + 2.2, tokY(1) + 1.2, TOKZ + 0.8), 1.1 * popK(t, EM, 0.1) * (1 - sstep(EM + 0.28, EM + 0.4, t)), { top: true, rot: -0.1 });
      if (t > CJ) { spr('clac', BD.ts.position.clone().add(V(-4.6, -0.4, 0.6)), 1.0 * popK(t, CJ, 0.1) * (1 - sstep(CJ + 0.25, CJ + 0.35, t)), { top: true }); puff(t, BD.ts.position.clone().add(V(0, -0.9, 0.5)), CJ, { kind: 'dust', n: 8, r: 2.2, s: 0.6, op: 0.6, dur: 0.5 }); c.hit(CJ, 0.3); }
      if (t > 55.32) sparkle(t, headW(cow).add(V(0, 0.8, 0)), 55.32, { n: 8, r: 0.9, s: 0.18, dur: 0.5 });
    },
  };

  // ---------------------------------------------------------------- oscar! (55.50 - 58.75): the story room by day, balloons on the ceiling: the director
  // and the three writers, slices of pizza in hand, in front of a 1996 TV; an orbit from behind them (the screen: «MEJOR GUION
  // ORIGINAL») round to their faces when their names come up (57.6); they jump and the pizza flies (58.52)
  // the TV (bigger here, a 27-inch console) in the left foreground, turned half to us so its screen reads; the four at the right, side-on to
  // us, staring at it, nervous; a handheld orbit from their profiles round to three-quarters as their names come up
  const TV96P = [-1.2, -0.05], OSG = [-0.2, -0.1], TVSF = [-1.2, -0.05];
  const OSPOS = { w2: [-0.36, 0.14], dir: [-0.6, -0.95], w1: [0.12, 0.32], w3: [-0.02, -0.75] };
  const oscCam = (t) => { const u = smooth(clamp01((t - 55.5) / 3.25)), az = u < 0.65 ? lerp(0.0, -0.32, smooth(u / 0.65)) : lerp(-0.32, -0.22, smooth((u - 0.65) / 0.35)), d = lerp(3.6, 3.45, u), C = SW(-0.5, 1.15, -0.1);   // handheld in the middle of the party
    return { pos: C.clone().add(V(d * Math.sin(az), lerp(1.0, 0.7, u), d * Math.cos(az))), look: C.clone().add(V(0, lerp(-0.12, 0.1, sstep(57.4, 58.2, t)), 0)), fov: 60, roll: 0.015 * Math.sin(t * 0.8) }; };
  shots.oscar = { set: 'story96', cap: 0.85, dof: 'auto', hand: 0.013, focus: () => (NOW < 57.5 ? SW(TV96P[0], 1.24, TV96P[1]) : headW(dir)), motionBlur: 0.009,
    cam: cam((c) => oscCam(c.t)),
    act: (c) => { const t = c.t, AN = c.mark('anuncio', 57.6), SA = c.mark('salto', 58.52); storyLife(t, c, { day: true }); c.key(SR.tv96, dir);
      SR.tv96.position.set(TV96P[0], 0, TV96P[1]); SR.tv96.rotation.y = 0.61; SR.tv96.scale.setScalar(1.35); SR.table.position.set(1.45, 0, 1.25); SR.table.rotation.y = 0.5; SR.oscAt(t, t >= AN ? 1 : 0); SR.ledM.color.set('#ff3a2a').multiplyScalar(1.5);
      SR.balloons.forEach((b, i) => { b.position.y = 2.25 + 0.2 * hash(i, 3) + 0.05 * Math.sin(t * 1.3 + i); b.rotation.z = 0.12 * Math.sin(t * 0.9 + i * 1.7); });
      const TVS = SW(TV96P[0], 1.24, TV96P[1]);
      const who = { w2, dir, w1, w3 };
      Object.entries(OSPOS).forEach(([k, P], i) => { const ch = who[k], lean = 0.1 * sstep(56.2, 57.3, t) * (1 - sstep(AN, AN + 0.2, t));
        // the two nearer us sit on the floor (the two behind them stand, their faces clear above), up on their feet at the news
        const sk = (k === 'w2' || k === 'w1') ? 1 - sstep(AN + 0.08 + 0.04 * i, AN + 0.35 + 0.04 * i, t) : 0;
        guy(ch, t, 'story', P[0], P[1], { yaw: t < AN + 0.15 ? yawFace(P, [-2.4, 1.6]) : lerp(yawFace(P, [-2.4, 1.6]), yawFace(P, [-2.0, 3.1]), sstep(AN + 0.15, AN + 0.5, t)), pose: [[0, 'idle'], [AN + 0.05 + 0.05 * i, 'cheer']], expr: [[0, i % 2 ? 'shock' : 'sad'], [AN + 0.05, 'shock'], [AN + 0.35, 'happy']], at: t < 58.2 ? TVS.clone().add(V(-0.2, 0.1, 1.3)) : oscCam(t).pos,
          sit: sk, y: lerp(0, seatY(ch, 0.02), sk), lean: lean + 0.015 * Math.sin(t * 9 + i * 2) * (t < AN ? 1 : 0), headPitch: t < AN ? 0.04 * Math.sin(t * 5 + i) : 0, mouth: t > AN + 0.3 ? 0.5 + 0.3 * Math.abs(Math.sin(t * 11 + i)) : 0, react: [[AN + 0.03 * i, 'take', { dur: 0.6 }]], jump: [SA + 0.04 * i, { h: 0.42, dur: 0.5 }] });
        fx(ch, { sweat: i % 2 ? 0 : 0.8 * (1 - sstep(AN, AN + 0.2, t)) });
        // the pizza slice in hand, then flying
        const sl = PIZZA[i]; if (t < SA + 0.04 * i) { inHand(ch, 1, sl, { off: [0, 0.03, 0.05], rot: [0, 0, 0.3] }); }
        else { const F = toss(t - SA - 0.04 * i, handOf(ch, 1).add(V(0, 0.1, 0)), V(0.6 * Math.cos(i * 2.1), 3.4 + 0.4 * i, 0.6 * Math.sin(i * 2.1)), { floor: 0.02, w: [9 + i, 5, 7 - i] }); sl.visible = true; sl.position.copy(F.p); sl.rotation.copy(F.r); } });
      PIZZA[4].visible = PIZZA[5].visible = false;
      if (t > AN) { spr('oooh', headW(w1).add(V(0.2, 0.6, 0.3)), 0.32 * popK(t, AN + 0.1, 0.15) * (1 - sstep(SA - 0.1, SA, t)), { top: true, rot: 0.1 }); sparkle(t, TVS.clone().add(V(0, 0.1, 0.2)), AN, { n: 10, r: 0.5, s: 0.07, dur: 0.7 }); }
      if (t > SA) { for (let i = 0; i < 3; i++) spr(['confA', 'confB', 'confC'][i], SW(OSG[0] - 0.6 + 0.6 * i, 2.3 - 1.2 * (t - SA) + 0.1 * i, OSG[1] + 0.4), 0.12, { top: true, rot: t * 3 + i }); c.hit(SA, 0.25); }
    },
  };

  // ================================================================ block 4d: the ending, back at the window at sunset (end, end2, end3)
  // ---------------------------------------------------------------- end! (58.75 - 59.80): the cowboy alone on the sill of the same window, the sunset
  // behind him: three notes on a toy harmonica (58.8, 59.05, 59.3: three notes that ask, never a melody); then he turns and leans
  // out to look down; a lateral track inside the room
  const ENP = [2.25, -9.0], EN0 = { pos: RW(0.1, 5.85, -2.7), look: RW(2.15, 4.95, -9.0), fov: 40, roll: -0.01 }, EN1 = { pos: RW(1.6, 5.8, -2.6), look: RW(2.45, 4.95, -9.0), fov: 39, roll: 0.01 };
  const NOTES = [58.8, 59.05, 59.3];
  const harmAt = (t, k) => { const M = mouthW(cow).addScaledVector(fwd(cow.root), 0.1).add(V(0, -0.03, 0)); HARM.visible = k > 0.02; place(HARM, M, cow.root.rotation.y); HARM.rotation.z = 0.05 * Math.sin(t * 7);
    for (const s2 of [-1, 1]) blendReach(cow, s2, M.clone().addScaledVector(rightOf(cow.root), s2 * -0.16).add(V(0, -0.02, 0)), k, { toFace: true, pole: [s2, -1, 0.2] }); };
  shots.end = { set: 'roomEnd', cap: 0.85, dof: 'auto', hand: 0.003, focus: () => headW(cow), motionBlur: 0.006,
    cam: cam((c) => mixCam(EN0, EN1, smooth(clamp01((c.t - 58.75) / 1.05)))),
    act: (c) => { const t = c.t, AR = c.mark('armonica', 58.8); roomLife(t, c, { storm: false, wind: 0.3 }); c.key(cow, HARM);
      const out = sstep(59.42, 59.75, t), k = 1 - sstep(59.35, 59.5, t);
      cowAt(t, 'room', ENP[0], ENP[1], { mode: 0, y: seatY(cow, SILL), sit: 1, yaw: lerp(0.15, PI - 0.4, out), pose: 'idle', expr: [[0, 'neutral'], [59.35, 'sad']], at: t < 59.4 ? EN1.pos : RW(2.6, -2.5, -12.5),
        lean: 0.35 * out, headPitch: 0.45 * out, headRoll: 0.08 * Math.sin(t * 5) * k, blink: pulse(t, 59.12, 59.22, 0.03) });
      harmAt(t, k);
      NOTES.forEach((n, i) => { if (t > n && t < n + 0.7) spr(i % 2 ? 'note2' : 'note', headW(cow).add(V(0.35 + 0.5 * (t - n), 0.3 + 0.7 * (t - n) + 0.12 * i, 0.2)), 0.3 * popK(t, n, 0.12) * (1 - sstep(n + 0.45, n + 0.7, t)), { top: true, rot: 0.2 * Math.sin(t * 6 + i) }); });
      if (t > 59.4) spr('q', headW(cow).add(V(-0.3, 0.85, 0)), 0.26 * popK(t, 59.45, 0.15), { top: true });
      RM.leaves[0].rotation.y = -2.75; RM.leaves[1].rotation.y = 2.75;
    },
  };

  // ---------------------------------------------------------------- end2 (59.80 - 61.50): from outside, the same low angle as `push`: the astronaut hangs
  // from the sill by his fingertips, legs pedalling over the mud; the cowboy leans out, grabs his wrist and «¡hop!» (61.26) heaves
  // him back in over the sill
  const HNG = V(2.75, SILL - 1.6, -9.9), HPP = 61.26;
  const e2Astro = (t) => { const a = clamp01((t - HPP + 0.05) / 0.4); if (a <= 0) return { p: HNG.clone().add(V(0.04 * Math.sin(t * 3.1), 0.03 * Math.sin(t * 2.3), 0)), r: 0.06 * Math.sin(t * 2.7) };
    const P = HNG.clone().lerp(V(2.9, SILL + 0.6, -8.4), a); P.y += 1.4 * Math.sin(PI * a); return { p: P, r: -0.9 * Math.sin(PI * a) }; };
  shots.end2 = { set: 'outEnd', cap: 0.85, dof: 'auto', hand: 0.004, focus: () => headW(astro), motionBlur: 0.012,
    cam: cam((c) => { const A = mixCam(PUSH0, PUSH0b, 0.3), u = smooth(clamp01((c.t - 59.8) / 1.6)); A.look.y += lerp(-1.15, 0.2, u); return A; }),
    act: (c) => { const t = c.t, HP = c.mark('hop', HPP); roomLife(t, c, { storm: false, wind: 0.3 }); c.key(cow, astro); RM.leaves[0].rotation.y = -2.75; RM.leaves[1].rotation.y = 2.75;
      c.sway(RM.shutters[0], 0.03, 0.4, 'y'); c.sway(RM.shutters[1], 0.03, 0.35, 'y');
      const A = e2Astro(t), up = t >= HP - 0.05;
      astroAt(t, 'room', A.p.x, A.p.z, { y: A.p.y, yaw: PI, pose: up ? 'flail' : 'armsUp', flail: up ? 1 : 0, expr: [[0, 'sad'], [60.6, 'shock'], [HP + 0.3, 'happy']], at: t < 60.5 ? PUSH0.pos : headW(cow), mouth: t < HP ? 0.35 + 0.25 * Math.abs(Math.sin(t * 9)) : 0.6 });
      astro.root.rotation.x = A.r;
      if (!up) { for (const s2 of [-1, 1]) blendReach(astro, s2, RW(A.p.x + s2 * -0.32, SILL + 0.02, -9.55), 1, { pole: [s2, 0.3, 0.3] }); astro.legs.forEach((Lg, i) => { Lg.pivot.rotation.x = 0.55 * Math.sin(t * 11 + i * PI); Lg.knee.rotation.x = 0.6 + 0.4 * Math.sin(t * 11 + i * PI + 1); }); }
      // the cowboy: appears at the window (60.0), leans out, reaches down, grabs (60.75), the heave (anticipation, pull back)
      const lo = sstep(59.85, 60.35, t), grab = sstep(60.45, 60.75, t), pull = sstep(HP - 0.12, HP + 0.12, t), back = sstep(HP + 0.15, HP + 0.5, t);
      cowAt(t, 'room', 2.35, lerp(-8.75, -9.3, lo) + 0.3 * pull, { mode: 0, y: SILL, yaw: PI + 0.1, pose: 'idle', expr: [[0, 'neutral'], [60.3, 'smirk'], [HP - 0.15, 'angry'], [HP + 0.2, 'happy']], at: t < HP ? headW(astro) : PUSH0.pos,
        lean: 0.75 * lo * (1 - pull) - 0.25 * pull * (1 - back), headPitch: 0.45 * lo * (1 - pull) });
      if (grab > 0 && t < HP + 0.1) blendReach(cow, -1, handOf(astro, 1).add(V(0, 0.08, 0)), grab, { pole: [-1, -0.5, 0.4] });
      if (t > HP - 0.05 && t < HP + 0.45) spr('hop', RW(1.6, SILL + 1.6, -9.9), 1.1 * popK(t, HP, 0.12) * (1 - sstep(HP + 0.3, HP + 0.45, t)), { top: true, rot: -0.12 });
      if (t > HP) { puff(t, RW(2.75, SILL + 0.1, -9.6), HP, { kind: 'dust', n: 6, r: 0.6, s: 0.4, op: 0.6, dur: 0.4 }); c.hit(HP, 0.3); }
      if (t < HP) for (let i = 0; i < 2; i++) spr('sweat', headW(astro).add(V(0.45 + 0.12 * i, 0.4 - 0.15 * i, -0.2)), 0.16, { top: true, rot: -0.4 });
    },
  };

  // ---------------------------------------------------------------- end3 (61.50 - 64.94): inside again, both sitting on the sill against the sunset, the
  // cowboy's arm round the astronaut's shoulders; a slow push-in; the song card; the fake shove (63.55), the astronaut clings
  // on, terrified; the final hit (63.70): both crack up; the cowboy winks at us (64.30) and holds our eye to the end
  const E3C = [1.75, -8.95], E3A = [2.85, -8.95];
  const E30 = { pos: RW(2.3, 5.4, -2.75), look: RW(2.3, 4.75, -9.0), fov: 41, roll: 0.0 }, E31 = { pos: RW(2.27, 5.37, -3.45), look: RW(2.27, 4.9, -9.0), fov: 44.5, roll: -0.01 };
  shots.end3 = { set: 'roomEnd', cap: 0.85, dof: 'auto', hand: 0.003, focus: () => (NOW < 64.1 ? headW(astro).lerp(headW(cow), 0.5) : headW(cow)), motionBlur: 0.006,
    cam: cam((c) => mixCam(E30, E31, smooth(clamp01((c.t - 61.5) / 3.84)))),
    act: (c) => { const t = c.t, AM = c.mark('amago', 63.55), EE = c.mark('end', 63.7), GU = c.mark('guino', 64.3); roomLife(t, c, { storm: false, wind: 0.25 }); c.key(cow, astro);
      RM.leaves[0].rotation.y = -2.75; RM.leaves[1].rotation.y = 2.75;
      // the fake shove, longer (63.30-63.75): both hands to his chest, he tips back over the edge of the sill (arms up, «!»), the cowboy grabs him
      // by the chest-plate at 63.7 and pulls him back; then the astronaut clings to his neck and both crack up
      const shove = pulse(t, 63.3, 63.5, 0.06), tip = sstep(63.36, 63.58, t) * (1 - sstep(63.7, 63.88, t)), grab = sstep(63.6, 63.7, t) * (1 - sstep(63.95, 64.2, t));
      const cling = sstep(63.78, 63.9, t) * (1 - sstep(EE + 0.45, EE + 0.7, t)), arm = sstep(61.65, 62.05, t) * (1 - Math.max(shove, grab));
      const CAMP = mixCam(E30, E31, smooth(clamp01((t - 61.5) / 3.84))).pos;
      astroAt(t, 'room', E3A[0], E3A[1], { y: seatY(astro, SILL), sit: 1, yaw: -0.15 - 0.25 * cling, pose: tip > 0.25 ? 'armsUp' : cling > 0.3 ? 'cower' : 'idle', flail: tip, expr: [[0, 'neutral'], [62.0, 'happy'], [63.38, 'shock'], [EE + 0.12, 'happy']], at: t < EE ? headW(cow) : CAMP,
        lean: -0.6 * tip - 0.1 * shove + 0.2 * cling, roll: -0.3 * tip, mouth: t > EE ? 0.5 + 0.3 * Math.abs(Math.sin(t * 12)) : 0, react: [[EE + 0.12, 'laugh', { dur: 1.1 }]], headRoll: -0.15 * cling, headPitch: -0.25 * tip });
      cowAt(t, 'room', E3C[0], E3C[1], { mode: 0, y: seatY(cow, SILL), sit: 1, yaw: 0.15 + 0.2 * shove + 0.15 * grab, lean: 0.15 * grab, pose: 'idle', expr: [[0, 'happy'], [63.2, 'smirk'], [EE + 0.05, 'happy']], at: t < 62.7 ? headW(astro) : t < 64.1 ? headW(astro) : CAMP,
        mouth: t > EE ? 0.45 + 0.3 * Math.abs(Math.sin(t * 11)) : 0, react: [[EE + 0.08, 'laugh', { dur: 1.0 }]], wink: t > GU && t < GU + 0.3 ? 1 : 0, headRoll: 0.1 * sstep(GU - 0.1, GU + 0.1, t) });
      // the arm round the shoulders, the fake shove with both hands, the astronaut's arms round the cowboy's neck
      blendReach(cow, 1, headW(astro).addScaledVector(rightOf(astro.root), 0.3).add(V(0, -0.55, -0.05)), arm, { pole: [1, 0.5, -0.3] });
      if (shove > 0) for (const s2 of [-1, 1]) blendReach(cow, s2, headW(astro).add(V(-0.15, -0.6 + 0.1 * s2, 0.1)), shove, { pole: [s2, -0.4, 0] });
      if (grab > 0) for (const s2 of [-1, 1]) blendReach(cow, s2, headW(astro).add(V(-0.2, -0.62 + 0.08 * s2, 0.15)), grab, { pole: [s2, -0.4, 0] });
      if (cling > 0) for (const s2 of [-1, 1]) blendReach(astro, s2, headW(cow).add(V(0.1 + 0.2 * s2, -0.5, 0.05)), cling, { pole: [s2, -0.3, 0.3] });
      if (t > 63.38 && t < EE + 0.3) spr('excl', headW(astro).add(V(-0.1, 0.8, 0)), 0.3 * popK(t, 63.4, 0.1) * (1 - sstep(EE + 0.1, EE + 0.3, t)), { top: true });
      if (t > EE) { for (let i = 0; i < 2; i++) spr(i ? 'ja' : 'jaR', (i ? headW(cow) : headW(astro)).add(V(i ? -0.25 : 0.25, 0.85 + 0.05 * Math.sin(t * 9 + i), 0.1)), 0.32 * popK(t, EE + 0.12 + 0.08 * i, 0.15), { top: true, rot: i ? -0.15 : 0.15 }); c.hit(EE, 0.4); }
      if (t > GU) sparkle(t, headW(cow).add(V(0.25, 0.25, 0.4)), GU, { n: 6, r: 0.3, s: 0.1, dur: 0.5 });
    },
  };

  // @@SHOTS4@@
  // debug: an overview camera for every shot (WD_DBG = { pos: [..], look: [..], fov })
  const DBGC = (() => { try { const q = new URLSearchParams(location.search).get('wd'); return q ? JSON.parse(q) : null; } catch (e) { return null; } })();
  if (DBGC && DBGC.noCeil) RM.ceil.visible = false;
  if (DBGC) for (const k of Object.keys(shots)) { const S = shots[k]; S.cam = cam(() => ({ pos: V(...DBGC.pos), look: V(...DBGC.look), fov: DBGC.fov || 50, roll: 0 })); S.dof = false; S.hand = 0; }

  // ================================================================ DOM: the corner stamp («VERSIÓN 1993 · DESCARTADA»), the head tags
  // («BUZZ», «EL DIRECTOR · JOHN LASSETER»), the Hanks chip; card visibility per shot
  const STAMP = [5.45, cueT('weeks') || 20.38];
  const TAGS = { 'wd-buzz': { html: 'EL ASTRONAUTA · <em>BUZZ</em>', who: () => astro, dy: 0.95, shots: ['you'], cls: 'g', minY: 0.27 }, 'wd-dir': { html: 'EL DIRECTOR · JOHN LASSETER', who: () => dir, dy: 0.72, shots: ['jerk'], t0: 28.9, minY: 0.33 },
    'wd-pixar': { html: 'EL EQUIPO DE PIXAR', who: () => pr1, dy: 0.62, shots: ['screen'], t0: 13.35, minY: 0.27 }, 'wd-disney': { html: 'LOS JEFES DE <em>DISNEY</em>', who: () => ex2, dy: 0.62, shots: ['faces'], t0: 16.2, cls: 'g', minY: 0.24 } };
  const domEl = (id, cls, html) => { if (typeof document === 'undefined') return null; let el = document.getElementById(id); if (!el) { const host = document.getElementById('scards') || document.body; el = document.createElement('div'); el.id = id; if (cls) el.className = cls; el.innerHTML = html; el.style.visibility = 'hidden'; host.appendChild(el); } return el; };
  const tagsAt = (t, c) => { if (typeof document === 'undefined') return;
    const st = domEl('wd-stamp', '', 'VERSIÓN 1993<br>DESCARTADA'); if (st) { const on = t >= STAMP[0] && t < STAMP[1]; st.style.visibility = on ? 'visible' : 'hidden'; st.style.transform = `rotate(6deg) scale(${(on ? popK(t, STAMP[0] + 0.2, 0.25) : 0).toFixed(3)})`; }
    const ch80 = domEl('wd-80', 'sc chip', '<div class="c red">80 MIN A LA BASURA<small>LO CUENTA HANKS, 2025</small></div>'); if (ch80) { const on = c && c.shot === 'trash' && t >= 47.95; ch80.style.cssText = 'position:absolute; left:0; top:190px; width:1080px'; ch80.style.visibility = on ? 'visible' : 'hidden'; ch80.style.transform = `rotate(-2deg) scale(${(on ? popK(t, 48.0, 0.25) : 0).toFixed(3)})`; }
    for (const id of Object.keys(TAGS)) { const T = TAGS[id], el = domEl(id, 'wd-tag ' + (T.cls || ''), T.html); if (!el) continue; const on = c && T.shots.includes(c.shot) && t >= (T.t0 ?? 0); el.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue;
      const C = shots[c.shot].cam(c), H = headW(T.who()).add(V(0, T.dy * T.who().root.scale.x, 0)), [x, y] = project(C, H);
      el.style.left = `${(Math.max(0.3, Math.min(0.7, x)) * 1080).toFixed(1)}px`; el.style.top = `${(Math.max(T.minY ?? 0.15, Math.min(0.58, y)) * 1920).toFixed(1)}px`; el.style.transform = `translate(-50%, -100%) scale(${popK(t, (T.t0 ?? cueT(c.shot)) + 0.15, 0.22).toFixed(3)})`; } };

  // ================================================================ frame(t): everything a shot changes is reset here; after(): faces, tags
  const frame = (t) => {
    NOW = t; nSpr = 0; for (const s2 of sprites) s2.visible = false;
    for (const p2 of props) { p2.visible = false; p2.position.set(0, -50, 0); p2.rotation.set(0, 0, 0); p2.quaternion.identity(); p2.scale.setScalar(p2.userData.s0 || 1); }
    for (const ch of ALL) { ch.root.scale.setScalar(ch.root.userData.s0); ch.root.rotation.set(0, 0, 0); ch.root.position.set(0, -100, 0); for (const a of ch.arms) { a.finger.visible = false; a.finger.scale.setScalar(1); } ch.head.visible = true; fx(ch, {}); }
    ELE.reset(); BEAR.reset(); JACK.reset(); DUCK.reset(); BEAR.g.visible = false; ex2.p.glasses = PAL.ex2.glasses; if (SC.thumb) SC.thumb.visible = true; if (RM.clutter) RM.clutter.visible = true; if (OF.binBalls) OF.binBalls.forEach((b) => b.position.copy(b.userData.p0));
    CW.mode(1); CL.mode(1); DC.mode(0); CW.pick.rotation.set(0.35, 0, -1.2); CL.pick.rotation.set(0.35, 0, -1.2);
    RM.flashL.intensity = 0; RM.winL.intensity = 0; RM.boltM.opacity = 0; RM.lamp.light.intensity = 0; RM.lamp.group.visible = true; RM.curtains[0].position.x = -0.4; RM.curtains[1].position.x = 4.4;
    OF.light.position.set(-0.1, 0.435, 0.15); OF.light.rotation.y = 0; OF.light.scale.setScalar(1);
    for (const k of OF.keys) k.position.y = 0.26; OF.well.rotation.set(0, 0, 0); OF.tvL.intensity = 0; OF.glowSpr.material.opacity = 0.25; OF.setLight(0); OF.recM.color.set('#ff3020').multiplyScalar(0.4);
    OF.sunL.intensity = 0; OF.faceL.intensity = 0; OF.calDraw(0, 0); OF.cart.rotation.set(0, -PI / 2, 0);
    SR.table.position.set(-0.4, 0, 0.9); SR.table.rotation.y = 0; SR.doorHinge.rotation.set(0, 0, 0); SR.sign.rotation.set(0, 0, 0); SR.sign.position.set(0.5, 1.6, -0.05); SR.redrawP.visible = true; for (const m of SR.panelList) m.visible = true;
    ST.recM.color.set('#ff2a1a').multiplyScalar(0.3); ST.mic.position.set(-0.38, 1.5, -0.25); ST.stand.position.set(-0.9, 0, -0.6); ST.stand.scale.y = 1; ST.ms.position.set(MSP[0], 0, MSP[1]); ST.ms.rotation.y = yawFace(MSP, VP); ST.stool.position.set(DIRS[0], 0, DIRS[1]);
  };
  const cardsAt = (t, c) => { if (typeof document === 'undefined') return; const hk = document.getElementById('hk1'); if (hk) hk.style.visibility = c && c.shot === 'hanks' ? '' : 'hidden'; };
  const after = (t, c) => { for (const ch of ALL) if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } tagsAt(t, c); cardsAt(t, c); };

  const dbg = { cow, astro, schn, dir, W3, shots, RM, OF, SR, ST, MA, BD, project, aim };
  return { dbg, sets, shots, cards: CARDS, css: CSS, cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' }, frame, after };
}

