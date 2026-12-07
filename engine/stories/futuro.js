// "La nevera del tiempo" (1980-1985, y 2008). Sets, cast, shots and cards for videos/futuro.txt. Back to the Future nearly
// did not exist three times: in the first drafts the time machine was an old refrigerator that only worked inside a nuclear
// blast, changed for a car so that children would not shut themselves in fridges; the head of the studio wanted to call it
// "Spaceman from Pluto" and Spielberg thanked him for his "very funny memo"; five weeks into the shoot the lead was replaced
// and Michael J. Fox shot his TV series by day and the film by night. It was the top-grossing film of 1985, and in 2008
// an Indiana Jones film used the fridge in a nuclear blast. Told in the second person: you are Bob Zemeckis.
// Nothing from the film is shown: no characters, no time machine gadgets, no clock tower, no logos; only the people, their
// rooms, a garage, a junkyard, a farm, the studio lot, the screening room, the TV stage, a cinema and a stock DeLorean.
// Sets: the nuclear test site (desert), the writers' room (1980), the garage, the junkyard, a farm in 1955 (night), the
// studio boss's office, the producer's office, the studio lot (day and night), the screening room, the TV stage, the van,
// the cinema in 1985 (night).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as WR from '../war.js';
import * as A from '../alaska.js';
import * as P from '../paris.js';
import * as B from '../blue.js';
import * as K from '../kit.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const box = F.box;
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, 24), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, { cast: false }); m.position.set(x, y, z); return m; };
const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, typeof col === 'string' ? toonMat(col) : col); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m; };
const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006) => { const m = mesh(new THREE.SphereGeometry(r, 16, 12), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const FONT = '"DejaVu Sans", sans-serif', SERIF = '"DejaVu Serif", serif', MONO = '"DejaVu Sans Mono", monospace';

function blinkAt(t) {
  const period = 3.1, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}

// ---------------------------------------------------------------- cast palettes
const SK = '#f2efe8', HAND = '#f0e2cf';
const shirt = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#2a2420', outfit: 'shirt', button: o.button || '#efe8dc', hair: o.hair, mop: o.mop,
  mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, blush: o.blush || '#e8a0a0',
  hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket });
const suit = (top, top2, tie, o = {}) => ({ ...shirt(top, top2, o), outfit: 'suit', tie, button: o.button || '#f4f0e8' });
const uni = (top, top2, o = {}) => ({ ...shirt(top, top2, o), outfit: 'uniform', belt: o.belt || '#3a2a1a', badge: o.badge });
const hoodie = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: null, glasses: o.glasses, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090', mustache: o.mustache, shortBeard: o.shortBeard });
const PAL = {
  // you, in the eighties: dark curly hair, a full dark beard, big glasses, an olive shirt
  zem: shirt('#7a8a4a', '#66743c', { mop: '#3a2616', shortBeard: '#3a2616', glasses: '#2a2a2a', button: '#efe8d0' }),
  // you in 2008: grey hair and beard
  zemOld: shirt('#3a4a6a', '#2e3c58', { mop: '#a8a8ac', shortBeard: '#c8c8cc', glasses: '#2a2a2a', button: '#e8eef4' }),
  // your writing partner: a moustache, a red shirt
  gale: shirt('#c8463a', '#a8382e', { mop: '#5a3a22', mustache: '#5a3a22', button: '#fbe8d8' }),
  // the producer: beard, glasses, a baseball cap
  steven: shirt('#4a7aa8', '#3a6288', { mop: '#3a2a1e', shortBeard: '#3a2a1e', glasses: '#2a2a2a', style: 'cap', hat: '#c8322a', trim: '#a8222a', button: '#e8e0d0' }),
  // the head of the studio: grey hair, glasses, a dark suit
  boss: suit('#2a2a36', '#20202a', '#c8322a', { hair: '#b8b8bc', glasses: '#2a2a2a', mustache: '#9a9a9e' }),
  // the new lead: young, brown hair; a shirt and tie on the TV stage, a denim jacket at night
  foxTV: suit('#8aa0c8', '#7088b0', '#2a3a6a', { mop: '#6a4426', button: '#ffffff' }),
  foxNight: shirt('#4a6a9a', '#3a5888', { mop: '#6a4426', button: '#e8eef4' }),
  // the farm, 1955
  farmer: uni('#4a6a9a', '#3a5888', { mop: '#8a6a4a', mustache: '#8a6a4a', style: 'straw', hat: '#e8cc7a', trim: '#8a4a2a', belt: '#5a3a1e' }),
  farmMum: shirt('#e8a0b8', '#c88098', { bob: '#6a3a1a', skirt: true, button: '#fff0f4' }),
  editor: shirt('#c8b898', '#a89878', { mop: '#2a1e14', glasses: '#2a2a2a' }),
  driver: shirt('#5a5a64', '#46464e', { mop: '#2a2420', mustache: '#2a2420', style: 'cap', hat: '#3a3a44', trim: '#2a2a32' }),
  floor: hoodie('#3a3a44', '#2e2e36', { mop: '#c8903a', style: 'cap', hat: '#1a1a1e', trim: '#111' }),
};
// the film crew: caps and work shirts
const CREW = [shirt('#e8a83a', '#c88a24', { mop: '#6a4a2a', style: 'cap', hat: '#2a5aa8', trim: '#1e4a8a' }), hoodie('#5a9a6a', '#467a54', { bob: '#c8903a' }),
  shirt('#c8c0a8', '#a8a088', { mop: '#2a1e14', shortBeard: '#2a1e14' }), hoodie('#c84a5a', '#a83a4a', { mop: '#3a2a1e', style: 'cap', hat: '#1a1a1e', trim: '#111' })];
// the public: the TV audience, the queue
const PUB = [shirt('#e85a7a', '#c84a68', { bob: '#3a2a1a', skirt: true }), hoodie('#4ab8a8', '#38988a', { mop: '#c8903a' }), shirt('#f0c050', '#d0a030', { mop: '#2a1e14', mustache: '#2a1e14' }),
  shirt('#7a5ad8', '#5e44b0', { bob: '#c8903a', skirt: true }), shirt('#e87a3a', '#c8622a', { mop: '#6a4a2a', glasses: '#2a2a2a' }), hoodie('#5ab84a', '#48983a', { bob: '#2a2420' }),
  shirt('#c8c8d8', '#a8a8b8', { mop: '#8a5a2a', mustache: '#8a5a2a' }), shirt('#f08ab0', '#d06a90', { bob: '#e8c070', skirt: true }),
  hoodie('#3a6a8a', '#2a5470', { mop: '#2a2420' }), hoodie('#d8a03a', '#b8862a', { bob: '#6a3a1a' }), shirt('#8ac8e8', '#6aa8c8', { mop: '#c8903a', glasses: '#2a2a2a' }),
  shirt('#c84a4a', '#a83a3a', { bob: '#2a1e14', skirt: true }), hoodie('#7a7ae8', '#5e5ec8', { mop: '#3a2a1e' }), shirt('#4ac88a', '#3aa870', { bob: '#c8a060', skirt: true })];
