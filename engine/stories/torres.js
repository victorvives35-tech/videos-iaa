// "La patada de Las dos torres" (2002). Sets, cast, shots and cards for videos/torres.txt. In the scene of the burnt pyre at
// the edge of the forest (shot at Mavora Lakes, Southland, New Zealand) the actor playing the ranger believes his two small
// friends are dead, kicks a helmet and drops to his knees screaming. As the story is usually told, the director wanted the
// helmet to fly towards the camera, it was repeated several times and in one take he broke two toes: the scream is half
// acting, half real pain, and that take is the one in the film. In the night battle at the wall a sword chipped a tooth; he
// asked for glue to keep shooting and was sent to the dentist. He kept the sword and, twenty years later, used it in his
// own western. In the story, the two small friends were alive.
// Told in the second person (you are the actor). Nothing from the film is shown: no costume, no creature, no music, no
// likeness, no logo. Generic toon people: a ranger with a cape, a blond archer, a short red-bearded warrior, a director
// with a beard, glasses and shorts, a film crew of 1999-2000, extras with generic monster masks. Sets: the lake and the
// golden tussock under the mountains with the film camp, the forest edge with the smoking pyre and the crew, an editing
// room in 2002 and a cinema, the night battle set with artificial rain and torches, a dentist's surgery and a western town.
// Built on the new engine (people.js, shot.js, rig.js, cine).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as K from '../kit.js';
import * as WR from '../war.js';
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
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 20) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, { cast: false }); m.position.set(x, y, z); return m; };
const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, typeof col === 'string' ? toonMat(col) : col); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m; };
const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006) => { const m = mesh(new THREE.SphereGeometry(r, 16, 12), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const FONT = '"DejaVu Sans", sans-serif', SERIF = '"DejaVu Serif", serif', MONO = '"DejaVu Sans Mono", monospace';
const PI = Math.PI;

// ---------------------------------------------------------------- palettes
const pal = (o) => ({ skin: '#f2e2d0', glove: '#f0dcc8', boot: '#2a2420', outfit: 'shirt', button: '#efe8dc', blush: '#e8a0a0', ...o, skirtLen: o.skirt ? (o.skirtLen || 0.4) : undefined });
const hoodie = (top, top2, o = {}) => ({ skin: o.skin || '#f2e2d0', top, top2, glove: o.glove || '#f0dcc8', boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: null, glasses: o.glasses, blush: '#f09090', mustache: o.mustache, shortBeard: o.shortBeard });
const YSK = '#f0d6bc';
// you: a generic ranger (dark hair to the shoulders, a few days' beard, a green-brown cape, leather, boots); twenty years
// later: grey hair, a cowboy hat, a long coat. Your friends: a blond archer and a short warrior with a red beard (generic).
const PAL = {
  you: pal({ skin: YSK, top: '#5e4a36', top2: '#3a3024', glove: '#ecd0b4', boot: '#3a2a1e', outfit: 'tunic', bob: '#4a3222', skirt: '#4c4a38', skirtLen: 0.34, skirtFlare: 0.4, cuffs: '#3a2a1e', blush: '#e0a088' }),
  youOld: pal({ skin: YSK, top: '#7a5a3c', top2: '#3a3430', glove: '#ecd0b4', boot: '#4a3020', button: '#2a2016', mop: '#c8c6c0', shortBeard: '#d8d6d0', hatStyle: 'ranger', hat: '#8a6a44', hatTrim: '#3a2a1e', skirt: '#6a5038', skirtLen: 0.55, skirtFlare: 0.42 }),
  archer: pal({ skin: '#f4e2d0', top: '#6a7486', top2: '#465060', outfit: 'tunic', bob: '#ead48e', skirt: '#525e70', skirtLen: 0.32, cuffs: '#6a5a44', boot: '#5a4632', glove: '#f2dfcc' }),
  warrior: pal({ skin: '#f2d8c0', top: '#7a3a2a', top2: '#4a2a1e', outfit: 'tunic', mop: '#c4602a', beard: '#d0682c', skirt: '#5a3a2a', skirtLen: 0.28, cuffs: '#6a6a72', boot: '#3a2a1e', glove: '#f0d4bc' }),
  director: pal({ top: '#4a5a7a', top2: '#2e3644', mop: '#4a3424', shortBeard: '#4a3424', glasses: '#2a2a2a', boot: '#6a5a4a', button: '#e8e4dc' }),
  dentist: pal({ top: '#f6f6f2', top2: '#d8e4e8', mop: '#8a8a8a', glasses: '#3a4a5a', button: '#b8c8d0', boot: '#e8e8e8' }),
  makeup: hoodie('#e8c040', '#3a3a44', { bob: '#7a3a22' }),
  editor: hoodie('#3a3a4a', '#2a2a30', { mop: '#1a1410', glasses: '#2a2a2a' }),
  extra: pal({ skin: '#8a927a', top: '#3e3832', top2: '#2a2622', outfit: 'tunic', skirt: '#4a3c30', skirtLen: 0.32, glove: '#3a3026', boot: '#2a221c', cuffs: '#5a5a5e' }),
  hob1: pal({ skin: '#f6dcc4', top: '#c8a060', top2: '#6a4a2a', button: '#c8a040', mop: '#5a3a22', boot: '#f0d0b0', glove: '#f6dcc4' }),
  hob2: pal({ skin: '#f6dcc4', top: '#8a5a3a', top2: '#4a3a2a', button: '#e8d8b0', mop: '#c8964a', boot: '#f0d0b0', glove: '#f6dcc4' }),
};
// the crew on location in 1999-2000: fleeces, beanies, caps
const CREW = [
  hoodie('#2a3a5a', '#2a2a32', { style: 'beanie', hat: '#c8322a', trim: '#8a2a1e', mop: '#3a2a1e' }),
  pal({ top: '#a83a3a', top2: '#3a4660', mop: '#3a2a1e', hatStyle: 'cap', hat: '#2a2a30', hatTrim: '#1a1a20' }),
  hoodie('#3a6a4a', '#3a3a44', { mop: '#c8903a', shortBeard: '#c8903a' }),
  pal({ top: '#8a7a5a', top2: '#3a4660', mop: '#8a8a8a', mustache: '#8a8a8a', glasses: '#2a2a2a' }),
  hoodie('#c8a040', '#3a3a44', { mop: '#1a1410', style: 'cap', hat: '#a83a3a', trim: '#7a2a2a' }),
  pal({ top: '#5a6a8a', top2: '#2e2e38', bob: '#2a1e14', button: '#e8e4dc' }),
];
// a cinema audience in 2002
const AUD = [
  hoodie('#c83a5a', '#3a3a44', { bob: '#3a2414' }), pal({ top: '#3a7a7a', top2: '#2a2a32', mop: '#8a6a3a', glasses: '#2a2a2a' }), hoodie('#5a5aa8', '#2a2a32', { mop: '#1a1410' }),
  pal({ top: '#d8a040', top2: '#3a3a44', bob: '#c8903a' }), hoodie('#4a8a4a', '#2a2a32', { mop: '#5a3a24', style: 'cap', hat: '#2a2a30', trim: '#1a1a20' }), pal({ top: '#8a3a3a', top2: '#2a2a32', mop: '#a8a8a8', mustache: '#a8a8a8' }),
];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.red { background: #ff5a4a; color: #fff; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 104px; -webkit-text-stroke-width: 18px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 52px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 100px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 19px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 14px; font-size: 66px; color: #ffd43b; letter-spacing: -1px; -webkit-text-stroke-width: 14px; }
.sc.toes { text-align: center; }
.sc.toes svg { display: block; margin: 0 auto; filter: drop-shadow(0 10px 0 rgba(0,0,0,.35)); }
.sc.toes small { display: inline-block; font: 900 62px/1.05 'Inter Display'; color: #fff; background: #ff5a4a; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 6px; transform: rotate(-2deg); }
`;
// a foot seen from above, two small toes broken (red, cracked)
const FOOT = `<svg width="430" height="330" viewBox="0 0 430 330"><g stroke="#111" stroke-width="9" stroke-linejoin="round">
<path d="M150 318 C 70 300 62 210 92 150 C 112 108 150 100 196 102 C 262 104 330 120 344 176 C 360 238 300 316 150 318 Z" fill="#f6d8bc"/>
<ellipse cx="118" cy="86" rx="40" ry="46" fill="#f6d8bc"/><ellipse cx="184" cy="62" rx="28" ry="33" fill="#f6d8bc"/><ellipse cx="236" cy="64" rx="25" ry="30" fill="#f6d8bc"/>
<ellipse cx="282" cy="82" rx="23" ry="27" fill="#ff5a4a"/><ellipse cx="320" cy="112" rx="21" ry="24" fill="#ff5a4a"/></g>
<g stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"><path d="M270 70 L 284 82 L 274 92 L 290 100"/><path d="M310 102 L 324 112 L 314 122 L 328 128"/></g>
<g fill="#ffd43b" stroke="#111" stroke-width="6"><path d="M352 52 l10 22 24 2 -18 16 6 24 -22 -12 -22 12 6 -24 -18 -16 24 -2z"/><path d="M380 150 l7 15 16 1 -12 11 4 16 -15 -8 -15 8 4 -16 -12 -11 16 -1z"/></g></svg>`;
const CARDS = {
  hook: { html: `<i class="red">LAS DOS TORRES</i><b class="sm">EL GRITO</b>`, cls: 'loc', style: 'left:56px; top:96px', anim: 'slam', rot: -4, dur: 2.6 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">VIGGO MORTENSEN<b>«LA PATADA DE LAS DOS TORRES»</b></div>`, cls: 'title', style: 'left:0; top:90px; width:1080px', anim: 'pop', delay: 0.05 },
  toes: { html: `${FOOT}<small>¡DOS DEDOS ROTOS!</small>`, cls: 'toes', style: 'left:0; top:70px; width:1080px', anim: 'drop', delay: 0.1, rot: -2 },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
const signDraw = (s, bg, fg, sub, font = SERIF) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = Math.max(4, H * 0.05); c.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12);
  for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(0,0,0,0.07)'; c.fillRect(0, H * (0.1 + i * 0.16), W, 2); }
  letter(c, s, W / 2, sub ? H * 0.42 : H / 2 + 3, H * (sub ? 0.36 : 0.52), fg, font); if (sub) letter(c, sub, W / 2, H * 0.78, H * 0.18, fg, FONT, 700); };
const truckDraw = (label, col, sub = '') => (c, W, H) => { c.fillStyle = '#eceae4'; c.fillRect(0, 0, W, H); c.fillStyle = col; c.fillRect(0, H * 0.62, W, H * 0.1);
  for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(i * W / 6, 0, 2, H); }
  letter(c, label, W / 2, H * 0.36, H * 0.24, col); if (sub) letter(c, sub, W / 2, H * 0.86, H * 0.1, '#3a3a3a', FONT, 700); };
// the slate of the pyre scene (take n)
const slateDraw = (take) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(8, 8, W - 16, H - 16);
  c.beginPath(); c.moveTo(8, H * 0.36); c.lineTo(W - 8, H * 0.36); c.moveTo(8, H * 0.7); c.lineTo(W - 8, H * 0.7); c.moveTo(W / 3, H * 0.36); c.lineTo(W / 3, H * 0.7); c.moveTo(2 * W / 3, H * 0.36); c.lineTo(2 * W / 3, H * 0.7); c.stroke();
  letter(c, 'LA PIRA', W / 2, H * 0.2, H * 0.15, '#ffffff');
  letter(c, 'ESC.', W / 6, H * 0.44, H * 0.07, '#bbbbbb', FONT, 700); letter(c, '63', W / 6, H * 0.58, H * 0.14, '#ffffff');
  letter(c, 'TOMA', W / 2, H * 0.44, H * 0.07, '#bbbbbb', FONT, 700); letter(c, String(take), W / 2, H * 0.58, H * 0.15, '#ffd43b');
  letter(c, 'ROLLO', 5 * W / 6, H * 0.44, H * 0.07, '#bbbbbb', FONT, 700); letter(c, 'A12', 5 * W / 6, H * 0.58, H * 0.14, '#ffffff');
  letter(c, 'EXT. LINDERO · DÍA', W / 2, H * 0.84, H * 0.09, '#dddddd', FONT, 700); };
// the frozen frame of the scream (a generic toon drawing: the forest, smoke, a kneeling man with a cape, head back)
const screamDraw = (o = {}) => (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7a8482'); g.addColorStop(0.6, '#3a423a'); g.addColorStop(1, '#2a2a24'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#1e2a1e'; for (let i = 0; i < 10; i++) { c.beginPath(); c.arc(W * (i / 9), H * (0.22 + 0.06 * hash(i, 3)), H * (0.16 + 0.07 * hash(i, 4)), 0, 7); c.fill(); } c.fillRect(0, H * 0.25, W, H * 0.45);
  c.fillStyle = 'rgba(210,210,204,0.35)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(W * (0.62 + 0.25 * hash(i, 7)), H * (0.15 + 0.55 * hash(i, 8)), H * (0.08 + 0.06 * hash(i, 9)), 0, 7); c.fill(); }
  c.fillStyle = '#4a4436'; c.fillRect(0, H * 0.78, W, H * 0.22);
  c.fillStyle = '#2a2420'; c.beginPath(); c.ellipse(W * 0.78, H * 0.8, W * 0.2, H * 0.08, 0, 0, 7); c.fill(); c.fillStyle = '#ff7a30'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(W * (0.66 + 0.24 * hash(i, 11)), H * (0.77 + 0.05 * hash(i, 12)), 3, 0, 7); c.fill(); }
  const cx = W * 0.42, gy = H * 0.9, s = H * 0.0062;
  c.lineJoin = 'round'; c.strokeStyle = '#111'; c.lineWidth = Math.max(2, s * 1.4);
  c.fillStyle = '#4c5236'; c.beginPath(); c.moveTo(cx - 22 * s, gy - 62 * s); c.lineTo(cx + 22 * s, gy - 62 * s); c.lineTo(cx + 34 * s, gy - 4 * s); c.lineTo(cx - 34 * s, gy - 4 * s); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#5e4a36'; c.beginPath(); c.ellipse(cx, gy - 40 * s, 17 * s, 24 * s, 0, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = '#111'; c.lineWidth = 2.2 * s; for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(cx + sd * 14 * s, gy - 54 * s); c.lineTo(cx + sd * 30 * s, gy - 30 * s); c.lineTo(cx + sd * 26 * s, gy - 16 * s); c.stroke(); c.fillStyle = '#ecd0b4'; c.beginPath(); c.arc(cx + sd * 26 * s, gy - 14 * s, 5 * s, 0, 7); c.fill(); }
  c.lineWidth = Math.max(2, s * 1.4); c.fillStyle = '#2a1d15'; c.beginPath(); c.ellipse(cx - 4 * s, gy - 76 * s, 21 * s, 24 * s, -0.5, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#f0d6bc'; c.beginPath(); c.ellipse(cx + 2 * s, gy - 80 * s, 18 * s, 18 * s, -0.5, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#5a1a1a'; c.beginPath(); c.ellipse(cx + 9 * s, gy - 74 * s, 6 * s, 8 * s, -0.5, 0, 7); c.fill();
  c.strokeStyle = '#111'; c.lineWidth = 1.6 * s; for (const [x, y] of [[-3, -88], [8, -90]]) { c.beginPath(); c.moveTo(cx + (x - 4) * s, gy + y * s); c.lineTo(cx + (x + 4) * s, gy + (y - 2) * s); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2 * s; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(cx + 10 * s, gy - 78 * s, (14 + i * 9) * s, -2.4, -1.2); c.stroke(); }
  if (o.rec) { c.fillStyle = '#ff3a3a'; c.beginPath(); c.arc(W * 0.92, H * 0.09, H * 0.025, 0, 7); c.fill(); letter(c, 'REC', W * 0.82, H * 0.09, H * 0.05, '#ff3a3a'); }
  if (o.tc) { c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(W * 0.02, H * 0.88, W * 0.36, H * 0.09); letter(c, o.tc, W * 0.2, H * 0.925, H * 0.05, '#ffffff', MONO, 700); }
  if (o.lines !== false) { c.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1); }
};
// the editing timeline: video and audio tracks, the chosen take marked
const timelineDraw = (play, mark) => (c, W, H) => { c.fillStyle = '#12161e'; c.fillRect(0, 0, W, H); const rows = [['V2', '#6a8ae8'], ['V1', '#4ab0e8'], ['A1', '#8ae86a'], ['A2', '#e8c84a']];
  rows.forEach(([n, col], i) => { const y = H * (0.12 + i * 0.2); c.fillStyle = '#1e2430'; c.fillRect(W * 0.12, y, W * 0.86, H * 0.15); letter(c, n, W * 0.06, y + H * 0.075, H * 0.07, '#c8d0dc', FONT, 800);
    for (let k = 0; k < 5; k++) { const x0 = 0.13 + k * 0.17 + 0.02 * hash(i, k), x1 = x0 + 0.1 + 0.05 * hash(i, k + 9); if (i === 0 && k % 2) continue; c.fillStyle = col; c.globalAlpha = 0.8; c.fillRect(W * x0, y + 3, W * (x1 - x0), H * 0.15 - 6); c.globalAlpha = 1; }
    if (i === 1) { c.strokeStyle = mark ? '#ff4a3a' : 'rgba(255,255,255,0.3)'; c.lineWidth = mark ? 6 : 2; c.strokeRect(W * 0.47, y + 1, W * 0.14, H * 0.15 - 2); if (mark) letter(c, 'TOMA 4', W * 0.54, y - H * 0.04, H * 0.06, '#ff4a3a'); } });
  c.fillStyle = '#ffffff'; c.fillRect(W * (0.12 + 0.86 * play), H * 0.06, 3, H * 0.9); };
const stoneDraw = (c, W, H) => { c.fillStyle = '#6a6660'; c.fillRect(0, 0, W, H); const rows = 8;
  for (let r = 0; r < rows; r++) { const y = r * H / rows, off = r % 2 ? W / 8 : 0; for (let k = -1; k < 5; k++) { const x = off + k * W / 4, sh = 0.85 + 0.25 * hash(r, k); c.fillStyle = `rgb(${Math.round(106 * sh)},${Math.round(102 * sh)},${Math.round(96 * sh)})`; c.fillRect(x + 3, y + 3, W / 4 - 6, H / rows - 6);
    c.fillStyle = 'rgba(40,60,40,0.18)'; if (hash(r, k + 7) > 0.6) c.fillRect(x + 3, y + H / rows - 12, W / 4 - 6, 9); } }
  c.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 0; i < 300; i++) c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 3, 3); };
const bannerDraw = (c, W, H) => { c.fillStyle = '#f4efe4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8322a'; c.lineWidth = 12; c.strokeRect(12, 12, W - 24, H - 24); letter(c, '¡FIN DE RODAJE!', W / 2, H / 2 + 4, H * 0.48, '#c8322a'); };
const chairDraw = (s) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); letter(c, s, W / 2, H / 2 + 3, H * 0.46, '#ffffff'); };
const glueDraw = (c, W, H) => { c.fillStyle = '#ffd43b'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8322a'; c.fillRect(0, H * 0.32, W, H * 0.36); letter(c, 'PEGAMENTO', W / 2, H / 2 + 2, H * 0.26, '#ffffff'); };
const toothPoster = (c, W, H) => { c.fillStyle = '#eaf6f8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a8aa8'; c.lineWidth = 10; c.strokeRect(8, 8, W - 16, H - 16);
  c.fillStyle = '#ffffff'; c.strokeStyle = '#2a4a5a'; c.lineWidth = 8; c.beginPath(); c.moveTo(W * 0.3, H * 0.2); c.quadraticCurveTo(W * 0.5, H * 0.12, W * 0.7, H * 0.2); c.quadraticCurveTo(W * 0.8, H * 0.4, W * 0.66, H * 0.5);
  c.lineTo(W * 0.6, H * 0.72); c.lineTo(W * 0.52, H * 0.5); c.lineTo(W * 0.46, H * 0.5); c.lineTo(W * 0.38, H * 0.72); c.lineTo(W * 0.34, H * 0.5); c.quadraticCurveTo(W * 0.2, H * 0.4, W * 0.3, H * 0.2); c.fill(); c.stroke();
  c.fillStyle = '#2a4a5a'; for (const x of [0.43, 0.57]) { c.beginPath(); c.arc(W * x, H * 0.3, 8, 0, 7); c.fill(); } c.beginPath(); c.arc(W * 0.5, H * 0.36, 26, 0.2, PI - 0.2); c.lineWidth = 6; c.stroke();
  letter(c, '¡SONRÍE!', W / 2, H * 0.86, H * 0.1, '#2a8aa8'); };
const diplomaDraw = (seed) => (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b8902a'; c.lineWidth = 6; c.strokeRect(10, 10, W - 20, H - 20); letter(c, 'DIPLOMA', W / 2, H * 0.24, H * 0.13, '#3a2a1a', SERIF);
  c.fillStyle = '#9a9a9a'; for (let i = 0; i < 4; i++) c.fillRect(W * 0.18, H * (0.44 + i * 0.1), W * (0.5 + 0.14 * hash(seed, i)), 4); c.fillStyle = '#c8322a'; c.beginPath(); c.arc(W * 0.78, H * 0.78, H * 0.1, 0, 7); c.fill(); };
const cardsDraw = (c, W, H) => { c.fillStyle = '#b8864a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(80,50,20,0.25)'; c.fillRect(hash(i, 3) * W, hash(i, 4) * H, 3, 3); }
  for (let i = 0; i < 18; i++) { const x = W * (0.05 + (i % 6) * 0.155), y = H * (0.08 + Math.floor(i / 6) * 0.3); c.save(); c.translate(x + 40, y + 30); c.rotate((hash(i, 5) - 0.5) * 0.15); c.fillStyle = ['#fbf8ee', '#fff4b8', '#d8ecff', '#ffd8d8'][i % 4]; c.fillRect(-40, -28, 80, 56);
    c.fillStyle = '#7a7a7a'; for (let k = 0; k < 3; k++) c.fillRect(-32, -14 + k * 12, 50 + 12 * hash(i, k), 3); c.fillStyle = '#c8322a'; c.beginPath(); c.arc(0, -26, 5, 0, 7); c.fill(); c.restore(); } };
const westSign = (s, bg = '#6a4a2e', fg = '#f4e6c8') => signDraw(s, bg, fg, null, SERIF);

// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = 7; c.stroke(); };
    const word = (s, col, size) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeText(s, 64, 66); c.fillText(s, 64, 66); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'excl') { c.fillStyle = '#ffd43b'; c.font = '900 110px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('!', 64, 68); c.fillText('!', 64, 68); }
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'spark') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 12 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'smoke') { c.fillStyle = 'rgba(236,236,236,0.8)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 18, 0, 7); c.fill(); } }
    else if (kind === 'impact') { c.fillStyle = '#fff4a8'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2, r = i % 2 ? 26 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'wave') { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 9; for (const r of [20, 38, 56]) { c.beginPath(); c.arc(64, 64, r, -0.7, 0.7); c.stroke(); c.beginPath(); c.arc(64, 64, r, PI - 0.7, PI + 0.7); c.stroke(); } }
    else if (kind === 'check') { c.fillStyle = '#3ac85a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(38, 66); c.lineTo(56, 84); c.lineTo(92, 44); c.stroke(); }
    else if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(40, 30, 48, 68); }
    else if (kind === 'flame') { const g = c.createRadialGradient(64, 84, 4, 64, 70, 56); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.4, 'rgba(255,170,40,0.95)'); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(64, 6); c.quadraticCurveTo(110, 80, 64, 120); c.quadraticCurveTo(18, 80, 64, 6); c.fill(); }
    else if (kind === 'ember') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 60); g.addColorStop(0, 'rgba(255,240,170,1)'); g.addColorStop(0.35, 'rgba(255,140,40,0.9)'); g.addColorStop(1, 'rgba(255,60,10,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'pain') { c.strokeStyle = '#ff2a2a'; c.lineWidth = 10; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + 0.2; c.beginPath(); c.moveTo(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30); c.lineTo(64 + Math.cos(a + 0.12) * 44, 64 + Math.sin(a + 0.12) * 44); c.lineTo(64 + Math.cos(a - 0.08) * 58, 64 + Math.sin(a - 0.08) * 58); c.stroke(); } }
    else if (kind === 'ring') { c.strokeStyle = 'rgba(255,40,30,0.95)'; c.lineWidth = 12; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); }
    else if (kind === 'crac') { burst(11, 36, 62, '#fff4a8'); word('¡CRAC!', '#e83a2a', 30); }
    else if (kind === 'clonc') { burst(10, 36, 62, '#ffffff'); word('¡CLONC!', '#2a6ab8', 26); }
    else if (kind === 'bzz') { burst(12, 40, 60, '#d8f4ff'); word('¡BZZZ!', '#2a6a8a', 28); }
    else if (kind === 'ah') { burst(12, 36, 62, '#ff5a3a'); word('¡AAH!', '#ffffff', 34); }
    else if (kind === 'real') { c.save(); c.translate(64, 64); c.rotate(-0.25); c.strokeStyle = '#e83a2a'; c.lineWidth = 10; c.strokeRect(-56, -26, 112, 52); c.fillStyle = '#e83a2a'; c.font = '900 40px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('REAL', 0, 3); c.restore(); }
    else if (kind === 'drop') { c.strokeStyle = 'rgba(220,235,255,0.9)'; c.lineWidth = 5; c.beginPath(); c.ellipse(64, 70, 48, 16, 0, 0, 7); c.stroke(); }
    else if (kind === 'q') { c.fillStyle = '#ffffff'; c.font = '900 110px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('?', 64, 68); c.fillText('?', 64, 68); }
  });
}

// ---------------------------------------------------------------- props
// a generic monster helmet: a dented iron dome, a ridge, two short horns, cheek guards, rivets (nothing from any film)
function helmet(col = '#4c4a48') {
  const g = new THREE.Group(), iron = toonMat(col), dark = toonMat('#2e2c2a');
  const dome = outline(mesh(new THREE.SphereGeometry(0.2, 22, 12, 0, PI * 2, 0, PI * 0.56), iron), 0.008); dome.scale.set(1, 1.05, 1.12); g.add(dome);
  const rim = outline(mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 28), dark), 0.004); rim.rotation.x = PI / 2; rim.scale.set(1, 1.12, 1); rim.position.y = -0.03; g.add(rim);
  g.add(box(0.05, 0.06, 0.42, '#3a3836', 0, 0.2, 0, 0.004));
  for (const s of [-1, 1]) { const h = outline(mesh(new THREE.ConeGeometry(0.035, 0.2, 8), toonMat('#d8ccb0')), 0.004); h.position.set(s * 0.17, 0.12, 0.02); h.rotation.z = -s * 1.0; g.add(h);
    const ck = box(0.03, 0.14, 0.12, '#3a3836', s * 0.19, -0.1, 0.08, 0.004); ck.rotation.z = s * 0.15; g.add(ck); }
  g.add(box(0.035, 0.13, 0.03, '#3a3836', 0, -0.08, 0.23, 0.003));
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; g.add(ball(0.012, '#8a8680', Math.cos(a) * 0.2, -0.01, Math.sin(a) * 0.224, 0)); }
  for (let i = 0; i < 4; i++) { const p = ball(0.03, '#7a4a2a', (hash(i, 3) - 0.5) * 0.25, 0.1 + 0.06 * hash(i, 4), (hash(i, 5) - 0.5) * 0.3, 0); p.scale.set(1, 0.3, 1); g.add(p); }
  return g;
}
// a generic longsword, grip centre at the origin, blade along +y
function sword(o = {}) {
  const g = new THREE.Group(), L = o.len ?? 0.86, steel = o.steel || '#d8dde6';
  g.add(box(0.05, L, 0.014, steel, 0, 0.13 + L / 2, 0, 0.004)); g.add(box(0.012, L * 0.82, 0.016, '#a8b0bc', 0, 0.13 + L * 0.44, 0, 0));
  const tip = outline(mesh(new THREE.ConeGeometry(0.035, 0.09, 4), toonMat(steel)), 0.004); tip.scale.z = 0.3; tip.rotation.y = PI / 4; tip.position.y = 0.13 + L + 0.04; g.add(tip);
  g.add(box(0.26, 0.035, 0.045, o.guard || '#5a5a62', 0, 0.115, 0, 0.004));
  g.add(cylM(0.02, 0.022, 0.2, o.grip || '#3a2a1e', 0, 0, 0, 0.003, 10)); g.add(ball(0.034, o.guard || '#5a5a62', 0, -0.12, 0, 0.004));
  return g;
}
// a small leather belt with a brass buckle, half burnt
function smallBelt() { const g = new THREE.Group(); const t = outline(mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 22, PI * 1.55), toonMat('#5a3a22')), 0.004); t.scale.set(1, 1, 0.35); g.add(t);
  g.add(box(0.035, 0.03, 0.012, '#d8b048', 0.075, 0, 0, 0.003)); const tail = box(0.1, 0.026, 0.008, '#5a3a22', -0.02, -0.09, 0, 0.003); tail.rotation.z = 0.5; g.add(tail);
  for (let i = 0; i < 3; i++) g.add(ball(0.012, '#2a2420', -0.05 + 0.05 * i, 0.06 * Math.sin(i), 0.01, 0)); return g; }
function tooth() { const g = new THREE.Group(); g.add(rbox(0.05, 0.045, 0.04, 0.014, '#fbfaf4', 0, 0, 0, 0.004)); for (const s of [-1, 1]) { const r = outline(mesh(new THREE.ConeGeometry(0.012, 0.05, 6), toonMat('#f4ecdc')), 0.003); r.rotation.x = PI; r.position.set(s * 0.012, -0.045, 0); g.add(r); } return g; }
function glueTube(t) { const g = new THREE.Group(); const b = outline(mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.16, 16), toonMat('#ffffff', { map: t })), 0.004); b.scale.z = 0.55; g.add(b);
  g.add(box(0.06, 0.02, 0.018, '#d8d8d8', 0, -0.09, 0, 0.003)); g.add(cylM(0.012, 0.018, 0.03, '#d8d8d8', 0, 0.095, 0, 0.003)); g.add(cylM(0.014, 0.014, 0.04, '#c8322a', 0, 0.125, 0, 0.003)); return g; }
function drill() { const g = new THREE.Group(); const h = cylM(0.016, 0.02, 0.18, '#e8ecf0', 0, 0, 0, 0.004); g.add(h); g.add(cylM(0.022, 0.022, 0.03, '#b8c0c8', 0, 0.1, 0, 0.003));
  const hd = cylM(0.012, 0.012, 0.04, '#b8c0c8', 0, 0.12, 0.02, 0.003); hd.rotation.x = PI / 2; g.add(hd); const hose = cylM(0.012, 0.012, 0.5, '#4a4a52', 0, -0.33, 0, 0.003); g.add(hose); return g; }
function megaphone() { const g = new THREE.Group(); const c = mesh(new THREE.CylinderGeometry(0.11, 0.035, 0.3, 16, 1, true), toonMat('#e8e4dc', { side: THREE.DoubleSide })); c.rotation.x = PI / 2; c.position.z = 0.15; g.add(outline(c, 0.004)); g.add(cylM(0.02, 0.02, 0.1, '#2a2a30', 0, -0.06, 0.02, 0.002)); return g; }
function clapper(t) { const g = new THREE.Group(); g.add(box(0.34, 0.26, 0.016, toonMat('#ffffff', { map: t }), 0, 0.13, 0, 0.004)); const stick = new THREE.Group(); stick.position.set(-0.17, 0.27, 0); g.add(stick); stick.add(box(0.34, 0.048, 0.017, '#f4f0e8', 0.17, 0.024, 0, 0.004)); for (let i = 0; i < 4; i++) stick.add(box(0.038, 0.049, 0.018, '#1a1a1a', 0.045 + i * 0.085, 0.024, 0, 0)); g.add(box(0.34, 0.024, 0.017, '#f4f0e8', 0, 0.272 - 0.012, 0, 0.003)); g.userData.stick = stick; return g; }
// the insert hands (a sleeve, a palm, four fingers and a thumb)
function handInsert(sleeve, skin) { const g = new THREE.Group(); const sl = cylM(0.075, 0.07, 0.6, sleeve, 0, 0, -0.32, 0.006); sl.rotation.x = PI / 2; g.add(sl);
  g.add(rbox(0.17, 0.06, 0.18, 0.03, skin, 0, 0, 0.02, 0.005)); const th = cylM(0.022, 0.02, 0.09, skin, -0.09, 0, 0.05, 0.003); th.rotation.set(PI / 2, 0, 0.6); g.add(th);
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(-0.055 + i * 0.037, 0, 0.11); g.add(f); const m = cylM(0.017, 0.016, 0.11, skin, 0, 0, 0.055, 0.003); m.rotation.x = PI / 2; f.add(m); f.add(ball(0.017, skin, 0, 0, 0.11, 0)); f.rotation.x = 0.9; }
  return g; }
// the boot of the insert: a leather boot with the trouser above; the toes inside show when the leather turns to x-ray
function bootInsert() {
  const g = new THREE.Group(), lm = toonMat('#4a3424', { transparent: true }), sm = toonMat('#2a201a', { transparent: true }), xr = [];
  const add = (m) => { g.add(m); xr.push(m); return m; };
  const leg = cylM(0.105, 0.11, 0.9, '#3a3a2e', 0, 0.78, -0.04, 0.008); g.add(leg);
  add(outline(mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.34, 20), lm), 0.008)).position.set(0, 0.2, -0.04);
  const foot = add(outline(mesh(new RoundedBoxGeometry(0.2, 0.15, 0.34, 4, 0.06), lm), 0.008)); foot.position.set(0, 0.075, 0.08);
  const toe = add(outline(mesh(new THREE.SphereGeometry(0.1, 18, 12), lm), 0.008)); toe.scale.set(1, 0.72, 1.1); toe.position.set(0, 0.07, 0.2);
  add(outline(mesh(new RoundedBoxGeometry(0.22, 0.035, 0.42, 2, 0.015), sm), 0.006)).position.set(0, 0.012, 0.1);
  for (let i = 0; i < 3; i++) add(box(0.21, 0.025, 0.03, '#2a201a', 0, 0.16 + i * 0.07, 0.07 - i * 0.06, 0));
  const toes = []; for (let i = 0; i < 5; i++) { const r = [0.034, 0.026, 0.024, 0.022, 0.02][i], t = ball(r, '#f6d8bc', -0.06 + i * 0.03, 0.06, 0.25 - Math.abs(i - 1) * 0.012, 0.003); t.visible = false; g.add(t); toes.push(t); }
  g.userData = { xr, toes, mats: [lm, sm], toe: V(0, 0.07, 0.26) };
  return g;
}
// the A-camera on its dolly (1999: film, two magazine reels on top, a matte box), the operator's seat
function dollyCam(magT) {
  const g = new THREE.Group(); g.add(box(1.0, 0.2, 0.72, '#3a3a40', 0, 0.22, 0, 0.008));
  for (const x of [-0.38, 0.38]) for (const z of [-0.26, 0.26]) { const w = cylM(0.08, 0.08, 0.06, '#1a1a1e', x, 0.1, z, 0.004); w.rotation.x = PI / 2; g.add(w); }
  g.add(cylM(0.07, 0.08, 0.62, '#2a2a30', 0, 0.63, 0, 0.006)); g.add(box(0.26, 0.1, 0.26, '#2a2a30', 0, 0.96, 0, 0.004));
  const head = new THREE.Group(); head.position.y = 1.13; g.add(head); g.userData.head = head;
  head.add(box(0.28, 0.28, 0.5, '#26262c', 0, 0.06, -0.02, 0.008));
  const lens = cylM(0.075, 0.07, 0.22, '#141418', 0, 0.06, 0.32, 0.006); lens.rotation.x = PI / 2; head.add(lens);
  const glass = mesh(new THREE.CircleGeometry(0.06, 24), toonMat('#2a3a5a', { emissive: '#1a2a4a' }), { cast: false }); glass.position.set(0, 0.06, 0.435); head.add(glass); g.userData.glass = glass;
  for (const [w, h, x, y] of [[0.3, 0.03, 0, 0.175], [0.3, 0.03, 0, -0.035], [0.03, 0.24, -0.135, 0.07], [0.03, 0.24, 0.135, 0.07]]) head.add(box(w, h, 0.05, '#1a1a1e', x, y, 0.48, 0.004));
  for (const z of [-0.14, 0.12]) { const r = cylM(0.16, 0.16, 0.06, '#3a3a40', 0, 0.34, z, 0.006); r.rotation.z = PI / 2; head.add(r); }
  const rec = mesh(new THREE.SphereGeometry(0.02, 8, 6), glowMat('#ff3a2a'), { cast: false }); rec.position.set(0.15, 0.16, 0.1); head.add(rec); g.userData.rec = rec;
  head.add(box(0.12, 0.1, 0.16, '#2a2a30', -0.2, 0.1, -0.2, 0.004)); { const vf = cylM(0.03, 0.03, 0.2, '#1a1a1e', -0.2, 0.12, -0.36, 0.003); vf.rotation.x = PI / 2; head.add(vf); }
  head.add(plane(0.2, 0.06, toonMat('#ffffff', { map: magT }), 0.142, 0.06, -0.02)); head.children.at(-1).rotation.y = PI / 2;
  g.add(box(0.3, 0.06, 0.3, '#3a3a40', -0.35, 0.62, -0.42, 0.004)); g.add(cylM(0.025, 0.025, 0.42, '#3a3a40', -0.35, 0.41, -0.42, 0.003));
  return g;
}
function tracks(len) { const g = new THREE.Group(); for (const z of [-0.3, 0.3]) { const r = cylM(0.025, 0.025, len, '#a8a8b0', 0, 0.06, z, 0.003); r.rotation.z = PI / 2; g.add(r); }
  for (let x = -len / 2 + 0.2; x < len / 2; x += 0.55) g.add(box(0.1, 0.05, 0.9, '#6a4a2e', x, 0.025, 0, 0.003)); return g; }
function directorChair(t) {
  const g = new THREE.Group(), wd = '#8a5a34';
  for (const s of [-1, 1]) { for (const r of [-1, 1]) { const l = box(0.04, 0.62, 0.04, wd, s * 0.25, 0.3, 0, 0.004); l.rotation.x = r * 0.55; g.add(l); } g.add(box(0.04, 0.5, 0.04, wd, s * 0.25, 0.8, -0.2, 0.004)); g.add(box(0.06, 0.04, 0.42, wd, s * 0.25, 0.68, -0.02, 0.004)); }
  g.add(box(0.5, 0.03, 0.38, '#1a1a1a', 0, 0.52, 0, 0.004)); g.add(box(0.52, 0.18, 0.03, toonMat('#ffffff', { map: t }), 0, 0.92, -0.2, 0.004)); return g;
}
function monitorCart(screenTex) { const g = new THREE.Group(); g.add(box(0.7, 0.05, 0.5, '#3a3a40', 0, 0.8, 0, 0.004)); g.add(box(0.7, 0.05, 0.5, '#3a3a40', 0, 0.25, 0, 0.004));
  for (const x of [-1, 1]) for (const z of [-1, 1]) { g.add(box(0.03, 0.8, 0.03, '#5a5a62', x * 0.32, 0.45, z * 0.22, 0)); g.add(ball(0.04, '#1a1a1a', x * 0.32, 0.04, z * 0.22, 0)); }
  g.add(rbox(0.56, 0.44, 0.44, 0.04, '#2a2a30', 0, 1.06, -0.02, 0.008)); const sc = plane(0.46, 0.34, glowMat('#ffffff', { map: screenTex }), 0, 1.07, 0.205); g.add(sc);
  g.add(box(0.36, 0.06, 0.3, '#1a1a1e', 0, 1.32, 0.12, 0.003)); g.add(box(0.3, 0.2, 0.25, '#2a2a30', 0, 0.33, 0, 0.004)); return g; }
function micBoom() { const g = new THREE.Group(); const pole = cylM(0.014, 0.014, 2.8, '#2a2a30', 0, 0, 0, 0.003); pole.rotation.z = PI / 2; g.add(pole); const m = cylM(0.06, 0.06, 0.32, '#5a5a62', 1.46, -0.06, 0, 0.004); m.rotation.z = PI / 2; g.add(m);
  const fur = ball(0.08, '#8a8a90', 1.46, -0.06, 0, 0.004); fur.scale.set(2.4, 1, 1); g.add(fur); return g; }
function reflector() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.1, l = cylM(0.012, 0.012, 1.0, '#3a3a40', Math.sin(a) * 0.25, 0.45, Math.cos(a) * 0.25, 0.003); l.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); g.add(l); }
  g.add(cylM(0.015, 0.015, 1.2, '#3a3a40', 0, 1.2, 0, 0.003)); const d = outline(mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.02, 32), toonMat('#e8eaee', { emissive: '#3a3a3a' })), 0.008); d.position.y = 1.8; d.rotation.x = PI / 2 - 0.3; g.add(d); return g; }
function canopy(col = '#f2f0ea', w = 3, d = 3, h = 2.4) { const g = new THREE.Group(); for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(cylM(0.03, 0.03, h, '#9a9aa2', x * w / 2, h / 2, z * d / 2, 0.004, 8));
  const roof = outline(mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2, 0.6, 4, 1, true), toonMat(col, { side: THREE.DoubleSide })), 0.01); roof.rotation.y = PI / 4; roof.position.y = h + 0.3; g.add(roof);
  for (const [x, z, ry] of [[0, d / 2, 0], [0, -d / 2, 0], [w / 2, 0, PI / 2], [-w / 2, 0, PI / 2]]) { const v = box(ry ? d : w, 0.22, 0.02, col, x, h - 0.08, z, 0.004); v.rotation.y = ry; g.add(v); } return g; }
function foldTable(w, d = 0.8, h = 0.74, top = '#eeece6') { const g = new THREE.Group(); g.add(box(w, 0.04, d, top, 0, h, 0, 0.008));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(box(0.035, h, 0.035, '#5a5a62', x * (w / 2 - 0.12), h / 2, z * (d / 2 - 0.08), 0.003)); return g; }
function boxTruck(label, col, sub) { const g = new THREE.Group(); const bt = tex(512, 220, truckDraw(label, col, sub));
  g.add(box(2.4, 2.6, 6.4, '#eceae4', 0, 1.9, -0.8, 0.016)); for (const s of [-1, 1]) { const side = plane(6.2, 2.4, toonMat('#ffffff', { map: bt }), s * 1.205, 1.9, -0.8); side.rotation.y = s * PI / 2; g.add(side); }
  g.add(rbox(2.3, 1.7, 1.7, 0.18, col, 0, 1.35, 3.2, 0.014)); g.add(plane(1.9, 0.7, toonMat('#2a3a4a'), 0, 1.75, 4.06)); g.add(box(2.4, 0.35, 0.2, '#3a3a40', 0, 0.55, 4.1, 0.006));
  for (const s of [-1, 1]) for (const z of [3.1, -0.4, -2.6]) { const w = cylM(0.45, 0.45, 0.3, '#1a1a1e', s * 1.05, 0.45, z, 0.008); w.rotation.z = PI / 2; g.add(w); }
  return g; }
function fourByFour(paint) { const g = new THREE.Group(); g.add(rbox(1.8, 0.9, 4.2, 0.12, paint, 0, 0.85, 0, 0.012)); g.add(rbox(1.7, 0.7, 2.4, 0.12, paint, 0, 1.6, -0.4, 0.012));
  for (const s of [-1, 1]) { const w = plane(2.1, 0.5, toonMat('#2a3a4a'), s * 0.86, 1.62, -0.4); w.rotation.y = s * PI / 2; g.add(w); }
  g.add(plane(1.5, 0.5, toonMat('#2a3a4a'), 0, 1.62, 0.81)); for (const [x, z] of [[-1, 1.3], [1, 1.3], [-1, -1.3], [1, -1.3]]) { const w = cylM(0.4, 0.4, 0.28, '#1a1a1e', x * 0.86, 0.4, z, 0.008); w.rotation.z = PI / 2; g.add(w); }
  g.add(box(1.5, 0.12, 2.0, '#2a2a30', 0, 2.0, -0.4, 0.006)); return g; }
// a horse for the western: barrel body, neck, head, mane, tail, four legs; userData.tail / head to animate
function horse(col = '#7a4a2a', mane = '#2a1a12') {
  const g = new THREE.Group(), m = toonMat(col), d = toonMat(mane);
  const body = outline(mesh(new THREE.CapsuleGeometry(0.36, 1.0, 6, 16), m), 0.014); body.rotation.x = PI / 2; body.position.y = 1.3; g.add(body);
  for (const [x, z] of [[-0.2, 0.55], [0.2, 0.55], [-0.2, -0.55], [0.2, -0.55]]) { g.add(cylM(0.075, 0.06, 1.15, col, x, 0.62, z, 0.008, 10)); g.add(cylM(0.08, 0.09, 0.1, '#2a2420', x, 0.05, z, 0.006, 10)); }
  const neck = new THREE.Group(); neck.position.set(0, 1.5, 0.62); g.add(neck);
  const nk = outline(mesh(new THREE.CapsuleGeometry(0.2, 0.55, 6, 12), m), 0.012); nk.rotation.x = 0.75; nk.position.set(0, 0.26, 0.18); neck.add(nk);
  const hd = new THREE.Group(); hd.position.set(0, 0.62, 0.42); neck.add(hd);
  const sk = outline(mesh(new THREE.CapsuleGeometry(0.14, 0.42, 6, 12), m), 0.012); sk.rotation.x = 1.9; sk.position.set(0, -0.05, 0.12); hd.add(sk);
  for (const s of [-1, 1]) { const e = outline(mesh(new THREE.ConeGeometry(0.05, 0.14, 8), m), 0.006); e.position.set(s * 0.08, 0.16, -0.06); hd.add(e); hd.add(ball(0.025, '#111', s * 0.13, 0.04, 0.06, 0)); }
  for (let i = 0; i < 6; i++) { const mn = box(0.06, 0.16, 0.12, mane, 0, 0.28 + i * 0.065, 0.02 + i * 0.07, 0.004); mn.rotation.x = 0.75; neck.add(mn); }
  const tail = new THREE.Group(); tail.position.set(0, 1.45, -0.86); g.add(tail); const tl = outline(mesh(new THREE.ConeGeometry(0.1, 0.8, 10), d), 0.008); tl.rotation.x = -PI + 0.35; tl.position.set(0, -0.36, -0.12); tail.add(tl);
  g.add(rbox(0.5, 0.12, 0.6, 0.05, '#5a3a22', 0, 1.68, 0.05, 0.008)); g.add(box(0.62, 0.04, 0.7, '#8a2a2a', 0, 1.64, 0.05, 0.004)); g.add(rbox(0.12, 0.14, 0.1, 0.04, '#5a3a22', 0, 1.8, 0.28, 0.004));
  g.userData = { tail, head: hd, neck }; return g;
}

