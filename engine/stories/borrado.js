// "La película que se borró" (Pixar, 1998; estreno en noviembre de 1999). Sets, cast, shots and cards for
// videos/borrado.txt. A cleanup command run by mistake wipes ~90% of the files of Toy Story 2; the plug is pulled; the
// backups had been failing for weeks; a technical director, a new mother working from home, has a copy; it travels to the
// studio wrapped in blankets and seatbelted in a Volvo; a weekend checking 30,000 files; then the film is remade anyway.
// Nothing from the film is shown: only the studio, its screens (generic test scenes), the team, the house, the car and
// the premiere crowd.
// Sets: the studio (day, night), the machine room, Galyn's house (inside), her street and the road (day, dusk), the
// screening room, the cinema at the premiere.
import * as THREE from 'three';
import { Character } from '../character.js';
import * as K from '../kit.js';
import * as F from '../fruita.js';
import * as B from '../blue.js';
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
const hoodie = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: null, glasses: o.glasses, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090', mustache: o.mustache, shortBeard: o.shortBeard });
const PAL = {
  // you: a young technical director in a fleece, dark hair, glasses
  oren: hoodie('#2f7a6a', '#246052', { mop: '#2a1e16', glasses: '#2a2a2a' }),
  // the colleague on leave with her baby: a lilac cardigan, a brown bob
  galyn: shirt('#9a6ab0', '#7e5494', { bob: '#6a4228', button: '#f4ecf8' }),
  sysadmin: hoodie('#3a3a44', '#2a2a32', { mop: '#5a3a22', shortBeard: '#5a3a22' }),
  boss1: shirt('#3a78c8', '#2c60a4', { hair: '#b8b8b8', glasses: '#2a2a2a' }),
  boss2: shirt('#e8603a', '#c84a2a', { mop: '#6a4a2a', mustache: '#6a4a2a' }),
  boss3: shirt('#4a4a54', '#383840', { mop: '#2a2420', glasses: '#2a2a2a' }),
};
// the animators and technical directors, 1998: flannel, fleece, t-shirts, a cap worn backwards
const CREW = [hoodie('#e8a83a', '#c88a24', { mop: '#6a4a2a' }), shirt('#c84a4a', '#a83a3a', { mop: '#2a2420', style: 'cap', hat: '#2a5a9a', trim: '#1e4a8a' }),
  hoodie('#5a9a6a', '#467a54', { bob: '#c8903a' }), shirt('#8a6ab8', '#6e5498', { mop: '#3a2a1e', glasses: '#2a2a2a', mustache: '#3a2a1e' }),
  hoodie('#4a8ac8', '#3a6ea8', { mop: '#c89a5a' }), shirt('#e8e0cc', '#c8c0aa', { hair: '#8a8a8a', glasses: '#2a2a2a' })];
// the premiere crowd, 1999
const PUB = [hoodie('#e85a7a', '#c84a68', { bob: '#3a2a1a' }), hoodie('#4ab8a8', '#38988a', { mop: '#c8903a' }), shirt('#f0c050', '#d0a030', { mop: '#2a1e14' }),
  hoodie('#7a5ad8', '#5e44b0', { bob: '#c8903a' }), shirt('#e87a3a', '#c8622a', { mop: '#6a4a2a', glasses: '#2a2a2a' }), hoodie('#5ab84a', '#48983a', { bob: '#2a2420' }),
  shirt('#c8c8d8', '#a8a8b8', { mop: '#8a5a2a', mustache: '#8a5a2a' }), hoodie('#f08ab0', '#d06a90', { bob: '#e8c070' })];
