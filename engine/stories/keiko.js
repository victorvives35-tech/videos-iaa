// "Keiko, la orca de Liberad a Willy" (1993). Sets, cast, shots and cards for videos/keiko.txt.
// Keiko (a male orca) was caught off Iceland in 1979 at about two; from 1985 he lived in a small, warm, chlorinated tank
// in an amusement park in Mexico City, with skin lesions; the film's tank scenes were shot there with him. A phone
// number at the end of the credits brought more than 300,000 calls; children everywhere sent letters and money. In 1996 a
// cargo plane took him to a new sea-water pool in Oregon; in 1998 a military plane took him back to Iceland, to a netted
// bay pen, where he learnt to follow a boat out to sea. Freed in July 2002 (the first captive orca fully returned to the
// ocean), he swam about 1,400 km to a Norwegian fjord and sought out people (children rode on his back). He died of
// pneumonia in December 2003, about 27; the village children built him a cairn. The whole effort cost about $20 million.
// Nothing from the film is recreated: a generic toon boy (curly black hair, olive jacket), generic toon orca on screen,
// no jetty jump, no posters, no logos; the Mexican park is generic; the planes carry no markings.
// The orca is a toon built here: glossy black and white, the eye patch, the grey saddle, Keiko's collapsed dorsal fin,
// an expressive eye with lids, a mouth corner that smiles or droops, pectorals and flukes that move, a body that undulates.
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
const FONT = '"DejaVu Sans", sans-serif', SERIF = '"DejaVu Serif", serif', MONO = '"DejaVu Sans Mono", monospace';
const PI = Math.PI;
const EASEIN = (x) => x * x * x;

// ---------------------------------------------------------------- people (generic toons, no likeness)
const SK = '#f2efe8', HAND = '#f0e2cf', WSK = '#f0d2b4', KSK = '#f6dcc4', MSK = '#e2b48c', DSK = '#b07a52';
const dress = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#2a2420', outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', tie: o.tie,
  hair: o.hair, mop: o.mop, mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: o.flare,
  blush: o.blush || '#e8a0a0', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, pom: o.pom, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket, belt: o.belt, phones: o.phones });
const hood = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, pom: o.pom,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: null, glasses: o.glasses, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090', mustache: o.mustache, shortBeard: o.shortBeard, phones: o.phones });
const PAL = {
  // the boy actor of 1993: short curly black hair (curls added below), an olive nylon jacket, jeans (no likeness)
  kidA: hood('#6f7d3a', '#34466a', { skin: MSK, mop: '#16120e', boot: '#eeeeea' }),
  // the crew: a director with a cap and a grey beard, a camera operator with headphones, the clapper loader
  director: dress('#5a6e84', '#3a3a44', { style: 'cap', hat: '#2a3a5a', trim: '#1a2640', mop: '#a8a8a8', shortBeard: '#b4b4b4', glasses: '#2a2a2a', pocket: '#4a5e74' }),
  camop: hood('#3a3a42', '#2a2a30', { mop: '#5a3a22', phones: true, skin: WSK }),
  clapper: dress('#e8a040', '#3a4660', { bob: '#2a1e14', skin: WSK, button: '#f4f0e4' }),
  // the park in Mexico: a keeper in a yellow polo and a cap, the vet in a white coat
  keeperMx: dress('#f2d23a', '#2a3a5a', { style: 'cap', hat: '#2a5aa8', trim: '#1a3a7a', mop: '#1e1612', skin: MSK, mustache: '#1e1612', button: '#f2d23a' }),
  vet: dress('#f6f6f2', '#3a4a6a', { bob: '#2a1a12', glasses: '#3a3a3a', skin: MSK, button: '#c8c8c0', pocket: '#e8e8e2' }),
  // you in 1993: ten years old, a blue and yellow striped T-shirt (stripes added below), spiky brown hair, a red backpack
  you: dress('#f2c230', '#2f4a8a', { skin: KSK, mop: '#8a5a2e', boot: '#eeeeea', button: '#f2c230' }),
  mom: dress('#8a3a7a', '#2a2a3a', { skin: WSK, bob: '#6a3a1e', skirt: '#2a2a3a', skirtLen: 0.46, button: '#f4f0e4', blush: '#f0a0a8' }),
  // the helpline operators (headsets added below)
  op0: dress('#e86a9a', '#2e2e3a', { bob: '#3a2a1a', skin: WSK, skirt: '#2e2e3a' }),
  op1: dress('#4a8ad0', '#3a3a44', { mop: '#2a1e14', glasses: '#2a2a2a', skin: DSK }),
  op2: dress('#3aa87a', '#2a2a34', { bob: '#c8903a', skin: KSK, skirt: '#2a2a34' }),
  // the accountant of the foundation
  acct: dress('#e8e4da', '#3a3a44', { tie: '#2a4a8a', hair: '#8a8a8a', glasses: '#2a2a2a', skin: WSK, mustache: '#8a8a8a' }),
  // the keepers in Oregon, Iceland and Norway: orange rain jackets and wool hats; the boss with a ginger beard
  boss: hood('#f07a1e', '#2a2a34', { style: 'beanie', hat: '#2a3a5a', trim: '#1e2a44', mop: '#c8602a', shortBeard: '#c8602a', skin: WSK }),
  keeper: hood('#f07a1e', '#2a2a34', { style: 'beanie', hat: '#c8322a', trim: '#8a2018', bob: '#e8c070', skin: KSK }),
};
// children of the world (letters), the Norwegian children (rain jackets), the villagers
const KIDSW = [dress('#e83a3a', '#2a3a6a', { skin: KSK, mop: '#c87a3a', boot: '#eeeeea' }), hood('#3a8ad8', '#2f3a52', { skin: DSK, mop: '#16120e', boot: '#eeeeea' }), dress('#3aa85a', '#3a3a5a', { bob: '#16120e', skin: MSK, boot: '#eeeeea' })];
const KIDSN = [hood('#f2d23a', '#2a3a5a', { skin: KSK, mop: '#e8c070', boot: '#2a6a3a' }), hood('#e83a3a', '#2a2a44', { skin: KSK, bob: '#c87a3a', boot: '#2a2a44' }), hood('#3a7ad8', '#2a2a44', { skin: WSK, mop: '#5a3a22', boot: '#c8322a' })];
const VILL = [dress('#c8322a', '#2a3a5a', { mop: '#e8c070', shortBeard: '#e8c070', skin: WSK }), hood('#3a5a8a', '#2a2a34', { bob: '#c8a060', skin: KSK }), dress('#e8e0cc', '#3a4a6a', { hair: '#b8b8b8', glasses: '#2a2a2a' }), hood('#3a8a5a', '#2a2a34', { mop: '#8a5a2e', style: 'beanie', hat: '#e8e0cc', trim: '#c8c0a8' })];
// the public at the Mexican park (front row): caps, a fan, 1990s colours
const PUB = [hood('#3ab0c8', '#2a2a3a', { mop: '#1e1612', style: 'cap', hat: '#e83a3a', trim: '#a82a2a', skin: MSK }), dress('#e86a9a', '#2e2e3a', { bob: '#1e1612', skin: MSK, skirt: '#2e2e3a' }), dress('#f0d040', '#3a4a8a', { mop: '#3a2a1e', mustache: '#3a2a1e', skin: MSK })];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.red { background: #ff5a4a; color: #fff; }
.sc.loc i.blue { background: #4a8aff; color: #fff; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.loc b.sm { font-size: 92px; -webkit-text-stroke-width: 17px; }
.sc.loc b.xs { font-size: 80px; -webkit-text-stroke-width: 15px; }
.sc.loc b.or { color: #ff9a3a; }
.sc.loc b.cy { color: #7ee8ff; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 150px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
`;
const CARDS = {
  hook: { html: `<i>LA ORCA DE</i><b class="sm cy">LIBERAD A WILLY</b>`, cls: 'loc', style: 'left:56px; top:96px', anim: 'slam', rot: -4, dur: 1.7 },
  title: { html: `<div class="yr">LA PELÍCULA</div><div class="tt">1993</div>`, cls: 'title', style: 'left:0; top:90px; width:1080px', anim: 'pop', delay: 0.05, dur: 3.2 },
  call: { html: `<i class="blue">LÍNEA DE AYUDA</i><b class="xs or"><span data-count="300000" data-dur="0.9" data-delay="0.55" data-prefix="+">0</span> LLAMADAS</b>`, cls: 'loc', style: 'left:56px; top:96px', anim: 'slam', rot: -3, dur: 2.57 },
  free: { html: `<i class="red">ISLANDIA</i><b>JULIO 2002</b>`, cls: 'loc', style: 'left:56px; top:96px', anim: 'slide', dur: 1.5 },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
const rtex = (w, h, draw, rx = 1, ry = 1) => { const t = tex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
// letter() that shrinks the font until the text fits maxW (a clapper cell, a tag)
function fitLetter(c, s, x, y, maxW, size, col = '#111', font = FONT, w = 900) { let z = size; c.font = `${w} ${z}px ${font}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `${w} ${z}px ${font}`; } letter(c, s, x, y, z, col, font, w); }
function stroked(c, s, x, y, size, col, sw = 10, font = FONT) { c.font = `900 ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
const lines = (c, x0, y0, w, n, gap, col = '#c8c8c0', th = 5, seed = 1) => { c.fillStyle = col; for (let i = 0; i < n; i++) c.fillRect(x0, y0 + i * gap, w * (0.55 + 0.45 * hash(i, seed)), th); };
// a little orca as children draw it (the drawings, the stamps, the posters): k varies it
function orcaDoodle(c, x, y, s, k = 0, o = {}) {
  c.save(); c.translate(x, y); c.scale(s * (k % 2 ? -1 : 1), s); c.rotate(0.12 * Math.sin(k * 2.3));
  c.lineWidth = o.lw ?? 4; c.strokeStyle = '#111'; c.lineJoin = 'round';
  c.fillStyle = '#1a1a22'; c.beginPath(); c.moveTo(-60, 4); c.quadraticCurveTo(-30, -30, 30, -22); c.quadraticCurveTo(62, -18, 62, 4); c.quadraticCurveTo(58, 22, 20, 22); c.quadraticCurveTo(-30, 24, -60, 4); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-58, 4); c.lineTo(-80, -14); c.lineTo(-74, 4); c.lineTo(-82, 20); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-6, -24); c.quadraticCurveTo(o.bent ? 18 : -4, o.bent ? -46 : -62, o.bent ? 26 : -14, o.bent ? -40 : -60); c.quadraticCurveTo(o.bent ? 10 : 2, -34, 10, -22); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(36, -8, 9, 5, -0.2, 0, 7); c.fill(); c.beginPath(); c.moveTo(-30, 14); c.quadraticCurveTo(10, 30, 56, 8); c.quadraticCurveTo(20, 16, -30, 14); c.fill();
  c.fillStyle = '#111'; c.beginPath(); c.arc(46, -4, 3, 0, 7); c.fill();
  c.restore();
}
const heartDraw = (c, x, y, s, col = '#ff4a6a') => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - 2 * s, y - 0.2 * s, x - 0.8 * s, y - 1.4 * s, x, y - 0.5 * s); c.bezierCurveTo(x + 0.8 * s, y - 1.4 * s, x + 2 * s, y - 0.2 * s, x, y + s); c.fill(); };
// the orca's skin: u runs round the body (0 = the back, 0.25 = the right flank, 0.5 = the belly, 0.75 = the left flank),
// v from the tail (bottom of the canvas) to the snout (top). The white chin and belly, the flank lobes, the eye patches,
// the grey saddle behind the fin; wounds = the Mexican tank (pink-grey lesions and rake marks)
const orcaSkinDraw = (wounds, calf = false) => (c, W, H) => {
  const X = (u) => u * W, Y = (v) => (1 - v) * H;
  c.fillStyle = '#17191f'; c.fillRect(0, 0, W, H);
  // a soft sheen along the back
  const g0 = c.createLinearGradient(0, 0, W * 0.25, 0); g0.addColorStop(0, 'rgba(70,80,100,0.5)'); g0.addColorStop(1, 'rgba(70,80,100,0)'); c.fillStyle = g0; c.fillRect(0, 0, W * 0.25, H);
  const g1 = c.createLinearGradient(W, 0, W * 0.75, 0); g1.addColorStop(0, 'rgba(70,80,100,0.5)'); g1.addColorStop(1, 'rgba(70,80,100,0)'); c.fillStyle = g1; c.fillRect(W * 0.75, 0, W * 0.25, H);
  // the belly (half width in u round u = 0.5)
  const lobe = (v) => 0.15 * Math.exp(-Math.pow((v - 0.3) / 0.075, 2)) + 0.05 * Math.exp(-Math.pow((v - 0.38) / 0.06, 2));
  const hw = (v) => v > 0.985 ? 0.0 : v > 0.87 ? 0.168 : v > 0.79 ? lerp(0.07, 0.168, sstep(0.79, 0.87, v)) : v > 0.16 ? 0.062 + lobe(v) : 0.062 * sstep(0.08, 0.16, v);
  c.fillStyle = '#f4f2ec'; c.beginPath();
  for (let i = 0; i <= 120; i++) { const v = 0.06 + i / 120 * 0.93; c.lineTo(X(0.5 - hw(v)), Y(v)); }
  for (let i = 120; i >= 0; i--) { const v = 0.06 + i / 120 * 0.93; c.lineTo(X(0.5 + hw(v)), Y(v)); }
  c.closePath(); c.fill();
  // the eye patches, above and behind the eye (v is the lathe's point index, not z: the eye at z 2.12 sits at v ~0.61,
  // so the patch centre at v 0.55 is about 0.45 m behind it)
  c.fillStyle = '#f4f2ec';
  for (const u of [0.19, 0.81]) { c.save(); c.translate(X(u), Y(0.555)); c.rotate(u < 0.5 ? 0.35 : -0.35); c.beginPath(); c.ellipse(0, 0, W * 0.028, H * 0.072, 0, 0, 7); c.fill(); c.restore(); }
  // the grey saddle behind the fin (on both edges of the canvas: the seam is on the back)
  if (!calf) for (const x0 of [0, W]) { const gs = c.createRadialGradient(x0, Y(0.42), 4, x0, Y(0.42), H * 0.09); gs.addColorStop(0, 'rgba(150,156,168,0.95)'); gs.addColorStop(0.7, 'rgba(130,136,148,0.8)'); gs.addColorStop(1, 'rgba(130,136,148,0)');
    c.fillStyle = gs; c.save(); c.translate(x0, Y(0.42)); c.scale(1.0, 1.0); c.translate(-x0, -Y(0.42)); c.beginPath(); c.ellipse(x0, Y(0.42), W * 0.075, H * 0.09, 0, 0, 7); c.fill(); c.restore(); }
  if (wounds) {
    // lesions: dull grey-pink scraped patches in clusters, faint rake lines (not polka dots)
    for (let k = 0; k < 16; k++) { const side = k % 2 ? 1 : -1, cu = 0.5 + side * (0.14 + hash(k, 3) * 0.3), cv = 0.3 + hash(k, 4) * 0.52;
      for (let i = 0; i < 9; i++) { const u = cu + (hash(k * 9 + i, 5) - 0.5) * 0.06, v = cv + (hash(k * 9 + i, 6) - 0.5) * 0.07, r = 5 + hash(k * 9 + i, 7) * 9;
        c.fillStyle = ['rgba(176,128,134,0.72)', 'rgba(140,118,128,0.65)', 'rgba(200,150,150,0.6)'][i % 3]; c.beginPath(); c.ellipse(X(u), Y(v), r * 1.6, r, hash(k * 9 + i, 8) * 3, 0, 7); c.fill(); } }
    c.strokeStyle = 'rgba(190,160,165,0.55)'; c.lineWidth = 2.5; c.lineCap = 'round';
    for (let i = 0; i < 18; i++) { const u = (i % 2 ? 0.62 : 0.08) + hash(i, 8) * 0.28, v = 0.32 + hash(i, 9) * 0.46; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(X(u) + k * 6, Y(v)); c.lineTo(X(u) + k * 6 + 12, Y(v) - 18); c.stroke(); } }
  }
};
const waterDraw = (deep, light, foam = 'rgba(255,255,255,0.55)', n = 60) => (c, W, H) => {
  c.fillStyle = deep; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 44; i++) { c.fillStyle = light; c.globalAlpha = 0.38; c.beginPath(); c.ellipse(hash(i, 1) * W, hash(i, 2) * H, 40 + hash(i, 3) * 60, 10 + hash(i, 4) * 12, 0, 0, 7); c.fill(); }
  c.globalAlpha = 1; c.strokeStyle = foam; c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = hash(i, 5) * W, y = hash(i, 6) * H, l = 14 + hash(i, 7) * 30; c.lineWidth = 3 + hash(i, 8) * 3; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 7, x + l, y); c.stroke(); }
};
// pool water: caustic rings over a clear colour (transparent)
const poolDraw = (col, line) => (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.strokeStyle = line; c.lineWidth = 5;
  for (let i = 0; i < 46; i++) { c.beginPath(); c.ellipse(hash(i, 1) * W, hash(i, 2) * H, 24 + hash(i, 3) * 40, 14 + hash(i, 4) * 22, hash(i, 5) * 3, 0, 7); c.stroke(); } };
const tileDraw = (base, grout, fade) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); const n = 8;
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { c.fillStyle = `rgba(255,255,255,${0.05 + 0.12 * hash(i * 9 + k, 3)})`; c.fillRect(i * W / n + 2, k * H / n + 2, W / n - 4, H / n - 4); }
  c.strokeStyle = grout; c.lineWidth = 3; for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * W / n, 0); c.lineTo(i * W / n, H); c.stroke(); c.beginPath(); c.moveTo(0, i * H / n); c.lineTo(W, i * H / n); c.stroke(); }
  if (fade) { c.fillStyle = fade; for (let i = 0; i < 9; i++) { c.globalAlpha = 0.25 + 0.3 * hash(i, 7); c.beginPath(); c.ellipse(hash(i, 8) * W, hash(i, 9) * H, 30 + 40 * hash(i, 10), 20 + 30 * hash(i, 11), 0, 0, 7); c.fill(); } c.globalAlpha = 1; } };
const concreteDraw = (base, seed = 1) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hash(i, seed) > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + 0.05 * hash(i, seed + 1)})`; c.beginPath(); c.arc(hash(i, seed + 2) * W, hash(i, seed + 3) * H, 2 + 8 * hash(i, seed + 4), 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 2; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, i * H / 4); c.lineTo(W, i * H / 4); c.stroke(); c.beginPath(); c.moveTo(i * W / 4, 0); c.lineTo(i * W / 4, H); c.stroke(); } };
const grassDraw = (base = '#4a7a3a') => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H; c.strokeStyle = ['rgba(20,40,20,0.35)', 'rgba(150,190,110,0.35)', 'rgba(40,70,40,0.35)'][i % 3]; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (hash(i, 3) - 0.5) * 6, y - 6 - hash(i, 4) * 8); c.stroke(); } };
const rockDraw = (base, dark, snow) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) { c.fillStyle = i % 2 ? dark : 'rgba(255,255,255,0.06)'; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(hash(i, 1) * W, hash(i, 2) * H, 6 + 20 * hash(i, 3), 3 + 8 * hash(i, 4), hash(i, 5), 0, 7); c.fill(); }
  c.globalAlpha = 1; if (snow) { c.fillStyle = snow; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(hash(i, 6) * W, hash(i, 7) * H * 0.5, 14 + 30 * hash(i, 8), 4 + 6 * hash(i, 9), 0, 0, 7); c.fill(); } } };
const sidingDraw = (base, trim) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.16)'; for (let x = 0; x < W; x += 16) c.fillRect(x, 0, 3, H); if (trim) { c.fillStyle = trim; c.fillRect(0, 0, 8, H); c.fillRect(W - 8, 0, 8, H); } };
const netDraw = (col = 'rgba(30,40,40,0.95)', n = 14, lw = 3) => (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = col; c.lineWidth = lw;
  for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * W / n, 0); c.lineTo(i * W / n - W * 0.5, H); c.stroke(); c.beginPath(); c.moveTo(i * W / n, 0); c.lineTo(i * W / n + W * 0.5, H); c.stroke();
    c.beginPath(); c.moveTo(i * W / n - W * 0.5, 0); c.lineTo(i * W / n, H); c.stroke(); c.beginPath(); c.moveTo(i * W / n + W * 0.5, 0); c.lineTo(i * W / n, H); c.stroke(); } };
// the clapper slate, labels and tags (screen labels: KEIKO, ISLANDIA · 1979)
const clapDraw = (l1, l2, l3, l4) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = W / 64; c.strokeRect(W / 32, W / 32, W - W / 16, H - W / 16);
  // three cells: the title on top; scene and take (two lines) on the left; the year on the right
  const m = W / 32, yl = H * 0.42; c.beginPath(); c.moveTo(m, yl); c.lineTo(W - m, yl); c.moveTo(W * 0.56, yl); c.lineTo(W * 0.56, H - m); c.stroke();
  fitLetter(c, l1, W / 2, H * 0.23, W - 6 * m, H * 0.17, '#ffffff');
  fitLetter(c, l2, W * 0.29, H * 0.59, W * 0.5 - 4 * m, H * 0.13, '#ffffff'); fitLetter(c, l3, W * 0.29, H * 0.8, W * 0.5 - 4 * m, H * 0.13, '#ffffff');
  fitLetter(c, l4, W * 0.78, H * 0.69, W * 0.44 - 4 * m, H * 0.2, '#ffd43b'); };
const tagDraw = (s, bg = '#ffd43b', fg = '#111', sub) => (c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(-0.04);
  c.fillStyle = bg; c.strokeStyle = '#111'; c.lineWidth = 12; const w = W - 40, h = H - 40; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 34); c.fill(); c.stroke();
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(-w / 2 + 10, h / 2 - 2, w - 20, 8);
  fitLetter(c, s, 0, sub ? -h * 0.14 : 6, w - 60, sub ? h * 0.46 : h * 0.6, fg, FONT, 900); if (sub) fitLetter(c, sub, 0, h * 0.3, w - 60, h * 0.26, fg, FONT, 800); c.restore(); };
const drumDraw = (c, W, H) => { c.fillStyle = '#2a6ad8'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.18)'; for (const y of [0.18, 0.82]) c.fillRect(0, H * y - 6, W, 12);
  c.fillStyle = '#ffffff'; c.fillRect(W * 0.1, H * 0.34, W * 0.36, H * 0.32); letter(c, 'CLORO', W * 0.28, H * 0.45, H * 0.12, '#c8322a'); c.fillStyle = '#111'; c.beginPath(); c.moveTo(W * 0.28, H * 0.53); c.lineTo(W * 0.24, H * 0.62); c.lineTo(W * 0.32, H * 0.62); c.fill(); };
const thermDraw = (k) => (c, W, H) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8);
  c.fillStyle = '#ffffff'; c.fillRect(W * 0.4, H * 0.08, W * 0.2, H * 0.74); c.strokeRect(W * 0.4, H * 0.08, W * 0.2, H * 0.74);
  c.fillStyle = '#e8322a'; const top = lerp(H * 0.62, H * 0.12, k); c.fillRect(W * 0.42, top, W * 0.16, H * 0.8 - top); c.beginPath(); c.arc(W / 2, H * 0.86, W * 0.18, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#111'; c.font = `900 ${H * 0.045}px ${FONT}`; c.textAlign = 'left'; for (let i = 0; i < 5; i++) { const y = lerp(H * 0.74, H * 0.14, i / 4); c.fillRect(W * 0.62, y - 2, W * 0.1, 4); c.fillText(`${20 + i * 5}°`, W * 0.74, y + 6); } };
// posters in the cinema lobby (generic 1990s: a wave and a fin, a sunset sea, a starry sky; no titles)
const posterDraw = (k) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, ['#0a2a5a', '#5a1a4a', '#0a0e2a'][k % 3]); g.addColorStop(1, ['#3a9ad8', '#f0a050', '#3a2a6a'][k % 3]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (k % 3 === 0) { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, H * 0.75); for (let x = 0; x <= W; x += 10) c.lineTo(x, H * (0.72 + 0.04 * Math.sin(x * 0.05))); c.lineTo(W, H); c.lineTo(0, H); c.fill(); c.fillStyle = '#1a1a22'; c.beginPath(); c.moveTo(W * 0.4, H * 0.72); c.quadraticCurveTo(W * 0.5, H * 0.45, W * 0.48, H * 0.36); c.quadraticCurveTo(W * 0.56, H * 0.55, W * 0.62, H * 0.72); c.fill(); }
  else if (k % 3 === 1) { c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(W / 2, H * 0.55, W * 0.22, 0, 7); c.fill(); c.fillStyle = '#2a1a3a'; c.fillRect(0, H * 0.62, W, H * 0.38); orcaDoodle(c, W * 0.5, H * 0.6, W / 200, 3, { lw: 3 }); }
  else { c.fillStyle = 'rgba(255,250,230,0.9)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(W * hash(k, i), H * 0.8 * hash(k, i + 30), 1.5 + 2 * hash(i, 2), 0, 7); c.fill(); } c.fillStyle = '#e86a8a'; c.beginPath(); c.arc(W * 0.5, H * 0.45, W * 0.2, 0, 7); c.fill(); }
  c.fillStyle = '#fff6dc'; c.fillRect(W * 0.12, H * 0.84, W * 0.76, H * 0.02); c.fillRect(W * 0.22, H * 0.89, W * 0.56, H * 0.015); };
// a child's drawing of an orca (k varies it), a letter with stamps, the mail sack, the world map with pins
const drawingDraw = (k) => (c, W, H) => { c.fillStyle = ['#fbf8ee', '#fff2c8', '#e8f4ff', '#fde8f0'][k % 4]; c.fillRect(0, 0, W, H);
  c.fillStyle = ['#7ac8ff', '#4aa8e8', '#8ad8f0'][k % 3]; c.fillRect(0, H * 0.58, W, H * 0.42); c.strokeStyle = '#2a6ab8'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= W; x += 16) c.lineTo(x, H * 0.58 + 6 * Math.sin(x * 0.12 + k)); c.stroke();
  if (k % 3 !== 1) { c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(W * 0.82, H * 0.16, W * 0.09, 0, 7); c.fill(); }
  orcaDoodle(c, W * (0.48 + 0.08 * Math.sin(k)), H * 0.56, W / 190, k, { bent: k % 2 === 0 });
  if (k % 2) heartDraw(c, W * 0.2, H * 0.2, W * 0.06); c.fillStyle = '#c8322a'; c.font = `900 ${H * 0.1}px ${FONT}`; c.textAlign = 'center';
  c.fillText(['¡LIBRE!', 'FREE!', 'LIBRE', 'FRI!', 'KEIKO', 'LIBERO'][k % 6], W / 2, H * 0.9); };
const letterDraw = (k) => (c, W, H) => { c.fillStyle = ['#f8f4e8', '#e8f0fa', '#faeee0'][k % 3]; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(W / 2, H * 0.55); c.lineTo(W, 0); c.stroke();
  c.fillStyle = ['#c8322a', '#2a8a3a', '#2a5ab8', '#e8a020'][k % 4]; c.fillRect(W * 0.76, H * 0.1, W * 0.16, H * 0.24); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(W * 0.78, H * 0.12, W * 0.12, H * 0.2);
  lines(c, W * 0.3, H * 0.62, W * 0.45, 3, H * 0.09, '#5a5a6a', 4, k); if (k % 3 === 0) heartDraw(c, W * 0.16, H * 0.7, W * 0.05); if (k % 4 === 1) { c.strokeStyle = '#c8322a'; c.lineWidth = 6; c.strokeRect(4, 4, W - 8, H - 8); } };
const sackDraw = (c, W, H) => { c.fillStyle = '#c8b088'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(90,60,30,0.25)'; c.lineWidth = 2; for (let x = 0; x < W; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  letter(c, 'CORREO', W / 2, H * 0.45, H * 0.14, '#3a5a9a', FONT, 900); letter(c, 'AIR MAIL', W / 2, H * 0.62, H * 0.08, '#c8322a', FONT, 800); };
const worldDraw = (pins) => (c, W, H) => { c.fillStyle = '#7ac0e8'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(0, i * H / 8); c.lineTo(W, i * H / 8); c.stroke(); c.beginPath(); c.moveTo(i * W / 8, 0); c.lineTo(i * W / 8, H); c.stroke(); }
  c.fillStyle = '#e8d8a0'; c.strokeStyle = '#8a7a4a'; c.lineWidth = 3;
  const blob = (pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H))); c.closePath(); c.fill(); c.stroke(); };
  blob([[0.08, 0.18], [0.3, 0.12], [0.34, 0.3], [0.24, 0.46], [0.2, 0.56], [0.14, 0.44], [0.06, 0.32]]); blob([[0.22, 0.56], [0.32, 0.58], [0.3, 0.84], [0.24, 0.9], [0.2, 0.7]]);
  blob([[0.44, 0.16], [0.62, 0.12], [0.9, 0.18], [0.92, 0.36], [0.74, 0.46], [0.6, 0.4], [0.5, 0.36], [0.44, 0.28]]); blob([[0.46, 0.4], [0.6, 0.42], [0.62, 0.62], [0.54, 0.78], [0.48, 0.6]]); blob([[0.78, 0.66], [0.9, 0.64], [0.92, 0.78], [0.8, 0.8]]);
  for (let i = 0; i < pins; i++) { const x = [0.18, 0.25, 0.52, 0.56, 0.7, 0.84, 0.12, 0.28, 0.6, 0.86, 0.5, 0.22, 0.66, 0.4, 0.8][i % 15] * W, y = [0.3, 0.7, 0.25, 0.55, 0.3, 0.72, 0.4, 0.2, 0.18, 0.28, 0.6, 0.5, 0.4, 0.26, 0.4][i % 15] * H;
    c.fillStyle = ['#e8322a', '#ffd43b', '#2a8a3a', '#ff6ab8'][i % 4]; c.beginPath(); c.arc(x + 6 * hash(i, 3), y + 6 * hash(i, 4), 7, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 2; c.stroke(); } };
// the scrolling end credits: generic job titles and names (k = the scroll); n > 0 shows the phone panel
const creditsDraw = (k, n) => (c, W, H) => { const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a1430'); bg.addColorStop(0.6, '#1a2a58'); bg.addColorStop(0.62, '#2a3a6a'); bg.addColorStop(1, '#0a1a3a'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.2 + 0.5 * hash(i, 2)})`; c.fillRect(hash(i, 3) * W, hash(i, 4) * H * 0.5, 2, 2); }
  const NAMES = ['DIRECCIÓN', 'GUION', 'PRODUCCIÓN', 'FOTOGRAFÍA', 'MÚSICA', 'MONTAJE', 'REPARTO', 'ADIESTRADORES', 'EFECTOS', 'SONIDO', 'VESTUARIO', 'AGRADECIMIENTOS'];
  c.textAlign = 'center'; c.globalAlpha = Math.max(0, 1 - n * 3); // the credits go as the phone panel comes in: no line peeks out under it
  for (let i = 0; i < 24; i++) { const y = H * 1.05 + i * H * 0.16 - k * H * 0.16 * 8; if (y < -40 || y > H + 40) continue; c.fillStyle = '#c8d0e0'; c.font = `700 ${H * 0.05}px ${FONT}`; c.fillText(NAMES[i % NAMES.length], W / 2, y);
    c.fillStyle = '#ffffff'; c.font = `500 ${H * 0.045}px ${FONT}`; c.fillText(['A. MARTÍN · L. GRAY', 'R. HOLT', 'S. NAVARRO', 'J. KIM · P. ROSS', 'T. BERG', 'M. OSEI'][i % 6], W / 2, y + H * 0.055); }
  c.globalAlpha = 1;
  if (n > 0) { const s = 0.6 + 0.4 * n; c.save(); c.translate(W / 2, H / 2); c.scale(s, s); c.globalAlpha = Math.min(1, n * 2);
    c.fillStyle = '#05060a'; c.fillRect(-W * 0.15, -H * 0.44, W * 0.3, H * 0.88); c.strokeStyle = '#ffd43b'; c.lineWidth = 8; c.strokeRect(-W * 0.14, -H * 0.42, W * 0.28, H * 0.84);
    c.fillStyle = '#ffffff'; c.font = `800 ${H * 0.065}px ${FONT}`; ['¿QUIERES', 'AYUDAR A', 'LA ORCA?'].forEach((l, i) => c.fillText(l, 0, -H * 0.33 + i * H * 0.08)); c.fillText('LLAMA:', 0, -H * 0.06);
    c.fillStyle = '#ffd43b'; c.font = `900 ${H * 0.1}px ${FONT}`; c.fillText('☎ 1-800', 0, H * 0.08); c.fillText('· · · ·', 0, H * 0.19); c.restore(); } };
// the helpline's call counter on the wall
const counterDraw = (n) => (c, W, H) => { c.fillStyle = '#1a1a1e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8c8c8'; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12);
  letter(c, 'LLAMADAS', W / 2, H * 0.2, H * 0.14, '#ffd43b', FONT, 900);
  const s = Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' }); c.fillStyle = '#ff5a3a'; c.font = `900 ${H * 0.44}px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, W / 2, H * 0.62); };
// the receipt: a long strip of costs and the circled total (circ 0..1)
const RECEIPT = [['AVIÓN DE CARGA', '1996'], ['PISCINA NUEVA', 'OREGÓN'], ['AGUA DE MAR', '∞'], ['VETERINARIOS', '24 H'], ['AVIÓN MILITAR', '1998'], ['REDES · BAHÍA', 'ISLANDIA'], ['BARCO', '+ GASOIL'], ['PESCADO', '6 AÑOS'], ['CUIDADORES', '× 20']];
const receiptDraw = (circ) => (c, W, H) => { c.fillStyle = '#fbfaf2'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.05)'; for (let y = 0; y < H; y += 40) c.fillRect(0, y, W, 1);
  c.save(); c.translate(0, H); c.scale(1, -1); const Y = (y) => H - y, X = (x) => x;
  c.font = `700 ${W * 0.075}px ${MONO}`; c.fillStyle = '#2a2a32'; c.textBaseline = 'middle';
  const n = RECEIPT.length, row = H * 0.07;
  for (let i = 0; i < n; i++) { const y = H * 0.05 + i * row; c.textAlign = 'left'; c.fillText(RECEIPT[i][0], X(W * 0.06), Y(y + row * 0.5)); c.textAlign = 'right'; c.fillText(RECEIPT[i][1], X(W * 0.94), Y(y + row * 0.5)); }
  c.fillStyle = '#2a2a32'; c.fillRect(X(W * 0.06), Y(H * 0.71) - 5, W * 0.88, 5); c.textAlign = 'left'; c.font = `900 ${W * 0.085}px ${MONO}`; c.fillText('TOTAL', X(W * 0.06), Y(H * 0.77));
  c.textAlign = 'center'; c.fillStyle = '#c8322a'; c.font = `900 ${W * 0.12}px ${MONO}`; c.fillText('≈ 20.000.000 $', X(W * 0.5), Y(H * 0.855));
  if (circ > 0) { c.strokeStyle = '#d8202a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.ellipse(X(W * 0.5), Y(H * 0.855), W * 0.47, H * 0.05, -0.04, -PI * 0.6, -PI * 0.6 + PI * 2.15 * circ); c.stroke(); }
  c.restore(); };
// the map of the North Atlantic: Iceland, the Faroes, Scotland, Norway; the dotted route (k 0..1) and the km counter
const MAP_A = [0.335, 0.265], MAP_B = [0.79, 0.66];
const mapRoute = (u) => [lerp(MAP_A[0], MAP_B[0], u) + 0.06 * Math.sin(u * PI), lerp(MAP_A[1], MAP_B[1], u) - 0.05 * Math.sin(u * PI * 1.3)];
const mapDraw = (k) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5aa8d8'); g.addColorStop(1, '#3a88c0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, i * H / 6); c.lineTo(W, i * H / 6); c.stroke(); c.beginPath(); c.moveTo(i * W / 6, 0); c.lineTo(i * W / 6, H); c.stroke(); }
  for (let i = 0; i < 30; i++) { c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 3; const x = hash(i, 1) * W, y = hash(i, 2) * H; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 5, x + 20, y); c.stroke(); }
  const land = (pts, col = '#e8dca8') => { c.fillStyle = col; c.strokeStyle = '#6a5a3a'; c.lineWidth = 5; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H))); c.closePath(); c.fill(); c.stroke(); };
  land([[0.1, 0.22], [0.18, 0.16], [0.3, 0.17], [0.36, 0.22], [0.33, 0.3], [0.22, 0.33], [0.12, 0.3]], '#d8e4c0');
  land([[0.7, 0.02], [0.86, 0.0], [1.0, 0.0], [1.0, 0.92], [0.92, 0.9], [0.86, 0.78], [0.8, 0.7], [0.76, 0.58], [0.74, 0.42], [0.7, 0.28], [0.66, 0.16]], '#d8e4c0');
  land([[0.42, 0.68], [0.5, 0.64], [0.54, 0.74], [0.52, 0.9], [0.56, 1.0], [0.4, 1.0], [0.38, 0.86]]); land([[0.46, 0.5], [0.49, 0.49], [0.5, 0.53], [0.47, 0.54]]);
  c.fillStyle = '#ffffff'; for (const [x, y] of [[0.16, 0.2], [0.26, 0.19], [0.8, 0.1], [0.9, 0.3]]) { c.beginPath(); c.arc(x * W, y * H, 14, 0, 7); c.fill(); }
  stroked(c, 'ISLANDIA', 0.23 * W, 0.115 * H, H * 0.05, '#ffffff', 9); stroked(c, 'NORUEGA', 0.86 * W, 0.48 * H, H * 0.05, '#ffffff', 9); stroked(c, 'ESCOCIA', 0.47 * W, 0.8 * H, H * 0.035, '#ffffff', 7);
  // compass
  c.save(); c.translate(W * 0.14, H * 0.84); c.fillStyle = '#fff6dc'; c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 - PI / 2, r = i % 2 ? 18 : 60; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); letter(c, 'N', 0, -80, 34, '#111'); c.restore();
  // the route
  c.strokeStyle = '#e8322a'; c.lineWidth = 12; c.lineCap = 'round'; c.setLineDash([2, 26]);
  c.beginPath(); const n = Math.floor(80 * k); for (let i = 0; i <= n; i++) { const p = mapRoute(i / 80); i ? c.lineTo(p[0] * W, p[1] * H) : c.moveTo(p[0] * W, p[1] * H); } c.stroke(); c.setLineDash([]);
  c.fillStyle = '#e8322a'; c.beginPath(); c.arc(MAP_A[0] * W, MAP_A[1] * H, 16, 0, 7); c.fill(); c.stroke();
  if (k > 0.98) { c.beginPath(); c.arc(MAP_B[0] * W, MAP_B[1] * H, 18, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = '#111'; c.stroke(); }
};
// the km counter (a screen tag in the swim shot): a yellow tag with «+1.000 km»
const kmDraw = (km, done) => (c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(-0.04); const w = W - 40, h = H - 40;
  c.fillStyle = '#ffd43b'; c.strokeStyle = '#111'; c.lineWidth = 12; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 34); c.fill(); c.stroke(); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(-w / 2 + 10, h / 2 - 2, w - 20, 8);
  fitLetter(c, `${done ? '+' : ''}${km.toLocaleString('es-ES', { useGrouping: 'always' })} km`, 0, 6, w - 60, h * 0.6, '#111', FONT, 900); c.restore(); };
// the photos in the keeper's hand (end2): the calf in Iceland, 1979, and Keiko in the fjord
const photoDraw = (k) => (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); const x0 = W * 0.07, y0 = H * 0.06, w = W * 0.86, h = H * 0.72;
  const g = c.createLinearGradient(0, y0, 0, y0 + h); if (k === 0) { g.addColorStop(0, '#8a96a4'); g.addColorStop(0.5, '#b8c0c8'); g.addColorStop(1, '#4a5a68'); } else { g.addColorStop(0, '#6a9ad0'); g.addColorStop(0.45, '#c8e0f0'); g.addColorStop(1, '#2a5a6a'); }
  c.fillStyle = g; c.fillRect(x0, y0, w, h);
  if (k === 0) { c.fillStyle = '#2a2a30'; c.beginPath(); c.moveTo(x0, y0 + h * 0.45); for (let i = 0; i <= 10; i++) c.lineTo(x0 + w * i / 10, y0 + h * (0.42 - 0.08 * hash(i, 4))); c.lineTo(x0 + w, y0 + h * 0.5); c.lineTo(x0, y0 + h * 0.5); c.fill();
    c.fillStyle = '#f4f4f4'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x0 + w * (0.05 + i * 0.17), y0 + h * (0.42 - 0.06 * hash(i, 4))); c.lineTo(x0 + w * (0.1 + i * 0.17), y0 + h * (0.36 - 0.06 * hash(i, 4))); c.lineTo(x0 + w * (0.15 + i * 0.17), y0 + h * (0.42 - 0.06 * hash(i, 4))); c.fill(); }
    c.fillStyle = '#4a5a68'; c.fillRect(x0, y0 + h * 0.5, w, h * 0.5); orcaDoodle(c, x0 + w * 0.5, y0 + h * 0.66, w / 260, 1, { lw: 3 }); }
  else { c.fillStyle = '#3a6a4a'; c.beginPath(); c.moveTo(x0, y0 + h * 0.5); c.lineTo(x0 + w * 0.25, y0 + h * 0.12); c.lineTo(x0 + w * 0.45, y0 + h * 0.5); c.fill(); c.beginPath(); c.moveTo(x0 + w * 0.55, y0 + h * 0.5); c.lineTo(x0 + w * 0.8, y0 + h * 0.08); c.lineTo(x0 + w, y0 + h * 0.5); c.fill();
    c.fillStyle = '#2a5a6a'; c.fillRect(x0, y0 + h * 0.5, w, h * 0.5); orcaDoodle(c, x0 + w * 0.48, y0 + h * 0.62, w / 230, 2, { bent: true, lw: 3 }); c.fillStyle = '#f2d23a'; c.beginPath(); c.arc(x0 + w * 0.44, y0 + h * 0.5, 12, 0, 7); c.fill(); }
  c.fillStyle = '#3a3a44'; c.font = `italic 700 ${H * 0.08}px ${SERIF}`; c.textAlign = 'center'; c.fillText(k === 0 ? 'Islandia, 1979' : 'Noruega, 2002', W / 2, H * 0.9); };
const noiseDraw = (c, W, H) => { c.clearRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { const v = hash(i, 1) > 0.5 ? 255 : 0; c.fillStyle = `rgba(${v},${v},${v},${0.18 + 0.4 * hash(i, 2)})`; c.fillRect(hash(i, 3) * W, hash(i, 4) * H, 1 + 2 * hash(i, 5), 1 + 2 * hash(i, 6)); }
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const x = hash(i, 7) * W; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 4, H); c.stroke(); } };
const cloudLayerDraw = (c, W, H, N = 11) => { c.clearRect(0, 0, W, H);
  for (let k = 0; k < N; k++) { const cx = hash(k, 1) * W, cy = hash(k, 2) * H, n = 7 + Math.floor(hash(k, 3) * 6);
    for (const pass of [0, 1]) for (let i = 0; i < n; i++) { const a = hash(k * 13 + i, 4) * PI * 2, d = hash(k * 13 + i, 5) * W * 0.09, r = W * (0.025 + 0.035 * hash(k * 13 + i, 6));
      for (const [ox, oy] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) { const x = cx + Math.cos(a) * d + ox, y = cy + Math.sin(a) * d * 0.7 + oy;
        c.fillStyle = pass ? 'rgba(255,255,255,1)' : 'rgba(150,140,170,0.9)'; c.beginPath(); c.arc(x + (pass ? 0 : r * 0.12), y + (pass ? 0 : r * 0.22), r, 0, 7); c.fill(); } } } };
// the Oregon coast seen from the air: sea, a sandy line, dark pine forest
const coastDraw = (c, W, H) => { c.fillStyle = '#2a6a9a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 3; const x = hash(i, 1) * W * 0.45, y = hash(i, 2) * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y); c.stroke(); }
  const cx = (y) => W * (0.5 + 0.06 * Math.sin(y / H * 9) + 0.03 * Math.sin(y / H * 23));
  c.fillStyle = '#f0e0b0'; c.beginPath(); c.moveTo(cx(0) - 26, 0); for (let y = 0; y <= H; y += 8) c.lineTo(cx(y) - 26, y); c.lineTo(W, H); c.lineTo(W, 0); c.fill();
  c.fillStyle = '#2e5a32'; c.beginPath(); c.moveTo(cx(0), 0); for (let y = 0; y <= H; y += 8) c.lineTo(cx(y), y); c.lineTo(W, H); c.lineTo(W, 0); c.fill();
  for (let i = 0; i < 900; i++) { const y = hash(i, 4) * H, x = cx(y) + 10 + hash(i, 5) * (W - cx(y)); c.fillStyle = ['#1e4224', '#3a6a3a', '#244a2a'][i % 3]; c.beginPath(); c.arc(x, y, 4 + 5 * hash(i, 6), 0, 7); c.fill(); }
  c.fillStyle = '#c8c0b0'; c.fillRect(W * 0.62, 0, 6, H); };

// Mexico City from the park: pastel facades with windows (k varies them), rooftop billboards, the flag (green, white, red, a
// simple brown eagle-on-cactus emblem), papel picado (cut paper flags)
const facadeDraw = (base, k) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, H * 0.46, W, 4); c.fillRect(0, H * 0.96, W, 4);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = W * (0.12 + 0.5 * i), y = H * (0.1 + 0.5 * j), w = W * 0.26, h = H * 0.28, lit = hash(i * 2 + j, k + 3) > 0.62;
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(x - 3, y - 3, w + 6, h + 6); c.fillStyle = lit ? '#ffe6a8' : ['#2a3a4a', '#3a5a72', '#2a4458'][(i + j + k) % 3]; c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + w * 0.1, y + h * 0.1, w * 0.2, h * 0.5); if (k % 3 === 1) { c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(x - 6, y + h + 3, w + 12, 6); } } };
const signDraw = (s, bg, fg) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = '#111'; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10); fitLetter(c, s, W / 2, H / 2 + 4, W - 40, H * 0.62, fg); };
const flagMxDraw = (c, W, H) => { for (const [i, col] of ['#1f7a3a', '#f6f4ee', '#c8202a'].entries()) { c.fillStyle = col; c.fillRect(i * W / 3, 0, W / 3 + 1, H); }
  c.fillStyle = '#6a8a3a'; c.beginPath(); c.ellipse(W / 2, H * 0.6, W * 0.05, H * 0.05, 0, 0, 7); c.fill(); c.fillStyle = '#7a4a22'; c.beginPath(); c.ellipse(W / 2, H * 0.45, W * 0.045, H * 0.11, 0.3, 0, 7); c.fill();
  c.beginPath(); c.ellipse(W / 2 + W * 0.03, H * 0.36, W * 0.02, H * 0.035, 0, 0, 7); c.fill(); c.strokeStyle = '#3a6a2a'; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, H * 0.5, W * 0.085, 0.2, PI - 0.2); c.stroke(); };
const papelDraw = (col) => (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = col; c.fillRect(0, 0, W, H * 0.9); c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(i * W / 8, H * (i % 2 ? 1 : 0.86)); c.lineTo(W, H * 0.86); c.lineTo(0, H * 0.86); c.fill();
  c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(W / 2, H * 0.42, W * 0.16, 0, 7); c.fill(); for (const [x, y] of [[0.2, 0.2], [0.8, 0.2], [0.2, 0.66], [0.8, 0.66]]) { c.beginPath(); c.moveTo(x * W, y * H - 10); c.lineTo(x * W + 8, y * H); c.lineTo(x * W, y * H + 10); c.lineTo(x * W - 8, y * H); c.fill(); } c.globalCompositeOperation = 'source-over'; };

// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); };
    const word = (s, col, size) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeText(s, 64, 66); c.fillText(s, 64, 66); };
    const soft = (r, a) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'q') txt('?', '#fff');
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'glow') soft(64, 0.95);
    else if (kind === 'spark') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 12 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'smoke') { c.fillStyle = 'rgba(236,236,242,0.8)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 16, 0, 7); c.fill(); } }
    else if (kind === 'impact') burst(8, 26, 60, '#fff4a8');
    else if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'ring') { burst(10, 38, 62, '#ffd43b'); word('RING', '#c8322a', 34); }
    else if (kind === 'tear') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 10); c.quadraticCurveTo(108, 76, 64, 114); c.quadraticCurveTo(20, 76, 64, 10); c.fill(); c.lineWidth = 7; c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(54, 74, 8, 14, 0.3, 0, 7); c.fill(); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(40, 30, 48, 68); }
    // water: a drop, a foam puff (white, toon edge), a soft spray puff, a bubble
    else if (kind === 'drop') { c.fillStyle = '#eaf8ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(100, 74, 64, 112); c.quadraticCurveTo(28, 74, 64, 14); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2a6a9a'; c.stroke(); }
    else if (kind === 'foam') { c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(80,140,180,0.9)'; c.lineWidth = 5; for (const [x, y, r] of [[48, 70, 26], [80, 66, 28], [64, 48, 26], [40, 50, 18], [90, 46, 18]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }
      for (const [x, y, r] of [[48, 70, 24], [80, 66, 26], [64, 48, 24], [40, 50, 16], [90, 46, 16]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
    else if (kind === 'spray') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 60); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.55, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); }
    else if (kind === 'bubble') { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 44, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(48, 46, 10, 0, 7); c.fill(); }
    else if (kind === 'heat') { c.strokeStyle = 'rgba(255,240,210,0.7)'; c.lineWidth = 6; for (let k = 0; k < 3; k++) { c.beginPath(); for (let y = 10; y < 118; y += 4) c.lineTo(34 + k * 30 + 8 * Math.sin(y * 0.12 + k), y); c.stroke(); } }
    else if (kind === 'coin') { c.fillStyle = '#f2c230'; c.beginPath(); c.arc(64, 64, 44, 0, 7); c.fill(); c.lineWidth = 7; c.stroke(); c.strokeStyle = '#b8902a'; c.lineWidth = 5; c.beginPath(); c.arc(64, 64, 30, 0, 7); c.stroke(); }
    else if (kind === 'bird') { c.strokeStyle = '#1a1a22'; c.lineWidth = 10; c.beginPath(); c.moveTo(14, 50); c.quadraticCurveTo(40, 30, 64, 62); c.quadraticCurveTo(88, 30, 114, 50); c.stroke(); }
    else if (kind === 'ray') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.0)'); g.addColorStop(0.3, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(44, 0, 40, H); }
    else if (kind === 'note') txt('♪', '#ffd43b', 96);
  });
}

// ================================================================ the orca
// Body along +z (snout at +z = L/2), a lathe of a spline profile, elliptic section (x 0.84). Vertices are deformed every
// frame (undulation, arch, turn) behind the head; the head (z > 1.4) stays rigid so the eye and the mouth stay put.
const ORCA_L = 6.4, ORCA_R = 0.95, ORCA_SX = 0.84;
const ORCA_PROF = [[0, 0.11], [0.05, 0.15], [0.14, 0.27], [0.27, 0.5], [0.41, 0.76], [0.54, 0.93], [0.65, 1.0], [0.75, 0.97], [0.84, 0.87], [0.905, 0.73], [0.95, 0.56], [0.98, 0.36], [0.995, 0.18], [1, 0.03]];
const ORCA_PTS = new THREE.SplineCurve(ORCA_PROF.map(([s, r]) => new THREE.Vector2(s, r))).getPoints(110);
function orcaRad(z) { const s = clamp01((z + ORCA_L / 2) / ORCA_L); let i = 1; while (i < ORCA_PTS.length - 1 && ORCA_PTS[i].x < s) i++; const a = ORCA_PTS[i - 1], b = ORCA_PTS[i]; return lerp(a.y, b.y, clamp01((s - a.x) / Math.max(1e-6, b.x - a.x))) * ORCA_R; }
const orcaYC = (z) => -0.17 * sstep(1.3, 3.2, z) + 0.06 * sstep(-1.0, -3.2, z);
// a point on the skin: side sx (+1 = the animal's left, +x), angle above the flank (rad), at z; out > 1 lifts it off the skin
const orcaSurf = (sx, ang, z, out = 1) => { const r = orcaRad(z) * out; return V(sx * ORCA_SX * r * Math.cos(ang), orcaYC(z) + r * Math.sin(ang), z); };
const ORCA_DEF_W = (z) => Math.pow(sstep(1.0, -3.2, z), 1.3), ORCA_DEF_Q = (z) => Math.pow(Math.min(0, z - 1.4), 2) / 21;
// a dorsal fin lofted from levels (u 0..1 up the fin): front/back edges in z, half thickness; bent sideways (Keiko's
// collapsed fin: it folds over to his left from about a fifth of its height)
function finLoft(H, o = {}) {
  const N = 22, M = 14, pos = [], idx = [];
  const front = o.front || ((u) => 0.6 - 0.95 * u * u), back = o.back || ((u) => -0.85 + 0.5 * Math.pow(u, 0.6)), thick = o.thick || ((u) => 0.1 * Math.pow(1 - u, 0.7) + 0.014);
  const bend = o.bend || 0, side = o.side || 1, a = (h) => bend * sstep(0.18 * H, 0.6 * H, h);
  for (let i = 0; i <= N; i++) {
    const u = i / N, h = -0.35 + (H + 0.35) * u, uu = clamp01(h / H), zf = front(uu), zb = back(uu), w = thick(uu), mid = (zf + zb) / 2, hl = (zf - zb) / 2;
    let cx = 0, cy = 0; if (h > 0 && bend) { const n = 18, dh = h / n; for (let k = 0; k < n; k++) { const an = a((k + 0.5) * dh); cx += Math.sin(an) * dh; cy += Math.cos(an) * dh; } } else cy = h;
    const an = h > 0 ? a(h) : 0;
    for (let j = 0; j < M; j++) { const ph = j / M * PI * 2, z = mid + hl * Math.cos(ph), x = w * Math.sin(ph) * (1 + 0.35 * Math.cos(ph));
      pos.push(side * cx + x * Math.cos(an), cy - side * x * Math.sin(an), z); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a0 = i * M + j, a1 = i * M + (j + 1) % M, b0 = a0 + M, b1 = a1 + M; idx.push(a0, b0, a1, a1, b0, b1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const ORCA_TEX = {};
function makeOrca(o = {}) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = 'YXZ';
  const black = '#17191f', blackM = toonMat(black), whiteM = toonMat('#f4f2ec');
  const key = (w) => (o.calf ? 'c' : 'a') + (w ? 'w' : 'c');
  for (const w of [false, true]) if (!ORCA_TEX[key(w)]) ORCA_TEX[key(w)] = tex(1024, 1024, orcaSkinDraw(w, o.calf));
  const skinM = toonMat('#ffffff', { map: ORCA_TEX[key(false)] });
  // the body
  const pts = ORCA_PTS.map((p) => new THREE.Vector2(Math.max(0.006, p.y * ORCA_R), p.x * ORCA_L - ORCA_L / 2));
  const geo = new THREE.LatheGeometry(pts, 64, PI, PI * 2); geo.rotateX(PI / 2); geo.scale(ORCA_SX, 1, 1);
  const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) + orcaYC(P.getZ(i)));
  const base = P.array.slice(), wz = new Float32Array(P.count), qz = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { const z = base[i * 3 + 2]; wz[i] = ORCA_DEF_W(z); qz[i] = ORCA_DEF_Q(z); }
  const bodyM = outline(mesh(geo, skinM), 0.035); body.add(bodyM);
  // the dorsal fin
  const finH = o.finH ?? 1.5, finG = new THREE.Group(); finG.position.set(0, orcaYC(-0.1) + orcaRad(-0.1) * 0.98, -0.1); body.add(finG);
  finG.add(outline(mesh(finLoft(finH, { bend: o.bend || 0, side: 1, ...(o.fin || {}) }), blackM), 0.028));
  // pectoral fins (paddles), each on a pivot: sweep back, droop, flap
  const pects = [];
  for (const sx of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.copy(orcaSurf(sx, -0.72, 1.45, 0.9)); body.add(piv);
    const sh = new THREE.Shape(); sh.absellipse(0.62, 0, 0.66, 0.34, 0, PI * 2, false, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 24 }); g.translate(0, 0, -0.04); g.rotateX(PI / 2);
    const m = outline(mesh(g, blackM), 0.022); const inner = new THREE.Group(); inner.scale.x = sx; inner.add(m); piv.add(inner); pects.push({ piv, sx });
  }
  // the flukes (black on top, white below) on the tail pivot
  const tail = new THREE.Group(); tail.position.set(0, orcaYC(-3.1), -3.1); body.add(tail);
  { const s = new THREE.Shape(); s.moveTo(0, 0.14); s.quadraticCurveTo(0.25, 0.1, 0.35, 0.02); s.quadraticCurveTo(0.95, -0.08, 1.2, -0.72); s.quadraticCurveTo(0.8, -0.7, 0.3, -0.62); s.quadraticCurveTo(0.08, -0.52, 0, -0.44);
    s.quadraticCurveTo(-0.08, -0.52, -0.3, -0.62); s.quadraticCurveTo(-0.8, -0.7, -1.2, -0.72); s.quadraticCurveTo(-0.95, -0.08, -0.35, 0.02); s.quadraticCurveTo(-0.25, 0.1, 0, 0.14);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 12 }); g.translate(0, 0, -0.035); g.rotateX(PI / 2);
    const top = outline(mesh(g, blackM), 0.025); tail.add(top);
    const und = mesh(g, whiteM); und.scale.set(0.9, 0.6, 0.86); und.position.set(0, -0.035, -0.04); tail.add(und); }
  // the eyes: a white dome, a black pupil with a glint, an upper and a lower lid (black skin) on a pivot (tilt)
  const eyes = [];
  for (const sx of [-1, 1]) {
    const eg = new THREE.Group(); eg.position.copy(orcaSurf(sx, 0.13, 2.12, 0.955)); body.add(eg);
    const out = V(sx, 0.18, 0.3).normalize(); eg.quaternion.setFromUnitVectors(V(0, 0, 1), out); eg.scale.set(1, 1, 0.6);
    const sc = outline(mesh(new THREE.SphereGeometry(0.155, 24, 16), toonMat('#fbfbf6')), 0.016); eg.add(sc);
    const pupil = new THREE.Group(); eg.add(pupil);
    pupil.add(mesh(new THREE.SphereGeometry(0.085, 18, 12), glowMat('#0c0c10'), { cast: false })); const gl = mesh(new THREE.SphereGeometry(0.026, 10, 8), glowMat('#ffffff'), { cast: false }); gl.position.set(0.03, 0.035, 0.07); pupil.add(gl);
    const qi = eg.quaternion.clone().invert(), fL = V(0, 0, 1).applyQuaternion(qi), uL = V(0, 1, 0).applyQuaternion(qi);
    const lidPiv = new THREE.Group(); lidPiv.rotation.z = Math.atan2(-uL.x, uL.y); eg.add(lidPiv);
    const lidU = outline(mesh(new THREE.SphereGeometry(0.168, 24, 12, 0, PI * 2, 0, PI / 2), blackM), 0.014); lidPiv.add(lidU);
    const lidL = outline(mesh(new THREE.SphereGeometry(0.166, 24, 12, 0, PI * 2, PI / 2, PI / 2), blackM), 0.014); lidPiv.add(lidL);
    eyes.push({ sx, eg, pupil, lidPiv, lidU, lidL, phi0: lidPiv.rotation.z, fL: V(fL.x, fL.y, 0).normalize(), uL: V(uL.x, uL.y, 0).normalize() });
  }
  // the mouth line, with three corners (smile, flat, sad)
  const mouthM = new THREE.MeshBasicMaterial({ color: '#08080a' }), corners = { up: [], flat: [], down: [] };
  const mAng = (z) => -lerp(0.4, 0.95, sstep(2.0, 3.15, z));
  for (const sx of [-1, 1]) {
    const ptsM = []; for (let i = 0; i <= 14; i++) { const z = lerp(1.98, 3.1, i / 14); ptsM.push(orcaSurf(sx, mAng(z), z, 1.012)); }
    body.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsM), 30, 0.026, 6), mouthM, { cast: false }));
    for (const [k, a1] of [['up', -0.1], ['flat', -0.38], ['down', -0.78]]) { const pc = []; for (let i = 0; i <= 6; i++) { const u = i / 6, z = lerp(1.99, 1.74, u); pc.push(orcaSurf(sx, lerp(-0.4, a1, u * u), z, 1.012)); }
      const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pc), 12, 0.026, 6), mouthM, { cast: false }); body.add(m); corners[k].push(m); }
  }
  // the blowhole on top of the head
  const blow = new THREE.Group(); blow.position.copy(orcaSurf(1, PI / 2, 1.15, 1.0)); body.add(blow);
  { const bh = mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 14, PI), mouthM, { cast: false }); bh.rotation.x = -PI / 2; blow.add(bh); }
  // probe anchor: the face (between the eyes, over the mouth)
  const face = new THREE.Group(); face.position.set(0, orcaYC(2.35) - 0.05, 2.35); body.add(face);
  const sc0 = o.scale ?? 1;
  Object.defineProperty(root.userData, 'actor', { configurable: true, writable: true, enumerable: false,
    value: { head: face, get R() { return 0.78 * root.scale.x; }, name: o.name || 'orca', kind: 'orca' } });
  root.userData.contact = false; root.name = o.name || 'orca';
  const dY = (z, A, ph, arch) => A * ORCA_DEF_W(z) * Math.sin(ph - 1.4 * z) + arch * ORCA_DEF_Q(z);
  const self = {
    root, body, skinM, eyes, pects, tail, finG, blow, face, scale: sc0, finH,
    // q: { pos (world), yaw, pitch (+ = snout up), roll, s, swim (amplitude), hz, phase, arch, turn, tailBeat, pect (flap), spread,
    //      eyeU / eyeL (lids 0..1), tilt (sad tilt), look [fwd, up], mood (-1 sad .. 1 smile), wounds, t }
    pose(t, q = {}) {
      root.visible = true; root.position.copy(q.pos); root.rotation.set(-(q.pitch || 0), q.yaw || 0, q.roll || 0); root.scale.setScalar((q.s ?? 1) * sc0);
      const A = q.swim ?? 0.1, ph = q.phase ?? t * (q.hz ?? 0.75) * PI * 2, arch = q.arch || 0, turn = q.turn || 0;
      const arr = P.array;
      for (let i = 0; i < P.count; i++) { const z = base[i * 3 + 2]; arr[i * 3] = base[i * 3] + turn * qz[i]; arr[i * 3 + 1] = base[i * 3 + 1] + A * wz[i] * Math.sin(ph - 1.4 * z) + arch * qz[i]; }
      P.needsUpdate = true; geo.computeBoundingSphere();
      finG.position.set(turn * ORCA_DEF_Q(-0.1), orcaYC(-0.1) + orcaRad(-0.1) * 0.98 - 0.02 + dY(-0.1, A, ph, arch), -0.1);
      const zt = -3.1, ty = orcaYC(zt) + dY(zt, A, ph, arch), sl = (dY(zt + 0.05, A, ph, arch) - dY(zt - 0.05, A, ph, arch)) / 0.1, slx = (turn * (ORCA_DEF_Q(zt + 0.05) - ORCA_DEF_Q(zt - 0.05))) / 0.1;
      tail.position.set(turn * ORCA_DEF_Q(zt), ty, zt); tail.rotation.set(Math.atan(sl) + (q.tailBeat || 0) + 0.5 * A * Math.cos(ph + 1.4 * 3.1), Math.atan(slx), 0, 'YXZ');
      const fl = q.pect ?? 0.12, sp = q.spread ?? 0;
      for (const p of pects) { p.piv.rotation.set(0.25, p.sx * (-0.55 + 0.1 * sp), p.sx * (-0.65 + 0.35 * sp + fl * Math.sin(t * 2.6 + p.sx))); p.piv.rotation.order = 'YZX'; }
      const eu = q.eyeU ?? 0.2, el = q.eyeL ?? 0.1, tilt = q.tilt || 0, lk = q.look || [0.35, 0];
      for (const e of eyes) { e.lidU.rotation.x = lerp(-PI / 2 - 0.1, PI / 2, clamp01(eu)); e.lidL.rotation.x = lerp(PI / 2 + 0.1, -PI / 2, clamp01(el)); e.lidPiv.rotation.z = e.phi0 - e.sx * tilt;
        e.pupil.position.set(0, 0, 0.1).addScaledVector(e.fL, 0.055 * lk[0]).addScaledVector(e.uL, 0.055 * lk[1]); e.pupil.scale.setScalar(q.pupil ?? 1); }
      const md = q.mood ?? 0; for (const m of corners.up) m.visible = md > 0.3; for (const m of corners.flat) m.visible = md >= -0.3 && md <= 0.3; for (const m of corners.down) m.visible = md < -0.3;
      skinM.map = ORCA_TEX[key(!!q.wounds)];
      return self;
    },
    // body-local point -> world
    pt(x, y, z) { root.updateMatrixWorld(true); return body.localToWorld(V(x, y, z)); },
    blowW() { root.updateMatrixWorld(true); return blow.getWorldPosition(V()); },
    faceW() { root.updateMatrixWorld(true); return face.getWorldPosition(V()); },
    eyeW(sx = 1) { root.updateMatrixWorld(true); return eyes[sx < 0 ? 0 : 1].eg.getWorldPosition(V()); },
  };
  return self;
}

// ---------------------------------------------------------------- the sea: a toon ocean that heaves, with foam streaks
const waveH = (x, z, t, a = 1) => a * (0.2 * Math.sin(0.33 * x + 1.1 * t) + 0.13 * Math.sin(0.47 * z - 0.85 * t + 1.0) + 0.07 * Math.sin(0.9 * (x + z) + 1.7 * t) + 0.04 * Math.sin(1.7 * x - 1.3 * z + 2.3 * t));
function makeSea(root, { size = 260, seg = 110, deep = '#1f6a9a', light = '#2f86b8', foam, far = 1600, farCol, rep = 18 } = {}) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-PI / 2);
  const tx = rtex(512, 512, waterDraw(deep, light, foam), rep, rep);
  const m = mesh(geo, toonMat('#ffffff', { map: tx }), { cast: false }); root.add(m);
  const farM = mesh(new THREE.CircleGeometry(far, 48), toonMat(farCol || deep), { cast: false }); farM.rotation.x = -PI / 2; farM.position.y = -0.5; root.add(farM);
  return { mesh: m, geo, base: geo.attributes.position.array.slice(), tex: tx, far: farM };
}
function updateSea(sea, t, a = 1) {
  const p = sea.geo.attributes.position.array, b = sea.base;
  for (let i = 0; i < p.length; i += 3) p[i + 1] = waveH(b[i], b[i + 2], t, a);
  sea.geo.attributes.position.needsUpdate = true; sea.geo.computeVertexNormals();
  sea.tex.offset.set(t * 0.004, t * 0.002);
}

// ---------------------------------------------------------------- vehicles
// a four-engine high-wing transport (no markings): props (1996 cargo plane) or jets with a T-tail (1998 military plane).
// Nose at +z; origin at the fuselage centre; returns { g, props: [discs], gear }
function makePlane({ jet = false, col = '#eceef2', col2 = '#c8ccd4', s = 1 } = {}) {
  const g = new THREE.Group(), L = jet ? 42 : 30, R = jet ? 3.0 : 2.2, m1 = toonMat(col), m2 = toonMat(col2), dark = toonMat('#2a2e36'), glass = toonMat('#1a2030');
  const fus = outline(mesh(new THREE.CylinderGeometry(R, R, L * 0.62, 28), m1), 0.06); fus.rotation.x = PI / 2; fus.position.z = L * 0.06; g.add(fus);
  const nose = outline(mesh(new THREE.SphereGeometry(R, 28, 18, 0, PI * 2, 0, PI / 2), m1), 0.06); nose.rotation.x = PI / 2; nose.scale.set(1, 1.15, 1); nose.position.z = L * 0.37; nose.position.y = -0.15; g.add(nose);
  const tailc = outline(mesh(new THREE.CylinderGeometry(R, R * 0.35, L * 0.34, 28), m1), 0.06); tailc.rotation.x = -PI / 2 + 0.1; tailc.position.set(0, R * 0.42, -L * 0.4); g.add(tailc);
  // cockpit windows, a belly stripe
  { const ws = outline(mesh(new THREE.SphereGeometry(R * 1.012, 24, 6, PI * 1.5 - 0.62, 1.24, 0.6, 0.36), glass, { cast: false }), 0.03); ws.rotation.x = PI / 2; ws.scale.set(1, 1.15, 1); ws.position.set(0, -0.15, L * 0.37); g.add(ws);
    for (const a of [-0.32, 0, 0.32]) { const fr = mesh(new THREE.SphereGeometry(R * 1.016, 2, 6, PI * 1.5 + a - 0.02, 0.04, 0.6, 0.36), m1, { cast: false }); fr.rotation.x = PI / 2; fr.scale.set(1, 1.15, 1); fr.position.set(0, -0.15, L * 0.37); g.add(fr); } }
  { const st = mesh(new THREE.CylinderGeometry(R * 1.005, R * 1.005, L * 0.62, 28, 1, true, PI * 0.62, PI * 0.76), m2, { cast: false }); st.rotation.x = PI / 2; st.position.z = L * 0.06; g.add(st); }
  // the wing on top, the engines
  const span = jet ? 52 : 40, chord = jet ? 6.5 : 4.6;
  for (const sx of [-1, 1]) { const w = box(span / 2, 0.45, chord, m1, sx * span / 4, R * 0.92, L * 0.04 - (jet ? sx * 0 : 0), 0.05); w.rotation.y = jet ? -sx * 0.32 : 0; w.position.z -= jet ? span / 8 * 0.33 : 0; g.add(w); }
  const props = [];
  for (const sx of [-1, 1]) for (const k of [0.32, 0.66]) { const x = sx * span / 2 * k, zb = L * 0.04 + chord * 0.3 - (jet ? span / 2 * k * 0.33 : 0);
    if (jet) { const pod = outline(mesh(new THREE.CylinderGeometry(1.05, 0.9, 5.2, 20), m2), 0.05); pod.rotation.x = PI / 2; pod.position.set(x, R * 0.92 - 1.9, zb + 0.8); g.add(pod);
      const intake = mesh(new THREE.CircleGeometry(0.86, 20), dark, { cast: false }); intake.position.set(x, R * 0.92 - 1.9, zb + 3.42); g.add(intake); g.add(box(0.3, 1.6, 2.4, m2, x, R * 0.92 - 0.9, zb + 0.4, 0.03)); }
    else { const nac = outline(mesh(new THREE.CylinderGeometry(0.62, 0.5, 4.2, 18), m1), 0.045); nac.rotation.x = PI / 2; nac.position.set(x, R * 0.92 - 0.25, zb + 1.2); g.add(nac);
      const sp = outline(mesh(new THREE.ConeGeometry(0.34, 0.6, 14), toonMat('#3a3e46')), 0.03); sp.rotation.x = PI / 2; sp.position.set(x, R * 0.92 - 0.25, zb + 3.6); g.add(sp);
      const disc = new THREE.Group(); disc.position.set(x, R * 0.92 - 0.25, zb + 3.45); g.add(disc);
      for (let b = 0; b < 4; b++) { const bl = box(0.26, 2.0, 0.06, dark, 0, 1.0, 0, 0.02); const bp = new THREE.Group(); bp.rotation.z = b * PI / 2; bp.add(bl); disc.add(bp); }
      const blur = mesh(new THREE.CircleGeometry(2.05, 32), new THREE.MeshBasicMaterial({ color: '#c8d0dc', transparent: true, opacity: 0.22, depthWrite: false }), { cast: false }); disc.add(blur);
      props.push(disc); } }
  // the tail: a fin, stabilisers low (props) or on top (jet, T-tail)
  const fin = box(0.5, jet ? 8 : 6.5, jet ? 6 : 5, m1, 0, R + (jet ? 4.2 : 3.3), -L * 0.47, 0.05); fin.rotation.x = -0.35; g.add(fin);
  const stab = box(jet ? 18 : 15, 0.35, 3.4, m1, 0, jet ? R + 8.2 : R * 0.6, -L * (jet ? 0.53 : 0.5), 0.05); g.add(stab);
  // landing gear pods on the flanks and the wheels (gear: 0 up .. 1 down)
  const gear = new THREE.Group(); g.add(gear);
  for (const sx of [-1, 1]) { g.add(rbox(1.0, 1.6, 7, 0.4, m2, sx * R * 0.92, -R * 0.55, -L * 0.02, 0.04)); for (const z of [-2, 1]) { const w = cylM(0.62, 0.62, 0.5, '#1a1a1e', sx * R * 0.92, -R - 0.55, z - L * 0.02, 0.03); w.rotation.z = PI / 2; gear.add(w); } }
  { const w = cylM(0.45, 0.45, 0.4, '#1a1a1e', 0, -R - 0.6, L * 0.32, 0.03); w.rotation.z = PI / 2; gear.add(w); }
  g.scale.setScalar(s);
  return { g, props, gear, L, R };
}
// the 1996 cargo plane, detailed (plane shot only): a generic four-engine high-wing turboprop freighter at real size (about
// 30 m long, 40 m span), white over light grey with a plain navy cheatline (no logos, no registration), a wrap-round cockpit
// glazing, round portholes, the crew door, the upswept tail with the rear loading ramp underneath, gear sponsons with
// wheels (gear 0 up .. 1 down), four nacelles with four-blade propellers and blur discs, nav lights. Nose at +z.
function makeCargo() {
  const g = new THREE.Group(), R = 2.1, Z0 = -14, Z1 = 9, white = '#f2f4f7', grey = '#c4cad3', navy = '#1d3566'; let bodyM = null;
  // the fuselage skin, drawn on a canvas: u round the body (0 = belly, 0.25 = right flank +x, 0.5 = top, 0.75 = left flank),
  // v along it (canvas top = the nose end, z 9; bottom = the tail end, z -14)
  const Yz = (z, H) => (1 - (z - Z0) / (Z1 - Z0)) * H;
  const skin = tex(1024, 1024, (c, W, H) => {
    c.fillStyle = white; c.fillRect(0, 0, W, H);
    const lo = c.createLinearGradient(0, 0, W, 0); lo.addColorStop(0, grey); lo.addColorStop(0.17, grey); lo.addColorStop(0.21, white); lo.addColorStop(0.79, white); lo.addColorStop(0.83, grey); lo.addColorStop(1, grey);
    c.fillStyle = lo; c.fillRect(0, 0, W, H);
    // panel lines round the body and a few along it
    c.fillStyle = 'rgba(60,70,90,0.28)'; for (let z = Z0 + 1.2; z < Z1; z += 1.45) c.fillRect(0, Yz(z, H) - 1, W, 2);
    for (const u of [0.12, 0.38, 0.62, 0.88]) c.fillRect(u * W - 1, 0, 2, H);
    // the cheatline (navy band with a red pinstripe) on both flanks, from the nose to the start of the tail sweep
    const y0 = Yz(8.6, H), y1 = Yz(-6.5, H);
    for (const [a, b, col] of [[0.284, 0.318, navy], [0.271, 0.278, '#c8322a'], [0.682, 0.716, navy], [0.722, 0.729, '#c8322a']]) { c.fillStyle = col; c.fillRect(a * W, y0, (b - a) * W, y1 - y0); }
    // round portholes on the band (white rims, dark glass)
    for (const u of [0.301, 0.699]) for (const z of [5.8, 3.2, 0.6, -2.0, -4.3]) { const x = u * W, y = Yz(z, H);
      c.fillStyle = '#f8f8fa'; c.beginPath(); c.ellipse(x, y, 21, 12, 0, 0, 7); c.fill(); c.fillStyle = '#14202e'; c.beginPath(); c.ellipse(x, y, 15, 8.5, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(150,200,255,0.55)'; c.beginPath(); c.ellipse(x - 4, y - 3, 5, 2.5, 0, 0, 7); c.fill(); }
    // the crew door (left flank, behind the cockpit) with its window, the paratroop doors near the tail
    c.strokeStyle = 'rgba(40,50,70,0.75)'; c.lineWidth = 3;
    { const x = 0.73 * W, y = Yz(7.4, H); c.strokeRect(x - 26, y - 40, 52, 72); c.fillStyle = '#14202e'; c.beginPath(); c.ellipse(x, y - 18, 11, 6, 0, 0, 7); c.fill(); }
    for (const u of [0.24, 0.76]) { const x = u * W, y = Yz(-5.2, H); c.strokeRect(x - 22, y - 36, 44, 64); }
    // the rear loading ramp under the upswept tail: a darker panel with its hinge line and side seams
    { const ya = Yz(-6.2, H), yb = Yz(-12.6, H); c.fillStyle = '#9aa2ae'; c.fillRect(0, ya, 0.1 * W, yb - ya); c.fillRect(0.9 * W, ya, 0.1 * W, yb - ya);
      c.fillStyle = 'rgba(30,36,48,0.9)'; c.fillRect(0, ya - 3, 0.1 * W, 6); c.fillRect(0.9 * W, ya - 3, 0.1 * W, 6); c.fillRect(0, yb - 3, 0.1 * W, 6); c.fillRect(0.9 * W, yb - 3, 0.1 * W, 6);
      c.fillRect(0.1 * W - 3, ya, 6, yb - ya); c.fillRect(0.9 * W - 3, ya, 6, yb - ya);
      c.fillStyle = 'rgba(30,36,48,0.35)'; for (let y = ya + 30; y < yb; y += 30) { c.fillRect(0, y, 0.1 * W, 2); c.fillRect(0.9 * W, y, 0.1 * W, 2); }
      c.fillStyle = '#f2c22a'; for (const u of [0.02, 0.98]) for (let y = ya + 12; y < yb - 12; y += 26) c.fillRect(u * W - 6, y, 12, 12); }
  });
  // the body: a loft of elliptic rings; flat-topped, the belly sweeping up into the tail (the ramp)
  { const NR = 48, NS = 40, pos = [], uv = [], idx = [];
    for (let i = 0; i <= NS; i++) { const z = Z0 + (Z1 - Z0) * i / NS; let yc = 0, hw = R, hh = R;
      if (z < -5) { const s = (-5 - z) / 9, yt = R - 0.35 * s * s, yb = -R + (R + 0.55) * Math.pow(s, 0.85); hw = R * (1 - 0.74 * Math.pow(s, 1.25)); yc = (yt + yb) / 2; hh = (yt - yb) / 2; }
      for (let j = 0; j <= NR; j++) { const th = (j / NR) * PI * 2; pos.push(hw * Math.sin(th), yc - hh * Math.cos(th), z); uv.push(j / NR, i / NS); } }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    bodyM = outline(mesh(geo, toonMat('#ffffff', { map: skin, side: THREE.DoubleSide })), 0.07); g.add(bodyM); }
  // the tail cap and the nose (a long dome), the radome tip
  g.add(ball(0.55, white, 0, 1.38, Z0 + 0.05, 0.05));
  { const n = outline(mesh(new THREE.SphereGeometry(R, 32, 18, 0, PI * 2, 0, PI / 2), toonMat(white)), 0.07); n.rotation.x = PI / 2; n.scale.set(1, 1.9, 1); n.position.z = Z1; g.add(n);
    const rd = outline(mesh(new THREE.SphereGeometry(0.95, 20, 12, 0, PI * 2, 0, PI / 2), toonMat('#5a6270')), 0.04); rd.rotation.x = PI / 2; rd.scale.set(1, 1.5, 1); rd.position.set(0, -0.35, Z1 + 3.05); g.add(rd); }
  // the cockpit glazing: panes on the nose dome, each set along the surface normal (dark glass, white frames)
  const glass = toonMat('#16202e'), frame = toonMat('#fbfbfd');
  for (const [a, e, w, h] of [[-0.62, 0.5, 0.95, 0.62], [-0.2, 0.52, 0.9, 0.62], [0.2, 0.52, 0.9, 0.62], [0.62, 0.5, 0.95, 0.62], [-1.05, 0.42, 0.8, 0.55], [1.05, 0.42, 0.8, 0.55], [-0.35, 0.86, 0.7, 0.4], [0.35, 0.86, 0.7, 0.4]]) {
    const ux = Math.sin(a) * Math.cos(e), uy = Math.sin(e), uz = Math.cos(a) * Math.cos(e), p = V(R * ux, R * uy, Z1 + 1.9 * R * uz), nn = V(ux / R, uy / R, uz / (1.9 * R)).normalize();
    const f = box(w + 0.16, h + 0.16, 0.06, frame, 0, 0, 0, 0.012); f.position.copy(p).addScaledVector(nn, 0.01); f.lookAt(p.clone().add(nn)); g.add(f);
    const pn = box(w, h, 0.08, glass, 0, 0, 0, 0.012); pn.position.copy(p).addScaledVector(nn, 0.04); pn.lookAt(p.clone().add(nn)); g.add(pn);
    const gl = box(w * 0.35, h * 0.18, 0.02, glowMat('#9ec8f0'), 0, 0, 0, 0); gl.position.copy(p).addScaledVector(nn, 0.09).add(V(-w * 0.18 * Math.cos(a), h * 0.2, 0)); gl.lookAt(gl.position.clone().add(nn)); g.add(gl); }
  // the wing on top (tapered, a fairing on the body), the dark leading-edge boots, flap and aileron lines, nav lights
  const span = 40.4, yw = R + 0.42, zLE = (x) => 2.9 - 0.035 * Math.abs(x), chord = (x) => lerp(4.9, 2.7, Math.abs(x) / (span / 2)), th = (x) => lerp(0.72, 0.3, Math.abs(x) / (span / 2));
  { const geo = new THREE.BoxGeometry(1, 1, 1, 16, 1, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const bx = p.getX(i), by = p.getY(i), bz = p.getZ(i), x = bx * span, c = chord(x), z = zLE(x) - (0.5 - bz) * c, tt = th(x) * (bz > 0.2 ? 1 : 0.75);
      p.setXYZ(i, x, yw + by * tt, z); }
    geo.computeVertexNormals(); g.add(outline(mesh(geo, toonMat(white)), 0.06));
    g.add(rbox(3.4, 0.9, 6.2, 0.4, white, 0, R + 0.05, 0.9, 0.05));
    for (const sx of [-1, 1]) {
      for (let k = 0; k < 5; k++) { const xa = sx * lerp(1.8, span / 2 - 0.1, k / 5), xb = sx * lerp(1.8, span / 2 - 0.1, (k + 1) / 5), xm = (xa + xb) / 2;
        const le = box(Math.hypot(xb - xa, zLE(xb) - zLE(xa)), th(xm) + 0.05, 0.36, '#4a5260', xm, yw + 0.02, zLE(xm) - 0.14, 0.008); le.rotation.y = -Math.atan2(zLE(xb) - zLE(xa), xb - xa); g.add(le); }
      for (const [x0, x1, k] of [[2.4, 9.0, 0.72], [9.6, 14.6, 0.72], [15.0, 19.6, 0.7]]) { const xa = sx * x0, xb = sx * x1, za = zLE(xa) - chord(xa) * k, zb = zLE(xb) - chord(xb) * k, mm = V((xa + xb) / 2, 0, (za + zb) / 2);
        const ln = box(Math.hypot(xb - xa, zb - za), 0.04, 0.07, '#5a6472', mm.x, yw + th(mm.x) / 2 + 0.01, mm.z, 0); ln.rotation.y = -Math.atan2(zb - za, xb - xa); g.add(ln);
        for (const xx of [xa, xb]) { const z1 = zLE(xx) - chord(xx), z0 = zLE(xx) - chord(xx) * k; const sl = box(0.06, 0.04, z0 - z1, '#5a6472', xx, yw + th(xx) / 2 + 0.01, (z0 + z1) / 2, 0); g.add(sl); } }
      const nav = ball(0.22, glowMat(sx > 0 ? '#ff3a3a' : '#3aff7a'), sx * (span / 2 + 0.05), yw, zLE(span / 2) - 0.4, 0.01); g.add(nav); g.userData['nav' + (sx > 0 ? 'L' : 'R')] = nav; } }
  // the four nacelles (deep, with a chin intake and an exhaust), spinners and four-blade propellers with blur discs
  const props = [], blades = [];
  const blurT = tex(256, 256, (c, W, H) => { c.clearRect(0, 0, W, H); const gr = c.createRadialGradient(W / 2, H / 2, W * 0.08, W / 2, H / 2, W / 2); gr.addColorStop(0, 'rgba(220,228,240,0.0)'); gr.addColorStop(0.55, 'rgba(220,228,240,0.35)'); gr.addColorStop(0.93, 'rgba(235,240,248,0.55)'); gr.addColorStop(1, 'rgba(235,240,248,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; c.fillStyle = 'rgba(40,44,54,0.32)'; c.beginPath(); c.moveTo(W / 2, H / 2); c.arc(W / 2, H / 2, W * 0.48, a, a + 0.5); c.closePath(); c.fill(); }
    c.fillStyle = '#f2c22a'; for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.25; c.globalAlpha = 0.5; c.beginPath(); c.arc(W / 2, H / 2, W * 0.47, a - 0.06, a + 0.06); c.arc(W / 2, H / 2, W * 0.43, a + 0.06, a - 0.06, true); c.fill(); } c.globalAlpha = 1; });
  for (const x of [-10.1, -5.1, 5.1, 10.1]) { const zb = zLE(x), yn = yw - 0.55;
    const nac = outline(mesh(new THREE.CylinderGeometry(0.62, 0.78, 6.4, 20), toonMat(white)), 0.05); nac.rotation.x = PI / 2; nac.scale.set(1, 1, 1.25); nac.position.set(x, yn, zb - 0.9); g.add(nac);
    const nose = outline(mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.9, 20), toonMat(white)), 0.04); nose.rotation.x = PI / 2; nose.position.set(x, yn + 0.05, zb + 2.75); g.add(nose);
    g.add(rbox(0.7, 0.38, 0.9, 0.15, '#2a3040', x, yn - 0.62, zb + 2.25, 0.02));
    const ex = cylM(0.16, 0.16, 0.8, '#3a3e46', x + Math.sign(x) * 0.62, yn + 0.25, zb - 1.5, 0.02, 10); ex.rotation.x = PI / 2; g.add(ex);
    const sp = outline(mesh(new THREE.ConeGeometry(0.5, 1.2, 20), toonMat('#e8ebf0')), 0.03); sp.rotation.x = PI / 2; sp.position.set(x, yn + 0.05, zb + 3.75); g.add(sp);
    const disc = new THREE.Group(); disc.position.set(x, yn + 0.05, zb + 3.45); g.add(disc);
    for (let b = 0; b < 4; b++) { const bp = new THREE.Group(); bp.rotation.z = b * PI / 2; const bl = box(0.36, 2.0, 0.07, '#22262e', 0, 1.1, 0, 0.015); bl.rotation.y = 0.35; bp.add(bl); bp.add(box(0.37, 0.22, 0.075, '#f2c22a', 0, 1.98, 0, 0)); bp.children.at(-1).rotation.y = 0.35; disc.add(bp); }
    const blur = mesh(new THREE.CircleGeometry(2.15, 40), new THREE.MeshBasicMaterial({ map: blurT, transparent: true, depthWrite: false, side: THREE.DoubleSide }), { cast: false }); blur.position.z = 0.05; disc.add(blur); blades.push(blur);
    props.push(disc); }
  // the tail: a tall swept fin with the rudder line and a navy cap, the dorsal fillet, the tailplane on the upswept tail
  const finShape = (pts) => { const s = new THREE.Shape(); pts.forEach(([zz, yy], i) => (i ? s.lineTo(zz, yy) : s.moveTo(zz, yy))); s.closePath(); return s; };
  const finMesh = (pts, col, th0 = 0.42) => { const geo = new THREE.ExtrudeGeometry(finShape(pts), { depth: th0, bevelEnabled: false }); geo.translate(0, 0, -th0 / 2); const m = outline(mesh(geo, toonMat(col)), 0.05); m.rotation.y = -PI / 2; return m; };
  g.add(finMesh([[-6.6, 1.95], [-10.6, 8.6], [-13.6, 8.6], [-14.3, 1.5]], white));
  g.add(finMesh([[-9.75, 7.2], [-10.6, 8.62], [-13.6, 8.62], [-13.85, 7.2]], navy, 0.46));
  g.add(finMesh([[-9.35, 6.55], [-9.6, 6.95], [-13.9, 6.95], [-13.95, 6.55]], '#c8322a', 0.46));
  g.add(finMesh([[-12.3, 2.0], [-12.4, 8.55], [-12.48, 8.55], [-12.45, 2.0]], '#5a6472', 0.47));
  g.add(finMesh([[-3.4, R - 0.05], [-6.8, 2.6], [-7.2, 1.9]], white, 0.3));
  g.add(ball(0.16, glowMat('#ff3a3a'), 0, 8.75, -12.2, 0.01)); g.userData.beacon = g.children.at(-1);
  { const geo = new THREE.BoxGeometry(1, 1, 1, 8, 1, 1), p = geo.attributes.position, sp2 = 16;
    for (let i = 0; i < p.count; i++) { const bx = p.getX(i), by = p.getY(i), bz = p.getZ(i), x = bx * sp2, s = Math.abs(x) / (sp2 / 2), c = lerp(3.8, 2.1, s), z0 = -10.6 - 1.4 * s; p.setXYZ(i, x, 1.25 + by * lerp(0.36, 0.18, s), z0 - (0.5 - bz) * c); }
    geo.computeVertexNormals(); g.add(outline(mesh(geo, toonMat(white)), 0.05)); }
  // the gear: sponsons on the lower flanks, main wheels in tandem and the nose wheels on struts (gear.k: 0 up .. 1 down)
  const gear = new THREE.Group(); g.add(gear); const wheels = [];
  for (const sx of [-1, 1]) { g.add(rbox(1.2, 1.5, 7.2, 0.45, grey, sx * (R - 0.12), -R + 0.55, 0.4, 0.05));
    for (const z of [-0.7, 1.6]) { const w = new THREE.Group(); w.position.set(sx * (R - 0.05), -R - 0.1, z); gear.add(w); wheels.push(w);
      const ty = cylM(0.62, 0.62, 0.48, '#1a1c22', 0, 0, 0, 0.03, 20); ty.rotation.z = PI / 2; w.add(ty); const hb = cylM(0.3, 0.3, 0.5, '#b8bec8', 0, 0, 0, 0.01, 14); hb.rotation.z = PI / 2; w.add(hb);
      w.add(cylM(0.09, 0.09, 1.3, '#8a909a', -sx * 0.3, 0.6, 0, 0.01, 8)); } }
  { const w = new THREE.Group(); w.position.set(0, -R - 0.05, 7.9); gear.add(w); wheels.push(w); w.add(cylM(0.08, 0.08, 1.4, '#8a909a', 0, 0.7, 0, 0.01, 8));
    for (const sx of [-1, 1]) { const ty = cylM(0.42, 0.42, 0.3, '#1a1c22', sx * 0.24, 0, 0, 0.02, 16); ty.rotation.z = PI / 2; w.add(ty); } }
  const setGear = (k) => { for (const w of wheels) { w.userData.y0 ??= w.position.y; w.position.y = w.userData.y0 + lerp(1.15, 0, k); w.visible = k > 0.02; } };
  // the shadow map is far too coarse for a 40 m aircraft: only the fuselage receives (the wing's shadow on it), nothing else
  // self-shadows (no acne bands on the wing underside or the tailplane)
  g.traverse((o) => { if (o.isMesh && o !== bodyM) o.receiveShadow = false; });
  return { g, props, blades, gear, setGear, R };
}
// the keepers' inflatable boat (orange tubes, a console, an outboard); bow at +z
function makeRib() {
  const g = new THREE.Group(), tubeM = toonMat('#f07a1e');
  const path = new THREE.CatmullRomCurve3([V(-0.95, 0, -2.6), V(-1.0, 0, 0.6), V(-0.6, 0.05, 2.3), V(0, 0.08, 2.95), V(0.6, 0.05, 2.3), V(1.0, 0, 0.6), V(0.95, 0, -2.6)]);
  g.add(outline(mesh(new THREE.TubeGeometry(path, 60, 0.3, 12, false), tubeM), 0.02));
  for (const sx of [-1, 1]) { const cap = ball(0.3, tubeM, sx * 0.95, 0, -2.6, 0.02); g.add(cap); }
  g.add(box(1.7, 0.3, 5.0, '#e8e4dc', 0, -0.18, 0.1, 0.02)); g.add(box(0.7, 0.9, 0.5, '#3a3a44', 0, 0.35, 0.3, 0.02)); g.add(box(0.6, 0.06, 0.4, '#1a2030', 0, 0.82, 0.35, 0.01));
  const mot = new THREE.Group(); mot.position.set(0, 0.1, -2.75); g.add(mot); mot.add(rbox(0.45, 0.6, 0.5, 0.08, '#2a2a30', 0, 0.35, 0, 0.02)); mot.add(box(0.12, 0.8, 0.14, '#2a2a30', 0, -0.25, 0, 0.015));
  g.userData.motor = mot;
  return g;
}
// a red and white fishing boat with a deck crane (Iceland, 1979); bow at +x
function makeTrawler() {
  const g = new THREE.Group(), red = toonMat('#c8322a'), white = toonMat('#f4f2ec');
  const sh = new THREE.Shape(); sh.moveTo(-7, 1.6); sh.lineTo(-7, -0.4); sh.quadraticCurveTo(-6.6, -1.4, -4, -1.5); sh.lineTo(5, -1.5); sh.quadraticCurveTo(7.2, -1.2, 8, 1.9); sh.lineTo(-7, 1.6);
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 4.2, bevelEnabled: false }); hg.translate(0, 0, -2.1); g.add(outline(mesh(hg, red), 0.05));
  g.add(box(14.6, 0.25, 4.0, '#8a6a4a', 0.4, 1.55, 0, 0.03)); g.add(box(15, 0.3, 4.3, white, 0.5, 1.8, 0, 0.03)); g.children.at(-1).scale.y = 0.6;
  g.add(box(3.6, 2.4, 3.0, white, 2.6, 2.9, 0, 0.04)); g.add(box(3.9, 0.25, 3.3, red, 2.6, 4.2, 0, 0.03));
  for (let i = 0; i < 4; i++) g.add(box(0.6, 0.55, 0.06, '#1a2a3a', 1.3 + i * 0.85, 3.4, 1.52, 0.01));
  g.add(cylM(0.1, 0.12, 5.5, '#f4f2ec', 2.4, 6.9, 0, 0.02)); g.add(box(2.0, 0.1, 0.1, '#f4f2ec', 2.4, 8.6, 0, 0.01));
  g.add(cylM(0.18, 0.22, 1.6, '#2a2a30', 3.6, 5.0, 0.6, 0.02));
  // the crane at the stern: a post and a boom that swings out over the side (userData.boom), a winch drum
  const post = cylM(0.22, 0.26, 3.0, '#e8b83a', -4.6, 3.3, 0, 0.03); g.add(post);
  const boom = new THREE.Group(); boom.position.set(-4.6, 4.6, 0); g.add(boom); boom.add(box(0.28, 0.28, 6.4, '#e8b83a', 0, 0, 3.2, 0.03)); g.userData.boom = boom;
  g.add(cylM(0.4, 0.4, 1.0, '#3a3a40', -5.6, 2.4, 0, 0.02)); g.children.at(-1).rotation.x = PI / 2;
  for (let i = 0; i < 5; i++) g.add(ball(0.25, i % 2 ? '#f07a1e' : '#f4f2ec', -6.4 + i * 0.3, 2.2, 1.8 - (i % 2) * 0.3, 0.015));
  return g;
}
// a rowing boat (Norway): bow at +z
function makeRowboat(col = '#e8e4da', trim = '#2a6aa8') {
  const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(0, 2.2); sh.quadraticCurveTo(0.9, 1.0, 0.85, -1.6); sh.lineTo(-0.85, -1.6); sh.quadraticCurveTo(-0.9, 1.0, 0, 2.2);
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 0.55, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 }); hg.rotateX(-PI / 2); hg.translate(0, -0.3, 0);
  g.add(outline(mesh(hg, toonMat(col)), 0.025)); g.add(box(1.5, 0.08, 1.9, trim, 0, 0.22, 0.1, 0.01)); g.children.at(-1).scale.set(1, 1, 1);
  for (const z of [-0.6, 0.6]) g.add(box(1.5, 0.06, 0.25, '#8a5a34', 0, 0.12, z, 0.01));
  return g;
}

// ---------------------------------------------------------------- props
function hmi() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.1, l = cylM(0.02, 0.02, 1.3, '#3a3a40', Math.sin(a) * 0.32, 0.55, Math.cos(a) * 0.32, 0.003); l.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); g.add(l); }
  g.add(cylM(0.03, 0.03, 1.6, '#3a3a40', 0, 1.7, 0, 0.003)); const head = new THREE.Group(); head.position.y = 2.6; g.add(head); g.userData.head = head;
  head.add(box(0.6, 0.5, 0.45, '#2a2a30', 0, 0, 0, 0.008)); const lens = mesh(new THREE.CircleGeometry(0.22, 24), glowMat('#fff6e0'), { cast: false }); lens.position.z = 0.231; head.add(lens);
  for (const s of [-1, 1]) { const d = box(0.02, 0.5, 0.3, '#2a2a30', s * 0.32, 0, 0.32, 0.004); d.rotation.y = s * 0.5; head.add(d); } return g; }
function clapper(t) { const g = new THREE.Group(); g.add(box(0.32, 0.24, 0.015, toonMat('#ffffff', { map: t }), 0, 0, 0, 0.004)); const stick = new THREE.Group(); stick.position.set(-0.16, 0.13, 0); g.add(stick);
  const st = tex(128, 16, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#1a1a1a' : '#f4f4f4'; c.beginPath(); c.moveTo(i * 16, 0); c.lineTo(i * 16 + 16, 0); c.lineTo(i * 16 + 8, H); c.lineTo(i * 16 - 8, H); c.fill(); } });
  stick.add(box(0.32, 0.05, 0.016, toonMat('#ffffff', { map: st }), 0.16, 0.025, 0, 0.004)); g.userData.stick = stick; return g; }
function filmCamera() { const g = new THREE.Group(); g.add(box(0.36, 0.34, 0.58, '#2a2a30', 0, 0, 0, 0.01)); const l = cylM(0.09, 0.11, 0.3, '#1a1a1e', 0, 0, 0.42, 0.006); l.rotation.x = PI / 2; g.add(l);
  for (const z of [-0.14, 0.14]) { const r = cylM(0.17, 0.17, 0.08, '#3a3a40', 0, 0.3, z, 0.006); r.rotation.z = PI / 2; g.add(r); } g.add(box(0.2, 0.14, 0.12, '#3a3a40', -0.22, 0.05, -0.2, 0.004)); return g; }
// a camera jib: a dolly base with a post and an arm (userData.arm pivot: rotation.z lifts/lowers it), the camera at the tip
function jib() { const g = new THREE.Group(); g.add(box(1.2, 0.2, 1.2, '#3a3a42', 0, 0.25, 0, 0.01)); for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const w = cylM(0.12, 0.12, 0.08, '#1a1a1a', x * 0.5, 0.12, z * 0.5, 0.004); w.rotation.z = PI / 2; g.add(w); }
  g.add(cylM(0.09, 0.11, 1.6, '#4a4a52', 0, 1.15, 0, 0.008)); const arm = new THREE.Group(); arm.position.y = 1.95; g.add(arm); g.userData.arm = arm;
  arm.add(box(5.4, 0.18, 0.18, '#5a5a62', 1.6, 0, 0, 0.01)); arm.add(box(0.5, 0.5, 0.4, '#2a2a30', -1.1, -0.1, 0, 0.01));
  const head = new THREE.Group(); head.position.set(4.3, -0.15, 0); arm.add(head); g.userData.head = head; const cam = filmCamera(); cam.position.y = -0.25; cam.rotation.y = PI / 2; head.add(cam); return g; }
function directorChair() { const g = new THREE.Group(), wd = '#8a5a34'; for (const s of [-1, 1]) for (const z of [-1, 1]) { const l = box(0.04, 0.95, 0.04, wd, s * 0.24, 0.47, z * 0.2, 0.003); l.rotation.x = z * 0.18; g.add(l); }
  g.add(box(0.5, 0.03, 0.42, '#2a2a30', 0, 0.48, 0, 0.003)); g.add(box(0.5, 0.2, 0.02, '#2a2a30', 0, 0.85, -0.22, 0.003)); for (const s of [-1, 1]) g.add(box(0.04, 0.04, 0.46, wd, s * 0.26, 0.68, 0, 0.003)); return g; }
// the transport crate (a steel frame box full of water) and a sling
function crate(w = 2.4, h = 2.0, L = 8.2) { const g = new THREE.Group(), st = toonMat('#8a949e'); g.add(box(w, 0.2, L, st, 0, 0.1, 0, 0.02));
  for (const sx of [-1, 1]) { g.add(box(0.12, h, L, toonMat('#d8e6ee', { transparent: true, opacity: 0.26, depthWrite: false }), sx * w / 2, h / 2, 0, 0)); for (let k = 0; k < 5; k++) g.add(box(0.16, h + 0.1, 0.16, st, sx * w / 2, h / 2, -L / 2 + k * L / 4, 0.015)); g.add(box(0.16, 0.16, L, st, sx * w / 2, h, 0, 0.015)); }
  for (const sz of [-1, 1]) g.add(box(w, h, 0.12, st, 0, h / 2, sz * L / 2, 0.02));
  const water = mesh(new THREE.PlaneGeometry(w - 0.2, L - 0.2), toonMat('#3a9ac8', { transparent: true, opacity: 0.6, depthWrite: false }), { cast: false }); water.rotation.x = -PI / 2; water.position.y = h * 0.62; g.add(water); g.userData.water = water;
  return g; }
// a 1993 push-button wall phone with a coiled cord (handset separate)
function wallPhone() { const g = new THREE.Group(); g.add(rbox(0.2, 0.3, 0.08, 0.03, '#e8dcc0', 0, 0, 0, 0.006)); for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) g.add(box(0.035, 0.03, 0.02, '#c8bca0', -0.045 + k * 0.045, -0.02 - r * 0.04, 0.045, 0.002)); return g; }
function handset(col = '#e8dcc0') { const g = new THREE.Group(); g.add(box(0.05, 0.22, 0.04, col, 0, 0, 0, 0.004)); for (const s of [-1, 1]) g.add(cylM(0.035, 0.035, 0.05, col, 0, s * 0.1, 0.02, 0.004)); return g; }
function deskPhone(col = '#2a2a30') { const g = new THREE.Group(); g.add(rbox(0.24, 0.08, 0.2, 0.03, col, 0, 0.04, 0, 0.005)); const lt = mesh(new THREE.SphereGeometry(0.022, 10, 8), glowMat('#ff3a2a'), { cast: false }); lt.position.set(0.08, 0.09, 0.06); g.add(lt); g.userData.light = lt;
  const hs = handset(col); hs.rotation.z = PI / 2; hs.position.set(0, 0.11, -0.02); g.add(hs); g.userData.hs = hs; return g; }
// a ceramic piggy bank (k: broken 0..1 = the halves part)
function piggy() { const g = new THREE.Group(), pink = toonMat('#f4a0b8'); const halves = [];
  for (const s of [-1, 1]) { const h = new THREE.Group(); g.add(h); const b = outline(mesh(new THREE.SphereGeometry(0.2, 20, 14, s < 0 ? 0 : PI, PI), pink), 0.01); b.scale.set(1, 0.85, 1.2); h.add(b);
    h.add(ball(0.04, pink, s * 0.1, -0.15, 0.1, 0.006)); h.add(ball(0.04, pink, s * 0.1, -0.15, -0.1, 0.006)); const ear = mesh(new THREE.ConeGeometry(0.05, 0.08, 8), pink); ear.position.set(s * 0.09, 0.16, 0.14); h.add(outline(ear, 0.006)); halves.push({ h, s }); }
  const sn = cylM(0.07, 0.07, 0.06, '#f08aa8', 0, 0, 0.25, 0.006); sn.rotation.x = PI / 2; halves[1].h.add(sn); g.userData.halves = halves; return g; }
// a mail sack bursting with letters
function mailSack(t, lt, seed = 1) { const g = new THREE.Group(); const b = outline(mesh(new THREE.SphereGeometry(0.5, 20, 14), toonMat('#ffffff', { map: t })), 0.012); b.scale.set(1, 1.25, 0.9); b.position.y = 0.6; g.add(b);
  g.add(cylM(0.18, 0.3, 0.25, '#c8b088', 0, 1.25, 0, 0.01));
  for (let i = 0; i < 12; i++) { const p = plane(0.22, 0.15, toonMat('#ffffff', { map: lt[(i + seed) % lt.length], side: THREE.DoubleSide }), (hash(i, seed) - 0.5) * 0.35, 1.3 + 0.12 * hash(i, seed + 1), (hash(i, seed + 2) - 0.5) * 0.3); p.rotation.set(hash(i, 4) - 0.2, hash(i, 5) * 3, hash(i, 6) - 0.5); g.add(p); }
  return g; }
// a little house with a gable roof (Norway: red or white wooden siding), door, windows; facing +z
function house(w, h, d, sideT, roofCol, o = {}) { const g = new THREE.Group(); const wm = toonMat('#ffffff', { map: sideT });
  g.add(box(w, h, d, wm, 0, h / 2, 0, 0.03)); const rs = new THREE.Shape(); rs.moveTo(-w / 2 - 0.3, 0); rs.lineTo(0, w * 0.42); rs.lineTo(w / 2 + 0.3, 0); rs.lineTo(-w / 2 - 0.3, 0);
  const rg = new THREE.ExtrudeGeometry(rs, { depth: d + 0.5, bevelEnabled: false }); rg.translate(0, h, -(d + 0.5) / 2); g.add(outline(mesh(rg, toonMat(roofCol)), 0.03));
  if (o.snow) { const sg = new THREE.ExtrudeGeometry(rs, { depth: d + 0.55, bevelEnabled: false }); sg.translate(0, h + 0.12, -(d + 0.55) / 2); const sm = mesh(sg, toonMat('#f6f8fc')); sm.scale.set(1.02, 0.96, 1); g.add(sm); g.userData.snow = sm; }
  g.add(box(0.9, 1.9, 0.1, o.door || '#3a5a8a', w * 0.2, 0.95, d / 2 + 0.03, 0.01));
  for (const x of [-w * 0.25, w * 0.42]) { if (Math.abs(x - w * 0.2) < 0.8) continue; g.add(box(0.8, 0.9, 0.08, '#f4f2ec', x, h * 0.55, d / 2 + 0.03, 0.01)); g.add(plane(0.62, 0.72, glowMat(o.lit ? '#ffd890' : '#2a3a4a'), x, h * 0.55, d / 2 + 0.08)); }
  g.add(box(0.5, 1.4, 0.5, '#5a3a2a', w * 0.3, h + w * 0.3, -d * 0.2, 0.02)); return g; }
// a jagged mountain / cliff mass (flat-shaded icosahedron, displaced), with an optional green or snowy cap
function crag(r, col, seed, o = {}) { const g = new THREE.IcosahedronGeometry(r, o.detail ?? 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 0.82 + 0.3 * hash(Math.round(x * 7.1 + y * 3.3 + z * 5.7 + seed * 13), seed); p.setXYZ(i, x * n, y * n * (o.sy ?? 1), z * n); }
  g.computeVertexNormals(); const m = mesh(g, toonMat(col)); return o.th === 0 ? m : outline(m, o.th ?? 0.05); }
// instanced pines (cones on trunks)
function pines(root, list, col = '#1e4a2e', trunk = '#4a3424') { const n = list.length, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  const cone = new THREE.InstancedMesh(new THREE.ConeGeometry(1.2, 4.2, 8), toonMat(col), n), cone2 = new THREE.InstancedMesh(new THREE.ConeGeometry(0.95, 3.0, 8), toonMat(col), n), tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.24, 1.6, 6), toonMat(trunk), n);
  list.forEach(([x, z, s, y = 0], i) => { sc.set(s, s, s); p.set(x, y + 3.0 * s, z); m4.compose(p, q, sc); cone.setMatrixAt(i, m4); p.set(x, y + 4.9 * s, z); m4.compose(p, q, sc); cone2.setMatrixAt(i, m4); p.set(x, y + 0.8 * s, z); m4.compose(p, q, sc); tr.setMatrixAt(i, m4); });
  for (const m of [cone, cone2, tr]) { m.castShadow = true; m.receiveShadow = true; root.add(m); } return cone; }
// instanced crowd blobs (seated or standing): a body and a head per member, coloured
function blobCrowd(root, list, o = {}) { const n = list.length, m4 = new THREE.Matrix4(), col = new THREE.Color();
  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.24, 0.3, 4, 10), toonMat('#ffffff'), n), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 12, 10), toonMat('#ffffff'), n), hair = new THREE.InstancedMesh(new THREE.SphereGeometry(0.235, 12, 8, 0, PI * 2, 0, 1.3), toonMat('#ffffff'), n);
  const tops = o.tops || ['#e83a3a', '#3a8ad8', '#f2d23a', '#3aa85a', '#e86a9a', '#f4f2ec', '#7a3ab8', '#f07a1e', '#2a3a5a'], skins = o.skins || [MSK, KSK, WSK, DSK, MSK], hairs = ['#16120e', '#3a2a1e', '#6a4a2a', '#c8a060', '#1e1612'];
  list.forEach(([x, y, z, ry = 0], i) => { m4.makeRotationY(ry); m4.setPosition(x, y + 0.42, z); body.setMatrixAt(i, m4); body.setColorAt(i, col.set(tops[Math.floor(hash(i, 3) * tops.length)]));
    m4.setPosition(x, y + 0.95, z); head.setMatrixAt(i, m4); head.setColorAt(i, col.set(skins[Math.floor(hash(i, 4) * skins.length)]));
    m4.setPosition(x, y + 0.98, z - 0.02); hair.setMatrixAt(i, m4); hair.setColorAt(i, col.set(hairs[Math.floor(hash(i, 5) * hairs.length)])); });
  for (const m of [body, head, hair]) { m.castShadow = false; m.receiveShadow = true; root.add(m); } return { body, head, hair }; }
// a palm tree (Mexico)
function palm(h = 7, seed = 1) { const g = new THREE.Group(); const n = 8; for (let i = 0; i < n; i++) { const u = i / n, s = cylM(0.2 - 0.06 * u, 0.22 - 0.06 * u, h / n + 0.05, '#8a6a44', 0.5 * Math.sin(u * 1.6) * (hash(seed, 2) - 0.3), (i + 0.5) * h / n, 0, 0.008, 10); g.add(s); }
  const top = V(0.5 * Math.sin(1.6) * (hash(seed, 2) - 0.3), h, 0), fm = toonMat('#3a7a3a', { side: THREE.DoubleSide });
  for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2 + hash(seed, k), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(1.6, 0.45, 3.2, -0.2); sh.quadraticCurveTo(1.6, -0.1, 0, 0);
    const f = outline(mesh(new THREE.ShapeGeometry(sh, 8), fm), 0.02); const piv = new THREE.Group(); piv.position.copy(top); piv.rotation.set(0, a, -0.35 - 0.3 * hash(seed, k + 9)); piv.add(f); f.rotation.x = PI / 2 * 0.2; g.add(piv); }
  g.add(ball(0.32, '#5a4a2a', top.x, top.y - 0.2, top.z, 0.01)); return g; }
// a wall collage of children's drawings and letters (end5): a big canvas
const collageDraw = (seed) => (c, W, H) => { c.fillStyle = '#c8a878'; c.fillRect(0, 0, W, H); const cw = W / 12, ch = H / 6;
  for (let i = 0; i < 12 * 6 + 14; i++) { const gx = i % 12, gy = Math.floor(i / 12) % 7, x = gx * cw + (hash(i, seed) - 0.5) * cw * 0.5 + (gy % 2) * cw * 0.4, y = gy * ch + (hash(i, seed + 1) - 0.5) * ch * 0.4 - ch * 0.3;
    const cv = mkCanvas(200, 150, i % 3 === 2 ? letterDraw(i) : drawingDraw(i)); c.save(); c.translate(x + cw / 2, y + ch / 2); c.rotate((hash(i, seed + 2) - 0.5) * 0.4); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(-cw * 0.44 + 5, -ch * 0.44 + 6, cw * 0.88, ch * 0.88);
    c.drawImage(cv, -cw * 0.44, -ch * 0.44, cw * 0.88, ch * 0.88); c.fillStyle = ['#e8322a', '#ffd43b', '#2a8a3a'][i % 3]; c.beginPath(); c.arc(0, -ch * 0.4, 6, 0, 7); c.fill(); c.restore(); } };

// ================================================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { sea: V(0, 0, 0), park: V(3000, 0, 0), capture: V(-3000, 0, 0), cinema: V(0, 0, 3000), kitchen: V(3000, 0, 3000), calls: V(-3000, 0, 3000), mail: V(0, 0, -3000), bill: V(3000, 0, -3000),
    sky: V(-3000, 0, -3000), oregon: V(6000, 0, 0), jet: V(-6000, 0, 0), bay: V(0, 0, 6000), map: V(6000, 0, 3000), fjord: V(0, 0, -6000) };
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  Object.assign(O, { lobby: O.cinema, hall: O.cinema, parkN: O.park, gallery: O.oregon, skyG: O.sky, fjordW: O.fjord, bayP: O.bay });
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, place, cast, seatY, holdIn, holdBoth, kneel, rightOf, fwd, handsToFace, clap, crossArms, chin } = P;
  const PL = (pos, look, fov = 40, roll = 0) => { const d = Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
    return { pos, look, fov, roll, meta: { r: 90, size: 'ws', yaw: Math.atan2(pos[0] - look[0], pos[2] - look[2]), pitch: Math.asin(Math.max(-1, Math.min(1, (pos[1] - look[1]) / Math.max(1e-6, d)))), sx: 0.5, sy: 0.5, T: look, d } }; };
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9&%]/g, '');
  const WT = (w, n = 0) => { let i = 0; for (const x of ctx.tl.words || []) if (norm(x.text) === norm(w) && i++ === n) return x.start; console.warn('word?', w, n); return 0; };

  // ---------------------------------------------------------------- sky, sun discs, stars
  const sky = K.sky(scene, {});
  const discs = { sunset: K.sunDisc(scene, { dir: RIG.dir(180, 7), size: 46, color: '#ffd8a0', power: 3.2 }), midnight: K.sunDisc(scene, { dir: RIG.dir(200, 4), size: 40, color: '#ffe0b0', power: 3 }),
    dawn: K.sunDisc(scene, { dir: RIG.dir(100, 6), size: 40, color: '#ffd0a8', power: 2.6 }) };
  const starsM = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 1500 }, (_, i) => { const k = Math.floor(i / 3), a = hash(k, 1) * PI * 2, e = 0.12 + hash(k, 2) * 1.3; return [Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500][i % 3]; }), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7 }));
  starsM.frustumCulled = false; starsM.onBeforeRender = (r, sc, cam) => { starsM.position.copy(cam.position); starsM.updateMatrixWorld(); }; scene.add(starsM);
  const skyOf = (cols, o = {}) => () => { sky.visible = true; sky.setColors(cols.top, cols.mid, cols.hor); for (const [k, d] of Object.entries(discs)) d.visible = o.disc === k; starsM.visible = !!o.stars; };
  const indoor = () => { sky.visible = false; for (const d of Object.values(discs)) d.visible = false; starsM.visible = false; };

  // ---------------------------------------------------------------- effects: sprites, dynamic canvases, lights
  const TEX = Object.fromEntries(['star', 'q', 'excl', 'glow', 'spark', 'smoke', 'impact', 'heart', 'ring', 'tear', 'conf', 'drop', 'foam', 'spray', 'bubble', 'heat', 'coin', 'bird', 'ray', 'note'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 420 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || o.map || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.sx) s.scale.x = size * o.sx; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const ptLight = (root, pos, col, I, dist, decay = 1.4) => { const L = new THREE.PointLight(col, I, dist, decay); L.position.set(...pos); L.castShadow = false; root.add(L); return L; };
  const popK = (t, t0, d = 0.25) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 0.35 * Math.sin(u * PI) * (1 - u) * 2 - (1 - u) * (1 - u) * (1 - u); };
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const tagMat = (t) => new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true, fog: false });
  const tagSpr = (t, w, h) => { const s = new THREE.Sprite(tagMat(t)); s.scale.set(w, h, 1); s.renderOrder = 30; s.visible = false; scene.add(s); return s; };
  // water helpers: a burst of spray (droplets thrown in a crown and falling) and foam where something breaks the surface
  const splash = (c, P0, t0, o = {}) => { const a = c.t - t0, dur = o.dur ?? 1.4, R = o.r ?? 1.6, n = o.n ?? 26, hgt = o.h ?? 3.2, sc = o.s ?? 1;
    if (a < 0 || a > dur + 0.6) return;
    for (let i = 0; i < n; i++) { const ang = hash(i, 51) * PI * 2, sp = 0.4 + 0.6 * hash(i, 52), vy = hgt * (0.6 + 0.6 * hash(i, 53)), tt = a * (0.8 + 0.4 * hash(i, 54));
      const y = vy * tt - 4.9 * tt * tt * (o.g ?? 1); if (y < -0.3 || tt > dur) continue; const rr = R * sp * (0.5 + tt);
      spr('drop', P0.clone().add(V(Math.cos(ang) * rr, y, Math.sin(ang) * rr)), (0.16 + 0.14 * hash(i, 55)) * sc, { rot: ang }); }
    for (let i = 0; i < (o.foam ?? 9); i++) { const ang = i / (o.foam ?? 9) * PI * 2 + hash(i, 56), rr = R * (0.6 + 0.9 * clamp01(a / 0.8)); const k = 1 - clamp01((a - 0.3) / (dur + 0.3));
      spr('foam', P0.clone().add(V(Math.cos(ang) * rr, 0.1 + 0.25 * Math.sin(PI * clamp01(a / 0.5)), Math.sin(ang) * rr)), (0.9 + 0.6 * hash(i, 57)) * sc * k, { rot: hash(i, 58) * 3 }); }
    if (o.mist !== false) for (let i = 0; i < 6; i++) { const k = clamp01(a / dur); spr('spray', P0.clone().add(V((hash(i, 59) - 0.5) * R * 1.4, 0.4 + 1.6 * k * hgt / 3.2 + 0.3 * i * 0.2, (hash(i, 60) - 0.5) * R)), (1.2 + 1.4 * k) * sc, { op: 0.7 * (1 - k) }); } };
  const foamAt = (c, P0, r = 1.2, n = 6, s = 0.7) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + c.t * 0.4 + hash(i, 61); spr('foam', P0.clone().add(V(Math.cos(a) * r, 0.08 + 0.04 * Math.sin(c.t * 3 + i), Math.sin(a) * r * 0.7)), s * (0.8 + 0.3 * Math.sin(c.t * 2 + i)), { rot: a }); } };
  // the spout: a column of vapour from the blowhole, k = time since the blow
  const spout = (c, P0, t0, o = {}) => { const a = c.t - t0; if (a < 0 || a > 1.6) return; const s = o.s ?? 1;
    for (let i = 0; i < 9; i++) { const u = clamp01(a * 1.6 - i * 0.06); if (u <= 0) continue; const y = 2.6 * s * Math.pow(u, 0.6) * (0.4 + 0.6 * (i / 8)), sp = 0.3 * s * u * (1 + i * 0.2);
      spr('spray', P0.clone().add(V((hash(i, 71) - 0.5) * sp, y, (hash(i, 72) - 0.5) * sp)), (0.5 + 0.9 * u) * s, { op: 0.85 * (1 - clamp01((a - 0.6) / 1.0)) }); } };

  // ================================================================ A. the open North Atlantic at sunset: a heaving toon sea, low gold sun, pink clouds, far headlands; the
  // concrete sluice gate of the film's park (a generic wall and steel gates) and a rocky point (the film's ending)
  const se = G.sea;
  const seaA = makeSea(se, { size: 320, seg: 128, deep: '#1d4a72', light: '#3a78a8', foam: 'rgba(255,232,206,0.6)', farCol: '#3a5a7a', rep: 24 });
  let gateL, gateR;
  {
    K.clouds(se, 5, { n: 16, color: '#ffd2bc', glow: '#f09a78', y: 55, dist: 380 });
    for (let i = 0; i < 9; i++) { const c = crag(24 + 26 * hash(i, 1), '#3a3a52', 40 + i, { sy: 0.32, th: 0 }); c.position.set(-320 + i * 70 + 30 * hash(i, 2), -2, -330 - 60 * hash(i, 3)); c.material.fog = true; se.add(c); }
    // the sluice gate (x = 60): a concrete wall along z, a gap of 9 m with two steel leaves; a fence and lamps on top
    const cw = toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#c8c0b0', 3), 6, 1) });
    for (const [z0, z1] of [[-60, -24.5], [-15.5, 20]]) se.add(box(3, 6, z1 - z0, cw, 62, 1.0, (z0 + z1) / 2, 0.04));
    for (const z of [-24.5, -15.5]) se.add(box(3.4, 8, 1.4, '#a8a094', 62, 2, z + (z < -20 ? -0.7 : 0.7), 0.04));
    se.add(box(3.4, 1.0, 12, '#a8a094', 62, 6.4, -20, 0.04));
    const gm = toonMat('#4a6a7a');
    gateL = new THREE.Group(); gateL.position.set(61, 0, -24.2); se.add(gateL); gateL.add(box(0.4, 5.6, 4.4, gm, 0, 1.2, 2.2, 0.04));
    gateR = new THREE.Group(); gateR.position.set(61, 0, -15.8); se.add(gateR); gateR.add(box(0.4, 5.6, 4.4, gm, 0, 1.2, -2.2, 0.04));
    for (const g of [gateL, gateR]) for (let k = 0; k < 4; k++) g.add(box(0.5, 0.2, 4.4, '#3a5464', -0.05, -0.6 + k * 1.3, g === gateL ? 2.2 : -2.2, 0.02));
    for (let z = -58; z < 19; z += 2.5) { if (z > -25 && z < -15) continue; se.add(cylM(0.05, 0.05, 1.1, '#e8e4dc', 61, 4.55, z, 0.006)); }
    for (const [z0, z1] of [[-58, -25], [-15, 19]]) { const r = cylM(0.04, 0.04, z1 - z0, '#e8e4dc', 61, 5.05, (z0 + z1) / 2, 0.005); r.rotation.x = PI / 2; se.add(r); }
    for (const z of [-30, -10]) { se.add(cylM(0.08, 0.1, 3, '#3a3a42', 62, 5.5, z, 0.008)); se.add(ball(0.25, glowMat('#ffe0a0'), 62, 7.1, z, 0.008)); }
    // the film's farewell (end4) is on a sandy beach (x -40, z 35): a low spit of sand sloping into the sea (waterline z ~29.8),
    // driftwood, dune grass, shells; no rocks, no jetty
    { const sand = ball(1, '#e2c08a', -40.5, -1.4, 35, 0.02); sand.scale.set(13, 2.0, 7); se.add(sand);
      const dune = ball(1, '#d6b27a', -43.5, -0.9, 39.5, 0.02); dune.scale.set(9, 2.0, 5); se.add(dune);
      const sandY = (x, z) => { const dz = (z - 35) / 7, dx = (x + 40.5) / 13; return -1.4 + 2.0 * Math.sqrt(Math.max(0, 1 - dx * dx - dz * dz)); };
      for (const [x, z, l, r] of [[-42.6, 31.8, 2.4, 0.5], [-36.6, 33.0, 1.6, -0.7], [-44.5, 33.4, 1.9, 1.2]]) { const w = cylM(0.11, 0.08, l, '#9a7a58', x, sandY(x, z) + 0.06, z, 0.012, 8); w.rotation.set(0, r, PI / 2); se.add(w); }
      for (let i = 0; i < 22; i++) { const x = -48 + 7.5 * hash(i, 71), z = 33.6 + 4.5 * hash(i, 72), g = mesh(new THREE.ConeGeometry(0.07, 0.55 + 0.35 * hash(i, 73), 4), toonMat(i % 3 ? '#8a9a4a' : '#a4a85a'));
        const dz = (z - 35) / 7, dx = (x + 40.5) / 13, h = 1 - dx * dx - dz * dz; if (h < 0.1) continue; g.position.set(x, -1.4 + 2.0 * Math.sqrt(h) + 0.22, z); g.rotation.set(0.25 * (hash(i, 74) - 0.5), 0, 0.3 * (hash(i, 75) - 0.5)); se.add(g); }
 }
  }

  // ================================================================ B. the amusement park in Mexico City, 1985-1995: a small concrete tank (18 x 9 m, faded tiles, water
  // too clear), the concrete stands with a crowd, coloured awnings, palms, the Ferris wheel and the roller coaster behind,
  // a cotton-candy stall, the blue CLORO drum, a giant thermometer, hazy ochre sky, the snowy volcanoes far away.
  // Night (1996): lamps, floodlights, the yellow crane and the transport crate. The film crew (1993): jib, HMIs, chair.
  const pk = G.park;
  const POOL = { x: 9, z: 4.5, y: -0.45, floor: -5.0 };
  let poolWater, poolTex, wheel, coaster, coasterCars = [], drum, thermD, crewG, nightG, craneG, craneBoom, hmiA, hmiB, hmiT, beamT, jibG, chairG, beamA, beamB, floodA, floodB, nightLamps = [], crateTruck;
  {
    const ct = (rx, ry) => rtex(256, 256, concreteDraw('#d8ccb8', 5), rx, ry);
    for (const [w, d, x, z] of [[140, 64, 0, -36.5], [140, 64, 0, 36.5], [61, 9.0, -39.5, 0], [61, 9.0, 39.5, 0]]) pk.add(flat(w, d, toonMat('#ffffff', { map: ct(w / 8, d / 8) }), x, 0, z));
    // the coping and the tiled tank
    const cop = toonMat('#f0ece2');
    for (const s of [-1, 1]) { pk.add(box(19.0, 0.22, 0.5, cop, 0, 0.08, s * (POOL.z + 0.25), 0.02)); pk.add(box(0.5, 0.22, 10.0, cop, s * (POOL.x + 0.25), 0.08, 0, 0.02)); }
    const tt = (rx, ry) => rtex(256, 256, tileDraw('#86cad8', '#5a9aaa', 'rgba(190,210,190,0.7)'), rx, ry);
    const depth = -POOL.floor;
    for (const s of [-1, 1]) { const w1 = plane(18, depth, toonMat('#ffffff', { map: tt(9, depth / 2) }), 0, POOL.floor / 2, s * POOL.z); w1.rotation.y = s > 0 ? PI : 0; pk.add(w1);
      const w2 = plane(9, depth, toonMat('#ffffff', { map: tt(4.5, depth / 2) }), s * POOL.x, POOL.floor / 2, 0); w2.rotation.y = -s * PI / 2; pk.add(w2); }
    const fl = flat(18, 9, toonMat('#ffffff', { map: tt(9, 4.5) }), 0, POOL.floor, 0); pk.add(fl);
    for (const x of [-4, 0, 4]) pk.add(flat(0.3, 8.6, '#2a4a8a', x, POOL.floor + 0.01, 0));
    poolTex = rtex(256, 256, poolDraw('#5ad8e0', 'rgba(255,255,255,0.55)'), 5, 2.5);
    poolWater = plane(18, 9, toonMat('#ffffff', { map: poolTex, transparent: true, opacity: 0.6, depthWrite: false }), 0, POOL.y, 0); poolWater.rotation.x = -PI / 2; poolWater.renderOrder = 2; pk.add(poolWater);
    // the stands: concrete tiers behind the tank, a low wall with a railing (the fence), the crowd, awnings
    const tierM = toonMat('#ffffff', { map: ct(4, 1) });
    for (let i = 0; i < 8; i++) pk.add(box(28, 0.5 * (i + 1), 1.3, tierM, 0, 0.25 * (i + 1), -6.0 - i * 1.3, 0.03));
    pk.add(box(28, 1.0, 0.25, '#e8e0d0', 0, 0.5, -5.15, 0.02));
    for (let x = -13.5; x <= 13.6; x += 1.5) pk.add(cylM(0.035, 0.035, 0.6, '#c8ccd2', x, 1.3, -5.15, 0.004));
    { const r = cylM(0.045, 0.045, 27.5, '#c8ccd2', 0, 1.6, -5.15, 0.005); r.rotation.z = PI / 2; pk.add(r); }
    const seats = []; for (let i = 0; i < 8; i++) for (let k = 0; k < 24; k++) { if (hash(i * 31 + k, 9) < 0.14 || (i === 0 && k > 9 && k < 13)) continue; seats.push([-12.4 + k * 1.08 + (hash(i * 31 + k, 8) - 0.5) * 0.25, 0.5 * (i + 1) - 0.18, -6.0 - i * 1.3 + 0.05]); }
    blobCrowd(pk, seats);
    // awnings: striped canopies on poles, sloping up over the tiers
    const stripe = (a, b) => rtex(128, 128, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect(i * W / 8, 0, W / 8, H); } }, 3, 1);
    for (const [x, a, b] of [[-9.5, '#e8322a', '#f4f0e4'], [0, '#2a8ad8', '#f2d23a'], [9.5, '#3aa85a', '#f4f0e4']]) {
      const aw = plane(9.2, 11.5, toonMat('#ffffff', { map: stripe(a, b), side: THREE.DoubleSide })); aw.position.set(x, 7.2, -11.3); aw.rotation.x = -PI / 2 + 0.2; pk.add(aw);
      for (let k = 0; k < 9; k++) { const sc = plane(1.02, 0.5, toonMat(k % 2 ? a : b, { side: THREE.DoubleSide }), x - 4.1 + k * 1.02, 6.12, -5.6); pk.add(sc); }
      for (const s of [-1, 1]) for (const z of [-5.7, -16.5]) pk.add(cylM(0.1, 0.1, z > -10 ? 6.4 : 8.6, '#e8e4dc', x + s * 4.4, z > -10 ? 3.2 : 4.3, z, 0.008)); }
    F.bunting(pk, [[-14, 6.2, -5.5], [14, 6.2, -5.5]], { sag: 0.6, n: 24 });
    // front deck: the keepers' stage, buckets, the CLORO drum, the giant thermometer, a lifebuoy
    pk.add(box(7, 0.35, 3, '#3a6ab8', -4.5, 0.17, 7.2, 0.02)); pk.add(box(7.2, 0.06, 3.2, '#2a5aa8', -4.5, 0.36, 7.2, 0.01));
    for (let i = 0; i < 3; i++) pk.add(cylM(0.22, 0.18, 0.4, '#e8e8e8', -6.8 + i * 0.6, 0.57, 7.8, 0.01));
    drum = new THREE.Group(); drum.position.set(6.4, 0, 6.0); pk.add(drum); drum.add(cylM(0.36, 0.36, 0.95, toonMat('#ffffff', { map: tex(256, 128, drumDraw) }), 0, 0.48, 0, 0.012)); drum.add(cylM(0.37, 0.37, 0.05, '#1e4aa8', 0, 0.96, 0, 0.006));
    { const th = new THREE.Group(); th.position.set(9.9, 0, 5.4); pk.add(th); th.add(cylM(0.08, 0.1, 3.2, '#8a8a92', 0, 1.6, 0, 0.01)); thermD = dyn(128, 384); const pn = box(0.9, 2.4, 0.12, toonMat('#ffffff', { map: thermD.tex }), 0, 3.6, 0.08, 0.02); pn.rotation.y = -0.6; th.add(pn); }
    { const lb = mesh(new THREE.TorusGeometry(0.4, 0.12, 10, 24), toonMat('#f07a1e')); lb.position.set(-9.9, 1.4, 5.0); lb.rotation.y = PI / 2; pk.add(outline(lb, 0.012)); pk.add(box(0.1, 2.4, 0.1, '#8a8a92', -9.9, 1.2, 5.25, 0.006)); }
    // palms, hedges, the cotton-candy stall, lamp posts
    for (const [x, z, h, s] of [[-14, 7, 8, 1], [14.5, 8, 7.5, 2], [-16, -3, 9, 3], [16.5, -2.5, 8.5, 4], [-22, 14, 7, 5], [21, 15, 8, 6], [-30, -8, 9, 7], [28, -12, 8, 8]]) { const p = palm(h, s); p.position.set(x, 0, z); pk.add(p); }
    for (let i = 0; i < 14; i++) { const b = ball(0.8 + 0.4 * hash(i, 3), '#3a7a3a', -24 + i * 3.6, 0.5, 18 + hash(i, 4) * 2, 0.02); b.scale.y = 0.7; pk.add(b); }
    { const st = new THREE.Group(); st.position.set(-13.5, 0, 10.5); st.rotation.y = 0.6; pk.add(st); st.add(box(2.2, 1.1, 1.4, '#f4a0c8', 0, 0.55, 0, 0.02)); st.add(box(2.3, 0.08, 1.5, '#f4f0e4', 0, 1.12, 0, 0.01));
      for (const s of [-1, 1]) st.add(cylM(0.04, 0.04, 1.4, '#e8e4dc', s * 1.0, 1.8, 0.6, 0.004)); const rf = plane(2.6, 1.8, toonMat('#ffffff', { map: stripe('#ff6ab8', '#f4f0e4'), side: THREE.DoubleSide }), 0, 2.55, 0.1); rf.rotation.x = -PI / 2 + 0.3; st.add(rf);
      for (let i = 0; i < 5; i++) { const b = ball(0.16, '#ffa8d8', -0.7 + i * 0.35, 1.45, 0.5, 0.008); st.add(b); st.add(cylM(0.01, 0.01, 0.3, '#f4f0e4', -0.7 + i * 0.35, 1.25, 0.5, 0)); } }
    // more of the park: lawns and paths, a carousel, ticket booths, flags, strollers (blobs), a little train track
    for (const [x, z, w, d] of [[-24, 22, 14, 8], [22, 24, 16, 9], [-30, -20, 12, 16], [30, -24, 14, 12], [0, 30, 20, 8]]) pk.add(flat(w, d, toonMat('#ffffff', { map: rtex(256, 256, grassDraw('#5a8a3a'), w / 4, d / 4) }), x, 0.02, z));
    { const car = F.tent({ r: 5, h: 3.2, peak: 2.4, stripes: ['#e8322a', '#f4f0e4'] }); car.position.set(26, 0, 6); pk.add(car); pk.userData.carousel = car;
      const ponies = new THREE.Group(); car.add(ponies); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, h = new THREE.Group(); h.position.set(Math.cos(a) * 3.6, 0.9, Math.sin(a) * 3.6); h.add(rbox(0.9, 0.5, 0.3, 0.12, ['#f4f0e4', '#ffd43b', '#9ad8ff'][i % 3], 0, 0, 0, 0.01)); h.add(cylM(0.03, 0.03, 2.4, '#c89a3a', 0, 0.6, 0, 0.002)); h.rotation.y = -a; ponies.add(h); } pk.userData.ponies = ponies; }
    for (const [x, z, ry] of [[-18, 6, 0.4], [16, 13, -0.5], [-8, 16, 0.1]]) { const b = F.ticketBooth('$'); b.position.set(x, 0, z); b.rotation.y = ry; pk.add(b); }
    for (let i = 0; i < 10; i++) { const x = -30 + i * 6.5, z = 13 + (i % 2) * 1.5; pk.add(cylM(0.05, 0.05, 5, '#e8e4dc', x, 2.5, z, 0.004)); const f = plane(1.2, 0.7, toonMat(['#e8322a', '#2a8a3a', '#f4f0e4', '#ffd43b'][i % 4], { side: THREE.DoubleSide }), x + 0.62, 4.6, z); pk.add(f); }
    { const walkers = []; for (let i = 0; i < 70; i++) { const a = hash(i, 201) * PI * 2, r = 13 + 22 * hash(i, 202); const x = Math.cos(a) * r * 1.3, z = Math.sin(a) * r; if (Math.abs(x) < 12 && z > -7 && z < 11) continue; walkers.push([x, 0, z, a]); } blobCrowd(pk, walkers); }
    for (let i = 0; i < 6; i++) { const b = ball(0.45, ['#e8322a', '#ffd43b', '#2a8ad8', '#3aa85a', '#ff6ab8', '#7a3ab8'][i], -6 + i * 2.4, 9 + (i % 2) * 1.5, -9 - (i % 3), 0.01); pk.add(b); pk.add(cylM(0.006, 0.006, 3, '#f4f0e4', -6 + i * 2.4, 7.4 + (i % 2) * 1.5, -9 - (i % 3), 0)); }
    // the Ferris wheel (rotates), the roller coaster (a train runs), a park wall, the city and the volcanoes far away
    wheel = new THREE.Group(); wheel.position.set(-44, 17, -44); wheel.rotation.y = 0.5; pk.add(wheel);
    const wr = new THREE.Group(); wheel.add(wr); wheel.userData.rot = wr;
    for (const z of [-0.8, 0.8]) { const t = mesh(new THREE.TorusGeometry(13, 0.22, 8, 64), toonMat('#e8322a')); t.position.z = z; wr.add(outline(t, 0.03)); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, sp = cylM(0.08, 0.08, 13, '#f4f0e4', Math.cos(a) * 6.5, Math.sin(a) * 6.5, 0, 0.01); sp.rotation.z = a - PI / 2; wr.add(sp); }
    const gond = []; for (let i = 0; i < 12; i++) { const gg = new THREE.Group(); wr.add(gg); const a = i / 12 * PI * 2; gg.position.set(Math.cos(a) * 13, Math.sin(a) * 13, 0); const cb = rbox(1.4, 1.2, 1.4, 0.2, ['#f2d23a', '#2a8ad8', '#3aa85a', '#ff6ab8'][i % 4], 0, -1.0, 0, 0.02); gg.add(cb); gond.push(gg); }
    wheel.userData.gond = gond;
    for (const s of [-1, 1]) for (const z of [-2, 2]) { const l = cylM(0.3, 0.35, 19, '#d8d4cc', s * 5, -8.5, z, 0.02); l.rotation.z = s * 0.28; l.rotation.x = z * 0.04; wheel.add(l); }
    const cpts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; cpts.push(V(38 + 22 * Math.cos(a) + 6 * Math.sin(2 * a), 4 + 9 * Math.max(0, Math.sin(a * 2 + 0.5)) + 4 * (i === 3 ? 1 : 0), -52 + 12 * Math.sin(a))); }
    coaster = new THREE.CatmullRomCurve3(cpts, true);
    pk.add(outline(mesh(new THREE.TubeGeometry(coaster, 240, 0.28, 6, true), toonMat('#2a5ad8')), 0.03));
    for (let i = 0; i < 40; i++) { const p = coaster.getPointAt(i / 40); pk.add(cylM(0.15, 0.18, p.y, '#e8e4dc', p.x, p.y / 2, p.z, 0.01)); }
    for (let i = 0; i < 4; i++) { const car = new THREE.Group(); car.add(rbox(1.6, 0.8, 1.4, 0.2, i ? '#f2d23a' : '#e8322a', 0, 0.45, 0, 0.02)); for (const z of [-0.3, 0.3]) car.add(ball(0.22, ['#16120e', '#c87a3a', '#3a2a1e'][(i + (z > 0 ? 1 : 0)) % 3], 0, 1.05, z, 0.01)); pk.add(car); coasterCars.push(car); }
    pk.add(box(140, 3.2, 1.0, '#e8c8a0', 0, 1.6, -66, 0.03));
    // the city: pastel blocks with windows, black water tanks on the roofs, billboards; nearer, lower blocks behind the park wall
    { const COLS = ['#e8a8a0', '#e8c878', '#c8785a', '#a8d0c0', '#f0ece0', '#d8b8e0', '#f0b060'], FT = COLS.map((col, k) => tex(128, 128, facadeDraw(col, k)));
      const SIGNS = [['TACOS', '#f2d23a', '#c8202a'], ['HOTEL', '#2a5aa8', '#ffffff'], ['CINE', '#c8202a', '#ffffff'], ['FARMACIA', '#3aa85a', '#ffffff'], ['PALETAS', '#ff6ab8', '#ffffff'], ['REFRESCOS', '#e8322a', '#ffffff']].map(([t, b, f]) => tex(256, 96, signDraw(t, b, f)));
      const tankM = toonMat('#1e1e22', { fog: false }), roofM = toonMat('#a89a88', { fog: false });
      const bld = (w, h, d, x, z, i) => { const ft = FT[i % FT.length], mf = ft.clone(), ms = ft.clone(); for (const [t, rx] of [[mf, w / 4.5], [ms, d / 4.5]]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(rx)), Math.max(1, Math.round(h / 4))); t.needsUpdate = true; }
        const F2 = toonMat('#ffffff', { map: mf, fog: false }), S2 = toonMat('#ffffff', { map: ms, fog: false }); const m = mesh(new THREE.BoxGeometry(w, h, d), [S2, S2, roofM, roofM, F2, F2]); m.position.set(x, h / 2, z); pk.add(outline(m, 0.12));
        for (let k = 0; k < 1 + Math.floor(hash(i, 14) * 3); k++) { const tk = cylM(0.9, 0.9, 1.5, tankM, x - w * 0.3 + k * w * 0.25, h + 0.75, z + (hash(i + k, 15) - 0.5) * d * 0.5, 0.05); pk.add(tk); }
        if (i % 4 === 1) { const bb = plane(9, 3.4, toonMat('#ffffff', { map: SIGNS[(i >> 2) % SIGNS.length], fog: false, side: THREE.DoubleSide }), x, h + 3.2, z + d * 0.3); pk.add(bb); for (const sx of [-3, 3]) pk.add(cylM(0.15, 0.15, 2.2, '#3a3a42', x + sx, h + 1.1, z + d * 0.3, 0.02)); } };
      for (let i = 0; i < 30; i++) bld(8 + 14 * hash(i, 11), 10 + 40 * hash(i, 12), 10, -240 + i * 17, -170 - 40 * hash(i, 13), i);
      for (let i = 0; i < 16; i++) { const x = -150 + i * 19 + 6 * hash(i, 16); if (x > -70 && x < 70) continue; bld(9 + 6 * hash(i, 17), 7 + 10 * hash(i, 18), 9, x, -84 - 30 * hash(i, 19), i + 3); }
      for (let i = 0; i < 10; i++) bld(9 + 6 * hash(i, 20), 6 + 8 * hash(i, 21), 9, -65 + i * 14, -100 - 24 * hash(i, 22), i + 7); }
    // the flag on a tall pole (it waves: userData.flag), a second carousel by the lawn, papel picado over the walkway
    { const fp = new THREE.Group(); fp.position.set(-22, 0, -44); pk.add(fp); fp.add(cylM(0.35, 0.55, 30, '#d8d8dc', 0, 15, 0, 0.04)); fp.add(ball(0.6, '#e8c040', 0, 30.3, 0, 0.03)); fp.add(cylM(2.4, 2.8, 1.2, '#c8c0b0', 0, 0.6, 0, 0.04));
      const fg = new THREE.PlaneGeometry(11, 6.3, 22, 6); fg.translate(5.5, 0, 0); const fm = mesh(fg, toonMat('#ffffff', { map: tex(512, 292, flagMxDraw), side: THREE.DoubleSide }), { cast: false }); fm.position.set(0.35, 26.4, 0); fm.rotation.y = 0.9; fp.add(fm);
      pk.userData.flag = { geo: fg, base: fg.attributes.position.array.slice() }; }
    { const car = F.tent({ r: 4.2, h: 3.0, peak: 2.2, stripes: ['#2a8ad8', '#f2d23a'] }); car.position.set(-26, 0, -26); pk.add(car); const ponies = new THREE.Group(); car.add(ponies);
      for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2, h = new THREE.Group(); h.position.set(Math.cos(a) * 3.0, 0.9, Math.sin(a) * 3.0); h.add(rbox(0.9, 0.5, 0.3, 0.12, ['#ff6ab8', '#f4f0e4', '#3aa85a'][i % 3], 0, 0, 0, 0.01)); h.add(cylM(0.03, 0.03, 2.2, '#c89a3a', 0, 0.55, 0, 0.002)); h.rotation.y = -a; ponies.add(h); } pk.userData.ponies2 = ponies; }
    { const PP = ['#ff4a8a', '#ffd43b', '#3ac8e8', '#7a3ab8', '#3aa85a', '#f07a1e'].map((col) => tex(64, 80, papelDraw(col)));
      for (const [a, b] of [[[-16, 5.6, 11.5], [16, 5.6, 11.5]], [[-16, 5.4, 15.5], [16, 5.4, 15.5]], [[-15, 6.2, 11.5], [-15, 6.2, -4.8]], [[15, 6.2, 11.5], [15, 6.2, -4.8]]]) {
        const n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.9); const ln = []; for (let i = 0; i <= n; i++) { const u = i / n; ln.push(V(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 0.7 * Math.sin(PI * u), lerp(a[2], b[2], u))); }
        pk.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ln), n * 2, 0.02, 4), toonMat('#f4f0e4'), { cast: false }));
        for (let i = 0; i < n; i++) { const p0 = ln[i].clone().lerp(ln[i + 1], 0.5); const f = plane(0.62, 0.78, toonMat('#ffffff', { map: PP[i % PP.length], transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), p0.x, p0.y - 0.42, p0.z); f.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]) + PI / 2; pk.add(f); } } }
    const volc = (x, z, r, h, cap) => { const m = mesh(new THREE.ConeGeometry(r, h, 40, 1, true), toonMat('#8a8aa6', { fog: false })); m.position.set(x, h / 2 - 10, z); pk.add(m);
      const sn = mesh(new THREE.ConeGeometry(r * cap, h * cap, 40), toonMat('#f4f4fa', { fog: false })); sn.position.set(x, h - 10 - h * cap / 2 + 0.5, z); pk.add(sn); };
    volc(-180, -620, 230, 130, 0.3); volc(-520, -560, 260, 115, 0.24); volc(-380, -600, 180, 95, 0.22);
    // the film crew (1993): a jib over the tank, two HMIs with beams, the director's chair, cables, apple boxes
    crewG = new THREE.Group(); pk.add(crewG);
    jibG = jib(); jibG.position.set(4.0, 0, 7.0); jibG.rotation.y = 2.3; crewG.add(jibG);
    const aimH = (g, x, z, T) => { g.position.set(x, 0, z); g.rotation.y = Math.atan2(T[0] - x, T[2] - z); g.userData.head.rotation.x = Math.atan2(2.6 - T[1], Math.hypot(T[0] - x, T[2] - z)); };
    hmiA = hmi(); aimH(hmiA, -7.5, 6.4, [-1, 0, 2]); crewG.add(hmiA); hmiB = hmi(); aimH(hmiB, 8.6, 7.2, [-1, 0, 2]); crewG.add(hmiB);
    beamA = K.shaft(crewG, { from: [-7.5, 2.6, 6.4], to: [-1, -0.4, 2], r0: 0.3, r1: 1.8, color: '#fff4e0', opacity: 0.08 }); beamB = K.shaft(crewG, { from: [8.6, 2.6, 7.2], to: [-1, -0.4, 2], r0: 0.3, r1: 1.8, color: '#fff4e0', opacity: 0.07 });
    chairG = directorChair(); chairG.position.set(7.0, 0, 9.0); chairG.rotation.y = 2.6; crewG.add(chairG);
    // a third HMI only for the crane-up in «title»: in the near foreground as the camera rises, its beam on Keiko
    hmiT = hmi(); aimH(hmiT, 3.45, 6.85, [0.9, -0.4, 1.0]); crewG.add(hmiT); beamT = K.shaft(crewG, { from: [3.45, 2.6, 6.85], to: [0.9, -0.4, 1.0], r0: 0.25, r1: 1.6, color: '#fff4e0', opacity: 0.07 });
    { const mon = new THREE.Group(); mon.position.set(6.0, 0, 9.6); mon.rotation.y = 2.8; crewG.add(mon); mon.add(box(0.6, 0.9, 0.5, '#3a3a42', 0, 0.45, 0, 0.01)); mon.add(box(0.5, 0.4, 0.4, '#2a2a30', 0, 1.1, 0, 0.01)); const scr = plane(0.42, 0.3, glowMat('#6ab8d8'), 0, 1.12, 0.21); mon.add(scr); }
    const cable = (pts) => { const cv = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0.03, z))); crewG.add(mesh(new THREE.TubeGeometry(cv, 30, 0.025, 6, false), toonMat('#151515'), { cast: false })); };
    cable([[-7.5, 6.4], [-5, 8.5], [0, 9.5], [6, 9.6]]); cable([[8.6, 7.2], [7.5, 8.6], [6.2, 9.4]]); cable([[4.0, 7.0], [5.0, 8.4], [6.0, 9.5]]);
    for (const [x, z] of [[2.2, 8.0], [2.6, 8.1], [8.2, 9.6]]) crewG.add(box(0.5, 0.25, 0.3, '#a8784a', x, 0.13, z, 0.01));
    // night (1996): lamp posts, string lights, two floodlights, the yellow crane, the crate on a flatbed
    nightG = new THREE.Group(); pk.add(nightG);
    for (const [x, z] of [[-11, 6], [11, 6], [-11, -5.6], [11, -5.6], [-20, 12], [20, 12]]) { pk.add(cylM(0.08, 0.1, 4.2, '#3a3a42', x, 2.1, z, 0.008)); const b = ball(0.28, glowMat('#ffe8b0'), x, 4.35, z, 0.01); pk.add(b); nightLamps.push(b); }
    F.stringLights(nightG, [[-14, 5.8, -5.4], [0, 5.0, -5.4], [14, 5.8, -5.4]], { sag: 0.5, n: 30 });
    floodA = new THREE.SpotLight('#f0f4ff', 0, 40, 0.6, 0.5, 1.2); floodA.position.set(-9, 9, 10); floodA.target.position.set(0, -0.5, 0); floodA.castShadow = false; nightG.add(floodA); nightG.add(floodA.target);
    floodB = new THREE.SpotLight('#f0f4ff', 0, 40, 0.6, 0.5, 1.2); floodB.position.set(9, 9, 10); floodB.target.position.set(0, 1.5, 1); floodB.castShadow = false; nightG.add(floodB); nightG.add(floodB.target);
    for (const [x, z] of [[-9, 10], [9, 10]]) { nightG.add(cylM(0.1, 0.12, 9, '#3a3a42', x, 4.5, z, 0.01)); const hd = box(1.4, 0.7, 0.5, '#2a2a30', x, 9.2, z - 0.2, 0.01); hd.rotation.x = 0.6; nightG.add(hd); const ln = plane(1.2, 0.55, glowMat('#e8dcb8'), x, 9.0, z - 0.48); ln.rotation.x = 0.6 + PI; ln.rotation.y = PI; nightG.add(ln); }
    craneG = new THREE.Group(); craneG.position.set(-1.0, 0, 14.5); nightG.add(craneG);
    craneG.add(box(3.0, 1.3, 9.0, '#e8b83a', 0, 1.25, 0, 0.04)); craneG.add(box(2.6, 1.8, 2.2, '#e8b83a', 0, 2.3, 3.6, 0.04)); craneG.add(box(2.0, 0.8, 0.1, '#1a2a3a', 0, 2.6, 4.72, 0.01));
    for (const z of [-3, 0, 3]) for (const s of [-1, 1]) { const w = cylM(0.6, 0.6, 0.5, '#1a1a1e', s * 1.4, 0.6, z, 0.02); w.rotation.z = PI / 2; craneG.add(w); }
    for (const s of [-1, 1]) for (const z of [-4, 3]) { craneG.add(box(2.4, 0.2, 0.3, '#e8b83a', s * 2.2, 0.9, z, 0.02)); craneG.add(cylM(0.12, 0.12, 0.9, '#3a3a42', s * 3.3, 0.45, z, 0.01)); }
    craneG.add(cylM(0.9, 1.0, 0.8, '#3a3a42', 0, 2.3, -2.6, 0.02));
    craneBoom = new THREE.Group(); craneBoom.position.set(0, 2.9, -2.6); craneG.add(craneBoom);
    const bt = rtex(128, 64, (c, W, H) => { c.fillStyle = '#e8b83a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a6a1a'; c.lineWidth = 5; for (let x = 0; x < W; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 16, H); c.lineTo(x + 32, 0); c.stroke(); } c.fillRect(0, 0, W, 5); c.fillRect(0, H - 5, W, 5); }, 8, 1);
    { const bm = box(0.9, 0.9, 15, toonMat('#ffffff', { map: bt }), 0, 0, -7.5, 0.04); craneBoom.add(bm); craneBoom.add(box(1.1, 1.1, 1.2, '#e8b83a', 0, 0, -15.0, 0.04)); }
    crateTruck = new THREE.Group(); crateTruck.position.set(-14, 0, 7.5); crateTruck.rotation.y = PI / 2 - 0.3; nightG.add(crateTruck);
    crateTruck.add(box(3.0, 0.5, 11, '#3a3a42', 0, 1.0, 0, 0.03)); crateTruck.add(box(2.8, 2.2, 2.4, '#e8e4dc', 0, 2.0, 6.6, 0.03)); for (const z of [-4, -2, 4, 6.6]) for (const s of [-1, 1]) { const w = cylM(0.55, 0.55, 0.4, '#1a1a1e', s * 1.4, 0.55, z, 0.02); w.rotation.z = PI / 2; crateTruck.add(w); }
    { const cr = crate(2.4, 2.0, 8.2); cr.position.set(0, 1.25, -0.5); crateTruck.add(cr); }
  }

  // ================================================================ C. Iceland, 1979: a steel-grey sea, black volcanic coast with snow, the red-and-white fishing boat
  // with its crane, the calf in the net, the mother (tall straight fin) going away, gulls
  const cp = G.capture;
  const seaC = makeSea(cp, { size: 300, seg: 110, deep: '#34505e', light: '#58727e', foam: 'rgba(240,244,248,0.55)', farCol: '#6a7e88', rep: 22 });
  let trawler, netBag, netRope, smallBoat;
  {
    K.clouds(cp, 8, { n: 18, color: '#c8ccd4', glow: '#a8b0bc', y: 45, dist: 300 });
    for (let i = 0; i < 16; i++) { const r = 18 + 22 * hash(i, 21), x = -260 + i * 34 + 14 * hash(i, 22), z = -110 - 40 * hash(i, 23); const c = crag(r, '#2a2a30', 80 + i, { sy: 0.55, th: 0 }); c.position.set(x, -r * 0.2, z); cp.add(c);
      const sn = crag(r * 0.62, '#f2f4f8', 90 + i, { sy: 0.5, th: 0 }); sn.position.set(x + 2, r * 0.32, z + 3); cp.add(sn); }
    for (let i = 0; i < 10; i++) { const c = crag(3 + 3 * hash(i, 24), '#1e1e24', 100 + i, { sy: 0.5 }); c.position.set(-120 + i * 24, -0.8, -78 + 8 * hash(i, 25)); cp.add(c); }
    trawler = makeTrawler(); cp.add(trawler);
    trawler.userData.boom.rotation.y = 0.15;
    // the net bag: a rope from the boom tip, a mesh of net (transparent canvas) around the calf
    const nt = rtex(256, 256, netDraw('rgba(40,52,52,0.95)', 10, 4), 3, 2);
    netBag = new THREE.Group(); cp.add(netBag);
    const nb = mesh(new THREE.SphereGeometry(1, 24, 16, 0, PI * 2, 0.25, PI * 0.75), toonMat('#ffffff', { map: nt, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), { cast: false }); nb.scale.set(1.15, 1.05, 2.3); netBag.add(nb);
    netRope = cylM(0.04, 0.04, 1, '#c8b890', 0, 0, 0, 0.004, 6); cp.add(netRope);
    smallBoat = makeRowboat('#e8e0cc', '#c8322a'); smallBoat.position.set(-14, 0.1, 9); smallBoat.rotation.y = 1.0; cp.add(smallBoat);
  }

  // ================================================================ D. A neighbourhood cinema, 1993, at night: the lobby (red carpet, bulbs around generic posters, the
  // candy counter with a popcorn machine, brass rails, doors to the hall) and the hall (screen, red seats, audience)
  const cn = G.cinema;
  let creditsD, hallScreen, popcornG, lobbyBulbs = [], hallSeats;
  const HALL = V(60, 0, 0);
  {
    const lob = K.room({ w: 16, d: 12, h: 5, wall: 'wallpaper', wallColor: '#7a2236', floor: 'carpet', floorColor: '#a8263a', open: ['front'], seed: 21 });
    cn.add(lob.group);
    lob.group.add(box(16, 0.4, 0.2, '#c89a3a', 0, 4.8, -5.9, 0.02));
    // posters in bulb frames on the back wall
    for (let i = 0; i < 4; i++) { const x = -6 + i * 4, f = new THREE.Group(); f.position.set(x, 2.5, -5.88); cn.add(f);
      f.add(box(2.0, 2.9, 0.08, '#c89a3a', 0, 0, 0, 0.01)); f.add(plane(1.7, 2.55, toonMat('#ffffff', { map: tex(256, 384, posterDraw(i)) }), 0, 0, 0.05));
      for (let k = 0; k < 18; k++) { const a = k / 18, p = a < 0.25 ? [-0.92 + a * 4 * 1.84, 1.36] : a < 0.5 ? [0.92, 1.36 - (a - 0.25) * 4 * 2.72] : a < 0.75 ? [0.92 - (a - 0.5) * 4 * 1.84, -1.36] : [-0.92, -1.36 + (a - 0.75) * 4 * 2.72];
        const b = mesh(new THREE.SphereGeometry(0.045, 8, 6), glowMat('#ffe6a0'), { cast: false }); b.position.set(p[0], p[1], 0.07); f.add(b); lobbyBulbs.push(b); } }
    // the candy counter (left), the popcorn machine, a menu board
    const cc = new THREE.Group(); cc.position.set(-6.2, 0, -1.5); cc.rotation.y = PI / 2; cn.add(cc);
    cc.add(box(5, 1.1, 1.0, '#5a1a26', 0, 0.55, 0, 0.02)); cc.add(box(5.1, 0.08, 1.1, '#c89a3a', 0, 1.14, 0, 0.01)); cc.add(box(4.6, 0.6, 0.06, toonMat('#bfe4f0', { transparent: true, opacity: 0.4 }), 0, 0.8, 0.53, 0.004));
    for (let i = 0; i < 12; i++) cc.add(box(0.22, 0.14, 0.1, ['#e8322a', '#ffd43b', '#2a8ad8', '#3aa85a'][i % 4], -2 + i * 0.36, 0.62, 0.3, 0.004));
    popcornG = new THREE.Group(); popcornG.position.set(1.6, 1.18, -0.1); cc.add(popcornG); popcornG.add(box(0.8, 0.9, 0.6, toonMat('#fff2c0', { transparent: true, opacity: 0.6 }), 0, 0.45, 0, 0.01)); popcornG.add(box(0.86, 0.2, 0.66, '#d8322a', 0, 0.95, 0, 0.01));
    for (let i = 0; i < 30; i++) popcornG.add(ball(0.05, '#fff6d8', (hash(i, 31) - 0.5) * 0.6, 0.08 + hash(i, 32) * 0.3, (hash(i, 33) - 0.5) * 0.4, 0.002));
    { const mb = plane(4, 1.3, toonMat('#ffffff', { map: tex(512, 160, (c, W, H) => { c.fillStyle = '#1a1416'; c.fillRect(0, 0, W, H); letter(c, 'PALOMITAS · REFRESCOS', W / 2, H * 0.35, 40, '#ffd43b'); letter(c, 'CHOCOLATINAS · NACHOS', W / 2, H * 0.72, 34, '#f4f0e4'); }) }), 0, 3.2, -0.6); cc.add(mb); }
    // doors to the hall (right wall) with round windows, brass rails with red ropes, a ceiling chandelier glow
    for (const z of [-3, 1]) { const d = box(0.12, 2.6, 1.6, '#5a1a26', 7.92, 1.3, z, 0.02); cn.add(d); cn.add(ball(0.22, glowMat('#ffe0a0'), 7.86, 1.9, z, 0.004)); cn.add(plane(1.9, 0.5, toonMat('#ffffff', { map: tex(256, 64, (c, W, H) => { c.fillStyle = '#1a1416'; c.fillRect(0, 0, W, H); letter(c, z < 0 ? 'SALA 1' : 'SALIDA', W / 2, H / 2, 40, z < 0 ? '#ffd43b' : '#3aff7a'); }) }), 7.85, 3.0, z)); cn.children.at(-1).rotation.y = -PI / 2; }
    for (const x of [-2.5, 2.5]) for (const z of [-2, 2]) { cn.add(cylM(0.05, 0.08, 1.0, '#c89a3a', x, 0.5, z, 0.004)); cn.add(ball(0.08, '#c89a3a', x, 1.02, z, 0.003)); }
    for (const x of [-2.5, 2.5]) { const r = new THREE.CatmullRomCurve3([V(x, 0.95, -2), V(x, 0.7, 0), V(x, 0.95, 2)]); cn.add(mesh(new THREE.TubeGeometry(r, 16, 0.04, 6), toonMat('#c8322a'))); }
    for (const [x, z] of [[-3, -2], [3, -2], [-3, 3], [3, 3]]) { const L = ptLight(cn, [x, 4.4, z], '#ffd8a0', 4, 12); cn.add(ball(0.3, glowMat('#ffe6b0'), x, 4.6, z, 0)); }
    // the street outside, beyond the open front: a glass door frame, a ticket booth, night street lights
    for (const x of [-7.6, -2.6, 2.6, 7.6]) cn.add(box(0.2, 5, 0.2, '#c89a3a', x, 2.5, 6, 0.01));
    cn.add(box(16, 0.3, 0.3, '#c89a3a', 0, 5, 6, 0.01));
    // the hall: the screen (dynamic credits), red seats in rows on a rake, walls with curtains
    const hall = new THREE.Group(); hall.position.copy(HALL); cn.add(hall);
    hall.add(flat(24, 30, '#2a0e14', 0, 0.01, 0)); hall.add(box(24, 9, 0.3, '#3a1018', 0, 4.5, -14, 0.02)); for (const s of [-1, 1]) hall.add(box(0.3, 9, 30, '#3a1018', s * 12, 4.5, 0, 0.02));
    const ct = rtex(128, 128, (c, W, H) => { const g = c.createLinearGradient(0, 0, W, 0); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#8a1424' : '#b8243a'); c.fillStyle = g; c.fillRect(0, 0, W, H); }, 4, 1);
    for (const s of [-1, 1]) { const cu = box(3.4, 8.5, 0.3, toonMat('#ffffff', { map: ct }), s * 9.3, 4.3, -13.6, 0.02); hall.add(cu); }
    creditsD = dyn(1024, 576);
    hallScreen = plane(15, 8.4, new THREE.MeshBasicMaterial({ map: creditsD.tex, toneMapped: false }), 0, 4.9, -13.8); hall.add(hallScreen);
    const seatM = toonMat('#a81c2a'), rows = [];
    for (let r = 0; r < 9; r++) for (let k = 0; k < 14; k++) { if (k === 7) continue; const x = -7.8 + k * 1.2, z = -5 + r * 1.5, y = r * 0.3; rows.push([x, y, z]); }
    hallSeats = new THREE.InstancedMesh(new RoundedBoxGeometry(0.95, 1.1, 0.25, 2, 0.08), seatM, rows.length);
    const m4 = new THREE.Matrix4(); rows.forEach(([x, y, z], i) => { m4.makeTranslation(x, y + 0.75, z + 0.38); hallSeats.setMatrixAt(i, m4); }); hall.add(hallSeats);
    // your own seat back (row 4) and the empty one in front of the camera (row 5) can be lifted out for the shot from behind you
    hallSeats.userData.gap = [58, 71].map((i) => { const m = new THREE.Matrix4(); hallSeats.getMatrixAt(i, m); return [i, m]; }); hallSeats.userData.open = false;
    for (let r = 0; r < 9; r++) hall.add(box(24, r * 0.3 + 0.02, 1.5, '#2a0e14', 0, (r * 0.3) / 2, -5 + r * 1.5, 0.01));
    const aud = []; for (const [x, y, z] of rows) if (hash(x * 7 + z, 3) < 0.55 && !(Math.abs(x - 0.6) < 1.5 && Math.abs(z - 1) < 1.6)) aud.push([x, y + 0.3, z + 0.15, PI]);
    blobCrowd(hall, aud, { tops: ['#2a2a3a', '#4a2a3a', '#3a3a5a', '#5a3a2a'] });
    for (let i = 0; i < 6; i++) hall.add(ball(0.12, glowMat('#ffb070'), s6(i), 2.2, -10 + i * 4, 0)), hall.children.at(-1).position.x = (i % 2 ? 1 : -1) * 11.8;
  }
  function s6(i) { return (i % 2 ? 1 : -1) * 11.8; }

  // ================================================================ E. a kitchen in 1993, at night: yellow tiles, the wall phone with a coiled cord, a fridge with magnets
  // and an orca drawing, a table, a window with the night street
  const kt = G.kitchen;
  let kPhone, kHandset, kCord;
  {
    const r = K.room({ w: 6, d: 5, h: 2.8, wall: 'tile', wallColor: '#f2e2a0', floor: 'checker', floorColor: '#d8cfc0', window: { wall: 'back', x: 1.4, y: 1.6, w: 1.3, h: 1.1, view: 'night', light: 0.4 }, seed: 31 });
    kt.add(r.group);
    kPhone = wallPhone(); kPhone.position.set(-1.6, 1.2, -2.47); kPhone.rotation.y = 0; kt.add(kPhone);
    kHandset = handset();
    kCord = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, -1, 0)]), 8, 0.012, 4), toonMat('#e8dcc0')); kt.add(kCord);
    // the fridge
    const fr = new THREE.Group(); fr.position.set(-2.55, 0, -1.6); kt.add(fr); fr.add(rbox(0.8, 1.8, 0.75, 0.08, '#f4f0e8', 0, 0.9, 0, 0.02)); fr.add(box(0.04, 0.3, 0.05, '#c8c8c8', 0.42, 1.3, 0.3, 0.004));
    const dr = plane(0.5, 0.38, toonMat('#ffffff', { map: tex(256, 192, drawingDraw(2)) }), 0.41, 1.2, -0.05); dr.rotation.y = PI / 2; fr.add(dr);
    for (let i = 0; i < 6; i++) fr.add(ball(0.03, ['#e8322a', '#ffd43b', '#2a8ad8'][i % 3], 0.41, 0.8 + hash(i, 41) * 0.8, -0.3 + hash(i, 42) * 0.6, 0.003));
    // counter, cupboards, a table with a lamp
    kt.add(box(2.4, 0.9, 0.6, '#c8a070', 0.6, 0.45, -2.2, 0.02)); kt.add(box(2.5, 0.06, 0.65, '#f4f0e4', 0.6, 0.93, -2.2, 0.01)); kt.add(box(2.4, 0.8, 0.4, '#c8a070', 0.6, 2.2, -2.3, 0.02));
    kt.add(box(1.2, 0.05, 0.8, '#a87a4a', 0.8, 0.76, 0.6, 0.01)); for (const [x, z] of [[0.3, 0.3], [1.3, 0.3], [0.3, 0.9], [1.3, 0.9]]) kt.add(box(0.05, 0.74, 0.05, '#7a5a3a', x, 0.37, z, 0.003));
    K.lamp(kt, { kind: 'pendant', x: 0.8, y: 2.0, z: 0.6, light: 2.4 });
    kt.add(box(0.2, 0.25, 0.2, '#e8322a', 1.0, 0.9, 0.6, 0.004));
  }

  // ================================================================ F. the helpline call centre: rows of desks with phones whose lights blink, operators with headsets,
  // a wall counter, strip lights, a clock, cork boards
  const cl = G.calls;
  let callCounter, deskPhones = [], callCtrD;
  {
    const r = K.room({ w: 14, d: 12, h: 3.2, wall: 'plaster', wallColor: '#c8d0c8', floor: 'carpet', floorColor: '#5a6a7a', seed: 41 });
    cl.add(r.group);
    for (let row = 0; row < 3; row++) for (let k = 0; k < 4; k++) { const x = -4.5 + k * 3, z = -3.5 + row * 2.6; cl.add(box(2.6, 0.06, 1.0, '#d8ccb0', x, 0.74, z, 0.01)); cl.add(box(2.6, 0.7, 0.06, '#8a9aa8', x, 0.36, z + 0.47, 0.008));
      for (const s of [-0.6, 0.6]) { const p = deskPhone(['#2a2a30', '#e8dcc0', '#c8322a'][(row + k) % 3]); p.position.set(x + s, 0.77, z - 0.1); cl.add(p); deskPhones.push(p);
        for (let i = 0; i < 3; i++) { const sh = plane(0.2, 0.28, toonMat('#f8f6ee'), x + s + (i - 1) * 0.12, 0.775, z + 0.2); sh.rotation.x = -PI / 2; sh.rotation.z = (hash(i + k, 3) - 0.5) * 0.6; cl.add(sh); } } }
    callCtrD = dyn(512, 160);
    callCounter = plane(5.2, 1.6, new THREE.MeshBasicMaterial({ map: callCtrD.tex, toneMapped: false }), 0, 2.25, -5.92); cl.add(callCounter);
    cl.add(plane(4, 0.5, toonMat('#ffffff', { map: tex(512, 64, (c, W, H) => { c.fillStyle = '#e8322a'; c.fillRect(0, 0, W, H); letter(c, 'LÍNEA DE AYUDA · ORCA', W / 2, H / 2, 38, '#ffffff'); }) }), 0, 1.15, -5.93));
    for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { cl.add(box(2.4, 0.08, 0.35, '#f4f4f0', -4 + i * 4, 3.12, -3 + k * 4, 0.006)); cl.add(plane(2.2, 0.25, glowMat('#f4fbff'), -4 + i * 4, 3.07, -3 + k * 4)); cl.children.at(-1).rotation.x = PI / 2; }
    { const ck = new THREE.Group(); ck.position.set(5, 2.4, -5.9); cl.add(ck); ck.add(cylM(0.32, 0.32, 0.06, '#f4f4f0', 0, 0, 0, 0.01)); ck.children[0].rotation.x = PI / 2; const h1 = box(0.03, 0.22, 0.02, '#111', 0, 0.09, 0.05, 0); ck.add(h1); }
    for (const x of [-6.9, 6.9]) { const cb = box(0.06, 1.2, 2.2, '#b88a5a', x, 1.7, -1, 0.01); cl.add(cb); for (let i = 0; i < 6; i++) { const n = plane(0.3, 0.3, toonMat(['#fff', '#ffd43b', '#9ad8ff'][i % 3]), x - Math.sign(x) * 0.04, 1.4 + (i % 2) * 0.5, -1.8 + i * 0.32); n.rotation.y = -Math.sign(x) * PI / 2; cl.add(n); } }
  }

  // ================================================================ G. the mail room: sacks bursting with letters, a table with children drawing orcas, a world map with
  // pins, stamps from many countries, the piggy bank; and (x 40) the wall of thousands of drawings (end5)
  const ml = G.mail;
  let pig, coins = [], worldD, collageWall, sacks = [];
  const LTEX = Array.from({ length: 8 }, (_, i) => tex(200, 150, i % 2 ? letterDraw(i) : drawingDraw(i)));
  const COLL = V(40, 0, 0);
  {
    const r = K.room({ w: 12, d: 10, h: 3.4, wall: 'brick', wallColor: '#b8a088', floor: 'boards', floorColor: '#8a6a48', window: { wall: 'left', x: 1, y: 1.8, w: 1.6, h: 1.4, view: 'day', light: 1.3 }, seed: 51 });
    ml.add(r.group);
    worldD = dyn(1024, 512);
    const wm = plane(5.6, 2.8, toonMat('#ffffff', { map: worldD.tex }), 0, 2.0, -4.92); ml.add(wm); ml.add(box(5.8, 3.0, 0.05, '#7a5a3a', 0, 2.0, -4.96, 0.01));
    // the table with drawings, crayons, letters
    ml.add(box(3.6, 0.06, 1.4, '#c8a070', 0, 0.72, -1.4, 0.01)); for (const [x, z] of [[-1.7, -2], [1.7, -2], [-1.7, -0.8], [1.7, -0.8]]) ml.add(box(0.06, 0.7, 0.06, '#8a6a48', x, 0.35, z, 0.003));
    for (let i = 0; i < 9; i++) { const p = plane(0.42, 0.3, toonMat('#ffffff', { map: LTEX[i % 8] }), -1.4 + (i % 5) * 0.68, 0.755, -1.7 + Math.floor(i / 5) * 0.55); p.rotation.x = -PI / 2; p.rotation.z = (hash(i, 61) - 0.5) * 0.5; ml.add(p); }
    for (let i = 0; i < 10; i++) { const cr = cylM(0.012, 0.012, 0.14, ['#e8322a', '#2a8ad8', '#ffd43b', '#3aa85a', '#111'][i % 5], -1.2 + hash(i, 62) * 2.4, 0.765, -1.4 + (hash(i, 63) - 0.5) * 0.9, 0); cr.rotation.z = PI / 2; cr.rotation.y = hash(i, 64) * 3; ml.add(cr); }
    // sacks
    const stx = tex(256, 256, sackDraw);
    for (let i = 0; i < 9; i++) { const s = mailSack(stx, LTEX, i); s.position.set(1.5 + (i % 5) * 0.8 + (i > 4 ? 0.4 : 0), 0, 0.9 + (i > 4 ? 1.0 : 0) + hash(i, 65) * 0.3); s.rotation.y = hash(i, 66) * 3; ml.add(s); sacks.push(s); }
    for (let i = 0; i < 40; i++) { const p = plane(0.24, 0.17, toonMat('#ffffff', { map: LTEX[i % 8], side: THREE.DoubleSide }), 1.0 + hash(i, 67) * 4.4, 0.012 + i * 0.0006, 0.4 + hash(i, 68) * 2.8); p.rotation.x = -PI / 2; p.rotation.z = hash(i, 69) * 6; ml.add(p); }
    // the piggy bank on a little side table, coins (instanced pool)
    ml.add(cylM(0.4, 0.4, 0.05, '#a87a4a', 5.0, 0.8, -0.6, 0.006)); ml.add(cylM(0.05, 0.05, 0.78, '#7a5a3a', 5.0, 0.4, -0.6, 0.004));
    pig = piggy(); pig.position.set(5.0, 0.99, -0.6); pig.rotation.y = -0.4; ml.add(pig);
    const cg = new THREE.CylinderGeometry(0.04, 0.04, 0.012, 14), cmt = toonMat('#e8b83a');
    for (let i = 0; i < 26; i++) { const m = outline(mesh(cg, cmt), 0.004); ml.add(m); coins.push(m); m.visible = false; }
    // the collage wall (end5): a huge wall covered in drawings and letters, lamps above
    collageWall = new THREE.Group(); collageWall.position.copy(COLL); ml.add(collageWall);
    const ctx2 = tex(2048, 1024, collageDraw(7));
    collageWall.add(plane(24, 12, toonMat('#ffffff', { map: ctx2 }), 0, 6, 0)); collageWall.add(flat(30, 20, '#8a6a48', 0, 0, 8));
    collageWall.add(box(24.4, 0.3, 0.4, '#5a3a2a', 0, 12.1, 0.1, 0.02));
  }

  // ================================================================ H. the foundation's office: a desk, the adding machine printing an endless receipt that rolls off the desk
  // to the floor, a lamp, files, a window
  const bl = G.bill;
  let rcpt, rcptTex, rcptD, calcG, acctGlass;
  {
    const r = K.room({ w: 8, d: 7, h: 3, wall: 'wood', wallColor: '#a8845a', floor: 'carpet', floorColor: '#3a4a6a', window: { wall: 'back', x: 2, y: 1.7, w: 1.6, h: 1.2, view: 'day', light: 1.4 }, seed: 61 });
    bl.add(r.group);
    bl.add(box(2.6, 0.08, 1.2, '#6a4a2e', 0, 0.76, -0.8, 0.02)); bl.add(box(2.5, 0.7, 1.1, '#5a3a24', 0, 0.37, -0.85, 0.02));
    K.lamp(bl, { kind: 'desk', x: -0.9, y: 0.8, z: -1.1, light: 1.6 });
    calcG = new THREE.Group(); calcG.position.set(0.15, 0.8, -0.75); bl.add(calcG); calcG.add(rbox(0.5, 0.14, 0.42, 0.04, '#d8d0c0', 0, 0.07, 0, 0.008)); calcG.add(box(0.36, 0.02, 0.2, '#8a8a80', 0, 0.15, 0.06, 0.003));
    for (let i = 0; i < 16; i++) calcG.add(box(0.06, 0.03, 0.04, i % 4 === 3 ? '#e8322a' : '#f4f0e8', -0.12 + (i % 4) * 0.08, 0.16, -0.04 + Math.floor(i / 4) * 0.05 + 0.06, 0.002));
    calcG.add(cylM(0.05, 0.05, 0.3, '#f4f0e4', 0, 0.2, -0.16, 0.004)); calcG.children.at(-1).rotation.z = PI / 2;
    rcptD = dyn(256, 2048); rcptTex = rcptD.tex;
    // the receipt: a ribbon from the roller (calc back, y 0.95) over the desk edge, down to the floor and curling on the carpet
    const path = new THREE.CatmullRomCurve3([V(0.15, 1.0, -0.91), V(0.15, 1.12, -0.6), V(0.15, 0.86, -0.2), V(0.15, 0.82, 0.0), V(0.15, 0.7, 0.18), V(0.15, 0.3, 0.26), V(0.18, 0.04, 0.5), V(0.22, 0.02, 1.2), V(0.3, 0.12, 1.55), V(0.35, 0.02, 1.3)]);
    const N = 160, pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const u = i / N, p = path.getPointAt(u), tg = path.getTangentAt(u); const side = V(1, 0, 0); for (const s of [-1, 1]) { pos.push(p.x + s * 0.11, p.y, p.z); uv.push(s < 0 ? 0 : 1, u); } if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); rg.setIndex(idx); rg.computeVertexNormals();
    rcpt = mesh(rg, toonMat('#ffffff', { map: rcptTex, side: THREE.DoubleSide }), { cast: true }); bl.add(rcpt); rcpt.userData.N = N; rcpt.userData.len = path.getLength();
    for (let i = 0; i < 4; i++) bl.add(box(0.32, 0.06, 0.24, ['#c8b088', '#e8e0cc', '#a8c0d8'][i % 3], 0.85, 0.83 + i * 0.065, -0.95, 0.004));
    bl.add(box(0.9, 1.8, 0.45, '#5a4a3a', -2.8, 0.9, -3.1, 0.02)); for (let i = 0; i < 3; i++) bl.add(box(0.8, 0.04, 0.4, '#3a2a1e', -2.8, 0.4 + i * 0.5, -3.05, 0.004));
    for (let i = 0; i < 10; i++) bl.add(box(0.06, 0.32, 0.26, ['#8a2a2a', '#2a4a8a', '#3a6a3a'][i % 3], -3.15 + i * 0.07, 1.07, -3.05, 0.003));
  }

  // ================================================================ I. above the clouds at dawn (the cargo plane, 1996, to Oregon) and grey skies (the military jet, 1998)
  const sk = G.sky;
  let cloudSea, cloudSea2, propPlane, jetSky, coastP, skyClouds = [], cargo, cargoPuffs = [];
  {
    const ctex = rtex(512, 512, cloudLayerDraw, 6, 6);
    cloudSea = plane(2400, 2400, new THREE.MeshBasicMaterial({ color: '#fff3ec', map: ctex, transparent: true, depthWrite: false }), 0, -22, 0); cloudSea.rotation.x = -PI / 2; sk.add(cloudSea);
    const ctex2 = rtex(512, 512, (c, W, H) => cloudLayerDraw(c, W, H, 34), 4, 4); cloudSea2 = plane(2400, 2400, new THREE.MeshBasicMaterial({ color: '#f2c4bc', map: ctex2, transparent: true, depthWrite: false }), 0, -42, 0); cloudSea2.rotation.x = -PI / 2; sk.add(cloudSea2);
    sk.add(flat(3000, 3000, new THREE.MeshBasicMaterial({ color: '#2a5a80' }), 0, -90, 0));
    coastP = plane(700, 700, new THREE.MeshBasicMaterial({ color: '#e4dcd4', map: tex(1024, 1024, coastDraw) }), 0, -80, -200); coastP.rotation.x = -PI / 2; sk.add(coastP);
    for (let i = 0; i < 26; i++) { const c = ball(8 + 10 * hash(i, 71), toonMat('#ffffff', { transparent: true, opacity: 0.95 }), -300 + hash(i, 72) * 600, -26 + hash(i, 73) * 8, -400 + hash(i, 74) * 700, 0); c.scale.y = 0.4; sk.add(c); skyClouds.push(c); }
    propPlane = makePlane({ jet: false, col: '#eceef2', col2: '#b8c0cc', s: 0.5 }); sk.add(propPlane.g);
    // the plane shot's freighter (a prop: hidden in every other shot) and the cumulus it flies past (parallax)
    cargo = makeCargo(); prop(cargo.g);
    for (let i = 0; i < 18; i++) { const cg = new THREE.Group(), n = 4 + (i % 3);
      for (let j = 0; j < n; j++) { const b = ball(7 + 7 * hash(i * 7 + j, 81), toonMat(j % 2 ? '#ffffff' : '#f6f2f8'), (j - n / 2) * 8 + 4 * hash(i * 7 + j, 82), 3 * hash(i * 7 + j, 83), 6 * (hash(i * 7 + j, 84) - 0.5), 0); b.scale.y = 0.55; b.castShadow = false; b.receiveShadow = false; cg.add(b); }
      prop(cg); cargoPuffs.push({ g: cg, p: [-70 - 230 * hash(i, 85), -16 + 30 * hash(i, 86), 80 - 460 * hash(i, 87)] }); }
    jetSky = makePlane({ jet: true, col: '#8a929c', col2: '#6a727c', s: 0.45 }); sk.add(jetSky.g);
  }

  // ================================================================ J. Oregon, 1996: the new aquarium pool (big, deep, sea water), artificial rocks, pines, the viewing
  // gallery with big windows (children pressed to the glass), grey-blue sky, the rocky coast
  const og = G.oregon;
  const OPOOL = { x: 14, z: 9, y: -0.3, floor: -8 };
  let oWater, oWaterU, oGallery;
  {
    for (const [w, d, x, z] of [[120, 50, 0, -34], [120, 50, 0, 34], [52, 18, -40, 0], [52, 18, 40, 0]]) og.add(flat(w, d, toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#b8b8b0', 8), w / 8, d / 8) }), x, 0, z));
    const rk = (x, z, r, s) => { const c = crag(r, '#7a746a', s, { sy: 0.6 }); c.position.set(x, -0.2, z); og.add(c); };
    for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; if (Math.cos(a) > 0.6 && Math.abs(Math.sin(a)) < 0.6) continue; rk(Math.cos(a) * (OPOOL.x + 1.5), Math.sin(a) * (OPOOL.z + 1.5), 1.6 + 1.2 * hash(i, 81), 200 + i); }
    const wt = rtex(256, 256, waterDraw('#123a5a', '#1e5a80', 'rgba(255,255,255,0.35)', 40), 4, 3);
    oWater = plane(OPOOL.x * 2 + 2, OPOOL.z * 2 + 2, toonMat('#ffffff', { map: wt, transparent: true, opacity: 0.78, depthWrite: false }), 0, OPOOL.y, 0); oWater.rotation.x = -PI / 2; oWater.renderOrder = 2; og.add(oWater);
    // the basin walls (dark blue), floor
    const bm = toonMat('#2a6688');
    og.add(flat(OPOOL.x * 2, OPOOL.z * 2, bm, 0, OPOOL.floor, 0));
    for (const s of [-1, 1]) { og.add(box(OPOOL.x * 2, -OPOOL.floor, 0.3, bm, 0, OPOOL.floor / 2, s * OPOOL.z, 0)); }
    og.add(box(0.3, -OPOOL.floor, OPOOL.z * 2, bm, -OPOOL.x, OPOOL.floor / 2, 0, 0));
    // the gallery: at x = +OPOOL.x, a dark room under the deck with a big window into the water (the window wall faces -x)
    oGallery = new THREE.Group(); oGallery.position.set(OPOOL.x, 0, 0); og.add(oGallery);
    const gw = toonMat('#2a3038');
    oGallery.add(box(0.3, 2.2, OPOOL.z * 2, gw, 0, -0.6, 0, 0.02));
    oGallery.add(box(0.3, 1.8, OPOOL.z * 2, gw, 0, -7.1, 0, 0.02));
    for (const z of [-6, -2, 2, 6]) oGallery.add(box(0.4, -OPOOL.floor, 0.5, gw, 0, OPOOL.floor / 2, z, 0.02));
    const glass = plane(OPOOL.z * 2, -OPOOL.floor, toonMat('#5ab0d8', { transparent: true, opacity: 0.16, depthWrite: false }), 0.02, OPOOL.floor / 2, 0); glass.rotation.y = -PI / 2; oGallery.add(glass);
    oGallery.add(flat(8, OPOOL.z * 2, '#2a3644', 4, -6.6, 0)); oGallery.add(box(8, 0.4, OPOOL.z * 2, '#22262e', 4, -0.2, 0, 0.01));
    // the blue light of the tank on the gallery floor and on the children's faces
    { const gl = tex(256, 64, (c, W, H) => { const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(120,210,255,0.55)'); g.addColorStop(1, 'rgba(120,210,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
      const pool = flat(3.2, OPOOL.z * 2, new THREE.MeshBasicMaterial({ map: gl, transparent: true, depthWrite: false }), 1.6, -6.58, 0); oGallery.add(pool);
      ptLight(oGallery, [3.2, -1.6, 1.0], '#8ad8ff', 4, 12); ptLight(oGallery, [-5.0, -1.2, 1.5], '#8ad8ff', 3.5, 14); }
    oGallery.add(box(0.3, -OPOOL.floor + 1, OPOOL.z * 2, '#1a1e24', 8, OPOOL.floor / 2, 0, 0.01));
    oWaterU = plane(OPOOL.x * 2, OPOOL.z * 2, toonMat('#7ac8e8', { transparent: true, opacity: 0.5, side: THREE.BackSide, depthWrite: false }), 0, OPOOL.y - 0.02, 0); oWaterU.rotation.x = -PI / 2; og.add(oWaterU);
    // the building (blue roof), pines, the coast and the ocean behind
    const bld = new THREE.Group(); bld.position.set(0, 0, -22); og.add(bld); bld.add(box(46, 8, 10, '#c8c4b8', 0, 4, 0, 0.05)); const rf = box(48, 0.8, 12, '#2a5a8a', 0, 8.4, 0, 0.05); rf.rotation.x = 0.1; bld.add(rf);
    for (let i = 0; i < 10; i++) bld.add(box(3, 2.4, 0.1, '#5a7a9a', -20 + i * 4.4, 4.2, 5.05, 0.01));
    const pl = []; for (let i = 0; i < 60; i++) { const a = hash(i, 91) * PI * 2, d = 30 + 40 * hash(i, 92); if (Math.sin(a) < -0.2) continue; pl.push([Math.cos(a) * d, Math.sin(a) * d * 0.8 + 6, 1 + hash(i, 93) * 1.4]); } pines(og, pl, '#24503a');
    const ocean = flat(1200, 600, '#3a6080', 0, -1.5, -300); og.add(ocean);
    for (let i = 0; i < 8; i++) { const c = crag(10 + 8 * hash(i, 94), '#4a4a4e', 300 + i, { sy: 0.5 }); c.position.set(-200 + i * 50, -2, -90 - 30 * hash(i, 95)); og.add(c); }
    // kids pressed to the glass (inside the gallery) are characters, placed in the shot
  }

  // ================================================================ K. inside the grey military jet, 1998: the ribbed hold, red lights, cargo nets, fold-down seats, the
  // crate with Keiko in water, keepers wetting his skin
  const jt = G.jet;
  let jetCrate;
  {
    const hm = toonMat('#5a6458', { side: THREE.BackSide });
    const hull = mesh(new THREE.CylinderGeometry(3.4, 3.4, 30, 36, 1, true, PI * 0.5, PI * 1.5), hm, { cast: false }); hull.rotation.x = PI / 2; hull.rotation.y = 0; hull.position.set(0, 1.6, 0); jt.add(hull);
    const hull2 = mesh(new THREE.CylinderGeometry(3.4, 3.4, 30, 36, 1, true, 0, PI * 0.5), hm, { cast: false }); hull2.rotation.x = PI / 2; hull2.position.set(0, 1.6, 0); jt.add(hull2);
    jt.add(flat(6.2, 30, toonMat('#ffffff', { map: rtex(128, 128, (c, W, H) => { c.fillStyle = '#4a4e4a'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2e2a'; for (let i = 0; i < 4; i++) c.fillRect(i * W / 4 + 10, 0, 6, H); c.fillStyle = '#6a6e6a'; for (let y = 0; y < H; y += 16) for (let i = 0; i < 4; i++) c.fillRect(i * W / 4 + 8, y, 10, 6); }, 3, 15) }), 0, 0.01, 0));
    for (let i = 0; i < 14; i++) { const rib = mesh(new THREE.TorusGeometry(3.35, 0.09, 6, 36, PI * 1.3), toonMat('#4a5448'), { cast: false }); rib.position.set(0, 1.6, -14 + i * 2.1); rib.rotation.z = -PI * 0.15; jt.add(rib); }
    for (const s of [-1, 1]) { jt.add(box(0.5, 0.06, 26, '#c8322a', s * 2.7, 0.55, 0, 0.01)); for (let i = 0; i < 12; i++) jt.add(box(0.06, 0.6, 0.06, '#8a8a80', s * 2.75, 0.85, -12 + i * 2.2, 0.003));
      const nt = rtex(256, 256, netDraw('rgba(30,40,30,0.9)', 8, 5), 6, 1); const net = plane(24, 1.8, toonMat('#ffffff', { map: nt, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), s * 2.95, 2.2, 0); net.rotation.y = s * PI / 2; jt.add(net); }
    for (let i = 0; i < 6; i++) { const L = ball(0.12, glowMat('#ff3a2a'), (i % 2 ? 1 : -1) * 1.8, 4.5, -12 + i * 4.8, 0); jt.add(L); ptLight(jt, [(i % 2 ? 1 : -1) * 1.6, 4.2, -12 + i * 4.8], '#ff4a3a', 6, 9); }
    jetCrate = crate(2.6, 1.5, 8.6); jetCrate.position.set(0, 0.1, 0); jt.add(jetCrate);
    for (const z of [-3, 0, 3]) { const st = box(2.9, 0.06, 0.12, '#e8b83a', 0, 3.9, z, 0.004); jt.add(st); }
    for (const z of [1.3, -2.3]) jt.add(box(0.9, 0.3, 1.2, '#6a6e66', -1.75, 0.15, z, 0.01));
  }

  // ================================================================ L. Vestmannaeyjar: green-topped volcanic cliffs, the sea pen in a bay (a ring of floats with a walkway,
  // the net, the keepers' hut), puffins; the airfield on the island (x 400) with a crowd waving
  const by = G.bay;
  const seaL = makeSea(by, { size: 360, seg: 120, deep: '#1e4a68', light: '#3a7096', foam: 'rgba(255,255,255,0.6)', farCol: '#5a7a90', rep: 26 });
  let penRing, penHut, rib, jetLand, runwayCrowd, airG; const bayStacks = [];
  const AIR = V(400, 0, 0);
  {
    K.clouds(by, 12, { n: 16, color: '#f4f6fa', glow: '#d8dce4', y: 60, dist: 320 });
    const cliff = (x, z, r, sy, seed, green = true) => { const c = crag(r, '#3a3236', seed, { sy, th: 0.08 }); c.position.set(x, 0, z); by.add(c); if (green) { const g2 = crag(r * 0.92, '#5a9a4a', seed + 50, { sy: sy * 0.4, th: 0.06 }); g2.position.set(x, r * sy * 0.78, z); by.add(g2); } };
    // the bay: cliffs around three sides (open to +z), the island's volcano behind
    for (let i = 0; i < 12; i++) { const a = -PI * 0.05 - i / 11 * PI * 1.1, R = 52 + 10 * hash(i, 101); cliff(Math.cos(a) * R, Math.sin(a) * R * 0.85, 16 + 8 * hash(i, 102), 1.4, 400 + i); }
    { const v = mesh(new THREE.ConeGeometry(70, 60, 32), toonMat('#7a4a3a')); v.position.set(-40, 10, -170); by.add(outline(v, 0.1)); }
    for (let i = 0; i < 4; i++) { const s = crag(6 + 4 * hash(i, 103), '#3a3236', 450 + i, { sy: 1.6 }); s.position.set(-60 + i * 40, 0, 70 + 20 * hash(i, 104)); by.add(s); bayStacks.push(s); }
    // the pen: a ring of black floats (instanced balls) and a plank walkway, stanchions, the net below, the hut on a platform
    penRing = new THREE.Group(); by.add(penRing);
    const R = 12, nF = 60, fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 12, 8), toonMat('#1e1e22'), nF), m4 = new THREE.Matrix4();
    for (let i = 0; i < nF; i++) { const a = i / nF * PI * 2; m4.makeTranslation(Math.cos(a) * R, 0, Math.sin(a) * R); fl.setMatrixAt(i, m4); } penRing.add(fl);
    const walk = mesh(new THREE.RingGeometry(R - 0.6, R + 0.6, 72), toonMat('#9a7a54', { side: THREE.DoubleSide })); walk.rotation.x = -PI / 2; walk.position.y = 0.42; penRing.add(walk);
    for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; penRing.add(cylM(0.05, 0.05, 1.0, '#c8c8c8', Math.cos(a) * (R + 0.55), 0.92, Math.sin(a) * (R + 0.55), 0.004)); }
    { const rl = mesh(new THREE.TorusGeometry(R + 0.55, 0.035, 6, 96), toonMat('#c8c8c8')); rl.rotation.x = PI / 2; rl.position.y = 1.4; penRing.add(rl); }
    const nt = rtex(256, 256, netDraw('rgba(20,30,30,0.85)', 10, 4), 16, 2); const net = mesh(new THREE.CylinderGeometry(R, R * 0.9, 9, 64, 1, true), toonMat('#ffffff', { map: nt, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide }), { cast: false }); net.position.y = -4.5; penRing.add(net);
    { const nt2 = rtex(256, 256, netDraw('rgba(30,34,36,0.95)', 8, 5), 40, 1); const fence = mesh(new THREE.CylinderGeometry(R + 0.5, R + 0.5, 1.0, 96, 1, true), toonMat('#ffffff', { map: nt2, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), { cast: false }); fence.position.y = 0.92; penRing.add(fence);
      // the submerged net, seen through the water just inside the floats: a mesh that fades with depth (a flat decal over the swell)
      const sub = tex(1024, 1024, (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = 'rgba(20,34,40,0.9)'; c.lineWidth = 3; for (let i = -40; i <= 40; i++) { c.beginPath(); c.moveTo(i * 26, 0); c.lineTo(i * 26 + H, H); c.stroke(); c.beginPath(); c.moveTo(i * 26, 0); c.lineTo(i * 26 - H, H); c.stroke(); }
        c.globalCompositeOperation = 'destination-in'; const g = c.createRadialGradient(W / 2, H / 2, W / 2 * (R - 2.6) / (R + 0.2), W / 2, H / 2, W / 2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.55, 'rgba(0,0,0,0.55)'); g.addColorStop(0.93, 'rgba(0,0,0,0.85)'); g.addColorStop(0.96, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
      const dec = flat(2 * (R + 0.2), 2 * (R + 0.2), new THREE.MeshBasicMaterial({ map: sub, transparent: true, depthWrite: false, opacity: 0.75 }), 0, 0.33, 0); dec.renderOrder = 3; penRing.add(dec); }
    penHut = new THREE.Group(); penHut.position.set(R + 3.2, 0, -2); by.add(penHut); penHut.add(box(5, 0.5, 5, '#6a5a4a', 0, 0.25, 0, 0.03)); penHut.add(box(3.2, 2.4, 2.8, '#e8e4dc', 0, 1.7, 0, 0.03)); penHut.add(box(3.6, 0.2, 3.2, '#2a5a8a', 0, 3.0, 0, 0.02));
    penHut.add(box(0.8, 0.7, 0.06, '#1a2a3a', -0.6, 1.9, 1.42, 0.004)); penHut.add(box(0.9, 1.6, 0.06, '#2a5a8a', 0.8, 1.3, 1.42, 0.004));
    penHut.add(box(3.4, 0.2, 1.0, '#9a7a54', -2.8, 0.42, -0.2, 0.01));
    rib = makeRib(); by.add(rib);
    // the airfield (x 400): green ground, the grey runway, a fence, a little terminal, the crowd waving
    airG = new THREE.Group(); airG.position.copy(AIR); by.add(airG);
    airG.add(flat(600, 230, toonMat('#ffffff', { map: rtex(256, 256, grassDraw('#5a9a4a'), 60, 23) }), 0, 0.6, -35));
    // the island's south coast beyond the crowd (z > 80): green-topped cliffs with gaps, the sea, and the volcano rising out of it
    airG.add(flat(700, 620, toonMat('#2e6890'), 130, 0.3, 390));
    for (let i = 0; i < 5; i++) { const x = -125 + i * 24 + 8 * hash(i, 121), z = 52 + 18 * hash(i, 122), r = 12 + 8 * hash(i, 123);
      const c = crag(r, '#3a3236', 480 + i, { sy: 1.4, th: 0.08 }); c.position.set(x, 0, z); airG.add(c); const g2 = crag(r * 0.92, '#5a9a4a', 530 + i, { sy: 0.55, th: 0.06 }); g2.position.set(x, r * 1.4 * 0.78, z); airG.add(g2); }
    { const v = mesh(new THREE.ConeGeometry(62, 78, 32), toonMat('#6a4a3e')); v.position.set(-180, 39, 105); airG.add(outline(v, 0.1)); const cap = mesh(new THREE.ConeGeometry(19, 23, 24), toonMat('#4a3a34')); cap.position.set(-180, 67, 105); airG.add(cap);
      const skirt = mesh(new THREE.ConeGeometry(72, 28, 32), toonMat('#5a8a48')); skirt.position.set(-180, 14, 105); airG.add(outline(skirt, 0.1)); }
    airG.add(flat(600, 16, toonMat('#ffffff', { map: rtex(256, 64, (c, W, H) => { c.fillStyle = '#4a4a50'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f4f0'; c.fillRect(0, H / 2 - 2, W / 2, 4); c.fillRect(0, 2, W, 3); c.fillRect(0, H - 5, W, 3); }, 30, 1) }), 0, 0.63, 0));
    for (let x = -60; x <= 60; x += 2.5) airG.add(cylM(0.04, 0.04, 1.2, '#c8c8c8', x, 1.2, 14, 0.004));
    { const r = cylM(0.03, 0.03, 120, '#c8c8c8', 0, 1.7, 14, 0.004); r.rotation.z = PI / 2; airG.add(r); }
    { const tm = new THREE.Group(); tm.position.set(30, 0.6, 30); airG.add(tm); tm.add(box(14, 4, 7, '#e8e4dc', 0, 2, 0, 0.04)); tm.add(box(15, 0.5, 8, '#c8322a', 0, 4.2, 0, 0.03)); tm.add(box(1.5, 6, 1.5, '#e8e4dc', -8, 3, 0, 0.03)); tm.add(box(2.2, 1.4, 2.2, '#5a7a9a', -8, 6.6, 0, 0.02)); }
    { const v = mesh(new THREE.ConeGeometry(60, 45, 32), toonMat('#7a4a3a')); v.position.set(60, 22, -160); airG.add(outline(v, 0.1)); const v2 = crag(40, '#3a3236', 470, { sy: 1.2, th: 0.1 }); v2.position.set(-120, 0, -140); airG.add(v2); const g2 = crag(37, '#5a9a4a', 471, { sy: 0.5 }); g2.position.set(-120, 36, -140); airG.add(g2); }
    const cr = []; for (let i = 0; i < 46; i++) cr.push([-22 + i * 0.95 + hash(i, 105) * 0.4, 0.6, 15.5 + hash(i, 106) * 3.5, PI]);
    runwayCrowd = blobCrowd(airG, cr, { tops: ['#e8322a', '#2a5aa8', '#f4f2ec', '#f2d23a', '#3aa85a', '#f07a1e'] });
    // flags
    for (let i = 0; i < 6; i++) { const x = -18 + i * 7; airG.add(cylM(0.025, 0.025, 1.4, '#e8e4dc', x, 2.3, 16, 0.002)); const f = plane(0.8, 0.55, toonMat('#ffffff', { map: tex(64, 44, (c, W, H) => { c.fillStyle = '#1e4aa8'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f4f4'; c.fillRect(18, 0, 12, H); c.fillRect(0, 16, W, 12); c.fillStyle = '#d8202a'; c.fillRect(21, 0, 6, H); c.fillRect(0, 19, W, 6); }), side: THREE.DoubleSide }), x + 0.42, 2.7, 16); airG.add(f); }
    jetLand = makePlane({ jet: true, col: '#8a929c', col2: '#6a727c' }); airG.add(jetLand.g);
  }

  // ================================================================ M. the chart table: the map of the North Atlantic (dynamic), a ruler, a compass, a mug, the fin marker
  const mp = G.map;
  let mapD, mapPlane, finMark;
  {
    mp.add(flat(20, 20, '#3a2a1e', 0, 0, 0));
    mp.add(box(5, 0.12, 4, '#7a5234', 0, 0.9, 0, 0.02)); for (const [x, z] of [[-2.3, -1.8], [2.3, -1.8], [-2.3, 1.8], [2.3, 1.8]]) mp.add(box(0.12, 0.9, 0.12, '#5a3a24', x, 0.45, z, 0.004));
    mapD = dyn(1024, 1024); mapPlane = plane(3.4, 3.4, toonMat('#ffffff', { map: mapD.tex }), 0, 0.965, 0); mapPlane.rotation.x = -PI / 2; mp.add(mapPlane);
    { const r = box(0.08, 0.01, 1.6, '#e8c070', 1.95, 0.97, -0.6, 0.003); r.rotation.y = 0.3; mp.add(r); }
    mp.add(cylM(0.09, 0.08, 0.2, '#c8322a', -2.0, 1.06, 1.4, 0.004)); mp.add(cylM(0.075, 0.075, 0.01, '#4a2a1a', -2.0, 1.16, 1.4, 0));
    { const cpG = new THREE.Group(); cpG.position.set(2.0, 0.97, 1.2); mp.add(cpG); const l1 = box(0.02, 0.01, 0.4, '#c8c8c8', 0.06, 0.08, 0, 0.002); l1.rotation.x = 0.4; cpG.add(l1); const l2 = box(0.02, 0.01, 0.4, '#c8c8c8', -0.06, 0.08, 0, 0.002); l2.rotation.x = -0.4; cpG.add(l2); }
    K.lamp(mp, { kind: 'pendant', x: 0, y: 3.2, z: 0, light: 3, drop: 1.0 });
    // the fin marker: a little black bent fin on a white disc
    finMark = new THREE.Group(); mp.add(finMark);
    // the marker: a little standing cut-out of Keiko in profile (a board-game piece): black back, white belly, the eye patch,
    // the grey saddle and the bent dorsal fin; it faces along the route (local +x)
    { const oc = tex(512, 256, (c, W, H) => { c.clearRect(0, 0, W, H); c.lineJoin = 'round'; c.lineCap = 'round';
        const body = () => { c.beginPath(); c.moveTo(470, 150); c.bezierCurveTo(470, 105, 400, 92, 300, 96); c.bezierCurveTo(200, 100, 120, 118, 70, 140); c.lineTo(28, 112); c.bezierCurveTo(22, 126, 30, 150, 46, 158); c.bezierCurveTo(30, 168, 22, 190, 30, 204); c.lineTo(72, 170); c.bezierCurveTo(150, 196, 260, 200, 360, 192); c.bezierCurveTo(430, 188, 470, 178, 470, 150); c.closePath(); };
        // the bent fin (drooping over to the tail side)
        c.fillStyle = '#16181e'; c.strokeStyle = '#0a0a0c'; c.lineWidth = 10; c.beginPath(); c.moveTo(250, 100); c.bezierCurveTo(240, 50, 210, 22, 160, 30); c.bezierCurveTo(190, 46, 205, 70, 205, 104); c.closePath(); c.stroke(); c.fill();
        body(); c.stroke(); c.fillStyle = '#16181e'; c.fill();
        c.save(); body(); c.clip(); c.fillStyle = '#f4f4f0'; c.beginPath(); c.moveTo(470, 160); c.bezierCurveTo(420, 176, 330, 180, 250, 186); c.bezierCurveTo(330, 210, 470, 210, 470, 160); c.fill();
        c.fillStyle = '#9aa0aa'; c.beginPath(); c.ellipse(190, 108, 34, 12, -0.08, 0, PI * 2); c.fill(); c.restore();
        c.fillStyle = '#f4f4f0'; c.beginPath(); c.ellipse(372, 120, 30, 12, -0.12, 0, PI * 2); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(420, 136, 9, 0, PI * 2); c.fill(); c.fillStyle = '#0a0a0c'; c.beginPath(); c.arc(422, 136, 5, 0, PI * 2); c.fill();
        c.strokeStyle = '#0a0a0c'; c.lineWidth = 5; c.beginPath(); c.moveTo(466, 162); c.quadraticCurveTo(450, 170, 436, 166); c.stroke();
        c.fillStyle = '#16181e'; c.beginPath(); c.moveTo(380, 176); c.quadraticCurveTo(372, 214, 344, 226); c.quadraticCurveTo(352, 200, 346, 180); c.closePath(); c.fill(); });
      const pc = plane(0.52, 0.26, toonMat('#ffffff', { map: oc, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), 0, 0.125, 0); pc.renderOrder = 4; finMark.add(pc); }
    finMark.add(cylM(0.085, 0.085, 0.02, '#f4f4f0', 0, 0.01, 0, 0.003));
  }

  // ================================================================ N/O. a Norwegian fjord: huge mountains, red and white wooden houses, a wooden pier, small boats; late
  // summer (green, people) or December (snow, blue dusk, still water, the cairn of stones)
  const fj = G.fjord;
  const seaN = makeSea(fj, { size: 320, seg: 110, deep: '#1e3e54', light: '#3a6a86', foam: 'rgba(255,255,255,0.4)', farCol: '#4a6a80', rep: 24 });
  let fjSummer = [], fjWinter = [], pier, rowA, rowB, cairn = [], fjHouses = [], fjGround, fjGroundW, peopleBoat;
  {
    const mt = (x, z, r, sy, seed) => { const c = crag(r, '#4a5056', seed, { sy, th: 0.12, detail: 2 }); c.position.set(x, -4, z); fj.add(c);
      const g2 = crag(r * 0.86, '#3a6a3a', seed + 7, { sy: sy * 0.45, th: 0 }); g2.position.set(x, -4 + r * sy * 0.12, z + r * 0.1); fj.add(g2); fjSummer.push(g2);
      const sn = crag(r * 0.42, '#f2f6fa', seed + 9, { sy: sy * 0.8, th: 0.06 }); sn.position.set(x, -4 + r * sy * 0.7, z); fj.add(sn);
      const snw = crag(r * 0.9, '#e8eef6', seed + 11, { sy: sy * 0.5, th: 0 }); snw.position.set(x, -4 + r * sy * 0.14, z + r * 0.1); fj.add(snw); fjWinter.push(snw); };
    // the fjord runs along x; mountains on both sides (z = -70 and z = +80) and closing the far end
    for (let i = 0; i < 7; i++) mt(-260 + i * 85, -80 - 20 * hash(i, 111), 42 + 18 * hash(i, 112), 1.5, 500 + i * 3);
    for (let i = 0; i < 6; i++) mt(-230 + i * 95, 95 + 15 * hash(i, 113), 40 + 18 * hash(i, 114), 1.4, 540 + i * 3);
    mt(-330, 0, 70, 1.2, 580);
    // the village shore (z -18..-40): ground, houses, the pier, boats
    fjGround = flat(200, 40, toonMat('#ffffff', { map: rtex(256, 256, grassDraw('#4a7a3a'), 30, 6) }), 0, 0.5, -42); fj.add(fjGround); fjSummer.push(fjGround);
    fjGroundW = flat(200, 40, '#eef2f8', 0, 0.52, -42); fj.add(fjGroundW); fjWinter.push(fjGroundW);
    { const bank = box(200, 1.4, 2, '#5a5048', 0, -0.2, -22.5, 0.02); fj.add(bank); }
    const hs = [[-26, -30, 'red'], [-17, -33, 'white'], [-8, -29, 'red'], [4, -34, 'yellow'], [14, -30, 'white'], [24, -32, 'red'], [34, -29, 'white'], [-36, -34, 'yellow']];
    const sideT = { red: tex(256, 256, sidingDraw('#b8322a', '#f4f2ec')), white: tex(256, 256, sidingDraw('#f0ece4', '#2a3a4a')), yellow: tex(256, 256, sidingDraw('#e8b83a', '#f4f2ec')) };
    hs.forEach(([x, z, k], i) => { const h = house(5 + 2 * hash(i, 115), 3.4 + hash(i, 116), 5, sideT[k], ['#3a3a40', '#2a4a3a', '#5a2a2a'][i % 3], { snow: true, lit: true }); h.position.set(x, 0.5, z); h.rotation.y = (hash(i, 117) - 0.5) * 0.3; fj.add(h); fjHouses.push(h); });
    pines(fj, Array.from({ length: 40 }, (_, i) => [-90 + i * 4.6 + hash(i, 118) * 2, -44 - hash(i, 119) * 14, 1 + hash(i, 120) * 0.8, 0.5]), '#1e4a2e');
    // the pier: planks out into the water toward +z, posts, bollards
    pier = new THREE.Group(); pier.position.set(0, 0, -22); fj.add(pier);
    pier.add(box(3.2, 0.25, 16, toonMat('#ffffff', { map: rtex(128, 128, (c, W, H) => { c.fillStyle = '#8a6a48'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < H; y += 16) c.fillRect(0, y, W, 2); }, 1, 8) }), 0, 1.0, 8, 0.03));
    for (let z = 0.5; z <= 16; z += 2.5) for (const s of [-1, 1]) pier.add(cylM(0.16, 0.16, 3.4, '#5a4434', s * 1.5, -0.6, z, 0.01));
    for (const z of [4, 9, 15]) pier.add(cylM(0.18, 0.22, 0.45, '#2a2a30', 1.3, 1.35, z, 0.006));
    { const L = new THREE.Group(); L.position.set(-1.3, 1.1, 14); pier.add(L); L.add(cylM(0.05, 0.06, 2.6, '#2a2a30', 0, 1.3, 0, 0.004)); L.add(ball(0.18, glowMat('#ffe0a0'), 0, 2.7, 0, 0.004)); }
    rowA = makeRowboat('#e8e4da', '#2a6aa8'); fj.add(rowA); rowB = makeRowboat('#c8322a', '#f4f2ec'); fj.add(rowB);
    peopleBoat = makeRowboat('#2a6aa8', '#f4f2ec'); peopleBoat.scale.setScalar(1.4); fj.add(peopleBoat);
    // the cairn (end3): a mound of stones on the winter shore at (8, 0.5, -24); built stone by stone
    const sg = new THREE.DodecahedronGeometry(0.32, 0);
    for (let i = 0; i < 14; i++) { const st = outline(mesh(sg, toonMat(['#6a6a70', '#5a5a62', '#7a7a80'][i % 3])), 0.02); const L = i < 10 ? i : i; const ring = i < 7 ? 0 : i < 11 ? 1 : i < 13 ? 2 : 3;
      const a = (i * 2.39) % (PI * 2), r = [0.7, 0.45, 0.2, 0][ring]; st.position.set(8 + Math.cos(a) * r, 0.75 + ring * 0.36, -24 + Math.sin(a) * r); st.rotation.set(hash(i, 121) * 3, hash(i, 122) * 3, 0); st.scale.setScalar(1 - ring * 0.12); fj.add(st); cairn.push(st); }
  }

  // ================================================================ the cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const kidA = mk(PAL.kidA, 3, 0.66), director = mk(PAL.director, 5), camop = mk(PAL.camop, 7), clapG = mk(PAL.clapper, 9, 0.95), keeperMx = mk(PAL.keeperMx, 11), vet = mk(PAL.vet, 13, 0.95);
  const you = mk(PAL.you, 15, 0.62), mom = mk(PAL.mom, 17), ops = [mk(PAL.op0, 19, 0.95), mk(PAL.op1, 21), mk(PAL.op2, 23, 0.95)], acct = mk(PAL.acct, 25);
  const boss = mk(PAL.boss, 27, 1.02), keeper = mk(PAL.keeper, 29, 0.95), keeper2 = mk(hood('#f07a1e', '#2a2a34', { style: 'beanie', hat: '#2a6a3a', trim: '#1a4a2a', mop: '#3a2a1e', skin: DSK }), 31);
  const kidsW = KIDSW.map((p, i) => mk(p, 41 + i * 2, [0.62, 0.6, 0.6][i])), kidsN = KIDSN.map((p, i) => mk(p, 51 + i * 2, [0.58, 0.6, 0.62][i])), vill = VILL.map((p, i) => mk(p, 61 + i * 2, [1, 0.95, 0.98, 1][i]));
  const pub = PUB.map((p, i) => mk(p, 71 + i * 2, [0.98, 0.95, 1][i]));
  cast({ kidA, director, camop, clapG, keeperMx, vet, you, mom, op0: ops[0], op1: ops[1], op2: ops[2], acct, boss, keeper, keeper2, kw0: kidsW[0], kw1: kidsW[1], kw2: kidsW[2], kn0: kidsN[0], kn1: kidsN[1], kn2: kidsN[2], v0: vill[0], v1: vill[1], v2: vill[2], v3: vill[3], p0: pub[0], p1: pub[1], p2: pub[2] });
  // extras: the boy's short curls, your stripes, spiky hair and red backpack, the operators' headsets, life jackets on the Norwegian kids
  { const hm = toonMat('#16120e'); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2 * 2.6, el = 0.25 + 0.75 * (i / 16); const d = V(Math.sin(el) * Math.sin(a), Math.cos(el) * 0.95, Math.sin(el) * Math.cos(a) * 0.9 - 0.15).normalize();
      const b = outline(mesh(new THREE.SphereGeometry(0.085, 10, 8), hm), 0.008); b.position.copy(d).multiplyScalar(0.43); b.position.y += 0.02; kidA.head.add(b); } }
  { const st = tex(128, 128, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#2f5ab8' : '#f2c230'; c.fillRect(0, i * H / 8, W, H / 8); } });
    you.bodyMesh.material = toonMat('#ffffff', { map: st }); if (you.spikes) { you.spikes.visible = true; }
    const bp = rbox(0.4, 0.46, 0.18, 0.06, '#d8322a', 0, 0.38, -0.3, 0.012); you.torso.add(bp); for (const s of [-1, 1]) { const st2 = box(0.06, 0.5, 0.04, '#a8222a', s * 0.16, 0.42, -0.2, 0.004); st2.rotation.x = 0.2; you.torso.add(st2); } }
  for (const o of ops) { const band = outline(mesh(new THREE.TorusGeometry(0.45, 0.025, 8, 30, PI), toonMat('#2a2a30')), 0.006); band.position.set(0, 0.03, 0); o.head.add(band);
    const cup = ball(0.1, '#2a2a30', -0.44, -0.02, 0.02, 0.006); o.head.add(cup); const mic = cylM(0.012, 0.012, 0.42, '#2a2a30', -0.33, -0.2, 0.2, 0.003); mic.rotation.set(1.1, 0, 0.5); o.head.add(mic); o.head.add(ball(0.035, '#1a1a1a', -0.22, -0.32, 0.36, 0.003)); }
  for (const k of kidsN) { const v = rbox(0.62, 0.36, 0.5, 0.08, '#f05a1a', 0, 0.38, 0, 0.012); k.torso.add(v); k.vestM = v; }
  // the orcas: Keiko (bent fin), the calf (1979), the mother, the film's orca (straight fin)
  const keiko = makeOrca({ bend: 1.75, finH: 1.5, name: 'keiko' }), calf = makeOrca({ calf: true, finH: 0.75, scale: 0.55, name: 'cria' }), mother = makeOrca({ finH: 1.65, name: 'madre' }), filmO = makeOrca({ finH: 1.75, name: 'orca' });
  for (const o of [keiko, calf, mother, filmO]) { scene.add(o.root); actor(o.root); }

  // ---------------------------------------------------------------- props held or animated in shots
  const jug = prop(new THREE.Group()); { jug.add(rbox(0.3, 0.38, 0.2, 0.05, '#2a6ad8', 0, 0, 0, 0.008)); jug.add(cylM(0.04, 0.05, 0.12, '#f4f4f0', 0.1, 0.24, 0, 0.004)); jug.add(box(0.06, 0.08, 0.16, '#2a6ad8', -0.13, 0.2, 0, 0.004));
    const lb = plane(0.22, 0.14, toonMat('#ffffff', { map: tex(128, 80, (c, W, H) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, W, H); letter(c, 'CLORO', W / 2, H / 2, 34, '#1e4aa8'); }) }), 0, 0, 0.101); jug.add(lb); }
  const clip = prop(new THREE.Group()); { clip.add(box(0.26, 0.34, 0.015, '#a87a4a', 0, 0, 0, 0.004)); clip.add(plane(0.22, 0.26, toonMat('#ffffff', { map: tex(128, 160, (c, W, H) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, W, H); lines(c, 10, 20, W - 20, 9, 15, '#8a8a9a', 3); c.strokeStyle = '#c8322a'; c.lineWidth = 4; c.beginPath(); c.arc(W * 0.5, H * 0.55, 30, 0, 7); c.stroke(); }) }), 0, -0.01, 0.009)); clip.add(box(0.08, 0.03, 0.02, '#c8c8c8', 0, 0.17, 0.01, 0.002)); }
  const pen = prop(cylM(0.008, 0.008, 0.14, '#2a4aa8', 0, 0, 0, 0.002));
  const clapP = prop(clapper(tex(512, 384, clapDraw('PRODUCCIÓN', 'ESCENA 12', 'TOMA 3', '1993'))));
  const sponge = prop(rbox(0.16, 0.08, 0.1, 0.03, '#f2d23a', 0, 0, 0, 0.004));
  const photos = [prop(new THREE.Group()), prop(new THREE.Group())]; photos.forEach((g, i) => { g.add(box(0.15, 0.18, 0.004, toonMat('#ffffff', { map: tex(240, 288, photoDraw(i)) }), 0, 0, 0, 0.002)); });
  const stoneH = [0, 1, 2].map(() => prop(outline(mesh(new THREE.DodecahedronGeometry(0.2, 0), toonMat('#6a6a70')), 0.015)));
  const stoneB = prop(outline(mesh(new THREE.DodecahedronGeometry(0.2, 0), toonMat('#5a5a62')), 0.015));
  const glassesP = prop(new THREE.Group()); { for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 16), toonMat('#2a2a2a')); r.position.x = s * 0.09; glassesP.add(r); } glassesP.add(box(0.05, 0.012, 0.012, '#2a2a2a', 0, 0, 0, 0)); }
  const flagH = prop(new THREE.Group()); { flagH.add(cylM(0.01, 0.01, 0.6, '#e8e4dc', 0, 0.3, 0, 0.002)); const f = plane(0.36, 0.24, toonMat('#ffffff', { map: tex(64, 44, (c, W, H) => { c.fillStyle = '#1e4aa8'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f4f4'; c.fillRect(18, 0, 12, H); c.fillRect(0, 16, W, 12); c.fillStyle = '#d8202a'; c.fillRect(21, 0, 6, H); c.fillRect(0, 19, W, 6); }), side: THREE.DoubleSide }), 0.18, 0.5, 0); flagH.add(f); }
  // the sling for the transport (two bands round the body, cables to a spreader bar), the crane cable
  const sling = prop(new THREE.Group()); { const bm = toonMat('#e8322a'); for (const z of [1.25, -1.0]) { const r = orcaRad(z) * 1.03; const b = outline(mesh(new THREE.TorusGeometry(1, 0.06, 8, 40), bm), 0.01); b.scale.set(r * ORCA_SX, r, 1); b.position.set(0, orcaYC(z), z); sling.add(b);
      for (const s of [-1, 1]) { const c0 = V(s * r * ORCA_SX * 0.7, orcaYC(z) + r * 0.7, z), c1 = V(0, 3.2, 0.1); const cb = cylM(0.025, 0.025, c0.distanceTo(c1), '#2a2a30', 0, 0, 0, 0.003, 6); cb.position.copy(c0).lerp(c1, 0.5); cb.quaternion.setFromUnitVectors(V(0, 1, 0), c1.clone().sub(c0).normalize()); sling.add(cb); } }
    sling.add(box(0.2, 0.2, 3.2, '#e8b83a', 0, 3.2, 0.1, 0.01)); sling.add(cylM(0.12, 0.12, 0.5, '#3a3a40', 0, 3.5, 0.1, 0.004)); }
  const cable = prop(cylM(0.035, 0.035, 1, '#1a1a1e', 0, 0, 0, 0.004, 6));
  const lineBetween = (m, a, b) => { m.visible = true; m.position.copy(a).lerp(b, 0.5); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };

  // ---------------------------------------------------------------- camera-locked overlays: the cinema screen mask (frame, curtains, heads), film grain, tags
  const huds = [];
  const camLock = (t0, order = 0, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t0, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, opacity: o.op ?? 1 }));
    m.frustumCulled = false; m.renderOrder = 60 + order; m.visible = false; m.castShadow = false; m.userData.box = [0, 0, 1, 1]; scene.add(m); huds.push(m);
    m.onBeforeRender = (r, sc, cam) => { const d = 0.5, h = 2 * d * Math.tan(cam.fov * PI / 360), w = h * cam.aspect, b = m.userData.box, k = m.userData.k ?? 1;
      m.position.copy(cam.position); m.quaternion.copy(cam.quaternion); m.translateZ(-d); m.translateX(((b[0] + b[2]) / 2 - 0.5) * w); m.translateY(-((b[1] + b[3]) / 2 - 0.5) * h);
      m.rotateZ(m.userData.rot || 0); m.scale.set((b[2] - b[0]) * w * k, (b[3] - b[1]) * h * k, 1); m.updateMatrixWorld(); };
    return m; };
  // the screen fills almost the whole frame: a thin edge of curtain at the sides, the valance on top, two or three heads in
  // silhouette at the bottom (under the subtitle)
  const SCR = [0.022, 0.03, 0.978, 0.93];
  const maskT = tex(540, 960, (c, W, H) => { c.fillStyle = '#08060a'; c.fillRect(0, 0, W, H);
    const x0 = SCR[0] * W, y0 = SCR[1] * H, x1 = SCR[2] * W, y1 = SCR[3] * H;
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, 6); c.fill(); c.globalCompositeOperation = 'source-over';
    // a soft vignette inside the screen edges (the projector's falloff)
    for (const [gx0, gy0, gx1, gy1] of [[x0, 0, x0 + 40, 0], [x1, 0, x1 - 40, 0], [0, y0, 0, y0 + 30]]) { const g = c.createLinearGradient(gx0, gy0, gx1, gy1); g.addColorStop(0, 'rgba(8,6,10,0.55)'); g.addColorStop(1, 'rgba(8,6,10,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    // the curtains' edges at the sides, the valance on top
    for (const s of [0, 1]) for (let i = 0; i < 3; i++) { const x = s ? W - 3 - i * 5 : 3 + i * 5, gg = c.createLinearGradient(x - 5, 0, x + 5, 0); gg.addColorStop(0, '#4a0a12'); gg.addColorStop(0.5, '#a81c2a'); gg.addColorStop(1, '#4a0a12'); c.fillStyle = gg; c.fillRect(x - 4, 0, 9, H); }
    const vg = c.createLinearGradient(0, 0, 0, y0 + 6); vg.addColorStop(0, '#5a0e1a'); vg.addColorStop(1, '#2a0810'); c.fillStyle = vg; c.fillRect(0, 0, W, y0 + 2);
    // the audience: three heads and shoulders in silhouette at the bottom (the subtitle sits over them)
    c.fillStyle = '#050407';
    for (const [hx, hy, r] of [[0.13, 0.855, 46], [0.55, 0.885, 52], [0.9, 0.87, 44]]) { const x = hx * W, y = hy * H; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); c.beginPath(); c.ellipse(x, y + r * 2.1, r * 2.1, r * 1.45, 0, 0, PI * 2); c.fill(); }
    c.fillRect(0, y1, W, H - y1); });
  const screenMask = camLock(maskT, 2);
  const grainD = Array.from({ length: 4 }, (_, k) => tex(270, 240, (c, W, H) => { c.clearRect(0, 0, W, H); for (let i = 0; i < 900; i++) { const v = hash(i + k * 977, 1) > 0.5 ? 255 : 0; c.fillStyle = `rgba(${v},${v},${v},${0.25 * hash(i + k * 977, 2)})`; c.fillRect(hash(i + k * 977, 3) * W, hash(i + k * 977, 4) * H, 1 + 2 * hash(i, 5), 1 + 2 * hash(i, 6)); }
    if (k % 2) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(W * hash(k, 9), 0, 1.5, H); } }));
  const grain = camLock(grainD[0], 1); grain.userData.box = SCR;
  const tagKeiko = camLock(tex(512, 192, tagDraw('KEIKO', '#ffd43b', '#111')), 3); tagKeiko.userData.box = [0.06, 0.08, 0.56, 0.2];
  const tagIce = camLock(tex(512, 192, tagDraw('ISLANDIA', '#ffffff', '#111', '1979')), 3); tagIce.userData.box = [0.06, 0.08, 0.56, 0.2];
  const tagMx = camLock(tex(640, 192, tagDraw('CIUDAD DE MÉXICO', '#ffffff', '#111', '1985')), 3); tagMx.userData.box = [0.06, 0.07, 0.68, 0.19];
  const tagOre = camLock(tex(512, 192, tagDraw('OREGÓN', '#ffffff', '#111', 'EE. UU.')), 3); tagOre.userData.box = [0.44, 0.06, 0.94, 0.18];
  const kmD = dyn(512, 160), tagKm = camLock(kmD.tex, 3); tagKm.userData.box = [0.24, 0.075, 0.76, 0.17];
  const filmOn = (c) => { screenMask.visible = true; grain.visible = true; grain.material.map = grainD[Math.floor(c.t * 24) % 4]; grain.material.opacity = 0.9; };
  const tagOn = (m, c, t0, t1 = 99) => { const a = c.t - t0; if (a < 0 || c.t > t1) return; m.visible = true; m.userData.k = popK(c.t, t0, 0.3); m.userData.rot = -0.05 * Math.sin(PI * clamp01(a / 0.3)); };

  // ---------------------------------------------------------------- shared helpers for the shots
  const SEA = { sea: [seaA, 0.75], capture: [seaC, 0.9], bay: [seaL, 0.7], bayP: [seaL, 0.6], fjord: [seaN, 0.35], fjordW: [seaN, 0.08] };
  let seaNow = null;
  const wl = (set, x, z, t) => { const s = SEA[set]; return s ? waveH(x, z, t, s[1]) : 0; };
  const OP = (o, t, set, x, y, z, q = {}) => o.pose(t, { ...q, pos: W3(set, x, y, z) });
  const at = (set, x, y, z) => W3(set, x, y, z);
  // the orca's world point for a body-local point (after pose)
  const tears = (c, ch, t0, t1, side = 1) => { if (c.t < t0 || c.t > t1) return; for (let i = 0; i < 4; i++) { const a = ((c.t - t0) * 1.6 + i * 0.25) % 1; const e = front(ch, 0.36, side * 0.17 * (i % 2 ? 1 : -1), 0.02 - 0.32 * a);
      spr('tear', e, 0.07 * ch.root.scale.x * 1.4, { op: 1 - a * 0.6 }); } };
  // the jump arc: u 0..1 over the jump; returns { y, pitch } for a body travelling dist metres with a peak of h
  const arcJ = (u, h, dist, sink = 2.6) => { const y = -sink + (h + sink) * 4 * u * (1 - u), dy = (h + sink) * 4 * (1 - 2 * u); return { y, pitch: Math.atan2(dy, dist) * 0.92 }; };

  // ---------------------------------------------------------------- per-shot pieces
  // Keiko in the little Mexican pool: floating, breathing, the sad look
  const sadK = (t, o = {}) => ({ swim: 0.035, hz: 0.35, pect: 0.06, eyeU: 0.42 + 0.5 * pulse((t + 0.7) % 3.4, 0, 0.18, 0.06), eyeL: 0.18, tilt: 0.25, mood: -1, look: [0.2, -0.35], wounds: true, ...o });
  const happyK = (t, o = {}) => ({ swim: 0.1, hz: 0.7, pect: 0.16, eyeU: 0.12 + 0.85 * pulse((t + 1.3) % 3.9, 0, 0.16, 0.05), eyeL: 0.3, mood: 1, look: [0.4, 0.15], ...o });
  // the yellow sling crane's boom angle for a tip above (set-local) z
  const crane = (zTip) => { const a = Math.acos(clamp01((11.9 - zTip) / 15)); craneBoom.rotation.x = a; return V(-1, 2.9 + 15 * Math.sin(a), 11.9 - 15 * Math.cos(a)); };
  const jibArm = (r) => { jibG.userData.arm.rotation.z = r; };
  // the freighter's path in the sky set (plane shot): 95 m/s toward -z, a gentle bob, a descent from 45.9 (Oregon)
  const cargoPos = (t) => ({ x: 0, y: 0.9 * Math.sin(t * 0.9) - 2.4 * sstep(45.9, 46.67, t), z: -95 * (t - 45.03) });
  const seated = (ch, t, set, x, z, top, o = {}) => guy(ch, t, set, x, z, { y: seatY(ch, top), sit: 1, ...o });
  const toLocal = (set, p) => p.clone().sub(O[set]);
  let acctGl = null;


  // the front row of the stands in Mexico: fans, caps, a pointing finger
  const crowdLook = (c) => { const t = c.t; [[pub[0], -3.4], [pub[1], -2.2], [pub[2], 2.8]].forEach(([p, x], i) => {
      seated(p, t, 'park', x, -5.95, 0.5, { yaw: 0, pose: i === 2 ? 'point' : 'idle', expr: i === 1 ? 'happy' : 'neutral', at: keiko.face, mouth: i === 0 ? 'babble' : 0 });
      if (i === 1) reach(p, -1, front(p, 0.3, -0.18 + 0.06 * Math.sin(t * 9), -0.35), { toFace: true }); }); };
  // the film crew of 1993: the director in his chair, the operator at the jib, the lights on
  const seatGap = (on) => { const U = hallSeats.userData; if (U.open === on) return; U.open = on; for (const [i, m] of U.gap) hallSeats.setMatrixAt(i, on ? new THREE.Matrix4().makeScale(0, 0, 0) : m); hallSeats.instanceMatrix.needsUpdate = true; };
  const crewOn = (c, t, k = 0, jibAt = null) => { crewG.visible = true; jibArm(lerp(0.42, -0.22, k)); chairG.rotation.y = -2.36;
    if (jibAt) { jibG.position.set(jibAt[0], 0, jibAt[1]); jibG.rotation.y = jibAt[2]; }
    seated(director, t, 'park', 7.0, 9.0, 0.5, { yaw: -2.36, pose: [[t - 5, 'idle'], [26.6, 'point'], [27.6, 'talk']], expr: 'neutral', at: keiko.face, mouth: 'babble', talk: 0.4 });
    { const r = jibG.rotation.y, op = toLocal('park', (pk.updateMatrixWorld(true), jibG.localToWorld(V(-1.85, 0, 0)))); guy(camop, t, 'park', op.x, op.z, { yaw: Math.atan2(Math.cos(r), -Math.sin(r)), pose: 'hold', expr: 'neutral', at: keiko.face, lean: 0.15 }); }
    const cw = jibG.localToWorld(V(-1.25, 1.85 - 0.5 * (lerp(0.42, -0.22, k)), 0)); reach(camop, -1, cw, {}); reach(camop, 1, cw.clone().add(V(0, 0.05, 0.2)), {}); };
  // the helpline: every phone light blinks, the handsets jump
  const opH = [prop(handset('#2a2a30')), prop(handset('#e8dcc0')), prop(handset('#c8322a')), prop(handset('#2a2a30')), prop(handset('#e8dcc0')), prop(handset('#c8322a')), prop(handset('#2a2a30'))];
  const ring = (c, t, k) => deskPhones.forEach((p, i) => { const on = ((t * 5.5 + i * 0.37) % 1) < 0.55; p.userData.light.visible = on && k > 0; p.userData.hs.position.y = 0.11 + (on ? 0.018 * Math.abs(Math.sin(t * 45 + i)) : 0); p.userData.hs.rotation.x = on ? 0.15 * Math.sin(t * 40 + i) : 0;
    if (on) { spr('glow', p.localToWorld(V(0.08, 0.1, 0.06)), 0.16, { add: true, col: '#ff4a3a' }); if (i % 2 === 0) spr('ring', p.localToWorld(V(0, 0.24, 0)), 0.24, { op: 0.85 }); } });
  const OPS = [[-0.8, -1.45], [0.8, -1.45], [-4.2, 1.15], [3.6, 1.15], [-3.6, -4.05], [3.9, -4.05]];
  const OPL = [ops[0], ops[1], ops[2], pub[1], vill[1], vill[2]];
  const opsAt = (c, t, mode) => { OPL.forEach((o, i) => { const [x, z] = OPS[i];
      seated(o, t, 'calls', x, z, 0.47, { yaw: 0, pose: 'idle', expr: mode ? (i === 0 ? 'shock' : i === 1 ? 'dizzy' : i % 2 ? 'shock' : 'happy') : (i % 2 ? 'happy' : 'neutral'), at: mode ? 'cam' : null, mouth: 'babble', talk: 0.8, react: mode && i === 1 ? [37.4, 'flinch'] : null, headYaw: mode ? 0.25 * Math.sin(t * 3 + i) : 0 });
      const e1 = front(o, 0.06, -0.38, -0.02); place(opH[i], e1, o.root.rotation.y, { rz: 0.4 }); reach(o, 1, e1.clone().add(V(0, -0.08, 0)), { toFace: true, pole: [0.8, -0.8, 0] });
      if (mode && i === 0) { const e2 = front(o, 0.06, 0.38, -0.02); place(opH[6], e2, o.root.rotation.y, { rz: -0.4 }); reach(o, -1, e2.clone().add(V(0, -0.08, 0)), { toFace: true, pole: [-0.8, -0.8, 0] }); }
      else reach(o, -1, at('calls', x + 0.15 + 0.05 * Math.sin(t * 11 + i), 0.79, z + 0.75), {}); }); };
  // the lobby walk
  // (the path keeps the brass posts of the rope line on the far side, out of the camera's way)
  const YOUW = [[28.3, 6.6, -2.8], [28.85, 6.6, -2.8], [32.2, 2.2, 4.4]], MOMW = [[28.3, 7.2, -2.0], [28.95, 7.2, -2.0], [32.2, 2.95, 5.1]];
  const jetLandX = (t) => (t < 52.57 ? 24 * (52.57 - t) : 0) - 26 * (t - 52.47);
  // the boats: in «boat» the RIB heads out of the bay (+z) toward the open sea; Keiko follows 6.5 m behind, a little to the side
  const boatB = (t) => ({ x: 0.6 * Math.sin((t - 55.55) * 0.9), z: 23.5 + 5.6 * (t - 55.55) });
  const boatK = (t) => { const B = boatB(t - 0.25); return { x: B.x - 1.9, z: B.z - 5.0 }; };
  // free3: Keiko swims off toward the sunset, a little to the left
  const free3K = (t) => { const s = (t - 61.55) / 3.08; return { x: 0.2 - 3.2 * s + 0.4 * Math.sin(t * 0.7), z: lerp(-5.5, -30, s), yaw: PI + 0.13 + 0.08 * Math.sin(t * 0.7) }; };
  const ribS = makeRib(); G.sea.add(ribS);
  const ribIn = (c, t, set, x, z, yaw) => { ribS.position.set(x, 0.05 + wl(set, x, z, t) * 0.6, z); ribS.rotation.set(0.03 * Math.sin(t * 1.7), yaw, 0.03 * Math.sin(t * 1.3)); ribS.visible = true; ribS.updateMatrixWorld(true); };
  // villagers on the pier (Norway)
  const pierPeople = (c, t, mode) => { const kp = keiko.face;
    if (mode === 0) { [[vill[0], -0.6, -9.6, 'wave'], [vill[1], 0.7, -8.6, 'point'], [vill[3], 0.0, -11.6, 'idle'], [kidsN[1], -0.9, -7.6, 'cheer'], [kidsN[2], 0.9, -7.2, 'wave']].forEach(([v, x, z, ps], i) => {
        guy(v, t, 'fjord', x, z, { y: 1.13, face: [5.6, 2], pose: ps, expr: [[72, 'shock'], [72.3 + i * 0.08, 'happy']], at: kp, mouth: 'babble', jump: i === 3 ? [72.4, { h: 0.2 }] : null }); if (i === 2) handsToFace(v, 0.7); }); }
    else { [[vill[0], -0.6, -15, -0.6, -8.2], [vill[1], 0.7, -17, 0.7, -9.0], [kidsN[1], -0.9, -13, -0.9, -6.9], [kidsN[2], 0.9, -14, 0.8, -7.4], [vill[3], 0.0, -19, 0.0, -11]].forEach(([v, x0, z0, x1, z1], i) => {
        const W = walkPath(t, [[72.7 + i * 0.1, x0, z0], [74.1, x1, z1]], { run: true, face: [5.6, 2] });
        guy(v, t, 'fjord', null, null, { walk: W, y: 1.13, expr: 'happy', at: kp, mouth: 'babble', pose: i === 0 ? 'point' : null }); }); } };
  // falling snow around (x, z)
  const snow = (c, t, set, x, z, r) => { for (let i = 0; i < 70; i++) { const k = (t * (0.12 + 0.08 * hash(i, 2)) + hash(i, 3)) % 1; spr('glow', at(set, x + (hash(i, 4) - 0.5) * 2 * r + 0.3 * Math.sin(t + i), 7 * (1 - k), z + (hash(i, 5) - 0.5) * 2 * r), 0.09 + 0.06 * hash(i, 6), { op: 0.9, col: '#ffffff' }); } };
  // chairs: the helpline, the mail-room stools
  for (const [x, z] of OPS) { G.calls.add(box(0.5, 0.08, 0.5, '#3a3a44', x, 0.45, z, 0.006)); G.calls.add(cylM(0.04, 0.04, 0.42, '#5a5a62', x, 0.22, z, 0.003)); G.calls.add(box(0.5, 0.5, 0.06, '#3a3a44', x, 0.75, z - 0.28, 0.006)); }
  for (let i = 0; i < 3; i++) { G.mail.add(cylM(0.2, 0.2, 0.06, '#c8322a', -0.5 + i * 0.5, 0.43, -2.25, 0.004)); G.mail.add(cylM(0.035, 0.035, 0.42, '#7a5a3a', -0.5 + i * 0.5, 0.21, -2.25, 0.003)); }
  // ================================================================ shots
  const shots = {
    // 0.15 «La orca de Liberad a Willy...»: the epic jump, low against the sunset, the card at the top
    hook: { set: 'sea', hand: 'calm', cap: 0.85, dof: false,
      cam: S.cams('sea', [{ pos: [1.2, 0.85, 19.5], to: [0.4, 1.0, 17.2], look: [0.8, 2.7, 0], lookTo: [-0.8, 2.2, 0], fov: 50, fovTo: 48, ease: 'linear' }]),
      act(c) { const t = c.t, u = (t + 0.16) / 2.0, x = 5.4 - 10.8 * u, J = arcJ(u, 3.6, 10.8);
        OP(keiko, t, 'sea', x, J.y, 0, { yaw: -PI / 2, pitch: J.pitch, arch: -0.55 * Math.sin(PI * clamp01(u)), swim: 0.05, hz: 0.6, pect: 0.35, spread: 0.7, eyeU: 0.02, eyeL: 0.08, mood: 0.6, look: [0.3, 0.4], tailBeat: 0.3 * Math.sin(t * 5) });
        splash(c, at('sea', 4.8, 0, 0), -0.3, { r: 2.0, h: 4.8, n: 36, dur: 1.6, s: 1.2 });
        splash(c, at('sea', -4.0, 0, 0), 1.58, { r: 2.3, h: 5.4, n: 40, dur: 1.5, s: 1.3 });
        // water streaming off the body in the air
        if (J.y > -1.5) for (let i = 0; i < 22; i++) { const k = (t * 1.6 + hash(i, 3)) % 1, p = keiko.pt((hash(i, 4) - 0.5) * 1.3, -0.5 + 0.8 * hash(i, 6), (hash(i, 5) - 0.5) * 5.6); p.y -= k * 2.2; p.x += k * 0.6; if (p.y > 0.05) spr('drop', p, 0.13 + 0.06 * hash(i, 7), {}); }
        for (let i = 0; i < 5; i++) spr('spark', at('sea', -12 + i * 6 + 2 * Math.sin(t + i), 0.25, -30 - i * 8), 1.4, { add: true, op: 0.5 + 0.4 * Math.sin(t * 6 + i), col: '#ffd8a0' }); } },
    // 2.20 «...estaba presa de verdad!»: match on the splash: it is a tiny tank; at «presa» the camera shoots up to look straight down
    hookb: { set: 'park', dof: false, cap: 0.88,
      cam: S.cams('park', [{ t1: 2.55, pos: [4.4, 0.9, 6.9], to: [4.0, 1.5, 6.5], look: [0.4, -0.5, 0.6], lookTo: [0.4, -0.3, 0.5], fov: 50, ease: 'linear' },
        { t1: 3.45, pos: [4.0, 1.5, 6.5], to: [0.3, 27, 0.6], look: [0.4, -0.3, 0.5], lookTo: [0.3, 0, 0.0], fov: 50, fovTo: 42, roll: 0, rollTo: PI / 2, ease: 'expo' },
        { pos: [0.3, 27, 0.6], to: [0.3, 28.5, 0.65], look: [0.3, 0, 0.0], lookTo: [0.3, 0, 0.0], fov: 42, fovTo: 41, roll: PI / 2, rollTo: PI / 2 + 0.05, ease: 'linear' }]),
      act(c) { const t = c.t, k = sstep(2.12, 2.5, t), lv = sstep(2.9, 3.4, t);
        OP(keiko, t, 'park', lerp(0.2, 0.0, k), lerp(-1.5, -0.58, k) + 0.03 * Math.sin(t * 2), lerp(0.0, 0.35, k), sadK(t, { yaw: lerp(PI / 2 - 0.55, PI / 2 - 0.2, lv), pitch: lerp(0.5, 0.2, k) - 0.14 * lv, eyeU: lerp(0.05, 0.45, sstep(2.4, 2.8, t)), look: [0.3, lerp(0.2, -0.35, sstep(2.5, 2.9, t))], mood: t > 2.5 ? -1 : 0 }));
        splash(c, at('park', 1.9, POOL.y, 0.9), 1.98, { r: 1.4, h: 2.6, n: 24, s: 0.75, foam: 6 });
        if (t < 3.2) spout(c, keiko.blowW(), 2.62, { s: 0.85 }); if (t < 3.3) foamAt(c, keiko.pt(0, 0.3, 2.2), 1.6, 6, 0.45);
        crowdLook(c); } },
    // 4.07 «Es 1993...»: the shoot: the clapper loader slates our camera (clap 4.97), then the crane rises over the crew and the tank
    title: { set: 'park', dof: 'auto', cap: 0.88,
      cam: S.cams('park', [{ t1: 5.25, pos: [2.25, 1.45, 7.6], to: [2.4, 1.7, 8.0], look: [1.75, 1.32, 5.1], lookTo: [1.6, 1.25, 4.6], fov: 38, fovTo: 42, ease: 'linear' },
        // the rise stops short of the papel picado lines (z 11.5): the jib, its camera and the operator stay in the foreground
        { t1: 7.59, pos: [2.4, 1.7, 8.0], to: [3.7, 6.0, 10.9], look: [1.6, 1.25, 4.6], lookTo: [0.8, -0.3, 1.0], fov: 42, fovTo: 48, ease: 'io' },
        { cut: true, pos: [1.25, 0.95, 2.0], to: [1.05, 0.98, 2.25], look: [-1.4, 0.72, 4.6], lookTo: [-1.45, 0.74, 4.65], fov: 40, fovTo: 37, ease: 'linear' }]),
      act(c) { const t = c.t;
        crewOn(c, t, 0, t < 7.59 ? [-10.6, 3.0, 0] : null); hmiT.visible = beamT.visible = t > 5.0 && t < 7.59;
        if (t < 7.59) {
          if (t > 4.9) OP(keiko, t, 'park', 1.5, -0.52 + 0.04 * Math.sin(t * 1.7), -0.4, sadK(t, { yaw: -0.6, pitch: 0.1, swim: 0.03, wounds: true, look: [0.4, 0.3] }));
          // the clapper loader: slate up, clap at 4.97, then she steps out of frame
          const W = walkPath(t, [[4.0, 1.7, 5.05], [5.3, 1.7, 5.05], [6.2, 5.6, 5.5]]);
          guy(clapG, t, 'park', null, null, { walk: W, pose: [[4.0, 'hold'], [5.3, 'idle']], expr: [[4.0, 'neutral'], [5.0, 'happy']], at: t < 5.3 ? 'cam' : null, mouth: t > 4.5 && t < 4.95 ? 'babble' : 0, face: t < 5.35 ? [1.9, 9] : null });
          if (t < 5.4) { clapP.userData.stick.rotation.z = t < 4.97 ? 0.55 * sstep(4.2, 4.5, t) : 0.08 * Math.exp(-(t - 4.97) * 9) * Math.cos((t - 4.97) * 40); holdBoth(clapG, clapP, { f: 0.5, dy: -0.45, toFace: true, w: 0.16, yaw: 0 }); }
          if (Math.abs(t - 4.97) < 0.08) c.flash = 0.06;
        } else {
          // «niño»: the boy kneels at the edge and pats the snout; Keiko nods (8.0) and smiles («orca», 8.63)
          const nod = 0.09 * Math.sin((t - 7.95) * 9) * pulse(t, 7.95, 8.55, 0.1);
          OP(keiko, t, 'park', -1.5, -1.13 + 0.04 * Math.sin(t * 2), 1.6, sadK(t, { yaw: 0.04, pitch: 0.55 + nod, swim: 0.02, wounds: true, mood: t > 8.6 ? 1 : t > 8.0 ? 0 : -1, eyeU: t > 8.6 ? 0.15 : 0.35, eyeL: t > 8.6 ? 0.4 : 0.15, tilt: t > 8.6 ? 0 : 0.2, look: [0.6, 0.5] }));
          // the near hand pats Keiko's flank, low (below the boy's face); the far hand rests on the snout, behind his head
          const pat = keiko.pt(0.55, -0.15, 2.45).add(V(0, 0.035 * Math.abs(Math.sin(t * 7)), 0));
          guy(kidA, t, 'park', -1.48, 4.82, { yaw: PI, kneel: 1, lean: 0.38, pose: 'idle', expr: [[7.5, 'happy']], at: keiko.face, react: [8.7, 'laugh'], mouth: t > 8.65 ? 0.4 : 0 });
          reach(kidA, -1, pat, { pole: [-0.8, -1, 0.2] }); reach(kidA, 1, keiko.pt(-0.35, 0.15, 2.9), { pole: [0.6, -1, 0.3] });
          if (t > 7.95 && t < 8.3) spout(c, keiko.blowW(), 7.99, { s: 0.7 });
          for (let i = 0; i < 3; i++) if (t > 8.63) spr('heart', at('park', -1.0 + i * 0.3, 0.9 + (t - 8.63) * 0.6 + i * 0.2, 4.0), 0.22 * popK(t, 8.63 + i * 0.1), {});
        } } },
    // 9.03 «...a escapar de un parque acuático»: on a cinema screen (frame, grain, heads): the film's orca swims through an open gate
    jump: { set: 'sea', dof: false, cap: 0.86,
      cam: S.cams('sea', [{ pos: [34, 2.6, -16], to: [36.5, 2.45, -16.5], look: [61, 1.3, -20.3], lookTo: [58.5, 2.0, -19.6], fov: 40, fovTo: 41, ease: 'linear' }]),
      act(c) { const t = c.t; filmOn(c);
        // the leaves swing open away from us (into the park basin), so the gap stays clear
        const op = sstep(8.7, 9.2, t); gateL.rotation.y = 1.25 * op; gateR.rotation.y = -1.25 * op;
        // the film's orca is already in the gap at the cut (centre of frame), swims out (heading a little toward us), dips (9.55) and jumps (9.85 .. 10.85, top ~10.35)
        const yaw = -1.2, hx = Math.sin(yaw), hz = Math.cos(yaw), tj = 9.85, P0 = (sd) => [66.5 + hx * sd, -21.6 + hz * sd];
        if (t < tj) { const sd = 6.8 * (t - 9.03), dv = sstep(9.55, tj, t), [x, z] = P0(sd);
          OP(filmO, t, 'sea', x, lerp(-0.22, -1.5, dv) + wl('sea', x, z, t) * 0.4 * (1 - dv), z, { yaw, pitch: 0.1 - 0.34 * dv, swim: 0.16, hz: 1.1, mood: 0.8, eyeU: 0.1, look: [0.5, 0.2] });
          if (dv < 0.7) foamAt(c, at('sea', x + hx * 2.6, 0.1, z + hz * 2.6), 1.0, 5, 0.7); }
        else { const u = (t - tj) / 1.0, J = arcJ(u, 3.4, 8, 1.6), [x, z] = P0(6.8 * 0.82 + 8 * u);
          OP(filmO, t, 'sea', x, J.y, z, { yaw, pitch: lerp(-0.24, J.pitch, sstep(0, 0.12, u)), arch: -0.5 * Math.sin(PI * clamp01(u)), mood: 1, eyeU: 0.05, eyeL: 0.3, pect: 0.3, spread: 0.6, swim: 0.05, tailBeat: 0.3 * Math.sin(t * 6) });
          if (u > 0 && u < 1) for (let i = 0; i < 16; i++) { const k = (t * 1.6 + hash(i, 3)) % 1, p = filmO.pt((hash(i, 4) - 0.5) * 1.3, -0.5 + 0.8 * hash(i, 6), (hash(i, 5) - 0.5) * 5.6); p.y -= k * 2.2; if (p.y > 0.05) spr('drop', p, 0.14, {}); } }
        { const [x, z] = P0(6.8 * 0.82 + 0.9); splash(c, at('sea', x, 0, z), 9.9, { r: 1.8, h: 4.0, n: 30 }); }
        { const [x, z] = P0(6.8 * 0.82 + 7.4); splash(c, at('sea', x, 0, z), 10.8, { r: 2.0, h: 4.4, n: 30 }); } } },
    // 11.03 «Pero la orca de verdad se llamaba Keiko»: close on the real one: bent fin, sad eye, wounds; the KEIKO tag
    keiko: { set: 'park', hand: 'calm', dof: 'auto', cap: 0.86,
      cam: S.cams('park', [{ pos: [0.35, 0.02, 4.05], to: [0.6, 0.04, 3.4], look: [0.6, -0.16, 0.6], lookTo: [0.8, -0.14, 0.65], fov: 42, fovTo: 40, ease: 'linear' }]),
      act(c) { const t = c.t; OP(keiko, t, 'park', -1.25, -0.74 + 0.03 * Math.sin(t * 1.6), 0.45, sadK(t, { yaw: PI / 2, pitch: 0.21, roll: -0.06, swim: 0.02, eyeU: 0.48 + 0.5 * pulse(t, 12.2, 12.45, 0.08), look: [0.15, -0.45] }));
        for (let i = 0; i < 4; i++) { const a = PI * (1.2 + 0.2 * i) + 0.1 * Math.sin(t * 0.8 + i); spr('foam', at('park', 0.7 + 1.1 * Math.cos(a), POOL.y + 0.06, 0.45 + 0.75 * Math.sin(a)), 0.34 * (0.85 + 0.15 * Math.sin(t * 3 + i)), { op: 0.45 + 0.25 * Math.sin(t * 2.4 + i * 1.7), rot: a }); }
        tagOn(tagKeiko, c, 12.79); crowdLook(c); } },
    // 13.63 «La capturaron en Islandia con solo dos años»: the calf in the fishing boat's net, the boom lifts it; the snowy coast, the mother
    capture: { set: 'capture', hand: 'operator', cap: 0.88,
      cam: S.cams('capture', [{ pos: [2.4, 0.9, 13.2], to: [9, 3.0, 22], look: [-3.5, 1.4, 6.2], lookTo: [-5.5, 2.2, -4], fov: 40, fovTo: 46, ease: 'glide' }]),
      act(c) { const t = c.t; const lift = sstep(13.7, 14.9, t), sw = 0.25 * Math.sin(t * 2.4) * lift;
        const tip = V(-3.64, 4.6, 6.33), nb = V(-3.64 + sw, lerp(-0.2, 2.2, lift), 6.33 + sw * 0.3);
        netBag.position.copy(nb); netBag.rotation.set(0.1 * Math.sin(t * 3), 0.3, sw * 0.3); netBag.visible = true;
        lineBetween(netRope, at('capture', tip.x, tip.y, tip.z).sub(O.capture), nb.clone().add(V(0, 1.0, 0))); netRope.visible = true;
        OP(calf, t, 'capture', nb.x, nb.y - 0.1, nb.z, { yaw: 0.3, pitch: 0.05 + 0.08 * Math.sin(t * 4), roll: 0.1 * Math.sin(t * 3.3), swim: 0.22, hz: 1.7, pect: 0.4, spread: 0.6, eyeU: 0.0, eyeL: 0.05, pupil: 0.75, mood: -1, look: [0.2, 0.3], tailBeat: 0.35 * Math.sin(t * 9) });
        for (let i = 0; i < 14; i++) { const k = (t * 1.8 + hash(i, 8)) % 1, p = at('capture', nb.x + (hash(i, 9) - 0.5) * 2, nb.y - 0.6 - k * (nb.y + 0.6), nb.z + (hash(i, 10) - 0.5) * 3.4); if (lift > 0.2) spr('drop', p, 0.12, {}); }
        if (lift < 0.6) splash(c, at('capture', nb.x, 0, nb.z), 13.75, { r: 1.6, h: 2.2, n: 18, mist: false });
        // the fishermen at the winch and the rail
        guy(vill[0], t, 'capture', -5.2, 1.0, { y: 1.92, yaw: 0.3, pose: 'hold', expr: 'neutral', at: nb.clone().add(O.capture), lean: 0.1, react: [14.1, 'nod'] });
        guy(vill[3], t, 'capture', -2.4, 1.3, { y: 1.92, yaw: -0.2, pose: [[13.6, 'idle'], [14.3, 'point']], expr: 'neutral', at: nb.clone().add(O.capture), mouth: 'babble' });
        // the mother far away, going, a call at 15.03
        const mz = -18 - 3.2 * (t - 13.63); OP(mother, t, 'capture', -16 + 1.2 * (t - 13.63), -0.75 + 0.2 * Math.sin(t * 2), mz, { yaw: PI + 0.3, swim: 0.12, hz: 0.6, mood: -1 });
        spout(c, mother.blowW(), 15.0, { s: 1.2 });
        for (let i = 0; i < 5; i++) { const a = t * 0.6 + i * 1.3; spr('bird', at('capture', -3 + 9 * Math.cos(a), 9 + 1.5 * Math.sin(a * 2 + i), 2 + 7 * Math.sin(a)), 0.7, { rot: 0.3 * Math.sin(t * 8 + i), col: '#f4f4f4' }); }
        tagOn(tagIce, c, 14.39); } },
    // 16.58 «Y vivía en un parque de atracciones de Ciudad de México»: aerial over the park: wheel, coaster, volcanoes, the little tank
    pool: { set: 'park', dof: false, cap: 0.88,
      // high over the park from the south-east: the little tank below, the carousel, the whole wheel, the flag, the city and its billboards
      cam: S.cams('park', [{ pos: [29, 32, 33], to: [24, 29.5, 29.5], look: [-9, 2.2, -9], lookTo: [-10, 1.8, -10.5], fov: 50, fovTo: 49, ease: 'glide' }]),
      act(c) { const t = c.t, a = t * 0.35; OP(keiko, t, 'park', 3.2 * Math.cos(a), -0.95, 1.6 * Math.sin(a), sadK(t, { yaw: Math.atan2(-Math.sin(a), Math.cos(a)) + PI, turn: 0.35, swim: 0.07, hz: 0.5 }));
        spout(c, keiko.blowW(), 17.4, { s: 1.4 }); crowdLook(c); tagOn(tagMx, c, 18.23); } },
    // 19.31 «en una piscina pequeña»: straight down: Keiko swims to the end and bumps the wall (20.01)
    pool2: { set: 'park', dof: false, cap: 0.7,
      cam: S.cams('park', [{ pos: [0.6, 22, 0.05], to: [0.6, 19.5, 0.05], look: [0.6, 0, 0], lookTo: [0.6, 0, 0], fov: 48, roll: -PI / 2 + 0.12, rollTo: -PI / 2 - 0.06, ease: 'linear' }]),
      act(c) { const t = c.t, tb = 20.01, k = sstep(19.31, tb, t) * 0.75 + 0.25 * clamp01((t - 19.31) / (tb - 19.31)), back = t > tb ? 0.55 * Math.sin(PI * clamp01((t - tb) / 0.5)) : 0, turn = t > tb ? sstep(tb + 0.1, 20.79, t) : 0;
        const x = lerp(0.6, 5.55, k) - back, z = -0.3 + 0.9 * turn;
        OP(keiko, t, 'park', x, -0.98, z, sadK(t, { yaw: PI / 2 - 0.9 * turn, turn: -1.0 * turn + 0.4 * pulse(t, tb, tb + 0.3, 0.1), swim: 0.12, hz: 0.9, pitch: -0.05 }));
        if (t > tb) { c.shake = 0.03 * Math.exp(-(t - tb) * 10); splash(c, at('park', 8.85, POOL.y, z), tb, { r: 0.7, h: 1.4, n: 14, s: 0.7, mist: false }); for (let i = 0; i < 3; i++) spr('impact', at('park', 8.9, POOL.y + 0.1, z + (i - 1) * 0.4), 0.9 * (1 - clamp01((t - tb) / 0.3)), { add: true, op: 0.7 }); }
        foamAt(c, keiko.pt(0, 0.6, 2.6), 1.2, 6, 0.8); crowdLook(c); } },
    // 20.79 «con agua caliente y con cloro»: at water level: heat haze, the thermometer in the red, a keeper pours the CLORO; Keiko squints
    pool3: { set: 'park', hand: 'calm', dof: 'auto', cap: 0.88,
      cam: S.cams('park', [{ pos: [1.0, -0.2, -0.6], to: [1.5, -0.18, -0.2], look: [5.2, -0.2, 3.8], lookTo: [5.2, -0.15, 3.9], fov: 46, fovTo: 44, ease: 'linear' }]),
      act(c) { const t = c.t; thermD.draw('hot', thermDraw(1));
        const sq = sstep(21.2, 21.6, t);
        OP(keiko, t, 'park', 2.4, -0.62, 3.1, sadK(t, { yaw: PI / 2 + 0.12, pitch: 0.16, swim: 0.03, eyeU: lerp(0.42, 0.72, sq), eyeL: lerp(0.18, 0.5, sq), tilt: 0.3, look: [0.4, 0.1] }));
        const tilt = sstep(20.95, 21.2, t) * (1 - sstep(22.5, 22.9, t));
        guy(keeperMx, t, 'park', 5.6, 5.2, { yaw: PI + 0.15, pose: 'hold', expr: 'neutral', at: keiko.face, lean: 0.25 * tilt, mouth: 'babble', talk: 0.2 });
        holdBoth(keeperMx, jug, { f: 0.55, dy: -0.55, rz: -1.7 * tilt, w: 0.18 });
        if (tilt > 0.6) { const sp = jug.localToWorld(V(0.1, 0.32, 0)); for (let i = 0; i < 12; i++) { const k = (t * 2.2 + i / 12) % 1; spr('drop', sp.clone().lerp(at('park', 5.0, POOL.y, 4.1), k).add(V(0, -0.3 * Math.sin(PI * k), 0)), 0.12, { col: '#d8f4ff' }); }
          for (let i = 0; i < 6; i++) spr('bubble', at('park', 4.1 + (hash(i, 3) - 0.5) * 0.8, POOL.y + 0.05 + 0.1 * ((t * 2 + hash(i, 4)) % 1), 4.2 + (hash(i, 5) - 0.5) * 0.5), 0.18, {}); }
        for (let i = 0; i < 10; i++) { const k = (t * 0.35 + hash(i, 11)) % 1; spr('heat', at('park', 1 + 8 * hash(i, 12), 0.2 + 3.5 * k, 3 + 2.5 * hash(i, 13)), 1.6, { op: 0.35 * Math.sin(PI * k) }); }
        foamAt(c, keiko.pt(0, 0.2, 2.2), 0.9, 5, 0.5); } },
    // 22.95 «Tenía la piel llena de heridas»: a truck along the wounds; the vet looks, worried, and writes (page flip 23.75, blow 24.55)
    skin: { set: 'park', hand: 'calm', dof: 'auto', cap: 0.88,
      // over the water, a truck past her wounded head; the vet on the edge behind her, looking, writing, shaking her head
      cam: S.cams('park', [{ pos: [3.0, 1.75, -2.0], to: [2.2, 1.65, -1.6], look: [2.0, 0.05, 4.4], lookTo: [1.7, 0.0, 4.4], fov: 42, fovTo: 40, ease: 'linear' }]),
      act(c) { const t = c.t; OP(keiko, t, 'park', -0.4, -0.5, 3.4, sadK(t, { yaw: PI / 2, pitch: 0.06, roll: 0, swim: 0.04, eyeU: 0.55 + 0.45 * pulse((t - 23.35) % 1.9, 0, 0.17, 0.05), pect: 0.35, look: [0.1, 0.2] }));
        spout(c, keiko.blowW(), 24.55, { s: 0.9 });
        guy(vet, t, 'park', 2.1, 5.25, { yaw: PI - 0.1, pose: 'hold', expr: [[22.9, 'sad'], [24.3, 'neutral'], [24.6, 'sad']], at: [[22.9, keiko.pt(0, 0.6, -0.5)], [24.2, keiko.face]], headPitch: 0.15, lean: 0.12, react: [24.6, 'shake'] });
        holdIn(vet, clip, 1, { f: 0.42, dy: -0.66, rx: -0.9, yaw: 0 }); const pp = clip.localToWorld(V(0.02 + 0.05 * Math.sin(t * 9), -0.02 + 0.03 * Math.sin(t * 5), 0.03));
        if (t < 23.6 || t > 23.95) { place(pen, pp, 0, { rx: 0.8 }); reach(vet, -1, pp, {}); } else reach(vet, -1, clip.localToWorld(V(0.1, 0.16, 0.02)), {});
        foamAt(c, keiko.pt(0, 0.3, 0.5), 3.4, 10, 0.7); } },
    // 25.19 «Las escenas del parque...»: the slate snaps shut (25.34) in front of the lights
    shoot: { set: 'park', dof: 'auto', hand: 'operator', cap: 0.88,
      // 3/4 from the deck: the clapper loader calls the take and snaps the slate to us; the jib's camera and Keiko in the tank behind her
      cam: S.cams('park', [{ pos: [6.0, 1.8, 7.4], to: [5.75, 1.75, 7.05], look: [1.5, 1.15, 4.5], lookTo: [1.4, 1.12, 4.4], fov: 42, fovTo: 40, ease: 'linear' }]),
      act(c) { const t = c.t; crewOn(c, t, 0.3); // the jib's arm over her head, its camera above Keiko (it comes down in shoot2)
        OP(keiko, t, 'park', -1.9, -0.5 + 0.03 * Math.sin(t * 1.8), 1.7, sadK(t, { yaw: 0.75, pitch: 0.16, swim: 0.04, pect: 0.25, look: [0.5, 0.3], eyeU: 0.38 }));
        guy(clapG, t, 'park', 2.05, 5.4, { yaw: 1.0, pose: 'hold', expr: [[25.1, 'neutral'], [25.36, 'happy']], at: [[25.1, 'cam'], [25.5, keiko.face]], mouth: t < 25.3 ? 'babble' : 0, lean: 0.12 * pulse(t, 25.2, 25.45, 0.08), react: [25.4, 'nod'] });
        clapP.userData.stick.rotation.z = t < 25.34 ? 0.55 * (1 - sstep(25.26, 25.34, t)) : 0.07 * Math.exp(-(t - 25.34) * 9) * Math.cos((t - 25.34) * 40);
        holdBoth(clapG, clapP, { f: 0.55, dy: -0.4 - 0.32 * sstep(25.5, 25.9, t), toFace: true, w: 0.16 }); if (Math.abs(t - 25.34) < 0.06) c.flash = 0.08; } },
    // 26.23 «...se rodaron en su propia piscina»: the jib comes down toward the same tiny tank; the crew frames Keiko
    shoot2: { set: 'park', dof: 'auto',
      cam: S.cams('park', [{ pos: [-2.8, 4.7, -7.8], to: [-2.2, 4.3, -7.3], look: [1.0, -0.7, 2.0], lookTo: [1.4, -0.6, 2.4], fov: 46, fovTo: 43, ease: 'io' }]),
      act(c) { const t = c.t; crewOn(c, t, lerp(0.3, 1, sstep(26.3, 28.3, t)));
        OP(keiko, t, 'park', 0.9 + 1.0 * Math.sin(t * 0.4), -0.78, 1.6, sadK(t, { yaw: PI / 2 + 0.6 * Math.sin(t * 0.4), turn: 0.2 })); spout(c, keiko.blowW(), 27.0, { s: 0.8 }); } },
    // 28.51 «Tú tienes diez años. Sales del cine llorando...»: the lobby, 1993: you walk out in tears with your mum; a sleeve wipe
    cine: { set: 'lobby', dof: 'auto', hand: 'operator',
      cam: S.cams('lobby', [{ fn: (u, c) => { const W = walkPath(c.t, YOUW), p = V(W.x, 0, W.z), d = V(Math.sin(W.yaw), 0, Math.cos(W.yaw)), sd = V(d.z, 0, -d.x);
        return { pos: p.clone().addScaledVector(d, 3.0 - 0.25 * u).addScaledVector(sd, 0.7).add(V(0, 1.2, 0)), look: p.clone().addScaledVector(d, 0.2).addScaledVector(sd, -0.35).add(V(0, 1.0, 0)), fov: 46 }; } }]),
      act(c) { const t = c.t, W = walkPath(t, YOUW), wipe = pulse(t, 30.4, 31.05, 0.2);
        guy(you, t, 'lobby', null, null, { walk: W, pose: 'idle', expr: 'sad', mouth: t > 30.0 && t < 30.3 ? 0.3 : 0.12, headPitch: 0.12 + 0.12 * pulse(t, 30.05, 30.3, 0.06), at: t > 29.3 && t < 29.9 ? mom : null, react: [30.1, 'flinch'] });
        // the sleeve rubs the right eye from outside the face (the knuckles on the skin, never through it)
        if (wipe > 0) { const h0 = P.handOf(you, -1); reach(you, -1, h0.lerp(front(you, 0.47, 0.13 + 0.05 * Math.sin(t * 11), 0.03 + 0.03 * Math.sin(t * 7)), wipe), { toFace: true, pole: [-0.9, -0.6, 0] }); }
        tears(c, you, 28.6, 30.5, 1); tears(c, you, 31.05, 32.1, 1);
        const M = walkPath(t, MOMW); guy(mom, t, 'lobby', null, null, { walk: M, pose: 'idle', expr: 'sad', at: you, headPitch: 0.15, mouth: t > 29.0 && t < 29.9 ? 'babble' : 0 });
        reach(mom, -1, front(you, -0.05, 0.18, -0.5).add(V(0, 0.05, 0)), { pole: [-0.6, -1, 0] });
        guy(pub[0], t, 'lobby', null, null, { walk: walkPath(t, [[28.3, 9.6, -5.6], [32.2, 5.0, -0.6]]), expr: 'neutral', mouth: 'babble', at: pub[2] });
        guy(pub[2], t, 'lobby', null, null, { walk: walkPath(t, [[28.3, 10.4, -5.0], [32.2, 5.8, 0.0]]), expr: 'happy', mouth: 'babble', at: pub[0] });
        guy(vill[2], t, 'lobby', -5.6, -2.2, { yaw: PI / 2, pose: 'idle', expr: 'happy', at: you, mouth: 'babble' }); } },
    // 32.03 «...y en los créditos ves un teléfono»: the hall; the credits roll and a big phone number appears (33.27); your face lights up
    credits: { set: 'hall', dof: 'auto', cap: 0.86,
      cam: S.cams('hall', [{ t1: 33.82, pos: [HALL.x - 0.3, 2.95, 3.95], to: [HALL.x - 0.27, 2.9, 3.45], look: [HALL.x + 0.05, 2.78, -13.8], lookTo: [HALL.x + 0.05, 2.8, -13.8], fov: 44, fovTo: 43, ease: 'linear' },
        { cut: true, pos: [HALL.x - 0.95, 2.42, -1.0], to: [HALL.x - 0.9, 2.42, -0.78], look: [HALL.x - 0.62, 2.12, 0.95], lookTo: [HALL.x - 0.62, 2.12, 0.95], fov: 42, ease: 'linear' }]),
      act(c) { const t = c.t, k = (Math.min(t, 33.27) - 30.5) * 0.11 + 0.25; seatGap(t < 33.82); creditsD.draw(Math.round(k * 60) + (t > 33.27 ? 'P' : ''), creditsDraw(k, t > 33.27 ? popK(t, 33.27, 0.35) : 0));
        const wide = sstep(33.2, 33.5, t);
        seated(you, t, 'hall', HALL.x - 0.62, 0.92, 1.68, { yaw: PI, pose: 'idle', expr: t > 33.3 ? 'shock' : 'sad', at: at('cinema', HALL.x, 4.8 + (t < 33.3 ? 1.5 - (t - 32) * 0.8 : 0), -13.8), headPitch: -0.05, mouth: t > 33.3 ? 0.25 : 0.05, browLift: 8 * wide });
        tears(c, you, 32.0, 33.2, 1);
        seated(mom, t, 'hall', HALL.x + 1.8, 0.92, 1.68, { yaw: PI, pose: 'idle', expr: 'happy', at: [[32, at('cinema', HALL.x, 4.6, -13.8)], [33.6, you]] });
        if (t > 33.82) for (let i = 0; i < 6; i++) spr('spark', front(you, 0.5, (i - 2.5) * 0.18, 0.45 + 0.1 * Math.sin(t * 8 + i)), 0.12 * popK(t, 33.9 + i * 0.04), { add: true, col: '#bfe6ff' }); } },
    // 34.27 «Llamas.»: the kitchen at night: you take the wall phone and dial, decided
    phone: { set: 'kitchen', dof: 'auto', hand: 'operator',
      cam: S.cams('kitchen', [{ pos: [0.2, 1.1, -1.2], to: [-0.1, 1.06, -1.42], look: [-1.98, 0.96, -2.2], lookTo: [-2.0, 0.97, -2.2], fov: 42, fovTo: 39, ease: 'linear' }]),
      act(c) { const t = c.t, ph = kPhone.position;
        guy(you, t, 'kitchen', -2.1, -2.05, { yaw: PI / 2 + 0.45, pose: 'idle', expr: 'angry', at: kPhone, mouth: 0.05, headPitch: -0.05 });
        const ear = front(you, 0.08, 0.36, -0.05); place(kHandset, ear, you.root.rotation.y, { rz: -0.4 }); kHandset.visible = true; reach(you, -1, ear.clone().add(V(0, -0.08, 0)), { toFace: true, pole: [-0.8, -0.8, 0] });
        const btn = Math.floor((t - 34.32) / 0.12); const bp = ph.clone().add(V(-0.045 + 0.045 * ((btn * 5) % 3), -0.03 - 0.04 * ((btn * 7) % 4), 0.06)).add(O.kitchen);
        reach(you, 1, t > 34.3 && t < 35.2 ? bp.add(V(0, 0, 0.03 * Math.max(0, Math.sin((t - 34.32) / 0.12 * PI)))) : front(you, 0.3, 0.2, -0.75), { pole: [0.6, -1, 0.2] });
        const a = ph.clone().add(V(0.06, -0.16, 0.05)), b = toLocal('kitchen', kHandset.getWorldPosition(V())).add(V(0, -0.1, 0));
        const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, p = a.clone().lerp(b, u); p.y -= 0.35 * Math.sin(PI * u); p.x += 0.03 * Math.cos(u * 60); p.z += 0.03 * Math.sin(u * 60); pts.push(p); }
        kCord.geometry.dispose(); kCord.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.008, 4); kCord.visible = true; } },
    // 35.27 «No eres el único:»: whip to the helpline: every phone light is on, the handsets jump
    calls: { set: 'calls', dof: false,
      cam: S.cams('calls', [{ pos: [-5.2, 2.6, 5.2], to: [-2.2, 2.3, 5.0], look: [0.6, 0.9, -2.4], lookTo: [1.6, 0.9, -2.6], fov: 50, ease: 'cutIn' }]),
      act(c) { const t = c.t; ring(c, t, 1); opsAt(c, t, 0); } },
    // 36.43 «...llaman más de 300.000 personas»: the operators cannot cope; the counter on the wall flies up to 300.000
    calls2: { set: 'calls', dof: 'auto', hand: 'operator', cap: 0.86,
      cam: S.cams('calls', [{ pos: [0.1, 2.3, 3.4], to: [0.05, 2.25, 3.0], look: [0.0, 1.62, -3.0], lookTo: [0.0, 1.66, -3.0], fov: 56, fovTo: 54, ease: 'linear' }]),
      act(c) { const t = c.t; ring(c, t, 1); opsAt(c, t, 1);
        // the same count as the card (data-delay 0.55, data-dur 0.9, ease-out cubic from 36.43): both reach 300.000 together
        const n = Math.round(300000 * (1 - Math.pow(1 - clamp01((t - 36.98) / 0.9), 3))); callCtrD.draw(n, counterDraw(n)); } },
    // 39.35 «Niños de todo el mundo mandan cartas y dinero»: children draw orcas under a world map full of pins; the sacks burst (41.03);
    // a piggy bank breaks (41.67)
    letters: { set: 'mail', dof: 'auto',
      cam: S.cams('mail', [{ t1: 40.95, pos: [0, 1.22, 0.55], to: [0.15, 1.26, 0.75], look: [0, 0.95, -3.0], lookTo: [0.12, 1.0, -3.0], fov: 50, fovTo: 48, ease: 'linear' },
        { t1: 41.55, cut: true, pos: [2.0, 1.75, 4.2], to: [2.2, 1.72, 3.7], look: [3.3, 0.9, 1.4], lookTo: [3.4, 0.95, 1.2], fov: 44, ease: 'linear' },
        { cut: true, pos: [3.3, 1.62, 1.35], to: [3.45, 1.55, 1.05], look: [5.0, 0.95, -0.6], lookTo: [5.0, 0.92, -0.6], fov: 42, fovTo: 40, ease: 'linear' }]),
      act(c) { const t = c.t, pins = Math.floor(sstep(39.4, 40.6, t) * 14); worldD.draw(pins, worldDraw(pins));
        kidsW.forEach((k, i) => { const x = -0.5 + i * 0.5, draw = 0.04 * Math.sin(t * (7 + i) + i);
          seated(k, t, 'mail', x, -2.25, 0.46, { yaw: 0, pose: 'idle', expr: [[39, 'neutral'], [40.25 + i * 0.12, 'happy']], at: t < 40.2 + i * 0.12 ? at('mail', x, 0.76, -1.6) : 'cam', headPitch: t < 40.2 + i * 0.12 ? 0.18 : -0.05, mouth: t > 40.3 ? 0.3 : 0 });
          reach(k, -1, at('mail', x - 0.08 + draw, 0.8, -1.65 + draw * 0.8), { pole: [-0.5, -1, 0] }); });
        // letters fly out of the sacks
        if (t > 40.95) for (let i = 0; i < 24; i++) { const s = sacks[i % sacks.length], a = (t - 41.0 - (i % 6) * 0.05); if (a < 0) continue; const k = (a * 0.9 + hash(i, 3) * 0.2) % 1.4;
          const p = s.position.clone().add(O.mail).add(V((hash(i, 4) - 0.5) * 1.6 * k, 1.4 + 2.0 * k - 1.6 * k * k, (hash(i, 5) - 0.5) * 1.6 * k)); if (t > 41.55 && p.z - O.mail.z > -0.3) continue; spr('x', p, 0.32, { map: LTEX[i % 8], rot: k * 4 + i }); }
        for (const s of sacks) s.scale.set(1 + 0.05 * pulse(t, 41.0, 41.3, 0.1), 1 + 0.08 * pulse(t, 41.0, 41.3, 0.1), 1);
        // the piggy bank: a tap, a crack, coins
        const br = sstep(41.67, 41.85, t); for (const h of pig.userData.halves) { h.h.position.set(h.s * 0.18 * br, 0.05 * br, 0); h.h.rotation.z = h.s * 0.5 * br; }
        coins.forEach((m, i) => { const a = t - 41.67 - i * 0.012; if (a < 0) { m.visible = false; return; } const ang = hash(i, 7) * PI * 2, sp = 0.6 + 0.9 * hash(i, 8), y = 0.99 + 1.6 * a - 4.9 * a * a;
          m.visible = true; const yy = Math.max(0.81 + 0.006 * i, y); m.position.set(5.0 + Math.cos(ang) * sp * Math.min(a, 0.45), yy, -0.6 + Math.sin(ang) * sp * Math.min(a, 0.45)); m.rotation.set(a * 9 * (y > yy ? 0 : 1) + hash(i, 9), 0, a * 6); });
        if (t > 41.67 && t < 41.9) spr('impact', at('mail', 5.0, 1.05, -0.6), 0.7, { add: true, op: 0.8 }); } },
    // 42.63 «En 1996, un avión de carga...»: night in the park: the crane lifts Keiko out in a sling (42.93); «carga»: the cargo plane over
    // the clouds at dawn; «Oregón»: the clouds open on the coast
    plane: { set: (c) => (c.t < 45.03 ? 'parkN' : 'sky'), dof: 'auto',
      // night: a crane-up that keeps Keiko in the upper half as he rises (tilt follows him); then the freighter: a pass along
      // its left side (it overtakes us), from below the nose to level with the wing, gear coming down for Oregon
      cam: S.cams('parkN', [{ t1: 45.03, fn: (u, c) => { const e = 0.5 - 0.5 * Math.cos(PI * u), yK = lerp(-1.0, 3.6, sstep(42.93, 44.9, c.t));
          return { pos: V(lerp(5.8, 7.0, e), lerp(2.3, 3.0, e), lerp(4.0, 5.4, e)), look: V(lerp(-1.6, -1.6, e), yK - lerp(0.45, 0.9, e), lerp(2.6, 2.0, e)), fov: lerp(52, 50, e) }; } },
        { cut: true, set: 'sky', fn: (u, c) => { const P = cargoPos(c.t), e = 1 - (1 - u) * (1 - u), L = (x, y, z) => V(P.x - x, P.y + y, P.z - z);
          return { pos: L(lerp(-34, -30, e) - 9 * Math.sin(PI * e), lerp(-8, -4.5, e), lerp(38, -19, e)), look: L(0, lerp(0, 0.6, e), lerp(5, -6, e)), fov: lerp(44, 42, e), roll: lerp(-0.08, -0.16, e) }; } }]),
      act(c) { const t = c.t;
        if (t < 45.03) { const lift = sstep(42.93, 44.9, t), y = lerp(-1.0, 3.6, lift), sw = 0.06 * Math.sin(t * 2.2) * lift;
          const tip = crane(0.9); OP(keiko, t, 'parkN', -1.0, y, 0.9, sadK(t, { yaw: sw * 0.5, roll: sw, pitch: 0.05 * Math.sin(t * 1.5), swim: 0.02, hz: 0.4, spread: 0.8, pect: 0.05, eyeU: 0.08, eyeL: 0.1, pupil: 0.85, look: [0, -0.6], mood: -1 }));
          sling.visible = true; sling.position.copy(keiko.root.position); sling.quaternion.copy(keiko.root.quaternion);
          lineBetween(cable, keiko.pt(0, 3.55, 0.1), at('park', tip.x, tip.y, tip.z));
          if (lift > 0.02) for (let i = 0; i < 26; i++) { const k = (t * 1.5 + hash(i, 3)) % 1, p = keiko.pt((hash(i, 4) - 0.5) * 1.4, -0.7, (hash(i, 5) - 0.5) * 5.2); p.y -= k * (p.y - O.park.y - POOL.y); if (p.y > POOL.y + 0.05) spr('drop', p, 0.12, { col: '#cfe8ff' }); }
          splash(c, at('park', -1.0, POOL.y, 0.9), 43.35, { r: 2.4, h: 1.0, n: 20, s: 0.9, mist: false });
          // the keepers on the deck at the far end of the tank, under Keiko as he goes up: they follow him with their eyes
          guy(keeperMx, t, 'parkN', -10.4, 0.7, { face: [-1, 0.9], pose: [[42.6, 'idle'], [43.5, 'point', { dur: 0.9 }], [44.3, 'idle']], expr: 'sad', at: keiko.face, react: [44.4, 'shake'] });
          guy(vet, t, 'parkN', -10.8, 2.5, { face: [-1, 0.9], pose: 'hold', expr: [[42.6, 'sad'], [44.2, 'shock']], at: keiko.face });
          holdIn(vet, clip, 1, { f: 0.38, dy: -0.7, rx: -0.6 }); handsToFace(vet, 0.5 * sstep(43.8, 44.3, t)); }
        else { const P = cargoPos(t), g = cargo.g; g.visible = true; g.position.copy(at('sky', P.x, P.y, P.z));
          g.rotation.set(-0.045 * sstep(45.85, 46.45, t) + 0.01 * Math.sin(t * 1.3), PI, 0.05 + 0.035 * Math.sin(t * 0.9));
          for (const p of cargo.props) p.rotation.z = -t * 13.5; for (const b of cargo.blades) b.rotation.z = t * 2.1;
          cargo.setGear(sstep(45.95, 46.5, t)); g.userData.beacon.visible = (t * 1.6) % 1 < 0.22; g.userData.navL.scale.setScalar((t * 1.1) % 1 < 0.1 ? 1.8 : 1);
          for (const q of cargoPuffs) { q.g.position.copy(at('sky', ...q.p)); q.g.visible = true; }
          const op = 1 - sstep(45.85, 46.4, t); cloudSea.material.opacity = 0.3 + 0.7 * op; cloudSea2.material.opacity = 0.25 + 0.75 * op; for (const cl of skyClouds) { cl.material.opacity = 0.95; cl.receiveShadow = false; }
          tagOn(tagOre, c, 45.97); } } },
    // 46.67 «...a una piscina nueva con agua de mar»: Oregon: Keiko dives into the big pool (46.97); then the gallery window, children at the glass
    oregon: { set: (c) => (c.t < 47.42 ? 'oregon' : 'gallery'), dof: 'auto', cap: 0.86,
      cam: S.cams('oregon', [{ t1: 47.42, pos: [-12.5, 3.4, 13.5], to: [-11.5, 2.8, 12.6], look: [0, 0.4, 0], lookTo: [1.5, -0.5, 0], fov: 46, ease: 'linear' },
        { cut: true, set: 'gallery', pos: [OPOOL.x - 6.5, -5.5, 0.7], to: [OPOOL.x - 6.1, -5.45, 0.72], look: [OPOOL.x + 0.5, -4.4, 0.75], lookTo: [OPOOL.x + 0.5, -4.45, 0.7], fov: 46, fovTo: 44, ease: 'linear' }]),
      act(c) { const t = c.t;
        if (t < 47.42) { const u = (t - 46.55) / 0.85, J = arcJ(clamp01(u), 2.6, 7, 3.0); OP(keiko, t, 'oregon', -5.5 + 7 * u, u < 1 ? J.y : -3.2, -0.5, happyK(t, { yaw: PI / 2, pitch: J.pitch, arch: -0.4 * Math.sin(PI * clamp01(u)), spread: 0.6 }));
          splash(c, at('oregon', -5.0, OPOOL.y, -0.5), 46.6, { r: 1.6, h: 2.5, n: 18, s: 0.9 }); splash(c, at('oregon', 1.2, OPOOL.y, -0.5), 46.97, { r: 2.4, h: 5.0, n: 40, s: 1.3 });
          guy(boss, t, 'oregon', -7, 10.5, { yaw: 0.6, pose: [[46.6, 'idle'], [47.0, 'cheer']], expr: 'happy', at: keiko.face, mouth: 'babble' }); }
        else { const g = clamp01((t - 47.42) / 1.61), z = lerp(4.6, 2.5, 1 - (1 - g) * (1 - g)), tw = sstep(47.9, 48.6, t);
          // she glides in over the kids, slows and noses toward the glass to greet them (head stays in frame)
          // (a little higher, the pectorals spread wide: the fin passes over the kids' heads, never across a face)
          OP(keiko, t, 'gallery', OPOOL.x - 1.45 + 0.25 * tw, -3.75 + 0.1 * Math.sin(t * 1.4), z, happyK(t, { yaw: PI - 0.25 * tw, roll: 0.1, swim: 0.12, hz: 0.7, look: [0.3, -0.2], eyeU: 0.0, eyeL: 0.4, spread: 0.9, pect: 0.1 }));
          for (let i = 0; i < 12; i++) { const k = (t * 0.6 + hash(i, 3)) % 1; spr('bubble', at('gallery', OPOOL.x - 2.6 + (hash(i, 4) - 0.5) * 2, -6 + 6 * k, z + 2 + (hash(i, 5) - 0.5) * 4), 0.12 + 0.08 * hash(i, 6), { op: 0.7 }); }
          // from inside the tank: Keiko glides over us, the kids behind the glass look up at her (faces to camera)
          const kd = [[OPOOL.x + 0.55, 1.5], [OPOOL.x + 0.5, 0.8], [OPOOL.x + 0.6, 0.15]];
          kidsN.forEach((k, i) => { k.vestM.visible = false; guy(k, t, 'gallery', kd[i][0], kd[i][1], { y: -6.6, yaw: -PI / 2 + (i - 1) * 0.2, pose: i === 1 ? [[47.4, 'idle'], [47.8, 'point']] : 'idle', expr: [[47.4, 'shock'], [47.75 + i * 0.1, 'happy']], at: i === 1 && t > 48.3 ? 'cam' : keiko.face, mouth: t > 47.7 ? 0.4 : 0.2, jump: i === 2 ? [47.9, { h: 0.18 }] : null, react: i === 0 ? [48.3, 'laugh'] : null });
            if (i !== 1) for (const s of [-1, 1]) reach(k, s, at('gallery', OPOOL.x + 0.2, -5.85 + 0.08 * s, kd[i][1] - s * 0.18), { pole: [s * 0.6, -1, 0] }); }); } } },
    // 49.03 «En 1998, un avión militar...»: in the grey jet's hold, keepers keep Keiko's skin wet; «avión»: the jet in the grey sky; «Islandia»: it lands on the island,
    // people waving
    iceland: { set: (c) => (c.t < 50.91 ? 'jet' : c.t < 52.47 ? 'skyG' : 'bay'), dof: 'auto', cap: 0.88,
      cam: S.cams('jet', [{ t1: 50.91, pos: [2.9, 2.7, 8.2], to: [2.6, 2.55, 7.0], look: [-1.0, 1.2, 0.0], lookTo: [-1.0, 1.25, 0.2], fov: 50, fovTo: 48, ease: 'linear' },
        { t1: 52.47, cut: true, set: 'skyG', fn: (u, c) => { const pp = V(0, 12, -55 * (c.t - 50.91)); return { pos: pp.clone().add(V(-26 + 5 * u, -9 + 2 * u, -30 + 14 * u)), look: pp.clone().add(V(0, 1, 2)), fov: 52 }; } },
        // «Islandia»: 3/4 from behind the jet as it touches down, tracking it; beyond the runway the crowd, the green-topped cliffs, the sea, the volcano
        { cut: true, set: 'bay', fn: (u, c) => { const P = jetLandX(c.t); return { pos: [AIR.x + P * 0.85 + 82, 3.4 - 0.4 * u, -44], look: [AIR.x + P - 18, 8.5, 14], fov: 46 }; } }]),
      act(c) { const t = c.t;
        if (t < 50.91) { c.shake = 0.004; OP(keiko, t, 'jet', 0, 1.22, 0.2, happyK(t, { swim: 0.02, hz: 0.3, mood: 0.4, look: [0.6, 0.2], eyeU: 0.25 }));
          guy(boss, t, 'jet', -1.75, 1.3, { y: 0.52, yaw: PI / 2 + 0.3, pose: 'idle', expr: 'happy', at: keiko.face, mouth: 'babble', talk: 0.3, lean: 0.2 });
          const sp = keiko.pt(-0.5, 0.75, 1.5 + 0.25 * Math.sin(t * 4)); place(sponge, sp, 0, {}); reach(boss, -1, sp, {});
          guy(keeper2, t, 'jet', -1.75, -2.3, { y: 0.52, yaw: PI / 2 + 0.2, pose: 'idle', expr: 'neutral', at: keiko.face, lean: 0.1 }); reach(keeper2, -1, keiko.pt(-0.6, 0.6, -0.9), {});
          guy(keeper, t, 'jet', 0.5, -5.2, { yaw: -0.15, pose: 'hold', expr: 'happy', at: boss, mouth: 'babble', y: 0 }); }
        else if (t < 52.47) { jetSky.g.position.set(0, 12, -55 * (t - 50.91)); jetSky.g.rotation.set(0, PI, 0.06 * Math.sin(t * 0.9)); for (const g of jetSky.gear.children) g.visible = false; }
        else { const td = 52.57, x = jetLandX(t), h = Math.max(0, 1.6 * (td - t) * 6) + 4.2;
          jetLand.g.position.set(x, h + 0.6, 0); jetLand.g.rotation.set(t < td ? -0.06 : -0.06 * Math.exp(-(t - td) * 6), -PI / 2, 0);
          if (t > td) { for (let i = 0; i < 6; i++) spr('smoke', at('bay', AIR.x + x + 8 + i * 1.5, 0.9 + 0.4 * i * (t - td), (i % 2 ? 2.7 : -2.7)), 1.5 + 2 * (t - td), { op: 0.6 * (1 - clamp01((t - td) / 0.7)) }); c.shake = 0.02 * Math.exp(-(t - td) * 8); }
          [vill[0], vill[1], vill[2]].forEach((v, i) => guy(v, t, 'bay', AIR.x - 31 + i * 1.4, 15.9, { y: 0.6, yaw: PI + 0.7, pose: i === 1 ? 'cheer' : 'wave', expr: 'happy', at: jetLand.g, mouth: 'babble', jump: i === 2 ? [52.8, { h: 0.2 }] : null }));
          holdIn(vill[0], flagH, 1, { f: 0.3, dy: 0.1, toFace: true, rz: 0.2 * Math.sin(t * 7) }); } } },
    // 53.23 «...a una bahía cerrada con redes»: aerial on the sea pen in the bay; Keiko blows (54.33); puffins
    pen: { set: 'bayP', dof: false, cap: 0.86,
      // high and wide over the bay: the ring of floats, the keepers' hut, the green-topped cliffs around; Keiko swims along the net
      // inside the floats, blows (54.33); the boss and a keeper on the far walkway by the hut, never between us and Keiko
      cam: S.cams('bayP', [{ pos: [-13, 8.6, 21.5], to: [-11.6, 8.0, 19.8], look: [8.5, 2.8, 1.5], lookTo: [8.3, 2.6, 1.8], fov: 53, fovTo: 50, ease: 'glide' }]),
      act(c) { const t = c.t, a = 0.58 + 0.17 * (t - 53.23), Rk = 9.6; OP(keiko, t, 'bayP', Rk * Math.cos(a), -0.52 + 0.1 * Math.sin(t * 2), Rk * Math.sin(a), happyK(t, { yaw: Math.atan2(Math.sin(a), -Math.cos(a)) + PI, turn: -0.35, swim: 0.1, pitch: 0.05 }));
        spout(c, keiko.blowW(), 54.33, { s: 1.0 }); foamAt(c, keiko.pt(0, 0.5, 1.5), 1.4, 5, 0.6); const kp = toLocal('bayP', keiko.root.position);
        { const ab = -0.42; guy(boss, t, 'bayP', 12 * Math.cos(ab), 12 * Math.sin(ab), { y: 0.45, face: [kp.x, kp.z], pose: [[53.2, 'idle'], [54.35, 'point']], expr: [[53.2, 'happy'], [54.35, 'shock'], [54.8, 'happy']], at: keiko.face, mouth: 'babble' }); }
        guy(keeper, t, 'bayP', 12 * Math.cos(-0.2), 12 * Math.sin(-0.2), { y: 0.45, face: [kp.x, kp.z], pose: 'idle', expr: 'happy', at: keiko.face, react: [54.4, 'laugh'] });
        for (let i = 0; i < 6; i++) { const b = t * 0.9 + i * 0.8; spr('bird', at('bayP', -4 + 6 * Math.cos(b + i) + i * 2.2, 7 + 1.2 * Math.sin(b * 1.3 + i), -3 + 4 * Math.sin(b)), 0.6, { rot: 0.3 * Math.sin(t * 9 + i), col: '#2a2a2a' }); } } },
    // 55.55 «Allí aprende a seguir a un barco en mar abierto»: a lateral tracking shot: the orange boat, Keiko porpoising in its wake (56.75)
    boat: { set: 'bay', dof: 'auto', hand: 'operator', cap: 0.88,
      // «Allí»: ahead of the boat, looking back into the bay (cliffs, the pen far behind): the keepers, Keiko in the wake, her jump
      // toward us at «barco»; cut at «en mar abierto»: behind Keiko, the boat ahead of her and the open horizon (no pen, no cliffs)
      cam: S.cams('bay', [{ t1: 57.19, fn: (u, c) => { const B = boatB(c.t), K = boatK(c.t);
          return { pos: [B.x - lerp(3.6, 3.2, u), lerp(2.7, 2.4, u), B.z + lerp(10.5, 9.6, u)], look: [B.x - 1.2, 0.35, lerp(B.z, K.z, 0.5)], fov: 46 }; } },
        { cut: true, fn: (u, c) => { const B = boatB(c.t), K = boatK(c.t);
          const e = sstep(0.25, 1, u); return { pos: [K.x - lerp(3.6, 4.3, e), lerp(1.9, 2.6, e), K.z - lerp(6.6, 9.6, e)], look: [K.x + lerp(1.1, 0.75, e), 0.2, K.z + 4.2], fov: 44 }; } }]),
      act(c) { const t = c.t, B = boatB(t), K = boatK(t), y = wl('bay', B.x, B.z, t), hd = Math.atan2(0.6 * 0.9 * Math.cos((t - 55.55) * 0.9), 5.6);
        airG.visible = false; for (const s of bayStacks) s.visible = false;
        rib.position.set(B.x, 0.05 + y, B.z); rib.rotation.set(0.04 * Math.sin(t * 3), hd, 0.03 * Math.sin(t * 2.4)); rib.visible = true; rib.userData.motor.rotation.y = 0.1 * Math.sin(t * 2); rib.updateMatrixWorld(true);
        const rp = (lx, lz) => rib.localToWorld(V(lx, 0.12, lz)).sub(O.bay);
        { const p = rp(0, -0.2); guy(boss, t, 'bay', p.x, p.z, { y: p.y, yaw: hd, pose: [[55.5, 'idle'], [56.95, 'cheer'], [57.6, 'idle']], expr: 'happy', at: keiko.face, mouth: 'babble' }); }
        { const p = rp(0.2, -1.9); guy(keeper, t, 'bay', p.x, p.z, { y: p.y, yaw: hd + PI - 0.4, pose: [[55.5, 'point'], [57.2, 'cheer']], expr: 'happy', at: keiko.face, mouth: 'babble', react: [56.9, 'laugh'] }); }
        const jp = clamp01((t - 56.3) / 0.72), J = arcJ(jp, 1.3, 4.5, 1.2), air = jp > 0 && jp < 1;
        OP(keiko, t, 'bay', K.x, air ? J.y : -0.45 + 0.15 * Math.sin(t * 3), K.z + (air ? 1.2 * Math.sin(PI * jp) : 0), happyK(t, { yaw: hd, pitch: air ? J.pitch : 0.04 * Math.sin(t * 3), arch: air ? -0.3 * Math.sin(PI * jp) : 0, swim: 0.16, hz: 1.0, look: [0.6, 0.25] }));
        const kAt = (dz) => { const K2 = boatK(56.3 + dz / 5.6); return at('bay', K2.x, 0, K2.z + dz); };
        splash(c, kAt(0.6), 56.36, { r: 1.4, h: 2.4, n: 20, mist: false }); splash(c, kAt(4.6), 56.98, { r: 1.2, h: 2.0, n: 16, mist: false });
        // the wake behind the boat
        for (let i = 0; i < 12; i++) { const k = i / 12, Bk = boatB(t - 0.1 - k * 1.4), x = Bk.x + (i % 2 ? 1 : -1) * (0.45 + k * 1.3); spr('foam', at('bay', x, 0.04 + wl('bay', x, Bk.z - 2.2, t), Bk.z - 2.2), 0.34 + k * 0.24, { op: 0.45 * (1 - k), rot: i }); } } },
    // 58.35 «Y en julio de 2002...»: a calm golden sea; the boat stops; the keepers wait, holding their breath; the bent fin glides by
    free: { set: 'sea', dof: 'auto', hand: 'calm', cap: 0.9,
      cam: S.cams('sea', [{ pos: [-1.8, 0.8, 15.2], to: [-1.3, 0.8, 14.6], look: [0.25, 0.3, 6.2], lookTo: [0.3, 0.35, 6.2], fov: 42, fovTo: 40, ease: 'linear' }]),
      act(c) { const t = c.t; ribIn(c, t, 'sea', 0, 6.2, PI / 2 + 0.2);
        const rp = (lx, lz) => ribS.localToWorld(V(lx, 0.12, lz)).sub(O.sea);
        { const p = rp(0, 0.3); guy(boss, t, 'sea', p.x, p.z, { y: p.y, yaw: 0.15, pose: 'idle', expr: [[58.3, 'neutral'], [59.4, 'shock']], at: keiko.root, headPitch: 0.1, mouth: 0.08 }); handsToFace(boss, 0.4 * sstep(59.2, 59.7, t)); }
        { const p = rp(0.3, -1.6); guy(keeper, t, 'sea', p.x, p.z, { y: p.y, yaw: 0.35, pose: 'idle', expr: [[58.3, 'neutral'], [59.0, 'shock']], at: keiko.root, mouth: 0.1 }); crossArms(keeper, sstep(58.4, 58.9, t)); }
        { const p = rp(-0.4, 1.6); guy(keeper2, t, 'sea', p.x, p.z, { y: p.y, yaw: -0.3, pose: 'idle', expr: 'neutral', at: keiko.root, headPitch: 0.1 }); chin(keeper2, sstep(58.5, 59.0, t)); }
        const x = lerp(-3.0, -2.5, (t - 58.35) / 1.86), sf = sstep(58.45, 59.1, t); if (t > 58.62) OP(keiko, t, 'sea', x, lerp(-0.75, -0.35, sf) + wl('sea', x, 8.6, t) * 0.5, 8.6, happyK(t, { yaw: PI / 2 - 0.25, pitch: 0.26 * sf, swim: 0.06, mood: 0.6, look: [0.3, 0.35] }));
        spout(c, keiko.blowW(), 59.45, { s: 1.0 });
        if (t > 58.62) foamAt(c, keiko.pt(0, 0.9, -0.1), 0.9, 6, 0.6); for (let i = 0; i < 7; i++) spr('spark', at('sea', -10 + i * 3.5 + Math.sin(t + i), 0.2, -14 - i * 5), 1.1, { add: true, op: 0.4 + 0.4 * Math.sin(t * 5 + i), col: '#ffe0a8' }); } },
    // 60.21 «¡Keiko es libre!»: a huge jump against the sun (60.65), the keepers cheer (61.05)
    free2: { set: 'sea', dof: false, cap: 0.68,
      // the reverse of «free»: a high crane over the keepers in the boat, the low sun behind us: Keiko bursts out at «Keiko» (60.21), tops at «libre» (60.75)
      cam: S.cams('sea', [{ pos: [1.0, 5.0, -0.4], to: [0.8, 4.7, 0.3], look: [-0.3, 1.6, 16], lookTo: [-0.4, 1.8, 16], fov: 48, fovTo: 47, ease: 'linear' }]),
      act(c) { const t = c.t; ribIn(c, t, 'sea', 0, 6.2, PI / 2 + 0.2);
        const rp = (lx, lz) => ribS.localToWorld(V(lx, 0.12, lz)).sub(O.sea);
        [[boss, 0, 0.3], [keeper2, -0.4, 1.6]].forEach(([k, lx, lz], i) => { const p = rp(lx, lz); guy(k, t, 'sea', p.x, p.z, { y: p.y, yaw: 0.15 * (i - 1), pose: [[60.2, 'idle'], [60.8 + i * 0.07, 'cheer']], expr: [[60.2, 'shock'], [60.75, 'happy']], at: keiko.face, mouth: t > 60.8 ? 0.5 : 0.15, jump: i === 1 ? [60.95, { h: 0.12 }] : null, react: i === 0 ? [60.3, 'flinch'] : null }); });
        // a diagonal leap (from far right to nearer left) so the whole arc fits the frame
        const u = (t - 60.19) / 1.16, J = arcJ(clamp01(u), 4.6, 6.8, 2.0);
        keiko.root.visible = u > -0.05 && u < 1.0; if (u > -0.05 && u < 1.0) OP(keiko, t, 'sea', 2.6 - 5.8 * u, J.y, 16 - 3.5 * u, { yaw: -2.13, pitch: J.pitch, arch: -0.6 * Math.sin(PI * clamp01(u)), mood: 1, eyeU: 0.0, eyeL: 0.4, look: [0.2, 0.3], pect: 0.4, spread: 0.8, swim: 0.05, tailBeat: 0.25 * Math.sin(t * 6) });
        splash(c, at('sea', 2.3, 0, 15.8), 60.2, { r: 2.2, h: 5.0, n: 40, s: 1.3 }); splash(c, at('sea', -3.5, 0, 12.3), 61.32, { r: 2.4, h: 5.5, n: 40, s: 1.4 });
        if (u > 0 && u < 1) for (let i = 0; i < 18; i++) { const k = (t * 1.4 + hash(i, 3)) % 1, p = keiko.pt((hash(i, 4) - 0.5) * 1.3, -0.4, (hash(i, 5) - 0.5) * 5.6); p.y -= k * 2.5; if (p.y > 0.05) spr('drop', p, 0.16, { col: '#ffe8c8' }); } } },
    // 61.55 «Es la primera orca de acuario que devuelven al mar»: Keiko swims away toward the horizon, the camera at water level
    free3: { set: 'seaB', dof: 'auto', hand: 'calm',
      // low over the water, 3/4 from behind on her right: the white eye patch, the bent fin; she pulls away toward the sunset
      cam: S.cams('sea', [{ fn: (u, c) => { const K = free3K(c.t); return { pos: [K.x + lerp(6.2, 5.4, u), lerp(0.6, 0.8, u), K.z + lerp(5.2, 8.2, u)], look: [K.x + 0.5, 0.15, K.z - 0.6], fov: lerp(46, 40, u) }; } }]),
      act(c) { const t = c.t, K = free3K(t), por = Math.sin(t * 2.6); seaA.mesh.receiveShadow = false; // the low sun laid her shadow on the sea as a flat black disc
        OP(keiko, t, 'sea', K.x, -0.14 + 0.14 * por + wl('sea', K.x, K.z, t) * 0.5, K.z, happyK(t, { yaw: K.yaw, pitch: 0.04 - 0.05 * Math.cos(t * 2.6), swim: 0.1, hz: 0.8, mood: 1, pect: 0.3, look: [0.5, 0.2] }));
        spout(c, keiko.blowW(), 62.9, { s: 1.1 });
        // the wake: only behind the flukes
        for (let i = 0; i < 12; i++) { const k = i / 12, p = keiko.pt((i % 2 ? 1 : -1) * (0.4 + k * 1.3), 0, -3.4 - k * 2.8); p.y = 0.04 + wl('sea', p.x, p.z, t); spr('foam', p, 0.26 + k * 0.12, { op: 0.55 * (1 - k), rot: i }); }
        for (let i = 0; i < 9; i++) spr('spark', at('sea', -6 + i * 1.6 + Math.sin(t * 0.9 + i), 0.18, -40 - i * 6), 1.6, { add: true, op: 0.4 + 0.4 * Math.sin(t * 5 + i * 2), col: '#ffe0a8' }); } },
    // 64.63 «Todo ha costado unos 20 millones de dólares»: the adding machine prints an endless receipt; the total, circled (66.15); the accountant takes his glasses off
    cost: { set: 'bill', dof: 'auto',
      cam: S.cams('bill', [{ t1: 65.45, pos: [1.6, 1.45, 2.2], to: [1.3, 1.35, 1.8], look: [0.45, 0.85, -0.6], lookTo: [0.45, 0.8, -0.55], fov: 46, fovTo: 44, ease: 'linear' },
        { t1: 66.7, cut: true, pos: [0.24, 1.7, 0.08], to: [0.2, 1.6, -0.05], look: [0.15, 1.0, -0.42], lookTo: [0.15, 1.02, -0.43], fov: 40, fovTo: 36, ease: 'cutIn' },
        { cut: true, pos: [1.1, 1.55, 1.7], to: [0.9, 1.52, 1.25], look: [0.12, 1.3, -1.5], lookTo: [0.12, 1.32, -1.5], fov: 40, fovTo: 38, ease: 'linear' }]),
      act(c) { const t = c.t, p = sstep(64.63, 66.0, t), circ = sstep(65.95, 66.45, t);
        rcptD.draw(circ.toFixed(2), receiptDraw(circ)); rcptTex.offset.y = (1 - p) * 0.86;
                seated(acct, t, 'bill', 0.12, -1.55, 0.5, { yaw: 0, pose: 'idle', expr: [[64.5, 'neutral'], [66.1, 'shock']], at: [[64.5, calcG], [66.75, 'cam']], mouth: t > 66.2 ? 0.35 : 0, headPitch: t < 66.7 ? 0.25 : 0, browLift: t > 66.1 ? 10 : 0 });
        if (t < 66.7) { reach(acct, -1, calcG.localToWorld(V(0.06 + 0.03 * Math.sin(t * 18), 0.18, 0.05)), {}); reach(acct, 1, calcG.localToWorld(V(-0.2, 0.17, 0.1)), {}); }
        else { const k = sstep(66.75, 67.05, t), g0 = front(acct, 0.36, 0, 0.0), g1 = front(acct, 0.42, -0.32, -0.12); const gp = t > 67.0 ? g0.clone().lerp(g1, sstep(67.0, 67.35, t)) : g0;
          if (t > 67.0) { place(glassesP, gp, acct.root.rotation.y, {}); } reach(acct, -1, t > 66.75 ? gp : front(acct, 0.3, -0.2, -0.75), { toFace: true }); }
        if (t > 66.15 && t < 66.6) for (let i = 0; i < 5; i++) spr('coin', calcG.localToWorld(V((i - 2) * 0.08, 0.3 + 0.4 * (t - 66.15) + 0.05 * i, 0.1)), 0.09 * popK(t, 66.15 + i * 0.04), {}); } },
    // 67.63 «Nada más de mil kilómetros,»: the chart: the dotted line runs from Iceland to Norway, the fin marker, the km counter
    swim: { set: 'map', dof: 'auto', cap: 0.86,
      // a travelling over the chart from ISLANDIA to NORUEGA (both read whole); the km tag stays on screen: +1.000 at «mil» (68.31), +1.400 by 69.2
      cam: S.cams('map', [{ pos: [-0.72, 2.95, 1.25], to: [1.12, 2.85, 1.95], look: [-0.78, 0.96, -0.55], lookTo: [1.1, 0.96, 0.22], fov: 46, fovTo: 45, ease: 'io' }]),
      act(c) { const t = c.t, k = sstep(67.7, 69.15, t) * 0.92 + 0.08 * clamp01((t - 67.7) / 1.45); mapD.draw(Math.round(k * 160), mapDraw(k));
        const r = mapRoute(k), r2 = mapRoute(Math.min(1, k + 0.01)); finMark.position.set((r[0] - 0.5) * 3.4, 0.97, (r[1] - 0.5) * 3.4); finMark.position.y += 0.01 * Math.sin(t * 8);
        // the cut-out always shows its side to the camera (the route runs left to right), rocking a little as it «swims»
        finMark.rotation.set(0, 0.12 * Math.sin(t * 2.2), 0.06 * Math.sin(t * 5));
        const km = t < 68.31 ? 1000 * (1 - Math.pow(1 - clamp01((t - 67.72) / 0.59), 2)) : 1000 + 400 * sstep(68.31, 69.2, t), kr = Math.round(km / 10) * 10;
        kmD.draw(kr, kmDraw(kr, true)); if (t > 67.72) { tagKm.visible = true; tagKm.userData.k = popK(t, 67.72, 0.3) * (1 + 0.12 * pulse(t, 68.29, 68.5, 0.08)); tagKm.userData.rot = -0.03 * Math.sin(PI * clamp01((t - 68.31) / 0.25)); } } },
    // 69.31 «hasta Noruega.»: the bent fin enters the fjord between huge mountains
    norway: { set: 'fjord', dof: false,
      cam: S.cams('fjord', [{ pos: [-14, 1.1, 9.5], to: [-12.5, 1.2, 9.0], look: [20, 6, -3], lookTo: [18, 5, -3], fov: 46, ease: 'linear' }]),
      act(c) { const t = c.t, x = lerp(15, 9.5, (t - 69.31) / 1.13); OP(keiko, t, 'fjord', x, -0.62 + wl('fjord', x, 4, t) * 0.6, 4, happyK(t, { yaw: -PI / 2, swim: 0.1, mood: 0.6 }));
        foamAt(c, keiko.pt(0, 0.9, -0.1), 0.9, 6, 0.7); for (let i = 0; i < 3; i++) { const b = t * 1.1 + i * 2; spr('bird', at('fjord', -4 + 6 * Math.cos(b) + i * 4, 9 + Math.sin(b * 2), -2 + 4 * Math.sin(b)), 0.7, { col: '#f4f4f4', rot: 0.4 * Math.sin(t * 9 + i) }); } } },
    // 70.44 «¿Y qué busca allí?»: Keiko rises vertically (spyhop) and looks around, curious (blow 70.74)
    search: { set: 'fjord', dof: 'auto', hand: 'calm', cap: 0.88,
      cam: S.cams('fjord', [{ pos: [9.2, 0.75, 9.6], to: [8.2, 0.85, 8.4], look: [5.6, 1.5, 2.0], lookTo: [5.7, 1.65, 2.0], fov: 42, fovTo: 40, ease: 'linear' }]),
      act(c) { const t = c.t, up = sstep(70.45, 71.0, t), yaw = lerp(2.0, 1.05, sstep(71.0, 71.9, t)) + 0.15 * Math.sin(t * 3) * up;
        OP(keiko, t, 'fjord', 5.6, lerp(-0.9, -0.4, up) + 0.06 * Math.sin(t * 2.5), 2.0, happyK(t, { yaw, pitch: lerp(0.15, 1.38, up), swim: 0.02, pect: 0.3, spread: 0.6, look: [lerp(0.3, -0.5, sstep(71.0, 71.9, t)), 0.3], mood: 0.6, pupil: 1.15 }));
        spout(c, keiko.blowW(), 70.74, { s: 0.8 }); foamAt(c, at('fjord', 5.3, 0.1, 1.5), 1.0, 6, 0.45); } },
    // 72.04 «Personas.»: the reverse angle from behind Keiko's head: the village pier, people waving
    kids: { set: 'fjord', dof: 'auto',
      cam: S.cams('fjord', [{ pos: [6.6, 3.3, 6.8], to: [6.4, 3.2, 6.2], look: [0.0, 1.9, -9.6], lookTo: [0.0, 1.9, -9.6], fov: 32, fovTo: 30, ease: 'linear' }]),
      act(c) { const t = c.t; OP(keiko, t, 'fjord', 5.6, -0.42 + 0.06 * Math.sin(t * 2.5), 2.0, happyK(t, { yaw: PI + 0.25, pitch: 1.38, swim: 0.02, pect: 0.3, spread: 0.6, look: [0.6, 0.2], mood: 1, pupil: 1.2 }));
        pierPeople(c, t, 0); } },
    // 72.91 «Se acerca a un pueblo,»: Keiko swims to the village pier; people point and run to see him
    kids2: { set: 'fjord', dof: 'auto', hand: 'operator', cap: 0.88,
      cam: S.cams('fjord', [{ pos: [10.5, 1.9, 10.5], to: [8.4, 1.8, 8.2], look: [1.0, 1.4, -9], lookTo: [0.8, 1.3, -9.5], fov: 46, fovTo: 44, ease: 'linear' }]),
      act(c) { const t = c.t, u = (t - 72.91) / 1.32, x = lerp(6.5, 3.6, u), z = lerp(3.5, -3.0, u);
        OP(keiko, t, 'fjord', x, -0.62 + wl('fjord', x, z, t) * 0.5, z, happyK(t, { yaw: Math.atan2(3.6 - 6.5, -3.0 - 3.5), swim: 0.12, hz: 0.9 })); foamAt(c, keiko.pt(0, 0.8, 1.5), 1.3, 6, 0.7);
        pierPeople(c, t, 1); } },
    // 74.23 «...y deja que los niños se suban a su lomo.»: a child sits on Keiko's back by the pier; others pat him from a boat; laughter
    kids3: { set: 'fjord', dof: 'auto', hand: 'calm', cap: 0.88,
      cam: S.cams('fjord', [{ pos: [2.4, 0.5, -2.4], to: [2.7, 0.55, -3.2], look: [3.1, 0.6, -9.0], lookTo: [3.1, 0.62, -9.2], fov: 44, fovTo: 41, ease: 'linear' }]),
      act(c) { const t = c.t, bob = 0.06 * Math.sin(t * 2.2);
        OP(keiko, t, 'fjord', 3.15, -0.16 + bob, -9.4, happyK(t, { yaw: 0.5, pitch: 0.19, swim: 0.03, hz: 0.4, mood: 1, eyeU: 0.9 * pulse((t + 0.4) % 3.6, 0, 0.16, 0.05), eyeL: 0.5, tilt: 0, look: [0.2, 0.05], tailBeat: 0.5 * pulse(t, 75.8, 76.3, 0.15) * Math.sin((t - 75.8) * 14) }));
        const seat = toLocal('fjord', keiko.pt(0, 0.86, 0.75));
        guy(kidsN[0], t, 'fjord', seat.x, seat.z, { y: seat.y - 0.36 * 0.58, sit: 1, yaw: 0.4, pose: [[74.2, 'idle'], [75.0, 'cheer'], [75.6, 'idle']], expr: 'happy', at: 'cam', mouth: t > 74.9 ? 0.5 : 0.2, react: [74.9, 'laugh'] });
        for (const s of [-1, 1]) reach(kidsN[0], s, keiko.pt(s * 0.45, 0.75, 1.05), { pole: [s * 0.6, -1, 0] });
        peopleBoat.position.set(6.0, 0.05 + 0.04 * Math.sin(t * 1.7), -9.6); peopleBoat.rotation.set(0.02 * Math.sin(t * 2), -0.15, 0.03 * Math.sin(t * 1.6)); peopleBoat.visible = true;
        [[kidsN[1], 5.5, -9.0], [kidsN[2], 5.7, -10.6]].forEach(([k, x, z], i) => { guy(k, t, 'fjord', x, z, { y: 0.2, yaw: -PI / 2 + 0.2, pose: 'idle', expr: 'happy', at: keiko.face, lean: 0.35, react: [74.95 + i * 0.15, 'laugh'], mouth: 0.3 });
          reach(k, -1, keiko.pt(0.7, 0.2, i ? -0.6 : 0.5 + 0.15 * Math.sin(t * 5)), {}); });
        guy(vill[1], t, 'fjord', 1.2, -10.5, { y: 1.13, yaw: PI / 2, pose: 'idle', expr: 'happy', at: kidsN[0], react: [74.95, 'laugh'], mouth: 'babble' }); clap(vill[1], t, sstep(75.2, 75.4, t));
        splash(c, keiko.pt(0, 0, -3.3), 76.03, { r: 1.4, h: 2.4, n: 22, s: 0.9 });
        { const ft = keiko.pt(0, 0, -3.1); ft.y = at('fjord', 0, 0.02, 0).y; foamAt(c, ft, 1.1, 6, 0.55); } } },
    // 76.75 «Murió al año siguiente, de una neumonía,»: the fjord in December: snow, still water, no fin; the keeper on the pier, head down
    end: { set: 'fjordW', dof: 'auto', hand: 'calm',
      cam: S.cams('fjordW', [{ pos: [-7.2, 1.9, 9.5], to: [-5.0, 1.95, 5.0], look: [0.2, 2.4, -8.0], lookTo: [0.2, 2.45, -7.5], fov: 44, fovTo: 40, ease: 'linear' }]),
      act(c) { const t = c.t; guy(boss, t, 'fjordW', 0.2, -7.0, { y: 1.13, yaw: 0.15, pose: 'pocket', expr: 'sad', headPitch: 0.38, look: [0, -0.6], blink: null });
        snow(c, t, 'fjordW', 0, -4, 16); } },
    // 79.39 «...con unos 27 años.»: his hands hold two photos: the calf in Iceland, 1979, and Keiko in the fjord
    end2: { set: 'fjordW', dof: 'auto', hand: 'calm', cap: 0.86,
      cam: S.cams('fjordW', [{ pos: [0.7, 2.25, -3.9], to: [0.55, 2.24, -4.4], look: [0.22, 2.3, -6.8], lookTo: [0.22, 2.3, -6.8], fov: 40, fovTo: 37, ease: 'linear' }]),
      // 'tired' (heavy lids, the sad mouth, soft brows): the engine's 'sad' brows meet low in the middle and read as a frown here
        act(c) { const t = c.t; guy(boss, t, 'fjordW', 0.2, -7.0, { y: 1.13, yaw: 0.15, pose: 'idle', expr: 'tired', headPitch: 0.18, at: [[79.3, photos[0]], [80.45, photos[1]]], blink: null, browLift: 4 });
        holdIn(boss, photos[0], -1, { f: 0.5, r: 0.16, dy: -0.6, rx: -0.35, rz: 0.08 }); holdIn(boss, photos[1], 1, { f: 0.52, r: 0.16, dy: -0.58, rx: -0.35, rz: -0.1 });
        // held by the bottom edge from behind: the photo sits in front of the fingers and above them, the drawn orca in full view
        for (const p of photos) { p.scale.setScalar(1.5); p.position.add(V(0, 0.105, 0.07).applyEuler(p.rotation)); }
        snow(c, t, 'fjordW', 0, -6.5, 5); } },
    // 81.39 «Los niños del pueblo le hicieron una tumba de piedras.»: on the snowy shore the children build a cairn; the last stone (83.64) from the yellow coat
    end3: { set: 'fjordW', dof: 'auto',
      cam: S.cams('fjordW', [{ pos: [13.45, 2.45, -18.15], to: [13.2, 2.36, -18.45], look: [7.8, 0.9, -24.62], lookTo: [7.82, 0.95, -24.62], fov: 50, fovTo: 49.5, ease: 'linear' }]),
      act(c) { const t = c.t, T = [81.95, 82.5, 83.0, 83.43], who = [2, 1, 3, 0]; // 3 = the keeper; the top stone lands on «piedras»
        cairn.forEach((s, i) => { s.visible = i < 10 || t > T[i - 10] - 0.02; if (i >= 10) s.scale.setScalar((1 - (i >= 13 ? 3 : i >= 11 ? 2 : 1) * 0.12) * popK(t, T[i - 10], 0.2)); });
        const tgt = (j) => { fj.updateMatrixWorld(true); return cairn[10 + j].getWorldPosition(V()); }, top = at('fjordW', 8, 1.6, -24);
        const pos = [[9.6, -24.9], [6.6, -23.4], [8.0, -25.6]];
        // who looks at whom: each child watches the one placing a stone, then they look at each other
        const looks = [[[81.3, kidsN[2]], [82.3, kidsN[1]], [82.75, boss], [83.08, top], [83.55, kidsN[1]]],
          [[81.3, kidsN[2]], [82.05, top], [82.62, boss], [83.1, kidsN[0]], [83.55, kidsN[2]]],
          [[81.3, top], [82.05, kidsN[1]], [82.6, boss], [83.1, kidsN[0]], [83.6, kidsN[1]]]];
        kidsN.forEach((k, i) => { k.vestM.visible = true; const myT = T.filter((x, j) => who[j] === i), next = myT.find((x) => x > t - 0.15), carrying = next != null && next - t < 1.6;
          const near = next != null ? 1 - sstep(next + 0.05, next + 0.6, t) : 0;
          guy(k, t, 'fjordW', pos[i][0], pos[i][1], { y: 0.5, face: [8, -24], pose: 'idle', expr: i === 0 ? [[81.3, 'sad'], [83.5, 'happy']] : 'sad', at: looks[i], lean: 0.3 * near,
            react: myT.length ? [myT[0] + 0.15, 'nod'] : null, headPitch: i === 1 && t > 83.55 ? -0.05 : 0 });
          if (carrying && next != null) { const j = T.indexOf(next), hp = front(k, 0.45, 0, -0.62).lerp(tgt(j), sstep(next - 0.35, next, t)); place(stoneH[i], hp, 0, { s: 0.9 }); stoneH[i].visible = t < next; reach(k, -1, hp.clone().add(V(0.1, 0, 0)), {}); reach(k, 1, hp.clone().add(V(-0.1, 0, 0)), {}); } });
        // the keeper: hands in his pockets, watching; he crouches for a stone from the snow (82.4), lifts it and lays it on the
        // cairn himself (83.0), steps back, looks at the boy who puts the last one on top, nods, a hand on his chest
        const G = at('fjordW', 7.32, 0.62, -23.6), D = { dur: 0.3 };
        guy(boss, t, 'fjordW', 7.05, -24.08, { y: 0.5, face: [8, -24], pose: [[81.3, 'pocket'], [82.1, 'idle']], expr: 'sad',
          at: [[81.3, kidsN[2]], [82.05, kidsN[1]], [82.2, G], [82.62, tgt(2)], [83.1, kidsN[0]]], headPitch: 0.12,
          kneel: [[81.3, 0], [82.15, 0.85, D], [82.5, 0.12, D], [82.95, 0, D]], lean: [[81.3, 0], [82.15, 0.32, D], [82.5, 0.12, D], [82.72, 0.42, D], [83.08, 0.05, D]],
          react: [[81.98, 'nod'], [83.6, 'nod']] });
        if (t > 82.12 && t < 83.25) { const r = rightOf(boss.root), chest = front(boss, 0.46, 0, -0.72), tg = tgt(2);
          const hp = t < 82.48 ? G.clone() : t < 82.75 ? G.clone().lerp(chest, sstep(82.48, 82.75, t)) : chest.clone().lerp(tg, sstep(82.75, 83.0, t));
          const w = sstep(82.12, 82.4, t) * (1 - sstep(83.02, 83.25, t));
          if (t > 82.45 && t < 83.0) place(stoneB, hp, 0, { s: 1.15 });
          for (const sd of [-1, 1]) { const h0 = P.handOf(boss, sd); reach(boss, sd, h0.lerp(hp.clone().addScaledVector(r, -sd * 0.14), w), {}); } }
        if (t > 83.55) { const h0 = P.handOf(boss, -1); reach(boss, -1, h0.lerp(front(boss, 0.24, 0.06, -0.62), sstep(83.55, 83.85, t)), { pole: [-0.9, -1, 0] }); }
        snow(c, t, 'fjordW', 8, -23, 7); } },
    // 84.50 «En la película, a Willy lo liberaba un niño.»: the cinema screen again: on a sandy beach a boy waves goodbye to the film's
    // orca, which swims away out in the bay (no jump, no rocks, no jetty)
    end4: { set: 'sea', dof: false, cap: 0.86,
      // low behind the boy's shoulder, a slow push toward the bay
      cam: S.cams('sea', [{ pos: [-38.6, 1.65, 39.2], to: [-38.6, 1.55, 38.2], look: [-38.95, 0.85, 22.0], lookTo: [-38.85, 0.8, 21.0], fov: 43, fovTo: 41, ease: 'linear' }]),
      act(c) { const t = c.t; filmOn(c);
        // the boy at the water's edge waves; the orca, 6 m out, turns its head back to him at «Willy» (85.75) and blows (85.82),
        // then swims off to the open sea and blows again at «niño» (86.83), a last goodbye; he cheers and jumps for joy
        const sy = -1.4 + 2.0 * Math.sqrt(1 - Math.pow((-39.4 + 40.5) / 13, 2) - Math.pow((31.3 - 35) / 7, 2));
        guy(kidA, t, 'sea', -39.4, 31.3, { y: sy, yaw: PI - 0.2, pose: [[84.4, 'wave'], [86.0, 'cheer'], [86.9, 'wave']], expr: 'happy', at: filmO.face, mouth: t > 86.05 ? 0.45 : 0.2, jump: [86.15, { h: 0.2 }] });
        seaA.mesh.receiveShadow = false;
        const s = (t - 84.5) / 3.17, look = sstep(85.55, 85.85, t) * (1 - sstep(86.3, 86.7, t));
        const x = lerp(-37.6, -37.1, s), z = lerp(24.0, 18.6, s), y = -0.42 + 0.12 * look + 0.06 * pulse(t, 86.7, 87.1, 0.15) + wl('sea', x, z, t) * 0.4;
        OP(filmO, t, 'sea', x, y, z, { yaw: PI - 0.12 + 0.55 * look + 0.12 * pulse(t, 86.7, 87.2, 0.2), pitch: 0.04 + 0.22 * look, swim: 0.12 * (1 - look), hz: 0.8, mood: 1, eyeU: 0.05, eyeL: 0.35, look: [0.7, 0.3], pect: 0.2 + 0.3 * look });
        spout(c, filmO.blowW(), 85.82, { s: 0.9 }); spout(c, filmO.blowW(), 86.85, { s: 1.0 });
        // the wake behind the flukes
        for (let i = 0; i < 10; i++) { const k = i / 10, p = filmO.pt((i % 2 ? 1 : -1) * (0.4 + k * 1.2), 0, -3.3 - k * 2.6); p.y = 0.04 + wl('sea', p.x, p.z, t); spr('foam', p, 0.28 + k * 0.12, { op: 0.5 * (1 - k), rot: i }); } } },
    // 87.67 «En la vida real, hicieron falta millones.»: pull back from a wall of thousands of children's letters and drawings, some fly;
    // «millones»: the open sea at sunset, Keiko jumps, free, in slow motion; the shot breathes to the end
    end5: { set: (c) => (c.t < 89.71 ? 'mail' : 'sea'), dof: 'auto',
      cam: S.cams('mail', [{ t1: 89.71, pos: [COLL.x + 0.4, 5.6, 1.3], to: [COLL.x, 6.0, 15.5], look: [COLL.x + 0.35, 5.55, 0], lookTo: [COLL.x, 5.9, 0], fov: 40, fovTo: 46, ease: 'out' },
        { cut: true, set: 'sea', pos: [0.4, 0.95, 13.2], to: [0.1, 4.6, 18.5], look: [0, 2.6, -14], lookTo: [-0.5, 1.2, -34], fov: 50, fovTo: 52, ease: 'io' }]),
      act(c) { const t = c.t;
        if (t < 89.71) { for (let i = 0; i < 26; i++) { const a = t - 87.7 - hash(i, 3) * 1.4; if (a < 0) continue; const p = at('mail', COLL.x - 6 + 12 * hash(i, 4) + a * (0.8 + hash(i, 5)), 2 + 9 * hash(i, 6) + 0.6 * Math.sin(a * 3 + i), 0.3 + a * (1.6 + 2 * hash(i, 7)));
            spr('x', p, 0.55 + 0.3 * hash(i, 8), { map: LTEX[i % 8], rot: a * (2 + hash(i, 9) * 3) }); } }
        else { const u = (t - 89.62) / 2.1, J = arcJ(clamp01(u), 4.2, 11, 2.8);
          OP(keiko, t, 'sea', 5.5 - 11 * u, J.y, -14, { yaw: -PI / 2, pitch: J.pitch, arch: -0.6 * Math.sin(PI * clamp01(u)), mood: 1, eyeU: 0.05, eyeL: 0.35, pect: 0.3, spread: 0.7, swim: 0.04, hz: 0.4, tailBeat: 0.2 * Math.sin(t * 3) });
          splash(c, at('sea', 4.6, 0, -14), 89.82, { r: 2.2, h: 4.2, n: 38, s: 1.3, dur: 2.2, g: 0.45 }); splash(c, at('sea', -4.8, 0, -14), 91.55, { r: 2.4, h: 4.6, n: 38, s: 1.4, dur: 2.0, g: 0.45 });
          if (u > 0 && u < 1) for (let i = 0; i < 18; i++) { const k = (t * 0.7 + hash(i, 3)) % 1, p = keiko.pt((hash(i, 4) - 0.5) * 1.3, -0.4, (hash(i, 5) - 0.5) * 5.6); p.y -= k * 1.4; if (p.y > 0.05) spr('drop', p, 0.15, { col: '#ffe8c8' }); }
          for (let i = 0; i < 7; i++) spr('spark', at('sea', -10 + i * 3.5 + Math.sin(t + i), 0.2, -24 - i * 6), 1.3, { add: true, op: 0.4 + 0.4 * Math.sin(t * 4 + i), col: '#ffe0a8' }); } } },
  };

  // ================================================================ sets: light and sky per place
  const envOf = (e) => { const { sky: cols, ...env } = e; return [env, cols]; };
  const mkSet = (group, e, o = {}) => { const [env, cols] = envOf(e); return { group, env, apply() { if (cols && !o.indoor) skyOf(cols, o)(); else indoor(); seaNow = o.sea || null; if (o.then) o.then(); } }; };
  const parkDay = () => { nightG.visible = false; floodA.intensity = 0; floodB.intensity = 0; for (const b of nightLamps) b.material.color.set('#d8d0b8'); };
  const fjSeason = (w) => { for (const m of fjSummer) m.visible = !w; for (const m of fjWinter) m.visible = w; for (const h of fjHouses) h.userData.snow.visible = w; rowA.visible = !w; rowB.visible = !w; };
  const sets = {
    sea: mkSet(G.sea, RIG.golden({ az: 180, el: 7, fog: ['#f0b88a', 50, 360], sky: { top: '#36508e', mid: '#e89a78', hor: '#ffcf96' } }), { disc: 'sunset', sea: [seaA, 0.75] }),
    // the same sunset, for the shot that looks into the sun at Keiko (free3): a stronger cool fill so she is not a silhouette
    seaB: mkSet(G.sea, RIG.golden({ az: 180, el: 7, fog: ['#f0b88a', 50, 360], sky: { top: '#36508e', mid: '#e89a78', hor: '#ffcf96' }, fill: ['#c4d2f0', 1.35, 'cam', -1], hemi: ['#ffd8b4', '#3a4a6a', 0.85] }), { disc: 'sunset', sea: [seaA, 0.75] }),
    park: mkSet(G.park, RIG.day({ az: 125, el: 52, fog: ['#e6d0ae', 40, 260], sky: { top: '#7a9ac0', mid: '#d8b890', hor: '#f0d0a0' }, warm: 1.0, sat: 1.05 }), { then: parkDay }),
    parkN: mkSet(G.park, RIG.night({ az: 150, el: 40, fog: ['#0d1428', 25, 140] }), { stars: true, then: () => { nightG.visible = true; floodA.intensity = 32; floodB.intensity = 32; for (const b of nightLamps) b.material.color.set('#ffe8b0'); } }),
    capture: mkSet(G.capture, RIG.overcast({ fog: ['#9aa6b0', 35, 280], sky: { top: '#6a7684', mid: '#98a4b0', hor: '#c4ccd4' }, sat: 0.85 }), { sea: [seaC, 0.9] }),
    lobby: mkSet(G.cinema, RIG.interior({ night: true, practical: '#ffc078', fog: ['#2a1418', 10, 46], warm: 0.6 }), { indoor: true }),
    hall: mkSet(G.cinema, RIG.screenGlow({ color: '#c8d8ff', side: 1 }), { indoor: true }),
    kitchen: mkSet(G.kitchen, RIG.interior({ night: true, practical: '#ffc078' }), { indoor: true }),
    calls: mkSet(G.calls, RIG.interior({ az: -60, el: 45, warm: -0.1, practical: '#eef6ff' }), { indoor: true }),
    mail: mkSet(G.mail, RIG.interior({ az: -80, el: 30 }), { indoor: true }),
    bill: mkSet(G.bill, RIG.interior({ az: 10, el: 30 }), { indoor: true }),
    map: mkSet(G.map, RIG.interior({ night: true, practical: '#ffc078' }), { indoor: true }),
    sky: mkSet(G.sky, RIG.golden({ az: 100, el: 14, fog: ['#ffd49e', 700, 2800], sky: { top: '#10265e', mid: '#2f62b8', hor: '#ffc887' }, warm: 0.2, sat: 1.1, exposure: 0.97, bloom: 0.22, bloomThreshold: 1.6, sun: ['#fff0dc', 2.7, RIG.dir(100, 14)], hemi: ['#c8dcff', '#6a6070', 0.75],
      grade: { contrast: 1.1, lift: [0.0, 0.005, 0.02], gamma: [1, 1, 1], gain: [1.0, 1.0, 1.0], split: { shadow: '#2a4a8a', high: '#ffd8b0', amt: 0.12 } } }), { disc: 'dawn', then: () => { cloudSea.material.color.set('#ffffff'); cloudSea2.material.color.set('#e6c8dc'); coastP.visible = true; propPlane.g.visible = false; jetSky.g.visible = false; } }),
    skyG: mkSet(G.sky, RIG.overcast({ fog: ['#a8b0b8', 200, 1300], sky: { top: '#7a8694', mid: '#a4aeb8', hor: '#c8ced4' } }), { then: () => { cloudSea.material.color.set('#eef2f6'); cloudSea2.material.color.set('#aab4be'); coastP.visible = false; propPlane.g.visible = false; jetSky.g.visible = true; } }),
    oregon: mkSet(G.oregon, RIG.overcast({ az: 40, el: 50, fog: ['#b8c4cc', 40, 300], sky: { top: '#7890a8', mid: '#a8b8c8', hor: '#d0d8e0' }, sun: ['#f4f6f8', 1.6, RIG.dir(40, 50)] }), {}),
    gallery: mkSet(G.oregon, RIG.interior({ night: true, fog: ['#1a5a80', 6, 34], bg: '#164a6a', hemi: ['#7ac8f0', '#1a2a3a', 1.15], practical: '#6ac0ee', sun: ['#b8e4ff', 1.9, RIG.dir(-90, 70)], exposure: 1.2 }), { indoor: true }),
    jet: mkSet(G.jet, RIG.tension({ fog: ['#2a1010', 8, 44], bg: '#1a0808', hemi: ['#ff7a6a', '#200808', 0.65], sun: ['#ff6a4a', 1.4, RIG.dir(60, 60)] }), { indoor: true }),
    bayP: mkSet(G.bay, RIG.day({ az: 150, el: 50, exposure: 1.16, fog: ['#d8e6ee', 80, 520], sky: { top: '#3a7ac8', mid: '#a8d0ec', hor: '#eef4f6' } }), { sea: [seaL, 0.6] }),
    bay: mkSet(G.bay, RIG.day({ az: 200, el: 35, fog: ['#c8d8e4', 70, 460], sky: { top: '#4a7ab8', mid: '#a8c8e0', hor: '#e0ecf0' } }), { sea: [seaL, 0.7] }),
    fjord: mkSet(G.fjord, RIG.day({ az: 220, el: 30, fog: ['#b8cad8', 80, 520], sky: { top: '#3a6ab0', mid: '#9cc0dc', hor: '#dce8f0' } }), { sea: [seaN, 0.35], then: () => fjSeason(false) }),
    fjordW: mkSet(G.fjord, RIG.night({ moon: true, az: 200, el: 14, fog: ['#3a4a6a', 40, 340], bg: '#2a3a5a', hemi: ['#8a9ac8', '#1a1a2a', 0.8], exposure: 1.25, sky: { top: '#1a2a5a', mid: '#4a5a8a', hor: '#9a9ac0' } }), { sea: [seaN, 0.08], then: () => fjSeason(true) }),
  };

  return {
    sets, shots, cards: CARDS, css: CSS,
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      nSpr = 0; for (const s of sprites) { s.visible = false; s.scale.set(1, 1, 1); s.renderOrder = 0; }
      for (const p of props) p.visible = false;
      for (const h of huds) { h.visible = false; h.userData.k = 1; h.userData.rot = 0; }
      if (seaNow) updateSea(seaNow[0], t, seaNow[1]);
      // the park never stops: the wheel turns, the coaster runs, the water shimmers
      wheel.userData.rot.rotation.z = t * 0.12; for (const g of wheel.userData.gond) g.rotation.z = -t * 0.12;
      coasterCars.forEach((car, i) => { const u = (t * 0.05 + 1 - i * 0.012) % 1, p = coaster.getPointAt(u), q = coaster.getPointAt((u + 0.003) % 1); car.position.copy(p); car.lookAt(q.clone().add(O.park)); });
      { const F0 = pk.userData.flag, fa = F0.geo.attributes.position.array; for (let i = 0; i < fa.length; i += 3) { const x = F0.base[i]; fa[i + 2] = F0.base[i + 2] + 0.06 * x * Math.sin(0.7 * x - t * 3.2) + 0.02 * x * Math.sin(1.3 * x + F0.base[i + 1] * 0.8 - t * 4.1); } F0.geo.attributes.position.needsUpdate = true; F0.geo.computeVertexNormals(); }
      pk.userData.ponies2.rotation.y = -t * 0.45;
      pk.userData.ponies.rotation.y = t * 0.5; for (const [i, h] of pk.userData.ponies.children.entries()) h.position.y = 0.9 + 0.25 * Math.sin(t * 2.4 + i * 1.3);
      poolTex.offset.set(t * 0.012, t * 0.007); thermD.draw('n', thermDraw(0.5));
      seatGap(false); crewG.visible = false; hmiT.visible = false; beamT.visible = false; jibArm(0.42); jibG.position.set(4.0, 0, 7.0); jibG.rotation.y = 2.3; gateL.rotation.y = 0; gateR.rotation.y = 0; netBag.visible = false; netRope.visible = false; kCord.visible = false;
      for (const p of deskPhones) { p.userData.light.visible = false; p.userData.hs.position.y = 0.11; p.userData.hs.rotation.x = 0; }
      callCtrD.draw(0, counterDraw(0)); worldD.draw(14, worldDraw(14)); mapD.draw(160, mapDraw(1)); creditsD.draw('a', creditsDraw(0.2, 0));
      for (const h of pig.userData.halves) { h.h.position.set(0, 0, 0); h.h.rotation.z = 0; } for (const m of coins) m.visible = false; for (const s of sacks) s.scale.set(1, 1, 1);
      rcptD.draw('0', receiptDraw(0)); rcptTex.offset.y = 0;
      cairn.forEach((s, i) => { s.visible = t > 81.3; s.scale.setScalar(1 - (i < 7 ? 0 : i < 11 ? 1 : i < 13 ? 2 : 3) * 0.12); });
      for (const k of kidsN) k.vestM.visible = true;
      rib.visible = false; ribS.visible = false; peopleBoat.visible = false;
      rowA.position.set(-6, 0.1 + 0.05 * Math.sin(t * 1.3), -14); rowA.rotation.set(0.03 * Math.sin(t * 1.7), 0.4, 0.04 * Math.sin(t * 1.2)); rowB.position.set(7.5, 0.1 + 0.05 * Math.sin(t * 1.1 + 1), -17); rowB.rotation.set(0.03 * Math.sin(t * 1.5), -0.7, 0.04 * Math.sin(t * 1.4));
      jetLand.g.position.set(400, 50, 0); seaA.mesh.receiveShadow = true; airG.visible = true; for (const s of bayStacks) s.visible = true; cloudSea.material.opacity = 1; cloudSea2.material.opacity = 1; for (const cl of skyClouds) cl.receiveShadow = true;
      propPlane.g.position.set(0, 2, 0); jetSky.g.position.set(0, 12, 0);
      for (const g of jetSky.gear.children) g.visible = true;
      // the accountant's glasses come off at 67.0 (a pure function of t)
      const g = t > 67.0 && t < 67.7; if (acctGl !== g) { acct.p.glasses = g ? null : '#2a2a2a'; acct._fk2 = null; acctGl = g; }
      lobbyBulbs.forEach((b, i) => { b.visible = ((t * 4 + i * 0.5) % 3) > 0.4 || i % 3; });
      popcornG.rotation.y = 0.02 * Math.sin(t * 9);
    },
  };
}