// ---------------------------------------------------------------- attachments (hair, cape, gear)
function addHair(c, col, o = {}) {
  const len = o.len ?? 0.55, R = 0.42, geo = new THREE.CylinderGeometry(R * 0.9, R * (o.flare ?? 1.06), len, 28, 3, true, PI * (o.a0 ?? 0.4), PI * (2 - 2 * (o.a0 ?? 0.4)));
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < -len / 2 + 0.01) { const a = Math.atan2(p.getX(i), p.getZ(i)); p.setY(i, y + 0.03 * Math.sin(a * 9)); } } geo.computeVertexNormals();
  const m = outline(mesh(geo, toonMat(col, { side: THREE.DoubleSide })), 0.012); m.position.set(0, (o.top ?? 0.08) - len / 2, -0.03); c.head.add(m); return m;
}
function addCape(c, col, o = {}) {
  const geo = new THREE.PlaneGeometry(1, 1, 8, 10), m = outline(mesh(geo, toonMat(col, { side: THREE.DoubleSide })), o.th ?? 0.012); m.frustumCulled = false; m.children[0].frustumCulled = false; c.torso.add(m);
  const u = [], v = [], p = geo.attributes.position; for (let i = 0; i < p.count; i++) { u.push(p.getX(i) * 2); v.push(0.5 - p.getY(i)); }
  const collar = outline(mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 24), toonMat(col)), 0.008); collar.rotation.x = PI / 2 - 0.2; collar.scale.set(1.15, 1, 1); collar.position.set(0, (o.top ?? 0.68) + 0.02, -0.02); c.torso.add(collar);
  if (o.clasp) c.torso.add(ball(0.035, o.clasp, 0, (o.top ?? 0.68) - 0.02, 0.2, 0.004));
  c.cape = { m, geo, u, v, w0: o.w0 ?? 0.33, w1: o.w1 ?? 0.46, len: o.len ?? 0.95, top: o.top ?? 0.68 };
  capeAt(c, 0, {});
}
// the cape in the wind (a pure function of t): wind 0..1 lifts it back, drape bends the hem back along the ground (kneeling)
function capeAt(c, t, o = {}) {
  const C = c.cape; if (!C) return; const p = C.geo.attributes.position, wind = o.wind ?? 0.25, drape = o.drape ?? 0, tt = t * (o.slow ?? 1);
  for (let i = 0; i < p.count; i++) { const u = C.u[i], v = C.v[i], half = lerp(C.w0, C.w1, v), a = u * PI * 0.5 * lerp(0.95, 0.6, v);
    let x = Math.sin(a) * half, z = -Math.cos(a) * lerp(0.235, 0.31, v) - 0.025, y = C.top - v * C.len;
    const wv = Math.sin(tt * 5.2 - v * 4.5 + u * 1.3) * 0.5 + Math.sin(tt * 8.3 - v * 6 + u * 2.1) * 0.25;
    z -= wind * (0.42 * v * v + 0.09 * v * wv); x += wind * 0.07 * v * wv * u; y += wind * 0.16 * v * v;
    if (drape > 0) { const y0 = C.top - 0.6; if (y < y0) { const e = y0 - y; y += e * drape * 0.8; z -= e * drape * 0.95; } }
    p.setXYZ(i, x, y, z); }
  p.needsUpdate = true; C.geo.computeVertexNormals(); C.geo.computeBoundingSphere();
}
// a belt with an iron buckle; a scabbard on the left hip (its hilt hides while the sword is out)
function addGear(c, o = {}) {
  const T = c.torso, belt = mesh(new THREE.TorusGeometry(0.268, 0.034, 8, 36), toonMat(o.belt || '#2e2218')); belt.rotation.x = PI / 2; belt.scale.set(1, 0.82, 1); belt.position.y = 0.19; T.add(belt);
  T.add(rbox(0.08, 0.07, 0.03, 0.01, '#8a8a92', 0, 0.19, 0.228, 0.005));
  if (o.scabbard) { const s = new THREE.Group(); s.position.set(0.27, 0.16, -0.04); s.rotation.set(0.55, 0, 0.12); T.add(s); s.add(box(0.07, 0.8, 0.035, '#2a2018', 0, -0.42, 0, 0.005)); s.add(box(0.08, 0.06, 0.045, '#8a8a92', 0, -0.03, 0, 0.004)); s.add(box(0.08, 0.05, 0.045, '#8a8a92', 0, -0.8, 0, 0.004));
    const hilt = new THREE.Group(); s.add(hilt); hilt.add(box(0.22, 0.03, 0.04, '#5a5a62', 0, 0.02, 0, 0.004)); hilt.add(cylM(0.02, 0.02, 0.18, '#3a2a1e', 0, 0.12, 0, 0.003, 8)); hilt.add(ball(0.032, '#5a5a62', 0, 0.23, 0, 0.004)); c.hilt = hilt; }
  if (o.quiver) { const q = new THREE.Group(); q.position.set(0.1, 0.42, -0.25); q.rotation.set(-0.15, 0, 0.45); T.add(q); q.add(cylM(0.07, 0.06, 0.56, '#6a4a2e', 0, 0, 0, 0.006, 12));
    for (let i = 0; i < 5; i++) { q.add(cylM(0.006, 0.006, 0.16, '#c8b890', -0.03 + 0.015 * i, 0.34, 0.01 * (i % 2), 0, 6)); const f = box(0.03, 0.06, 0.004, ['#e8e4dc', '#c8322a'][i % 2], -0.03 + 0.015 * i, 0.4, 0.01 * (i % 2), 0); q.add(f); }
    const bow = outline(mesh(new THREE.TorusGeometry(0.48, 0.014, 6, 24, PI * 0.8), toonMat('#7a5432')), 0.004); bow.position.set(-0.05, 0.36, -0.28); bow.rotation.set(0, PI / 2, PI * 0.6); T.add(bow); }
  if (o.shield) { const sh = new THREE.Group(); sh.position.set(0, 0.36, -0.27); T.add(sh); const d = outline(mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.05, 28), toonMat('#7a5432')), 0.01); d.rotation.x = PI / 2; sh.add(d);
    const r = mesh(new THREE.TorusGeometry(0.33, 0.025, 8, 28), toonMat('#6a6a72')); sh.add(r); sh.add(ball(0.07, '#8a8a92', 0, 0, -0.04, 0.005)); for (let i = 0; i < 4; i++) { const b = box(0.62, 0.02, 0.01, '#5a3a22', 0, 0, -0.03, 0); b.rotation.z = i * PI / 4; sh.add(b); } }
}
function addScream(c) {
  const R = 0.42, cv = mkCanvas(256, 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.lineJoin = 'round';
    const el = () => { g.beginPath(); g.ellipse(W / 2, H * 0.47, W * 0.34, H * 0.4, 0, 0, 7); };
    g.fillStyle = '#3a0c10'; el(); g.fill(); g.save(); el(); g.clip(); g.fillStyle = '#e8686e'; g.beginPath(); g.ellipse(W / 2, H * 0.84, W * 0.24, H * 0.17, 0, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H * 0.17); g.restore(); g.strokeStyle = '#111'; g.lineWidth = 11; el(); g.stroke(); });
  const m = mesh(new THREE.SphereGeometry(R * 1.018, 24, 16, PI / 2 - 0.45, 0.9, 1.9, 0.8), toonMat('#ffffff', { map: texOf(cv), transparent: true, depthWrite: false }), { cast: false });
  m.renderOrder = 3; m.scale.copy(c.headMesh.scale); c.head.add(m); m.visible = false; c.scream = m; return m;
}
const screamOn = (c, t, k = 1) => { if (!c.scream || k < 0.5) return; c.scream.visible = true; };
function addGrit(c) {
  const R = 0.42, cv = mkCanvas(256, 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.lineJoin = 'round';
    const sh = () => { g.beginPath(); g.moveTo(W * 0.12, H * 0.5); g.quadraticCurveTo(W * 0.5, H * 0.22, W * 0.88, H * 0.5); g.quadraticCurveTo(W * 0.5, H * 0.78, W * 0.12, H * 0.5); g.closePath(); };
    g.fillStyle = '#ffffff'; sh(); g.fill(); g.save(); sh(); g.clip(); g.strokeStyle = '#222'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(0, H * 0.5); g.lineTo(W, H * 0.5); for (let i = 1; i < 6; i++) { const x = W * (0.12 + 0.76 * i / 6); g.moveTo(x, 0); g.lineTo(x, H); } g.stroke(); g.restore();
    g.strokeStyle = '#111'; g.lineWidth = 11; sh(); g.stroke(); });
  const m = mesh(new THREE.SphereGeometry(R * 1.02, 24, 16, PI / 2 - 0.45, 0.9, 1.9, 0.8), toonMat('#ffffff', { map: texOf(cv), transparent: true, depthWrite: false }), { cast: false });
  m.renderOrder = 3; m.scale.copy(c.headMesh.scale); c.head.add(m); m.visible = false; c.grit = m; return m;
}
const gritOn = (c, t, k = 1) => { if (!c.grit || k < 0.5) return; c.grit.visible = true; };
function addShorts(c, col) { for (const L of c.legs) { const s = outline(mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.2, 14), toonMat(col)), 0.008); s.position.y = -0.08; L.pivot.add(s); }
  const h = outline(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 20), toonMat(col)), 0.008); h.scale.z = 0.8; h.position.y = 0.0; c.hips.add(h); }
function addMask(c, col) { const m = mesh(new THREE.SphereGeometry(0.43, 24, 12, PI / 2 - 0.75, 1.5, PI * 0.56, PI * 0.2), toonMat(col, { side: THREE.DoubleSide })); m.scale.set(1, 0.97, 0.95); c.head.add(outline(m, 0.006)); }
// a generic monster costume: an iron helmet with horns and a grey-green mask with yellow eyes and two little tusks
function addMonster(c, seed) {
  const H = c.head, iron = toonMat(['#4a4a4e', '#4e463e', '#3e4244'][seed % 3]);
  const dome = outline(mesh(new THREE.SphereGeometry(0.45, 28, 14, 0, PI * 2, 0, PI * 0.42), iron), 0.014); dome.scale.set(1, 0.97, 0.95); dome.position.y = 0.02; H.add(dome);
  const rim = mesh(new THREE.TorusGeometry(0.435, 0.03, 8, 32), toonMat('#2a2a2c')); rim.rotation.x = PI / 2; rim.scale.set(1, 0.95, 1); rim.position.y = 0.14; H.add(rim);
  H.add(box(0.06, 0.1, 0.74, '#2e2e30', 0, 0.44, -0.02, 0.006));
  for (const s of [-1, 1]) { const h = outline(mesh(new THREE.ConeGeometry(0.055, 0.28, 8), toonMat('#d8ccb0')), 0.006); h.position.set(s * 0.4, 0.34, 0); h.rotation.z = -s * 0.85; H.add(h); }
  const mk = outline(mesh(new THREE.SphereGeometry(0.43, 28, 14, PI / 2 - 0.95, 1.9, PI * 0.36, PI * 0.42), toonMat(['#6e735a', '#7a6a5a', '#5e6a5e'][seed % 3])), 0.01); mk.scale.set(1, 0.97, 0.95); H.add(mk);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.06, 12, 8), toonMat('#141210'), { cast: false }); e.scale.set(1.2, 0.7, 0.35); e.position.set(s * 0.14, 0.05, 0.39); H.add(e);
    const ey = mesh(new THREE.SphereGeometry(0.022, 8, 6), glowMat('#ffd84a'), { cast: false }); ey.position.set(s * 0.14, 0.05, 0.41); H.add(ey);
    const tk = outline(mesh(new THREE.ConeGeometry(0.028, 0.09, 6), toonMat('#f4ecd8')), 0.004); tk.position.set(s * 0.09, -0.2, 0.38); H.add(tk); }
  H.add(box(0.5, 0.06, 0.06, '#3a3a34', 0, 0.13, 0.37, 0.004));
}
// a sword in the grip of the right hand (for the fights): visible only when asked
function gripSword(c, o = {}) { const s = sword(o); s.scale.setScalar(o.s ?? 1); s.rotation.x = PI / 2 - 0.25; c.arms[0].grip.add(s); s.visible = false; return s; }