const KIDS = [hoodie('#ff8a5a', '#e06a3a', { mop: '#c8903a', boot: '#f2e0cc' }), hoodie('#5ac8f0', '#3aa8d0', { bob: '#5a3a1a', boot: '#f2e0cc' }),
  hoodie('#f4d03a', '#d4b02a', { mop: '#2a1e14', boot: '#f2e0cc' }), hoodie('#c86ae8', '#a84ac8', { bob: '#8a4a2a', boot: '#f2e0cc' }),
  hoodie('#6ad86a', '#4ab84a', { mop: '#6a3a1a', boot: '#f2e0cc' }), hoodie('#ff6a8a', '#e04a6a', { bob: '#e8c070', boot: '#f2e0cc' })];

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
.sc.title .tt b { display: block; margin-top: 14px; font-size: 64px; color: #ffd43b; letter-spacing: -1px; -webkit-text-stroke-width: 14px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 220px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big b.red { color: #ff5a4a; }
.sc.big b.green { color: #7ee07a; font-size: 128px; letter-spacing: -4px; -webkit-text-stroke-width: 20px; }
.sc.big b.mid { font-size: 170px; }
.sc.big small { display: inline-block; font: 900 72px/1 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.alert { width: 860px; background: #c0c0c8; border: 8px solid #111; box-shadow: 0 14px 0 rgba(0,0,0,.4), inset 6px 6px 0 #f4f4f8, inset -6px -6px 0 #7a7a84; }
.sc.alert .bar { background: #c8222a; color: #fff; font: 900 54px/1 'Inter Display'; padding: 16px 24px 12px; display: flex; justify-content: space-between; }
.sc.alert .bar em { font-style: normal; background: #c0c0c8; color: #111; border: 5px solid #111; padding: 0 14px; line-height: 50px; }
.sc.alert .body { display: flex; align-items: center; gap: 26px; padding: 22px 28px 26px; font: 900 60px/1 'Inter Display'; }
.sc.alert .body b { font: 900 120px/1 'Inter Display'; color: #c8222a; -webkit-text-stroke: 4px #111; min-width: 300px; }
.sc.speed { width: 330px; height: 330px; border-radius: 50%; background: #fff; border: 44px solid #d8222a; box-shadow: 0 0 0 8px #111, 0 16px 0 8px rgba(0,0,0,.3); display: flex; flex-direction: column; align-items: center; justify-content: center; }
.sc.speed b { font: 900 150px/0.9 'Inter Display'; color: #111; letter-spacing: -6px; }
.sc.speed small { font: 900 40px/1 'Inter Display'; color: #111; }
.sc.stamp { font: 900 96px/1 'Inter Display'; color: #d8222a; border: 14px solid #d8222a; border-radius: 24px; padding: 12px 32px 4px; background: rgba(255,246,230,.9); letter-spacing: 2px; box-shadow: 0 12px 0 rgba(0,0,0,.25); white-space: nowrap; }
`;
const CARDS = {
  hook: { html: `<div class="bar">BORRANDO ARCHIVOS<em>×</em></div><div class="body"><b><span data-count="90" data-dur="6.2" data-suffix="%"></span></b>de Toy Story 2</div>`, cls: 'alert', style: 'left:110px; top:120px', anim: 'slam', rot: -3, hold: true, dur: 6.55 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">OREN JACOB<b>LA PELÍCULA QUE SE BORRÓ</b></div>`, cls: 'title', style: 'left:0; top:110px; width:1080px', anim: 'pop', delay: 0.1 },
  where: { html: `<i>1998</i><b class="xs">PIXAR, CALIFORNIA</b>`, cls: 'loc', style: 'left:50px; top:110px', anim: 'slide' },
  lost: { html: `<b class="red">90%</b><small>BORRADO</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -4 },
  galyn: { html: `<i>DIRECTORA TÉCNICA</i><b class="xs">GALYN SUSMAN</b>`, cls: 'loc', style: 'left:50px; top:110px', anim: 'slide' },
  speed: { html: `<b>55</b><small>km/h</small>`, cls: 'speed', style: 'left:640px; top:130px', anim: 'pop' },
  weekend: { html: `<b class="mid"><span data-count="30000" data-dur="2.4"></span></b><small>ARCHIVOS REVISADOS</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'pop' },
  redo: { html: `<b class="mid">9 MESES</b><small>PARA REHACERLA</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -3 },
  premiere: { html: `<i class="red">NOVIEMBRE DE 1999</i><b class="sm">ESTRENO</b>`, cls: 'loc', style: 'left:60px; top:110px', anim: 'slide' },
  box: { html: `<b class="green"><span data-count="500000000" data-dur="1.4" data-prefix="$"></span></b><small>EN TAQUILLA</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'pop' },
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
    else if (kind === 'drop') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(64, 14); c.bezierCurveTo(64, 14, 104, 66, 100, 84); c.arc(64, 84, 36, 0, Math.PI); c.bezierCurveTo(24, 66, 64, 14, 64, 14); c.closePath(); c.fill(); }
    else if (kind === 'ray') { const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); const v = c.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.15, 'rgba(0,0,0,0)'); v.addColorStop(0.85, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = v; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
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
    else if (kind === 'check') { c.fillStyle = '#3ac85a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(38, 66); c.lineTo(56, 84); c.lineTo(92, 44); c.stroke(); }
    else if (kind === 'cross') { c.fillStyle = '#e8322a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(42, 42); c.lineTo(86, 86); c.moveTo(86, 42); c.lineTo(42, 86); c.stroke(); }
    else if (kind === 'file') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(30, 12); c.lineTo(80, 12); c.lineTo(100, 32); c.lineTo(100, 116); c.lineTo(30, 116); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#7a8ab0'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(42, 50 + i * 16); c.lineTo(88, 50 + i * 16); c.stroke(); } }
    else if (kind === 'folder') { c.fillStyle = '#f4c43a'; c.beginPath(); c.moveTo(14, 30); c.lineTo(52, 30); c.lineTo(60, 40); c.lineTo(114, 40); c.lineTo(114, 104); c.lineTo(14, 104); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffd860'; c.fillRect(18, 52, 92, 48); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(34, 50, 60, 28); }
    else if (kind === 'pixel') { c.fillStyle = '#ffffff'; c.fillRect(20, 20, 88, 88); c.strokeRect(20, 20, 88, 88); }
  });
}


// ---------------------------------------------------------------- what the screens show (generic test images, nothing from the film)
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const MONO = '"DejaVu Sans Mono", monospace';
// a toy room for a lighting test: wallpaper, a window, a bed, a chest, letter blocks, a ball
const ROOM = mkCanvas(512, 384, (c, W, H) => {
  c.fillStyle = '#f2d27a'; c.fillRect(0, 0, W, H * 0.64); c.fillStyle = 'rgba(255,255,255,0.32)'; for (let x = 0; x < W; x += 46) c.fillRect(x, 0, 18, H * 0.64);
  c.fillStyle = '#86c4f0'; c.fillRect(300, 34, 150, 120); c.fillStyle = '#ffffff'; for (const [x, y, r] of [[340, 80, 18], [362, 72, 24], [388, 82, 16], [420, 112, 14]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  c.strokeStyle = '#f8f4ea'; c.lineWidth = 12; c.strokeRect(300, 34, 150, 120); c.lineWidth = 7; c.beginPath(); c.moveTo(375, 34); c.lineTo(375, 154); c.moveTo(300, 94); c.lineTo(450, 94); c.stroke();
  c.fillStyle = '#c8874a'; c.fillRect(0, H * 0.64, W, H * 0.36); c.strokeStyle = 'rgba(90,50,20,0.35)'; c.lineWidth = 3; for (let y = H * 0.64; y < H; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.fillStyle = '#6a3a22'; c.fillRect(20, 150, 16, 140); c.fillRect(196, 190, 14, 100); c.fillStyle = '#3a6ac8'; c.fillRect(30, 196, 176, 70); c.fillStyle = '#f4f0e6'; for (let i = 0; i < 4; i++) c.fillRect(30, 204 + i * 16, 176, 6); c.fillStyle = '#ffffff'; c.fillRect(34, 176, 62, 26);
  c.fillStyle = '#c8322a'; c.fillRect(250, 220, 110, 74); c.fillStyle = '#e8b83a'; c.fillRect(250, 212, 110, 14); c.fillRect(296, 236, 18, 18);
  const blk = (x, y, s, col, ch) => { c.fillStyle = col; c.fillRect(x, y, s, s); c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.strokeRect(x, y, s, s); c.fillStyle = '#fff'; c.font = `900 ${s * 0.7}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, x + s / 2, y + s / 2 + 2); };
  blk(380, 300, 44, '#3ab85a', 'A'); blk(428, 300, 44, '#3a7ae8', 'B'); blk(404, 256, 44, '#e8a03a', 'C');
  c.fillStyle = '#e83a3a'; c.beginPath(); c.arc(140, 330, 34, 0, 7); c.fill(); c.fillStyle = '#ffe04a'; c.beginPath(); c.ellipse(140, 330, 34, 10, 0.5, 0, 7); c.fill();
});
// storyboards: a grid of quick sketches
const BOARDS = mkCanvas(512, 384, (c, W, H) => {
  c.fillStyle = '#3a3a44'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { const x = 16 + (i % 3) * 165, y = 20 + Math.floor(i / 3) * 180; c.fillStyle = '#f6f2e6'; c.fillRect(x, y, 150, 112); c.strokeStyle = '#2a2a2a'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x + 10, y + 80 - hash(i, 1) * 20); c.lineTo(x + 140, y + 70 + hash(i, 2) * 20); c.stroke();
    c.beginPath(); c.arc(x + 40 + hash(i, 3) * 60, y + 50, 14 + hash(i, 4) * 10, 0, 7); c.stroke(); c.strokeRect(x + 90, y + 30 + hash(i, 5) * 20, 30, 40);
    c.fillStyle = '#d8d8d8'; c.fillRect(x, y + 120, 150, 10); c.fillRect(x, y + 136, 110, 10); }
});
// a grey test mannequin turning round (a generic rig, not a character)
const MANN = mkCanvas(512, 384, (c, W, H) => {
  c.fillStyle = '#5a6a7a'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 2; for (let x = 0; x < W; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  for (const [x, s] of [[150, 1], [360, 0.55]]) { c.fillStyle = '#c8ccd2'; c.strokeStyle = '#2a2a2a'; c.lineWidth = 3;
    c.beginPath(); c.arc(x, 90, 34, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.roundRect(x - 40 * s - 8, 130, 80 * s + 16, 110, 18); c.fill(); c.stroke();
    for (const sx of [-1, 1]) { c.beginPath(); c.roundRect(x + sx * (44 * s + 14) - 9, 136, 18, 96, 9); c.fill(); c.stroke(); c.beginPath(); c.roundRect(x + sx * 18 - 11, 244, 22, 110, 10); c.fill(); c.stroke(); } }
  c.fillStyle = '#ffffff'; c.font = `700 20px ${MONO}`; c.fillText('rig_test  frente / perfil', 14, 28);
});
// a set in wireframe: a room in perspective
const WIRE = mkCanvas(512, 384, (c, W, H) => {
  c.fillStyle = '#12203a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8ad8ff'; c.lineWidth = 2;
  const vp = [256, 170]; const L = (a, b) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
  L([0, 0], [150, 110]); L([W, 0], [362, 110]); L([0, H], [150, 270]); L([W, H], [362, 270]); c.strokeRect(150, 110, 212, 160);
  for (let i = 1; i < 6; i++) { const k = i / 6; L([150 * k, 270 + (H - 270) * (1 - k)], [W - (W - 362) * k, 270 + (H - 270) * (1 - k)]); }
  c.strokeStyle = '#ffd86a'; c.strokeRect(200, 150, 60, 80); c.strokeRect(290, 196, 50, 40); L([290, 196], [305, 186]); L([340, 196], [355, 186]); L([305, 186], [355, 186]); L([355, 186], [355, 226]); L([340, 236], [355, 226]);
  c.fillStyle = '#8ad8ff'; c.font = `700 20px ${MONO}`; c.fillText('set_v12.mdl', 14, 28); void vp;
});
const TITLEBAR = (c, W, txt, col = '#2a4a9a') => { c.fillStyle = col; c.fillRect(0, 0, W, 30); c.fillStyle = '#ffffff'; c.font = `700 19px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, 10, 16); c.fillStyle = '#c0c0c8'; c.fillRect(W - 28, 6, 20, 18); };
const FOLDERS = ['chars/', 'sets/', 'seq_01/', 'seq_02/', 'seq_03/', 'seq_04/', 'seq_05/', 'seq_06/', 'seq_07/', 'shaders/', 'lights/', 'renders/', 'sound/', 'edit/'];
function drawFolder(c, x, y, col = '#f4c43a') { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x + 10, y + 4); c.lineTo(x + 13, y + 8); c.lineTo(x + 26, y + 8); c.lineTo(x + 26, y + 24); c.lineTo(x, y + 24); c.closePath(); c.fill(); c.strokeStyle = '#2a2a2a'; c.lineWidth = 2; c.stroke(); }
// the project's folder: k = 0 all there; rows vanish as k grows (struck out in red first)
function drawFiles(c, W, H, k, title = 'toy_story_2/') {
  c.fillStyle = '#d8d8e0'; c.fillRect(0, 0, W, H); TITLEBAR(c, W, title);
  c.font = `700 22px ${MONO}`; c.textBaseline = 'middle';
  FOLDERS.forEach((f, i) => { const y = 40 + i * 24, gone = k * (FOLDERS.length + 1) - i;
    if (gone > 1) return; drawFolder(c, 14, y); c.fillStyle = gone > 0 ? '#c8222a' : '#1a1a1a'; c.fillText(f, 50, y + 14);
    c.fillStyle = '#5a5a64'; c.fillText(`${(120 + hash(i, 3) * 900).toFixed(0)} MB`, 360, y + 14);
    if (gone > 0) { c.fillStyle = '#c8222a'; c.fillRect(46, y + 13, 240 * Math.min(1, gone * 2), 4); } });
}
// the terminal: a command being typed (n characters), then the flood of removals (m lines)
const CMD = '/bin/rm -r -f *';
function drawTerm(c, W, H, n, m, t, red = 0) {
  c.fillStyle = '#0a0e0a'; c.fillRect(0, 0, W, H); TITLEBAR(c, W, 'xterm', '#3a3a44');
  c.font = `700 24px ${MONO}`; c.textBaseline = 'middle'; c.textAlign = 'left';
  const lines = ['% cd /toy_story_2', '% ls', 'chars  sets  seq_01 ... seq_07', '% ' + CMD.slice(0, n)];
  const L = [];
  for (let i = 0; i < m; i++) L.push(`removed: ${FOLDERS[i % FOLDERS.length]}${['shot_', 'model_', 'anim_', 'light_'][i % 4]}${String(10 + ((i * 37) % 89)).padStart(3, '0')}`);
  const all = [...lines, ...L], show = all.slice(-13);
  show.forEach((s, i) => { const isRm = s.startsWith('removed'); c.fillStyle = isRm ? (red ? '#ff5a4a' : '#7ef07a') : '#7ef07a'; c.fillText(s, 12, 52 + i * 25); });
  if (m === 0 && Math.floor(t * 3) % 2 === 0) { const w = c.measureText('% ' + CMD.slice(0, n)).width; c.fillStyle = '#7ef07a'; c.fillRect(14 + w, 52 + (show.length - 1) * 25 - 11, 13, 22); }
}
// the disk: what is left
function drawDisk(c, W, H, left, t) {
  c.fillStyle = '#d8d8e0'; c.fillRect(0, 0, W, H); TITLEBAR(c, W, 'disco: toy_story_2/', '#8a1a1a');
  c.fillStyle = '#1a1a1a'; c.font = `900 40px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ESPACIO USADO', W / 2, 90);
  c.fillStyle = '#ffffff'; c.fillRect(40, 140, W - 80, 70); c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.strokeRect(40, 140, W - 80, 70);
  c.fillStyle = '#3a7ae8'; c.fillRect(44, 144, (W - 88) * left, 62);
  c.fillStyle = Math.floor(t * 3) % 2 ? '#c8222a' : '#1a1a1a'; c.font = `900 64px ${MONO}`; c.fillText(`${Math.round(left * 100)}%`, W / 2, 280);
}
// the restore: file names ticked one by one
function drawCheck(c, W, H, n) {
  c.fillStyle = '#e8e8ee'; c.fillRect(0, 0, W, H); TITLEBAR(c, W, 'restaurar: copia_galyn/', '#2a7a3a');
  c.font = `700 21px ${MONO}`; c.textBaseline = 'middle'; c.textAlign = 'left';
  const first = Math.max(0, n - 13);
  for (let i = first; i < n + 1; i++) { const y = 46 + (i - first) * 25; c.fillStyle = '#1a1a1a'; c.fillText(`${FOLDERS[i % FOLDERS.length]}${['shot_', 'model_', 'anim_'][i % 3]}${String(i + 1).padStart(4, '0')}`, 44, y);
    if (i < n) { c.fillStyle = '#2aa84a'; c.beginPath(); c.arc(22, y, 9, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(17, y); c.lineTo(21, y + 4); c.lineTo(28, y - 4); c.stroke(); } }
}
// draw a still image onto a screen, eaten by black blocks (k) or switched off like a tube (off: 0..1)
function drawEaten(c, W, H, img, k, seed = 1, off = 0) {
  c.fillStyle = '#050608'; c.fillRect(0, 0, W, H);
  if (off >= 1) return;
  if (off > 0) {
    const sy = Math.max(0.01, 1 - off / 0.7), sx = off > 0.7 ? Math.max(0.02, 1 - (off - 0.7) / 0.3) : 1;
    c.save(); c.translate(W / 2, H / 2); c.scale(sx, sy); c.globalAlpha = 1; c.drawImage(img, -W / 2, -H / 2, W, H); c.restore();
    c.fillStyle = `rgba(255,255,255,${Math.min(1, off * 1.6)})`; c.fillRect(W / 2 - (W / 2) * sx, H / 2 - (H / 2) * sy, W * sx, H * sy); return;
  }
  c.drawImage(img, 0, 0, W, H);
  const GX = 16, GY = 12, cw = W / GX, ch = H / GY;
  for (let i = 0; i < GX * GY; i++) { const h = hash(i, seed); if (h < k) { c.fillStyle = h > k - 0.05 ? ['#ff3a6a', '#3affea', '#ffffff'][i % 3] : '#050608'; c.fillRect((i % GX) * cw, Math.floor(i / GX) * ch, cw + 1, ch + 1); } }
}
const roomColor = (i) => { const x = (i % 16) * 32 + 16, y = Math.floor(i / 16) * 32 + 16; const d = ROOM.getContext('2d').getImageData(x, y, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; };

// ---------------------------------------------------------------- props built once
// a rounded, puffy box (for the quilt round the computer)
function puffyBox(w, h, d, r = 0.06, bump = 0.012, seed = 1) {
  const g = new THREE.BoxGeometry(w, h, d, 10, 12, 10), p = g.attributes.position, hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r;
  for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), c = V(THREE.MathUtils.clamp(v.x, -hw, hw), THREE.MathUtils.clamp(v.y, -hh, hh), THREE.MathUtils.clamp(v.z, -hd, hd));
    const n = v.clone().sub(c); const len = n.length() || 1; n.multiplyScalar(1 / len); const b = 1 + bump / r * Math.sin(v.x * 23 + seed) * Math.sin(v.y * 19) * Math.sin(v.z * 21 + seed * 2);
    v.copy(c).addScaledVector(n, r * b); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g;
}
const QUILT = canvasTex(256, 256, (c, W, H) => { const cols = ['#e8a0b0', '#a8d0e8', '#f4e0a0', '#b8e0b0', '#d8b8e8', '#f4c8a0']; for (let i = 0; i < 16; i++) { c.fillStyle = cols[(i * 7) % 6]; c.fillRect((i % 4) * 64, Math.floor(i / 4) * 64, 64, 64); c.fillStyle = 'rgba(255,255,255,0.4)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc((i % 4) * 64 + 10 + hash(i, k) * 44, Math.floor(i / 4) * 64 + 10 + hash(i, k + 9) * 44, 4, 0, 7); c.fill(); } }
  c.strokeStyle = 'rgba(120,60,60,0.55)'; c.setLineDash([6, 5]); c.lineWidth = 3; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, H); c.moveTo(0, i * 64); c.lineTo(W, i * 64); c.stroke(); } }, { repeat: [1.5, 1.5] });

// a beige 1990s CRT monitor; its screen gets its own material so it can show anything
function crt(o = {}) {
  const g = new THREE.Group(), beige = toonMat(o.color || '#d8d0bc');
  g.add(box(0.7, 0.6, 0.5, beige, 0, 0.36, 0, 0.012)); g.add(box(0.52, 0.46, 0.36, beige, 0, 0.35, -0.42, 0.01)); g.add(box(0.38, 0.06, 0.34, beige, 0, 0.03, -0.04, 0.006));
  const sm = glowMat('#ffffff', { map: o.map || null }); if (!o.map) sm.color.set('#101418');
  const scr = mesh(new THREE.PlaneGeometry(0.58, 0.45), sm, { cast: false }); scr.position.set(0, 0.37, 0.252); g.add(scr);
  const led = mesh(new THREE.BoxGeometry(0.03, 0.02, 0.01), glowMat('#3aff6a'), { cast: false }); led.position.set(0.28, 0.1, 0.252); g.add(led);
  g.userData = { scr, sm, led }; return g;
}
// a desktop workstation: desk, monitor on a stack of manuals, keyboard, mouse, a tower on the floor, a chair, clutter
const TOWER_COLS = ['#5a3a8a', '#2a6a7a', '#d8d0bc', '#3a3a44'];
function workstation(i, o = {}) {
  const g = new THREE.Group();
  g.add(box(1.7, 0.06, 0.85, '#e8e0cc', 0, 0.83, 0, 0.008)); for (const sx of [-1, 1]) g.add(box(0.06, 0.8, 0.8, '#9a9488', sx * 0.8, 0.4, 0, 0.006)); g.add(box(1.6, 0.4, 0.04, '#9a9488', 0, 0.6, -0.4, 0.004));
  g.add(box(0.5, 0.1, 0.36, ['#3a6ab8', '#c8322a', '#e8b83a'][i % 3], 0, 0.91, -0.18, 0.006));
  const mon = crt(o); mon.position.set(0, 0.96, -0.2); g.add(mon);
  g.add(box(0.56, 0.04, 0.2, '#e0d8c4', 0, 0.88, 0.2, 0.005)); g.add(box(0.08, 0.035, 0.12, '#e0d8c4', 0.42, 0.88, 0.22, 0.004));
  g.add(box(0.26, 0.56, 0.6, TOWER_COLS[i % 4], 0.6, 0.28, -0.08, 0.008));
  const ch = new THREE.Group(); ch.position.set(0, 0, 0.78); g.add(ch); ch.add(box(0.56, 0.08, 0.52, '#2a2a34', 0, 0.48, 0, 0.006)); ch.add(box(0.54, 0.6, 0.07, '#2a2a34', 0, 0.86, 0.26, 0.006));
  ch.add(cylM(0.035, 0.035, 0.4, '#5a5a64', 0, 0.26, 0, 0.004)); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const leg = box(0.05, 0.04, 0.3, '#3a3a44', Math.sin(a) * 0.14, 0.05, Math.cos(a) * 0.14, 0.003); leg.rotation.y = a; ch.add(leg); }
  g.userData.chair = ch;
  // clutter: a mug, papers, a desk toy, sticky notes on the monitor
  g.add(cylM(0.05, 0.045, 0.11, ['#ffffff', '#c8322a', '#3a7ae8'][i % 3], -0.62, 0.92, 0.12, 0.004));
  { const pp = box(0.3, 0.012, 0.4, '#fbf8ee', -0.45, 0.865, -0.12, 0.003); pp.rotation.y = 0.2 + hash(i, 4); g.add(pp); }
  const toy = i % 4;
  if (toy === 0) { const d = new THREE.Group(); d.add(cylM(0.06, 0.07, 0.08, '#f4d03a', 0, 0.04, 0, 0.004)); d.add(cylM(0.04, 0.04, 0.05, '#f4d03a', 0, 0.1, 0.03, 0.004)); d.add(box(0.04, 0.015, 0.04, '#e8822a', 0, 0.1, 0.07, 0.002)); d.position.set(0.68, 0.86, 0.25); g.add(d); }
  if (toy === 1) { const r = new THREE.Group(); r.add(cylM(0.035, 0.035, 0.2, '#e8e8f0', 0, 0.1, 0, 0.004)); r.add(cylM(0.0, 0.035, 0.07, '#c8322a', 0, 0.235, 0, 0.004)); r.position.set(0.68, 0.86, 0.22); g.add(r); }
  if (toy === 2) { const l = new THREE.Group(); l.add(cylM(0.05, 0.07, 0.06, '#c0c0c8', 0, 0.03, 0, 0.004)); const gl = mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.2, 14), glowMat('#ff6ad0', { transparent: true, opacity: 0.85 })); gl.position.y = 0.16; l.add(gl); l.add(cylM(0.035, 0.03, 0.05, '#c0c0c8', 0, 0.285, 0, 0.004)); l.position.set(0.7, 0.86, 0.2); g.add(l); }
  for (let k = 0; k < 2; k++) { const pn = mesh(new THREE.PlaneGeometry(0.08, 0.08), toonMat(['#fff07a', '#ff9ac8', '#9af0ff'][(i + k) % 3]), { cast: false }); pn.position.set(0.25 + k * 0.08, 0.6 + k * 0.06, 0.255); pn.rotation.z = (hash(i, k) - 0.5) * 0.4; mon.add(pn); }
  g.userData.mon = mon; return g;
}
// a boxy 1990s station wagon (or a sedan); front toward +z; hazard lamps in userData.ind
function makeCar({ paint = '#7a1e26', wagon = true } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const P = toonMat(paint), dark = toonMat('#1e1e22'), glass = toonMat('#2a3a4a', { transparent: true, opacity: 0.4, depthWrite: false });
  const L = 4.8, Wd = 1.76, zf = 0.75, zb = wagon ? -2.25 : -1.25, yb = 0.94, yt = 1.75;
  body.add(box(Wd, 0.6, L, P, 0, 0.64, 0, 0.016));
  if (!wagon) body.add(box(Wd, 0.1, 1.0, P, 0, 0.95, -1.9, 0.01));
  body.add(box(Wd - 0.14, 0.07, zf - zb - 0.1, P, 0, yt, (zf + zb) / 2 - 0.05, 0.012));
  for (const s of [-1, 1]) {
    for (const z of [zb + 0.04, -0.55, zf - 0.32]) body.add(box(0.07, yt - yb, 0.09, P, s * (Wd / 2 - 0.08), (yb + yt) / 2, z, 0.006));
    const side = mesh(new THREE.PlaneGeometry(zf - zb - 0.4, yt - yb - 0.06), glass, { cast: false }); side.rotation.y = s * Math.PI / 2; side.position.set(s * (Wd / 2 - 0.075), (yb + yt) / 2, (zf + zb) / 2 - 0.15); body.add(side);
    body.add(box(0.05, 0.05, L - 0.3, '#d8d8d4', s * (Wd / 2 + 0.01), 0.72, 0, 0.003));
    body.add(box(0.08, 0.1, 0.16, dark, s * (Wd / 2 + 0.05), 1.0, zf - 0.25, 0.004));
  }
  const ws = mesh(new THREE.PlaneGeometry(Wd - 0.2, (yt - yb) / Math.cos(0.55)), glass, { cast: false }); ws.position.set(0, (yb + yt) / 2, zf + 0.12); ws.rotation.x = -0.55; body.add(ws);
  body.add(box(Wd - 0.2, 0.06, 0.5, P, 0, yb - 0.02, zf + 0.35, 0.008));
  const rw = mesh(new THREE.PlaneGeometry(Wd - 0.24, yt - yb - 0.08), glass, { cast: false }); rw.rotation.y = Math.PI; rw.position.set(0, (yb + yt) / 2, zb - 0.01); if (wagon) body.add(rw);
  for (const z of [L / 2 + 0.06, -L / 2 - 0.06]) body.add(box(Wd + 0.06, 0.2, 0.16, dark, 0, 0.42, z, 0.008));
  body.add(box(0.9, 0.24, 0.03, dark, 0, 0.72, L / 2 + 0.01, 0.004));
  const ind = [];
  for (const s of [-1, 1]) {
    const hl = mesh(new THREE.PlaneGeometry(0.34, 0.2), glowMat('#fff4d0'), { cast: false }); hl.position.set(s * 0.6, 0.72, L / 2 + 0.012); body.add(hl);
    const tl = box(0.2, 0.42, 0.04, '#c8222a', s * (Wd / 2 - 0.14), 0.68, -L / 2 - 0.005, 0.004); body.add(tl);
    for (const [z, x] of [[L / 2 + 0.013, s * 0.86], [-L / 2 - 0.03, s * (Wd / 2 - 0.14)]]) { const m = glowMat('#8a5a1a'); const im = mesh(new THREE.PlaneGeometry(0.16, 0.12), m, { cast: false }); im.position.set(x, z > 0 ? 0.72 : 0.94, z); if (z < 0) im.rotation.y = Math.PI; body.add(im); ind.push(m); }
  }
  // inside: seats, the dash and the wheel
  for (const s of [-1, 1]) { body.add(box(0.6, 0.14, 0.55, '#3a3a40', s * 0.42, 0.78, 0.15, 0.005)); body.add(box(0.58, 0.62, 0.12, '#3a3a40', s * 0.42, 1.15, -0.14, 0.005)); }
  body.add(box(1.45, 0.14, 0.55, '#3a3a40', 0, 0.78, -1.0, 0.005)); body.add(box(1.45, 0.6, 0.12, '#3a3a40', 0, 1.15, -1.3, 0.005));
  body.add(box(Wd - 0.2, 0.2, 0.3, '#2a2a30', 0, 1.06, zf - 0.05, 0.004));
  const sw = outline(mesh(new THREE.TorusGeometry(0.17, 0.022, 8, 24), toonMat('#1e1e1e')), 0.004); sw.position.set(0.42, 1.2, zf - 0.28); sw.rotation.x = -0.9; body.add(sw);
  const wheels = [];
  for (const [x, z] of [[-1, 1.5], [1, 1.5], [-1, -1.5], [1, -1.5]]) { const w = new THREE.Group(); w.position.set(x * 0.8, 0.33, z); g.add(w); const tyre = cylM(0.33, 0.33, 0.22, '#1a1a1e', 0, 0, 0, 0.008); tyre.rotation.z = Math.PI / 2; w.add(tyre); const hub = cylM(0.18, 0.18, 0.23, '#c8c8cc', 0, 0, 0, 0.004); hub.rotation.z = Math.PI / 2; w.add(hub); wheels.push(w); }
  g.userData = { body, ind, wheels, rear: V(0, 0.85, -1.0) }; return g;
}
const babyFaceTex = (awake) => canvasTex(128, 128, (c, W, H) => {
  c.clearRect(0, 0, W, H); c.strokeStyle = '#2a1a14'; c.lineWidth = 6; c.lineCap = 'round';
  if (awake) { c.fillStyle = '#2a1a14'; for (const x of [44, 84]) { c.beginPath(); c.arc(x, 58, 9, 0, 7); c.fill(); } c.fillStyle = '#fff'; for (const x of [47, 87]) { c.beginPath(); c.arc(x, 55, 3, 0, 7); c.fill(); } }
  else for (const x of [44, 84]) { c.beginPath(); c.arc(x, 56, 10, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  c.beginPath(); c.arc(64, 80, awake ? 12 : 7, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
  c.fillStyle = 'rgba(240,130,130,0.55)'; for (const x of [32, 96]) { c.beginPath(); c.ellipse(x, 76, 11, 7, 0, 0, 7); c.fill(); }
});

export async function build(ctx) {
  const { scene, actor, show } = ctx;
  const O = { studio: V(0, 0, 0), server: V(3000, 0, 0), home: V(-3000, 0, 0), street: V(0, 0, 3000), screen: V(-3000, 0, 3000), cinema: V(3000, 0, 3000) };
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
  const TEX = Object.fromEntries(['heart', 'star', 'q', 'excl', 'note', 'zz', 'anger', 'sweat', 'bulb', 'glow', 'spark', 'smoke', 'bill', 'popcorn', 'page', 'clock', 'check', 'cross', 'file', 'folder', 'conf', 'pixel', 'drop', 'ray'].map((k) => [k, spriteTex(k)]));
  const sun = follow(mesh(new THREE.CircleGeometry(14, 32), new THREE.MeshBasicMaterial({ color: '#fff4d0', fog: false }), { cast: false }), [120, 70, -300], true); scene.add(sun);
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#ffe0a0', transparent: true, opacity: 0.6, depthWrite: false, fog: false })); sunGlow.scale.setScalar(110); follow(sunGlow, [120, 70, -299]); scene.add(sunGlow);
  const moon = follow(mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false }), { cast: false }), [-80, 90, -250], true); scene.add(moon);
  const daySky = (a = '#3a7ac9', b = '#a9d0ee', c = '#fff0d0') => () => { sky.visible = true; sky.setColors(a, b, c); stars.visible = false; moon.visible = false; sun.visible = true; sunGlow.visible = true; };
  const nightSky = (a = '#060a1c', b = '#14203e', c = '#2a3a5e') => () => { sky.visible = true; sky.setColors(a, b, c); stars.visible = true; moon.visible = true; sun.visible = false; sunGlow.visible = false; };
  const indoor = () => { sky.visible = false; stars.visible = false; moon.visible = false; sun.visible = false; sunGlow.visible = false; };

  // ---------------------------------------------------------------- effects
  const sprites = Array.from({ length: 120 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.heart, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.col) s.material.color.set(o.col); return s; };
  const LIGHTS = Array.from({ length: 6 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const ROPE_N = 40, ropeGeo = new THREE.CylinderGeometry(1, 1, 1, 6); ropeGeo.translate(0, 0.5, 0);
  const ropeMat = toonMat('#1a1a1a');
  const ropes = Array.from({ length: ROPE_N }, () => { const m = mesh(ropeGeo, ropeMat, { cast: false }); m.visible = false; scene.add(m); return m; });
  let nRope = 0;
  const Yax = V(0, 1, 0);
  const ropeMats = {};
  function rope(a, b, r = 0.012, col) { const m = ropes[nRope++ % ROPE_N]; m.visible = true; m.material = col ? (ropeMats[col] ||= toonMat(col)) : ropeMat; const d = b.clone().sub(a), L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(Yax, d.normalize()); m.scale.set(r, L, r); return m; }
  function hose(a, b, sag = 0.5, r = 0.05, col = '#1a1a1e', n = 6) { let prev = a; for (let i = 1; i <= n; i++) { const k = i / n, p = a.clone().lerp(b, k); p.y -= Math.sin(Math.PI * k) * sag; rope(prev, p, r, col); prev = p; } }

  // ---------------------------------------------------------------- dynamic screens
  const screen = (w = 512, h = 384) => { const tex = canvasTex(w, h, () => {}); tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; const c = tex.image.getContext('2d'); return { tex, draw(fn) { fn(c, w, h); tex.needsUpdate = true; } }; };
  const SCR = { main: screen(), a: screen(), b: screen(), c: screen(), term: screen(), home: screen(), big: screen(1024, 576) };
  const stat = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const CODE = mkCanvas(512, 384, (c, W, H) => { c.fillStyle = '#0a0e1a'; c.fillRect(0, 0, W, H); TITLEBAR(c, W, 'anim_curves', '#3a3a44'); c.strokeStyle = '#ffd86a'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x < W; x += 4) c.lineTo(x, 200 + Math.sin(x / 40) * 80 * Math.sin(x / 130)); c.stroke(); c.strokeStyle = '#6ad8ff'; c.beginPath(); for (let x = 0; x < W; x += 4) c.lineTo(x, 220 + Math.cos(x / 55) * 60); c.stroke(); });
  const STATIC = [ROOM, BOARDS, MANN, WIRE, CODE].map(stat);
  const blackTex = stat(mkCanvas(8, 8, (c) => { c.fillStyle = '#06080a'; c.fillRect(0, 0, 8, 8); }));

  // ---------------------------------------------------------------- the cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); return c; };
  const oren = mk(PAL.oren, 3), galyn = mk(PAL.galyn, 5), sysadmin = mk(PAL.sysadmin, 7);
  const bosses = [mk(PAL.boss1, 9), mk(PAL.boss2, 11), mk(PAL.boss3, 13)];
  const crew = CREW.map((p, i) => mk(p, 21 + i * 2)), pub = PUB.map((p, i) => mk(p, 61 + i * 2)), kids = KIDS.map((p, i) => mk(p, 91 + i * 2, 0.62));
  const people = [oren, galyn, sysadmin, ...bosses, ...crew, ...pub, ...kids];
  for (const p of people) { p.root.userData.s0 = p.root.scale.x; p.headMesh.userData.c0 = p.headMesh.material.color.clone(); }

  // ---------------------------------------------------------------- props
  const props = [];
  const prop = (g) => { scene.add(g); props.push(g); g.visible = false; return g; };
  // the pixels flying out of the screen
  const cubes = Array.from({ length: 84 }, (_, i) => { const m = outline(mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), glowMat(i % 2 ? roomColor((i * 37) % 192) : ['#ff3a6a', '#3affea', '#ffd43b', '#3a7ae8', '#7ee07a', '#ff8a2a'][(i >> 1) % 6]), { cast: false }), 0.006); const g = new THREE.Group(); g.add(m); return prop(g); });
  // the baby: a swaddled bundle, a round head with a little cap
  const baby = prop(new THREE.Group());
  const babyFaces = [babyFaceTex(false), babyFaceTex(true)];
  const babyFace = mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ map: babyFaces[0], transparent: true }), { cast: false });
  { const sw = outline(mesh(new THREE.SphereGeometry(1, 20, 14), toonMat('#bfe0f4')), 0.01); sw.scale.set(0.19, 0.27, 0.16); sw.position.y = -0.2; baby.add(sw);
    const hd = outline(mesh(new THREE.SphereGeometry(0.13, 20, 14), toonMat('#f6e0cc')), 0.008); baby.add(hd);
    const cap = outline(mesh(new THREE.SphereGeometry(0.135, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), toonMat('#f4b8c8')), 0.006); cap.rotation.x = -0.35; baby.add(cap);
    babyFace.position.set(0, -0.01, 0.128); baby.add(babyFace);
    const hand = outline(mesh(new THREE.SphereGeometry(0.035, 10, 8), toonMat('#f6e0cc')), 0.004); hand.position.set(0.09, -0.12, 0.13); baby.add(hand); baby.userData.hand = hand; }
  // Galyn's computer: a beige tower; the same tower wrapped in a quilt, with a seatbelt
  const tower = prop(new THREE.Group()); { tower.add(box(0.26, 0.58, 0.6, '#e0d8c4', 0, 0.29, 0, 0.008)); tower.add(box(0.2, 0.03, 0.01, '#3a3a44', 0, 0.48, 0.302, 0)); tower.add(box(0.03, 0.03, 0.01, '#3aff6a', 0.08, 0.1, 0.302, 0)); }
  const wrapped = prop(new THREE.Group()); { const q = outline(mesh(puffyBox(0.44, 0.7, 0.72, 0.1, 0.02, 3), toonMat('#ffffff', { map: QUILT })), 0.012); q.position.y = 0.35; wrapped.add(q); const fl = outline(mesh(puffyBox(0.46, 0.12, 0.3, 0.05, 0.01, 5), toonMat('#ffffff', { map: QUILT })), 0.008); fl.position.set(0, 0.68, 0.22); fl.rotation.x = 0.4; wrapped.add(fl); }
  const quilt = prop(new THREE.Group()); { const q = outline(mesh(puffyBox(1.3, 0.05, 1.0, 0.02, 0.008, 2), toonMat('#ffffff', { map: QUILT })), 0.008); quilt.add(q); }
  const handset = prop(new THREE.Group()); { handset.add(box(0.06, 0.22, 0.04, '#e8e4dc', 0, 0, 0, 0.005)); handset.add(box(0.012, 0.08, 0.012, '#3a3a44', 0.02, 0.15, 0, 0.002)); }
  const plug = prop(new THREE.Group()); { plug.add(box(0.16, 0.12, 0.2, '#1e1e22', 0, 0, 0, 0.006)); for (const s of [-1, 1]) plug.add(box(0.015, 0.05, 0.08, '#d8c86a', s * 0.035, 0, 0.13, 0.002)); }
  const printout = prop(new THREE.Group());
  const failTex = canvasTex(128, 512, (c, W, H) => { c.fillStyle = '#fbfaf2'; c.fillRect(0, 0, W, H); c.fillStyle = '#a8c8a8'; for (let y = 0; y < H; y += 32) c.fillRect(0, y, W, 16); c.fillStyle = '#c8222a'; c.font = `900 15px ${MONO}`; for (let y = 12; y < H; y += 16) c.fillText(y % 48 === 12 ? 'BACKUP FAILED' : '...error 11', 10, y); c.fillStyle = '#bbbbbb'; for (let y = 4; y < H; y += 12) { c.beginPath(); c.arc(4, y, 2, 0, 7); c.arc(W - 4, y, 2, 0, 7); c.fill(); } }, { repeat: [1, 1] });
  const paperM = toonMat('#ffffff', { map: failTex, side: THREE.DoubleSide });
  const paperStrip = mesh(new THREE.PlaneGeometry(0.42, 1), paperM, { cast: false }); paperStrip.geometry.translate(0, -0.5, 0); printout.add(paperStrip);
  const pizzas = [0, 1, 2].map(() => { const g = new THREE.Group(); g.add(box(0.5, 0.04, 0.5, '#e8d8b0', 0, 0.02, 0, 0.005)); const lid = new THREE.Group(); lid.position.set(0, 0.04, -0.25); g.add(lid); lid.add(box(0.5, 0.02, 0.5, '#e8d8b0', 0, 0, 0.25, 0.004)); lid.rotation.x = -1.9; const pz = cylM(0.21, 0.21, 0.02, '#e8a83a', 0, 0.05, 0, 0.004); g.add(pz); for (let k = 0; k < 5; k++) g.add(cylM(0.03, 0.03, 0.012, '#c8322a', Math.cos(k * 1.3) * 0.12, 0.065, Math.sin(k * 1.3) * 0.12, 0)); return prop(g); });
  const cups = [0, 1, 2, 3].map((i) => prop(cylM(0.05, 0.04, 0.12, ['#ffffff', '#f4e8d0', '#c8322a', '#ffffff'][i], 0, 0.06, 0, 0.004)));
  const sticky = prop(mesh(new THREE.PlaneGeometry(0.16, 0.14), toonMat('#ffffff', { map: canvasTex(128, 112, (c, W, H) => { c.fillStyle = '#fff07a'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8222a'; c.font = '900 26px "DejaVu Sans"'; c.textAlign = 'center'; c.fillText('¡GRACIAS!', W / 2, 52); c.font = '900 34px "DejaVu Sans"'; c.fillText('♥', W / 2, 92); }) }), { cast: false }));
  const ticketsP = prop(new THREE.Group()); { for (let i = 0; i < 6; i++) ticketsP.add(box(0.12, 0.005, 0.06, '#ffd86a', 0, i * 0.006, 0, 0.002)); }
  const cars = [makeCar({ paint: '#7a1e26', wagon: true }), makeCar({ paint: '#d8d4c8', wagon: false }), makeCar({ paint: '#2a4a7a', wagon: false }), makeCar({ paint: '#3a6a4a', wagon: true })].map((g) => { g.userData.s0 = 1.35; g.scale.setScalar(1.35); return prop(g); });
  const volvo = cars[0];

  // ================================================================ the studio: an old brick building, rows of workstations
  const st = G.studio;
  const DESKS = [];
  const winMats = [], tubeMats = [];
  const sheets = [];
  let clockH, clockM, wallCal;
  {
    const carpet = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#5a6478'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { c.fillStyle = ['#525c70', '#626c80', '#4e586a', '#6a7488'][i % 4]; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 2, 2); } c.strokeStyle = 'rgba(30,36,50,0.25)'; c.lineWidth = 3; for (let x = 0; x < W; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); c.beginPath(); c.moveTo(0, x); c.lineTo(W, x); c.stroke(); } }, { repeat: [8, 6] });
    const fl = mesh(new THREE.PlaneGeometry(26, 18), toonMat('#ffffff', { map: carpet }), { cast: false }); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; st.add(fl);
    const brick = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#d8c8b0'; c.fillRect(0, 0, W, H); for (let r = 0; r < 16; r++) for (let k = 0; k < 9; k++) { c.fillStyle = ['#a8583a', '#b8643f', '#9a4e34', '#b05e3c'][(r * 3 + k) % 4]; c.fillRect(k * 60 - (r % 2) * 30 + 3, r * 32 + 3, 54, 26); } }, { repeat: [6, 2] });
    const bm = toonMat('#ffffff', { map: brick });
    st.add(box(26, 4.6, 0.3, bm, 0, 2.3, -9, 0.01)); st.add(box(26, 4.6, 0.3, bm, 0, 2.3, 9, 0.01));
    for (const sx of [-1, 1]) st.add(box(0.3, 4.6, 18, bm, sx * 13, 2.3, 0, 0.01));
    // tall windows on the back wall, with the sky behind
    const skyT = canvasTex(64, 128, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7ab8f0'); g.addColorStop(1, '#e8f4fc'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
    for (const x of [-9, -3, 3, 9]) { const m = glowMat('#ffffff', { map: skyT }); winMats.push(m); const w = mesh(new THREE.PlaneGeometry(2.2, 2.8), m, { cast: false }); w.position.set(x, 2.5, -8.84); st.add(w);
      st.add(box(2.4, 0.14, 0.12, '#2a2a30', x, 1.08, -8.8, 0.004)); st.add(box(2.4, 0.14, 0.12, '#2a2a30', x, 3.92, -8.8, 0.004)); st.add(box(0.1, 2.8, 0.1, '#2a2a30', x, 2.5, -8.8, 0.003)); st.add(box(2.2, 0.08, 0.1, '#2a2a30', x, 2.5, -8.8, 0.003)); }
    // the ceiling: timber trusses and fluorescent tubes
    const ceil = mesh(new THREE.PlaneGeometry(26, 18), toonMat('#5a4a3a'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.y = 4.6; st.add(ceil);
    for (let i = 0; i < 8; i++) st.add(box(26, 0.3, 0.22, '#6a5038', 0, 4.4, -8 + i * 2.3, 0.006));
    for (const z of [-5.2, -1.6, 2.0]) for (const x of [-5.4, 0, 5.4]) { const m = glowMat('#f4fbff'); tubeMats.push(m); st.add(box(1.8, 0.08, 0.36, '#d8d8dc', x, 3.9, z + 0.4, 0.004)); const tb = mesh(new THREE.BoxGeometry(1.7, 0.03, 0.28), m, { cast: false }); tb.position.set(x, 3.85, z + 0.4); st.add(tb); st.add(box(0.02, 0.5, 0.02, '#2a2a2a', x, 4.15, z + 0.4, 0)); }
    // the rows of workstations, all facing the back wall
    let i = 0;
    for (const z of [-5.2, -1.6, 2.0]) for (const x of [-7.2, -3.6, 0, 3.6, 7.2]) { const w = workstation(i, { map: STATIC[(i * 3) % 5] }); w.position.set(x, 0, z); st.add(w); DESKS.push({ g: w, x, z, i }); i++; }
    // the left wall: the whiteboard with the schedule, a corkboard of storyboards; a calendar
    const wbT = canvasTex(1024, 576, (c, W, H) => { c.fillStyle = '#f8f8f4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a4aa8'; c.fillStyle = '#2a4aa8'; c.font = '700 118px "DejaVu Sans"'; c.textAlign = 'center'; c.save(); c.translate(W / 2, 140); c.rotate(-0.03); c.fillText('TOY STORY 2', 0, 0); c.restore();
      c.lineWidth = 6; c.beginPath(); c.moveTo(200, 172); c.lineTo(830, 160); c.stroke(); c.strokeStyle = '#2a2a2a'; c.lineWidth = 4; for (let k = 0; k < 6; k++) c.strokeRect(80 + k * 145, 230, 140, 200);
      c.fillStyle = '#c8222a'; c.font = '700 40px "DejaVu Sans"'; ['SEQ 1', 'SEQ 2', 'SEQ 3', 'SEQ 4', 'SEQ 5', 'SEQ 6'].forEach((s, k) => c.fillText(s, 150 + k * 145, 270)); c.fillStyle = '#2a8a3a'; for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) if (hash(k, j) > 0.3) c.fillText('✓', 150 + k * 145, 330 + j * 40);
      c.fillStyle = '#2a2a2a'; c.font = '700 44px "DejaVu Sans"'; c.fillText('ENTREGA →', 520, 520); });
    const wb = new THREE.Group(); wb.position.set(-12.8, 2.1, -3.2); wb.rotation.y = Math.PI / 2; st.add(wb);
    wb.add(box(3.4, 1.95, 0.06, '#c8c8d0', 0, 0, 0, 0.008)); const wbs = mesh(new THREE.PlaneGeometry(3.3, 1.86), toonMat('#ffffff', { map: wbT }), { cast: false }); wbs.position.z = 0.035; wb.add(wbs); wb.add(box(3.0, 0.06, 0.12, '#9a9aa4', 0, -1.02, 0.06, 0.004));
    const cork = new THREE.Group(); cork.position.set(-12.8, 2.1, 3.4); cork.rotation.y = Math.PI / 2; st.add(cork); cork.add(box(5.2, 2.2, 0.06, '#b8905a', 0, 0, 0, 0.008));
    const oldT = canvasTex(128, 96, (c, W, H) => { c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#7a7a7a'; c.lineWidth = 3; c.strokeRect(10, 10, W - 20, H - 30); c.beginPath(); c.arc(50, 45, 14, 0, 7); c.moveTo(20, 70); c.lineTo(110, 60); c.stroke(); });
    const newT = [0, 1, 2].map((k) => canvasTex(128, 96, (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); c.fillStyle = ['#8ac8f0', '#f0c88a', '#a8e0a0'][k]; c.fillRect(10, 10, W - 20, H - 30); c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 30); c.beginPath(); c.arc(40 + k * 20, 42, 12, 0, 7); c.moveTo(16, 62); c.lineTo(112, 54 + k * 4); c.stroke(); c.fillStyle = '#c8222a'; c.fillRect(W - 30, 4, 22, 10); }));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) { const m = toonMat('#ffffff', { map: oldT, side: THREE.DoubleSide }); const s = mesh(new THREE.PlaneGeometry(0.5, 0.38), m, { cast: false }); s.position.set(-2.3 + k * 0.57, 0.75 - r * 0.48, 0.04); cork.add(s); sheets.push({ s, m, old: oldT, nw: newT[(r + k) % 3], home: s.position.clone(), r, k }); }
    // the wall clock (front wall) and a calendar (left wall)
    const ck = new THREE.Group(); ck.position.set(6, 3.25, -8.82); st.add(ck);
    ck.add(cylM(0.42, 0.42, 0.06, '#f8f6f0', 0, 0, 0, 0.012)); ck.children[0].rotation.x = Math.PI / 2;
    for (let k = 0; k < 12; k++) ck.add(box(0.03, 0.08, 0.01, '#1a1a1a', Math.sin(k / 12 * Math.PI * 2) * 0.34, Math.cos(k / 12 * Math.PI * 2) * 0.34, 0.04, 0));
    clockH = new THREE.Group(); clockH.position.z = 0.05; ck.add(clockH); clockH.add(box(0.04, 0.22, 0.01, '#1a1a1a', 0, 0.09, 0, 0));
    clockM = new THREE.Group(); clockM.position.z = 0.06; ck.add(clockM); clockM.add(box(0.03, 0.32, 0.01, '#c8222a', 0, 0.14, 0, 0));
    wallCal = F.calendar([['DIC', '1998'], ['ENE', '1999'], ['FEB', '1999'], ['MAR', '1999'], ['ABR', '1999'], ['MAY', '1999'], ['JUN', '1999'], ['JUL', '1999'], ['AGO', '1999'], ['SEP', '1999']]);
    wallCal.position.set(-12.8, 2.3, 7.0); wallCal.rotation.y = Math.PI / 2; wallCal.scale.setScalar(1.3); st.add(wallCal);
    // the door to the machine room, posters, plants, a water cooler
    st.add(box(0.1, 2.4, 1.3, '#6a4a32', 12.82, 1.2, -6.2, 0.006));
    for (const [x, z, s] of [[-11.8, -8.2, 1.2], [11.8, 8.2, 1.0], [11.8, -3.2, 1.1]]) { const pot = cylM(0.28, 0.22, 0.5, '#c8643a', x, 0.25, z, 0.006); st.add(pot); const b = mesh(K.bushGeo(7 + x, 0.55, '#3e7a3a'), K.std('#ffffff', { vertexColors: true, flatShading: true })); b.position.set(x, 0.85 * s, z); b.scale.setScalar(s); st.add(outline(b, 0.01)); }
    const wc = new THREE.Group(); wc.position.set(11.9, 0, 3); st.add(wc); wc.add(box(0.5, 1.0, 0.5, '#e8e8ec', 0, 0.5, 0, 0.008)); const bt = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 16), toonMat('#8ad0f0', { transparent: true, opacity: 0.75 })); bt.position.y = 1.25; wc.add(outline(bt, 0.006));
    const posT = (k) => canvasTex(256, 352, (c, W, H) => { c.fillStyle = ['#2a3a6a', '#6a2a3a', '#2a5a3a'][k]; c.fillRect(0, 0, W, H); c.fillStyle = ['#ffd86a', '#8ad8ff', '#ffb0c8'][k]; c.beginPath(); c.arc(W / 2, 140, 70, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.font = '900 34px "DejaVu Sans"'; c.textAlign = 'center'; c.fillText(['RENDER', 'SHADERS', 'LIGHTING'][k], W / 2, 290); c.font = '700 22px "DejaVu Sans"'; c.fillText('CLASS OF \'97', W / 2, 324); });
    for (let k = 0; k < 3; k++) { const p = mesh(new THREE.PlaneGeometry(0.9, 1.24), toonMat('#ffffff', { map: posT(k) }), { cast: false }); p.position.set(-6 + k * 4, 2.3, 8.84); p.rotation.y = Math.PI; st.add(outline(p, 0.006)); }
  }
  const HERO = DESKS.find((d) => d.x === 0 && d.z === -1.6), TERM = DESKS.find((d) => d.x === 3.6 && d.z === 2.0);
  const ROWA = [-3.6, 0, 3.6].map((x) => DESKS.find((d) => d.x === x && d.z === -5.2));
  HERO.g.userData.mon.userData.sm.map = SCR.main.tex; TERM.g.userData.mon.userData.sm.map = SCR.term.tex;
  ROWA.forEach((d, k) => { d.g.userData.mon.userData.sm.map = SCR[['a', 'b', 'c'][k]].tex; });
  for (const d of DESKS) d.m0 = d.g.userData.mon.userData.sm.map;
  // a point on a desk (desk-local) -> world
  const onDesk = (d, x, y, z) => W3('studio', d.x + x, y, d.z + z);
  const scrW = (d) => onDesk(d, 0, 0.96 + 0.37, -0.2 + 0.252);

  // ================================================================ the machine room
  const sv = G.server;
  const ledMats = [], ledTex = [0, 1, 2].map((k) => canvasTex(128, 256, (c, W, H) => { c.fillStyle = '#16181e'; c.fillRect(0, 0, W, H); for (let r = 0; r < 24; r++) { c.fillStyle = '#2a2e38'; c.fillRect(6, 6 + r * 10.4, W - 12, 7); for (let j = 0; j < 6; j++) { const on = hash(r * 6 + j, k) > 0.45; c.fillStyle = on ? ['#3aff6a', '#ffb83a', '#3aff6a', '#6ad8ff'][(r + j) % 4] : '#222'; c.fillRect(12 + j * 9, 8 + r * 10.4, 5, 3); } } }));
  const ledOff = canvasTex(128, 256, (c, W, H) => { c.fillStyle = '#16181e'; c.fillRect(0, 0, W, H); for (let r = 0; r < 24; r++) { c.fillStyle = '#22252e'; c.fillRect(6, 6 + r * 10.4, W - 12, 7); } });
  let tapeLcd, tapeLed;
  const lcdTex = [canvasTex(256, 96, (c, W, H) => { c.fillStyle = '#2a0a0a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ff3a2a'; c.font = `900 40px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ERROR', W / 2, 34); c.font = `700 22px ${MONO}`; c.fillText('backup failed', W / 2, 74); }),
    canvasTex(256, 96, (c, W, H) => { c.fillStyle = '#2a0a0a'; c.fillRect(0, 0, W, H); c.fillStyle = '#6a1a14'; c.font = `900 40px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ERROR', W / 2, 34); }),
    canvasTex(256, 96, (c, W, H) => { c.fillStyle = '#0a2a14'; c.fillRect(0, 0, W, H); c.fillStyle = '#5aff7a'; c.font = `900 36px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BACKUP', W / 2, 34); c.font = `700 22px ${MONO}`; c.fillText('ready', W / 2, 74); })];
  const SOCKET = V(4.92, 1.0, -1.4);
  {
    const tiles = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#9aa0a8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#6a7078'; c.lineWidth = 4; for (let k = 0; k <= 4; k++) { c.beginPath(); c.moveTo(k * 64, 0); c.lineTo(k * 64, H); c.moveTo(0, k * 64); c.lineTo(W, k * 64); c.stroke(); } for (let i = 0; i < 16; i++) { c.fillStyle = '#7a8088'; c.beginPath(); c.arc((i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 32, 3, 0, 7); c.fill(); } }, { repeat: [5, 4] });
    const fl = mesh(new THREE.PlaneGeometry(10, 8), toonMat('#ffffff', { map: tiles }), { cast: false }); fl.rotation.x = -Math.PI / 2; sv.add(fl);
    sv.add(box(10, 3.4, 0.2, '#4a5462', 0, 1.7, -4, 0.008)); sv.add(box(10, 3.4, 0.2, '#4a5462', 0, 1.7, 4, 0.008)); for (const s of [-1, 1]) sv.add(box(0.2, 3.4, 8, '#4a5462', s * 5, 1.7, 0, 0.008));
    const cl = mesh(new THREE.PlaneGeometry(10, 8), toonMat('#3a4250'), { cast: false }); cl.rotation.x = Math.PI / 2; cl.position.y = 3.4; sv.add(cl);
    for (const z of [-2, 1]) { sv.add(box(3.4, 0.06, 0.3, '#d8d8dc', 0, 3.3, z, 0.004)); const tb = mesh(new THREE.BoxGeometry(3.2, 0.03, 0.22), glowMat('#e8f4ff'), { cast: false }); tb.position.set(0, 3.26, z); sv.add(tb); }
    sv.add(box(0.12, 0.4, 3, '#c8c8cc', 4.85, 3.0, 0, 0.004));
    // racks; the middle one is the master
    for (const x of [-3.2, -1.6, 0, 1.6, 3.2]) { const big = x === 0; const r = new THREE.Group(); r.position.set(x, 0, -3.35); sv.add(r);
      r.add(box(big ? 1.4 : 1.2, big ? 2.6 : 2.3, 1.0, '#22262e', 0, big ? 1.3 : 1.15, 0, 0.012)); r.add(box(big ? 1.3 : 1.1, 0.08, 0.04, '#5a606a', 0, big ? 2.5 : 2.2, 0.52, 0.004));
      for (const sx of [-1, 1]) { const m = new THREE.MeshBasicMaterial({ map: ledTex[Math.abs(Math.round(x * 7 + sx * 3)) % 3], toneMapped: false }); ledMats.push(m); const p = mesh(new THREE.PlaneGeometry(0.46, big ? 1.9 : 1.6), m, { cast: false }); p.position.set(sx * (big ? 0.3 : 0.27), big ? 1.35 : 1.2, 0.505); r.add(p); }
      if (big) { const lt = canvasTex(256, 64, (c, W, H) => { c.fillStyle = '#d8d8d0'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1a'; c.font = `900 34px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MASTER', W / 2, H / 2 + 2); }); const lb = mesh(new THREE.PlaneGeometry(0.7, 0.18), toonMat('#ffffff', { map: lt }), { cast: false }); lb.position.set(0, 2.38, 0.51); r.add(lb); } }
    // the wall socket on the right wall
    const sk = new THREE.Group(); sk.position.copy(SOCKET); sv.add(sk); sk.add(box(0.04, 0.24, 0.18, '#e8e8e0', 0, 0, 0, 0.004)); for (const s of [-1, 1]) sk.add(box(0.01, 0.05, 0.015, '#1a1a1a', -0.025, 0, s * 0.035, 0));
    const warn = canvasTex(256, 96, (c, W, H) => { c.fillStyle = '#f4d03a'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1a'; c.font = '900 30px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('¡NO DESENCHUFAR!', W / 2, H / 2 + 2); });
    const wn = mesh(new THREE.PlaneGeometry(0.6, 0.22), toonMat('#ffffff', { map: warn }), { cast: false }); wn.position.set(4.89, 1.38, -1.4); wn.rotation.y = -Math.PI / 2; sv.add(wn);
    // the tape library and its printer
    const tl = new THREE.Group(); tl.position.set(-4.3, 0, 0.4); tl.rotation.y = Math.PI / 2; sv.add(tl);
    tl.add(box(1.4, 2.1, 0.9, '#c8c8c0', 0, 1.05, 0, 0.012)); const gw = mesh(new THREE.PlaneGeometry(1.0, 0.9), toonMat('#2a3a4a', { transparent: true, opacity: 0.55 }), { cast: false }); gw.position.set(0, 1.25, 0.455); tl.add(gw);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) tl.add(box(0.11, 0.17, 0.3, ['#2a2a30', '#3a3a6a'][(r + k) % 2], -0.4 + k * 0.133, 0.9 + r * 0.22, 0.2, 0.003));
    tapeLcd = new THREE.MeshBasicMaterial({ map: lcdTex[2], toneMapped: false }); const lcd = mesh(new THREE.PlaneGeometry(0.5, 0.19), tapeLcd, { cast: false }); lcd.position.set(0, 1.9, 0.456); tl.add(lcd);
    tapeLed = glowMat('#3aff6a'); const led = mesh(new THREE.SphereGeometry(0.03, 10, 8), tapeLed, { cast: false }); led.position.set(0.45, 1.9, 0.46); tl.add(led);
    const tb = new THREE.Group(); tb.position.set(-3.9, 0, 2.4); sv.add(tb); tb.add(box(1.2, 0.06, 0.7, '#8a8a90', 0, 0.82, 0, 0.006)); for (const sx of [-1, 1]) tb.add(box(0.05, 0.8, 0.6, '#5a5a64', sx * 0.55, 0.4, 0, 0.004));
    tb.add(box(0.7, 0.24, 0.5, '#d8d4c8', 0, 0.97, -0.05, 0.008)); tb.add(box(0.5, 0.04, 0.2, '#2a2a30', 0, 1.1, 0.12, 0.003));
  }
  const PRINTER = W3('server', -3.9, 1.1, 2.62);

  // ================================================================ Galyn's house: the room with the crib and the home computer
  const hm = G.home;
  const viewMat = glowMat('#ffffff');
  let mobile, rocker, bouncer;
  const viewDay = canvasTex(256, 192, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6aaef0'); g.addColorStop(1, '#d8ecfa'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#5a8a4a'; c.fillRect(0, 130, W, 62); c.fillStyle = '#f2ece0'; c.fillRect(30, 96, 70, 44); c.fillStyle = '#8a3a2a'; c.beginPath(); c.moveTo(24, 98); c.lineTo(65, 70); c.lineTo(106, 98); c.fill(); c.fillStyle = '#3e6a2e'; for (const [x, r] of [[150, 34], [200, 28], [236, 22]]) { c.beginPath(); c.arc(x, 110, r, 0, 7); c.fill(); } });
  const viewDusk = canvasTex(256, 192, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a4a8a'); g.addColorStop(0.6, '#f08a5a'); g.addColorStop(1, '#ffd890'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#fff0b0'; c.beginPath(); c.arc(180, 128, 22, 0, 7); c.fill(); c.fillStyle = '#3a3a3a'; c.fillRect(0, 130, W, 62); c.fillStyle = '#4a3a3a'; c.fillRect(30, 96, 70, 44); c.beginPath(); c.moveTo(24, 98); c.lineTo(65, 70); c.lineTo(106, 98); c.fill(); c.fillStyle = '#ffd070'; c.fillRect(50, 110, 14, 14); c.fillStyle = '#2a3a2a'; for (const [x, r] of [[150, 34], [226, 22]]) { c.beginPath(); c.arc(x, 110, r, 0, 7); c.fill(); } });
  {
    const wood = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#c8945a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = ['#b8844a', '#d0a06a', '#c08c52'][i % 3]; c.fillRect(0, i * 32, W, 30); } c.strokeStyle = 'rgba(80,40,10,0.35)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, i * 32); c.lineTo(W, i * 32); c.stroke(); c.beginPath(); c.moveTo(hash(i, 1) * W, i * 32); c.lineTo(hash(i, 1) * W, i * 32 + 32); c.stroke(); } }, { repeat: [3, 3] });
    const fl = mesh(new THREE.PlaneGeometry(9, 8), toonMat('#ffffff', { map: wood }), { cast: false }); fl.rotation.x = -Math.PI / 2; hm.add(fl);
    const wall = toonMat('#f4e6c0');
    hm.add(box(9, 3.2, 0.2, wall, 0, 1.6, -3.6, 0.008)); hm.add(box(9, 3.2, 0.2, wall, 0, 1.6, 3.6, 0.008)); for (const s of [-1, 1]) hm.add(box(0.2, 3.2, 7.4, wall, s * 4.4, 1.6, 0, 0.008));
    hm.add(box(8.8, 0.9, 0.06, '#e8d0a0', 0, 0.45, -3.47, 0.004)); hm.add(box(8.8, 0.06, 0.08, '#c8a870', 0, 0.92, -3.46, 0.003));
    const cl = mesh(new THREE.PlaneGeometry(9, 8), toonMat('#f8f2e6'), { cast: false }); cl.rotation.x = Math.PI / 2; cl.position.y = 3.2; hm.add(cl);
    // the window and its view; curtains
    const vw = mesh(new THREE.PlaneGeometry(2.2, 1.65), viewMat, { cast: false }); vw.position.set(-1.0, 1.75, -3.48); hm.add(vw);
    hm.add(box(2.4, 0.12, 0.16, '#f8f8f4', -1.0, 0.9, -3.42, 0.004)); hm.add(box(2.4, 0.12, 0.12, '#f8f8f4', -1.0, 2.6, -3.44, 0.004)); for (const s of [-1, 0, 1]) hm.add(box(0.08, 1.7, 0.1, '#f8f8f4', -1.0 + s * 1.12, 1.75, -3.44, 0.003)); hm.add(box(2.2, 0.06, 0.1, '#f8f8f4', -1.0, 1.75, -3.44, 0.003));
    for (const s of [-1, 1]) hm.add(box(0.5, 2.1, 0.1, '#e88aa0', -1.0 + s * 1.45, 1.75, -3.35, 0.006));
    // the crib with a mobile; a rocking chair; the baby bouncer
    const cr = new THREE.Group(); cr.position.set(-2.9, 0, -2.6); hm.add(cr); cr.add(box(1.5, 0.12, 0.9, '#f4f0e6', 0, 0.5, 0, 0.008)); cr.add(box(1.4, 0.12, 0.8, '#bfe0f4', 0, 0.6, 0, 0.004));
    for (const sz of [-1, 1]) { cr.add(box(1.5, 0.06, 0.06, '#f4f0e6', 0, 1.15, sz * 0.45, 0.004)); for (let k = 0; k < 11; k++) cr.add(box(0.035, 0.6, 0.035, '#f4f0e6', -0.7 + k * 0.14, 0.85, sz * 0.45, 0.002)); }
    for (const sx of [-1, 1]) cr.add(box(0.08, 1.3, 0.9, '#f4f0e6', sx * 0.75, 0.65, 0, 0.006));
    mobile = new THREE.Group(); mobile.position.set(-2.9, 2.0, -2.6); hm.add(mobile); mobile.add(box(0.02, 0.5, 0.02, '#c8c8c8', 0, 0.25, 0, 0));
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2; mobile.add(box(0.01, 0.2, 0.01, '#c8c8c8', Math.cos(a) * 0.3, -0.1, Math.sin(a) * 0.3, 0)); const sh = outline(mesh(new THREE.OctahedronGeometry(0.07, 0), toonMat(['#ffd86a', '#8ad8ff', '#ff9ab8', '#a8e88a'][k])), 0.004); sh.position.set(Math.cos(a) * 0.3, -0.24, Math.sin(a) * 0.3); mobile.add(sh); }
    const bounce = new THREE.Group(); bounce.position.set(0.55, 0, -2.3); bounce.rotation.y = -0.6; hm.add(bounce); bouncer = bounce; bounce.add(box(0.5, 0.06, 0.7, '#9a9aa4', 0, 0.05, 0, 0.004)); const seat = box(0.42, 0.06, 0.55, '#f4c8d8', 0, 0.3, 0, 0.006); seat.rotation.x = 0.5; bounce.add(seat);
    const ch = new THREE.Group(); ch.position.set(-1.9, 0, 0.6); ch.rotation.y = 1.9; hm.add(ch); rocker = ch; ch.add(box(0.7, 0.08, 0.6, '#8a5a32', 0, 0.55, 0, 0.006)); ch.add(box(0.66, 0.9, 0.07, '#8a5a32', 0, 1.0, -0.28, 0.006)); for (const sx of [-1, 1]) { const rk = mesh(new THREE.TorusGeometry(0.5, 0.03, 6, 16, Math.PI * 0.5), toonMat('#6a4224')); rk.rotation.set(0, Math.PI / 2, Math.PI * 1.25); rk.position.set(sx * 0.3, 0.52, 0.0); ch.add(outline(rk, 0.004)); }
    // the desk with the home computer, a lamp, a cordless phone base
    const dk = new THREE.Group(); dk.position.set(2.2, 0, -3.0); hm.add(dk); dk.add(box(1.6, 0.06, 0.8, '#a8784a', 0, 0.82, 0, 0.008)); for (const sx of [-1, 1]) dk.add(box(0.06, 0.8, 0.75, '#8a5a32', sx * 0.75, 0.4, 0, 0.004));
    const mon = crt({ map: SCR.home.tex }); mon.position.set(-0.15, 0.85, -0.1); dk.add(mon); hm.userData.mon = mon;
    dk.add(box(0.56, 0.04, 0.2, '#e0d8c4', -0.15, 0.87, 0.25, 0.005));
    const lamp = new THREE.Group(); lamp.position.set(0.6, 0.85, -0.1); dk.add(lamp); lamp.add(cylM(0.1, 0.12, 0.04, '#3a3a44', 0, 0.02, 0, 0.004)); lamp.add(box(0.03, 0.45, 0.03, '#3a3a44', 0, 0.25, 0, 0.003)); lamp.add(cylM(0.06, 0.16, 0.16, '#3a6a4a', 0, 0.5, 0.05, 0.004));
    dk.add(box(0.14, 0.05, 0.2, '#e8e4dc', 0.62, 0.87, 0.22, 0.004));
    const hc = new THREE.Group(); hc.position.set(2.05, 0, -2.05); hm.add(hc); hm.userData.chair = hc; hc.add(box(0.56, 0.08, 0.52, '#3a4a6a', 0, 0.48, 0, 0.006)); hc.add(box(0.54, 0.6, 0.07, '#3a4a6a', 0, 0.86, 0.26, 0.006)); hc.add(cylM(0.035, 0.035, 0.42, '#5a5a64', 0, 0.24, 0, 0.004));
    // a rug, a shelf of toys, photos, a lamp, the door
    const rug = mesh(new THREE.CircleGeometry(1.4, 32), toonMat('#e8b8c8'), { cast: false }); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.6, 0.012, -0.6); hm.add(rug); const rg2 = mesh(new THREE.RingGeometry(1.0, 1.15, 32), toonMat('#f4f0e6'), { cast: false }); rg2.rotation.x = -Math.PI / 2; rg2.position.set(-0.6, 0.014, -0.6); hm.add(rg2);
    const sh = new THREE.Group(); sh.position.set(4.2, 0, -1.2); sh.rotation.y = -Math.PI / 2; hm.add(sh); sh.add(box(1.4, 1.5, 0.35, '#f4f0e6', 0, 0.75, 0, 0.008)); for (const y of [0.5, 1.0]) sh.add(box(1.35, 0.04, 0.32, '#e0d8c8', 0, y, 0.01, 0.003));
    for (let k = 0; k < 5; k++) sh.add(cylM(0.12 - k * 0.018, 0.12 - k * 0.018, 0.05, ['#e83a3a', '#f4a83a', '#f4e03a', '#3ab85a', '#3a7ae8'][k], -0.4, 0.55 + k * 0.05, 0.02, 0.003));
    for (let k = 0; k < 3; k++) sh.add(box(0.16, 0.16, 0.16, ['#3ab85a', '#3a7ae8', '#e8a03a'][k], 0.1 + k * 0.2, 1.1, 0.02, 0.004));
    for (let k = 0; k < 3; k++) { const ph = canvasTex(96, 120, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.fillStyle = ['#8ac8f0', '#f0c88a', '#c8e8a0'][k]; c.fillRect(8, 8, W - 16, H - 16); c.fillStyle = '#f6e0cc'; c.beginPath(); c.arc(W / 2, H / 2 - 4, 18, 0, 7); c.fill(); }); const pf = mesh(new THREE.PlaneGeometry(0.36, 0.45), toonMat('#ffffff', { map: ph }), { cast: false }); pf.position.set(1.2 + k * 0.5, 1.9 + (k % 2) * 0.2, -3.48); hm.add(outline(pf, 0.008)); }
    hm.add(box(0.1, 2.3, 1.1, '#c8a878', 4.29, 1.15, 1.8, 0.006));
  }
  const HDESK = (x, y, z) => W3('home', 2.2 + x, y, -3.0 + z);

  // ================================================================ her street, the road to the studio, the studio building
  const sr = G.street;
  const RZ = 8, LANE_W = 6.3, LANE_E = 9.7; // the road along x; heading -x you drive in the near lane (z 6.3)
  {
    K.ground(sr, { base: '#6a9a44', specks: ['#5e8a3a', '#72a24a', '#5a8638', '#7eaa50', '#64923e'], repeat: 160, seed: 8 });
    B.road(sr, (d) => V(d, 0, RZ), -260, 320, { w: 7 });
    const conc = (c, W, H) => { c.fillStyle = '#c8c4b8'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(80,70,60,0.25)'; for (let i = 0; i < 40; i++) c.fillRect(i * (W / 40), 0, 2, H); };
    K.patch(sr, 580, 1.8, conc, { x: 30, z: RZ - 4.4, y: 0.015, res: [4096, 16] }); K.patch(sr, 580, 1.8, conc, { x: 30, z: RZ + 4.4, y: 0.015, res: [4096, 16] });
    K.patch(sr, 3, 9, conc, { x: 5.2, z: -0.2, y: 0.016, res: [64, 256] });
    const hs = F.usHouse(); hs.position.set(0, 0, -3.5); sr.add(hs);
    B.picket(sr, [[-6, 2.2], [3.4, 2.2]]); const mb = B.mailbox(''); mb.position.set(3.8, 0, RZ - 4.0); sr.add(mb);
    const bushMat = K.std('#ffffff', { vertexColors: true, flatShading: true });
    for (const [x, z, s, sd] of [[-4.4, -0.2, 1.1, 2], [3.0, -0.4, 0.9, 3], [-6.5, 1.0, 1.2, 4]]) { const b = mesh(K.bushGeo(sd, 0.8, '#3e6a2e'), bushMat); b.position.set(x, 0.45 * s, z); b.scale.setScalar(s); sr.add(outline(b, 0.012)); }
    // the neighbours on both sides, street trees, poles
    for (let k = -6; k <= 9; k++) { if (k === 0) continue; const h = F.usHouse(); h.position.set(k * 15 + (hash(k, 1) - 0.5) * 2, 0, -3.5 - hash(k, 2) * 2); h.rotation.y = (hash(k, 3) - 0.5) * 0.1; sr.add(h); }
    for (let k = -6; k <= 9; k++) { const h = F.usHouse(); h.position.set(k * 15 + 7, 0, RZ + 12 + hash(k, 4) * 2); h.rotation.y = Math.PI; sr.add(h); }
    for (let k = -18; k <= 30; k++) { const x = k * 10 + 5; if (Math.abs(x - 5) < 4 || x > 195) continue; const t = B.bigTree(40 + k, 0.7 + hash(k, 5) * 0.25); t.position.set(x, 0, RZ - 5.6 - hash(k, 6)); sr.add(t); }
    for (let k = -12; k <= 22; k++) { const t = B.bigTree(90 + k, 0.7 + hash(k, 7) * 0.3); t.position.set(k * 13 + 2, 0, RZ + 6.2 + hash(k, 8)); sr.add(t); }
    for (let k = -8; k <= 12; k++) { const p = B.powerPole({ h: 7.2 }); p.position.set(k * 24 + 3, 0, RZ + 4.9); sr.add(p); }
    const trees = []; for (let i = 0; i < 160; i++) trees.push([-260 + hash(i, 1) * 580, -16 - hash(i, 2) * 70, 1.3 + hash(i, 3), hash(i, 4) > 0.5 ? 'round' : 'pine']); B.forest(sr, trees, { seed: 23 });
    // the studio: a long brick building with tall windows, a car park, palms
    const brick = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#d8c8b0'; c.fillRect(0, 0, W, H); for (let r = 0; r < 8; r++) for (let k = 0; k < 5; k++) { c.fillStyle = ['#a8583a', '#b8643f', '#9a4e34'][(r + k) % 3]; c.fillRect(k * 56 - (r % 2) * 28 + 2, r * 32 + 2, 52, 28); } }, { repeat: [16, 4] });
    const bd = new THREE.Group(); bd.position.set(236, 0, -20); sr.add(bd);
    bd.add(box(46, 9, 14, toonMat('#ffffff', { map: brick }), 0, 4.5, 0, 0.03)); bd.add(box(46.6, 0.6, 14.6, '#5a4a3a', 0, 9.2, 0, 0.012));
    for (let k = 0; k < 11; k++) for (const y of [2.6, 6.6]) { const w = mesh(new THREE.PlaneGeometry(2.4, 2.8), toonMat('#3a5a7a'), { cast: false }); w.position.set(-20 + k * 4, y, 7.02); bd.add(w); bd.add(box(2.6, 0.18, 0.14, '#e8e4dc', -20 + k * 4, y - 1.5, 7.05, 0.004)); }
    bd.add(box(4, 3.2, 0.3, '#2a2a30', 0, 1.6, 7.1, 0.008)); bd.add(box(5, 0.3, 1.6, '#c8322a', 0, 3.5, 7.6, 0.008));
    K.patch(sr, 46, 12, (c, W, H) => { c.fillStyle = '#4a4a50'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8e4d8'; for (let k = 0; k < 16; k++) c.fillRect(k * W / 16, 0, 3, H * 0.45); }, { x: 236, z: -7.5, y: 0.02, res: [1024, 256] });
    for (const x of [216, 228, 248, 258]) { const p = new THREE.Group(); p.position.set(x, 0, -1.0); sr.add(p); p.add(cylM(0.18, 0.26, 8, '#8a6a4a', 0, 4, 0, 0.008)); for (let k = 0; k < 7; k++) { const lf = box(0.3, 0.05, 2.4, '#3a8a3a', Math.sin(k / 7 * Math.PI * 2) * 1.0, 7.8, Math.cos(k / 7 * Math.PI * 2) * 1.0, 0.004); lf.rotation.set(-0.5, k / 7 * Math.PI * 2, 0); p.add(lf); } }
  }
  const lane = (x, z = LANE_W) => W3('street', x, 0, z);

  // ================================================================ the screening room
  const sc = G.screen;
  let screenMat;
  const SEATS = [];
  {
    sc.add(box(12, 4.4, 0.2, '#2a1a22', 0, 2.2, -6, 0.006)); sc.add(box(12, 4.4, 0.2, '#2a1a22', 0, 2.2, 6, 0.006)); for (const s of [-1, 1]) sc.add(box(0.2, 4.4, 12, '#3a1e2a', s * 6, 2.2, 0, 0.006));
    const fl = mesh(new THREE.PlaneGeometry(12, 12), toonMat('#4a2a34'), { cast: false }); fl.rotation.x = -Math.PI / 2; sc.add(fl);
    for (let k = 0; k < 6; k++) sc.add(box(0.5, 4.2, 0.3, '#5a2a3a', k % 2 ? -5.7 : 5.7, 2.1, -4 + Math.floor(k / 2) * 3.6, 0.006));
    screenMat = glowMat('#ffffff', { map: SCR.big.tex }); const scr = mesh(new THREE.PlaneGeometry(6.4, 3.6), screenMat, { cast: false }); scr.position.set(0, 2.4, -5.85); sc.add(scr);
    sc.add(box(6.8, 0.2, 0.2, '#1a1a1e', 0, 4.3, -5.8, 0.004)); sc.add(box(6.8, 0.2, 0.2, '#1a1a1e', 0, 0.5, -5.8, 0.004));
    for (let r = 0; r < 3; r++) { const z = -1.2 + r * 1.6, y = r * 0.3; sc.add(box(11.6, 0.3, 1.6, '#3a222c', 0, y - 0.15 + 0.15, z + 0.3, 0.004));
      for (let k = 0; k < 6; k++) { const x = -3.2 + k * 1.28, s = new THREE.Group(); s.position.set(x, y, z); sc.add(s); s.add(box(0.95, 0.14, 0.7, '#a8222a', 0, 0.5, 0, 0.006)); s.add(box(0.95, 0.8, 0.14, '#a8222a', 0, 0.92, 0.36, 0.006)); for (const sx of [-1, 1]) s.add(box(0.08, 0.6, 0.7, '#2a1a1a', sx * 0.5, 0.45, 0, 0.004)); SEATS.push([x, y, z]); } }
    const booth = mesh(new THREE.PlaneGeometry(0.8, 0.5), glowMat('#fff6d8'), { cast: false }); booth.position.set(0, 3.4, 5.89); booth.rotation.y = Math.PI; sc.add(booth);
    const beam = mesh(new THREE.ConeGeometry(2.6, 11.8, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), { cast: false });
    beam.rotation.x = -Math.PI / 2 - 0.08; beam.position.set(0, 2.9, 0); sc.add(beam);
  }
  const seatAt = (r, k) => SEATS[r * 6 + k];

  // ================================================================ the cinema at the premiere, an evening in November 1999
  const cn = G.cinema;
  const bulbs = [];
  {
    const road = mesh(new THREE.PlaneGeometry(120, 10), toonMat('#3a3a44'), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, 6); cn.add(road);
    const walk = mesh(new THREE.PlaneGeometry(120, 4), toonMat('#9a9298'), { cast: false }); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.03, -0.5); cn.add(walk);
    const side = mesh(new THREE.PlaneGeometry(2.6, 40), toonMat('#9a9298'), { cast: false }); side.rotation.x = -Math.PI / 2; side.position.set(8.25, 0.03, -20); cn.add(side);
    cn.add(box(120, 0.18, 0.3, '#b8b8c0', 0, 0.09, 1.5, 0.004));
    const fac = new THREE.Group(); fac.position.set(0, 0, -2.6); cn.add(fac);
    fac.add(box(14, 9, 1, '#e8c8a0', 0, 4.5, -0.5, 0.02)); fac.add(box(13.6, 8.6, 18, '#c8a07a', 0, 4.3, -10, 0.03)); fac.add(box(14.2, 0.5, 1.2, '#3a5ab8', 0, 9.1, -0.5, 0.01));
    fac.add(box(4, 2.6, 0.1, '#2a1a12', 0, 1.3, 0.02, 0.008)); for (const sx of [-1, 1]) fac.add(box(1.6, 2.4, 0.12, '#f8e0a0', sx * 3.2, 1.6, 0.03, 0.006));
    const marq = new THREE.Group(); marq.position.set(0, 4.0, 1.0); fac.add(marq);
    marq.add(box(10, 1.9, 2.2, '#f4ecd8', 0, 0, 0, 0.02)); marq.add(box(10.2, 0.25, 2.4, '#3a5ab8', 0, 1.05, 0, 0.01)); marq.add(box(10.2, 0.25, 2.4, '#3a5ab8', 0, -1.05, 0, 0.01));
    const mt = canvasTex(1024, 192, (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1a'; c.font = '900 92px "DejaVu Sans"'; c.textAlign = 'center'; c.fillText('PREMIERE', W / 2, 92); c.fillStyle = '#c8222a'; c.font = '900 70px "DejaVu Sans"'; c.fillText('TONIGHT', W / 2, 172); });
    const mtm = mesh(new THREE.PlaneGeometry(9.4, 1.6), glowMat('#ffffff', { map: mt }), { cast: false }); mtm.position.z = 1.12; marq.add(mtm);
    for (let i = 0; i < 30; i++) { const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), glowMat('#ffe08a'), { cast: false }); b.position.set(-4.9 + i * 0.338, i % 2 ? 1.05 : -1.05, 1.22); marq.add(b); bulbs.push(b); }
    // searchlights and a red carpet
    const carpet = mesh(new THREE.PlaneGeometry(3.2, 7), toonMat('#c8222a'), { cast: false }); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.04, 1.0); cn.add(carpet);
    for (const sx of [-1, 1]) { const rl = new THREE.Group(); rl.position.set(sx * 1.9, 0, 1.0); cn.add(rl); for (let k = 0; k < 4; k++) rl.add(cylM(0.05, 0.08, 1.0, '#d8b84a', 0, 0.5, -2.4 + k * 1.6, 0.004)); rl.add(cylM(0.03, 0.03, 4.8, '#a8222a', 0, 0.85, 0, 0)); rl.children.at(-1).rotation.x = Math.PI / 2; }
    const tb = F.ticketBooth('$5.00'); tb.position.set(-4.4, 0, -1.4); cn.add(tb);
    for (let i = 0; i < 6; i++) { const h = 6 + hash(i, 1) * 5; const bl = box(8, h, 8, ['#8a6a5a', '#6a5a6a', '#9a8a6a'][i % 3], (i < 3 ? -12 - i * 8.5 : 13.5), h / 2, i < 3 ? -6.6 : -8 - (i - 3) * 8.6, 0.02); cn.add(bl);
      for (let k = 0; k < 6; k++) { const w = mesh(new THREE.PlaneGeometry(0.9, 1.2), glowMat(hash(i * 7 + k, 3) > 0.4 ? '#ffd890' : '#3a3a4a'), { cast: false }); if (i < 3) { w.position.set(-12 - i * 8.5 - 2.6 + (k % 3) * 2.6, 3 + Math.floor(k / 3) * 2.4, -2.55); } else { w.position.set(9.45, 3 + Math.floor(k / 3) * 2.4, -8 - (i - 3) * 8.6 - 2.6 + (k % 3) * 2.6); w.rotation.y = -Math.PI / 2; } cn.add(w); } }
    for (const x of [-9, 9, 22]) { const lp = new THREE.Group(); lp.position.set(x, 0, 1.2); cn.add(lp); lp.add(cylM(0.08, 0.1, 4.4, '#2a2a30', 0, 2.2, 0, 0.006)); const hd = mesh(new THREE.SphereGeometry(0.25, 10, 8), glowMat('#ffe8b0'), { cast: false }); hd.position.y = 4.5; lp.add(hd); }
    for (const x of [-7, 7]) { const p = new THREE.Group(); p.position.set(x, 0, 2.2); cn.add(p); p.add(cylM(0.18, 0.26, 7, '#8a6a4a', 0, 3.5, 0, 0.008)); for (let k = 0; k < 7; k++) { const lf = box(0.3, 0.05, 2.2, '#2a6a3a', Math.sin(k / 7 * Math.PI * 2) * 0.9, 6.8, Math.cos(k / 7 * Math.PI * 2) * 0.9, 0.004); lf.rotation.set(-0.5, k / 7 * Math.PI * 2, 0); p.add(lf); } }
  }
  // the queue: along the front and round the corner
  const QUEUE = Array.from({ length: 14 }, (_, i) => (i < 7 ? [2.6 + i * 1.15, 0.1] : [8.2, -0.9 - (i - 7) * 1.2]));

  // ---------------------------------------------------------------- lighting rigs per set
  const sets = {
    studio: { group: st, env: { fog: ['#3a3430', 18, 60], bg: '#2a2622', hemi: ['#fff4e4', '#4a4048', 0.95], sun: ['#fff0d8', 1.3, [3, 10, 8]], fill: ['#d8e8ff', 0.6, [-6, 4, 8]], rim: ['#bfe0ff', 0.7, [4, 6, -10]], exposure: 1.08, sat: 1.12, warm: 1.04, vig: 0.4, bloom: 0.6, shadows: false }, apply: indoor },
    studioRed: { group: st, env: { fog: ['#2a1418', 14, 50], bg: '#1a0c10', hemi: ['#ffb0a8', '#2a1018', 0.7], sun: ['#ff8070', 1.0, [3, 10, 8]], fill: ['#ff6a5a', 0.5, [-6, 4, 8]], rim: ['#ff4a3a', 0.9, [4, 6, -10]], exposure: 1.1, sat: 1.15, warm: 1.08, vig: 0.55, bloom: 0.9, shadows: false }, apply: indoor },
    studioNight: { group: st, env: { fog: ['#0e1220', 14, 50], bg: '#0a0e18', hemi: ['#7a8ac8', '#14101a', 0.55], sun: ['#9ab0e8', 0.6, [3, 8, -6]], fill: ['#8ac8ff', 0.6, [2, 3, 6]], rim: ['#ffc080', 0.6, [-2, 5, -8]], exposure: 1.12, sat: 1.08, warm: 1.0, vig: 0.55, bloom: 0.95, shadows: false }, apply: indoor },
    server: { group: sv, env: { fog: ['#142028', 10, 34], bg: '#0e161c', hemi: ['#a8d8ff', '#1a2228', 0.8], sun: ['#d8f0ff', 1.0, [2, 9, 4]], fill: ['#6ac8ff', 0.6, [-4, 3, 6]], rim: ['#7affc8', 0.6, [2, 5, -8]], exposure: 1.1, sat: 1.08, warm: 0.92, vig: 0.5, bloom: 0.85, shadows: false }, apply: indoor },
    home: { group: hm, env: { fog: ['#f4e8d0', 14, 40], bg: '#f4e8d0', hemi: ['#fff8ec', '#8a7060', 1.05], sun: ['#fff4e0', 1.5, [-3, 8, 6]], fill: ['#ffe0c0', 0.6, [5, 3, 6]], rim: ['#ffffff', 0.6, [-2, 5, -8]], exposure: 1.06, sat: 1.12, warm: 1.06, vig: 0.32, bloom: 0.5, shadows: false }, apply: indoor },
    homeDusk: { group: hm, env: { fog: ['#e8a070', 12, 40], bg: '#e8a070', hemi: ['#ffd0a8', '#4a3040', 0.9], sun: ['#ffa060', 1.6, [-2, 3, -8]], fill: ['#8a8ad8', 0.45, [5, 3, 6]], rim: ['#ffb070', 1.1, [-2, 3, -10]], exposure: 1.08, sat: 1.18, warm: 1.14, vig: 0.45, bloom: 0.8, shadows: false }, apply: indoor },
    street: { group: sr, env: { fog: ['#d8e8f0', 60, 320], hemi: ['#fff8e8', '#5a7a3a', 1.05], sun: ['#fff4e0', 2.1, [8, 14, 10]], fill: ['#bfe0ff', 0.6, [-6, 4, 10]], rim: ['#ffffff', 0.6, [-4, 6, -12]], exposure: 1.04, sat: 1.15, warm: 1.04, vig: 0.28, bloom: 0.5 }, apply: daySky('#3a86d8', '#a9d8f0', '#fff0d0') },
    streetDusk: { group: sr, env: { fog: ['#e8a880', 40, 260], hemi: ['#ffd0b0', '#4a3a5a', 0.9], sun: ['#ffb070', 1.8, [-12, 5, -10]], fill: ['#8a8ad8', 0.5, [6, 4, 10]], rim: ['#ffc080', 1.2, [-4, 6, -14]], exposure: 1.06, sat: 1.18, warm: 1.12, vig: 0.4, bloom: 0.8 }, apply: daySky('#3a4a8a', '#e88a6a', '#ffd090') },
    screen: { group: sc, env: { fog: ['#14080c', 14, 50], bg: '#0e0608', hemi: ['#6a8ab8', '#1a0a10', 0.5], sun: ['#bfe0ff', 1.0, [0, 6, -12]], fill: ['#9ac8ff', 0.7, [0, 4, -10]], rim: ['#ff8a6a', 0.4, [0, 5, 10]], exposure: 1.12, sat: 1.1, warm: 0.98, vig: 0.55, bloom: 0.8, shadows: false }, apply: indoor },
    cinema: { group: cn, env: { fog: ['#1a1a38', 30, 140], hemi: ['#8a8ac8', '#1a1a2a', 0.85], sun: ['#a8b8ff', 0.8, [-8, 12, 10]], fill: ['#ffc890', 0.9, [0, 4, 8]], rim: ['#ff9a6a', 0.8, [-4, 6, -8]], exposure: 1.12, sat: 1.15, warm: 1.04, vig: 0.42, bloom: 1.0 }, apply: nightSky('#0a1030', '#3a2a5a', '#c86a5a') },
  };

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
    const look = o.look || [0, 0], mouth = o.expr === 'shock' ? Math.min(0.12, o.mouth || 0) : (o.mouth || 0);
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
  const fwd = (o) => V(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y));
  const rightOf = (o) => { const f = fwd(o); return V(-f.z, 0, f.x); };
  const headW = (c) => { c.root.updateMatrixWorld(true); return c.head.getWorldPosition(V(0, 0, 0)); };
  const handOf = (c, side) => { c.root.updateMatrixWorld(true); return c.arms.find((a) => a.side === side).grip.getWorldPosition(V(0, 0, 0)); };
  const place = (p, pos, yaw = 0, o = {}) => { p.visible = true; p.position.copy(pos); p.rotation.set(o.rx || 0, yaw + (o.ry || 0), o.rz || 0); p.scale.setScalar((o.s ?? 1) * (p.userData.s0 || 1)); return p; };
  // hold a prop in one hand (side -1: the right hand), in front of the chest
  function holdIn(c, p, side = -1, o = {}) { const H = headW(c), f = fwd(c.root), r = rightOf(c.root).multiplyScalar(side < 0 ? 1 : -1), sc = c.root.scale.x;
    const q = H.clone().addScaledVector(f, (o.f ?? 0.42) * sc).addScaledVector(r, (o.r ?? 0.3) * sc).add(V(0, (o.dy ?? -0.62) * sc, 0)); place(p, q, c.root.rotation.y + (o.yaw || 0), { rx: o.rx || 0, rz: o.rz || 0, s: o.s ?? 1 }); reach(c, side, q); return q; }
  function holdPhone(c, hs, side = -1) { const H = headW(c), f = fwd(c.root), r = rightOf(c.root).multiplyScalar(side < 0 ? 1 : -1), sc = c.root.scale.x;
    const p = H.clone().addScaledVector(r, 0.43 * sc).addScaledVector(f, 0.05 * sc).add(V(0, -0.1 * sc, 0)); place(hs, p, c.root.rotation.y + (side < 0 ? 0 : Math.PI), { rz: 0.25 * (side < 0 ? -1 : 1), s: sc }); reach(c, side, p.clone().addScaledVector(r, 0.04 * sc)); return p; }
  // seat heights: o.y so that the hips rest on a seat whose top is at `top`
  const seatY = (c, top, o = {}) => top - 0.6 * (o.size || c.root.userData.s0 || 1) + 0.14;
  // at a studio desk: the chair is at desk-local z 0.78, seat top 0.52; facing the screen (-z)
  function atDesk(c, t, d, o = {}) { return guy(c, t, 'studio', d.x + (o.dx || 0), d.z + 0.78 + (o.dz || 0), { ...o, yaw: Math.PI + (o.spin || 0), y: seatY(c, 0.52, o), sit: 1 }); }
  // both hands on the keyboard, fingers going
  function typeAt(c, t, d, k = 1, o = {}) { for (const s of [-1, 1]) { const hit = Math.max(0, Math.sin(t * (o.speed || 17) + c.seed + s * 1.7)); reach(c, s, onDesk(d, -s * 0.14, 0.94 + 0.035 * hit * k, 0.24)); } }
  // standing beside a desk, by the screen
  function byDesk(c, t, d, side, o = {}) { const x = d.x + side * (o.off ?? 0.98), z = d.z + (o.dz ?? 0.62); return guy(c, t, 'studio', x, z, { face: o.face || [d.x, d.z - 0.1], ...o }); }
  // seat someone in a car (car-local seat x, z; seat top at 0.85 car-local), facing forward
  function inCar(c, t, car, x, z, o = {}) { car.updateMatrixWorld(true); const p = car.localToWorld(V(x, 0.85, z)); guy(c, t, 'street', 0, 0, { ...o, size: 0.85, sit: 1, yaw: car.rotation.y + (o.yaw || 0) }); c.root.position.copy(p).add(V(0, -0.6 * 0.85, 0)); return c; }
  const carW = (car, x, y, z) => { car.updateMatrixWorld(true); return car.localToWorld(V(x, y, z)); };
  const scrOf = (d) => d.g.userData.mon.userData.sm;
  const whiteTex = stat(mkCanvas(8, 8, (c) => { c.fillStyle = '#f4fbff'; c.fillRect(0, 0, 8, 8); }));
  // a studio screen switching off at time t0: a white flash, then black
  function offAt(d, t, t0) { if (t < t0) return; scrOf(d).map = t < t0 + 0.07 ? whiteTex : blackTex; }
  // the pixels bursting out of a screen (centre P, facing n)
  function burst(c, P, n, o = {}) {
    const { i0 = 0, i1 = cubes.length, tb = 0, span = 1, speed = 2.2, spread = 0.9, life = 1.2, w = 0.5, h = 0.38, s = 1, grav = 0.6 } = o;
    const side = V(n.z, 0, -n.x);
    for (let i = i0; i < i1; i++) {
      const b = tb + hash(i, 7) * span, a = c.t - b; if (a < 0 || a > life) continue;
      const p = P.clone().addScaledVector(side, (hash(i, 1) - 0.5) * w).add(V(0, (hash(i, 2) - 0.5) * h, 0));
      const v = n.clone().multiplyScalar(speed * (0.6 + 0.8 * hash(i, 3))).addScaledVector(side, (hash(i, 4) - 0.5) * spread).add(V(0, (hash(i, 5) - 0.35) * spread * 0.8, 0));
      p.addScaledVector(v, a); p.y -= grav * a * a;
      place(cubes[i % cubes.length], p, a * 6 + i, { rx: a * 5 + i, rz: a * 4, s: s * (0.8 + 1.4 * hash(i, 6)) * (1 - sstep(life * 0.7, life, a)) });
    }
  }
  // files and folders floating up out of the screens and fading
  function evaporate(c, P, t0, n = 4, o = {}) { const a0 = c.t - t0; if (a0 < 0) return; for (let i = 0; i < n; i++) { const a = a0 - i * 0.12; if (a < 0 || a > 1.4) continue; spr(i % 3 ? 'file' : 'folder', P.clone().add(V((hash(i, 11) - 0.5) * 0.5 + Math.sin(a * 4 + i) * 0.08, a * (o.rise || 0.9), (hash(i, 12) - 0.5) * 0.2)), (o.size || 0.16) * (1 - 0.3 * a), { op: 1 - sstep(0.6, 1.4, a), rot: Math.sin(a * 3 + i) * 0.5 }); } }

  // the studio's people and their desks (index into DESKS); HERO (7) is yours
  const CREWD = [[crew[0], 8], [crew[1], 6], [crew[2], 2], [crew[3], 13], [crew[4], 1], [crew[5], 3], [pub[0], 12], [pub[1], 11], [pub[2], 0], [pub[3], 4], [pub[4], 14], [pub[5], 10], [pub[6], 5]];
  function studioCrew(c, mode, o = {}) {
    CREWD.forEach(([p, i], j) => {
      if (o.skip && o.skip.includes(p)) return;
      const d = DESKS[i], ph = hash(j, 3) * 6;
      if (mode === 'work') {
        const talk = Math.sin(c.t * 0.7 + ph) > 0.6;
        atDesk(p, c.t, d, { pose: talk ? 'talk' : 'idle', talk: talk ? 1 : 0, headYaw: talk ? 0.5 * Math.sin(ph) : 0.1 * Math.sin(c.t + ph), expr: talk ? 'happy' : 'neutral', mouth: talk ? 0.25 * Math.abs(Math.sin(c.t * 8 + ph)) : 0, spin: talk ? 0.35 * Math.sin(ph) : 0 });
        if (!talk) typeAt(p, c.t, d, 1, { speed: 12 + j });
      } else if (mode === 'panic') {
        const side = j % 2 ? 1 : -1, poses = ['flail', 'facepalm', 'open', 'flail', 'shrug'];
        byDesk(p, c.t, d, side, { pose: poses[j % 5], flail: 1, expr: 'shock', mouth: 0.4 + 0.3 * Math.abs(Math.sin(c.t * 6 + ph)), headYaw: 0.4 * Math.sin(c.t * 3 + ph), lean: -0.1 });
      } else if (mode === 'stand') {
        byDesk(p, c.t, d, j % 2 ? 1 : -1, { pose: j % 3 ? 'idle' : 'facepalm', expr: o.expr || 'sad', look: [0, -0.2], headPitch: 0.15 });
      } else if (mode === 'night') {
        atDesk(p, c.t, d, { pose: 'idle', expr: 'tired', headPitch: 0.1 }); typeAt(p, c.t, d, 1, { speed: 9 + j });
      }
    });
  }
  // the wall-clock hands (hours as a float)
  const setClock = (h) => { clockH.rotation.z = -h / 12 * Math.PI * 2; clockM.rotation.z = -h * Math.PI * 2; };
  const skyNight = canvasTex(64, 128, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1030'); g.addColorStop(1, '#2a3a6a'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; for (let i = 0; i < 14; i++) c.fillRect(hash(i, 1) * W, hash(i, 2) * H * 0.7, 2, 2); });
  const skyDawn = canvasTex(64, 128, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a6ab8'); g.addColorStop(0.6, '#f0a07a'); g.addColorStop(1, '#ffe0a0'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  const skyDay = winMats[0].map;
  const setWindows = (tex) => winMats.forEach((m) => { m.map = tex; });
  const setTubes = (on) => tubeMats.forEach((m, i) => m.color.set(typeof on === 'function' ? (on(i) ? '#f4fbff' : '#3a4048') : on ? '#f4fbff' : '#3a4048'));
  sets.studioDim = { group: st, env: { ...sets.studio.env, hemi: ['#d8e4ff', '#2a2430', 0.7], sun: ['#e8f0ff', 0.9, [3, 10, -8]], exposure: 1.04, vig: 0.5, bloom: 0.75 }, apply: indoor };
  sets.studioDusk = { group: st, env: { ...sets.studio.env, hemi: ['#ffd8b0', '#3a2a30', 0.8], sun: ['#ffa060', 1.4, [-2, 4, -10]], fill: ['#8a8ad8', 0.45, [-6, 4, 8]], rim: ['#ffb070', 1.0, [2, 4, -10]], warm: 1.14, vig: 0.48, bloom: 0.8 }, apply: indoor };
  sets.studioDawn = { group: st, env: { ...sets.studioNight.env, hemi: ['#ffd0b8', '#2a2030', 0.75], rim: ['#ffb070', 1.1, [-2, 4, -10]], warm: 1.1, bloom: 1.0 }, apply: indoor };

  // ---------------------------------------------------------------- shots
  const N = V(0, 0, 1);
  ledMats.forEach((m) => { m.userData.m0 = m.map; });
  const shots = {
    // 0-1.91 "¡Tu película se está borrando...": your screen breaks up into pixels that fly at us; whip round to you, standing, horrified
    hook: {
      set: 'studio', dof: 0.003, hand: 0.01, cap: 0.84,
      cam: (c) => { if (c.t < 0.95) { const u = sstep(0, 0.95, c.t); return { pos: onDesk(HERO, lerp(0.06, 0.02, u), lerp(1.47, 1.4, u), lerp(1.5, 1.08, u)).toArray(), look: onDesk(HERO, 0, 1.3, 0.05).toArray(), fov: 50 }; }
        const u = sstep(0.95, 1.91, c.t); return { pos: onDesk(HERO, lerp(1.0, 0.88, u), lerp(1.0, 1.06, u), lerp(0.62, 0.5, u)).toArray(), look: onDesk(HERO, lerp(-0.5, -0.56, u), 1.5, 1.45).toArray(), fov: 56 }; },
      act(c) {
        const k = 0.08 + 0.55 * sstep(0, 1.9, c.t);
        SCR.main.draw((x, W, H) => drawEaten(x, W, H, ROOM, k, 3));
        burst(c, scrW(HERO).add(V(0, 0, 0.03)), N, { tb: -0.3, span: 2.4, speed: 0.95, spread: 1.7, life: 0.85, w: 0.52, h: 0.4, grav: 0.2 });
        guy(oren, c.t, 'studio', HERO.x - 0.75, HERO.z + 1.6, { face: [HERO.x - 0.1, HERO.z], pose: 'flail', flail: 1, expr: 'shock', mouth: 0.1, lean: -0.18, look: [0.1, -0.1] });
        HERO.g.userData.chair.position.set(-0.75, 0, 2.3); HERO.g.userData.chair.rotation.y = 0.6;
        studioCrew(c, 'work');
        light(scrW(HERO).add(V(0, 0, 0.6)), ['#6affea', '#ff5aa8', '#ffffff'][Math.floor(c.t * 9) % 3], 0.6, 3, 2);
        c.chroma = 0.02 + 0.015 * Math.sin(c.t * 40); c.shake = 0.004;
      },
    },
    // 1.91-3.35 "delante de tus ojos!": from beside the screen: your face lit by it; behind you the others stand up
    hook2: {
      set: 'studio', dof: 0.003, hand: 0.012, cap: 0.86,
      cam: (c) => ({ pos: onDesk(HERO, lerp(-0.42, -0.4, c.u), lerp(1.4, 1.36, c.u), lerp(0.2, 0.3, c.u)).toArray(), look: onDesk(HERO, -0.62, 1.5, 1.75).toArray(), fov: 60 }),
      focus: () => headW(oren),
      act(c) {
        SCR.main.draw((x, W, H) => drawEaten(x, W, H, ROOM, 0.63 + 0.2 * sstep(1.9, 3.3, c.t), 3));
        burst(c, scrW(HERO).add(V(0.1, 0, 0.1)), V(-0.1, 0.15, 1).normalize(), { tb: 1.5, span: 1.8, speed: 1.0, spread: 0.6, life: 1.0, i0: 0, i1: 40, s: 0.55, grav: 0.2 });
        guy(oren, c.t, 'studio', HERO.x - 0.75, HERO.z + lerp(1.6, 1.85, sstep(1.91, 3.0, c.t)), { face: [HERO.x - 0.1, HERO.z], pose: 'flail', flail: 1, expr: 'shock', mouth: 0.1, lean: -0.18, look: [-0.1, -0.05], headRoll: 0.08 * Math.sin(c.t * 7) });
        HERO.g.userData.chair.position.set(-0.75, 0, 2.3); HERO.g.userData.chair.rotation.y = 0.6;
        studioCrew(c, 'work', { skip: [pub[0], pub[1], crew[3]] });
        const up = sstep(2.2, 2.7, c.t);
        for (const [p, i, sd] of [[pub[0], 12, 1], [pub[1], 11, 1], [crew[3], 13, -1]]) { const d = DESKS[i]; if (up < 0.5) atDesk(p, c.t, d, { pose: 'open', expr: 'shock', mouth: 0.4 }); else byDesk(p, c.t, d, sd, { pose: 'flail', flail: 1, expr: 'shock', mouth: 0.5, face: [-0.5, -0.4], off: 0.75, dz: 0.5 }); }
        light(scrW(HERO).add(V(-0.1, 0.05, 0.4)), ['#7afff0', '#ff6ab8', '#ffffff'][Math.floor(c.t * 8) % 3], 0.5, 3, 2);
        c.chroma = 0.02; c.shake = 0.005;
      },
    },
    // 3.35-5.63 "Escenas, personajes, decorados...": three screens, three cuts, each one dies on its word
    hook3: {
      set: 'studio', dof: 0.003, hand: 0.01, cap: 0.84,
      cam: (c) => {
        const [A, Bd, C] = ROWA;
        if (c.t < 3.99) { const u = sstep(3.35, 3.99, c.t); return { pos: onDesk(A, lerp(0.14, 0.08, u), lerp(1.5, 1.45, u), lerp(1.8, 1.45, u)).toArray(), look: onDesk(A, 0, 1.3, 0.05).toArray(), fov: 44 }; }
        if (c.t < 4.71) { const u = sstep(3.99, 4.71, c.t); return { pos: onDesk(Bd, lerp(-0.8, -0.68, u), lerp(1.08, 1.12, u), lerp(1.4, 1.2, u)).toArray(), look: onDesk(Bd, 0.02, 1.36, 0.05).toArray(), fov: 46, roll: 0.13 }; }
        const u = 1 - Math.pow(1 - sstep(4.71, 5.63, c.t), 2);
        return { pos: onDesk(C, lerp(0.35, 0.95, u), lerp(1.5, 1.8, u), lerp(1.6, 2.7, u)).toArray(), look: onDesk(C, lerp(0, -0.9, u), lerp(1.3, 1.2, u), 0.05).toArray(), fov: lerp(44, 50, u) };
      },
      act(c) {
        const IMG = [ROOM, MANN, WIRE], T0 = [3.42, 4.07, 4.8];
        ROWA.forEach((d, k) => {
          const a = c.t - T0[k], eat = sstep(0, 0.25, a), off = sstep(0.25, 0.5, a);
          SCR[['a', 'b', 'c'][k]].draw((x, W, H) => drawEaten(x, W, H, IMG[k], eat * 0.35, 5 + k, off));
          if (a > 0 && a < 0.9) burst(c, scrW(d), N, { i0: k * 28, i1: k * 28 + 28, tb: T0[k], span: 0.35, speed: 0.9, spread: 0.8, life: 0.8, s: 0.6, grav: 0.3 });
          if (a > 0.25 && a < 0.36) c.flash = 0.12;
          evaporate(c, scrW(d).add(V(0, 0.2, 0)), T0[k] + 0.3, 4, { size: 0.12, rise: 0.6 });
        });
        studioCrew(c, 'work', { skip: [crew[4], crew[2], crew[5]] });
        [[crew[4], 1, -1], [crew[2], 2, 1], [crew[5], 3, -1]].forEach(([p, i, sd], k) => { const d = DESKS[i], a = c.t - T0[k]; byDesk(p, c.t, d, sd, { pose: a > 0.3 ? (k === 1 ? 'facepalm' : 'flail') : 'open', flail: 1, expr: 'shock', off: 0.8, dz: 0.3, face: [d.x + sd * 0.3, d.z + 2] }); });
        byDesk(oren, c.t, HERO, -1, { pose: 'flail', flail: 1, expr: 'shock', off: 0.25, dz: 1.4 });
        c.chroma = 0.02;
      },
    },
    // 5.63-6.95 "¡todo desaparece!": high and wide: every screen in the studio goes out in a wave, files float away, everyone up
    hook3b: {
      set: 'studio', dof: 0.0006, hand: 0.012, cap: 0.86,
      cam: { pos: at('studio', -7.0, 4.1, 7.4), to: at('studio', -5.8, 3.95, 6.6), look: at('studio', 0.6, 0.3, -2.6), lookTo: at('studio', 0.9, 0.4, -2.2), fov: 54, ease: 'out' },
      act(c) {
        for (const d of DESKS) {
          if (d === HERO || ROWA.includes(d)) { scrOf(d).map = blackTex; continue; }
          const t0 = 5.7 + Math.hypot(d.x - 0, d.z + 1.6) * 0.07; offAt(d, c.t, t0); evaporate(c, scrW(d).add(V(0, 0.25, 0)), t0, 3, { size: 0.22, rise: 1.4 });
        }
        setTubes((i) => c.t < 6.35 + i * 0.03 || (c.t < 6.5 && Math.sin(c.t * 90 + i) > 0));
        studioCrew(c, 'panic');
        byDesk(oren, c.t, HERO, 1, { pose: 'flail', flail: 1, expr: 'shock', mouth: 0.6, off: 0.9, dz: 0.75 });
        for (let i = 0; i < 18; i++) { const a = (c.t * 0.5 + i / 18) % 1; spr('page', W3('studio', -6 + hash(i, 1) * 12, 0.6 + a * 3.2, -5 + hash(i, 2) * 8), 0.32, { rot: a * 6 + i, op: 1 - a }); }
        c.shake = 0.006;
      },
    },
    // 6.95-8.67 "«¡Desenchufad el servidor!»": the machine room; someone runs in and yanks the plug; sparks; the racks die
    plug: {
      set: 'server', dof: 0.002, hand: 0.014, cap: 0.84,
      cam: { pos: at('server', 2.9, 1.65, 2.8), to: at('server', 3.4, 1.45, 2.2), look: at('server', 4.3, 1.2, -1.6), lookTo: at('server', 4.35, 1.15, -1.65), fov: 50 },
      focus: () => W3('server', SOCKET.x - 0.3, SOCKET.y, SOCKET.z),
      act(c) {
        const yank = 7.72, run = sstep(6.95, 7.5, c.t), gp = W3('server', SOCKET.x - 0.14, SOCKET.y, SOCKET.z);
        let hand;
        if (c.t < 7.5) { guy(sysadmin, c.t, 'server', lerp(0.6, 4.2, run), lerp(-1.0, -1.95, run), { pose: 'run', run: 1, face: [4.9, -1.5], expr: 'angry', mouth: 0.5, lean: 0.25 }); hand = gp; }
        else { const back = sstep(yank, yank + 0.3, c.t); guy(sysadmin, c.t, 'server', 4.2 - 0.25 * back, -1.95 + 0.1 * back, { pose: 'idle', face: [lerp(4.9, 3.0, back), lerp(-1.4, 1.2, back)], expr: back > 0 ? 'shock' : 'angry', mouth: 0.5, lean: lerp(0.15, -0.3, back) });
          hand = gp.clone().lerp(W3('server', 4.35, 1.15, -1.55), back); reach(sysadmin, -1, hand); reach(sysadmin, 1, hand.clone().add(V(-0.05, -0.05, 0.12))); }
        const plugP = c.t < yank ? gp : hand; place(plug, plugP, Math.PI / 2 + (c.t > yank ? (c.t - yank) * 4 : 0), { rz: c.t > yank ? (c.t - yank) * 3 : 0 });
        hose(plugP, W3('server', 0.72, 0.4, -2.9), 0.35, 0.03, '#1a1a1e', 7);
        if (c.t > yank && c.t < yank + 0.45) { const a = (c.t - yank) / 0.45; for (let i = 0; i < 14; i++) spr('spark', W3('server', SOCKET.x - 0.1 - a * 0.8 * hash(i, 1), SOCKET.y + (hash(i, 2) - 0.3) * a * 0.9, SOCKET.z + (hash(i, 3) - 0.5) * a), 0.18 * (1 - a), { col: '#fff0a0' }); c.flash = 0.08 * (1 - a); c.shake = 0.02 * (1 - a); light(W3('server', SOCKET.x - 0.3, SOCKET.y, SOCKET.z), '#fff0c0', 0.9 * (1 - a), 3, 2); }
        ledMats.forEach((m, i) => { m.map = c.t > yank + 0.12 + i * 0.05 ? ledOff : m.userData.m0; });
      },
    },
    // 8.67-10.71 "Eres Oren Jacob, de Pixar.": you, slumped in your chair in front of the dead screen
    title: {
      set: 'studioDim', dof: 0.003, hand: 0.01, cap: 0.84,
      cam: { pos: onDesk(HERO, 2.75, 2.0, -1.55).toArray(), to: onDesk(HERO, 2.35, 1.92, -1.2).toArray(), look: onDesk(HERO, 0.05, 1.42, 0.85).toArray(), lookTo: onDesk(HERO, 0.05, 1.45, 0.88).toArray(), fov: 50 },
      focus: () => headW(oren),
      act(c) {
        scrOf(HERO).map = blackTex; for (const d of DESKS) scrOf(d).map = blackTex; setTubes(false);
        const sp = -0.45 + 0.1 * Math.sin(c.s * 0.9);
        atDesk(oren, c.t, HERO, { pose: 'idle', expr: 'sad', lean: -0.22, dz: 0.1, spin: sp, headPitch: -0.05, look: [0.15, -0.1], mouth: c.t > 9.6 && c.t < 10.0 ? 0.2 : 0 });
        HERO.g.userData.chair.rotation.y = sp;
        studioCrew(c, 'stand', { skip: [crew[0]] });
        byDesk(crew[0], c.t, DESKS[8], -1, { pose: 'facepalm', expr: 'sad', off: 0.8 });
        if (c.t > 9.3) spr('sweat', headW(oren).add(V(0.28, 0.26, 0.05)), 0.12, { op: 1 - sstep(10.2, 10.6, c.t) });
      },
    },
    // 10.71-12.07 "Es 1998 y": a few months back: the studio, a long brick building; people coming in with coffee
    title2: {
      set: 'street', dof: 0.0008, hand: 0.01, cap: 0.84,
      cam: { pos: at('street', 229.5, 0.9, 6.0), to: at('street', 231.0, 2.8, 4.4), look: at('street', 235.5, 3.0, -13), lookTo: at('street', 236, 4.4, -13), fov: 58 },
      act(c) {
        [[cars[1], 226], [cars[2], 241], [cars[3], 246.5]].forEach(([car, x]) => place(car, W3('street', x, 0, -9.2), Math.PI));
        [[crew[1], 0, 1], [crew[4], 1.4, -1], [crew[0], 3.5, 1]].forEach(([p, d0, sd], j) => { const z = lerp(-0.5, -8.5, sstep(10.71, 12.07, c.t)) - d0; guy(p, c.t + j, 'street', 234.6 + sd * 0.55 + j * 0.3, z, { yaw: Math.PI, pose: j === 1 ? 'talk' : 'hold', walk: 1, talk: j === 1 ? 1 : 0, expr: 'happy', mouth: j === 1 ? 0.25 * Math.abs(Math.sin(c.t * 8)) : 0 }); if (j !== 1) holdIn(p, cups[j], -1, { f: 0.38, r: 0.25, dy: -0.66 }); });
      },
    },
    // 12.07-14.79 "estáis haciendo Toy Story 2.": the whiteboard with the schedule; the team in front of it
    title3: {
      set: 'studio', dof: 0.002, hand: 0.01, cap: 0.84,
      cam: { pos: at('studio', -8.4, 1.9, 1.4), to: at('studio', -9.2, 2.05, 0.4), look: at('studio', -12.7, 2.2, -2.9), lookTo: at('studio', -12.7, 2.3, -3.15), fov: 48 },
      act(c) {
        guy(crew[1], c.t, 'studio', -11.9, -4.2, { face: [-12.8, -3.6], pose: 'point', expr: 'happy', talk: 1, mouth: 0.3 * Math.abs(Math.sin(c.t * 8)), headYaw: -0.2 });
        reach(crew[1], -1, W3('studio', -12.65, 2.55, -3.4 + 0.25 * Math.sin(c.t * 2)));
        guy(crew[2], c.t, 'studio', -11.2, -5.0, { face: [-12.8, -3.6], pose: 'hips', expr: 'happy', headPitch: 0.1 * Math.sin(c.t * 5) });
        guy(oren, c.t, 'studio', -10.8, -3.5, { face: [-12.8, -3.2], pose: 'hold', expr: 'happy', headPitch: 0.1 * Math.max(0, Math.sin(c.t * 4)) }); holdIn(oren, cups[0], -1, { f: 0.36, r: 0.28, dy: -0.62 });
        studioCrew(c, 'work', { skip: [crew[1], crew[2]] });
      },
    },
    // 14.79-16.47 "Alguien ha lanzado por error un comando": over a shoulder: the command typed, and Enter
    cmd: {
      set: 'studio', dof: 0.003, hand: 0.008, cap: 0.86,
      cam: { pos: onDesk(TERM, -0.5, 1.32, 1.1).toArray(), to: onDesk(TERM, -0.4, 1.28, 0.86).toArray(), look: onDesk(TERM, 0.06, 1.12, 0.1).toArray(), fov: 48 },
      focus: () => scrW(TERM),
      act(c) {
        const n = Math.round(CMD.length * sstep(14.95, 15.85, c.t)), enter = 16.07;
        SCR.term.draw((x, W, H) => drawTerm(x, W, H, n, c.t > enter ? Math.floor((c.t - enter) * 12) : 0, c.t));
        studioCrew(c, 'work', { skip: [crew[3]] });
        guy(crew[3], c.t, 'studio', TERM.x + 0.85, TERM.z + 0.5, { face: [TERM.x, TERM.z + 0.25], pose: 'idle', expr: 'neutral', lean: 0.2 });
        const tap = c.t < 15.9 ? Math.max(0, Math.sin(c.t * 22)) * 0.03 : (c.t < enter ? sstep(15.9, 16.0, c.t) * (1 - sstep(16.0, enter, c.t)) * 0.14 : 0);
        reach(crew[3], 1, onDesk(TERM, c.t < 15.9 ? 0.05 * Math.sin(c.t * 9) : 0.24, 0.93 + tap, 0.24));
        if (c.t > enter && c.t < enter + 0.15) { c.shake = 0.01; c.flash = 0.08; }
      },
    },
    // 16.47-17.63 "que lo borra todo.": the terminal floods with removals, red
    cmd2: {
      set: 'studioRed', dof: 0.003, hand: 0.014, cap: 0.86,
      cam: { pos: onDesk(TERM, -0.42, 1.42, 0.62).toArray(), to: onDesk(TERM, -0.14, 1.36, 0.34).toArray(), look: onDesk(TERM, 0.02, 1.33, 0.05).toArray(), fov: 46, ease: 'in' },
      act(c) {
        SCR.term.draw((x, W, H) => drawTerm(x, W, H, CMD.length, 5 + Math.floor((c.t - 16.07) * 26), c.t, 1));
        guy(crew[3], c.t, 'studio', TERM.x + 0.85, TERM.z + 0.5, { face: [TERM.x, TERM.z + 0.25], pose: 'facepalm', expr: 'shock' });
        studioCrew(c, 'work', { skip: [crew[3]] });
        light(scrW(TERM).add(V(0, 0, 0.4)), '#ff3a2a', 4 + 2 * Math.sin(c.t * 30), 4, 1.5);
        c.chroma = 0.2; c.shake = 0.004;
      },
    },
    // 17.63-19.23 "Y cuando por fin se para...": from behind your monitor: the team gathered round, silent
    lost: {
      set: 'studioDim', dof: 0.004, hand: 0.008, cap: 0.86,
      cam: { pos: onDesk(HERO, -1.9, 1.82, -0.38).toArray(), to: onDesk(HERO, -1.68, 1.74, -0.2).toArray(), look: onDesk(HERO, 0.0, 1.46, 0.85).toArray(), fov: 54 },
      focus: () => headW(oren),
      act(c) {
        SCR.main.draw((x, W, H) => drawTerm(x, W, H, CMD.length, 400, c.t, 1));
        for (const d of DESKS) if (d !== HERO) scrOf(d).map = blackTex;
        setTubes(false);
        const sp = lerp(0.1, 0.8, sstep(17.75, 18.7, c.t)); atDesk(oren, c.t, HERO, { pose: 'idle', expr: 'shock', mouth: 0.12, lean: 0.08, spin: sp, look: [0.1, -0.05], headPitch: 0.04 * Math.sin(c.t * 1.3) }); HERO.g.userData.chair.rotation.y = sp;
        studioCrew(c, 'stand', { expr: 'shock' });
        light(scrW(HERO).add(V(0, 0.1, 0.12)), '#bfe8ff', 0.07, 3, 2);
        if (c.t > 18.3) spr('sweat', headW(oren).add(V(-0.3, 0.26, 0)), 0.1, { op: 1 - sstep(18.95, 19.2, c.t) });
      },
    },
    // 19.23-21.79 "falta el 90% de la película.": over the shoulders: what's left on the disk; a mug slips from a hand
    lost2: {
      set: 'studioDim', dof: 0.004, hand: 0.008, cap: 0.86,
      cam: { pos: onDesk(HERO, -0.35, 2.15, 4.75).toArray(), to: onDesk(HERO, -0.25, 2.0, 4.2).toArray(), look: onDesk(HERO, 0.1, 1.2, -0.1).toArray(), fov: 40 },
      focus: () => scrW(HERO),
      act(c) {
        const left = lerp(1, 0.1, sstep(19.35, 20.2, c.t));
        SCR.main.draw((x, W, H) => drawDisk(x, W, H, left, c.t));
        for (const d of DESKS) if (d !== HERO) scrOf(d).map = blackTex; setTubes(false);
        guy(oren, c.t, 'studio', HERO.x - 0.8, HERO.z + 0.55, { face: [HERO.x, HERO.z - 0.1], pose: 'facepalm', expr: 'shock', mouth: 0.12, lean: 0.1 });
        guy(crew[0], c.t, 'studio', HERO.x + 0.85, HERO.z + 0.75, { face: [HERO.x, HERO.z - 0.2], pose: 'hold', expr: 'shock', mouth: 0.3 });
        const drop = 20.55, a = Math.max(0, c.t - drop), hp = handOf(crew[0], -1);
        if (c.t < drop) holdIn(crew[0], cups[1], -1, { f: 0.36, r: 0.22, dy: -0.6 });
        else { const p = W3('studio', hp.x + 0.15 * a, Math.max(0.06, hp.y - 4.9 * a * a), hp.z + 0.2 * a); place(cups[1], p, 0, { rx: a * 7, rz: a * 4 }); if (p.y < 0.1) for (let i = 0; i < 10; i++) spr('drop', p.clone().add(V((hash(i, 1) - 0.5) * 0.6, 0.05 + hash(i, 2) * 0.2, (hash(i, 3) - 0.5) * 0.6)), 0.08, { col: '#8a5a2a' }); }
        studioCrew(c, 'night', { skip: [crew[0], crew[1], pub[0]] });
        light(scrW(HERO).add(V(0, 0.1, 0.4)), '#bfe8ff', 1.2, 4, 1.6);
      },
    },
    // 21.79-24.13 "Tranquilo: hay copias de seguridad...": the tape library; you give it a pat
    backup: {
      set: 'server', dof: 0.002, hand: 0.01, cap: 0.84,
      cam: { pos: at('server', -2.4, 1.65, 3.4), to: at('server', -2.75, 1.6, 2.8), look: at('server', -3.55, 1.5, 0.6), lookTo: at('server', -3.7, 1.5, 0.55), fov: 48 },
      act(c) {
        const w = sstep(21.79, 22.6, c.t);
        ledMats.forEach((m) => { m.map = ledOff; });
        guy(oren, c.t, 'server', lerp(-1.7, -3.15, w), lerp(-0.6, 0.75, w), { face: w < 1 ? [-3.6, 0.6] : [-4.4, 0.6], pose: w < 1 ? 'idle' : 'talk', walk: w < 1 ? 1 : 0, talk: 1, expr: 'happy', mouth: w >= 1 ? 0.25 * Math.abs(Math.sin(c.t * 8)) : 0, headYaw: w >= 1 ? 0.7 : 0, look: [0.4, 0] });
        if (w >= 1) { const pat = Math.abs(Math.sin(c.t * 9)) * 0.06; reach(oren, -1, W3('server', -3.84, 1.5 + pat, 0.65)); }
        tapeLcd.map = lcdTex[2]; tapeLed.color.set('#3aff6a');
      },
    },
    // 24.13-26.12 "que llevaban semanas fallando.": the display turns red; the printer spits out a long list of failures
    backup2: {
      set: 'server', dof: 0.002, hand: 0.012, cap: 0.84,
      cam: { pos: at('server', -1.05, 1.85, 3.6), to: at('server', -1.35, 1.75, 3.35), look: at('server', -3.5, 1.3, 1.3), fov: 52 },
      focus: () => headW(oren),
      act(c) {
        ledMats.forEach((m) => { m.map = ledOff; });
        const err = c.t > 24.3; tapeLcd.map = err ? (Math.floor(c.t * 3) % 2 ? lcdTex[0] : lcdTex[1]) : lcdTex[2]; tapeLed.color.set(err ? (Math.floor(c.t * 4) % 2 ? '#ff2a1a' : '#4a0a0a') : '#3aff6a');
        guy(oren, c.t, 'server', -3.0, 2.05, { face: [-2.0, 4.3], pose: 'hold', expr: c.t > 25.0 ? 'shock' : 'sad', mouth: c.t > 25.0 ? 0.5 : 0.1, look: [0, -0.35], headPitch: 0.25 });
        const L = lerp(0.1, 1.6, sstep(24.3, 25.6, c.t)), hp = handOf(oren, 1).lerp(handOf(oren, -1), 0.5);
        const A = PRINTER.clone(), Bp = A.clone().lerp(hp, Math.min(1, L / Math.max(0.01, A.distanceTo(hp))));
        const st1 = printout; place(st1, A, 0); st1.quaternion.setFromUnitVectors(V(0, -1, 0), Bp.clone().sub(A).normalize()); st1.scale.set(1, Math.max(0.05, A.distanceTo(Bp)), 1);
        reach(oren, -1, hp.clone().add(V(0.08, 0, 0))); reach(oren, 1, hp.clone().add(V(-0.08, 0, 0)));
        if (err) spr('cross', W3('server', -3.1, 2.35, 0.45), 0.3 * sstep(24.3, 24.5, c.t));
        if (c.t > 25.2) spr('sweat', headW(oren).add(V(0.3, 0.25, 0)), 0.12);
      },
    },

    // 26.12-27.67 "Pero tu compañera Galyn Susman": at home, by the window, the baby in one arm and the phone in the other
    galyn: {
      set: 'home', dof: 0.002, hand: 0.01, cap: 0.84,
      cam: { pos: at('home', 0.75, 1.55, 0.55), to: at('home', 0.35, 1.52, 0.0), look: at('home', -0.95, 1.45, -2.35), fov: 44 },
      focus: () => headW(galyn),
      act(c) {
        guy(galyn, c.t, 'home', -0.95, -2.35, { face: [0.6, 0.3], pose: 'hold', talk: 1, expr: 'happy', mouth: 0.3 * Math.abs(Math.sin(c.t * 8)), headRoll: 0.12, look: [0.15, 0] });
        holdIn(galyn, baby, 1, { f: 0.34, r: 0.12, dy: -0.66, yaw: -0.4, rz: -0.9 }); holdPhone(galyn, handset, -1);
        mobile.rotation.y = c.t * 0.6;
      },
    },
    // 27.67-28.83 "acaba de tener un bebé,": close: the baby opens its eyes and grabs her finger
    baby: {
      set: 'home', dof: 0.003, hand: 0.008, cap: 0.86,
      cam: (c) => { const B = baby.position.clone(), f = fwd(galyn.root), r = rightOf(galyn.root);
        return { pos: B.clone().addScaledVector(f, lerp(1.55, 1.3, c.u)).addScaledVector(r, -0.1).add(V(0, 0.35, 0)).toArray(), look: B.clone().add(V(0, 0.42, 0)).toArray(), fov: 50 }; },
      act(c) {
        guy(galyn, c.t, 'home', -0.95, -2.35, { face: [0.6, 0.3], pose: 'hold', expr: 'happy', headPitch: 0.35, look: [0, -0.5] });
        const B = holdIn(galyn, baby, 1, { f: 0.36, r: 0.1, dy: -0.62, yaw: -0.15, rz: -0.45 });
        babyFace.material.map = c.t > 27.9 ? babyFaces[1] : babyFaces[0];
        const g = sstep(27.9, 28.3, c.t), fp = B.clone().addScaledVector(fwd(galyn.root), 0.2).addScaledVector(rightOf(galyn.root), 0.05).add(V(0, -0.1, 0));
        reach(galyn, -1, fp.clone().add(V(0, 0.15 * (1 - g), 0.1 * (1 - g))));
        if (c.t > 28.39) spr('heart', B.clone().add(V(0, 0.35 + (c.t - 28.39) * 0.4, 0)), 0.18 * sstep(28.39, 28.5, c.t));
      },
    },
    // 28.83-30.34 "y trabaja desde casa...": at her desk at home; the baby in the bouncer beside her
    home: {
      set: 'home', dof: 0.0015, hand: 0.01, cap: 0.84,
      cam: { pos: at('home', -0.9, 1.75, 0.3), to: at('home', -0.45, 1.65, -0.1), look: at('home', 1.55, 1.05, -2.45), lookTo: at('home', 1.6, 1.05, -2.5), fov: 50 },
      act(c) {
        SCR.home.draw((x, W, H) => { x.drawImage(BOARDS, 0, 0, W, H); });
        guy(galyn, c.t, 'home', 2.05, -2.05, { yaw: Math.PI, y: seatY(galyn, 0.52), sit: 1, pose: 'idle', expr: 'happy', lean: 0.15, headYaw: c.t > 29.6 ? -0.6 : 0 });
        for (const s of [-1, 1]) { const hit = Math.max(0, Math.sin(c.t * 15 + s * 1.7)); reach(galyn, s, HDESK(-0.15 - s * 0.14, 0.93 + 0.03 * hit, 0.24)); }
        const bo = 0.03 * Math.sin(c.t * 7); place(baby, W3('home', 0.95, 0.52 + bo, -2.4), 0.9, { rx: -0.5 }); babyFace.material.map = babyFaces[1]; bouncer.position.set(0.95, 0, -2.4); bouncer.rotation.y = 0.9;
        mobile.rotation.y = c.t * 0.6;
      },
    },
    // 30.34-32.39 "¡con una copia de la película!": over her shoulder, into her screen: the whole project, intact
    copy: {
      set: 'home', dof: 0.003, hand: 0.008, cap: 0.86,
      cam: (c) => c.t < 31.35
        ? { pos: HDESK(-0.15, 1.25, lerp(0.95, 0.83, sstep(30.34, 31.35, c.t))).toArray(), look: HDESK(-0.15, 1.19, 0.15).toArray(), fov: 50 }
        : { pos: HDESK(lerp(-1.02, -0.95, sstep(31.35, 32.39, c.t)), 1.56, -0.2).toArray(), look: HDESK(-0.2, 1.47, 0.95).toArray(), fov: 62 },
      focus: (c) => c.t < 31.35 ? HDESK(-0.15, 1.22, 0.15) : headW(galyn),
      act(c) {
        const ok = sstep(30.65, 30.85, c.t);
        SCR.home.draw((x, W, H) => { drawFiles(x, W, H, 0, 'copia: toy_story_2/'); if (ok > 0) { x.save(); x.translate(W / 2, H - 70); x.scale(ok, ok); x.fillStyle = '#2aa84a'; x.fillRect(-170, -34, 340, 68); x.strokeStyle = '#111'; x.lineWidth = 5; x.strokeRect(-170, -34, 340, 68); x.fillStyle = '#fff'; x.font = '900 40px "DejaVu Sans"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('COPIA ✓', 0, 3); x.restore(); } });
        if (c.t >= 31.35) {
          const up = sstep(31.4, 31.7, c.t);
          guy(galyn, c.t, 'home', 2.05, -2.05, { yaw: Math.PI, y: seatY(galyn, 0.52), sit: 1, pose: up > 0.5 ? 'cheer' : 'idle', expr: 'happy', mouth: 0.35 + 0.1 * Math.sin(c.t * 9), lean: lerp(0.12, -0.12, up), headPitch: 0.08 * Math.sin(c.t * 7) });
          if (up < 0.5) { reach(galyn, -1, HDESK(0.25, 0.92, 0.25)); reach(galyn, 1, HDESK(-0.25, 0.92, 0.22)); }
        }
        if (c.t > 30.71) for (let i = 0; i < 8; i++) { const a = (c.t - 30.71) * 0.8 + i / 8; spr('star', HDESK(-0.15 + Math.cos(a * 4 + i) * 0.45, 1.22 + Math.sin(a * 4 + i) * 0.35, 0.2), 0.08 * sstep(30.71, 30.9, c.t), { rot: a * 3 }); }
        light(HDESK(-0.15, 1.3, 0.28), '#bfffd0', (c.t < 31.35 ? 1.1 : 0.45) * ok, 3, 1.5);
      },
    },
    // 32.39-33.91 "Vais corriendo a su casa:": the old wagon tears round the corner and into her drive
    drive: {
      set: 'street', dof: 0.001, hand: 0.014, cap: 0.84,
      cam: { pos: at('street', 12.8, 1.7, 10.6), to: at('street', 11.2, 1.85, 10.1), look: at('street', 12.5, 1.2, 6.3), lookTo: at('street', 5.4, 1.3, 1.6), fov: 50 },
      act(c) {
        const u = THREE.MathUtils.clamp((c.t - 32.39) / 1.35, 0, 1), s = 14.88 * (1 - (1 - u) * (1 - u)), P = drivePath(s);
        place(volvo, W3('street', P.x, 0, P.z), P.yaw); volvo.userData.wheels.forEach((w) => { w.rotation.x = s / 0.45; });
        volvo.userData.body.rotation.z = P.arc ? -0.06 : 0; volvo.userData.body.rotation.x = u > 0.85 ? -0.05 * Math.sin((u - 0.85) / 0.15 * Math.PI) : 0;
        inCar(oren, c.t, volvo, 0.42, 0.15, { pose: 'idle', expr: 'angry', mouth: 0.2 }); reach(oren, -1, carW(volvo, 0.3, 1.22, 0.47)); reach(oren, 1, carW(volvo, 0.54, 1.22, 0.47));
        inCar(galyn, c.t, volvo, -0.42, 0.15, { pose: 'idle', expr: 'shock', mouth: 0.3 });
        if (P.arc || u > 0.8) for (let i = 0; i < 8; i++) { const a = (c.t * 2 + i / 8) % 1; spr('smoke', carW(volvo, (i % 2 ? 0.8 : -0.8), 0.2, -1.5).add(V(0, a * 0.8, 0)), 0.5 + a, { op: 0.6 * (1 - a), col: '#d8d8d8' }); }
      },
    },
    // 33.91-35.47 "envolvéis el ordenador en mantas,": on her living-room rug, the two of you wrap it up like a baby
    wrap: {
      set: 'home', dof: 0.002, hand: 0.01, cap: 0.84,
      cam: { pos: at('home', 1.7, 2.9, 2.3), to: at('home', 1.25, 2.4, 1.75), look: at('home', -0.6, 0.6, -0.6), fov: 50 },
      act(c) {
        const T = W3('home', -0.6, 0, -0.6), land = sstep(34.25, 34.6, c.t), done = c.t > 34.95;
        if (!done) { place(tower, T, 0.3); place(quilt, T.clone().add(V(0, lerp(1.25, 0.62, land), 0)), 0.3, { rx: 0.15 * (1 - land) }); }
        else place(wrapped, T, 0.3);
        if (c.t > 34.9 && c.t < 35.3) { const a = (c.t - 34.9) / 0.4; for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2; spr('star', T.clone().add(V(Math.cos(an) * (0.3 + a * 0.4), 0.4 + Math.sin(an) * 0.3 + a * 0.2, Math.sin(an) * 0.3)), 0.12 * (1 - a)); } }
        guy(oren, c.t, 'home', -1.45, -0.35, { face: [-0.6, -0.6], pose: 'idle', expr: 'happy', lean: 0.45, look: [0, -0.4] });
        guy(galyn, c.t, 'home', 0.25, -0.8, { face: [-0.6, -0.6], pose: 'idle', expr: 'happy', lean: 0.45, look: [0, -0.4] });
        const q = T.clone().add(V(0, done ? 0.55 : lerp(1.2, 0.65, land), 0));
        reach(oren, -1, q.clone().add(V(-0.25, 0, 0.2))); reach(oren, 1, q.clone().add(V(-0.25, 0, -0.2)));
        reach(galyn, -1, q.clone().add(V(0.25, 0, -0.2))); reach(galyn, 1, q.clone().add(V(0.25, 0, 0.2)));
        place(baby, W3('home', 0.55, 0.52, -2.3), -0.6, { rx: -0.5 }); babyFace.material.map = babyFaces[1];
      },
    },
    // 35.47-36.75 "le ponéis el cinturón...": in the back seat of the wagon: the bundle gets its seatbelt
    belt: {
      set: 'street', dof: 0.003, hand: 0.008, cap: 0.84,
      cam: (c) => { place(volvo, W3('street', 5.2, 0, 0.8), Math.PI); return { pos: carW(volvo, lerp(-0.66, -0.6, c.u), lerp(1.5, 1.42, c.u), lerp(-0.25, -0.4, c.u)).toArray(), look: carW(volvo, 0.28, 0.98, -1.05).toArray(), fov: 50 }; },
      act(c) {
        place(volvo, W3('street', 5.2, 0, 0.8), Math.PI);
        place(wrapped, carW(volvo, 0.25, 0.85, -1.0), Math.PI);
        const k = sstep(35.55, 35.99, c.t), A = carW(volvo, 0.78, 1.62, -1.32), M = carW(volvo, 0.3, 1.28, -0.58), Bk = carW(volvo, -0.32, 0.92, -0.72);
        const E = k < 0.5 ? A.clone().lerp(M, k * 2) : M.clone().lerp(Bk, (k - 0.5) * 2);
        rope(A, k < 0.5 ? E : M, 0.03, '#2a2a34'); if (k >= 0.5) rope(M, E, 0.03, '#2a2a34');
        const op = carW(volvo, 1.5, 0, -0.75);
        guy(oren, c.t, 'street', op.x - O.street.x, op.z - O.street.z, { face: [5.2, 0.8 + 0.7], pose: 'idle', expr: c.t > 36.0 ? 'happy' : 'neutral', lean: 0.35, look: [0, -0.3] });
        oren.root.rotation.y = volvo.rotation.y - Math.PI / 2; reach(oren, -1, E);
        if (c.t > 35.99 && c.t < 36.3) spr('star', Bk.clone().add(V(0, 0.1, 0)), 0.2 * (1 - (c.t - 35.99) / 0.31));
      },
    },
    // 36.75-38.55 "y volvéis a 55 por hora,": alongside the wagon, crawling back to the studio, hazards on
    road: {
      set: 'street', dof: 0.0012, hand: 0.012, cap: 0.84,
      cam: (c) => { carOnRoad(c); const P = volvo.position; return { pos: [P.x + lerp(2.6, 0.9, c.u), 1.85, P.z - lerp(4.2, 3.9, c.u)], look: carW(volvo, 0.3, 1.45, -0.2).toArray(), fov: 50 }; },
      act(c) {
        carOnRoad(c);
        inCar(oren, c.t, volvo, 0.42, 0.15, { pose: 'idle', expr: 'angry', mouth: 0.1, lean: 0.1 }); reach(oren, -1, carW(volvo, 0.3, 1.22, 0.47)); reach(oren, 1, carW(volvo, 0.54, 1.22, 0.47));
        if (c.t > 37.6) spr('sweat', headW(oren).add(V(0, 0.3, -0.25)), 0.1);
        inCar(galyn, c.t, volvo, -0.42, 0.15, { pose: 'idle', expr: 'shock', mouth: 0.15, headYaw: 1.0 * sstep(37.0, 37.5, c.t), look: [0.5, -0.2] });
        place(wrapped, carW(volvo, 0.0, 0.85, -1.0), volvo.rotation.y);
      },
    },
    // 38.55-40.23 "con las luces de emergencia.": from behind: the hazards blinking; a car overtakes, honking
    road2: {
      set: 'street', dof: 0.001, hand: 0.014, cap: 0.84,
      cam: (c) => { carOnRoad(c); const P = volvo.position; return { pos: [P.x - lerp(12.0, 10.0, c.u), lerp(1.9, 1.6, c.u), P.z - 0.9], look: [P.x + 1, 1.4, P.z - 0.4], fov: 46 }; },
      act(c) {
        carOnRoad(c);
        inCar(oren, c.t, volvo, 0.42, 0.15, { pose: 'idle', expr: 'angry' }); inCar(galyn, c.t, volvo, -0.42, 0.15, { pose: 'idle', expr: 'shock' });
        place(wrapped, carW(volvo, 0.0, 0.85, -1.0), volvo.rotation.y);
        const ox = volvo.position.x - 17 + 25 * (c.t - 38.55); place(cars[2], W3('street', ox - O.street.x, 0, 6.3), Math.PI / 2); cars[2].userData.wheels.forEach((w) => { w.rotation.x = ox / 0.45; });
        if (Math.floor(c.t * 3) % 2 === 0) for (const s of [-1, 1]) spr('glow', carW(volvo, s * 0.74, 0.94, -2.5), 0.9, { col: '#ffb030', op: 0.9 });
      },
    },
    // 40.23-43.19 "Durante un fin de semana revisáis 30.000 archivos,": the studio, a weekend in time-lapse: night, day, night
    weekend: {
      set: 'studioNight', dof: 0.0012, hand: 0.01, cap: 0.86,
      cam: { pos: at('studio', 1.0, 3.6, 6.2), to: at('studio', 1.9, 3.3, 5.0), look: at('studio', 3.4, 1.7, -6.0), lookTo: at('studio', 3.7, 1.8, -6.0), fov: 52 },
      act(c) {
        const ph = Math.floor((c.t - 40.23) * 2.7) % 6; setWindows([skyNight, skyDawn, skyDay, skyDay, skyDawn, skyNight][ph]); setClock(c.t * 18);
        weekendCrew(c, true);
        for (const d of [HERO, DESKS[8], DESKS[6]]) if (d !== HERO) scrOf(d).map = STATIC[4];
        SCR.main.draw((x, W, H) => drawCheck(x, W, H, Math.floor((c.t - 40.23) * 30)));
        place(pizzas[0], onDesk(DESKS[9], -0.3, 0.86, 0.1), 0.3); place(pizzas[1], onDesk(DESKS[9], 0.3, 0.9, 0.05), -0.2); place(pizzas[2], W3('studio', 1.6, 0, -0.6), 0.8);
        place(cups[2], onDesk(HERO, -0.62, 0.86, 0.12), 0); place(cups[3], onDesk(DESKS[8], -0.5, 0.86, 0.2), 0);
      },
    },
    // 43.19-44.22 "uno a uno.": your screen: one tick, then another
    weekend2: {
      set: 'studioNight', dof: 0.003, hand: 0.008, cap: 0.86,
      cam: { pos: onDesk(HERO, 0.75, 1.5, 0.42).toArray(), to: onDesk(HERO, 0.6, 1.45, 0.32).toArray(), look: onDesk(HERO, 0, 1.33, 0.05).toArray(), fov: 44 },
      act(c) {
        setWindows(skyNight);
        SCR.main.draw((x, W, H) => drawCheck(x, W, H, 14 + (c.t > 43.19 ? 1 : 0) + (c.t > 43.51 ? 1 : 0)));
        for (const tk of [43.19, 43.51]) if (c.t > tk && c.t < tk + 0.5) spr('check', scrW(HERO).add(V(-0.12 + (tk - 43.19), 0.05 + (c.t - tk) * 0.5, 0.15)), 0.12 * sstep(tk, tk + 0.08, c.t));
        weekendCrew(c, false);
      },
    },
    // 44.22-45.83 "¡Y la película se salva!": dawn through the windows; everyone jumps; confetti
    saved: {
      set: 'studioDawn', dof: 0.0015, hand: 0.014, cap: 0.86,
      cam: { pos: onDesk(HERO, 0.9, 0.95, 4.6).toArray(), to: onDesk(HERO, 0.65, 1.05, 3.9).toArray(), look: onDesk(HERO, 0.0, 1.75, 0.9).toArray(), fov: 56 },
      act(c) {
        setWindows(skyDawn);
        SCR.main.draw((x, W, H) => drawCheck(x, W, H, 16));
        const ring = [[oren, -0.35, 1.25], [galyn, 0.35, 1.2], [crew[0], -1.2, 0.9], [crew[1], 1.25, 0.85], [crew[2], -0.75, 0.4], [crew[5], 0.8, 0.35]];
        ring.forEach(([p, x, z], j) => { const go = c.t > 44.9 - j * 0.05; const jump = go ? 0.32 * Math.abs(Math.sin((c.t - 44.9) * 7 + j)) : 0; guy(p, c.t, 'studio', HERO.x + x, HERO.z + z, { face: [HERO.x + 0.6, HERO.z + 3.3], pose: go ? 'cheer' : 'open', y: jump, expr: 'happy', mouth: go ? 0.6 : 0.3 }); });
        if (c.t > 45.0) for (let i = 0; i < 50; i++) { const a = (c.t - 45.0) * 0.7 + hash(i, 1) * 0.3; spr('conf', W3('studio', HERO.x + (hash(i, 2) - 0.5) * 4, 3.6 - a * 2.4 + Math.sin(a * 6 + i) * 0.1, HERO.z + 0.5 + (hash(i, 3) - 0.5) * 3), 0.12, { col: ['#ff4a6a', '#ffd43b', '#4ad8ff', '#7ee07a', '#c86ae8'][i % 5], rot: a * 8 + i }); }
        if (c.t > 45.03 && c.t < 45.2) c.flash = 0.2;
        place(pizzas[0], onDesk(DESKS[9], -0.3, 0.86, 0.1), 0.3);
      },
    },
    // 45.83-48.59 "Pero meses después, tus jefes la ven...": the screening room; the bosses in the front row
    screen: {
      set: 'screen', dof: 0.002, hand: 0.01, cap: 0.84,
      cam: { pos: at('screen', 2.3, 2.0, -4.5), to: at('screen', 1.7, 1.85, -3.9), look: at('screen', -0.5, 1.2, -0.3), fov: 48 },
      act(c) { screening(c, false); },
    },
    // 48.59-50.55 "y deciden que no es buena.": heads shake; one buries his face in his hands
    screen2: {
      set: 'screen', dof: 0.003, hand: 0.01, cap: 0.84,
      cam: { pos: at('screen', 0.7, 1.85, -3.9), to: at('screen', 0.4, 1.75, -3.5), look: at('screen', -1.0, 1.25, -1.1), fov: 46 },
      act(c) { screening(c, true); if (c.t > 49.67) spr('cross', W3('screen', -1.3, 2.25, -1.1), 0.36 * sstep(49.67, 49.8, c.t)); },
    },
    // 50.55-52.15 "Así que la rehacéis casi entera": the storyboards come down and new ones go up
    redo: {
      set: 'studio', dof: 0.002, hand: 0.01, cap: 0.84,
      cam: { pos: at('studio', -7.6, 2.05, 5.9), to: at('studio', -8.5, 2.1, 5.0), look: at('studio', -12.8, 2.0, 3.4), fov: 50 },
      act(c) {
        sheets.forEach((s, j) => { const tt = 50.65 + s.k * 0.11 + s.r * 0.06, a = c.t - tt; if (a < 0) return; s.m.map = s.nw; s.s.scale.setScalar(Math.max(0.05, sstep(0.05, 0.22, a)));
          if (a < 0.9) { const p = s.s.getWorldPosition(V(0, 0, 0)); spr('page', p.add(V(0.25 + a * 0.4, -a * a * 3.2, (hash(j, 1) - 0.5) * a)), 0.3, { rot: a * 5 + j, op: 1 - sstep(0.6, 0.9, a) }); } });
        guy(crew[1], c.t, 'studio', -12.05, 5.6, { face: [-12.8, 5.2], pose: 'idle', expr: 'happy', lean: 0.05 }); reach(crew[1], -1, W3('studio', -12.7, 2.2 + 0.4 * Math.sin(c.t * 6), 5.0 + 0.5 * Math.sin(c.t * 3))); reach(crew[1], 1, W3('studio', -12.7, 1.8, 5.6));
        guy(oren, c.t, 'studio', -12.05, 1.3, { face: [-12.8, 1.7], pose: 'idle', expr: 'happy', mouth: 0.2 }); reach(oren, 1, W3('studio', -12.7, 2.3 + 0.35 * Math.sin(c.t * 7 + 1), 1.6 + 0.4 * Math.sin(c.t * 2.5)));
        studioCrew(c, 'work', { skip: [crew[1]] });
      },
    },
    // 52.15-53.87 "en solo nueve meses.": the calendar flips month after month
    redo2: {
      set: 'studio', dof: 0.002, hand: 0.008, cap: 0.86,
      cam: { pos: at('studio', -10.8, 2.15, 6.3), to: at('studio', -11.35, 2.2, 6.75), look: at('studio', -12.8, 2.5, 7.0), fov: 50 },
      act(c) {
        const p = 9 * sstep(52.25, 53.55, c.t), i = Math.min(8, Math.floor(p)), k = p >= 9 ? 1 : p - i; wallCal.show(i, k);
        studioCrew(c, 'work');
      },
    },
    // 53.87-56.10 "Se estrena en 1999...": a November evening: the queue round the block, the marquee lit
    premiere: {
      set: 'cinema', dof: 0.0012, hand: 0.012, cap: 0.9,
      cam: { pos: at('cinema', 6.2, 1.0, 9.4), to: at('cinema', 4.4, 2.8, 8.3), look: at('cinema', 3.4, 1.4, -0.4), lookTo: at('cinema', 0.8, 4.2, -1.6), fov: 52 },
      act(c) {
        queue(c);
        for (const s of [-1, 1]) spr('ray', W3('cinema', s * 5, 14, -14), 26, { op: 0.35, sy: 2.2, rot: s * 0.35 + 0.25 * Math.sin(c.t * 0.9 + s) });
        light(W3('cinema', 0, 3.2, 1.0), '#ffe0a0', 4, 12, 1.2);
      },
    },
    // 56.10-58.91 "y recauda unos 500 millones de dólares.": the ticket booth, the kids, money raining down
    box: {
      set: 'cinema', dof: 0.0015, hand: 0.012, cap: 0.88,
      cam: { pos: at('cinema', -1.2, 1.9, 6.5), to: at('cinema', -1.9, 1.85, 5.7), look: at('cinema', -4.2, 1.25, -0.8), fov: 40 },
      act(c) {
        guy(sysadmin, c.t, 'cinema', -4.4, -1.65, { yaw: 0, pose: 'talk', talk: 1, expr: 'happy', mouth: 0.3 * Math.abs(Math.sin(c.t * 8)) });
        const kidsAt = [[kids[0], -4.0, -0.4], [kids[1], -4.75, -0.25], [kids[2], -3.3, 0.3]];
        kidsAt.forEach(([p, x, z], j) => { const hop = 0.18 * Math.max(0, Math.sin(c.t * 8 + j * 2)); guy(p, c.t, 'cinema', x, z, { face: [-4.4, -1.4], pose: j === 0 ? 'hold' : 'cheer', y: hop, expr: 'happy', mouth: 0.5 }); if (j === 0) holdIn(p, ticketsP, -1, { f: 0.4, r: 0.15, dy: -0.4, s: 1.6 }); });
        guy(pub[0], c.t, 'cinema', -2.9, -0.2, { face: [-4.4, -1.4], pose: 'talk', talk: 1, expr: 'happy', mouth: 0.25 * Math.abs(Math.sin(c.t * 7)) });
        guy(pub[3], c.t, 'cinema', -5.9, 0.4, { face: [-4.4, -1.4], pose: 'idle', expr: 'happy' });
        const r0 = 57.4; if (c.t > r0) for (let i = 0; i < 40; i++) { const a = ((c.t - r0) * 0.6 + hash(i, 1)) % 1; spr('bill', W3('cinema', -4.4 + (hash(i, 2) - 0.5) * 4.5, 4.2 - a * 4.2, -1.0 + (hash(i, 3) - 0.5) * 3.5), 0.3, { rot: a * 6 + i + Math.sin(c.t * 3 + i), op: sstep(r0, r0 + 0.3, c.t) * (1 - a * 0.3) }); }
        light(W3('cinema', -4.0, 2.4, 1.0), '#ffd890', 3.5, 8, 1.2);
      },
    },
    // 58.91-61.42 "La película que un comando casi borró...": back in the studio: the quilt-wrapped computer, a thank-you note; the command still on the screen
    end: {
      set: 'studioDusk', dof: 0.004, hand: 0.008, cap: 0.86,
      cam: { pos: onDesk(TERM, 0.6, 1.75, 2.6).toArray(), to: onDesk(TERM, 0.35, 1.65, 2.2).toArray(), look: onDesk(TERM, -0.3, 1.1, -0.05).toArray(), fov: 46 },
      focus: () => onDesk(TERM, -0.62, 1.15, 0.3),
      act(c) {
        setWindows(skyDawn); setTubes(false);
        SCR.term.draw((x, W, H) => drawTerm(x, W, H, CMD.length, 0, c.t));
        place(wrapped, onDesk(TERM, -0.62, 0.86, -0.08), 0.15);
        place(sticky, onDesk(TERM, -0.58, 1.18, 0.31), 0.15, { rz: -0.12 });
        light(scrW(TERM).add(V(0, 0, 0.4)), '#9affa0', 1.2, 3, 1.5);
      },
    },
    // 61.42-62.39 "la salvó una madre": at home at sunset, rocking the baby
    end2: {
      set: 'homeDusk', dof: 0.002, hand: 0.008, cap: 0.86,
      cam: { pos: at('home', 0.35, 1.32, 0.15), to: at('home', 0.05, 1.3, 0.3), look: at('home', -1.9, 1.3, 0.6), fov: 44 },
      focus: () => headW(galyn),
      act(c) {
        viewMat.map = viewDusk;
        const rk = 0.07 * Math.sin(c.t * 2.4); rocker.rotation.order = 'YXZ'; rocker.rotation.set(rk, 1.9, 0);
        guy(galyn, c.t, 'home', -1.9, 0.6, { yaw: 1.9, y: seatY(galyn, 0.59), sit: 1, pose: 'hold', expr: 'happy', headPitch: 0.25, mouth: 0.2 * Math.abs(Math.sin(c.t * 4)) });
        galyn.root.rotation.order = 'YXZ'; galyn.root.rotation.x = rk;
        holdIn(galyn, baby, 1, { f: 0.36, r: 0.12, dy: -0.62, yaw: -0.5, rz: -1.0 }); reach(galyn, -1, baby.position.clone().add(V(0.12, -0.12, 0.05)));
        babyFace.material.map = babyFaces[0];
        for (let i = 0; i < 3; i++) { const a = ((c.t - 61.42) * 0.7 + i / 3) % 1; spr('note', headW(galyn).add(V(0.4 + a * 0.3, 0.3 + a * 0.5, -0.1)), 0.12, { op: 1 - a }); }
      },
    },
    // 62.39-65.19 "que trabajaba desde casa.": outside, golden hour: pull back from her house, the wagon in the drive
    end3: {
      set: 'streetDusk', dof: 0.0008, hand: 0.008, cap: 0.84,
      cam: { pos: at('street', 1.6, 2.2, 7.0), to: at('street', 6.4, 4.0, 17.0), look: at('street', 0.2, 2.2, -3.0), lookTo: at('street', 1.0, 2.4, -3.6), fov: 48, ease: 'out' },
      act(c) {
        place(volvo, W3('street', 5.2, 0, 0.8), Math.PI);
        light(W3('street', 0, 2.4, 1.2), '#ffd080', 3, 9, 1.2);
      },
    },
  };

  // ---------------------------------------------------------------- shot helpers that need the shots' world
  // the path into her drive: along the near lane heading -x, a left turn, up the drive
  function drivePath(s) {
    const L1 = 7.5, R = 3.3, L2 = R * Math.PI / 2;
    if (s < L1) return { x: 16 - s, z: 6.3, yaw: -Math.PI / 2 };
    if (s < L1 + L2) { const th = Math.PI / 2 + (s - L1) / R; return { x: 8.5 + R * Math.cos(th), z: 3.0 + R * Math.sin(th), yaw: Math.atan2(-Math.sin(th), Math.cos(th)), arc: true }; }
    return { x: 5.2, z: 3.0 - Math.min(2.2, s - L1 - L2), yaw: Math.PI };
  }
  // the drive back: the far lane, heading +x at ~55 km/h, hazards blinking
  function carOnRoad(c) {
    const x = 20 + 15 * (c.t - 36.75);
    place(volvo, W3('street', x, 0, LANE_E), Math.PI / 2);
    volvo.userData.wheels.forEach((w) => { w.rotation.x = x / 0.45; }); volvo.userData.body.position.y = 0.012 * Math.sin(c.t * 23);
    const on = Math.floor(c.t * 3) % 2 === 0; volvo.userData.ind.forEach((m) => m.color.set(on ? '#ffb030' : '#5a3a12'));
  }
  // the weekend crew at their desks (fast = time-lapse jitter)
  function weekendCrew(c, fast) {
    const P = ['idle', 'talk', 'hips', 'facepalm', 'point'];
    [[oren, HERO], [galyn, DESKS[8]], [crew[1], DESKS[6]], [crew[2], DESKS[12]], [crew[5], DESKS[13]]].forEach(([p, d], j) => {
      const step = fast ? Math.floor(c.t * 5 + j * 1.7) : 0, ps = fast ? P[step % 5] : 'idle';
      if (fast && step % 3 === 1) { byDesk(p, c.t, d, j % 2 ? 1 : -1, { pose: ps, expr: 'tired', off: 0.9 }); return; }
      atDesk(p, c.t, d, { pose: 'idle', expr: 'tired', headPitch: 0.1, spin: fast ? 0.3 * Math.sin(step) : 0 }); typeAt(p, c.t, d, 1, { speed: fast ? 30 : 10 });
    });
    if (!fast) spr('zz', headW(oren).add(V(0.3, 0.35, 0)), 0.1, { op: 0.8 });
  }
  // the screening: the film plays on the big screen (a generic test scene, panning), the bosses watch
  function screening(c, verdict) {
    const pan = (c.t - 45.83) * 18;
    SCR.big.draw((x, W, H) => { x.drawImage(ROOM, -pan * 0.3, -pan * 0.1, W * 1.3, H * 1.3); if (verdict) { x.fillStyle = `rgba(0,0,0,${0.45 * sstep(49.2, 49.8, c.t)})`; x.fillRect(0, 0, W, H); } });
    const B = [[bosses[0], 1], [bosses[1], 2], [bosses[2], 3]];
    B.forEach(([p, k], j) => { const [x, y, z] = seatAt(0, k);
      const o = verdict ? [{ pose: 'idle', headYaw: 0.45 * Math.sin(c.t * 9), expr: 'bored' }, { pose: 'facepalm', expr: 'sad' }, { pose: 'hips', expr: 'angry', headYaw: 0.3 * Math.sin(c.t * 6) }][j] : { pose: 'idle', expr: 'neutral', headPitch: -0.05, headYaw: 0.08 * Math.sin(c.t + j) };
      guy(p, c.t, 'screen', x, z, { yaw: Math.PI, y: y + seatY(p, 0.57), sit: 1, ...o }); });
    const [ox, oy, oz] = seatAt(1, 3);
    guy(oren, c.t, 'screen', ox, oz, { yaw: Math.PI, y: oy + seatY(oren, 0.57), sit: 1, pose: 'idle', expr: verdict ? 'sad' : 'neutral', lean: 0.1, look: [verdict ? -0.3 : 0, 0] });
    if (verdict && c.t > 49.3) spr('sweat', headW(oren).add(V(0.3, 0.25, 0)), 0.12);
    light(W3('screen', 0, 2.4, -4.2), '#cfe6ff', 2.6 + 0.5 * Math.sin(c.t * 13) * Math.sin(c.t * 3.1), 9, 1.2);
  }
  // the queue for the premiere
  const QP = [pub[0], kids[0], pub[1], kids[1], pub[2], pub[3], kids[2], pub[4], kids[3], pub[5], kids[4], pub[6], kids[5], pub[7]];
  function queue(c) {
    QP.forEach((p, i) => { const [x, z] = QUEUE[i], kid = kids.includes(p), ph = hash(i, 4) * 6;
      const face = i < 7 ? [x - 1, z] : [x, z + 1], talk = !kid && Math.sin(c.t * 0.8 + ph) > 0.3;
      guy(p, c.t, 'cinema', x + 0.15 * Math.sin(c.t * 0.5 + ph), z, { face, pose: kid ? (i % 2 ? 'point' : 'cheer') : talk ? 'talk' : 'idle', talk: talk ? 1 : 0, y: kid ? 0.12 * Math.max(0, Math.sin(c.t * 7 + ph)) : 0, expr: 'happy', mouth: talk ? 0.25 * Math.abs(Math.sin(c.t * 8 + ph)) : 0, headYaw: kid ? 0 : 0.5 * Math.sin(ph), headPitch: kid ? -0.3 : 0 });
    });
  }

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { oren, galyn, volvo, DESKS, people },
    frame(t) {
      nSpr = 0; nLight = 0; nRope = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); s.scale.set(1, 1, 1); }
      for (const L of LIGHTS) L.intensity = 0;
      for (const r of ropes) r.visible = false;
      for (const p of props) { p.visible = false; p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      for (const p of people) { p.root.rotation.order = 'XYZ'; p.root.rotation.set(0, p.root.rotation.y, 0); p.torso.rotation.x = 0; if (p.headMesh.userData.c0) p.headMesh.material.color.copy(p.headMesh.userData.c0); }
      for (const d of DESKS) { scrOf(d).map = d.m0; d.g.userData.chair.rotation.y = 0; d.g.userData.chair.position.set(0, 0, 0.78); }
      setWindows(skyDay); setTubes(true); setClock(10.2);
      ledMats.forEach((m) => { m.map = m.userData.m0; });
      tapeLcd.map = lcdTex[2]; tapeLed.color.set('#3aff6a');
      viewMat.map = viewDay;
      for (const car of cars) { car.userData.ind.forEach((m) => m.color.set('#8a5a1a')); car.userData.body.position.set(0, 0, 0); car.userData.body.rotation.set(0, 0, 0); car.userData.wheels.forEach((w) => { w.rotation.x = 0; }); }
      sheets.forEach((s) => { s.m.map = s.old; s.s.position.copy(s.home); s.s.scale.setScalar(1); });
      wallCal.show(0, 0);
      babyFace.material.map = babyFaces[0];
      rocker.rotation.order = 'XYZ'; rocker.rotation.set(0, 1.9, 0); bouncer.position.set(0.55, 0, -2.3); bouncer.rotation.y = -0.6; mobile.rotation.y = t * 0.6;
      bulbs.forEach((b, i) => b.material.color.set(Math.floor(t * 6 + i) % 3 ? '#ffe08a' : '#7a5a2a'));
    },
  };
}
