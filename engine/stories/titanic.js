// "La sopa de Titanic" (1996-1999). Sets, cast, shots and cards for videos/titanic.txt. In August 1996, during the night
// shoot of the modern-day scenes of Titanic in Dartmouth (Halifax, Nova Scotia), next to a Russian research ship, someone
// put PCP in the seafood chowder served at the midnight meal. About 80 crew went to hospital: the director of photography
// led a conga, people did wheelies in wheelchairs, Bill Paxton called it a madhouse and left; the director said someone
// stabbed him in the face with a pen. Halifax police investigated, but the shoot had moved to Mexico with most of the
// witnesses; the case was closed in 1999 without charges. Titanic opened in December 1997, was the first film to pass
// 1,000 million dollars and won 11 Oscars, best director among them. Told in the second person (you are the director).
// Nothing from the film is shown: no music, no costume, no poster, no likeness, no logo. Generic toon people and places:
// the night catering by the quay, a generic research ship, an emergency room and its corridor in 1996, a lab, a police
// office, a cinema in December 1997 and a gala stage. Built on the new engine (people.js life, shot.js, rig.js, cine).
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
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const box = F.box;
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, 24), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, { cast: false }); m.position.set(x, y, z); return m; };
const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, typeof col === 'string' ? toonMat(col) : col); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m; };
const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006) => { const m = mesh(new THREE.SphereGeometry(r, 16, 12), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const FONT = '"DejaVu Sans", sans-serif', SERIF = '"DejaVu Serif", serif', MONO = '"DejaVu Sans Mono", monospace';

const SK = '#f2efe8', HAND = '#f0e2cf', TAN = '#e8c8a8', TAN2 = '#c89a74';
const shirt = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#2a2420', outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', hair: o.hair, mop: o.mop,
  mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: o.flare, blush: o.blush || '#e8a0a0',
  hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket, belt: o.belt });
const hoodie = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: null, glasses: o.glasses, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090', mustache: o.mustache, shortBeard: o.shortBeard });

const PI = Math.PI;
// you, 1996: a navy work jacket, a dark cap, light-brown hair (a generic toon, no likeness); at the gala, a dinner suit
const PAL = {
  you: shirt('#2c3e5c', '#22314a', { mop: '#7a5a3a', style: 'cap', hat: '#1c2433', trim: '#111820', boot: '#2a2420', button: '#c8ccd4', pocket: true }),
  youGala: shirt('#1c1c22', '#141418', { outfit: 'suit', tie: '#111111', mop: '#7a5a3a', boot: '#111111' }),
  cook: shirt('#f6f4ee', '#dedad0', { mop: '#3a2a1e', mustache: '#3a2a1e', button: '#c8ccd4', boot: '#2a2a2a' }),
  shadow: hoodie('#1a1a22', '#121218', { skin: '#262a36', glove: '#3a3a4a', boot: '#0e0e12', style: 'beanie', hat: '#121216', trim: '#121216', mop: '#121216' }),
  dop: shirt('#6a7a4a', '#55623a', { outfit: 'uniform', mop: '#5a4632', mustache: '#5a4632', style: 'cap', hat: '#b8322a', trim: '#7a1e1a', belt: '#3a2a1e', button: '#3a3a2a' }),
  actor: shirt('#4e3424', '#3c281c', { mop: '#241a14', boot: '#141414', button: '#1a1a1a' }),
  nurse: shirt('#8cc4d8', '#6ea6bc', { bob: '#c8903a', style: 'nurse', boot: '#f0f0f0' }),
  tech: shirt('#f6f6f2', '#dcdcd4', { bob: '#3a2a1e', glasses: '#2a2a2a', button: '#c8ccd4' }),
  det: shirt('#857654', '#6c5f42', { outfit: 'suit', tie: '#7a2a2a', mop: '#4a3a2a', mustache: '#4a3a2a', boot: '#2a1e16' }),
  host: shirt('#d4a83a', '#b48a2a', { bob: '#3a2a1e', skirt: '#d4a83a', skirtLen: 0.56 }),
};
// the crew on a cool August night in 1996: hoodies, flannel, caps and beanies
const CREW = [
  hoodie('#3a6a8a', '#2e5670', { mop: '#3a2a1e', style: 'cap', hat: '#c8322a', trim: '#8a1e1a' }),
  shirt('#8a3a3a', '#702e2e', { mop: '#c8903a', shortBeard: '#c8903a' }),
  hoodie('#d8d0c0', '#bcb4a4', { bob: '#2a1e14', skirt: '#3a4a6a' }),
  hoodie('#4a5a3a', '#3c4a2e', { mop: '#1a1410', style: 'beanie', hat: '#2a2a30', trim: '#2a2a30' }),
  shirt('#c8883a', '#a86e2a', { mop: '#5a3a22', glasses: '#2a2a2a' }),
  hoodie('#6a4a8a', '#563a72', { bob: '#c8903a' }),
  shirt('#3a3a44', '#2c2c34', { mop: '#8a8a8a', beard: '#9a9a9a', style: 'flatcap', hat: '#5a4a3a', trim: '#3a2e24' }),
  hoodie('#c8c03a', '#a8a02a', { mop: '#2a2420', style: 'cap', hat: '#1e3a6a', trim: '#142a50' }),
  shirt('#5a8aa8', '#46708a', { bob: '#6a3a1a', glasses: '#2a2a2a' }),
  hoodie('#a83a5a', '#8a2e4a', { mop: '#1a1410', mustache: '#1a1410' }),
  shirt('#7a6a4a', '#62553a', { mop: '#c8a060', style: 'beanie', hat: '#c8322a', trim: '#c8322a' }),
  hoodie('#2a5a4a', '#20483a', { bob: '#e8c070' }),
  shirt('#b8b0a0', '#9a9282', { mop: '#3a2a1e', shortBeard: '#3a2a1e', style: 'cap', hat: '#2a2a2a', trim: '#111111' }),
  hoodie('#c85a3a', '#a8482e', { mop: '#6a4a2a', style: 'cap', hat: '#f4f0e4', trim: '#c8322a' }),
];
// the public at a cinema in December 1997: winter coats, beanies
const PUB = [
  shirt('#7a2a2a', '#5a1e1e', { outfit: 'parka', bob: '#3a2a1a', trim: '#f4f0e4', style: 'beanie', hat: '#f4f0e4', trim2: '#f4f0e4' }),
  shirt('#2a4a6a', '#1e3a56', { outfit: 'parka', mop: '#c8903a', trim: '#e8b83a' }),
  shirt('#4a5a3a', '#3a4a2e', { outfit: 'parka', mop: '#2a1e14', mustache: '#2a1e14', style: 'beanie', hat: '#c8322a', trim: '#c8322a' }),
  shirt('#c8a06a', '#a8804a', { outfit: 'parka', bob: '#e8c070', trim: '#8a3a2a' }),
  shirt('#5a3a6a', '#46305a', { outfit: 'parka', bob: '#2a1e14', style: 'beanie', hat: '#e8b83a', trim: '#e8b83a' }),
  shirt('#3a3a44', '#2c2c34', { outfit: 'parka', mop: '#8a5a2a', glasses: '#2a2a2a', trim: '#3a8ac8' }),
  shirt('#a83a3a', '#8a2e2e', { outfit: 'parka', bob: '#6a3a1a', trim: '#f4f0e4' }),
  shirt('#2a6a5a', '#20544a', { outfit: 'parka', mop: '#3a2a1e', style: 'beanie', hat: '#1e2a4a', trim: '#1e2a4a' }),
];
// the gala audience: dinner suits and long dresses
const GALA = [
  shirt('#1c1c22', '#141418', { outfit: 'suit', tie: '#111111', mop: '#3a2a1e' }),
  shirt('#8a1e2a', '#6a1620', { bob: '#e8c070', skirt: '#8a1e2a', skirtLen: 0.56 }),
  shirt('#1e2a4a', '#16203a', { outfit: 'suit', tie: '#111111', mop: '#8a8a8a', glasses: '#2a2a2a' }),
  shirt('#2a6a5a', '#20544a', { bob: '#2a1e14', skirt: '#2a6a5a', skirtLen: 0.56 }),
  shirt('#1c1c22', '#141418', { outfit: 'suit', tie: '#111111', mop: '#c8903a', shortBeard: '#c8903a' }),
  shirt('#5a2a6a', '#46205a', { bob: '#c8903a', skirt: '#5a2a6a', skirtLen: 0.56 }),
  shirt('#2a2a30', '#1e1e24', { outfit: 'suit', tie: '#111111', mop: '#2a1e14', mustache: '#2a1e14' }),
  shirt('#c8c0b0', '#a8a090', { bob: '#3a2a1e', skirt: '#c8c0b0', skirtLen: 0.56 }),
];


// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.red { background: #ff5a4a; color: #fff; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 92px; -webkit-text-stroke-width: 17px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 112px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 14px; font-size: 74px; color: #ffd43b; letter-spacing: -1px; -webkit-text-stroke-width: 15px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 200px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big b.gold { color: #ffd43b; font-size: 150px; letter-spacing: -4px; -webkit-text-stroke-width: 22px; }
.sc.big small { display: inline-block; font: 900 60px/1.05 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.big small.red { background: #ff5a4a; color: #fff; }
`;
const CARDS = {
  hook: { html: `<i class="red">TITANIC</i><b class="sm">LA SOPA<br>DROGADA</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slam', rot: -4, hold: true, dur: 2.85 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">JAMES CAMERON<b>«LA SOPA DE TITANIC»</b></div>`, cls: 'title', style: 'left:0; top:96px; width:1080px', anim: 'pop', delay: 0.05 },
  er: { html: `<i>1:00 AM</i><b class="sm">URGENCIAS</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slide' },
  lab: { html: `<i>SEMANAS DESPUÉS</i><b class="sm">EL ANÁLISIS</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slide' },
  closed: { html: `<b>1999</b>`, cls: 'big', style: 'left:0; top:100px; width:1080px', anim: 'slam', rot: -3 },
  cinema: { html: `<i class="red">DICIEMBRE</i><b class="sm">1997</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slam', rot: -3 },
};


// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function stroked(c, s, x, y, size, col, sw = 10, font = FONT) { c.font = `900 ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
const clapDraw = (l1, l2, l3) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 20); c.beginPath(); c.moveTo(10, H * 0.42); c.lineTo(W - 10, H * 0.42); c.moveTo(W / 2, H * 0.42); c.lineTo(W / 2, H - 10); c.stroke();
  letter(c, l1, W / 2, H * 0.24, H * 0.15, '#ffffff', MONO, 700); letter(c, l2, W * 0.27, H * 0.7, H * 0.13, '#ffffff', MONO, 700); letter(c, l3, W * 0.73, H * 0.7, H * 0.13, '#ffffff', MONO, 700); };
const chairDraw = (s) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); letter(c, s, W / 2, H / 2 + 3, H * 0.46, '#ffffff'); };
// ---------------------------------------------------------------- canvas art (this story)
const LEAF = [[0, -1], [0.12, -0.72], [0.3, -0.82], [0.24, -0.38], [0.5, -0.58], [0.56, -0.46], [0.86, -0.52], [0.76, -0.24], [0.9, -0.14], [0.52, 0.18], [0.58, 0.32], [0.08, 0.26], [0.06, 0.66],
  [-0.06, 0.66], [-0.08, 0.26], [-0.58, 0.32], [-0.52, 0.18], [-0.9, -0.14], [-0.76, -0.24], [-0.86, -0.52], [-0.56, -0.46], [-0.5, -0.58], [-0.24, -0.38], [-0.3, -0.82], [-0.12, -0.72]];
const flagCA = (c, W, H) => { c.fillStyle = '#d8262a'; c.fillRect(0, 0, W, H); c.fillStyle = '#fbfbf8'; c.fillRect(W * 0.25, 0, W * 0.5, H);
  c.fillStyle = '#d8262a'; c.beginPath(); LEAF.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](W / 2 + x * H * 0.36, H * 0.48 + y * H * 0.36)); c.closePath(); c.fill(); };
const flagRU = (c, W, H) => { ['#fbfbf8', '#1e4aa8', '#d8262a'].forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i * H / 3, W, H / 3 + 1); }); };
const shipNameDraw = (c, W, H) => { letter(c, 'НАУКА', W / 2, H / 2 + 4, H * 0.74, '#1e3a6a', SERIF, 900); };
// Halifax across the harbour at night: dark blocks with lit windows, red beacons, a lit bridge (transparent canvas)
const skylineDraw = (c, W, H) => {
  const base = H * 0.86;
  c.strokeStyle = '#ffe0a0'; c.lineWidth = 2; c.beginPath(); for (let x = 60; x < 560; x += 4) { const u = (x - 60) / 500; c.lineTo(x, base - 46 - 30 * Math.sin(u * Math.PI)); } c.stroke();
  for (let x = 60; x < 560; x += 18) { const u = (x - 60) / 500; c.fillStyle = '#fff0c0'; c.fillRect(x - 1.5, base - 48 - 30 * Math.sin(u * Math.PI), 3, 3); }
  for (const x of [60, 560]) { c.fillStyle = '#141a2c'; c.fillRect(x - 6, base - 110, 12, 110); c.fillStyle = '#ff4030'; c.fillRect(x - 3, base - 116, 6, 6); }
  let x = 620;
  while (x < W - 40) { const bw = 40 + hash(x, 1) * 90, bh = 30 + hash(x, 2) * (x > 1100 && x < 1600 ? 150 : 70);
    c.fillStyle = hash(x, 3) > 0.5 ? '#141a2c' : '#10162a'; c.fillRect(x, base - bh, bw, bh);
    for (let yy = base - bh + 8; yy < base - 6; yy += 11) for (let xx = x + 5; xx < x + bw - 6; xx += 10) if (hash(xx * 3 + yy, 4) > 0.55) { c.fillStyle = hash(xx + yy, 5) > 0.3 ? '#ffd890' : '#cfe0ff'; c.fillRect(xx, yy, 5, 6); }
    if (bh > 120) { c.fillStyle = '#ff4030'; c.fillRect(x + bw / 2 - 3, base - bh - 6, 6, 6); }
    x += bw + 4 + hash(x, 6) * 20; }
  c.fillStyle = '#0c1222'; c.fillRect(0, base, W, H - base);
  for (let i = 0; i < 70; i++) { c.fillStyle = hash(i, 7) > 0.4 ? '#ffc870' : '#fff0d0'; c.fillRect(hash(i, 8) * W, base + 2 + hash(i, 9) * 6, 3, 3); }
};
// the harbour water: dark, with long soft streaks
const waterDraw = (c, W, H) => { c.fillStyle = '#0c1830'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(120,150,200,${0.05 + hash(i, 2) * 0.08})`; c.fillRect(hash(i, 3) * W, hash(i, 4) * H, 30 + hash(i, 5) * 90, 2 + hash(i, 6) * 2); } };
const truckDraw = (label, col, sub = '') => (c, W, H) => { c.fillStyle = '#eceae4'; c.fillRect(0, 0, W, H); c.fillStyle = col; c.fillRect(0, H * 0.62, W, H * 0.12);
  for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(i * W / 6, 0, 2, H); }
  letter(c, label, W / 2, H * 0.36, H * 0.24, col); if (sub) letter(c, sub, W / 2, H * 0.86, H * 0.1, '#4a4a52', FONT, 700); };
const signDraw = (s, bg, fg, sub) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12); letter(c, s, W / 2, sub ? H * 0.42 : H / 2 + 3, H * (sub ? 0.42 : 0.56), fg); if (sub) letter(c, sub, W / 2, H * 0.8, H * 0.2, fg, FONT, 700); };
// a polaroid of a crew member (a toon head)
const photoDraw = (seed, top, hair) => (c, W, H) => { c.fillStyle = '#f8f6ee'; c.fillRect(0, 0, W, H); c.fillStyle = '#9ab0c0'; c.fillRect(W * 0.08, W * 0.08, W * 0.84, W * 0.84);
  c.fillStyle = top; c.beginPath(); c.ellipse(W / 2, W * 0.95, W * 0.36, W * 0.24, 0, PI, 0); c.fill();
  c.fillStyle = '#f2efe8'; c.beginPath(); c.arc(W / 2, W * 0.46, W * 0.24, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = '#111'; c.stroke();
  c.fillStyle = hair; c.beginPath(); c.arc(W / 2, W * 0.42, W * 0.245, PI * 1.05, PI * 1.95); c.fill();
  c.fillStyle = '#111'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(W / 2 + s * W * 0.08, W * 0.48, 3, 6, 0, 0, 7); c.fill(); }
  c.beginPath(); c.arc(W / 2, W * 0.55, 8, 0.2, PI - 0.2); c.stroke();
  letter(c, `#${10 + seed}`, W / 2, H * 0.92, H * 0.07, '#3a3a5a', MONO, 700); };
// North America, Halifax and a red line down to Mexico (k 0..1)
const NAM = [[0.08, 0.12], [0.3, 0.05], [0.55, 0.04], [0.78, 0.09], [0.92, 0.2], [0.88, 0.3], [0.8, 0.36], [0.74, 0.44], [0.71, 0.52], [0.63, 0.56], [0.61, 0.66], [0.55, 0.63], [0.5, 0.71],
  [0.47, 0.83], [0.42, 0.9], [0.37, 0.86], [0.33, 0.74], [0.27, 0.66], [0.2, 0.55], [0.13, 0.42], [0.06, 0.28]];
const mapDraw = (k) => (c, W, H) => { c.fillStyle = '#9ac4d8'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#e8dcb0'; c.beginPath(); NAM.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * W, y * H)); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = '#6a5a3a'; c.stroke();
  c.setLineDash([10, 8]); c.lineWidth = 3; c.strokeStyle = '#8a7a5a'; c.beginPath(); c.moveTo(0.1 * W, 0.37 * H); c.lineTo(0.79 * W, 0.37 * H); c.stroke(); c.beginPath(); c.moveTo(0.3 * W, 0.63 * H); c.lineTo(0.6 * W, 0.64 * H); c.stroke(); c.setLineDash([]);
  letter(c, 'CANADÁ', 0.44 * W, 0.22 * H, H * 0.06, '#5a4a2a'); letter(c, 'EE. UU.', 0.44 * W, 0.5 * H, H * 0.05, '#5a4a2a'); letter(c, 'MÉXICO', 0.43 * W, 0.76 * H, H * 0.05, '#5a4a2a');
  const A = [0.86, 0.32], B = [0.3, 0.68], Cc = [0.72, 0.78];
  if (k > 0) { c.strokeStyle = '#d8262a'; c.lineWidth = 7; c.setLineDash([16, 10]); c.beginPath(); c.moveTo(A[0] * W, A[1] * H); const n = 40;
    for (let i = 1; i <= n * k; i++) { const u = i / n, x = (1 - u) * (1 - u) * A[0] + 2 * u * (1 - u) * Cc[0] + u * u * B[0], y = (1 - u) * (1 - u) * A[1] + 2 * u * (1 - u) * Cc[1] + u * u * B[1]; c.lineTo(x * W, y * H); } c.stroke(); c.setLineDash([]); }
  for (const [P, s, on] of [[A, 'HALIFAX', true], [B, 'ROSARITO', k > 0.98]]) { if (!on) continue; c.fillStyle = '#d8262a'; c.beginPath(); c.arc(P[0] * W, P[1] * H, 14, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = '#111'; c.stroke(); letter(c, s, P[0] * W, P[1] * H - 30, H * 0.045, '#111'); }
  c.strokeStyle = '#3a2a1a'; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10); };
// the lab report (stamp k 0..1)
const reportDraw = (k) => (c, W, H) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a4a7a'; c.fillRect(0, 0, W, H * 0.1);
  letter(c, 'LABORATORIO · TOXICOLOGÍA', W / 2, H * 0.05, H * 0.05, '#ffffff', FONT, 800);
  letter(c, 'INFORME DE ANÁLISIS', W / 2, H * 0.17, H * 0.055, '#1a1a1a', SERIF, 800);
  c.textAlign = 'left'; c.font = `700 ${Math.round(H * 0.036)}px ${MONO}`; c.fillStyle = '#2a2a2a';
  ['MUESTRA: SOPA DE MARISCO', 'ORIGEN:  CATERING, RODAJE', 'FECHA:   AGOSTO 1996', '', 'RESULTADO:'].forEach((s, i) => c.fillText(s, W * 0.08, H * (0.27 + i * 0.065)));
  c.fillStyle = '#c8c8c0'; for (let i = 0; i < 6; i++) c.fillRect(W * 0.08, H * (0.66 + i * 0.05), W * (0.5 + hash(i, 3) * 0.34), H * 0.012);
  if (k > 0) { c.save(); c.translate(W * 0.6, H * 0.56); c.rotate(-0.18); const s = 1 + 0.6 * (1 - Math.min(1, k * 3)); c.scale(s, s); c.globalAlpha = Math.min(1, k * 4);
    c.strokeStyle = '#d0222a'; c.lineWidth = 10; c.strokeRect(-W * 0.3, -H * 0.075, W * 0.6, H * 0.15); letter(c, 'PCP', 0, 6, H * 0.13, '#d0222a', FONT, 900); c.restore(); } };
// the case folder (stamp k 0..1)
const folderDraw = (k) => (c, W, H) => { c.fillStyle = '#d8b878'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8a868'; c.fillRect(0, 0, W, H * 0.08);
  c.fillStyle = '#f8f4e8'; c.fillRect(W * 0.12, H * 0.14, W * 0.5, H * 0.1); letter(c, 'EXPEDIENTE 96-0817', W * 0.37, H * 0.19, H * 0.045, '#1a1a1a', MONO, 700);
  letter(c, 'POLICÍA · HALIFAX', W / 2, H * 0.36, H * 0.06, '#5a4020', FONT, 800);
  if (k > 0) { c.save(); c.translate(W * 0.5, H * 0.62); c.rotate(-0.16); const s = 1 + 0.6 * (1 - Math.min(1, k * 3)); c.scale(s, s); c.globalAlpha = Math.min(1, k * 4);
    c.strokeStyle = '#d0222a'; c.lineWidth = 12; c.strokeRect(-W * 0.4, -H * 0.11, W * 0.8, H * 0.22); letter(c, 'CASO', 0, -H * 0.045, H * 0.085, '#d0222a'); letter(c, 'CERRADO', 0, H * 0.055, H * 0.085, '#d0222a'); c.restore(); } };