export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { nz: V(0, 0, 0), pyre: V(0, 0, 0), wrap: V(0, 0, 0), edit: V(3000, 0, 0), cinema: V(3000, 0, 3000), battle: V(0, 0, 3000), dentist: V(-3000, 0, 0), west: V(-3000, 0, 3000) };
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const G = {};
  for (const k of ['nz', 'edit', 'cinema', 'battle', 'dentist', 'west']) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const S = makeCamera(ctx, W3);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, handOf, place, crowd, cast, seatY, holdIn, handsToFace, crossArms, clap } = P;
  // explicit framings (pos, look in set-local metres)
  const PL = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll, meta: { r: 90, size: 'ws', yaw: Math.atan2(pos[0] - look[0], pos[2] - look[2]), pitch: Math.asin(Math.max(-1, Math.min(1, (pos[1] - look[1]) / Math.max(1e-6, Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]))))), sx: 0.5, sy: 0.5, T: look, d: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]) } });

  // ---------------------------------------------------------------- sky, moon and stars
  const sky = K.sky(scene, {});
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { const f = off(); o.position.set(cam.position.x + f[0], cam.position.y + f[1], cam.position.z + f[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const TEX = Object.fromEntries(['star', 'excl', 'sweat', 'glow', 'spark', 'smoke', 'impact', 'wave', 'check', 'heart', 'conf', 'flame', 'ember', 'pain', 'ring', 'crac', 'clonc', 'bzz', 'ah', 'real', 'drop', 'q'].map((k) => [k, spriteTex(k)]));
  const MOON = [-160, 130, -260];
  const moon = follow(mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#f4f0dc', fog: false }), { cast: false }), () => MOON, true); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#bcd0ff', transparent: true, opacity: 0.4, depthWrite: false, fog: false })); moonGlow.scale.setScalar(70); follow(moonGlow, () => [MOON[0] * 0.997, MOON[1] * 0.997, MOON[2] * 0.997]); scene.add(moonGlow);
  const starsM = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 1500 }, (_, i) => { const k = Math.floor(i / 3), a = hash(k, 1) * PI * 2, e = 0.1 + hash(k, 2) * 1.3; return [Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500][i % 3]; }), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7 }));
  starsM.frustumCulled = false; starsM.onBeforeRender = (r, sc, cam) => { starsM.position.copy(cam.position); starsM.updateMatrixWorld(); }; scene.add(starsM);
  const skyOf = (cols, night = false) => () => { sky.visible = true; sky.setColors(cols.top, cols.mid, cols.hor); moon.visible = night; moonGlow.visible = night; starsM.visible = night; };
  const indoor = () => { sky.visible = false; moon.visible = false; moonGlow.visible = false; starsM.visible = false; };

  // ---------------------------------------------------------------- effects: sprite and light pools, dynamic canvases
  const sprites = Array.from({ length: 320 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.material.fog = o.fog ?? true; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; return s; };
  const LIGHTS = Array.from({ length: 4 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const ptLight = (root, pos, col, I, dist, decay = 1.4) => { const L = new THREE.PointLight(col, I, dist, decay); L.position.set(...pos); L.castShadow = false; root.add(L); return L; };
  // instanced copies with an instanced outline
  const scatterOut = (root, geo, mat, list, th = 0.02, cast = true) => { const im = K.scatter(root, geo, mat, list, { cast }); if (th) { const o = new THREE.InstancedMesh(geo, outlineMat(th), list.length), m4 = new THREE.Matrix4(); for (let i = 0; i < list.length; i++) { im.getMatrixAt(i, m4); o.setMatrixAt(i, m4); } o.castShadow = false; o.userData.outline = true; root.add(o); } return im; };
  const vcol = toonMat('#ffffff', { vertexColors: true });

  // ================================================================ New Zealand: the lake under the mountains, the golden tussock, the beech forest; at its
  // edge the smoking pyre of logs with helmets and broken spears; the crew (the camera on its dolly and tracks, the boom, a
  // reflector, the video village under a tent); further on the film camp (trucks, marquees, catering, 4x4s)
  const nz = G.nz;
  const PYC = [0, -2.6], YK = [0, 0.1], HELM0 = [-0.14, 0.62], FLANK = [-2.4, -1.6], DOLLY = [0.4, 5.2], VIL = [4.4, 6.75], DIRV = [4.4, 7.5], CAMPC = [16, 16], BOOTP = [1.9, -0.5], PT = [-5.0, -7.3], WRAP = [-8.0, 9.5];
  const villageD = dyn(384, 288), slateD = dyn(320, 240);
  let dolly, helmetsStatic = [];
  {
    K.ground(nz, { size: 1600, base: '#b0924e', specks: ['#c8a85a', '#9a7e42', '#d4b468', '#8a7038', '#a8925a'], n: 4000, repeat: 220, seed: 5 });
    // the trampled clearing at the forest edge (ash and dirt) and the dark forest floor
    { const pt = K.patch(nz, 16, 15, (c, W, H) => { const g = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2); g.addColorStop(0, 'rgba(92,80,62,1)'); g.addColorStop(0.65, 'rgba(120,100,66,0.85)'); g.addColorStop(1, 'rgba(150,124,72,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${60 + 40 * hash(i, 1)},${52 + 30 * hash(i, 2)},${40 + 20 * hash(i, 3)},0.5)`; c.fillRect(hash(i, 4) * W, hash(i, 5) * H, 4, 4); } }, { x: 0, z: 0.5, y: 0.012, transparent: true }); void pt; }
    K.patch(nz, 140, 80, (c, W, H) => { c.fillStyle = '#3a3a24'; c.fillRect(0, 0, W, H); for (let i = 0; i < 1600; i++) { c.fillStyle = ['#2e3420', '#4a4a2a', '#3a2e1e', '#4a5a2e'][i % 4]; c.fillRect(hash(i, 6) * W, hash(i, 7) * H, 5, 5); } }, { x: 0, z: -47, y: 0.008 });
    // ash under the pyre
    { const a = mesh(new THREE.CircleGeometry(2.6, 32), toonMat('#5e5a54'), { cast: false }); a.rotation.x = -PI / 2; a.scale.set(1.15, 0.85, 1); a.position.set(PYC[0], 0.018, PYC[1]); nz.add(a);
      const b = mesh(new THREE.CircleGeometry(1.9, 32), toonMat('#3a3632'), { cast: false }); b.rotation.x = -PI / 2; b.scale.set(1.1, 0.8, 1); b.position.set(PYC[0], 0.022, PYC[1]); nz.add(b); }
    // the pyre: charred logs stacked every which way, embers in the cracks, helmets, broken spears, a shield
    { const pg = new THREE.Group(); pg.position.set(PYC[0], 0, PYC[1]); nz.add(pg);
      for (let i = 0; i < 30; i++) { const L = 1.1 + 1.4 * hash(i, 1), r = 0.07 + 0.07 * hash(i, 2), a = hash(i, 3) * PI, lay = Math.floor(i / 8);
        const lg = cylM(r, r * 0.9, L, ['#2a2420', '#3a2e26', '#1e1a18', '#4a3a2e'][i % 4], (hash(i, 4) - 0.5) * 2.0 * (1 - lay * 0.2), 0.12 + lay * 0.26 + 0.08 * hash(i, 5), (hash(i, 6) - 0.5) * 1.3 * (1 - lay * 0.2), 0.008, 10);
        lg.rotation.set(PI / 2 + (hash(i, 7) - 0.5) * 0.5, 0, a); pg.add(lg);
        if (hash(i, 8) > 0.4) { const e = mesh(new THREE.BoxGeometry(L * 0.3, r * 0.5, r * 0.5), K.emissive('#ff6a1a', 2.2), { cast: false }); e.position.copy(lg.position).add(V(0, r * 0.5, 0)); e.rotation.copy(lg.rotation); pg.add(e); } }
      for (let i = 0; i < 26; i++) { const e = ball(0.03 + 0.03 * hash(i, 9), K.emissive(['#ff8a2a', '#ff5a1a', '#ffb04a'][i % 3], 2.5), (hash(i, 10) - 0.5) * 2.6, 0.05 + 0.5 * hash(i, 11), (hash(i, 12) - 0.5) * 1.6, 0); pg.add(e); }
      for (const [x, y, z, rx, rz, ry] of [[0.55, 0.62, 0.85, -0.5, 0.3, 0.4], [-0.7, 0.75, 0.6, 0.3, -0.6, -0.5], [1.15, 0.3, 0.3, 0.2, 1.1, 1.2], [-1.2, 0.35, 0.1, -0.2, -1.3, 2.0], [0.1, 1.05, -0.1, 0.6, 0.4, 0.8], [-0.2, 0.2, 1.05, 1.6, 0.1, 0.2]]) { const h = helmet(['#4c4a48', '#3e3c3a', '#56504a'][helmetsStatic.length % 3]); h.position.set(x, y, z); h.rotation.set(rx, ry, rz); pg.add(h); helmetsStatic.push(h); }
      for (const [x, z, rx, rz, L] of [[0.9, 0.55, -0.4, -0.5, 1.5], [-0.5, 0.7, 0.5, 0.6, 1.2], [0.3, -0.5, 0.2, 0.9, 1.7], [-1.3, -0.2, -0.6, -0.3, 1.0], [1.4, -0.4, 0.4, 0.5, 1.1]]) { const sp = new THREE.Group(); sp.position.set(x, 0.5, z); sp.rotation.set(rx, 0, rz); pg.add(sp);
        sp.add(cylM(0.02, 0.02, L, '#3a2a1e', 0, 0, 0, 0.003, 6)); const bl = outline(mesh(new THREE.ConeGeometry(0.04, 0.22, 4), toonMat('#5a5a5e')), 0.003); bl.position.y = L / 2 + 0.1; sp.add(bl); }
      { const sh = cylM(0.3, 0.3, 0.04, '#3a2a1e', -0.95, 0.42, 0.62, 0.006); sh.rotation.set(1.1, 0, 0.3); pg.add(sh); } }
    // the beech forest: grey trunks with moss, dark layered canopies; a clear path for the forest shots
    { const vars = [0, 1, 2, 3].map((s) => { const parts = [], h = 7 + 4 * hash(s, 1);
        const tr = new THREE.CylinderGeometry(0.17, 0.34, h, 8); tr.translate(0, h / 2, 0); parts.push(K.colorize(tr.toNonIndexed(), '#4e463e'));
        const ms = new THREE.CylinderGeometry(0.36, 0.42, 1.3, 8); ms.translate(0, 0.65, 0); parts.push(K.colorize(ms.toNonIndexed(), '#4a6234'));
        for (let i = 0; i < 6; i++) { const y = h * (0.42 + 0.55 * i / 5), r = 1.7 + 1.2 * hash(s, i + 3) - i * 0.13, a = hash(s, i + 9) * 6.28, off = 0.5 + 0.8 * hash(s, i + 15);
          const b = K.blobGeo(r, s * 13 + i + 1, 1, 0.25); b.scale(1, 0.42, 1); b.translate(Math.cos(a) * off, y, Math.sin(a) * off); parts.push(K.colorize(b.toNonIndexed(), ['#2e4a2a', '#36542e', '#283e24', '#3e5a32'][(i + s) % 4])); }
        const g = mergeGeometries(parts.map((p) => { if (p.attributes.uv) p.deleteAttribute('uv'); return p; })); return g; });
      const lists = [[], [], [], []], clear = [[PT[0], PT[1], 1.7], [-3.9, -6.6, 1.0], [-6.2, -6.6, 0.9]];
      for (let i = 0; i < 520; i++) { const x = -70 + 140 * hash(i, 21), z = -6.3 - 70 * Math.pow(hash(i, 22), 1.4); if (clear.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r)) continue;
        lists[i % 4].push({ x, z, s: 0.8 + 0.5 * hash(i, 23), rot: hash(i, 24) * 6.28 }); }
      lists[0].push({ x: PT[0], z: PT[1], s: 0.8, rot: 0.4 });
      vars.forEach((g, i) => scatterOut(nz, g, vcol, lists[i], 0.02));
      // ferns and logs under the trees, mossy boulders at the edge
      const fern = mergeGeometries([0, 1, 2, 3, 4, 5, 6].map((i) => { const c = new THREE.ConeGeometry(0.09, 0.7, 3); c.translate(0, 0.35, 0); c.scale(1, 1, 0.3); c.rotateX(0.9); c.rotateY(i * 0.9); const n = c.toNonIndexed(); n.deleteAttribute('uv'); return K.colorize(n, ['#3a6a2e', '#4a7a34', '#2e5a26'][i % 3]); }));
      const fl = []; for (let i = 0; i < 260; i++) { const x = -40 + 80 * hash(i, 31), z = -6.4 - 30 * hash(i, 32); if (Math.hypot(x - PT[0], z - PT[1]) < 0.9) continue; fl.push({ x, z, s: 0.7 + 0.6 * hash(i, 33), rot: hash(i, 34) * 6 }); }
      scatterOut(nz, fern, vcol, fl, 0.008, false);
      for (const [x, z, s, sd] of [[-6.5, -6.0, 1.0, 1], [5.2, -6.2, 0.8, 2], [8.8, -5.8, 1.3, 3], [-9.8, -6.3, 0.9, 4], [2.6, -6.6, 0.7, 5]]) { const b = mesh(K.blobGeo(0.7 * s, sd, 2, 0.25), toonMat('#7a7a6e')); b.scale.y = 0.6; b.position.set(x, 0.2 * s, z); nz.add(outline(b, 0.012)); const mo = mesh(K.blobGeo(0.6 * s, sd + 9, 1, 0.2), toonMat('#4a6a34')); mo.scale.set(1, 0.25, 1); mo.position.set(x, 0.55 * s, z); nz.add(mo); }
      for (const [x, z, a, L] of [[-7.5, -9.0, 0.4, 3.5], [3.8, -11, -0.6, 4.2], [-1.2, -14, 1.2, 3.0]]) { const lg = cylM(0.25, 0.3, L, '#5a4a3a', x, 0.25, z, 0.01, 10); lg.rotation.set(PI / 2, 0, a); nz.add(lg); } }
    // the tussock: golden tufts everywhere except the trampled clearing and the marks
    { const tus = mergeGeometries([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => { const h = 0.42 + 0.3 * hash(i, 2), c = new THREE.ConeGeometry(0.032, h, 3); c.translate(0, h / 2, 0); c.rotateX((hash(i, 3) - 0.3) * 0.7); c.rotateY(hash(i, 4) * 6.28); const n = c.toNonIndexed(); n.deleteAttribute('uv'); return K.colorize(n, ['#dcbc6a', '#c8a456', '#b8944a', '#e8cc7c'][i % 4]); }));
      const spots = [[PYC[0], PYC[1], 3.4], [YK[0], YK[1], 1.8], [FLANK[0], FLANK[1], 1.6], [DOLLY[0], DOLLY[1], 2.4], [VIL[0], VIL[1] + 0.4, 2.6], [-2.2, 2.4, 1.0], [-3.1, -0.5, 1.0], [WRAP[0], WRAP[1], 3.6], [CAMPC[0], CAMPC[1], 9], [-2.9, -2.9, 1.1], [BOOTP[0], BOOTP[1], 1.0], [1.6, 2.0, 1.1], [2.9, 3.2, 0.9]];
      const L = []; for (let i = 0; i < 5200; i++) { const x = -45 + 90 * hash(i, 41), z = -5.8 + 46 * hash(i, 42); if (spots.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) continue;
        if (z > -1.0 && z < 2.2 && x < 0 && x > -14) continue; if (Math.abs(x) < 6 && z < 9 && hash(i, 43) < 0.7) continue; if (Math.hypot(x - 10, z - 75) < 44) continue;
        L.push({ x, z, s: 0.8 + 0.6 * hash(i, 44), rot: hash(i, 45) * 6.28 }); }
      scatterOut(nz, tus, vcol, L, 0, false); }
    // the lake, its stony shore, hills and the snowy mountains, clouds
    { const sh = new THREE.Shape(); for (let i = 0; i <= 48; i++) { const a = i / 48 * PI * 2, rr = 40 * (1 + 0.1 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7)); const x = Math.cos(a) * rr, y = Math.sin(a) * rr * 0.8; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
      const wt = canvasTex(512, 512, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6a8eaa'); g.addColorStop(1, '#3e6a8a'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,0.2)'; c.lineWidth = 3; for (let i = 0; i < 60; i++) { const y = hash(i, 1) * H, x = hash(i, 2) * W; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 + 50 * hash(i, 3), y); c.stroke(); } });
      const wg = new THREE.ShapeGeometry(sh, 12), uv = wg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 96 + 0.5, uv.getY(i) / 96 + 0.5);
      const w = mesh(wg, K.std('#ffffff', { map: wt, roughness: 0.15, metalness: 0.2, emissive: '#2a4a6a', emissiveIntensity: 0.35 }), { cast: false }); w.rotation.x = -PI / 2; w.position.set(10, 0.05, 76); nz.add(w);
      const sd = mesh(new THREE.ShapeGeometry(sh, 12), toonMat('#9a9080'), { cast: false }); sd.rotation.x = -PI / 2; sd.scale.setScalar(1.06); sd.position.set(10, 0.03, 76); nz.add(sd); }
    WR.mountains(nz, { seed: 11, n: 18, dist: 150, cx: 10, cz: 70, arc: PI * 1.3, center: 0, h: [24, 52], colors: ['#7a6a44', '#8a7a4e', '#6a7a4a'], line: 2, sharp: 0.9 });
    WR.mountains(nz, { seed: 5, n: 26, dist: 300, cx: 0, cz: 30, arc: PI * 2, h: [90, 170], colors: ['#4e5e56', '#5e6c62', '#eef2f6'], line: 0.66, sharp: 1.3 });
    K.clouds(nz, 7, { n: 14, color: '#ffffff', glow: '#dfe6ee', y: 100, dist: 420 });
    // the crew at the forest edge: tracks and the dolly, the video village, a reflector, cases and cables
    { const tr = tracks(6.6); tr.position.set(0.2, 0, DOLLY[1]); nz.add(tr);
      dolly = dollyCam(tex(200, 60, (c, W, H) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, W, H); letter(c, 'CÁMARA A', W / 2, H / 2 + 2, H * 0.5, '#c8322a'); })); dolly.position.set(DOLLY[0], 0, DOLLY[1]); dolly.rotation.y = PI + Math.atan2(DOLLY[0] - 0, DOLLY[1] - 0.6) * 0.0; nz.add(dolly);
      const cn = canopy('#f2f0ea', 3.2, 2.8, 2.4); cn.position.set(VIL[0], 0, VIL[1] + 0.5); nz.add(cn);
      const mc = monitorCart(villageD.tex); mc.position.set(VIL[0], 0, VIL[1]); mc.rotation.y = 0; nz.add(mc);
      const ch = directorChair(tex(256, 96, chairDraw('DIRECTOR'))); ch.position.set(VIL[0] + 0.9, 0, VIL[1] + 1.0); ch.rotation.y = PI - 0.3; nz.add(ch);
      const ch2 = directorChair(tex(256, 96, chairDraw('GUION'))); ch2.position.set(VIL[0] - 1.0, 0, VIL[1] + 1.1); ch2.rotation.y = PI + 0.4; nz.add(ch2);
      const rf = reflector(); rf.position.set(6.5, 0, 2.0); rf.rotation.y = Math.atan2(-6.5, -1.9); nz.add(rf);
      for (const [x, z, c2] of [[-1.6, 6.0, '#2a2a30'], [-1.2, 6.3, '#c8a040'], [2.0, 6.4, '#2a2a30'], [2.4, 6.1, '#3a5a8a'], [5.9, 6.0, '#2a2a30']]) nz.add(rbox(0.6, 0.3, 0.4, 0.04, c2, x, 0.15, z, 0.006));
      for (let i = 0; i < 6; i++) { const cb = mesh(new THREE.TorusGeometry(0.28 + 0.06 * hash(i, 2), 0.022, 6, 24), toonMat('#141414')); cb.rotation.x = PI / 2; cb.position.set(-1 + 6 * hash(i, 3), 0.025, 5.6 + 2 * hash(i, 4)); nz.add(cb); }
      for (const [x, z] of [[-2.8, 5.8], [3.4, 5.4]]) { nz.add(rbox(0.5, 0.26, 0.34, 0.06, '#c8a878', x, 0.13, z, 0.004)); nz.add(rbox(0.5, 0.26, 0.34, 0.06, '#c8a878', x + 0.05, 0.39, z, 0.004)); }
      for (const [x, z] of [[2.6, 1.0], [3.2, 1.6]]) nz.add(rbox(0.34, 0.16, 0.24, 0.06, '#8a7a5a', x, 0.08, z, 0.004)); }
    // the film camp: trucks, marquees, catering, portaloos, a generator, 4x4s
    { const cg = new THREE.Group(); cg.position.set(CAMPC[0], 0, CAMPC[1]); nz.add(cg);
      for (const [x, z, ry, l, c2, s2] of [[-4, -3, 0.3, 'CÁMARAS', '#2a4a8a', 'EQUIPO · LUCES'], [2, -5, -0.2, 'VESTUARIO', '#7a2a3a', 'MAQUILLAJE'], [7, 1, -1.2, 'CATERING', '#2a7a4a', 'COMEDOR']]) { const t = boxTruck(l, c2, s2); t.position.set(x, 0, z); t.rotation.y = ry; cg.add(t); }
      for (const [x, z] of [[-2, 4], [3.5, 5]]) { const m = F.tent({ r: 2.6, h: 2.2, peak: 1.6, stripes: ['#f4f2ec', '#e4e0d6'] }); m.position.set(x, 0, z); cg.add(m); }
      { const tb = foldTable(2.4, 0.8, 0.74, '#f4f2ec'); tb.position.set(5.8, 0, 3.6); cg.add(tb); for (let i = 0; i < 3; i++) cg.add(cylM(0.12, 0.12, 0.4, '#b8bcc4', 5.0 + i * 0.6, 0.95, 3.6, 0.004)); }
      for (let i = 0; i < 3; i++) { cg.add(box(1.0, 2.2, 1.0, '#2a6ab8', -8 + i * 1.2, 1.1, 2, 0.01)); cg.add(box(0.6, 1.6, 0.03, '#1e4a8a', -8 + i * 1.2, 0.95, 2.51, 0)); }
      cg.add(box(1.6, 1.0, 1.0, '#c8a040', -6, 0.5, -6, 0.01)); cg.add(cylM(0.06, 0.06, 0.6, '#3a3a40', -5.6, 1.3, -6.2, 0.004));
      for (const [x, z, ry, p] of [[-9, -6, 0.5, '#e8e8e4'], [9, -4, -0.6, '#3a4a5a'], [-11, -1, 1.2, '#7a2a2a']]) { const c4 = fourByFour(p); c4.position.set(x, 0, z); c4.rotation.y = ry; cg.add(c4); } }
    // wrap day: a banner on two poles near the camp
    { const bn = new THREE.Group(); bn.position.set(WRAP[0], 0, WRAP[1] + 3.4); nz.add(bn); for (const s of [-1, 1]) bn.add(cylM(0.05, 0.05, 3.4, '#6a4a2e', s * 2.2, 1.7, 0, 0.006, 8)); bn.add(plane(4.2, 0.9, toonMat('#ffffff', { map: tex(1024, 220, bannerDraw), side: THREE.DoubleSide }), 0, 2.85, 0)); bn.children.at(-1).rotation.y = PI; nz.userData.banner = bn; }
  }

  // ================================================================ the editing room, 2002: dark walls, a long desk with three monitors (the frozen scream in the
  // middle), the timeline, a keyboard and jog wheel, tape boxes on shelves, a corkboard of index cards, a lamp
  const ed = G.edit;
  const edBig = dyn(512, 384), edTl = dyn(512, 320);
  const MON = [0, 1.32, -1.98];
  {
    const rm = K.room({ open: ['front'], w: 6, d: 5, h: 2.8, wall: 'plaster', wallColor: '#3a3a46', floor: 'carpet', floorColor: '#2e2e38', seed: 31 }); ed.add(rm.group);
    ed.add(box(3.6, 0.06, 0.95, '#4a3a2e', 0, 0.76, -1.85, 0.008)); for (const x of [-1.7, 1.7]) ed.add(box(0.08, 0.74, 0.85, '#3a2e24', x, 0.37, -1.85, 0.004));
    ed.add(rbox(1.08, 0.82, 0.5, 0.04, '#2a2a30', MON[0], MON[1], MON[2] - 0.22, 0.01)); ed.add(plane(0.96, 0.7, glowMat('#ffffff', { map: edBig.tex }), MON[0], MON[1], MON[2] + 0.035));
    for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 1.0, 1.12, -1.95); g.rotation.y = -s * 0.35; ed.add(g); g.add(rbox(0.7, 0.52, 0.42, 0.04, '#2a2a30', 0, 0, -0.18, 0.008)); g.add(plane(0.6, 0.44, glowMat('#ffffff', { map: edTl.tex }), 0, 0, 0.035)); }
    ed.add(box(0.7, 0.03, 0.22, '#1a1a1e', -0.1, 0.8, -1.5, 0.003)); ed.add(cylM(0.09, 0.09, 0.04, '#3a3a40', 0.5, 0.81, -1.5, 0.003)); ed.add(box(0.12, 0.02, 0.08, '#d8d8d8', 0.85, 0.8, -1.5, 0.002));
    { const sh = new THREE.Group(); sh.position.set(-2.92, 0, 0.3); sh.rotation.y = PI / 2; ed.add(sh); for (let r = 0; r < 4; r++) { sh.add(box(2.0, 0.04, 0.3, '#4a3a2e', 0, 0.5 + r * 0.45, 0, 0.004)); for (let i = 0; i < 12; i++) sh.add(box(0.12, 0.3, 0.2, ['#1a1a1e', '#2a2a6a', '#3a3a40'][(i + r) % 3], -0.9 + i * 0.16, 0.68 + r * 0.45, 0.02, 0.002)); } }
    { const cb = new THREE.Group(); cb.position.set(2.92, 1.55, -0.4); cb.rotation.y = -PI / 2; ed.add(cb); cb.add(box(1.8, 1.1, 0.04, '#6a4a2e', 0, 0, 0, 0.006)); cb.add(plane(1.7, 1.0, toonMat('#ffffff', { map: tex(512, 300, cardsDraw) }), 0, 0, 0.025)); }
    for (let i = 0; i < 3; i++) { const r = cylM(0.22, 0.22, 0.04, '#7a7a82', -1.6 + i * 0.5, 2.1, -2.42, 0.004); r.rotation.x = PI / 2; ed.add(r); ed.add(cylM(0.05, 0.05, 0.05, '#2a2a30', -1.6 + i * 0.5, 2.1, -2.4, 0)); ed.children.at(-1).rotation.x = PI / 2; }
    { const ch = new THREE.Group(); ch.position.set(-1.35, 0, -1.25); ed.add(ch); ch.add(cylM(0.04, 0.04, 0.45, '#2a2a30', 0, 0.23, 0, 0.003)); ch.add(rbox(0.5, 0.1, 0.48, 0.04, '#1a1a20', 0, 0.48, 0, 0.004)); ch.add(rbox(0.48, 0.55, 0.08, 0.04, '#1a1a20', 0, 0.8, 0.26, 0.004)); }
    K.lamp(ed, { kind: 'desk', x: -1.35, y: 0.79, z: -1.8, light: { intensity: 0.7, distance: 4 } });
    ptLight(ed, [0, 1.4, -1.2], '#8ab0ff', 1.6, 5); ptLight(ed, [1.2, 2.3, 0.8], '#ffd8b0', 0.4, 6);
  }

  // ================================================================ the cinema: rows of red seats on steps, the projector window and its beam, the audience lit by
  // the screen (the screen is behind the camera)
  const cin = G.cinema;
  const AUDP = [];
  {
    cin.add(flat(14, 14, '#2a1a20', 0, 0.005, 0));
    for (let r = 0; r < 4; r++) { const z = r * 1.2, y = r * 0.3; cin.add(box(10, y + 0.02, 1.2, '#3a2228', 0, y / 2, z, r ? 0.006 : 0));
      for (let i = 0; i < 8; i++) { const x = -3.5 + i * 0.95 + (r % 2) * 0.475, sg = new THREE.Group(); sg.position.set(x, y, z); cin.add(sg); sg.add(rbox(0.62, 0.14, 0.55, 0.05, '#a8262e', 0, 0.45, 0, 0.004)); sg.add(rbox(0.62, 0.7, 0.14, 0.05, '#a8262e', 0, 0.8, 0.28, 0.004)); for (const s of [-1, 1]) sg.add(box(0.06, 0.55, 0.5, '#2a1a1e', s * 0.34, 0.3, 0.02, 0.003));
        if ((r === 0 && (i === 3 || i === 4)) || (r === 1 && i > 1 && i < 5) || (r === 2 && (i === 3 || i === 4))) AUDP.push([x, z, y]); } }
    for (const s of [-1, 1]) { const w = box(0.2, 5, 12, '#4a1e26', s * 5.2, 2.5, 2, 0.01); cin.add(w); for (let i = 0; i < 4; i++) { const l = mesh(new THREE.SphereGeometry(0.1, 10, 8), K.emissive('#ffb070', 1.8), { cast: false }); l.position.set(s * 5.05, 2.4, -1 + i * 2); cin.add(l); } }
    cin.add(box(10.6, 5, 0.2, '#2a141a', 0, 2.5, 6.2, 0.01)); cin.add(plane(0.6, 0.4, glowMat('#fff8e0'), 0, 3.6, 6.09)); cin.children.at(-1).rotation.y = PI;
    K.shaft(cin, { from: [0, 3.6, 6.0], to: [0, 2.2, -6], r0: 0.2, r1: 2.6, color: '#dfe8ff', opacity: 0.12 });
  }

  // ================================================================ the night battle set: a stone wall with battlements, a walkway on top, ladders on the
  // outer face, torches, two rain towers spraying artificial rain, a light tower, wet ground with puddles; a canopy with a
  // make-up mirror for the crew
  const bt = G.battle;
  const TORCH = [], WALLY = 4.0, CAN = [5.6, 6.6];
  let rainL;
  {
    bt.add(flat(80, 60, '#2a2826', 0, 0.004, 4));
    const st = tex(512, 512, stoneDraw); st.wrapS = st.wrapT = THREE.RepeatWrapping;
    const stone = (w, h, d, x, y, z) => { const t = st.clone(); t.repeat.set(Math.max(w, d) / 3, h / 3); t.needsUpdate = true; const m = outline(mesh(new THREE.BoxGeometry(w, h, d), toonMat('#ffffff', { map: t })), 0.016); m.position.set(x, y, z); bt.add(m); return m; };
    stone(30, WALLY, 3, 0, WALLY / 2, 0);
    for (let i = 0; i < 21; i++) stone(0.8, 1.0, 0.55, -14 + i * 1.4, WALLY + 0.5, -1.22);
    stone(30, 0.35, 0.5, 0, WALLY + 0.18, -1.22);
    for (let i = 0; i < 8; i++) stone(1.4, 0.28, 1.0, 8.4 + i * 0.0, 0.14 + i * 0.5, 2.0 + i * 0.0).position.set(10.5 - i * 0.6, 0.25 + i * 0.5, 2.0);
    for (const s of [-1, 1]) { const tw = stone(4, 7.5, 4.2, s * 13, 3.75, 0); void tw; for (let i = 0; i < 3; i++) stone(0.9, 0.9, 0.6, s * 13 + (i - 1) * 1.4, 7.95, -1.8); }
    // ladders on the outer face
    for (const x of [-2.5, 3.2]) { const lg = new THREE.Group(); lg.position.set(x, 0, -3.3); lg.rotation.x = -0.36; bt.add(lg); for (const s of [-1, 1]) lg.add(box(0.07, 5.2, 0.07, '#5a4a32', s * 0.3, 2.6, 0, 0.004)); for (let i = 0; i < 12; i++) lg.add(box(0.6, 0.04, 0.04, '#5a4a32', 0, 0.3 + i * 0.42, 0, 0)); }
    // torches: on the battlements and on poles in the yard (a bowl, a flame sprite, a light)
    for (const [x, y, z] of [[-6.3, WALLY + 1.15, -1.22], [-0.7, WALLY + 1.15, -1.22], [4.9, WALLY + 1.15, -1.22], [-4, 2.4, 3.2], [3.2, 2.4, 3.4], [8.0, 2.4, 5.6]]) {
      if (y < 3) bt.add(cylM(0.05, 0.06, 2.4, '#3a2a1e', x, 1.2, z, 0.004, 8)); bt.add(cylM(0.16, 0.08, 0.18, '#2a2a2c', x, y + 0.05, z, 0.004, 10)); TORCH.push([x, y + 0.3, z, ptLight(bt, [x, y + 0.6, z], '#ff9a40', 2.2, 9, 1.6)]); }
    // rain towers (artificial rain) and the light tower
    for (const x of [-8, 8]) { const rg = new THREE.Group(); rg.position.set(x, 0, 6); bt.add(rg); rg.add(cylM(0.09, 0.12, 9, '#7a7a82', 0, 4.5, 0, 0.006, 10)); const arm = cylM(0.05, 0.05, 7, '#7a7a82', 0, 8.8, -3.5, 0.004, 8); arm.rotation.x = PI / 2; rg.add(arm);
      for (let i = 0; i < 7; i++) rg.add(cylM(0.03, 0.02, 0.12, '#9a9aa2', 0, 8.7, -0.5 - i * 1.0, 0, 6)); rg.add(box(0.8, 0.5, 0.8, '#3a3a40', 0, 0.25, 0, 0.006)); }
    { const lt = new THREE.Group(); lt.position.set(14, 0, 14); bt.add(lt); for (const [x, z] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) lt.add(cylM(0.05, 0.05, 11, '#8a8a92', x, 5.5, z, 0.004, 6)); lt.add(box(1.6, 1.0, 0.6, '#2a2a30', 0, 11.4, 0, 0.008)); const g2 = plane(1.4, 0.8, K.emissive('#d8e4ff', 5), 0, 11.4, -0.31); g2.rotation.y = PI; lt.add(g2); lt.rotation.y = PI * 0.75; }
    // puddles
    for (const [x, z, r] of [[1.5, 4.2, 1.4], [-3.0, 5.2, 1.0], [5.0, 3.6, 0.9], [-0.5, 7.0, 1.6]]) { const p = mesh(new THREE.CircleGeometry(r, 24), K.std('#1a2230', { roughness: 0.08, metalness: 0.6, emissive: '#0e1420', emissiveIntensity: 0.3 }), { cast: false }); p.rotation.x = -PI / 2; p.scale.set(1.3, 0.8, 1); p.position.set(x, 0.012, z); bt.add(p); }
    for (const [x, z] of [[-6, 3.4], [-5.4, 3.9], [7.2, 3.0]]) bt.add(cylM(0.3, 0.28, 0.8, '#5a3a22', x, 0.4, z, 0.008, 14));
    // the crew canopy: chair, make-up case and a mirror with bulbs
    { const cn = canopy('#2a3a5a', 3.0, 2.6, 2.4); cn.position.set(CAN[0], 0, CAN[1]); bt.add(cn);
      const mr = new THREE.Group(); mr.position.set(CAN[0] + 1.0, 0, CAN[1] - 0.9); mr.rotation.y = -0.5; bt.add(mr); mr.add(foldTable(1.0, 0.5, 0.74, '#3a3a40')); mr.add(box(0.8, 0.6, 0.04, '#2a2a30', 0, 1.15, -0.2, 0.006)); mr.add(plane(0.66, 0.46, K.std('#9ab0c8', { roughness: 0.1, metalness: 0.7 }), 0, 1.15, -0.175));
      for (let i = 0; i < 10; i++) { const a = i / 10, x = a < 0.5 ? -0.38 + a * 1.52 : 0.38, y = a < 0.5 ? 1.47 : 1.47 - (a - 0.5) * 1.3; const b = mesh(new THREE.SphereGeometry(0.03, 8, 6), K.emissive('#fff0c8', 2.6), { cast: false }); b.position.set(x, y, -0.17); mr.add(b); }
      mr.add(rbox(0.36, 0.22, 0.26, 0.03, '#8a2a3a', -0.2, 0.87, 0.0, 0.004)); ptLight(bt, [CAN[0] + 0.6, 1.6, CAN[1] - 0.4], '#ffe2b8', 1.5, 5); ptLight(bt, [CAN[0] + 0.2, 1.9, CAN[1] + 1.8], '#ffe8c8', 3.2, 6);
      const bulb = mesh(new THREE.SphereGeometry(0.05, 10, 8), K.emissive('#fff0c8', 1.5), { cast: false }); bulb.position.set(CAN[0], 2.38, CAN[1] - 0.6); bt.add(bulb); }
    // rain: streaks around the camera (placed every frame from the shot's camera)
    const RN = 2600, rg = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(RN * 6), 3));
    rainL = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#c8d8f0', transparent: true, opacity: 0.45, fog: false })); rainL.frustumCulled = false; rainL.visible = false; scene.add(rainL);
  }

  // ================================================================ the dentist's surgery: tiled floor, pale walls, the reclining chair, the lamp on its arm, the
  // tray of instruments, a spittoon, cabinets, diplomas and a smiling-tooth poster, a window
  const dn = G.dentist;
  let denRoom;
  {
    denRoom = K.room({ open: ['front'], w: 5, d: 4.4, h: 2.8, wall: 'plaster', wallColor: '#c4e0d8', floor: 'tiles', floorColor: '#e8ecec', seed: 41, window: { wall: 'left', x: -0.4, y: 1.6, w: 1.3, h: 1.2, view: 'day', light: 1.2 } }); dn.add(denRoom.group);
    const ch = new THREE.Group(); ch.position.set(0, 0, -0.5); dn.add(ch);
    ch.add(cylM(0.3, 0.36, 0.12, '#d8dce0', 0, 0.06, 0, 0.006)); ch.add(cylM(0.09, 0.09, 0.32, '#c8ccd0', 0, 0.26, 0, 0.004));
    ch.add(rbox(0.66, 0.14, 0.7, 0.06, '#4a9a9a', 0, 0.5, 0.05, 0.008)); const bk = rbox(0.62, 0.9, 0.14, 0.06, '#4a9a9a', 0, 0.9, -0.36, 0.008); bk.rotation.x = -0.45; ch.add(bk); const hr = rbox(0.34, 0.2, 0.12, 0.05, '#4a9a9a', 0, 1.42, -0.62, 0.006); hr.rotation.x = -0.45; ch.add(hr);
    const lr = rbox(0.56, 0.12, 0.7, 0.05, '#4a9a9a', 0, 0.42, 0.62, 0.008); lr.rotation.x = 0.35; ch.add(lr); for (const s of [-1, 1]) ch.add(rbox(0.1, 0.06, 0.5, 0.03, '#3a3a40', s * 0.38, 0.72, 0.0, 0.004));
    const arm = new THREE.Group(); arm.position.set(0.55, 0, -0.9); dn.add(arm); arm.add(cylM(0.05, 0.05, 2.0, '#d8dce0', 0, 1.0, 0, 0.004)); const a2 = cylM(0.035, 0.035, 0.9, '#d8dce0', -0.3, 1.95, 0.25, 0.004); a2.rotation.set(0.5, 0, 0.9); arm.add(a2);
    const lh = new THREE.Group(); lh.position.set(-0.6, 1.88, 0.55); lh.rotation.x = 0.9; arm.add(lh); lh.add(rbox(0.34, 0.12, 0.2, 0.05, '#e8ecf0', 0, 0, 0, 0.006)); lh.add(plane(0.26, 0.12, K.emissive('#fffbe8', 1.4), 0, -0.065, 0)); lh.children.at(-1).rotation.x = PI / 2;
    ptLight(dn, [-0.7, 2.1, 0.8], '#fffbe8', 0.7, 4);
    const tr = new THREE.Group(); tr.position.set(0.85, 0, 0.1); dn.add(tr); tr.add(cylM(0.03, 0.03, 0.95, '#c8ccd0', 0, 0.47, 0, 0.004)); tr.add(box(0.5, 0.03, 0.34, '#e8ecf0', 0, 0.96, 0, 0.004)); for (let i = 0; i < 5; i++) { const ins = cylM(0.006, 0.006, 0.18, '#a8b0b8', -0.15 + i * 0.07, 0.985, 0, 0, 6); ins.rotation.x = PI / 2; tr.add(ins); }
    { const sp = new THREE.Group(); sp.position.set(-0.6, 0, -0.5); dn.add(sp); sp.add(cylM(0.04, 0.04, 0.8, '#d8dce0', 0, 0.4, 0, 0.004)); sp.add(cylM(0.14, 0.08, 0.12, '#f4f6f8', 0, 0.86, 0, 0.006)); sp.add(cylM(0.035, 0.035, 0.1, '#7ac8e8', 0.06, 0.95, 0, 0)); }
    { const cab = new THREE.Group(); cab.position.set(1.4, 0, -1.9); dn.add(cab); cab.add(box(1.6, 0.9, 0.55, '#f4f4f0', 0, 0.45, 0, 0.008)); for (let i = 0; i < 4; i++) cab.add(box(0.36, 0.02, 0.02, '#8a8a92', -0.6 + i * 0.4, 0.75, 0.28, 0)); cab.add(box(1.6, 0.04, 0.58, '#dfe4e8', 0, 0.92, 0, 0.004));
      cab.add(cylM(0.07, 0.06, 0.16, '#7ac8e8', -0.4, 1.02, 0, 0.003)); cab.add(box(0.3, 0.12, 0.2, '#ffffff', 0.3, 1.0, 0, 0.003)); }
    const dc = denRoom.decor('back'); if (dc) { for (const [x, sd] of [[-1.4, 0], [-0.7, 1]]) { dc.add(box(0.52, 0.4, 0.03, '#6a4a2a', x, 1.75, 0.01, 0.004)); dc.add(plane(0.46, 0.34, toonMat('#ffffff', { map: tex(240, 180, diplomaDraw(sd)) }), x, 1.75, 0.03)); }
      dc.add(plane(0.7, 0.95, toonMat('#ffffff', { map: tex(300, 400, toothPoster) }), 1.2, 1.75, 0.02)); }
  }

  // ================================================================ the western town, 2023: a dirt street, false-front wooden buildings with signs (saloon, store,
  // hotel, barber), porches and boardwalks, hitching rails, a trough, barrels, a wagon wheel, telegraph poles, mesas far off;
  // the modern crew: a digital camera on a tripod, a monitor, the director's chair
  const ws = G.west;
  {
    ws.add(flat(200, 200, '#c8a070', 0, 0.002, 0));
    K.patch(ws, 9, 80, (c, W, H) => { c.fillStyle = '#b08a5a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { c.fillStyle = ['#9a7a4a', '#c89e6a', '#a8845a'][i % 3]; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 6, 3); } c.strokeStyle = 'rgba(80,60,40,0.3)'; c.lineWidth = 6; for (const x of [0.35, 0.65]) { c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * x, H); c.stroke(); } }, { x: 0, z: -10, y: 0.006 });
    const front = (x, z, w, h, col, sign, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; ws.add(g);
      const pt = tex(256, 256, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, i * H / 16, W, 3); } }); pt.wrapS = pt.wrapT = THREE.RepeatWrapping; pt.repeat.set(w / 3, h / 3);
      g.add(box(w, h, 5, toonMat('#ffffff', { map: pt }), 0, h / 2, -2.5, 0.016)); g.add(box(w * 0.92, 1.4, 0.15, toonMat('#ffffff', { map: pt }), 0, h + 0.7, 0, 0.012));
      g.add(plane(w * 0.7, 0.9, toonMat('#ffffff', { map: tex(512, 128, westSign(sign)) }), 0, h + 0.65, 0.08));
      g.add(box(w, 0.12, 2.2, '#7a5a3a', 0, 0.3, 1.1, 0.008)); g.add(box(w, 0.1, 2.3, '#6a4a2e', 0, 3.0, 1.15, 0.008)); for (const s of [-0.46, 0.46, 0]) g.add(cylM(0.06, 0.07, 2.7, '#6a4a2e', s * w, 1.65, 2.1, 0.006, 8));
      for (const s of [-0.28, 0.28]) { g.add(box(0.9, 1.2, 0.08, '#4a3a2a', s * w, 1.5, 0.02, 0.006)); g.add(plane(0.75, 1.05, toonMat('#2a3440'), s * w, 1.5, 0.07)); g.add(box(0.9, 1.0, 0.08, '#4a3a2a', s * w, 4.2, 0.02, 0.006)); g.add(plane(0.75, 0.85, toonMat('#3a4450'), s * w, 4.2, 0.07)); }
      g.add(box(1.2, 2.2, 0.1, '#5a3a22', 0, 1.4, 0.03, 0.006)); return g; };
    front(-7.5, -4, 7, 5.4, '#a8744a', 'SALOON', PI / 2); front(-7.5, -12, 6, 4.8, '#8a6a4a', 'ALMACÉN', PI / 2); front(-7.5, 4.5, 6, 4.6, '#b8925e', 'BARBERÍA', PI / 2);
    front(7.5, -3, 7, 6.0, '#c89868', 'HOTEL', -PI / 2); front(7.5, -11.5, 6, 4.6, '#9a7050', 'BANCO', -PI / 2); front(7.5, 5.5, 6, 4.4, '#a88058', 'HERRERÍA', -PI / 2);
    for (const [x, z] of [[-5.6, 0.5], [5.6, 1.5]]) { ws.add(box(0.08, 1.0, 2.6, '#6a4a2e', x, 0.9, z, 0.004)); for (const dz of [-1.2, 1.2]) ws.add(cylM(0.05, 0.05, 1.0, '#6a4a2e', x, 0.5, z + dz, 0.004, 8)); }
    ws.add(box(0.7, 0.55, 1.8, '#6a4a2e', -5.0, 0.28, 3.2, 0.008)); ws.add(plane(0.6, 1.7, toonMat('#4a7a9a'), -5.0, 0.56, 3.2)); ws.children.at(-1).rotation.x = -PI / 2;
    for (const [x, z] of [[5.2, -1.4], [5.5, -0.8], [-5.3, -6.5]]) ws.add(cylM(0.3, 0.27, 0.85, '#6a4a2e', x, 0.43, z, 0.008, 14));
    { const wh = mesh(new THREE.TorusGeometry(0.6, 0.05, 6, 24), toonMat('#5a3a22')); wh.position.set(-5.7, 0.62, -2.0); wh.rotation.y = PI / 2; ws.add(outline(wh, 0.006)); }
    for (let i = 0; i < 4; i++) { const z = -30 + i * 14; ws.add(cylM(0.1, 0.12, 7, '#6a4a2e', 10.5, 3.5, z, 0.006, 8)); ws.add(box(1.6, 0.1, 0.1, '#6a4a2e', 10.5, 6.6, z, 0.004)); }
    for (const [x, z, s, sd] of [[-12, -20, 1.2, 1], [13, -24, 1.0, 2], [-14, 10, 1.3, 3], [12, 14, 1.1, 4]]) { const cc = F.cactus(sd, s); cc.position.set(x, 0, z); ws.add(cc); }
    F.mesas(ws, { seed: 4, n: 16, dist: 200, arc: PI * 1.6, center: PI });
    // the modern crew in the street: a digital cinema camera on sticks, a monitor on a C-stand, the director's chair
    { const cam = new THREE.Group(); cam.position.set(3.0, 0, 6.6); cam.rotation.y = Math.atan2(0.5 - 3.0, 1.0 - 6.6); ws.add(cam); for (let i = 0; i < 3; i++) { const a = i * 2.1, l = cylM(0.015, 0.012, 1.4, '#2a2a30', Math.sin(a) * 0.25, 0.66, Math.cos(a) * 0.25, 0.003, 6); l.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); cam.add(l); }
      cam.add(rbox(0.18, 0.18, 0.3, 0.03, '#1a1a1e', 0, 1.45, 0, 0.004)); const ln = cylM(0.06, 0.05, 0.16, '#111', 0, 1.45, 0.22, 0.003); ln.rotation.x = PI / 2; cam.add(ln); cam.add(rbox(0.16, 0.1, 0.02, 0.01, '#2a2a30', 0.16, 1.55, 0, 0.002));
      const mon = new THREE.Group(); mon.position.set(4.4, 0, 6.9); mon.rotation.y = -0.4; ws.add(mon); mon.add(cylM(0.02, 0.02, 1.4, '#c8ccd4', 0, 0.7, 0, 0.003, 6)); mon.add(rbox(0.5, 0.32, 0.05, 0.02, '#1a1a1e', 0, 1.5, 0, 0.004)); mon.add(plane(0.44, 0.26, glowMat('#ffffff', { map: tex(256, 160, screamDraw({ lines: false })) }), 0, 1.5, 0.03));
      const dch = directorChair(tex(256, 96, chairDraw('DIRECTOR'))); dch.position.set(2.2, 0, 7.4); dch.rotation.y = PI - 0.5; ws.add(dch); }
  }

  // ---------------------------------------------------------------- cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const you = mk(PAL.you, 3, 1.1), youOld = mk(PAL.youOld, 3, 1.08), archer = mk(PAL.archer, 5, 1.05), warrior = mk(PAL.warrior, 7, 0.84), director = mk(PAL.director, 9, 1.0), dentist = mk(PAL.dentist, 11, 1.0),
    makeup = mk(PAL.makeup, 13, 0.95), editor = mk(PAL.editor, 15, 0.98), hob1 = mk(PAL.hob1, 17, 0.56), hob2 = mk(PAL.hob2, 19, 0.53);
  const crew = CREW.map((p, i) => mk(p, 31 + i * 2, 0.97 + 0.05 * hash(i, 3)));
  const extras = [0, 1, 2, 3, 4].map((i) => mk(PAL.extra, 51 + i * 2, 1.0 + 0.06 * hash(i, 5)));
  const aud = AUD.map((p, i) => mk(p, 71 + i * 2, 0.95 + 0.06 * hash(i, 6)));
  cast({ you, youOld, archer, warrior, director, dentist, makeup, editor, hob1, hob2 });
  crew.forEach((c, i) => cast({ ['crew' + i]: c })); extras.forEach((c, i) => cast({ ['extra' + i]: c })); aud.forEach((c, i) => cast({ ['aud' + i]: c }));
  const everyone = [you, youOld, archer, warrior, director, dentist, makeup, editor, hob1, hob2, ...crew, ...extras, ...aud];
  // costumes
  addScream(you); addGrit(you); addHair(you, '#4a3222', { len: 0.62, a0: 0.7, top: -0.02 }); addCape(you, '#4a5236', { len: 0.95, clasp: '#a8a8b0' }); addGear(you, { scabbard: true });
  addHair(youOld, '#c8c6c0', { len: 0.42, a0: 0.7 }); addGear(youOld, { belt: '#3a2a1e' });
  addHair(archer, '#ead48e', { len: 0.66, flare: 1.0, a0: 0.7, top: -0.02 }); addGear(archer, { quiver: true, belt: '#5a4632' });
  addHair(warrior, '#c4602a', { len: 0.32 }); addGear(warrior, { shield: true, belt: '#3a2a1e' });
  addShorts(director, '#b8a47a'); addMask(dentist, '#9ad0d8');
  addCape(hob1, '#3a5a36', { len: 0.62, w0: 0.3, w1: 0.4, top: 0.66 }); addCape(hob2, '#6a6a5a', { len: 0.6, w0: 0.3, w1: 0.4, top: 0.66 });
  extras.forEach((c, i) => { addMonster(c, i); c.sword = gripSword(c, { steel: '#9aa0a8', guard: '#3a3a3e', len: 0.72 }); });
  you.sword = gripSword(you, {});

  // ---------------------------------------------------------------- props that move
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const helmP = prop(helmet('#4c4a48')), swordP = prop(sword()), beltP = prop(smallBelt()), toothP = prop(tooth()), glueP = prop(glueTube(tex(256, 96, glueDraw))), drillP = prop(drill()), megaP = prop(megaphone());
  const slateP = prop(clapper(slateD.tex)), bootP = prop(bootInsert(), 1.0), boomP = prop(micBoom()), handA = prop(handInsert('#a83a3a', '#f0dcc8')), handB = prop(handInsert('#a83a3a', '#f0dcc8'));
  const popP = prop((() => { const g = new THREE.Group(); g.add(cylM(0.07, 0.05, 0.16, '#e83a3a', 0, 0, 0, 0.004)); for (let i = 0; i < 8; i++) g.add(ball(0.02, '#fff6dc', (hash(i, 1) - 0.5) * 0.1, 0.09 + 0.02 * hash(i, 2), (hash(i, 3) - 0.5) * 0.1, 0)); return g; })());

  // ---------------------------------------------------------------- helpers
  const headTop = (c, up = 0.62) => headW(c).add(V(0, up * c.root.scale.x, 0));
  const mouthOf = (c) => front(c, 0.42, 0, -0.2);
  // the right leg (kick): hip > 0 swings it back, < 0 forward; knee > 0 bends it
  const kickLeg = (c, hip, knee) => { const L = c.legs[0]; L.pivot.rotation.x = hip; L.knee.rotation.x = knee; };
  const toeOf = (c) => { c.root.updateMatrixWorld(true); return c.legs[0].boot.localToWorld(V(0, 0, 0.14)); };
  // a prop sword in one hand: grip at the hand, blade along dir (world)
  const _q = new THREE.Quaternion();
  const holdSword = (c, side, target, dir, o = {}) => { reach(c, side, target, o); const h = handOf(c, side); swordP.visible = true; swordP.position.copy(h); _q.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); swordP.quaternion.copy(_q); if (o.roll) swordP.rotateY(o.roll); swordP.scale.setScalar(1); if (c.hilt) c.hilt.visible = false; };
  // the pyre: smoke columns, embers and the warm glow (slow < 1 for slow motion; big for the aerial shot)
  function pyreFX(t, o = {}) {
    const sl = o.slow ?? 1, tt = t * sl, C = W3('pyre', PYC[0], 0, PYC[1]), n = o.n ?? 26, big = o.big ?? 1;
    for (let i = 0; i < n; i++) { const u = (tt * (0.07 + 0.03 * hash(i, 1)) + hash(i, 2)) % 1, sx = (hash(i, 3) - 0.5) * 2.2, sz = (hash(i, 4) - 0.5) * 1.4;
      const p = C.clone().add(V(sx * (1 - u * 0.4) + 1.6 * u * u * big, 0.6 + u * 7.5 * big, sz + 0.5 * u * big));
      spr('smoke', p, (0.9 + 3.2 * u) * big, { op: 0.55 * Math.sin(PI * Math.min(1, u * 1.3)) * (o.op ?? 1), col: u < 0.3 ? '#8a8682' : '#b4b2ae', rot: hash(i, 5) * 6 + tt * 0.2 }); }
    for (let i = 0; i < (o.embers ?? 22); i++) { const u = (tt * (0.35 + 0.25 * hash(i, 7)) + hash(i, 8)) % 1;
      const p = C.clone().add(V((hash(i, 9) - 0.5) * 2.4 + 0.3 * Math.sin(tt * 2 + i), 0.4 + u * 3.2, (hash(i, 10) - 0.5) * 1.5 + 0.2 * Math.cos(tt * 1.7 + i)));
      spr('ember', p, 0.07 + 0.05 * hash(i, 11), { add: true, op: (1 - u) * 0.95 }); }
    light(C.clone().add(V(0, 1.0, 0.6)), '#ff7a30', (o.glow ?? 1.6) * (0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3)), 9, 1.4);
  }
  // sound rings of the scream, from the mouth upwards
  function shout(c, t, t0, n = 3, up = 0.6) { if (t < t0) return; const m = headW(c).add(V(0, 0.15, 0)); for (let i = 0; i < n; i++) { const u = ((t - t0) * 1.5 + i / n) % 1; spr('wave', m.clone().add(V(0, 0.3 + u * up, 0.1)), 0.35 + 1.1 * u, { op: 0.85 * (1 - u), rot: PI / 2 }); } }
  // pain on the toe: red throb, jagged lines, stars
  function painAt(P0, t, t0, k = 1, s = 1) { if (t < t0) return 0; const th = Math.pow(Math.max(0, Math.sin(2 * PI * 2.3 * (t - t0))), 3) * k;
    spr('glow', P0, (0.25 + 0.3 * th) * s, { add: true, col: '#ff3a2a', op: 0.85 * k });
    spr('pain', P0, (0.32 + 0.12 * th) * s, { op: k, rot: (t - t0) * 0.6 });
    spr('ring', P0, (0.2 + 0.4 * (((t - t0) * 1.4) % 1)) * s, { op: (1 - ((t - t0) * 1.4) % 1) * k });
    for (let i = 0; i < 3; i++) { const a = (t - t0) * 2.2 + i * 2.1; spr('star', P0.clone().add(V(Math.cos(a) * 0.16 * s, 0.1 * s + 0.04 * Math.sin(a * 2), Math.sin(a) * 0.16 * s)), 0.07 * s * k, { rot: a }); }
    return th; }
  // the crew at work at the forest edge (for the shots that see them)
  function crewWork(t, o = {}) {
    if (!o.noOp) guy(crew[0], t, 'pyre', DOLLY[0] - 0.05, DOLLY[1] + 0.75, { yaw: PI, pose: 'hold', expr: 'neutral', at: W3('pyre', 0, 1.2, 0.1) });
    if (!o.noBoom) { guy(crew[2], t, 'pyre', -2.3, 2.3, { face: [0, 0.1], pose: 'hold', expr: 'neutral', at: W3('pyre', 0, 1.4, 0.1) });
      const d = V(2.3, 0, -2.2).normalize(), Cb = W3('pyre', -2.3 + d.x * 0.3, 2.05 + 0.02 * Math.sin(t * 1.3), 2.3 + d.z * 0.3); boomP.visible = true; boomP.position.copy(Cb); boomP.rotation.set(0, Math.atan2(-d.z, d.x), -0.32);
      const ax = V(d.x * Math.cos(0.32), -Math.sin(0.32), d.z * Math.cos(0.32)); reach(crew[2], -1, Cb.clone().addScaledVector(ax, -0.1)); reach(crew[2], 1, Cb.clone().addScaledVector(ax, -0.5)); }
    if (!o.noGrip) guy(crew[4], t, 'pyre', 3.3, 1.9, { face: [2.9, 1.3], pose: 'hold', expr: 'neutral', at: W3('pyre', 0, 1.3, 0.1) });
    if (!o.noDir) guy(director, t, 'pyre', DIRV[0], DIRV[1], { yaw: PI, pose: 'think', expr: 'neutral', at: W3('pyre', VIL[0], 1.07, VIL[1]) });
    if (!o.noScript) guy(crew[5], t, 'pyre', VIL[0] - 0.9, VIL[1] + 1.4, { yaw: PI + 0.3, pose: 'hold', expr: 'neutral', mouth: o.talk ? 'babble' : 0 });
  }
  // the battle: rain around the camera, torch flames and flicker
  let rainOn = null;
  function battleFX(t, k = 1) { for (const [x, y, z, L] of TORCH) { const P0 = W3('battle', x, y, z); for (let i = 0; i < 3; i++) spr('flame', P0.clone().add(V(0.04 * Math.sin(t * 13 + i * 2 + x), 0.12 * i, 0)), (0.42 - 0.08 * i) * (0.9 + 0.15 * Math.sin(t * 17 + i + z)), { add: true, op: 0.95 });
    spr('glow', P0, 1.2, { add: true, col: '#ff8a30', op: 0.35 }); L.intensity = 2.2 * (0.8 + 0.2 * Math.sin(t * 11 + x) * Math.sin(t * 7.3 + z)); } rainOn = k; }
  // the slate in front of the lens, held by two hands (take n, snaps at ts)
  function slateAt(P0, yaw, t, take, ts, o = {}) { slateD.draw(take, slateDraw(take)); const r0 = V(Math.cos(yaw), 0, -Math.sin(yaw)), ex = o.exit ? sstep(ts + 0.1, ts + 0.38, t) : 0;
    P0 = P0.clone().addScaledVector(r0, -0.7 * ex).add(V(0, -0.55 * ex, 0)); place(slateP, P0, yaw, { rx: o.rx || 0, rz: (o.rz || 0) + 0.5 * ex }); slateP.userData.stick.rotation.z = t < ts - 0.32 ? 0.55 : t < ts ? 0.55 * (1 - sstep(ts - 0.12, ts, t)) + 0.0 : 0;
    const r = V(Math.cos(yaw), 0, -Math.sin(yaw)), f = V(Math.sin(yaw), 0, Math.cos(yaw));
    place(handA, P0.clone().addScaledVector(r, -0.2).add(V(0, 0.07, 0)).addScaledVector(f, -0.03), yaw + PI / 2, { rz: 0.2, rx: -0.3 });
    if (o.two) place(handB, P0.clone().addScaledVector(r, 0.25).add(V(0, 0.31 + 0.05 * pulse(t, ts - 0.4, ts - 0.05, 0.1), 0)).addScaledVector(f, 0.02), yaw - PI / 2, { rz: -0.4, rx: 0.2 }); }
  const inFront = (set, F, dist, dx = 0, dy = 0) => { const p = V(...F.pos), l = V(...F.look), f = l.clone().sub(p).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f);
    return W3(set, 0, 0, 0).add(p.addScaledVector(f, dist).addScaledVector(r, dx).addScaledVector(u, dy)); };
  const yawToward = (P, F, set) => { const p = W3(set, ...F.pos); return Math.atan2(p.x - P.x, p.z - P.z); };
  const tapFoot = (c, t) => { const L = c.legs[1]; L.knee.rotation.x = 0.25 * Math.max(0, Math.sin(t * 9)); };

  // ================================================================ shots
  const HK = [0, 1.38, 0.1], HS = [0, 1.71, 0.1];                     // your head kneeling / standing at the kick mark
  const TY = [-1.35, 0.7], YAW_T = -2.775;                            // the title: you facing the camera, the crew behind you
  const FLH = [FLANK[0], 1.38, FLANK[1]], YEND = 1.75;                 // kneeling at the flank of the pyre, facing it
  const KY = [[12.23, -9.4, 0.85], [13.95, -1.8, 0.4]];
  const BOOTF = S.aimFrom([BOOTP[0] + 0.3, 1.15, BOOTP[1] + 0.75], [BOOTP[0] + 0.03, 0.12, BOOTP[1] + 0.1], { fov: 40, sy: 0.4 });                 // your run to the pyre
  const SLATE_F = PL([-0.12, 1.42, 4.98], [0.02, 1.3, 3.9], 42);         // the slate in front of the lens
  const TK = [PL([0.95, 1.25, 4.25], [0.0, 1.0, 0.4], 40), PL([0.35, 1.05, 3.95], [-0.15, 1.05, 0.5], 42), PL([1.25, 1.35, 4.05], [0.1, 1.05, 0.35], 38)];
  const shots = {
    // ---------------------------------------------------------------- the hook: on your knees by the smoking pyre, screaming at the sky; the crane comes down
    hook: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [S.move(S.aim(HK, { d: 5.0, yaw: 0.34, pitch: 0.06, fov: 40, sy: 0.44 }), S.aim(HK, { d: 4.3, yaw: 0.16, pitch: -0.24, fov: 40, sy: 0.42 }), { ease: 'io' })]),
      act(c) { const t = c.t;
        guy(you, t, 'pyre', YK[0], YK[1], { yaw: 0, kneel: 1, expr: 'angry', mouth: 0.4, at: W3('pyre', 0.3, 9, 4), headPitch: -0.12, pose: 'open', lean: -0.06 }); screamOn(you, t, 1);
        capeAt(you, t, { wind: 0.35, drape: 1 }); shout(you, t, 0.3, 3, 0.8); pyreFX(t);
        c.focus = headW(you); } },
    // ...it carries real pain: the boot, throbbing
    hookb: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [S.push(null, S.aimFrom([BOOTP[0] + 1.3, 0.55, BOOTP[1] + 0.55], [BOOTP[0] + 0.05, 0.2, BOOTP[1] + 0.05], { fov: 40, sy: 0.4 }), 0.72)]),
      act(c) { const t = c.t, t0 = c.word('dolor');
        const th = Math.pow(Math.max(0, Math.sin(2 * PI * 2.3 * (t - t0))), 3) * (t > t0 ? 1 : 0);
        place(bootP, W3('pyre', BOOTP[0], 0, BOOTP[1]), 0.75, { s: 1 + 0.07 * th }); bootP.userData.xr.forEach((m) => { m.visible = true; });
        const toe = bootP.localToWorld(bootP.userData.toe.clone()); painAt(toe, t, t0, 1, 0.65); c.chroma = 0.012 * th; pyreFX(t, { n: 14, embers: 14 });
        if (t > t0) spr('excl', toe.clone().add(V(0.05, 0.36, 0.05)), 0.2 * sstep(t0, t0 + 0.15, t), { rot: 0.2 });
        c.focus = toe; } },

    // ---------------------------------------------------------------- you, the ranger: the cape in the wind, the sword; the crew behind you
    title: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [S.orbit([TY[0], 1.62, TY[1]], S.aim([TY[0], 1.62, TY[1]], { d: 5.6, yaw: YAW_T - 0.18, pitch: -0.06, fov: 40, sy: 0.42 }), 0.34, { ease: 'io' })]),
      act(c) { const t = c.t, tr = c.word('aragorn'), k = sstep(tr - 0.1, tr + 0.45, t), yw = YAW_T + 0.12;
        guy(you, t, 'pyre', TY[0], TY[1], { yaw: yw, expr: [[4.63, 'neutral'], [5.05, 'smirk']], at: [[4.63, W3('pyre', 3, 1.7, 4)], [5.0, 'cam']], headPitch: [[4.63, 0.2], [5.0, 0, { dur: 0.4 }]], pose: 'hips' });
        const f = V(Math.sin(yw), 0, Math.cos(yw)), rt = V(-f.z, 0, f.x), base = W3('pyre', TY[0], 0, TY[1]).addScaledVector(f, 0.32).addScaledVector(rt, 0.36);
        const hand = base.clone().add(V(0, lerp(0.82, 1.42, k), 0)), dir = V(0, -1, 0).addScaledVector(rt, 0.12).lerp(V(0, 1, 0).addScaledVector(rt, 0.3).addScaledVector(f, 0.12), k);
        if (k > 0 && k < 1) dir.addScaledVector(f, Math.sin(PI * k) * 1.1); holdSword(you, -1, hand, dir);
        if (k > 0.85) spr('spark', swordP.localToWorld(V(0, 0.75, 0)), 0.22 * pulse(t, tr + 0.4, tr + 0.9), { add: true, rot: t * 4 });
        capeAt(you, t, { wind: 0.6 });
        crewWork(t, { noBoom: true }); guy(crew[1], t, 'pyre', 1.3, 5.6, { yaw: PI - 0.4, pose: 'hold', expr: 'happy', mouth: 'babble' });
        guy(archer, t, 'pyre', 1.9, 3.2, { face: [TY[0], TY[1]], expr: 'neutral', pose: 'hold' }); guy(warrior, t, 'pyre', 2.6, 3.6, { face: [TY[0], TY[1]], expr: 'happy', pose: 'hips' });
        pyreFX(t, { n: 16 });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- New Zealand: over the lake to the golden tussock, the forest edge and the film camp
    nz: { set: 'nz', cap: 0.72,
      cam: S.path('nz', [{ t: 7.07, ...PL([-68, 62, 172], [6, 0, 30], 44) }, { t: 8.6, ...PL([-18, 30, 92], [12, 1, 14], 44) }, { t: 10.51, ...PL([31, 7.0, 41], [14.5, 1.5, 14], 44) }]),
      act(c) { const t = c.t;
        pyreFX(t, { big: 2.2, n: 18, embers: 0, glow: 0 });
        const cp = (x, z) => [CAMPC[0] + x, CAMPC[1] + z];
        guy(crew[0], t, 'nz', null, null, { walk: walkPath(t, [[7.0, ...cp(-6, 6)], [10.6, ...cp(2, 0)]]), expr: 'happy' });
        guy(crew[1], t, 'nz', null, null, { walk: walkPath(t, [[7.0, ...cp(4, -2)], [10.6, ...cp(-2, 3)]]), expr: 'neutral' });
        guy(crew[3], t, 'nz', ...cp(5.6, 3.0), { face: cp(5.6, 3.6), pose: 'hold' }); guy(crew[4], t, 'nz', ...cp(6.6, 4.4), { face: cp(5.6, 3.6), pose: 'talk', mouth: 'babble' });
        guy(crew[5], t, 'nz', ...cp(-1.2, 3.0), { face: cp(-2, 4), pose: 'talk', mouth: 'babble' }); guy(makeup, t, 'nz', ...cp(1.4, -3.0), { face: cp(2, -5), pose: 'hold' });
        guy(archer, t, 'nz', null, null, { walk: walkPath(t, [[7.0, ...cp(-3, -1)], [10.6, ...cp(-7, -6)]]) }); guy(warrior, t, 'nz', null, null, { walk: walkPath(t, [[7.0, ...cp(-2.2, -0.4)], [10.6, ...cp(-6.4, -5.2)]]) });
        guy(you, t, 'nz', null, null, { walk: walkPath(t, [[7.0, ...cp(-1.0, 1.0)], [10.6, ...cp(-5.0, -3.8)]]) }); capeAt(you, t, { wind: 0.4 });
        c.focus = W3('nz', CAMPC[0], 1, CAMPC[1]); } },

    // ---------------------------------------------------------------- today: a hard scene. The slate; the director calls it
    pyre: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [{ ...S.handheld(S.hold(SLATE_F), 'calm', 2), t1: 11.42 },
        { cut: true, ...S.push(null, S.mcu([1.55, 1.555, 4.55], { yaw: PI + 0.62, pitch: -0.02, fov: 40, sx: 0.5, sy: 0.42 }), 0.9) }]),
      act(c) { const t = c.t, te = c.word('escena');
        if (t < 11.42) { const P0 = inFront('pyre', SLATE_F, 1.0, 0, -0.02); slateAt(P0, yawToward(P0, SLATE_F, 'pyre'), t, 1, te + 0.05); }
        guy(director, t, 'pyre', 1.55, 4.55, { yaw: PI - 0.15, expr: t < 11.6 ? 'neutral' : 'angry', mouth: t > 11.5 ? 'babble' : 0, pose: 'idle', at: W3('pyre', -4, 1.4, 0.6) });
        holdIn(director, megaP, -1, { f: 0.22, r: 0.34, dy: -0.88, rx: 0.5 });
        { const h = headW(director), d = W3('pyre', -4, 1.5, 0.6).sub(h).normalize(), k = sstep(11.5, 11.75, t); reach(director, 1, h.clone().addScaledVector(d, 0.35 + 0.4 * k).add(V(0, -0.55 + 0.2 * k, 0))); }
        crewWork(t, { noDir: true }); pyreFX(t);
        guy(you, t, 'pyre', -6.0, 0.8, { face: [0, -2.6], expr: 'neutral' }); capeAt(you, t, { wind: 0.3 }); guy(archer, t, 'pyre', -6.8, 1.5, { face: [0, -2.6] }); guy(warrior, t, 'pyre', -6.9, 0.2, { face: [0, -2.6] });
        c.focus = t < 11.42 ? slateP.position : headW(director); } },
    // you and your friends arrive at the pyre at a run (tracking); the burnt pile, the helmets
    pyre2: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [{ t1: 'hoguera', fn: (u, c) => { const w = walkPath(c.t, KY, { run: true, face: [0, -2.6] }); return PL([Math.min(w.x + 4.2, 1.2), 1.3, 2.7], [w.x - 0.2, 1.1, 0.7], 40); }, meta: { move: 'truck', size: 'ms' } },
        { cut: true, ...S.push(null, PL([1.25, 0.95, -0.55], [0.45, 0.6, -1.75], 40), 0.8) }]),
      act(c) { const t = c.t;
        const Wy = walkPath(t, KY, { run: true, face: [0, -2.6] }), Wa = walkPath(t, [[12.23, -9.0, 1.45], [14.05, -2.6, 1.35]], { run: true, face: [0, -2.6] }), Ww = walkPath(t, [[12.23, -10.0, -0.25], [14.15, -2.8, -0.35]], { run: true, scale: 0.84, face: [0, -2.6] });
        guy(you, t, 'pyre', null, null, { walk: Wy, expr: t < 13.9 ? 'neutral' : 'shock', at: W3('pyre', 0, 0.8, -2.6) }); capeAt(you, t, { wind: Wy.vn * 0.8 + 0.2 });
        guy(archer, t, 'pyre', null, null, { walk: Wa, expr: t < 14 ? 'neutral' : 'shock', at: W3('pyre', 0, 0.8, -2.6) }); guy(warrior, t, 'pyre', null, null, { walk: Ww, expr: t < 14.1 ? 'angry' : 'shock', at: W3('pyre', 0, 0.8, -2.6) });
        pyreFX(t);
        c.focus = t < 13.75 ? headW(you) : W3('pyre', 0.45, 0.6, -1.75); } },
    // a small belt in the ash: you think your friends are dead
    pyre3: { set: 'pyre', cap: 0.88,
      cam: S.cams('pyre', [{ t1: 'muerto', ...S.push(null, S.aim([-2.0, 0.95, -1.95], { d: 3.8, yaw: 0.95, pitch: -0.1, fov: 40, sy: 0.45 }), 0.9) },
        { cut: true, ...S.truck(null, S.aim([-2.85, 1.2, -2.15], { d: 6.2, yaw: 1.25, pitch: 0.1, fov: 40, sy: 0.44 }), 0.5, { ease: 'linear' }) }]),
      act(c) { const t = c.t, th = c.word('hobbits'), k = sstep(th - 0.2, th + 0.5, t);
        guy(you, t, 'pyre', -2.3, -1.95, { yaw: PI / 2, kneel: 1, lean: 0.32 * (1 - 0.5 * k), headPitch: 0.3, expr: t < th ? 'neutral' : 'sad', at: beltP });
        const A = W3('pyre', -1.72, 0.12, -1.95), B = front(you, 0.5, 0, -0.5); place(beltP, A.clone().lerp(B, k), PI / 2, { rx: 0.3 * k, rz: 0.4 });
        for (const s of [-1, 1]) reach(you, s, beltP.position.clone().add(V(0, 0.02, s * 0.07)));
        if (t > th - 0.1) for (let i = 0; i < 5; i++) { const u = clamp01((t - th + 0.1) / 0.9); spr('smoke', A.clone().add(V((hash(i, 1) - 0.5) * 0.4, 0.1 + u * 0.4, (hash(i, 2) - 0.5) * 0.4)), 0.25 + 0.3 * u, { op: 0.6 * (1 - u), col: '#8a8680' }); }
        guy(archer, t, 'pyre', -3.3, -1.35, { face: [-1.72, -1.95], expr: 'sad', headPitch: 0.35, at: beltP }); guy(warrior, t, 'pyre', -3.25, -3.35, { face: [-1.72, -1.95], expr: 'sad', headPitch: 0.3, at: beltP });
        if (t > 17.15) { handsToFace(archer, 0.6 * sstep(17.3, 17.8, t)); }
        capeAt(you, t, { wind: 0.25, drape: 1 }); pyreFX(t);
        c.focus = t < 17.15 ? beltP.position : headW(archer); } },

    // ---------------------------------------------------------------- the plan: with rage, a kick at a helmet (it rolls), down on your knees
    plan: { set: 'pyre', cap: 0.88,
      cam: S.cams('pyre', [S.truck(null, PL([3.4, 0.75, 3.7], [0.05, 0.95, 0.3], 40), 0.7, { ease: 'io' })]),
      act(c) { const t = c.t, tk = c.word('patada'), u = t - tk;
        guy(you, t, 'pyre', YK[0], YK[1], { yaw: 0, expr: 'angry', mouth: u > -0.05 && u < 0.4 ? 0.6 : 0.1, at: helmP, pose: [[18.2, 'idle'], [18.4, 'fist'], [tk - 0.3, 'open']], lean: -0.1 * pulse(t, tk - 0.3, tk + 0.4) });
        const wind = sstep(tk - 0.45, tk - 0.1, t) * (1 - sstep(tk - 0.1, tk + 0.05, t)), sw = sstep(tk - 0.1, tk + 0.12, t) * (1 - sstep(tk + 0.35, tk + 0.8, t));
        kickLeg(you, 0.55 * wind - 0.95 * sw, 1.2 * wind + 0.15 * sw);
        const hu = clamp01((t - tk - 0.08) / 1.1), he = 1 - Math.pow(1 - hu, 2.2);
        place(helmP, W3('pyre', HELM0[0] + 0.5 * he, 0.17 + 0.25 * Math.sin(PI * Math.min(1, hu * 2.2)) * (1 - hu), HELM0[1] + 2.4 * he), he * 9, { rx: he * 7, rz: 0.2 * Math.sin(he * 20) * (1 - hu) });
        if (u > 0.05 && u < 0.4) spr('impact', toeOf(you), 0.3 * pulse(t, tk + 0.06, tk + 0.35, 0.05));
        capeAt(you, t, { wind: 0.3 }); pyreFX(t);
        guy(archer, t, 'pyre', -1.7, -0.7, { face: [0, 0.1], expr: 'sad', headPitch: 0.25 }); guy(warrior, t, 'pyre', 1.5, -0.55, { face: [0, 0.1], expr: 'sad', headPitch: 0.2 });
        c.focus = headW(you); } },
    plan2: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [S.push(null, S.aim([0, 1.45, 0.1], { d: 4.2, yaw: 0.12, pitch: 0.45, fov: 42, sy: 0.44 }), 0.86)]),
      act(c) { const t = c.t, tc = c.word('caes');
        guy(you, t, 'pyre', YK[0], YK[1], { yaw: 0, kneel: [[20.5, 0], [tc, 1, { dur: 0.32 }]], expr: t < tc + 0.3 ? 'angry' : 'sad', mouth: t > tc + 0.35 ? 0.85 : 0.2, headPitch: [[20.5, 0], [tc + 0.3, -0.3, { dur: 0.4 }]], at: t > tc + 0.3 ? W3('pyre', 0, 9, -1) : null, pose: [[20.5, 'idle'], [tc + 0.25, 'open']] });
        capeAt(you, t, { wind: 0.3, drape: sstep(tc, tc + 0.35, t) }); screamOn(you, t, sstep(tc + 0.3, tc + 0.45, t)); shout(you, t, tc + 0.4, 3, 0.7);
        place(helmP, W3('pyre', HELM0[0] + 0.5, 0.17, HELM0[1] + 2.4), 9, { rx: 7 });
        guy(archer, t, 'pyre', -1.7, -0.7, { face: [0, 0.1], expr: 'sad', headPitch: 0.25 }); guy(warrior, t, 'pyre', 1.5, -0.55, { face: [0, 0.1], expr: 'sad', headPitch: 0.25 });
        pyreFX(t); c.focus = headW(you); } },

    // ---------------------------------------------------------------- the director wants the helmet flying at the camera; the lens
    takes: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [{ t1: 'cámara', ...S.push(null, S.two([1.45, 1.55, 4.5], [0.4, 1.3, 4.95], { yaw: PI - 0.45, pitch: 0.0, fov: 40, sy: 0.42, m: 0.06 }), 0.92) },
        { cut: true, ...S.push(null, PL([0.22, 1.3, 3.55], [0.4, 1.22, 4.8], 40), 0.8) }]),
      act(c) { const t = c.t, tcs = c.word('casco'), tv = c.word('volando');
        guy(director, t, 'pyre', 1.45, 4.5, { yaw: PI - 0.25, expr: 'happy', mouth: 'voice', pose: [[22.4, 'talk'], [tv - 0.05, 'point']], at: [[22.4, 'cam'], [tcs - 0.1, helmP], [tv + 0.2, W3('pyre', 0.4, 1.3, 4.75)]] });
        if (t > tv - 0.05) { const L = W3('pyre', 0.4, 1.42, 4.95), k = sstep(tv - 0.05, tv + 0.45, t), sh = W3('pyre', 1.45, 1.55, 4.5), dir = L.sub(sh).normalize();
          reach(director, -1, sh.clone().addScaledVector(dir, 0.3 + 0.32 * k).add(V(0, -0.32 + 0.2 * k, 0))); }
        place(helmP, W3('pyre', HELM0[0], 0.17, HELM0[1]), 0.3);
        crewWork(t, { noDir: true }); guy(crew[1], t, 'pyre', -0.6, 5.7, { yaw: PI + 0.3, pose: 'hold', expr: 'neutral', at: director });
        guy(you, t, 'pyre', YK[0], YK[1], { yaw: 0, expr: 'neutral', at: director, pose: 'hips' }); capeAt(you, t, { wind: 0.3 });
        if (t > 25.03) { const g = dolly.userData.glass.getWorldPosition(V()); spr('glow', g.clone().add(V(0, 0, -0.03)), 0.2, { add: true, col: '#6a9aff', op: 0.5 }); spr('spark', g.add(V(0.02, 0.03, -0.03)), 0.16 * pulse(t, 25.15, 25.9), { add: true, rot: t * 3 }); dolly.userData.rec.visible = Math.sin(t * 8) > 0; }
        pyreFX(t, { n: 12 }); c.focus = t < 25.03 ? headW(director) : dolly.userData.glass.getWorldPosition(V()); } },
    // you repeat it several times: take 2, 3, 4 (jump cuts); props puts the helmet back
    takes2: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [{ t1: 26.42, ...S.push(null, TK[0], 0.95) }, { ...S.handheld(S.hold(TK[1]), 'calm', 4), t1: 27.02, cut: true },
        { cut: true, ...S.truck(null, TK[2], 0.25, { ease: 'linear' }) }]),
      act(c) { const t = c.t, part = t < 26.42 ? 0 : t < 27.02 ? 1 : 2, t0 = [25.83, 26.42, 27.02][part];
        { const F = TK[part], P0 = inFront('pyre', F, 1.25, [-0.12, 0.1, -0.08][part], 0.02); slateAt(P0, yawToward(P0, F, 'pyre'), t, part + 2, t0 + 0.22, { exit: true, rz: [0.06, -0.08, 0.1][part] }); }
        guy(you, t, 'pyre', YK[0], YK[1], { yaw: 0, expr: ['bored', 'neutral', 'angry'][part], at: part < 2 ? crew[3] : helmP, pose: ['hips', 'idle', 'fist'][part] }); if (part === 0) crossArms(you, 1); if (part === 1) tapFoot(you, t);
        capeAt(you, t, { wind: 0.3 });
        const hp = [[-0.3, 0.75], [-0.12, 0.66], [-0.14, 0.62]][part]; place(helmP, W3('pyre', hp[0], 0.17, hp[1]), 0.3 + part);
        if (part < 2) { guy(crew[3], t, 'pyre', 0.55 + 0.3 * part, 1.05 + 0.2 * part, { face: [hp[0], hp[1]], pose: 'hold', expr: 'neutral', lean: 0.3 - 0.2 * part, at: helmP }); if (part === 0) { crew[3].crouch(0.55); for (const s of [-1, 1]) reach(crew[3], s, helmP.position.clone().add(V(s * 0.16, 0.12, 0.05))); } }
        guy(archer, t, 'pyre', -1.7, -0.7, { face: [0, 0.1], expr: 'neutral', pose: part === 1 ? 'shrug' : 'idle' }); guy(warrior, t, 'pyre', 1.5, -0.55, { face: [0, 0.1], expr: part === 2 ? 'neutral' : 'bored' });
        pyreFX(t, { n: 14 }); c.focus = headW(you); } },

    // ---------------------------------------------------------------- the take: low angle, slow motion, you load the kick...
    kick: { set: 'pyre', cap: 0.86,
      cam: S.cams('pyre', [S.push(null, S.aimFrom([-2.2, 1.0, 4.3], [0, 1.1, 0.2], { fov: 40, sy: 0.5, roll: 0.05 }), 0.88, { ease: 'linear' })]),
      act(c) { const t = c.t, tt = c.word('todo'), w = sstep(28.1, 29.3, t), s = sstep(tt, 30.74, t);
        guy(you, t, 'pyre', YK[0], YK[1], { yaw: 0, expr: 'angry', mouth: 0.2 + 0.5 * sstep(tt, 30.6, t), at: W3('pyre', HELM0[0], 1.15, HELM0[1] + 1.5), headPitch: 0, lean: -0.12 * w + 0.1 * s, pose: [[27.6, 'idle'], [28.3, 'open', { dur: 1.2 }]] });
        kickLeg(you, 0.75 * w * (1 - s) - 0.75 * s, 1.35 * w * (1 - s) + 0.2 * s);
        place(helmP, W3('pyre', HELM0[0], 0.17, HELM0[1]), 0.3);
        capeAt(you, t, { wind: 0.4, slow: 0.25 }); pyreFX(t, { slow: 0.2 }); if (t < 30.45) gritOn(you, t, 1); else screamOn(you, t, 1);
        guy(archer, t, 'pyre', -1.7, -0.7, { face: [0, 0.1], expr: 'sad', headPitch: 0.2 });
        c.focus = headW(you); } },
    // ...crack! The helmet flies at the lens
    crack: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [S.push(null, PL([0.5, 1.22, 4.35], [-0.05, 0.85, 0.3], 38), 0.96)]),
      act(c) { const t = c.t, t0 = c.t - c.s, a = t - t0, hu = clamp01((a - 0.02) / 0.45);
        const kn = sstep(0.28, 0.8, a);
        guy(you, t, 'pyre', YK[0], YK[1], { yaw: 0, kneel: kn * 0.7, expr: a < 0.12 ? 'angry' : 'shock', mouth: 0.3 + 0.5 * sstep(0.1, 0.4, a), at: a < 0.25 ? helmP : 'cam', pose: 'open', lean: 0.1 * (1 - kn) });
        kickLeg(you, -0.8 * (1 - sstep(0.1, 0.45, a)) - 0.1 * kn, 0.2 + 1.3 * kn);
        if (hu < 1) { const A = W3('pyre', HELM0[0], 0.2, HELM0[1]), B = W3('pyre', 1.75, 1.6, 4.7); place(helmP, A.clone().lerp(B, Math.pow(hu, 1.3)).add(V(0, 0.4 * Math.sin(PI * hu), 0)), hu * 11, { rx: hu * 8, s: 1 }); }
        const toe = toeOf(you); spr('crac', toe.clone().add(V(0.35, 0.85, 0.2)), 0.62 * pulse(t, t0, t0 + 0.75, 0.05), { rot: -0.15 }); painAt(toe, t, t0 + 0.05, 0.9, 1.2);
        c.flash = Math.max(0, 0.8 * (1 - a / 0.12)) * (a >= 0 ? 1 : 0); c.shake = 0.05 * Math.exp(-a * 5); c.chroma = 0.02 * Math.exp(-a * 4);
        capeAt(you, t, { wind: 0.5, drape: kn }); pyreFX(t);
        c.focus = hu < 0.8 ? helmP.position : headW(you); } },
    // the scream you let out...
    scream: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [S.handheld(S.push(null, S.aim(HK, { d: 3.2, yaw: 0.5, pitch: -0.3, fov: 42, sy: 0.38 }), 0.9), 'operator', 5)]),
      act(c) { const t = c.t;
        guy(you, t, 'pyre', YK[0], YK[1], { yaw: 0, kneel: [[31.5, 0.7], [31.6, 1, { dur: 0.18 }]], expr: 'angry', mouth: 0.4, headPitch: -0.22, at: W3('pyre', 0.6, 9, 4), pose: 'open', lean: -0.08 });
        capeAt(you, t, { wind: 0.35, drape: 1 }); screamOn(you, t, sstep(31.6, 31.75, t)); shout(you, t, 31.65, 3, 0.8); painAt(toeOf(you), t, 31.6, 0.6, 1.0); pyreFX(t);
        guy(archer, t, 'pyre', -1.7, -0.7, { face: [0, 0.1], expr: 'sad', headPitch: 0.25 }); guy(warrior, t, 'pyre', 1.5, -0.55, { face: [0, 0.1], expr: 'sad', headPitch: 0.25 });
        c.focus = headW(you); } },
    // ...is half acting, half real pain
    scream2: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [{ t1: 'dolor', ...S.orbit(HK, S.cu(HK, { yaw: -0.45, pitch: 0.04, fov: 40, sx: 0.5, sy: 0.42 }), 0.4, { ease: 'io' }) },
        { cut: true, ...S.push(null, BOOTF, 0.85) }]),
      act(c) { const t = c.t, td = c.word('dolor'), tr = c.word('real');
        if (t < td) { guy(you, t, 'pyre', YK[0], YK[1], { yaw: 0, kneel: 1, expr: 'sad', mouth: t < 34.15 ? 0.75 + 0.1 * Math.sin(t * 6) : 0, round: t < 34.15 ? 0.8 : 0, headPitch: [[32.7, -0.3], [33.6, -0.12, { dur: 0.5 }]], at: t < 33.6 ? W3('pyre', 0.6, 9, 4) : 'cam', pose: 'open' });
          capeAt(you, t, { wind: 0.3, drape: 1 }); screamOn(you, t, 1 - sstep(34.05, 34.15, t)); gritOn(you, t, sstep(34.05, 34.15, t)); if (t > 34.1) spr('sweat', headW(you).add(V(-0.48, 0.28, 0.2)), 0.14, { op: pulse(t, 34.12, 34.6) }); }
        else { place(bootP, W3('pyre', BOOTP[0], 0, BOOTP[1]), 0.75); bootP.userData.xr.forEach((m) => { m.visible = true; }); const toe = bootP.localToWorld(bootP.userData.toe.clone()); const th = painAt(toe, t, td, 1, 0.75); bootP.scale.setScalar(1 + 0.06 * th);
          spr('real', inFront('pyre', BOOTF, 0.75, 0.05, 0.1), 0.13 * sstep(tr, tr + 0.12, t) * (1 + 0.3 * pulse(t, tr, tr + 0.2, 0.05)), { rot: 0 }); c.chroma = 0.01 * th; }
        pyreFX(t, { n: 16 });
        c.focus = t < td ? headW(you) : W3('pyre', BOOTP[0], 0.1, BOOTP[1] + 0.1); } },
    // as the story is told, two broken toes: the boot turns to x-ray
    toes: { set: 'pyre', cap: 0.82,
      cam: S.cams('pyre', [S.orbit([BOOTP[0], 0.12, BOOTP[1] + 0.12], S.aim([BOOTP[0], 0.12, BOOTP[1] + 0.12], { d: 1.45, yaw: 0.35, pitch: 0.42, fov: 40, sx: 0.5, sy: 0.5 }), 0.5, { ease: 'io' })]),
      act(c) { const t = c.t, td = c.word('dos'), k = sstep(td - 0.1, td + 0.3, t);
        place(bootP, W3('pyre', BOOTP[0], 0, BOOTP[1]), 0.75); const U = bootP.userData;
        U.mats.forEach((m) => { m.opacity = 1 - 0.75 * k; m.depthWrite = k < 0.5; }); U.xr.forEach((m) => { m.children.forEach((o) => { if (o.userData.outline) o.visible = k < 0.3; }); });
        U.toes.forEach((m, i) => { m.visible = k > 0.05; m.material = m.material; if (i >= 3) { const g = m.getWorldPosition(V()); spr('glow', g, (0.09 + 0.04 * Math.sin(t * 14)) * k, { add: true, col: '#ff2a1a', op: k }); spr('pain', g, 0.11 * k, { op: k, rot: t }); } });
        const toe = bootP.localToWorld(U.toe.clone()); painAt(toe.clone().add(V(0, 0.08, 0)), t, 35.7, 0.7 * (1 - 0.4 * k), 0.6);
        pyreFX(t, { n: 14 }); c.focus = toe; } },

    // ---------------------------------------------------------------- but you don't cut: the director at the monitor, the crew holds its breath
    stay: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [S.truck(null, S.mcu([DIRV[0], 1.555, DIRV[1]], { yaw: PI + 0.95, pitch: 0.03, fov: 40, sx: 0.45, sy: 0.4 }), 0.3, { ease: 'linear' })]),
      act(c) { const t = c.t, tn = c.word('no'), k = sstep(tn, tn + 0.22, t);
        villageD.draw('rec' + (Math.sin(t * 6) > 0 ? 1 : 0), screamDraw({ rec: Math.sin(t * 6) > 0, tc: '01:14:22:08' }));
        guy(director, t, 'pyre', DIRV[0], DIRV[1], { yaw: PI + 0.45, expr: [[38.6, 'shock'], [39.2, 'neutral']], at: W3('pyre', VIL[0] - 0.45, 1.1, VIL[1] + 0.1), headPitch: 0.1, mouth: t > tn ? 'babble' : 0 });
        reach(director, -1, W3('pyre', VIL[0] - 0.05, 1.14 + 0.03 * Math.sin(t * 5), VIL[1] + 0.3));
        reach(director, 1, front(director, lerp(0.3, 0.45, k), lerp(-0.32, -0.55, k), lerp(-0.7, -0.3, k)));
        guy(crew[5], t, 'pyre', VIL[0] - 0.75, VIL[1] + 1.55, { face: [VIL[0], VIL[1]], expr: 'shock' }); handsToFace(crew[5], 1);
        guy(crew[1], t, 'pyre', VIL[0] + 0.8, VIL[1] + 1.45, { face: [VIL[0], VIL[1]], expr: 'shock' }); crossArms(crew[1], 1);
        c.focus = headW(director); } },
    // you stay in character to the end
    stay2: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [S.truck(null, S.aim([0, 1.15, -0.25], { d: 5.0, yaw: -0.55, pitch: -0.06, fov: 40, sy: 0.43 }), 0.6, { ease: 'linear' })]),
      act(c) { const t = c.t;
        guy(you, t, 'pyre', YK[0], YK[1], { yaw: 0, kneel: 1, expr: 'sad', headPitch: 0.42, lean: 0.12 + 0.03 * Math.sin(t * 1.6), blink: t > 40.4 ? 0.9 : undefined, pose: 'idle' });
        capeAt(you, t, { wind: 0.25, drape: 1 }); painAt(toeOf(you), t, 39.7, 0.35, 0.9);
        guy(archer, t, 'pyre', -0.5, -0.8, { face: [0, 0.1], expr: 'sad', headPitch: 0.35 }); guy(warrior, t, 'pyre', 0.62, -0.6, { face: [0, 0.1], expr: 'sad', headPitch: 0.3 });
        pyreFX(t); c.focus = headW(you); } },

    // ---------------------------------------------------------------- and the director chooses that take (the editing room)
    edit: { set: 'edit', cap: 0.72,
      cam: S.cams('edit', [S.orbit([0.4, 1.4, -1.7], S.two([MON[0], MON[1], MON[2]], [0.8, 1.555, -1.45], { fov: 40, pitch: 0.05, sy: 0.45, m: 0.04 }), 0.18, { ease: 'io' })]),
      act(c) { const t = c.t, te = c.word('esa');
        edBig.draw('s' + (t > te ? 1 : 0), (c2, W, H) => { screamDraw({ tc: '01:14:22:08' })(c2, W, H); if (t > te) { c2.strokeStyle = '#3ac85a'; c2.lineWidth = 12; c2.strokeRect(8, 8, W - 16, H - 16); } });
        edTl.draw('t' + Math.round(clamp01((t - 42.1) / 2) * 40) + (t > te ? 'm' : ''), timelineDraw(0.45 + 0.1 * clamp01((t - 42.1) / 2), t > te));
        guy(director, t, 'edit', 0.8, -1.45, { yaw: -0.45, expr: t < te ? 'neutral' : 'happy', mouth: 'voice', at: t < te - 0.3 ? W3('edit', MON[0], MON[1], MON[2]) : 'cam', pose: 'idle' });
        { const k = sstep(te - 0.35, te, t), tg = W3('edit', MON[0] + 0.25, MON[1] + 0.05, MON[2] + 0.05); reach(director, 1, front(director, 0.5, -0.3, -0.5).lerp(tg, k)); if (t < te) reach(director, -1, front(director, 0.38, 0.05, -0.38), { toFace: true }); }
        guy(editor, t, 'edit', -1.35, -1.25, { yaw: PI + 0.45, sit: 1, y: seatY(editor, 0.53), expr: t < te ? 'neutral' : 'happy', at: director, react: [te + 0.1, 'nod'] });
        if (t > te) { spr('check', W3('edit', MON[0] - 0.3, MON[1] + 0.22, MON[2] + 0.12), 0.24 * sstep(te, te + 0.12, t)); for (let i = 0; i < 4; i++) { const a = (t - te) * 3 + i * 1.6; spr('star', W3('edit', MON[0] - 0.3 + 0.22 * Math.cos(a), MON[1] + 0.22 + 0.18 * Math.sin(a), MON[2] + 0.15), 0.06, { rot: a }); } }
        c.focus = W3('edit', 0.4, 1.4, -1.5); } },
    // it's the one you see in the film: the cinema
    edit2: { set: 'cinema', cap: 0.72,
      cam: S.cams('cinema', [S.truck(null, PL([-0.1, 1.4, -5.0], [-0.17, 1.32, 1.2], 40), 0.5, { ease: 'linear' })]),
      act(c) { const t = c.t, tp = c.word('película');
        aud.forEach((a, i) => { const [x, z, y] = AUDP[i % AUDP.length]; guy(a, t, 'cinema', x, z, { yaw: PI, sit: 1, y: y + seatY(a, 0.52), expr: t < tp ? 'neutral' : ['shock', 'sad', 'shock', 'shock', 'sad', 'shock'][i], at: W3('cinema', 0, 2.2, -7), react: [tp + 0.05 * i, 'take', { dur: 2 }] });
          if (i === 1 || i === 4) handsToFace(a, sstep(tp, tp + 0.3, t)); });
        { const a = aud[2]; place(popP, front(a, 0.34, -0.12, -0.62), PI, {}); reach(a, 1, popP.position.clone().add(V(0, 0.05, 0))); }
        const [x, z, y] = AUDP[6]; guy(crew[2], t, 'cinema', x, z, { yaw: PI, sit: 1, y: y + seatY(crew[2], 0.52), expr: t < tp ? 'happy' : 'shock', at: W3('cinema', 0, 2.2, -7) });
        light(W3('cinema', 0, 2.0, -3), '#c8d8ff', 1.4 + 0.5 * Math.sin(t * 13) * Math.sin(t * 5), 10);
        c.focus = headW(aud[1]); } },

    // ---------------------------------------------------------------- not your only wound: the night battle set, rain, torches
    tooth: { set: 'battle', cap: 0.72,
      cam: S.cams('battle', [S.move(PL([3.6, 0.45, 9.2], [1.6, 2.6, 0.0], 46), PL([2.8, 6.8, 9.8], [0.0, 5.0, 0.0], 46), { ease: 'io' })]),
      act(c) { const t = c.t; battleFX(t); fight(t, 0);
        guy(extras[2], t, 'battle', null, null, { walk: walkPath(t, [[45.7, -5, 5.5], [47.3, 2, 4.0]], { run: true }), expr: 'angry', pose: 'aim' }); extras[2].sword.visible = true;
        guy(extras[3], t, 'battle', null, null, { walk: walkPath(t, [[45.7, -3.5, 7.0], [47.3, 4, 5.2]], { run: true }), expr: 'angry', pose: 'aim' }); extras[3].sword.visible = true;
        c.focus = headW(you); } },
    // the fight on the wall; a sword breaks a tooth
    tooth2: { set: 'battle', cap: 0.72,
      cam: S.cams('battle', [{ ...S.handheld(S.push(null, S.two([-0.85, WALLY + 1.71, 0.3], [0.45, WALLY + 1.6, 0.3], { yaw: 0.12, pitch: 0.05, fov: 42, sy: 0.42, m: 0.08 }), 0.92), 'operator', 3), t1: 'espada' },
        { ...S.handheld(S.push(null, S.aim([-0.55, WALLY + 1.68, 0.3], { d: 2.7, yaw: 0.62, pitch: -0.12, fov: 42, sx: 0.42, sy: 0.42 }), 0.9), 'calm', 6), cut: true }]),
      act(c) { const t = c.t; battleFX(t); fight(t, 1, c);
        c.focus = headW(you); } },
    // you ask for glue to keep shooting
    tooth3: { set: 'battle', cap: 0.72,
      cam: S.cams('battle', [S.orbit([CAN[0], 1.55, CAN[1]], S.two([CAN[0] - 0.5, 1.71, CAN[1]], [CAN[0] + 0.55, 1.48, CAN[1]], { yaw: 0.12, pitch: 0.04, fov: 40, sy: 0.42, m: 0.1 }), 0.25, { ease: 'io' })]),
      act(c) { const t = c.t, tg = c.word('pegamento'), tr = c.word('rodando'); battleFX(t);
        guy(you, t, 'battle', CAN[0] - 0.5, CAN[1], { yaw: PI / 2 - 0.75, expr: 'smirk', mouth: 'voice', at: [[51, toothP], [tg, W3('battle', CAN[0] + 0.55, 1.5, CAN[1] + 1.0)], [tg + 0.8, 'cam']], pose: 'idle', react: [tr + 0.1, 'laugh', { dur: 1.2 }] });
        const q = holdIn(you, toothP, -1, { f: 0.5, r: 0.22, dy: -0.42 + 0.03 * Math.sin(t * 3), toFace: true, s: 1.5 });
        if (t > tg) reach(you, 1, front(you, 0.5, -0.12, -0.3 + 0.1 * pulse(t, tg, tg + 0.8)), { toFace: true });
        spr('spark', q.clone().add(V(0.03, 0.06, 0.03)), 0.08 * pulse(t, 51.1, 51.6), { add: true, rot: t * 4 });
        guy(makeup, t, 'battle', CAN[0] + 0.55, CAN[1], { yaw: -0.3, expr: t < tg ? 'neutral' : t < tr ? 'shock' : 'happy', at: t < tg ? toothP : headW(you), react: [[tg, 'take', { dur: 0.9 }], [tr + 0.2, 'laugh', { dur: 1.3 }]] });
        if (t > tg - 0.1) holdIn(makeup, glueP, 1, { f: 0.42, r: 0.24, dy: lerp(-0.6, -0.15, sstep(tg - 0.1, tg + 0.25, t)), toFace: true });
        guy(extras[1], t, 'battle', CAN[0] - 2.2, CAN[1] - 1.6, { face: [CAN[0], CAN[1]], pose: 'idle', expr: 'happy' });
        c.focus = toothP.position; } },
    // they send you to the dentist
    tooth4: { set: 'dentist', cap: 0.72,
      cam: S.cams('dentist', [S.orbit([0.2, 1.15, -0.35], S.aim([0.2, 1.15, -0.35], { d: 3.9, yaw: -0.62, pitch: 0.14, fov: 42, sy: 0.44 }), 0.28, { ease: 'io' })]),
      act(c) { const t = c.t, td = c.word('dentista');
        guy(you, t, 'dentist', 0, -0.42, { yaw: 0, sit: 1, y: seatY(you, 0.57), lean: -0.42, expr: t < td ? 'neutral' : 'shock', mouth: t > td ? 0.55 : 0.2, at: t < td ? 'cam' : drillP, headPitch: -0.1 });
        for (const s of [-1, 1]) reach(you, s, W3('dentist', s * 0.38, 0.78, -0.25));
        capeAt(you, t, { wind: 0, drape: 0.6 });
        guy(dentist, t, 'dentist', 0.72, -0.1, { yaw: -PI / 2 + 0.4, lean: 0.25, expr: 'happy', at: mouthOf(you), mouth: 'babble' });
        const D = mouthOf(you).add(V(0.12 + 0.02 * Math.sin(t * 40), 0.02, 0.1)); place(drillP, D, -PI / 2, { rz: 1.1, s: 1.2 }); reach(dentist, -1, D.clone().add(V(0.12, -0.08, 0)));
        if (t > td - 0.1) spr('bzz', D.clone().add(V(0.25, 0.32, 0.1)), 0.42 * pulse(t, td - 0.1, 55.2, 0.08), { rot: 0.1 * Math.sin(t * 30) });
        if (t > td) spr('sweat', headW(you).add(V(-0.45, 0.25, 0.2)), 0.13, { op: pulse(t, td, 55.2) });
        c.focus = headW(you); } },

    // ---------------------------------------------------------------- the last day: you keep the sword (the crew applauds)
    sword: { set: 'wrap', cap: 0.72,
      cam: S.cams('wrap', [{ t1: 'espada', ...S.push(null, S.aim([WRAP[0], 1.55, WRAP[1] + 0.6], { d: 7.0, yaw: PI + 0.22, pitch: 0.05, fov: 40, sy: 0.42 }), 0.88) },
        { cut: true, ...S.push(null, S.aim([WRAP[0], 1.75, WRAP[1]], { d: 2.8, yaw: PI - 0.3, pitch: -0.14, fov: 42, sy: 0.45 }), 0.92) }]),
      act(c) { const t = c.t, te = c.word('espada'), k = sstep(te - 0.05, te + 0.6, t);
        guy(you, t, 'wrap', WRAP[0], WRAP[1], { yaw: PI, expr: 'happy', at: 'cam', headPitch: -0.08 * k, pose: 'idle' });
        const f = V(0, 0, -1), rt = V(1, 0, 0), base = W3('wrap', WRAP[0], 0, WRAP[1]).addScaledVector(f, 0.3).addScaledVector(rt, 0.36), hand = base.clone().add(V(0.0, lerp(0.95, 1.95, k), 0)).addScaledVector(f, -0.12 * k).addScaledVector(rt, 0.12 * k);
        holdSword(you, -1, hand, V(0, -1, 0).addScaledVector(f, 0.3).lerp(V(0, 1, 0).addScaledVector(rt, 0.25), k));
        if (k > 0.8) { const g = swordP.localToWorld(V(0, 0.2 + 0.7 * ((t * 1.4) % 1), 0)); spr('spark', g, 0.22, { add: true, rot: t * 5 }); }
        capeAt(you, t, { wind: 0.45 });
        const ring = [[director, -2.2, 2.0], [crew[0], -1.0, 2.6], [crew[1], 0.2, 2.9], [crew[2], 1.4, 2.6], [crew[4], 2.5, 1.9], [crew[5], -3.0, 1.0], [makeup, 3.2, 0.9], [archer, -1.6, 1.0], [warrior, 1.6, 1.1]];
        crowd(t, ring.map(([ch, x, z]) => [ch, WRAP[0] + x, WRAP[1] + z]), { set: 'wrap', mood: 'clap', before: 'clap', t0: 55.1, face: [WRAP[0], WRAP[1]], target: headW(you) });
        if (t > te) for (let i = 0; i < 20; i++) { const u = ((t - te) * 0.4 + hash(i, 1)) % 1; spr('conf', W3('wrap', WRAP[0] + (hash(i, 2) - 0.5) * 4, 3.2 - u * 3, WRAP[1] + 1 + (hash(i, 3) - 0.5) * 2), 0.07, { col: ['#ff4a4a', '#ffd43b', '#4a9aff', '#5aff7a'][i % 4], rot: t * 3 + i }); }
        c.focus = k > 0.3 ? headW(you) : headW(you); } },
    // twenty years later: your own western (crane down the street)
    sword2: { set: 'west', cap: 0.72,
      cam: S.cams('west', [{ t1: 60.1, fn: (u) => { const e = 0.5 - 0.5 * Math.cos(PI * u), p = [lerp(1.6, 1.15, e), lerp(8.6, 1.42, e), lerp(13.5, 5.5, e)]; return S.aimFrom(p, [0.5, 1.62, 1.0], { fov: lerp(44, 42, e), sy: lerp(0.3, 0.42, e) }); }, meta: { move: 'crane', size: 'ws' } }, S.push(null, PL([1.15, 1.42, 5.5], [0.45, 1.6, 1.0], 42), 0.9)]),
      act(c) { const t = c.t, tw = c.word('western'), k = sstep(tw - 0.1, tw + 0.5, t);
        guy(youOld, t, 'west', 0.5, 1.0, { yaw: 0.15, expr: t < tw ? 'neutral' : 'smirk', at: 'cam', pose: 'idle', react: [tw + 0.1, 'nod'] });
        const f = V(Math.sin(0.15), 0, Math.cos(0.15)), rt = V(-f.z, 0, f.x), base = W3('west', 0.5, 0, 1.0).addScaledVector(f, 0.3).addScaledVector(rt, 0.42), hand = base.clone().add(V(0, lerp(0.85, 1.2, k), 0));
        holdSword(youOld, -1, hand, V(0, -1, 0).addScaledVector(f, 0.2).addScaledVector(rt, 0.1).lerp(V(0, 1, 0).addScaledVector(rt, 0.45).addScaledVector(f, 0.15), k));
        if (t > tw) reach(youOld, 1, headTop(youOld, 0.25).addScaledVector(f, 0.36).addScaledVector(rt, -0.22).add(V(0, 0.06 * pulse(t, tw + 0.1, tw + 0.8), 0)), { toFace: true });
        if (k > 0.8) spr('spark', swordP.localToWorld(V(0, 0.85, 0)), 0.25 * pulse(t, tw + 0.4, 61.2), { add: true, rot: t * 4 });
        const hs = horseG.userData; hs.tail.rotation.z = 0.35 * Math.sin(t * 2.3); hs.neck.rotation.x = 0.06 * Math.sin(t * 1.1);
        guy(editor, t, 'west', 3.05, 7.15, { face: [0.5, 1.0], pose: 'hold', expr: 'neutral', at: youOld }); guy(makeup, t, 'west', 4.5, 7.5, { face: [4.4, 6.9], pose: 'think', expr: 'happy' });
        for (let i = 0; i < 6; i++) { const u = (t * 0.2 + hash(i, 1)) % 1; spr('smoke', W3('west', -2 + 6 * hash(i, 2) + 3 * u, 0.15 + 0.2 * u, -4 + 8 * hash(i, 3)), 0.6 + 0.8 * u, { op: 0.25 * Math.sin(PI * u), col: '#e0c8a0' }); }
        c.focus = headW(youOld); } },

    // ---------------------------------------------------------------- the strangest part: back to the smoking pyre (seen from the forest)
    end: { set: 'pyre', cap: 0.72, fg: { kind: 'leaves', side: 'right', depth: 0.6, slide: 0.1 },
      cam: S.cams('pyre', [S.handheld(S.hold(PL([1.5, 1.7, -4.6], [-2.3, 1.15, -1.6], 40)), 'calm', 9)]),
      act(c) { const t = c.t;
        guy(you, t, 'pyre', FLANK[0], FLANK[1], { yaw: YEND, kneel: 1, expr: 'sad', headPitch: 0.35, at: W3('pyre', 0, 0.6, -2.6) }); capeAt(you, t, { wind: 0.25, drape: 1 });
        pyreFX(t); c.focus = headW(you); } },
    // in the story, your friends were alive: two little figures peek out from behind a tree
    end2: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [S.push(null, S.aim([PT[0] + 0.41, 0.72, PT[1] - 0.18], { d: 5.4, yaw: 0.42, pitch: 0.03, fov: 40, sy: 0.45 }), 0.8)]),
      act(c) { const t = c.t, th = c.word('hobbits'), tv = c.word('vivos'), k = sstep(th - 0.15, th + 0.3, t), out = sstep(tv - 0.05, tv + 0.35, t);
        const d = V(Math.sin(0.42), 0, Math.cos(0.42)), pr = V(d.z, 0, -d.x), C = V(PT[0], 0, PT[1]).addScaledVector(d, -0.15);
        const p1 = C.clone().addScaledVector(pr, 0.2 + 0.38 * k + 0.25 * out), p2 = C.clone().addScaledVector(pr, 0.18 + 0.34 * k + 0.55 * out).addScaledVector(d, 0.35 * out);
        guy(hob1, t, 'pyre', p1.x, p1.z, { face: [PT[0] + 2.5, PT[1] + 3.7], roll: -0.25 * k * (1 - out), expr: t < th ? 'neutral' : 'happy', at: 'cam', react: [tv, 'cheer', { dur: 1.2 }] });
        guy(hob2, t, 'pyre', p2.x, p2.z, { face: [PT[0] + 2.5, PT[1] + 3.7], roll: -0.3 * k * (1 - out), expr: t < th ? 'neutral' : 'happy', at: 'cam', pose: t > tv ? 'wave' : 'idle', react: [th + 0.1, 'laugh', { dur: 1.0 }], jump: [tv + 0.05, { h: 0.12, dur: 0.4 }] });
        if (t < tv) hob2.crouch(0.45 * k);
        capeAt(hob1, t, { wind: 0.1 }); capeAt(hob2, t, { wind: 0.1 });
        if (t > tv) for (let i = 0; i < 3; i++) { const a = (t - tv) * 2 + i * 2.1; spr('heart', headW(hob1).lerp(headW(hob2), 0.5).add(V(0, 0.45 + 0.08 * Math.sin(a), 0)).addScaledVector(pr, 0.35 * Math.cos(a)), 0.1 * sstep(tv, tv + 0.2, t), { rot: 0.2 * Math.sin(a) }); }
        for (let i = 0; i < 12; i++) { const u = (t * 0.05 + hash(i, 1)) % 1; spr('glow', W3('pyre', PT[0] + (hash(i, 2) - 0.5) * 3, 0.3 + 2.5 * u, PT[1] + 0.5 + (hash(i, 3) - 0.5) * 2), 0.05, { add: true, col: '#fff0c0', op: 0.6 * Math.sin(PI * u) }); }
        light(W3('pyre', PT[0] + 1.2, 1.6, PT[1] + 1.6), '#fff0d0', 1.6, 5);
        c.focus = headW(hob1); } },
    // you broke your foot screaming...
    end3: { set: 'pyre', cap: 0.72,
      cam: S.cams('pyre', [S.push(null, S.mcu(FLH, { yaw: YEND - 0.45, pitch: 0.02, fov: 40, sx: 0.5, sy: 0.4 }), 0.88, { ease: 'linear' })]),
      act(c) { const t = c.t;
        guy(you, t, 'pyre', FLANK[0], FLANK[1], { yaw: YEND, kneel: 1, expr: 'tired', headPitch: 0.15 + 0.05 * Math.sin(t * 1.2), lean: 0.05 + 0.02 * Math.sin(t * 1.6), at: W3('pyre', 0, 0.6, -1.5) });
        capeAt(you, t, { wind: 0.22, drape: 1 }); painAt(toeOf(you), t, 66.0, 0.3, 0.6); pyreFX(t);
        c.focus = headW(you); } },
    // ...for a death that never happened (the crane rises: you, the pyre, the two little ones waving at the forest edge)
    end4: { set: 'pyre', cap: 0.72,
      cam: S.path('pyre', [{ t: 67.31, ...PL([0.25, 1.6, -0.45], [-2.4, 1.2, -1.6], 40) }, { t: 68.7, ...PL([0.9, 3.4, 2.0], [-2.6, 0.95, -2.5], 40) }, { t: 70.63, ...PL([1.8, 8.6, 7.4], [-3.2, 0.6, -4.6], 40) }], { start: 'still' }),
      act(c) { const t = c.t;
        guy(you, t, 'pyre', FLANK[0], FLANK[1], { yaw: YEND, kneel: 1, expr: 'tired', headPitch: 0.3, at: W3('pyre', 0, 0.4, -2.0) }); capeAt(you, t, { wind: 0.2, drape: 1 });
        guy(hob1, t, 'pyre', PT[0] + 0.7, PT[1] + 0.6, { face: [-2.4, -1.6], expr: 'happy', pose: 'wave', at: you }); guy(hob2, t, 'pyre', PT[0] + 1.25, PT[1] + 0.45, { face: [-2.4, -1.6], expr: 'happy', pose: t > 68.3 ? 'cheer' : 'idle', at: you });
        capeAt(hob1, t, { wind: 0.1 }); capeAt(hob2, t, { wind: 0.1 });
        spr('glow', W3('pyre', PT[0] + 1.0, 0.6, PT[1] + 0.5), 1.1, { add: true, col: '#fff0b0', op: 0.35 * sstep(68.0, 69.0, t) });
        pyreFX(t); c.focus = headW(you); } },
  };
  // the fight on the wall walkway: you against two masked extras; part 1 = the trade of blows, part 2 = the tooth
  function fight(t, part, c) {
    const Y = WALLY;
    you.sword.visible = true; extras[0].sword.visible = true; extras[1].sword.visible = true;
    const beats = [47.55, 48.1, 48.65, 49.55, 49.95], hit = c ? c.word('diente') : 50.19;
    const swing = (b, a, d = 0.18) => pulse(t, b - d, b + 0.12, 0.08);
    const sw = beats.reduce((s, b) => Math.max(s, swing(b)), 0);
    guy(you, t, 'battle', -0.85, 0.3, { yaw: PI / 2 - 0.7, y: Y, expr: t < hit ? 'angry' : 'shock', mouth: t < hit ? 0.3 : 0.6, at: W3('battle', 0.45, Y + 1.55, 1.2), pose: [[45, 'aim'], [47.4, 'salute'], [47.6, 'aim'], [47.95, 'salute'], [48.15, 'aim'], [48.5, 'salute'], [48.7, 'aim'], [49.4, 'salute'], [49.6, 'aim']], lean: 0.08 * sw,
      react: [hit, 'take', { dur: 0.9 }] });
    guy(extras[0], t, 'battle', 0.45, 0.3, { yaw: -PI / 2 + 0.7, y: Y, expr: t < hit + 0.05 ? 'angry' : 'shock', at: W3('battle', -0.85, Y + 1.6, 1.2), pose: [[45, 'aim'], [47.3, 'cheer'], [47.55, 'aim'], [47.9, 'cheer'], [48.1, 'aim'], [48.45, 'cheer'], [48.65, 'aim'], [49.7, 'cheer'], [hit - 0.08, 'aim', { f: 6 }]], react: t > hit + 0.05 ? [hit + 0.1, 'take', { dur: 1.2, pose: 'cower' }] : null });
    guy(extras[1], t, 'battle', 1.6, -0.35, { yaw: -PI / 2 - 0.3, y: Y, expr: 'angry', at: headW(you), pose: [[45, 'aim'], [48.0, 'cheer'], [48.9, 'aim']] });
    for (const b of beats) if (t > b - 0.02 && t < b + 0.3) { const P0 = headW(you).lerp(headW(extras[0]), 0.5).add(V(0, 0.25, 0)); spr('spark', P0, 0.4 * pulse(t, b, b + 0.28, 0.04), { add: true, rot: b }); spr('impact', P0, 0.25 * pulse(t, b, b + 0.2, 0.04)); }
    if (t > hit) { const m = mouthOf(you), u = clamp01((t - hit) / 0.85); spr('clonc', m.clone().add(V(0.1, 0.35, 0.25)), 0.55 * pulse(t, hit, hit + 0.75, 0.05), { rot: 0.1 });
      place(toothP, m.clone().add(V(-0.1 - 0.5 * u, 0.5 * Math.sin(PI * u) * 0.8 - 0.2 * u, 0.4 * u)), u * 14, { rx: u * 10, s: 1.5 });
      for (let i = 0; i < 4; i++) { const a = (t - hit) * 3 + i * 1.6; spr('star', headTop(you, 0.35).add(V(0.4 * Math.cos(a), 0.06 * Math.sin(2 * a), 0.4 * Math.sin(a))), 0.1, { rot: a }); } }
    capeAt(you, t, { wind: 0.5 });
    // more extras in the rain behind (on the walkway and the battlements)
    guy(extras[4], t, 'battle', 3.4, -0.2, { yaw: -PI / 2, y: Y, expr: 'angry', pose: [[45, 'aim'], [46.4, 'cheer'], [47.4, 'aim'], [48.4, 'cheer']] }); extras[4].sword.visible = true;
  }
  const horseG = new THREE.Group();
  { const h = horse('#7a4a2a', '#2a1a12'); horseG.add(h); horseG.position.set(-1.7, 0, 0.2); horseG.rotation.y = 0.35; ws.add(horseG); horseG.userData = h.userData; }

  // ================================================================ sets
  const { sky: SKYD, ...DAY } = RIG.day({ az: -40, el: 34, fog: ['#c8d8e4', 80, 760] });
  const { sky: SKYM, ...MOOD } = RIG.overcast({ az: -60, el: 40, fog: ['#a4a8a4', 22, 420], exposure: 1.02, sat: 0.92, warm: 0.15, contact: 1, grade: { contrast: 1.06, split: { shadow: '#2e4a44', high: '#f0dcc0', amt: 0.16 } } });
  const { sky: SKYG, ...GOLD } = RIG.golden({ az: -150, el: 12, fog: ['#e8b888', 50, 620] });
  const { sky: SKYW, ...WEST } = RIG.golden({ az: 120, el: 22, fog: ['#f0c898', 60, 520], warm: 1.1 });
  const NIGHT = { ...RIG.night({ practical: '#ffa040', fog: ['#101828', 12, 75], exposure: 1.22 }), sky: undefined };
  delete NIGHT.sky;
  const sets = {
    nz: { group: G.nz, env: DAY, apply: skyOf({ top: '#3a74c4', mid: '#9cc4e8', hor: '#e8f0f2' }) },
    pyre: { group: G.nz, env: MOOD, apply: skyOf({ top: '#6a7684', mid: '#9aa4ae', hor: '#c8ccc8' }) },
    wrap: { group: G.nz, env: GOLD, apply: skyOf({ top: '#4a62a8', mid: '#e8a878', hor: '#ffd49a' }) },
    edit: { group: G.edit, env: RIG.interior({ night: true, practical: '#9ab8ff' }), apply: indoor },
    cinema: { group: G.cinema, env: RIG.screenGlow({ color: '#c8d8ff', side: 1 }), apply: indoor },
    battle: { group: G.battle, env: NIGHT, apply: skyOf({ top: '#060a18', mid: '#0e1630', hor: '#1e2440' }, true) },
    dentist: { group: G.dentist, env: RIG.interior({ window: denRoom.window, warm: 0.3 }), apply: indoor },
    west: { group: G.west, env: WEST, apply: skyOf({ top: '#4a7ac8', mid: '#e8c898', hor: '#ffe0b0' }) },
  };
  void SKYD; void SKYM; void SKYG; void SKYW;
  const camPos = (c) => { const d = shots[c.shot]; if (!d || typeof d.cam !== 'function') return null; const p = d.cam(c).pos; return p.isVector3 ? p.clone() : V(...p); };

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { O, you, youOld, archer, warrior, director, crew, extras, hob1, hob2, helmP, bootP },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      nSpr = 0; nLight = 0; rainOn = null;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); s.scale.set(1, 1, 1); }
      for (const L of LIGHTS) L.intensity = 0;
      for (const p of props) { p.visible = false; p.rotation.set(0, 0, 0); p.quaternion.identity(); p.scale.setScalar(p.userData.s0 || 1); }
      for (const c of everyone) { c.root.rotation.order = 'XYZ'; c.root.rotation.set(0, c.root.rotation.y, 0); c.torso.rotation.x = 0; c.torso.scale.set(1, 1, 1); if (c.sword) c.sword.visible = false; if (c.hilt) c.hilt.visible = true; if (c.scream) c.scream.visible = false; if (c.grit) c.grit.visible = false; }
      boomP.visible = false; slateP.userData.stick.rotation.z = 0.5; dolly.userData.rec.visible = true;
      { const U = bootP.userData; U.mats.forEach((m) => { m.opacity = 1; m.depthWrite = true; }); U.xr.forEach((m) => m.children.forEach((o) => { if (o.userData.outline) o.visible = true; })); U.toes.forEach((m) => { m.visible = false; }); }
      villageD.draw('rec1', screamDraw({ rec: true, tc: '01:14:22:08' }));
      edBig.draw('s0', screamDraw({ tc: '01:14:22:08' })); edTl.draw('t0', timelineDraw(0.45, false));
    },
    after(t, c) {
      if (rainOn == null) { rainL.visible = false; return; }
      const C = camPos(c); if (!C) { rainL.visible = false; return; }
      const p = rainL.geometry.attributes.position, RN = p.count / 2, h = 16, bx = 22; rainL.visible = true; rainL.material.opacity = 0.42 * rainOn;
      for (let i = 0; i < RN; i++) { const sp = 22 * (0.8 + hash(i, 4) * 0.4), y = C.y - h / 2 + ((((hash(i, 3) * h - t * sp) % h) + h) % h);
        const x = C.x + (hash(i, 1) - 0.5) * bx + 0.1 * (y - C.y), z = C.z + (hash(i, 2) - 0.5) * bx + 0.04 * (y - C.y);
        p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x + 0.08, y + 0.8, z + 0.03); }
      p.needsUpdate = true;
    },
  };
}
