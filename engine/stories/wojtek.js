// "Wojtek, el oso soldado" (1942-1963). Sets, cast, shots and cards for videos/wojtek.txt.
import * as THREE from 'three';
import { Character } from '../character.js';
import * as K from '../kit.js';
import * as SW from '../swiss.js';
import * as P from '../paris.js';
import * as F from '../fruita.js';
import * as WR from '../war.js';
import { Bear } from '../bear.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const box = F.box;
const pulse = (u, a, b) => sstep(a, a + 0.04, u) * (1 - sstep(b - 0.04, b, u));
const wob = (t, f, s = 0) => Math.sin(t * f + s);

function blinkAt(t) {
  const period = 3.1, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}

// ---------------------------------------------------------------- cast palettes
const SKIN = '#f2efe8', HAND = '#efe2cf';
// Polish 2nd Corps battledress (British-issue khaki) with the four-cornered rogatywka, a beret or a helmet
const unif = (o = {}) => ({ skin: SKIN, top: o.top || '#8a8458', top2: o.top2 || '#6e6a44', glove: o.glove || HAND, boot: o.boot || '#3a2a1e', outfit: 'uniform', belt: o.belt || '#6a5a3a',
  hatStyle: o.style === undefined ? 'rogatywka' : o.style, hat: o.hat || (o.style === 'helmet' ? '#5e6240' : '#7e7a50'), hatTrim: o.trim || (o.style === 'helmet' ? '#4a4e30' : '#5e5a38'), hair: o.hair, mustache: o.mustache, pom: o.pom, badge: o.badge });
const shirt = (top, top2, o = {}) => ({ skin: SKIN, top, top2, glove: o.glove || HAND, boot: o.boot || '#4a3424', outfit: 'shirt', button: o.button || '#e8e0c8', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim || '#3a3028', hair: o.hair, mustache: o.mustache, pom: o.pom, badge: o.badge });
const suit = (top, top2, o = {}) => ({ skin: SKIN, top, top2, glove: HAND, boot: '#2a2420', outfit: 'suit', tie: o.tie || '#7a2a2a', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim || '#2a2a2a', hair: o.hair, mustache: o.mustache, badge: o.badge });
const hoodie = (top, top2, o = {}) => ({ skin: SKIN, top, top2, glove: HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, pom: o.pom || null, hair: o.hair, strings: o.strings || null });
const PAL = {
  you: unif({ hair: '#6a4a2a' }),
  s1: unif({ style: 'beret', hat: '#3e3a2a', trim: '#2a2a1e', mustache: '#4a3020' }),
  s2: unif({ style: 'helmet' }),
  s3: unif({ mustache: '#9a6a32' }),
  s4: unif({ style: 'helmet', mustache: '#2a2a2a' }),
  s5: unif({ style: 'beret', hat: '#6a3a2a', trim: '#3a2018' }),
  s6: unif({ style: 'helmet', hat: '#6a6a48' }),
  brit: unif({ top: '#c8b888', top2: '#a8986a', style: 'officer', hat: '#b8a878', trim: '#a8322a', mustache: '#6a4a2a', belt: '#7a4a22' }),
  clerk: unif({ mustache: '#3a2a1a' }),
  boy: shirt('#e8dcc0', '#c8b890', { style: 'flatcap', hat: '#4a3a2a', trim: '#3a2a1a', boot: '#6a4a2a' }),
  thief: shirt('#3a3a48', '#2a2a36', { style: 'flatcap', hat: '#222228', trim: '#111', mustache: '#1a1a1a', boot: '#1a1a1a' }),
  keeper: unif({ top: '#3a5a3a', top2: '#2a4a2a', style: 'officer', hat: '#2a3a2a', trim: '#1a2a1a', belt: '#2a2a1a' }),
  civ: suit('#6a5a48', '#54483a', { style: 'flatcap', hat: '#5a5048', trim: '#3a3028', tie: '#3a4a6a' }),
  civ2: suit('#3a4050', '#2e3440', { style: 'flatcap', hat: '#6a6458', trim: '#3a3a30', mustache: '#8a5a2a', tie: '#8a2a2a' }),
  old: suit('#2a3450', '#1e2840', { style: 'beret', hat: '#2a2a2c', trim: '#1a1a1a', hair: '#e0e0e0', mustache: '#ececec', tie: '#a8322a', badge: '#e8e8e0' }),
};
const SCOTS = [
  shirt('#6a7a5a', '#56664a', { style: 'flatcap', hat: '#7a6a4a', trim: '#4a3a2a', mustache: '#8a6a3a' }),
  shirt('#a85a6a', '#8a4a58', { hair: '#c8a060' }),
  suit('#7a5a3a', '#624830', { style: 'flatcap', hat: '#5a5048' }),
  shirt('#3a5a8a', '#2e4a74', { style: 'beanie', hat: '#c8322a', trim: '#a82a22', pom: '#ffffff' }),
  shirt('#e8c040', '#c8a030', { style: 'beanie', hat: '#2a5aa8', trim: '#1e4a88' }),
];
const TODAY = [
  hoodie('#e8553d', '#c8432e', { style: 'beanie', hat: '#2f6fe0', trim: '#2457b5' }),
  hoodie('#2fa86a', '#228854', { hair: '#6a4a2a' }),
  hoodie('#f2b630', '#d9951c', { style: 'beanie', hat: '#d8322a', trim: '#b8221a', pom: '#ffffff' }),
  hoodie('#7a5ad8', '#5e44b0', { hair: '#2a2a2a' }),
  hoodie('#2fb8d8', '#2298b4', { style: 'beanie', hat: '#f4f1ea', trim: '#d8d2c4' }),
];
const BRONZE = { skin: '#8a6a38', top: '#7a5a30', top2: '#6a4a26', glove: '#7a5a30', boot: '#5a4020', outfit: 'uniform', belt: '#6a4a26', hatStyle: 'rogatywka', hat: '#7a5a30', hatTrim: '#6a4a26', button: '#8a6a38' };

// ---------------------------------------------------------------- the emblem of the 22nd company: a bear carrying a shell
function drawEmblem(c, W, H, k = 1) {
  c.clearRect(0, 0, W, H);
  c.save();
  if (k < 1) { c.beginPath(); c.rect(0, 0, W * k, H); c.clip(); }
  const s = W / 256; c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = '#f4ecd6'; c.strokeStyle = '#8e1e1a'; c.lineWidth = 14; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill(); c.stroke();
  c.lineWidth = 7; c.strokeStyle = '#1a1410'; c.fillStyle = '#7a4a24';
  const blob = (x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, 7); c.fill(); c.stroke(); };
  blob(102, 196, 15, 26, 0.1); blob(140, 198, 15, 24, -0.1);           // legs
  blob(118, 150, 44, 54, -0.15);                                        // body
  blob(150, 82, 30, 28);                                                // head
  blob(134, 58, 10, 10); blob(166, 56, 10, 10);                         // ears
  c.fillStyle = '#e8c890'; blob(176, 92, 15, 11, 0.2);                  // muzzle
  c.fillStyle = '#1a1410'; c.beginPath(); c.arc(188, 88, 5, 0, 7); c.fill(); c.beginPath(); c.arc(152, 76, 4.5, 0, 7); c.fill();
  // the shell, held across the chest
  c.save(); c.translate(132, 128); c.rotate(-0.55);
  c.fillStyle = '#d8a83a'; c.beginPath(); c.rect(-46, -14, 62, 28); c.fill(); c.stroke();
  c.fillStyle = '#6a7060'; c.beginPath(); c.moveTo(16, -14); c.quadraticCurveTo(56, -12, 62, 0); c.quadraticCurveTo(56, 12, 16, 14); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#c86a3a'; c.fillRect(12, -14, 6, 28);
  c.restore();
  c.fillStyle = '#7a4a24'; blob(152, 136, 14, 24, 0.9); blob(100, 128, 13, 24, -0.6);   // paws over the shell
  c.restore();
}
const EMBLEM_URL = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 512; drawEmblem(cv.getContext('2d'), 512, 512, 1); return cv.toDataURL(); })();

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 92px; -webkit-text-stroke-width: 17px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 150px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 11px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; font-size: 96px; color: #ffcf3a; letter-spacing: -1px; }
.sc.plank { text-align: center; background: #8a5a32; border: 8px solid #111; border-radius: 18px; padding: 14px 44px 22px; box-shadow: 0 14px 0 rgba(0,0,0,.3), inset 0 -10px 0 rgba(0,0,0,.18);
  background-image: repeating-linear-gradient(0deg, rgba(0,0,0,.12) 0 4px, transparent 4px 46px); }
