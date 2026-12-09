// "El robo de la Mona Lisa" (París, 1911). Sets, cast, shots and cards for videos/monalisa.txt.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import * as K from '../kit.js';
import * as SW from '../swiss.js';
import * as P from '../paris.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const box = (w, h, d, col, x = 0, y = 0, z = 0, th = 0.012, o = {}) => { const m = outline(mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.12), typeof col === 'string' ? toonMat(col) : col, o), th); m.position.set(x, y, z); return m; };

function blinkAt(t) {
  const period = 3.1, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}

// ---------------------------------------------------------------- cast palettes
const SKIN = '#f2efe8', HAND = '#efe2cf', SMOCK = '#d9d3c4';
const suit = (top, top2, hat, o = {}) => ({ skin: SKIN, top, top2, glove: HAND, boot: '#2a2420', outfit: 'suit', tie: o.tie || '#7a2a2a', hatStyle: hat === null ? null : (o.style || 'bowler'), hat, hatTrim: o.trim || '#2a2a2a', hair: hat === null ? o.hair : undefined, mustache: o.mustache });
const shirt = (top, top2, o = {}) => ({ skin: SKIN, top, top2, glove: HAND, boot: '#3a2a1e', outfit: 'shirt', button: o.button || '#e8e0c8', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim || '#3a3028', hair: o.style ? undefined : o.hair, mustache: o.mustache });
const PAL = {
  you: shirt(SMOCK, '#d8d2c2', { style: 'flatcap', hat: '#5a5048', trim: '#463e36', hair: '#2a1e16', mustache: '#2a1e16', button: '#c8c0ae' }),
  worker: shirt(SMOCK, '#d8d2c2', { style: 'flatcap', hat: '#7a7a72', trim: '#5a5a52', mustache: '#6a4a2a' }),
  worker2: shirt(SMOCK, '#d8d2c2', { style: 'flatcap', hat: '#4a5a6a', trim: '#3a4a5a', hair: '#8a6a3a' }),
  plumber: shirt('#3d5f8a', '#2f4b70', { style: 'flatcap', hat: '#2a3a50', trim: '#1e2a3a', hair: '#8a5a2a', mustache: '#8a5a2a' }),
  painter: suit('#6a5440', '#54422f', '#2a2a2a', { tie: '#2a4a7a', mustache: '#3a2a1a' }),
  guard: { skin: SKIN, top: '#2a3550', top2: '#1f2840', glove: HAND, boot: '#1a1a1a', outfit: 'uniform', belt: '#2a2a2a', hatStyle: 'officer', hat: '#2a3550', hatTrim: '#b8322a', mustache: '#4a3a2a' },
  guard2: { skin: SKIN, top: '#2a3550', top2: '#1f2840', glove: HAND, boot: '#1a1a1a', outfit: 'uniform', belt: '#2a2a2a', hatStyle: 'officer', hat: '#2a3550', hatTrim: '#b8322a' },
  gendarme: { skin: SKIN, top: '#1e2440', top2: '#161a30', glove: '#f4f1ea', boot: '#111', outfit: 'uniform', belt: '#f0ece0', hatStyle: 'officer', hat: '#1e2440', hatTrim: '#1e2440', mustache: '#2a2a2a' },
  carab: { skin: SKIN, top: '#15151c', top2: '#0e0e14', glove: '#f4f1ea', boot: '#111', outfit: 'uniform', belt: '#f0ece0', hatStyle: 'officer', hat: '#15151c', hatTrim: '#c0302a', mustache: '#2a2a2a' },
  apollinaire: suit('#3a3a42', '#2a2a32', '#222222', { tie: '#7a2a2a' }),
  picasso: shirt('#3a5a8a', '#2c4a74', { hair: '#4a423a' }),
  detective: suit('#6a5a48', '#54463a', '#3a3028', { tie: '#2a2a2a', mustache: '#2a2a2a' }),
  newsboy: shirt('#c8a24a', '#a8842e', { style: 'flatcap', hat: '#6a5a4a', trim: '#4a3a2a', hair: '#c87a3a' }),
  geri: suit('#7a5a3a', '#5a4028', '#4a3828', { tie: '#2a5a3a', mustache: '#5a4a3a' }),
  poggi: suit('#2a2a30', '#1e1e24', null, { tie: '#8a2a2a', hair: '#9a9a9a', mustache: '#9a9a9a' }),
};
const CROWD = [
  suit('#6a6a70', '#55555c', '#1e1e1e', { mustache: '#3a2a1a' }),
  shirt('#4a6a9a', '#3a5a88', { style: 'flatcap', hat: '#5a5048' }),
  suit('#7a5a3a', '#624830', '#e3c27a', { style: 'straw', trim: '#2a2a2a' }),
  shirt('#e8e2d4', '#d0c8b6', { hair: '#6a4a2a' }),
  suit('#2a3a5a', '#1e2c46', '#5a4030', { tie: '#c8a040' }),
  shirt('#8a4a6a', '#6e3a54', { style: 'straw', hat: '#e8d29a', trim: '#8a3a5a', hair: '#e0b25a' }),
  shirt('#4a7a6a', '#3a6456', { style: 'straw', hat: '#e3c27a', trim: '#2a4a3a', hair: '#3a2a1a' }),
  suit('#3a4a32', '#2e3c28', '#2a2a2a', { mustache: '#5a4a3a' }),
  shirt('#c8a040', '#a8842e', { style: 'flatcap', hat: '#7a7a72', mustache: '#6a4a2a' }),
  suit('#1e1e24', '#141418', '#1e1e1e', { mustache: '#e8e8e8', tie: '#c8c8c8' }),
];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #1e2a5a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 64px/1 'Inter Display';
  box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 22px; font: 900 112px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 11px 0 rgba(0,0,0,.35); }
