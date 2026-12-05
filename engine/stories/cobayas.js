// "La cobaya que no podía estar sola" (Suiza, 2008). Sets, cast, shots and cards for videos/cobayas.txt.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Character } from '../character.js';
import { CavyHerd } from '../cavy.js';
import * as K from '../kit.js';
import * as SW from '../swiss.js';
import { rng, mesh, toonMat, outline, canvasTex, speckle } from '../toon.js';
import { smooth, clamp, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

function blinkAt(t) {
  const period = 3.1, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}

const SKIN = '#f2efe8', HAND = '#efe2cf';
const PAL = {
  you: { skin: SKIN, top: '#3d6fa5', top2: '#2f5a8a', hat: '#d8322a', hatTrim: '#f4efe6', pom: '#ffffff', glove: HAND, boot: '#4a3626', hatStyle: 'beanie', strings: '#ffffff', phones: false },
  clerk: { skin: SKIN, top: '#2f6b4f', top2: '#24553e', glove: HAND, boot: '#2a2a2a', hatStyle: null, outfit: 'shirt', button: '#e8e0c8', hair: '#9a9a9a', mustache: '#8a8a8a' },
  lady: { skin: SKIN, top: '#c0504d', top2: '#9a3d3a', hat: '#e3c27a', hatTrim: '#8c3a2e', glove: HAND, boot: '#5a3a22', hatStyle: 'straw', outfit: 'shirt', hair: '#e0b25a', button: '#f4efe6' },
};
// the cast of cavies: coat index in COATS
const PEPA = 1, LOLA = 3, COCO = 0, OLD = 5, RENT = 2;

// ---------------------------------------------------------------- cards
const CAVY_SVG = `<svg viewBox="0 0 120 80"><g stroke="#111" stroke-width="4" stroke-linejoin="round">
<ellipse cx="58" cy="46" rx="46" ry="28" fill="#f4efe6"/><path d="M58 18 C80 18 100 30 104 46 C104 60 92 72 70 73 C62 60 60 40 58 18 Z" fill="#d9893e"/>
<ellipse cx="34" cy="22" rx="9" ry="6" fill="#e2a08e" transform="rotate(-25 34 22)"/></g>
<circle cx="24" cy="38" r="5" fill="#111"/><circle cx="25.5" cy="36.5" r="1.6" fill="#fff"/><ellipse cx="11" cy="47" rx="4" ry="3" fill="#e88a8a" stroke="#111" stroke-width="2"/></svg>`;

const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #d8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 66px/1 'Inter Display';
  box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 22px; font: 900 104px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill;
  letter-spacing: -3px; text-shadow: 0 11px 0 rgba(0,0,0,.35); }
