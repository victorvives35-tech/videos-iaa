// "La guerra de los emús" (Western Australia, 1932). Sets, cast, shots and cards for videos/emus.txt.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Character } from '../character.js';
import { EmuFlock, stride } from '../emu.js';
import * as K from '../kit.js';
import { rng, mesh, toonMat, outline, canvasTex, speckle } from '../toon.js';
import { smooth, clamp, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const angLerp = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

function blinkAt(t) {
  const period = 3.4, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}

const SKIN = '#f2efe8', HAND = '#efe2cf';
const PAL = {
  you: { skin: SKIN, top: '#d8c69c', top2: '#b49f74', hat: '#7a5a3a', hatTrim: '#3d2b1f', glove: HAND, boot: '#6b4a2b', hatStyle: 'slouch', outfit: 'shirt', button: '#6b4a2b' },
  youArmy: { skin: SKIN, top: '#8a7f55', top2: '#6f6544', hat: '#8f8458', hatTrim: '#5b5236', glove: HAND, boot: '#4a3626', hatStyle: 'slouch', pinned: true, outfit: 'uniform' },
  n1: { skin: SKIN, top: '#5b7fa8', top2: '#46668c', hat: '#6b6b6b', hatTrim: '#4a4a4a', glove: HAND, boot: '#4a3626', hatStyle: 'flatcap', outfit: 'shirt' },
  n2: { skin: SKIN, top: '#b0654f', top2: '#8a4a3c', hat: '#c9a25a', hatTrim: '#8c6a2e', glove: HAND, boot: '#4a3626', hatStyle: 'straw', outfit: 'shirt' },
  minister: { skin: SKIN, top: '#2d3550', top2: '#1f2538', glove: HAND, boot: '#1a1a1a', hatStyle: null, outfit: 'suit', tie: '#b8322a', hair: '#8f8a84', mustache: '#7a736c' },
  major: { skin: SKIN, top: '#8a7f55', top2: '#6f6544', hat: '#8a7f55', hatTrim: '#5a3a2a', glove: '#5a3a26', boot: '#3a2a1e', hatStyle: 'officer', outfit: 'uniform', mustache: '#4a3428', belt: '#5a3a22' },
  soldier: { skin: SKIN, top: '#8f8458', top2: '#736a45', hat: '#8f8458', hatTrim: '#5b5236', glove: '#5a3a26', boot: '#3a2a1e', hatStyle: 'slouch', pinned: true, outfit: 'uniform' },
};

// ---------------------------------------------------------------- icons for the cards
const EMU_SVG = `<svg viewBox="0 0 100 100"><g stroke="#111" stroke-width="3.5" stroke-linejoin="round">
<path d="M14 52 C14 32 40 28 58 37 C67 42 69 53 62 61 C53 71 22 72 14 52 Z" fill="#4a3a2e"/>
<path d="M57 40 C65 30 64 18 69 9 L76 12 C73 22 70 34 66 45 Z" fill="#6f86a3"/>
<ellipse cx="74" cy="10" rx="8" ry="6.5" fill="#5b6577"/><path d="M80 8 L93 11 L80 14 Z" fill="#2d2925"/></g>
<circle cx="75" cy="8.5" r="3" fill="#fff"/><circle cx="76.2" cy="8.5" r="1.4" fill="#111"/>
<g stroke="#111" stroke-width="4" stroke-linecap="round" fill="none"><path d="M34 65 L30 80 L37 94"/><path d="M47 67 L52 80 L46 94"/><path d="M37 94 L45 94M46 94 L55 94"/></g></svg>`;
const GUN_SVG = `<svg viewBox="0 0 120 60"><g stroke="#111" stroke-width="3.5" stroke-linejoin="round">
<rect x="44" y="24" width="56" height="14" rx="6" fill="#3a3d40"/><rect x="98" y="27" width="17" height="8" rx="2" fill="#222"/>
<ellipse cx="50" cy="19" rx="22" ry="6" fill="#55595e"/><rect x="26" y="22" width="22" height="18" rx="3" fill="#222"/>
<path d="M4 26 L28 22 L28 40 L8 47 Z" fill="#8a5a34"/><path d="M34 40 L40 40 L38 54 L32 54 Z" fill="#8a5a34"/></g></svg>`;
const BULLET_SVG = `<svg viewBox="0 0 40 100"><g stroke="#111" stroke-width="3.5"><path d="M10 42 Q20 2 30 42 Z" fill="#c8743c"/>
<rect x="9" y="42" width="22" height="48" rx="2" fill="#e0a83a"/><rect x="7" y="86" width="26" height="8" rx="2" fill="#c9922c"/></g></svg>`;

const stat = (icon, big, small, extra = '') => `<div class="ic">${icon}</div><div class="tx"><b>${big}</b><small>${small}</small></div>${extra}`;

const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 70px/1 'Inter Display';
  box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 22px; font: 900 112px/0.92 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill;
  letter-spacing: -3px; text-shadow: 0 11px 0 rgba(0,0,0,.35); }