.sc.title .tt b { color: #ffcf3a; }
.sc.caption b { font: 900 88px/1 'Inter Display'; color: #fff; -webkit-text-stroke: 18px #111; paint-order: stroke fill; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.caption i { display: inline-block; font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 24px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-bottom: 14px; }
.sc.stamp { display: flex; flex-direction: column; align-items: center; border: 16px solid #d8322a; color: #d8322a; border-radius: 30px; padding: 14px 46px 10px; font: 900 150px/1 'Inter Display'; letter-spacing: 4px;
  background: rgba(255,248,236,.88); box-shadow: 0 0 0 6px rgba(255,248,236,.88); }
.sc.stamp small { font: 900 44px/1.1 'Inter Display'; letter-spacing: 6px; margin-top: 4px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 300px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 30px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); }
.sc.big small { display: block; font: 900 86px/1 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 16px #111; paint-order: stroke fill; letter-spacing: 4px; margin-top: 10px; }
.sc.plan { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; transform-origin: 0 50%; }
.sc.plan i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 62px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.plan b { font: 900 112px/1 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.news { width: 780px; box-sizing: border-box; background: #f1ead6; border: 7px solid #111; padding: 22px 30px 30px; box-shadow: 0 16px 0 rgba(0,0,0,.3); font-family: 'DejaVu Serif', Georgia, serif; }
.sc.news .mh { text-align: center; font: 900 74px/1 'DejaVu Serif', serif; letter-spacing: 2px; border-bottom: 5px double #111; padding-bottom: 10px; }
.sc.news .dt { display: flex; justify-content: space-between; font: 700 26px/1.4 'DejaVu Serif', serif; border-bottom: 3px solid #111; padding: 4px 0; }
.sc.news h1 { margin: 14px 0 6px; text-align: center; font: 900 80px/0.98 'Inter Display'; letter-spacing: -2px; }
.sc.news h2 { margin: 0 0 16px; text-align: center; font: italic 700 34px/1.2 'DejaVu Serif', serif; }
.sc.news .row { display: flex; gap: 22px; }
.sc.news .pic { width: 260px; height: 260px; flex: none; background: #8e2b2b; border: 5px solid #111; position: relative; }
.sc.news .pic:before { content: ''; position: absolute; left: 80px; top: 60px; width: 96px; height: 140px; border: 4px dashed #f1ead6; }
.sc.news .pic i { position: absolute; width: 12px; height: 12px; border-radius: 50%; background: #111; box-shadow: 0 0 0 3px #f1ead6; }
.sc.news .col { flex: 1; display: flex; flex-direction: column; gap: 13px; padding-top: 6px; }
.sc.news .col span { height: 12px; background: #6a6a6a; border-radius: 2px; }
`;
const NEWS = `<div class="mh">ÉDITION SPÉCIALE</div><div class="dt"><span>MERCREDI 23 AOÛT 1911</span><span>5 CENTIMES</span></div>
<h1>LA JOCONDE<br>A DISPARU&nbsp;!</h1><h2>Vol incroyable au Musée du Louvre</h2>
<div class="row"><div class="pic"><i style="left:70px;top:50px"></i><i style="left:174px;top:50px"></i><i style="left:70px;top:196px"></i><i style="left:174px;top:196px"></i></div>
<div class="col">${[1, 0.9, 1, 0.7, 1, 0.95, 0.8, 1, 0.6, 1, 0.85, 0.9].map((w) => `<span style="width:${w * 100}%"></span>`).join('')}</div></div>`;

const CARDS = {
  title: { html: `<div class="yr">PARÍS · 1911</div><div class="tt">EL ROBO DE LA<br><b>MONA LISA</b></div>`, cls: 'title', style: 'left:0; top:190px; width:1080px', anim: 'pop' },
  day: { html: `<i>AL DÍA SIGUIENTE</i><br><b>MARTES</b>`, cls: 'caption', style: 'left:70px; top:330px', anim: 'slide' },
  stolen: { html: '¡ROBADA!', cls: 'stamp', style: 'left:0; top:330px; width:1080px; display:flex; justify-content:center', anim: 'slam', rot: -7 , delay: 0.85 },
  news: { html: NEWS, cls: 'news', style: 'left:150px; top:200px', anim: 'drop', rot: -3 },
  years: { html: `<b>+2</b><small>AÑOS EN UN BAÚL</small>`, cls: 'big', style: 'left:0; top:210px; width:1080px', anim: 'pop' , delay: 2.0 },
  arrest: { html: `DETENIDO<small>FLORENCIA · 1913</small>`, cls: 'stamp', style: 'left:0; top:330px; width:1080px; display:flex; justify-content:center', anim: 'slam', rot: 6 , delay: 2.2 },
  famous: { html: `<i>HOY</i><b>LA ESTRELLA<br>DEL LOUVRE</b>`, cls: 'plan', style: 'left:70px; top:230px', anim: 'slide' },
};

// ---------------------------------------------------------------- the story
export async function build(ctx) {
  const { scene, actor, show } = ctx;
  let T = 0;

  const O = { louvre: V(0, 0, 0), stairs: V(0, 0, 1000), paris: V(1000, 0, 0), room: V(0, 0, -1000), hotel: V(-1000, 0, 0), limbo: V(0, 0, -2000) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const W3 = (s, x, y, z) => V(...at(s, x, y, z));
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const sky = K.sky(scene, {});

  // ================================================================ the Mona Lisa (a prop that travels between sets)
  const PW = 0.9, PH = 1.3;
  const texML = P.monaLisaTex(0), texWink = P.monaLisaTex(1), texBack = P.panelBackTex();
  const mona = new THREE.Group(); scene.add(mona);
  const panel = new THREE.Group(); mona.add(panel);
  panel.add(box(PW, PH, 0.03, '#8a6236', 0, 0, 0, 0.006));
  const front = mesh(new THREE.PlaneGeometry(PW, PH), toonMat('#ffffff', { map: texML }), { cast: false }); front.position.z = 0.0165; panel.add(front);
  const back = mesh(new THREE.PlaneGeometry(PW, PH), toonMat('#ffffff', { map: texBack }), { cast: false }); back.position.z = -0.0165; back.rotation.y = Math.PI; panel.add(back);
  const frameG = new THREE.Group(); mona.add(frameG);
  { const b = 0.09, d = 0.08, gold = toonMat('#c9a03a');
    for (const [bw, bh, x, y] of [[PW + 2 * b, b, 0, (PH + b) / 2], [PW + 2 * b, b, 0, -(PH + b) / 2], [b, PH, -(PW + b) / 2, 0], [b, PH, (PW + b) / 2, 0]]) frameG.add(box(bw, bh, d, gold, x, y, 0.01, 0.008));
    const glass = mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ color: '#dfefff', transparent: true, opacity: 0.08, depthWrite: false }), { cast: false }); glass.position.z = 0.04; frameG.add(glass); }
  const WALLP = W3('louvre', 0, 1.75, -4.89);
  // world pose: position, yaw (front faces this way), framed?, pitch (lying flat = -PI/2)
  function monaAt(pos, yaw = 0, o = {}) {
    mona.visible = true; mona.position.copy(pos); mona.rotation.set(o.pitch || 0, yaw, o.roll || 0, 'YXZ');
    frameG.visible = o.frame !== false; panel.position.set(0, 0, 0);
    front.material.map = o.wink > 0.5 ? texWink : texML;
  }
  const monaWall = (o = {}) => monaAt(WALLP, 0, o);

  // ================================================================ the Salon Carré
  const lv = G.louvre;
  {
    const floor = mesh(new THREE.PlaneGeometry(14, 10), toonMat('#ffffff', { map: P.parquetTex([5, 4]) }), { cast: false }); floor.rotation.x = -Math.PI / 2; lv.add(floor);
    const red = toonMat('#ffffff', { map: P.damaskTex('#8e2b2b', '#7c2424', [7, 3]) });
    const wall = (w, d, x, z) => { const m = mesh(new THREE.BoxGeometry(w, 6.6, d), red, { cast: false }); m.position.set(x, 3.3, z); lv.add(m); };
    wall(14.4, 0.2, 0, -5.1); wall(14.4, 0.2, 0, 5.1); wall(0.2, 10.2, -7.1, 0); wall(0.2, 10.2, 7.1, 0);
    const dado = toonMat('#4a2a1a'), gold = toonMat('#c9a03a');
    for (const [w, d, x, z] of [[14, 0.08, 0, -4.98], [14, 0.08, 0, 4.98], [0.08, 10, -6.98, 0], [0.08, 10, 6.98, 0]]) {
      lv.add(box(w, 0.9, d, dado, x, 0.45, z, 0.008, { cast: false }));
      lv.add(box(w, 0.3, d * 2, gold, x, 6.0, z, 0.01, { cast: false }));
    }
    // skylight
    const ceil = mesh(new THREE.PlaneGeometry(14, 10), toonMat('#e8dcc0'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 6.6; lv.add(ceil);
    const glassTex = canvasTex(512, 384, (c, W, H) => { c.fillStyle = '#fff8e6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b8a888'; c.lineWidth = 6; for (let x = 0; x <= W; x += W / 8) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y <= H; y += H / 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } });
    const sk = mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ map: glassTex }), { cast: false }); sk.rotation.x = Math.PI / 2; sk.position.y = 6.58; lv.add(sk);
    // the paintings, hung salon-style
    const hang = (kind, seed, w, h, x, y, z, ry) => { const p = P.painting(kind, seed, w, h); p.position.set(x, y, z); p.rotation.y = ry; lv.add(p); };
    hang('land', 1, 2.6, 1.9, -2.9, 2.15, -4.97, 0); hang('group', 2, 2.4, 1.9, 2.9, 2.15, -4.97, 0);
    hang('portrait', 3, 1.2, 1.5, -3.1, 4.5, -4.97, 0); hang('sea', 4, 2.0, 1.4, 0, 4.4, -4.97, 0); hang('still', 5, 1.4, 1.1, 3.1, 4.5, -4.97, 0);
    hang('group', 6, 3.0, 2.1, -6.95, 2.3, -2.4, Math.PI / 2); hang('portrait', 7, 1.0, 1.3, -6.95, 2.0, 0.6, Math.PI / 2); hang('land', 8, 2.2, 1.5, -6.95, 4.6, -1.0, Math.PI / 2);
    hang('land', 9, 2.6, 1.8, 6.95, 2.3, -2.4, -Math.PI / 2); hang('portrait', 10, 1.1, 1.4, 6.95, 2.1, 0.8, -Math.PI / 2); hang('sea', 11, 2.0, 1.4, 6.95, 2.1, 3.3, -Math.PI / 2); hang('group', 12, 2.6, 1.7, 6.95, 4.6, -0.6, -Math.PI / 2);
    hang('portrait', 13, 1.2, 1.5, -2.5, 2.3, 4.97, Math.PI); hang('land', 14, 2.4, 1.7, 2.6, 2.3, 4.97, Math.PI);
    // a doorway on the left wall
    const dw = mesh(new THREE.PlaneGeometry(2.0, 3.4), new THREE.MeshBasicMaterial({ color: '#2a1a14' }), { cast: false }); dw.position.set(-6.97, 1.7, 3.3); dw.rotation.y = Math.PI / 2; lv.add(dw);
    for (const [w, h, y, z] of [[0.16, 3.5, 1.75, 2.22], [0.16, 3.5, 1.75, 4.38], [0.16, 0.18, 3.5, 3.3]]) lv.add(box(0.12, h, w === 0.16 && h === 0.18 ? 2.3 : w, gold, -6.94, y, z, 0.008, { cast: false }));
    // the four iron hooks that held her
    const iron = toonMat('#26221e');
    for (const [x, y] of [[-0.5, 2.42], [0.5, 2.42], [-0.5, 1.08], [0.5, 1.08]]) {
      const h = new THREE.CylinderGeometry(0.018, 0.018, 0.1, 8); h.rotateX(Math.PI / 2);
      const m = outline(mesh(h, iron), 0.006); m.position.set(x, y, -4.94); lv.add(m);
      const tip = outline(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.06, 8), iron), 0.005); tip.position.set(x, y + 0.03, -4.88); lv.add(tip);
    }
    // a velvet bench
    lv.add(box(2.4, 0.16, 0.7, '#7a1e2a', 0, 0.52, 1.6, 0.012));
    for (const x of [-1.05, 1.05]) for (const z of [1.35, 1.85]) lv.add(box(0.08, 0.44, 0.08, '#c9a03a', x, 0.22, z, 0.006));
    const lamp = new THREE.PointLight('#ffe8c4', 5, 14, 1.4); lamp.position.set(0, 5.2, -1.5); lv.add(lamp);
  }
  const alarmL = new THREE.PointLight('#ff2a1a', 0, 12, 1.2); alarmL.position.set(0, 3.5, -2.0); lv.add(alarmL);
  const easel = P.easel(); easel.position.set(-1.75, 0, -3.3); easel.rotation.y = 0.5; lv.add(easel);

  // ================================================================ service stairwell
  const sw = G.stairs;
  const stairDoor = P.door({ w: 1.05, h: 2.25, color: '#5a4a36' });
  const doorLight = new THREE.PointLight('#fff2d0', 0, 9, 1.2);
  const outside = mesh(new THREE.PlaneGeometry(1.2, 2.3), new THREE.MeshBasicMaterial({ color: '#fff4dc' }), { cast: false });
  {
    const plaster = toonMat('#d9d0bd'), lower = toonMat('#a89a82');
    const floor = mesh(new THREE.PlaneGeometry(3.4, 7), toonMat('#ffffff', { map: P.tileTex('#8a847a', '#7a746a', [4, 8]) }), { cast: false }); floor.rotation.x = -Math.PI / 2; floor.position.z = 1.8; sw.add(floor);
    const wall = (w, h, d, x, y, z, m = plaster) => { const o = mesh(new THREE.BoxGeometry(w, h, d), m, { cast: false }); o.position.set(x, y, z); sw.add(o); };
    wall(3.6, 6, 0.2, 0, 3, -1.7); wall(0.2, 6, 7.4, -1.7, 3, 1.8); wall(0.2, 6, 7.4, 1.7, 3, 1.8); wall(3.6, 6, 0.2, 0, 3, 5.5);
    wall(0.06, 1.0, 7.4, -1.58, 0.5, 1.8, lower); wall(0.06, 1.0, 7.4, 1.58, 0.5, 1.8, lower); wall(3.3, 1.0, 0.02, 0, 0.5, -1.6, lower); // back wainscot 3 cm behind the closed door's face (was coplanar: z-fighting at q 1)
    // stone steps climbing towards +z on the right half
    for (let i = 0; i < 15; i++) sw.add(box(1.4, 0.18 * (i + 1), 0.28, i % 2 ? '#b8b0a2' : '#c2baac', 0.85, 0.09 * (i + 1), 0.4 + i * 0.28, 0.008, { cast: false }));
    const rail = outline(mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.8, 8), toonMat('#3a2a1e')), 0.006); rail.position.set(0.12, 2.15, 2.4); rail.rotation.x = -Math.atan2(0.18, 0.28) + Math.PI / 2; sw.add(rail);
    for (let i = 0; i < 6; i++) { const z = 0.6 + i * 0.7, y = 0.18 * ((z - 0.4) / 0.28 + 1); sw.add(box(0.03, 0.9, 0.03, '#3a2a1e', 0.12, y + 0.45, z, 0.004)); }
    const win = mesh(new THREE.PlaneGeometry(0.8, 1.1), new THREE.MeshBasicMaterial({ color: '#eaf2ff' }), { cast: false }); win.position.set(-1.59, 3.6, 2.2); win.rotation.y = Math.PI / 2; sw.add(win);
    stairDoor.position.set(-0.55, 0, -1.58); sw.add(stairDoor);
    outside.position.set(-0.55, 1.15, -1.75); sw.add(outside);
    doorLight.position.set(-0.55, 1.6, -1.2); sw.add(doorLight);
    const bulb = new THREE.PointLight('#ffe2b0', 2.5, 7, 1.6); bulb.position.set(0, 3.2, 0.6); sw.add(bulb);
  }

  // ================================================================ Paris, 1911
  const pr = G.paris;
  const louvre = P.louvreWing(60);
  const parisFlags = [];
  {
    K.ground(pr, { size: 1400, base: '#a8a296', specks: ['#9c968a', '#b4aea2', '#8e887c'], n: 1200, repeat: 140 });
    K.patch(pr, 12.2, 300, SW.cobbles, { x: 0, z: -90, y: 0.02, repeat: [3, 75], res: [256, 256] });
    for (const sx of [-1, 1]) {
      const walk = mesh(new THREE.BoxGeometry(3.4, 0.16, 300), toonMat('#cfc8b8'), { cast: false }); walk.position.set(sx * 7.8, 0.08, -90); pr.add(walk);
      const kerb = mesh(new THREE.BoxGeometry(0.2, 0.2, 300), toonMat('#9c968a'), { cast: false }); kerb.position.set(sx * 6.1, 0.1, -90); pr.add(kerb);
    }
    louvre.rotation.y = Math.PI / 2; louvre.position.set(-9.5, 0, 0); pr.add(louvre);
    const closed = mesh(new THREE.PlaneGeometry(1.3, 0.8), toonMat('#ffffff', { map: SW.textTex(['FERMÉ', 'LE LUNDI'], { w: 512, h: 316, bg: '#f4ecd8', fg: '#8e1e1e', font: '900 120px "DejaVu Serif", serif', border: 18, borderColor: '#8e1e1e' }) }));
    closed.position.set(-9.3, 2.5, 0); closed.rotation.y = Math.PI / 2; pr.add(outline(closed, 0.008));
    let z = 40, k = 0;
    while (z > -170) { const w = 13 + hash(k, 3) * 6; const h = P.haussmann({ w, floors: 6, seed: k, shop: k % 3 === 1 ? { sign: ['CAFÉ', 'BOULANGERIE', 'TABAC', 'BRASSERIE'][k % 4], color: ['#2a4a3a', '#6a2a2a', '#2a3a5a', '#5a3a1e'][k % 4] } : null }); h.position.set(9.5, 0, z - w / 2); h.rotation.y = -Math.PI / 2; pr.add(h); z -= w + 0.05; k++; }
    z = -30.1; k = 20;
    while (z > -170) { const w = 13 + hash(k, 3) * 6; const h = P.haussmann({ w, floors: 6, seed: k, shop: k % 3 === 1 ? { sign: ['CAFÉ', 'LIBRAIRIE', 'CHAPELIER', 'FLEURS'][k % 4], color: ['#2a4a3a', '#6a2a2a', '#2a3a5a', '#5a3a1e'][k % 4] } : null }); h.position.set(-9.5, 0, z - w / 2); h.rotation.y = Math.PI / 2; pr.add(h); z -= w + 0.05; k++; }
    for (let i = 0; i < 12; i++) for (const sx of [-1, 1]) { const l = P.gasLamp(); l.position.set(sx * 6.6, 0, 26 - i * 14 + (sx > 0 ? 7 : 0)); pr.add(l); }
    for (let i = 0; i < 9; i++) { const t = P.planeTree(i); t.position.set(7.9, 0, 30 - i * 16); pr.add(t); }
    const mc = P.morrisColumn(); mc.position.set(7.4, 0, -9); pr.add(mc);
    const ki = P.kiosk(); ki.position.set(7.6, 0, -22); ki.rotation.y = -Math.PI / 2; pr.add(ki);
    const ef = P.eiffel(260); ef.position.set(30, 0, -720); pr.add(ef);
    K.clouds(pr, 6, { n: 12, y: 120, dist: 500, color: '#ffffff', glow: '#f4ecdc' });
  }

  // ================================================================ the attic room
  const rm = G.room;
  const trk = P.trunk();
  const letter = P.letter();
  const trunkGlow = new THREE.PointLight('#ffcf70', 0, 3, 1.5);
  {
    const floor = mesh(new THREE.PlaneGeometry(5.4, 4.6), toonMat('#ffffff', { map: canvasTex(512, 512, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#7a5434' : '#86603c'; c.fillRect(0, i * h / 12, w, h / 12 - 3); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect((i * 173) % w, i * h / 12, 3, h / 12); } }, { repeat: [2, 2] }) }), { cast: false });
    floor.rotation.x = -Math.PI / 2; rm.add(floor);
    const paper = toonMat('#ffffff', { map: P.wallpaperTex('#b8a47c', '#9e8a62', [4, 2]) });
    const wall = (w, d, x, z) => { const m = mesh(new THREE.BoxGeometry(w, 2.8, d), paper, { cast: false }); m.position.set(x, 1.4, z); rm.add(m); };
    wall(1.6, 0.2, -1.9, -2.3); wall(2.2, 0.2, 1.6, -2.3); wall(0.2, 4.6, -2.7, 0); wall(0.2, 4.6, 2.7, 0); wall(5.4, 0.2, 0, 2.3);
    const lintel = mesh(new THREE.BoxGeometry(1.6, 0.9, 0.2), paper, { cast: false }); lintel.position.set(-0.3, 2.35, -2.3); rm.add(lintel);
    const sill = mesh(new THREE.BoxGeometry(1.6, 1.1, 0.2), paper, { cast: false }); sill.position.set(-0.3, 0.55, -2.3); rm.add(sill);
    const slope = mesh(new THREE.PlaneGeometry(5.4, 2.6), toonMat('#8a7a5e', { side: THREE.DoubleSide }), { cast: false }); slope.position.set(0, 2.75, -1.2); slope.rotation.x = Math.PI / 2 + 0.35; rm.add(slope);
    const ceil = mesh(new THREE.PlaneGeometry(5.4, 2.4), toonMat('#9a8a6e'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.15, 1.1); rm.add(ceil);
    // the night view over the rooftops
    const view = canvasTex(512, 512, (c, W, H) => {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1638'); g.addColorStop(1, '#3a4a7a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff6d8'; for (let i = 0; i < 40; i++) c.fillRect(hash(i, 1) * W, hash(i, 2) * H * 0.5, 2, 2);
      c.beginPath(); c.arc(W * 0.72, H * 0.2, 34, 0, 7); c.fill();
      c.fillStyle = '#1a1e30'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= 10; x++) { c.lineTo(x * W / 10, H * (0.62 + 0.08 * hash(x, 4))); c.lineTo((x + 0.6) * W / 10, H * (0.62 + 0.08 * hash(x, 4))); } c.lineTo(W, H); c.fill();
      c.fillStyle = '#2a2e44'; c.beginPath(); c.moveTo(W * 0.3, H * 0.62); c.lineTo(W * 0.34, H * 0.18); c.lineTo(W * 0.38, H * 0.62); c.fill();
      c.fillStyle = '#ffd890'; for (let i = 0; i < 14; i++) c.fillRect(hash(i, 7) * W, H * (0.72 + hash(i, 8) * 0.2), 8, 10);
    });
    const vw = mesh(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshBasicMaterial({ map: view }), { cast: false }); vw.position.set(-0.3, 1.6, -2.45); rm.add(vw);
    for (const [w, h, x, y] of [[1.6, 0.08, -0.3, 1.1], [1.6, 0.08, -0.3, 2.1], [0.06, 1.0, -0.3, 1.6]]) rm.add(box(w, h, 0.1, '#e8e0cc', x, y, -2.25, 0.006));
    // bed, table, chair, lamp
    rm.add(box(1.0, 0.45, 2.0, '#6a4426', -2.1, 0.22, 0.9, 0.01));
    rm.add(box(0.95, 0.14, 1.9, '#d8d0c0', -2.1, 0.52, 0.9, 0.008));
    rm.add(box(1.0, 0.1, 1.2, '#8a3a3a', -2.1, 0.6, 1.2, 0.008));
    rm.add(box(1.2, 0.06, 0.8, '#7a5434', 1.4, 0.8, -1.4, 0.008));
    for (const x of [0.88, 1.92]) for (const z of [-1.72, -1.08]) rm.add(box(0.06, 0.78, 0.06, '#5a3a22', x, 0.39, z, 0.004));
    rm.add(box(0.5, 0.06, 0.5, '#6a4426', 1.4, 0.48, -0.55, 0.006)); rm.add(box(0.5, 0.6, 0.06, '#6a4426', 1.4, 0.78, -0.32, 0.006));
    const lampB = outline(mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 12), toonMat('#c9a03a')), 0.005); lampB.position.set(1.85, 0.89, -1.6); rm.add(lampB);
    const glass = mesh(new THREE.SphereGeometry(0.09, 14, 10), new THREE.MeshToonMaterial({ color: '#ffe4a0', emissive: '#ffb84a', emissiveIntensity: 0.9 })); glass.scale.y = 1.4; glass.position.set(1.85, 1.05, -1.6); rm.add(outline(glass, 0.005));
    const lamp = new THREE.PointLight('#ffc070', 2.5, 6, 1.4); lamp.position.set(2.05, 1.3, -1.85); rm.add(lamp);
    trk.position.set(-0.35, 0, -0.9); rm.add(trk);
    trunkGlow.position.set(-0.35, 0.95, -0.7); rm.add(trunkGlow);
    letter.position.set(1.3, 0.835, -1.3); letter.rotation.z = 0.12; rm.add(letter);
    const ink = outline(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.07, 10), toonMat('#1a1a2a')), 0.004); ink.position.set(1.7, 0.865, -1.25); rm.add(ink);
  }
  const quill = new THREE.Group();
  { const f = mesh(new THREE.SphereGeometry(0.05, 10, 8), toonMat('#f4f1ea')); f.scale.set(0.35, 2.2, 0.12); f.position.y = 0.12; quill.add(outline(f, 0.004));
    const s = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.24, 6), toonMat('#3a2a1e')); s.position.y = 0.02; quill.add(s); quill.rotation.x = 0.6; scene.add(quill); }

  // ================================================================ a hotel room in Florence, 1913
  const ht = G.hotel;
  const hotelDoor = P.door({ w: 1.05, h: 2.3, color: '#6a3a22' });
  {
    const floor = mesh(new THREE.PlaneGeometry(6.4, 5.4), toonMat('#ffffff', { map: P.tileTex('#c46a3c', '#b45e32', [5, 4]) }), { cast: false }); floor.rotation.x = -Math.PI / 2; ht.add(floor);
    const ochre = toonMat('#e3c58f');
    const wall = (w, d, x, z) => { const m = mesh(new THREE.BoxGeometry(w, 3.3, d), ochre, { cast: false }); m.position.set(x, 1.65, z); ht.add(m); };
    wall(1.8, 0.2, -2.3, -2.7); wall(2.6, 0.2, 1.9, -2.7); wall(0.2, 5.4, -3.2, 0); wall(0.2, 2.1, 3.2, -1.65); wall(0.2, 2.1, 3.2, 1.65); wall(6.4, 0.2, 0, 2.7);
    const over = mesh(new THREE.BoxGeometry(0.2, 1.0, 1.2), ochre, { cast: false }); over.position.set(3.2, 2.8, 0.0); ht.add(over);
    const lintel = mesh(new THREE.BoxGeometry(2.0, 0.6, 0.2), ochre, { cast: false }); lintel.position.set(-0.4, 3.0, -2.7); ht.add(lintel);
    const sill = mesh(new THREE.BoxGeometry(2.0, 0.9, 0.2), ochre, { cast: false }); sill.position.set(-0.4, 0.45, -2.7); ht.add(sill);
    const ceil = mesh(new THREE.PlaneGeometry(6.4, 5.4), toonMat('#f2e6cc'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.3; ht.add(ceil);
    ht.add(box(6.4, 0.12, 0.06, '#8a5a32', 0, 3.2, -2.58, 0.006, { cast: false }));
    // Florence through the window: the Duomo, Giotto's bell tower, terracotta roofs, hills
    const view = canvasTex(1024, 768, (c, W, H) => {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6fa0d8'); g.addColorStop(0.6, '#f2dcb8'); g.addColorStop(1, '#e8c89a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#8aa06a'; c.beginPath(); c.moveTo(0, H * 0.5); c.quadraticCurveTo(W * 0.3, H * 0.36, W * 0.6, H * 0.48); c.quadraticCurveTo(W * 0.85, H * 0.4, W, H * 0.47); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.fillStyle = '#3a5a2a'; for (let i = 0; i < 9; i++) { const x = W * (0.05 + i * 0.11), y = H * (0.47 + 0.03 * hash(i, 2)); c.beginPath(); c.ellipse(x, y, 7, 26, 0, 0, 7); c.fill(); }
      // bell tower
      c.fillStyle = '#efe6d2'; c.fillRect(W * 0.66, H * 0.2, W * 0.06, H * 0.5); c.fillStyle = '#5a7a5a'; for (let y = 0; y < 6; y++) c.fillRect(W * 0.66, H * (0.24 + y * 0.075), W * 0.06, 6); c.fillStyle = '#c86a6a'; c.fillRect(W * 0.675, H * 0.3, W * 0.03, H * 0.04);
      // the dome on its drum
      c.fillStyle = '#efe6d2'; c.fillRect(W * 0.32, H * 0.38, W * 0.26, H * 0.12); c.fillStyle = '#5a7a5a'; c.fillRect(W * 0.32, H * 0.42, W * 0.26, 6);
      c.fillStyle = '#c8562e'; c.beginPath(); c.moveTo(W * 0.32, H * 0.39); c.bezierCurveTo(W * 0.33, H * 0.18, W * 0.42, H * 0.12, W * 0.45, H * 0.12); c.bezierCurveTo(W * 0.48, H * 0.12, W * 0.57, H * 0.18, W * 0.58, H * 0.39); c.fill();
      c.strokeStyle = '#f2ead6'; c.lineWidth = 5; for (const x of [0.37, 0.45, 0.53]) { c.beginPath(); c.moveTo(W * x, H * 0.39); c.quadraticCurveTo(W * (0.45 + (x - 0.45) * 0.4), H * 0.18, W * 0.45, H * 0.13); c.stroke(); }
      c.fillStyle = '#efe6d2'; c.fillRect(W * 0.435, H * 0.07, W * 0.03, H * 0.06); c.fillStyle = '#c9a03a'; c.beginPath(); c.arc(W * 0.45, H * 0.065, 8, 0, 7); c.fill();
      // roofs
      for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const x = W * (i / 12 + 0.04 * (r % 2)), y = H * (0.5 + r * 0.12); c.fillStyle = ['#c8683e', '#b85a32', '#d27a4a', '#a85030'][(i + r) % 4]; c.beginPath(); c.moveTo(x - 10, y + 40); c.lineTo(x + W * 0.05, y); c.lineTo(x + W * 0.1, y + 40); c.fill(); c.fillStyle = ['#efe0c4', '#e6d2ae', '#f2e6cc'][(i + r) % 3]; c.fillRect(x, y + 40, W * 0.08, H * 0.12); c.fillStyle = '#5a4a3a'; c.fillRect(x + 14, y + 60, 14, 22); c.fillRect(x + 46, y + 60, 14, 22); }
    });
    const vw = mesh(new THREE.PlaneGeometry(4.6, 3.4), new THREE.MeshBasicMaterial({ map: view }), { cast: false }); vw.position.set(-0.4, 1.7, -4.2); ht.add(vw);
    for (const [w, h, x, y] of [[2.0, 0.1, -0.4, 0.92], [2.0, 0.1, -0.4, 2.68], [0.1, 1.8, -1.4, 1.8], [0.1, 1.8, 0.6, 1.8], [0.08, 1.8, -0.4, 1.8]]) ht.add(box(w, h, 0.14, '#6a4a2a', x, y, -2.62, 0.006));
    // shutters open outwards
    for (const sx of [-1, 1]) { const s = box(0.5, 1.8, 0.05, '#4f7d52', -0.4 + sx * 1.32, 1.8, -2.55, 0.008); s.rotation.y = sx * 0.4; ht.add(s); }
    // bed, table, chairs
    ht.add(box(1.5, 0.5, 2.2, '#6a3a22', -2.3, 0.25, -1.2, 0.01)); ht.add(box(1.45, 0.16, 2.1, '#f2ece0', -2.3, 0.58, -1.2, 0.008)); ht.add(box(1.5, 1.2, 0.1, '#5a3220', -2.3, 0.6, -2.3, 0.008));
    ht.add(box(1.5, 0.07, 0.9, '#7a4a2a', 0.2, 0.8, -0.9, 0.008));
    for (const x of [-0.48, 0.88]) for (const z of [-1.28, -0.52]) ht.add(box(0.07, 0.78, 0.07, '#5a3220', x, 0.39, z, 0.004));
    hotelDoor.position.set(3.1, 0, 0.0); hotelDoor.rotation.y = -Math.PI / 2; ht.add(hotelDoor);
    const hallway = mesh(new THREE.PlaneGeometry(1.2, 2.4), new THREE.MeshBasicMaterial({ color: '#3a2a20' }), { cast: false }); hallway.position.set(3.35, 1.2, 0); hallway.rotation.y = -Math.PI / 2; ht.add(hallway);
    const tr2 = P.trunk(); tr2.position.set(-2.2, 0, 1.4); tr2.rotation.y = 0.3; ht.add(tr2);
  }

  // ================================================================ police: a mugshot wall and an interrogation desk (dark stage)
  const lb = G.limbo;
  const placard = mesh(new THREE.PlaneGeometry(0.62, 0.34), toonMat('#ffffff', { map: SW.textTex(['G. APOLLINAIRE', 'Nº 1911-82'], { w: 512, h: 280, bg: '#1e1e22', fg: '#f4f1ea', font: '900 64px "DejaVu Sans", sans-serif', border: 14, borderColor: '#f4f1ea' }) }), { cast: false });
  scene.add(placard);
  const paletteProp = new THREE.Group();
  { const d = outline(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 24), toonMat('#d8b07a')), 0.005); d.scale.z = 0.75; paletteProp.add(d);
    ['#d8322a', '#3a6ad8', '#f0c83a', '#2a8a3a', '#f4f1ea'].forEach((col, i) => { const b = mesh(new THREE.SphereGeometry(0.025, 8, 6), toonMat(col)); b.position.set(Math.cos(i * 1.1 + 0.4) * 0.11, 0.012, Math.sin(i * 1.1 + 0.4) * 0.08); b.scale.y = 0.4; paletteProp.add(b); });
    paletteProp.rotation.x = Math.PI / 2; scene.add(paletteProp); }
  const paper = mesh(new THREE.PlaneGeometry(0.42, 0.56), toonMat('#ffffff', { map: canvasTex(256, 340, (c, W, H) => { c.fillStyle = '#f1ead6'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; c.font = '900 34px "DejaVu Serif"'; c.textAlign = 'center'; c.fillText('LE LOUVRE', W / 2, 44); c.font = '900 26px "DejaVu Serif"'; c.fillText('VOL !', W / 2, 80); c.fillStyle = '#666'; for (let i = 0; i < 12; i++) c.fillRect(20, 110 + i * 18, W - 40 - (i % 3) * 30, 7); }) }), { cast: false });
  scene.add(paper);
  {
    const f = mesh(new THREE.CircleGeometry(9, 48), toonMat('#3a3d4a'), { cast: false }); f.rotation.x = -Math.PI / 2; lb.add(f); f.position.x = 6;
    const chart = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#d8d4c8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a2a'; c.fillStyle = '#2a2a2a'; c.font = '700 26px "DejaVu Sans"'; for (let i = 0; i <= 10; i++) { const y = H - i * H / 10; c.lineWidth = i % 2 ? 2 : 5; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); if (i % 2 === 0) c.fillText(`${(1.2 + i * 0.1).toFixed(1)}`, 12, y - 8); } });
    const wall = mesh(new THREE.PlaneGeometry(3.2, 2.6), toonMat('#ffffff', { map: chart }), { cast: false }); wall.position.set(0, 1.3, -1.3); lb.add(wall);
    lb.add(box(1.6, 0.08, 0.9, '#5a3a22', 12, 0.82, -0.6, 0.008)); lb.add(box(1.5, 0.78, 0.8, '#4a3020', 12, 0.39, -0.6, 0.01));
    const lp = outline(mesh(new THREE.ConeGeometry(0.16, 0.18, 16, 1, true), toonMat('#2a5a3a', { side: THREE.DoubleSide })), 0.006); lp.position.set(12.5, 1.25, -0.7); lp.rotation.z = 0.5; lb.add(lp);
    lb.add(box(0.04, 0.4, 0.04, '#c9a03a', 12.55, 1.02, -0.7, 0.004));
    const plate = mesh(new THREE.PlaneGeometry(0.5, 0.12), toonMat('#ffffff', { map: SW.textTex('M. PICASSO', { w: 512, h: 120, bg: '#c9a03a', fg: '#1a1a1a', font: '900 70px "DejaVu Serif", serif' }) })); plate.position.set(12, 0.92, -0.14); plate.rotation.x = -0.4; lb.add(outline(plate, 0.004));
    const spot = new THREE.SpotLight('#fff2d8', 2.5, 8, 0.6, 0.5, 1.2); spot.position.set(12.3, 2.6, 0.6); spot.target.position.set(12.0, 1.2, -1.35); lb.add(spot); lb.add(spot.target);
  }

  // ================================================================ cast
  const mk = (p, seed) => { const c = new Character({ palette: p, seed }); scene.add(c.root); actor(c.root); return c; };
  const you = mk(PAL.you, 3), plumber = mk(PAL.plumber, 5), painter = mk(PAL.painter, 7), guardA = mk(PAL.guard, 9), guardB = mk(PAL.guard2, 11);
  const workA = mk(PAL.worker, 13), workB = mk(PAL.worker2, 15), gendA = mk(PAL.gendarme, 17), gendB = mk(PAL.gendarme, 19), apo = mk(PAL.apollinaire, 21), pic = mk(PAL.picasso, 23);
  const det = mk(PAL.detective, 25), boy = mk(PAL.newsboy, 27), geri = mk(PAL.geri, 29), poggi = mk(PAL.poggi, 31), carA = mk(PAL.carab, 33), carB = mk(PAL.carab, 35);
  const crowd = CROWD.map((p, i) => mk(p, 40 + i * 3));
  // the painting under your smock
  const bulge = box(0.4, 0.5, 0.07, SMOCK, 0, 0.36, 0.215, 0.008); you.torso.add(bulge);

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
  const fwd = (c, d) => V(Math.sin(c.root.rotation.y) * d, 0, Math.cos(c.root.rotation.y) * d);
  // a character holding the painting in front of the chest; front: true = the picture faces the way they face
  function holdMona(c, o = {}) {
    const p = mid(c).add(fwd(c, o.out ?? 0.1)); p.y += o.dy ?? -0.05;
    monaAt(p, c.root.rotation.y + (o.front === false ? Math.PI : 0) + (o.turn || 0), o);
  }
  const talkOn = (u, a, b) => (u > a && u < b ? 0.6 + 0.4 * Math.sin(T * 9) : 0);
  // stair height at depth z (steps start at z = 0.26)
  const stairY = (z) => Math.max(0, Math.min(15, Math.floor((z - 0.26) / 0.28) + 1)) * 0.18;

  // ================================================================ sets
  const louvreEnv = { fog: ['#2a1a14', 18, 60], hemi: ['#fff4e0', '#6a3a2a', 1.15], sun: ['#fff2dc', 2.2, [1, 10, 4]], fill: ['#ffe8cc', 0.8, [0, 3, 8]], rim: ['#fff0d8', 0.5, [-3, 4, -6]], exposure: 1.08, sat: 1.08, warm: 1.06, vig: 0.3 };
  const sets = {
    louvre: { group: lv, env: louvreEnv, apply: () => { sky.visible = false; } },
    louvreGold: { group: lv, env: { ...louvreEnv, hemi: ['#ffe6c0', '#6a3a2a', 1.2], sun: ['#ffe2b0', 2.6, [1, 10, 4]], warm: 1.15, bloom: 0.5, exposure: 1.1 }, apply: () => { sky.visible = false; } },
    stairs: { group: sw, env: { fog: ['#2a2622', 12, 40], hemi: ['#e6ecf4', '#4a4038', 0.95], sun: ['#fff0d8', 1.2, [-2, 8, 3]], fill: ['#e8eef8', 0.6, [2, 3, 6]], rim: ['#fff4e0', 0.4, [0, 4, -6]], exposure: 1.02, sat: 0.95, vig: 0.4 }, apply: () => { sky.visible = false; } },
    paris: { group: pr, env: { fog: ['#dfe4ea', 120, 1400], hemi: ['#e8f0ff', '#8a8478', 1.05], sun: ['#fff0d6', 2.8, [16, 26, 14]], fill: ['#eef4ff', 0.9, [-6, 8, 20]], rim: ['#fff0d8', 0.6, [-10, 12, -20]], exposure: 1.05, sat: 1.05, warm: 1.0 }, apply: () => { sky.visible = true; sky.setColors('#5f92d4', '#bfd6ec', '#f2e6d4'); } },
    room: { group: rm, env: { fog: ['#14182a', 8, 30], hemi: ['#5a6a9a', '#2a2018', 0.55], sun: ['#ffd8a0', 1.0, [3, 5, 1]], fill: ['#ffc890', 0.5, [2, 2, 5]], rim: ['#7f9fff', 0.6, [-2, 3, -6]], exposure: 1.02, sat: 1.05, warm: 1.05, vig: 0.5 }, apply: () => { sky.visible = false; } },
    hotel: { group: ht, env: { fog: ['#3a2a1e', 14, 50], hemi: ['#fff2dc', '#7a5a3a', 1.15], sun: ['#ffe0b0', 2.4, [-2, 6, -8]], fill: ['#fff0dc', 0.9, [3, 4, 6]], rim: ['#ffd8a0', 0.6, [-3, 4, -6]], exposure: 1.08, sat: 1.08, warm: 1.12 }, apply: () => { sky.visible = false; } },
    limbo: { group: lb, env: { fog: ['#14151c', 10, 30], bg: '#14151c', hemi: ['#c8ccd8', '#202024', 0.7], sun: ['#fff4e0', 2.6, [0.4, 10, 1.2]], fill: ['#fff0e0', 0.9, [1, 2, 6]], rim: ['#9fb4ff', 0.9, [-3, 4, -6]], exposure: 1.05, sat: 0.9, vig: 0.55 }, apply: () => { sky.visible = false; } },
  };

  // ================================================================ shots
  const crowdAt = (set, list, t, o = {}) => list.forEach(([x, z, yaw, pose, expr], i) => guy(crowd[(i + (o.off || 0)) % crowd.length], t, set, x, z, { yaw, pose: pose || 'idle', expr: expr || 'neutral', ...(o.each ? o.each(i) : {}) }));
  const shots = {
    open: {
      set: 'louvre', dof: 0.0008, focus: WALLP,
      cam: { pos: at('louvre', 0.4, 1.65, 3.2), to: at('louvre', 0.1, 1.62, 1.4), look: at('louvre', 0, 1.6, -4.9), fov: 40, ease: 'out' },
      act(c) {
        monaWall();
        const x = -4 + 5 * c.u;
        guy(crowd[0], c.t, 'louvre', x, -2.4, { yaw: Math.PI / 2, walk: 1, expr: 'bored', headYaw: -0.3 });
        guy(crowd[5], c.t, 'louvre', x - 1.1, -2.1, { yaw: Math.PI / 2, walk: 1, expr: 'neutral' });
        guy(guardA, c.t, 'louvre', 4.6, -3.2, { face: [0, 0], expr: 'bored', pose: 'hips' });
      },
    },
    openface: {
      set: 'louvre', dof: 0.0016, focus: (c) => W3('louvre', 0.45, 1.6, -4.25),
      cam: { pos: at('louvre', 0.2, 1.75, -1.0), to: at('louvre', 0.2, 1.74, -1.25), look: at('louvre', 0.28, 1.62, -4.6), fov: 44 },
      act(c) { monaWall(); guy(you, c.t, 'louvre', 0.45, -4.25, { yaw: -0.05, expr: 'smirk', look: [-0.1, 0], pose: 'hips' }); },
    },
    smock: {
      set: 'paris', dof: 0.0006,
      cam: { pos: at('paris', 0.5, 1.7, 7.5), to: at('paris', -1.8, 1.9, 5.0), look: at('paris', -9.4, 2.4, 0.2), fov: 40, ease: 'out' },
      act(c) { guy(crowd[9], c.t, 'paris', lerp(-3.5, -1.5, c.u), 3.0, { yaw: Math.PI / 2, walk: 1, expr: 'bored' }); },
    },
    enter: {
      set: 'paris', dof: 0.0008,
      cam: { pos: at('paris', -2.0, 1.7, 9.5), to: at('paris', -2.4, 1.7, 8.8), look: at('paris', -8.4, 1.5, 1.5), fov: 40 },
      act(c) {
        const k = sstep(0, 0.9, c.u);
        louvre.door.leafs[0].rotation.y = 1.3; louvre.door.leafs[1].rotation.y = -1.3;
        guy(you, c.t, 'paris', lerp(-6.2, -8.0, k), lerp(6.5, 1.6, k), { face: [-9.6, 0], walk: 1 - sstep(0.85, 1, c.u), expr: 'smirk' });
        const w = sstep(0, 0.7, c.u);
        if (w < 0.98) guy(workA, c.t, 'paris', lerp(-8.4, -9.4, w), lerp(1.6, 0.2, w), { face: [-9.8, 0], walk: 1, expr: 'neutral' });
        guy(workB, c.t, 'paris', lerp(-7.4, -8.9, w), lerp(3.4, 1.0, w), { face: [-9.8, 0], walk: 1, expr: 'bored' });
      },
    },
    salon: {
      set: 'louvre', dof: 0.0006,
      cam: { pos: at('louvre', 2.8, 2.3, 3.6), to: at('louvre', 2.6, 2.25, 3.2), look: at('louvre', -1.2, 1.4, -2.4), fov: 46 },
      act(c) { monaWall(); const k = sstep(0, 0.95, c.u); guy(you, c.t, 'louvre', lerp(-2.2, -0.5, k), lerp(-0.8, -3.6, k), { face: [0, -4.9], walk: 1 - sstep(0.85, 1, c.u), expr: 'smirk', headYaw: 0.4 * Math.sin(c.t * 3) }); },
    },
    lift: {
      set: 'louvre', dof: 0.0014, focus: WALLP,
      cam: { pos: at('louvre', 3.3, 1.8, -2.6), to: at('louvre', 3.1, 1.78, -2.7), look: at('louvre', -0.2, 1.45, -4.2), fov: 46 },
      act(c) {
        guy(you, c.t, 'louvre', 0, -4.05, { yaw: Math.PI, pose: 'hold', expr: 'smirk', headYaw: -0.8 * sstep(0.6, 0.8, c.u) });
        const k = sstep(0.15, 0.6, c.u), held = mid(you).add(V(0, -0.1, -0.14));
        monaAt(WALLP.clone().lerp(held, k), 0);
        mona.position.y += 0.12 * Math.sin(Math.PI * k);
      },
    },
    stairs: {
      set: 'stairs', dof: 0.0016, focus: (c) => mid(you),
      cam: { pos: at('stairs', -1.4, 1.75, 3.2), to: at('stairs', -1.3, 1.72, 2.95), look: at('stairs', 0.2, 1.25, -0.2), fov: 42 },
      act(c) {
        guy(you, c.t, 'stairs', 0.2, -0.2, { face: [-0.9, 1.9], pose: 'hold', expr: 'smirk' });
        holdMona(you, { dy: -0.32, out: 0.16 });
        const k1 = sstep(0.2, 0.5, c.u), k2 = sstep(0.5, 0.85, c.u);
        frameG.position.set(0, 0.55 * k1 - 0.2 * k2, 0.15 * k1);
        frameG.rotation.z = 0.5 * k2;
        if (k2 > 0) { const wpos = W3('stairs', -1.35, 0.55, 0.3); mona.updateMatrixWorld(); const inv = mona.matrixWorld.clone().invert(); const lp = wpos.applyMatrix4(inv); frameG.position.lerp(lp, k2); }
      },
    },
    hide: {
      set: 'stairs', dof: 0.002, focus: (c) => mid(you),
      cam: { pos: at('stairs', -0.95, 1.7, 2.9), to: at('stairs', -0.9, 1.68, 2.7), look: at('stairs', 0.15, 1.3, -0.25), fov: 40 },
      act(c) {
        const k = sstep(0.15, 0.5, c.u), hid = c.u > 0.5;
        guy(you, c.t, 'stairs', 0.15, -0.25, { face: [-0.5, 1.6], pose: hid ? 'idle' : 'hold', expr: hid ? 'smirk' : 'neutral', headYaw: hid ? 0.5 * Math.sin(c.t * 4) : 0, mouth: hid ? 0.15 : 0 });
        if (!hid) { holdMona(you, { dy: -0.32 - 0.1 * k, out: 0.16 - 0.14 * k, frame: false }); }
        bulge.visible = hid;
      },
    },
    door: {
      set: 'stairs', dof: 0.0012,
      cam: { pos: at('stairs', 0.9, 2.5, 2.6), to: at('stairs', 0.85, 2.45, 2.35), look: at('stairs', -0.45, 1.3, -1.2), fov: 42 },
      act(c) {
        bulge.visible = true;
        const k = sstep(0.55, 0.72, c.u);
        guy(you, c.t, 'stairs', -0.35, -0.95, { yaw: lerp(Math.PI - 0.15, 0.34, k), from: 'point', pose: 'shrug', k, expr: c.u > 0.55 ? 'shock' : 'neutral' });
        stairDoor.leaf.rotation.y = c.u < 0.55 ? 0.02 * Math.sin(c.t * 40) : 0;
      },
    },
    plumber: {
      set: 'stairs', dof: 0.001,
      cam: { pos: at('stairs', -1.5, 1.95, -1.4), to: at('stairs', -1.45, 1.93, -1.25), look: at('stairs', 0.8, 1.75, 1.5), fov: 46 },
      act(c) {
        const k = sstep(0, 0.8, c.u), z = lerp(2.6, 0.9, k);
        guy(plumber, c.t, 'stairs', 0.8, z, { y: stairY(z), yaw: Math.PI, walk: 1 - sstep(0.75, 0.85, c.u), pose: c.u > 0.8 ? 'wave' : 'idle', expr: 'happy', talk: talkOn(c.u, 0.75, 1) });
      },
    },
    plumberopen: {
      set: 'stairs', dof: 0.0008,
      cam: { pos: at('stairs', 0.95, 2.55, 3.0), to: at('stairs', 0.9, 2.5, 2.75), look: at('stairs', -0.35, 1.3, -1.2), fov: 42 },
      act(c) {
        bulge.visible = true;
        const k = sstep(0.1, 0.55, c.u);
        stairDoor.leaf.rotation.y = -1.7 * k;
        doorLight.intensity = 3 * k;
        guy(plumber, c.t, 'stairs', 0.15, -1.15, { face: [-0.3, -1.6], pose: 'point', expr: 'happy', headYaw: 0.6 });
        guy(you, c.t, 'stairs', -0.5, -0.5, { face: [-0.55, -1.8], expr: 'happy', walk: sstep(0.6, 0.7, c.u) });
        c.flash = 0.08 * sstep(0.2, 0.5, c.u) * (1 - sstep(0.5, 0.9, c.u));
      },
    },
    street: {
      set: 'paris', dof: 0.0006,
      cam: { pos: at('paris', -4.6, 1.8, 14), to: at('paris', -4.8, 1.8, 13.4), look: at('paris', -7.4, 1.25, 4), fov: 40 },
      act(c) {
        bulge.visible = true;
        guy(you, c.t, 'paris', -7.6, lerp(2.0, 6.5, c.u), { yaw: 0, walk: 1, expr: 'smirk', headYaw: 0.3 * Math.sin(c.t * 2.5) });
        guy(crowd[2], c.t, 'paris', 7.6, lerp(10, 4, c.u), { yaw: Math.PI, walk: 1, expr: 'neutral' });
        guy(crowd[8], c.t, 'paris', 8.0, lerp(2, 8, c.u), { yaw: 0, walk: 1, expr: 'bored' });
      },
    },
    streetface: {
      set: 'paris', dof: 0.002, focus: (c) => W3('paris', -7.2, 1.5, 6.0 + 1.4 * c.u),
      cam: (c) => ({ pos: at('paris', -6.7, 1.8, 9.4 + 1.4 * c.u), look: at('paris', -7.2, 1.45, 6.0 + 1.4 * c.u), fov: 40 }),
      act(c) {
        bulge.visible = true;
        guy(you, c.t, 'paris', -7.2, 6.0 + 1.4 * c.u, { yaw: 0, walk: 1, expr: 'smirk', mouth: 0.15 + 0.05 * Math.sin(c.t * 6), look: [0.2, 0] });
        guy(gendA, c.t, 'paris', -7.9, lerp(9.0, 3.0, c.u), { yaw: Math.PI, walk: 1, expr: 'bored', headYaw: 0.4 });
      },
    },
    nextday: {
      set: 'louvre', dof: 0.0008, focus: WALLP,
      cam: { pos: at('louvre', -0.45, 1.8, 0.8), to: at('louvre', -0.45, 1.8, 0.4), look: at('louvre', -0.3, 1.7, -4.9), fov: 46 },
      act(c) { easel.visible = true; guy(painter, c.t, 'louvre', -0.95, -4.0, { face: [0, -4.2], pose: c.u > 0.4 ? 'point' : 'idle', expr: c.u > 0.4 ? 'shock' : 'neutral', headYaw: c.u > 0.45 ? -0.9 : -0.3 }); },
    },
    guards: {
      set: 'louvre', dof: 0.0008,
      cam: { pos: at('louvre', 0, 1.9, 1.6), to: at('louvre', 0, 1.88, 1.3), look: at('louvre', 0, 1.7, -4.6), fov: 48 },
      act(c) {
        guy(guardA, c.t, 'louvre', -0.62, -3.0, { face: [0.1, 0], pose: 'shrug', expr: 'bored', talk: talkOn(c.u, 0.1, 0.6) });
        guy(guardB, c.t, 'louvre', 0.62, -3.0, { face: [-0.3, 0], pose: 'hips', expr: 'smirk' });
      },
    },
    alarm: {
      set: 'louvre', dof: 0.0008,
      cam: { pos: at('louvre', 0, 1.88, 1.6), to: at('louvre', 0, 1.86, 1.25), look: at('louvre', 0, 1.65, -4.6), fov: 48 },
      act(c) {
        // "Pero no." ... then "¡La han robado!": the alarm goes off
        const on = c.u > 0.38;
        alarmL.intensity = on ? 10 * (0.5 + 0.5 * Math.sin(c.t * 14)) : 0;
        guy(guardA, c.t, 'louvre', -0.62, -3.0, { yaw: 0.2, pose: on ? 'flail' : 'shrug', expr: on ? 'shock' : 'bored' });
        guy(guardB, c.t, 'louvre', 0.62, -3.0, { yaw: -0.2, pose: on ? 'facepalm' : 'hips', expr: on ? 'shock' : 'smirk' });
        c.shake = on ? 0.01 : 0;
      },
    },
    papers: {
      set: 'paris', dof: 0.0016, focus: (c) => W3('paris', 6.6, 1.5, -21.0),
      cam: { pos: at('paris', 3.6, 1.9, -17.4), to: at('paris', 3.8, 1.9, -17.8), look: at('paris', 6.6, 1.9, -21.4), fov: 42 },
      act(c) {
        guy(boy, c.t, 'paris', 6.3, -20.6, { face: [4.0, -18], pose: 'wave', expr: 'happy', talk: 1, mouth: 0.4 + 0.3 * Math.sin(c.t * 10) });
        const [hr] = hands(boy); paper.visible = true; paper.position.copy(hr).add(V(0, 0.2, 0)); paper.rotation.set(0, boy.root.rotation.y, 0.2 * Math.sin(c.t * 11));
        guy(crowd[3], c.t, 'paris', 5.0, -22.6, { face: [6.3, -20.6], expr: 'shock', pose: 'hold' });
      },
    },
    suspects: {
      set: 'limbo', dof: 0.0012,
      cam: { pos: at('limbo', 0, 1.4, 3.3), to: at('limbo', 0, 1.4, 3.0), look: at('limbo', 0, 1.1, -0.6), fov: 44 },
      act(c) {
        guy(apo, c.t, 'limbo', 0, -0.6, { yaw: 0, pose: 'hold', expr: 'bored', look: [0, 0] });
        const m = mid(apo); placard.visible = true; placard.position.copy(m).add(V(0, -0.05, 0.12)); placard.rotation.set(0, 0, 0);
        guy(gendA, c.t, 'limbo', -0.5, -1.2, { face: [0, -0.6], expr: 'angry', pose: 'hips' });
        guy(gendB, c.t, 'limbo', 0.5, -1.2, { face: [0, -0.6], expr: 'angry' });
        c.flash = 0.9 * Math.exp(-Math.max(0, c.s - 0.5) * 6) * (c.s > 0.5 ? 1 : 0);
      },
    },
    picasso: {
      set: 'limbo', dof: 0.0012,
      cam: { pos: at('limbo', 11.75, 1.9, 2.9), to: at('limbo', 11.78, 1.88, 2.6), look: at('limbo', 12.0, 1.3, -1.3), fov: 44 },
      act(c) {
        guy(pic, c.t, 'limbo', 12.0, -1.35, { yaw: 0, pose: 'shrug', expr: 'shock' });
        const [, hl] = hands(pic); paletteProp.visible = true; paletteProp.position.copy(hl).add(V(0, 0.02, 0)); paletteProp.rotation.set(Math.PI / 2 - 0.3, 0, pic.root.rotation.y);
        guy(det, c.t, 'limbo', 12.55, 0.9, { face: [12.0, -1.35], pose: 'point', expr: 'angry', talk: 1, mouth: 0.3 + 0.3 * Math.sin(c.t * 9) });
      },
    },
    queue: {
      set: 'paris', dof: 0.0004,
      cam: { pos: at('paris', 1.5, 3.4, 22), to: at('paris', 0.8, 3.2, 20.5), look: at('paris', -7.4, 1.2, 5), fov: 40 },
      act(c) {
        louvre.door.leafs[0].rotation.y = 1.3; louvre.door.leafs[1].rotation.y = -1.3;
        const L = []; for (let i = 0; i < 10; i++) L.push([-7.3 + 0.25 * Math.sin(i * 2.1), 1.6 + i * 1.25, Math.PI + 0.15 * Math.sin(i * 1.7), i % 3 === 0 ? 'hips' : 'idle', i % 4 === 1 ? 'bored' : 'neutral']);
        crowdAt('paris', L, c.t, { each: (i) => ({ headYaw: 0.3 * Math.sin(c.t * 0.8 + i) }) });
      },
    },
    wall: {
      set: 'louvre', dof: 0.0008,
      cam: { pos: at('louvre', 0, 4.0, 2.6), to: at('louvre', 0, 3.9, 2.2), look: at('louvre', 0, 1.6, -4.9), fov: 42 },
      act(c) {
        const L = [[-0.8, -1.8], [0.05, -1.9], [0.85, -1.75], [-1.25, -0.9], [-0.4, -0.95], [0.45, -0.85], [1.25, -1.0], [-0.8, -0.1], [0.75, -0.05]].map(([x, z], i) => [x, z, Math.PI + 0.12 * x, i === 1 ? 'point' : i % 3 === 0 ? 'hips' : 'idle', 'shock']);
        crowdAt('louvre', L, c.t, { each: (i) => ({ headPitch: -0.08, headYaw: i === 2 ? 0 : 0.25 * Math.sin(c.t + i) }) });
      },
    },
    room: {
      set: 'room', dof: 0.0012,
      cam: { pos: at('room', 1.85, 2.0, 2.15), to: at('room', 1.78, 1.96, 1.95), look: at('room', -0.1, 1.0, -0.7), fov: 46 },
      act(c) { guy(you, c.t, 'room', 0.35, -0.2, { face: [1.5, 1.8], expr: 'smirk', headYaw: -0.5 + 0.4 * Math.sin(c.t * 2) }); },
    },
    trunk: {
      set: 'room', dof: 0.0024, focus: W3('room', -0.35, 0.25, -0.9),
      cam: { pos: at('room', -0.3, 2.15, 0.45), to: at('room', -0.32, 2.05, 0.3), look: at('room', -0.35, 0.1, -0.95), fov: 42 },
      act(c) {
        const k1 = sstep(0.05, 0.35, c.u), k2 = sstep(0.35, 0.6, c.u);
        trk.lid.rotation.x = -1.9 * k1;
        trk.fb.position.set(0, 0.22 + 0.42 * k2, -0.45 * k2); trk.fb.rotation.x = -1.35 * k2;
        monaAt(W3('room', -0.35, 0.085, -0.9), 0, { pitch: -Math.PI / 2, frame: false }); mona.rotation.set(-Math.PI / 2, 0, Math.PI / 2, 'XYZ');
        trunkGlow.intensity = 2.2 * k2;
        c.flash = 0.15 * k2;
      },
    },
    letter: {
      set: 'room', dof: 0.0014, focus: (c) => W3('room', 1.3, 1.1, -1.0),
      cam: { pos: at('room', -0.35, 1.55, -2.0), to: at('room', -0.3, 1.53, -1.88), look: at('room', 1.35, 1.3, -0.75), fov: 58 },
      act(c) {
        guy(you, c.t, 'room', 1.35, -0.62, { yaw: Math.PI, pose: 'hold', expr: 'smirk', headPitch: 0.25 });
        const [hr] = hands(you); quill.visible = true; quill.rotation.set(0.6, 0, 0); quill.position.copy(hr).add(V(0.03 * Math.sin(c.t * 9), 0.02, 0));
        letter.write(0);
      },
    },
    sign: {
      set: 'room', dof: 0.003, focus: W3('room', 1.3, 0.84, -1.3),
      cam: { pos: at('room', 1.28, 1.52, -0.95), to: at('room', 1.29, 1.45, -1.02), look: at('room', 1.3, 0.84, -1.32), fov: 38 },
      act(c) {
        const k = sstep(0.25, 0.8, c.u); letter.write(k);
        quill.visible = true; quill.rotation.set(-0.55, 0, -0.6); quill.position.copy(W3('room', 1.12 + 0.3 * k, 0.86 + 0.01 * Math.sin(c.t * 18), -1.18 + 0.03 * Math.sin(c.t * 9)));
      },
    },
    hotel: {
      set: 'hotel', dof: 0.0008,
      cam: { pos: at('hotel', -2.9, 1.95, 0.25), to: at('hotel', -2.8, 1.93, 0.22), look: at('hotel', 1.5, 1.3, 0.0), fov: 50 },
      act(c) {
        const k = sstep(0.05, 0.3, c.u), w = sstep(0.15, 0.85, c.u);
        hotelDoor.leaf.rotation.y = 1.5 * k;
        guy(geri, c.t, 'hotel', lerp(3.0, 1.1, w), lerp(0.1, 0.45, w), { face: [-1.2, 0.7], walk: 1 - sstep(0.75, 0.85, c.u), expr: 'happy' });
        guy(poggi, c.t, 'hotel', lerp(3.6, 1.75, w), lerp(-0.1, -0.4, w), { face: [-1.2, 0.7], walk: 1 - sstep(0.8, 0.9, c.u), expr: 'neutral' });
        guy(you, c.t, 'hotel', -1.2, 0.7, { face: [1.1, 0.2], pose: c.u > 0.4 ? 'open' : 'idle', expr: 'happy', talk: talkOn(c.u, 0.45, 0.9) });
      },
    },
    check: {
      set: 'hotel', dof: 0.0014, focus: (c) => mona.position,
      cam: { pos: at('hotel', 0.35, 1.75, 2.5), to: at('hotel', 0.35, 1.74, 2.3), look: at('hotel', 0.4, 1.2, 0.1), fov: 54 },
      act(c) {
        guy(poggi, c.t, 'hotel', 0.3, 0.1, { yaw: 0, pose: 'hold', expr: c.u > 0.6 ? 'shock' : 'neutral', headPitch: 0.25 });
        holdMona(poggi, { frame: false, dy: -0.12, out: 0.14 });
        guy(geri, c.t, 'hotel', 0.78, -0.4, { face: [0.3, 0.55], expr: c.u > 0.6 ? 'shock' : 'neutral', pose: 'hips', headPitch: 0.2 });
      },
    },
    checkclose: {
      set: 'hotel', dof: 0.003, focus: (c) => mona.position,
      cam: (c) => ({ pos: mona.position.clone().add(V(0.06, 0.1, 1.55 - 0.25 * c.u)), look: mona.position.clone().add(V(0, 0.02, 0)), fov: 38 }),
      act(c) {
        guy(poggi, c.t, 'hotel', 0.3, 0.1, { yaw: 0, pose: 'hold', expr: 'shock', headPitch: 0.1 });
        holdMona(poggi, { frame: false, dy: -0.12, out: 0.14, turn: Math.PI });
      },
    },
    arrest: {
      set: 'hotel', dof: 0.0008,
      cam: { pos: at('hotel', -2.9, 1.95, 0.25), to: at('hotel', -2.75, 1.92, 0.22), look: at('hotel', 1.5, 1.3, 0.0), fov: 50 },
      act(c) {
        // knocks on "llama", the door bursts open on "puerta"
        const k = sstep(0.69, 0.74, c.u), w = sstep(0.7, 0.97, c.u), knocking = c.u > 0.5 && c.u < 0.69;
        hotelDoor.leaf.rotation.y = 1.7 * k + (knocking ? 0.015 * Math.sin(c.t * 45) : 0);
        guy(carA, c.t, 'hotel', lerp(3.9, 1.0, w), lerp(0.1, 0.4, w), { face: [-1.2, 0.7], walk: w > 0 && w < 0.97 ? 1 : 0, pose: w > 0.9 ? 'point' : 'idle', expr: 'angry' });
        guy(carB, c.t, 'hotel', lerp(4.6, 1.7, w), lerp(-0.1, -0.45, w), { face: [-1.2, 0.7], walk: w > 0 && w < 0.97 ? 1 : 0, expr: 'angry' });
        guy(you, c.t, 'hotel', -1.2, 0.7, { face: [1.1, 0.0], pose: c.u > 0.72 ? 'cheer' : c.u > 0.5 ? 'idle' : 'hips', expr: c.u > 0.5 ? 'shock' : 'happy' });
        c.shake = 0.03 * sstep(0.69, 0.71, c.u) * (1 - sstep(0.72, 0.9, c.u));
      },
    },
    return: {
      set: 'louvre', dof: 0.0008, focus: WALLP,
      cam: { pos: at('louvre', 0, 2.1, 1.3), to: at('louvre', 0, 2.06, 1.0), look: at('louvre', 0, 1.6, -4.6), fov: 46 },
      act(c) {
        guy(guardA, c.t, 'louvre', 0.1, -4.05, { yaw: Math.PI, pose: 'hold', expr: 'happy' });
        const k = sstep(0.1, 0.6, c.u), held = mid(guardA).add(V(0, -0.1, -0.14));
        monaAt(held.lerp(WALLP, k), 0);
        guy(guardB, c.t, 'louvre', 0.7, -3.55, { face: [0.4, 0], pose: c.u > 0.6 ? 'cheer' : 'idle', expr: 'happy' });
        guy(painter, c.t, 'louvre', -0.68, -3.5, { face: [-0.4, 0], pose: c.u > 0.6 ? 'cheer' : 'idle', expr: 'happy' });
      },
    },
    finale: {
      set: 'louvreGold', dof: 0.0005,
      cam: { pos: at('louvre', 0, 3.0, 0.6), to: at('louvre', 0.4, 4.4, 4.4), look: at('louvre', 0, 1.8, -4.9), fov: 42, ease: 'io' },
      act(c) {
        monaWall();
        const L = []; for (let i = 0; i < 10; i++) { const row = Math.floor(i / 4), x = -1.8 + (i % 4) * 1.2 + (row % 2) * 0.6, z = -3.0 + row * 0.9; L.push([x, z, Math.PI + 0.1 * x, i % 4 === 1 ? 'point' : i % 3 === 0 ? 'cheer' : 'idle', 'happy']); }
        crowdAt('louvre', L, c.t, { each: (i) => ({ headPitch: -0.1, headYaw: 0.2 * Math.sin(c.t * 1.3 + i) }) });
        guy(guardA, c.t, 'louvre', -1.4, -4.3, { face: [0, 0], expr: 'happy', pose: 'hips' });
      },
    },
    finalface: {
      set: 'louvreGold', dof: 0.0016, focus: WALLP,
      cam: { pos: at('louvre', 0, 1.92, -3.3), to: at('louvre', 0, 1.92, -3.55), look: at('louvre', 0, 1.9, -4.9), fov: 34 },
      act(c) { monaWall({ wink: c.u > 0.55 && c.u < 0.85 ? 1 : 0 }); },
    },
  };

  return {
    sets, shots, cards: CARDS, css: CSS,
    frame(t) {
      T = t;
      mona.visible = false; frameG.visible = true; frameG.position.set(0, 0, 0); frameG.rotation.set(0, 0, 0);
      bulge.visible = false; easel.visible = false; placard.visible = false; paletteProp.visible = false; paper.visible = false; quill.visible = false;
      louvre.door.leafs[0].rotation.y = 0; louvre.door.leafs[1].rotation.y = 0;
      stairDoor.leaf.rotation.y = 0; doorLight.intensity = 0; hotelDoor.leaf.rotation.y = 0; alarmL.intensity = 0; trunkGlow.intensity = 0;
      trk.lid.rotation.x = 0; trk.fb.position.set(0, 0.22, 0); trk.fb.rotation.z = 0;
    },
  };
}
