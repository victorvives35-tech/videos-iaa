// "El tiburón que no funcionaba" (Martha's Vineyard, 1974; el estreno, verano de 1975). Sets, cast, shots and cards for
// videos/bruce.txt. The young director's mechanical shark sinks on its first sea test, rusts, bursts its hoses and runs
// aground; the shoot overruns from 55 to 159 days; so he decides to hide the shark... and the film is scarier for it.
// The film itself is never shown: only the shoot, the crew, the island, the audience and the beaches of that summer.
// Sets: the open sea off the island (the barge with the shark on its arm, the camera boat), under the sea, the shark
// workshop, the freshwater test tank in California, the production office, a Hollywood office, the hotel room at night,
// a cinema (the auditorium and the street with the queue), and a beach in the summer of 1975.
import * as THREE from 'three';
import { Character } from '../character.js';
import * as K from '../kit.js';
import * as P from '../paris.js';
import * as F from '../fruita.js';
import * as WR from '../war.js';
import * as A from '../alaska.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const box = F.box;
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, 24), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });

function blinkAt(t) {
  const period = 3.1, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}

// ---------------------------------------------------------------- cast palettes
const SK = '#f2efe8', HAND = '#f0e2cf';
const shirt = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#2a2420', outfit: 'shirt', button: o.button || '#efe8dc', hair: o.hair, mop: o.mop,
  mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, blush: o.blush || '#e8a0a0',
  hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard });
const suit = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: '#2a2420', outfit: 'suit', tie: o.tie || '#7a2a2a', hair: o.hair, mop: o.mop, mustache: o.mustache, glasses: o.glasses, blush: '#e8a0a0' });
const hoodie = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: null, glasses: o.glasses, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090', mustache: o.mustache, shortBeard: o.shortBeard });
const PAL = {
  // the director: 27, a short dark beard, big glasses, a baseball cap
  steven: shirt('#4a7aa8', '#3a6288', { mop: '#3a2a1e', shortBeard: '#3a2a1e', glasses: '#2a2a2a', style: 'cap', hat: '#2a3a5a', trim: '#1e2a44', button: '#e8e0d0' }),
  older: shirt('#3a3a44', '#2a2a32', { mop: '#9a948a', shortBeard: '#b8b4ac', glasses: '#2a2a2a', button: '#d8d8d8' }),
  lawyer: suit('#3a3a48', '#2a2a36', { mop: '#2a2420', glasses: '#2a2a2a', tie: '#c8322a' }),
  exec1: suit('#6a5a48', '#54463a', { hair: '#8a8a8a', tie: '#d8a83a' }),
  exec2: suit('#2a4a6a', '#1e3a54', { mop: '#6a4a2a', mustache: '#6a4a2a', tie: '#e8e0d0' }),
  producer: suit('#7a6a54', '#5e5040', { hair: '#5a4a3a', mustache: '#5a4a3a', glasses: '#2a2a2a', tie: '#2a5a8a' }),
};
// the crew: work shirts and caps; the actors waiting on the boat
const CREW = [hoodie('#e8a83a', '#c88a24', { mop: '#6a4a2a' }), hoodie('#c8532a', '#a8421e', { mop: '#2a2420', style: 'cap', hat: '#c8322a', trim: '#a8221a' }),
  hoodie('#5a8a5a', '#467046', { mop: '#c8903a', mustache: '#c8903a' }), hoodie('#8a6ab8', '#6e5498', { mop: '#3a2a1e', glasses: '#2a2a2a' }),
  shirt('#e8e0cc', '#c8c0aa', { mop: '#8a5a2a', style: 'cap', hat: '#2a6ab8', trim: '#1e4a8a' }), shirt('#4a6a8a', '#3a5470', { hair: '#3a2a1e', mustache: '#3a2a1e' })];
const ACTORS = [shirt('#f2f0e8', '#d8d4c8', { mop: '#c8a050', glasses: '#2a2a2a' }), shirt('#d8c890', '#b8a870', { mop: '#3a2a1e', mustache: '#3a2a1e' }), shirt('#8ab0d8', '#6a90b8', { mop: '#5a3a22', shortBeard: '#5a3a22' })];
// the public, 1975: queues, the auditorium, the beach
const PUB = [hoodie('#e85a7a', '#c84a68', { bob: '#3a2a1a' }), hoodie('#4ab8a8', '#38988a', { mop: '#c8903a' }), shirt('#f0c050', '#d0a030', { mop: '#2a1e14' }),
  hoodie('#7a5ad8', '#5e44b0', { bob: '#c8903a' }), shirt('#e87a3a', '#c8622a', { mop: '#6a4a2a', glasses: '#2a2a2a' }), hoodie('#5ab84a', '#48983a', { bob: '#2a2420' }),
  shirt('#c8c8d8', '#a8a8b8', { mop: '#8a5a2a', mustache: '#8a5a2a' }), hoodie('#f08ab0', '#d06a90', { bob: '#e8c070' }), shirt('#3a8ad8', '#2a6ab8', { mop: '#3a2a1e' }),
  hoodie('#d8c03a', '#b8a02a', { mop: '#2a2420' })];
