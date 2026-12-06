// "Togo, el héroe olvidado" (Alaska 1913-1925, Nueva York 1925 y 2001). Sets, cast, shots and cards for videos/togo.txt.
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
const clamp01 = (x) => Math.max(0, Math.min(1, x));

function blinkAt(t) {
  const period = 3.1, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}

// ---------------------------------------------------------------- cast palettes
const SK = '#f2efe8', HAND = '#f0e2cf';
const parka = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: o.glove || '#4a3424', boot: o.boot || '#5a4030', outfit: 'parka', trim: o.trim || '#c8322a',
  hatStyle: o.hood === false ? (o.style || null) : 'furhood', hat: o.hat || top, hatTrim: o.hatTrim || top2, fur: o.fur || '#d8ccb4', pom: o.pom,
  skirt: top, skirtLen: 0.24, skirtFlare: 0.31, hem: o.fur || '#d8ccb4', cuffs: o.fur || '#d8ccb4', blush: '#e87070', mustache: o.mustache, hair: o.hair });
const suit = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: o.glove || HAND, boot: '#2a2420', outfit: 'suit', tie: o.tie || '#7a2a2a', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim || '#2a2a2a', hair: o.hair, mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirtLen, flower: o.flower, blush: o.blush });
const lady = (top, top2, skirt, o = {}) => suit(top, top2, { style: 'cloche', hat: o.hat || '#2a3a5a', trim: o.trim || '#c8322a', bob: o.bob || '#3a2a1a', skirt, skirtLen: 0.42, tie: o.tie || '#efe6d4', flower: o.flower, blush: '#f09090' });
const hoodie = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, pom: o.pom || null, hair: o.hair, strings: o.strings || null, bob: o.bob });
const PAL = {
  sep: parka('#9a7452', '#7a5a3a', { trim: '#2a5aa8' }),
  olson: parka('#5a6a7a', '#465664', { fur: '#c8bca4' }),
  kaasen: parka('#6a5040', '#54402e', { mustache: '#5a3a22', fur: '#e0d4bc', trim: '#e8c040' }),
  helper: parka('#5e6e50', '#4a5a40', { hood: false, style: 'beanie', hat: '#8a2a2a', hatTrim: '#6a1a1a' }),
  neigh: { skin: SK, top: '#7a3a4a', top2: '#5a2a36', glove: HAND, boot: '#3a2a20', outfit: 'shirt', button: '#f4ecd8', hatStyle: 'beanie', hat: '#d8a83a', hatTrim: '#b88a2a', pom: '#f4ecd8', bob: '#7a4a2a', skirt: '#4a3a5a', skirtLen: 0.44, blush: '#f09090' },
  welch: { skin: SK, top: '#f4f4f0', top2: '#dcdcd8', glove: HAND, boot: '#2a2a2a', outfit: 'suit', tie: '#2a3a6a', hair: '#d8d8d8', mustache: '#d0d0d0', glasses: '#2a2a2a' },
  nurse: { skin: SK, top: '#f4f4f0', top2: '#e0e0dc', glove: HAND, boot: '#e8e8e8', outfit: 'shirt', button: '#ffffff', hatStyle: 'nurse', bob: '#6a4a2a', skirt: '#f4f4f0', skirtLen: 0.44 },
  mother: { skin: SK, top: '#3a5a7a', top2: '#2a4a64', glove: HAND, boot: '#3a2a20', outfit: 'shirt', button: '#f4ecd8', bob: '#3a2a1a', skirt: '#3a4a6a', skirtLen: 0.44, blush: '#f09090' },
  child: { skin: SK, top: '#ece4d4', top2: '#d4ccbc', glove: HAND, boot: '#ece4d4', outfit: 'shirt', button: '#c8b8a0', hair: '#8a5a2a' },
  pilot: { skin: SK, top: '#7a4a2a', top2: '#5a3420', glove: '#3a2a1a', boot: '#2a2a2a', outfit: 'uniform', belt: '#3a2a1a', hatStyle: 'pilot', hat: '#6a4228', mustache: '#3a2a1a', blush: '#e87070' },
  newsboy: { skin: SK, top: '#c8b890', top2: '#a8986a', glove: HAND, boot: '#4a3424', outfit: 'shirt', hatStyle: 'flatcap', hat: '#5a4a3a', hatTrim: '#3a2a1a' },
};
const MUSHERS = [parka('#7a6a50', '#62543e', { fur: '#e0d4bc' }), parka('#4a5a4a', '#3a4a3a'), parka('#8a5a4a', '#6e463a', { trim: '#e8c040' }), parka('#5a5a6a', '#464656', { fur: '#c8bca4' })];
const FOLK = [parka('#6a5a7a', '#54466a', { hood: false, style: 'beanie', hat: '#2a5aa8', hatTrim: '#1e4a88', pom: '#ffffff' }), parka('#8a6a4a', '#6e543a'),
  suit('#4a3a30', '#3a2e26', { style: 'beanie', hat: '#6a5040', trim: '#54402e', mustache: '#3a2a1a' }), { ...PAL.mother, top: '#8a3a3a', top2: '#6e2e2e', skirt: '#5a3a3a', hatStyle: 'beanie', hat: '#e8e0d0', hatTrim: '#c8c0b0' }];
const NYC = [suit('#3a3a42', '#2e2e36', { style: 'fedora', hat: '#4a4038', trim: '#2a2420' }), lady('#6a3a5a', '#4a2a40', '#5a3a50', { hat: '#2a3a5a' }), suit('#5a4a3a', '#4a3a2e', { style: 'bowler', hat: '#1e1e22', trim: '#3a2a2a', mustache: '#5a3a22' }),
  lady('#2a4a5a', '#1e3a48', '#2a3a48', { hat: '#8a2a3a', trim: '#2a2a2a', flower: '#f4e8a0', bob: '#8a5a2a' }), suit('#4a4a3a', '#3a3a2e', { style: 'flatcap', hat: '#5a5048', trim: '#3a3028' }), lady('#7a5a3a', '#5e462e', '#4a3a2a', { hat: '#3a2a20', trim: '#c8a040' }),
  suit('#2e3440', '#242a34', { style: 'fedora', hat: '#6a5a48', trim: '#3a2a20', mustache: '#2a2a2a', tie: '#2a5a3a' }), suit('#5a3a2a', '#4a2e22', { style: 'bowler', hat: '#2a2420', trim: '#4a3a2a', hair: '#e0e0e0', mustache: '#e8e8e8' })];