.sc.title .tt b { color: #ff5a4a; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 330px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 30px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); }
.sc.big small { display: block; font: 900 92px/1 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 16px #111; paint-order: stroke fill; letter-spacing: 6px; margin-top: 6px; }
.sc.stamp { border: 16px solid #d8322a; color: #d8322a; border-radius: 30px; padding: 14px 46px 6px; font: 900 160px/1 'Inter Display'; letter-spacing: 6px;
  background: rgba(255,248,236,.85); box-shadow: 0 0 0 6px rgba(255,248,236,.85); }
.sc.plan { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; transform-origin: 0 50%; }
.sc.plan i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 62px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.plan b { font: 900 120px/1 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.caption b { font: 900 92px/1 'Inter Display'; color: #fff; -webkit-text-stroke: 18px #111; paint-order: stroke fill; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.law { width: 820px; box-sizing: border-box; background: #fbf7ee; border: 7px solid #111; border-radius: 26px; padding: 30px 40px 34px; box-shadow: 0 16px 0 rgba(0,0,0,.3); }
.sc.law .hd { display: flex; align-items: center; gap: 22px; border-bottom: 5px solid #111; padding-bottom: 18px; }
.sc.law .fl { width: 92px; height: 92px; flex: none; background: #d52b1e; border-radius: 14px; position: relative; border: 5px solid #111; }
.sc.law .fl:before { content: ''; position: absolute; left: 33px; top: 12px; width: 17px; height: 58px; background: #fff; }
.sc.law .fl:after { content: ''; position: absolute; left: 12px; top: 33px; width: 58px; height: 17px; background: #fff; }
.sc.law .hd b { display: block; font: 900 44px/1.05 'Inter Display'; }
.sc.law .hd small { display: block; font: 700 30px/1.2 Inter; color: #666; margin-top: 4px; }
.sc.law p { margin: 22px 0 0; font: 600 40px/1.3 Inter; }
.sc.law .ft { margin-top: 24px; display: flex; align-items: center; gap: 18px; font: 900 52px/1 'Inter Display'; color: #d8322a; }
.sc.law .ft svg { width: 120px; height: 80px; }
.sc.tags { display: flex; justify-content: space-around; width: 1080px; }
.sc.tags span { background: #fff; border: 7px solid #111; border-radius: 40px; padding: 12px 40px 8px; font: 900 76px/1 'Inter Display'; box-shadow: 0 10px 0 rgba(0,0,0,.3); }
.sc.tags span:first-child { transform: rotate(-5deg); background: #ffd43b; } .sc.tags span:last-child { transform: rotate(4deg); background: #ff9fb0; }
`;

const CARDS = {
  title: { html: `<div class="yr">SUIZA</div><div class="tt">LA COBAYA<br>QUE NO PODÍA<br>ESTAR <b>SOLA</b></div>`, cls: 'title', style: 'left:0; top:200px; width:1080px', anim: 'pop' },
  law: {
    html: `<div class="hd"><div class="fl"></div><div><b>ORDENANZA DE PROTECCIÓN ANIMAL</b><small>Suiza · 2008</small></div></div>
      <p>Los animales de especies sociales deben poder relacionarse con otros de su especie.</p><div class="ft">${CAVY_SVG}<span>Cobayas: nunca solas</span></div>`,
    cls: 'law', style: 'left:130px; top:230px', anim: 'drop', rot: -2,
  },
  names: { html: `<span>PEPA</span><span>LOLA</span>`, cls: 'tags', style: 'left:0; top:330px', anim: 'pop' },
  years: { html: `<b>UNOS AÑOS DESPUÉS...</b>`, cls: 'caption', style: 'left:70px; top:300px', anim: 'slide' },
  illegal: { html: 'ILEGAL', cls: 'stamp', style: 'left:0; top:520px; width:1080px; display:flex; justify-content:center', anim: 'slam', rot: -8 },
  loop: { html: `<b>∞</b><small>COBAYAS</small>`, cls: 'big', style: 'left:0; top:230px; width:1080px', anim: 'pop' },
  rent: { html: `<i>SE ALQUILAN</i><b>COBAYAS</b>`, cls: 'plan', style: 'left:70px; top:260px', anim: 'slide' },
};

// ---------------------------------------------------------------- the story
export async function build(ctx) {
  const { scene, tl, actor, show } = ctx;
  const camT = (shot) => (tl.cues.find((c) => c.name === 'cam' && String(c.arg).replace('!', '') === shot) || { t: 1e9 }).t;
  const R = rng(2008);
  let T = 0;

  // set origins: every set is a group at its own offset, authored in local coordinates
  const O = { street: V(0, 0, 0), shop: V(0, 0, 1000), home: V(1000, 0, 0), heaven: V(0, 0, -1000), limbo: V(0, 0, -2000), farm: V(-1000, 0, 0) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }

  const sky = K.sky(scene, {});
  const herd = new CavyHerd(110); scene.add(herd.group);

  // hearts floating up from snuggling cavies
  const hs = new THREE.Shape(); hs.moveTo(0, -0.5); hs.bezierCurveTo(-0.2, -0.3, -0.62, -0.05, -0.5, 0.25); hs.bezierCurveTo(-0.4, 0.55, -0.05, 0.55, 0, 0.25);
  hs.bezierCurveTo(0.05, 0.55, 0.4, 0.55, 0.5, 0.25); hs.bezierCurveTo(0.62, -0.05, 0.2, -0.3, 0, -0.5);
  const heartGeo = new THREE.ExtrudeGeometry(hs, { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); heartGeo.center();
  const hearts = new THREE.InstancedMesh(heartGeo, new THREE.MeshToonMaterial({ color: '#ff5a7a', emissive: '#ff2a5a', emissiveIntensity: 0.35 }), 24);
  hearts.frustumCulled = false; scene.add(hearts);
  const heartO = new THREE.Object3D();
  let hl = [];

  // ================================================================ street (Zürich old town)
  const st = G.street;
  K.ground(st, { size: 1400, base: '#7fa65a', specks: ['#6f9a4c', '#8fb866', '#5f8a40', '#9cc472'], n: 2600, repeat: 140 });
  K.patch(st, 9, 200, SW.cobbles, { x: 0, z: -60, y: 0.02, repeat: [2, 40], res: [256, 256] });
  K.patch(st, 34, 50, SW.cobbles, { x: 0, z: -140, y: 0.021, repeat: [7, 10], res: [256, 256] });
  for (const sx of [-1, 1]) {
    const walk = mesh(new THREE.BoxGeometry(2.2, 0.16, 200), toonMat('#c9c2b4'), { cast: false }); walk.position.set(sx * 5.6, 0.08, -60); st.add(walk);
    const kerb = mesh(new THREE.BoxGeometry(0.2, 0.2, 200), toonMat('#9c968a'), { cast: false }); kerb.position.set(sx * 4.5, 0.1, -60); st.add(kerb);
    const rail = mesh(new THREE.BoxGeometry(0.08, 0.03, 200), toonMat('#5a5a5a'), { cast: false }); rail.position.set(-2.2 + sx * 0.7, 0.035, -60); st.add(rail);
  }
  const colors = ['#efe0bd', '#d9e4cf', '#f1c9a8', '#e6d27a', '#cfdbe6', '#f4e7d7', '#e8b7a0', '#d7cfe3'];
  const shutters = ['#4f7d52', '#7a4a32', '#3d5f8a', '#8a3a32', '#5a6a3a'];
  for (const sx of [-1, 1]) {
    let z = 30;
    let k = 0;
    while (z > -110) {
      const w = 5.5 + hash(k, sx + 3) * 2;
      const isShop = sx === 1 && k === 3;
      const hgt = 9 + hash(k, sx + 7) * 5;
      const hse = SW.townHouse({ w: isShop ? 7 : w, h: hgt, d: 7, color: colors[(k * 3 + (sx > 0 ? 1 : 0)) % colors.length], shutter: shutters[k % shutters.length], seed: k * 2 + (sx > 0 ? 1 : 0), shop: isShop || k % 3 === 1 });
      const ww = isShop ? 7 : w;
      hse.position.set(sx * 10, 0, z - ww / 2); hse.rotation.y = -sx * Math.PI / 2; st.add(hse);
      if (isShop) {
        const f = SW.shopFront({ w: 7, sign: 'ZOOHANDLUNG' }); f.position.set(0, 0, 3.51); hse.add(f);
        G.shopZ = z - ww / 2;
      } else if (k % 3 === 1) {
        const f = SW.shopFront({ w: ww, sign: ['BÄCKEREI', 'KÄSE', 'UHREN', 'CAFÉ'][k % 4], color: ['#7a4a32', '#c9902a', '#2d3f66', '#6b2f3a'][k % 4] }); f.position.set(0, 0, 3.51); hse.add(f);
      }
      z -= ww + 0.05; k++;
    }
  }
  const flags = [];
  for (const [x, z] of [[6.3, -2], [-6.3, -14], [6.3, -30], [-6.3, -46], [8, -122], [-8, -122]]) {
    const f = SW.flag(x === 8 || x === -8 ? 9 : 5.5, x === 8 || x === -8 ? 2.2 : 1.3); f.group.position.set(x, 0, z); f.group.rotation.y = x > 0 ? Math.PI : 0; st.add(f.group); flags.push(f.cloth);
  }
  const ftn = SW.fountain(); ftn.position.set(2.4, 0, -34); st.add(ftn);
  const parl = SW.parliament(); parl.position.set(0, 0, -142); st.add(parl);
  SW.alps(st, { seed: 4, n: 26, dist: 420, arc: Math.PI * 1.3, center: 0, h: [90, 190] });
  K.clouds(st, 5, { n: 14, y: 110, dist: 460, color: '#ffffff', glow: '#eef4ff' });
  const trees = [];
  for (let i = 0; i < 70; i++) { const x = (hash(i, 61) - 0.5) * 360, z = -150 - hash(i, 62) * 160; if (Math.abs(x) > 20) trees.push({ x, z, s: 2 + hash(i, 63) * 2.5, rot: hash(i, 64) * 6 }); }
  K.scatter(st, SW.pine(3, 1), toonMat('#ffffff', { vertexColors: true }), trees);
  const tram = SW.tram(); st.add(tram); tram.position.set(-2.2, 0, -60);

  // ================================================================ pet shop interior
  const sp = G.shop;
  {
    const floor = mesh(new THREE.PlaneGeometry(10, 8), toonMat('#ffffff', { map: canvasTex(512, 512, (c, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#e9e2d3' : '#d8cdb6'; c.fillRect(x * w / 8, y * h / 8, w / 8, h / 8); } }, { repeat: [3, 3] }) }), { cast: false });
    floor.rotation.x = -Math.PI / 2; sp.add(floor);
    const wallM = toonMat('#cfe3cf');
    const wall = (w, d, x, z) => { const m = mesh(new THREE.BoxGeometry(w, 3.4, d), wallM, { cast: false }); m.position.set(x, 1.7, z); sp.add(m); };
    wall(10, 0.2, 0, -4); wall(10, 0.2, 0, 4); wall(0.2, 8, -5, 0); wall(0.2, 8, 5, 0);
    const ceil = mesh(new THREE.PlaneGeometry(10, 8), toonMat('#f4f0e6'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.4; sp.add(ceil);
    // shelves of pet food on the back wall
    const boxes = [];
    for (let sh = 0; sh < 3; sh++) {
      const pl = outline(mesh(new THREE.BoxGeometry(6.4, 0.08, 0.5), toonMat('#a8743f')), 0.01); pl.position.set(-0.8, 0.9 + sh * 0.75, -3.65); sp.add(pl);
      for (let i = 0; i < 13; i++) boxes.push({ x: -3.8 + i * 0.48 + hash(i, sh) * 0.1, y: 0.94 + sh * 0.75, z: -3.65, s: 0.38 + hash(i, sh + 4) * 0.1, sy: 1.2 + hash(i, sh + 7) * 0.6, rot: (hash(i, sh + 9) - 0.5) * 0.3, color: ['#e8b23a', '#5aa04a', '#d8553a', '#4a8ac8', '#f0e0b0', '#9a5ac8'][(i + sh * 2) % 6] });
    }
    const bg = new RoundedBoxGeometry(1, 1, 0.7, 2, 0.06); bg.translate(0, 0.5, 0);
    K.scatter(sp, bg, toonMat('#ffffff'), boxes);
    // counter, till
    const counter = outline(mesh(new RoundedBoxGeometry(3.4, 1.0, 0.8, 2, 0.04), toonMat('#9a6a3e')), 0.014); counter.position.set(2.1, 0.5, -1.2); sp.add(counter);
    const top = outline(mesh(new RoundedBoxGeometry(3.6, 0.08, 0.95, 2, 0.03), toonMat('#e6d2b0')), 0.01); top.position.set(2.1, 1.02, -1.2); sp.add(top);
    const till = outline(mesh(new RoundedBoxGeometry(0.5, 0.32, 0.4, 2, 0.04), toonMat('#3a3d44')), 0.01); till.position.set(3.1, 1.22, -1.25); sp.add(till);
    // display table with a pen of cavies
    const table = outline(mesh(new RoundedBoxGeometry(2.6, 0.8, 1.7, 2, 0.04), toonMat('#b5844f')), 0.014); table.position.set(-2.2, 0.4, -1.0); sp.add(table);
    const pen = SW.pen(2.4, 1.5); pen.position.set(-2.2, 0.8, -1.0); sp.add(pen);
    const hut = SW.cavyHut(); hut.position.set(-3.0, 0.82, -1.35); sp.add(hut);
    // poster and window
    const poster = mesh(new THREE.PlaneGeometry(1.6, 1.1), toonMat('#ffffff', { map: SW.textTex(['COBAYAS', '♥'], { w: 512, h: 352, bg: '#fff3c4', fg: '#d8322a', font: '900 96px "DejaVu Sans", sans-serif', border: 16 }) }));
    poster.position.set(-4.88, 2.0, -1.2); poster.rotation.y = Math.PI / 2; sp.add(poster);
    const win = mesh(new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshBasicMaterial({ color: '#dff0ff' })); win.position.set(-2.2, 1.7, 3.88); win.rotation.y = Math.PI; sp.add(win);
    const lamp = new THREE.PointLight('#ffe8c8', 6, 9, 1.6); lamp.position.set(0, 3.0, 0); sp.add(lamp);
  }

  // ================================================================ home (a flat with a view of the Alps)
  const hm = G.home;
  const cal = { pages: [], flip: null }, clock = {};
  {
    const floor = mesh(new THREE.PlaneGeometry(9, 7.5), toonMat('#ffffff', { map: canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#c99a66'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#bf8f5c' : '#d1a470'; c.fillRect(0, i * 32, w, 30); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect((i * 151) % w, i * 32, 3, 30); } }, { repeat: [2, 2] }) }), { cast: false });
    floor.rotation.x = -Math.PI / 2; floor.position.z = 0.25; hm.add(floor);
    const wallM = toonMat('#f3e6d0');
    const wall = (w, d, x, z) => { const m = mesh(new THREE.BoxGeometry(w, 3.2, d), wallM, { cast: false }); m.position.set(x, 1.6, z); hm.add(m); };
    wall(3.4, 0.2, -2.8, -3.5); wall(2.0, 0.2, 3.5, -3.5); wall(0.2, 7.5, -4.5, 0.25); wall(0.2, 7.5, 4.5, 0.25); wall(9, 0.2, 0, 4);
    const lintel = mesh(new THREE.BoxGeometry(3.2, 0.6, 0.2), wallM, { cast: false }); lintel.position.set(0.9, 2.9, -3.5); hm.add(lintel);
    const sill = mesh(new THREE.BoxGeometry(3.2, 0.9, 0.2), wallM, { cast: false }); sill.position.set(0.9, 0.45, -3.5); hm.add(sill);
    const ceil = mesh(new THREE.PlaneGeometry(9, 7.5), toonMat('#fbf6ec'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.2, 0.25); hm.add(ceil);
    // window frame and the view
    const fr = toonMat('#ffffff');
    for (const [w, h, x, y] of [[3.3, 0.1, 0.9, 0.92], [3.3, 0.1, 0.9, 2.58], [0.1, 1.75, -0.7, 1.75], [0.1, 1.75, 2.5, 1.75], [0.08, 1.7, 0.9, 1.75]]) {
      const b = outline(mesh(new THREE.BoxGeometry(w, h, 0.16), fr), 0.008); b.position.set(x, y, -3.42); hm.add(b);
    }
    const view = canvasTex(1024, 640, (c, W, H) => {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5f9be0'); g.addColorStop(0.6, '#bcdcf4'); g.addColorStop(1, '#e8f2f8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const peaks = [[0, 0.62], [0.12, 0.3], [0.22, 0.45], [0.35, 0.18], [0.5, 0.42], [0.62, 0.24], [0.78, 0.4], [0.9, 0.26], [1, 0.5], [1, 1], [0, 1]];
      c.fillStyle = '#8695a8'; c.beginPath(); peaks.forEach(([x, y], i) => (i ? c.lineTo(x * W, y * H) : c.moveTo(x * W, y * H))); c.fill();
      c.fillStyle = '#f7f9fc';
      for (const [x, y] of peaks.slice(1, 8)) { c.beginPath(); c.moveTo(x * W, y * H); c.lineTo(x * W - 60, y * H + 70); c.lineTo(x * W - 10, y * H + 55); c.lineTo(x * W + 25, y * H + 80); c.lineTo(x * W + 70, y * H + 62); c.fill(); }
      c.fillStyle = '#6fa64a'; c.beginPath(); c.moveTo(0, H * 0.72); c.quadraticCurveTo(W * 0.3, H * 0.6, W * 0.6, H * 0.7); c.quadraticCurveTo(W * 0.85, H * 0.78, W, H * 0.66); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.fillStyle = '#4f8fbf'; c.fillRect(0, H * 0.86, W, H * 0.14);
    });
    const vp = mesh(new THREE.PlaneGeometry(9, 5.6), new THREE.MeshBasicMaterial({ map: view }), { cast: false }); vp.position.set(0.9, 1.9, -6.5); hm.add(vp);
    // sofa, rug, plant, lamp
    const sofa = SW.sofa(); sofa.position.set(-2.4, 0, -2.75); hm.add(sofa);
    const rug = mesh(new THREE.CircleGeometry(1.7, 40), toonMat('#ffffff', { map: canvasTex(256, 256, (c, w) => { for (let r = 8; r > 0; r--) { c.fillStyle = r % 2 ? '#d8b25a' : '#b8433a'; c.beginPath(); c.arc(w / 2, w / 2, r * w / 16, 0, 7); c.fill(); } }) }), { cast: false });
    rug.rotation.x = -Math.PI / 2; rug.position.set(-1.6, 0.012, -0.6); rug.scale.set(1.3, 1, 1); hm.add(rug);
    const pot = outline(mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.5, 14), toonMat('#c8643a')), 0.01); pot.position.set(3.8, 0.25, -2.9); hm.add(pot);
    const plant = mesh(K.bushGeo(9, 0.55, '#4f8f3a'), toonMat('#ffffff', { vertexColors: true })); plant.position.set(3.8, 0.75, -2.9); plant.scale.set(1, 1.5, 1); hm.add(plant);
    // the cavies' pen on the floor
    const pen = SW.pen(2.4, 1.6); pen.position.set(1.4, 0, -0.9); hm.add(pen);
    const hut = SW.cavyHut(); hut.position.set(2.2, 0, -1.35); hut.rotation.y = -0.4; hm.add(hut);
    const bowl = outline(mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.06, 14), toonMat('#4a8ac8')), 0.005); bowl.position.set(0.5, 0.05, -1.4); hm.add(bowl);
    const bottle = outline(mesh(new THREE.CapsuleGeometry(0.05, 0.22, 4, 10), toonMat('#bfe3f2', { transparent: true, opacity: 0.8 })), 0.005); bottle.position.set(0.3, 0.35, -1.66); hm.add(bottle);
    // wall clock and calendar
    const face = mesh(new THREE.CircleGeometry(0.36, 32), toonMat('#ffffff', { map: canvasTex(256, 256, (c, w) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, w); c.fillStyle = '#222'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.fillRect(w / 2 + Math.sin(a) * 100 - 5, w / 2 - Math.cos(a) * 100 - 5, 10, 10); } }) }));
    face.position.set(-3.1, 2.45, -3.38); hm.add(face);
    const rimC = outline(mesh(new THREE.TorusGeometry(0.37, 0.04, 8, 32), toonMat('#7a4a32')), 0.006); rimC.position.set(-3.1, 2.45, -3.38); hm.add(rimC);
    const hand = (l, w) => { const g = new THREE.BoxGeometry(w, l, 0.02); g.translate(0, l / 2, 0); const m = mesh(g, toonMat('#222')); m.position.set(-3.1, 2.45, -3.36); hm.add(m); return m; };
    clock.h = hand(0.2, 0.04); clock.m = hand(0.3, 0.025);
    const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
    cal.tex = []; for (let i = 0; i < 40; i++) cal.tex.push(canvasTex(256, 320, (c, w, h) => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8322a'; c.fillRect(0, 0, w, 90);
      c.fillStyle = '#fff'; c.font = '900 56px "DejaVu Sans"'; c.textAlign = 'center'; c.fillText(MONTHS[(i + 4) % 12], w / 2, 66);
      c.fillStyle = '#222'; c.font = '700 40px "DejaVu Sans"'; c.fillText(String(2010 + Math.floor((i + 4) / 12)), w / 2, 140);
      c.fillStyle = '#bbb'; for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) c.fillRect(20 + k * 32, 170 + r * 34, 22, 22);
    }));
    cal.page = mesh(new THREE.PlaneGeometry(0.62, 0.78), toonMat('#ffffff', { map: cal.tex[0] })); cal.page.position.set(-3.1, 1.45, -3.38); hm.add(outline(cal.page, 0.006));
    const fg = new THREE.PlaneGeometry(0.62, 0.78); fg.translate(0, -0.39, 0);
    cal.flip = mesh(fg, toonMat('#ffffff', { map: cal.tex[0], side: THREE.DoubleSide })); cal.flip.position.set(-3.1, 1.84, -3.36); hm.add(cal.flip);
    const lamp = new THREE.PointLight('#ffe6c4', 3, 8, 1.6); lamp.position.set(0, 2.8, 0); hm.add(lamp);
  }

  // ================================================================ heaven
  const hv = G.heaven;
  const cloudP = new K.Puffs(hv, 160, '#fff4f8', { soft: true });
  cloudP.m.material.emissive.set('#f6d0de'); cloudP.m.material.emissiveIntensity = 0.34; cloudP.m.material.opacity = 0.95;
  { const l = []; for (let i = 0; i < 150; i++) { const z = -3 - hash(i, 72) * 22; l.push({ x: (hash(i, 71) - 0.5) * (14 - z * 1.2), y: -1.9 - hash(i, 73) * 2.5 + (z < -14 ? hash(i, 74) * 9 : 0), z, s: 1 + hash(i, 75) * 2.2, sy: 0.55, r: i }); } cloudP.set(l); }
  const rayMat = new THREE.MeshBasicMaterial({ color: '#fff4c4', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const g = new THREE.ConeGeometry(0.6 + hash(i, 81) * 0.8, 30, 16, 1, true); g.translate(0, -15, 0); const m = new THREE.Mesh(g, rayMat); m.position.set((hash(i, 82) - 0.5) * 8, 22, -6 - hash(i, 83) * 6); m.rotation.z = (hash(i, 84) - 0.5) * 0.5; hv.add(m); }

  // ================================================================ limbo (a dark stage with a spotlight)
  const lb = G.limbo;
  { const f = mesh(new THREE.CircleGeometry(6, 48), toonMat('#3a3d4a'), { cast: false }); f.rotation.x = -Math.PI / 2; lb.add(f);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#fff2d6', transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.y = 4.5; lb.add(beam);
    const pool = mesh(new THREE.CircleGeometry(1.5, 40), new THREE.MeshBasicMaterial({ color: '#fff0d0', transparent: true, opacity: 0.22, depthWrite: false }), { cast: false }); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.01; lb.add(pool); }
  // a small wire cage
  const cage = new THREE.Group(); lb.add(cage);
  { const bars = []; const W = 0.9, D = 0.6, H = 0.55;
    for (let i = 0; i <= 14; i++) for (const z of [-D / 2, D / 2]) { const b = new THREE.CylinderGeometry(0.006, 0.006, H, 4); b.translate(-W / 2 + i * W / 14, H / 2 + 0.08, z); bars.push(b); }
    for (let i = 0; i <= 9; i++) for (const x of [-W / 2, W / 2]) { const b = new THREE.CylinderGeometry(0.006, 0.006, H, 4); b.translate(x, H / 2 + 0.08, -D / 2 + i * D / 9); bars.push(b); }
    for (let i = 0; i <= 9; i++) { const b = new THREE.CylinderGeometry(0.006, 0.006, W, 4); b.rotateZ(Math.PI / 2); b.translate(0, H + 0.08, -D / 2 + i * D / 9); bars.push(b); }
    cage.add(mesh(mergeGeometries(bars), toonMat('#c8ccd4')));
    cage.add(outline(mesh(new RoundedBoxGeometry(W + 0.06, 0.12, D + 0.06, 2, 0.03), toonMat('#4a6a9a')), 0.008)); cage.children[1].position.y = 0.06; }

  // ================================================================ farm (a meadow in the Alps)
  const fm = G.farm;
  K.ground(fm, { size: 900, base: '#79ad4c', specks: ['#6a9e40', '#8cc060', '#5f9038', '#f4f0e0', '#f2d24a'], n: 3600, repeat: 120 });
  SW.alps(fm, { seed: 9, n: 24, dist: 380, arc: Math.PI * 1.5, center: 0, h: [100, 210] });
  SW.hills(fm, [[-60, -90, 50, 14], [50, -110, 60, 18], [0, -160, 80, 22], [-120, -40, 50, 12], [110, -50, 50, 14]]);
  K.clouds(fm, 8, { n: 12, y: 120, dist: 420, color: '#ffffff', glow: '#eef4ff' });
  const ch = SW.chalet(); ch.position.set(-9, 0, -13); ch.rotation.y = 0.35; fm.add(ch);
  const hutches = [];
  for (const x of [-3.6, -1.2, 1.2, 3.6]) { const h = SW.hutch(1.6); h.position.set(x, 0, -5.6); fm.add(h); hutches.push(h); }
  // wooden rail fence around the cavy meadow, with a gap (gate) at the front
  { const parts = [], wood = '#8a5a32';
    const run = (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.5)), a = Math.atan2(x1 - x0, z1 - z0);
      for (let i = 0; i <= n; i++) { const p = new THREE.BoxGeometry(0.1, 0.75, 0.1); p.translate(x0 + (x1 - x0) * i / n, 0.375, z0 + (z1 - z0) * i / n); parts.push(K.colorize(p.toNonIndexed(), wood)); }
      for (const y of [0.3, 0.6]) { const r = new THREE.BoxGeometry(0.05, 0.08, L); r.rotateY(a); r.translate((x0 + x1) / 2, y, (z0 + z1) / 2); parts.push(K.colorize(r.toNonIndexed(), '#a8743f')); }
    };
    run(-6, 3, -0.7, 3); run(0.7, 3, 6, 3); run(6, 3, 6, -7); run(6, -7, -6, -7); run(-6, -7, -6, 3);
    parts.forEach((p) => p.deleteAttribute('uv'));
    fm.add(outline(mesh(mergeGeometries(parts), toonMat('#ffffff', { vertexColors: true })), 0.008)); }
  const sign = SW.signPost(['MEERSCHWEINCHEN', 'ZU VERMIETEN'], { w: 2.8, h: 1.1, post: 1.3 }); sign.position.set(4.4, 0, 5.2); sign.rotation.y = -0.35; fm.add(sign);
  const farmFlag = SW.flag(7, 1.6); farmFlag.group.position.set(-4.6, 0, -10.5); fm.add(farmFlag.group); flags.push(farmFlag.cloth);
  { const pines = []; for (let i = 0; i < 80; i++) { const a = -1.4 + hash(i, 91) * 2.8, d = 26 + hash(i, 92) * 90; pines.push({ x: Math.sin(a) * d, z: -Math.cos(a) * d * 0.8, s: 1.6 + hash(i, 93) * 1.8, rot: hash(i, 94) * 6 }); }
    K.scatter(fm, SW.pine(11, 1), toonMat('#ffffff', { vertexColors: true }), pines); }
  // the farm herd: grazing spots inside the fence
  const FARM = []; for (let i = 0; i < 88; i++) FARM.push({ x: -5.3 + hash(i, 101) * 10.6, z: -4.6 + hash(i, 102) * 7.2, yaw: hash(i, 103) * 6.283, coat: [0, 1, 2, 3, 4, 0, 1, 3][i % 8], s: 0.9 + hash(i, 104) * 0.2 });

  // ================================================================ cast
  const mk = (p, seed) => { const c = new Character({ palette: p, seed }); scene.add(c.root); actor(c.root); return c; };
  const you = mk(PAL.you, 3), clerk = mk(PAL.clerk, 7), lady = mk(PAL.lady, 9);

  function guy(c, t, set, x, z, o = {}) {
    show(c.root);
    c.root.position.set(O[set].x + x, o.y || 0, O[set].z + z);
    c.root.rotation.y = o.face ? yawTo(x, z, o.face[0], o.face[1]) : (o.yaw || 0);
    const ps = o.pose || 'idle';
    c.applyPose(o.from || ps, ps, o.k ?? 1, t, { talk: o.talk || 0, walk: o.walk || 0 });
    if (ps === 'wave') c.arms[0].el.rotation.z = Math.sin(t * (o.wag ? 16 : 11)) * (o.wag ? 0.3 : 0.45);
    if (o.headPitch) c.head.rotation.x += o.headPitch;
    if (o.headYaw) c.head.rotation.y += o.headYaw;
    const blink = o.expr === 'happy' ? 0 : blinkAt(t + c.seed * 1.7);
    const look = o.look || [0, 0], mouth = o.mouth || 0;
    const key = `${o.expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
    if (c._fk !== key) { c.drawFace({ expr: o.expr || 'neutral', mouth, blink, look }); c._fk = key; }
    return c;
  }
  const hands = (c) => { c.root.updateMatrixWorld(true); return c.arms.map((a) => a.grip.getWorldPosition(new THREE.Vector3())); };
  const mid = (c) => { const [a, b] = hands(c); return a.add(b).multiplyScalar(0.5); };

  // a cavy minding its own business (world position: set + local)
  function cavy(id, set, x, z, yaw, coat, o = {}) {
    const h = hash(id, 1);
    const ly = (o.still ? 0.1 : 0.4) * Math.sin(T * (0.6 + h * 0.7) + id * 2) * (1 - (o.sad || 0) * 0.7);
    const sniff = 0.05 * Math.sin(T * 15 + id) * sstep(0.2, 0.6, Math.sin(T * 0.8 + id * 3));
    herd.add({ x: O[set].x + x, y: O[set].y + (o.y || 0), z: O[set].z + z, yaw, coat, s: o.s || 1,
      look: [ly + (o.look ? o.look[0] : 0), sniff + (o.look ? o.look[1] : 0)], tilt: o.tilt || 0, chew: o.chew ?? 0.5,
      phase: T * 6 + id * 1.7, blink: o.blink ?? blinkAt(T + id * 1.37), sad: o.sad || 0, hop: o.hop || 0, squash: o.squash || 0,
      roll: o.roll || 0, pitch: o.pitch || 0, halo: o.halo, wings: o.wings, flap: T * 16 + id, tag: o.tag });
  }
  // a cavy held in a character's hands
  function held(id, c, coat, o = {}) {
    const p = o.at || mid(c);
    herd.add({ x: p.x, y: p.y - 0.06 + (o.dy || 0), z: p.z, yaw: o.yaw ?? c.root.rotation.y, coat, s: o.s || 1, look: o.look || [0.25 * Math.sin(T * 1.3 + id), 0.05 * Math.sin(T * 15 + id)],
      tilt: o.tilt || 0, phase: T * 6 + id, blink: blinkAt(T + id * 1.37), chew: 0.3, pitch: -0.1, tag: o.tag, sad: o.sad || 0 });
  }
  function heartsUp(set, x, z, t0, n = 4, y0 = 0.4) {
    for (let k = 0; k < n; k++) {
      const a = ((T - t0) * 0.55 + k / n) % 1;
      hl.push({ x: O[set].x + x + Math.sin(k * 2.3 + a * 5) * 0.18, y: y0 + a * 1.1, z: O[set].z + z, s: 0.09 * Math.sin(Math.PI * a) + 0.02 });
    }
  }
  // heaven: a cavy rising with halo and wings
  function ascend(id, coat, x, y, z, o = {}) {
    herd.add({ x: O.heaven.x + x, y: O.heaven.y + y, z: O.heaven.z + z, yaw: o.yaw ?? 0, coat, s: o.s || 1, look: [0.2 * Math.sin(T * 1.1 + id), -0.15], tilt: 0.15 * Math.sin(T * 1.7 + id),
      phase: T * 4 + id, blink: o.blink ?? (o.happy ? 1 : blinkAt(T + id)), halo: true, wings: true, flap: T * 14 + id, chew: 0 });
  }

  // ================================================================ sets
  const streetEnv = { fog: ['#d3e3f1', 90, 560], hemi: ['#e2efff', '#8a8a7a', 1.05], sun: ['#fff1dc', 2.9, [14, 30, 18]], fill: ['#e8f0ff', 1.0, [-6, 8, 20]], rim: ['#fff0d8', 0.6, [-10, 12, -20]], sat: 1.12, warm: 0.92, exposure: 1.05 };
  const sets = {
    street: { group: st, env: streetEnv, apply: () => { sky.visible = true; sky.setColors('#3b78d0', '#9cc6ee', '#e8f1f8'); } },
    shop: { group: sp, env: { fog: ['#3d4438', 30, 80], hemi: ['#fff6e6', '#5a4a3a', 1.25], sun: ['#fff3dd', 2.0, [3, 6, 5]], fill: ['#e8f4ff', 0.9, [-4, 3, 6]], rim: ['#fff0d8', 0.5, [-3, 4, -5]], exposure: 1.12, sat: 1.1, warm: 1.0 }, apply: () => { sky.visible = false; } },
    home: { group: hm, env: { fog: ['#40352c', 30, 80], hemi: ['#eef4ff', '#6a5a4a', 1.2], sun: ['#fff0d8', 2.3, [2, 4, -6]], fill: ['#fff4e4', 1.0, [3, 4, 6]], rim: ['#ffffff', 0.5, [-3, 4, -6]], exposure: 1.1, sat: 1.1 }, apply: () => { sky.visible = false; } },
    homeSad: { group: hm, env: { fog: ['#2a2e38', 20, 70], hemi: ['#b8c4d8', '#3a3a44', 0.75], sun: ['#c8d4ff', 1.0, [2, 4, -6]], fill: ['#a8b4d0', 0.5, [3, 4, 6]], rim: ['#9fb4ff', 0.4, [-3, 4, -6]], exposure: 0.92, sat: 0.55, tint: '#d0daff', vig: 0.55 }, apply: () => { sky.visible = false; } },
    heaven: { group: hv, env: { fog: ['#f9c3d6', 22, 110], bg: '#f9c3d6', hemi: ['#fff6f0', '#e8b0c8', 0.8], sun: ['#fff2c8', 1.6, [1, 10, 5]], fill: ['#ffe8f0', 0.55, [-3, 3, 6]], rim: ['#fff4d0', 0.8, [0, 4, -6]], exposure: 0.95, sat: 1.15, warm: 1.04, bloom: 0.25, vig: 0.3 }, apply: () => { sky.visible = true; sky.setColors('#e9799f', '#f9b6cc', '#ffe2dc'); } },
    limbo: { group: lb, env: { fog: ['#14151c', 8, 26], bg: '#14151c', hemi: ['#8090b0', '#101014', 0.3], sun: ['#fff4e0', 3.6, [0.3, 10, 0.8]], fill: ['#c0ccff', 0.25, [2, 2, 6]], rim: ['#9fb4ff', 0.9, [-3, 4, -6]], exposure: 1.05, sat: 0.9, vig: 0.6 }, apply: () => { sky.visible = false; } },
    farm: { group: fm, env: { fog: ['#d6e8f4', 90, 520], hemi: ['#e4f2ff', '#6f8a3a', 1.05], sun: ['#fff3e0', 3.0, [12, 26, 22]], fill: ['#eef6ff', 0.9, [-6, 8, 20]], rim: ['#fff0d8', 0.6, [-10, 12, -20]], sat: 1.14, warm: 0.95 }, apply: () => { sky.visible = true; sky.setColors('#3b78d0', '#9cc6ee', '#e8f1f8'); } },
    farmGold: { group: fm, env: { fog: ['#f0b08a', 70, 460], hemi: ['#ffd2b0', '#5a5a30', 0.85], sun: ['#ffb064', 2.7, [-8, 7, -30]], fill: ['#ffd8b8', 0.8, [6, 6, 20]], rim: ['#ffc080', 1.3, [-10, 6, -24]], sat: 1.15, warm: 1.25, exposure: 1.02 }, apply: () => { sky.visible = true; sky.setColors('#5a6fb5', '#f0a27a', '#ffd08a'); } },
  };

  // ================================================================ shots
  const T_LOOP = camT('loop'), T_OLD = camT('old');
  const shopCavies = (o = {}) => { for (let i = 0; i < 6; i++) { if (o.skip === i) continue; cavy(20 + i, 'shop', -3.1 + (i % 3) * 0.7 + hash(i, 5) * 0.2, -1.45 + Math.floor(i / 3) * 0.6, hash(i, 6) * 6.28, [0, 2, 4, 1, 3, 0][i], { y: 0.82 }); } };
  const farmHerd = (o = {}) => { FARM.forEach((p, i) => { if (o.skip && o.skip(i)) return; const g = sstep(0.2, 0.5, Math.sin(T * 0.4 + i * 1.3)); cavy(40 + i, 'farm', p.x + 0.15 * Math.sin(T * 0.3 + i), p.z, p.yaw + 0.3 * Math.sin(T * 0.2 + i), p.coat, { s: p.s, chew: 0.4 + g * 0.6, look: [0, 0.25 * g] }); }); };
  const pen = (o = {}) => { for (const c of o.cavies || []) cavy(c.id, 'home', c.x, c.z, c.yaw, c.coat, c); };
  const tramAt = (z) => { tram.position.z = z; };

  const shots = {
    open: {
      set: 'street', dof: 0.0014, focus: at('street', 1.1, 0.2, 2.3), shadow: { at: [1, 2.3], size: 10 },
      cam: { pos: at('street', 1.15, 0.38, 4.7), to: at('street', 1.13, 0.36, 4.3), look: at('street', 1.05, 1.15, -24), fov: 40, ease: 'out' },
      act(c) { cavy(1, 'street', 1.1, 2.3, -0.15, PEPA, { look: [0.2, -0.05] }); tramAt(-70 + 9 * c.s); },
    },
    openface: {
      set: 'street', dof: 0.0028, focus: at('street', 1.0, 0.2, 3.15), shadow: { at: [1, 3], size: 6 },
      cam: { pos: at('street', 1.1, 0.33, 4.45), to: at('street', 1.08, 0.32, 4.3), look: at('street', 1.0, 0.2, 3.0), fov: 32 },
      act(c) { cavy(1, 'street', 1.0, 3.0, 0, PEPA, { look: [0, 0], tilt: 0.3 * sstep(0.1, 0.4, c.u), still: true, blink: sstep(0.45, 0.55, c.u) * (1 - sstep(0.6, 0.7, c.u)) }); },
    },
    street: {
      set: 'street', dof: 0.0008, shadow: { at: [5, -2], size: 16 },
      cam: (c) => { const z = -4 + 1.5 * c.s; return { pos: at('street', 4.5, 1.75, z + 5.2), look: at('street', 4.5, 1.5, z - 20), fov: 40 }; },
      focus: (c) => at('street', 5.1, 1.6, -4 + 1.5 * c.s),
      act(c) { const z = -4 + 1.5 * c.s; guy(you, c.t, 'street', 5.1, z, { yaw: 0, walk: 1, expr: 'happy' }); tramAt(-80 + 8 * c.s); },
    },
    shop: {
      set: 'shop', dof: 0.0006, shadow: { at: [0, -1], size: 9 },
      cam: { pos: at('shop', 4.5, 2.9, 3.7), to: at('shop', 4.3, 2.75, 3.4), look: at('shop', 0.3, 0.9, 0.2), fov: 42 },
      act(c) {
        const k = sstep(0, 1, c.u), x = lerp(1.9, 0.1, k), z = lerp(1.6, 0.6, k);
        guy(you, c.t, 'shop', x, z, { face: [-2.2, -1.0], walk: 1 - sstep(0.85, 1, c.u), expr: 'happy' });
        guy(clerk, c.t, 'shop', 2.0, -1.95, { face: [x, z], expr: 'happy' });
        shopCavies();
      },
    },
    pick: {
      set: 'shop', dof: 0.0018, focus: at('shop', -0.95, 1.35, 0.15), shadow: { at: [-1.5, -0.5], size: 5 },
      cam: { pos: at('shop', -2.9, 1.95, -1.75), to: at('shop', -2.8, 1.92, -1.6), look: at('shop', -0.9, 1.3, 0.4), fov: 38 },
      act(c) {
        guy(you, c.t, 'shop', -0.75, 0.5, { face: [-2.2, -1.0], pose: 'hold', expr: 'happy' });
        held(2, you, PEPA, { dy: 0.2 });
        shopCavies({ skip: 0 });
      },
    },
    clerk: {
      set: 'shop', dof: 0.0016, focus: at('shop', 2.0, 1.6, -1.95), shadow: { at: [2, -1.5], size: 5 },
      cam: { pos: at('shop', 1.55, 1.72, 0.2), to: at('shop', 1.6, 1.7, -0.05), look: at('shop', 2.0, 1.55, -1.95), fov: 36, ease: 'out' },
      act(c) { guy(clerk, c.t, 'shop', 2.0, -1.95, { yaw: Math.PI * 0.05, pose: 'wave', wag: true, expr: 'angry', headYaw: 0.22 * Math.sin(c.t * 9) }); },
    },
    law: {
      set: 'street', dof: 0.0003, shadow: { at: [0, -125], size: 30 },
      cam: { pos: at('street', 1.5, 1.2, -100), to: at('street', 1.0, 1.4, -104), look: at('street', 0, 10, -142), fov: 46 },
      act(c) { tramAt(-300); },
    },
    lawclose: {
      set: 'limbo', dof: 0.002, focus: at('limbo', 0, 0.25, 0), shadow: { at: [0, 0], size: 4 },
      cam: { pos: at('limbo', 0.35, 0.6, 1.75), to: at('limbo', 0.25, 0.55, 1.45), look: at('limbo', 0, 0.25, 0), fov: 36, ease: 'out' },
      act(c) { show(cage); cavy(3, 'limbo', 0.05, 0, 0.3, LOLA, { y: 0.12, sad: 1, chew: 0, still: true }); },
    },
    two: {
      set: 'shop', dof: 0.0012, focus: at('shop', 0.2, 1.3, 0.5), shadow: { at: [0, 0.5], size: 6 },
      cam: { pos: at('shop', 0.3, 1.5, 3.3), to: at('shop', 0.28, 1.48, 2.95), look: at('shop', 0.2, 1.15, 0.5), fov: 40 },
      act(c) {
        guy(you, c.t, 'shop', 0.2, 0.5, { yaw: 0, pose: 'hold', expr: 'happy' });
        const m = mid(you);
        held(4, you, PEPA, { at: m.clone().add(V(-0.17, 0, 0)), dy: 0.1, yaw: 0.35 }); held(5, you, LOLA, { at: m.clone().add(V(0.17, 0, 0)), dy: 0.1, yaw: -0.35 });
        guy(clerk, c.t, 'shop', 2.3, -1.95, { face: [0.2, 0.5], pose: 'cheer', expr: 'happy' });
      },
    },
    home: {
      set: 'home', dof: 0.0006, shadow: { at: [0.8, -0.8], size: 8 },
      cam: { pos: at('home', 3.0, 2.3, 3.3), to: at('home', 2.7, 2.15, 3.0), look: at('home', 0.6, 0.6, -1.2), fov: 42 },
      act(c) {
        guy(you, c.t, 'home', 0.3, -2.0, { face: [1.4, -0.9], expr: 'happy', pose: 'hips' });
        pen({ cavies: [{ id: 6, x: 1.15, z: -0.75, yaw: 1.3, coat: PEPA }, { id: 7, x: 1.75, z: -0.85, yaw: -1.6, coat: LOLA }] });
        heartsUp('home', 1.45, -0.8, camT('home'), 3, 0.45);
      },
    },
    years: {
      set: 'home', dof: 0.0012, focus: at('home', -3.1, 1.9, -3.4),
      cam: { pos: at('home', -2.9, 1.95, -1.3), to: at('home', -2.95, 1.95, -1.55), look: at('home', -3.1, 1.95, -3.4), fov: 40 },
      act(c) {
        const r = c.s * 9; clock.m.rotation.z = -r * 6.283; clock.h.rotation.z = -r * 6.283 / 12;
        const k = Math.floor(c.s * 7), f = (c.s * 7) % 1;
        cal.page.material.map = cal.tex[(k + 1) % 40]; cal.flip.material.map = cal.tex[k % 40];
        cal.flip.rotation.x = -f * Math.PI * 0.95; cal.flip.visible = true;
      },
    },
    halo: {
      set: 'heaven', dof: 0.001, focus: (c) => at('heaven', 0, -0.4 + 1.0 * c.s, 0),
      cam: (c) => ({ pos: at('heaven', 0.25, 0.1 + 0.95 * c.s, 2.3), look: at('heaven', 0, -0.25 + 1.0 * c.s, 0), fov: 38 }),
      act(c) { ascend(8, LOLA, 0, -0.5 + 1.0 * c.s, 0, { happy: true }); },
    },
    alone: {
      set: 'homeSad', dof: 0.0018, focus: at('home', 1.4, 0.2, -0.9), shadow: { at: [1.4, -0.9], size: 4 },
      cam: { pos: at('home', 1.55, 0.95, 0.55), to: at('home', 1.5, 0.88, 0.35), look: at('home', 1.4, 0.15, -0.9), fov: 38, ease: 'out' },
      act(c) { pen({ cavies: [{ id: 9, x: 1.4, z: -0.9, yaw: 0.2, coat: PEPA, sad: 1, chew: 0, still: true }] }); },
    },
    alonestamp: {
      set: 'limbo', dof: 0.002, focus: at('limbo', 0, 0.2, 0), shadow: { at: [0, 0], size: 4 },
      cam: { pos: at('limbo', -0.15, 0.42, 1.25), to: at('limbo', -0.12, 0.4, 1.05), look: at('limbo', 0, 0.22, 0), fov: 36 },
      act(c) { cavy(10, 'limbo', 0, 0, -0.2, PEPA, { sad: 1, chew: 0, still: true }); c.shake = 0.01 * sstep(0.15, 0.25, c.s) * (1 - sstep(0.25, 0.6, c.s)); },
    },
    shop2: {
      set: 'shop', dof: 0.0008, shadow: { at: [1.5, -1], size: 7 },
      cam: { pos: at('shop', 4.5, 2.9, 3.7), to: at('shop', 4.3, 2.75, 3.4), look: at('shop', 1.6, 1.0, -1.0), fov: 42 },
      act(c) {
        const k = sstep(0, 0.85, c.u), x = lerp(2.1, 1.4, k), z = lerp(0.5, -0.3, k);
        guy(you, c.t, 'shop', x, z, { face: [2.0, -1.95], walk: 1 - sstep(0.75, 0.9, c.u), expr: 'bored' });
        guy(clerk, c.t, 'shop', 2.0, -1.95, { face: [x, z], expr: 'smirk' }); shopCavies();
      },
    },
    coco: {
      set: 'shop', dof: 0.002, focus: (c) => mid(you), shadow: { at: [1.4, -0.2], size: 4 },
      cam: { pos: at('shop', 1.45, 1.4, 2.05), to: at('shop', 1.45, 1.38, 1.8), look: at('shop', 1.4, 1.2, -0.25), fov: 36 },
      act(c) { guy(you, c.t, 'shop', 1.4, -0.25, { yaw: 0, pose: 'hold', expr: 'happy' }); held(11, you, COCO, { s: 0.82, dy: 0.06, tilt: 0.25 * Math.sin(c.t * 2) }); },
    },
    friends: {
      set: 'home', dof: 0.0016, focus: at('home', 1.45, 0.25, -0.9), shadow: { at: [1.4, -0.9], size: 4 },
      cam: { pos: at('home', 1.52, 1.4, 1.0), to: at('home', 1.48, 1.35, 0.85), look: at('home', 1.42, 0.2, -0.9), fov: 44 },
      act(c) {
        pen({ cavies: [{ id: 12, x: 1.22, z: -0.9, yaw: 1.4, coat: PEPA, chew: 0.2 }, { id: 13, x: 1.62, z: -0.92, yaw: -1.5, coat: COCO, s: 0.85, chew: 0.2 }] });
        heartsUp('home', 1.42, -0.95, camT('friends'), 4, 0.4);
      },
    },
    halo2: {
      set: 'heaven', dof: 0.001, focus: (c) => at('heaven', 0, -0.4 + 1.0 * c.s, 0),
      cam: (c) => ({ pos: at('heaven', -0.3, 0.1 + 0.95 * c.s, 2.3), look: at('heaven', 0, -0.25 + 1.0 * c.s, 0), fov: 38 }),
      act(c) { ascend(14, PEPA, 0, -0.5 + 1.0 * c.s, 0, { happy: true }); },
    },
    alone2: {
      set: 'homeSad', dof: 0.0018, focus: at('home', 1.4, 0.2, -0.9), shadow: { at: [1.4, -0.9], size: 4 },
      cam: { pos: at('home', 1.25, 0.95, 0.55), to: at('home', 1.3, 0.88, 0.35), look: at('home', 1.4, 0.15, -0.9), fov: 38, ease: 'out' },
      act(c) { pen({ cavies: [{ id: 15, x: 1.4, z: -0.9, yaw: -0.2, coat: COCO, s: 0.9, sad: 1, chew: 0, still: true }] }); },
    },
    loop: {
      set: 'shop', dof: 0.001, focus: at('shop', 1.7, 1.3, -1.2), shadow: { at: [1.6, -1.2], size: 5 },
      cam: { pos: at('shop', -1.6, 1.8, 1.1), to: at('shop', -1.45, 1.77, 1.0), look: at('shop', 1.5, 1.3, -1.1), fov: 44 },
      act(c) {
        guy(you, c.t, 'shop', 1.3, -0.35, { face: [2.0, -1.95], pose: 'hold', expr: 'neutral' });
        guy(clerk, c.t, 'shop', 2.0, -1.95, { face: [1.3, -0.35], pose: 'hold', expr: 'happy' });
        const k = sstep(0.2, 0.8, c.u), p = mid(clerk).lerp(mid(you), k); held(16, clerk, 4, { at: p, dy: 0.08 * Math.sin(Math.PI * k) * 3 });
      },
    },
    loop2: {
      set: 'home', dof: 0.0016, focus: at('home', 1.4, 0.25, -0.9), shadow: { at: [1.4, -0.9], size: 4 },
      cam: { pos: at('home', 1.62, 1.4, 1.0), to: at('home', 1.57, 1.35, 0.85), look: at('home', 1.42, 0.2, -0.9), fov: 44 },
      act(c) {
        const pop = sstep(0.05, 0.3, c.u);
        pen({ cavies: [{ id: 17, x: 1.2, z: -0.9, yaw: 1.2, coat: COCO, s: 0.95 }, { id: 18, x: 1.65, z: -0.95, yaw: -1.4, coat: 4, s: 0.01 + 0.99 * pop, squash: 1 - pop }] });
      },
    },
    loop3: {
      set: 'heaven', dof: 0.0006,
      cam: (c) => ({ pos: at('heaven', 0, 0.5 + 0.9 * c.s, 3.0), look: at('heaven', 0, 0.3 + 0.95 * c.s, -0.3), fov: 42 }),
      act(c) { ascend(19, COCO, -0.42, -0.3 + 1.1 * c.s, 0.2, { happy: true }); ascend(20, 4, 0.42, -0.9 + 1.1 * c.s, -0.3, { happy: true }); ascend(21, 1, 0.05, 0.8 + 1.1 * c.s, -1.0, { happy: true }); },
    },
    loopwide: {
      set: 'limbo', dof: 0.0006, shadow: { at: [0, 0], size: 6 },
      cam: { pos: at('limbo', 0, 3.3, 4.4), to: at('limbo', 0, 3.1, 4.0), look: at('limbo', 0, 0.1, -0.1), fov: 42 },
      act(c) {
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * 6.283 + c.t * 1.3;
          cavy(30 + i, 'limbo', Math.cos(a) * 1.25, Math.sin(a) * 1.25, -a + Math.PI, i % 6, { hop: 1, chew: 0, still: true });
        }
      },
    },
    farm: {
      set: 'farm', dof: 0.0004, shadow: { at: [0, -2], size: 22 },
      cam: { pos: at('farm', 2.2, 3.5, 13.8), to: at('farm', 2.0, 3.2, 12.8), look: at('farm', -1.6, 0.8, -3), fov: 42 },
      act(c) { farmHerd(); guy(lady, c.t, 'farm', 0.6, 4.4, { yaw: 0.3, pose: 'wave', expr: 'happy' }); },
    },
    sign: {
      set: 'farm', dof: 0.0012, focus: at('farm', 4.4, 2.0, 5.2), shadow: { at: [4.4, 5], size: 8 },
      cam: { pos: at('farm', 2.0, 2.0, 12.3), to: at('farm', 2.2, 2.0, 11.6), look: at('farm', 4.4, 1.6, 5.2), fov: 46, ease: 'out' },
      act(c) { farmHerd(); },
    },
    herd: {
      set: 'farm', dof: 0.0012, focus: at('farm', 0, 0.2, -0.5), shadow: { at: [0, -1], size: 10 },
      cam: { pos: at('farm', 0.6, 0.5, 2.6), to: at('farm', 0.4, 0.48, 2.2), look: at('farm', -0.6, 0.25, -4), fov: 40 },
      act(c) { farmHerd({ skip: (i) => Math.hypot(FARM[i].x - 0.4, FARM[i].z - 2.2) < 1.5 }); },
    },
    rent: {
      set: 'farm', dof: 0.0012, focus: at('farm', 0.45, 1.3, 5.0), shadow: { at: [0.5, 5], size: 6 },
      cam: { pos: at('farm', 0.45, 1.75, 10.2), to: at('farm', 0.45, 1.7, 9.8), look: at('farm', 0.45, 1.15, 5.0), fov: 38 },
      act(c) {
        guy(lady, c.t, 'farm', -0.05, 5.0, { yaw: Math.PI / 2, pose: 'hold', expr: 'happy' });
        guy(you, c.t, 'farm', 0.95, 5.0, { yaw: -Math.PI / 2, pose: 'hold', expr: 'happy' });
        const k = sstep(0.25, 0.75, c.u), p = mid(lady).lerp(mid(you), k);
        held(22, lady, RENT, { at: p, dy: 0.12 * Math.sin(Math.PI * k), yaw: 0, tag: true });
        farmHerd();
      },
    },
    rentpair: {
      set: 'home', dof: 0.0016, focus: at('home', 1.42, 0.25, -0.9), shadow: { at: [1.4, -0.9], size: 4 },
      cam: { pos: at('home', 1.3, 1.4, 1.0), to: at('home', 1.34, 1.35, 0.85), look: at('home', 1.42, 0.2, -0.9), fov: 44 },
      act(c) {
        pen({ cavies: [{ id: 23, x: 1.2, z: -0.9, yaw: 1.4, coat: OLD, chew: 0.2, look: [0, 0.1] }, { id: 24, x: 1.62, z: -0.9, yaw: -1.5, coat: RENT, chew: 0.2, tag: true }] });
        heartsUp('home', 1.41, -0.95, camT('rentpair'), 4, 0.4);
      },
    },
    old: {
      set: 'home', dof: 0.0014, focus: at('home', 1.4, 0.4, -0.9), shadow: { at: [1.4, -0.9], size: 4 },
      cam: { pos: at('home', 1.5, 0.75, 0.9), to: at('home', 1.48, 0.78, 0.75), look: at('home', 1.35, 0.8, -0.9), fov: 42 },
      act(c) {
        const up = sstep(0.1, 1, c.u);
        herd.add({ x: O.home.x + 1.2, y: 0.02 + 1.4 * up, z: O.home.z - 0.9, yaw: 0.4, coat: OLD, look: [0, -0.2], phase: T * 4, blink: 1, halo: up > 0.02, wings: up > 0.02, flap: T * 14 });
        pen({ cavies: [{ id: 25, x: 1.62, z: -0.9, yaw: -1.0, coat: RENT, tag: true, look: [-0.3, -0.5 * up], chew: 0 }] });
      },
    },
    back: {
      set: 'farm', dof: 0.0008, shadow: { at: [0, 2], size: 10 },
      cam: { pos: at('farm', -0.5, 1.1, 0.2), to: at('farm', -0.42, 1.08, 0.4), look: at('farm', 0.55, 0.95, 4.6), fov: 42 },
      act(c) {
        guy(you, c.t, 'farm', 0.0, 4.7, { yaw: Math.PI, pose: 'wave', expr: 'happy' });
        guy(lady, c.t, 'farm', 1.1, 4.5, { yaw: Math.PI - 0.15, pose: 'hips', expr: 'happy' });
        const k = sstep(0.1, 0.9, c.u), x = lerp(0.35, 0.15, k), z = lerp(4.0, 1.7, k);
        cavy(26, 'farm', x, z, Math.PI + 0.1, RENT, { hop: k > 0 && k < 1 ? 1 : 0, chew: 0, still: true, tag: true });
        farmHerd({ skip: (i) => Math.hypot(FARM[i].x + 0.5, FARM[i].z - 0.2) < 1.1 || (Math.abs(FARM[i].x - 0.25) < 0.5 && FARM[i].z > 1.2) });
      },
    },
    finale: {
      set: 'farmGold', dof: 0.0004, shadow: { at: [0, -2], size: 22 },
      cam: { pos: at('farm', 8.5, 4.6, 15.5), to: at('farm', 7.6, 4.2, 14.2), look: at('farm', -1.5, 1.0, -5), fov: 40 },
      act(c) { farmHerd(); guy(lady, c.t, 'farm', -1.0, 4.6, { yaw: 0.2, pose: 'idle', expr: 'happy' }); guy(you, c.t, 'farm', 0.4, 4.8, { yaw: -0.2, pose: 'idle', expr: 'happy' }); },
    },
    finalface: {
      set: 'farmGold', dof: 0.0028, focus: at('farm', 1.0, 0.22, 1.2), shadow: { at: [1, 1.2], size: 5 },
      cam: { pos: at('farm', 1.1, 0.36, 2.6), to: at('farm', 1.09, 0.35, 2.45), look: at('farm', 1.0, 0.2, 1.2), fov: 34 },
      act(c) { cavy(27, 'farm', 1.0, 1.2, 0, RENT, { tag: true, tilt: 0.35 * sstep(0.2, 0.5, c.u), still: true, look: [0, 0] }); farmHerd({ skip: (i) => Math.hypot(FARM[i].x - 1, FARM[i].z - 1.2) < 0.9 }); },
    },
  };

  return {
    sets, shots, cards: CARDS, css: CSS,
    frame(t) {
      T = t; herd.begin(); hl = [];
      cage.visible = false; cal.flip.visible = false;
      for (const f of flags) SW.wave(f, t);
    },
    after() {
      herd.end();
      const n = Math.min(24, hl.length);
      for (let i = 0; i < n; i++) { const p = hl[i]; heartO.position.set(p.x, p.y, p.z); heartO.rotation.set(0, Math.sin(T * 2 + i) * 0.5, 0); heartO.scale.setScalar(p.s); heartO.updateMatrix(); hearts.setMatrixAt(i, heartO.matrix); }
      hearts.count = n; hearts.instanceMatrix.needsUpdate = true;
    },
  };
}