.sc.plank b { display: block; font: italic 900 170px/1 'DejaVu Serif', Georgia, serif; color: #fff; -webkit-text-stroke: 16px #111; paint-order: stroke fill; }
.sc.say { font: italic 900 74px/1 'DejaVu Serif', Georgia, serif; color: #ffd43b; -webkit-text-stroke: 13px #111; paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,.35); }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 250px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 28px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big small { display: inline-block; font: 900 80px/1 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.emb img { width: 400px; height: 400px; display: block; filter: drop-shadow(0 12px 0 rgba(0,0,0,.35)); }
.sc.rank { text-align: center; }
.sc.rank .bars { display: inline-flex; flex-direction: column; gap: 14px; background: #6e6a44; border: 7px solid #111; border-radius: 16px; padding: 22px 30px; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.rank .bars s { display: block; width: 150px; height: 26px; background: #f2e6c4; border: 5px solid #111; border-radius: 6px; }
.sc.rank b { display: block; margin-top: 10px; font: 900 170px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 24px #111; paint-order: stroke fill; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.bub { position: relative; background: #fff; border: 8px solid #111; border-radius: 48px; padding: 22px 38px 18px; box-shadow: 0 12px 0 rgba(0,0,0,.3); text-align: center; }
.sc.bub b { display: block; font: 900 84px/1 'Inter Display'; color: #c8322a; }
.sc.bub small { display: block; margin-top: 8px; font: 800 38px/1.1 'Inter Display'; color: #555; }
.sc.bub:after { content: ''; position: absolute; left: 90px; bottom: -46px; border: 24px solid transparent; border-top: 30px solid #111; }
.sc.years { text-align: center; }
.sc.years b { font: 900 140px/1 'DejaVu Serif', Georgia, serif; color: #fff; -webkit-text-stroke: 18px #111; paint-order: stroke fill; text-shadow: 0 10px 0 rgba(0,0,0,.4); letter-spacing: -2px; }
`;
const CARDS = {
  hook: { html: `<i>ITALIA · 1944</i><b>MONTECASSINO</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  title: { html: `<div class="yr">HISTORIA REAL</div><div class="tt">WOJTEK<b>EL OSO SOLDADO</b></div>`, cls: 'title', style: 'left:0; top:120px; width:1080px', anim: 'pop', delay: 0.25 },
  iran: { html: `<i>1942</i><b>IRÁN</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide', delay: 0.5 },
  name: { html: `<b>Wojtek</b>`, cls: 'plank', style: 'left:250px; top:120px', anim: 'slam', rot: -4, delay: 0.42 },
  alegre: { html: `«el guerrero alegre»`, cls: 'say', style: 'left:0; top:420px; width:1080px; text-align:center', anim: 'rise' },
  grow: { html: `<b><span data-count="200" data-dur="0.9" data-delay="0" data-prefix="+"></span></b><small>KILOS</small>`, cls: 'big', style: 'left:0; top:130px; width:1080px', anim: 'pop', delay: 1.85 },
  iraq: { html: `<i>1943</i><b>IRAK</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide', delay: 0.6 },
  egypt: { html: `<i>1944 · RUMBO A ITALIA</i><b>EGIPTO</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  papers: { html: `<i>LIBRETA MILITAR</i>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  cassino: { html: `<i>MAYO DE 1944</i><b class="sm">MONTECASSINO</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  emblem: { html: `<img src="${EMBLEM_URL}">`, cls: 'emb', style: 'left:610px; top:90px', anim: 'slam', rot: 8, delay: 2.3 },
  rank: { html: `<div class="bars"><s></s><s></s></div><b>CABO</b>`, cls: 'rank', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -6, delay: 1.15 },
  scotland: { html: `<i>1946</i><b>ESCOCIA</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide', delay: 1.4 },
  zoo: { html: `<i>1947 · ZOO DE</i><b>EDIMBURGO</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide', delay: 0.8 },
  hello: { html: `<b>¡Cześć, Wojtek!</b><small>«¡hola, Wojtek!» en polaco</small>`, cls: 'bub', style: 'left:150px; top:150px', anim: 'pop', delay: 0.5 },
  years: { html: `<b>1942 – 1963</b>`, cls: 'years', style: 'left:0; top:160px; width:1080px', anim: 'rise', delay: 0.75 },
  edin: { html: `<i>EDIMBURGO</i>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide', delay: 0.9 },
  krak: { html: `<i>CRACOVIA</i>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide', delay: 0.1 },
};

// a canvas-drawn sprite (hearts, notes, stars, bubbles)
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'note') { c.fillStyle = '#ffd43b'; c.beginPath(); c.ellipse(44, 92, 22, 16, -0.4, 0, 7); c.fill(); c.stroke(); c.fillRect(60, 22, 10, 72); c.strokeRect(60, 22, 10, 72); c.beginPath(); c.moveTo(70, 24); c.quadraticCurveTo(104, 34, 98, 66); c.stroke(); }
    else if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'q') txt('?', '#fff');
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'z') txt('Z', '#fff', 100);
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'anger') { c.strokeStyle = '#e8322a'; c.lineWidth = 16; c.lineCap = 'round'; for (const [a, b] of [[[30, 50], [54, 54]], [[50, 30], [54, 54]], [[98, 50], [74, 54]], [[78, 30], [74, 54]], [[30, 78], [54, 74]], [[50, 98], [54, 74]], [[98, 78], [74, 74]], [[78, 98], [74, 74]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
  });
}

// ---------------------------------------------------------------- the story
export async function build(ctx) {
  const { scene, actor, show } = ctx;

  // every set sits far from the others; fog hides the neighbours
  const O = { cas: V(0, 0, 0), iran: V(3000, 0, 0), camp: V(-3000, 0, 0), tent: V(-3000, 0, 3000), iraq: V(0, 0, 3000), port: V(3000, 0, 3000),
    scot: V(0, 0, -3000), zoo: V(-3000, 0, -3000), gar: V(3000, 0, -3000), kra: V(6000, 0, 0) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const W3 = (s, x, y, z) => V(...at(s, x, y, z));
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const sky = K.sky(scene, {});
  const stars = (() => {
    const pts = []; for (let i = 0; i < 700; i++) { const a = hash(i, 1) * Math.PI * 2, e = 0.06 + Math.pow(hash(i, 2), 0.7) * 1.4; pts.push(Math.cos(a) * Math.cos(e) * 420, Math.sin(e) * 420, Math.sin(a) * Math.cos(e) * 420); }
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const s = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false })); s.frustumCulled = false;
    s.onBeforeRender = (r, sc, cam) => s.position.copy(cam.position); scene.add(s); return s;
  })();
  const moon = mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false }), { cast: false }); scene.add(moon);

  // ---------------------------------------------------------------- effects
  const TEX = Object.fromEntries(['heart', 'note', 'star', 'q', 'excl', 'z', 'sweat', 'anger'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 16 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.heart, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind]; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.position.copy(pos); s.scale.setScalar(size); return s; };

  // explosions: fire blobs that bloom and cool, dark smoke that climbs, dirt clods and a flash of light
  const FIRE = Array.from({ length: 30 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, toneMapped: false, depthWrite: false, fog: false })); m.visible = false; scene.add(m); return m; });
  const DIRT = Array.from({ length: 40 }, () => { const m = outline(mesh(new THREE.DodecahedronGeometry(0.12, 0), toonMat('#3e3226'), { cast: false }), 0.01); m.visible = false; scene.add(m); return m; });
  const LIGHTS = Array.from({ length: 4 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  const smoke = new K.Puffs(scene, 520, '#4a4440', { soft: true });
  const haze = new K.Puffs(scene, 200, '#6e6a68', { soft: true });
  const steam = new K.Puffs(scene, 160, '#f2f2ee', { soft: true });
  const dust = new K.Puffs(scene, 60, '#d8c09a', { soft: true });
  let nFire = 0, nDirt = 0, nLight = 0;
  const smokeL = [], hazeL = [], steamL = [], dustL = [];
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  function boom(pos, s, { size = 1, seed = 1, dirt = true, lightI = 60 } = {}) {
    if (s < 0 || s > 4.5) return;
    const k = 1 - Math.exp(-s * 10), fade = 1 - sstep(0.12, 0.7, s);
    if (fade > 0.01) for (let i = 0; i < 6; i++) {
      const m = FIRE[nFire++ % FIRE.length]; m.visible = true;
      const a = hash(i, seed) * 6.28, r = (0.3 + hash(i, seed + 1) * 0.8) * size;
      m.position.set(pos.x + Math.cos(a) * r * k * 0.8, pos.y + (0.3 + hash(i, seed + 2)) * size * k + s * size * 0.9, pos.z + Math.sin(a) * r * k * 0.8);
      m.scale.setScalar(size * (0.45 + hash(i, seed + 3) * 0.6) * (0.35 + k) * (0.55 + 0.45 * fade));
      m.material.opacity = Math.min(1, fade * 1.3);
      m.material.color.setRGB(1, lerp(0.3, 0.95, fade * fade), lerp(0.08, 0.6, fade * fade * fade));
    }
    for (let i = 0; i < 12; i++) {
      const a = hash(i, seed + 5) * 6.28, r = hash(i, seed + 6) * size * 1.2, rise = s * size * (0.7 + hash(i, seed + 7) * 0.8);
      const sz = size * (0.5 + 0.9 * Math.min(1, s * 1.4)) * (0.6 + hash(i, seed + 8) * 0.6) * (1 - sstep(3.2, 4.5, s));
      if (s > 0.06) smokeL.push({ x: pos.x + Math.cos(a) * r * (0.5 + k), y: pos.y + size * 0.5 + rise + hash(i, seed + 9) * size, z: pos.z + Math.sin(a) * r * (0.5 + k), s: sz, r: i + s * 0.3 });
    }
    if (dirt) for (let i = 0; i < 10; i++) {
      const a = hash(i, seed + 11) * 6.28, v = (3 + hash(i, seed + 12) * 5) * Math.sqrt(size), vy = (5 + hash(i, seed + 13) * 6) * Math.sqrt(size);
      const y = pos.y + vy * s - 4.9 * s * s; if (y < -0.1) continue;
      const m = DIRT[nDirt++ % DIRT.length]; m.visible = true;
      m.position.set(pos.x + Math.cos(a) * v * s * 0.5, y, pos.z + Math.sin(a) * v * s * 0.5); m.rotation.set(s * 7 + i, s * 5, i); m.scale.setScalar(size * (0.5 + hash(i, seed + 14)));
    }
    if (lightI) light(pos.clone().add(V(0, size, 0)), '#ffa050', lightI * size * Math.exp(-s * 5), 40 * size);
  }
  // a gun firing: flash at the muzzle and a puff of smoke
  function muzzle(pos, dir, s, { size = 1 } = {}) {
    if (s < 0 || s > 3) return;
    const f = 1 - sstep(0, 0.12, s);
    if (f > 0.01) for (let i = 0; i < 3; i++) { const m = FIRE[nFire++ % FIRE.length]; m.visible = true; m.position.copy(pos).addScaledVector(dir, (0.3 + i * 0.35) * size); m.scale.setScalar(size * (0.5 - i * 0.12) * (0.6 + f)); m.material.opacity = f; m.material.color.setRGB(1, 0.85, 0.5); }
    for (let i = 0; i < 8; i++) smokeL.push({ x: pos.x + dir.x * (0.5 + i * 0.3) * size + (hash(i, 3) - 0.5) * 0.5, y: pos.y + dir.y * i * 0.2 + s * 0.6 + hash(i, 4) * 0.3, z: pos.z + dir.z * (0.5 + i * 0.3) * size + (hash(i, 5) - 0.5) * 0.5, s: size * (0.3 + Math.min(1, s * 2) * 0.6) * (1 - sstep(2, 3, s)), r: i });
    if (f > 0.01) light(pos, '#ffc070', 30 * f * size, 25);
  }
  // slow-drifting battle haze around a point
  function hazeAround(c, t, n = 30, { r = 14, y = 0.5, s = 3, seed = 2 } = {}) {
    for (let i = 0; i < n; i++) { const a = hash(i, seed) * 6.28, d = 3 + hash(i, seed + 1) * r; hazeL.push({ x: c.x + Math.cos(a) * d + ((t * 0.4 + hash(i, seed + 2) * 20) % 20) - 10, y: c.y + y + hash(i, seed + 3) * 2.5, z: c.z + Math.sin(a) * d, s: s * (0.6 + hash(i, seed + 4)), sy: 0.5, r: i }); }
  }
  // rain and snow: streaks or flakes in a box around a point
  const RAIN_N = 2200;
  const rainGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(RAIN_N * 6), 3));
  const rainL = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#d8e2ea', transparent: true, opacity: 0.55 })); rainL.frustumCulled = false; scene.add(rainL);
  function rain(c, t, { box: bx = 30, h = 14 } = {}) {
    rainL.visible = true; const p = rainGeo.attributes.position;
    for (let i = 0; i < RAIN_N; i++) { const x = c.x + (hash(i, 1) - 0.5) * bx, z = c.z + (hash(i, 2) - 0.5) * bx, y = c.y + h - ((t * 11 + hash(i, 3) * h) % h); p.setXYZ(i * 2, x, y, z); p.setXYZ(i * 2 + 1, x + 0.04, y - 0.42, z + 0.02); }
    p.needsUpdate = true;
  }
  const SNOW_N = 1800;
  const snowGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(SNOW_N * 3), 3));
  const snowP = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.07, transparent: true, opacity: 0.9 })); snowP.frustumCulled = false; scene.add(snowP);
  function snow(c, t, { box: bx = 16, h = 9 } = {}) {
    snowP.visible = true; const p = snowGeo.attributes.position;
    for (let i = 0; i < SNOW_N; i++) { const y = c.y + h - ((t * 0.9 + hash(i, 3) * h) % h); p.setXYZ(i, c.x + (hash(i, 1) - 0.5) * bx + Math.sin(t * 0.8 + i) * 0.3, y, c.z + (hash(i, 2) - 0.5) * bx + Math.cos(t * 0.6 + i * 1.3) * 0.3); }
    p.needsUpdate = true;
  }
  // water from the shower rose
  const WATER_N = 90;
  const waterGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(WATER_N * 6), 3));
  const waterL = new THREE.LineSegments(waterGeo, new THREE.LineBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.8 })); waterL.frustumCulled = false; scene.add(waterL);
  function water(o, t, h = 1.6) {
    waterL.visible = true; const p = waterGeo.attributes.position;
    for (let i = 0; i < WATER_N; i++) { const a = hash(i, 1) * 6.28, r = hash(i, 2) * 0.16, f = (t * 3 + hash(i, 3)) % 1, y = o.y - f * h, sp = 1 + f * 1.5; p.setXYZ(i * 2, o.x + Math.cos(a) * r * sp, y, o.z + Math.sin(a) * r * sp); p.setXYZ(i * 2 + 1, o.x + Math.cos(a) * r * sp, y - 0.12, o.z + Math.sin(a) * r * sp); }
    p.needsUpdate = true;
  }
  // a Polish flag on a pole
  const polishTex = canvasTex(160, 100, (c, W, H) => { c.fillStyle = '#f6f4ee'; c.fillRect(0, 0, W, H / 2); c.fillStyle = '#d0223a'; c.fillRect(0, H / 2, W, H / 2); });
  const plFlag = (h = 6, s = 1.6) => { const f = SW.flag(h, s); f.cloth.material = toonMat('#ffffff', { map: polishTex, side: THREE.DoubleSide }); f.cloth.scale.y = 0.62; return f; };
  const flags = [];

  // ================================================================ Monte Cassino: the guns under the mountain (smoky dusk)
  const cas = G.cas;
  const truckA = K.oldTruck({ paint: '#5a6040' }), truckB = K.oldTruck({ paint: '#5a6040' });
  const gun1 = WR.fieldGun(), gun2 = WR.fieldGun();
  const emblemCv = document.createElement('canvas'); emblemCv.width = emblemCv.height = 256;
  const emblemTex = new THREE.CanvasTexture(emblemCv); emblemTex.colorSpace = THREE.SRGBColorSpace;
  const emblemPlane = mesh(new THREE.PlaneGeometry(0.72, 0.72), toonMat('#ffffff', { map: emblemTex, transparent: true }), { cast: false });
  let emblemK = -1;
  const brush = new THREE.Group(); { brush.add(F.box(0.03, 0.03, 0.26, '#a87a4a', 0, 0, 0, 0.004)); const tip = mesh(new THREE.ConeGeometry(0.025, 0.07, 8), toonMat('#7a4a24')); tip.rotation.x = Math.PI / 2; tip.position.z = 0.16; brush.add(tip); } scene.add(brush);
  {
    K.ground(cas, { size: 1600, base: '#76664e', specks: ['#665640', '#86765c', '#564836', '#968466', '#5e5a44'], n: 2600, repeat: 150, seed: 11 });
    K.patch(cas, 70, 5, (c, W, H) => { c.fillStyle = '#5e4e3a'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(30,22,14,0.35)'; for (let i = 0; i < 40; i++) c.fillRect(0, H * 0.25 + Math.sin(i) * 6, W, 4); for (let i = 0; i < 40; i++) c.fillRect(0, H * 0.72 + Math.cos(i) * 6, W, 4); }, { x: -2, z: -1.2, y: 0.012, res: [1024, 128] });
    // Monte Cassino with the ruined abbey on top
    const hillG = K.blobGeo(1, 77, 3, 0.1); hillG.scale(170, 98, 120);
    const hill = mesh(hillG, K.std('#66684e', { flatShading: true }), { cast: false }); hill.position.set(30, -18, -330); cas.add(hill);
    const abbey = WR.abbeyRuin(); abbey.scale.setScalar(0.95); abbey.position.set(30, 77, -322); cas.add(abbey);
    WR.mountains(cas, { seed: 5, n: 22, dist: 500, arc: Math.PI * 1.5, center: 0, h: [60, 140], colors: ['#5a5e4c', '#6a6c56', '#8a8a76'], line: 0.86 });
    WR.mountains(cas, { seed: 9, n: 12, dist: 420, arc: Math.PI * 0.8, center: Math.PI, h: [40, 80], colors: ['#5a5e4c', '#6a6c56', '#7a7a66'], line: 0.95 });
    truckA.group.position.set(-7, 0, -1.6); truckA.group.rotation.y = -Math.PI / 2; cas.add(truckA.group);
    for (let i = 0; i < 4; i++) { const c = WR.shellCrate(); c.position.set(-5.9 + (i % 2) * 0.9, 1.05 + Math.floor(i / 2) * 0.33, -1.6); c.rotation.y = Math.PI / 2; cas.add(c); }
    gun1.group.position.set(5.5, 0, -6.5); gun1.group.rotation.y = Math.PI + 0.1; cas.add(gun1.group);
    gun2.group.position.set(12, 0, -5); gun2.group.rotation.y = Math.PI - 0.2; cas.add(gun2.group);
    WR.sandbags(cas, [[2.8, -4.6], [2.4, -7.2], [3.8, -9.8], [7.2, -9.8], [8.6, -7.2], [8.2, -4.8]]);
    WR.sandbags(cas, [[9.6, -3.4], [9.3, -6.0], [10.8, -8.2], [13.6, -8.0], [15.0, -5.6]]);
    WR.sandbags(cas, [[-3.5, 3.6], [0.5, 4.0], [3.5, 3.4]], { rows: 2 });
    for (const [x, z, r, n] of [[3.4, -3.2, 0.2, 3], [4.4, -3.4, -0.1, 2], [10.2, -2.4, 0.4, 2]]) for (let i = 0; i < n; i++) { const c = WR.shellCrate(); c.position.set(x, i * 0.33, z); c.rotation.y = r + i * 0.15; cas.add(c); }
    for (const [x, z] of [[2.4, -2.6], [-2.2, -3.4], [8.6, -1.4]]) { const c = K.crate('AMUNICJA'); c.position.set(x, 0, z); c.rotation.y = x; cas.add(c); }
    for (const [x, z, r] of [[-2, -9, 2], [9, 2.4, 1.6], [-10, 6, 2.2], [15, -12, 2.6], [-0.5, 8.5, 1.4], [-14, -14, 3], [20, 4, 2.4], [-20, -2, 2.8]]) WR.crater(cas, x, z, r);
    for (const [x, z, s] of [[-4, -13, 1.2], [13, -15, 1], [-15, -5, 1.4], [3, -22, 1.1], [24, -9, 1.3], [-24, -18, 1.5], [-9, 9, 0.9]]) { const t = WR.deadTree(Math.round(x * 3 + z), s); t.position.set(x, 0, z); cas.add(t); }
    // a shelled farmhouse: broken walls with a window hole
    const wallM = toonMat('#b8ac94');
    for (const [x, z, w, h, r] of [[-13, -10, 6, 3.4, 0.2], [-15.8, -12.6, 5, 2.2, 1.77], [-11, -12.8, 3.5, 1.6, 0.1], [17, -16, 5, 2.8, -0.3]]) { const b = box(w, h, 0.5, wallM, 0, h / 2, 0, 0.016); b.position.set(x, h / 2, z); b.rotation.y = r; cas.add(b); }
    WR.rocks(cas, [[-12, -8, 1.0, 0.5], [-11.2, -9.2, 0.7], [16, -13, 0.8], [-13.6, -11, 0.9, 0.4], [1.5, -14, 1.2, 0.5], [-6, -16, 1, 0.6]], '#9a8e78', { seed: 4 });
    // the second truck, parked for the painting (its left door faces +z)
    truckB.group.position.set(-16, 0, 8); truckB.group.rotation.y = Math.PI / 2; cas.add(truckB.group);
    emblemPlane.position.set(-15.62, 1.3, 8.99); cas.add(emblemPlane);
    for (const [x, z] of [[-21, 10], [-10, 15], [-25, 16]]) { const t = WR.ridgeTent({ color: '#8a8460', seed: x }); t.position.set(x, 0, z); t.rotation.y = Math.PI + x * 0.02; cas.add(t); }
    const f = plFlag(6, 1.5); f.group.position.set(-13, 0, 15); cas.add(f.group); flags.push(f);
  }

  // ================================================================ Persia, 1942: a dusty road with a convoy
  const ir = G.iran;
  const sack = new THREE.Group();
  {
    K.ground(ir, { size: 1600, base: '#c8a87c', specks: ['#b8986c', '#d8b88a', '#a88a60', '#e0c49a'], n: 2600, repeat: 150, seed: 7 });
    K.patch(ir, 120, 7, (c, W, H) => { c.fillStyle = '#d8bc90'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(120,90,60,0.3)'; for (let i = 0; i < 70; i++) c.fillRect(0, H * (0.2 + 0.6 * hash(i, 4)), W, 2); }, { x: 0, z: -1, y: 0.012, res: [1024, 128] });
    WR.mountains(ir, { seed: 3, n: 24, dist: 420, arc: Math.PI * 2, h: [70, 160], colors: ['#9a7656', '#aa865e', '#efe8dc'], line: 0.8 });
    for (const [x, z, w, d, h, col] of [[-16, -12, 7, 5, 3.6, '#c8a678'], [-8, -11, 5, 5, 3.0, '#d0ae82'], [-1, -12.5, 7.5, 6, 4.2, '#c09c70'], [7, -11, 5, 5, 3.2, '#ccaa7e'], [14, -12, 6.5, 5, 3.8, '#c4a074'], [22, -11.5, 5, 5, 3.0, '#d0ae82'], [-24, -11, 6, 5, 3.4, '#c8a678']]) { const a = WR.adobe({ w, d, h, color: col, seed: x }); a.position.set(x, 0, z); ir.add(a); }
    for (let i = 0; i < 14; i++) { const p = WR.poplar(i + 3, 0.9 + hash(i, 2) * 0.3); p.position.set(-26 + i * 4.2, 0, -5.5 - hash(i, 3) * 0.8); ir.add(p); }
    for (let i = 0; i < 8; i++) { const p = WR.poplar(i + 30, 0.8 + hash(i, 4) * 0.3, '#7a8e44'); p.position.set(-30 + i * 8 + hash(i, 5) * 3, 0, 14 + hash(i, 6) * 6); ir.add(p); }
    for (let i = 0; i < 3; i++) { const tk = K.oldTruck({ paint: '#b8a070', trim: '#4a4030' }); tk.group.position.set(7 + i * 7.5, 0, -1.2); tk.group.rotation.y = -Math.PI / 2; ir.add(tk.group); }
    ir.add(box(4, 0.5, 0.55, '#b89a70', 0, 0.25, 3.0, 0.014));        // a low mud wall to sit on
    ir.add(box(1.2, 0.9, 0.55, '#a88a62', -2.4, 0.45, 3.0, 0.014));
    WR.rocks(ir, [[-4, 5, 0.5], [4, 6, 0.6], [-6, -3, 0.4], [9, 4, 0.5]], '#a88e6c', { seed: 6 });
    // the sack the cub comes in
    const sg = new THREE.CylinderGeometry(0.2, 0.25, 0.4, 16, 3, true); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (1 + 0.15 * Math.sin(i * 1.7) * (y > 0 ? 1 : 0.3))); } sg.computeVertexNormals(); }
    const sm = outline(mesh(sg, toonMat('#c8b080', { side: THREE.DoubleSide })), 0.012); sm.position.y = 0.2; sack.add(sm);
    const sb = mesh(new THREE.CircleGeometry(0.25, 16), toonMat('#b8a070')); sb.rotation.x = -Math.PI / 2; sb.position.y = 0.01; sack.add(sb);
    const rim = mesh(new THREE.TorusGeometry(0.21, 0.035, 6, 18), toonMat('#b8a070')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.4; sack.add(rim);
    scene.add(sack);
  }

  // ================================================================ the desert camp (Iraq / Palestine)
  const cp = G.camp;
  const fire = new THREE.Group();
  {
    K.ground(cp, { size: 1600, base: '#d4b88a', specks: ['#c4a87a', '#e2c89a', '#b89a6c', '#e8d2aa'], n: 2600, repeat: 150, seed: 9 });
    WR.mountains(cp, { seed: 13, n: 16, dist: 460, arc: Math.PI * 2, h: [30, 70], colors: ['#c09a6a', '#caa676', '#d8bc90'], line: 0.95 });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const t = WR.ridgeTent({ color: i % 2 ? '#a89a6a' : '#9a9064', seed: r * 5 + i }); t.position.set(-10 + i * 5, 0, -8 - r * 6); t.rotation.y = (hash(i, r) - 0.5) * 0.1; cp.add(t); }
    for (const [x, z, s] of [[-14, -4, 1.0], [12, -6, 1.1], [16, 4, 0.9], [-16, 6, 1.2], [8, -24, 1.0], [-6, -28, 1.1], [22, -14, 1.0]]) { const p = WR.palm(Math.round(x * 7 + z), s); p.position.set(x, 0, z); cp.add(p); }
    const tk = K.oldTruck({ paint: '#9a8a5a' }); tk.group.position.set(9, 0, 1); tk.group.rotation.y = -0.6; cp.add(tk.group);
    const f = plFlag(7, 1.7); f.group.position.set(-3, 0, -3.5); cp.add(f.group); flags.push(f);
    // the canteen: crates for tables and stools
    cp.add(box(1.4, 0.75, 0.9, '#8a7448', 4, 0.375, 4.5, 0.014));
    for (const [x, z] of [[2.8, 4.6], [5.2, 4.4], [4, 5.6]]) cp.add(box(0.5, 0.45, 0.45, '#7a6440', x, 0.225, z, 0.012));
    for (let i = 0; i < 4; i++) { const b = WR.bottle('beer'); b.position.set(3.6 + i * 0.25, 0.75, 4.3 + (i % 2) * 0.2); cp.add(b); }
    for (const [x, z] of [[-6, 3], [-6.6, 3.4], [-6.2, 2.4]]) { const d = WR.shellCrate('RATIONS', 0); d.position.set(x, 0, z); d.rotation.y = x; cp.add(d); }
    for (const [x, z] of [[7, -2], [7.6, -2.3]]) cp.add(F.box(0.6, 0.9, 0.6, '#5a6a4a', x, 0.45, z, 0.012));
    // the campfire ring
    fire.position.set(-2, 0, 6); cp.add(fire);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28; const st = mesh(K.blobGeo(0.16, i + 4, 1, 0.2), toonMat('#8a8478')); st.position.set(Math.cos(a) * 0.6, 0.08, Math.sin(a) * 0.6); fire.add(outline(st, 0.008)); }
    for (let i = 0; i < 4; i++) { const l = F.box(0.9, 0.12, 0.12, '#5a3a22', 0, 0.12, 0, 0.008); l.rotation.y = i * 0.8; fire.add(l); }
    fire.userData.flames = [0, 1, 2].map((i) => { const m = mesh(new THREE.ConeGeometry(0.22 - i * 0.05, 0.7 - i * 0.12, 8), new THREE.MeshBasicMaterial({ color: ['#ff8a2a', '#ffb83a', '#fff0a0'][i], transparent: true, opacity: 0.92, toneMapped: false }), { cast: false }); m.position.y = 0.4; fire.add(m); return m; });
    cp.add(box(0.5, 0.45, 0.45, '#7a6440', -2.0, 0.225, 8.0, 0.012));   // your seat by the fire
    // washing line between tents
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(-13, 1.8, -2), V(-8, 1.6, -2.4)]), new THREE.LineBasicMaterial({ color: '#2a2a2a' })); cp.add(line);
    for (let i = 0; i < 4; i++) cp.add(box(0.45, 0.55, 0.02, ['#e8e2d0', '#8a8458', '#e8e2d0', '#6a6a8a'][i], -12.2 + i * 1.1, 1.45, -2.1 - i * 0.08, 0.006));
  }

  // ================================================================ inside your tent at night
  const tn = G.tent;
  {
    const W = 4.4, D = 6, Ht = 3.0;
    const floor = mesh(new THREE.PlaneGeometry(40, 40), toonMat('#4a3e2c'), { cast: false }); floor.rotation.x = -Math.PI / 2; tn.add(floor);
    const tent = WR.ridgeTent({ w: W, d: D, h: Ht, color: '#9a8c60' }); tn.add(tent);
    // two cots, blankets, a kit bag, a rifle against the pole, a lantern on the ridge
    for (const x of [-0.9, 1.0]) { tn.add(box(0.8, 0.08, 2.0, '#6a6040', x, 0.45, -0.6, 0.012)); for (const [dx, dz] of [[-0.35, -0.9], [0.35, -0.9], [-0.35, 0.9], [0.35, 0.9]]) tn.add(box(0.04, 0.45, 0.04, '#4a3a22', x + dx, 0.22, -0.6 + dz, 0.004)); }
    const bag = mesh(new THREE.CapsuleGeometry(0.22, 0.4, 6, 12), toonMat('#7a7450')); bag.rotation.z = Math.PI / 2; bag.position.set(1.6, 0.22, 1.4); tn.add(outline(bag, 0.01));
    const rifle = F.box(0.06, 1.1, 0.08, '#5a3a22', 0, 0, 0, 0.006); rifle.position.set(0.18, 0.6, -2.9); rifle.rotation.z = 0.15; tn.add(rifle);
    const lantern = new THREE.Group(); lantern.position.set(0, Ht - 0.5, 0.4); tn.add(lantern);
    lantern.add(F.box(0.16, 0.22, 0.16, '#2a2a2a', 0, 0, 0, 0.006));
    const glow = mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false })); lantern.add(glow);
    const L = new THREE.PointLight('#ffc878', 5, 9, 1.4); L.position.set(0, -0.1, 0); lantern.add(L);
    const cup = WR.bottle('beer'); cup.scale.setScalar(0.9); cup.position.set(-1.6, 0, 1.0); tn.add(cup);
  }

  // ================================================================ Iraq at night: the shower hut
  const iq = G.iraq;
  const hut = WR.showerHut();
  const lampL = new THREE.PointLight('#ffd08a', 6, 14, 1.3);
  const hutL = new THREE.PointLight('#ffe2b0', 3.5, 6, 1.4);
  {
    K.ground(iq, { size: 1600, base: '#a88e68', specks: ['#987e58', '#b89e78', '#887050'], n: 2000, repeat: 150, seed: 13 });
    WR.mountains(iq, { seed: 17, n: 14, dist: 440, arc: Math.PI * 2, h: [20, 50], colors: ['#7a6a52', '#8a7a5e', '#9a8a6a'], line: 0.95 });
    iq.add(hut.group);
    const pole = F.box(0.12, 3.4, 0.12, '#5a4a32', 2.4, 1.7, 2.6, 0.008); iq.add(pole);
    const bulb = mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff0c0', toneMapped: false })); bulb.position.set(2.2, 3.3, 2.6); iq.add(bulb);
    const shade = mesh(new THREE.ConeGeometry(0.28, 0.18, 14, 1, true), toonMat('#3a3a3a', { side: THREE.DoubleSide })); shade.position.set(2.2, 3.42, 2.6); iq.add(shade);
    lampL.position.set(2.2, 3.2, 2.6); iq.add(lampL);
    hutL.position.set(0.6, 2.2, 0.4); iq.add(hutL);
    for (let i = 0; i < 6; i++) { const t = WR.ridgeTent({ color: '#8a8060', seed: i }); t.position.set(-12 + i * 5, 0, -10 - (i % 2) * 3); iq.add(t); }
    for (const [x, z] of [[-7, -3], [8, -6], [10, 4], [-10, 6]]) { const p = WR.palm(Math.round(x * 5 + z), 1); p.position.set(x, 0, z); iq.add(p); }
    for (const [x, z] of [[-2.4, 1.8], [-2.9, 2.2]]) iq.add(F.box(0.6, 0.9, 0.6, '#4a5a4a', x, 0.45, z, 0.012));
    const towel = box(0.5, 0.8, 0.03, '#e8e2d0', 1.62, 1.5, 0.3, 0.006); towel.rotation.y = Math.PI / 2; iq.add(towel);
  }

  // ================================================================ Alexandria harbour, 1944
  const pt = G.port;
  const shipG = WR.ship(74);
  const cr = WR.crane();
  const noSign = F.sign(['NO ANIMALS', 'ALLOWED ON BOARD'], 1.5, 0.75, { bg: '#f4ecd8', fg: '#b8221a', border: 26, font: '900 150px "DejaVu Sans"' });
  const desk = new THREE.Group();
  const bookCv = document.createElement('canvas'); bookCv.width = 768; bookCv.height = 512;
  const bookTex = new THREE.CanvasTexture(bookCv); bookTex.colorSpace = THREE.SRGBColorSpace; bookTex.anisotropy = 4;
  let bookKey = '';
  {
    const sea = mesh(new THREE.PlaneGeometry(1600, 1600), K.std('#2f6c8e', { roughness: 0.4 }), { cast: false }); sea.rotation.x = -Math.PI / 2; sea.position.y = -1.0; pt.add(sea);
    const quayT = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#c8bca4'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(80,70,60,0.35)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * W / 4, 0); c.lineTo(i * W / 4, H); c.stroke(); c.beginPath(); c.moveTo(0, i * H / 4); c.lineTo(W, i * H / 4); c.stroke(); } for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(90,80,70,${0.05 + hash(i, 1) * 0.08})`; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 3, 3); } }, { repeat: [30, 20] });
    const quay = mesh(new THREE.BoxGeometry(240, 2, 160), toonMat('#ffffff', { map: quayT })); quay.position.set(0, -1, 70); pt.add(quay);
    quay.receiveShadow = true;
    shipG.position.set(4, -1.0, -17); pt.add(shipG);
    // gangway from the quay up to the deck, with rails
    const g0 = V(0, 0.05, -9.6), g1 = V(9, 5.6, -11.6), gl = g0.distanceTo(g1);
    const gw = new THREE.Group(); gw.position.copy(g0.clone().lerp(g1, 0.5)); pt.add(gw); gw.lookAt(g1.clone().add(O.port));
    gw.add(box(1.0, 0.08, gl, '#8a6a44', 0, 0, 0, 0.012));
    for (const s of [-1, 1]) { gw.add(box(0.05, 0.05, gl, '#d8d8d0', s * 0.5, 0.9, 0, 0.006)); for (let i = 0; i < 9; i++) gw.add(box(0.04, 0.9, 0.04, '#d8d8d0', s * 0.5, 0.45, -gl / 2 + i * gl / 8, 0.004)); }
    for (let i = 0; i < 9; i++) { const b = F.box(0.3, 0.5, 0.3, '#2a2a2a', -30 + i * 7, 0.25, -9.6, 0.01); pt.add(b); }
    cr.group.position.set(18, 0, -6); cr.group.rotation.y = Math.PI + 0.4; pt.add(cr.group);
    for (const [x, z, n] of [[12, -3, 6], [-10, -2, 4], [24, 2, 5]]) for (let i = 0; i < n; i++) { const c = K.crate(i % 2 ? 'W.D.' : 'POLSKA'); c.position.set(x + (i % 3) * 0.95, Math.floor(i / 3) * 0.5, z + (i % 2) * 0.1); pt.add(c); }
    for (let i = 0; i < 8; i++) { const s = mesh(new THREE.SphereGeometry(0.3, 12, 8), toonMat('#d8c8a0')); s.scale.set(1.2, 0.6, 0.8); s.position.set(-14 + (i % 4) * 0.6, 0.18 + Math.floor(i / 4) * 0.32, 3 + (i % 2) * 0.2); pt.add(outline(s, 0.008)); }
    for (let i = 0; i < 9; i++) { const p = WR.palm(i + 50, 1.1); p.position.set(-30 + i * 8, 0, 16 + hash(i, 7) * 3); pt.add(p); }
    for (let i = 0; i < 10; i++) { const a = WR.adobe({ w: 6 + hash(i, 1) * 4, d: 6, h: 4 + hash(i, 2) * 5, color: ['#ece6d8', '#e8dcc4', '#f2ece0'][i % 3], seed: i + 70, door: false }); a.position.set(-40 + i * 9, 0, 28 + hash(i, 3) * 4); pt.add(a); }
    const minaret = new THREE.Group(); minaret.position.set(14, 0, 34); pt.add(minaret);
    minaret.add(F.box(3, 6, 3, '#ece6d8', 0, 3, 0, 0.02));
    const mt = mesh(new THREE.CylinderGeometry(1.0, 1.2, 16, 12), toonMat('#ece6d8')); mt.position.y = 12; minaret.add(outline(mt, 0.02));
    const bal = mesh(new THREE.CylinderGeometry(1.6, 1.4, 0.5, 12), toonMat('#d8cbb0')); bal.position.y = 17; minaret.add(outline(bal, 0.02));
    const cone = mesh(new THREE.ConeGeometry(1.1, 3, 12), toonMat('#6a9a7a')); cone.position.y = 21.5; minaret.add(outline(cone, 0.02));
    // the sign at the foot of the gangway and the clerk's desk
    noSign.position.set(-1.4, 1.7, -9.3); pt.add(outline(noSign, 0.008));
    pt.add(F.box(0.08, 1.4, 0.08, '#5a4a3a', -1.4, 0.7, -9.36, 0.006));
    desk.position.set(-7, 0, -4); pt.add(desk);
    desk.add(box(1.4, 0.06, 0.8, '#7a5a3a', 0, 0.76, 0, 0.012));
    for (const [x, z] of [[-0.62, -0.32], [0.62, -0.32], [-0.62, 0.32], [0.62, 0.32]]) desk.add(F.box(0.05, 0.76, 0.05, '#5a3a22', x, 0.38, z, 0.004));
    const bk = mesh(new THREE.BoxGeometry(0.6, 0.02, 0.4), [toonMat('#efe6cc'), toonMat('#efe6cc'), toonMat('#ffffff', { map: bookTex }), toonMat('#efe6cc'), toonMat('#efe6cc'), toonMat('#efe6cc')]); bk.position.set(0, 0.8, 0.05); desk.add(outline(bk, 0.004));
    const pad = F.box(0.14, 0.03, 0.1, '#2a2a3a', 0.45, 0.8, 0.15, 0.004); desk.add(pad);
    const pen = F.box(0.012, 0.012, 0.16, '#1a1a1a', -0.4, 0.8, 0.2, 0.002); pen.rotation.y = 0.6; desk.add(pen);
    desk.add(box(0.5, 0.45, 0.45, '#7a5a3a', 0, 0.225, -0.75, 0.01));
  }
  function drawBook(n, paw, scr) {
    const key = `${n}|${paw.toFixed(2)}|${scr.toFixed(2)}`; if (key === bookKey) return; bookKey = key;
    const c = bookCv.getContext('2d'), W = bookCv.width, H = bookCv.height;
    c.fillStyle = '#efe6cc'; c.fillRect(0, 0, W, H); c.fillStyle = '#d4c8aa'; c.fillRect(W / 2 - 4, 0, 8, H);
    c.strokeStyle = '#b8322a'; c.lineWidth = 6; c.strokeRect(40, 40, W / 2 - 80, H - 80);
    c.fillStyle = '#3a2a1a'; c.textAlign = 'center'; c.font = '900 40px "DejaVu Serif"'; c.fillText('LIBRETA', W / 4, 200); c.fillText('MILITAR', W / 4, 250);
    c.font = '700 24px "DejaVu Serif"'; c.fillText('II CUERPO POLACO', W / 4, 320); c.fillText('22.ª COMPAÑÍA', W / 4, 356);
    c.textAlign = 'left'; c.font = '700 30px "DejaVu Serif"';
    const rows = [['NOMBRE', 'Wojtek'], ['RANGO', 'Soldado'], ['NÚMERO', '']];
    rows.forEach(([l, v], i) => { const y = 130 + i * 110; c.fillStyle = '#3a2a1a'; c.fillText(l + ':', W / 2 + 34, y); c.fillRect(W / 2 + 34, y + 44, W / 2 - 74, 3);
      if (i < n && v) { c.fillStyle = '#1a2a6a'; c.font = 'italic 900 50px "DejaVu Serif"'; c.fillText(v, W / 2 + 60, y + 36); c.font = '700 30px "DejaVu Serif"'; } });
    if (scr > 0) { c.strokeStyle = '#1a2a6a'; c.lineWidth = 6; c.beginPath(); for (let x = 0; x < 200 * scr; x += 4) c.lineTo(W / 2 + 70 + x, 130 + 2 * 110 + 30 + Math.sin(x * 0.18) * 12 - (x % 40 < 20 ? 6 : -6)); c.stroke(); }
    if (paw > 0) { c.save(); c.globalAlpha = Math.min(1, paw * 1.5); c.fillStyle = '#2a2a5a'; c.translate(W * 0.8, H * 0.8); c.rotate(-0.25); c.beginPath(); c.ellipse(0, 18, 44, 34, 0, 0, 7); c.fill(); for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(k * 22, -34 - (2 - Math.abs(k)) * 8, 12, 15, k * 0.2, 0, 7); c.fill(); } c.restore(); }
    bookTex.needsUpdate = true;
  }

  // ================================================================ Scotland, 1946: Nissen huts in the rain, and the village
  const sc = G.scot;
  const sheepL = [];
  {
    K.ground(sc, { size: 1600, base: '#5e7c44', specks: ['#4e6c38', '#6e8c50', '#56743e', '#7a9858'], n: 2600, repeat: 150, seed: 21 });
    K.patch(sc, 4, 60, (c, W, H) => { c.fillStyle = '#6a5a44'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(160,170,180,0.35)'; for (let i = 0; i < 30; i++) { c.beginPath(); c.ellipse(hash(i, 1) * W, hash(i, 2) * H, 20, 8, 0, 0, 7); c.fill(); } }, { x: 0, z: -10, y: 0.012, res: [128, 1024] });
    SW.hills(sc, [[-80, -120, 60, 30], [40, -160, 80, 42], [140, -90, 70, 34], [-160, -60, 70, 28], [-40, -220, 90, 50], [100, 60, 70, 26], [-120, 80, 60, 24]], '#5a7a40');
    WR.mountains(sc, { seed: 23, n: 14, dist: 480, arc: Math.PI * 2, h: [40, 80], colors: ['#5a6a44', '#6a7450', '#8a8a74'], line: 0.9 });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const n = WR.nissen(); n.position.set(s * 7.6, 0, -6 - i * 9); n.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; sc.add(n); }
    // dry-stone dykes and the village street at x 30..60
    WR.rocks(sc, Array.from({ length: 40 }, (_, i) => [-14 - (i % 20) * 0.1, 6 - i * 1.2, 0.5, 0.45]), '#8a8a82', { seed: 8, th: 0.01 });
    for (let i = 0; i < 6; i++) { const ct = WR.cottage({ w: 6 + hash(i, 1) * 2, stone: ['#9a948a', '#a8a090', '#8e8a82'][i % 3], door: ['#8a2a2a', '#2a5a8a', '#2a6a3a', '#c8a040'][i % 4] }); ct.position.set(30 + i * 7.6, 0, -6); sc.add(ct); }
    K.patch(sc, 60, 7, (c, W, H) => { c.fillStyle = '#7a7a76'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(40,40,40,0.3)'; c.lineWidth = 2; for (let y = 0; y < H; y += 16) for (let x = (y / 16) % 2 ? 0 : 10; x < W; x += 20) c.strokeRect(x, y, 20, 16); }, { x: 48, z: -1, y: 0.012, res: [2048, 256] });
    for (let i = 0; i < 9; i++) { const sh = WR.sheep(i + 2); sh.root.position.set(-24 + hash(i, 1) * 10, 0, -4 - hash(i, 2) * 20); sh.root.rotation.y = hash(i, 3) * 6; sc.add(sh.root); sheepL.push(sh); }
    for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(SW.pine(i + 40, 1.4), K.std('#ffffff', { vertexColors: true, flatShading: true })); p.position.set(20 + i * 9, 0, -16 - hash(i, 5) * 6); sc.add(p); }
  }

  // ================================================================ Edinburgh Zoo, 1947-63
  const zo = G.zoo;
  const snowCover = new THREE.Group();
  {
    K.ground(zo, { size: 1600, base: '#6a8a4a', specks: ['#5a7a3a', '#7a9a5a', '#62824a'], n: 2400, repeat: 150, seed: 25 });
    K.patch(zo, 16, 10, (c, W, H) => { c.fillStyle = '#a89a80'; c.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${hash(i, 1) > 0.5 ? '255,250,240' : '80,70,60'},0.12)`; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 5, 5); } }, { x: 0, z: -3.5, y: 0.012 });
    WR.rocks(zo, [[-6, -8, 2.2, 2.6], [-3, -9, 2.4, 3.0], [0.5, -9.2, 2.6, 3.4], [4, -8.8, 2.2, 2.8], [7, -7.6, 2.0, 2.4], [-7.6, -5, 1.6, 2.0], [7.8, -4.6, 1.5, 1.8]], '#9a9284', { seed: 12, th: 0.018 });
    WR.rocks(zo, [[-1.5, -3, 1.3, 0.9], [-2.6, -3.6, 0.9, 0.7], [-0.4, -3.8, 0.8, 0.6]], '#a8a090', { seed: 14 });
    const pool = mesh(new THREE.CircleGeometry(1.6, 28), K.std('#4a8aa8', { roughness: 0.3 }), { cast: false }); pool.rotation.x = -Math.PI / 2; pool.position.set(3, 0.03, -2.6); pool.scale.set(1.3, 1, 1); zo.add(pool);
    const prim = mesh(new THREE.TorusGeometry(1.6, 0.14, 6, 28), toonMat('#8a8478')); prim.rotation.x = Math.PI / 2; prim.position.set(3, 0.05, -2.6); prim.scale.set(1.3, 1, 1); zo.add(outline(prim, 0.008));
    // the front: a low stone wall with a railing; the visitors' path outside
    zo.add(box(18, 0.9, 0.5, '#a8a294', 0, 0.45, 1.5, 0.014));
    WR.railing(zo, [[-9, 1.5], [9, 1.5]], { h: 1.2 }).position.y = 0.9;
    K.patch(zo, 30, 5, (c, W, H) => { c.fillStyle = '#c8bca0'; c.fillRect(0, 0, W, H); for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(100,90,70,0.2)'; c.fillRect(hash(i, 4) * W, hash(i, 5) * H, 3, 3); } }, { x: 0, z: 4, y: 0.013 });
    for (const [x, z, s] of [[-12, 6, 1], [11, 7, 1.1], [-16, -4, 1.2], [15, -6, 1.0], [-6, 12, 1.1], [7, 14, 0.9]]) { const tr = P.planeTree(Math.round(x * 3 + z)); tr.scale.setScalar(s); tr.position.set(x, 0, z); zo.add(tr); }
    for (const x of [-6, 6]) { const b = WR.bench(); b.position.set(x, 0, 6.2); b.rotation.y = Math.PI; zo.add(b); }
    // the gate with the zoo's name
    const gate = new THREE.Group(); gate.position.set(5.5, 0, 9); gate.rotation.y = -0.5; zo.add(gate);
    for (const s of [-1, 1]) gate.add(F.box(0.8, 3.6, 0.8, '#a8a294', s * 1.7, 1.8, 0, 0.014));
    const zs = F.sign(['EDINBURGH', 'ZOO'], 3.0, 1.4, { bg: '#2a4a2a', fg: '#f2e6c0', border: 20, font: '900 150px "DejaVu Serif"' }); zs.position.set(0, 3.95, 0.42); gate.add(outline(zs, 0.008));
    gate.add(F.box(4.2, 0.25, 0.9, '#8a8478', 0, 4.75, 0, 0.012));
    // winter: snow on the floor and the rock tops
    const sn = mesh(new THREE.PlaneGeometry(60, 40), toonMat('#f4f6f8'), { cast: false }); sn.rotation.x = -Math.PI / 2; sn.position.set(0, 0.03, -2); snowCover.add(sn);
    for (const [x, z, r] of [[-1.5, -3, 1.3], [-2.6, -3.6, 0.9], [0, -9.2, 2.4], [-3, -9, 2.2], [4, -8.8, 2.0]]) { const cap = mesh(new THREE.SphereGeometry(r, 18, 10, 0, 6.29, 0, 1.0), toonMat('#f4f6f8')); cap.position.set(x, r * 0.05 + (r > 2 ? 1.2 : 0.18), z); cap.scale.y = 0.6; snowCover.add(cap); }
    snowCover.add(F.box(18, 0.1, 0.55, '#f4f6f8', 0, 0.95, 1.5, 0));
    zo.add(snowCover); snowCover.visible = false;
  }

  // ================================================================ Princes Street Gardens today, under the castle; and Kraków
  const gd = G.gar;
  const kr = G.kra;
  const castle = WR.castleRock();
  const statueE = WR.plinth(['WOJTEK', '1942 – 1963'], { w: 3.4, d: 1.6, h: 1.1 });
  const statueK = WR.plinth(['WOJTEK'], { w: 1.6, d: 1.6, h: 1.4 });
  {
    K.ground(gd, { size: 1600, base: '#5e8e44', specks: ['#4e7e38', '#6e9e50', '#58883e'], n: 2400, repeat: 150, seed: 27 });
    K.patch(gd, 5, 50, (c, W, H) => { c.fillStyle = '#d0c4a6'; c.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(100,90,70,0.2)'; c.fillRect(hash(i, 4) * W, hash(i, 5) * H, 3, 3); } }, { x: 0, z: 14, y: 0.013, res: [128, 1024] });
    K.patch(gd, 9, 6, (c, W, H) => { c.fillStyle = '#d0c4a6'; c.fillRect(0, 0, W, H); }, { x: 0, z: 1, y: 0.014 });
    castle.position.set(-10, 0, -150); castle.rotation.y = 0.15; gd.add(castle);
    WR.mountains(gd, { seed: 29, n: 10, dist: 520, arc: Math.PI * 1.2, h: [30, 60], colors: ['#6a7a5a', '#7a8a66', '#8a9a7a'], line: 0.95 });
    for (const [x, z, s] of [[-9, -6, 1.2], [9, -8, 1.3], [-14, 6, 1.1], [13, 5, 1.0], [-20, -16, 1.4], [20, -18, 1.3], [-6, 18, 1.1], [8, 22, 1.0]]) { const tr = P.planeTree(Math.round(x * 5 + z)); tr.scale.setScalar(s); tr.position.set(x, 0, z); gd.add(tr); }
    for (const [x, z, r] of [[-3.5, 5, Math.PI / 2], [3.5, 5, -Math.PI / 2], [-3.5, 10, Math.PI / 2]]) { const b = WR.bench(); b.position.set(x, 0, z); b.rotation.y = r; gd.add(b); }
    for (const [x, z] of [[-2.8, 3], [2.8, 3], [-2.8, 12], [2.8, 12]]) { const l = P.gasLamp(); l.position.set(x, 0, z); gd.add(l); }
    for (const [x, z] of [[-5, -1.5], [5, -1.5]]) { const fb = mesh(new THREE.CylinderGeometry(1.4, 1.5, 0.3, 20), toonMat('#5a3a2a')); fb.position.set(x, 0.15, z); gd.add(outline(fb, 0.01)); for (let i = 0; i < 26; i++) { const fl = mesh(new THREE.SphereGeometry(0.1, 8, 6), toonMat(['#d8322a', '#f2c230', '#f4f0f0', '#c84a9a'][i % 4])); const a = hash(i, x) * 6.28, r = hash(i, x + 1) * 1.2; fl.position.set(x + Math.cos(a) * r, 0.36, z + Math.sin(a) * r); gd.add(fl); } }
    statueE.group.position.set(0, 0, 0); gd.add(statueE.group);
    // Kraków: an autumn park, the bear standing on his own plinth
    K.ground(kr, { size: 1600, base: '#6a8a44', specks: ['#5a7a38', '#7a9a50', '#c8a040', '#d8782a'], n: 2600, repeat: 150, seed: 31 });
    K.patch(kr, 6, 40, (c, W, H) => { c.fillStyle = '#c8bca0'; c.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { c.fillStyle = ['rgba(216,120,42,0.6)', 'rgba(200,160,64,0.6)'][i % 2]; c.fillRect(hash(i, 4) * W, hash(i, 5) * H, 6, 4); } }, { x: 0, z: 10, y: 0.013, res: [128, 1024] });
    statueK.group.position.set(0, 0, 0); kr.add(statueK.group);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28 + 0.3, d = 9 + hash(i, 2) * 8; const p = WR.poplar(i + 60, 0.9 + hash(i, 3) * 0.4, ['#d8782a', '#e8b030', '#c85a2a', '#a8a030'][i % 4]); p.position.set(Math.sin(a) * d, 0, -Math.cos(a) * d); kr.add(p); }
    const f = plFlag(8, 2.0); f.group.position.set(3.4, 0, -3); kr.add(f.group); flags.push(f);
    for (const s of [-1, 1]) { const tw = new THREE.Group(); tw.position.set(-30 + s * 6, 0, -120); kr.add(tw); tw.add(F.box(5, 40, 5, '#9a5a3a', 0, 20, 0, 0.03)); const sp = mesh(new THREE.ConeGeometry(3.4, s > 0 ? 18 : 10, 8), toonMat('#4a7a5a')); sp.position.y = s > 0 ? 49 : 45; tw.add(outline(sp, 0.03)); }
    for (const x of [-3.5, 3.5]) { const b = WR.bench(); b.position.set(x, 0, 4); b.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2; kr.add(b); }
  }

  // ================================================================ cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); return c; };
  const you = mk(PAL.you, 3), sol = ['s1', 's2', 's3', 's4', 's5', 's6'].map((k, i) => mk(PAL[k], 11 + i * 2));
  const brit = mk(PAL.brit, 31), clerk = mk(PAL.clerk, 33), boy = mk(PAL.boy, 35, 0.68), thief = mk(PAL.thief, 37), keeper = mk(PAL.keeper, 39);
  const civ = mk(PAL.civ, 41), civ2 = mk(PAL.civ2, 43), old = mk(PAL.old, 45);
  const scots = SCOTS.map((p, i) => mk(p, 50 + i * 3, i >= 3 ? 0.7 : 1));
  const today = TODAY.map((p, i) => mk(p, 70 + i * 3));
  const bronzeMan = new Character({ palette: BRONZE, seed: 99 }); statueE.group.add(bronzeMan.root);
  // glasses for the clerk; medals for the veteran; a bun for the village lady
  { for (const x of [-0.15, 0.15]) { const r = mesh(new THREE.TorusGeometry(0.085, 0.014, 8, 24), toonMat('#1a1a1a')); r.position.set(x, 0.06, 0.395); clerk.head.add(r); } }
  { for (let i = 0; i < 4; i++) { const rb = F.box(0.06, 0.05, 0.02, ['#c8322a', '#2a5aa8', '#e8c040', '#f2f2f2'][i], -0.16 + i * 0.065, 0.56, 0.2, 0.003); old.torso.add(rb); const md = mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.01, 12), toonMat('#d8b040')); md.rotation.x = Math.PI / 2; md.position.set(-0.16 + i * 0.065, 0.5, 0.21); old.torso.add(md); } }
  { const bun = outline(mesh(new THREE.SphereGeometry(0.17, 16, 12), toonMat('#c8a060')), 0.012); bun.position.set(0, 0.36, -0.2); scots[1].head.add(bun); }
  // props in hands
  const cane = F.box(0.035, 0.9, 0.035, '#4a2a1a', 0, 0, 0, 0.004); scene.add(cane);
  const tins = new THREE.Group(); for (let i = 0; i < 3; i++) { const t = WR.tin(); t.position.y = i * 0.1; tins.add(t); } scene.add(tins);
  const knife = WR.penknife(); scene.add(knife);
  const vodka = WR.bottle('vodka'); scene.add(vodka);
  const beer = WR.bottle('beer'); scene.add(beer);
  const beers = Array.from({ length: 3 }, () => { const b = WR.bottle('beer'); scene.add(b); return b; });
  const cig = WR.cigarette(); scene.add(cig);
  const crates = Array.from({ length: 5 }, () => { const c = WR.shellCrate(); scene.add(c); return c; });
  const loose = WR.shell(1); scene.add(loose);
  const bigShell = WR.shell(1.6); scene.add(bigShell);
  const loot = new THREE.Group(); { const b = mesh(new THREE.SphereGeometry(0.3, 12, 10), toonMat('#5a5a4a')); b.scale.set(1.2, 0.8, 0.9); b.position.y = 0.24; loot.add(outline(b, 0.01)); for (let i = 0; i < 3; i++) { const s = WR.shell(0.8); s.rotation.z = Math.PI / 2 + i * 0.3; s.position.set(0.35 + i * 0.12, 0.08, 0.2 - i * 0.15); loot.add(s); } } scene.add(loot);
  const torchBeams = Array.from({ length: 2 }, () => { const m = mesh(new THREE.ConeGeometry(0.5, 3, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff2c0', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }), { cast: false }); m.geometry.translate(0, -1.5, 0); m.geometry.rotateX(-Math.PI / 2); scene.add(m); return m; });
  const phone = F.box(0.08, 0.15, 0.012, '#1a1a1a', 0, 0, 0, 0.003); scene.add(phone);
  const penP = F.box(0.012, 0.012, 0.16, '#1a1a1a', 0, 0, 0, 0.002); scene.add(penP);
  const bun = outline(mesh(new THREE.SphereGeometry(0.07, 12, 8), toonMat('#c8904a')), 0.006); bun.scale.y = 0.65; scene.add(bun);
  const blanket = box(0.78, 0.2, 1.25, '#8a4a3a', 0, 0, 0, 0.012); blanket.position.set(O.tent.x + 1.0, 0.86, O.tent.z - 0.2); scene.add(blanket);
  const pawProp = new THREE.Group();
  { const pm = outline(mesh(new THREE.SphereGeometry(0.1, 16, 12), toonMat('#8e5c30')), 0.01); pm.scale.set(1.05, 0.7, 1.3); pawProp.add(pm);
    for (let k = -1; k <= 1; k++) { const cl = mesh(new THREE.ConeGeometry(0.014, 0.05, 6), toonMat('#efe2c8')); cl.position.set(k * 0.045, -0.02, 0.13); cl.rotation.x = Math.PI / 2; pawProp.add(cl); }
    const arm = outline(mesh(new THREE.CapsuleGeometry(0.1, 0.4, 6, 12), toonMat('#a8723e')), 0.012); arm.position.set(0, 0.06, -0.32); arm.rotation.x = Math.PI / 2 - 0.3; pawProp.add(arm);
    pawProp.scale.setScalar(1.15); scene.add(pawProp); }
  const props = [cane, tins, knife, vodka, beer, ...beers, cig, ...crates, loose, bigShell, loot, ...torchBeams, phone, sack, brush, penP, bun, blanket, pawProp];

  // the bears: Wojtek grown, the cub, and two in bronze
  const mkBear = (o) => { const b = new Bear(o); scene.add(b.root); actor(b.root); return b; };
  const woj = mkBear({ seed: 1 }), cub = mkBear({ scale: 0.34, cub: true, seed: 3 });
  const bronzeBear = new Bear({ palette: 'bronze', seed: 5 }); statueE.group.add(bronzeBear.root);
  const bronzeBear2 = new Bear({ palette: 'bronze', seed: 7 }); statueK.group.add(bronzeBear2.root);
  // his cap (for the enlisting) and his corporal's stripes
  const bearCap = new THREE.Group();
  {
    const R = 0.3;
    const band = outline(mesh(new THREE.CylinderGeometry(R * 0.86, R * 0.9, 0.09, 24), toonMat('#5e5a38')), 0.01); band.position.y = 0.0; bearCap.add(band);
    const crown = outline(mesh(new THREE.CylinderGeometry(R * 1.3, R * 0.88, 0.13, 4, 1), toonMat('#7e7a50')), 0.012); crown.position.y = 0.11; bearCap.add(crown);
    const visor = outline(mesh(new THREE.CylinderGeometry(R * 0.9, R * 0.9, 0.02, 24, 1, false, -Math.PI / 2, Math.PI), toonMat('#1e1a14')), 0.008); visor.position.set(0, -0.04, 0.1); visor.rotation.x = 0.25; visor.scale.z = 0.7; bearCap.add(visor);
    const eagle = outline(mesh(new THREE.SphereGeometry(0.04, 10, 8), toonMat('#e8e8e0')), 0.005); eagle.scale.set(1.2, 1, 0.35); eagle.position.set(0, 0.02, R * 0.88); bearCap.add(eagle);
    bearCap.position.set(0, 0.0, 0.02); bearCap.rotation.set(-0.12, 0, 0.12); woj.hatG.add(bearCap);
  }
  const stripes = new THREE.Group();
  for (const y of [-0.08, -0.14]) { const s = outline(mesh(new THREE.BoxGeometry(0.02, 0.03, 0.15), toonMat('#f2e6c4')), 0.004); s.position.set(0.12, y, 0); stripes.add(s); }
  woj.arms.find((a) => a.side === 1).sh.add(stripes);
  // the statues: soldier and bear walking together in Edinburgh; the bear on his own in Kraków
  bronzeMan.root.position.set(-0.8, statueE.top, 0); bronzeMan.root.rotation.y = Math.PI / 2;
  bronzeMan.applyPose('idle', 'idle', 1, 0.3, { walk: 1 });
  bronzeMan.drawFace({ expr: 'happy', mouth: 0, blink: 0, look: [0.4, 0] });
  { const c = bronzeMan.faceCtx; c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(110,80,40,0.72)'; c.fillRect(0, 0, 640, 488); c.restore(); bronzeMan.faceTex.needsUpdate = true; }
  bronzeBear.root.position.set(0.4, statueE.top, 0.15); bronzeBear.root.rotation.y = Math.PI / 2;
  bronzeBear2.root.position.set(0, statueK.top, 0);

  // ---------------------------------------------------------------- helpers
  function guy(c, t, set, x, z, o = {}) {
    show(c.root);
    c.root.position.set(O[set].x + x, (o.y || 0) + O[set].y, O[set].z + z);
    c.root.rotation.set(0, o.face ? yawTo(x, z, o.face[0], o.face[1]) : (o.yaw || 0), 0);
    const ps = o.pose || 'idle';
    c.applyPose(o.from || ps, ps, o.k ?? 1, t, { talk: o.talk || 0, walk: o.walk || 0, run: o.run || 0, flail: o.flail || 0 });
    if (ps === 'wave') c.arms[0].el.rotation.z = Math.sin(t * 11) * 0.45;
    if (o.headPitch) c.head.rotation.x += o.headPitch;
    if (o.headYaw) c.head.rotation.y += o.headYaw;
    if (o.sit) sitDown(c, o.sit);
    if (o.kneel) kneel(c, o.kneel);
    const blink = o.expr === 'happy' ? 0 : (o.blink ?? blinkAt(t + c.seed * 1.7));
    const look = o.look || [0, 0], mouth = o.mouth || 0;
    const key = `${o.expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
    if (c._fk !== key) { c.drawFace({ expr: o.expr || 'neutral', mouth, blink, look }); c._fk = key; }
    return c;
  }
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
  function bear(b, t, set, x, z, o = {}) {
    show(b.root);
    b.root.position.set(O[set].x + x, O[set].y + (o.y || 0), O[set].z + z);
    b.root.rotation.set(o.pitch || 0, o.face ? yawTo(x, z, o.face[0], o.face[1]) : (o.yaw || 0), o.roll || 0);
    b.root.scale.setScalar(o.size || b.size);
    b.update(t, { blink: o.expr === 'sleep' ? 0 : blinkAt(t * 1.1 + b.seed), ...o });
    return b;
  }
  const pawMid = (b) => b.paw(-1).add(b.paw(1)).multiplyScalar(0.5);
  const Yax = V(0, 1, 0);
  const aim = (o, base, dir, spin = 0) => { o.visible = true; o.position.copy(base); o.quaternion.setFromUnitVectors(Yax, dir.clone().normalize()); if (spin) o.rotateY(spin); return o; };
  // a bottle with its neck at a bear's mouth, tipped up by tilt (0 level .. 1 upside down)
  const toMouth = (o, b, tilt, len, spin = 0) => { const f = fwd(b.root), m = b.mouthPos(); const dir = f.multiplyScalar(-Math.cos(tilt * Math.PI / 2)).addScaledVector(Yax, -Math.sin(tilt * Math.PI / 2)); aim(o, m.clone().addScaledVector(dir, -len), dir, spin); return dir; };
  function flames(t, k = 1) {
    fire.userData.flames.forEach((m, i) => { m.scale.set(1 + 0.15 * Math.sin(t * 13 + i), (0.8 + 0.3 * Math.sin(t * 17 + i * 2) + 0.15 * Math.sin(t * 31 + i)) * k, 1 + 0.15 * Math.cos(t * 11 + i)); m.rotation.y = t * 2 + i; });
    light(fire.getWorldPosition(V(0, 0, 0)).add(V(0, 0.7, 0)), '#ff9a40', (7 + 1.5 * Math.sin(t * 23) + Math.sin(t * 37)) * k, 12, 1.4);
  }
  const showerPath = (u) => { const k = sstep(0, 0.72, u); return V(lerp(-3.2, 0, k), 0, lerp(6.4, 2.75, k)); };
  function paintEmblem(k) { const q = Math.round(k * 60) / 60; if (q === emblemK) return; emblemK = q; drawEmblem(emblemCv.getContext('2d'), 256, 256, q); emblemTex.needsUpdate = true; }
  const bronzeNose = () => { bronzeBear.root.updateMatrixWorld(true); return bronzeBear.head.localToWorld(V(0, -0.02, 0.4)); };
  function oldCane(c) {
    const r = old.root, y = r.rotation.y, left = V(Math.cos(y), 0, -Math.sin(y)), f = fwd(r);
    const top = r.position.clone().addScaledVector(left, 0.36).addScaledVector(f, 0.18).add(V(0, 0.86, 0));
    reach(old, 1, top); place(cane, top.clone().add(V(0, -0.43, 0)), 0, { rz: 0.04 });
  }
  // a prop at a point, facing the way a body faces
  const place = (p, pos, yaw = 0, o = {}) => { p.visible = true; p.position.copy(pos); p.rotation.set(o.rx || 0, yaw + (o.ry || 0), o.rz || 0); if (o.s) p.scale.setScalar(o.s); return p; };
  const crateIn = (i, b, o = {}) => { const p = pawMid(b); return place(crates[i], p.add(V(0, o.dy ?? -0.05, 0)).addScaledVector(fwd(b.root), o.dz ?? 0.12), b.root.rotation.y + Math.PI / 2, o); };
  const crateGuy = (i, c, o = {}) => place(crates[i], mid(c).add(V(0, -0.2, 0)).addScaledVector(fwd(c.root), 0.12), c.root.rotation.y + Math.PI / 2, o);

  // ---------------------------------------------------------------- sets
  const duskBattle = { fog: ['#6a5a56', 20, 560], hemi: ['#c8bcc4', '#2a2430', 0.85], sun: ['#ffbc8a', 2.3, [-14, 7, -20]], fill: ['#8a9ac8', 0.7, [8, 6, 14]], rim: ['#ffb070', 1.4, [-6, 6, -16]], exposure: 1.04, sat: 1.0, warm: 1.0, vig: 0.45, bloom: 0.6 };
  const nightSky = () => { sky.visible = true; sky.setColors('#070c24', '#18204a', '#3a3460'); stars.visible = true; moon.visible = true; };
  const daySky = (a, b, c) => () => { sky.visible = true; sky.setColors(a, b, c); stars.visible = false; moon.visible = false; };
  const indoor = () => { sky.visible = false; stars.visible = false; moon.visible = false; };
  const sets = {
    battle: { group: cas, env: duskBattle, apply: daySky('#3a2a3a', '#a85a3a', '#e88a4a') },
    cassinoDay: { group: cas, env: { fog: ['#d8d0c0', 60, 700], hemi: ['#f0f0ff', '#7a6a50', 1.15], sun: ['#fff0d8', 2.9, [10, 14, 8]], fill: ['#e8f0ff', 0.8, [-6, 6, 14]], rim: ['#fff0d8', 0.6, [-8, 8, -14]], exposure: 1.05, sat: 1.06, warm: 1.02, vig: 0.28 }, apply: daySky('#4a7ec8', '#b0c8e0', '#f0e6d4') },
    iran: { group: ir, env: { fog: ['#f0dcc0', 90, 760], hemi: ['#fff0dc', '#a8885a', 1.15], sun: ['#fff0d0', 3.0, [12, 16, 10]], fill: ['#ffe8d0', 0.8, [-8, 6, 14]], rim: ['#fff0d8', 0.7, [-8, 8, -14]], exposure: 1.05, sat: 1.1, warm: 1.08, vig: 0.28 }, apply: daySky('#3a78d0', '#a8ccec', '#f6e2c4') },
    camp: { group: cp, env: { fog: ['#f2e2c8', 80, 700], hemi: ['#fff4e0', '#b0905a', 1.15], sun: ['#fff2d8', 3.0, [10, 14, 12]], fill: ['#fff0dc', 0.8, [-8, 6, 14]], rim: ['#fff0d8', 0.6, [-8, 8, -14]], exposure: 1.05, sat: 1.12, warm: 1.06, vig: 0.26 }, apply: daySky('#3a78d0', '#a8ccec', '#f8e6c8') },
    campDusk: { group: cp, env: { fog: ['#3a3456', 30, 300], hemi: ['#9a8ac0', '#3a2a24', 0.85], sun: ['#ffa070', 1.2, [-12, 3, -10]], fill: ['#8a9ad8', 0.7, [2, 3, 8]], rim: ['#ffb070', 1.0, [-8, 4, -12]], exposure: 1.06, sat: 1.06, warm: 1.04, vig: 0.42, bloom: 0.5 }, apply: daySky('#1e2a5a', '#7a4a6a', '#ff9a5a') },
    tent: { group: tn, env: { fog: ['#14101a', 10, 40], bg: '#14101a', hemi: ['#6a6a9a', '#3a2a1a', 0.7], sun: ['#8a9aff', 0.35, [-4, 10, 6]], fill: ['#ffc880', 0.6, [2, 3, 6]], rim: ['#7a8aff', 0.45, [-3, 4, -6]], exposure: 1.12, sat: 1.1, warm: 1.12, vig: 0.55, bloom: 0.6 }, apply: indoor },
    iraq: { group: iq, env: { fog: ['#141c38', 25, 200], bg: '#141c38', hemi: ['#5a6aa8', '#2a1a14', 0.7], sun: ['#a8b8ff', 0.9, [-6, 12, 6]], fill: ['#ffc890', 0.4, [3, 3, 8]], rim: ['#7f9fff', 0.9, [-4, 6, -8]], exposure: 1.08, sat: 1.1, warm: 1.02, vig: 0.45, bloom: 0.7 }, apply: nightSky },
    hutIn: { group: iq, env: { fog: ['#1a1a24', 8, 40], bg: '#141c38', hemi: ['#8a8aa8', '#3a2a1a', 0.7], sun: ['#a8b8ff', 0.3, [-6, 12, 6]], fill: ['#ffd8a0', 0.7, [2, 3, 6]], rim: ['#a8c8ff', 0.6, [-3, 4, -6]], exposure: 1.08, sat: 1.06, warm: 1.06, vig: 0.5, bloom: 0.6 }, apply: nightSky },
    port: { group: pt, env: { fog: ['#e2ecf2', 120, 800], hemi: ['#f0f6ff', '#b0a080', 1.15], sun: ['#fff4dc', 3.0, [8, 16, 12]], fill: ['#eef4ff', 0.9, [-6, 8, 20]], rim: ['#fff0d8', 0.6, [-10, 12, -20]], exposure: 1.05, sat: 1.12, warm: 1.03, vig: 0.24 }, apply: daySky('#2f74d6', '#9cc8ee', '#eef2f0') },
    scotRain: { group: sc, env: { fog: ['#9aa4aa', 30, 420], hemi: ['#c8d4dc', '#4a5a3a', 1.05], sun: ['#e8eef4', 1.2, [-6, 14, 8]], fill: ['#d8e4ee', 0.8, [6, 5, 14]], rim: ['#e8eef4', 0.5, [8, 8, -14]], exposure: 1.06, sat: 0.92, warm: 0.94, vig: 0.4 }, apply: daySky('#6a7680', '#9aa4aa', '#b8c0c4') },
    scotSun: { group: sc, env: { fog: ['#c8d8e0', 60, 600], hemi: ['#eef4ff', '#5a6a40', 1.15], sun: ['#fff4dc', 2.8, [-10, 10, 12]], fill: ['#e8f0ff', 0.8, [6, 5, 14]], rim: ['#fff0d8', 0.7, [8, 8, -14]], exposure: 1.05, sat: 1.1, warm: 1.02, vig: 0.28 }, apply: daySky('#4a80c8', '#a8c8e4', '#e8eef0') },
    zoo: { group: zo, env: { fog: ['#d8e4ea', 60, 600], hemi: ['#eef4ff', '#6a7a4a', 1.15], sun: ['#fff4dc', 2.6, [8, 12, 12]], fill: ['#e8f0ff', 0.8, [-6, 6, 14]], rim: ['#fff0d8', 0.6, [-8, 8, -14]], exposure: 1.05, sat: 1.08, warm: 1.0, vig: 0.28 }, apply: daySky('#5a8ac8', '#b0cce4', '#eef0ec') },
    zooWinter: { group: zo, env: { fog: ['#3a4a6a', 20, 200], hemi: ['#8a9ac8', '#4a4a5a', 0.85], sun: ['#ffb880', 1.1, [-12, 3, -8]], fill: ['#a8b8e8', 0.6, [4, 4, 10]], rim: ['#ffc890', 0.8, [-8, 4, -12]], exposure: 1.06, sat: 0.95, warm: 1.0, vig: 0.5, bloom: 0.5 }, apply: daySky('#1e2a50', '#5a6a9a', '#e8a07a') },
    garden: { group: gd, env: { fog: ['#f2d8b8', 80, 700], hemi: ['#ffe8cc', '#6a5a3a', 1.1], sun: ['#ffc890', 2.7, [8, 6, 12]], fill: ['#ffe0c0', 0.8, [-6, 5, 14]], rim: ['#ffb070', 1.0, [-10, 8, -14]], exposure: 1.06, sat: 1.12, warm: 1.12, vig: 0.32, bloom: 0.4 }, apply: daySky('#3d6fc0', '#f0b888', '#ffd08a') },
    krakow: { group: kr, env: { fog: ['#e8dcc8', 60, 600], hemi: ['#fff0dc', '#6a5a3a', 1.1], sun: ['#ffe0b0', 2.7, [-8, 10, 10]], fill: ['#ffe8d0', 0.8, [6, 5, 14]], rim: ['#ffc890', 0.8, [8, 8, -14]], exposure: 1.05, sat: 1.14, warm: 1.08, vig: 0.3 }, apply: daySky('#4a7ec8', '#b8cce0', '#f4e4cc') },
  };

  // ---------------------------------------------------------------- shots
  // the carriers on the supply track at Monte Cassino: x along the track, the guns towards -z
  const marchX = (s, x0, v = 1.05) => x0 + v * s;
  const LOW = [-0.75, 0.32, -0.75];      // bear arms: holding something at the belly
  const shots = {
    // 0.00-2.07 "Bajo las bombas de Montecassino,": the mountain and its ruined abbey, shells bursting
    hook: {
      set: 'battle', dof: 0, hand: 0.03,
      cam: { pos: at('cas', -1.0, 0.75, 9.5), to: at('cas', -0.4, 1.05, 7.6), look: at('cas', 8, 16, -150), lookTo: at('cas', 10, 19, -150), fov: 46, ease: 'out' },
      act(c) {
        boom(W3('cas', 14, 74, -275), c.t + 0.12, { size: 11, seed: 3, dirt: false, lightI: 0 });
        boom(W3('cas', 48, 62, -262), c.t - 1.05, { size: 9, seed: 5, dirt: false, lightI: 0 });
        boom(W3('cas', -6, 0, -17), c.t + 0.05, { size: 2.6, seed: 7 });
        muzzle(W3('cas', 5.0, 2.0, -9.0), V(-0.05, 0.32, -1).normalize(), c.t - 0.2, { size: 1.6 });
        gun1.barrel.position.z = 0.2 - 0.35 * Math.exp(-Math.max(0, c.t - 0.2) * 8) * (c.t > 0.2 ? 1 : 0);
        c.shake = 0.06 * Math.exp(-c.t * 4) + 0.015;
        hazeAround(W3('cas', 0, 0, -6), c.t, 34, { r: 18 });
        for (let i = 0; i < 6; i++) smokeL.push({ x: O.cas.x + 30 + Math.sin(i * 2) * 14, y: 75 + i * 9 + c.t * 3, z: -322 + Math.cos(i) * 8, s: 8 + i * 2, r: i });
        // soldiers run across the foreground with crates
        [[sol[1], 3.5, 0.2, 0], [sol[3], 1.9, -0.6, 1], [sol[5], 5.4, -0.2, 2]].forEach(([g, x0, z, i]) => { const x = x0 - c.s * 2.4; guy(g, c.t, 'cas', x, z, { yaw: -Math.PI / 2, run: 1, pose: 'hold', expr: 'angry' }); crateGuy(i, g); });
      },
    },
    // 2.07-5.26 "un soldado de tu compañía carga cajas de obuses...": boots in the mud... and then furry feet
    hook2: {
      set: 'battle', dof: 0.0012, hand: 0.025,
      cam: (c) => { const bx = marchX(c.s, -3.2), a = sstep(0, 0.42, c.u), k = sstep(0.42, 0.95, c.u);
        return { pos: at('cas', bx - 1.55 * (1 - a) - 2.6 * k, lerp(0.42, 1.75, k), lerp(2.3, 1.7, k)), look: at('cas', bx - 1.55 * (1 - a) + 0.4 * k, lerp(0.33, 1.95, k), lerp(0.25, 0.1, k)), fov: lerp(44, 50, k) }; },
      focus: (c) => W3('cas', marchX(c.s, -3.2) - 1.55 * (1 - sstep(0, 0.42, c.u)), lerp(0.4, 1.9, sstep(0.42, 0.95, c.u)), 0.2),
      act(c) {
        const bx = marchX(c.s, -3.2);
        bear(woj, c.t, 'cas', bx, 0.2, { yaw: Math.PI / 2, stand: 1, walk: 1, pose: 'up', speed: 7.5, expr: 'happy' });
        crateIn(0, woj, { dy: 0.22, dz: 0 });
        guy(sol[0], c.t, 'cas', bx + 1.6, 0.25, { yaw: Math.PI / 2, walk: 1, pose: 'hold', expr: 'neutral' }); crateGuy(1, sol[0]);
        guy(sol[2], c.t, 'cas', bx - 1.55, 0.35, { yaw: Math.PI / 2, walk: 1, pose: 'hold', expr: 'neutral' }); crateGuy(2, sol[2]);
        guy(sol[4], c.t, 'cas', bx - 3.0, 0.15, { yaw: Math.PI / 2, walk: 1, pose: 'hold' }); crateGuy(3, sol[4]);
        boom(W3('cas', bx + 7, 0, -12), c.s - 1.9, { size: 2.6, seed: 11 });
        muzzle(W3('cas', 5.0, 2.0, -9.0), V(-0.05, 0.32, -1).normalize(), c.s - 0.4, { size: 1.6 });
        hazeAround(W3('cas', bx, 0, -2), c.t, 34, { r: 12, s: 2.6 });
        c.shake = 0.04 * Math.exp(-Math.max(0, c.s - 1.9) * 5) * (c.s > 1.9 ? 1 : 0);
      },
    },
    // 5.26-6.63 "y es un oso.": he turns to us, crate on his shoulder, delighted
    reveal: {
      set: 'battle', dof: 0.002, focus: W3('cas', 2.4, 1.85, 0.4), cap: 0.78,
      cam: { pos: at('cas', 2.7, 1.45, 3.3), to: at('cas', 2.6, 1.55, 2.75), look: at('cas', 2.35, 1.78, 0.3), fov: 40, ease: 'out' },
      act(c) {
        const turn = sstep(0.05, 0.4, c.u);
        bear(woj, c.t, 'cas', 2.4, 0.3, { yaw: lerp(Math.PI / 2, 0.25, turn), stand: 1, armR: LOW, armL: LOW, expr: c.u > 0.3 ? 'grin' : 'neutral', look: [lerp(0.5, 0, turn), 0.05], ears: -0.4 * pulse(c.u, 0.3, 0.6) });
        crateIn(0, woj, { dy: -0.12, dz: 0.1 });
        boom(W3('cas', -6, 0, -18), c.s + 0.4, { size: 2.6, seed: 13 });
        hazeAround(W3('cas', 2, 0, -3), c.t, 30, { r: 10, s: 2.4 });
        guy(sol[0], c.t, 'cas', 4.0, -1.2, { yaw: -2.6, pose: 'hold', expr: 'happy' }); crateGuy(1, sol[0]);
      },
    },
    // 6.63-10.59 "Dos años antes, en Irán, un niño te vende un osezno huérfano...": down from the convoy to the boy and his sack
    iran: {
      set: 'iran', dof: 0.0008, cap: 0.86, focus: W3('iran', 0.02, 0.95, 3.05),
      cam: (c) => { const k = sstep(0, 0.8, c.u); return { pos: at('iran', lerp(5.5, 0.12, k), lerp(6.8, 1.1, k), lerp(17, 5.55, k)), look: at('iran', lerp(0.5, 0.04, k), lerp(2.2, 0.95, k), lerp(-4, 3.05, k)), fov: 46 }; },
      act(c) {
        const pop = sstep(0.69, 0.75, c.u), sad = c.u > 0.8;
        guy(boy, c.t, 'iran', -0.38, 3.2, { yaw: 0.25, sit: 1, y: 0.28, pose: c.u > 0.58 ? 'point' : 'idle', k: sstep(0.58, 0.66, c.u), from: 'idle', expr: c.u > 0.5 ? 'smirk' : 'happy', talk: c.u > 0.45 ? 0.6 : 0, mouth: c.u > 0.45 ? 0.25 + 0.25 * Math.sin(c.t * 14) : 0, look: [0.5, 0] });
        place(sack, W3('iran', 0.36, 0.5, 3.05), 0.3); sack.scale.set(1.4, 1.1, 1.4);
        bear(cub, c.t, 'iran', 0.36, 3.02, { y: lerp(0.14, 0.53, pop), sit: 1, pose: 'paws', k: pop, expr: sad ? 'sad' : (pop > 0.5 ? 'shock' : 'neutral'), ears: sad ? 1 : 0, look: [sad ? -0.25 : 0.1, sad ? -0.15 : 0.1], size: 0.34 });
        if (pop > 0.3 && c.u < 0.8) spr('excl', W3('iran', 0.5, 1.32, 3.1), 0.16);
        const w = sstep(0.3, 0.7, c.u);
        guy(you, c.t, 'iran', lerp(3.4, 1.75, w), lerp(5.2, 4.3, w), { face: [0, 3], walk: w > 0 && w < 1 ? 1 : 0, expr: c.u > 0.75 ? 'shock' : 'happy', look: [0.2, 0.3] });
        guy(sol[0], c.t, 'iran', 6.2, 1.8, { yaw: -0.4, pose: 'talk', talk: 1, expr: 'happy', mouth: 0.3 * Math.abs(Math.sin(c.t * 8)) });
        guy(sol[2], c.t, 'iran', 7.4, 1.2, { yaw: -2.2, pose: 'hips', expr: 'smirk' });
      },
    },
    // 10.59-12.91 "por unas latas de carne y una navaja.": the trade, the cub watching from the sack
    deal: {
      set: 'iran', dof: 0.0012, focus: W3('iran', 0.0, 0.95, 3.1),
      cam: { pos: at('iran', 0.12, 1.15, 5.6), to: at('iran', 0.14, 1.1, 5.3), look: at('iran', 0.12, 0.92, 3.05), fov: 55 },
      act(c) {
        const tinsGone = c.u > 0.42, knifeOut = c.u > 0.5, knifeGone = c.u > 0.72;
        guy(boy, c.t, 'iran', -0.38, 3.2, { face: [1.05, 3.9], sit: 1, y: 0.28, pose: 'hold', expr: knifeGone ? 'happy' : 'smirk', look: [0.3, 0.1], mouth: c.u < 0.3 ? 0.25 * Math.abs(Math.sin(c.t * 10)) : 0 });
        guy(you, c.t, 'iran', 1.05, 3.9, { face: [-0.38, 3.05], pose: 'hold', expr: 'happy', look: [-0.2, -0.1] });
        const bM = mid(boy);
        if (!tinsGone) {
          const [yR, yL] = hands(you), g = sstep(0.04, 0.34, c.u), tgt = yR.clone().lerp(yL, 0.5).lerp(bM.clone().add(V(0.2, 0.06, 0.08)), g * 0.85);
          reach(you, -1, tgt.clone().add(V(0.02, 0, 0.07))); reach(you, 1, tgt.clone().add(V(-0.02, 0, -0.07))); place(tins, mid(you).add(V(0, -0.06, 0)), 0.4);
        } else place(tins, bM.clone().add(V(0, -0.12, 0)), 0.2);
        if (knifeOut) {
          const give = sstep(0.5, 0.64, c.u);
          if (!knifeGone) { const [h0] = hands(you); reach(you, -1, h0.clone().lerp(bM.clone().add(V(0.16, 0.12, 0.12)), give)); place(knife, hands(you)[0].add(V(0, 0.03, 0)), -0.6); }
          else { reach(boy, -1, boy.head.getWorldPosition(V(0, 0, 0)).add(V(0.2, -0.05, 0.22))); const h = hands(boy)[0]; place(knife, h.add(V(0, 0.05, 0)), 0.8, { rz: 0.9 }); spr('star', h.clone().add(V(0.1, 0.15, 0)), 0.12 + 0.03 * Math.sin(c.t * 20)); }
        }
        place(sack, W3('iran', 0.36, 0.5, 3.05), 0.2); sack.scale.set(1.4, 1.1, 1.4);
        bear(cub, c.t, 'iran', 0.36, 3.02, { y: 0.53, sit: 1, pose: 'paws', expr: knifeGone ? 'sad' : 'neutral', look: [c.u > 0.45 ? -0.5 : 0.5, 0.1], size: 0.34, ears: knifeGone ? 0.8 : 0 });
      },
    },
    // 12.91-15.55 "Le llamas Wojtek: «el guerrero alegre».": you hold him up to the sky
    name: {
      set: 'camp', dof: 0.0008, focus: W3('camp', 0.3, 1.6, 0.15), cap: 0.86,
      cam: { pos: at('camp', 0.32, 1.0, 2.75), to: at('camp', 0.3, 1.05, 2.45), look: at('camp', 0.3, 1.58, 0.1), fov: 46 },
      act(c) {
        const up = sstep(0.0, 0.25, c.u);
        guy(you, c.t, 'camp', -0.05, 0, { yaw: 0.15, pose: 'idle', expr: 'happy', mouth: c.u < 0.45 ? 0.3 + 0.2 * Math.sin(c.t * 9) : 0.5, look: [0.55, 0.25] });
        const cubP = W3('camp', 0.62, lerp(1.0, 1.22, up) + 0.03 * Math.sin(c.t * 5), 0.3);
        bear(cub, c.t, 'camp', cubP.x - O.camp.x, cubP.z - O.camp.z, { y: cubP.y, yaw: -0.35, sit: 1, pose: c.u > 0.15 ? 'up' : 'paws', k: sstep(0.15, 0.3, c.u), expr: c.u > 0.15 ? 'happy' : 'neutral', size: 0.34, ears: -0.6 * pulse(c.u, 0.15, 0.3), look: [-0.25, 0.1] });
        reach(you, 1, cubP.clone().add(V(-0.02, 0.08, -0.12))); reach(you, -1, cubP.clone().add(V(-0.16, 0.06, 0.08)));
        guy(sol[0], c.t, 'camp', -2.6, -3.0, { face: [0, 0], pose: c.u > 0.45 ? 'cheer' : 'idle', expr: 'happy' });
        guy(sol[2], c.t, 'camp', 2.4, -3.6, { face: [0, 0], pose: 'hips', expr: 'happy', mouth: 0.4 });
        if (c.u > 0.48) for (let i = 0; i < 3; i++) { const s = (c.t * 0.9 + i / 3) % 1; spr('heart', W3('camp', 0.45 + i * 0.22, 1.95 + s * 0.35, 0.3), 0.11 + 0.04 * Math.sin(s * 3), { op: 1 - s }); }
      },
    },
    // 15.55-18.67 "Le das leche condensada... en una botella de vodka.": by the fire, then the label
    bottle: {
      set: 'campDusk', dof: 0.0016, focus: (c) => vodka.localToWorld(V(0, 0.1, 0)), cap: 0.8,
      cam: (c) => {
        const k = sstep(0.42, 0.78, c.u); vodka.updateMatrixWorld(true);
        const L = vodka.localToWorld(V(0, 0.1, 0)), n = vodka.localToWorld(V(0, 0.1, 1)).sub(L).normalize();
        const p0 = W3('camp', -3.85, 1.05, 6.95), l0 = W3('camp', -2.0, 0.95, 7.65);
        const p1 = L.clone().addScaledVector(n, 0.62).add(V(0, 0.04, 0)), l1 = L.clone().add(V(0, 0.02, 0));
        return { pos: p0.lerp(p1, k).toArray(), look: l0.lerp(l1, k).toArray(), fov: lerp(44, 30, k), roll: -0.42 * k };
      },
      act(c) {
        flames(c.t, 0.8);
        guy(you, c.t, 'camp', -2.0, 8.0, { yaw: Math.PI, sit: 1, pose: 'hold', expr: 'happy', look: [-0.3, -0.5], headPitch: 0.25, mouth: c.u < 0.4 ? 0.25 * Math.abs(Math.sin(c.t * 9)) : 0 });
        bear(cub, c.t, 'camp', -2.0, 7.72, { y: 0.48, yaw: Math.PI, sit: 1, pose: 'drink', expr: 'happy', size: 0.34, look: [0, 0.35], ears: 0.3 });
        const dir = toMouth(vodka, cub, 0.3, 0.36, -Math.PI / 2);
        vodka.userData.milk.scale.y = lerp(1, 0.45, c.u); vodka.userData.milk.position.y = 0.065 * lerp(1, 0.45, c.u);
        reach(you, -1, vodka.position.clone().addScaledVector(dir, 0.1));
      },
    },
    // 18.67-22.15 "Y crece. Hasta pesar más de doscientos kilos.": from cub to giant while you watch (the sun sweeps by)
    grow: {
      set: 'camp', dof: 0.0006, focus: W3('camp', -7, 1.0, 1),
      cam: (c) => { const k = sstep(0.0, 0.85, c.u); return { pos: at('camp', lerp(-6.0, -5.2, k), lerp(0.9, 1.65, k), lerp(3.3, 6.9, k)), look: at('camp', lerp(-6.75, -6.6, k), lerp(0.55, 1.3, k), 1.0), fov: 42 }; },
      act(c) {
        const g = sstep(0.03, 0.62, c.u), st = sstep(0.64, 0.8, c.u);
        bear(cub, c.t, 'camp', -7.0, 1.0, { yaw: 0.25, sit: 1 - st, stand: st, size: lerp(0.34, 1.0, g), expr: st > 0.5 ? 'grin' : 'happy', look: [0.3 * (1 - st), 0.1], pose: st > 0.6 ? 'up' : 'rest', k: sstep(0.78, 0.9, c.u) });
        cub.head.scale.setScalar(lerp(1.3, 1.0, g));
        guy(you, c.t, 'camp', -5.6, 1.4, { face: [-7, 1], expr: st > 0.3 ? 'shock' : 'happy', mouth: st > 0.3 ? 0.8 : 0, look: [0, lerp(-0.3, 0.6, g)], headPitch: -0.35 * g, pose: st > 0.4 ? 'flail' : 'idle', flail: st > 0.4 ? 0.4 : 0 });
        ctx.lights.sun.userData.dir.set(lerp(-12, 12, c.u), 12, lerp(4, 12, c.u)).normalize();
        if (st > 0.5) spr('excl', W3('camp', -5.4, 2.4, 1.5), 0.2);
      },
    },
    // 22.15-24.11 "Duerme en tu tienda cuando hace frío,": he sleeps beside your cot; you shiver, then snuggle
    tent: {
      set: 'tent', dof: 0.0012, focus: W3('tent', 0.4, 0.7, -0.1), shadow: { at: [-3000, 3000], size: 6 }, cap: 0.45,
      cam: { pos: at('tent', 0.25, 1.05, 2.85), to: at('tent', 0.27, 1.0, 2.6), look: at('tent', 0.3, 0.6, -0.4), fov: 48 },
      act(c) {
        const cold = sstep(0.45, 0.55, c.u), warm = sstep(0.72, 0.88, c.u);
        guy(you, c.t, 'tent', 0.82, 0.0, { yaw: -0.9 + 0.2 * warm, sit: 1, y: 0.04, pose: warm > 0.5 ? 'idle' : 'hold', expr: warm > 0.5 ? 'happy' : (cold > 0.5 ? 'shock' : 'bored'), blink: warm > 0.5 ? 0 : undefined, mouth: cold > 0.5 && warm < 0.5 ? 0.3 + 0.1 * Math.sin(c.t * 40) : 0, look: [-0.3, -0.3] });
        you.root.rotation.z = cold * (1 - warm) * 0.04 * Math.sin(c.t * 60) + 0.22 * warm;
        bear(woj, c.t, 'tent', -0.05, -0.55, { yaw: 0.2, lie: 1, expr: 'sleep', ears: 0.2 * Math.sin(c.t * 1.3) });
        for (let i = 0; i < 3; i++) { const s = (c.t * 0.6 + i / 3) % 1; spr('z', W3('tent', 0.0 + s * 0.3, 0.75 + s * 0.6, 0.45), 0.1 + s * 0.07, { op: 1 - s, rot: 0.3 }); }
        if (cold > 0.3 && warm < 0.6) for (let i = 0; i < 4; i++) { const s = (c.t * 1.5 + i / 4) % 1; steamL.push({ x: O.tent.x + 0.5 - s * 0.2, y: 1.35 + s * 0.3, z: O.tent.z + 0.3 + s * 0.1, s: 0.05 + s * 0.08, r: i }); }
        if (warm > 0.6) spr('heart', W3('tent', 0.45, 1.85 + 0.1 * Math.sin(c.t * 3), 0.1), 0.12);
      },
    },
    // 24.11-25.99 "pelea en broma con los soldados,": a ring of soldiers, dust and laughter
    wrestle: {
      set: 'camp', dof: 0.0008, focus: W3('camp', 2, 1.4, -1), hand: 0.04,
      cam: (c) => { const a = lerp(0.35, 1.05, c.u); return { pos: at('camp', 2 + Math.sin(a) * 4.3, 1.75, -1 + Math.cos(a) * 4.3), look: at('camp', 2, 1.3, -1), fov: 46 }; },
      act(c) {
        const a = lerp(0.35, 1.05, c.u), sw = Math.sin(c.t * 4.5), b = a + Math.PI / 2 + 0.25 * sw;
        const P = V(2 + Math.sin(b) * 0.36, 0, -1 + Math.cos(b) * 0.36), Q = V(2 - Math.sin(b) * 0.36, 0, -1 - Math.cos(b) * 0.36);
        bear(woj, c.t, 'camp', P.x, P.z, { face: [Q.x, Q.z], stand: 1, pose: 'hug', expr: 'grin', lean: 0.08 * sw, look: [0.45, 0] });
        guy(sol[4], c.t, 'camp', Q.x, Q.z, { face: [P.x, P.z], pose: 'cheer', expr: 'happy', mouth: 0.6 + 0.3 * Math.sin(c.t * 12), headPitch: -0.2, headYaw: -0.4, y: 0.12 * Math.max(0, sw) });
        sol[4].root.rotation.x = 0.1 * sw;
        reach(sol[4], -1, woj.chest.getWorldPosition(V(0, 0, 0)).add(V(-0.25, 0.2, 0))); reach(sol[4], 1, woj.chest.getWorldPosition(V(0, 0, 0)).add(V(0.25, 0.2, 0)));
        [[sol[0], 2.1], [sol[2], 2.9], [sol[5], 3.7], [you, 4.6], [sol[3], 5.5]].forEach(([g, ang], i) => { const x = 2 + Math.sin(ang) * 2.7, z = -1 + Math.cos(ang) * 2.7; guy(g, c.t + i, 'camp', x, z, { face: [2, -1], pose: 'cheer', expr: i % 2 ? 'happy' : 'smirk', mouth: 0.5 + 0.3 * Math.sin(c.t * 10 + i), y: 0.08 * Math.abs(Math.sin(c.t * 8 + i)) }); });
        for (let i = 0; i < 10; i++) dustL.push({ x: O.camp.x + 2 + (hash(i, 1) - 0.5) * 1.6, y: 0.1 + hash(i, 2) * 0.2, z: O.camp.z - 1 + (hash(i, 3) - 0.5) * 1.6, s: 0.25 + 0.15 * Math.sin(c.t * 3 + i), r: i });
      },
    },
    // 25.99-26.99 "bebe cerveza...": chugging at the canteen
    beer: {
      set: 'camp', dof: 0.0014, focus: W3('camp', 3.85, 1.3, 5.6),
      cam: { pos: at('camp', 4.6, 1.5, 3.0), to: at('camp', 4.45, 1.46, 3.3), look: at('camp', 3.95, 1.22, 5.7), fov: 40 },
      act(c) {
        bear(woj, c.t, 'camp', 4.0, 5.85, { yaw: Math.PI + 0.45, sit: 1, pose: 'drink', expr: 'happy', look: [0, 0.5] });
        toMouth(beer, woj, lerp(0.5, 0.72, c.u), 0.33);
        guy(sol[5], c.t, 'camp', 2.9, 7.3, { face: [4, 5.85], pose: 'cheer', expr: 'happy', mouth: 0.6 + 0.3 * Math.sin(c.t * 12) });
      },
    },
    // 26.99-29.39 "y se come los cigarrillos.": one is offered; he eats it
    cig: {
      set: 'camp', dof: 0.0012, focus: W3('camp', 4.4, 1.2, 5.65),
      cam: { pos: at('camp', 3.3, 1.25, 3.3), to: at('camp', 3.42, 1.24, 3.55), look: at('camp', 4.42, 1.1, 5.68), fov: 46 },
      act(c) {
        const gone = c.u > 0.42;
        bear(woj, c.t, 'camp', 4.0, 5.85, { yaw: lerp(Math.PI + 0.45, 2.35, sstep(0, 0.15, c.u)), sit: 1, pose: 'paws', expr: gone ? 'happy' : 'neutral', mouth: c.u > 0.22 && c.u < 0.36 ? 0.7 : (gone ? 0.25 * Math.abs(Math.sin(c.t * 10)) : 0), look: [0, -0.1], lean: 0.12 * pulse(c.u, 0.15, 0.4) });
        guy(sol[2], c.t, 'camp', 4.85, 5.45, { yaw: -1.6, pose: 'idle', expr: gone ? 'shock' : 'smirk', mouth: gone ? 0.7 : 0, look: [0, 0.1] });
        const m = woj.mouthPos();
        if (c.u < 0.33) { const [h0] = hands(sol[2]); reach(sol[2], -1, h0.clone().lerp(m.clone().add(V(0.14, -0.03, 0)), sstep(0.05, 0.25, c.u))); place(cig, hands(sol[2])[0].add(V(0, 0.03, 0)), 0.3, { s: 2.2 }); }
        else if (!gone) place(cig, m, woj.root.rotation.y + Math.PI / 2, { s: 2.2 });
        if (cig.visible) for (let i = 0; i < 4; i++) { const s = (c.t * 0.8 + i / 4) % 1; hazeL.push({ x: cig.position.x + s * 0.08, y: cig.position.y + 0.05 + s * 0.35, z: cig.position.z, s: 0.03 + s * 0.07, r: i }); }
        if (gone) spr('excl', sol[2].head.getWorldPosition(V(0, 0, 0)).add(V(0.1, 0.6, 0)), 0.16);
      },
    },
    // 29.39-30.55 "[laughs] Encendidos.": chewing, smoke out of his nose, a delighted face
    cigface: {
      set: 'camp', dof: 0.0022, focus: (c) => woj.head.getWorldPosition(V(0, 0, 0)), cap: 0.8,
      cam: (c) => { const h = woj.head.getWorldPosition(V(0, 0, 0)), f = fwd(woj.root), r = V(-f.z, 0, f.x); return { pos: h.clone().addScaledVector(f, 2.15 - 0.2 * c.u).addScaledVector(r, 0.35).add(V(0, 0.04, 0)).toArray(), look: h.clone().add(V(0, -0.12, 0)).toArray(), fov: 36 }; },
      act(c) {
        bear(woj, c.t, 'camp', 4.0, 5.85, { yaw: 2.35, sit: 1, pose: 'paws', expr: 'happy', mouth: 0.25 * Math.abs(Math.sin(c.t * 9)), look: [0.15, 0.1] });
        const m = woj.mouthPos();
        const rr = V(-fwd(woj.root).z, 0, fwd(woj.root).x); for (let i = 0; i < 4; i++) { const s = (c.t * 1.2 + i / 4) % 1; hazeL.push({ x: m.x + rr.x * (0.15 + s * 0.5), y: m.y + s * 0.25, z: m.z + rr.z * (0.15 + s * 0.5), s: 0.02 + s * 0.05, r: i }); }
        guy(sol[2], c.t, 'camp', 4.42, 6.7, { face: [4.0, 5.85], pose: 'facepalm', expr: 'shock', mouth: 0.6 });
        spr('star', m.clone().add(V(-0.25, 0.35, 0)), 0.1 + 0.03 * Math.sin(c.t * 20));
      },
    },
    // 30.55-33.47 "Cuentan que, en Irak, se cuela en las duchas...": a night prowl to the shower hut
    shower: {
      set: 'iraq', dof: 0.0008, focus: (c) => woj.root.position.clone().add(V(0, 0.8, 0)),
      cam: (c) => {
        const b = showerPath(c.u), w = V(0.66, 0, -0.75), e = sstep(0.45, 0.85, c.u);
        const l = b.clone().addScaledVector(w, 0.7).add(V(0, 0.72, 0)).lerp(V(0.05, 1.15, 1.75), e);
        return { pos: at('iraq', lerp(2.6, 2.9, e), lerp(1.3, 1.42, e), lerp(5.0, 5.3, e)), look: at('iraq', ...l.toArray()), fov: lerp(40, 44, e) };
      },
      act(c) {
        lampL.intensity = 6; hutL.intensity = 2.5;
        const b = showerPath(c.u), b2 = showerPath(Math.min(1, c.u + 0.02)), walking = c.u < 0.72;
        bear(woj, c.t, 'iraq', b.x, b.z, { face: walking ? [b2.x, b2.z] : [0, 0], walk: walking ? 1 : 0, speed: 5.5, expr: c.u > 0.75 ? 'grin' : 'neutral', look: [0.5 * Math.sin(c.t * 2.2) * (walking ? 1 : 0), walking ? -0.1 : 0.15], ears: walking ? -0.3 : 0 });
        hut.door.rotation.y = -1.6 * sstep(0.74, 0.86, c.u);
        for (let i = 0; i < 6; i++) { const s = (c.t * 0.35 + i / 6) % 1; steamL.push({ x: O.iraq.x + 0.3 + Math.sin(i * 3) * 0.6 + s * 0.4, y: 2.7 + s * 1.6, z: O.iraq.z - 0.4 + Math.cos(i * 2) * 0.5, s: 0.15 + s * 0.3, r: i }); }
        const burst = sstep(0.76, 0.95, c.u);
        if (burst > 0) for (let i = 0; i < 10; i++) { const s = ((c.t * 0.5 + i / 10) % 1) * burst; steamL.push({ x: O.iraq.x + (hash(i, 1) - 0.5) * 1.0, y: 0.6 + hash(i, 2) * 1.4 + s * 0.6, z: O.iraq.z + 1.6 + s * 1.2, s: (0.2 + s * 0.3) * burst, r: i }); }
      },
    },
    // 33.47-35.35 "y pilla a un ladrón escondido.": inside, under the water, he finds a man in the corner
    thief: {
      set: 'hutIn', dof: 0, hand: 0.02, shadow: { at: [0, 3000], size: 5 },
      cam: { pos: at('iraq', 0.45, 1.3, 1.42), to: at('iraq', 0.35, 1.28, 1.25), look: at('iraq', -0.35, 1.32, -0.8), fov: 62 },
      act(c) {
        hutL.intensity = 3.5; lampL.intensity = 4; hut.door.rotation.y = -1.6;
        const see = sstep(0.22, 0.3, c.u), roar = sstep(0.42, 0.48, c.u);
        water(W3('iraq', 0, 1.6, -1.1), c.t, 1.6);
        bear(woj, c.t, 'iraq', 0.32, -0.5, { yaw: lerp(0.3, -1.3, see), stand: 1, pose: roar > 0.5 ? 'up' : (see > 0.5 ? 'paws' : 'rest'), expr: roar > 0.5 ? 'angry' : (see > 0.5 ? 'shock' : 'happy'), roar: roar > 0.5, look: [lerp(0, 0.35, see), 0.05], ears: -0.5 * roar });
        guy(thief, c.t, 'iraq', -0.95, -0.95, { yaw: 0.75, kneel: 1, pose: roar > 0.5 ? 'flail' : (see > 0.5 ? 'stiff' : 'hold'), flail: roar > 0.5 ? 1 : 0, expr: see > 0.5 ? 'shock' : 'smirk', mouth: roar > 0.5 ? 1 : (see > 0.5 ? 0.4 : 0), look: [0.4, 0.2] });
        place(loot, W3('iraq', -0.62, 0, -1.1), 0.6);
        if (see > 0.5) spr('excl', W3('iraq', -0.85, 1.6, -0.85), 0.2 + 0.03 * Math.sin(c.t * 30));
        if (roar > 0.5) { spr('sweat', W3('iraq', -0.62, 1.45, -0.75), 0.12); c.shake = 0.05 * (1 - sstep(0.5, 0.8, c.u)); }
        for (let i = 0; i < 6; i++) { const s = (c.t * 0.4 + i / 6) % 1; steamL.push({ x: O.iraq.x + (hash(i, 4) - 0.5) * 2, y: 2.0 + s * 0.4, z: O.iraq.z - 0.6 + (hash(i, 5) - 0.5) * 1.6, s: 0.15 + s * 0.2, r: i }); }
      },
    },
    // 35.35-38.15 "Del susto, el ladrón lo confiesa todo.": on his knees under the torches
    caught: {
      set: 'iraq', dof: 0.001, focus: W3('iraq', 0.45, 1.2, 3.2),
      cam: { pos: at('iraq', 1.0, 1.1, 6.1), to: at('iraq', 1.25, 1.2, 6.7), look: at('iraq', 0.25, 1.32, 2.7), fov: 42 },
      act(c) {
        lampL.intensity = 6; hutL.intensity = 2.5; hut.door.rotation.y = -1.6;
        const talk = c.u > 0.3;
        guy(thief, c.t, 'iraq', 0.5, 3.3, { yaw: 0.15, kneel: 1, pose: talk ? 'talk' : 'cheer', talk: talk ? 1 : 0, expr: 'shock', mouth: talk ? 0.2 + 0.4 * Math.abs(Math.sin(c.t * 16)) : 0.5, look: [0, 0.1] });
        bear(woj, c.t, 'iraq', -0.35, 2.3, { yaw: 0.45, stand: 1, pose: 'paws', expr: c.u > 0.6 ? 'proud' : 'angry', look: [0.3, -0.25] });
        place(loot, W3('iraq', 1.25, 0, 3.5), 2.2);
        guy(sol[0], c.t, 'iraq', -1.0, 4.3, { face: [0.5, 3.3], pose: 'point', expr: 'angry' });
        guy(sol[3], c.t, 'iraq', 1.9, 3.9, { face: [0.5, 3.3], pose: 'hold', expr: 'smirk', talk: 0.3 });
        for (const [i, g] of [[0, sol[0]], [1, sol[3]]]) { const h = hands(g)[i ? 1 : 0]; const tgt = W3('iraq', 0.5, 1.2, 3.3); const b = torchBeams[i]; b.visible = true; b.position.copy(h); b.lookAt(tgt); b.rotateY(Math.PI); }
        if (talk) spr('sweat', W3('iraq', 0.2, 1.4, 3.35), 0.1 + 0.02 * Math.sin(c.t * 20));
        if (c.u > 0.55) spr('anger', W3('iraq', 0.0, 2.35, 2.45), 0.16);
      },
    },
    // 38.15-41.55 "En 1944 os embarcan hacia Italia.": the column to the troopship
    port: {
      set: 'port', dof: 0, shadow: { at: [3000 - 4, 3000 - 7], size: 22 },
      cam: (c) => { const k = sstep(0, 1, c.u); return { pos: at('port', lerp(-15.5, -12, k), lerp(1.4, 7.6, k), lerp(1.8, 5.4, k)), look: at('port', lerp(-6, 1.5, k), lerp(1.6, 5.2, k), lerp(-7, -13, k)), fov: lerp(44, 50, k) }; },
      act(c) {
        const v = 1.05;
        [[sol[0], -6], [you, -7.6], [sol[2], -10.8], [sol[5], -12.4], [sol[3], -14]].forEach(([g, x0], i) => guy(g, c.t + i, 'port', x0 + v * c.s, -6.9 + (i % 2) * 0.5, { yaw: Math.PI / 2, walk: 1, expr: i % 2 ? 'happy' : 'neutral' }));
        bear(woj, c.t, 'port', -9.3 + v * c.s, -6.6, { yaw: Math.PI / 2, walk: 1, expr: 'grin', look: [0.3 * Math.sin(c.t), 0.1] });
        const g0 = V(0, 0.05, -9.6), g1 = V(9, 5.6, -11.6);
        [[sol[1], 0.25], [sol[4], 0.55]].forEach(([g, f0], i) => { const f = f0 + c.s * 0.1, p = g0.clone().lerp(g1, f); guy(g, c.t, 'port', p.x, p.z, { y: p.y + 0.05, face: [g1.x + 5, g1.z - 1.1], walk: 1 }); });
        guy(brit, c.t, 'port', -0.6, -8.6, { yaw: -Math.PI / 2, pose: 'hips', expr: 'bored' });
        const horn = c.s - 1.6;
        if (horn > 0) for (let i = 0; i < 8; i++) { const s = Math.min(horn, 1.5) * 0.6 + i * 0.12; steamL.push({ x: O.port.x - 2.6 + s * 1.2, y: 17.2 + s * 2.0, z: O.port.z - 17 + 1.5, s: 0.6 + s * 0.9, r: i }); }
        guy(clerk, c.t, 'port', -7, -4.75, { yaw: 0, sit: 1, pose: 'hold', expr: 'neutral' });
      },
    },
    // 41.55-44.71 "Pero en el barco británico... animales no.": the officer at the gangway
    officer: {
      set: 'port', dof: 0.0012, focus: (c) => (c.u < 0.5 ? W3('port', -1.4, 1.3, -8.4) : W3('port', -0.6, 1.6, -8.6)), shadow: { at: [3000 - 1.5, 3000 - 8.4], size: 10 },
      cam: (c) => { const k = sstep(0.42, 0.62, c.u); return { pos: at('port', lerp(-1.45, -0.95, k), lerp(1.3, 1.5, k), lerp(-3.9, -6.5, k)), look: at('port', lerp(-1.4, -0.68, k), lerp(1.15, 1.38, k), lerp(-8.4, -8.6, k)), fov: lerp(50, 40, k) }; },
      act(c) {
        const stop = sstep(0.5, 0.58, c.u), no = c.u > 0.74, wk = sstep(0, 0.38, c.u);
        guy(brit, c.t, 'port', -0.6, -8.6, { yaw: -Math.PI / 2 + 0.35, pose: no ? 'point' : 'hips', expr: stop > 0.5 ? 'angry' : 'bored', mouth: (c.u > 0.56 && c.u < 0.72) || no ? 0.3 + 0.3 * Math.abs(Math.sin(c.t * 12)) : 0, headYaw: no ? 0.35 * Math.sin(c.t * 15) : 0, look: [0, -0.3] });
        if (stop > 0 && !no) { const h = brit.head.getWorldPosition(V(0, 0, 0)); reach(brit, -1, h.add(V(-0.55, -0.05, 0.12))); }
        bear(woj, c.t, 'port', lerp(-3.7, -2.6, wk), -8.3, { face: [-0.6, -8.6], walk: wk > 0 && wk < 1 ? 1 : 0, sit: sstep(0.78, 0.92, c.u), expr: no ? 'sad' : (stop > 0.5 ? 'shock' : 'happy'), ears: no ? 1 : 0, look: [0.2, 0.3] });
        guy(you, c.t, 'port', lerp(-3.9, -2.6, wk), -7.1, { face: [-0.6, -8.6], walk: wk > 0 && wk < 1 ? 1 : 0, pose: no ? 'shrug' : 'idle', expr: no ? 'bored' : 'happy' });
        if (no) spr('anger', W3('port', -0.4, 2.35, -8.5), 0.14);
      },
    },
    // 44.71-47.11 "Así que alistáis a Wojtek como soldado:": the cap goes on, and he salutes
    enlist: {
      set: 'port', dof: 0.0014, focus: W3('port', -5.3, 1.3, -2.6), shadow: { at: [3000 - 5, 3000 - 3], size: 8 },
      cam: { pos: at('port', -4.7, 1.22, 0.35), to: at('port', -4.95, 1.28, -0.25), look: at('port', -5.25, 1.32, -2.6), fov: 40 },
      act(c) {
        const capOn = sstep(0.12, 0.34, c.u), sal = sstep(0.6, 0.68, c.u);
        bear(woj, c.t, 'port', -5.35, -2.65, { yaw: 0.1, sit: 1, pose: sal > 0.5 ? 'salute' : 'rest', k: sal, expr: sal > 0.5 ? 'proud' : (capOn > 0.9 ? 'grin' : 'neutral'), look: [0, capOn < 0.9 ? 0.4 : 0.05], ears: -0.4 * sal });
        bearCap.visible = c.u > 0.1; bearCap.position.y = 0.5 * (1 - capOn);
        guy(you, c.t, 'port', -4.45, -2.55, { face: [-5.35, -2.65], expr: 'happy', pose: c.u > 0.4 ? 'cheer' : 'idle', k: sstep(0.6, 0.7, c.u), look: [0, 0.3] });
        if (c.u < 0.4) reach(you, -1, woj.head.getWorldPosition(V(0, 0, 0)).add(V(0.05, 0.25 + 0.5 * (1 - capOn), 0)));
        guy(sol[0], c.t, 'port', -6.4, -3.4, { face: [-5.35, -2.65], pose: sal > 0.5 ? 'cheer' : 'hips', expr: 'happy', mouth: sal > 0.5 ? 0.6 : 0 });
        guy(sol[5], c.t, 'port', -7.0, -2.0, { face: [-5.35, -2.65], pose: sal > 0.5 ? 'salute' : 'idle', expr: 'smirk' });
        if (sal > 0.5) for (let i = 0; i < 3; i++) { const s = (c.t * 1.2 + i / 3) % 1; spr('star', W3('port', -5.7 + i * 0.35, 2.1 + s * 0.4, -2.5), 0.1 + 0.04 * Math.sin(s * 3), { op: 1 - s }); }
      },
    },
    // 47.11-49.27 "con nombre, rango y número.": the paybook fills in; he signs with his paw
    papers: {
      set: 'port', dof: 0, cap: 0.88, hand: 0.004, shadow: { at: [3000 - 7, 3000 - 4], size: 3 },
      cam: { pos: at('port', -6.9, 1.5, -3.62), to: at('port', -6.9, 1.38, -3.66), look: at('port', -6.9, 0.8, -3.93), fov: 38 },
      act(c) {
        const n = c.u > 0.4 ? 2 : (c.u > 0.08 ? 1 : 0), scr = sstep(0.68, 0.85, c.u), paw = sstep(0.88, 0.93, c.u);
        drawBook(n, paw, scr);
        const down = c.u < 0.93 ? sstep(0.82, 0.9, c.u) : 1 - sstep(0.95, 1, c.u);
        place(pawProp, W3('port', -6.78, lerp(1.25, 0.86, down), -4.02), 0.2);
      },
    },
    // 49.27-52.23 "Y en Montecassino carga munición como uno más.": the chain from the truck to the guns
    battle: {
      set: 'battle', dof: 0.0008, focus: (c) => woj.root.position.clone().add(V(0, 1.3, 0)), hand: 0.025,
      cam: (c) => { const bx = lerp(-2.4, 1.0, c.u); return { pos: at('cas', bx + 0.9, 1.35, 3.9), look: at('cas', bx + 0.5, 1.45, -2.2), fov: 48 }; },
      act(c) {
        const bx = lerp(-2.4, 1.0, c.u), bz = lerp(-1.3, -2.0, c.u);
        bear(woj, c.t, 'cas', bx, bz, { yaw: Math.PI / 2 - 0.2, stand: 1, walk: 1, speed: 7, pose: 'carry', expr: 'proud', look: [0.25, 0] });
        crateIn(0, woj, { dy: -0.02, dz: 0.16 });
        guy(sol[1], c.t, 'cas', -4.6, -0.6, { face: [-3, -1.2], pose: 'hold', expr: 'angry' }); crateGuy(1, sol[1]);
        guy(sol[3], c.t, 'cas', bx + 2.0, bz - 0.4, { yaw: Math.PI / 2 - 0.2, walk: 1, pose: 'hold', expr: 'neutral' }); crateGuy(2, sol[3]);
        guy(sol[5], c.t, 'cas', bx - 1.9, bz + 0.2, { yaw: Math.PI / 2 - 0.2, walk: 1, pose: 'hold', expr: 'neutral' }); crateGuy(3, sol[5]);
        guy(sol[2], c.t, 'cas', 4.2, -5.2, { yaw: Math.PI, pose: 'point', expr: 'angry', mouth: 0.6 });
        const f1 = c.s - 1.2, f2 = c.s - 2.3;
        muzzle(W3('cas', 5.0, 2.0, -9.0), V(-0.05, 0.32, -1).normalize(), f1, { size: 1.6 });
        gun1.barrel.position.z = 0.2 - (f1 > 0 ? 0.35 * Math.exp(-f1 * 8) : 0);
        muzzle(W3('cas', 12.2, 2.0, -7.5), V(0.1, 0.32, -1).normalize(), f2, { size: 1.6 });
        gun2.barrel.position.z = 0.2 - (f2 > 0 ? 0.35 * Math.exp(-f2 * 8) : 0);
        boom(W3('cas', 30, 76, -300), c.s + 0.6, { size: 9, seed: 21, dirt: false, lightI: 0 });
        c.shake = (f1 > 0 ? 0.04 * Math.exp(-f1 * 6) : 0) + (f2 > 0 ? 0.04 * Math.exp(-f2 * 6) : 0);
        hazeAround(W3('cas', bx, 0, -3), c.t, 30, { r: 14, s: 2.6 });
      },
    },
    // 52.23-54.47 "Dicen que no se le cae ni un obús.": one slips... and lands on his nose
    shells: {
      set: 'battle', dof: 0.0014, focus: W3('cas', 1.75, 1.6, -2.0), cap: 0.86,
      cam: (c) => { const k = sstep(0.4, 0.62, c.u); return { pos: at('cas', lerp(4.1, 4.0, c.u), lerp(1.65, 1.85, k), lerp(-2.25, -2.15, c.u)), look: at('cas', 1.75, lerp(1.7, 2.1, k), -1.95), fov: lerp(46, 50, k) }; },
      act(c) {
        const wob = pulse(c.u, 0.28, 0.5), catchK = sstep(0.56, 0.62, c.u);
        bear(woj, c.t, 'cas', 1.6, -2.3, { yaw: 0.55, stand: 1, pose: 'carry', expr: catchK > 0.5 ? 'proud' : (wob > 0.3 ? 'shock' : 'neutral'), lean: 0.12 * wob * Math.sin(c.t * 16), look: [0.35, lerp(-0.1, 0.55, sstep(0.44, 0.58, c.u))] });
        const cr = crateIn(0, woj, { dy: -0.3, dz: 0.2 });
        const f = fwd(woj.root), start = cr.position.clone().add(V(0, 0.42, 0)).addScaledVector(f, 0.1);
        const nose = woj.head.localToWorld(V(0, 0.02, 0.42));
        let p;
        if (c.u < 0.36) p = start;
        else if (c.u < 0.46) p = start.clone().addScaledVector(f, sstep(0.36, 0.46, c.u) * 0.32).add(V(0, 0.08 * Math.sin(sstep(0.36, 0.46, c.u) * 3.1), 0));
        else { const s = (c.u - 0.46) * c.dur, a = start.clone().addScaledVector(f, 0.32).add(V(0, 1.4 * s, 0)).addScaledVector(f, -0.25 * s); a.y -= 4.9 * s * s; p = a; }
        if (catchK > 0) p = p.lerp(nose, catchK);
        place(loose, p, 0.3, { rz: catchK > 0.5 ? 0.06 * Math.sin(c.t * 9) : (c.u > 0.36 ? (c.u - 0.36) * 9 : Math.PI / 2) });
        if (catchK > 0.8) spr('star', nose.clone().add(V(0.15, 0.5, 0)), 0.12 + 0.04 * Math.sin(c.t * 18));
        guy(sol[5], c.t, 'cas', 0.2, -4.2, { face: [1.6, -2.3], pose: catchK > 0.5 ? 'cheer' : 'flail', flail: catchK > 0.5 ? 0 : 0.6 * sstep(0.4, 0.5, c.u), expr: catchK > 0.5 ? 'happy' : 'shock', mouth: 0.6 });
        hazeAround(W3('cas', 1.6, 0, -5), c.t, 24, { r: 10, s: 2.4 });
      },
    },
    // 54.47-58.31 "Vuestra compañía cambia su emblema: un oso cargando un obús.": painted on the truck door; the model poses
    emblem: {
      set: 'cassinoDay', dof: 0.0012, cap: 0.86, focus: (c) => (c.u < 0.45 ? W3('cas', -15.62, 1.3, 8.99) : W3('cas', -13.8, 1.5, 9.4)), shadow: { at: [-15, 9], size: 8 },
      cam: (c) => { const k = sstep(0.42, 0.68, c.u); return { pos: at('cas', lerp(-15.15, -13.0, k), lerp(1.75, 1.55, k), lerp(10.75, 13.6, k)), look: at('cas', lerp(-15.62, -14.6, k), lerp(1.36, 1.45, k), lerp(8.99, 9.1, k)), fov: lerp(40, 48, k) }; },
      act(c) {
        const k = lerp(0.2, 1, sstep(0.0, 0.42, c.u));
        paintEmblem(k);
        const front = V(...at('cas', -15.62 - 0.36 + 0.72 * k, 1.2 + 0.12 * Math.sin(c.t * 13), 9.0));
        if (c.u < 0.46) {
          guy(sol[3], c.t, 'cas', -16.3, 9.4, { face: [-15.65, 8.98], pose: 'hold', expr: 'smirk', look: [-0.2, 0] });
          reach(sol[3], -1, front.clone().add(V(0, 0, 0.12))); const h = hands(sol[3])[0]; brush.visible = true; brush.position.copy(h); brush.lookAt(front);
        } else guy(sol[3], c.t, 'cas', -16.3, 10.4, { face: [-13.6, 9.4], pose: 'cheer', expr: 'happy' });
        const lift = sstep(0.66, 0.8, c.u);
        bear(woj, c.t, 'cas', -13.55, 9.45, { yaw: -0.25, stand: 1, pose: 'hold', expr: lift > 0.5 ? 'proud' : 'grin', look: [0.3, 0.1] });
        const pm = pawMid(woj), lf = V(fwd(woj.root).z, 0, -fwd(woj.root).x); aim(bigShell, pm.clone().addScaledVector(lf, 0.3).add(V(0, -0.3 + 0.15 * lift, 0.1)), V(0.1, 1, 0.05), 0);
        guy(you, c.t, 'cas', -12.3, 10.6, { face: [-13.6, 9.4], pose: c.u > 0.7 ? 'point' : 'hips', expr: 'happy', mouth: c.u > 0.7 ? 0.6 : 0 });
        guy(sol[0], c.t, 'cas', -12.6, 8.4, { face: [-13.6, 9.4], pose: c.u > 0.72 ? 'cheer' : 'idle', expr: 'happy', mouth: 0.4 });
      },
    },
    // 58.31-60.31 "Y Wojtek asciende a cabo.": the stripes, a salute and caps in the air
    corporal: {
      set: 'cassinoDay', dof: 0.001, focus: W3('cas', -8, 1.8, 11), shadow: { at: [-8, 11], size: 9 },
      cam: { pos: at('cas', -7.1, 0.72, 14.7), to: at('cas', -7.55, 0.82, 13.75), look: at('cas', -8.05, 1.75, 11), fov: 42 },
      act(c) {
        const pin = sstep(0.08, 0.32, c.u), sal = sstep(0.56, 0.62, c.u);
        bearCap.visible = true; stripes.visible = c.u > 0.3;
        bear(woj, c.t, 'cas', -8, 11, { yaw: 0.12, stand: 1, pose: sal > 0.5 ? 'salute' : 'rest', k: sal, expr: sal > 0.5 ? 'proud' : 'neutral', look: [sal > 0.5 ? 0 : 0.4 * pin, 0.08], ears: -0.3 * sal });
        guy(sol[2], c.t, 'cas', -7.2, 11.6, { face: [-8, 11], pose: c.u > 0.45 ? 'salute' : 'hold', expr: 'smirk' });
        if (c.u < 0.4) reach(sol[2], -1, woj.arms.find((a) => a.side === 1).sh.getWorldPosition(V(0, 0, 0)).add(V(0.1, -0.12, 0.05)));
        [[sol[0], -10.2, 9.6], [you, -9.6, 8.8], [sol[5], -6.0, 9.4], [sol[3], -5.6, 10.6]].forEach(([g, x, z], i) => { const up = c.u > 0.62; guy(g, c.t + i, 'cas', x, z, { face: [-8, 11], pose: up ? 'cheer' : 'salute', expr: up ? 'happy' : 'neutral', mouth: up ? 0.6 + 0.2 * Math.sin(c.t * 9 + i) : 0, y: up ? 0.12 * Math.abs(Math.sin(c.t * 9 + i)) : 0 }); });
        if (sal > 0.5) for (let i = 0; i < 4; i++) { const s = (c.t * 1.1 + i / 4) % 1; spr('star', W3('cas', -8.6 + i * 0.4, 2.3 + s * 0.6, 11), 0.12, { op: 1 - s }); }
      },
    },
    // 60.31-62.51 "Al acabar la guerra, acabáis en Escocia,": rain over the Nissen huts
    scotland: {
      set: 'scotRain', dof: 0, shadow: { at: [0, -3010], size: 14 },
      cam: (c) => { const k = sstep(0, 1, c.u); return { pos: at('scot', lerp(3.4, 1.3, k), lerp(8, 1.45, k), lerp(5, -4.8, k)), look: at('scot', lerp(0, 0.1, k), lerp(1.2, 1.1, k), lerp(-15, -9.6, k)), fov: 46 }; },
      act(c) {
        rain(W3('scot', 1, 0, -8), c.t);
        const z = lerp(-12.6, -10.2, c.u);
        bear(woj, c.t, 'scot', 0.1, z, { yaw: 0, walk: 1, expr: 'neutral', look: [0.3 * Math.sin(c.t * 0.8), 0.15] });
        guy(you, c.t, 'scot', -0.95, z - 0.5, { yaw: 0, walk: 1, expr: 'neutral', headPitch: 0.15 });
        guy(sol[5], c.t, 'scot', 1.15, z - 0.9, { yaw: 0, walk: 1, expr: 'bored' });
        sheepL.forEach((s, i) => { s.head.rotation.x = 0.4 + 0.3 * Math.sin(c.t * 2 + i); });
      },
    },
    // 62.51-64.23 "donde los vecinos le adoran.": the village street, children, a bun
    village: {
      set: 'scotSun', dof: 0.0012, focus: W3('scot', 44, 1.0, -0.5),
      cam: { pos: at('scot', 45.7, 1.15, 4.1), to: at('scot', 45.3, 1.18, 3.45), look: at('scot', 44.05, 1.05, -0.5), fov: 42 },
      act(c) {
        bear(woj, c.t, 'scot', 44, -0.5, { yaw: 0.15, sit: 1, pose: c.u > 0.55 ? 'paws' : 'rest', expr: 'happy', look: [0.25 * Math.sin(c.t * 2), 0.15] });
        guy(scots[3], c.t, 'scot', 43.2, 0.1, { face: [44, -0.5], expr: 'happy', mouth: 0.5 });
        reach(scots[3], 1, woj.head.getWorldPosition(V(0, 0, 0)).add(V(-0.12, 0.12 + 0.05 * Math.sin(c.t * 10), 0)));
        guy(scots[4], c.t, 'scot', 44.8, 0.25, { face: [44, -0.5], expr: 'happy', pose: 'cheer' });
        reach(scots[4], -1, woj.chest.getWorldPosition(V(0, 0, 0)).add(V(0.2, 0.05 + 0.05 * Math.sin(c.t * 11), 0.2)));
        guy(scots[1], c.t, 'scot', 45.3, -0.6, { face: [44, -0.5], pose: 'hold', expr: 'happy' });
        place(bun, mid(scots[1]).add(V(-0.05, 0.02, 0)), 0);
        guy(scots[0], c.t, 'scot', 42.6, -1.6, { face: [44, -0.5], pose: 'wave', expr: 'happy', mouth: 0.4 });
        if (c.u > 0.45) for (let i = 0; i < 4; i++) { const s = (c.t * 0.9 + i / 4) % 1; spr('heart', W3('scot', 43.6 + i * 0.25, 1.7 + s * 0.7, -0.4), 0.14, { op: 1 - s }); }
      },
    },
    // 64.23-66.31 "Y se jubila en el zoo de Edimburgo.": from the gate to the bear dozing on his rock
    zoo: {
      set: 'zoo', dof: 0.0006, cap: 0.86, focus: (c) => (c.u < 0.35 ? W3('zoo', 5.3, 3.9, 9.4) : W3('zoo', -1.4, 1.2, -2.8)),
      cam: (c) => { const k = sstep(0.3, 0.8, c.u); return { pos: at('zoo', lerp(1.9, 0.6, k), lerp(3.0, 2.9, k), lerp(15.6, 4.6, k)), look: at('zoo', lerp(5.25, -1.4, k), lerp(3.9, 0.95, k), lerp(9.4, -2.9, k)), fov: 46 }; },
      act(c) {
        bear(woj, c.t, 'zoo', -1.5, -3.25, { y: 0.82, yaw: 0.25, lie: 1, expr: 'happy', look: [0.2, 0.05] });
        guy(scots[0], c.t, 'zoo', -2.4, 2.35, { yaw: Math.PI, pose: 'point', expr: 'happy' });
        guy(scots[1], c.t, 'zoo', 0.9, 2.45, { yaw: Math.PI + 0.2, pose: 'idle', expr: 'happy' });
        guy(scots[4], c.t, 'zoo', 0.3, 2.3, { yaw: Math.PI, pose: 'wave', expr: 'happy' });
        guy(keeper, c.t, 'zoo', 3.0, 3.4, { yaw: Math.PI + 0.6, pose: 'hips', expr: 'smirk' });
      },
    },
    // 66.31-69.01 "Cuando le visitáis y le habláis en polaco...": over his back, you call his name through the railing
    visit: {
      set: 'zoo', dof: 0.0012, focus: W3('zoo', -0.2, 1.6, 2.3),
      cam: { pos: at('zoo', -1.95, 2.15, -5.75), to: at('zoo', -1.8, 2.05, -5.25), look: at('zoo', -0.15, 1.45, 2.3), fov: 38 },
      act(c) {
        const call = c.u > 0.34;
        bear(woj, c.t, 'zoo', -1.5, -3.25, { y: 0.82, yaw: 0.25, lie: 1, expr: 'sleep', look: [0, -0.25] });
        guy(civ, c.t, 'zoo', -0.55, 2.3, { yaw: Math.PI - 0.15, pose: call ? 'cheer' : 'idle', expr: 'happy', mouth: call ? 0.5 + 0.4 * Math.abs(Math.sin(c.t * 7)) : 0 });
        if (call) { const h = civ.head.getWorldPosition(V(0, 0, 0)); reach(civ, -1, h.clone().add(V(-0.15, -0.1, -0.35))); reach(civ, 1, h.clone().add(V(0.15, -0.1, -0.35))); }
        guy(civ2, c.t, 'zoo', 0.5, 2.4, { yaw: Math.PI + 0.1, pose: 'wave', expr: 'happy', mouth: call ? 0.5 : 0 });
      },
    },
    // 69.01-70.39 "levanta la cabeza.": his head comes up, ears forward, eyes open
    visitface: {
      set: 'zoo', dof: 0.0018, focus: (c) => woj.head.getWorldPosition(V(0, 0, 0)), cap: 0.8,
      cam: (c) => { const h = woj.head.getWorldPosition(V(0, 0, 0)); return { pos: h.clone().add(V(0.5, 0.12 + 0.05 * c.u, 2.0 - 0.15 * c.u)).toArray(), look: h.clone().add(V(0, -0.16, 0)).toArray(), fov: 36 }; },
      act(c) {
        const up = sstep(0.05, 0.4, c.u);
        bear(woj, c.t, 'zoo', -1.5, -3.25, { y: 0.82, yaw: 0.25, lie: 1, expr: up < 0.3 ? 'sleep' : (up < 0.9 ? 'neutral' : 'happy'), look: [0.08, lerp(-0.3, 0.32, up)], ears: -0.7 * up, tilt: 0.2 * pulse(c.u, 0.4, 0.8) });
        if (c.u > 0.5) spr('heart', woj.head.getWorldPosition(V(0, 0, 0)).add(V(0.3, 0.5 + 0.1 * (c.u - 0.5), 0.1)), 0.12, { op: sstep(0.5, 0.6, c.u) });
      },
    },
    // 70.39-74.55 "Algún compañero hasta salta la valla para pelear con él, como antes.": over the railing, into a bear hug
    fence: {
      set: 'zoo', dof: 0.0006, hand: 0.022, cap: 0.86, focus: (c) => civ2.root.position.clone().add(V(0, 1.4, 0)),
      cam: (c) => { const a = sstep(0.08, 0.42, c.u), s = sstep(0.5, 0.92, c.u); return { pos: at('zoo', lerp(1.95, 1.8, c.u), 1.3, lerp(-2.4, -2.1, c.u)), look: at('zoo', 0.4, 1.6 + 0.4 * a - 0.35 * s, 1.2), fov: 46 }; },
      act(c) {
        const u = c.u, a = sstep(0.08, 0.42, u), s = sstep(0.5, 0.92, u);
        let y = 0.9 * a, z = lerp(2.25, 1.85, a);
        if (s > 0) { z = lerp(1.85, 0.55, s); y = lerp(0.9, 0, s) + 0.9 * Math.sin(Math.PI * s); }
        guy(civ2, c.t, 'zoo', 0.55, z, { y, face: [0.5, -3], pose: s > 0 && s < 1 ? 'flail' : (a > 0 && a < 1 ? 'cheer' : 'hold'), flail: 0.7, expr: 'happy', mouth: 0.4 + 0.3 * Math.abs(Math.sin(c.t * 10)) });
        guy(civ, c.t, 'zoo', -0.7, 2.7, { yaw: Math.PI - 0.2, pose: u > 0.3 ? 'cheer' : 'idle', expr: 'happy', mouth: 0.5 });
        bear(woj, c.t, 'zoo', -1.5, -3.25, { y: 0.82, yaw: 0.25, lie: 1, expr: 'shock' });
      },
    },
    // 74.55-77.31 "Wojtek muere en 1963.": winter dusk, snow falling on the old bear asleep on his rock
    snow: {
      set: 'zooWinter', dof: 0.001, desat: 0.22, focus: W3('zoo', -1.4, 1.1, -2.6),
      cam: (c) => { const k = sstep(0, 1, c.u); return { pos: at('zoo', lerp(-0.4, 1.4, k), lerp(1.35, 3.7, k), lerp(0.4, 4.6, k)), look: at('zoo', lerp(-1.4, -1.3, k), lerp(1.05, 1.0, k), lerp(-2.7, -3.0, k)), fov: 40 }; },
      act(c) {
        snowCover.visible = true;
        snow(W3('zoo', -0.5, 0, -1), c.t);
        bear(woj, c.t * 0.5, 'zoo', -1.5, -3.25, { y: 0.82, yaw: 0.25, lie: 1, expr: 'sleep', look: [0.1, -0.35] });
      },
    },
    // 77.31-78.95 "Hoy tiene estatuas en Edimburgo": the bronze pair under the castle
    statue: {
      set: 'garden', dof: 0.0005, focus: W3('gar', 0.2, 1.9, 0), cap: 0.86,
      cam: { pos: at('gar', 3.0, 1.2, 6.6), to: at('gar', 1.3, 1.25, 7.3), look: at('gar', 0.25, 1.62, 0), lookTo: at('gar', 0.25, 1.68, 0), fov: 44 },
      act(c) {
        guy(today[0], c.t, 'gar', -1.6, 3.4, { face: [0, 0.4], pose: 'hold', expr: 'happy', headPitch: -0.15 });
        place(phone, mid(today[0]).add(V(0, 0.22, 0)), today[0].root.rotation.y + Math.PI);
        guy(today[2], c.t, 'gar', -4.6 + c.s * 0.8, 4.4, { yaw: 1.45, walk: 1, expr: 'neutral' });
        guy(today[3], c.t, 'gar', 3.3, 1.9, { face: [1.4, 0.2], pose: 'point', expr: 'happy', mouth: 0.4 });
      },
    },
    // 78.95-80.15 "y en Cracovia.": the other one, standing tall among autumn trees
    krakow: {
      set: 'krakow', dof: 0.0006, focus: W3('kra', 0, 2.4, 0),
      cam: { pos: at('kra', 2.6, 0.7, 3.4), to: at('kra', 1.3, 0.8, 4.0), look: at('kra', 0, 2.55, 0), lookTo: at('kra', 0, 2.65, 0), fov: 46 },
      act(c) {
        guy(today[4], c.t, 'kra', -1.8, 2.6, { face: [0, 0], pose: 'point', expr: 'happy' });
        guy(today[1], c.t, 'kra', 2.4, 4.6, { yaw: -2.4, walk: 1, expr: 'happy' });
      },
    },
    // 80.15-82.90 "Porque tú no adoptaste a una mascota...": an old veteran walks up to the bronze bear
    finale: {
      set: 'garden', dof: 0.0008, cap: 0.86, focus: (c) => old.head.getWorldPosition(V(0, 0, 0)),
      cam: (c) => { const k = sstep(0, 1, c.u); return { pos: at('gar', lerp(5.6, 3.4, k), lerp(1.15, 1.25, k), lerp(4.0, 3.6, k)), look: at('gar', lerp(2.8, 1.9, k), lerp(1.7, 1.9, k), lerp(0.9, 0.2, k)), fov: lerp(46, 44, k) }; },
      act(c) {
        const w = sstep(0, 0.6, c.u), stop = c.u > 0.6;
        const x = lerp(4.1, 2.3, w), z = lerp(1.3, 0.3, w);
        guy(old, c.t, 'gar', x, z, { face: stop ? [1.46, 0.15] : [2.3, 0.3], walk: stop ? 0 : 0.7, expr: stop ? 'happy' : 'neutral', look: [0, stop ? 0.5 : 0.2], headPitch: stop ? -0.25 : 0 });
        oldCane(c);
        if (c.u > 0.7) reach(old, -1, bronzeNose().add(V(0.08, -0.06, 0.05)).lerp(old.root.position.clone().add(V(0, 1.1, 0)), 1 - sstep(0.7, 0.88, c.u)));
      },
    },
    // 82.90-85.67 "[warmly] adoptaste a un soldado.": he salutes; the bronze bear turns and winks; we rise over the gardens
    finalface: {
      set: 'garden', dof: 0.0008, cap: 0.86, focus: W3('gar', 1.85, 1.85, 0.2),
      cam: (c) => { const k = sstep(0.55, 1, c.u); return { pos: at('gar', lerp(1.85, 1.6, k), lerp(1.7, 3.6, k), lerp(3.9 - 0.25 * Math.min(c.u / 0.55, 1), 9.5, k)), look: at('gar', lerp(1.85, 0.6, k), lerp(1.88, 2.4, k), lerp(0.15, -3, k)), fov: 48 }; },
      act(c) {
        const sal = sstep(0.08, 0.18, c.u);
        guy(old, c.t, 'gar', 2.3, 0.2, { face: [1.46, 1.0], pose: 'salute', k: sal, from: 'idle', expr: 'happy', look: [0, 0.4], headPitch: -0.2 });
        oldCane(c);
        const turn = sstep(0.28, 0.42, c.u), wink = pulse(c.u, 0.46, 0.62);
        bronzeBear.update(0.6, { walk: 1, speed: 0, look: [-1.0 * turn, 0.12 * turn] });
        bronzeBear.eyes[0].open.visible = wink < 0.5; bronzeBear.eyes[0].shut.visible = wink >= 0.5;
        if (wink > 0.5) { bronzeBear.root.updateMatrixWorld(true); spr('star', bronzeBear.head.localToWorld(V(-0.24, 0.17, 0.36)), 0.11); }
        if (c.u > 0.66) for (let i = 0; i < 3; i++) { const s = (c.t * 0.7 + i / 3) % 1; spr('heart', W3('gar', 1.6 + i * 0.3, 2.6 + s * 0.8, 0.4), 0.14, { op: (1 - s) * sstep(0.66, 0.75, c.u) }); }
      },
    },
    fight: {
      set: 'zoo', dof: 0.0008, hand: 0.025, focus: W3('zoo', 0.35, 1.3, 0.2),
      cam: (c) => { const a = lerp(2.55, 2.9, c.u); return { pos: at('zoo', 0.35 + Math.sin(a) * 3.3, 1.6, 0.2 + Math.cos(a) * 3.3), look: at('zoo', 0.3, 1.45, 0.25), fov: 46 }; },
      act(c) {
        const sw = Math.sin(c.t * 4.5), b = 1.15 + 0.25 * sw, C = V(0.35, 0, 0.2);
        const P = C.clone().add(V(-Math.sin(b) * 0.36, 0, -Math.cos(b) * 0.36)), Q = C.clone().add(V(Math.sin(b) * 0.36, 0, Math.cos(b) * 0.36));
        bear(woj, c.t, 'zoo', P.x, P.z, { face: [Q.x, Q.z], stand: 1, pose: 'hug', expr: 'grin', lean: 0.08 * sw, look: [0.6, 0] });
        guy(civ2, c.t, 'zoo', Q.x, Q.z, { face: [P.x, P.z], pose: 'cheer', expr: 'happy', mouth: 0.5 + 0.3 * Math.abs(Math.sin(c.t * 10)), headYaw: -0.95, y: 0.1 * Math.max(0, sw) });
        reach(civ2, -1, woj.chest.getWorldPosition(V(0, 0, 0)).add(V(-0.2, 0.2, 0))); reach(civ2, 1, woj.chest.getWorldPosition(V(0, 0, 0)).add(V(0.2, 0.2, 0)));
        guy(civ, c.t, 'zoo', -0.6, 2.5, { yaw: Math.PI - 0.3, pose: 'cheer', expr: 'happy', mouth: 0.5 });
        const run = sstep(0.4, 0.75, c.u);
        guy(keeper, c.t, 'zoo', lerp(-3.8, -1.6, run), 2.6, { face: run < 1 ? [0, 2.6] : [0.35, 0.2], run: run > 0 && run < 1 ? 1 : 0, pose: run >= 1 ? 'point' : 'idle', expr: 'angry', mouth: 0.5 });
        if (run > 0.9) spr('anger', keeper.head.getWorldPosition(V(0, 0, 0)).add(V(0.3, 0.45, 0)), 0.15);
        for (let i = 0; i < 2; i++) { const s = (c.t * 1.3 + i / 2) % 1; spr('heart', W3('zoo', 0.2 + i * 0.25, 2.3 + s * 0.6, 0.3), 0.14, { op: 1 - s }); }
        for (let i = 0; i < 8; i++) dustL.push({ x: O.zoo.x + 0.35 + (hash(i, 1) - 0.5) * 1.4, y: 0.1 + hash(i, 2) * 0.2, z: O.zoo.z + 0.2 + (hash(i, 3) - 0.5) * 1.4, s: 0.2 + 0.12 * Math.sin(c.t * 3 + i), r: i });
      },
    },
  };

  // ---------------------------------------------------------------- frame setup
  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { woj, cub, bronzeBear, bronzeBear2, bronzeMan, old, civ, civ2, keeper, you, sol, today, scots },
    frame(t) {
      nSpr = 0; nFire = 0; nDirt = 0; nLight = 0;
      smokeL.length = 0; hazeL.length = 0; steamL.length = 0; dustL.length = 0;
      for (const s of sprites) s.visible = false;
      for (const f of FIRE) f.visible = false;
      for (const d of DIRT) d.visible = false;
      for (const L of LIGHTS) L.intensity = 0;
      for (const p of props) p.visible = false;
      rainL.visible = false; snowP.visible = false; waterL.visible = false;
      bearCap.visible = false; stripes.visible = false; snowCover.visible = false;
      woj.head.scale.setScalar(1); cub.head.scale.setScalar(1.3);
      for (const f of flags) SW.wave(f.cloth, t, 0.14);
      for (const g of [gun1, gun2]) g.barrel.position.z = 0.2;
      lampL.intensity = 0; hutL.intensity = 0; hut.door.rotation.y = 0;
      moon.position.set(0, -500, 0);
      if (stars.visible) { moon.position.copy(camMoon()); moon.lookAt(ctx.camera.position); }
      for (const p of [you, ...sol, brit, clerk, boy, thief, keeper, civ, civ2, old, ...scots, ...today]) { p.root.rotation.order = 'XYZ'; p.root.rotation.set(0, p.root.rotation.y, 0); }
      // the statues hold still
      bronzeBear.update(0.6, { walk: 1 }); bronzeBear2.update(0.3, { stand: 1, pose: 'wave' });
    },
    after() {
      smoke.set(smokeL); haze.set(hazeL); steam.set(steamL); dust.set(dustL);
    },
  };
  function camMoon() { return V(ctx.camera.position.x - 80, ctx.camera.position.y + 90, ctx.camera.position.z - 250); }
}
