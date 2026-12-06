// "El coronel que contestó a Papá Noel" (Colorado Springs, Navidad de 1955; hoy). Sets, cast, shots and cards for
// videos/noel.txt. A misprinted number in a newspaper ad sends children's calls to the secret hotline of the air
// defence command; the colonel on duty plays Santa, and on Christmas Eve "tracks" his sleigh on the radar.
// Sets: the combat alert center (a plotting board of North America, radar scopes, the red phone), the base under the
// Rockies at night, a 1955 living room, a snowy street of houses, a radio studio, the night sky over the mountains,
// today's call centre and a living room of today.
import * as THREE from 'three';
import { Character } from '../character.js';
import * as K from '../kit.js';
import * as SW from '../swiss.js';
import * as P from '../paris.js';
import * as F from '../fruita.js';
import * as WR from '../war.js';
import * as A from '../alaska.js';
import { Dog } from '../dog.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const box = F.box;
const pulse = (u, a, b) => sstep(a, a + 0.04, u) * (1 - sstep(b - 0.04, b, u));
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, 24), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });

function blinkAt(t) {
  const period = 3.1, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}

// ---------------------------------------------------------------- cast palettes
const SK = '#f2efe8', HAND = '#f0e2cf';
const usaf = (o = {}) => ({ skin: SK, top: o.top || '#45597e', top2: o.top2 || '#36486a', glove: HAND, boot: '#1e1e22', outfit: 'uniform', belt: '#24242a', badge: o.badge,
  hair: o.hair, mop: o.mop, mustache: o.mustache, glasses: o.glasses, blush: '#e8a0a0' });
const shirt = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#2a2420', outfit: 'shirt', button: o.button || '#efe8dc', hair: o.hair, mop: o.mop,
  mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, blush: o.blush || '#e8a0a0',
  hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, pom: o.pom });
const suit = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: '#2a2420', outfit: 'suit', tie: o.tie || '#7a2a2a', hair: o.hair, mop: o.mop, mustache: o.mustache, glasses: o.glasses });
const hoodie = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, pom: o.pom || null,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: o.strings || null, glasses: o.glasses, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090' });
const santaHat = { style: 'santa', hat: '#d8222a', trim: '#f6f4ee', pom: '#f6f4ee' };
const PAL = {
  shoup: usaf({ mop: '#3a2a1e', badge: '#c8c8d0' }),
  dad: shirt('#8a6a4a', '#6e543a', { glasses: '#2a2a2a', mop: '#5a3a22', button: '#d8c8a8' }),
  mom: shirt('#c84a5a', '#a83a4a', { bob: '#6a3a1a', skirt: '#a83a4a' }),
  dj: suit('#5a4a6a', '#4a3a5a', { mop: '#2a2420', mustache: '#2a2420', tie: '#d8a83a' }),
  santa: { skin: SK, top: '#c8222a', top2: '#f6f4ee', glove: '#2a2a2a', boot: '#1e1e1e', outfit: 'uniform', belt: '#1e1e1e', hatStyle: 'santa', hat: '#c8222a', hatTrim: '#f6f4ee', pom: '#f6f4ee', beard: '#f6f6f2', blush: '#f08080' },
};
const AIRMEN = [shirt('#9ab0cc', '#7a90ac', { mop: '#6a4a2a' }), shirt('#9ab0cc', '#7a90ac', { mop: '#2a2420', glasses: '#2a2a2a' }), shirt('#9ab0cc', '#7a90ac', { hair: '#8a6a4a', mustache: '#5a3a22' }),
  shirt('#9ab0cc', '#7a90ac', { bob: '#c8903a', skirt: '#45597e' }), shirt('#9ab0cc', '#7a90ac', { mop: '#c8903a' }), shirt('#9ab0cc', '#7a90ac', { mop: '#3a2a1e', mustache: '#3a2a1e' })];
const kid55 = (top, top2, o = {}) => shirt(top, top2, { boot: o.boot || '#8a4a3a', button: '#ffffff', mop: o.mop, bob: o.bob, skirt: o.skirt, skirtLen: 0.36, blush: '#f09090' });
const KIDS55 = [kid55('#6aa0d8', '#4a80b8', { mop: '#b8782a' }), kid55('#e88aa8', '#c86a88', { bob: '#5a3a1a', skirt: '#e88aa8' }), kid55('#7ab86a', '#5a9a4a', { mop: '#2a1e14' }),
  kid55('#f0c050', '#d0a030', { bob: '#c8903a', skirt: '#f0c050' }), kid55('#c87a4a', '#a8623a', { mop: '#6a4a2a' })];
const VOLS = [hoodie('#3a6ab8', '#2a5a98', { ...santaHat, mop: '#3a2a1e' }), hoodie('#2fa86a', '#228854', { ...santaHat, bob: '#c8903a' }), hoodie('#e8553d', '#c8432e', { ...santaHat, mop: '#6a4a2a', glasses: '#2a2a2a' }),
  hoodie('#7a5ad8', '#5e44b0', { ...santaHat, bob: '#2a2420' }), hoodie('#f2b630', '#d9951c', { ...santaHat, mop: '#8a5a2a' }), usaf({ mop: '#2a2420' })];