const KIDS = [hoodie('#ff8a5a', '#e06a3a', { mop: '#c8903a', boot: '#f2e0cc' }), hoodie('#5ac8f0', '#3aa8d0', { bob: '#5a3a1a', boot: '#f2e0cc' })];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.red { background: #ff5a4a; color: #fff; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 96px; -webkit-text-stroke-width: 17px; }
.sc.loc b.xs { font-size: 80px; -webkit-text-stroke-width: 15px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 132px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 14px; font-size: 60px; color: #ffd43b; letter-spacing: -1px; -webkit-text-stroke-width: 14px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 220px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big b.red { color: #ff5a4a; }
.sc.big b.green { color: #7ee07a; font-size: 128px; letter-spacing: -4px; -webkit-text-stroke-width: 20px; }
.sc.big small { display: inline-block; font: 900 72px/1 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.rec { position: relative; width: 960px; height: 1250px; }
.sc.rec i { position: absolute; width: 120px; height: 120px; border: 0 solid rgba(255,255,255,.92); }
.sc.rec i.a { left: 0; top: 0; border-width: 12px 0 0 12px; } .sc.rec i.b { right: 0; top: 0; border-width: 12px 12px 0 0; }
.sc.rec i.c { left: 0; bottom: 0; border-width: 0 0 12px 12px; } .sc.rec i.d { right: 0; bottom: 0; border-width: 0 12px 12px 0; }
.sc.rec b { position: absolute; left: 44px; top: 44px; font: 900 62px/1 'Inter Display'; color: #fff; -webkit-text-stroke: 10px #111; paint-order: stroke fill; display: flex; align-items: center; gap: 16px; }
.sc.rec b em { display: inline-block; width: 44px; height: 44px; border-radius: 50%; background: #ff3a2a; border: 6px solid #111; }
.sc.stamp { font: 900 96px/1 'Inter Display'; color: #d8222a; border: 14px solid #d8222a; border-radius: 24px; padding: 12px 32px 4px; background: rgba(255,246,230,.9); letter-spacing: 2px; box-shadow: 0 12px 0 rgba(0,0,0,.25); white-space: nowrap; }
`;
const CARDS = {
  hook: { html: `PRUEBA Nº 1`, cls: 'stamp', style: 'left:150px; top:170px', anim: 'slam', rot: -6 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">STEVEN SPIELBERG<b>EL TIBURÓN QUE NO FUNCIONABA</b></div>`, cls: 'title', style: 'left:0; top:110px; width:1080px', anim: 'pop', delay: 0.1 },
  where: { html: `<i>1974</i><b class="xs">MARTHA'S VINEYARD</b>`, cls: 'loc', style: 'left:50px; top:110px', anim: 'slide' },
  days: { html: `<b>55</b><small>DÍAS PREVISTOS</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
  days2: { html: `<b class="red"><span data-count="159" data-from="55" data-dur="0.9"></span></b><small>DÍAS DE RODAJE</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
  money: { html: `<b class="red">×2</b><small>PRESUPUESTO</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: -4 },
  premiere: { html: `<i class="red">VERANO DE 1975</i><b class="sm">ESTRENO</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  rec: { html: `<i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i><b><em></em>REC</b>`, cls: 'rec', style: 'left:60px; top:160px', anim: 'pop' },
  record: { html: `<b class="green"><span data-count="100000000" data-dur="1.2" data-prefix="$"></span></b><small>¡PRIMERA EN LA HISTORIA!</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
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
    else if (kind === 'zz') txt('z', '#9ad8ff', 96);
    else if (kind === 'anger') { c.strokeStyle = '#e8322a'; c.lineWidth = 16; for (const [a, b] of [[[30, 50], [54, 54]], [[50, 30], [54, 54]], [[98, 50], [74, 54]], [[78, 30], [74, 54]], [[30, 78], [54, 74]], [[50, 98], [54, 74]], [[98, 78], [74, 74]], [[78, 98], [74, 74]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'bulb') { c.fillStyle = '#ffe04a'; c.beginPath(); c.arc(64, 52, 36, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#b8b8c0'; c.fillRect(46, 84, 36, 24); c.strokeRect(46, 84, 36, 24); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(56, 46, 14, 3.4, 4.6); c.stroke(); }
    else if (kind === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'spark') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 12 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'bubble') { c.strokeStyle = 'rgba(235,250,255,0.95)'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); c.fillStyle = 'rgba(200,240,255,0.25)'; c.fill(); c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.arc(46, 44, 12, 0, 7); c.fill(); }
    else if (kind === 'drop') { c.fillStyle = '#d8f2ff'; c.strokeStyle = '#2a6a9a'; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 10); c.quadraticCurveTo(108, 76, 64, 116); c.quadraticCurveTo(20, 76, 64, 10); c.fill(); c.stroke(); }
    else if (kind === 'foam') { c.fillStyle = 'rgba(255,255,255,0.95)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(30 + hash(i, 1) * 68, 30 + hash(i, 2) * 68, 14 + hash(i, 3) * 18, 0, 7); c.fill(); } }
    else if (kind === 'smoke') { c.fillStyle = 'rgba(90,90,96,0.85)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 16, 0, 7); c.fill(); } }
    else if (kind === 'salt') { c.lineWidth = 6; c.strokeStyle = '#5a8ab0'; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(64, 20); c.lineTo(104, 40); c.lineTo(64, 60); c.lineTo(24, 40); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#dceef8'; c.beginPath(); c.moveTo(24, 40); c.lineTo(64, 60); c.lineTo(64, 104); c.lineTo(24, 84); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#b8d8ec'; c.beginPath(); c.moveTo(104, 40); c.lineTo(64, 60); c.lineTo(64, 104); c.lineTo(104, 84); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'bill') { c.fillStyle = '#9ad88a'; c.strokeStyle = '#2a5a2a'; c.lineWidth = 5; c.fillRect(8, 34, 112, 60); c.strokeRect(8, 34, 112, 60); c.beginPath(); c.arc(64, 64, 18, 0, 7); c.stroke(); c.fillStyle = '#2a5a2a'; c.font = '900 30px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 64, 66); }
    else if (kind === 'popcorn') { c.fillStyle = '#fff6d8'; c.strokeStyle = '#c8a050'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(44 + (i % 2) * 40, 44 + Math.floor(i / 2) * 40, 26, 0, 7); c.fill(); c.stroke(); } }
    else if (kind === 'page') { c.fillStyle = '#fbf6e8'; c.strokeStyle = '#2a2a2a'; c.lineWidth = 5; c.fillRect(20, 10, 88, 108); c.strokeRect(20, 10, 88, 108); c.fillStyle = '#c8322a'; c.fillRect(20, 10, 88, 22); c.fillStyle = '#2a2a2a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c.fillRect(28 + j * 20, 42 + i * 18, 12, 10); }
    else if (kind === 'ray') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(44, 0); c.lineTo(84, 0); c.lineTo(128, H); c.lineTo(0, H); c.closePath(); c.fill(); }
    else if (kind === 'gull') { c.strokeStyle = '#2a2a2a'; c.lineWidth = 8; c.beginPath(); c.moveTo(10, 60); c.quadraticCurveTo(36, 36, 64, 64); c.quadraticCurveTo(92, 36, 118, 60); c.stroke(); }
    else if (kind === 'clock') { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill(); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 28); c.moveTo(64, 64); c.lineTo(90, 70); c.stroke(); }
  });
}

// ---------------------------------------------------------------- the mechanical shark: ~7.6 m, nose toward +z
const SH_L = 7.6, SH_R = 0.95;
const shRad = (s) => SH_R * (0.13 + 0.87 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(Math.min(1, Math.max(0, s)), 0.78))), 0.85));
function sharkTex() {
  return canvasTex(512, 512, (c, W, H) => {
    // u (x) runs round the body (0.5 = the back), v (y) from the tail (bottom) to the nose (top)
    c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#7d8c99';
    c.beginPath(); c.moveTo(W * 0.2, 0);
    for (let y = 0; y <= H; y += 8) c.lineTo(W * (0.2 + 0.025 * Math.sin(y * 0.11) + 0.02 * Math.sin(y * 0.031)), y);
    c.lineTo(W * 0.8, H);
    for (let y = H; y >= 0; y -= 8) c.lineTo(W * (0.8 - 0.025 * Math.sin(y * 0.11 + 1) - 0.02 * Math.sin(y * 0.031 + 2)), y);
    c.closePath(); c.fill();
    c.fillStyle = '#6a7884'; c.fillRect(W * 0.42, 0, W * 0.16, H);
    // gill slits on both flanks, behind the head
    c.strokeStyle = '#3a4450'; c.lineWidth = 5; c.lineCap = 'round';
    for (const u of [0.27, 0.73]) for (let k = 0; k < 5; k++) { const y = H * (0.69 + k * 0.022); c.beginPath(); c.moveTo(W * (u - 0.04), y); c.quadraticCurveTo(W * u, y + 6, W * (u + 0.04), y); c.stroke(); }
  });
}
function finGeo(pts, depth = 0.14) {
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 4) s.quadraticCurveTo(p[0], p[1], p[2], p[3]); else s.lineTo(p[0], p[1]); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -depth / 2); return g;
}
function makeShark() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const pts = []; for (let i = 0; i <= 40; i++) { const s = i / 40; pts.push(new THREE.Vector2(Math.max(0.001, shRad(s)), s * SH_L)); }
  const bg = new THREE.LatheGeometry(pts, 40); bg.rotateX(Math.PI / 2); bg.translate(0, 0, -SH_L / 2); bg.scale(0.82, 0.92, 1);
  const skinM = toonMat('#ffffff', { map: sharkTex() });
  body.add(outline(mesh(bg, skinM), 0.03));
  const grey = toonMat('#7d8c99'), white = toonMat('#f4f2ec');
  // fins: dorsal, pectorals, the tail (upper lobe bigger), a small second dorsal
  const dor = outline(mesh(finGeo([[-0.75, 0], [0.75, 0], [0.1, 0.55, -0.55, 1.45], [-0.6, 0.7, -0.75, 0]]), grey), 0.02);
  dor.rotation.y = -Math.PI / 2; dor.position.set(0, shRad(0.55) * 0.86, 0.15); body.add(dor);
  for (const sx of [-1, 1]) {
    const pf = outline(mesh(finGeo([[0, 0.35], [0, -0.35], [-1.0, -1.15, -1.45, -1.3], [-0.6, -0.4, 0, 0.35]], 0.1), grey), 0.02);
    pf.rotation.set(0, -Math.PI / 2, 0); const piv = new THREE.Group(); piv.position.set(sx * shRad(0.7) * 0.7, -shRad(0.7) * 0.45, 1.1); piv.rotation.z = sx * 0.95; piv.add(pf); body.add(piv);
  }
  const tail = new THREE.Group(); tail.position.set(0, 0, -SH_L / 2 + 0.25); body.add(tail);
  const tf = outline(mesh(finGeo([[0.25, 0.1], [-0.55, 1.95], [-0.2, 0.8, -0.1, 0.0], [-0.2, -0.6, -0.45, -1.15], [0.25, -0.1]], 0.12), grey), 0.02);
  tf.rotation.y = -Math.PI / 2; tail.add(tf);
  const d2 = outline(mesh(finGeo([[-0.25, 0], [0.25, 0], [-0.15, 0.35]], 0.08), grey), 0.015); d2.rotation.y = -Math.PI / 2; d2.position.set(0, shRad(0.25) * 0.85, -2.0); body.add(d2);
  // the mouth: a dark gullet under the snout ringed with teeth, and a hinged lower jaw that covers it when shut
  const zM = SH_L * 0.36, yM = -shRad(0.86) * 0.72;
  const gullet = mesh(new THREE.SphereGeometry(1, 24, 14), toonMat('#5a1a22')); gullet.scale.set(0.5, 0.2, 0.62); gullet.position.set(0, yM - 0.02, zM - 0.05); body.add(gullet);
  const tooth = new THREE.ConeGeometry(0.055, 0.17, 6), toothM = toonMat('#ffffff');
  for (let i = 0; i < 15; i++) { const a = (i / 14 - 0.5) * Math.PI * 0.95, th = outline(mesh(tooth, toothM, { cast: false }), 0.006); th.rotation.x = Math.PI; th.position.set(Math.sin(a) * 0.44, yM - 0.12, zM - 0.05 + Math.cos(a) * 0.55); body.add(th); }
  const jaw = new THREE.Group(); jaw.position.set(0, yM - 0.06, zM - 0.6); body.add(jaw);
  const jm = outline(mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), white), 0.02); jm.scale.set(0.52, 0.32, 0.72); jm.position.set(0, 0.04, 0.62); jaw.add(jm);
  for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * Math.PI * 0.9, th = outline(mesh(tooth, toothM, { cast: false }), 0.006); th.position.set(Math.sin(a) * 0.4, 0.1, 0.62 + Math.cos(a) * 0.5); jaw.add(th); }
  // eyes: black, glossy, a little forward of the mouth corners
  const eyes = [];
  for (const sx of [-1, 1]) { const e = new THREE.Group(); e.position.set(sx * shRad(0.84) * 0.74, shRad(0.84) * 0.22, SH_L * 0.34); body.add(e);
    e.add(outline(mesh(new THREE.SphereGeometry(0.11, 16, 12), toonMat('#111114')), 0.012));
    const gl = mesh(new THREE.SphereGeometry(0.03, 8, 6), glowMat('#ffffff'), { cast: false }); gl.position.set(sx * 0.05, 0.05, 0.06); e.add(gl); eyes.push(e); }
  // the machinery underneath: a steel cradle, a hatch on the left flank, rubber hoses
  const steel = toonMat('#4a4e56'), yel = toonMat('#e8b83a');
  const cradle = new THREE.Group(); body.add(cradle);
  cradle.add(box(0.7, 0.4, 2.6, steel, 0, -shRad(0.5) * 0.9, -0.2, 0.012));
  cradle.add(box(0.3, 0.3, 0.3, yel, 0, -shRad(0.5) * 0.9 - 0.3, -0.2, 0.01));
  const hatch = new THREE.Group(); hatch.position.set(shRad(0.55) * 0.82, 0.05, 0.4); body.add(hatch);
  const hp = box(0.06, 0.6, 0.9, toonMat('#7d8c99'), 0, 0, 0, 0.01); hp.position.z = 0.45; const hpiv = new THREE.Group(); hpiv.position.z = -0.45; hpiv.add(hp); hatch.add(hpiv);
  // skin damage: torn holes showing the foam underneath, and grey flaps of skin peeling off (shown with damage)
  const dmg = new THREE.Group(); body.add(dmg);
  const foamM = toonMat('#e8d08e'), flapM = toonMat('#9aa6b2', { side: THREE.DoubleSide });
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1, s = 0.3 + hash(i, 7) * 0.48, a = side * (1.05 + hash(i, 8) * 0.9), r = shRad(s), R0 = 0.16 + hash(i, 9) * 0.16;
    const sh = new THREE.Shape(); for (let k = 0; k < 14; k++) { const t = k / 14 * Math.PI * 2, rr = R0 * (0.65 + 0.5 * hash(i * 31 + k, 3)); k ? sh.lineTo(Math.cos(t) * rr * 1.3, Math.sin(t) * rr) : sh.moveTo(Math.cos(t) * rr * 1.3, Math.sin(t) * rr); }
    const p = outline(mesh(new THREE.ShapeGeometry(sh), foamM, { cast: false }), 0.012);
    p.position.set(Math.sin(a) * r * 0.84, Math.cos(a) * r * 0.94, s * SH_L - SH_L / 2); p.lookAt(p.position.clone().multiplyScalar(2).setZ(p.position.z)); dmg.add(p);
    if (i < 6) { const fl = outline(mesh(new THREE.PlaneGeometry(0.46, 0.34), flapM, { cast: false }), 0.012); fl.geometry.translate(0, -0.17, 0);
      fl.position.set(Math.sin(a) * r * 0.86, Math.cos(a) * r * 0.96 + R0 * 0.9, p.position.z); fl.rotation.order = 'YXZ'; fl.rotation.set(0, side * Math.PI / 2, 0); fl.userData.flap = i; dmg.add(fl); }
  }
  g.userData = { body, jaw, eyes, tail, hatch: hpiv, dmg, cradle, flaps: dmg.children.filter((m) => m.userData.flap !== undefined) };
  return g;
}

// ---------------------------------------------------------------- the sea: a toon ocean that heaves, with foam streaks
function waterTex(deep = '#1f6a9a', light = '#2f86b8', foam = 'rgba(255,255,255,0.55)') {
  return canvasTex(512, 512, (c, W, H) => {
    c.fillStyle = deep; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { c.fillStyle = light; c.globalAlpha = 0.35; c.beginPath(); c.ellipse(hash(i, 1) * W, hash(i, 2) * H, 40 + hash(i, 3) * 60, 10 + hash(i, 4) * 12, 0, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.strokeStyle = foam; c.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const x = hash(i, 5) * W, y = hash(i, 6) * H, l = 14 + hash(i, 7) * 30; c.lineWidth = 3 + hash(i, 8) * 3; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 7, x + l, y); c.stroke(); }
  }, { repeat: [18, 18] });
}
function makeSea(root, { size = 220, seg = 110, deep, light, far = 1400, farCol } = {}) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  const tex = waterTex(deep, light); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const mat = toonMat('#ffffff', { map: tex });
  const m = mesh(geo, mat, { cast: false }); root.add(m);
  const farM = mesh(new THREE.CircleGeometry(far, 48), toonMat(farCol || deep || '#1f6a9a'), { cast: false }); farM.rotation.x = -Math.PI / 2; farM.position.y = -0.4; root.add(farM);
  const base = geo.attributes.position.array.slice();
  return { mesh: m, geo, base, tex, far: farM, amp: 1 };
}
const waveH = (x, z, t, a = 1) => a * (0.2 * Math.sin(0.33 * x + 1.1 * t) + 0.13 * Math.sin(0.47 * z - 0.85 * t + 1.0) + 0.07 * Math.sin(0.9 * (x + z) + 1.7 * t) + 0.04 * Math.sin(1.7 * x - 1.3 * z + 2.3 * t));
function updateSea(sea, t, a = 1) {
  const p = sea.geo.attributes.position.array, b = sea.base;
  for (let i = 0; i < p.length; i += 3) p[i + 1] = waveH(b[i], b[i + 2], t, a);
  sea.geo.attributes.position.needsUpdate = true; sea.geo.computeVertexNormals();
  sea.tex.offset.set(t * 0.004, t * 0.002);
}

export async function build(ctx) {
  const { scene, actor, show } = ctx;
  const O = { sea: V(0, 0, 0), under: V(3000, 0, 0), shop: V(-3000, 0, 0), tank: V(0, 0, -3000), office: V(0, 0, 3000), hwood: V(3000, 0, 3000),
    hotel: V(-3000, 0, 3000), cinema: V(3000, 0, -3000), street: V(-3000, 0, -3000), beach: V(6000, 0, 0) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const W3 = (s, x, y, z) => V(...at(s, x, y, z));
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const sky = K.sky(scene, {});
  const stars = (() => {
    const pts = []; for (let i = 0; i < 900; i++) { const a = hash(i, 1) * Math.PI * 2, e = 0.04 + Math.pow(hash(i, 2), 0.7) * 1.4; pts.push(Math.cos(a) * Math.cos(e) * 420, Math.sin(e) * 420, Math.sin(a) * Math.cos(e) * 420); }
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const s = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false })); s.frustumCulled = false;
    s.onBeforeRender = (r, sc, cam) => s.position.copy(cam.position); scene.add(s); return s;
  })();
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { o.position.set(cam.position.x + off[0], cam.position.y + off[1], cam.position.z + off[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const TEX = Object.fromEntries(['heart', 'star', 'q', 'excl', 'note', 'zz', 'anger', 'sweat', 'bulb', 'glow', 'spark', 'bubble', 'drop', 'foam', 'smoke', 'salt', 'bill', 'popcorn', 'page', 'ray', 'gull', 'clock'].map((k) => [k, spriteTex(k)]));
  const sun = follow(mesh(new THREE.CircleGeometry(14, 32), new THREE.MeshBasicMaterial({ color: '#fff4d0', fog: false }), { cast: false }), [120, 70, -300], true); scene.add(sun);
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#ffe0a0', transparent: true, opacity: 0.6, depthWrite: false, fog: false })); sunGlow.scale.setScalar(110); follow(sunGlow, [120, 70, -299]); scene.add(sunGlow);
  const moon = follow(mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false }), { cast: false }), [-80, 90, -250], true); scene.add(moon);
  const daySky = (a = '#3a7ac9', b = '#a9d0ee', c = '#fff0d0', sunAt) => () => { sky.visible = true; sky.setColors(a, b, c); stars.visible = false; moon.visible = false; sun.visible = true; sunGlow.visible = true; };
  const nightSky = (a = '#060a1c', b = '#14203e', c = '#2a3a5e') => () => { sky.visible = true; sky.setColors(a, b, c); stars.visible = true; moon.visible = true; sun.visible = false; sunGlow.visible = false; };
  const indoor = () => { sky.visible = false; stars.visible = false; moon.visible = false; sun.visible = false; sunGlow.visible = false; };

  // ---------------------------------------------------------------- effects
  const sprites = Array.from({ length: 90 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.heart, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind]; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.col) s.material.color.set(o.col); return s; };
  const LIGHTS = Array.from({ length: 6 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const ROPE_N = 40, ropeGeo = new THREE.CylinderGeometry(1, 1, 1, 6); ropeGeo.translate(0, 0.5, 0);
  const ropeMat = toonMat('#1a1a1a');
  const ropes = Array.from({ length: ROPE_N }, () => { const m = mesh(ropeGeo, ropeMat, { cast: false }); m.visible = false; scene.add(m); return m; });
  let nRope = 0;
  const Yax = V(0, 1, 0);
  function rope(a, b, r = 0.012, col) { const m = ropes[nRope++ % ROPE_N]; m.visible = true; m.material = col ? toonMat(col) : ropeMat; const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.scale.set(r, L, r); return m; }
  // a sagging hose / cable as a chain of segments
  function hose(a, b, sag = 0.5, r = 0.05, col = '#1a1a1e', n = 6) {
    let prev = a; for (let i = 1; i <= n; i++) { const k = i / n, p = a.clone().lerp(b, k); p.y -= Math.sin(Math.PI * k) * sag; rope(prev, p, r, col); prev = p; }
  }

  // ---------------------------------------------------------------- the cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); return c; };
  const steven = mk(PAL.steven, 3), older = mk(PAL.older, 4), lawyer = mk(PAL.lawyer, 5), exec1 = mk(PAL.exec1, 7), exec2 = mk(PAL.exec2, 9), producer = mk(PAL.producer, 11);
  const crew = CREW.map((p, i) => mk(p, 21 + i * 2)), actors = ACTORS.map((p, i) => mk(p, 41 + i * 2)), pub = PUB.map((p, i) => mk(p, 61 + i * 2)), kids = KIDS.map((p, i) => mk(p, 91 + i * 2, 0.62));
  const swimmer = mk(hoodie('#e8443a', '#c8322a', { bob: '#c8903a', boot: SK }), 99);
  const people = [steven, older, lawyer, exec1, exec2, producer, ...crew, ...actors, ...pub, ...kids, swimmer];
  for (const p of people) { p.root.userData.s0 = p.root.scale.x; p.headMesh.userData.c0 = p.headMesh.material.color.clone(); }

  // ---------------------------------------------------------------- props
  const props = [];
  const prop = (g) => { scene.add(g); props.push(g); g.visible = false; return g; };
  const shark = prop(makeShark()), SHK = shark.userData;
  const shark2 = prop(makeShark());
  // a dorsal fin alone, for the fin cutting the water
  const finOnly = prop(new THREE.Group());
  { const f = outline(mesh(finGeo([[-0.75, 0], [0.75, 0], [0.1, 0.55, -0.55, 1.45], [-0.6, 0.7, -0.75, 0]]), toonMat('#6a7884')), 0.02); f.rotation.y = -Math.PI / 2; finOnly.add(f); }
  // the megaphone, the script with storyboards, the measuring tape, the BRUCE sign and the paint brush, a tarp
  const megaphone = prop(new THREE.Group());
  { const c = outline(mesh(new THREE.CylinderGeometry(0.16, 0.05, 0.45, 16, 1, true), toonMat('#e8e4dc', { side: THREE.DoubleSide })), 0.01); c.rotation.x = Math.PI / 2; megaphone.add(c); megaphone.add(box(0.05, 0.14, 0.05, '#2a2a2a', 0, -0.08, -0.08, 0.005)); }
  const boardTex = canvasTex(512, 384, (c, W, H) => {
    c.fillStyle = '#f6f2e6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a2a'; c.lineWidth = 5;
    for (let i = 0; i < 4; i++) { const x = 20 + (i % 2) * 250, y = 20 + Math.floor(i / 2) * 182; c.strokeRect(x, y, 222, 160); c.fillStyle = '#cfe6f4'; c.fillRect(x + 3, y + 3, 216, 154);
      c.fillStyle = '#2a6a9a'; c.fillRect(x + 3, y + 90, 216, 67); c.strokeStyle = '#2a2a2a'; c.lineWidth = 4;
      if (i === 0 || i === 3) { c.fillStyle = '#7d8c99'; c.beginPath(); c.moveTo(x + 60, y + 100); c.lineTo(x + 110, y + 40); c.lineTo(x + 130, y + 100); c.closePath(); c.fill(); c.stroke(); }
      if (i === 1) { c.fillStyle = '#7d8c99'; c.beginPath(); c.ellipse(x + 110, y + 100, 80, 34, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(x + 50 + k * 18, y + 110); c.lineTo(x + 58 + k * 18, y + 126); c.lineTo(x + 66 + k * 18, y + 110); c.fill(); } }
      if (i === 2) { c.fillStyle = '#e8c090'; c.fillRect(x + 90, y + 40, 40, 60); c.fillStyle = '#c8322a'; c.fillRect(x + 80, y + 95, 60, 12); } }
  });
  const storyboard = prop(new THREE.Group());
  { storyboard.add(box(0.72, 0.54, 0.03, '#8a6a4a', 0, 0, 0, 0.006)); const p = mesh(new THREE.PlaneGeometry(0.66, 0.48), toonMat('#ffffff', { map: boardTex }), { cast: false }); p.position.z = 0.018; storyboard.add(p); }
  const tape = prop(new THREE.Group());
  { tape.add(cylM(0.09, 0.09, 0.07, '#e8c83a', 0, 0, 0, 0.006)); tape.children[0].rotation.x = Math.PI / 2; }
  const brush = prop(new THREE.Group()); { brush.add(box(0.04, 0.3, 0.04, '#8a5a2a', 0, 0.15, 0, 0.004)); brush.add(box(0.07, 0.08, 0.05, '#c8322a', 0, 0.32, 0, 0.004)); }
  const bruceSign = prop(new THREE.Group());
  const bruceTex = (k) => canvasTex(512, 160, (c, W, H) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a1e14'; c.lineWidth = 12; c.strokeRect(6, 6, W - 12, H - 12);
    c.save(); c.beginPath(); c.rect(0, 0, W * k, H); c.clip(); c.fillStyle = '#c8222a'; c.font = '900 120px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BRUCE', W / 2, H / 2 + 6); c.restore(); });
  const bruceTexs = [0, 0.2, 0.4, 0.6, 0.8, 1].map(bruceTex);
  const bruceBoard = mesh(new THREE.PlaneGeometry(1.6, 0.5), toonMat('#ffffff', { map: bruceTexs[5] }), { cast: false }); bruceSign.add(outline(bruceBoard, 0.008));
  const tarp = prop(new THREE.Group());
  { const tg = new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55); const tm = outline(mesh(tg, toonMat('#3a5a8a', { side: THREE.DoubleSide })), 0.02); tm.scale.set(1.3, 1.1, 4.4); tarp.add(tm);
    for (let i = 0; i < 4; i++) { const r = box(2.9, 0.06, 0.08, '#c8b88a', 0, 0, 0, 0); r.position.set(0, 1.05, -3 + i * 2); tarp.add(r); } }
  const bucket = [0, 1, 2].map(() => { const g = new THREE.Group(); g.add(cylM(0.16, 0.12, 0.3, '#c8c8d0', 0, 0.15, 0, 0.008)); return prop(g); });
  const watch = prop(new THREE.Group()); watch.add(cylM(0.06, 0.06, 0.02, '#e8e4dc', 0, 0, 0, 0.004));
  const cards = prop(new THREE.Group()); for (let i = 0; i < 4; i++) { const cd = box(0.09, 0.005, 0.13, i % 2 ? '#c8322a' : '#ffffff', -0.15 + i * 0.1, 0, 0, 0.003); cd.rotation.y = (i - 1.5) * 0.25; cards.add(cd); }
  const paper = prop(new THREE.Group());
  { const tex = canvasTex(384, 512, (c, W, H) => { c.fillStyle = '#efe8d6'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1a'; c.textAlign = 'center'; const fit = (txt, px, fam, y) => { let f = px; do { c.font = `900 ${f}px "${fam}"`; f -= 2; } while (c.measureText(txt).width > W - 34 && f > 10); c.fillText(txt, W / 2, y); }; fit('HOLLYWOOD DAILY', 40, 'DejaVu Serif', 52); c.fillRect(20, 66, W - 40, 4);
      c.fillStyle = '#c8222a'; fit('DISASTER?', 84, 'DejaVu Sans', 160); c.fillStyle = '#1a1a1a'; c.font = '700 28px "DejaVu Sans"'; c.fillText('Shark film sinks', W / 2, 205); c.fillText('over budget', W / 2, 238);
      c.fillStyle = '#7d8c99'; c.beginPath(); c.moveTo(110, 400); c.lineTo(190, 290); c.lineTo(230, 400); c.closePath(); c.fill(); c.fillStyle = '#2a6a9a'; c.fillRect(40, 400, W - 80, 60);
      c.fillStyle = '#1a1a1a'; for (let i = 0; i < 6; i++) c.fillRect(40 + (i % 2) * 160, 470 + Math.floor(i / 2) * 12, 140, 4); });
    const pg = mesh(new THREE.PlaneGeometry(0.5, 0.66), toonMat('#ffffff', { map: tex, side: THREE.DoubleSide }), { cast: false }); paper.add(outline(pg, 0.006)); }
  const handsetP = [0, 1].map(() => { const g = new THREE.Group(), m = toonMat('#2a2a30'); g.add(outline(mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.2, 12), m), 0.007)); for (const s of [-1, 1]) { const cup = outline(mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.05, 16), m), 0.007); cup.rotation.z = Math.PI / 2; cup.position.set(0.025, s * 0.115, 0); g.add(cup); } return prop(g); });
  const calc = prop(new THREE.Group()); calc.add(box(0.16, 0.24, 0.03, '#2a2a30', 0, 0, 0, 0.005)); calc.add(box(0.12, 0.05, 0.035, '#8ad08a', 0, 0.07, 0, 0));
  const popcornBox = [0, 1, 2].map(() => { const g = new THREE.Group(); g.add(box(0.16, 0.22, 0.12, '#f4f0e8', 0, 0.11, 0, 0.005)); for (let i = 0; i < 3; i++) g.add(box(0.03, 0.22, 0.125, '#d8322a', -0.05 + i * 0.05, 0.11, 0, 0)); g.add(box(0.15, 0.06, 0.11, '#fff2c8', 0, 0.24, 0, 0.004)); return prop(g); });
  const speedboat = prop(new THREE.Group());
  { const hull = new THREE.Group(); speedboat.add(hull);
    hull.add(box(1.5, 0.5, 4.0, '#f4f2ec', 0, 0.25, 0, 0.012)); const bow = box(1.06, 0.5, 1.06, '#f4f2ec', 0, 0.25, 2.0, 0.012); bow.rotation.y = Math.PI / 4; bow.scale.set(1, 1, 1); hull.add(bow);
    hull.add(box(1.52, 0.12, 4.02, '#c8322a', 0, 0.12, 0, 0.006)); hull.add(box(1.1, 0.35, 0.08, '#9ad8ff', 0, 0.65, 0.8, 0.006)); hull.add(box(0.4, 0.5, 0.4, '#2a2a30', 0, 0.45, -2.05, 0.008)); }

  // ================================================================ the sea off the island
  const se = G.sea;
  const sea = makeSea(se, { size: 240, seg: 120, deep: '#1f6a9a', light: '#2f86b8', farCol: '#1f6090' });
  {
    // the island on the horizon: green hills, a white town, a lighthouse
    A.snowHills(se, { seed: 5, n: 12, dist: 230, arc: Math.PI * 0.75, center: 0, h: [10, 22], color: '#6a9a4a', shade: '#5a8a3e' });
    A.snowHills(se, { seed: 9, n: 8, dist: 420, arc: Math.PI * 0.5, center: 0.5, h: [18, 34], color: '#8aaa7a', shade: '#7a9a6e' });
    for (let i = 0; i < 26; i++) { const x = -80 + i * 6.3 + hash(i, 1) * 3, z = -196 - hash(i, 2) * 8, w = 3 + hash(i, 3) * 2.5, h = 2.5 + hash(i, 4) * 2.5;
      se.add(box(w, h, 3, i % 4 ? '#f4f2ec' : '#c8b898', x, h / 2 + 1.2, z, 0.04)); const rf = box(w + 0.4, 0.6, 3.4, i % 3 ? '#5a5a62' : '#7a3a2a', x, h + 1.5, z, 0.03); se.add(rf); }
    se.add(box(300, 1.4, 34, '#6a9a4a', 0, 0.5, -214, 0.04)); se.add(box(300, 0.9, 6, '#e0cc98', 0, 0.25, -195, 0.02));
    for (let i = 0; i < 46; i++) { const x = -120 + hash(i, 11) * 230, z = -205 - hash(i, 12) * 24, h = 3 + hash(i, 13) * 3;
      const tr = outline(mesh(new THREE.ConeGeometry(1.5 + hash(i, 14), h * 1.6, 7), toonMat(i % 3 ? '#3a6a3a' : '#4a7a3e')), 0.03); tr.position.set(x, 1.2 + h * 0.8, z); se.add(tr); }
    { const ch = new THREE.Group(); ch.position.set(14, 1.2, -201); se.add(ch); ch.add(box(5, 5, 8, '#f8f6f0', 0, 2.5, 0, 0.04)); const rf = box(5.6, 0.5, 8.4, '#5a5a62', 0, 5.2, 0, 0.03); ch.add(rf);
      ch.add(box(2.2, 6, 2.2, '#f8f6f0', 0, 3, 4.6, 0.04)); const sp = outline(mesh(new THREE.ConeGeometry(1.5, 5, 4), toonMat('#5a5a62')), 0.03); sp.position.set(0, 8.5, 4.6); sp.rotation.y = Math.PI / 4; ch.add(sp); }
    se.add(box(2.2, 0.4, 16, '#8a6a4a', -24, 0.9, -186, 0.03)); for (let i = 0; i < 6; i++) se.add(cylM(0.18, 0.18, 2.2, '#5a4a3a', -24 + (i % 2 ? 1 : -1), 0, -192 + Math.floor(i / 2) * 6, 0.01));
    for (let i = 0; i < 5; i++) { const sb = new THREE.Group(); sb.position.set(-34 + i * 5.5, 0.2, -178 + hash(i, 21) * 6); sb.rotation.y = hash(i, 22) * 2; se.add(sb);
      sb.add(box(1.4, 0.6, 4, i % 2 ? '#f4f2ec' : '#c8322a', 0, 0.3, 0, 0.02)); sb.add(cylM(0.06, 0.06, 5, '#d8d4c8', 0, 3, 0, 0.01));
      const sail = outline(mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 4.2), new THREE.Vector2(2.2, 0)])), toonMat('#fbf8ee', { side: THREE.DoubleSide })), 0.02); sail.rotation.y = Math.PI / 2; sail.position.set(0, 0.8, -0.1); sb.add(sail); }
    const lh = new THREE.Group(); lh.position.set(-52, 1.2, -186); se.add(lh);
    lh.add(cylM(1.8, 2.4, 14, '#f4f2ec', 0, 7, 0, 0.04)); lh.add(cylM(1.9, 1.9, 1.4, '#c8322a', 0, 4, 0, 0)); lh.add(cylM(1.9, 1.9, 1.4, '#c8322a', 0, 9, 0, 0));
    lh.add(cylM(1.4, 1.4, 2, '#ffe8a0', 0, 15, 0, 0.03)); lh.add(cylM(1.8, 0.2, 1.6, '#2a2a2a', 0, 16.8, 0, 0.03));
  }
  // the barge with the shark's hydraulic arm; the camera boat
  const barge = new THREE.Group(); se.add(barge);
  {
    barge.add(box(9, 1.1, 4.5, '#6a6e76', 0, 0, 0, 0.03)); barge.add(box(9.1, 0.18, 4.6, '#c8322a', 0, -0.35, 0, 0.01));
    barge.add(box(8.6, 0.08, 4.1, '#8a6a4a', 0, 0.58, 0, 0.01));
    for (let i = 0; i < 6; i++) barge.add(cylM(0.06, 0.06, 0.7, '#e8e4dc', -4.2 + i * 1.68, 0.95, -2.1, 0.005));
    barge.add(box(8.4, 0.06, 0.06, '#e8e4dc', 0, 1.3, -2.1, 0.004));
    // compressors and hose reels
    barge.add(box(1.6, 1.0, 1.1, '#e8b83a', -3.2, 1.1, -1.0, 0.012)); barge.add(box(1.2, 0.8, 0.9, '#3a6ab8', -1.4, 1.0, -1.2, 0.012));
    for (const x of [1.2, 2.4]) { const r = cylM(0.45, 0.45, 0.4, '#2a2a2a', x, 1.05, -1.2, 0.01); r.rotation.x = Math.PI / 2; barge.add(r); }
    // the arm: an A-frame and a yellow boom out over the water
    const arm = new THREE.Group(); arm.position.set(0, 0.6, 2.0); barge.add(arm);
    for (const sx of [-1, 1]) { const leg = box(0.22, 3.2, 0.22, '#e8b83a', sx * 1.4, 1.5, 0, 0.012); leg.rotation.z = -sx * 0.32; arm.add(leg); }
    arm.add(box(3.2, 0.25, 0.25, '#e8b83a', 0, 3.0, 0, 0.012));
    const boom = box(0.28, 0.28, 3.2, '#e8b83a', 0, 3.0, 1.5, 0.012); arm.add(boom);
    barge.userData.tip = V(0, 3.4, 4.6);
  }
  const BARGE = W3('sea', 0, 0, 0);
  const boat = new THREE.Group(); se.add(boat);
  {
    const hull = box(3.0, 1.4, 8.0, '#f4f2ec', 0, 0.2, 0, 0.03); boat.add(hull); boat.add(box(3.05, 0.25, 8.05, '#2a5a8a', 0, -0.2, 0, 0.01));
    const bow = box(2.12, 1.4, 2.12, '#f4f2ec', 0, 0.2, 4.0, 0.03); bow.rotation.y = Math.PI / 4; bow.scale.set(1, 1, 1); boat.add(bow);
    boat.add(box(2.8, 0.08, 7.6, '#c8a878', 0, 0.92, 0, 0.01));
    const cab = new THREE.Group(); cab.position.set(0, 0.95, -1.6); boat.add(cab);
    cab.add(box(2.2, 1.7, 2.4, '#f4f2ec', 0, 0.85, 0, 0.02)); cab.add(box(2.4, 0.15, 2.6, '#2a5a8a', 0, 1.78, 0, 0.012));
    for (const z of [-0.6, 0.6]) cab.add(box(0.04, 0.6, 0.8, '#9ad8ff', 1.11, 1.15, z, 0.004)), cab.add(box(0.04, 0.6, 0.8, '#9ad8ff', -1.11, 1.15, z, 0.004));
    cab.add(box(1.6, 0.6, 0.04, '#9ad8ff', 0, 1.15, 1.21, 0.004));
    boat.add(cylM(0.06, 0.06, 3.0, '#d8d4c8', 0, 3.2, -1.6, 0.006)); boat.add(box(1.4, 0.06, 0.06, '#d8d4c8', 0, 4.2, -1.6, 0.004));
    for (const sx of [-1, 1]) boat.add(box(0.06, 0.5, 5.0, '#e8e4dc', sx * 1.45, 1.2, 1.2, 0.004));
  }
  // the film camera on its tripod (a prop, put where each shot needs it)
  const rig = prop(new THREE.Group());
  { for (let i = 0; i < 3; i++) { const lg = box(0.045, 1.3, 0.045, '#2a2a2a', 0, 0.6, 0, 0.004); lg.position.set(Math.sin(i * 2.1) * 0.25, 0.6, Math.cos(i * 2.1) * 0.25); lg.rotation.set(Math.cos(i * 2.1) * 0.2, 0, -Math.sin(i * 2.1) * 0.2); rig.add(lg); }
    rig.add(box(0.4, 0.38, 0.6, '#1e1e22', 0, 1.4, 0, 0.01)); const lens = cylM(0.1, 0.12, 0.3, '#2a2a30', 0, 1.42, 0.42, 0.006); lens.rotation.x = Math.PI / 2; rig.add(lens);
    rig.add(box(0.3, 0.26, 0.06, '#2a2a30', 0, 1.42, 0.6, 0.004));
    for (const z of [-0.12, 0.2]) { const reel = cylM(0.2, 0.2, 0.08, '#2a2a30', 0, 1.72, z, 0.006); reel.rotation.z = Math.PI / 2; rig.add(reel); } }
  const BOAT = { x: -9, z: 9.5, yaw: 2.3 };
  // where the deck of the boat is (local boat coords -> world), riding the swell
  const boatPose = (t, a = 1) => { const y = waveH(BOAT.x, BOAT.z, t, a) * 0.8; return { y, pitch: 0.04 * Math.sin(t * 1.1) * a, roll: 0.05 * Math.sin(t * 0.9 + 1) * a }; };
  const onBoat = (x, y, z, t, a = 1) => { const p = boatPose(t, a); const v = V(x, y, z).applyEuler(new THREE.Euler(p.pitch, BOAT.yaw, p.roll, 'YXZ')); return W3('sea', BOAT.x, p.y, BOAT.z).add(v); };
  const rigAt = (c, x, z, yo = 0) => { const bp = boatPose(c.t); place(rig, onBoat(x, 0.95, z, c.t), BOAT.yaw + yo); rig.rotation.order = 'YXZ'; rig.rotation.x = bp.pitch; rig.rotation.z = bp.roll; };
  function seaUpdate(c, a = 1) {
    updateSea(sea, c.t, a);
    const bp = boatPose(c.t, a); boat.position.set(BOAT.x, bp.y, BOAT.z); boat.rotation.set(bp.pitch, BOAT.yaw, bp.roll, 'YXZ');
    barge.position.set(0, waveH(0, 0, c.t, a) * 0.5, 0); barge.rotation.set(0.015 * Math.sin(c.t * 0.8) * a, 0, 0.02 * Math.sin(c.t * 0.7 + 2) * a);
    for (let i = 0; i < 4; i++) { const k = (c.t * 0.05 + i * 0.25) % 1; spr('gull', W3('sea', -40 + k * 90 + i * 8, 14 + 3 * Math.sin(i * 2 + c.t * 0.5), -40 - i * 10), 2.2, { sy: 0.4 + 0.25 * Math.sin(c.t * 6 + i) }); }
  }
  // the shark on the arm, or anywhere at sea; o: pos(local sea), yaw, pitch, roll, jaw, damage, flap
  function sharkAt(sh, pos, o = {}) {
    show(sh); sh.position.copy(pos); sh.rotation.set(o.pitch || 0, o.yaw ?? Math.PI / 2, o.roll || 0, 'YXZ'); sh.scale.setScalar(o.s || 1);
    const u = sh.userData; u.jaw.rotation.x = o.jaw || 0; u.tail.rotation.y = o.tail || 0; u.dmg.visible = !!o.damage; u.hatch.rotation.y = -(o.hatch || 0) * 1.8;
    u.cradle.visible = o.cradle !== false; for (const f of u.flaps) f.rotation.x = -(o.peel ?? 0.45) - 0.25 * Math.sin((o.t || 0) * 3 + f.userData.flap);
    for (const e of u.eyes) e.visible = true;
    return sh;
  }
  // foam where something breaks the surface
  function foamRing(c, center, r = 2, n = 7, size = 0.9) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + c.t * 0.3; spr('foam', center.clone().add(V(Math.cos(a) * r, 0.12 + 0.05 * Math.sin(c.t * 3 + i), Math.sin(a) * r * 0.5)), size * (0.8 + 0.3 * Math.sin(c.t * 2 + i))); } }

  // ================================================================ under the sea
  const un = G.under;
  {
    const sandTex = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#d8c89a'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(160,140,100,0.5)'; c.lineWidth = 5; for (let i = 0; i < 26; i++) { c.beginPath(); const y = i * 20 + 6; c.moveTo(0, y); for (let x = 0; x <= W; x += 32) c.quadraticCurveTo(x + 16, y + 8 * Math.sin(i + x), x + 32, y); c.stroke(); } }, { repeat: [12, 12] });
    const fl = mesh(new THREE.PlaneGeometry(200, 200), toonMat('#ffffff', { map: sandTex }), { cast: false }); fl.rotation.x = -Math.PI / 2; un.add(fl);
    const surfTex = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#8ad8f0'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 6; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(hash(i, 1) * W, hash(i, 2) * H, 30 + hash(i, 3) * 40, 18 + hash(i, 4) * 20, hash(i, 5) * 3, 0, 7); c.stroke(); } }, { repeat: [10, 10] });
    surfTex.wrapS = surfTex.wrapT = THREE.RepeatWrapping;
    const surf = mesh(new THREE.PlaneGeometry(240, 240), glowMat('#ffffff', { map: surfTex, side: THREE.DoubleSide, fog: true }), { cast: false }); surf.rotation.x = Math.PI / 2; surf.position.y = 14; un.add(surf); un.userData.surf = surfTex; un.userData.surfM = surf.material;
    for (let i = 0; i < 30; i++) { const a = hash(i, 1) * Math.PI * 2, d = 6 + hash(i, 2) * 30, r = 0.6 + hash(i, 3) * 1.8;
      const rk = outline(mesh(new THREE.IcosahedronGeometry(r, 0), toonMat(i % 3 ? '#6a7a7a' : '#5a6a72', { flatShading: true })), 0.02); rk.position.set(Math.cos(a) * d, r * 0.3, Math.sin(a) * d); rk.scale.y = 0.6; un.add(rk); }
    un.userData.kelp = [];
    for (let i = 0; i < 26; i++) { const a = hash(i, 4) * Math.PI * 2, d = 5 + hash(i, 5) * 22, h = 3 + hash(i, 6) * 5, g = new THREE.Group(); g.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); un.add(g);
      for (let k = 0; k < 6; k++) { const sg = box(0.16, h / 6, 0.05, k % 2 ? '#3a8a4a' : '#4a9a5a', 0, h / 12 + k * h / 6, 0, 0.006); g.add(sg); } un.userData.kelp.push(g); }
  }
  const fishGeo = new THREE.SphereGeometry(0.18, 10, 8); fishGeo.scale(0.5, 0.7, 1.4);
  const fish = Array.from({ length: 16 }, (_, i) => { const g = new THREE.Group(); g.add(outline(mesh(fishGeo, toonMat(i % 3 ? '#f0c040' : '#e86a3a')), 0.008)); const tl = outline(mesh(new THREE.ConeGeometry(0.12, 0.2, 4), toonMat(i % 3 ? '#f0c040' : '#e86a3a')), 0.006); tl.rotation.x = -Math.PI / 2; tl.position.z = -0.3; g.add(tl); return prop(g); });
  function school(c, center, r = 3, k = 1) { fish.forEach((f, i) => { const a = c.t * 0.6 * k + i * 0.39; place(f, center.clone().add(V(Math.cos(a) * r * (0.7 + 0.3 * hash(i, 1)), (hash(i, 2) - 0.5) * 2 + 0.2 * Math.sin(c.t * 2 + i), Math.sin(a) * r * (0.7 + 0.3 * hash(i, 1)))), a + Math.PI); }); }
  function underFx(c, o = {}) {
    un.userData.surf.offset.set(c.t * 0.01, c.t * 0.006);
    un.userData.kelp.forEach((g, i) => { g.rotation.z = 0.15 * Math.sin(c.t * 0.9 + i); g.rotation.x = 0.1 * Math.sin(c.t * 0.7 + i * 2); });
    for (let i = 0; i < 5; i++) spr('ray', W3('under', -8 + i * 4 + 2 * Math.sin(c.t * 0.3 + i), 8, -6 + i * 1.5), 9, { op: 0.22 + 0.08 * Math.sin(c.t + i), sy: 1.8 });
  }

  // ---------------------------------------------------------------- helpers: people and props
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
  // a person standing on a moving deck: world position from onBoat()
  function guyAt(c, t, pos, o = {}) { guy(c, t, 'sea', 0, 0, o); c.root.position.copy(pos).add(V(0, o.y || 0, 0)); return c; }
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
  const fwd = (o) => V(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y));
  const rightOf = (o) => { const f = fwd(o); return V(-f.z, 0, f.x); };
  const headW = (c) => { c.root.updateMatrixWorld(true); return c.head.getWorldPosition(V(0, 0, 0)); };
  const place = (p, pos, yaw = 0, o = {}) => { p.visible = true; p.position.copy(pos); p.rotation.set(o.rx || 0, yaw + (o.ry || 0), o.rz || 0); p.scale.setScalar(o.s || 1); return p; };
  // hold a prop in one hand, in front of the chest
  function holdIn(c, p, side = -1, o = {}) { const H = headW(c), f = fwd(c.root), r = rightOf(c.root).multiplyScalar(side < 0 ? 1 : -1), sc = c.root.scale.x;
    const q = H.clone().addScaledVector(f, (o.f ?? 0.42) * sc).addScaledVector(r, (o.r ?? 0.3) * sc).add(V(0, (o.dy ?? -0.62) * sc, 0)); place(p, q, c.root.rotation.y + (o.yaw || 0), { rx: o.rx || 0, rz: o.rz || 0, s: o.s || 1 }); reach(c, side, q); return q; }
  function holdPhone(c, hs, side = -1) { const H = headW(c), f = fwd(c.root), r = rightOf(c.root).multiplyScalar(side < 0 ? 1 : -1), sc = c.root.scale.x;
    const p = H.clone().addScaledVector(r, 0.43 * sc).addScaledVector(f, 0.05 * sc).add(V(0, -0.1 * sc, 0)); place(hs, p, c.root.rotation.y + (side < 0 ? 0 : Math.PI), { rz: 0.25 * (side < 0 ? -1 : 1), s: sc }); reach(c, side, p.clone().addScaledVector(r, 0.04 * sc)); return p; }

  // ================================================================ the shark workshop
  const shopTop = []; // roof trusses and lamps, hidden while the camera cranes up over them
  const sp = G.shop;
  {
    const conc = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#9a9890'; c.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { c.fillStyle = hash(i, 1) > 0.5 ? 'rgba(80,80,74,0.25)' : 'rgba(200,200,190,0.25)'; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 3, 3); } c.strokeStyle = 'rgba(60,60,56,0.5)'; c.lineWidth = 2; c.strokeRect(0, 0, W, H); }, { repeat: [8, 6] });
    const fl = mesh(new THREE.PlaneGeometry(26, 18), toonMat('#ffffff', { map: conc }), { cast: false }); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sp.add(fl);
    const corr = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#8a9aa4'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 16) { c.fillStyle = 'rgba(40,50,60,0.25)'; c.fillRect(x, 0, 6, H); } }, { repeat: [10, 2] });
    const wm = toonMat('#ffffff', { map: corr });
    sp.add(box(26, 7, 0.3, wm, 0, 3.5, -8, 0.01)); for (const sx of [-1, 1]) sp.add(box(0.3, 7, 18, wm, sx * 13, 3.5, 0, 0.01));
    // roof trusses and hanging lamps
    for (let i = 0; i < 5; i++) { const tr = box(26, 0.25, 0.25, '#5a5e66', 0, 6.6, -6 + i * 3.2, 0.006); sp.add(tr); shopTop.push(tr); const lp = new THREE.Group(); lp.position.set(-4 + (i % 2) * 8, 5.3, -5 + i * 2.8); sp.add(lp); shopTop.push(lp);
      lp.add(cylM(0.02, 0.02, 1.3, '#2a2a2a', 0, 0.65, 0, 0)); lp.add(cylM(0.12, 0.5, 0.35, '#3a6a4a', 0, 0, 0, 0.008)); const bl = mesh(new THREE.SphereGeometry(0.14, 10, 8), glowMat('#fff0c0'), { cast: false }); bl.position.y = -0.12; lp.add(bl); }
    // the steel frame the shark rests on
    const fr = new THREE.Group(); fr.position.set(0, 0, -1.0); sp.add(fr);
    for (const x of [-2.4, 0, 2.4]) { for (const sz of [-1, 1]) fr.add(box(0.18, 1.0, 0.18, '#c8322a', x, 0.5, sz * 0.6, 0.008)); fr.add(box(0.2, 0.18, 1.5, '#c8322a', x, 1.0, 0, 0.008)); }
    fr.add(box(5.2, 0.16, 0.16, '#c8322a', 0, 0.2, 0.6, 0.006)); fr.add(box(5.2, 0.16, 0.16, '#c8322a', 0, 0.2, -0.6, 0.006));
    // workbenches, toolboard, drums, a hose reel, an air compressor
    for (const [x, z, ry] of [[-9, -6.8, 0], [7, -6.8, 0], [-11.8, -1, Math.PI / 2]]) { const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; sp.add(b);
      b.add(box(3.2, 0.12, 1.0, '#8a6a4a', 0, 0.95, 0, 0.008)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(box(0.1, 0.95, 0.1, '#5a4a3a', sx * 1.45, 0.47, sz * 0.4, 0.004));
      b.add(box(0.5, 0.25, 0.35, '#c8322a', -0.9, 1.13, 0, 0.006)); b.add(box(0.3, 0.4, 0.3, '#3a6ab8', 0.6, 1.2, 0.1, 0.006)); b.add(cylM(0.12, 0.12, 0.3, '#e8b83a', 1.2, 1.16, -0.1, 0.005)); }
    const tb = new THREE.Group(); tb.position.set(-9, 2.6, -7.8); sp.add(tb); tb.add(box(3.4, 1.6, 0.06, '#c8a878', 0, 0, 0, 0.006));
    for (let i = 0; i < 9; i++) tb.add(box(0.08, 0.45 + hash(i, 1) * 0.3, 0.05, i % 2 ? '#5a5e66' : '#c8322a', -1.4 + i * 0.35, 0, 0.06, 0.004));
    for (let i = 0; i < 5; i++) sp.add(cylM(0.32, 0.32, 0.9, i % 2 ? '#3a6ab8' : '#4a8a4a', 9 + (i % 3) * 0.75, 0.45, 3 + Math.floor(i / 3) * 0.75, 0.008));
    sp.add(box(1.6, 1.1, 1.0, '#e8b83a', 8.5, 0.55, -3.5, 0.012)); const rl = cylM(0.55, 0.55, 0.4, '#2a2a2a', 6.5, 0.6, -4.8, 0.008); rl.rotation.x = Math.PI / 2; sp.add(rl);
    // big sliding door: sunshine outside
    const sunTex = canvasTex(256, 256, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8ac8f0'); g.addColorStop(0.7, '#f0e0b0'); g.addColorStop(0.71, '#c8b48a'); g.addColorStop(1, '#a8946a'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
    const door = mesh(new THREE.PlaneGeometry(7, 5.2), glowMat('#ffffff', { map: sunTex }), { cast: false }); door.position.set(5.5, 2.6, -7.83); sp.add(door);
  }
  // the guts: one of the shark's motors, pulled out on deck: pistons and gears, and the rust that eats them
  const guts = prop(new THREE.Group());
  const rustM = toonMat('#7a8088'), brassM = toonMat('#c8a040');
  const rustTex = (k) => canvasTex(256, 256, (c, W, H) => { c.clearRect(0, 0, W, H); for (let i = 0; i < 18; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H, r = (12 + hash(i, 3) * 40) * k; if (r < 1) continue;
    c.fillStyle = i % 3 ? 'rgba(176,88,38,0.95)' : 'rgba(118,56,24,0.95)'; c.beginPath(); for (let j = 0; j < 14; j++) { const t = j / 14 * Math.PI * 2, rr = r * (0.55 + 0.6 * hash(i * 13 + j, 4)); c.lineTo(x + Math.cos(t) * rr, y + Math.sin(t) * rr); } c.closePath(); c.fill();
    c.fillStyle = 'rgba(214,128,58,0.9)'; c.beginPath(); c.arc(x + r * 0.15, y - r * 0.1, r * 0.35, 0, 7); c.fill(); } });
  const RUST = [0, 0.3, 0.5, 0.7, 0.88, 1.05].map(rustTex);
  const rustOver = toonMat('#ffffff', { map: RUST[0], transparent: true, depthWrite: false });
  { guts.add(box(0.8, 0.42, 0.5, rustM, 0, 0.21, 0, 0.012)); guts.add(box(0.86, 0.1, 0.56, rustM, 0, 0.47, 0, 0.01));
    guts.userData.pist = []; for (let i = 0; i < 4; i++) { const pg = new THREE.Group(); pg.position.set(-0.27 + i * 0.18, 0.52, 0); guts.add(pg); pg.add(cylM(0.05, 0.05, 0.3, '#b8bcc4', 0, 0.15, 0, 0.006)); pg.add(cylM(0.075, 0.075, 0.06, rustM, 0, 0.3, 0, 0.006)); guts.userData.pist.push(pg); }
    guts.userData.gears = []; for (const [y, z, r] of [[0.24, -0.08, 0.17], [0.3, 0.16, 0.11]]) { const gg = new THREE.Group(); gg.position.set(0.43, y, z); guts.add(gg);
      const d = cylM(r, r, 0.05, brassM, 0, 0, 0, 0.006); d.rotation.z = Math.PI / 2; gg.add(d); for (let k = 0; k < 12; k++) { const t = k / 12 * Math.PI * 2, tb = box(0.05, 0.06, 0.06, brassM, 0, Math.cos(t) * r, Math.sin(t) * r, 0.003); tb.rotation.x = -t; gg.add(tb); } guts.userData.gears.push(gg); }
    const pipe = outline(mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 18, Math.PI), toonMat('#2a2a2e')), 0.006); pipe.position.set(-0.15, 0.52, -0.2); guts.add(pipe);
    for (let i = 0; i < 6; i++) guts.add(box(0.035, 0.035, 0.02, '#d8d8dc', -0.34 + i * 0.136, 0.47, 0.285, 0.002));
    const ov = (w, h, pos, rot) => { const m = mesh(new THREE.PlaneGeometry(w, h), rustOver, { cast: false }); m.position.set(...pos); m.rotation.set(...rot); m.renderOrder = 3; guts.add(m); };
    ov(0.8, 0.42, [0, 0.21, 0.252], [0, 0, 0]); ov(0.5, 0.42, [0.402, 0.21, 0], [0, Math.PI / 2, 0]); ov(0.86, 0.56, [0, 0.522, 0], [-Math.PI / 2, 0, 0]); ov(0.86, 0.1, [0, 0.47, 0.282], [0, 0, 0]); }
  // a strip of shark skin, torn off in a hand
  const skinPiece = prop(new THREE.Group()); { const m = outline(mesh(new THREE.PlaneGeometry(0.55, 0.4, 4, 2), toonMat('#8a96a2', { side: THREE.DoubleSide })), 0.012); const pa = m.geometry.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.06 * Math.sin(pa.getX(i) * 6)); skinPiece.add(m); }
  // the length label for the measuring tape
  const lenTex = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#ffd43b'; c.strokeStyle = '#111'; c.lineWidth = 12; c.beginPath(); c.roundRect(8, 8, W - 16, H - 16, 26); c.fill(); c.stroke(); c.fillStyle = '#111'; c.font = '900 78px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7,6 m', W / 2, H / 2 + 4); });
  const lenSign = prop(new THREE.Sprite(new THREE.SpriteMaterial({ map: lenTex, depthTest: false, transparent: true }))); lenSign.renderOrder = 5;
  // crates to sit on, on deck
  const crates = [0, 1, 2].map(() => { const g = new THREE.Group(); g.add(box(0.56, 0.42, 0.5, '#a8885a', 0, 0.21, 0, 0.008)); g.add(box(0.58, 0.05, 0.52, '#8a6a42', 0, 0.3, 0, 0)); return prop(g); });

  // ================================================================ the freshwater test tank, California
  const tk = G.tank;
  const pool = { w: 18, d: 10 };
  {
    const gr = mesh(new THREE.PlaneGeometry(260, 260), toonMat('#c8b078'), { cast: false }); gr.rotation.x = -Math.PI / 2; tk.add(gr);
    const deck = toonMat('#e8e0cc');
    tk.add(box(pool.w + 3, 0.5, 1.5, deck, 0, 0.25, -pool.d / 2 - 0.75, 0.01)); tk.add(box(pool.w + 3, 0.5, 1.5, deck, 0, 0.25, pool.d / 2 + 0.75, 0.01));
    for (const sx of [-1, 1]) tk.add(box(1.5, 0.5, pool.d, deck, sx * (pool.w / 2 + 0.75), 0.25, 0, 0.01));
    const pw = mesh(new THREE.PlaneGeometry(pool.w, pool.d), toonMat('#ffffff', { map: waterTex('#3aa8d8', '#6ac8f0') }), { cast: false }); pw.rotation.x = -Math.PI / 2; pw.position.y = 0.2; tk.add(pw); tk.userData.water = pw;
    for (let i = 0; i < 10; i++) { const p = WR.palm(i + 2, 0.9 + hash(i, 1) * 0.4); const a = Math.PI * (1.0 + i / 9); p.position.set(Math.cos(a) * 21 + (hash(i, 2) - 0.5) * 4, 0, Math.sin(a) * 13 - 5); tk.add(p); }
    A.snowHills(tk, { seed: 3, n: 14, dist: 160, arc: Math.PI * 1.4, center: 0, h: [16, 34], color: '#c8a86a', shade: '#b8985a' });
    // a shed and a crane truck
    tk.add(box(6, 3.2, 4, '#e8e4dc', -14, 1.6, -12, 0.02)); tk.add(box(6.4, 0.3, 4.4, '#c8322a', -14, 3.35, -12, 0.01));
    const tr = K.oldTruck({ paint: '#e8b83a' }).group; tr.position.set(13, 0, -10); tr.rotation.y = -0.6; tk.add(tr);
    // the test arm over the tank
    const arm = new THREE.Group(); arm.position.set(0, 0.5, -pool.d / 2 - 0.6); tk.add(arm);
    for (const sx of [-1, 1]) { const leg = box(0.22, 3.2, 0.22, '#e8b83a', sx * 1.4, 1.5, 0, 0.012); leg.rotation.z = -sx * 0.32; arm.add(leg); }
    arm.add(box(3.2, 0.25, 0.25, '#e8b83a', 0, 3.0, 0, 0.012)); arm.add(box(0.28, 0.28, 4.0, '#e8b83a', 0, 3.0, 2.0, 0.012));
  }

  // ================================================================ the production office on the island
  const of = G.office;
  const calTex = (n) => canvasTex(256, 320, (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8322a'; c.fillRect(0, 0, W, 60); c.fillStyle = '#fff'; c.font = '900 36px "DejaVu Sans"'; c.textAlign = 'center'; c.fillText(n, W / 2, 44);
    c.fillStyle = '#2a2a2a'; c.font = '700 20px "DejaVu Sans"'; for (let i = 0; i < 35; i++) { const x = 20 + (i % 7) * 33, y = 90 + Math.floor(i / 7) * 44; c.fillText(String(i + 1 <= 31 ? i + 1 : ''), x + 10, y); if (i < 31 && hash(i, n.length) > 0.4) { c.strokeStyle = '#c8322a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 4, y - 18); c.lineTo(x + 22, y + 4); c.moveTo(x + 22, y - 18); c.lineTo(x - 4, y + 4); c.stroke(); } } });
  const CALS = ['MAYO 1974', 'JUNIO 1974', 'JULIO 1974', 'AGOSTO 1974', 'SEPT. 1974', 'OCT. 1974'].map(calTex);
  const calPage = mesh(new THREE.PlaneGeometry(0.9, 1.12), toonMat('#ffffff', { map: CALS[0] }), { cast: false });
  {
    const pine = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#b8885a'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 32) { c.fillStyle = 'rgba(90,56,30,0.35)'; c.fillRect(x, 0, 3, H); } for (let i = 0; i < 30; i++) { c.strokeStyle = 'rgba(120,80,46,0.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(hash(i, 1) * W, hash(i, 2) * H, 6, 16, 0, 0, 7); c.stroke(); } }, { repeat: [6, 2] });
    const wm = toonMat('#ffffff', { map: pine });
    const fl = mesh(new THREE.PlaneGeometry(12, 10), toonMat('#6a5a4a'), { cast: false }); fl.rotation.x = -Math.PI / 2; of.add(fl);
    of.add(box(12, 3.4, 0.2, wm, 0, 1.7, -3.6, 0.01)); for (const sx of [-1, 1]) of.add(box(0.2, 3.4, 9, wm, sx * 4.6, 1.7, 0, 0.01));
    // the window onto the harbour, the calendar, a corkboard of call sheets, the desk and the safe
    const winTex = canvasTex(256, 192, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7ab8e8'); g.addColorStop(0.55, '#cfe6f4'); g.addColorStop(0.56, '#2f86b8'); g.addColorStop(1, '#1f6a9a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#f4f2ec'; c.fillRect(150, 92, 40, 14); c.fillStyle = '#6a9a4a'; c.beginPath(); c.ellipse(60, 108, 90, 14, 0, Math.PI, 0); c.fill(); });
    const win = mesh(new THREE.PlaneGeometry(2.2, 1.6), glowMat('#ffffff', { map: winTex }), { cast: false }); win.position.set(2.2, 1.9, -3.48); of.add(win);
    of.add(box(2.4, 0.12, 0.2, '#f4f0e6', 2.2, 1.06, -3.42, 0.006)); of.add(box(0.08, 1.6, 0.08, '#f4f0e6', 2.2, 1.9, -3.45, 0.004));
    calPage.position.set(-0.6, 2.0, -3.47); of.add(outline(calPage, 0.008)); of.add(box(0.95, 0.08, 0.04, '#2a2a2a', -0.6, 2.58, -3.46, 0.004));
    const cork = box(1.6, 1.0, 0.04, '#b88a5a', -2.8, 2.0, -3.47, 0.006); of.add(cork); for (let i = 0; i < 6; i++) of.add(box(0.32, 0.4, 0.01, i % 2 ? '#fbf6e8' : '#f8e8a0', -3.35 + (i % 3) * 0.55, 2.2 - Math.floor(i / 3) * 0.48, -3.44, 0.003));
    const desk = new THREE.Group(); desk.position.set(0, 0, -1.4); of.add(desk); desk.add(box(2.4, 0.1, 1.1, '#6a4a32', 0, 0.82, 0, 0.008)); for (const sx of [-1, 1]) desk.add(box(0.5, 0.8, 1.0, '#5a3a24', sx * 0.9, 0.4, 0, 0.008));
    desk.add(box(0.5, 0.06, 0.35, '#f4f0e6', -0.5, 0.9, 0.1, 0.004)); desk.add(box(0.3, 0.12, 0.25, '#1e1e22', 0.6, 0.93, -0.2, 0.006)); desk.add(cylM(0.05, 0.04, 0.1, '#f4f0e8', 0.2, 0.92, 0.2, 0.004));
    const safe = new THREE.Group(); safe.position.set(3.4, 0, -2.6); of.add(safe); safe.add(box(1.1, 1.3, 0.9, '#3a4a3a', 0, 0.65, 0, 0.012));
    const sdoor = new THREE.Group(); sdoor.position.set(-0.5, 0.65, 0.46); safe.add(sdoor); const sd = box(1.0, 1.15, 0.08, '#4a5a4a', 0.5, 0, 0, 0.01); sdoor.add(sd); const dial = cylM(0.12, 0.12, 0.05, '#c8c8c0', 0.5, 0.1, 0.06, 0.004); dial.rotation.x = Math.PI / 2; sdoor.add(dial);
    of.userData.safeDoor = sdoor;
    const fil = box(0.6, 1.4, 0.6, '#7a8a7a', -4.0, 0.7, -2.9, 0.01); of.add(fil);
  }

  // ================================================================ a Hollywood office
  const hw = G.hwood;
  {
    const fl = mesh(new THREE.PlaneGeometry(12, 10), toonMat('#e8dcc0'), { cast: false }); fl.rotation.x = -Math.PI / 2; hw.add(fl);
    const rug = mesh(new THREE.PlaneGeometry(5, 3.2), toonMat('#c87a4a'), { cast: false }); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.01, -0.6); hw.add(rug);
    hw.add(box(12, 3.6, 0.2, '#f2e8d0', 0, 1.8, -3.8, 0.01)); for (const sx of [-1, 1]) hw.add(box(0.2, 3.6, 9, '#f2e8d0', sx * 5.2, 1.8, 0, 0.01));
    const view = canvasTex(1024, 384, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5aa8e8'); g.addColorStop(0.6, '#f8e8c0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#c8a878'; c.beginPath(); c.moveTo(0, H * 0.6); for (let x = 0; x <= W; x += 40) c.lineTo(x, H * (0.45 + 0.1 * Math.sin(x * 0.01) + 0.05 * Math.sin(x * 0.033))); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.fillStyle = '#e8e0d0'; for (let i = 0; i < 22; i++) c.fillRect(i * 48 + 6, H * 0.72 - hash(i, 1) * 60, 34, 200);
      for (let i = 0; i < 7; i++) { const x = 70 + i * 140; c.strokeStyle = '#5a4a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, H); c.lineTo(x + 6, H * 0.3); c.stroke(); c.fillStyle = '#3a7a3a'; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x + 6 + Math.cos(k) * 22, H * 0.3 + Math.sin(k) * 8, 30, 8, k, 0, 7); c.fill(); } } });
    const win = mesh(new THREE.PlaneGeometry(8, 2.6), glowMat('#ffffff', { map: view }), { cast: false }); win.position.set(0, 2.0, -3.68); hw.add(win);
    for (let i = 0; i < 5; i++) hw.add(box(0.1, 2.6, 0.1, '#f8f4e8', -4 + i * 2, 2.0, -3.62, 0.004));
    const desk = new THREE.Group(); desk.position.set(0, 0, -1.6); hw.add(desk); desk.add(box(3.0, 0.12, 1.3, '#3a2418', 0, 0.82, 0, 0.01)); desk.add(box(2.8, 0.78, 0.1, '#4a3020', 0, 0.4, 0.55, 0.008));
    desk.add(box(0.3, 0.12, 0.25, '#e8e4dc', -0.9, 0.93, -0.2, 0.006)); desk.add(box(0.3, 0.12, 0.25, '#c8322a', 0.9, 0.93, -0.2, 0.006));
    const plant = WR.palm(4, 0.32); plant.position.set(4.2, 0, -3); hw.add(plant); hw.add(cylM(0.35, 0.28, 0.6, '#c8622a', 4.2, 0.3, -3, 0.008));
    for (const [x, col] of [[-4.0, '#2a5a8a'], [-2.9, '#c8322a']]) { hw.add(box(0.8, 1.1, 0.04, '#e8e0cc', x, 2.2, -3.66, 0.006)); hw.add(box(0.6, 0.8, 0.02, col, x, 2.2, -3.63, 0)); }
  }

  // ================================================================ the hotel room at night
  const ht = G.hotel;
  {
    const fl = mesh(new THREE.PlaneGeometry(10, 8), toonMat('#6a5a6a'), { cast: false }); fl.rotation.x = -Math.PI / 2; ht.add(fl);
    const wp = toonMat('#ffffff', { map: P.wallpaperTex('#8ab0a8', '#7aa098', [5, 2]) });
    ht.add(box(10, 3.2, 0.2, wp, 0, 1.6, -3.0, 0.01)); for (const sx of [-1, 1]) ht.add(box(0.2, 3.2, 8, wp, sx * 3.6, 1.6, 0, 0.01));
    const bed = new THREE.Group(); bed.position.set(-0.6, 0, -1.4); ht.add(bed);
    bed.add(box(1.8, 0.45, 2.3, '#e8e4dc', 0, 0.35, 0, 0.012)); bed.add(box(1.85, 0.2, 1.5, '#5a7ab8', 0, 0.62, 0.4, 0.01)); bed.add(box(1.9, 1.2, 0.12, '#6a4a32', 0, 0.6, -1.15, 0.012));
    bed.add(box(0.8, 0.18, 0.45, '#f8f4ec', 0, 0.66, -0.75, 0.008));
    const ns = new THREE.Group(); ns.position.set(0.85, 0, -2.4); ht.add(ns); ns.add(box(0.6, 0.6, 0.5, '#6a4a32', 0, 0.3, 0, 0.008));
    ns.add(cylM(0.08, 0.1, 0.35, '#c8a040', 0, 0.78, 0, 0.005)); ns.add(cylM(0.15, 0.26, 0.3, '#f4e8c8', 0, 1.05, 0, 0.006));
    const night = canvasTex(256, 256, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1430'); g.addColorStop(0.6, '#1a2a50'); g.addColorStop(0.61, '#0a1a30'); g.addColorStop(1, '#06101e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(180, 60, 22, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,246,216,0.6)'; c.lineWidth = 4; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(170 - i * 3, 165 + i * 10); c.lineTo(190 + i * 3, 165 + i * 10); c.stroke(); } c.fillStyle = '#fff'; for (let i = 0; i < 30; i++) c.fillRect(hash(i, 1) * W, hash(i, 2) * H * 0.55, 2, 2); });
    const win = mesh(new THREE.PlaneGeometry(1.5, 1.6), glowMat('#ffffff', { map: night }), { cast: false }); win.position.set(2.0, 1.75, -2.88); ht.add(win);
    ht.add(box(1.7, 0.1, 0.16, '#e8e4dc', 2.0, 0.92, -2.85, 0.005)); for (const sx of [-1, 1]) ht.add(box(0.5, 2.0, 0.08, '#8a3a4a', 2.0 + sx * 1.05, 1.75, -2.8, 0.006));
    const chair = new THREE.Group(); chair.position.set(2.4, 0, -0.6); chair.rotation.y = -0.7; ht.add(chair);
    chair.add(box(0.7, 0.08, 0.6, '#2a2a2a', 0, 0.55, 0, 0.006)); chair.add(box(0.7, 0.5, 0.06, '#e8e0c8', 0, 0.9, -0.3, 0.006)); for (const sx of [-1, 1]) chair.add(box(0.05, 1.0, 0.05, '#c8a040', sx * 0.33, 0.5, 0, 0.003));
    const back = canvasTex(256, 64, (c, W, H) => { c.fillStyle = '#e8e0c8'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2a2a'; c.font = '900 34px "DejaVu Sans"'; c.textAlign = 'center'; c.fillText('DIRECTOR', W / 2, 44); });
    const bk = mesh(new THREE.PlaneGeometry(0.66, 0.2), toonMat('#ffffff', { map: back }), { cast: false }); bk.position.set(0, 0.95, -0.26); chair.add(bk);
  }

  // ================================================================ the cinema: the auditorium
  const ci = G.cinema;
  const SEATS = [];
  {
    const fl = mesh(new THREE.PlaneGeometry(16, 18), toonMat('#3a1a22'), { cast: false }); fl.rotation.x = -Math.PI / 2; ci.add(fl);
    const wallM = toonMat('#5a1e2a');
    ci.add(box(16, 7, 0.2, wallM, 0, 3.5, -9, 0.01)); for (const sx of [-1, 1]) ci.add(box(0.2, 7, 18, wallM, sx * 7.5, 3.5, 0, 0.01)); ci.add(box(16, 7, 0.2, wallM, 0, 3.5, 8, 0.01));
    const scrTex = canvasTex(512, 256, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9ad0f0'); g.addColorStop(0.45, '#d8eef8'); g.addColorStop(0.46, '#2f86b8'); g.addColorStop(1, '#14507a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 4; for (let i = 0; i < 30; i++) { const x = hash(i, 1) * W, y = H * 0.5 + hash(i, 2) * H * 0.5; c.beginPath(); c.moveTo(x - 20, y); c.quadraticCurveTo(x, y - 6, x + 20, y); c.stroke(); } });
    const scr = mesh(new THREE.PlaneGeometry(11, 5), glowMat('#ffffff', { map: scrTex }), { cast: false }); scr.position.set(0, 3.6, -8.85); ci.add(scr);
    for (const sx of [-1, 1]) { const cu = box(1.6, 6.4, 0.3, '#a81e2a', sx * 6.4, 3.3, -8.7, 0.01); ci.add(cu); for (let k = 0; k < 4; k++) ci.add(box(0.08, 6.4, 0.32, '#8a1a22', sx * (5.8 + k * 0.35), 3.3, -8.68, 0)); }
    for (let r = 0; r < 7; r++) for (let k = 0; k < 9; k++) { const x = -4.4 + k * 1.1, z = -3 + r * 1.5, y = r * 0.22; const s = new THREE.Group(); s.position.set(x, y, z); ci.add(s);
      s.add(box(0.95, 0.12, 0.7, '#c8322a', 0, 0.5, 0, 0.006)); s.add(box(0.95, 0.85, 0.12, '#c8322a', 0, 0.9, 0.38, 0.006)); s.add(box(0.95, 0.5, 0.6, '#2a1a1a', 0, 0.22, 0, 0)); SEATS.push([x, z, y]);
      if (k === 0) ci.add(box(11, y + 0.02, 1.5, '#3a1a22', 0, (y + 0.02) / 2, z, 0)); }
    const proj = mesh(new THREE.ConeGeometry(2.4, 18, 24, 1, true), glowMat('#cfe8ff', { transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide }), { cast: false });
    proj.rotation.x = -Math.PI / 2 + 0.12; proj.position.set(0, 4.8, -0.5); ci.add(proj);
  }
  const seatAt = (r, k) => SEATS[r * 9 + k];

  // ================================================================ the street at night, the queue round the block
  const sr = G.street;
  const bulbs = [];
  {
    const road = mesh(new THREE.PlaneGeometry(120, 10), toonMat('#3a3a44'), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 6); sr.add(road);
    const walk = mesh(new THREE.PlaneGeometry(120, 4), toonMat('#8a8a90'), { cast: false }); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.03, -0.5); sr.add(walk);
    const side = mesh(new THREE.PlaneGeometry(2.6, 40), toonMat('#8a8a90'), { cast: false }); side.rotation.x = -Math.PI / 2; side.position.set(8.25, 0.03, -20); sr.add(side);
    sr.add(box(120, 0.18, 0.3, '#b8b8c0', 0, 0.09, 1.5, 0.004));
    // the cinema facade with its marquee of bulbs
    const fac = new THREE.Group(); fac.position.set(0, 0, -2.6); sr.add(fac);
    fac.add(box(14, 9, 1, '#c8a878', 0, 4.5, -0.5, 0.02)); fac.add(box(13.6, 8.6, 18, '#b0906a', 0, 4.3, -10, 0.03)); fac.add(box(13.8, 0.4, 18.2, '#8a7050', 0, 8.7, -10, 0.01));
    for (let i = 0; i < 4; i++) fac.add(box(0.06, 1.4, 0.9, '#3a3a4a', 6.82, 5.5, -4 - i * 3.6, 0.004)); fac.add(box(14.2, 0.5, 1.2, '#a8322a', 0, 9.1, -0.5, 0.01));
    fac.add(box(4, 2.6, 0.1, '#2a1a12', 0, 1.3, 0.02, 0.008)); for (const sx of [-1, 1]) fac.add(box(1.6, 2.4, 0.12, '#f8e0a0', sx * 3.2, 1.6, 0.03, 0.006));
    const marq = new THREE.Group(); marq.position.set(0, 4.0, 1.0); fac.add(marq);
    marq.add(box(10, 1.9, 2.2, '#f4ecd8', 0, 0, 0, 0.02)); marq.add(box(10.2, 0.25, 2.4, '#c8322a', 0, 1.05, 0, 0.01)); marq.add(box(10.2, 0.25, 2.4, '#c8322a', 0, -1.05, 0, 0.01));
    const mt = canvasTex(1024, 192, (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1a'; c.font = '900 92px "DejaVu Sans"'; c.textAlign = 'center'; c.fillText('TONIGHT', W / 2, 92); c.fillStyle = '#c8222a'; c.font = '900 70px "DejaVu Sans"'; c.fillText('SOLD OUT', W / 2, 172); });
    const mtm = mesh(new THREE.PlaneGeometry(9.4, 1.6), glowMat('#ffffff', { map: mt }), { cast: false }); mtm.position.z = 1.12; marq.add(mtm);
    for (let i = 0; i < 30; i++) { const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), glowMat('#ffe08a'), { cast: false }); b.position.set(-4.9 + i * 0.338, i % 2 ? 1.05 : -1.05, 1.22); marq.add(b); bulbs.push(b); }
    const vert = new THREE.Group(); vert.position.set(0, 7.0, 0.6); fac.add(vert); vert.add(box(1.2, 4.2, 0.4, '#c8322a', 0, 0, 0, 0.012));
    const vt = canvasTex(128, 448, (c, W, H) => { c.fillStyle = '#c8322a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe08a'; c.font = '900 84px "DejaVu Sans"'; c.textAlign = 'center'; ['C', 'I', 'N', 'E'].forEach((ch, i) => c.fillText(ch, W / 2, 96 + i * 104)); });
    const vtm = mesh(new THREE.PlaneGeometry(1.0, 3.9), glowMat('#ffffff', { map: vt }), { cast: false }); vtm.position.z = 0.22; vert.add(vtm);
    const tb = F.ticketBooth('$2.50'); tb.position.set(-3.6, 0, -1.4); sr.add(tb);
    // the rest of the block and the corner
    for (let i = 0; i < 6; i++) { const x = 10 + i * 0.01, h = 6 + hash(i, 1) * 5; const bl = box(8, h, 8, ['#8a6a5a', '#6a5a6a', '#9a8a6a'][i % 3], (i < 3 ? -12 - i * 8.5 : 13.5), h / 2, i < 3 ? -6.6 : -8 - (i - 3) * 8.6, 0.02); sr.add(bl);
      for (let k = 0; k < 6; k++) { const w = mesh(new THREE.PlaneGeometry(0.9, 1.2), glowMat(hash(i * 7 + k, 3) > 0.4 ? '#ffd890' : '#3a3a4a'), { cast: false }); if (i < 3) { w.position.set(-12 - i * 8.5 - 2.6 + (k % 3) * 2.6, 3 + Math.floor(k / 3) * 2.4, -2.55); } else { w.position.set(9.45, 3 + Math.floor(k / 3) * 2.4, -8 - (i - 3) * 8.6 - 2.6 + (k % 3) * 2.6); w.rotation.y = -Math.PI / 2; } sr.add(w); } }
    for (const x of [-9, 9, 22]) { const lp = new THREE.Group(); lp.position.set(x, 0, 1.2); sr.add(lp); lp.add(cylM(0.08, 0.1, 4.4, '#2a2a30', 0, 2.2, 0, 0.006)); const hd = mesh(new THREE.SphereGeometry(0.25, 10, 8), glowMat('#ffe8b0'), { cast: false }); hd.position.y = 4.5; lp.add(hd); }
    const car = K.oldTruck({ paint: '#3a8a8a' }).group; car.position.set(-6, 0, 5); car.rotation.y = Math.PI / 2; sr.add(car);
  }
  // the queue: along the front and round the corner
  const QUEUE = Array.from({ length: 20 }, (_, i) => (i < 8 ? [-1.6 + i * 1.25, 0.1] : [8.2, -0.9 - (i - 8) * 1.2]));

  // ================================================================ the beach, summer 1975
  const bc = G.beach;
  const bsea = makeSea(bc, { size: 160, seg: 60, deep: '#2a8ab8', light: '#4aaad8', far: 700, farCol: '#2a80b0' });
  bsea.mesh.position.z = -86; bsea.far.position.z = -700;
  {
    const sand = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#ecd8a8'; c.fillRect(0, 0, W, H); for (let i = 0; i < 400; i++) { c.fillStyle = hash(i, 1) > 0.5 ? 'rgba(200,170,120,0.4)' : 'rgba(255,240,210,0.5)'; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 2, 2); } }, { repeat: [20, 10] });
    const sd = mesh(new THREE.PlaneGeometry(200, 90), toonMat('#ffffff', { map: sand }), { cast: false }); sd.rotation.x = -Math.PI / 2; sd.position.set(0, 0.05, 40); bc.add(sd);
    const wet = mesh(new THREE.PlaneGeometry(200, 3), toonMat('#c8b080'), { cast: false }); wet.rotation.x = -Math.PI / 2; wet.position.set(0, 0.06, -3.6); bc.add(wet);
    // umbrellas, towels, a lifeguard tower, a cooler, the boardwalk and the dunes
    const UMB = [[-6, 3, '#d8322a'], [-1.5, 5, '#2a7ab8'], [3.5, 2.5, '#f0c040'], [8, 4.5, '#3aa86a'], [-10, 6, '#e86aa0'], [12, 3, '#d8322a']];
    for (const [x, z, col] of UMB) { const u = new THREE.Group(); u.position.set(x, 0, z); bc.add(u); u.add(cylM(0.04, 0.04, 2.3, '#f4f0e8', 0, 1.15, 0, 0.004));
      const cn = outline(mesh(new THREE.ConeGeometry(1.4, 0.55, 12), toonMat(col)), 0.012); cn.position.y = 2.35; u.add(cn); const st = outline(mesh(new THREE.ConeGeometry(1.41, 0.56, 12, 1, true, 0, Math.PI / 6), toonMat('#ffffff')), 0); st.position.y = 2.35; u.add(st);
      const tw = box(0.9, 0.03, 1.8, ['#f4ecd8', '#5ac8f0', '#ff8a5a'][Math.abs(x | 0) % 3], 0.7, 0.07, 0.6, 0.004); u.add(tw); }
    const lg = new THREE.Group(); lg.position.set(-4, 0, 9); bc.add(lg);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) lg.add(box(0.12, 2.4, 0.12, '#f4f2ec', sx * 0.6, 1.2, sz * 0.5, 0.006));
    lg.add(box(1.5, 0.12, 1.3, '#f4f2ec', 0, 2.4, 0, 0.008)); lg.add(box(1.5, 0.9, 0.08, '#d8322a', 0, 2.9, -0.6, 0.006)); for (let i = 0; i < 4; i++) lg.add(box(1.3, 0.06, 0.06, '#f4f2ec', 0, 0.5 + i * 0.5, 0.55, 0.004));
    const flag = mesh(new THREE.PlaneGeometry(0.8, 0.5), toonMat('#d8322a', { side: THREE.DoubleSide }), { cast: false }); flag.position.set(0.4, 4.3, 0); lg.add(flag); lg.add(cylM(0.03, 0.03, 2.0, '#2a2a2a', 0, 3.5, 0, 0.003)); bc.userData.flag = flag;
    A.snowHills(bc, { seed: 12, n: 10, dist: 70, arc: Math.PI * 0.9, center: Math.PI, h: [4, 8], color: '#e0cc98', shade: '#d0bc88' });
    for (let i = 0; i < 12; i++) bc.add(box(1.8, 0.12, 0.4, '#a88a5a', -30 + i * 5.2, 0.4, 16, 0.006));
  }

  // ---------------------------------------------------------------- lighting rigs per set
  const sets = {
    sea: { group: se, env: { fog: ['#bcdcf0', 60, 420], hemi: ['#d8ecff', '#4a6a7a', 1.0], sun: ['#fff4e0', 2.0, [-8, 14, 10]], fill: ['#bfe0ff', 0.6, [6, 4, 10]], rim: ['#ffffff', 0.7, [-4, 6, -12]], exposure: 1.06, sat: 1.15, warm: 1.02, vig: 0.3, bloom: 0.5 }, apply: daySky('#3a7ac9', '#a9d0ee', '#f4ecd8') },
    seaGrey: { group: se, env: { fog: ['#a8b8c4', 40, 300], hemi: ['#c8d4e0', '#4a5a64', 1.0], sun: ['#e8eef4', 1.3, [-8, 14, 10]], fill: ['#b8c8d8', 0.6, [6, 4, 10]], rim: ['#ffffff', 0.5, [-4, 6, -12]], exposure: 1.06, sat: 0.95, warm: 0.96, vig: 0.38, bloom: 0.4 }, apply: () => { daySky('#7a8a9a', '#a8b8c4', '#c8d0d4')(); sun.visible = false; sunGlow.visible = false; } },
    seaDusk: { group: se, env: { fog: ['#e8a880', 60, 380], hemi: ['#ffd0b0', '#4a3a5a', 0.9], sun: ['#ffb070', 1.8, [-12, 6, -10]], fill: ['#8a8ad8', 0.5, [6, 4, 10]], rim: ['#ffc080', 1.2, [-4, 6, -14]], exposure: 1.06, sat: 1.18, warm: 1.12, vig: 0.4, bloom: 0.8 }, apply: () => { daySky('#3a4a8a', '#e88a6a', '#ffd090')(); } },
    under: { group: un, env: { fog: ['#1a7a9a', 4, 46], bg: '#1a7a9a', hemi: ['#a8e8ff', '#1a4a5a', 1.1], sun: ['#c8f0ff', 1.4, [2, 14, 4]], fill: ['#6ac8e8', 0.6, [-6, 3, 8]], rim: ['#d8ffff', 0.8, [0, 6, -10]], exposure: 1.08, sat: 1.1, warm: 0.92, vig: 0.5, bloom: 0.7, tint: '#e8fbff', shadows: false }, apply: indoor },
    under2: { group: un, env: { fog: ['#0c3e58', 3, 30], bg: '#0c3e58', hemi: ['#8ad8ff', '#0a2a3a', 0.95], sun: ['#c8f0ff', 1.2, [2, 14, 4]], fill: ['#4aa8c8', 0.5, [-6, 3, 8]], rim: ['#d8ffff', 0.9, [0, 6, -10]], exposure: 1.02, sat: 1.05, warm: 0.9, vig: 0.72, bloom: 0.8, tint: '#d8f4ff', shadows: false }, apply: indoor },
    shop: { group: sp, env: { fog: ['#3a3430', 20, 60], bg: '#2a2622', hemi: ['#fff0d8', '#4a4038', 0.9], sun: ['#ffe8c0', 1.4, [3, 10, 6]], fill: ['#ffc890', 0.6, [-6, 4, 8]], rim: ['#9ad8ff', 0.6, [4, 6, -10]], exposure: 1.08, sat: 1.1, warm: 1.06, vig: 0.42, bloom: 0.6, shadows: false }, apply: indoor },
    tank: { group: tk, env: { fog: ['#f0dcb0', 60, 300], hemi: ['#fff4e0', '#8a6a4a', 1.05], sun: ['#fff0d0', 2.2, [8, 14, 8]], fill: ['#ffe0b0', 0.6, [-6, 4, 10]], rim: ['#ffffff', 0.6, [-4, 6, -12]], exposure: 1.06, sat: 1.18, warm: 1.08, vig: 0.3, bloom: 0.55 }, apply: daySky('#3a86d8', '#9ad0f0', '#fff0c8') },
    office: { group: of, env: { fog: ['#3a2a20', 16, 50], bg: '#2a1e16', hemi: ['#ffe8c8', '#4a3424', 0.95], sun: ['#fff0d0', 1.3, [4, 9, 8]], fill: ['#ffc890', 0.6, [-5, 3, 6]], rim: ['#bfe0ff', 0.6, [2, 5, -8]], exposure: 1.08, sat: 1.12, warm: 1.08, vig: 0.42, bloom: 0.6, shadows: false }, apply: indoor },
    hwood: { group: hw, env: { fog: ['#e8d8c0', 16, 50], bg: '#e8d8c0', hemi: ['#fff8e8', '#8a7a5a', 1.1], sun: ['#fff4e0', 1.6, [3, 9, 6]], fill: ['#ffe0b0', 0.7, [-5, 3, 6]], rim: ['#ffffff', 0.6, [2, 5, -8]], exposure: 1.05, sat: 1.12, warm: 1.06, vig: 0.32, bloom: 0.5, shadows: false }, apply: indoor },
    hotel: { group: ht, env: { fog: ['#101420', 12, 40], bg: '#0a0e18', hemi: ['#6a7aa8', '#1a1420', 0.6], sun: ['#9ab0e8', 0.6, [3, 8, -6]], fill: ['#ffc080', 0.5, [2, 3, 2]], rim: ['#8aa8ff', 0.7, [-2, 5, -8]], exposure: 1.1, sat: 1.05, warm: 1.0, vig: 0.55, bloom: 0.8, shadows: false }, apply: indoor },
    cinema: { group: ci, env: { fog: ['#14080c', 14, 50], bg: '#0e0608', hemi: ['#6a8ab8', '#1a0a10', 0.55], sun: ['#bfe0ff', 1.0, [0, 6, -12]], fill: ['#9ac8ff', 0.7, [0, 4, -10]], rim: ['#ff8a6a', 0.4, [0, 5, 10]], exposure: 1.12, sat: 1.12, warm: 0.98, vig: 0.55, bloom: 0.8, shadows: false }, apply: indoor },
    street: { group: sr, env: { fog: ['#141a30', 30, 140], hemi: ['#7a8ac0', '#1a1a2a', 0.8], sun: ['#a8b8ff', 0.8, [-8, 12, 10]], fill: ['#ffc890', 0.9, [0, 4, 8]], rim: ['#ff9a6a', 0.8, [-4, 6, -8]], exposure: 1.12, sat: 1.14, warm: 1.04, vig: 0.45, bloom: 1.0 }, apply: nightSky('#060a1c', '#141e3e', '#3a3050') },
    beach: { group: bc, env: { fog: ['#d8ecf4', 60, 380], hemi: ['#fff8e8', '#8a7a5a', 1.1], sun: ['#fff4e0', 2.2, [6, 14, 10]], fill: ['#bfe0ff', 0.6, [-6, 4, 10]], rim: ['#ffffff', 0.6, [-4, 6, -12]], exposure: 1.04, sat: 1.18, warm: 1.06, vig: 0.28, bloom: 0.5 }, apply: daySky('#3a8ad8', '#a9d8f0', '#fff0d0') },
  };

  // a sandbar off the island, where the shark runs aground
  const SB = V(30, 0, -14);
  { const sb = mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), toonMat('#e0cc98'), { cast: false }); sb.scale.set(9, 0.55, 5); sb.position.copy(SB).setY(-0.1); se.add(sb);
    for (let i = 0; i < 5; i++) { const r = outline(mesh(new THREE.IcosahedronGeometry(0.4 + hash(i, 1) * 0.4, 0), toonMat('#7a7a70', { flatShading: true })), 0.012); r.position.set(SB.x - 5 + i * 2.4, 0.3, SB.z + 2.5 - hash(i, 2) * 5); se.add(r); } }

  // the shark hanging from the barge's arm (barge-local), with its cables
  const bW = (x, y, z) => { barge.updateMatrixWorld(true); return barge.localToWorld(V(x, y, z)); };
  function armShark(c, o = {}) {
    const y = o.y ?? 0.35, z = o.z ?? 5.6;
    const pos = bW(0, y, z), sh = sharkAt(shark, pos, { yaw: Math.PI / 2 + (o.yaw || 0), pitch: o.pitch || 0, roll: (o.roll || 0) + barge.rotation.z, jaw: o.jaw || 0, damage: o.damage, t: c.t, tail: o.tail || 0, hatch: o.hatch || 0, peel: o.peel, cradle: o.cradle });
    if (o.cables !== false) { const tip = bW(0, 3.55, 4.6); for (const dx of [-1.6, 1.6]) rope(tip, pos.clone().add(V(dx, 0.75, 0)), 0.02, '#2a2a2a'); }
    return sh;
  }
  const handOf = (c, side) => { c.root.updateMatrixWorld(true); return c.arms.find((a) => a.side === side).grip.getWorldPosition(V(0, 0, 0)); };
  // sit someone on a crate on the boat's deck (seat top 0.42 above the deck)
  function sitOnCrate(c, i, a, x, z, yo, o = {}) { place(crates[i], onBoat(x, 0.95, z, c.t), BOAT.yaw + yo); guyAt(a, c.t, onBoat(x, 0.95 + 0.42 - 0.14, z, c.t), { yaw: BOAT.yaw + yo, sit: 1, ...o }); }
  // the fin, crossing towards the low camera; the speedboat getting away
  const finP = (c) => W3('sea', lerp(-4.5, -12.2, c.u), 0, lerp(20, 26.8, c.u));
  const sbP = (c) => { const k = sstep(0, 1, c.u); return W3('sea', lerp(5.5, 22, k), 0, lerp(3.2, 12.2, k)); };
  const crewOnBarge = (c, list, o = {}) => list.forEach(([i, x, z, oo]) => { const p = bW(x, 0.62, z); guy(crew[i], c.t, 'sea', 0, 0, { ...o, ...oo }); crew[i].root.position.copy(p); });

  // ---------------------------------------------------------------- shots
  const shots = {
    // 0.15-3.42 "Tu tiburón gigante se hunde hasta el fondo del mar...": seen from the sea floor, the shark comes down at us
    hook: {
      set: 'under', dof: 0.003, hand: 0.012, cap: 0.82,
      cam: (c) => { const y = lerp(12.5, 2.4, sstep(0, 0.9, c.u)); return { pos: at('under', lerp(8.6, 5.6, c.u), lerp(2.4, 1.4, c.u), lerp(10.8, 7.0, c.u)), look: at('under', 0.4, y + 0.1, 0), fov: lerp(50, 44, c.u) }; },
      act(c) {
        underFx(c); school(c, W3('under', -3.5, 4, -5), 4, 1);
        const k = sstep(0, 0.9, c.u), y = lerp(12.5, 2.4, k), P = W3('under', 0, y, 0);
        sharkAt(shark, P, { yaw: Math.PI / 2 + 0.35, pitch: lerp(0.4, 0.08, k), roll: 0.15 * Math.sin(c.t * 1.3), jaw: 0.3 + 0.1 * Math.sin(c.t * 2), tail: 0.25 * Math.sin(c.t * 3), cradle: false });
        for (let i = 0; i < 20; i++) { const a = (c.t * 0.7 + i / 20) % 1; spr('bubble', P.clone().add(V((hash(i, 1) - 0.5) * 5, 0.8 + a * 7, (hash(i, 2) - 0.5) * 2.5)), 0.2 + 0.25 * hash(i, 3), { op: 1 - a * 0.6 }); }
        const top = W3('under', 0, 14.5, 0); for (const dx of [-1.6, 1.6]) rope(P.clone().add(V(dx, 0.7, 0)), top.clone().add(V(dx * 0.4, 0, 0)), 0.025, '#2a2a2a');
        if (c.u > 0.85) { const d = sstep(0.85, 1, c.u); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; spr('foam', W3('under', Math.cos(a) * (1.5 + 2.5 * d), 0.4 + 0.6 * d * hash(i, 4), Math.sin(a) * (1 + 1.6 * d)), 1.2 + 1.4 * d, { op: 0.9 - 0.4 * d, col: '#e8dcb8' }); } c.shake = 0.01 * (1 - d); }
        else c.shake = 0.002;
      },
    },
    // 3.42-5.51 "¡en su primera prueba en el mar!": on the surface only bubbles; on the camera boat, you and the crew stare
    hook2: {
      set: 'sea', dof: 0.0015, hand: 0.014, cap: 0.84,
      cam: (c) => { const x = lerp(1.6, 1.3, c.u), z = lerp(10.2, 9.6, c.u); return { pos: at('sea', x, 0.85 + 0.6 * waveH(x, z, c.t), z), look: at('sea', -0.2, 1.0, 4.0), fov: 50 }; },
      act(c) {
        seaUpdate(c);
        const B = bW(0, 0.05, 5.5);
        for (let i = 0; i < 26; i++) { const a = (c.t * 1.4 + i / 26) % 1; spr(i % 3 ? 'bubble' : 'foam', B.clone().add(V((hash(i, 1) - 0.5) * 3.2, 0.05 + a * 0.6, (hash(i, 2) - 0.5) * 1.8)), (i % 3 ? 0.3 : 0.9) * (1 - a * 0.5), { op: 1 - a * 0.7 }); }
        const tip = bW(0, 3.55, 4.6); for (const dx of [-0.35, 0.35]) hose(tip, B.clone().add(V(dx, -0.2, 0)), 0.25, 0.022, '#2a2a2a', 4);
        crewOnBarge(c, [[0, -1.2, 1.7, { yaw: 0.2, pose: 'flail', flail: 1, expr: 'shock', mouth: 0.5 }], [2, 1.3, 1.6, { yaw: -0.3, pose: 'facepalm', expr: 'shock', mouth: 0.3 }], [5, 0.1, 0.9, { yaw: 0, pose: 'open', expr: 'shock', mouth: 0.4 }]]);
      },
    },
    // "en el mar!": on the camera boat, you can't believe it
    hook2b: {
      set: 'sea', dof: 0.002, hand: 0.012, cap: 0.84,
      cam: (c) => { const h = onBoat(0.15, 2.45, 2.6, c.t); return { pos: at('sea', lerp(-1.4, -2.0, c.u), 2.3, lerp(1.4, 2.0, c.u)), look: [h.x, h.y, h.z], fov: 24 }; },
      focus: () => headW(steven),
      act(c) {
        seaUpdate(c);
        guyAt(steven, c.t, onBoat(0.15, 0.96, 2.6, c.t), { yaw: BOAT.yaw + 0.1, pose: 'flail', flail: 1, k: 0.8, expr: 'shock', mouth: 0.55, look: [0.1, 0] });
        rigAt(c, 0.95, 2.3, 0.1);
        guyAt(actors[2], c.t, onBoat(-0.85, 0.96, 1.6, c.t), { yaw: BOAT.yaw + 0.2, pose: 'open', expr: 'shock', mouth: 0.4 });
        spr('excl', headW(steven).add(V(0.0, 0.75, 0)), 0.3);
      },
    },
    // 5.51-8.47 "Eres Steven Spielberg, tienes 27 años": you, on the bow of the camera boat, the megaphone dropping
    title: {
      set: 'sea', dof: 0.002, hand: 0.012, cap: 0.84,
      cam: (c) => { const p = onBoat(lerp(0.35, 0.2, c.u), 2.3, lerp(-0.3, 0.2, c.u), c.t), l = onBoat(-0.15, 2.56, 2.5, c.t); return { pos: p.toArray(), look: l.toArray(), fov: 50 }; },
      focus: () => headW(steven),
      act(c) {
        seaUpdate(c); armShark(c, { y: 2.2, z: 4.4, jaw: 0.5, pitch: -0.1, roll: 0.2 });
        const sigh = sstep(0.45, 0.75, c.u);
        guyAt(steven, c.t, onBoat(-0.25, 0.96, 2.5, c.t), { yaw: BOAT.yaw + Math.PI + 0.1, pose: 'hold', expr: sigh > 0.5 ? 'tired' : 'angry', mouth: 0.15, look: [0.1, 0.05], headPitch: 0.12 * sigh, headRoll: 0.06 * Math.sin(c.t * 2) });
        holdIn(steven, megaphone, -1, { dy: -0.7 - 0.25 * sigh, f: 0.35, rx: -0.3 - 0.9 * sigh });
        rigAt(c, 0.85, 2.0, 0.2);
      },
    },
    // 8.47-11.67 "y estás rodando una película sobre un tiburón asesino.": your storyboard: a fierce shark, frame after frame
    title2: {
      set: 'sea', dof: 0.002, hand: 0.01, cap: 0.84,
      cam: (c) => { const p = onBoat(lerp(0.35, 0.2, c.u), lerp(2.05, 1.95, c.u), lerp(5.6, 4.9, c.u), c.t), l = onBoat(-0.2, 2.18, 2.2, c.t); return { pos: p.toArray(), look: l.toArray(), fov: 46 }; },
      act(c) {
        seaUpdate(c);
        guyAt(steven, c.t, onBoat(-0.2, 0.96, 2.2, c.t), { yaw: BOAT.yaw + 0.05, pose: 'hold', expr: 'smirk', mouth: 0.1, look: [0.1, 0.25], headPitch: 0.05 });
        holdIn(steven, storyboard, -1, { dy: -0.86, f: 0.5, r: 0, s: 1.35, rx: 0.08 }); const q = storyboard.position.clone(), r = rightOf(steven.root);
        reach(steven, -1, q.clone().addScaledVector(r, 0.42)); reach(steven, 1, q.clone().addScaledVector(r, -0.42));
        guyAt(actors[0], c.t, onBoat(0.9, 0.96, 0.2, c.t), { yaw: BOAT.yaw + 0.3, pose: 'idle', expr: 'neutral', look: [-0.3, 0] });
      },
    },
    // 11.67-15.63 "Es 1974, en una isla de Estados Unidos.": the island town and its lighthouse beyond the barge and the boat
    island: {
      set: 'sea', dof: 0, hand: 0.01, cap: 0.84,
      cam: { pos: at('sea', 10, 7.5, 19), to: at('sea', 8, 9, 15), look: at('sea', -2.5, 1.2, 4), lookTo: at('sea', -36, 8, -192), fov: 46, fovTo: 22, ease: 'io' },
      act(c) {
        seaUpdate(c); armShark(c, { y: 1.6 });
        crewOnBarge(c, [[0, -2.5, -0.5, { yaw: 0.5, pose: 'idle' }], [1, 2.6, 0.3, { yaw: -0.5, pose: 'point' }], [2, 0.5, 1.6, { yaw: 0, pose: 'hold' }]]);
        guyAt(steven, c.t, onBoat(0.1, 0.96, 2.4, c.t), { yaw: BOAT.yaw, pose: 'point', expr: 'happy' }); rigAt(c, 0.9, 2.2, 0.1);
        guyAt(actors[0], c.t, onBoat(-0.8, 0.96, 0.8, c.t), { yaw: BOAT.yaw, pose: 'idle' });
      },
    },
    // 15.63-18.59 "Tu tiburón es una máquina de casi ocho metros...": in the workshop, a tape measure runs nose to tail
    shop: {
      set: 'shop', dof: 0.0012, hand: 0.01, cap: 0.84,
      cam: { pos: at('shop', 6.4, 2.3, 3.4), to: at('shop', -2.1, 10.6, -1.0), look: at('shop', 3.3, 1.8, -0.9), lookTo: at('shop', 0.1, 1.2, -1.0), fov: 46, fovTo: 53, ease: 'io' },
      act(c) {
        sharkAt(shark, W3('shop', 0, 2.05, -1.0), { yaw: Math.PI / 2, jaw: 0.15 }); if (c.u > 0.3) for (const o of shopTop) o.visible = false;
        const w = sstep(0.05, 0.7, c.u), x = lerp(3.0, -4.3, w);
        guy(crew[0], c.t, 'shop', x, 0.25, { yaw: w < 0.99 ? -Math.PI / 2 : 0.6, pose: 'hold', walk: w > 0.01 && w < 0.99 ? 1 : 0, expr: 'happy', mouth: 0.2, look: [0.4, 0.1] });
        const nose = W3('shop', 3.9, 1.95, -1.0);
        guy(crew[3], c.t, 'shop', 4.75, -0.35, { face: [3.9, -1.0], pose: 'hold', expr: 'happy', mouth: 0.2 }); reach(crew[3], 1, nose); place(tape, handOf(crew[3], 1), 0);
        reach(crew[0], -1, W3('shop', x + 0.3, 1.75, -0.2)); rope(nose, handOf(crew[0], -1), 0.016, '#e8c83a');
        if (c.u > 0.68) { const k = sstep(0.68, 0.78, c.u); place(lenSign, W3('shop', 0.2, 3.3, -0.2), 0); lenSign.scale.set(1.5 * k, 0.75 * k, 1); }
        light(W3('shop', 0, 4, 2), '#fff0c0', 2.5, 12, 1.2);
      },
    },
    // 18.59-20.52 "y el equipo lo llama Bruce,": a sign is painted and hung on the frame; the crew cheer
    bruce: {
      set: 'shop', dof: 0.0015, hand: 0.012, cap: 0.84,
      cam: { pos: at('shop', -1.75, 1.55, 6.3), to: at('shop', -1.85, 1.45, 5.4), look: at('shop', -1.9, 1.35, -0.4), fov: 50 },
      act(c) {
        sharkAt(shark, W3('shop', 0, 2.05, -1.0), { yaw: Math.PI / 2, jaw: 0.2 });
        const pk = sstep(0, 0.62, c.u); bruceBoard.material.map = bruceTexs[Math.min(5, Math.floor(pk * 5.99))];
        place(bruceSign, W3('shop', -1.7, 0.78, -0.12), 0);
        const done = c.u > 0.66;
        guy(crew[1], c.t, 'shop', -2.95, 0.45, { face: done ? [-2.2, 5] : [-1.7, -0.1], pose: done ? 'cheer' : 'hold', expr: 'happy', mouth: done ? 0.45 : 0.15 });
        if (!done) { const bt = W3('shop', lerp(-2.4, -1.0, pk), 0.82 + 0.08 * Math.sin(c.t * 14), -0.05); place(brush, bt, 0, { rz: 0.5 }); reach(crew[1], -1, bt); }
        else place(brush, handOf(crew[1], -1), 0, { rz: 2.6 });
        guy(crew[2], c.t, 'shop', -1.05, 1.5, { face: [-1.6, 5], pose: done ? 'cheer' : 'hips', k: done ? 0.6 + 0.4 * Math.abs(Math.sin(c.t * 7)) : 1, expr: 'happy', mouth: done ? 0.5 : 0.1 });
        light(W3('shop', -1.5, 3, 2), '#fff0c0', 2.5, 10, 1.2);
      },
    },
    // 20.52-21.79 "como tu abogado.": the lawyer himself, same grin as the shark
    lawyer: {
      set: 'shop', dof: 0.002, hand: 0.01, cap: 0.84,
      cam: { pos: at('shop', 6.6, 2.0, 3.4), to: at('shop', 6.3, 2.0, 3.0), look: at('shop', 3.9, 1.85, -0.6), fov: 44 },
      act(c) {
        sharkAt(shark, W3('shop', 0, 2.05, -1.0), { yaw: Math.PI / 2, jaw: 0.35 });
        guy(lawyer, c.t, 'shop', 4.6, 0.2, { face: [7, 4], pose: 'hips', expr: 'happy', mouth: 0.5, headRoll: 0.08 * Math.sin(c.t * 4) });
        if (c.u > 0.3) spr('star', headW(lawyer).add(V(0.35, 0.3, 0.2)), 0.18 * (0.8 + 0.2 * Math.sin(c.t * 16)));
        light(W3('shop', 5, 3, 2), '#fff0c0', 2.5, 10, 1.2);
      },
    },
    // 21.79-23.31 "Lo probaron en agua dulce...": in a sunny Californian test tank, the shark snaps on cue
    tank: {
      set: 'tank', dof: 0.0015, hand: 0.012, cap: 0.84,
      cam: { pos: at('tank', 1.0, 2.1, 8.8), to: at('tank', 0.7, 1.9, 7.8), look: at('tank', 0.4, 1.3, -2.0), fov: 46 },
      act(c) {
        const j = 0.5 + 0.5 * Math.sin(c.t * 6), up = sstep(0, 0.35, c.u);
        const S = W3('tank', 0.4, 0.3 + 0.55 * up + 0.08 * Math.sin(c.t * 2), -1.6);
        sharkAt(shark, S, { yaw: 0.12, pitch: -0.12 * up, jaw: 0.5 * j, tail: 0.3 * Math.sin(c.t * 4), cradle: true });
        const tip = W3('tank', 0, 3.5, -1.7); for (const dx of [-0.5, 0.5]) rope(tip.clone().add(V(dx * 0.3, 0, 0)), S.clone().add(V(dx, 0.75, -0.6)), 0.018, '#2a2a2a');
        tk.userData.water.material.map.offset.set(c.t * 0.01, 0);
        for (let i = 0; i < 12; i++) { const a = (c.t * 1.6 + i / 12) % 1; spr(i % 3 ? 'drop' : 'foam', S.clone().add(V((hash(i, 1) - 0.5) * 2.2, -0.35 + Math.sin(a * Math.PI) * 1.0, 2.2 + (hash(i, 2) - 0.5) * 1.2)), (i % 3 ? 0.18 : 0.5) * (1 - a), { op: 1 - a }); }
        [[0, -3.6], [1, -2.2], [3, 2.6], [5, 4.0]].forEach(([i, x], k) => guy(crew[i], c.t + k * 0.3, 'tank', x, -5.9, { y: 0.5, face: [x * 0.8, 6], pose: 'cheer', k: 0.6 + 0.4 * Math.abs(Math.sin(c.t * 6 + k)), expr: 'happy', mouth: 0.35 }));
      },
    },
    // 23.31-24.75 "pero el mar es salado,": at sea, a wave breaks over the shark; salt glitters on its skin
    salt: {
      set: 'sea', dof: 0.0015, hand: 0.014, cap: 0.84,
      cam: { pos: at('sea', 6.2, 1.55, 9.6), to: at('sea', 5.5, 1.5, 9.0), look: at('sea', 2.4, 1.05, 5.6), fov: 42 },
      act(c) {
        seaUpdate(c, 1.6); armShark(c, { y: 0.85, jaw: 0.2 });
        const S = bW(2.4, 0.9, 5.6), k = sstep(0.05, 0.45, c.u);
        for (let i = 0; i < 22; i++) { const a = Math.min(1, k + hash(i, 3) * 0.3); spr(i % 2 ? 'drop' : 'foam', S.clone().add(V((hash(i, 1) - 0.5) * 3.5, -0.4 + Math.sin(a * Math.PI) * 2.0, 0.9 + (hash(i, 2) - 0.2) * 1.4)), (i % 2 ? 0.22 : 0.75) * (1 - a * 0.5), { op: 1 - a * a }); }
        if (c.u > 0.35) { const g = sstep(0.35, 0.6, c.u); for (let i = 0; i < 26; i++) spr('salt', S.clone().add(V((hash(i, 4) - 0.5) * 3.2, -0.3 + hash(i, 5) * 1.0, 0.8 + hash(i, 6) * 0.25)), (0.11 + 0.09 * hash(i, 7)) * g * (0.7 + 0.3 * Math.sin(c.t * 12 + i)), { rot: c.t * 2 + i }); }
      },
    },
    // 24.75-27.19 "y la sal se come sus motores.": the motor pulled out on the barge deck, rusting before your eyes, sparking
    rust: {
      set: 'sea', dof: 0.003, hand: 0.01, cap: 0.84,
      cam: (c) => { const p = bW(lerp(3.7, 3.35, c.u), lerp(1.45, 1.35, c.u), lerp(0.75, 0.55, c.u)), l = bW(1.15, 0.92, -0.45); return { pos: p.toArray(), look: l.toArray(), fov: 40 }; },
      act(c) {
        seaUpdate(c); armShark(c, { y: 1.8, hatch: 1 });
        const G0 = bW(1.0, 0.62, -0.5); place(guts, G0, barge.rotation.y + 0.35);
        const r = sstep(0.05, 0.85, c.u); rustOver.map = RUST[Math.min(5, Math.floor(r * 5.99))];
        rustM.color.set('#7a8088').lerp(new THREE.Color('#6a4a36'), r * 0.6); brassM.color.set('#c8a040').lerp(new THREE.Color('#8a5a2a'), r * 0.7);
        const uu = Math.min(c.u, 0.833), spin = 9 * (uu - 0.6 * uu * uu) + (c.u > 0.7 ? 0.04 * Math.sin(c.t * 40) : 0);
        guts.userData.gears.forEach((g, i) => { g.rotation.x = (i ? -1.6 : 1) * spin; });
        guts.userData.pist.forEach((p, i) => { p.position.y = 0.52 + 0.06 * Math.sin(spin * 2 + i * 1.6); });
        if (c.u > 0.6) { const G1 = G0.clone().add(V(0, 0.55, 0)); for (let i = 0; i < 7; i++) spr('spark', G1.clone().add(V(-0.3 + hash(i, 1) * 0.6, hash(i + Math.floor(c.t * 12), 2) * 0.2, 0.1 + hash(i, 3) * 0.3)), 0.1 + 0.1 * hash(i + Math.floor(c.t * 20), 3)); spr('smoke', G1.clone().add(V(0, 0.2 + (c.u - 0.6) * 1.5, 0)), 0.4 + (c.u - 0.6) * 1.2, { op: 0.75 }); }
      },
    },
    // 27.19-29.31 "Un día le revientan las mangueras.": the hoses burst; jets of water soak the crew
    broken: {
      set: 'sea', dof: 0.0015, hand: 0.014, cap: 0.84,
      cam: { pos: at('sea', 3.6, 2.5, 10.2), to: at('sea', 3.1, 2.4, 9.4), look: at('sea', 0.1, 2.0, 3.4), fov: 46 },
      act(c) {
        seaUpdate(c); armShark(c, { y: 0.9, jaw: 0.1, cables: false });
        const tip = bW(0, 3.55, 4.6); for (const dx of [-1.6, 1.6]) rope(tip, bW(dx, 1.65, 5.6), 0.02, '#2a2a2a');
        const R0 = bW(1.2, 1.05, -1.2), L0 = bW(1.25, 0.66, 1.9), T0 = bW(0.35, 3.55, 2.1), T1 = bW(0.25, 3.45, 4.3), S0 = bW(0.3, 1.75, 5.3);
        const M = bW(0.28, 2.6, 4.8), burst = c.u > 0.12, b = sstep(0.12, 0.25, c.u);
        hose(R0, L0, 0.05, 0.06, '#1e1e22', 4); hose(L0, T0, 0.0, 0.06, '#1e1e22', 3); hose(T0, T1, 0.12, 0.06, '#1e1e22', 3);
        if (!burst) hose(T1, S0, 0.0, 0.06, '#1e1e22', 3); else { const wob = 0.25 * Math.sin(c.t * 18); rope(T1, M.clone().add(V(wob, 0.1, 0)), 0.06, '#1e1e22'); rope(S0, M.clone().add(V(-wob, -0.25, 0.1)), 0.06, '#1e1e22'); }
        if (burst) { for (let i = 0; i < 46; i++) { const a = (c.t * 2.4 + i / 46) % 1, d = V(Math.sin(i * 2.3) * 0.8 - 0.2, 0.5 + 0.5 * hash(i, 4), -1.0 + Math.cos(i * 1.7) * 0.4); spr(i % 3 ? 'drop' : 'foam', M.clone().addScaledVector(d, a * 3.8 * b).add(V(0, -a * a * 2.4, 0)), (i % 3 ? 0.24 + 0.14 * (1 - a) : 0.8 * (1 - a) + 0.3), { op: 1 - a * 0.5 }); } spr('foam', M, 0.9 + 0.2 * Math.sin(c.t * 30)); }
        crewOnBarge(c, [[0, 0.5, 1.6, { yaw: 0.1, pose: burst ? 'flail' : 'hold', flail: burst ? 1 : 0, expr: burst ? 'shock' : 'neutral', mouth: burst ? 0.55 : 0 }], [2, -1.3, 1.2, { yaw: 0.5, pose: burst ? 'facepalm' : 'idle', expr: burst ? 'shock' : 'neutral', mouth: burst ? 0.3 : 0 }]]);
        if (burst) { spr('sweat', headW(crew[0]).add(V(0.35, 0.35, 0)), 0.2); for (let i = 0; i < 6; i++) { const a = (c.t * 1.8 + i / 6) % 1; spr('drop', headW(crew[0]).add(V((hash(i, 5) - 0.5) * 0.8, 0.5 - a * 1.6, 0.3)), 0.12, { op: 1 - a }); } }
        c.shake = burst ? 0.004 : 0;
      },
    },
    // 29.31-31.07 "Otro, se le estropea la piel.": hoisted out, its skin peels; a piece comes off in a hand
    broken2: {
      set: 'seaGrey', dof: 0.002, hand: 0.012, cap: 0.84,
      cam: { pos: at('sea', 4.4, 2.8, 0.4), to: at('sea', 4.0, 2.75, 0.8), look: at('sea', 0.6, 2.25, 4.1), fov: 40 },
      act(c) {
        seaUpdate(c, 0.8); armShark(c, { y: 2.3, z: 4.1, damage: true, jaw: 0.15, peel: 0.3 + 1.0 * sstep(0.15, 0.6, c.u), cradle: false });
        // a strip of skin tears off and drops into the water
        const k = sstep(0.45, 0.95, c.u), P0 = bW(1.2, 2.3, 3.25);
        place(skinPiece, P0.clone().add(V(0.3 * k, -2.4 * k * k, -0.4 * k)), 0.3, { rx: 0.4 + 2.5 * k, rz: 1.5 * k });
        if (k > 0.85) for (let i = 0; i < 6; i++) spr('drop', bW(1.5 + (hash(i, 1) - 0.5), 0.2 + 0.6 * hash(i, 2) * (1 - k), 2.9), 0.18, { op: (1 - k) * 6 });
      },
    },
    // 31.07-33.15 "Y otro, se queda varado.": stranded on a sandbar, the crew shoving with poles
    broken3: {
      set: 'seaGrey', dof: 0.0012, hand: 0.012, cap: 0.84,
      cam: { pos: at('sea', SB.x + 3.2, 2.5, SB.z - 5.6), to: at('sea', SB.x + 2.6, 2.4, SB.z - 4.9), look: at('sea', SB.x + 0.0, 1.5, SB.z + 1.0), fov: 50 },
      act(c) {
        seaUpdate(c, 0.8); barge.visible = false; boat.visible = false;
        sharkAt(shark, W3('sea', SB.x, 0.72, SB.z), { yaw: Math.PI / 2 + 0.3, roll: 0.22, jaw: 0.3, cradle: true });
        const push = Math.sin(c.t * 5) * 0.1;
        [[0, -1.4, 1.5], [1, 0.1, 1.75], [2, 1.5, 1.45]].forEach(([i, dx, dz], k) => guy(crew[i], c.t + k, 'sea', SB.x + dx, SB.z + dz, { y: 0.35, face: [SB.x + dx * 0.6, SB.z], pose: 'hold', k: 0.8, lean: 0.35 + push, expr: 'angry', mouth: 0.3 + 0.2 * Math.abs(Math.sin(c.t * 5 + k)) }));
        crew.slice(0, 3).forEach((p) => { reach(p, -1, headW(p).add(fwd(p.root).multiplyScalar(0.7)).add(V(0, -0.5, 0))); reach(p, 1, headW(p).add(fwd(p.root).multiplyScalar(0.7)).add(V(0, -0.45, 0))); });
        for (let i = 0; i < 3; i++) spr('sweat', headW(crew[i]).add(V(0.3, 0.35, 0)), 0.16);
      },
    },
    // 33.15-36.18 "Mientras, los actores esperan en el barco...": cards on the deck, a nap, a green face at the rail
    wait: {
      set: 'sea', dof: 0.002, hand: 0.012, cap: 0.84,
      cam: (c) => { const p = onBoat(lerp(4.6, 4.2, c.u), lerp(2.3, 2.2, c.u), lerp(3.1, 2.4, c.u), c.t), l = onBoat(0.1, 1.95, 0.6, c.t); return { pos: p.toArray(), look: l.toArray(), fov: 50 }; },
      act(c) {
        seaUpdate(c);
        sitOnCrate(c, 0, actors[0], 0.35, 1.6, 2.2, { pose: 'hold', expr: 'bored', look: [0, -0.3], headPitch: 0.15 }); holdIn(actors[0], cards, -1, { dy: -0.5, f: 0.32, rx: -0.6 });
        sitOnCrate(c, 1, actors[1], -0.6, 0.4, 1.4, { pose: 'idle', expr: 'tired', blink: 1, headRoll: 0.35, headPitch: 0.2 });
        for (let i = 0; i < 3; i++) { const a = (c.t * 0.7 + i / 3) % 1; spr('zz', headW(actors[1]).add(V(0.3 + a * 0.4, 0.45 + a * 0.6, 0)), 0.14 + a * 0.12, { op: 1 - a }); }
        guyAt(actors[2], c.t, onBoat(1.05, 0.96, -0.3, c.t), { yaw: BOAT.yaw + Math.PI / 2, pose: 'idle', lean: 0.45, look: [0, -0.5] });
        actors[2].drawFace({ expr: 'sad', mouth: 0.25, blink: 0, look: [0, -0.5] }); actors[2]._fk = ''; actors[2].headMesh.material.color.set('#b8dca0');
        spr('sweat', headW(actors[2]).add(V(0.25, 0.3, 0.2)), 0.16);
      },
    },
    // 36.18-37.99 "horas y horas.": from the mast, the shadows swing round; the clock spins
    wait2: {
      set: 'seaGrey', dof: 0.001, hand: 0.008, cap: 0.84,
      cam: (c) => { const p = onBoat(lerp(2.6, 2.2, c.u), lerp(6.6, 7.2, c.u), lerp(4.6, 4.0, c.u), c.t), l = onBoat(0.1, 1.1, 0.8, c.t); return { pos: p.toArray(), look: l.toArray(), fov: 46 }; },
      act(c) {
        seaUpdate(c, 0.7);
        sitOnCrate(c, 0, actors[0], 0.55, 1.5, Math.PI - 0.5, { pose: 'idle', expr: 'tired', headRoll: 0.4, blink: 1 });
        sitOnCrate(c, 1, actors[1], -0.65, 0.7, Math.PI + 0.4, { pose: 'idle', expr: 'tired', blink: 1, headRoll: -0.35 });
        sitOnCrate(c, 2, actors[2], 1.0, -0.1, -Math.PI / 2, { pose: 'idle', expr: 'bored', headPitch: 0.3 });
        guyAt(steven, c.t, onBoat(-0.4, 0.96, 2.5, c.t), { yaw: BOAT.yaw + 0.6, pose: 'hold', expr: 'bored', look: [0, -0.3] }); holdIn(steven, watch, 1, { dy: -0.55, f: 0.3, r: 0.1 });
        spr('clock', onBoat(0.1, 3.4, 1.0, c.t), 1.1, { rot: -c.t * 9, depthTest: false });
      },
    },
    // 37.99-40.91 "El rodaje iba a durar 55 días...": the wall calendar in the production office
    days: {
      set: 'office', dof: 0.002, hand: 0.01, cap: 0.84,
      cam: { pos: at('office', 0.05, 1.7, 0.6), to: at('office', -0.1, 1.72, 0.15), look: at('office', -0.15, 1.75, -3.4), fov: 50, ease: 'io' },
      act(c) {
        calPage.material.map = CALS[0];
        guy(producer, c.t, 'office', 0.45, -2.95, { face: [0.2, 1], pose: 'hold', expr: 'happy', mouth: 0.25, headYaw: 0.25 * Math.sin(c.t * 1.5), look: [-0.2, 0] });
        reach(producer, -1, W3('office', -0.2, 2.0 + 0.05 * Math.sin(c.t * 6), -3.3));
        light(W3('office', 0, 2.6, -1), '#ffe0b0', 2, 8, 1.3);
      },
    },
    // 40.91-43.35 "y dura 159.": the pages fly off, month after month
    days2: {
      set: 'office', dof: 0.002, hand: 0.016, cap: 0.84,
      cam: { pos: at('office', 0.35, 1.85, -0.45), to: at('office', 0.2, 1.85, -0.75), look: at('office', -0.55, 2.05, -3.4), fov: 44 },
      act(c) {
        const k = Math.min(5, Math.floor(c.u * 7)); calPage.material.map = CALS[k];
        for (let i = 0; i < 10; i++) { const a = (c.u * 4 + i / 10) % 1; spr('page', W3('office', -0.6 + a * (1.2 + hash(i, 1)), 2.0 + Math.sin(a * 3) * 0.6 + a * 0.5, -3.3 + a * 2.2), 0.3 + a * 0.3, { rot: a * 6 + i, op: 1 - a * 0.4 }); }
        guy(producer, c.t, 'office', 0.9, -2.2, { face: [-0.6, -3.4], pose: 'flail', expr: 'shock', mouth: 0.5, headYaw: 0.5, look: [0.4, 0.1] });
        light(W3('office', 0, 2.6, -1), '#ffe0b0', 2, 8, 1.3);
      },
    },
    // 43.35-46.39 "El presupuesto se dispara: más del doble.": the safe swings open and the money flies out
    money: {
      set: 'office', dof: 0.002, hand: 0.014, cap: 0.84,
      cam: { pos: at('office', 1.15, 1.55, 1.4), to: at('office', 1.4, 1.5, 0.75), look: at('office', 2.5, 1.35, -1.9), fov: 46, ease: 'io' },
      act(c) {
        of.userData.safeDoor.rotation.y = -1.9 * sstep(0.05, 0.3, c.u);
        if (c.u > 0.2) for (let i = 0; i < 24; i++) { const a = (c.t * 0.9 + i / 24) % 1; spr('bill', W3('office', 3.3 + (hash(i, 1) - 0.6) * a * 3.5, 0.9 + Math.sin(a * 2.6) * 1.5 + a * 0.6, -2.0 + a * 2.2), 0.3, { rot: a * 8 + i, op: 1 - a * 0.3 }); }
        guy(producer, c.t, 'office', 2.05, -1.55, { face: [1.2, 1.2], pose: 'hold', expr: 'shock', mouth: 0.45, look: [0, 0.1] });
        holdIn(producer, calc, -1, { dy: -0.5, f: 0.34, rx: -1.0 }); spr('sweat', headW(producer).add(V(-0.35, 0.3, 0)), 0.18 + 0.03 * Math.sin(c.t * 10));
        light(W3('office', 2.0, 2.4, 0.2), '#ffe0b0', 2.5, 8, 1.3);
      },
    },
    // 46.39-48.86 "En Hollywood ya hablan de desastre.": the trade paper, held up in a sunny office; on the phone, heads shake
    night: {
      set: 'hwood', dof: 0.002, hand: 0.01, cap: 0.84,
      cam: { pos: at('hwood', -0.35, 1.75, 3.0), to: at('hwood', -0.33, 1.7, 2.3), look: at('hwood', -0.3, 1.5, -2.4), fov: 42 },
      act(c) {
        guy(exec1, c.t, 'hwood', -0.62, -2.35, { face: [-0.2, 2], pose: 'hold', expr: 'smirk', mouth: 0.2, look: [0.2, 0] });
        const q = headW(exec1).add(V(0.12, -0.6, 0.5)); place(paper, q, 0, { rx: -0.08, s: 1.3 }); reach(exec1, -1, q.clone().add(V(0.3, -0.2, 0))); reach(exec1, 1, q.clone().add(V(-0.3, -0.2, 0)));
        guy(exec2, c.t, 'hwood', 0.72, -2.5, { face: [0.3, 2], pose: 'hold', expr: 'smirk', talk: 1, mouth: 0.3 * Math.abs(Math.sin(c.t * 8)), headYaw: 0.25 * Math.sin(c.t * 5) });
        holdPhone(exec2, handsetP[0], -1);
      },
    },
    // 48.86-51.99 "Y tú crees que nunca volverás a dirigir.": your hotel room at night, awake on the bed
    night2: {
      set: 'hotel', dof: 0.002, hand: 0.008, cap: 0.84,
      cam: { pos: at('hotel', 0.6, 1.7, 2.6), to: at('hotel', 0.1, 1.65, 1.5), look: at('hotel', -0.55, 1.85, -0.5), fov: 44, ease: 'io' },
      act(c) {
        guy(steven, c.t, 'hotel', -0.6, -0.5, { y: 0.72, face: [0.3, 3], sit: 1, pose: 'idle', expr: 'sad', look: [0, 0.45], lean: 0.3, headPitch: 0.25 + 0.05 * Math.sin(c.t * 0.8), blink: blinkAt(c.t) });
        light(W3('hotel', 0.85, 1.4, -2.2), '#ffc070', 2.4, 5, 1.6); light(W3('hotel', 2.0, 1.8, -2.4), '#8aa8ff', 1.5, 6, 1.4);
      },
    },
    // 51.99-53.79 "Entonces decides algo:": morning on the deck, a light goes on
    idea: {
      set: 'sea', dof: 0.002, hand: 0.012, cap: 0.84,
      cam: (c) => { const p = onBoat(lerp(0.35, 0.25, c.u), lerp(1.55, 1.6, c.u), lerp(4.9, 4.5, c.u), c.t), l = onBoat(-0.1, 2.75, 2.0, c.t); return { pos: p.toArray(), look: l.toArray(), fov: 48 }; },
      focus: () => headW(steven),
      act(c) {
        seaUpdate(c);
        const on = c.u > 0.32;
        guyAt(steven, c.t, onBoat(-0.1, 0.96, 2.0, c.t), { yaw: BOAT.yaw + 0.1, pose: on ? 'point' : 'hold', from: 'hold', k: sstep(0.32, 0.45, c.u), expr: on ? 'happy' : 'sad', look: [0, on ? 0.3 : 0.4], headPitch: on ? -0.12 : 0.15 });
        if (on) { const g = sstep(0.32, 0.42, c.u); spr('glow', headW(steven).add(V(0, 0.85, 0)), 1.2 * g, { op: 0.5, col: '#ffe890' }); spr('bulb', headW(steven).add(V(0, 0.85, 0)), 0.45 * g + 0.03 * Math.sin(c.t * 12)); }
      },
    },
    // 53.79-55.63 "si el tiburón no funciona...": over your shoulder, the shark hangs crooked from its arm, mouth agape
    idea2: {
      set: 'seaGrey', dof: 0.0015, hand: 0.012, cap: 0.84,
      cam: (c) => { const p = onBoat(lerp(-0.85, -0.7, c.u), 2.2, lerp(0.6, 1.0, c.u), c.t); return { pos: p.toArray(), look: bW(0, 1.2, 5.0).toArray(), fov: lerp(30, 26, c.u) }; },
      act(c) {
        seaUpdate(c, 0.8); armShark(c, { y: 1.3, jaw: 0.55, pitch: 0.25, roll: 0.35, damage: true, cradle: false });
        guyAt(steven, c.t, onBoat(0.1, 0.96, 2.0, c.t), { yaw: BOAT.yaw, pose: 'hips', expr: 'bored', look: [0, 0] });
        crewOnBarge(c, [[0, -1.2, 1.6, { yaw: 0.2, pose: 'shrug', expr: 'sad' }]]);
      },
    },
    // 55.63-57.03 "no lo enseñarás.": a tarp falls over it
    idea3: {
      set: 'seaGrey', dof: 0.0015, hand: 0.012, cap: 0.84,
      cam: { pos: at('sea', -3.6, 2.6, 13.0), to: at('sea', -3.3, 2.5, 12.2), look: at('sea', 0.2, 1.4, 4.8), fov: 40 },
      act(c) {
        seaUpdate(c, 0.8); armShark(c, { y: 1.3, jaw: 0.55, pitch: 0.25, roll: 0.35, cables: true });
        const S = bW(0, 1.3, 5.6), d = sstep(0.05, 0.4, c.u); place(tarp, S.clone().add(V(0, lerp(4.5, 0.1, d), 0)), Math.PI / 2, { s: lerp(0.7, 1, d) });
        crewOnBarge(c, [[0, -1.5, 1.8, { yaw: 0.3, pose: 'cheer', expr: 'happy' }], [2, 1.6, 1.8, { yaw: -0.3, pose: 'hold', expr: 'happy' }]]);
        guyAt(steven, c.t, onBoat(0.1, 0.96, 2.6, c.t), { yaw: BOAT.yaw, pose: 'point', expr: 'smirk' });
      },
    },
    // 57.03-58.39 "Solo una aleta...": low on the water, a fin cuts towards us
    fin: {
      set: 'seaGrey', dof: 0.002, hand: 0.012, cap: 0.84,
      cam: (c) => { const P = finP(c); return { pos: at('sea', lerp(-14, -14.3, c.u), 0.8, lerp(34, 33.3, c.u)), look: [P.x, 0.65, P.z], fov: 38 }; },
      act(c) {
        seaUpdate(c, 0.6); barge.visible = false; boat.visible = false;
        const P = finP(c); P.y = waveH(P.x, P.z, c.t, 0.6) - 0.1; const d = V(-7.7, 0, 6.8).normalize();
        place(finOnly, P, Math.atan2(d.x, d.z));
        for (let i = 0; i < 12; i++) { const a = i / 12; spr('foam', P.clone().setY(0.12).addScaledVector(d, -0.6 - a * 4.5).add(V(Math.sin(i * 2) * 0.3 * a, 0, 0)), 0.7 * (1 - a) + 0.2, { op: 1 - a }); }
      },
    },
    // 58.39-59.86 "una cámara bajo el agua...": from below, gliding up towards a swimmer's kicking legs
    pov: {
      set: 'under2', dof: 0.002, hand: 0.02, cap: 0.82,
      cam: { pos: at('under', 1.0, 8.6, 3.0), to: at('under', 0.3, 11.2, -0.6), look: at('under', 0, 13.0, -2.2), fov: 50, ease: 'in' },
      act(c) {
        underFx(c); school(c, W3('under', 4, 9, -4), 3, 1.4); un.userData.surfM.color.set('#3a7a98');
        guy(swimmer, c.t, 'under', 0, -2.2, { y: 12.6, yaw: 0.3, pose: 'run', run: 1, expr: 'happy' });
        for (let i = 0; i < 6; i++) { const a = (c.t * 1.5 + i / 6) % 1; spr('bubble', W3('under', (hash(i, 1) - 0.5) * 1.2, 12.6 + a * 1.4, -2.2 + (hash(i, 2) - 0.5)), 0.1, { op: 1 - a }); }
      },
    },
    // 59.86-62.15 "y el público imagina lo peor.": the audience screams; popcorn flies
    audience: {
      set: 'cinema', dof: 0.002, hand: 0.014, cap: 0.84,
      cam: { pos: at('cinema', 0.6, 2.0, -6.4), to: at('cinema', 0.3, 1.9, -5.6), look: at('cinema', 0, 1.3, 0.5), fov: 48 },
      act(c) {
        const jump = sstep(0.1, 0.25, c.u);
        const who = [[0, 3, pub[0]], [0, 4, pub[1]], [0, 5, kids[0]], [1, 2, pub[2]], [1, 4, pub[3]], [1, 6, pub[4]], [2, 3, pub[5]], [2, 5, pub[6]], [3, 4, pub[7]], [0, 6, pub[8]]];
        who.forEach(([r, k, p], i) => { const [x, z, y] = seatAt(r, k); guy(p, c.t + i, 'cinema', x, z, { y: y + 0.42 + 0.1 * jump * Math.abs(Math.sin(c.t * 9 + i)), yaw: Math.PI, sit: 1, pose: i % 3 === 0 ? 'flail' : i % 3 === 1 ? 'facepalm' : 'open', k: 0.4 + 0.6 * jump, expr: 'shock', mouth: 0.6 * jump, look: [0, 0.2] }); });
        for (let i = 0; i < 12; i++) { const a = (c.u * 1.6 + i / 12) % 1; if (c.u > 0.12) spr('popcorn', W3('cinema', -2 + hash(i, 1) * 4, 1.8 + Math.sin(a * Math.PI) * 1.6, -2.5 + hash(i, 2) * 3), 0.14, { rot: a * 5 }); }
        light(W3('cinema', 0, 3, -6), '#9ad0ff', 3 + 0.8 * Math.sin(c.t * 7), 14, 1.2);
      },
    },
    // 62.15-66.05 "El último día, te escapas en una lancha antes de la última toma...": a speedboat, a wave goodbye
    lastday: {
      set: 'seaDusk', dof: 0.0012, hand: 0.012, cap: 0.84,
      cam: (c) => { const P = sbP(c), f = V(16.5, 0, 9).normalize(), sd = V(-f.z, 0, f.x); return { pos: P.clone().addScaledVector(f, lerp(6.5, 5.2, c.u)).addScaledVector(sd, lerp(1.8, 1.2, c.u)).add(V(0, 1.9, 0)).toArray(), look: P.clone().add(V(0, 1.35, 0)).addScaledVector(f, -0.6).toArray(), fov: 44 }; },
      focus: () => headW(steven),
      act(c) {
        seaUpdate(c, 0.8);
        const P = sbP(c); P.y = waveH(P.x, P.z, c.t, 0.8) * 0.5 + 0.05;
        const f = V(16.5, 0, 9).normalize(), yaw = Math.atan2(f.x, f.z); place(speedboat, P, yaw, { rx: -0.1 * sstep(0, 0.3, c.u) });
        const back = c.u > 0.35 && c.u < 0.72;
        guyAt(steven, c.t, P.clone().add(V(0, 0.45, 0)), { yaw, pose: c.u > 0.55 ? 'wave' : 'hold', expr: 'smirk', mouth: 0.25, headYaw: back ? 0.55 * sstep(0.35, 0.45, c.u) : 0, look: [back ? -0.6 : 0, 0] });
        for (let i = 0; i < 14; i++) { const a = i / 14; spr('foam', P.clone().setY(0.15).addScaledVector(f, -2.2 - a * 5).add(V(Math.sin(i * 3) * a * 0.8, 0, 0)), 0.9 * (1 - a) + 0.25, { op: 1 - a }); }
        crewOnBarge(c, [[0, 2.6, -1.4, { yaw: 2.2, pose: 'point', expr: 'shock' }], [1, 3.6, -0.4, { yaw: 2.0, pose: 'hold', expr: 'angry' }]]);
        place(bucket[0], hands(crew[1])[1].add(V(0, -0.25, 0)), 0);
      },
    },
    // 66.05-68.07 "por si el equipo te tira al agua.": the crew with their buckets ready... too late
    lastday2: {
      set: 'seaDusk', dof: 0.0015, hand: 0.012, cap: 0.84,
      cam: { pos: at('sea', 6.2, 1.5, -6.2), to: at('sea', 5.6, 1.6, -5.6), look: at('sea', 0.6, 1.55, -0.8), fov: 46 },
      act(c) {
        seaUpdate(c, 0.8);
        const late = c.u > 0.45;
        crewOnBarge(c, [[0, -0.4, -0.8, { yaw: 2.4, pose: late ? 'shrug' : 'hold', expr: late ? 'angry' : 'smirk', mouth: 0.2 }], [1, 1.2, -1.2, { yaw: 2.4, pose: 'hold', expr: late ? 'angry' : 'smirk', mouth: 0.25 }], [5, 2.6, -0.5, { yaw: 2.4, pose: late ? 'facepalm' : 'hold', expr: late ? 'sad' : 'smirk' }]]);
        [0, 1, 2].forEach((i) => { const cc = crew[[0, 1, 5][i]]; const h = hands(cc); const q = h[0].add(h[1]).multiplyScalar(0.5).add(V(0, late ? -0.2 : 0.25, 0)); place(bucket[i], q, 0, { rz: late && i === 1 ? -2.2 * sstep(0.5, 0.65, c.u) : 0 }); if (!late) { reach(cc, -1, q.clone().add(V(0.12, 0.1, 0))); reach(cc, 1, q.clone().add(V(-0.12, 0.1, 0))); } });
        if (c.u > 0.52) { const B = bucket[1].position; for (let i = 0; i < 10; i++) { const a = Math.min(1, (c.u - 0.52) * 3 + hash(i, 1) * 0.2); spr('drop', B.clone().add(V(-0.6 * a + (hash(i, 2) - 0.5) * 0.4, -a * a * 1.2, 0.5 * a)), 0.12, { op: 1 - a * 0.5 }); } }
        crew.slice(0, 2).forEach((p, i) => { if (late && i === 0) spr('anger', headW(p).add(V(0.3, 0.4, 0)), 0.22); });
      },
    },
    // 68.07-70.67 "Verano de 1975:": a marquee blazing with bulbs
    premiere: {
      set: 'street', dof: 0.0012, hand: 0.01, cap: 0.84,
      cam: { pos: at('street', 1.0, 7.2, 10.5), to: at('street', 0.6, 3.0, 8.4), look: at('street', 0, 4.4, -1.6), lookTo: at('street', 0, 2.8, -1.6), fov: 50, ease: 'io' },
      act(c) {
        bulbs.forEach((b, i) => b.material.color.set((Math.floor(c.t * 8) + i) % 3 ? '#ffe08a' : '#7a5a2a'));
        QUEUE.slice(0, 7).forEach(([x, z], i) => guy(i < 5 ? pub[i] : kids[i - 5], c.t + i, 'street', x, z, { face: [x - 1, z], pose: i % 2 ? 'hold' : 'idle', expr: 'happy', mouth: 0.2 * (i % 2) }));
        light(W3('street', 0, 3.4, 2), '#ffd890', 4, 14, 1.2);
      },
    },
    // 70.67-73.11 "hay colas que dan la vuelta a la manzana.": along the queue and round the corner
    premiere2: {
      set: 'street', dof: 0.0006, hand: 0.01, cap: 0.84,
      cam: { pos: at('street', 16, 11, 9.5), to: at('street', 14, 9.5, 4.5), look: at('street', 4.5, 0.6, -3.0), lookTo: at('street', 7.0, 0.6, -7.0), fov: 50, ease: 'io' },
      act(c) {
        bulbs.forEach((b, i) => b.material.color.set((Math.floor(c.t * 8) + i) % 3 ? '#ffe08a' : '#7a5a2a'));
        const ppl = [...pub, ...kids, ...crew, ...actors];
        QUEUE.forEach(([x, z], i) => { const p = ppl[i]; if (!p) return; guy(p, c.t + i, 'street', x, z, { face: i < 8 ? [x - 1, z] : [x, z + 1], pose: ['idle', 'hold', 'hips', 'idle'][i % 4], expr: i % 3 ? 'happy' : 'bored', mouth: 0.15 }); });
        light(W3('street', 0, 3.4, 2), '#ffd890', 4, 14, 1.2); light(W3('street', 8, 3.4, -5), '#ffd890', 2.5, 12, 1.2);
      },
    },
    // 73.11-75.78 "Mucha gente no se atreve a bañarse en el mar.": the beach is full; the water is empty
    beach: {
      set: 'beach', dof: 0.0015, hand: 0.012, cap: 0.84,
      cam: { pos: at('beach', 1.4, 1.3, -10.5), to: at('beach', 0.7, 1.45, -9.0), look: at('beach', 0, 1.1, 1.0), fov: 46, ease: 'io' },
      act(c) {
        updateSea(bsea, c.t, 0.6);
        const kid = kids[0], kz = lerp(-2.6, -0.6, sstep(0.45, 0.75, c.u)) + (c.u < 0.45 ? -0.6 * sstep(0.1, 0.4, c.u) : 0);
        guy(kid, c.t, 'beach', 0.6, kz, { face: c.u < 0.45 ? [0.6, -10] : [0.6, 10], pose: c.u < 0.45 ? 'idle' : 'run', run: c.u >= 0.45 ? 1 : 0, expr: c.u < 0.45 ? 'neutral' : 'shock', mouth: c.u < 0.45 ? 0 : 0.5 });
        [[0, -2.2, -1.2], [2, -0.8, -0.6], [4, 2.0, -1.0], [5, 3.4, -0.4], [7, -3.6, 0.2]].forEach(([i, x, z], k) => guy(pub[i], c.t + k, 'beach', x, z, { face: [x * 0.8, -10], pose: ['hips', 'hold', 'idle', 'shrug', 'hips'][k], expr: k % 2 ? 'shock' : 'sad', look: [0, 0.1] }));
        guy(crew[3], c.t, 'beach', -4.0, 9.0, { y: 2.46, face: [0, -10], pose: 'hold', expr: 'neutral' });
        bc.userData.flag.rotation.y = 0.3 * Math.sin(c.t * 3);
      },
    },
    // 75.78-79.75 "Y es la primera película en recaudar 100 millones de dólares.": the box office, the till ringing
    record: {
      set: 'street', dof: 0.002, hand: 0.012, cap: 0.84,
      cam: { pos: at('street', -1.2, 1.75, 3.9), to: at('street', -1.7, 1.7, 3.1), look: at('street', -3.0, 1.45, -0.6), fov: 46, ease: 'io' },
      act(c) {
        bulbs.forEach((b, i) => b.material.color.set((Math.floor(c.t * 8) + i) % 3 ? '#ffe08a' : '#7a5a2a'));
        guy(pub[4], c.t, 'street', -3.55, -0.25, { face: [-3.6, -1.4], pose: 'point', expr: 'happy' });
        guy(pub[1], c.t, 'street', -2.4, 0.45, { face: [-1.0, 4], pose: 'cheer', k: 0.6 + 0.4 * Math.abs(Math.sin(c.t * 5)), expr: 'happy', mouth: 0.45 });
        guy(kids[1], c.t, 'street', -1.6, 0.9, { face: [-1.4, 4], pose: 'cheer', k: 0.5 + 0.5 * Math.abs(Math.sin(c.t * 6 + 1)), expr: 'happy', mouth: 0.5 });
        for (let i = 0; i < 16; i++) { const a = (c.t * 0.5 + i / 16) % 1; spr('bill', W3('street', -3.2 + (hash(i, 1) - 0.5) * 3, 3.6 - a * 3.4, -0.6 + (hash(i, 2) - 0.5) * 2), 0.32, { rot: a * 6 + i + Math.sin(c.t * 3 + i), op: 1 - a * 0.3 }); }
        light(W3('street', -3, 2.6, 1.5), '#ffd890', 4, 10, 1.2);
      },
    },
    // 79.75-82.06 "Años después lo dijiste tú mismo:": years later, alone in front of a cinema screen
    end: {
      set: 'cinema', dof: 0.002, hand: 0.01, cap: 0.84,
      cam: { pos: at('cinema', 0.0, 1.75, -3.6), to: at('cinema', 0.25, 1.72, -4.3), look: at('cinema', 0.75, 1.6, -7.0), fov: 44 },
      focus: () => headW(older),
      act(c) {
        guy(older, c.t, 'cinema', 0.75, -7.0, { face: [0, 0], pose: 'talk', talk: 1, expr: 'happy', mouth: 0.25 * Math.abs(Math.sin(c.t * 8)), look: [-0.2, 0.05] });
        light(W3('cinema', 0.5, 2.6, -5), '#ffe0b0', 3.5, 8, 1.4);
      },
    },
    // 82.06-83.87 "si el tiburón hubiera funcionado...": imagine it: the shark leaping on cue, in broad daylight
    end2: {
      set: 'sea', dof: 0.0012, hand: 0.012, cap: 0.84,
      cam: { pos: at('sea', 2.0, 1.6, 16.5), to: at('sea', 1.4, 1.7, 15.2), look: at('sea', 0, 2.0, 5.0), fov: 48 },
      act(c) {
        seaUpdate(c); barge.visible = false; boat.visible = false;
        const k = sstep(0.05, 0.95, c.u), x = lerp(-7, 7, k), y = -1.2 + 5.2 * Math.sin(Math.PI * k);
        sharkAt(shark, W3('sea', x, y, 5), { yaw: Math.PI / 2, pitch: -Math.cos(Math.PI * k) * 0.8, jaw: 0.4, cradle: false, tail: 0.3 * Math.sin(c.t * 8) });
        for (const sx of [-7, 7]) { const a = Math.abs(k - (sx < 0 ? 0.1 : 0.9)); if (a < 0.25) for (let i = 0; i < 8; i++) spr(i % 2 ? 'drop' : 'foam', W3('sea', sx * 0.85 + (hash(i, 1) - 0.5) * 2, 0.3 + (0.25 - a) * 6 * hash(i, 2), 5), 0.5 * (1 - a * 3), { op: 1 - a * 3 }); }
      },
    },
    // 83.87-87.75 "la película habría dado la mitad de miedo.": dusk, calm water; only a fin, and then not even that
    end3: {
      set: 'seaDusk', dof: 0.0012, hand: 0.008, cap: 0.84,
      cam: { pos: at('sea', -10, 1.3, 30), to: at('sea', -11, 1.05, 27.5), look: at('sea', -12, 0.6, 18), fov: 44, ease: 'out' },
      act(c) {
        seaUpdate(c, 0.45); barge.visible = false; boat.visible = false;
        const P = W3('sea', lerp(-7.5, -15.5, c.u), 0, lerp(16, 19, c.u)); P.y = waveH(P.x, P.z, c.t, 0.45) - 0.15 - 1.6 * sstep(0.55, 0.85, c.u);
        place(finOnly, P, Math.atan2(-8, 3));
        for (let i = 0; i < 8; i++) { const a = i / 8; spr('foam', P.clone().setY(0.1).add(V(8 * a / 8.5 * 1.4, 0, -3 * a / 8.5 * 1.4)), (0.5 * (1 - a) + 0.15) * (1 - sstep(0.75, 1, c.u)), { op: (1 - a) * (1 - sstep(0.7, 0.95, c.u)) }); }
      },
    },
  };

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { steven, shark },
    frame(t) {
      nSpr = 0; nLight = 0; nRope = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); s.scale.set(1, 1, 1); }
      for (const L of LIGHTS) L.intensity = 0;
      for (const r of ropes) r.visible = false;
      for (const p of props) { p.visible = false; p.scale.setScalar(1); }
      barge.visible = true; boat.visible = true; for (const o of shopTop) o.visible = true;
      for (const p of people) { p.root.rotation.order = 'XYZ'; p.root.rotation.set(0, p.root.rotation.y, 0); p.torso.rotation.x = 0; }
      un.userData.surfM.color.set('#ffffff'); rustM.color.set('#7a8088'); brassM.color.set('#c8a040'); rustOver.map = RUST[0];
      for (const p of people) if (p.headMesh.userData.c0) p.headMesh.material.color.copy(p.headMesh.userData.c0);
    },
  };
}