// the cinema marquee and the box-office board (value in millions)
const marqDraw = (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); letter(c, '¡ESTRENO!', W / 2, H * 0.2, 78, '#c8322a'); letter(c, 'TITANIC', W / 2, H * 0.53, 170, '#1a1a1a'); letter(c, 'DICIEMBRE · 1997', W / 2, H * 0.85, 62, '#1a1a1a'); };
const counterDraw = (v) => (c, W, H) => { c.fillStyle = '#121216'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8b83a'; c.lineWidth = 10; c.strokeRect(8, 8, W - 16, H - 16);
  letter(c, 'TAQUILLA MUNDIAL', W / 2, H * 0.22, H * 0.13, '#e8e4da', FONT, 900);
  const n = Math.round(v * 1e6), s = n.toLocaleString('es-ES').replace(/\s/g, '.');
  c.font = `900 ${Math.round(H * 0.3)}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = v >= 1000 ? '#ffd43b' : '#ffb030'; c.fillText(`$ ${n >= 1000 ? s : n}`, W / 2, H * 0.62); };
const posterDraw = (seed) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, ['#0a1a3a', '#3a1a2a', '#1a2a3a'][seed % 3]); g.addColorStop(1, ['#3a6ab8', '#c86a3a', '#6a9ab8'][seed % 3]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 14; i++) c.fillRect(hash(i, seed) * W, hash(i, seed + 1) * H * 0.5, 2, 2);
  c.fillStyle = 'rgba(0,0,0,0.45)'; c.beginPath(); c.arc(W / 2, H * 0.62, W * 0.3, 0, 7); c.fill(); letter(c, ['ESTRENO', 'PRÓXIMAMENTE', 'ESTRENO'][seed % 3], W / 2, H * 0.9, W * 0.12, '#ffffff'); };
const calDraw = (c, W, H) => { c.fillStyle = '#f8f4ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#c83a3a'; c.fillRect(0, 0, W, H * 0.24); letter(c, 'SEPT. 96', W / 2, H * 0.12, H * 0.13, '#ffffff');
  c.strokeStyle = '#8a8a8a'; c.lineWidth = 2; for (let r = 0; r < 5; r++) for (let q = 0; q < 7; q++) c.strokeRect(W * 0.06 + q * W * 0.127, H * 0.3 + r * H * 0.13, W * 0.127, H * 0.13); };
const screenDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1a3a'); g.addColorStop(1, '#1a3a6a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#e8ecf0'; c.fillRect(W * 0.1, H * 0.55, W * 0.7, H * 0.16); c.fillRect(W * 0.3, H * 0.42, W * 0.3, H * 0.14); c.fillStyle = '#c8a03a'; c.beginPath(); c.arc(W * 0.7, H * 0.5, H * 0.06, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.06)'; for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 2); letter(c, 'REC ●', W * 0.84, H * 0.1, H * 0.08, '#ff4a3a', MONO, 700); };
const crtDraw = (c, W, H) => { c.fillStyle = '#103a2a'; c.fillRect(0, 0, W, H); c.font = `700 ${Math.round(H * 0.09)}px ${MONO}`; c.fillStyle = '#5aff9a'; c.textAlign = 'left';
  ['TRIAJE   01:00', 'PACIENTES: 0', '', '> _'].forEach((s, i) => c.fillText(s, W * 0.08, H * (0.2 + i * 0.16))); };


// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'q') txt('?', '#fff');
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'note') txt('♪', '#fff', 104);
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'bulb') { c.fillStyle = '#ffe04a'; c.beginPath(); c.arc(64, 52, 36, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#b8b8c0'; c.fillRect(46, 84, 36, 24); c.strokeRect(46, 84, 36, 24); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(56, 46, 14, 3.4, 4.6); c.stroke(); }
    else if (kind === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'spark') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 12 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'smoke') { c.fillStyle = 'rgba(236,236,242,0.8)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 16, 0, 7); c.fill(); } }
    else if (kind === 'impact') { c.fillStyle = '#fff4a8'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 26 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'flash') { c.fillStyle = '#ffb030'; c.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = i % 2 ? 24 : 62; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.fillStyle = '#fff8d0'; c.beginPath(); c.arc(64, 64, 22, 0, 7); c.fill(); }
    else if (kind === 'swirl') { c.strokeStyle = '#3a8a2a'; c.lineWidth = 12; c.beginPath(); for (let a = 0; a < 15; a += 0.2) { const r = 4 + a * 3.6; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.stroke(); c.strokeStyle = '#9ae86a'; c.lineWidth = 5; c.stroke(); }
    else if (kind === 'pum') { c.fillStyle = '#fff4a8'; c.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = i % 2 ? 40 : 62; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff4a3a'; c.font = '900 40px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeText('PUM', 64, 66); c.fillText('PUM', 64, 66); }
    else if (kind === 'zas') { c.fillStyle = '#ffffff'; c.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = i % 2 ? 34 : 62; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e8a020'; c.font = '900 38px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeText('¡ZAS!', 64, 66); c.fillText('¡ZAS!', 64, 66); }
    else if (kind === 'pop') { c.fillStyle = '#fffaf0'; for (const [x, y, r] of [[52, 58, 22], [76, 54, 20], [64, 78, 22], [60, 44, 16]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = 4; c.stroke(); } c.fillStyle = '#f0c040'; c.beginPath(); c.arc(64, 64, 8, 0, 7); c.fill(); }
    else if (kind === 'leaf') { c.fillStyle = '#4a8a3a'; c.beginPath(); c.moveTo(64, 10); c.quadraticCurveTo(116, 64, 64, 118); c.quadraticCurveTo(12, 64, 64, 10); c.fill(); c.lineWidth = 5; c.stroke(); c.strokeStyle = '#2a5a22'; c.beginPath(); c.moveTo(64, 14); c.lineTo(64, 114); c.stroke(); }
    else if (kind === 'fly') { c.fillStyle = 'rgba(220,235,255,0.8)'; c.lineWidth = 4; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(64 + s * 22, 46, 20, 12, s * 0.5, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#1a1a1a'; c.beginPath(); c.ellipse(64, 70, 16, 22, 0, 0, 7); c.fill(); }
    else if (kind === 'heat') { c.strokeStyle = 'rgba(255,200,120,0.85)'; c.lineWidth = 7; for (let k = 0; k < 3; k++) { c.beginPath(); for (let y = 110; y > 14; y -= 4) c.lineTo(34 + k * 30 + Math.sin(y * 0.12 + k) * 8, y); c.stroke(); } }
    else if (kind === 'moth') { c.fillStyle = '#b8ac98'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(64 + s * 26, 56, 26, 18, s * 0.5, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(64 + s * 18, 80, 16, 12, -s * 0.4, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#6a5a4a'; c.beginPath(); c.ellipse(64, 66, 7, 24, 0, 0, 7); c.fill(); c.stroke(); }
    else if (kind === 'flame') { const g = c.createRadialGradient(64, 84, 4, 64, 70, 56); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.4, 'rgba(255,170,40,0.95)'); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(64, 6); c.quadraticCurveTo(110, 80, 64, 120); c.quadraticCurveTo(18, 80, 64, 6); c.fill(); }
    else if (kind === 'check') { c.fillStyle = '#3ac85a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(38, 66); c.lineTo(56, 84); c.lineTo(92, 44); c.stroke(); }
    else if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
  });
}

// ---------------------------------------------------------------- props
function filmCamera() {
  const g = new THREE.Group(), head = new THREE.Group(); head.position.y = 1.35; g.add(head); g.userData.head = head;
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, l = cylM(0.025, 0.02, 1.45, '#3a3a3e', Math.sin(a) * 0.3, 0.68, Math.cos(a) * 0.3, 0.004); l.rotation.set(Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22); g.add(l); }
  head.add(box(0.26, 0.3, 0.5, '#2a2a30', 0, 0.12, 0, 0.008));
  const lens = cylM(0.08, 0.07, 0.22, '#1a1a1e', 0, 0.12, 0.34, 0.006); lens.rotation.x = Math.PI / 2; head.add(lens);
  head.add(box(0.26, 0.22, 0.04, '#1a1a1e', 0, 0.14, 0.47, 0.004));
  for (const z of [-0.12, 0.14]) { const r = cylM(0.17, 0.17, 0.06, '#3a3a40', 0, 0.42 + (z > 0 ? 0 : 0.02), z, 0.006); r.rotation.z = Math.PI / 2; head.add(r); }
  return g;
}
function directorChair(t) {
  const g = new THREE.Group(), wd = '#8a5a34';
  for (const s of [-1, 1]) { for (const r of [-1, 1]) { const l = box(0.04, 0.62, 0.04, wd, s * 0.25, 0.3, 0, 0.004); l.rotation.x = r * 0.55; g.add(l); } g.add(box(0.04, 0.5, 0.04, wd, s * 0.25, 0.8, -0.2, 0.004)); g.add(box(0.06, 0.04, 0.42, wd, s * 0.25, 0.68, -0.02, 0.004)); }
  g.add(box(0.5, 0.03, 0.38, '#1a1a1a', 0, 0.52, 0, 0.004));
  g.add(box(0.52, 0.18, 0.03, toonMat('#ffffff', { map: t }), 0, 0.92, -0.2, 0.004));
  return g;
}
function clapper(t) { const g = new THREE.Group(); g.add(box(0.32, 0.24, 0.015, toonMat('#ffffff', { map: t }), 0, 0.12, 0, 0.004)); const stick = new THREE.Group(); stick.position.set(-0.16, 0.25, 0); g.add(stick); stick.add(box(0.32, 0.045, 0.016, '#f4f0e8', 0.16, 0.022, 0, 0.004)); for (let i = 0; i < 4; i++) stick.add(box(0.035, 0.046, 0.017, '#1a1a1a', 0.04 + i * 0.08, 0.022, 0, 0)); g.userData.stick = stick; return g; }
function makeCar({ paint = '#7a1e26' } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const P = toonMat(paint), glass = toonMat('#2a3a4a', { transparent: true, opacity: 0.45, depthWrite: false });
  const L = 4.8, Wd = 1.76, zf = 0.75, zb = -1.25, yb = 0.94, yt = 1.7;
  body.add(box(Wd, 0.6, L, P, 0, 0.64, 0, 0.016)); body.add(box(Wd, 0.1, 1.0, P, 0, 0.95, -1.9, 0.01));
  body.add(box(Wd - 0.14, 0.07, zf - zb - 0.1, toonMat('#efe8d8'), 0, yt, (zf + zb) / 2 - 0.05, 0.012));
  for (const s of [-1, 1]) { for (const z of [zb + 0.04, -0.55, zf - 0.32]) body.add(box(0.07, yt - yb, 0.09, P, s * (Wd / 2 - 0.08), (yb + yt) / 2, z, 0.006));
    const side = mesh(new THREE.PlaneGeometry(zf - zb - 0.4, yt - yb - 0.06), glass, { cast: false }); side.rotation.y = s * Math.PI / 2; side.position.set(s * (Wd / 2 - 0.075), (yb + yt) / 2, (zf + zb) / 2 - 0.15); body.add(side);
    body.add(box(0.05, 0.05, L - 0.3, '#d8d8d4', s * (Wd / 2 + 0.01), 0.72, 0, 0.003)); }
  const ws = mesh(new THREE.PlaneGeometry(Wd - 0.2, (yt - yb) / Math.cos(0.55)), glass, { cast: false }); ws.position.set(0, (yb + yt) / 2, zf + 0.12); ws.rotation.x = -0.55; body.add(ws);
  for (const s of [-1, 1]) { const hl = mesh(new THREE.CircleGeometry(0.13, 16), glowMat('#fff4d0'), { cast: false }); hl.position.set(s * 0.62, 0.72, L / 2 + 0.012); body.add(hl); }
  for (const [x, z] of [[-1, 1.5], [1, 1.5], [-1, -1.5], [1, -1.5]]) { const tyre = cylM(0.33, 0.33, 0.22, '#1a1a1e', x * 0.8, 0.33, z, 0.008); tyre.rotation.z = Math.PI / 2; g.add(tyre); }
  return g;
}
// ---------------------------------------------------------------- props (this story)
const steel = () => toonMat('#b8bcc4');
// a big stockpot of chowder: creamy soup with mussels, clams and bits of carrot on top
function stockPot() {
  const g = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.44, 36, 1, true), toonMat('#b8bcc4', { side: THREE.DoubleSide })); body.position.y = 0.22; g.add(outline(body, 0.008));
  g.add(cylM(0.28, 0.28, 0.02, '#9a9ea6', 0, 0.01, 0, 0));
  const rim = mesh(new THREE.TorusGeometry(0.3, 0.014, 8, 40), steel()); rim.rotation.x = PI / 2; rim.position.y = 0.44; g.add(rim);
  for (const s of [-1, 1]) { const h = outline(mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 16, PI), toonMat('#2a2a2e')), 0.004); h.position.set(s * 0.32, 0.36, 0); h.rotation.set(0, s > 0 ? 0 : PI, s * PI / 2); g.add(h); }
  g.add(cylM(0.285, 0.285, 0.012, '#e8a866', 0, 0.38, 0, 0));
  for (let i = 0; i < 16; i++) { const a = hash(i, 3) * 7, r = 0.05 + hash(i, 4) * 0.2, k = i % 3;
    const b = mesh(new THREE.SphereGeometry(k === 0 ? 0.034 : 0.022, 10, 6), toonMat(['#2a2a3a', '#d8582a', '#f4f0e0'][k]), { cast: false });
    b.scale.set(1, 0.4, k === 0 ? 0.6 : 1); b.position.set(Math.cos(a) * r, 0.39, Math.sin(a) * r); b.rotation.y = a; g.add(b); }
  return g;
}
function burner() { const g = new THREE.Group(); g.add(box(0.5, 0.06, 0.5, '#2a2a30', 0, 0.06, 0, 0.004)); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(box(0.04, 0.06, 0.04, '#2a2a30', x * 0.22, 0.03, z * 0.22, 0)); g.add(cylM(0.12, 0.12, 0.012, '#4a90ff', 0, 0.096, 0, 0)); return g; }
function ladle() { const g = new THREE.Group(); const h = cylM(0.012, 0.012, 0.5, '#c8ccd4', 0, 0.2, 0, 0.003); g.add(h); const bw = mesh(new THREE.SphereGeometry(0.06, 16, 8, 0, PI * 2, PI / 2, PI / 2), toonMat('#c8ccd4', { side: THREE.DoubleSide })); bw.position.y = -0.06; g.add(outline(bw, 0.003));
  const s = cylM(0.055, 0.055, 0.01, '#e8a866', 0, -0.07, 0, 0); g.add(s); const m = ball(0.02, '#2a2a3a', 0.01, -0.06, 0, 0.002); m.scale.set(1, 0.45, 0.6); g.add(m); g.userData.soup = s; return g; }
function soupBowl() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.07, 20, 1, true), toonMat('#f4f2ea', { side: THREE.DoubleSide })); b.position.y = 0.035; g.add(outline(b, 0.003)); g.add(cylM(0.06, 0.06, 0.004, '#f4f2ea', 0, 0.002, 0, 0)); g.add(cylM(0.084, 0.084, 0.004, '#ecdcb0', 0, 0.056, 0, 0)); return g; }
function spoon() { const g = new THREE.Group(); g.add(cylM(0.006, 0.006, 0.15, '#d8dce4', 0, -0.03, 0, 0.002)); const b = ball(0.018, '#d8dce4', 0, -0.11, 0.004, 0.002); b.scale.set(1, 1.3, 0.4); g.add(b); return g; }
function foldTable(w, d = 0.8, h = 0.74, top = '#eeece6') { const g = new THREE.Group(); g.add(box(w, 0.04, d, top, 0, h, 0, 0.008)); g.add(box(w - 0.04, 0.06, 0.02, '#c8c4b8', 0, h - 0.05, d / 2 - 0.02, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(box(0.035, h, 0.035, '#5a5a62', x * (w / 2 - 0.12), h / 2, z * (d / 2 - 0.08), 0.003)); return g; }
function bench(w) { const g = new THREE.Group(); g.add(box(w, 0.05, 0.3, '#8a6a48', 0, 0.43, 0, 0.006)); for (const x of [-1, 1]) g.add(box(0.05, 0.42, 0.26, '#5a5a62', x * (w / 2 - 0.2), 0.21, 0, 0.003)); return g; }
// the catering canopy: four poles, a white roof and a red-and-white scalloped valance, a string of bulbs
function canopy(w, d, h, bulbs) { const g = new THREE.Group();
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(cylM(0.03, 0.03, h, '#c8ccd4', x * w / 2, h / 2, z * d / 2, 0.004));
  const roof = mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 1.02, 0.6, 4, 1, true), toonMat('#f4f2ec', { side: THREE.DoubleSide })); roof.rotation.y = PI / 4; roof.scale.set(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414); roof.position.y = h + 0.3; g.add(outline(roof, 0.01));
  const val = tex(512, 48, (c, W, H) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#c8322a' : '#f4f2ec'; c.fillRect(i * W / 16, 0, W / 16 + 1, H * 0.6); c.beginPath(); c.arc((i + 0.5) * W / 16, H * 0.6, W / 32, 0, PI); c.fill(); } });
  for (const [L, x, z, ry] of [[w, 0, d / 2, 0], [w, 0, -d / 2, PI], [d, w / 2, 0, PI / 2], [d, -w / 2, 0, -PI / 2]]) { const v = plane(L, 0.24, toonMat('#ffffff', { map: val, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), x, h - 0.1, z); v.rotation.y = ry; g.add(v); }
  for (let i = 0; i <= 10; i++) { const u = i / 10, b = mesh(new THREE.SphereGeometry(0.035, 8, 6), glowMat('#ffd890'), { cast: false }); b.position.set(-w / 2 + u * w, h - 0.18 - 0.08 * Math.sin(u * PI), d / 2 + 0.02); g.add(b); bulbs.push(b); }
  return g; }
// a white box truck from the 1990s, side label
function boxTruck(label, col, sub) { const g = new THREE.Group(); const bt = tex(512, 220, truckDraw(label, col, sub));
  g.add(box(2.4, 2.6, 6.4, '#eceae4', 0, 1.9, -0.8, 0.016)); const side = plane(6.2, 2.4, toonMat('#ffffff', { map: bt }), 1.205, 1.9, -0.8); side.rotation.y = PI / 2; g.add(side);
  const side2 = plane(6.2, 2.4, toonMat('#ffffff', { map: bt }), -1.205, 1.9, -0.8); side2.rotation.y = -PI / 2; g.add(side2);
  g.add(rbox(2.3, 1.7, 1.7, 0.18, col, 0, 1.35, 3.2, 0.014)); g.add(plane(1.9, 0.7, toonMat('#2a3a4a'), 0, 1.75, 4.06)); g.add(box(2.4, 0.35, 0.2, '#3a3a40', 0, 0.55, 4.1, 0.006));
  for (const s of [-1, 1]) { g.add(plane(0.7, 0.5, toonMat('#2a3a4a'), s * 1.155, 1.75, 3.3)); g.children.at(-1).rotation.y = s * PI / 2;
    for (const z of [3.1, -0.4, -2.6]) { const w = cylM(0.45, 0.45, 0.3, '#1a1a1e', s * 1.05, 0.45, z, 0.008); w.rotation.z = PI / 2; g.add(w); g.add(cylM(0.2, 0.2, 0.32, '#8a8a90', s * 1.06, 0.45, z, 0)); g.children.at(-1).rotation.z = PI / 2; } }
  for (const s of [-1, 1]) { const hl = mesh(new THREE.CircleGeometry(0.12, 14), glowMat('#fff4d0'), { cast: false }); hl.position.set(s * 0.8, 0.9, 4.06); g.add(hl); }
  return g; }
function trailer() { const g = new THREE.Group(); g.add(rbox(4.2, 2.2, 2.2, 0.2, '#ece8de', 0, 1.6, 0, 0.016)); g.add(box(4.22, 0.14, 2.22, '#3a6a9a', 0, 1.0, 0, 0));
  g.add(plane(0.8, 1.8, toonMat('#d8d4c8'), 1.2, 1.4, 1.105)); g.add(ball(0.03, '#8a8a90', 0.9, 1.4, 1.13, 0.002)); g.add(plane(1.0, 0.6, toonMat('#2a3a4a'), -0.7, 1.9, 1.105));
  g.add(box(0.8, 0.12, 0.5, '#8a8a90', 1.2, 0.3, 1.35, 0.004)); for (const x of [-1.2, 1.4]) { const w = cylM(0.36, 0.36, 0.24, '#1a1a1e', x, 0.36, 1.0, 0.006); w.rotation.x = PI / 2; g.add(w); const w2 = w.clone(); w2.position.z = -1.0; g.add(w2); }
  const lp = mesh(new THREE.SphereGeometry(0.06, 10, 8), glowMat('#ffe8b0'), { cast: false }); lp.position.set(1.2, 2.45, 1.16); g.add(lp); return g; }
// an HMI on a stand: a big lamp head with barn doors, the lens glowing
function hmi() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.1, l = cylM(0.02, 0.02, 1.3, '#3a3a40', Math.sin(a) * 0.32, 0.55, Math.cos(a) * 0.32, 0.003); l.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); g.add(l); }
  g.add(cylM(0.03, 0.03, 1.8, '#3a3a40', 0, 1.6, 0, 0.004)); const head = new THREE.Group(); head.position.y = 2.6; g.add(head); g.userData.head = head;
  const body = cylM(0.32, 0.3, 0.5, '#2a2a30', 0, 0, 0, 0.008); body.rotation.x = PI / 2; head.add(body);
  const lens = mesh(new THREE.CircleGeometry(0.28, 28), K.emissive('#eef4ff', 6), { cast: false }); lens.position.z = 0.26; head.add(lens);
  for (const [x, y, rz] of [[0, 0.36, 0], [0, -0.36, PI], [0.36, 0, -PI / 2], [-0.36, 0, PI / 2]]) { const d = box(0.56, 0.02, 0.3, '#2a2a30', x, y, 0.38, 0.004); d.rotation.z = rz; d.rotation.x = y > 0 ? -0.5 : y < 0 ? 0.5 : 0; head.add(d); }
  return g; }
// a monitor on a rolling cart (the video village), with a picture of the ship
function monitorCart() { const g = new THREE.Group(); g.add(box(0.7, 0.05, 0.5, '#3a3a40', 0, 0.8, 0, 0.004)); g.add(box(0.7, 0.05, 0.5, '#3a3a40', 0, 0.2, 0, 0.004));
  for (const x of [-1, 1]) for (const z of [-1, 1]) { g.add(box(0.03, 0.8, 0.03, '#5a5a62', x * 0.32, 0.45, z * 0.22, 0)); g.add(ball(0.04, '#1a1a1a', x * 0.32, 0.04, z * 0.22, 0.002)); }
  g.add(rbox(0.56, 0.44, 0.44, 0.04, '#2a2a30', 0, 1.06, -0.02, 0.008)); g.add(plane(0.46, 0.34, glowMat('#ffffff', { map: tex(256, 192, screenDraw) }), 0, 1.07, 0.205));
  g.add(box(0.3, 0.2, 0.25, '#2a2a30', 0, 0.33, 0, 0.004)); return g; }
function dollyRig() { const g = new THREE.Group(); g.add(box(0.9, 0.12, 0.6, '#3a3a40', 0, 0.22, 0, 0.006)); for (const x of [-1, 1]) for (const z of [-1, 1]) { const w = cylM(0.07, 0.07, 0.05, '#1a1a1a', x * 0.38, 0.1, z * 0.26, 0.003); w.rotation.z = PI / 2; g.add(w); }
  g.add(cylM(0.06, 0.07, 0.7, '#2a2a30', 0, 0.62, 0, 0.004)); g.add(cylM(0.015, 0.015, 0.9, '#c8c8cc', -0.4, 0.75, 0, 0.003)); g.children.at(-1).rotation.z = 0.4; return g; }
function track(len) { const g = new THREE.Group(); for (const z of [-0.26, 0.26]) { const r = cylM(0.025, 0.025, len, '#9a9aa2', 0, 0.06, z, 0.003); r.rotation.z = PI / 2; g.add(r); } for (let x = -len / 2 + 0.2; x < len / 2; x += 0.6) g.add(box(0.12, 0.04, 0.7, '#6a5a48', x, 0.02, 0, 0)); return g; }
// a flag on a pole: the cloth is a segmented plane that waves (wave(t) in the frame)
function flagPole(tx, h, w = 1.6) { const g = new THREE.Group(); g.add(cylM(0.04, 0.05, h, '#d8dce4', 0, h / 2, 0, 0.004)); g.add(ball(0.07, '#c8a03a', 0, h + 0.05, 0, 0.003));
  const geo = new THREE.PlaneGeometry(w, w / 2, 16, 4); geo.translate(w / 2, 0, 0); const f = mesh(geo, toonMat('#ffffff', { map: tx, side: THREE.DoubleSide }), { cast: false }); f.position.set(0.04, h - w / 4 - 0.05, 0); g.add(f);
  const base = geo.attributes.position.array.slice();
  g.userData.wave = (t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], u = x / w; p.setZ(i, u * 0.16 * Math.sin(t * 5 - x * 3.2 + y * 0.8) + u * u * 0.08 * Math.sin(t * 7.3 - x * 5)); p.setY(i, y - u * u * 0.06); } p.needsUpdate = true; geo.computeVertexNormals(); };
  return g; }
function lampPost(col = '#ffb050') { const g = new THREE.Group(); g.add(cylM(0.07, 0.09, 5.2, '#3a3a42', 0, 2.6, 0, 0.006)); g.add(box(0.9, 0.06, 0.06, '#3a3a42', 0.4, 5.1, 0, 0.004));
  g.add(rbox(0.5, 0.14, 0.26, 0.05, '#3a3a42', 0.85, 5.04, 0, 0.006)); const b = plane(0.42, 0.2, glowMat(col), 0.85, 4.96, 0); b.rotation.x = PI / 2; g.add(b); return g; }
// the research ship: a white hull with a blue band, superstructure and bridge with lit windows, a mast, an A-frame crane
// at the stern and two yellow submersibles on deck; built along +x (bow at +x), near side at z = -4
function researchShip(nameTex, flagTex) { const g = new THREE.Group(), L = 44;
  g.add(box(L, 5.6, 8, '#eef0f2', 0, 1.6, 0, 0.03)); g.add(box(L + 0.04, 1.4, 8.04, '#1e3a6a', 0, -0.6, 0, 0)); g.add(box(L + 0.06, 0.25, 8.06, '#c8322a', 0, 0.2, 0, 0));
  const bow = mesh(new THREE.CylinderGeometry(4, 4, 5.6, 3, 1), toonMat('#eef0f2')); bow.scale.set(1.6, 1, 1); bow.rotation.y = PI / 2; bow.position.set(L / 2 + 0.5, 1.6, 0); g.add(outline(bow, 0.03));
  g.add(box(L, 0.2, 8.2, '#8a8a90', 0, 4.45, 0, 0.01));
  for (let x = -L / 2 + 2; x < L / 2 - 1; x += 1.6) { g.add(box(0.05, 0.9, 0.05, '#d8dce4', x, 4.95, -4, 0)); } g.add(box(L - 2, 0.05, 0.05, '#d8dce4', 0, 5.4, -4, 0));
  g.add(box(14, 3.6, 7, '#f4f4f6', -2, 6.2, 0, 0.02)); g.add(box(10, 2.2, 7.4, '#f4f4f6', 0, 9.1, 0, 0.02)); g.add(box(10.4, 0.18, 7.8, '#d8dce4', 0, 10.3, 0, 0.01));
  for (let i = 0; i < 9; i++) { const w = plane(0.8, 0.6, glowMat(hash(i, 4) > 0.3 ? '#ffe2a8' : '#5a6a7a'), -4 + i * 1.0, 9.3, -3.72); w.rotation.y = PI; g.add(w); }
  for (let i = 0; i < 12; i++) { const w = plane(0.5, 0.4, glowMat(hash(i, 5) > 0.4 ? '#ffdca0' : '#4a5a6a'), -8 + i * 1.1, 6.6, -3.52); w.rotation.y = PI; g.add(w); }
  for (let i = 0; i < 18; i++) { const p = mesh(new THREE.CircleGeometry(0.16, 14), glowMat(hash(i, 6) > 0.5 ? '#ffd890' : '#3a4a5a'), { cast: false }); p.position.set(-L / 2 + 4 + i * 2.2, 2.8, -4.02); p.rotation.y = PI; g.add(p); }
  const fun = cylM(1.0, 1.1, 3.2, '#eef0f2', 3.5, 12.0, 0, 0.012); g.add(fun); g.add(cylM(1.02, 1.02, 0.5, '#1e3a6a', 3.5, 12.9, 0, 0)); g.add(cylM(1.02, 1.02, 0.3, '#c8322a', 3.5, 12.4, 0, 0));
  g.add(cylM(0.12, 0.16, 8, '#d8dce4', -1, 14.2, 0, 0.006)); g.add(box(2.4, 0.12, 0.12, '#d8dce4', -1, 16.4, 0, 0.004)); g.add(box(1.6, 0.25, 0.3, '#3a3a42', -1, 17.6, 0, 0.004));
  for (const [y, col] of [[18.2, '#ffffff'], [16.6, '#ff3a2a'], [15.0, '#3aff7a']]) { const b = mesh(new THREE.SphereGeometry(0.14, 10, 8), glowMat(col), { cast: false }); b.position.set(-1, y, 0); g.add(b); }
  for (const s of [-1, 1]) { const leg = box(0.5, 9, 0.5, '#e8b83a', -L / 2 + 3, 9, s * 2.6, 0.01); leg.rotation.z = -0.25; g.add(leg); } g.add(box(1.2, 0.6, 6, '#e8b83a', -L / 2 + 1.9, 13.2, 0, 0.01));
  for (const [x, sd] of [[-14, 0], [-9, 1]]) { const sb = new THREE.Group(); sb.position.set(x, 4.55, 0.6); g.add(sb); sb.add(box(3.4, 0.3, 2.4, '#5a5a62', 0, 0.15, 0, 0.008));
    const hull = mesh(new THREE.SphereGeometry(1.25, 24, 16), toonMat('#ffd02a')); hull.scale.set(1.25, 0.95, 0.95); hull.position.y = 1.5; sb.add(outline(hull, 0.016));
    sb.add(cylM(0.42, 0.42, 0.5, '#ffd02a', 0.2, 2.75, 0, 0.008)); sb.add(box(3.0, 0.16, 0.16, '#f4f4f6', 0, 1.6, -1.18, 0)); const port = mesh(new THREE.CircleGeometry(0.22, 18), glowMat('#8ac8ff'), { cast: false }); port.position.set(1.42, 1.3, -0.3); port.rotation.y = PI / 2 + 0.6; sb.add(port);
    for (const s of [-1, 1]) { const t = cylM(0.18, 0.18, 0.6, '#3a3a42', -1.3, 1.5, s * 0.7, 0.004); t.rotation.z = PI / 2; sb.add(t); } }
  const nm = plane(7, 1.6, toonMat('#ffffff', { map: nameTex, transparent: true }), 14, 3.0, -4.03); nm.rotation.y = PI; g.add(nm);
  g.add(cylM(0.04, 0.04, 3, '#d8dce4', -L / 2 - 0.4, 5.6, 0, 0.003)); const fl = plane(1.5, 1.0, toonMat('#ffffff', { map: flagTex, side: THREE.DoubleSide }), -L / 2 - 1.15, 6.6, 0); g.add(fl); g.userData.flag = fl;
  for (let i = 0; i < 6; i++) { const b = mesh(new THREE.SphereGeometry(0.12, 8, 6), glowMat('#ffe0a0'), { cast: false }); b.position.set(-L / 2 + 4 + i * 7, 5.5, -3.9); g.add(b); }
  return g; }
// emergency room furniture
function gurney() { const g = new THREE.Group(); g.add(box(0.75, 0.12, 2.0, '#d8dce4', 0, 0.78, 0, 0.006)); g.add(box(0.7, 0.1, 1.9, '#f4f6f8', 0, 0.88, 0, 0.004)); g.add(rbox(0.6, 0.1, 0.4, 0.04, '#ffffff', 0, 0.97, -0.72, 0.004));
  for (const x of [-1, 1]) for (const z of [-1, 1]) { g.add(cylM(0.02, 0.02, 0.7, '#9aa0a8', x * 0.3, 0.4, z * 0.85, 0)); g.add(ball(0.05, '#1a1a1a', x * 0.3, 0.05, z * 0.85, 0.002)); }
  for (const x of [-1, 1]) g.add(box(0.03, 0.2, 1.4, '#9aa0a8', x * 0.38, 1.0, 0.1, 0)); return g; }
function curtain(len, col = '#8ac0b0') { const g = new THREE.Group(); g.add(box(len, 0.04, 0.04, '#c8ccd4', 0, 2.5, 0, 0)); const sh = new THREE.Shape(); sh.moveTo(-len / 2, 0); for (let i = 0; i <= 20; i++) sh.lineTo(-len / 2 + len * i / 20, 0.04 * Math.sin(i * 1.6)); sh.lineTo(len / 2, 0.06);
  const geo = new THREE.PlaneGeometry(len, 1.9, 24, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.06 * Math.sin(p.getX(i) * 9)); geo.computeVertexNormals();
  const c = mesh(geo, toonMat(col, { side: THREE.DoubleSide }), { cast: false }); c.position.y = 1.5; g.add(c); return g; }
function wheelchair() { const g = new THREE.Group(); g.add(box(0.5, 0.06, 0.46, '#2a3a5a', 0, 0.5, 0, 0.004)); g.add(box(0.5, 0.5, 0.05, '#2a3a5a', 0, 0.78, -0.22, 0.004));
  for (const s of [-1, 1]) { const w = mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 28), toonMat('#1a1a1e')); w.rotation.y = PI / 2; w.position.set(s * 0.3, 0.3, -0.08); g.add(outline(w, 0.004)); const hub = cylM(0.04, 0.04, 0.04, '#c8ccd4', s * 0.3, 0.3, -0.08, 0); hub.rotation.z = PI / 2; g.add(hub);
    for (let k = 0; k < 6; k++) { const sp = box(0.01, 0.58, 0.01, '#c8ccd4', s * 0.3, 0.3, -0.08, 0); sp.rotation.x = k * PI / 6; g.add(sp); }
    g.add(ball(0.06, '#1a1a1e', s * 0.2, 0.06, 0.24, 0.002)); g.add(box(0.03, 0.45, 0.03, '#c8ccd4', s * 0.24, 0.3, 0.22, 0)); g.add(box(0.03, 0.03, 0.5, '#c8ccd4', s * 0.25, 0.72, 0, 0)); g.add(box(0.03, 0.3, 0.03, '#c8ccd4', s * 0.24, 1.0, -0.26, 0)); }
  g.add(box(0.4, 0.03, 0.12, '#3a3a40', 0, 0.12, 0.3, 0)); return g; }
// double swinging doors: two leaves on vertical hinges with round windows (userData.leaves for the animation)
function swingDoors(w = 1.9, h = 2.3) { const g = new THREE.Group(), leaves = [];
  g.add(box(w + 0.24, 0.16, 0.16, '#9aa0a8', 0, h + 0.08, 0, 0.004)); for (const s of [-1, 1]) g.add(box(0.12, h, 0.16, '#9aa0a8', s * (w / 2 + 0.06), h / 2, 0, 0.004));
  for (const s of [-1, 1]) { const L = new THREE.Group(); L.position.set(s * w / 2, 0, 0); g.add(L); leaves.push(L);
    L.add(box(w / 2 - 0.02, h - 0.04, 0.05, '#c8d4d0', -s * w / 4, h / 2, 0, 0.006)); const win = mesh(new THREE.CircleGeometry(0.16, 20), toonMat('#9ac8e8'), { cast: false }); win.position.set(-s * w / 4, 1.6, 0.03); L.add(win); const win2 = win.clone(); win2.rotation.y = PI; win2.position.z = -0.03; L.add(win2);
    L.add(box(w / 2 - 0.1, 0.3, 0.06, '#9aa0a8', -s * w / 4, 0.4, 0, 0)); }
  g.userData.leaves = leaves; return g; }
// lab bits
function tubeRack(cols) { const g = new THREE.Group(); g.add(box(0.36, 0.05, 0.1, '#e8e8ec', 0, 0.06, 0, 0.003)); g.add(box(0.36, 0.03, 0.1, '#e8e8ec', 0, 0.16, 0, 0.003));
  cols.forEach((col, i) => { const x = -0.14 + i * 0.07, t = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 10, 1, true), toonMat('#e8f4ff', { transparent: true, opacity: 0.5, side: THREE.DoubleSide })); t.position.set(x, 0.12, 0); g.add(t); if (col) g.add(cylM(0.012, 0.012, 0.08, col, x, 0.07, 0, 0)); }); return g; }
function microscope() { const g = new THREE.Group(); g.add(rbox(0.2, 0.04, 0.26, 0.02, '#e8e8ec', 0, 0.02, 0, 0.003)); const arm = box(0.05, 0.3, 0.06, '#e8e8ec', 0, 0.18, -0.08, 0.003); arm.rotation.x = 0.2; g.add(arm);
  const tube = cylM(0.025, 0.025, 0.2, '#2a2a30', 0, 0.28, 0, 0.003); tube.rotation.x = -0.4; g.add(tube); g.add(box(0.14, 0.02, 0.12, '#2a2a30', 0, 0.12, 0.03, 0)); return g; }
function flask(col) { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.02, 0.09, 0.18, 18, 1, true), toonMat('#e8f4ff', { transparent: true, opacity: 0.5, side: THREE.DoubleSide })); b.position.y = 0.09; g.add(b); g.add(cylM(0.022, 0.022, 0.07, '#e8f4ff', 0, 0.21, 0, 0)); g.add(cylM(0.07, 0.085, 0.07, col, 0, 0.04, 0, 0)); return g; }
// a filing cabinet with a drawer that slides (userData.drawer)
function cabinet() { const g = new THREE.Group(); g.add(box(0.5, 1.3, 0.6, '#7a8088', 0, 0.65, 0, 0.008)); const dr = []; for (let i = 0; i < 4; i++) { const d = new THREE.Group(); d.position.set(0, 0.17 + i * 0.31, 0.3); g.add(d);
  d.add(box(0.46, 0.28, 0.04, '#8a9098', 0, 0, 0.02, 0.004)); d.add(box(0.14, 0.03, 0.03, '#c8ccd4', 0, 0.04, 0.05, 0)); d.add(box(0.42, 0.24, 0.54, '#5a6068', 0, 0, -0.27, 0)); dr.push(d); }
  g.userData.drawer = dr[2]; return g; }
// a generic gold statuette: a little toon figure on a black base
function statuette() { const g = new THREE.Group(), gold = toonMat('#e8b83a'); g.add(cylM(0.06, 0.07, 0.08, '#1a1a1a', 0, 0.04, 0, 0.003)); g.add(cylM(0.035, 0.05, 0.03, gold, 0, 0.095, 0, 0.002));
  const b = mesh(new THREE.CapsuleGeometry(0.035, 0.12, 4, 12), gold); b.position.y = 0.19; g.add(outline(b, 0.003)); g.add(ball(0.045, gold, 0, 0.31, 0, 0.003));
  for (const s of [-1, 1]) { const a = cylM(0.012, 0.012, 0.11, gold, s * 0.03, 0.2, 0.02, 0.002); a.rotation.x = 0.6; a.rotation.z = -s * 0.2; g.add(a); } return g; }
function podium() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.34, 0.42, 1.1, 6), toonMat('#3a2a5a')); b.position.y = 0.55; g.add(outline(b, 0.012)); g.add(cylM(0.42, 0.42, 0.06, '#e8b83a', 0, 1.13, 0, 0.004));
  const m = cylM(0.008, 0.008, 0.4, '#2a2a2a', 0, 1.34, 0.2, 0.002); m.rotation.x = 0.5; g.add(m); g.add(ball(0.03, '#1a1a1a', 0, 1.5, 0.3, 0.002)); return g; }
function pen() { const g = new THREE.Group(); g.add(cylM(0.009, 0.009, 0.15, '#2a4ab8', 0, 0, 0, 0.002)); g.add(cylM(0.004, 0.009, 0.025, '#e8e8ec', 0, -0.085, 0, 0)); g.add(box(0.005, 0.06, 0.012, '#e8e8ec', 0.01, 0.04, 0, 0)); return g; }
function packet() { const g = new THREE.Group(); const b = box(0.08, 0.1, 0.02, '#f4f0e4', 0, 0, 0, 0.002); b.rotation.z = 0.2; g.add(b); return g; }
function walkie() { const g = new THREE.Group(); g.add(rbox(0.06, 0.14, 0.035, 0.01, '#1a1a1e', 0, 0, 0, 0.002)); g.add(cylM(0.006, 0.006, 0.1, '#1a1a1e', 0.018, 0.11, 0, 0)); return g; }
function envelope() { const g = new THREE.Group(); g.add(box(0.26, 0.17, 0.01, '#e8dcb8', 0, 0, 0, 0.002)); return g; }
function toque(c) { const g = new THREE.Group(); g.add(cylM(0.28, 0.25, 0.32, '#ffffff', 0, 0.52, 0, 0.008)); const p = ball(0.34, '#ffffff', 0, 0.78, 0, 0.008); p.scale.set(1, 0.6, 1); g.add(p); c.hatG.add(g); return g; }
function headset(c) { const g = new THREE.Group(); const band = mesh(new THREE.TorusGeometry(0.45, 0.02, 6, 30, PI), toonMat('#1a1a1e')); band.position.y = 0.02; g.add(band); for (const s of [-1, 1]) { const e = cylM(0.1, 0.1, 0.06, '#1a1a1e', s * 0.45, 0.02, 0, 0.003); e.rotation.z = PI / 2; g.add(e); }
  const mic = cylM(0.008, 0.008, 0.3, '#1a1a1e', -0.38, -0.12, 0.16, 0); mic.rotation.x = 1.1; g.add(mic); c.hatG.add(g); return g; }


export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { dock: V(0, 0, 0), er: V(-3000, 0, 0), hall: V(-3000, 0, 3000), lab: V(3000, 0, 0), police: V(3000, 0, 3000), cinema: V(0, 0, 3000), gala: V(0, 0, -3000) };
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const loc = (s, v) => [v.x - O[s].x, v.y - O[s].y, v.z - O[s].z];
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const S = makeCamera(ctx, W3);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, handOf, place, crowd, clap, handsToFace, crossArms, chin, scratchHead, cast, seatY } = P;
  const hl = (s, c) => loc(s, headW(c));
  // explicit framings (pos, look in set-local metres)
  const PL = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll, meta: { r: 90, size: 'ws', yaw: Math.atan2(pos[0] - look[0], pos[2] - look[2]), pitch: Math.asin(Math.max(-1, Math.min(1, (pos[1] - look[1]) / Math.max(1e-6, Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]))))), sx: 0.5, sy: 0.5, T: look, d: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]) } });
  // a cam function with an extra roll on top (keeps the shot.js metadata for the QA)
  const rollCam = (base, fn) => { const f = (c) => { const r = base(c); r.roll = (r.roll || 0) + fn(c.t); return r; }; f.meta = base.meta; f.cutTimes = base.cutTimes; return f; };

  // ---------------------------------------------------------------- sky, moon and stars (night sets)
  const sky = K.sky(scene, {});
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { const f = off(); o.position.set(cam.position.x + f[0], cam.position.y + f[1], cam.position.z + f[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const TEX = Object.fromEntries(['star', 'q', 'excl', 'note', 'sweat', 'bulb', 'glow', 'spark', 'smoke', 'impact', 'flash', 'swirl', 'pum', 'zas', 'pop', 'leaf', 'fly', 'heat', 'moth', 'flame', 'check', 'heart'].map((k) => [k, spriteTex(k)]));
  const MOON = [-160, 120, 260];
  const moon = follow(mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#f4f0dc', fog: false }), { cast: false }), () => MOON, true); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#bcd0ff', transparent: true, opacity: 0.45, depthWrite: false, fog: false })); moonGlow.scale.setScalar(70); follow(moonGlow, () => [MOON[0] * 0.997, MOON[1] * 0.997, MOON[2] * 0.997]); scene.add(moonGlow);
  const starsM = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 1500 }, (_, i) => { const k = Math.floor(i / 3), a = hash(k, 1) * PI * 2, e = 0.1 + hash(k, 2) * 1.3; return [Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500][i % 3]; }), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 }));
  starsM.frustumCulled = false; starsM.onBeforeRender = (r, sc, cam) => { starsM.position.copy(cam.position); starsM.updateMatrixWorld(); }; scene.add(starsM);
  const nightSky = (cols, moonOn = true) => () => { sky.visible = true; sky.setColors(cols.top, cols.mid, cols.hor); moon.visible = moonOn; moonGlow.visible = moonOn; starsM.visible = true; };
  const indoor = () => { sky.visible = false; moon.visible = false; moonGlow.visible = false; starsM.visible = false; };

  // ---------------------------------------------------------------- effects: sprite and light pools, dynamic canvases
  const sprites = Array.from({ length: 260 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; return s; };
  const LIGHTS = Array.from({ length: 4 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const ptLight = (root, pos, col, I, dist, decay = 1.4) => { const L = new THREE.PointLight(col, I, dist, decay); L.position.set(...pos); L.castShadow = false; root.add(L); return L; };
  const clockMesh = (hh, s = 0.36) => { const g = new THREE.Group(); g.add(outline(mesh(new THREE.CylinderGeometry(s / 2, s / 2, 0.04, 32), toonMat('#f8f6ee')), 0.006)); g.children[0].rotation.x = PI / 2;
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, m = box(0.012, 0.03, 0.01, '#222', Math.sin(a) * s * 0.4, Math.cos(a) * s * 0.4, 0.025, 0); m.rotation.z = -a; g.add(m); }
    const hand = (L, w, a) => { const h = box(w, L, 0.01, '#111', 0, 0, 0.03, 0); h.geometry.translate(0, L / 2, 0); h.rotation.z = a; g.add(h); };
    hand(s * 0.24, 0.02, -hh / 12 * PI * 2); hand(s * 0.36, 0.012, -(hh % 1) * PI * 2); return g; };

  // ================================================================ the quay at night, August 1996: the crew's catering under a canopy, long tables, the
  // trucks, the video village, a film camera on a dolly and an HMI; the research ship moored along the quay, the harbour,
  // the lights of Halifax across the water, a Canadian flag
  const dk = G.dock;
  const POT = [0.5, 0.98, -1.15], VIL = [3.3, -1.9], TRL = [6.8, -3.6], FCAM = [-6, 3.2], FLAG = [-2.5, 6.55], RAIL = 6.8;
  const SEATS = [[-1.8, 0.95, 0], [-0.6, 0.95, 0], [0.6, 0.95, 0], [1.8, 0.95, 0], [-1.2, 2.05, PI], [0, 2.05, PI], [1.2, 2.05, PI],
    [-1.4, 2.85, 0], [0.2, 2.85, 0], [1.6, 2.85, 0], [-0.8, 3.95, PI], [0.8, 3.95, PI]];
  const bulbs = [];
  let potM, flagCAp, shipG, canopyL, hmiL, vilScreen;
  {
    { const at = K.floorTex('concrete', '#44464c', 7); at.repeat.set(40, 20); dk.add(flat(120, 60, toonMat('#ffffff', { map: at }), 0, 0, -23)); }
    dk.add(box(120, 1.6, 0.8, '#5a5a62', 0, -0.8, RAIL + 0.6, 0.01)); dk.add(box(120, 0.08, 0.3, '#e8c040', 0, 0.04, RAIL + 0.15, 0));
    for (let i = -6; i <= 6; i++) dk.add(box(0.12, 0.012, 3, '#d8c860', i * 5, 0.006, 4.5, 0));
    { const wt = tex(256, 256, waterDraw); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(40, 26); dk.add(flat(700, 420, toonMat('#ffffff', { map: wt }), 0, -0.9, 217)); }
    { const sl = plane(440, 54, new THREE.MeshBasicMaterial({ map: tex(2048, 256, skylineDraw), transparent: true, fog: false, toneMapped: false, depthWrite: false }), -60, 18.6, 200); sl.rotation.y = PI; dk.add(sl);
      for (let i = 0; i < 24; i++) { const x = -260 + hash(i, 3) * 400, s = plane(0.8 + hash(i, 4) * 1.6, 18 + hash(i, 5) * 20, new THREE.MeshBasicMaterial({ color: hash(i, 6) > 0.3 ? '#ffc870' : '#cfe0ff', transparent: true, opacity: 0.16, fog: false, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending }), x, -0.88, 180 - hash(i, 7) * 20); s.rotation.x = -PI / 2; dk.add(s); } }
    // the research ship and the mooring
    shipG = researchShip(tex(512, 128, shipNameDraw), tex(96, 64, flagRU)); shipG.position.set(30, 0, 12.5); dk.add(shipG);
    { const gw = box(1.1, 0.08, 5.2, '#9aa0a8', 36, 2.2, 7.9, 0.006); gw.rotation.x = 1.12; dk.add(gw); }
    for (const x of [9, 16, 23, 30, 37, 44]) { dk.add(cylM(0.18, 0.22, 0.5, '#2a2a30', x, 0.25, RAIL - 0.2, 0.006)); const r = cylM(0.03, 0.03, 4.8, '#d8c8a0', x + 1, 2.2, RAIL + 0.9, 0.003); r.rotation.set(1.05, 0, -0.2); dk.add(r); }
    for (let x = 9; x < 50; x += 3.2) { const f = cylM(0.3, 0.3, 1.2, '#1a1a1e', x, -0.2, 8.3, 0.006); f.rotation.z = PI / 2; dk.add(f); }
    // the rail along the quay, lamp posts, the flag
    for (let x = -10; x <= 6; x += 1.6) dk.add(box(0.06, 1.05, 0.06, '#c8a03a', x, 0.52, RAIL, 0.004));
    for (const y of [0.55, 1.05]) { const r = cylM(0.03, 0.03, 16, '#c8a03a', -2, y, RAIL, 0.003); r.rotation.z = PI / 2; dk.add(r); }
    for (const x of [-13, -4.5, 12, 24]) { const lp = lampPost(); lp.position.set(x, 0, 6.2); lp.rotation.y = x > 0 ? PI : 0; dk.add(lp); }
    flagCAp = flagPole(tex(256, 128, flagCA), 5.2, 1.6); flagCAp.position.set(FLAG[0], 0, FLAG[1]); flagCAp.rotation.y = -0.3; dk.add(flagCAp);
    // the catering: canopy, serving table, the pot on its burner, bowls, bread, the coffee urn; the truck behind it
    dk.add(Object.assign(canopy(4.6, 3.0, 2.5, bulbs), {}).translateZ(-1.2));
    { const t = foldTable(3.4, 0.8, 0.86); t.position.set(0, 0, -1.15); dk.add(t); }
    { const b = burner(); b.position.set(POT[0], 0.88, POT[2]); dk.add(b); }
    potM = stockPot(); potM.position.set(...POT); dk.add(potM);
    for (let i = 0; i < 7; i++) { const b = soupBowl(); b.position.set(-0.45, 0.88 + i * 0.03, -1.0); b.children[2].visible = false; dk.add(b); }
    for (let i = 0; i < 6; i++) { const b = soupBowl(); b.position.set(-0.75 - (i % 3) * 0.2, 0.88 + Math.floor(i / 3) * 0.03, -1.3); b.children[2].visible = false; dk.add(b); }
    dk.add(box(0.5, 0.14, 0.32, '#a8783a', -1.25, 0.95, -1.05, 0.004)); for (let i = 0; i < 6; i++) { const r = ball(0.06, '#d8a860', -1.43 + (i % 3) * 0.17, 1.04, -1.12 + Math.floor(i / 3) * 0.13, 0.003); r.scale.set(1.4, 0.8, 1); dk.add(r); }
    dk.add(cylM(0.15, 0.15, 0.5, '#c8ccd4', 1.5, 1.13, -1.42, 0.006)); dk.add(cylM(0.1, 0.15, 0.06, '#2a2a30', 1.5, 1.41, -1.42, 0.004));
    for (let i = 0; i < 6; i++) dk.add(cylM(0.035, 0.03, 0.09, '#f4f0e4', 1.05 + (i % 3) * 0.08, 0.925, -0.92 - Math.floor(i / 3) * 0.08, 0.002));
    { const ct = boxTruck('CATERING', '#c8322a', 'COMIDAS DE RODAJE'); ct.position.set(-0.6, 0, -6.2); ct.rotation.y = -PI / 2; dk.add(ct); }
    { const pt = boxTruck('PRODUCCIÓN', '#2a5aa8', 'EQUIPO DE RODAJE'); pt.position.set(-9.5, 0, -6.5); pt.rotation.y = -PI / 2 + 0.25; dk.add(pt); }
    { const gt = boxTruck('GENERADOR', '#3a8a4a', '1000 KW'); gt.position.set(11.5, 0, -7.5); gt.rotation.y = PI / 2 + 0.2; dk.add(gt); }
    { const tr = trailer(); tr.position.set(TRL[0], 0, TRL[1]); dk.add(tr); }
    // a chalk board: dinner at midnight
    { const eb = new THREE.Group(); eb.position.set(-2.55, 0, -0.3); eb.rotation.y = 0.5; dk.add(eb); for (const s of [-1, 1]) { const l = box(0.05, 1.2, 0.05, '#6a4a2a', s * 0.3, 0.58, s * 0.0 + 0.12, 0.003); l.rotation.x = -0.18; eb.add(l); }
      eb.add(box(0.66, 0.8, 0.03, toonMat('#ffffff', { map: tex(256, 320, (c, W, H) => { c.fillStyle = '#1e2a22'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a6a48'; c.lineWidth = 14; c.strokeRect(0, 0, W, H); letter(c, 'CENA', W / 2, H * 0.24, 64, '#f4f0e4'); letter(c, '00:00', W / 2, H * 0.48, 74, '#ffd43b'); letter(c, 'SOPA DE', W / 2, H * 0.7, 38, '#f4f0e4'); letter(c, 'MARISCO', W / 2, H * 0.84, 38, '#f4f0e4'); }) }), 0, 0.86, 0.15, 0.004)); }
    // the dining tables, benches, bowls and cups
    for (const z of [1.5, 3.4]) { const t = foldTable(5.2, 0.8, 0.74); t.position.set(0, 0, z); dk.add(t); for (const s of [-1, 1]) { const b = bench(5.0); b.position.set(0, 0, z + s * 0.55); dk.add(b); } }
    SEATS.forEach(([x, z, yaw], i) => { const b = soupBowl(); b.position.set(x + 0.05, 0.76, z + (yaw === 0 ? 0.33 : -0.33)); dk.add(b); dk.add(cylM(0.035, 0.03, 0.09, '#f4f0e4', x + 0.28, 0.805, z + (yaw === 0 ? 0.3 : -0.3), 0.002)); });
    // the video village: a monitor cart and the director's chair; the film camera on a dolly; the HMI
    { const m = monitorCart(); m.position.set(2.75, 0, -2.55); m.rotation.y = yawTo(2.75, -2.55, VIL[0], VIL[1]); dk.add(m); vilScreen = m; }
    { const ch = directorChair(tex(256, 96, chairDraw('DIRECTOR'))); ch.position.set(4.1, 0, -2.6); ch.rotation.y = -0.3; dk.add(ch); }
    { const tk = track(5); tk.position.set(FCAM[0] + 0.6, 0, FCAM[1]); dk.add(tk); const dl = dollyRig(); dl.position.set(FCAM[0], 0, FCAM[1]); dk.add(dl);
      const fc = filmCamera(); fc.position.set(FCAM[0], 0.28, FCAM[1]); fc.scale.setScalar(0.9); fc.rotation.y = yawTo(FCAM[0], FCAM[1], 0, 7); dk.add(fc); }
    { const h = hmi(); h.position.set(-8.6, 0, 5.4); h.rotation.y = yawTo(-8.6, 5.4, -2, 4.8); h.userData.head.rotation.x = 0.12; dk.add(h);
      K.shaft(dk, { from: [-8.4, 2.6, 5.5], to: [-1.5, 0.2, 4.6], r0: 0.3, r1: 2.6, color: '#dfe8ff', opacity: 0.08 }); }
    for (const [x, z, l] of [[-7.2, -2.4, 'CÁMARA'], [-7.6, -1.6, 'LUCES'], [8.6, -1.8, 'SONIDO']]) { const c = K.crate(l, { w: 1.0, h: 0.55, d: 0.6 }); c.position.set(x, 0.275, z); dk.add(c); }
    for (let i = 0; i < 4; i++) { const r = cylM(0.04, 0.04, 9 - i, '#1a1a1e', -3 + i * 0.12, 0.02, -4.2 + i * 0.15, 0); r.rotation.z = PI / 2; r.rotation.y = 0.3 + i * 0.05; dk.add(r); }
    dk.add(box(0.8, 0.45, 0.45, '#2a6ab8', -2.4, 0.225, -2.3, 0.006)); dk.add(box(0.82, 0.05, 0.47, '#f4f4f4', -2.4, 0.47, -2.3, 0));
    K.haze(dk, { center: [8, 1.6, 12], size: [70, 4, 26], color: '#6a7a9a', opacity: 0.13, layers: 7 });
    K.haze(dk, { center: [-2, 1.2, 1], size: [20, 3, 10], color: '#8a90a8', opacity: 0.06, layers: 4, seed: 7 });
    canopyL = ptLight(dk, [0, 2.2, -1.0], '#ffd8a0', 3.0, 9);
    hmiL = ptLight(dk, [-7.6, 2.6, 5.2], '#e4ecff', 4.5, 22);
    ptLight(dk, [-4.0, 4.8, 6.2], '#ffb050', 2.2, 14);
    ptLight(dk, [6.8, 2.6, -1.9], '#ffe0b0', 1.6, 7);
  }

  // ================================================================ the emergency room at 1 a.m., 1996: tiled walls, a nurse's station with a CRT, the clock,
  // gurneys behind curtains, waiting chairs, the swinging doors on the right wall, fluorescent panels
  const er = G.er;
  const NST = [-3.3, -1.2], DOOR = [4.4, -1.4], GUR = [1.4, -2.9];
  let erDoors;
  {
    const room = K.room({ w: 9, d: 7.5, h: 3.2, wall: 'tile', wallColor: '#d2e4da', floor: 'tiles', floorColor: '#dcdcd2', seed: 31 }); er.add(room.group);
    erDoors = swingDoors(1.9, 2.3); erDoors.position.set(DOOR[0] - 0.02, 0, DOOR[1]); erDoors.rotation.y = -PI / 2; er.add(erDoors);
    { const d = plane(1.9, 2.3, toonMat('#2a3634'), DOOR[0] + 0.05, 1.15, DOOR[1]); d.rotation.y = -PI / 2; er.add(d); }
    { const s = plane(1.7, 0.42, glowMat('#ffffff', { map: tex(400, 100, signDraw('URGENCIAS', '#f8f8f4', '#c8222a')) }), 4.43, 2.72, DOOR[1]); s.rotation.y = -PI / 2; er.add(s); }
    // the nurse's station
    er.add(box(0.5, 1.1, 2.6, '#c8d4d8', NST[0] + 0.75, 0.55, NST[1], 0.01)); er.add(box(0.62, 0.05, 2.7, '#8aa0a8', NST[0] + 0.78, 1.12, NST[1], 0.004));
    er.add(box(0.9, 0.05, 2.2, '#e8e4dc', NST[0] + 0.25, 0.76, NST[1], 0.004));
    { const crt = new THREE.Group(); crt.position.set(NST[0] + 0.32, 0.79, NST[1] - 0.55); crt.rotation.y = -PI / 2 - 0.3; er.add(crt); crt.add(rbox(0.38, 0.32, 0.36, 0.03, '#e4dcc8', 0, 0.2, 0, 0.006)); crt.add(plane(0.3, 0.23, glowMat('#ffffff', { map: tex(160, 120, crtDraw) }), 0, 0.21, 0.181)); }
    { const ch = new THREE.Group(); ch.position.set(NST[0], 0, NST[1]); er.add(ch); ch.add(box(0.46, 0.06, 0.46, '#2a3a5a', 0, 0.48, 0, 0.004)); ch.add(cylM(0.03, 0.03, 0.45, '#5a5a62', 0, 0.23, 0, 0)); ch.add(box(0.46, 0.5, 0.05, '#2a3a5a', -0.22, 0.75, 0, 0.004)); ch.children.at(-1).rotation.y = PI / 2; }
    K.clutter(er, { x0: NST[0] + 0.0, z0: NST[1] - 0.2, x1: NST[0] + 0.5, z1: NST[1] + 0.9, y: 0.785 }, ['papers', 'mug', 'phone', 'pencils'], { seed: 33 });
    { const ck = clockMesh(1.0, 0.42); ck.position.set(-1.6, 2.5, -3.68); er.add(ck); }
    { const s = plane(1.3, 0.34, glowMat('#ffffff', { map: tex(400, 104, signDraw('TRIAJE', '#2a6ab8', '#ffffff')) }), NST[0] + 0.2, 2.5, -3.68); er.add(s); }
    // gurneys and curtains along the back wall
    for (const [x, z] of [[GUR[0], GUR[1]], [GUR[0] + 2.3, GUR[1]]]) { const g = gurney(); g.position.set(x, 0, z); g.rotation.y = PI / 2; er.add(g); }
    for (const x of [0.1, 2.4]) { const c = curtain(1.8, '#8ac0b0'); c.position.set(x, 0, -2.85); c.rotation.y = PI / 2; er.add(c); }
    { const c = curtain(1.4, '#8ac0b0'); c.position.set(-0.3 + 4.8, 0, -1.9); er.add(c); }
    for (let i = 0; i < 5; i++) { const ch = new THREE.Group(); ch.position.set(-4.15, 0, 0.6 + i * 0.6); ch.rotation.y = PI / 2; er.add(ch); ch.add(box(0.5, 0.06, 0.48, '#3a7a9a', 0, 0.46, 0, 0.004)); ch.add(box(0.5, 0.5, 0.05, '#3a7a9a', 0, 0.74, -0.22, 0.004)); for (const s of [-1, 1]) ch.add(box(0.04, 0.46, 0.4, '#8a8a92', s * 0.24, 0.23, 0, 0)); }
    { const iv = new THREE.Group(); iv.position.set(3.4, 0, -2.0); er.add(iv); iv.add(cylM(0.02, 0.02, 1.9, '#c8ccd4', 0, 0.95, 0, 0.003)); iv.add(cylM(0.25, 0.25, 0.03, '#8a8a92', 0, 0.03, 0, 0.003)); iv.add(rbox(0.14, 0.22, 0.04, 0.02, '#e8f4ff', 0.1, 1.72, 0, 0.003)); }
    { const wc = wheelchair(); wc.position.set(-3.6, 0, 2.6); wc.rotation.y = 0.8; er.add(wc); }
    K.wallDecor(room.decor('back'), { w: 9, h: 3.2, frames: 0, posters: ['LÁVESE LAS MANOS', 'SILENCIO'], avoid: [[-2.6, 2.0, -0.6, 3.0], [-4.5, 0, -1.5, 3.2], [-0.6, 0, 4.5, 2.6]], seed: 34 });
    for (let i = 0; i < 4; i++) for (const x of [-2.2, 1.6]) { const p = plane(1.2, 0.5, K.emissive('#f4fbff', 2.2), x, 3.14, -2.6 + i * 1.8); p.rotation.x = PI / 2; er.add(p); }
    ptLight(er, [-1.5, 2.9, -0.5], '#eef6ff', 1.6, 10); ptLight(er, [2.5, 2.9, 0.5], '#eef6ff', 1.4, 10);
  }

  // ================================================================ the corridor: tiled, a long checkered floor, doors, handrails, benches, the exit at the end
  const hall = G.hall;
  let exitLeaf;
  {
    const room = K.room({ w: 4.2, d: 22, h: 3.0, wall: 'tile', wallColor: '#d8e6dc', floor: 'checker', floorColor: '#c8ccc4', seed: 37 }); hall.add(room.group);
    for (const s of [-1, 1]) { const r = cylM(0.03, 0.03, 21, '#c8a03a', s * 2.04, 0.92, 0, 0.003); r.rotation.x = PI / 2; hall.add(r); }
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const z = -8 + i * 5 + (s > 0 ? 2 : 0); const d = new THREE.Group(); d.position.set(s * 2.08, 0, z); d.rotation.y = -s * PI / 2; hall.add(d);
      d.add(box(1.1, 2.2, 0.06, ['#6a8aa8', '#8a6a5a', '#6a9a7a'][(i + (s > 0 ? 1 : 0)) % 3], 0, 1.1, 0, 0.006)); d.add(box(1.3, 0.1, 0.08, '#9aa0a8', 0, 2.25, 0, 0)); d.add(ball(0.035, '#c8ccd4', 0.4, 1.05, 0.05, 0.002));
      d.add(plane(0.5, 0.18, glowMat('#ffffff', { map: tex(200, 72, signDraw(`${101 + i * 2 + (s > 0 ? 1 : 0)}`, '#f4f4f0', '#2a4a7a')) }), 0, 2.0, 0.04)); }
    for (const z of [-5, 3]) { const b = bench(1.6); b.position.set(-1.8, 0, z); b.rotation.y = PI / 2; hall.add(b); }
    { const wc = wheelchair(); wc.position.set(1.7, 0, 5.2); wc.rotation.y = -0.6; hall.add(wc); }
    { const ex = new THREE.Group(); ex.position.set(1.0, 0, -10.93); hall.add(ex); ex.add(box(1.3, 2.3, 0.08, '#9aa0a8', 0, 1.15, 0, 0.004)); ex.add(plane(1.1, 2.15, toonMat('#1a2028'), 0, 1.08, 0.045));
      exitLeaf = new THREE.Group(); exitLeaf.position.set(-0.55, 0, 0.06); ex.add(exitLeaf); exitLeaf.add(box(1.1, 2.15, 0.05, '#7a8a9a', 0.55, 1.08, 0, 0.006)); exitLeaf.add(box(0.7, 0.05, 0.06, '#c8ccd4', 0.55, 1.0, 0.04, 0));
      ex.add(plane(0.9, 0.3, glowMat('#ffffff', { map: tex(300, 100, signDraw('SALIDA', '#1a9a4a', '#ffffff')) }), 0, 2.55, 0.05)); }
    K.wallDecor(room.decor('left'), { w: 22, h: 3, frames: 0, posters: ['NO CORRER', 'RAYOS X →', 'SILENCIO'], avoid: [], seed: 38 });
    K.wallDecor(room.decor('right'), { w: 22, h: 3, frames: 0, posters: ['CAFETERÍA', 'URGENCIAS ←'], avoid: [], seed: 39 });
    for (let i = 0; i < 8; i++) { const p = plane(0.6, 1.4, K.emissive('#f4fbff', 2.2), 0, 2.99, -9.5 + i * 2.7); p.rotation.x = PI / 2; hall.add(p); }
    ptLight(hall, [0, 2.8, -6], '#eef6ff', 1.4, 10); ptLight(hall, [0, 2.8, 1], '#eef6ff', 1.4, 10);
  }

  // ================================================================ the lab, weeks later: a black bench with a microscope, racks of tubes, flasks, a centrifuge;
  // shelves of bottles; a calendar (September 1996); the report on the desk in front
  const lab = G.lab;
  const LDESK = [0.2, 0.3], REP = [0.2, 0.805, 0.34];
  const repD = dyn(512, 724);
  let labRoom;
  {
    labRoom = K.room({ w: 6, d: 5, h: 3, wall: 'tile', wallColor: '#e2eaee', floor: 'tiles', floorColor: '#cdd5da', seed: 41, window: { wall: 'left', x: 0.4, y: 1.7, w: 1.6, h: 1.2, view: 'day', light: 1.2 } }); lab.add(labRoom.group);
    lab.add(box(5.4, 0.86, 0.7, '#e8ecee', 0, 0.43, -2.1, 0.01)); lab.add(box(5.5, 0.05, 0.76, '#24262c', 0, 0.885, -2.1, 0.004));
    for (const y of [1.65, 2.15]) { lab.add(box(3.6, 0.04, 0.3, '#c8ccd0', 0.4, y, -2.35, 0.004)); for (let i = 0; i < 12; i++) { const col = ['#8a5a2a', '#2a6a8a', '#e8e4da', '#6a8a3a', '#c83a3a'][i % 5]; lab.add(cylM(0.045, 0.045, 0.2 + hash(i, y * 10) * 0.08, col, -1.2 + i * 0.28, y + 0.13, -2.35, 0.003)); } }
    { const m = microscope(); m.position.set(-1.6, 0.91, -2.0); m.rotation.y = 0.3; lab.add(m); }
    { const r = tubeRack(['#e8a85a', '#e8a85a', null, '#c8d8e8', '#e8a85a', null]); r.position.set(0.1, 0.91, -1.95); lab.add(r); }
    { const r = tubeRack(['#c83a3a', null, '#3a8ac8', '#3a8ac8', null, '#c8c8c8']); r.position.set(0.7, 0.91, -2.15); r.rotation.y = 0.1; lab.add(r); }
    for (const [x, col] of [[-0.8, '#6ac8a8'], [-0.55, '#e8c84a'], [1.2, '#a86ac8']]) { const f = flask(col); f.position.set(x, 0.91, -2.0); lab.add(f); }
    { const cf = new THREE.Group(); cf.position.set(1.8, 0.91, -2.05); lab.add(cf); cf.add(rbox(0.46, 0.3, 0.46, 0.05, '#e8ecef', 0, 0.15, 0, 0.006)); cf.add(cylM(0.18, 0.18, 0.02, '#3a6a9a', 0, 0.31, 0, 0.003)); }
    { const crt = new THREE.Group(); crt.position.set(-2.2, 0.91, -2.0); crt.rotation.y = 0.4; lab.add(crt); crt.add(rbox(0.42, 0.36, 0.4, 0.03, '#e4dcc8', 0, 0.2, 0, 0.006)); crt.add(plane(0.33, 0.25, glowMat('#ffffff', { map: tex(160, 120, (c, W, H) => { c.fillStyle = '#10243a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#5affc8'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x < W; x += 4) c.lineTo(x, H * 0.7 - (Math.exp(-((x - W * 0.55) ** 2) / 200) * H * 0.5) - Math.sin(x * 0.3) * 3); c.stroke(); }) }), 0, 0.21, 0.201)); }
    { const cal = plane(0.42, 0.56, toonMat('#ffffff', { map: tex(240, 320, calDraw) }), -1.0, 1.95, -2.485); lab.add(cal); }
    { const t = foldTable(1.7, 0.9, 0.78, '#e8e8e4'); t.position.set(LDESK[0], 0, LDESK[1]); lab.add(t); }
    { const p = plane(0.46, 0.65, toonMat('#ffffff', { map: repD.tex }), REP[0], REP[1], REP[2]); p.rotation.x = -PI / 2; lab.add(p); }
    { const e = envelope(); e.position.set(-0.35, 0.8, 0.45); e.rotation.set(-PI / 2, 0, 0.3); lab.add(e); }
    { const d = cylM(0.09, 0.09, 0.015, '#e8f4ff', 0.72, 0.805, 0.2, 0.002); lab.add(d); for (let i = 0; i < 8; i++) lab.add(ball(0.012, '#ffffff', 0.72 + (hash(i, 2) - 0.5) * 0.08, 0.818, 0.2 + (hash(i, 3) - 0.5) * 0.08, 0)); }
    K.lamp(lab, { kind: 'pendant', x: 0.2, y: 2.45, z: 0.2, drop: 0.5, shade: '#e8ecef', power: 3, light: { intensity: 1.4, distance: 6 } });
  }

  // ================================================================ the police office in Halifax, 1996, at night: a desk with a CRT, a phone and a lamp, the case
  // folder, a corkboard with crew polaroids, a map of North America, a filing cabinet, blinds over the window
  const pol = G.police;
  const PDESK = [0, -0.5], CORK = [-1.3, 1.65, -2.46], MAP = [1.3, 1.65, -2.46], CAB = [2.45, -2.05];
  const mapD = dyn(640, 480), folD = dyn(384, 512);
  const photos = [];
  let cabG, deskLamp, polRoom;
  {
    polRoom = K.room({ w: 6, d: 5, h: 2.9, wall: 'plaster', wallColor: '#c8bfa4', floor: 'carpet', floorColor: '#575a64', seed: 43, window: { wall: 'right', x: 0.4, y: 1.6, w: 1.4, h: 1.3, view: 'night', light: 1.0 } }); pol.add(polRoom.group);
    for (let i = 0; i < 11; i++) { const s = box(0.03, 0.05, 1.42, '#e8e0c8', 2.9, 1.0 + i * 0.12, 0.4, 0.002); s.rotation.z = 0.5; pol.add(s); }
    pol.add(box(1.8, 0.06, 0.9, '#6a4a32', PDESK[0], 0.76, PDESK[1], 0.008)); for (const s of [-1, 1]) pol.add(box(0.5, 0.73, 0.82, '#5a3e2a', PDESK[0] + s * 0.62, 0.365, PDESK[1], 0.006));
    { const crt = new THREE.Group(); crt.position.set(PDESK[0] + 0.55, 0.79, PDESK[1] - 0.2); crt.rotation.y = PI - 0.5; pol.add(crt); crt.add(rbox(0.4, 0.34, 0.4, 0.03, '#e4dcc8', 0, 0.2, 0, 0.006)); crt.add(plane(0.31, 0.24, glowMat('#ffffff', { map: tex(160, 120, crtDraw) }), 0, 0.21, 0.201)); }
    deskLamp = K.lamp(pol, { kind: 'desk', x: PDESK[0] - 0.65, y: 0.79, z: PDESK[1] - 0.15, shade: '#2f5a4a', power: 5, light: { intensity: 2.2, distance: 5 } }); deskLamp.group.rotation.y = 0.5;
    K.clutter(pol, { x0: PDESK[0] - 0.5, z0: PDESK[1] - 0.35, x1: PDESK[0] + 0.25, z1: PDESK[1] + 0.05, y: 0.79 }, ['phone', 'mug', 'papers'], { seed: 44, n: 3 });
    { const np = new THREE.Group(); np.position.set(PDESK[0] - 0.2, 0.79, PDESK[1] + 0.38); pol.add(np); np.add(box(0.5, 0.1, 0.06, '#3a2a1e', 0, 0.05, 0, 0.003)); np.add(plane(0.46, 0.07, toonMat('#ffffff', { map: tex(320, 48, (c, W, H) => { c.fillStyle = '#c8a03a'; c.fillRect(0, 0, W, H); letter(c, 'DETECTIVE · POLICÍA DE HALIFAX', W / 2, H / 2 + 2, 22, '#1a1a1a', FONT, 800); }) }), 0, 0.05, 0.031)); }
    { const ch = new THREE.Group(); ch.position.set(PDESK[0], 0, PDESK[1] - 0.75); pol.add(ch); ch.add(box(0.5, 0.08, 0.5, '#2a2a30', 0, 0.48, 0, 0.004)); ch.add(box(0.5, 0.6, 0.06, '#2a2a30', 0, 0.85, -0.24, 0.004)); ch.add(cylM(0.03, 0.03, 0.44, '#5a5a62', 0, 0.22, 0, 0)); }
    { const cb = new THREE.Group(); cb.position.set(...CORK); pol.add(cb); cb.add(box(1.7, 1.15, 0.04, '#8a5a34', 0, 0, 0, 0.006)); cb.add(plane(1.58, 1.03, toonMat('#c8a070'), 0, 0, 0.022));
      for (let i = 0; i < 8; i++) { const x = -0.6 + (i % 4) * 0.4 + (hash(i, 2) - 0.5) * 0.08, y = 0.24 - Math.floor(i / 4) * 0.48 + (hash(i, 3) - 0.5) * 0.06, c = CREW[(i * 3) % CREW.length];
        const ph = new THREE.Group(); ph.position.set(x, y, 0.03); ph.rotation.z = (hash(i, 4) - 0.5) * 0.25; cb.add(ph); ph.add(plane(0.26, 0.31, toonMat('#ffffff', { map: tex(128, 152, photoDraw(i, c.top, c.mop || c.bob || '#3a2a1e')) }), 0, 0, 0)); ph.add(ball(0.018, '#c8322a', 0, 0.13, 0.01, 0.002));
        ph.userData.home = [x, y, ph.rotation.z]; photos.push(ph); } }
    { const mp = new THREE.Group(); mp.position.set(...MAP); pol.add(mp); mp.add(box(1.5, 1.14, 0.03, '#3a2a1a', 0, 0, 0, 0.006)); mp.add(plane(1.44, 1.08, toonMat('#ffffff', { map: mapD.tex }), 0, 0, 0.018)); }
    cabG = cabinet(); cabG.position.set(CAB[0], 0, CAB[1]); pol.add(cabG);
    { const ck = clockMesh(11.0, 0.34); ck.position.set(0, 2.35, -2.46); pol.add(ck); }
    { const cr = new THREE.Group(); cr.position.set(-2.5, 0, -1.6); pol.add(cr); cr.add(cylM(0.03, 0.03, 1.8, '#4a3a2a', 0, 0.9, 0, 0.003)); cr.add(cylM(0.2, 0.2, 0.03, '#4a3a2a', 0, 0.02, 0, 0.003)); const j = rbox(0.42, 0.7, 0.2, 0.08, '#3a4a5a', 0.05, 1.4, 0.08, 0.006); j.rotation.z = 0.1; cr.add(j); }
    { const fp = flagPole(tex(128, 64, flagCA), 0.45, 0.24); fp.position.set(PDESK[0] + 0.78, 0.79, PDESK[1] - 0.35); pol.add(fp); }
  }

  // ================================================================ a cinema in December 1997, at night, in the snow: the marquee with chasing bulbs, posters,
  // the box office, a queue in winter coats, Christmas lights, street lamps, parked cars, a board with the world box office
  const cin = G.cinema;
  const QUEUE = Array.from({ length: 8 }, (_, i) => [-3.0 + i * 0.95, 1.05 + (i % 2) * 0.2]);
  const cntD = dyn(768, 320);
  const mbA = glowMat('#ffe08a'), mbB = glowMat('#ffe08a');
  let snow;
  {
    cin.add(flat(140, 14, '#3a3a44', 0, 0.005, 9)); cin.add(flat(140, 4.6, '#b8b8c0', 0, 0.02, -0.3)); cin.add(box(140, 0.18, 0.3, '#a8a8b0', 0, 0.09, 2.05, 0.004));
    for (let i = 0; i < 40; i++) { const m = ball(0.5 + hash(i, 2) * 0.7, '#f4f6fa', -30 + hash(i, 3) * 60, 0, 2.3 + hash(i, 4) * 0.4, 0); m.scale.set(1.6, 0.35, 0.7); cin.add(m); }
    cin.add(flat(140, 4.4, '#e8ecf4', 0, 0.022, -0.2));
    const fac = new THREE.Group(); fac.position.set(0, 0, -2.6); cin.add(fac);
    fac.add(box(16, 10, 1, '#7a3a3a', 0, 5, -0.5, 0.02)); fac.add(box(16.2, 0.4, 1.2, '#d8c890', 0, 10.1, -0.5, 0.008)); for (let i = 0; i < 8; i++) fac.add(box(0.4, 9.6, 0.2, '#6a2e2e', -7 + i * 2, 5, 0.05, 0.006));
    fac.add(box(4.4, 2.6, 0.1, '#1a1018', 0, 1.3, 0.12, 0.008)); for (const sx of [-1, 1]) fac.add(plane(1.8, 2.4, glowMat('#ffe0a0'), sx * 1.05, 1.25, 0.18));
    for (const [sx, sd] of [[-1, 0], [1, 1], [-2, 2], [2, 0]]) { const x = sx * 2.9 - Math.sign(sx) * 0.1; fac.add(box(1.3, 1.9, 0.06, '#1a1a1a', x + Math.sign(sx) * 0.6, 1.8, 0.15, 0.006)); fac.add(plane(1.15, 1.75, glowMat('#ffffff', { map: tex(128, 192, posterDraw(sd)) }), x + Math.sign(sx) * 0.6, 1.8, 0.19)); }
    const marq = new THREE.Group(); marq.position.set(0, 4.65, 0.9); fac.add(marq);
    marq.add(box(7.2, 3.0, 1.6, '#1a1a24', 0, 0, 0, 0.02)); marq.add(plane(6.8, 2.6, glowMat('#ffffff', { map: tex(1024, 392, marqDraw) }), 0, 0, 0.81));
    for (let i = 0; i < 46; i++) { const top = i < 19, bot = i >= 19 && i < 38, side = i >= 38; const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), i % 2 ? mbA : mbB, { cast: false });
      if (top || bot) b.position.set(-3.45 + ((i % 19)) * 0.383, top ? 1.42 : -1.42, 0.86); else b.position.set((i - 38) < 4 ? -3.55 : 3.55, -0.9 + ((i - 38) % 4) * 0.6, 0.86); marq.add(b); }
    const vs = new THREE.Group(); vs.position.set(0, 8.1, 0.6); fac.add(vs); vs.add(box(1.3, 3.6, 0.4, '#1a1a24', 0, 0, 0, 0.012));
    vs.add(plane(1.1, 3.3, glowMat('#ffffff', { map: tex(96, 320, (c, W, H) => { c.fillStyle = '#1a1a24'; c.fillRect(0, 0, W, H); 'CINE'.split('').forEach((ch, i) => letter(c, ch, W / 2, 44 + i * 76, 70, '#ff5a4a')); }) }), 0, 0, 0.21));
    for (let i = 0; i < 40; i++) { const u = i / 39, b = mesh(new THREE.SphereGeometry(0.06, 8, 6), glowMat(['#ff3a3a', '#3aff6a', '#ffd43b', '#4a8aff'][i % 4]), { cast: false }); b.position.set(-7.6 + u * 15.2, 3.0 - 0.25 * Math.sin(u * PI * 6) ** 2, 0.18); fac.add(b); }
    const tb = F.ticketBooth('$7'); tb.position.set(-4.4, 0, -1.3); cin.add(tb);
    { const bd = new THREE.Group(); bd.position.set(6.6, 0, -0.9); bd.rotation.y = -0.45; cin.add(bd); for (const s of [-1, 1]) bd.add(box(0.12, 2.2, 0.12, '#2a2a30', s * 1.5, 1.1, 0, 0.004)); bd.add(box(3.4, 1.5, 0.12, '#1a1a1e', 0, 2.9, 0, 0.01)); bd.add(plane(3.2, 1.33, glowMat('#ffffff', { map: cntD.tex }), 0, 2.9, 0.065)); }
    for (let i = 0; i < 6; i++) { const h = 8 + hash(i, 1) * 6, x = i < 3 ? -13 - i * 8.5 : 13 + (i - 3) * 8.5; cin.add(box(8, h, 8, ['#8a6a5a', '#6a7280', '#9a8a7a'][i % 3], x, h / 2, -7, 0.02));
      cin.add(box(8.2, 0.3, 8.2, '#f4f6fa', x, h + 0.15, -7, 0));
      for (let k = 0; k < 8; k++) cin.add(plane(0.9, 1.1, hash(i * 9 + k, 3) > 0.45 ? glowMat('#ffd890') : toonMat('#2a3040'), x - 2.7 + (k % 4) * 1.8, 3 + Math.floor(k / 4) * 2.6, -2.95)); }
    for (const x of [-9, 9.5, 21]) { const lp = lampPost('#ffe0b0'); lp.position.set(x, 0, 2.4); lp.rotation.y = PI / 2; cin.add(lp); }
    for (const [x, p, yaw] of [[-8, '#3a6a8a', PI / 2], [12, '#8a2a2a', -PI / 2], [-16, '#c8c0a8', PI / 2]]) { const car = makeCar({ paint: p }); car.position.set(x, 0, 5.2); car.rotation.y = yaw; cin.add(car); const sn = box(1.6, 0.12, 4.2, '#f4f6fa', x, 1.76, 5.2, 0); sn.rotation.y = yaw; cin.add(sn); }
    const n = 900, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = -14 + hash(i, 1) * 28; pos[i * 3 + 1] = hash(i, 2) * 12; pos[i * 3 + 2] = -3 + hash(i, 3) * 16; }
    snow = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: '#ffffff', size: 0.07, transparent: true, opacity: 0.9, depthWrite: false }));
    snow.userData.base = pos.slice(); snow.frustumCulled = false; cin.add(snow);
    ptLight(cin, [0, 3.0, 1.5], '#ffd8a0', 3.2, 12); ptLight(cin, [5.6, 3.0, 0.4], '#ffe8b0', 1.2, 6);
  }

  // ================================================================ the gala, 1998: a stage with a red curtain and a gold frame, a glowing star on the backdrop,
  // the podium, a table with eleven statuettes, the stairs, the audience in rows, spotlights
  const gal = G.gala;
  const STAGE = 0.9, POD = [-0.6, 0.5], STAT_T = [-3.4, -1.0];
  const statues = [];
  {
    gal.add(flat(40, 30, '#2a1a22', 0, 0.005, 5)); gal.add(box(15, STAGE, 7, '#3a2a22', 0, STAGE / 2, -1.5, 0.012)); gal.add(box(15.02, 0.08, 0.1, '#e8b83a', 0, STAGE - 0.04, 2.0, 0));
    { const ft = K.floorTex('boards', '#5a3a2a', 9); ft.repeat.set(8, 4); const fl = flat(15, 7, toonMat('#ffffff', { map: ft }), 0, STAGE + 0.003, -1.5); gal.add(fl); }
    for (let i = 0; i < 4; i++) gal.add(box(1.6, (i + 1) * STAGE / 4, 0.32, '#3a2a22', 4.2, (i + 1) * STAGE / 8, 3.15 - i * 0.32, 0.006));
    { const cg = new THREE.CylinderGeometry(0.32, 0.32, 7.5, 12, 1, true, 0, PI); const cm = toonMat('#8a1622', { side: THREE.DoubleSide }); for (let i = 0; i < 24; i++) { const c = mesh(cg, cm); c.position.set(-7.4 + i * 0.64, STAGE + 3.75, -4.9); c.rotation.y = PI; gal.add(c); } }
    for (const s of [-1, 1]) { gal.add(box(0.8, 8.5, 0.8, '#c8a03a', s * 7.6, 4.25, -4.4, 0.012)); } gal.add(box(16, 1.0, 0.8, '#c8a03a', 0, 8.5, -4.4, 0.012));
    { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 - PI / 2, r = i % 2 ? 0.7 : 1.6; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -Math.sin(a) * r); } sh.closePath();
      const st = mesh(new THREE.ShapeGeometry(sh), K.emissive('#ffd060', 2.6), { cast: false }); st.position.set(0, STAGE + 4.6, -4.55); gal.add(st); }
    { const pd = podium(); pd.position.set(POD[0], STAGE, POD[1]); gal.add(pd); }
    { const t = foldTable(3.6, 0.6, 0.9, '#1a1a22'); t.position.set(STAT_T[0], STAGE, STAT_T[1]); gal.add(t); gal.add(box(3.62, 0.04, 0.62, '#c8a03a', STAT_T[0], STAGE + 0.93, STAT_T[1], 0));
      for (let i = 0; i < 11; i++) { const s = statuette(); s.position.set(STAT_T[0] - 1.6 + i * 0.32, STAGE + 0.95, STAT_T[1]); s.scale.setScalar(1.3); gal.add(s); statues.push(s); } }
    { const seatG = new THREE.BoxGeometry(0.56, 0.5, 0.1), seatB = new THREE.BoxGeometry(0.56, 0.1, 0.48), mat = toonMat('#7a1a26'), n = 6 * 16;
      const ib = new THREE.InstancedMesh(seatG, mat, n), is2 = new THREE.InstancedMesh(seatB, mat, n), heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 12, 8), toonMat('#3a2a30'), n), m4 = new THREE.Matrix4();
      let k = 0; for (let r = 0; r < 6; r++) for (let i = 0; i < 16; i++) { const x = -6 + i * 0.8 + (r % 2) * 0.2, z = 4.6 + r * 1.0, y = r * 0.15;
        m4.makeTranslation(x, y + 0.75, z + 0.22); ib.setMatrixAt(k, m4); m4.makeTranslation(x, y + 0.42, z); is2.setMatrixAt(k, m4);
        m4.makeTranslation(x, r === 0 && Math.abs(x) < 3.4 ? -9 : y + 1.25 + hash(k, 3) * 0.1, z + 0.05); heads.setMatrixAt(k, m4); k++; }
      gal.add(ib); gal.add(is2); gal.add(heads); for (let r = 1; r < 6; r++) gal.add(box(14, r * 0.15, 1.0, '#2a1a22', 0, r * 0.075, 4.6 + r * 1.0, 0)); }
    K.shaft(gal, { from: [0, 9, 6], to: [POD[0], STAGE, POD[1]], r0: 0.25, r1: 1.4, color: '#fff0d0', opacity: 0.1 });
    K.shaft(gal, { from: [-3.4, 9, 4], to: [STAT_T[0], STAGE + 0.9, STAT_T[1]], r0: 0.25, r1: 2.2, color: '#fff0d0', opacity: 0.08 });
    K.haze(gal, { center: [0, 3, 0], size: [16, 6, 10], color: '#a890a0', opacity: 0.07, layers: 5 });
    ptLight(gal, [POD[0] + 0.5, 3.4, POD[1] + 2.2], '#ffe8c8', 4.0, 9); ptLight(gal, [STAT_T[0], 3.2, STAT_T[1] + 1.6], '#ffe0a0', 3.0, 7);
  }

  // ---------------------------------------------------------------- cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const you = mk(PAL.you, 3), youG = mk(PAL.youGala, 4), cook = mk(PAL.cook, 5), shadow = mk(PAL.shadow, 7), dop = mk(PAL.dop, 9), act = mk(PAL.actor, 11),
    nurse = mk(PAL.nurse, 13), tech = mk(PAL.tech, 15), det = mk(PAL.det, 17), host = mk(PAL.host, 19);
  const crew = CREW.map((p, i) => mk(p, 21 + i * 2)), pub = PUB.map((p, i) => mk(p, 61 + i * 2)), gala = GALA.map((p, i) => mk(p, 81 + i * 2));
  cast({ you, youGala: youG, cook, shadow, dop, actor: act, nurse, tech, det, host });
  crew.forEach((c, i) => cast({ ['crew' + i]: c })); pub.forEach((c, i) => cast({ ['pub' + i]: c })); gala.forEach((c, i) => cast({ ['gala' + i]: c }));
  const everyone = [you, youG, cook, shadow, dop, act, nurse, tech, det, host, ...crew, ...pub, ...gala];
  toque(cook);
  const spoons = crew.map((c) => c.attach(spoon(), -1));
  const markG = new THREE.Group(); { const pl = rbox(0.14, 0.06, 0.01, 0.02, '#f0d8b8', 0, 0, 0, 0.002); markG.add(pl); markG.add(ball(0.018, '#d0222a', 0, 0, 0.008, 0)); markG.position.set(0.25, -0.1, 0.32); markG.rotation.set(0, 0.62, 0.3); you.hatG.add(markG); }

  // ---------------------------------------------------------------- props that move
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  // the insert shot's arm (a sleeve and a glove: in the hook nobody's body is seen, like a hand double)
  const armIns = prop((() => { const g = new THREE.Group(); const sl = cylM(0.068, 0.058, 1.0, '#1a1a22', 0.52, 0, 0); sl.rotation.z = PI / 2; g.add(sl);
    const cf = cylM(0.072, 0.072, 0.07, '#121218', 0.05, 0, 0); cf.rotation.z = PI / 2; g.add(cf); g.add(ball(0.072, '#3a3a4a', 0, 0, 0)); g.add(ball(0.03, '#3a3a4a', -0.03, 0.035, 0.05)); return g; })());
  const ladleP = prop(ladle()), packetP = prop(packet()), penP = prop(pen()), walkieP = prop(walkie()), envP = prop(envelope()), statP = prop(statuette(), 1.3);
  const clapP = prop(clapper(tex(256, 192, clapDraw('NOCHE 23', 'HALIFAX', '1996'))));
  const bowlYou = prop(soupBowl()), bowlQ = [prop(soupBowl()), prop(soupBowl()), prop(soupBowl())];
  const vialP = prop((() => { const g = new THREE.Group(); const v = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.1, 14, 1, true), toonMat('#e8f4ff', { transparent: true, opacity: 0.55, side: THREE.DoubleSide })); g.add(v); g.add(cylM(0.022, 0.022, 0.05, '#ffffff', 0, -0.025, 0, 0)); g.add(cylM(0.028, 0.028, 0.025, '#c8322a', 0, 0.06, 0, 0.002)); return g; })());
  const stampP = prop((() => { const g = new THREE.Group(); g.add(cylM(0.025, 0.03, 0.1, '#6a3a22', 0, 0.09, 0, 0.003)); g.add(ball(0.035, '#6a3a22', 0, 0.15, 0, 0.003)); g.add(box(0.12, 0.03, 0.07, '#2a2a2a', 0, 0.025, 0, 0.003)); return g; })());
  const folderP = prop((() => { const g = new THREE.Group(); const p = mesh(new THREE.PlaneGeometry(0.34, 0.45), toonMat('#ffffff', { map: folD.tex, side: THREE.DoubleSide }), { cast: false }); p.rotation.x = -PI / 2; g.add(p); g.add(box(0.34, 0.012, 0.45, '#c8a868', 0, -0.007, 0, 0.002)); return g; })());
  const wheel = (o) => { const pv = new THREE.Group(), ch = wheelchair(); ch.position.set(0, -0.3, 0.08); pv.add(ch); return prop(pv); };
  const wcA = wheel(), wcB = wheel();
  const repK = { v: -1 }, folK = { v: -1 }, mapK = { v: -1 }, cntK = { v: -1 };

  // ---------------------------------------------------------------- helpers for this story
  const T0 = (c) => c.t - c.s;
  const headTop = (c, up = 0.62) => headW(c).add(V(0, up * c.root.scale.x, 0));
  // steam over the pot
  function steam(t, n = 7, s = 1) { const P0 = W3('dock', POT[0], POT[1] + 0.46, POT[2]); for (let i = 0; i < n; i++) { const ph = (t * 0.32 + hash(i, 7)) % 1;
    spr('smoke', P0.clone().add(V(Math.sin(t * 0.8 + i * 2) * 0.06 + (hash(i, 8) - 0.5) * 0.22, ph * 1.0 * s, (hash(i, 9) - 0.5) * 0.22)), (0.16 + ph * 0.34) * s, { op: 0.3 * Math.sin(ph * PI), col: '#eef0f6', rot: i + t * 0.3 }); } }
  // stars circling a dizzy head
  function dizzyStars(c, t, k = 1, n = 3) { if (k <= 0) return; const H = headTop(c, 0.55); for (let i = 0; i < n; i++) { const a = t * 4.2 + i * PI * 2 / n; spr('star', H.clone().add(V(Math.cos(a) * 0.42, 0.05 * Math.sin(a * 2), Math.sin(a) * 0.42)), 0.17 * k, { rot: t * 3 + i }); } }
  // tears (or tears of laughter)
  function tears(c, t, k = 1) { if (k <= 0) return; const sc = c.root.scale.x; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const ph = (t * 1.6 + i * 0.5 + (s > 0 ? 0.25 : 0)) % 1;
    spr('sweat', front(c, 0.36, s * 0.16, -0.06 - ph * 0.32), 0.075 * sc * k * (1 - sstep(0.75, 1, ph)), { rot: s * 0.2 }); } }
  // a powder of tiny white specks falling from P
  const grains = Array.from({ length: 36 }, () => prop(ball(0.009, '#ffffff', 0, 0, 0, 0.002)));
  function powder(P0, t, t0, t1, n = 14) { if (t < t0) return; for (let i = 0; i < Math.min(n, grains.length); i++) { const a = (t - t0 - i * 0.045) % 0.5; if (a < 0 || t - i * 0.045 > t1) continue;
    const q = P0.clone().add(V((hash(i, 2) - 0.5) * 0.04 + (hash(i, 3) - 0.5) * a * 0.1, -a * a * 1.6 - a * 0.25, (hash(i, 4) - 0.5) * 0.04)); place(grains[i], q, 0);
    if (i % 3 === 0) spr('glow', q, 0.045, { op: 0.55, col: '#ffffff' }); if (i % 5 === 0) spr('spark', q, 0.06, { add: true, col: '#e8f4ff', rot: t * 4 + i }); } }
  // eating: the spoon goes from the bowl to the mouth
  function eat(c, t, i, x, z, yaw, k = 1) { const dz = yaw === 0 ? 1 : -1, ph = t * 2.1 + hash(i, 5) * 6, u = 0.5 - 0.5 * Math.cos(ph);
    const bowl = W3('dock', x + 0.05, 0.82, z + dz * 0.33), mouth = front(c, 0.34, 0.02, -0.2); reach(c, -1, bowl.clone().lerp(mouth, u * k), { toFace: true }); spoons[i].visible = true; return u; }
  // the diners at the two tables. o.mood: 'eat' | 'dizzy' | 'chaos'; o.skip: indices left out; o.k: how far into the mood
  function diners(t, o = {}) {
    SEATS.forEach(([x, z, yaw], i) => { if (o.skip && o.skip.includes(i)) return; const c = crew[i], sy = seatY(c, 0.45), ph = hash(i, 9) * 6;
      const k = o.mood === 'eat' ? 0 : clamp01((t - (o.t0 ?? 0) - hash(i, 11) * 0.6) / 0.8) * (o.k ?? 1);
      const g = { yaw, sit: 1, y: sy, mouth: i % 3 === 0 ? 'babble' : 0, expr: k > 0.3 ? (i % 4 === 1 ? 'happy' : 'dizzy') : (i % 2 ? 'happy' : 'neutral'),
        lean: k * 0.18 * Math.sin(t * 1.7 + ph), headRoll: k * 0.25 * Math.sin(t * 1.3 + ph), headPitch: k * 0.12 * Math.sin(t * 2.1 + ph) };
      if (o.mood === 'chaos' && i % 3 === 1) { g.react = [(o.t0 ?? 0) + hash(i, 12) * 0.5, 'laugh', { dur: 9 }]; g.expr = 'happy'; }
      guy(c, t, 'dock', x, z, g);
      if (k < 0.5 && i % 3 !== 0) eat(c, t, i, x, z, yaw, 1 - k * 2); else spoons[i].visible = k < 0.5;
      if (k > 0.4 && i % 2 === 0) dizzyStars(c, t + i, (k - 0.4) * 1.6);
    }); }
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  // the canopy bulbs and the work light (flicker k), the flags, the steam
  function dockAmb(t, o = {}) { flagCAp.userData.wave(t); if (shipG.userData.flag) shipG.userData.flag.rotation.y = 0.15 * Math.sin(t * 3);
    const fl = o.flicker ? (0.75 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7.1)) : 1; canopyL.intensity = 2.3 * fl * (o.lamp ?? 1); hmiL.intensity = o.hmi === false ? 0 : 4.5;
    if (o.steam !== false) steam(t, 7, o.steamS || 1); }
  // seated at the gurney / at a desk
  const gurSeat = (c) => seatY(c, 0.93);

  // ---- ER / hall helpers
  const GREEN = new THREE.Color('#8fd16a');
  function nurseSit(t, o = {}) { guy(nurse, t, 'er', NST[0], NST[1], { yaw: PI / 2, sit: 1, y: seatY(nurse, 0.51), ...o }); }
  const doorA = (t, t0) => (t0 <= 0 ? 1.32 : t < t0 ? 0 : 1.32 * (1 - Math.exp(-(t - t0) * 6) * Math.cos((t - t0) * 13)) + 0.06 * Math.sin(t * 3.1) * sstep(t0, t0 + 1, t));
  function erDoorsOpen(t, t0) { const a = doorA(t, t0); erDoors.userData.leaves.forEach((L, i) => { L.rotation.y = (i ? 1 : -1) * a; }); }
  // fluorescent flicker in the ER/hall
  function erAmb(t) { }
  function hallAmb(t) { }
  // the crew pour in through the doors (14 people, one every 0.16 s) and spread across the room
  const FLOOD_T = [[2.6, -0.6], [1.6, 0.4], [0.6, -0.8], [2.9, 1.2], [0.2, 0.9], [-0.8, -0.2], [1.2, 1.9], [-1.4, 1.2], [3.3, 2.4], [-0.4, 2.4], [2.2, 2.9], [-1.7, -1.4], [0.8, -1.8], [-1.9, 2.6]];
  function flood(t) {
    const who = [dop, crew[0], crew[1], crew[2], crew[3], you, crew[4], crew[5], crew[7], crew[9], crew[10], crew[11], crew[6], crew[8]];
    who.forEach((p, i) => { const t0 = 33.45 + i * 0.16, j = (hash(i, 31) - 0.5) * 1.1, [tx, tz] = FLOOD_T[i];
      const W = walkPath(t, [[t0, 5.2, -1.4 + j], [t0 + 0.45, 3.8, -1.4 + j * 0.5], [t0 + 1.7, tx, tz]], { run: i % 2 === 0, face: [hash(i, 33) * 4 - 2, hash(i, 34) * 4 - 2] });
      const arrived = t > t0 + 1.7, ph = hash(i, 35) * 6;
      const g = { walk: W, expr: p === crew[2] ? 'sad' : i % 3 === 1 ? 'happy' : 'dizzy', headRoll: 0.2 * Math.sin(t * 1.6 + ph), lean: arrived ? 0.08 * Math.sin(t * 1.9 + ph) : 0, mouth: i % 3 === 1 ? 'babble' : 0 };
      if (i % 3 === 1) g.react = [t0 + 1.8, 'laugh', { dur: 9 }];
      if (p === dop) { g.pose = 'cheer'; g.expr = 'happy'; g.mouth = 'babble'; }
      guy(p, t, 'er', null, null, g);
      if (p === crew[3]) crew[3].headMesh.material.color.set(crew[3].p.skin).lerp(GREEN, 0.6);
      if (p === crew[2]) tears(crew[2], t, 1);
      if (i % 3 !== 1 && p !== crew[2] && i % 2 === 0) dizzyStars(p, t + i, 0.8, 3);
      if (p === you) reach(you, 1, front(you, 0.3, -0.2, 0.14), { toFace: true }); });
  }
  // the conga: the lead's z along the hall, and the line (the DoP leads; hands on the shoulders of the one in front)
  const congaZ = (t, t0, z0, v, dir = 1) => z0 + dir * v * (t - t0);
  function congaLine(t, t0, z0, v, dir = 1, xo = 0) {
    const who = [dop, crew[0], crew[1], crew[4], crew[5], crew[7], crew[9], crew[11]], beat = 2.05;
    const s0 = v * (t - t0);
    who.forEach((p, i) => { const s = s0 - i * 0.6, x = xo + 0.5 * Math.sin(s * 1.5), z = z0 + dir * s, yaw = Math.atan2(0.75 * Math.cos(s * 1.5), dir);
      const bt = (t - t0) * beat + i * 0.12, kick = Math.max(0, Math.sin((bt % 4) / 4 * PI * 2 - PI * 1.5)) ;
      guy(p, t, 'hall', x, z, { yaw, walk: 1, expr: i === 0 ? 'happy' : (i % 2 ? 'happy' : 'dizzy'), mouth: i % 3 === 0 ? 'babble' : 0.35, headRoll: 0.12 * Math.sin(bt * PI), pose: i === 0 ? 'cheer' : 'idle' });
      p.root.position.y += 0.035 * Math.abs(Math.sin(bt * PI)); p.root.rotation.z = 0.06 * Math.sin(bt * PI);
      const li = Math.floor(bt / 4) % 2, L = p.legs[li]; if (kick > 0) { L.pivot.rotation.z = (li ? 1 : -1) * 0.6 * kick; L.pivot.rotation.x = -0.35 * kick; L.knee.rotation.x = 0.1; }
      if (i > 0) { const q = who[i - 1]; reach(p, -1, front(q, -0.12, 0.22, -0.58)); reach(p, 1, front(q, -0.12, -0.22, -0.58)); } });
  }
  // a wheelie: the rig pivots about the rear axle; the rider sits on the seat and tips back with it
  function wheelie(c, rig, t, x, z, tilt, yaw = 0) {
    rig.visible = true; rig.position.copy(W3('hall', x, 0.3, z)); rig.rotation.order = 'YXZ'; rig.rotation.set(-tilt, yaw, 0);
    const cs = Math.cos(tilt), sn = Math.sin(tilt), fz = Math.cos(yaw), hipY = 0.3 + 0.23 * cs + 0.08 * sn, hipZ = (-0.23 * sn + 0.08 * cs) * fz;
    const sc = c.root.userData.s0 || 1, rootY = hipY - 0.6 * sc * cs, rootZ = hipZ + 0.6 * sc * sn * fz;
    guy(c, t, 'hall', x, z + rootZ, { yaw, sit: 1, y: rootY + 0.14, tilt: -tilt * fz, expr: 'happy', mouth: 0.6 + 0.2 * Math.sin(t * 9) });
    rig.updateMatrixWorld(true);
    for (const s of [-1, 1]) { const a = 1.05 + 0.45 * Math.sin(t * 7 + (s > 0 ? 0 : 0.6)); reach(c, s, rig.localToWorld(V(s * 0.34, 0.24 * Math.sin(a), 0.24 * Math.cos(a)))); }
    if (Math.sin(t * 6.3) > 0.9) spr('swirl', W3('hall', x, 0.12, z + 0.3), 0.25, { op: 0.6, rot: t * 4 });
  }
  const exitOpen = (t) => sstep(46.95, 47.3, t);
  // ---- police helpers: the desk lamp (off: k 1), the light switch by the cabinet
  function polAmb(t, off = 0) { deskLamp.light.intensity = 1.1 * (1 - off); deskLamp.bulb.visible = off < 0.5; }
  // ---- cinema and gala helpers
  const CHEER = [[-0.75, 2.0], [-0.25, 2.2], [0.25, 2.0], [0.75, 2.2], [-0.5, 1.25], [0.0, 1.4], [0.5, 1.25], [-1.05, 1.35]];
  const GALA_SEATS = [-2.8, -2.0, -1.2, -0.4, 0.4, 1.2, 2.0, 2.8];
  const stairY = (z) => STAGE * clamp01((3.31 - z) / 1.28);
  // the bulbs chase round the marquee, the snow falls, the counter board redraws
  function cinAmb(t) { const on = Math.floor(t * 6) % 2; mbA.color.set(on ? '#ffe08a' : '#6a4a20'); mbB.color.set(on ? '#6a4a20' : '#ffe08a'); }
  // the queue in the snow: parkas, stamping feet, breath in the cold
  function queue(t) { QUEUE.forEach(([x, z], i) => { const p = pub[i]; guy(p, t, 'cinema', x, z, { yaw: -PI / 2 + (hash(i, 71) - 0.5) * 0.5, expr: i % 3 ? 'happy' : 'neutral', mouth: i % 2 ? 'babble' : 0, at: i % 4 === 0 ? W3('cinema', 0, 4.6, -1.7) : null, lean: 0.03 * Math.sin(t * 2 + i) });
    if (i % 2 === 0) clap(p, t, 0.25 + 0.15 * Math.sin(t + i), { hz: 1.6 });
    const ph = (t * 0.7 + hash(i, 72)) % 1; if (ph < 0.5) spr('smoke', front(p, 0.3 + ph * 0.4, 0, -0.12 + ph * 0.15), 0.08 + ph * 0.3, { op: 0.35 * (1 - ph * 2), col: '#eef2fa', rot: i }); }); }
  // confetti over the crowd
  function confetti(t, C, t0) { const COL = ['#ff4a5a', '#ffd43b', '#4ad8ff', '#7aff6a', '#ff8ad8']; for (let i = 0; i < 40; i++) { const a = t - t0 - hash(i, 81) * 0.3; if (a < 0) continue;
    spr('glow', C.clone().add(V((hash(i, 82) - 0.5) * 4 + Math.sin(a * 3 + i) * 0.2, 0.6 - a * 1.4 - hash(i, 83) * 0.5, (hash(i, 84) - 0.5) * 2)), 0.07, { col: COL[i % 5], sy: 0.5 + 0.5 * Math.cos(a * 9 + i), rot: a * 5 + i }); } }
  // the gala: the spot on the podium, the haze, the camera flashes in the audience
  function galaAmb(t) { }
  // ================================================================ shots
  const potT = [POT[0], POT[1] + 0.38, POT[2]];
  const YOU_H = [VIL[0], 1.55, VIL[1]];
  const CY = yawTo(FCAM[0], FCAM[1], 0, 7), CF = [Math.sin(CY), Math.cos(CY)], CR = [-Math.cos(CY), Math.sin(CY)];
  const seatHead = (i) => [SEATS[i][0], 1.41, SEATS[i][1]];
  // the cook stirring (or banging the pot with the ladle: o.bang = list of beat times)
  function cookStir(t, o = {}) {
    guy(cook, t, 'dock', POT[0], -1.95, { yaw: 0, expr: o.expr || 'happy', mouth: o.mouth ?? 0, react: o.react, at: o.at, pose: o.pose, lean: o.lean, headRoll: o.headRoll });
    if (o.bang) { const b = o.bang.reduce((m, x) => (t >= x - 0.25 && t < x + 0.25 ? x : m), null), u = b == null ? 0.5 : clamp01((t - (b - 0.25)) / 0.25), hit = b == null ? 0 : (u >= 1 ? 1 - clamp01((t - b) / 0.25) : u);
      const tip = W3('dock', POT[0] + 0.22, POT[1] + 0.45 + 0.35 * (1 - hit), POT[2] + 0.1);
      place(ladleP, tip, PI / 2, { rz: -0.9 - 0.5 * (1 - hit) }); reach(cook, -1, tip.clone().add(V(0.25, 0.22, 0.1)));
      if (b != null && t >= b && t < b + 0.3) { spr('note', W3('dock', POT[0] + 0.3, POT[1] + 0.7 + (t - b) * 1.2, POT[2] + 0.2), 0.24, { rot: (t - b) * 3 }); spr('impact', W3('dock', POT[0] + 0.28, POT[1] + 0.46, POT[2] + 0.12), 0.2 * (1 - (t - b) / 0.3)); }
      return; }
    const a = t * 2.4, tip = W3('dock', POT[0] + Math.cos(a) * 0.12, POT[1] + 0.3, POT[2] + Math.sin(a) * 0.12);
    place(ladleP, tip.clone().add(V(0, 0.06, 0)), 0, { rx: 0.25 * Math.sin(a), rz: 0.25 * Math.cos(a) }); reach(cook, -1, tip.clone().add(V(0, 0.44, 0.04)));
  }
  // the crew at work before dinner: the DoP at the camera, the clapper loader, the gaffer at the HMI, a grip with a cable
  function crewWork(t) {
    guy(dop, t, 'dock', FCAM[0] - CF[0] * 0.55 + CR[0] * 0.2, FCAM[1] - CF[1] * 0.55 + CR[1] * 0.2, { yaw: CY, pose: 'hold', headPitch: 0.1, mouth: 'babble' });
    guy(crew[12], t, 'dock', FCAM[0] + CR[0] * 0.9, FCAM[1] + CR[1] * 0.9, { face: [0, 7], pose: 'idle', at: null });
    guy(crew[13], t, 'dock', -8.0, 4.6, { face: [-8.6, 5.4], pose: 'point', mouth: 'babble' });
    const W = walkPath(t, [[0, -3.4, 0.25], [8, 3.6, 0.25], [9, 3.6, 0.25]]); guy(crew[0], t, 'dock', null, null, { walk: W, pose: 'hold' });
    cookStir(t);
  }
  const shots = {
    // someone pours a white powder into the pot (only the hooded figure's gloved hand and arm are seen)
    hook: { set: 'dock', cap: 0.74,
      cam: S.cams('dock', [S.push(null, PL([0.5, 2.35, -0.82], [0.5, 1.36, -1.17], 58), 0.86)]),
      act(c) { const t = c.t; dockAmb(t, { steamS: 0.55 });
        const tilt = sstep(0.62, 1.0, t) * (1 - sstep(2.05, 2.5, t)), inn = sstep(0.0, 0.5, t), out = sstep(2.25, 2.85, t);
        const H = W3('dock', 0.56 + 0.45 * (1 - inn) + 0.55 * out + 0.01 * Math.sin(t * 9), 1.6 + 0.015 * Math.sin(t * 3) + 0.12 * out, -1.2 + 0.08 * (1 - inn));
        place(armIns, H, -0.25, { rz: 0.38 + 0.1 * out });
        place(packetP, H.clone().add(V(-0.07, 0.02, 0.01)), 0.3, { rx: -1.25 + tilt * 0.9, s: 1.9 });
        powder(H.clone().add(V(-0.19, -0.03, 0.04)), t, 0.8, 2.15, 36);
        c.focus = W3('dock', ...potT); } },
    // ... and walks away into the dark between the trucks; nobody knows who
    hookb: { set: 'dock', cap: 0.72,
      cam: S.cams('dock', [S.move(PL([2.9, 1.6, 0.9], [3.0, 1.2, -6.0], 40), PL([3.0, 1.55, 0.6], [3.4, 1.2, -6.4], 38), { ease: 'io' })]),
      act(c) { const t = c.t; dockAmb(t);
        const W = walkPath(t, [[3.15, 2.0, -2.2], [4.0, 2.9, -3.8], [4.9, 3.6, -5.4], [5.5, 4.2, -7.2]]);
        guy(shadow, t, 'dock', null, null, { walk: W, expr: 'smirk' });
        const k = sstep(4.05, 4.25, t) * (1 - sstep(4.95, 5.2, t)); if (k > 0) spr('q', headTop(shadow, 0.75), 0.42 * k, { rot: 0.1 * Math.sin(t * 6) });
        c.focus = headW(shadow); } },
    // you: the director at the monitor, who turns to us
    title: { set: 'dock', cap: 0.74,
      cam: S.cams('dock', [S.push(null, S.ms(YOU_H, S.low({ yaw: PI - 0.3, sx: 0.46 })), 0.88)]),
      act(c) { const t = c.t; dockAmb(t); crewWork(t);
        guy(you, t, 'dock', VIL[0], VIL[1], { yaw: [[5.2, yawTo(VIL[0], VIL[1], 2.75, -2.55)], [5.7, PI - 0.3, { dur: 0.45 }]], at: [[5.2, W3('dock', 2.75, 1.1, -2.55)], [5.7, 'cam']],
          expr: [[5.2, 'neutral'], [5.85, 'happy']], pose: [[5.2, 'idle'], [5.75, 'talk']] });
        P.holdIn(you, walkieP, -1, { f: 0.34, r: 0.22, dy: -0.5 }); } },
    // August 1996, Canada: a crane up from the dining tables over the quay to the flag, the harbour and the lights of Halifax
    port: { set: 'dock', cap: 0.36,
      cam: S.path('dock', [{ t: 6.71, ...PL([1.6, 1.9, 0.2], [-1.2, 1.5, 6.4], 42) }, { t: 8.5, ...PL([1.9, 2.9, 0.6], [-1.4, 2.4, 8.6], 44) }, { t: 10.09, ...PL([1.1, 4.0, 0.1], [-2.1, 3.0, 7.6], 42) }]),
      act(c) { const t = c.t; dockAmb(t); crewWork(t);
        const W = walkPath(t, [[6.71, 0.6, 4.2], [9.2, -1.3, 5.5], [10.1, -1.3, 5.5]], { face: [-2.5, 9] });
        guy(you, t, 'dock', null, null, { walk: W, mouth: 'babble', expr: 'happy', at: null }); P.holdIn(you, walkieP, -1, { f: 0.3, r: 0.18, dy: -0.3, toFace: true });
        c.focus = t < 8.4 ? headW(you) : W3('dock', -2.3, 4.6, 6.6); } },
    // next to a Russian research ship: tracking along the hull from the submersibles to the name on the bow
    ship: { set: 'dock', cap: 0.72,
      cam: S.cams('dock', [S.move(PL([10, 1.6, -1.0], [14, 6.5, 12.5], 40), PL([30, 1.8, -1.0], [44, 3.3, 8.5], 40), { ease: 'io' })]),
      act(c) { const t = c.t; dockAmb(t, { steam: false }); const u = clamp01((t - 10.09) / 2.15); c.focus = W3('dock', lerp(14, 44, u), 4, lerp(12.5, 8.5, u)); } },
    // you shoot at night: the clapper snaps in front of the lens, the HMI blazes
    night: { set: 'dock', cap: 0.72, hand: 'calm',
      cam: S.cams('dock', [S.move(PL([FCAM[0] - CF[0] * 0.25 + CR[0] * 0.62, 1.5, FCAM[1] - CF[1] * 0.25 + CR[1] * 0.62], [FCAM[0] + CF[0] * 1.4, 1.28, FCAM[1] + CF[1] * 1.4], 44),
        PL([FCAM[0] - CF[0] * 0.1 + CR[0] * 0.55, 1.48, FCAM[1] - CF[1] * 0.1 + CR[1] * 0.55], [FCAM[0] + CF[0] * 1.4, 1.28, FCAM[1] + CF[1] * 1.4], 42))]),
      act(c) { const t = c.t; dockAmb(t, { steam: false });
        guy(dop, t, 'dock', FCAM[0] - CF[0] * 0.55 - CR[0] * 0.3, FCAM[1] - CF[1] * 0.55 - CR[1] * 0.3, { yaw: CY, pose: 'hold', headPitch: 0.15, expr: 'neutral' });
        const out = sstep(12.6, 13.1, t), x = FCAM[0] + CF[0] * 1.45 + CR[0] * 1.4 * out, z = FCAM[1] + CF[1] * 1.45 + CR[1] * 1.4 * out;
        guy(crew[12], t, 'dock', x, z, { yaw: CY + PI + out * 1.2, mouth: t < 12.5 ? 'babble' : 0, expr: 'happy' });
        if (t < 12.75) { P.holdBoth(crew[12], clapP, { f: 0.42, dy: -0.42 }); clapP.userData.stick.rotation.z = 0.5 * (1 - sstep(12.36, 12.46, t)); }
        if (t > 12.44 && t < 12.6) spr('impact', clapP.position.clone().add(V(0, 0.28, 0)), 0.3 * (1 - (t - 12.44) / 0.16), { depthTest: false });
        c.focus = clapP.visible ? clapP.position.clone() : headW(crew[12]); } },
    // and at midnight, dinner: the chalk board, then a whip to the cook banging the pot
    soup: { set: 'dock', cap: 0.74,
      cam: S.cams('dock', [{ t1: 13.82, ...S.move(PL([-2.95, 1.35, 1.75], [-2.55, 0.72, -0.3], 46), PL([-2.9, 1.33, 1.6], [-2.55, 0.7, -0.3], 44)) },
        { t1: 14.12, ...S.whip(PL([-2.9, 1.33, 1.6], [-2.55, 0.7, -0.3], 44), PL([-0.8, 2.0, 1.2], [0.5, 1.5, -1.95], 40)) },
        S.move(PL([-0.8, 2.0, 1.2], [0.5, 1.5, -1.95], 40), PL([-0.55, 1.95, 0.85], [0.5, 1.52, -1.95], 38))]),
      act(c) { const t = c.t; dockAmb(t);
        cookStir(t, { bang: [13.5, 13.95, 14.4], mouth: 'babble', expr: 'happy' });
        for (const [k, i, P0, P1, t0] of [[0, 0, [-3.8, -0.2], [-0.4, -0.4], 13.3], [1, 3, [-4.4, 0.8], [-1.0, 0.25], 13.5], [2, 7, [3.6, 0.9], [1.3, -0.3], 13.4]]) {
          const W = walkPath(t, [[t0, ...P0], [t0 + 1.4, ...P1]], { face: [POT[0], POT[2]] }); guy(crew[i], t, 'dock', null, null, { walk: W, expr: 'happy', at: W3('dock', ...potT), mouth: k === 1 ? 'babble' : 0 }); }
        c.focus = t < 13.9 ? W3('dock', -2.45, 0.95, -0.15) : headW(cook); } },
    // seafood chowder: the ladle comes up with a mussel, the steam
    soup2: { set: 'dock', cap: 0.74,
      cam: S.cams('dock', [S.push(null, PL([-0.55, 1.85, -0.5], [0.55, 1.5, -1.15], 42), 0.9)]),
      act(c) { const t = c.t; dockAmb(t, { steamS: 1.2 });
        guy(cook, t, 'dock', POT[0], -1.95, { yaw: 0, expr: 'happy', mouth: 'babble', headPitch: 0.25 });
        const up = sstep(15.1, 15.75, t), tip = W3('dock', POT[0] + 0.04 * Math.sin(t * 3) * (1 - up), POT[1] + 0.33 + 0.42 * up, POT[2] + 0.12 * up);
        place(ladleP, tip.clone().add(V(0, 0.06, 0)), PI, { rx: -0.5 * up }); reach(cook, -1, tip.clone().add(V(0.05, 0.45, -0.15)));
        if (up > 0.6) for (let i = 0; i < 3; i++) { const ph = (t * 1.4 + i * 0.33) % 1; spr('sweat', tip.clone().add(V((i - 1) * 0.03, -0.08 - ph * 0.3, 0)), 0.04 * (1 - ph), { col: '#f0e0b8' }); }
        c.focus = tip; } },
    // so good that many go back for more
    seconds: { set: 'dock', cap: 0.87,
      cam: S.cams('dock', [{ t1: 17.64, ...S.truck([0, 1.3, 1.5], S.aim([0, 1.2, 1.5], { r: 200, yaw: 1.57, pitch: 0.5, fov: 44 }), 0.8) },
        { cut: true, ...S.move(PL([4.6, 2.2, 0.3], [-0.62, 1.35, -0.3], 40), PL([4.35, 2.15, 0.15], [-0.67, 1.35, -0.3], 38)) }]),
      act(c) { const t = c.t; dockAmb(t); diners(t, { mood: 'eat', skip: [1] });
        if (t > 17.0 && t < 17.64) for (const i of [0, 2]) { const k = clamp01((t - 17.05 - i * 0.08) / 0.5); spr('heart', headTop(crew[i], 0.5 + 0.3 * k), 0.22 * Math.sin(k * PI)); }
        const Q = [[-0.1, -0.45], [-0.62, 0.05], [-1.12, 0.48]];
        [crew[1], crew[12], crew[13]].forEach((p, k) => { const W = walkPath(t, [[16.5 + k * 0.3, Q[k][0] - 0.8, Q[k][1] + 0.9], [17.4 + k * 0.3, ...Q[k]]], { face: [POT[0], POT[2]] });
          guy(p, t, 'dock', null, null, { walk: W, expr: 'happy', mouth: k === 1 ? 'babble' : 0, at: k === 0 ? W3('dock', ...potT) : null });
          const ext = k === 0 ? sstep(17.9, 18.2, t) : 0; P.holdIn(p, bowlQ[k], 1, { f: 0.4 + ext * 0.2, r: 0.1, dy: -0.62 + ext * 0.1 }); });
        if (t < 18.0) cookStir(t); else { guy(cook, t, 'dock', POT[0], -1.95, { yaw: 0.25, expr: 'happy', mouth: 'babble' }); const b = bowlQ[0].position, u = sstep(18.05, 18.5, t);
          const tip = W3('dock', POT[0], POT[1] + 0.35, POT[2]).lerp(b.clone().add(V(0, 0.16, 0)), u); place(ladleP, tip.clone().add(V(0, 0.06, 0)), 0, { rz: -1.2 * sstep(18.45, 18.7, t) }); reach(cook, -1, tip.clone().add(V(0, 0.42, -0.05))); }
        c.focus = t < 17.64 ? headW(crew[2]) : headW(crew[1]); } },
    // soon everything starts to spin: an orbit round the table, the frame tilting
    dizzy: { set: 'dock', cap: 0.88,
      cam: rollCam(S.cams('dock', [S.orbit([0, 1.25, 1.5], S.aim([0, 1.25, 1.5], { r: 170, yaw: -0.8, pitch: 0.38 }), 1.5, { ease: 'io' })]), (t) => 0.2 * sstep(19.4, 20.8, t) * Math.sin((t - 19.0) * 2.6)),
      act(c) { const t = c.t; dockAmb(t); diners(t, { mood: 'dizzy', t0: 19.25 });
        for (const [k, i, x, z] of [[0, 12, -2.9, 0.3], [1, 13, 2.9, 2.6]]) guy(crew[i], t, 'dock', x + 0.1 * Math.sin(t * 1.8 + k), z, { face: [0, 1.5], expr: 'dizzy', lean: 0.15 * Math.sin(t * 2 + k), headRoll: 0.3 * Math.sin(t * 1.4 + k), pose: 'shrug' });
        c.chroma = 0.5 * sstep(20.4, 20.7, t); c.blur = 0.02 * sstep(20.5, 21.2, t); } },
    // some laugh and can't stop
    laugh: { set: 'dock', cap: 0.74,
      cam: S.cams('dock', [S.push(null, S.mcu(seatHead(0), S.low({ yaw: 0.45, sx: 0.48 })), 0.9)]),
      act(c) { const t = c.t; dockAmb(t); diners(t, { mood: 'chaos', t0: 21.0, skip: [0, 4, 5] });
        guy(crew[0], t, 'dock', SEATS[0][0], SEATS[0][1], { yaw: 0.2, sit: 1, y: seatY(crew[0], 0.45), react: [21.5, 'laugh', { dur: 2 }], expr: 'happy', mouth: 0.7 + 0.2 * Math.sin(t * 18) });
        const bang = Math.abs(Math.sin((t - 21.5) * 7)); reach(crew[0], -1, W3('dock', SEATS[0][0] - 0.15, 0.8 + 0.25 * bang, SEATS[0][1] + 0.35)); spoons[0].visible = false;
        tears(crew[0], t, 0.8); if (bang > 0.97) spr('pop', W3('dock', SEATS[0][0] - 0.15, 0.8, SEATS[0][1] + 0.38), 0.18);
        c.focus = headW(crew[0]); } },
    // others cry
    cry: { set: 'dock', cap: 0.74,
      cam: S.cams('dock', [S.push(null, S.cu(seatHead(2), { yaw: -0.75, sx: 0.5, fov: 48 }), 0.92)]),
      act(c) { const t = c.t; dockAmb(t); diners(t, { mood: 'chaos', t0: 21.0, skip: [2, 4, 5, 6, 7, 8] });
        guy(crew[2], t, 'dock', SEATS[2][0], SEATS[2][1], { yaw: 0, sit: 1, y: seatY(crew[2], 0.45), expr: 'sad', mouth: 0.25 + 0.15 * Math.abs(Math.sin(t * 9)), lean: 0.06 * Math.sin(t * 11), headPitch: 0.12 });
        handsToFace(crew[2], 0.45 + 0.2 * Math.sin(t * 2)); spoons[2].visible = false; tears(crew[2], t, 1.2);
        c.focus = headW(crew[2]); } },
    // others are sick over the rail (seen from the side)
    vomit: { set: 'dock', cap: 0.74,
      cam: S.cams('dock', [S.move(PL([-7.7, 1.25, 4.5], [-5.3, 1.3, 6.5], 38), PL([-7.45, 1.2, 4.75], [-5.3, 1.25, 6.5], 36))]),
      act(c) { const t = c.t; dockAmb(t, { steam: false });
        guy(crew[3], t, 'dock', -5.3, RAIL - 0.42, { yaw: 0.15, lean: 0.55 + 0.08 * Math.sin(t * 6), headPitch: 0.35, expr: 'dizzy', mouth: 0.4 });
        reach(crew[3], -1, W3('dock', -5.65, 1.06, RAIL)); reach(crew[3], 1, W3('dock', -4.95, 1.06, RAIL));
        crew[3].headMesh.material.color.set(crew[3].p.skin).lerp(GREEN, 0.7);
        for (let i = 0; i < 3; i++) { const u = (t * 1.3 + i * 0.33) % 1; spr('swirl', headTop(crew[3], 0.3).add(V(0.15 * (i - 1), u * 0.3, 0.1)), 0.18 * Math.sin(u * PI), { rot: -t * 6 - i }); }
        c.focus = headW(crew[3]); } },
    // you feel dizzy too: hand-held, the frame swimming
    you: { set: 'dock', cap: 0.74,
      cam: rollCam(S.cams('dock', [S.handheld(S.push(null, S.mcu(YOU_H, S.low({ yaw: 0.35 })), 0.9), 'run', 11)]), (t) => 0.12 * Math.sin((t - 25) * 3.1)),
      act(c) { const t = c.t; dockAmb(t);
        guy(you, t, 'dock', VIL[0], VIL[1], { yaw: 0.35, expr: 'dizzy', lean: 0.12 * Math.sin(t * 2.4), headRoll: 0.28 * Math.sin(t * 1.9), mouth: 0.15, react: [25.7, 'wince', { dur: 0.6 }] });
        reach(you, 1, front(you, 0.32, -0.2, 0.14), { toFace: true }); dizzyStars(you, t, sstep(25.3, 25.8, t), 4);
        c.blur = 0.004 * (0.5 + 0.5 * Math.sin(t * 4)); } },
    // you think it's the seafood and force yourself to be sick: the bowl, a sniff, then a dash behind the trailer
    you2: { set: 'dock', cap: 0.74,
      cam: S.cams('dock', [{ t1: 27.56, ...S.push(null, S.mcu(YOU_H, { yaw: 0.15, sx: 0.5 }), 0.88) },
        { cut: true, ...S.move(PL([3.2, 1.7, 2.6], [6.6, 1.2, -2.8], 40), PL([3.6, 1.65, 2.3], [7.4, 1.2, -3.2], 40)) }]),
      act(c) { const t = c.t; dockAmb(t);
        if (t < 27.56) { const sniff = sstep(26.95, 27.2, t) * (1 - sstep(27.35, 27.5, t));
          guy(you, t, 'dock', VIL[0], VIL[1], { yaw: 0.15, expr: [[26.4, 'dizzy'], [27.0, 'smirk'], [27.3, 'shock']], at: bowlYou.position.clone(), headPitch: 0.2 * sniff, lean: 0.1 * sniff });
          P.holdIn(you, bowlYou, 1, { f: 0.34 + 0.06 * sniff, r: 0.05, dy: -0.62 + 0.2 * sniff, toFace: sniff > 0.5 });
          if (t > 27.3) spr('excl', headTop(you, 0.62), 0.28 * sstep(27.3, 27.4, t)); }
        else { const W = walkPath(t, [[27.56, VIL[0], VIL[1]], [27.62, VIL[0], VIL[1]], [28.05, 5.6, -1.75], [28.45, 9.3, -2.3], [28.92, 9.5, -4.8]], { run: true });
          guy(you, t, 'dock', null, null, { walk: W, expr: 'dizzy' }); reach(you, 1, front(you, 0.32, -0.1, -0.1), { toFace: true });
          if (t > 28.55) { const u = (t - 28.55) / 0.37; spr('swirl', W3('dock', 9.1, 2.9 + u * 0.4, -3.9), 0.4 * Math.sin(Math.min(1, u) * PI), { rot: -t * 7 }); } }
        c.focus = headW(you); } },
    // it's no use: you come back round the trailer, dizzier than ever
    nope: { set: 'dock', cap: 0.74,
      cam: S.cams('dock', [S.pull(null, S.ms([7.3, 1.55, -1.2], S.low({ yaw: -0.35 })), 1.12)]),
      act(c) { const t = c.t; dockAmb(t);
        const W = walkPath(t, [[28.92, 8.5, -2.05], [29.9, 7.6, -1.3], [30.36, 7.2, -1.15]], { face: [5, 2] });
        guy(you, t, 'dock', null, null, { walk: W, expr: 'dizzy', pose: [[28.9, 'idle'], [29.4, 'shrug']], headRoll: 0.3 * Math.sin(t * 2.2), lean: 0.1 * Math.sin(t * 3), mouth: 0.1 });
        if (t < 29.4) reach(you, 1, front(you, 0.3, -0.18, 0.14), { toFace: true });
        dizzyStars(you, t, 1.2, 5); c.focus = headW(you); } },
    // ---------------------------------------------------------------- the ER and the hall
    // 1 a.m., the empty ER: a slow truck past the clock, then the nurse yawning at her station
    er: { set: 'er', cap: 0.74,
      cam: S.cams('er', [{ t1: 31.72, ...S.move(PL([3.0, 1.45, 2.7], [-1.0, 1.95, -3.6], 42), PL([1.7, 1.45, 2.95], [-1.8, 1.95, -3.6], 42), { ease: 'lin' }) },
        { cut: true, ...S.push(null, S.mcu([NST[0], 1.47, NST[1]], { yaw: PI / 2 - 0.4, sx: 0.5, sy: 0.46 }), 0.9) }]),
      act(c) { const t = c.t; erAmb(t);
        const yawn = sstep(31.95, 32.35, t) * (1 - sstep(32.75, 33.1, t));
        nurseSit(t, { expr: 'tired', mouth: 0.85 * yawn, headPitch: -0.22 * yawn, lean: -0.05 * yawn });
        if (yawn > 0) { reach(nurse, 1, front(nurse, 0.12, -0.3, 0.35 * yawn - 0.1), { toFace: true }); }
        c.focus = t < 31.72 ? W3('er', -1.6, 2.5, -3.68) : headW(nurse); } },
    // ... and suddenly the doors burst open and about 80 people of your crew pour in
    flood: { set: 'er', cap: 0.74,
      cam: S.cams('er', [{ t1: 35.08, ...S.move(PL([-2.0, 1.6, 0.25], [4.2, 1.25, -1.4], 44), PL([-1.85, 1.58, 0.1], [4.2, 1.25, -1.4], 42)) },
        { cut: true, ...S.push(null, PL([-3.9, 3.0, 3.35], [1.1, 0.7, -1.1], 52), 0.9) }]),
      act(c) { const t = c.t; erAmb(t); erDoorsOpen(t, 33.4);
        if (t > 33.4 && t < 33.75) { const u = (t - 33.4) / 0.35; spr('impact', W3('er', 4.3, 1.2, -1.4), 0.9 * (1 - u)); c.shake = 0.03 * (1 - u); }
        nurseSit(t, { expr: [[33.16, 'tired'], [33.5, 'shock']], react: [33.48, 'take', { dur: 3 }], at: t > 33.45 ? W3('er', 4, 1.4, -1.4) : null });
        flood(t); c.focus = t < 35.08 ? W3('er', 3.8, 1.3, -1.4) : W3('er', 1, 1.2, 0.5); } },
    // your director of photography leads a conga down the hall (low, tracking backwards in front of them)
    conga: { set: 'hall', cap: 0.74,
      cam: S.cams('hall', [S.follow((t) => [0.0, 1.15, congaZ(t, 36.57, -7.2, 1.35) - 1.6], { r: 150, yaw: 0.2, pitch: 0.25, sx: 0.5, sy: 0.46, fov: 50 }, { move: 'follow' })]),
      act(c) { const t = c.t; hallAmb(t); congaLine(t, 36.57, -7.2, 1.35, 1);
        crowd(t, [[crew[6], -1.75, -1.6], [crew[8], -1.75, 0.2]], { set: 'hall', mood: 'clap', t0: 37.4, face: [0, -0.7], target: headW(dop) });
        c.focus = headW(dop); } },
    // wheelies in wheelchairs, coming at a worm's-eye camera
    wheel: { set: 'hall', cap: 0.74,
      cam: S.cams('hall', [S.move(PL([0.7, 0.32, 2.0], [-0.1, 0.95, -3.0], 50), PL([0.6, 0.3, 2.9], [-0.1, 1.0, -1.5], 48), { ease: 'io' })]),
      act(c) { const t = c.t; hallAmb(t);
        const zA = lerp(-4.2, 0.6, sstep(39.6, 41.9, t)), zB = lerp(-5.4, -0.6, sstep(39.7, 41.9, t));
        wheelie(crew[12], wcA, t, -0.55, zA, 0.46 * sstep(39.9, 40.2, t) + 0.07 * Math.sin(t * 6.3));
        wheelie(crew[13], wcB, t, 0.6, zB, 0.42 * sstep(40.3, 40.6, t) + 0.08 * Math.sin(t * 5.1 + 1));
        crowd(t, [[crew[6], -1.8, -5.3, { sit: 1, y: seatY(crew[6], 0.45), yaw: PI / 2 }], [crew[8], -1.75, -4.5, { sit: 1, y: seatY(crew[8], 0.45), yaw: PI / 2 }]], { set: 'hall', mood: 'cheer', t0: 40.0, target: W3('hall', 0, 1, -3) });
        c.focus = headW(crew[12]); } },
    // Bill Paxton, one of your actors, looks around him (an orbit; the conga and a wheelie behind him)
    pax: { set: 'hall', cap: 0.74,
      cam: S.cams('hall', [S.orbit([0.6, 1.5, -3.5], S.ms([0.6, 1.55, -3.5], { yaw: 0.3, sx: 0.46 }), -0.6, { ease: 'io' })]),
      act(c) { const t = c.t; hallAmb(t); congaLine(t, 41.8, -6.5, 1.0, -1, -1.1);
        wheelie(crew[12], wcA, t, 1.4, lerp(-5.6, -8.0, sstep(41.8, 44.9, t)), 0.32 + 0.07 * Math.sin(t * 6.3), PI);
        guy(act, t, 'hall', 0.6, -3.5, { yaw: [[41.8, 0.4], [43.5, -0.5, { dur: 0.6 }], [44.4, 0.2, { dur: 0.5 }]], expr: [[41.8, 'neutral'], [43.6, 'bored']],
          at: [[41.8, W3('hall', 0.2, 1.4, -0.5)], [43.45, W3('hall', -1.1, 1.0, -7)], [44.3, 'cam']], pose: 'idle' });
        crossArms(act, sstep(42.4, 42.9, t)); c.focus = headW(act); } },
    // «This is a madhouse»
    pax2: { set: 'hall', cap: 0.74,
      cam: S.cams('hall', [S.push(null, S.mcu([0.6, 1.55, -3.5], { yaw: 0.15, sx: 0.5 }), 0.88)]),
      act(c) { const t = c.t; hallAmb(t); congaLine(t, 41.8, -6.5, 1.0, -1, -1.1);
        guy(act, t, 'hall', 0.6, -3.5, { yaw: 0.2, expr: 'smirk', mouth: 'voice', at: 'cam', react: [45.6, 'shake'], browLift: 6 });
        crossArms(act, 1); c.focus = headW(act); } },
    // and he walks out
    pax3: { set: 'hall', cap: 0.74,
      cam: S.cams('hall', [S.move(PL([0.0, 1.55, -5.6], [1.0, 1.25, -10.6], 44), PL([0.15, 1.55, -6.3], [1.0, 1.25, -10.8], 42))]),
      act(c) { const t = c.t; hallAmb(t);
        const W = walkPath(t, [[46.57, 0.7, -7.9], [46.6, 0.7, -7.9], [47.45, 1.0, -10.35]]);
        guy(act, t, 'hall', null, null, { walk: W, expr: 'bored', at: null });
        if (t > 46.95) reach(act, -1, W3('hall', 1.5, 1.0, -10.75 + 0.5 * exitOpen(t)));
        c.focus = headW(act); } },
    // and you, as you told it yourself: on the edge of a gurney, then someone jabs a pen into your face
    pen: { set: 'er', cap: 0.74,
      cam: S.cams('er', [{ t1: 49.64, ...S.orbit([1.4, 1.75, -2.55], S.ms([1.4, 1.85, -2.6], { yaw: -0.35, sx: 0.48 }), 0.3, { ease: 'io' }) },
        { cut: true, ...S.push(null, S.aim([1.78, 1.75, -2.33], { r: 230, yaw: -0.65, pitch: -0.1, fov: 50, sx: 0.5, sy: 0.46 }), 0.88) }]),
      act(c) { const t = c.t; erAmb(t); erDoorsOpen(t, 0);
        const jab = sstep(49.9, 50.12, t) * (1 - sstep(50.3, 50.6, t)), hit = t > 50.12;
        guy(you, t, 'er', 1.4, -2.62, { yaw: 0, sit: 1, y: seatY(you, 0.93), expr: [[47.6, 'dizzy'], [48.4, 'happy'], [50.1, 'shock'], [50.6, 'dizzy']], mouth: t < 49.64 ? 'babble' : 0,
          headRoll: 0.15 * Math.sin(t * 1.7) - (hit ? 0.25 * Math.exp(-(t - 50.12) * 4) : 0), react: [50.12, 'flinch'], at: t > 49.7 ? headW(crew[10]) : null });
        you.legs.forEach((L, i) => { L.knee.rotation.x = 1.5 + 0.25 * Math.sin(t * 4 + i * 2.2); });
        guy(crew[7], t, 'er', 3.7, -2.62, { yaw: -0.3, sit: 1, y: seatY(crew[7], 0.93), expr: 'happy', mouth: 'babble', react: [48.3, 'laugh', { dur: 1.4 }] });
        if (t > 49.4) { const W = walkPath(t, [[49.5, 3.6, -0.9], [49.95, 2.15, -2.05], [50.5, 2.15, -2.05], [51.88, 2.9, -0.6]], { face: [1.4, -2.6] });
          guy(crew[10], t, 'er', null, null, { walk: W, expr: [[49.4, 'smirk'], [50.2, 'happy']], at: headW(you), mouth: t > 50.3 ? 0.5 : 0 });
          const cheek = front(you, 0.26, -0.29, -0.08), rest = front(crew[10], 0.42, 0.25, -0.6), tip = rest.clone().lerp(cheek, jab);
          reach(crew[10], -1, tip.clone().add(V(0.08, 0, 0))); place(penP, tip.clone().add(V(0.07, 0, 0)), 0, { rz: -PI / 2 + 0.2 }); }
        if (t > 50.12 && t < 50.5) { const u = (t - 50.12) / 0.38; spr('zas', front(you, 0.35, -0.5, 0.15), 0.42 * Math.sin(Math.min(1, u * 2) * PI / 2) * (1 - u * 0.4)); spr('impact', front(you, 0.27, -0.3, -0.08), 0.3 * (1 - u)); c.shake = 0.02 * (1 - u); }
        markG.visible = t > 50.14; c.focus = headW(you); } },
    // you, bleeding... laugh
    pen2: { set: 'er', cap: 0.74,
      cam: S.cams('er', [S.push(null, S.cu([1.4, 1.89, -2.62], { yaw: 0.42, sx: 0.48 }), 0.9)]),
      act(c) { const t = c.t; erAmb(t); erDoorsOpen(t, 0);
        guy(you, t, 'er', 1.4, -2.62, { yaw: 0.1, sit: 1, y: seatY(you, 0.93), expr: [[51.88, 'dizzy'], [53.3, 'happy']], react: [53.42, 'laugh', { dur: 1.3 }], at: 'cam', headRoll: 0.1 * Math.sin(t * 1.5) });
        markG.visible = true; const dr = clamp01((t - 52.2) / 1.2); spr('sweat', front(you, 0.33, -0.27, -0.14 - 0.12 * dr), 0.05 * sstep(52.2, 52.4, t), { col: '#d8222a' });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- the lab and the police
    // weeks later, the analysis: the technician turns from the bench with the envelope and brings it to the desk
    lab: { set: 'lab', cap: 0.74,
      cam: S.cams('lab', [S.move(PL([1.45, 1.55, 2.15], [0.05, 1.3, -1.3], 50), PL([1.15, 1.5, 1.8], [0.1, 1.28, -1.0], 48))]),
      act(c) { const t = c.t;
        const W = walkPath(t, [[54.52, 0.45, -1.55], [54.95, 0.45, -1.55], [55.9, 0.3, -0.42]], { face: [0.3, 2] });
        guy(tech, t, 'lab', null, null, { walk: W, expr: 'neutral', at: t > 55.6 ? W3('lab', REP[0], REP[1], REP[2]) : null, headPitch: t > 55.7 ? 0.25 : 0 });
        const down = sstep(56.05, 56.4, t);
        if (down < 1) P.holdIn(tech, envP, -1, { f: 0.4 + 0.15 * down, r: 0.15, dy: -0.6 - 0.12 * down }); else place(envP, W3('lab', 0.62, 0.81, 0.32), 0.3, { rx: -PI / 2 });
        c.focus = headW(tech); } },
    // the soup had PCP: the stamp comes down on the report; then the technician holds up the vial
    lab2: { set: 'lab', cap: 0.74,
      cam: S.cams('lab', [{ t1: 58.6, ...S.push(null, PL([0.2, 1.72, 0.78], [0.2, 0.805, 0.4], 38), 0.85) },
        { cut: true, ...S.push(null, S.mcu([0.3, 1.55, -0.42], { yaw: -0.3, sx: 0.46, fov: 48 }), 0.9) }]),
      act(c) { const t = c.t;
        guy(tech, t, 'lab', 0.3, -0.42, { yaw: 0, expr: [[56.5, 'neutral'], [58.0, 'shock']], react: [58.62, 'take', { dur: 1.4 }], headPitch: t < 58.6 ? 0.35 : 0, at: t > 58.6 ? vialP.position.clone() : null });
        place(envP, W3('lab', 0.62, 0.81, 0.32), 0.3, { rx: -PI / 2 });
        const dn = sstep(57.38, 57.6, t) * (1 - sstep(57.75, 58.0, t)), sy = 0.805 + 0.03 + 0.32 * (1 - dn);
        if (t < 58.6) { const sp = W3('lab', REP[0] + 0.02, sy, REP[2] + 0.05); place(stampP, sp, 0); reach(tech, -1, sp.clone().add(V(0, 0.16, 0))); }
        if (t > 57.6 && t < 57.95) { const u = (t - 57.6) / 0.35; c.shake = 0.018 * (1 - u); spr('impact', W3('lab', REP[0], 0.84, REP[2]), 0.32 * (1 - u)); }
        if (t > 58.6) { P.holdIn(tech, vialP, -1, { f: 0.42, r: 0.3, dy: 0.02, toFace: true }); for (let i = 0; i < 4; i++) { const ph = (t * 1.3 + i * 0.25) % 1; spr('spark', vialP.position.clone().add(V(Math.cos(i * 2.1 + t) * 0.08, 0.06 + ph * 0.12, Math.sin(i * 2.1 + t) * 0.05)), 0.07 * Math.sin(ph * PI), { add: true, col: '#fff6c8' }); } }
        c.focus = t < 58.6 ? W3('lab', REP[0], REP[1], REP[2]) : headW(tech); } },
    // the Halifax police investigate: the detective writes at his desk at night, through the blinds
    police: { set: 'police', cap: 0.74, fg: { kind: 'jamb', side: 'left' },
      cam: S.cams('police', [S.push(null, PL([0.3, 1.75, 1.25], [0.0, 1.15, -1.05], 44), 0.9)]),
      act(c) { const t = c.t; polAmb(t);
        guy(det, t, 'police', PDESK[0], -1.25, { yaw: 0, sit: 1, y: seatY(det, 0.52), expr: 'neutral', look: [0, -0.5] });
        const w = W3('police', 0.08 + 0.05 * Math.sin(t * 9), 0.83, -0.42 + 0.02 * Math.sin(t * 4.3));
        reach(det, -1, w); place(penP, w.clone().add(V(0, 0.06, 0)), 0, { rx: 0.4 });
        c.focus = headW(det); } },
    // ... but the shoot has already gone to Mexico: the route draws itself on the map
    police2: { set: 'police', cap: 0.74,
      cam: S.cams('police', [S.move(PL([0.9, 1.55, -0.55], [1.25, 1.62, -2.46], 42), PL([1.05, 1.58, -0.85], [1.15, 1.6, -2.46], 40))]),
      act(c) { const t = c.t; polAmb(t);
        c.focus = W3('police', MAP[0], MAP[1], MAP[2]); } },
    // ... and almost all the witnesses with it: the photos peel off the board and fly towards the map
    police3: { set: 'police', cap: 0.74,
      cam: S.cams('police', [S.move(PL([0.6, 1.75, -0.3], [-1.3, 1.5, -2.45], 44), PL([0.45, 1.75, -0.5], [-1.25, 1.5, -2.45], 42))]),
      act(c) { const t = c.t; polAmb(t);
        guy(det, t, 'police', -1.05, -1.65, { yaw: PI - 0.25, expr: [[63.8, 'neutral'], [64.9, 'shock'], [65.4, 'bored']], at: [[63.8, W3('police', -1.3, 1.65, -2.45)], [64.95, W3('police', 1.3, 1.6, -2.45)]], react: [64.85, 'take', { dur: 0.9 }] });
        scratchHead(det, t, sstep(65.3, 65.6, t), 1);
        photos.forEach((ph, i) => { const t0 = 64.8 + i * 0.09, u = clamp01((t - t0) / 0.9), [x, y, rz] = ph.userData.home;
          ph.position.set(x + 2.6 * u * u, y + 0.25 * Math.sin(u * PI) - 0.1 * u, 0.03 + 0.25 * Math.sin(u * PI)); ph.rotation.set(0.6 * Math.sin(u * 7), 0, rz + u * (i % 2 ? 5 : -5)); ph.scale.setScalar(1 - 0.85 * sstep(0.7, 1, u)); ph.visible = u < 1; });
        c.focus = headW(det); } },
    // 1999: they close the case (the stamp)
    closed: { set: 'police', cap: 0.74,
      cam: S.cams('police', [S.push(null, PL([0.05, 1.75, -0.05], [0.05, 0.8, -0.5], 40), 0.88)]),
      act(c) { const t = c.t; polAmb(t);
        guy(det, t, 'police', PDESK[0], -1.25, { yaw: 0, sit: 1, y: seatY(det, 0.52), expr: 'neutral', headPitch: 0.35 });
        place(folderP, W3('police', 0.05, 0.795, -0.46), 0, { rx: -PI / 2 });
        const dn = sstep(66.55, 66.76, t) * (1 - sstep(66.95, 67.25, t)), sp = W3('police', 0.08, 0.83 + 0.34 * (1 - dn), -0.42);
        place(stampP, sp, 0); reach(det, -1, sp.clone().add(V(0, 0.16, 0)));
        if (t > 66.76 && t < 67.1) { const u = (t - 66.76) / 0.34; c.shake = 0.02 * (1 - u); spr('impact', W3('police', 0.05, 0.84, -0.44), 0.36 * (1 - u)); }
        c.focus = W3('police', 0.05, 0.8, -0.46); } },
    // no charges, no culprit: the folder goes in the drawer, which slams, and the light goes out
    closed2: { set: 'police', cap: 0.74,
      cam: S.cams('police', [S.push(null, PL([-0.2, 1.6, 1.4], [2.3, 1.25, -1.6], 46), 0.9)]),
      act(c) { const t = c.t; polAmb(t, sstep(70.22, 70.3, t));
        const op = sstep(68.85, 69.15, t) * (1 - sstep(69.75, 69.9, t)), dr = cabG.userData.drawer; dr.position.z = 0.3 + 0.3 * op;
        guy(det, t, 'police', 2.35, -1.05, { yaw: [[68.79, PI], [70.0, PI / 2 + 0.3, { dur: 0.3 }]], expr: [[68.79, 'neutral'], [69.95, 'bored']], at: t < 69.9 ? W3('police', 2.45, 0.85, -1.6) : W3('police', 2.95, 1.3, -1.6) });
        cabG.updateMatrixWorld(true); const inD = dr.localToWorld(V(0, 0.05, -0.2)), u = sstep(69.15, 69.6, t);
        if (t < 69.65) { const h = W3('police', 2.4, 1.0, -0.75).lerp(inD, u); place(folderP, h, PI, { rx: -0.4 * (1 - u) - PI / 2 * u }); reach(det, -1, h.clone().add(V(0, 0.05, 0.08))); }
        else if (t < 69.95) reach(det, -1, dr.localToWorld(V(0, 0.04, 0.06)));
        if (t > 70.05) reach(det, 1, W3('police', 2.95, 1.3, -1.55));
        if (t > 69.9 && t < 70.15) { const k = (t - 69.9) / 0.25; c.shake = 0.015 * (1 - k); spr('impact', dr.localToWorld(V(0.2, 0.1, 0.06)), 0.3 * (1 - k)); }
        c.focus = headW(det); } },
    // ---------------------------------------------------------------- the premiere, the record, the Oscars
    // December 1997: a crane from the queue in the snow up to the marquee
    cinema: { set: 'cinema', cap: 0.88,
      cam: S.path('cinema', [{ t: 70.84, ...PL([2.3, 1.3, 3.7], [-0.7, 1.5, 1.0], 44) }, { t: 72.5, ...PL([1.3, 2.6, 6.4], [-0.3, 2.7, -0.5], 48) }, { t: 74.44, ...PL([0.0, 3.0, 9.4], [0.0, 4.3, -1.7], 50) }]),
      act(c) { const t = c.t; cinAmb(t); queue(t); c.focus = t < 72.4 ? headW(pub[3]) : W3('cinema', 0, 4.6, -1.7); } },
    // the first film to pass a thousand million dollars: the board rolls up, then the crowd cheers
    record: { set: 'cinema', cap: 0.74,
      cam: S.cams('cinema', [{ t1: 76.62, ...S.move(PL([2.47, 2.85, 7.65], [6.6, 2.9, -0.9], 44), PL([2.9, 2.85, 6.8], [6.6, 2.9, -0.9], 44), { ease: 'io' }) },
        { cut: true, ...S.handheld(S.move(PL([0.3, 1.35, 5.4], [0.0, 1.55, 1.4], 46), PL([0.25, 1.3, 5.0], [0.0, 1.55, 1.4], 46)), 'operator', 5) }]),
      act(c) { const t = c.t; cinAmb(t);
        if (t > 76.45 && t < 76.62) { c.flash = 0.25 * (1 - (t - 76.45) / 0.17); for (let i = 0; i < 6; i++) spr('spark', W3('cinema', 6.6 + Math.cos(i) * 1.4, 2.9 + Math.sin(i * 2) * 0.6, -0.8), 0.3, { add: true, col: '#ffe08a' }); }
        if (t < 76.62) queue(t);
        else { crowd(t, CHEER.map(([x, z], i) => [pub[i], x, z]), { set: 'cinema', mood: 'cheer', t0: 76.62, spread: 0.2, face: [0.3, 6] }); confetti(t, W3('cinema', 0, 3.2, 1.7), 76.62); }
        c.focus = t < 76.62 ? W3('cinema', 6.6, 2.9, -0.9) : headW(pub[5]); } },
    // and eleven Oscars: a slow track along the statuettes, which light up one after another
    oscar: { set: 'gala', cap: 0.74,
      cam: S.cams('gala', [S.move(PL([-0.85, 2.38, 0.3], [-3.6, 2.05, -1.0], 40), PL([-1.25, 2.32, 0.62], [-4.0, 2.05, -1.0], 40), { ease: 'io' })]),
      act(c) { const t = c.t; galaAmb(t);
        statues.forEach((s, i) => { const t0 = 77.86 + (10 - i) * 0.055; if (t > t0 && t < t0 + 0.6) { const u = (t - t0) / 0.6; spr('spark', W3('gala', s.position.x, s.position.y + 0.42, s.position.z + 0.05), 0.24 * Math.sin(u * PI), { add: true, col: '#fff0b0', rot: u * 3 }); } });
        c.focus = W3('gala', -3.0, 2.1, -1.0); } },
    // and the man who laughed, bleeding, in the ER goes up to collect the one for best director
    podium: { set: 'gala', cap: 0.74,
      cam: S.cams('gala', [{ t1: 81.56, ...S.move(PL([-3.5, 2.8, 6.5], [2.4, 1.6, 2.0], 42), PL([-3.2, 2.7, 6.0], [1.6, 1.65, 1.6], 40)) },
        { cut: true, ...S.push(null, S.mcu([-0.6, STAGE + 1.55, -0.05], { yaw: 0.8, pitch: 0.06, sx: 0.42 }), 0.9) }]),
      act(c) { const t = c.t; galaAmb(t);
        crowd(t, GALA_SEATS.map((x, i) => [gala[i], x, 4.6, { sit: 1, y: seatY(gala[i], 0.47), yaw: PI }]), { set: 'gala', mood: 'clap', t0: 79.2, spread: 0.3 });
        if (t < 81.56) { const W = walkPath(t, [[79.24, 4.2, 3.35], [80.25, 4.2, 2.0], [81.56, 1.0, 0.45]]);
          guy(youG, t, 'gala', null, null, { walk: W, y: stairY(W.z), expr: 'happy', mouth: 0.3, at: null });
          light(W3('gala', W.x, 4.5, W.z + 0.5), '#fff2d8', 5, 9, 1.4);
          for (let i = 0; i < 4; i++) { const tf = 79.4 + i * 0.55 + hash(i, 61) * 0.3; if (t > tf && t < tf + 0.12) spr('flash', W3('gala', -4 + hash(i, 62) * 8, 1.5 + hash(i, 63), 5 + hash(i, 64) * 3), 0.6, { add: true }); } }
        else { guy(youG, t, 'gala', -0.6, -0.05, { yaw: 0.1, y: STAGE, expr: 'happy', mouth: t > 82.4 ? 'babble' : 0.2, at: t < 82.2 ? headW(host) : 'cam', react: [83.24, 'fist', { dur: 2 }] });
          guy(host, t, 'gala', 0.35, 0.05, { y: STAGE, face: [-0.6, -0.05], expr: 'happy', mouth: t < 81.9 ? 'babble' : 0, react: [82.2, 'clap', { dur: 9 }] });
          const g = sstep(81.75, 82.1, t);
          if (g < 1) { const a = P.holdIn(host, statP, -1, { f: 0.4 + 0.25 * g, r: 0.2, dy: -0.5 }); if (g > 0) { statP.position.lerp(front(youG, 0.45, 0.15, -0.5), g); reach(youG, -1, statP.position.clone()); } }
          else { const up = sstep(83.1, 83.4, t); const q = front(youG, 0.42 - 0.12 * up, 0.2 + 0.05 * up, -0.5 + 0.85 * up); place(statP, q, youG.root.rotation.y); reach(youG, -1, q.clone().add(V(0, -0.05, 0)), { toFace: up > 0.3 }); }
          if (t > 83.24 && t < 83.8) for (let i = 0; i < 5; i++) { const u = ((t - 83.24) * 1.6 + i * 0.2) % 1; spr('spark', statP.position.clone().add(V(Math.cos(i * 1.3) * 0.15, 0.2 + u * 0.2, Math.sin(i * 1.3) * 0.1)), 0.1 * Math.sin(u * PI), { add: true, col: '#ffe8a0' }); }
          light(W3('gala', -0.6, 4.2, 0.8), '#fff2d8', 2.5, 8, 1.4); }
        c.focus = t < 81.56 ? headW(youG) : headW(youG); } },
    // ---------------------------------------------------------------- the end
    // and who put the powder in the pot? The empty catering at night; a glint on the pot
    end: { set: 'dock', cap: 0.74,
      cam: S.cams('dock', [S.push(null, PL([-1.7, 1.6, 3.7], [0.45, 1.2, -1.15], 38), 0.72)]),
      act(c) { const t = c.t; dockAmb(t, { flicker: true, hmi: false, steamS: 0.9 });
        if (t > 84.62 && t < 85.1) { const u = (t - 84.62) / 0.48; spr('spark', W3('dock', POT[0] + 0.12, POT[1] + 0.46, POT[2] + 0.2), 0.3 * Math.sin(u * PI), { add: true, col: '#ffffff', rot: u * 2 }); }
        c.focus = W3('dock', ...potT); } },
    // almost thirty years later... nobody knows: a figure in the fog walks off; a crane up over the harbour
    end2: { set: 'dock', cap: 0.74,
      cam: S.cams('dock', [{ t1: 88.36, ...S.move(PL([-0.35, 1.5, 0.35], [2.6, 1.3, -3.9], 40), PL([-0.3, 1.48, 0.15], [2.7, 1.3, -3.9], 38)) },
        { cut: true, ...S.move(PL([-2.5, 1.6, 4.0], [-3.0, 2.0, 12.0], 42), PL([-1.0, 7.0, -2.0], [-3.0, 1.5, 14.0], 46), { ease: 'io' }) }]),
      act(c) { const t = c.t; dockAmb(t, { flicker: true, hmi: false, steamS: 0.9 });
        if (t < 88.36) { const W = walkPath(t, [[86.09, 5.4, -6.6], [86.9, 5.4, -6.6], [88.36, 6.6, -9.0]], { yaw0: yawTo(5.4, -6.6, 6.6, -9.0) });
          guy(shadow, t, 'dock', null, null, { walk: W, expr: 'smirk' }); }
        c.focus = t < 87.0 ? W3('dock', ...potT) : t < 88.36 ? headW(shadow) : W3('dock', 0, 1, 0); } },
  };

  // ================================================================ sets
  const { sky: NSKY, ...NIGHT } = RIG.night({ practical: '#ffb060', fog: ['#0e1628', 12, 120] });
  const { sky: CSKY, ...CNIGHT } = RIG.night({ practical: '#ffd090', fog: ['#1c2438', 14, 90], exposure: 1.16 });
  const { sky: _gs, ...GNIGHT } = RIG.night({ moon: false, practical: '#ffd8a0', fog: ['#120a14', 10, 60], bg: '#120a14', hemi: ['#6a4a6a', '#140a10', 0.45], rim: ['#ffe0b0', 1.2, 'cam', 1] });
  const CLINIC = { ...RIG.interior({ az: 30, el: 60 }), fog: ['#dfe8ea', 9, 42], bg: '#c8d4d8', hemi: ['#f4fbff', '#8a9a98', 0.78], sun: ['#f4fbff', 1.8, RIG.dir(30, 60)], warm: -0.15, sat: 1.02 };
  const sets = {
    dock: { group: G.dock, env: NIGHT, apply: nightSky(NSKY, true) },
    er: { group: G.er, env: CLINIC, apply: indoor },
    hall: { group: G.hall, env: CLINIC, apply: indoor },
    lab: { group: G.lab, env: RIG.interior({ window: labRoom.window, warm: 0.25 }), apply: indoor },
    police: { group: G.police, env: RIG.interior({ window: polRoom.window, night: true, practical: '#ffc070' }), apply: indoor },
    cinema: { group: G.cinema, env: CNIGHT, apply: nightSky(CSKY, false) },
    gala: { group: G.gala, env: GNIGHT, apply: indoor },
  };
  { const sw = box(0.02, 0.12, 0.08, '#e8e4d8', 2.98, 1.3, -1.55, 0.002); G.police.add(sw); }

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { O, you, youG, cook, shadow, dop, act, nurse, tech, det, host, crew, pub, gala },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      nSpr = 0; nLight = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); s.scale.set(1, 1, 1); }
      for (const L of LIGHTS) L.intensity = 0;
      for (const p of props) { p.visible = false; p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      for (const c of everyone) { c.root.rotation.order = 'XYZ'; c.root.rotation.set(0, c.root.rotation.y, 0); c.torso.rotation.x = 0; c.headMesh.material.color.set(c.p.skin); }
      for (const s of spoons) s.visible = false; markG.visible = false;
      clapP.userData.stick.rotation.z = 0.5;
      erDoors.userData.leaves.forEach((L) => { L.rotation.y = 0; });
      exitLeaf.rotation.y = -1.5 * exitOpen(t);
      cabG.userData.drawer.position.z = 0.3;
      photos.forEach((ph) => { const [x, y, rz] = ph.userData.home; ph.position.set(x, y, 0.03); ph.rotation.set(0, 0, rz); ph.scale.setScalar(1); ph.visible = true; });
      deskLamp.light.intensity = 1.1; deskLamp.bulb.visible = true;
      // the snow is a pure function of t
      { const a = snow.geometry.attributes.position, b = snow.userData.base; for (let i = 0; i < a.count; i++) { const sp = 0.45 + 0.5 * hash(i, 5);
        a.array[i * 3] = b[i * 3] + 0.25 * Math.sin(t * 0.6 + i); a.array[i * 3 + 1] = (((b[i * 3 + 1] - t * sp) % 12) + 12) % 12; } a.needsUpdate = true; }
      // the dynamic boards: drawn from t
      const rk = t > 57.6 ? 1 : 0; repD.draw(rk, reportDraw(rk));
      const fk = t > 66.76 ? 1 : 0; folD.draw(fk, folderDraw(fk));
      const mk2 = Math.round(50 * sstep(62.05, 63.12, t)) / 50; mapD.draw(mk2, mapDraw(mk2));
      const ck = clamp01((t - 74.6) / (76.45 - 74.6)), cv = t >= 76.45 ? 1000 : t < 74.6 ? 0 : Math.floor(1000 * ck * ck * (3 - 2 * ck) * 0.999); cntD.draw(cv, counterDraw(cv));
    },
  };
}