const KIDSNOW = [hoodie('#ff8ab0', '#e06a90', { bob: '#3a2a1a', boot: '#f4f4f0' }), hoodie('#5ab8e8', '#3a98c8', { mop: '#c8903a', boot: '#f4f4f0' })];
const DEER = { coat: '#8a5a34', saddle: '#6e4628', side: '#a0703f', legs: '#6e4628', cream: '#f0e4cc', cheek: '#c89a6a', muzzle: '#d8b890', top: '#6e4628',
  nose: '#1a1210', eye: '#3a2010', inner: '#d8a890', tongue: '#e8707a', mouth: '#3a1414', paw: '#3a2a1e', brow: '#f0e4cc' };

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.red { background: #ff5a4a; color: #fff; -webkit-text-stroke: 0; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 96px; -webkit-text-stroke-width: 17px; }
.sc.loc b.xs { font-size: 80px; -webkit-text-stroke-width: 15px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 150px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 14px; font-size: 64px; color: #ffd43b; letter-spacing: -1px; -webkit-text-stroke-width: 14px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 220px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big small { display: inline-block; font: 900 80px/1 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.stamp { font: 900 104px/1 'Inter Display'; color: #d8222a; border: 14px solid #d8222a; border-radius: 24px; padding: 12px 32px 4px; background: rgba(255,246,230,.9); letter-spacing: 2px; box-shadow: 0 12px 0 rgba(0,0,0,.25); white-space: nowrap; }
`;
const CARDS = {
  hook: { html: `ALTO SECRETO`, cls: 'stamp', style: 'left:90px; top:170px', anim: 'slam', rot: -7 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">HARRY SHOUP<b>EL CORONEL DE PAPÁ NOEL</b></div>`, cls: 'title', style: 'left:0; top:110px; width:1080px', anim: 'pop', delay: 0.1 },
  where: { html: `<i>DICIEMBRE DE 1955</i><b class="xs">COLORADO SPRINGS</b>`, cls: 'loc', style: 'left:50px; top:110px', anim: 'slide' },
  typo: { html: `¡ERRATA!`, cls: 'stamp', style: 'left:250px; top:170px', anim: 'slam', rot: 6 },
  eve: { html: `<i class="red">24 DE DICIEMBRE</i><b class="sm">NOCHEBUENA</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  today: { html: `<i>HOY</i><b class="sm">NORAD</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  calls: { html: `<b><span data-count="100000" data-dur="1.0" data-prefix="+"></span></b><small>LLAMADAS</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
};

// a canvas-drawn sprite
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'q') txt('?', '#fff');
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'note') txt('♪', '#fff', 104);
    else if (kind === 'anger') { c.strokeStyle = '#e8322a'; c.lineWidth = 16; for (const [a, b] of [[[30, 50], [54, 54]], [[50, 30], [54, 54]], [[98, 50], [74, 54]], [[78, 30], [74, 54]], [[30, 78], [54, 74]], [[50, 98], [54, 74]], [[98, 78], [74, 74]], [[78, 98], [74, 74]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'ring') { c.strokeStyle = '#ffffff'; c.lineWidth = 10; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(64, 64, 26 + k * 16, s < 0 ? Math.PI - 0.6 : -0.6, s < 0 ? Math.PI + 0.6 : 0.6); c.stroke(); } }
    else if (kind === 'bulb') { c.fillStyle = '#ffe04a'; c.beginPath(); c.arc(64, 52, 36, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#b8b8c0'; c.fillRect(46, 84, 36, 24); c.strokeRect(46, 84, 36, 24); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(56, 46, 14, 3.4, 4.6); c.stroke(); }
    else if (kind === 'flash') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,250,220,0.9)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'dot') { c.fillStyle = '#ff2a1a'; c.beginPath(); c.arc(64, 64, 56, 0, 7); c.fill(); }
    else if (kind === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'blip') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(220,255,200,1)'); g.addColorStop(0.3, 'rgba(120,255,120,0.9)'); g.addColorStop(1, 'rgba(60,255,90,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'spark') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 12 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'bomber') { c.fillStyle = '#ff5a4a'; c.strokeStyle = '#3a0a0a'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 10); c.lineTo(72, 50); c.lineTo(118, 70); c.lineTo(118, 80); c.lineTo(72, 72); c.lineTo(70, 100); c.lineTo(84, 112); c.lineTo(84, 118); c.lineTo(64, 112); c.lineTo(44, 118); c.lineTo(44, 112); c.lineTo(58, 100); c.lineTo(56, 72); c.lineTo(10, 80); c.lineTo(10, 70); c.lineTo(56, 50); c.closePath(); c.fill(); c.stroke(); }
  });
}

// ---------------------------------------------------------------- map of North America (equirectangular, stylised)
const NA = [[-166, 68], [-163, 70], [-156, 71.3], [-141, 69.6], [-128, 70], [-117, 69], [-108, 68.5], [-95, 68], [-90, 69], [-82, 66], [-85, 63], [-92, 60], [-94, 57], [-88, 55.5], [-82, 52.5],
  [-79, 54.8], [-77, 60], [-72, 62], [-65, 60], [-61, 56], [-56, 52], [-59, 48], [-65, 45], [-70, 43], [-70, 41.6], [-74, 40.5], [-76, 37], [-75.5, 35.3], [-79, 33], [-81, 31.5], [-80.5, 28], [-80, 25.3],
  [-81.5, 25.5], [-82.7, 28], [-84, 30], [-89, 30.2], [-91, 29.3], [-94, 29.6], [-97.3, 27.8], [-97.5, 25.5], [-97.7, 22], [-96, 19], [-94.5, 18.3], [-91, 18.8], [-90.4, 21], [-87, 21.5], [-87.5, 18],
  [-88.3, 15.8], [-84, 15.8], [-83.3, 13], [-85.7, 11], [-87.3, 13], [-91.5, 14], [-94, 16], [-96.5, 15.7], [-100, 17], [-105.5, 20], [-105.2, 22.5], [-109, 24.5], [-112.2, 29], [-114.7, 31.7],
  [-114.8, 30], [-112, 26], [-109.8, 23], [-112, 24.8], [-114, 28], [-115.7, 30.3], [-117.1, 32.5], [-118.5, 34], [-120.6, 34.6], [-122.4, 37.8], [-124, 40.5], [-124.5, 43], [-124, 46.3],
  [-124.7, 48.4], [-123, 49], [-127, 50.5], [-130.5, 54.5], [-133, 57], [-136.5, 58.3], [-140, 59.8], [-145, 60.3], [-150, 59.8], [-151.5, 59.2], [-154, 57.5], [-158, 56.5], [-162, 55],
  [-164.8, 54.4], [-161, 56], [-158, 58.6], [-162, 58.6], [-162, 60], [-165.5, 61.5], [-164.5, 63], [-161, 64.5], [-166, 65.3]];
const ISLES = [
  [[-73, 78], [-60, 82], [-40, 83.5], [-22, 82], [-18, 77], [-21, 72], [-24, 69], [-32, 68], [-40, 65], [-43, 60], [-48, 61], [-51, 64], [-53, 67], [-55, 70], [-58, 75], [-66, 76.5]],
  [[-80, 73.5], [-68, 70.5], [-62, 66.8], [-65, 62.5], [-72, 64], [-78, 64.5], [-73, 68], [-80, 70], [-89, 71]],
  [[-118, 73], [-105, 73], [-101, 69.5], [-112, 69], [-118, 71]], [[-90, 82], [-62, 82.5], [-76, 78.5], [-90, 76.5]], [[-125, 74], [-118, 74], [-117, 71.5], [-125, 71.5]],
  [[-85, 21.8], [-80, 23.2], [-74.2, 20.2], [-77.5, 19.9], [-81, 21.6]], [[-180, 65], [-172, 64.4], [-170, 66], [-175, 67.5], [-180, 68.8]]];
const MAPX = (lon, W) => (lon + 178) / 166 * W, MAPY = (lat, H) => (84 - lat) / 74 * H;
function drawNA(c, W, H, { land = 'rgba(80,200,255,0.18)', line = '#9adcff', grid = 'rgba(120,200,255,0.25)', lw = 5 } = {}) {
  c.strokeStyle = grid; c.lineWidth = 2;
  for (let lon = -170; lon <= -20; lon += 10) { c.beginPath(); c.moveTo(MAPX(lon, W), 0); c.lineTo(MAPX(lon, W), H); c.stroke(); }
  for (let lat = 20; lat <= 80; lat += 10) { c.beginPath(); c.moveTo(0, MAPY(lat, H)); c.lineTo(W, MAPY(lat, H)); c.stroke(); }
  for (const poly of [NA, ...ISLES]) {
    c.beginPath(); poly.forEach(([lo, la], i) => (i ? c.lineTo(MAPX(lo, W), MAPY(la, H)) : c.moveTo(MAPX(lo, W), MAPY(la, H)))); c.closePath();
    c.fillStyle = land; c.fill(); c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke();
  }
}

export async function build(ctx) {
  const { scene, actor, show } = ctx;
  const O = { bunker: V(0, 0, 0), base: V(3000, 0, 0), home: V(-3000, 0, 0), street: V(0, 0, -3000), radio: V(0, 0, 3000), sky: V(3000, 0, 3000), center: V(-3000, 0, 3000), modern: V(-3000, 0, -3000) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const W3 = (s, x, y, z) => V(...at(s, x, y, z));
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const sky = K.sky(scene, {});
  const stars = (() => {
    const pts = []; for (let i = 0; i < 1100; i++) { const a = hash(i, 1) * Math.PI * 2, e = 0.04 + Math.pow(hash(i, 2), 0.7) * 1.4; pts.push(Math.cos(a) * Math.cos(e) * 420, Math.sin(e) * 420, Math.sin(a) * Math.cos(e) * 420); }
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const s = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false })); s.frustumCulled = false;
    s.onBeforeRender = (r, sc, cam) => s.position.copy(cam.position); scene.add(s); return s;
  })();
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { o.position.set(cam.position.x + off[0], cam.position.y + off[1], cam.position.z + off[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const TEX = Object.fromEntries(['heart', 'star', 'q', 'excl', 'note', 'anger', 'sweat', 'ring', 'bulb', 'flash', 'glow', 'blip', 'spark', 'bomber', 'dot'].map((k) => [k, spriteTex(k)]));
  const moon = follow(mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false }), { cast: false }), [-80, 90, -250], true); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#c8d8ff', transparent: true, opacity: 0.5, depthWrite: false, fog: false })); moonGlow.scale.setScalar(80); follow(moonGlow, [-80, 90, -249]); scene.add(moonGlow);
  const nightSky = (a = '#060a1c', b = '#14203e', c = '#2a3a5e') => () => { sky.visible = true; sky.setColors(a, b, c); stars.visible = true; moon.visible = true; moonGlow.visible = true; };
  const indoor = () => { sky.visible = false; stars.visible = false; moon.visible = false; moonGlow.visible = false; };

  // ---------------------------------------------------------------- effects
  const sprites = Array.from({ length: 60 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.heart, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind]; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.position.copy(pos); s.scale.setScalar(size); if (o.col) s.material.color.set(o.col); return s; };
  const LIGHTS = Array.from({ length: 6 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const SNOW_N = 1600;
  const snowGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(SNOW_N * 3), 3));
  const snowMat = new THREE.PointsMaterial({ color: '#ffffff', size: 0.07, transparent: true, opacity: 0.9 });
  const snowP = new THREE.Points(snowGeo, snowMat); snowP.frustumCulled = false; scene.add(snowP);
  function snow(c, t, { box: bx = 22, h = 12, size = 0.07, drift = [0.3, 0] } = {}) {
    snowP.visible = true; snowMat.size = size; const p = snowGeo.attributes.position;
    for (let i = 0; i < SNOW_N; i++) { const k = (t * 0.8 + hash(i, 3) * h) % h; p.setXYZ(i, c.x + (hash(i, 1) - 0.5) * bx + Math.sin(t * 0.8 + i) * 0.3 + drift[0] * k, c.y + h - k, c.z + (hash(i, 2) - 0.5) * bx + Math.cos(t * 0.6 + i * 1.3) * 0.3 + drift[1] * k); }
    p.needsUpdate = true;
  }
  const ROPE_N = 30, ropeGeo = new THREE.CylinderGeometry(1, 1, 1, 5); ropeGeo.translate(0, 0.5, 0);
  const ropeMat = toonMat('#1a1a1a');
  const ropes = Array.from({ length: ROPE_N }, () => { const m = mesh(ropeGeo, ropeMat, { cast: false }); m.visible = false; scene.add(m); return m; });
  let nRope = 0;
  const Yax = V(0, 1, 0);
  function rope(a, b, r = 0.012, col) { const m = ropes[nRope++ % ROPE_N]; m.visible = true; m.material = col ? toonMat(col) : ropeMat; const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.scale.set(r, L, r); return m; }

  // ---------------------------------------------------------------- the cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); return c; };
  const shoup = mk(PAL.shoup, 3), dad = mk(PAL.dad, 5), mom = mk(PAL.mom, 7), dj = mk(PAL.dj, 9), santa = mk(PAL.santa, 11, 0.9);
  const airmen = AIRMEN.map((p, i) => mk(p, 21 + i * 2)), kids = KIDS55.map((p, i) => mk(p, 41 + i * 2, 0.6)), vols = VOLS.map((p, i) => mk(p, 61 + i * 2)), kidsNow = KIDSNOW.map((p, i) => mk(p, 81 + i * 2, 0.62));
  const tommy = kids[0];
  const people = [shoup, dad, mom, dj, santa, ...airmen, ...kids, ...vols, ...kidsNow];
  for (const p of people) p.root.userData.s0 = p.root.scale.x;
  // reindeer: the sled-dog rig in a deer's coat, with antlers
  const deer = [0, 1, 2, 3].map((i) => {
    const d = new Dog({ palette: DEER, seed: 5 + i, scale: 1.05 });
    const am = toonMat('#d8c49a');
    for (const s of [-1, 1]) {
      const an = new THREE.Group(); an.position.set(s * 0.09, 0.16, -0.04); an.rotation.set(-0.25, 0, -s * 0.35); d.head.add(an);
      const seg = (len, x, y, rz) => { const g = new THREE.CylinderGeometry(0.018, 0.026, len, 6); g.translate(0, len / 2, 0); const m = outline(mesh(g, am), 0.008); m.position.set(x, y, 0); m.rotation.z = rz; an.add(m); return m; };
      seg(0.34, 0, 0, 0); seg(0.16, 0, 0.12, s * 0.9); seg(0.15, 0, 0.22, -s * 0.8); seg(0.13, 0, 0.3, s * 0.6);
    }
    scene.add(d.root); actor(d.root); return d;
  });

  // ---------------------------------------------------------------- props
  const props = [];
  const prop = (g) => { scene.add(g); props.push(g); g.visible = false; return g; };
  // a 1950s desk telephone: the base (prop) and its handset (another prop) so it can be lifted
  const DIAL = canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#f4f0e6'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = '#2a2a2a';
    for (let i = 0; i < 10; i++) { const a = -2.2 + i * 0.5; c.beginPath(); c.arc(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44, 10, 0, 7); c.fill(); }
    c.fillStyle = '#e8e0cc'; c.beginPath(); c.arc(64, 64, 22, 0, 7); c.fill(); c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.stroke(); });
  function phoneBase(col, label) {
    const g = new THREE.Group(), m = toonMat(col);
    g.add(box(0.27, 0.09, 0.23, m, 0, 0.045, 0, 0.008));
    g.add(box(0.22, 0.08, 0.13, m, 0, 0.12, -0.04, 0.008));
    const plate = box(0.22, 0.15, 0.03, m, 0, 0.115, 0.055, 0.008); plate.rotation.x = -0.75; g.add(plate);
    const dial = mesh(new THREE.CircleGeometry(0.058, 32), toonMat('#ffffff', { map: DIAL }), { cast: false }); dial.position.set(0, 0.127, 0.07); dial.rotation.x = -0.75; g.add(outline(dial, 0.004));
    for (const s of [-1, 1]) g.add(box(0.035, 0.07, 0.04, m, s * 0.09, 0.17, -0.04, 0.005));
    if (label) { const l = F.sign([label], 0.22, 0.05, { bg: '#f4ecd8', fg: '#111', border: 6, font: '900 120px "DejaVu Sans Mono", monospace' }); l.position.set(0, 0.05, 0.118); g.add(l); }
    return prop(g);
  }
  function handset(col) {
    const g = new THREE.Group(), m = toonMat(col);
    const bar = outline(mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.2, 12), m), 0.007); g.add(bar);
    for (const s of [-1, 1]) { const cup = outline(mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.05, 16), m), 0.007); cup.rotation.z = Math.PI / 2; cup.position.set(0.025, s * 0.115, 0); g.add(cup); }
    return prop(g);
  }
  const redBase = phoneBase('#c81e1e', 'ME 2-6681'), redHand = handset('#c81e1e');
  const blackBase = phoneBase('#1e1e22'), blackHand = handset('#1e1e22');
  const homeBase = phoneBase('#1e1e22'), homeHand = handset('#1e1e22');
  const kidHands = [0, 1, 2, 3, 4].map((i) => handset(['#1e1e22', '#e8e0d0', '#1e1e22', '#2a5a3a', '#c8322a'][i]));
  const volHands = [0, 1, 2, 3, 4].map(() => handset('#2a2a30'));
  // the evening paper with the department store's ad on the back page
  const adTex = canvasTex(512, 720, (c, W, H) => {
    c.fillStyle = '#f2ecdc'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#2a2a2a'; for (let i = 0; i < 70; i++) c.fillRect(20 + (i % 2) * 250, 20 + Math.floor(i / 2) * 8, 210 - (i % 5) * 12, 3);
    c.fillStyle = '#ffffff'; c.strokeStyle = '#111'; c.lineWidth = 6; c.fillRect(30, 300, 452, 400); c.strokeRect(30, 300, 452, 400);
    c.fillStyle = '#c8222a'; c.font = '900 64px "DejaVu Sans"'; c.textAlign = 'center'; c.fillText('HEY, KIDS!', 256, 368);
    // Father Christmas: hat, face, beard
    c.fillStyle = '#f6e0c8'; c.beginPath(); c.arc(256, 470, 52, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(256, 510, 56, 0.1, Math.PI - 0.1); c.fill(); c.stroke();
    c.fillStyle = '#c8222a'; c.beginPath(); c.moveTo(200, 440); c.quadraticCurveTo(256, 360, 330, 420); c.lineTo(312, 440); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.fillRect(196, 432, 120, 18); c.strokeRect(196, 432, 120, 18); c.beginPath(); c.arc(334, 420, 14, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#111'; c.beginPath(); c.arc(238, 466, 6, 0, 7); c.arc(274, 466, 6, 0, 7); c.fill();
    c.fillStyle = '#111'; c.font = '900 44px "DejaVu Sans"'; c.fillText('CALL SANTA!', 256, 610);
    c.fillStyle = '#c8222a'; c.font = '900 62px "DejaVu Sans Mono"'; c.fillText('ME 2-6681', 256, 676);
  });
  const newspaper = prop(new THREE.Group());
  { const pg = mesh(new THREE.PlaneGeometry(0.62, 0.86), toonMat('#ffffff', { map: adTex, side: THREE.DoubleSide }), { cast: false }); newspaper.add(outline(pg, 0.006));
    const back = mesh(new THREE.PlaneGeometry(0.62, 0.86), toonMat('#ffffff', { map: canvasTex(256, 360, (c, W, H) => { c.fillStyle = '#efe8d6'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1a'; c.font = '900 34px "DejaVu Serif"'; c.textAlign = 'center'; c.fillText('THE EVENING NEWS', 128, 40); for (let i = 0; i < 50; i++) c.fillRect(14 + (i % 2) * 120, 70 + Math.floor(i / 2) * 11, 104, 4); }) }), { cast: false });
    back.rotation.y = Math.PI; back.position.z = -0.002; newspaper.add(back); }
  // the gift list: a long paper scroll unrolling to the floor
  const listTex = canvasTex(128, 1024, (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a4a9a'; c.lineWidth = 3; for (let y = 30; y < H; y += 26) { c.beginPath(); c.moveTo(12, y); c.lineTo(12 + 40 + hash(y, 1) * 70, y); c.stroke(); } c.fillStyle = '#c8222a'; c.font = '900 20px "DejaVu Sans"'; c.fillText('MY LIST', 20, 20); });
  listTex.wrapT = THREE.RepeatWrapping;
  const scroll = prop(new THREE.Group());
  const scrollPaper = mesh(new THREE.PlaneGeometry(0.22, 1), toonMat('#ffffff', { map: listTex, side: THREE.DoubleSide }), { cast: false }); scrollPaper.geometry.translate(0, -0.5, 0); scroll.add(scrollPaper);
  const roll = cylM(0.03, 0.03, 0.24, '#fbf6e8', 0, 0, 0, 0.005); roll.rotation.z = Math.PI / 2; scroll.add(roll);
  const listHang = prop(new THREE.Group()), listFloor = prop(new THREE.Group());
  const lhTex = listTex.clone(); lhTex.needsUpdate = true; lhTex.wrapT = THREE.RepeatWrapping;
  const lfTex = listTex.clone(); lfTex.needsUpdate = true; lfTex.wrapT = THREE.RepeatWrapping;
  const lhM = mesh(new THREE.PlaneGeometry(0.2, 1), toonMat('#ffffff', { map: lhTex, side: THREE.DoubleSide }), { cast: false }); lhM.geometry.translate(0, -0.5, 0); listHang.add(lhM);
  { const r2 = cylM(0.026, 0.026, 0.22, '#fbf6e8', 0, 0, 0, 0.005); r2.rotation.z = Math.PI / 2; listHang.add(r2); }
  const lfM = mesh(new THREE.PlaneGeometry(0.2, 1), toonMat('#ffffff', { map: lfTex, side: THREE.DoubleSide }), { cast: false }); lfM.geometry.translate(0, 0.5, 0); lfM.rotation.x = -Math.PI / 2; lfM.position.y = 0.006; listFloor.add(lfM);
  const lfRoll = cylM(0.035, 0.035, 0.22, '#fbf6e8', 0, 0.035, 0, 0.005); lfRoll.rotation.z = Math.PI / 2; listFloor.add(lfRoll);
  // Santa hats for the airmen who answer the calls
  const hats = [0, 1, 2, 3, 4, 5].map(() => {
    const g = new THREE.Group();
    const band = outline(mesh(new THREE.TorusGeometry(0.41, 0.07, 10, 32), toonMat('#f6f4ee')), 0.01); band.rotation.x = Math.PI / 2; g.add(band);
    const top = new THREE.Group(); top.rotation.set(-0.6, 0, 0.2); g.add(top);
    const cone = outline(mesh(new THREE.ConeGeometry(0.4, 0.7, 24), toonMat('#d8222a')), 0.014); cone.position.y = 0.32; top.add(cone);
    const pom = outline(mesh(new THREE.IcosahedronGeometry(0.08, 2), toonMat('#f6f4ee')), 0.01); pom.position.y = 0.7; top.add(pom);
    return prop(g);
  });
  // headphones for the DJ and the volunteers
  const phonesP = [0, 1, 2, 3, 4, 5].map(() => {
    const g = new THREE.Group(), m = toonMat('#2a2a30');
    const band = outline(mesh(new THREE.TorusGeometry(0.44, 0.03, 8, 30, Math.PI), m), 0.008); band.position.y = 0.02; g.add(band);
    for (const s of [-1, 1]) { const cup = outline(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 18), m), 0.008); cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.43, 0, 0); g.add(cup); }
    const boom = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), m); boom.rotation.x = Math.PI / 2 - 0.3; boom.position.set(-0.43, -0.12, 0.16); g.add(boom);
    return prop(g);
  });
  // today: a tablet with the tracker
  const trackTex = canvasTex(1024, 512, (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1a3a'); g.addColorStop(1, '#12306a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    drawNA(c, W, H, { land: 'rgba(90,200,120,0.55)', line: '#bff0c8', grid: 'rgba(160,200,255,0.18)', lw: 4 });
    c.setLineDash([14, 12]); c.strokeStyle = '#ffd43b'; c.lineWidth = 6; c.beginPath(); c.moveTo(MAPX(-150, W), 0); c.quadraticCurveTo(MAPX(-120, W), MAPY(62, H), MAPX(-104, W), MAPY(39, H)); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#ff4a4a'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(MAPX(-104, W), MAPY(39, H), 16, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#ffffff'; c.font = '900 44px "DejaVu Sans"'; c.fillText('SANTA TRACKER', 24, 56);
  });
  const tablet = prop(new THREE.Group());
  { tablet.add(box(0.34, 0.24, 0.02, '#1a1a1e', 0, 0, 0, 0.006)); const scr = mesh(new THREE.PlaneGeometry(0.31, 0.21), glowMat('#ffffff', { map: trackTex }), { cast: false }); scr.position.z = 0.012; tablet.add(scr); }
  const mic = prop(new THREE.Group());
  { mic.add(cylM(0.012, 0.012, 0.5, '#b8b8c0', 0, 0.25, 0, 0.005)); mic.add(cylM(0.09, 0.09, 0.02, '#3a3a40', 0, 0.01, 0, 0.006));
    const head = box(0.12, 0.2, 0.07, '#c8c8d0', 0, 0.58, 0, 0.008); mic.add(head); const grille = box(0.1, 0.16, 0.075, '#4a4a52', 0, 0.58, 0, 0); mic.add(grille); }
  const clip = prop(new THREE.Group());
  { clip.add(box(0.24, 0.32, 0.015, '#8a5a34', 0, 0, 0, 0.005)); const pp = mesh(new THREE.PlaneGeometry(0.2, 0.25), toonMat('#ffffff', { map: listTex }), { cast: false }); pp.position.set(0, -0.02, 0.009); clip.add(pp); clip.add(box(0.1, 0.03, 0.02, '#b8b8c0', 0, 0.15, 0.01, 0.003)); }
  const ladder = prop(new THREE.Group());
  { const m = toonMat('#8a9098'), d = toonMat('#5a6068');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) ladder.add(box(0.06, 2.0, 0.06, m, sx * 0.32, 1.0, sz * 0.3, 0.005));
    ladder.add(box(0.76, 0.07, 0.72, d, 0, 2.0, 0, 0.006));
    for (let i = 1; i < 6; i++) ladder.add(box(0.66, 0.04, 0.16, d, 0, i * 0.33, 0.3, 0.004));
    for (const sx of [-1, 1]) { ladder.add(box(0.04, 0.9, 0.04, m, sx * 0.32, 2.45, 0.3, 0.004)); } ladder.add(box(0.68, 0.04, 0.04, m, 0, 2.9, 0.3, 0.004));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) ladder.add(cylM(0.05, 0.05, 0.04, '#1a1a1a', sx * 0.32, 0.03, sz * 0.3, 0.003)); }
  const coffee = prop(new THREE.Group()); coffee.add(cylM(0.045, 0.04, 0.1, '#f4f0e8', 0, 0.05, 0, 0.005));

  // ================================================================ the combat alert center
  const bk = G.bunker;
  const boardTex = canvasTex(2048, 820, (c, W, H) => {
    c.fillStyle = '#06142a'; c.fillRect(0, 0, W, H);
    drawNA(c, W, H, { land: 'rgba(80,200,255,0.16)', line: '#9adcff', grid: 'rgba(120,200,255,0.22)', lw: 6 });
    c.fillStyle = '#ffd43b'; c.font = '900 34px "DejaVu Sans"';
    for (const [t, lo, la] of [['ALASKA', -155, 64], ['CANADA', -108, 58], ['U.S.A.', -100, 41], ['GREENLAND', -45, 74]]) c.fillText(t, MAPX(lo, W), MAPY(la, H));
    c.fillStyle = '#ff5a4a'; c.beginPath(); c.arc(MAPX(-104.8, W), MAPY(38.8, H), 12, 0, 7); c.fill(); c.font = '900 26px "DejaVu Sans"'; c.fillText('COLORADO SPRINGS', MAPX(-104.8, W) + 18, MAPY(38.8, H) + 10);
    c.strokeStyle = 'rgba(255,212,59,0.6)'; c.lineWidth = 3; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(0, MAPY(66, H)); c.lineTo(W, MAPY(66, H)); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(255,212,59,0.8)'; c.font = '900 24px "DejaVu Sans"'; c.fillText('DEW LINE', 20, MAPY(66, H) - 10);
  });
  const BOARD = { w: 11, h: 4.4, x: 0, y: 2.75, z: -5 };
  const board = mesh(new THREE.PlaneGeometry(BOARD.w, BOARD.h), glowMat('#ffffff', { map: boardTex }), { cast: false });
  board.position.set(0, BOARD.y, BOARD.z); bk.add(board);
  // where a point of the map sits on the board (lon, lat -> local x, y)
  const onBoard = (lon, lat, dz = 0.03) => V(BOARD.x - BOARD.w / 2 + (lon + 178) / 166 * BOARD.w, BOARD.y + BOARD.h / 2 - (84 - lat) / 74 * BOARD.h, BOARD.z + dz);
  // the grease-pencil sleigh someone draws on the board on Christmas Eve, revealed left to right
  const sleighTex = canvasTex(1024, 320, (c, W, H) => {
    c.strokeStyle = '#ffe14a'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let k = 0; k < 4; k++) { const x = 90 + k * 140, y = 150 - k * 18; c.beginPath(); c.ellipse(x, y, 46, 22, -0.2, 0, 7); c.moveTo(x + 40, y - 12); c.lineTo(x + 62, y - 42); c.lineTo(x + 78, y - 34);
      c.moveTo(x + 56, y - 40); c.lineTo(x + 52, y - 74); c.lineTo(x + 40, y - 90); c.moveTo(x + 52, y - 74); c.lineTo(x + 68, y - 92); c.moveTo(x - 20, y + 18); c.lineTo(x - 30, y + 50); c.moveTo(x + 22, y + 18); c.lineTo(x + 30, y + 52); c.stroke(); }
    c.beginPath(); c.moveTo(680, 150); c.lineTo(960, 150); c.quadraticCurveTo(990, 70, 940, 60); c.lineTo(900, 100); c.lineTo(720, 100); c.quadraticCurveTo(680, 110, 680, 150); c.stroke();
    c.beginPath(); c.moveTo(650, 190); c.lineTo(990, 190); c.quadraticCurveTo(1015, 190, 1010, 160); c.stroke();
    c.beginPath(); c.arc(810, 70, 34, 0, 7); c.stroke(); c.beginPath(); c.moveTo(660, 120); c.lineTo(110, 150); c.stroke();
  });
  const sleighDraw = mesh(new THREE.PlaneGeometry(1, 1), glowMat('#ffffff', { map: sleighTex, transparent: true, depthWrite: false }), { cast: false });
  sleighDraw.geometry.translate(0.5, 0, 0); bk.add(sleighDraw); sleighDraw.visible = false;
  const SL0 = onBoard(-160, 58, 0.05);
  function drawSleigh(k) { sleighDraw.visible = k > 0.001; sleighTex.repeat.x = Math.max(0.001, k); sleighTex.offset.x = 0; sleighDraw.scale.set(3.2 * Math.max(0.001, k), 1.0, 1); sleighDraw.position.set(SL0.x, SL0.y, SL0.z); }
  {
    // the room: dark floor, concrete walls, a low ceiling of strip lights
    const floor = mesh(new THREE.PlaneGeometry(24, 20), toonMat('#ffffff', { map: P.tileTex('#40444c', '#3a3e46', [12, 10]) }), { cast: false }); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; bk.add(floor);
    const wallM = toonMat('#4a5058'), wallD = toonMat('#2a2e36');
    bk.add(box(24, 6.5, 0.3, wallD, 0, 3.25, -7.2, 0.01)); for (const s of [-1, 1]) bk.add(box(0.3, 6.5, 20, wallM, s * 10.2, 3.25, 0, 0.01)); bk.add(box(24, 6.5, 0.3, wallM, 0, 3.25, 9.2, 0.01));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bk.add(box(0.06, 0.06, 20, toonMat('#3a3e46'), s * 10.0, 1.2 + i * 1.4, 0, 0));
    const ceil = mesh(new THREE.PlaneGeometry(24, 20), toonMat('#2a2c30'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 6.3; bk.add(ceil);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const st = mesh(new THREE.BoxGeometry(0.3, 0.06, 4), glowMat('#dfe8ff'), { cast: false }); st.position.set(s * 3.5, 6.25, -2 + i * 3.5); bk.add(st); }
    // the plotting board's frame, the catwalk behind it and the sign above
    const al = toonMat('#8a9098');
    bk.add(box(BOARD.w + 0.3, 0.18, 0.2, al, 0, BOARD.y + BOARD.h / 2 + 0.05, BOARD.z, 0.008)); bk.add(box(BOARD.w + 0.3, 0.18, 0.2, al, 0, BOARD.y - BOARD.h / 2 - 0.05, BOARD.z, 0.008));
    for (const s of [-1, 1]) bk.add(box(0.18, BOARD.h + 0.3, 0.2, al, s * (BOARD.w / 2 + 0.1), BOARD.y, BOARD.z, 0.008));
    for (let i = 1; i < 4; i++) bk.add(box(0.05, BOARD.h, 0.06, al, -BOARD.w / 2 + i * BOARD.w / 4, BOARD.y, BOARD.z - 0.04, 0));
    bk.add(box(BOARD.w + 1, 0.12, 1.4, '#3a3e46', 0, 0.5, -6.1, 0.008));
    const sg = F.sign(['COMBAT ALERT CENTER'], 7.5, 0.7, { bg: '#1a1e26', fg: '#e8ecf4', border: 10, borderColor: '#8a9098', font: '900 110px "DejaVu Sans"', basic: true }); sg.position.set(0, 5.6, -7.0); bk.add(sg);
    // clocks over the board
    const clockTex = (label, h) => canvasTex(256, 300, (c, W, H) => { c.fillStyle = '#1a1e26'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f0e4'; c.beginPath(); c.arc(128, 128, 110, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 8; c.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.lineWidth = 6; c.beginPath(); c.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); c.lineTo(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104); c.stroke(); }
      c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(h / 12 * 6.283) * 56, 128 - Math.cos(h / 12 * 6.283) * 56); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(h * 6.283) * 86, 128 - Math.cos(h * 6.283) * 86); c.stroke();
      c.fillStyle = '#f4f0e4'; c.font = '900 40px "DejaVu Sans"'; c.textAlign = 'center'; c.fillText(label, 128, 286); });
    [['WASHINGTON', 9.5], ['ZULU', 2.5], ['COLORADO', 7.5]].forEach(([l, h], i) => { const ck = mesh(new THREE.PlaneGeometry(0.8, 0.94), toonMat('#ffffff', { map: clockTex(l, h) }), { cast: false }); ck.position.set(-7.6 + i * 0.95, 4.8, -7.02); bk.add(ck); });
    // status lights on the right
    const stTex = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#1a1e26'; c.fillRect(0, 0, W, H); for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) { c.fillStyle = ['#3ae05a', '#3ae05a', '#ffd43b', '#3ae05a', '#2a3a2a'][(x * 3 + y * 7) % 5]; c.beginPath(); c.arc(30 + x * 48, 30 + y * 40, 12, 0, 7); c.fill(); } });
    const stb = mesh(new THREE.PlaneGeometry(2.0, 2.0), glowMat('#ffffff', { map: stTex }), { cast: false }); stb.position.set(7.4, 4.3, -7.02); bk.add(stb);
    // radar consoles facing the board
    const scopeTex = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#04140a'; c.beginPath(); c.arc(128, 128, 128, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,255,120,0.55)'; c.lineWidth = 3; for (const r of [40, 80, 120]) { c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(8, 128); c.lineTo(248, 128); c.moveTo(128, 8); c.lineTo(128, 248); c.stroke(); });
    const sweepTex = canvasTex(256, 256, (c, W, H) => { for (let i = 0; i < 40; i++) { const a0 = -Math.PI / 2 - i * 0.02; c.fillStyle = `rgba(120,255,140,${0.5 * (1 - i / 40)})`; c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 126, a0 - 0.021, a0); c.closePath(); c.fill(); } c.strokeStyle = '#c8ffc8'; c.lineWidth = 4; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 2); c.stroke(); });
    bk.userData.scopes = [];
    const CONS = [[-4.6, -2.3], [-1.55, -2.3], [1.55, -2.3], [4.6, -2.3], [-3.0, 0.5], [0, 0.5], [3.0, 0.5]];
    for (const [x, z] of CONS) {
      const g = new THREE.Group(); g.position.set(x, 0, z); bk.add(g);
      g.add(box(1.5, 0.78, 0.8, '#5a6470', 0, 0.39, 0, 0.01)); g.add(box(1.5, 0.06, 0.9, '#3a4048', 0, 0.8, 0.02, 0.006));
      const pnl = box(1.3, 0.62, 0.32, '#4a525c', 0, 1.12, -0.25, 0.008); pnl.rotation.x = -0.35; g.add(pnl);
      const sc = mesh(new THREE.CircleGeometry(0.22, 32), glowMat('#ffffff', { map: scopeTex }), { cast: false }); sc.position.set(-0.2, 1.15, -0.07); sc.rotation.x = -0.35; g.add(sc);
      const sw = mesh(new THREE.CircleGeometry(0.22, 32), glowMat('#ffffff', { map: sweepTex, transparent: true, depthWrite: false }), { cast: false }); sw.position.set(-0.2, 1.15, -0.065); sw.rotation.set(-0.35, 0, 0); g.add(sw);
      for (let k = 0; k < 6; k++) { const kb = cylM(0.025, 0.025, 0.03, ['#c8322a', '#e8e8e8', '#ffd43b'][k % 3], 0.2 + (k % 3) * 0.14, 1.02 + Math.floor(k / 3) * 0.14, -0.1 - Math.floor(k / 3) * 0.05, 0.004); kb.rotation.x = Math.PI / 2 - 0.35; g.add(kb); }
      g.add(box(0.5, 0.06, 0.5, '#2a2a30', 0, 0.48, 0.75, 0.006)); g.add(cylM(0.04, 0.04, 0.45, '#5a5a60', 0, 0.24, 0.75, 0.004));
      bk.userData.scopes.push(sw);
    }
    // the colonel's desk on a low dais, with the red phone, a black phone, a lamp and his name
    bk.add(box(6, 0.35, 3, '#4a4448', 0, 0.175, 3.6, 0.01));
    bk.add(box(2.6, 0.82, 1.0, '#6a4a32', 0, 0.35 + 0.41, 3.2, 0.012)); bk.add(box(2.7, 0.06, 1.1, '#5a3a24', 0, 0.35 + 0.85, 3.2, 0.008));
    const np = F.sign(['COL. H. SHOUP'], 0.7, 0.14, { bg: '#2a2420', fg: '#e8c870', border: 6, borderColor: '#e8c870', font: '900 100px "DejaVu Sans"' }); np.position.set(-0.3, 1.27, 2.68); np.rotation.y = Math.PI; bk.add(np);
    bk.add(box(0.72, 0.16, 0.06, '#2a2420', -0.3, 1.26, 2.7, 0.004));
    const lamp = new THREE.Group(); lamp.position.set(-1.05, 1.23, 3.4); lamp.add(cylM(0.1, 0.12, 0.04, '#2a4a3a', 0, 0.02, 0)); lamp.add(cylM(0.015, 0.015, 0.4, '#c8b070', 0, 0.22, 0, 0.004));
    const shd = cylM(0.08, 0.16, 0.14, '#2a6a4a', 0, 0.42, 0.05); shd.rotation.x = 0.4; lamp.add(shd); bk.add(lamp);
    bk.add(box(0.36, 0.04, 0.26, '#e8e0c8', 0.0, 1.25, 3.3, 0.004));
    // a flag on a stand and the alarm beacon on the left wall
    const flagTex = canvasTex(256, 160, (c, W, H) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4f4f0' : '#c8222a'; c.fillRect(0, i * H / 13, W, H / 13 + 1); } c.fillStyle = '#2a3a7a'; c.fillRect(0, 0, W * 0.42, H * 7 / 13); c.fillStyle = '#fff'; for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { c.beginPath(); c.arc(10 + x * 17, 9 + y * 17, 3, 0, 7); c.fill(); } });
    const fl = new THREE.Group(); fl.position.set(2.0, 0.35, 4.8); fl.add(cylM(0.03, 0.03, 2.6, '#c8a040', 0, 1.3, 0, 0.004)); fl.add(cylM(0.25, 0.3, 0.12, '#3a3a40', 0, 0.06, 0));
    const fg = mesh(new THREE.PlaneGeometry(1.1, 0.7, 8, 2), toonMat('#ffffff', { map: flagTex, side: THREE.DoubleSide }), { cast: false }); fg.position.set(0.58, 2.2, 0); fl.add(fg); bk.add(fl);
    const lensM = glowMat('#ff2a1a', { transparent: true, opacity: 0.95 });
    for (const x of [-3.2, 3.2]) { const beacon = new THREE.Group(); beacon.position.set(x, 6.25, -3.2); bk.add(beacon); beacon.add(box(0.36, 0.12, 0.36, '#3a3a40', 0, -0.02, 0, 0.006)); beacon.add(cylM(0.03, 0.03, 0.2, '#3a3a40', 0, -0.12, 0, 0.004));
      const bLens = mesh(new THREE.SphereGeometry(0.2, 18, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lensM, { cast: false }); bLens.position.y = -0.22; beacon.add(bLens); bLens.scale.y = 1.3; }
    bk.userData.beacon = { material: lensM };
    const alarm = F.sign(['ALERT'], 1.6, 0.5, { bg: '#3a0a0a', fg: '#ff4a3a', border: 8, borderColor: '#ff4a3a', font: '900 120px "DejaVu Sans"', basic: true }); alarm.position.set(-7.2, 3.75, -7.03); bk.add(alarm); bk.userData.alarm = alarm;
    // a little Christmas tree on a filing cabinet, and coffee
    bk.add(box(0.6, 1.2, 0.6, '#6a7078', -2.3, 0.95, 3.6, 0.008));
    const mini = new THREE.Group(); mini.position.set(-2.3, 1.55, 3.6); bk.add(mini);
    for (let i = 0; i < 3; i++) { const cn = outline(mesh(new THREE.ConeGeometry(0.28 - i * 0.07, 0.3, 10), toonMat('#2a7a4a')), 0.008); cn.position.y = 0.15 + i * 0.16; mini.add(cn); }
    for (let i = 0; i < 7; i++) { const o = mesh(new THREE.SphereGeometry(0.03, 8, 6), glowMat(['#ff4a4a', '#ffd43b', '#4ac8ff'][i % 3]), { cast: false }); o.position.set(Math.cos(i * 2.4) * (0.2 - i * 0.02), 0.12 + i * 0.07, Math.sin(i * 2.4) * (0.2 - i * 0.02)); mini.add(o); }
  }

  // ================================================================ the base under the Rockies, a winter night
  const bs = G.base;
  {
    A.snowField(bs, { seed: 3, repeat: 120 });
    WR.mountains(bs, { seed: 8, n: 14, dist: 380, arc: 1.6, center: 0, h: [110, 200], colors: ['#5a6a8a', '#6a7a9a', '#e8eef8'], line: 0.7, sharp: 1.3 });
    A.snowHills(bs, { seed: 6, n: 12, dist: 150, arc: 2.2, center: 0, h: [10, 24] });
    // the operations building: two storeys of lit windows, a flat roof, a radar tower
    const bld = new THREE.Group(); bld.position.set(0, 0, -14); bs.add(bld);
    bld.add(box(30, 7, 9, '#c8c0b0', 0, 3.5, 0, 0.014)); bld.add(box(30.4, 0.4, 9.4, '#8a8478', 0, 7.1, 0, 0.01));
    const winM = glowMat('#ffd890'), darkW = toonMat('#2a3040');
    for (let f = 0; f < 2; f++) for (let i = 0; i < 12; i++) { const lit = hash(i, f + 3) > 0.25; const w = mesh(new THREE.PlaneGeometry(1.4, 1.5), lit ? winM : darkW, { cast: false }); w.position.set(-13.2 + i * 2.4, 2.0 + f * 3.0, 4.52); bld.add(w); }
    bld.add(box(3, 3, 1, '#8a8478', 0, 1.5, 4.8, 0.01)); const dr = mesh(new THREE.PlaneGeometry(1.8, 2.4), glowMat('#ffe8b0'), { cast: false }); dr.position.set(0, 1.2, 5.32); bld.add(dr);
    const bsn = F.sign(['AIR DEFENSE COMMAND'], 8, 0.8, { bg: '#2a3a5a', fg: '#f4f0e4', border: 10, font: '900 110px "DejaVu Sans"' }); bsn.position.set(0, 6.2, 4.55); bld.add(bsn);
    // snow on the roof
    bld.add(box(30.2, 0.25, 9.2, '#f4f8fc', 0, 7.42, 0, 0.008));
    const tower = new THREE.Group(); tower.position.set(10, 7.3, -1); bld.add(tower);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const lg = cylM(0.08, 0.08, 6, '#8a9098', x * 0.8, 3, z * 0.8, 0.006); lg.rotation.set(z * 0.08, 0, -x * 0.08); tower.add(lg); }
    tower.add(box(2.2, 0.3, 2.2, '#6a7078', 0, 6, 0, 0.008));
    const dish = new THREE.Group(); dish.position.y = 6.6; tower.add(dish);
    const dm = outline(mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.12, 4, 1), toonMat('#c8ccd4')), 0.012); dm.scale.set(1, 1, 0.35); dm.rotation.x = Math.PI / 2 - 0.3; dm.position.set(0, 0.8, 0); dish.add(dm);
    for (let i = -3; i <= 3; i++) dish.add(box(0.06, 1.6, 0.06, '#8a9098', i * 0.8, 0.8, -0.3, 0.004));
    bs.userData.dish = dish;
    // fence, lamp posts, spruces, a jeep in the snow, searchlights
    for (let i = 0; i < 16; i++) bs.add(box(0.1, 2.2, 0.1, '#4a4a50', -30 + i * 4, 1.1, 2, 0.004));
    for (const y of [0.6, 1.4, 2.1]) bs.add(box(60, 0.03, 0.03, '#5a5a60', 0, y, 2, 0));
    for (const x of [-12, -4, 4, 12]) { const lp = new THREE.Group(); lp.position.set(x, 0, -7.5); lp.add(cylM(0.08, 0.1, 5, '#3a3a40', 0, 2.5, 0, 0.005)); lp.add(box(0.8, 0.1, 0.3, '#3a3a40', 0.3, 5, 0, 0.005)); const bl = mesh(new THREE.SphereGeometry(0.16, 12, 8), glowMat('#ffe0a0'), { cast: false }); bl.position.set(0.6, 4.88, 0); lp.add(bl); bs.add(lp); }
    A.spruces(bs, Array.from({ length: 22 }, (_, i) => [-40 + i * 4 + hash(i, 1) * 2, -26 - hash(i, 2) * 10, 1.3 + hash(i, 3) * 0.8]), 9);
    A.spruces(bs, [[-20, -6, 1.5], [-24, -2, 1.2], [20, -6, 1.4], [25, -1, 1.6]], 31);
    A.drifts(bs, [[-14, -9, 3, 1.2, 0.5], [6, -9.2, 4, 1.1, 0.4], [16, -8.8, 2.5, 1, 0.45]], { seed: 5 });
    const beamM = new THREE.MeshBasicMaterial({ color: '#dfe8ff', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, fog: false });
    bs.userData.beams = [-1, 1].map((s) => { const g = new THREE.ConeGeometry(2.4, 60, 20, 1, true); g.translate(0, -30, 0); g.rotateX(Math.PI); const b = mesh(g, beamM, { cast: false }); b.position.set(s * 18, 0.5, -20); bs.add(b); return b; });
  }

  // ================================================================ a 1955 living room on Christmas night
  const hm = G.home;
  function xmasTree(s = 1, seed = 1, led = false) {
    const g = new THREE.Group();
    g.add(cylM(0.09, 0.12, 0.5, '#5a3a22', 0, 0.25, 0, 0.006));
    g.add(box(0.5, 0.3, 0.5, '#c8322a', 0, 0.15, 0, 0.008));
    const greens = ['#1e6a3a', '#24763f', '#2a8048'];
    for (let i = 0; i < 5; i++) { const cn = outline(mesh(new THREE.ConeGeometry(1.0 - i * 0.17, 0.75, 12), toonMat(greens[i % 3])), 0.012); cn.position.y = 0.75 + i * 0.42; g.add(cn); }
    const cols = led ? ['#ff4a8a', '#4ac8ff', '#7aff6a', '#ffd43b', '#c86aff'] : ['#ff4a4a', '#ffd43b', '#4ac8ff', '#ff9a3a'];
    g.userData.bulbs = [];
    for (let i = 0; i < 46; i++) {
      const y = 0.55 + hash(i + seed, 1) * 2.0, rr = (1.0 - (y - 0.45) / 2.6) * 0.92, a = hash(i + seed, 2) * 6.283;
      if (i % 2) { const o = outline(mesh(new THREE.SphereGeometry(0.06, 10, 8), toonMat(cols[i % cols.length])), 0.006); o.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); g.add(o); }
      else { const b = mesh(new THREE.SphereGeometry(0.035, 8, 6), glowMat(cols[(i / 2) % cols.length]), { cast: false }); b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); g.add(b); g.userData.bulbs.push(b); }
    }
    const star = mesh(new THREE.OctahedronGeometry(0.16, 0), glowMat('#ffe06a'), { cast: false }); star.position.y = 2.9; star.scale.set(1, 1.2, 0.5); g.add(star);
    for (let i = 0; i < 5; i++) { const pr = box(0.4 + hash(i, 4) * 0.2, 0.3 + hash(i, 5) * 0.2, 0.4, ['#c8322a', '#2a6ac8', '#e8c040', '#3a9a5a', '#c84a9a'][i], Math.cos(i * 1.3) * 0.9, 0.16, Math.sin(i * 1.3) * 0.8 + 0.3, 0.008); pr.rotation.y = i; g.add(pr); g.add(box(0.06, 0.32 + hash(i, 5) * 0.2, 0.42, '#f4ecd8', Math.cos(i * 1.3) * 0.9, 0.17, Math.sin(i * 1.3) * 0.8 + 0.3, 0)); }
    g.scale.setScalar(s);
    return g;
  }
  function nightWindow(w, h) {
    const g = new THREE.Group();
    const tex = canvasTex(256, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0c1838'); gr.addColorStop(1, '#2a3a6a'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#e8f0ff'; for (let i = 0; i < 80; i++) { c.beginPath(); c.arc(hash(i, 1) * W, hash(i, 2) * H, 1.5 + hash(i, 3) * 2.5, 0, 7); c.fill(); } c.fillStyle = '#dfe8f4'; c.fillRect(0, H * 0.82, W, H * 0.18); });
    const gl = mesh(new THREE.PlaneGeometry(w, h), glowMat('#ffffff', { map: tex }), { cast: false }); g.add(gl);
    const fm = toonMat('#f2ece0');
    g.add(box(w + 0.2, 0.12, 0.12, fm, 0, h / 2, 0.04, 0.006)); g.add(box(w + 0.3, 0.12, 0.25, fm, 0, -h / 2, 0.08, 0.006));
    for (const s of [-1, 1]) g.add(box(0.12, h, 0.12, fm, s * w / 2, 0, 0.04, 0.006));
    g.add(box(0.06, h, 0.06, fm, 0, 0, 0.04, 0)); g.add(box(w, 0.06, 0.06, fm, 0, 0, 0.04, 0));
    return g;
  }
  {
    const floor = mesh(new THREE.PlaneGeometry(12, 10), toonMat('#ffffff', { map: P.parquetTex([4, 4]) }), { cast: false }); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; hm.add(floor);
    const rug = mesh(new THREE.CircleGeometry(2.0, 40), toonMat('#8a2a2a'), { cast: false }); rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.012, -0.4); rug.scale.set(1.3, 1, 1); hm.add(rug);
    const wp = toonMat('#ffffff', { map: P.wallpaperTex('#e8d8b0', '#c8b48a', [6, 2]) });
    const wpS = toonMat('#ffffff', { map: P.wallpaperTex('#e8d8b0', '#c8b48a', [5, 2]) });
    hm.add(box(12, 3.4, 0.2, wp, 0, 1.7, -4.1, 0.01)); for (const s of [-1, 1]) hm.add(box(0.2, 3.4, 10, wpS, s * 5.1, 1.7, 0, 0.01));
    hm.add(box(12, 0.14, 0.24, '#6a4a32', 0, 0.07, -3.98, 0.004)); hm.add(box(12, 0.08, 0.26, '#f2ece0', 0, 3.3, -3.98, 0.004));
    // the fireplace with stockings
    const fp = new THREE.Group(); fp.position.set(-1.6, 0, -3.75); hm.add(fp);
    fp.add(box(2.3, 1.5, 0.55, '#a8583a', 0, 0.75, 0, 0.012)); fp.add(box(2.6, 0.14, 0.7, '#f2ece0', 0, 1.55, 0.05, 0.008));
    fp.add(box(1.1, 0.8, 0.1, '#1a1210', 0, 0.45, 0.26, 0.006));
    const fire = mesh(new THREE.PlaneGeometry(0.8, 0.5), glowMat('#ff9a3a', { transparent: true, opacity: 0.9 }), { cast: false }); fire.position.set(0, 0.32, 0.3); fp.add(fire); hm.userData.fire = fire;
    for (let i = 0; i < 3; i++) { const st = new THREE.Group(); st.position.set(-0.7 + i * 0.7, 1.35, 0.38); st.add(box(0.2, 0.36, 0.1, ['#c8322a', '#2a7a4a', '#c8322a'][i], 0, -0.2, 0, 0.006)); st.add(box(0.26, 0.1, 0.12, '#f4f0e8', 0, -0.02, 0, 0.004)); st.add(box(0.2, 0.12, 0.1, ['#c8322a', '#2a7a4a', '#c8322a'][i], 0.08, -0.36, 0, 0.006)); fp.add(st); }
    const gar = new THREE.Group(); fp.add(gar); for (let i = 0; i < 12; i++) { const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), toonMat('#2a7a4a'), { cast: false }); b.position.set(-1.2 + i * 0.22, 1.66, 0.3); gar.add(b); }
    // the radio console, the window, the tree with presents
    const rc = new THREE.Group(); rc.position.set(0.9, 0, -3.75); hm.add(rc);
    rc.add(box(1.2, 1.0, 0.5, '#7a4a28', 0, 0.55, 0, 0.012)); rc.add(box(0.9, 0.45, 0.04, '#c8b088', 0, 0.45, 0.26, 0.004));
    const dial = mesh(new THREE.PlaneGeometry(0.6, 0.16), glowMat('#ffd890'), { cast: false }); dial.position.set(0, 0.86, 0.26); rc.add(dial); hm.userData.dial = dial;
    for (const s of [-1, 1]) { const kn = cylM(0.05, 0.05, 0.04, '#3a2a1a', s * 0.42, 0.86, 0.27); kn.rotation.x = Math.PI / 2; rc.add(kn); }
    const win = nightWindow(1.6, 1.6); win.position.set(2.7, 1.75, -3.98); hm.add(win);
    // a wreath above the radio, two candles and a little nativity star on its lid
    const wr = new THREE.Group(); wr.position.set(0.9, 2.05, -3.95); hm.add(wr);
    wr.add(outline(mesh(new THREE.TorusGeometry(0.34, 0.11, 10, 28), toonMat('#2a7a4a')), 0.01));
    for (let i = 0; i < 9; i++) { const a2 = i / 9 * Math.PI * 2, be = mesh(new THREE.SphereGeometry(0.045, 8, 6), toonMat('#d8322a'), { cast: false }); be.position.set(Math.cos(a2) * 0.34, Math.sin(a2) * 0.34, 0.1); wr.add(be); }
    const bow = new THREE.Group(); bow.position.set(0, -0.36, 0.12); wr.add(bow);
    for (const sx of [-1, 1]) { const l = outline(mesh(new THREE.ConeGeometry(0.1, 0.2, 4), toonMat('#d8322a')), 0.006); l.rotation.z = sx * Math.PI / 2; l.position.x = sx * 0.1; bow.add(l); }
    for (const sx of [-0.42, 0.42]) {
      rc.add(cylM(0.07, 0.08, 0.05, '#c8a040', sx, 1.08, 0.05, 0.004)); rc.add(cylM(0.035, 0.035, 0.3, '#f4ecd8', sx, 1.25, 0.05, 0.004));
      const fl = mesh(new THREE.SphereGeometry(0.035, 8, 6), glowMat('#ffc040'), { cast: false }); fl.position.set(sx, 1.43, 0.05); fl.scale.y = 1.7; rc.add(fl);
    }
    rc.add(box(0.5, 0.04, 0.3, '#f2ece0', 0, 1.07, 0.02, 0.004));
    const tree = xmasTree(1.0, 3); tree.position.set(4.0, 0, -2.7); hm.add(tree); hm.userData.tree = tree;
    // the phone table, the sofa, the armchair, a standing lamp, a framed picture
    hm.add(box(0.45, 0.75, 0.62, '#6a4a32', 4.75, 0.375, -0.9, 0.01)); hm.add(box(0.5, 0.05, 0.68, '#5a3a24', 4.75, 0.77, -0.9, 0.005));
    const sofa = SW.sofa('#3a7a5a'); sofa.position.set(-4.4, 0, 0.6); sofa.rotation.y = Math.PI / 2; hm.add(sofa);
    const arm = new THREE.Group(); arm.position.set(-2.8, 0, -0.4); arm.rotation.y = 0.7; hm.add(arm);
    arm.add(box(1.1, 0.45, 1.0, '#a86a3a', 0, 0.35, 0, 0.012)); arm.add(box(1.1, 0.8, 0.25, '#a86a3a', 0, 0.8, -0.42, 0.012)); for (const s of [-1, 1]) arm.add(box(0.2, 0.55, 1.0, '#a86a3a', s * 0.55, 0.55, 0, 0.01));
    hm.userData.arm = arm;
    const sl = new THREE.Group(); sl.position.set(-4.4, 0, -3.3); sl.add(cylM(0.18, 0.22, 0.05, '#3a3a3a', 0, 0.03, 0)); sl.add(cylM(0.02, 0.02, 1.6, '#c8a040', 0, 0.8, 0, 0.004)); const sh = cylM(0.22, 0.32, 0.4, '#f4e8c8', 0, 1.75, 0); sl.add(sh); hm.add(sl);
    const pic = mesh(new THREE.PlaneGeometry(0.8, 0.6), toonMat('#ffffff', { map: canvasTex(128, 96, (c, W, H) => { c.fillStyle = '#7aa0c8'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8f0f8'; c.beginPath(); c.moveTo(0, H); c.lineTo(40, 30); c.lineTo(70, 60); c.lineTo(100, 20); c.lineTo(W, H); c.fill(); c.strokeStyle = '#6a4a2a'; c.lineWidth = 10; c.strokeRect(0, 0, W, H); }) }), { cast: false });
    pic.position.set(-5.0, 2.1, 0.6); pic.rotation.y = Math.PI / 2; hm.add(pic);
    hm.add(box(1.4, 0.5, 0.7, '#7a5a3a', -0.6, 0.25, 1.4, 0.01));
  }

  // ================================================================ a street of houses, night, snow, a child calling at every window
  const st_ = G.street;
  const bays = [];
  {
    A.snowField(st_, { seed: 9, repeat: 120 });
    const road = mesh(new THREE.PlaneGeometry(200, 7), toonMat('#5a6070'), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 4); st_.add(road);
    for (let i = 0; i < 40; i++) { const r = mesh(new THREE.PlaneGeometry(2, 0.15), toonMat('#e8e4d8'), { cast: false }); r.rotation.x = -Math.PI / 2; r.position.set(-100 + i * 5, 0.02, 4); st_.add(r); }
    const cols = ['#e8d8b8', '#c8d8e8', '#f0d0c0', '#d8e8c8', '#e8e0f0'];
    for (let i = 0; i < 5; i++) {
      const x = -16 + i * 8, h = new THREE.Group(); h.position.set(x, 0, -4); st_.add(h);
      h.add(box(6.4, 3.6, 5, cols[i], 0, 1.8, 0, 0.014));
      const sh = new THREE.Shape(); sh.moveTo(-3.4, 0); sh.lineTo(0, 2.2); sh.lineTo(3.4, 0); sh.lineTo(-3.4, 0);
      for (const s of [-1, 1]) { const gb = mesh(new THREE.ShapeGeometry(sh), toonMat(cols[i], { side: THREE.DoubleSide })); gb.position.set(0, 3.6, s * 2.5); h.add(gb); }
      for (const s of [-1, 1]) { const r = box(4.2, 0.16, 5.6, '#f4f8fc', s * 1.65, 4.7, 0, 0.012); r.rotation.z = -s * Math.atan2(2.2, 3.4); h.add(r); }
      h.add(box(0.6, 1.6, 0.6, '#8e4a36', 1.8, 5.0, -0.8, 0.01));
      // the bay window: a warm room behind glass, the child stands in it
      const bay = new THREE.Group(); bay.position.set(-1.0, 0, 2.5); h.add(bay);
      bay.add(box(2.4, 1.0, 0.7, cols[i], 0, 0.5, 0.35, 0.01));
      const room = mesh(new THREE.PlaneGeometry(2.2, 1.5), glowMat('#ffc878'), { cast: false }); room.position.set(0, 1.8, 0.02); bay.add(room);
      const gl = mesh(new THREE.PlaneGeometry(2.2, 1.5), new THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.16, depthWrite: false }), { cast: false }); gl.position.set(0, 1.8, 0.72); bay.add(gl);
      const fm = toonMat('#f6f2ea');
      bay.add(box(2.5, 0.14, 0.8, fm, 0, 2.6, 0.36, 0.008)); bay.add(box(2.5, 0.12, 0.8, fm, 0, 1.03, 0.36, 0.008)); for (const s of [-1, 0, 1]) bay.add(box(0.1, 1.5, 0.1, fm, s * 1.15, 1.8, 0.72, 0.006));
      bay.add(box(2.5, 0.12, 0.85, '#f4f8fc', 0, 2.72, 0.38, 0.006));
      // a wreath on the door and string lights under the eaves
      h.add(box(1.0, 2.1, 0.1, ['#8a2a2a', '#2a4a6a', '#2a5a3a', '#6a3a5a', '#8a5a2a'][i], 1.8, 1.05, 2.53, 0.008));
      const wr = outline(mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 20), toonMat('#2a7a4a')), 0.006); wr.position.set(1.8, 1.6, 2.62); h.add(wr);
      F.stringLights(h, [[-3.2, 3.5, 2.6], [3.2, 3.5, 2.6]], { sag: 0.25, n: 12 });
      bays.push(W3('street', x - 1.0, 0, -4 + 2.5));
    }
    for (let i = 0; i < 6; i++) { const lp = P.gasLamp(); lp.position.set(-20 + i * 8, 0, 8.5); st_.add(lp); }
    // the apartment block at the end of the street: four windows by five floors, a child phoning in every one
    const apt = new THREE.Group(); apt.position.set(34, 0, -2); st_.add(apt);
    const brick = toonMat('#a8583a'), brick2 = toonMat('#94492f'), stone = toonMat('#e8dcc8');
    apt.add(box(13, 15.6, 7.6, brick2, 0, 7.8, -4.2, 0.016));
    for (const x of [[-5.925, 1.15], [-3.0, 1.3], [0, 1.3], [3.0, 1.3], [5.925, 1.15]]) apt.add(box(x[1], 15.6, 0.4, brick, x[0], 7.8, -0.2, 0.012));
    for (const [y0, y1] of [[0, 1.0], [2.9, 4.0], [5.9, 7.0], [8.9, 10.0], [11.9, 13.0], [14.9, 15.6]]) apt.add(box(13, y1 - y0, 0.4, brick, 0, (y0 + y1) / 2, -0.2, 0.012));
    apt.add(box(13.6, 0.5, 8.4, stone, 0, 15.8, -4, 0.012)); apt.add(box(13.4, 0.3, 8.2, '#f4f8fc', 0, 16.2, -4, 0.008));
    apt.add(box(3.2, 0.3, 1.4, stone, 0, 3.3, 0.6, 0.008));
    const kidWin = [0, 1, 2, 3, 4, 5].map((v) => canvasTex(256, 288, (c, W, H) => {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffd890'); g.addColorStop(1, '#ffb466'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = ['#c8322a', '#2a6a4a', '#3a5aa8', '#a84a8a', '#c8822a', '#4a8a9a'][v]; c.fillRect(0, 0, 40, H); c.fillRect(W - 40, 0, 40, H);
      if (v % 3 === 1) { c.fillStyle = '#2a7a4a'; c.beginPath(); c.moveTo(196, 120); c.lineTo(226, 230); c.lineTo(166, 230); c.fill(); c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(196, 118, 8, 0, 7); c.fill(); }
      const cx = v % 2 ? 110 : 140, sh = ['#6aa0d8', '#e88aa8', '#7ab86a', '#f0c050', '#c87a4a', '#b88ad8'][v];
      c.lineWidth = 7; c.strokeStyle = '#111';
      c.fillStyle = sh; c.beginPath(); c.moveTo(cx - 46, H); c.quadraticCurveTo(cx - 48, 200, cx, 196); c.quadraticCurveTo(cx + 48, 200, cx + 46, H); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#f2efe8'; c.beginPath(); c.arc(cx, 150, 52, 0, 7); c.fill(); c.stroke();
      c.fillStyle = ['#b8782a', '#5a3a1a', '#2a1e14', '#c8903a', '#6a4a2a', '#3a2a1e'][v]; c.beginPath(); c.arc(cx, 146, 53, Math.PI * 1.08, Math.PI * 1.92); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#111'; c.beginPath(); c.arc(cx - 16, 154, 6, 0, 7); c.arc(cx + 16, 154, 6, 0, 7); c.fill();
      c.lineWidth = 5; c.beginPath(); c.arc(cx, 170, 14, 0.2, Math.PI - 0.2); c.stroke();
      const s2 = v % 2 ? 1 : -1; c.fillStyle = '#1e1e22'; c.save(); c.translate(cx + s2 * 52, 150); c.rotate(s2 * 0.3); c.fillRect(-9, -36, 18, 72); c.fillRect(-15, -40, 24, 16); c.fillRect(-15, 24, 24, 16); c.restore();
    }));
    st_.userData.aptWins = [];
    for (let f = 0; f < 5; f++) for (let col = 0; col < 4; col++) {
      const x = -4.5 + col * 3, y0 = 1.0 + f * 3, live = [[0, 1], [0, 3], [1, 0], [1, 2], [2, 1]].findIndex(([a, b]) => a === f && b === col);
      const gl = mesh(new THREE.PlaneGeometry(1.7, 1.9), glowMat('#ffffff', { map: live >= 0 ? kidWin[5] : kidWin[(f * 4 + col) % 6] }), { cast: false }); gl.position.set(x, y0 + 0.95, live >= 0 ? -0.39 : -0.3); apt.add(gl);
      if (live >= 0) gl.material = glowMat('#ffd08a');
      apt.add(box(2.0, 0.12, 0.34, stone, x, y0 - 0.06, 0.08, 0.006)); apt.add(box(1.9, 0.14, 0.2, stone, x, y0 + 1.95, 0.02, 0.006));
      if (live < 0) { apt.add(box(1.7, 0.06, 0.08, '#f4f0e8', x, y0 + 0.95, -0.25, 0)); apt.add(box(0.06, 1.9, 0.08, '#f4f0e8', x, y0 + 0.95, -0.25, 0)); }
      apt.add(box(1.9, 0.1, 0.25, '#f4f8fc', x, y0 + 0.04, 0.12, 0.004));
      st_.userData.aptWins.push({ f, col, live, pos: W3('street', 34 + x, y0, -2) });
    }
    A.spruces(st_, [[26.5, -1, 1.5], [41.5, -1.5, 1.7], [44, -6, 1.4]], 41);
    A.drifts(st_, [[27, 0.6, 2, 0.8, 0.5], [41, 0.6, 2.5, 0.9, 0.45]], { seed: 8 });
    A.spruces(st_, Array.from({ length: 14 }, (_, i) => [-30 + i * 4.5, -14 - hash(i, 2) * 5, 1.4 + hash(i, 3) * 0.6]), 13);
    for (let i = 0; i < 5; i++) { const hs = F.usHouse(); hs.position.set(-18 + i * 9, 0, 16); hs.rotation.y = Math.PI; st_.add(hs); }
    A.drifts(st_, Array.from({ length: 12 }, (_, i) => [-22 + i * 4, -1.2 + hash(i, 1) * 0.4, 1.4 + hash(i, 2), 0.6, 0.35, hash(i, 3)]), { seed: 4 });
  }

  // ================================================================ the radio studio
  const rd = G.radio;
  {
    const floor = mesh(new THREE.PlaneGeometry(10, 9), toonMat('#6a2a2a'), { cast: false }); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; rd.add(floor);
    const acT = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#c8b898'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(90,70,40,0.35)'; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.beginPath(); c.arc(16 + x * 32, 16 + y * 32, 4, 0, 7); c.fill(); } c.strokeStyle = 'rgba(90,70,40,0.4)'; c.lineWidth = 3; c.strokeRect(0, 0, W, H); }, { repeat: [6, 2] });
    const acM = toonMat('#ffffff', { map: acT });
    rd.add(box(10, 3.6, 0.2, acM, 0, 1.8, -3.6, 0.01)); for (const s of [-1, 1]) rd.add(box(0.2, 3.6, 9, acM, s * 4.6, 1.8, 0, 0.01));
    rd.add(box(10, 0.9, 0.22, '#5a3a24', 0, 0.45, -3.5, 0.006));
    const desk = new THREE.Group(); desk.position.set(0, 0, -0.9); rd.add(desk);
    desk.add(box(3.0, 0.8, 1.1, '#7a4a28', 0, 0.4, 0, 0.012)); desk.add(box(3.1, 0.06, 1.2, '#5a3420', 0, 0.82, 0, 0.008));
    for (const s of [-1, 1]) { const tt = new THREE.Group(); tt.position.set(s * 1.0, 0.85, 0.05); tt.add(box(0.6, 0.1, 0.5, '#3a3a40', 0, 0.05, 0, 0.006)); const pl = cylM(0.2, 0.2, 0.02, '#1a1a1a', 0, 0.11, 0, 0.004); tt.add(pl); rd.userData['tt' + s] = pl; desk.add(tt); }
    const onair = new THREE.Group(); onair.position.set(0, 2.75, -3.45); rd.add(onair);
    onair.add(box(1.7, 0.6, 0.2, '#2a2a2a', 0, 0, 0, 0.008));
    const oa = F.sign(['ON AIR'], 1.5, 0.45, { bg: '#ff2a1a', fg: '#ffffff', border: 0, font: '900 150px "DejaVu Sans"', basic: true }); oa.position.z = 0.11; onair.add(oa); rd.userData.onair = oa;
    const ws = F.sign(['RADIO'], 1.6, 0.5, { bg: '#2a3a5a', fg: '#ffd43b', border: 10, font: '900 150px "DejaVu Serif"' }); ws.position.set(-2.6, 2.4, -3.48); rd.add(ws);
    const cw = mesh(new THREE.PlaneGeometry(3, 1.4), new THREE.MeshBasicMaterial({ color: '#3a5a7a', transparent: true, opacity: 0.55 }), { cast: false }); cw.position.set(-4.48, 1.8, -0.5); cw.rotation.y = Math.PI / 2; rd.add(cw);
    rd.add(box(0.1, 1.6, 3.2, '#5a3a24', -4.45, 1.8, -0.5, 0.006));
    for (let i = 0; i < 9; i++) rd.add(box(0.06, 0.3 + hash(i, 1) * 0.1, 0.22, ['#c8322a', '#2a5aa8', '#e8c040', '#3a3a3a'][i % 4], 2.6 + i * 0.09, 1.95, -3.35, 0.004));
    rd.add(box(1.2, 0.04, 0.3, '#5a3a24', 2.95, 1.78, -3.35, 0.004));
  }

  // ================================================================ the night sky over the mountains
  const sk = G.sky;
  const bigMoon = mesh(new THREE.CircleGeometry(30, 48), new THREE.MeshBasicMaterial({ color: '#fff4d0', fog: false, toneMapped: false }), { cast: false }); bigMoon.position.set(-10, 55, -230); sk.add(bigMoon);
  const bigGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#b8c8ff', transparent: true, opacity: 0.55, depthWrite: false, fog: false })); bigGlow.scale.setScalar(150); bigGlow.position.set(-10, 55, -229); sk.add(bigGlow);
  {
    A.snowField(sk, { seed: 12, repeat: 160, y: -60 });
    const low = new THREE.Group(); low.position.y = -60; sk.add(low);
    WR.mountains(low, { seed: 21, n: 26, dist: 460, arc: Math.PI * 2, h: [70, 140], colors: ['#3a4a6a', '#4a5a7a', '#dfe8f4'], line: 0.7, sharp: 1.3 });
    K.clouds(sk, 5, { n: 10, color: '#8a9ac8', glow: '#2a3a6a', y: -30, dist: 140 });
  }
  // the sleigh: a red body with gold trim, curled runners, a sack of toys, Santa at the reins
  const sleigh = new THREE.Group(); scene.add(sleigh); actor(sleigh);
  {
    const red = toonMat('#c8222a'), gold = toonMat('#e8c040');
    sleigh.add(box(1.1, 0.5, 1.8, red, 0, 0.6, 0, 0.014));
    const back = box(1.1, 0.7, 0.25, red, 0, 1.05, -0.8, 0.014); back.rotation.x = -0.25; sleigh.add(back);
    const front = box(1.1, 0.35, 0.3, red, 0, 0.95, 0.85, 0.012); front.rotation.x = 0.5; sleigh.add(front);
    sleigh.add(box(1.16, 0.06, 1.9, gold, 0, 0.86, 0, 0.006));
    for (const s of [-1, 1]) {
      sleigh.add(box(0.06, 0.06, 2.4, gold, s * 0.5, 0.08, 0.1, 0.006));
      const cur = outline(mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 16, Math.PI * 1.2), gold), 0.006); cur.rotation.y = Math.PI / 2; cur.position.set(s * 0.5, 0.28, 1.3); sleigh.add(cur);
      for (const z of [-0.6, 0.5]) sleigh.add(box(0.05, 0.35, 0.05, gold, s * 0.5, 0.25, z, 0.004));
    }
    const sack = outline(mesh(new THREE.SphereGeometry(0.45, 18, 14), toonMat('#8a5a34')), 0.012); sack.scale.set(1, 1.1, 0.9); sack.position.set(0, 1.15, -0.45); sleigh.add(sack);
    for (let i = 0; i < 3; i++) sleigh.add(box(0.22, 0.22, 0.22, ['#2a7a4a', '#2a6ac8', '#e8c040'][i], -0.2 + i * 0.2, 1.55, -0.5 + (i % 2) * 0.1, 0.006));
  }

  // ================================================================ today's call centre
  const cc = G.center;
  {
    const floor = mesh(new THREE.PlaneGeometry(20, 14), toonMat('#9aa4b4'), { cast: false }); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; cc.add(floor);
    cc.add(box(20, 4.5, 0.2, '#e4e8ee', 0, 2.25, -6.1, 0.01)); for (const s of [-1, 1]) cc.add(box(0.2, 4.5, 14, '#dce2ea', s * 9.6, 2.25, 0, 0.01));
    const scr = (tex, w, h, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(box(w + 0.15, h + 0.15, 0.12, '#1a1a1e', 0, 0, 0, 0.008)); const m = mesh(new THREE.PlaneGeometry(w, h), glowMat('#ffffff', { map: tex }), { cast: false }); m.position.z = 0.07; g.add(m); cc.add(g); return g; };
    scr(trackTex, 6, 3, 0, 2.7, -5.9);
    const cntTex = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#0a1a3a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd43b'; c.font = '900 64px "DejaVu Sans"'; c.textAlign = 'center'; c.fillText('CALLS', 256, 150); c.fillStyle = '#ffffff'; c.font = '900 110px "DejaVu Sans"'; c.fillText('100,000+', 256, 290); c.fillStyle = '#7aff8a'; c.font = '900 48px "DejaVu Sans"'; c.fillText('DEC 24', 256, 400); });
    const globeTex = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#0a1a3a'; c.fillRect(0, 0, W, H); c.fillStyle = '#1e4a9a'; c.beginPath(); c.arc(256, 256, 200, 0, 7); c.fill(); c.fillStyle = '#5ac87a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(170 + hash(i, 1) * 170, 150 + hash(i, 2) * 220, 30 + hash(i, 3) * 50, 20 + hash(i, 4) * 40, hash(i, 5) * 3, 0, 7); c.fill(); } c.strokeStyle = '#ffd43b'; c.setLineDash([12, 10]); c.lineWidth = 6; c.beginPath(); c.arc(256, 256, 150, -2.6, -0.4); c.stroke(); c.setLineDash([]); c.fillStyle = '#ff4a4a'; c.beginPath(); c.arc(256 + Math.cos(-0.4) * 150, 256 + Math.sin(-0.4) * 150, 16, 0, 7); c.fill(); });
    scr(cntTex, 2.4, 2.4, -5.2, 2.6, -5.9); scr(globeTex, 2.4, 2.4, 5.2, 2.6, -5.9);
    const tm = toonMat('#f4f4f0');
    for (const z of [-2.8, -0.2]) { cc.add(box(12, 0.06, 1.0, tm, 0, 0.76, z, 0.008)); for (const x of [-5.8, 5.8]) cc.add(box(0.08, 0.74, 0.9, '#8a9098', x, 0.37, z, 0.004)); }
    for (const z of [-2.8, -0.2]) for (let i = 0; i < 6; i++) { const x = -5 + i * 2; const lp = new THREE.Group(); lp.position.set(x, 0.79, z); lp.add(box(0.4, 0.02, 0.3, '#3a3a40', 0, 0.01, 0, 0.004)); const sc2 = box(0.4, 0.27, 0.02, '#2a2a30', 0, 0.15, -0.14, 0.004); sc2.rotation.x = -0.2; lp.add(sc2); const sm = mesh(new THREE.PlaneGeometry(0.36, 0.23), glowMat('#ffffff', { map: trackTex }), { cast: false }); sm.position.set(0, 0.155, -0.125); sm.rotation.x = -0.2; lp.add(sm); cc.add(lp); }
    const tr2 = xmasTree(1.2, 9, true); tr2.position.set(7.8, 0, -4.4); cc.add(tr2); cc.userData.tree = tr2;
    F.bunting(cc, [[-9.5, 4.2, -6], [9.5, 4.2, -6]], { sag: 0.5, n: 24, colors: ['#d8322a', '#2a8a4a', '#f4ecd8', '#e8c040'] });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const st = mesh(new THREE.BoxGeometry(0.3, 0.05, 3), glowMat('#f4f8ff'), { cast: false }); st.position.set(s * 3.5, 4.48, -4 + i * 3); cc.add(st); }
    const ceil = mesh(new THREE.PlaneGeometry(20, 14), toonMat('#d8dce4'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 4.5; cc.add(ceil);
  }

  // ================================================================ a living room of today, Christmas Eve
  const md = G.modern;
  {
    const floor = mesh(new THREE.PlaneGeometry(12, 10), toonMat('#b89a78'), { cast: false }); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; md.add(floor);
    const rug = mesh(new THREE.PlaneGeometry(4, 3), toonMat('#e8e4dc'), { cast: false }); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, 0.4); md.add(rug);
    md.add(box(12, 3.2, 0.2, '#6a8a9a', 0, 1.6, -3.6, 0.01)); for (const s of [-1, 1]) md.add(box(0.2, 3.2, 9, '#e8e2d8', s * 5.2, 1.6, 0, 0.01));
    const sofa = new THREE.Group(); sofa.position.set(0, 0, -1.9); md.add(sofa);
    const sm = toonMat('#8a8e98'); sofa.add(box(3.2, 0.45, 1.0, sm, 0, 0.32, 0, 0.012)); sofa.add(box(3.2, 0.7, 0.3, sm, 0, 0.75, -0.4, 0.012)); for (const s of [-1, 1]) sofa.add(box(0.3, 0.6, 1.0, sm, s * 1.6, 0.45, 0, 0.012));
    for (const [x, col] of [[-1.1, '#d8322a'], [1.1, '#2a8a4a']]) { const cu = box(0.5, 0.45, 0.14, col, x, 0.8, -0.2, 0.008); cu.rotation.x = -0.2; sofa.add(cu); }
    const blanket = box(1.4, 0.06, 0.9, '#e8c040', -0.4, 0.58, 0.05, 0.006); sofa.add(blanket);
    const tv = new THREE.Group(); tv.position.set(-3.0, 1.7, -3.45); md.add(tv); tv.add(box(2.2, 1.3, 0.08, '#111114', 0, 0, 0, 0.008)); const tvs = mesh(new THREE.PlaneGeometry(2.05, 1.15), glowMat('#ffffff', { map: trackTex }), { cast: false }); tvs.position.z = 0.05; tv.add(tvs);
    const win = nightWindow(1.8, 1.7); win.position.set(2.0, 1.7, -3.48); md.add(win);
    const tr3 = xmasTree(1.0, 17, true); tr3.position.set(3.9, 0, -2.6); md.add(tr3); md.userData.tree = tr3;
    md.add(box(1.3, 0.4, 0.6, '#f4f0e8', 0, 0.2, 0.6, 0.008));
    const cookies = cylM(0.18, 0.16, 0.03, '#f4f4f0', 0.2, 0.42, 0.6, 0.004); md.add(cookies); md.add(cylM(0.04, 0.04, 0.14, '#f4f4f0', -0.25, 0.47, 0.6, 0.004));
    F.stringLights(md, [[-5, 3.0, -3.45], [5, 3.0, -3.45]], { sag: 0.35, n: 20 });
  }

  // ---------------------------------------------------------------- helpers: people, animals, props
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
    if (o.sit) sitDown(c, o.sit);
    const blink = o.expr === 'happy' ? 0 : (o.blink ?? blinkAt(t + c.seed * 1.7));
    const look = o.look || [0, 0], mouth = o.mouth || 0;
    const key = `${o.expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
    if (c._fk !== key) { c.drawFace({ expr: o.expr || 'neutral', mouth, blink, look }); c._fk = key; }
    return c;
  }
  function sitDown(c, k) { c.root.position.y -= 0.14 * k; for (const L of c.legs) { L.pivot.rotation.x = -1.5 * k; L.knee.rotation.x = 1.5 * k; } }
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
  const hands = (c) => { c.root.updateMatrixWorld(true); return c.arms.map((a) => a.grip.getWorldPosition(new THREE.Vector3())); };
  const mid = (c) => { const [a, b] = hands(c); return a.add(b).multiplyScalar(0.5); };
  const fwd = (o) => V(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y));
  const rightOf = (o) => { const f = fwd(o); return V(-f.z, 0, f.x); };
  const headW = (c) => { c.root.updateMatrixWorld(true); return c.head.getWorldPosition(V(0, 0, 0)); };
  const place = (p, pos, yaw = 0, o = {}) => { p.visible = true; p.position.copy(pos); p.rotation.set(o.rx || 0, yaw + (o.ry || 0), o.rz || 0); p.scale.setScalar(o.s || 1); return p; };
  function dogW(d, t, pos, yaw, o = {}) {
    show(d.root);
    d.root.position.copy(pos); d.root.rotation.set(o.pitch || 0, yaw, o.roll || 0);
    d.root.scale.setScalar(o.size || d.size);
    d.update(t, { blink: blinkAt(t * 1.1 + d.seed), ...o });
    return d;
  }
  // a handset held to the ear (side -1: right hand), the cord back to its base
  function holdPhone(c, hs, side = -1, o = {}) {
    const H = headW(c), f = fwd(c.root), r = rightOf(c.root).multiplyScalar(side < 0 ? 1 : -1), sc = c.root.scale.x;
    const p = H.clone().addScaledVector(r, 0.43 * sc).addScaledVector(f, 0.05 * sc).add(V(0, -0.1 * sc, 0));
    place(hs, p, c.root.rotation.y + (side < 0 ? 0 : Math.PI), { rx: 0, rz: 0.25 * (side < 0 ? -1 : 1), s: o.s || sc * 1.0 });
    reach(c, side, p.clone().addScaledVector(r, 0.04 * sc).add(V(0, -0.02, 0)));
    if (o.base) rope(o.base.position.clone().add(V(0, 0.06, -0.08)), p.clone().add(V(0, -0.12 * sc, 0)), 0.008);
    return p;
  }
  // a handset resting on its cradle
  function onCradle(base, hs, ring = 0, t = 0) {
    const j = ring ? Math.sin(t * 60) * 0.012 * ring : 0;
    place(hs, base.position.clone().add(V(j, 0.2 + Math.abs(j) * 2, -0.03)), base.rotation.y, { rz: Math.PI / 2 });
  }
  function phoneAt(base, hs, pos, yaw, ring, t) {
    place(base, pos, yaw, { rz: ring ? Math.sin(t * 55) * 0.05 * ring : 0 });
    if (hs) onCradle(base, hs, ring, t);
    if (ring) for (const s of [-1, 1]) spr('ring', pos.clone().add(V(0, 0.3, 0)), 0.34 + 0.05 * Math.sin(t * 30), { op: 0.9 });
  }
  const santaHatOn = (c, k, i) => { const H = headW(c), s = c.root.scale.x; place(hats[k], H.clone().add(V(0, 0.2 * s, 0)), c.root.rotation.y, { s }); return i; };
  const headsetOn = (c, k) => { const H = headW(c), s = c.root.scale.x; place(phonesP[k], H.clone().add(V(0, 0.06 * s, 0)), c.root.rotation.y, { s }); };
  // the room's crew at their scopes, facing the board
  const SEATS = [[-4.6, -1.55], [-1.55, -1.55], [1.55, -1.55], [4.6, -1.55], [-3.0, 1.25], [0, 1.25]];
  function crewAt(c, o = {}) {
    airmen.forEach((p, i) => { if (o.skip && o.skip.includes(i)) return; const [x, z] = SEATS[i];
      guy(p, c.t, 'bunker', x + 0.1, z, { yaw: Math.PI + (o.turn ? o.turn * (i % 2 ? 0.6 : -0.6) : 0), sit: 1, y: 0.06, pose: o.pose || 'hold', k: 0.7, talk: o.talk || 0, expr: o.expr || 'neutral', mouth: o.mouth || 0, look: o.look || [0, 0.1] }); });
  }
  const scopes = (t) => { for (const [i, sw] of bk.userData.scopes.entries()) sw.rotation.z = -t * 2.2 - i * 1.3; };
  const plotters = (c, o = {}) => { guy(airmen[3], c.t, 'bunker', -2.4, -5.75, { yaw: 0, pose: 'point', expr: 'neutral', ...o }); };
  function bunkerLights(c, o = {}) {
    light(W3('bunker', 0, 2.6, -3.5), '#7ad0ff', 3.5, 12, 1.4);
    light(W3('bunker', -1.0, 1.9, 3.3), '#ffd8a0', o.lamp ?? 4, 6, 1.5);
    const al = o.alarm || 0;
    if (al) { const k = 0.5 + 0.5 * Math.sin(c.t * 9); light(W3('bunker', -3.2, 5.6, -3.2), '#ff2a1a', 30 * al * k, 18, 1.1); light(W3('bunker', 3.2, 5.6, -3.2), '#ff2a1a', 30 * al * (1 - k), 18, 1.1); bk.userData.beacon.material.color.setRGB(1, 0.15 + 0.2 * k, 0.1); bk.userData.alarm.material.color.setRGB(1, 0.4 + 0.6 * k, 0.4 + 0.6 * k); }
    else { bk.userData.beacon.material.color.set('#5a1a1a'); bk.userData.alarm.material.color.set('#5a3a3a'); }
    scopes(c.t);
  }
  const RED_AT = W3('bunker', 0.55, 1.23, 3.05), BLACK_AT = W3('bunker', 1.05, 1.23, 3.35);
  // the colonel at his desk (sitting, facing the board)
  const shoupDesk = (c, o = {}) => guy(shoup, c.t, 'bunker', o.x ?? 0.15, o.z ?? 3.95, { y: 0.35, yaw: Math.PI + (o.turn || 0), sit: 1, ...o });
  const treeLights = (tr, t) => { if (!tr) return; tr.userData.bulbs.forEach((b, i) => { const on = Math.sin(t * 3 + i * 1.7) > -0.3; b.visible = on; }); };

  const sets = {
    bunker: { group: bk, env: { fog: ['#0a1018', 18, 60], bg: '#0a0e14', hemi: ['#8aa0c8', '#1a1e28', 0.75], sun: ['#c8d8ff', 0.9, [3, 10, 8]], fill: ['#ffd8a8', 0.5, [-4, 4, 10]], rim: ['#6ad0ff', 0.9, [0, 5, -12]], exposure: 1.12, sat: 1.08, warm: 0.98, vig: 0.5, bloom: 0.8, shadows: false }, apply: indoor },
    bunkerAlarm: { group: bk, env: { fog: ['#1a0a0a', 18, 60], bg: '#120808', hemi: ['#c89090', '#2a1010', 0.55], sun: ['#ffc0b0', 0.6, [3, 10, 8]], fill: ['#ff7a6a', 0.55, [-4, 4, 10]], rim: ['#ff3a2a', 1.2, [0, 5, -12]], exposure: 1.12, sat: 1.06, warm: 1.0, vig: 0.55, bloom: 0.85, tint: '#fff0ec', shadows: false }, apply: indoor },
    bunkerXmas: { group: bk, env: { fog: ['#0e1018', 18, 60], bg: '#0a0e14', hemi: ['#b0a8c8', '#2a1e20', 0.85], sun: ['#ffe0c0', 1.0, [3, 10, 8]], fill: ['#ffc890', 0.7, [-4, 4, 10]], rim: ['#6ad0ff', 0.9, [0, 5, -12]], exposure: 1.12, sat: 1.12, warm: 1.06, vig: 0.48, bloom: 0.85, shadows: false }, apply: indoor },
    base: { group: bs, env: { fog: ['#14203a', 40, 320], hemi: ['#7a8ac0', '#1a1a2a', 0.85], sun: ['#a8b8ff', 1.0, [-8, 12, 10]], fill: ['#ffc890', 0.5, [3, 3, 8]], rim: ['#8aa8ff', 0.9, [-4, 6, -8]], exposure: 1.12, sat: 1.1, warm: 1.0, vig: 0.45, bloom: 0.8 }, apply: nightSky('#050a1c', '#121c3a', '#2a3a5e') },
    home: { group: hm, env: { fog: ['#2a1a10', 20, 60], bg: '#1a120c', hemi: ['#ffe0c0', '#4a2a1a', 0.85], sun: ['#ffd8a8', 1.2, [4, 9, 8]], fill: ['#ffb070', 0.7, [-6, 3, 6]], rim: ['#9ab0ff', 0.5, [2, 5, -8]], exposure: 1.08, sat: 1.15, warm: 1.12, vig: 0.42, bloom: 0.8, shadows: false }, apply: indoor },
    street: { group: st_, env: { fog: ['#1a2440', 30, 200], hemi: ['#7a8ac0', '#1a1a2a', 0.85], sun: ['#a8b8ff', 1.0, [-8, 12, 10]], fill: ['#ffc890', 0.6, [3, 3, 8]], rim: ['#8aa8ff', 0.8, [-4, 6, -8]], exposure: 1.12, sat: 1.12, warm: 1.02, vig: 0.42, bloom: 0.9 }, apply: nightSky('#050a1c', '#121c3a', '#26345a') },
    radio: { group: rd, env: { fog: ['#1a120c', 14, 50], bg: '#140e0a', hemi: ['#ffe0c0', '#3a2418', 0.85], sun: ['#ffe0b0', 1.2, [3, 9, 8]], fill: ['#ffb878', 0.6, [-4, 3, 8]], rim: ['#ff7a5a', 0.7, [2, 5, -8]], exposure: 1.1, sat: 1.12, warm: 1.1, vig: 0.45, bloom: 0.8, shadows: false }, apply: indoor },
    sky: { group: sk, env: { fog: ['#101a38', 80, 520], hemi: ['#8a9ad8', '#1a1a3a', 0.9], sun: ['#c8d4ff', 1.6, [-6, 8, -12]], fill: ['#ffd0a0', 0.6, [4, 3, 10]], rim: ['#b8c8ff', 1.2, [-4, 6, -14]], exposure: 1.12, sat: 1.15, warm: 1.0, vig: 0.38, bloom: 0.9 }, apply: () => { nightSky('#04081a', '#101c40', '#2a3a6a')(); moon.visible = false; moonGlow.visible = false; } },
    center: { group: cc, env: { fog: ['#c8d0dc', 30, 90], bg: '#c8d0dc', hemi: ['#f4f8ff', '#8a8a98', 1.15], sun: ['#ffffff', 1.6, [3, 10, 6]], fill: ['#dce8ff', 0.8, [-6, 4, 10]], rim: ['#ffe8d0', 0.6, [4, 6, -10]], exposure: 1.04, sat: 1.12, warm: 1.02, vig: 0.28, bloom: 0.5, shadows: false }, apply: indoor },
    modern: { group: md, env: { fog: ['#1a1a2a', 16, 50], bg: '#14141e', hemi: ['#c8c8f0', '#2a2030', 0.8], sun: ['#ffe0c0', 1.0, [3, 8, 6]], fill: ['#8ab0ff', 0.6, [-4, 3, 6]], rim: ['#ffb070', 0.6, [2, 5, -8]], exposure: 1.1, sat: 1.15, warm: 1.05, vig: 0.45, bloom: 0.9, shadows: false }, apply: indoor },
  };

  // ---------------------------------------------------------------- the sleigh team in flight
  function flyTeam(c, P, f, o = {}) {
    // P: sleigh position, f: heading (unit, horizontal), o.bank: roll
    const l = V(f.z, 0, -f.x), yaw = Math.atan2(f.x, f.z), bob = 0.15 * Math.sin(c.t * 3.2);
    show(sleigh); sleigh.position.copy(P).add(V(0, bob, 0)); sleigh.rotation.set(o.pitch || 0, yaw, o.bank || 0);
    guy(santa, c.t, 'sky', 0, 0, { yaw: yaw + (o.santaYaw ?? -0.9), sit: 1, pose: o.wave ? 'wave' : 'hold', expr: 'happy', mouth: o.laugh ? 0.4 * Math.abs(Math.sin(c.t * 9)) : 0.2 });
    santa.root.position.copy(P).add(V(0, bob + 0.62, 0)).addScaledVector(f, 0.05);
    const harness = [];
    deer.forEach((d, i) => {
      const row = Math.floor(i / 2), side = i % 2 ? 1 : -1, ph = c.t * 9 + i * 0.7;
      const q = P.clone().addScaledVector(f, 2.6 + row * 1.6).addScaledVector(l, side * 0.45).add(V(0, 0.4 + row * 0.25 + 0.12 * Math.sin(ph * 0.5) + bob, 0));
      dogW(d, c.t + i * 0.13, q, yaw, { run: 1, speed: 10, expr: 'happy', pitch: -0.12, ears: 0.3, look: [0, 0.1] });
      harness.push(d.headPos ? d.headPos() : q);
      if (o.trail !== false) for (let k = 0; k < 2; k++) { const a = ((c.t * 2.2 + k * 0.5 + i * 0.25) % 1); spr('spark', q.clone().addScaledVector(f, -0.4 - a * 2.5).add(V(0, -0.3 - a * 0.4, 0)), 0.18 * (1 - a), { op: 1 - a, rot: a * 4 }); }
    });
    const reinA = P.clone().add(V(0, 1.3 + bob, 0)).addScaledVector(f, 0.5);
    for (const d of deer.slice(0, 2)) rope(reinA, d.root.position.clone().add(V(0, 0.9, 0)), 0.01, '#5a3a22');
    rope(deer[0].root.position.clone().add(V(0, 0.8, 0)), deer[2].root.position.clone().add(V(0, 0.8, 0)), 0.01, '#5a3a22');
    rope(deer[1].root.position.clone().add(V(0, 0.8, 0)), deer[3].root.position.clone().add(V(0, 0.8, 0)), 0.01, '#5a3a22');
    if (o.trail !== false) for (let k = 0; k < 6; k++) { const a = ((c.t * 1.3 + k / 6) % 1); spr('spark', P.clone().addScaledVector(f, -0.8 - a * 4).addScaledVector(l, Math.sin(k * 2.1) * 0.4).add(V(0, 0.3 - a * 0.8, 0)), 0.26 * (1 - a), { op: 1 - a, rot: a * 5 }); }
  }

  // the living room: Dad in his armchair behind the paper; the boy at the phone table by the tree
  const DAD = { x: -2.8, z: -0.4, yaw: 0.7 }, KID = { x: 3.9, z: -0.6, face: [2.0, 1.0] };
  function dadPaper(c, o = {}) {
    guy(dad, c.t, 'home', DAD.x, DAD.z, { yaw: DAD.yaw, sit: 1, y: 0.18, pose: 'hold', k: 1, expr: 'neutral', look: [0, -0.1], ...o });
    const f = fwd(dad.root), r = rightOf(dad.root);
    const np = headW(dad).addScaledVector(f, 0.45).add(V(0, -0.12, 0));
    place(newspaper, np, dad.root.rotation.y);
    reach(dad, -1, np.clone().addScaledVector(r, 0.3).addScaledVector(f, -0.03)); reach(dad, 1, np.clone().addScaledVector(r, -0.3).addScaledVector(f, -0.03));
    return np;
  }
  const homeLights = (c) => { treeLights(hm.userData.tree, c.t); light(W3('home', -1.2, 2.4, 1.2), '#ffe0b0', 3.5, 7, 1.4); light(W3('home', -1.6, 0.6, -3.0), '#ff9a4a', 2.5 + 0.5 * Math.sin(c.t * 9), 6, 1.4); light(W3('home', 3.6, 1.4, -1.6), '#ffb070', 2.2, 5, 1.4); };
  const phoneTable = () => place(homeBase, W3('home', 4.72, 0.795, -0.95), -Math.PI / 2);
  // the plotter on his rolling ladder, his left hand on the glass
  function plotterAt(c, tip, side = 1) {
    const x = tip.x + 0.5 * side; place(ladder, W3('bunker', x, 0, -4.45), 0);
    guy(airmen[3], c.t, 'bunker', x, -4.45, { y: 2.04, yaw: Math.PI + 0.6 * side, pose: 'idle', expr: 'happy', look: [0.3 * side, 0.3], mouth: 0.15 });
    reach(airmen[3], side, tip); santaHatOn(airmen[3], 3);
  }

  // ---------------------------------------------------------------- shots
  const shots = {
    // 0.15-1.91 "Suena el teléfono rojo:": the red phone jumps on its cradle under the desk lamp; behind it, out of focus, the colonel jolts
    hook: {
      set: 'bunkerAlarm', dof: 0.004, hand: 0.01, cap: 0.9,
      cam: { pos: at('bunker', 1.15, 1.8, 1.55), to: at('bunker', 1.02, 1.76, 1.8), look: at('bunker', 0.38, 1.6, 3.45), fov: 46, fovTo: 44, ease: 'out' },
      focus: () => RED_AT,
      act(c) {
        bunkerLights(c, { alarm: 1 }); phoneAt(redBase, redHand, RED_AT, Math.PI, 1, c.t); phoneAt(blackBase, blackHand, BLACK_AT, Math.PI, 0, c.t);
        place(coffee, W3('bunker', -0.2, 1.23, 3.1), 0);
        shoupDesk(c, { expr: 'shock', look: [0.3, -0.3], pose: 'open', k: 0.6 });
        c.shake = 0.004;
      },
    },
    // 1.91-4.87 "la línea secreta para avisar de un ataque nuclear.": the room freezes; the alarm turns; everyone looks up
    hook1b: {
      set: 'bunkerAlarm', dof: 0.0012, hand: 0.014, cap: 0.86,
      cam: { pos: at('bunker', 1.6, 3.7, 7.2), to: at('bunker', 1.2, 3.3, 6.2), look: at('bunker', -0.8, 1.9, -2.0), lookTo: at('bunker', -0.7, 1.7, -1.6), fov: 52, ease: 'io' },
      act(c) {
        bunkerLights(c, { alarm: 1 }); phoneAt(redBase, redHand, RED_AT, Math.PI, 1, c.t); phoneAt(blackBase, blackHand, BLACK_AT, Math.PI, 0, c.t);
        crewAt(c, { turn: sstep(0.1, 0.4, c.u), expr: 'shock', look: [0, 0.2], pose: 'open' });
        plotters(c, { expr: 'shock', pose: 'open' });
        shoupDesk(c, { expr: 'shock', pose: 'open', look: [0.2, -0.2], turn: 0.4 });
      },
    },
    // 4.87-5.99 "Contestas...": the colonel lifts the receiver
    hook2: {
      set: 'bunkerAlarm', dof: 0.002, hand: 0.012, cap: 0.86,
      cam: { pos: at('bunker', 0.3, 1.7, 1.6), to: at('bunker', 0.25, 1.75, 1.9), look: at('bunker', 0.2, 1.85, 3.9), fov: 44 },
      focus: () => headW(shoup),
      act(c) {
        bunkerLights(c, { alarm: 1 }); place(redBase, RED_AT, Math.PI); place(blackBase, BLACK_AT, Math.PI); onCradle(blackBase, blackHand);
        shoupDesk(c, { expr: 'determined', look: [0, 0] });
        const k = sstep(0.05, 0.55, c.u);
        if (k < 0.99) { const a = RED_AT.clone().add(V(0, 0.2, -0.03)), b = headW(shoup).addScaledVector(rightOf(shoup.root), 0.43).add(V(0, -0.1, 0)); const p = a.lerp(b, k); place(redHand, p, Math.PI, { rz: lerp(Math.PI / 2, -0.25, k) }); reach(shoup, -1, p); }
        else holdPhone(shoup, redHand, -1, { base: redBase });
        crewAt(c, { turn: 1, expr: 'shock', look: [0, 0.2] });
      },
    },
    // 5.99-9.15 "y una vocecita pregunta: «¿Eres Papá Noel?»": a boy in pyjamas whispers into the phone by the tree
    hook3: {
      set: 'home', dof: 0.0018, hand: 0.01, cap: 0.86,
      cam: { pos: at('home', 2.3, 1.0, 0.95), to: at('home', 2.8, 0.95, 0.4), look: at('home', 4.0, 0.88, -0.75), fov: 42, ease: 'io' },
      focus: () => headW(tommy),
      act(c) {
        phoneTable();
        guy(tommy, c.t, 'home', KID.x, KID.z, { face: KID.face, pose: 'idle', expr: c.u > 0.55 ? 'happy' : 'neutral', mouth: c.u > 0.45 ? 0.35 * Math.abs(Math.sin(c.t * 10)) : 0.15, look: [-0.1, 0.1], headRoll: 0.12 });
        holdPhone(tommy, homeHand, 1, { base: homeBase });
        reach(tommy, -1, headW(tommy).add(V(0, -0.2, 0)).addScaledVector(fwd(tommy.root), 0.2).addScaledVector(rightOf(tommy.root), -0.02));
        homeLights(c);
        if (c.u > 0.62) spr('q', headW(tommy).add(V(-0.25, 0.42, 0)), 0.22);
      },
    },
    // 9.15-11.27 "Eres el coronel Harry Shoup.": his face from below, a four-alarm frown melting into confusion
    title: {
      set: 'bunker', dof: 0.002, hand: 0.01, cap: 0.88,
      cam: { pos: at('bunker', -1.35, 1.42, 2.15), to: at('bunker', -1.12, 1.5, 2.42), look: at('bunker', 0.1, 1.82, 3.95), fov: 42 },
      focus: () => headW(shoup),
      act(c) {
        bunkerLights(c, { alarm: 0.3 }); place(redBase, RED_AT, Math.PI); place(blackBase, BLACK_AT, Math.PI); onCradle(blackBase, blackHand);
        shoupDesk(c, { expr: c.u < 0.4 ? 'shock' : 'neutral', look: [0.3 * Math.sin(c.t * 2), 0.1], headRoll: 0.1 * sstep(0.4, 0.8, c.u) });
        holdPhone(shoup, redHand, -1, { base: redBase });
        if (c.u > 0.45) spr('q', headW(shoup).add(V(-0.4, 0.5, 0)), 0.24);
      },
    },
    // 11.27-14.15 "Colorado, 1955:": the base under the snowy Rockies at night, the radar dish turning
    base: {
      set: 'base', dof: 0, hand: 0.01, cap: 0.86,
      cam: { pos: at('base', -13, 3.6, 24), to: at('base', -7, 2.4, 16), look: at('base', 3, 7.5, -14), lookTo: at('base', 2, 6.2, -12), fov: 50, ease: 'out' },
      act(c) {
        bs.userData.dish.rotation.y = c.t * 0.9;
        bs.userData.beams.forEach((b, i) => { b.rotation.set(0.35 * Math.sin(c.t * 0.5 + i * 2), 0, 0.3 * Math.sin(c.t * 0.4 + i)); });
        snow(W3('base', -6, 0, 12), c.t, { box: 30, h: 14 });
        guy(airmen[5], c.t, 'base', -1.5 + c.u * 0.8, -7.5, { yaw: 1.2, walk: 1, expr: 'neutral' });
      },
    },
    // 14.15-16.87 "diriges el búnker que vigila el cielo de Estados Unidos": you stride along the plotting board, an aide with a clipboard at your heels
    base2: {
      set: 'bunker', dof: 0.0012, hand: 0.014, cap: 0.86,
      cam: (c) => { const x = lerp(1.8, -1.0, c.u); return { pos: at('bunker', x - 2.9, 1.75, -3.0), look: at('bunker', x + 0.6, 1.9, -4.3), fov: 50 }; },
      focus: () => headW(shoup),
      act(c) {
        bunkerLights(c); crewAt(c, { pose: 'hold', talk: 1, skip: [5] });
        const x = lerp(1.8, -1.0, c.u);
        guy(shoup, c.t, 'bunker', x, -3.7, { yaw: -Math.PI / 2 + 0.35, walk: 1, expr: 'neutral', look: [0.1, 0], mouth: 0.25 * Math.abs(Math.sin(c.t * 8)) });
        guy(airmen[5], c.t, 'bunker', x + 1.0, -4.15, { yaw: -Math.PI / 2 + 0.25, walk: 1, pose: 'hold', expr: 'neutral', look: [-0.2, 0.1] });
        const m = mid(airmen[5]); place(clip, m.add(V(0, 0.08, 0)).addScaledVector(fwd(airmen[5].root), 0.08), airmen[5].root.rotation.y, { rx: -0.6 });
      },
    },
    // 16.87-19.27 "por si llegan bombarderos soviéticos.": red bombers crawl down from the pole over the board; the scopes sweep
    radar: {
      set: 'bunker', dof: 0.0012, hand: 0.01, cap: 0.86,
      cam: { pos: at('bunker', -1.6, 2.5, -0.6), to: at('bunker', -2.1, 2.75, -1.3), look: at('bunker', -4.0, 3.95, -5.0), fov: 48 },
      act(c) {
        bunkerLights(c); crewAt(c, { pose: 'hold', look: [0, 0.3] });
        for (let i = 0; i < 3; i++) { const p = onBoard(-170 + i * 8 + c.u * 8, 79 - i * 3 - c.u * 12, 0.08); spr('glow', p, 1.1, { col: '#ff4a3a', op: 0.4 }); spr('bomber', p.clone().add(V(0, 0, 0.01)), 0.8, { rot: Math.PI + 0.4 }); }
        for (let i = 0; i < 2; i++) { const p = onBoard(-168 + i * 14 + c.u * 8, 72 - c.u * 6, 0.08); spr('blip', p, 0.28 + 0.06 * Math.sin(c.t * 8 + i), { op: 0.9 }); }
      },
    },
    // 19.27-22.55 "Y ese teléfono solo suena si empieza una guerra.": the red phone alone in the lamplight, the colonel's hand near it
    phone: {
      set: 'bunker', dof: 0.003, hand: 0.008, cap: 0.86,
      cam: { pos: at('bunker', 0.2, 1.62, 1.8), to: at('bunker', 0.35, 1.5, 2.2), look: at('bunker', 0.55, 1.3, 3.05), fov: 44, fovTo: 40, ease: 'io' },
      focus: () => RED_AT,
      act(c) {
        bunkerLights(c, { lamp: 5 }); phoneAt(redBase, redHand, RED_AT, Math.PI, 0, c.t); phoneAt(blackBase, blackHand, BLACK_AT, Math.PI, 0, c.t);
        shoupDesk(c, { expr: 'neutral', look: [0.3, -0.4], pose: 'hold', k: 0.5 });
        reach(shoup, -1, RED_AT.clone().add(V(0.25, 0.08, 0.35)));
        place(coffee, W3('bunker', -0.2, 1.23, 3.1), 0);
      },
    },
    // 22.55-25.75 "Pero unos grandes almacenes publican un anuncio:": Dad behind his evening paper; on the back page, facing the boy, the ad
    ad: {
      set: 'home', dof: 0.0015, hand: 0.01, cap: 0.86,
      cam: { pos: at('home', -0.4, 1.3, 2.3), to: at('home', -0.85, 1.22, 1.75), look: at('home', -2.5, 1.12, -0.1), fov: 46, ease: 'io' },
      focus: () => newspaper.position,
      act(c) {
        const np = dadPaper(c);
        const peek = sstep(0.15, 0.55, c.u);
        guy(tommy, c.t, 'home', lerp(-1.4, -2.0, peek), lerp(0.9, 0.15, peek), { face: [np.x - O.home.x, np.z - O.home.z], walk: peek > 0.05 && peek < 0.95 ? 1 : 0, pose: peek > 0.9 ? 'point' : 'idle', expr: peek > 0.5 ? 'happy' : 'neutral', mouth: 0.3 * peek, look: [0, 0.2] });
        if (peek > 0.9) reach(tommy, -1, np.clone().add(V(0, -0.375, 0)).addScaledVector(fwd(newspaper), 0.04).addScaledVector(rightOf(newspaper), -0.18));
        guy(mom, c.t, 'home', -1.6, -2.75, { face: [-1.6, -3.6], pose: 'hold', expr: 'happy' });
        homeLights(c);
      },
    },
    // 25.75-27.95 "«Niños, ¡llamad a Papá Noel!»": the ad itself, Santa grinning, the boy's finger by the number
    ad2: {
      set: 'home', dof: 0.003, hand: 0.008, cap: 0.9,
      cam: (c) => { const np = newspaper.position, f = fwd(newspaper); return { pos: np.clone().addScaledVector(f, lerp(1.75, 1.5, c.u)).add(V(0, -0.1, 0)).toArray(), look: np.clone().add(V(0, -0.16, 0)).toArray(), fov: 40 }; },
      focus: () => newspaper.position,
      act(c) {
        const np = dadPaper(c);
        guy(tommy, c.t, 'home', -2.0, 0.15, { face: [np.x - O.home.x, np.z - O.home.z], pose: 'point', expr: 'happy', mouth: 0.4 * Math.abs(Math.sin(c.t * 9)), look: [0, 0.2] });
        reach(tommy, -1, np.clone().add(V(0, -0.375, 0)).addScaledVector(fwd(newspaper), 0.04).addScaledVector(rightOf(newspaper), -0.18));
        homeLights(c);
      },
    },
    // 27.95-29.75 "Y el número tiene una errata:": the number, ringed in red
    typo: {
      set: 'home', dof: 0.004, hand: 0.008, cap: 0.9,
      cam: (c) => { const f = fwd(newspaper), tgt = newspaper.position.clone().add(V(0, -0.375, 0)); return { pos: tgt.clone().addScaledVector(f, lerp(1.2, 0.98, c.u)).add(V(0, 0.04, 0)).toArray(), look: tgt.clone().add(V(0, 0.08, 0)).toArray(), fov: 40 }; },
      focus: () => newspaper.position.clone().add(V(0, -0.375, 0)),
      act(c) {
        const np = dadPaper(c), nf = fwd(newspaper), r = rightOf(newspaper);
        const tgt = np.clone().add(V(0, -0.375, 0)).addScaledVector(nf, 0.02);
        const k = sstep(0.1, 0.5, c.u);
        for (let i = 0; i < 40; i++) { if (i / 40 > k) break; const a = i / 40 * Math.PI * 2 + 0.3; spr('dot', tgt.clone().addScaledVector(r, -Math.cos(a) * 0.25).add(V(0, Math.sin(a) * 0.07 + 0.005, 0)), 0.018); }
        homeLights(c);
      },
    },
    // 29.75-31.03 "es el tuyo.": the same number, on the red phone, ringed in red
    typo2: {
      set: 'bunker', dof: 0.004, hand: 0.008, cap: 0.88,
      cam: { pos: at('bunker', 0.55, 1.48, 2.3), to: at('bunker', 0.55, 1.42, 2.45), look: at('bunker', 0.55, 1.28, 2.95), fov: 40 },
      focus: () => RED_AT,
      act(c) {
        bunkerLights(c, { lamp: 5 }); phoneAt(redBase, redHand, RED_AT, Math.PI, 0.4, c.t); place(coffee, W3('bunker', -0.2, 1.23, 3.1), 0);
        const tgt = W3('bunker', 0.55, 1.28, 2.9), fade = 1 - sstep(0.6, 1, c.u);
        for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; spr('dot', tgt.clone().add(V(Math.cos(a) * 0.14, Math.sin(a) * 0.045, -0.01)), 0.011, { op: fade }); }
      },
    },
    // 31.03-33.19 "El niño te lee su lista de regalos.": the list unrolls off his hand and runs across the rug
    kid: {
      set: 'home', dof: 0.0015, hand: 0.012, cap: 0.86,
      cam: { pos: at('home', 1.7, 1.25, 1.7), to: at('home', 2.25, 1.08, 1.1), look: at('home', 3.8, 0.6, -0.7), fov: 46, ease: 'io' },
      act(c) {
        phoneTable();
        guy(tommy, c.t, 'home', KID.x, KID.z, { face: KID.face, pose: 'idle', expr: 'happy', mouth: 0.4 * Math.abs(Math.sin(c.t * 11)), look: [0, -0.3], headPitch: 0.1 });
        holdPhone(tommy, homeHand, 1, { base: homeBase });
        const f = fwd(tommy.root), hp = headW(tommy).addScaledVector(f, 0.3).addScaledVector(rightOf(tommy.root), 0.12).add(V(0, -0.35, 0));
        reach(tommy, -1, hp);
        const hnd = hands(tommy)[0]; place(listHang, hnd.clone().add(V(0, 0, 0.02)), tommy.root.rotation.y); lhM.scale.y = hnd.y - 0.01; lhTex.repeat.y = (hnd.y - 0.01) / 1.2;
        const foot = V(hnd.x, 0, hnd.z), cam = W3('home', 2.0, 0, 1.4), d = cam.clone().sub(foot).setY(0).normalize();
        const L = lerp(0.1, 1.9, sstep(0.05, 0.95, c.u));
        place(listFloor, foot, Math.atan2(-d.x, -d.z)); lfM.scale.y = L; lfTex.repeat.y = L / 1.2; lfRoll.position.z = -L;
        homeLights(c);
      },
    },
    // 33.19-35.39 "Al principio crees que es una broma...": the colonel's glare; the crew stifles a laugh
    angry: {
      set: 'bunker', dof: 0.002, hand: 0.012, cap: 0.88,
      cam: { pos: at('bunker', -0.6, 1.7, 1.6), to: at('bunker', -0.4, 1.75, 2.05), look: at('bunker', 0.15, 1.75, 3.9), fov: 44 },
      focus: () => headW(shoup),
      act(c) {
        bunkerLights(c); place(redBase, RED_AT, Math.PI); place(blackBase, BLACK_AT, Math.PI); onCradle(blackBase, blackHand);
        shoupDesk(c, { expr: 'angry', mouth: 0.2 * Math.abs(Math.sin(c.t * 7)), look: [0, 0.1], headPitch: -0.06 });
        holdPhone(shoup, redHand, -1, { base: redBase });
        reach(shoup, 1, RED_AT.clone().add(V(-0.6, 0.0, 0.1)));
        spr('anger', headW(shoup).add(V(0.36, 0.42, 0)), 0.26 + 0.03 * Math.sin(c.t * 12));
        guy(airmen[5], c.t, 'bunker', 2.0, 3.3, { face: [0.3, 3.9], pose: 'hold', expr: 'happy', mouth: 0.2 });
      },
    },
    // 35.39-36.95 "pero le sigues el juego:": push in on your face as the glare melts into a mischievous grin
    hoho: {
      set: 'bunker', dof: 0.002, hand: 0.01, cap: 0.88,
      cam: { pos: at('bunker', 0.62, 1.74, 1.45), to: at('bunker', 0.42, 1.76, 1.9), look: at('bunker', 0.14, 1.8, 3.95), fov: 42, fovTo: 38, ease: 'io' },
      focus: () => headW(shoup),
      act(c) {
        bunkerLights(c); place(redBase, RED_AT, Math.PI); place(blackBase, BLACK_AT, Math.PI); onCradle(blackBase, blackHand);
        const g = sstep(0.2, 0.55, c.u);
        shoupDesk(c, { expr: g > 0.5 ? 'smirk' : 'angry', mouth: 0.08, look: [lerp(0, 0.5, g), lerp(0.1, 0.25, g)], headRoll: 0.12 * g, headPitch: -0.06 * (1 - g) });
        holdPhone(shoup, redHand, -1, { base: redBase });
        reach(shoup, 1, headW(shoup).add(V(0.35, -0.55, -0.35 + 0.1 * g)));
        if (g > 0.6) spr('star', headW(shoup).add(V(0.38, 0.32, -0.1)), 0.16 * sstep(0.6, 0.75, c.u) * (0.85 + 0.15 * Math.sin(c.t * 14)));
      },
    },
    // 36.95-39.71 "«¡Jo, jo, jo! Sí, soy yo».": from low on the desk, you lean back and belly-laugh down the phone; the room stares
    hoho2: {
      set: 'bunker', dof: 0.0015, hand: 0.012, cap: 0.88,
      cam: (c) => { const a = lerp(-0.6, 0.35, sstep(0, 1, c.u)), C = W3('bunker', 0.15, 1.75, 3.95); return { pos: C.clone().add(V(Math.sin(a) * 2.3, lerp(-0.42, -0.3, c.u), -Math.cos(a) * 2.3)).toArray(), look: C.clone().add(V(0, 0.25, 0)).toArray(), fov: 50 }; },
      focus: () => headW(shoup),
      act(c) {
        bunkerLights(c); place(redBase, RED_AT, Math.PI); place(blackBase, BLACK_AT, Math.PI); onCradle(blackBase, blackHand);
        const ho = sstep(0.0, 0.15, c.u), laugh = c.u < 0.42;
        shoupDesk(c, { expr: 'happy', mouth: laugh ? 0.5 * Math.abs(Math.sin(c.t * 9)) : 0.3 * Math.abs(Math.sin(c.t * 7)), lean: -0.2 * ho * (laugh ? 1 : 0.5), headPitch: -0.18 * ho * (laugh ? 1 : 0.4), look: [0, 0.2] });
        holdPhone(shoup, redHand, -1, { base: redBase });
        reach(shoup, 1, headW(shoup).add(V(0.2, -0.65 + (laugh ? 0.05 * Math.sin(c.t * 18) : 0), -0.15)));
        if (laugh) for (let i = 0; i < 3; i++) { const s = (c.t * 1.6 + i / 3) % 1; spr('note', headW(shoup).add(V(-0.5 + i * 0.4, 0.5 + s * 0.5, 0)), 0.16 * (1 - s) + 0.05); }
        else spr('heart', headW(shoup).add(V(0.4, 0.45, 0)), 0.18 + 0.02 * Math.sin(c.t * 10));
        crewAt(c, { turn: 1, expr: 'shock', look: [0, 0.2] });
        guy(airmen[5], c.t, 'bunker', 2.0, 3.3, { face: [0.3, 3.9], pose: 'shrug', expr: 'shock' });
      },
    },
    // 39.71-41.67 "Y el teléfono vuelve a sonar.": he hangs up... it rings again at once
    ring: {
      set: 'bunker', dof: 0.002, hand: 0.012, cap: 0.86,
      cam: { pos: at('bunker', 1.4, 1.65, 2.1), to: at('bunker', 1.25, 1.6, 2.3), look: at('bunker', 0.3, 1.45, 3.6), fov: 46 },
      act(c) {
        bunkerLights(c); place(blackBase, BLACK_AT, Math.PI); onCradle(blackBase, blackHand);
        const ringing = c.u > 0.35;
        shoupDesk(c, { expr: ringing ? 'shock' : 'happy', look: [0.4, -0.3], pose: 'hold', k: 0.4 });
        phoneAt(redBase, redHand, RED_AT, Math.PI, ringing ? 1 : 0, c.t);
        reach(shoup, -1, ringing ? RED_AT.clone().add(V(0.2, 0.35, 0.3)) : RED_AT.clone().add(V(0, 0.25, 0)));
        if (ringing) spr('excl', headW(shoup).add(V(0.35, 0.45, 0)), 0.24);
      },
    },
    // 41.67-42.78 "Y otra vez.": another child, another window
    ring2: {
      set: 'street', dof: 0.002, hand: 0.01, cap: 0.86,
      cam: { pos: bays[1].clone().add(V(1.05, 1.6, 3.5)).toArray(), to: bays[1].clone().add(V(0.85, 1.55, 3.0)).toArray(), look: bays[1].clone().add(V(0.5, 1.62, 0.3)).toArray(), fov: 44 },
      act(c) {
        const k = kids[1], p = bays[1];
        guy(k, c.t, 'street', p.x - O.street.x + 0.55, p.z - O.street.z + 0.35, { y: 0.9, yaw: 0.25, expr: 'happy', mouth: 0.35 * Math.abs(Math.sin(c.t * 10)), look: [0.1, 0.1] });
        holdPhone(k, kidHands[1], -1);
        spr('ring', headW(k).add(V(-0.45, 0.25, 0.1)), 0.35 + 0.05 * Math.sin(c.t * 30), { op: 0.9 });
        snow(p.clone().add(V(0, 0, 3)), c.t, { box: 10, h: 6 });
      },
    },
    // 42.78-44.63 "¡Llaman decenas de niños!": craning up an apartment block: a child on the phone at every window
    ring3: {
      set: 'street', dof: 0, hand: 0.012, cap: 0.86,
      cam: { pos: at('street', 35.5, 2.4, 6.5), to: at('street', 33.5, 9.8, 16.5), look: at('street', 34, 3.0, -2), lookTo: at('street', 34, 8.4, -2), fov: 50, fovTo: 56, ease: 'io' },
      act(c) {
        st_.userData.aptWins.forEach((w, i) => {
          if (w.live >= 0) { const k = kids[w.live], side = w.live % 2 ? 1 : -1;
            guy(k, c.t + i, 'street', w.pos.x - O.street.x + 0.35 * side, w.pos.z - O.street.z - 0.12, { y: w.pos.y - 0.25, yaw: -0.2 * side, expr: 'happy', mouth: 0.35 * Math.abs(Math.sin(c.t * 10 + i)), look: [0, 0.1] });
            holdPhone(k, kidHands[w.live], side < 0 ? 1 : -1); }
          if (((c.t * 1.3 + hash(i, 7)) % 1) < 0.45) spr('ring', w.pos.clone().add(V(0.75 * (i % 2 ? 1 : -1), 1.55, 0.25)), 0.5, { op: 0.9 });
        });
        snow(W3('street', 34, 0, 6), c.t, { box: 24, h: 16 });
      },
    },
    // 44.63-48.39 "Así que pones a tus soldados a contestar... como Papá Noel.": over the scopes, the crew in Santa hats, phones to their ears
    crew: {
      set: 'bunkerXmas', dof: 0.0012, hand: 0.012, cap: 0.86,
      cam: (c) => ({ pos: at('bunker', lerp(-7.0, -5.4, c.u), lerp(2.1, 1.95, c.u), lerp(-3.75, -3.5, c.u)), look: at('bunker', lerp(0.2, 0.8, c.u), 1.25, -1.5), fov: 46 }),
      act(c) {
        bunkerLights(c);
        [0, 1, 2, 3, 4, 5].forEach((i) => { const [x, z] = SEATS[i]; const p = guy(airmen[i], c.t, 'bunker', x + 0.1, z, { yaw: Math.PI + 0.75 + 0.15 * Math.sin(i), sit: 1, y: 0.06, expr: 'happy', mouth: 0.45 * Math.abs(Math.sin(c.t * 8 + i * 1.3)), look: [0, 0.2], lean: -0.1 });
          santaHatOn(p, i); holdPhone(p, volHands[i % 5], i % 2 ? 1 : -1); reach(p, i % 2 ? -1 : 1, headW(p).add(V(0, -0.65, -0.2))); if (((c.t * 1.2 + i * 0.37) % 1) < 0.5) spr('note', headW(p).add(V(0.3, 0.55, 0)), 0.14); });
      },
    },
    // 48.39-52.27 "En Nochebuena, alguien dibuja un trineo en el gran mapa del radar.": a plotter on his ladder draws the sleigh on the glass
    eve: {
      set: 'bunkerXmas', dof: 0.001, hand: 0.01, cap: 0.86,
      cam: { pos: at('bunker', -2.3, 2.6, 0.0), to: at('bunker', -2.7, 2.85, -0.9), look: at('bunker', -2.9, 3.25, -5.0), fov: 50, ease: 'io' },
      act(c) {
        bunkerLights(c); crewAt(c, { pose: 'hold', expr: 'happy', skip: [3] });
        const k = sstep(0.12, 0.85, c.u); drawSleigh(k);
        const tip = W3('bunker', SL0.x + 3.2 * k, SL0.y + 0.1 * Math.sin(c.t * 14), SL0.z - 0.02);
        plotterAt(c, tip);
        spr('glow', tip.clone().add(V(0, 0, 0.05)), 0.16, { col: '#ffe14a', op: 0.9 });
      },
    },
    // 52.27-53.63 "Y se te ocurre algo:": the colonel sees it, and grins
    idea: {
      set: 'bunkerXmas', dof: 0.002, hand: 0.012, cap: 0.86,
      cam: { pos: at('bunker', -1.0, 2.15, -3.65), to: at('bunker', -0.85, 2.1, -3.35), look: at('bunker', -0.25, 1.75, -0.6), fov: 44 },
      focus: () => headW(shoup),
      act(c) {
        bunkerLights(c); drawSleigh(1);
        guy(shoup, c.t, 'bunker', -0.25, -0.6, { face: [-3.4, -5], pose: c.u > 0.45 ? 'point' : 'hips', expr: c.u > 0.35 ? 'happy' : 'neutral', mouth: c.u > 0.35 ? 0.3 : 0, look: [0, 0.25] });
        if (c.u > 0.3) spr('bulb', headW(shoup).add(V(0, 0.68 + 0.04 * Math.sin(c.t * 8), 0)), 0.38);
        crewAt(c, { pose: 'hold', expr: 'happy' });
      },
    },
    // 53.63-55.64 "llamas a una radio y anuncias:": the station's phone rings; the DJ picks up under the ON AIR sign
    radio: {
      set: 'radio', dof: 0.0018, hand: 0.012, cap: 0.86,
      cam: { pos: at('radio', 1.6, 1.6, 2.4), to: at('radio', 1.1, 1.5, 1.7), look: at('radio', 0, 1.35, -1.6), fov: 46, ease: 'io' },
      focus: () => headW(dj),
      act(c) {
        const ph = W3('radio', 1.05, 0.85, -0.7); place(blackBase, ph, Math.PI * 0.85);
        guy(dj, c.t, 'radio', 0, -1.75, { yaw: 0, sit: 1, y: 0.1, expr: c.u > 0.3 ? 'shock' : 'neutral', mouth: c.u > 0.3 ? 0.35 : 0, look: [0.3, 0] });
        headsetOn(dj, 0);
        if (c.u < 0.3) { phoneAt(blackBase, blackHand, ph, Math.PI * 0.85, 1, c.t); reach(dj, 1, ph.clone().add(V(-0.2, 0.3, 0.2))); }
        else holdPhone(dj, blackHand, 1, { base: blackBase });
        place(mic, W3('radio', 0, 0.85, -0.55), Math.PI);
        rd.userData.onair.material.color.setScalar(0.75 + 0.25 * Math.sin(c.t * 6));
        rd.userData['tt-1'].rotation.y = c.t * 3.5; rd.userData.tt1.rotation.y = c.t * 3.5;
        light(W3('radio', 0, 2.6, -2.8), '#ff4a3a', 2.5, 6, 1.4); light(W3('radio', 0.5, 2.4, 0.5), '#ffd8a0', 3, 7, 1.4);
      },
    },
    // 55.64-58.36 "«Hemos detectado un objeto que sale del Polo Norte...»": a blip leaves the top of the board, the room cheers
    radio2: {
      set: 'bunkerXmas', dof: 0.001, hand: 0.01, cap: 0.86,
      cam: { pos: at('bunker', -1.5, 3.3, -1.5), to: at('bunker', -1.85, 3.6, -2.2), look: at('bunker', -3.1, 4.2, -5.0), fov: 50, ease: 'io' },
      act(c) {
        bunkerLights(c); drawSleigh(1);
        const k = sstep(0.1, 1, c.u), p = onBoard(-150 + k * 16, 84 - k * 10, 0.1);
        spr('blip', p, 0.6 + 0.12 * Math.sin(c.t * 10), { op: 1 }); spr('glow', p, 1.3, { col: '#ff4a4a', op: 0.55 }); spr('ring', p.clone().add(V(0, 0, 0.02)), 0.5 + ((c.t * 1.5) % 1) * 0.6, { op: 1 - ((c.t * 1.5) % 1), col: '#ff8a7a' });
        crewAt(c, { pose: 'cheer', expr: 'happy', mouth: 0.4 });
        guy(shoup, c.t, 'bunker', -0.3, -0.6, { face: [-2.0, -5], expr: 'happy', mouth: 0.35 * Math.abs(Math.sin(c.t * 9)), look: [0, 0.3] });
        holdPhone(shoup, redHand, -1);
      },
    },
    // 58.36-60.11 "¡y parece un trineo!": the sleigh itself, across the moon
    sleigh: {
      set: 'sky', dof: 0, hand: 0.012, cap: 0.86,
      cam: (c) => { const x = lerp(-5.0, 2.6, c.u); return { pos: at('sky', x + 1.3, 1.7, 9.5), look: at('sky', x + 1.9, 3.3, 0), fov: 48 }; },
      act(c) { const P = W3('sky', lerp(-5.0, 2.6, c.u), 2.2 + 0.6 * c.u, -1.5); flyTeam(c, P, V(0.98, 0, 0.18).normalize(), { wave: c.u > 0.3, laugh: true, bank: -0.08 }); },
    },
    // 60.11-61.75 "Todo el país lo escucha.": two children pressed to the glowing radio console, the boy bouncing
    homes: {
      set: 'home', dof: 0.0015, hand: 0.012, cap: 0.86,
      cam: { pos: at('home', 1.3, 1.15, 0.45), to: at('home', 0.98, 1.12, -0.15), look: at('home', 0.9, 1.3, -3.5), fov: 46, ease: 'io' },
      focus: () => W3('home', 0.9, 1.0, -3.1),
      act(c) {
        const b = Math.abs(Math.sin(c.t * 7));
        guy(tommy, c.t, 'home', 0.38, -3.0, { face: [1.3, -0.6], pose: 'cheer', k: 0.6 + 0.4 * b, expr: 'happy', mouth: 0.45, headYaw: 0.55, look: [0.3, -0.1] }); tommy.root.position.y += 0.07 * b;
        guy(kids[1], c.t, 'home', 1.45, -3.0, { face: [0.6, -0.6], pose: 'hold', expr: 'happy', mouth: 0.3, headYaw: -0.6, headRoll: -0.1, look: [-0.3, -0.1] });
        hm.userData.dial.material.color.setScalar(0.85 + 0.15 * Math.sin(c.t * 5));
        for (let i = 0; i < 3; i++) { const s = (c.t * 1.2 + i / 3) % 1; spr('note', W3('home', 0.9 + (i - 1) * 0.25, 1.15 + s * 0.8, -3.4), 0.12 * (1 - s) + 0.05); }
        homeLights(c); light(W3('home', 0.9, 1.1, -2.9), '#ffd890', 0.8, 2.5, 1.4);
      },
    },
    // 61.75-64.91 "Y cada hora das la nueva posición de Papá Noel.": the plotter hops the sleigh south; you read it out on the phone
    homes2: {
      set: 'bunkerXmas', dof: 0.0012, hand: 0.012, cap: 0.86,
      cam: { pos: at('bunker', 3.1, 1.75, -0.6), to: at('bunker', 2.7, 1.8, -1.1), look: at('bunker', -0.8, 2.25, -5.0), fov: 52, ease: 'io' },
      act(c) {
        bunkerLights(c); drawSleigh(1);
        const k = (Math.floor(c.u * 3) + sstep(0, 0.35, (c.u * 3) % 1)) / 3, lon = lerp(-150, -118, k), lat = lerp(64, 47, k);
        const p = onBoard(lon, lat, 0.1); spr('blip', p, 0.42, { op: 1 }); spr('glow', p, 0.8, { col: '#ff4a4a', op: 0.45 });
        for (let i = 0; i < 5; i++) { const q = onBoard(lerp(-162, lon, i / 5), lerp(80, lat, i / 5), 0.09); spr('glow', q, 0.14, { col: '#ffd43b', op: 0.8 }); }
        plotterAt(c, p.clone().add(V(0, 0, -0.06)), -1);
        guy(shoup, c.t, 'bunker', 0.6, -3.7, { face: [3.2, -1.0], expr: 'happy', mouth: 0.3 * Math.abs(Math.sin(c.t * 9)), look: [0, 0.1], pose: 'point', k: 0.6 }); holdPhone(shoup, redHand, -1);
        crewAt(c, { pose: 'hold', expr: 'happy', skip: [2, 3] });
      },
    },
    // 64.91-67.11 "Hoy el NORAD lo sigue haciendo:": today's room: big screens, the tracker, volunteers in Santa hats
    today: {
      set: 'center', dof: 0, hand: 0.01, cap: 0.86,
      cam: { pos: at('center', 6.5, 3.6, 7.5), to: at('center', 4.0, 2.4, 5.0), look: at('center', -0.5, 1.8, -4.5), lookTo: at('center', 0, 1.6, -3.5), fov: 50, ease: 'out' },
      act(c) {
        vols.forEach((p, i) => { if (i > 4) return; const x = -4.6 + i * 2.3, z = i % 2 ? -1.5 : 1.1; guy(p, c.t, 'center', x, z, { face: [x, z - 3], sit: 1, y: 0.05, expr: 'happy', mouth: 0.35 * Math.abs(Math.sin(c.t * 8 + i)), look: [0, 0.1] }); holdPhone(p, volHands[i], i % 2 ? 1 : -1); });
        guy(vols[5], c.t, 'center', 2.8, -3.6, { face: [0, -5.8], pose: 'point', expr: 'happy' });
        treeLights(cc.userData.tree, c.t);
      },
    },
    // 67.11-70.67 "cientos de voluntarios contestan más de cien mil llamadas...": a travelling along the phones
    today2: {
      set: 'center', dof: 0.0012, hand: 0.012, cap: 0.86,
      cam: (c) => { const x = lerp(-4.5, 3.5, c.u); return { pos: at('center', x, 1.55, 1.9), look: at('center', x + 1.4, 1.25, -1.2), fov: 46 }; },
      act(c) {
        for (let i = 0; i < 5; i++) { const x = -4.6 + i * 2.2; const p = guy(vols[i], c.t, 'center', x, -1.45, { yaw: 0, sit: 1, y: 0.05, expr: 'happy', mouth: 0.4 * Math.abs(Math.sin(c.t * 8 + i * 1.7)), look: [0.1, 0.1], lean: -0.06 }); holdPhone(p, volHands[i], i % 2 ? 1 : -1); reach(p, i % 2 ? -1 : 1, W3('center', x + 0.1, 0.95, -0.6)); if (((c.t * 1.1 + i * 0.29) % 1) < 0.45) spr('star', headW(p).add(V(0.3, 0.55, 0)), 0.14); }
        treeLights(cc.userData.tree, c.t);
      },
    },
    // 70.67-73.75 "y millones de niños siguen el trineo en directo.": two kids on the sofa, heads together over the tablet
    today3: {
      set: 'modern', dof: 0.0016, hand: 0.01, cap: 0.86,
      cam: { pos: at('modern', 0.4, 1.15, 1.6), to: at('modern', 0.3, 1.1, 1.05), look: at('modern', 0, 0.9, -1.8), fov: 44, ease: 'io' },
      focus: () => tablet.position,
      act(c) {
        guy(kidsNow[0], c.t, 'modern', -0.45, -1.85, { yaw: 0.2, sit: 1, y: 0.18, pose: 'hold', expr: 'happy', mouth: 0.35, look: [0.3, -0.4], headYaw: 0.4, headPitch: 0.2 });
        guy(kidsNow[1], c.t, 'modern', 0.45, -1.85, { yaw: -0.2, sit: 1, y: 0.18, pose: c.u > 0.5 ? 'point' : 'hold', expr: 'happy', mouth: 0.3 * Math.abs(Math.sin(c.t * 9)), look: [-0.3, -0.4], headYaw: -0.4, headPitch: 0.2 });
        const tp = W3('modern', 0, 0.9, -1.3); place(tablet, tp, 0, { rx: -0.5 });
        reach(kidsNow[0], 1, tp.clone().add(V(-0.16, 0, 0))); reach(kidsNow[1], -1, tp.clone().add(V(0.16, 0, 0)));
        if (c.u > 0.5) reach(kidsNow[1], 1, tp.clone().add(V(0.02, 0.05, 0.04)));
        light(tp.clone().add(V(0, 0.4, 0.2)), '#8ad0ff', 3.5, 3, 1.4);
        treeLights(md.userData.tree, c.t); light(W3('modern', 3.6, 1.6, -2.0), '#ff8ad0', 2.5, 6, 1.4);
        if (c.u > 0.55) spr('heart', W3('modern', 0, 1.6 + 0.2 * Math.sin(c.t * 3), -1.6), 0.16);
      },
    },
    // 73.75-75.90 "Todo empezó con un número equivocado...": back to 1955: the red phone and its number, quietly
    end: {
      set: 'bunkerXmas', dof: 0.003, hand: 0.008, cap: 0.86,
      cam: { pos: at('bunker', 1.05, 1.62, 2.0), to: at('bunker', 0.82, 1.5, 2.35), look: at('bunker', 0.55, 1.3, 3.05), fov: 42, fovTo: 38, ease: 'io' },
      focus: () => RED_AT,
      act(c) { bunkerLights(c, { lamp: 5 }); phoneAt(redBase, redHand, RED_AT, Math.PI, 0, c.t); place(coffee, W3('bunker', -0.2, 1.23, 3.1), 0); },
    },
    // 75.90-77.43 "y un coronel que decidió": he holds the receiver, smiling, a Santa hat on his head
    end2: {
      set: 'bunkerXmas', dof: 0.002, hand: 0.008, cap: 0.86,
      cam: { pos: at('bunker', 0.5, 1.72, 1.25), to: at('bunker', 0.4, 1.76, 1.6), look: at('bunker', 0.15, 1.95, 3.95), fov: 44 },
      focus: () => headW(shoup),
      act(c) {
        bunkerLights(c); drawSleigh(1); place(blackBase, BLACK_AT, Math.PI); onCradle(blackBase, blackHand);
        shoupDesk(c, { expr: 'happy', mouth: 0.3 * Math.abs(Math.sin(c.t * 7)), look: [0, 0.1], headRoll: 0.06 * Math.sin(c.t * 2) });
        holdPhone(shoup, redHand, -1, { base: redBase }); santaHatOn(shoup, 5);
        crewAt(c, { pose: 'hold', expr: 'happy' }); [0, 1, 2, 3].forEach((i) => santaHatOn(airmen[i], i));
      },
    },
    // 77.43-79.67 "no colgar.": rising behind you over the whole room, the sleigh glowing on the board
    end3: {
      set: 'bunkerXmas', dof: 0, hand: 0.006, cap: 0.86,
      cam: (c) => { const k = sstep(0, 1, c.u); return { pos: at('bunker', lerp(0.9, 2.4, k), lerp(2.05, 4.4, k), lerp(5.4, 8.6, k)), look: at('bunker', lerp(-0.4, -0.9, k), lerp(2.4, 2.6, k), -5.0), fov: lerp(46, 56, k) }; },
      act(c) {
        bunkerLights(c); drawSleigh(1); place(blackBase, BLACK_AT, Math.PI); onCradle(blackBase, blackHand);
        shoupDesk(c, { expr: 'happy', mouth: 0.25 * Math.abs(Math.sin(c.t * 7)), turn: 0.25 });
        holdPhone(shoup, redHand, -1, { base: redBase }); santaHatOn(shoup, 5);
        crewAt(c, { pose: 'hold', expr: 'happy' }); [0, 1, 2, 3].forEach((i) => santaHatOn(airmen[i], i));
        const p = onBoard(-104.8, 41, 0.1); spr('blip', p, 0.4 + 0.08 * Math.sin(c.t * 6)); spr('glow', p, 0.9, { col: '#ff4a4a', op: 0.4 });
        spr('glow', V(SL0.x + 1.6, SL0.y, SL0.z + 0.05), 4.2, { col: '#ffe14a', op: 0.18 + 0.06 * Math.sin(c.t * 3) });
      },
    },
  };

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { shoup, tommy, dj },
    frame(t) {
      nSpr = 0; nLight = 0; nRope = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); }
      for (const L of LIGHTS) L.intensity = 0;
      for (const r of ropes) r.visible = false;
      for (const p of props) { p.visible = false; p.scale.setScalar(1); }
      snowP.visible = false; sleighDraw.visible = false; sleigh.visible = false;
      scrollPaper.scale.y = 1; scrollPaper.rotation.x = 0;
      for (const p of people) { p.root.rotation.order = 'XYZ'; p.root.rotation.set(0, p.root.rotation.y, 0); p.torso.rotation.x = 0; }
      for (const d of deer) d.root.scale.setScalar(d.size);
    },
  };
}