.sc.title .tt b { color: #ffd43b; }
.sc.stat { display: inline-flex; align-items: center; gap: 24px; background: #fff; border: 7px solid #111; border-radius: 38px;
  padding: 14px 40px 14px 22px; box-shadow: 0 12px 0 rgba(0,0,0,.3); transform-origin: 0 50%; }
.sc.stat .ic { width: 112px; height: 112px; display: flex; align-items: center; justify-content: center; font: 80px 'Noto Color Emoji'; }
.sc.stat .ic svg { width: 112px; height: 112px; }
.sc.stat b { display: block; font: 900 84px/1 'Inter Display'; letter-spacing: -2px; }
.sc.stat small { display: block; font: 700 34px/1.1 Inter; color: #555; margin-top: 4px; }
.sc.stat.hl { background: #ffd43b; } .sc.stat.hl small { color: #3a3200; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 230px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 28px #111; paint-order: stroke fill; letter-spacing: -8px;
  text-shadow: 0 16px 0 rgba(0,0,0,.35); }
.sc.big small { display: block; font: 900 96px/1 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 16px #111; paint-order: stroke fill; letter-spacing: 6px; margin-top: 6px; }
.sc.stamp { border: 16px solid #d8322a; color: #d8322a; border-radius: 30px; padding: 14px 46px 6px; font: 900 150px/1 'Inter Display'; letter-spacing: 4px;
  background: rgba(255,248,236,.82); box-shadow: 0 0 0 6px rgba(255,248,236,.82); }
.sc.plan { display: flex; align-items: center; gap: 22px; transform-origin: 0 50%; }
.sc.plan i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.plan b { font: 900 96px/1 'Inter Display'; color: #fff; -webkit-text-stroke: 18px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.news { width: 780px; box-sizing: border-box; background: #f2ead6; border: 5px solid #2a2520; padding: 26px 34px 34px; font-family: 'DejaVu Serif', serif; color: #1c1a17;
  box-shadow: 0 34px 70px rgba(0,0,0,.5); background-image: radial-gradient(circle at 30% 20%, rgba(255,255,255,.5), rgba(0,0,0,0) 60%), radial-gradient(circle at 80% 90%, rgba(120,90,40,.18), rgba(0,0,0,0) 50%); }
.sc.news .mast { text-align: center; font: 900 60px/1 'DejaVu Serif'; letter-spacing: 1px; border-bottom: 7px double #1c1a17; padding-bottom: 14px; }
.sc.news .meta { display: flex; justify-content: space-between; font: 700 22px 'DejaVu Sans'; padding: 10px 0; border-bottom: 3px solid #1c1a17; }
.sc.news h1 { margin: 20px 0 18px; font: 900 92px/0.95 'DejaVu Serif'; letter-spacing: -2px; text-align: center; text-transform: uppercase; }
.sc.news .row { display: flex; gap: 24px; align-items: flex-start; }
.sc.news .ph { flex: none; width: 270px; height: 230px; background: #d8ceb6; border: 4px solid #1c1a17; display: flex; align-items: center; justify-content: center; }
.sc.news .ph svg { width: 210px; height: 210px; filter: grayscale(1) contrast(1.2); }
.sc.news p { margin: 0; font: 400 27px/1.38 'DejaVu Serif'; text-align: justify; }
.sc.name { background: #111; color: #fff; padding: 18px 40px 18px 34px; border-left: 16px solid #ffd43b; box-shadow: 0 12px 0 rgba(0,0,0,.3); }
.sc.name b { display: block; font: 900 54px/1 'Inter Display'; letter-spacing: -1px; }
.sc.name small { display: block; font: 600 32px/1.2 Inter; color: #d9d9d9; margin-top: 8px; }
`;

const CARDS = {
  title: { html: `<div class="yr">1932 · AUSTRALIA</div><div class="tt">LA GUERRA<br>DE LOS <b>EMÚS</b></div>`, cls: 'title', style: 'left:0; top:240px; width:1080px', anim: 'pop' },
  count: { html: `<b><span data-count="20000" data-dur="0.9">0</span></b><small>EMÚS</small>`, cls: 'big', style: 'left:0; top:270px; width:1080px', anim: 'pop' },
  tall: { html: stat('📏', '1,9 m', 'de altura'), cls: 'stat', style: 'left:80px; top:270px', anim: 'pop' },
  fast: { html: stat('💨', '50 km/h', 'a la carrera'), cls: 'stat', style: 'left:80px; top:270px', anim: 'pop' },
  stamp: { html: 'APROBADO', cls: 'stamp', style: 'left:0; top:560px; width:1080px; display:flex; justify-content:center', anim: 'slam', rot: -9 },
  sold: { html: stat('🪖', '2', 'soldados'), cls: 'stat', style: 'left:70px; top:240px', anim: 'slide' },
  guns: { html: stat(GUN_SVG, '2', 'ametralladoras'), cls: 'stat', style: 'left:70px; top:430px', anim: 'slide' },
  ammo: { html: stat(BULLET_SVG, '<span data-count="10000" data-dur="0.6">0</span>', 'balas'), cls: 'stat', style: 'left:70px; top:620px', anim: 'slide' },
  plan1: { html: `<i>PLAN 1</i><b>EMBOSCADA</b>`, cls: 'plan', style: 'left:60px; top:290px', anim: 'slide' },
  plan2: { html: `<i>PLAN 2</i><b>EL CAMIÓN</b>`, cls: 'plan', style: 'left:60px; top:290px', anim: 'slide' },
  news: {
    html: `<div class="mast">EL CORREO DEL OESTE</div><div class="meta"><span>NOVIEMBRE DE 1932</span><span>EDICIÓN DE TARDE</span></div>
      <h1>¡Los emús ganan la guerra!</h1><div class="row"><div class="ph">${EMU_SVG}</div>
      <p>El ejército se retira tras una semana persiguiendo pájaros. Testigos aseguran que los emús «se organizaron en pequeños grupos» y que «ninguno se rindió».</p></div>`,
    cls: 'news', style: 'left:150px; top:200px', anim: 'spin', rot: -4,
  },
  bullets: { html: stat(BULLET_SVG, '<span data-count="9860" data-dur="1.1">0</span>', 'balas disparadas'), cls: 'stat', style: 'left:70px; top:250px', anim: 'pop', hold: true },
  kills: { html: stat(EMU_SVG, '<span data-count="986" data-dur="0.9">0</span>', 'emús abatidos'), cls: 'stat', style: 'left:70px; top:440px', anim: 'pop', hold: true },
  ratio: { html: stat('🎯', '10 balas', 'por cada emú'), cls: 'stat hl', style: 'left:70px; top:630px', anim: 'slam', rot: -3, hold: true },
  name: { html: `<b>Comandante G.P.W. Meredith</b><small>Artillería Real Australiana</small>`, cls: 'name', style: 'left:0; top:1520px', anim: 'slide' },
};

export async function build(ctx) {
  const { scene, tl, actor, show } = ctx;
  const cueT = (name) => (tl.cues.find((c) => c.name === name) || { t: 1e9 }).t;
  const camT = (shot) => (tl.cues.find((c) => c.name === 'cam' && String(c.arg).replace('!', '') === shot) || { t: 1e9 }).t;
  const T_FIRE = cueT('fire'), T_JAM = cueT('jam'), T_EAT = camT('eat'), T_FENCE = camT('fence') + 0.5;
  const R = rng(1932);

  // ================================================================ the outback
  const out = new THREE.Group(); scene.add(out);
  const sky = K.sky(out, {});
  K.clouds(out, 3, { n: 18, y: 85, dist: 420 });
  K.ground(out, { base: '#c27a46', specks: ['#b06a3a', '#cf8d58', '#9c5c34', '#d9a06a', '#a88a50'], n: 3400, repeat: 180, size: 1800 });

  // wheat field (intact and eaten versions)
  const fieldDraw = (eaten) => (c2, w, h) => {
    c2.fillStyle = eaten ? '#8f643a' : '#d6a24c'; c2.fillRect(0, 0, w, h);
    for (let i = 0; i < 96; i++) { c2.fillStyle = eaten ? 'rgba(60,35,20,0.28)' : 'rgba(150,100,40,0.3)'; c2.fillRect(0, i * h / 96, w, h / 200); }
    speckle(c2, w, h, rng(eaten ? 31 : 30), eaten ? ['#a37a48', '#6e4a2c', '#c9a05a', '#d4b060', '#7a5a34'] : ['#e8c068', '#c08a3c', '#f0d080', '#b9853a'], eaten ? 4200 : 5200, 2, 7, 0.6);
  };
  const fieldOK = K.patch(out, 50, 56, fieldDraw(false), { x: 0, z: -33, res: [1024, 1024] });
  const fieldBad = K.patch(out, 50, 56, fieldDraw(true), { x: 0, z: -33, res: [1024, 1024] });
  const wheatOK = K.wheatField(out, { x0: -14, x1: 14, z0: -34, z1: -6, step: 0.46, seed: 9, skip: (x, z) => x > 0.4 && x < 2.9 && z > -14.2 && z < -9.4 });
  const wheatBad = K.wheatField(out, { x0: -14, x1: 14, z0: -34, z1: -6, step: 0.46, seed: 10, eaten: 0.85 });

  // dirt road to the farm gate
  K.patch(out, 5.4, 330, (c2, w, h) => {
    const g = c2.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(214,160,104,0)'); g.addColorStop(0.12, 'rgba(214,160,104,1)'); g.addColorStop(0.88, 'rgba(214,160,104,1)'); g.addColorStop(1, 'rgba(214,160,104,0)');
    c2.fillStyle = g; c2.fillRect(0, 0, w, h);
    c2.globalCompositeOperation = 'source-atop';
    speckle(c2, w, h, rng(12), ['#c48a58', '#e0b080', '#b07848', '#ecc496'], 2600, 1, 4, 0.6);
    c2.fillStyle = 'rgba(140,85,50,0.35)';
    for (const x of [0.32, 0.68]) for (let y = 0; y < h; y += 3) c2.fillRect(w * x - 10 + Math.sin(y * 0.03) * 3, y, 20, 3);
  }, { x: 9, z: 160, repeat: [1, 36], res: [256, 512], transparent: true, y: 0.015 });

  // scrub: dry grass tufts and saltbush
  const free = (x, z) => !((x > -29 && x < 29 && z > -65 && z < -2) || (Math.abs(x - 9) < 3.8 && z > -6) || (x > -29 && x < -3 && z > -7 && z < 13)
    || Math.hypot(x - 70, (z - 40) / 0.75) < 14 || Math.hypot(x - 78, z - 72) < 7 || Math.hypot(x - 40, z - 95) < 7 || Math.abs(x - 200) < 5
    || (x > 28 && x < 53 && z > 103 && z < 140) || (x > 3 && x < 16 && z > -5 && z < 6) || (x > -16 && x < 18 && z > -118 && z < -62)
    || Math.hypot(x - 55, z - 60) < 11 || Math.hypot(x - 82, z - 46) < 5);
  const area = (n, x0, x1, z0, z1, list, mk) => { for (let i = 0, g = 0; i < n && g < n * 20; g++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (free(x, z)) { list.push(mk(x, z)); i++; } } };
  const tuftCols = ['#c8b46a', '#b09a50', '#d4c27a', '#9a8a48', '#bfa55a'];
  const tuft = (x, z) => ({ x, z, rot: R() * 6, s: 0.7 + R() * 1.3, sy: 0.7 + R() * 0.8, tilt: [(R() - 0.5) * 0.4, (R() - 0.5) * 0.4], color: tuftCols[Math.floor(R() * 5)] });
  const tufts = [];
  area(5200, -90, 150, -140, 170, tufts, tuft);
  area(2400, 176, 224, -280, 190, tufts, tuft);
  const tuftGeo = new THREE.ConeGeometry(0.07, 0.42, 4); tuftGeo.translate(0, 0.21, 0);
  K.scatter(out, tuftGeo, K.std('#ffffff', { flatShading: true }), tufts, { cast: false });
  const bush = (x, z) => ({ x, z, rot: R() * 6, s: 0.55 + R() * 0.9, sy: 0.8 + R() * 0.4, color: ['#ffffff', '#e4eedd', '#f4ead6'][Math.floor(R() * 3)] });
  const bushes = [];
  area(650, -90, 150, -140, 170, bushes, bush);
  area(520, 178, 222, -280, 190, bushes, bush);
  // the ambush cover in front of the gun at the waterhole
  bushes.push({ x: 69.0, z: 54.2, s: 1.7, rot: 1 }, { x: 71.3, z: 54.5, s: 1.5, rot: 2 }, { x: 67.4, z: 55.3, s: 1.4, rot: 3 }, { x: 72.9, z: 55.6, s: 1.3, rot: 4 });
  K.scatter(out, K.bushGeo(5, 0.6, '#8d9a78'), K.std('#ffffff', { vertexColors: true, flatShading: true }), bushes);

  // gum trees
  const trees = [[-25, 9, 1.2], [-11, 12, 1.0], [17, 9, 1.1], [31, -4, 1.3], [-32, -20, 1.2], [34, -42, 1.1], [-35, -52, 1.3], [21, 22, 1.0], [-5, 19, 0.9],
    [77, 27, 1.2], [47, 87, 1.1], [32, 103, 1.0], [86, 64, 1.2], [70, 82, 1.0], [186, 40, 1.2], [214, -60, 1.3], [188, -150, 1.1], [215, 120, 1.2]];
  for (let i = 0; i < 46; i++) {
    const a = R() * Math.PI * 2, d = 60 + R() * 220, x = Math.sin(a) * d + 20, z = -Math.cos(a) * d;
    if (free(x, z)) trees.push([x, z, 1 + R() * 0.5]);
  }
  trees.forEach(([x, z, s], i) => { const g = K.gumTree(100 + i, s); g.position.set(x, 0, z); g.rotation.y = i; out.add(g); });
  for (const [x, z, s] of [[61, 33, 1.0], [90, 55, 1.1]]) { const g = K.gumTree(7 + x, s, { dead: true }); g.position.set(x, 0, z); out.add(g); }

  // homestead
  const house = K.farmhouse(); house.position.set(-17, 0, 1); out.add(house);
  const mill = K.windmill(9); mill.group.position.set(-7, 0, -1); mill.group.rotation.y = 0.5; out.add(mill.group);
  K.fence(out, [[-26, -5], [3.4, -5]]);
  K.fence(out, [[14.6, -5], [26, -5], [26, -62], [-26, -62], [-26, -5]]);
  // the stretch of fence the emus break through
  const wood = K.std('#8f8372', { flatShading: true }), wireM = K.std('#5d5f60', { metalness: 0.6, roughness: 0.4 });
  const fPosts = [], fWires = [];
  for (let k = 0; k < 6; k++) {
    const g = new THREE.CylinderGeometry(0.07, 0.09, 1.25, 6); g.translate(0, 0.62, 0);
    const p = mesh(g, wood); p.position.set(3.4 + 2.24 * k, 0, -5); out.add(p); fPosts.push(p);
  }
  for (let k = 0; k < 5; k++) for (const y of [0.35, 0.7, 1.05]) {
    const w = mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.24, 4), wireM, { cast: false });
    w.rotation.z = Math.PI / 2; w.position.set(3.4 + 2.24 * k + 1.12, y, -5); out.add(w); fWires.push({ w, k, y });
  }
  K.pond(out, { x: 70, z: 40, r: 9 });

  // ================================================================ the minister's office (far away, own lighting)
  const OZ = 1000;
  const off = new THREE.Group(); off.position.set(0, 0, OZ); scene.add(off);
  {
    const planks = canvasTex(512, 512, (c2, w, h) => {
      c2.fillStyle = '#7a5234'; c2.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) { c2.fillStyle = i % 2 ? '#6e4a2f' : '#865c3b'; c2.fillRect(0, i * 32, w, 30); c2.fillStyle = 'rgba(0,0,0,0.3)'; c2.fillRect(0, i * 32 + 30, w, 2); c2.fillRect((i * 137) % w, i * 32, 3, 32); }
    }, { repeat: [3, 3] });
    const floor = mesh(new THREE.PlaneGeometry(9.4, 8.8), K.std('#ffffff', { map: planks, roughness: 0.6 }), { cast: false });
    floor.rotation.x = -Math.PI / 2; floor.position.z = 0.6; off.add(floor);
    const wallTex = canvasTex(512, 512, (c2, w, h) => {
      c2.fillStyle = '#e6d6b4'; c2.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 32) { c2.fillStyle = 'rgba(170,140,90,0.18)'; c2.fillRect(x, 0, 10, h); }
      c2.fillStyle = '#5a3a24'; c2.fillRect(0, h * 0.66, w, h * 0.34);
      c2.fillStyle = '#3e2716'; c2.fillRect(0, h * 0.64, w, 14);
      for (let x = 12; x < w; x += 128) { c2.strokeStyle = '#4a2f1c'; c2.lineWidth = 6; c2.strokeRect(x, h * 0.71, 104, h * 0.24); }
    }, { repeat: [2, 1] });
    const wm = K.std('#ffffff', { map: wallTex });
    const wall = (w, d, x, z) => { const m = mesh(new THREE.BoxGeometry(w, 3.6, d), wm, { cast: false }); m.position.set(x, 1.8, z); off.add(m); };
    wall(9.4, 0.2, 0, -3.6); wall(9.4, 0.2, 0, 5.0); wall(0.2, 8.8, -4.7, 0.6); wall(0.2, 8.8, 4.7, 0.6);
    const ceil = mesh(new THREE.PlaneGeometry(9.4, 8.8), K.std('#d9cbb0'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.6, 0.6); off.add(ceil);
    // window with curtains
    const skyTex = canvasTex(64, 128, (c2, w, h) => { const g = c2.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fb2e8'); g.addColorStop(1, '#f2e2c2'); c2.fillStyle = g; c2.fillRect(0, 0, w, h); });
    const win = mesh(new THREE.PlaneGeometry(1.6, 1.5), new THREE.MeshBasicMaterial({ map: skyTex }), { cast: false }); win.position.set(2.2, 2.0, -3.49); off.add(win);
    const frameM = toonMat('#f4efe4');
    for (const [w, h, x, y] of [[1.8, 0.1, 2.2, 2.75], [1.8, 0.1, 2.2, 1.25], [0.1, 1.6, 1.35, 2.0], [0.1, 1.6, 3.05, 2.0], [0.06, 1.5, 2.2, 2.0], [1.6, 0.06, 2.2, 2.0]]) {
      const f = mesh(new THREE.BoxGeometry(w, h, 0.08), frameM, { cast: false }); f.position.set(x, y, -3.46); off.add(f);
    }
    for (const s of [-1, 1]) { const cu = outline(mesh(new THREE.BoxGeometry(0.42, 2.4, 0.12), toonMat('#8a2a2a')), 0.012); cu.position.set(2.2 + s * 1.12, 2.05, -3.4); off.add(cu); }
    // painting: an outback landscape
    const paint = canvasTex(256, 320, (c2, w, h) => {
      const g = c2.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6fa0d0'); g.addColorStop(0.6, '#f0d0a0'); g.addColorStop(0.61, '#c27a46'); g.addColorStop(1, '#9c5c34');
      c2.fillStyle = g; c2.fillRect(0, 0, w, h);
      c2.fillStyle = '#e8e0d0'; c2.fillRect(150, 120, 10, 80); c2.fillStyle = '#6f7f48'; c2.beginPath(); c2.ellipse(155, 115, 50, 30, 0, 0, 7); c2.fill();
    });
    const pf = outline(mesh(new THREE.BoxGeometry(1.15, 1.4, 0.08), toonMat('#b8902e')), 0.012); pf.position.set(-2.0, 2.15, -3.45); off.add(pf);
    const pc = mesh(new THREE.PlaneGeometry(0.95, 1.2), toonMat('#ffffff', { map: paint })); pc.position.set(0, 0, 0.045); pf.add(pc);
    // wall clock
    const clockTex = canvasTex(128, 128, (c2, w) => {
      c2.fillStyle = '#f8f4ea'; c2.beginPath(); c2.arc(64, 64, 62, 0, 7); c2.fill(); c2.strokeStyle = '#222'; c2.lineWidth = 4;
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c2.beginPath(); c2.moveTo(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); c2.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); c2.stroke(); }
      c2.lineWidth = 6; c2.beginPath(); c2.moveTo(64, 64); c2.lineTo(64, 26); c2.moveTo(64, 64); c2.lineTo(92, 70); c2.stroke();
    });
    const clock = outline(mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 32), toonMat('#5a3a24')), 0.012); clock.rotation.x = Math.PI / 2; clock.position.set(-0.1, 2.9, -3.45); off.add(clock);
    const face = mesh(new THREE.CircleGeometry(0.27, 32), toonMat('#ffffff', { map: clockTex })); face.position.set(-0.1, 2.9, -3.41); off.add(face);
    // bookshelf
    const shelf = outline(mesh(new THREE.BoxGeometry(0.55, 2.7, 2.4), toonMat('#5e3c22')), 0.014); shelf.position.set(-4.33, 1.35, -1.0); off.add(shelf);
    const books = [];
    for (let row = 0; row < 4; row++) for (let i = 0; i < 14; i++) {
      const h = 0.34 + R() * 0.12, b = new THREE.BoxGeometry(0.3, h, 0.11 + R() * 0.05);
      b.translate(-4.0, 0.3 + row * 0.62 + h / 2, -2.05 + i * 0.15);
      books.push(K.colorize(b.toNonIndexed(), ['#7a2a2a', '#2a4a6a', '#3a5a3a', '#8a6a2a', '#5a3a5a', '#2a2a2a'][Math.floor(R() * 6)]));
    }
    off.add(mesh(mergeGeometries(books.map((b) => { b.deleteAttribute('uv'); return b; })), toonMat('#ffffff', { vertexColors: true })));
    // desk
    const desk = new THREE.Group(); desk.position.set(0, 0, -1.5); off.add(desk);
    const dw = toonMat('#6b3f22'), dw2 = toonMat('#55311a');
    const dadd = (geo, m, x, y, z, o = 0.014) => { const q = outline(mesh(geo, m), o); q.position.set(x, y, z); desk.add(q); return q; };
    dadd(new RoundedBoxGeometry(2.9, 0.1, 1.25, 2, 0.03), dw, 0, 0.95, 0);
    dadd(new THREE.BoxGeometry(2.2, 0.014, 0.8), toonMat('#2f5a3a'), 0, 1.006, 0, 0.004);
    dadd(new THREE.BoxGeometry(2.8, 0.88, 0.08), dw2, 0, 0.46, 0.55);
    for (const s of [-1, 1]) dadd(new THREE.BoxGeometry(0.08, 0.88, 1.15), dw2, s * 1.36, 0.46, 0);
    // banker's lamp
    dadd(new THREE.CylinderGeometry(0.1, 0.13, 0.05, 20), toonMat('#b8902e'), -0.95, 1.03, -0.15, 0.008);
    dadd(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 8), toonMat('#b8902e'), -0.95, 1.2, -0.15, 0.005);
    const shade = dadd(new THREE.CylinderGeometry(0.11, 0.11, 0.46, 18, 1, false, 0, Math.PI), toonMat('#2e7d4f', { side: THREE.DoubleSide }), -0.95, 1.36, -0.12, 0.008);
    shade.rotation.z = Math.PI / 2; shade.rotation.x = Math.PI;
    const bulb = mesh(new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.6, 1.6) })); bulb.position.set(-0.95, 1.33, -0.12); desk.add(bulb);
    const lamp = new THREE.PointLight('#ffcf88', 2.5, 5, 1.5); lamp.position.set(-0.95, 1.25, 0.0); desk.add(lamp);
    // candlestick phone
    const blk = toonMat('#1b1b1b');
    dadd(new THREE.CylinderGeometry(0.07, 0.09, 0.04, 18), blk, 0.95, 1.03, -0.1, 0.006);
    dadd(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 10), blk, 0.95, 1.2, -0.1, 0.005);
    const mp = dadd(new THREE.ConeGeometry(0.05, 0.08, 14, 1, true), blk, 0.95, 1.38, -0.06, 0.005); mp.rotation.x = Math.PI / 2 + 0.3;
    const ear = dadd(new THREE.CylinderGeometry(0.03, 0.035, 0.12, 10), blk, 1.04, 1.27, -0.1, 0.005); ear.rotation.z = 0.1;
    // papers, inkwell
    for (let i = 0; i < 3; i++) { const p = mesh(new THREE.BoxGeometry(0.3, 0.005, 0.42), toonMat('#f6f2e6')); p.position.set(0.25 + i * 0.04, 1.012 + i * 0.006, 0.05 - i * 0.03); p.rotation.y = 0.2 - i * 0.15; desk.add(p); }
    dadd(new THREE.BoxGeometry(0.1, 0.07, 0.1), toonMat('#20304a'), 0.5, 1.04, -0.32, 0.006);
    // nameplate
    const nameTex = canvasTex(512, 96, (c2, w, h) => { c2.fillStyle = '#2a1a10'; c2.fillRect(0, 0, w, h); c2.strokeStyle = '#d4a72c'; c2.lineWidth = 6; c2.strokeRect(6, 6, w - 12, h - 12);
      c2.fillStyle = '#e8c45a'; c2.font = '800 44px "DejaVu Serif", serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText('MINISTRO DE DEFENSA', w / 2, h / 2 + 2); });
    const np = dadd(new THREE.BoxGeometry(0.9, 0.17, 0.06), toonMat('#2a1a10'), 0, 1.09, 0.5, 0.006); np.rotation.x = -0.25;
    const npf = mesh(new THREE.PlaneGeometry(0.86, 0.15), toonMat('#ffffff', { map: nameTex })); npf.position.z = 0.032; np.add(npf);
    // rug and door
    const rugTex = canvasTex(256, 192, (c2, w, h) => { c2.fillStyle = '#7a2626'; c2.fillRect(0, 0, w, h); c2.strokeStyle = '#d9b26a'; c2.lineWidth = 8; c2.strokeRect(14, 14, w - 28, h - 28); c2.strokeStyle = '#2a3a5a'; c2.lineWidth = 6; c2.strokeRect(30, 30, w - 60, h - 60);
      c2.fillStyle = '#d9b26a'; c2.beginPath(); c2.ellipse(w / 2, h / 2, 40, 26, 0, 0, 7); c2.fill(); });
    const rug = mesh(new THREE.PlaneGeometry(4.4, 3.2), K.std('#ffffff', { map: rugTex }), { cast: false }); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.006, 0.9); off.add(rug);
    const door = outline(mesh(new THREE.BoxGeometry(1.1, 2.25, 0.08), toonMat('#5a3620')), 0.012); door.position.set(-1.7, 1.13, 4.88); off.add(door);
    const knob = mesh(new THREE.SphereGeometry(0.05, 10, 8), toonMat('#d4a72c')); knob.position.set(-1.25, 1.1, 4.82); off.add(knob);
    off.traverse((o) => { if (o.isMesh && !o.userData.outline) { o.receiveShadow = true; } });
  }

  // ================================================================ cast and props
  const mk = (p, seed) => { const ch = new Character({ palette: p, seed }); scene.add(ch.root); actor(ch.root); return ch; };
  const you = mk(PAL.you, 3), youArmy = mk(PAL.youArmy, 3), n1 = mk(PAL.n1, 5), n2 = mk(PAL.n2, 6);
  const minister = mk(PAL.minister, 7), major = mk(PAL.major, 8), sol1 = mk(PAL.soldier, 9), sol2 = mk(PAL.soldier, 10);

  const bag = outline(mesh(new THREE.CapsuleGeometry(0.15, 0.42, 6, 14), toonMat('#7d7550')), 0.012);
  bag.rotation.z = Math.PI / 2; bag.position.set(0, -0.14, 0.02); youArmy.attach(bag, 1);
  const carry = [sol1, sol2].map((s) => { const g = K.machineGun(); g.group.scale.setScalar(0.9); g.group.rotation.x = Math.PI / 2; g.group.position.set(0, 0.02, 0.05); s.attach(g.group, -1); return g.group; });

  const truck = K.oldTruck({ paint: '#5d6b40' }); scene.add(truck.group); actor(truck.group);
  const rig = new THREE.Group(); truck.body.add(rig);
  const post = outline(mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.95, 10), toonMat('#2a2a2a')), 0.01); post.position.set(0, 1.5, -1.2); rig.add(post);
  const rigGun = K.machineGun(); rigGun.legs.forEach((l) => (l.visible = false));
  const rigPivot = new THREE.Group(); rigPivot.position.set(0, 2.0, -1.2); rig.add(rigPivot); rigPivot.add(rigGun.group); rigGun.group.position.z = 0.1;
  const gunner = new Character({ palette: PAL.soldier, seed: 11 }); gunner.root.position.set(0, 1.05, -2.15); rig.add(gunner.root);

  // machine gun on a tripod
  const tri = new THREE.Group(); scene.add(tri); actor(tri);
  const tg = K.machineGun(); tg.legs.forEach((l) => (l.visible = false)); tg.group.position.y = 1.12; tri.add(tg.group);
  for (let k = 0; k < 3; k++) {
    const a = k / 3 * Math.PI * 2 + 0.5, foot = V(Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55 - 0.1), top = V(0, 1.05, 0);
    const d = top.clone().sub(foot), l = outline(mesh(new THREE.CylinderGeometry(0.025, 0.025, d.length(), 8), toonMat('#2a2a2a')), 0.006);
    l.position.copy(foot).lerp(top, 0.5); l.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); tri.add(l);
  }

  // ammo crates, camp table, spent cases
  const crates = new THREE.Group(); scene.add(crates); actor(crates);
  [[0, 0, 0, 0.1], [0.95, 0, 0.05, -0.1], [0.45, 0.5, 0.02, 0.2], [0.2, 0, 0.62, 0.05]].forEach(([x, y, z, r]) => { const c = K.crate('.303'); c.position.set(x, y, z); c.rotation.y = r; crates.add(c); });
  const camp = new THREE.Group(); camp.position.set(78, 0, 72); scene.add(camp); actor(camp);
  {
    const tw = toonMat('#7a5a3a');
    const top = outline(mesh(new THREE.BoxGeometry(1.8, 0.07, 0.95), tw), 0.012); top.position.y = 0.86; camp.add(top);
    for (const [x, z] of [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]]) { const l = mesh(new THREE.BoxGeometry(0.06, 0.86, 0.06), tw); l.position.set(x, 0.43, z); camp.add(l); }
    const clip = outline(mesh(new THREE.BoxGeometry(0.32, 0.02, 0.44), toonMat('#b08a5a')), 0.006); clip.position.set(-0.35, 0.91, 0.1); clip.rotation.y = 0.3; camp.add(clip);
    const sheet = mesh(new THREE.BoxGeometry(0.27, 0.005, 0.36), toonMat('#f6f2e6')); sheet.position.y = 0.013; clip.add(sheet);
    [[0.2, 0.9, 0.12], [-0.9, 0, -1.3], [0.1, 0, -1.4], [-0.4, 0.5, -1.35], [1.3, 0, -1.0]].forEach(([x, y, z], i) => { const c = K.crate('.303'); c.position.set(x, y, z); c.rotation.y = i * 0.4; c.scale.setScalar(y > 0.8 ? 0.5 : 1); camp.add(c); });
    // a heap of brass cases
    const caseGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.075, 6);
    const list = [];
    for (let i = 0; i < 420; i++) { const r = Math.sqrt(R()) * 0.75, a = R() * 6.28, h = 0.32 * (1 - r / 0.75); list.push({ x: 1.6 + Math.cos(a) * r, z: 0.6 + Math.sin(a) * r, y: R() * h + 0.02, rot: R() * 6, tilt: [R() * 3, R() * 3], color: R() < 0.5 ? '#e0a83a' : '#c9922c' }); }
    K.scatter(camp, caseGeo, toonMat('#ffffff'), list, { cast: false });
  }
  // newspaper in the farmer's hands
  const paperTex = canvasTex(256, 340, (c2, w, h) => {
    c2.fillStyle = '#efe6d0'; c2.fillRect(0, 0, w, h); c2.fillStyle = '#1c1a17';
    c2.font = '900 26px "DejaVu Serif"'; c2.textAlign = 'center'; c2.fillText('EL CORREO DEL OESTE', w / 2, 34);
    c2.fillRect(12, 44, w - 24, 4); c2.font = '900 40px "DejaVu Serif"'; c2.fillText('¡LOS EMÚS', w / 2, 96); c2.fillText('GANAN!', w / 2, 138);
    c2.fillStyle = '#b9b09a'; c2.fillRect(16, 160, 110, 100);
    c2.fillStyle = '#6a655a'; for (let y = 160; y < 330; y += 12) c2.fillRect(y < 265 ? 136 : 16, y, y < 265 ? w - 152 : w - 32, 6);
  });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.82), toonMat('#ffffff', { map: paperTex, side: THREE.DoubleSide }));
  scene.add(paper); actor(paper);

  // ================================================================ birds and dust
  const flock = new EmuFlock(420); scene.add(flock.group);
  const dust = new K.Puffs(scene, 400, '#e2bb8e');
  const haze = new K.Puffs(scene, 130, '#e9cba4', { soft: true });
  let dl = [], hl = [];

  // ================================================================ helpers
  function guy(ch, t, x, z, o = {}) {
    show(ch.root);
    ch.root.position.set(x, o.y || 0, z);
    ch.root.rotation.y = o.face ? yawTo(x, z, o.face[0], o.face[1]) : (o.yaw || 0);
    const ps = o.pose || 'idle';
    ch.applyPose(o.from || ps, ps, o.k ?? 1, t, { talk: o.talk || 0, walk: o.walk || 0, run: o.run || 0, flail: ps === 'flail' ? 1 : 0 });
    if (ps === 'wave') ch.arms[0].el.rotation.z = Math.sin(t * 11) * 0.45;
    if (o.headPitch) ch.head.rotation.x += o.headPitch;
    if (o.headYaw) ch.head.rotation.y += o.headYaw;
    const blink = o.expr === 'happy' ? 0 : blinkAt(t + ch.seed * 1.7);
    const mouth = o.lips ? tl.mouth(t) : (o.mouth || 0);
    const look = o.look || [0, 0];
    const key = `${o.expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
    if (ch._fk !== key) { ch.drawFace({ expr: o.expr || 'neutral', mouth, blink, look }); ch._fk = key; }
    return ch;
  }
  // an emu minding its own business: looks around, pecks if eating
  function emuIdle(i, x, z, yaw, t, o = {}) {
    const h1 = hash(i, 1), h2 = hash(i, 2);
    const cyc = (t * (0.45 + 0.35 * h1) + h2) % 1;
    const peck = o.eat ? sstep(0.05, 0.2, cyc) * (1 - sstep(0.6, 0.8, cyc)) : 0;
    const look = o.look || [0.6 * Math.sin(t * (0.6 + h1) + h2 * 6) * (o.eat ? 0.3 : 1), 0];
    const tilt = o.tilt ?? (o.curious ? 0.35 * Math.sin(t * 1.7 + 1) * sstep(0.2, 0.6, Math.abs(Math.sin(t * 0.9))) : 0.08 * Math.sin(t + h2 * 6));
    flock.add({ x, z, y: o.y || 0, yaw, peck: peck * (0.7 + 0.3 * h2), look, tilt, bob: 0.012 * Math.sin(t * 2.4 + h1 * 6), helmet: o.helmet, s: o.s || 1 });
  }
  function emuRun(i, x, z, yaw, dist, k = 1, o = {}) {
    flock.add({ x, z, y: o.y || 0, yaw, run: k, phase: stride(dist, o.len || 2.6) + hash(i, 3) * 6.28, look: o.look || [0, 0], helmet: o.helmet, tilt: o.tilt || 0 });
  }
  // little puffs kicked up behind a runner moving along (dx, dz) after covering `dist`
  function trail(x, z, dx, dz, dist, i, n = 3, size = 1) {
    for (let k = 0; k < n; k++) {
      const a = ((dist / 1.7 + hash(i, 8)) % 1) + k; // age in steps
      const back = a * 1.7;
      dl.push({ x: x - dx * back + (hash(i, 9 + k) - 0.5) * 0.4, y: 0.2 + a * 0.18, z: z - dz * back, s: size * (0.22 + 0.2 * a) * (1 - a / (n + 0.6)), r: i + k });
    }
  }
  function dustCloud(t, amount = 1) {
    for (let i = 0; i < 110; i++) {
      const x = (hash(i, 11) - 0.5) * 300, z = -215 - hash(i, 12) * 90 + 6 * (t - 15);
      const h = hash(i, 13);
      hl.push({ x, y: 1 + h * h * 26 * amount, z, s: (6 + hash(i, 14) * 11) * (0.6 + 0.4 * amount) * (1 - 0.35 * h), sy: 0.85, r: hash(i, 15) * 6 + t * 0.08 });
    }
  }
  function burst(x, y, z, age, n = 10, size = 1, soft = false) {
    if (age < 0 || age > 2) return;
    for (let k = 0; k < n; k++) {
      const a = hash(k, 51) * 6.28, sp = 1.2 + hash(k, 52) * 1.5, e = 1 - Math.exp(-age * 3);
      (soft ? hl : dl).push({ x: x + Math.cos(a) * sp * e, y: y + hash(k, 53) * 0.6 * e + age * 0.25, z: z + Math.sin(a) * sp * e * 0.7, s: size * (0.25 + 0.4 * e) * (1 - age / 2.2), r: k });
    }
  }
  function drive(x, z, yaw, dist, bump, t, withRig = false) {
    show(truck.group);
    truck.group.position.set(x, 0, z); truck.group.rotation.y = yaw;
    for (const w of truck.wheels) w.rotation.x = dist / 0.5;
    truck.body.position.y = bump * (0.1 * Math.abs(Math.sin(t * 7.3)) + 0.06 * Math.sin(t * 17 + 1));
    truck.body.rotation.x = bump * 0.06 * Math.sin(t * 5.1); truck.body.rotation.z = bump * 0.07 * Math.sin(t * 6.3 + 2);
    rig.visible = withRig;
    truck.group.updateMatrixWorld(true);
  }
  function truckDust(x, z, yaw, dist, speed = 1) {
    const dx = Math.sin(yaw), dz = Math.cos(yaw);
    for (let k = 0; k < 14; k++) {
      const a = ((dist / 1.2 + k * 0.37) % 1) + k * 0.5, back = 2.6 + a * 1.6;
      dl.push({ x: x - dx * back + (hash(k, 61) - 0.5) * 1.6, y: 0.3 + a * 0.25, z: z - dz * back + (hash(k, 62) - 0.5) * 1.6 * Math.abs(dx), s: speed * (0.35 + a * 0.14) * (1 - a / 8), r: k });
    }
  }
  function tripod(x, z, yaw, fire, t) {
    show(tri); tri.position.set(x, 0, z); tri.rotation.y = yaw;
    tg.flash.visible = !!fire && ((t * 13) % 1) < 0.5;
    tg.flash.rotation.z = t * 37;
    tg.group.position.z = fire ? -0.03 * Math.abs(Math.sin(t * 40)) : 0;
  }
  // waterhole flock: drinking at the edge, then scattering in small groups after the first shots
  const PC = V(70, 0, 40);
  function pondEmus(t, n = 170) {
    for (let i = 0; i < n; i++) {
      const a = hash(i, 41) * Math.PI * 2, r = 9.6 + hash(i, 42) * 4.5;
      let x = PC.x + Math.cos(a) * r, z = PC.z + Math.sin(a) * r * 0.75;
      // a dozen wander towards the hidden gun
      if (i < 12) { const w = clamp(t - camT('ambush') + 3, 0, 8); x = 66 + (i % 6) * 1.5 + hash(i, 45); z = 47.5 + Math.floor(i / 6) * 1.6 + 0.45 * w; }
      const baseYaw = i < 12 ? 0.2 * Math.sin(i) : yawTo(x, z, PC.x, PC.z);
      const tau = t - T_FIRE - (0.12 + hash(i, 43) * 0.55);
      if (tau <= 0) { emuIdle(i, x, z, baseYaw, t, { eat: i >= 12 }); continue; }
      const g = Math.floor(hash(i, 44) * 8), ga = g / 8 * Math.PI * 2 + 0.4;
      const rx = Math.cos(a), rz = Math.sin(a);
      let dx = 0.65 * Math.sin(ga) + 0.45 * rx, dz = 0.65 * Math.cos(ga) + 0.45 * rz;
      if (i < 12) { dx = (i % 2 ? 1 : -1) * 0.7; dz = -0.7; }
      const l = Math.hypot(dx, dz); dx /= l; dz /= l;
      const dist = tau < 1 ? 6 * tau * tau : 12 * tau - 6;
      const runYaw = Math.atan2(dx, dz);
      const px = x + dx * dist, pz = z + dz * dist;
      emuRun(i, px, pz, angLerp(baseYaw, runYaw, clamp(tau / 0.25, 0, 1)), dist, clamp(tau / 0.3, 0, 1));
      if (i % 3 === 0) trail(px, pz, dx, dz, dist, i, 2);
    }
  }
  const zT = (t) => 120 - 11.5 * (t - camT('truckgun'));
  const T_CHASE = camT('chase');

  // ================================================================ sets
  const day = { fog: ['#ecd2b0', 90, 620], hemi: ['#d2e2ff', '#a2704a', 1.05], sun: ['#ffe2b5', 3.1, [28, 30, 16]],
    fill: ['#ffe8cf', 0.85, [-6, 8, 20]], rim: ['#ffd2a0', 0.8, [-20, 14, -30]], exposure: 1.02, sat: 1.14 };
  const sets = {
    day: { group: out, env: day, apply: () => sky.setColors('#4f86cf', '#9cc3e4', '#f6dfbf') },
    dusk: { group: out, env: { fog: ['#eba57a', 60, 460], hemi: ['#b5a3d8', '#6a4030', 0.75], sun: ['#ff9a50', 2.7, [-30, 9, 36]],
      fill: ['#ffcaa0', 0.55, [10, 6, -20]], rim: ['#ffb070', 1.3, [-10, 6, 40]], exposure: 1.0, sat: 1.2 },
    apply: () => sky.setColors('#3e5aa0', '#d98a7a', '#ffb066') },
    office: { group: off, env: { fog: ['#3a2c20', 40, 90], bg: '#3a2c20', hemi: ['#ffeacc', '#4a3424', 1.15], sun: ['#fff0d6', 2.3, [-2, 5, -9]],
      fill: ['#ffd9b0', 1.25, [3, 4, 10]], rim: ['#ffe2b8', 0.6, [-8, 6, 2]], exposure: 1.0, sat: 1.08, vig: 0.38 } },
  };

  // ================================================================ shots
  const C = V(40, 0, 95); // cold open
  const shots = {
    cold: {
      set: 'day', dof: 0.0016, focus: [40.6, 1.95, 98.3], shadow: { at: [39, 95], size: 14 },
      cam: { pos: [40.05, 1.5, 102.4], to: [40.2, 1.62, 101.3], look: [40.35, 1.75, 97.6], lookTo: [40.4, 1.8, 97.8], fov: 40, fovTo: 37, ease: 'linear' },
      act(c) {
        emuIdle(0, 40.6, 98.3, 0.15, c.t, { curious: true });
        tripod(39.4, 92.6, yawTo(39.4, 92.6, 40.6, 98.3), false, c.t);
        guy(sol1, c.t, 39.25, 91.8, { face: [40.6, 98.3], pose: 'aim', expr: 'angry' });
        guy(major, c.t, 38.2, 93.2, { face: [40.6, 98.3], pose: 'point', expr: 'smirk' });
        for (let i = 1; i < 8; i++) emuIdle(i, 26 + i * 4.5, 78 - hash(i) * 10, hash(i, 2) * 6, c.t, { eat: true });
      },
    },
    coldface: {
      set: 'day', dof: 0.0018, focus: [38.2, 1.6, 93.2],
      cam: { pos: [38.6, 1.75, 96.9], to: [38.55, 1.75, 96.5], look: [38.2, 1.55, 93.2], fov: 38, ease: 'out' },
      act(c) {
        guy(major, c.t, 38.2, 93.2, { yaw: 0.1, pose: 'facepalm', from: 'point', k: sstep(0, 0.25, c.s), expr: 'bored' });
        for (let i = 0; i < 16; i++) { const d = 14 * c.t + hash(i, 3) * 60; emuRun(i, 10 + (d % 60), 86 - hash(i, 4) * 14, Math.PI / 2, d); }
      },
    },
    vet: {
      set: 'day', dof: 0.0012, shadow: { at: [9, 35], size: 12 },
      cam: (c) => { const z = 34 + 0.9 * c.s; return { pos: [9.55, 1.45, z + 4.2], look: [9.0, 1.4, z - 2], fov: 40 }; },
      focus: (c) => [9, 1.6, 34 + 0.9 * c.s],
      act(c) { guy(youArmy, c.t, 9, 34 + 0.9 * c.s, { pose: 'idle', walk: 1, expr: c.s > 1.2 ? 'happy' : 'neutral', look: [Math.sin(c.t) * 0.3, -0.1] }); },
    },
    land: {
      set: 'day', dof: 0.0002, hand: 0.03, shadow: { at: [-5, -14], size: 45 },
      cam: { pos: [4, 10, 26], to: [16, 34, 66], look: [-9, 0, -10], lookTo: [-6, 0, -16], fov: 44 },
      act(c) { guy(you, c.t, -4 + c.s * 0.7, -3.2, { yaw: Math.PI / 2, walk: 1 }); },
    },
    wheat: {
      set: 'day', dof: 0.0014, focus: [1, 1.6, -16], shadow: { at: [1, -15], size: 12 },
      cam: { pos: [1.7, 0.95, -10.6], to: [1.45, 1.05, -12.3], look: [1.0, 1.4, -16], lookTo: [1.0, 1.5, -16], fov: 40, ease: 'out' },
      act(c) { guy(you, c.t, 1, -16, { yaw: 0.25, pose: 'hips', expr: 'happy' }); },
    },
    horizon: {
      set: 'day', dof: 0.0005, focus: [0, 4, -180], shadow: { at: [1, -16], size: 12 },
      cam: { pos: [0.2, 2.3, -11.6], to: [0.15, 2.3, -12.2], look: [-1, 3.4, -150], fov: 34, fovTo: 27 },
      act(c) {
        guy(you, c.t, 1, -16, { yaw: Math.PI + 0.1, pose: 'salute', expr: 'neutral' });
        dustCloud(c.t, 0.6 + 0.4 * c.u);
        for (let i = 0; i < 90; i++) emuRun(i, (hash(i, 1) - 0.5) * 170, -168 - hash(i, 2) * 22 + 8 * c.s, 0, 8 * c.t + hash(i, 3) * 9);
      },
    },
    flock: {
      set: 'day', dof: 0.0004, focus: [0, 2, -100], shadow: { at: [0, -100], size: 40 },
      cam: { pos: [1.5, 1.1, -72], to: [1.2, 1.15, -71], look: [0, 2.2, -140], fov: 22, fovTo: 20, ease: 'linear' },
      act(c) {
        dustCloud(c.t, 1);
        for (let i = 0; i < 340; i++) {
          const v = 9 + 5 * hash(i, 3), x = (hash(i, 1) - 0.5) * 60 * (0.3 + 0.7 * hash(i, 7)), z = -245 + hash(i, 2) * 135 + v * c.s;
          emuRun(i, x, z, (hash(i, 4) - 0.5) * 0.2, v * c.t + hash(i, 5) * 9);
          if (z > -130 && i % 2 === 0) trail(x, z, 0, 1, v * c.t, i, 3, 1.3);
        }
      },
    },
    size: {
      set: 'day', dof: 0.0012, focus: [6.6, 1.6, -3.1], shadow: { at: [6.6, -3], size: 10 },
      cam: { pos: [6.8, 1.5, 2.8], to: [6.75, 1.5, 2.2], look: [6.65, 1.5, -3.1], fov: 42, ease: 'out' },
      act(c) {
        guy(you, c.t, 5.9, -3.0, { yaw: 0.35, pose: 'idle', expr: 'shock', look: [0.6, -0.7], headYaw: 0.3, headPitch: -0.25 });
        emuIdle(0, 7.35, -3.3, -0.9, c.t, { look: [-0.5, 0.35], tilt: 0.2 * Math.sin(c.t * 2) });
      },
    },
    speed: {
      set: 'day', dof: 0.0008, hand: 0.02,
      cam: (c) => { const x = -22 + 13.9 * c.s; return { pos: [x + 1.4, 1.5, 5.8], look: [x + 0.4, 1.45, -0.5], fov: 40 }; },
      focus: (c) => [-22 + 13.9 * c.s, 1.5, -0.5],
      act(c) {
        const x = -22 + 13.9 * c.s, d = 13.9 * c.s;
        emuRun(0, x, -0.5, Math.PI / 2, d + 2); trail(x, -0.5, 1, 0, d + 2, 0, 3);
        emuRun(1, x - 4.5, -1.8, Math.PI / 2, d + 1); trail(x - 4.5, -1.8, 1, 0, d + 1, 1, 3);
        emuRun(2, x - 7.8, 0.6, Math.PI / 2, d); trail(x - 7.8, 0.6, 1, 0, d, 2, 3);
      },
    },
    eat: {
      set: 'day', dof: 0.0012, focus: [0.9, 1.6, -10.2], shadow: { at: [0, -13], size: 14 },
      cam: { pos: [0.9, 1.65, -6.2], to: [0.95, 1.62, -6.8], look: [1.3, 1.4, -14], fov: 40, ease: 'out' },
      act(c) {
        guy(you, c.t, 0.7, -9.8, { yaw: -0.1, pose: 'open', expr: 'shock' });
        for (let i = 0; i < 26; i++) emuIdle(i, (hash(i, 21) - 0.5) * 12, -12.8 - hash(i, 22) * 14, hash(i, 23) * 6.28, c.t, { eat: true });
      },
    },
    fence: {
      set: 'day', dof: 0.0009, focus: [9.0, 1.0, -5], shadow: { at: [9, -4], size: 12 },
      cam: { pos: [10.6, 0.85, 2.6], to: [10.4, 0.9, 2.1], look: [8.8, 1.1, -5], fov: 46, ease: 'out' },
      act(c) {
        for (let i = 0; i < 10; i++) {
          const v = 9 + hash(i, 32) * 3, tau = c.t - T_FENCE - i * 0.22;
          let z = -5 + v * tau, x = 7.2 + hash(i, 31) * 3.6;
          if (z > -1) x -= (z + 1) * 0.55;
          if (z < -30 || z > 12) continue;
          emuRun(i, x, z, z > -1 ? -0.5 : 0, v * c.t + i);
          if (z > -5) trail(x, z, 0, 1, v * c.t, i, 2);
        }
        burst(9, 0.4, -5, c.t - T_FENCE, 9, 0.7, true);
      },
    },
    office: {
      set: 'office', dof: 0.0007, focus: [0, 1.5, OZ - 2.2], shadow: { at: [0, OZ - 0.5], size: 7 },
      cam: { pos: [1.0, 3.35, OZ + 4.7], to: [0.85, 3.25, OZ + 4.35], look: [-0.15, 1.05, OZ - 1.8], fov: 44 },
      act(c) { office(c, { minister: { pose: 'idle', expr: 'neutral' } }); },
    },
    ask: {
      set: 'office', dof: 0.0012, focus: [0, 1.6, OZ - 2.3], shadow: { at: [0, OZ - 1], size: 6 },
      cam: { pos: [0.45, 1.7, OZ + 0.25], to: [0.4, 1.68, OZ - 0.05], look: [0, 1.55, OZ - 2.3], fov: 38, ease: 'out' },
      act(c) { office(c, { minister: { pose: 'open', expr: 'smirk', lips: true, headPitch: -0.08 } }); },
    },
    askclose: {
      set: 'office', dof: 0.0014, focus: [0, 1.6, OZ + 1.0], shadow: { at: [0, OZ], size: 6 },
      cam: { pos: [0.32, 1.68, OZ - 1.4], to: [0.24, 1.65, OZ - 1.1], look: [0, 1.5, OZ + 1.0], fov: 40, ease: 'out' },
      act(c) { office(c, { you: { pose: 'cheer', from: 'idle', k: sstep(0, 0.2, c.s), expr: 'angry', lips: true } }); c.shake = 0.01; },
    },
    minister: {
      set: 'office', dof: 0.0014, focus: [0, 1.6, OZ - 2.3], shadow: { at: [0, OZ - 1], size: 6 },
      cam: { pos: [0.3, 1.65, OZ + 0.5], to: [0.22, 1.63, OZ + 0.1], look: [0, 1.55, OZ - 2.3], fov: 38, ease: 'out' },
      act(c) {
        const nod = c.since('card') >= 0 ? 0.16 * Math.sin(c.since('card') * 14) * Math.exp(-c.since('card') * 1.5) : 0;
        office(c, { minister: { pose: 'point', expr: 'happy', headPitch: nod } });
      },
    },
    truck: {
      set: 'day', dof: 0.0008, shadow: { at: [9, 28], size: 16 },
      cam: (c) => { const e = clamp(c.s / 1.3, 0, 1), z = 24 + 14 * (1 - e) * (1 - e); return { pos: [10.9 - 0.15 * c.u, 0.95, 15.6 + 0.3 * c.u], look: [9.2, 1.45, z - 0.5], fov: 40 }; },
      focus: (c) => { const e = clamp(c.s / 1.3, 0, 1); return [9, 1.4, 24 + 14 * (1 - e) * (1 - e)]; },
      act(c) {
        const e = clamp(c.s / 1.3, 0, 1), z = 24 + 14 * (1 - e) * (1 - e), dist = 14 - 14 * (1 - e) * (1 - e);
        drive(9, z, Math.PI, dist, 0.4 * (1 - e), c.t);
        if (e < 0.95) truckDust(9, z, Math.PI, dist, 1.4);
      },
    },
    major: {
      set: 'day', dof: 0.0012, focus: [9.0, 1.6, 20.2], shadow: { at: [9, 21], size: 12 },
      cam: { pos: [9.7, 0.85, 15.6], to: [9.55, 0.95, 16.5], look: [9.0, 1.55, 20.5], fov: 42, ease: 'out' },
      act(c) {
        drive(9, 24, Math.PI, 22, 0, c.t);
        guy(major, c.t, 9.0, 20.2, { yaw: Math.PI, pose: c.s < 1.3 ? 'salute' : 'hips', from: 'salute', k: sstep(1.3, 1.55, c.s), expr: 'smirk' });
        guy(sol1, c.t, 7.75, 21.2, { yaw: Math.PI - 0.25, pose: 'hold', expr: 'neutral' });
        guy(sol2, c.t, 10.35, 21.4, { yaw: Math.PI + 0.25, pose: 'hold', expr: 'smirk' });
        carry.forEach((g) => (g.visible = true));
        show(crates); crates.position.set(11.3, 0, 19.6); crates.rotation.y = 0.3;
      },
    },
    dam: {
      set: 'day', dof: 0.0003, hand: 0.02, shadow: { at: [70, 40], size: 22 },
      cam: { pos: [51, 15, 64], to: [54, 12.5, 61], look: [70, 0, 39], lookTo: [70, 0.5, 40], fov: 42 },
      act(c) { pondEmus(c.t); },
    },
    ambush: {
      set: 'day', dof: 0.0006, focus: [70, 1.2, 52], shadow: { at: [70, 53], size: 16 },
      cam: { pos: [70.2, 4.3, 63.8], to: [70.1, 3.9, 62.6], look: [69.8, 0.9, 47], fov: 40, ease: 'linear' },
      act(c) { pondEmus(c.t); ambushTeam(c, false); },
    },
    fire: {
      set: 'day', dof: 0.0012, focus: [70.0, 1.2, 56.1], shadow: { at: [70, 56], size: 8 },
      cam: { pos: [73.8, 1.5, 54.2], to: [73.65, 1.5, 54.3], look: [70.0, 1.3, 56.4], fov: 34 },
      act(c) { pondEmus(c.t); ambushTeam(c, true); c.shake = 0.035; },
    },
    scatter: {
      set: 'day', dof: 0.0002, hand: 0.02, shadow: { at: [70, 40], size: 40 },
      cam: { pos: [70, 34, 62], to: [70, 44, 66], look: [70, 0, 40], fov: 46, ease: 'out' },
      act(c) { pondEmus(c.t); ambushTeam(c, true); },
    },
    scatter2: {
      set: 'day', dof: 0.0006, shadow: { at: [66, 46], size: 18 },
      cam: { pos: [82, 1.05, 46], to: [81.7, 1.05, 45.8], look: [72, 1.4, 49], fov: 44 },
      act(c) {
        pondEmus(c.t); ambushTeam(c, true);
        const f = V(-10, 0, 3).normalize(), r = V(-f.z, 0, f.x);
        for (let k = 0; k < 26; k++) {
          const d = 3.5 + hash(k, 81) * 12, o = (hash(k, 82) - 0.5) * d * 0.5;
          const px = 82 + f.x * d + r.x * o, pz = 46 + f.z * d + r.z * o;
          const a = hash(k, 83) * Math.PI * 2, dx = Math.sin(a), dz = Math.cos(a);
          const tau = c.s - hash(k, 84) * c.dur, run = 12 * tau;
          if (Math.abs(run) > 22) continue;
          const x = px + dx * run, z = pz + dz * run;
          emuRun(300 + k, x, z, a, run + 30); trail(x, z, dx, dz, run + 30, k, 2);
        }
      },
    },
    jam: {
      set: 'day', dof: 0.0012, focus: [69.9, 1.4, 56.7], shadow: { at: [70, 56], size: 8 },
      cam: { pos: [70.4, 2.0, 51.6], to: [70.3, 1.95, 52.0], look: [69.7, 1.35, 56.8], fov: 36, ease: 'out' },
      act(c) {
        ambushTeam(c, false, true);
        pondEmus(c.t, 60);
        const j = c.t - T_JAM;
        for (let k = 0; k < 6; k++) { const a = ((j * 0.9 + k / 6) % 1); hl.push({ x: 69.85 - a * 0.5 + Math.sin(k) * 0.08, y: 1.15 + a * 1.1, z: 55.6 - a * 0.4, s: 0.06 + a * 0.16, r: k }); }
      },
    },
    truckgun: {
      set: 'day', dof: 0.0008,
      cam: (c) => { const z = zT(c.t); return { pos: [202.3, 2.7, z - 9.6 + 1.5 * c.u], look: [200, 1.95, z + 0.6], fov: 42 }; },
      focus: (c) => [200, 1.7, zT(c.t)],
      act(c) { const z = zT(c.t); drive(200, z, Math.PI, 11.5 * c.t, 0.5, c.t, true); truckDust(200, z, Math.PI, 11.5 * c.t, 1.2); gunnerAct(c, 0.2, false); },
    },
    chase: {
      set: 'day', dof: 0.0006,
      cam: (c) => { const z = zT(c.t); return { pos: [201.3, 3.7, z + 7.8], look: [199.6, 1.0, z - 15], fov: 42 }; },
      focus: (c) => [200, 1.5, zT(c.t) - 8],
      act(c) {
        const z = zT(c.t); drive(200, z, Math.PI, 11.5 * c.t, 1, c.t, true); truckDust(200, z, Math.PI, 11.5 * c.t, 1.3); gunnerAct(c, 1, false);
        for (let i = 0; i < 14; i++) {
          const ze = z - 8 - hash(i, 71) * 14 - 1.2 * (c.t - T_CHASE), x = 200 + (hash(i, 72) - 0.5) * 9;
          emuRun(i, x, ze, Math.PI, 15.5 * c.t + i); trail(x, ze, 0, -1, 15.5 * c.t, i, 2);
        }
      },
    },
    bounce: {
      set: 'day', dof: 0.0012,
      cam: () => ({ pos: truck.body.localToWorld(V(0.95, 2.9, 0.15)), look: truck.body.localToWorld(V(-0.05, 2.7, -2.0)), fov: 42 }),
      focus: () => truck.body.localToWorld(V(0, 2.6, -2.1)),
      act(c) {
        const z = zT(c.t); drive(200, z, Math.PI, 11.5 * c.t, 1.4, c.t, true); truckDust(200, z, Math.PI, 11.5 * c.t, 1.3); gunnerAct(c, 1.6, true);
        for (let i = 0; i < 10; i++) { const ze = z - 16 - hash(i, 71) * 20 - 5 * (c.t - T_CHASE); emuRun(i, 200 + (hash(i, 72) - 0.5) * 14, ze, Math.PI, 15.5 * c.t + i); }
        c.shake = 0.02;
      },
    },
    retreat: {
      set: 'dusk', dof: 0.0007, focus: [10, 1.8, 1], shadow: { at: [9, 10], size: 20 },
      cam: { pos: [13.6, 2.3, -6.8], to: [13.3, 2.25, -6.2], look: [9, 1.4, 30], fov: 36 },
      act(c) {
        const z = 14 + 9 * c.s; drive(9, z, 0, 9 * c.t, 0.4, c.t); truckDust(9, z, 0, 9 * c.t, 1.2);
        for (let i = 0; i < 8; i++) emuIdle(i, 5.5 + i * 1.3 + hash(i, 81), -0.5 + hash(i, 82) * 3, 0.15 * (hash(i, 83) - 0.5), c.t, { look: [0.2 * Math.sin(c.t + i), 0], s: i === 3 ? 1.12 : 1 });
      },
    },
    paper: {
      set: 'day', dof: 0.0012, focus: [-16.2, 1.7, 5.6], shadow: { at: [-16, 5], size: 8 },
      cam: { pos: [-15.6, 1.85, 9.9], to: [-15.7, 1.85, 9.5], look: [-16.2, 2.25, 5.6], fov: 38 },
      act(c) {
        guy(you, c.t, -16.2, 5.6, { y: 0.3, yaw: 0.12, pose: 'hold', expr: 'happy', mouth: 0.55 + 0.45 * Math.sin(c.t * 19), headPitch: -0.05 + 0.05 * Math.sin(c.t * 19) });
        show(paper); paper.position.set(-16.15, 1.38, 6.08); paper.rotation.set(-0.15, 0.12, 0.03 * Math.sin(c.t * 19));
      },
    },
    tally: {
      set: 'day', dof: 0.0009, focus: [78, 1.4, 71.3], shadow: { at: [78, 71.5], size: 9 },
      cam: { pos: [79.6, 1.95, 77.1], to: [79.3, 1.9, 76.2], look: [78.2, 1.25, 71.8], fov: 40 },
      act(c) { camp_(c, { expr: 'bored', pose: 'hold' }); },
    },
    tally2: {
      set: 'day', dof: 0.0016, focus: [79.6, 0.4, 72.6], shadow: { at: [79, 72], size: 6 },
      cam: { pos: [80.9, 1.05, 75.2], to: [80.75, 1.0, 74.7], look: [79.5, 0.75, 72.4], fov: 40, ease: 'out' },
      act(c) { camp_(c, { expr: 'shock', pose: 'hold' }); },
    },
    tallyemu: {
      set: 'day', dof: 0.0014, focus: [76.2, 1.95, 74.5], shadow: { at: [76, 74], size: 6 },
      cam: { pos: [76.55, 1.95, 77.6], to: [76.5, 1.95, 77.2], look: [76.2, 1.85, 74.5], fov: 38 },
      act(c) { camp_(c, { expr: 'bored', pose: 'hold' }); emuIdle(0, 76.2, 74.5, 0.1, c.t, { curious: true }); },
    },
    quote: {
      set: 'day', dof: 0.0012, focus: [78, 1.6, 71.2], shadow: { at: [78, 71], size: 8 },
      cam: { pos: [78.5, 1.72, 74.5], to: [78.42, 1.72, 73.9], look: [78, 1.62, 71.2], fov: 38 },
      act(c) { camp_(c, { expr: c.u < 0.5 ? 'neutral' : 'smirk', pose: 'talk', lips: true, talk: 1 }); },
    },
    army: {
      set: 'day', dof: 0.0005, focus: [40, 2, 121], shadow: { at: [40, 120], size: 16 },
      cam: { pos: [40.9, 0.5, 131.8], to: [40.7, 0.6, 131.2], look: [40, 2.4, 118], fov: 48 },
      act(c) {
        const d = 0.9 * c.s;
        for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) {
          const i = r * 8 + k;
          emuRun(i, 40 + (k - 3.5) * 1.75, 112 + r * 2.1 + d, 0, d * 2.2 + 0.1 * c.t, 0.32, { helmet: true, len: 1.0 });
        }
        guy(major, c.t, 43.3, 128.6, { yaw: Math.PI + 0.45, pose: 'salute', expr: 'shock' });
      },
    },
    finale: {
      set: 'dusk', dof: 0.0005, focus: [2, 1.6, -20], shadow: { at: [2, -20], size: 16 },
      cam: (c) => { const a = lerp(0.75, 0.3, c.u), r = lerp(12.5, 10.5, c.u); return { pos: [2 + Math.sin(a) * r, lerp(3.2, 2.6, c.u), -20 + Math.cos(a) * r], look: [2, 1.7, -20], fov: 42 }; },
      act(c) { finaleAct(c); },
    },
    finalemu: {
      set: 'dusk', dof: 0.0015,
      cam: (c) => { const e = emuOnTruck(); return { pos: [e.x + Math.sin(0.35) * 2.7, e.y + 2.05, e.z + Math.cos(0.35) * 2.7 - 0.3 * c.u], look: [e.x, e.y + 1.9, e.z], fov: 38 }; },
      focus: () => { const e = emuOnTruck(); return [e.x, e.y + 1.95, e.z]; },
      act(c) { finaleAct(c, true); },
    },
  };

  function office(c, o = {}) {
    guy(minister, c.t, 0, OZ - 2.25, { yaw: 0, ...(o.minister || { pose: 'idle', expr: 'neutral' }) });
    guy(you, c.t, 0, OZ + 1.0, { yaw: Math.PI, ...(o.you || { pose: 'idle', expr: 'neutral' }) });
    guy(n1, c.t, -1.4, OZ + 0.6, { yaw: Math.PI + 0.25, pose: 'idle', expr: 'neutral' });
    guy(n2, c.t, 1.4, OZ + 0.6, { yaw: Math.PI - 0.25, pose: 'idle', expr: 'neutral' });
  }
  function ambushTeam(c, firing, jammed = false) {
    const fire = firing && c.t > T_FIRE && c.t < T_JAM;
    tripod(70, 55.8, Math.PI, fire, c.t);
    guy(sol1, c.t, 70.08, 56.65, { yaw: Math.PI, pose: jammed ? 'shrug' : 'aim', expr: jammed ? 'shock' : 'angry', mouth: fire ? 0.6 : 0 });
    guy(major, c.t, jammed ? 69.1 : 68.7, 56.95, { yaw: Math.PI - 0.3, pose: jammed ? 'facepalm' : 'point', expr: jammed ? 'bored' : 'smirk' });
    guy(sol2, c.t, 71.45, 57.2, { yaw: Math.PI + 0.2, pose: 'idle', expr: fire ? 'happy' : 'neutral' });
    if (fire) c.flash += 0.04 * (((c.t * 13) % 1) < 0.5 ? 1 : 0);
  }
  function gunnerAct(c, wild, firing) {
    const t = c.t;
    rigPivot.rotation.set(-0.15 - wild * 0.35 * Math.abs(Math.sin(t * 3.1)), wild * 0.6 * Math.sin(t * 2.3), wild * 0.15 * Math.sin(t * 5));
    const burst = firing && Math.sin(t * 4) > 0.1;
    rigGun.flash.visible = burst && ((t * 13) % 1) < 0.5; rigGun.flash.rotation.z = t * 31;
    gunner.applyPose('aim', 'aim', 1, t, { flail: wild > 1 ? 0.4 : 0 });
    gunner.root.rotation.y = rigPivot.rotation.y * 0.7;
    gunner.root.position.y = 1.05 + wild * 0.08 * Math.abs(Math.sin(t * 7.3));
    const key = `${wild > 1 ? 'shock' : 'angry'}|${burst ? 0.6 : 0}`;
    if (gunner._fk !== key) { gunner.drawFace({ expr: wild > 1 ? 'shock' : 'angry', mouth: burst ? 0.6 : 0, blink: 0, look: [0, wild > 1 ? -0.6 : 0] }); gunner._fk = key; }
  }
  function camp_(c, o) {
    show(camp);
    guy(major, c.t, 78, 71.2, { yaw: 0, ...o });
    guy(sol1, c.t, 76.6, 70.5, { yaw: 0.5, pose: 'idle', expr: 'bored' });
    guy(sol2, c.t, 79.6, 70.2, { yaw: -0.4, pose: 'shrug', expr: 'neutral' });
  }
  const TRUCK_END = { x: 2, z: -20, yaw: 0.55 };
  function emuOnTruck() {
    truck.group.position.set(TRUCK_END.x, 0, TRUCK_END.z); truck.group.rotation.y = TRUCK_END.yaw; truck.group.updateMatrixWorld(true);
    return truck.group.localToWorld(V(0, 1.05, -1.7));
  }
  function finaleAct(c, close = false) {
    drive(TRUCK_END.x, TRUCK_END.z, TRUCK_END.yaw, 0, 0, c.t);
    const e = emuOnTruck();
    const camYaw = close ? 0.35 : yawTo(e.x, e.z, ...(() => { const a = lerp(0.75, 0.3, c.u); return [2 + Math.sin(a) * 12, -20 + Math.cos(a) * 12]; })());
    flock.add({ x: e.x, y: e.y, z: e.z, yaw: camYaw, look: [0, close ? -0.05 : 0], tilt: 0.3 * Math.sin(c.t * 1.6) * (close ? 1 : 0.4), bob: 0.01 * Math.sin(c.t * 2.5), helmet: true });
    for (let i = 1; i < 22; i++) {
      const a = hash(i, 91) * 6.28, r = 4 + hash(i, 92) * 10;
      emuIdle(i, 2 + Math.cos(a) * r, -20 + Math.sin(a) * r, hash(i, 93) * 6.28, c.t, { eat: true });
    }
  }

  return {
    sets, shots, cards: CARDS, css: CSS,
    frame(t) {
      flock.begin(); dl = []; hl = [];
      const eaten = t >= T_EAT - 0.01;
      fieldOK.visible = wheatOK.visible = !eaten; fieldBad.visible = wheatBad.visible = eaten;
      // the stretch of fence the emus knock down
      const f = t - T_FENCE;
      fPosts.forEach((p, k) => {
        const hit = k === 2 ? f : k === 3 ? f - 0.1 : -1;
        const e = hit > 0 ? Math.min(1, hit / 0.35) : 0;
        p.rotation.set(1.35 * e * e, 0, k === 3 ? -0.3 * e : 0.2 * e);
      });
      for (const w of fWires) w.w.visible = !(f > 0 && w.k >= 1 && w.k <= 3);
      mill.fan.rotation.z = -t * 2.2;
      carry.forEach((g) => (g.visible = false));
      rig.visible = false;
    },
    after() { flock.end(); dust.set(dl); haze.set(hl); },
  };
}
