// volvere: «Terminator»: Schwarzenegger iba a ser el BUENO (Los Ángeles 1983-1984; 1991). Our own toon designs: no
// likeness, nothing from the film (no leather jacket, glasses, chrome skeleton, red eyes, weapons, posters).

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { makeCamera } from '../shot.js';
import { people } from '../people.js';
import { mesh, toonMat, outline, outlineMat, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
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
const FONT = '"DejaVu Sans", sans-serif', MONO = '"DejaVu Sans Mono", monospace', CH = '"Inter Display", "DejaVu Sans", sans-serif';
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
const scan = (c, W, H, a = 0.14, st = 4) => { c.fillStyle = `rgba(0,0,0,${a})`; for (let y = 0; y < H; y += st) c.fillRect(0, y, W, st / 2); };
const woodDraw = (base, line, n = 8) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { c.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'; c.fillRect(0, i * H / n, W, H / n); c.fillStyle = line; c.fillRect(0, i * H / n, W, 3); c.fillRect(hash(i, 5) * W, i * H / n, 3, H / n); }
  c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const y = hash(i, 9) * H; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 16) c.lineTo(x, y + 3 * Math.sin(x * 0.03 + i)); c.stroke(); } };
const concreteDraw = (base, seed = 1) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hash(i, seed) > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + 0.05 * hash(i, seed + 1)})`; c.beginPath(); c.arc(hash(i, seed + 2) * W, hash(i, seed + 3) * H, 2 + 8 * hash(i, seed + 4), 0, 7); c.fill(); } };
const tileDraw = (base, grout, n = 8, alt) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); if (alt) { c.fillStyle = alt; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if ((i + j) % 2) c.fillRect(i * W / n, j * H / n, W / n, H / n); } c.fillStyle = grout; for (let i = 0; i <= n; i++) { c.fillRect(i * W / n - 1, 0, 2, H); c.fillRect(0, i * H / n - 1, W, 2); } };
const curtainDraw = (a, b, n = 18) => (c, W, H) => { for (let x = 0; x < W; x++) { const k = 0.5 + 0.5 * Math.sin(x / W * PI * n); c.fillStyle = new THREE.Color(a).lerp(new THREE.Color(b), k).getStyle(); c.fillRect(x, 0, 1, H); } };
const checkDraw = (a, b, n = 8) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; c.globalAlpha = 0.55; for (let i = 0; i < n; i++) { c.fillRect(i * W / n, 0, W / n * 0.4, H); c.fillRect(0, i * H / n, W, H / n * 0.4); } c.globalAlpha = 1; };
const corduroyDraw = (c, W, H) => { c.fillStyle = '#8a5a34'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 6) { c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(x, 0, 2, H); c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(x + 3, 0, 2, H); } };
const signMat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...o });
// speech bubbles / signs (channel lettering)
function bubbleDraw(lines, o = {}) { return (c, W, H) => { c.clearRect(0, 0, W, H); const pad = W * 0.03, bh = H * (o.tail === false ? 0.94 : 0.8);
  c.lineJoin = 'round'; c.lineWidth = W * 0.016; c.strokeStyle = '#111'; c.fillStyle = o.bg || '#fffaf0';
  c.beginPath(); c.roundRect(pad, pad, W - pad * 2, bh - pad, H * 0.16); c.fill(); c.stroke();
  if (o.tail !== false) { const tx = o.tail === 'right' ? W * 0.72 : o.tail === 'left' ? W * 0.28 : W * 0.5, dx = o.tail === 'right' ? W * 0.05 : o.tail === 'left' ? -W * 0.05 : 0; c.beginPath(); c.moveTo(tx - W * 0.05, bh - pad * 0.5); c.lineTo(tx + dx, H - pad); c.lineTo(tx + W * 0.06, bh - pad * 0.5); c.closePath(); c.fill(); c.stroke(); c.fillRect(tx - W * 0.05 + 6, bh - pad * 1.4, W * 0.11 - 12, pad * 1.2); }
  const n = lines.length, lh = bh * 0.78 / n;
  lines.forEach(([s, col], i) => chLetter(c, s, W / 2, pad + lh * (i + 0.5) + bh * 0.06, W * 0.86, lh * 0.86, col || '#111111', 0)); }; }
const signDraw = (s, bg, fg, sub) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = Math.max(4, H / 18); c.strokeRect(H / 18, H / 18, W - H / 9, H - H / 9);
  fitLetter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, W * 0.84, H * (sub ? 0.4 : 0.56), fg, CH); if (sub) fitLetter(c, sub, W / 2, H * 0.74, W * 0.8, H * 0.2, fg, CH, 800); };


// ---------------------------------------------------------------- people (generic toons, no likeness)
const ASK = '#f2c8a0', IRIS = '#3aa05a', STACHE = '#7a4e26', HAIR1 = '#a8743e', HAIR2 = '#c8955a', TURQ = '#38f0e0';
const dress = (top, top2, o = {}) => { const { style, hat, trim, skirt, flare, ...rest } = o;
  return { skin: o.skin || '#f0d2b4', top, top2, glove: o.glove || o.skin || '#f0d2b4', boot: o.boot || '#2a2420', outfit: o.outfit || 'plain', button: o.button || '#efe8dc',
    blush: o.blush || 'rgba(0,0,0,0)', hatStyle: style || null, hat, hatTrim: trim, skirt, skirtLen: skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: flare, ...rest }; };
const PAL = {
  // you (1983): a tight mustard polo (collar and placket built below), beige pleated trousers, a big steel watch
  you83: dress('#d8a53a', '#b8892a', { skin: ASK, boot: '#5a3a22', iris: IRIS, stache: STACHE }),
  // your machine (1984 / 1991): a long olive canvas coat with a high collar and elbow patches, a heather-grey T-shirt,
  // a grey wool beanie, brown work boots; the brass implant with ONE turquoise eye on the right temple (built below)
  mach: dress('#6b6e3c', '#575a2e', { skin: ASK, boot: '#7a4e2a', iris: IRIS, stache: STACHE, style: 'beanie', hat: '#8c8c92', trim: '#76767c', skirt: '#6b6e3c', skirtLen: 0.6, flare: 0.44 }),
  // the hero who never was: a denim shirt and a red quilted vest
  hero: dress('#5a88c0', '#46709e', { outfit: 'shirt', skin: ASK, boot: '#5a3a22', button: '#e8e0d0', iris: IRIS, stache: STACHE }),
  // the director: red, short, messy hair, freckles, a blue checked shirt, a khaki vest with many pockets (built below)
  dir: dress('#3a6ab0', '#2a4a80', { outfit: 'shirt', skin: '#f8e0cc', mop: '#c8501e', boot: '#6a5038', button: '#f4f0e4', iris: '#4a7ab8', freckles: true }),
  // the waiter: white shirt, black waistcoat and bow tie (built below), slick black hair, a thin moustache
  waiter: dress('#f6f2ea', '#dcd8d0', { outfit: 'shirt', skin: '#e8c4a0', mop: '#1a1410', boot: '#111111', button: '#f6f2ea', mustache: '#1a1410' }),
  // two diners (1983)
  dinA: dress('#c8504a', '#a83a36', { outfit: 'shirt', skin: '#f6dcc4', bob: '#e8c060', skirt: '#2a3a5a', skirtLen: 0.4 }),
  dinB: dress('#e8dcc0', '#c8b890', { outfit: 'suit', skin: '#9a6844', mop: '#16120e', boot: '#3a2a1e', tie: '#2a5a8a' }),
  // the script supervisor (1984): big curly hair, glasses, a magenta jumper, a navy skirt
  scr: dress('#c8507a', '#a03a60', { skin: '#f2d0b4', bob: '#6a3a1e', glasses: '#3a2a20', skirt: '#2e3a5a', skirtLen: 0.44, boot: '#3a2a22' }),
  // the sound man: a blue nylon jacket, a short beard, big headphones (built below)
  snd: dress('#2a5a9a', '#1e4a80', { outfit: 'hoodie', skin: '#d8a880', mop: '#3a2a1e', shortBeard: '#3a2a1e', boot: '#4a3a2a' }),
  // the extra playing the desk sergeant: a generic blue uniform, no badges, a grey moustache
  sarge: dress('#33447a', '#26365e', { outfit: 'uniform', skin: '#f0c8a8', style: 'officer', hat: '#26365e', trim: '#1a1a2a', mustache: '#a8a8a8', belt: '#1a1a1a', boot: '#111111' }),
  // the crew (1984/1991): nylon jackets, walkie-talkies
  c1: dress('#c8402a', '#a8321e', { outfit: 'hoodie', skin: '#f0d2b4', mop: '#6a4a2a', boot: '#3a3a3a' }),
  c2: dress('#2a3550', '#1e283e', { outfit: 'hoodie', skin: '#e2b48c', style: 'cap', hat: '#2a2a2e', trim: '#1e1e22', boot: '#3a3a3a' }),
  c3: dress('#d8b030', '#b89020', { outfit: 'hoodie', skin: '#f6dcc4', mop: '#c8a060', shortBeard: '#b08a50', boot: '#4a3a2a' }),
  c4: dress('#3a7a5a', '#2a5e44', { outfit: 'hoodie', skin: '#9a6844', mop: '#16120e', boot: '#e8e8e8' }),
  // the family of 2005, in pyjamas
  dad: dress('#7aa0d8', '#5a80b8', { outfit: 'shirt', skin: '#f0d2b4', mop: '#5a3a22', glasses: '#2a2a2a', button: '#ffffff', boot: '#4a5a8a' }),
  mom: dress('#e890b0', '#c87090', { outfit: 'shirt', skin: '#e2b48c', bob: '#2a1a12', button: '#ffffff', boot: '#c87090' }),
  girl: dress('#f4d040', '#d8b030', { skin: '#f6dcc4', bob: '#c8903a', boot: '#e85a9a' }),
  // the video-store clerk (1993): a red store polo, a name tag, spiky hair
  clerk: dress('#c8322a', '#a8261e', { outfit: 'shirt', skin: '#f0d2b4', mop: '#2a1e14', boot: '#2a2a2a', button: '#f4f0e4', glasses: '#2a2a2a' }),
  // the boy actor of 1991: a yellow raincoat and a blue cap
  kid: dress('#f4c430', '#d8a820', { outfit: 'hoodie', skin: '#f6dcc4', style: 'cap', hat: '#2a5ab0', trim: '#1e4690', boot: '#c8322a' }),
};

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc.r { align-items: flex-end; transform-origin: 100% 50%; }
.sc.loc i { font-style: normal; background: #ffb43a; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.sm { font-size: 42px; padding: 10px 22px 6px; border-width: 6px; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.loc b.xs { font-size: 92px; -webkit-text-stroke-width: 17px; }
.sc.loc b.xxs { font-size: 76px; -webkit-text-stroke-width: 15px; letter-spacing: -1px; }
.sc.loc b em { font-style: normal; color: #ffd43b; }
.sc.loc u { text-decoration: none; display: inline-block; background: #111; color: #ffb43a; border-radius: 16px; padding: 9px 20px 7px; font: 800 36px/1 'Inter Display'; transform: rotate(-2deg); box-shadow: 0 7px 0 rgba(0,0,0,.3); }
.sc.title { text-align: center; }
.sc.title .tt { font: 900 136px/0.92 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.title .yr { display: inline-block; background: #e8323a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 60px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); margin-top: 10px; }
.sc.quote { text-align: right; }
.sc.quote .q { display: inline-block; text-align: center; background: #fffaf0; border: 8px solid #111; border-radius: 34px; padding: 22px 34px 18px; box-shadow: 0 12px 0 rgba(0,0,0,.3); font: 900 58px/1.04 'Inter Display'; color: #111; letter-spacing: -1px; }
.sc.quote .q em { font-style: normal; color: #e8323a; }
.sc.quote .by { display: inline-block; margin-top: 14px; background: #111; color: #ffb43a; border-radius: 18px; padding: 10px 22px 8px; font: 800 32px/1.1 'Inter Display'; transform: rotate(-2deg); max-width: 900px; }
.sc.chip { text-align: center; }
.sc.chip .c { display: inline-block; background: #3ab0b8; color: #fff; border: 8px solid #111; border-radius: 30px; padding: 12px 32px 8px; font: 900 56px/1 'Inter Display'; letter-spacing: -1px; box-shadow: 0 10px 0 rgba(0,0,0,.35); -webkit-text-stroke: 3px #111; paint-order: stroke fill; white-space: nowrap; }
.sc.chip .c.red { background: #e8323a; }
.sc.will { text-align: left; transform-origin: 0 0; }
.sc.will .w { display: inline-block; background: #fffaf0; border: 8px solid #111; border-radius: 30px; padding: 18px 30px 16px; box-shadow: 0 12px 0 rgba(0,0,0,.3); }
.sc.will .l { font: 900 60px/1.2 'Inter Display'; letter-spacing: -1px; white-space: nowrap; }
.sc.will .l span { display: inline-block; vertical-align: 8px; background: #111; color: #ffb43a; border-radius: 14px; padding: 7px 14px 5px; font: 800 30px/1 'Inter Display'; margin-right: 12px; }
.sc.will .l span.y { color: #8af0e8; }
.sc.will .l em { position: relative; font-style: normal; color: #e8323a; }
.sc.will .l em s { position: absolute; left: -8%; top: 40%; height: 15px; width: 0; background: #e8222a; border-radius: 8px; transform: rotate(-7deg); transform-origin: 0 50%; box-shadow: 0 0 0 3px #111; }
.sc.will .l em .pen { position: absolute; left: -8%; top: -20%; width: 34px; height: 120px; background: #e8222a; border: 6px solid #111; border-radius: 10px 10px 16px 16px; transform: rotate(32deg); transform-origin: 50% 100%; display: none; }
.sc.will .l em .pen:after { content: ''; position: absolute; left: 4px; top: -6px; width: 14px; height: 36px; background: #f4f0e8; border-radius: 4px; }
.sc.will .eq { display: inline-block; margin-top: 12px; background: #3ab0b8; color: #fff; border: 6px solid #111; border-radius: 18px; padding: 8px 20px 6px; font: 900 38px/1 'Inter Display'; -webkit-text-stroke: 2px #111; paint-order: stroke fill; transform: rotate(-2deg); }
.sc.afi { text-align: center; }
.sc.afi i { font-style: normal; display: inline-block; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 10px 26px 6px; font: 900 52px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.afi b { display: block; margin-top: 6px; font: 900 150px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.afi u { text-decoration: none; display: inline-block; margin-top: 6px; background: #e8323a; color: #fff; border: 6px solid #111; border-radius: 20px; padding: 8px 22px 6px; font: 900 40px/1 'Inter Display'; transform: rotate(-2deg); }
.sc.tag { display: inline-block; font-style: normal; background: #ffb43a; color: #111; border: 6px solid #111; border-radius: 22px; padding: 10px 22px 6px; font: 900 44px/1 'Inter Display'; box-shadow: 0 8px 0 rgba(0,0,0,.3); white-space: nowrap; transform-origin: 0 50%; }
.sc.tag.g { background: #8af0e8; }
.sc.tag em { font-style: normal; color: #c8323a; }
`;
const CARDS = {
  // on screen from the very first frame (the cue is on the first word, 0.15)
  title: { html: `<div class="tt">TERMINATOR</div><div class="yr">1984</div>`, cls: 'title', style: 'left:0; top:54px; width:1080px', anim: 'pop', delay: -0.45 },
  name: { html: `<i class="sm">EL TERMINATOR</i><b class="xxs">ARNOLD<br>SCHWARZENEGGER</b><u>LOS ÁNGELES · 1983</u>`, cls: 'loc', style: 'left:48px; top:64px', anim: 'slide' },
  cameron: { html: `<i class="sm">EL DIRECTOR</i><b class="xs">JAMES CAMERON</b>`, cls: 'loc r', style: 'right:44px; top:64px', anim: 'slide', from: 'right' },
  quote: { html: `<div class="q">«¿Y POR QUÉ NO<br>HACES TÚ<br><em>DE TERMINATOR</em>?»</div><br><div class="by">— el director, según Schwarzenegger</div>`, cls: 'quote', style: 'right:40px; top:60px; width:1000px', anim: 'pop' },
  set: { html: `<div class="c">RODAJE · LOS ÁNGELES · 1984</div>`, cls: 'chip', style: 'left:0; top:96px; width:1080px', anim: 'drop', rot: -3 },
  lines: { html: `<i class="sm">EN TODA LA PELÍCULA</i><b class="xs">MENOS DE</b><b class="xs"><em>30</em> FRASES</b>`, cls: 'loc', style: 'left:48px; top:64px', anim: 'slide', dur: 2.49 },
  // shown from «I...» (35.57) to the end of fight3 (42.62): compact over the argument, the red marker crosses «WILL» out
  will: { html: `<div class="w"><div class="l"><span>EL DIRECTOR</span>I'LL BE BACK</div><div class="l"><span class="y">TÚ</span>I <em>WILL<s id="vl-x"></s><i class="pen" id="vl-pen"></i></em> BE BACK</div><div class="eq">LAS DOS = «VOLVERÉ»</div></div>`, cls: 'will', style: 'left:44px; top:60px', anim: 'pop', hold: true, dur: 6.85 },
  fight: { html: `<div class="q">«¡NO ME DIGAS<br>CÓMO TENGO QUE<br><em>ESCRIBIR</em>!»</div><br><div class="by">— el director, según Schwarzenegger (documental «Arnold», 2023)</div>`, cls: 'quote', style: 'right:40px; top:300px; width:1000px', anim: 'pop', dur: 1.56 },
  afi: { html: `<i>AFI · 2005</i><b>N.º 37</b><u>LAS 100 MEJORES FRASES DEL CINE</u>`, cls: 'afi', style: 'left:0; top:56px; width:1080px', anim: 'pop' },
  t2: { html: `<div class="c red">TERMINATOR 2 · 1991</div>`, cls: 'chip', style: 'left:0; top:96px; width:1080px', anim: 'drop', rot: -3 },
};

// ---- the brass robot of the sketches (our design: rounded, ball joints, a horizontal turquoise visor; no skull, no red
// eyes). (x, y) = the middle of the figure, s = its height in px. o.p (0..1) draws it part by part; o.air: glowing lines
// in the air (no paper wash); o.label: «LA MÁQUINA» under it
function robotArt(c, x, y, s, o = {}) {
  const p = o.p ?? 1, air = !!o.air, LW = s * (air ? 0.02 : 0.014), brass = air ? 'rgba(255,226,140,0.55)' : '#d8a448', hi = air ? 'rgba(255,250,220,0.7)' : '#f0cc78', ink = air ? '#3a2408' : '#4a2e10';
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = LW; c.strokeStyle = ink;
  if (air) { c.shadowColor = 'rgba(255,240,170,1)'; c.shadowBlur = s * 0.045; }
  const parts = [
    () => { c.fillStyle = brass; c.beginPath(); c.arc(0, -s * 0.36, s * 0.12, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -s * 0.48); c.lineTo(0, -s * 0.53); c.stroke(); c.beginPath(); c.arc(0, -s * 0.545, s * 0.018, 0, 7); c.stroke(); },
    () => { c.save(); c.shadowBlur = 0; c.fillStyle = TURQ; c.beginPath(); c.roundRect(-s * 0.1, -s * 0.385, s * 0.2, s * 0.05, s * 0.025); c.fill(); c.stroke(); c.restore();
      if (air) { c.save(); c.shadowColor = TURQ; c.shadowBlur = s * 0.06; c.fillStyle = TURQ; c.beginPath(); c.roundRect(-s * 0.1, -s * 0.385, s * 0.2, s * 0.05, s * 0.025); c.fill(); c.restore(); } },
    () => { c.fillStyle = brass; c.beginPath(); c.roundRect(-s * 0.17, -s * 0.23, s * 0.34, s * 0.29, s * 0.1); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -s * 0.1, s * 0.055, 0, 7); c.stroke();
      for (const [a, b] of [[-0.12, -0.19], [0.12, -0.19], [-0.12, 0.02], [0.12, 0.02]]) { c.beginPath(); c.arc(s * a, s * b, s * 0.009, 0, 7); c.stroke(); }
      if (!air) { c.fillStyle = hi; c.beginPath(); c.ellipse(-s * 0.08, -s * 0.16, s * 0.04, s * 0.02, -0.4, 0, 7); c.fill(); } },
    () => { for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * s * 0.2, -s * 0.2); c.lineTo(k * s * 0.27, -s * 0.06); c.lineTo(k * s * 0.3, s * 0.08); c.stroke();
      c.fillStyle = brass; for (const [a, b, r] of [[0.2, -0.2, 0.045], [0.27, -0.06, 0.035], [0.3, 0.09, 0.04]]) { c.beginPath(); c.arc(k * s * a, s * b, s * r, 0, 7); c.fill(); c.stroke(); } } },
    () => { c.fillStyle = brass; c.beginPath(); c.roundRect(-s * 0.11, s * 0.06, s * 0.22, s * 0.07, s * 0.03); c.fill(); c.stroke();
      for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * s * 0.07, s * 0.12); c.lineTo(k * s * 0.085, s * 0.26); c.lineTo(k * s * 0.09, s * 0.38); c.stroke();
        for (const [a, b, r] of [[0.07, 0.13, 0.035], [0.085, 0.26, 0.035]]) { c.beginPath(); c.arc(k * s * a, s * b, s * r, 0, 7); c.fill(); c.stroke(); }
        c.beginPath(); c.roundRect(k * s * 0.09 - s * 0.055, s * 0.37, s * 0.11, s * 0.05, s * 0.02); c.fill(); c.stroke(); } },
  ];
  const n = parts.length, q = p * n;
  for (let i = 0; i < n; i++) { if (q <= i) break; c.globalAlpha = clamp01(q - i); parts[i](); }
  c.globalAlpha = 1;
  if (o.label && p > 0.9) { c.shadowBlur = 0; c.globalAlpha = clamp01((p - 0.9) * 10); chLetter(c, 'LA MÁQUINA', 0, s * 0.53, s * 0.9, s * 0.1, air ? '#ffd43b' : '#c8222a', air ? 0.16 : 0); c.globalAlpha = 1; }
  c.restore(); }
// a sketch on paper (the napkin-sized sheet of the lunch): graphite frame lines and the robot with a brass wash
const sketchDraw = (o = {}) => (c, W, H) => { c.fillStyle = '#f8f4e8'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(90,80,60,0.18)'; c.lineWidth = 2; for (let y = 40; y < H; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.strokeStyle = 'rgba(60,50,40,0.35)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = hash(i, 3) * PI; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * W * 0.42, H * 0.46 + Math.sin(a) * H * 0.4); c.lineTo(W / 2 + Math.cos(a) * W * 0.47, H * 0.46 + Math.sin(a) * H * 0.44); c.stroke(); }
  robotArt(c, W / 2, H * 0.46, H * 0.78, { label: true });
  if (o.ring) { c.strokeStyle = 'rgba(200,60,40,0.8)'; c.lineWidth = 7; c.beginPath(); c.ellipse(W / 2, H * 0.12, W * 0.2, H * 0.07, 0, 0, 7); c.stroke(); } };

// ---- you, drawn (our toon: a big head, light-brown curls, a thick moustache, green eyes). The head centre at (x, y), head
// radius r px. o.look: 'machine' | 'hero' | 'soldier' | 'cop' | 'quiz' | 'twin' | 'polo'; o.eye (0..1 the turquoise eye
// lit), o.smile (0..1), o.talk (0..1 open mouth), o.wink, o.wind (-1..1 the curls blown), o.arm ('salute' | 'finger' | 'flex')
function actorArt(c, x, y, r, o = {}) {
  const lk = o.look || 'polo', LW = r * 0.075, wind = o.wind || 0; c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#111'; c.lineWidth = LW;
  // body
  const BODY = { machine: ['#6b6e3c', '#9a9aa0'], hero: ['#5a88c0', '#5a88c0'], soldier: ['#5a6a3a', '#7a8a4a'], cop: ['#33447a', '#d8dce8'], quiz: ['#8a3ac8', '#f4f0e8'], twin: ['#c8a060', '#f4f0e8'], polo: ['#d8a53a', '#d8a53a'] }[lk] || ['#888', '#aaa'];
  c.fillStyle = BODY[0]; c.beginPath(); c.roundRect(-r * 1.55, r * 0.8, r * 3.1, r * 2.6, r * 0.7); c.fill(); c.stroke();
  if (lk === 'soldier') { c.save(); c.clip(); c.fillStyle = '#3a4a26'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(-r * 1.4 + hash(i, 1) * r * 2.8, r * 0.9 + hash(i, 2) * r * 2.3, r * 0.3, r * 0.17, hash(i, 3) * 3, 0, 7); c.fill(); } c.fillStyle = '#8a7a4a'; for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(-r * 1.4 + hash(i, 4) * r * 2.8, r * 0.9 + hash(i, 5) * r * 2.3, r * 0.22, r * 0.12, hash(i, 6) * 3, 0, 7); c.fill(); } c.restore(); c.beginPath(); c.roundRect(-r * 1.55, r * 0.8, r * 3.1, r * 2.6, r * 0.7); c.stroke(); }
  if (lk === 'machine') { c.fillStyle = BODY[1]; c.beginPath(); c.moveTo(-r * 0.4, r * 0.85); c.lineTo(0, r * 2.1); c.lineTo(r * 0.4, r * 0.85); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#575a2e'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.95, r * 0.55); c.lineTo(s * r * 0.42, r * 0.82); c.lineTo(s * r * 0.22, r * 1.8); c.lineTo(s * r * 0.75, r * 1.1); c.closePath(); c.fill(); c.stroke(); } }
  if (lk === 'hero') { c.fillStyle = '#d8322a'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.35, r * 0.85); c.lineTo(s * r * 1.5, r * 1.05); c.lineTo(s * r * 1.55, r * 3.3); c.lineTo(s * r * 0.3, r * 3.3); c.closePath(); c.fill(); c.stroke();
      c.lineWidth = LW * 0.5; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(s * r * 0.32, r * (1.4 + k * 0.4)); c.lineTo(s * r * 1.52, r * (1.4 + k * 0.4)); c.stroke(); } c.lineWidth = LW; }
    c.fillStyle = '#46709e'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, r * 0.95); c.lineTo(s * r * 0.4, r * 0.8); c.lineTo(s * r * 0.3, r * 1.25); c.closePath(); c.fill(); c.stroke(); } }
  if (lk === 'cop') { c.fillStyle = '#26365e'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, r * 0.95); c.lineTo(s * r * 0.45, r * 0.8); c.lineTo(s * r * 0.32, r * 1.3); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = '#26365e'; c.fillRect(-r * 0.05, r * 1.2, r * 0.1, r * 1.8); }
  if (lk === 'quiz') { c.fillStyle = '#ffd43b'; for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(-r * 1.3 + hash(i, 7) * r * 2.6, r * 1.0 + hash(i, 8) * r * 2.2, r * 0.05, 0, 7); c.fill(); }
    c.fillStyle = '#e8323a'; c.beginPath(); c.moveTo(0, r * 1.0); c.lineTo(-r * 0.35, r * 0.82); c.lineTo(-r * 0.35, r * 1.18); c.closePath(); c.moveTo(0, r * 1.0); c.lineTo(r * 0.35, r * 0.82); c.lineTo(r * 0.35, r * 1.18); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(r * 0.8, r * 1.7, r * 0.3, 0, 7); c.fill(); c.stroke(); fitLetter(c, '7', r * 0.8, r * 1.72, r * 0.4, r * 0.4, '#111', CH); }
  if (lk === 'twin') { c.save(); c.translate(r * 1.6, r * 0.6); const q = r * 0.62; c.fillStyle = '#3a5a8a'; c.beginPath(); c.roundRect(-q * 1.4, q * 0.8, q * 2.8, q * 2.6, q * 0.6); c.fill(); c.stroke();
    c.fillStyle = '#f0d2b4'; c.beginPath(); c.arc(0, 0, q, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#2a1e14'; c.beginPath(); c.arc(0, -q * 0.15, q * 1.02, PI * 1.08, PI * 1.92); c.fill();
    c.lineWidth = LW * 0.8; for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(s * q * 0.36, 0, q * 0.22, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(s * q * 0.33, q * 0.03, q * 0.08, 0, 7); c.fill(); }
    c.beginPath(); c.arc(0, q * 0.35, q * 0.3, 0.3, PI - 0.3); c.stroke(); c.restore(); c.lineWidth = LW; }
  // arms (a hand in shot)
  if (o.arm === 'salute') { c.fillStyle = BODY[0]; c.beginPath(); c.moveTo(-r * 1.3, r * 1.4); c.quadraticCurveTo(-r * 1.9, r * 0.2, -r * 1.05, -r * 0.35); c.lineTo(-r * 0.75, -r * 0.1); c.quadraticCurveTo(-r * 1.3, r * 0.5, -r * 0.8, r * 1.4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = ASK; c.beginPath(); c.roundRect(-r * 1.15, -r * 0.75, r * 0.22, r * 0.5, r * 0.1); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-r * 0.92, -r * 0.7, r * 0.22, r * 0.45, r * 0.1); c.fill(); c.stroke(); c.beginPath(); c.arc(-r * 0.92, -r * 0.2, r * 0.25, 0, 7); c.fill(); c.stroke(); }
  if (o.arm === 'finger') { c.fillStyle = BODY[0]; c.beginPath(); c.roundRect(r * 1.05, r * 0.2, r * 0.5, r * 1.4, r * 0.25); c.fill(); c.stroke(); c.fillStyle = ASK; c.beginPath(); c.arc(r * 1.3, r * 0.1, r * 0.28, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.roundRect(r * 1.2, -r * 0.7, r * 0.18, r * 0.65, r * 0.09); c.fill(); c.stroke(); }
  // hair behind the head (curls down to the nape)
  const hc = HAIR1, hl = HAIR2, wx = wind * r * 0.35;
  for (let i = 0; i < 12; i++) { const s = i < 6 ? -1 : 1, k = i % 6; c.fillStyle = k % 2 ? hl : hc; c.beginPath(); c.arc(s * r * (0.82 + 0.06 * k) + wx * (0.4 + k * 0.15), r * (-0.2 + k * 0.17), r * 0.27, 0, 7); c.fill(); c.stroke(); }
  // head
  c.fillStyle = ASK; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
  // hair on top (or the beanie / beret / cap)
  if (lk === 'machine') { c.fillStyle = '#8c8c92'; c.beginPath(); c.arc(0, -r * 0.18, r * 1.04, PI * 1.03, PI * 1.97); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#76767c'; c.beginPath(); c.roundRect(-r * 1.04, -r * 0.42, r * 2.08, r * 0.3, r * 0.12); c.fill(); c.stroke(); }
  else { for (let i = 0; i < 13; i++) { const a = PI * (1.05 + 0.9 * i / 12); c.fillStyle = i % 3 === 1 ? hl : hc; c.beginPath(); c.arc(Math.cos(a) * r * 0.86 + wx * (0.3 + 0.7 * i / 12), Math.sin(a) * r * 0.8 - r * 0.1, r * 0.26, 0, 7); c.fill(); c.stroke(); }
    c.fillStyle = hc; c.beginPath(); c.ellipse(wx * 0.5, -r * 0.55, r * 0.8, r * 0.38, 0, PI, 0); c.fill();
    if (lk === 'soldier') { c.fillStyle = '#2a5a2a'; c.beginPath(); c.ellipse(-r * 0.15, -r * 0.75, r * 1.05, r * 0.4, -0.15, 0, 7); c.fill(); c.stroke(); }
    if (lk === 'cop') { c.fillStyle = '#26365e'; c.beginPath(); c.roundRect(-r * 0.95, -r * 1.15, r * 1.9, r * 0.6, r * 0.2); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.ellipse(0, -r * 0.5, r * 0.95, r * 0.14, 0, 0, PI); c.fill(); c.stroke(); c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(0, -r * 0.82, r * 0.13, 0, 7); c.fill(); c.stroke(); } }
  // eyes, brows, moustache, mouth
  const wk = o.wink || 0;
  for (const s of [-1, 1]) { const ex = s * r * 0.33, ey = -r * 0.04;
    if (s > 0 && wk > 0.5) { c.lineWidth = LW * 1.2; c.beginPath(); c.moveTo(ex - r * 0.16, ey + r * 0.02); c.quadraticCurveTo(ex, ey + r * 0.14, ex + r * 0.16, ey + r * 0.02); c.stroke(); c.lineWidth = LW; }
    else { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, r * 0.17, r * 0.2, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = IRIS; c.beginPath(); c.arc(ex, ey + r * 0.03, r * 0.09, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(ex, ey + r * 0.03, r * 0.05, 0, 7); c.fill(); }
    c.lineWidth = LW * 1.6; c.beginPath(); c.moveTo(ex - r * 0.18, ey - r * 0.3 + (o.frown ? s * r * 0.06 : 0)); c.quadraticCurveTo(ex, ey - r * 0.42, ex + r * 0.18, ey - r * 0.3 - (o.frown ? s * r * 0.06 : 0)); c.stroke(); c.lineWidth = LW; }
  const tk = o.talk || 0, sm = o.smile ?? 0.5, my = r * 0.5;
  if (tk > 0.1 || sm > 0.6) { c.fillStyle = '#4a1416'; c.beginPath(); c.moveTo(-r * 0.3, my - sm * r * 0.06); c.quadraticCurveTo(0, my + r * (0.08 + 0.28 * tk + 0.12 * sm), r * 0.3, my - sm * r * 0.06); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillRect(-r * 0.22, my - r * 0.03, r * 0.44, r * 0.06); }
  else { c.beginPath(); c.moveTo(-r * 0.24, my); c.quadraticCurveTo(0, my + r * 0.1 * sm, r * 0.24, my); c.stroke(); }
  c.fillStyle = STACHE; c.beginPath(); c.moveTo(0, r * 0.26); c.bezierCurveTo(r * 0.2, r * 0.2, r * 0.42, r * 0.26, r * 0.46, r * 0.48); c.bezierCurveTo(r * 0.3, r * 0.42, r * 0.12, r * 0.44, 0, r * 0.4); c.bezierCurveTo(-r * 0.12, r * 0.44, -r * 0.3, r * 0.42, -r * 0.46, r * 0.48); c.bezierCurveTo(-r * 0.42, r * 0.26, -r * 0.2, r * 0.2, 0, r * 0.26); c.fill(); c.stroke();
  // the brass implant with the turquoise eye on the right temple (the viewer's left)
  if (lk === 'machine') { const ix = -r * 0.78, iy = -r * 0.1; c.fillStyle = '#c8963a'; c.beginPath(); c.arc(ix, iy, r * 0.2, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#e8c070'; c.beginPath(); c.arc(ix - r * 0.05, iy - r * 0.06, r * 0.05, 0, 7); c.fill();
    const e = clamp01(o.eye ?? 1); if (e > 0.05) { const g = c.createRadialGradient(ix, iy, 0, ix, iy, r * 0.5); g.addColorStop(0, `rgba(120,255,240,${0.9 * e})`); g.addColorStop(1, 'rgba(60,240,220,0)'); c.fillStyle = g; c.beginPath(); c.arc(ix, iy, r * 0.5, 0, 7); c.fill(); }
    c.fillStyle = e > 0.05 ? TURQ : '#1e5a56'; c.beginPath(); c.arc(ix, iy, r * 0.09, 0, 7); c.fill(); c.lineWidth = LW * 0.6; c.stroke(); c.lineWidth = LW; }
  c.restore(); }

// a small speech bubble centred at (x, y), w x h, its tail down-left
function miniBubble(c, x, y, w, h, s, col = '#111', rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round'; c.lineWidth = h * 0.09; c.strokeStyle = '#111'; c.fillStyle = '#fffaf0';
  c.beginPath(); c.moveTo(-w * 0.22, h * 0.4); c.lineTo(-w * 0.34, h * 0.85); c.lineTo(-w * 0.06, h * 0.42); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * 0.45); c.fill(); c.stroke(); c.fillRect(-w * 0.2, h * 0.3, w * 0.13, h * 0.16);
  chLetter(c, s, 0, h * 0.04, w * 0.86, h * 0.62, col, 0); c.restore(); }
// the VHS covers of 1993 (our titles, our drawings): k picks the film; every one has its «I'LL BE BACK» bubble
const VHS = [
  { t: 'SARGENTO ACERO', look: 'soldier', bg: ['#e8a030', '#8a3a1a'], arm: 'salute' },
  { t: 'POLI A TODA MÁQUINA', look: 'cop', bg: ['#3a7ad8', '#1a2a5a'], arm: 'finger' },
  { t: '¡GANA EL MILLÓN!', look: 'quiz', bg: ['#e85ab0', '#5a1a6a'] },
  { t: 'DOBLE DE DOS', look: 'twin', bg: ['#5ad0a0', '#1a5a4a'] },
  { t: 'JUNGLA SALVAJE', look: 'soldier', bg: ['#7ac83a', '#1e4a1a'] },
  { t: 'MÁQUINA', look: 'machine', bg: ['#38d0c8', '#0e2a3a'] },
];
const vhsDraw = (k, o = {}) => (c, W, H) => { const V0 = VHS[k % VHS.length];
  const g = c.createRadialGradient(W / 2, H * 0.55, 10, W / 2, H * 0.55, H * 0.8); g.addColorStop(0, V0.bg[0]); g.addColorStop(1, V0.bg[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 8; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; c.beginPath(); c.moveTo(W / 2, H * 0.6); c.lineTo(W / 2 + Math.cos(a) * W, H * 0.6 + Math.sin(a) * W); c.stroke(); }
  actorArt(c, W * (V0.look === 'twin' ? 0.38 : 0.5), H * 0.6, W * 0.17, { look: V0.look, smile: 0.7, arm: V0.arm, eye: 1 });
  c.fillStyle = '#111'; c.fillRect(0, 0, W, H * 0.2); chLetter(c, V0.t, W / 2, H * 0.1, W * 0.9, H * 0.1, '#ffd43b', 0.18);
  c.fillStyle = 'rgba(0,0,0,0.65)'; c.fillRect(0, H * 0.92, W, H * 0.08); fitLetter(c, 'VHS · 1993', W / 2, H * 0.96, W * 0.6, H * 0.05, '#ffffff', CH);
  if (o.bubble !== false) miniBubble(c, W * 0.66, H * 0.3, W * 0.6, H * 0.12, "I'LL BE BACK", '#e8323a', -0.08);
  c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(0, 0, W, H); };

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
    else if (kind === 'glow') soft(64, 0.95);
    else if (kind === 'spark') { c.fillStyle = '#fffbe0'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 9 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'smoke' || kind === 'dust') { const col = kind === 'dust' ? '226,214,190' : '236,238,246'; for (let i = 0; i < 7; i++) { const x = 30 + hash(i, 4) * 68, y = 36 + hash(i, 5) * 56, r = 20 + hash(i, 6) * 18, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},0.55)`); g.addColorStop(0.6, `rgba(${col},0.3)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'steam') { for (let i = 0; i < 5; i++) { const x = 44 + hash(i, 4) * 40, y = 30 + i * 16, r = 14 + i * 3, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'puf') { c.fillStyle = '#ffffff'; c.lineWidth = 7; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; c.moveTo(64 + Math.cos(a) * 30 + 24, 64 + Math.sin(a) * 30); c.arc(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30, 24, 0, 7); } c.fill(); c.stroke(); c.beginPath(); c.arc(64, 64, 34, 0, 7); c.fill(); }
    else if (kind === 'impact') burst(8, 26, 60, '#fff4a8');
    else if (kind === 'drop') { c.fillStyle = '#eaf8ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(100, 74, 64, 112); c.quadraticCurveTo(28, 74, 64, 14); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2a6a9a'; c.stroke(); }
    else if (kind === 'note') txt('♪', '#ffd43b', 96);
    else if (kind === 'pop') { c.fillStyle = '#fff4c8'; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; c.arc(64 + Math.cos(a) * 22, 64 + Math.sin(a) * 22, 22, 0, 7); } c.fill(); c.lineWidth = 5; c.stroke(); }
    else if (kind === 'pum') word('¡PUM!', '#111', 32, '#ff9a3a');
    else if (kind === 'pop!') word('¡POP!', '#111', 32, '#fff4a8');
    else if (kind === 'clac') word('¡CLAC!', '#111', 28, '#ffffff');
    else if (kind === 'bip') word('BIP', '#0e3a38', 38, TURQ);
    else if (kind === 'hmm') say('MMM...', '#111', 30);
    else if (kind === 'uf') say('¡UF!', '#e8323a', 44);
    else if (kind === 'gulp') say('GLUP', '#2a6ad8', 38);
    else if (kind === 'no') say('¡NO!', '#e8323a', 46);
    else if (kind === 'aah') say('AAAH...', '#111', 28, '#e8f0ff');
    else if (kind === 'ha') { c.font = `900 56px ${CH}`; c.fillStyle = '#ffd43b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('JA', 64, 66); c.fillText('JA', 64, 66); }
    else if (kind === 'tick') { c.lineWidth = 12; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 48, 0, 7); c.stroke(); c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 26); c.moveTo(64, 64); c.lineTo(90, 74); c.stroke(); }
    else if (kind === 'streak') { const g = c.createLinearGradient(64, 0, 64, H); g.addColorStop(0, 'rgba(220,235,255,0)'); g.addColorStop(0.5, 'rgba(220,235,255,0.9)'); g.addColorStop(1, 'rgba(220,235,255,0)'); c.fillStyle = g; c.fillRect(61, 0, 6, H); }
    else if (kind === 'wind') { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 7; for (const [y, l] of [[40, 90], [64, 110], [88, 80]]) { c.beginPath(); c.moveTo(64 - l / 2, y); c.lineTo(64 + l / 2 - 14, y); c.arc(64 + l / 2 - 14, y - 10, 10, PI / 2, -PI / 2, true); c.stroke(); } }
    else if (kind === 'heart') { c.fillStyle = '#ff5a7a'; c.beginPath(); c.moveTo(64, 104); c.bezierCurveTo(10, 66, 30, 20, 64, 44); c.bezierCurveTo(98, 20, 118, 66, 64, 104); c.fill(); c.stroke(); }
    else if (kind === 'ring') { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 10; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); }
    else if (kind === 'cork') { c.fillStyle = '#c8a070'; c.beginPath(); c.roundRect(40, 30, 48, 68, 12); c.fill(); c.lineWidth = 7; c.stroke(); c.fillStyle = 'rgba(120,70,30,0.5)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(50 + hash(i, 2) * 28, 40 + hash(i, 3) * 50, 3, 0, 7); c.fill(); } }
  });
}

