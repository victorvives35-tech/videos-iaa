// "Mike, el pollo sin cabeza" (Fruita, Colorado, 1945-47). Sets, cast, shots and cards for videos/mike.txt.
import * as THREE from 'three';
import { Character } from '../character.js';
import * as K from '../kit.js';
import * as SW from '../swiss.js';
import * as P from '../paris.js';
import * as F from '../fruita.js';
import { Chicken } from '../chicken.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const box = F.box;
const pulse = (u, a, b) => sstep(a, a + 0.04, u) * (1 - sstep(b - 0.04, b, u));

function blinkAt(t) {
  const period = 3.1, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}

// ---------------------------------------------------------------- cast palettes
const SKIN = '#f2efe8', HAND = '#efe2cf';
const shirt = (top, top2, o = {}) => ({ skin: SKIN, top, top2, glove: o.glove || HAND, boot: o.boot || '#4a3424', outfit: 'shirt', button: o.button || '#e8e0c8', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim || '#3a3028', hair: o.style ? undefined : o.hair, mustache: o.mustache });
const suit = (top, top2, hat, o = {}) => ({ skin: SKIN, top, top2, glove: HAND, boot: '#2a2420', outfit: 'suit', tie: o.tie || '#7a2a2a', hatStyle: hat === null ? null : (o.style || 'slouch'), hat, hatTrim: o.trim || '#2a2a2a', hair: hat === null ? o.hair : undefined, mustache: o.mustache });
const hoodie = (top, top2, o = {}) => ({ skin: SKIN, top, top2, glove: HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, pom: o.pom || null, hair: o.style ? undefined : o.hair, strings: o.strings || null });
const PAL = {
  you: shirt('#b8442e', '#963424', { style: 'straw', hat: '#e6c47c', trim: '#8a3a2a', glove: '#c89a62', boot: '#5a3a22', button: '#f2e6cc' }),
  suegra: shirt('#c86a8a', '#a8506e', { hair: '#c8c8c8', button: '#f4f0f4', boot: '#3a2a2a' }),
  sci1: shirt('#f4f4f0', '#dcdcd6', { hair: '#5a4a3a', button: '#c8c8c0', boot: '#2a2a2a', mustache: '#5a4a3a' }),
  sci2: shirt('#f4f4f0', '#dcdcd6', { hair: '#b8b8b8', button: '#c8c8c0', boot: '#2a2a2a' }),
  sci3: shirt('#f4f4f0', '#dcdcd6', { hair: '#2a2a2a', button: '#c8c8c0', boot: '#2a2a2a' }),
  farm1: shirt('#3d6fa8', '#2e5684', { style: 'straw', hat: '#d8b46a', trim: '#2e3a5a', mustache: '#6a4a2a' }),
  farm2: shirt('#4a7a4a', '#3a623a', { style: 'flatcap', hat: '#6a5a4a', trim: '#4a3a2a' }),
  farm3: shirt('#c89a3a', '#a87e2a', { style: 'straw', hat: '#e6c47c', trim: '#6a2a2a', mustache: '#2a2a2a' }),
};
const CROWD = [
  suit('#5a5a62', '#46464e', '#3a3a40', { tie: '#8a2a2a', mustache: '#3a2a1a' }),
  shirt('#4a6a9a', '#3a5a88', { style: 'flatcap', hat: '#5a5048' }),
  suit('#7a5a3a', '#624830', '#e3c27a', { style: 'straw', trim: '#2a2a2a' }),
  shirt('#e8e2d4', '#d0c8b6', { hair: '#6a4a2a' }),
  suit('#2a3a5a', '#1e2c46', '#5a4030', { tie: '#c8a040' }),
  shirt('#8a4a6a', '#6e3a54', { style: 'straw', hat: '#e8d29a', trim: '#8a3a5a' }),
  shirt('#4a7a6a', '#3a6456', { style: 'slouch', hat: '#8a7a5a', trim: '#4a3a2a' }),
  suit('#3a4a32', '#2e3c28', '#2a2a2a', { mustache: '#5a4a3a' }),
  shirt('#c8a040', '#a8842e', { style: 'flatcap', hat: '#7a7a72', mustache: '#6a4a2a' }),
  suit('#6a2a2a', '#521e1e', null, { tie: '#c8c8c8', hair: '#9a9a9a', mustache: '#e8e8e8' }),
];
const TODAY = [
  hoodie('#e8553d', '#c8432e', { style: 'beanie', hat: '#2f6fe0', trim: '#2457b5' }),
  hoodie('#2fa86a', '#228854', { hair: '#6a4a2a' }),
  hoodie('#f2b630', '#d9951c', { style: 'beanie', hat: '#d8322a', trim: '#b8221a', pom: '#ffffff' }),
  hoodie('#7a5ad8', '#5e44b0', { hair: '#2a2a2a' }),
  hoodie('#2fb8d8', '#2298b4', { style: 'beanie', hat: '#f4f1ea', trim: '#d8d2c4' }),
  shirt('#f2e6cc', '#d8ccb0', { style: 'straw', hat: '#e6c47c', trim: '#2a6a9a' }),
  hoodie('#e85a9a', '#c8447e', { hair: '#c87a3a' }),
  shirt('#3d6fa8', '#2e5684', { style: 'flatcap', hat: '#c8322a', trim: '#8a1e1a', mustache: '#6a4a2a' }),
];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #b8442e; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 64px/1 'Inter Display';
  box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 22px; font: 900 118px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 11px 0 rgba(0,0,0,.35); }
