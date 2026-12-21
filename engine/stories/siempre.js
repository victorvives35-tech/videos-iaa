// siempre: «Harry Potter» (2001-2011): the actor of Snape knew his secret from the first film. You are the actor (Leavesden
// 2000; a production hut on the old airfield; London 2004-2007). Our own toon designs, no likeness, nothing from the saga:
// no castle, robes, capes, pointed hats, wands, cauldrons, potions, owls, brooms, round glasses, scar, train, patronus,
// logos, typography, music or shots of the films; neither Lily's death nor Snape's. The professor is redesigned whole: a
// slate-grey tweed three-piece suit with short tails, an aubergine waistcoat, a burgundy polka-dot bow tie, a watch chain,
// slick black hair in a short ponytail with ONE silver streak, a black goatee, the left brow always arched and a one-metre
// blackboard ruler (never a wand); nothing black, no buttoned frock coat. Lily appears only in a sepia photo in a locket.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { mesh, toonMat, outline, outlineMat, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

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
const tube = (a, b, r, col, th = 0.004, seg = 8) => { const d = b.clone().sub(a), L = d.length(); const m = cylM(r, r, L, col, 0, 0, 0, th, seg); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
const FONT = '"DejaVu Sans", sans-serif', CH = '"Inter Display", "DejaVu Sans", sans-serif', SERIF = '"FreeSerif", "DejaVu Serif", serif';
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
// handwriting: an italic serif revealed left to right (k 0..1), each letter a little rotated; returns the pen tip
function hand(c, s, x, y, size, k = 1, col = '#1a2a5a', o = {}) { c.save(); c.font = `italic ${o.w ?? 700} ${size}px ${SERIF}`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = col;
  const total = c.measureText(s).width, x0 = o.center ? x - total / 2 : x, lim = x0 + total * clamp01(k); let cx = x0, tip = [x0, y];
  for (let i = 0; i < s.length; i++) { const ch = s[i], w = c.measureText(ch).width; if (cx >= lim) break; c.save(); c.beginPath(); c.rect(cx - 2, y - size * 1.3, Math.max(0, Math.min(w + 4, lim - cx + 2)), size * 1.8); c.clip();
    c.translate(cx + w / 2, y + 1.5 * Math.sin(i * 2.3)); c.rotate(0.04 * Math.sin(i * 1.7)); c.fillText(ch, -w / 2, 0); c.restore(); tip = [Math.min(lim, cx + w), y - size * 0.3]; cx += w; }
  c.restore(); return tip; }
const woodDraw = (base, line, n = 8) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { c.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'; c.fillRect(0, i * H / n, W, H / n); c.fillStyle = line; c.fillRect(0, i * H / n, W, 3); c.fillRect(hash(i, 5) * W, i * H / n, 3, H / n); }
  c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const y = hash(i, 9) * H; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 16) c.lineTo(x, y + 3 * Math.sin(x * 0.03 + i)); c.stroke(); } };
const concreteDraw = (base, seed = 1) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hash(i, seed) > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + 0.05 * hash(i, seed + 1)})`; c.beginPath(); c.arc(hash(i, seed + 2) * W, hash(i, seed + 3) * H, 2 + 8 * hash(i, seed + 4), 0, 7); c.fill(); } };
const checkDraw = (a, b, n = 8) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; c.globalAlpha = 0.55; for (let i = 0; i < n; i++) { c.fillRect(i * W / n, 0, W / n * 0.4, H); c.fillRect(0, i * H / n, W, H / n * 0.4); } c.globalAlpha = 1; };
const corduroyDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 6) { c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(x, 0, 2, H); c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(x + 3, 0, 2, H); } };
// slate tweed: a herringbone of light and dark flecks
const tweedDraw = (base = '#5d6670') => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) { const k = (Math.floor(x / 16) % 2) ? 1 : -1; c.strokeStyle = (x + y) % 16 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.12)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8, y + 8 * k * 0.5 + 4); c.stroke(); }
  for (let i = 0; i < 260; i++) { c.fillStyle = ['rgba(200,190,170,0.35)', 'rgba(30,34,40,0.3)', 'rgba(140,90,110,0.25)'][i % 3]; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 2, 2); } };
const knitDraw = (base, dark) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); c.strokeStyle = dark; c.lineWidth = 3;
  for (let x = 8; x < W; x += 16) for (let y = 0; y < H; y += 10) { c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x, y + 8); c.lineTo(x + 6, y); c.stroke(); }
  c.lineWidth = 5; for (const x of [W * 0.3, W * 0.7]) { c.beginPath(); for (let y = 0; y <= H; y += 4) c.lineTo(x + 7 * Math.sin(y * 0.2), y); c.stroke(); } };
const argyleDraw = (a, b, l) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; const n = 2;
  for (let i = 0; i < n; i++) for (let j = 0; j < n * 2; j++) { const cx = (i + (j % 2) * 0.5 + 0.25) * W / n, cy = (j + 0.5) * H / (n * 2); c.beginPath(); c.moveTo(cx, cy - H / (n * 2) * 0.55); c.lineTo(cx + W / n * 0.25, cy); c.lineTo(cx, cy + H / (n * 2) * 0.55); c.lineTo(cx - W / n * 0.25, cy); c.closePath(); c.fill(); }
  c.strokeStyle = l; c.lineWidth = 2; c.setLineDash([6, 5]); for (let k = -4; k < 8; k++) { c.beginPath(); c.moveTo(k * W / 4, 0); c.lineTo(k * W / 4 + H, H); c.stroke(); c.beginPath(); c.moveTo(k * W / 4, H); c.lineTo(k * W / 4 + H, 0); c.stroke(); } c.setLineDash([]); };
const linenDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 3) { c.fillStyle = `rgba(255,255,255,${0.04 + 0.05 * hash(y, 2)})`; c.fillRect(0, y, W, 1); } for (let x = 0; x < W; x += 3) { c.fillStyle = `rgba(0,0,0,${0.03 + 0.04 * hash(x, 3)})`; c.fillRect(x, 0, 1, H); } };
const dotsDraw = (base, dot, n = 4) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); c.fillStyle = dot; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.beginPath(); c.arc((i + 0.5 + (j % 2) * 0.5) * W / n, (j + 0.5) * H / n, W / n * 0.14, 0, 7); c.fill(); } };
const stripeDraw = (a, b, n = 6, vert = true) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; for (let i = 0; i < n; i++) vert ? c.fillRect(i * W / n, 0, W / n * 0.45, H) : c.fillRect(0, i * H / n, W, H / n * 0.45); };
// painted brick (the set's walls): red bricks, light mortar, a scumble of paint
const brickDraw = (c, W, H) => { c.fillStyle = '#c9b8a0'; c.fillRect(0, 0, W, H); const bw = W / 4, bh = H / 8;
  for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const x = i * bw + (j % 2) * bw / 2, k = hash(i * 7 + j, 3); c.fillStyle = `rgb(${150 + 40 * k | 0},${62 + 18 * k | 0},${48 + 12 * k | 0})`; c.fillRect(x + 3, j * bh + 3, bw - 6, bh - 6); }
  for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(${hash(i, 5) > 0.5 ? '255,230,200' : '60,20,10'},0.08)`; c.beginPath(); c.arc(hash(i, 6) * W, hash(i, 7) * H, 6 + 14 * hash(i, 8), 0, 7); c.fill(); } };
const signMat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...o });
const signDraw = (s, bg, fg, sub) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = Math.max(4, H / 18); c.strokeRect(H / 18, H / 18, W - H / 9, H - H / 9);
  fitLetter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, W * 0.84, H * (sub ? 0.4 : 0.56), fg, CH); if (sub) fitLetter(c, sub, W / 2, H * 0.74, W * 0.8, H * 0.2, fg, CH, 800); };

// ---------------------------------------------------------------- palettes (generic toons, no likeness)
const ASK = '#f2d2b6', BROWN = '#6a4022';
const dress = (top, top2, o = {}) => { const { style, hat, trim, skirt, flare, ...rest } = o;
  return { skin: o.skin || '#f0d2b4', top, top2, glove: o.glove || o.skin || '#f0d2b4', boot: o.boot || '#2a2420', outfit: o.outfit || 'plain', button: o.button || '#efe8dc',
    blush: o.blush || 'rgba(0,0,0,0)', hatStyle: style || null, hat, hatTrim: trim, skirt, skirtLen: skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: flare, ...rest }; };
const PAL = {
  // the professor (you in costume, 2000): the aubergine waistcoat is the body; the tweed jacket, tails, bow tie, chain,
  // wig and goatee are built below. Dark-brown shoes (nothing black)
  prof: dress('#5e2f52', '#4a2442', { skin: ASK, boot: '#4a3022', iris: BROWN, blush: 'rgba(226,120,100,0.5)', nose: true, brows2: 'thick', arch: 1, goatee: '#26222a' }),
  // you off camera (2000): a moss-green knitted jumper with elbow patches, brown corduroy, short salt-and-pepper hair
  you00: dress('#5b6b3a', '#4a5a2e', { skin: ASK, boot: '#5a3a22', iris: BROWN, blush: 'rgba(226,120,100,0.5)', nose: true, brows2: 'thick', goatee: '#a8a49e' }),
  // you (2004-2007): a blue linen jacket over a white T-shirt, reading glasses hanging from a cord, stone trousers
  you07: dress('#f4f2ec', '#dcd8d0', { skin: ASK, boot: '#6a4a30', iris: BROWN, blush: 'rgba(226,120,100,0.5)', nose: true, brows2: 'thick', goatee: '#b0aca6' }),
  // the boy (11): navy V-neck jumper, white shirt, grey trousers of a generic school; chestnut curls, freckles; NO glasses
  kid: dress('#22305a', '#1a2648', { skin: '#f6dcc4', boot: '#2a2a2e', iris: '#7a5030', freckles: true, blush: 'rgba(240,130,120,0.55)' }),
  // two extras of the class (plain jumpers, no house colours)
  ex1: dress('#8a8e96', '#70747c', { skin: '#e8c4a0', mop: '#3a2a1e', boot: '#2a2a2e' }),
  ex2: dress('#7a5a3e', '#62462e', { skin: '#f6dcc4', bob: '#d8a860', boot: '#2a2a2e' }),
  // the director (2000): bald, a thick black moustache, a beige argyle jumper, a grey scarf, monitor headphones
  dir: dress('#d8c8a4', '#c0ae88', { skin: '#f0caa8', mustache: '#1a1410', boot: '#4a3a2a', iris: '#4a3a2a' }),
  // the three directors who come later, only seen from behind in their chairs: a cap, long curls, a wool beanie
  d2: dress('#3a4a5a', '#2a3a4a', { skin: '#e8c4a0', style: 'cap', hat: '#2a2a2e', trim: '#1e1e22' }),
  d3: dress('#7a2a2a', '#5a1e1e', { skin: '#f0d2b4' }),
  d4: dress('#2e4a3a', '#22382c', { skin: '#f0d2b4', style: 'beanie', hat: '#c8883a', trim: '#a86a2a' }),
  // the director against the light in «refuse» (no features, no recognisable clothes)
  sil: dress('#1a1a22', '#121218', { skin: '#1e1e26', glove: '#1e1e26', boot: '#121218', mop: '#121218' }),
  // the author (2000): short dark-brown curls with a red band, a mustard roll-neck, reading glasses on her head, silver rings
  auth: dress('#d8a030', '#b8861e', { skin: '#f4d8c0', boot: '#3a2a22', iris: '#5a3a22', blush: 'rgba(240,130,120,0.45)', skirt: '#3a3a4a', skirtLen: 0.5 }),
  // the crew (2000): fleeces, cargo trousers, big walkie-talkies
  t1: dress('#2a4a6a', '#1e3a56', { outfit: 'hoodie', skin: '#e8c4a0', mop: '#5a3a22', boot: '#3a3a3a' }),
  t2: dress('#a8322a', '#8a281e', { outfit: 'hoodie', skin: '#f0d2b4', style: 'cap', hat: '#2a3a2a', trim: '#1e2a1e', boot: '#3a3a3a' }),
  t3: dress('#6a6e74', '#54585e', { outfit: 'hoodie', skin: '#9a6844', style: 'beanie', hat: '#3a3a42', trim: '#2a2a30', boot: '#3a3a3a', shortBeard: '#2a1e14' }),
  // the readers of 2007, in pyjamas; two booksellers in plain T-shirts
  r1: dress('#9ab8e8', '#7a98c8', { skin: '#f6dcc4', bob: '#6a3a1e', boot: '#e8a0b8' }),
  r2: dress('#e8d070', '#c8b050', { skin: '#e2b48c', mop: '#1a1410', boot: '#4a5a8a' }),
  r3: dress('#c87a9a', '#a85a7a', { skin: '#f0d2b4', bob: '#d8b060', boot: '#f4f0e8' }),
  r4: dress('#7ac8a0', '#5aa880', { skin: '#9a6844', mop: '#16120e', boot: '#3a3a5a' }),
  r5: dress('#e89a5a', '#c87a3a', { skin: '#f6dcc4', mop: '#c8783a', boot: '#2a4a8a' }),
  bs1: dress('#3a8a5a', '#2a6a44', { outfit: 'shirt', skin: '#f0d2b4', mop: '#3a2a1e', boot: '#2a2a2a', button: '#3a8a5a' }),
  bs2: dress('#e8783a', '#c85e28', { outfit: 'shirt', skin: '#d8a880', bob: '#2a1a12', boot: '#2a2a2a', button: '#e8783a' }),
  // the boy reader in the park (2007): a yellow T-shirt, a blond bowl cut
  pk: dress('#f4c430', '#d8a820', { skin: '#f6dcc4', mop: '#e8c070', boot: '#3a6ab0', iris: '#5a7aa8', blush: 'rgba(240,130,120,0.5)' }),
  // the make-up artist (2000): a lilac smock, a dark bob, a brush belt
  mua: dress('#c8b0d8', '#a890bc', { outfit: 'shirt', skin: '#c88a60', bob: '#2a1a14', boot: '#3a3a3a', button: '#c8b0d8', blush: 'rgba(240,130,120,0.5)' }),
};

// ---------------------------------------------------------------- cards (the channel's lettering)
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc.r { align-items: flex-end; transform-origin: 100% 50%; }
.sc.loc i { font-style: normal; background: #ffb43a; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.sm { font-size: 42px; padding: 10px 22px 6px; border-width: 6px; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.loc b.xs { font-size: 96px; -webkit-text-stroke-width: 17px; }
.sc.loc b em { font-style: normal; color: #ffd43b; }
.sc.loc u { text-decoration: none; display: inline-block; background: #111; color: #ffb43a; border-radius: 16px; padding: 9px 20px 7px; font: 800 36px/1 'Inter Display'; transform: rotate(-2deg); box-shadow: 0 7px 0 rgba(0,0,0,.3); }
.sc.title { text-align: center; }
.sc.title .tt { font: 900 124px/0.92 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.title .yr { display: inline-block; background: #7a3a9a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 60px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); margin-top: 10px; }
.sc.quote { text-align: right; }
.sc.quote .q { display: inline-block; text-align: center; background: #fffaf0; border: 8px solid #111; border-radius: 34px; padding: 22px 34px 18px; box-shadow: 0 12px 0 rgba(0,0,0,.3); font: 900 62px/1.04 'Inter Display'; color: #111; letter-spacing: -1px; }
.sc.quote .q em { font-style: normal; color: #e8323a; }
.sc.quote .by { display: inline-block; margin-top: 14px; background: #111; color: #ffb43a; border-radius: 18px; padding: 10px 22px 8px; font: 800 32px/1.1 'Inter Display'; transform: rotate(-2deg); max-width: 900px; }
.sc.chip { text-align: center; }
.sc.chip .c { display: inline-block; background: #3ab0b8; color: #fff; border: 8px solid #111; border-radius: 30px; padding: 12px 32px 8px; font: 900 56px/1 'Inter Display'; letter-spacing: -1px; box-shadow: 0 10px 0 rgba(0,0,0,.35); -webkit-text-stroke: 3px #111; paint-order: stroke fill; white-space: nowrap; }
.sc.chip .c.red { background: #e8323a; }
.sc.chip .c.ink { background: #1e2a4a; color: #ffd43b; }
.sc.tag { display: inline-block; font-style: normal; background: #ffb43a; color: #111; border: 6px solid #111; border-radius: 22px; padding: 10px 22px 6px; font: 900 40px/1 'Inter Display'; box-shadow: 0 8px 0 rgba(0,0,0,.3); white-space: nowrap; }
.sc.tag em { font-style: normal; color: #c8323a; }
.sc.tag.g { background: #8af0e8; }
.sc.mal { text-align: center; transform-origin: 50% 100%; }
.sc.mal .c { position: relative; display: inline-block; background: #e8323a; color: #fff; border: 8px solid #111; border-radius: 28px; padding: 12px 30px 8px; font: 900 64px/1 'Inter Display'; letter-spacing: -1px; box-shadow: 0 10px 0 rgba(0,0,0,.35); -webkit-text-stroke: 3px #111; paint-order: stroke fill; white-space: nowrap; }
.sc.mal .c s { position: absolute; left: -6%; top: 42%; height: 16px; width: 0; background: #ffe25a; border-radius: 8px; transform: rotate(-8deg); transform-origin: 0 50%; box-shadow: 0 0 0 4px #111; }
.sc.mal .h { display: block; margin-top: 10px; height: 160px; font: 900 158px/1 'Inter Display'; text-transform: uppercase; color: #ffe25a; -webkit-text-stroke: 14px #111; paint-order: stroke fill; letter-spacing: 4px; clip-path: inset(0 100% 0 0); transform: rotate(-4deg); }
`;
const CARDS = {
  // on screen from the very first frame (the cue is on the first word)
  title: { html: `<div class="tt">HARRY POTTER</div><div class="yr">2001-2011</div>`, cls: 'title', style: 'left:0; top:54px; width:1080px', anim: 'pop', delay: -0.45, hold: true, dur: 3.3 },
  name: { html: `<i class="sm">EL ACTOR DE SNAPE</i><b>ALAN RICKMAN</b><u>LEAVESDEN · 2000</u>`, cls: 'loc', style: 'left:48px; top:64px', anim: 'slide', dur: 1.95 },
  // small tags that ride on a head (positioned every frame by tagsAt)
  kid: { html: `<span id="tg-kid"></span>DANIEL RADCLIFFE · <em>HARRY</em>`, cls: 'tag', style: 'left:0; top:0', anim: 'pop', hold: true, dur: 0.5 },
  bad: { html: `<span id="tg-bad"></span><div class="c">EL MALO</div>`, cls: 'mal', style: 'left:0; top:0', anim: 'drop', hold: true, dur: 1.58 },
  columbus: { html: `<i class="sm">EL DIRECTOR</i><b class="xs">CHRIS COLUMBUS</b><u>PELÍCULAS 1 Y 2</u>`, cls: 'loc r', style: 'right:44px; top:64px', anim: 'slide', from: 'right' },
  quote: { html: `<div class="q">«¡<em>NO PUEDO</em><br>HACER ESO!»</div><br><div class="by">— tú, según el productor David Heyman</div>`, cls: 'quote', style: 'right:40px; top:70px; width:1000px', anim: 'pop' },
  rowling: { html: `<i class="sm">LA AUTORA</i><b class="xs">J. K. ROWLING</b><u>EDIMBURGO · 2000</u>`, cls: 'loc', style: 'left:48px; top:64px', anim: 'slide', dur: 1.25 },
  story: { html: `<div class="c ink">TU DIARIO · 2006</div>`, cls: 'chip', style: 'left:0; top:92px; width:1080px', anim: 'drop', rot: -3, dur: 2.2 },
  book: { html: `<div class="c">21 DE JULIO DE 2007 · 00:01</div>`, cls: 'chip', style: 'left:0; top:260px; width:1080px', anim: 'drop', rot: -2 },
  lily: { html: `<span id="tg-lily"></span>LILY<br>LA <em>MADRE</em> DE HARRY`, cls: 'tag g', style: 'left:0; top:0; font-size:28px; line-height:1.15; text-align:center; padding:8px 16px 5px; border-width:5px', anim: 'pop', hold: true, dur: 2.25 },
  // «EL MALO» rides above the professor of the drawing from the cut (delay), a yellow stroke crosses it out on «siempre»
  // and «SIEMPRE» is written under it by hand (siempreAt)
  bad2: { html: `<div class="c">EL MALO<s id="sp-x"></s></div><div class="h" id="sp-h">siempre</div>`, cls: 'mal', style: 'left:0; top:115px; width:1080px', anim: 'drop', delay: -2.86, hold: true, dur: 3.62 },
  diary: { html: `<i class="sm">TU DIARIO · 27/7/2007</i><b class="xs">PUBLICADO EN 2022</b>`, cls: 'loc', style: 'left:48px; top:80px', anim: 'rise' },
};
// every card and tag lives only inside its own shots (a card never leaks into the next shot)
const CARD_SHOTS = { title: ['hook', 'hookb'], name: ['you'], kid: ['you'], bad: ['take'], columbus: ['why'], quote: ['refuse2'], rowling: ['author'], story: ['stay'], book: ['book'], lily: ['lily'], bad2: ['lily'], diary: ['diary'] };
for (const [k, d] of Object.entries(CARDS)) d.html = `<span id="cd-${k}" style="display:none"></span>` + d.html;

// ---------------------------------------------------------------- the professor drawn (monitor, doodles, the ink panel)
// (x, y) = the head centre, r = head radius px. o.soft (0..1 the gaze softens), o.look ([-1..1, -1..1]), o.ink: line art
// only (doodle), o.wash: ink and wash, o.mouth (0..1)
function profArt(c, x, y, r, o = {}) {
  const ink = o.ink ? (o.col || '#1a2a5a') : '#111', LW = r * (o.ink ? 0.07 : 0.075), soft = o.soft || 0, wash = o.wash;
  const fill = (col) => { if (o.ink && !wash) return; c.fillStyle = col; c.fill(); };
  const S = (col) => (wash ? col : col);
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = LW;
  if (o.body !== false) {
    // tweed shoulders, the aubergine waistcoat, the white collar and the polka-dot bow tie
    c.beginPath(); c.roundRect(-r * 1.6, r * 0.82, r * 3.2, r * 2.4, r * 0.7); fill(S(wash ? 'rgba(90,100,115,0.55)' : '#5d6670')); c.stroke();
    c.beginPath(); c.moveTo(-r * 0.5, r * 0.85); c.lineTo(0, r * 2.2); c.lineTo(r * 0.5, r * 0.85); c.closePath(); fill(wash ? 'rgba(110,50,90,0.5)' : '#5e2f52'); c.stroke();
    c.beginPath(); c.moveTo(-r * 0.36, r * 0.82); c.lineTo(0, r * 1.18); c.lineTo(r * 0.36, r * 0.82); c.closePath(); fill('#fbf8f0'); c.stroke();
    c.beginPath(); c.moveTo(0, r * 1.02); c.lineTo(-r * 0.32, r * 0.86); c.lineTo(-r * 0.32, r * 1.2); c.closePath(); c.moveTo(0, r * 1.02); c.lineTo(r * 0.32, r * 0.86); c.lineTo(r * 0.32, r * 1.2); c.closePath(); fill(wash ? 'rgba(150,30,50,0.6)' : '#8a1e2e'); c.stroke();
    if (!o.ink || wash) { c.fillStyle = '#f4e8e0'; for (const [a, b] of [[-0.2, 0.98], [-0.12, 1.1], [0.2, 0.98], [0.12, 1.1]]) { c.beginPath(); c.arc(r * a, r * b, r * 0.03, 0, 7); c.fill(); } }
  }
  // hair: slick black, a silver streak from the left temple back, the short ponytail peeking out
  c.beginPath(); c.arc(r * 0.86, r * 0.1, r * 0.2, 0, 7); fill(wash ? 'rgba(30,30,40,0.7)' : '#1e1c22'); c.stroke();
  c.beginPath(); c.arc(0, 0, r, 0, 7); fill(wash ? 'rgba(240,214,186,0.8)' : ASK); c.stroke();
  c.beginPath(); c.moveTo(-r * 0.98, -r * 0.05); c.bezierCurveTo(-r * 1.0, -r * 1.1, r * 1.0, -r * 1.1, r * 0.98, -r * 0.05); c.bezierCurveTo(r * 0.7, -r * 0.55, -r * 0.5, -r * 0.62, -r * 0.98, -r * 0.05); fill(wash ? 'rgba(30,30,40,0.75)' : '#1e1c22'); c.stroke();
  c.save(); c.strokeStyle = o.ink && !wash ? ink : '#d8dce4'; c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(r * 0.45, -r * 0.62); c.quadraticCurveTo(r * 0.75, -r * 0.55, r * 0.9, -r * 0.2); c.stroke(); c.restore();
  // eyes (soft: half-lidded, looking down), the brows (the left one arched), the nose, the goatee
  const lk = o.look || [0, 0];
  for (const s of [-1, 1]) { const ex = s * r * 0.33, ey = -r * 0.02;
    c.beginPath(); c.ellipse(ex, ey, r * 0.16, r * 0.19, 0, 0, 7); fill('#ffffff'); c.stroke();
    c.fillStyle = ink; c.beginPath(); c.arc(ex + lk[0] * r * 0.05, ey + r * 0.04 + lk[1] * r * 0.06, r * 0.07, 0, 7); c.fill();
    if (soft > 0.05) { c.save(); c.beginPath(); c.ellipse(ex, ey, r * 0.16, r * 0.19, 0, 0, 7); c.clip(); c.fillStyle = wash ? 'rgba(240,214,186,1)' : ASK; c.fillRect(ex - r * 0.2, ey - r * 0.22, r * 0.4, r * 0.2 * soft + r * 0.04); c.restore(); c.beginPath(); c.moveTo(ex - r * 0.17, ey - r * 0.18 + r * 0.2 * soft); c.lineTo(ex + r * 0.17, ey - r * 0.18 + r * 0.2 * soft); c.stroke(); }
    c.save(); c.lineWidth = LW * 1.9; c.beginPath(); const arch = s > 0 ? 1 : 0, by = ey - r * (0.3 + 0.12 * arch) + r * 0.05 * soft * (1 - arch);
    c.moveTo(ex - r * 0.2, by + (s < 0 ? r * 0.03 : r * 0.06)); c.quadraticCurveTo(ex, by - r * (0.08 + 0.16 * arch), ex + r * 0.2, by + (s < 0 ? -r * 0.01 : r * 0.08)); c.stroke(); c.restore(); }
  c.beginPath(); c.moveTo(-r * 0.08, r * 0.22); c.quadraticCurveTo(0, r * 0.3, r * 0.08, r * 0.22); c.stroke();
  const mo = o.mouth || 0; c.beginPath(); if (mo > 0.1) { c.ellipse(0, r * 0.45, r * 0.12, r * 0.06 + r * 0.08 * mo, 0, 0, 7); fill('#4a1416'); c.stroke(); } else { c.moveTo(-r * 0.2, r * 0.44); c.quadraticCurveTo(0, r * (0.47 + 0.08 * soft), r * 0.2, r * 0.42); c.stroke(); }
  c.beginPath(); c.moveTo(-r * 0.12, r * 0.58); c.quadraticCurveTo(0, r * 0.86, r * 0.12, r * 0.58); c.quadraticCurveTo(0, r * 0.66, -r * 0.12, r * 0.58); fill(wash ? 'rgba(30,30,40,0.75)' : '#1e1c22'); c.stroke();
  c.restore();
}
// the sepia photo of Lily in the locket (a young woman, dark-blond waves, a yellow cardigan): (x, y) centre, r = radius
function lilyPhoto(c, x, y, r) {
  c.save(); c.translate(x, y); c.beginPath(); c.ellipse(0, 0, r * 0.82, r, 0, 0, 7); c.clip();
  const g = c.createRadialGradient(0, -r * 0.2, r * 0.1, 0, 0, r * 1.1); g.addColorStop(0, '#e8d0a8'); g.addColorStop(1, '#a8845a'); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2);
  c.lineWidth = r * 0.05; c.strokeStyle = '#4a3018'; c.lineJoin = 'round';
  c.fillStyle = '#c8a050'; c.beginPath(); c.roundRect(-r * 0.9, r * 0.45, r * 1.8, r * 1.0, r * 0.4); c.fill(); c.stroke();   // the cardigan (sepia yellow)
  c.fillStyle = '#8a6030'; c.beginPath(); for (let i = 0; i < 12; i++) { const a = PI * (0.95 + 1.1 * i / 11); c.arc(Math.cos(a) * r * 0.42, -r * 0.08 + Math.sin(a) * r * 0.46, r * 0.17, 0, 7); } c.fill();   // the waves
  c.fillStyle = '#ecd6b0'; c.beginPath(); c.ellipse(0, -r * 0.02, r * 0.34, r * 0.4, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#8a6030'; c.beginPath(); c.ellipse(-r * 0.36, r * 0.12, r * 0.14, r * 0.3, 0.2, 0, 7); c.ellipse(r * 0.36, r * 0.12, r * 0.14, r * 0.3, -0.2, 0, 7); c.fill();
  c.fillStyle = '#4a3018'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.13, -r * 0.05, r * 0.045, 0, 7); c.fill(); }
  c.beginPath(); c.arc(0, r * 0.12, r * 0.12, 0.2, PI - 0.2); c.stroke();
  c.fillStyle = 'rgba(255,240,210,0.18)'; for (let i = 0; i < 40; i++) c.fillRect(-r + hash(i, 3) * r * 2, -r + hash(i, 4) * r * 2, 2, 2);
  c.restore(); }
// the locket: closed (k 0) or open (k 1; the lid swings up, the photo inside), centre (x, y), size s px
function locketArt(c, x, y, s, k, o = {}) {
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineWidth = s * 0.05; c.strokeStyle = o.ink || '#3a2a10';
  c.beginPath(); c.moveTo(0, -s * 0.62); c.quadraticCurveTo(-s * 0.2, -s * 1.3, -s * 0.5, -s * 1.9); c.stroke();   // the chain
  c.fillStyle = '#d8a848'; c.beginPath(); c.ellipse(0, 0, s * 0.46, s * 0.56, 0, 0, 7); c.fill(); c.stroke();
  if (k > 0.02) { lilyPhoto(c, 0, 0, s * 0.42); c.beginPath(); c.ellipse(0, 0, s * 0.46, s * 0.56, 0, 0, 7); c.stroke();
    const lid = s * 0.56 * (1 - k); c.fillStyle = '#e8c060'; c.beginPath(); c.ellipse(-s * 0.46 - s * 0.46 * k, 0, s * 0.46 * Math.max(0.08, k), s * 0.56, 0, 0, 7); c.fill(); c.stroke(); void lid; }
  else { c.strokeStyle = 'rgba(90,60,20,0.6)'; c.lineWidth = s * 0.03; c.beginPath(); c.ellipse(0, 0, s * 0.3, s * 0.38, 0, 0, 7); c.stroke(); c.fillStyle = '#f8e8b0'; c.beginPath(); c.ellipse(-s * 0.14, -s * 0.2, s * 0.08, s * 0.12, -0.4, 0, 7); c.fill(); }
  c.restore(); }

// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); };
    const soft = (r, a) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    const say = (s, col = '#111', size = 36, bg = '#ffffff') => { c.fillStyle = bg; c.beginPath(); c.ellipse(64, 60, 60, 38, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(40, 92); c.lineTo(30, 118); c.lineTo(62, 98); c.fill(); c.font = `900 ${size}px ${CH}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 64, 62); };
    const word = (s, col, size, bcol) => { burst(9, 34, 60, bcol); c.font = `900 ${size}px ${CH}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeText(s, 64, 66); c.fillText(s, 64, 66); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'q') txt('?', '#ffffff');
    else if (kind === 'qy') txt('?', '#ffd43b');
    else if (kind === 'glow') soft(64, 0.95);
    else if (kind === 'spark') { c.fillStyle = '#fffbe0'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 9 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'dust') { for (let i = 0; i < 7; i++) { const x = 30 + hash(i, 4) * 68, y = 36 + hash(i, 5) * 56, r = 20 + hash(i, 6) * 18, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(226,214,190,0.55)'); g.addColorStop(1, 'rgba(226,214,190,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'steam') { for (let i = 0; i < 5; i++) { const x = 44 + hash(i, 4) * 40, y = 30 + i * 16, r = 14 + i * 3, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'puf') { c.fillStyle = '#ffffff'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; c.moveTo(64 + Math.cos(a) * 30 + 24, 64 + Math.sin(a) * 30); c.arc(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30, 24, 0, 7); } c.fill(); c.stroke(); c.beginPath(); c.arc(64, 64, 34, 0, 7); c.fill(); }
    else if (kind === 'drop') { c.fillStyle = '#eaf8ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(100, 74, 64, 112); c.quadraticCurveTo(28, 74, 64, 14); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2a6a9a'; c.stroke(); }
    else if (kind === 'rain') { const g = c.createLinearGradient(64, 0, 64, H); g.addColorStop(0, 'rgba(210,225,255,0)'); g.addColorStop(1, 'rgba(210,225,255,0.9)'); c.fillStyle = g; c.fillRect(62, 0, 4, H); }
    else if (kind === 'note') txt('♪', '#ffd43b', 96);
    else if (kind === 'chsss') say('CHSSS...', '#111', 28, '#e8f4ff');
    else if (kind === 'zip') word('¡ZIIIP!', '#111', 26, '#8af0e8');
    else if (kind === 'oh') word('¡OH!', '#111', 38, '#ffd43b');
    else if (kind === 'no') say('¡NO!', '#e8323a', 46);
    else if (kind === 'hmm') say('¿?', '#111', 50);
    else if (kind === 'clac') word('¡CLAC!', '#111', 28, '#ffffff');
    else if (kind === 'ring') word('¡RIIING!', '#111', 22, '#ffd43b');
    else if (kind === 'corten') { c.save(); c.translate(W, 0); c.scale(-1, 1); say('', '#111', 24, '#fffaf0'); c.restore(); c.font = `900 24px ${CH}`; c.fillStyle = '#e8323a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('¡CORTEN!', 64, 62); }
    else if (kind === 'chsssR') { c.save(); c.translate(W, 0); c.scale(-1, 1); say('', '#111', 28, '#e8f4ff'); c.restore(); c.font = `900 28px ${CH}`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CHSSS...', 64, 62); }
    else if (kind === 'yay') say('¡JA!', '#111', 40, '#ffd43b');
    else if (kind === 'confA' || kind === 'confB' || kind === 'confC') { c.fillStyle = { confA: '#ffd43b', confB: '#e8323a', confC: '#3ab0e8' }[kind]; c.lineWidth = 6; c.beginPath(); c.roundRect(40, 22, 48, 84, 10); c.fill(); c.stroke(); }
    else if (kind === 'frost') { c.strokeStyle = '#ffffff'; c.lineWidth = 8; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52); c.stroke(); for (const d of [26, 40]) { c.beginPath(); c.moveTo(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); c.lineTo(64 + Math.cos(a + 0.5) * (d + 12), 64 + Math.sin(a + 0.5) * (d + 12)); c.moveTo(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); c.lineTo(64 + Math.cos(a - 0.5) * (d + 12), 64 + Math.sin(a - 0.5) * (d + 12)); c.stroke(); } } c.strokeStyle = 'rgba(120,200,255,0.9)'; c.lineWidth = 3; c.beginPath(); c.arc(64, 64, 10, 0, 7); c.stroke(); }
    else if (kind === 'horns') { c.fillStyle = '#e8323a'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(64 + s * 12, 100); c.quadraticCurveTo(64 + s * 20, 60, 64 + s * 42, 40); c.quadraticCurveTo(64 + s * 32, 70, 64 + s * 36, 100); c.closePath(); c.fill(); c.stroke(); } }
    else if (kind === 'palm') { c.fillStyle = '#f6e2c8'; c.lineWidth = 6; const fg = (x, y0, w, h, a = 0) => { c.save(); c.translate(x, y0); c.rotate(a); c.beginPath(); c.roundRect(-w / 2, -h, w, h + 14, w / 2); c.fill(); c.stroke(); c.restore(); };
      fg(44, 62, 17, 40, -0.12); fg(59, 58, 17, 46, -0.03); fg(74, 59, 17, 44, 0.05); fg(88, 64, 15, 34, 0.16); fg(36, 92, 17, 34, -1.05);
      c.beginPath(); c.ellipse(66, 86, 30, 32, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#f6e2c8'; c.fillRect(44, 60, 46, 22); }
    else if (kind === 'key') { c.fillStyle = '#ffd43b'; c.lineWidth = 7; c.beginPath(); c.arc(40, 64, 22, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(40, 64, 8, 0, 7); c.fill(); c.fillStyle = '#ffd43b'; c.beginPath(); c.rect(60, 58, 52, 12); c.rect(92, 70, 8, 16); c.rect(104, 70, 8, 12); c.fill(); c.stroke(); }
    else if (kind === 'tap') { c.strokeStyle = '#ffffff'; c.lineWidth = 8; for (let i = 0; i < 3; i++) { const a = -0.9 + i * 0.9; c.beginPath(); c.moveTo(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30); c.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); c.stroke(); } }
    else if (kind === 'leaf') { c.fillStyle = '#c9772e'; c.beginPath(); c.moveTo(64, 10); c.quadraticCurveTo(112, 56, 64, 112); c.quadraticCurveTo(16, 56, 64, 10); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(64, 18); c.lineTo(64, 122); c.moveTo(64, 52); c.lineTo(84, 38); c.moveTo(64, 74); c.lineTo(44, 60); c.stroke(); }
    else if (kind === 'heart') { c.fillStyle = '#ff5a7a'; c.beginPath(); c.moveTo(64, 104); c.bezierCurveTo(10, 66, 30, 20, 64, 44); c.bezierCurveTo(98, 20, 118, 66, 64, 104); c.fill(); c.stroke(); }
    else if (kind === 'beam') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,250,230,0.0)'); g.addColorStop(0.3, 'rgba(255,250,230,0.5)'); g.addColorStop(1, 'rgba(255,250,230,0.9)'); c.fillStyle = g; c.beginPath(); c.moveTo(54, 0); c.lineTo(74, 0); c.lineTo(128, H); c.lineTo(0, H); c.closePath(); c.fill(); }
  });
}

// ---------------------------------------------------------------- the toon: Character + brown irises (p.iris), a snub
// nose (p.nose), thick black brows (p.brows2) with the left one arched (p.arch, or this.arch per frame), freckles
// (p.freckles); per frame: this.wink (the viewer's right eye shut), this.arch (0..1)
const FB = { neutral: [[92, 0.05], [92, -0.05], 12], smirk: [[76, 0.2], [104, -0.12], 12], shock: [[70, 0.12], [70, -0.12], 12], happy: [[80, 0.1], [80, -0.1], 12],
  bored: [[114, 0], [114, 0], 0], angry: [[104, -0.3], [104, 0.3], 12], sad: [[86, 0.32], [86, -0.32], 12], tired: [[100, 0.15], [100, -0.15], 12], dizzy: [[92, 0.05], [92, -0.05], 12] };
class Toon extends Character {
  drawFace(args) {
    if ((this.life ?? Character.life) && !this._painting) return super.drawFace(args);
    const ctx = this.faceCtx, p = this.p;
    let arc0 = null;
    if (p.iris) { arc0 = ctx.arc; ctx.arc = function (x, y, r, a0, a1, ccw) { if ((r === 17 || r === 11) && a0 === 0) { const fs = this.fillStyle; this.fillStyle = p.iris; arc0.call(this, x, y, r * 1.75, 0, PI * 2); this.fill(); this.fillStyle = '#0b0b0b'; this.beginPath(); this.fillStyle = fs; } return arc0.call(this, x, y, r, a0, a1, ccw); }; }
    try { super.drawFace(p.brows2 ? { ...args, brows: false } : args); } finally { if (arc0) ctx.arc = arc0; }
    const cx = 320, ey = 176, dx = 92, my = 326, wk = this.wink || 0;
    this._xDrawn = this.xKey();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b0b0b';
    if (p.freckles) { ctx.fillStyle = 'rgba(190,100,50,0.6)'; for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(cx + s * (112 + 40 * hash(i, 2)), my - 76 + 36 * hash(i, 3), 7, 0, PI * 2); ctx.fill(); } }
    if (wk >= 0.3) { const x = cx + dx; ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(x, ey + 4, 76, 80, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(x - 52, ey - 4); ctx.quadraticCurveTo(x, ey + 36, x + 52, ey - 4); ctx.stroke(); }
    if (p.goatee) { const y0 = my + 50; ctx.fillStyle = p.goatee; ctx.strokeStyle = '#0b0b0b'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(cx - 40, y0); ctx.quadraticCurveTo(cx, y0 - 12, cx + 40, y0); ctx.quadraticCurveTo(cx + 34, y0 + 46, cx + 4, y0 + 92); ctx.lineTo(cx - 4, y0 + 92); ctx.quadraticCurveTo(cx - 34, y0 + 46, cx - 40, y0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 12, y0 + 6); ctx.lineTo(cx + i * 7, y0 + 60); ctx.stroke(); } ctx.strokeStyle = '#0b0b0b'; }
    if (p.nose) { ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx - 22, 246); ctx.quadraticCurveTo(cx - 4, 276, cx + 22, 250); ctx.stroke(); ctx.fillStyle = 'rgba(200,110,90,0.35)'; ctx.beginPath(); ctx.ellipse(cx, 256, 22, 14, 0, 0, PI * 2); ctx.fill(); }
    if (p.brows2) {
      const e1 = args.expr2 || args.expr, kk = args.expr2 ? clamp01(args.k || 0) : 0, A = FB[args.expr] || FB.neutral, B = FB[e1] || FB.neutral, bl = args.browLift || 0;
      const ar = clamp01(this.arch ?? p.arch ?? 0);
      [-1, 1].forEach((s, i) => { let yb = lerp(A[i][0], B[i][0], kk) - bl, tb = lerp(A[i][1], B[i][1], kk), arch = lerp(A[2], B[2], kk); const x = cx + s * dx;
        if (s > 0 && ar > 0) { yb -= 26 * ar; arch += 26 * ar; tb -= 0.1 * ar; }
        if (s > 0 && wk >= 0.3) yb += 10;
        // a thick tapered brow: a filled crescent, heavier towards the nose
        ctx.fillStyle = '#16120e'; ctx.beginPath(); const x0 = x - 46, x1 = x + 46, y0 = yb + tb * 46 * s, y1 = yb - tb * 46 * s;
        const th0 = s > 0 ? 30 : 12, th1 = s < 0 ? 30 : 12;   // the inner end (towards the nose) is the thick one
        ctx.moveTo(x0, y0 - th0 * 0.5); ctx.quadraticCurveTo(x, yb - arch - 30, x1, y1 - th1 * 0.5);
        ctx.lineTo(x1, y1 + th1 * 0.5); ctx.quadraticCurveTo(x, yb - arch + 14, x0, y0 + th0 * 0.5); ctx.closePath(); ctx.fill();
        ctx.lineWidth = 4; ctx.stroke(); });
    }
    this.faceTex.needsUpdate = true;
  }
  xKey() { return `${(this.wink || 0) >= 0.3 ? 1 : 0}|${q20(this.arch ?? -1)}`; }
}
// this frame's face extras (the face repaints only when they change)
const fx = (ch, o = {}) => { ch.wink = o.wink || 0; ch.arch = o.arch ?? (ch.p.arch ?? 0); if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } };

// ================================================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { aula: V(0, 0, 0), office: V(1000, 0, 0), study: V(-1000, 0, 0), kitchen: V(0, 0, 1000), shop: V(1000, 0, 1000), page: V(-1000, 0, 1000), park: V(0, 0, -1000) };
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, place, cast, holdIn, holdBoth, handsToFace, crossArms, chin, scratchHead, handOf, fwd, rightOf, seatY } = P;
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // ---------------------------------------------------------------- effects: sprites, dynamic canvases, props
  const TEX = Object.fromEntries(['star', 'excl', 'q', 'qy', 'glow', 'spark', 'dust', 'steam', 'puf', 'drop', 'rain', 'note', 'chsss', 'zip', 'oh', 'no', 'hmm', 'clac', 'ring', 'corten', 'chsssR', 'yay', 'confA', 'confB', 'confC', 'frost', 'horns', 'key', 'tap', 'heart', 'beam', 'leaf', 'palm'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 420 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || o.map || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? !o.top; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.sx) s.scale.x = size * o.sx; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const sparkle = (c, P0, t0, o = {}) => { const a = c.t - t0; if (a < 0 || a > (o.dur ?? 0.6)) return; const n = o.n ?? 8, R = o.r ?? 0.5, k = 1 - a / (o.dur ?? 0.6);
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 7); spr(i % 2 ? 'spark' : 'star', P0.clone().add(V(Math.cos(ang) * R * (0.4 + a * 2), Math.sin(ang) * R * (0.4 + a * 2) * 0.8, 0.05)), (o.s ?? 0.16) * k * (0.7 + 0.5 * hash(i, 8)), { rot: ang + a * 4, add: !!o.add, top: !!o.top }); } };
  const puff = (t, P0, t0, o = {}) => { const a = t - t0, d = o.dur ?? 0.9; if (a < 0 || a > d) return; const n = o.n ?? 10;
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 3), r = (o.r ?? 0.6) * (0.3 + 1.2 * smooth(a / d)); spr(o.kind || 'dust', P0.clone().add(V(Math.cos(ang) * r, (o.up ?? 0.3) * a + 0.15 * Math.sin(i), Math.sin(ang) * r * (o.flat ?? 1))), (o.s ?? 0.9) * (0.6 + 0.8 * a / d), { op: (o.op ?? 0.7) * (1 - a / d), rot: i + a }); } };
  const steam = (t, P0, o = {}) => { for (let i = 0; i < (o.n ?? 4); i++) { const a = ((t * 0.5) + i / (o.n ?? 4)) % 1; spr('steam', P0.clone().add(V(0.03 * Math.sin(i * 2 + t * 2), a * (o.h ?? 0.35), 0)), (o.s ?? 0.16) * (0.6 + a), { op: 0.55 * Math.sin(PI * a), rot: i + a }); } };
  // floating dust motes in a light beam (deterministic in t)
  const motes = (t, C, o = {}) => { for (let i = 0; i < (o.n ?? 18); i++) { const ph = (t * (o.v ?? 0.05) + hash(i, 1)) % 1; spr('glow', C.clone().add(V((hash(i, 2) - 0.5) * (o.sx ?? 1.5) + 0.05 * Math.sin(t * 0.7 + i), (ph - 0.5) * (o.sy ?? 2), (hash(i, 3) - 0.5) * (o.sz ?? 1.5))), (o.s ?? 0.03) * (0.6 + hash(i, 4)), { add: true, op: (o.op ?? 0.5) * Math.sin(PI * ph), col: o.col || '#fff4d8' }); } };
  const rainAt = (t, C, o = {}) => { for (let i = 0; i < (o.n ?? 30); i++) { const ph = (t * (o.v ?? 1.6) + hash(i, 11)) % 1; spr('rain', C.clone().add(V((hash(i, 12) - 0.5) * (o.sx ?? 3), (0.5 - ph) * (o.sy ?? 3), (hash(i, 13) - 0.5) * (o.sz ?? 0.2))), o.s ?? 0.16, { op: o.op ?? 0.55, sx: 0.12 }); } };

  // ---- gesture helpers
  const sideOf = (c, side) => c.arms.find((a) => a.side === side);
  const blendReach = (c, side, T, k, o = {}) => { if (k <= 0) return; const a = sideOf(c, side), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
    reach(c, side, T, o); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };
  const pointAt = (c, side, T, k = 1, o = {}) => { if (k <= 0) return; c.root.updateMatrixWorld(true); const a = sideOf(c, side), S0 = a.sh.getWorldPosition(V()), d = T.clone().sub(S0).normalize();
    blendReach(c, side, S0.addScaledVector(d, (o.ext ?? 0.6) * c.root.scale.x), k, { pole: o.pole || [side * 0.5, -1, 0] }); a.finger.visible = k > 0.4; };
  // a finger to the lips («chsss»): the hand just under the chin, the forearm up, the finger over the mouth
  const shh = (c, side, k = 1) => { if (k <= 0) return; const a = sideOf(c, side); blendReach(c, side, front(c, 0.52, (side < 0 ? 1 : -1) * 0.02, -0.34), k, { toFace: true, pole: [side * 0.4, -1, 0.1] }); a.finger.visible = k > 0.5; a.finger.scale.setScalar(1.45); };
  // two taps on the temple with a finger
  const tapTemple = (c, side, t, t0, k = 1) => { if (k <= 0) return; const a = sideOf(c, side), b = Math.max(0, Math.sin((t - t0) * PI / 0.2)) * (t > t0 && t < t0 + 0.42 ? 1 : 0);
    blendReach(c, side, front(c, 0.12 - 0.05 * b, (side < 0 ? 1 : -1) * 0.5, 0.02), k, { toFace: true, pole: [side, -0.5, -0.2] }); a.finger.visible = k > 0.5; a.finger.scale.setScalar(1.25); };
  // zip the lips (hand from one corner of the mouth to the other) and throw the key: u 0..1 along the zip, th 0..1 the throw
  const zipLips = (c, side, u, k = 1) => { if (k <= 0) return; blendReach(c, side, front(c, 0.5, (side < 0 ? 1 : -1) * lerp(0.2, -0.2, u), -0.31), k, { toFace: true, pole: [side * 0.5, -1, 0] }); };
  const palmUp = (c, side, k = 1, o = {}) => { if (k <= 0) return; blendReach(c, side, front(c, o.f ?? 0.6, (side < 0 ? 1 : -1) * (o.r ?? 0.32), o.dy ?? -0.25), k, { toFace: true, pole: [side, -0.6, -0.4] }); };
  const inHand = (c, side, p, o = {}) => { c.root.updateMatrixWorld(true); const a = sideOf(c, side); p.visible = true; a.grip.getWorldPosition(p.position); a.grip.getWorldQuaternion(p.quaternion);
    if (o.rot) p.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.rot))); if (o.off) p.position.add(V(...o.off).applyQuaternion(p.quaternion)); p.scale.setScalar((o.s ?? 1) * (p.userData.s0 || 1)); return p; };
  const faceUp = (p, yaw = 0) => { p.rotation.set(-PI / 2, 0, 0); p.rotateZ(yaw); };
  // ---------------------------------------------------------------- set helpers
  const ad = (g, m) => { g.add(m); return m; };
  const textPlane = (g, draw, w, h, x, y, z, ry = 0, res = 256, basic = false) => { const t2 = tex(Math.round(res * w / Math.max(w, h)) * 2, Math.round(res * h / Math.max(w, h)) * 2, draw); const m = plane(w, h, basic ? new THREE.MeshBasicMaterial({ map: t2, toneMapped: false }) : toonMat('#ffffff', { map: t2 }), x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const glowSpr = (g, col, s, x, y, z, op = 0.8) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op })); sp.position.set(x, y, z); sp.scale.setScalar(s); g.add(sp); return sp; };
  const crt = (w, map, o = {}) => { const g = new THREE.Group(), h = w * 0.78; g.add(rbox(w * 0.92, h * 0.92, w * 0.8, 0.04, o.col || '#d8d0c0', 0, 0, -w * 0.42, 0.01)); g.add(rbox(w * 1.04, h * 1.04, 0.08, 0.03, o.col || '#d8d0c0', 0, 0, 0.02, 0.01));
    const scr = mesh(new THREE.PlaneGeometry(w * 0.84, h * 0.82), glowMat('#ffffff', { map }), { cast: false }); scr.position.z = 0.065; g.add(scr); g.userData.scr = scr; return g; };
  const chairCanvas = (name, year, col = '#2a2a30') => { const g = new THREE.Group(), cloth = toonMat(col);
    for (const s of [-1, 1]) { const f = cylM(0.02, 0.02, 0.95, '#c8a070', s * 0.27, 0.48, 0.2, 0.003, 6); f.rotation.x = 0.22; g.add(f); const b = cylM(0.02, 0.02, 0.95, '#c8a070', s * 0.27, 0.48, -0.2, 0.003, 6); b.rotation.x = -0.22; g.add(b);
      g.add(cylM(0.02, 0.02, 1.25, '#c8a070', s * 0.28, 0.75, -0.24, 0.003, 6)); g.add(box(0.06, 0.03, 0.48, '#c8a070', s * 0.3, 0.72, 0, 0.003)); }
    g.add(box(0.56, 0.02, 0.42, cloth, 0, 0.5, 0, 0.004)); const back = textPlane(g, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); if (name) { chLetter(c, name, W / 2, H * 0.45, W * 0.9, H * 0.42, '#f4ecd8', 0); fitLetter(c, year, W / 2, H * 0.82, W * 0.6, H * 0.2, '#ffd43b', CH); } }, 0.58, 0.24, 0, 1.2, -0.245, 0, 128);
    const backB = back.clone(); backB.rotation.y = PI; backB.position.z = -0.275; g.add(backB); g.add(box(0.6, 0.26, 0.012, cloth, 0, 1.2, -0.26, 0.003)); return g; };

  // ---- camera helpers: aim(H, o) frames the point H at screen (o.sx, o.sy) from o.d away, azimuth o.az (0 = +z side),
  // elevation o.el, fov o.fov
  const ASPECT = 1080 / 1920;
  const aim = (H, o = {}) => { const d = o.d ?? 2, az = o.az ?? 0, el = o.el ?? 0, fov = o.fov ?? 45, sx = o.sx ?? 0.5, sy = o.sy ?? 0.4;
    const pos = H.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d));
    const f = H.clone().sub(pos).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), th = Math.tan(fov * PI / 360);
    const look = H.clone().addScaledVector(u, -(0.5 - sy) * 2 * th * d).addScaledVector(r, -(sx - 0.5) * 2 * th * ASPECT * d);
    return { pos, look, fov, roll: o.roll || 0 }; };
  const mixCam = (A, B, u) => ({ pos: A.pos.clone().lerp(B.pos, u), look: A.look.clone().lerp(B.look, u), fov: lerp(A.fov, B.fov, u), roll: lerp(A.roll || 0, B.roll || 0, u) });
  // project a world point with a raw shot camera { pos, look, fov, roll } -> [x, y] in 0..1 (y down)
  const PCAM = new THREE.PerspectiveCamera(45, ASPECT, 0.05, 500);
  const project = (C, Pw) => { PCAM.position.copy(C.pos); PCAM.fov = C.fov; PCAM.updateProjectionMatrix(); PCAM.lookAt(C.look); PCAM.rotateZ(C.roll || 0); PCAM.updateMatrixWorld(true); const q = Pw.clone().project(PCAM); return [(q.x + 1) / 2, (1 - q.y) / 2, q.z]; };

  // ================================================================ the cast (generic toons, no likeness)
  const mk = (p, seed, scale = 1) => { const c = new Toon({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const YS = 1.12;   // you: tall, broad shoulders
  const prof = mk(PAL.prof, 7, YS), you00 = mk(PAL.you00, 7, YS), you07 = mk(PAL.you07, 7, YS);
  const kid = mk(PAL.kid, 11, 0.62), ex1 = mk(PAL.ex1, 13, 0.6), ex2 = mk(PAL.ex2, 15, 0.58);
  const ex3 = mk(dress('#5a6a4a', '#4a5a3a', { skin: '#d8a880', mop: '#1a1410', boot: '#2a2a2e' }), 17, 0.6), ex4 = mk(dress('#8a4a4a', '#6a3a3a', { skin: '#f6dcc4', bob: '#7a4a26', boot: '#2a2a2e' }), 19, 0.57);
  const dir = mk(PAL.dir, 21, 0.98), d2 = mk(PAL.d2, 23, 0.95), d3 = mk(PAL.d3, 25, 0.94), d4 = mk(PAL.d4, 27, 0.97), sil = mk(PAL.sil, 29, 1.02);
  const auth = mk(PAL.auth, 31, 0.9);
  const t1 = mk(PAL.t1, 41, 1.0), t2 = mk(PAL.t2, 43, 0.97), t3 = mk(PAL.t3, 45, 1.02);
  const r1 = mk(PAL.r1, 51, 0.86), r2 = mk(PAL.r2, 53, 0.95), r3 = mk(PAL.r3, 55, 0.6), r4 = mk(PAL.r4, 57, 0.92), r5 = mk(PAL.r5, 59, 0.64);
  const bs1 = mk(PAL.bs1, 61, 0.98), bs2 = mk(PAL.bs2, 63, 0.92), pk = mk(PAL.pk, 65, 0.56), mua = mk(PAL.mua, 67, 0.88);
  cast({ actor: prof, actor2000: you00, actor2007: you07, chico: kid, alumno1: ex1, alumna2: ex2, alumno3: ex3, alumna4: ex4, director: dir, director2: d2, director3: d3, director4: d4, silueta: sil, autora: auth,
    tecnico1: t1, tecnico2: t2, tecnico3: t3, lector1: r1, lector2: r2, lector3: r3, lector4: r4, lector5: r5, librero1: bs1, librero2: bs2, nino: pk, maquilladora: mua });
  const ALL = [prof, you00, you07, kid, ex1, ex2, ex3, ex4, dir, d2, d3, d4, sil, auth, t1, t2, t3, r1, r2, r3, r4, r5, bs1, bs2, pk, mua];
  // the front of the torso capsule (radius 0.27, straight part y 0.26..0.46), as in Character._outfit
  const RZ = (y) => { const d = y > 0.46 ? y - 0.46 : y < 0.26 ? 0.26 - y : 0; return Math.sqrt(Math.max(0, 0.0729 - d * d)); };
  const lathe = (y0, y1, off, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const y = lerp(y0, y1, i / n); return new THREE.Vector2(RZ(y) + off, y); });
  const headSpace = (c) => { const g = new THREE.Group(); g.scale.copy(c.headMesh.scale); c.head.add(g); return g; };
  const onSphere = (r, th, ph) => V(r * Math.sin(th) * Math.sin(ph), r * Math.cos(th), r * Math.sin(th) * Math.cos(ph));
  // clothes on the limbs: sleeves (upper, fore), cuffs, trousers; o: colours or materials
  const M = (x) => (typeof x === 'string' ? toonMat(x) : x);
  const limbs = (c, o) => { if (o.body) c.bodyMesh.scale.set(o.body[0], o.body[1], o.body[2]);
    for (const a of c.arms) { if (o.upper) { const up = outline(mesh(new THREE.CapsuleGeometry(o.upR ?? 0.075, 0.15, 4, 12), M(o.upper)), 0.009); up.position.y = -0.15; a.sh.add(up); }
      if (o.fore) { const fo = outline(mesh(new THREE.CapsuleGeometry(o.foR ?? 0.065, 0.13, 4, 12), M(o.fore)), 0.009); fo.position.y = -0.12; a.el.add(fo); }
      if (o.cuff) { const cf = outline(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 14), M(o.cuff)), 0.005); cf.position.y = -0.23; a.el.add(cf); }
      if (o.patch) { const pt = outline(mesh(new THREE.SphereGeometry(0.06, 12, 8), M(o.patch)), 0.005); pt.scale.set(1, 1.3, 0.5); pt.position.set(0, -0.01, -0.06); a.el.add(pt); } }
    if (o.legs) for (const L of c.legs) { const th = outline(mesh(new THREE.CylinderGeometry(o.legR ?? 0.1, (o.legR ?? 0.1) * 0.9, 0.29, 16), M(o.legs)), 0.008); th.position.y = -0.14; L.pivot.add(th);
      const sh = outline(mesh(new THREE.CylinderGeometry((o.legR ?? 0.1) * 0.88, (o.legR ?? 0.1) * 0.92, 0.22, 16), M(o.legs)), 0.008); sh.position.y = -0.11; L.knee.add(sh); } };
  const tweedM = toonMat('#ffffff', { map: rtex(128, 128, tweedDraw('#5d6670'), 3, 3) });
  // ---- the professor (you in costume)
  const PR = {};
  { limbs(prof, { body: [1.12, 1, 0.86], upper: tweedM, upR: 0.085, fore: tweedM, foR: 0.074, cuff: '#fbf8f0', legs: tweedM, legR: 0.105 });
    // the waistcoat: buttons, welt pockets, the watch chain with its fob
    for (const y of [0.52, 0.42, 0.32, 0.22]) prof.torso.add(ball(0.018, '#c8a050', 0, y, RZ(y) * 0.86 + 0.012, 0.002, 8));
    for (const s of [-1, 1]) prof.torso.add(rbox(0.1, 0.018, 0.02, 0.006, '#4a2442', s * 0.13, 0.3, RZ(0.3) * 0.86 + 0.004, 0.002));
    { const ch = outline(mesh(new THREE.TorusGeometry(0.11, 0.008, 6, 20, PI * 0.8), toonMat('#e8c060')), 0.002); ch.position.set(0.06, 0.38, RZ(0.36) * 0.86 + 0.02); ch.rotation.set(0.1, 0, PI * 1.08); prof.torso.add(ch); prof.torso.add(ball(0.022, '#e8c060', 0.16, 0.31, RZ(0.31) * 0.86 + 0.02, 0.002, 8)); }
    // the jacket (a lathe open at the front), the lapels, the shirt collar and the bow tie
    const jk = outline(mesh(new THREE.LatheGeometry(lathe(0.03, 0.7, 0.03, 14), 36, 0.5, 2 * PI - 1.0), toonMat('#ffffff', { map: rtex(128, 128, tweedDraw('#5d6670'), 4, 3), side: THREE.DoubleSide })), 0.012); jk.scale.set(1.12, 1, 0.88); prof.torso.add(jk);
    for (const s of [-1, 1]) { const lp = outline(mesh(new RoundedBoxGeometry(0.1, 0.26, 0.025, 2, 0.01), tweedM), 0.008); lp.position.set(s * 0.15, 0.5, RZ(0.5) * 0.88 + 0.045); lp.rotation.set(-0.18, s * 0.35, s * 0.42); prof.torso.add(lp);
      const cl = outline(mesh(new RoundedBoxGeometry(0.11, 0.07, 0.02, 2, 0.01), toonMat('#fbf8f0')), 0.006); cl.position.set(s * 0.065, 0.66, RZ(0.66) * 0.86 + 0.02); cl.rotation.set(-0.6, 0, s * 0.55); prof.torso.add(cl); }
    const bt = new THREE.Group(); bt.position.set(0, 0.62, RZ(0.62) * 0.86 + 0.05); prof.torso.add(bt); PR.bow = bt;
    const bowM = toonMat('#ffffff', { map: rtex(32, 32, dotsDraw('#8a1e2e', '#f4e0d8', 2), 1, 1) });
    for (const s of [-1, 1]) { const w = outline(mesh(new THREE.ConeGeometry(0.06, 0.12, 4), bowM), 0.005); w.rotation.z = s * PI / 2; w.position.x = s * 0.06; w.scale.set(1, 1, 0.5); bt.add(w); }
    bt.add(ball(0.025, bowM, 0, 0, 0.01, 0.003, 10));
    // the short tails at the back (two flaps on a hinge at the waist: PR.tails rotation.x flares them)
    PR.vest = []; prof.root.traverse((o) => { for (const m of (o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [])) if (m.color && ['5e2f52', '4a2442', 'c8a050'].includes(m.color.getHexString()) && !PR.vest.some((v) => v.m === m)) PR.vest.push({ m, c: m.color.clone(), lily: m.color.getHexString() === 'c8a050' ? '#f0dca0' : '#c8b49a' }); });
    PR.tails = new THREE.Group(); PR.tails.position.set(0, 0.08, -0.17); prof.torso.add(PR.tails);
    for (const s of [-1, 1]) { const f = outline(mesh(new RoundedBoxGeometry(0.2, 0.34, 0.03, 2, 0.012), tweedM), 0.008); f.position.set(s * 0.105, -0.17, 0); f.rotation.z = s * 0.06; PR.tails.add(f); }
    // the wig: slick black hair swept back, the silver streak from the left temple, the short ponytail; the black goatee
    const g = headSpace(prof), hairM = toonMat('#ffffff', { map: rtex(128, 128, (c, W, H) => { c.fillStyle = '#25222a'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(150,160,180,0.16)'; c.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const x = (i + 0.5) / 9 * W; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 6, H * 0.3, x - 6, H * 0.7, x + 3, H); c.stroke(); } }, 3, 1) });
    const cap = outline(mesh(new THREE.SphereGeometry(0.44, 40, 18, 0, PI * 2, 0, 1.4), hairM), 0.012); cap.rotation.x = -0.3; cap.position.set(0, 0.01, -0.02); g.add(cap);
    const streak = mesh(new THREE.SphereGeometry(0.449, 10, 20, PI * 0.6, 0.3, 0.35, 1.05), toonMat('#e4e8f0')); streak.rotation.x = -0.3; streak.position.set(0, 0.01, -0.02); g.add(streak);
    const pony = outline(mesh(new THREE.CapsuleGeometry(0.06, 0.13, 4, 10), hairM), 0.007); pony.position.set(0, -0.12, -0.44); pony.rotation.x = 0.55; g.add(pony);
    const band = outline(mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 14), toonMat('#8a1e2e')), 0.003); band.position.set(0, -0.07, -0.42); band.rotation.x = PI / 2 + 0.55; g.add(band); }
  // ---- you (2000 and 2004-2007): short salt-and-pepper hair, the grey goatee
  const greyHair = rtex(64, 64, (c, W, H) => { c.fillStyle = '#7e7874'; c.fillRect(0, 0, W, H); for (let i = 0; i < 240; i++) { c.fillStyle = hash(i, 1) > 0.5 ? 'rgba(235,232,228,0.3)' : 'rgba(40,36,34,0.22)'; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 1, 4); } }, 4, 2);
  const shortHair = (c) => { const g = headSpace(c); const cap = outline(mesh(new THREE.SphereGeometry(0.445, 40, 18, 0, PI * 2, 0, 1.2), toonMat('#ffffff', { map: greyHair })), 0.012); cap.rotation.x = -0.32; cap.position.set(0, 0.015, -0.02); g.add(cap);
    for (const s of [-1, 1]) { const sb = outline(mesh(new THREE.SphereGeometry(0.12, 14, 10), toonMat('#ffffff', { map: greyHair })), 0.007); sb.scale.set(0.22, 0.75, 0.7); sb.position.set(s * 0.425, -0.02, -0.06); g.add(sb); } return g; };
  const rrShape = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  // rectangular glasses (never round): two rounded-rectangle rims, pale lenses, a bridge
  const rectGlasses = (w, h, gap, col, th = 0.014) => { const g = new THREE.Group(), fm = toonMat(col);
    for (const s of [-1, 1]) { const sh = rrShape(w, h, h * 0.25); sh.holes.push(rrShape(w - 2 * th, h - 2 * th, h * 0.18)); const f = mesh(new THREE.ExtrudeGeometry(sh, { depth: th * 0.8, bevelEnabled: false, curveSegments: 3 }), fm); f.position.x = s * (w / 2 + gap / 2); g.add(f);
      const ln = mesh(new THREE.ShapeGeometry(rrShape(w - 2 * th, h - 2 * th, h * 0.18)), new THREE.MeshBasicMaterial({ color: '#d8ecf4', transparent: true, opacity: 0.28, depthWrite: false }), { cast: false }); ln.position.set(s * (w / 2 + gap / 2), 0, th * 0.4); g.add(ln); }
    g.add(box(gap + 0.01, th, th, col, 0, h * 0.18, th * 0.4, 0)); return g; };
  shortHair(you00); shortHair(you07);
  { const knit = toonMat('#ffffff', { map: rtex(64, 64, knitDraw('#5b6b3a', 'rgba(30,40,16,0.35)'), 3, 2) }); you00.bodyMesh.material = knit;
    limbs(you00, { body: [1.12, 1, 0.86], upper: knit, upR: 0.085, fore: knit, foR: 0.074, patch: '#7a5a3a', legs: toonMat('#ffffff', { map: rtex(64, 64, corduroyDraw('#7a5232'), 3, 2) }), legR: 0.105 });
    const nk = outline(mesh(new THREE.TorusGeometry(0.15, 0.035, 8, 24), knit), 0.006); nk.rotation.x = PI / 2 - 0.25; nk.position.set(0, 0.66, 0.03); you00.torso.add(nk);
    for (const s of [-1, 1]) { const cl = outline(mesh(new RoundedBoxGeometry(0.1, 0.06, 0.02, 2, 0.01), toonMat('#f0ece0')), 0.005); cl.position.set(s * 0.06, 0.63, RZ(0.63) * 0.86 + 0.03); cl.rotation.set(-0.6, 0, s * 0.5); you00.torso.add(cl); } }
  const Y7 = {};
  { const linen = toonMat('#ffffff', { map: rtex(64, 64, linenDraw('#5a7ab0'), 3, 3), side: THREE.DoubleSide });
    limbs(you07, { body: [1.12, 1, 0.86], upper: linen, upR: 0.085, fore: linen, foR: 0.074, legs: toonMat('#ffffff', { map: rtex(64, 64, linenDraw('#b8ac94'), 2, 2) }), legR: 0.105 });
    const jk = outline(mesh(new THREE.LatheGeometry(lathe(0.04, 0.7, 0.03, 14), 36, 0.55, 2 * PI - 1.1), linen), 0.012); jk.scale.set(1.12, 1, 0.88); you07.torso.add(jk);
    for (const s of [-1, 1]) { const lp = outline(mesh(new RoundedBoxGeometry(0.1, 0.26, 0.025, 2, 0.01), linen), 0.008); lp.position.set(s * 0.16, 0.5, RZ(0.5) * 0.88 + 0.045); lp.rotation.set(-0.18, s * 0.35, s * 0.42); you07.torso.add(lp); }
    // the reading glasses hanging from a cord on the chest
    const gl = new THREE.Group(); gl.position.set(0, 0.47, RZ(0.47) * 0.86 + 0.04); you07.torso.add(gl); Y7.glasses = gl;
    { const rg = rectGlasses(0.085, 0.055, 0.02, '#3a2a20', 0.009); rg.rotation.z = 0.12; gl.add(rg); }
    const cord = mesh(new THREE.TorusGeometry(0.2, 0.005, 4, 30, PI * 1.2), toonMat('#3a2a20')); cord.rotation.set(-0.35, 0, PI * 1.4); cord.position.set(0, 0.64, 0.05); you07.torso.add(cord); }
  // ---- the boy: chestnut curls, the V-neck with the white shirt, grey trousers
  const curls = (c, cols, o = {}) => { const g = headSpace(c), mats = cols.map((x) => toonMat(x)), R = 0.42; const cap = outline(mesh(new THREE.SphereGeometry(R * 1.04, 36, 16, 0, PI * 2, 0, o.cap ?? 1.05), mats[0]), 0.012); cap.position.set(0, 0.02, -0.03); g.add(cap);
    let i = 0; for (let th = 0.3; th < (o.thMax ?? 2.0); th += 0.17) { const n = Math.max(1, Math.round(15 * Math.sin(th))); for (let k = 0; k < n; k++) { const ph = (k / n) * PI * 2 + th * 1.3, a = Math.abs(Math.atan2(Math.sin(ph), Math.cos(ph)));
      const lim = a < 0.9 ? (o.front ?? 1.0) : a < 1.4 ? (o.side ?? 1.45) : (o.back ?? 2.0); if (th > lim) continue; if (hash(i, 3) < 0.35 && th < lim - 0.3) { i++; continue; }
      const r = (o.r ?? 0.07) * (0.85 + 0.3 * hash(i, 5)), m = outline(mesh(new THREE.SphereGeometry(r, 12, 9), mats[hash(i, 9) < 0.4 ? 1 : 0]), 0.007); m.position.copy(onSphere(R * 1.0, th, ph)); g.add(m); i++; } }
    return g; };
  curls(kid, ['#7a4a26', '#9a6236'], { front: 0.95, side: 1.5, back: 1.9 });
  { limbs(kid, { upper: '#22305a', fore: '#22305a', legs: '#7a7e86', legR: 0.1 });
    const v = mesh(new THREE.CircleGeometry(0.1, 3), toonMat('#f6f4ee')); v.rotation.z = -PI / 2; v.scale.set(1.2, 0.8, 1); v.position.set(0, 0.6, RZ(0.6) * 0.82 + 0.012); kid.torso.add(v);
    for (const s of [-1, 1]) { const cl = outline(mesh(new RoundedBoxGeometry(0.1, 0.06, 0.02, 2, 0.01), toonMat('#f6f4ee')), 0.005); cl.position.set(s * 0.06, 0.66, RZ(0.66) * 0.82 + 0.03); cl.rotation.set(-0.6, 0, s * 0.5); kid.torso.add(cl); } }
  // ---- the extras of the class, the readers' kids
  limbs(ex1, { upper: '#8a8e96', fore: '#8a8e96' }); limbs(ex2, { upper: '#7a5a3e', fore: '#7a5a3e' }); limbs(ex3, { upper: '#5a6a4a', fore: '#5a6a4a' }); limbs(ex4, { upper: '#8a4a4a', fore: '#8a4a4a' });
  // ---- the director: bald, the argyle jumper, the grey scarf, headphones round the neck, the script folder (DR.folder)
  const DR = {};
  { dir.bodyMesh.material = toonMat('#ffffff', { map: rtex(64, 64, argyleDraw('#d8c8a4', '#b89a6a', 'rgba(120,60,40,0.6)'), 2, 2) }); dir.bodyMesh.scale.set(1.04, 1, 0.9);
    limbs(dir, { upper: '#d8c8a4', fore: '#d8c8a4', legs: '#3a3e4a', legR: 0.095 });
    const sc = outline(mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 24), toonMat('#8a8e94')), 0.007); sc.rotation.x = PI / 2 - 0.2; sc.position.set(0, 0.67, 0.02); dir.torso.add(sc);
    for (const [x, l] of [[0.09, 0.3], [-0.06, 0.24]]) { const e = rbox(0.08, l, 0.03, 0.01, '#8a8e94', x, 0.62 - l / 2, RZ(0.5) * 0.9 + 0.04, 0.005); e.rotation.z = x * 0.6; dir.torso.add(e); }
    const band = outline(mesh(new THREE.TorusGeometry(0.21, 0.025, 8, 30, PI * 1.1), toonMat('#2a2a30')), 0.004); band.rotation.set(PI / 2 + 0.3, 0, PI * 0.95); band.position.set(0, 0.7, -0.02); dir.torso.add(band);
    DR.cups = []; for (const s of [-1, 1]) { const cup = outline(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 18), toonMat('#2a2a30')), 0.006); cup.rotation.z = PI / 2; cup.position.set(s * 0.31, 0.56, 0.0); dir.torso.add(cup); DR.cups.push(cup); }
    { const band = outline(mesh(new THREE.TorusGeometry(0.31, 0.022, 8, 24, PI), toonMat('#2a2a30')), 0.005); band.rotation.x = -PI / 2; band.position.set(0, 0.56, 0); dir.torso.add(band); DR.cups.push(band); }
    // the headphones on the head (why: he whips them off): DR.onHead
    const g = headSpace(dir); DR.onHead = new THREE.Group(); g.add(DR.onHead); DR.onHead.visible = false;
    DR.onHead.add(outline(mesh(new THREE.TorusGeometry(0.46, 0.03, 8, 30, PI), toonMat('#2a2a30')), 0.006)); for (const s of [-1, 1]) { const cp = outline(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 20), toonMat('#2a2a30')), 0.008); cp.rotation.z = PI / 2; cp.position.set(s * 0.46, 0, 0); DR.onHead.add(cp); }
    DR.folder = prop(new THREE.Group()); DR.folder.add(rbox(0.26, 0.34, 0.03, 0.01, '#c83a2a', 0, 0, 0, 0.005)); { const lb = plane(0.18, 0.06, toonMat('#ffffff', { map: tex(180, 60, signDraw('GUION', '#fffaf0', '#c83a2a')) }), 0, 0.08, 0.017); DR.folder.add(lb); } }
  // ---- the three later directors (from behind): long curls for d3; the silhouette has no face
  curls(d3, ['#3a2416', '#4a3020'], { front: 1.1, side: 2.1, back: 2.35, r: 0.08 });
  limbs(d2, { upper: '#3a4a5a', fore: '#3a4a5a' }); limbs(d3, { upper: '#7a2a2a', fore: '#7a2a2a' }); limbs(d4, { upper: '#2e4a3a', fore: '#2e4a3a' });
  sil.face.visible = false; limbs(sil, { upper: '#1a1a22', fore: '#1a1a22', legs: '#141418', legR: 0.095 });
  // ---- the author: short dark curls with a red band, a roll-neck, the glasses up on her head, silver rings
  const AU = {};
  { curls(auth, ['#3a2216', '#54321e'], { front: 0.95, side: 1.55, back: 1.75, r: 0.075 });
    const g = headSpace(auth), bd = outline(mesh(new THREE.TorusGeometry(0.47, 0.035, 8, 36, PI * 1.2), toonMat('#d8262a')), 0.005); bd.rotation.set(0.55, 0, -0.1 * PI); bd.position.y = 0.04; g.add(bd);
    AU.glasses = new THREE.Group(); AU.glasses.position.set(0, 0.36, 0.25); AU.glasses.rotation.x = -0.9; g.add(AU.glasses);
    AU.glasses.add(rectGlasses(0.15, 0.1, 0.035, '#7a3a2a', 0.016));
    const rn = outline(mesh(new THREE.TorusGeometry(0.14, 0.05, 8, 24), toonMat('#c8901e')), 0.006); rn.rotation.x = PI / 2; rn.position.set(0, 0.66, 0.0); auth.torso.add(rn);
    limbs(auth, { upper: '#d8a030', fore: '#d8a030' });
    for (const a of auth.arms) { const ring = outline(mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 14), toonMat('#e8eef4')), 0.002); ring.position.y = -0.33; ring.rotation.x = PI / 2; a.el.add(ring); } }
  // ---- the crew: fleeces (hoodies), cargo trousers; walkie-talkies; the readers' pyjamas; the booksellers
  for (const [c, col] of [[t1, '#8a7a5a'], [t2, '#5a6a4a'], [t3, '#4a4a52']]) limbs(c, { upper: c.p.top, fore: c.p.top, legs: col, legR: 0.1 });
  const pj = (c, draw, sl) => { c.bodyMesh.material = toonMat('#ffffff', { map: rtex(64, 64, draw, 2, 2) }); limbs(c, { upper: sl, fore: sl, legs: toonMat('#ffffff', { map: rtex(64, 64, draw, 2, 2) }), legR: 0.1 }); };
  pj(r1, stripeDraw('#9ab8e8', '#f4f4fa', 5), '#9ab8e8'); pj(r2, checkDraw('#e8d070', '#c86a3a', 4), '#e8d070'); pj(r3, dotsDraw('#c87a9a', '#ffffff', 4), '#c87a9a'); pj(r4, stripeDraw('#7ac8a0', '#2a5a4a', 6, false), '#7ac8a0'); pj(r5, dotsDraw('#e89a5a', '#fff4c8', 3), '#e89a5a');
  limbs(mua, { upper: '#c8b0d8', fore: '#c8b0d8', legs: '#3a3e4a', legR: 0.09 });
  limbs(bs1, { upper: '#3a8a5a', legs: '#3a3e4a' }); limbs(bs2, { upper: '#e8783a', legs: '#3a3e4a' }); limbs(pk, { upper: '#f4c430', legs: '#3a6ab0', legR: 0.09 });
  const walkie = () => { const g = prop(new THREE.Group()); g.add(rbox(0.08, 0.2, 0.05, 0.012, '#1e1e22', 0, 0, 0, 0.004)); g.add(cylM(0.01, 0.01, 0.16, '#111', 0.025, 0.17, 0, 0.002, 6)); g.add(box(0.05, 0.035, 0.005, '#3a9a5a', 0, 0.04, 0.027, 0)); return g; };
  const WK = [walkie(), walkie()];

  // ================================================================ 1-2. Leavesden, 2000: the classroom set inside an old aircraft hangar
  // Set-local layout (group G.aula): the classroom floor x -5.2..4.6, z -4.1..2.6 (open towards +z and on top); the back
  // wall (blackboard) at z -4.1; the arched windows on the left wall x -5.2; desks in two columns around the aisle x -0.1;
  // the crew zone at z > 2.6 (dolly tracks z 4.6, video village x 3.8 z 5.3-6.4, your canvas chair x -1.5 z 4.1); behind
  // the back wall, the bare hangar with the four director chairs (z -7.6) and their monitors (z -9.2).
  const A = {};
  { const g = G.aula;
    const concrete = toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#8c8a82', 3), 14, 14) });
    g.add(flat(64, 64, concrete, 0, 0, 0));
    for (const z of [-12, 8]) for (let x = -14; x <= 14; x += 4) g.add(flat(1.6, 0.12, '#d8c860', x, 0.012, z));   // painted floor lines
    // the hangar shell: corrugated walls with steel ribs, high windows, the roof trusses
    const corr = toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#5f6a64'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 8) { c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x, 0, 3, H); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + 4, 0, 3, H); } }, 24, 4) });
    const shell = new THREE.Group(); g.add(shell); const g0 = g;
    shell.add(box(36, 11, 0.3, corr, 0, 5.5, -16, 0.01)); shell.add(box(36, 11, 0.3, corr, 0, 5.5, 15, 0.01));
    for (const s of [-1, 1]) shell.add(box(0.3, 11, 31, corr, s * 18, 5.5, -0.5, 0.01));
    for (let x = -16; x <= 16; x += 4) { shell.add(box(0.3, 11, 0.4, '#3a4440', x, 5.5, -15.7, 0.006)); shell.add(box(0.3, 11, 0.4, '#3a4440', x, 5.5, 14.7, 0.006)); }
    const hiWin = new THREE.MeshBasicMaterial({ color: '#dfeaf4', toneMapped: false });
    for (let x = -14; x <= 14; x += 4) { g.add(plane(2.6, 1.2, hiWin, x, 9.0, -15.82)); const w2 = plane(2.6, 1.2, hiWin, x, 9.0, 14.82); w2.rotation.y = PI; g.add(w2); }
    for (let z = -14; z <= 13; z += 4.5) { shell.add(box(36, 0.3, 0.3, '#3a4440', 0, 10.6, z, 0.006)); for (let x = -16; x <= 16; x += 2) { const d = tube(V(x, 10.6, z), V(x + 1, 9.6, z), 0.04, '#3a4440', 0.003, 5); shell.add(d); } shell.add(box(36, 0.16, 0.16, '#3a4440', 0, 9.6, z, 0.004)); }
    K.noCast(shell);
    K.haze(g, { center: [0, 6, -2], size: [30, 8, 24], layers: 6, color: '#b8c4c8', opacity: 0.07, seed: 3 });
    // --- the classroom flats: painted red brick over a dark wainscot
    const brick = toonMat('#ffffff', { map: rtex(256, 256, brickDraw, 5, 2.2) }), wains = toonMat('#ffffff', { map: rtex(128, 64, woodDraw('#4a2c1a', 'rgba(20,10,4,0.6)', 4), 6, 1) });
    g.add(box(10.0, 3.0, 0.16, brick, -0.3, 2.3, -4.1, 0.012)); g.add(box(10.0, 1.0, 0.2, wains, -0.3, 0.5, -4.08, 0.01)); g.add(box(10.0, 0.08, 0.26, '#3a2214', -0.3, 1.02, -4.05, 0.004));
    g.add(box(10.2, 0.22, 0.26, '#d8ccb4', -0.3, 3.85, -4.08, 0.008));   // the cornice (the top of the flat)
    // the left wall with two arched window openings onto the painted backdrop
    const LW = -5.25, wz = [-2.2, 0.6];
    g.add(box(0.16, 0.9, 6.9, wains, LW, 0.45, -0.75, 0.01));
    const piers = [[-4.1, -2.95], [-1.45, -0.15], [1.35, 2.6]];
    for (const [z0, z1] of piers) g.add(box(0.16, 2.9, z1 - z0, brick, LW, 2.35, (z0 + z1) / 2, 0.01));
    for (const z of wz) { g.add(box(0.16, 0.7, 1.5, brick, LW, 3.45, z, 0.01));
      // the arch: a brick plane with the round top cut out, the stone sill, the white mullions
      textPlane(g, (c, W, H) => { c.fillStyle = '#b8523c'; c.fillRect(0, 0, W, H); brickDraw(c, W, H); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.98); c.arc(W / 2, H, W / 2, PI, 0); c.lineTo(W, H); c.fill(); c.globalCompositeOperation = 'source-over';
        c.strokeStyle = '#f0ece0'; c.lineWidth = W * 0.05; c.beginPath(); c.arc(W / 2, H, W / 2 - W * 0.025, PI, 0); c.stroke(); }, 1.5, 0.75, LW + 0.09, 2.73, z, PI / 2, 256);
      const t2 = g.children[g.children.length - 1]; t2.material.transparent = true; t2.material.alphaTest = 0.5;
      g.add(box(0.3, 0.08, 1.6, '#d8d0bc', LW + 0.06, 0.92, z, 0.006));
      for (const dz of [-0.25, 0.25]) g.add(box(0.05, 2.0, 0.05, '#f0ece0', LW + 0.02, 1.92, z + dz, 0.003));
      for (const y of [1.45, 2.05]) g.add(box(0.05, 0.05, 1.5, '#f0ece0', LW + 0.02, y, z, 0.003)); }
    // the painted backdrop (forillo) behind the windows: sky, rolling hills, a row of trees, a church spire, stage-painted
    textPlane(g, (c, W, H) => { const gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#8ab8e0'); gg.addColorStop(0.55, '#d8e8f0'); gg.addColorStop(1, '#e8e0c8'); c.fillStyle = gg; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(hash(i, 1) * W, H * (0.12 + 0.2 * hash(i, 2)), 60 + 50 * hash(i, 3), 18 + 10 * hash(i, 4), 0, 0, 7); c.fill(); }
      c.fillStyle = '#8aa070'; c.beginPath(); c.moveTo(0, H * 0.62); for (let x = 0; x <= W; x += 20) c.lineTo(x, H * (0.6 - 0.06 * Math.sin(x / W * 7) - 0.03 * Math.sin(x / W * 19))); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.fillStyle = '#6a8a52'; c.beginPath(); c.moveTo(0, H * 0.74); for (let x = 0; x <= W; x += 20) c.lineTo(x, H * (0.72 - 0.04 * Math.sin(x / W * 5 + 1))); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      for (let i = 0; i < 26; i++) { const x = (i + 0.5) / 26 * W, y = H * (0.69 - 0.04 * Math.sin(x / W * 5 + 1)); c.fillStyle = hash(i, 5) > 0.5 ? '#4a6a3a' : '#567a40'; c.beginPath(); c.arc(x, y, 14 + 10 * hash(i, 6), 0, 7); c.fill(); }
      c.fillStyle = '#a8a090'; c.fillRect(W * 0.62, H * 0.5, 16, H * 0.16); c.beginPath(); c.moveTo(W * 0.62 - 4, H * 0.5); c.lineTo(W * 0.62 + 8, H * 0.38); c.lineTo(W * 0.62 + 20, H * 0.5); c.fill();
      c.strokeStyle = 'rgba(80,60,40,0.12)'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(hash(i, 8) * W, hash(i, 9) * H); c.lineTo(hash(i, 8) * W + 30, hash(i, 9) * H + 8); c.stroke(); } }, 8.0, 4.2, LW - 1.3, 2.1, -0.75, PI / 2, 512, true);
    g.add(box(0.1, 4.6, 8.4, '#6a5a48', LW - 1.4, 2.3, -0.75, 0.006));
    // the window light: two soft shafts into the room
    for (const z of wz) K.shaft(g, { from: [LW - 0.6, 3.2, z], to: [LW + 2.6, 0, z + 0.9], w: 1.3, h: 2.0, color: '#fff4dc', opacity: 0.1, pool: 0.25 });
    // the floor of the classroom: varnished boards
    g.add(flat(9.9, 6.7, toonMat('#ffffff', { map: rtex(256, 128, woodDraw('#8a5a34', 'rgba(40,20,10,0.55)', 10), 4, 3) }), -0.3, 0.012, -0.75));
    // the blackboard with the chalk plant (root, stem, leaves, a flower and their names)
    A.boardTex = tex(1024, 512, (c, W, H) => { c.fillStyle = '#2c3a30'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(hash(i, 1) * W, hash(i, 2) * H, 120, 40, hash(i, 3), 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(244,244,236,0.92)'; c.fillStyle = 'rgba(244,244,236,0.92)'; c.lineWidth = 6; c.lineCap = 'round'; const cx = W * 0.4;
      c.beginPath(); c.moveTo(cx, H * 0.78); c.bezierCurveTo(cx - 10, H * 0.6, cx + 14, H * 0.4, cx, H * 0.22); c.stroke();
      for (const [a, l, y] of [[-0.7, 110, 0.6], [0.6, 120, 0.5], [-0.5, 90, 0.38]]) { c.beginPath(); const x0 = cx, y0 = H * y, x1 = x0 + Math.sign(a) * l, y1 = y0 - 40; c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 - 70 * Math.abs(a), x1, y1); c.quadraticCurveTo((x0 + x1) / 2, y0 + 20, x0, y0); c.stroke(); c.beginPath(); c.moveTo(x0, y0); c.lineTo((x0 + x1) / 2, y0 - 24); c.stroke(); }
      for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; c.beginPath(); c.ellipse(cx + Math.cos(a) * 26, H * 0.18 + Math.sin(a) * 26, 22, 12, a, 0, 7); c.stroke(); } c.beginPath(); c.arc(cx, H * 0.18, 10, 0, 7); c.fill();
      for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(cx, H * 0.78); c.quadraticCurveTo(cx + (i - 3) * 22, H * 0.86, cx + (i - 3) * 40, H * 0.95); c.stroke(); }
      c.beginPath(); c.moveTo(W * 0.08, H * 0.78); c.lineTo(W * 0.75, H * 0.78); c.stroke();
      c.font = `italic 700 34px ${SERIF}`; c.textAlign = 'left'; for (const [s, x, y, tx, ty] of [['flos', 0.58, 0.16, 0.44, 0.18], ['folium', 0.6, 0.42, 0.5, 0.45], ['caulis', 0.12, 0.3, 0.38, 0.32], ['radix', 0.6, 0.9, 0.47, 0.88]]) { c.fillText(s, W * x, H * y); c.lineWidth = 3; c.beginPath(); c.moveTo(W * x + (x < 0.4 ? 110 : -10), H * y - 10); c.lineTo(W * tx, H * ty); c.stroke(); c.lineWidth = 6; }
      c.font = `italic 700 46px ${SERIF}`; c.fillText('Botanica · Lectio IV', W * 0.62, H * 0.08 + 30);
      c.font = `italic 600 30px ${SERIF}`; for (let i = 0; i < 4; i++) c.fillText(['i. radix bibit', 'ii. caulis portat', 'iii. folium spirat', 'iv. flos florescit'][i], W * 0.66, H * (0.3 + i * 0.1)); });
    g.add(box(3.0, 1.55, 0.08, '#5a3a20', -0.6, 2.1, -3.98, 0.008)); g.add(plane(2.8, 1.38, toonMat('#ffffff', { map: A.boardTex }), -0.6, 2.1, -3.93));
    g.add(box(2.9, 0.05, 0.14, '#5a3a20', -0.6, 1.33, -3.9, 0.004)); for (let i = 0; i < 4; i++) g.add(box(0.08, 0.025, 0.025, i % 2 ? '#f4f0e8' : '#f4e8a0', -1.6 + i * 0.3, 1.37, -3.88, 0.002));
    { const eraser = rbox(0.18, 0.05, 0.07, 0.01, '#7a5a3a', -0.1, 1.38, -3.88, 0.003); g.add(eraser); }
    // a pull-down map of the world, the clock, the bookcase with rolled maps, the big abacus, the teacher's desk with a globe
    textPlane(g, (c, W, H) => { c.fillStyle = '#e8dcb8'; c.fillRect(0, 0, W, H); c.fillStyle = '#a8c8d0'; c.fillRect(10, 10, W - 20, H - 40); c.fillStyle = '#d8b878';
      for (const [x, y, rx, ry] of [[0.22, 0.32, 0.12, 0.16], [0.28, 0.65, 0.07, 0.18], [0.52, 0.3, 0.06, 0.1], [0.55, 0.58, 0.08, 0.16], [0.72, 0.32, 0.16, 0.14], [0.82, 0.7, 0.06, 0.06]]) { c.beginPath(); c.ellipse(x * W, y * H, rx * W, ry * H, 0.3, 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(60,40,20,0.4)'; c.lineWidth = 1; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(10, i * H / 6); c.lineTo(W - 10, i * H / 6); c.stroke(); c.beginPath(); c.moveTo(i * W / 6, 10); c.lineTo(i * W / 6, H - 30); c.stroke(); }
      c.fillStyle = '#5a3a20'; c.fillRect(0, 0, W, 8); c.fillRect(0, H - 14, W, 14); }, 1.5, 1.1, 2.2, 2.3, -4.0, 0, 256);
    ad(g, cylM(0.03, 0.03, 1.6, '#5a3a20', 2.2, 2.86, -3.98, 0.003, 8)).rotation.z = PI / 2;
    { const ck = new THREE.Group(); ck.position.set(-3.6, 3.2, -4.0); g.add(ck); ad(ck, cylM(0.26, 0.26, 0.06, '#5a3a20', 0, 0, 0, 0.006, 28)).rotation.x = PI / 2;
      const face = plane(0.44, 0.44, toonMat('#ffffff', { map: tex(128, 128, (c, W, H) => { c.fillStyle = '#f8f2e0'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.fillRect(64 + Math.cos(a) * 50 - 3, 64 + Math.sin(a) * 50 - 3, 6, 6); } c.strokeStyle = '#222'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 28); c.moveTo(64, 64); c.lineTo(88, 74); c.stroke(); }), transparent: true }), 0, 0, 0.035); ck.add(face); }
    const shelfM = toonMat('#6a4228');
    { const bc = new THREE.Group(); bc.position.set(4.0, 0, -3.7); g.add(bc); bc.add(box(1.3, 2.4, 0.4, shelfM, 0, 1.2, 0, 0.008));
      for (let i = 0; i < 4; i++) { bc.add(box(1.2, 0.04, 0.36, '#8a5a34', 0, 0.3 + i * 0.55, 0.03, 0.003)); for (let k = 0; k < 9; k++) { const h = 0.3 + 0.12 * hash(i * 9 + k, 1); bc.add(box(0.1, h, 0.26, ['#7a2a22', '#2a4a6a', '#3a5a2a', '#a8803a', '#5a3a5a'][(i + k) % 5], -0.5 + k * 0.12, 0.32 + i * 0.55 + h / 2, 0.06, 0.003)); } }
      for (let k = 0; k < 5; k++) { const m = cylM(0.06, 0.06, 1.0, '#e8dcb8', -0.45 + k * 0.22, 2.48 + 0.12 * (k % 2), 0, 0.004, 10); m.rotation.z = PI / 2 + 0.1 * (k - 2); bc.add(m); } }
    { const ab = new THREE.Group(); ab.position.set(3.1, 0, -3.3); ab.rotation.y = -0.3; g.add(ab); for (const s of [-1, 1]) { ab.add(box(0.06, 1.7, 0.06, '#5a3a20', s * 0.55, 0.85, 0, 0.004)); ab.add(box(0.06, 0.06, 0.5, '#5a3a20', s * 0.55, 0.03, 0, 0.003)); }
      ab.add(box(1.16, 0.06, 0.06, '#5a3a20', 0, 1.62, 0, 0.003)); ab.add(box(1.16, 0.06, 0.06, '#5a3a20', 0, 0.62, 0, 0.003));
      for (let r = 0; r < 8; r++) { ad(ab, cylM(0.008, 0.008, 1.1, '#c8c0a8', 0, 0.72 + r * 0.12, 0, 0, 5)).rotation.z = PI / 2; for (let k = 0; k < 10; k++) { const b = ball(0.045, ['#d83a2a', '#f0c030', '#2a6ad8', '#3a9a4a'][r % 4], -0.46 + k * 0.07 + (k > 4 + (r % 3) ? 0.28 : 0), 0.72 + r * 0.12, 0, 0.003, 10); b.scale.set(0.7, 1, 1); ab.add(b); } } }
    { const dk = new THREE.Group(); dk.position.set(2.1, 0, -2.75); g.add(dk); dk.add(box(1.6, 0.06, 0.8, '#6a4228', 0, 0.8, 0, 0.006)); dk.add(box(0.5, 0.76, 0.76, '#5a3820', -0.52, 0.38, 0, 0.006)); dk.add(box(0.5, 0.76, 0.76, '#5a3820', 0.52, 0.38, 0, 0.006));
      for (let i = 0; i < 3; i++) dk.add(box(0.4, 0.18, 0.02, '#6a4228', -0.52, 0.18 + i * 0.22, 0.39, 0.003));
      const gl = new THREE.Group(); gl.position.set(0.5, 0.83, -0.1); dk.add(gl); gl.add(cylM(0.08, 0.1, 0.04, '#5a3a20', 0, 0.02, 0, 0.003, 14)); gl.add(cylM(0.012, 0.012, 0.12, '#c8a050', 0, 0.08, 0, 0.002, 6));
      const sph = ball(0.17, toonMat('#ffffff', { map: tex(256, 128, (c, W, H) => { c.fillStyle = '#7ab0c8'; c.fillRect(0, 0, W, H); c.fillStyle = '#d8c08a'; for (const [x, y, r] of [[0.2, 0.35, 30], [0.27, 0.7, 18], [0.52, 0.32, 20], [0.55, 0.62, 22], [0.75, 0.35, 36], [0.85, 0.75, 14]]) { c.beginPath(); c.ellipse(x * W, y * H, r, r * 0.8, 0.4, 0, 7); c.fill(); } }) }), 0, 0.3, 0, 0.005, 24); gl.add(sph); A.globe = sph;
      const ring = outline(mesh(new THREE.TorusGeometry(0.19, 0.008, 6, 30, PI * 1.4), toonMat('#c8a050')), 0.002); ring.position.y = 0.3; ring.rotation.set(0, PI / 2, 0.4); gl.add(ring);
      for (let i = 0; i < 4; i++) ad(dk, box(0.3, 0.05, 0.22, ['#7a2a22', '#2a4a6a', '#3a5a2a', '#a8803a'][i], -0.4, 0.855 + i * 0.05, -0.05, 0.003)).rotation.y = 0.1 * i;
      dk.add(cylM(0.04, 0.06, 0.08, '#c8a050', -0.1, 0.87, 0.15, 0.003, 12)); dk.add(cylM(0.008, 0.008, 0.06, '#2a2a2a', -0.1, 0.94, 0.15, 0, 6)); }
    // the pupils' desks: slanted lids with inkwells, iron legs, a bench behind each
    A.desks = [];
    const deskAt = (x, z) => { const d = new THREE.Group(); d.position.set(x, 0, z); g.add(d); const lid = rbox(1.0, 0.05, 0.48, 0.01, '#7a4e2c', 0, 0.72, 0, 0.006); lid.rotation.x = 0.12; d.add(lid);
      d.add(box(1.0, 0.04, 0.1, '#6a4228', 0, 0.75, -0.25, 0.003)); d.add(box(0.96, 0.26, 0.42, '#5e3c22', 0, 0.56, 0.02, 0.006));
      for (const s of [-1, 1]) { d.add(box(0.05, 0.5, 0.05, '#2a2a2e', s * 0.44, 0.25, -0.15, 0.003)); d.add(box(0.05, 0.5, 0.05, '#2a2a2e', s * 0.44, 0.25, 0.2, 0.003)); d.add(box(0.05, 0.05, 0.9, '#2a2a2e', s * 0.44, 0.08, 0.3, 0.003)); d.add(box(0.05, 0.4, 0.05, '#2a2a2e', s * 0.44, 0.2, 0.68, 0.003)); }
      d.add(rbox(1.0, 0.05, 0.3, 0.01, '#7a4e2c', 0, 0.44, 0.66, 0.005)); d.add(rbox(1.0, 0.3, 0.04, 0.01, '#7a4e2c', 0, 0.68, 0.86, 0.005));
      for (const s of [-1, 1]) { d.add(cylM(0.035, 0.035, 0.03, '#d8d4c8', s * 0.3, 0.775, -0.23, 0.002, 10)); d.add(cylM(0.024, 0.024, 0.02, '#1a1a3a', s * 0.3, 0.785, -0.23, 0, 10)); }
      A.desks.push(d); return d; };
    for (const z of [-1.5, 0.05, 1.6]) for (const x of [-2.4, -1.05, 0.85, 2.2]) deskAt(x, z);
    // exercise books and a slate on the desks
    for (const [x, z, col] of [[-1.05, 0.05, '#c83a2a'], [-2.4, 0.05, '#2a6ad8'], [0.85, -1.5, '#3a9a4a'], [2.2, 0.05, '#e8a83a'], [-2.4, -1.5, '#7a3a9a'], [0.85, 1.6, '#c83a2a']]) { const b = box(0.32, 0.02, 0.24, col, x - 0.15, 0.77, z + 0.03, 0.003); b.rotation.x = 0.12; g.add(b); }
    // globe pendant lamps hanging from the lighting grid
    A.globes = [];
    for (const [x, z] of [[-2.6, -1.2], [0, -1.2], [2.4, -1.2], [-1.3, 1.2], [1.4, 1.2]]) { g.add(cylM(0.008, 0.008, 2.4, '#1a1a1a', x, 4.65, z, 0, 5)); g.add(cylM(0.06, 0.08, 0.1, '#c8a050', x, 3.45, z, 0.003, 10));
      const b = mesh(new THREE.SphereGeometry(0.2, 20, 14), K.emissive('#fff0c8', 0.85), { cast: false }); b.position.set(x, 3.25, z); g.add(b); A.globes.push(b); }
    { const pl = new THREE.PointLight('#ffe8c0', 1.4, 9, 1.4); pl.position.set(0.6, 3.7, -1.6); g.add(pl); A.room = pl; }
    // one more globe on a longer flex that swings (a prop: the pivot at the top)
    A.pend = prop(new THREE.Group()); { const pd = A.pend; pd.add(cylM(0.008, 0.008, 1.3, '#1a1a1a', 0, -0.65, 0, 0, 5)); pd.add(cylM(0.06, 0.08, 0.1, '#c8a050', 0, -1.33, 0, 0.003, 10));
      const b = mesh(new THREE.SphereGeometry(0.2, 20, 14), K.emissive('#fff0c8', 0.85), { cast: false }); b.position.y = -1.55; pd.add(b); }
    // --- outside the set: the lighting grid with three big HMIs pointing down, the scaffolds, lamp stands, cables
    for (const x of [-5.8, 5.2]) { for (const z of [-3.6, 0.2, 3.0]) g.add(cylM(0.05, 0.05, 6.2, '#9aa0a4', x, 3.1, z, 0.004, 8));
      for (const y of [1.2, 3.0, 5.6]) ad(g, cylM(0.04, 0.04, 6.6, '#9aa0a4', x, y, -0.3, 0.003, 8)).rotation.x = PI / 2;
      for (const z of [-1.7, 1.6]) g.add(tube(V(x, 1.2, z - 1.6), V(x, 3.0, z + 1.4), 0.03, '#9aa0a4', 0.003, 6)); }
    for (const z of [-3.6, 0.2, 3.0]) ad(g, cylM(0.05, 0.05, 11, '#9aa0a4', -0.3, 5.6, z, 0.004, 8)).rotation.z = PI / 2;
    const hmi = (big = 1) => { const h = new THREE.Group(); h.add(rbox(0.6 * big, 0.6 * big, 0.7 * big, 0.06, '#2a2c30', 0, 0, 0, 0.008)); for (let i = 0; i < 4; i++) h.add(box(0.66 * big, 0.04, 0.04, '#1a1a1e', 0, -0.25 * big + i * 0.17 * big, -0.33 * big, 0.002));
      const lens = mesh(new THREE.CircleGeometry(0.24 * big, 24), K.emissive('#f4f8ff', 1.25), { cast: false }); lens.position.z = 0.36 * big; h.add(lens); h.userData.lens = lens;
      for (const s of [-1, 1]) h.add(box(0.03, 0.4 * big, 0.3 * big, '#1a1a1e', s * 0.34 * big, 0, 0.45 * big, 0.002)); h.add(box(0.5 * big, 0.03, 0.3 * big, '#1a1a1e', 0, 0.34 * big, 0.45 * big, 0.002)); return h; };
    // the three top lights (they go out one by one in «what|») with their spot lights and light shafts
    A.tops = [];
    for (const [x, z, tx, tz] of [[-3.6, 0.2, -2.4, -1.2], [3.2, 0.2, 2.0, -1.4], [-0.3, -3.6, 0.0, 1.0]]) { const h = hmi(1); h.position.set(x, 5.3, z); g.add(h); h.lookAt(tx, 0, tz);
      const sp = new THREE.SpotLight('#f4f6ff', 22, 14, 0.5, 0.6, 1.2); sp.position.set(x, 5.1, z); sp.target.position.set(tx, 0, tz); g.add(sp); g.add(sp.target);
      const sh = K.shaft(g, { from: [x, 5.0, z], to: [tx, 0, tz], r0: 0.25, r1: 1.7, color: '#eef2ff', opacity: 0.05 }); if (z < -1) sh.visible = false; A.tops.push({ h, sp, sh, I: z < -1 ? 8 : 22 }); }
    // the overhead single beam (the last light, «cenital»)
    { const sp = new THREE.SpotLight('#fff4dc', 0, 9, 0.28, 0.5, 1.1); sp.position.set(0.1, 6.0, 0.4); sp.target.position.set(0.1, 0, 0.4); g.add(sp); g.add(sp.target);
      const sh = K.shaft(g, { from: [0.1, 5.9, 0.4], to: [0.1, 0, 0.4], r0: 0.12, r1: 1.1, color: '#fff4dc', opacity: 0, pool: 0.5 }); A.cen = { sp, sh }; sh.userData.pool.material.opacity = 0; }
    // stand lights at the front
    for (const [x, z, ry] of [[-4.4, 3.6, 0.7], [4.8, 3.2, -0.8]]) { const st = new THREE.Group(); st.position.set(x, 0, z); st.rotation.y = ry + PI; g.add(st);
      for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; st.add(tube(V(0, 1.0, 0), V(Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7), 0.025, '#9aa0a4', 0.003, 6)); }
      st.add(cylM(0.03, 0.03, 2.4, '#9aa0a4', 0, 1.9, 0, 0.003, 8)); const h = hmi(0.9); h.position.y = 3.1; h.rotation.x = 0.35; h.rotation.y = PI; st.add(h); }
    { const st = new THREE.Group(); st.position.set(-4.55, 0, 1.0); g.add(st); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; st.add(tube(V(0, 0.9, 0), V(Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6), 0.025, '#9aa0a4', 0.003, 6)); }
      st.add(cylM(0.03, 0.03, 1.4, '#9aa0a4', 0, 1.3, 0, 0.003, 8)); const h = hmi(0.7); h.position.y = 2.05; st.add(h); h.lookAt(-2.6, 1.6, 5.4); A.flare = new THREE.Object3D(); A.flare.position.set(0.25, 2.12, 0.35); st.add(A.flare); A.flareSt = st; }
    A.lampHead = prop(hmi(0.5));
    // a lamp on a wheeled stand (hookb foreground; pushed by a technician in why / cant; trimmed by an electrician in refuse2)
    A.stand = prop(new THREE.Group()); { const st = A.stand; for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; st.add(tube(V(0, 0.75, 0), V(Math.cos(a) * 0.55, 0.06, Math.sin(a) * 0.55), 0.025, '#9aa0a4', 0.003, 6)); st.add(ball(0.05, '#1a1a1a', Math.cos(a) * 0.55, 0.05, Math.sin(a) * 0.55, 0.003, 8)); }
      st.add(cylM(0.03, 0.03, 1.5, '#9aa0a4', 0, 1.4, 0, 0.003, 8)); const hd = new THREE.Group(); hd.position.y = 2.15; st.add(hd); const h = hmi(0.75); hd.add(h); A.standHead = hd; A.standLens = h.userData.lens;
      A.standDoors = h.children.filter((m, i) => i >= h.children.length - 3); }

    // the dolly with its tracks and the 35 mm camera (two magazine reels on top, the matte box)
    for (const dx of [-0.32, 0.32]) ad(g, cylM(0.025, 0.025, 6, '#b8bcc0', 0, 0.06, -2.3 + dx, 0.003, 8)).rotation.z = PI / 2;
    for (let x = -2.8; x <= 2.8; x += 0.6) g.add(box(0.08, 0.04, 0.9, '#6a4a2a', x, 0.035, -2.3, 0.002));
    A.dolly = new THREE.Group(); g.add(A.dolly);
    { const d = A.dolly; d.add(rbox(0.9, 0.3, 0.8, 0.04, '#3a4a5a', 0, 0.25, 0, 0.008)); for (const [x, z] of [[-0.36, -0.32], [0.36, -0.32], [-0.36, 0.32], [0.36, 0.32]]) ad(d, cylM(0.07, 0.07, 0.06, '#1a1a1a', x, 0.08, z, 0.003, 12)).rotation.x = PI / 2;
      d.add(cylM(0.06, 0.06, 0.8, '#2a2a2e', 0, 0.8, 0, 0.004, 10)); const cam = new THREE.Group(); cam.position.y = 1.3; d.add(cam); A.camHead = cam;
      cam.add(rbox(0.3, 0.32, 0.55, 0.03, '#2a2c30', 0, 0.06, 0.05, 0.006)); ad(cam, cylM(0.08, 0.09, 0.28, '#1a1a1a', 0, 0.06, -0.36, 0.004, 16)).rotation.x = PI / 2;
      cam.add(box(0.36, 0.3, 0.12, '#1a1a1a', 0, 0.06, -0.55, 0.004)); for (const z of [-0.02, 0.24]) { const r = cylM(0.16, 0.16, 0.08, '#2a2c30', 0, 0.36, z, 0.005, 20); r.rotation.z = PI / 2; cam.add(r); }
      ad(cam, cylM(0.04, 0.04, 0.2, '#2a2c30', 0.18, 0.12, 0.3, 0.003, 8)).rotation.x = PI / 2;
      for (const s of [-1, 1]) d.add(rbox(0.12, 0.04, 0.3, 0.01, '#1a1a1a', s * 0.3, 0.42, 0.55, 0.003)); }
    // the boom pole with its furry microphone (held by a technician)
    A.boom = prop(new THREE.Group()); { ad(A.boom, cylM(0.018, 0.018, 3.2, '#c8c8c8', 0, 0, -1.6, 0.003, 8)).rotation.x = PI / 2; const fur = ball(0.09, '#7a7068', 0, 0, -3.25, 0.005, 12); fur.scale.set(1, 1, 2.3); A.boom.add(fur); }
    // the clapperboard «TOMA 4» (A.clap: the stick hinge rotates)
    A.clapTex = tex(320, 256, (c, W, H) => { c.fillStyle = '#1a1a1c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f4f4'; c.lineWidth = 4; for (const y of [0.42, 0.68]) { c.beginPath(); c.moveTo(10, H * y); c.lineTo(W - 10, H * y); c.stroke(); } c.beginPath(); c.moveTo(W * 0.5, H * 0.42); c.lineTo(W * 0.5, H); c.stroke();
      c.fillStyle = '#f4f4f4'; c.font = `800 30px ${CH}`; c.textAlign = 'left'; c.fillText('PROD. 2000', 16, H * 0.34); c.font = `700 22px ${CH}`; c.fillText('ESCENA 23', 18, H * 0.6); c.fillText('TOMA', W * 0.53, H * 0.6); c.font = `900 52px ${CH}`; c.fillText('4', W * 0.78, H * 0.63);
      c.font = `700 22px ${CH}`; c.fillText('CÁMARA A', 18, H * 0.86); c.fillText('DÍA 41', W * 0.53, H * 0.86); });
    A.clap = prop(new THREE.Group()); { A.clap.add(rbox(0.32, 0.25, 0.02, 0.005, '#1a1a1c', 0, 0, 0, 0.004)); A.clap.add(plane(0.31, 0.24, toonMat('#ffffff', { map: A.clapTex }), 0, 0, 0.011));
      const stripes = (W) => tex(256, 32, (c, w, h) => { c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1c'; for (let i = -1; i < 9; i++) { c.beginPath(); c.moveTo(i * 32, h); c.lineTo(i * 32 + 16, h); c.lineTo(i * 32 + 32, 0); c.lineTo(i * 32 + 16, 0); c.fill(); } });
      A.clap.add(box(0.32, 0.04, 0.02, toonMat('#ffffff', { map: stripes() }), 0, 0.145, 0, 0.003)); const hinge = new THREE.Group(); hinge.position.set(-0.16, 0.165, 0); A.clap.add(hinge); A.clapStick = hinge;
      hinge.add(box(0.32, 0.04, 0.02, toonMat('#ffffff', { map: stripes() }), 0.16, 0.02, 0, 0.003)); }
    // the video village: a cart with two tube monitors (your face on them), two canvas chairs; your own canvas chair
    A.mon = dyn(320, 240);
    A.village = new THREE.Group(); A.village.position.set(3.4, 0, 5.3); g.add(A.village);
    { const v = A.village; v.add(box(1.4, 0.05, 0.6, '#3a3a40', 0, 0.9, 0, 0.004)); v.add(box(1.4, 0.05, 0.6, '#3a3a40', 0, 0.3, 0, 0.004)); for (const [x, z] of [[-0.66, -0.26], [0.66, -0.26], [-0.66, 0.26], [0.66, 0.26]]) v.add(cylM(0.02, 0.02, 0.9, '#3a3a40', x, 0.47, z, 0.002, 6));
      for (const [x, s] of [[-0.36, 0.62], [0.36, 0.5]]) { const m = crt(s, A.mon.tex); m.position.set(x, 0.92 + s * 0.4, 0); v.add(m); }
      v.add(box(0.5, 0.18, 0.4, '#2a2a2e', 0, 0.42, 0, 0.004)); for (let i = 0; i < 6; i++) v.add(box(0.03, 0.03, 0.01, ['#3ad85a', '#d8a83a', '#d83a3a'][i % 3], -0.18 + i * 0.07, 0.45, -0.205, 0)); }
    A.chairs = []; for (const [x, z, n, y] of [[3.6, 6.2, 'COLUMBUS', 'DIRECTOR'], [2.6, 6.35, '', '']]) { const ch = chairCanvas(n, y); ch.position.set(x, 0, z); ch.rotation.y = PI; g.add(ch); A.chairs.push(ch); }
    A.mine = chairCanvas('', '', '#5a2a3a'); A.mine.position.set(-1.5, 0, 4.15); g.add(A.mine);
    // a client monitor on a stand that faces the other way (why: the reverse angle sees your face on it)
    A.monB = prop(new THREE.Group()); { const mb = A.monB; mb.add(cylM(0.03, 0.03, 1.2, '#3a3a40', 0, 0.6, 0, 0.003, 8)); mb.add(cylM(0.22, 0.25, 0.05, '#3a3a40', 0, 0.025, 0, 0.003, 16)); mb.add(box(0.36, 0.04, 0.3, '#3a3a40', 0, 1.2, 0, 0.003));
      const m = crt(0.44, A.mon.tex); m.position.y = 1.4; mb.add(m); A.monBScr = m.userData.scr; }
    // your own canvas chair with your name on the back (hookb: slid in and straddled back to front)
    A.rick = prop(chairCanvas('A. RICKMAN', 'ACTOR', '#6a2a3e'), 1.18);
    // the make-up artist's powder puff
    A.puff = prop(new THREE.Group()); { const pf = ball(0.07, '#f4c8d0', 0, 0, 0, 0.004, 14); pf.scale.set(1, 0.45, 1); A.puff.add(pf); A.puff.add(box(0.05, 0.02, 0.012, '#e86a8a', 0, 0.035, 0, 0.002)); }
    // cables, flight cases, a sandbag, a tea urn on a trestle, a coat rack with fleeces
    for (let i = 0; i < 6; i++) { const pts = []; for (let k = 0; k < 8; k++) pts.push(V(-4 + i * 1.5 + 0.4 * Math.sin(k + i), 0.02, 2.8 + k * 0.7)); const cv = new THREE.CatmullRomCurve3(pts); g.add(mesh(new THREE.TubeGeometry(cv, 30, 0.018, 5), toonMat('#1a1a1a'), { cast: false })); }
    for (const [x, z, w] of [[-3.6, 5.8, 0.8], [-2.7, 5.9, 0.6], [5.6, 4.0, 0.7]]) { g.add(rbox(w, 0.5, 0.5, 0.03, '#2a2a2e', x, 0.25, z, 0.006)); g.add(box(w + 0.02, 0.04, 0.52, '#b8bcc0', x, 0.4, z, 0.002)); }
    { const tr = new THREE.Group(); tr.position.set(-4.8, 0, 6.4); g.add(tr); tr.add(box(1.4, 0.04, 0.6, '#d8d0c0', 0, 0.8, 0, 0.004)); for (const s of [-1, 1]) tr.add(box(0.04, 0.8, 0.5, '#8a8a8a', s * 0.6, 0.4, 0, 0.003));
      tr.add(cylM(0.18, 0.18, 0.45, '#c8ccd4', -0.3, 1.05, 0, 0.005, 16)); for (let i = 0; i < 5; i++) tr.add(cylM(0.04, 0.035, 0.09, ['#f4f4f0', '#e8c040', '#3a6ad8'][i % 3], 0.1 + i * 0.1, 0.87, 0.1 * Math.sin(i), 0.002, 10)); }
  }
  // the cards on the monitors: your face as the professor, on a tube screen (scanlines, the time code)
  const monDraw = (t, o = {}) => A.mon.draw(`${q20(o.soft ?? 0)}|${(t * 4) | 0}|${o.cut ? 1 : 0}|${o.r || 66}|${String(o.look ?? 0)}`, (c, W, H) => { c.fillStyle = '#3a4a50'; c.fillRect(0, 0, W, H);
    const gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#6a5a4a'); gg.addColorStop(1, '#2a2220'); c.fillStyle = gg; c.fillRect(0, 0, W, H); c.fillStyle = '#2a3a30'; c.fillRect(0, 0, W * 0.6, H * 0.5);
    profArt(c, W * 0.5, H * 0.56 + ((o.r || 66) - 66) * 0.6, o.r || 66, { soft: o.soft ?? 0, look: Array.isArray(o.look) ? o.look : [o.look || 0, 0] });
    c.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
    c.fillStyle = 'rgba(200,255,220,0.06)'; c.fillRect(0, ((t * 60) % H) | 0, W, 18);
    c.fillStyle = '#f4f4f4'; c.font = `700 16px ${CH}`; c.textAlign = 'left'; const f = (t * 24) | 0; c.fillText(`TC 14:02:${String(11 + ((f / 24) | 0)).padStart(2, '0')}:${String(f % 24).padStart(2, '0')}`, 12, H - 12);
    if (o.cut) { c.fillStyle = '#e8323a'; c.font = `900 26px ${CH}`; c.fillText('● CORTEN', W - 150, 30); } });
  monDraw(0);
  // ---- behind the classroom: the bare hangar, the four director chairs and their monitors
  const HB = {};
  { const g = G.aula;
    const ply = toonMat('#ffffff', { map: rtex(128, 128, woodDraw('#c8a878', 'rgba(120,80,40,0.35)', 6), 2, 1) });
    g.add(box(10.0, 3.9, 0.06, ply, -0.3, 1.95, -4.22, 0.008));
    for (let x = -5; x <= 4.4; x += 1.2) { g.add(box(0.08, 3.9, 0.08, '#a88a5a', x, 1.95, -4.3, 0.003)); if (x > -2 && x < 1.5) continue; const br = tube(V(x, 3.2, -4.3), V(x, 0.02, -5.4), 0.03, '#a88a5a', 0.003, 5); g.add(br); g.add(box(0.3, 0.12, 0.25, '#6a6a5a', x, 0.06, -5.4, 0.003)); }
    textPlane(g, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(30,30,30,0.85)'; c.font = `900 ${H * 0.42}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AULA · LADO B', W / 2, H * 0.5); }, 2.6, 0.5, 1.9, 2.6, -4.29, PI, 256);
    g.children[g.children.length - 1].material.transparent = true;
    // a side flat (plywood) with its stencil, at the left of the director chairs
    const fl = new THREE.Group(); fl.position.set(-3.7, 0, -8.6); fl.rotation.y = 0.9; g.add(fl); fl.add(box(2.4, 3.2, 0.06, ply, 0, 1.6, 0, 0.008)); fl.add(box(0.08, 3.2, 0.08, '#a88a5a', -1.1, 1.6, -0.08, 0.003)); fl.add(box(0.08, 3.2, 0.08, '#a88a5a', 1.1, 1.6, -0.08, 0.003));
    textPlane(fl, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(30,30,30,0.85)'; c.font = `900 ${H * 0.36}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AULA · B-2', W / 2, H * 0.5); }, 1.8, 0.4, 0, 2.3, 0.035, 0, 256);
    fl.children[fl.children.length - 1].material.transparent = true;
    HB.chairs = []; HB.mons = [];
    const DIRS = [['COLUMBUS', '2000', '#2a2a30'], ['CUARÓN', '2003', '#3a2a2a'], ['NEWELL', '2004', '#2a3a2a'], ['YATES', '2006', '#2a2a3a']];
    DIRS.forEach(([n, y, col], i) => { const x = -0.35 + i * 0.98; const ch = chairCanvas(n, y, col); ch.position.set(x, 0, -10.0); ch.rotation.y = PI; g.add(ch); HB.chairs.push(ch);
      const st = new THREE.Group(); st.position.set(x, 0, -11.3); g.add(st); st.add(cylM(0.03, 0.03, 1.2, '#3a3a40', 0, 0.6, 0, 0.003, 8)); st.add(box(0.5, 0.04, 0.4, '#3a3a40', 0, 1.2, 0, 0.003));
      const m = crt(0.5, tex(160, 120, (c, W, H) => { c.fillStyle = ['#4a6a7a', '#6a5a4a', '#5a6a4a', '#4a4a6a'][i]; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(W * 0.3, H * 0.3, W * 0.4, H * 0.5); c.fillStyle = 'rgba(0,0,0,0.2)'; for (let k = 0; k < H; k += 3) c.fillRect(0, k, W, 1); }));
      m.position.set(0, 1.42, 0); st.add(m); HB.mons.push(m); });
    // light carts and a rolled-up cable on the floor, a working lamp
    for (const [x, z] of [[4.6, -9.6], [-3.9, -11.2]]) { const lc = new THREE.Group(); lc.position.set(x, 0, z); g.add(lc); lc.add(box(1.0, 0.06, 0.6, '#5a5a60', 0, 0.3, 0, 0.004)); lc.add(box(1.0, 0.06, 0.6, '#5a5a60', 0, 0.9, 0, 0.004));
      for (const [a, b] of [[-0.46, -0.26], [0.46, -0.26], [-0.46, 0.26], [0.46, 0.26]]) lc.add(cylM(0.02, 0.02, 0.9, '#5a5a60', a, 0.45, b, 0.002, 6));
      for (let k = 0; k < 3; k++) lc.add(rbox(0.25, 0.25, 0.3, 0.03, '#2a2c30', -0.3 + k * 0.3, 1.08, 0, 0.004)); }
    { const coil = outline(mesh(new THREE.TorusGeometry(0.32, 0.05, 8, 26), toonMat('#1a1a1a')), 0.004); coil.rotation.x = PI / 2; coil.position.set(2.3, 0.05, -7.3); g.add(coil); }
    HB.key = prop(new THREE.Group()); { const k = ball(0.035, '#e8c040', 0, 0, 0, 0.003, 10); k.scale.set(1, 1, 0.3); HB.key.add(k); HB.key.add(box(0.07, 0.014, 0.008, '#e8c040', 0.05, 0, 0, 0.002)); HB.key.add(box(0.012, 0.022, 0.008, '#e8c040', 0.08, -0.012, 0, 0.001)); }
    K.lamp(g, { kind: 'bulb', x: 0.4, y: 3.8, z: -8.4, color: '#ffe4b0', light: { intensity: 1.2, distance: 7 } });
  }

  // ================================================================ shots
  const shots = {};
  let NOW = 0;   // the time of the frame being posed (frame(t) sets it; the last pose of a render is the frame itself)
  const TLW = ctx.tl.words || [], ENV = ctx.tl.env || (ctx.tl.raw && ctx.tl.raw.env), nw = (s) => String(s).toLowerCase().replace(/[¡!¿?.,;:…"«»*]/g, '');
  const wAt = (text, after = 0) => TLW.find((w) => w.start >= after - 1e-6 && nw(w.text) === nw(text)) || { start: after, end: after };
  const ws = (text, after) => wAt(text, after).start, we = (text, after) => wAt(text, after).end;
  const cueT = (name) => { const q = (ctx.tl.cues || []).find((x) => x.name === 'cam' && String(x.arg).replace(/[!~^|]$/, '') === name); return q ? q.t : 0; };
  const cam = (fn, cuts = []) => Object.assign(fn, { meta: null, cutTimes: () => cuts });
  const snap = (t, t0, d = 0.07) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 + 0.08 * wob(t - t0 - d, 6, 0.08) : smooth(u); };
  const vel = (f, t, h = 0.02) => (f(t + h) - f(t - h)) / (2 * h);
  const AW = (x, y, z) => W3('aula', x, y, z);
  const dim = (m, k) => { const mt = m.material; if (!mt.userData.c0) mt.userData.c0 = mt.color.clone(); mt.color.copy(mt.userData.c0).multiplyScalar(k); };
  // a hit: 1 when idle, drops to 0 at each time in ts (fast down, slow up)
  const taps = (t, ts, dn = 0.08, up = 0.3) => { let k = 1; for (const t0 of ts) { const a = t - t0; if (a > -dn && a < 0) k = Math.min(k, -a / dn); else if (a >= 0 && a < up) k = Math.min(k, smooth(a / up)); } return k; };

  // ---- the blackboard ruler (1 m, painted marks); stick(p, P, dir) puts its grip (0.15 m from the end) at P along dir
  const RUL = prop(new THREE.Group());
  { const tx = tex(32, 512, (c, W, H) => { c.fillStyle = '#dcb47a'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(120,70,30,0.25)'; for (let i = 0; i < 12; i++) c.fillRect(0, hash(i, 2) * H, W, 2);
      c.fillStyle = '#1a1a1a'; for (let i = 0; i <= 100; i += 2) { const y = H - i / 100 * H; c.fillRect(0, y, i % 10 === 0 ? W * 0.6 : W * 0.3, 2); } c.fillStyle = '#c83a2a'; c.fillRect(W - 6, 0, 6, H); });
    RUL.add(box(0.05, 1.0, 0.014, toonMat('#ffffff', { map: tx }), 0, 0.35, 0, 0.004)); RUL.add(box(0.052, 0.04, 0.016, '#c8a050', 0, 0.83, 0, 0.002)); }
  const stick = (p, P, d, o = {}) => { p.visible = true; p.position.copy(P); p.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); if (o.spin) p.rotateY(o.spin); p.scale.setScalar(o.s ?? 1); return p; };
  // ---- the professor / you in costume on the set: the brow, the tails
  const profAt = (t, x, z, o = {}) => { guy(prof, t, o.set || 'aula', x, z, Object.assign({ pose: 'idle', expr: 'smirk', mouth: 0 }, o)); fx(prof, { arch: o.arch ?? 1, wink: o.wink || 0 }); PR.tails.rotation.set(o.flare ?? 0.06, 0, o.flareZ ?? 0); };
  const walkFlare = (t, k) => 0.08 + 0.12 * k + 0.06 * k * Math.sin(t * 9.5);
  // the class (2000): the boy (aisle seat of the right desk, middle row) and four pupils; o.at: what they look at
  const KID = [0.6, 0.7], KH = () => headW(kid);
  const kidSit = (t, o = {}) => guy(kid, t, 'aula', KID[0], KID[1], Object.assign({ y: seatY(kid, 0.465), sit: 1, yaw: PI, pose: 'idle', expr: 'neutral', mouth: 0 }, o));
  const classLife = (t, o = {}) => { const at = o.at || headW(prof);
    for (const [ch, x, z, ps] of [[ex1, 1.1, 0.7, 'think'], [ex2, -0.8, 0.7, 'idle'], [ex3, -0.8, 2.26, 'idle'], [ex4, 0.6, 2.26, 'think']]) guy(ch, t, 'aula', x, z, { y: seatY(ch, 0.465), sit: 1, yaw: PI, pose: ps, expr: o.expr || 'neutral', mouth: 0, at, react: o.flinch ? [[o.flinch + 0.05 * hash(ch.seed, 3), 'flinch', { k: 0.6 }]] : null }); };
  const crew = (t, o = {}) => {   // the crew around the set (2000), each with something to do
    if (o.t1 !== false) { guy(t1, t, 'aula', -2.5, 3.3, { yaw: PI - 0.4, pose: 'hold', expr: 'neutral', mouth: 0, at: o.at1 || AW(-0.3, 1.6, 0.4) }); holdBoth(t1, A.boom, { f: 0.3, dy: -0.25, rx: 0.6, ry: -0.25 }); }
    if (o.t2 !== false) { guy(t2, t, 'aula', o.t2x ?? 2.6, o.t2z ?? 3.4, { yaw: o.t2yaw ?? -2.4, pose: 'pocket', expr: 'neutral', mouth: 0, at: o.at2 || AW(0, 1.6, 0) }); }
    if (o.t3 !== false) { guy(t3, t, 'aula', o.t3x ?? 1.4, o.t3z ?? 5.6, { yaw: o.t3yaw ?? PI, pose: 'talk', expr: 'neutral', mouth: 'babble', at: o.at3 || AW(3.8, 1.6, 6.0) }); inHand(t3, -1, WK[0], { rot: [0, 0, 0] }); } };

  // ---------------------------------------------------------------- hook (0 - 1.83): the professor at the blackboard
  // a low angle, a slow push, a cold side light from the left (the room behind darker); he is caught mid-turn, scowling (the
  // tails whip), then the left brow climbs into a smirk and a finger goes to the lips: «chsss» (the bubble on his left)
  const PB = [-0.6, -3.15], PBH = AW(-0.6, 1.8, -3.15);
  const HOOK0 = aim(PBH, { d: 3.5, az: 0.26, el: -0.26, fov: 42, sx: 0.5, sy: 0.47 }), HOOK1 = aim(PBH, { d: 3.05, az: 0.2, el: -0.22, fov: 40, sx: 0.5, sy: 0.47 });
  // the turn starts at rest on frame 0 (a sharp first frame) and lands by 0.6 s
  const yawHook = (t) => kf(t, [[0, 1.15], [0.36, -0.12], [0.5, 0.04], [0.62, 0]]);
  // the pendant globe that swings over his shoulder, the chalk dust falling from the ledge
  const pendant = (t, P0, amp = 0.1) => { const g = A.pend; place(g, P0, 0); g.rotation.set(0.04 * Math.sin(t * 1.9 + 1), 0, amp * Math.sin(t * 2.3)); };
  const chalkDust = (t, x0, x1) => { for (let i = 0; i < 7; i++) { const ph = (t * 0.32 + hash(i, 21)) % 1; spr('dust', AW(lerp(x0, x1, hash(i, 22)) + 0.04 * Math.sin(t * 3 + i), 1.36 - ph * 1.1, -3.82), 0.09 + 0.06 * ph, { op: 0.55 * Math.sin(PI * ph), rot: i + t }); } };
  shots.hook = { set: 'aulaHook', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => headW(prof), get motionBlur() { return NOW < 0.15 ? 0.002 : 0.012; },
    cam: cam((c) => mixCam(HOOK0, HOOK1, smooth(clamp01(c.t / 1.83)))),
    act: (c) => { const t = c.t, G0 = c.mark('giro', 0.15), C0 = c.mark('chss', 1.4), yv = vel(yawHook, t), kS = clamp01(Math.abs(yv) / 7);
      c.keep(prof, RUL);
      A.dolly.position.x = 2.8;
      // the room behind darker: the cold key does the work
      A.room.intensity = 0.75; for (const T of A.tops) T.sp.intensity = T.I * 0.45; for (const g of A.globes) dim(g, 0.7);
      profAt(t, PB[0], PB[1], { yaw: yawHook(t), pose: 'idle', expr: [[0, 'angry'], [0.62, 'smirk']], at: t > 0.3 && t < 1.05 ? HOOK1.pos.clone().add(V(0, 1.1, 0)) : null, look: t < 0.3 ? [0.6, 0.1] : t >= 1.05 ? [0, 0.32] : undefined, headYaw: 0.3 * kS * Math.sign(yv), arch: 0.2 + 0.8 * sstep(0.55, 0.75, t), flare: 0.06 + 0.95 * kS, flareZ: -0.35 * kS * Math.sign(yv), lean: -0.03, headPitch: -0.04 });
      shh(prof, 1, sstep(C0 - 0.32, C0 - 0.02, t));
      const H = handOf(prof, -1), f = fwd(prof.root), r = rightOf(prof.root); stick(RUL, H, f.clone().multiplyScalar(0.15).addScaledVector(r, 0.2 + 0.8 * kS).add(V(0, -1 + 0.5 * kS, 0)));
      // «chsss» on his left (screen right), the tail towards the finger, all of it inside the frame
      if (t > C0) spr('chsss', headW(prof).add(V(0.27, 0.44, 0.3)), 0.38 * popK(t, C0, 0.22), { top: true, rot: -0.06 });
      puff(t, AW(PB[0], 0.25, PB[1] - 0.1), G0 - 0.1, { kind: 'dust', n: 8, r: 0.5, s: 0.4, op: 0.35, dur: 0.7, flat: 0.5 });
      pendant(t, AW(-1.75, 4.6, -2.35), 0.12); chalkDust(t, -1.6, -0.9);
      motes(t, AW(-0.6, 2.0, -2.6), { n: 16, sx: 2.2, sy: 1.6, sz: 1.2, op: 0.45, col: '#e8f0ff' }); },
  };

  // ---------------------------------------------------------------- hookb (1.83 - 4.89): «¡CORTEN!», the set is revealed
  // the same moment from behind the film camera: «¡CORTEN!» from the director (right), the work lights; a grip slides your
  // canvas chair in (back to the lens: «A. RICKMAN») and you drop onto it back to front, arms on the backrest; the
  // make-up artist dabs your forehead; you tap your temple twice and wink at the lens. The crane pulls back and rises:
  // the 35 mm camera on its dolly and a lamp in the foreground, the director and a technician puzzled («?») at the right
  const CHB = [-0.6, -2.86], DROP = 2.12;
  const HB0 = aim(AW(-0.6, 1.86, -3.12), { d: 3.4, az: 0.7, el: -0.05, fov: 42, sx: 0.5, sy: 0.42 }), HB1 = aim(AW(-0.45, 1.6, -2.9), { d: 5.6, az: 0.1, el: 0.22, fov: 46, sx: 0.35, sy: 0.44 });
  shots.hookb = { set: 'aula', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(prof), motionBlur: 0.012,
    cam: cam((c) => mixCam(HB0, HB1, smooth(clamp01((c.t - 1.92) / 1.8)) * 0.9 + 0.1 * clamp01((c.t - 1.92) / 2.9))),
    act: (c) => { const t = c.t, S0 = c.mark('silla', DROP), T1 = c.mark('sien', 2.7), T2 = c.mark('sien', 2.9), WK0 = c.mark('guino', 3.6);
      // the grip slides the chair in from the left (back to the lens), then steps away
      for (const T of A.tops) { T.sh.material.uniforms.opacity.value = 0.012; T.sp.intensity = T.I * 0.4; }
      const cu = sstep(1.84, DROP - 0.04, t), CP = AW(lerp(-2.1, CHB[0], cu), 0, CHB[1]);
      place(A.rick, CP, PI);
      guy(t1, t, 'aula', CP.x - 0.5 - 1.3 * sstep(2.18, 2.55, t), CP.z + 0.1, { yaw: PI / 2 - 0.7 * sstep(2.18, 2.4, t), walk: t < DROP || (t > 2.18 && t < 2.55) ? 1 : 0, pose: 'idle', expr: 'happy', mouth: 0, at: headW(prof) });
      if (t < 2.35) { blendReach(t1, -1, CP.clone().add(V(-0.3, 1.5, 0.28)), 1, { pole: [-1, -1, 0] }); blendReach(t1, 1, CP.clone().add(V(-0.3, 1.2, 0.3)), 1, { pole: [1, -1, 0] }); }
      // you: the pose of the hook, then down onto the chair back to front (sit), arms on the backrest
      const dk = sstep(DROP - 0.1, DROP + 0.06, t), seatT = AW(CHB[0], 0, CHB[1] - 0.24);
      profAt(t, lerp(PB[0], seatT.x, dk), lerp(PB[1], seatT.z, dk), { yaw: 0, y: lerp(0, seatY(prof, 0.6) + 0.02, dk) + 0.03 * wob(t - DROP - 0.06, 5, 0.12), sit: dk, pose: 'idle', expr: [[1.83, 'smirk'], [2.3, 'happy'], [3.2, 'smirk']], at: [[1.83, HB0.pos], [2.2, 'cam']], headRoll: 0.06 * sstep(3.3, 3.6, t), lean: 0.04 * dk, wink: pulse(t, WK0 - 0.08, WK0 + 0.32, 0.04) > 0.5 ? 1 : 0, flare: 0.1 });
      // the finger stays on the lips across the cut: aimed from the head towards this camera (the head turns to it), so it
      // reads as the same «chsss» from the new angle, then drops
      { const k = 1 - sstep(1.86, 2.02, t); if (k > 0) { const a = sideOf(prof, 1), Hh = headW(prof), m = HB0.pos.clone().sub(Hh).normalize().add(V(0, -0.5, 0)).normalize();
        blendReach(prof, 1, Hh.addScaledVector(m, 0.55 * prof.root.scale.x), k, { toFace: true, pole: [0.4, -1, 0.1] }); a.finger.visible = k > 0.5; a.finger.scale.setScalar(1.45); } }
      const top = (dx, dy = 0) => CP.clone().add(V(dx, 1.58 + dy, 0.33));
      if (t > 2.0) { blendReach(prof, -1, top(-0.31, 0.02), sstep(2.0, 2.2, t), { pole: [-0.6, -0.4, -0.6] }); blendReach(prof, 1, top(0.31, 0.02), sstep(2.0, 2.2, t) * (1 - sstep(2.5, 2.62, t)) + sstep(3.25, 3.45, t), { pole: [0.6, -0.4, -0.6] }); }
      tapTemple(prof, 1, t, T1, sstep(2.5, 2.62, t) * (1 - sstep(3.1, 3.3, t)));
      { const H = handOf(prof, -1); stick(RUL, H, V(-0.55, -1, 0.12)); }
      if (t > WK0) sparkle(c, headW(prof).add(V(0.45, 0.3, 0.35)), WK0, { n: 8, r: 0.4, s: 0.18, top: true });
      for (const T of [T1, T2]) if (t > T && t < T + 0.25) spr('tap', headW(prof).add(V(0.5, 0.2, 0.15)), 0.24 * (1 - (t - T) / 0.25), { top: true });
      if (t > S0 && t < S0 + 0.12) c.shake = 0.003;
      // the make-up artist: in from the left, dabs your forehead with the powder puff (little clouds), steps back
      { const MX = lerp(-2.3, -1.18, sstep(1.95, 2.35, t)) - 0.9 * sstep(3.35, 3.7, t);
        guy(mua, t, 'aula', MX, CHB[1] - 0.12, { yaw: yawTo(MX, CHB[1] - 0.12, CHB[0], CHB[1]) - 0.2, walk: t < 2.35 || (t > 3.35 && t < 3.8) ? 1 : 0, pose: 'idle', expr: 'happy', mouth: [[1.83, 0], [2.4, 'babble'], [3.0, 0]], at: headW(prof), lean: 0.08 });
        const dab = 0.5 + 0.5 * Math.cos((t - 2.4) * PI * 2 / 0.32), Hd = headW(prof).add(V(-0.28 - 0.08 * dab, 0.22, 0.32)), kd = sstep(2.3, 2.45, t) * (1 - sstep(3.2, 3.4, t));
        blendReach(mua, -1, Hd, kd, { toFace: true, pole: [-0.5, -1, -0.2] }); inHand(mua, -1, A.puff, { rot: [0.4, 0, 0.3] });
        if (kd > 0.9) for (let i = 0; i < 3; i++) { const d0 = 2.4 + i * 0.32 + 0.16; if (t > d0 && t < d0 + 0.35) puff(t, Hd.clone().add(V(0.06, 0.02, 0.02)), d0, { kind: 'dust', n: 6, r: 0.12, s: 0.16, op: 0.6, dur: 0.35, up: 0.2 }); } }
      // the crew at the right, puzzled: the director (who called «cut») shrugs, a technician scratches his head; «?»
      const DXd = lerp(1.6, 0.55, sstep(2.62, 3.02, t)); guy(dir, t, 'aula', DXd, -2.0, { walk: t > 2.62 && t < 3.02 ? 1 : 0, yaw: yawTo(0.55, -2.0, 0.9, 1.0) * sstep(2.9, 3.1, t) + yawTo(0.55, -2.0, -0.6, -3.0) * (1 - sstep(2.9, 3.1, t)), pose: [[1.83, 'point'], [2.3, 'idle'], [3.0, 'shrug']], expr: [[1.83, 'happy'], [3.0, 'neutral']], mouth: [[1.83, 0.8], [2.2, 0]], at: [[1.83, headW(prof)], [3.0, 'cam']] });
      if (t < 2.3) inHand(dir, 1, DR.folder, { rot: [PI / 2, 0, 0], off: [0, 0.1, 0] });
      // «¡CORTEN!» comes from off the frame (right), the tail towards the director
      if (t > 1.83 && t < 2.7) spr('corten', AW(-0.1, 2.22, -2.6), 0.34 * popK(t, 1.83, 0.14) * (1 - sstep(2.55, 2.7, t)), { top: true, rot: 0.06 });
      const T2x = lerp(2.1, 1.0, sstep(2.8, 3.25, t)); guy(t2, t, 'aula', T2x, -3.85, { walk: t > 2.8 && t < 3.25 ? 1 : 0, yaw: yawTo(1.0, -3.85, 0.55, -2.0), pose: [[1.83, 'pocket'], [3.25, 'scratch']], expr: 'neutral', mouth: 0, at: [[1.83, headW(prof)], [3.25, AW(0.55, 1.6, -2.0)]] });
      for (const [ch, q] of [[dir, 3.05], [t2, 3.3]]) if (t > q) spr('qy', headW(ch).add(V(0, 0.55 * ch.root.scale.x, 0)), 0.38 * popK(t, q, 0.22), { rot: 0.15 * Math.sin(t * 3 + ch.seed) });
      // the film camera on its dolly (pushed back a little) and a lamp in the foreground
      { const dx = lerp(1.55, 1.75, sstep(2.0, 4.5, t)); A.dolly.position.set(dx, 0, -2.3); A.dolly.rotation.set(0, PI + yawTo(dx, -2.3, CHB[0], CHB[1]), 0); }
      place(A.stand, AW(-1.85, 0, -2.2), 0); A.standHead.rotation.set(0.3, yawTo(-1.85, -2.2, CHB[0], CHB[1]), 0);
      classLife(t, { at: headW(prof) }); kidSit(t, { at: headW(prof) });
      chalkDust(t, -1.6, -0.9);
      motes(t, AW(-0.6, 2.4, -1.6), { n: 14, sx: 3, sy: 1.6, sz: 1.5, op: 0.35 }); },
  };

  // ---------------------------------------------------------------- you! (4.89 - 7.07): between the desks
  // you stroll down the aisle towards the lens tapping the ruler on your palm, stop by the boy and lean over him; he
  // shrinks; the camera tracks sideways in front of you
  const PSTOP = [-0.02, 0.44], PWALK = (t) => walkPath(t, [[4.75, -0.12, 2.3], [6.18, PSTOP[0], PSTOP[1]]], { face: [KID[0], KID[1] - 0.1] });
  const LEAN = (t) => sstep(6.18, 6.42, t);
  const rulerTap = (t, ts, o = {}) => { const k = taps(t, ts), L = front(prof, 0.46, -0.12, -0.7); palmUp(prof, 1, o.palmK ?? 1, { f: 0.46, r: 0.12, dy: -0.7 });
    blendReach(prof, -1, front(prof, 0.32, 0.26, -0.68 + 0.12 * (1 - k)), 1, { pole: [-1, -1, -0.2] }); const H = handOf(prof, -1); stick(RUL, H, L.clone().add(V(0, 0.2 * (1 - k) + 0.02, 0)).sub(H)); };
  shots.you = { set: 'aula', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(prof),
    cam: cam((c) => { const u = smooth(c.u); return mixCam({ pos: AW(-1.25, 1.95, -3.55), look: AW(-0.1, 1.55, 2.0), fov: 42, roll: 0.01 }, { pos: AW(1.95, 2.0, -2.95), look: AW(0.3, 1.3, 0.6), fov: 44, roll: -0.01 }, u); }),
    act: (c) => { A.dolly.position.x = 2.8; for (const T of A.tops) T.sh.material.uniforms.opacity.value = 0.012; const t = c.t, R1 = c.mark('regla', 5.5), R2 = c.mark('regla', 6.1), R3 = c.mark('regla', 6.62), E0 = c.mark('encoge', 6.4), ln = LEAN(t);
      profAt(t, null, null, { walk: PWALK(t), pose: 'idle', expr: 'smirk', at: [[4.89, 'cam'], [5.9, KH()]], lean: 0.22 * ln, headPitch: 0.06 * ln, flare: walkFlare(t, 1 - sstep(6.0, 6.25, t)) });
      if (t < 6.4) rulerTap(t, [R1, R2]);
      else { blendReach(prof, -1, AW(0.46, 0.8 + 0.25 * (1 - taps(t, [R3])), 0.32), 1, { pole: [-1, -1, -0.3] }); const H = handOf(prof, -1); stick(RUL, H, AW(0.62, 0.78, 0.2).sub(H)); }
      kidSit(t, { pose: [[4.89, 'idle'], [E0, 'cower']], expr: [[4.89, 'neutral'], [E0 - 0.05, 'shock']], at: headW(prof), lean: [[4.89, 0], [E0, -0.12]], react: [[E0 - 0.04, 'flinch', { k: 1 }], [R3, 'flinch', { k: 0.6 }]] });
      classLife(t, { flinch: R3 }); ex2.root.visible = false;
      for (const R of [R1, R2, R3]) if (t > R && t < R + 0.2) spr('tap', handOf(prof, 1).add(V(0, 0.12, 0)), 0.22 * (1 - (t - R) / 0.2), { top: true });
      if (t > R3 && t < R3 + 0.1) c.shake = 0.003;
      motes(t, AW(0, 2.0, 0.5), { n: 16, sx: 3, sy: 1.6, sz: 2.5, op: 0.4 }); },
  };

  // ---------------------------------------------------------------- take~ (7.07 - 8.87): the take
  // «TOMA 4» claps in the foreground, the camera rides with the dolly; you lower the ruler instead of shouting and keep
  // looking at the boy, softer; «EL MALO» floats over you; the boy blinks
  const SOFT = 8.0;
  // a two-shot from the board side (the same side of the line as «you»: the boy left, you right), both faces in 3/4;
  // the slate «TOMA 4» claps right in front of the lens and leaves; a short push
  const TAKE0 = aim(AW(0.15, 1.72, 0.5), { d: 3.5, az: 2.1, el: -0.02, fov: 40, sx: 0.6, sy: 0.33, roll: 0.01 }), TAKE1 = aim(AW(0.15, 1.72, 0.5), { d: 3.15, az: 2.06, el: -0.01, fov: 40, sx: 0.6, sy: 0.33, roll: 0.01 });
  shots.take = { set: 'aula', dof: 'auto', hand: 0.003, cap: 0.72, motionBlur: 0.012, focus: () => headW(prof),
    cam: cam((c) => mixCam(TAKE0, TAKE1, smooth(c.u))),
    act: (c) => { const t = c.t, CL = c.mark('claqueta', 7.12), BR = c.mark('bajaregla', SOFT), u = smooth(clamp01((t - 7.07) / 1.8)), soft = sstep(BR - 0.3, BR + 0.5, t);
      A.dolly.position.x = 2.6; void u;
      profAt(t, PSTOP[0], PSTOP[1], { yaw: yawTo(PSTOP[0], PSTOP[1], KID[0], KID[1] - 0.1) + 0.32, pose: 'idle', expr: [[7.07, 'smirk'], [BR - 0.2, 'sad']], at: KH(), lean: 0.22 * (1 - 0.6 * soft), headPitch: 0.08 - 0.04 * soft, arch: 1 - 0.75 * soft, browLift: 6 * soft, headRoll: 0.08 * soft });
      { const up = 1 - soft, Hd = front(prof, 0.12 - 0.1 * up, 0.45, 0.02 * up - 0.5 * soft); blendReach(prof, -1, Hd, 1, { pole: [-1, -0.6, -0.3] }); const H = handOf(prof, -1), b = fwd(prof.root); stick(RUL, H, b.clone().multiplyScalar(-0.55 * up + 0.2 * soft).add(V(0, lerp(0.8, -1, soft), 0))); }
      kidSit(t, { y: seatY(kid, 0.465) + 0.2, yaw: PI - 0.25, pose: [[7.07, 'cower'], [8.1, 'idle']], expr: [[7.07, 'shock'], [8.3, 'neutral']], at: [[7.07, headW(prof)], [8.3, AW(2.4, 0.9, -0.4)]], lean: [[7.07, -0.12], [8.2, 0]], blink: pulse(t, 8.45, 8.6, 0.03) + pulse(t, 8.62, 8.74, 0.03), headRoll: 0.12 * sstep(8.3, 8.6, t) });
      classLife(t, { at: headW(prof) }); for (const e of [ex1, ex2, ex3]) e.root.visible = false;
      // the clapper loader beside the lens: the slate «TOMA 4» fills the upper middle for 0.3 s, claps, and drops away
      { const C = mixCam(TAKE0, TAKE1, smooth(c.u)), f = C.look.clone().sub(C.pos).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), up = r.clone().cross(f), go = sstep(CL + 0.12, CL + 0.4, t);
        const P = C.pos.clone().addScaledVector(f, 1.05).addScaledVector(up, 0.17 - 0.75 * go).addScaledVector(r, -0.03 - 0.35 * go);
        A.clap.visible = true; A.clap.position.copy(P); A.clap.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, up, f.clone().negate())); A.clap.rotateZ(-0.06 - 0.5 * go);
        A.clapStick.rotation.z = t < CL ? 0.42 * (1 - sstep(CL - 0.12, CL, t)) : 0.0;
        const T2 = C.pos.clone().addScaledVector(f, 0.35).addScaledVector(r, -0.7).add(V(0, -1.35, 0)); guy(t2, t, 'aula', T2.x - O.aula.x, T2.z - O.aula.z, { yaw: Math.atan2(f.x, f.z) + 0.9, pose: 'hold', expr: 'neutral', mouth: t < CL ? 'babble' : 0 });
        blendReach(t2, -1, P.clone().addScaledVector(r, -0.12).addScaledVector(up, -0.1), 1 - go); }
      if (t > CL && t < CL + 0.22) spr('clac', AW(0.7, 2.05, -0.2), 0.3 * popK(t, CL, 0.12), { top: true, rot: -0.1 });
      motes(t, AW(0.2, 2.0, 0.0), { n: 18, sx: 2.5, sy: 1.6, sz: 2.5, op: 0.45 }); },
  };

  // ---------------------------------------------------------------- why (8.87 - 11.33): the video village
  // over the director's shoulder: the tube monitor with your face, big; you far away on the set; he calls «cut», pulls off
  // his headphones, stands up and opens his arms: why?
  const DCH = [3.6, 6.2], CUT = 9.82, PH = 10.1;
  // a fixed low reverse angle from behind the video village: in the foreground a client monitor with your face (big,
  // looking at us), behind it the director in his chair, in 3/4: he calls «cut», whips off his headphones, stands up and
  // opens his arms on «eso»; behind him a technician wheels a lamp across, a tube monitor flickers
  const WHYC = { pos: AW(5.35, 0.95, 3.4), look: AW(3.75, 1.45, 6.2), fov: 46, roll: -0.01 };
  shots.why = { set: 'aula', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(dir),
    cam: cam(() => WHYC),
    act: (c) => { const t = c.t, C0 = c.mark('corten', CUT), P0 = c.mark('cascos', PH), up = sstep(PH + 0.05, PH + 0.45, t), hp = t > PH + 0.12;
      monDraw(t, { soft: 0.4 + 0.6 * sstep(8.9, 9.6, t), cut: t > C0, look: t < 10.6 ? [0, 0] : [-0.7, 0.1], r: 84 });
      place(A.monB, AW(4.75, 0, 4.77), 2.73); A.village.position.x = 2.35; dim(A.monBScr, 0.86 + 0.14 * hash((t * 24) | 0, 5));
      DR.onHead.visible = !hp; for (const cp of DR.cups) cp.visible = hp;
      guy(dir, t, 'aula', DCH[0], DCH[1] - 0.12 * up, { yaw: PI - 0.12, y: lerp(seatY(dir, 0.52), 0, up), sit: 1 - up, pose: [[8.87, 'idle'], [PH + 0.35, 'shrug'], [10.8, 'open']], expr: [[8.87, 'neutral'], [9.5, 'shock'], [PH + 0.3, 'angry']], mouth: t > 9.45 && t < 9.85 ? 'babble' : t > PH + 0.1 && t < 11.1 ? 'babble' : 0, at: [[8.87, AW(3.4, 1.15, 5.3)], [10.3, WHYC.pos]], headPitch: 0.1 * (1 - up) });
      // in the background a technician wheels a lamp across
      { const x = lerp(5.6, 2.2, clamp01((t - 8.87) / 2.46)); guy(t3, t, 'aula', x + 0.55, 8.1, { yaw: -PI / 2, walk: 1, pose: 'idle', expr: 'neutral', mouth: 0 }); place(A.stand, AW(x, 0, 8.1), 0); A.standHead.rotation.set(0.3, -PI / 2 + 0.4, 0);
        blendReach(t3, -1, AW(x + 0.1, 1.15, 8.05), 1); blendReach(t3, 1, AW(x + 0.1, 1.35, 8.15), 1); }
      if (t < PH) { inHand(dir, 1, DR.folder, { rot: [PI / 2, 0, 0] }); blendReach(dir, -1, front(dir, 0.35, 0.05, -0.75 + 0.2 * taps(t, [C0], 0.07, 0.2)), sstep(9.4, 9.65, t), {}); }
      else if (t < PH + 0.35) { for (const s of [-1, 1]) blendReach(dir, s, front(dir, 0.05 + 0.2 * sstep(PH, PH + 0.3, t), (s < 0 ? 1 : -1) * 0.42, 0.05), 1, { toFace: true, pole: [s, 0, 0] }); }
      if (t > C0 && t < C0 + 0.2) c.shake = 0.003;
      crew(t, { t3: false, t2x: 2.3, t2z: 6.9, t2yaw: PI - 0.6, at2: headW(dir) }); },
  };

  // ---------------------------------------------------------------- cant^ (11.33 - 12.70): a push through the monitors
  // to you (in costume) at the director's ear: a finger on your lips, a whisper, a half smile to the lens; his jaw drops
  const YC = [4.02, 6.08], DC = [4.95, 5.8], JAW = 12.4;
  shots.cant = { set: 'aula', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => headW(prof),
    cam: cam((c) => { const u = smooth(c.u), H = AW((YC[0] + DC[0]) / 2, 1.8, (YC[1] - 0.15 + DC[1]) / 2); return aim(H, { d: 4.3, az: PI + lerp(0.45, 0.05, u), el: 0.02, fov: 44, sx: 0.5, sy: 0.42 }); }),
    act: (c) => { const t = c.t, W0 = c.mark('susurro', 11.4), J0 = c.mark('boquiabierto', JAW), turn = sstep(11.85, 12.15, t);
      monDraw(t, { soft: 1, look: -0.2 });
      DR.onHead.visible = false; for (const cp of DR.cups) cp.visible = true;
      profAt(t, YC[0], YC[1] - 0.15, { yaw: yawTo(YC[0], YC[1] - 0.15, DC[0], DC[1]) + 0.55, pose: 'idle', expr: [[11.33, 'smirk'], [12.0, 'happy']], mouth: t > W0 && t < 11.95 ? 'babble' : 0, at: [[11.33, headW(dir)], [11.95, 'cam']], lean: 0.12 * (1 - turn), headYaw: -0.25 * turn, headRoll: 0.06, wink: pulse(t, 12.25, 12.55, 0.04) > 0.5 ? 1 : 0 });
      { const H = handOf(prof, 1); stick(RUL, H, V(-0.05, -1, 0.15)); }
      guy(dir, t, 'aula', DC[0], DC[1], { yaw: PI - 0.25, pose: [[11.33, 'open'], [11.6, 'idle']], expr: [[11.33, 'neutral'], [J0 - 0.06, 'shock']], mouth: [[11.33, 0], [J0, 0.9]], at: [[11.33, headW(prof)], [12.1, headW(prof)]], lean: [[11.33, 0], [J0, -0.08]], headPitch: [[11.33, 0], [J0, -0.06]], react: [[J0, 'take', { k: 0.6 }]] });
      // a confidential hand on the director's shoulder while you whisper (off when you turn to the lens)
      { dir.root.updateMatrixWorld(true); const Sh = headW(dir).add(V(0, -0.78 * dir.root.scale.x, 0)).add(rightOf(dir.root).multiplyScalar(-0.3)); blendReach(prof, -1, Sh, sstep(11.36, 11.55, t) * (1 - sstep(11.9, 12.1, t)), { pole: [-1, -1, 0] }); }
      if (t > W0 && t < 11.95) for (let i = 0; i < 3; i++) { const ph = ((t - W0) * 1.4 + i / 3) % 1; spr('note', headW(prof).add(V(0.25 + 0.25 * ph, 0.05 + 0.1 * ph, 0.18)), 0.14 * Math.sin(PI * ph), { top: true, op: 0.9, rot: 0.3 }); }
      if (t > J0) spr('excl', headW(dir).add(V(0.05, 0.62, 0)), 0.32 * popK(t, J0, 0.2), { top: true });
      motes(t, AW(4.4, 2.1, 6.4), { n: 14, sx: 2.6, sy: 1.6, sz: 0.8, op: 0.4 });
      dim(A.monBScr, 0.8 + 0.2 * hash((t * 24) | 0, 5)); },
  };

  // ---------------------------------------------------------------- chairs! (12.70 - 14.45): behind the classroom
  // the bare hangar, waist-up you in the foreground; behind, four director chairs (COLUMBUS 2000, CUARÓN 2003, NEWELL
  // 2004, YATES 2006), each director from behind scratching his head at his monitor; you zip your lips and throw the key
  // a low lateral travelling at backrest height in the video village (where Columbus sat in «why»): you, whole, at the left
  // of the row of four director chairs (COLUMBUS 2000 in its place, then CUARÓN 2003, NEWELL 2004, YATES 2006, empty: the
  // directors to come); you zip your lips and toss the key, the camera follows it along the backs to Newell's seat
  const YB = [2.7, 6.3], ZIP = 13.0, KEY = 13.7, KEYD = 14.1, CHX = [3.6, 4.4, 5.2, 6.0];
  const chairsCam = (t) => { const C = aim(AW(YB[0], 1.85, YB[1]), { d: 3.6, az: 0, el: -0.17, fov: 50, sx: 0.33, sy: 0.36 }), dx = 0.1 * (t - 12.7) + 2.3 * sstep(13.62, 14.6, t); C.pos.x += dx; C.look.x += dx; return C; };
  shots.chairs = { set: 'aula', dof: 'auto', hand: 0.003, cap: 0.72, focus: (c) => c.t < 13.8 ? headW(prof) : AW(5.0, 0.9, 6.2), motionBlur: 0.012,
    cam: cam((c) => chairsCam(c.t)),
    act: (c) => { const t = c.t, Z0 = c.mark('zip', ZIP), K0 = c.mark('llave', KEY), K1 = c.mark('llavecae', KEYD), zu = sstep(Z0 - 0.15, Z0 + 0.18, t), th = sstep(K0 - 0.25, K0 + 0.05, t);
      HB.chairs.forEach((ch, i) => ch.position.set(CHX[i], 0, 6.2)); A.chairs[0].visible = false; A.chairs[1].visible = false;
      profAt(t, YB[0], YB[1], { yaw: 0.08, set: 'aula', pose: 'idle', expr: [[12.7, 'smirk'], [ZIP + 0.25, 'happy']], at: [[12.7, 'cam'], [K0 - 0.05, AW(5.2, 0.6, 6.2)]], headRoll: 0.05, headYaw: 0.1 * th, arch: 1 });
      const zk = sstep(12.75, 12.85, t) * (1 - sstep(13.25, 13.45, t)); if (zk > 0) zipLips(prof, 1, zu, zk);
      if (t > 13.25) { const k = sstep(13.3, 13.5, t) * (1 - sstep(14.0, 14.3, t)); blendReach(prof, 1, front(prof, lerp(0.4, 0.15, th), lerp(-0.3, -0.62, th), lerp(-0.4, 0.1, th)), k, { pole: [1, -0.4, -0.4] }); }
      { const H = handOf(prof, -1); stick(RUL, H, V(0.1, -1, 0.2)); }
      // the key: from your fingers, an arc along the row, onto Newell's seat (a small bounce on landing)
      if (t > 13.0 && t < K0) { const P = handOf(prof, 1); place(HB.key, P, 0, { rz: 0.4 }); }
      else if (t >= K0) { const P0 = AW(YB[0] + 0.55, 2.0, YB[1] + 0.1), P1 = AW(CHX[2], 0.53, 6.22), a = clamp01((t - K0) / (K1 - K0)), b = t > K1 ? 0.06 * Math.abs(Math.sin((t - K1) * 14)) * Math.exp(-(t - K1) * 6) : 0;
        place(HB.key, P0.clone().lerp(P1, a).add(V(0, 0.7 * Math.sin(PI * a) + b, 0)), t * 12 * (1 - sstep(K1, K1 + 0.3, t)), { rz: a * 6 }); if (t > K1) sparkle(c, P1.clone().add(V(0, 0.05, 0)), K1, { n: 6, r: 0.18, s: 0.1 }); }
      if (t > Z0 && t < Z0 + 0.5) spr('zip', headW(prof).add(V(0.45, -0.25, 0.3)), 0.34 * popK(t, Z0, 0.18), { top: true, rot: -0.1 });
      // in the background a technician wheels the lamp stand along the set
      { const x = lerp(2.4, 6.4, clamp01((t - 12.7) / 1.75)); guy(t3, t, 'aula', x - 0.55, 3.3, { yaw: PI / 2, walk: 1, pose: 'idle', expr: 'neutral', mouth: 0 }); place(A.stand, AW(x, 0, 3.3), 0); A.standHead.rotation.set(0.3, PI / 2 - 0.4, 0);
        blendReach(t3, -1, AW(x - 0.1, 1.15, 3.25), 1); blendReach(t3, 1, AW(x - 0.1, 1.35, 3.35), 1); }
      motes(t, AW(4.4, 1.6, 6.0), { n: 14, sx: 3, sy: 2, sz: 1.5, op: 0.3 }); },
  };

  // ---------------------------------------------------------------- refuse (14.45 - 15.77): a director against the light
  // a hand-held side two-shot at the front of the set: a featureless silhouette acts out another way to play it; you (in
  // costume), arms crossed, raise the brow
  const SL = [-3.42, 3.15], YR = [-2.3, 3.2], GST = 15.1;
  shots.refuse = { set: 'aula', dof: 'auto', hand: 0.012, cap: 0.72, focus: () => headW(prof),
    cam: cam((c) => { const u = smooth(c.u), H = AW(YR[0], 1.85, YR[1]); return mixCam(aim(H, { d: 3.9, az: -0.98, el: 0.03, fov: 46, sx: 0.62, sy: 0.4, roll: 0.02 }), aim(H, { d: 3.75, az: -0.9, el: 0.03, fov: 46, sx: 0.62, sy: 0.4, roll: 0.01 }), u); }),
    act: (c) => { const t = c.t, G1 = c.mark('gesto', GST);
      guy(sil, t, 'aula', SL[0], SL[1], { yaw: yawTo(SL[0], SL[1], YR[0], YR[1]), pose: [[14.45, 'present'], [14.75, 'flail'], [GST - 0.1, 'armsUp'], [15.4, 'open']], expr: 'neutral', mouth: 0, at: headW(prof), lean: [[14.45, 0.05], [GST, -0.02], [15.5, 0.06]], react: [[14.6, 'nod', {}], [GST, 'point', { k: 0.4 }]] });
      profAt(t, YR[0], YR[1], { yaw: yawTo(YR[0], YR[1], SL[0], SL[1]) + 0.35, pose: 'idle', expr: 'smirk', at: [[14.45, headW(sil)], [15.02, 'cam']], headRoll: -0.08, headYaw: 0.22 * sstep(15.0, 15.3, t), browLift: 6 * sstep(15.0, 15.3, t), arch: 1, lean: -0.05 });
      crossArms(prof, 1); RUL.visible = false;
      // the light is behind the silhouette's head (it eats the glow's core): a director against the light
      A.flareSt.visible = false; { const C = shots.refuse.cam(c), Hs = headW(sil), H = Hs.clone().addScaledVector(Hs.clone().sub(C.pos).normalize(), 0.45).add(V(0, 0.12, 0)); spr('glow', H, 1.6 + 0.1 * Math.sin(t * 7), { add: true, op: 0.55, col: '#eaf2ff' }); spr('glow', H, 0.75, { add: true, op: 0.8, col: '#ffffff' }); }
      crew(t, { t1: false, t3x: -0.6, t3z: 4.2, t3yaw: -2.2, at3: headW(sil) }); },
  };

  // ---------------------------------------------------------------- refuse2 (15.77 - 17.99): the palm, «no»
  // a frontal close-up from the director's place, a short push; you raise your palm like a policeman; the bubble
  const PALM = 16.62;
  const R2C = aim(AW(YR[0], 1.82, YR[1]), { d: 2.95, az: -1.3, el: 0.03, fov: 40, sx: 0.54, sy: 0.32 });
  shots.refuse2 = { set: 'aula', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => headW(prof), motionBlur: false,
    cam: cam(() => R2C),
    act: (c) => { const t = c.t, P0 = c.mark('palma', PALM); c.mark('globo', 15.77);
      // anticipation (the hand draws back), the thrust on «No», held up to «eso», then down
      const pk = sstep(16.22, 16.42, t) * (1 - sstep(17.45, 17.75, t)), fw = kf(t, [[16.22, 0.3], [16.45, 0.22], [P0, 0.6], [P0 + 0.08, 0.57]]);
      profAt(t, YR[0], YR[1], { yaw: -PI / 2 + 0.05, pose: 'idle', lean: [[15.77, 0], [P0 - 0.05, 0], [P0 + 0.12, -0.1], [17.5, -0.04]], expr: [[15.77, 'smirk'], [P0 - 0.1, 'bored'], [17.4, 'smirk']], at: 'cam', headPitch: -0.04, headRoll: [[15.77, -0.04], [P0, 0.06]], arch: 1, browLift: 4, react: [[P0, 'shake', { k: 0.5 }]] });
      crossArms(prof, 1 - pk); blendReach(prof, -1, front(prof, fw, 0.16, -0.4), pk, { toFace: true, pole: [-1, -1, -0.3] });
      if (pk > 0.6) { prof.root.updateMatrixWorld(true); spr('palm', handOf(prof, -1).addScaledVector(fwd(prof.root), 0.06).add(V(0, 0.06, 0)), 0.4 * prof.root.scale.x * (0.85 + 0.15 * popK(t, P0, 0.12)), { rot: 0.08 }); }
      if (t > P0 - 0.02 && t < P0 + 0.25) spr('tap', front(prof, fw + 0.08, 0.16, -0.15), 0.3 * (1 - (t - P0) / 0.27), { top: true, op: 0.8 });
      RUL.visible = false; A.flareSt.visible = false;
      // behind, an electrician trims the barn doors of a lamp
      { place(A.stand, AW(0.35, 0, 4.35), 0); A.standHead.rotation.set(0.2, -PI / 2 - 0.5, 0); const dk = Math.sin(t * 3.1); A.standDoors.forEach((d, i) => { d.rotation.x = (i ? 1 : -1) * 0.25 * dk; });
        guy(t3, t, 'aula', 0.95, 4.75, { yaw: -2.3, pose: 'idle', expr: 'neutral', mouth: 0, at: A.standLens.getWorldPosition(V()) }); blendReach(t3, -1, A.standLens.getWorldPosition(V()).add(V(0.1, 0.15, 0.05)), 1); }
      crew(t, { t1: false, t3: false, t2x: 1.9, t2z: 2.4, t2yaw: -2.0 }); },
  };

  // ---------------------------------------------------------------- what| (17.99 - 20.63): the set goes dark
  // a technician carrying a lamp crosses the foreground; the three big lights go out one by one; you, alone in the
  // classroom, are left in one beam from above and look at the lens
  const F1 = ws('sabes', 17.9), F2 = ws('tú', 18.3) + 0.1, F3 = ws('nadie', 19.4) - 0.3, CEN = 20.3;
  const offK = (t, t0) => 1 - sstep(t0, t0 + 0.05, t) + (t > t0 && t < t0 + 0.12 ? 0.3 * (Math.floor((t - t0) / 0.03) % 2) : 0);
  shots.what = { set: 'aulaDark', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => headW(prof),
    cam: cam((c) => { const u = smooth(c.u); const cr = smooth(sstep(18.25, 20.4, c.t)); return { pos: AW(lerp(-0.25, -0.1, u), lerp(1.15, 2.05, cr), lerp(7.6, 5.6, u)), look: AW(0.05, lerp(1.3, 1.45, cr), 0.2), fov: lerp(50, 46, u), roll: 0 }; }),
    act: (c) => { const t = c.t, PA = c.mark('pase', 18.07), L1 = c.mark('foco', F1), L2 = c.mark('foco', F2), L3 = c.mark('foco', F3), C1 = c.mark('cenital', CEN);
      const ks = [L1, L2, L3].map((L, i) => { const k = offK(t, L), T = A.tops[[2, 0, 1][i]]; T.sp.intensity = T.I * k; T.sh.material.uniforms.opacity.value = 0.07 * k; dim(T.h.userData.lens, 0.04 + 0.96 * k);
        if (k > 0.02) { const P = T.h.userData.lens.getWorldPosition(V()); spr('glow', P, 1.1, { add: true, op: 0.75 * Math.min(1, k), col: '#f2f6ff' }); } return Math.min(1, k); });
      { const k = offK(t, L3), r = (0.6 + 0.4 * ks[0]) * (0.6 + 0.4 * ks[1]); for (const g of A.globes) dim(g, (0.1 + 0.9 * k) * r); A.room.intensity = 1.4 * k * r; }
      const ck = sstep(C1, C1 + 0.06, t); A.cen.sp.intensity = 11 * ck; A.cen.sh.material.uniforms.opacity.value = 0.09 * ck; A.cen.sh.userData.pool.material.opacity = 0.7 * ck;
      profAt(t, 0.1, 0.4, { yaw: 0, pose: [[17.99, 'idle'], [19.0, 'pocket']], expr: [[17.99, 'neutral'], [C1, 'smirk']], at: [[17.99, AW(-3.6, 5.3, 0.2)], [F2, AW(3.2, 5.3, 0.2)], [F3 - 0.1, AW(0.1, 6, 0.6)], [C1 + 0.1, 'cam']], arch: 1 });
      { const H = handOf(prof, -1); stick(RUL, H, V(0.08, -1, 0.1)); }
      // the pass: a technician carrying a lamp head across the foreground
      const pu = clamp01((t - 17.95) / 0.3); if (pu > 0 && pu < 1) { guy(t3, t, 'aula', lerp(-1.9, 1.5, pu), 6.2, { y: -0.55, yaw: PI / 2, walk: 1, pose: 'hold', expr: 'neutral', mouth: 0 }); holdBoth(t3, A.lampHead, { f: 0.35, dy: -0.35 }); }
      if (t > C1) motes(t, AW(0.1, 2.9, 0.4), { n: 18, sx: 1.0, sy: 3.0, sz: 1.0, op: 0.5, v: 0.04 }); },
  };

  // ================================================================ shared: phones (handset, curly cord) and the wall builder
  const cords = [];
  const mkCord = (col) => { const m = mesh(new THREE.BufferGeometry(), toonMat(col), { cast: false }); m.frustumCulled = false; scene.add(m); m.visible = false; cords.push(m); return m; };
  // a curly cord along the world points pts (a helix around a smooth path; tight at both ends)
  const cordSet = (m, pts, o = {}) => { const path = new THREE.CatmullRomCurve3(pts), L = path.getLength(), n = Math.min(260, Math.max(40, Math.round(L / 0.012))), turns = L / (o.pitch ?? 0.035), r = o.r ?? 0.026, out = [];
    for (let i = 0; i <= n; i++) { const u = i / n, P = path.getPointAt(u), T = path.getTangentAt(u), A = Math.abs(T.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0), B1 = T.clone().cross(A).normalize(), B2 = T.clone().cross(B1).normalize(), a = u * turns * PI * 2, rr = r * Math.min(1, u * 14, (1 - u) * 14);
      out.push(P.addScaledVector(B1, Math.cos(a) * rr).addScaledVector(B2, Math.sin(a) * rr)); }
    m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(out), n * 2, o.th ?? 0.008, 5, false); m.visible = true; return path; };
  const handset = (col) => { const g = prop(new THREE.Group()); g.add(rbox(0.085, 0.44, 0.07, 0.03, col, 0, 0, 0, 0.006)); g.add(rbox(0.13, 0.12, 0.1, 0.04, col, 0, 0.19, 0.035, 0.006)); g.add(rbox(0.13, 0.12, 0.1, 0.04, col, 0, -0.19, 0.035, 0.006));
    const kp = plane(0.075, 0.13, toonMat('#ffffff', { map: tex(48, 84, (c, W, H) => { c.fillStyle = '#d0c4a4'; c.fillRect(0, 0, W, H); for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { c.fillStyle = '#fbf6ea'; c.fillRect(4 + k * 14, 6 + r * 19, 12, 14); c.fillStyle = '#5a5040'; c.fillRect(8 + k * 14, 11 + r * 19, 4, 4); } }) }), 0, 0, 0.037); g.add(kp); return g; };
  // the handset at a character's ear (side -1: the right hand/ear), the hand holding it; k blends the arm in
  const atEar = (c, side, h, o = {}) => { c.root.updateMatrixWorld(true); const hd = c.head, E = hd.localToWorld(V(side * 0.42, 0.04, 0.02)), Mo = hd.localToWorld(V(side * 0.26, -0.38, 0.3)), up = E.clone().sub(Mo).normalize(), mid = E.clone().lerp(Mo, 0.5);
    const toHead = headW(c).sub(mid).normalize(), zAx = toHead.clone().sub(up.clone().multiplyScalar(toHead.dot(up))).normalize(), xAx = up.clone().cross(zAx), s = c.root.scale.x;
    h.visible = true; h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAx, up, zAx)); h.position.copy(mid).addScaledVector(zAx, -0.05 * s); h.scale.setScalar(s * (o.s ?? 1));
    if (o.away) h.position.addScaledVector(zAx, -o.away * s);
    blendReach(c, side, mid.clone().addScaledVector(zAx, -(0.12 + (o.away || 0)) * s).add(V(0, -0.04 * s, 0)), o.k ?? 1, { toFace: true, pole: [side, -1, -0.3] }); return h; };
  // the handset's cord end (bottom of the mouthpiece) in world space
  const plugOf = (h) => h.localToWorld(V(0, -0.25, 0.0));
  // a wall with rectangular holes [x0, x1, y0, y1] (local: along x, inner face towards +z)
  const holeWall = (g, L, H, holes, mat, pos, ry = 0, T = 0.1) => { const wg = new THREE.Group(); wg.position.copy(pos); wg.rotation.y = ry; g.add(wg);
    const xs = [-L / 2, ...holes.flatMap((q) => [q[0], q[1]]), L / 2].sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) { const x0 = xs[i], x1 = xs[i + 1]; if (x1 - x0 < 1e-3) continue; const ho = holes.find((q) => q[0] <= x0 + 1e-6 && q[1] >= x1 - 1e-6);
      const part = (y0, y1) => { if (y1 - y0 > 1e-3) wg.add(box(x1 - x0, y1 - y0, T, mat, (x0 + x1) / 2, (y0 + y1) / 2, 0, 0.006)); };
      if (!ho) part(0, H); else { part(0, ho[2]); part(ho[3], H); } }
    return wg; };
  // a window frame in a holeWall group: frame, sill, glazing bars (nx × ny panes)
  const winFrame = (wg, q, col, nx = 2, ny = 1, T = 0.1) => { const [x0, x1, y0, y1] = q, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    for (const x of [x0 - 0.035, x1 + 0.035]) wg.add(box(0.07, h + 0.14, T + 0.04, col, x, cy, 0, 0.005)); wg.add(box(w + 0.14, 0.07, T + 0.04, col, cx, y1 + 0.035, 0, 0.005));
    wg.add(box(w + 0.3, 0.06, T + 0.2, col, cx, y0 - 0.03, 0.06, 0.005));
    for (let i = 1; i < nx; i++) wg.add(box(0.035, h, 0.05, col, x0 + w * i / nx, cy, 0, 0.003)); for (let j = 1; j < ny; j++) wg.add(box(w, 0.035, 0.05, col, cx, y0 + h * j / ny, 0, 0.003)); };
  const skyMat = (a, b, draw) => new THREE.MeshBasicMaterial({ map: tex(64, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); c.fillStyle = gr; c.fillRect(0, 0, W, H); if (draw) draw(c, W, H); }), fog: false, toneMapped: false });

  // ================================================================ 3. the production hut by the runway (Leavesden, 2000)
  // Local (G.office): floor x -3..3, z -2.4..2.4, ceiling 2.5; the back wall z -2.4 with two windows (W1 runway x -1.75..-0.25,
  // W3 the hangar x 1.55..2.75) and the beige wall phone between them (x 0.35); outside, the ground is 0.5 m lower.
  const OF = {}; const OW = (x, y, z) => W3('office', x, y, z);
  { const g = G.office;
    const pan = (L, H, base = '#e4dccb') => toonMat('#ffffff', { map: rtex(128, 128, (c, W, Hh) => { c.fillStyle = base; c.fillRect(0, 0, W, Hh); c.fillStyle = 'rgba(0,0,0,0.13)'; c.fillRect(0, 0, 3, Hh); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(3, 0, 2, Hh);
      for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(80,60,40,${0.02 + 0.04 * hash(i, 5)})`; c.fillRect(hash(i, 6) * W, hash(i, 7) * Hh, 2 + 3 * hash(i, 8), 2); } c.fillStyle = 'rgba(60,70,80,0.35)'; c.fillRect(0, Hh * 0.62, W, 4); }, L / 1.2, 1) });
    g.add(flat(6.2, 5.0, toonMat('#ffffff', { map: rtex(128, 128, checkDraw('#7f8c92', '#6f7c84', 4), 8, 6) }), 0, 0.005, 0));   // lino tiles
    const W1 = [-1.75, -0.25, 0.95, 2.05], W3w = [1.55, 2.75, 0.95, 2.05], W2 = [-0.9, 0.5, 0.95, 2.05];
    const back = holeWall(g, 6.2, 2.5, [W1, W3w], pan(6.2, 2.5), V(0, 0, -2.45)); winFrame(back, W1, '#d8d4c8', 2, 1); winFrame(back, W3w, '#d8d4c8', 2, 1);
    const left = holeWall(g, 5.0, 2.5, [W2], pan(5, 2.5), V(-3.05, 0, 0), PI / 2); winFrame(left, W2, '#d8d4c8', 2, 1);
    const right = holeWall(g, 5.0, 2.5, [[-0.6, 0.35, 0, 2.05]], pan(5, 2.5), V(3.05, 0, 0), -PI / 2);
    right.add(box(0.95, 2.05, 0.05, '#8a9aa4', -0.15, 1.02, -0.06, 0.006)); right.add(ball(0.04, '#c8c8c8', 0.22, 1.0, 0.0, 0.003));
    // the suspended ceiling with two fluorescent fittings
    const ceil = box(6.2, 0.06, 5.0, toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#ece8de'; c.fillRect(0, 0, W, H); c.fillStyle = '#b8b4aa'; c.fillRect(0, 0, W, 2); c.fillRect(0, 0, 2, H); for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 2, 2); } }, 10, 8) }), 0, 2.53, 0, 0.004);
    g.add(ceil); for (const x of [-1.2, 1.3]) { g.add(box(0.36, 0.05, 1.3, '#d8d8d0', x, 2.48, -0.6, 0.004)); g.add(box(0.28, 0.02, 1.2, K.emissive('#f4fbff', 0.95), x, 2.455, -0.6, 0)); }
    g.add(box(6.2, 0.1, 0.1, '#9aa4a8', 0, 0.05, -2.36, 0.003));
    // --- the desk under the runway window: the tube computer, the fax, papers, the tea mug
    g.add(box(1.7, 0.05, 0.72, '#b8a888', -1.0, 0.74, -1.98, 0.006)); for (const x of [-1.8, -0.2]) g.add(box(0.05, 0.72, 0.66, '#6a6a6a', x, 0.36, -1.98, 0.004));
    g.add(box(0.44, 0.6, 0.66, '#8a8e90', -0.45, 0.4, -1.98, 0.006)); for (const y of [0.25, 0.5]) g.add(box(0.36, 0.02, 0.02, '#4a4e50', -0.45, y, -1.64, 0.002));
    OF.scr = dyn(256, 200);
    OF.scr.draw('x', (c, W, H) => { c.fillStyle = '#10305a'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8d8e8'; c.fillRect(0, 0, W, 18); c.fillStyle = '#1a1a1a'; c.font = 'bold 13px sans-serif'; c.fillText('PLAN DE RODAJE', 8, 13);
      c.fillStyle = '#ffffff'; c.fillRect(8, 26, W - 16, H - 34); c.strokeStyle = '#9ab0c8'; for (let y = 26; y < H - 8; y += 14) { c.beginPath(); c.moveTo(8, y); c.lineTo(W - 8, y); c.stroke(); } for (const x of [60, 120, 180]) { c.beginPath(); c.moveTo(x, 26); c.lineTo(x, H - 8); c.stroke(); }
      for (let i = 0; i < 9; i++) { c.fillStyle = ['#e8b84a', '#7ab8e8', '#e87a7a'][i % 3]; c.fillRect(64 + (i * 37 % 160), 30 + i * 14, 30 + (i * 13 % 40), 8); } });
    const pc = crt(0.5, OF.scr.tex, { col: '#d8d0bc' }); pc.position.set(-1.3, 1.02, -2.05); g.add(pc); g.add(box(0.5, 0.12, 0.45, '#d8d0bc', -1.3, 0.83, -2.0, 0.005));
    g.add(box(0.5, 0.035, 0.18, '#d0c8b4', -1.25, 0.78, -1.72, 0.004));
    const fax = new THREE.Group(); fax.position.set(-0.55, 0.77, -2.0); g.add(fax); fax.add(rbox(0.46, 0.16, 0.36, 0.04, '#d8d4c8', 0, 0.08, 0, 0.006)); fax.add(box(0.3, 0.02, 0.2, '#2a2a2a', 0, 0.165, -0.04, 0.002));
    { const p = plane(0.24, 0.3, toonMat('#fbfaf4', { side: THREE.DoubleSide }), 0, 0.2, 0.2); p.rotation.x = -1.1; fax.add(p); }
    for (let i = 0; i < 5; i++) { const p = flat(0.3, 0.4, '#f4f2ea', -1.75 + i * 0.09, 0.77 + i * 0.004, -1.85 + 0.03 * hash(i, 4)); p.rotation.y = 0.2 * (hash(i, 5) - 0.5); g.add(p); }
    OF.mug = new THREE.Group(); OF.mug.position.set(-0.05, 0.77, -1.78); g.add(OF.mug); OF.mug.add(cylM(0.06, 0.055, 0.13, '#f4f0e8', 0, 0.065, 0, 0.004, 16)); OF.mug.add(flat(0.1, 0.1, '#7a4a22', 0, 0.12, 0));
    { const hd = outline(mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 12, PI), toonMat('#f4f0e8')), 0.003); hd.position.set(0.06, 0.07, 0); hd.rotation.z = -PI / 2; OF.mug.add(hd); }
    // the office chair
    { const ch = new THREE.Group(); ch.position.set(-0.95, 0, -1.25); ch.rotation.y = 0.5; g.add(ch); ch.add(rbox(0.5, 0.08, 0.48, 0.03, '#2a3a5a', 0, 0.48, 0, 0.005)); ch.add(rbox(0.46, 0.5, 0.07, 0.03, '#2a3a5a', 0, 0.8, 0.24, 0.005)); ch.add(cylM(0.03, 0.03, 0.4, '#3a3a3a', 0, 0.26, 0, 0.003, 8));
      for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; ch.add(tube(V(0, 0.06, 0), V(Math.cos(a) * 0.28, 0.04, Math.sin(a) * 0.28), 0.018, '#3a3a3a', 0.002, 5)); } }
    // --- the beige wall phone (keypad below, the handset hangs on the front), the cord comes out at the bottom
    OF.ph = new THREE.Group(); OF.ph.position.set(0.35, 0, -2.4); g.add(OF.ph);
    OF.ph.add(rbox(0.34, 0.72, 0.1, 0.04, '#e0d4b4', 0, 1.45, 0.1, 0.006)); OF.ph.add(box(0.06, 0.05, 0.05, '#c8bc9c', 0, 1.79, 0.17, 0.003));
    OF.keys = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const b = rbox(0.06, 0.04, 0.03, 0.01, '#f4eee0', (k - 1) * 0.08, 1.31 - r * 0.055, 0.16, 0.002); OF.ph.add(b); OF.keys.push(b); }
    OF.hs = handset('#e0d4b4'); OF.cord = mkCord('#d8ccac');
    OF.hook = () => OW(0.35, 1.6, -2.21); OF.base = () => OW(0.35, 1.1, -2.27); OF.key = (i) => OW(0.35 + ((i % 3) - 1) * 0.08, 1.31 - Math.floor(i / 3) * 0.055, -2.23);
    // --- the corkboard with call sheets, the workshop calendar, the filing cabinet, a parka on a hook
    textPlane(g, (c, W, H) => { c.fillStyle = '#b8864e'; c.fillRect(0, 0, W, H); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(80,50,20,${0.2 * hash(i, 1)})`; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 2, 2); }
      c.strokeStyle = '#6a4a2a'; c.lineWidth = 10; c.strokeRect(0, 0, W, H);
      const sheets = [[20, 24, 110, 150, '#ffffff', 'HOJA DE RODAJE'], [140, 30, 100, 130, '#fff6c8', 'DÍA 12'], [30, 190, 100, 110, '#e8f0ff', 'CÁM. A'], [150, 175, 96, 120, '#ffffff', 'TURNOS']];
      for (const [x, y, w, h, col, s] of sheets) { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate((hash(x, 4) - 0.5) * 0.12); c.fillStyle = col; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = '#1a1a1a'; c.font = `bold ${Math.round(w / 9)}px sans-serif`; c.textAlign = 'center'; c.fillText(s, 0, -h / 2 + 18);
        c.fillStyle = 'rgba(30,30,30,0.5)'; for (let k = 0; k < 7; k++) c.fillRect(-w / 2 + 10, -h / 2 + 30 + k * 12, w * (0.5 + 0.3 * hash(k, x)), 4); c.fillStyle = '#d8262a'; c.beginPath(); c.arc(0, -h / 2 + 4, 6, 0, 7); c.fill(); c.restore(); } }, 0.66, 0.8, 0.96, 1.55, -2.34, 0, 256);
    textPlane(g, (c, W, H) => { c.fillStyle = '#f8f6f0'; c.fillRect(0, 0, W, H); const gr = c.createLinearGradient(0, 0, 0, H * 0.48); gr.addColorStop(0, '#7ab0e0'); gr.addColorStop(1, '#d8ecf8'); c.fillStyle = gr; c.fillRect(10, 10, W - 20, H * 0.46);
      c.fillStyle = '#c8302a'; c.beginPath(); c.ellipse(W * 0.5, H * 0.28, W * 0.3, H * 0.05, -0.1, 0, 7); c.fill(); c.fillRect(W * 0.45, H * 0.16, W * 0.08, H * 0.24); c.fillStyle = '#2a2a2a'; c.fillRect(W * 0.2, H * 0.26, W * 0.6, 4);
      c.fillStyle = '#1a1a1a'; c.font = `bold ${W / 8}px sans-serif`; c.textAlign = 'center'; c.fillText('NOVIEMBRE 2000', W / 2, H * 0.56);
      for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { c.strokeStyle = '#9a9a9a'; c.strokeRect(14 + k * (W - 28) / 7, H * 0.6 + r * H * 0.075, (W - 28) / 7, H * 0.075); if (r === 2 && k === 3) { c.strokeStyle = '#d8262a'; c.lineWidth = 3; c.beginPath(); c.arc(14 + (k + 0.5) * (W - 28) / 7, H * 0.6 + (r + 0.5) * H * 0.075, 10, 0, 7); c.stroke(); c.lineWidth = 1; } } }, 0.46, 0.66, 2.98, 1.5, -1.2, -PI / 2, 256);
    g.add(box(0.5, 1.3, 0.6, '#7a8a94', 2.65, 0.65, -1.95, 0.006)); for (const y of [0.3, 0.72, 1.12]) g.add(box(0.2, 0.03, 0.02, '#c8c8c8', 2.65, y, -1.64, 0.002));
    g.add(box(0.12, 0.05, 0.05, '#4a4a4a', 2.98, 1.75, 1.1, 0.002)); { const pk = rbox(0.42, 0.85, 0.22, 0.08, '#2a4a6a', 2.86, 1.3, 1.1, 0.006); pk.rotation.z = 0.04; g.add(pk); }
    // --- outside (0.5 m below the floor): grass, the old runway with its dashes, the hangars, the trailers, the windsock, the sky
    const OY = -0.5;
    g.add(flat(260, 260, toonMat('#ffffff', { map: rtex(64, 64, concreteDraw('#7d8a5a', 7), 40, 40) }), 0, OY, -40));
    g.add(box(6.4, 0.5, 5.2, '#6a6a68', 0, -0.25, 0, 0.004));
    g.add(box(7.0, 0.3, 0.8, '#8c8a84', 1.2, OY + 0.15, -3.6, 0.004));   // the concrete path along the back of the hut
    g.add(flat(300, 14, toonMat('#ffffff', { map: rtex(128, 64, concreteDraw('#5d6062', 9), 30, 2) }), 0, OY + 0.01, -20)); for (let x = -60; x <= 60; x += 7) g.add(flat(3.4, 0.35, '#e8e6dc', x, OY + 0.02, -20)); g.add(flat(12, 300, toonMat('#ffffff', { map: rtex(64, 128, concreteDraw('#5d6062', 9), 2, 30) }), -26, OY + 0.012, 0)); for (let z = -60; z <= 60; z += 7) g.add(flat(0.35, 3.4, '#e8e6dc', -26, OY + 0.022, z));
    const corr = toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#6f7a70'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 8) { c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(x, 0, 3, H); c.fillStyle = 'rgba(0,0,0,0.14)'; c.fillRect(x + 4, 0, 3, H); } }, 30, 3) });
    for (const [x, z, w] of [[16, -40, 44], [-34, -46, 36]]) { const hg = new THREE.Group(); hg.position.set(x, OY, z); g.add(hg); hg.add(box(w, 9, 22, corr, 0, 4.5, 0, 0.02));
      const roof = mesh(new THREE.CylinderGeometry(11, 11, w, 24, 1, false, 0, PI), toonMat('#5f6a62')); roof.rotation.z = PI / 2; roof.rotation.y = 0; roof.position.y = 9; roof.scale.set(1, 1, 0.45); roof.rotation.x = 0; hg.add(roof);
      hg.add(box(w * 0.7, 8, 0.2, '#3e4642', 0, 4, 11.1, 0.02)); for (let i = 0; i < 6; i++) hg.add(box(0.15, 8, 0.25, '#2a302e', -w * 0.35 + i * w * 0.14, 4, 11.2, 0.004)); hg.add(box(3, 3, 0.1, '#e8e4d8', w * 0.42, 6.5, 11.12, 0.004)); }
    for (const [x, z] of [[-11, -1.5], [-11.5, 3.5]]) { const tr = new THREE.Group(); tr.position.set(x, OY, z); tr.rotation.y = PI / 2 + 0.1 * hash(x, 2); g.add(tr); tr.add(rbox(7, 2.6, 2.4, 0.2, '#f0eee6', 0, 1.9, 0, 0.01)); tr.add(box(5, 0.5, 0.05, '#2a3a4a', 0, 2.3, 1.22, 0.003)); for (const s of [-1, 1]) tr.add(ball(0.4, '#1a1a1a', s * 2.2, 0.4, 1.0, 0.004)); }
    { const ws = new THREE.Group(); ws.position.set(-7, OY, -12); g.add(ws); ws.add(cylM(0.06, 0.06, 5, '#d8d8d8', 0, 2.5, 0, 0.003, 8)); const sock = mesh(new THREE.ConeGeometry(0.4, 2.2, 12, 1, true), toonMat('#f07a22', { side: THREE.DoubleSide })); sock.rotation.z = PI / 2 + 0.25; sock.position.set(1.1, 4.7, 0); ws.add(sock); OF.sock = sock; }
    for (let i = 0; i < 18; i++) { const tr = ball(2.5 + 2 * hash(i, 1), '#4a5a3a', -90 + i * 11, OY + 2, -70 - 8 * hash(i, 2), 0.02, 10); tr.scale.y = 0.7; g.add(tr); }
    { const sk = plane(420, 120, skyMat('#9fb2c4', '#e4e8e4', (c, W, H) => { for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(hash(i, 1) * W, H * (0.15 + 0.4 * hash(i, 2)), 20 + 20 * hash(i, 3), 5 + 4 * hash(i, 4), 0, 0, 7); c.fill(); } }), 0, 40, -100); g.add(sk);
      for (const [rx, x, z] of [[PI / 2, -120, 0], [-PI / 2, 120, 0]]) { const s2 = plane(260, 120, sk.material, x, 40, z); s2.rotation.y = rx; g.add(s2); } }
    K.noCast(ceil);
  }

  // ================================================================ 4. the author's study (Edinburgh, 2000)
  // Local (G.study): floor x -3..3, z -2.4..2.4, ceiling 2.8; the back wall z -2.4 with a tall sash window (x -0.6) over
  // the slate roofs and chimneys; the desk in front of it (the author sits with her back to the window, facing +z);
  // the coloured index cards pinned right of the window; the seven-slot shelf on the left wall (x -2.95, z -1.3..1.2).
  const ST = {}; const SW = (x, y, z) => W3('study', x, y, z);
  { const g = G.study;
    const paper = toonMat('#ffffff', { map: rtex(128, 128, (c, W, H) => { c.fillStyle = '#6f8a74'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 32) for (let x = (y / 32) % 2 * 16; x < W; x += 32) { c.fillStyle = 'rgba(240,230,190,0.22)'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, y + 7, 2, 5, 0, 0, 7); c.fill(); } }, 5, 2.5) });
    const paperL = toonMat('#ffffff', { map: rtex(128, 128, (c, W, H) => { c.fillStyle = '#6f8a74'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 32) for (let x = (y / 32) % 2 * 16; x < W; x += 32) { c.fillStyle = 'rgba(240,230,190,0.22)'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } }, 4, 2.5) });
    g.add(flat(6.2, 5.0, toonMat('#ffffff', { map: rtex(256, 256, woodDraw('#7a4e2c', 'rgba(40,20,8,0.5)', 10), 3, 3) }), 0, 0.005, 0));
    { const rug = flat(2.6, 1.8, toonMat('#ffffff', { map: tex(128, 96, (c, W, H) => { c.fillStyle = '#8a2a2a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8c070'; c.lineWidth = 4; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = '#2a3a5a'; c.fillRect(24, 24, W - 48, H - 48); c.fillStyle = '#e8c070'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(W / 2, H / 2, 6 + i * 5, 0, 7); c.stroke(); } }) }), -0.4, 0.012, 0.4); g.add(rug); }
    const WN = [-1.4, 0.2, 0.85, 2.45];
    const back = holeWall(g, 6.2, 2.8, [WN], paper, V(0, 0, -2.45)); winFrame(back, WN, '#f2ece0', 2, 3);
    holeWall(g, 5.0, 2.8, [], paperL, V(-3.05, 0, 0), PI / 2); holeWall(g, 5.0, 2.8, [], paperL, V(3.05, 0, 0), -PI / 2);
    for (const [L, pos, ry] of [[6.2, V(0, 0, -2.38), 0], [5.0, V(-2.98, 0, 0), PI / 2], [5.0, V(2.98, 0, 0), -PI / 2]]) { const wg = new THREE.Group(); wg.position.copy(pos); wg.rotation.y = ry; g.add(wg); wg.add(box(L, 0.16, 0.04, '#f2ece0', 0, 0.08, 0, 0.004)); wg.add(box(L, 0.1, 0.06, '#f2ece0', 0, 2.72, 0, 0.004)); wg.add(box(L, 0.04, 0.04, '#e8e0d0', 0, 0.95, 0, 0.003)); }
    { const ceil = box(6.2, 0.06, 5.0, '#f0ebe0', 0, 2.83, 0, 0.004); g.add(ceil); K.noCast(ceil); }
    // a curtain each side of the window
    for (const s of [-1]) { const geo = new THREE.PlaneGeometry(0.5, 2.0, 10, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 20) * 0.04); geo.computeVertexNormals();
      const m = outline(mesh(geo, toonMat('#b8862e', { side: THREE.DoubleSide })), 0.005); m.position.set(-0.6 + s * 0.98, 1.62, -2.3); g.add(m); }
    // --- the desk (the author sits behind it with her back to the window): notebooks, the teapot, the corded phone, a lamp
    g.add(box(1.9, 0.06, 0.78, toonMat('#ffffff', { map: rtex(128, 64, woodDraw('#5a341c', 'rgba(20,8,2,0.5)', 6), 1, 1) }), -0.6, 0.75, -1.05, 0.008));
    for (const x of [-1.45, 0.25]) g.add(box(0.12, 0.72, 0.7, '#4a2a16', x, 0.36, -1.05, 0.006)); g.add(box(1.6, 0.55, 0.04, '#4a2a16', -0.6, 0.45, -0.68, 0.006));
    const books = (x, z, n, seed, ry = 0) => { let y = 0.78; for (let i = 0; i < n; i++) { const h = 0.025 + 0.02 * hash(i, seed), b = box(0.32 + 0.06 * hash(i, seed + 1), h, 0.24 + 0.04 * hash(i, seed + 2), ['#c8302a', '#2a5a8a', '#e8b84a', '#3a7a5a', '#8a4a7a', '#e8dcc0', '#1e3a5a'][(i + seed) % 7], x + 0.03 * (hash(i, seed + 3) - 0.5), y + h / 2, z, 0.003); b.rotation.y = ry + 0.25 * (hash(i, seed + 4) - 0.5); g.add(b); y += h; } };
    books(-0.98, -1.3, 6, 3); books(0.34, -0.86, 4, 9, 0.3); books(0.3, -1.35, 3, 5);
    { const nb = flat(0.42, 0.3, toonMat('#ffffff', { map: tex(128, 96, (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#9ab0d8'; for (let y = 12; y < H; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.strokeStyle = '#2a3a6a'; c.lineWidth = 1.5; for (let r = 0; r < 7; r++) { c.beginPath(); let x = 8; c.moveTo(x, 10 + r * 9); while (x < W - 10 - 30 * hash(r, 2)) { x += 4; c.lineTo(x, 10 + r * 9 - 3 * Math.abs(Math.sin(x * 0.7 + r))); } c.stroke(); } }) }), -0.62, 0.785, -0.92); nb.rotation.y = 0.1; g.add(nb); ST.nb = nb; }
    ST.pen = prop(new THREE.Group()); ST.pen.add(cylM(0.014, 0.01, 0.2, '#1a1a1a', 0, 0.1, 0, 0.002, 8)); ST.pen.add(cylM(0.01, 0.001, 0.03, '#c8a050', 0, -0.012, 0, 0.001, 8));
    // the teapot (with its cosy) and a cup
    { const tp = new THREE.Group(); tp.position.set(-1.22, 0.78, -0.88); g.add(tp); const body = ball(0.13, toonMat('#ffffff', { map: tex(64, 64, stripeDraw('#c8402a', '#e8d8b0', 8, false)) }), 0, 0.12, 0, 0.005, 16); body.scale.y = 0.85; tp.add(body); tp.add(ball(0.03, '#e8d8b0', 0, 0.25, 0, 0.003));
      const sp = tube(V(0.1, 0.1, 0), V(0.2, 0.2, 0), 0.022, '#f0ece0', 0.003, 6); tp.add(sp); ST.spout = () => SW(-1.02, 0.98, -0.88); tp.add(cylM(0.05, 0.04, 0.07, '#f0ece0', 0.24, 0.035, 0.12, 0.003, 12)); }
    // the corded desk phone (cream) at her right (x -1.2), its cord to the wall behind the desk
    ST.ph = new THREE.Group(); ST.ph.position.set(0.02, 0.78, -1.2); ST.ph.rotation.y = -0.3; g.add(ST.ph); ST.ph.add(rbox(0.32, 0.1, 0.36, 0.04, '#e8dcc4', 0, 0.05, 0, 0.005)); ST.ph.add(box(0.22, 0.02, 0.14, '#d0c4ac', 0, 0.105, 0.08, 0.002));
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) ST.ph.add(box(0.04, 0.015, 0.03, '#f8f4ea', (k - 1) * 0.055, 0.12, 0.04 + r * 0.04, 0.001));
    ST.hs = handset('#e8dcc4'); ST.cord = mkCord('#e0d4bc');
    ST.cradle = () => { ST.ph.updateMatrixWorld(true); return ST.ph.localToWorld(V(0, 0.16, -0.06)); }; ST.base = () => { ST.ph.updateMatrixWorld(true); return ST.ph.localToWorld(V(0.17, 0.05, 0)); };
    ST.wire = [V(0.12, 0.8, -1.34), V(0.2, 0.79, -1.42), V(0.24, 0.6, -1.43), V(0.3, 0.2, -2.3), V(0.32, 0.2, -2.37)]; for (let i = 0; i < 4; i++) g.add(tube(ST.wire[i], ST.wire[i + 1], 0.008, '#e0d4bc', 0.002, 4)); g.add(box(0.08, 0.1, 0.03, '#f0ece0', 0.32, 0.2, -2.38, 0.002));
    ST.lamp = K.lamp(g, { kind: 'desk', x: -1.45, y: 0.78, z: -1.35, color: '#ffd9a0', shade: '#2f5a4a', power: 3, light: { intensity: 1.4, distance: 4 } });
    // the author's swivel chair (behind the desk)
    { const ch = new THREE.Group(); ch.position.set(-0.6, 0, -1.78); g.add(ch); ST.chair = ch; ch.add(rbox(0.5, 0.07, 0.48, 0.03, '#5a2a1a', 0, 0.48, 0, 0.005)); ch.add(rbox(0.5, 0.5, 0.07, 0.03, '#5a2a1a', 0, 0.8, -0.27, 0.005)); ch.add(cylM(0.03, 0.03, 0.42, '#3a3a3a', 0, 0.25, 0, 0.003, 8));
      for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; ch.add(tube(V(0, 0.05, 0), V(Math.cos(a) * 0.28, 0.03, Math.sin(a) * 0.28), 0.018, '#3a3a3a', 0.002, 5)); } }
    // --- the coloured index cards pinned on the wall right of the window (scribbles, no words)
    textPlane(g, (c, W, H) => { c.clearRect(0, 0, W, H); const cols = ['#f8e27a', '#9ad0f0', '#f4a6b8', '#b8e4a0', '#ffffff', '#f8c27a'];
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const i = r * 4 + k, x = 14 + k * (W - 28) / 4 + 8 * hash(i, 1), y = 14 + r * (H - 28) / 4 + 8 * hash(i, 2), w = (W - 28) / 4 - 14, h = (H - 28) / 4 - 16;
        c.save(); c.translate(x + w / 2, y + h / 2); c.rotate((hash(i, 3) - 0.5) * 0.2); c.fillStyle = cols[i % cols.length]; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = 'rgba(40,40,90,0.7)'; c.lineWidth = 2;
        for (let l = 0; l < 3; l++) { c.beginPath(); let xx = -w / 2 + 6; c.moveTo(xx, -h / 2 + 14 + l * 10); while (xx < w / 2 - 8 - 12 * hash(l, i)) { xx += 3; c.lineTo(xx, -h / 2 + 14 + l * 10 - 2 * Math.abs(Math.sin(xx + l))); } c.stroke(); }
        c.fillStyle = '#d8262a'; c.beginPath(); c.arc(0, -h / 2 + 5, 4, 0, 7); c.fill(); c.restore(); }
      c.strokeStyle = '#d8262a'; c.lineWidth = 2; c.beginPath(); c.moveTo(W * 0.2, H * 0.2); c.bezierCurveTo(W * 0.5, H * 0.1, W * 0.6, H * 0.6, W * 0.8, H * 0.7); c.stroke(); }, 1.3, 1.1, -2.3, 1.7, -2.37, 0, 384);
    // --- the seven-slot shelf right of the window: four coloured spines (no titles), three empty slots with a light silhouette
    ST.slot = (i) => SW(2.85 - i * 0.34, 1.42, -2.2);
    { const sg = new THREE.Group(); g.add(sg); const wood = '#6a3e20';
      for (const y of [1.16, 1.7]) sg.add(box(2.44, 0.05, 0.34, wood, 1.83, y, -2.22, 0.005)); sg.add(box(2.44, 0.56, 0.03, '#4a2a14', 1.83, 1.43, -2.37, 0.003));
      for (let k = 0; k <= 7; k++) sg.add(box(0.04, 0.54, 0.34, wood, 3.02 - k * 0.34, 1.43, -2.22, 0.004));
      for (const [i, col, th] of [[0, '#c8302a', 0.09], [1, '#2a6a4a', 0.11], [2, '#2a4a8a', 0.14], [3, '#8a2a6a', 0.22]]) { const P = ST.slot(i).sub(O.study); sg.add(rbox(th, 0.42, 0.26, 0.01, col, P.x, 1.4, P.z, 0.005));
        for (const y of [1.52, 1.28]) sg.add(box(th * 0.8, 0.03, 0.005, '#e8c060', P.x, y, P.z + 0.132, 0)); }
      ST.ghost = []; for (let i = 4; i < 7; i++) { const P = ST.slot(i).sub(O.study), gm = textPlane(sg, (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = '#fff4c8'; c.lineWidth = 6; c.setLineDash([14, 8]); c.strokeRect(W * 0.3, H * 0.08, W * 0.4, H * 0.84); c.fillStyle = 'rgba(255,240,190,0.2)'; c.fillRect(W * 0.3, H * 0.08, W * 0.4, H * 0.84); }, 0.3, 0.46, P.x, 1.42, P.z + 0.1, 0, 128, true);
        gm.material.transparent = true; gm.material.depthWrite = false; ST.ghost.push(gm); }
      sg.add(box(2.44, 0.8, 0.38, '#5a3418', 1.83, 0.4, -2.2, 0.006)); for (let i = 0; i < 3; i++) sg.add(box(0.72, 0.6, 0.02, '#4a2a14', 1.04 + i * 0.78, 0.42, -2.0, 0.003));
      for (let i = 0; i < 3; i++) { const b = box(0.28, 0.06, 0.2, ['#e8dcc0', '#c8a070', '#8a5a3a'][i], 2.4, 0.83 + i * 0.06, -2.2, 0.003); b.rotation.y = 0.2 * i; sg.add(b); } }
    // the radiator under the window
    for (let i = 0; i < 9; i++) g.add(box(0.08, 0.6, 0.1, '#e8e4dc', -1.2 + i * 0.1, 0.45, -2.32, 0.002));
    // --- outside: Edinburgh slate roofs and chimney pots in the drizzle (the study is on a top floor: the roofs sit at eye level)
    const slate = '#3e4652';
    for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) { const x = -14 + i * 4.6 + row * 1.7 + 1.2 * hash(i, row), z = -6 - row * 6 - 1.5 * hash(i, row + 3), top = -0.6 + row * 0.9 + 1.0 * hash(i, row + 5), w = 3.6 + 1.2 * hash(i, row + 7);
      const hb = new THREE.Group(); hb.position.set(x, 0, z); g.add(hb); hb.add(box(w, top + 12, 4, row % 2 ? '#7a6a58' : '#8a7660', 0, (top - 12) / 2, 0, 0.01));
      const rf = mesh(new THREE.CylinderGeometry(2.2, 2.2, w, 3, 1), toonMat(slate)); rf.rotation.z = PI / 2; rf.rotation.x = PI / 2; rf.position.y = top + 0.5; rf.scale.set(1, 1, 0.55); hb.add(outline(rf, 0.01));
      if (hash(i, row + 9) < 0.75) { const cx = (hash(i, row + 11) - 0.5) * w * 0.7; hb.add(box(0.9, 1.4, 0.6, '#8a6a54', cx, top + 1.3, 0, 0.006)); for (let k = 0; k < 3; k++) hb.add(cylM(0.09, 0.11, 0.35, '#c8643a', cx - 0.28 + k * 0.28, top + 2.15, 0, 0.003, 8)); }
      for (let k = 0; k < 3; k++) hb.add(box(0.5, 0.7, 0.04, '#2a3040', -w / 2 + 0.7 + k * (w - 1.4) / 2, top - 1.2, 2.02, 0.002)); }
    { const sk = plane(300, 90, skyMat('#8a98a8', '#d8dcd8', (c, W, H) => { c.fillStyle = 'rgba(90,100,110,0.5)'; c.beginPath(); c.moveTo(0, H * 0.78); c.quadraticCurveTo(W * 0.3, H * 0.62, W * 0.45, H * 0.7); c.quadraticCurveTo(W * 0.6, H * 0.6, W * 0.7, H * 0.72); c.lineTo(W, H * 0.8); c.lineTo(W, H); c.lineTo(0, H); c.fill(); }), 0, 10, -70); g.add(sk); }
  }

  // ================================================================ block 2: the phone call (office ↔ study)
  const tmpQ = new THREE.Quaternion(), tmpP = V();
  // the handsets at rest: on the wall hook (office) / lying on the desk phone (study)
  const hookQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, PI, 0));
  const offRest = (h = OF.hs) => { h.visible = true; h.position.copy(OF.hook()); h.quaternion.copy(hookQ); h.scale.setScalar(1); };
  const stRestQ = () => { ST.ph.updateMatrixWorld(true); const xA = V(1, 0, 0).applyQuaternion(ST.ph.getWorldQuaternion(new THREE.Quaternion())), zA = V(0, -1, 0), yA = xA.clone(), x2 = yA.clone().cross(zA); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x2, yA, zA)); };
  const stRest = (h = ST.hs) => { h.visible = true; h.position.copy(ST.cradle()); h.quaternion.copy(stRestQ()); h.scale.setScalar(1); };
  // blend a handset between its rest pose and a character's ear (k 0 rest → 1 ear); the hand follows while k > 0
  const liftTo = (c, side, h, rest, k, o = {}) => { rest(h); const P0 = h.position.clone(), Q0 = h.quaternion.clone(), s0 = h.scale.x; if (k <= 0) return;
    atEar(c, side, h, { k: 0, ...o }); const P1 = h.position.clone(), Q1 = h.quaternion.clone(), s1 = h.scale.x, e = smooth(clamp01(k));
    h.position.lerpVectors(P0, P1, e).add(V(0, 0.12 * Math.sin(PI * e), 0)); h.quaternion.slerpQuaternions(Q0, Q1, e); h.scale.setScalar(lerp(s0, s1, e));
    const z = V(0, 0, -1).applyQuaternion(h.quaternion); blendReach(c, side, h.position.clone().addScaledVector(z, 0.08 * c.root.scale.x).add(V(0, -0.03, 0)), o.hand ?? 1, { toFace: e > 0.6, pole: [side, -1, -0.3] }); };
  // the office cord: base → (optional finger) → handset
  const offCord = (F) => { const B = OF.base(), Pl = plugOf(OF.hs); const pts = F ? [B, B.clone().lerp(F, 0.5).add(V(0, -0.16, 0.02)), F, F.clone().lerp(Pl, 0.5).add(V(0, -0.1, 0)), Pl] : [B, B.clone().lerp(Pl, 0.5).add(V(0, -0.32, 0.05)), Pl]; return cordSet(OF.cord, pts, { r: 0.024, pitch: 0.032 }); };
  const stCord = () => { const B = ST.base(), Pl = plugOf(ST.hs); return cordSet(ST.cord, [B, B.clone().lerp(Pl, 0.5).add(V(0, -0.22, 0.05)), Pl], { r: 0.022, pitch: 0.03 }); };
  const cordSpark = (path, u, size = 0.11) => { if (!path || u < 0 || u > 1) return; const P = path.getPointAt(u); spr('spark', P, size, { add: true, top: true, col: '#ffe48a', rot: u * 20 }); spr('glow', P, size * 2.6, { add: true, top: true, op: 0.8, col: '#ffcc55' });
    for (let k = 1; k < 5; k++) { const u2 = u - k * 0.025; if (u2 > 0) spr('glow', path.getPointAt(u2), size * (1.4 - k * 0.22), { add: true, top: true, op: 0.5 - k * 0.1, col: '#ffcc55' }); } };

  // ---------------------------------------------------------------- ask! (20.63 - 22.27): the production hut, the wall phone
  // a slow track in: you, in your green jumper now, dial on the handset's keypad (the cord stretched to the wall phone), lift
  // it to your ear, twirl the curly cord round a finger and look out of the window at the old runway
  const YO = [0.86, -1.78], DIAL = [20.8, 21.0, 21.2, 21.4, 21.6], KSEQ = [0, 7, 4, 10, 2], LIFT = 21.72;
  const dialPose = (c, h) => { c.root.updateMatrixWorld(true); const s = c.root.scale.x, F = fwd(c.root), P = front(c, 0.62, -0.06, -0.66), up = V(0, 1, 0).addScaledVector(F, 0.8).normalize(), toH = headW(c).sub(P).normalize(), z = toH.clone().sub(up.clone().multiplyScalar(toH.dot(up))).normalize(), x = up.clone().cross(z);
    h.visible = true; h.position.copy(P); h.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, z)); h.scale.setScalar(s); return { P, x, up, z, s }; };
  shots.ask = { set: 'office', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(you00),
    // a fixed medium shot that pans and tilts with the handset: from the keypad up to your ear
    cam: cam((c) => { const H = OW(0.86, 1.9, -1.78), C = aim(H, { d: 3.2, az: -0.33, el: 0.05, fov: 44, sx: 0.5, sy: 0.42 }), L = OF.hs.visible ? OF.hs.position.clone().lerp(headW(you00), 0.62) : H.clone();
      return { pos: C.pos, look: C.look.clone().lerp(L.add(V(0, 0.12, 0)), 0.55), fov: 44, roll: 0 }; }),
    act: (c) => { const t = c.t; for (const x of DIAL) c.mark('marca', x); const lk = sstep(LIFT - 0.12, LIFT + 0.12, t), tw = sstep(LIFT + 0.05, LIFT + 0.3, t);
      let i = 0; while (i < 4 && t > DIAL[i] + 0.1) i++;
      guy(you00, t, 'office', YO[0], YO[1], { yaw: -0.18, pose: 'idle', expr: [[20.63, 'neutral'], [LIFT + 0.1, 'smirk']], mouth: 0, at: t < LIFT ? null : OW(-3.6, 1.4, -0.4), look: t < LIFT ? [0, -0.55] : undefined, headPitch: 0.3 * (1 - lk), lean: 0.08 * (1 - lk) });
      // the handset: in front of you while you dial, then up to your left ear
      const D = dialPose(you00, OF.hs), P0 = OF.hs.position.clone(), Q0 = OF.hs.quaternion.clone();
      if (lk > 0) { atEar(you00, -1, OF.hs, { k: 0 }); const P1 = OF.hs.position.clone(), Q1 = OF.hs.quaternion.clone(); OF.hs.position.lerpVectors(P0, P1, lk); OF.hs.quaternion.slerpQuaternions(Q0, Q1, lk); }
      { const zz = V(0, 0, 1).applyQuaternion(OF.hs.quaternion), yy = V(0, 1, 0).applyQuaternion(OF.hs.quaternion); blendReach(you00, -1, OF.hs.position.clone().addScaledVector(yy, -0.1 * D.s).addScaledVector(zz, -0.07 * D.s), 1, { toFace: lk > 0.5, pole: [-1, -1, -0.3] }); }
      if (lk < 1) { const key = (j) => { const r = Math.floor(KSEQ[j] / 3), k = KSEQ[j] % 3; return D.P.clone().addScaledVector(D.up, (0.045 - r * 0.03) * D.s).addScaledVector(D.x, (k - 1) * 0.025 * D.s); };
        const mv = sstep(DIAL[i] - 0.17, DIAL[i] - 0.05, t), pr = 1 - taps(t, [DIAL[i]], 0.05, 0.12), P = key(Math.max(0, i - 1)).lerp(key(i), mv).addScaledVector(D.z, (0.05 + 0.07 * (1 - pr)) * D.s);
        blendReach(you00, 1, P, 1 - lk, { pole: [1, -0.8, -0.2] }); sideOf(you00, 1).finger.visible = true;
        for (const [k, d] of DIAL.entries()) if (t > d - 0.02 && t < d + 0.14) spr('tap', key(k).addScaledVector(D.z, 0.1), 0.14 * (1 - (t - d) / 0.16), { top: true, op: 0.85 }); }
      // the twirl: a finger turning in the cord
      let F = null; if (tw > 0) { const a = (t - LIFT) * 11; F = OW(1.08 + 0.035 * Math.cos(a), 1.14 + 0.035 * Math.sin(a), -1.5); blendReach(you00, 1, F.clone().add(V(0.02, -0.03, 0.05)), tw, { pole: [1, -0.8, 0.2] }); sideOf(you00, 1).finger.visible = true; }
      offCord(F);
      steam(t, OW(-0.05, 0.92, -1.78), { n: 3, h: 0.3, s: 0.12 }); OF.sock.rotation.y = 0.15 * Math.sin(t * 1.3); },
  };

  // ---------------------------------------------------------------- author (22.27 - 23.75): Edinburgh, the desk under the window
  // she writes; the phone rings (the handset jumps on its cradle); she picks it up and slips her glasses down from her hair
  const AC = [-0.6, -1.74], RING = 22.3, PICK = 22.6;
  const authSit = (t, o = {}) => guy(auth, t, 'study', AC[0], AC[1], Object.assign({ y: seatY(auth, 0.52), sit: 1, yaw: 0, pose: 'idle', expr: 'neutral', mouth: 0 }, o));
  const glassesOn = (k) => { const e = smooth(clamp01(k)); AU.glasses.position.set(0, lerp(0.36, 0.02, e), lerp(0.25, 0.43, e)); AU.glasses.rotation.x = lerp(-0.9, 0, e); AU.glasses.scale.setScalar(lerp(1, 1.75, e)); };
  const writeHand = (c, t, side = -1, k = 1) => { const P = SW(-0.62 + 0.05 * Math.sin(t * 7), 0.83 + 0.012 * Math.abs(Math.sin(t * 21)), -0.95 + 0.02 * Math.cos(t * 5)); blendReach(c, side, P.clone().add(V(0.02, 0.06, 0.03)), k, { pole: [side, -1, -0.2] });
    if (k > 0.5) { ST.pen.visible = true; ST.pen.position.copy(P); ST.pen.quaternion.setFromUnitVectors(V(0, 1, 0), V(-0.3, 1, 0.5).normalize()); } };
  shots.author = { set: 'study', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(auth), get motionBlur() { return NOW - 22.27 < 0.04 ? 0.0001 : 0.03; },
    // a lateral travelling along the desk (left to right), a medium shot
    cam: cam((c) => { const u = smooth(c.u), C = aim(SW(-0.6, 1.3, -1.74), { d: 3.0, az: 0.14, el: 0.07, fov: 44, sx: 0.5, sy: 0.47 }), dx = lerp(-0.32, 0.3, u); C.pos.x += dx; C.look.x += dx; return C; }),
    act: (c) => { const t = c.t, R0 = c.mark('ring', RING), P0 = c.mark('descuelga', PICK), lift = sstep(P0 - 0.08, P0 + 0.22, t), gl = sstep(23.0, 23.5, t);
      authSit(t, { expr: [[22.27, 'neutral'], [R0 + 0.05, 'shock'], [P0 + 0.25, 'happy']], mouth: t > 22.95 && t < 23.4 ? 'babble' : 0, at: t < R0 + 0.05 ? SW(-0.62, 0.8, -0.95) : t < P0 + 0.2 ? ST.cradle() : 'cam', headPitch: t < R0 ? 0.2 : 0, react: [[R0 + 0.02, 'flinch', { k: 0.5 }]] });
      liftTo(auth, 1, ST.hs, stRest, lift);
      if (t < R0 + 0.3) writeHand(auth, t, -1, 1 - sstep(R0 + 0.05, R0 + 0.3, t));
      else if (gl > 0 && gl < 1) blendReach(auth, -1, front(auth, 0.42, -0.05, 0.2), Math.sin(PI * gl), { toFace: true, pole: [-1, -0.5, 0] });
      glassesOn(gl);
      if (t > R0 && t < P0) { ST.hs.position.y += 0.025 * Math.abs(Math.sin(t * 60)); ST.hs.rotateY(0.06 * Math.sin(t * 47)); for (let k = 0; k < 2; k++) { const a = ((t - R0) * 3 + k / 2) % 1; spr('ring', ST.cradle().add(V(0.13 - 0.22 * a, 0.28 + 0.25 * a, 0.15)), 0.42 * Math.sin(PI * a), { top: false, rot: 0.3 * Math.sin(t * 30) }); } }
      stCord(); steam(t, ST.spout(), { n: 3, h: 0.3, s: 0.1 }); rainAt(t, SW(-0.6, 1.6, -2.9), { n: 22, sx: 2.2, sy: 1.8, sz: 0.4, op: 0.35, s: 0.12 }); },
  };

  // ---------------------------------------------------------------- ask2 (23.75 - 25.55): close on you at the phone
  // back against the wall, the handset at your right ear, a worried brow; on «malo» two drawn horns sprout over your head
  // and your doubt rubs them out
  const YO2 = [0.98, -1.96], HORN = 24.42, ERASE = 24.9;
  const youPhone = (t, o = {}) => guy(you00, t, 'office', YO2[0], YO2[1], Object.assign({ yaw: -0.22, pose: 'idle', expr: 'neutral', mouth: 0, at: 'cam', lean: -0.05 }, o));
  const A2C = aim(OW(0.98, 1.94, -1.96), { d: 2.7, az: -0.2, el: 0.04, fov: 40, sx: 0.5, sy: 0.38 });
  shots.ask2 = { set: 'office', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => headW(you00), motionBlur: 0.005,
    cam: cam(() => A2C),
    act: (c) => { const t = c.t, H0 = c.mark('cuernos', HORN), E0 = c.mark('borra', ERASE), pu = sstep(24.66, 24.85, t) * (1 - sstep(25.3, 25.5, t));
      youPhone(t, { expr: [[23.75, 'neutral'], [24.5, 'sad']], browLift: 7, mouth: t < 25.3 ? 'voice' : 0, at: t < 24.45 ? OW(1.85, 2.0, 0.83) : OW(0.2, 2.3, 0.5), headRoll: 0.08 * sstep(24.6, 25.0, t), react: [[H0 + 0.02, 'take', { k: 0.3 }]] });
      atEar(you00, -1, OF.hs); offCord(null);
      palmUp(you00, 1, pu, { f: 0.55, r: 0.4, dy: -0.35 });
      if (t > H0) { const k = popK(t, H0, 0.22), er = sstep(E0, E0 + 0.25, t), fl = t > E0 && t < E0 + 0.25 ? (Math.sin(t * 90) > 0 ? 1 : 0.4) : 1;
        if (er < 1) spr('horns', headW(you00).add(V(0, 0.45, 0)), 0.5 * k * (1 - 0.3 * er), { top: true, op: (1 - er) * fl }); puff(t, headW(you00).add(V(0, 0.7, 0)), E0, { n: 8, r: 0.3, s: 0.2, op: 0.6, kind: 'puf', dur: 0.5 }); }
      OF.sock.rotation.y = 0.15 * Math.sin(t * 1.3); },
  };

  // ---------------------------------------------------------------- tell (25.55 - 28.07): close on the author, pushing in
  // she glances left and right (nobody), cups the mouthpiece and whispers; a tiny golden spark leaves the handset and runs
  // down the curly cord
  const TAPA = 25.7, SPARK = 26.5;
  shots.tell = { set: 'study', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => headW(auth),
    cam: cam((c) => { const u = smooth(c.u), H = SW(-0.58, 1.32, -1.7); return mixCam(aim(H, { d: 2.5, az: 0.16, el: 0.05, fov: 40, sx: 0.5, sy: 0.43 }), aim(H, { d: 1.95, az: 0.08, el: 0.03, fov: 40, sx: 0.5, sy: 0.43 }), u); }),
    act: (c) => { const t = c.t, T0 = c.mark('tapa', TAPA), S0 = c.mark('chispa', SPARK), cup = sstep(T0 - 0.1, T0 + 0.15, t) * (1 - sstep(27.7, 28.0, t));
      authSit(t, { expr: [[25.55, 'neutral'], [26.0, 'smirk'], [27.2, 'happy']], mouth: t > 26.0 && t < 27.6 ? 0.18 + 0.22 * Math.abs(Math.sin(t * 13)) : 0, at: SW(-0.9, 1.42, 0.55), headYaw: kf(t, [[25.55, 0], [25.72, 0.55], [25.86, 0.55], [26.0, -0.5], [26.14, -0.5], [26.3, 0]]), lean: 0.16 * sstep(26.0, 26.4, t), browLift: 4 });
      glassesOn(1); atEar(auth, 1, ST.hs);
      { const M = ST.hs.localToWorld(V(0, -0.2, 0.1)); blendReach(auth, -1, M.add(V(0, -0.08, 0.1)), cup, { toFace: true, pole: [-1, -0.8, 0] }); }
      const path = stCord(); if (t > S0) cordSpark(path, 1 - (t - S0) / 0.8, 0.1);
      if (t > S0 - 0.08 && t < S0 + 0.3) sparkle(c, plugOf(ST.hs), S0 - 0.05, { n: 6, r: 0.18, s: 0.08, add: true, top: true, dur: 0.35 });
      if (t > S0 + 0.8 && t < S0 + 1.4) { const u = (t - S0 - 0.8) / 0.6, wp = new THREE.CatmullRomCurve3(ST.wire.map((p) => p.clone().add(O.study))); cordSpark(wp, u, 0.08); }
      rainAt(t, SW(-0.6, 1.6, -2.9), { n: 22, sx: 2.2, sy: 1.8, sz: 0.4, op: 0.35, s: 0.12 }); },
  };

  // ---------------------------------------------------------------- only (28.07 - 28.95): your ear → a medium shot
  // the spark pops into your ear; your eyes go wide; outside, a technician strolls past whistling; you hang up, very slowly
  const PLIN = 28.1, HANG = 28.75;
  shots.only = { set: 'office', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => headW(you00),
    cam: cam((c) => { const u = smooth(sstep(28.15, 28.95, c.t)), H = OW(0.98, 1.94, -1.96), E = OW(0.55, 1.92, -1.9); return mixCam(aim(E, { d: 2.35, az: -0.85, el: 0.02, fov: 38, sx: 0.46, sy: 0.38 }), aim(H, { d: 3.0, az: -0.55, el: 0.03, fov: 42, sx: 0.36, sy: 0.43 }), u); }),
    act: (c) => { const t = c.t, P0 = c.mark('plin', PLIN), C0 = c.mark('cuelga', HANG), hg = sstep(28.4, C0, t);
      youPhone(t, { expr: [[28.07, 'neutral'], [P0 + 0.04, 'shock'], [28.6, 'smirk']], mouth: [[28.07, 0], [P0 + 0.05, 0.5], [28.5, 0]], at: [[28.07, 'cam'], [28.5, OF.hook()]], react: [[P0 + 0.02, 'take', { k: 0.5 }]], browLift: 8 * (1 - sstep(28.5, 28.8, t)) });
      liftTo(you00, -1, OF.hs, offRest, 1 - hg); if (hg >= 1) offRest();
      const path = offCord(null); if (t < P0) cordSpark(path, 0.92 + (t - 28.0) / 0.1 * 0.08, 0.09);
      sparkle(c, OW(0.55, 1.92, -1.9), P0, { n: 8, r: 0.22, s: 0.1, add: true, top: true, dur: 0.45 });
      // the technician outside, behind the window, whistling past
      guy(t3, t, 'office', lerp(4.4, 3.15, (t - 28.07) / 0.88), -3.6, { y: -0.2, yaw: -PI / 2, pose: 'pocket', expr: 'happy', mouth: 0.3, at: OW(-3, 1.2, -3.65) });
      for (let i = 0; i < 2; i++) { const ph = ((t - 28.07) * 1.8 + i / 2) % 1; spr('note', headW(t3).add(V(-0.2 - 0.2 * ph, 0.3 + 0.25 * ph, 0)), 0.16 * Math.sin(PI * ph), { op: 0.9 }); } },
  };

  // ---------------------------------------------------------------- shelf~ (28.95 - 31.28): a slow sideways track along her shelf
  // four coloured spines (no titles) and three empty slots with a light silhouette; in the seventh a «?» of light blinks;
  // she keeps writing behind the desk
  const SLOT7 = 30.39;
  // a lateral travelling along the shelf only (right to left): the four books on «Faltan siete», the three empty slots light
  // up on «años», the «?» blinks in the seventh
  const shelfX = (t) => kf(t, [[28.95, 2.42], [29.62, 1.78], [30.2, 1.22], [31.28, 1.1]]);
  shots.shelf = { set: 'study', dof: 'auto', hand: 0.002, cap: 0.72, motionBlur: 0.01, focus: () => SW(shelfX(NOW), 1.42, -2.2),
    cam: cam((c) => { const x = shelfX(c.t); return { pos: SW(x + 0.05, 1.5, 1.05), look: SW(x, 1.4, -2.2), fov: 44, roll: 0 }; }),
    act: (c) => { const t = c.t, Q0 = c.mark('hueco', SLOT7);
      for (let i = 0; i < 3; i++) ST.ghost[i].material.opacity = sstep(29.72 + 0.1 * i, 29.9 + 0.1 * i, t) * (0.8 + 0.2 * Math.sin(t * 3 + i));
      if (t > Q0 - 0.05) { const bl = (Math.sin((t - Q0) * 22) > -0.3 ? 1 : 0.35) * popK(t, Q0, 0.18); spr('q', ST.slot(6).add(V(0, 0.02, 0.14)), 0.3 * bl, { add: true, top: true, col: '#fff0b8', op: 0.95 }); spr('glow', ST.slot(6).add(V(0, 0, 0.12)), 0.7 * bl, { add: true, top: true, op: 0.5, col: '#ffd890' }); }
      motes(t, SW(1.6, 1.5, -1.8), { n: 14, sx: 2.5, sy: 1.0, sz: 0.6, op: 0.4 }); rainAt(t, SW(-0.6, 1.6, -2.9), { n: 18, sx: 2.2, sy: 1.8, sz: 0.4, op: 0.3, s: 0.12 }); },
  };

  // ---------------------------------------------------------------- end2 (48.37 - 49.66): the study again (a memory, warm)
  // she smiles, zips her lips and turns the key
  const ZIP2 = 48.8, KEY2 = 49.4;
  shots.end2 = { set: 'studyMem', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => headW(auth),
    cam: cam(() => aim(SW(-0.6, 1.2, -1.74), { d: 3.5, az: -0.78, el: 0.3, fov: 42, sx: 0.52, sy: 0.4 })),
    act: (c) => { const t = c.t, Z0 = c.mark('zip2', ZIP2), K0 = c.mark('llave2', KEY2), zu = sstep(Z0 - 0.12, Z0 + 0.2, t), kk = sstep(48.6, 48.72, t) * (1 - sstep(49.5, 49.66, t));
      authSit(t, { expr: [[48.37, 'happy'], [48.7, 'smirk']], at: 'cam', headRoll: 0.08, lean: 0.08 }); glassesOn(1); stRest(); stCord();
      const mouth = (x, z = 0.4) => front(auth, z, x, -0.27);
      if (t < K0 - 0.1) blendReach(auth, -1, mouth(lerp(-0.22, 0.22, zu)), kk, { toFace: true, pole: [-1, -1, 0] });
      else { const r = sstep(K0 - 0.05, K0 + 0.12, t); blendReach(auth, -1, mouth(-0.2, 0.42), kk, { toFace: true, pole: [-1, -1, 0] }); auth.root.updateMatrixWorld(true);
        spr('key', handOf(auth, -1).add(V(0, 0.04, 0.04)), 0.16, { top: true, rot: -1.6 * r }); }
      if (t > Z0 - 0.05 && t < Z0 + 0.3) spr('zip', mouth(0, 0.5), 0.16 * popK(t, Z0 - 0.05, 0.12), { top: true, op: 0.9 });
      steam(t, ST.spout(), { n: 3, h: 0.3, s: 0.1 }); rainAt(t, SW(-0.6, 1.6, -2.9), { n: 18, sx: 2.2, sy: 1.8, sz: 0.4, op: 0.3, s: 0.12 }); },
  };

  // ================================================================ shared props: the blue book «7», the black diary, the locket
  const coverTex = tex(128, 172, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#2a4a9a'); gr.addColorStop(1, '#16306e'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#e8c060'; c.lineWidth = 3; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = '#f4d070'; c.font = `900 ${H * 0.5}px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7', W / 2, H * 0.52);
    c.strokeStyle = '#a8803a'; c.lineWidth = 2; c.beginPath(); c.arc(W / 2, H * 0.52, H * 0.3, 0, 7); c.stroke(); });
  const coverM = toonMat('#ffffff', { map: coverTex }), blueM = toonMat('#1e3a7e'), pageM = toonMat('#f4eedc');
  const pagesTex = tex(128, 172, (c, W, H) => { c.fillStyle = '#f6f0de'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(40,30,20,0.55)'; for (let y = 14; y < H - 10; y += 7) c.fillRect(10, y, (W - 20) * (y % 49 === 0 ? 0.5 : 0.9 + 0.1 * hash(y, 2) - 0.1), 2); });
  // an open-able hardback: the spine on the local y axis; open(k) swings the covers (0 shut, 1 flat open)
  const mkBook = () => { const g = prop(new THREE.Group()), back = new THREE.Group(), front = new THREE.Group(); g.add(back); g.add(front);
    back.add(box(0.34, 0.46, 0.02, blueM, 0.17, 0, -0.035, 0.004)); back.add(box(0.32, 0.44, 0.035, pageM, 0.165, 0, -0.008, 0.003));
    const pb = plane(0.3, 0.42, toonMat('#ffffff', { map: pagesTex }), 0.165, 0, 0.011); back.add(pb);
    front.add(box(0.34, 0.46, 0.02, blueM, 0.17, 0, 0.035, 0.004)); front.add(box(0.32, 0.44, 0.035, pageM, 0.165, 0, 0.008, 0.003)); const cv = plane(0.33, 0.45, coverM, 0.17, 0, 0.0461); front.add(cv);
    const pf = plane(0.3, 0.42, toonMat('#ffffff', { map: pagesTex }), 0.165, 0, -0.011); pf.rotation.y = PI; front.add(pf);
    g.add(box(0.03, 0.46, 0.09, blueM, -0.005, 0, 0, 0.003));
    const fp = new THREE.Group(); g.add(fp); const fpg = plane(0.3, 0.42, toonMat('#ffffff', { map: pagesTex, side: THREE.DoubleSide }), 0.165, 0, 0.0); fp.add(fpg); fp.visible = false;
    g.userData.open = (k) => { front.rotation.y = -PI * k; }; g.userData.flip = (u) => { fp.visible = u > 0 && u < 1; fp.rotation.y = -PI * smooth(clamp01(u)); fpg.position.z = 0.012 + 0.03 * Math.sin(PI * clamp01(u)); }; return g; };
  // the black diary with its elastic band: pages that show the handwriting (dyn canvas)
  const DI = { tex: dyn(384, 256) };
  const mkDiary = () => { const g = prop(new THREE.Group()), back = new THREE.Group(), front = new THREE.Group(); g.add(back); g.add(front);
    back.add(box(0.3, 0.42, 0.018, '#18181c', 0.15, 0, -0.03, 0.004)); back.add(box(0.29, 0.4, 0.03, '#f2ead4', 0.145, 0, -0.008, 0.003));
    front.add(box(0.3, 0.42, 0.018, '#18181c', 0.15, 0, 0.03, 0.004)); front.add(box(0.29, 0.4, 0.03, '#f2ead4', 0.145, 0, 0.008, 0.003));
    const band = box(0.012, 0.43, 0.08, '#2a2a2e', 0.26, 0, 0, 0.002); g.add(band); g.userData.band = band;
    // the outside of the front cover seen from above (stay): a debossed panel and a lighter rim, so the closed cover reads as a notebook
    const deco = new THREE.Group(); deco.visible = false; front.add(deco); g.userData.deco = deco;
    deco.add(plane(0.29, 0.41, toonMat('#3a3640'), 0.15, 0, 0.0392)); deco.add(plane(0.25, 0.37, toonMat('#26232b'), 0.15, 0, 0.0396));
    deco.add(plane(0.06, 0.012, toonMat('#b89a5a'), 0.07, -0.17, 0.04));
    const spread = plane(0.58, 0.4, toonMat('#ffffff', { map: DI.tex.tex }), 0, 0, 0.0); spread.visible = false; g.add(spread); g.userData.spread = spread;
    g.userData.open = (k) => { front.rotation.y = -PI * k; band.visible = k < 0.05; spread.visible = k > 0.97; spread.position.set(0, 0, 0.013); }; return g; };
  // handwriting on the diary spread: lines of text revealed by u (0..1) along their length
  const diaryDraw = (key, lines, u, o = {}) => DI.tex.draw(key, (c, W, H) => { c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(W / 2 - 2, 0, 4, H);
    c.strokeStyle = 'rgba(90,120,170,0.35)'; for (let y = 40; y < H; y += 26) { c.beginPath(); c.moveTo(10, y); c.lineTo(W - 10, y); c.stroke(); }
    if (o.doodle) o.doodle(c, W, H);
    let total = lines.reduce((a, l) => a + l.s.length, 0), left = u * total;
    for (const l of lines) { const n = Math.max(0, Math.min(l.s.length, Math.round(left))); left -= l.s.length; if (n <= 0) continue; c.save(); c.translate(l.x, l.y); c.rotate(-0.04); c.font = `italic 600 ${l.size || 22}px ${SERIF}`; c.fillStyle = l.col || '#1a2a5a'; c.fillText(l.s.slice(0, n), 0, 0); c.restore(); } });
  const lockTex = tex(256, 256, (c, W, H) => { c.fillStyle = '#c8a040'; c.fillRect(0, 0, W, H); lilyPhoto(c, W / 2, H / 2, W * 0.4); c.strokeStyle = '#8a6a20'; c.lineWidth = 10; c.beginPath(); c.ellipse(W / 2, H / 2, W * 0.44, H * 0.47, 0, 0, 7); c.stroke(); });
  const mkLocket = () => { const g = prop(new THREE.Group()), lid = new THREE.Group(); const gold = toonMat('#d8a840');
    const half = () => { const m = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.025, 24), gold); m.rotation.x = PI / 2; m.scale.set(1, 1, 1.25); return outline(m, 0.004); };
    const b = half(); b.position.set(0, 0, -0.0125); g.add(b); const ph = mesh(new THREE.CircleGeometry(0.088, 24), toonMat('#ffffff', { map: lockTex }), { cast: false }); ph.scale.set(1, 1.25, 1); ph.position.z = 0.001; g.add(ph);
    lid.position.set(-0.1, 0, 0); g.add(lid); const l = half(); l.position.set(0.1, 0, 0.0125); lid.add(l); const em = mesh(new THREE.CircleGeometry(0.05, 16), toonMat('#b8882a')); em.position.set(0.1, 0, 0.026); lid.add(em);
    g.add(tube(V(0, 0.125, 0), V(0, 0.2, 0), 0.006, '#d8a840', 0.001, 4)); g.userData.open = (k) => { lid.rotation.y = -PI * 0.92 * k; }; g.userData.photo = ph; return g; };
  const LK = mkLocket(), BK1 = mkBook(), BK2 = mkBook(), DY = mkDiary();
  BK1.userData.s0 = 1.0; BK2.userData.s0 = 1.0;

  // ================================================================ 5. the actor's kitchen in London, at night (2004-2006)
  // Local (G.kitchen): floor x -2.6..2.6, z -2..2; back wall z -2 with the rainy window (x -1.1); the door on the left wall
  // (x -2.6, z -0.9..0); the table in the middle-left (x -0.7, z -0.55, top 0.76) with its oilcloth; you sit behind it
  // facing +z; the packed holdall on the floor at your right (x -1.45); the counter, kettle and radio on the right wall
  const KI = {}; const KW = (x, y, z) => W3('kitchen', x, y, z);
  { const g = G.kitchen;
    const wallM = toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#d8c8a0'; c.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(120,90,50,${0.03 + 0.04 * hash(i, 1)})`; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 3, 3); } }, 4, 2) });
    g.add(flat(5.4, 4.2, toonMat('#ffffff', { map: rtex(64, 64, checkDraw('#5a6a5a', '#4a5a4c', 4), 6, 5) }), 0, 0.005, 0));
    const WK = [-1.8, -0.4, 1.0, 2.15];
    const back = holeWall(g, 5.4, 2.6, [WK], wallM, V(0, 0, -2.05)); winFrame(back, WK, '#f0ece2', 2, 2);
    const left = holeWall(g, 4.2, 2.6, [[0.0, 0.95, 0, 2.1]], wallM, V(-2.65, 0, 0), PI / 2); left.add(box(0.95, 2.1, 0.05, '#5a3a24', 0.475, 1.05, 0.0, 0.006)); left.add(ball(0.04, '#d8c070', 0.85, 1.0, 0.05, 0.003));
    holeWall(g, 4.2, 2.6, [], wallM, V(2.65, 0, 0), -PI / 2);
    { const ceil = box(5.4, 0.06, 4.2, '#ece4d4', 0, 2.63, 0, 0.004); g.add(ceil); K.noCast(ceil); }
    for (const [L, pos, ry] of [[5.4, V(0, 0, -1.99), 0], [4.2, V(-2.59, 0, 0), PI / 2], [4.2, V(2.59, 0, 0), -PI / 2]]) { const wg = new THREE.Group(); wg.position.copy(pos); wg.rotation.y = ry; g.add(wg); wg.add(box(L, 0.12, 0.03, '#6a4a32', 0, 0.06, 0, 0.003)); }
    // the counter along the right wall: cupboards, the worktop, the white tiles, the kettle, the radio (2004), the toaster; the fridge
    g.add(box(0.62, 0.88, 2.8, '#7a8a6a', 2.3, 0.44, -0.4, 0.008)); for (let i = 0; i < 4; i++) { g.add(box(0.02, 0.7, 0.64, '#6a7a5a', 1.985, 0.45, -1.45 + i * 0.7, 0.003)); g.add(box(0.03, 0.03, 0.14, '#d8d0c0', 1.975, 0.72, -1.25 + i * 0.7, 0.002)); }
    g.add(box(0.66, 0.05, 2.84, '#d8d0bc', 2.28, 0.9, -0.4, 0.005));
    textPlane(g, (c, W, H) => { c.fillStyle = '#f4f4ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8c8c0'; c.lineWidth = 2; for (let x = 0; x <= W; x += W / 14) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += H / 3) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }, 2.8, 0.6, 2.6, 1.22, -0.4, -PI / 2, 256);
    g.add(box(0.36, 0.7, 2.8, '#7a8a6a', 2.42, 2.05, -0.4, 0.008));
    KI.kettle = new THREE.Group(); KI.kettle.position.set(2.2, 0.93, -1.25); g.add(KI.kettle); KI.kettle.add(cylM(0.1, 0.12, 0.26, '#e8e4dc', 0, 0.13, 0, 0.005, 16)); KI.kettle.add(cylM(0.06, 0.1, 0.04, '#e8e4dc', 0, 0.28, 0, 0.003, 16)); KI.kettle.add(tube(V(-0.08, 0.2, 0), V(-0.17, 0.27, 0), 0.025, '#e8e4dc', 0.003, 6)); KI.kettle.add(box(0.04, 0.2, 0.05, '#2a2a2a', 0.13, 0.16, 0, 0.003));
    KI.radio = new THREE.Group(); KI.radio.position.set(2.25, 0.93, 0.0); KI.radio.rotation.y = -PI / 2; g.add(KI.radio); KI.radio.add(rbox(0.4, 0.22, 0.14, 0.03, '#b8bcc4', 0, 0.11, 0, 0.005)); KI.radio.add(cylM(0.07, 0.07, 0.02, '#2a2a2e', -0.1, 0.11, 0.075, 0.002, 16)).children;
    KI.radio.children[KI.radio.children.length - 1].rotation.x = PI / 2; KI.radio.add(box(0.12, 0.05, 0.01, K.emissive('#7ae8a0', 1.0), 0.08, 0.14, 0.072, 0)); KI.radio.add(tube(V(0.15, 0.22, 0), V(0.26, 0.6, -0.05), 0.006, '#c8c8c8', 0.001, 4));
    { const ts = new THREE.Group(); ts.position.set(2.25, 0.93, 0.6); g.add(ts); ts.add(rbox(0.26, 0.18, 0.18, 0.03, '#c8302a', 0, 0.09, 0, 0.004)); }
    g.add(box(0.7, 1.8, 0.7, '#f0f0ec', 2.2, 0.9, 1.55, 0.008)); g.add(box(0.03, 0.4, 0.04, '#b8b8b8', 1.84, 1.1, 1.3, 0.002)); for (let i = 0; i < 4; i++) { const mg = box(0.08, 0.08, 0.01, ['#e8b84a', '#4a8ac8', '#e85a5a', '#5ab86a'][i], 1.845, 1.3 + 0.12 * i, 1.6 + 0.1 * hash(i, 3), 0.001); mg.rotation.y = -PI / 2; g.add(mg); }
    // the table with its oilcloth (small red checks), two chairs, the pendant lamp
    const hule = toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#f4f0e8'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(200,50,50,0.45)'; for (let i = 0; i < 4; i++) { c.fillRect(i * 16, 0, 8, H); c.fillRect(0, i * 16, W, 8); } }, 5, 3) });
    g.add(box(1.5, 0.04, 0.95, hule, -0.7, 0.75, -0.55, 0.005)); g.add(box(1.52, 0.14, 0.97, hule, -0.7, 0.68, -0.55, 0.0)); for (const [x, z] of [[-1.38, -0.95], [-0.02, -0.95], [-1.38, -0.15], [-0.02, -0.15]]) g.add(box(0.06, 0.7, 0.06, '#6a4a2a', x, 0.35, z, 0.003));
    const chair = (x, z, ry) => { const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; g.add(ch); ch.add(box(0.46, 0.05, 0.44, '#7a5032', 0, 0.46, 0, 0.004)); for (const [a, b] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) ch.add(box(0.04, 0.46, 0.04, '#6a4228', a, 0.23, b, 0.002));
      for (const a of [-0.2, 0.2]) ch.add(box(0.04, 0.5, 0.04, '#6a4228', a, 0.72, -0.2, 0.002)); ch.add(box(0.44, 0.12, 0.03, '#7a5032', 0, 0.9, -0.2, 0.003)); return ch; };
    KI.chair = chair(-0.7, -1.18, 0); chair(-0.7, 0.2, PI); chair(-2.1, -0.42, PI / 2);
    KI.lamp = K.lamp(g, { kind: 'pendant', x: -0.7, y: 2.6, z: -0.55, color: '#ffd8a0', shade: '#c86a2a', power: 4, light: { intensity: 2.2, distance: 6 } });
    // on the table: the thick script binder (a prop, it slides), a mug; the holdall by your right foot
    KI.binder = prop(new THREE.Group()); KI.binder.add(rbox(0.42, 0.12, 0.34, 0.01, '#8a2a2a', 0, 0.06, 0, 0.004)); KI.binder.add(box(0.4, 0.1, 0.3, '#f2ecd8', 0.012, 0.06, 0, 0.002));
    { const lb = textPlane(KI.binder, (c, W, H) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1a'; c.font = `900 ${H * 0.34}px ${CH}`; c.textAlign = 'center'; c.fillText('GUION', W / 2, H * 0.48); c.font = `700 ${H * 0.2}px ${CH}`; c.fillText('PELÍCULA 5', W / 2, H * 0.82); }, 0.2, 0.1, 0, 0.1205, 0, 0, 128); lb.rotation.set(-PI / 2, 0, 0); }
    for (let i = 0; i < 5; i++) KI.binder.add(box(0.03, 0.02, 0.05, ['#e8b84a', '#4a8ac8', '#e85a5a', '#5ab86a', '#c87ae8'][i], 0.215, 0.06, -0.12 + i * 0.06, 0.001));
    { const mg = new THREE.Group(); mg.position.set(-0.15, 0.77, -0.75); g.add(mg); mg.add(cylM(0.055, 0.05, 0.12, '#2a5a8a', 0, 0.06, 0, 0.004, 16)); KI.mug = () => KW(-0.15, 0.92, -0.75); }
    KI.bag = prop(new THREE.Group()); { const b = KI.bag, bm = toonMat('#3e5a3a'); const body = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.75, 18), bm); body.rotation.z = PI / 2; b.add(outline(body, 0.008)); body.position.y = 0.22; body.scale.set(1, 1, 0.82);
      for (const s of [-1, 1]) b.add(box(0.05, 0.45, 0.4, '#6a4a2a', s * 0.2, 0.22, 0, 0.003)); const hd = outline(mesh(new THREE.TorusGeometry(0.15, 0.022, 6, 16, PI), toonMat('#6a4a2a')), 0.003); hd.position.y = 0.42; b.add(hd); b.add(box(0.7, 0.02, 0.02, '#c8a050', 0, 0.42, 0.0, 0.001)); }
    // outside: the backs of the houses opposite, lit windows, the rain
    for (let i = 0; i < 6; i++) { const x = -8 + i * 3.2, z = -7 - 2 * hash(i, 4), h = 7 + 3 * hash(i, 5); g.add(box(3.1, h, 2, '#3a2a26', x, h / 2 - 3, z, 0.01));
      for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) if (hash(i * 7 + r, k) > 0.45) g.add(box(0.6, 0.8, 0.02, K.emissive(hash(i, r + k) > 0.5 ? '#ffd890' : '#a8c8ff', 0.9), x - 0.7 + k * 1.4, -1 + r * 2.2, z + 1.02, 0)); }
    g.add(plane(80, 40, skyMat('#0a0e1c', '#1e2438'), 0, 6, -30));
  }

  // ================================================================ 6. the bookshop in London at midnight (21 July 2007)
  // Local (G.shop): the shop floor x -4..4, z -4..2.5; the shopfront at z 2.5 (two windows with bunting and fairy lights, the
  // door between); the counter at z -2.8 with the sealed boxes; the wall clock above it; tables with the blue «7» pyramids;
  // outside: the wet pavement, the kerb, a street lamp
  const SHP = {}; const SH = (x, y, z) => W3('shop', x, y, z);
  { const g = G.shop;
    g.add(flat(8.2, 6.6, toonMat('#ffffff', { map: rtex(256, 256, woodDraw('#8a5a34', 'rgba(40,20,8,0.45)', 10), 4, 3) }), 0, 0.005, -0.8));
    const plaster = toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, W, H); }, 1, 1) });
    // the shelves: spines in rows on the back and side walls
    const spines = (w, h, seed) => toonMat('#ffffff', { map: rtex(256, 256, (c, W, H) => { c.fillStyle = '#4a2a16'; c.fillRect(0, 0, W, H); for (let r = 0; r < 5; r++) { let x = 4; while (x < W - 6) { const bw = 6 + 10 * hash(x, r + seed), bh = H / 5 - 10 - 8 * hash(x, r + seed + 1); c.fillStyle = ['#c84a3a', '#2a5a8a', '#e8b84a', '#3a7a5a', '#8a4a7a', '#e8e0cc', '#1e3a5a', '#d86a2a'][Math.floor(hash(x, r + seed + 2) * 8)]; c.fillRect(x, r * H / 5 + H / 5 - 4 - bh, bw, bh); x += bw + 1; } c.fillStyle = '#6a3e20'; c.fillRect(0, r * H / 5 + H / 5 - 5, W, 5); } }, w / 1.6, h / 2.2) });
    g.add(box(8.2, 3.0, 0.4, spines(8.2, 3.0, 1), 0, 1.5, -4.2, 0.01)); for (const s of [-1, 1]) { const sw = box(0.4, 3.0, 6.6, spines(6.6, 3.0, 5 + s), s * 4.1, 1.5, -0.8, 0.01); g.add(sw); }
    g.add(box(8.6, 0.6, 7, '#3a2418', 0, 3.3, -0.8, 0.01));
    // the counter and the boxes (two flaps each that open), the booksellers' knives
    g.add(box(3.2, 1.0, 0.7, '#5a3418', 0, 0.5, -2.8, 0.008)); g.add(box(3.3, 0.06, 0.78, '#7a4a28', 0, 1.02, -2.8, 0.004));
    SHP.boxes = []; for (let i = 0; i < 3; i++) { const bx = new THREE.Group(); bx.position.set(-0.9 + i * 0.9, 1.05, -2.8); g.add(bx); const card = toonMat('#c8a070');
      bx.add(box(0.6, 0.4, 0.45, card, 0, 0.2, 0, 0.006)); bx.add(box(0.62, 0.02, 0.06, '#d8c890', 0, 0.405, 0, 0.001)); const fl = []; for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.set(0, 0.4, s * 0.225); bx.add(h); const f = box(0.6, 0.012, 0.225, card, 0, 0, -s * 0.1125, 0.003); h.add(f); fl.push([h, s]); }
      for (let k = 0; k < 4; k++) bx.add(box(0.26, 0.06, 0.36, coverM, -0.13 + (k % 2) * 0.27, 0.36 - 0.0 * k, 0, 0.002)); SHP.boxes.push({ bx, fl }); }
    // tables with pyramids of the blue «7»
    for (const [x, z] of [[-2.4, -0.6], [2.4, -0.8]]) { g.add(box(1.4, 0.75, 1.0, '#6a3e20', x, 0.375, z, 0.006)); let y = 0.77; for (let l = 0; l < 5; l++) { const n = 5 - l; for (let a = 0; a < n; a++) for (let b = 0; b < Math.max(1, n - 2); b++) { const bk = box(0.24, 0.06, 0.32, l === 4 || true ? coverM : blueM, x - (n - 1) * 0.13 + a * 0.26, y + 0.03, z - (Math.max(1, n - 2) - 1) * 0.17 + b * 0.34, 0.002); g.add(bk); } y += 0.065; }
      const st = new THREE.Group(); st.position.set(x, y + 0.35, z); g.add(st); st.add(rbox(0.36, 0.5, 0.06, 0.02, coverM, 0, 0, 0, 0.004)); st.rotation.y = x < 0 ? 0.3 : -0.3; }
    // the wall clock above the counter: hands that jump
    SHP.clock = new THREE.Group(); SHP.clock.position.set(0, 2.45, -3.96); g.add(SHP.clock); SHP.clock.add(outline(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 40), toonMat('#2a2a2a')), 0.008)); SHP.clock.children[0].rotation.x = PI / 2;
    { const face = plane(0.76, 0.76, toonMat('#ffffff', { map: tex(256, 256, (c, W, H) => { c.fillStyle = '#f8f4e8'; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 4, 0, 7); c.fill(); c.fillStyle = '#1a1a1a'; c.font = `700 ${W / 9}px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let i = 1; i <= 12; i++) { const a = i / 12 * PI * 2; c.fillText(String(i), W / 2 + Math.sin(a) * W * 0.38, H / 2 - Math.cos(a) * H * 0.38); } for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2; c.fillRect(W / 2 + Math.sin(a) * W * 0.46 - 1, H / 2 - Math.cos(a) * H * 0.46 - 1, i % 5 ? 2 : 5, i % 5 ? 2 : 5); } }), transparent: true }), 0, 0, 0.045); SHP.clock.add(face); }
    const hand = (len, w, col, z) => { const h = new THREE.Group(); h.position.z = z; SHP.clock.add(h); h.add(box(w, len, 0.01, col, 0, len / 2 - 0.04, 0, 0.002)); return h; };
    SHP.hH = hand(0.2, 0.035, '#1a1a1a', 0.06); SHP.hM = hand(0.3, 0.025, '#1a1a1a', 0.07); SHP.hS = hand(0.33, 0.01, '#d8262a', 0.08);
    SHP.setClock = (hh, mm, ss) => { SHP.hS.rotation.z = -ss / 60 * PI * 2; SHP.hM.rotation.z = -(mm + ss / 60) / 60 * PI * 2; SHP.hH.rotation.z = -((hh % 12) + mm / 60) / 12 * PI * 2; };
    // the shopfront: two windows with bunting and fairy lights, the door; the fascia; outside: pavement, kerb, road, a street lamp
    const front = holeWall(g, 8.2, 3.0, [[-3.7, -0.7, 0.55, 2.7], [-0.4, 0.6, 0, 2.5], [0.9, 3.7, 0.55, 2.7]], toonMat('#1e3a2e'), V(0, 0, 2.55), PI);
    for (const q of [[-3.7, -0.7, 0.55, 2.7], [0.9, 3.7, 0.55, 2.7]]) winFrame(front, q, '#e8dcb0', 3, 1, 0.14);
    g.add(box(8.4, 0.55, 0.2, '#1e3a2e', 0, 3.25, 2.65, 0.008)); textPlane(g, (c, W, H) => { c.fillStyle = '#1e3a2e'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8c870'; c.font = `700 ${H * 0.62}px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BOOKS', W / 2, H * 0.55); }, 3.2, 0.44, 0, 3.25, 2.76, 0, 256);
    SHP.bulbs = []; for (const [x0, x1] of [[-3.7, -0.7], [0.9, 3.7]]) for (let i = 0; i <= 12; i++) { const u = i / 12, x = lerp(x0, x1, u), y = 2.62 - 0.18 * Math.sin(PI * u); const b = ball(0.035, K.emissive(['#ffd870', '#ff8a6a', '#8ae0ff', '#a8ff9a'][i % 4], 1.4), x, y, 2.45, 0, 8); g.add(b); SHP.bulbs.push(b);
      if (i < 12) { const tr = mesh(new THREE.ConeGeometry(0.07, 0.14, 3), toonMat(['#e8323a', '#ffd43b', '#3ab0e8', '#5ac86a'][i % 4])); tr.rotation.x = PI; tr.position.set(x + 0.12, y - 0.1, 2.45); g.add(tr); } }
    g.add(flat(12, 4, toonMat('#ffffff', { map: rtex(64, 64, checkDraw('#7a7c80', '#6a6c70', 2), 12, 4) }), 0, 0.0, 4.6)); g.add(box(12, 0.15, 0.25, '#8a8c90', 0, 0.075, 6.6, 0.004)); g.add(flat(12, 8, '#26282c', 0, -0.08, 10.7));
    { const lp = new THREE.Group(); lp.position.set(3.6, 0, 4.3); g.add(lp); lp.add(cylM(0.07, 0.1, 4.2, '#1a1e1c', 0, 2.1, 0, 0.004, 10)); lp.add(rbox(0.36, 0.5, 0.36, 0.05, K.emissive('#ffe0a0', 1.3), 0, 4.4, 0, 0.004)); const pl = new THREE.PointLight('#ffd8a0', 1.5, 7, 1.5); pl.position.set(0, 4.0, 0); lp.add(pl); }
    for (const x of [-6, -4.2]) g.add(box(1.6, 3.2, 0.2, '#2a2a30', x, 1.6, 2.6, 0.006));
    g.add(plane(40, 20, skyMat('#05070e', '#141a2a'), 0, 6, -8)); { const s2 = plane(40, 20, skyMat('#05070e', '#141a2a'), 0, 6, 20); s2.rotation.y = PI; g.add(s2); }
    for (const [x, y, z] of [[0, 2.9, -1.0], [-2.4, 2.9, -0.6], [2.4, 2.9, -0.8]]) K.lamp(g, { kind: 'pendant', x, y: 3.0, z, color: '#ffe0b0', shade: '#2a4a3a', power: 3.5, light: { intensity: 1.6, distance: 6 } });
    // confetti on the floor (static, for the readers' shot)
    SHP.floorConf = new THREE.Group(); g.add(SHP.floorConf); for (let i = 0; i < 140; i++) { const f = flat(0.05, 0.05, ['#e8323a', '#ffd43b', '#3ab0e8', '#5ac86a', '#ffffff'][i % 5], (hash(i, 1) - 0.5) * 7, 0.012 + 0.0005 * (i % 5), -2.6 + 4.6 * hash(i, 2)); f.rotation.y = hash(i, 3) * 3; SHP.floorConf.add(f); }
  }

  // ================================================================ 7. the book's illustration (ink and wash): the page and the professor
  // Local (G.page): a huge paper page as the backdrop (z -1.6) with lines of text and an ink-wash vignette; a paper floor
  const PGW = (x, y, z) => W3('page', x, y, z);
  { const g = G.page;
    const pageT = tex(512, 768, (c, W, H) => { c.fillStyle = '#efe4c8'; c.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(120,90,50,${0.04 * hash(i, 1)})`; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 2, 2); }
      c.fillStyle = 'rgba(40,30,20,0.72)'; const words = (y0, y1, sd) => { for (let y = y0; y < y1; y += 15) { let x = 40; const end = 40 + (W - 80) * (0.8 + 0.2 * hash(y, sd)); while (x < end) { const w = 8 + 34 * hash(x * 7 + y, sd + 1); c.fillRect(x, y, Math.min(w, end - x), 3); x += w + 6; } } }; words(36, H * 0.24, 4); words(H * 0.86, H - 34, 5);
      // the vignette: ink wash blots and hatching, a rough brushed border
      const gx = 40, gy = H * 0.27, gw = W - 80, gh = H * 0.56; const gr = c.createRadialGradient(W / 2, gy + gh * 0.45, 10, W / 2, gy + gh * 0.45, gw * 0.7); gr.addColorStop(0, 'rgba(60,40,20,0.08)'); gr.addColorStop(1, 'rgba(60,40,20,0.45)'); c.fillStyle = gr; c.fillRect(gx, gy, gw, gh);
      c.strokeStyle = 'rgba(40,28,16,0.35)'; c.lineWidth = 1.5; for (let i = 0; i < 90; i++) { const x = gx + hash(i, 6) * gw, y = gy + hash(i, 7) * gh * 0.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18, y + 26); c.stroke(); }
      for (let i = 0; i < 70; i++) { const x = gx + hash(i, 8) * gw, y = gy + gh * 0.72 + hash(i, 9) * gh * 0.25; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y); c.stroke(); }
      c.strokeStyle = 'rgba(30,20,10,0.85)'; c.lineWidth = 5; c.strokeRect(gx, gy, gw, gh); c.lineWidth = 1.5; c.strokeRect(gx + 9, gy + 9, gw - 18, gh - 18);
      c.fillStyle = 'rgba(40,30,20,0.75)'; c.font = `italic 700 26px ${SERIF}`; c.textAlign = 'center'; c.fillText('— 33 —', W / 2, H - 14); });
    g.add(plane(5.2, 7.8, toonMat('#ffffff', { map: pageT }), 0, 2.2, -1.6));
    g.add(flat(8, 6, toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#e6d8b8'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(60,40,20,0.25)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, i * 6); c.lineTo(W, i * 6 + 3); c.stroke(); } }, 6, 4) }), 0, 0.0, 0.8));
    g.add(plane(40, 30, skyMat('#d8c8a4', '#c8b48c'), 0, 6, -3));
    // an arched window drawn in ink behind him (a wash of light) and a table with a candle stub (no props of the saga)
    textPlane(g, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(255,248,225,0.7)'; c.beginPath(); c.moveTo(W * 0.2, H); c.lineTo(W * 0.2, H * 0.35); c.arc(W / 2, H * 0.35, W * 0.3, PI, 0); c.lineTo(W * 0.8, H); c.fill(); c.strokeStyle = 'rgba(40,28,16,0.8)'; c.lineWidth = 6; c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2, H * 0.06); c.lineTo(W / 2, H); c.moveTo(W * 0.2, H * 0.6); c.lineTo(W * 0.8, H * 0.6); c.stroke(); }, 1.4, 2.2, 1.1, 2.0, -1.55, 0, 256, true).material.transparent = true;
  }

  // ================================================================ 8. a London park bench (July 2007)
  // Local (G.park): the bench at the origin facing +z (you sit at x -0.42, the boy at x +0.5); plane trees, a gravel path
  // in front, the iron bin, the lamp post (x -1.7, z 1.2), the railings and the road behind (z -9) with a red double-decker
  const PKS = {}; const PW = (x, y, z) => W3('park', x, y, z);
  { const g = G.park;
    g.add(flat(120, 120, toonMat('#ffffff', { map: rtex(64, 64, concreteDraw('#b4ae62', 11), 50, 50) }), 0, 0, 0));
    g.add(flat(40, 2.4, toonMat('#ffffff', { map: rtex(64, 64, concreteDraw('#d8c8a0', 12), 16, 1) }), 0, 0.008, 1.7));
    // the bench: cast-iron ends, wooden slats
    { const b = new THREE.Group(); g.add(b); PKS.bench = b; for (const x of [-1.05, 1.05]) { b.add(box(0.07, 0.45, 0.5, '#1e2a22', x, 0.22, 0.0, 0.004)); b.add(box(0.07, 0.55, 0.08, '#1e2a22', x, 0.72, -0.24, 0.004)); b.add(box(0.07, 0.06, 0.45, '#1e2a22', x, 0.62, 0.0, 0.003)); }
      for (let i = 0; i < 4; i++) b.add(box(2.3, 0.035, 0.1, '#9a6a3a', 0, 0.45, -0.18 + i * 0.12, 0.003)); for (let i = 0; i < 3; i++) { const s = box(2.3, 0.1, 0.03, '#9a6a3a', 0, 0.62 + i * 0.13, -0.26 - i * 0.02, 0.003); s.rotation.x = -0.15; b.add(s); } }
    // plane trees: mottled trunks, big canopies
    const bark = toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#9a9a7a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { c.fillStyle = ['#c8c4a0', '#6a6a4a', '#b0aa80'][i % 3]; c.beginPath(); c.ellipse(hash(i, 1) * W, hash(i, 2) * H, 4 + 6 * hash(i, 3), 3 + 4 * hash(i, 4), 0, 0, 7); c.fill(); } }, 2, 3) });
    for (const [x, z, s] of [[-3.2, -2.5, 1.1], [3.4, -3.2, 1.2], [-7, 1.5, 1.0], [7.5, 0.5, 1.15], [-1, -8, 1.3], [11, -6, 1.2], [-12, -5, 1.2]]) { const tr = new THREE.Group(); tr.position.set(x, 0, z); tr.scale.setScalar(s); g.add(tr); tr.add(cylM(0.28, 0.38, 4.4, bark, 0, 2.2, 0, 0.01, 12));
      for (let k = 0; k < 6; k++) tr.add(ball(1.5 + 0.6 * hash(k, x), k % 2 ? '#5a7a3a' : '#4a6a30', Math.cos(k * 1.3) * 1.4, 5.0 + 0.8 * hash(k, z), Math.sin(k * 1.3) * 1.2, 0.02, 12)); }
    // the iron bin, the lamp post (the foreground pass in «knew»)
    { const bn = new THREE.Group(); bn.position.set(1.55, 0, 0.25); g.add(bn); bn.add(cylM(0.24, 0.2, 0.8, '#1e2a22', 0, 0.4, 0, 0.006, 16)); bn.add(cylM(0.26, 0.26, 0.06, '#c8a040', 0, 0.62, 0, 0.002, 16)); }
    PKS.lampP = new THREE.Group(); PKS.lampP.position.set(-1.7, 0, 1.2); g.add(PKS.lampP); PKS.lampP.add(cylM(0.08, 0.12, 3.6, '#1e2420', 0, 1.8, 0, 0.004, 12)); PKS.lampP.add(cylM(0.16, 0.16, 0.25, '#1e2420', 0, 0.12, 0, 0.003, 12)); PKS.lampP.add(rbox(0.32, 0.45, 0.32, 0.05, '#e8e0c8', 0, 3.85, 0, 0.004)); PKS.lampP.add(cylM(0.05, 0.22, 0.14, '#1e2420', 0, 4.12, 0, 0.003, 12));
    // the railings and the road with the bus behind; the terraces beyond
    for (let x = -30; x <= 30; x += 0.25) g.add(box(0.025, 1.1, 0.025, '#1a1e1a', x, 0.55, -9, 0)); g.add(box(60, 0.04, 0.04, '#1a1e1a', 0, 1.05, -9, 0)); g.add(flat(80, 8, '#4a4c50', 0, 0.01, -14));
    PKS.bus = new THREE.Group(); g.add(PKS.bus); { const bs = PKS.bus; bs.add(rbox(9.5, 4.2, 2.5, 0.25, '#d8202a', 0, 2.3, 0, 0.012)); for (const y of [1.9, 3.5]) bs.add(box(8.8, 0.8, 2.52, '#2a3440', 0, y, 0, 0.004)); bs.add(box(9.52, 0.12, 2.54, '#f0e8d8', 0, 2.75, 0, 0.002)); for (const x of [-3.2, 3.2]) { const w = mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.56, 16), toonMat('#1a1a1a')); w.rotation.x = PI / 2; w.position.set(x, 0.5, 0); bs.add(outline(w, 0.01)); } }
    for (let i = 0; i < 9; i++) { const x = -32 + i * 8, h = 12 + 3 * hash(i, 2); g.add(box(7.8, h, 4, ['#d8c8a8', '#c8b898', '#e0d4b8'][i % 3], x, h / 2, -22, 0.01)); for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) g.add(box(0.9, 1.4, 0.04, '#3a4458', x - 2.7 + k * 1.8, 3 + r * 3.4, -19.98, 0)); }
    g.add(plane(240, 90, skyMat('#7ab0e0', '#e4f0f4', (c, W, H) => { for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(hash(i, 1) * W, H * (0.1 + 0.35 * hash(i, 2)), 14 + 10 * hash(i, 3), 4 + 3 * hash(i, 4), 0, 0, 7); c.fill(); } }), 0, 30, -60));
    // pigeons on the path (they peck: animated in the shots)
    PKS.pigeons = []; for (let i = 0; i < 5; i++) { const p = new THREE.Group(); p.position.set(-2.2 + i * 1.05 + 0.3 * hash(i, 1), 0, 1.4 + 0.9 * hash(i, 2)); p.rotation.y = hash(i, 3) * 6; g.add(p);
      const bd = ball(0.11, '#8a8e9a', 0, 0.13, 0, 0.004, 12); bd.scale.set(0.8, 0.8, 1.3); p.add(bd); const hd = new THREE.Group(); hd.position.set(0, 0.24, 0.1); p.add(hd); hd.add(ball(0.06, '#6a7088', 0, 0, 0, 0.003, 10)); hd.add(cylM(0.012, 0.001, 0.05, '#e8c070', 0, -0.005, 0.07, 0.001, 6)).children; hd.children[1].rotation.x = PI / 2;
      p.add(ball(0.04, '#5a8a6a', 0, 0.2, 0.06, 0.0, 8)); for (const s of [-1, 1]) p.add(box(0.015, 0.08, 0.015, '#d86a6a', s * 0.04, 0.04, 0, 0)); PKS.pigeons.push({ p, hd, i }); }
  }
  const pigeons = (t) => { for (const { p, hd, i } of PKS.pigeons) { if (!p.userData.p0) p.userData.p0 = p.position.clone(); p.position.copy(p.userData.p0); const k = Math.max(0, Math.sin(t * (3 + i) + i * 2)); hd.position.set(0, 0.24 - 0.12 * k, 0.1 + 0.08 * k); } };
  // the park alive: pigeons pecking, plane leaves drifting down, a passer-by reading his newspaper (o.ped: [t0, x0, x1, z])
  const NEWS = prop(new THREE.Group()); NEWS.add(box(0.42, 0.3, 0.01, toonMat('#ffffff', { map: tex(96, 72, (c, W, H) => { c.fillStyle = '#ecebe4'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2a2a'; c.fillRect(6, 6, W - 12, 12); c.fillStyle = 'rgba(40,40,40,0.5)'; for (let y = 24; y < H - 4; y += 6) { c.fillRect(6, y, W / 2 - 10, 3); c.fillRect(W / 2 + 4, y, W / 2 - 10, 3); } }) }), 0, 0, 0, 0.002));
  const parkLife = (t, o = {}) => { pigeons(t);
    for (let i = 0; i < (o.leaves ?? 6); i++) { const ph = (t * 0.16 + hash(i, 31)) % 1, C = o.leafC || PW(-0.2, 1.6, 0.3); spr('leaf', C.clone().add(V((hash(i, 32) - 0.5) * (o.lx ?? 3) + 0.25 * Math.sin(t * 1.7 + i * 2), 1.2 - 2.8 * ph, (hash(i, 33) - 0.5) * 1.6)), 0.1, { rot: t * (1.5 + hash(i, 34)) + i, op: 0.95 }); }
    if (o.ped) { const [t0, x0, x1, z] = o.ped, x = x0 + (x1 - x0) * clamp01((t - t0) / 6); guy(t1, t, 'park', x, z, { yaw: x1 > x0 ? PI / 2 : -PI / 2, walk: 1, pose: 'idle', expr: 'neutral', mouth: 0, look: [0, -0.4], headPitch: 0.2 });
      t1.root.updateMatrixWorld(true); const P = front(t1, 0.45, 0, -0.55); place(NEWS, P, t1.root.rotation.y, { rx: -0.3 }); for (const s of [-1, 1]) blendReach(t1, s, P.clone().add(rightOf(t1.root).multiplyScalar(-s * 0.19)), 1, { pole: [s, -1, 0] }); } };
  // a thin lamp post swept across the foreground (the «|» pass into the park): u 0..1 across the frame
  const POST = prop(new THREE.Group()); POST.add(cylM(0.045, 0.06, 4.2, '#1e2a22', 0, 2.1, 0, 0.004, 10)); POST.add(box(0.2, 0.3, 0.2, '#1e2a22', 0, 4.3, 0, 0.004));
  const busAt = (t, t0, x0 = -40, v = 7) => { PKS.bus.position.set(x0 + (t - t0) * v, 0, -14); };

  // ================================================================ block 3: the kitchen, the bookshop, the page, the park
  const lay = (p, P, yaw = 0, o = {}) => { p.visible = true; p.position.copy(P); p.rotation.set(-PI / 2, 0, PI + yaw); p.scale.setScalar(o.s ?? 1); return p; };
  const YK = [-0.7, -1.18];
  const youKit = (t, o = {}) => guy(you07, t, 'kitchen', YK[0], YK[1], Object.assign({ y: seatY(you07, 0.48), sit: 1, yaw: 0, pose: 'idle', expr: 'neutral', mouth: 0 }, o));
  // the life of the kitchen: the kettle and the mug steaming, the rain on the window (big, bright drops), the radio's green light
  const kitLife = (t) => { steam(t, KW(2.03, 1.24, -1.25), { n: 4, h: 0.4, s: 0.13 }); steam(t, KI.mug(), { n: 3, h: 0.32, s: 0.1 }); rainAt(t, KW(-1.1, 1.6, -2.4), { n: 34, sx: 1.6, sy: 1.4, sz: 0.2, op: 0.9, s: 0.22 }); for (let i = 0; i < 9; i++) { const ph = (t * 0.35 + hash(i, 4)) % 1; spr('drop', KW(-1.75 + 1.3 * hash(i, 5), 2.05 - 1.0 * ph, -2.0), 0.08, { op: 0.9 }); }
    dim(KI.radio.children[KI.radio.children.length - 2], 0.75 + 0.25 * Math.sin(t * 5.3)); };
  // the packed holdall waits on a chair by the door
  const bagByDoor = () => { place(KI.bag, KW(-2.1, 0.5, -0.42), PI / 2 + 0.2); };

  // ---------------------------------------------------------------- quit! (31.28 - 33.14): the kitchen at night, the rain
  // a wide shot: you push the thick script binder away across the oilcloth and rub your forehead; the packed holdall waits
  const PUSH = 32.0;
  shots.quit = { set: 'kitchen', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => headW(you07),
    cam: cam(() => aim(KW(-0.95, 1.3, -0.9), { d: 4.5, az: 0.36, el: 0.14, fov: 46, sx: 0.6, sy: 0.46 })),
    act: (c) => { const t = c.t, P0 = c.mark('carpeta', PUSH), pu = sstep(P0 - 0.12, P0 + 0.25, t), rub = sstep(32.35, 32.6, t);
      youKit(t, { expr: [[31.28, 'tired'], [P0, 'angry'], [32.4, 'tired']], at: t < 32.3 ? KW(-0.7, 0.8, -0.6) : KW(-0.7, 0.8, -0.2), headPitch: 0.15 + 0.15 * rub, lean: 0.12 * (1 - pu) + 0.05 });
      const B = KW(lerp(-0.72, -0.2, pu), 0.77, lerp(-0.72, -0.28, pu)); place(KI.binder, B, 0.3 * pu);
      if (t < 32.4) for (const s of [-1, 1]) blendReach(you07, s, B.clone().add(V(s * -0.16, 0.14, -0.15)), sstep(31.4, 31.7, t) * (1 - sstep(32.3, 32.45, t)), { pole: [s, -0.6, 0] });
      if (rub > 0) { const a = sideOf(you07, -1), w = 0.04 * Math.sin(t * 9); blendReach(you07, -1, front(you07, 0.45, -0.02 + w, 0.18), rub, { toFace: true, pole: [-1, -1, 0] }); }
      if (t > P0 && t < P0 + 0.35) for (let i = 0; i < 3; i++) spr('dust', B.clone().add(V(-0.25 - 0.12 * i, 0.02, -0.2 - 0.1 * i)), 0.12 * (1 - (t - P0) / 0.35), { op: 0.5 });
      lay(DY, KW(-1.12, 0.795, -0.68), 0.2); DY.userData.open(0); bagByDoor(); kitLife(t); },
  };

  // ---------------------------------------------------------------- stay (33.14 - 36.59): the diary
  // from above the table (over your shoulder) you open the black diary and write «Llévalo hasta el final: es tu historia»;
  // the camera cranes down to a low angle: you snap it shut, take the binder back, nudge the holdall away with your foot
  const DOPEN = 33.2, WR = 34.1, WR1 = 35.8, DSHUT = 36.25, BAG = 36.45;
  const LINES1 = [{ s: 'Llévalo', x: 204, y: 60, size: 46 }, { s: 'hasta el', x: 204, y: 104, size: 46 }, { s: 'final:', x: 208, y: 148, size: 46 }, { s: 'es tu', x: 206, y: 196, size: 44, col: '#8a1a1a' }, { s: 'historia.', x: 200, y: 240, size: 41, col: '#8a1a1a' }];
  // where the pen tip is on the spread (canvas px → world) when a fraction u of LINES1 is written
  const penAt = (DP, u) => { const tot = LINES1.reduce((a, l) => a + l.s.length, 0); let left = u * tot, L = LINES1[0], lu = 0; for (const l of LINES1) { L = l; if (left <= l.s.length) { lu = left / l.s.length; break; } left -= l.s.length; lu = 1; }
    const px = L.x + lu * L.s.length * L.size * 0.47, py = L.y - 4 - lu * L.s.length * L.size * 0.47 * 0.04; return DP.clone().add(V(-(px / 384 - 0.5) * 0.58, 0.035, -(py / 256 - 0.5) * 0.4)); };
  // the page from straight above (the top of the page up), then a cut in the action at 35.0 to a frontal low angle
  const STAYCUT = 35.0;
  shots.stay = { set: 'kitchen', dof: 'auto', hand: 0.003, cap: 0.72, focus: (c) => c.t < STAYCUT ? KW(-0.72, 0.8, -0.5) : headW(you07), get motionBlur() { return Math.abs(NOW - STAYCUT) < 0.12 ? 0.0001 : 0.01; },
    cam: cam((c) => { if (c.t < STAYCUT) { const z = lerp(-0.6, -0.58, c.u); return { pos: KW(-0.72, 2.16, z), look: KW(-0.72, 0.79, -0.47), fov: 50, roll: 0 }; } return aim(KW(-0.7, 1.45, -1.16), { d: 2.7, az: 0.22, el: -0.26, fov: 44, sx: 0.5, sy: 0.42 }); }),
    act: (c) => { const t = c.t, O0 = c.mark('diarioabre', DOPEN), W0 = c.mark('escribe', WR), S0 = c.mark('diariocierra', DSHUT), B0 = c.mark('bolsa', BAG), op = sstep(O0 - 0.05, O0 + 0.25, t) * (1 - sstep(S0 - 0.12, S0, t)), wu = clamp01((t - W0) / (WR1 - W0)), grab = sstep(36.3, 36.5, t);
      youKit(t, { expr: [[33.14, 'tired'], [34.0, 'neutral'], [35.4, 'smirk'], [S0, 'happy']], at: t < STAYCUT ? KW(-0.72, 0.8, -0.5) : t < 35.6 ? KW(-0.72, 1.15, -0.5) : 'cam', headPitch: t < STAYCUT ? 0.3 : 0, lean: t < 35.6 ? -0.06 : 0.0, react: [[S0, 'nod', { k: 0.6 }]] });
      const DP = KW(-0.72, 0.795, -0.5); lay(DY, DP, 0); DY.userData.open(op); DY.userData.deco.visible = true; diaryDraw('w' + Math.round(wu * 60), LINES1, wu);
      // the pen in your right hand travelling along the line
      if (t > 33.7 && t < S0) { const P = penAt(DP, wu).add(V(0, 0.01 * Math.abs(Math.sin(t * 25)), 0));
        blendReach(you07, -1, P.clone().add(V(-0.03, 0.1, -0.07)), sstep(33.7, 34.0, t), { pole: [-1, -1, -0.2] }); you07.root.updateMatrixWorld(true); const Hh = handOf(you07, -1);
        ST.pen.visible = true; ST.pen.position.copy(P); ST.pen.quaternion.setFromUnitVectors(V(0, 1, 0), Hh.sub(P).normalize()); }
      if (t < 33.7) blendReach(you07, 1, DP.clone().add(V(-0.1, 0.1, 0.05)), sstep(33.0, 33.15, t), { pole: [1, -1, 0] });
      if (t > S0 - 0.2 && t < S0 + 0.1) blendReach(you07, 1, DP.clone().add(V(-0.05, 0.12 - 0.08 * sstep(S0 - 0.12, S0, t), 0.02)), 1, { pole: [1, -1, 0] });
      // the binder: back into your hands, up against your chest
      const BB = KW(-0.2, 0.77, -0.28); if (grab <= 0) place(KI.binder, BB, 0.3); else { const H2 = front(you07, 0.42, 0, -0.75); place(KI.binder, BB.clone().lerp(H2, grab), 0.3 * (1 - grab), { rx: -1.2 * grab }); for (const s of [-1, 1]) blendReach(you07, s, KI.binder.position.clone().add(V(s * -0.2, 0.0, 0.05)), grab, { pole: [s, -0.6, 0] }); }
      // («bolsa»: the binder lands against your chest, a rustle and a thud); the holdall stays by the door
      bagByDoor(); if (t > B0 && t < B0 + 0.3) puff(t, front(you07, 0.5, 0, -0.75), B0, { n: 5, r: 0.2, s: 0.15, op: 0.35, dur: 0.3 });
      if (t > S0 && t < S0 + 0.2) c.shake = 0.002; kitLife(t); },
  };

  // ---------------------------------------------------------------- book! (36.59 - 38.83): the bookshop at midnight
  // from the street, a crane in through the door: the clock ticks to midnight; at «sale» the minute hand jumps to 00:01,
  // confetti, the pyjama queue cheers with torches up, the booksellers slit the boxes open
  const TICK = [36.75, 37.0, 37.2], BOOM = 37.36, CUTB = 37.7, CONF = 37.38;
  const QUEUE = [[r1, -0.5, -1.9, 0.3], [r2, -0.8, -1.2, 0.5], [r3, 0.4, -0.9, -0.2], [r4, 0.7, -1.8, -0.3], [r5, -0.3, -0.6, 0.4]];
  const TOR = [prop(new THREE.Group()), prop(new THREE.Group())]; for (const tr of TOR) { tr.add(cylM(0.03, 0.035, 0.18, '#3a5aa8', 0, 0, 0, 0.002, 10)); tr.add(cylM(0.04, 0.03, 0.04, '#d8d8d8', 0, 0.1, 0, 0.002, 10)); }
  const RB = [0, 1, 2, 3, 4].map(() => mkBook());
  const STOOL = prop(new THREE.Group()); STOOL.add(cylM(0.24, 0.22, 0.05, '#8a5a32', 0, 0.4, 0, 0.004, 16)); for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + 0.4; const lg = tube(V(0.16 * Math.cos(a), 0.4, 0.16 * Math.sin(a)), V(0.22 * Math.cos(a), 0, 0.22 * Math.sin(a)), 0.02, '#6a4228', 0.002, 5); STOOL.add(lg); }
  const confetti = (t, t0, C, o = {}) => { if (t < t0) return; const a = t - t0; for (let i = 0; i < (o.n ?? 70); i++) { const ph = a * (0.5 + 0.4 * hash(i, 1)); if (ph > 1.6) continue; spr(['confA', 'confB', 'confC'][i % 3], C.clone().add(V((hash(i, 2) - 0.5) * (o.sx ?? 6) + 0.2 * Math.sin(a * 3 + i), (o.h ?? 2.2) - ph * 2.2 + 0.3 * hash(i, 3), (hash(i, 4) - 0.5) * (o.sz ?? 4))), 0.09, { rot: a * 6 + i, op: 0.95 }); } };
  shots.book = { set: 'shop', dof: 'auto', hand: 0.004, cap: 0.72, motionBlur: 0.012, focus: () => SH(0, 1.6, -2.6),
    cam: cam((c) => { const u = smooth(c.u); return { pos: SH(lerp(0.15, 0.1, u), lerp(1.6, 1.45, u), lerp(8.2, 2.2, u)), look: SH(0, lerp(1.72, 1.55, u), lerp(-3.0, -3.9, u)), fov: lerp(44, 52, u), roll: 0 }; }),
    act: (c) => { const t = c.t; for (const x of TICK) c.mark('cuenta', x); const B0 = c.mark('campanada', BOOM), K0 = c.mark('cajas', CUTB), C0 = c.mark('confeti', CONF);
      const ss = t < TICK[0] ? 57 : t < TICK[1] ? 58 : t < TICK[2] ? 59 : 60; SHP.setClock(ss >= 60 ? 0 : 23, ss >= 60 ? (t >= B0 ? 1 : 0) : 59, ss % 60);
      const ch = t > B0;
      QUEUE.forEach(([r, x, z, yw], i) => { guy(r, t, 'shop', x, z, { yaw: PI - yw, pose: ch ? 'cheer' : (i % 2 ? 'hold' : 'idle'), expr: ch ? 'happy' : 'neutral', mouth: ch ? 'babble' : 0, at: ch ? SH(0, 2.45, -3.9) : SH(0, 2.45, -3.9), react: ch ? [[B0 + 0.04 * i, 'cheer', { k: 0.8 }]] : null }); });
      for (const [k, i] of [[0, 1], [1, 3]]) { const r = QUEUE[i][0]; inHand(r, -1, TOR[k], { rot: [t > B0 ? -2.6 : -1.2, 0, 0] }); const P = TOR[k].localToWorld(V(0, 0.14, 0)); spr('glow', P, t > B0 ? 0.5 : 0.25, { add: true, op: 0.8, col: '#fff4c8' }); }
      // the booksellers slit the boxes
      for (const [b, x] of (t < 37.9 ? [[bs1, -0.55], [bs2, 0.7]] : [[bs1, -0.55]])) { guy(b, t, 'shop', x, -3.4, { yaw: 0, pose: t > B0 ? 'cheer' : 'idle', expr: t > B0 ? 'happy' : 'neutral', at: SH(x * 0.3, 1.2, -2.8), mouth: 0 });
        const sl = sstep(K0 - 0.1, K0 + 0.15, t), P = SH(x - 0.2 + 0.4 * sl, 1.5 - 0.08 * Math.sin(PI * sl), -2.8); if (t > CUTB - 0.35) blendReach(b, -1, P, sstep(CUTB - 0.35, CUTB - 0.15, t), { pole: [-1, -1, 0] }); }
      for (const [i, { fl }] of SHP.boxes.entries()) { const o = sstep(K0 + 0.05 * i, K0 + 0.25 + 0.05 * i, t); for (const [h, s] of fl) h.rotation.x = s * 1.9 * o; }
      if (t > K0 - 0.05 && t < K0 + 0.4) for (const x of [-0.55, 0.7]) sparkle(c, SH(x, 1.5, -2.8), K0, { n: 6, r: 0.25, s: 0.1, dur: 0.4 });
      // a bookseller up on a stool lifts the first blue «7» over the queue (a flash), a reader turns round shouting
      { const up = sstep(37.9, 38.15, t); STOOL.visible = true; STOOL.position.copy(SH(0.05, 0, -3.3)); STOOL.rotation.set(0, 0, 0);
        guy(bs2, t, 'shop', 0.05, -3.3, { y: 0.42, yaw: 0, pose: up > 0.5 ? 'cheer' : 'idle', expr: up > 0.3 ? 'happy' : 'neutral', mouth: up > 0.3 ? 'babble' : 0, at: 'cam' });
        if (up > 0) { const P = headW(bs2).add(V(0, lerp(0.2, 0.78, up), 0.1)); place(BK2, P.clone().add(V(-0.2, 0, 0)), 0, { s: 1.3 }); BK2.userData.open(0); for (const s of [-1, 1]) blendReach(bs2, s, P.clone().add(V(s * 0.16, -0.12, 0.02)), up, { pole: [s, -1, 0] });
          if (t > 38.12 && t < 38.6) { spr('glow', P.clone().add(V(0, 0, 0.1)), 1.3 * popK(t, 38.12, 0.15), { add: true, op: 0.7, col: '#fff4c8' }); if (t < 38.3) c.flash = Math.max(c.flash || 0, 0.18 * (1 - (t - 38.12) / 0.18)); } } }
      { const r = QUEUE[2][0], tu = sstep(38.15, 38.4, t); if (tu > 0) { guy(r, t, 'shop', QUEUE[2][1], QUEUE[2][2], { yaw: lerp(PI - QUEUE[2][3], 0.15, tu), pose: 'cheer', expr: 'happy', mouth: 0.95, at: 'cam' }); if (t > 38.3) spr('excl', headW(r).add(V(0.25, 0.6, 0)), 0.3 * popK(t, 38.3, 0.2), { top: true }); } }
      confetti(t, C0, SH(0, 1.0, -1.2), { n: 90, sx: 6, sz: 4, h: 2.6 });
      if (t > B0 && t < B0 + 0.4) { c.flash = 0.25 * (1 - (t - B0) / 0.4); }
      for (const [i, b] of SHP.bulbs.entries()) dim(b, 0.7 + 0.3 * Math.sin(t * 6 + i * 1.7)); },
  };

  // ---------------------------------------------------------------- readers (38.83 - 40.93): reading on the boxes, at floor level
  // a low track along the readers on the floor of the shop, torches on the pages; one by one they freeze, mouths open,
  // and a drawn frost climbs up their arms
  const ICE = [40.15, 40.4, 40.65];
  // each reader sits on a stack of the delivery boxes: low in front, higher at the back, so the heads stagger up the frame
  const SEATS = [[r2, -1.0, -2.6, 0.3, 1.15], [r4, 0.55, -1.0, -0.3, 0.45], [r1, -0.5, -0.3, 0.2, 0.35], [r3, 0.05, -1.9, 0.05, 1.05], [r5, 0.75, -2.5, -0.25, 0.85]];
  const RBX = SEATS.map(() => { const g = prop(new THREE.Group()); g.add(box(0.56, 1, 0.46, '#b88a58', 0, 0.5, 0, 0.004)); g.add(box(0.57, 0.012, 0.09, '#e0d0a8', 0, 1.0, 0, 0.001)); for (const y of [0.33, 0.66]) g.add(box(0.565, 0.008, 0.465, '#8a6438', 0, y, 0, 0)); return g; });
  shots.readers = { set: 'shop', dof: 'auto', hand: 0.004, cap: 0.72, focus: (c) => headW(c.t < ICE[0] + 0.15 ? r4 : c.t < ICE[1] + 0.15 ? r1 : r3),
    cam: cam((c) => { const u = smooth(c.u), dx = lerp(0.0, -0.18, u); return { pos: SH(0.05 + dx, 1.6, 3.0), look: SH(-0.05 + dx, 1.0, -1.2), fov: 54, roll: 0 }; }),
    act: (c) => { const t = c.t; const I = ICE.map((x) => c.mark('hielo', x));
      SEATS.forEach(([r, x, z, yw, h], i) => { const fz = i >= 1 && i <= 3 ? I[i - 1] : 99, f = t > fz, ky = r.root.userData.s0 || 1;
        RBX[i].visible = true; RBX[i].position.copy(SH(x, 0, z)).addScaledVector(V(Math.sin(yw), 0, Math.cos(yw)), -0.06); RBX[i].rotation.set(0, yw, 0); RBX[i].scale.set(1, h, 1);
        guy(r, t, 'shop', x, z, { y: seatY(r, h), sit: 1, yaw: yw, pose: 'idle', expr: f ? 'shock' : (i % 2 ? 'neutral' : 'smirk'), mouth: f ? 0.95 : 0, at: f ? 'cam' : null, look: f ? undefined : [0, -0.6], headPitch: f ? -0.05 : 0.3, react: f ? [[fz, 'take', { k: 0.7 }]] : null });
        const BKp = front(r, 0.42, 0, -0.72); RB[i].visible = true; RB[i].position.copy(BKp); RB[i].quaternion.copy(r.root.getWorldQuaternion(tmpQ)); RB[i].rotateY(PI); RB[i].rotateX(-0.75); RB[i].userData.open(1); RB[i].scale.setScalar(r.root.scale.x * 0.9);
        for (const s of [-1, 1]) blendReach(r, s, BKp.clone().add(rightOf(r.root).multiplyScalar(-s * 0.17 * r.root.scale.x)), 1, { pole: [s, -1, 0] });
        spr('glow', BKp.clone().add(V(0, 0.08, 0)), 0.55 * r.root.scale.x, { add: true, op: 0.55, col: '#fff0c0' }); spr('glow', headW(r), 0.9 * r.root.scale.x, { add: true, op: 0.12, col: '#ffe0a0' });
        if (f) { const k = clamp01((t - fz) / 0.35); for (const s of [-1, 1]) { const a = sideOf(r, s); r.root.updateMatrixWorld(true); const S0 = a.sh.getWorldPosition(V()), Hd = handOf(r, s); for (let j = 0; j < 4; j++) { const q = j / 3; if (q > k) continue; spr('frost', Hd.clone().lerp(S0, q), 0.32 * r.root.scale.x, { op: 0.95, rot: j + s }); } }
          for (const s of [-1, 1]) spr('frost', headW(r).add(rightOf(r.root).multiplyScalar(s * 0.4 * r.root.scale.x)).add(V(0, -0.3 * r.root.scale.x, 0)), 0.4 * popK(t, fz + 0.15, 0.2) * r.root.scale.x, { op: 0.9 }); } });
      SHP.floorConf.visible = true; SHP.setClock(0, 9, 0); for (const { fl } of SHP.boxes) for (const [h, s] of fl) h.rotation.x = s * 1.9; },
  };

  // ---------------------------------------------------------------- lily^ (40.93 - 44.61): the page becomes an ink-and-wash plate
  // a push down the page: the professor (our design, in ink) opens a locket with a sepia photo and looks at it tenderly;
  // «LILY» tag on «madre»; on «siempre» he closes it slowly; «EL MALO» is crossed out in red and «siempre» is written by hand
  const LOPEN = 41.6, LSHUT = 43.5;
  shots.lily = { set: 'page', dof: 'auto', hand: 0.002, cap: 0.72, focus: (c) => c.t < 41.35 ? PGW(0.15, 5.1, -1.6) : headW(prof),
    // on the professor from the first frame (face above, the locket at the chest); a push to the photo by «madre»
    cam: cam((c) => { const t = c.t, L = front(prof, 0.66, 0.04, -0.56), a = smooth(sstep(40.95, 42.36, t));
      return mixCam(aim(L.clone().add(V(0, 0.42, 0)), { d: 3.6, az: 0.22, el: -0.04, fov: 40, sx: 0.5, sy: 0.4 }), aim(L, { d: 2.15, az: 0.2, el: -0.06, fov: 40, sx: 0.5, sy: 0.6 }), a); }),
    act: (c) => { const t = c.t, O0 = c.mark('guardapelo', LOPEN), S0 = c.mark('guardacierra', LSHUT), T0 = c.mark('tachon', 43.9), W0 = c.mark('siempre', 43.97), op = sstep(O0 - 0.1, O0 + 0.25, t) * (1 - sstep(S0 - 0.25, S0 + 0.05, t)), heart = sstep(S0 + 0.1, S0 + 0.45, t);
      profAt(t, 0, 0, { set: 'page', yaw: 0.12, pose: 'idle', expr: [[40.93, 'neutral'], [O0 + 0.1, 'sad'], [42.9, 'happy'], [S0, 'sad']], at: t < O0 ? null : LK.position.clone(), look: t < O0 ? [0, -0.4] : undefined, arch: 0.15, browLift: 6, headPitch: 0.22, headRoll: 0.06, lean: 0.06 });
      for (const v of PR.vest) v.m.color.set(v.lily); 
      const LP = front(prof, 0.66, 0.04, -0.56).lerp(front(prof, 0.32, 0.12, -0.85), heart); LK.visible = true; LK.position.copy(LP); LK.quaternion.copy(prof.root.getWorldQuaternion(tmpQ)); LK.rotateX(-0.35 + 0.35 * heart); LK.scale.setScalar(1.65); LK.userData.open(op);
      blendReach(prof, 1, LP.clone().add(V(0.02, -0.1, 0.02)), 1, { pole: [1, -1, 0] }); blendReach(prof, -1, LP.clone().add(V(-0.1, 0.02, 0.04)), (t > O0 - 0.3 && t < O0 + 0.3) || (t > S0 - 0.35 && t < S0 + 0.1) ? 1 : heart, { pole: [-1, -1, 0] });
      if (t > O0 && t < O0 + 0.5) sparkle(c, LP.clone().add(V(0, 0.05, 0.05)), O0, { n: 6, r: 0.15, s: 0.07, add: true, dur: 0.5 }); },
  };

  // ---------------------------------------------------------------- knew| (44.61 - 46.22): the park bench, summer 2007
  // a lamp post crosses the foreground; you (blue linen jacket) shut the book with a knowing smile and tap your temple twice
  const SHUT = 44.8, TAP2 = [45.85, 46.02];
  const youBench = (t, o = {}) => guy(you07, t, 'park', -0.42, 0.02, Object.assign({ y: seatY(you07, 0.47), sit: 1, yaw: 0, pose: 'idle', expr: 'neutral', mouth: 0 }, o));
  const bookLap = (c, B, open, o = {}) => { const P = front(c, o.f ?? 0.42, o.r ?? 0, o.dy ?? -0.78); B.visible = true; B.position.copy(P); B.quaternion.copy(c.root.getWorldQuaternion(tmpQ)); B.rotateX(-(o.tilt ?? 0.9)); B.rotateY(-PI / 2); B.userData.open(open); B.scale.setScalar(c.root.scale.x * (o.s ?? 0.95)); return P; };
  const KNC = { pos: PW(-2.2, 1.55, 3.3), look: PW(-0.48, 1.22, 0), fov: 40, roll: 0 };
  shots.knew = { set: 'park', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => headW(you07),
    cam: cam(() => KNC),
    act: (c) => { const t = c.t; const PA = c.mark('pase2', 44.66); const S0 = c.mark('librocierra', SHUT), T = TAP2.map((x) => c.mark('sien2', x)), sh = sstep(S0 - 0.15, S0, t);
      { const u = (t - 44.58) / 0.16; if (u > 0 && u < 1) { const f = KNC.look.clone().sub(KNC.pos).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(); place(POST, KNC.pos.clone().addScaledVector(f, 1.3).addScaledVector(r, lerp(0.55, -0.55, u)).add(V(0, -1.55, 0)), 0); } }
      youBench(t, { expr: [[44.61, 'shock'], [S0 + 0.1, 'smirk']], at: t < S0 ? null : 'cam', look: t < S0 ? [0, -0.6] : undefined, headPitch: t < S0 ? 0.25 : 0, react: [[S0, 'nod', { k: 0.5 }]] });
      const P = bookLap(you07, BK1, 1 - sh); for (const s of [-1, 1]) if (!(s < 0 && t > 45.6)) blendReach(you07, s, P.clone().add(rightOf(you07.root).multiplyScalar(-s * 0.2 * (1 - 0.5 * sh))), 1, { pole: [s, -1, 0] });
      if (t > 45.6) tapTemple(you07, -1, t, t < T[1] - 0.05 ? T[0] : T[1], sstep(45.6, 45.78, t));
      if (t > S0 && t < S0 + 0.3) puff(t, P.clone().add(V(0, 0.05, 0.1)), S0, { n: 6, r: 0.25, s: 0.18, op: 0.45 });
      parkLife(t, { ped: [44.0, 2.2, -2.6, -3.2] }); busAt(t, 44.6, -24, 8); },
  };

  // ================================================================ block 4: the bench, the diary, the loop
  const KIDB = [0.5, 0.04];
  const kidBench = (t, o = {}) => guy(pk, t, 'park', KIDB[0], KIDB[1], Object.assign({ y: seatY(pk, 0.47), sit: 1, yaw: 0, pose: 'idle', expr: 'neutral', mouth: 0 }, o));
  // a book held open in front of the reader (spread facing him, top tilted away); returns its centre
  const bookRead = (c, B, o = {}) => { const P = front(c, o.f ?? 0.5, o.r ?? 0, o.dy ?? -0.72); B.visible = true; B.position.copy(P); B.quaternion.copy(c.root.getWorldQuaternion(tmpQ)); B.rotateY(PI); B.rotateX(-(o.tilt ?? 0.7)); B.userData.open(o.open ?? 1); B.scale.setScalar(c.root.scale.x * (o.s ?? 0.95));
    if (o.hands !== false) for (const s of [-1, 1]) blendReach(c, s, P.clone().add(rightOf(c.root).multiplyScalar(-s * 0.26 * c.root.scale.x)), o.k ?? 1, { pole: [s, -1, 0] }); return P; };
  // the diary page drawings: «Snape muere como un héroe…», the professor doodle saluting with his ruler (a), the grown-up
  // boy with the baby and the little sign (b 0..1)
  const LINES2 = [{ s: 'Snape muere', x: 20, y: 70, size: 30 }, { s: 'como un héroe...', x: 24, y: 112, size: 30, col: '#8a1a1a' }];
  const doodle = (a, b) => (c, W, H) => { c.save(); c.lineWidth = 3; c.strokeStyle = '#1a2a5a'; c.lineCap = 'round';
    // the professor: big head, slicked hair, goatee, tweed coat with short tails, the ruler up (a: salute 0..1)
    const x = W * 0.73, y = H * 0.5; c.fillStyle = '#f4ecd6'; c.beginPath(); c.arc(x, y - 30, 26, 0, 7); c.stroke(); c.fillStyle = '#1a2a5a'; c.beginPath(); c.arc(x, y - 34, 26, PI * 1.05, PI * 1.95); c.fill();
    c.beginPath(); c.moveTo(x - 6, y - 12); c.lineTo(x, y - 4); c.lineTo(x + 6, y - 12); c.stroke(); c.beginPath(); c.moveTo(x - 12, y - 32); c.lineTo(x - 5, y - 30); c.moveTo(x + 5, y - 33); c.quadraticCurveTo(x + 10, y - 40, x + 15, y - 33); c.stroke();
    c.beginPath(); c.moveTo(x - 16, y - 2); c.lineTo(x - 22, y + 50); c.lineTo(x + 22, y + 50); c.lineTo(x + 16, y - 2); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(x - 8, y + 50); c.lineTo(x - 10, y + 76); c.moveTo(x + 8, y + 50); c.lineTo(x + 10, y + 76); c.stroke();
    const ang = -0.4 - 1.6 * a; c.beginPath(); c.moveTo(x + 18, y + 6); const hx = x + 18 + Math.cos(ang) * 26, hy = y + 6 + Math.sin(ang) * 26; c.lineTo(hx, hy); c.stroke(); c.strokeStyle = '#a8742a'; c.lineWidth = 5; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.cos(ang - 0.9) * 40, hy + Math.sin(ang - 0.9) * 40); c.stroke();
    c.strokeStyle = '#1a2a5a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 18, y + 6); c.lineTo(x - 26, y + 34); c.stroke();
    if (b > 0) { c.globalAlpha = Math.min(1, b * 2); const bx = W * 0.27, by = H * 0.68; c.beginPath(); c.arc(bx, by - 26, 20, 0, 7); c.stroke(); for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(bx - 18 + i * 6, by - 44 + 4 * Math.sin(i), 6, 0, 7); c.stroke(); }
      c.beginPath(); c.moveTo(bx - 14, by - 6); c.lineTo(bx - 18, by + 40); c.lineTo(bx + 18, by + 40); c.lineTo(bx + 14, by - 6); c.stroke(); c.beginPath(); c.ellipse(bx + 12, by + 10, 14, 10, -0.3, 0, 7); c.stroke(); c.beginPath(); c.arc(bx + 22, by + 4, 7, 0, 7); c.stroke();
      c.fillStyle = '#d8262a'; c.font = `900 ${Math.round(16 * Math.min(1, b * 1.5))}px ${CH}`; c.textAlign = 'center'; c.save(); c.translate(bx + 4, by + 66); c.rotate(-0.06); c.strokeStyle = '#d8262a'; c.strokeRect(-70, -16, 140, 22); c.fillText('ALBUS SEVERUS', 0, 0); c.restore(); }
    c.restore(); };

  // ---------------------------------------------------------------- end! (46.22 - 48.37): the bench, handheld
  // you have opened the book again and turn the pages faster and faster, your eyebrows climbing
  const PAGES = [46.5, 46.85, 47.15, 47.4, 47.6, 47.78, 47.92, 48.04, 48.14, 48.22];
  // handheld from your side (a near profile, the book and the climbing brows), no push
  const ENDC = aim(PW(-0.42, 1.4, 0.1), { d: 2.35, az: -0.92, el: 0.1, fov: 44, sx: 0.41, sy: 0.42 });
  shots.end = { set: 'park', dof: 'auto', hand: 0.01, cap: 0.72, focus: () => headW(you07), motionBlur: 0.006,
    cam: cam(() => ENDC),
    act: (c) => { const t = c.t; let fl = -1; for (const p of PAGES) { c.mark('paginas', p); if (t >= p - 0.02 && t < p + 0.14) fl = (t - p + 0.02) / 0.16; } const up = clamp01((t - 46.3) / 1.9);
      youBench(t, { expr: [[46.22, 'neutral'], [47.3, 'shock']], at: null, look: [0, -0.5], headPitch: 0.22 - 0.1 * up, browLift: 3 + 12 * up, mouth: up > 0.6 ? 0.25 + 0.2 * Math.abs(Math.sin(t * 18)) : 0 });
      const P = bookRead(you07, BK1, { f: 0.55, dy: -0.66 }); BK1.userData.flip(fl);
      if (fl >= 0) blendReach(you07, -1, P.clone().add(rightOf(you07.root).multiplyScalar(0.25 - 0.4 * smooth(fl))).add(V(0, 0.06, 0.05)), 1, { pole: [-1, -1, 0] });
      for (const p of PAGES) if (t > p && t < p + 0.25) spr('puf', P.clone().add(V(0.2 * (hash(p * 10, 1) - 0.5), 0.25, 0.1)), 0.12, { op: 0.5 * (1 - (t - p) / 0.25) });
      PKS.lampP.visible = false; parkLife(t, { ped: [44.0, 2.2, -2.6, -3.2] }); busAt(t, 45.5, -26, 9); },
  };

  // ---------------------------------------------------------------- end3~ (49.66 - 51.95): the bench with the boy reader
  // you and a ten-year-old, each with his blue book, jump at the same moment and look at each other; he offers you a sweet
  const JUMP = 51.62, GUM = 51.85;
  const GB = prop(new THREE.Group()); GB.add(rbox(0.16, 0.2, 0.05, 0.02, toonMat('#ffffff', { map: tex(64, 80, (c, W, H) => { c.fillStyle = '#e8f4ff'; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { c.fillStyle = ['#e8323a', '#ffd43b', '#5ac86a', '#ff8a2a'][i % 4]; c.beginPath(); c.arc(10 + (i % 3) * 22, 20 + Math.floor(i / 3) * 22, 8, 0, 7); c.fill(); } }) }), 0, 0, 0, 0.003));
  const JELLY = prop(new THREE.Group()); JELLY.add(ball(0.035, '#e8323a', 0, 0, 0, 0.002, 10));
  // a wide lateral travelling (left to right) along the bench
  shots.end3 = { set: 'park', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => PW(0.0, 1.2, 0), get motionBlur() { return NOW > 51.5 ? 0.004 : 0.01; },
    cam: cam((c) => { const u = smooth(c.u), C = aim(PW(0.05, 1.25, 0.05), { d: 5.0, az: 0.12, el: 0.08, fov: 44, sx: 0.5, sy: 0.5 }), dx = lerp(-0.2, 0.12, u); C.pos.x += dx; C.look.x += dx; return C; }),
    act: (c) => { const t = c.t, J0 = c.mark('respingo', JUMP), G0 = c.mark('gominola', GUM), look = sstep(J0 + 0.05, J0 + 0.2, t);
      youBench(t, { expr: [[49.66, 'neutral'], [J0, 'shock'], [51.9, 'happy']], at: t > J0 ? headW(pk) : null, look: t > J0 ? undefined : [0, -0.5], headPitch: t > J0 ? 0 : 0.22, react: [[J0, 'take', { k: 0.3 }]], mouth: t > J0 ? 0.6 : 0 });
      kidBench(t, { expr: [[49.66, 'neutral'], [J0, 'shock'], [51.9, 'happy']], at: t > J0 ? headW(you07) : null, look: t > J0 ? undefined : [0, -0.5], headPitch: t > J0 ? -0.05 : 0.22, react: [[J0, 'take', { k: 0.3 }]], mouth: t > J0 ? 0.6 : 0 });
      bookRead(you07, BK1, { f: 0.55, dy: -0.66, open: 1, k: 1 }); const Pk = bookRead(pk, BK2, { f: 0.5, dy: -0.66, open: 1, hands: !(t > G0 - 0.2) });
      if (t > J0 && t < J0 + 0.4) { spr('excl', headW(you07).add(V(0, 0.65, 0)), 0.35 * popK(t, J0, 0.15), { top: true }); spr('excl', headW(pk).add(V(0, 0.45, 0)), 0.25 * popK(t, J0, 0.15), { top: true }); }
      if (t > G0 - 0.2) { const k = sstep(G0 - 0.2, G0 + 0.05, t), P = front(pk, 0.45, 0.25, -0.5).lerp(headW(you07).add(V(0.35, -0.55, 0.35)), 0.55 * k); blendReach(pk, -1, P, k, { pole: [-1, -0.8, 0] }); place(GB, P.clone().add(V(0, 0.02, 0.03)), 0.3, { s: pk.root.scale.x * 1.6 }); blendReach(pk, 1, Pk, 1, { pole: [1, -1, 0] }); if (t > G0) place(JELLY, P.clone().add(V(-0.04, 0.16, 0.04)), 0); }
      if (t > G0 && t < G0 + 0.3) spr('star', GB.position.clone().add(V(0, 0.2, 0.05)), 0.12, { top: true, add: true });
      parkLife(t, { ped: [49.6, -2.8, 2.4, -3.0] }); busAt(t, 49.5, -30, 8); },
  };

  // ---------------------------------------------------------------- diary (51.95 - 53.41): over your shoulder
  // the black diary on your lap, you write; the boy leans in to look, you cover the page with your hand
  const W2 = 52.6, COVER = 53.15;
  const diaryLap = (c, o = {}) => { const P = front(c, o.f ?? 0.46, o.r ?? 0, o.dy ?? -0.92); DY.visible = true; DY.position.copy(P); DY.quaternion.copy(c.root.getWorldQuaternion(tmpQ)); DY.rotateX(-PI / 2 + (o.tilt ?? 0.35)); DY.rotateZ(PI); DY.userData.open(1); DY.scale.setScalar(c.root.scale.x * (o.s ?? 1.0)); return P; };
  // fixed, over the boy's shoulder (he leans in): you write in the diary on your raised knee, then cover the page
  shots.diary = { set: 'park', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => DY.position.clone(), get motionBlur() { return NOW - 51.95 < 0.04 ? 0.0001 : 0.006; },
    cam: cam((c) => ({ pos: PW(lerp(-1.2, -1.12, smooth(c.u)), 1.36, 3.3), look: PW(-0.32, 0.95, 0.1), fov: 46, roll: 0 })),
    act: (c) => { const t = c.t, E0 = c.mark('escribe2', W2), C0 = c.mark('tapapagina', COVER), cv = sstep(C0 - 0.12, C0 + 0.05, t), lean = sstep(52.7, 53.1, t), wu = clamp01((t - E0) / 2.2);
      youBench(t, { yaw: 0.3, expr: [[51.95, 'smirk'], [C0, 'happy']], at: t < C0 - 0.1 ? DY.position.clone().add(V(0, 0.3, 0)) : headW(pk), headPitch: 0.05, mouth: 0 });
      kidBench(t, { expr: [[51.95, 'neutral'], [52.8, 'smirk'], [C0, 'shock']], at: t < C0 ? DY.position : headW(you07), lean: 0.3 * lean * (1 - 0.5 * cv), yaw: -0.35 - 0.4 * lean, headRoll: 0.2 * lean });
      const P = diaryLap(you07, { dy: -0.72, f: 0.5, tilt: 0.75 }); diaryDraw('d' + Math.round(wu * 40), LINES2, wu * 0.5, { doodle: doodle(0, 0) });
      bookLap(pk, BK2, 0, { f: 0.38, dy: -0.85, tilt: 1.3 }); blendReach(pk, 1, BK2.position, 1, { pole: [1, -1, 0] });
      if (t > E0 - 0.3 && cv < 1) { const Pp = P.clone().add(rightOf(you07.root).multiplyScalar(0.02 + 0.12 * (wu % 0.5) * 2)).add(V(0, 0.06, 0.02)); blendReach(you07, -1, Pp, sstep(E0 - 0.3, E0, t) * (1 - cv), { pole: [-1, -1, 0] }); ST.pen.visible = true; ST.pen.position.copy(Pp); ST.pen.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.3, 1, 0.4).normalize()); }
      if (cv > 0) blendReach(you07, 1, P.clone().add(V(0, 0.1, 0.02)), cv, { pole: [1, -1, 0] });
      parkLife(t, { ped: [49.6, -2.8, 2.4, -3.0], leafC: PW(0.1, 1.5, -0.9), lx: 2.4 }); },
  };

  // ---------------------------------------------------------------- diary2 (53.41 - 55.48): the diary page from above your shoulder
  // «Snape muere como un héroe…» in your hand; beside it the professor doodle, who salutes with his ruler
  const SAL = 55.1, DX2 = 0, ROLL2 = 0;
  // straight down on the page (top of the page up), the text and the doodle in the middle of the frame, no blur
  shots.diary2 = { set: 'park', dof: false, hand: 0.002, cap: 0.72, motionBlur: false, focus: () => DY.position.clone(),
    cam: cam((c) => { you07.root.updateMatrixWorld(true); const X = V(1, 0, 0).applyQuaternion(DY.quaternion), N = V(0, 0, 1).applyQuaternion(DY.quaternion), C = DY.position.clone().addScaledVector(X, DX2 * DY.scale.x), pos = C.clone().addScaledVector(N, 1.75 * DY.scale.x);
      const f = C.clone().sub(pos).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), up = r.clone().cross(f); return { pos, look: C, fov: 40, roll: Math.atan2(X.dot(up), X.dot(r)) + ROLL2 }; }),
    act: (c) => { const t = c.t, S0 = c.mark('saludo', SAL), wu = clamp01((t - 53.41) / 1.4), a = sstep(S0 - 0.1, S0 + 0.15, t) * (1 - sstep(S0 + 0.3, S0 + 0.5, t));
      youBench(t, { expr: 'smirk', at: null, look: [0, -0.6], headPitch: 0.3 }); you07.head.visible = false;
      const P = diaryLap(you07); diaryDraw('e' + Math.round(wu * 40) + '_' + Math.round(a * 10), LINES2, 0.5 + 0.5 * wu, { doodle: doodle(a, 0) });
      if (t < 54.9) { const Pp = P.clone().add(rightOf(you07.root).multiplyScalar(-0.05 + 0.2 * wu)).add(fwd(you07.root).multiplyScalar(-0.06)).add(V(0, 0.06, 0)); blendReach(you07, -1, Pp, 1 - sstep(54.7, 54.9, t), { pole: [-1, -1, 0] }); ST.pen.visible = true; ST.pen.position.copy(Pp); ST.pen.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.3, 1, 0.4).normalize()); }
      if (t > S0 && t < S0 + 0.35) spr('star', P.clone().add(rightOf(you07.root).multiplyScalar(-0.14)).add(V(0, 0.08, 0)), 0.1 * popK(t, S0, 0.15), { top: true, add: true, col: '#ffe48a' }); },
  };

  // ---------------------------------------------------------------- diary3 (55.48 - 56.76): a memory of the set (2000), warm
  // a track towards the desk: the professor looks the boy up and down, the ruler under his arm; when he turns away, the boy
  // sticks his tongue out at him
  const TONGUE = 56.4;
  const tongue = new THREE.Group(); kid.head.add(tongue); tongue.position.set(0, -0.2, 0.36); { const tg = outline(mesh(new THREE.SphereGeometry(0.07, 12, 10), toonMat('#e8607a')), 0.004); tg.scale.set(1, 0.6, 1.3); tg.position.z = 0.05; tongue.add(tg); } tongue.visible = false;
  shots.diary3 = { set: 'aulaMem', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => headW(kid),
    // a slow orbit: the boy at the left, the professor whole at the right
    cam: cam((c) => aim(AW(0.18, 1.2, 0.25), { d: 3.55, az: PI - lerp(0.12, -0.04, smooth(c.u)), el: 0.04, fov: 54, sx: 0.47, sy: 0.5 })),
    act: (c) => { const t = c.t, L0 = c.mark('lengua', TONGUE), away = sstep(56.0, 56.3, t); A.dolly.position.x = -2.6; A.room.intensity = 0.6;
      profAt(t, -0.25, -0.15, { yaw: lerp(yawTo(-0.25, -0.15, KID[0], KID[1]), -2.55, away), pose: 'idle', expr: [[55.48, 'smirk'], [56.0, 'bored'], [TONGUE - 0.04, 'angry']], at: away < 0.5 ? KH() : t > TONGUE - 0.08 ? AW(2.6, 1.6, -2.2) : AW(-1.2, 1.9, -3.9), headPitch: 0.25 * Math.sin((t - 55.48) * 5) * (1 - away), arch: 1 });
      { const H = handOf(prof, 1); stick(RUL, H, V(0.08, -1, 0.12)); }
      kidSit(t, { expr: [[55.48, 'neutral'], [L0 - 0.05, 'smirk']], at: headW(prof), headYaw: 0, headRoll: L0 < t ? 0.15 : 0, react: L0 < t ? [[L0, 'nod', { k: 0.4 }]] : null });
      tongue.visible = t > L0 && t < L0 + 0.36; if (tongue.visible) tongue.scale.setScalar(1.9 * popK(t, L0, 0.1));
      classLife(t, { at: headW(prof) }); ex1.root.visible = false; motes(t, AW(0.2, 2.0, 0.4), { n: 18, sx: 2.5, sy: 1.6, sz: 2.5, op: 0.5, col: '#ffe8c0' }); },
  };

  // ---------------------------------------------------------------- end4 (56.76 - 59.88): the page → you (the loop)
  // you hold the open diary up to us: the new doodle (the grown-up boy with a baby and the little sign) inks itself in; you
  // lower it: shining eyes, a smile, a finger to your lips «chsss» — the same frame as the professor in the first shot
  const BABY = 57.88, SELLO = 57.88, SHH = 59.1, LOW = 58.1, PKSH = 59.4;
  // the new page: the grown-up boy (a baby in his arm) writes a name on a label (w); the «ALBUS SEVERUS» stamp slams down
  // (st); the professor doodle on the other page goes «chsss» (pc)
  const doodle4 = (w, st, pc) => (c, W, H) => { c.save(); c.lineWidth = 3; c.strokeStyle = '#1a2a5a'; c.fillStyle = '#1a2a5a'; c.lineCap = 'round'; c.lineJoin = 'round';
    const bx = W * 0.17, by = H * 0.6;
    c.beginPath(); c.arc(bx, by - 62, 20, 0, 7); c.stroke(); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(bx - 16 + i * 6.5, by - 80 + 3 * Math.sin(i * 2), 6, 0, 7); c.stroke(); }
    c.beginPath(); c.arc(bx - 7, by - 64, 2.2, 0, 7); c.fill(); c.beginPath(); c.arc(bx + 7, by - 64, 2.2, 0, 7); c.fill(); c.beginPath(); c.arc(bx, by - 57, 7, 0.3, PI - 0.3); c.stroke();
    c.beginPath(); c.moveTo(bx - 14, by - 40); c.lineTo(bx - 20, by + 30); c.lineTo(bx + 20, by + 30); c.lineTo(bx + 14, by - 40); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(bx - 8, by + 30); c.lineTo(bx - 10, by + 62); c.moveTo(bx + 8, by + 30); c.lineTo(bx + 10, by + 62); c.stroke();
    c.beginPath(); c.ellipse(bx - 22, by - 14, 15, 10, 0.4, 0, 7); c.stroke(); c.beginPath(); c.arc(bx - 33, by - 25, 7, 0, 7); c.stroke(); c.beginPath(); c.moveTo(bx - 14, by - 34); c.lineTo(bx - 30, by - 8); c.stroke();
    const lx = bx + 34, ly = by - 6, px = lx + 6 + 56 * w; c.beginPath(); c.moveTo(bx + 14, by - 32); c.lineTo(px, ly - 6); c.stroke(); c.save(); c.strokeStyle = '#a8742a'; c.beginPath(); c.moveTo(px, ly - 6); c.lineTo(px + 8, ly - 26); c.stroke(); c.restore();
    c.save(); c.translate(lx, ly); c.rotate(-0.08); c.strokeRect(0, -12, 72, 24); c.beginPath(); c.arc(-5, 0, 3, 0, 7); c.stroke(); const name = 'Albus Severus', n = Math.round(name.length * w); c.font = `italic 600 11px ${SERIF}`; c.textBaseline = 'middle'; c.fillText(name.slice(0, n), 4, 1); c.restore();
    if (pc > 0) { c.globalAlpha = pc; doodle(0, 0)(c, W, H); const hx = W * 0.73 - 44, hy = H * 0.5 - 86; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(hx, hy, 36, 17, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(hx + 14, hy + 15); c.lineTo(hx + 30, hy + 34); c.lineTo(hx + 24, hy + 13); c.fill(); c.stroke();
      c.fillStyle = '#1a2a5a'; c.font = `italic 700 16px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('chsss…', hx, hy + 1); c.globalAlpha = 1; }
    if (st > 0) { c.save(); c.globalAlpha = Math.min(1, st * 1.5); c.translate(W * 0.3, H * 0.8); c.rotate(-0.13); const s = 1 + 0.9 * (1 - st); c.scale(s, s); c.strokeStyle = '#d8262a'; c.lineWidth = 6; c.strokeRect(-102, -28, 204, 56); c.lineWidth = 2; c.strokeRect(-95, -21, 190, 42);
      c.fillStyle = '#d8262a'; c.font = `900 25px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ALBUS SEVERUS', 0, 2); c.restore(); }
    c.restore(); };
  // the end frame matches the hook at 1.5 s: the same low angle and head size, the finger on the same side, the bubble on the right
  shots.end4 = { set: 'park', dof: 'auto', hand: 0.002, cap: 0.72, focus: (c) => c.t < LOW + 0.1 ? DY.position.clone() : headW(you07), get motionBlur() { return NOW > 59.5 ? 0.0015 : 0.008; },
    cam: cam((c) => { const H = PW(-0.42, 1.5, 0.02), k = smooth(sstep(LOW - 0.05, LOW + 0.6, c.t)); return mixCam(aim(H.clone().add(V(0, -0.15, 0.55)), { d: 1.95, az: 0.05, el: 0.0, fov: 40, sx: 0.5, sy: 0.5 }), aim(PW(-0.42, 1.5, 0.06), { d: 3.9, az: 0.2, el: -0.2, fov: 40, sx: 0.5, sy: 0.5 }), k); }),
    act: (c) => { const t = c.t, B0 = c.mark('bebe', BABY), SE = c.mark('sello', SELLO), _END3 = c.mark('end', SELLO), S0 = c.mark('chss2', SHH), low = smooth(sstep(LOW, LOW + 0.3, t)), w = clamp01((t - 56.85) / 0.75), st = sstep(SE - 0.07, SE, t), pc = sstep(58.0, 58.12, t);
      const still = sstep(59.3, 59.55, t);
      youBench(t, { expr: [[56.76, 'smirk'], [LOW + 0.1, 'happy'], [SHH - 0.3, 'smirk']], at: t > LOW + 0.15 ? 'cam' : null, look: t > LOW + 0.15 ? undefined : [0, -0.2], headPitch: -0.04, headRoll: 0.05 * (1 - still), mouth: 0 });
      diaryDraw('g' + Math.round(w * 20) + '_' + Math.round(st * 8) + '_' + Math.round(pc * 6), [], 1, { doodle: doodle4(w, st, pc) });
      const sh = t > SE && t < SE + 0.28 ? 0.022 * Math.sin((t - SE) * 70) * (1 - (t - SE) / 0.28) : 0;
      if (low < 1) { const P = headW(you07).add(V(sh, -0.15 - 0.85 * low - Math.abs(sh), 0.55 + 0.05 * low)); DY.visible = true; DY.position.copy(P); DY.rotation.set(-0.25 * low, 0, sh * 2); DY.userData.open(1); DY.scale.setScalar(1.25 * (1 - 0.25 * low));
        for (const s of [-1, 1]) blendReach(you07, s, P.clone().add(V(s * 0.38 * (1 - 0.4 * low), -0.15, -0.04)), 1, { pole: [s, -1, 0] }); }
      else { diaryLap(you07, { tilt: 0.6 }); blendReach(you07, -1, DY.position.clone().add(V(-0.15, 0.05, 0)), 1, { pole: [-1, -1, 0] }); }
      if (t > SE && t < SE + 0.6) spr('heart', DY.position.clone().add(V(-0.3, 0.32, 0.08)), 0.18 * popK(t, SE + 0.04, 0.2), { top: true });
      if (t > LOW + 0.3) { const k = sstep(S0 - 0.25, S0, t); if (k > 0) shh(you07, 1, k); if (t > S0) spr('chsss', headW(you07).add(V(0.3, 0.44, 0.3)), 0.36 * popK(t, S0, 0.2), { top: true, rot: -0.06 }); }
      if (t > LOW + 0.3) for (const s of [-1, 1]) spr('spark', headW(you07).add(rightOf(you07.root).multiplyScalar(s * 0.17)).add(V(0, 0.06, 0.42)), 0.06 * (0.6 + 0.4 * Math.sin(t * 9 + s)) * (1 - 0.5 * still), { top: true, add: true, col: '#ffffff' });
      // the boy stays at your right; he copies the «chsss»
      guy(pk, t, 'park', 0.08, 0.04, { y: seatY(pk, 0.47), sit: 1, yaw: -0.25, pose: 'idle', expr: [[56.76, 'neutral'], [PKSH - 0.1, 'smirk']], at: t < PKSH - 0.25 ? headW(you07) : 'cam', mouth: 0, react: [[PKSH, 'nod', { k: 0.3 }]] }); bookLap(pk, BK2, 0, { f: 0.38, dy: -0.85, tilt: 1.3 }); blendReach(pk, -1, BK2.position, 1, { pole: [-1, -1, 0] });
      { const k = sstep(PKSH - 0.2, PKSH, t); if (k > 0) shh(pk, 1, k); }
      // a pigeon flutters down onto the backrest; the red bus goes by behind
      pigeons(t); { const pg = PKS.pigeons[1].p, a = sstep(58.35, 58.9, t); pg.position.copy(PW(lerp(-2.6, -0.98, a), lerp(2.6, 0.98, a) + 0.25 * Math.sin(PI * a), lerp(0.6, -0.22, a))); pg.rotation.y = 1.2; }
      busAt(t, 58.8, -3.8, 9); },
  };

  // placeholders for the shots not built yet (development only)
  for (const n of ['hook', 'hookb', 'you', 'take', 'why', 'cant', 'chairs', 'refuse', 'refuse2', 'what', 'ask', 'author', 'ask2', 'tell', 'only', 'shelf', 'quit', 'stay', 'book', 'readers', 'lily', 'knew', 'end', 'end2', 'end3', 'diary', 'diary2', 'diary3', 'end4'])
    if (!shots[n]) shots[n] = { set: 'aula', cam: cam(() => ({ pos: AW(0, 2, 7), look: AW(0, 1.4, 0), fov: 50, roll: 0 })), act: () => {} };

  // ================================================================ sets (lighting)
  const AULA = { az: -58, el: 46, practical: '#fff0d8', fog: ['#2e3438', 16, 60], bg: '#22282c', exposure: 1.12, hemi: ['#eef2f8', '#5a5048', 0.85], sun: ['#f4f8ff', 2.3, RIG.dir(-58, 46)], fill: ['#fff0e0', 0.45, 'cam', -1], rim: ['#d8e8ff', 1.0, 'cam', 1], warm: 0.15, sat: 1.1, bloom: 0.35, bloomThreshold: 1.1, shadowSize: 12, vig: 0.34 };
  const STUDY = { az: 178, el: 24, practical: '#ffd9a0', exposure: 1.12, hemi: ['#e8ecf0', '#5a4434', 0.85], sun: ['#dce6f0', 1.5, RIG.dir(178, 24)], fill: ['#ffd8a8', 0.5, 'cam', -1], rim: ['#e8f0ff', 1.1, 'cam', 1], warm: 0.3, sat: 1.05, fog: ['#a8b0b8', 25, 120], bg: '#a8b0b8', bloom: 0.4, bloomThreshold: 1.1, shadowSize: 10, vig: 0.36 };
  const sets = {
    aula: { group: G.aula, env: RIG.interior(AULA) },
    // the hook: a cold blue-white key from the left of the lens, a weak warm fill from the right, the room behind darker
    aulaHook: { group: G.aula, env: RIG.interior({ ...AULA, exposure: 1.06, hemi: ['#c8d4ec', '#2a2a30', 0.5], sun: ['#dce8ff', 2.6, 'cam', 1, [-0.25, 0.5, -1.0]], fill: ['#ffd8b0', 0.18, 'cam', 1], rim: ['#d8e8ff', 1.4, 'cam', 1], warm: -0.3, vig: 0.52, fog: ['#1a2026', 10, 40], bg: '#141a1e' }) },
    aulaDark: { group: G.aula, env: RIG.interior({ ...AULA, night: true, exposure: 1.15, hemi: ['#7a84a8', '#141418', 0.32], sun: ['#c8d4ff', 0.25, RIG.dir(-58, 46)], fill: ['#ffe8c8', 0.35, 'cam', -1], rim: ['#c8d8ff', 1.1, 'cam', 1], fog: ['#101418', 14, 50], bg: '#0e1216', warm: -0.1, vig: 0.5, bloom: 0.7, bloomThreshold: 0.9 }) },
    office: { group: G.office, env: RIG.interior({ az: 160, el: 30, practical: '#f4f8ff', exposure: 1.1, hemi: ['#eef4f8', '#6a6458', 0.95], sun: ['#eef2f8', 1.5, RIG.dir(160, 30)], fill: ['#f0f4ff', 0.5, 'cam', -1], rim: ['#ffffff', 0.9, 'cam', 1], warm: 0.05, sat: 1.06, fog: ['#c8d0d4', 30, 160], bg: '#c8d0d4', bloom: 0.3, bloomThreshold: 1.15, shadowSize: 10, vig: 0.3 }) },
    study: { group: G.study, env: RIG.interior(STUDY) },
    studyMem: { group: G.study, env: RIG.interior({ ...STUDY, warm: 1.15, sat: 0.95, exposure: 1.18, vig: 0.72, bloom: 0.6, bloomThreshold: 0.95, hemi: ['#fff0d8', '#6a5038', 0.9] }) },
    kitchen: { group: G.kitchen, env: RIG.interior({ night: true, az: 200, el: 30, practical: '#ffd8a0', exposure: 1.22, hemi: ['#8a8aa8', '#2a2018', 0.55], sun: ['#a8c0ff', 0.6, RIG.dir(200, 30)], fill: ['#ffd0a0', 0.6, 'cam', -1], rim: ['#a8c8ff', 1.2, 'cam', 1], warm: 0.2, fog: ['#141826', 12, 60], bg: '#141826', bloom: 0.55, bloomThreshold: 1.0, vig: 0.48, shadowSize: 8 }) },
    shop: { group: G.shop, env: RIG.interior({ az: -30, el: 40, practical: '#ffe0b0', exposure: 1.14, hemi: ['#fff0d8', '#5a4030', 0.85], sun: ['#ffe8c8', 1.3, RIG.dir(-30, 40)], fill: ['#ffe0c0', 0.5, 'cam', -1], rim: ['#a8c8ff', 1.0, 'cam', 1], warm: 0.45, fog: ['#0e1220', 18, 60], bg: '#0e1220', bloom: 0.6, bloomThreshold: 1.0, vig: 0.42, shadowSize: 12 }) },
    shopNight: { group: G.shop, env: RIG.interior({ night: true, az: -30, el: 40, practical: '#ffd8a0', exposure: 1.2, hemi: ['#8a8ab0', '#2a2018', 0.5], sun: ['#c8d0ff', 0.55, RIG.dir(-30, 40)], fill: ['#ffd8a8', 0.55, 'cam', -1], rim: ['#a8c8ff', 1.2, 'cam', 1], warm: 0.1, fog: ['#0e1220', 10, 40], bg: '#0e1220', bloom: 0.7, bloomThreshold: 0.95, vig: 0.5, shadowSize: 10 }) },
    page: { group: G.page, env: RIG.interior({ az: -40, el: 50, practical: '#fff0d8', exposure: 1.1, hemi: ['#fff4dc', '#8a7050', 1.0], sun: ['#fff0d8', 1.7, RIG.dir(-40, 50)], fill: ['#fff0d8', 0.5, 'cam', -1], rim: ['#fff8e8', 0.8, 'cam', 1], warm: 0.75, sat: 0.12, fog: ['#d8c8a4', 30, 80], bg: '#d8c8a4', bloom: 0.2, bloomThreshold: 1.3, vig: 0.45, shadowSize: 8 }) },
    park: { group: G.park, env: RIG.day({ az: 40, el: 48, warm: 0.55, fog: ['#d8e8f0', 30, 160], bg: '#cfe0ee', shadowSize: 12, vig: 0.28 }) },
    parkMem: { group: G.park, env: RIG.day({ az: 40, el: 48, warm: 0.9, fog: ['#f0e0c8', 30, 160], bg: '#f0e0c8', shadowSize: 12, vig: 0.5, sat: 0.95, exposure: 1.1 }) },
    aulaMem: { group: G.aula, env: RIG.interior({ ...AULA, warm: 0.9, sat: 0.95, exposure: 1.18, hemi: ['#fff0d8', '#6a5038', 0.9], sun: ['#ffe8c0', 2.2, RIG.dir(-58, 46)], vig: 0.55, bloom: 0.4, bloomThreshold: 1.0 }) },
  };

  // ---- DOM: the tags that ride on a head («DANIEL RADCLIFFE · HARRY», «EL MALO», «LILY»): projected every frame with the raw
  // shot camera; «EL MALO» crossed out and «siempre» written by hand (bad2)
  const TAGPOS = { 'tg-kid': { who: () => kid, dy: 0.62, ox: -50, shots: ['you'] }, 'tg-bad': { who: () => prof, dy: 0.72, ox: 0, shots: ['take'] }, 'tg-lily': { fixed: [0.76, 0.512], shots: ['lily'] } };
  const tagsAt = (t, c) => { if (typeof document === 'undefined') return;
    for (const id of Object.keys(TAGPOS)) { const el = document.getElementById(id); if (!el) continue; const T = TAGPOS[id], pos = el.closest('.sc-pos'); if (!pos) continue;
      if (!T.shots.includes(c.shot)) continue; if (T.fixed) { pos.style.left = `${(T.fixed[0] * 1080).toFixed(1)}px`; pos.style.top = `${(T.fixed[1] * 1920).toFixed(1)}px`; pos.style.transform = 'translate(-50%, -100%)'; continue; } const C = shots[c.shot].cam(c), H = T.pos ? T.pos() : headW(T.who()).add(V(0, T.dy * T.who().root.scale.x, 0)), [x, y] = project(C, H);
      pos.style.left = `${(Math.max(0.33, Math.min(0.67, x)) * 1080 + (T.ox || 0)).toFixed(1)}px`; pos.style.top = `${(Math.max(0.16, y) * 1920).toFixed(1)}px`; pos.style.transform = T.below ? 'translate(-50%, 0)' : 'translate(-50%, -100%)'; } };
  const siempreAt = (t) => { if (typeof document === 'undefined') return; const x = document.getElementById('sp-x'), h = document.getElementById('sp-h'); if (!x) return;
    const T0 = cueT('lily') ? ws('siempre', cueT('lily')) : 43.85, k = sstep(T0, T0 + 0.2, t), kh = sstep(T0 + 0.1, T0 + 0.35, t);
    x.style.width = `${(112 * k).toFixed(1)}%`; h.style.clipPath = `inset(0 ${(100 - 100 * kh).toFixed(1)}% 0 0)`; };

  // ================================================================ frame(t): everything a shot changes is reset here; after(): faces, tags
  const frame = (t) => {
    NOW = t; nSpr = 0; for (const s of sprites) s.visible = false;
    for (const p of props) { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.quaternion.identity(); p.scale.setScalar(p.userData.s0 || 1); }
    for (const ch of ALL) { ch.root.scale.setScalar(ch.root.userData.s0); ch.root.rotation.set(0, 0, 0); ch.root.position.set(0, -100, 0); for (const a of ch.arms) { a.finger.visible = false; a.finger.scale.setScalar(1); } ch.head.visible = true; fx(ch, {}); }
    PR.tails.rotation.set(0.06, 0, 0); DR.onHead.visible = false; for (const cp of DR.cups) cp.visible = true;
    A.standHead.rotation.set(0, 0, 0); for (const d of A.standDoors) d.rotation.set(0, 0, 0); A.flareSt.visible = true; dim(A.standLens, 1); A.village.position.x = 3.4; HB.chairs.forEach((ch, i) => ch.position.set(-0.35 + i * 0.98, 0, -10.0)); A.chairs[0].visible = true; A.chairs[1].visible = true; ST.ghost.forEach((g) => { g.material.opacity = 0.8; }); for (const v of PR.vest) v.m.color.copy(v.c); for (const { p } of PKS.pigeons) if (p.userData.p0) p.position.copy(p.userData.p0);
    A.dolly.position.set(0.9, 0, -2.3); A.dolly.rotation.set(0, PI, 0); A.camHead.rotation.set(0, 0, 0); A.clapStick.rotation.set(0, 0, 0);
    for (const T of A.tops) { T.sp.intensity = T.I; T.sh.material.uniforms.opacity.value = 0.07; dim(T.h.userData.lens, 1); }
    for (const g of A.globes) dim(g, 1); A.room.intensity = 1.4;
    A.cen.sp.intensity = 0; A.cen.sh.material.uniforms.opacity.value = 0; A.cen.sh.userData.pool.material.opacity = 0;
    monDraw(t, { soft: 0 });
    for (const m of cords) m.visible = false; for (const b of OF.keys) b.position.z = 0.16; OF.sock.rotation.set(0, 0, PI / 2 + 0.25);
    for (const { fl } of SHP.boxes) for (const [h] of fl) h.rotation.x = 0; SHP.floorConf.visible = false; SHP.setClock(23, 59, 50); for (const b of SHP.bulbs) dim(b, 1); PKS.bus.position.set(0, -50, -14); PKS.lampP.visible = true;
    for (const B of [BK1, BK2, ...RB]) B.userData.open(0); DY.userData.open(0); DY.userData.deco.visible = false; LK.userData.open(0);
    tongue.visible = false; for (const B of [BK1, BK2, ...RB]) B.userData.flip(-1);
    AU.glasses.position.set(0, 0.36, 0.25); AU.glasses.rotation.set(-0.9, 0, 0); AU.glasses.scale.setScalar(1); for (const gm of ST.ghost) gm.material.opacity = 1;
  };
  // the engine's '|' post (a wooden wipe across the whole frame) is replaced by the story's own foreground passes
  // (the technician in «what», the lamp-post in «knew»): its material is made invisible
  const cardsAt = (c) => { if (typeof document === 'undefined') return;
    for (const k of Object.keys(CARD_SHOTS)) { const m = document.getElementById('cd-' + k), pos = m && m.closest('.sc-pos'); if (pos) { const on = CARD_SHOTS[k].includes(c.shot); pos.style.visibility = on ? '' : 'hidden'; pos.style.marginLeft = on ? '' : '-6000px'; } } };
  const after = (t, c) => { for (const ch of ALL) if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } if (c) { tagsAt(t, c); cardsAt(c); } siempreAt(t);
    const WP = scene.children.find((o) => o.isMesh && o.renderOrder === 999 && o.userData.noProbe); if (WP) WP.material.opacity = 0; };

  const dbg = { prof, you00, you07, kid, dir, auth, W3, shots, A, HB, project };
  return { dbg, sets, shots, cards: CARDS, css: CSS, cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' }, frame, after };
}