const PRESS = [suit('#4a4a52', '#3a3a42', { style: 'fedora', hat: '#3a3a3a', trim: '#1a1a1a', tie: '#c8322a' }), suit('#5a5048', '#4a4238', { style: 'fedora', hat: '#6a5a48', trim: '#2a2420', tie: '#2a3a6a', mustache: '#3a2a1a' })];
const KIDS = [hoodie('#e8553d', '#c8432e', { style: 'cap', hat: '#2f6fe0', trim: '#2457b5' }), hoodie('#2fa86a', '#228854', { bob: '#3a2a1a' }), hoodie('#f2b630', '#d9951c', { style: 'beanie', hat: '#7a5ad8', trim: '#5e44b0', pom: '#ffffff' })];
const MODERN = [hoodie('#2fb8d8', '#2298b4', { hair: '#6a4a2a' }), { ...hoodie('#c84a8a', '#a83a72'), bob: '#2a2a2a', skirt: '#2a3a5a', skirtLen: 0.36 }];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.ice { background: #bfe6ff; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 96px; -webkit-text-stroke-width: 17px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 190px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 24px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 8px; font-size: 84px; color: #bfe6ff; letter-spacing: -1px; -webkit-text-stroke-width: 18px; }
.sc.tag { text-align: center; background: #8a5a32; border: 8px solid #111; border-radius: 18px; padding: 12px 36px 16px; box-shadow: 0 14px 0 rgba(0,0,0,.3), inset 0 -10px 0 rgba(0,0,0,.18);
  background-image: repeating-linear-gradient(0deg, rgba(0,0,0,.12) 0 4px, transparent 4px 46px); }
.sc.tag b { display: block; font: italic 900 104px/1 'DejaVu Serif', Georgia, serif; color: #fff; -webkit-text-stroke: 13px #111; paint-order: stroke fill; }
.sc.tag small { display: block; font: 900 40px/1.1 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 8px #111; paint-order: stroke fill; margin-top: 6px; }
.sc.tag.big b { font-size: 160px; -webkit-text-stroke-width: 16px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 250px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 28px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big b.ice { color: #bfe6ff; }
.sc.big small { display: inline-block; font: 900 80px/1 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.big small.ice { background: #bfe6ff; font-size: 56px; }
.sc.stamp { font: 900 150px/1 'Inter Display'; color: #d8222a; border: 16px solid #d8222a; border-radius: 26px; padding: 14px 40px 6px; background: rgba(255,246,230,.88); letter-spacing: 2px; box-shadow: 0 12px 0 rgba(0,0,0,.25); }
.sc.pair { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 18px; }
.sc.pair div { display: inline-flex; align-items: baseline; gap: 22px; background: #fff; border: 8px solid #111; border-radius: 30px; padding: 10px 36px 4px; box-shadow: 0 10px 0 rgba(0,0,0,.3); }
.sc.pair b { font: 900 140px/1 'Inter Display'; color: #c8322a; }
.sc.pair span.l { font: 900 74px/1 'Inter Display'; color: #111; }
.sc.years { text-align: center; }
.sc.years b { font: 900 230px/1 'DejaVu Serif', Georgia, serif; color: #fff; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 14px 0 rgba(0,0,0,.4); letter-spacing: -4px; }
`;
const CARDS = {
  hook: { html: `<i class="ice">ALASKA · 1925</i>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  title: { html: `<div class="yr">HISTORIA REAL</div><div class="tt">TOGO<b>EL HÉROE OLVIDADO</b></div>`, cls: 'title', style: 'left:0; top:110px; width:1080px', anim: 'pop', delay: 0.3 },
  age: { html: `<b><span data-count="12" data-dur="0.5"></span></b><small>AÑOS</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
  pup: { html: `<i>1913</i>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide', delay: 0.15 },
  seppala: { html: `<b>Leonhard Seppala</b><small>MUSHER NORUEGO</small>`, cls: 'tag', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: -3 },
  km120: { html: `<b><span data-count="120" data-dur="0.9"></span></b><small>KM</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
  nome: { html: `<i>ENERO DE 1925</i>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide', hold: true, dur: 3.85 },
  nome2: { html: `<b>NOME</b><i>ALASKA</i>`, cls: 'loc', style: 'left:60px; top:220px', anim: 'slide' },
  diph: { html: `DIFTERIA`, cls: 'stamp', style: 'left:180px; top:150px', anim: 'slam', rot: -8 },
  km1000: { html: `<b><span data-count="1000" data-dur="0.8" data-prefix="+"></span></b><small>KILÓMETROS</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
  relay: { html: `<div><b><span data-count="20" data-dur="0.6"></span></b><span class="l">TRINEOS</span></div><div><b><span data-count="150" data-dur="0.8" data-delay="1.05"></span></b><span class="l">PERROS</span></div>`, cls: 'pair', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
  sound: { html: `<i class="ice">ESTRECHO DE</i><b class="sm">NORTON</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide', hold: true, dur: 2.95 },
  temp: { html: `<b class="ice">-65 °C</b><small class="ice">SENSACIÓN TÉRMICA</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -4 },
  km420: { html: `<b><span data-count="420" data-dur="0.9" data-prefix="+"></span></b><small>KM</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
  balto: { html: `<b>Balto</b>`, cls: 'tag big', style: 'left:250px; top:130px', anim: 'slam', rot: 4 },
  days: { html: `<b>5 ½</b><small>DÍAS</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
  ny: { html: `<i>DICIEMBRE DE 1925</i><b class="sm">NUEVA YORK</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide', hold: true, dur: 2.6 },
  y2001: { html: `<b>2001</b>`, cls: 'years', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: -3 },
};

// a canvas-drawn sprite (hearts, notes, stars, bubbles, flash)
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'q') txt('?', '#fff');
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'z') txt('Z', '#fff', 100);
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'anger') { c.strokeStyle = '#e8322a'; c.lineWidth = 16; c.lineCap = 'round'; for (const [a, b] of [[[30, 50], [54, 54]], [[50, 30], [54, 54]], [[98, 50], [74, 54]], [[78, 30], [74, 54]], [[30, 78], [54, 74]], [[50, 98], [54, 74]], [[98, 78], [74, 74]], [[78, 98], [74, 74]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    else if (kind === 'flash') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,250,220,0.9)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,230,170,0.9)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'cough') { c.fillStyle = '#f4f0e8'; for (const [x, y, r] of [[40, 70, 26], [70, 56, 30], [92, 80, 22]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); } }
  });
}

// ---------------------------------------------------------------- the story
export async function build(ctx) {
  const { scene, actor, show } = ctx;

  // every set sits far from the others; fog hides the neighbours
  const O = { ice: V(0, 0, 0), kennel: V(3000, 0, 0), nome: V(-3000, 0, 0), clinic: V(-3000, 0, 3000), map: V(0, 0, 3000), field: V(3000, 0, 3000),
    trail: V(0, 0, -3000), park: V(-3000, 0, -3000), seward: V(3000, 0, -3000), news: V(6000, 0, 0), shore: V(-6000, 0, 0) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const W3 = (s, x, y, z) => V(...at(s, x, y, z));
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const sky = K.sky(scene, {});
  const stars = (() => {
    const pts = []; for (let i = 0; i < 900; i++) { const a = hash(i, 1) * Math.PI * 2, e = 0.06 + Math.pow(hash(i, 2), 0.7) * 1.4; pts.push(Math.cos(a) * Math.cos(e) * 420, Math.sin(e) * 420, Math.sin(a) * Math.cos(e) * 420); }
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const s = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false })); s.frustumCulled = false;
    s.onBeforeRender = (r, sc, cam) => s.position.copy(cam.position); scene.add(s); return s;
  })();
  // sky bodies ride along with the camera (placed at render time, when the camera is known)
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { o.position.set(cam.position.x + off[0], cam.position.y + off[1], cam.position.z + off[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const moon = follow(mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false }), { cast: false }), [-80, 90, -250], true); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex('glow'), color: '#c8d8ff', transparent: true, opacity: 0.6, depthWrite: false, fog: false })); moonGlow.scale.setScalar(80); follow(moonGlow, [-80, 90, -249]); scene.add(moonGlow);
  const sunDisk = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex('glow'), color: '#ffd8a0', transparent: true, opacity: 1, depthWrite: false, fog: false })); sunDisk.scale.setScalar(120); follow(sunDisk, [300, 22, -30]); scene.add(sunDisk);
  const sunCore = follow(mesh(new THREE.CircleGeometry(12, 32), new THREE.MeshBasicMaterial({ color: '#fff2c8', fog: false, toneMapped: false }), { cast: false }), [301, 22, -30], true); scene.add(sunCore);
  // aurora: a few waving ribbons, green at the foot and violet at the top
  const auroraMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uT: { value: 0 } },
    vertexShader: `uniform float uT; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; p.z += sin(p.x * 0.025 + uT * 0.4) * 30.0 + sin(p.x * 0.06 - uT * 0.7) * 8.0; p.y += sin(p.x * 0.04 + uT * 0.3) * 6.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uT; varying vec2 vUv; void main(){ float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
      float rays = 0.6 + 0.4 * sin(vUv.x * 90.0 + uT * 1.5) * sin(vUv.x * 37.0 - uT);
      vec3 c = mix(vec3(0.25, 1.0, 0.6), vec3(0.6, 0.35, 1.0), smoothstep(0.25, 1.0, vUv.y));
      float a = smoothstep(0.0, 0.12, vUv.y) * (1.0 - vUv.y) * edge * rays * 0.75; gl_FragColor = vec4(c * a, a); }`,
  });
  const auroras = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(420, 70, 120, 1), auroraMat); m.rotation.y = -0.2 + i * 0.15; follow(m, [-60 + i * 50, 40 + i * 18, -230 - i * 40]); scene.add(m); return m; });
  const aurora = { set visible(v) { for (const m of auroras) m.visible = v; } };

  // ---------------------------------------------------------------- effects
  const TEX = Object.fromEntries(['heart', 'star', 'q', 'excl', 'z', 'sweat', 'anger', 'flash', 'glow', 'cough'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 20 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.heart, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind]; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.position.copy(pos); s.scale.setScalar(size); return s; };
  const LIGHTS = Array.from({ length: 5 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const kick = new K.Puffs(scene, 420, '#f4f8fc', { soft: true });
  const breath = new K.Puffs(scene, 120, '#eef4fa', { soft: true });
  const smoke = new K.Puffs(scene, 160, '#8a8a92', { soft: true });
  const kickL = [], breathL = [], smokeL = [];
  // blizzard: wind-driven streaks around the camera, plus slow flakes
  const BZ_N = 2600;
  const bzGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(BZ_N * 6), 3));
  const bzMat = new THREE.LineBasicMaterial({ color: '#e8f0ff', transparent: true, opacity: 0.55, fog: false });
  const bzL = new THREE.LineSegments(bzGeo, bzMat); bzL.frustumCulled = false; scene.add(bzL);
  function blizzard(t, { wind = [-1, 0.15], speed = 16, box: bx = 26, h = 10, len = 0.55, op = 0.55, center = null, y0 = 0 } = {}) {
    bzL.visible = true; bzMat.opacity = op; const p = bzGeo.attributes.position;
    const cam = center || ctx.camera.position, wl = Math.hypot(wind[0], wind[1]), wx = wind[0] / wl, wz = wind[1] / wl;
    for (let i = 0; i < BZ_N; i++) {
      const sp = speed * (0.7 + hash(i, 4) * 0.6);
      const ox = ((hash(i, 1) * bx + wx * sp * t) % bx + bx) % bx - bx / 2, oz = ((hash(i, 2) * bx + wz * sp * t) % bx + bx) % bx - bx / 2;
      const y = y0 + ((hash(i, 3) * h - t * 1.6 * (0.5 + hash(i, 5))) % h + h) % h;
      const x = cam.x + ox, z = cam.z + oz, L = len * (0.6 + hash(i, 6) * 0.8);
      p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x - wx * L, y + 0.03, z - wz * L);
    }
    p.needsUpdate = true;
  }
  const SNOW_N = 1800;
  const snowGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(SNOW_N * 3), 3));
  const snowMat = new THREE.PointsMaterial({ color: '#ffffff', size: 0.06, transparent: true, opacity: 0.9 });
  const snowP = new THREE.Points(snowGeo, snowMat); snowP.frustumCulled = false; scene.add(snowP);
  function snow(c, t, { box: bx = 18, h = 10, size = 0.06, drift = [0.4, 0] } = {}) {
    snowP.visible = true; snowMat.size = size; const p = snowGeo.attributes.position;
    for (let i = 0; i < SNOW_N; i++) { const y = c.y + h - ((t * 0.9 + hash(i, 3) * h) % h); p.setXYZ(i, c.x + (hash(i, 1) - 0.5) * bx + Math.sin(t * 0.8 + i) * 0.3 + drift[0] * ((t * 0.9 + hash(i, 3) * h) % h), y, c.z + (hash(i, 2) - 0.5) * bx + Math.cos(t * 0.6 + i * 1.3) * 0.3 + drift[1] * ((t * 0.9 + hash(i, 3) * h) % h)); }
    p.needsUpdate = true;
  }
  // ropes: thin cylinders stretched between two points (ganglines, tug lines, leashes)
  const ROPE_N = 70, ropeGeo = new THREE.CylinderGeometry(1, 1, 1, 5); ropeGeo.translate(0, 0.5, 0);
  const ropeMat = toonMat('#2a1e16');
  const ropes = Array.from({ length: ROPE_N }, () => { const m = mesh(ropeGeo, ropeMat, { cast: false }); m.visible = false; scene.add(m); return m; });
  let nRope = 0;
  const Yax = V(0, 1, 0);
  function rope(a, b, r = 0.014) { const m = ropes[nRope++ % ROPE_N]; m.visible = true; const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.scale.set(r, L, r); return m; }

  // ---------------------------------------------------------------- the cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); return c; };
  const sep = mk(PAL.sep, 3), olson = mk(PAL.olson, 5), kaasen = mk(PAL.kaasen, 7), helper = mk(PAL.helper, 9), neigh = mk(PAL.neigh, 11);
  const welch = mk(PAL.welch, 13), nurse = mk(PAL.nurse, 15), mother = mk(PAL.mother, 17), child = mk(PAL.child, 19, 0.62), pilot = mk(PAL.pilot, 21), newsboy = mk(PAL.newsboy, 23, 0.78);
  const mushers = MUSHERS.map((p, i) => mk(p, 31 + i * 2)), folk = FOLK.map((p, i) => mk(p, 41 + i * 2)), nyc = NYC.map((p, i) => mk(p, 51 + i * 2)), press = PRESS.map((p, i) => mk(p, 71 + i * 2));
  const kids = KIDS.map((p, i) => mk(p, 81 + i * 2, 0.68)), modern = MODERN.map((p, i) => mk(p, 91 + i * 2));
  const people = [sep, olson, kaasen, helper, neigh, welch, nurse, mother, child, pilot, newsboy, ...mushers, ...folk, ...nyc, ...press, ...kids, ...modern];
  const mkDog = (o) => { const d = new Dog(o); scene.add(d.root); actor(d.root); return d; };
  const togo = mkDog({ palette: 'togo', seed: 1, scale: 0.95 });
  const young = mkDog({ palette: 'togo', seed: 2, scale: 0.8 });
  const pup = mkDog({ palette: 'togo', seed: 3, scale: 0.42, pup: true });
  const balto = mkDog({ palette: 'balto', seed: 4, scale: 1.0 });
  const TEAMP = ['grey', 'wolf', 'red', 'black', 'grey', 'cream', 'wolf', 'black'];
  const packs = TEAMP.map((p, i) => mkDog({ palette: p, seed: 10 + i, scale: 0.92 + hash(i, 3) * 0.12 }));
  const litter = ['grey', 'red', 'cream'].map((p, i) => mkDog({ palette: p, seed: 30 + i, scale: 0.5, pup: true }));
  const liteDogs = Array.from({ length: 16 }, (_, i) => mkDog({ palette: ['grey', 'wolf', 'red', 'black', 'cream'][i % 5], seed: 40 + i, scale: 0.95, lite: true }));
  const bronzeBalto = new Dog({ palette: 'bronze', seed: 5, scale: 1.25 }), bronzeTogo = new Dog({ palette: 'bronze', seed: 6, scale: 1.2 });
  const allDogs = [togo, young, pup, balto, ...packs, ...litter, ...liteDogs];

  // props
  const sled1 = A.sled(), sled2 = A.sled({ wood: '#7a5430', bag: '#8a9a7a' });
  const liteSleds = Array.from({ length: 4 }, (_, i) => A.sled({ wood: ['#8a5e34', '#7a5430', '#966a40', '#6a4a2a'][i], bag: ['#b8a47a', '#8a9a7a', '#a87a5a', '#7a8a9a'][i] }));
  for (const s of [sled1, sled2, ...liteSleds]) { scene.add(s.group); actor(s.group); }
  const bundle = A.serumBundle(); scene.add(bundle);
  const mapCv = document.createElement('canvas'); mapCv.width = 768; mapCv.height = 1024;
  const mapTex = new THREE.CanvasTexture(mapCv); mapTex.colorSpace = THREE.SRGBColorSpace; mapTex.anisotropy = 8;
  let mapKey = null;
  const paintMap = (k, hi = 0) => { const key = `${Math.round(k * 120)}|${Math.round(hi * 10)}`; if (key === mapKey) return; mapKey = key; A.drawMap(mapCv.getContext('2d'), 768, 1024, Math.round(k * 120) / 120, { hi }); mapTex.needsUpdate = true; };
  paintMap(0);
  const HEADS = [['BALTO SAVES NOME!', 'Hero dog brings serum through blizzard'], ['HERO DOG BALTO', 'Black husky led the last team into Nome'], ['ALL HAIL BALTO', 'City plans a statue for the brave dog'], ['BALTO, THE HERO OF NOME', 'Children saved, says Dr. Welch'], ['BALTO!', 'The dog the whole nation is talking about'], ['BALTO SAVES NOME!', 'Serum race ends in triumph']];
  const PAPERS = HEADS.map(([head, sub], i) => canvasTex(512, 700, (c, W, H) => A.paperDraw(c, W, H, { head, sub, seed: i + 1, mast: ['THE CITY GAZETTE', 'EVENING COURIER', 'THE DAILY BUGLE-STAR', 'MORNING TRIBUNE', 'THE CITY GAZETTE', 'METROPOLITAN NEWS'][i] })));
  const papers = PAPERS.map((tex) => { const m = outline(mesh(new THREE.PlaneGeometry(0.62, 0.85), toonMat('#ffffff', { map: tex, side: THREE.DoubleSide }), { cast: false }), 0.008); scene.add(m); return m; });
  const camProp = () => { const g = new THREE.Group(); g.add(box(0.26, 0.22, 0.3, '#1e1e22', 0, 0, 0, 0.008)); const l = mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 14), toonMat('#3a3a3a')); l.rotation.x = Math.PI / 2; l.position.z = 0.2; g.add(outline(l, 0.006)); const gl = mesh(new THREE.CircleGeometry(0.045, 14), toonMat('#7ab0d0', { emissive: '#1a3040' })); gl.position.z = 0.262; g.add(gl); return g; };
  const flashPan = () => { const g = new THREE.Group(); g.add(box(0.03, 0.5, 0.03, '#3a3a3a', 0, 0.25, 0, 0.004)); g.add(box(0.36, 0.03, 0.1, '#8a8a8a', 0, 0.5, 0, 0.005)); return g; };
  const cams = [camProp(), camProp()], pans = [flashPan(), flashPan()];
  const basin = outline(mesh(new THREE.CylinderGeometry(0.17, 0.11, 0.1, 18, 1, true), toonMat('#f4f4f0', { side: THREE.DoubleSide })), 0.006);
  const cloth = new THREE.Group(); { const cg = new THREE.ConeGeometry(1.3, 2.0, 24, 4, true); const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 + 0.08 * Math.sin(i * 1.3) * (1 - y))); p.setZ(i, p.getZ(i) * (1 + 0.08 * Math.cos(i * 1.7) * (1 - y))); } cg.computeVertexNormals(); const cm = outline(mesh(cg, toonMat('#e8e2d2', { side: THREE.DoubleSide })), 0.014); cm.position.y = 1.0; cloth.add(cm); const kn = outline(mesh(new THREE.SphereGeometry(0.16, 12, 10), toonMat('#e8e2d2')), 0.01); kn.position.y = 2.0; cloth.add(kn); }
  const stray = outline(mesh(new THREE.PlaneGeometry(0.5, 0.68), toonMat('#ffffff', { map: PAPERS[0], side: THREE.DoubleSide }), { cast: false }), 0.006);
  const vial = new THREE.Group(); { vial.add(outline(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 14), toonMat('#bfe6ff', { emissive: '#2a4a5a', transparent: true, opacity: 0.85 })), 0.005)); vial.add(box(0.07, 0.04, 0.07, '#c8322a', 0, 0.1, 0, 0.004)); }
  for (const p of [bundle, basin, cloth, stray, vial, ...cams, ...pans, ...papers]) scene.add(p);
  const props = [bundle, basin, cloth, stray, vial, ...cams, ...pans, ...papers];

  // ================================================================ the sea ice of Norton Sound (night, blizzard; also dawn for the end)
  const ice = G.ice;
  const lead = new THREE.Group();
  {
    const g = mesh(new THREE.PlaneGeometry(1600, 1600), K.std('#ffffff', { map: A.iceTex({ seed: 5, repeat: 90, night: true }) }), { cast: false }); g.rotation.x = -Math.PI / 2; ice.add(g);
    const dr = []; for (let i = 0; i < 70; i++) { const x = -80 + hash(i, 1) * 320, z = (hash(i, 2) - 0.5) * 120; if (Math.abs(z - 1.2 * Math.sin(x / 22)) < 4) continue; dr.push([x, z, 2 + hash(i, 3) * 6, 1 + hash(i, 4) * 3, 0.25 + hash(i, 5) * 0.4, hash(i, 6) * 3]); }
    A.drifts(ice, dr, { color: '#eef4fa', seed: 3 });
    for (let i = 0; i < 16; i++) { const x = -60 + i * 22 + hash(i, 7) * 10, side = i % 2 ? 1 : -1; A.pressureRidge(ice, x, side * (7 + hash(i, 8) * 16), 6 + hash(i, 9) * 10, (hash(i, 10) - 0.5) * 0.8, { seed: 20 + i, h: 0.8 + hash(i, 11) * 0.9 }); }
    for (let i = 0; i < 8; i++) A.pressureRidge(ice, -40 + i * 45, (i % 2 ? 1 : -1) * (40 + hash(i, 12) * 30), 20 + hash(i, 13) * 20, hash(i, 14) * 0.6, { seed: 60 + i, h: 1.6 });
    // the shore they left behind (west) and the far shore ahead, low and dark
    A.snowHills(ice, { seed: 6, n: 10, dist: 140, arc: Math.PI * 0.7, center: -Math.PI / 2, h: [12, 30], color: '#dfe6f0', shade: '#c4cfdc' });
    A.snowHills(ice, { seed: 8, n: 14, dist: 520, arc: Math.PI * 0.9, center: Math.PI / 2, h: [20, 50], color: '#e8dcd8', shade: '#c8bcc8' });
    // an open lead: black water in a crack beside the trail, with broken edges
    const w = mesh(new THREE.PlaneGeometry(26, 2.4), toonMat('#0a1520', { emissive: '#04080c' }), { cast: false }); w.rotation.x = -Math.PI / 2; w.position.y = 0.015; lead.add(w);
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { const b = outline(mesh(new THREE.BoxGeometry(0.6 + hash(i, s + 3) * 0.8, 0.18 + hash(i, s + 4) * 0.2, 0.5), toonMat(i % 3 ? '#d8eaf4' : '#b4d4e8')), 0.01); b.position.set(-12.5 + i + hash(i, s) * 0.5, 0.05, s * (1.3 + hash(i, s + 5) * 0.2)); b.rotation.set((hash(i, s + 6) - 0.5) * 0.5, hash(i, s + 7), s * 0.2); lead.add(b); }
    lead.position.set(44, 0, 4.6); lead.rotation.y = 0.08; ice.add(lead);
  }
  // the trail across the ice, heading +x (local coordinates)
  const icePath = (d) => W3('ice', d, 0, 1.2 * Math.sin(d / 22));

  // ================================================================ the far shore: the team climbs off the ice; behind them the sea ice breaks up
  const sh = G.shore;
  const floes = A.floeField(sh, { x0: 0, z0: 52, w: 150, d: 92, nx: 17, nz: 10, seed: 13 });
  {
    const land = mesh(new THREE.PlaneGeometry(1600, 800), K.std('#ffffff', { map: A.snowTex({ seed: 9, repeat: 70, base: '#e4ecf4' }) }), { cast: false }); land.rotation.x = -Math.PI / 2; land.position.set(0, 0, -394); sh.add(land);
    const farIce = mesh(new THREE.PlaneGeometry(1600, 704), K.std('#ffffff', { map: A.iceTex({ seed: 7, repeat: 40, night: true }) }), { cast: false }); farIce.rotation.x = -Math.PI / 2; farIce.position.set(0, 0, 450); sh.add(farIce);
    for (const s of [-1, 1]) { const side = mesh(new THREE.PlaneGeometry(725, 92), K.std('#ffffff', { map: A.iceTex({ seed: 8, repeat: 20, night: true }) }), { cast: false }); side.rotation.x = -Math.PI / 2; side.position.set(s * (75 + 362.5), 0, 52); sh.add(side); }
    // the beach: a bank of snow and rocks along the shore, then hills
    A.drifts(sh, Array.from({ length: 26 }, (_, i) => [-80 + i * 6.4 + hash(i, 1) * 3, -3 - hash(i, 2) * 4, 4 + hash(i, 3) * 4, 2.5 + hash(i, 4) * 2, 0.6 + hash(i, 5) * 0.6, hash(i, 6) * 3]), { color: '#e8eef6', seed: 5 });
    WR.rocks(sh, [[-9, -5, 0.8, 0.5], [7, -6, 0.7], [-20, -4, 1.0, 0.5], [16, -4.5, 0.9, 0.5], [-3, -8, 0.6]], '#5a5a62', { seed: 3 });
    A.snowHills(sh, { seed: 12, n: 14, dist: 120, arc: Math.PI * 1.1, center: Math.PI, h: [14, 36], color: '#e4ecf4', shade: '#c8d2de' });
    const rh = A.logCabin({ w: 6, d: 5, seed: 4, signTxt: 'ROADHOUSE' }); rh.position.set(-16, 0, -22); rh.rotation.y = 0.5; sh.add(rh);
  }
  const shorePath = (d) => W3('shore', 3 - 0.08 * d, 0, 30 - d);

  // ================================================================ Seppala's kennel at Little Creek (day, dusk and night)
  const kn = G.kennel;
  const kennelWin = { m: null };
  {
    A.snowField(kn, { seed: 4, repeat: 140 });
    K.patch(kn, 400, 4.5, (c, W, H) => { c.fillStyle = '#e2e8f0'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(150,160,180,0.35)'; for (let i = 0; i < 60; i++) c.fillRect(0, H * (0.2 + 0.6 * hash(i, 4)), W, 2); }, { x: 0, z: 7, y: 0.012, res: [1024, 64] });
    A.snowHills(kn, { seed: 3, n: 20, dist: 340, h: [24, 70] });
    const cab = A.logCabin({ w: 7, d: 5.5, seed: 2 }); cab.position.set(-2, 0, -9); kn.add(cab); kennelWin.m = cab.userData.window; kn.userData.chimney = cab.userData.chimney.clone().add(V(-2, 0, -9));
    const nb = A.logCabin({ w: 6, d: 5, seed: 7, door: '#8a2a22' }); nb.position.set(17, 0, -8); kn.add(nb); kn.userData.nbChimney = nb.userData.chimney.clone().add(V(17, 0, -8));
    const xs = [-11, -9.4, -7.8, -6.2]; for (const [i, x] of xs.entries()) { const h = A.dogHouse(['#8a5a34', '#7a6a4a', '#9a4a34', '#6a5a4a'][i]); h.position.set(x, 0, -3.6); kn.add(h); }
    A.woodFence(kn, [[2, -5], [8, -5], [8, 0.5], [2, 0.5], [2, -5]], { h: 0.9, gap: 1.5 });
    A.woodFence(kn, [[12.5, -4.5], [12.5, 2], [21.5, 2], [21.5, -4.5]], { h: 1.05, gap: 1.1, color: '#e8e0d0' });
    const sl = A.sled(); sl.group.position.set(-6.5, 0.6, -6.1); sl.group.rotation.set(-1.1, 0.1, 0); kn.add(sl.group);
    for (let i = 0; i < 8; i++) { const p = A.pole(7); p.position.set(-60 + i * 22, 0, 10.5); kn.add(p); }
    for (let i = 0; i < 18; i++) { const g = WR.deadTree(i + 2, 0.35 + hash(i, 1) * 0.25); g.position.set(-30 + hash(i, 2) * 70, 0, -16 - hash(i, 3) * 20); kn.add(g); }
    A.drifts(kn, Array.from({ length: 20 }, (_, i) => [-40 + hash(i, 1) * 80, -14 - hash(i, 2) * 30, 3 + hash(i, 3) * 5, 2 + hash(i, 4) * 3, 0.5, hash(i, 5) * 3]), { seed: 9 });
    WR.rocks(kn, [[24, 4, 0.6], [-14, 3, 0.5], [9, 3.2, 0.4]], '#6a6a72', { seed: 2 });
  }
  const roadPath = (d) => W3('kennel', d, 0, 7);

  // ================================================================ Nome, Front Street (twilight, night and dawn)
  const nm = G.nome;
  const chimneys = [];
  {
    A.snowField(nm, { seed: 6, repeat: 140, base: '#e6ecf4' });
    K.patch(nm, 120, 9, (c, W, H) => { c.fillStyle = '#d8dce4'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(120,110,100,0.25)'; for (let i = 0; i < 80; i++) c.fillRect(hash(i, 1) * W, H * (0.15 + 0.7 * hash(i, 2)), 30 + hash(i, 3) * 80, 3); }, { x: 0, z: 0, y: 0.012, res: [1024, 128] });
    const N = [['NOME NUGGET', '#8a9aa8'], ['GENERAL STORE', '#c8a878'], ['HARDWARE', '#b86a4a'], ['BAKERY', '#d8c8a0'], ['DRUG STORE', '#7a8a6a'], ['HOTEL', '#a87a5a'], ['BANK', '#9a8a7a'], ['POST OFFICE', '#c8b898'], ['OUTFITTERS', '#8a6a5a'], ['CAFE', '#b8a070']];
    N.forEach(([s, col], i) => { const b = A.falseFront({ w: 6.6 + hash(i, 1) * 1.6, h: 6.2 + hash(i, 2) * 2.2, d: 9, color: col, signTxt: s, seed: i + 1, lit: 0.6 }); b.position.set(-38 + i * 8, 0, -7.2); nm.add(b); chimneys.push(V(-38 + i * 8 + 1.5, 7.5, -12)); });
    const S = [['SALOON & POOL', '#a86a5a'], ['LAUNDRY', '#c8c0a8'], ['MEAT MARKET', '#8a6a4a'], ['THEATRE', '#7a4a5a'], ['JEWELER', '#b8a888'], ['BARBER', '#9aa8b0']];
    S.forEach(([s, col], i) => { const b = A.falseFront({ w: 7, h: 6 + hash(i, 4) * 2, d: 8, color: col, signTxt: s, seed: i + 30, lit: 0.6 }); b.position.set(-34 + i * 9.5, 0, 7.2); b.rotation.y = Math.PI; nm.add(b); chimneys.push(V(-34 + i * 9.5, 7.2, 12)); });
    const hosp = A.falseFront({ w: 11, h: 8.6, d: 12, color: '#e8e2d2', trim: '#3a4a6a', signTxt: 'HOSPITAL', signFg: '#c8222a', seed: 50, lit: 0.9 }); hosp.position.set(46, 0, -7.5); hosp.rotation.y = -0.25; nm.add(hosp);
    const ch = A.church(); ch.position.set(-6, 0, -34); ch.rotation.y = 0.2; nm.add(ch);
    for (let i = 0; i < 9; i++) { const p = A.pole(7.4); p.position.set(-40 + i * 11, 0, -3.6); nm.add(p); }
    for (let i = 0; i < 26; i++) { const c = A.logCabin({ w: 5 + hash(i, 1) * 2, d: 4.5, seed: 60 + i, lit: hash(i, 3) > 0.4 }); c.position.set(-70 + (i % 13) * 12 + hash(i, 2) * 4, 0, i < 13 ? -26 - hash(i, 4) * 10 : -44 - hash(i, 5) * 8); c.rotation.y = (hash(i, 6) - 0.5) * 0.6; nm.add(c); if (i % 3 === 0) chimneys.push(c.position.clone().add(V(1.5, 4.8, -1))); }
    const sea = mesh(new THREE.PlaneGeometry(1600, 600), K.std('#ffffff', { map: A.iceTex({ seed: 9, repeat: 40 }) }), { cast: false }); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.005, 330); nm.add(sea);
    A.drifts(nm, Array.from({ length: 30 }, (_, i) => [-42 + i * 3, (i % 2 ? -4.2 : 4.4) + hash(i, 1) * 0.4, 1.4 + hash(i, 2), 0.7, 0.45, hash(i, 3)]), { seed: 4 });
    A.snowHills(nm, { seed: 5, n: 16, dist: 300, arc: Math.PI * 1.2, center: 0, h: [30, 80] });
  }

  // ================================================================ the hospital room
  const cl = G.clinic;
  const lampPos = W3('clinic', -2.3, 1.28, -2.2), stovePos = W3('clinic', 2.75, 0.5, -1.6);
  const clinicWin = { m: null };
  {
    const floor = mesh(new THREE.PlaneGeometry(9, 8), toonMat('#ffffff', { map: P.parquetTex([3, 3]) }), { cast: false }); floor.rotation.x = -Math.PI / 2; cl.add(floor);
    const wall = toonMat('#ffffff', { map: P.wallpaperTex('#c8d0c0', '#b0b8a6', [4, 2]) });
    cl.add(box(9, 3.6, 0.2, wall, 0, 1.8, -3.1, 0.014)); cl.add(box(0.2, 3.6, 8, wall, -3.8, 1.8, 0, 0.014)); cl.add(box(0.2, 3.6, 8, wall, 3.8, 1.8, 0, 0.014));
    cl.add(box(9, 0.3, 0.1, '#6a4a2a', 0, 0.15, -2.98, 0.006));
    // the window: night outside, frost in the corners
    const winTex = canvasTex(256, 320, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2a5a'); g.addColorStop(1, '#4a5a8a'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(hash(i, 1) * W, hash(i, 2) * H, 1 + hash(i, 3) * 2, 0, 7); c.fill(); } const fr = c.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.75); fr.addColorStop(0, 'rgba(230,245,255,0)'); fr.addColorStop(1, 'rgba(230,245,255,0.85)'); c.fillStyle = fr; c.fillRect(0, 0, W, H); });
    const win = mesh(new THREE.PlaneGeometry(1.3, 1.6), new THREE.MeshBasicMaterial({ map: winTex }), { cast: false }); win.position.set(1.6, 1.9, -2.99); cl.add(win); clinicWin.m = win;
    for (const [w, h, x, y] of [[1.5, 0.1, 0, 0.82], [1.5, 0.1, 0, -0.82], [0.1, 1.7, 0.7, 0], [0.1, 1.7, -0.7, 0], [0.06, 1.6, 0, 0], [1.3, 0.06, 0, 0]]) cl.add(box(w, h, 0.08, '#f0ece0', 1.6 + x, 1.9 + y, -2.95, 0.005));
    // an iron bed with a quilt and a pillow
    const bed = new THREE.Group(); bed.position.set(-0.8, 0, -1.6); cl.add(bed);
    bed.add(box(2.1, 0.32, 1.1, '#f4f2ea', 0, 0.55, 0, 0.012));
    bed.add(box(1.5, 0.12, 1.16, '#b84a3a', 0.32, 0.74, 0, 0.01));
    bed.add(box(0.5, 0.2, 0.8, '#ffffff', -0.78, 0.8, 0, 0.01));
    for (const x of [-1.08, 1.08]) { bed.add(box(0.06, x < 0 ? 1.3 : 0.9, 1.14, '#3a3a40', x, x < 0 ? 0.65 : 0.45, 0, 0.006)); }
    for (const [x, z] of [[-1.05, -0.52], [-1.05, 0.52], [1.05, -0.52], [1.05, 0.52]]) bed.add(box(0.06, 0.4, 0.06, '#3a3a40', x, 0.2, z, 0.004));
    // bedside table with the oil lamp
    cl.add(box(0.6, 0.75, 0.5, '#7a5432', -2.3, 0.38, -2.2, 0.01));
    const lampG = outline(mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshToonMaterial({ color: '#ffe0a0', emissive: '#ffb850', emissiveIntensity: 1.2, transparent: true, opacity: 0.9 })), 0.006); lampG.position.set(-2.3, 1.02, -2.2); cl.add(lampG);
    cl.add(box(0.2, 0.08, 0.2, '#b8903a', -2.3, 0.8, -2.2, 0.004));
    for (let i = 0; i < 3; i++) { const _m = outline(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 10), toonMat(['#6a8a5a', '#8a5a3a', '#bfe6ff'][i])), 0.004); _m.position.set(-2.1 + i * 0.09, 0.84, -2.05); cl.add(_m); }
    // a wood stove
    cl.add(box(0.7, 0.8, 0.6, '#2a2a2e', 2.75, 0.45, -1.6, 0.012));
    const glow = mesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshBasicMaterial({ color: '#ff8a30', toneMapped: false }), { cast: false }); glow.position.set(2.75, 0.4, -1.29); cl.add(glow);
    { const _m = outline(mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 10), toonMat('#2a2a2e')), 0.008); _m.position.set(2.75, 2.1, -1.7); cl.add(_m); }
    // the calendar: January 1925
    const cal = F.sign(['ENERO', '1925'], 0.6, 0.75, { bg: '#f6f0e0', fg: '#8a1a1a', border: 10, font: '900 120px "DejaVu Serif", serif' }); cal.position.set(-0.4, 2.15, -2.99); cl.add(outline(cal, 0.005));
    const cab2 = box(0.9, 1.8, 0.45, '#e8e4d8', -3.4, 0.9, 0.6, 0.012); cl.add(cab2);
    for (let i = 0; i < 6; i++) { const _m = outline(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 8), toonMat(['#6a3a2a', '#3a6a4a', '#bfe6ff'][i % 3])), 0.004); _m.position.set(-3.15, 1.25 + Math.floor(i / 3) * 0.45, 0.4 + (i % 3) * 0.2); cl.add(_m); }
    cl.add(box(0.5, 0.5, 0.5, '#7a5432', 1.3, 0.25, -0.4, 0.01));
  }

  // ================================================================ the map on a desk
  const mp = G.map;
  const mapPlane = mesh(new THREE.PlaneGeometry(2.4, 3.2), toonMat('#ffffff', { map: mapTex }), { cast: false });
  {
    const desk = mesh(new THREE.PlaneGeometry(8, 8), toonMat('#ffffff', { map: P.parquetTex([2, 2]) }), { cast: false }); desk.rotation.x = -Math.PI / 2; desk.position.y = 0.78; mp.add(desk);
    mapPlane.rotation.x = -Math.PI / 2; mapPlane.position.set(0, 0.8, 0); mp.add(outline(mapPlane, 0.01));
    const lamp = outline(mesh(new THREE.SphereGeometry(0.18, 16, 12), new THREE.MeshToonMaterial({ color: '#ffe0a0', emissive: '#ffb850', emissiveIntensity: 1.2 })), 0.008); lamp.position.set(1.7, 1.2, -1.5); mp.add(lamp);
    mp.add(box(0.3, 0.3, 0.3, '#b8903a', 1.7, 0.95, -1.5, 0.006));
    const pen = box(0.04, 0.04, 0.6, '#2a2a2a', 1.4, 0.82, 0.9, 0.004); pen.rotation.y = 0.6; mp.add(pen);
    const cp = outline(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24), toonMat('#b8903a')), 0.006); cp.position.set(-1.6, 0.83, 1.5); mp.add(cp);
  }

  // ================================================================ the airfield: a biplane frozen solid
  const fd = G.field;
  const plane = A.biplane();
  {
    A.snowField(fd, { seed: 8, repeat: 120, base: '#e6ecf2' });
    plane.group.position.set(0, 0, 0); plane.group.rotation.y = 0.5; fd.add(plane.group);
    const hangar = new THREE.Group(); hangar.add(box(14, 6, 12, '#7a7e86', 0, 3, 0, 0.02)); hangar.add(box(14.4, 0.4, 12.4, '#f4f8fc', 0, 6.2, 0, 0.012)); hangar.add(box(9, 5, 0.2, '#2a2a30', 0, 2.5, 6.05, 0.012));
    hangar.position.set(-6, 0, -16); hangar.rotation.y = 0.3; fd.add(hangar);
    const sock = new THREE.Group(); sock.add(box(0.1, 5, 0.1, '#8a8a8a', 0, 2.5, 0, 0.006)); const cone = outline(mesh(new THREE.ConeGeometry(0.35, 1.6, 12, 1, true), toonMat('#e8622a', { side: THREE.DoubleSide })), 0.008); cone.rotation.z = Math.PI / 2 + 0.1; cone.position.set(0.8, 4.9, 0); sock.add(cone); sock.position.set(10, 0, -8); fd.add(sock);
    A.spruces(fd, Array.from({ length: 30 }, (_, i) => [-50 + i * 4 + hash(i, 1) * 3, -40 - hash(i, 2) * 30, 1.6 + hash(i, 3) * 1.4]), 7);
    A.snowHills(fd, { seed: 9, n: 16, dist: 300, h: [30, 80] });
    A.drifts(fd, [[-3, 2, 2, 1, 0.4], [4, -2, 2.5, 1.2, 0.5], [1, 5, 1.5, 0.8, 0.3]], { seed: 6 });
  }

  // ================================================================ the trail inland: spruce forest, a frozen river and a roadhouse
  const tr = G.trail;
  const roadhouse = A.logCabin({ w: 8, d: 6, seed: 12, signTxt: 'ROADHOUSE' });
  {
    A.snowField(tr, { seed: 11, repeat: 140 });
    const river = mesh(new THREE.PlaneGeometry(800, 24), K.std('#ffffff', { map: A.iceTex({ seed: 4, repeat: 30 }) }), { cast: false }); river.rotation.x = -Math.PI / 2; river.position.set(0, 0.01, -32); tr.add(river);
    K.patch(tr, 600, 3.2, (c, W, H) => { c.fillStyle = '#dfe6ee'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(140,150,170,0.4)'; for (let i = 0; i < 60; i++) c.fillRect(0, H * (0.2 + 0.6 * hash(i, 4)), W, 2); }, { x: 0, z: 0, y: 0.013, res: [1024, 64] });
    const sp = []; for (let i = 0; i < 160; i++) { const x = -150 + hash(i, 1) * 300, z = (i % 2 ? 1 : -1) * (4 + hash(i, 2) * 14); if (z < -18 && z > -46) continue; if (Math.abs(x - 6) < 8 && z < 0 && z > -12) continue; sp.push([x, z, 1.4 + hash(i, 3) * 1.6]); }
    for (let i = 0; i < 70; i++) sp.push([-150 + hash(i, 4) * 300, -50 - hash(i, 5) * 40, 1.6 + hash(i, 6) * 1.6]);
    A.spruces(tr, sp, 3);
    roadhouse.position.set(6, 0, -8); tr.add(roadhouse);
    A.snowHills(tr, { seed: 7, n: 20, dist: 320, h: [40, 110] });
    A.drifts(tr, Array.from({ length: 24 }, (_, i) => [-60 + i * 5, (i % 2 ? 2.4 : -2.4) + hash(i, 1) * 0.5, 1.5 + hash(i, 2), 0.8, 0.35, hash(i, 3)]), { seed: 2 });
  }
  const trailPath = (d) => W3('trail', d, 0, 0.6 * Math.sin(d / 18));
  const riverPath = (d) => W3('trail', d, 0, -32 + 3 * Math.sin(d / 30));

  // ================================================================ Central Park, December 1925
  const pk = G.park;
  const baltoRock = new THREE.Group();
  {
    const grass = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#d8dcd4'; c.fillRect(0, 0, W, H); for (let i = 0; i < 1600; i++) { c.fillStyle = hash(i, 1) > 0.6 ? 'rgba(120,130,90,0.5)' : 'rgba(255,255,255,0.7)'; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 3 + hash(i, 4) * 8, 2 + hash(i, 5) * 4); } }, { repeat: [120, 120] });
    const g = mesh(new THREE.PlaneGeometry(1600, 1600), K.std('#ffffff', { map: grass }), { cast: false }); g.rotation.x = -Math.PI / 2; pk.add(g);
    K.patch(pk, 4, 60, (c, W, H) => { c.fillStyle = '#b8b0a0'; c.fillRect(0, 0, W, H); }, { x: 5.5, z: 0, y: 0.012, res: [64, 512] });
    const rock = mesh(K.blobGeo(1, 33, 3, 0.18), K.std('#7a7670', { flatShading: true })); rock.scale.set(2.4, 1.3, 2.0); rock.position.y = 0.2; baltoRock.add(rock);
    baltoRock.add(bronzeBalto.root); bronzeBalto.root.position.set(0, 1.25, 0.1); bronzeBalto.root.rotation.y = 0.35;
    const plq = F.sign(['BALTO'], 0.8, 0.3, { bg: '#b8903a', fg: '#3a2a10', border: 10, font: '900 120px "DejaVu Serif", serif' }); plq.position.set(0.3, 0.5, 2.18); plq.rotation.x = -0.25; baltoRock.add(outline(plq, 0.004));
    pk.add(baltoRock);
    for (let i = 0; i < 26; i++) { const t = WR.deadTree(i + 9, 1.4 + hash(i, 1) * 0.8); const a = hash(i, 2) * 6.28, r = 9 + hash(i, 3) * 26; t.position.set(Math.cos(a) * r, 0, -Math.abs(Math.sin(a)) * r - 3); pk.add(t); }
    for (let i = 0; i < 4; i++) { const l = P.gasLamp(); l.position.set(4.2, 0, -10 + i * 7); pk.add(l); }
    for (let i = 0; i < 2; i++) { const b = WR.bench('#2a3a2a'); b.position.set(-5.5 + i * 11, 0, 5.5); b.rotation.y = Math.PI + (i ? 0.3 : -0.3); pk.add(b); }
    for (let i = 0; i < 9; i++) { const t = A.nyTower({ w: 14 + hash(i, 1) * 10, h: 40 + hash(i, 2) * 50, d: 14, color: ['#a8826a', '#b8a890', '#8a6a5a', '#c8b8a0'][i % 4], seed: i + 3, lit: 0.15 }); t.position.set(-90 + i * 24, 0, -110 - hash(i, 3) * 30); pk.add(t); }
  }

  // ================================================================ Seward Park, New York, 2001
  const sw = G.seward;
  const togoRock = new THREE.Group();
  {
    const tiles = canvasTex(256, 256, (c, W, H) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.fillStyle = (i + j) % 2 ? '#c8503a' : '#3a8a5a'; c.fillRect(i * 64, j * 64, 64, 64); c.strokeStyle = 'rgba(0,0,0,0.2)'; c.strokeRect(i * 64, j * 64, 64, 64); } }, { repeat: [10, 10] });
    const grass = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#6a9a48'; c.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { c.fillStyle = hash(i, 1) > 0.5 ? '#5a8a3e' : '#7aaa52'; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 2, 5); } }, { repeat: [200, 200] });
    const g = mesh(new THREE.PlaneGeometry(1600, 1600), K.std('#ffffff', { map: grass }), { cast: false }); g.rotation.x = -Math.PI / 2; sw.add(g);
    const pl = mesh(new THREE.PlaneGeometry(24, 20), toonMat('#ffffff', { map: tiles }), { cast: false }); pl.rotation.x = -Math.PI / 2; pl.position.y = 0.012; sw.add(pl);
    const rock = mesh(K.blobGeo(1, 44, 3, 0.2), K.std('#8a8478', { flatShading: true })); rock.scale.set(2.0, 1.1, 1.7); rock.position.y = 0.15; togoRock.add(rock);
    togoRock.add(bronzeTogo.root); bronzeTogo.root.position.set(0, 1.0, 0); bronzeTogo.root.rotation.y = 0.5;
    const plq = F.sign(['TOGO'], 0.8, 0.3, { bg: '#b8903a', fg: '#3a2a10', border: 10, font: '900 120px "DejaVu Serif", serif' }); plq.position.set(0.4, 0.45, 1.82); plq.rotation.x = -0.25; togoRock.add(outline(plq, 0.004)); togoRock.userData.plaque = plq;
    sw.add(togoRock);
    // playground: a slide, swings, a fence, autumn trees and brick tenements
    const slide = new THREE.Group(); slide.add(box(1.2, 0.1, 1.2, '#e8c040', 0, 2.0, 0, 0.01)); for (const [x, z] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) slide.add(box(0.1, 2.0, 0.1, '#2a6ac8', x, 1.0, z, 0.006)); const ch = box(0.8, 0.06, 3.0, '#e8322a', 0, 1.0, 1.9, 0.01); ch.rotation.x = 0.6; slide.add(ch); slide.position.set(-6, 0, -4); sw.add(slide);
    const sws = new THREE.Group(); sws.add(box(3.6, 0.12, 0.12, '#2a6ac8', 0, 2.4, 0, 0.008)); for (const x of [-1.7, 1.7]) for (const z of [-0.6, 0.6]) { const l = box(0.1, 2.5, 0.1, '#2a6ac8', x, 1.2, z * 0.5, 0.006); l.rotation.x = z * 0.4; sws.add(l); } for (const x of [-0.7, 0.7]) { sws.add(box(0.03, 1.8, 0.03, '#3a3a3a', x - 0.2, 1.5, 0, 0.003)); sws.add(box(0.03, 1.8, 0.03, '#3a3a3a', x + 0.2, 1.5, 0, 0.003)); sws.add(box(0.5, 0.06, 0.2, '#2a2a2a', x, 0.6, 0, 0.005)); } sws.position.set(6.5, 0, -5); sw.add(sws);
    WR.railing(sw, [[-12, -10], [12, -10], [12, 10]], { h: 1.1, color: '#2a4a2a' });
    for (let i = 0; i < 14; i++) { const tg = new THREE.Group(); tg.add(box(0.3, 3, 0.3, '#5a4030', 0, 1.5, 0, 0.008)); const crown = mesh(K.blobGeo(1, i + 4, 2, 0.25), K.std(['#e8a030', '#c8602a', '#7a9a3a', '#d8b840'][i % 4], { flatShading: true })); crown.scale.set(2.2, 2.0, 2.2); crown.position.y = 4.2; tg.add(crown); tg.position.set(-20 + (i % 7) * 7 + hash(i, 1) * 2, 0, i < 7 ? -14 - hash(i, 2) * 4 : 14 + hash(i, 3) * 3); sw.add(tg); }
    for (let i = 0; i < 8; i++) { const t = A.nyTower({ w: 12 + hash(i, 1) * 6, h: 16 + hash(i, 2) * 8, d: 12, color: ['#9a5a42', '#8a4a3a', '#aa6a4a', '#7a4a3a'][i % 4], seed: i + 20, lit: 0.05, tank: i % 2 === 0 }); t.position.set(-56 + i * 16, 0, -40 - hash(i, 3) * 8); sw.add(t); }
    for (let i = 0; i < 2; i++) { const b = WR.bench('#2a4a2a'); b.position.set(-3 + i * 7, 0, 7.5); b.rotation.y = Math.PI; sw.add(b); }
  }

  // ================================================================ New York at night, for the newspapers
  const nw = G.news;
  {
    const street = mesh(new THREE.PlaneGeometry(400, 400), toonMat('#2a2624'), { cast: false }); street.rotation.x = -Math.PI / 2; nw.add(street);
    K.patch(nw, 200, 5, (c, W, H) => { c.fillStyle = '#5a5450'; c.fillRect(0, 0, W, H); }, { x: 0, z: -3, y: 0.01, res: [256, 32] });
    for (let i = 0; i < 12; i++) { const t = A.nyTower({ w: 12 + hash(i, 1) * 8, h: 30 + hash(i, 2) * 60, d: 12, color: ['#6a4a3a', '#7a6a5a', '#5a4a40', '#8a7a68'][i % 4], seed: i + 40, lit: 0.45 }); t.position.set(-70 + i * 13, 0, -14 - hash(i, 3) * 20); nw.add(t); }
    for (let i = 0; i < 5; i++) { const l = P.gasLamp(); l.position.set(-12 + i * 6, 0, -5.2); nw.add(l); }
    const stand = F.newsstand ? F.newsstand([PAPERS[0], PAPERS[1], PAPERS[2]]) : null; if (stand) { stand.position.set(2.4, 0, -3.2); stand.rotation.y = -0.3; nw.add(stand); }
  }

  // ---------------------------------------------------------------- helpers: people, dogs, props, teams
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
    if (o.lean) c.torso.rotation.x += o.lean;
    if (o.sit) sitDown(c, o.sit);
    if (o.kneel) kneel(c, o.kneel);
    const blink = o.expr === 'happy' ? 0 : (o.blink ?? blinkAt(t + c.seed * 1.7));
    const look = o.look || [0, 0], mouth = o.mouth || 0;
    const key = `${o.expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
    if (c._fk !== key) { c.drawFace({ expr: o.expr || 'neutral', mouth, blink, look }); c._fk = key; }
    return c;
  }
  for (const p of people) p.root.userData.s0 = p.root.scale.x;
  function sitDown(c, k) { c.root.position.y -= 0.14 * k; for (const L of c.legs) { L.pivot.rotation.x = -1.5 * k; L.knee.rotation.x = 1.5 * k; } }
  function kneel(c, k) { c.root.position.y -= 0.27 * k; for (const L of c.legs) { L.pivot.rotation.x = 0.05 * k; L.knee.rotation.x = 1.55 * k; } }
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
  const headW = (c) => { c.root.updateMatrixWorld(true); return c.head.getWorldPosition(V(0, 0, 0)); };
  const place = (p, pos, yaw = 0, o = {}) => { p.visible = true; p.position.copy(pos); p.rotation.set(o.rx || 0, yaw + (o.ry || 0), o.rz || 0); if (o.s) p.scale.setScalar(o.s); return p; };
  function dog(d, t, set, x, z, o = {}) { return dogW(d, t, W3(set, x, o.y || 0, z), o.face ? yawTo(x, z, o.face[0], o.face[1]) : (o.yaw || 0), o); }
  function dogW(d, t, pos, yaw, o = {}) {
    show(d.root);
    d.root.position.copy(pos); d.root.rotation.set(o.pitch || 0, yaw, o.roll || 0);
    d.root.scale.setScalar(o.size || d.size);
    d.update(t, { blink: o.expr === 'sleep' || o.expr === 'howl' ? 0 : blinkAt(t * 1.1 + d.seed), ...o });
    return d;
  }
  // a dog's breath in the cold: small puffs from the muzzle every half second
  function puffBreath(d, t, k = 1) {
    const m = d.nosePos(), f = fwd(d.root);
    for (let j = 0; j < 3; j++) { const a = ((t * 1.7 + d.seed * 0.37 + j / 3) % 1); if (a > 0.7) continue; breathL.push({ x: m.x + f.x * (0.08 + a * 0.5), y: m.y - 0.02 + a * 0.18, z: m.z + f.z * (0.08 + a * 0.5), s: (0.035 + a * 0.12) * k * d.root.scale.x, r: j + d.seed }); }
  }
  // snow thrown up behind running paws and the sled runners
  function kickUp(pos, f, t, seed, k = 1, n = 3) {
    for (let j = 0; j < n; j++) { const a = ((t * 2.6 + seed * 0.21 + j / n) % 1); kickL.push({ x: pos.x - f.x * (0.2 + a * 1.1) + (hash(j, seed) - 0.5) * 0.4, y: 0.04 + a * 0.35, z: pos.z - f.z * (0.2 + a * 1.1) + (hash(j, seed + 1) - 0.5) * 0.4, s: (0.05 + a * 0.22) * k * (1 - a * 0.4), r: j + seed }); }
  }
  function chimney(p, t, n = 6, s = 0.6) { for (let i = 0; i < n; i++) { const a = ((t * 0.25 + i / n) % 1); smokeL.push({ x: p.x + a * 2.5 + Math.sin(t + i) * 0.3, y: p.y + a * 5, z: p.z + a * 0.5, s: s * (0.4 + a * 1.4), r: i }); } }
  // a dog team: the lead dog in front, pairs behind on the gangline, then the sled with its driver on the runners.
  // path(d) gives the trail point at distance d; s is the sled's distance along it.
  const OFF = [6.5, 5.45, 5.45, 4.4, 4.4, 3.35, 3.35, 2.3, 2.3], LAT = [0, -0.34, 0.34, -0.34, 0.34, -0.34, 0.34, -0.34, 0.34];
  const S = {};
  function team(t, { path, s, dogs, sled = sled1, driver = sep, o = {}, load = true, n = dogs.length, lite = false }) {
    const dir = (d) => path(d + 0.25).sub(path(d - 0.25)).normalize();
    const spd = o.speed ?? 14;
    const pos = [];
    for (let i = 0; i < n; i++) {
      const d = s + OFF[i], p = path(d), f = dir(d), left = V(f.z, 0, -f.x);
      const q = p.clone().addScaledVector(left, LAT[i] * (dogs[i].size / 0.95));
      const yaw = Math.atan2(f.x, f.z);
      const lead = i === 0;
      dogW(dogs[i], t, q, yaw, { run: o.run ?? 1, walk: o.walk || 0, harness: 1, pull: o.pull ?? 0.5, speed: spd + hash(i, 7) * 1.5, expr: lead ? (o.leadExpr || o.expr || 'determined') : (o.expr || 'determined'), frost: o.frost, look: lead ? o.leadLook : [0, 0], ears: lead ? o.leadEars : undefined, pant: o.pant ?? (lead ? 0 : 0.6), lie: o.lie || 0, sit: o.sit || 0 });
      pos.push({ p: q, f, d });
      if ((o.run ?? 1) > 0.3 && !lite) kickUp(q, f, t, 7 + i * 3, o.kick ?? 1, 2);
      if (o.breath && !lite) puffBreath(dogs[i], t, 0.8);
    }
    S.lead = pos[0].p.clone(); S.leadF = pos[0].f.clone();
    // the sled, bumping along
    const sp = path(s), sf = dir(s), syaw = Math.atan2(sf.x, sf.z);
    show(sled.group); sled.group.position.copy(sp).add(V(0, 0.015 * Math.abs(Math.sin(t * 9)), 0)); sled.group.rotation.set(0.01 * Math.sin(t * 7), syaw, 0.025 * Math.sin(t * 5.3));
    sled.group.updateMatrixWorld(true);
    S.sled = sp.clone(); S.sledF = sf.clone(); S.sledYaw = syaw;
    if (load) { bundle.visible = true; sled.load.updateMatrixWorld(true); sled.load.getWorldPosition(bundle.position); bundle.rotation.set(0, syaw, 0); bundle.position.y += 0.02; }
    if ((o.run ?? 1) > 0.3 && !lite) kickUp(sp.clone().addScaledVector(sf, -1.0), sf, t, 99, 1.3 * (o.kick ?? 1), 4);
    // the driver on the runner tails, hands on the handlebar
    if (driver) {
      const back = sp.clone().addScaledVector(sf, -1.2);
      guy(driver, t, 'ice', 0, 0, { yaw: syaw, pose: 'hold', expr: o.driverExpr || 'neutral', look: o.driverLook || [0, 0], lean: 0.12 });
      driver.root.position.copy(back).add(V(0, 0.08, 0));
      if (o.kickStep) { const k = Math.max(0, Math.sin(t * 6)); driver.legs[0].pivot.rotation.x = -0.6 * k; driver.legs[0].knee.rotation.x = 0.5 * k; }
      reach(driver, -1, sled.group.localToWorld(V(-0.26, 1.02, -1.2))); reach(driver, 1, sled.group.localToWorld(V(0.26, 1.02, -1.2)));
      S.driver = driver;
    }
    // the gangline down the middle and a tug line from each dog
    const gy = 0.42;
    const front = sled.group.localToWorld(V(0, 0.42, 1.42));
    let prev = front;
    const pairs = [7, 5, 3, 1].filter((i) => i < n);
    for (const i of pairs) { const g = path(s + OFF[i] - 0.62).add(V(0, gy, 0)); rope(prev, g); prev = g; }
    if (n > 0) { const ld = dogs[0].tugPos(); rope(prev, ld); }
    for (let i = 1; i < n; i++) { const g = path(s + OFF[i] - 0.62).add(V(0, gy, 0)); rope(dogs[i].tugPos(), g, 0.01); }
    return pos;
  }
  const PACK6 = (lead) => [lead, ...packs.slice(0, 8)];

  // ---------------------------------------------------------------- sets
  const sunOn = (v) => { sunDisk.visible = v; sunCore.visible = v; };
  const nightSky = (a = '#060a1c', b = '#14203e', c = '#2a3a5e') => () => { sky.visible = true; sky.setColors(a, b, c); stars.visible = true; moon.visible = true; moonGlow.visible = true; aurora.visible = false; sunOn(false); };
  const daySky = (a, b, c) => () => { sky.visible = true; sky.setColors(a, b, c); stars.visible = false; moon.visible = false; moonGlow.visible = false; aurora.visible = false; sunOn(false); };
  const indoor = () => { sky.visible = false; stars.visible = false; moon.visible = false; moonGlow.visible = false; aurora.visible = false; sunOn(false); };
  const blizzEnv = { fog: ['#2a3a58', 10, 120], hemi: ['#8a9ad0', '#2a3048', 0.95], sun: ['#b8c8ff', 1.5, [-10, 14, -6]], fill: ['#7a8ac0', 0.55, [6, 4, 12]], rim: ['#d0dcff', 1.2, [-8, 6, -14]], exposure: 1.14, sat: 0.95, warm: 0.82, vig: 0.5, bloom: 0.45 };
  const sets = {
    ice: { group: ice, env: blizzEnv, apply: nightSky('#0a1028', '#1e2c4e', '#34466a') },
    iceDark: { group: ice, env: { ...blizzEnv, fog: ['#141e34', 6, 70], hemi: ['#6a7ab0', '#1a2034', 0.75], sun: ['#a8b8ff', 1.0, [-10, 14, -6]], exposure: 1.1, vig: 0.62 }, apply: nightSky('#04060e', '#0e1426', '#1e2842') },
    iceWide: { group: ice, env: { ...blizzEnv, fog: ['#2a3a58', 30, 260] }, apply: nightSky('#0a1028', '#1e2c4e', '#34466a') },
    iceDawn: { group: ice, env: { fog: ['#f0c4b0', 50, 520], hemi: ['#ffe4d4', '#8a7aa0', 1.15], sun: ['#ffb070', 2.7, [30, 5, 3]], fill: ['#a8b8ff', 0.6, [-8, 6, 10]], rim: ['#ffc090', 1.4, [20, 6, -10]], exposure: 1.06, sat: 1.06, warm: 1.04, vig: 0.3, bloom: 0.6, shadows: true }, apply: () => { daySky('#34408a', '#e49aa0', '#ffd28a')(); sunOn(true); } },
    shore: { group: sh, env: { ...blizzEnv, fog: ['#2a3a58', 16, 200] }, apply: nightSky('#0a1028', '#1e2c4e', '#34466a') },
    kennel: { group: kn, env: { fog: ['#e4ecf4', 60, 600], hemi: ['#f2f6ff', '#a8b4c8', 1.15], sun: ['#fff0d8', 2.5, [14, 7, 10]], fill: ['#dce8ff', 0.8, [-8, 6, 14]], rim: ['#fff0d8', 0.7, [-10, 8, -14]], exposure: 1.03, sat: 1.12, warm: 1.03, vig: 0.26 }, apply: daySky('#4a7ec8', '#b8d0e8', '#f4ecdc') },
    kennelDusk: { group: kn, env: { fog: ['#c8a8b8', 40, 420], hemi: ['#f0d8e0', '#6a6a8a', 1.0], sun: ['#ff9a6a', 2.0, [-16, 4, -6]], fill: ['#8a9ad8', 0.7, [6, 5, 14]], rim: ['#ffb080', 1.3, [-12, 5, -12]], exposure: 1.05, sat: 1.14, warm: 1.12, vig: 0.38, bloom: 0.5 }, apply: daySky('#2a3070', '#b87a9a', '#ffb07a') },
    kennelNight: { group: kn, env: { fog: ['#101a30', 20, 260], hemi: ['#6a7ab0', '#1a2030', 0.8], sun: ['#a8c0ff', 1.1, [-8, 12, -10]], fill: ['#4aff9a', 0.25, [0, 8, -14]], rim: ['#8ab0ff', 0.8, [-6, 5, -12]], exposure: 1.1, sat: 1.05, warm: 0.9, vig: 0.55, bloom: 0.6 }, apply: () => { nightSky('#040814', '#0c1630', '#1a2a4a')(); aurora.visible = true; } },
    nome: { group: nm, env: { fog: ['#5a5a7e', 40, 420], hemi: ['#a8a8d8', '#3a3448', 0.95], sun: ['#ffb080', 1.3, [-14, 4, 12]], fill: ['#8a9ad8', 0.6, [6, 6, 14]], rim: ['#ffb070', 1.0, [14, 6, -10]], exposure: 1.08, sat: 1.1, warm: 1.02, vig: 0.4, bloom: 0.55 }, apply: daySky('#1a2456', '#6a5a8e', '#f0a070') },
    nomeNight: { group: nm, env: { fog: ['#1a2440', 30, 300], hemi: ['#6a7ab0', '#1a1a2a', 0.75], sun: ['#a8b8ff', 0.8, [-8, 12, 6]], fill: ['#ffc890', 0.35, [3, 3, 8]], rim: ['#8aa8ff', 0.8, [-4, 6, -8]], exposure: 1.1, sat: 1.1, warm: 1.0, vig: 0.5, bloom: 0.75 }, apply: nightSky('#050a1c', '#121c3a', '#26345a') },
    nomeDawn: { group: nm, env: { fog: ['#e8c8c0', 50, 500], hemi: ['#ffe8e0', '#7a6a8a', 1.1], sun: ['#ffc090', 2.4, [10, 5, 14]], fill: ['#a8b8f0', 0.7, [-6, 6, 14]], rim: ['#ffd0a0', 1.1, [-14, 6, -10]], exposure: 1.05, sat: 1.12, warm: 1.1, vig: 0.3, bloom: 0.45 }, apply: daySky('#5a6ab0', '#f0b0b0', '#ffe0b0') },
    clinic: { group: cl, env: { fog: ['#2a2018', 12, 40], bg: '#1a1410', hemi: ['#ffe0c0', '#4a3424', 0.75], sun: ['#ffd8a0', 0.7, [-4, 8, 6]], fill: ['#ffc880', 0.7, [3, 3, 6]], rim: ['#a8c0ff', 0.5, [2, 4, -6]], exposure: 1.12, sat: 1.08, warm: 1.12, vig: 0.5, bloom: 0.5, shadows: false }, apply: indoor },
    clinicDay: { group: cl, env: { fog: ['#3a3028', 12, 40], bg: '#1a1410', hemi: ['#fff0dc', '#6a5434', 1.0], sun: ['#ffe0b0', 1.4, [2, 6, -8]], fill: ['#ffd8a0', 0.8, [3, 3, 6]], rim: ['#ffe8c0', 0.8, [2, 4, -6]], exposure: 1.1, sat: 1.12, warm: 1.12, vig: 0.4, bloom: 0.5, shadows: false }, apply: indoor },
    map: { group: mp, env: { fog: ['#1a1410', 8, 30], bg: '#1a1410', hemi: ['#ffe8c8', '#4a3424', 0.9], sun: ['#ffd8a0', 1.6, [4, 10, -4]], fill: ['#ffc880', 0.6, [-3, 3, 6]], rim: ['#ffe0b0', 0.4, [2, 4, -6]], exposure: 1.06, sat: 1.06, warm: 1.12, vig: 0.55, bloom: 0.4 }, apply: indoor },
    field: { group: fd, env: { fog: ['#c4ccd8', 25, 260], hemi: ['#e8eef8', '#8a94a4', 1.1], sun: ['#e8eef8', 1.3, [-6, 14, 8]], fill: ['#d8e0ec', 0.7, [8, 5, 12]], rim: ['#ffffff', 0.5, [-8, 6, -12]], exposure: 1.05, sat: 0.92, warm: 0.92, vig: 0.38 }, apply: daySky('#7a8aa0', '#a8b4c4', '#c8d0dc') },
    trail: { group: tr, env: { fog: ['#dfe8f2', 50, 520], hemi: ['#f2f6ff', '#a8b4c8', 1.15], sun: ['#fff4e0', 2.5, [12, 9, 10]], fill: ['#dce8ff', 0.8, [-8, 6, 14]], rim: ['#fff0d8', 0.7, [-10, 8, -14]], exposure: 1.03, sat: 1.12, warm: 1.02, vig: 0.26 }, apply: daySky('#3f78cc', '#acc8e8', '#f2ecdc') },
    trailDusk: { group: tr, env: { fog: ['#d8a8a0', 50, 460], hemi: ['#ffd8c8', '#5a5a7a', 1.0], sun: ['#ff9050', 2.6, [30, 4, -6]], fill: ['#8a9ad8', 0.6, [-6, 5, 14]], rim: ['#ffa060', 1.4, [20, 5, -12]], exposure: 1.05, sat: 1.18, warm: 1.16, vig: 0.36, bloom: 0.6 }, apply: () => { daySky('#2a2a6a', '#d0708a', '#ffb060')(); sunOn(true); } },
    trailNight: { group: tr, env: { ...blizzEnv, fog: ['#1e2a44', 8, 90] }, apply: nightSky('#060a18', '#121c34', '#202e4c') },
    roadNight: { group: tr, env: { fog: ['#182238', 20, 160], hemi: ['#6a7ab0', '#1a1a2a', 0.75], sun: ['#a8b8ff', 0.9, [-8, 12, 6]], fill: ['#ffb870', 0.5, [2, 3, 8]], rim: ['#8aa8ff', 0.8, [-4, 6, -8]], exposure: 1.12, sat: 1.08, warm: 1.0, vig: 0.5, bloom: 0.7 }, apply: nightSky('#050a1c', '#121c3a', '#26345a') },
    park: { group: pk, env: { fog: ['#d8d4cc', 50, 420], hemi: ['#f0f0f8', '#8a8478', 1.1], sun: ['#ffe0b8', 2.3, [-10, 8, 12]], fill: ['#dce4f0', 0.8, [8, 6, 14]], rim: ['#ffe8c8', 0.7, [10, 8, -14]], exposure: 1.04, sat: 0.98, warm: 1.1, vig: 0.34 }, apply: daySky('#7a96c0', '#c8d0d8', '#f0e4d0') },
    parkNight: { group: pk, env: { fog: ['#1a2036', 25, 260], hemi: ['#7a84b0', '#2a2430', 0.8], sun: ['#ffd8a0', 0.9, [8, 10, 10]], fill: ['#ffc880', 0.6, [2, 4, 8]], rim: ['#a8b8ff', 1.0, [-6, 6, -10]], exposure: 1.1, sat: 1.05, warm: 1.08, vig: 0.5, bloom: 0.8 }, apply: nightSky('#060a1a', '#141c36', '#2a3050') },
    seward: { group: sw, env: { fog: ['#e0ecf8', 60, 520], hemi: ['#f4f8ff', '#7a8a5a', 1.15], sun: ['#fff4e0', 2.8, [10, 14, 10]], fill: ['#e8f0ff', 0.8, [-8, 6, 14]], rim: ['#fff0d8', 0.7, [-10, 8, -14]], exposure: 1.04, sat: 1.16, warm: 1.04, vig: 0.24 }, apply: daySky('#2f74d6', '#9cc8ee', '#eef2f0') },
    news: { group: nw, env: { fog: ['#1a1410', 30, 180], bg: '#1a1410', hemi: ['#a89880', '#2a2018', 0.8], sun: ['#ffd8a0', 1.2, [6, 10, 10]], fill: ['#ffc880', 0.6, [-4, 3, 8]], rim: ['#ffe0b0', 0.8, [-6, 6, -10]], exposure: 1.1, sat: 0.85, warm: 1.15, vig: 0.55, bloom: 0.7 }, apply: nightSky('#0a0806', '#1a1410', '#2a2018') },
  };

  // ---------------------------------------------------------------- shots
  // the hook: one continuous run across the ice, sled distance along the trail at global time t
  const hookS = (t) => -6.4 + 5.0 * t;
  const iceRun = (c, s, o = {}) => team(c.t, { path: icePath, s, dogs: PACK6(togo), o: { frost: 1, breath: true, ...o } });
  const shots = {
    // 0.00-2.03 "Corres sobre un mar helado,": low on the ice, the team charges at us out of the blizzard (a zoom that widens as they arrive)
    hook: {
      set: 'ice', dof: 0, hand: 0.03, cap: 0.86,
      cam: (c) => { const L = S.lead; return { pos: at('ice', 10.5, 0.32 + 0.1 * c.u, 1.5), look: [Math.min(L.x - 0.5, 8.6), 0.55, L.z - 0.2], fov: lerp(30, 48, sstep(0, 0.8, c.u)) }; },
      act(c) { iceRun(c, hookS(c.t), { leadExpr: 'determined', leadEars: 0.3 }); blizzard(c.t, { op: 0.6 }); c.shake = 0.012 + 0.03 * sstep(0.7, 1, c.u); },
    },
    // 2.03-4.67 "de noche, en plena ventisca...": ahead of the team, looking back along it; the camera rises into the storm
    hook1b: {
      set: 'ice', dof: 0.0006, hand: 0.025, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, k = sstep(0, 1, c.u); return { pos: [L.x + f.x * 3.6 - 2.6, lerp(1.3, 4.6, k), L.z + 2.9], look: [L.x - 3.2, 0.5, L.z], fov: 44 }; },
      act(c) { iceRun(c, hookS(c.t)); blizzard(c.t, { op: 0.55 }); },
    },
    // 4.67-5.99 "y en el trineo que arrastras": over the driver's shoulder, down the gangline to the dogs
    hook2: {
      set: 'ice', dof: 0.0008, hand: 0.03,
      cam: (c) => { const Sd = S.sled, f = S.sledF; return { pos: [Sd.x - f.x * 3.2, lerp(2.4, 2.0, c.u), Sd.z - f.z * 3.2 + 1.6], look: [Sd.x + f.x * 2.6, 0.6, Sd.z + f.z * 2.6], fov: 46 }; },
      focus: () => S.sled.clone().add(V(0, 0.6, 0)),
      act(c) { iceRun(c, hookS(c.t), { driverExpr: 'angry', driverLook: [0, 0.3] }); blizzard(c.t, { op: 0.5 }); },
    },
    // 5.99-7.95 "viaja la medicina que puede salvar": the serum, lashed in the sled, seen from the side and above
    box: {
      set: 'ice', dof: 0.003, hand: 0.02, cap: 0.84,
      cam: (c) => { bundle.updateMatrixWorld(true); return { pos: bundle.localToWorld(V(1.15, lerp(1.2, 0.95, c.u), lerp(0.5, 0.15, c.u))).toArray(), look: bundle.localToWorld(V(0, 0.2, 0.13)).toArray(), fov: 40 }; },
      focus: () => bundle.position.clone(),
      act(c) { iceRun(c, hookS(c.t)); blizzard(c.t, { op: 0.45, len: 0.35 }); c.shake = 0.01; },
    },
    // 7.95-9.51 "a un pueblo entero.": Nome at night, every window lit, smoke rising: the camera pulls up over the roofs
    town: {
      set: 'nomeNight', dof: 0, hand: 0.01,
      cam: { pos: at('nome', 14, 4.5, 16), to: at('nome', 22, 16, 34), look: at('nome', 0, 3, -8), lookTo: at('nome', -2, 2, -12), fov: 46, ease: 'out' },
      act(c) { for (const p of chimneys) chimney(W3('nome', p.x, p.y, p.z), c.t, 4, 0.6); snow(W3('nome', 8, 0, 10), c.t, { box: 30, h: 16, size: 0.08 });
        guy(folk[0], c.t, 'nome', 2, 1.5, { yaw: 1.2, walk: 1, expr: 'neutral' }); guy(folk[3], c.t, 'nome', 3.2, 1.0, { yaw: 1.2, walk: 1, expr: 'sad' }); folk[0].root.position.x += c.s * 0.8; folk[3].root.position.x += c.s * 0.8; },
    },
    // 9.51-10.70 "Eres Togo...": beside the lead dog, his frosted face in the wind; he glances at us
    reveal: {
      set: 'ice', dof: 0.002, hand: 0.02, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, left = V(f.z, 0, -f.x), H = togo.headPos(); const p = L.clone().addScaledVector(f, lerp(1.95, 1.65, c.u)).addScaledVector(left, 0.62); return { pos: [p.x, 0.66, p.z], look: H.clone().add(V(0, -0.03, 0)).toArray(), fov: 40 }; },
      focus: () => togo.headPos(),
      act(c) { iceRun(c, hookS(c.t), { leadExpr: 'determined', leadLook: [0.35 * sstep(0.25, 0.6, c.u), 0.05], breath: false }); blizzard(c.t, { op: 0.5, len: 0.4 }); },
    },
    // 10.70-12.55 "y tienes doce años.": he turns his grey muzzle to us; the young dogs pant behind him
    age: {
      set: 'ice', dof: 0.0016, hand: 0.02, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, left = V(f.z, 0, -f.x), H = togo.headPos(); const p = L.clone().addScaledVector(f, lerp(2.0, 2.6, c.u)).addScaledVector(left, -0.75); return { pos: [p.x, lerp(0.72, 0.9, c.u), p.z], look: H.clone().addScaledVector(f, -0.35).add(V(0, -0.02, 0)).toArray(), fov: 42 }; },
      focus: () => togo.headPos(),
      act(c) { const k = sstep(0.22, 0.4, c.u); iceRun(c, hookS(c.t), { leadExpr: c.u > 0.25 ? 'alert' : 'determined', leadLook: [-0.45 * k, 0.1 * k], breath: false }); blizzard(c.t, { op: 0.45 }); },
    },

    // 12.55-15.11 "De cachorro, nadie daba nada por ti:": the runt of the litter trots up to us and tumbles; behind, the men shrug
    puppy: {
      set: 'kennel', dof: 0.0012, cap: 0.9,
      cam: (c) => ({ pos: at('kennel', 4.85, lerp(0.42, 0.5, c.u), lerp(0.1, -0.25, c.u)), look: at('kennel', 4.88, 0.82, -3.0), fov: 46 }),
      focus: (c) => c.u < 0.5 ? pup.headPos() : W3('kennel', 4.95, 1.2, -4.2),
      act(c) {
        dog(litter[0], c.t, 'kennel', 3.95 + 0.3 * Math.sin(c.t * 1.3), -3.0, { yaw: 1.2 + 0.4 * Math.sin(c.t), walk: 1, expr: 'happy', speed: 9 });
        dog(litter[1], c.t, 'kennel', 5.85, -2.75, { face: [4.9, -1.9], expr: 'happy', paw: 0.6 });
        dog(litter[2], c.t, 'kennel', 5.5, -3.4, { yaw: -0.6, sit: 1, expr: 'happy' });
        const fall = pulse(c.u, 0.18, 0.5), walkIn = sstep(0, 0.18, c.u);
        dog(pup, c.t, 'kennel', 4.85, lerp(-2.95, -2.5, walkIn), { yaw: 0.1 + 0.25 * Math.sin(c.t * 3), walk: c.u < 0.18 ? 1 : 0, roll: 0.95 * fall, expr: fall > 0.5 ? 'shock' : (c.u > 0.5 ? 'sad' : 'happy'), ears: c.u > 0.5 ? 0.8 : 0, tailDown: c.u > 0.5 ? 0.6 : 0, look: [0, c.u > 0.5 ? -0.2 : 0] });
        if (fall > 0.5) spr('star', pup.headPos().add(V(0.1, 0.2, 0)), 0.1 + 0.02 * Math.sin(c.t * 20));
        const sh = sstep(0.55, 0.75, c.u);
        guy(sep, c.t, 'kennel', 4.35, -4.3, { face: [4.9, -1.9], pose: sh > 0 ? 'shrug' : 'hips', k: 1, expr: 'bored', look: [0, 0.6], headPitch: 0.25 });
        guy(helper, c.t, 'kennel', 5.45, -4.2, { face: [4.9, -1.9], pose: 'shrug', k: sh, expr: 'smirk', look: [-0.3, 0.6], headPitch: 0.2, headYaw: -0.15 * Math.sin(c.t * 9) * sh });
      },
    },
    // 15.11-16.71 "pequeño y travieso.": the pup bites Seppala's boot and tugs, tail going; he hops on one leg
    pup2: {
      set: 'kennel', dof: 0.0016, cap: 0.88,
      cam: { pos: at('kennel', 5.35, 1.05, 0.4), to: at('kennel', 5.1, 0.95, 0.0), look: at('kennel', 4.3, 0.85, -2.75), fov: 40 },
      focus: W3('kennel', 4.3, 0.5, -2.75),
      act(c) {
        const tug = Math.sin(c.t * 14), y0 = 0.5;
        guy(sep, c.t, 'kennel', 4.0, -2.9, { yaw: y0, pose: c.u > 0.3 ? 'flail' : 'idle', k: sstep(0.25, 0.4, c.u), from: 'idle', expr: 'shock', look: [0.3, -0.5], headPitch: 0.3, headYaw: 0.3, flail: c.u > 0.3 ? 0.4 : 0 });
        sep.legs[1].pivot.rotation.x = -0.2 + 0.15 * tug;
        const p = V(Math.cos(y0), 0, -Math.sin(y0)), boot = W3('kennel', 4.0, 0.06, -2.9).addScaledVector(p, 0.13);
        dogW(pup, c.t, boot.clone().addScaledVector(p, 0.3), Math.atan2(-p.x, -p.z), { look: [0, -0.3], lean: 0.12, expr: 'happy', mouth: 0.25, wag: 1.4, ears: 0.3, roll: 0.08 * tug });
        const n = pup.nosePos(); pup.root.position.x += boot.x - n.x + p.x * 0.03 * tug; pup.root.position.z += boot.z - n.z + p.z * 0.03 * tug;
        if (c.u > 0.35) spr('excl', headW(sep).add(V(0.35, 0.5, 0)), 0.18);
      },
    },
    // 16.71-20.15 "Tu dueño, Leonhard Seppala, te regala como mascota...": he hands the pup to the neighbour, who hugs it
    gift: {
      set: 'kennel', dof: 0.0012, cap: 0.86,
      cam: (c) => { const k = sstep(0.6, 0.95, c.u); return { pos: at('kennel', lerp(16.22, 16.62, k), lerp(1.45, 1.4, k), lerp(1.7, 0.1, k)), look: at('kennel', lerp(16.22, 16.72, k), lerp(1.2, 1.25, k), -2.8), fov: lerp(38, 36, k) }; },
      focus: (c) => c.u < 0.45 ? headW(sep) : headW(neigh),
      act(c) {
        const give = sstep(0.42, 0.62, c.u), hug = c.u > 0.62;
        guy(sep, c.t, 'kennel', 15.7, -2.8, { yaw: Math.PI / 2 - 0.45, pose: 'hold', expr: give < 0.5 ? 'bored' : 'smirk', look: [-0.3 * (1 - give), 0.1], headYaw: -0.5 * (1 - sstep(0.25, 0.45, c.u)) });
        guy(neigh, c.t, 'kennel', 16.75, -2.8, { yaw: -Math.PI / 2 + 0.45, pose: hug ? 'hold' : 'open', k: 1, expr: 'happy', mouth: hug ? 0 : 0.3 });
        const hs = mid(sep), hn = mid(neigh), hp = hs.clone().lerp(hn, give);
        if (hug) { reach(neigh, -1, hn.clone().add(V(0.05, 0, 0.05))); }
        dogW(pup, c.t, hp.clone().add(V(0, -0.12, 0.05)), 0.25 * Math.sin(c.t * 2) * (hug ? 1 : 0.3), { sit: 1, expr: hug ? 'happy' : 'sad', ears: hug ? 0 : 0.7, tailDown: hug ? 0 : 0.6, wag: hug ? 1.5 : 0 });
        if (hug) for (let i = 0; i < 2; i++) { const s = (c.t * 1.2 + i / 2) % 1; spr('heart', headW(neigh).add(V(0.2 + i * 0.25, 0.5 + s * 0.5, 0.1)), 0.13, { op: 1 - s }); }
        chimney(W3('kennel', kn.userData.nbChimney.x, kn.userData.nbChimney.y, kn.userData.nbChimney.z), c.t, 4, 0.45);
      },
    },
    // 20.15-22.27 "pero tú te escapas una y otra vez": under the fence and past us, the neighbour running out after him
    escape: {
      set: 'kennel', dof: 0.0008, cap: 0.86,
      cam: { pos: at('kennel', 15.2, 1.0, 6.6), to: at('kennel', 15.0, 0.9, 6.0), look: at('kennel', 15.9, 0.55, 1.4), lookTo: at('kennel', 15.6, 0.5, 2.2), fov: 44 },
      act(c) {
        // twice: dig under the fence and pop out, then again a few planks along
        const run = (u0, x) => { const k = (c.u - u0) / 0.42; if (k < 0 || k > 1) return false; const z = lerp(-0.6, 3.6, k), under = Math.abs(z - 2) < 0.35; dog(pup, c.t, 'kennel', x - 1.1 * k, z, { yaw: -0.26, run: 1, speed: 15, y: under ? -0.12 : 0, expr: 'happy', ears: 0.6 }); if (under) kickUp(W3('kennel', x - 1.1 * k, 0, 2), V(0, 0, -1), c.t, 5, 1.6, 4); return true; };
        if (!run(0, 16.0)) run(0.5, 17.0);
        const chase = sstep(0.2, 0.9, c.u);
        guy(neigh, c.t, 'kennel', lerp(17.0, 16.6, chase), lerp(-2.6, 1.2, chase), { yaw: 0.1, run: chase > 0 && chase < 1 ? 1 : 0, pose: 'flail', k: 1, flail: 0.8, expr: 'shock', mouth: 0.6 });
        if (c.u > 0.4) spr('anger', headW(neigh).add(V(0.35, 0.45, 0)), 0.14);
      },
    },
    // 22.27-24.35 "para correr detrás de sus trineos.": a team runs the road; the pup gallops behind, Seppala looks back and laughs
    chase: {
      set: 'kennel', dof: 0.001, hand: 0.025, cap: 0.86,
      cam: (c) => { const s = 2 + 5.2 * c.s, p = roadPath(s - 1.85); return { pos: [p.x + 0.2, 0.8, p.z - 4.2], look: [p.x, 0.88, p.z - 0.2], fov: 52 }; },
      focus: () => pup.headPos(),
      act(c) {
        const s = 2 + 5.2 * c.s;
        team(c.t, { path: roadPath, s, dogs: [packs[7], ...packs.slice(0, 6)], n: 7, o: { expr: 'happy', pant: 1, driverExpr: 'happy' } });
        sep.head.rotation.y += 0.9;
        const pd = s - 2.5 - 0.35 * Math.sin(c.t * 2);
        dogW(pup, c.t, roadPath(pd).add(V(0, 0, -0.5)), Math.PI / 2, { run: 1, speed: 17, expr: 'happy', pant: 1, ears: 0.9 });
        kickUp(pup.root.position, V(1, 0, 0), c.t, 31, 0.6, 2);
      },
    },
    // 24.35-26.06 "Así que te pone un arnés.": he kneels and buckles you in; you can't keep still
    harness: {
      set: 'kennel', dof: 0.002, cap: 0.84,
      cam: { pos: at('kennel', 0.9, 0.9, 3.2), to: at('kennel', 0.75, 0.82, 2.85), look: at('kennel', -0.2, 0.62, 1.4), fov: 40 },
      focus: W3('kennel', -0.25, 0.6, 1.3),
      act(c) {
        const on = c.u > 0.48;
        dog(young, c.t, 'kennel', -0.2, 1.3, { yaw: 1.35, harness: on, expr: on ? 'happy' : 'alert', wag: 1.6, look: [0.6, 0.15], tilt: 0.25 * Math.sin(c.t * 4) });
        guy(sep, c.t, 'kennel', -0.95, 0.85, { face: [-0.2, 1.3], kneel: 1, pose: 'hold', expr: on ? 'happy' : 'neutral', look: [0.2, 0.4], headPitch: 0.25 });
        const back = young.root.localToWorld(V(0, 0.75, 0.25));
        reach(sep, -1, back.clone().add(V(0, 0.05, 0.12 + 0.05 * Math.sin(c.t * 9)))); reach(sep, 1, back.clone().add(V(0, 0.0, -0.12)));
        if (on) spr('star', young.headPos().add(V(0.15, 0.3, 0.1)), 0.1 + 0.02 * Math.sin(c.t * 16));
      },
    },
    // 26.06-29.79 "Y ese primer día corres ciento veinte kilómetros.": young Togo flies through the spruce, the counter spins
    firstday: {
      set: 'trail', dof: 0.0006, hand: 0.03, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, left = V(f.z, 0, -f.x), a = lerp(-1.1, 0.7, sstep(0, 1, c.u)); const p = L.clone().addScaledVector(f, Math.cos(a) * 3.4).addScaledVector(left, Math.sin(a) * 3.4); return { pos: [p.x, lerp(0.7, 1.5, c.u), p.z], look: [L.x - f.x * 1.6, 0.5, L.z - f.z * 1.6], fov: 46 }; },
      act(c) { team(c.t, { path: trailPath, s: -20 + 6 * c.s, dogs: [young, ...packs.slice(0, 6)], n: 7, o: { expr: 'happy', leadExpr: 'happy', pant: 1, speed: 15 } }); },
    },

    // 29.79-33.67 "Enero de 1925. Nome, Alaska.": down from the sky into Front Street at twilight
    nome: {
      set: 'nome', dof: 0, hand: 0.008,
      cam: { pos: at('nome', -30, 26, 30), to: at('nome', -18, 3.2, 9), look: at('nome', 0, 0, -6), lookTo: at('nome', 10, 3.0, -4), fov: 48, ease: 'io' },
      act(c) {
        for (const p of chimneys) chimney(W3('nome', p.x, p.y, p.z), c.t, 3, 0.35);
        guy(folk[0], c.t, 'nome', -10 + c.s * 0.9, 2.2, { yaw: Math.PI / 2, walk: 1 }); guy(folk[1], c.t, 'nome', -4 - c.s * 0.8, -3.0, { yaw: -Math.PI / 2, walk: 1 });
        guy(folk[2], c.t, 'nome', 6, -4.2, { yaw: 0.4, pose: 'talk', talk: 1, expr: 'neutral' }); guy(folk[3], c.t, 'nome', 7.1, -3.6, { yaw: -2.4, expr: 'sad' });
        team(c.t, { path: (d) => W3('nome', d, 0, 0.5), s: -22 + 3.4 * c.s, dogs: packs.slice(2, 7), n: 5, driver: mushers[0], load: false, o: { run: 0, walk: 1, speed: 9, pull: 0.2, breath: true, expr: 'neutral' } });
        snow(W3('nome', -10, 0, 4), c.t, { box: 40, h: 20, size: 0.07 });
      },
    },
    // 33.67-36.83 "Una epidemia de difteria amenaza a los niños del pueblo...": the doctor's worried face, then the coughing child
    doctor: {
      set: 'clinic', dof: 0.002, cap: 0.86,
      cam: (c) => { const k = sstep(0.38, 0.75, c.u); return { pos: at('clinic', lerp(1.0, -0.35, k), lerp(1.55, 1.35, k), lerp(0.25, 0.55, k)), look: at('clinic', lerp(0.15, -1.4, k), lerp(1.38, 1.12, k), lerp(-2.5, -1.6, k)), fov: 40 }; },
      focus: (c) => c.u < 0.45 ? headW(welch) : headW(child),
      act(c) {
        const cough = Math.max(0, Math.sin(c.t * 5)) * pulse(c.u, 0.45, 1.0);
        guy(child, c.t, 'clinic', -1.45, -1.6, { yaw: Math.PI / 2 - 0.65, sit: 1, y: 0.5, pose: 'idle', expr: 'sad', mouth: cough * 0.6, headPitch: -0.15 + cough * 0.2, blink: 0.3 });
        guy(welch, c.t, 'clinic', 0.15, -2.5, { face: [-1.45, -1.6], pose: 'idle', k: 1, expr: 'sad', look: [0.2, 0.2], headYaw: 0.6 * (1 - sstep(0.35, 0.5, c.u)) });
        guy(nurse, c.t, 'clinic', -2.45, -0.85, { face: [-1.45, -1.6], pose: 'hold', expr: 'sad', look: [0.3, 0.3] }); place(basin, mid(nurse).add(V(0, -0.02, 0)), 0);
        if (cough > 0.5) spr('cough', headW(child).add(V(0.35, -0.05, 0.1)), 0.18, { op: cough });
        light(lampPos, '#ffb850', 5 + 0.4 * Math.sin(c.t * 13), 9, 1.4); light(stovePos, '#ff8030', 3 + 0.6 * Math.sin(c.t * 17), 6, 1.4);
      },
    },
    // 36.83-40.75 "y el suero que los puede salvar está a más de mil kilómetros.": the route draws itself from Nenana to Nome
    map: {
      set: 'map', dof: 0.0012, hand: 0.006, cap: 0.86,
      cam: (c) => { const k = sstep(0.0, 0.66, c.u), tip = S.mapTip || [530, 426]; const x = (tip[0] / 768 - 0.5) * 2.4, z = (tip[1] / 1024 - 0.5) * 3.2; return { pos: at('map', lerp(x + 0.05, 0.03, k), lerp(2.0, 5.05, k), lerp(z + 0.35, 1.15, k)), look: at('map', lerp(x, 0.03, k), 0.8, lerp(z, -0.3, k)), fov: 46 }; },
      act(c) {
        const k = sstep(0.1, 0.62, c.u);
        paintMap(k);
        S.mapTip = A.mapXY(...(k > 0 ? A.ROUTE[Math.min(A.ROUTE.length - 1, Math.floor(k * (A.ROUTE.length - 1)))] : A.ROUTE[0]), 768, 1024);
        const [nx, ny] = A.mapXY(-149.1, 64.56, 768, 1024);
        place(vial, W3('map', (nx / 768 - 0.5) * 2.4 + 0.12, 0.9 + 0.03 * Math.sin(c.t * 4), (ny / 1024 - 0.5) * 3.2 - 0.06), c.t * 0.8);
        light(W3('map', 1.7, 1.4, -1.5), '#ffb850', 4, 8, 1.2);
      },
    },
    // 40.75-43.35 "Con ese frío, no vuela ningún avión.": the pilot hauls the frozen prop round; a cough of smoke, then nothing
    plane: {
      set: 'field', dof: 0.0012, cap: 0.86,
      cam: (c) => { const k = sstep(0, 1, c.u); return { pos: at('field', lerp(6.9, 4.6, k), lerp(1.75, 1.6, k), lerp(9.0, 5.9, k)), look: at('field', lerp(2.0, 2.3, k), lerp(1.45, 1.5, k), lerp(3.2, 3.1, k)), fov: 42 }; },
      focus: W3('field', 2.4, 1.5, 3.1),
      act(c) {
        const swing = sstep(0.06, 0.26, c.u), spin = sstep(0.26, 0.5, c.u);
        plane.prop.rotation.z = lerp(-0.6, -1.95, swing) - Math.PI * 2 * spin + 0.06 * Math.sin(c.t * 40) * pulse(c.u, 0.26, 0.5);
        const turn = sstep(0.42, 0.58, c.u), yaw = lerp(-0.75, yawTo(2.57, 3.04, 4.5, 5.8), turn);
        guy(pilot, c.t, 'field', 2.57, 3.04, { yaw, pose: c.u < 0.3 ? 'hold' : (c.u < 0.62 ? 'idle' : 'facepalm'), k: 1, expr: c.u < 0.5 ? 'angry' : 'tired', look: [0, 0.2], mouth: c.u < 0.3 ? 0.3 : 0 });
        if (c.u < 0.3) { plane.group.updateMatrixWorld(true); const tip = plane.prop.localToWorld(V(0, 0.95, 0.12)); reach(pilot, -1, tip.clone().add(V(0, 0.05, 0))); reach(pilot, 1, tip.clone().add(V(0, -0.08, 0))); }
        if (c.u > 0.26 && c.u < 0.75) { const a = (c.u - 0.26) / 0.49; for (let i = 0; i < 8; i++) smokeL.push({ x: O.field.x + 1.5 + i * 0.1 - a * 0.8, y: 1.7 + a * 1.4 + hash(i, 2) * 0.3, z: O.field.z + 2.6 - a * 1.2 + hash(i, 3) * 0.4, s: 0.2 + a * 0.6, r: i }); }
        if (c.u > 0.62) spr('sweat', headW(pilot).add(V(0.4, 0.3, 0.1)), 0.13);
        snow(W3('field', 2, 0, 3), c.t, { box: 16, h: 8, size: 0.06, drift: [0.6, 0.1] });
      },
    },
    // 43.35-45.23 "Así que se organiza un relevo:": one frosted musher hands the serum to the next
    relay: {
      set: 'trailDusk', dof: 0.0016, cap: 0.86,
      cam: { pos: at('trail', 5.0, 1.4, 1.75), to: at('trail', 5.0, 1.35, 1.35), look: at('trail', 5.0, 1.12, -1.6), fov: 40 },
      focus: W3('trail', 5.0, 1.1, -1.6),
      act(c) {
        const g = sstep(0.25, 0.65, c.u);
        guy(mushers[1], c.t, 'trail', 4.45, -1.6, { yaw: Math.PI / 2 - 0.4, pose: 'hold', expr: 'tired', look: [0.3, 0] });
        guy(mushers[2], c.t, 'trail', 5.55, -1.6, { yaw: -Math.PI / 2 + 0.4, pose: 'hold', expr: g > 0.6 ? 'angry' : 'neutral', look: [-0.3, 0] });
        const a = mid(mushers[1]), b = mid(mushers[2]), p = a.clone().lerp(b, g);
        reach(mushers[1], -1, p.clone().add(V(0, 0.02, 0.12))); reach(mushers[1], 1, p.clone().add(V(0, 0.02, -0.12)));
        if (g > 0.4) { reach(mushers[2], -1, p.clone().add(V(0, 0.02, 0.14))); reach(mushers[2], 1, p.clone().add(V(0, 0.02, -0.14))); }
        place(bundle, p.clone().add(V(0, 0.06, 0)), Math.PI / 2);
        for (let i = 0; i < 4; i++) dog(packs[i], c.t, 'trail', 6.4 + (i >> 1) * 1.0, -3.0 + (i % 2) * 0.6, { yaw: Math.PI / 2 - 0.3, harness: 1, sit: i % 2, expr: 'alert', frost: 1, pant: 0.6 });
        chimney(W3('trail', 6 + roadhouse.userData.chimney.x, roadhouse.userData.chimney.y, -8 + roadhouse.userData.chimney.z), c.t, 4, 0.45);
      },
    },
    // 45.23-48.27 "veinte trineos y ciento cincuenta perros.": team after team racing up the frozen river at sunset
    relay2: {
      set: 'trailDusk', dof: 0, hand: 0.012, cap: 0.86,
      cam: (c) => { const s0 = -16 + 4.4 * c.s, p = riverPath(s0 + 13), q = riverPath(s0 - 24); return { pos: [p.x, lerp(1.5, 3.2, c.u), p.z + 2.8], look: [q.x, 0.3, q.z], fov: 46 }; },
      act(c) {
        const s0 = -16 + 4.4 * c.s;
        for (let k = 0; k < 4; k++) team(c.t, { path: riverPath, s: s0 - 15 * k, dogs: liteDogs.slice(k * 4, k * 4 + 4), n: 4, sled: liteSleds[k], driver: mushers[k], load: false, lite: k > 0, o: { speed: 13, expr: 'determined' } });
      },
    },
    // 48.27-51.19 "A Seppala y a ti os toca el tramo más duro.": he kneels beside you, an arm round your neck; both look up the trail; then the wind hits
    depart: {
      set: 'kennelDusk', dof: 0.0018, cap: 0.86,
      cam: (c) => ({ pos: at('kennel', lerp(-1.15, -1.5, c.u), lerp(0.98, 0.92, c.u), lerp(3.25, 3.12, c.u)), look: at('kennel', -4.3, 0.9, 3.04), fov: 40 }),
      focus: () => togo.headPos(),
      act(c) {
        const gust = sstep(0.72, 0.82, c.u);
        team(c.t, { path: (d) => W3('kennel', -4.6 + (d - 6.5), 0, 3.35), s: 0, dogs: PACK6(togo), driver: null, o: { run: 0, walk: 0, expr: 'alert', leadExpr: 'determined', leadLook: [0.25 * (1 - gust) * sstep(0.1, 0.3, c.u), 0.1], pant: 0.4, frost: 0 } });
        guy(sep, c.t, 'kennel', -4.35, 2.72, { yaw: Math.PI / 2, kneel: 1, pose: 'idle', expr: gust > 0.5 ? 'angry' : 'happy', look: [0.25 * (1 - gust), 0], headYaw: -0.3 * (1 - gust) * sstep(0.1, 0.3, c.u) });
        const nk = togo.headPos().add(V(-0.25, 0.02, 0));
        reach(sep, -1, nk.clone().add(V(0, 0.1, 0.05)));
        if (gust > 0) blizzard(c.t, { op: 0.5 * gust, wind: [-1, 0.3], speed: 18 });
        c.shake = 0.02 * gust;
      },
    },
    // 51.19-53.99 "Para ganar tiempo, cruzáis el estrecho de Norton:": from high above, a tiny team on an endless frozen sea
    sound: {
      set: 'iceWide', dof: 0, hand: 0.008,
      cam: (c) => { const Sd = S.sled; return { pos: [Sd.x - 15 + 5 * c.u, lerp(21, 17, c.u), Sd.z + 9], look: [Sd.x + 5, 0, Sd.z - 0.5], fov: 46 }; },
      act(c) { iceRun(c, -38 + 5 * c.s); blizzard(c.t, { op: 0.4, box: 60, h: 40, len: 1.2, center: S.sled ? S.sled.clone().add(V(-6, 0, 6)) : null }); },
    },
    // 53.99-55.59 "un mar congelado...": skimming the ice beside the team
    sound2: {
      set: 'ice', dof: 0.0008, hand: 0.03, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, left = V(f.z, 0, -f.x); const p = L.clone().addScaledVector(f, lerp(0.6, -0.8, c.u)).addScaledVector(left, -3.4); return { pos: [p.x, 0.3, p.z], look: L.clone().addScaledVector(f, lerp(-1.0, -2.2, c.u)).add(V(0, 0.45, 0)).toArray(), fov: 48 }; },
      act(c) { iceRun(c, -12 + 6.5 * c.s); blizzard(c.t, { op: 0.55 }); c.shake = 0.015; },
    },
    // 55.59-57.03 "con un viento que os hace sentir": Seppala's iced face in the gale
    wind: {
      set: 'ice', dof: 0.0018, hand: 0.03, cap: 0.86,
      cam: (c) => { const D = headW(sep), f = S.sledF, left = V(f.z, 0, -f.x); return { pos: D.clone().addScaledVector(f, lerp(2.4, 2.0, c.u)).addScaledVector(left, -0.7).add(V(0, 0.05, 0)).toArray(), look: D.clone().add(V(0, -0.12, 0)).toArray(), fov: 38 }; },
      focus: () => headW(sep),
      act(c) { iceRun(c, 40 + 4.2 * c.s, { pull: 0.9, driverExpr: 'tired', expr: 'determined', leadEars: 0.8, kick: 1.4 }); sep.head.rotation.y = -0.25; blizzard(c.t, { op: 0.75, speed: 24, len: 0.9, wind: [-1, -0.35] }); c.shake = 0.02; },
    },
    // 57.03-59.51 "sesenta y cinco grados bajo cero.": in front of the team, the dogs heads-down into the wind
    wind2: {
      set: 'ice', dof: 0.0016, hand: 0.03, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, left = V(f.z, 0, -f.x); const p = L.clone().addScaledVector(f, lerp(2.4, 1.9, c.u)).addScaledVector(left, -0.85); return { pos: [p.x, lerp(0.42, 0.55, c.u), p.z], look: togo.headPos().addScaledVector(f, -0.5).add(V(0, -0.05, 0)).toArray(), fov: 44 }; },
      focus: () => togo.headPos(),
      act(c) { iceRun(c, 50 + 4.2 * c.s, { pull: 0.9, driverExpr: 'tired', expr: 'determined', leadEars: 0.8, kick: 1.4, breath: false }); blizzard(c.t, { op: 0.75, speed: 24, len: 0.9, wind: [-1, -0.35] }); c.shake = 0.02; },
    },
    // 59.51-62.63 "A oscuras, eres tú quien elige dónde pisar.": black water beside the trail; you look, and choose where to step
    dark: {
      set: 'iceDark', dof: 0.002, hand: 0.025, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, k = sstep(0.5, 0.85, c.u), left = V(f.z, 0, -f.x), H = togo.headPos();
        const p = L.clone().addScaledVector(f, lerp(1.9, 2.2, k)).addScaledVector(left, lerp(0.95, 0.35, k));
        return { pos: [p.x, lerp(0.68, 3.6, k), p.z], look: H.clone().add(V(0, -0.02, 0)).lerp(L.clone().addScaledVector(f, -1.6).addScaledVector(left, -1.25), k).toArray(), fov: lerp(42, 46, k) }; },
      focus: (c) => c.u < 0.55 ? togo.headPos() : S.lead.clone(),
      act(c) {
        const lookR = pulse(c.u, 0.12, 0.42), lookL = pulse(c.u, 0.4, 0.62);
        team(c.t, { path: (d) => icePath(d).add(V(0, 0, 1.05)), s: 26 + 3.4 * c.s, dogs: PACK6(togo), o: { frost: 1, speed: 11, run: 0.7, walk: 0.3, leadExpr: 'alert', leadLook: [-0.7 * lookR + 0.45 * lookL, -0.2 * lookR], leadEars: -0.4 } });
        blizzard(c.t, { op: 0.35, speed: 10 });
        light(togo.headPos().add(V(0.6, 0.4, 0)), '#a8c8ff', 1.2, 4, 1.5);
      },
    },
    // 62.63-64.51 "Horas después de cruzar...": on the far shore the team climbs the bank; you stop and look back at the sea
    crack: {
      set: 'shore', dof: 0.0012, hand: 0.015, cap: 0.86,
      cam: { pos: at('shore', -2.2, 1.0, -9.5), to: at('shore', -2.6, 1.2, -10.2), look: at('shore', 1.2, 0.9, 2), lookTo: at('shore', 1.0, 1.2, 6), fov: 44 },
      act(c) {
        const s = Math.min(18.5, 12 + 6 * c.s);
        team(c.t, { path: shorePath, s, dogs: PACK6(togo), o: { run: c.u < 0.7 ? 1 : 0, walk: c.u >= 0.7 ? 0 : 0, speed: 10, frost: 1, breath: true, leadExpr: 'alert', leadLook: [1.25 * sstep(0.6, 0.85, c.u), 0.1] } });
        floes.set(0, c.t);
        blizzard(c.t, { op: 0.3, speed: 9 });
      },
    },
    // 64.51-66.31 "ese hielo se rompe.": from above, the sea ice splits and floats away behind them
    crackwide: {
      set: 'shore', dof: 0, hand: 0.01,
      cam: { pos: at('shore', -6, 30, -26), to: at('shore', -4, 38, -30), look: at('shore', 2, 0, 26), lookTo: at('shore', 2, 0, 32), fov: 50 },
      act(c) {
        const k = sstep(0.38, 1.0, c.u);
        floes.set(k, c.t, { ax: 1, az: 0.12, cx: 0, cz: 9, drift: [3, 10] });
        team(c.t, { path: shorePath, s: 19, dogs: PACK6(togo), o: { run: 0, expr: 'alert', leadExpr: 'shock', frost: 1 } });
        c.shake = 0.05 * pulse(c.u, 0.38, 0.6);
        blizzard(c.t, { op: 0.25, box: 60, h: 40, len: 1.2 });
      },
    },
    // 66.31-69.67 "En total corréis más de cuatrocientos kilómetros.": ahead of the team at sunset, the camera cranes up as the miles count
    total: {
      set: 'trailDusk', dof: 0, hand: 0.015, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, left = V(f.z, 0, -f.x); const p = L.clone().addScaledVector(f, lerp(5.0, 3.2, c.u)).addScaledVector(left, -lerp(3.6, 2.4, c.u)); return { pos: [p.x, lerp(0.6, 2.6, sstep(0, 1, c.u)), p.z], look: L.clone().addScaledVector(f, -lerp(2.2, 3.4, c.u)).add(V(0, 0.45, 0)).toArray(), fov: 46 }; },
      act(c) { team(c.t, { path: trailPath, s: 10 + 5.4 * c.s, dogs: PACK6(togo), o: { frost: 1, breath: true, speed: 14 } }); },
    },
    // 69.67-71.70 "Entregáis el suero al siguiente equipo...": in front of the roadhouse; you drop in the snow, spent
    handoff: {
      set: 'roadNight', dof: 0.0016, cap: 0.86,
      cam: { pos: at('trail', 3.4, 0.6, 2.9), to: at('trail', 3.55, 0.62, 2.6), look: at('trail', 4.75, 1.0, -2.4), fov: 42 },
      focus: W3('trail', 4.7, 1.0, -2.4),
      act(c) {
        const g = sstep(0.2, 0.55, c.u);
        guy(sep, c.t, 'trail', 4.0, -2.2, { yaw: yawTo(4.0, -2.2, 5.6, -2.6) + 0.55, pose: 'hold', expr: 'tired', look: [0.3, 0] });
        guy(olson, c.t, 'trail', 5.6, -2.6, { yaw: yawTo(5.6, -2.6, 4.0, -2.2) - 0.4, pose: 'hold', expr: 'angry', look: [-0.3, 0] });
        const a = mid(sep), b = mid(olson), p = a.clone().lerp(b, g);
        reach(sep, -1, p.clone().add(V(0, 0, 0.13))); reach(sep, 1, p.clone().add(V(0, 0, -0.13)));
        if (g > 0.5) { reach(olson, -1, p.clone().add(V(0, 0, 0.14))); reach(olson, 1, p.clone().add(V(0, 0, -0.14))); }
        place(bundle, p.clone().add(V(0, 0.05, 0)), yawTo(4, -2.2, 5.6, -2.6) + Math.PI / 2);
        dog(togo, c.t, 'trail', 3.75, 0.0, { yaw: 0.5, lie: 1, expr: c.u > 0.6 ? 'sleep' : 'sad', pant: c.u < 0.6 ? 0.8 : 0, frost: 1, harness: 1, ears: 0.6, headDown: 1 });
        puffBreath(togo, c.t, 0.8);
        for (let i = 0; i < 3; i++) dog(packs[i], c.t, 'trail', 1.6 + i * 0.8, -1.2 - i * 0.5, { yaw: 1.2, lie: 1, expr: 'sleep', frost: 1, harness: 1 });
        if (c.u > 0.6) spr('z', togo.headPos().add(V(0.15, 0.35 + 0.1 * Math.sin(c.t * 3), 0)), 0.12);
        light(W3('trail', 7.3, 1.4, -4.6), '#ffb060', 3, 10, 1.3);
        snow(W3('trail', 4, 0, -1), c.t, { box: 14, h: 8, size: 0.05 });
      },
    },
    // 71.70-75.11 "y el último tramo lo corre otro perro: Balto.": another team in the storm; we close in on its black lead dog
    balto: {
      set: 'trailNight', dof: 0.0014, hand: 0.03, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, left = V(f.z, 0, -f.x), k = sstep(0, 0.75, c.u), H = balto.headPos(); const p = L.clone().addScaledVector(f, lerp(4.8, 1.75, k)).addScaledVector(left, -lerp(2.4, 0.75, k));
        return { pos: [p.x, lerp(1.35, 0.68, k), p.z], look: L.clone().addScaledVector(f, -3.0 * (1 - k)).add(V(0, 0.5, 0)).lerp(H, k).toArray(), fov: lerp(46, 40, k) }; },
      focus: (c) => c.u < 0.5 ? S.lead.clone().add(V(0, 0.5, 0)) : balto.headPos(),
      act(c) { team(c.t, { path: trailPath, s: 30 + 4.4 * c.s, dogs: [balto, ...packs.slice(2, 8)], n: 7, sled: sled2, driver: kaasen, o: { frost: 1, breath: true, leadExpr: 'determined', driverExpr: 'angry', leadLook: [-0.3 * sstep(0.6, 0.8, c.u), 0] } }); blizzard(c.t, { op: 0.55 }); },
    },
    // 75.11-77.71 "El suero llega a Nome en cinco días y medio,": Front Street at dawn; the team pulls up at the hospital
    arrive: {
      set: 'nomeDawn', dof: 0.0008, hand: 0.012, cap: 0.86,
      cam: { pos: at('nome', 33.5, 1.6, 5.4), to: at('nome', 35.4, 1.75, 3.8), look: at('nome', 41.6, 1.35, -1.5), lookTo: at('nome', 42.6, 1.4, -2.2), fov: 44 },
      act(c) {
        const s = Math.min(36.5, 22 + 9 * c.s);
        team(c.t, { path: (d) => W3('nome', d, 0, 0.6), s, dogs: [balto, ...packs.slice(2, 8)], n: 7, sled: sled2, driver: kaasen, o: { run: s < 36.4 ? 1 : 0, frost: 1, breath: true, expr: 'happy', pant: 1, leadExpr: 'happy', driverExpr: s >= 36.4 ? 'happy' : 'tired' } });
        guy(welch, c.t, 'nome', 41.5, -2.4, { face: [36, 0.6], pose: 'open', expr: 'happy', mouth: 0.3 });
        guy(nurse, c.t, 'nome', 43.0, -2.2, { face: [36, 0.6], pose: 'cheer', k: sstep(0.5, 0.7, c.u), from: 'idle', expr: 'happy' });
        guy(folk[0], c.t, 'nome', 38, -3.4, { face: [36, 0.6], pose: 'cheer', expr: 'happy' }); guy(folk[3], c.t, 'nome', 39.4, -3.6, { face: [36, 0.6], pose: 'wave', expr: 'happy' });
        guy(folk[1], c.t, 'nome', 44.6, 1.5, { face: [36, 0.6], pose: 'cheer', expr: 'happy' });
        for (const p of chimneys.slice(0, 6)) chimney(W3('nome', p.x, p.y, p.z), c.t, 4, 0.5);
      },
    },
    // 77.71-79.40 "y la epidemia se frena.": morning in the sick room; the child sits up, laughing, in the mother's arms
    saved: {
      set: 'clinicDay', dof: 0.002, cap: 0.86,
      cam: { pos: at('clinic', -0.1, 1.35, 1.0), to: at('clinic', -0.35, 1.3, 0.55), look: at('clinic', -1.2, 1.15, -1.95), fov: 42 },
      focus: W3('clinic', -1.3, 1.15, -1.9),
      act(c) {
        guy(child, c.t, 'clinic', -1.45, -1.6, { yaw: Math.PI / 2 - 0.65, sit: 1, y: 0.5, pose: 'cheer', k: sstep(0.1, 0.35, c.u), from: 'idle', expr: 'happy' });
        guy(mother, c.t, 'clinic', -1.05, -2.55, { face: [-1.45, -1.6], pose: 'hold', expr: 'happy' });
        reach(mother, -1, headW(child).add(V(0.2, -0.3, -0.05))); reach(mother, 1, headW(child).add(V(-0.15, -0.3, -0.15)));
        guy(welch, c.t, 'clinic', 0.35, -2.55, { face: [-1.45, -1.6], pose: 'hips', expr: 'happy', headYaw: 0.4 });
        for (let i = 0; i < 3; i++) { const s = (c.t * 1.1 + i / 3) % 1; spr('heart', headW(child).add(V(0.2 + i * 0.2 - 0.2, 0.55 + s * 0.6, 0.1)), 0.13, { op: 1 - s }); }
        light(W3('clinic', 1.6, 1.9, -2.4), '#ffe0b0', 6, 8, 1.2);
      },
    },

    // 79.40-81.95 "Pero los periódicos solo hablan de Balto.": a newsboy shouting; the front pages spin in, all of them Balto
    press: {
      set: 'news', dof: 0.0015, hand: 0.012, cap: 0.86,
      cam: { pos: at('news', 0, 1.35, 3.2), to: at('news', 0, 1.4, 2.6), look: at('news', 0, 1.3, -2), fov: 44 },
      focus: W3('news', 0, 1.3, 0.4),
      act(c) {
        guy(newsboy, c.t, 'news', -0.9, -1.2, { yaw: 0.3, pose: 'cheer', k: 1, expr: 'happy', mouth: 0.4 + 0.3 * Math.abs(Math.sin(c.t * 9)) });
        for (let i = 0; i < 5; i++) {
          const t0 = 0.05 + i * 0.17, k = sstep(t0, t0 + 0.14, c.u);
          if (k <= 0) continue;
          const from = W3('news', (i % 2 ? 1 : -1) * 2.2, 2.6, -6), to = W3('news', -0.45 + i * 0.22 + (i % 2 ? 0.05 : -0.05), 1.15 + i * 0.12, 0.2 + i * 0.03);
          const p = from.lerp(to, k); place(papers[i], p, (1 - k) * 8 * (i % 2 ? 1 : -1), { rz: (1 - k) * 6 + (i - 2) * 0.12, rx: -0.1 * (1 - k), s: 0.8 + 0.4 * k });
          if (Math.abs(c.u - t0 - 0.14) < 0.03) c.flash = 0.35;
        }
        light(W3('news', 0, 2.5, 1.5), '#fff0d0', 5 + 25 * pulse(c.u, 0.55, 0.62), 10, 1.2);
      },
    },
    // 81.95-83.27 "En diciembre de 1925": Central Park, a crowd round a covered statue
    statue: {
      set: 'park', dof: 0.0008, hand: 0.01, cap: 0.9,
      cam: { pos: at('park', 3.6, 4.6, 10.2), to: at('park', 2.7, 3.7, 8.2), look: at('park', 0, 2.0, 0), lookTo: at('park', 0, 2.1, 0), fov: 40, ease: 'out' },
      act(c) { parkCrowd(c, 0); place(cloth, W3('park', 0, 1.2, 0.35), 0.2); cloth.scale.set(1.4, 1.2, 1.4); },
    },
    // 83.27-86.39 "ya tiene su estatua en Central Park.": the cloth comes off: Balto in bronze, and Balto himself beside it
    statue2: {
      set: 'park', dof: 0.0014, hand: 0.012, cap: 0.86,
      cam: (c) => ({ pos: at('park', lerp(4.0, 3.3, c.u), lerp(1.0, 1.15, c.u), lerp(2.2, 1.8, c.u)), look: at('park', 0.1, lerp(1.95, 2.2, c.u), 0.2), fov: 44 }),
      focus: W3('park', 0, 2.2, 0.3),
      act(c) {
        const off = sstep(0.38, 0.6, c.u);
        if (off < 1) { place(cloth, W3('park', 0.0 - 2.5 * off, 1.2 + 0.8 * off * (1 - off) * 4 - 1.2 * off, 0.35 + 1.0 * off), 0.2 + off * 2, { rz: off * 1.4 }); cloth.scale.set(1.4 * (1 - 0.3 * off), 1.2 * (1 - 0.3 * off), 1.4 * (1 - 0.3 * off)); }
        parkCrowd(c, off);
        if (off > 0.2) { for (let i = 0; i < 3; i++) { const s = (c.t * 1.5 + i / 3) % 1; spr('star', W3('park', -0.6 + i * 0.6, 2.6 + s * 0.4, 0.4), 0.12 * (1 - s) + 0.04); } }
      },
    },
    // 86.39-88.91 "De ti... casi nadie se acuerda.": back home at night under the aurora; a page about Balto blows by
    forgot: {
      set: 'kennelNight', dof: 0.0012, hand: 0.008, cap: 0.86,
      cam: { pos: at('kennel', -7.2, 0.7, 0.2), to: at('kennel', -6.4, 2.3, 4.2), look: at('kennel', -8.2, 0.45, -2.4), lookTo: at('kennel', -8.4, 1.6, -3.4), fov: 42, ease: 'io' },
      focus: W3('kennel', -8.2, 0.4, -2.5),
      act(c) {
        const look = pulse(c.u, 0.3, 0.65), down = sstep(0.62, 0.85, c.u);
        dog(togo, c.t, 'kennel', -8.1, -2.5, { yaw: 0.5, lie: 1, expr: look > 0.5 ? 'sad' : (down > 0.5 ? 'sad' : 'neutral'), ears: 0.4 + 0.6 * down, headDown: down, look: [0.6 * look, -0.35 * look], tailDown: 1 });
        const pk2 = sstep(0.05, 0.4, c.u);
        place(stray, W3('kennel', lerp(-4.5, -7.6, pk2), lerp(1.0, 0.03, pk2) + 0.2 * Math.sin(pk2 * 9) * (1 - pk2), lerp(-0.5, -1.9, pk2)), pk2 * 5, { rx: -Math.PI / 2 * pk2, rz: (1 - pk2) * 3 });
        snow(W3('kennel', -7, 0, -1), c.t, { box: 16, h: 10, size: 0.05 });
        auroraMat.uniforms.uT.value = c.t;
      },
    },
    // 88.91-92.79 "Hasta que en 2001, Nueva York por fin te pone tu estatua.": a sunny playground; a kid rides the bronze Togo
    seward: {
      set: 'seward', dof: 0.0012, hand: 0.01, cap: 0.86,
      cam: (c) => { const a = lerp(-0.25, 0.75, sstep(0, 1, c.u)), r = lerp(6.0, 4.2, c.u); return { pos: at('seward', Math.sin(a) * r, lerp(1.15, 1.55, c.u), Math.cos(a) * r), look: at('seward', 0, lerp(1.7, 1.85, c.u), 0), fov: 44 }; },
      focus: W3('seward', 0, 1.7, 0),
      act(c) {
        bronzeTogo.root.updateMatrixWorld(true); const back = bronzeTogo.root.localToWorld(V(0, 0.62, -0.05));
        guy(kids[1], c.t, 'seward', 0, 0, { yaw: 0.5, sit: 1, pose: 'cheer', k: 0.6 + 0.4 * Math.abs(Math.sin(c.t * 4)), expr: 'happy', mouth: 0.4 });
        kids[1].root.position.set(back.x, back.y - 0.42, back.z);
        guy(kids[0], c.t, 'seward', -1.5, 1.3, { face: [0, 0], pose: 'point', expr: 'happy', mouth: 0.3 });
        guy(kids[2], c.t, 'seward', 1.5, 1.2, { face: [0, 0.4], pose: 'wave', expr: 'happy' });
        guy(modern[0], c.t, 'seward', 3.0, 2.6, { face: [0, 0], pose: 'hips', expr: 'happy' }); guy(modern[1], c.t, 'seward', -3.2, 2.2, { face: [0, 0], expr: 'happy', pose: 'talk', talk: 1 });
        if (c.u > 0.65) spr('star', W3('seward', 0.6, 3.0, 0.4), 0.14 + 0.03 * Math.sin(c.t * 18));
      },
    },
    // 92.79-94.62 "Porque Balto se llevó la fama...": the Balto statue at night, flashbulbs popping
    finale: {
      set: 'parkNight', dof: 0.0014, hand: 0.01, cap: 0.86,
      cam: { pos: at('park', 1.25, 1.5, 4.3), to: at('park', 0.95, 1.75, 3.5), look: at('park', 0.1, 2.2, 0.2), fov: 40 },
      focus: W3('park', 0, 2.2, 0.2),
      act(c) {
        const spots = [[-1.05, 2.7], [2.4, 2.4]];
        for (let i = 0; i < 2; i++) { const [x, z] = spots[i]; const g = guy(press[i], c.t, 'park', x, z, { face: [0, 0.5], pose: 'aim', expr: 'happy' }); place(cams[i], mid(g).add(V(0, 0.08, 0)), yawTo(x, z, 0, 0.5)); const fl = pulse(((c.u * 3 + i * 0.5) % 1), 0.0, 0.12); if (fl > 0.1) { spr('flash', cams[i].position.clone().add(V(0, 0.4, 0)), 1.2 * fl, { depthTest: false }); light(cams[i].position.clone().add(V(0, 0.5, 0.5)), '#ffffff', 40 * fl, 12, 1.2); } }
        light(W3('park', 4.2, 3.9, 0), '#ffd890', 6, 14, 1.2);
        spr('glow', W3('park', 0.1, 2.3, 0.3), 3.0, { op: 0.35 + 0.1 * Math.sin(c.t * 3) });
      },
    },
    // 94.62-98.47 "pero el camino más largo lo corriste tú.": sunrise on the ice; down from the long trail to you, looking back at us
    finalface: {
      set: 'iceDawn', dof: 0.0012, hand: 0.012, cap: 0.86,
      cam: (c) => { const L = S.lead, f = S.leadF, left = V(f.z, 0, -f.x), k = sstep(0.0, 0.55, c.u), H = togo.headPos();
        // swing round the team's right side (never through it): from high behind to low in front of you
        const th = lerp(2.6, 0.43, k), r = lerp(10, lerp(2.42, 2.05, sstep(0.55, 1, c.u)), k);
        const p = L.clone().addScaledVector(f, Math.cos(th) * r).addScaledVector(left, -Math.sin(th) * r).add(V(0, lerp(7, 0.72, k), 0));
        return { pos: p.toArray(), look: L.clone().addScaledVector(f, lerp(-1.5, 0, k)).add(V(0, 0.4, 0)).lerp(H.clone().add(V(0, -0.03, 0)), sstep(0.3, 1, k)).toArray(), fov: lerp(50, 40, k) }; },
      focus: () => togo.headPos(),
      act(c) { const turn = sstep(0.52, 0.62, c.u); iceRun(c, 70 + 4.6 * c.s, { frost: 1, leadExpr: turn > 0.5 ? 'happy' : 'determined', leadLook: [-0.9 * turn, 0.05], pant: 0.6, breath: false }); },
    },
  };
  // the crowd at the unveiling (off = how far the cloth is off: they cheer once it is)
  function parkCrowd(c, off) {
    const spots = [[-3.0, 3.4], [-1.8, 4.2], [-0.6, 3.8], [0.8, 4.4], [2.0, 3.6], [3.2, 4.2], [-2.4, 5.4], [1.4, 5.6]];
    nyc.forEach((p, i) => { const [x, z] = spots[i]; guy(p, c.t, 'park', x, z, { face: [0, 0], pose: off > 0.5 ? (i % 2 ? 'cheer' : 'wave') : (i % 3 ? 'idle' : 'talk'), talk: off > 0.5 ? 0 : 1, expr: off > 0.5 ? 'happy' : 'neutral', mouth: off > 0.5 ? 0.4 : 0 }); });
    const PS = [[-3.3, 1.4], [3.4, 3.0]]; for (let i = 0; i < 2; i++) { const [px, pz] = PS[i]; const g = guy(press[i], c.t, 'park', px, pz, { face: [0, 0.5], pose: 'aim', expr: 'happy' }); place(cams[i], mid(g).add(V(0, 0.08, 0)), yawTo(px, pz, 0, 0.5)); const fl = pulse(((c.t * 1.3 + i * 0.4) % 1), 0.0, 0.1) * (off > 0.6 ? 1 : 0); if (fl > 0.1) { spr('flash', cams[i].position.clone().add(V(0, 0.35, 0)), 1.0 * fl, { depthTest: false }); light(cams[i].position.clone().add(V(0, 0.5, 0.5)), '#ffffff', 30 * fl, 12, 1.2); } }
    guy(kaasen, c.t, 'park', -1.9, 1.7, { face: [0, 0.4], pose: off > 0.5 ? 'cheer' : 'idle', expr: 'happy' });
    dog(balto, c.t, 'park', -1.3, 2.0, { face: [0, 0.4], sit: 1, expr: off > 0.5 ? 'happy' : 'alert', look: [0, 0.6], collar: 1 });
  }

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { togo, young, pup, balto, sep, olson, kaasen, helper, neigh, welch, nurse, mother, child, pilot, newsboy, mushers, folk, nyc, press, kids, modern, packs, litter, S },
    frame(t) {
      nSpr = 0; nLight = 0; nRope = 0;
      kickL.length = 0; breathL.length = 0; smokeL.length = 0;
      for (const s of sprites) s.visible = false;
      for (const L of LIGHTS) L.intensity = 0;
      for (const r of ropes) r.visible = false;
      for (const p of props) p.visible = false;
      cloth.scale.setScalar(1);
      bzL.visible = false; snowP.visible = false;
      auroraMat.uniforms.uT.value = t;
      for (const p of people) { p.root.rotation.order = 'XYZ'; p.root.rotation.set(0, p.root.rotation.y, 0); }
      for (const d of allDogs) d.root.scale.setScalar(d.size);
      plane.prop.rotation.z = 0;
      // the statues hold still
      bronzeBalto.update(0.6, { look: [0.2, 0.25], expr: 'determined', tail: 1, wag: 0 }); bronzeTogo.update(0.37, { run: 1, speed: 11, expr: 'determined', tail: 1, wag: 0 });
    },
    after() { kick.set(kickL); breath.set(breathL); smoke.set(smokeL); },
  };
}