// ---------------------------------------------------------------- the toon: Character.drawFace plus green irises (p.iris),
// a thick moustache (p.stache), freckles (p.freckles), and per-frame extras: this.sweat (a drop on the temple), this.wink
// (the viewer's right eye closed), this.scrunch (the nose wrinkled, one eye squeezed: «that sounds bad»)
class Toon extends Character {
  drawFace(args) {
    if ((this.life ?? Character.life) && !this._painting) return super.drawFace(args);
    const ctx = this.faceCtx, p = this.p;
    let arc0 = null;
    if (p.iris) { arc0 = ctx.arc; ctx.arc = function (x, y, r, a0, a1, ccw) { if ((r === 17 || r === 11) && a0 === 0) { const fs = this.fillStyle; this.fillStyle = p.iris; arc0.call(this, x, y, r * 1.75, 0, PI * 2); this.fill(); this.fillStyle = '#0b0b0b'; this.beginPath(); this.fillStyle = fs; } return arc0.call(this, x, y, r, a0, a1, ccw); }; }
    try { super.drawFace(args); } finally { if (arc0) ctx.arc = arc0; }
    const cx = 320, ey = 176, dx = 92, my = 326, sw = this.sweat || 0, wk = this.wink || 0, sc = this.scrunch || 0;
    this._xDrawn = this.xKey();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (p.freckles) { ctx.fillStyle = 'rgba(200,110,60,0.55)'; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(cx + s * (120 + 34 * hash(i, 2)), my - 70 + 34 * hash(i, 3), 7, 0, PI * 2); ctx.fill(); } }
    if (wk >= 0.3) { const x = cx + dx; ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(x, ey + 4, 74, 76, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#0b0b0b'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(x - 52, ey - 4); ctx.quadraticCurveTo(x, ey + 36, x + 52, ey - 4); ctx.stroke(); }
    if (sc >= 0.3) { const x = cx - dx; ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(x, ey + 4, 74, 76, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#0b0b0b'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(x - 50, ey - 14); ctx.lineTo(x + 40, ey + 6); ctx.lineTo(x - 46, ey + 24); ctx.stroke();
      ctx.lineWidth = 7; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx - 26 + i * 4, ey + 64 + i * 16); ctx.quadraticCurveTo(cx, ey + 54 + i * 16, cx + 26 - i * 4, ey + 64 + i * 16); ctx.stroke(); } }
    if (p.stache) { ctx.fillStyle = p.stache; ctx.strokeStyle = '#0b0b0b'; ctx.lineWidth = 8; const y0 = my - 56;
      ctx.beginPath(); ctx.moveTo(cx, y0); ctx.bezierCurveTo(cx + 40, y0 - 14, cx + 104, y0 - 4, cx + 118, y0 + 42); ctx.bezierCurveTo(cx + 96, y0 + 30, cx + 80, y0 + 40, cx + 60, y0 + 30);
      ctx.bezierCurveTo(cx + 40, y0 + 38, cx + 20, y0 + 30, cx, y0 + 26); ctx.bezierCurveTo(cx - 20, y0 + 30, cx - 40, y0 + 38, cx - 60, y0 + 30); ctx.bezierCurveTo(cx - 80, y0 + 40, cx - 96, y0 + 30, cx - 118, y0 + 42);
      ctx.bezierCurveTo(cx - 104, y0 - 4, cx - 40, y0 - 14, cx, y0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(40,20,8,0.45)'; ctx.lineWidth = 5; for (let i = -4; i <= 4; i++) { if (!i) continue; ctx.beginPath(); ctx.moveTo(cx + i * 22, y0 + 6); ctx.lineTo(cx + i * 25, y0 + 26); ctx.stroke(); } }
    if (sw >= 0.05) { ctx.globalAlpha = Math.min(1, sw); ctx.fillStyle = '#bfe8ff'; ctx.strokeStyle = '#2a6a9a'; ctx.lineWidth = 6;
      const x0 = cx - 236, y0 = 96, s = 1.1; ctx.beginPath(); ctx.moveTo(x0, y0 - 34 * s); ctx.quadraticCurveTo(x0 + 22 * s, y0, x0, y0 + 16 * s); ctx.quadraticCurveTo(x0 - 22 * s, y0, x0, y0 - 34 * s); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = '#0b0b0b';
    this.faceTex.needsUpdate = true;
  }
  xKey() { return `${(this.sweat || 0).toFixed(2)}|${(this.wink || 0) >= 0.3 ? 1 : 0}|${(this.scrunch || 0) >= 0.3 ? 1 : 0}`; }
}
// this frame's face extras (the face repaints only when they change)
const fx = (ch, o = {}) => { ch.sweat = q20(o.sweat || 0); ch.wink = o.wink || 0; ch.scrunch = o.scrunch || 0; if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } };

// ================================================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { rest: V(0, 0, 0), street: V(1000, 0, 0), stage: V(-1000, 0, 0), living: V(0, 0, 1000), video: V(1000, 0, 1000) };
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  Object.assign(O, { chair: O.street, street91: O.street });
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, place, cast, holdIn, holdBoth, handsToFace, clap, crossArms, chin, scratchHead, handOf, fwd, rightOf, seatY, sway } = P;
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // ---------------------------------------------------------------- effects: sprites, dynamic canvases, props
  const TEX = Object.fromEntries(['star', 'excl', 'q', 'glow', 'spark', 'smoke', 'dust', 'steam', 'puf', 'impact', 'drop', 'note', 'pop', 'pum', 'pop!', 'clac', 'bip', 'hmm', 'uf', 'gulp', 'no', 'aah', 'ha', 'tick', 'streak', 'wind', 'heart', 'ring', 'cork'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 460 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || o.map || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? !o.top; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.sx) s.scale.x = size * o.sx; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const sparkle = (c, P0, t0, o = {}) => { const a = c.t - t0; if (a < 0 || a > (o.dur ?? 0.6)) return; const n = o.n ?? 8, R = o.r ?? 0.5, k = 1 - a / (o.dur ?? 0.6);
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 7); spr(i % 2 ? 'spark' : 'star', P0.clone().add(V(Math.cos(ang) * R * (0.4 + a * 2), Math.sin(ang) * R * (0.4 + a * 2) * 0.8, 0.05)), (o.s ?? 0.16) * k * (0.7 + 0.5 * hash(i, 8)), { rot: ang + a * 4, add: !!o.add, top: !!o.top }); } };
  const puff = (t, P0, t0, o = {}) => { const a = t - t0, d = o.dur ?? 0.9; if (a < 0 || a > d) return; const n = o.n ?? 10;
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 3), r = (o.r ?? 0.6) * (0.3 + 1.2 * smooth(a / d)); spr(o.kind || 'dust', P0.clone().add(V(Math.cos(ang) * r, (o.up ?? 0.3) * a + 0.15 * Math.sin(i), Math.sin(ang) * r * (o.flat ?? 1))), (o.s ?? 0.9) * (0.6 + 0.8 * a / d), { op: (o.op ?? 0.7) * (1 - a / d), rot: i + a }); } };
  const gag = (w, h, map) => { const g = prop(new THREE.Group()); const m = plane(w, h, signMat(map, { depthTest: false })); m.renderOrder = 30; g.add(m); g.userData.m = m; return g; };
  const steam = (t, P0, o = {}) => { for (let i = 0; i < (o.n ?? 4); i++) { const a = ((t * 0.5) + i / (o.n ?? 4)) % 1; spr('steam', P0.clone().add(V(0.03 * Math.sin(i * 2 + t * 2), a * (o.h ?? 0.35), 0)), (o.s ?? 0.16) * (0.6 + a), { op: 0.55 * Math.sin(PI * a), rot: i + a }); } };
  // a camera flash: a white burst at P0 that snaps on and fades in 0.18 s (deterministic in t)
  const flashAt = (t, P0, t0, s = 0.5) => { const a = t - t0; if (a < 0 || a > 0.2) return 0; const k = a < 0.03 ? a / 0.03 : Math.exp(-(a - 0.03) / 0.05);
    spr('glow', P0, s * 1.6 * k, { add: true, op: 0.95 }); spr('spark', P0, s * k, { add: true, rot: 0.4 }); return k; };


  // speech bubbles for «I'll be back» (wide sprites, spr(kind, P, size, { sx: 2.4 })): wonky (it sounds bad), clean, and big
  const bubTex = (st) => canvasTex(512, 220, (c, W, H) => { c.clearRect(0, 0, W, H); c.lineJoin = 'round'; c.lineWidth = 10; c.strokeStyle = '#111'; c.fillStyle = st === 'tv' ? '#ffd43b' : '#fffaf0';
    c.beginPath(); if (st === 'wonky') { for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2, r = 1 + 0.06 * Math.sin(i * 2.7) + (i % 2 ? 0.035 : 0); c.lineTo(W / 2 + Math.cos(a) * (W / 2 - 16) * r * 0.96, H * 0.44 + Math.sin(a) * (H * 0.36) * r); } } else c.ellipse(W / 2, H * 0.44, W / 2 - 14, H * 0.38, 0, 0, 7);
    c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(W * 0.3, H * 0.74); c.lineTo(W * 0.22, H * 0.98); c.lineTo(W * 0.42, H * 0.78); c.fill(); c.stroke(); c.fillRect(W * 0.29, H * 0.68, W * 0.14, 14);
    const s = "I'LL BE BACK"; c.font = `900 66px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (st === 'wonky') { let x = W / 2 - c.measureText(s).width / 2; for (let i = 0; i < s.length; i++) { const ch = s[i], w = c.measureText(ch).width; c.save(); c.translate(x + w / 2, H * 0.46 + 14 * Math.sin(i * 2.1)); c.rotate(0.28 * Math.sin(i * 1.7 + 0.5)); c.scale(1 + 0.18 * Math.sin(i * 3.1), 1 + 0.22 * Math.cos(i * 2.3)); c.fillStyle = i % 3 === 1 ? '#7a5a3a' : '#5a6a3a'; c.fillText(ch, 0, 0); c.restore(); x += w; }
      c.strokeStyle = '#7a5a3a'; c.lineWidth = 5; for (const [x0, y0] of [[60, 40], [452, 52], [440, 150]]) { c.beginPath(); for (let k = 0; k < 4; k++) c.lineTo(x0 + 10 * k, y0 + (k % 2 ? 8 : -8)); c.stroke(); } }
    else { c.fillStyle = st === 'tv' ? '#111' : '#e8323a'; c.fillText(s, W / 2, H * 0.46); } });
  const BUB = { wonky: bubTex('wonky'), clean: bubTex('clean'), tv: bubTex('tv') };

  // ---- gesture helpers
  const arms = (ch, rA, lA) => { const r = ch.arms.find((a) => a.side === -1), l = ch.arms.find((a) => a.side === 1);
    if (rA) { r.sh.rotation.x += rA[0]; r.sh.rotation.z += rA[1]; r.el.rotation.x += rA[2]; } if (lA) { l.sh.rotation.x += lA[0]; l.sh.rotation.z += lA[1]; l.el.rotation.x += lA[2]; } };
  const blendReach = (c, side, T, k, o = {}) => { if (k <= 0) return; const a = c.arms.find((x) => x.side === side), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
    reach(c, side, T, o); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };
  const pointAt = (c, side, T, k = 1, o = {}) => { if (k <= 0) return; c.root.updateMatrixWorld(true); const a = c.arms.find((x) => x.side === side), S0 = a.sh.getWorldPosition(V(0, 0, 0)), d = T.clone().sub(S0).normalize();
    blendReach(c, side, S0.addScaledVector(d, (o.ext ?? 0.6) * c.root.scale.x), k, { pole: o.pole || [side * 0.5, -1, 0] }); a.finger.visible = k > 0.4; };
  // a finger to the lips («chsss»): the hand just under the chin, the forearm up, the finger over the mouth
  const shh = (c, side, k = 1) => { if (k <= 0) return; const a = c.arms.find((x) => x.side === side); blendReach(c, side, front(c, 0.47, (side < 0 ? 1 : -1) * 0.03, -0.4), k, { toFace: true, pole: [side * 0.5, -1, -0.1] }); a.finger.visible = k > 0.5; a.finger.scale.setScalar(1.3); };
  // a finger wagging «no»: the forearm up beside the face, rocking from side to side
  // (the hand up at eye level, beside the face: o.t0 = the time of the first beat, o.beat = seconds between beats)
  const wagNo = (c, side, t, k = 1, o = {}) => { if (k <= 0) return; const a = c.arms.find((x) => x.side === side), w = Math.cos((t - (o.t0 ?? 0)) * PI / (o.beat ?? 0.27));
    blendReach(c, side, front(c, 0.5, (side < 0 ? 1 : -1) * (0.58 + 0.1 * w), -0.3), k, { toFace: true, pole: [side, -1, 0] }); a.finger.visible = k > 0.5; a.finger.scale.setScalar(1.4); };
  const thumbOf = (c, side) => { const a = c.arms.find((x) => x.side === side); const hand = a.el.children.find((m) => m.isMesh && m.children.some((k) => k.isMesh && !k.userData.outline)); return hand.children.find((k) => k.isMesh && !k.userData.outline); };
  const THUMB0 = new Map();
  const thumbUp = (c, side, k) => { const th = thumbOf(c, side); if (!THUMB0.has(th)) THUMB0.set(th, th.position.clone()); const p0 = THUMB0.get(th); th.position.copy(p0).lerp(V(-side * 0.035, 0.1, 0.02), k); th.scale.set(1, 1 + 1.2 * k, 1); };
  const thumbReset = () => { for (const [th, p0] of THUMB0) { th.position.copy(p0); th.scale.set(1, 1, 1); } };
  const inHand = (c, side, p, o = {}) => { c.root.updateMatrixWorld(true); const a = c.arms.find((x) => x.side === side); p.visible = true; a.grip.getWorldPosition(p.position); a.grip.getWorldQuaternion(p.quaternion);
    if (o.rot) p.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.rot))); if (o.off) p.position.add(V(...o.off).applyQuaternion(p.quaternion)); p.scale.setScalar((o.s ?? 1) * (p.userData.s0 || 1)); return p; };
  const waveArm = (c, side, t, k = 1, amp = 1) => { c.root.updateMatrixWorld(true); const a = c.arms.find((x) => x.side === side), S0 = a.sh.getWorldPosition(V()), sc = c.root.scale.x;
    const T = S0.addScaledVector(rightOf(c.root), -side * (0.55 + 0.14 * amp * Math.sin(t * 9)) * sc).addScaledVector(fwd(c.root), 0.28 * sc).add(V(0, (0.66 + 0.04 * Math.sin(t * 18)) * sc, 0));
    blendReach(c, side, T, k, { pole: [side * 1, -0.6, -0.2] }); };
  // lay a flat sign (a sticker) face up, its text upright for a viewer at C
  const faceUpTo = (p, C) => { const d = p.position.clone().sub(C); d.y = 0; d.normalize(); p.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-d.z, 0, d.x), d, V(0, 1, 0))); };
  // ---------------------------------------------------------------- set helpers
  const ad = (g, m) => { g.add(m); return m; };
  const chairF = (col = '#5a5e66') => { const c = new THREE.Group(); c.add(rbox(0.44, 0.05, 0.42, 0.015, col, 0, 0.46, 0, 0.006)); c.add(rbox(0.44, 0.3, 0.04, 0.015, col, 0, 0.78, -0.2, 0.006));
    for (const [x, z] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) c.add(cylM(0.015, 0.015, 0.46, '#2a2a30', x, 0.23, z, 0.002, 6)); return c; };
  const officeChair = (col = '#2a2a30') => { const c = new THREE.Group(); c.add(rbox(0.5, 0.1, 0.48, 0.04, col, 0, 0.48, 0, 0.008)); c.add(rbox(0.48, 0.62, 0.08, 0.05, col, 0, 0.88, -0.24, 0.008)); c.add(cylM(0.03, 0.03, 0.4, '#8a8e96', 0, 0.25, 0, 0.003, 8));
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; c.add(tube(V(0, 0.06, 0), V(Math.sin(a) * 0.3, 0.04, Math.cos(a) * 0.3), 0.02, '#2a2a30', 0.002, 6)); c.add(ball(0.03, '#111', Math.sin(a) * 0.3, 0.03, Math.cos(a) * 0.3, 0.002, 8)); } return c; };
  const fresnel = (o = {}) => { const g = new THREE.Group(), h = o.h ?? 2.2; for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; g.add(tube(V(0, 0.6, 0), V(Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55), 0.02, '#2a2a30', 0.002, 6)); }
    g.add(cylM(0.03, 0.03, h - 0.4, '#8a9098', 0, (h + 0.4) / 2 - 0.2, 0, 0.003, 8)); const hd = new THREE.Group(); hd.position.y = h; g.add(hd); const d = cylM(0.2, 0.2, 0.36, o.col || '#3a3e46', 0, 0, 0, 0.008, 18); d.rotation.x = PI / 2; hd.add(d);
    ad(hd, mesh(new THREE.CircleGeometry(0.17, 18), glowMat(o.glow || '#fff4dc'), { cast: false })).position.z = 0.185; for (const [x, y, rz] of [[0, 0.22, 0], [0, -0.22, PI]]) { const p = box(0.36, 0.16, 0.012, '#1e1e22', x, y, 0.24, 0.003); p.rotation.x = rz ? 0.5 : -0.5; hd.add(p); }
    g.userData.head = hd; return g; };
  const crt = (w, map, o = {}) => { const g = new THREE.Group(), h = w * 0.78; g.add(rbox(w * 0.92, h * 0.92, w * 0.8, 0.04, o.col || '#2a2a30', 0, 0, -w * 0.42, 0.01)); g.add(rbox(w * 1.02, h * 1.02, 0.08, 0.03, o.col || '#2a2a30', 0, 0, 0.02, 0.01));
    const scr = mesh(new THREE.PlaneGeometry(w * 0.84, h * 0.82), glowMat('#ffffff', { map }), { cast: false }); scr.position.z = 0.065; g.add(scr); g.userData.scr = scr; return g; };
  const flatScreen = (w, map, o = {}) => { const g = new THREE.Group(), h = w * (o.ar ?? 0.5625); g.add(rbox(w + 0.04, h + 0.04, 0.05, 0.01, o.col || '#16161a', 0, 0, 0, 0.006));
    const scr = mesh(new THREE.PlaneGeometry(w, h), glowMat('#ffffff', { map }), { cast: false }); scr.position.z = 0.027; g.add(scr); g.userData.scr = scr;
    if (o.stand !== false) { g.add(cylM(0.03, 0.03, 0.3, '#2a2a30', 0, -h / 2 - 0.15, -0.04, 0.003, 8)); g.add(rbox(0.3, 0.02, 0.2, 0.01, '#2a2a30', 0, -h / 2 - 0.3, -0.04, 0.003)); } return g; };
  // instanced toon parts with an instanced outline (crowds)
  const inst = (g, geo, col, n, th = 0.008) => { const m = new THREE.InstancedMesh(geo, toonMat('#ffffff'), n); m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; g.add(m);
    const o = new THREE.InstancedMesh(geo, outlineMatI(th), n); o.instanceMatrix = m.instanceMatrix; o.frustumCulled = false; m.add(o); const c = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(typeof col === 'function' ? col(i) : col)); return m; };
  const outlineMatI = (th) => outlineMat(th);
  const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _s4 = new THREE.Vector3(), _e4 = new THREE.Euler();
  const setI = (m, i, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { _q4.setFromEuler(_e4.set(rx, ry, rz)); _m4.compose(_s4.set(x, y, z), _q4, V(sx, sy, sz)); m.setMatrixAt(i, _m4); };
  const palmT = (h = 7, seed = 1) => { const g = new THREE.Group(), n = 8, lean = 0.9 * (hash(seed, 2) - 0.3);
    for (let i = 0; i < n; i++) { const u = i / n; g.add(cylM(0.2 - 0.06 * u, 0.22 - 0.06 * u, h / n + 0.05, '#8a6a44', lean * Math.sin(u * 1.6), (i + 0.5) * h / n, 0, 0.008, 10)); }
    const top = V(lean * Math.sin(1.6), h, 0), fm = toonMat(hash(seed, 5) > 0.5 ? '#3a8a3a' : '#2e7a34', { side: THREE.DoubleSide });
    for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2 + hash(seed, k), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(1.6, 0.45, 3.2, -0.2); sh.quadraticCurveTo(1.6, -0.1, 0, 0);
      const f = outline(mesh(new THREE.ShapeGeometry(sh, 8), fm), 0.02); const piv = new THREE.Group(); piv.position.copy(top); piv.rotation.set(0, a, -0.35 - 0.3 * hash(seed, k + 9)); piv.add(f); f.rotation.x = PI / 2 * 0.2; g.add(piv); }
    g.add(ball(0.32, '#5a4a2a', top.x, top.y - 0.2, top.z, 0.01)); return g; };
  const car = (col, seed = 1) => { const g = new THREE.Group(); g.add(rbox(4.2, 0.8, 1.8, 0.25, col, 0, 0.6, 0, 0.012)); g.add(rbox(2.4, 0.65, 1.65, 0.25, col, -0.2, 1.25, 0, 0.012)); g.add(rbox(2.2, 0.5, 1.68, 0.2, '#9ac0d8', -0.2, 1.27, 0, 0)); 
    for (const [x, z] of [[-1.35, 0.85], [1.35, 0.85], [-1.35, -0.85], [1.35, -0.85]]) { const w = cylM(0.36, 0.36, 0.26, '#1a1a1e', x, 0.36, z, 0.006, 16); w.rotation.x = PI / 2; g.add(w); } g.add(box(0.1, 0.18, 1.4, '#fff4c8', 2.1, 0.7, 0, 0)); return g; };

  // ---- camera helpers: aim(H, o) frames the point H (world) at screen (o.sx, o.sy) from a camera o.d away, at azimuth
  // o.az (0 = on the +z side of H, PI/2 = on the +x side) and elevation o.el (radians, + = above), vertical fov o.fov
  const ASPECT = 1080 / 1920;
  const aim = (H, o = {}) => { const d = o.d ?? 2, az = o.az ?? 0, el = o.el ?? 0, fov = o.fov ?? 45, sx = o.sx ?? 0.5, sy = o.sy ?? 0.4;
    const pos = H.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d));
    const f = H.clone().sub(pos).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), th = Math.tan(fov * PI / 360);
    const look = H.clone().addScaledVector(u, -(0.5 - sy) * 2 * th * d).addScaledVector(r, -(sx - 0.5) * 2 * th * ASPECT * d);
    return { pos, look, fov, roll: o.roll || 0 }; };
  const mixCam = (A, B, u) => ({ pos: A.pos.clone().lerp(B.pos, u), look: A.look.clone().lerp(B.look, u), fov: lerp(A.fov, B.fov, u), roll: lerp(A.roll || 0, B.roll || 0, u) });
  // a camera basis (for props glued to the lens): from { pos, look, roll }
  const camBasis = (C) => { const f = C.look.clone().sub(C.pos).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), cr = Math.cos(C.roll || 0), sr = Math.sin(C.roll || 0);
    return { f, r: r.clone().multiplyScalar(cr).addScaledVector(u, sr), u: u.clone().multiplyScalar(cr).addScaledVector(r, -sr) }; };

  // ================================================================ the cast (generic toons, no likeness)
  const mk = (p, seed, scale = 1) => { const c = new Toon({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const YS = 1.18;   // you: a huge strongman
  const you = mk(PAL.you83, 7, YS), mach = mk(PAL.mach, 7, YS), hero = mk(PAL.hero, 7, YS);
  const dir = mk(PAL.dir, 21, 0.93), waiter = mk(PAL.waiter, 23, 1.0), dinA = mk(PAL.dinA, 25, 0.94), dinB = mk(PAL.dinB, 27, 1.0);
  const scr = mk(PAL.scr, 31, 0.92), snd = mk(PAL.snd, 33, 0.98), sarge = mk(PAL.sarge, 35, 1.04);
  const c1 = mk(PAL.c1, 41, 1.0), c2 = mk(PAL.c2, 43, 0.97), c3 = mk(PAL.c3, 45, 1.02), c4 = mk(PAL.c4, 47, 0.95);
  const dad = mk(PAL.dad, 51, 1.0), mom = mk(PAL.mom, 53, 0.94), girl = mk(PAL.girl, 55, 0.6), clerk = mk(PAL.clerk, 57, 0.98), kid = mk(PAL.kid, 59, 0.58);
  cast({ actor: you, actor_maquina: mach, actor_heroe: hero, director: dir, camarero: waiter, comensal1: dinA, comensal2: dinB, script: scr, sonido: snd, sargento: sarge,
    tecnico1: c1, tecnico2: c2, tecnico3: c3, tecnico4: c4, padre: dad, madre: mom, nina: girl, dependiente: clerk, nino: kid });
  const ALL = [you, mach, hero, dir, waiter, dinA, dinB, scr, snd, sarge, c1, c2, c3, c4, dad, mom, girl, clerk, kid];
  const YOUS = [you, mach, hero];
  // the front of the torso capsule (radius 0.27, straight part y 0.26..0.46), as in Character._outfit
  const RZ = (y) => { const d = y > 0.46 ? y - 0.46 : y < 0.26 ? 0.26 - y : 0; return Math.sqrt(Math.max(0, 0.0729 - d * d)); };
  const lathe = (y0, y1, off, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const y = lerp(y0, y1, i / n); return new THREE.Vector2(RZ(y) + off, y); });
  const headSpace = (c) => { const g = new THREE.Group(); g.scale.copy(c.headMesh.scale); c.head.add(g); return g; };
  const onSphere = (r, th, ph) => V(r * Math.sin(th) * Math.sin(ph), r * Math.cos(th), r * Math.sin(th) * Math.cos(ph));
  const armOf = (c, side) => c.arms.find((a) => a.side === side);

  // ---- long light-brown curls down to the nape (you): a cap, a fringe above the brows, curls over the ears and the
  // nape. o.under: only below a beanie (sides and back). Returns { g, mats } (g sways in the wind: hairWind)
  const curls = (c, o = {}) => { const g = headSpace(c), mats = [toonMat(HAIR1), toonMat(HAIR2)], R = 0.42;
    if (!o.under) { const cap = outline(mesh(new THREE.SphereGeometry(R * 1.04, 36, 16, 0, PI * 2, 0, 1.05), mats[0]), 0.012); cap.position.set(0, 0.02, -0.03); g.add(cap); }
    const back = mesh(new THREE.SphereGeometry(R * 1.025, 36, 20, PI * 1.14, PI * 0.72, o.under ? 1.35 : 0.9, o.under ? 0.75 : 1.15), mats[0]); back.position.set(0, 0.02, -0.03); g.add(back);
    const lim = (a) => (o.under ? (a < 1.3 ? -1 : a < 1.8 ? 1.9 : 2.3) : (a < 0.85 ? 0.98 : a < 1.3 ? 1.38 : a < 1.8 ? 1.9 : 2.3));
    let i = 0; for (let th = o.under ? 1.5 : 0.3; th < 2.35; th += 0.16) { const n = Math.max(1, Math.round(16 * Math.sin(th))); for (let k = 0; k < n; k++) { const ph = (k / n) * PI * 2 + th * 1.3, a = Math.abs(Math.atan2(Math.sin(ph), Math.cos(ph)));
      if (th > lim(a)) continue; const edge = th > lim(a) - 0.3; if (!edge && hash(i, 3) < 0.55) { i++; continue; }
      const r = (edge ? 0.068 : 0.058) * (0.85 + 0.3 * hash(i, 5)), m = outline(mesh(new THREE.SphereGeometry(r, 12, 9), mats[hash(i, 9) < 0.4 ? 1 : 0]), 0.007); m.position.copy(onSphere(R * (1.0 + (th > 1.9 ? 0.04 : 0)), th, ph)); g.add(m); i++; } }
    return { g, mats }; };
  const HY = curls(you), HH = curls(hero), HM = curls(mach, { under: true });
  // the wind in the hair (the hero's poster pose, the fan on the 1991 set): k 0..1
  const hairWind = (Hh, t, k) => { Hh.g.rotation.set(-0.08 * k + 0.03 * k * Math.sin(t * 11), 0.05 * k * Math.sin(t * 7), 0.04 * k * Math.sin(t * 9 + 1)); Hh.g.position.set(0, 0.01 * k, -0.03 * k); };
  // the strongman build: broad shoulders, thick sleeves and trousers (o: sleeve colours)
  const brawn = (c, o) => { c.bodyMesh.scale.set(1.14, 1, 0.86);
    for (const s of [-1, 1]) { const d = outline(mesh(new THREE.SphereGeometry(0.13, 18, 12), toonMat(o.shoulder)), 0.01); d.scale.set(1.1, 0.8, 1); d.position.set(s * 0.27, 0.56, 0); c.torso.add(d); }
    for (const a of c.arms) { const up = outline(mesh(new THREE.CapsuleGeometry(o.upR ?? 0.09, 0.14, 4, 12), toonMat(o.upper)), 0.009); up.position.y = -0.14; a.sh.add(up);
      if (o.sleeve) { const sl = outline(mesh(new THREE.CylinderGeometry(0.115, 0.105, 0.11, 16), toonMat(o.sleeve)), 0.009); sl.position.y = -0.05; a.sh.add(sl); }
      const fo = outline(mesh(new THREE.CapsuleGeometry(o.foR ?? 0.075, 0.13, 4, 12), toonMat(o.fore)), 0.009); fo.position.y = -0.13; a.el.add(fo);
      if (o.cuff) { const cf = outline(mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.06, 14), toonMat(o.cuff)), 0.006); cf.position.y = o.cuffY ?? -0.05; a.el.add(cf); }
      if (o.patch) { const pt = outline(mesh(new THREE.SphereGeometry(0.065, 12, 8), toonMat(o.patch)), 0.005); pt.scale.set(1, 1.2, 0.5); pt.position.set(0, 0.0, -0.07); a.el.add(pt); } }
    for (const L of c.legs) { const th = outline(mesh(new THREE.CylinderGeometry(0.115, 0.1, 0.27, 16), toonMat(o.legs)), 0.008); th.position.y = -0.14; L.pivot.add(th);
      const sh = outline(mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.22, 16), toonMat(o.legs)), 0.008); sh.position.y = -0.11; L.knee.add(sh); } };
  brawn(you, { shoulder: '#d8a53a', upper: ASK, sleeve: '#d8a53a', fore: ASK, legs: '#d8c8a0' });
  brawn(mach, { shoulder: '#62652f', upper: '#6b6e3c', fore: '#6b6e3c', upR: 0.1, foR: 0.088, cuff: '#575a2e', cuffY: -0.24, patch: '#4e5126', legs: '#4a4a3a' });
  brawn(hero, { shoulder: '#5a88c0', upper: '#5a88c0', fore: ASK, cuff: '#46709e', cuffY: -0.02, legs: '#3a5a8a' });
  // the polo: a collar and a placket with two buttons; the big steel watch on the left wrist
  { const pm = toonMat('#c8962e'); for (const s of [-1, 1]) { const cl = outline(mesh(new RoundedBoxGeometry(0.17, 0.08, 0.03, 2, 0.012), pm), 0.008); cl.position.set(s * 0.08, 0.64, RZ(0.64) * 0.86 + 0.01); cl.rotation.set(-0.7, 0, s * 0.5); you.torso.add(cl); }
    const pk = rbox(0.05, 0.16, 0.012, 0.01, '#c8962e', 0, 0.55, RZ(0.55) * 0.86 + 0.006, 0.004); you.torso.add(pk); for (const y of [0.58, 0.51]) you.torso.add(ball(0.014, '#f4ecd8', 0, y, RZ(y) * 0.86 + 0.016, 0.002, 8));
    const a = armOf(you, 1); a.el.add(rbox(0.09, 0.07, 0.1, 0.02, '#c8ccd4', 0, -0.23, 0, 0.004)); const wf = cylM(0.04, 0.04, 0.02, '#f4f4f0', 0, -0.23, 0.055, 0.002, 14); wf.rotation.x = PI / 2; a.el.add(wf); }
  // your machine: the heather-grey T-shirt under the open coat, the coat (a lathe open at the front), the high collar,
  // the lapels; the beanie's leather patch off
  const heather = rtex(64, 64, (c, W, H) => { c.fillStyle = '#9a9aa2'; c.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { c.fillStyle = hash(i, 1) > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.16)'; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 2, 2); } }, 2, 2);
  const canvasT = rtex(64, 64, (c, W, H) => { c.fillStyle = '#6b6e3c'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 3) { c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, y, W, 1); } for (let x = 0; x < W; x += 3) { c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(x, 0, 1, H); } }, 3, 3);
  mach.bodyMesh.material = toonMat('#ffffff', { map: heather });
  { const coat = outline(mesh(new THREE.LatheGeometry(lathe(0.02, 0.7, 0.045, 14), 36, 0.36, 2 * PI - 0.72), toonMat('#ffffff', { map: canvasT, side: THREE.DoubleSide })), 0.012); coat.scale.set(1.14, 1, 0.9); mach.torso.add(coat);
    const col = outline(mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.2, 24, 1, true, 0.5, 2 * PI - 1.0), toonMat('#62652f', { side: THREE.DoubleSide })), 0.01); col.position.y = 0.76; mach.torso.add(col);
    for (const s of [-1, 1]) { const lp = outline(mesh(new RoundedBoxGeometry(0.13, 0.22, 0.03, 2, 0.012), toonMat('#5e612f')), 0.008); lp.position.set(s * 0.12, 0.44, RZ(0.44) * 0.9 + 0.035); lp.rotation.set(-0.22, s * 0.28, s * 0.4); mach.torso.add(lp);
      const bt = ball(0.02, '#3a3a2a', s * 0.2, 0.36, RZ(0.36) * 0.9 + 0.07, 0.003, 8); mach.torso.add(bt); }
    const belt = outline(mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 30, 2 * PI - 0.8), toonMat('#4e5126')), 0.006); belt.rotation.set(PI / 2, 0, PI / 2 + 0.4); belt.scale.set(1.14, 0.9, 1); belt.position.y = 0.22; mach.torso.add(belt);
    for (const m of mach.hatG.children) if (m.isMesh && m.geometry instanceof RoundedBoxGeometry) m.visible = false; }
  // the brass implant on the right temple: a plate, a ring, rivets and ONE turquoise eye (MACH.eye: its light, MACH.glow)
  const MACH = {};
  { const g = headSpace(mach), n = onSphere(1, 1.62, -1.05), P0 = n.clone().multiplyScalar(0.425); const piv = new THREE.Group(); piv.position.copy(P0); piv.quaternion.setFromUnitVectors(V(0, 0, 1), n); g.add(piv);
    const plate = outline(mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.03, 24), toonMat('#c8963a')), 0.008); plate.rotation.x = PI / 2; plate.position.z = 0.012; piv.add(plate);
    const ring = outline(mesh(new THREE.TorusGeometry(0.06, 0.018, 10, 24), toonMat('#e8c070')), 0.005); ring.position.z = 0.032; piv.add(ring);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + 0.3; piv.add(ball(0.012, '#8a5e1e', Math.cos(a) * 0.088, Math.sin(a) * 0.088, 0.03, 0.002, 6)); }
    MACH.eyeMat = new THREE.MeshBasicMaterial({ color: '#1e5a56', toneMapped: false });
    const eye = mesh(new THREE.SphereGeometry(0.042, 18, 12), MACH.eyeMat, { cast: false }); eye.position.z = 0.03; eye.scale.z = 0.7; piv.add(eye); MACH.eye = eye; MACH.piv = piv;
    MACH.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: TURQ, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); MACH.halo.position.z = 0.06; MACH.halo.scale.setScalar(0.3); piv.add(MACH.halo);
    MACH.light = new THREE.PointLight(TURQ, 0, 1.6, 1.6); MACH.light.position.z = 0.12; piv.add(MACH.light); }
  // the eye this frame: k 0..1 (lit), with a flicker on «bip»
  const EYE_ON = new THREE.Color('#3afff0').multiplyScalar(1.25);
  const eyeOn = (k) => { const e = clamp01(k); MACH.eyeMat.color.set('#1e5a56').lerp(EYE_ON, e); MACH.halo.material.opacity = 0.5 * e; MACH.halo.scale.setScalar(0.1 + 0.12 * e); MACH.light.intensity = 0.45 * e; };
  // the hero: the red quilted vest
  { const vm = toonMat('#d8322a', { side: THREE.DoubleSide }); const vest = outline(mesh(new THREE.LatheGeometry(lathe(0.06, 0.66, 0.06, 12), 32, 0.42, 2 * PI - 0.84), vm), 0.012); vest.scale.set(1.14, 1, 0.9); hero.torso.add(vest);
    for (const y of [0.16, 0.28, 0.4, 0.52]) { const q = outline(mesh(new THREE.TorusGeometry(RZ(y) + 0.062, 0.018, 6, 30, 2 * PI - 0.9), toonMat('#b8241e')), 0.004); q.rotation.set(PI / 2, 0, PI / 2 + 0.45); q.scale.set(1.14, 0.9, 1); q.position.y = y; hero.torso.add(q); } }
  // the director: thin, a checked shirt, a khaki vest with pockets, messy red hair, a pencil behind the ear; the red cap of
  // the set (DIR.cap, hidden by default)
  const DIR = {};
  dir.bodyMesh.scale.x = 0.88; dir.bodyMesh.material = toonMat('#ffffff', { map: rtex(64, 64, checkDraw('#3a6ab0', '#1a2e5e', 4), 3, 2) });
  { const vest = outline(mesh(new THREE.LatheGeometry(lathe(0.08, 0.66, 0.022, 12), 32, 0.42, 2 * PI - 0.84), toonMat('#b8a26a', { side: THREE.DoubleSide })), 0.01); vest.scale.set(0.9, 1, 0.84); dir.torso.add(vest);
    for (const [x, y] of [[0.12, 0.44], [-0.12, 0.44], [0.13, 0.24], [-0.13, 0.24], [0.17, 0.12], [-0.17, 0.12]]) { const pk = rbox(0.09, 0.07, 0.03, 0.01, '#9a8650', x, y, RZ(y) * 0.84 + 0.03, 0.005); pk.rotation.y = x * 2.2; dir.torso.add(pk); }
    if (dir.spikes) { dir.spikes.visible = true; dir.spikes.scale.setScalar(0.88); }
    const g = headSpace(dir); DIR.pencil = new THREE.Group(); DIR.pencil.position.set(-0.42, 0.06, 0.02); DIR.pencil.rotation.set(0.2, 0, 1.25); g.add(DIR.pencil);
    DIR.pencil.add(cylM(0.014, 0.014, 0.2, '#f0c030', 0, 0, 0, 0.003, 6)); DIR.pencil.add(cylM(0.014, 0.014, 0.03, '#f09aa8', 0, 0.11, 0, 0.002, 6)); const tip = mesh(new THREE.ConeGeometry(0.014, 0.035, 6), toonMat('#e8d0a0')); tip.position.y = -0.117; tip.rotation.x = PI; DIR.pencil.add(tip);
    DIR.cap = new THREE.Group(); g.add(DIR.cap); DIR.cap.visible = false;
    DIR.cap.add(outline(mesh(new THREE.SphereGeometry(0.44, 36, 16, 0, PI * 2, 0, 1.18), toonMat('#d8262a')), 0.014));
    const vis = outline(mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 28, 1, false, -PI / 2, PI), toonMat('#b81e22')), 0.01); vis.position.set(0, 0.16, 0.28); vis.rotation.x = 0.15; vis.scale.z = 0.95; DIR.cap.add(vis);
    DIR.cap.add(ball(0.035, '#b81e22', 0, 0.44, 0, 0.004, 10));
    // the watch on the left wrist (take2)
    armOf(dir, 1).el.add(rbox(0.07, 0.05, 0.07, 0.015, '#2a2a30', 0, -0.21, 0, 0.004)); }
  const capOn = (on) => { DIR.cap.visible = on; if (dir.spikes) dir.spikes.visible = !on; DIR.pencil.visible = !on; };
  // the waiter: black waistcoat, bow tie, a white cloth over the forearm
  { const vest = outline(mesh(new THREE.LatheGeometry(lathe(0.12, 0.62, 0.02, 10), 30, 0.32, 2 * PI - 0.64), toonMat('#1a1a1e', { side: THREE.DoubleSide })), 0.01); vest.scale.z = 0.84; waiter.torso.add(vest);
    for (const s of [-1, 1]) { const b = mesh(new THREE.ConeGeometry(0.05, 0.09, 4), toonMat('#1a1a1e')); b.rotation.z = s * PI / 2; b.position.set(s * 0.045, 0.66, RZ(0.66) * 0.84 + 0.03); waiter.torso.add(b); }
    waiter.torso.add(ball(0.02, '#1a1a1e', 0, 0.66, RZ(0.66) * 0.84 + 0.035, 0.003, 8)); armOf(waiter, 1).el.add(rbox(0.16, 0.03, 0.2, 0.01, '#f8f8f4', 0, -0.08, 0, 0.004)); }
  // the diner in the suit, the script supervisor's big curls
  { const g = headSpace(scr); for (let i = 0; i < 26; i++) { const th = 0.3 + 1.5 * hash(i, 1), ph = PI * 2 * hash(i, 2); if (Math.abs(Math.atan2(Math.sin(ph), Math.cos(ph))) < 0.9 && th > 1.0) continue; const m = outline(mesh(new THREE.SphereGeometry(0.11, 10, 8), toonMat(i % 3 ? '#6a3a1e' : '#8a4e28')), 0.006); m.position.copy(onSphere(0.47, th, ph)); g.add(m); } }
  // the sound man's headphones (the left cup comes off: SND.cup)
  const SND = {};
  { const g = headSpace(snd); const band = outline(mesh(new THREE.TorusGeometry(0.46, 0.03, 8, 30, PI), toonMat('#2a2a30')), 0.006); band.position.y = 0.04; g.add(band);
    SND.cup = new THREE.Group(); SND.cup.position.set(0.47, 0.0, 0); g.add(SND.cup); const cR = outline(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 20), toonMat('#2a2a30')), 0.008); cR.rotation.z = PI / 2; SND.cup.add(cR); { const cc = cylM(0.1, 0.1, 0.09, '#d8a020', 0, 0, 0, 0, 16); cc.rotation.z = PI / 2; SND.cup.add(cc); }
    const cL = outline(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 20), toonMat('#2a2a30')), 0.008); cL.rotation.z = PI / 2; cL.position.set(-0.47, 0, 0); g.add(cL);
    // the recorder on its strap
    snd.torso.add(rbox(0.3, 0.18, 0.12, 0.02, '#8a8e96', 0.08, 0.16, RZ(0.16) * 0.84 + 0.07, 0.006)); for (let i = 0; i < 3; i++) { const kn = cylM(0.018, 0.018, 0.03, '#2a2a30', -0.02 + i * 0.07, 0.2, RZ(0.2) * 0.84 + 0.14, 0.002, 8); kn.rotation.x = PI / 2; snd.torso.add(kn); }
    const strap = outline(mesh(new THREE.TorusGeometry(0.3, 0.015, 5, 24, PI * 1.1), toonMat('#3a3a40')), 0.003); strap.rotation.set(0.3, 0, -2.2); strap.position.set(0, 0.42, 0.05); snd.torso.add(strap); }
  // the sergeant extra: no badge on the cap, a belly
  for (const m of sarge.hatG.children) if (m.isMesh && m.geometry.type === 'SphereGeometry' && Math.abs((m.geometry.parameters.radius || 0) - 0.045) < 1e-4) m.material = toonMat('#26365e');
  sarge.bodyMesh.scale.set(1.1, 1, 0.95);
  // the family's pyjamas, the clerk's name tag, the kid's raincoat hood
  dad.bodyMesh.material = toonMat('#ffffff', { map: rtex(32, 64, (c, W, H) => { c.fillStyle = '#7aa0d8'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f4f8'; for (let x = 0; x < W; x += 12) c.fillRect(x, 0, 4, H); }, 3, 1) });
  girl.bodyMesh.material = toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#f4d040'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc((i % 3 + 0.5) * W / 3 + (Math.floor(i / 3) % 2) * 8, (Math.floor(i / 3) + 0.5) * H / 3, 5, 0, 7); c.fill(); } }, 2, 2) });
  clerk.torso.add(rbox(0.1, 0.05, 0.01, 0.008, '#f4f4f0', 0.12, 0.5, RZ(0.5) * 0.82 + 0.012, 0.003));
  // the crew's walkie-talkies (props in hand)
  const walkie = () => { const g = prop(new THREE.Group()); g.add(rbox(0.07, 0.16, 0.04, 0.01, '#1e1e22', 0, 0, 0, 0.004)); g.add(cylM(0.008, 0.008, 0.14, '#111', 0.02, 0.14, 0, 0.002, 6)); g.add(box(0.04, 0.03, 0.005, '#3a9a5a', 0, 0.03, 0.022, 0)); return g; };
  const WK = [walkie(), walkie(), walkie()];

  // ================================================================ sets
  // a neon sign: glowing letters on a transparent canvas (additive); returns the plane
  const neonTex = (s, col, o = {}) => tex(o.w ?? 512, o.h ?? 160, (c, W, H) => { c.clearRect(0, 0, W, H); if (o.mirror) { c.translate(W, 0); c.scale(-1, 1); }
    c.lineJoin = 'round'; c.font = `900 ${Math.round(H * (o.size ?? 0.62))}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; let z = H * (o.size ?? 0.62); while (c.measureText(s).width > W * 0.9 && z > 8) { z -= 2; c.font = `900 ${z}px ${CH}`; }
    c.shadowColor = col; c.shadowBlur = H * 0.18; c.strokeStyle = col; c.lineWidth = H * 0.07; for (let i = 0; i < 2; i++) c.strokeText(s, W / 2, H / 2 + 2);
    c.shadowBlur = H * 0.05; c.strokeStyle = '#ffffff'; c.lineWidth = H * 0.025; c.strokeText(s, W / 2, H / 2 + 2);
    if (o.frame) { c.shadowBlur = H * 0.15; c.strokeStyle = col; c.lineWidth = H * 0.04; c.beginPath(); c.roundRect(W * 0.02, H * 0.06, W * 0.96, H * 0.88, H * 0.2); c.stroke(); } });
  const neon = (g, s, col, w, h, x, y, z, o = {}) => { const m = plane(w, h, new THREE.MeshBasicMaterial({ map: neonTex(s, col, o), transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), x, y, z);
    m.rotation.y = o.ry || 0; m.renderOrder = 4; g.add(m); return m; };
  const glowSpr = (g, col, s, x, y, z, op = 0.8) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op })); sp.position.set(x, y, z); sp.scale.setScalar(s); g.add(sp); return sp; };
  // a soft reflection streak on wet asphalt (additive, lying on the ground, long along z)
  const streakTex = tex(64, 256, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.25, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const h = c.createLinearGradient(0, 0, W, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = h; c.fillRect(0, 0, W, H); });
  const wetStreak = (g, col, x, z, w, l, op = 0.5) => { const m = plane(w, l, new THREE.MeshBasicMaterial({ map: streakTex, color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), x, 0.012, z + l / 2 - l * 0.25);
    m.rotation.x = -PI / 2; m.renderOrder = 1; g.add(m); return m; };
  const textPlane = (g, draw, w, h, x, y, z, ry = 0, res = 256) => { const m = plane(w, h, toonMat('#ffffff', { map: tex(Math.round(res * w / Math.max(w, h)) * 2, Math.round(res * h / Math.max(w, h)) * 2, draw) }), x, y, z); m.rotation.y = ry; g.add(m); return m; };

  // ---------------------------------------------------------------- 1. the restaurant (Los Angeles, 1983): a window booth
  // the booth: the table (0, 0.76, -0.55) runs from the window (z -1.15); benches x ±0.8 (seat top 0.46); you at x 0.78 facing
  // -x, the director at x -0.78 facing +x. Outside the glass: the sidewalk, palms, parked cars, the facades across the street
  const R = { seatTop: 0.46, table: V(0, 0.775, -0.55) };
  {
    const g = G.rest;
    // floor: terracotta and cream tiles; the aisle carpet runner
    const fl = plane(16, 12, toonMat('#ffffff', { map: rtex(256, 256, tileDraw('#c86a3e', '#8a4a2a', 4, '#efe2c8'), 10, 7.5) }), 0, 0, 1.6); fl.rotation.x = -PI / 2; g.add(fl);
    g.add(flat(12, 1.1, '#8a2a2a', 0, 0.006, 1.15));
    // the window wall: wainscot, mullions, the glass, the top wall with the sign
    g.add(rbox(16, 0.92, 0.14, 0.02, toonMat('#ffffff', { map: rtex(256, 64, woodDraw('#6a3e22', '#4a2a16', 4), 8, 1) }), 0, 0.46, -1.22, 0.01));
    g.add(box(16, 0.06, 0.24, '#4a2a16', 0, 0.94, -1.16, 0.006));
    g.add(box(16, 1.0, 0.16, '#e8d8b8', 0, 3.3, -1.22, 0.01));
    g.add(box(16, 0.1, 0.2, '#4a2a16', 0, 2.82, -1.2, 0.006));
    for (let x = -7.5; x <= 7.5; x += 2.5) g.add(box(0.1, 1.9, 0.16, '#4a2a16', x, 1.88, -1.2, 0.006));
    const glass = plane(16, 1.9, new THREE.MeshBasicMaterial({ color: '#cfe8f4', transparent: true, opacity: 0.12, depthWrite: false }), 0, 1.88, -1.21); glass.renderOrder = 3; g.add(glass);
    // the mirrored neon on the glass (read from the street): «PASTA»
    neon(g, 'PASTA', '#ff5aa8', 1.3, 0.42, 2.6, 2.45, -1.19, { mirror: true });
    neon(g, '♥', '#ff5aa8', 0.32, 0.32, 3.45, 2.45, -1.19, {});
    // the reflection of the hero in the glass (no2): a painted plane, faded in per frame
    R.refl = plane(1.3, 1.6, new THREE.MeshBasicMaterial({ map: tex(320, 400, (c, W, H) => { c.clearRect(0, 0, W, H); const gg = c.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.45, W * 0.7); gg.addColorStop(0, 'rgba(255,220,150,0.55)'); gg.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = gg; c.fillRect(0, 0, W, H);
      actorArt(c, W / 2, H * 0.34, W * 0.2, { look: 'hero', smile: 0.9, wind: 0.8, wink: 1 }); }), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), 0.55, 1.75, -1.205); R.refl.renderOrder = 4; g.add(R.refl);
    // outside: sidewalk, curb, street, parked cars, palms, facades, the sky
    g.add(flat(40, 3, '#c8c0b0', 0, 0.02, -2.7)); g.add(box(40, 0.14, 0.25, '#a8a090', 0, 0.07, -4.2, 0)); g.add(flat(40, 10, '#4a4a50', 0, 0.01, -9.2));
    for (let x = -18; x < 18; x += 3) g.add(flat(1.4, 0.14, '#e8d870', x, 0.015, -9.2));
    { const c1 = car('#c8a050'); c1.position.set(-1.8, 0, -5.4); g.add(c1); const c2 = car('#3a6aa0'); c2.position.set(4.6, 0, -5.4); c2.rotation.y = PI; g.add(c2); const c3 = car('#a83a3a'); c3.position.set(-7.5, 0, -12.4); g.add(c3); }
    for (const [x, z, h, s] of [[-4.2, -3.6, 7.5, 1], [1.4, -3.6, 8.4, 2], [7.4, -3.6, 7.8, 3], [-10, -15, 9, 4], [-2, -15, 8.2, 5], [6, -15, 9.4, 6]]) { const p = palmT(h, s); p.position.set(x, 0, z); g.add(p); }
    const FAC = [['#f0c8a0', 'DONUTS'], ['#a8d0c8', 'MOTEL'], ['#f4e0a0', 'BARBER'], ['#e8a8b8', 'TACOS'], ['#c8c8e8', 'RECORDS']];
    FAC.forEach(([col, s], i) => { const x = -12 + i * 6; g.add(box(5.8, 6, 1, col, x, 3, -15.8, 0.012)); g.add(box(4.6, 2.4, 0.05, '#2a3a4a', x, 1.4, -15.28, 0)); g.add(box(5.8, 0.3, 1.4, '#ffffff', x, 2.9, -15.2, 0.008));
      textPlane(g, signDraw(s, '#fffaf0', '#c8322a'), 3.4, 0.8, x, 3.9, -15.25); });
    const sky = plane(80, 30, new THREE.MeshBasicMaterial({ map: tex(16, 256, (c, W, H) => { const gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#3a8ad8'); gg.addColorStop(0.6, '#9ad0f0'); gg.addColorStop(1, '#f6e6c8'); c.fillStyle = gg; c.fillRect(0, 0, W, H); }), fog: false, toneMapped: false }), 0, 12, -30); g.add(sky);
    // the room: side walls with striped wallpaper and framed photos, the back wall, sconces, pendant lamps
    const wp = rtex(128, 128, (c, W, H) => { c.fillStyle = '#2e5a44'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a6e54'; for (let x = 0; x < W; x += 32) c.fillRect(x, 0, 14, H); c.fillStyle = 'rgba(240,210,140,0.5)'; for (let x = 7; x < W; x += 32) c.fillRect(x, 0, 2, H); }, 6, 2);
    for (const s of [-1, 1]) { const w = box(0.14, 3.6, 8, toonMat('#ffffff', { map: wp }), s * 6.2, 1.8, 2.8, 0.01); g.add(w);
      for (let i = 0; i < 3; i++) { const fr = rbox(0.05, 0.6, 0.8, 0.01, '#c8a050', s * 6.1, 1.9, 0.3 + i * 1.6, 0.006); g.add(fr); g.add(box(0.02, 0.5, 0.7, ['#d8c8a0', '#a8c0d8', '#e8b8a0'][i], s * 6.07, 1.9, 0.3 + i * 1.6, 0)); } }
    g.add(box(12.6, 3.6, 0.14, toonMat('#ffffff', { map: wp }), 0, 1.8, 6.8, 0.01));
    // the booths along the window (x -2.7, 0, 2.7): tufted green leather benches, a checked tablecloth
    const leather = toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#2f7a52'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(8 + i * 16 + (j % 2) * 8, 8 + j * 16, 3, 0, 7); c.fill(); } }, 2, 2) });
    const cloth = toonMat('#ffffff', { map: rtex(64, 64, checkDraw('#f4f0e8', '#d8323a', 4), 2, 2) });
    R.booth = (cx) => { const b = new THREE.Group(); b.position.set(cx, 0, 0); g.add(b);
      for (const s of [-1, 1]) { b.add(rbox(0.5, 0.16, 1.15, 0.05, leather, s * 0.86, 0.38, -0.58, 0.01)); b.add(box(0.5, 0.3, 1.15, '#4a2a16', s * 0.86, 0.15, -0.58, 0.008)); b.add(rbox(0.16, 0.85, 1.15, 0.06, leather, s * 1.13, 0.86, -0.58, 0.01)); b.add(box(0.06, 1.38, 1.2, '#4a2a16', s * 1.24, 0.69, -0.58, 0.008)); }
      b.add(rbox(1.0, 0.05, 0.9, 0.01, cloth, 0, 0.75, -0.55, 0.008)); b.add(cylM(0.05, 0.05, 0.72, '#2a2a2e', 0, 0.36, -0.55, 0.004, 10)); b.add(cylM(0.25, 0.28, 0.03, '#2a2a2e', 0, 0.015, -0.55, 0.004, 18));
      // bread sticks in a glass, the napkin holder, salt and pepper, a candle in a straw-covered bottle
      b.add(cylM(0.05, 0.04, 0.16, new THREE.MeshBasicMaterial({ color: '#dff0f4', transparent: true, opacity: 0.45 }), 0.2, 0.86, -1.0, 0.003, 12));
      for (let i = 0; i < 4; i++) { const st = cylM(0.011, 0.011, 0.32, '#e8c078', 0.2 + 0.02 * Math.cos(i * 2), 0.92, -1.0 + 0.02 * Math.sin(i * 2), 0.003, 6); st.rotation.set(0.15 * Math.sin(i * 2.4), 0, 0.15 * Math.cos(i * 2.4)); b.add(st); }
      b.add(rbox(0.1, 0.1, 0.05, 0.01, '#c8ccd4', -0.2, 0.83, -1.02, 0.004)); b.add(cylM(0.018, 0.018, 0.07, '#f4f4f4', -0.05, 0.81, -1.02, 0.003, 8)); b.add(cylM(0.018, 0.018, 0.07, '#3a3a3a', -0.01, 0.81, -1.02, 0.003, 8));
      b.add(ball(0.07, '#3a6a2a', 0, 0.85, -0.98, 0.004, 14)); b.add(cylM(0.018, 0.02, 0.12, '#3a6a2a', 0, 0.96, -0.98, 0.003, 8)); b.add(cylM(0.012, 0.012, 0.06, '#f4ecd8', 0, 1.04, -0.98, 0.002, 8));
      return b; };
    for (const x of [-2.7, 0, 2.7]) R.booth(x);
    R.flame = glowSpr(g, '#ffb050', 0.08, 0, 1.08, -0.98, 0.9);
    // the fringe lamp over the main table (hidden in the top shot)
    R.lamp = new THREE.Group(); R.lamp.position.set(0, 2.3, -1.0); g.add(R.lamp); R.lamp.userData.sway = { amp: 0.022, pivot: 1.5 };   // motor 3: it swings from its cord
    { const sh = outline(mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.24, 20, 1, true), toonMat('#d8902a', { side: THREE.DoubleSide })), 0.008); R.lamp.add(sh);
      for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; R.lamp.add(cylM(0.006, 0.006, 0.08, '#8a3a1a', Math.cos(a) * 0.3, -0.16, Math.sin(a) * 0.3, 0, 4)); }
      R.lamp.add(cylM(0.008, 0.008, 1.4, '#2a2a2a', 0, 0.8, 0, 0, 4)); const b = mesh(new THREE.SphereGeometry(0.06, 12, 8), K.emissive('#ffd890', 4), { cast: false }); b.position.y = -0.05; R.lamp.add(b);
      const pl = new THREE.PointLight('#ffd890', 1.2, 4, 1.4); pl.position.y = -0.15; R.lamp.add(pl); }
    for (const x of [-2.7, 2.7]) K.lamp(g, { kind: 'pendant', x, y: 2.1, z: -0.78, color: '#ffd890', shade: '#d8902a', light: { intensity: 0.9, distance: 3.5 } });
    // the middle of the room: round tables with chairs, the dessert cart, a host stand, a big plant
    for (const [x, z] of [[-2.2, 2.4], [1.8, 2.6], [4.4, 1.8], [-4.6, 2.0]]) { g.add(cylM(0.55, 0.55, 0.04, cloth, x, 0.75, z, 0.008, 24)); g.add(cylM(0.04, 0.04, 0.73, '#2a2a2e', x, 0.37, z, 0.003, 8));
      for (let k = 0; k < 3; k++) { const ch = chairF('#7a4a2a'); const a = k / 3 * PI * 2 + x; ch.position.set(x + Math.sin(a) * 0.75, 0, z + Math.cos(a) * 0.75); ch.rotation.y = a + PI; g.add(ch); }
      g.add(cylM(0.1, 0.08, 0.02, '#f4f4f0', x + 0.15, 0.78, z, 0.003, 14)); g.add(cylM(0.035, 0.03, 0.12, new THREE.MeshBasicMaterial({ color: '#e8f4f8', transparent: true, opacity: 0.5 }), x - 0.15, 0.83, z + 0.1, 0.003, 10)); }
    R.cart = new THREE.Group(); R.cart.position.set(-1.7, 0, 1.0); g.add(R.cart);
    { R.cart.add(box(0.9, 0.04, 0.5, '#c8a050', 0, 0.85, 0, 0.006)); R.cart.add(box(0.9, 0.04, 0.5, '#c8a050', 0, 0.45, 0, 0.006)); for (const [x, z] of [[-0.42, -0.22], [0.42, -0.22], [-0.42, 0.22], [0.42, 0.22]]) R.cart.add(cylM(0.015, 0.015, 0.85, '#c8a050', x, 0.43, z, 0.002, 6));
      for (let i = 0; i < 3; i++) { R.cart.add(cylM(0.12, 0.12, 0.1, ['#f4e0e8', '#6a3a1e', '#f4d8a0'][i], -0.28 + i * 0.28, 0.93, 0, 0.004, 16)); R.cart.add(ball(0.025, '#d8323a', -0.28 + i * 0.28, 1.0, 0, 0.002, 8)); } }
    g.add(cylM(0.25, 0.2, 0.5, '#c8783a', 5.3, 0.25, 0.4, 0.008, 14)); for (let i = 0; i < 7; i++) { const lf = ball(0.3, '#3a8a3a', 5.3 + 0.25 * Math.cos(i), 0.8 + 0.12 * i, 0.4 + 0.25 * Math.sin(i * 2), 0.008, 10); lf.scale.set(1, 0.5, 0.6); lf.rotation.y = i; g.add(lf); }
    // things on our table: the folder «EL HÉROE», the sketch of the robot, two coffee cups, glasses, a wine bottle (waiter)
    R.folderTex = tex(320, 420, (c, W, H) => { c.fillStyle = '#e8c878'; c.fillRect(0, 0, W, H); c.fillStyle = '#d8b460'; c.fillRect(0, 0, W, 34); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8);
      c.fillStyle = '#fffaf0'; c.fillRect(30, 62, W - 60, 228); c.strokeRect(30, 62, W - 60, 228); chLetter(c, 'TERMINATOR', W / 2, 108, W - 90, 46, '#111', 0); fitLetter(c, 'PAPEL:', W / 2, 160, W - 90, 34, '#555', CH);
      c.fillStyle = '#c8c4b8'; for (let i = 0; i < 5; i++) c.fillRect(56, 192 + i * 20, (W - 112) * (i === 4 ? 0.55 : 1 - 0.08 * (i % 2)), 8);   // typed lines (under the thumb)
      // the role, big, in the box at the bottom (below the thumb, which covers 30-75 % of the height)
      c.save(); c.translate(W * 0.5, H * 0.865); c.fillStyle = '#fffaf0'; c.strokeStyle = '#2a6ad8'; c.lineWidth = 7; c.beginPath(); c.roundRect(-140, -29, 280, 58, 12); c.fill(); c.stroke(); fitLetter(c, 'EL HÉROE', 0, 3, 252, 50, '#2a6ad8', CH); c.restore(); });
    R.folder = prop(new THREE.Group()); { const f = rbox(0.24, 0.016, 0.32, 0.004, '#c8a858', 0, 0, 0, 0.004); R.folder.add(f); const top = plane(0.235, 0.31, toonMat('#ffffff', { map: R.folderTex }), 0, 0.0095, 0); top.rotation.x = -PI / 2; R.folder.add(top); R.folder.userData.top = top; }
    R.folder.userData.keyProp = true;   // motor 3: «EL HÉROE» stays readable
    R.sketchTex = tex(300, 400, sketchDraw()); R.sketch = prop(new THREE.Group()); { const p = plane(0.21, 0.28, toonMat('#ffffff', { map: R.sketchTex, side: THREE.DoubleSide }), 0, 0.004, 0); p.rotation.x = -PI / 2; R.sketch.add(p); }
    R.cup = () => { const c = prop(new THREE.Group()); c.add(cylM(0.075, 0.075, 0.012, '#f4f4f0', 0, 0.006, 0, 0.003, 18)); c.add(cylM(0.045, 0.036, 0.07, '#f4f4f0', 0, 0.045, 0, 0.004, 16)); c.add(cylM(0.04, 0.04, 0.004, '#3a1e0e', 0, 0.0815, 0, 0, 14));
      const hd = outline(mesh(new THREE.TorusGeometry(0.022, 0.007, 6, 12), toonMat('#f4f4f0')), 0.003); hd.position.set(0.052, 0.045, 0); c.add(hd); return c; };
    R.cupY = R.cup(); R.cupD = R.cup();
    R.bottle = prop(new THREE.Group()); { R.bottle.add(cylM(0.045, 0.045, 0.22, '#2a5a2a', 0, 0.11, 0, 0.005, 14)); R.bottle.add(cylM(0.016, 0.04, 0.08, '#2a5a2a', 0, 0.26, 0, 0.004, 12)); R.bottle.add(cylM(0.017, 0.017, 0.06, '#e8c050', 0, 0.31, 0, 0.003, 10)); R.bottle.add(box(0.08, 0.07, 0.005, '#f4ecd8', 0, 0.12, 0.046, 0)); }
    R.cork = prop(cylM(0.014, 0.016, 0.04, '#c8a070', 0, 0, 0, 0.003, 10));
    R.glass = (x, z) => { g.add(cylM(0.035, 0.03, 0.1, new THREE.MeshBasicMaterial({ color: '#e8f4f8', transparent: true, opacity: 0.45 }), x, 0.83, z, 0.003, 12)); };
    R.glass(0.3, -0.25); R.glass(-0.3, -0.85);
    // plates with pasta (lunch half eaten)
    for (const [x, z] of [[0.26, -0.5], [-0.26, -0.6]]) { g.add(cylM(0.13, 0.11, 0.02, '#f4f4f0', x, 0.785, z, 0.004, 20)); const pa = ball(0.07, '#e8c070', x, 0.8, z, 0.004, 12); pa.scale.y = 0.35; g.add(pa); g.add(ball(0.025, '#c8322a', x + 0.02, 0.815, z, 0.002, 8)); }
    // the breadstick in your hand (talk) and the glowing air sketch beside your head
    R.stick = prop(cylM(0.012, 0.012, 0.34, '#e8c078', 0, 0, 0, 0.003, 6));
    R.air = dyn(512, 640); R.airM = prop(new THREE.Group()); { const p = plane(0.62, 0.78, new THREE.MeshBasicMaterial({ map: R.air.tex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }), 0, 0, 0); p.renderOrder = 6; R.airM.add(p); }
    // the director's notebook: «EXCUSAS: · DIFERENCIAS CREATIVAS ...», crossed out by the pencil (dyn: key = the strike)
    R.note = dyn(320, 420); R.noteDraw = (k) => (c, W, H) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(80,120,200,0.35)'; c.lineWidth = 2; for (let y = 70; y < H; y += 44) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      c.fillStyle = '#c8322a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(14, 30 + i * 66, 6, 0, 7); c.fill(); }
      chLetter(c, 'EXCUSAS:', W / 2, 44, W - 60, 46, '#c8322a', 0); const L = ['DIFERENCIAS', 'CREATIVAS', 'MUY ALTO', 'MUY FAMOSO', 'EL ACENTO'];
      L.forEach((s, i) => { fitLetter(c, (i === 1 ? '' : '· ') + s, W / 2, 104 + i * 52, W - 50, 38, '#1a2a5a', CH); });
      if (k > 0) { c.strokeStyle = '#1a1a1a'; c.lineWidth = 10; c.lineCap = 'round'; const n = 5 * k; for (let i = 0; i < 5; i++) { const u = clamp01(n - i); if (u <= 0) break; c.beginPath(); c.moveTo(30, 104 + i * 52); c.lineTo(30 + (W - 60) * u, 104 + i * 52 + (hash(i, 2) - 0.5) * 12); c.stroke(); }
        if (k >= 1) { c.save(); c.translate(W / 2, H * 0.52); c.rotate(-0.25); c.strokeStyle = '#c8322a'; c.lineWidth = 12; c.beginPath(); c.moveTo(-W * 0.4, -H * 0.3); c.lineTo(W * 0.4, H * 0.3); c.moveTo(W * 0.4, -H * 0.3); c.lineTo(-W * 0.4, H * 0.3); c.stroke(); c.restore(); } } };
    R.notebook = prop(new THREE.Group()); { R.notebook.add(rbox(0.21, 0.012, 0.28, 0.004, '#3a3a5a', 0, 0, 0, 0.003)); const p = plane(0.2, 0.27, toonMat('#ffffff', { map: R.note.tex, side: THREE.DoubleSide }), 0, 0.0075, 0); p.rotation.x = -PI / 2; R.notebook.add(p); }
    R.pencil = prop(new THREE.Group()); { R.pencil.add(cylM(0.008, 0.008, 0.17, '#f0c030', 0, 0, 0, 0.002, 6)); const tp = mesh(new THREE.ConeGeometry(0.008, 0.025, 6), toonMat('#e8d0a0')); tp.position.y = -0.097; tp.rotation.x = PI; R.pencil.add(tp); R.pencil.add(cylM(0.008, 0.008, 0.02, '#f09aa8', 0, 0.095, 0, 0.001, 6)); }
    // the finger frame of the subjective shot (two L-shaped hands at the bottom corners of the frame)
    R.frameHands = prop(new THREE.Group()); { const sk = toonMat('#f8e0cc'); for (const s of [-1, 1]) { const h = new THREE.Group(); h.position.set(s < 0 ? -0.138 : 0.16, s < 0 ? 0.15 : -0.095, 0); h.rotation.z = s > 0 ? 0 : PI; R.frameHands.add(h);
      const palm = outline(mesh(new THREE.SphereGeometry(0.035, 12, 10), sk), 0.004); palm.scale.set(1.1, 1, 0.6); h.add(palm); const fi = outline(mesh(new THREE.CapsuleGeometry(0.012, 0.07, 4, 8), sk), 0.003); fi.position.set(0, 0.06, 0); h.add(fi);
      const th = outline(mesh(new THREE.CapsuleGeometry(0.012, 0.05, 4, 8), sk), 0.003); th.rotation.z = PI / 2; th.position.set(-0.05, 0, 0); h.add(th);
      const sl = outline(mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.09, 12), toonMat('#3a6ab0')), 0.004); sl.rotation.z = PI / 2 - 0.5; sl.position.set(0.07, -0.05, 0); h.add(sl); } }
  }

  // ---------------------------------------------------------------- 2. the night street of the shoot (1984; 1991 with S.x91)
  // the action at (0, 0, 0); storefronts with neon at z -8; street lamps; the film lights; the wardrobe van at x -5.5; the chair
  // and catering corner at x 10..13, z -4..-6 (S.chairP); the hero poster backdrop behind you (S.poster, hookb)
  const S = { chairP: [10.4, -5.0], vanX: -5.4 };
  {
    const g = G.street;
    // wet asphalt: dark blue with a sheen; lane marks; the far sidewalk and the curb
    const asph = rtex(256, 256, (c, W, H) => { c.fillStyle = '#2a3040'; c.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${hash(i, 1) > 0.5 ? '255,255,255' : '0,0,0'},${0.04 + 0.05 * hash(i, 2)})`; c.fillRect(hash(i, 3) * W, hash(i, 4) * H, 2, 2); }
      for (let i = 0; i < 8; i++) { const gg = c.createRadialGradient(hash(i, 5) * W, hash(i, 6) * H, 0, hash(i, 5) * W, hash(i, 6) * H, 30 + 30 * hash(i, 7)); gg.addColorStop(0, 'rgba(120,140,180,0.25)'); gg.addColorStop(1, 'rgba(120,140,180,0)'); c.fillStyle = gg; c.fillRect(0, 0, W, H); } }, 14, 6);
    const ground = plane(90, 40, toonMat('#ffffff', { map: asph }), 0, 0, 2); ground.rotation.x = -PI / 2; g.add(ground);
    for (let x = -40; x < 40; x += 3.2) g.add(flat(1.6, 0.14, '#c8b860', x, 0.013, -2.4));
    g.add(flat(90, 4, '#5a5a66', 0, 0.16, -8)); g.add(box(90, 0.16, 0.22, '#7a7a86', 0, 0.08, -6, 0));
    // puddles (a lighter blue, glossy rims)
    for (const [x, z, r] of [[0.9, 1.4, 0.7], [-1.6, 2.6, 0.9], [2.4, -0.6, 0.5], [-0.5, -1.4, 0.6], [6.5, 1.0, 1.0], [-6.5, -0.8, 0.8]]) { const p = mesh(new THREE.CircleGeometry(r, 24), toonMat('#3e4a66'), { cast: false }); p.rotation.x = -PI / 2; p.position.set(x, 0.008, z); p.scale.y = 0.55; g.add(p); }
    // storefronts across the sidewalk (z -10): lit windows, awnings, neon
    const SH = [['#6a4a5a', 'DINER', '#ff5aa8'], ['#4a5a6a', 'HOTEL', '#38f0e0'], ['#5a4a3a', 'OPEN 24 H', '#ff4a3a'], ['#3a4a5a', 'CAFÉ', '#ffd43b'], ['#5a3a4a', 'BILLAR', '#7affa8'], ['#4a4a5a', 'MOTEL', '#ff8a3a']];
    SH.forEach(([col, s, nc], i) => { const x = -17 + i * 6.8; g.add(box(6.6, 7.5, 1, col, x, 3.75, -10.6, 0.012)); const win = plane(4.6, 2.2, K.emissive(i % 2 ? '#ffd890' : '#ffc070', 0.9), x, 1.45, -10.08); g.add(win);
      for (let k = 0; k < 3; k++) g.add(box(0.08, 2.3, 0.08, '#1a1a22', x - 1.5 + k * 1.5, 1.45, -10.05, 0));
      const aw = box(5.2, 0.12, 1.1, ['#c8322a', '#2a6a8a', '#3a7a3a'][i % 3], x, 2.9, -9.6, 0.008); aw.rotation.x = 0.25; g.add(aw);
      neon(g, s, nc, 3.6, 1.1, x, 4.3, -10.02, { frame: true }); wetStreak(g, nc, x, -6, 2.2, 9, 0.42); glowSpr(g, nc, 3.2, x, 4.3, -9.8, 0.35);
      for (let k = 0; k < 2; k++) g.add(plane(1.2, 1.0, K.emissive(hash(i, k) > 0.5 ? '#ffe0a8' : '#8ab0d8', 0.6), x - 1.6 + k * 3.2, 5.6, -10.08)); });
    // street lamps (sodium) and their pools of light
    S.lamps = [];
    for (const x of [-7.5, 3.2, 14]) { g.add(cylM(0.08, 0.1, 5.4, '#3a3a44', x, 2.7, -6.6, 0.006, 10)); const arm = tube(V(x, 5.3, -6.6), V(x, 5.5, -5.4), 0.05, '#3a3a44', 0.004); g.add(arm);
      const hd = rbox(0.6, 0.16, 0.3, 0.05, '#3a3a44', x, 5.45, -5.3, 0.006); g.add(hd); ad(g, plane(0.5, 0.22, K.emissive('#ffb060', 3), x, 5.36, -5.3)).rotation.x = PI / 2;
      glowSpr(g, '#ffb060', 1.6, x, 5.3, -5.3, 0.6); const pl = new THREE.PointLight('#ffb060', 2.6, 13, 1.3); pl.position.set(x, 5.1, -5.2); g.add(pl); S.lamps.push(pl); wetStreak(g, '#ffb060', x, -5.2, 1.6, 10, 0.4); }
    // the film lights on stands (fresnels) with a hazy beam; the generator; cables
    S.film = [];
    for (const [x, z, ry, s] of [[-4.2, -3.4, 0.7, 1.4], [4.6, -3.0, -0.75, 1.4], [-3.4, 4.2, 2.4, 1.2]]) { const f = fresnel({ h: 2.8, col: '#2a2e36', glow: '#fff4dc' }); f.position.set(x, 0, z); f.rotation.y = ry; f.scale.setScalar(s); g.add(f); S.film.push(f);
      f.userData.glow = glowSpr(g, '#fff0d0', 1.4, x + 0.45 * Math.sin(ry) * s, 2.8 * s, z + 0.45 * Math.cos(ry) * s, 0.55); }
    S.key = new THREE.SpotLight('#fff0d8', 4, 18, 0.7, 0.6, 1.3); S.key.position.set(-4.2, 4.0, -3.4); S.key.target.position.set(0, 1.4, 0); g.add(S.key, S.key.target);
    S.back = new THREE.SpotLight('#a8d8ff', 3.5, 18, 0.6, 0.6, 1.3); S.back.position.set(4.6, 4.0, -3.0); S.back.target.position.set(0, 1.8, 0); g.add(S.back, S.back.target);
    K.haze(g, { center: [0, 2.2, -4], size: [18, 5, 8], layers: 6, color: '#8aa0c8', opacity: 0.12, seed: 5 });
    g.add(rbox(1.6, 1.0, 0.9, 0.06, '#c8a030', 7.2, 0.5, 2.6, 0.01)); textPlane(g, signDraw('GENERADOR', '#c8a030', '#111'), 1.1, 0.3, 7.2, 0.75, 3.06);
    for (const [a, b] of [[[7.2, 2.6], [-4.2, -3.4]], [[7.2, 2.6], [4.6, -3.0]], [[7.2, 2.6], [-3.4, 4.2]]]) { const A = V(a[0], 0.03, a[1]), B = V(b[0], 0.03, b[1]), M = A.clone().lerp(B, 0.5).add(V(0.8, 0, 0.6)); g.add(tube(A, M, 0.025, '#111', 0)); g.add(tube(M, B, 0.025, '#111', 0)); }
    // the camera crane (S.crane: the arm pivots; the camera at its tip): in the wide shots
    S.crane = new THREE.Group(); S.crane.position.set(3.6, 0, 3.8); g.add(S.crane);
    { S.crane.add(rbox(1.2, 0.3, 1.6, 0.05, '#2a2a30', 0, 0.35, 0, 0.008)); for (const [x, z] of [[-0.5, -0.7], [0.5, -0.7], [-0.5, 0.7], [0.5, 0.7]]) { const w = cylM(0.14, 0.14, 0.1, '#111', x, 0.14, z, 0.004, 12); w.rotation.z = PI / 2; S.crane.add(w); }
      S.crane.add(cylM(0.1, 0.12, 1.2, '#3a3a44', 0, 1.1, 0, 0.006, 12)); S.arm = new THREE.Group(); S.arm.position.y = 1.7; S.crane.add(S.arm);
      const beam = box(5.2, 0.14, 0.14, '#5a5e66', -1.6, 0, 0, 0.006); S.arm.add(beam); S.arm.add(box(0.5, 0.4, 0.4, '#2a2a30', 1.1, 0, 0, 0.006));
      const cam0 = new THREE.Group(); cam0.position.set(-4.1, -0.25, 0); S.arm.add(cam0); cam0.add(rbox(0.36, 0.3, 0.5, 0.04, '#1e1e24', 0, 0, 0, 0.006)); const ln = cylM(0.07, 0.09, 0.22, '#111', 0, 0, 0.3, 0.004, 12); ln.rotation.x = PI / 2; cam0.add(ln);
      for (const z of [-0.12, 0.12]) { const rl = cylM(0.13, 0.13, 0.06, '#2a2a30', 0, 0.25, z, 0.004, 16); rl.rotation.z = PI / 2; cam0.add(rl); } S.cam0 = cam0; }
    // the wardrobe van «VESTUARIO» (door on its +z side): S.vanDoor slides
    S.van = new THREE.Group(); S.van.position.set(S.vanX, 0, -3.0); g.add(S.van);
    { S.van.add(rbox(4.4, 2.1, 2.0, 0.18, '#e8e4d8', 0, 1.35, 0, 0.012)); S.van.add(rbox(1.2, 1.3, 1.9, 0.18, '#e8e4d8', 2.6, 0.95, 0, 0.012)); S.van.add(box(1.0, 0.6, 1.92, '#3a5a7a', 2.75, 1.35, 0, 0)); S.van.add(box(4.4, 0.16, 2.02, '#c8322a', 0, 0.9, 0, 0));
      for (const [x, z] of [[-1.4, 1.0], [2.4, 1.0], [-1.4, -1.0], [2.4, -1.0]]) { const w = cylM(0.38, 0.38, 0.26, '#111', x, 0.38, z, 0.006, 16); w.rotation.x = PI / 2; S.van.add(w); }
      textPlane(S.van, signDraw('VESTUARIO', '#fffaf0', '#c8322a'), 2.0, 0.42, -0.9, 2.05, 1.011);
      S.vanHole = plane(1.0, 1.7, toonMat('#3a2e26'), 0.7, 1.25, 1.006); S.van.add(S.vanHole); S.vanDoor = rbox(1.04, 1.74, 0.05, 0.02, '#dcd8cc', 0.7, 1.25, 1.03, 0.008); S.van.add(S.vanDoor);
      const inL = new THREE.PointLight('#ffd8a0', 1.5, 4, 1.5); inL.position.set(0.7, 1.6, 0.4); S.van.add(inL); S.van.add(box(0.8, 0.06, 0.4, '#5a4a3a', 0.7, 0.42, 1.2, 0.004)); }
    // 1991 (S.x91): the bigger truck «CAMERINOS», a second crane, more lights, the wind machine
    S.x91 = new THREE.Group(); g.add(S.x91); S.x91.visible = false;
    { const tr = new THREE.Group(); tr.position.set(-9.8, 0, -2.2); S.x91.add(tr); tr.add(rbox(6.4, 2.8, 2.4, 0.15, '#f4f0e8', 0, 1.8, 0, 0.012)); tr.add(rbox(1.8, 2.0, 2.3, 0.2, '#2a4a8a', 4.2, 1.4, 0, 0.012)); tr.add(box(1.4, 0.7, 2.32, '#8ab0d8', 4.4, 1.9, 0, 0));
      textPlane(tr, signDraw('CAMERINOS', '#fffaf0', '#2a4a8a'), 2.6, 0.5, -0.8, 2.7, 1.211);
      // its side door (S.door91 swings open on its left hinge) and two steps
      tr.add(plane(0.92, 1.82, toonMat('#2a2420'), 1.9, 1.33, 1.212)); S.door91 = new THREE.Group(); S.door91.position.set(1.44, 1.33, 1.225); tr.add(S.door91);
      S.door91.add(rbox(0.94, 1.84, 0.05, 0.02, '#e4e0d4', 0.47, 0, 0, 0.008)); S.door91.add(box(0.36, 0.28, 0.01, '#8ab0d8', 0.47, 0.45, 0.03, 0)); S.door91.add(cylM(0.015, 0.015, 0.12, '#c8ccd4', 0.84, 0, 0.05, 0.002, 6));
      tr.add(box(0.9, 0.08, 0.36, '#8a8e96', 1.9, 0.26, 1.4, 0.004)); tr.add(box(0.9, 0.08, 0.36, '#8a8e96', 1.9, 0.0 + 0.04, 1.7, 0.004));
      const lmp = mesh(new THREE.SphereGeometry(0.06, 10, 8), K.emissive('#fff0c0', 3), { cast: false }); lmp.position.set(1.9, 2.45, 1.25); tr.add(lmp);
      for (const [x, z] of [[-2.2, 1.2], [3.6, 1.2], [-2.2, -1.2], [3.6, -1.2]]) { const w = cylM(0.48, 0.48, 0.3, '#111', x, 0.48, z, 0.006, 16); w.rotation.x = PI / 2; tr.add(w); }
      for (const [x, z, ry] of [[-1.8, -4.6, 0.4], [6.6, -4.2, -0.5], [1.6, 5.2, 3.0], [-6.8, 3.6, 2.2]]) { const f = fresnel({ h: 3.4, col: '#2a2e36', glow: '#ffffff' }); f.position.set(x, 0, z); f.rotation.y = ry; f.scale.setScalar(1.5); S.x91.add(f); glowSpr(S.x91, '#ffffff', 1.8, x + 0.7 * Math.sin(ry), 5.1, z + 0.7 * Math.cos(ry), 0.6); }
      const c2 = new THREE.Group(); c2.position.set(-6.2, 0, 5.4); c2.rotation.y = 2.4; S.x91.add(c2); c2.add(rbox(1.2, 0.3, 1.6, 0.05, '#2a2a30', 0, 0.35, 0, 0.008)); c2.add(cylM(0.1, 0.12, 1.6, '#3a3a44', 0, 1.3, 0, 0.006, 12));
      const b2 = box(6.4, 0.16, 0.16, '#5a5e66', -1.8, 2.3, 0, 0.006); b2.rotation.z = 0.3; c2.add(b2); c2.add(rbox(0.4, 0.34, 0.5, 0.04, '#1e1e24', -4.6, 3.3, 0, 0.006));
      // the wind machine (a big fan on a stand, its blades spin: S.fanB)
      S.fan = new THREE.Group(); S.fan.position.set(2.2, 0, 1.2); S.x91.add(S.fan); S.fan.add(cylM(0.05, 0.06, 1.0, '#3a3a44', 0, 0.5, 0, 0.004, 8)); S.fan.add(rbox(0.7, 0.08, 0.7, 0.02, '#2a2a30', 0, 0.04, 0, 0.004));
      const ring = outline(mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 32), toonMat('#3a3a44')), 0.006); ring.position.y = 1.55; S.fan.add(ring); S.fanB = new THREE.Group(); S.fanB.position.y = 1.55; S.fan.add(S.fanB);
      for (let i = 0; i < 4; i++) { const bl = box(0.2, 0.55, 0.02, '#8a8e96', 0, 0.3, 0, 0.003); const pv = new THREE.Group(); pv.rotation.z = i * PI / 2; pv.add(bl); S.fanB.add(pv); } S.fanB.add(ball(0.08, '#2a2a30', 0, 0, 0.02, 0.004, 10));
      for (let k = 0; k < 6; k++) { const gr = tube(V(-0.62, 1.55 - 0.5 + k * 0.2, 0.06), V(0.62, 1.55 - 0.5 + k * 0.2, 0.06), 0.008, '#2a2a30', 0); S.fan.add(gr); } }
    // the hero poster backdrop (hookb): a sunburst that rises behind you
    S.poster = new THREE.Group(); S.poster.position.set(0, 0, -1.4); g.add(S.poster);
    { const pt = tex(512, 768, (c, W, H) => { const gg = c.createRadialGradient(W / 2, H * 0.36, 10, W / 2, H * 0.36, H * 0.75); gg.addColorStop(0, '#fff4b0'); gg.addColorStop(0.45, '#ffb43a'); gg.addColorStop(1, '#e8483a'); c.fillStyle = gg; c.fillRect(0, 0, W, H);
        c.fillStyle = 'rgba(255,255,255,0.28)'; for (let i = 0; i < 22; i++) { const a0 = i / 22 * PI * 2, a1 = a0 + PI / 22; c.beginPath(); c.moveTo(W / 2, H * 0.36); c.lineTo(W / 2 + Math.cos(a0) * H, H * 0.36 + Math.sin(a0) * H); c.lineTo(W / 2 + Math.cos(a1) * H, H * 0.36 + Math.sin(a1) * H); c.closePath(); c.fill(); }
        c.strokeStyle = '#111'; c.lineWidth = 18; c.strokeRect(0, 0, W, H); });
      S.posterM = plane(5.2, 7.8, new THREE.MeshBasicMaterial({ map: pt, toneMapped: false, fog: false }), 0, 3.9, 0); S.poster.add(S.posterM); }
    // the chair and catering corner (mute / lines): a canopy with string lights, the director's chairs, the catering table
    { const cx = S.chairP[0], cz = S.chairP[1];
      const chairD = (label, col) => { const c = new THREE.Group(); const wd = '#8a5a30'; for (const s of [-1, 1]) { const a = tube(V(s * 0.26, 0, -0.22), V(s * 0.26, 0.95, 0.22), 0.02, wd, 0.003); const b = tube(V(s * 0.26, 0, 0.22), V(s * 0.26, 0.95, -0.22), 0.02, wd, 0.003); c.add(a, b); c.add(cylM(0.02, 0.02, 1.1, wd, s * 0.26, 0.95, -0.24, 0.003, 6)); c.add(box(0.05, 0.03, 0.5, wd, s * 0.27, 0.72, 0, 0.003)); }
        c.add(box(0.56, 0.03, 0.46, '#2a2a30', 0, 0.5, 0, 0.004)); const bk = textPlane(c, signDraw(label, col, '#ffffff'), 0.56, 0.24, 0, 1.3, -0.245); bk.rotation.y = PI; textPlane(c, signDraw(label, col, '#ffffff'), 0.56, 0.24, 0, 1.3, -0.235); return c; };
      S.chair = chairD('LA MÁQUINA', '#2a2a30'); S.chair.position.set(cx, 0, cz); g.add(S.chair);
      const c2 = chairD('DIRECTOR', '#8a1e1e'); c2.position.set(cx - 1.3, 0, cz - 0.3); c2.rotation.y = 0.4; g.add(c2);
      const cat = new THREE.Group(); cat.position.set(cx + 1.7, 0, cz - 0.6); cat.rotation.y = -0.5; g.add(cat); cat.add(box(1.6, 0.05, 0.7, '#f4f0e8', 0, 0.76, 0, 0.006)); cat.add(box(1.62, 0.5, 0.02, '#d8323a', 0, 0.52, 0.35, 0));
      for (const x of [-0.7, 0.7]) cat.add(cylM(0.02, 0.02, 0.76, '#5a5e66', x, 0.38, 0.3, 0.002, 6), cylM(0.02, 0.02, 0.76, '#5a5e66', x, 0.38, -0.3, 0.002, 6));
      cat.add(cylM(0.1, 0.1, 0.36, '#c8322a', -0.5, 0.97, 0, 0.006, 14)); cat.add(cylM(0.1, 0.1, 0.36, '#2a5ab0', -0.24, 0.97, 0, 0.006, 14)); cat.add(rbox(0.42, 0.08, 0.32, 0.01, '#f4d8a0', 0.2, 0.83, 0, 0.004));
      for (let i = 0; i < 6; i++) { const d = outline(mesh(new THREE.TorusGeometry(0.035, 0.018, 6, 12), toonMat(['#e890b0', '#6a3a1e', '#f4d8a0'][i % 3])), 0.003); d.rotation.x = PI / 2; d.position.set(0.06 + (i % 3) * 0.12, 0.88, -0.07 + Math.floor(i / 3) * 0.13); cat.add(d); }
      for (let i = 0; i < 5; i++) cat.add(cylM(0.035, 0.03, 0.1, '#f4f4f0', 0.5 + (i % 2) * 0.09, 0.84 + Math.floor(i / 2) * 0.1, -0.1 + (i % 3) * 0.08, 0.003, 10));
      // the canopy and its string of bulbs
      for (const [x, z] of [[-1.9, -1.5], [2.4, -1.5], [-1.9, 1.4], [2.4, 1.4]]) g.add(cylM(0.03, 0.03, 2.6, '#c8ccd4', cx + x, 1.3, cz + z, 0.003, 6));
      g.add(box(4.4, 0.1, 3.0, '#e8e4dc', cx + 0.25, 2.62, cz, 0.008)); g.add(box(4.4, 0.25, 0.02, '#2a6a8a', cx + 0.25, 2.48, cz + 1.5, 0));
      for (let i = 0; i < 12; i++) { const x = cx - 1.8 + i * 0.37, y = 2.45 - 0.12 * Math.sin(i / 11 * PI); ad(g, mesh(new THREE.SphereGeometry(0.035, 8, 6), K.emissive(i % 2 ? '#ffd890' : '#fff0c0', 3), { cast: false })).position.set(x, y, cz + 1.45); }
      S.work = new THREE.PointLight('#ffe0b0', 1.1, 7, 1.4); S.work.position.set(cx + 0.6, 2.4, cz - 0.9); g.add(S.work);
      // a folding stool for the script supervisor
      const st = new THREE.Group(); st.position.set(cx - 1.05, 0, cz + 0.85); g.add(st); st.add(box(0.36, 0.04, 0.3, '#2a2a30', 0, 0.48, 0, 0.004)); for (const s of [-1, 1]) { st.add(tube(V(s * 0.16, 0, -0.14), V(s * 0.16, 0.47, 0.14), 0.012, '#8a8e96', 0.002)); st.add(tube(V(s * 0.16, 0, 0.14), V(s * 0.16, 0.47, -0.14), 0.012, '#8a8e96', 0.002)); }
      S.stool = st; }
    // the script (blank pages) in your hands (mute): a stack, its pages flip (S.pages); the supervisor's tally notebook (lines)
    S.script = prop(new THREE.Group()); { S.script.add(rbox(0.22, 0.03, 0.29, 0.004, '#f4f0e4', 0, -0.015, 0, 0.003)); S.pages = [];
      const blank = tex(220, 290, (c, W, H) => { c.fillStyle = '#fffcf4'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8c0b0'; c.fillRect(W - 40, H - 26, 26, 8); });
      for (let i = 0; i < 10; i++) { const pv = new THREE.Group(); pv.position.set(-0.11, 0.002 + i * 0.0015, 0); S.script.add(pv); const pg = plane(0.22, 0.29, toonMat('#ffffff', { map: blank, side: THREE.DoubleSide }), 0.11, 0, 0); pg.rotation.x = -PI / 2; pv.add(pg); S.pages.push(pv); }
      const cover = textPlane(S.script, signDraw('TERMINATOR', '#e8e0cc', '#111', 'GUION'), 0.22, 0.29, 0, 0.012, 0); cover.rotation.x = -PI / 2; cover.visible = false; S.cover = cover; }
    // the supervisor's tally: n upright strokes (one group of five, big) and the stroke that crosses them (x 0..1)
    S.TALLY = (k) => [110 + k * 45, 90];
    S.tally = dyn(400, 300); S.tallyDraw = (n, x = 0) => (c, W, H) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(80,120,200,0.35)'; c.lineWidth = 2; for (let y = 40; y < H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      fitLetter(c, 'FRASES · LA MÁQUINA', W / 2, 26, W - 40, 28, '#c8322a', CH); c.strokeStyle = '#1a2a5a'; c.lineWidth = 14; c.lineCap = 'round';
      for (let k = 0; k < Math.min(5, n); k++) { const [gx, gy] = S.TALLY(k); c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + 6, gy + 150); c.stroke(); }
      if (x > 0) { c.beginPath(); c.moveTo(80, 225); c.lineTo(80 + 250 * x, 225 - 150 * x); c.stroke(); } };
    S.tallyBook = prop(new THREE.Group()); { S.tallyBook.add(rbox(0.3, 0.014, 0.23, 0.004, '#2a4a8a', 0, 0, 0, 0.003)); const p = plane(0.29, 0.22, toonMat('#ffffff', { map: S.tally.tex, side: THREE.DoubleSide }), 0, 0.008, 0); p.rotation.x = -PI / 2; S.tallyBook.add(p); }
    S.tallyBook.userData.keyProp = true;   // motor 3: the automatic caption height keeps off it
    S.stopwatch = prop(new THREE.Group()); { const b = cylM(0.04, 0.04, 0.02, '#c8ccd4', 0, 0, 0, 0.003, 16); b.rotation.x = PI / 2; S.stopwatch.add(b); const f = mesh(new THREE.CircleGeometry(0.033, 16), toonMat('#ffffff')); f.position.z = 0.011; S.stopwatch.add(f); S.stopwatch.add(cylM(0.008, 0.008, 0.02, '#c8ccd4', 0, 0.048, 0, 0.002, 6)); }
    // rain: streak sprites spawned per frame near the camera's target (rainAt)
  }
  // light rain in front of a point (deterministic in t): n streaks in a box around P
  const rainAt = (t, P, o = {}) => { const n = o.n ?? 40, sx = o.sx ?? 3, sz = o.sz ?? 2.5, h = o.h ?? 3.5; for (let i = 0; i < n; i++) { const ph = (t * (o.v ?? 1.6) + hash(i, 3)) % 1;
    spr('streak', P.clone().add(V((hash(i, 1) - 0.5) * sx, h * (1 - ph) - h * 0.35, (hash(i, 2) - 0.5) * sz)), (o.s ?? 0.32) * (0.7 + 0.5 * hash(i, 4)), { op: 0.55, col: o.col || '#cfe0ff' }); } };

  // ---------------------------------------------------------------- 4. the police-station set in the studio (1984)
  // the set is open to -z (the camera side): the counter along x at z 0 (you in front at z 0.6, facing -z... no: you stand on
  // the +z side facing -z? see T.you); the walls behind you (z 2.6) and at x ±4; the crew, the dolly and the monitor at z -3..-5
  const T = { you: [0.45, 0.62], sarge: [-0.55, -0.55] };
  {
    const g = G.stage;
    const fl = plane(40, 30, toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#4a4a52', 3), 10, 8) }), 0, 0, 0); fl.rotation.x = -PI / 2; g.add(fl);
    g.add(box(40, 12, 0.3, '#1a1a20', 0, 6, 9, 0)); g.add(box(40, 12, 0.3, '#1a1a20', 0, 6, -12, 0)); g.add(box(0.3, 12, 24, '#1a1a20', -14, 6, -1.5, 0)); g.add(box(0.3, 12, 24, '#1a1a20', 14, 6, -1.5, 0));
    // the set floor (linoleum) and walls
    const lino = plane(8, 3.4, toonMat('#ffffff', { map: rtex(128, 128, tileDraw('#c8c0a8', '#9a9280', 4, '#b8b098'), 4, 2) }), 0, 0.01, 0.9); lino.rotation.x = -PI / 2; g.add(lino);
    const wallT = tex(256, 256, (c, W, H) => { c.fillStyle = '#e8e0c8'; c.fillRect(0, 0, W, H); c.fillStyle = '#9ac0a0'; c.fillRect(0, H * 0.58, W, H * 0.42); c.fillStyle = '#5a6a4a'; c.fillRect(0, H * 0.56, W, H * 0.03); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(0,0,0,0.04)'; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 20, 3); } });
    const ply = rtex(128, 128, woodDraw('#c8a878', '#a8885a', 6), 2, 2);
    const flat2 = (w, h, x, z, ry) => { const f = new THREE.Group(); f.position.set(x, 0, z); f.rotation.y = ry; g.add(f); const fr = plane(w, h, toonMat('#ffffff', { map: wallT }), 0, h / 2, 0.041); f.add(fr); f.add(box(w, h, 0.08, toonMat('#ffffff', { map: ply }), 0, h / 2, 0, 0.008));
      for (let k = -1; k <= 1; k++) { const br = tube(V(k * w * 0.35, h * 0.75, -0.05), V(k * w * 0.35, 0, -0.9), 0.03, '#a8885a', 0.003); f.add(br); f.add(box(0.3, 0.15, 0.25, '#2a2a2a', k * w * 0.35, 0.08, -0.85, 0.004)); } return f; };
    flat2(8, 3.4, 0, 2.6, PI); flat2(3.4, 3.4, -4, 0.9, PI / 2); flat2(3.4, 3.4, 4, 0.9, -PI / 2);
    // set dressing: the cork board, a clock, a bench, a door, the «COMISARÍA» sign, a water cooler, a flag stand
    g.add(box(1.4, 0.9, 0.04, '#b88a5a', -1.9, 1.9, 2.54, 0.006)); for (let i = 0; i < 7; i++) g.add(box(0.22, 0.28, 0.005, ['#fffaf0', '#f4e8a0', '#e8f0f8'][i % 3], -2.45 + (i % 4) * 0.34, 2.15 - Math.floor(i / 4) * 0.4, 2.515, 0));
    const clk = cylM(0.22, 0.22, 0.05, '#f4f4f0', 1.2, 2.6, 2.53, 0.008, 24); clk.rotation.x = PI / 2; g.add(clk); T.hand = box(0.02, 0.16, 0.01, '#111', 1.2, 2.66, 2.5, 0); g.add(T.hand);
    g.add(box(1.8, 0.08, 0.45, '#6a4a2a', 2.2, 0.45, 2.3, 0.006)); for (const x of [1.4, 3.0]) g.add(box(0.06, 0.45, 0.4, '#3a3a3a', x, 0.22, 2.3, 0.004)); g.add(box(1.8, 0.5, 0.06, '#6a4a2a', 2.2, 0.85, 2.52, 0.006));
    g.add(box(1.0, 2.2, 0.06, '#7a5a3a', -3.3, 1.1, 2.55, 0.008)); ad(g, plane(0.6, 0.6, toonMat('#d8e8f0'), -3.3, 1.6, 2.515)).rotation.y = PI; textPlane(g, signDraw('PRIVADO', '#d8e8f0', '#111'), 0.5, 0.14, -3.3, 1.6, 2.51, PI);
    textPlane(g, signDraw('COMISARÍA · DISTRITO 7', '#2a3a5a', '#f4f0e4'), 2.4, 0.4, 0.6, 3.0, 2.54, PI);
    g.add(cylM(0.16, 0.16, 0.9, '#d8dce4', 3.5, 0.45, 1.9, 0.006, 14)); g.add(cylM(0.14, 0.12, 0.4, new THREE.MeshBasicMaterial({ color: '#8ac8f0', transparent: true, opacity: 0.6 }), 3.5, 1.1, 1.9, 0.004, 14));
    // the counter (dark wood), a small glass partition on its left end, the bell, the logbook, a desk lamp, a phone
    const wood = toonMat('#ffffff', { map: rtex(128, 64, woodDraw('#5a3a22', '#3a2412', 4), 3, 1) });
    g.add(box(4.2, 1.05, 0.55, wood, 0, 0.525, 0, 0.01)); g.add(box(4.4, 0.06, 0.7, '#3a2412', 0, 1.08, 0, 0.008));
    g.add(plane(1.3, 0.8, new THREE.MeshBasicMaterial({ color: '#d8f0f8', transparent: true, opacity: 0.2, depthWrite: false }), -1.45, 1.52, 0.0)); g.add(box(1.36, 0.05, 0.06, '#3a2412', -1.45, 1.93, 0, 0.004)); g.add(box(0.05, 0.85, 0.06, '#3a2412', -0.78, 1.5, 0, 0.004));
    g.add(cylM(0.06, 0.07, 0.04, '#d8b048', 0.95, 1.13, 0.12, 0.004, 14)); g.add(ball(0.05, '#e8c058', 0.95, 1.16, 0.12, 0.004, 10));
    g.add(rbox(0.5, 0.05, 0.36, 0.01, '#2a3a5a', -0.35, 1.13, 0.0, 0.004)); g.add(box(0.46, 0.01, 0.32, '#fffaf0', -0.35, 1.16, 0.0, 0));
    K.lamp(g, { kind: 'desk', x: 1.7, y: 1.11, z: -0.05, color: '#ffe0a0', shade: '#2f5a4a', light: { intensity: 0.8, distance: 2.5 } });
    g.add(rbox(0.22, 0.08, 0.16, 0.02, '#1a1a1e', -1.7, 1.15, 0.05, 0.004));
    // the ceiling fan of the set (hung from the grid): T.fanB spins
    T.fanB = new THREE.Group(); T.fanB.position.set(0.3, 3.15, 1.3); g.add(T.fanB); g.add(cylM(0.02, 0.02, 1.6, '#2a2a2a', 0.3, 3.95, 1.3, 0, 6)); g.add(cylM(0.12, 0.1, 0.16, '#6a4a2a', 0.3, 3.18, 1.3, 0.004, 12));
    for (let i = 0; i < 4; i++) { const pv = new THREE.Group(); pv.rotation.y = i * PI / 2; T.fanB.add(pv); pv.add(box(0.75, 0.015, 0.16, '#7a5a3a', 0.45, 0, 0, 0.003)); }
    // the grid and its lamps; two big fresnels on stands at the open side; the haze in the beams
    for (const x of [-3, 0, 3]) { const p = cylM(0.04, 0.04, 8, '#3a3a40', x, 4.8, -0.5, 0.003, 6); p.rotation.x = PI / 2; g.add(p); }
    for (const z of [-3, -0.5, 2]) { const p = cylM(0.04, 0.04, 14, '#3a3a40', 0, 4.8, z, 0.003, 6); p.rotation.z = PI / 2; g.add(p); }
    for (const [x, z] of [[-2.5, -0.5], [0.5, -0.5], [3, -0.5], [-1, 2], [2, 2]]) { const f = fresnel({ h: 0.01, col: '#2a2e36' }); f.position.set(x, 4.45, z); f.children.forEach((m) => { if (m !== f.userData.head) m.visible = false; }); f.userData.head.rotation.x = 0.9; f.userData.head.position.y = 0; f.position.y = 4.45; g.add(f); }
    T.bigL = []; for (const [x, z, ry] of [[-3.4, -2.4, 0.75], [3.6, -2.6, -0.7]]) { const f = fresnel({ h: 2.6, col: '#2a2e36', glow: '#fff4dc' }); f.position.set(x, 0, z); f.rotation.y = ry; f.scale.setScalar(1.3); g.add(f); T.bigL.push(f); }
    T.key = new THREE.SpotLight('#fff0d8', 3.6, 14, 0.7, 0.5, 1.2); T.key.position.set(-3.0, 3.6, -2.2); T.key.target.position.set(0.3, 1.5, 0.6); g.add(T.key, T.key.target);
    K.haze(g, { center: [0, 2.5, -1.5], size: [9, 4, 6], layers: 4, color: '#c8c0b0', opacity: 0.08, seed: 7 });
    // the dolly on its track and the film camera; the director's monitor on a stand; the sound cart
    for (const x of [-0.25, 0.25]) { const r = box(8, 0.04, 0.05, '#8a8e96', 0.2, 0.03, -3.0 + x, 0.003); g.add(r); } for (let i = 0; i < 12; i++) g.add(box(0.08, 0.03, 0.7, '#5a3a22', -3.6 + i * 0.7, 0.015, -3.0, 0.002));
    T.dolly = new THREE.Group(); T.dolly.position.set(1.3, 0, -3.0); g.add(T.dolly); T.dolly.add(rbox(0.9, 0.2, 0.7, 0.04, '#2a2a30', 0, 0.2, 0, 0.006)); T.dolly.add(cylM(0.07, 0.08, 1.2, '#3a3a40', 0, 0.9, 0, 0.004, 10));
    { const cm = new THREE.Group(); cm.position.y = 1.62; T.dolly.add(cm); T.filmCam = cm; cm.add(rbox(0.36, 0.32, 0.56, 0.04, '#1e1e24', 0, 0, 0, 0.008)); const ln = cylM(0.08, 0.1, 0.26, '#111', 0, 0, 0.38, 0.004, 14); ln.rotation.x = PI / 2; cm.add(ln);
      for (const z of [-0.14, 0.14]) { const rl = cylM(0.15, 0.15, 0.07, '#2a2a30', 0, 0.3, z, 0.004, 18); rl.rotation.z = PI / 2; cm.add(rl); } cm.add(box(0.4, 0.3, 0.02, '#111', 0, 0.02, 0.56, 0.004)); cm.add(rbox(0.14, 0.12, 0.2, 0.02, '#2a2a30', 0.24, 0.08, -0.1, 0.004)); }
    T.monitor = new THREE.Group(); T.monitor.position.set(-2.6, 0, -4.2); T.monitor.rotation.y = 0.5; g.add(T.monitor); T.monitor.add(cylM(0.03, 0.03, 1.3, '#3a3a40', 0, 0.65, 0, 0.003, 6));
    T.monTex = dyn(256, 192); { const mc = crt(0.5, T.monTex.tex, { col: '#1a1a1e' }); mc.position.y = 1.5; T.monitor.add(mc); }
    T.dirChair = new THREE.Group(); { const wd = '#8a5a30'; for (const s of [-1, 1]) { T.dirChair.add(tube(V(s * 0.26, 0, -0.22), V(s * 0.26, 0.95, 0.22), 0.02, wd, 0.003)); T.dirChair.add(tube(V(s * 0.26, 0, 0.22), V(s * 0.26, 0.95, -0.22), 0.02, wd, 0.003)); T.dirChair.add(cylM(0.02, 0.02, 1.1, wd, s * 0.26, 0.95, -0.24, 0.003, 6)); }
      T.dirChair.add(box(0.56, 0.03, 0.46, '#2a2a30', 0, 0.5, 0, 0.004)); textPlane(T.dirChair, signDraw('DIRECTOR', '#8a1e1e', '#ffffff'), 0.56, 0.24, 0, 1.3, -0.235); } T.dirChair.position.set(-1.9, 0, -4.4); T.dirChair.rotation.y = 0.3; g.add(T.dirChair);
    T.cart = new THREE.Group(); T.cart.position.set(2.7, 0, -3.9); T.cart.rotation.y = -0.5; g.add(T.cart); T.cart.add(box(0.9, 0.04, 0.55, '#5a5e66', 0, 0.8, 0, 0.004)); T.cart.add(box(0.9, 0.04, 0.55, '#5a5e66', 0, 0.3, 0, 0.004));
    for (const [x, z] of [[-0.42, -0.25], [0.42, -0.25], [-0.42, 0.25], [0.42, 0.25]]) T.cart.add(cylM(0.015, 0.015, 0.8, '#3a3a40', x, 0.4, z, 0.002, 6)); T.cart.add(rbox(0.5, 0.2, 0.36, 0.02, '#8a8e96', 0, 0.92, 0, 0.004)); for (let i = 0; i < 4; i++) T.cart.add(ball(0.025, ['#c8322a', '#2a2a30', '#2a2a30', '#38c050'][i], -0.15 + i * 0.1, 1.03, 0.1, 0.002, 8));
    // props: the boom pole (T.boom), the slate «TOMA 3» (T.slate + T.clap), the rolled script, the shot list
    T.boom = prop(new THREE.Group()); { T.boom.add(cylM(0.02, 0.025, 3.4, '#c8ccd4', 0, 0, 0, 0.003, 8)); const mic = new THREE.Group(); mic.position.y = 1.75; T.boom.add(mic); const m = cylM(0.06, 0.06, 0.34, '#5a5a62', 0, 0, 0, 0.004, 12); m.rotation.x = PI / 2; mic.add(m); const fz = outline(mesh(new THREE.CapsuleGeometry(0.08, 0.26, 4, 12), toonMat('#8a8a92')), 0.006); fz.rotation.x = PI / 2; mic.add(fz); }
    const slateT = tex(400, 300, (c, W, H) => { c.fillStyle = '#1a1a1e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f4f0'; c.lineWidth = 5; for (const y of [H * 0.38, H * 0.68]) { c.beginPath(); c.moveTo(14, y); c.lineTo(W - 14, y); c.stroke(); } c.beginPath(); c.moveTo(W / 2, H * 0.38); c.lineTo(W / 2, H * 0.98); c.stroke();
      chLetter(c, 'TERMINATOR', W / 2, H * 0.2, W - 40, 60, '#ffffff', 0); chLetter(c, 'ESCENA 41', W * 0.25, H * 0.53, W * 0.44, 44, '#ffffff', 0); chLetter(c, 'TOMA 3', W * 0.75, H * 0.53, W * 0.44, 48, '#ffd43b', 0); fitLetter(c, 'NOCHE · 1984', W / 2, H * 0.84, W * 0.8, 36, '#c8c8c8', CH); });
    T.slate = prop(new THREE.Group()); { const b = plane(0.4, 0.3, toonMat('#ffffff', { map: slateT, side: THREE.DoubleSide }), 0, 0, 0.011); T.slate.add(b); T.slate.add(box(0.41, 0.31, 0.02, '#1a1a1e', 0, 0, 0, 0.004));
      T.clap = new THREE.Group(); T.clap.position.set(-0.2, 0.16, 0.0); T.slate.add(T.clap); const st = tex(256, 32, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#111' : '#f4f4f0'; c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 32, 0); c.lineTo(i * 32 + 22, H); c.lineTo(i * 32 - 10, H); c.closePath(); c.fill(); } });
      const ar = box(0.41, 0.05, 0.02, toonMat('#ffffff', { map: st }), 0.2, 0.025, 0, 0.003); T.clap.add(ar); }
    T.roll = prop(new THREE.Group()); { const r = cylM(0.03, 0.03, 0.32, '#f4f0e4', 0, 0, 0, 0.004, 10); T.roll.add(r); T.roll.add(cylM(0.032, 0.032, 0.03, '#c8322a', 0, 0.06, 0, 0.002, 10)); }
    T.listD = dyn(256, 320); T.listDraw = (k) => (c, W, H) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); chLetter(c, 'PLANOS · HOY', W / 2, 30, W - 30, 32, '#c8322a', 0); const L = ['PLANO 39', 'PLANO 40', 'PLANO 41', 'PLANO 42'];
      L.forEach((s, i) => { fitLetter(c, s, W * 0.42, 84 + i * 56, W * 0.6, 34, '#1a2a5a', CH); const done = i < 2 || (i === 2 && k > 0); if (done) { c.strokeStyle = '#2a9a3a'; c.lineWidth = 9; c.lineCap = 'round'; const u = i < 2 ? 1 : k; c.beginPath(); c.moveTo(W * 0.8, 84 + i * 56); c.lineTo(W * 0.8 + 14 * Math.min(1, u * 2), 84 + i * 56 + 14 * Math.min(1, u * 2)); if (u > 0.5) c.lineTo(W * 0.8 + 14 + 26 * (u - 0.5) * 2, 84 + i * 56 + 14 - 36 * (u - 0.5) * 2); c.stroke(); } }); };
    T.list = prop(new THREE.Group()); { T.list.add(rbox(0.22, 0.28, 0.012, 0.004, '#8a5a30', 0, 0, 0, 0.003)); const p = plane(0.2, 0.25, toonMat('#ffffff', { map: T.listD.tex }), 0, -0.01, 0.008); T.list.add(p); T.list.add(box(0.08, 0.03, 0.02, '#c8ccd4', 0, 0.13, 0.01, 0.002)); }
    T.pen = prop(cylM(0.008, 0.008, 0.14, '#2a5ab0', 0, 0, 0, 0.002, 6));
    // your script with the line highlighted in yellow (sound)
    T.myD = dyn(300, 400); T.myDraw = (k) => (c, W, H) => { c.fillStyle = '#fffcf4'; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { if (i >= 4 && i <= 5) continue; c.fillStyle = '#c8c0b0'; c.fillRect(40, 40 + i * 38, (W - 80) * (0.4 + 0.5 * hash(i, 4)), 10); }
        if (k > 0) { c.fillStyle = '#ffe040'; c.fillRect(24, 190, (W - 48) * k, 64); } chLetter(c, "I'LL BE BACK", W / 2, 223, W - 70, 44, '#111', 0); };
    T.myScript = prop(new THREE.Group()); { T.myScript.add(rbox(0.23, 0.3, 0.02, 0.004, '#f4f0e4', 0, 0, 0, 0.003)); T.myScript.add(plane(0.22, 0.29, toonMat('#ffffff', { map: T.myD.tex }), 0, 0, 0.011)); }
  }

  // ---------------------------------------------------------------- 5. the living room (2005): the CRT TV and the sofa
  const LV = {};
  {
    const g = G.living;
    const fl = plane(8, 7, toonMat('#ffffff', { map: rtex(128, 128, woodDraw('#a8743e', '#7a5028', 6), 4, 4) }), 0, 0, 0); fl.rotation.x = -PI / 2; g.add(fl);
    g.add(flat(3.4, 2.4, toonMat('#ffffff', { map: rtex(64, 64, checkDraw('#c84a3a', '#8a2a2a', 4), 4, 3) }), 0, 0.008, -0.2));
    const wp = rtex(128, 128, (c, W, H) => { c.fillStyle = '#e8d8b0'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(160,110,60,0.18)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(16 + i * 32, 16 + j * 32 + (i % 2) * 16, 7, 0, 7); c.fill(); } }, 5, 2);
    g.add(box(8, 2.9, 0.12, toonMat('#ffffff', { map: wp }), 0, 1.45, -2.6, 0.008)); g.add(box(8, 2.9, 0.12, toonMat('#ffffff', { map: wp }), 0, 1.45, 3.2, 0.008)); for (const s of [-1, 1]) g.add(box(0.12, 2.9, 6, toonMat('#ffffff', { map: wp }), s * 3.6, 1.45, 0.3, 0.008));
    // the window with the night outside and curtains (on the side wall)
    ad(g, plane(1.4, 1.2, new THREE.MeshBasicMaterial({ map: tex(64, 64, (c, W, H) => { const gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#0e1a3a'); gg.addColorStop(1, '#2a3a6a'); c.fillStyle = gg; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe8a0'; for (let i = 0; i < 6; i++) c.fillRect(hash(i, 1) * W, H * 0.6 + hash(i, 2) * H * 0.3, 4, 5); }), toneMapped: false }), -3.53, 1.6, 0.6)).rotation.y = PI / 2; // ad
    for (const z of [-0.2, 1.4]) { const cu = box(0.08, 1.8, 0.5, toonMat('#ffffff', { map: rtex(64, 64, curtainDraw('#8a3a5a', '#6a2a44', 4)) }), -3.48, 1.5, z, 0.006); g.add(cu); }
    // the TV on its stand (a big CRT), the DVD player, shelves with films, a plant, a floor lamp
    g.add(box(1.6, 0.5, 0.55, '#5a3a22', 0, 0.25, -2.1, 0.008)); g.add(box(0.44, 0.08, 0.3, '#2a2a2e', -0.5, 0.54, -2.05, 0.004));
    LV.tv = dyn(512, 384); LV.crt = crt(1.0, LV.tv.tex, { col: '#2a2a2e' }); LV.crt.position.set(0, 0.92, -1.95); g.add(LV.crt);
    LV.glow = new THREE.PointLight('#a8c8ff', 2.4, 5, 1.3); LV.glow.position.set(0, 1.0, -1.2); g.add(LV.glow);
    for (const x of [-1.6, 1.6]) { g.add(box(0.7, 2.0, 0.32, '#6a4a2a', x, 1.0, -2.38, 0.008)); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) g.add(box(0.07, 0.24, 0.2, ['#c8322a', '#2a5ab0', '#f4c430', '#3a8a5a', '#1a1a1e', '#e890b0'][(i + r) % 6], x - 0.25 + i * 0.1, 0.3 + r * 0.48, -2.3, 0.002)); }
    K.lamp(g, { kind: 'floor', x: 2.6, y: 0, z: 1.4, color: '#ffd090', shade: '#e8d0a0', light: { intensity: 1.6, distance: 5 } });
    g.add(cylM(0.2, 0.16, 0.4, '#c8783a', -2.8, 0.2, -1.9, 0.006, 12)); for (let i = 0; i < 6; i++) { const lf = ball(0.25, '#3a8a3a', -2.8 + 0.2 * Math.cos(i), 0.7 + 0.12 * i, -1.9 + 0.2 * Math.sin(i * 2), 0.006, 10); lf.scale.set(1, 0.5, 0.6); g.add(lf); }
    for (let i = 0; i < 3; i++) { g.add(rbox(0.5, 0.4, 0.04, 0.01, '#c8a050', -1.2 + i * 1.2, 2.2, 3.12, 0.004)); g.add(box(0.42, 0.32, 0.01, ['#a8c8e8', '#e8c8a8', '#c8e8a8'][i], -1.2 + i * 1.2, 2.2, 3.1, 0)); }
    // the sofa (faces the TV), the coffee table with the popcorn bowl
    LV.sofa = new THREE.Group(); LV.sofa.position.set(0, 0, 1.5); g.add(LV.sofa);
    { const so = '#3a6a9a'; LV.sofa.add(rbox(2.4, 0.42, 0.9, 0.1, so, 0, 0.25, 0, 0.012)); LV.sofa.add(rbox(2.4, 0.75, 0.25, 0.1, so, 0, 0.75, 0.38, 0.012)); for (const s of [-1, 1]) LV.sofa.add(rbox(0.25, 0.6, 0.9, 0.1, so, s * 1.2, 0.5, 0, 0.012));
      for (let i = 0; i < 3; i++) LV.sofa.add(rbox(0.74, 0.12, 0.7, 0.06, '#4a7aaa', -0.78 + i * 0.78, 0.5, -0.05, 0.008)); LV.sofa.add(rbox(0.4, 0.4, 0.12, 0.08, '#f4c430', -0.9, 0.78, 0.22, 0.006)); }
    g.add(box(1.2, 0.05, 0.6, '#6a4a2a', 0, 0.42, 0.45, 0.006)); for (const [x, z] of [[-0.55, 0.2], [0.55, 0.2], [-0.55, 0.7], [0.55, 0.7]]) g.add(box(0.05, 0.4, 0.05, '#6a4a2a', x, 0.2, z, 0.003));
    LV.bowl = prop(new THREE.Group()); { const b = outline(mesh(new THREE.SphereGeometry(0.17, 18, 10, 0, PI * 2, PI / 2, PI / 2), toonMat('#c8322a', { side: THREE.DoubleSide })), 0.006); LV.bowl.add(b); for (let i = 0; i < 14; i++) LV.bowl.add(ball(0.035, '#fff4c8', (hash(i, 1) - 0.5) * 0.22, -0.02 + 0.04 * hash(i, 3), (hash(i, 2) - 0.5) * 0.22, 0.003, 6)); }
    g.add(rbox(0.18, 0.04, 0.06, 0.01, '#1a1a1e', 0.35, 0.46, 0.4, 0.003));
  }
  // the TV special: «LAS 100 MEJORES FRASES» counting down to 37 and your face (our drawing) with the turquoise eye
  const tvDraw = (n, eye, face) => (c, W, H) => { const gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, '#3a1a6a'); gg.addColorStop(1, '#0e0a2a'); c.fillStyle = gg; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,212,59,0.14)'; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; c.beginPath(); c.moveTo(W / 2, H * 0.6); c.lineTo(W / 2 + Math.cos(a) * W, H * 0.6 + Math.sin(a) * W); c.lineTo(W / 2 + Math.cos(a + 0.12) * W, H * 0.6 + Math.sin(a + 0.12) * W); c.closePath(); c.fill(); }
    c.fillStyle = '#ffd43b'; c.fillRect(0, 0, W, 54); chLetter(c, 'LAS 100 MEJORES FRASES', W / 2, 28, W - 40, 34, '#111', 0);
    if (face) { actorArt(c, W * 0.34, H * 0.6, H * 0.17, { look: 'machine', eye, smile: 0.3 }); miniBubble(c, W * 0.34, H * 0.2 + 22, W * 0.42, 52, "I'LL BE BACK", '#e8323a', -0.05);
      c.fillStyle = '#e8323a'; c.beginPath(); c.roundRect(W * 0.62, H * 0.4, W * 0.32, H * 0.34, 20); c.fill(); c.lineWidth = 8; c.strokeStyle = '#111'; c.stroke(); chLetter(c, 'N.º', W * 0.78, H * 0.47, W * 0.2, 34, '#ffffff', 0); chLetter(c, String(n), W * 0.78, H * 0.62, W * 0.28, 90, '#ffffff', 0.12); }
    else { chLetter(c, 'N.º ' + n, W / 2, H * 0.56, W * 0.8, 150, '#ffffff', 0.1); }
    scan(c, W, H, 0.1, 4); };

  // ---------------------------------------------------------------- 6. the video store (1993): a wall of covers facing +z
  const VD = { covers: [] };
  {
    const g = G.video;
    const fl = plane(14, 8, toonMat('#ffffff', { map: rtex(128, 128, (c, W, H) => { c.fillStyle = '#2a2e5a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.fillStyle = ['#e85ab0', '#38d0c8', '#ffd43b'][i % 3]; c.save(); c.translate(hash(i, 1) * W, hash(i, 2) * H); c.rotate(hash(i, 3) * 3); c.fillRect(-6, -1.5, 12, 3); c.restore(); } }, 7, 4) }), 0, 0, 1.5); fl.rotation.x = -PI / 2; g.add(fl);
    g.add(box(14, 3.2, 0.12, '#f4e8d8', 0, 1.6, -1.5, 0.008)); g.add(box(14, 3.2, 0.12, '#f4e8d8', 0, 1.6, 4.5, 0.008));
    for (let i = 0; i < 6; i++) { g.add(box(1.2, 0.04, 0.3, '#f4f8ff', -5 + i * 2, 3.15, 0.4, 0)); ad(g, plane(1.1, 0.25, K.emissive('#f0f8ff', 1.6), -5 + i * 2, 3.12, 0.4)).rotation.x = PI / 2; }
    const shelf = '#e8e8ec';
    g.add(box(12, 2.4, 0.4, '#c8c8d0', 0, 1.2, -1.25, 0.01)); for (let r = 0; r < 5; r++) g.add(box(12, 0.04, 0.45, shelf, 0, 0.25 + r * 0.48, -1.05, 0.004));
    const vt = VHS.map((_, k) => tex(240, 400, vhsDraw(k)));
    for (let r = 0; r < 4; r++) for (let i = 0; i < 28; i++) { const x = -5.6 + i * 0.42, k = (i * 3 + r * 5 + (i > 6 ? 1 : 0)) % VHS.length;
      const m = plane(0.36, 0.44, toonMat('#ffffff', { map: vt[k] }), x, 0.5 + r * 0.48, -0.86); m.rotation.x = -0.08; g.add(m); g.add(box(0.37, 0.45, 0.03, '#1a1a1e', x, 0.5 + r * 0.48, -0.88, 0.003)); VD.covers.push(m); }
    // category signs and the neon
    [['ACCIÓN', '#e8323a', -3.6], ['NOVEDADES', '#2a6ad8', 0.4], ['COMEDIA', '#3a9a5a', 4.2]].forEach(([s, col, x]) => textPlane(g, signDraw(s, col, '#ffffff'), 1.8, 0.36, x, 2.72, -1.04));
    neon(g, 'VIDEOCLUB', '#ff5aa8', 2.6, 0.7, -0.8, 3.0, -1.42, { frame: true }); glowSpr(g, '#ff5aa8', 3, -0.8, 3.0, -1.2, 0.3);
    // the counter at the right with the rewinder, a bell; a «REBOBINE, POR FAVOR» sign; the cart of covers
    g.add(box(2.0, 1.0, 0.7, '#c8322a', 5.6, 0.5, 1.2, 0.01)); g.add(box(2.1, 0.06, 0.8, '#f4f0e8', 5.6, 1.03, 1.2, 0.006)); g.add(rbox(0.32, 0.12, 0.2, 0.03, '#e8c830', 5.3, 1.12, 1.15, 0.004)); g.add(box(0.19, 0.03, 0.11, '#1a1a1e', 5.3, 1.19, 1.15, 0.002));
    textPlane(g, signDraw('REBOBINE, POR FAVOR', '#fffaf0', '#c8322a'), 1.0, 0.24, 5.8, 1.35, 0.84);
    VD.cart = new THREE.Group(); VD.cart.position.set(1.6, 0, 0.2); g.add(VD.cart); VD.cart.add(box(1.0, 0.05, 0.5, '#5a5e66', 0, 0.75, 0, 0.004)); VD.cart.add(box(1.0, 0.05, 0.5, '#5a5e66', 0, 0.3, 0, 0.004));
    for (const [x, z] of [[-0.45, -0.2], [0.45, -0.2], [-0.45, 0.2], [0.45, 0.2]]) VD.cart.add(cylM(0.015, 0.015, 0.75, '#3a3a40', x, 0.38, z, 0.002, 6)); for (let i = 0; i < 8; i++) VD.cart.add(box(0.1, 0.24, 0.2, '#1a1a1e', -0.38 + i * 0.1, 0.9, 0, 0.002));
    VD.cover = prop(new THREE.Group()); { VD.cover.add(box(0.37, 0.45, 0.03, '#1a1a1e', 0, 0, -0.016, 0.003)); VD.cover.add(plane(0.36, 0.44, toonMat('#ffffff', { map: vt[5] }), 0, 0, 0.001)); }
    // the clerk's armful of tapes (a stack) and the three new covers he slots in (again)
    VD.stack = prop(new THREE.Group()); for (let i = 0; i < 4; i++) { const k = [1, 0, 2, 5][i]; const m = new THREE.Group(); m.position.set(0.004 * Math.sin(i * 2), 0, -0.035 * i); VD.stack.add(m); m.add(box(0.37, 0.45, 0.03, '#1a1a1e', 0, 0, -0.016, 0.003)); m.add(plane(0.36, 0.44, toonMat('#ffffff', { map: vt[k] }), 0, 0, 0.001)); }
    VD.news = [1, 0, 5].map((k) => { const g = prop(new THREE.Group()); g.add(box(0.37, 0.45, 0.03, '#1a1a1e', 0, 0, -0.016, 0.003)); g.add(plane(0.36, 0.44, toonMat('#ffffff', { map: vt[k] }), 0, 0, 0.001)); return g; });
  }

  // ================================================================ shots
  const shots = {};
  let NOW = 0;   // this frame's time (set in frame(t))
  // the beats that sit on the voice are anchored to it (they follow a new cut of the voice): ws / we = the start / end of
  // the first word `text` at or after `after` s (punctuation ignored), onset(t) = where the voice really rises before t (a
  // word after a pause can be aligned up to 0.3 s late), cueT(name) = the time of a shot's cut
  const TLW = ctx.tl.words || [], ENV = ctx.tl.env || (ctx.tl.raw && ctx.tl.raw.env), nw = (s) => String(s).toLowerCase().replace(/[¡!¿?.,;:…"«»*]/g, '');
  const wAt = (text, after = 0) => TLW.find((w) => w.start >= after - 1e-6 && nw(w.text) === nw(text)) || { start: after, end: after };
  const ws = (text, after) => wAt(text, after).start, we = (text, after) => wAt(text, after).end;
  const onset = (t) => { if (!ENV || !ENV.data) return t; let i = Math.round(t * ENV.rate); while (i > 0 && ENV.data[i - 1] > 6) i--; return i / ENV.rate; };
  const cueT = (name) => { const q = (ctx.tl.cues || []).find((x) => x.name === 'cam' && String(x.arg).replace(/[!~^|]$/, '') === name); return q ? q.t : 0; };
  const cam = (fn, cuts = []) => Object.assign(fn, { meta: null, cutTimes: () => cuts });
  const L3 = (a, b, u) => V(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u));
  const mv2 = (set, A, B, u) => ({ pos: W3(set, ...L3(A.pos, B.pos, u).toArray()), look: W3(set, ...L3(A.look, B.look, u).toArray()), fov: lerp(A.fov, B.fov, u), roll: lerp(A.roll || 0, B.roll || 0, u) });
  // a robotic step: v0 -> v1 in a snap of d seconds at t0 (with a tiny overshoot)
  const snap = (t, t0, d = 0.07) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 + 0.08 * wob(t - t0 - d, 6, 0.08) : smooth(u); };
  const sideOf = (c, side) => c.arms.find((a) => a.side === side);
  // the turquoise eye: off / on with a flicker at t0
  const eyeW = () => { mach.root.updateMatrixWorld(true); return MACH.eye.getWorldPosition(V()); };
  const eyeAt = (t, t0, o = {}) => { if (t < t0) return o.base ?? 0; const a = t - t0; return a < 0.12 ? (Math.floor(a / 0.04) % 2 ? 0.3 : 1) : 1; };

  // ---------------------------------------------------------------- the street: you as the machine at the mark (0, 0, 0)
  const HK = (sy = 0.36) => ({ H: W3('street', 0, 1.86, 0) });
  // the hook framing (also the last frame of end4): a low angle from the wet asphalt
  const HOOK0 = { pos: [0.42, 0.34, 3.35], look: [0.08, 1.62, 0], fov: 46, roll: -0.03 }, HOOK1 = { pos: [0.36, 0.86, 3.05], look: [0.05, 1.7, 0], fov: 44, roll: -0.01 };
  const streetLife = (t, o = {}) => {   // the 1984 crew in the background of the street shots (o.d91: 1991 extras)
    const W = (ch, x, z, g) => guy(ch, t, 'street', x, z, Object.assign({ pose: 'idle', expr: 'neutral', mouth: 0 }, g));
    W(c1, -3.6, -2.0, { yaw: 0.6, pose: 'talk', mouth: 'babble', at: W3('street', 0, 1.8, 0) }); inHand(c1, -1, WK[0], { rot: [0, 0, 0], off: [0, 0.05, 0] });
    W(c2, 3.4, 3.2, { yaw: -2.6, at: W3('street', 0, 1.6, 0) });
    W(c3, 4.6, -1.6, { yaw: -1.2, pose: 'pocket', at: W3('street', 0, 1.8, 0) });
    if (o.scr !== false) { W(scr, -2.2, -3.4, { yaw: 0.4, pose: 'hold', at: W3('street', 0, 1.8, 0) }); holdBoth(scr, S.tallyBook, { f: 0.36, dy: -0.75, rx: -0.9, w: 0.12 }); }
  };
  // the hook's beats: the head turns to the lens in two snaps on «Terminator», the eye lights up in the pause before
  // «Schwarzenegger»
  const HK_S = [ws('terminator') - 0.02, ws('terminator') + 0.25], HK_EYE = (we('terminator') + ws('schwarzenegger')) / 2 + 0.02;
  const machAt = (t, x, z, g = {}) => guy(mach, t, 'street', x, z, Object.assign({ pose: 'idle', expr: 'neutral', mouth: 0, blink: 0 }, g));

  // hook (0 - 2.21): the low angle from the asphalt, the crane rising; you (the machine) turn your head in two snaps to the lens
  // and the turquoise eye lights up («bip»); light rain, neon behind; the title card on top
  shots.hook = { set: 'street', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => W3('street', 0, 1.86, 0),
    cam: cam((c) => mv2('street', HOOK0, HOOK1, smooth(c.u) * 0.8 + 0.2 * c.u)),
    act: (c) => { const t = c.t, s1 = snap(t, c.mark('turn0', HK_S[0])), s2 = snap(t, c.mark('turn0', HK_S[1])), E = c.mark('eye0', HK_EYE), e = t < E ? 0.35 * sstep(E - 0.3, E, t) : eyeAt(t, E);
      c.keep(mach);   // the robot's snaps stay snaps
      machAt(t, 0, 0, { yaw: 0, headYaw: lerp(lerp(-0.95, -0.42, s1), 0, s2), headPitch: -0.04 + 0.05 * s2, headRoll: 0.04 * (1 - s2), expr: 'neutral', browLift: -6, look: t < HK_S[1] ? [-0.5, 0] : [0, 0], blink: 0, lean: -0.04 });
      eyeOn(e); if (t > E && t < E + 0.6) spr('bip', headW(mach).add(V(-0.4, 0.5, 0.25)), 0.28 * popK(t, E, 0.18), { top: true, rot: 0.1 });
      for (const s of HK_S) if (t > s && t < s + 0.12) c.shake = 0.004;
      rainAt(t, W3('street', 0.2, 1.6, 1.0), { n: 46, sx: 4, sz: 3 }); streetLife(t, { scr: false }); },
  };
  // hookb (2.21 - 3.89): a fast push; a cartoon «puff» and the machine becomes the hero who never was: denim, the red vest,
  // the wind in the curls, the sunburst poster rising behind; a smile and a wink on «bueno» (3.09); the tag «EL BUENO»
  shots.hookb = { set: 'street', dof: 'auto', hand: 0.004, cap: 0.72, match: true, focus: () => W3('street', 0, 1.86, 0),
    cam: cam((c) => { const t = c.t, u = sstep(2.21, 2.9, t) * 0.75 + 0.25 * smooth(c.u); return mv2('street', HOOK1, { pos: [0.22, 1.35, 2.35], look: [0.02, 1.78, 0], fov: 42, roll: 0.015 }, u); }),
    act: (c) => { const t = c.t, T0 = c.mark('puf', c.t - c.s), W0 = c.mark('wink0', we('bueno') + 0.03), sw = t >= T0 + 0.05, rise = sstep(T0 + 0.05, T0 + 0.4, t), wk = pulse(t, W0 - 0.12, W0 + 0.13, 0.04);
      c.keep(mach, hero);
      if (!sw) { machAt(t, 0, 0, { yaw: 0, expr: 'neutral', browLift: -6, at: 'cam' }); eyeOn(1 - sstep(T0 - 0.14, T0 - 0.04, t)); }
      else { guy(hero, t, 'street', 0, 0, { yaw: 0, pose: 'hips', expr: 'happy', mouth: t > 2.5 && t < 2.9 ? 0.35 : 0, at: 'cam', lean: -0.1, headPitch: -0.06, headRoll: 0.05, react: [[2.3, 'cheer', { k: 0.35, dur: 0.4 }]] });
        hairWind(HH, t, 1); fx(hero, { wink: wk > 0.5 ? 1 : 0 }); if (t > W0 - 0.02) sparkle(c, headW(hero).add(V(0.55, 0.25, 0.4)), W0, { n: 8, r: 0.5, s: 0.22, top: true });
        // the wind: streaks only at the sides of the face (never across the eyes)
        for (let i = 0; i < 6; i++) { const ph = (t * 1.6 + i / 6) % 1, side = i % 2 ? 1 : -1; spr('wind', headW(hero).add(V(side * 1.0 - 0.4 + 0.8 * ph, -0.55 + 0.32 * Math.floor(i / 2), 0.4)), 0.3, { op: 0.6 * Math.sin(PI * ph), top: true }); } }
      puff(t, W3('street', 0, 1.6, 0.35), T0, { kind: 'puf', n: 9, r: 0.55, s: 0.75, up: 0.6, op: 1, dur: 0.45, flat: 0.4 });
      S.poster.visible = true; S.poster.position.y = lerp(-8.2, 0, rise) + 0.1 * wob(t - 2.72, 3, 0.15);
      rainAt(t, W3('street', 0.2, 1.6, 1.0), { n: sw ? 12 : 40, sx: 4, sz: 2.4 }); },
  };

  // ---------------------------------------------------------------- the restaurant
  const YH = W3('rest', 0.78, 1.585, -0.55), DH = W3('rest', -0.78, 1.345, -0.55);
  const youSit = (t, o = {}) => guy(you, t, 'rest', 0.78, -0.55, Object.assign({ y: seatY(you, R.seatTop), sit: 1, yaw: -PI / 2, pose: 'talk', expr: 'happy', mouth: 'babble', at: DH }, o));
  const dirSit = (t, o = {}) => guy(dir, t, 'rest', -0.78, -0.55, Object.assign({ y: seatY(dir, R.seatTop), sit: 1, yaw: PI / 2, pose: 'idle', expr: 'neutral', mouth: 0, at: YH }, o));
  const dinersAt = (t, o = {}) => { const fl = (ch) => (o.flinch ? [[o.flinch + 0.04 + 0.08 * hash(ch.seed, 2), 'flinch', { k: 1 }]] : null);
    if (!o.noA) guy(dinA, t, 'rest', 1.94, -0.55, { y: seatY(dinA, 0.46), sit: 1, yaw: PI / 2, pose: 'talk', mouth: 'babble', expr: 'happy', at: W3('rest', 3.46, 1.4, -0.55), react: fl(dinA) });
    guy(dinB, t, 'rest', 3.46, -0.55, { y: seatY(dinB, 0.46), sit: 1, yaw: -PI / 2, pose: 'idle', expr: 'happy', mouth: o.flinch && t > o.flinch ? 0.5 : 0, at: W3('rest', 1.94, 1.35, -0.55), react: fl(dinB) });
    guy(c1, t, 'rest', -3.46, -0.55, { y: seatY(c1, 0.46), sit: 1, yaw: PI / 2, pose: 'talk', mouth: 'babble', expr: 'neutral', at: W3('rest', -1.94, 1.35, -0.55), react: fl(c1) });
    guy(c4, t, 'rest', -1.94, -0.55, { y: seatY(c4, 0.46), sit: 1, yaw: -PI / 2, pose: 'idle', expr: 'happy', mouth: 0, at: W3('rest', -3.46, 1.4, -0.55), react: fl(c4) }); };
  // the things on the table, by the clock of the story (shots change them on top)
  const SK0 = [-0.3, -0.78], SK1 = [0.24, -0.7], SK2 = [-0.12, -0.92];
  // the table's beats: the folder on «héroe», the excuses crossed out from the cut to «no deja», the cups on «café», the
  // sketch pushed over to you up to «te suelta» and away from you on «malo»
  const TB = { folder: ws('héroe') - 0.03, tach: cueT('face') + 0.03, cafe: ws('café'), push: ws('te', 15), malo: ws('malo') };
  const tableAt = (t, o = {}) => { const T0 = (x, z) => W3('rest', x, 0.785, z);
    if (t > TB.folder && o.folder !== false) place(R.folder, T0(0.3, -0.25).add(V(0, 0.012, 0)), 0.15);
    const k1 = sstep(TB.push - 0.18, TB.push, t), k2 = sstep(TB.malo + 0.02, TB.malo + 0.18, t), sk = [lerp(lerp(SK0[0], SK1[0], k1), SK2[0], k2), lerp(lerp(SK0[1], SK1[1], k1), SK2[1], k2)];
    if (o.sketch !== false) place(R.sketch, T0(sk[0], sk[1]).add(V(0, 0.004, 0)), lerp(-PI / 2, PI / 2, k1) + 0.3 * k2, {});
    if (o.note !== false) { place(R.notebook, T0(-0.36, -0.38).add(V(0, 0.008, 0)), PI / 2 + 0.25, {}); R.note.draw(t > TB.tach + 0.55 ? 'x' : 'n0', R.noteDraw(t > TB.tach + 0.55 ? 1 : 0)); }
    if (t > TB.cafe && o.cups !== false) { place(R.cupD, T0(-0.34, -0.22), 0.4); if (o.cupY !== false) place(R.cupY, T0(0.32, -0.3), -0.6); steam(t, T0(-0.34, -0.22).add(V(0, 0.1, 0)), { s: 0.07, h: 0.2, n: 3 }); if (o.cupY !== false) steam(t + 0.4, T0(0.32, -0.3).add(V(0, 0.1, 0)), { s: 0.07, h: 0.2, n: 3 }); }
    R.flame.material.opacity = 0.75 + 0.2 * Math.sin(t * 17) * Math.sin(t * 5.3); };

  // you! (3.89 - 6.61): whip; behind the director (his red hair at the left edge): you slide into the booth in front of him
  // (the mustard polo), greet him on «director» (4.84) and show him the folder «EL HÉROE» beside your face on «héroe» (5.93)
  shots['you'] = { set: 'rest', dof: 'auto', hand: 'calm', cap: 0.72, focus: () => headW(you),
    cam: cam((c) => { const t = c.t, u = smooth(c.u); return { pos: W3('rest', lerp(-2.7, -2.5, u), lerp(1.78, 1.74, u), lerp(0.8, 0.68, u)), look: W3('rest', 0.7, lerp(1.3, 1.28, u), -0.45), fov: lerp(40, 37, u), roll: 0 }; }),
    act: (c) => { const t = c.t, H = c.mark('folder', ws('héroe')), sl = sstep(3.89, 4.6, t), wv = pulse(t, 4.85, 5.45, 0.12), up = sstep(H - 0.48, H - 0.08, t);
      youSit(t, { y: lerp(0, seatY(you, R.seatTop), sl), sit: sl, pose: 'talk', expr: wv > 0.5 || (t > 5.95 && t < 6.4) ? 'happy' : 'neutral', mouth: t > 4.5 ? 'babble' : 0, at: DH, browLift: 8, react: [[4.84, 'nod', { k: 0.6 }]] });
      if (sl < 1) { you.root.position.x = O.rest.x + lerp(0.95, 0.78, sl); you.root.position.z = O.rest.z + lerp(0.05, -0.55, sl); you.root.rotation.y = lerp(yawTo(0.95, 0.05, -1, -0.55), -PI / 2, sl); }
      waveArm(you, -1, t, wv, 0.8);
      if (up < 0.02) { holdIn(you, R.folder, 1, { f: 0.16, r: 0.44, dy: -0.95 }); R.folder.rotation.set(0, you.root.rotation.y + PI / 2, 0); R.folder.rotateX(PI / 2); }
      else { holdIn(you, R.folder, 1, { f: lerp(0.2, 0.4, up), r: lerp(0.44, 0.52, up), dy: lerp(-0.95, -0.25, up), toFace: true }); R.folder.rotation.set(0, you.root.rotation.y + lerp(PI / 2, 0.8, up), 0); R.folder.rotateX(PI / 2); R.folder.position.add(V(0, 0.03 * wob(t - H, 3, 0.2), 0)); }
      if (t > H && t < H + 0.57) sparkle(c, R.folder.position.clone().add(V(-0.1, 0.12, 0.1)), H + 0.02, { n: 8, r: 0.3, s: 0.12, top: true });
      dirSit(t, { pose: 'idle', expr: t > 5.0 ? 'smirk' : 'neutral', at: headW(you), react: [[5.0, 'nod', { k: 0.5 }]] });
      DIR.pencil.visible = false;   // (in front of your mouth from this angle: it read as a cigar)
      tableAt(t, { folder: false }); dinersAt(t);
      guy(waiter, t, 'rest', null, null, { walk: walkPath(t, [[3.5, -2.6, 2.4], [6.7, 0.2, 2.2]], { face: [0, 0] }), expr: 'neutral', mouth: 0 }); },
  };

  // talk~ (6.61 - 9.14): a cut in motion; a 3/4 close-up, handheld: you talk and talk; you play the robot (stiff arms, the head in snaps) and,
  // with a breadstick, draw the brass robot in the air: a glowing sketch with «LA MÁQUINA» appears beside your head (8.25)
  const AIR = W3('rest', -0.08, 2.03, -0.41);
  const TALKC = (t) => { const u = sstep(cueT('talk'), cueT('blink'), t); return { pos: W3('rest', lerp(-1.4, -1.25, u), 1.75, lerp(1.9, 1.75, u)), look: W3('rest', 0.25, 1.45, -0.3), fov: lerp(44, 41, u), roll: 0.02 }; };
  shots.talk = { set: 'rest', dof: 'auto', hand: 'operator', cap: 0.72, focus: () => YH,
    cam: cam((c) => TALKC(c.t)),
    act: (c) => { const t = c.t, R0 = ws('hablar') - 0.1, RJ = [0.02, 0.24, 0.46].map((d, i) => c.mark('rob', R0 + d)), M = c.mark('sketch', ws('máquina', 7)),
        rob = pulse(t, R0, R0 + 0.67, 0.08), dr = sstep(M - 0.6, M + 0.1, t), jerk = RJ.filter((x) => t >= x).length % 2 ? 1 : -1;
      youSit(t, { pose: rob > 0.5 ? 'stiff' : 'talk', expr: t > 8.3 && t < 8.85 ? 'happy' : 'neutral', mouth: 'babble', talk: 0.9, at: t > 7.9 ? AIR : 'cam', headYaw: rob * 0.22 * jerk, headRoll: rob * 0.05 * jerk, lean: 0.12, browLift: rob > 0.5 ? 0 : 8, blink: rob > 0.5 ? 0 : undefined });
      if (rob > 0) for (const s of [-1, 1]) blendReach(you, s, front(you, 0.42, s * -0.34, -0.62 + 0.05 * jerk * s), rob, { pole: [s * 1, -0.2, -0.6] });
      if (t > 7.5) { const k = sstep(7.5, 7.7, t), a = dr * PI * 2.2, P = AIR.clone().add(V(0.02, 0.12 * Math.cos(a) - 0.04, 0.14 * Math.sin(a)));
        blendReach(you, -1, P.clone().add(V(0.1, -0.12, -0.05)), k, { pole: [-1, -0.6, -0.3] }); inHand(you, -1, R.stick, { rot: [PI / 2 - 0.4, 0, 0], off: [0, 0.12, 0] }); }
      if (dr > 0) { R.air.draw(`a${q20(dr)}`, (cx, W, H) => robotArt(cx, W / 2, H * 0.48, H * 0.78, { p: dr, air: true, label: true })); R.airM.visible = true; R.airM.position.copy(AIR); R.airM.lookAt(TALKC(t).pos); R.airM.scale.setScalar(0.6 + 0.04 * Math.sin(t * 3)); }
      if (t > M) sparkle(c, AIR.clone().add(V(0, -0.2, 0)), M + 0.03, { n: 10, r: 0.3, s: 0.12, add: true, top: true });
      dirSit(t, { expr: 'neutral', at: headW(you), react: [[8.0, 'nod', { k: 0.3 }]] }); tableAt(t); dinersAt(t); },
  };

  // blink (9.14 - 12.19): the eyes in detail (no blink at all), then a pull back: the waiter uncorks a bottle right beside you,
  // the cork flies past your face (10.86), everyone jumps... you don't even blink: a finger gun («¡PUM!»)
  const BL0 = () => ({ pos: W3('rest', -1.3, 1.5, 0.22), look: W3('rest', 0.78, 1.49, -0.5), fov: 24, roll: 0 });
  const BL1 = () => ({ pos: W3('rest', -2.15, 1.7, 2.08), look: W3('rest', 1.3, 1.38, -0.3), fov: 50, roll: 0 });
  shots.blink = { set: 'rest', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => YH,
    cam: cam((c) => { const t = c.t; if (t < 10.85) { const C = BL0(), p = sstep(9.14, 10.85, t); C.fov = lerp(26, 22.5, p); return C; } const C = BL1(), u = sstep(10.85, 12.19, t); C.pos.add(V(0.12 * u, 0, -0.15 * u)); C.fov = lerp(50, 48, u); return C; }, [10.85]),
    act: (c) => { const t = c.t, pop = c.mark('pop', we('disparar') + 0.02), gasp = c.mark('gasp', pop + 0.13), gun = sstep(pop - 0.12, pop, t) * (1 - sstep(12.05, 12.19, t));
      youSit(t, { pose: 'idle', expr: 'neutral', mouth: 0, at: t < 10.8 ? 'cam' : t < 11.5 ? DH : 'cam', blink: 0, lean: 0.08, headPitch: -0.03, browLift: t > gasp ? 8 : -3 });
      if (gun > 0) { pointAt(you, 1, YH.clone().add(V(-0.5, -0.55, 0.9)), gun, { ext: 0.62 }); thumbUp(you, 1, gun); }
      if (t > pop && t < 12.19) spr('pum', handOf(you, 1).add(V(-0.1, -0.25, 0.25)), 0.26 * popK(t, pop, 0.18), { top: true, rot: -0.15 });
      if (t > gasp) spr('smoke', handOf(you, 1).add(V(-0.05, 0.08 + 0.2 * (t - gasp), 0.1)), 0.12, { op: 0.5 * (1 - sstep(gasp, 12.19, t)) });
      // the waiter at your side with the bottle: twisting, then «¡POP!»
      guy(waiter, t, 'rest', 2.05, 0.05, { yaw: -PI * 0.35, pose: 'idle', expr: t > pop ? 'shock' : 'neutral', mouth: t > pop ? 0.4 : 0, at: R.bottle.position, react: [[pop + 0.02, 'flinch', { k: 1 }]] });
      holdBoth(waiter, R.bottle, { f: 0.42, dy: -0.72, rx: -0.5, w: 0.06, gy: 0.05 }); R.bottle.rotation.z += 0.15 * Math.sin(t * 9) * (t < pop ? 1 : 0);
      const top = R.bottle.localToWorld(V(0, 0.36, 0)), a = t - pop;
      if (a < 0) { R.cork.visible = true; R.cork.position.copy(top); }
      else if (a < 0.7) { R.cork.visible = true; R.cork.position.copy(top.clone().add(V(-3.2 * a, 1.2 * a - 2.0 * a * a, -1.0 * a))); R.cork.rotation.set(a * 30, a * 21, 0); spr('streak', R.cork.position.clone().add(V(0.08, -0.04, 0.05)), 0.18, { op: 0.6, rot: 1.1 }); }
      if (a > 0 && a < 0.45) { spr('pop!', top.clone().add(V(0.12, 0.16, 0.1)), 0.32 * popK(t, pop, 0.12), { top: true }); puff(t, top, pop, { kind: 'smoke', n: 6, r: 0.12, s: 0.18, dur: 0.5, op: 0.6 }); c.shake = 0.006 * (1 - a / 0.45); }
      dirSit(t, { expr: t > pop + 0.05 ? 'shock' : 'neutral', at: t > pop ? top : headW(you), react: [[pop + 0.05, 'flinch', { k: 1 }]] }); tableAt(t); dinersAt(t, { flinch: pop + 0.09 }); },
  };

  // boss| (12.19 - 14.22): a booth post passes the lens; over the director's shoulder: you, big in the middle, still talking; he had his excuses
  // ready in the notebook («EXCUSAS: DIFERENCIAS CREATIVAS...»), stops writing and stares
  shots.boss = { set: 'rest', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(dir),
    cam: cam((c) => { const t = c.t, u = smooth(c.u); return { pos: W3('rest', lerp(3.0, 2.85, u), lerp(1.72, 1.7, u), lerp(2.3, 2.2, u)), look: W3('rest', -0.6, lerp(1.32, 1.3, u), -0.62), fov: lerp(30, 28, u), roll: 0.01 }; }),
    act: (c) => { const t = c.t, P0 = c.mark('pencil', ws('director', 12) + 0.03), stop = sstep(P0 - 0.08, P0, t), wr = 1 - stop;
      youSit(t, { pose: 'talk', expr: t > 13.2 && t < 13.65 ? 'happy' : 'neutral', mouth: 'babble', at: DH, lean: 0.1, browLift: 8, react: [[13.2, 'nod', { k: 0.4 }]] });
      dirSit(t, { pose: 'idle', expr: t > P0 ? 'neutral' : 'bored', at: t > P0 ? headW(you) : R.notebook.position, lean: lerp(0.25, 0.05, stop), headPitch: lerp(0.25, -0.02, stop), headYaw: 0.05 });
      holdIn(dir, R.notebook, 1, { f: 0.3, r: 0.12, dy: -0.82, rx: -1.0, yaw: -0.25 }); R.note.draw('n0', R.noteDraw(0));
      const nb = R.notebook.position.clone(); blendReach(dir, -1, nb.clone().add(V(0.03 * Math.sin(t * 13) * wr, 0.05, 0.06)), 1, {}); inHand(dir, -1, R.pencil, { rot: [0.5, 0, 0] });
      if (t > P0 && t < P0 + 0.92) spr('excl', headW(dir).add(V(0.1, 0.62, 0.15)), 0.22 * popK(t, P0, 0.2), { top: true });
      tableAt(t, { note: false }); dinersAt(t); },
  };

  // face (14.22 - 15.96): the director's eyes: you seen through his finger frame, pushing in; he tilts the frame; at the
  // bottom his pencil crosses the excuses out without looking
  const FC = () => ({ pos: DH.clone().add(V(-0.45, 0.12, 0.05)), look: YH.clone().add(V(0, -0.03, 0)), fov: 40, roll: 0 });
  shots.face = { set: 'rest', dof: 'auto', hand: 'calm', cap: 0.72, focus: () => YH,
    cam: cam((c) => { const t = c.t, u = smooth(c.u), C = FC(); C.fov = lerp(56, 44, u); C.roll = 0.12 * sstep(14.9, 15.4, t) - 0.04 * sstep(15.5, 15.85, t); C.look.add(V(0, -0.12, 0)); return C; }),
    act: (c) => { const t = c.t, C = FC(); C.fov = lerp(56, 44, smooth(c.u)); C.roll = 0.12 * sstep(14.9, 15.4, t) - 0.04 * sstep(15.5, 15.85, t); C.look.add(V(0, -0.12, 0)); const B = camBasis(C);
      youSit(t, { pose: 'talk', expr: t > 15.39 && t < 15.8 ? 'happy' : 'neutral', mouth: 'babble', at: 'cam', lean: 0.12, browLift: 8, react: [[15.4, 'nod', { k: 0.4 }]] });
      // the finger frame (in front of the lens, framing your face) and the notebook at the bottom
      const fr = R.frameHands, d = 0.42, sc = d * Math.tan(C.fov * PI / 360) * 1.25; fr.visible = true; fr.position.copy(C.pos).addScaledVector(B.f, d).addScaledVector(B.u, -0.02 * d);
      fr.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.r, B.u, B.f.clone().negate())); fr.rotateZ(-0.08 + 0.15 * sstep(14.9, 15.4, t)); fr.scale.setScalar(sc * 2.5);
      const nb = R.notebook; nb.visible = true; nb.position.copy(C.pos).addScaledVector(B.f, 0.5).addScaledVector(B.u, -0.3).addScaledVector(B.r, -0.03); nb.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.r, B.f.clone().negate(), B.u.clone().negate()));
      nb.rotateX(-0.75); const k = sstep(c.mark('tach', TB.tach), TB.tach + 0.55, t); R.note.draw(`k${q20(k)}${k >= 1 ? 'x' : ''}`, R.noteDraw(k)); nb.scale.setScalar(1);
      if (k > 0 && k < 1) { const P = nb.localToWorld(V(-0.08 + 0.17 * ((k * 5) % 1), 0.03, 0.02 - 0.27 * (Math.floor(k * 5) / 5) + 0.1)); place(R.pencil, P, 0, { rx: 0.4, rz: 0.5 }); }
      tableAt(t, { note: false }); dinersAt(t, { noA: true }); },
  };

  // coffee^ (15.96 - 17.48): a push-through; the table from above (the director at the top, you at the bottom): the waiter's hands set
  // two steaming coffees down; the director slides his sketch of the robot over to your side
  const TOP = { pos: [0.42, 3.75, -0.55], look: [-0.06, 0.77, -0.55] };
  shots.coffee = { set: 'rest', dof: 'auto', hand: 0.003, cap: 0.86, focus: () => W3('rest', 0, 0.8, -0.55),
    cam: cam((c) => { const t = c.t, u = smooth(c.u); return { pos: W3('rest', -0.1, lerp(1.72, 1.64, u), lerp(0.5, 0.42, u)), look: W3('rest', lerp(0.0, 0.05, u), 0.79, -0.6), fov: lerp(41, 38, u), roll: lerp(0.04, -0.02, u) }; }),
    act: (c) => { const t = c.t, CF = c.mark('cup', TB.cafe), CY = c.mark('cup', TB.cafe + 0.17), PS = c.mark('push', TB.push - 0.18), cD = sstep(CF - 0.3, CF, t), cY = sstep(CY - 0.27, CY, t), push = sstep(PS, TB.push, t), T0 = (x, z) => W3('rest', x, 0.785, z);
      youSit(t, { pose: 'talk', expr: 'neutral', mouth: 'babble', at: DH, lean: 0.06, browLift: 8 });
      dirSit(t, { pose: 'idle', expr: 'smirk', at: R.sketch.position, lean: 0.25 + 0.12 * push });
      guy(waiter, t, 'rest', 0.62, 0.22, { yaw: yawTo(0.62, 0.22, 0.0, -0.5), pose: 'idle', expr: 'happy', mouth: 0, at: W3('rest', 0, 0.8, -0.5), lean: 0.35 * (1 - sstep(16.4, 16.8, t)) });
      const PD = T0(-0.14, -0.42), PY = T0(0.16, -0.5);
      { const P = PD.clone().add(V(0.25 * (1 - cD), 0.2 * (1 - cD), 0.35 * (1 - cD))); place(R.cupD, P, 0.4); blendReach(waiter, -1, P.clone().add(V(0.05, 0.07, 0.03)), 1 - sstep(16.2, 16.35, t), {}); }
      { const P = PY.clone().add(V(0.25 * (1 - cY), 0.2 * (1 - cY), 0.35 * (1 - cY))); if (t > 16.02) place(R.cupY, P, -0.6); blendReach(waiter, 1, P.clone().add(V(0.05, 0.07, 0.03)), pulse(t, 16.02, 16.52, 0.08), {}); }
      if (cD >= 1) { steam(t, PD.clone().add(V(0, 0.1, 0)), { s: 0.08, h: 0.22, n: 3 }); if (t < CF + 0.3) spr('note', PD.clone().add(V(0.08, 0.16, 0)), 0.07 * popK(t, CF, 0.15), { top: true, col: '#ffd43b' }); }
      if (cY >= 1) steam(t + 0.4, PY.clone().add(V(0, 0.1, 0)), { s: 0.08, h: 0.22, n: 3 });
      tableAt(t, { cups: false, sketch: false, folder: false });
      const SP = T0(lerp(-0.16, 0.1, push), lerp(-0.7, -0.74, push)); place(R.sketch, SP.clone().add(V(0, 0.004, 0)), lerp(-PI / 2, PI / 2, push), {});
      blendReach(dir, -1, SP.clone().add(V(-0.1, 0.05, 0.02)), pulse(t, 16.32, 17.25, 0.15), {}); if (t > TB.push && t < TB.push + 0.37) spr('star', SP.clone().add(V(0.12, 0.12, 0.05)), 0.07, { top: true });
      dinersAt(t); },
  };

  // offer (17.48 - 19.43): behind you: the director leans over the table and points his pencil at you: «¿Y por qué no haces tú
  // de Terminator?»; your cup stops halfway to your mouth (you, in the foreground, in profile)
  shots.offer = { set: 'rest', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(dir),
    cam: cam((c) => { const t = c.t, u = smooth(c.u); return { pos: W3('rest', lerp(1.95, 1.75, u), 1.36, lerp(1.05, 0.95, u)), look: W3('rest', -0.55, 1.3, -0.6), fov: lerp(40, 35, u), roll: 0.015 }; }),
    act: (c) => { const t = c.t, lean = sstep(17.52, 17.92, t), cupK = sstep(17.52, 17.77, t);
      dirSit(t, { pose: 'talk', expr: 'smirk', mouth: 'voice', at: 'cam', lean: 0.1 * lean, headPitch: -0.35, browLift: 6, react: [[18.45, 'nod', { k: 0.5 }]] });
      pointAt(dir, -1, headW(you).add(V(0, -0.1, 0)), sstep(17.48, 17.72, t), { ext: 0.68 }); if (t > 17.57) inHand(dir, -1, R.pencil, { rot: [PI / 2, 0, 0], off: [0, 0.05, 0] });
      youSit(t, { pose: 'idle', expr: t > 18.52 ? 'shock' : 'neutral', mouth: t > 18.57 ? 0.3 : 0, at: headW(dir), lean: -0.05, blink: t > 18.52 ? 0 : undefined, browLift: t > 18.52 ? 10 : 0 });
      const P = W3('rest', 0.32, 0.81, -0.3).lerp(front(you, 0.32, -0.12, -0.42), cupK * 0.75); place(R.cupY, P, -0.6); blendReach(you, 1, P.clone().add(V(0.05, 0.02, 0.04)), 1, {});
      if (t > 18.67) spr('excl', headW(you).add(V(0.1, 0.6, 0.0)), 0.25 * popK(t, 18.67, 0.2), { top: true });
      tableAt(t, { cupY: false }); dinersAt(t); },
  };

  // no~ (19.43 - 20.5): a cut in motion; a medium shot of you, the camera pulling back: you shake your head and hug the folder «EL HÉROE»
  shots.no = { set: 'rest', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => YH,
    cam: cam((c) => { const t = c.t, u = smooth(c.u); return { pos: W3('rest', lerp(-1.5, -1.95, u), lerp(1.8, 1.9, u), lerp(1.6, 2.05, u)), look: W3('rest', 0.75, 1.4, -0.6), fov: 42, roll: -0.02 }; }),
    act: (c) => { const t = c.t, N0 = we('no', 19) + 0.03, nm = [0, 0.09, 0.18].map((d) => c.mark('nonono', N0 + d + 0.03)), hug = sstep(19.43, 19.58, t),
        nn = -0.3 * snap(t, N0, 0.05) + 0.6 * snap(t, N0 + 0.09, 0.05) - 0.6 * snap(t, N0 + 0.18, 0.05) + 0.3 * snap(t, N0 + 0.27, 0.06);
      youSit(t, { pose: 'idle', expr: t > 19.82 ? 'angry' : 'sad', mouth: t > 19.87 && t < N0 ? 'babble' : 0, at: DH, headYaw: nn, lean: -0.05 });
      if (hug > 0) holdBoth(you, R.folder, { f: lerp(0.7, 0.3, hug), dy: lerp(-1.0, -0.78, hug), rx: -0.25, w: 0.16 }); else place(R.folder, W3('rest', 0.3, 0.797, -0.25), 0.15);
      if (hug > 0) { R.folder.rotation.set(0, you.root.rotation.y, 0); R.folder.rotateX(PI / 2 - 0.15); }
      if (t > N0 && t < N0 + 0.4) spr('no', headW(you).add(V(-0.35, 0.55, 0.35)), 0.36 * popK(t, N0 + 0.02, 0.15), { top: true, rot: 0.1 });
      dirSit(t, { pose: 'talk', expr: 'smirk', at: headW(you) }); tableAt(t, { folder: false }); dinersAt(t, { noA: true }); },
  };

  // no2^ (20.5 - 22.51): a push-through; your profile against the window; on «héroe» the glass shows your reflection as the hero (the red
  // vest, the wind); on «malo» you push the robot sketch away with one finger, disgusted
  shots.no2 = { set: 'rest', dof: 'auto', hand: 0.003, cap: 0.86, focus: () => YH,
    cam: cam((c) => { const t = c.t, u = smooth(c.u); return { pos: W3('rest', lerp(-0.75, -0.55, u), 1.7, lerp(2.3, 2.0, u)), look: W3('rest', 0.6, 1.25, -0.8), fov: lerp(40, 37, u), roll: 0 }; }),
    act: (c) => { const t = c.t, HR = c.mark('refl', ws('héroe', 20)), ML = c.mark('malo', TB.malo + 0.02), rf = sstep(HR - 0.22, HR, t) * (1 - sstep(HR + 0.38, HR + 0.78, t)), pu = pulse(t, ML - 0.14, ML + 0.4, 0.12);
      youSit(t, { pose: 'idle', expr: t > 21.55 ? 'angry' : rf > 0.3 ? 'smirk' : 'neutral', mouth: t > 20.5 && t < 21.25 ? 'babble' : 0, at: t < 21.5 ? W3('rest', -0.6, 2.1, 0.2) : 'cam', headPitch: rf > 0.3 ? -0.12 : 0, headYaw: t > 21.5 ? 0.25 * sstep(21.5, 21.66, t) : 0, lean: -0.05, browLift: rf > 0.3 ? 7 : 0 });
      fx(you, { scrunch: t > 21.75 && t < 22.35 ? 1 : 0 });
      holdIn(you, R.folder, 1, { f: 0.3, r: 0.18, dy: -0.92 }); R.folder.rotation.set(0, you.root.rotation.y, 0); R.folder.rotateX(PI / 2 - 0.3);
      if (pu > 0) pointAt(you, -1, R.sketch.position.clone().add(V(0.06, 0.02, 0)), pu, { ext: 0.7 });
      R.refl.material.opacity = 0.85 * rf; if (rf > 0.5) sparkle(c, W3('rest', 0.55, 2.05, -1.15), HR - 0.32, { n: 8, r: 0.35, s: 0.14, add: true });
      dirSit(t, { pose: 'idle', expr: 'smirk', at: headW(you) }); tableAt(t); dinersAt(t); },
  };

  // ---------------------------------------------------------------- the shoot, 1984 (street, chair, catering)
  const VAN_DOOR = [S.vanX + 0.7, -1.75];
  const crew84 = (t, o = {}) => { const at = o.at || W3('street', -3.6, 1.7, -1.0);
    guy(c1, t, 'street', -2.0, 0.9, { yaw: yawTo(-2.0, 0.9, -4.4, -1.2), pose: 'idle', expr: 'happy', at, mouth: 0, react: o.wave ? [[o.wave, 'cheer', { k: 0.7, dur: 1.2 }]] : null }); inHand(c1, 1, WK[0]);
    guy(c2, t, 'street', 3.9, 3.0, { yaw: -2.4, pose: 'idle', expr: 'neutral', at, mouth: 0 });
    guy(c3, t, 'street', -0.6, -0.9, { yaw: yawTo(-0.6, -0.9, -4.0, -1.5), pose: 'hold', expr: 'happy', at, mouth: 'babble', react: o.wave ? [[o.wave + 0.2, 'nod', { k: 0.6 }]] : null });
    guy(scr, t, 'street', -1.3, 2.0, { yaw: yawTo(-1.3, 2.0, -4.0, -1.0), pose: 'hold', expr: 'neutral', at, mouth: 0 }); holdBoth(scr, S.tallyBook, { f: 0.36, dy: -0.75, rx: -0.9, w: 0.12 });
    if (o.dir !== false) { capOn(true); guy(dir, t, 'street', -0.2, 1.6, { yaw: yawTo(-0.2, 1.6, -4.0, -1.0), pose: 'idle', expr: 'smirk', at, mouth: 0, react: o.wave ? [[o.wave + 0.1, 'clap', { k: 0.8, dur: 1.0 }]] : null }); inHand(dir, 1, T.roll, { rot: [PI / 2, 0, 0] }); }
  };

  // yes! (22.51 - 23.99): whip; the night street, the crane coming down: you, now in the machine's olive coat, step down from
  // the wardrobe van and wave at the crew; the chip «RODAJE · LOS ÁNGELES · 1984»
  const exitVan = (t) => walkPath(t, [[22.8, VAN_DOOR[0], -2.45], [23.16, VAN_DOOR[0], -1.6], [24.0, -3.95, -1.0]], { scale: YS, face: [2, 3] });
  shots.yes = { set: 'street', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(mach),
    cam: cam((c) => { const t = c.t, u = smooth(c.u); return { pos: W3('street', lerp(-2.2, -2.75, u), lerp(3.7, 1.95, u), lerp(2.8, 2.2, u)), look: W3('street', lerp(-4.5, -4.1, u), 1.5, lerp(-1.7, -1.3, u)), fov: lerp(44, 42, u), roll: lerp(0.05, 0.0, u) }; }),
    act: (c) => { const t = c.t, VD1 = c.mark('van', 22.86), w = exitVan(t), wv = pulse(t, 23.3, 23.99, 0.15), step = t < 23.02 ? 0.42 : 0.42 * (1 - sstep(23.02, 23.16, t));
      S.vanDoor.position.x = 0.7 - 1.05 * sstep(VD1 - 0.16, VD1, t); eyeOn(0); if (t > VD1 && t < VD1 + 0.14) c.shake = 0.003;
      guy(mach, t, 'street', null, null, { walk: w, y: step, expr: 'happy', mouth: t > 23.4 ? 'babble' : 0, at: t > 23.3 ? W3('street', -3.5, 1.5, -2.45) : W3('street', -4.0, 1.4, 1.0) });
      waveArm(mach, -1, t, wv, 1);
      const at = headW(mach);
      guy(c1, t, 'street', -5.2, -2.5, { yaw: yawTo(-5.2, -2.5, -4.2, -1.2), pose: 'idle', expr: 'happy', at, mouth: 0, react: [[23.4, 'cheer', { dur: 1.0 }]] }); inHand(c1, 1, WK[0]);
      guy(c3, t, 'street', -3.1, -3.0, { yaw: yawTo(-3.1, -3.0, -4.2, -1.2), pose: 'idle', expr: 'happy', at, mouth: 'babble' });
      guy(scr, t, 'street', -5.25, -2.1, { yaw: yawTo(-5.25, -2.1, -4.2, -1.0), pose: 'idle', expr: 'happy', at, mouth: 0, react: [[23.5, 'clap', { dur: 0.6 }]] });
      capOn(true); guy(dir, t, 'street', -3.85, -2.6, { yaw: yawTo(-3.85, -2.6, -4.3, -1.3), pose: 'idle', expr: 'smirk', at, mouth: 0, react: [[23.35, 'nod', {}]] }); inHand(dir, -1, T.roll, { rot: [PI / 2, 0, 0] });
      rainAt(t, W3('street', -3.6, 1.6, 0.4), { n: 26, sx: 4, sz: 3 }); S.arm.rotation.z = lerp(0.45, 0.1, smooth(c.u)); },
  };

  // mute (23.99 - 25.88): from low on the left: in your chair «LA MÁQUINA»: you flip through your part... and turn it to us: blank pages; a sad face,
  // and you turn the stack over and shake it, just in case
  const CH0 = (x = 0, y = 0, z = 0) => W3('street', S.chairP[0] + x, y, S.chairP[1] + z);
  const machChair = (t, g = {}) => guy(mach, t, 'street', S.chairP[0], S.chairP[1] + 0.06, Object.assign({ y: seatY(mach, 0.53), sit: 1, yaw: 0, pose: 'idle', expr: 'neutral', mouth: 0 }, g));
  const MUTE_FL = we('habla') + 0.04, MUTE_AT = V();
  const scriptIn = (t, k, flip) => { const q = front(mach, 0.5, 0, -0.62).add(V(0, 0.03 * Math.sin(t * 2.1), 0)), r = rightOf(mach.root);
    S.script.visible = true; S.script.position.copy(q); S.script.rotation.set(0, mach.root.rotation.y, 0); S.script.rotateX(lerp(-0.4, PI / 2 - 0.2, k));
    if (flip > 0) { S.script.rotateZ(PI * flip); S.script.position.y += 0.08 * Math.sin(PI * flip) + 0.025 * Math.sin(t * 40) * pulse(t, MUTE_FL, MUTE_FL + 0.21, 0.05); }
    reach(mach, -1, q.clone().addScaledVector(r, 0.13), {}); reach(mach, 1, q.clone().addScaledVector(r, -0.13), {}); };
  shots.mute = { set: 'street', dof: 'auto', hand: 'operator', cap: 0.88, focus: () => headW(mach),
    cam: cam((c) => { const t = c.t, u = smooth(c.u); return { pos: CH0(lerp(-1.0, -0.85, u), lerp(1.2, 1.24, u), lerp(2.3, 2.1, u)), look: CH0(0.05, lerp(1.4, 1.38, u), 0.2), fov: lerp(40, 38, u), roll: 0.02 }; }),
    act: (c) => { const t = c.t, PG = c.mark('pages', ws('aunque') + 0.05), FL = c.mark('flop', we('habla') + 0.04), show = sstep(24.45, 24.75, t), flip = sstep(FL - 0.22, FL, t);
      const down = Math.max(1 - show, sstep(FL - 0.45, FL - 0.15, t));
      machChair(t, { expr: t > 24.9 ? 'sad' : 'neutral', at: MUTE_AT, headPitch: 0.14 * down, browLift: t > 24.8 ? 7 : 0, react: [[FL, 'shake', {}]] });
      S.pages.forEach((p, i) => { const t0 = PG + i * 0.14; p.rotation.z = PI * sstep(t0, t0 + 0.12, t); });
      scriptIn(t, show, flip); MUTE_AT.copy(shots.mute.cam(c).pos).lerp(S.script.position, down); // the gaze glides between us and the pages
      if (t > 25.32 && t < 25.93) spr('q', headW(mach).add(V(0.5, 0.55, 0.2)), 0.26 * popK(t, 25.32, 0.2), { top: true });
      // the catering behind: a crew member pours coffee, another one eats a doughnut
      guy(c4, t, 'street', S.chairP[0] + 1.6, S.chairP[1] - 1.3, { yaw: 0.6, pose: 'idle', expr: 'neutral', mouth: 'babble', at: CH0(2.3, 1.5, -0.4) });
      guy(c1, t, 'street', S.chairP[0] + 2.3, S.chairP[1] - 0.5, { yaw: -2.0, pose: 'talk', expr: 'happy', mouth: 'babble', at: headW(c4) });
      rainAt(t, CH0(0.3, 1.6, 0.3), { n: 10, sx: 2.5, sz: 1.0 }); },
  };

  // lines^ (25.88 - 28.65): a push-through from the chair; the script supervisor beside your chair holds up her notebook and counts your lines in tally marks...
  // she runs out at once; you raise your eyebrows and shrug
  const TALLY_T = [0, 1, 2, 3, 4].map((k) => ws('menos') + 0.02 + 0.13 * k), TALLY_X = ws('menos') + 0.67, TALLY_END = we('frases') + 0.03;
  shots.lines = { set: 'street', dof: 'auto', hand: 0.003, cap: 0.88, focus: () => (NOW < TALLY_END ? S.tallyBook.position : headW(mach)),
    cam: cam((c) => { const t = c.t, u = smooth(c.u), up = sstep(TALLY_END - 0.06, TALLY_END + 0.5, t); return { pos: CH0(lerp(0.05, 0.08, up), lerp(1.43, 1.48, up), lerp(2.35 - 0.12 * u, 2.7, up)), look: CH0(0.08, lerp(1.32, 1.42, up), lerp(0.4, 0.3, up)), fov: lerp(38, 37, up), roll: 0.015 }; }),
    act: (c) => { TALLY_T.forEach((x) => c.mark('tally', x)); c.mark('tallyx', TALLY_X); c.mark('bell', TALLY_END);
      const t = c.t, n = TALLY_T.filter((x) => t >= x + 0.06).length, xk = sstep(TALLY_X - 0.06, TALLY_X + 0.02, t), done = t > TALLY_END;
      machChair(t, { expr: done ? 'shock' : 'neutral', at: done ? 'cam' : S.tallyBook.position, headPitch: done ? 0 : 0.18, browLift: done ? 13 : t > TALLY_X + 0.05 ? 8 : 0, react: done ? [[TALLY_END + 0.04, 'take', { pose: 'shrug', dur: 0.9 }]] : null });
      if (!done) crossArms(mach, 1);
      const NB = CH0(0.12, 1.2, 0.62), sp = [0.62, 0.7];
      guy(scr, t, 'street', S.chairP[0] + sp[0], S.chairP[1] + sp[1], { yaw: yawTo(sp[0], sp[1], 0, 0.06), pose: 'idle', expr: done ? 'shock' : 'neutral', at: done ? headW(mach) : NB, mouth: done ? 0.3 : 0, headPitch: done ? 0 : 0.2, react: done ? [[TALLY_END + 0.1, 'take', { pose: 'shrug', dur: 0.8 }]] : null });
      S.tallyBook.visible = true; S.tallyBook.position.copy(NB).add(V(0, 0.01 * Math.sin(t * 2), 0)); S.tallyBook.rotation.set(0, 0, 0); S.tallyBook.rotateX(PI / 2 - 0.12); S.tallyBook.updateMatrixWorld(true);
      S.tally.draw(`n${n}x${q20(xk)}`, S.tallyDraw(n, xk));
      reach(scr, -1, S.tallyBook.localToWorld(V(0.14, 0.0, 0.06)), {});
      if (!done) { let cx, cy; const j = TALLY_T.findIndex((x) => t < x + 0.06);
        if (j >= 0) { const a = clamp01((t - TALLY_T[j]) / 0.06), [gx, gy] = S.TALLY(j), [px] = S.TALLY(Math.max(0, j - 1)), mv = j > 0 ? clamp01((t - TALLY_T[j - 1] - 0.06) / 0.07) : 1; cx = lerp(px + 6, gx, mv) + 6 * a; cy = t < TALLY_T[j] ? lerp(240, gy, mv) : gy + 150 * a; }
        else if (t < TALLY_X + 0.02) { cx = 80 + 250 * xk; cy = 225 - 150 * xk; } else { cx = 330; cy = 75 - 40 * sstep(TALLY_X + 0.02, TALLY_END, t); }
        const P = S.tallyBook.localToWorld(V(-0.145 + 0.29 * cx / 400, 0.03, -(0.11 - 0.22 * cy / 300)));
        reach(scr, 1, P.clone().add(V(0.02, -0.03, 0.05)), {}); R.pencil.visible = true; R.pencil.position.copy(P).add(V(0.01, 0.05, 0.03)); R.pencil.rotation.set(0.3, 0, -0.5); }
      if (done && t < TALLY_END + 0.74) spr('excl', headW(mach).add(V(0.45, 0.6, 0.1)), 0.25 * popK(t, TALLY_END + 0.02, 0.2), { top: true });
      if (t > TALLY_END && t < TALLY_END + 0.5) sparkle(c, S.tallyBook.position.clone().add(V(0.12, 0.18, 0.05)), TALLY_END, { n: 6, r: 0.2, s: 0.08, top: true });
      guy(c4, t, 'street', S.chairP[0] + 1.6, S.chairP[1] - 1.3, { yaw: 0.6, pose: 'idle', expr: 'neutral', mouth: 'babble', at: CH0(2.3, 1.5, -0.4) });
      guy(c1, t, 'street', S.chairP[0] + 2.3, S.chairP[1] - 0.5, { yaw: -2.0, pose: 'talk', expr: 'happy', mouth: 'babble', at: headW(c4) }); },
  };

  // ---------------------------------------------------------------- the police-station set on the stage (seen as a set)
  // you (the machine) at T.you facing -z (toward the open side, the film camera on its dolly at x 1.3, z -3); the desk sergeant
  // across the counter with his back to the film camera; the boom operator at the right; the director by his monitor
  const TS = (x, y, z) => W3('stage', x, y, z);
  const MH = TS(T.you[0], 1.83, T.you[1]);
  const SG = [-0.4, -0.55];
  const machSet = (t, g = {}) => guy(mach, t, 'stage', T.you[0], T.you[1], Object.assign({ yaw: PI, pose: 'idle', expr: 'neutral', mouth: 0, at: TS(SG[0], 1.6, SG[1]) }, g));
  const sargeAt = (t, g = {}) => guy(sarge, t, 'stage', SG[0], SG[1], Object.assign({ yaw: yawTo(SG[0], SG[1], T.you[0], T.you[1]), pose: 'idle', expr: 'neutral', mouth: 0, at: MH }, g));
  const boomAt = (t, o = {}) => {   // the boom operator (snd, headphones) and his pole; the mic hangs over your head
    const bx = o.x ?? 2.05, bz = o.z ?? -0.75, M = (o.mic || TS(T.you[0] + 0.05, 2.55, T.you[1] - 0.25)).clone().add(V(0.03 * Math.sin(t * 1.3), 0.02 * Math.sin(t * 2.1), 0));
    guy(snd, t, 'stage', bx, bz, Object.assign({ yaw: yawTo(bx, bz, T.you[0], T.you[1]), pose: 'hold', expr: o.expr || 'neutral', mouth: 0, at: o.at || MH }, o.g || {}));
    const H0 = headW(snd).add(V(0, -(o.drop ?? 0.35), 0)).addScaledVector(fwd(snd.root), 0.25), d = M.clone().sub(H0).normalize();
    T.boom.visible = true; T.boom.position.copy(M).addScaledVector(d, -1.75); T.boom.quaternion.setFromUnitVectors(V(0, 1, 0), d);
    if (o.free !== -1) reach(snd, -1, M.clone().addScaledVector(d, -2.55), {}); if (o.free !== 1) reach(snd, 1, M.clone().addScaledVector(d, -3.05), {});
  };
  const crewSet = (t, o = {}) => {
    guy(c2, t, 'stage', 0.6, -3.5, { yaw: yawTo(0.6, -3.5, T.you[0], T.you[1]), pose: 'idle', expr: 'neutral', mouth: 0, at: MH });   // the dolly grip
    if (o.dir !== false) { capOn(true); guy(dir, t, 'stage', -2.25, -3.75, { yaw: yawTo(-2.25, -3.75, T.you[0], T.you[1]), pose: 'idle', expr: o.dirExpr || 'neutral', mouth: 0, at: MH, react: o.dirReact || null }); inHand(dir, 1, T.roll, { rot: [PI / 2, 0, 0] }); }
    if (o.scr !== false) { guy(scr, t, 'stage', -1.35, -3.3, { yaw: yawTo(-1.35, -3.3, T.you[0], T.you[1]), pose: 'idle', expr: 'neutral', mouth: 0, at: MH }); holdIn(scr, S.stopwatch, -1, { f: 0.34, r: 0.2, dy: -0.72 }); }
    T.monTex.draw('m', (c, W, H) => { c.fillStyle = '#2a3a4a'; c.fillRect(0, 0, W, H); actorArt(c, W * 0.5, H * 0.62, H * 0.3, { look: 'machine', eye: 1, smile: 0 }); scan(c, W, H, 0.14, 3); });
  };

  // sound! (28.65 - 30.33): whip; behind the film camera: the set, the lamps, the boom over your head; you rehearse your line
  // and it comes out crooked: the wonky bubble on «acento» (29.49)
  shots.sound = { set: 'stage', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => MH,
    cam: cam((c) => { const u = smooth(c.u); return { pos: TS(lerp(1.45, 1.4, u), lerp(2.05, 2.0, u), lerp(-5.0, -4.6, u)), look: TS(0.45, 1.72, 0.5), fov: lerp(30, 28, u), roll: 0.01 }; }),
    act: (c) => { const t = c.t, HL = c.mark('hl', 28.93), say = t > 29.43 && t < 30.28, rd = t < 29.38, hl = sstep(HL, HL + 0.2, t);
      machSet(t, { pose: rd ? 'idle' : 'stiff', expr: say ? 'smirk' : 'neutral', mouth: say ? 'babble' : 0, at: rd ? T.myScript.position : 'cam', headPitch: rd ? 0.12 : -0.03 });
      // your part: held up in front of the chest, the line highlighted in yellow on «Y una de ellas»
      { const up = 1 - sstep(29.33, 29.63, t), Q = front(mach, 0.5, 0.05, lerp(-0.85, -0.42, up)); blendReach(mach, -1, Q.clone().addScaledVector(rightOf(mach.root), -0.1).add(V(0, -0.1, 0)), 1, {});
        T.myScript.visible = true; T.myScript.position.copy(Q); T.myScript.lookAt(shots.sound.cam(c).pos); T.myScript.rotateZ(0.08 * Math.sin(t * 2)); T.myScript.rotateX(-0.25); T.myD.draw(`h${q20(hl)}`, T.myDraw(hl));
        if (t > HL + 0.2 && t < HL + 0.55) sparkle(c, T.myScript.position.clone().add(V(0, 0.06, -0.06)), HL + 0.2, { n: 6, r: 0.15, s: 0.07, top: true }); }
      if (say) spr('x', MH.clone().add(V(0.3, 0.55, -0.25)), 0.27 * popK(t, 29.49, 0.2), { map: BUB.wonky, sx: 2.3, top: true, rot: 0.04 * Math.sin(t * 9) });
      sargeAt(t, { expr: t > 29.63 ? 'bored' : 'neutral' }); boomAt(t, { expr: t > 29.63 ? 'tired' : 'neutral' }); crewSet(t);
      guy(c1, t, 'stage', 2.8, -2.0, { yaw: yawTo(2.8, -2.0, T.you[0], T.you[1]), pose: 'idle', expr: 'neutral', mouth: 0, at: MH }); holdIn(c1, T.slate, -1, { f: 0.3, r: 0.22, dy: -0.9 }); },
  };

  // sound2 (30.33 - 32.89): close: you wrinkle your nose at your own voice («te suena fatal»), try again on «I'll be back»
  // (31.48) and it comes out crooked again; cut (SND_CUT, right after «back»): the boom operator pulls one cup of his
  // headphones away: «¡UF!»
  const SND_CUT = we('back', 30) + 0.04;
  shots.sound2 = { set: 'stage', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => (NOW < SND_CUT ? MH : headW(snd)),
    cam: cam((c) => { const t = c.t;
      if (t < SND_CUT) { const u = sstep(30.33, SND_CUT, t); return { pos: TS(lerp(1.5, 1.42, u), lerp(1.85, 1.83, u), lerp(-1.85, -1.7, u)), look: TS(0.42, 1.72, 0.6), fov: lerp(42, 40, u), roll: -0.02 }; }
      const u = sstep(SND_CUT, 32.89, t); return { pos: TS(lerp(2.75, 2.72, u), 1.5, lerp(1.8, 1.62, u)), look: TS(2.12, 1.22, -0.75), fov: 44, roll: 0.03 }; }, [SND_CUT]),
    act: (c) => { const t = c.t, FT = c.mark('fatal', ws('fatal')), EAR = c.mark('ear', SND_CUT), scr2 = t > 30.38 && t < 31.13, say = t > 31.46 && t < 32.36, pull = sstep(EAR + 0.05, EAR + 0.3, t);
      machSet(t, { pose: 'idle', expr: scr2 ? 'angry' : say ? 'smirk' : 'neutral', mouth: say ? 'babble' : 0, at: t < 31.36 ? TS(1.6, 1.4, -1.2) : 'cam', headPitch: scr2 ? 0.05 : -0.03, react: [[30.53, 'shake', {}]] });
      fx(mach, { scrunch: scr2 ? 1 : 0 }); if (scr2) chin(mach, sstep(30.38, 30.58, t) * (1 - sstep(30.93, 31.13, t)), -1);
      if (say) spr('x', MH.clone().add(V(-0.02, 0.43, -0.3)), 0.2 * popK(t, 31.48, 0.2), { map: BUB.wonky, sx: 2.3, top: true, rot: -0.05 + 0.05 * Math.sin(t * 11) });
      if (t > FT && t < FT + 0.51) spr('hmm', headW(mach).add(V(-0.3, 0.55, -0.15)), 0.3 * popK(t, FT, 0.2), { top: true });
      sargeAt(t, { expr: 'bored' });
      boomAt(t, { expr: t > SND_CUT ? 'angry' : 'neutral', g: t > SND_CUT ? { react: [[SND_CUT + 0.05, 'wince', { dur: 0.8, side: -1 }]], yaw: yawTo(2.05, -0.75, 2.6, 1.3) - 0.3, browLift: -6 } : {}, free: t > SND_CUT ? 1 : 0, at: t > SND_CUT ? 'cam' : MH, mic: t > SND_CUT ? TS(-0.2, 0.72 + 0.02 * Math.sin(t * 3), 0.6) : null, drop: t > SND_CUT ? 0.55 : 0.35 });
      if (t > SND_CUT) { SND.cup.position.set(0.47 + 0.18 * pull, 0.16 * pull, 0.12 * pull); SND.cup.updateMatrixWorld(true); blendReach(snd, 1, SND.cup.getWorldPosition(V()), sstep(SND_CUT, SND_CUT + 0.12, t), {});
        if (t > SND_CUT + 0.1) spr('uf', headW(snd).add(V(-0.35, 0.6, -0.35)), 0.3 * popK(t, SND_CUT + 0.12, 0.18), { top: true });
        for (let i = 0; i < 3; i++) { const ph = (t * 2.2 + i / 3) % 1; spr('note', SND.cup.getWorldPosition(V()).add(V(0.05 + 0.25 * ph, 0.1 + 0.3 * ph, -0.1)), 0.12, { op: 0.9 * Math.sin(PI * ph), rot: 0.5 * Math.sin(i + t * 5), col: '#ff9a7a', top: true }); } }
      crewSet(t); },
  };

  // will (32.89 - 34.46): low angle: you want it «more machine»: two head snaps, stiff arms, the turquoise eye flickers on
  // with a «bip» on «máquina» (33.53); the sergeant raises an eyebrow
  shots.will = { set: 'stage', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => MH,
    cam: cam((c) => { const u = smooth(c.u); return { pos: TS(lerp(1.55, 1.4, u), lerp(1.3, 1.36, u), lerp(-1.55, -1.4, u)), look: TS(0.58, 1.86, 0.69), fov: lerp(42, 39, u), roll: lerp(-0.05, -0.02, u) }; }),
    act: (c) => { const t = c.t, ST = [c.t - c.s + 0.07, 33.36, 33.78].map((x) => c.mark('stiff', x)), s1 = snap(t, ST[0]), s2 = snap(t, ST[1]), s3 = snap(t, ST[2]), s4 = snap(t, WORDS[0]), e = eyeAt(t, ST[1]);
      c.keep(mach);
      machSet(t, { pose: 'stiff', expr: 'neutral', mouth: 0, at: 'cam', headYaw: 0.4 * s1 - 0.75 * s2 + 0.35 * s3 + 0.3 * s4, headPitch: -0.05, blink: 0, look: [0, 0], browLift: -4 });
      eyeOn(e); if (t > ST[1] && t < ST[1] + 0.6) spr('bip', headW(mach).add(V(0.45, 0.5, -0.3)), 0.22 * popK(t, ST[1], 0.18), { top: true });
      if (t > WORDS[0] + 0.09) sparkle(c, eyeW(), WORDS[0] + 0.09, { n: 6, r: 0.18, s: 0.08, add: true, top: true });
      // the robot arms: the forearms snap up and down with the head
      for (const s of [-1, 1]) { const k = s < 0 ? s1 * (1 - s3) : s2 * (1 - s3); blendReach(mach, s, front(mach, 0.42, (s < 0 ? 1 : -1) * 0.42, -0.7), 0.6 * k, {}); }
      sargeAt(t, { expr: t > 33.41 ? 'shock' : 'neutral', browLift: t > 33.41 ? 9 : 0, react: [[33.41, 'flinch', {}]] }); boomAt(t); },
  };

  // will2 (34.46 - 36.7): the «will» card at the top; close, frontal: «I...» «will...» «be» «back»: a head snap and a flash
  // of the eye on every word, as the voice really says it (onset(): the aligned «will» and «back» start 0.2-0.3 s late)
  const WORDS = ['I', 'will', 'be', 'back'].map((w) => onset(ws(w, cueT('will2') - 0.2)) - 0.1);
  shots.will2 = { set: 'stage', dof: 'auto', hand: 0.002, cap: 0.8, focus: () => MH,
    cam: cam((c) => { const t = c.t, u = smooth(c.u); let k = 0; for (const w of WORDS) k += 0.25 * snap(t, w, 0.06); return { pos: TS(lerp(0.3, 0.34, k), 1.78, lerp(-3.1, -2.75, k)), look: TS(0.45, lerp(1.88, 1.9, u), 0.62), fov: 38, roll: 0 }; }),
    act: (c) => { const t = c.t, yw = [0.0, 0.3, -0.3, 0.0, 0.0]; let hy = 0, hp = 0, e = 0.25;
      WORDS.forEach((w) => c.mark('beep', w + 0.1)); c.keep(mach);
      WORDS.forEach((w, i) => { const s = snap(t, w); hy += (yw[i + 1] - yw[i]) * s; if (i === 3) hp += 0.12 * s; const a = t - w - 0.1; if (a > 0 && a < 0.2) e = Math.max(e, 1 - a / 0.2 * 0.5); });
      machSet(t, { pose: 'stiff', expr: 'neutral', mouth: 'voice', at: 'cam', headYaw: hy, headPitch: -0.04 + hp, blink: 0, look: [0, 0] });
      eyeOn(e); WORDS.forEach((w) => { if (t > w + 0.1 && t < w + 0.3) sparkle(c, eyeW(), w + 0.1, { n: 6, r: 0.16, s: 0.07, add: true, top: true, dur: 0.2 }); });
      sargeAt(t, { expr: 'shock' }); boomAt(t); },
  };

  // fight! (36.7 - 38.2): whip; the director storms around the end of the counter and plants himself right in front of you
  // (you step back): he is small, he goes up on tiptoe
  const DP = [0.8, 0.45], YB = [0.4, 1.35];
  const LAND = cueT('fight') - 0.04, DRY1 = we('planta') + 0.14, DRY2 = we('guionista') + 0.04, MARKER = ws('cómo') - 0.04;
  const dirRun = (t) => walkPath(t, [[36.28, -2.35, -0.75], [36.43, -2.25, 0.45], [LAND, DP[0], DP[1]]], { scale: 0.93, face: [1.6, 2] });
  const fightPair = (t, g = {}, d = {}) => { const back = sstep(36.75, 37.08, t), y = lerp(T.you[1], YB[1], back);
    machSet(t, Object.assign({ yaw: PI, at: TS(DP[0], 1.45, DP[1]), expr: t > 36.78 ? 'shock' : 'neutral', browLift: t > 36.78 ? 10 : 0 }, g)); mach.root.position.z = O.stage.z + y;
    return back; };
  shots.fight = { set: 'stage', dof: 'auto', hand: 'operator', cap: 0.72, focus: () => headW(mach),
    cam: cam((c) => { const u = smooth(c.u); return { pos: TS(lerp(3.8, 3.6, u), lerp(1.5, 1.4, u), lerp(0.1, 0.3, u)), look: TS(0.62, lerp(1.66, 1.72, u), lerp(0.85, 0.9, u)), fov: lerp(54, 50, u), roll: lerp(0.03, 0.01, u) }; }),
    act: (c) => { const t = c.t, w = dirRun(t), tip = sstep(c.mark('dry1', DRY1) - 0.1, DRY1 + 0.03, t); c.mark('slam', LAND);
      fightPair(t, { react: [[36.75, 'take', { pose: 'open', dur: 0.8 }]] });
      capOn(true); guy(dir, t, 'stage', null, null, { walk: w, y: 0.07 * tip, expr: 'angry', mouth: 0, at: headW(mach).add(V(0.5, 0, 0)), lean: -0.04 * tip, headPitch: -0.25 * tip, react: [[DRY1 - 0.05, 'fist', { dur: 0.5 }]] });
      if (t < 37.03) c.shake = 0.006 * (1 - sstep(36.7, 37.03, t));
      if (t < 37.43) puff(t, TS(DP[0], 0.08, DP[1]), LAND, { kind: 'dust', n: 8, r: 0.35, s: 0.36, up: 0.12, dur: 0.6 });
      sargeAt(t, { expr: 'shock', at: headW(dir) }); boomAt(t, { at: headW(dir) }); },
  };

  // fight2 (38.2 - 39.63): the profile: on tiptoe, his finger up at your nose: «¿Ahora eres tú el guionista?»
  shots.fight2 = { set: 'stage', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(dir),
    cam: cam((c) => { const u = smooth(c.u); return { pos: TS(lerp(3.45, 3.35, u), 1.55, lerp(2.3, 2.2, u)), look: TS(0.58, 1.6, 0.92), fov: lerp(56, 53, u), roll: 0 }; }),
    act: (c) => { const t = c.t, pt = pulse(t, 38.25, 39.65, 0.15), poke = 0.04 * Math.max(0, Math.sin((t - 38.25) * 13)) * pt;
      fightPair(t, { lean: -0.12, expr: 'shock', browLift: 10, headPitch: 0.06, react: [[c.mark('dry2', DRY2), 'shake', { dur: 0.35 }]] });
      capOn(true); guy(dir, t, 'stage', DP[0], DP[1], { yaw: yawTo(DP[0], DP[1], YB[0], YB[1]) + 0.3, y: 0.08 + 0.01 * Math.sin(t * 6), expr: 'angry', mouth: 'voice', at: headW(mach).add(V(0.45, 0, 0)), lean: 0.1, headPitch: -0.32, talk: 1 });   // cheated 0.3 rad to the lens
      pointAt(dir, -1, headW(mach).add(V(0, -0.1, 0)), pt, { ext: 0.62 + poke }); inHand(dir, 1, T.roll, { rot: [PI / 2, 0, 0] });
      if (t > 38.25 && t < 38.95) spr('excl', headW(dir).add(V(0.1, 0.6, 0.0)), 0.22 * popK(t, 38.27, 0.2), { top: true }); },
  };

  // fight3 (39.63 - 41.47): low, behind your shoulder: his face, furious: «¡No me digas cómo tengo que escribir!»; on «escribir»
  // he slashes the air with his rolled script while the red marker crosses «WILL» out in the card
  shots.fight3 = { set: 'stage', dof: 'auto', hand: 'operator', cap: 0.86, focus: () => headW(dir),
    cam: cam((c) => { const u = smooth(c.u); return { pos: TS(lerp(0.42, 0.45, u), lerp(2.15, 2.1, u), lerp(1.75, 1.65, u)), look: TS(0.8, lerp(1.4, 1.37, u), 0.45), fov: lerp(50, 46, u), roll: lerp(-0.06, -0.03, u) }; }),   // his face below the quote card
    act: (c) => { const t = c.t, sl = pulse(t, 39.73, 40.45, 0.1), sw = sstep(39.75, 39.97, t); c.mark('shout', c.t - c.s); c.mark('marker', MARKER);
      capOn(true); guy(dir, t, 'stage', DP[0], DP[1], { yaw: yawTo(DP[0], DP[1], YB[0], YB[1]), y: 0.06, expr: 'angry', mouth: 0.8 + 0.2 * Math.abs(Math.sin(t * 9)), at: 'cam', lean: 0.08, talk: 1 });
      const r = rightOf(dir.root), P = headW(dir).addScaledVector(r, lerp(-0.55, 0.45, sw)).add(V(0, lerp(0.4, -0.2, sw), 0)).addScaledVector(fwd(dir.root), 0.35);
      if (sl > 0) blendReach(dir, 1, P, sl, {}); inHand(dir, 1, T.roll, { rot: [PI / 2, 0, 0] });
      pointAt(dir, -1, TS(0.42, 1.2, 1.7), pulse(t, 39.63, 40.55, 0.1), { ext: 0.62 });
      if (t > 39.77 && t < 40.05) spr('streak', P.clone(), 0.5, { rot: 1.0, op: 0.7, top: true });
      sargeAt(t, { expr: 'shock', at: headW(dir) }); },
  };

  // take| (41.47 - 43.23): a post passes the lens; over the sergeant's shoulder: the slate «TOMA 3» claps (41.7) and you say it as written: the bubble
  // «I'LL BE BACK», clean (41.95); you walk out of the shot
  shots.take = { set: 'stage', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => MH,
    cam: cam((c) => { const u = smooth(c.u), f = sstep(42.6, 43.35, c.t); return { pos: TS(lerp(1.0, 0.85, u), lerp(1.85, 1.82, u), lerp(-2.7, -2.5, u)), look: TS(lerp(lerp(0.4, 0.2, u), 0.55, f), lerp(1.74, 1.62, f), lerp(0.6, 1.2, f)), fov: lerp(38, 40, u), roll: 0 }; }),
    act: (c) => { const t = c.t, CL = c.mark('clap', c.t - c.s + 0.02), WK0 = c.mark('walk', 42.3), sl = sstep(CL - 0.14, CL - 0.04, t) * (1 - sstep(41.8, 42.0, t)), clap = 1 - sstep(CL - 0.06, CL, t);
      // one walk path for the whole shot (no switch of rig): facing us (yaw0 = PI, as on the set), at the end of the line he turns
      // round on the spot with little steps (from WK0, the first step) and walks off from WK0 + 0.65
      const WKS = [[WK0 + 0.65, T.you[0], T.you[1]], [WK0 + 1.5, 1.05, 1.85]], WO = { scale: YS, face: [1.6, 2.6], yaw0: PI };
      const w = walkPath(t, WKS, WO), wl = walkPath(t + 0.1, WKS, WO);
      // the gaze turns with the body, 0.1 s ahead of it: from the lens to straight ahead along the way out (no jump of target)
      const CP = shots.take.cam(c).pos, yc = Math.atan2(CP.x - MH.x, CP.z - MH.z), tk = clamp01(Math.abs(wl.yaw - PI) / 2.69);
      const ga = wl.yaw + (yc - PI) * (1 - tk), GZ = TS(w.x, 1.73, w.z).add(V(3 * Math.sin(ga), 0, 3 * Math.cos(ga)));
      guy(mach, t, 'stage', null, null, { walk: w, pose: 'stiff', expr: 'neutral', mouth: t > 41.9 && t < 42.45 ? 'babble' : 0, blink: 0, at: GZ });
      eyeOn(t > 41.9 && t < 42.55 ? 1 : 0.2);
      if (t > 41.9 && t < 42.55) spr('x', MH.clone().add(V(-0.38, 0.45, -0.3)), 0.24 * popK(t, 41.93, 0.18), { map: BUB.clean, sx: 2.3, top: true });
      if (sl > 0) { const P = MH.clone().add(V(0.05, -0.55 + 0.2 * sl, -0.75)); T.slate.visible = true; T.slate.position.copy(P); T.slate.rotation.set(0, 0, 0); T.clap.rotation.z = 0.5 * clap; }
      if (t > CL && t < CL + 0.36) spr('clac', MH.clone().add(V(0.2, -0.3, -0.6)), 0.3 * popK(t, CL, 0.15), { top: true });
      sargeAt(t, { expr: t > 41.95 ? 'shock' : 'neutral' }); boomAt(t); },
  };

  // take2 (43.23 - 45.38): behind the monitor: for him it is a line without importance: he yawns («AAAH...»), glances at his
  // watch and ticks «PLANO 41» off his list
  const DM = [-2.35, -3.7];
  shots.take2 = { set: 'stage', dof: 'auto', hand: 0.003, cap: 0.84, focus: () => headW(dir),
    cam: cam((c) => { const u = smooth(c.u); return { pos: TS(lerp(-0.85, -0.95, u), lerp(1.25, 1.22, u), lerp(-1.6, -1.75, u)), look: TS(-2.45, 1.48, -3.7), fov: lerp(48, 44, u), roll: -0.02 }; }),
    act: (c) => { const t = c.t, YW = c.mark('yawn', 43.45), CK = c.mark('check', we('importancia') + 0.04), yawn = pulse(t, YW, YW + 0.95, 0.35), yk = yawn, wt = pulse(t, 44.35, 44.8, 0.1), tick = sstep(CK - 0.12, CK, t);
      capOn(true); guy(dir, t, 'stage', DM[0], DM[1], { yaw: yawTo(DM[0], DM[1], -1.25, -2.15) + 0.35, pose: 'idle', expr: yk > 0.5 ? 'tired' : 'bored', mouth: 0.9 * yawn, at: TS(-2.1, 0.9, -3.35).lerp(TS(-2.0, 0.95, -3.3), smooth(wt)).lerp(TS(-1.8, 2.6, -2.6), yk), headPitch: lerp(0.02, -0.25, yk) });
      if (yawn > 0) { blendReach(dir, -1, headW(dir).add(V(0, -0.2, 0)).addScaledVector(fwd(dir.root), 0.4), yawn * 0.9, { toFace: true }); spr('aah', headW(dir).add(V(0.12, 0.62, 0.0)), 0.3 * popK(t, YW + 0.05, 0.2), { top: true }); }
      holdIn(dir, T.list, 1, { f: 0.36, r: 0.12, dy: -0.57, rx: -0.75 }); T.listD.draw(`k${tick.toFixed(2)}`, T.listDraw(tick));
      if (wt > 0) blendReach(dir, -1, front(dir, 0.42, 0.05, -0.55), wt, {});
      if (tick > 0 && tick < 1) { const P = T.list.localToWorld(V(0.06, -0.02, 0.03)); inHand(dir, -1, T.pen); reach(dir, -1, P, {}); }
      if (t > CK) sparkle(c, T.list.localToWorld(V(0.06, -0.02, 0.05)), CK, { n: 5, r: 0.12, s: 0.08, top: true });
      T.monTex.draw('m', (cc, W, H) => { cc.fillStyle = '#2a3a4a'; cc.fillRect(0, 0, W, H); actorArt(cc, W * 0.5, H * 0.62, H * 0.3, { look: 'machine', eye: 1, smile: 0 }); scan(cc, W, H, 0.14, 3); });
      guy(scr, t, 'stage', -3.25, -3.0, { yaw: yawTo(-3.25, -3.0, DM[0], DM[1]), pose: 'idle', expr: 'neutral', mouth: 0, at: headW(dir) }); holdIn(scr, S.stopwatch, -1, { f: 0.34, r: 0.2, dy: -0.72 }); },
  };

  // ---------------------------------------------------------------- 2005: a living room watching the TV special
  const LW = (x, y, z) => W3('living', x, y, z);
  const TVP = LW(0, 0.95, -1.9);
  const famSofa = (t, o = {}) => { const seat = (ch, x, g) => guy(ch, t, 'living', x, 1.42, Object.assign({ y: seatY(ch, 0.56), sit: 1, yaw: PI, pose: 'idle', expr: 'neutral', mouth: 0, at: TVP }, g));
    seat(dad, -0.64, o.dad || {}); seat(girl, -0.08, Object.assign({ y: seatY(girl, 0.56) }, o.girl || {})); seat(mom, 0.64, o.mom || {}); };
  // the countdown: 44 -> 37 in seven ticks (0.85 s before «más famosas»), the face on the «ding» (on «más»)
  const DING = ws('más', 45), TICK0 = DING - 0.85;
  const tvAt = (t) => { const n = 44 - Math.max(0, Math.min(7, Math.floor((t - TICK0) / 0.12) + 1)), face = t > DING, eye = face ? eyeAt(t, DING + 0.07) : 0;
    LV.tv.draw(`${n}${face ? 'f' : ''}${eye > 0.5 ? 'e' : ''}`, tvDraw(n, eye, face)); LV.glow.intensity = 2.0 + 0.5 * Math.sin(t * 23) * Math.sin(t * 7); };

  // afi! (45.38 - 47.44): whip; behind the sofa, a push to the old TV: «LAS 100 MEJORES FRASES» counts down to n.º 37... and
  // there you are (our drawing), the eye lights up; the AFI card on top
  shots.afi = { set: 'living', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => TVP,
    cam: cam((c) => { const u = smooth(c.u), v = sstep(46.55, 47.44, c.t); return { pos: LW(lerp(0.3, 0.12, u), lerp(2.6, 1.22, v), lerp(2.4, 0.75, u)), look: LW(0.0, lerp(0.95, 0.98, u), -1.95), fov: lerp(42, 40, u), roll: lerp(0.02, 0, u) }; }),
    act: (c) => { const t = c.t; tvAt(t); c.mark('ticks', TICK0); c.mark('ding', DING);
      famSofa(t, { dad: { react: [[DING + 0.02, 'take', { dur: 0.9 }]], at: t > DING + 0.02 ? TVP : TVP.clone().add(V(0, -0.1, 0)) }, girl: { react: [[DING + 0.07, 'cheer', { dur: 0.8 }]] }, mom: { pose: 'hold', react: [[DING + 0.12, 'nod', {}]] } });
      holdBoth(mom, LV.bowl, { f: 0.3, dy: -0.8, w: 0.12 }); },
  };

  // afi2 (47.44 - 48.77): from the TV: the whole family says it with you, popcorn in the air, the dad snaps his head like a
  // robot: the bubble «I'LL BE BACK»
  shots.afi2 = { set: 'living', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(girl),
    cam: cam((c) => { const u = smooth(c.u); return { pos: LW(lerp(0.3, 0.24, u), lerp(1.05, 1.02, u), lerp(-1.75, -1.6, u)), look: LW(0.0, lerp(1.08, 1.06, u), 1.45), fov: lerp(60, 57, u), roll: -0.02 }; }),
    act: (c) => { const t = c.t, say = t > 47.6 && t < 48.35, sn = snap(t, 47.65) - snap(t, 48.0);
      tvAt(t); LV.glow.intensity = 2.6; c.keep(dad);
      famSofa(t, { dad: { pose: 'stiff', expr: say ? 'smirk' : 'happy', mouth: say ? 'babble' : 0, at: 'cam', headYaw: 0.3 * sn, blink: 0 },
        girl: { expr: 'happy', mouth: say ? 'babble' : 0.3, at: 'cam', react: [[48.35, 'laugh', { dur: 0.6 }]] },
        mom: { pose: 'hold', expr: 'happy', mouth: say ? 'babble' : 0, at: 'cam', react: [[48.4, 'laugh', { dur: 0.6 }]] } });
      holdBoth(mom, LV.bowl, { f: 0.32, dy: -0.78, w: 0.12 });
      pointAt(dad, -1, LW(-0.3, 1.0, -1.9), pulse(t, 47.65, 48.45, 0.12), { ext: 0.6 });
      if (say) spr('x', headW(girl).add(V(0.15, 0.75, -0.2)), 0.5 * popK(t, 47.63, 0.2), { map: BUB.tv, sx: 2.3, top: true });
      const PC = c.mark('popcorn', 47.8); for (let i = 0; i < 9; i++) { const a = t - PC - i * 0.05; if (a < 0 || a > 0.9) continue; const P = LV.bowl.position.clone().add(V(0.4 * (hash(i, 7) - 0.5) * a * 2, 0.9 * a - 1.3 * a * a + 0.1, -0.3 * a)); spr('pop', P, 0.07, { rot: i + a * 6 }); } },
  };

  // ---------------------------------------------------------------- 1993: the video store
  const VW = (x, y, z) => W3('video', x, y, z);
  // again! (48.77 - 51.1): a lateral track along the wall of tapes with the clerk: he walks along it with an armful of tapes
  // and slots one more of yours in on every beat (49.53, 50.1, 50.55); «I'LL BE BACK» pops on cover after cover
  const CLK = (t) => walkPath(t, [[48.77, -2.55, -0.42], [51.15, -1.05, -0.42]], { face: [1, -0.42] });
  const AG_SLOT = [[ws('un', 48), -1.55, 1.46], [ws('montón') + 0.33, -1.2, 0.98], [ws('películas') + 0.3, -0.9, 1.46]];
  shots.again = { set: 'video', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => headW(clerk),
    cam: cam((c) => { const t = c.t, u = c.u, x = lerp(-2.55, -1.05, u); return aim(VW(x + 0.25, 1.4, -0.5), { d: 4.3, az: 0.3, el: 0.06, fov: 40, sx: 0.42, sy: 0.42 }); }),
    act: (c) => { AG_SLOT.forEach((q) => c.mark('tape', q[0])); const t = c.t, w = CLK(t), up = (t0) => sstep(t0 - 0.3, t0 - 0.12, t) * (1 - sstep(t0 + 0.08, t0 + 0.3, t));
      const nx = AG_SLOT.find((q) => t < q[0] + 0.25);
      guy(clerk, t, 'video', null, null, { walk: w, expr: 'happy', mouth: t > 50.6 ? 'babble' : 0, at: nx && t > nx[0] - 0.3 && t < nx[0] - 0.05 ? VW(nx[1], nx[2], 0.35) : 'cam', react: [[50.63, 'nod', {}]] });
      holdIn(clerk, VD.stack, -1, { f: 0.32, r: 0.22, dy: -0.78, rx: -0.2 });
      AG_SLOT.forEach(([t0, x, y], i) => { const S0 = VW(x, y, -0.8), k = sstep(t0 - 0.3, t0, t), cv = VD.news[i];
        if (t < t0 - 0.3) return;
        clerk.root.updateMatrixWorld(true); const H0 = front(clerk, 0.35, -0.25, -0.62);
        cv.visible = true; cv.position.copy(H0.clone().lerp(S0, k)); cv.rotation.set(-0.08, lerp(-0.5, 0, k), 0);
        if (t < t0 + 0.3) blendReach(clerk, 1, cv.position.clone().add(V(0, -0.12, 0.08)), up(t0), {});
        if (t > t0 && t < t0 + 0.45) sparkle(c, S0.clone().add(V(0, 0, 0.1)), t0, { n: 7, r: 0.28, s: 0.1, top: true });
        if (t > t0 + 0.02 && t < t0 + 0.75) spr('x', S0.clone().add(V(0.1, 0.26, 0.12)), 0.18 * popK(t, t0 + 0.02, 0.18), { map: BUB.clean, sx: 2.3, top: true, rot: 0.06 * Math.sin(t0 * 7) }); });
      for (const [t0, x, y] of [[48.87, -1.82, 1.94], [49.2, -1.4, 0.5]]) if (t > t0 && t < t0 + 0.7) spr('x', VW(x + 0.12, y + 0.26, -0.7), 0.18 * popK(t, t0, 0.18), { map: BUB.clean, sx: 2.3, top: true, rot: 0.06 * Math.sin(t0 * 7) });
    },
  };

  // ---------------------------------------------------------------- 1991: the night street again, a bigger production
  const DOOR91 = [-7.9, -1.0];
  const crew91 = (t, at, o = {}) => {
    guy(c1, t, 'street', -7.0, -1.6, { yaw: yawTo(-7.0, -1.6, -7.9, -0.8), pose: 'idle', expr: 'happy', at, mouth: 0, react: o.clap ? [[o.clap, 'clap', { dur: 1.4 }]] : null }); inHand(c1, 1, WK[0]);
    guy(c3, t, 'street', -9.3, 0.8, { yaw: yawTo(-9.3, 0.8, -7.9, -0.8), pose: 'idle', expr: 'happy', at, mouth: 'babble', react: o.clap ? [[o.clap + 0.15, 'clap', { dur: 1.4 }]] : null });
    guy(scr, t, 'street', -7.25, -2.3, { yaw: yawTo(-7.25, -2.3, -7.9, -0.6), pose: 'idle', expr: 'happy', at, mouth: 0, react: o.clap ? [[o.clap + 0.1, 'clap', { dur: 1.4 }]] : null });
    capOn(true); guy(dir, t, 'street', -6.25, -2.1, { yaw: yawTo(-6.25, -2.1, -7.9, -0.6), pose: 'idle', expr: 'happy', at, mouth: 0, react: o.clap ? [[o.clap + 0.05, 'cheer', { dur: 0.9 }]] : null }); inHand(dir, -1, T.roll, { rot: [PI / 2, 0, 0] });
  };
  // end! (51.1 - 52.38): whip; 1991: the bigger trailer «CAMERINOS»: the door swings open and you come back down the steps in
  // the olive coat; the crew claps; the chip «TERMINATOR 2 · 1991»
  const exit91 = (t) => walkPath(t, [[51.28, DOOR91[0], -1.75], [51.8, DOOR91[0], -0.75], [52.45, DOOR91[0] + 0.8, 0.2]], { scale: YS, face: [2, 2] });
  shots.end = { set: 'street', dof: 'auto', hand: 0.004, cap: 0.72, focus: () => headW(mach),
    cam: cam((c) => { const u = smooth(c.u); return { pos: W3('street', lerp(-5.5, -5.75, u), lerp(1.55, 1.65, u), lerp(3.4, 2.9, u)), look: W3('street', -7.45, lerp(1.75, 1.7, u), -0.7), fov: lerp(44, 41, u), roll: lerp(-0.03, 0, u) }; }),
    act: (c) => { const t = c.t, D9 = c.mark('door91', c.t - c.s + 0.05), w = exit91(t), op = sstep(D9, D9 + 0.25, t), y = t < 51.8 ? 0.4 : 0.4 * (1 - sstep(51.8, 52.15, t));
      S.door91.rotation.y = -1.9 * op + 0.08 * wob(t - D9 - 0.25, 3, 0.2) * (op >= 1 ? 1 : 0);
      guy(mach, t, 'street', null, null, { walk: w, y, expr: 'smirk', mouth: 0, blink: 0, at: t > 51.75 ? 'cam' : W3('street', -6.0, 1.5, 0.5) });
      crew91(t, headW(mach), { clap: 51.15 });
      if (t > 51.45 && t < 52.25) for (let i = 0; i < 6; i++) { const a = (t - 51.45) * 1.3 + i * 0.17; spr('spark', W3('street', -7.9 + 1.5 * Math.cos(i * 2.2), 2.5 + 0.4 * Math.sin(i * 3.1 + t * 3), -0.6 + 0.3 * Math.sin(i)), 0.1 + 0.05 * Math.sin(a * 9), { add: true, op: 0.7, top: true }); }
      rainAt(t, W3('street', -7.0, 1.6, 0.8), { n: 24, sx: 4, sz: 3 }); },
  };

  // end2~ (52.38 - 54.42): a cut in motion; wide, then you walk toward us into a medium shot between the lamps; on «vuelves» (53.58) a two-finger
  // salute from the brow: back, as promised
  const walk91 = (t) => walkPath(t, [[52.38, DOOR91[0] + 0.8, 0.2], [54.47, -4.4, 1.9]], { scale: YS, face: [1, 1] });
  shots.end2 = { set: 'street', dof: 'auto', hand: 'calm', cap: 0.72, focus: () => headW(mach),
    cam: cam((c) => { const t = c.t, u = smooth(c.u) * 0.7 + 0.3 * c.u, P = walk91(t); const x = lerp(-5.9, -3.35, u), z = lerp(4.9, 4.65, u);
      return { pos: W3('street', x + 0.35, 1.55, z), look: W3('street', lerp(-7.0, -4.35, u), 1.75, lerp(0.35, 1.9, u)), fov: lerp(44, 38, u), roll: 0.01 * Math.sin(t * 2) }; }),
    act: (c) => { const t = c.t, SA = c.mark('salute', ws('vuelves')), w = walk91(t), sal = pulse(t, SA - 0.11, SA + 0.64, 0.12), out = sstep(SA + 0.14, SA + 0.44, t);
      S.film[2].visible = false; S.film[2].userData.glow.visible = false;   // (it passes right in front of the lens)
      guy(mach, t, 'street', null, null, { walk: w, expr: t > SA - 0.01 ? 'smirk' : 'neutral', mouth: 0, blink: 0, at: 'cam', headPitch: -0.04 });
      if (sal > 0) { const B = headW(mach).add(V(0, 0.18, 0)).addScaledVector(rightOf(mach.root), 0.32).addScaledVector(fwd(mach.root), 0.3 + 0.35 * out).addScaledVector(rightOf(mach.root), 0.3 * out); blendReach(mach, -1, B, sal, { toFace: true, pole: [-1, 0.3, 0] }); const a = sideOf(mach, -1); a.finger.visible = sal > 0.5; }
      if (t > SA + 0.04 && t < SA + 0.69) sparkle(c, headW(mach).add(V(-0.5, 0.35, 0.3)), SA + 0.09, { n: 6, r: 0.35, s: 0.14, top: true });
      crew91(t, headW(mach), { clap: 52.45 });
      guy(c4, t, 'street', -3.4, -0.4, { yaw: yawTo(-3.4, -0.4, -5.0, 1.0), pose: 'idle', expr: 'happy', at: headW(mach), mouth: 0, react: [[SA + 0.09, 'cheer', { dur: 0.8 }]] });
      rainAt(t, headW(mach).add(V(0.5, -0.2, 1.2)), { n: 22, sx: 3.5, sz: 2.5 }); },
  };

  // end3 (54.42 - 56.13): low hero angle: you lift the boy who plays your new partner onto your shoulder; the wind machine blows
  // the coat; on «¡de bueno!» (55.29) the free fist goes up
  const E3 = [-0.6, 0.9];
  shots.end3 = { set: 'street', dof: 'auto', hand: 0.004, cap: 0.86, focus: () => headW(mach),
    cam: cam((c) => { const u = smooth(c.u); return { pos: W3('street', lerp(0.4, 0.3, u), lerp(1.3, 1.26, u), lerp(4.35, 4.05, u)), look: W3('street', -0.92, lerp(2.05, 2.1, u), 1.0), fov: lerp(50, 47, u), roll: lerp(0.03, 0.01, u) }; }),
    act: (c) => { const t = c.t, KU = c.mark('kidup', 54.82), HB = c.mark('hero2', ws('de', cueT('end3'))), lift = sstep(KU - 0.6, KU, t), hero = pulse(t, HB - 0.08, c.t - c.s + c.dur, 0.18);
      S.fan.position.set(2.6, 0, 1.3); S.fan.rotation.y = -PI / 2 - 0.1;
      guy(mach, t, 'street', E3[0], E3[1], { yaw: 0.35, pose: 'idle', expr: t > HB - 0.03 ? 'happy' : 'smirk', mouth: 0, blink: 0, at: t > HB - 0.03 ? 'cam' : W3('street', E3[0] - 0.3, lerp(1.0, 2.5, lift), E3[1] + 0.3), lean: -0.04 * hero, headPitch: -0.08 * hero });
      hairWind(HM, t, 1); mach.root.updateMatrixWorld(true);
      const sh = sideOf(mach, -1).sh.getWorldPosition(V()), r = rightOf(mach.root), top = sh.clone().addScaledVector(r, 0.42).add(V(0, 0.05, 0));
      const kx = lerp(E3[0] - 0.6, top.x - O.street.x, lift), kz = lerp(E3[1] + 0.4, top.z - O.street.z, lift);
      guy(kid, t, 'street', kx, kz, { y: lift * seatY(kid, top.y), sit: lift, yaw: 0.35, pose: 'idle', expr: 'happy', mouth: t > HB - 0.03 ? 0.5 : 0, at: 'cam', react: [[HB, 'cheer', { dur: 0.9 }]] });
      reach(mach, -1, headW(kid).add(V(0, -0.45, 0.12)), {});
      if (hero > 0) blendReach(mach, 1, headW(mach).add(V(0, 0.6, 0)).addScaledVector(r, -0.3), hero, { pole: [1, 0, 0] });
      for (let i = 0; i < 6; i++) { const ph = (t * 1.8 + i / 6) % 1, side = i % 2 ? 1 : -1; spr('wind', headW(mach).add(V(side * 1.0 + 0.4 - 0.8 * ph, -0.9 + 0.4 * Math.floor(i / 2), 0.3)), 0.32, { op: 0.55 * Math.sin(PI * ph), top: true, rot: PI }); }
      if (t > HB) sparkle(c, headW(mach).add(V(0.2, 0.5, 0.3)), HB + 0.07, { n: 10, r: 0.8, s: 0.2, top: true });
      rainAt(t, headW(mach).add(V(-0.5, -0.4, 1.6)), { n: 16, sx: 3, sz: 2 }); },
  };

  // end4 (56.13 - 59.52): «Eso sí... de máquina.»: at your mark (the hook's), you look down at the boy, then the head turns to
  // the lens in two snaps, the turquoise eye lights up («bip») on «máquina» (57.21), a wink; the push ends on the hook's frame
  shots.end4 = { set: 'street', dof: 'auto', hand: 0.003, cap: 0.72, focus: () => W3('street', 0, 1.86, 0),
    cam: cam((c) => { const u = sstep(0, 1.13, c.s) * 0.92 + 0.08 * clamp01(c.u); return mv2('street', { pos: [-0.35, 1.45, 5.6], look: [-0.35, 1.35, 0], fov: 46, roll: 0.0 }, HOOK0, u); }),
    act: (c) => { const t = c.t, S1 = c.mark('turn1', c.t - c.s + 0.03), S2 = c.mark('turn1', ws('sí', S1) - 0.02), E1 = c.mark('eye1', we('sí', S1) + 0.16), W1 = c.mark('wink', we('máquina', S1) + 0.32);
      const s1 = snap(t, S1), s2 = snap(t, S2), e = eyeAt(t, E1), wk = pulse(t, W1 - 0.03, W1 + 0.27, 0.04); c.keep(mach);
      S.x91.visible = false;
      machAt(t, 0, 0, { yaw: 0, headYaw: lerp(lerp(-0.95, -0.42, s1), 0, s2), headPitch: lerp(0.18, -0.04, s2), expr: t > E1 + 0.05 ? 'smirk' : 'neutral', browLift: t > E1 + 0.05 ? 0 : -6, look: t < S2 ? [-0.5, 0.3] : [0, 0], blink: 0, lean: -0.04 });
      guy(kid, t, 'street', -1.0, 0.55, { yaw: yawTo(-1.0, 0.55, 0, 0), pose: 'idle', expr: 'happy', mouth: 0, at: headW(mach) });   // the boy from end3, now on the ground
      fx(mach, { wink: wk > 0.5 ? 1 : 0 }); if (t > W1) sparkle(c, headW(mach).add(V(0.4, 0.2, 0.45)), W1, { n: 8, r: 0.4, s: 0.18, top: true });
      eyeOn(t < E1 ? 0.35 * sstep(E1 - 0.25, E1, t) : e); if (t > E1 && t < E1 + 0.6) spr('bip', headW(mach).add(V(-0.4, 0.5, 0.25)), 0.28 * popK(t, E1, 0.18), { top: true, rot: 0.1 });
      for (const s of [S1, S2]) if (t > s && t < s + 0.1) c.shake = 0.004;
      rainAt(t, W3('street', 0.2, 1.6, 1.0), { n: 46, sx: 4, sz: 3 }); streetLife(t, { scr: false }); },
  };

  // ================================================================ sets (lighting)
  const sets = {
    rest: { group: G.rest, env: RIG.interior({ az: 175, el: 38, practical: '#ffd8a0', fog: ['#e8dcc8', 14, 60], bg: '#9ad0f0', exposure: 1.04, hemi: ['#fff4e4', '#6a4a34', 0.8], sun: ['#fff2dc', 2.2, RIG.dir(170, 38)], fill: ['#ffe8d0', 0.5, 'cam', -1], rim: ['#fff0d8', 0.8, 'cam', 1], warm: 0.4, sat: 1.12, bloom: 0.22, bloomThreshold: 1.3, shadowSize: 8, vig: 0.3 }) },
    street: { group: G.street, env: RIG.night({ practical: '#ffb060', moon: true, az: 200, el: 40, fog: ['#141a30', 16, 70], bg: '#121830', exposure: 1.5, hemi: ['#6a7aa8', '#1a1a2a', 0.95], fill: ['#ffc890', 0.55, 'cam', -1], rim: ['#a8d8ff', 1.6, 'cam', 1], bloom: 0.85, bloomThreshold: 0.85, sat: 1.12, shadowSize: 14, vig: 0.4 }) },
    stage: { group: G.stage, env: RIG.interior({ az: -40, el: 40, practical: '#ffe8c8', fog: ['#1a1816', 12, 40], bg: '#141210', exposure: 1.22, hemi: ['#fff4e8', '#2a2420', 0.8], sun: ['#fff4e4', 2.2, RIG.dir(-35, 40)], fill: ['#ffe8d0', 0.55, 'cam', -1], rim: ['#ffe0b8', 1.2, 'cam', 1], warm: 0.5, sat: 1.05, shadowSize: 8, vig: 0.42 }) },
    living: { group: G.living, env: RIG.interior({ night: true, az: 20, el: 35, practical: '#ffd090', fog: ['#1a1420', 10, 40], bg: '#1a1420', exposure: 1.32, hemi: ['#ffe8d0', '#2a1e1a', 0.85], sun: ['#ffd8a8', 1.4, RIG.dir(60, 35)], fill: ['#ffd8a8', 0.6, 'cam', -1], rim: ['#a8c8ff', 1.2, 'cam', 1], warm: 0.2, sat: 1.1, shadowSize: 8 }) },
    video: { group: G.video, env: RIG.interior({ az: 10, el: 60, practical: '#f0f8ff', fog: ['#d8d8e8', 12, 50], bg: '#d8d8e8', exposure: 1.12, hemi: ['#f4f8ff', '#4a4a5a', 0.95], sun: ['#f8fbff', 1.6, RIG.dir(10, 70)], fill: ['#fff0f8', 0.5, 'cam', -1], rim: ['#ffd0f0', 0.9, 'cam', 1], warm: 0.0, sat: 1.15, shadowSize: 8 }) },
  };

  // «who is who» / «what is false»: small labels that slide in (DOM, in the cards layer)
  const TAGS = [{ html: 'EL <em>BUENO</em>', t0: 3.09, t1: 3.69, style: 'left:60px; top:300px', cls: 'g' }];
  const tagsAt = (t) => { if (typeof document === 'undefined') return; const L = document.getElementById('scards'); if (!L) return;
    for (const g of TAGS) { if (!g.el) { g.pos = document.createElement('div'); g.pos.className = 'sc-pos'; g.pos.style.cssText = g.style; g.el = document.createElement('div'); g.el.className = 'sc tag ' + (g.cls || ''); g.el.innerHTML = g.html; g.pos.appendChild(g.el); L.appendChild(g.pos); }
      const s0 = t - g.t0, out = t - g.t1; if (s0 < 0 || out > 0.2) { g.pos.style.display = 'none'; continue; }
      g.pos.style.display = ''; const k = Math.min(1, s0 / 0.3), b = 1 + 2.9 * Math.pow(k - 1, 3) + 1.9 * Math.pow(k - 1, 2); let op = Math.min(1, s0 / 0.07), tf = `translateX(${((1 - b) * -900).toFixed(1)}px)`;
      if (out > 0) { const u = out / 0.2; op *= 1 - u; tf += ` translateY(${(-40 * u * u).toFixed(1)}px)`; } g.el.style.transform = tf; g.el.style.opacity = op.toFixed(3); } };
  // the «will» card: compact over the argument (fight3), the red marker crosses «WILL» out (40.15 - 41.8)
  const willAt = (t) => { if (typeof document === 'undefined') return; const x = document.getElementById('vl-x'), pen = document.getElementById('vl-pen'); if (!x) return;
    const w = x.closest('.w'), k = sstep(MARKER, MARKER + 0.3, t); if (w) { w.style.transformOrigin = '0 0'; w.style.transform = t >= cueT('fight3') ? 'scale(0.74)' : ''; }
    x.style.width = `${(116 * k).toFixed(1)}%`; pen.style.display = k > 0 && k < 1 ? 'block' : 'none'; pen.style.left = `${(-8 + 116 * k).toFixed(1)}%`; };

  // ================================================================ frame(t): everything a shot changes is reset here; after(): faces
  const frame = (t) => {
    NOW = t; nSpr = 0; for (const s of sprites) s.visible = false; tagsAt(t); willAt(t);
    for (const p of props) { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.quaternion.identity(); p.scale.setScalar(p.userData.s0 || 1); }
    thumbReset();
    for (const ch of ALL) { ch.root.scale.setScalar(ch.root.userData.s0); ch.root.rotation.set(0, 0, 0); ch.root.position.set(0, -100, 0); for (const a of ch.arms) { a.finger.visible = false; a.finger.scale.setScalar(1); } ch.head.visible = true; fx(ch, {}); }
    hairWind(HH, t, 0); hairWind(HY, t, 0); hairWind(HM, t, 0); eyeOn(0); capOn(false); SND.cup.position.set(0.47, 0, 0); SND.cup.rotation.set(0, 0, 0);
    R.lamp.visible = true; for (const f of S.film) { f.visible = true; f.userData.glow.visible = true; } R.refl.material.opacity = 0; S.poster.visible = false; S.poster.position.y = -9; S.x91.visible = t > cueT('end') - 0.1; S.vanDoor.position.x = 0.7;
    S.pages.forEach((p, i) => p.rotation.set(0, 0, 0)); S.door91.rotation.y = 0; S.fan.position.set(2.2, 0, 1.2); S.fan.rotation.set(0, 0, 0); T.clap.rotation.z = 0; LV.glow.intensity = 2.4; S.fanB.rotation.z = t * 14; T.fanB.rotation.y = t * 5; T.hand.rotation.z = -t * 0.2; S.arm.rotation.z = 0.25; S.crane.rotation.y = 0.4;
  };
  const after = (t, c) => {
    for (const ch of ALL) if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; }
    // motor 3 only (c.sway: engine/motor3.js addHelpers): the sets' own small life, after the shot's act: the TV light
    // breathes with the picture, the boom mic drifts in the operator's hands. The tagged lamps (userData.sway), the neon
    // and the candle live on their own (motor3.js liveSet); the coffee already steams (steam()).
    if (c && c.sway) { c.flicker(LV.glow, 0.22, 3.2); if (T.boom.visible) c.sway(T.boom, 0.018, 0.33, 'z'); }
  };

  const dbg = { you, mach, hero, dir, W3, shots, R, S, T, LV, VD };
  return { dbg, sets, shots, cards: CARDS, css: CSS, cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' }, frame, after };
}