.sc.title .tt b { color: #ffcf3a; }
.sc.caption b { font: 900 96px/1 'Inter Display'; color: #fff; -webkit-text-stroke: 18px #111; paint-order: stroke fill; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.caption i { display: inline-block; font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 24px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-bottom: 14px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 280px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 30px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big small { display: block; font: 900 86px/1 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 16px #111; paint-order: stroke fill; letter-spacing: 4px; margin-top: 10px; }
.sc.xray { width: 820px; box-sizing: border-box; background: rgba(10,30,70,.88); border: 6px solid #9fe8ff; border-radius: 26px; padding: 26px 34px; box-shadow: 0 0 40px rgba(120,220,255,.45); color: #dff6ff; font: 800 50px/1.25 'Inter Display'; }
.sc.xray h3 { margin: 0 0 14px; font: 900 44px/1 'Inter Display'; letter-spacing: 8px; color: #9fe8ff; }
.sc.xray div { display: flex; align-items: center; gap: 22px; margin: 8px 0; }
.sc.xray s { text-decoration: none; display: inline-flex; width: 66px; height: 66px; border-radius: 50%; align-items: center; justify-content: center; font: 900 46px/1 'Inter Display'; color: #fff; flex: none; }
.sc.xray .ok s { background: #2fb86a; } .sc.xray .no s { background: #d8322a; }
.sc.xray .no { color: #ffb0a8; }
.sc.tag { width: 640px; border-radius: 36px; overflow: hidden; border: 8px solid #111; box-shadow: 0 14px 0 rgba(0,0,0,.3); background: #fff; text-align: center; }
.sc.tag .hd { background: #d8322a; color: #fff; padding: 20px 0 10px; font: 900 76px/1 'Inter Display'; letter-spacing: 2px; }
.sc.tag .hd small { display: block; font: 800 40px/1.3 'Inter Display'; letter-spacing: 10px; }
.sc.tag .nm { padding: 18px 0 26px; font: italic 900 190px/1 'DejaVu Serif', Georgia, serif; color: #1a2a6a; }
.sc.poster { width: 700px; box-sizing: border-box; background: #f2e2b8; border: 8px solid #111; padding: 24px 28px 26px; box-shadow: 0 16px 0 rgba(0,0,0,.35); text-align: center; color: #8e1e1a;
  background-image: radial-gradient(circle at 50% 46%, #ffd86a 0 170px, transparent 172px), repeating-conic-gradient(from 0deg at 50% 46%, #f6d27a 0 8deg, #f2e2b8 8deg 16deg); }
.sc.poster .a { font: 900 58px/1 'DejaVu Serif', serif; letter-spacing: 6px; color: #111; }
.sc.poster .b { font: 900 136px/0.9 'Inter Display'; color: #d8322a; -webkit-text-stroke: 10px #111; paint-order: stroke fill; margin: 8px 0; }
.sc.poster .c { display: inline-block; background: #111; color: #ffd43b; font: 900 50px/1 'Inter Display'; padding: 12px 22px 8px; transform: rotate(-2deg); }
.sc.poster .d { margin-top: 14px; font: 900 64px/1 'DejaVu Serif', serif; color: #111; }
.sc.poster .d b { color: #d8322a; }
.sc.money { text-align: center; }
.sc.money b { display: block; font: 900 200px/0.9 'Inter Display'; color: #7fe08a; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -4px; }
.sc.money small { display: inline-block; margin-top: 16px; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 12px 30px 8px; font: 900 64px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.mags { display: flex; gap: 0; }
.sc.mags .m { width: 400px; height: 530px; box-sizing: border-box; border: 7px solid #111; box-shadow: 0 14px 0 rgba(0,0,0,.3); position: relative; overflow: hidden; }
.sc.mags .m1 { background: #f2ead6; transform: rotate(-7deg); }
.sc.mags .m2 { background: #fff; transform: rotate(6deg) translate(-40px, 60px); }
.sc.mags .mh { font: 900 76px/1 'DejaVu Serif', serif; padding: 16px 0 6px; text-align: center; letter-spacing: 3px; }
.sc.mags .m1 .mh { color: #111; border-bottom: 6px double #111; margin: 0 16px; }
.sc.mags .m2 .mh { background: #1a1a1a; color: #fff; font-family: 'Inter Display'; letter-spacing: 8px; }
.sc.mags .pic { position: absolute; left: 30px; right: 30px; top: 120px; bottom: 90px; border: 5px solid #111; overflow: hidden; }
.sc.mags .m1 .pic { background: #e8a85a; } .sc.mags .m2 .pic { background: #8ab8d8; }
.sc.mags .ck { position: absolute; left: 50%; top: 52%; width: 150px; height: 130px; margin-left: -75px; background: #f4ecd9; border: 6px solid #111; border-radius: 50% 50% 46% 46%; }
.sc.mags .nk { position: absolute; left: 50%; top: 28%; width: 50px; height: 90px; margin-left: -12px; background: #ecb85c; border: 6px solid #111; border-radius: 22px 22px 8px 8px; }
.sc.mags .lg { position: absolute; top: 80%; width: 10px; height: 50px; background: #f0c02e; border: 4px solid #111; }
.sc.mags .hl { position: absolute; left: 0; right: 0; bottom: 18px; text-align: center; font: 900 44px/1 'Inter Display'; }
.sc.festival { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; transform-origin: 0 50%; }
.sc.festival i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 62px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.festival b { font: 900 112px/1 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
`;
const MAGS = (() => {
  const bird = `<div class="nk"></div><div class="ck"></div><div class="lg" style="left:46%"></div><div class="lg" style="left:54%"></div>`;
  return `<div class="m m1"><div class="mh">WEEKLY</div><div class="pic">${bird}</div><div class="hl">EL POLLO MILAGRO</div></div>`
    + `<div class="m m2"><div class="mh">PICTURE</div><div class="pic">${bird}</div><div class="hl">¡SIN CABEZA!</div></div>`;
})();
const CARDS = {
  title: { html: `<div class="yr">COLORADO · 1945</div><div class="tt">EL POLLO<br><b>SIN CABEZA</b></div>`, cls: 'title', style: 'left:0; top:180px; width:1080px', anim: 'pop' },
  xray: { html: `<h3>RAYOS X</h3><div class="no"><s>✗</s>CABEZA</div><div class="ok"><s>✓</s>VENA YUGULAR</div><div class="ok"><s>✓</s>BASE DEL CEREBRO</div>`, cls: 'xray', style: 'left:130px; top:170px', anim: 'drop', rot: -2 },
  day: { html: `<i>A LA MAÑANA SIGUIENTE</i><br><b>¡SIGUE VIVO!</b>`, cls: 'caption', style: 'left:70px; top:105px', anim: 'slide' },
  name: { html: `<div class="hd"><small>HOLA, ME LLAMO</small></div><div class="nm">Mike</div>`, cls: 'tag', style: 'left:220px; top:230px', anim: 'slam', rot: -6, delay: 0.5 },
  poster: { html: `<div class="a">¡VEA A</div><div class="b">MIKE!</div><div class="c">EL POLLO SIN CABEZA</div><div class="d">¡VIVO! · <b>25¢</b></div>`, cls: 'poster', style: 'left:190px; top:150px', anim: 'drop', rot: -3 },
  money: { html: `<b><span data-count="4500" data-dur="1.4" data-delay="0.6" data-prefix="$"></span></b><small>AL MES</small>`, cls: 'money', style: 'left:0; top:220px; width:1080px', anim: 'pop' },
  mag: { html: MAGS, cls: 'mags', style: 'left:150px; top:170px', anim: 'drop' },
  months: { html: `<b>18</b><small>MESES</small>`, cls: 'big', style: 'left:0; top:200px; width:1080px', anim: 'pop', delay: 0.5 },
  festival: { html: `<i>HOY</i><b>FRUITA,<br>COLORADO</b>`, cls: 'festival', style: 'left:70px; top:220px', anim: 'slide' },
};

// a canvas-drawn sprite (hearts, notes, stars, bubbles)
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round';
    if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'note') { c.fillStyle = '#ffd43b'; c.beginPath(); c.ellipse(44, 92, 22, 16, -0.4, 0, 7); c.fill(); c.stroke(); c.fillRect(60, 22, 10, 72); c.strokeRect(60, 22, 10, 72); c.beginPath(); c.moveTo(70, 24); c.quadraticCurveTo(104, 34, 98, 66); c.stroke(); }
    else if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'bubble') { c.fillStyle = 'rgba(220,240,255,0.6)'; c.beginPath(); c.arc(64, 64, 44, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(48, 48, 10, 0, 7); c.fill(); }
    else if (kind === 'q') { c.fillStyle = '#fff'; c.font = '900 110px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('?', 64, 68); c.fillText('?', 64, 68); }
    else if (kind === 'excl') { c.fillStyle = '#ffd43b'; c.font = '900 110px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('!', 64, 68); c.fillText('!', 64, 68); }
    else if (kind === 'z') { c.fillStyle = '#fff'; c.font = '900 100px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('Z', 64, 68); c.fillText('Z', 64, 68); }
    else if (kind === 'coin') { c.fillStyle = '#d8d8d0'; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.font = '900 50px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('25¢', 64, 66); }
  });
}

// ---------------------------------------------------------------- the story
export async function build(ctx) {
  const { scene, actor, show } = ctx;
  let T = 0;

  const O = { farm: V(0, 0, 0), kitchen: V(0, 0, 1000), xray: V(0, 0, -1000), road: V(1000, 0, 0), lab: V(-1000, 0, 0), fair: V(0, 0, 2000), motel: V(2000, 0, 0), heaven: V(-2000, 0, 0), fruita: V(0, 0, -2000) };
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

  // shared bits: sprites, feathers, drops
  const TEX = Object.fromEntries(['heart', 'note', 'star', 'bubble', 'q', 'excl', 'z', 'coin'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.heart, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind]; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.position.copy(pos); s.scale.setScalar(size); return s; };
  const featherGeo = new THREE.SphereGeometry(0.05, 10, 8);
  const featherMats = { cream: toonMat('#f4ecd9'), gold: toonMat('#ecb85c'), brown: toonMat('#a9582c'), white: toonMat('#f7f5ef'), black: toonMat('#33333c') };
  const feathers = Array.from({ length: 28 }, () => { const m = outline(mesh(featherGeo, featherMats.cream, { cast: false }), 0.004); m.scale.set(0.28, 0.12, 1); m.visible = false; scene.add(m); return m; });
  // a burst of feathers from `o` that started `s` seconds ago, drifting down
  function featherBurst(o, s, { n = 16, seed = 1, spread = 1.4, up = 1.6, mat = 'cream', size = 1, off = 0 } = {}) {
    if (s < 0) return;
    for (let i = 0; i < n; i++) {
      const m = feathers[(i + off) % feathers.length]; m.visible = true;
      const a = hash(i, seed) * Math.PI * 2, sp = (0.4 + hash(i, seed + 1)) * spread, vy = up * (0.5 + hash(i, seed + 2));
      const tt = Math.min(s, 0.35), drift = Math.max(0, s - 0.35);
      const k = 1 - Math.exp(-tt * 6);
      m.position.set(o.x + Math.cos(a) * sp * k * 0.5 + Math.sin(s * 2.4 + i) * 0.08 * drift, Math.max(0.02, o.y + vy * k * 0.35 - drift * 0.32), o.z + Math.sin(a) * sp * k * 0.5);
      m.rotation.set(s * (3 + i % 4) + i, a + s * 2, Math.sin(s * 5 + i) * 0.8);
      m.material = featherMats[Array.isArray(mat) ? mat[i % mat.length] : mat];
      m.scale.set(0.28 * size, 0.12 * size, 1 * size);
    }
  }
  const drops = Array.from({ length: 4 }, () => { const m = mesh(new THREE.SphereGeometry(0.012, 8, 6), toonMat('#fbf6e8'), { cast: false }); m.scale.y = 1.5; m.visible = false; scene.add(m); return m; });

  // ================================================================ the farm (golden hour; also the morning)
  const fm = G.farm;
  const block = F.choppingBlock(); fm.add(block);
  const BLOCK_TOP = 0.62;
  const coop = F.coop(); coop.position.set(3.4, 0, -3.4); coop.rotation.y = -0.5; fm.add(coop);
  const mill = K.windmill(9);
  const grain = new THREE.Group(); fm.add(grain);
  const copyBlocks = [];
  {
    K.ground(fm, { size: 1400, base: '#b8a46a', specks: ['#a8945a', '#c8b47a', '#9a8a52', '#8a9a5a', '#c2a868'], n: 2600, repeat: 150 });
    K.patch(fm, 22, 18, (c, W, H) => { const g = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2); g.addColorStop(0, 'rgba(176,128,82,1)'); g.addColorStop(0.7, 'rgba(176,128,82,0.85)'); g.addColorStop(1, 'rgba(176,128,82,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(120,80,50,0.35)'; for (let i = 0; i < 400; i++) c.fillRect(hash(i, 3) * W, hash(i, 4) * H, 3, 3); }, { x: 0, z: -2, y: 0.015, transparent: true });
    const barn = F.barn(); barn.position.set(-7.5, 0, -12); barn.rotation.y = 0.38; fm.add(barn);
    const house = F.usHouse(); house.position.set(9, 0, -15); house.rotation.y = -0.45; fm.add(house);
    mill.group.position.set(17, 0, -26); mill.head.rotation.y = 0.6; fm.add(mill.group);
    F.mesas(fm, { seed: 3, n: 18, dist: 260, arc: Math.PI * 1.4, center: 0 });
    F.mesas(fm, { seed: 8, n: 14, dist: 300, arc: Math.PI * 1.2, center: Math.PI });
    K.fence(fm, [[-16, 8], [-16, -22], [22, -22], [22, 8]], { spacing: 2.8 });
    for (const [x, z, s] of [[-14, -3, 1.1], [13, -4, 0.9], [-19, -16, 1.3], [24, -12, 1.0]]) { const t = K.gumTree(Math.round(x * 7 + z), s); t.position.set(x, 0, z); fm.add(t); }
    K.clouds(fm, 6, { n: 10, y: 110, dist: 480, color: '#fff2e2', glow: '#ffc8a0' });
    // hay bales, a feed sack, a bucket
    for (const [x, y, z, r] of [[-3.2, 0.3, -3.0, 0.2], [-2.0, 0.3, -3.5, -0.1], [-2.6, 0.9, -3.2, 0.05]]) { const b = box(1.15, 0.6, 0.7, '#e2c26a', x, y, z, 0.012); b.rotation.y = r; fm.add(b); for (const dx of [-0.3, 0.3]) { const tw = box(0.04, 0.62, 0.72, '#a8862a', 0, 0, 0, 0); tw.position.x = dx; b.add(tw); } }
    const sack = mesh(new THREE.SphereGeometry(0.3, 14, 10), toonMat('#d8c8a0')); sack.scale.set(1, 1.3, 0.8); sack.position.set(2.0, 0.36, -2.6); fm.add(outline(sack, 0.01));
    const bucket = outline(mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.32, 16), toonMat('#9aa4ac')), 0.008); bucket.position.set(2.6, 0.16, -1.9); fm.add(bucket);
    // scattered corn for the hens
    const kg = new THREE.SphereGeometry(0.02, 6, 4), km = toonMat('#f2c230');
    for (let i = 0; i < 70; i++) { const k = mesh(kg, km, { cast: false }); k.position.set(1.2 + (hash(i, 1) - 0.5) * 2.4, 0.02, 1.6 + (hash(i, 2) - 0.5) * 1.6); grain.add(k); }
    // other farmers' blocks (the copycats), out on the other side of the yard
    for (const [x, z] of [[-24.26, 18.25], [-25.12, 16.14], [-25.73, 13.84]]) { const b = F.choppingBlock(); b.position.set(x, 0, z); fm.add(b); copyBlocks.push(b); }
  }
  const axeMain = F.axe(); scene.add(axeMain);
  const copyAxes = [F.axe(), F.axe(), F.axe()]; copyAxes.forEach((a) => scene.add(a));

  // ================================================================ kitchen
  const kt = G.kitchen;
  const towel = box(0.5, 0.04, 0.4, '#e8e0d0', 0.15, 0.82, -0.1, 0.004);
  const milkJar = F.jar(); const dropper = F.eyedropper(); scene.add(dropper);
  const fork = new THREE.Group(); fork.add(box(0.02, 0.26, 0.01, '#d8d8d8', 0, 0, 0, 0.003)); fork.add(box(0.06, 0.06, 0.01, '#d8d8d8', 0, 0.15, 0, 0.003)); scene.add(fork);
  const knife = new THREE.Group(); knife.add(box(0.025, 0.3, 0.008, '#d8d8d8', 0, 0.02, 0, 0.003)); scene.add(knife);
  {
    const floor = mesh(new THREE.PlaneGeometry(6.4, 5.4), toonMat('#ffffff', { map: canvasTex(256, 256, (c, W, H) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#e8e0cc' : '#3a5a7a'; c.fillRect(i * 32, j * 32, 32, 32); } }, { repeat: [3, 3] }) }), { cast: false }); floor.rotation.x = -Math.PI / 2; kt.add(floor);
    const paper = toonMat('#ffffff', { map: P.wallpaperTex('#f2e2b0', '#e0c88a', [4, 2]) });
    const wall = (w, d, x, z) => { const m = mesh(new THREE.BoxGeometry(w, 3.0, d), paper, { cast: false }); m.position.set(x, 1.5, z); kt.add(m); };
    wall(2.0, 0.2, -2.2, -2.7); wall(2.4, 0.2, 2.0, -2.7); wall(0.2, 5.4, -3.2, 0); wall(0.2, 5.4, 3.2, 0); wall(6.4, 0.2, 0, 2.7);
    const lintel = mesh(new THREE.BoxGeometry(2.0, 0.8, 0.2), paper, { cast: false }); lintel.position.set(-0.2, 2.6, -2.7); kt.add(lintel);
    const sill = mesh(new THREE.BoxGeometry(2.0, 1.0, 0.2), paper, { cast: false }); sill.position.set(-0.2, 0.5, -2.7); kt.add(sill);
    const ceil = mesh(new THREE.PlaneGeometry(6.4, 5.4), toonMat('#f6eedc'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.0; kt.add(ceil);
    // the farm through the window at dusk
    const view = canvasTex(512, 384, (c, W, H) => {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6a8ad0'); g.addColorStop(0.55, '#f6b884'); g.addColorStop(1, '#c8a46a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#b8643c'; c.beginPath(); c.moveTo(0, H * 0.62); c.lineTo(W * 0.1, H * 0.45); c.lineTo(W * 0.35, H * 0.45); c.lineTo(W * 0.42, H * 0.6); c.lineTo(W * 0.6, H * 0.5); c.lineTo(W * 0.85, H * 0.5); c.lineTo(W, H * 0.62); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.fillStyle = '#b8a46a'; c.fillRect(0, H * 0.66, W, H);
      c.fillStyle = '#b8382c'; c.fillRect(W * 0.6, H * 0.5, W * 0.2, H * 0.2); c.beginPath(); c.moveTo(W * 0.58, H * 0.5); c.lineTo(W * 0.7, H * 0.38); c.lineTo(W * 0.82, H * 0.5); c.fill();
    });
    const vw = mesh(new THREE.PlaneGeometry(3.4, 2.4), new THREE.MeshBasicMaterial({ map: view }), { cast: false }); vw.position.set(-0.2, 1.6, -3.4); kt.add(vw);
    for (const [w, h, x, y] of [[2.0, 0.1, -0.2, 1.0], [2.0, 0.1, -0.2, 2.2], [0.1, 1.2, -1.2, 1.6], [0.1, 1.2, 0.8, 1.6], [0.06, 1.2, -0.2, 1.6]]) kt.add(box(w, h, 0.14, '#f4efe4', x, y, -2.62, 0.006));
    for (const s of [-1, 1]) { const cur = box(0.5, 1.4, 0.05, '#d8322a', -0.2 + s * 1.15, 1.75, -2.55, 0.006); kt.add(cur); }
    // table with a checked cloth
    const cloth = toonMat('#ffffff', { map: canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#f4f0e8'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(216,50,42,0.75)'; for (let i = 0; i < 8; i += 2) { c.fillRect(i * 16, 0, 16, H); c.fillRect(0, i * 16, W, 16); } }, { repeat: [3, 2] }) });
    kt.add(box(1.8, 0.07, 1.1, cloth, 0, 0.78, 0, 0.008));
    kt.add(box(1.84, 0.2, 1.14, cloth, 0, 0.7, 0, 0.006));
    for (const x of [-0.8, 0.8]) for (const z of [-0.45, 0.45]) kt.add(box(0.07, 0.62, 0.07, '#7a4a2a', x, 0.31, z, 0.004));
    // chairs
    const chair = (x, z, ry) => { const g = new THREE.Group(); g.add(box(0.48, 0.06, 0.48, '#8a5a32', 0, 0.46, 0, 0.006)); g.add(box(0.48, 0.6, 0.06, '#8a5a32', 0, 0.78, -0.22, 0.006)); for (const a of [-0.2, 0.2]) for (const b of [-0.2, 0.2]) g.add(box(0.05, 0.46, 0.05, '#6a4226', a, 0.23, b, 0.004)); g.position.set(x, 0, z); g.rotation.y = ry; kt.add(g); return g; };
    chair(-1.15, 0.0, Math.PI / 2); chair(1.15, 0.0, -Math.PI / 2);
    // plate, glass, the roast-chicken platter (empty for now)
    const plate = mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.03, 24), toonMat('#f8f6f0')); plate.position.set(-0.55, 0.83, 0); kt.add(outline(plate, 0.004));
    const platter = mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.04, 28), toonMat('#f8f6f0')); platter.scale.z = 0.7; platter.position.set(0.25, 0.835, 0.25); kt.add(outline(platter, 0.004));
    // stove, cupboard, clock
    kt.add(box(1.0, 0.9, 0.7, '#f2ece0', 2.4, 0.45, -2.2, 0.01)); for (const x of [2.15, 2.65]) { const b = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 16), toonMat('#2a2a2a')); b.position.set(x, 0.92, -2.2); kt.add(b); }
    kt.add(box(1.4, 1.9, 0.5, '#6a8a6a', -2.6, 0.95, -1.6, 0.01));
    const clock = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24), toonMat('#ffffff', { map: canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#f6f0e0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#111'; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 26); c.moveTo(64, 64); c.lineTo(92, 74); c.stroke(); }) })); clock.rotation.x = Math.PI / 2; clock.position.set(1.6, 2.3, -2.58); kt.add(outline(clock, 0.006));
    const lamp = new THREE.PointLight('#ffd8a0', 4, 9, 1.4); lamp.position.set(0, 2.5, 0.4); kt.add(lamp);
    milkJar.position.set(0.55, 0.815, -0.25); kt.add(milkJar);
    kt.add(towel);
  }

  // ================================================================ x-ray limbo
  const xr = G.xray;
  const scanLine = mesh(new THREE.PlaneGeometry(3, 0.012), new THREE.MeshBasicMaterial({ color: '#c8f6ff', transparent: true, opacity: 0.8 }), { cast: false });
  {
    const grid = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#081a3a'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,220,255,0.35)'; c.lineWidth = 2; for (let i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(i * W / 16, 0); c.lineTo(i * W / 16, H); c.stroke(); c.beginPath(); c.moveTo(0, i * H / 16); c.lineTo(W, i * H / 16); c.stroke(); } }, { repeat: [4, 4] });
    const f = mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ map: grid }), { cast: false }); f.rotation.x = -Math.PI / 2; xr.add(f);
    const back = mesh(new THREE.PlaneGeometry(12, 8), new THREE.MeshBasicMaterial({ map: grid }), { cast: false }); back.position.set(0, 4, -3); xr.add(back);
    scanLine.position.set(0, 0.5, 0.3); xr.add(scanLine);
  }

  // ================================================================ desert road + campus
  const rd = G.road;
  const truck = K.oldTruck({ paint: '#2a6a9a', trim: '#1e2a3a' }); rd.add(truck.group);
  const cage = new THREE.Group();
  {
    cage.add(box(0.8, 0.06, 0.6, '#8a6a42', 0, 0.03, 0, 0.006));
    for (let i = 0; i <= 6; i++) for (const z of [-0.3, 0.3]) cage.add(box(0.02, 0.6, 0.02, '#3a3a3a', -0.4 + i * 0.133, 0.33, z, 0));
    for (let i = 0; i <= 4; i++) for (const x of [-0.4, 0.4]) cage.add(box(0.02, 0.6, 0.02, '#3a3a3a', x, 0.33, -0.3 + i * 0.15, 0));
    cage.add(box(0.84, 0.05, 0.64, '#8a6a42', 0, 0.64, 0, 0.006));
    cage.position.set(0, truck.bed, -1.3); truck.body.add(cage);
    const banner = F.sign(['MIKE', 'EL POLLO SIN CABEZA'], 2.6, 0.62, { bg: '#ffd43b', fg: '#8e1e1a', border: 20, font: '900 170px "DejaVu Sans"' });
    for (const s of [-1, 1]) { const b = banner.clone(); b.position.set(s * 1.03, 1.52, -1.55); b.rotation.y = s * Math.PI / 2; truck.body.add(outline(b, 0.006)); }
    K.ground(rd, { size: 1400, base: '#d89a62', specks: ['#c88a52', '#e0a872', '#b87a48', '#e8b882'], n: 2600, repeat: 150 });
    K.patch(rd, 7, 900, (c, W, H) => { c.fillStyle = '#4a4a50'; c.fillRect(0, 0, W, H); c.fillStyle = '#f2c230'; for (let y = 0; y < H; y += 64) c.fillRect(W / 2 - 4, y, 8, 34); c.fillStyle = '#e8e8e0'; c.fillRect(14, 0, 6, H); c.fillRect(W - 20, 0, 6, H); }, { x: 0, z: -300, y: 0.02, repeat: [1, 60], res: [256, 256] });
    F.mesas(rd, { seed: 11, n: 22, dist: 220, arc: Math.PI * 2, center: 0 });
    for (let i = 0; i < 40; i++) { const side = i % 2 ? 1 : -1, c = F.cactus(i + 3, 0.8 + hash(i, 5) * 0.6); c.position.set(side * (6 + hash(i, 1) * 30), 0, 40 - i * 18 + hash(i, 2) * 8); rd.add(c); }
    for (let i = 0; i < 26; i++) { const p = new THREE.Group(); p.add(box(0.16, 7, 0.16, '#6a5038', 0, 3.5, 0, 0.008)); p.add(box(1.6, 0.1, 0.1, '#6a5038', 0, 6.6, 0, 0.006)); p.position.set(-6, 0, 50 - i * 36); rd.add(p); }
    K.clouds(rd, 9, { n: 10, y: 120, dist: 420, color: '#ffffff', glow: '#f4f0ea' });
    // the campus at the end of the road
    const camp = F.campus(); camp.position.set(0, 0, -230); rd.add(camp);
    K.patch(rd, 60, 30, (c, W, H) => { c.fillStyle = '#6aa04a'; c.fillRect(0, 0, W, H); c.fillStyle = '#5a9040'; for (let i = 0; i < 300; i++) c.fillRect(hash(i, 7) * W, hash(i, 8) * H, 4, 4); }, { x: 0, z: -210, y: 0.025 });
    for (const x of [-18, -11, 11, 18]) { const t = mesh(SW.pine(Math.abs(x), 1.6), toonMat('#ffffff', { vertexColors: true })); t.position.set(x, 0, -206); rd.add(t); }
    const az = F.sign(['PHOENIX', 'ARIZONA'], 1.6, 0.9, { bg: '#2a6a3a', fg: '#ffffff', border: 16, borderColor: '#ffffff' }); az.visible = false; rd.add(az);
  }

  // ================================================================ the lab
  const lb = G.lab;
  const clip = box(0.24, 0.32, 0.02, '#8a5a32', 0, 0, 0, 0.004); scene.add(clip);
  {
    const floor = mesh(new THREE.PlaneGeometry(8, 7), toonMat('#ffffff', { map: P.tileTex('#d8dcd2', '#c8ccc2', [6, 5]) }), { cast: false }); floor.rotation.x = -Math.PI / 2; lb.add(floor);
    const green = toonMat('#cfe0d4');
    const wall = (w, d, x, z) => { const m = mesh(new THREE.BoxGeometry(w, 3.4, d), green, { cast: false }); m.position.set(x, 1.7, z); lb.add(m); };
    wall(8, 0.2, 0, -3.5); wall(0.2, 7, -4, 0); wall(0.2, 7, 4, 0); wall(8, 0.2, 0, 3.5);
    const ceil = mesh(new THREE.PlaneGeometry(8, 7), toonMat('#f2f4f0'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.4; lb.add(ceil);
    // the bench Mike stands on
    lb.add(box(2.2, 0.1, 1.0, '#2a2a30', 0, 0.92, 0, 0.01)); lb.add(box(2.1, 0.86, 0.9, '#6a5a48', 0, 0.44, 0, 0.01));
    lb.add(box(0.6, 0.03, 0.45, '#e8ecef', 0, 0.985, 0.05, 0.004));
    // shelves of flasks, a blackboard, a microscope
    lb.add(box(3.0, 0.08, 0.4, '#8a6a4a', -1.6, 1.9, -3.2, 0.006)); lb.add(box(3.0, 0.08, 0.4, '#8a6a4a', -1.6, 2.5, -3.2, 0.006));
    ['#7ad8a8', '#f2a64a', '#d86aa8', '#6ab8f2', '#f2e04a', '#a8e86a'].forEach((col, i) => { const f = F.flask(col, 1 + (i % 3) * 0.2); f.position.set(-2.8 + i * 0.45, 1.94 + (i % 2) * 0.6, -3.15); lb.add(f); });
    const bb = canvasTex(512, 384, (c, W, H) => {
      c.fillStyle = '#2a4a3a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f4ea'; c.fillStyle = '#f4f4ea'; c.lineWidth = 5;
      c.beginPath(); c.ellipse(240, 230, 90, 60, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(300, 190); c.lineTo(330, 90); c.lineTo(352, 90); c.lineTo(330, 200); c.stroke();
      c.setLineDash([10, 8]); c.beginPath(); c.arc(342, 70, 26, 0, 7); c.stroke(); c.setLineDash([]);
      c.font = '900 44px "DejaVu Sans"'; c.fillText('?', 380, 66); c.fillText('?!', 150, 120);
      c.beginPath(); c.moveTo(220, 290); c.lineTo(215, 350); c.moveTo(260, 290); c.lineTo(265, 350); c.stroke();
      c.font = '700 30px "DejaVu Sans"'; c.fillText('H2O + ?', 40, 330);
    });
    const board = mesh(new THREE.PlaneGeometry(2.6, 1.6), toonMat('#ffffff', { map: bb }), { cast: false }); board.position.set(1.6, 1.9, -3.38); lb.add(outline(board, 0.01));
    lb.add(box(2.7, 0.1, 0.1, '#8a6a4a', 1.6, 1.06, -3.35, 0.006));
    const mic = new THREE.Group(); mic.add(box(0.18, 0.04, 0.22, '#2a2a30', 0, 0.02, 0, 0.004)); mic.add(box(0.05, 0.3, 0.05, '#2a2a30', 0, 0.17, -0.06, 0.004)); const tube = mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.22, 12), toonMat('#e8ecef')); tube.position.set(0, 0.3, 0.0); tube.rotation.x = 0.4; mic.add(outline(tube, 0.004)); mic.position.set(-0.75, 0.97, -0.2); lb.add(mic);
    const lamp = new THREE.PointLight('#f4f8ff', 4, 10, 1.3); lamp.position.set(0, 3.0, 0.5); lb.add(lamp);
  }

  // ================================================================ the fair at night
  const fr = G.fair;
  const booth = F.ticketBooth('25¢'); booth.position.set(-3.0, 0, -3.0); booth.rotation.y = 0.35; fr.add(booth);
  const stg = F.stage(); stg.position.set(3.2, 0, -7.5); stg.rotation.y = -0.25; fr.add(stg);
  const cash = F.cashTable(); cash.position.set(6.2, 0, -3.4); cash.rotation.y = -0.6; fr.add(cash);
  const scaleP = F.scaleProp(); scene.add(scaleP);
  const coverTex = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => canvasTex(256, 340, (c, W, H) => {
    c.fillStyle = ['#f2ead6', '#ffffff', '#d8322a', '#2a5aa8'][i % 4]; c.fillRect(0, 0, W, H);
    c.fillStyle = i % 4 === 2 || i % 4 === 3 ? '#fff' : '#111'; c.font = '900 42px "DejaVu Serif"'; c.textAlign = 'center'; c.fillText(['WEEKLY', 'PICTURE', 'NEWS', 'LOOK!'][i % 4], W / 2, 52);
    c.fillStyle = '#e8a85a'; c.fillRect(24, 74, W - 48, 200);
    if (i < 4) { c.fillStyle = '#f4ecd9'; c.beginPath(); c.ellipse(W / 2, 200, 56, 46, 0, 0, 7); c.fill(); c.fillStyle = '#ecb85c'; c.fillRect(W / 2 + 8, 110, 26, 60); c.fillStyle = '#f0c02e'; c.fillRect(W / 2 - 14, 244, 6, 26); c.fillRect(W / 2 + 8, 244, 6, 26); }
    c.fillStyle = i % 4 === 2 || i % 4 === 3 ? '#fff' : '#111'; c.font = '900 26px "DejaVu Sans"'; c.fillText(i < 4 ? 'MIKE!' : '1946', W / 2, 310);
  }));
  const stand = F.newsstand(coverTex); stand.position.set(-7.0, 0, -7.5); stand.rotation.y = 0.5; fr.add(stand);
  const cal = F.calendar((() => { const M = ['SEP', 'OCT', 'NOV', 'DIC', 'ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO']; const L = []; for (let i = 0; i < 19; i++) { const m = (8 + i) % 12; L.push([M[m], String(1945 + Math.floor((8 + i) / 12))]); } return L; })());
  const ferris = new THREE.Group();
  const fairLights = [];
  const spotMike = new THREE.SpotLight('#fff2d0', 0, 14, 0.42, 0.4, 1.2);
  {
    K.ground(fr, { size: 1400, base: '#5a4a3a', specks: ['#4a3a2e', '#6a5644', '#544434'], n: 1600, repeat: 140 });
    K.patch(fr, 26, 20, (c, W, H) => { c.fillStyle = '#c8a878'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(140,110,70,0.5)'; for (let i = 0; i < 900; i++) c.fillRect(hash(i, 3) * W, hash(i, 4) * H, 3, 2); }, { x: 1, z: -5, y: 0.02 });
    const tn = F.tent({ r: 6, h: 3.6, peak: 3.2 }); tn.position.set(-1, 0, -17); fr.add(tn);
    const tn2 = F.tent({ r: 3.4, h: 2.6, peak: 2.2, stripes: ['#2a5aa8', '#f4ecd8'] }); tn2.position.set(12, 0, -16); fr.add(tn2);
    const arch = F.sign(['★ MIKE ★', 'EL POLLO SIN CABEZA'], 5.2, 1.3, { bg: '#1a1a2a', fg: '#ffd43b', border: 24, borderColor: '#ff4a7a', basic: true, font: '900 200px "DejaVu Sans"' }); arch.position.set(-1, 5.4, -10.8); fr.add(outline(arch, 0.012));
    for (const x of [-3.7, 1.7]) fr.add(box(0.18, 5.6, 0.18, '#c8322a', x, 2.8, -10.9, 0.008));
    // ferris wheel
    const ring = mesh(new THREE.TorusGeometry(9, 0.14, 8, 64), new THREE.MeshBasicMaterial({ color: '#ffb86a', toneMapped: false })); ferris.add(ring);
    const ring2 = mesh(new THREE.TorusGeometry(6, 0.08, 8, 48), new THREE.MeshBasicMaterial({ color: '#ff6a9a', toneMapped: false })); ferris.add(ring2);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const sp = mesh(new THREE.BoxGeometry(0.08, 9, 0.08), new THREE.MeshBasicMaterial({ color: '#f4ecd8', toneMapped: false })); sp.position.set(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 0); sp.rotation.z = a + Math.PI / 2; ferris.add(sp); const cab = box(0.9, 0.7, 0.6, ['#d8322a', '#ffd43b', '#2a8a8a', '#2a5aa8'][i % 4], Math.cos(a) * 9, Math.sin(a) * 9 - 0.6, 0, 0.01); cab.userData.a = a; ferris.add(cab); }
    ferris.position.set(-24, 10.5, -42); fr.add(ferris);
    for (const s of [-1, 1]) { const leg = box(0.3, 12, 0.3, '#8a8a92', 0, 0, 0, 0.01); leg.position.set(-24 + s * 3, 5.5, -42); leg.rotation.z = s * 0.25; fr.add(leg); }
    F.stringLights(fr, [[-8, 4.2, -2], [-3.7, 5.0, -10.5], [1.7, 5.0, -10.5], [9, 4.2, -2]], { sag: 0.5, n: 12 });
    F.stringLights(fr, [[-8, 4.2, -2], [0, 4.6, 3], [9, 4.2, -2]], { sag: 0.4, n: 12 });
    for (const [x, z] of [[-8, -2], [9, -2], [0, 3]]) fr.add(box(0.14, 4.4, 0.14, '#6a5038', x, 2.2, z, 0.006));
    for (const [x, y, z, c, i] of [[-1.6, 3.4, -0.6, '#ffc070', 2.2], [3.2, 3.0, -5.5, '#ffd8a0', 3], [6, 2.4, -2.5, '#ffc070', 3], [-7, 2.6, -6, '#ffe0b0', 2.5], [-1, 3.6, -9.5, '#ff9a6a', 4]]) { const L = new THREE.PointLight(c, i, 11, 1.3); L.position.set(x, y, z); fr.add(L); fairLights.push(L); }
    spotMike.position.set(3.2, 6.5, -3.5); spotMike.target.position.set(3.2, 1.4, -7.5); fr.add(spotMike); fr.add(spotMike.target);
    // a notice board for the calendar
    const nb = new THREE.Group(); nb.add(box(1.4, 1.6, 0.1, '#7a5a3a', 0, 1.25, 0, 0.01)); for (const x of [-0.6, 0.6]) nb.add(box(0.1, 2.1, 0.1, '#5a3a22', x, 1.05, -0.06, 0.006)); nb.position.set(6.6, 0, -8.2); nb.rotation.y = -0.45; fr.add(nb);
    cal.position.set(0, 1.25, 0.08); nb.add(cal);
    // the cash table loot
  }

  const mag = new THREE.Group();
  { const cv = mesh(new THREE.PlaneGeometry(0.42, 0.56), toonMat('#ffffff', { map: coverTex[0] }), { cast: false }); cv.position.z = 0.011; mag.add(outline(cv, 0.003)); mag.add(box(0.42, 0.56, 0.02, '#f4ecd8', 0, 0, 0, 0.003)); scene.add(mag); }

  // ================================================================ desert motel (outside and room 3)
  const mt = G.motel;
  const motelB = F.motel(); motelB.position.set(0, 0, -6); mt.add(motelB);
  const truck2 = K.oldTruck({ paint: '#2a6a9a', trim: '#1e2a3a' }); truck2.group.position.set(8.6, 0, 1.6); truck2.group.rotation.y = 0.35; mt.add(truck2.group);
  const room = new THREE.Group(); room.position.set(0, 0, 40); mt.add(room);
  const suit1 = F.suitcase(); const clothes = [];
  const mikeBox = new THREE.Group();
  const roomLamp = new THREE.PointLight('#ffc070', 0, 7, 1.4);
  const syr = F.syringe(); scene.add(syr);
  {
    K.ground(mt, { size: 1400, base: '#7a6048', specks: ['#6a5040', '#8a7058', '#5a4636'], n: 1600, repeat: 140 });
    K.patch(mt, 30, 8, (c, W, H) => { c.fillStyle = '#3a3a40'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8e8e0'; for (let x = 0; x < W; x += 60) c.fillRect(x, H * 0.4, 6, H * 0.6); }, { x: 0, z: 1.2, y: 0.02 });
    F.mesas(mt, { seed: 21, n: 16, dist: 240, arc: Math.PI * 2, center: 0, color: '#6a4a46', band: '#5a3a38', cap: '#7a5a54' });
    for (const [x, z, s] of [[-12, 2, 1.2], [-15, -3, 0.9], [13, 4, 1.1], [16, -2, 1.3], [-9, 6, 0.8]]) { const c = F.cactus(Math.round(x * z), s); c.position.set(x, 0, z); mt.add(c); }
    const az = F.sign(['PHOENIX', 'ARIZONA'], 1.8, 1.0, { bg: '#2a6a3a', fg: '#ffffff', border: 16, borderColor: '#ffffff' }); az.position.set(-8.5, 2.2, 3.5); az.rotation.y = 0.5; mt.add(outline(az, 0.008));
    for (const s of [-0.6, 0.6]) mt.add(box(0.1, 2.0, 0.1, '#8a8a8a', -8.5 + s * Math.cos(0.5), 1.0, 3.5 - s * Math.sin(0.5), 0.006));
    for (const [x, c] of [[-3, '#ffcf7a'], [3.2, '#ffcf7a']]) { const L = new THREE.PointLight(c, 2.0, 8, 1.3); L.position.set(x, 2.6, -1.8); mt.add(L); }
    const neonL = new THREE.PointLight('#ff4a7a', 6, 14, 1.2); neonL.position.set(12, 6, -1); mt.add(neonL);
    // room 3
    const floor = mesh(new THREE.PlaneGeometry(5, 4.4), toonMat('#ffffff', { map: canvasTex(128, 128, (c, W, H) => { c.fillStyle = '#4a7a7a'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(30,60,60,0.4)'; for (let i = 0; i < 300; i++) c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 3, 3); }, { repeat: [3, 3] }) }), { cast: false }); floor.rotation.x = -Math.PI / 2; room.add(floor);
    const wp = toonMat('#ffffff', { map: P.wallpaperTex('#e8c8a0', '#d4b088', [4, 2]) });
    const wall = (w, d, x, z) => { const m = mesh(new THREE.BoxGeometry(w, 2.8, d), wp, { cast: false }); m.position.set(x, 1.4, z); room.add(m); };
    wall(5, 0.2, 0, -2.2); wall(0.2, 4.4, -2.5, 0); wall(0.2, 4.4, 2.5, 0); wall(5, 0.2, 0, 2.2);
    const ceil = mesh(new THREE.PlaneGeometry(5, 4.4), toonMat('#f2e6cc'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 2.8; room.add(ceil);
    const b = F.bed(); b.position.set(-1.0, 0, -0.9); room.add(b);
    room.add(box(0.5, 0.6, 0.45, '#6a4a32', 0.6, 0.3, -1.8, 0.008));
    const lb2 = mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 12), toonMat('#c9a03a')); lb2.position.set(0.6, 0.75, -1.8); room.add(outline(lb2, 0.004));
    const shd = mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.22, 16, 1, true), toonMat('#f4e6c8', { side: THREE.DoubleSide, emissive: '#ffcf7a', emissiveIntensity: 0.6 })); shd.position.set(0.6, 0.98, -1.8); room.add(outline(shd, 0.004));
    roomLamp.position.set(0.6, 1.3, -1.5); room.add(roomLamp);
    const blinds = mesh(new THREE.PlaneGeometry(1.4, 1.1), toonMat('#ffffff', { map: canvasTex(64, 64, (c, W, H) => { c.fillStyle = '#ff7a9a'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a2a3a'; for (let y = 0; y < H; y += 8) c.fillRect(0, y, W, 4); }), emissive: '#ff4a7a', emissiveIntensity: 0.3 }), { cast: false }); blinds.position.set(1.4, 1.6, -2.09); room.add(blinds);
    suit1.position.set(1.4, 0.42, 0.6); suit1.rotation.y = -0.4; room.add(suit1);
    room.add(box(0.9, 0.06, 0.6, '#8a6a42', 1.4, 0.38, 0.6, 0.006)); for (const x of [1.0, 1.8]) room.add(box(0.05, 0.38, 0.5, '#6a4a32', x, 0.19, 0.6, 0.004));
    mikeBox.add(box(0.7, 0.05, 0.55, '#c8a468', 0, 0.025, 0, 0.006));
    for (const [w, d, x, z] of [[0.7, 0.04, 0, 0.26], [0.7, 0.04, 0, -0.26], [0.04, 0.55, 0.33, 0], [0.04, 0.55, -0.33, 0]]) mikeBox.add(box(w, 0.32, d, '#c8a468', x, 0.16, z, 0.006));
    const straw = mesh(new THREE.BoxGeometry(0.62, 0.08, 0.48), toonMat('#e2c26a')); straw.position.y = 0.08; mikeBox.add(straw);
    mikeBox.position.set(0.3, 0, 0.2); room.add(mikeBox);
    for (let i = 0; i < 4; i++) { const cl = box(0.36, 0.04, 0.3, ['#3d6fa8', '#f2e6cc', '#b8442e', '#4a7a4a'][i], 0, 0, 0, 0.004); cl.visible = false; scene.add(cl); clothes.push(cl); }
  }

  // ================================================================ heaven
  const hv = G.heaven;
  {
    const cm = toonMat('#ffffff', { emissive: '#e8eef8', emissiveIntensity: 0.25 });
    for (let i = 0; i < 70; i++) { const s = 1.2 + hash(i, 1) * 2.6; const m = mesh(new THREE.IcosahedronGeometry(s, 2), cm, { cast: false }); m.position.set((hash(i, 2) - 0.5) * 36, -1.5 + hash(i, 3) * 1.2 - (i > 40 ? 8 : 0), -4 - hash(i, 4) * 30); m.scale.y = 0.55; hv.add(m); }
    const rays = mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, (c, W, H) => { c.translate(W / 2, H / 2); for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); c.fillStyle = i % 2 ? 'rgba(255,240,190,0.25)' : 'rgba(255,255,255,0)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-30, -W); c.lineTo(30, -W); c.fill(); } const g = c.createRadialGradient(0, 0, 0, 0, 0, W / 2); g.addColorStop(0, 'rgba(255,250,220,0.9)'); g.addColorStop(0.3, 'rgba(255,240,200,0.2)'); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.fillRect(-W / 2, -H / 2, W, H); }), transparent: true, depthWrite: false, fog: false }), { cast: false });
    rays.position.set(0, 9, -30); hv.add(rays); hv.rays = rays;
  }

  // ================================================================ Fruita today
  const ft = G.fruita;
  const statueChick = new Chicken({ palette: 'metal', headless: true, rooster: true, seed: 9, scale: 2.2 });
  const statueG = F.statue(statueChick.root); statueG.position.set(0, 0, -6); ft.add(statueG); statueChick.root.rotation.y = 1.15;
  statueChick.update(0, { crow: 0.1, wings: 0.35 });
  {
    K.ground(ft, { size: 1400, base: '#b8a46a', specks: ['#a8945a', '#c8b47a', '#9a8a52'], n: 1600, repeat: 140 });
    K.patch(ft, 12, 120, (c, W, H) => { c.fillStyle = '#5a5a60'; c.fillRect(0, 0, W, H); c.fillStyle = '#f2f2ea'; for (let y = 0; y < H; y += 60) c.fillRect(W / 2 - 3, y, 6, 30); }, { x: 0, z: -20, y: 0.02, repeat: [1, 10], res: [128, 256] });
    K.patch(ft, 9, 9, (c, W, H) => { c.fillStyle = '#c8b8a0'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,100,80,0.5)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * W / 9, 0); c.lineTo(i * W / 9, H); c.stroke(); c.beginPath(); c.moveTo(0, i * H / 9); c.lineTo(W, i * H / 9); c.stroke(); } }, { x: 0, z: -6, y: 0.03 });
    for (const sx of [-1, 1]) {
      const walk = mesh(new THREE.BoxGeometry(3.2, 0.16, 120), toonMat('#d8d0c0'), { cast: false }); walk.position.set(sx * 7.6, 0.08, -20); ft.add(walk);
      let z = 10, k = 0;
      while (z > -70) {
        const w = 6 + hash(k, sx + 3) * 4, h = 5 + hash(k, sx + 4) * 4;
        const col = ['#b8603e', '#d8b88a', '#8a4a3a', '#c8a070', '#a86a4a', '#e0d0b0'][(k + (sx > 0 ? 3 : 0)) % 6];
        const shop = SW.townHouse({ w, h, d: 7, color: col, shutter: '#2a5a7a', seed: k + (sx > 0 ? 50 : 0), shop: { sign: ['CAFE', 'HARDWARE', 'BAKERY', 'BOOKS', 'DINER', 'ANTIQUES'][(k + (sx > 0 ? 2 : 0)) % 6], color: ['#2a5a7a', '#8a2a2a', '#2a6a3a', '#6a4a2a'][k % 4] } });
        shop.position.set(sx * 12.5, 0, z - w / 2); shop.rotation.y = -sx * Math.PI / 2; ft.add(shop); z -= w + 0.1; k++;
      }
    }
    F.mesas(ft, { seed: 31, n: 16, dist: 260, arc: Math.PI * 1.3, center: 0 });
    for (let i = 0; i < 6; i++) F.bunting(ft, [[-9, 5.2, 4 - i * 6], [9, 5.2, 2 - i * 6]], { sag: 0.4, n: 14 });
    const ban = F.sign(['FIESTA DE MIKE', 'EL POLLO SIN CABEZA'], 7, 1.5, { bg: '#ffd43b', fg: '#8e1e1a', border: 26, font: '900 170px "DejaVu Sans"' }); ban.position.set(0, 6.2, -16); ft.add(outline(ban, 0.012));
    for (const x of [-3.6, 3.6]) ft.add(box(0.14, 6.6, 0.14, '#6a5038', x, 3.3, -16.05, 0.006));
    K.clouds(ft, 12, { n: 10, y: 120, dist: 420, color: '#ffffff', glow: '#f4f0ea' });
  }

  // ================================================================ cast
  const mk = (p, seed) => { const c = new Character({ palette: p, seed }); scene.add(c.root); actor(c.root); return c; };
  const you = mk(PAL.you, 3), suegra = mk(PAL.suegra, 5), sci = [mk(PAL.sci1, 7), mk(PAL.sci2, 9), mk(PAL.sci3, 11)];
  const farmers = [mk(PAL.farm1, 13), mk(PAL.farm2, 15), mk(PAL.farm3, 17)];
  const crowd = CROWD.map((p, i) => mk(p, 40 + i * 3));
  const today = TODAY.map((p, i) => mk(p, 80 + i * 3));
  // the mother-in-law: a bun and pearls
  { const bun = outline(mesh(new THREE.SphereGeometry(0.17, 16, 12), toonMat('#c8c8c8')), 0.012); bun.position.set(0, 0.36, -0.2); suegra.head.add(bun);
    for (let i = 0; i < 11; i++) { const a = -1.1 + i * 0.22; const p = mesh(new THREE.SphereGeometry(0.022, 8, 6), toonMat('#f8f4ec')); p.position.set(Math.sin(a) * 0.2, 0.62 - Math.cos(a * 0.9) * 0.03, Math.cos(a) * 0.17 + 0.02); suegra.torso.add(p); } }
  // scientists' spectacles
  for (const s of sci) { for (const x of [-0.15, 0.15]) { const r = mesh(new THREE.TorusGeometry(0.085, 0.014, 8, 24), toonMat('#1a1a1a')); r.position.set(x, 0.06, 0.395); s.head.add(r); } const br = mesh(new THREE.BoxGeometry(0.1, 0.014, 0.014), toonMat('#1a1a1a')); br.position.set(0, 0.08, 0.41); s.head.add(br); }
  const hk = (o) => { const c = new Chicken(o); scene.add(c.root); actor(c.root); return c; };
  const mike = hk({ palette: 'mike', headless: true, seed: 1 });
  const mikeH = hk({ palette: 'mike', headless: false, seed: 1 });
  const mikeX = hk({ palette: 'mike', headless: true, xray: true, seed: 1, scale: 1 });
  const hens = [hk({ palette: 'brown', rooster: false, seed: 3 }), hk({ palette: 'white', rooster: false, seed: 5 }), hk({ palette: 'black', rooster: false, seed: 7 }), hk({ palette: 'speck', rooster: false, seed: 11 })];
  const copyHens = [hk({ palette: 'brown', rooster: false, seed: 13 }), hk({ palette: 'white', rooster: true, seed: 15 }), hk({ palette: 'speck', rooster: false, seed: 17 })];

  function guy(c, t, set, x, z, o = {}) {
    show(c.root);
    c.root.position.set(O[set].x + x, (o.y || 0) + O[set].y, O[set].z + z);
    c.root.rotation.y = o.face ? yawTo(x, z, o.face[0], o.face[1]) : (o.yaw || 0);
    const ps = o.pose || 'idle';
    c.applyPose(o.from || ps, ps, o.k ?? 1, t, { talk: o.talk || 0, walk: o.walk || 0, run: o.run || 0, flail: o.flail || 0 });
    if (ps === 'wave') c.arms[0].el.rotation.z = Math.sin(t * 11) * 0.45;
    if (o.headPitch) c.head.rotation.x += o.headPitch;
    if (o.headYaw) c.head.rotation.y += o.headYaw;
    if (o.sit) sitDown(c, o.sit);
    const blink = o.expr === 'happy' ? 0 : blinkAt(t + c.seed * 1.7);
    const look = o.look || [0, 0], mouth = o.mouth || 0;
    const key = `${o.expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
    if (c._fk !== key) { c.drawFace({ expr: o.expr || 'neutral', mouth, blink, look }); c._fk = key; }
    return c;
  }
  // sitting on a chair: thighs forward, shins down
  function sitDown(c, k) {
    c.root.position.y -= 0.14 * k;
    for (const L of c.legs) { L.pivot.rotation.x = -1.5 * k; L.knee.rotation.x = 1.5 * k; }
  }
  // point an arm at a world position (side -1 right, 1 left), bending the elbow when it is closer than full reach
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion();
  function reach(c, side, target) {
    const a = c.arms.find((x) => x.side === side);
    c.root.updateMatrixWorld(true);
    const S = a.sh.getWorldPosition(new THREE.Vector3());
    const d = target.clone().sub(S);
    c.torso.getWorldQuaternion(_q); d.applyQuaternion(_q.invert());
    const D = Math.min(0.63, d.length()); d.normalize();
    const rz = Math.asin(THREE.MathUtils.clamp(d.x, -1, 1)), cz = Math.cos(rz);
    let rx = Math.atan2(-d.z / cz, -d.y / cz);
    const cosB = THREE.MathUtils.clamp((0.09 + 0.1089 - D * D) / (2 * 0.3 * 0.33), -1, 1), bend = Math.PI - Math.acos(cosB);
    rx += Math.asin(THREE.MathUtils.clamp(0.33 * Math.sin(bend) / Math.max(D, 0.05), -1, 1));
    a.sh.rotation.set(rx, 0, rz); a.el.rotation.set(-bend, 0, 0);
  }
  const hands = (c) => { c.root.updateMatrixWorld(true); return c.arms.map((a) => a.grip.getWorldPosition(new THREE.Vector3())); };
  const mid = (c) => { const [a, b] = hands(c); return a.add(b).multiplyScalar(0.5); };
  // Mike on the scale on the stage: kg on the dial, how fat he is, how far the needle has got
  function weighIn(c, kg, fat, k) {
    spotMike.intensity = 9;
    scaleP.visible = true; scaleP.position.copy(stg.localToWorld(V(1.05, 0.66, 0.35))); scaleP.rotation.y = stg.rotation.y;
    spotMike.target.position.copy(scaleP.position).sub(O.fair).add(V(0, 0.5, 0));
    scaleP.set(kg * k);
    hen(mike, c.t, 'fair', 0, 0, { fat, wings: 0.15 }); mike.root.position.copy(scaleP.localToWorld(V(0, scaleP.top, 0.02))); mike.root.rotation.y = stg.rotation.y + 0.45;
  }
  // chickens
  function hen(h, t, set, x, z, o = {}) {
    show(h.root);
    h.root.position.set(O[set].x + x, O[set].y + (o.y || 0), O[set].z + z);
    h.root.rotation.y = o.face ? yawTo(x, z, o.face[0], o.face[1]) : (o.yaw || 0);
    if (o.size) h.root.scale.setScalar(o.size); else h.root.scale.setScalar(h.size);
    h.update(t, { blink: blinkAt(t * 1.3 + h.seed), ...o });
    return h;
  }
  // an axe in world space: edge = point of the blade, hdir = handle direction (grip -> head), bdir = which way the blade faces
  function axeAt(axe, edge, hdir, bdir) {
    const y = hdir.clone().normalize(), z = bdir.clone().sub(y.clone().multiplyScalar(bdir.dot(y))).normalize(), x = new THREE.Vector3().crossVectors(y, z);
    axe.visible = true;
    axe.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    axe.position.copy(edge).addScaledVector(y, -0.7).addScaledVector(z, -0.25);
    return axe.position.clone();
  }
  // a chop swing in the vertical plane through the character: phi = handle angle above horizontal
  function swing(c, axe, phi) {
    c.root.updateMatrixWorld(true);
    const f = new THREE.Vector3(Math.sin(c.root.rotation.y), 0, Math.cos(c.root.rotation.y)), up = V(0, 1, 0);
    const S = c.root.position.clone().add(V(0, 1.12, 0)).addScaledVector(f, 0.05);
    const h = f.clone().multiplyScalar(Math.cos(phi)).addScaledVector(up, Math.sin(phi));
    const grip = S.clone().addScaledVector(f, 0.5 * Math.cos(phi - 0.25)).addScaledVector(up, 0.5 * Math.sin(phi - 0.25));
    const b = f.clone().multiplyScalar(Math.sin(phi)).addScaledVector(up, -Math.cos(phi));
    const edge = grip.clone().addScaledVector(h, 0.62).addScaledVector(b, 0.25);
    axeAt(axe, edge, h, b);
    reach(c, -1, grip.clone().addScaledVector(h, 0.0)); reach(c, 1, grip.clone().addScaledVector(h, 0.16));
    return edge;
  }
  // where the edge lands for a given swing angle, relative to the character's root (forward, up)
  const swingEdge = (phi) => { const g = [0.05 + 0.5 * Math.cos(phi - 0.25), 1.12 + 0.5 * Math.sin(phi - 0.25)]; return [g[0] + 0.62 * Math.cos(phi) + 0.25 * Math.sin(phi), g[1] + 0.62 * Math.sin(phi) - 0.25 * Math.cos(phi)]; };
  // Mike on the chopping block, neck stretched across it (with or without his head)
  const NECK_Y = BLOCK_TOP + 0.3;
  function onBlock(h, t, set, bx, bz, o = {}) {
    return hen(h, t, set, bx, bz - 0.12, { y: BLOCK_TOP - 0.02, sit: 1, neckPitch: 1.25, look: [0, -0.5], yaw: 0, ...o });
  }

  // ================================================================ sets
  const sunset = { fog: ['#f2c8a0', 80, 700], hemi: ['#ffe6c8', '#7a5a3a', 1.1], sun: ['#ffc890', 2.7, [10, 7, 12]], fill: ['#ffe0c0', 0.8, [-6, 5, 14]], rim: ['#ffb070', 0.9, [-10, 8, -14]], exposure: 1.06, sat: 1.12, warm: 1.12, vig: 0.3, bloom: 0.35 };
  const night = { fog: ['#121a34', 25, 160], bg: '#121a34', hemi: ['#6a7ab0', '#2a1a14', 0.75], sun: ['#a8b8ff', 0.7, [-6, 12, 6]], fill: ['#ffc890', 0.7, [3, 3, 8]], rim: ['#7f9fff', 0.8, [-4, 6, -8]], exposure: 1.08, sat: 1.1, warm: 1.02, vig: 0.42, bloom: 0.7 };
  const nightSky = () => { sky.visible = true; sky.setColors('#070c24', '#18204a', '#3a3460'); stars.visible = true; moon.visible = true; };
  const daySky = (a, b, c) => () => { sky.visible = true; sky.setColors(a, b, c); stars.visible = false; moon.visible = false; };
  const indoor = () => { sky.visible = false; stars.visible = false; moon.visible = false; };
  const sets = {
    farm: { group: fm, env: sunset, apply: daySky('#3d6fc0', '#f0b888', '#ffd08a') },
    farmDusk: { group: fm, env: { ...sunset, sun: ['#ff9a5a', 2.4, [12, 4, 6]], hemi: ['#ffc8a8', '#5a3a3a', 1.0], warm: 1.2, exposure: 1.02 }, apply: daySky('#2a4a90', '#e88a6a', '#ffb070') },
    morning: { group: fm, env: { fog: ['#e8eef4', 80, 700], hemi: ['#e6f0ff', '#8a7a5a', 1.15], sun: ['#fff2dc', 2.8, [-10, 9, 12]], fill: ['#eef4ff', 0.8, [6, 5, 14]], rim: ['#fff0d8', 0.6, [8, 8, -14]], exposure: 1.06, sat: 1.08, warm: 1.0, vig: 0.25 }, apply: daySky('#4f86d0', '#b8d4ee', '#fff0d8') },
    kitchen: { group: kt, env: { fog: ['#3a2a1e', 14, 50], hemi: ['#fff2dc', '#7a5a3a', 1.1], sun: ['#ffd8a8', 1.8, [-2, 6, -8]], fill: ['#fff0dc', 0.9, [3, 4, 6]], rim: ['#ffc890', 0.6, [-3, 4, -6]], exposure: 1.06, sat: 1.08, warm: 1.12, vig: 0.35 }, apply: indoor },
    xray: { group: xr, env: { fog: ['#081a3a', 6, 30], bg: '#081a3a', hemi: ['#9fe8ff', '#081a3a', 0.6], sun: ['#9fe8ff', 0.4, [0, 10, 4]], fill: ['#9fe8ff', 0.3, [0, 3, 6]], rim: ['#9fe8ff', 0.4, [0, 4, -6]], exposure: 1.0, sat: 1.05, vig: 0.5, bloom: 1.1 }, apply: indoor },
    road: { group: rd, env: { fog: ['#f2dcc0', 120, 900], hemi: ['#e8f0ff', '#a8784a', 1.1], sun: ['#fff0d6', 3.0, [14, 22, 10]], fill: ['#eef4ff', 0.9, [-6, 8, 20]], rim: ['#fff0d8', 0.6, [-10, 12, -20]], exposure: 1.05, sat: 1.1, warm: 1.04 }, apply: daySky('#3a78d0', '#a8ccec', '#f6e2c4') },
    lab: { group: lb, env: { fog: ['#c8d4cc', 12, 40], hemi: ['#f4f8ff', '#8a8a7a', 1.2], sun: ['#ffffff', 1.6, [2, 8, 4]], fill: ['#f0f8ff', 1.0, [0, 3, 8]], rim: ['#e0f0ff', 0.5, [-3, 4, -6]], exposure: 1.06, sat: 1.0, warm: 0.98, vig: 0.3 }, apply: indoor },
    fair: { group: fr, env: night, apply: nightSky },
    fairEmpty: { group: fr, env: { ...night, hemi: ['#4a5a90', '#1a1010', 0.55], fill: ['#8aa0ff', 0.35, [3, 3, 8]], exposure: 1.0, vig: 0.6, bloom: 0.5, sat: 0.9 }, apply: nightSky },
    motel: { group: mt, env: { ...night, fill: ['#ff8ab0', 0.5, [4, 3, 8]] }, apply: nightSky },
    room: { group: mt, env: { fog: ['#20141a', 8, 30], hemi: ['#6a5a8a', '#2a1a14', 0.6], sun: ['#ffd8a0', 0.9, [3, 5, 1]], fill: ['#ffc890', 0.6, [2, 2, 5]], rim: ['#ff7a9a', 0.7, [-2, 3, -6]], exposure: 1.04, sat: 1.08, warm: 1.06, vig: 0.5 }, apply: indoor },
    heaven: { group: hv, env: { fog: ['#d8e8f8', 30, 140], hemi: ['#ffffff', '#c8b898', 1.0], sun: ['#fff4dc', 2.2, [3, 10, 6]], fill: ['#fff8e8', 0.7, [0, 3, 8]], rim: ['#ffe8b0', 0.9, [0, 4, -6]], exposure: 0.98, sat: 1.05, warm: 1.06, vig: 0.3, bloom: 0.45 }, apply: daySky('#5f9ae0', '#b8d8f4', '#fff2dc') },
    fruita: { group: ft, env: { fog: ['#e8eef4', 100, 800], hemi: ['#e8f0ff', '#8a7a5a', 1.1], sun: ['#fff2dc', 2.9, [12, 20, 14]], fill: ['#eef4ff', 0.9, [-6, 8, 20]], rim: ['#fff0d8', 0.6, [-10, 12, -20]], exposure: 1.05, sat: 1.12, warm: 1.02 }, apply: daySky('#3a78d0', '#a8ccec', '#f2ead8') },
  };

  // ================================================================ shots
  // the farmer stands left of the block facing +x; the edge of the axe lands on Mike's neck
  const CHOP_PHI = -0.05;
  const [cf, cu] = swingEdge(CHOP_PHI);
  const YOU_X = -cf, YOU_Z = 0.2;          // the chop plane runs through z = YOU_Z
  const chopFarmer = (c, set, phi, o = {}) => { guy(you, c.t, set, YOU_X, YOU_Z, { yaw: Math.PI / 2, expr: o.expr || 'angry', look: o.look || [0.3, 0.5], ...o }); return swing(you, axeMain, phi); };
  const crowdAt = (set, list, t, o = {}) => list.forEach(([x, z, yaw, pose, expr, extra], i) => guy((o.cast || crowd)[(i + (o.off || 0)) % (o.cast || crowd).length], t, set, x, z, { yaw, pose: pose || 'idle', expr: expr || 'neutral', ...(o.each ? o.each(i) : {}), ...(extra || {}) }));

  const shots = {
    open: {
      set: 'farm', dof: 0.0005, focus: V(-0.5, 1.0, 0.1),
      cam: { pos: [3.0, 1.5, 6.4], to: [2.2, 1.4, 5.0], look: [-0.5, 1.45, 0], lookTo: [-0.45, 1.35, 0], fov: 42, ease: 'out' },
      act(c) {
        mill.fan.rotation.z = c.t * 2.2;
        // he winds up on "cenar" and the axe falls just before the cut
        const up = sstep(0.62, 0.84, c.u), down = sstep(0.93, 0.985, c.u);
        const phi = lerp(lerp(-0.6, 2.4, up), CHOP_PHI, down);
        chopFarmer(c, 'farm', phi, { expr: up > 0.5 ? 'angry' : 'smirk', look: [0.4, 0.4] });
        onBlock(mikeH, c.t, 'farm', 0, 0, { look: [lerp(0, -0.6, up), -0.5] });
        if (up > 0.6) spr('excl', V(0.2, NECK_Y + 0.45, 0.3), 0.22);
        hen(hens[0], c.t, 'farm', 0.95, 1.3, { peck: 1, yaw: -0.8 });
        hen(hens[1], c.t, 'farm', 1.45, 0.5, { peck: 1, yaw: 2.4, peckRate: 7 });
        c.flash = 0.6 * sstep(0.985, 1, c.u);
      },
    },
    walk: {
      set: 'farm', dof: 0.0012, focus: (c) => mike.tip(),
      cam: { pos: [1.5, 1.2, 4.6], to: [1.4, 1.1, 4.8], look: [-0.5, 0.95, 0.3], lookTo: [-0.3, 0.8, 0.8], fov: 48 },
      act(c) {
        // stands up on "levanta", hops down and struts towards us on "andando"
        const st = sstep(0.3, 0.45, c.u), w = sstep(0.5, 1, c.u), hop = sstep(0.5, 0.6, c.u);
        if (c.u < 0.5) onBlock(mike, c.t, 'farm', 0, 0, { sit: 1 - st, neckPitch: 1.25 * (1 - st), choke: 0.4 * (1 - st) });
        else hen(mike, c.t, 'farm', lerp(0.1, 0.35, w), lerp(0.35, 2.3, w), { y: BLOCK_TOP * (1 - hop) + 0.25 * Math.sin(Math.PI * hop), walk: hop > 0.9 ? 1 : 0, flap: 1 - hop, yaw: 0.05, speed: 12 });
        featherBurst(V(0, NECK_Y, 0.25), c.t - 4.5, { n: 14, seed: 3, mat: ['cream', 'gold'] });
        guy(you, c.t, 'farm', YOU_X, YOU_Z, { yaw: Math.PI / 2 + 0.7 * sstep(0.3, 0.6, c.u), pose: c.u > 0.4 ? 'flail' : 'idle', expr: 'shock', mouth: 0.8, flail: c.u > 0.4 ? 0.6 : 0 });
        axeAt(axeMain, V(-0.55, 0.05, 0.75), V(-1, 0, 0.3), V(0, 0, 1));
        hen(hens[0], c.t, 'farm', 0.95, 1.3, { look: [0.6, 0.2], yaw: -1.4, beak: 0.8 * pulse(c.u, 0.5, 0.9) });
        if (c.u > 0.42) spr('q', V(0.95, 1.0, 1.3), 0.2);
      },
    },
    suegra: {
      set: 'kitchen', dof: 0.0012, focus: W3('kitchen', -0.9, 1.4, 0),
      cam: { pos: at('kitchen', 0.85, 1.5, 2.25), to: at('kitchen', 0.6, 1.45, 1.9), look: at('kitchen', -1.2, 1.1, -0.15), fov: 42 },
      act(c) {
        guy(suegra, c.t, 'kitchen', -1.15, 0, { yaw: Math.PI / 2, sit: 1, pose: 'hold', expr: c.u > 0.5 ? 'happy' : 'smirk', mouth: c.u > 0.5 ? 0.6 + 0.3 * Math.sin(c.t * 9) : 0.2, talk: 0.3, look: [0.4, 0] });
        const [rh, lh] = [suegra.arms[0].grip, suegra.arms[1].grip];
        suegra.root.updateMatrixWorld(true);
        fork.visible = true; knife.visible = true;
        rh.getWorldPosition(fork.position); fork.position.y += 0.12; fork.rotation.set(0, 0, 0.15);
        lh.getWorldPosition(knife.position); knife.position.y += 0.13; knife.rotation.set(0, 0, -0.15);
        // she drums the cutlery, then dreams of the neck
        const bang = Math.abs(Math.sin(c.t * 10)) * (1 - sstep(0.45, 0.5, c.u));
        fork.position.y += bang * 0.05; knife.position.y += bang * 0.05;
        if (c.u > 0.52) for (let i = 0; i < 3; i++) { const s = ((c.t * 0.9 + i / 3) % 1); spr('heart', W3('kitchen', -0.8 + 0.2 * Math.sin(i * 2 + c.t * 2), 1.55 + s * 0.45, 0.2 + i * 0.12), 0.14 + 0.06 * Math.sin(s * Math.PI), { op: 1 - s }); }
        guy(you, c.t, 'kitchen', 1.3, -1.2, { face: [-1.15, 0], expr: 'bored', pose: 'hips' });
      },
    },
    aim: {
      set: 'farm', dof: 0.0016, focus: V(0.0, NECK_Y, 0.15),
      cam: { pos: [-1.65, 1.6, 1.35], to: [-1.5, 1.5, 1.2], look: [0.05, 0.95, 0.15], fov: 40 },
      act(c) {
        // over your shoulder: the edge slides up the neck towards the head on "más arriba"
        const k = sstep(0.3, 0.6, c.u);
        onBlock(mikeH, c.t, 'farm', 0, 0, { look: [lerp(-0.4, -0.9, k), -0.35], blink: 0 });
        mikeH.root.updateMatrixWorld(true);
        const base = mikeH.neckG.getWorldPosition(new THREE.Vector3()), tip = mikeH.neckTip.getWorldPosition(new THREE.Vector3());
        const target = base.clone().lerp(tip, lerp(0.2, 0.92, k));
        guy(you, c.t, 'farm', YOU_X + 0.05, target.z - 0.02, { yaw: Math.PI / 2, expr: 'angry', look: [0.4, 0.5] });
        const edge = target.clone().add(V(0, 0.05 + 0.015 * Math.sin(c.t * 3), 0));
        const hd = V(0.95, -0.3, 0).normalize(), g = axeAt(axeMain, edge, hd, V(0, -1, 0));
        reach(you, -1, g.clone()); reach(you, 1, g.clone().addScaledVector(hd, 0.16));
        aimRing.visible = true; aimRing.position.copy(target); aimRing.quaternion.setFromUnitVectors(V(0, 1, 0), tip.clone().sub(base).normalize()); aimRing.scale.setScalar(1 + 0.08 * Math.sin(c.t * 12));
        if (k > 0.95) spr('excl', tip.clone().add(V(0.05, 0.26, 0.05)), 0.16);
      },
    },
    chop: {
      set: 'farm', dof: 0.0010, focus: V(-0.3, 0.95, 0.15),
      cam: { pos: [0.6, 1.3, 3.8], to: [0.5, 1.25, 3.4], look: [-0.6, 1.05, 0.1], fov: 50 },
      act(c) {
        // the swing lands on "Tanto"; then the head is gone but Mike sits up
        const down = sstep(0.0, 0.14, c.u);
        const phi = lerp(1.9, CHOP_PHI, down);
        const edge = chopFarmer(c, 'farm', phi, { expr: c.u > 0.3 ? 'shock' : 'angry', mouth: c.u > 0.3 ? 0.6 : 0 });
        if (c.u < 0.14) onBlock(mikeH, c.t, 'farm', 0, 0, { look: [0.6, -0.4] });
        else onBlock(mike, c.t, 'farm', 0, 0, { neckPitch: lerp(1.25, 0.2, sstep(0.3, 0.7, c.u)), sit: 1 - sstep(0.55, 0.85, c.u), wings: 0.3 * pulse(c.u, 0.2, 0.6) });
        featherBurst(edge, c.t - (13.08 + 0.14 * 2.71), { n: 18, seed: 5, mat: ['cream', 'gold'], spread: 1.6 });
        c.flash = 0.9 * pulse(c.u, 0.13, 0.19);
        c.shake = 0.05 * pulse(c.u, 0.13, 0.3);
      },
    },
    brain: {
      set: 'xray', dof: 0.0,
      cam: { pos: at('xray', 0.95, 1.3, 1.9), to: at('xray', 0.75, 1.25, 1.5), look: at('xray', 0.12, 1.0, 0.25), fov: 40 },
      act(c) {
        hen(mikeX, c.t, 'xray', 0, 0, { yaw: 0.55, neckPitch: -0.05, size: 1.5 }); mikeX.tail.visible = false;
        scanLine.position.y = 0.3 + ((c.t * 0.6) % 1) * 1.1;
        // the brain stem pulses on "cerebro"
        mikeX.brain.scale.multiplyScalar(1 + 0.5 * pulse(c.u, 0.62, 0.95));
      },
    },
    peck: {
      set: 'farm', dof: 0.0012, focus: (c) => mike.root.position.clone().add(V(0, 0.4, 0)),
      cam: { pos: [2.6, 0.75, 3.5], to: [2.4, 0.7, 3.25], look: [1.0, 0.45, 1.3], fov: 40 },
      act(c) {
        hen(mike, c.t, 'farm', 1.0, 1.3, { yaw: 1.25, peck: c.u > 0.4 ? 1 : 0.3, peckRate: 11 });
        hen(hens[0], c.t, 'farm', 1.85, 0.55, { yaw: -2.2, peck: 1, peckRate: 8 });
        hen(hens[1], c.t, 'farm', 0.2, 0.4, { yaw: 1.9, peck: 1, peckRate: 7 });
        hen(hens[2], c.t, 'farm', 0.85, -0.3, { yaw: 0.4, look: [-0.8, 0.1], beak: 0.6 * pulse(c.u, 0.5, 0.8) });
        if (c.u > 0.55) spr('q', V(0.85, 1.05, -0.3), 0.16);
      },
    },
    preen: {
      set: 'farm', dof: 0.0016, focus: (c) => mike.root.position.clone().add(V(0, 0.45, 0)),
      cam: { pos: [2.4, 0.75, 1.9], to: [2.3, 0.74, 1.85], look: [1.0, 0.5, 1.3], fov: 36 },
      act(c) {
        hen(mike, c.t, 'farm', 1.0, 1.3, { yaw: -0.4, preen: sstep(0, 0.35, c.u) * (0.85 + 0.15 * Math.sin(c.t * 18)), preenSide: 1 });
        featherBurst(V(1.15, 0.55, 1.35), c.t - 20.3, { n: 4, seed: 9, spread: 0.4, up: 0.8, mat: 'cream', off: 18 });
      },
    },
    crow: {
      set: 'farmDusk', dof: 0.0008, focus: V(-2.6, 1.6, -3.2),
      cam: { pos: [-4.1, 1.05, -4.6], to: [-4.0, 1.1, -4.45], look: [-2.6, 1.75, -3.2], fov: 42 },
      act(c) {
        const cr = sstep(0.1, 0.25, c.u);
        hen(mike, c.t, 'farm', -2.6, -3.2, { y: 1.2, yaw: -1.4, crow: cr, wings: 0.4 * cr, flap: pulse(c.u, 0.12, 0.3) });
        if (c.u > 0.45) for (let i = 0; i < 4; i++) { const s = ((c.t * 0.8 + i / 4) % 1); spr(i % 2 ? 'bubble' : 'note', mike.tip().add(V(-0.05 * i, 0.1 + s * 0.7, 0.12 + 0.12 * Math.sin(s * 9 + i))), 0.13 + 0.05 * (i % 2), { rot: 0.4 * Math.sin(c.t * 6 + i), op: 1 - s * s }); }
      },
    },
    morning: {
      set: 'morning', dof: 0.0008, focus: (c) => mike.root.position.clone().add(V(0, 0.4, 0)),
      cam: { pos: [4.4, 1.3, 1.4], to: [4.25, 1.27, 1.1], look: [2.75, 0.35, -2.3], fov: 46 },
      act(c) {
        // asleep by the coop; up and flapping on "vivo"
        const wake = sstep(0.5, 0.62, c.u);
        hen(mike, c.t, 'farm', 3.1, -2.0, { yaw: 0.9, sit: 1 - wake, tuck: 1 - wake, flap: pulse(c.u, 0.6, 0.85), wings: 0.2 * wake });
        if (wake < 0.5) spr('z', mike.root.position.clone().add(V(0.15, 0.6 + ((c.t * 0.7) % 1) * 0.4, 0)), 0.14, { op: 1 - ((c.t * 0.7) % 1) });
        mill.fan.rotation.z = c.t * 1.5;
        // a hen pecking beside him jumps out of her feathers when he gets up
        const jump = Math.sin(Math.PI * sstep(0.55, 0.7, c.u));
        hen(hens[3], c.t, 'farm', 2.1, -2.6, { yaw: 1.03 - 0.3 * sstep(0.55, 0.6, c.u), peck: wake > 0.3 ? 0 : 1, y: 0.25 * jump, flap: jump, beak: wake > 0.3 ? 0.9 : 0, look: [0, 0.2 * wake] });
        if (wake > 0.4) spr('excl', V(2.1, 1.15 + 0.03 * Math.sin(c.t * 10), -2.6), 0.18);
      },
    },
    name: {
      set: 'morning', dof: 0.0014, focus: (c) => mike.root.position.clone().add(V(0, 0.45, 0)),
      cam: { pos: [3.25, 0.75, -0.55], to: [3.2, 0.72, -0.75], look: [2.8, 0.7, -2.2], fov: 40 },
      act(c) {
        coop.nameSign.visible = true;
        hen(mike, c.t, 'farm', 2.85, -2.0, { yaw: 0.2, crow: 0.25 + 0.1 * Math.sin(c.t * 4), wings: 0.15 });
      },
    },
    feed: {
      set: 'kitchen', dof: 0.0014, focus: (c) => mike.tip(),
      cam: { pos: at('kitchen', 2.3, 1.6, 1.2), to: at('kitchen', 1.95, 1.52, 0.85), look: at('kitchen', -0.2, 1.25, -0.6), lookTo: at('kitchen', -0.1, 1.22, -0.5), fov: 44 },
      act(c) {
        hen(mike, c.t, 'kitchen', 0.15, -0.15, { y: 0.84, yaw: 2.85, neckPitch: -0.25 });
        const tip = mike.tip();
        guy(you, c.t, 'kitchen', -0.4, -1.1, { face: [0.15, -0.15], expr: 'happy', headPitch: 0.3, pose: 'idle' });
        const dp = tip.clone().add(V(0, 0.2 + 0.03 * Math.sin(c.t * 2), 0));
        dropper.visible = true; dropper.position.copy(dp); dropper.rotation.set(0, 0, 0.1);
        reach(you, -1, dp.clone().add(V(0, 0.04, 0)));
        // a drop every 0.55 s from "cuentagotas" on
        if (c.u > 0.25) for (let i = 0; i < 3; i++) { const s = ((c.t + i * 0.55) % 1.65) / 1.65; const d = drops[i]; if (s < 0.25) { d.visible = true; d.position.copy(dp).add(V(0, -0.135 - s * 4 * 0.06, 0)); } }
      },
    },
    uni: {
      set: 'road', dof: 0.0003,
      cam: { pos: at('road', 2.5, 2.5, -197), to: at('road', 2.2, 2.7, -199), look: at('road', 0, 6, -222), fov: 46 },
      act(c) {
        const k = sstep(0, 0.9, c.u);
        truck.group.position.set(1.8, 0, lerp(-198, -213, k)); truck.group.rotation.y = Math.PI;
        truck.body.position.y = 0.02 * Math.sin(c.t * 20) * (1 - k);
        for (const w of truck.wheels) w.rotation.x = -c.t * 8 * (1 - k);
        hen(mike, c.t, 'road', 0, 0, { size: 0.6 }); mike.root.position.copy(cage.getWorldPosition(new THREE.Vector3())).add(V(0, 0.05, 0)); mike.root.rotation.y = Math.PI;
      },
    },
    scientists: {
      set: 'lab', dof: 0.001, focus: W3('lab', 0, 1.5, -0.6),
      cam: { pos: at('lab', 0.2, 2.55, 3.3), to: at('lab', 0.18, 2.5, 3.05), look: at('lab', 0, 1.08, -0.4), fov: 50 },
      act(c) {
        const shock = sstep(0.45, 0.5, c.u);
        hen(mike, c.t, 'lab', lerp(0.5, -0.3, c.u), 0.15, { y: 0.99, yaw: -Math.PI / 2, walk: 1, speed: 10 });
        const L = [[-0.78, -0.85, 'shrug'], [0.02, -1.2, 'facepalm'], [0.8, -0.8, 'flail']];
        L.forEach(([x, z, ps], i) => guy(sci[i], c.t, 'lab', x, z, { face: [mike.root.position.x - O.lab.x, 0.1], pose: shock > 0.5 ? ps : 'hold', expr: shock > 0.5 ? 'shock' : 'neutral', mouth: shock > 0.5 ? 0.9 : 0, headPitch: 0.3 - 0.2 * shock, flail: ps === 'flail' ? shock : 0, y: 0.12 * Math.sin(Math.PI * sstep(0.45, 0.6, c.u)) }));
        clip.visible = true;
        const hp = sci[2].arms[1].grip.getWorldPosition(new THREE.Vector3());
        if (shock < 0.5) { clip.position.copy(hp); clip.rotation.set(-0.6, 0, 0); }
        else { const s = (c.u - 0.5) * c.dur; clip.position.set(hp.x + 0.2 * s, Math.max(0.03, hp.y + 1.2 * s - 4.9 * s * s), hp.z + 0.3 * s); clip.rotation.set(-0.6 + s * 8, s * 5, 0); }
        if (shock > 0.5) for (let i = 0; i < 3; i++) spr('excl', sci[i].root.position.clone().add(V(0.1, 2.35 + 0.05 * Math.sin(c.t * 9 + i), 0)), 0.22);
      },
    },
    copy: {
      set: 'farm', dof: 0.0006,
      cam: { pos: [-21.6, 1.75, 22.6], to: [-21.9, 1.75, 22.2], look: [-27.2, 1.15, 15.2], fov: 46 },
      act(c) {
        copyBlocks.forEach((b, i) => {
          const bx = b.position.x, bz = b.position.z;
          onBlock(copyHens[i], c.t, 'farm', bx, bz, { look: [0.5 * Math.sin(c.t * 2 + i), -0.8] });
          const up = sstep(0.1 + i * 0.08, 0.4 + i * 0.08, c.u);
          guy(farmers[i], c.t, 'farm', bx + YOU_X, bz + YOU_Z, { yaw: Math.PI / 2, expr: 'angry', look: [0.3, 0.4] });
          swing(farmers[i], copyAxes[i], lerp(-0.6, 2.3, up) - 0.08 * Math.sin(c.t * 3 + i) * up);
        });
      },
    },
    copyfail: {
      set: 'farm', dof: 0.0006, desat: 0.35,
      cam: { pos: [-21.9, 1.75, 22.2], to: [-22.1, 1.8, 21.9], look: [-27.2, 1.15, 15.2], fov: 46 },
      act(c) {
        copyBlocks.forEach((b, i) => {
          const bx = b.position.x, bz = b.position.z;
          guy(farmers[i], c.t, 'farm', bx + YOU_X - 0.3, bz + YOU_Z + 0.2, { yaw: Math.PI / 2 + 0.9, pose: ['facepalm', 'shrug', 'idle'][i], expr: i === 2 ? 'bored' : 'neutral', headPitch: 0.35 });
          axeAt(copyAxes[i], V(bx + 0.05, BLOCK_TOP - 0.03, bz + 0.1), V(0.85, -0.45, 0), V(0, -1, 0));
          featherBurst(V(bx, 1.6, bz), c.t - 37.0 + i * 0.2, { n: 8, seed: 20 + i, spread: 0.8, up: 0.2, mat: ['brown', 'white', 'cream'][i], off: i * 8 });
        });
      },
    },
    tour: {
      set: 'road', dof: 0.0003,
      cam: (c) => { const z = -40 - c.s * 11; return { pos: at('road', 7.6, 1.5, z - 7.0 + c.u * 1.5), look: at('road', 1.4, 2.5, z - 0.8), fov: 42 }; },
      act(c) {
        const z = -40 - c.s * 11;
        truck.group.position.set(1.8, 0, z); truck.group.rotation.y = Math.PI;
        truck.body.position.y = 0.025 * Math.sin(c.t * 22); truck.body.rotation.z = 0.01 * Math.sin(c.t * 9);
        for (const w of truck.wheels) w.rotation.x = -c.t * 22;
        hen(mike, c.t, 'road', 0, 0, { size: 0.6, wings: 0.3 + 0.2 * Math.sin(c.t * 5), crow: 0.3 }); mike.root.position.copy(cage.getWorldPosition(new THREE.Vector3())).add(V(0, 0.05, 0)); mike.root.rotation.y = Math.PI / 2;
        guy(you, c.t, 'road', 0, 0, { expr: 'happy', pose: 'wave' }); you.root.position.copy(truck.body.localToWorld(V(-1.12, 0.72, 0.75))); you.root.rotation.y = Math.PI / 2 + 0.5;
      },
    },
    queue: {
      set: 'fair', dof: 0.0008, focus: W3('fair', -1.7, 1.5, -1.3),
      cam: { pos: at('fair', 1.6, 1.75, 2.6), to: at('fair', 1.35, 1.72, 2.25), look: at('fair', -2.0, 1.35, -2.2), fov: 46 },
      act(c) {
        const Q = [[-1.74, -2.15], [-0.91, -1.52], [-0.24, -0.89]].map(([x, z], i) => [x, z, 0.5 * (yawTo(x, z, -2.8, -2.6) + yawTo(x, z, 1.6, 2.6)) + 0.12 * Math.sin(i), i === 0 ? 'point' : i % 3 === 1 ? 'hips' : 'idle', i % 2 ? 'happy' : 'neutral']);
        crowdAt('fair', Q, c.t, { each: (i) => ({ headYaw: 0.25 * Math.sin(c.t * 1.2 + i) }) });
        guy(you, c.t, 'fair', -3.15, -3.05, { face: [1.6, 2.6], expr: 'happy', pose: c.u > 0.5 ? 'cheer' : 'open', talk: 0.5 });
        // a coin flips into the booth on "veinticinco centavos"
        const s = (c.u - 0.25) * c.dur;
        if (s > 0 && s < 0.7) { const k = s / 0.7; spr('coin', W3('fair', lerp(-1.75, -2.9, k), 1.45 + Math.sin(k * Math.PI) * 0.6, lerp(-2.0, -2.7, k)), 0.18, { rot: s * 12 }); }
      },
    },
    money: {
      set: 'fair', dof: 0.0012, focus: W3('fair', 6.3, 1.4, -3.6),
      cam: { pos: at('fair', 4.4, 1.9, 0.4), to: at('fair', 4.6, 1.9, 0.0), look: at('fair', 6.2, 1.95, -3.6), fov: 44 },
      act(c) {
        spotMike.intensity = 14;
        guy(you, c.t, 'fair', 6.6, -4.2, { face: [4.4, 0.4], expr: 'happy', pose: c.u > 0.4 ? 'cheer' : 'hold', mouth: 0.5, talk: 0.4 });
        cash.stacks.forEach((s, i) => { s.visible = c.u > i * 0.07; s.scale.y = 1 + 2 * sstep(0.2, 0.9, c.u) * (i % 3 === 0 ? 1 : 0.5); });
        hen(mike, c.t, 'fair', 0, 0, { crow: 0.3 + 0.2 * Math.sin(c.t * 3) }); mike.root.position.copy(stg.localToWorld(V(0, stg.top, 0))); mike.root.rotation.y = stg.rotation.y + 0.6;
        if (c.u > 0.3) for (let i = 0; i < 6; i++) { const s = ((c.t * 0.6 + i / 6) % 1); spr('coin', W3('fair', 5.4 + i * 0.3, 3.2 - s * 2.4, -3.4 + 0.3 * Math.sin(i * 3)), 0.14, { rot: s * 9 + i }); }
      },
    },
    magazine: {
      set: 'fair', dof: 0.0012, focus: W3('fair', -5.9, 1.5, -5.6),
      cam: { pos: at('fair', -4.6, 1.75, -1.9), to: at('fair', -4.75, 1.75, -2.3), look: at('fair', -6.3, 2.05, -6.4), fov: 44 },
      act(c) {
        guy(you, c.t, 'fair', -5.9, -5.6, { face: [-4.6, -1.9], expr: 'happy', pose: 'hold', mouth: 0.4, talk: 0.3 });
        mag.visible = true; mag.position.copy(mid(you)).add(V(0.05, 0.12, 0.12)); mag.rotation.set(-0.2, you.root.rotation.y, 0);
      },
    },
    weight: {
      set: 'fair', dof: 0.0014, cap: 0.83, focus: (c) => mike.root.position.clone().add(V(0, 0.45, 0)),
      cam: { pos: at('fair', 3.5, 1.75, -4.3), to: at('fair', 3.58, 1.72, -4.55), look: at('fair', 4.2, 1.5, -6.9), fov: 44 },
      act(c) {
        weighIn(c, 1.1 + 0.3 * Math.sin(c.t * 12) * Math.exp(-c.s * 2.5), 1, sstep(0.05, 0.25, c.u));
      },
    },
    weight2: {
      set: 'fair', dof: 0.0014, cap: 0.83, focus: (c) => mike.root.position.clone().add(V(0, 0.5, 0)),
      cam: { pos: at('fair', 3.6, 1.72, -4.65), to: at('fair', 3.65, 1.7, -4.8), look: at('fair', 4.2, 1.5, -6.9), fov: 44 },
      act(c) {
        const g = sstep(0.0, 0.3, c.u);
        weighIn(c, lerp(1.1, 3.6, g) + 0.25 * Math.sin(c.t * 14) * Math.exp(-c.s * 3) * g, lerp(1, 1.5, g), 1);
        if (g > 0.9) spr('star', mike.root.position.clone().add(V(0.35, 0.95 + 0.05 * Math.sin(c.t * 8), 0)), 0.2, { rot: c.t * 2 });
      },
    },
    months: {
      set: 'fair', dof: 0.001, cap: 0.57, focus: W3('fair', 6.6, 1.2, -8.2),
      cam: { pos: at('fair', 5.0, 1.35, -4.85), to: at('fair', 5.05, 1.35, -5.0), look: at('fair', 6.55, 1.1, -8.15), fov: 46 },
      act(c) {
        const p = Math.min(17.99, c.s * 11); cal.show(Math.floor(p), p - Math.floor(p));
        const px = 0.45 * Math.sin(c.t * 1.6), vx = Math.cos(c.t * 1.6);
        hen(mike, c.t, 'fair', 6.2 + px, -7.3 + px * 0.4, { yaw: vx > 0 ? 1.5 : -1.2, walk: 1, speed: 13, fat: 1.4 });
      },
    },
    monthsface: {
      set: 'fair', dof: 0.002, focus: (c) => mike.tip(),
      cam: (c) => ({ pos: W3('fair', 6.2 + (1.35 - 0.2 * c.u) * Math.sin(1.0), 1.15, -7.3 + (1.35 - 0.2 * c.u) * Math.cos(1.0)), look: W3('fair', 6.27, 0.72, -7.2), fov: 38 }),
      act(c) {
        cal.show(18, 0);
        hen(mike, c.t, 'fair', 6.2, -7.3, { yaw: 0.4, fat: 1.4, crow: 0.15, neckYaw: 0.15 * Math.sin(c.t * 4) });
        if (c.u > 0.3) spr('star', mike.tip().add(V(0.0, 0.2, 0.12)), 0.07 + 0.02 * Math.sin(c.t * 14), { rot: c.t * 4 });
      },
    },
    motel: {
      set: 'motel', dof: 0.0004,
      cam: { pos: at('motel', 15.5, 1.5, 13.5), to: at('motel', 14.4, 1.6, 11.6), look: at('motel', 10.0, 3.6, -1.0), fov: 46 },
      act(c) {
        const fl = Math.sin(c.t * 37) > 0.85 ? 0.3 : 1;
        motelB.neonA.material.color.setScalar(fl); motelB.neonB.material.color.setScalar(Math.sin(c.t * 2) > -0.6 ? 1 : 0.2);
      },
    },
    choke: {
      set: 'room', dof: 0.0012, cap: 0.52, focus: W3('motel', 0.3, 0.5, 40.2),
      cam: { pos: at('motel', 1.4, 1.35, 41.8), to: at('motel', 1.3, 1.3, 41.6), look: at('motel', -0.4, 0.72, 39.5), fov: 44 },
      act(c) {
        roomLamp.intensity = c.u > 0.3 ? 4 : 0.8;
        hen(mike, c.t, 'motel', 0.3, 40.2, { y: 0.08, yaw: 0.6, choke: 1, flap: 0.6 });
        const up = sstep(0.25, 0.4, c.u);
        guy(you, c.t, 'motel', -1.0, 38.9, { y: 0.2, yaw: 0.6, pose: up > 0.5 ? 'flail' : 'idle', flail: up, expr: up > 0.5 ? 'shock' : 'bored', mouth: up });
        for (const L of you.legs) { L.pivot.rotation.x = -1.45; L.knee.rotation.x = 0.1; }
        for (let i = 0; i < 3; i++) { const s = ((c.t * 1.4 + i / 3) % 1); spr('bubble', mike.tip().add(V(0.05 * Math.sin(i * 3 + s * 7), 0.05 + s * 0.35, 0)), 0.07, { op: 1 - s }); }
        if (up > 0.5) spr('excl', you.root.position.clone().add(V(0.1, 2.3, 0)), 0.22);
      },
    },
    syringe: {
      set: 'room', dof: 0.0012, focus: W3('motel', 1.4, 0.9, 40.8),
      cam: { pos: at('motel', -0.5, 1.7, 38.7), to: at('motel', -0.4, 1.68, 38.9), look: at('motel', 1.25, 1.15, 41.0), fov: 44 },
      act(c) {
        roomLamp.intensity = 4;
        suit1.lid.rotation.x = -1.9;
        guy(you, c.t, 'motel', 1.35, 41.35, { face: [1.0, 40.4], pose: 'flail', flail: 1, expr: 'shock', mouth: 0.7, headPitch: 0.35 });
        clothes.forEach((cl, i) => { const s = ((c.t * 1.6 + i / 4) % 1); cl.visible = true; cl.position.copy(W3('motel', 1.4 + (i - 1.5) * 0.5 * s, 0.6 + Math.sin(s * Math.PI) * 1.1, 40.6 - 0.9 * s)); cl.rotation.set(s * 6 + i, s * 4, i); });
        if (c.u > 0.2) spr('q', W3('motel', 1.6, 2.45 + 0.04 * Math.sin(c.t * 8), 41.35), 0.24);
      },
    },
    syringeface: {
      set: 'fairEmpty', dof: 0.002, focus: W3('fair', 6.2, 0.9, -3.4),
      cam: { pos: at('fair', 5.55, 1.25, -2.35), to: at('fair', 5.75, 1.08, -2.75), look: at('fair', 6.2, 0.86, -3.4), fov: 38 },
      act(c) {
        fairLights.forEach((L) => (L.intensity *= 0.25));
        cash.stacks.forEach((s) => (s.visible = false));
        syr.visible = true; syr.position.copy(cash.localToWorld(V(0.1, 0.875, 0.05))); syr.rotation.set(0, cash.rotation.y + 0.5, 0);
        if (c.u > 0.45) spr('excl', syr.position.clone().add(V(0, 0.35 + 0.03 * Math.sin(c.t * 10), 0)), 0.14);
      },
    },
    heaven: {
      set: 'heaven', dof: 0.0006,
      cam: (c) => { const y = lerp(0.2, 2.8, sstep(0, 1, c.u)); return { pos: at('heaven', 0.5, y + 0.55, 2.4), look: at('heaven', 0, y + 0.5, 0), fov: 42 }; },
      act(c) {
        const y = lerp(0.2, 2.8, sstep(0, 1, c.u));
        hen(mike, c.t, 'heaven', 0.06 * Math.sin(c.t * 1.5), 0, { y, yaw: 0.35 + 0.2 * Math.sin(c.t), flap: 0.7, halo: true, sit: 0.4 });
        G.heaven.rays.rotation.z = c.t * 0.05;
      },
    },
    festival: {
      set: 'fruita', dof: 0.0004,
      cam: { pos: at('fruita', 2.6, 2.0, 8.0), to: at('fruita', 1.8, 2.3, 6.4), look: at('fruita', -0.5, 2.4, -6), fov: 46 },
      act(c) {
        const L = []; for (let i = 0; i < 8; i++) L.push([-3.4 + (i % 4) * 2.1 + (Math.floor(i / 4) ? 0.9 : 0), -0.5 - Math.floor(i / 4) * 2.2 + 0.3 * Math.sin(i), 0.2 * Math.sin(i * 2), 'hips', 'happy']);
        crowdAt('fruita', L, c.t, { cast: today, each: (i) => ({ y: 0.08 * Math.abs(Math.sin(c.t * 5 + i)), headYaw: 0.3 * Math.sin(c.t * 2.5 + i) }) });
        // the chicken dance: elbows flap
        today.forEach((p, i) => { p.arms.forEach((a) => (a.sh.rotation.z += a.side * 0.5 * Math.abs(Math.sin(c.t * 9 + i)))); });
      },
    },
    statue: {
      set: 'fruita', dof: 0.0005,
      cam: { pos: at('fruita', 2.2, 1.7, -1.9), to: at('fruita', 1.8, 2.0, -2.5), look: at('fruita', 0, 2.4, -6), fov: 44 },
      act(c) {
        guy(today[0], c.t, 'fruita', -1.4, -4.4, { face: [0, -6], pose: 'point', expr: 'happy' });
      },
    },
    finale: {
      set: 'fruita', dof: 0.0008, focus: W3('fruita', 0, 1.6, -1.5),
      cam: { pos: at('fruita', 0.5, 1.75, 3.9), to: at('fruita', 0.35, 1.7, 3.1), look: at('fruita', 0, 1.45, -1.6), fov: 46 },
      act(c) {
        const pt = sstep(0.5, 0.6, c.u);
        guy(you, c.t, 'fruita', 0, -1.5, { yaw: 0.15 * Math.sin(c.t * 2) * (1 - pt), expr: pt > 0.5 ? 'shock' : 'happy', mouth: pt * 0.6, pose: pt > 0.5 ? 'shrug' : 'idle', headYaw: 0.3 * Math.sin(c.t * 3) * pt });
        const ring = [[-1.2, -0.5], [1.25, -0.6], [-0.9, -3.0], [1.1, -3.2], [-1.9, -2.2], [2.0, -2.3]];
        ring.forEach(([x, z], i) => guy(today[i + 1], c.t, 'fruita', x, z, { face: [0, -1.5], pose: pt > 0.5 ? 'point' : 'hips', k: pt > 0.5 ? sstep(0.5, 0.6 + i * 0.03, c.u) : 1, from: 'hips', expr: pt > 0.5 ? 'smirk' : 'happy' }));
      },
    },
    finalface: {
      set: 'fruita', dof: 0.0016, focus: W3('fruita', 0, 1.6, -1.5),
      // close on your smirk for "mal", then pull back to find Mike floating at your shoulder with his halo
      cam: (c) => { const k = sstep(0.35, 0.75, c.u); return { pos: W3('fruita', lerp(0.25, 0.55, k), lerp(1.65, 1.75, k), lerp(0.35 - 0.1 * c.u, 1.35, k)), look: W3('fruita', lerp(0.05, 0.32, k), lerp(1.55, 1.6, k), -1.5), fov: lerp(40, 50, k) }; },
      act(c) {
        guy(you, c.t, 'fruita', 0, -1.5, { yaw: 0, expr: 'smirk', pose: c.u < 0.35 ? 'shrug' : 'idle', look: [0.25, 0], headYaw: c.u > 0.5 ? 0.35 : 0 });
        // Mike pops in beside you with his halo
        const pop = sstep(0.45, 0.6, c.u);
        if (pop > 0) hen(mike, c.t, 'fruita', 0.68, -1.0, { y: 1.2 + 0.05 * Math.sin(c.t * 4), yaw: -0.5, size: 0.9 * pop, flap: 0.6, halo: true, crow: c.u > 0.62 ? 0.6 : 0, wings: 0.3 });
      },
    },
  };
  // the aim ring around Mike's neck
  const aimRing = mesh(new THREE.TorusGeometry(0.085, 0.009, 6, 24), new THREE.MeshBasicMaterial({ color: '#ff3a2a', toneMapped: false }), { cast: false }); scene.add(aimRing);

  return {
    sets, shots, cards: CARDS, css: CSS,
    frame(t) {
      T = t; nSpr = 0;
      for (const s of sprites) s.visible = false;
      for (const f of feathers) f.visible = false;
      for (const d of drops) d.visible = false;
      for (const c of clothes) c.visible = false;
      axeMain.visible = false; copyAxes.forEach((a) => (a.visible = false));
      dropper.visible = false; mag.visible = false; fork.visible = false; knife.visible = false; clip.visible = false; syr.visible = false; aimRing.visible = false;
      scaleP.visible = false; coop.nameSign.visible = false; spotMike.intensity = 0; spotMike.target.position.set(3.2, 1.4, -7.5);
      suit1.lid.rotation.x = 0; roomLamp.intensity = 0;
      fairLights.forEach((L, i) => (L.intensity = [2.2, 3, 3, 2.5, 4][i]));
      cash.stacks.forEach((s) => { s.visible = true; s.scale.y = 1; });
      ferris.rotation.z = t * 0.15; ferris.children.forEach((m) => { if (m.userData.a !== undefined) m.rotation.z = -t * 0.15; });
      cal.show(0, 0);
      moon.position.set(0, -500, 0);
      if (stars.visible) { moon.position.copy(camMoon()); moon.lookAt(ctx.camera.position); }
      for (const p of [you, suegra, ...sci, ...farmers, ...crowd, ...today]) p.root.rotation.x = 0;
    },
  };
  function camMoon() { return V(ctx.camera.position.x - 80, ctx.camera.position.y + 90, ctx.camera.position.z - 250); }
}