const KIDS = [hoodie('#ff8a5a', '#e06a3a', { mop: '#c8903a', boot: '#f2e0cc' }), hoodie('#5ac8f0', '#3aa8d0', { bob: '#5a3a1a', boot: '#f2e0cc' }),
  shirt('#f4d03a', '#d4b02a', { mop: '#6a3a1a', boot: '#3a2a1e' }), hoodie('#ff6a8a', '#e04a6a', { bob: '#e8c070', boot: '#f2e0cc' })];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.red { background: #ff5a4a; color: #fff; }
.sc.loc i.blue { background: #3ab4ff; color: #fff; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 92px; -webkit-text-stroke-width: 17px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 128px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 14px; font-size: 74px; color: #6ad8ff; letter-spacing: -1px; -webkit-text-stroke-width: 15px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 200px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big b.gold { color: #ffd43b; font-size: 150px; letter-spacing: -4px; -webkit-text-stroke-width: 22px; }
.sc.big b.blue { color: #6ad8ff; font-size: 170px; letter-spacing: -4px; -webkit-text-stroke-width: 24px; }
.sc.big small { display: inline-block; font: 900 64px/1 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.big small.red { background: #ff5a4a; color: #fff; }
`;
const CARDS = {
  hook: { html: `<i class="red">REGRESO AL FUTURO</i><b class="sm">LA MÁQUINA<br>DEL TIEMPO</b>`, cls: 'loc', style: 'left:56px; top:110px', anim: 'slam', rot: -4, hold: true, dur: 3.85 },
  three: { html: `<b class="blue">¡3 VECES!</b>`, cls: 'big', style: 'left:0; top:150px; width:1080px', anim: 'slam', rot: -4 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">BOB ZEMECKIS<b>LA NEVERA DEL TIEMPO</b></div>`, cls: 'title', style: 'left:0; top:100px; width:1080px', anim: 'pop', delay: 0.05 },
  s1: { html: `<i class="red">SUSTO Nº 1</i>`, cls: 'loc', style: 'left:56px; top:120px', anim: 'slide', rot: -3 },
  y1955: { html: `<i class="blue">1955</i>`, cls: 'loc', style: 'left:56px; top:120px', anim: 'pop', rot: -3 },
  s2: { html: `<i class="red">SUSTO Nº 2</i>`, cls: 'loc', style: 'left:56px; top:120px', anim: 'slide', rot: -3 },
  s3: { html: `<i class="red">SUSTO Nº 3</i>`, cls: 'loc', style: 'left:56px; top:120px', anim: 'slide', rot: -3 },
  fox: { html: `<i>EL NUEVO PROTAGONISTA</i><b class="sm">MICHAEL J. FOX</b>`, cls: 'loc', style: 'left:56px; top:110px', anim: 'slam', rot: -3 },
  record: { html: `<b class="gold">¡ÉXITO!</b><small>LA MÁS TAQUILLERA DE 1985</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -3 },
  y2008: { html: `<i class="red">2008</i><b class="sm">23 AÑOS<br>DESPUÉS</b>`, cls: 'loc', style: 'left:56px; top:110px', anim: 'slide', rot: -3 },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function stars(c, W, H, n, seed, col = '#ffe86a', r0 = 4, r1 = 9) { c.fillStyle = col; for (let i = 0; i < n; i++) { const x = hash(i, seed) * W, y = hash(i, seed + 1) * H, r = r0 + hash(i, seed + 2) * (r1 - r0); c.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.42 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); } }
const signDraw = (lines, bg, fg) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(8, 8, W - 16, H - 16); lines.forEach((s, i) => letter(c, s, W / 2, H * (i + 0.5) / lines.length + 4, Math.min(H / lines.length * 0.62, W / (s.length * 0.8)), fg)); };
const PAPER = '#fbf8ec';
// a sheet of typed text: lines of words, revealed up to n characters
function typed(c, W, H, lines, n, o = {}) {
  c.fillStyle = o.bg || PAPER; c.fillRect(0, 0, W, H); let left = n; const size = o.size || 30;
  c.fillStyle = o.ink || '#1a1a1a'; c.font = `700 ${size}px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'top';
  lines.forEach((s, i) => { if (left <= 0) return; const t = s.slice(0, Math.max(0, left)); left -= s.length; c.fillText(t, o.x ?? 36, (o.y ?? 40) + i * size * 1.45); });
}
const typePage = (n) => (c, W, H) => { c.fillStyle = PAPER; c.fillRect(0, 0, W, H); c.fillStyle = '#3a3a3a'; for (let i = 0; i < n; i++) c.fillRect(16, 16 + i * 14, W - 32 - hash(i, 7) * 60, 6); };
// the page you are typing in 1980: the title, a few lines and a doodle of a boy and a clock that runs backwards
const pageDraw = (n, kid, clock) => (c, W, H) => {
  c.fillStyle = PAPER; c.fillRect(0, 0, W, H); letter(c, 'GUION', W / 2, 40, 34, '#1a1a1a', MONO, 700);
  c.fillStyle = '#4a4a4a'; for (let i = 0; i < n; i++) c.fillRect(30, 80 + i * 18, W - 60 - hash(i, 9) * 90, 7);
  c.strokeStyle = '#1a3a8a'; c.lineWidth = 5; c.lineCap = 'round';
  if (kid > 0) { c.globalAlpha = Math.min(1, kid); c.beginPath(); c.arc(90, 250, 22, 0, 7); c.stroke(); c.beginPath(); c.moveTo(90, 272); c.lineTo(90, 320); c.moveTo(90, 290); c.lineTo(66, 306); c.moveTo(90, 290); c.lineTo(114, 280); c.moveTo(90, 320); c.lineTo(72, 352); c.moveTo(90, 320); c.lineTo(108, 352); c.stroke(); c.globalAlpha = 1; }
  if (clock > 0) { c.globalAlpha = Math.min(1, clock); c.beginPath(); c.arc(200, 290, 40, 0, 7); c.stroke(); c.beginPath(); c.moveTo(200, 290); c.lineTo(200, 262); c.moveTo(200, 290); c.lineTo(220, 300); c.stroke();
    c.beginPath(); c.arc(200, 290, 54, -0.4, -2.4, true); c.stroke(); c.beginPath(); c.moveTo(150, 266); c.lineTo(146, 246); c.moveTo(150, 266); c.lineTo(168, 258); c.stroke(); c.beginPath(); c.moveTo(126, 300); c.lineTo(152, 300); c.stroke(); c.globalAlpha = 1; }
};
const calDraw = (year, month, crossed = 0) => (c, W, H) => {
  c.fillStyle = PAPER; c.fillRect(0, 0, W, H); c.fillStyle = '#c8322a'; c.fillRect(0, 0, W, H * 0.3);
  letter(c, year, W / 2, H * 0.12, H * 0.16, '#ffffff'); letter(c, month, W / 2, H * 0.245, H * 0.075, '#ffe0d8', FONT, 700);
  c.strokeStyle = '#c8c0b0'; c.lineWidth = 2; for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { const x = 14 + k * (W - 28) / 7, y = H * 0.33 + r * H * 0.13; c.strokeRect(x, y, (W - 28) / 7, H * 0.13);
    c.fillStyle = '#5a5a5a'; c.font = `700 ${H * 0.05}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'top'; if (r * 7 + k < 31) c.fillText(String(r * 7 + k + 1), x + 4, y + 4);
    if (r * 7 + k < crossed) { c.strokeStyle = '#d8222a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 6, y + 6); c.lineTo(x + (W - 28) / 7 - 6, y + H * 0.13 - 6); c.moveTo(x + (W - 28) / 7 - 6, y + 6); c.lineTo(x + 6, y + H * 0.13 - 6); c.stroke(); c.strokeStyle = '#c8c0b0'; c.lineWidth = 2; } }
};
// the cover of the script, crossed out in red by the boss (k: 0..1)
const coverDraw = (k) => (c, W, H) => {
  c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a7a5a'; c.lineWidth = 6; c.strokeRect(14, 14, W - 28, H - 28);
  letter(c, 'REGRESO', W / 2, H * 0.3, 64, '#1a1a1a', MONO, 700); letter(c, 'AL FUTURO', W / 2, H * 0.42, 64, '#1a1a1a', MONO, 700);
  letter(c, 'guion de', W / 2, H * 0.62, 28, '#3a3a3a', MONO, 400); letter(c, 'Bob Zemeckis y Bob Gale', W / 2, H * 0.7, 26, '#3a3a3a', MONO, 400);
  if (k > 0) { c.strokeStyle = '#d8222a'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1);
    c.moveTo(60, H * 0.22); c.lineTo(60 + (W - 120) * a, H * 0.22 + (H * 0.28) * a); if (b > 0) { c.moveTo(W - 60, H * 0.22); c.lineTo(W - 60 - (W - 120) * b, H * 0.22 + H * 0.28 * b); } c.stroke(); }
};
// the boss's memo: the new title, with a doodle of a little planet
const memoDraw = (n) => (c, W, H) => {
  typed(c, W, H, ['MEMORÁNDUM', '', 'PARA: Bob Zemeckis', 'ASUNTO: el título', '', 'Cambiadlo por:'], 999, { size: 30, y: 36 });
  c.fillStyle = '#1a1a1a'; c.fillRect(36, 84, W - 72, 4);
  if (n > 0) { c.save(); c.globalAlpha = Math.min(1, n); letter(c, '«EL ASTRONAUTA', W / 2, H * 0.66, 50, '#c8222a', MONO, 900); letter(c, 'DE PLUTÓN»', W / 2, H * 0.76, 50, '#c8222a', MONO, 900);
    c.strokeStyle = '#1a3a8a'; c.lineWidth = 5; c.fillStyle = '#b8c8e8'; c.beginPath(); c.arc(W - 90, H * 0.9, 30, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(W - 90, H * 0.9, 52, 12, -0.3, 0, 7); c.stroke(); c.restore(); }
};
// the producer's reply, typed out letter by letter
const REPLY = ['Querido Sid:', '', '¡Gracias por tu nota', 'tan graciosa!', 'Nos hemos reído mucho.', '', '   Steven'];
const replyDraw = (n) => (c, W, H) => typed(c, W, H, REPLY, n, { size: 34, y: 44, x: 40 });
// the dailies on the screening room screen: a figure on a small-town street at night (who plays the lead is not shown)
const dailyDraw = (f) => (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2440'); g.addColorStop(1, '#3a4a6a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#0e1426'; for (let i = 0; i < 6; i++) { const x = i * W / 6, h = H * (0.3 + hash(i, 5) * 0.25); c.fillRect(x, H * 0.75 - h, W / 6 - 6, h); }
  c.fillStyle = '#ffd890'; for (let i = 0; i < 14; i++) c.fillRect(hash(i, 6) * W, H * 0.3 + hash(i, 7) * H * 0.35, 10, 14);
  c.fillStyle = '#2a2a34'; c.fillRect(0, H * 0.75, W, H * 0.25);
  const x = W * (0.45 + 0.04 * Math.sin(f * 0.7)); c.fillStyle = '#05070e';
  c.beginPath(); c.arc(x, H * 0.42, 26, 0, 7); c.fill(); c.fillRect(x - 24, H * 0.47, 48, 90); c.fillRect(x - 20, H * 0.47 + 88, 16, 50); c.fillRect(x + 4, H * 0.47 + 88, 16, 50);
  c.save(); c.translate(x - 22, H * 0.5); c.rotate(0.3 + 0.2 * Math.sin(f)); c.fillRect(-10, 0, 12, 70); c.restore();
  c.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 4; i++) c.fillRect(hash(f | 0, i) * W, 0, 2, H);
};
// the view from the boss's office: sound stages, a water tower, palms and the hills
const lotView = (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5aa8e8'); g.addColorStop(0.65, '#f4e4c0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#a8b088'; c.beginPath(); c.moveTo(0, H * 0.55); for (let x = 0; x <= W; x += 32) c.lineTo(x, H * 0.5 - Math.sin(x * 0.012) * 26 - hash(x, 1) * 10); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = '#e8e0cc'; for (let i = 0; i < 4; i++) { c.fillRect(20 + i * 120, H * 0.56, 104, H * 0.3); c.fillStyle = '#c8bca4'; c.beginPath(); c.moveTo(20 + i * 120, H * 0.56); c.quadraticCurveTo(72 + i * 120, H * 0.48, 124 + i * 120, H * 0.56); c.fill(); c.fillStyle = '#e8e0cc'; letter(c, String(10 + i), 72 + i * 120, H * 0.7, 36, '#8a7a60'); c.fillStyle = '#e8e0cc'; }
  c.fillStyle = '#7a8a98'; c.fillRect(W * 0.8, H * 0.28, 70, 50); c.fillRect(W * 0.8 + 8, H * 0.28 + 50, 6, 60); c.fillRect(W * 0.8 + 56, H * 0.28 + 50, 6, 60);
  c.fillStyle = '#3a6a3a'; for (const x of [W * 0.05, W * 0.93]) { c.fillRect(x - 3, H * 0.3, 6, H * 0.4); for (let k = 0; k < 6; k++) { c.save(); c.translate(x, H * 0.3); c.rotate(k * 1.05); c.beginPath(); c.ellipse(22, 0, 26, 7, 0, 0, 7); c.fill(); c.restore(); } }
  c.fillStyle = '#b8b0a0'; c.fillRect(0, H * 0.86, W, H * 0.14);
};
// a 1985 marquee: the film's name in plain letters
const marqDraw = (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); letter(c, 'REGRESO AL FUTURO', W / 2, H * 0.38, 92, '#1a1a1a'); letter(c, 'HOY · SESIONES 18 · 20 · 22', W / 2, H * 0.78, 52, '#c8222a'); };
const posterDraw = (seed, a = '#0a0e2a', b = '#3a1a4a') => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); stars(c, W, H, 24, seed, '#fff6c8', 2, 5);
  c.fillStyle = ['#ff8a3a', '#6ad8ff', '#ffd43b'][seed % 3]; c.beginPath(); c.arc(W * (0.3 + hash(seed, 2) * 0.4), H * 0.45, W * 0.22, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(W * 0.12, H * 0.78, W * 0.76, H * 0.06); c.fillRect(W * 0.22, H * 0.87, W * 0.56, H * 0.04); };
const clapDraw = (l1, l2) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 20); c.beginPath(); c.moveTo(10, H / 2); c.lineTo(W - 10, H / 2); c.stroke();
  letter(c, l1, W / 2, H * 0.3, H * 0.2, '#ffffff', MONO, 700); letter(c, l2, W / 2, H * 0.72, H * 0.2, '#ffffff', MONO, 700); };
const chairDraw = (s) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); letter(c, s, W / 2, H / 2 + 3, H * 0.5, '#ffffff'); };
const fenceDraw = (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = 'rgba(150,156,160,0.95)'; c.lineWidth = 3; for (let x = -H; x < W + H; x += 22) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + H, H); c.stroke(); c.beginPath(); c.moveTo(x + H, 0); c.lineTo(x, H); c.stroke(); } };
const brushed = (base, line) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { c.fillStyle = hash(i, 3) > 0.5 ? line : 'rgba(255,255,255,0.08)'; c.fillRect(0, hash(i, 4) * H, W, 1 + hash(i, 5) * 2); } };
const nightCity = (c, W, H) => { c.fillStyle = '#0c1430'; c.fillRect(0, 0, W, H); c.fillStyle = '#141e40'; for (let i = 0; i < 12; i++) { const h = H * (0.2 + hash(i, 1) * 0.5); c.fillRect(i * W / 12, H - h, W / 12 - 4, h); }
  for (let i = 0; i < 80; i++) { c.fillStyle = ['#ffd890', '#ffe8b0', '#ff9a6a'][i % 3]; c.fillRect(hash(i, 2) * W, H * 0.45 + hash(i, 3) * H * 0.5, 4, 5); } };
const tvMonitor = (on) => (c, W, H) => { c.fillStyle = '#1a2a3a'; c.fillRect(0, 0, W, H); if (!on) return; c.fillStyle = '#c8b090'; c.fillRect(0, H * 0.6, W, H * 0.4); c.fillStyle = '#e8d8b8'; c.fillRect(0, 0, W, H * 0.6);
  c.fillStyle = '#8aa0c8'; c.fillRect(W * 0.38, H * 0.5, W * 0.24, H * 0.5); c.fillStyle = '#f2efe8'; c.beginPath(); c.arc(W / 2, H * 0.38, H * 0.16, 0, 7); c.fill(); c.fillStyle = '#6a4426'; c.beginPath(); c.arc(W / 2, H * 0.3, H * 0.12, Math.PI, 0); c.fill();
  c.fillStyle = '#1a1a1a'; c.fillRect(W * 0.46, H * 0.36, 4, 6); c.fillRect(W * 0.53, H * 0.36, 4, 6); c.fillRect(W * 0.47, H * 0.44, W * 0.06, 3); };
const applauseDraw = (on) => (c, W, H) => { c.fillStyle = on ? '#e8222a' : '#3a1418'; c.fillRect(0, 0, W, H); letter(c, 'APLAUSOS', W / 2, H / 2 + 3, H * 0.52, on ? '#ffffff' : '#6a3a3a'); };

// ---------------------------------------------------------------- sprites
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
    else if (kind === 'foam') { c.fillStyle = 'rgba(255,255,255,0.95)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(30 + hash(i, 1) * 68, 30 + hash(i, 2) * 68, 14 + hash(i, 3) * 18, 0, 7); c.fill(); } }
    else if (kind === 'smoke') { c.fillStyle = 'rgba(236,236,242,0.8)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 16, 0, 7); c.fill(); } }
    else if (kind === 'salt') { c.lineWidth = 6; c.strokeStyle = '#5a8ab0'; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(64, 20); c.lineTo(104, 40); c.lineTo(64, 60); c.lineTo(24, 40); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#dceef8'; c.beginPath(); c.moveTo(24, 40); c.lineTo(64, 60); c.lineTo(64, 104); c.lineTo(24, 84); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#b8d8ec'; c.beginPath(); c.moveTo(104, 40); c.lineTo(64, 60); c.lineTo(64, 104); c.lineTo(104, 84); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'bill') { c.fillStyle = '#9ad88a'; c.strokeStyle = '#2a5a2a'; c.lineWidth = 5; c.fillRect(8, 34, 112, 60); c.strokeRect(8, 34, 112, 60); c.beginPath(); c.arc(64, 64, 18, 0, 7); c.stroke(); c.fillStyle = '#2a5a2a'; c.font = '900 30px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 64, 66); }
    else if (kind === 'popcorn') { c.fillStyle = '#fff6d8'; c.strokeStyle = '#c8a050'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(44 + (i % 2) * 40, 44 + Math.floor(i / 2) * 40, 26, 0, 7); c.fill(); c.stroke(); } }
    else if (kind === 'page') { c.fillStyle = '#fbf6e8'; c.strokeStyle = '#2a2a2a'; c.lineWidth = 5; c.fillRect(20, 10, 88, 108); c.strokeRect(20, 10, 88, 108); c.fillStyle = '#c8322a'; c.fillRect(20, 10, 88, 22); c.fillStyle = '#2a2a2a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c.fillRect(28 + j * 20, 42 + i * 18, 12, 10); }
    else if (kind === 'gull') { c.strokeStyle = '#2a2a2a'; c.lineWidth = 8; c.beginPath(); c.moveTo(10, 60); c.quadraticCurveTo(36, 36, 64, 64); c.quadraticCurveTo(92, 36, 118, 60); c.stroke(); }
    else if (kind === 'clock') { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill(); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 28); c.moveTo(64, 64); c.lineTo(90, 70); c.stroke(); }
    else if (kind === 'check') { c.fillStyle = '#3ac85a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(38, 66); c.lineTo(56, 84); c.lineTo(92, 44); c.stroke(); }
    else if (kind === 'cross') { c.fillStyle = '#e8322a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(42, 42); c.lineTo(86, 86); c.moveTo(86, 42); c.lineTo(42, 86); c.stroke(); }
    else if (kind === 'file') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(30, 12); c.lineTo(80, 12); c.lineTo(100, 32); c.lineTo(100, 116); c.lineTo(30, 116); c.closePath(); c.fill(); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#7a8ab0'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(42, 50 + i * 16); c.lineTo(88, 50 + i * 16); c.stroke(); } }
    else if (kind === 'folder') { c.fillStyle = '#f4c43a'; c.beginPath(); c.moveTo(14, 30); c.lineTo(52, 30); c.lineTo(60, 40); c.lineTo(114, 40); c.lineTo(114, 104); c.lineTo(14, 104); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffd860'; c.fillRect(18, 52, 92, 48); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(34, 50, 60, 28); }
    else if (kind === 'pixel') { c.fillStyle = '#ffffff'; c.fillRect(20, 20, 88, 88); c.strokeRect(20, 20, 88, 88); }
    else if (kind === 'sand') { c.fillStyle = 'rgba(214,180,120,0.8)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(30 + hash(i, 14) * 68, 30 + hash(i, 15) * 68, 16 + hash(i, 16) * 18, 0, 7); c.fill(); } }
    else if (kind === 'scrap') { c.fillStyle = '#d8322a'; c.beginPath(); c.moveTo(14, 30); c.lineTo(100, 14); c.lineTo(116, 70); c.lineTo(88, 112); c.lineTo(20, 100); c.closePath(); c.fill(); c.strokeStyle = '#ffd43b'; c.lineWidth = 10; c.beginPath(); c.moveTo(30, 96); c.lineTo(96, 26); c.stroke(); c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(50, 50, 8, 0, 7); c.arc(84, 84, 7, 0, 7); c.fill(); }
    else if (kind === 'scrap2') { c.fillStyle = '#2a8a4a'; c.beginPath(); c.moveTo(20, 20); c.lineTo(110, 30); c.lineTo(100, 104); c.lineTo(30, 112); c.lineTo(10, 64); c.closePath(); c.fill(); c.strokeStyle = '#f4ecd8'; c.lineWidth = 8; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(20 + k * 34, 20); c.lineTo(50 + k * 34, 110); c.stroke(); } }
    else if (kind === 'petal') { c.fillStyle = '#ffb8d0'; c.beginPath(); c.ellipse(64, 64, 40, 24, 0.6, 0, 7); c.fill(); c.strokeStyle = '#e888a8'; c.lineWidth = 4; c.stroke(); }
  });
}


// ---------------------------------------------------------------- props (built once, placed per shot)
// a typewriter, with the page rising out of the roller (userData.page)
function typewriter(col = '#3a5a4a', col2 = '#2e4a3c') {
  const g = new THREE.Group();
  g.add(box(0.46, 0.1, 0.36, col, 0, 0.05, 0, 0.008)); g.add(box(0.44, 0.06, 0.16, col2, 0, 0.13, -0.08, 0.006));
  for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) { const key = cylM(0.012, 0.012, 0.012, '#f4f0e8', -0.17 + k * 0.038 + (r % 2) * 0.012, 0.11 + r * 0.012, 0.13 - r * 0.035, 0.002); g.add(key); }
  const roll = cylM(0.03, 0.03, 0.5, '#1a1a1a', 0, 0.19, -0.1, 0.004); roll.rotation.z = Math.PI / 2; g.add(roll);
  const pm = toonMat('#ffffff', { map: tex(128, 160, typePage(1)), side: THREE.DoubleSide });
  const page = plane(0.24, 0.3, pm, 0, 0.33, -0.13); page.rotation.x = -0.25; g.add(page); g.userData.page = page;
  return g;
}
function bin() { const g = new THREE.Group(); const m = mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.36, 20, 1, true), toonMat('#7a8a9a', { side: THREE.DoubleSide })); m.position.y = 0.18; g.add(outline(m, 0.006)); g.add(cylM(0.14, 0.14, 0.01, '#5a6a7a', 0, 0.005, 0, 0)); return g; }
// a big film camera on a tripod (two reels on top)
function filmCamera() {
  const g = new THREE.Group(), head = new THREE.Group(); head.position.y = 1.35; g.add(head); g.userData.head = head;
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, l = cylM(0.025, 0.02, 1.45, '#3a3a3e', Math.sin(a) * 0.3, 0.68, Math.cos(a) * 0.3, 0.004); l.rotation.set(Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22); g.add(l); }
  head.add(box(0.26, 0.3, 0.5, '#2a2a30', 0, 0.12, 0, 0.008));
  const lens = cylM(0.08, 0.07, 0.22, '#1a1a1e', 0, 0.12, 0.34, 0.006); lens.rotation.x = Math.PI / 2; head.add(lens);
  head.add(box(0.26, 0.22, 0.04, '#1a1a1e', 0, 0.14, 0.47, 0.004));
  const reels = [];
  for (const z of [-0.12, 0.14]) { const r = cylM(0.17, 0.17, 0.06, '#3a3a40', 0, 0.42 + (z > 0 ? 0 : 0.02), z, 0.006); r.rotation.z = Math.PI / 2; head.add(r); reels.push(r); }
  g.userData.reels = reels; return g;
}
function directorChair(t) {
  const g = new THREE.Group(), wd = '#8a5a34';
  for (const s of [-1, 1]) { for (const r of [-1, 1]) { const l = box(0.04, 0.62, 0.04, wd, s * 0.25, 0.3, 0, 0.004); l.rotation.x = r * 0.55; g.add(l); } g.add(box(0.04, 0.5, 0.04, wd, s * 0.25, 0.8, -0.2, 0.004)); g.add(box(0.06, 0.04, 0.42, wd, s * 0.25, 0.68, -0.02, 0.004)); }
  g.add(box(0.5, 0.03, 0.38, '#1a1a1a', 0, 0.52, 0, 0.004));
  g.add(box(0.52, 0.18, 0.03, toonMat('#ffffff', { map: t }), 0, 0.92, -0.2, 0.004));
  return g;
}
function clapper(t) { const g = new THREE.Group(); g.add(box(0.32, 0.24, 0.015, toonMat('#ffffff', { map: t }), 0, 0.12, 0, 0.004)); const stick = new THREE.Group(); stick.position.set(-0.16, 0.25, 0); g.add(stick); stick.add(box(0.32, 0.045, 0.016, '#f4f0e8', 0.16, 0.022, 0, 0.004)); for (let i = 0; i < 4; i++) stick.add(box(0.035, 0.046, 0.017, '#1a1a1a', 0.04 + i * 0.08, 0.022, 0, 0)); g.userData.stick = stick; return g; }
// a cinema projector with two big reels and a lens (userData.reels)
function projector() {
  const g = new THREE.Group(); g.add(cylM(0.12, 0.16, 1.0, '#3a3a44', 0, 0.5, 0, 0.008)); g.add(box(0.5, 0.45, 0.9, '#5a6a7a', 0, 1.2, 0, 0.01));
  const lens = cylM(0.09, 0.08, 0.3, '#1a1a1e', 0, 1.2, 0.58, 0.006); lens.rotation.x = Math.PI / 2; g.add(lens);
  const reels = [];
  for (const [y, z] of [[1.95, -0.25], [0.95, -0.25]]) { const r = new THREE.Group(); r.position.set(0.3, y, z); g.add(r); const d = cylM(0.42, 0.42, 0.05, '#9aa0a8', 0, 0, 0, 0.008); d.rotation.z = Math.PI / 2; r.add(d); for (let k = 0; k < 3; k++) { const sp = box(0.06, 0.7, 0.05, '#5a6068', 0.03, 0, 0, 0); sp.rotation.x = k * Math.PI / 3; r.add(sp); } reels.push(r); }
  g.add(box(0.06, 1.2, 0.06, '#3a3a44', 0.3, 1.45, -0.25, 0.004)); g.userData.reels = reels; return g;
}
function phoneBase(col = '#1a1a1a') { const g = new THREE.Group(); g.add(box(0.22, 0.09, 0.24, col, 0, 0.045, 0, 0.005)); g.add(cylM(0.1, 0.11, 0.06, col, 0, 0.11, 0.02, 0.004)); const dial = cylM(0.06, 0.06, 0.01, '#f4f0e8', 0, 0.1, 0.11, 0.003); dial.rotation.x = 1.0; g.add(dial); return g; }

// the old refrigerator (front +z; userData.door: the hinge, .coil and .glow: the machine inside, lit blue)
function fridge(col = '#f2ecdc', o = {}) {
  const g = new THREE.Group(), W = 0.78, H = 1.62, D = 0.7, m = toonMat(col);
  g.add(box(W, H - 0.1, 0.05, m, 0, (H - 0.1) / 2, -D / 2 + 0.025, 0.008));
  for (const s of [-1, 1]) g.add(box(0.05, H - 0.1, D, m, s * (W / 2 - 0.025), (H - 0.1) / 2, 0, 0.008));
  g.add(rbox(W + 0.01, 0.2, D + 0.01, 0.08, m, 0, H - 0.1, 0, 0.008));
  g.add(box(W, 0.14, D, m, 0, 0.07, 0, 0.008)); g.add(box(W - 0.1, 0.07, 0.02, '#8a8a8e', 0, 0.06, D / 2 + 0.005, 0.003));
  const im = toonMat(o.inner || '#cfe0e6', { side: THREE.BackSide }), ig = new THREE.BoxGeometry(W - 0.1, H - 0.34, D - 0.08); ig.groups = ig.groups.filter((q, i) => i !== 4); const inner = mesh(ig, [im, im, im, im, im, im], { cast: false }); inner.position.set(0, 0.14 + (H - 0.34) / 2, -0.02); g.add(inner);
  for (const y of [0.62, 1.02]) g.add(box(W - 0.12, 0.015, D - 0.14, '#e8f0f4', 0, y, -0.03, 0.003));
  const coil = new THREE.Group(); coil.position.set(0, 1.28, -0.08); g.add(coil);
  const ring = mesh(new THREE.TorusGeometry(0.14, 0.03, 10, 28), glowMat('#7ae0ff'), { cast: false }); ring.rotation.x = Math.PI / 2; coil.add(ring);
  coil.add(cylM(0.05, 0.05, 0.16, '#3a3a44', 0, 0, 0, 0.004));
  for (let i = 0; i < 5; i++) { const w = cylM(0.008, 0.008, 0.6, ['#d8322a', '#ffd43b', '#3a8ae8', '#1a1a1a', '#3ac85a'][i], -0.25 + i * 0.12, -0.36, -0.22 + (i % 2) * 0.05, 0); w.rotation.z = (i - 2) * 0.15; coil.add(w); }
  g.userData.coil = coil; g.userData.ring = ring;
  const bottle = new THREE.Group(); bottle.position.set(0.2, 0.64, 0.05); g.add(bottle); bottle.add(cylM(0.04, 0.045, 0.2, '#ffffff', 0, 0.1, 0, 0.003)); bottle.add(cylM(0.03, 0.03, 0.02, '#d8322a', 0, 0.21, 0, 0));
  const saus = mesh(new THREE.CapsuleGeometry(0.03, 0.16, 4, 10), toonMat('#d87a6a')); saus.rotation.z = Math.PI / 2; saus.position.set(-0.15, 0.66, 0.08); g.add(outline(saus, 0.003));
  const glow = mesh(new THREE.PlaneGeometry(W - 0.12, H - 0.4), glowMat('#9aeaff', { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), { cast: false }); glow.position.set(0, 0.85, D / 2 - 0.06); g.add(glow); g.userData.glow = glow;
  const door = new THREE.Group(); door.position.set(W / 2, 0, D / 2); g.add(door); g.userData.door = door;
  door.add(rbox(W, H - 0.16, 0.08, 0.035, m, -W / 2, 0.16 + (H - 0.16) / 2, 0.04, 0.008));
  door.add(box(W - 0.14, 0.02, 0.03, '#e8e8ea', -W / 2, H - 0.3, 0.09, 0.002));
  const hd = new THREE.Group(); hd.position.set(-W + 0.08, H * 0.62, 0.1); door.add(hd); hd.add(rbox(0.05, 0.26, 0.05, 0.02, '#d8dce0', 0, 0, 0.02, 0.004)); hd.add(box(0.03, 0.06, 0.04, '#b8bcc0', 0, 0.1, -0.01, 0));
  for (let i = 0; i < 3; i++) door.add(box(W - 0.2, 0.012, 0.06, '#d8e4ea', -W / 2, 0.5 + i * 0.35, -0.02, 0));
  return g;
}
// a stock stainless-steel DeLorean with gull-wing doors (front +z; userData.doors: [right, left] hinges, .lights)
function delorean() {
  const g = new THREE.Group(), steel = toonMat('#ffffff', { map: tex(256, 256, brushed('#c6cacd', 'rgba(120,126,132,0.14)')) }), black = toonMat('#1e2024'), glass = toonMat('#2a3646');
  const ext = (pts, w, mat, th = 0.012) => { const sh = new THREE.Shape(pts.map(([s, y]) => new THREE.Vector2(s, y))); const geo = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 }); geo.translate(0, 0, -w / 2); geo.rotateY(-Math.PI / 2); const m2 = mesh(geo, mat); return th ? outline(m2, th) : m2; };
  g.add(ext([[-2.08, 0.26], [2.04, 0.26], [2.14, 0.38], [2.1, 0.58], [0.75, 0.84], [-1.92, 0.9], [-2.1, 0.74]], 1.8, steel));
  g.add(box(1.86, 0.14, 4.1, black, 0, 0.33, 0, 0.006));
  g.add(box(1.5, 0.05, 0.6, black, 0, 0.88, -1.55, 0.004));
  // windscreen and the louvred rear window
  const ws = ext([[0.78, 0.82], [0.7, 0.86], [-0.22, 1.16], [-0.26, 1.1]], 1.36, glass, 0.008); g.add(ws);
  const rw = ext([[-1.12, 1.12], [-1.14, 1.16], [-1.96, 0.9], [-1.92, 0.86]], 1.36, black, 0.008); g.add(rw);
  for (let i = 0; i < 6; i++) { const s = -1.2 - i * 0.12, y = 1.12 - i * 0.04; g.add(box(1.4, 0.03, 0.05, steel, 0, y + 0.04, s, 0.003)); }
  // the front: black grille, four square headlamps; the back: red lamps
  g.add(box(1.62, 0.18, 0.05, black, 0, 0.5, 2.13, 0.004));
  const lights = [];
  for (const x of [-0.62, -0.38, 0.38, 0.62]) { const l = plane(0.2, 0.12, glowMat('#fff8e0'), x, 0.5, 2.16); g.add(l); lights.push(l); }
  g.add(box(1.7, 0.16, 0.05, black, 0, 0.6, -2.1, 0.004)); for (const x of [-0.55, 0.55]) g.add(plane(0.4, 0.1, glowMat('#ff3a3a'), x, 0.6, -2.13)); g.children.at(-1).rotation.y = Math.PI; g.children.at(-2).rotation.y = Math.PI;
  for (const s of [-1, 1]) for (const z of [-1.38, 1.32]) { const w = cylM(0.33, 0.33, 0.24, '#1a1a1e', s * 0.86, 0.33, z, 0.008); w.rotation.z = Math.PI / 2; g.add(w); const hub = cylM(0.17, 0.17, 0.25, '#b8bcc0', s * 0.86, 0.33, z, 0); hub.rotation.z = Math.PI / 2; g.add(hub); }
  for (const s of [-1, 1]) g.add(box(0.12, 0.08, 0.1, black, s * 0.98, 0.94, 0.66, 0.003));
  // the seats inside (seen when the doors open)
  for (const s of [-1, 1]) { g.add(box(0.5, 0.1, 0.55, '#3a3a42', s * 0.36, 0.86, -0.55, 0.004)); g.add(box(0.5, 0.5, 0.1, '#3a3a42', s * 0.36, 1.08, -0.86, 0.004)); }
  g.add(box(1.3, 0.2, 0.3, black, 0, 0.92, 0.3, 0.004));
  // the gull-wing doors: half of the roof and the side window, hinged on the middle of the roof
  const doors = [];
  for (const s of [1, -1]) {
    const pv = new THREE.Group(); pv.position.set(0, 1.17, -0.67); g.add(pv); doors.push(pv); pv.userData.s = s;
    pv.add(box(0.72, 0.04, 0.98, steel, s * 0.37, 0, 0, 0.006));
    const wsh = new THREE.Shape([new THREE.Vector2(-0.58, 0), new THREE.Vector2(0.45, 0), new THREE.Vector2(1.25, -0.3), new THREE.Vector2(-0.82, -0.3)]);
    const win = mesh(new THREE.ShapeGeometry(wsh), toonMat('#2a3646', { side: THREE.DoubleSide }), { cast: false }); win.rotation.y = Math.PI / 2; win.position.set(s * 0.74, -0.02, 0); win.rotation.z = 0; pv.add(win);
    const sill = box(0.04, 0.3, 2.0, steel, s * 0.76, -0.17, 0.15, 0.006); sill.rotation.z = -s * 0.15; pv.add(sill);
  }
  g.userData.doors = doors; g.userData.lights = lights;
  return g;
}
const setDoors = (car, k) => { for (const d of car.userData.doors) d.rotation.z = d.userData.s * k * 1.2; };
// a mushroom cloud: setK(k) grows it (0: nothing, 1: full height), its colours cooling from white-orange to dust
function mushroom() {
  const g = new THREE.Group(), hot = toonMat('#ffd890'), dust = toonMat('#e0b890'), core = glowMat('#ffb050', { transparent: true, opacity: 0.9 });
  const stem = mesh(new THREE.CylinderGeometry(2.2, 4.5, 1, 18, 1, true), dust); stem.position.y = 0.5; const stemG = new THREE.Group(); stemG.add(outline(stem, 0.04)); g.add(stemG);
  const cap = new THREE.Group(); g.add(cap); const parts = [];
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = 5.2 + hash(i, 2) * 1.2; const b = mesh(new THREE.SphereGeometry(3.4 + hash(i, 3) * 1.4, 14, 10), hash(i, 4) > 0.5 ? dust : hot); b.position.set(Math.cos(a) * r, (hash(i, 5) - 0.5) * 1.6, Math.sin(a) * r); cap.add(outline(b, 0.05)); parts.push(b); }
  for (let i = 0; i < 4; i++) { const b = mesh(new THREE.SphereGeometry(4.6, 14, 10), hot); b.position.set((hash(i, 6) - 0.5) * 4, 2.4 + hash(i, 7) * 1.5, (hash(i, 8) - 0.5) * 4); cap.add(outline(b, 0.05)); }
  const glow = mesh(new THREE.SphereGeometry(6.5, 16, 12), core, { cast: false }); glow.position.y = -1.5; glow.scale.y = 0.6; cap.add(glow);
  const collar = outline(mesh(new THREE.TorusGeometry(4.6, 1.3, 10, 24), dust), 0.04); collar.rotation.x = Math.PI / 2; g.add(collar);
  const base = new THREE.Group(); g.add(base);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = mesh(new THREE.SphereGeometry(3 + hash(i, 9) * 2, 12, 8), dust); b.position.set(Math.cos(a) * 9, 1.2, Math.sin(a) * 9); b.scale.y = 0.5; base.add(outline(b, 0.04)); }
  const hotC = new THREE.Color('#fff0c0'), dustC = new THREE.Color('#d8b088'), hot0 = new THREE.Color('#ffd890');
  g.userData.setK = (k, t = 0) => {
    const H = 4 + 46 * k, s = 0.25 + 0.9 * k;
    stemG.scale.set(0.6 + 0.6 * k, H, 0.6 + 0.6 * k); cap.position.y = H; cap.scale.setScalar(s); cap.rotation.y = t * 0.15;
    collar.position.y = H * 0.55; collar.scale.setScalar(0.3 + 0.9 * k); collar.visible = k > 0.25;
    base.scale.set(0.3 + 1.6 * k, 0.4 + 0.8 * k, 0.3 + 1.6 * k);
    const c = Math.min(1, k * 1.6); hot.color.copy(hotC).lerp(hot0, c); dust.color.copy(hotC).lerp(dustC, c); core.opacity = 0.95 - 0.55 * k;
    for (let i = 0; i < parts.length; i++) parts[i].scale.setScalar(1 + 0.08 * Math.sin(t * 2 + i));
  };
  return g;
}
// the steel test tower with its shed on top
function testTower(h = 14) {
  const g = new THREE.Group(), m = toonMat('#8a8a92');
  const leg = (x0, z0, x1, z1) => { const a = V(x0, 0, z0), b = V(x1, h, z1), d = b.clone().sub(a); const l = cylM(0.09, 0.12, d.length(), m, (x0 + x1) / 2, h / 2, (z0 + z1) / 2, 0.008); l.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return l; };
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.add(leg(sx * 1.8, sz * 1.8, sx * 0.9, sz * 0.9));
  for (let i = 1; i < 7; i++) { const y = i * h / 7, w = 1.8 - 0.9 * (y / h); for (const r of [0, 1]) { const b = box(w * 2, 0.07, 0.07, m, 0, y, 0, 0.004); b.rotation.y = r * Math.PI / 2; b.position.set(r ? w : 0, y, r ? 0 : w); g.add(b); const b2 = b.clone(); b2.position.set(r ? -w : 0, y, r ? 0 : -w); g.add(b2); } }
  g.add(box(2.8, 1.8, 2.8, '#c8c0b0', 0, h + 0.9, 0, 0.012)); g.add(box(3.1, 0.15, 3.1, '#6a6a70', 0, h + 1.85, 0, 0.008));
  return g;
}
// a 1980s TV studio camera on a pedestal (userData.tally: the red light)
function tvCamera() {
  const g = new THREE.Group(), m = '#5a5e66';
  g.add(cylM(0.45, 0.5, 0.12, '#3a3a40', 0, 0.06, 0, 0.006)); g.add(cylM(0.09, 0.1, 1.0, '#7a7e86', 0, 0.6, 0, 0.006));
  const h = new THREE.Group(); h.position.y = 1.15; g.add(h); g.userData.head = h;
  h.add(box(0.42, 0.42, 0.75, m, 0, 0.22, 0, 0.008)); const lens = cylM(0.14, 0.12, 0.3, '#1a1a1e', 0, 0.2, 0.5, 0.006); lens.rotation.x = Math.PI / 2; h.add(lens);
  h.add(box(0.3, 0.22, 0.28, '#3a3a40', 0, 0.55, -0.12, 0.006)); for (const s of [-1, 1]) { const hd = cylM(0.02, 0.02, 0.5, '#2a2a2e', s * 0.3, 0.1, -0.5, 0.004); hd.rotation.x = 1.2; h.add(hd); }
  const tally = mesh(new THREE.SphereGeometry(0.04, 10, 8), glowMat('#ff2a2a'), { cast: false }); tally.position.set(0, 0.7, 0.05); h.add(tally); g.userData.tally = tally;
  return g;
}
// an arcade cabinet with a glowing screen
function arcade(col = '#2a3a8a') {
  const g = new THREE.Group(); for (const s of [-1, 1]) g.add(box(0.06, 1.85, 0.8, col, s * 0.36, 0.925, 0, 0.008));
  g.add(box(0.66, 1.0, 0.7, '#1a1a24', 0, 0.5, -0.02, 0.006)); g.add(box(0.66, 0.2, 0.3, '#2a2a34', 0, 1.05, 0.25, 0.006));
  const scr = plane(0.56, 0.44, glowMat('#ffffff', { map: tex(128, 100, (c, W, H) => { c.fillStyle = '#05051a'; c.fillRect(0, 0, W, H); stars(c, W, H, 18, 4, '#ffffff', 1, 2); c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(40, 60, 12, 0.4, 5.9); c.lineTo(40, 60); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = '#ffffff'; c.fillRect(64 + i * 12, 58, 4, 4); } }) }), 0, 1.4, 0.2); scr.rotation.x = -0.25; g.add(scr);
  g.add(box(0.66, 0.6, 0.06, '#1a1a24', 0, 1.42, 0.12, 0.006)); g.add(plane(0.6, 0.14, glowMat('#ff8a3a'), 0, 1.78, 0.41));
  g.add(cylM(0.015, 0.015, 0.1, '#1a1a1a', -0.12, 1.2, 0.3, 0)); g.add(ball(0.03, '#d8322a', -0.12, 1.26, 0.3, 0.002)); for (const x of [0.06, 0.16]) g.add(cylM(0.03, 0.03, 0.02, '#ffd43b', x, 1.16, 0.3, 0.002));
  g.userData.screen = scr; return g;
}
function dumpster() { const g = new THREE.Group(); const m = toonMat('#3a7a4a'); g.add(box(2.0, 1.1, 1.1, m, 0, 0.7, 0, 0.012)); g.add(box(2.06, 0.08, 1.16, '#2a5a3a', 0, 1.25, 0, 0.006));
  const lid = new THREE.Group(); lid.position.set(0, 1.28, -0.55); g.add(lid); lid.add(box(2.0, 0.05, 1.1, '#2a2a2e', 0, 0.02, 0.55, 0.006)); lid.rotation.x = -1.9; g.userData.lid = lid;
  for (const x of [-0.8, 0.8]) for (const z of [-0.4, 0.4]) g.add(cylM(0.08, 0.08, 0.06, '#1a1a1e', x, 0.08, z, 0.004)); g.children.slice(-4).forEach((w) => { w.rotation.x = Math.PI / 2; });
  const inside = plane(1.7, 0.9, toonMat('#1a1a1e', { side: THREE.DoubleSide }), 0, 1.0, 0); inside.rotation.x = -Math.PI / 2; g.add(inside); return g; }
function filmCan(lbl = '#d8322a') { const g = new THREE.Group(); g.add(cylM(0.18, 0.18, 0.05, '#b8bcc4', 0, 0, 0, 0.004)); g.add(cylM(0.07, 0.07, 0.052, lbl, 0, 0, 0, 0)); return g; }
// a studio lamp on a stand (userData.face: the glowing front)
function studioLight(col = '#fff0d0') { const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, l = cylM(0.02, 0.02, 0.9, '#2a2a2e', Math.sin(a) * 0.22, 0.42, Math.cos(a) * 0.22, 0.003); l.rotation.set(Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3); g.add(l); }
  g.add(cylM(0.025, 0.025, 1.4, '#2a2a2e', 0, 1.4, 0, 0.003)); const h = new THREE.Group(); h.position.y = 2.15; g.add(h);
  const can = cylM(0.24, 0.2, 0.36, '#3a3a40', 0, 0, 0, 0.006); can.rotation.x = Math.PI / 2; h.add(can); const f = mesh(new THREE.CircleGeometry(0.22, 20), glowMat(col), { cast: false }); f.position.z = 0.19; h.add(f);
  for (const s of [-1, 1]) { const bd = box(0.02, 0.4, 0.2, '#2a2a2e', s * 0.25, 0, 0.26, 0.003); bd.rotation.y = s * 0.5; h.add(bd); }
  g.userData.head = h; g.userData.face = f; return g; }
function tire() { const t = outline(mesh(new THREE.TorusGeometry(0.32, 0.13, 10, 20), toonMat('#26262a')), 0.006); return t; }
// what the farm family thinks they see: the outline of a flying saucer over the car
function saucerGhost() { const g = new THREE.Group(), m = glowMat('#9af0ff', { transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });
  const d = mesh(new THREE.SphereGeometry(2.4, 28, 12), m, { cast: false }); d.scale.y = 0.22; g.add(d); const dome = mesh(new THREE.SphereGeometry(0.9, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, { cast: false }); dome.position.y = 0.3; g.add(dome);
  const lts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, l = mesh(new THREE.SphereGeometry(0.11, 8, 6), glowMat('#fff6a0', { transparent: true }), { cast: false }); l.position.set(Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2); g.add(l); lts.push(l); }
  g.userData.mat = m; g.userData.lts = lts; return g; }
function trophy() { const g = new THREE.Group(); g.add(box(0.14, 0.06, 0.14, '#3a2a1e', 0, 0.03, 0, 0.003)); g.add(cylM(0.02, 0.03, 0.1, '#e8c040', 0, 0.11, 0, 0.003)); g.add(cylM(0.07, 0.03, 0.12, '#e8c040', 0, 0.22, 0, 0.003)); return g; }

export async function build(ctx) {
  const { scene, actor, show } = ctx;
  const O = { desert: V(0, 0, 0), writers: V(-3000, 0, 0), garage: V(3000, 0, 0), junk: V(0, 0, 3000), farm: V(-3000, 0, 3000), exec: V(3000, 0, 3000),
    amblin: V(6000, 0, 0), lot: V(0, 0, -3000), screen: V(-3000, 0, -3000), tv: V(3000, 0, -3000), van: V(6000, 0, -3000), cinema: V(6000, 0, 3000) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const W3 = (s, x, y, z) => V(...at(s, x, y, z));
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const sky = K.sky(scene, {});
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { o.position.set(cam.position.x + off[0], cam.position.y + off[1], cam.position.z + off[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const TEX = Object.fromEntries(['heart', 'star', 'q', 'excl', 'note', 'zz', 'anger', 'sweat', 'bulb', 'glow', 'spark', 'smoke', 'bill', 'clock', 'check', 'cross', 'conf', 'drop', 'ray', 'sand', 'scrap', 'scrap2', 'petal', 'page'].map((k) => [k, spriteTex(k)]));
  const sun = follow(mesh(new THREE.CircleGeometry(14, 32), new THREE.MeshBasicMaterial({ color: '#fff4d0', fog: false }), { cast: false }), [120, 70, -300], true); scene.add(sun);
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#ffe0a0', transparent: true, opacity: 0.6, depthWrite: false, fog: false })); sunGlow.scale.setScalar(110); follow(sunGlow, [120, 70, -299]); scene.add(sunGlow);
  const moon = follow(mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#f4f0dc', fog: false }), { cast: false }), [-90, 110, -300], true); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#bcd0ff', transparent: true, opacity: 0.45, depthWrite: false, fog: false })); moonGlow.scale.setScalar(70); follow(moonGlow, [-90, 110, -299]); scene.add(moonGlow);
  const starsM = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => { const k = Math.floor(i / 3), a = hash(k, 1) * Math.PI * 2, e = 0.08 + hash(k, 2) * 1.3; return [Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500][i % 3]; }), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 }));
  starsM.frustumCulled = false; starsM.onBeforeRender = (r, sc, cam) => { starsM.position.copy(cam.position); starsM.updateMatrixWorld(); }; scene.add(starsM);
  const skyMode = (mode, cols) => () => { sky.visible = true; sky.setColors(...cols); const day = mode === 'day'; sun.visible = day; sunGlow.visible = day; moon.visible = !day; moonGlow.visible = !day; starsM.visible = !day; };
  const daySky = (a = '#3a7ac9', b = '#a9d0ee', c = '#fff0d0') => skyMode('day', [a, b, c]);
  const nightSky = (a = '#0a1230', b = '#1a2a5a', c = '#3a4a7a') => skyMode('night', [a, b, c]);
  const indoor = () => { sky.visible = false; sun.visible = false; sunGlow.visible = false; moon.visible = false; moonGlow.visible = false; starsM.visible = false; };

  // ---------------------------------------------------------------- effects
  const sprites = Array.from({ length: 160 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.heart, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; return s; };
  const LIGHTS = Array.from({ length: 6 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const pageD = dyn(256, 400), coverD = dyn(384, 512), memoD = dyn(512, 640), replyD = dyn(512, 512), dailyD = dyn(512, 288), calD = dyn(256, 320), applD = dyn(256, 64), monD = dyn(160, 120), screenD = dyn(512, 288);

  // ================================================================ the nuclear test site in the Nevada desert
  const dt = G.desert;
  const TOWER = V(0, 0, -60), HOUSE = V(-6, 0, -36);
  {
    K.ground(dt, { size: 900, base: '#dcc08a', specks: ['#ceb07a', '#e6cc98', '#c4a26a', '#ecd6a8'], n: 2800, repeat: 90, seed: 8 });
    A.snowHills(dt, { seed: 7, n: 16, dist: 110, arc: Math.PI * 2, center: 0, h: [4, 10], color: '#e0c48e', shade: '#ccaa72' });
    F.mesas(dt, { seed: 5, n: 14, dist: 280, arc: Math.PI * 2, center: 0, color: '#b88a5a', band: '#a07448', cap: '#c89a6a' });
    const tw = testTower(14); tw.position.copy(TOWER); dt.add(tw);
    // the cable from the machine to the tower, on little posts
    const cab = cylM(0.025, 0.025, 58, '#1a1a1a', 0.2, 0.06, -30, 0); cab.rotation.x = Math.PI / 2; dt.add(cab);
    for (let i = 1; i < 6; i++) { const z = -i * 10; dt.add(box(0.08, 0.5, 0.08, '#6a5a4a', 0.2, 0.25, z, 0.004)); }
    for (const z of [-8, -22, -36, -50]) { const p = B.powerPole({ h: 7 }); p.position.set(5, 0, z); dt.add(p); }
    // a concrete bunker, the houses of the test town, a few Joshua trees and rocks
    const bk = new THREE.Group(); bk.position.set(-14, 0, -18); bk.rotation.y = 0.4; dt.add(bk); bk.add(box(5, 1.8, 4, '#b8b4aa', 0, 0.9, 0, 0.012)); bk.add(box(5.4, 0.3, 4.4, '#a8a49a', 0, 1.95, 0, 0.008)); bk.add(box(2.2, 0.18, 0.1, '#1a1a1a', 0, 1.3, 2.01, 0));
    const h1 = F.usHouse(); h1.position.copy(HOUSE); h1.rotation.y = 0.15; h1.scale.setScalar(0.8); dt.add(h1);
    const h2 = F.usHouse(); h2.position.set(14, 0, -40); h2.rotation.y = -0.35; h2.scale.setScalar(0.8); dt.add(h2);
    for (const [x, z, s] of [[-7, -6, 0.8], [9, -14, 1], [-18, -40, 1.1], [16, -22, 0.9], [-3, 9, 0.7], [7, 6, 0.85]]) { const c = F.cactus(Math.abs(x * 3 + z) | 0, s); c.position.set(x, 0, z); dt.add(c); }
    WR.rocks(dt, [[-4, -9, 1.2], [6, -10, 0.9], [-11, -4, 1.4], [11, -3, 1.1], [3, 4, 0.6]], '#c8a072');
    // the warning sign
    const sg = new THREE.Group(); sg.position.set(-2.4, 0, -1.2); sg.rotation.y = 0.3; dt.add(sg); for (const s of [-1, 1]) sg.add(box(0.08, 1.6, 0.08, '#6a5040', s * 0.7, 0.8, 0, 0.004));
    sg.add(box(1.7, 0.9, 0.05, toonMat('#ffffff', { map: tex(340, 180, signDraw(['¡PELIGRO!', 'PRUEBAS NUCLEARES'], '#ffd43b', '#1a1a1a')) }), 0, 1.25, 0.05, 0.006));
  }
  // the 2008 crew next to the test-town house: a crane, two lamps, the director's chair
  const crew08 = new THREE.Group(); crew08.position.set(-11, 0, -26); dt.add(crew08);
  { const cam8 = filmCamera(); cam8.rotation.y = 2.4; crew08.add(cam8); crew08.userData.cam = cam8;
    const arm = new THREE.Group(); arm.position.set(1.8, 0, 1.4); crew08.add(arm); arm.add(cylM(0.18, 0.25, 2.0, '#2a2a30', 0, 1.0, 0, 0.008)); const boom = box(0.18, 0.18, 5.5, '#3a3a42', 0, 2.2, -1.5, 0.006); boom.rotation.x = -0.3; arm.add(boom); arm.rotation.y = 2.2;
    for (const [x, z, r] of [[3.5, -2.0, 1.9], [-1.5, -3.0, 2.9]]) { const l = studioLight('#fff6e0'); l.position.set(x, 0, z); l.rotation.y = r; crew08.add(l); }
    const ch = directorChair(tex(256, 96, chairDraw('2008'))); ch.position.set(0.8, 0, 2.0); ch.rotation.y = 2.6; crew08.add(ch); }
  const cloud = mushroom(); cloud.position.copy(TOWER); dt.add(cloud); cloud.visible = false;
  const wave = mesh(new THREE.RingGeometry(0.8, 1, 64), new THREE.MeshBasicMaterial({ color: '#fff0d0', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }), { cast: false }); wave.rotation.x = -Math.PI / 2; wave.position.set(TOWER.x, 0.15, TOWER.z); dt.add(wave); wave.visible = false;

  // ================================================================ the writers' room, 1980
  const wr = G.writers;
  const CLOCKW = V(0.95, 2.35, -2.36);
  {
    const floor = mesh(new THREE.PlaneGeometry(8, 7), toonMat('#ffffff', { map: tex(256, 256, (c, W, H) => { c.fillStyle = '#b86a32'; c.fillRect(0, 0, W, H); for (let i = 0; i < 1400; i++) { c.fillStyle = ['#a85e2a', '#c8783a', '#9a5226'][i % 3]; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 3, 3); } }) }), { cast: false }); floor.rotation.x = -Math.PI / 2; wr.add(floor);
    const wall = toonMat('#ffffff', { map: P.wallpaperTex('#8a6a44', '#7a5c38', [6, 2]) });
    wr.add(box(8, 3.4, 0.2, wall, 0, 1.7, -2.5, 0.01)); for (const s of [-1, 1]) wr.add(box(0.2, 3.4, 7, wall, s * 3.1, 1.7, 0, 0.01));
    // the window (California), a bookshelf, posters, a plant, the corkboard of index cards
    const view = tex(256, 256, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5aa8e8'); g.addColorStop(0.7, '#f8e8c0'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#c8a888'; c.fillRect(0, H * 0.7, W, H * 0.3); c.fillStyle = '#3a6a3a'; c.fillRect(W * 0.7, H * 0.2, 8, H * 0.55); for (let k = 0; k < 6; k++) { c.save(); c.translate(W * 0.7 + 4, H * 0.2); c.rotate(k * 1.05); c.beginPath(); c.ellipse(26, 0, 30, 8, 0, 0, 7); c.fill(); c.restore(); } });
    wr.add(plane(1.3, 1.3, glowMat('#ffffff', { map: view }), -2.98, 1.85, -0.6)).children; wr.children.at(-1).rotation.y = Math.PI / 2;
    const wf = toonMat('#e8dcc0'); for (const [y, h] of [[2.55, 0.1], [1.15, 0.1]]) wr.add(box(0.14, h, 1.5, wf, -2.96, y, -0.6, 0.004)); for (const z of [-1.3, 0.1]) wr.add(box(0.14, 1.5, 0.1, wf, -2.96, 1.85, z, 0.004));
    const shelf = new THREE.Group(); shelf.position.set(-2.1, 0, -2.2); wr.add(shelf); shelf.add(box(1.3, 2.3, 0.4, '#5a3a20', 0, 1.15, 0, 0.01));
    for (let r = 0; r < 4; r++) { shelf.add(box(1.2, 0.04, 0.38, '#4a2e18', 0, 0.3 + r * 0.52, 0.02, 0)); for (let b = 0; b < 8; b++) shelf.add(box(0.1, 0.34 + hash(b, r) * 0.1, 0.28, ['#c8322a', '#2a5aa8', '#e8c040', '#3a8a5a', '#8a5a3a', '#f4ecd8'][(b + r) % 6], -0.5 + b * 0.14, 0.49 + r * 0.52, 0.04, 0.003)); }
    for (const [x, sd2] of [[2.1, 2], [-0.95, 5]]) { wr.add(box(0.95, 1.3, 0.04, '#1a1a1a', x, 1.85, -2.38, 0.004)); wr.add(plane(0.85, 1.2, toonMat('#ffffff', { map: tex(128, 192, posterDraw(sd2)) }), x, 1.85, -2.355)); }
    const cork = tex(256, 192, (c, W, H) => { c.fillStyle = '#c89a62'; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const x = 12 + (i % 3) * 80, y = 12 + Math.floor(i / 3) * 60; c.fillStyle = i === 4 ? '#ffe07a' : PAPER; c.fillRect(x, y, 66, 46); c.fillStyle = '#6a6a74'; for (let k = 0; k < 3; k++) c.fillRect(x + 6, y + 10 + k * 11, 50 - hash(i, k) * 20, 4); c.fillStyle = '#d8322a'; c.beginPath(); c.arc(x + 33, y + 4, 4, 0, 7); c.fill(); } });
    const ck = box(1.6, 1.2, 0.04, toonMat('#ffffff', { map: cork }), 2.98, 1.7, -1.0, 0.006); ck.rotation.y = -Math.PI / 2; wr.add(ck);
    const pl = new THREE.Group(); pl.position.set(-2.6, 0, 1.2); wr.add(pl); pl.add(cylM(0.22, 0.17, 0.4, '#c8622a', 0, 0.2, 0, 0.006)); for (let i = 0; i < 6; i++) { const lf = outline(mesh(new THREE.SphereGeometry(0.2, 10, 8), toonMat('#4a8a3a')), 0.006); lf.position.set(Math.cos(i) * 0.18, 0.6 + (i % 3) * 0.18, Math.sin(i) * 0.18); lf.scale.set(0.6, 1.4, 0.6); pl.add(lf); }
    // the desk (you sit behind it, facing +z), the typewriter, coffee, a pizza box
    const dk = new THREE.Group(); wr.add(dk);
    dk.add(box(1.8, 0.08, 0.85, '#7a4a28', 0, 0.76, 0, 0.01)); for (const s of [-1, 1]) dk.add(box(0.45, 0.72, 0.8, '#6a4224', s * 0.65, 0.36, 0, 0.01)); dk.add(box(0.9, 0.7, 0.04, '#6a4224', 0, 0.4, 0.38, 0.006));
    const tw = typewriter('#c8622a', '#a84e22'); tw.position.set(0.05, 0.8, -0.02); tw.rotation.y = Math.PI; dk.add(tw); wr.userData.tw = tw; tw.userData.page.material = toonMat('#ffffff', { map: pageD.tex, side: THREE.DoubleSide }); tw.userData.page.scale.set(-1.3, 1.6, 1); tw.userData.page.position.y = 0.4;
    dk.add(cylM(0.05, 0.045, 0.11, '#e8e0cc', 0.68, 0.86, 0.15, 0.003)); dk.add(cylM(0.05, 0.045, 0.11, '#d8322a', -0.6, 0.86, 0.2, 0.003));
    for (let i = 0; i < 5; i++) dk.add(box(0.22, 0.004, 0.3, PAPER, 0.6 + hash(i, 1) * 0.05, 0.805 + i * 0.004, -0.1 + hash(i, 2) * 0.04, 0));
    const pz = new THREE.Group(); pz.position.set(2.2, 0, 0.6); wr.add(pz); pz.add(box(0.8, 0.7, 0.5, '#8a5a34', 0, 0.35, 0, 0.006)); pz.add(box(0.5, 0.06, 0.5, '#f4ecd8', 0, 0.73, 0, 0.004)); pz.add(box(0.3, 0.35, 0.25, '#3a3a40', -0.2, 0.9, 0, 0.004));
    for (let i = 0; i < 7; i++) { const b = outline(mesh(new THREE.IcosahedronGeometry(0.07, 0), toonMat(PAPER)), 0.005); b.position.set(-1.0 + hash(i, 3) * 2.2, 0.07, 0.6 + hash(i, 4) * 1.2); wr.add(b); }
    const chair = new THREE.Group(); chair.position.set(0, 0, -0.75); wr.add(chair); chair.add(box(0.55, 0.08, 0.5, '#3a2a1e', 0, 0.5, 0, 0.006)); chair.add(box(0.55, 0.6, 0.08, '#3a2a1e', 0, 0.85, -0.24, 0.006)); chair.add(cylM(0.04, 0.04, 0.46, '#2a2a2a', 0, 0.23, 0, 0.004));
    const ch2 = new THREE.Group(); ch2.position.set(1.15, 0, -0.1); ch2.rotation.y = -1.2; wr.add(ch2); ch2.add(box(0.5, 0.08, 0.5, '#5a3a22', 0, 0.48, 0, 0.006)); ch2.add(box(0.5, 0.55, 0.08, '#5a3a22', 0, 0.8, -0.23, 0.006)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) ch2.add(cylM(0.02, 0.02, 0.48, '#3a2a1a', sx * 0.21, 0.24, sz * 0.2, 0));
    // the calendar for 1980, and the door
    { const cal = plane(0.62, 0.78, toonMat('#ffffff', { map: tex(256, 320, calDraw('1980', 'ENERO')) }), -0.15, 1.95, -2.385); wr.add(cal); wr.userData.cal = cal; }
    const door = new THREE.Group(); door.position.set(3.0, 0, 1.2); wr.add(door); wr.userData.door = door; door.add(box(0.06, 2.1, 0.95, '#8a5a34', 0, 1.05, -0.475, 0.008)); door.add(ball(0.04, '#d8b84a', -0.06, 1.0, -0.85, 0.002));
    wr.add(box(0.12, 2.25, 0.1, '#6a4224', 3.0, 1.12, 1.25, 0.004)); wr.add(box(0.12, 2.25, 0.1, '#6a4224', 3.0, 1.12, 0.2, 0.004)); wr.add(box(0.12, 0.1, 1.15, '#6a4224', 3.0, 2.2, 0.72, 0.004));
  }
  // the wall clock (its hands turn backwards on "pasado")
  const wclock = new THREE.Group(); wclock.position.copy(CLOCKW); wr.add(wclock);
  { wclock.add(cylM(0.36, 0.36, 0.06, '#1a1a1a', 0, 0, 0, 0.008)); wclock.children[0].rotation.x = Math.PI / 2; const face = mesh(new THREE.CircleGeometry(0.31, 32), toonMat('#fbf6e8'), { cast: false }); face.position.z = 0.035; wclock.add(face);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; wclock.add(box(0.025, i % 3 ? 0.04 : 0.07, 0.01, '#1a1a1a', Math.sin(a) * 0.26, Math.cos(a) * 0.26, 0.04, 0)); wclock.children.at(-1).rotation.z = -a; }
    const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = 0.045; mh.position.z = 0.05; wclock.add(hh, mh); hh.add(box(0.03, 0.16, 0.01, '#1a1a1a', 0, 0.07, 0, 0)); mh.add(box(0.02, 0.25, 0.01, '#c8222a', 0, 0.11, 0, 0)); wclock.userData.h = hh; wclock.userData.m = mh; }

  // ================================================================ the garage: the machine in the fridge, then the car
  const gr = G.garage;
  {
    gr.add(flat(9, 8, toonMat('#ffffff', { map: tex(256, 256, (c, W, H) => { c.fillStyle = '#8a8a8a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { c.fillStyle = ['#7a7a7a', '#9a9a98', '#828280'][i % 3]; c.fillRect(hash(i, 5) * W, hash(i, 6) * H, 3, 3); } c.fillStyle = 'rgba(40,36,30,0.35)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(60 + hash(i, 7) * 140, 80 + hash(i, 8) * 120, 26, 14, i, 0, 7); c.fill(); } }) }), 0, 0.005, 0));
    const blk = toonMat('#ffffff', { map: tex(256, 256, (c, W, H) => { c.fillStyle = '#c8c4b8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#a8a498'; c.lineWidth = 4; for (let y = 0; y < H; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = ((y / 32) % 2) * 32; x < W; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke(); } } }) });
    blk.map.wrapS = blk.map.wrapT = THREE.RepeatWrapping; blk.map.repeat.set(3, 1.5);
    gr.add(box(9, 3.6, 0.2, blk, 0, 1.8, -3.2, 0.01)); for (const s of [-1, 1]) gr.add(box(0.2, 3.6, 8, blk, s * 4.4, 1.8, 0, 0.01)); gr.add(box(9, 0.2, 8, '#6a6a6a', 0, 3.6, 0, 0.01));
    // pegboard of tools, workbench, shelves of tins, tyres, a bike on the wall
    gr.add(box(3, 1.3, 0.04, '#c8a070', -1.9, 1.75, -3.08, 0.006));
    for (let i = 0; i < 9; i++) { const x = -3.1 + (i % 5) * 0.55, y = 1.4 + Math.floor(i / 5) * 0.55; const tl = box(0.06, 0.38, 0.04, ['#c8322a', '#3a3a40', '#e8c040', '#2a5aa8'][i % 4], x, y, -3.04, 0.003); tl.rotation.z = (hash(i, 2) - 0.5) * 0.6; gr.add(tl); }
    const wb = new THREE.Group(); wb.position.set(-3.6, 0, -0.6); wr; gr.add(wb); wb.add(box(1.0, 0.08, 2.6, '#8a5a34', 0, 0.9, 0, 0.008)); for (const z of [-1.2, 1.2]) wb.add(box(0.9, 0.86, 0.08, '#6a4224', 0, 0.43, z, 0.006));
    wb.add(box(0.4, 0.3, 0.5, '#c8322a', 0.1, 1.09, -0.6, 0.006)); wb.add(cylM(0.12, 0.12, 0.22, '#3a7ab8', 0, 1.05, 0.3, 0.004)); wb.add(cylM(0.09, 0.09, 0.18, '#e8c040', 0.2, 1.03, 0.7, 0.004));
    const sh = new THREE.Group(); sh.position.set(3.9, 0, -1.5); gr.add(sh); for (let r = 0; r < 4; r++) { sh.add(box(0.5, 0.04, 1.8, '#6a6a70', 0, 0.4 + r * 0.6, 0, 0.004)); for (let k = 0; k < 4; k++) sh.add(cylM(0.1, 0.1, 0.22, ['#c8622a', '#3a8a5a', '#e8e0d0', '#2a5aa8'][(k + r) % 4], 0, 0.53 + r * 0.6, -0.6 + k * 0.4, 0.004)); }
    for (const s of [-1, 1]) sh.add(box(0.05, 2.4, 0.05, '#4a4a50', 0, 1.2, s * 0.88, 0));
    for (let i = 0; i < 3; i++) { const t = tire(); t.rotation.x = Math.PI / 2; t.position.set(3.4, 0.13 + i * 0.26, 1.6); gr.add(t); }
    const bike = new THREE.Group(); bike.position.set(1.6, 2.0, -3.05); gr.add(bike); for (const x of [-0.45, 0.45]) { const w = outline(mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 24), toonMat('#1a1a1a')), 0.003); w.position.x = x; bike.add(w); } bike.add(box(0.9, 0.04, 0.03, '#c8322a', 0, 0.1, 0, 0.003));
    // the generator, the hanging lamps
    const gen = new THREE.Group(); gen.position.set(1.8, 0, -1.8); gr.add(gen); gen.add(box(0.8, 0.7, 0.6, '#e8c040', 0, 0.35, 0, 0.008)); gen.add(cylM(0.12, 0.12, 0.2, '#3a3a40', 0.2, 0.8, 0, 0.004)); gen.add(plane(0.3, 0.2, toonMat('#1a1a1a'), -0.15, 0.4, 0.31));
    for (let i = 0; i < 4; i++) { const cb = cylM(0.02, 0.02, 1.4, '#1a1a1a', 1.2 - i * 0.12, 0.02, -1.2 + i * 0.12, 0); cb.rotation.set(Math.PI / 2, 0, 0.9 + i * 0.1); gr.add(cb); }
    for (const x of [-1.2, 1.2]) { gr.add(cylM(0.01, 0.01, 1.0, '#2a2a2a', x, 3.1, -0.2, 0)); gr.add(cylM(0.06, 0.3, 0.22, '#3a5a4a', x, 2.5, -0.2, 0.005)); gr.add(ball(0.08, glowMat('#fff0c0'), x, 2.38, -0.2, 0)); }
    // the corner where the fridge waits under its sheet, years later
  }
  const sheet = rbox(0.92, 1.72, 0.84, 0.16, '#e8e0cc', 0, 0, 0, 0.01); sheet.geometry.translate(0, 0.86, 0); scene.add(sheet); sheet.visible = false;

  // ================================================================ the junkyard (the danger: children and old fridges)
  const jk = G.junk;
  {
    K.ground(jk, { size: 400, base: '#9a8466', specks: ['#8a7458', '#a89070', '#7a6a50', '#b09a78'], n: 2400, repeat: 50, seed: 12 });
    const fm = toonMat('#ffffff', { map: tex(256, 256, fenceDraw), transparent: true, side: THREE.DoubleSide, depthWrite: false }); fm.map.wrapS = THREE.RepeatWrapping; fm.map.repeat.set(10, 1);
    const fz = plane(40, 2.6, fm, 0, 1.3, -9); jk.add(fz); for (let i = 0; i < 11; i++) jk.add(cylM(0.05, 0.05, 2.7, '#8a8e92', -20 + i * 4, 1.35, -9, 0.004));
    const gate = new THREE.Group(); gate.position.set(6, 0, -8.8); jk.add(gate); for (const s of [-1, 1]) gate.add(box(0.2, 3.8, 0.2, '#6a5040', s * 2, 1.9, 0, 0.006));
    gate.add(box(4.4, 0.8, 0.08, toonMat('#ffffff', { map: tex(400, 140, signDraw(['CHATARRERÍA'], '#c8322a', '#ffffff')) }), 0, 3.5, 0.08, 0.006));
    const cr = WR.crane().group; cr.position.set(-14, 0, -18); cr.scale.setScalar(0.8); jk.add(cr);
    // the piles: car wrecks, tyres, barrels, washing machines, old fridges
    const wr1 = B.pickup({ paint: '#8a5a3a', roof: '#9a6a4a' }).group; wr1.position.set(-5, 0, -4); wr1.rotation.set(0, 0.6, 0.05); jk.add(wr1);
    const wr2 = B.pickup({ paint: '#5a6a7a', roof: '#6a7a8a' }).group; wr2.position.set(4.5, 0, -5.5); wr2.rotation.y = -1.2; jk.add(wr2);
    const wr3 = K.oldTruck({ paint: '#7a4a2a', trim: '#3a3a3a' }).group; wr3.position.set(-9, 0, -7); wr3.rotation.y = 1.1; jk.add(wr3);
    for (let i = 0; i < 14; i++) { const t = tire(); const x = -7 + hash(i, 1) * 15, z = -3 - hash(i, 2) * 5; t.rotation.set(Math.PI / 2 + (hash(i, 3) - 0.5) * 0.4, 0, hash(i, 4)); t.position.set(x, 0.13 + (i % 3) * 0.26 * (hash(i, 5) > 0.5 ? 1 : 0), z); jk.add(t); }
    for (let i = 0; i < 6; i++) jk.add(cylM(0.3, 0.3, 0.9, ['#c8322a', '#3a6a9a', '#7a7a2a'][i % 3], 2 + i * 0.7 + hash(i, 6), 0.45, -3.2 - hash(i, 7) * 1.5, 0.008));
    for (const [x, z, r, col] of [[-2.6, -2.0, 0.4, '#e8e8e0'], [2.6, -1.5, -0.5, '#a8d8c8'], [-3.6, 0.6, 1.2, '#f0d8a0']]) { const f = fridge(col); f.position.set(x, 0, z); f.rotation.y = r; jk.add(f); f.userData.glow.visible = false; f.userData.coil.visible = false; f.userData.ring.visible = false; }
    const lying = fridge('#e8c8c8'); lying.position.set(-2.6, 0.36, 2.4); lying.rotation.set(-Math.PI / 2, 0, 0.6); jk.add(lying); lying.userData.coil.visible = false; lying.userData.glow.visible = false;
    WR.rocks(jk, [[-12, -6, 2.5, 1.6], [10, -8, 2.2, 1.4], [-8, 2, 1.2, 0.6]], '#7a7068');
  }

  // ================================================================ a farm in 1955, at night
  const fm = G.farm;
  {
    K.ground(fm, { size: 700, base: '#3a5a32', specks: ['#34522c', '#42663a', '#2e4a28', '#4a6a3e'], n: 2600, repeat: 80, seed: 14 });
    fm.add(flat(3, 40, '#7a6a4a', 0, 0.02, -2));
    const bn = F.barn(); bn.position.set(-12, 0, -16); bn.rotation.y = 0.5; bn.scale.setScalar(0.9); fm.add(bn);
    const fh = K.farmhouse(3); fh.position.set(3, 0, -14.5); fm.add(fh);
    const wm = K.windmill(9); const wmg = wm.group || wm; wmg.position.set(15, 0, -22); fm.add(wmg); fm.userData.fan = wm.fan;
    fm.add(cylM(2.2, 2.2, 9, '#c8c0b0', -21, 4.5, -20, 0.02)); const dm = outline(mesh(new THREE.SphereGeometry(2.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toonMat('#9aa0a8')), 0.02); dm.position.set(-21, 9, -20); fm.add(dm);
    K.fence(fm, [[-30, -6], [-3, -6]], { seed: 6 }); K.fence(fm, [[3, -6], [30, -6]], { seed: 7 });
    const tr = K.oldTruck({ paint: '#3a6a8a', trim: '#2a2a2a' }).group; tr.position.set(9, 0, -9); tr.rotation.y = -0.7; fm.add(tr);
    // the porch light and a scarecrow
    fm.add(ball(0.18, glowMat('#ffe0a0'), 3.0, 2.6, -11.4, 0));
    const sc = new THREE.Group(); sc.position.set(-6, 0, -9); fm.add(sc); sc.add(box(0.08, 2.2, 0.08, '#6a5040', 0, 1.1, 0, 0.004)); sc.add(box(1.4, 0.08, 0.08, '#6a5040', 0, 1.7, 0, 0.004)); sc.add(box(0.6, 0.7, 0.3, '#5a7a9a', 0, 1.5, 0, 0.006)); sc.add(ball(0.22, '#e8cc7a', 0, 2.1, 0)); sc.add(cylM(0.34, 0.34, 0.04, '#d8b860', 0, 2.25, 0, 0.004));
    for (let i = 0; i < 16; i++) { const tr2 = B.bigTree(i + 30, 0.7 + hash(i, 1) * 0.4); const a = -Math.PI * 0.9 + i / 15 * Math.PI * 0.8; tr2.position.set(Math.cos(a) * 40, 0, Math.sin(a) * 40 - 8); fm.add(tr2); }
  }
  let exBin;

  // ================================================================ the office of the head of the studio
  const ex = G.exec;
  const BIN = V(1.55, 0, -1.0);
  {
    ex.add(flat(10, 9, '#2a4a3a', 0, 0.005, 0)); ex.add(flat(4.4, 3.2, '#8a2a2a', 0, 0.01, -0.6));
    const wall = toonMat('#ffffff', { map: P.wallpaperTex('#6a4a2a', '#5a3e22', [5, 2]) });
    ex.add(box(10, 3.8, 0.2, wall, 0, 1.9, -3.6, 0.01)); for (const s of [-1, 1]) ex.add(box(0.2, 3.8, 9, wall, s * 4.4, 1.9, 0, 0.01));
    ex.add(plane(3.8, 1.9, glowMat('#ffffff', { map: tex(512, 256, lotView) }), 0, 2.0, -3.48)); const wf = toonMat('#3a2414');
    ex.add(box(4.0, 0.12, 0.14, wf, 0, 2.98, -3.44, 0.004)); ex.add(box(4.1, 0.14, 0.3, wf, 0, 1.0, -3.4, 0.004)); for (const x of [-1.95, 0, 1.95]) ex.add(box(0.1, 1.95, 0.14, wf, x, 2.0, -3.44, 0.004));
    // the bookcase of trophies, framed pictures, a sofa, a plant
    const bc = new THREE.Group(); bc.position.set(-3.9, 0, -1.4); bc.rotation.y = Math.PI / 2; ex.add(bc); bc.add(box(2.2, 2.6, 0.45, '#4a2a16', 0, 1.3, 0, 0.01));
    for (let r = 0; r < 4; r++) { bc.add(box(2.1, 0.04, 0.42, '#3a2010', 0, 0.35 + r * 0.6, 0.02, 0)); for (let k = 0; k < 4; k++) { if ((k + r) % 3 === 0) { const tp = trophy(); tp.position.set(-0.75 + k * 0.5, 0.37 + r * 0.6, 0.05); bc.add(tp); } else bc.add(box(0.36, 0.3, 0.26, ['#7a2a2a', '#2a4a7a', '#c8a03a', '#3a5a3a'][(k + r) % 4], -0.75 + k * 0.5, 0.52 + r * 0.6, 0.05, 0.003)); } }
    for (const [x, sd2] of [[-2.8, 3], [2.8, 6]]) { ex.add(box(1.0, 1.3, 0.05, '#c8a03a', x, 2.1, -3.47, 0.004)); ex.add(plane(0.86, 1.16, toonMat('#ffffff', { map: tex(128, 192, posterDraw(sd2, '#1a2a4a', '#5a2a2a')) }), x, 2.1, -3.44)); }
    const so = new THREE.Group(); so.position.set(3.4, 0, 0.6); so.rotation.y = -Math.PI / 2; ex.add(so); so.add(box(2.2, 0.45, 0.9, '#5a2a1a', 0, 0.3, 0, 0.008)); so.add(box(2.2, 0.6, 0.2, '#5a2a1a', 0, 0.75, -0.4, 0.008)); for (const s of [-1, 1]) so.add(box(0.2, 0.55, 0.9, '#4a2214', s * 1.05, 0.5, 0, 0.006));
    const pl = new THREE.Group(); pl.position.set(3.5, 0, -2.9); ex.add(pl); pl.add(cylM(0.28, 0.22, 0.5, '#c8a03a', 0, 0.25, 0, 0.006)); for (let i = 0; i < 7; i++) { const lf = outline(mesh(new THREE.SphereGeometry(0.25, 10, 8), toonMat('#3a7a3a')), 0.006); lf.position.set(Math.cos(i * 0.9) * 0.22, 0.8 + (i % 3) * 0.25, Math.sin(i * 0.9) * 0.22); lf.scale.set(0.6, 1.5, 0.6); pl.add(lf); }
    // the big desk; you sit behind it at (0, -2.3) facing +z
    const dk = new THREE.Group(); dk.position.set(0, 0, -1.6); ex.add(dk); dk.add(box(2.6, 0.08, 1.15, '#5a2e16', 0, 0.78, 0, 0.012)); for (const s of [-1, 1]) dk.add(box(0.6, 0.74, 1.05, '#4a2412', s * 0.95, 0.37, 0, 0.01)); dk.add(box(1.3, 0.62, 0.05, '#4a2412', 0, 0.43, 0.5, 0.006));
    const lamp = new THREE.Group(); lamp.position.set(-0.95, 0.82, -0.25); dk.add(lamp); lamp.add(cylM(0.1, 0.12, 0.04, '#c8a03a', 0, 0.02, 0, 0.003)); lamp.add(cylM(0.015, 0.015, 0.36, '#c8a03a', 0, 0.2, 0, 0.002)); const sh = cylM(0.2, 0.2, 0.12, '#2a6a3a', 0, 0.42, 0, 0.004); sh.rotation.z = Math.PI / 2; sh.scale.set(1, 1, 0.5); lamp.add(sh);
    const ph = phoneBase('#1a1a1a'); ph.position.set(0.95, 0.82, -0.2); ph.rotation.y = -0.4; dk.add(ph);
    dk.add(box(0.5, 0.1, 0.1, toonMat('#ffffff', { map: tex(256, 64, signDraw(['PRESIDENTE'], '#c8a03a', '#1a1a1a')) }), 0.55, 0.87, 0.42, 0.004));
    const ch = new THREE.Group(); ch.position.set(0, 0, -2.35); ex.add(ch); ch.add(box(0.75, 0.12, 0.65, '#2a1a12', 0, 0.48, 0, 0.006)); ch.add(rbox(0.8, 1.25, 0.18, 0.08, '#2a1a12', 0, 1.05, -0.32, 0.008)); ch.add(cylM(0.05, 0.05, 0.42, '#2a2a2a', 0, 0.21, 0, 0.004));
    exBin = bin(); exBin.position.copy(BIN); ex.add(exBin);
  }

  // ================================================================ the producer's office: a desk, arcade machines, posters
  const am = G.amblin;
  {
    am.add(flat(9, 8, toonMat('#ffffff', { map: P.parquetTex([3, 3]) }), 0, 0.005, 0)); am.add(flat(3.4, 2.4, '#3a6a9a', 0, 0.01, -0.4));
    const brick = toonMat('#ffffff', { map: tex(256, 256, (c, W, H) => { c.fillStyle = '#b8684a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8d8c8'; c.lineWidth = 3; for (let y = 0; y < H; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = ((y / 24) % 2) * 32; x < W; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 24); c.stroke(); } } }) });
    brick.map.wrapS = brick.map.wrapT = THREE.RepeatWrapping; brick.map.repeat.set(3, 1.5);
    am.add(box(9, 3.6, 0.2, brick, 0, 1.8, -3.2, 0.01)); const wall2 = toonMat('#e8dcc4'); for (const s of [-1, 1]) am.add(box(0.2, 3.6, 8, wall2, s * 4.2, 1.8, 0, 0.01));
    for (const [x, sd2, a, b] of [[-2.4, 7, '#2a0a3a', '#c83a5a'], [-0.8, 8, '#0a2a3a', '#3ac8a8'], [0.8, 9, '#3a1a0a', '#e8a03a'], [2.4, 10, '#0a0e2a', '#5a3ad8']]) { am.add(box(1.0, 1.4, 0.05, '#1a1a1a', x, 2.2, -3.08, 0.004)); am.add(plane(0.9, 1.3, toonMat('#ffffff', { map: tex(128, 192, posterDraw(sd2, a, b)) }), x, 2.2, -3.05)); }
    for (const z of [-2.2, -1.2]) { const ar = arcade(z < -2 ? '#2a3a8a' : '#8a2a3a'); ar.position.set(3.7, 0, z); ar.rotation.y = -Math.PI / 2; am.add(ar); }
    const jb = new THREE.Group(); jb.position.set(-3.6, 0, -2.4); jb.rotation.y = 0.6; am.add(jb); jb.add(rbox(0.9, 1.5, 0.6, 0.2, '#c8622a', 0, 0.75, 0, 0.01)); jb.add(plane(0.6, 0.5, glowMat('#ffd890'), 0, 1.1, 0.31)); for (let i = 0; i < 5; i++) jb.add(plane(0.08, 0.6, glowMat(['#ff4a6a', '#4ad8ff', '#ffd43b', '#6aff8a', '#ff8a3a'][i]), -0.24 + i * 0.12, 0.5, 0.31));
    const so = new THREE.Group(); so.position.set(-3.4, 0, 0.8); so.rotation.y = Math.PI / 2; am.add(so); so.add(box(2.0, 0.45, 0.85, '#3a5a8a', 0, 0.3, 0, 0.008)); so.add(box(2.0, 0.55, 0.2, '#3a5a8a', 0, 0.75, -0.35, 0.008));
    // the desk: the producer sits behind it at (0, -1.95) facing +z
    const dk = new THREE.Group(); dk.position.set(0, 0, -1.2); am.add(dk); dk.add(box(2.0, 0.08, 0.95, '#8a5a34', 0, 0.76, 0, 0.01)); for (const s of [-1, 1]) dk.add(box(0.45, 0.72, 0.9, '#6a4224', s * 0.75, 0.36, 0, 0.01));
    const tw = typewriter('#2a2a30', '#1e1e24'); tw.position.set(0.05, 0.8, -0.02); tw.rotation.y = Math.PI; dk.add(tw); am.userData.tw = tw; tw.userData.page.material = toonMat('#ffffff', { map: replyD.tex, side: THREE.DoubleSide }); tw.userData.page.scale.set(-1.4, 1.4, 1); tw.userData.page.position.y = 0.38;
    dk.add(cylM(0.05, 0.045, 0.11, '#ffd43b', -0.7, 0.86, 0.15, 0.003)); for (let i = 0; i < 4; i++) dk.add(box(0.22, 0.004, 0.3, PAPER, 0.62, 0.805 + i * 0.004, 0.05, 0));
    const ch = new THREE.Group(); ch.position.set(0, 0, -1.95); am.add(ch); ch.add(box(0.6, 0.1, 0.55, '#1a1a1e', 0, 0.48, 0, 0.006)); ch.add(box(0.6, 0.7, 0.1, '#1a1a1e', 0, 0.9, -0.26, 0.006)); ch.add(cylM(0.04, 0.04, 0.42, '#2a2a2a', 0, 0.21, 0, 0.004));
  }

  // ================================================================ the studio lot: the TV stage, the small-town street built for the film, the van
  const lt = G.lot;
  const STAGEDOOR = V(-10, 0, -6), VAN = V(1.5, 0, 3.4), DUMP = V(-4.6, 0, -5.4), ACT = V(4.6, 0, -3.4), FCAM = V(4.2, 0, 0.8), DCHAIR = V(6.0, 0, 1.6);
  const vanMat = toonMat('#e8e0cc');
  {
    lt.add(flat(120, 14, '#4a4a52', 0, 0.005, 1)); lt.add(flat(120, 2.2, '#a8a098', 0, 0.02, -4.9)); lt.add(box(120, 0.15, 0.2, '#c8c0b8', 0, 0.075, -3.8, 0.004));
    for (let i = 0; i < 12; i++) lt.add(box(2, 0.01, 0.15, '#f4f0e8', -30 + i * 5, 0.015, 1.4, 0));
    // the TV stage (left): a huge plain building with a door and its sign
    lt.add(box(16, 10, 14, '#e4dccc', -14, 5, -13, 0.03)); lt.add(box(16.4, 0.5, 14.4, '#c8bca8', -14, 10.1, -13, 0.012));
    lt.add(box(1.6, 2.4, 0.1, '#6a3a2a', STAGEDOOR.x, 1.2, -5.95, 0.006)); lt.add(box(3.6, 0.9, 0.1, toonMat('#ffffff', { map: tex(400, 100, signDraw(['ESTUDIO 7 · TELEVISIÓN'], '#2a3a6a', '#ffffff')) }), STAGEDOOR.x, 3.0, -5.9, 0.006));
    const redL = ball(0.14, glowMat('#ff3a2a'), STAGEDOOR.x + 1.2, 2.6, -5.85, 0.004); lt.add(redL); lt.userData.redL = redL;
    lt.add(box(4, 0.6, 0.1, toonMat('#ffffff', { map: tex(256, 64, signDraw(['7'], '#e4dccc', '#2a3a6a')) }), -14, 8.4, -5.92, 0));
    // the film's street: false fronts of a small town (only the fronts)
    const FRONTS = [['CAFETERÍA', '#e8a0a0', 5.2], ['FARMACIA', '#a0c8e8', 6.4], ['BARBERÍA', '#f0d890', 4.8], ['TIENDA', '#b8e0a8', 5.8], ['HOTEL', '#d8b8e8', 7.2]];
    FRONTS.forEach(([name, col, h], i) => { const x = -1 + i * 4.3, f = new THREE.Group(); f.position.set(x, 0, -6.2); lt.add(f);
      f.add(box(4.1, h, 0.4, col, 0, h / 2, 0, 0.012)); f.add(box(4.3, 0.3, 0.6, '#ffffff', 0, h - 0.15, 0.1, 0.006));
      f.add(box(3.0, 0.6, 0.06, toonMat('#ffffff', { map: tex(300, 60, signDraw([name], '#fbf6e8', '#1a1a1a')) }), 0, 3.1, 0.23, 0.004));
      f.add(plane(1.4, 1.5, toonMat('#3a4a5a'), -0.9, 1.2, 0.21)); f.add(box(0.9, 2.0, 0.06, '#6a4a2a', 0.95, 1.0, 0.22, 0.004));
      const aw = box(3.6, 0.06, 0.9, ['#c8322a', '#2a6aa8', '#3a8a5a'][i % 3], 0, 2.55, 0.6, 0.004); aw.rotation.x = 0.25; f.add(aw);
      for (let k = 0; k < 3; k++) f.add(plane(0.7, 0.9, toonMat('#5a6a7a'), -1.3 + k * 1.3, h - 1.3, 0.21));
      // the scaffolding behind the fronts
      for (const s of [-1, 1]) { const st = box(0.08, h, 0.08, '#8a7a6a', s * 1.8, h / 2, -1.2, 0.004); f.add(st); const br = box(0.06, 0.06, 1.3, '#8a7a6a', s * 1.8, h * 0.6, -0.6, 0.003); br.rotation.x = 0.7; f.add(br); } });
    // sound stages and palms in the background, lamp posts
    for (let i = 0; i < 4; i++) lt.add(box(18, 12, 14, ['#ece4d4', '#e0d8c6'][i % 2], -6 + i * 20, 6, -34, 0.03));
    for (const x of [-22, 12, 24]) { const pm = WR.palm(x | 0, 1.1); pm.position.set(x, 0, -18); lt.add(pm); }
    for (const x of [-6, 9, 22]) { lt.add(cylM(0.07, 0.09, 4.2, '#2a2a30', x, 2.1, -4.2, 0.006)); lt.add(cylM(0.22, 0.12, 0.3, '#2a2a30', x, 4.3, -4.2, 0.006)); lt.add(ball(0.13, glowMat('#ffe8b0'), x, 4.1, -4.2, 0)); }
    const dp = dumpster(); dp.position.copy(DUMP); dp.rotation.y = 0.2; lt.add(dp); lt.userData.dump = dp;
    // the van that takes the new lead from one stage to the other
    const vn = new THREE.Group(); vn.position.copy(VAN); vn.rotation.y = Math.PI / 2; lt.add(vn); lt.userData.van = vn;
    vn.add(rbox(1.9, 1.7, 4.4, 0.18, vanMat, 0, 1.25, 0, 0.012)); vn.add(box(1.92, 0.3, 4.42, '#7a3a2a', 0, 0.75, 0, 0.004));
    vn.add(plane(1.6, 0.6, toonMat('#2a3646'), 0, 1.7, 2.21)); for (const s of [-1, 1]) { const wdw = plane(3.0, 0.55, toonMat('#2a3646', { side: THREE.DoubleSide }), s * 0.96, 1.7, -0.3); wdw.rotation.y = s * Math.PI / 2; vn.add(wdw); }
    for (const s of [-1, 1]) for (const z of [-1.4, 1.4]) { const w = cylM(0.36, 0.36, 0.26, '#1a1a1e', s * 0.86, 0.36, z, 0.008); w.rotation.z = Math.PI / 2; vn.add(w); }
    for (const x of [-0.6, 0.6]) vn.add(plane(0.26, 0.18, glowMat('#fff6d8'), x, 0.95, 2.21));
  }
  // the night shoot: the camera, lamps, a crane, your chair
  const shootRig = new THREE.Group(); lt.add(shootRig);
  const fcam = filmCamera(); fcam.position.copy(FCAM); fcam.rotation.y = Math.PI + 0.05; shootRig.add(fcam);
  const lamps = [[1.2, 0.2, 2.6], [8.2, 0.6, -2.4], [2.6, -1.8, 2.2]].map(([x, z, r]) => { const l = studioLight('#fff2d8'); l.position.set(x, 0, z); l.rotation.y = r; shootRig.add(l); return l; });
  const dchair = directorChair(tex(256, 96, chairDraw('DIRECTOR'))); dchair.position.copy(DCHAIR); dchair.rotation.y = Math.PI + 0.5; shootRig.add(dchair);
  const crane2 = new THREE.Group(); crane2.position.set(9.5, 0, 3.5); shootRig.add(crane2); crane2.add(box(1.4, 0.4, 1.0, '#2a2a30', 0, 0.3, 0, 0.008)); crane2.add(cylM(0.15, 0.2, 2.2, '#3a3a42', 0, 1.5, 0, 0.006));
  const boomArm = new THREE.Group(); boomArm.position.y = 2.6; crane2.add(boomArm); const ba = box(0.2, 0.2, 7, '#3a3a42', 0, 0, -2.5, 0.006); boomArm.add(ba); boomArm.add(box(0.5, 0.5, 0.5, '#2a2a30', 0, -0.3, -6, 0.006)); boomArm.rotation.set(-0.25, 0.9, 0);

  // ================================================================ the screening room
  const sc = G.screen;
  {
    sc.add(flat(9, 11, '#6a1a22', 0, 0.005, 0)); const fab = toonMat('#3a2a30');
    sc.add(box(9, 4.4, 0.2, fab, 0, 2.2, -5.3, 0.01)); sc.add(box(9, 4.4, 0.2, fab, 0, 2.2, 4.4, 0.01)); for (const s of [-1, 1]) sc.add(box(0.2, 4.4, 10, fab, s * 3.6, 2.2, 0, 0.01));
    sc.add(box(5.2, 3.0, 0.08, '#111114', 0, 2.1, -5.15, 0.006));
    for (const s of [-1, 1]) { const cu = box(0.6, 3.6, 0.3, '#8a1a22', s * 2.9, 2.0, -5.0, 0.008); sc.add(cu); }
    sc.add(plane(0.6, 0.4, glowMat('#fff4d0'), 0, 2.9, 4.29)); sc.children.at(-1).rotation.y = Math.PI;
    for (const s of [-1, 1]) for (const z of [-2.5, 1.5]) sc.add(ball(0.1, glowMat('#ffb870'), s * 3.48, 2.6, z, 0));
    // three rows of five seats, each row a step higher
    for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { const x = -2.0 + k * 1.0, z = 0.4 + r * 1.3, y = r * 0.25; if (r) sc.add(box(4.8, y, 1.3, '#5a141c', 0, y / 2, z, 0)); const st = new THREE.Group(); st.position.set(x, y, z); sc.add(st);
      st.add(box(0.7, 0.14, 0.6, '#a82a32', 0, 0.45, 0, 0.005)); st.add(box(0.7, 0.75, 0.12, '#a82a32', 0, 0.85, 0.32, 0.005)); for (const s of [-1, 1]) st.add(box(0.06, 0.55, 0.6, '#3a1a1e', s * 0.38, 0.4, 0, 0.004)); }
  }
  const screenM = plane(4.9, 2.76, glowMat('#ffffff', { map: screenD.tex }), 0, 2.1, -5.1); sc.add(screenM);
  const calP = plane(0.7, 0.88, toonMat('#ffffff', { map: calD.tex }), -3.48, 1.85, -1.4); calP.rotation.y = Math.PI / 2; sc.add(calP);
  const scBeamGeo = new THREE.ConeGeometry(1.0, 9.4, 24, 1, true); scBeamGeo.translate(0, -4.7, 0); scBeamGeo.rotateX(-Math.PI / 2);
  const scBeam = mesh(scBeamGeo, new THREE.MeshBasicMaterial({ color: '#fff4d0', transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), { cast: false });
  scBeam.position.set(0, 2.9, 4.25); scBeam.lookAt(...at('screen', 0, 2.1, -5.1)); scBeam.rotateY(Math.PI); sc.add(scBeam);

  // ================================================================ the TV stage: the living-room set, the cameras, the audience
  const tv = G.tv;
  const APPL = V(0, 4.0, 4.4);
  {
    tv.add(flat(18, 18, '#4a4a54', 0, 0.005, 2)); tv.add(flat(10, 3.4, '#a87a4a', 0, 0.01, -4.4)); tv.add(flat(3.2, 2.2, '#c8a87a', 0, 0.015, -3.8));
    const wp = toonMat('#ffffff', { map: P.wallpaperTex('#e8d8b0', '#d8c498', [5, 2]) });
    tv.add(box(10, 3.6, 0.15, wp, 0, 1.8, -6.1, 0.01)); for (const s of [-1, 1]) { const sf = box(0.15, 3.6, 3.2, wp, s * 5.0, 1.8, -4.5, 0.01); sf.rotation.y = s * 0.35; tv.add(sf); }
    // a window onto a painted garden, the front door, the stairs, the sofa, a lamp, a table
    tv.add(plane(2.0, 1.4, glowMat('#ffffff', { map: tex(256, 180, (c, W, H) => { c.fillStyle = '#8ac8f0'; c.fillRect(0, 0, W, H); c.fillStyle = '#5a9a4a'; c.fillRect(0, H * 0.6, W, H * 0.4); c.fillStyle = '#3a7a3a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(30 + i * 50, H * 0.55, 30, 0, 7); c.fill(); } c.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) c.fillRect(i * 30, H * 0.72, 8, 30); }) }), 1.6, 2.0, -6.0));
    const wf = toonMat('#ffffff'); tv.add(box(2.15, 0.1, 0.1, wf, 1.6, 2.72, -5.98, 0.003)); tv.add(box(2.15, 0.1, 0.12, wf, 1.6, 1.28, -5.98, 0.003)); tv.add(box(0.08, 1.4, 0.1, wf, 1.6, 2.0, -5.97, 0));
    tv.add(box(1.0, 2.2, 0.08, '#7a4a2a', 3.8, 1.1, -5.98, 0.006)); tv.add(ball(0.04, '#d8b84a', 3.45, 1.05, -5.9, 0.002));
    for (let i = 0; i < 7; i++) tv.add(box(1.0, 0.2, 0.32, '#8a5a34', -3.6, 0.1 + i * 0.22, -3.4 - i * 0.32, 0.004)); tv.add(box(0.05, 1.0, 2.4, '#5a3a22', -3.05, 1.2, -4.4, 0.004)); tv.children.at(-1).rotation.x = -0.6;
    const so = new THREE.Group(); so.position.set(0, 0, -4.6); tv.add(so); so.add(box(2.6, 0.45, 0.95, '#3a7a8a', 0, 0.3, 0, 0.008)); so.add(box(2.6, 0.6, 0.25, '#3a7a8a', 0, 0.8, -0.4, 0.008)); for (const s of [-1, 1]) so.add(box(0.25, 0.6, 0.95, '#2e6a78', s * 1.3, 0.45, 0, 0.006));
    tv.add(box(1.2, 0.06, 0.6, '#6a4224', 0, 0.42, -3.4, 0.005)); for (const s of [-1, 1]) tv.add(box(0.06, 0.4, 0.5, '#5a3a20', s * 0.5, 0.2, -3.4, 0.003));
    const lp = new THREE.Group(); lp.position.set(2.0, 0, -5.0); tv.add(lp); lp.add(cylM(0.03, 0.03, 1.5, '#c8a03a', 0, 0.75, 0, 0.003)); lp.add(cylM(0.18, 0.28, 0.36, '#f4e8c8', 0, 1.6, 0, 0.005));
    for (const [x, sd2] of [[-1.4, 11], [-0.4, 12]]) { tv.add(box(0.7, 0.55, 0.04, '#c8a03a', x, 2.3, -6.0, 0.003)); tv.add(plane(0.6, 0.45, toonMat('#ffffff', { map: tex(128, 96, posterDraw(sd2, '#5a8ac8', '#e8c890')) }), x, 2.3, -5.97)); }
    // the lighting grid
    for (const z of [-3, 0, 3]) { tv.add(cylM(0.05, 0.05, 14, '#2a2a30', 0, 5.6, z, 0)); tv.children.at(-1).rotation.z = Math.PI / 2; for (let i = 0; i < 6; i++) { const L = cylM(0.18, 0.15, 0.4, '#2a2a30', -5 + i * 2, 5.3, z, 0.004); L.rotation.x = 0.6; tv.add(L); tv.add(ball(0.12, glowMat('#fff2d0'), -5 + i * 2, 5.15, z + 0.12, 0)); } }
    // the audience on four tiers of benches, facing the set
    for (let r = 0; r < 4; r++) { tv.add(box(12, 0.5 + r * 0.5, 1.2, '#2a2a34', 0, (0.5 + r * 0.5) / 2, 7.0 + r * 1.2, 0.008)); tv.add(box(12, 0.05, 1.2, '#5a2a3a', 0, 0.52 + r * 0.5, 7.0 + r * 1.2, 0.003)); }
    tv.add(box(0.8, 2.2, 0.06, toonMat('#2a2a30'), 0, 4.4, APPL.z - 0.06, 0));
  }
  const applP = plane(1.8, 0.45, glowMat('#ffffff', { map: applD.tex }), APPL.x, APPL.y, APPL.z); tv.add(applP);
  const tvcams = [-3.0, -1.3, 2.9].map((x) => { const c = tvCamera(); c.position.set(x, 0, 1.8); c.rotation.y = Math.PI + x * 0.06; tv.add(c); return c; });
  const monitor = new THREE.Group(); monitor.position.set(4.2, 0, 0.8); monitor.rotation.y = -0.5; tv.add(monitor); monitor.add(box(0.8, 0.7, 0.6, '#3a3a40', 0, 0.35, 0, 0.006)); monitor.add(box(0.75, 0.6, 0.55, '#2a2a30', 0, 1.0, 0, 0.006));
  const monScr = plane(0.62, 0.46, glowMat('#ffffff', { map: monD.tex }), 0, 1.0, 0.28); monitor.add(monScr);
  const TVSEATS = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) TVSEATS.push([-3.6 + k * 2.3 + (r % 2) * 0.9, 7.0 + r * 1.2, 0.5 + r * 0.5]);

  // ================================================================ inside the van at night
  const vn = G.van;
  const VBENCH = V(0, 0, -0.7);
  const cityTex = tex(512, 128, nightCity); cityTex.wrapS = THREE.RepeatWrapping;
  const vanWins = [];
  {
    const shell = mesh(new THREE.BoxGeometry(2.4, 2.3, 4.8), toonMat('#4a4a52', { side: THREE.BackSide }), { cast: false }); shell.position.y = 1.15; vn.add(shell);
    vn.add(flat(2.3, 4.7, '#2a2a30', 0, 0.01, 0));
    for (const s of [-1, 1]) { const tx2 = cityTex.clone(); tx2.needsUpdate = true; tx2.wrapS = THREE.RepeatWrapping; const w = plane(3.6, 0.8, glowMat('#ffffff', { map: tx2 }), s * 1.18, 1.55, 0.1); w.rotation.y = -s * Math.PI / 2; vn.add(w); vanWins.push(tx2); }
    const front = plane(2.0, 0.8, glowMat('#ffffff', { map: tex(256, 100, (c, W, H) => { c.fillStyle = '#0a1028'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2a34'; c.beginPath(); c.moveTo(0, H); c.lineTo(W * 0.45, H * 0.45); c.lineTo(W * 0.55, H * 0.45); c.lineTo(W, H); c.fill(); c.fillStyle = '#ffe8a0'; for (let i = 0; i < 6; i++) c.fillRect(W * 0.48 + i * 3, H * (0.5 + i * 0.08), 2, 6); c.fillStyle = '#ff5a4a'; c.fillRect(W * 0.46, H * 0.48, 6, 3); c.fillRect(W * 0.53, H * 0.48, 6, 3); }) }), 0, 1.6, 2.38); front.rotation.y = Math.PI; vn.add(front);
    // seats: two in front, a bench at the back
    for (const x of [-0.55, 0.55]) { vn.add(box(0.75, 0.12, 0.7, '#6a3a2a', x, 0.55, 1.5, 0.005)); vn.add(box(0.75, 0.9, 0.14, '#6a3a2a', x, 1.05, 1.15, 0.005)); }
    vn.add(box(2.2, 0.14, 0.8, '#6a3a2a', 0, 0.55, VBENCH.z, 0.005)); vn.add(box(2.2, 1.0, 0.16, '#6a3a2a', 0, 1.1, VBENCH.z - 0.45, 0.005));
    const sw = outline(mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 20), toonMat('#1a1a1a')), 0.003); sw.position.set(-0.55, 1.25, 1.95); sw.rotation.x = -0.4; vn.add(sw);
    vn.add(box(2.2, 0.4, 0.4, '#2a2a30', 0, 0.95, 2.2, 0.006));
  }

  // ================================================================ the cinema, summer 1985, at night: the marquee, the queue
  const cn = G.cinema;
  const bulbs = [];
  {
    cn.add(flat(140, 12, '#2a2a32', 0, 0.005, 6)); cn.add(flat(140, 4, '#6a6670', 0, 0.02, -0.5)); cn.add(box(140, 0.18, 0.3, '#8a8690', 0, 0.09, 1.5, 0.004));
    const fac = new THREE.Group(); fac.position.set(0, 0, -2.6); cn.add(fac);
    fac.add(box(15, 10, 1, '#3a2a5a', 0, 5, -0.5, 0.02)); fac.add(box(15.2, 0.4, 1.2, '#ff4a9a', 0, 10.1, -0.5, 0)); fac.children.at(-1).material = glowMat('#ff4a9a');
    fac.add(box(4, 2.6, 0.1, '#1a1018', 0, 1.3, 0.02, 0.008)); for (const sx of [-1, 1]) fac.add(plane(1.6, 2.4, glowMat('#ffe0a0'), sx * 3.2, 1.6, 0.04));
    for (const [sx, sd2] of [[-1, 13], [1, 14]]) { fac.add(box(1.3, 1.9, 0.06, '#1a1a1a', sx * 5.6, 1.8, 0.05, 0.006)); fac.add(plane(1.15, 1.75, glowMat('#ffffff', { map: tex(128, 192, posterDraw(sd2, '#2a0a3a', '#0a3a5a')) }), sx * 5.6, 1.8, 0.09)); }
    const marq = new THREE.Group(); marq.position.set(0, 4.2, 1.0); fac.add(marq);
    marq.add(box(10.4, 2.0, 2.2, '#1a1a24', 0, 0, 0, 0.02)); marq.add(plane(9.8, 1.7, glowMat('#ffffff', { map: tex(1024, 176, marqDraw) }), 0, 0, 1.12));
    for (let i = 0; i < 32; i++) { const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), glowMat('#ffe08a'), { cast: false }); b.position.set(-5.1 + i * 0.329, i % 2 ? 1.1 : -1.1, 1.18); marq.add(b); bulbs.push(b); }
    const vs = new THREE.Group(); vs.position.set(0, 7.6, 0.6); fac.add(vs); vs.add(box(1.3, 3.6, 0.4, '#1a1a24', 0, 0, 0, 0.012));
    vs.add(plane(1.1, 3.3, glowMat('#ffffff', { map: tex(96, 320, (c, W, H) => { c.fillStyle = '#1a1a24'; c.fillRect(0, 0, W, H); 'CINE'.split('').forEach((ch, i) => letter(c, ch, W / 2, 44 + i * 76, 70, '#5af0ff')); }) }), 0, 0, 0.21));
    const tb = F.ticketBooth('$3.50'); tb.position.set(-4.6, 0, -1.3); cn.add(tb);
    for (let i = 0; i < 6; i++) { const h = 7 + hash(i, 1) * 6, left = i < 3, x = left ? -12.5 - i * 8.5 : 12.5 + (i - 3) * 8.5; cn.add(box(8, h, 8, ['#4a4a5a', '#5a4a4a', '#3a4a5a'][i % 3], x, h / 2, -7, 0.02));
      for (let k = 0; k < 8; k++) cn.add(plane(0.9, 1.1, hash(i * 9 + k, 3) > 0.45 ? glowMat('#ffd890') : toonMat('#1a2030'), x - 2.7 + (k % 4) * 1.8, 3 + Math.floor(k / 4) * 2.6, -2.95)); }
    for (const x of [-9, 9.8, 22]) { cn.add(cylM(0.08, 0.1, 4.4, '#2a2a30', x, 2.2, 1.2, 0.006)); cn.add(cylM(0.22, 0.12, 0.3, '#2a2a30', x, 4.5, 1.2, 0.006)); cn.add(ball(0.14, glowMat('#ffe8b0'), x, 4.3, 1.2, 0)); }
    const c1 = B.pickup({ paint: '#c83a3a', roof: '#e8e0d0' }).group; c1.position.set(-8, 0, 7.2); c1.rotation.y = Math.PI / 2; cn.add(c1);
    const c2 = B.pickup({ paint: '#3a3a3a', roof: '#c8c8c8' }).group; c2.position.set(19, 0, 7.2); c2.rotation.y = -Math.PI / 2; cn.add(c2);
  }
  const beams = [-1, 1].map((s) => { const geo = new THREE.ConeGeometry(2.2, 60, 20, 1, true); geo.translate(0, -30, 0); const b = mesh(geo, new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), { cast: false }); b.position.set(s * 6.5, 10.4, -3.4); cn.add(b); return b; });
  const QUEUE = Array.from({ length: 14 }, (_, i) => [2.8 + i * 1.0, 0.25]);

  // ---------------------------------------------------------------- the cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); return c; };
  const zem = mk(PAL.zem, 3), zemO = mk(PAL.zemOld, 5), gale = mk(PAL.gale, 7), steven = mk(PAL.steven, 9), boss = mk(PAL.boss, 11);
  const foxT = mk(PAL.foxTV, 13, 0.94), foxN = mk(PAL.foxNight, 15, 0.94), farmer = mk(PAL.farmer, 17), farmMum = mk(PAL.farmMum, 19);
  const editor = mk(PAL.editor, 21), driver = mk(PAL.driver, 23), floorM = mk(PAL.floor, 25);
  const crew = CREW.map((p, i) => mk(p, 41 + i * 2)), pub = PUB.map((p, i) => mk(p, 61 + i * 2));
  const kids = KIDS.map((p, i) => mk(p, 101 + i * 2, 0.62)), farmKid = kids[2];
  const people = [zem, zemO, gale, steven, boss, foxT, foxN, farmer, farmMum, editor, driver, floorM, ...crew, ...pub, ...kids];
  for (const p of people) { p.root.userData.s0 = p.root.scale.x; p.headMesh.userData.c0 = p.headMesh.material.color.clone(); }

  // ---------------------------------------------------------------- props
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const fr = prop(fridge());
  const car = prop(delorean());
  const saucer = prop(saucerGhost());
  const memoP = prop(plane(0.42, 0.52, toonMat('#ffffff', { map: memoD.tex, side: THREE.DoubleSide })));
  const replyP = prop(plane(0.36, 0.36, toonMat('#ffffff', { map: replyD.tex, side: THREE.DoubleSide })));
  const coverP = prop(new THREE.Group()); { coverP.add(box(0.3, 0.025, 0.4, '#e8dcc0', 0, 0.0125, 0, 0.003)); const cv = plane(0.3, 0.4, toonMat('#ffffff', { map: coverD.tex })); cv.rotation.x = -Math.PI / 2; cv.position.y = 0.026; coverP.add(cv); }
  const pencil = prop(new THREE.Group()); { const b = cylM(0.008, 0.008, 0.17, '#d8322a', 0, 0.085, 0, 0.002); pencil.add(b); pencil.add(cylM(0.008, 0.001, 0.025, '#f0d8b0', 0, -0.012, 0, 0)); }
  const ballP = prop(outline(mesh(new THREE.IcosahedronGeometry(0.075, 1), toonMat(PAPER)), 0.004));
  const cans = ['#d8322a', '#2a6ad8', '#e8c040', '#3ac85a', '#d8322a', '#2a6ad8'].map((c) => prop(filmCan(c)));
  const clapP = prop(clapper(tex(256, 192, clapDraw('ESCENA 1', 'TOMA 1'))));
  const clapN = prop(clapper(tex(256, 192, clapDraw('NOCHE', 'TOMA 3'))));
  const clap08 = prop(clapper(tex(256, 192, clapDraw('INDIANA JONES', '2008'))));
  const cups = [0, 1].map(() => prop((() => { const g = new THREE.Group(); g.add(cylM(0.045, 0.04, 0.11, '#f4f0e8', 0, 0.055, 0, 0.003)); g.add(cylM(0.04, 0.04, 0.004, '#5a3a20', 0, 0.108, 0, 0)); return g; })()));
  const popP = prop((() => { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.22, 16, 1, true), toonMat('#ffffff', { map: tex(64, 32, (c, W, H) => { for (let x = 0; x < W; x += 16) { c.fillStyle = (x / 16) % 2 ? '#ffffff' : '#d8322a'; c.fillRect(x, 0, 16, H); } }), side: THREE.DoubleSide })); b.position.y = 0.11; g.add(outline(b, 0.004)); for (let i = 0; i < 8; i++) g.add(ball(0.035, '#fff6d8', Math.cos(i) * 0.06, 0.23 + (i % 3) * 0.02, Math.sin(i) * 0.06, 0.002)); return g; })());
  const scriptP = prop((() => { const g = new THREE.Group(); g.add(box(0.24, 0.03, 0.32, '#e8dcc0', 0, 0.015, 0, 0.003)); return g; })());
  const lantern = prop((() => { const g = new THREE.Group(); g.add(cylM(0.06, 0.07, 0.04, '#3a3a40', 0, 0, 0, 0.003)); g.add(cylM(0.055, 0.055, 0.14, glowMat('#ffd890'), 0, 0.09, 0, 0.003)); g.add(cylM(0.05, 0.03, 0.05, '#3a3a40', 0, 0.18, 0, 0.003)); return g; })());
  const megaP = prop((() => { const g = new THREE.Group(); const m = cylM(0.11, 0.04, 0.32, '#f4f0e8', 0, 0, 0, 0.004); m.rotation.x = Math.PI / 2; g.add(m); g.add(box(0.03, 0.1, 0.03, '#1a1a1a', 0, -0.06, -0.08, 0)); return g; })());
  const sheetP = prop(sheet);

  // ---------------------------------------------------------------- lighting rigs per set
  const IND = { shadows: false };
  const sets = {
    desert: { group: dt, env: { fog: ['#ecd6b0', 70, 460], hemi: ['#fff4e0', '#c89a5a', 1.0], sun: ['#fff0d0', 2.3, [6, 14, 9]], fill: ['#ffd8a0', 0.6, [-6, 4, 10]], rim: ['#ffffff', 0.6, [-4, 6, -12]], exposure: 1.05, sat: 1.12, warm: 1.08, vig: 0.3, bloom: 0.55 }, apply: daySky('#4a8ad8', '#cfe0f0', '#f8e4c0') },
    desertDusk: { group: dt, env: { fog: ['#e8a878', 60, 380], hemi: ['#ffd0a8', '#6a4a5a', 0.9], sun: ['#ffa860', 2.0, [-3, 3.5, -10]], fill: ['#9ab0ff', 0.5, [5, 4, 10]], rim: ['#ffc890', 1.0, [0, 4, -12]], exposure: 1.06, sat: 1.18, warm: 1.12, vig: 0.4, bloom: 0.8 }, apply: daySky('#2a3a7a', '#e8906a', '#ffd08a') },
    writers: { group: wr, env: { fog: ['#f0dcc0', 14, 40], bg: '#f0dcc0', hemi: ['#fff4e4', '#7a5a40', 1.05], sun: ['#fff0d8', 1.4, [-4, 8, 6]], fill: ['#ffe0c0', 0.6, [5, 3, 6]], rim: ['#ffd890', 0.8, [3, 5, -8]], exposure: 1.06, sat: 1.14, warm: 1.08, vig: 0.38, bloom: 0.6, ...IND }, apply: indoor },
    garage: { group: gr, env: { fog: ['#3a3640', 12, 40], bg: '#3a3640', hemi: ['#ffe8c8', '#4a3e34', 0.9], sun: ['#ffe0b0', 1.3, [1, 8, 5]], fill: ['#9ad8ff', 0.5, [-4, 3, 6]], rim: ['#ffd8a0', 0.8, [2, 5, -8]], exposure: 1.08, sat: 1.1, warm: 1.04, vig: 0.42, bloom: 0.8, ...IND }, apply: indoor },
    garageDim: { group: gr, env: { fog: ['#2a2630', 10, 30], bg: '#2a2630', hemi: ['#c8d0e8', '#2a2420', 0.7], sun: ['#ffe0b0', 0.9, [-2, 8, 5]], fill: ['#9ab0d8', 0.4, [-4, 3, 6]], rim: ['#ffd8a0', 0.9, [2, 5, -8]], exposure: 1.1, sat: 1.0, warm: 1.0, vig: 0.5, bloom: 0.8, ...IND }, apply: indoor },
    junk: { group: jk, env: { fog: ['#e4dcc8', 40, 260], hemi: ['#fff8ec', '#7a6a50', 1.05], sun: ['#fff4e0', 2.2, [8, 14, 8]], fill: ['#d8e8ff', 0.6, [-6, 4, 10]], rim: ['#ffffff', 0.6, [-4, 6, -12]], exposure: 1.05, sat: 1.14, warm: 1.04, vig: 0.3, bloom: 0.5 }, apply: daySky('#4a8ad8', '#b8d8f0', '#f4ecd8') },
    farm: { group: fm, env: { fog: ['#16233f', 18, 110], hemi: ['#8aa0d8', '#16222a', 0.75], sun: ['#c8d8ff', 1.2, [-6, 12, -4]], fill: ['#ffe0a8', 0.5, [0, 3, 10]], rim: ['#bcd0ff', 0.9, [4, 6, -10]], exposure: 1.12, sat: 1.04, warm: 0.92, vig: 0.45, bloom: 1.0 }, apply: nightSky('#060c24', '#16234a', '#2a3a66') },
    exec: { group: ex, env: { fog: ['#f4e4cc', 14, 40], bg: '#f4e4cc', hemi: ['#fff8ec', '#6a5040', 1.05], sun: ['#fff4e0', 1.5, [0, 8, -6]], fill: ['#ffe0c0', 0.6, [5, 3, 6]], rim: ['#ffffff', 0.8, [0, 5, -8]], exposure: 1.06, sat: 1.1, warm: 1.04, vig: 0.38, bloom: 0.55, ...IND }, apply: indoor },
    amblin: { group: am, env: { fog: ['#f4e4cc', 14, 40], bg: '#f4e4cc', hemi: ['#fff4e4', '#7a5a48', 1.05], sun: ['#fff0d8', 1.4, [3, 8, 6]], fill: ['#ffd8c0', 0.6, [-5, 3, 6]], rim: ['#ffc8a0', 0.8, [0, 5, -8]], exposure: 1.06, sat: 1.14, warm: 1.06, vig: 0.38, bloom: 0.7, ...IND }, apply: indoor },
    lotDay: { group: lt, env: { fog: ['#e8eef4', 60, 360], hemi: ['#fffaf0', '#8a8070', 1.05], sun: ['#fff4e0', 2.2, [8, 14, 9]], fill: ['#d8e8ff', 0.6, [-6, 4, 10]], rim: ['#ffffff', 0.6, [-4, 6, -12]], exposure: 1.05, sat: 1.14, warm: 1.04, vig: 0.28, bloom: 0.5 }, apply: daySky('#3a86d8', '#a9d8f0', '#fff0d0') },
    lotNight: { group: lt, env: { fog: ['#121a36', 20, 120], hemi: ['#7a8ac8', '#1a1a24', 0.7], sun: ['#fff0d0', 1.6, [-3, 7, 9]], fill: ['#9ab8ff', 0.4, [6, 4, 6]], rim: ['#cfe0ff', 1.0, [2, 6, -10]], exposure: 1.12, sat: 1.06, warm: 0.96, vig: 0.42, bloom: 1.0 }, apply: nightSky() },
    screen: { group: sc, env: { fog: ['#120c10', 10, 30], bg: '#120c10', hemi: ['#8a7a9a', '#1a1014', 0.55], sun: ['#fff0d0', 0.6, [0, 6, 8]], fill: ['#cfe0ff', 0.7, [0, 2, -8]], rim: ['#ffd8a0', 0.6, [2, 5, 8]], exposure: 1.14, sat: 1.08, warm: 1.0, vig: 0.55, bloom: 0.9, ...IND }, apply: indoor },
    tv: { group: tv, env: { fog: ['#2a2a34', 16, 50], bg: '#2a2a34', hemi: ['#fff8ec', '#4a4048', 1.05], sun: ['#fff8e8', 1.6, [0, 10, 5]], fill: ['#ffe8d0', 0.6, [-5, 3, 6]], rim: ['#cfe0ff', 0.8, [0, 5, -8]], exposure: 1.07, sat: 1.12, warm: 1.02, vig: 0.4, bloom: 0.7, ...IND }, apply: indoor },
    van: { group: vn, env: { fog: ['#0c1020', 6, 20], bg: '#0c1020', hemi: ['#6a7aa8', '#1a1a20', 0.7], sun: ['#ffd8a0', 0.6, [1, 6, 2]], fill: ['#9ab0ff', 0.5, [4, 2, 0]], rim: ['#ffc890', 0.6, [0, 4, -6]], exposure: 1.14, sat: 1.04, warm: 0.98, vig: 0.5, bloom: 0.9, ...IND }, apply: indoor },
    cinema: { group: cn, env: { fog: ['#14102a', 26, 140], hemi: ['#9a8ad8', '#2a1a2a', 0.8], sun: ['#ffd8a0', 1.2, [-4, 8, 8]], fill: ['#ff9ad8', 0.5, [6, 3, 6]], rim: ['#9ae8ff', 0.8, [2, 6, -10]], exposure: 1.1, sat: 1.14, warm: 1.0, vig: 0.38, bloom: 1.1 }, apply: nightSky('#0a0820', '#1e1a4a', '#3a2a5a') },
  };
  sets.junkPOV = { ...sets.junk, env: { ...sets.junk.env, shadows: false } };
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
    if (o.sit) sitDown(c, o.sit, o.flat);
    const blink = o.expr === 'happy' ? 0 : (o.blink ?? blinkAt(t + c.seed * 1.7));
    const look = o.look || [0, 0], mouth = o.expr === 'shock' ? Math.min(0.12, o.mouth || 0) : (o.mouth || 0);
    const key = `${o.expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
    if (c._fk !== key) { c.drawFace({ expr: o.expr || 'neutral', mouth, blink, look }); c._fk = key; }
    return c;
  }
  function sitDown(c, k, flatLegs = false) { c.root.position.y -= 0.14 * k; for (const L of c.legs) { L.pivot.rotation.x = -(flatLegs ? 1.45 : 1.5) * k; L.knee.rotation.x = (flatLegs ? 0.12 : 1.5) * k; } }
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
  // hold something in both hands, in front
  function holdBoth(c, p, o = {}) { const H = headW(c), f = fwd(c.root), r = rightOf(c.root), sc = c.root.scale.x;
    const q = H.clone().addScaledVector(f, (o.f ?? 0.45) * sc).add(V(0, (o.dy ?? -0.6) * sc, 0)); place(p, q, c.root.rotation.y + (o.yaw || 0), { rx: o.rx || 0, rz: o.rz || 0, s: o.s ?? 1 });
    const w = (o.w ?? 0.22) * (o.s ?? 1), gy = o.gy ?? 0; reach(c, -1, q.clone().addScaledVector(r, w).add(V(0, gy, 0))); reach(c, 1, q.clone().addScaledVector(r, -w).add(V(0, gy, 0))); return q; }
  function holdPhone(c, hs, side = -1) { const H = headW(c), f = fwd(c.root), r = rightOf(c.root).multiplyScalar(side < 0 ? 1 : -1), sc = c.root.scale.x;
    const p = H.clone().addScaledVector(r, 0.43 * sc).addScaledVector(f, 0.05 * sc).add(V(0, -0.1 * sc, 0)); place(hs, p, c.root.rotation.y + (side < 0 ? 0 : Math.PI), { rz: 0.25 * (side < 0 ? -1 : 1), s: sc }); reach(c, side, p.clone().addScaledVector(r, 0.04 * sc)); return p; }
  // seat heights: o.y so that the hips rest on a seat whose top is at `top`
  const seatY = (c, top, o = {}) => top - 0.6 * (o.size || c.root.userData.s0 || 1) + 0.14;
  // sitting on the floor (or the sand), legs out in front
  function floorSit(c, t, set, x, z, o = {}) { return guy(c, t, set, x, z, { ...o, y: seatY(c, o.floor || 0) + (o.dy || 0), sit: 1, flat: true }); }
  // a pop of sprites from P (paper scraps, stars, bills...)
  function burst(kind, P, t, t0, n = 10, o = {}) { const a0 = t - t0; if (a0 < 0) return; const life = o.life || 1.1;
    for (let i = 0; i < n; i++) { const a = a0 - (o.stagger || 0) * i; if (a < 0 || a > life) continue; const sp = o.speed || 1.6, k = hash(i, 21) * Math.PI * 2;
      const v = V(Math.cos(k) * (0.4 + hash(i, 22)) * (o.spread ?? 1), 0.6 + hash(i, 23) * 1.2, Math.sin(k) * (0.4 + hash(i, 24)) * (o.spread ?? 1) + (o.toward || 0)).multiplyScalar(sp);
      const p = P.clone().addScaledVector(v, a); p.y -= (o.grav ?? 2.2) * a * a; spr(Array.isArray(kind) ? kind[i % kind.length] : kind, p, (o.size || 0.12) * (0.7 + 0.6 * hash(i, 25)), { rot: a * 6 * (hash(i, 26) - 0.5) + i, op: (o.op ?? 1) * (1 - sstep(life * 0.7, life, a)), col: o.col }); } }
  // falling sprites over an area (money rain)
  function rainOf(kind, C, t, n, o = {}) { const w = o.w || 2.4, h = o.h || 3, sp = o.speed || 0.9;
    for (let i = 0; i < n; i++) { const ph = (t * sp / h + hash(i, 31)) % 1; const p = C.clone().add(V((hash(i, 32) - 0.5) * w + Math.sin(t * 2 + i) * 0.15, h * (1 - ph), (hash(i, 33) - 0.5) * (o.d || w))); spr(kind, p, (o.size || 0.16), { rot: Math.sin(t * 3 + i) * 1.2 }); } }
  // sand streaming on the wind
  function sandWind(C, t, n = 30, o = {}) { for (let i = 0; i < n; i++) { const ph = (t * (o.speed || 0.7) + hash(i, 41)) % 1; const p = C.clone().add(V(-6 + ph * 12, 0.2 + hash(i, 42) * (o.h || 3), (hash(i, 43) - 0.5) * (o.d || 6))); spr('sand', p, (o.size || 0.7) * (0.6 + hash(i, 44)), { op: Math.sin(ph * Math.PI) * (o.op || 0.75), rot: ph * 3 + i }); } }
  // a cam function from local key frames: parts = [{ t1, pos, to, look, lookTo, fov, fovTo, roll, ease }], each part runs until t1
  function cams(set, parts) {
    return (c) => { const t0 = c.t - c.s; let i = parts.findIndex((p) => c.t < p.t1); if (i < 0) i = parts.length - 1; const p = parts[i]; const a = i ? parts[i - 1].t1 : t0, b = p.t1 ?? (t0 + c.dur);
      const u = THREE.MathUtils.clamp((c.t - a) / Math.max(0.01, b - a), 0, 1), k = p.ease === 'lin' ? u : p.ease === 'out' ? 1 - (1 - u) * (1 - u) : smooth(u);
      const S = p.set || set, pos = W3(S, ...p.pos), look = W3(S, ...p.look); if (p.to) pos.lerp(W3(S, ...p.to), k); if (p.lookTo) look.lerp(W3(S, ...p.lookTo), k);
      return { pos, look, fov: lerp(p.fov ?? 40, p.fovTo ?? p.fov ?? 40, k), roll: lerp(p.roll || 0, p.rollTo ?? p.roll ?? 0, k) }; };
  }
  // a camera that frames T (local) from direction yaw (0: from +z) and pitch, at distance d or so that a head of radius R is r px,
  // with T at screen (sx, sy) (0..1 from the top left)
  function aim(T, o = {}) {
    const fov = o.fov ?? 40, th = Math.tan(fov * Math.PI / 360), d = o.d ?? (960 * (o.R ?? 0.42) / ((o.r ?? 220) * th));
    const yaw = o.yaw ?? 0, pit = o.pitch ?? 0.08, X = V(...T);
    const cam = X.clone().add(V(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)).multiplyScalar(d));
    let f = X.clone().sub(cam).normalize(); const right = f.clone().cross(V(0, 1, 0)).normalize();
    const phi = Math.atan(((o.sx ?? 0.5) - 0.5) * 2 * th * 0.5625); f = f.multiplyScalar(Math.cos(phi)).addScaledVector(right, -Math.sin(phi)).normalize();
    const up = right.clone().cross(f).normalize(), theta = Math.atan((0.5 - (o.sy ?? 0.42)) * 2 * th); f = f.multiplyScalar(Math.cos(theta)).addScaledVector(up, -Math.sin(theta)).normalize();
    return { pos: cam.toArray(), look: cam.clone().addScaledVector(f, d).toArray(), fov };
  }
  // a move from one framing to another
  const mv = (T0, o0, T1 = T0, o1 = o0, x = {}) => { const a = aim(T0, o0), b = aim(T1, { ...o0, ...o1 }); return { pos: a.pos, to: b.pos, look: a.look, lookTo: b.look, fov: a.fov, fovTo: b.fov, ...x }; };
  const talkM = (t, k = 1, sp = 9) => k * (0.22 + 0.25 * Math.abs(Math.sin(t * sp)) * Math.abs(Math.sin(t * sp * 0.37 + 1)));

  // ---------------------------------------------------------------- helpers for this story
  const fridgeMode = (f, o = {}) => { f.userData.door.rotation.y = o.door ?? 0; f.userData.glow.material.opacity = o.glow ?? 0; f.userData.coil.visible = o.machine ?? true; f.userData.coil.rotation.y = o.spin || 0; };
  // blue sparks escaping along the door seam (and from the open fridge)
  function seam(f, t, k = 1, n = 6) { const B = f.position, yaw = f.rotation.y, r = V(Math.cos(yaw), 0, -Math.sin(yaw)), fw = V(Math.sin(yaw), 0, Math.cos(yaw));
    for (let i = 0; i < n; i++) { const ph = (t * 3 + hash(i, 7)) % 1; const p = B.clone().addScaledVector(r, -0.4 + hash(i, 8) * 0.06).addScaledVector(fw, 0.44 + ph * 0.15).add(V(0, 0.25 + hash(i, 9) * 1.3, 0)); spr('spark', p, 0.12 * k * (1 - ph), { col: '#9af0ff', add: true, rot: t * 9 + i }); } }
  function glowOut(f, t, k, size = 1) { const B = f.position, yaw = f.rotation.y, fw = V(Math.sin(yaw), 0, Math.cos(yaw)); spr('glow', B.clone().addScaledVector(fw, 0.5).add(V(0, 0.95, 0)), 1.4 * k * size * (1 + 0.08 * Math.sin(t * 31)), { col: '#5ac8ff', add: true, op: 0.4 * k });
    for (let i = 0; i < 8; i++) { const ph = (t * 1.7 + hash(i, 11)) % 1; const p = B.clone().addScaledVector(fw, 0.4 + ph * 1.2).add(V((hash(i, 12) - 0.5) * 0.7, 0.3 + hash(i, 13) * 1.2 + ph * 0.4, 0)); spr('spark', p, 0.14 * k * (1 - ph), { col: '#c8f8ff', add: true, rot: t * 7 + i }); } }
  const blastK = (t, t0, t1, kMax = 1) => kMax * sstep(t0, t1, t);
  function showCloud(t, t0, k) { if (t < t0) return; cloud.visible = true; cloud.userData.setK(k, t); const r = (t - t0) * 30; if (r < 130) { wave.visible = true; wave.scale.setScalar(Math.max(1, r)); wave.material.opacity = 0.6 * (1 - r / 130); } }
  function dustWall(t, t0, n = 26) { const r = (t - t0) * 30; if (r < 2 || r > 110) return; for (let i = 0; i < n; i++) { const a = (hash(i, 51) - 0.5) * 1.4; const p = W3('desert', TOWER.x + Math.sin(a) * r, 0.8 + hash(i, 52) * 3, TOWER.z + Math.cos(a) * r); spr('sand', p, 3 + hash(i, 53) * 3, { op: 0.8, rot: t * 2 + i }); } }
  const walkTo = (t, a, b, P0, P1) => { const u = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1); return { x: lerp(P0[0], P1[0], u), z: lerp(P0[1], P1[1], u), moving: u > 0 && u < 1 }; };

  // ---------------------------------------------------------------- shots
  const shots = {
    // the hook: an old fridge alone in the desert, blue light leaking from the door, then the door bursts open
    hook: { set: 'desert', cap: 0.86, cam: cams('desert', [{ t1: 2.68, ...mv([-0.25, 1.0, 0.36], { d: 1.2, yaw: -0.55, pitch: 0.06, fov: 46, sy: 0.5 }, [0, 0.85, 0], { d: 6.4, yaw: 0.32, pitch: 0.08, sx: 0.62, sy: 0.6 }), ease: 'io' }]),
    act(c) { const t = c.t; place(fr, W3('desert', 0, 0, 0), 0); fridgeMode(fr, { door: 0.025 + 0.02 * Math.sin(t * 27) }); seam(fr, t, 1.2, 8); light(W3('desert', -0.2, 1.0, 0.9), '#7ae0ff', 0.9 + 0.35 * Math.sin(t * 23), 3); c.focus = W3('desert', -0.2, 1.0, 0.4); } },
    hookb: { set: 'desert', cap: 0.9, cam: cams('desert', [{ ...mv([0, 0.9, 0], { d: 3.4, yaw: -0.22, pitch: 0.12, fov: 42, sy: 0.48 }, [0, 0.9, 0], { d: 2.95, yaw: -0.08 }), ease: 'out' }]),
    act(c) { const t = c.t, k = sstep(3.24, 3.46, t), ov = Math.sin(sstep(3.3, 3.95, t) * Math.PI) * 0.3; place(fr, W3('desert', 0, 0, 0), 0);
      fridgeMode(fr, { door: 0.03 + k * 1.7 - ov * k, glow: k * (0.4 + 0.15 * Math.sin(t * 25)), spin: t * 4 });
      if (t < 3.3) seam(fr, t, 1.4, 10); else { glowOut(fr, t, k); light(W3('desert', 0, 1.0, 1.2), '#7ae0ff', 1.8 * k, 5); burst('spark', W3('desert', 0, 1.0, 0.45), t, 3.32, 18, { speed: 2.2, spread: 1.6, toward: 0.8, size: 0.14, grav: 0.8, life: 0.8 }); burst('smoke', W3('desert', 0, 0.6, 0.6), t, 3.36, 8, { speed: 0.9, spread: 1.6, toward: 0.8, size: 0.38, grav: -0.4, life: 0.9, col: '#d8f0ff', op: 0.7 }); }
      if (t > 3.3 && t < 3.6) c.shake = 0.03; c.focus = W3('desert', 0, 1.0, 0.2); } },
    // the bomb: far behind the fridge, the flash, the cloud rising, the shock wave racing across the desert
    hook2: { set: 'desert', cap: 0.88, cam: cams('desert', [{ pos: [0.62, 0.72, 3.0], to: [0.95, 0.85, 4.1], look: [-1.0, 4.0, -60], lookTo: [-1.2, 7.0, -60], fov: 44, fovTo: 48, ease: 'io' }]),
    act(c) { const t = c.t; place(fr, W3('desert', 0, 0, 0), 0); fridgeMode(fr, { door: 1.6, glow: 0.7, spin: t * 4 }); glowOut(fr, t, 0.8, 0.8);
      const T0 = 4.95; if (t > T0) { c.flash = Math.max(0, 1 - (t - T0) / 0.5) * 0.9; showCloud(t, T0, blastK(t, T0, 6.6, 0.62)); dustWall(t, T0); light(W3('desert', 0, 6, -40), '#ffc070', 4 * Math.max(0, 1 - (t - T0) / 1.5), 120, 0.5); }
      if (t > T0 && t < T0 + 0.4) c.shake = 0.02; c.focus = W3('desert', 0, 1, 0); } },
    // three times: the wave hits, sand everywhere, the fridge rocks, its door flapping
    hook3: { set: 'desert', cap: 0.88, cam: cams('desert', [{ ...mv([0, 1.0, 0], { d: 3.6, yaw: 0.3, pitch: -0.12, fov: 50, sy: 0.6 }, [0, 1.0, 0], { d: 3.0, yaw: 0.22 }), ease: 'out' }]),
    act(c) { const t = c.t, a = t - 6.96; place(fr, W3('desert', 0, 0, -Math.min(0.6, a * 0.5)), 0, { rx: -0.12 * Math.sin(a * 13) * Math.exp(-a * 1.2) }); fridgeMode(fr, { door: 1.0 + 0.6 * Math.sin(a * 9), glow: 0.5, spin: t * 6 });
      showCloud(t, 4.95, blastK(t, 4.95, 6.6, 0.62) + 0.06 * sstep(6.6, 8.1, t)); sandWind(W3('desert', 0, 0, 0), t, 40, { speed: 1.6, h: 3, d: 8, size: 1.2, op: 0.85 });
      c.shake = 0.018 * Math.exp(-a * 0.8); c.focus = W3('desert', 0, 1, 0); } },

    // you, 1980: typing, then a grin to camera
    title: { set: 'writers', cap: 0.84, cam: cams('writers', [mv([0, 1.47, -0.6], { r: 150, yaw: 0.48, pitch: 0.1, fov: 36, sy: 0.56 }, [0, 1.47, -0.6], { r: 182, yaw: 0.3 })]),
    act(c) { const t = c.t, up = t > 8.62;
      guy(zem, t, 'writers', 0, -0.75, { y: seatY(zem, 0.54), sit: 1, lean: up ? -0.04 : 0.2, headYaw: up ? 0.38 : 0, headPitch: up ? -0.04 : 0.22, expr: up ? 'happy' : 'neutral', mouth: up ? 0.35 : 0, look: up ? [0.25, 0] : [0, 0.45] });
      for (const s of [-1, 1]) { const hit = up ? 0 : Math.max(0, Math.sin(t * 17 + s * 1.7)); reach(zem, s, W3('writers', -s * 0.12, 0.93 + 0.03 * hit, -0.22)); }
      const n = Math.min(10, Math.floor((t - 8.1) * 7) + 2); pageD.draw(`p${n}`, pageDraw(n, 0, 0)); c.focus = headW(zem); } },
    // 1980 on the calendar; then your friend comes in with two coffees
    write: { set: 'writers', cap: 0.86, cam: cams('writers', [
      { t1: 11.15, ...mv([-0.15, 1.95, -2.38], { d: 1.35, yaw: 0.28, pitch: 0.02, fov: 40, sy: 0.44 }, [-0.15, 1.95, -2.38], { d: 1.05, yaw: 0.12 }) },
      { t1: 12.66, pos: [-2.0, 1.85, 3.5], to: [-1.6, 1.8, 3.1], look: [1.75, 1.3, -0.1], lookTo: [2.0, 1.35, 0.1], fov: 50 }]),
    act(c) { const t = c.t, second = t > 11.15;
      const dr = sstep(11.2, 11.65, t) * 1.25; wr.userData.door.rotation.y = dr;
      const g = walkTo(t, 11.3, 12.15, [3.7, 0.75], [2.25, 0.5]); const cheer = t > 12.05;
      guy(gale, t, 'writers', g.x, g.z, { yaw: -Math.PI / 2 - 0.25, pose: cheer ? 'cheer' : 'hold', walk: g.moving ? 1 : 0, expr: 'happy', mouth: cheer ? 0.55 : 0.3, headYaw: 0.2 });
      if (!cheer) { holdIn(gale, cups[0], -1, { f: 0.4, r: 0.25, dy: -0.55 }); holdIn(gale, cups[1], 1, { f: 0.4, r: 0.25, dy: -0.55 }); }
      else { const H = headW(gale); place(cups[0], H.clone().add(V(0.42, 0.5, 0.1)), 0); place(cups[1], H.clone().add(V(-0.1, 0.55, 0.38)), 0); }
      const turn = sstep(11.6, 12.0, t);
      guy(zem, t, 'writers', 0, -0.75, { y: seatY(zem, 0.54), sit: 1, lean: 0.1, headYaw: -0.95 * turn, headPitch: 0.1 * (1 - turn), expr: turn > 0.5 ? 'happy' : 'neutral', mouth: turn > 0.5 ? 0.45 : 0, pose: turn > 0.6 ? 'wave' : 'idle' });
      if (turn < 0.6) for (const s of [-1, 1]) reach(zem, s, W3('writers', -s * 0.12, 0.93 + 0.03 * Math.max(0, Math.sin(t * 17 + s)), -0.22));
      const n = 10; pageD.draw(`p${n}`, pageDraw(n, 0, 0));
      if (!second) { const pop = 1 + 0.08 * Math.max(0, 1 - Math.abs(t - 9.95) / 0.2); c.focus = W3('writers', -0.15, 1.95, -2.38); wr.userData.cal && wr.userData.cal.scale.setScalar(pop); }
      else c.focus = headW(gale); } },
    // the story of a boy who travels to the past: the doodle on the page, then the clock runs backwards
    write2: { set: 'writers', cap: 0.86, cam: cams('writers', [
      { t1: 14.3, pos: [0.2, 1.38, 1.0], to: [0.12, 1.32, 0.8], look: [0.05, 1.18, 0.11], lookTo: [0.05, 1.18, 0.11], fov: 38 },
      { t1: 15.66, pos: [0.5, 1.02, 1.55], to: [0.45, 0.95, 1.35], look: [0.7, 1.95, -1.6], lookTo: [0.75, 2.05, -1.7], fov: 52 }]),
    act(c) { const t = c.t, first = t < 14.3, spin = t > 14.86;
      guy(gale, t, 'writers', 1.15, -0.1, { y: seatY(gale, 0.52), sit: 1, yaw: -1.2, expr: first ? 'happy' : (spin ? 'shock' : 'happy'), mouth: 0.2, headPitch: first ? 0.1 : -0.45, headYaw: first ? 0 : 0.6 });
      holdIn(gale, cups[0], 1, { f: 0.35, r: 0.25, dy: -0.6 });
      guy(zem, t, 'writers', 0, -0.75, { y: seatY(zem, 0.54), sit: 1, lean: first ? 0.2 : -0.1, headPitch: first ? 0.25 : -0.55, headYaw: first ? 0 : 0.35, expr: first ? 'neutral' : (spin ? 'shock' : 'happy'), mouth: first ? 0 : 0.3 });
      if (first || t < 14.6) for (const s of [-1, 1]) reach(zem, s, W3('writers', -s * 0.12, 0.93 + 0.03 * Math.max(0, Math.sin(t * 17 + s * 1.7)), -0.22));
      const n = Math.min(14, 10 + Math.floor((t - 12.66) * 3)); pageD.draw(`q${n}|${(sstep(13.7, 14.05, t) * 10) | 0}|${(sstep(14.7, 15.0, t) * 10) | 0}`, pageDraw(n, sstep(13.7, 14.05, t), sstep(14.7, 15.0, t)));
      const m = wclock.userData.m, h = wclock.userData.h; const back = spin ? (t - 14.86) * (8 + (t - 14.86) * 30) : 0; m.rotation.z = -1.2 - t * 0.05 + back; h.rotation.z = -2.4 + back / 12;
      if (spin) { for (let i = 0; i < 8; i++) { const a = -t * 9 + i * Math.PI / 4; spr('spark', CLOCKW.clone().add(O.writers).add(V(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.1)), 0.1, { col: '#9af0ff', add: true }); } light(CLOCKW.clone().add(O.writers).add(V(0, 0, 0.5)), '#9ae8ff', 2.5, 4); if (t < 15.0) c.shake = 0.008; }
      c.focus = first ? W3('writers', 0.05, 1.18, 0.12) : CLOCKW.clone().add(O.writers); } },

    // the time machine in the script: an old fridge in a garage, wired up; you open it and it glows
    fridge: { set: 'garage', cap: 0.86, cam: cams('garage', [mv([-0.3, 1.15, -0.7], { d: 4.6, yaw: 0.78, pitch: 0.1, fov: 40, sy: 0.47 }, [-0.25, 1.15, -0.7], { d: 3.7, yaw: 0.22 })]),
    act(c) { const t = c.t, op = sstep(17.2, 17.6, t); place(fr, W3('garage', 0, 0, -0.9), 0); fridgeMode(fr, { door: op * 1.55, glow: op * 0.7, spin: t * 3 });
      const H = W3('garage', 0, 0, -0.9).add(V(-0.31 + 0.78 * (1 - Math.cos(Math.min(op * 1.55, 0.7))) * 0, 1.0, 0.46));
      const ang = Math.min(op * 1.55, 0.75), hinge = W3('garage', 0.39, 1.0, -0.55), handle = hinge.clone().add(V(-0.7 * Math.cos(ang), 0, 0.7 * Math.sin(ang) + 0.05)); void H;
      const grab = t > 17.05 && t < 17.75;
      guy(zem, t, 'garage', -0.95, -0.2, { yaw: grab ? 1.25 : 0.55, pose: grab ? 'idle' : 'open', expr: 'happy', mouth: grab ? 0.25 : 0.4, headYaw: grab ? 0 : 0.35, lean: grab ? 0.1 : -0.05 });
      if (grab) reach(zem, 1, handle);
      seam(fr, t, op > 0.05 ? 0 : 0.8, 5); if (op > 0.05) { glowOut(fr, t, op, 0.7); light(W3('garage', 0, 1.1, -0.2), '#7ae0ff', 3 * op, 6); }
      burst('smoke', W3('garage', -0.3, 1.2, -0.45), t, 17.62, 6, { speed: 0.4, spread: 0.6, size: 0.3, grav: -0.2, life: 1.0 });
      c.focus = W3('garage', -0.4, 1.1, -0.6); } },
    // the bomb: the fridge at the foot of the tower; the camera flies up and back; the flash; the cloud
    blast: { set: 'desert', cap: 0.86, cam: cams('desert', [
      { t1: 19.62, pos: [7.5, 2.0, -50.5], to: [22, 14, -24], look: [2.5, 1.2, -57.5], lookTo: [1.5, 7, -58], fov: 44, ease: 'io' },
      { t1: 21.03, pos: [22, 14, -24], to: [27, 18, -16], look: [1.5, 7, -58], lookTo: [0, 24, -60], fov: 44, fovTo: 50, ease: 'out' }]),
    act(c) { const t = c.t, T0 = 19.72, P = W3('desert', 2.5, 0, -57.5);
      if (t < T0 + 0.1) { place(fr, P, -0.6); fridgeMode(fr, { door: 0, glow: 0 }); seam(fr, t, 2.2, 8); spr('glow', P.clone().add(V(0, 0.9, 0)), 2.5 + 0.5 * Math.sin(t * 20), { col: '#7ad8ff', add: true, op: 0.6 }); }
      if (t > T0) { c.flash = Math.max(0, 1 - (t - T0) / 0.45); showCloud(t, T0, blastK(t, T0, 21.4, 0.8)); dustWall(t, T0, 30); if (t < T0 + 0.5) c.shake = 0.03 * (1 - (t - T0) / 0.5); }
      c.focus = P; } },

    // the danger: two children in a junkyard find an old fridge and open it
    kids: { set: 'junk', cap: 0.86, cam: cams('junk', [{ pos: [4.6, 1.25, 3.7], to: [3.2, 1.1, 3.3], look: [0.1, 0.85, -0.3], lookTo: [-0.45, 0.9, -0.6], fov: 48, ease: 'io' }]),
    act(c) { const t = c.t, op = sstep(22.25, 22.75, t); place(fr, W3('junk', 0, 0, -1.0), 0); fridgeMode(fr, { door: op * 1.45, machine: false });
      const a = walkTo(t, 21.0, 22.05, [1.6, 2.4], [-0.32, -0.12]), b = walkTo(t, 21.2, 22.3, [2.6, 2.9], [-0.95, 0.45]);
      const kA = kids[0], kB = kids[1], pointing = t > 21.35 && t < 22.0, grab = t > 22.05;
      guy(kA, t, 'junk', a.x, a.z, { face: [0, -1.0], walk: a.moving ? 1 : 0, pose: pointing ? 'point' : 'idle', expr: 'happy', mouth: 0.4 + (pointing ? talkM(t, 0.6) : 0), lean: grab ? 0.15 : 0 });
      if (grab) { const ang = Math.min(op * 1.45, 0.8), hinge = W3('junk', 0.39, 0.62, -0.65); reach(kA, 1, hinge.clone().add(V(-0.7 * Math.cos(ang), 0, 0.7 * Math.sin(ang) + 0.05))); }
      guy(kB, t, 'junk', b.x, b.z, { face: [0, -1.0], walk: b.moving ? 1 : 0, pose: t > 22.45 ? 'cheer' : 'idle', expr: 'happy', mouth: t > 22.45 ? 0.6 : 0.25 });
      c.focus = headW(kA); } },
    // seen from inside the fridge: the child's face looking in; the door swings shut, the light narrows
    kids2: { set: 'junkPOV', cap: 0.88, hand: 0.004, cam: cams('junk', [{ pos: [0.0, 0.8, -1.2], to: [0.0, 0.8, -1.22], look: [0.04, 0.88, 0.2], lookTo: [0.05, 0.9, 0.2], fov: 72, fovTo: 68 }]),
    act(c) { const t = c.t, cl = sstep(23.6, 25.6, t); place(fr, W3('junk', 0, 0, -1.0), 0); fridgeMode(fr, { door: 1.45 - cl * 0.95, machine: false });
      const kA = kids[0], back = sstep(23.7, 25.0, t), sh = t > 24.4;
      guy(kA, t, 'junk', 0.04, -0.22 + back * 0.42, { yaw: Math.PI, lean: 0.38 - back * 0.25, headPitch: 0.12, expr: sh ? 'shock' : 'happy', mouth: sh ? 0.1 : 0.35, look: [0, -0.1] });
      reach(kA, -1, W3('junk', -0.3, 0.75, -0.62)); light(W3('junk', 0.1, 1.2, 0.3), '#fff0d8', 1.6 * (1 - cl * 0.6), 4);
      if (sh) { spr('sweat', headW(kA).add(V(0.18, 0.2, 0)), 0.07); } c.focus = headW(kA); } },

    // the fridge becomes a car: a puff of smoke in the garage, and a DeLorean
    car: { set: 'garage', cap: 0.86, cam: cams('garage', [mv([-0.3, 0.95, -0.6], { d: 6.2, yaw: 0.45, pitch: 0.14, fov: 44, sy: 0.52 }, [-0.2, 0.95, -0.6], { d: 5.5, yaw: 0.3 })]),
    act(c) { const t = c.t, T = 26.7, pop = t > T + 0.06;
      if (!pop) { place(fr, W3('garage', 0, 0, -0.9), 0, { s: 1 - 0.3 * sstep(T - 0.25, T + 0.05, t) }); fridgeMode(fr, { door: 0, glow: 0 }); seam(fr, t, 1, 6); }
      else { const u = sstep(T + 0.06, T + 0.5, t), s = u < 1 ? 0.25 + 0.85 * u - 0.1 * Math.sin(u * Math.PI) : 1; const cs = Math.min(1.06, s + 0.06 * Math.sin(sstep(T + 0.4, T + 0.9, t) * Math.PI)); place(car, W3('garage', 0, 0, -0.6), 0, { s: cs }); setDoors(car, 0); for (const l of car.userData.lights) l.visible = t > 27.24; }
      burst('smoke', W3('garage', 0, 0.9, -0.6), t, T, 22, { speed: 1.8, spread: 2.2, size: 0.9, grav: -0.3, life: 1.0 }); burst('star', W3('garage', 0, 1.0, -0.6), t, T + 0.05, 14, { speed: 2.4, spread: 2, size: 0.16, grav: 0.6, life: 0.9 });
      if (t > T && t < T + 0.25) { c.flash = 0.35 * (1 - (t - T) / 0.25); c.shake = 0.015; }
      if (t > 27.24) light(W3('garage', 0, 0.6, 2.2), '#fff4d8', 2.5, 7);
      const sh = t > T && t < 27.3;
      guy(zem, t, 'garage', -1.7, 0.75, { face: [0, -0.6], pose: sh ? 'flail' : t > 27.3 ? 'cheer' : 'open', flail: sh ? 1 : 0, expr: sh ? 'shock' : 'happy', mouth: sh ? 0.1 : 0.45, lean: sh ? -0.2 : 0 });
      c.focus = W3('garage', 0, 0.9, -0.6); } },
    // its gull-wing doors rise, seen from low along the steel
    car2: { set: 'garage', cap: 0.86, cam: cams('garage', [{ ...mv([0, 0.8, -0.6], { d: 6.6, yaw: 0.46, pitch: 0.16, fov: 48, sy: 0.55 }, [0, 0.9, -0.6], { d: 5.7, yaw: 0.26, pitch: 0.1 }), ease: 'io' }]),
    act(c) { const t = c.t; place(car, W3('garage', 0, 0, -0.6), 0); setDoors(car, sstep(27.95, 28.65, t)); spr('spark', W3('garage', 0.95, 1.0 + 0.1 * Math.sin(t), 1.0 - (t - 27.9) * 2), 0.18 * Math.max(0, Math.sin((t - 27.9) * 3)), { col: '#ffffff', add: true }); light(W3('garage', 1.8, 1.4, 0.8), '#cfe8ff', 1.5, 5); for (const l of car.userData.lights) l.visible = true; light(W3('garage', 0, 0.6, 2.2), '#fff4d8', 2.0, 7);
      guy(zem, t, 'garage', -2.0, 0.9, { face: [0, -0.6], pose: 'cheer', expr: 'happy', mouth: 0.5, headYaw: -0.3 }); c.focus = W3('garage', 0, 0.9, -0.6); } },
    // 1955: the car on the farm track at night, doors up, headlights on the family
    farm: { set: 'farm', cap: 0.86, cam: cams('farm', [{ pos: [4.6, 2.7, 5.0], to: [3.6, 2.3, 3.9], look: [-0.2, 1.0, -3.6], lookTo: [-0.1, 1.1, -4.2], fov: 46, ease: 'io' }]),
    act(c) { const t = c.t; place(car, W3('farm', 0, 0, 0), Math.PI); setDoors(car, 1); farmFamily(c, t, 31.0); fogAround(t);
      light(W3('farm', 0, 0.8, -3.0), '#fff0d0', 3.5, 14); light(W3('farm', 0, 2.0, 2.5), '#ffd8a0', 0.8, 6); c.focus = W3('farm', 0, 1.4, -6.6); } },
    // what they see: a flying saucer
    farm2: { set: 'farm', cap: 0.86, cam: cams('farm', [{ pos: [-0.3, 2.75, -9.6], to: [-0.2, 2.5, -9.0], look: [0, 1.0, 0], lookTo: [0, 1.15, 0], fov: 42, ease: 'io' }]),
    act(c) { const t = c.t; place(car, W3('farm', 0, 0, 0), Math.PI); setDoors(car, 1); farmFamily(c, t, 32.6, true); fogAround(t);
      const u = sstep(32.7, 33.15, t); if (u > 0) { place(saucer, W3('farm', 0, 1.25, 0), t * 0.8, { s: 0.6 + 0.45 * u }); saucer.userData.mat.opacity = 0.32 * u; saucer.userData.lts.forEach((l, i) => { l.material.opacity = u * (0.5 + 0.5 * Math.sin(t * 9 + i)); }); }
      for (const x of [-0.5, 0.5]) spr('glow', W3('farm', x, 0.5, -2.2), 1.6 + 0.1 * Math.sin(t * 7), { col: '#fff4d0', add: true, op: 0.85 });
      light(W3('farm', 0, 0.8, -3.0), '#fff0d0', 3.5, 14); c.focus = W3('farm', 0, 1.2, 0); } },

    // the second scare: the head of the studio reads your script and crosses out the title
    boss: { set: 'exec', cap: 0.86, cam: cams('exec', [
      { t1: 36.4, pos: [2.8, 2.45, 3.4], to: [1.25, 1.9, 0.9], look: [0, 1.2, -2.0], lookTo: [0, 1.35, -2.2], fov: 44, ease: 'io' },
      { t1: 37.82, ...mv([0.05, 0.84, -1.62], { d: 0.98, yaw: 0.18, pitch: 1.05, fov: 40, sy: 0.46 }, [0.05, 0.84, -1.62], { d: 0.86, yaw: 0.1 }) }]),
    act(c) { const t = c.t, second = t > 36.4, ang = t > 35.45;
      bossSit(t, { lean: second ? 0.32 : 0.12, expr: ang ? 'angry' : 'neutral', mouth: ang ? 0.08 : 0, headPitch: second ? 0.5 : 0.3 });
      if (!second) { holdBoth(boss, coverP, { f: 0.5, dy: -0.66, rx: -1.0, w: 0.17 }); coverD.draw('c0', coverDraw(0)); if (t > 36.6) spr('anger', headW(boss).add(V(0.26, 0.26, 0.1)), 0.13); }
      else { const P = W3('exec', 0.05, 0.84, -1.62); place(coverP, P, 0); const k = sstep(36.85, 37.55, t); coverD.draw(`c${(k * 40) | 0}`, coverDraw(k));
        const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1), u = b > 0 ? 0.844 - 0.688 * b : 0.156 + 0.688 * a, v = b > 0 ? 0.22 + 0.28 * b : 0.22 + 0.28 * a;
        const tip = P.clone().add(V(-0.15 + u * 0.3, 0.03, -0.2 + v * 0.4)); place(pencil, tip, 0, { rx: -0.5, rz: -0.3 }); reach(boss, -1, tip.clone().add(V(0.02, 0.12, -0.06))); }
      c.focus = second ? W3('exec', 0.05, 0.85, -1.62) : headW(boss); } },
    // he demands a new one
    memo: { set: 'exec', cap: 0.86, cam: cams('exec', [mv([0, 1.55, -2.25], { r: 250, yaw: 0.32, pitch: -0.26, fov: 46, sy: 0.42 }, [0, 1.55, -2.25], { r: 285, yaw: 0.2 })]),
    act(c) { const t = c.t, up = sstep(37.82, 38.05, t), slam = t > 37.95 && t < 38.25;
      guy(boss, t, 'exec', 0, -2.3 + 0.05 * up, { y: seatY(boss, 0.54) * (1 - up), sit: 1 - up, pose: t > 38.25 ? 'point' : 'idle', expr: 'angry', mouth: talkM(t, 1.3, 11), lean: slam ? 0.35 : 0.08 });
      if (slam) { reach(boss, -1, W3('exec', 0.25, 0.86, -1.75)); reach(boss, 1, W3('exec', -0.25, 0.86, -1.75)); if (t < 38.05) c.shake = 0.03; }
      spr('anger', headW(boss).add(V(0.3, 0.3, 0.12)), 0.15 * (1 + 0.2 * Math.sin(t * 14))); c.focus = headW(boss); } },
    // the memo: «El astronauta de Plutón»
    memo2: { set: 'exec', cap: 0.9, cam: cams('exec', [mv([0.35, 0.84, -1.5], { d: 0.88, yaw: 0.06, pitch: 1.22, fov: 40, sy: 0.47 }, [0.35, 0.84, -1.5], { d: 0.74, yaw: -0.06 })]),
    act(c) { const t = c.t, n = sstep(39.45, 39.8, t); place(memoP, W3('exec', 0.35, 0.835, -1.5), 0, { rx: -Math.PI / 2 }); memoD.draw(`m${(n * 10) | 0}`, memoDraw(n));
      bossSit(t, { lean: 0.2, expr: 'happy', mouth: 0.3 }); reach(boss, -1, W3('exec', 0.45 + 0.03 * Math.sin(t * 10), 0.87, -1.6));
      if (t > 40.3) for (let i = 0; i < 3; i++) spr('star', W3('exec', 0.2 + i * 0.12, 0.9 + 0.03 * Math.sin(t * 6 + i), -1.68), 0.05, { rot: t * 3 + i });
      c.focus = W3('exec', 0.35, 0.84, -1.5); } },

    // the producer reads the memo, smiles, and starts typing
    reply: { set: 'amblin', cap: 0.86, cam: cams('amblin', [mv([-0.2, 1.4, -1.7], { d: 3.6, yaw: 0.85, pitch: 0.22, fov: 40, sy: 0.46 }, [-0.1, 1.42, -1.8], { d: 3.1, yaw: 0.62, pitch: 0.18 })]),
    act(c) { const t = c.t, reading = t < 42.0, smirk = t > 41.9;
      guy(steven, t, 'amblin', 0, -1.95, { y: seatY(steven, 0.53), sit: 1, lean: reading ? 0.05 : 0.2, headPitch: reading ? 0.25 : 0.15, expr: smirk ? 'smirk' : 'neutral', mouth: smirk ? 0.2 : 0, look: reading ? [0, 0.4] : [0.3, 0.1] });
      if (reading) holdBoth(steven, memoP, { f: 0.5, dy: -0.55, rx: -0.7, w: 0.2 }); else { place(memoP, W3('amblin', 0.6, 0.82, -1.0), 0.3, { rx: -Math.PI / 2 }); for (const s of [-1, 1]) reach(steven, s, W3('amblin', -s * 0.12, 0.93 + 0.03 * Math.max(0, Math.sin(t * 15 + s)), -1.42)); }
      memoD.draw('m10', memoDraw(1)); replyD.draw('r0', replyDraw(0));
      guy(zem, t, 'amblin', -0.95, -1.0, { face: [0, -1.95], expr: smirk ? 'happy' : 'sad', mouth: smirk ? 0.3 : 0.05, pose: 'hips', headPitch: 0.1 });
      arcadeBlink(t); c.focus = headW(steven); } },
    // «Thank you for your very funny memo…»: the page, then the two of you laughing
    reply2: { set: 'amblin', cap: 0.86, cam: cams('amblin', [
      { t1: 46.05, pos: [0.2, 1.38, -0.2], to: [0.12, 1.32, -0.38], look: [0.05, 1.18, -1.09], lookTo: [0.05, 1.18, -1.09], fov: 38 },
      { t1: 47.7, ...mv([-0.4, 1.45, -1.55], { d: 2.7, yaw: 0.06, pitch: 0.06, fov: 44, sy: 0.5 }, [-0.4, 1.45, -1.55], { d: 2.4, yaw: -0.04 }) }]),
    act(c) { const t = c.t, first = t < 46.05, n = Math.floor(Math.max(0, t - 44.0) * 32);
      replyD.draw(`r${Math.min(n, 99)}`, replyDraw(n)); place(memoP, W3('amblin', 0.6, 0.82, -1.0), 0.3, { rx: -Math.PI / 2 }); memoD.draw('m10', memoDraw(1));
      if (first) { guy(steven, t, 'amblin', 0, -1.95, { y: seatY(steven, 0.53), sit: 1, lean: 0.2, headPitch: 0.2, expr: 'smirk', mouth: 0.2 }); for (const s of [-1, 1]) reach(steven, s, W3('amblin', -s * 0.12, 0.93 + 0.03 * Math.max(0, Math.sin(t * 18 + s * 1.7)), -1.42)); guy(zem, t, 'amblin', -0.95, -1.0, { face: [0, -1.95], expr: 'happy', mouth: 0.3 }); }
      else { const j = Math.sin(t * 22) * 0.04;
        guy(steven, t, 'amblin', 0, -1.95, { y: seatY(steven, 0.53) + j * 0.5, sit: 1, lean: -0.25, headPitch: -0.3 + j, pose: 'hold', expr: 'happy', mouth: 0.75 + j * 3 });
        guy(zem, t, 'amblin', -0.95, -1.0, { face: [0, -1.95], lean: 0.35 + j, headPitch: -0.2, pose: 'hold', expr: 'happy', mouth: 0.8 + j * 3 });
        for (const p of [steven, zem]) { const H = headW(p); spr('drop', H.clone().add(V(0.24, 0.05 + ((t * 2) % 1) * -0.2, 0.2)), 0.05, { col: '#9ad8ff' }); }
        c.shake = 0.006; }
      arcadeBlink(t); c.focus = first ? W3('amblin', 0.05, 1.17, -1.07) : headW(steven); } },
    // the boss reads it and turns red
    blush: { set: 'exec', cap: 0.86, cam: cams('exec', [mv([0, 1.47, -2.2], { r: 230, yaw: -0.22, pitch: 0.05, fov: 38, sy: 0.42 }, [0, 1.47, -2.2], { r: 285, yaw: -0.12 })]),
    act(c) { const t = c.t, red = sstep(48.2, 49.4, t); replyD.draw('r99', replyDraw(99));
      bossSit(t, { lean: 0.12, expr: t < 48.2 ? 'shock' : 'happy', mouth: t < 48.2 ? 0.1 : 0.12 + 0.05 * Math.sin(t * 9), look: [0.35 * Math.sin(t * 3), 0.1], headPitch: 0.18 });
      holdBoth(boss, replyP, { f: 0.5, dy: -0.62, rx: -0.55, w: 0.19, s: 1 }); boss.headMesh.material.color.copy(boss.headMesh.userData.c0).lerp(new THREE.Color('#ff7a72'), red * 0.75);
      if (t > 48.6) for (let i = 0; i < 2; i++) { const ph = ((t - 48.6) * 1.3 + i * 0.5) % 1; spr('sweat', headW(boss).add(V(i ? -0.3 : 0.3, 0.2 - ph * 0.3, 0.1)), 0.08 * (1 - ph * 0.5)); }
      c.focus = headW(boss); } },
    // …crumples his memo, throws it in the bin and whistles
    blush2: { set: 'exec', cap: 0.86, cam: cams('exec', [{ pos: [2.65, 0.55, 0.45], to: [2.45, 0.5, 0.15], look: [0.85, 0.95, -1.6], lookTo: [1.15, 0.75, -1.3], fov: 46, ease: 'io' }]),
    act(c) { const t = c.t, thrown = t > 50.62, inBin = t > 51.04; boss.headMesh.material.color.copy(boss.headMesh.userData.c0).lerp(new THREE.Color('#ff7a72'), 0.55);
      bossSit(t, { lean: 0.1, expr: inBin ? 'happy' : 'smirk', mouth: inBin ? 0.15 : 0.1, headYaw: inBin ? -0.5 : 0.3, headPitch: inBin ? -0.3 : 0.1, pose: thrown && !inBin ? 'point' : 'idle' });
      if (t < 50.5) { const k = sstep(50.22, 50.5, t); holdBoth(boss, replyP, { f: 0.5, dy: -0.62, rx: -0.55, w: 0.19 * (1 - k * 0.8), s: 1 - k * 0.75 }); }
      else if (!thrown) holdIn(boss, ballP, 1, { f: 0.45, r: 0.3, dy: -0.4 });
      else { const u = Math.min(1, (t - 50.62) / 0.42), A = W3('exec', 0.45, 1.25, -1.95), Bn = BIN.clone().add(O.exec).add(V(0, inBin ? 0.15 : 0.4, 0)); const p = A.clone().lerp(Bn, u); p.y += Math.sin(u * Math.PI) * 0.55; place(ballP, p, 0, { rx: t * 9 }); }
      if (inBin) { burst('star', BIN.clone().add(O.exec).add(V(0, 0.4, 0)), t, 51.04, 6, { speed: 0.8, size: 0.06, grav: 0.4, life: 0.6 }); for (let i = 0; i < 2; i++) { const ph = ((t - 51.0) * 1.2 + i * 0.5) % 1; spr('note', headW(boss).add(V(0.25 + ph * 0.3, 0.2 + ph * 0.4, 0.1)), 0.1 * (1 - ph)); } }
      exBin.rotation.z = inBin ? 0.15 * Math.sin((t - 51.04) * 30) * Math.exp(-(t - 51.04) * 5) : 0;
      c.focus = thrown ? BIN.clone().add(O.exec).add(V(0, 0.5, 0)) : headW(boss); } },

    // the third scare: the night shoot on the studio lot, seen from a crane coming down
    shoot: { set: 'lotNight', cap: 0.86, cam: cams('lot', [{ pos: [11.5, 9.5, 10.5], to: [7.8, 2.6, 6.6], look: [4.0, 0.6, -2.4], lookTo: [4.6, 1.35, -2.8], fov: 46, ease: 'io' }]),
    act(c) { const t = c.t; nightRig(t);
      const w = walkTo(t, 51.7, 53.7, [7.5, 0.4], [3.0, 0.1]);
      guy(crew[0], t, 'lot', FCAM.x + 0.1, FCAM.z + 0.6, { yaw: Math.PI, pose: 'hold', headPitch: 0.15, lean: 0.2 }); reach(crew[0], -1, W3('lot', FCAM.x + 0.15, 1.45, FCAM.z + 0.2));
      guy(crew[1], t, 'lot', 2.2, -1.3, { face: [1.2, 0.2], pose: 'aim', expr: 'neutral' });
      guy(crew[2], t, 'lot', w.x, w.z, { yaw: -Math.PI / 2, walk: 1, pose: 'hold', expr: 'tired' });
      guy(zem, t, 'lot', DCHAIR.x, DCHAIR.z, { face: [ACT.x, ACT.z], y: seatY(zem, 0.53), sit: 1, pose: 'idle', expr: 'neutral', headPitch: 0.05 }); holdIn(zem, megaP, -1, { f: 0.35, r: 0.25, dy: -0.85 });
      c.focus = W3('lot', 4.6, 1.2, -1.0); } },
    // five weeks crossed out, then you, watching the dailies
    screen: { set: 'screen', cap: 0.86, cam: cams('screen', [
      { t1: 55.3, pos: [-2.35, 1.85, -0.95], to: [-2.6, 1.85, -1.2], look: [-3.48, 1.85, -1.4], lookTo: [-3.48, 1.85, -1.4], fov: 42 },
      { t1: 56.7, pos: [-1.5, 1.15, -1.7], to: [-1.25, 1.2, -1.45], look: [0, 1.42, 0.45], lookTo: [0, 1.45, 0.45], fov: 42 }]),
    act(c) { const t = c.t, n = Math.round(sstep(53.95, 54.75, t) * 35); calD.draw(`k${n}`, calDraw('1984-85', 'RODAJE', n));
      dailies(t); zemWatch(t, { expr: 'neutral', headPitch: -0.08 }); c.focus = t < 55.3 ? W3('screen', -3.48, 1.85, -1.4) : headW(zem); } },
    // the dailies: a figure on the screen; you, losing hope; the spark that fizzles out
    screen2: { set: 'screen', cap: 0.86, cam: cams('screen', [
      { t1: 58.15, pos: [0.6, 1.82, 1.75], to: [0.45, 1.78, 1.45], look: [0, 2.05, -5.1], lookTo: [0, 2.05, -5.1], fov: 44 },
      { t1: 60.02, ...mv([0, 1.42, 0.42], { r: 190, yaw: Math.PI - 0.28, pitch: 0.05, fov: 52, sy: 0.44 }, [0, 1.42, 0.42], { r: 222, yaw: Math.PI - 0.16 }) }]),
    act(c) { const t = c.t, sad = t > 58.6, fp = t > 59.2;
      dailies(t); zemWatch(t, { expr: sad ? 'sad' : 'neutral', mouth: sad ? 0.05 : 0, pose: fp ? 'facepalm' : 'idle', headPitch: fp ? 0.25 : -0.08 });
      if (t > 58.2 && t < 58.75) { const H = headW(zem); const k = 1 - sstep(58.45, 58.75, t); spr('spark', H.clone().add(V(0.36, 0.32, -0.1)), 0.2 * k, { col: '#ffd43b', add: true, rot: t * 12 }); }
      burst('smoke', headW(zem).add(V(0.36, 0.32, -0.1)), t, 58.62, 5, { speed: 0.3, spread: 0.4, size: 0.12, grav: -0.3, life: 0.9 });
      c.focus = t < 58.15 ? W3('screen', 0, 2.1, -5.1) : headW(zem); } },
    // you decide: start again; the clapper reads scene 1, take 1
    bin: { set: 'lotNight', cap: 0.86, cam: cams('lot', [
      { t1: 61.4, ...mv([3.1, 1.55, 2.2], { r: 165, yaw: 0.6, pitch: 0.06, fov: 42, sx: 0.36, sy: 0.46 }, [3.1, 1.55, 2.2], { r: 190, yaw: 0.45 }) },
      { t1: 62.82, pos: [3.58, 1.46, 0.48], to: [3.61, 1.44, 0.3], look: [3.6, 1.38, -0.6], lookTo: [3.6, 1.38, -0.6], fov: 40 }]),
    act(c) { const t = c.t, first = t < 61.4; nightRig(t); lt.userData.van.position.copy(VAN).add(V(-7, 0, 0));
      if (first) { guy(zem, t, 'lot', 3.1, 2.2, { face: [4.9, 1.5], pose: t > 60.2 ? 'talk' : 'idle', talk: 1, expr: 'angry', mouth: talkM(t, 1.2) });
        const sh = t > 60.4; [[crew[0], 4.8, 1.0], [crew[1], 5.3, 1.9], [crew[3], 4.6, 2.9]].forEach(([p, x, z], i) => { guy(p, t, 'lot', x, z, { face: [3.1, 2.2], pose: sh && i === 1 ? 'facepalm' : 'idle', expr: sh ? 'shock' : 'neutral', mouth: 0.1, lean: sh ? -0.1 : 0 }); if (sh) spr('excl', headW(p).add(V(0, 0.55, 0)), 0.13); }); }
      else { const P = W3('lot', 3.6, 1.4, -0.6); guy(crew[1], t, 'lot', 4.25, -1.0, { yaw: -0.5, pose: 'hold', expr: 'tired' }); place(clapP, P.clone().add(V(0, -0.12, 0)), 0); const sn = t < 61.94 ? -0.55 * sstep(61.4, 61.7, t) : -0.55 * (1 - sstep(61.9, 61.96, t)); clapP.userData.stick.rotation.z = sn;
        reach(crew[1], -1, P.clone().add(V(0.14, -0.02, -0.03))); reach(crew[1], 1, P.clone().add(V(0.1, 0.18, -0.03))); if (t > 61.94 && t < 62.05) c.shake = 0.012; }
      c.focus = first ? headW(zem) : W3('lot', 3.6, 1.4, -0.6); } },
    // millions of dollars in the bin: the film cans flying into the dumpster
    bin2: { set: 'lotNight', cap: 0.86, cam: cams('lot', [{ pos: [1.3, 1.75, -4.4], to: [0.8, 1.6, -4.2], look: [-4.4, 1.2, -4.65], lookTo: [-4.45, 1.15, -4.7], fov: 50, ease: 'io' }]),
    act(c) { const t = c.t; nightRig(t);
      guy(zem, t, 'lot', -4.2, -3.85, { face: [DUMP.x, DUMP.z], pose: 'hold', expr: 'sad', mouth: 0.05, lean: 0.1 });
      const H = headW(zem), Bp = DUMP.clone().add(O.lot).add(V(0, 1.0, 0));
      const nxt = cans.findIndex((_, i) => t < 62.9 + i * 0.3); if (nxt >= 0) holdBoth(zem, cans[nxt], { f: 0.45, dy: -0.55, rx: Math.PI / 2, w: 0.16 });
      cans.forEach((cn2, i) => { const t0 = 62.9 + i * 0.3, u = (t - t0) / 0.42;
        if (u >= 0 && u <= 1) { const A = H.clone().add(V(0, -0.3, -0.35)); const p = A.lerp(Bp.clone().add(V((hash(i, 2) - 0.5) * 0.6, 0, 0)), u); p.y += Math.sin(u * Math.PI) * 0.8; place(cn2, p, 0, { rx: u * 8 + i, rz: u * 3 }); }
        burst('bill', Bp.clone().add(V(0, 0.3, 0)), t, t0 + 0.42, 7, { speed: 1.4, spread: 1.2, size: 0.13, grav: 0.9, life: 1.1 }); });
      rainOf('bill', DUMP.clone().add(O.lot).add(V(0.6, 0, 0.9)), t, 8, { w: 2.4, h: 2.6, d: 1.6, speed: 0.7, size: 0.12 });
      c.focus = H; } },

    // the new lead: on the stage of his TV series
    fox: { set: 'tv', cap: 0.76, cam: cams('tv', [mv([0.6, 1.46, -2.7], { R: 0.395, r: 200, yaw: -0.16, pitch: 0.06, fov: 40, sy: 0.52 }, [0.6, 1.46, -2.7], { r: 238, yaw: -0.06 })]),
    act(c) { const t = c.t; tvStage(t); const wv = t > 65.6;
      guy(foxT, t, 'tv', 0.6, -2.7, { yaw: 0, pose: wv ? 'wave' : 'hips', expr: 'happy', mouth: 0.45, headYaw: wv ? 0 : -0.15, headRoll: 0.06 * Math.sin(t * 3) });
      c.focus = headW(foxT); } },
    // the studio pulls back: cameras, lights; then the audience under the APLAUSOS sign
    tv: { set: 'tv', cap: 0.86, cam: cams('tv', [
      { t1: 68.3, pos: [0.2, 2.2, 4.2], to: [-2.2, 3.3, 6.0], look: [0.5, 1.35, -2.8], lookTo: [0.2, 1.55, -3.0], fov: 44, fovTo: 50, ease: 'io' },
      { t1: 69.42, pos: [0.7, 1.75, -0.9], to: [0.6, 1.95, -0.4], look: [0, 2.4, 8.5], lookTo: [0, 2.6, 8.5], fov: 48 }]),
    act(c) { const t = c.t, aud = t > 68.3; tvStage(t, aud);
      guy(foxT, t, 'tv', 0.6, -2.7, { yaw: -0.3, pose: 'talk', talk: 1, expr: 'happy', mouth: talkM(t, 1.1), lean: 0.05 * Math.sin(t * 4) });
      c.focus = aud ? W3('tv', 0, 2, 7.5) : headW(foxT); } },
    // by day, the series: the sun races across the lot, calendar pages fly, he runs out to the van
    day: { set: 'lotDay', cap: 0.86, cam: cams('lot', [{ pos: [-3.6, 2.6, 9.6], to: [-2.2, 1.9, 8.2], look: [-7.5, 2.2, -5], lookTo: [-2.4, 1.2, 1.0], fov: 46, ease: 'io' }]),
    act(c) { const t = c.t, a = -0.9 + sstep(69.42, 72.3, t) * 2.4; ctx.lights.sun.userData.dir.set(Math.cos(a) * 1.2, 1.0 + Math.sin(sstep(69.42, 72.3, t) * Math.PI) * 0.8, 0.6).normalize();
      for (let i = 0; i < 4; i++) { const ph = ((t - 69.4) * 0.9 + i * 0.25) % 1; guy(pub[i + 2], t, 'lot', -16 + ph * 28, 0.2 + i * 0.7, { yaw: Math.PI / 2, walk: 3 }); }
      if (t > 69.9 && t < 71.3) for (let i = 0; i < 12; i++) { const ph = ((t - 69.9) * 0.8 + hash(i, 61)) % 1; spr('page', W3('lot', -12 + ph * 14 + hash(i, 62) * 3, 1 + hash(i, 63) * 4 + Math.sin(ph * 6 + i) * 0.5, -3 + hash(i, 64) * 4), 0.35, { rot: ph * 8 + i }); }
      lt.userData.door7 && (lt.userData.door7.rotation.y = 0);
      const r = walkTo(t, 70.55, 72.3, [STAGEDOOR.x, -5.3], [-1.6, 2.0]); if (t > 70.45) guy(foxT, t, 'lot', r.x, r.z, { face: [VAN.x, VAN.z], run: 1, pose: 'run', expr: 'happy', mouth: 0.4 });
      lt.userData.van.position.copy(VAN); c.focus = t > 70.5 ? headW(foxT) : W3('lot', -10, 1.5, -6); } },
    // and the film by night
    night: { set: 'lotNight', cap: 0.86, cam: cams('lot', [{ pos: [3.2, 1.6, 2.4], to: [3.4, 1.66, 1.8], look: [4.7, 1.45, -3.4], lookTo: [4.65, 1.5, -3.4], fov: 38 }]),
    act(c) { const t = c.t; nightRig(t);
      guy(foxN, t, 'lot', ACT.x, ACT.z, { yaw: 0.2, pose: t > 72.7 ? 'flail' : 'idle', flail: t > 72.7 ? 0.7 : 0, expr: 'happy', mouth: talkM(t, 1.2), lean: 0.05 });
      guy(zem, t, 'lot', DCHAIR.x, DCHAIR.z, { face: [ACT.x, ACT.z], y: seatY(zem, 0.53), sit: 1, pose: 'idle', expr: 'happy', mouth: 0.2, headPitch: 0.02 });
      const out = sstep(72.55, 72.9, t), P = W3('lot', 4.5 + out * 1.2, 1.45 - out * 0.4, -1.6 + out * 0.6); guy(crew[1], t, 'lot', 4.5 + out * 1.4, -1.25 + out * 0.6, { yaw: Math.PI, pose: 'hold' }); place(clapN, P, Math.PI); clapN.userData.stick.rotation.z = t < 72.42 ? -0.5 : 0; reach(crew[1], -1, P.clone().add(V(-0.1, 0, 0.05)));
      c.focus = headW(foxN); } },
    // he sleeps a few hours, in the van between the two
    sleep: { set: 'van', cap: 0.86, hand: 0.02, cam: cams('van', [{ pos: [0.78, 1.72, 1.35], to: [0.72, 1.64, 1.05], look: [0.42, 1.36, -0.72], lookTo: [0.45, 1.33, -0.72], fov: 52 }]),
    act(c) { const t = c.t; for (const w of vanWins) w.offset.x = t * 0.35;
      guy(foxN, t, 'van', 0.55, VBENCH.z, { yaw: 0, y: seatY(foxN, 0.62), sit: 1, headRoll: -0.42, headPitch: 0.18, blink: 1, expr: 'tired', mouth: 0.25 + 0.06 * Math.sin(t * 2), pose: 'idle', lean: -0.1 });
      place(scriptP, W3('van', 0.55, 0.82, VBENCH.z + 0.25), 0.2, { rx: -0.2 });
      guy(driver, t, 'van', -0.55, 1.55, { yaw: 0, y: seatY(driver, 0.61), sit: 1, pose: 'hold' }); reach(driver, -1, W3('van', -0.4, 1.25, 1.85)); reach(driver, 1, W3('van', -0.7, 1.25, 1.85));
      for (let i = 0; i < 3; i++) { const ph = ((t - 73.9) * 0.6 + i / 3) % 1; spr('zz', headW(foxN).add(V(-0.25 - ph * 0.2, 0.3 + ph * 0.5, 0.1)), 0.09 * (0.6 + ph), { op: 1 - ph }); }
      const lz = 2.6 - (((t * 1.15) % 1) * 5.2); light(W3('van', 1.6, 1.9, lz), '#ffcf80', 2.2, 3.2); c.focus = headW(foxN); } },

    // 1985: the cinema at night, the queue round the block; it is the top-grossing film of the year
    queue: { set: 'cinema', cap: 0.86, cam: cams('cinema', [{ pos: [7.4, 1.3, 7.8], to: [5.0, 4.9, 10.4], look: [6.2, 1.6, 0.3], lookTo: [0, 4.3, -1.6], fov: 46, ease: 'io' }]),
    act(c) { cinemaLife(c.t, false); c.focus = W3('cinema', 4, 1.6, 0.3); } },
    queueb: { set: 'cinema', cap: 0.86, cam: cams('cinema', [{ pos: [15.6, 1.5, 4.3], to: [5.8, 1.62, 4.6], look: [11.6, 1.5, 0.2], lookTo: [2.2, 2.2, -0.6], fov: 44, ease: 'io' }]),
    act(c) { const t = c.t; cinemaLife(t, t > 78.3); if (t > 78.3) { burst('star', W3('cinema', 9, 2.4, 0.4), t, 78.34, 18, { speed: 2.2, spread: 3, size: 0.14, grav: 1.2, life: 1.4 }); burst('star', W3('cinema', 5, 2.4, 0.4), t, 78.5, 14, { speed: 2, spread: 3, size: 0.12, grav: 1.2, life: 1.4 }); }
      c.focus = W3('cinema', lerp(11, 3, c.u), 1.6, 0.3); } },

    // and the fridge? under a sheet in the garage; the sheet flies off
    end: { set: 'garageDim', cap: 0.86, cam: cams('garage', [mv([-2.5, 0.95, -2.4], { d: 2.9, yaw: 0.34, pitch: 0.14, fov: 42, sy: 0.5 }, [-2.5, 0.95, -2.4], { d: 2.35, yaw: 0.24 })]),
    act(c) { const t = c.t, P = W3('garage', -2.5, 0, -2.4), off = sstep(80.42, 80.9, t); place(fr, P, 0.35); fridgeMode(fr, { machine: false });
      if (off < 1) place(sheetP, P.clone().add(V(off * 0.9, off * 1.5, off * 0.6)), 0.35 + off * 0.9, { rz: -off * 1.1, s: 1 - off * 0.35 });
      burst('smoke', P.clone().add(V(0, 1.5, 0.2)), t, 80.5, 12, { speed: 0.7, spread: 1.3, size: 0.4, grav: -0.1, life: 1.2 });
      for (let i = 0; i < 10; i++) spr('glow', P.clone().add(V(-0.8 + hash(i, 71) * 1.8, 0.4 + ((t * 0.1 + hash(i, 72)) % 1) * 1.8, 0.2 + hash(i, 73) * 0.8)), 0.04, { col: '#fff4d8', add: true, op: 0.7 });
      light(W3('garage', -1.6, 2.4, -1.0), '#cfe0ff', 1.8, 6); c.focus = P.clone().add(V(0, 1, 0)); } },
    // 2008: a film crew in the desert, the fridge on set; the clapper
    end2: { set: 'desert', cap: 0.86, cam: cams('desert', [
      { t1: 83.3, pos: [-20, 7.5, -14], to: [-15.5, 3.4, -19.5], look: [-7, 1.0, -31], lookTo: [-6.5, 1.2, -31.8], fov: 44, ease: 'io' },
      { t1: 84.5, pos: [-10.62, 1.62, -25.6], to: [-10.5, 1.6, -25.8], look: [-9.99, 1.45, -27.1], lookTo: [-9.99, 1.45, -27.1], fov: 38 }]),
    act(c) { const t = c.t, first = t < 83.3, F8 = W3('desert', -5, 0, -31.5); place(fr, F8, yawTo(-5, -31.5, -11, -26)); fridgeMode(fr, { machine: false, door: 0.35 });
      guy(crew[0], t, 'desert', -11.4, -25.6, { face: [-5, -31.5], pose: 'hold', lean: 0.15 }); reach(crew[0], -1, W3('desert', -10.8, 1.45, -26.3));
      guy(crew[1], t, 'desert', -4.2, -30.9, { face: [-5, -31.5], pose: 'idle', expr: 'neutral' }); reach(crew[1], 1, W3('desert', -4.6, 1.1, -31.3));
      guy(crew[3], t, 'desert', -14.0, -28.0, { face: [-5, -31.5], pose: 'point', expr: 'happy', mouth: talkM(t, 0.8) });
      const CL = W3('desert', -9.99, 1.45, -27.1), cy = 2.4 + Math.PI;
      if (first) { const w = walkTo(t, 81.2, 83.2, [-7.5, -29.0], [-9.69, -27.43]); guy(crew[2], t, 'desert', w.x, w.z, { face: [-11, -26], walk: w.moving ? 1 : 0, pose: 'hold' }); holdBoth(crew[2], clap08, { f: 0.4, dy: -0.6, w: 0.15 }); }
      else { const R = V(Math.cos(cy), 0, -Math.sin(cy)), Fw = V(Math.sin(cy), 0, Math.cos(cy)), cp = CL.clone().addScaledVector(R, 0.62).addScaledVector(Fw, -0.3); guy(crew[2], t, 'desert', cp.x - O.desert.x, cp.z - O.desert.z, { yaw: cy - 0.35, pose: 'hold', expr: 'happy', mouth: 0.3 }); place(clap08, CL.clone().add(V(0, -0.12, 0)), cy); clap08.userData.stick.rotation.z = t < 83.85 ? -0.55 * sstep(83.3, 83.55, t) : -0.55 * (1 - sstep(83.82, 83.88, t)); reach(crew[2], -1, CL.clone().addScaledVector(R, 0.17).add(V(0, -0.1, 0))); reach(crew[2], 1, CL.clone().addScaledVector(R, 0.12).add(V(0, 0.16, 0))); if (t > 83.86 && t < 83.96) c.shake = 0.01; }
      c.focus = first ? F8.clone().add(V(0, 1, 0)) : CL; } },
    // the hero survives an atomic bomb… the door slams, the flash, the cloud behind the house
    end3: { set: 'desert', cap: 0.86, cam: cams('desert', [{ pos: [-10.5, 1.0, -22.6], to: [-11.0, 1.2, -21.6], look: [-3.6, 3.2, -38], lookTo: [-2.8, 7.0, -44], fov: 46, ease: 'io' }]),
    act(c) { const t = c.t, T0 = 85.15, F8 = W3('desert', -5, 0, -31.5); crew08.visible = false; const hit = t > 86.1;
      place(fr, F8, yawTo(-5, -31.5, -11, -26), { rx: hit ? 0.1 * Math.sin((t - 86.1) * 20) : 0 }); fridgeMode(fr, { machine: false, door: 0.35 * (1 - sstep(84.65, 84.8, t)) });
      if (t > 84.78 && t < 84.9) c.shake = 0.012;
      if (t > T0) { c.flash = Math.max(0, 1 - (t - T0) / 0.5); showCloud(t, T0, blastK(t, T0, 86.5, 0.78)); dustWall(t, T0, 30); if (t < T0 + 0.4) c.shake = 0.03; }
      burst('sand', F8.clone().add(V(0, 0.5, 0)), t, 86.1, 14, { speed: 2, spread: 2, size: 1.2, grav: 0.3, life: 1.0 }); c.focus = F8; } },
    // …hidden in a fridge: it flies through the air, tumbles, lands upright
    end4: { set: 'desert', cap: 0.86, cam: (c) => { const P = flyPos(c.t), u = sstep(86.7, 88.49, c.t); const pos = W3('desert', -5.0 - u * 1.0, 1.3 + u * 0.2, -14.0 - u * 0.5); const look = P.clone().add(V(0, 0.9, 0)).lerp(W3('desert', -9.5, 1.6, -21), 0.3); return { pos, look, fov: 50 }; },
    act(c) { const t = c.t; crew08.visible = false; const P = flyPos(t), u = sstep(86.7, 87.55, t), land = t > 87.55;
      const tilt = land ? 0.25 * Math.sin((t - 87.55) * 14) * Math.exp(-(t - 87.55) * 4) : 0; place(fr, P, 0.6 + u * 1.2, { rx: -Math.PI * 2 * u + tilt, rz: Math.sin(u * Math.PI) * 0.4 }); fridgeMode(fr, { machine: false, door: 0 });
      showCloud(t, 85.15, blastK(t, 85.15, 86.5, 0.78) + 0.08 * sstep(86.5, 88.5, t)); sandWind(W3('desert', -10, 0, -22), t, 24, { speed: 1.2, h: 3, d: 8, size: 1.4, op: 0.6 });
      burst('sand', W3('desert', -9.5, 0.3, -21), t, 87.55, 18, { speed: 2.4, spread: 2.5, size: 1.4, grav: 0.4, life: 1.1 }); if (land && t < 87.75) c.shake = 0.035;
      c.focus = P.clone().add(V(0, 0.9, 0)); } },
    // you, in 2008, in a cinema seat, watching: your idea came back too…
    end5: { set: 'screen', cap: 0.86, cam: cams('screen', [mv([0, 1.42, 0.42], { r: 195, yaw: Math.PI - 0.5, pitch: 0.08, fov: 52, sy: 0.45 }, [0, 1.42, 0.42], { r: 225, yaw: Math.PI - 0.38 })]),
    act(c) { const t = c.t; screenD.draw(`f${Math.floor(t * 12)}`, flyScreen(t)); const sm = t > 89.3;
      guy(zemO, t, 'screen', 0, 0.4, { yaw: Math.PI, y: seatY(zemO, 0.52), sit: 1, expr: sm ? 'smirk' : 'happy', mouth: sm ? 0.2 : 0.3, headYaw: sm ? -0.25 : 0, look: sm ? [-0.35, 0] : [0, 0] });
      const eat = Math.max(0, Math.sin((t - 88.5) * 4)); holdIn(zemO, popP, 1, { f: 0.38, r: 0.25, dy: -0.85 }); reach(zemO, -1, headW(zemO).add(V(-0.05, -0.25 - (1 - eat) * 0.35, 0.3)).applyAxisAngle(V(0, 1, 0), 0).add(V(0, 0, 0)));
      light(W3('screen', 0, 2.0, -2.0), ['#ffb070', '#ffe0a0', '#ff9a5a'][Math.floor(t * 9) % 3], 2.2, 8); scBeam.material.opacity = 0.08 + 0.03 * Math.sin(t * 23); c.focus = headW(zemO); } },
    // …to the future: the fridge alone at dusk, its door opening on a blue light
    end6: { set: 'desertDusk', cap: 0.86, cam: cams('desert', [{ ...mv([-9.5, 0.95, -21], { d: 3.1, yaw: 0.4, pitch: 0.08, fov: 42, sy: 0.56 }, [-9.5, 1.05, -21], { d: 7.4, yaw: 0.62, pitch: 0.3, sy: 0.62 }), ease: 'io' }]),
    act(c) { const t = c.t, op = sstep(90.55, 91.5, t), P = W3('desert', -9.5, 0, -21); crew08.visible = false; place(fr, P, 0.5); fridgeMode(fr, { door: op * 1.3, glow: op * 0.45, spin: t * 3 });
      if (op > 0.02) { glowOut(fr, t, op, 0.9); light(P.clone().add(V(0.3, 1.0, 0.8)), '#7ae0ff', 1.4 * op, 5); } else seam(fr, t, 0.8, 5);
      c.focus = P.clone().add(V(0, 1, 0)); } },
  };

  // ---------------------------------------------------------------- per-set life
  function bossSit(t, o = {}) { return guy(boss, t, 'exec', 0, -2.3, { yaw: 0, y: seatY(boss, 0.54), sit: 1, ...o }); }
  function farmFamily(c, t, tr, wild = false) {
    const sc2 = t > tr;
    guy(farmer, t, 'farm', -0.95, -6.6, { face: [0, 0], pose: wild ? 'point' : sc2 ? 'stiff' : 'idle', expr: sc2 || wild ? 'shock' : 'neutral', mouth: 0.1, lean: sc2 ? -0.15 : 0 });
    if (!wild) holdIn(farmer, lantern, 1, { f: 0.32, r: 0.35, dy: -0.8 });
    guy(farmMum, t, 'farm', 0.85, -6.8, { face: [0, 0], pose: wild ? 'flail' : sc2 ? 'facepalm' : 'idle', flail: wild ? 1 : 0, expr: sc2 || wild ? 'shock' : 'neutral', mouth: 0.1 });
    guy(farmKid, t, 'farm', 0.25, -6.1 - (sc2 ? 0.45 : 0), { face: [0, 0], pose: wild ? 'flail' : 'idle', flail: wild ? 1 : 0, expr: sc2 || wild ? 'shock' : 'happy', mouth: 0.1 });
    if (wild) for (const p of [farmer, farmMum, farmKid]) spr('excl', headW(p).add(V(0, 0.55, 0)), 0.16);
    if (fm.userData.fan) fm.userData.fan.rotation.z = t * 1.5;
  }
  function fogAround(t) { for (let i = 0; i < 10; i++) { const ph = (t * 0.15 + hash(i, 81)) % 1; spr('smoke', W3('farm', -2.6 + hash(i, 82) * 5.2, 0.3 + ph * 0.8, -2.4 + hash(i, 83) * 4.8), 1.6, { op: 0.22 * Math.sin(ph * Math.PI), col: '#c8d4f0', rot: i }); } }
  function arcadeBlink(t) { light(W3('amblin', 3.1, 1.5, -1.7), ['#ff5a8a', '#5ad8ff', '#ffd43b'][Math.floor(t * 3) % 3], 1.2, 3); }
  function nightRig(t) { fcam.userData.reels.forEach((r, i) => { r.rotation.x = t * (i ? -3 : 3); }); light(W3('lot', 4.6, 2.6, -1.4), '#fff2d8', 3.2, 12); light(W3('lot', 1.2, 2.4, 0.2), '#cfe0ff', 1.2, 8); boomArm.rotation.y = 0.9 + 0.1 * Math.sin(t * 0.7); }
  function dailies(t) { screenD.draw(`d${Math.floor(t * 12)}`, dailyDraw(t * 12)); light(W3('screen', 0, 2.0, -2.5), '#cfe0ff', 1.8 + 0.4 * Math.sin(t * 17), 8); scBeam.material.opacity = 0.09 + 0.03 * Math.sin(t * 23); }
  function zemWatch(t, o = {}) { guy(zem, t, 'screen', 0, 0.4, { yaw: Math.PI, y: seatY(zem, 0.52), sit: 1, ...o }); guy(editor, t, 'screen', 1.0, 0.4, { yaw: Math.PI, y: seatY(editor, 0.52), sit: 1, expr: 'neutral', headYaw: 0.15 }); }
  function tvStage(t, aud = false) {
    tvcams.forEach((cm, i) => { cm.userData.tally.visible = i === 1 || Math.floor(t * 1.5) % 3 === i; });
    monD.draw('on', tvMonitor(true)); applD.draw(aud && Math.floor(t * 4) % 2 === 0 ? 'on' : 'off', applauseDraw(aud && Math.floor(t * 4) % 2 === 0));
    guy(pub[3], t, 'tv', -0.7, -4.5, { yaw: 0.35, y: seatY(pub[3], 0.52), sit: 1, expr: 'happy', mouth: 0.3 + talkM(t, 0.3), headYaw: 0.45 });
    guy(floorM, t, 'tv', 1.7, 1.2, { yaw: Math.PI - 0.4, pose: 'point', expr: 'happy', mouth: 0.2 });
    if (aud) TVSEATS.forEach(([x, z, y], i) => { const p = pub[(i + 4) % pub.length]; guy(p, t, 'tv', x, z, { yaw: Math.PI, y: seatY(p, y), sit: 1, pose: i % 2 ? 'cheer' : 'open', expr: 'happy', mouth: 0.5 + 0.2 * Math.sin(t * 10 + i), headPitch: -0.05 * Math.sin(t * 8 + i) }); });
  }
  function cinemaLife(t, cheer) {
    bulbs.forEach((b, i) => b.material.color.set((Math.floor(t * 8) + i) % 3 ? '#ffe08a' : '#6a4a2a'));
    beams.forEach((b, i) => b.rotation.set(Math.PI + 0.25 * Math.sin(t * 0.8 + i * 2), 0, (i ? -1 : 1) * 0.35 + 0.2 * Math.cos(t * 0.6 + i)));
    QUEUE.forEach(([x, z], i) => { const p = pub[i]; guy(p, t, 'cinema', x, z + (i % 2) * 0.2, { yaw: -Math.PI / 2 + (i % 3 - 1) * 0.3, pose: cheer ? 'cheer' : (i % 4 === 1 ? 'talk' : 'idle'), talk: 1, expr: 'happy', mouth: cheer ? 0.6 : talkM(t + i, 0.5), headYaw: cheer ? 0 : 0.4 * Math.sin(t * 0.9 + i) }); if (cheer) p.root.position.y += Math.abs(Math.sin(t * 9 + i)) * 0.15; });
  }
  // the 2008 flight of the fridge
  function flyPos(t) { const u = THREE.MathUtils.clamp((t - 86.7) / 0.85, 0, 1), A = W3('desert', -5, 0, -31.5), Bf = W3('desert', -9.5, 0, -21), p = A.clone().lerp(Bf, smooth(u)); p.y = 5.2 * Math.sin(u * Math.PI); if (t > 87.55) p.y = 0.45 * Math.abs(Math.sin((t - 87.55) * 9)) * Math.exp(-(t - 87.55) * 5); return p; }
  // the screen in 2008: a fridge flying out of a fireball
  const flyScreen = (t) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff9a4a'); g.addColorStop(1, '#ffe0a0'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#c87a3a'; c.fillRect(0, H * 0.8, W, H * 0.2);
    c.fillStyle = '#fff0c0'; c.beginPath(); c.arc(W * 0.25, H * 0.45, 70 + 6 * Math.sin(t * 5), 0, 7); c.fill(); c.fillStyle = '#e8b880'; c.fillRect(W * 0.21, H * 0.45, 40, H * 0.35);
    const u = ((t - 88.4) * 0.5) % 1, x = W * (0.35 + u * 0.5), y = H * (0.6 - Math.sin(u * Math.PI) * 0.4); c.save(); c.translate(x, y); c.rotate(u * 7); c.fillStyle = '#f4f0e4'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.fillRect(-18, -32, 36, 64); c.strokeRect(-18, -32, 36, 64); c.restore(); };

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { zem, fr, car, people },
    frame(t) {
      nSpr = 0; nLight = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); s.scale.set(1, 1, 1); }
      for (const L of LIGHTS) L.intensity = 0;
      for (const p of props) { p.visible = false; p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      for (const p of people) { p.root.rotation.order = 'XYZ'; p.root.rotation.set(0, p.root.rotation.y, 0); p.torso.rotation.x = 0; if (p.headMesh.userData.c0) p.headMesh.material.color.copy(p.headMesh.userData.c0); }
      fridgeMode(fr, {}); setDoors(car, 0);
      for (const cl of [clapP, clapN, clap08]) cl.userData.stick.rotation.z = 0;
      cloud.visible = false; wave.visible = false; crew08.visible = true;
      wr.userData.door.rotation.y = 0; wr.userData.cal.scale.setScalar(1);
      wclock.userData.m.rotation.z = -1.2 - t * 0.05; wclock.userData.h.rotation.z = -2.4;
      exBin.rotation.z = 0; lt.userData.van.position.copy(VAN);
      tvcams.forEach((cm) => { cm.userData.tally.visible = false; });
      boomArm.rotation.set(-0.25, 0.9, 0);
    },
  };
}
