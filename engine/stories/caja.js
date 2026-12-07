// "La caja vacía" (1973-1978). Sets, cast, shots and cards for videos/caja.txt. George Lucas gives up asking for more money
// for his space film in exchange for the rights to the sequels and the toys; nobody believes in it; it opens in 32 cinemas
// and becomes the highest-grossing film in history; the toy company cannot make the figures in time and sells, for
// Christmas 1977, an empty box with a certificate; 40 million toys in 1978; the company is sold in 2012; today the empty
// box is auctioned. Nothing from the film is shown: no characters, ships, robots or logos; only the people, their rooms,
// the shoot, the beach, the cinema, the factory, the shop, generic toys, the box and its certificate.
// Sets: the living room at Christmas 1977, the writing room, the boardroom, the studio office, the desert shoot, the beach in
// Hawaii, the cinema (day) and its projection booth, the toy shop, the toy factory, the street in spring, an office in 2012,
// the auction room.
import * as THREE from 'three';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as WR from '../war.js';
import * as A from '../alaska.js';
import * as SW from '../swiss.js';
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
  // you, in the seventies: dark hair, a short dark beard, glasses, a blue work shirt
  lucas: shirt('#5a86b8', '#466c98', { mop: '#2a1e16', shortBeard: '#2a1e16', glasses: '#2a2a2a', button: '#e8eef4' }),
  // you on holiday: a red flowered beach shirt and a straw hat
  lucasBeach: shirt('#e8503a', '#c83a2a', { mop: '#2a1e16', shortBeard: '#2a1e16', glasses: '#2a2a2a', button: '#ffe08a', style: 'straw', hat: '#e8cc7a', trim: '#c8322a' }),
  // you in 2012: grey hair, white beard
  lucasOld: shirt('#4a6a98', '#3a587e', { mop: '#c8c8cc', shortBeard: '#e8e8ec', glasses: '#2a2a2a', button: '#e8eef4' }),
  friend: shirt('#f0c040', '#d0a030', { mop: '#4a3020', shortBeard: '#4a3020', glasses: '#2a2a2a', style: 'cap', hat: '#2a5aa8', trim: '#1e4a8a' }),
  exec1: suit('#3a3a48', '#2a2a36', '#8a2a2a', { hair: '#9a9aa0', glasses: '#2a2a2a' }),
  exec2: suit('#5a4a3a', '#46382a', '#2a4a8a', { mop: '#2a2420', mustache: '#2a2420' }),
  exec3: suit('#2a3a5a', '#1e2c48', '#c8a03a', { hair: '#5a3a22' }),
  boss: suit('#7a6a58', '#625444', '#e8a03a', { mop: '#c8a070', glasses: '#2a2a2a', button: '#f4ece0' }),
  lawyer: suit('#2a2a30', '#1e1e24', '#c8322a', { bob: '#6a3a22' }),
  buyer: suit('#1e2a3a', '#141e2c', '#4a8ac8', { mop: '#5a4a3a' }),
  clerk: shirt('#e8e0cc', '#c8c0aa', { mop: '#8a5a2a', mustache: '#8a5a2a', style: 'cap', hat: '#c8322a', trim: '#a8222a' }),
  boss2: suit('#6a5a8a', '#544674', '#ffd43b', { hair: '#3a2a1e', mustache: '#3a2a1e', glasses: '#2a2a2a' }),
  mailman: uni('#5a7aa8', '#466090', { mop: '#3a2a1e', style: 'cap', hat: '#2a3a5a', trim: '#1e2a44', badge: '#e0b437' }),
  auctioneer: suit('#1e1e24', '#141418', '#c8a03a', { hair: '#d8d8dc', mustache: '#d8d8dc' }),
  mum: shirt('#e86a8a', '#c85070', { bob: '#8a4a22', skirt: true, button: '#fff0f4' }),
  dad: shirt('#a8763a', '#8a5e2a', { mop: '#5a3a1e', mustache: '#5a3a1e', glasses: '#2a2a2a' }),
};
// the crew in the desert: sun hats and caps
const CREW = [shirt('#e8a83a', '#c88a24', { mop: '#6a4a2a', style: 'cap', hat: '#c8322a', trim: '#a8222a' }), hoodie('#5a9a6a', '#467a54', { bob: '#c8903a' }),
  shirt('#c8c0a8', '#a8a088', { mop: '#2a1e14', shortBeard: '#2a1e14', style: 'fedora', hat: '#e8dcb8', trim: '#6a4a2a' }), hoodie('#4a8ac8', '#3a6ea8', { mop: '#c89a5a', style: 'cap', hat: '#f4f0e8', trim: '#c8c0b0' })];
// the factory workers
const WORK = [uni('#3a8ac8', '#2a6aa8', { mop: '#3a2a1a', style: 'cap', hat: '#f0c040', trim: '#d0a030' }), uni('#3a8ac8', '#2a6aa8', { bob: '#c8903a' }),
  uni('#3a8ac8', '#2a6aa8', { mop: '#6a4a2a', mustache: '#6a4a2a', style: 'cap', hat: '#f0c040', trim: '#d0a030' })];
// the public: the queue, the auction
const PUB = [shirt('#e85a7a', '#c84a68', { bob: '#3a2a1a', skirt: true }), hoodie('#4ab8a8', '#38988a', { mop: '#c8903a' }), shirt('#f0c050', '#d0a030', { mop: '#2a1e14', mustache: '#2a1e14' }),
  shirt('#7a5ad8', '#5e44b0', { bob: '#c8903a', skirt: true }), shirt('#e87a3a', '#c8622a', { mop: '#6a4a2a', glasses: '#2a2a2a' }), hoodie('#5ab84a', '#48983a', { bob: '#2a2420' }),
  shirt('#c8c8d8', '#a8a8b8', { mop: '#8a5a2a', mustache: '#8a5a2a' }), shirt('#f08ab0', '#d06a90', { bob: '#e8c070', skirt: true }),
  suit('#4a4a54', '#383840', '#c8322a', { hair: '#b8b8b8', glasses: '#2a2a2a' }), shirt('#3a6a8a', '#2a5470', { mop: '#2a2420', shortBeard: '#2a2420' }),
  hoodie('#d8a03a', '#b8862a', { bob: '#6a3a1a' }), shirt('#8ac8e8', '#6aa8c8', { mop: '#c8903a', glasses: '#2a2a2a' }), shirt('#c84a4a', '#a83a3a', { bob: '#2a1e14', skirt: true }),
  hoodie('#7a7ae8', '#5e5ec8', { mop: '#3a2a1e' }), shirt('#f4ecd8', '#d4ccb8', { hair: '#8a8a8a', mustache: '#8a8a8a' }), shirt('#4ac88a', '#3aa870', { bob: '#c8a060', skirt: true })];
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
.sc.loc b.sm { font-size: 104px; -webkit-text-stroke-width: 18px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 132px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 14px; font-size: 76px; color: #ffd43b; letter-spacing: -1px; -webkit-text-stroke-width: 15px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 200px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big b.gold { color: #ffd43b; font-size: 150px; letter-spacing: -4px; -webkit-text-stroke-width: 22px; }
.sc.big b.num { color: #7ee07a; font-size: 112px; letter-spacing: -3px; -webkit-text-stroke-width: 18px; }
.sc.big small { display: inline-block; font: 900 64px/1 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.big small.red { background: #ff5a4a; color: #fff; }
`;
const CARDS = {
  hook: { html: `<i class="red">NAVIDAD</i><b>1977</b>`, cls: 'loc', style: 'left:56px; top:110px', anim: 'slam', rot: -4, hold: true, dur: 4.4 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">GEORGE LUCAS<b>LA CAJA VACÍA</b></div>`, cls: 'title', style: 'left:0; top:100px; width:1080px', anim: 'pop', delay: 0.05 },
  premiere: { html: `<i class="red">MAYO DE 1977</i><b class="sm">SOLO 32 CINES</b>`, cls: 'loc', style: 'left:50px; top:110px', anim: 'slide', hold: true, dur: 4.6 },
  record: { html: `<b class="gold">¡RÉCORD!</b><small>LA MÁS TAQUILLERA DE LA HISTORIA</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -3 },
  sold: { html: `<b class="num"><span data-count="40000000" data-dur="2.2"></span></b><small>JUGUETES EN 1978</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'pop', hold: true, dur: 4.4 },
  sale: { html: `<b class="num"><span data-count="4050000000" data-dur="2.2" data-suffix=" $"></span></b><small class="red">VENDES TU COMPAÑÍA · 2012</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'pop', hold: true, dur: 4.6 },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
// a hand-lettered line of text (centred)
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function stars(c, W, H, n, seed, col = '#ffe86a', r0 = 4, r1 = 9) { c.fillStyle = col; for (let i = 0; i < n; i++) { const x = hash(i, seed) * W, y = hash(i, seed + 1) * H, r = r0 + hash(i, seed + 2) * (r1 - r0); c.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.42 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); } }
// Christmas wrapping paper
const giftDraw = (bg, fg, seed) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 6; for (let x = -H; x < W; x += 36) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + H, H); c.stroke(); } stars(c, W, H, 14, seed, '#fff6c8', 6, 11); };
// the empty box: plain card printed with stars and a ringed planet; "PAQUETE CERTIFICADO"
const boxDraw = (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2a6a'); g.addColorStop(1, '#3a1a5a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  stars(c, W, H, 26, 3, '#fff6c8', 3, 7);
  c.fillStyle = '#f0a03a'; c.beginPath(); c.arc(W * 0.72, H * 0.42, H * 0.2, 0, 7); c.fill(); c.strokeStyle = '#ffe08a'; c.lineWidth = 7; c.beginPath(); c.ellipse(W * 0.72, H * 0.42, H * 0.34, H * 0.08, -0.3, 0, 7); c.stroke();
  c.fillStyle = '#ffd43b'; c.fillRect(0, H * 0.72, W, H * 0.2); letter(c, 'PAQUETE CERTIFICADO', W / 2, H * 0.82, H * 0.11, '#1a1a3a');
  letter(c, '¡REGALO ESPECIAL!', W * 0.32, H * 0.22, H * 0.09, '#ffffff');
};
const CARD_IN = (c, W, H) => { c.fillStyle = '#c8a070'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,80,40,0.35)'; c.lineWidth = 3; for (let y = 6; y < H; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y + 3); c.stroke(); } };
// the certificate
const certDraw = (c, W, H) => {
  c.fillStyle = '#fbf4dc'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8322a'; c.lineWidth = 14; c.strokeRect(14, 14, W - 28, H - 28); c.strokeStyle = '#2a4a9a'; c.lineWidth = 5; c.strokeRect(34, 34, W - 68, H - 68);
  letter(c, 'CERTIFICADO', W / 2, H * 0.2, H * 0.12, '#c8322a', SERIF);
  letter(c, 'VALE POR', W / 2, H * 0.38, H * 0.075, '#1a1a1a');
  letter(c, '4 MUÑECOS', W / 2, H * 0.5, H * 0.12, '#2a4a9a');
  letter(c, '¡llegarán en primavera!', W / 2, H * 0.68, H * 0.075, '#1a1a1a', SERIF, 700);
  stars(c, W, H * 0.16, 6, 9, '#e8b830', 10, 16); c.save(); c.translate(0, H * 0.82); stars(c, W, H * 0.16, 6, 19, '#e8b830', 10, 16); c.restore();
};
// the contract: "SECUELAS" and "JUGUETES" written in by hand (k1, k2: how much of each word)
const contractDraw = (k1, k2) => (c, W, H) => {
  c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); letter(c, 'CONTRATO', W / 2, 52, 44, '#1a1a1a', SERIF);
  c.fillStyle = '#9a9aa4'; for (let i = 0; i < 6; i++) c.fillRect(40, 100 + i * 26, W - 80 - hash(i, 2) * 120, 9);
  const hand = (s, y, k, col) => { c.save(); c.beginPath(); c.rect(0, y - 40, 50 + (W - 100) * k, 80); c.clip(); c.fillStyle = col; c.font = `italic 800 64px ${SERIF}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s, 50, y); c.restore(); };
  hand('Secuelas', 300, k1, '#1a3a9a'); hand('Juguetes', 390, k2, '#c8222a');
  if (k1 > 0.99) { c.strokeStyle = '#1a3a9a'; c.lineWidth = 5; c.beginPath(); c.moveTo(50, 334); c.lineTo(330, 330); c.stroke(); }
  if (k2 > 0.99) { c.strokeStyle = '#c8222a'; c.lineWidth = 5; c.beginPath(); c.moveTo(50, 424); c.lineTo(330, 420); c.stroke(); }
  c.fillStyle = '#9a9aa4'; c.fillRect(40, 470, 200, 6); c.fillRect(W - 240, 470, 200, 6);
};
// the screenplay title page
const scriptDraw = (c, W, H) => { c.fillStyle = '#fbf8ec'; c.fillRect(0, 0, W, H); letter(c, 'GUION', W / 2, H * 0.22, 64, '#1a1a1a', MONO, 700); letter(c, 'una aventura en el espacio', W / 2, H * 0.32, 26, '#3a3a3a', MONO, 400); letter(c, 'por George Lucas', W / 2, H * 0.42, 28, '#3a3a3a', MONO, 400); c.fillStyle = '#b8b8b0'; for (let i = 0; i < 5; i++) c.fillRect(60, H * 0.6 + i * 26, W - 120 - hash(i, 4) * 100, 8); };
const stampDraw = (txt) => (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = 'rgba(210,30,40,0.92)'; c.lineWidth = 16; c.strokeRect(14, 14, W - 28, H - 28); letter(c, txt, W / 2, H / 2 + 4, txt.length > 3 ? 70 : 120, 'rgba(210,30,40,0.92)'); };
// planets on the easel
const sketchDraw = (c, W, H) => { c.fillStyle = '#fbf8ec'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a2a'; c.lineWidth = 5;
  c.fillStyle = '#f0a03a'; c.beginPath(); c.arc(W * 0.3, H * 0.35, 70, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(W * 0.3, H * 0.35, 120, 26, -0.25, 0, 7); c.stroke();
  c.fillStyle = '#6ab0e8'; c.beginPath(); c.arc(W * 0.74, H * 0.62, 50, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#e8e0c8'; c.beginPath(); c.arc(W * 0.8, H * 0.2, 26, 0, 7); c.fill(); c.stroke();
  stars(c, W, H, 14, 41, '#2a2a2a', 4, 8); c.fillStyle = '#c8322a'; c.beginPath(); c.moveTo(W * 0.45, H * 0.85); c.lineTo(W * 0.62, H * 0.7); c.lineTo(W * 0.6, H * 0.82); c.closePath(); c.fill(); };
// the cinema marquee
const marqDraw = (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); letter(c, 'ESTRENO', W / 2, H * 0.36, 96, '#1a1a1a'); letter(c, 'HOY · 25 DE MAYO', W / 2, H * 0.78, 58, '#c8222a'); };
const posterDraw = (seed) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0e2a'); g.addColorStop(1, '#3a1a4a'); c.fillStyle = g; c.fillRect(0, 0, W, H); stars(c, W, H, 30, seed, '#fff6c8', 2, 5);
  c.fillStyle = ['#f0a03a', '#6ab0e8', '#e86a5a'][seed % 3]; c.beginPath(); c.arc(W * 0.5, H * 0.42, W * 0.28, 0, 7); c.fill(); c.fillStyle = '#ffd43b'; c.fillRect(0, H * 0.8, W, H * 0.12); letter(c, 'ESTRENO', W / 2, H * 0.86, W * 0.14, '#1a1a1a'); };
// the TV news: the queues at the cinema
const newsDraw = (c, W, H) => { c.fillStyle = '#7ab0d8'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8a888'; c.fillRect(W * 0.55, H * 0.2, W * 0.45, H * 0.5); c.fillStyle = '#5a5a64'; c.fillRect(0, H * 0.7, W, H * 0.3);
  for (let i = 0; i < 26; i++) { c.fillStyle = ['#e85a5a', '#5a8ae8', '#f0c040', '#5ab85a', '#c86ae8'][i % 5]; const x = 20 + i * 18, y = H * 0.72 - (i > 16 ? (i - 16) * 4 : 0); c.fillRect(x, y - 30, 12, 30); c.fillStyle = '#f2e0cc'; c.beginPath(); c.arc(x + 6, y - 38, 8, 0, 7); c.fill(); }
  c.fillStyle = '#c8222a'; c.fillRect(0, H * 0.84, W, H * 0.16); letter(c, 'NOTICIAS · COLAS SIN FIN', W / 2, H * 0.92, H * 0.09, '#ffffff'); };
// the factory calendar: December 1977, the days crossed out up to `day`
const calDraw = (day) => (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8222a'; c.fillRect(0, 0, W, H * 0.22); letter(c, 'DICIEMBRE 1977', W / 2, H * 0.11, H * 0.1, '#ffffff');
  for (let d = 1; d <= 31; d++) { const k = d + 3, x = 14 + (k % 7) * ((W - 28) / 7), y = H * 0.26 + Math.floor(k / 7) * (H * 0.14); letter(c, String(d), x + 18, y + 22, H * 0.07, d === 25 ? '#c8222a' : '#1a1a1a');
    if (d === 25) { c.strokeStyle = '#c8222a'; c.lineWidth = 5; c.beginPath(); c.arc(x + 18, y + 22, 22, 0, 7); c.stroke(); }
    if (d <= day) { c.strokeStyle = 'rgba(40,40,40,0.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x + 2, y + 4); c.lineTo(x + 34, y + 40); c.moveTo(x + 34, y + 4); c.lineTo(x + 2, y + 40); c.stroke(); } } };
const signDraw = (lines, bg, fg) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(8, 8, W - 16, H - 16); lines.forEach((s, i) => letter(c, s, W / 2, H * (i + 0.5) / lines.length + 4, Math.min(H / lines.length * 0.62, W / (s.length * 0.8)), fg)); };
// the view from a 1970s Los Angeles office: hills, low white buildings and palms
const laDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5aa8e8'); g.addColorStop(0.6, '#f8e8c0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#c8a878'; c.beginPath(); c.moveTo(0, H * 0.6); for (let x = 0; x <= W; x += 40) c.lineTo(x, H * (0.45 + 0.1 * Math.sin(x * 0.01) + 0.05 * Math.sin(x * 0.033))); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = '#e8e0d0'; for (let i = 0; i < 22; i++) c.fillRect(i * 48 + 6, H * 0.72 - hash(i, 1) * 60, 34, 200);
  for (let i = 0; i < 7; i++) { const x = 70 + i * 140; c.strokeStyle = '#5a4a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, H); c.lineTo(x + 6, H * 0.3); c.stroke(); c.fillStyle = '#3a7a3a'; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x + 6 + Math.cos(k) * 22, H * 0.3 + Math.sin(k) * 8, 30, 8, k, 0, 7); c.fill(); } } };
// a 2012 skyline through floor-to-ceiling glass
const cityDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6ab0e8'); g.addColorStop(1, '#d8ecf8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { const w = 30 + hash(i, 1) * 50, h = H * (0.25 + hash(i, 2) * 0.6), x = i * 42 - 10; c.fillStyle = ['#8aa0b8', '#a8b8c8', '#7a90a8', '#b8c8d8'][i % 4]; c.fillRect(x, H - h, w, h); c.fillStyle = 'rgba(255,255,255,0.45)'; for (let y = H - h + 8; y < H; y += 14) c.fillRect(x + 4, y, w - 8, 5); }
  c.fillStyle = '#5a8a9a'; c.fillRect(0, H * 0.94, W, H * 0.06); };
const auctionDraw = (c, W, H) => { c.fillStyle = '#5a1a22'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8a03a'; c.lineWidth = 10; c.strokeRect(10, 10, W - 20, H - 20); letter(c, 'SUBASTA', W / 2, H * 0.42, H * 0.36, '#f0d080', SERIF); letter(c, 'objetos de coleccionista', W / 2, H * 0.78, H * 0.14, '#f0d080', SERIF, 700); };
const paddleDraw = (n) => (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a1a1a'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); letter(c, String(n), W / 2, H / 2 + 4, H * 0.5, '#1a1a1a'); };
const clapDraw = (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 20); c.beginPath(); c.moveTo(10, H / 2); c.lineTo(W - 10, H / 2); c.moveTo(W / 2, H / 2); c.lineTo(W / 2, H - 10); c.stroke();
  letter(c, 'DESIERTO', W / 2, H * 0.28, 40, '#ffffff', MONO, 700); letter(c, 'ESC. 1', W * 0.27, H * 0.74, 34, '#ffffff', MONO, 700); letter(c, 'TOMA 27', W * 0.73, H * 0.74, 34, '#ffffff', MONO, 700); };
const chairDraw = (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); letter(c, 'DIRECTOR', W / 2, H / 2 + 3, H * 0.5, '#ffffff'); };
const typePage = (n) => (c, W, H) => { c.fillStyle = '#fbf8ec'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a3a3a'; for (let i = 0; i < n; i++) c.fillRect(16, 16 + i * 14, W - 32 - hash(i, 7) * 60, 6); };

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
    else if (kind === 'smoke') { c.fillStyle = 'rgba(90,90,96,0.85)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 16, 0, 7); c.fill(); } }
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
const CARDBOARD = () => toonMat('#ffffff', { map: texOf(mkCanvas(128, 128, CARD_IN)), side: THREE.DoubleSide });
// the certificate package: an open-top card box with four flaps (userData.flaps: hinge pivots, rotation.x / z),
// printed outside, plain card inside, and the certificate lying at the bottom (userData.cert)
function toyBox(certTex) {
  const g = new THREE.Group(), W = 0.5, H = 0.3, D = 0.36, th = 0.008;
  const inM = CARDBOARD(), prM = toonMat('#ffffff', { map: texOf(mkCanvas(512, 320, boxDraw)) });
  const sideM = toonMat('#ffffff', { map: texOf(mkCanvas(256, 320, (c, w, h) => { boxDraw(c, w * 2, h); })) });
  g.add(box(W, th, D, inM, 0, th / 2, 0, 0.004));
  for (const s of [-1, 1]) {
    g.add(box(W, H, th, inM, 0, H / 2, s * D / 2, 0.004));
    const f = plane(W, H, prM, 0, H / 2, s * (D / 2 + th / 2 + 0.001)); if (s < 0) f.rotation.y = Math.PI; g.add(f);
    g.add(box(th, H, D, inM, s * W / 2, H / 2, 0, 0.004));
    const e = plane(D, H, sideM, s * (W / 2 + th / 2 + 0.001), H / 2, 0); e.rotation.y = s * Math.PI / 2; g.add(e);
  }
  const flaps = [];
  for (const [ax, s, len, wid] of [['x', 1, D * 0.5, W], ['x', -1, D * 0.5, W], ['z', 1, W * 0.5, D], ['z', -1, W * 0.5, D]]) {
    const pv = new THREE.Group(); g.add(pv);
    if (ax === 'x') { pv.position.set(0, H, s * D / 2); const f = box(wid, th, len, inM, 0, 0, -s * len / 2, 0.004); pv.add(f); }
    else { pv.position.set(s * W / 2, H, 0); const f = box(len, th, wid, inM, -s * len / 2, 0, 0, 0.004); pv.add(f); }
    pv.userData = { ax, s }; flaps.push(pv);
  }
  const cert = plane(0.4, 0.27, toonMat('#ffffff', { map: certTex }), 0, th + 0.004, 0); cert.rotation.x = -Math.PI / 2; g.add(cert);
  g.userData.flaps = flaps; g.userData.cert = cert; g.userData.H = H;
  return g;
}
// open the flaps: k 0 = closed flat over the top, 1 = folded right out
function setFlaps(b, k) { for (const pv of b.userData.flaps) { const { ax, s } = pv.userData; const a = k * 2.3; if (ax === 'x') pv.rotation.set(-s * a, 0, 0); else pv.rotation.set(0, 0, s * a); } }
// Christmas paper round the box, with a ribbon and a bow
function wrapper(tex) {
  const g = new THREE.Group(), m = toonMat('#ffffff', { map: tex });
  g.add(box(0.53, 0.33, 0.39, m, 0, 0.165, 0, 0.01));
  const rib = toonMat('#ffd43b');
  g.add(box(0.07, 0.335, 0.395, rib, 0, 0.165, 0, 0)); g.add(box(0.535, 0.335, 0.07, rib, 0, 0.165, 0, 0));
  for (const s of [-1, 1]) { const l = outline(mesh(new THREE.ConeGeometry(0.06, 0.13, 6), rib), 0.006); l.rotation.z = s * Math.PI / 2; l.position.set(s * 0.065, 0.36, 0); g.add(l); }
  const kn = outline(mesh(new THREE.SphereGeometry(0.03, 8, 6), rib), 0.004); kn.position.y = 0.36; g.add(kn);
  return g;
}
// a generic little action figure (about 10 cm): a coloured suit, a round head, a helmet or hair
function figure(col, hair = '#3a2a1a', helmet = false) {
  const g = new THREE.Group(), sm = toonMat(col), dk = toonMat(new THREE.Color(col).multiplyScalar(0.7).getStyle());
  for (const s of [-1, 1]) { g.add(cylM(0.009, 0.009, 0.045, dk, s * 0.011, 0.022, 0, 0.002)); const a = cylM(0.007, 0.007, 0.04, sm, s * 0.028, 0.072, 0, 0.002); a.rotation.z = s * 0.25; g.add(a); }
  g.add(cylM(0.02, 0.018, 0.05, sm, 0, 0.07, 0, 0.003)); g.add(box(0.042, 0.006, 0.03, '#2a2a2a', 0, 0.05, 0, 0));
  const hd = outline(mesh(new THREE.SphereGeometry(0.018, 12, 10), toonMat('#f2dcc4')), 0.002); hd.position.y = 0.112; g.add(hd);
  if (helmet) { const h = outline(mesh(new THREE.SphereGeometry(0.023, 12, 10), glowMat('#cfe8ff', { transparent: true, opacity: 0.45 })), 0.002); h.position.y = 0.113; g.add(h); }
  else { const h = mesh(new THREE.SphereGeometry(0.019, 12, 8, 0, Math.PI * 2, 0, 1.3), toonMat(hair)); h.position.set(0, 0.115, -0.003); g.add(h); }
  return g;
}
const FIGS = [['#d8322a', '#3a2a1a'], ['#2a6ac8', '#c8903a', true], ['#f0c040', '#2a1e14'], ['#3a9a5a', '#8a4a2a', true]];
// a figure on its card, in a plastic bubble, for the shop shelves
function blister(i) {
  const g = new THREE.Group(); const [col, hair, hel] = FIGS[i % 4];
  g.add(box(0.13, 0.19, 0.006, ['#2a4aa8', '#c8322a', '#2a8a5a', '#7a3aa8'][i % 4], 0, 0.095, 0, 0.003));
  g.add(box(0.11, 0.03, 0.007, '#ffd43b', 0, 0.165, 0.001, 0));
  const f = figure(col, hair, hel); f.position.set(0, 0.025, 0.02); f.scale.setScalar(1.1); g.add(f);
  const b = mesh(new THREE.BoxGeometry(0.09, 0.14, 0.04), new THREE.MeshBasicMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.22, depthWrite: false }), { cast: false }); b.position.set(0, 0.09, 0.022); g.add(b);
  return g;
}
// a toy rocket, the kind on every 1950s shelf: white, red nose and fins, a porthole
function rocket() {
  const g = new THREE.Group();
  const body = cylM(0.055, 0.06, 0.34, '#f4f0e8', 0, 0, 0, 0.006); body.rotation.z = Math.PI / 2; g.add(body);
  const nose = outline(mesh(new THREE.ConeGeometry(0.055, 0.14, 20), toonMat('#d8322a')), 0.006); nose.rotation.z = -Math.PI / 2; nose.position.x = 0.24; g.add(nose);
  for (let i = 0; i < 3; i++) { const fin = box(0.1, 0.008, 0.07, '#d8322a', -0.14, 0, 0, 0.004); const p = new THREE.Group(); p.rotation.x = i * Math.PI * 2 / 3; fin.position.set(-0.14, 0.075, 0); fin.rotation.x = Math.PI / 2; p.add(fin); g.add(p); }
  const pt = outline(mesh(new THREE.CircleGeometry(0.025, 16), toonMat('#6ac8f0')), 0.004); pt.position.set(0.06, 0, 0.058); g.add(pt);
  const fl = mesh(new THREE.ConeGeometry(0.04, 0.1, 10), glowMat('#ffb040', { transparent: true, opacity: 0.85 }), { cast: false }); fl.rotation.z = Math.PI / 2; fl.position.x = -0.23; g.add(fl); g.userData.flame = fl;
  return g;
}
// a typewriter, with the page rising out of the roller (userData.page: its material)
function typewriter() {
  const g = new THREE.Group();
  g.add(box(0.46, 0.1, 0.36, '#3a5a4a', 0, 0.05, 0, 0.008)); g.add(box(0.44, 0.06, 0.16, '#2e4a3c', 0, 0.13, -0.08, 0.006));
  for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) { const key = cylM(0.012, 0.012, 0.012, '#f4f0e8', -0.17 + k * 0.038 + (r % 2) * 0.012, 0.11 + r * 0.012, 0.13 - r * 0.035, 0.002); g.add(key); }
  const roll = cylM(0.03, 0.03, 0.5, '#1a1a1a', 0, 0.19, -0.1, 0.004); roll.rotation.z = Math.PI / 2; g.add(roll);
  const pm = toonMat('#ffffff', { map: texOf(mkCanvas(128, 160, typePage(1))), side: THREE.DoubleSide });
  const page = plane(0.24, 0.3, pm, 0, 0.33, -0.13); page.rotation.x = -0.25; g.add(page); g.userData.page = page; g.userData.pm = pm;
  return g;
}
function moneyBrick() { const g = new THREE.Group(); g.add(box(0.17, 0.04, 0.08, '#8acb7a', 0, 0.02, 0, 0.003)); g.add(box(0.04, 0.042, 0.082, '#f4ecd0', 0, 0.02, 0, 0)); return g; }
function moneyPile(n = 12) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const b = moneyBrick(); b.position.set(((i % 3) - 1) * 0.18, Math.floor(i / 6) * 0.042, (Math.floor(i / 3) % 2 - 0.5) * 0.09); b.rotation.y = (hash(i, 3) - 0.5) * 0.15; g.add(b); } return g; }
function pen() { const g = new THREE.Group(); g.add(cylM(0.008, 0.008, 0.15, '#1a1a1a', 0, 0.075, 0, 0.002)); g.add(cylM(0.008, 0.001, 0.02, '#d8b84a', 0, -0.01, 0, 0)); g.add(cylM(0.009, 0.009, 0.02, '#d8b84a', 0, 0.12, 0, 0)); return g; }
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
function directorChair(tex) {
  const g = new THREE.Group(), wd = '#8a5a34';
  for (const s of [-1, 1]) { for (const r of [-1, 1]) { const l = box(0.04, 0.62, 0.04, wd, s * 0.25, 0.3, 0, 0.004); l.rotation.x = r * 0.55; g.add(l); } g.add(box(0.04, 0.5, 0.04, wd, s * 0.25, 0.8, -0.2, 0.004)); g.add(box(0.06, 0.04, 0.42, wd, s * 0.25, 0.68, -0.02, 0.004)); }
  g.add(box(0.5, 0.03, 0.38, '#1a1a1a', 0, 0.52, 0, 0.004));
  const back = box(0.52, 0.18, 0.03, toonMat('#ffffff', { map: tex }), 0, 0.92, -0.2, 0.004); g.add(back);
  return g;
}
function clapper(tex) { const g = new THREE.Group(); g.add(box(0.32, 0.24, 0.015, toonMat('#ffffff', { map: tex }), 0, 0.12, 0, 0.004)); const stick = new THREE.Group(); stick.position.set(-0.16, 0.25, 0); g.add(stick); stick.add(box(0.32, 0.045, 0.016, '#f4f0e8', 0.16, 0.022, 0, 0.004)); for (let i = 0; i < 4; i++) stick.add(box(0.035, 0.046, 0.017, '#1a1a1a', 0.04 + i * 0.08, 0.022, 0, 0)); g.userData.stick = stick; return g; }
function sandcastle() {
  const g = new THREE.Group(), s = '#e0c088', d = '#c8a870'; g.add(cylM(0.55, 0.62, 0.12, d, 0, 0.06, 0, 0.006)); g.add(box(0.6, 0.3, 0.6, s, 0, 0.27, 0, 0.008));
  for (const [x, z] of [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]]) { g.add(cylM(0.1, 0.12, 0.45, s, x, 0.33, z, 0.006)); const cn = outline(mesh(new THREE.ConeGeometry(0.12, 0.16, 12), toonMat(d)), 0.006); cn.position.set(x, 0.63, z); g.add(cn); }
  g.add(cylM(0.14, 0.16, 0.35, s, 0, 0.58, 0, 0.006)); g.add(cylM(0.006, 0.006, 0.3, '#5a4a3a', 0, 0.9, 0, 0)); g.add(plane(0.14, 0.09, toonMat('#d8322a', { side: THREE.DoubleSide }), 0.07, 1.0, 0));
  return g;
}
// a dial telephone and its handset
function phoneBase() { const g = new THREE.Group(); g.add(box(0.22, 0.09, 0.24, '#1a1a1a', 0, 0.045, 0, 0.005)); const top = cylM(0.1, 0.11, 0.06, '#1a1a1a', 0, 0.11, 0.02, 0.004); g.add(top); const dial = cylM(0.06, 0.06, 0.01, '#f4f0e8', 0, 0.1, 0.11, 0.003); dial.rotation.x = 1.0; g.add(dial); return g; }
function handset() { const g = new THREE.Group(); g.add(box(0.04, 0.2, 0.035, '#1a1a1a', 0, 0, 0, 0.004)); for (const s of [-1, 1]) g.add(cylM(0.032, 0.032, 0.04, '#1a1a1a', 0, s * 0.1, 0.02, 0.004)); return g; }
function tvSet(scrMat) { const g = new THREE.Group(); g.add(box(0.5, 0.4, 0.4, '#8a5a34', 0, 0.2, 0, 0.008)); const s = plane(0.36, 0.28, scrMat, -0.04, 0.21, 0.201); g.add(s); g.add(box(0.06, 0.3, 0.01, '#3a2a1a', 0.19, 0.2, 0.2, 0)); for (const s2 of [-1, 1]) { const a = cylM(0.005, 0.005, 0.4, '#c8c8c8', s2 * 0.1, 0.55, 0, 0); a.rotation.z = s2 * 0.5; g.add(a); } g.userData.screen = s; return g; }
// a cinema projector with two big reels and a lens (userData.reels)
function projector() {
  const g = new THREE.Group(); g.add(cylM(0.12, 0.16, 1.0, '#3a3a44', 0, 0.5, 0, 0.008)); g.add(box(0.5, 0.45, 0.9, '#5a6a7a', 0, 1.2, 0, 0.01));
  const lens = cylM(0.09, 0.08, 0.3, '#1a1a1e', 0, 1.2, 0.58, 0.006); lens.rotation.x = Math.PI / 2; g.add(lens);
  const reels = [];
  for (const [y, z] of [[1.95, -0.25], [0.95, -0.25]]) { const r = new THREE.Group(); r.position.set(0.3, y, z); g.add(r); const d = cylM(0.42, 0.42, 0.05, '#9aa0a8', 0, 0, 0, 0.008); d.rotation.z = Math.PI / 2; r.add(d); for (let k = 0; k < 3; k++) { const sp = box(0.06, 0.7, 0.05, '#5a6068', 0.03, 0, 0, 0); sp.rotation.x = k * Math.PI / 3; r.add(sp); } reels.push(r); }
  g.add(box(0.06, 1.2, 0.06, '#3a3a44', 0.3, 1.45, -0.25, 0.004)); g.userData.reels = reels; return g;
}
function register() { const g = new THREE.Group(); g.add(box(0.5, 0.22, 0.45, '#c8a03a', 0, 0.11, 0, 0.008)); const k = box(0.46, 0.2, 0.2, '#b8902a', 0, 0.28, 0.05, 0.006); k.rotation.x = -0.5; g.add(k);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) g.add(cylM(0.018, 0.018, 0.02, '#f4f0e8', -0.16 + i * 0.08, 0.33 + r * 0.04, 0.09 - r * 0.06, 0.002));
  const top = box(0.3, 0.14, 0.08, '#1a1a1a', 0, 0.48, -0.12, 0.004); g.add(top); const drawer = box(0.46, 0.08, 0.4, '#a8822a', 0, 0.04, 0.03, 0.004); g.add(drawer); g.userData.drawer = drawer; return g; }
function gavel() { const g = new THREE.Group(); g.add(cylM(0.012, 0.014, 0.28, '#6a3a1e', 0, 0.14, 0, 0.003)); const h = cylM(0.035, 0.035, 0.13, '#7a4422', 0, 0.29, 0, 0.004); h.rotation.z = Math.PI / 2; g.add(h); return g; }
function paddle(tex) { const g = new THREE.Group(); g.add(cylM(0.012, 0.012, 0.2, '#6a3a1e', 0, 0.1, 0, 0.003)); g.add(box(0.2, 0.2, 0.01, toonMat('#ffffff', { map: tex }), 0, 0.3, 0, 0.004)); return g; }
function pedestal() { const g = new THREE.Group(); g.add(box(0.7, 0.08, 0.7, '#2a1a14', 0, 0.04, 0, 0.006)); g.add(box(0.56, 1.0, 0.56, '#f4ecd8', 0, 0.58, 0, 0.01)); g.add(box(0.66, 0.06, 0.66, '#7a1a2a', 0, 1.11, 0, 0.006)); return g; }
function easel(tex) { const g = new THREE.Group(); for (const s of [-1, 1]) { const l = box(0.04, 1.8, 0.04, '#8a5a34', s * 0.35, 0.9, 0, 0.004); l.rotation.z = -s * 0.12; g.add(l); } const b = box(0.04, 1.6, 0.04, '#8a5a34', 0, 0.8, -0.35, 0.004); b.rotation.x = -0.25; g.add(b);
  g.add(box(0.9, 0.04, 0.12, '#8a5a34', 0, 0.75, 0.04, 0.004)); const bd = box(0.86, 0.66, 0.02, toonMat('#ffffff', { map: tex }), 0, 1.12, 0.06, 0.006); bd.rotation.x = -0.08; g.add(bd); return g; }
// the factory conveyor: a belt that runs (userData.tex.offset), on legs, with rollers
function conveyor(len = 6) {
  const g = new THREE.Group(), bt = texOf(mkCanvas(64, 64, (c, W, H) => { c.fillStyle = '#3a3a40'; c.fillRect(0, 0, W, H); c.fillStyle = '#4a4a52'; c.fillRect(0, 0, W, 12); })); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(len * 3, 1);
  const belt = mesh(new THREE.BoxGeometry(len, 0.06, 0.7), toonMat('#ffffff', { map: bt })); belt.position.y = 0.9; g.add(outline(belt, 0.008));
  for (const s of [-1, 1]) g.add(box(len, 0.12, 0.05, '#c8a03a', 0, 0.92, s * 0.38, 0.006));
  for (let i = 0; i <= len; i += 1.5) for (const s of [-1, 1]) g.add(box(0.06, 0.88, 0.06, '#5a5a64', -len / 2 + i, 0.44, s * 0.32, 0.004));
  g.userData.tex = bt; return g;
}
// a machine: a boxy press with lights and a piston (userData.piston)
function machine(col = '#4a7ab8') { const g = new THREE.Group(); g.add(box(1.4, 2.2, 1.2, col, 0, 1.1, 0, 0.012)); g.add(box(1.0, 0.5, 0.9, '#2a2a30', 0, 2.45, 0, 0.008)); const p = new THREE.Group(); p.position.set(0, 1.05, 0.9); g.add(p); p.add(box(0.5, 0.2, 0.5, '#9aa0a8', 0, 0, 0, 0.006)); p.add(cylM(0.06, 0.06, 0.8, '#c8c8d0', 0, 0.45, 0, 0.004));
  g.add(box(1.0, 0.1, 0.9, '#3a3a40', 0, 0.85, 0.75, 0.006)); const lights = [0, 1, 2].map((i) => { const l = mesh(new THREE.SphereGeometry(0.06, 10, 8), glowMat(['#ff4a4a', '#ffd43b', '#4aff6a'][i]), { cast: false }); l.position.set(-0.4 + i * 0.4, 1.95, 0.61); g.add(l); return l; });
  g.userData.piston = p; g.userData.lights = lights; return g; }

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
  const O = { home: V(0, 0, 0), study: V(-3000, 0, 0), board: V(3000, 0, 0), office: V(6000, 0, 0), desert: V(0, 0, 3000), beach: V(-3000, 0, 3000),
    cinema: V(3000, 0, 3000), booth: V(-6000, 0, 0), store: V(0, 0, -3000), factory: V(-3000, 0, -3000), street: V(3000, 0, -3000), modern: V(6000, 0, -3000), auction: V(6000, 0, 3000) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const W3 = (s, x, y, z) => V(...at(s, x, y, z));
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const sky = K.sky(scene, {});
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { o.position.set(cam.position.x + off[0], cam.position.y + off[1], cam.position.z + off[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const TEX = Object.fromEntries(['heart', 'star', 'q', 'excl', 'note', 'zz', 'anger', 'sweat', 'bulb', 'glow', 'spark', 'smoke', 'bill', 'clock', 'check', 'cross', 'conf', 'drop', 'ray', 'gull', 'sand', 'scrap', 'scrap2', 'petal'].map((k) => [k, spriteTex(k)]));
  const sun = follow(mesh(new THREE.CircleGeometry(14, 32), new THREE.MeshBasicMaterial({ color: '#fff4d0', fog: false }), { cast: false }), [120, 70, -300], true); scene.add(sun);
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#ffe0a0', transparent: true, opacity: 0.6, depthWrite: false, fog: false })); sunGlow.scale.setScalar(110); follow(sunGlow, [120, 70, -299]); scene.add(sunGlow);
  const daySky = (a = '#3a7ac9', b = '#a9d0ee', c = '#fff0d0') => () => { sky.visible = true; sky.setColors(a, b, c); sun.visible = true; sunGlow.visible = true; };
  const indoor = () => { sky.visible = false; sun.visible = false; sunGlow.visible = false; };

  // ---------------------------------------------------------------- effects
  const sprites = Array.from({ length: 140 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.heart, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.col) s.material.color.set(o.col); return s; };
  const LIGHTS = Array.from({ length: 6 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };

  // ---------------------------------------------------------------- textures that change
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tex = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tex.needsUpdate = true; } }; };
  const contractD = dyn(512, 512), calD = dyn(384, 320), tvD = dyn(256, 192), pageD = dyn(128, 160);
  const certTex = texOf(mkCanvas(512, 346, certDraw));
  const giftTexes = [texOf(mkCanvas(256, 256, giftDraw('#c8322a', '#e8584a', 3))), texOf(mkCanvas(256, 256, giftDraw('#2a7a4a', '#3a9a5a', 7))), texOf(mkCanvas(256, 256, giftDraw('#2a4aa8', '#3a6ac8', 11))), texOf(mkCanvas(256, 256, giftDraw('#c8a02a', '#e8c04a', 13)))];

  // ================================================================ the living room, Christmas morning 1977
  const hm = G.home;
  function xmasTree(s = 1, seed = 1) {
    const g = new THREE.Group();
    g.add(cylM(0.09, 0.12, 0.5, '#5a3a22', 0, 0.25, 0, 0.006)); g.add(box(0.5, 0.3, 0.5, '#c8322a', 0, 0.15, 0, 0.008));
    const greens = ['#1e6a3a', '#24763f', '#2a8048'];
    for (let i = 0; i < 5; i++) { const cn = outline(mesh(new THREE.ConeGeometry(1.0 - i * 0.17, 0.75, 12), toonMat(greens[i % 3])), 0.012); cn.position.y = 0.75 + i * 0.42; g.add(cn); }
    const cols = ['#ff4a4a', '#ffd43b', '#4ac8ff', '#ff9a3a']; g.userData.bulbs = [];
    for (let i = 0; i < 46; i++) {
      const y = 0.55 + hash(i + seed, 1) * 2.0, rr = (1.0 - (y - 0.45) / 2.6) * 0.92, a = hash(i + seed, 2) * 6.283;
      if (i % 2) { const o = outline(mesh(new THREE.SphereGeometry(0.06, 10, 8), toonMat(cols[i % cols.length])), 0.006); o.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); g.add(o); }
      else { const b = mesh(new THREE.SphereGeometry(0.035, 8, 6), glowMat(cols[(i / 2) % cols.length]), { cast: false }); b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); g.add(b); g.userData.bulbs.push(b); }
    }
    const star = mesh(new THREE.OctahedronGeometry(0.16, 0), glowMat('#ffe06a'), { cast: false }); star.position.y = 2.9; star.scale.set(1, 1.2, 0.5); g.add(star);
    // tinsel
    for (let k = 0; k < 3; k++) { const tr = mesh(new THREE.TorusGeometry(0.75 - k * 0.2, 0.02, 6, 30), toonMat('#e8e8f0'), { cast: false }); tr.rotation.x = Math.PI / 2 + 0.15; tr.position.y = 1.0 + k * 0.6; g.add(tr); }
    g.scale.setScalar(s); return g;
  }
  const TREE = { x: 2.3, z: -2.4 };
  {
    const floor = mesh(new THREE.PlaneGeometry(14, 12), toonMat('#ffffff', { map: P.parquetTex([4, 4]) }), { cast: false }); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; hm.add(floor);
    // the seventies: an orange shag rug, brown panelling, a mustard sofa
    const shag = texOf(mkCanvas(256, 256, (c, W, H) => { c.fillStyle = '#d8762a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { c.fillStyle = hash(i, 1) > 0.5 ? '#e88a3a' : '#c0661e'; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 3, 5); } }));
    const rug = mesh(new THREE.CircleGeometry(2.4, 40), toonMat('#ffffff', { map: shag }), { cast: false }); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, -0.2); rug.scale.set(1.3, 1, 1); hm.add(rug);
    const panel = toonMat('#ffffff', { map: texOf(mkCanvas(512, 256, (c, W, H) => { c.fillStyle = '#8a5a34'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 32) { c.fillStyle = hash(x, 1) > 0.5 ? '#7a4e2c' : '#946238'; c.fillRect(x, 0, 30, H); c.fillStyle = '#5a3a20'; c.fillRect(x + 30, 0, 2, H); } })) });
    panel.map.wrapS = THREE.RepeatWrapping; panel.map.repeat.set(4, 1);
    const wp = toonMat('#ffffff', { map: P.wallpaperTex('#e8c890', '#d0a868', [6, 2]) });
    hm.add(box(14, 1.2, 0.2, panel, 0, 0.6, -4.1, 0.01)); hm.add(box(14, 2.4, 0.2, wp, 0, 2.4, -4.1, 0.01)); hm.add(box(14, 0.08, 0.26, '#5a3a20', 0, 1.22, -3.98, 0.004));
    for (const s of [-1, 1]) { hm.add(box(0.2, 1.2, 12, panel, s * 5.6, 0.6, 0, 0.01)); hm.add(box(0.2, 2.4, 12, wp, s * 5.6, 2.4, 0, 0.01)); }
    // the window: snow outside, morning light
    const snow = texOf(mkCanvas(256, 256, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#bcd8f0'); g.addColorStop(1, '#f4f8fc'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, H * 0.7); c.quadraticCurveTo(W * 0.5, H * 0.55, W, H * 0.75); c.lineTo(W, H); c.lineTo(0, H); c.fill(); c.fillStyle = '#4a6a5a'; for (let i = 0; i < 5; i++) { const x = 20 + i * 52; c.beginPath(); c.moveTo(x, H * 0.4); c.lineTo(x - 18, H * 0.68); c.lineTo(x + 18, H * 0.68); c.fill(); } }));
    const win = plane(2.0, 1.6, glowMat('#ffffff', { map: snow }), -2.2, 1.9, -3.99); hm.add(win);
    const fm = toonMat('#f2ece0'); hm.add(box(2.2, 0.12, 0.14, fm, -2.2, 2.7, -3.95, 0.006)); hm.add(box(2.3, 0.12, 0.28, fm, -2.2, 1.1, -3.9, 0.006)); for (const s of [-1, 0, 1]) hm.add(box(0.1, 1.6, 0.12, fm, -2.2 + s * 1.0, 1.9, -3.95, 0.004)); hm.add(box(2.0, 0.08, 0.1, fm, -2.2, 1.9, -3.95, 0));
    for (const s of [-1, 1]) hm.add(box(0.5, 2.0, 0.08, '#c86a2a', -2.2 + s * 1.3, 1.95, -3.9, 0.006));
    const tree = xmasTree(1.0, 3); tree.position.set(TREE.x, 0, TREE.z); hm.add(tree); hm.userData.tree = tree;
    // presents under the tree
    for (let i = 0; i < 6; i++) { const pr = box(0.32 + hash(i, 4) * 0.2, 0.24 + hash(i, 5) * 0.16, 0.32, toonMat('#ffffff', { map: giftTexes[i % 4] }), TREE.x + Math.cos(i * 1.1) * 0.95, 0.15, TREE.z + Math.sin(i * 1.1) * 0.7 + 0.35, 0.008); pr.rotation.y = i; hm.add(pr); }
    const sofa = SW.sofa('#c8962a'); sofa.position.set(-3.2, 0, -2.6); hm.add(sofa); hm.userData.sofa = sofa;
    // a wood TV console with a set on it, a lamp, a hanging plant, a coffee table
    const tv = new THREE.Group(); tv.position.set(4.6, 0, -0.6); tv.rotation.y = -Math.PI / 2; hm.add(tv);
    tv.add(box(1.6, 0.7, 0.55, '#6a4224', 0, 0.35, 0, 0.01)); tv.add(box(0.9, 0.65, 0.5, '#8a5a34', 0, 1.02, 0, 0.01)); tv.add(plane(0.7, 0.5, toonMat('#3a4a4a'), 0, 1.04, 0.26));
    const lamp = new THREE.Group(); lamp.position.set(-4.8, 0, -3.4); lamp.add(cylM(0.18, 0.22, 0.05, '#3a3a3a', 0, 0.03, 0)); lamp.add(cylM(0.02, 0.02, 1.6, '#c8a040', 0, 0.8, 0, 0.004)); lamp.add(cylM(0.22, 0.34, 0.42, '#f0a040', 0, 1.75, 0)); hm.add(lamp);
    const ct = box(1.4, 0.4, 0.7, '#6a4224', -1.8, 0.2, 0.9, 0.01); hm.add(ct); hm.add(cylM(0.06, 0.05, 0.1, '#f4f0e8', -1.6, 0.45, 0.9, 0.003));
    for (let i = 0; i < 9; i++) { const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), toonMat(i % 2 ? '#d8322a' : '#2a7a4a'), { cast: false }); b.position.set(-4.5 + i * 1.1, 3.2 - Math.sin(i / 8 * Math.PI) * 0.35, -3.95); hm.add(b); }
    const pic = plane(0.9, 0.65, toonMat('#ffffff', { map: texOf(mkCanvas(128, 96, (c, W, H) => { c.fillStyle = '#e8a050'; c.fillRect(0, 0, W, H); c.fillStyle = '#c85a2a'; c.beginPath(); c.arc(64, 60, 26, 0, 7); c.fill(); c.strokeStyle = '#6a4a2a'; c.lineWidth = 10; c.strokeRect(0, 0, W, H); })) }), 0.6, 2.4, -3.99); hm.add(pic);
  }

  // ================================================================ the writing room, early seventies
  const sd = G.study;
  const STUDY_DESK = V(0, 0, 0);
  {
    const floor = mesh(new THREE.PlaneGeometry(10, 9), toonMat('#ffffff', { map: P.parquetTex([3, 3]) }), { cast: false }); floor.rotation.x = -Math.PI / 2; sd.add(floor);
    const wall = toonMat('#ffffff', { map: P.wallpaperTex('#c8d0b0', '#b0b898', [5, 2]) });
    sd.add(box(10, 3.4, 0.2, wall, 0, 1.7, -2.4, 0.01)); for (const s of [-1, 1]) sd.add(box(0.2, 3.4, 9, wall, s * 4.2, 1.7, 0, 0.01));
    // the corkboard of index cards and sketches
    const cork = texOf(mkCanvas(512, 256, (c, W, H) => { c.fillStyle = '#c89a62'; c.fillRect(0, 0, W, H); for (let i = 0; i < 600; i++) { c.fillStyle = hash(i, 1) > 0.5 ? '#b88a52' : '#d8aa72'; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 3, 3); }
      for (let i = 0; i < 18; i++) { const x = 14 + (i % 6) * 82 + hash(i, 4) * 10, y = 12 + Math.floor(i / 6) * 80 + hash(i, 5) * 10; c.save(); c.translate(x + 34, y + 28); c.rotate((hash(i, 6) - 0.5) * 0.2); c.fillStyle = i % 5 === 2 ? '#ffe07a' : '#fbf8ec'; c.fillRect(-34, -26, 68, 52); c.fillStyle = '#7a7a84'; for (let k = 0; k < 3; k++) c.fillRect(-26, -14 + k * 12, 52 - hash(i, k) * 20, 4); c.fillStyle = '#d8322a'; c.beginPath(); c.arc(0, -22, 4, 0, 7); c.fill(); c.restore(); }
      c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.fillStyle = '#f0a03a'; c.beginPath(); c.arc(440, 200, 30, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(440, 200, 52, 11, -0.3, 0, 7); c.stroke(); }));
    sd.add(box(3.2, 1.6, 0.05, toonMat('#ffffff', { map: cork }), -0.2, 1.95, -2.27, 0.008)); sd.add(box(3.3, 1.7, 0.03, '#6a4a2a', -0.2, 1.95, -2.29, 0.006));
    // a bookshelf, a window (California afternoon), a lamp, a wastepaper basket full of crumpled pages
    const shelf = new THREE.Group(); shelf.position.set(-3.0, 0, -2.0); sd.add(shelf); shelf.add(box(1.4, 2.4, 0.4, '#6a4224', 0, 1.2, 0, 0.01));
    for (let r = 0; r < 4; r++) { shelf.add(box(1.3, 0.04, 0.38, '#5a3a20', 0, 0.3 + r * 0.55, 0.02, 0)); for (let b = 0; b < 9; b++) shelf.add(box(0.1, 0.36 + hash(b, r) * 0.1, 0.28, ['#c8322a', '#2a5aa8', '#e8c040', '#3a8a5a', '#8a5a3a', '#f4ecd8'][(b + r) % 6], -0.55 + b * 0.135, 0.5 + r * 0.55, 0.04, 0.003)); }
    const view = texOf(mkCanvas(256, 256, laDraw)); sd.add(plane(1.5, 1.5, glowMat('#ffffff', { map: view }), 2.6, 1.9, -2.29));
    const wf = toonMat('#f2ece0'); sd.add(box(1.7, 0.1, 0.12, wf, 2.6, 2.65, -2.25, 0.004)); sd.add(box(1.8, 0.1, 0.22, wf, 2.6, 1.15, -2.22, 0.004)); for (const s of [-1, 1]) sd.add(box(0.1, 1.5, 0.12, wf, 2.6 + s * 0.8, 1.9, -2.25, 0.004));
    // the desk: you sit behind it, facing the room (+z)
    const dk = new THREE.Group(); dk.position.copy(STUDY_DESK); sd.add(dk);
    dk.add(box(1.8, 0.08, 0.85, '#7a4a28', 0, 0.76, 0, 0.01)); for (const s of [-1, 1]) dk.add(box(0.45, 0.72, 0.8, '#6a4224', s * 0.65, 0.36, 0, 0.01));
    dk.add(box(0.9, 0.7, 0.04, '#6a4224', 0, 0.4, 0.38, 0.006));
    const tw = typewriter(); tw.position.set(0.05, 0.8, -0.02); tw.rotation.y = Math.PI; dk.add(tw); sd.userData.tw = tw;
    tw.userData.page.material = toonMat('#ffffff', { map: pageD.tex, side: THREE.DoubleSide });
    const dl = new THREE.Group(); dl.position.set(-0.7, 0.8, -0.2); dk.add(dl); dl.add(cylM(0.1, 0.12, 0.04, '#2a4a3a', 0, 0.02, 0)); const arm = cylM(0.015, 0.015, 0.5, '#2a4a3a', 0, 0.26, 0, 0.003); arm.rotation.z = 0.3; dl.add(arm); const sh = cylM(0.06, 0.14, 0.16, '#2a6a4a', -0.1, 0.52, 0.08, 0.005); sh.rotation.x = 0.6; dl.add(sh);
    dk.add(cylM(0.05, 0.045, 0.11, '#e8e0cc', 0.68, 0.86, 0.15, 0.003));
    for (let i = 0; i < 5; i++) dk.add(box(0.22, 0.004, 0.3, '#fbf8ec', 0.6 + hash(i, 1) * 0.05, 0.805 + i * 0.004, -0.1 + hash(i, 2) * 0.04, 0));
    for (let i = 0; i < 6; i++) { const b = outline(mesh(new THREE.IcosahedronGeometry(0.07, 0), toonMat('#fbf8ec')), 0.005); b.position.set(0.9 + hash(i, 3) * 0.9, 0.07, 0.3 + hash(i, 4) * 0.8); sd.add(b); }
    const chair = new THREE.Group(); chair.position.set(0, 0, -0.75); sd.add(chair); chair.add(box(0.55, 0.08, 0.5, '#3a2a1e', 0, 0.5, 0, 0.006)); chair.add(box(0.55, 0.6, 0.08, '#3a2a1e', 0, 0.85, -0.24, 0.006)); chair.add(cylM(0.04, 0.04, 0.46, '#2a2a2a', 0, 0.23, 0, 0.004));
    // years later: the framed contract on the wall
    const fr = new THREE.Group(); fr.position.set(1.3, 2.0, -2.27); sd.add(fr); fr.visible = false; sd.userData.frame = fr;
    fr.add(box(0.7, 0.86, 0.04, '#c8a03a', 0, 0, 0, 0.006)); fr.add(plane(0.58, 0.72, toonMat('#ffffff', { map: texOf(mkCanvas(256, 320, (c, W, H) => { contractDraw(1, 1)(c, 512, 512); })) }), 0, 0, 0.025));
  }

  // ================================================================ the boardroom of a big studio
  const bd = G.board;
  const DESKS3 = [V(-20, 0, 0), V(-24, 0, 0), V(-28, 0, 0)];
  {
    const floor = mesh(new THREE.PlaneGeometry(60, 14), toonMat('#5a4a3e'), { cast: false }); floor.rotation.x = -Math.PI / 2; floor.position.x = -14; bd.add(floor);
    const rug = flat(3.6, 7.4, '#3a5a4a', 0, 0.012, -1.2); bd.add(rug);
    const wood = toonMat('#ffffff', { map: texOf(mkCanvas(256, 256, (c, W, H) => { c.fillStyle = '#6a4224'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 64) { c.fillStyle = '#5a361c'; c.fillRect(x, 0, 4, H); c.fillStyle = '#7a4e2c'; c.fillRect(x + 8, 8, 48, H - 16); } })) });
    wood.map.wrapS = THREE.RepeatWrapping; wood.map.repeat.set(6, 1);
    bd.add(box(9, 3.6, 0.2, wood, 0, 1.8, -5.6, 0.01)); bd.add(box(0.2, 3.6, 10, wood, -3.6, 1.8, -1, 0.01));
    // the window wall with blinds
    const blinds = texOf(mkCanvas(64, 256, (c, W, H) => { c.fillStyle = '#e8ecf0'; c.fillRect(0, 0, W, H); c.fillStyle = '#b8c0c8'; for (let y = 0; y < H; y += 12) c.fillRect(0, y, W, 4); }));
    blinds.wrapS = THREE.RepeatWrapping; blinds.repeat.set(6, 1);
    const bl = plane(9, 2.6, glowMat('#ffffff', { map: blinds }), 3.6, 2.0, -1); bl.rotation.y = -Math.PI / 2; bd.add(bl); bd.add(box(0.2, 0.7, 10, wood, 3.7, 0.35, -1, 0.01)); bd.add(box(0.2, 0.3, 10, wood, 3.7, 3.45, -1, 0.01));
    // the long table and its chairs
    bd.add(box(1.6, 0.08, 5.2, '#3a2418', 0, 0.76, -1.4, 0.012)); for (const z of [-3.6, 0.8]) bd.add(box(0.5, 0.72, 0.5, '#2a1a10', 0, 0.36, z, 0.008));
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const ch = new THREE.Group(); ch.position.set(s * 1.15, 0, -2.6 + i * 1.3); ch.rotation.y = -s * Math.PI / 2; bd.add(ch); ch.add(box(0.5, 0.08, 0.5, '#1e1e24', 0, 0.48, 0, 0.006)); ch.add(box(0.5, 0.75, 0.08, '#1e1e24', 0, 0.9, -0.25, 0.006)); ch.add(cylM(0.04, 0.04, 0.46, '#2a2a2a', 0, 0.23, 0, 0.004)); }
    for (let i = 0; i < 5; i++) { bd.add(cylM(0.04, 0.035, 0.12, '#e8f4ff', (i % 2 ? 0.5 : -0.5), 0.86, -3.0 + i * 0.8, 0.003)); bd.add(box(0.24, 0.006, 0.32, '#fbf8ec', (i % 2 ? -0.45 : 0.45), 0.805, -2.8 + i * 0.75, 0)); }
    bd.add(cylM(0.08, 0.06, 0.26, '#cfe8f8', 0, 0.93, -1.2, 0.004));
    const pt = plane(1.4, 1.0, toonMat('#ffffff', { map: texOf(mkCanvas(128, 96, (c, W, H) => { c.fillStyle = '#7aa0c8'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8d8a8'; c.fillRect(0, H * 0.6, W, H * 0.4); c.fillStyle = '#3a6a3a'; c.beginPath(); c.arc(30, 60, 20, 0, 7); c.fill(); c.strokeStyle = '#c8a03a'; c.lineWidth = 10; c.strokeRect(0, 0, W, H); })) }), -1.6, 2.2, -5.49); bd.add(pt);
    const plant = WR.palm(4, 0.3); plant.position.set(2.8, 0, -4.8); bd.add(plant); bd.add(cylM(0.32, 0.26, 0.55, '#c8622a', 2.8, 0.28, -4.8, 0.008));
    const es = easel(texOf(mkCanvas(256, 200, sketchDraw))); es.position.set(-1.2, 0, -4.6); es.rotation.y = 0.35; bd.add(es);
    // three desks of three studios for the rejections: walnut, grey steel, green leather; each with the script
    DESKS3.forEach((p, i) => { const top = box(2.4, 0.1, 1.6, ['#6a4224', '#8a9098', '#2a5a3a'][i], p.x, 0.74, p.z, 0.01); bd.add(top); bd.add(box(2.2, 0.7, 1.4, ['#5a361c', '#6a7078', '#3a2a1e'][i], p.x, 0.35, p.z, 0.008));
      const sc = plane(0.42, 0.58, toonMat('#ffffff', { map: texOf(mkCanvas(256, 352, scriptDraw)) }), p.x, 0.8, p.z); sc.rotation.set(-Math.PI / 2, 0, 0.15 - i * 0.12); bd.add(sc);
      bd.add(cylM(0.05, 0.04, 0.1, ['#ffffff', '#c8322a', '#f4e8d0'][i], p.x + 0.55, 0.85, p.z - 0.3, 0.003)); bd.add(box(0.3, 0.02, 0.2, '#1a1a1a', p.x - 0.6, 0.8, p.z + 0.35, 0.003)); });
  }

  // ================================================================ the office of the studio that says yes (Los Angeles)
  const of = G.office;
  {
    const fl = mesh(new THREE.PlaneGeometry(12, 10), toonMat('#e8dcc0'), { cast: false }); fl.rotation.x = -Math.PI / 2; of.add(fl);
    of.add(flat(5, 3.2, '#c87a4a', 0, 0.01, -0.8));
    of.add(box(12, 3.6, 0.2, '#f2e8d0', 0, 1.8, -3.8, 0.01)); for (const sx of [-1, 1]) of.add(box(0.2, 3.6, 9, '#f2e8d0', sx * 4.4, 1.8, 0, 0.01));
    const win = plane(8, 2.6, glowMat('#ffffff', { map: texOf(mkCanvas(1024, 384, laDraw)) }), 0, 2.0, -3.68); of.add(win);
    for (let i = 0; i < 5; i++) of.add(box(0.1, 2.6, 0.1, '#f8f4e8', -4 + i * 2, 2.0, -3.62, 0.004));
    const desk = new THREE.Group(); desk.position.set(0, 0, -1.0); of.add(desk); desk.add(box(2.4, 0.1, 1.0, '#3a2418', 0, 0.78, 0, 0.01)); desk.add(box(2.3, 0.72, 0.1, '#4a3020', 0, 0.38, 0.42, 0.008));
    desk.add(box(0.28, 0.1, 0.22, '#e8e4dc', -0.9, 0.88, -0.25, 0.006)); desk.add(cylM(0.05, 0.05, 0.12, '#c8a03a', 0.95, 0.89, -0.3, 0.003));
    const plant = WR.palm(4, 0.32); plant.position.set(3.4, 0, -3); of.add(plant); of.add(cylM(0.35, 0.28, 0.6, '#c8622a', 3.4, 0.3, -3, 0.008));
    for (const [x, col] of [[-3.0, '#2a5a8a'], [-1.9, '#c8322a']]) { of.add(box(0.8, 1.1, 0.04, '#e8e0cc', x, 2.2, -3.66, 0.006)); of.add(box(0.6, 0.8, 0.02, col, x, 2.2, -3.63, 0)); }
    for (const z of [-1.8, 0.0]) { const ch = new THREE.Group(); ch.position.set(0, 0, z); of.add(ch); ch.userData.z = z; ch.add(box(0.6, 0.1, 0.55, z < -1 ? '#5a2a1a' : '#a8603a', 0, 0.5, 0, 0.006)); ch.add(box(0.6, 0.75, 0.1, z < -1 ? '#5a2a1a' : '#a8603a', 0, 0.9, (z < -1 ? -0.27 : 0.27), 0.006)); ch.add(cylM(0.04, 0.04, 0.46, '#2a2a2a', 0, 0.23, 0, 0.004)); }
    const bn = bin(); bn.position.set(1.6, 0, -1.3); of.add(bn); of.userData.bin = bn;
    of.add(box(0.7, 1.4, 0.5, '#7a8a7a', -3.6, 0.7, -3.2, 0.01));
  }
  const ODESK = V(0, 0.83, -1.0);

  // ================================================================ the desert shoot, 1976: sand, domed huts, a canopy, the camera, a truck
  const dt = G.desert;
  const CANOPY = { x: 3.2, z: -2.6 };
  {
    K.ground(dt, { size: 600, base: '#e2bc80', specks: ['#d4aa6a', '#ecc890', '#c89a5a', '#f0d4a0'], n: 2600, repeat: 70, seed: 8 });
    A.snowHills(dt, { seed: 5, n: 14, dist: 70, arc: Math.PI * 1.6, center: 0, h: [5, 12], color: '#e8c890', shade: '#d8b070' });
    F.mesas(dt, { seed: 4, n: 12, dist: 240, arc: Math.PI * 1.4, center: 0, color: '#c8905a', band: '#b07a48', cap: '#d8a870' });
    for (const [x, z, s] of [[-9, -12, 1], [8, -16, 1.2], [-15, -20, 0.9]]) { const a = WR.adobe({ w: 5 * s, d: 4 * s, h: 3 * s, color: '#ecdcc0', seed: x | 0 }); a.position.set(x, 0, z); a.rotation.y = x * 0.1; dt.add(a);
      const dome = outline(mesh(new THREE.SphereGeometry(1.6 * s, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), toonMat('#f4ead4')), 0.012); dome.position.set(x, 3 * s, z); dt.add(dome); }
    const tr = K.oldTruck({ paint: '#c8c0a8', trim: '#3a3a3a' }).group; tr.position.set(-6.5, 0, -5); tr.rotation.y = 0.6; dt.add(tr);
    for (let i = 0; i < 4; i++) { const cr = K.crate('FILM', { w: 0.7, h: 0.45, d: 0.5 }); cr.position.set(-3.6 + (i % 2) * 0.75, (i > 1 ? 0.45 : 0), -3.2); dt.add(cr); }
    WR.rocks(dt, [[-4, -8, 1.2], [6, -9, 0.9], [-12, -3, 1.6], [12, -6, 1.3]], '#c89a6a');
    // cables across the sand
    for (let i = 0; i < 6; i++) { const cb = cylM(0.02, 0.02, 1.6, '#1a1a1a', -1.6 + i * 0.9, 0.02, 0.4 + Math.sin(i) * 0.4, 0); cb.rotation.set(0, i * 0.7, Math.PI / 2); dt.add(cb); }
  }
  // the canopy over the crew: four poles and a cloth that flaps (and tears away)
  const canopy = new THREE.Group(); canopy.position.set(CANOPY.x, 0, CANOPY.z); dt.add(canopy);
  { for (const [x, z] of [[-1.4, -1.1], [1.4, -1.1], [-1.4, 1.1], [1.4, 1.1]]) canopy.add(cylM(0.04, 0.04, 2.4, '#8a6a4a', x, 1.2, z, 0.004));
    const cl = new THREE.Group(); cl.position.set(-1.4, 2.4, 0); canopy.add(cl); canopy.userData.cloth = cl;
    const geo = new THREE.PlaneGeometry(2.9, 2.3, 8, 6); geo.rotateX(-Math.PI / 2); geo.translate(1.45, 0, 0);
    const cm = mesh(geo, toonMat('#ffffff', { map: texOf(mkCanvas(64, 64, (c, W, H) => { for (let x = 0; x < W; x += 16) { c.fillStyle = (x / 16) % 2 ? '#e8e0c8' : '#c8a060'; c.fillRect(x, 0, 16, H); } })), side: THREE.DoubleSide })); cl.add(outline(cm, 0.008)); canopy.userData.geo = geo; canopy.userData.base = geo.attributes.position.array.slice(); }
  const reflectors = [0, 1].map((i) => { const g = new THREE.Group(); g.add(box(1.0, 1.0, 0.03, '#d8dce4', 0, 0, 0, 0.006)); g.add(box(0.95, 0.95, 0.031, '#f4f6fa', 0, 0, 0.002, 0)); dt.add(g); return g; });
  const dcam = filmCamera(); dt.add(dcam);
  const dchair = directorChair(texOf(mkCanvas(256, 96, chairDraw))); dt.add(dchair);

  // ================================================================ the beach in Hawaii, May 1977
  const bc = G.beach;
  const bsea = makeSea(bc, { size: 160, seg: 60, deep: '#1a9ab8', light: '#4ac0d8', far: 700, farCol: '#1a8ab0' });
  bsea.mesh.position.z = -86; bsea.far.position.z = -700;
  const HUT = V(5.5, 0, 2.2);
  {
    const sand = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#f2e0b0'; c.fillRect(0, 0, W, H); for (let i = 0; i < 400; i++) { c.fillStyle = hash(i, 1) > 0.5 ? 'rgba(210,180,130,0.4)' : 'rgba(255,248,220,0.5)'; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 2, 2); } }, { repeat: [20, 10] });
    const sdm = mesh(new THREE.PlaneGeometry(200, 90), toonMat('#ffffff', { map: sand }), { cast: false }); sdm.rotation.x = -Math.PI / 2; sdm.position.set(0, 0.05, 39); sdm.receiveShadow = true; bc.add(sdm);
    bc.add(flat(200, 3, '#d8c090', 0, 0.06, -5.2));
    A.snowHills(bc, { seed: 12, n: 10, dist: 90, arc: Math.PI * 1.1, center: Math.PI, h: [18, 34], color: '#4a9a4a', shade: '#3a8040' });
    A.snowHills(bc, { seed: 31, n: 4, dist: 300, arc: Math.PI * 0.5, center: -0.6, h: [30, 60], color: '#5a8a6a', shade: '#4a7a5a' });
    for (const [x, z, sd2, s] of [[-6, 1, 3, 1.1], [-10, 7, 5, 1.2], [10, 6, 7, 1.0], [-15, 2, 9, 1.3], [15, 1, 11, 1.1], [2, 9, 13, 1.2]]) { const p = WR.palm(sd2, s); p.position.set(x, 0, z); bc.add(p); }
    // the beach bar: four posts, a thatched roof, a counter with a telephone and a TV
    const hut = new THREE.Group(); hut.position.copy(HUT); bc.add(hut);
    for (const [x, z] of [[-1.3, -1.0], [1.3, -1.0], [-1.3, 1.0], [1.3, 1.0]]) hut.add(cylM(0.08, 0.1, 2.7, '#8a6a48', x, 1.35, z, 0.006));
    const roof = outline(mesh(new THREE.ConeGeometry(2.4, 1.3, 4, 1), toonMat('#d8b86a')), 0.014); roof.rotation.y = Math.PI / 4; roof.position.y = 3.25; roof.scale.set(1.2, 1, 1); hut.add(roof);
    const fringe = outline(mesh(new THREE.CylinderGeometry(2.05, 2.1, 0.28, 4, 1, true), toonMat('#c8a85a', { side: THREE.DoubleSide })), 0.01); fringe.rotation.y = Math.PI / 4; fringe.position.y = 2.6; fringe.scale.set(1.2, 1, 1); hut.add(fringe);
    hut.add(box(2.6, 1.05, 0.5, '#a8784a', 0, 0.525, -0.95, 0.01)); hut.add(box(2.8, 0.08, 0.66, '#7a5232', 0, 1.09, -0.95, 0.008));
    for (let i = 0; i < 5; i++) hut.add(box(0.08, 1.0, 0.04, '#8a5a34', -1.1 + i * 0.55, 0.52, -1.21, 0));
    hut.add(box(2.4, 0.05, 0.35, '#7a5232', 0, 1.8, 0.85, 0.006)); for (let i = 0; i < 6; i++) hut.add(cylM(0.04, 0.035, 0.24, ['#7ad8a8', '#ffd43b', '#ff8a5a'][i % 3], -1.0 + i * 0.4, 1.95, 0.85, 0.003));
    const ph = phoneBase(); ph.position.set(-0.7, 1.13, -0.95); ph.rotation.y = Math.PI * 0.9; hut.add(ph); bc.userData.phone = ph;
    const tvM = toonMat('#ffffff', { map: tvD.tex }); const tv = tvSet(glowMat('#ffffff', { map: tvD.tex })); tv.position.set(0.75, 1.13, -0.95); tv.rotation.y = Math.PI * 1.15; hut.add(tv); bc.userData.tv = tv; void tvM;
    for (const [x, z, col] of [[-1.7, -0.6, '#ff6a4a'], [-1.75, 0.0, '#4ac8f0']]) { const sb = outline(mesh(new THREE.CapsuleGeometry(0.22, 1.6, 6, 12), toonMat(col)), 0.01); sb.scale.z = 0.18; sb.position.set(x, 1.0, z); sb.rotation.set(0, Math.PI / 2, 0.15); hut.add(sb); }
    for (const [x, z] of [[-3, -1.5], [2.8, -2.6]]) { const tk = new THREE.Group(); tk.position.set(x, 0, z); hut.add(tk); tk.add(cylM(0.04, 0.05, 1.6, '#6a4a2a', 0, 0.8, 0, 0.004)); tk.add(cylM(0.09, 0.07, 0.2, '#3a2a1a', 0, 1.65, 0, 0.004)); }
    // towels and a beach umbrella
    const u = new THREE.Group(); u.position.set(-3.2, 0, -0.6); bc.add(u); u.add(cylM(0.04, 0.04, 2.3, '#f4f0e8', 0, 1.15, 0, 0.004)); const cn = outline(mesh(new THREE.ConeGeometry(1.4, 0.55, 12), toonMat('#ff6a8a')), 0.012); cn.position.y = 2.35; u.add(cn);
    bc.add(box(0.9, 0.03, 1.8, '#5ac8f0', -2.4, 0.07, 0.2, 0.004)); bc.add(box(0.9, 0.03, 1.8, '#ffd43b', -3.6, 0.07, 0.6, 0.004));
  }
  const castle = sandcastle(); bc.add(castle);
  const bucket = new THREE.Group(); bucket.add(cylM(0.12, 0.09, 0.2, '#ff4a4a', 0, 0.1, 0, 0.004)); bc.add(bucket); bucket.position.set(0.9, 0.05, -0.8);

  // ================================================================ the cinema on 25 May 1977 (day), and the queue round the block
  const cn = G.cinema;
  const bulbs = [];
  {
    cn.add(flat(140, 10, '#4a4a52', 0, 0.01, 6)); cn.add(flat(140, 4, '#b8b0a8', 0, 0.03, -0.5)); cn.add(flat(3.4, 60, '#b8b0a8', 9.0, 0.03, -28)); cn.add(flat(8, 60, '#4a4a52', 14.6, 0.01, -28));
    cn.add(box(140, 0.18, 0.3, '#d8d0c8', 0, 0.09, 1.5, 0.004)); for (let i = 0; i < 14; i++) cn.add(box(0.3, 0.02, 1.4, '#f4f0e8', -30 + i * 5, 0.02, 6, 0));
    const fac = new THREE.Group(); fac.position.set(0, 0, -2.6); cn.add(fac);
    fac.add(box(15, 9, 1, '#e8c8a0', 0, 4.5, -0.5, 0.02)); fac.add(box(14.6, 8.6, 30, '#c8a07a', 0, 4.3, -15.5, 0.03)); fac.add(box(15.2, 0.5, 1.2, '#c8322a', 0, 9.1, -0.5, 0.01));
    fac.add(box(4, 2.6, 0.1, '#2a1a12', 0, 1.3, 0.02, 0.008)); for (const sx of [-1, 1]) fac.add(box(1.6, 2.4, 0.12, '#f8e0a0', sx * 3.2, 1.6, 0.03, 0.006));
    for (const [sx, sd2] of [[-1, 1], [1, 2]]) { fac.add(box(1.3, 1.9, 0.06, '#1a1a1a', sx * 5.6, 1.8, 0.05, 0.006)); fac.add(plane(1.15, 1.75, toonMat('#ffffff', { map: texOf(mkCanvas(128, 192, posterDraw(sd2))) }), sx * 5.6, 1.8, 0.09)); }
    const marq = new THREE.Group(); marq.position.set(0, 4.0, 1.0); fac.add(marq);
    marq.add(box(10, 1.9, 2.2, '#f4ecd8', 0, 0, 0, 0.02)); marq.add(box(10.2, 0.25, 2.4, '#c8322a', 0, 1.05, 0, 0.01)); marq.add(box(10.2, 0.25, 2.4, '#c8322a', 0, -1.05, 0, 0.01));
    const mtm = plane(9.4, 1.6, glowMat('#ffffff', { map: texOf(mkCanvas(1024, 192, marqDraw)) }), 0, 0, 1.12); marq.add(mtm);
    for (let i = 0; i < 30; i++) { const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), glowMat('#ffe08a'), { cast: false }); b.position.set(-4.9 + i * 0.338, i % 2 ? 1.05 : -1.05, 1.22); marq.add(b); bulbs.push(b); }
    // the vertical sign
    const vs = new THREE.Group(); vs.position.set(0, 7.0, 0.6); fac.add(vs); vs.add(box(1.2, 3.4, 0.4, '#c8322a', 0, 0, 0, 0.012)); vs.add(plane(1.0, 3.1, glowMat('#ffffff', { map: texOf(mkCanvas(96, 320, (c, W, H) => { c.fillStyle = '#c8322a'; c.fillRect(0, 0, W, H); 'CINE'.split('').forEach((ch, i) => letter(c, ch, W / 2, 44 + i * 76, 70, '#ffe08a')); })) }), 0, 0, 0.21));
    const tb = F.ticketBooth('$3.00'); tb.position.set(-4.4, 0, -1.4); cn.add(tb);
    for (let i = 0; i < 6; i++) { const h = 6 + hash(i, 1) * 5; const left = i < 3; const bl = box(8, h, 8, ['#c8a08a', '#a8b0b8', '#d8c8a0'][i % 3], left ? -12 - i * 8.5 : 22, h / 2, left ? -6.6 : -8 - (i - 3) * 8.6, 0.02); cn.add(bl);
      for (let k = 0; k < 6; k++) { const w = plane(0.9, 1.2, toonMat(hash(i * 7 + k, 3) > 0.4 ? '#7ab0d8' : '#4a6a8a')); if (left) w.position.set(-12 - i * 8.5 - 2.6 + (k % 3) * 2.6, 3 + Math.floor(k / 3) * 2.4, -2.55); else { w.position.set(17.95, 3 + Math.floor(k / 3) * 2.4, -8 - (i - 3) * 8.6 - 2.6 + (k % 3) * 2.6); w.rotation.y = -Math.PI / 2; } cn.add(w); } }
    for (const x of [-9, 9.8, 22]) { const lp = new THREE.Group(); lp.position.set(x, 0, 1.2); cn.add(lp); lp.add(cylM(0.08, 0.1, 4.4, '#2a2a30', 0, 2.2, 0, 0.006)); lp.add(cylM(0.22, 0.12, 0.3, '#2a2a30', 0, 4.5, 0, 0.006)); }
    for (const x of [-7, -16]) { const tr = B.bigTree(x | 0, 0.6); tr.position.set(x, 0, 1.0); cn.add(tr); }
    const pk = B.pickup({ paint: '#c8622a', roof: '#f4ecd8' }).group; pk.position.set(-10, 0, 4.2); pk.rotation.y = Math.PI / 2; cn.add(pk);
    const pk2 = B.pickup({ paint: '#3a7ab8', roof: '#f4ecd8' }).group; pk2.position.set(14.6, 0, -14); cn.add(pk2);
  }
  // the queue: from the door along the front, round the corner and down the side street
  const QUEUE = Array.from({ length: 22 }, (_, i) => (i < 6 ? [2.4 + i * 1.1, 0.1] : [9.0, -0.9 - (i - 6) * 1.15]));

  // ================================================================ the projection booth
  const bo = G.booth;
  {
    bo.add(flat(8, 6, '#5a5a62', 0, 0.01, 0)); bo.add(box(8, 3.2, 0.2, '#7a6a5a', 0, 1.6, -2.0, 0.01)); for (const s of [-1, 1]) bo.add(box(0.2, 3.2, 6, '#7a6a5a', s * 3, 1.6, 0, 0.01));
    bo.add(plane(0.7, 0.5, glowMat('#1a1a2a'), 0, 1.25, -1.89));
    for (let i = 0; i < 8; i++) { const can = cylM(0.22, 0.22, 0.05, '#9aa0a8', -2.4 + (i % 4) * 0.5, 0.9 + Math.floor(i / 4) * 0.7, -1.7, 0.004); can.rotation.x = Math.PI / 2; bo.add(can); }
    bo.add(box(2.2, 0.05, 0.4, '#5a4a3a', -1.65, 0.62, -1.7, 0.004)); bo.add(box(2.2, 0.05, 0.4, '#5a4a3a', -1.65, 1.32, -1.7, 0.004));
    bo.add(plane(0.8, 1.1, toonMat('#ffffff', { map: texOf(mkCanvas(128, 192, posterDraw(3))) }), 2.0, 1.8, -1.89));
  }
  const proj = projector(); proj.position.set(0, 0, 0.6); proj.rotation.y = Math.PI; bo.add(proj);
  const beamGeo = new THREE.ConeGeometry(0.9, 3.2, 24, 1, true); beamGeo.translate(0, -1.6, 0); beamGeo.rotateX(-Math.PI / 2);
  const beam = mesh(beamGeo, new THREE.MeshBasicMaterial({ color: '#fff4d0', transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), { cast: false }); beam.position.set(0, 1.2, 0.0); beam.rotation.y = Math.PI; bo.add(beam);

  // ================================================================ the toy shop
  const ts = G.store;
  const xmasDeco = new THREE.Group(), fullShelves = new THREE.Group(), emptyShelves = new THREE.Group(); ts.add(xmasDeco, fullShelves, emptyShelves);
  {
    ts.add(flat(12, 10, toonMat('#ffffff', { map: P.tileTex('#e8dcc8', '#c8b8a0', [6, 5]) }), 0, 0.01, 0));
    const wall = toonMat('#f4e4c8'); ts.add(box(12, 3.6, 0.2, wall, 0, 1.8, -3.8, 0.01)); for (const s of [-1, 1]) ts.add(box(0.2, 3.6, 10, wall, s * 5, 1.8, 0, 0.01));
    ts.add(box(12, 0.4, 0.22, '#c8322a', 0, 3.4, -3.68, 0.006));
    // the back shelves: three units
    for (let u = 0; u < 3; u++) { const x = -2.4 + u * 2.4; ts.add(box(2.2, 2.2, 0.5, '#8a5a34', x, 1.1, -3.4, 0.01)); for (let r = 0; r < 4; r++) ts.add(box(2.1, 0.04, 0.46, '#6a4224', x, 0.3 + r * 0.55, -3.3, 0)); }
    // the side shelves: teddy bears, balls, trucks, board games
    for (let i = 0; i < 10; i++) { const x = -4.7, z = -2.4 + (i % 5) * 0.8, y = 0.55 + Math.floor(i / 5) * 0.8; const k = i % 3;
      if (k === 0) { const b = outline(mesh(new THREE.SphereGeometry(0.16, 12, 10), toonMat(['#e85a4a', '#4a8ae8', '#f0c040'][i % 3])), 0.006); b.position.set(x, y + 0.16, z); ts.add(b); }
      else if (k === 1) { const bear = new THREE.Group(); bear.position.set(x, y, z); ts.add(bear); bear.add(outline(mesh(new THREE.SphereGeometry(0.15, 12, 10), toonMat('#b8824a')), 0.006)); bear.children[0].position.y = 0.15; const hd = outline(mesh(new THREE.SphereGeometry(0.11, 12, 10), toonMat('#b8824a')), 0.006); hd.position.y = 0.36; bear.add(hd); for (const s of [-1, 1]) { const e = outline(mesh(new THREE.SphereGeometry(0.045, 8, 6), toonMat('#a8723a')), 0.004); e.position.set(0, 0.46, s * 0.08); bear.add(e); } }
      else ts.add(box(0.5, 0.08, 0.5, ['#2a8a5a', '#c8322a', '#2a5aa8'][i % 3], x + 0.1, y + 0.05, z, 0.004)); }
    ts.add(box(0.5, 2.0, 4.4, '#8a5a34', -4.75, 1.0, -0.8, 0.008)); for (let r = 0; r < 3; r++) ts.add(box(0.48, 0.04, 4.3, '#6a4224', -4.5, 0.55 + r * 0.8, -0.8, 0));
    // the poster: the four figures, "PRÓXIMAMENTE"
    const poster = texOf(mkCanvas(256, 320, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2a6a'); g.addColorStop(1, '#3a1a5a'); c.fillStyle = g; c.fillRect(0, 0, W, H); stars(c, W, H, 18, 5, '#fff6c8', 2, 5);
      FIGS.forEach(([col, hair, hel], i) => { const x = 40 + i * 58, y = 200; c.fillStyle = col; c.fillRect(x - 14, y - 60, 28, 60); c.fillRect(x - 13, y, 10, 40); c.fillRect(x + 3, y, 10, 40); c.fillStyle = '#f2dcc4'; c.beginPath(); c.arc(x, y - 78, 17, 0, 7); c.fill(); c.fillStyle = hel ? 'rgba(200,230,255,0.6)' : hair; c.beginPath(); c.arc(x, y - (hel ? 78 : 84), hel ? 22 : 15, Math.PI * (hel ? 0 : 1), Math.PI * 2); c.fill(); });
      c.fillStyle = '#ffd43b'; c.fillRect(0, 254, W, 50); letter(c, '¡LOS MUÑECOS!', W / 2, 280, 30, '#1a1a3a'); letter(c, 'NUEVOS', W / 2, 36, 34, '#ffd43b'); }));
    ts.add(box(1.5, 1.9, 0.04, '#1a1a1a', 0, 2.75, -3.66, 0.006)); ts.add(plane(1.4, 1.75, toonMat('#ffffff', { map: poster }), 0, 2.75, -3.63));
    // the counter and the till
    ts.add(box(0.8, 1.0, 2.6, '#a8603a', 3.0, 0.5, 0.2, 0.01)); ts.add(box(0.9, 0.06, 2.7, '#6a3a1e', 3.0, 1.03, 0.2, 0.006));
  }
  const till = register(); till.position.set(3.0, 1.06, -0.4); till.rotation.y = -Math.PI / 2; ts.add(till);
  {
    // Christmas 1977: garlands, a little tree, and empty shelves with the sign
    for (let i = 0; i < 14; i++) { const b = mesh(new THREE.SphereGeometry(0.08, 8, 6), toonMat(i % 2 ? '#d8322a' : '#2a7a4a'), { cast: false }); b.position.set(-4.6 + i * 0.7, 3.15 - Math.sin((i % 7) / 6 * Math.PI) * 0.3, -3.6); xmasDeco.add(b); }
    const tr = xmasTree(0.55, 9); tr.position.set(4.0, 0, -3.0); xmasDeco.add(tr);
    for (let u = 0; u < 3; u++) { const x = -2.4 + u * 2.4; for (const r of [0, 2]) { const b = blister(u + r); b.position.set(x - 0.85 + r * 0.6, 0.32 + r * 0.55, -3.2); emptyShelves.add(b); } }
    const sg = plane(1.3, 0.45, toonMat('#ffffff', { map: texOf(mkCanvas(256, 88, signDraw(['AGOTADO'], '#ffffff', '#d8222a'))) }), 0, 1.15, -3.13); sg.rotation.z = -0.06; emptyShelves.add(sg);
    // spring 1978: every shelf full
    for (let u = 0; u < 3; u++) for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) { const b = blister(u * 3 + r + k); b.position.set(-2.4 + u * 2.4 - 0.95 + k * 0.19, 0.32 + r * 0.55, -3.22 + (k % 2) * 0.05); fullShelves.add(b); }
  }

  // ================================================================ the toy factory, December 1977
  const fa = G.factory;
  const belt = conveyor(9); fa.add(belt);
  const machines = [machine('#4a7ab8'), machine('#c8622a')]; machines[0].position.set(-4.0, 0, -2.6); machines[1].position.set(3.0, 0, -2.6); fa.add(...machines);
  {
    fa.add(flat(30, 20, '#9a9a9a', 0, 0.01, 0)); for (let i = 0; i < 8; i++) fa.add(flat(0.12, 20, '#e8c040', -10 + i * 3, 0.015, 0));
    const wall = toonMat('#b8b0a0'); fa.add(box(30, 7, 0.3, wall, 0, 3.5, -6.5, 0.012)); for (const s of [-1, 1]) fa.add(box(0.3, 7, 20, wall, s * 12, 3.5, 0, 0.012));
    for (let i = 0; i < 7; i++) fa.add(plane(2.2, 1.4, glowMat('#cfe0f0'), -9 + i * 3, 5.2, -6.33));
    for (let i = 0; i < 6; i++) { const x = -7.5 + i * 3; fa.add(cylM(0.02, 0.02, 2.4, '#2a2a2a', x, 5.8, -0.5, 0)); const sh = outline(mesh(new THREE.ConeGeometry(0.45, 0.35, 16, 1, true), toonMat('#3a5a4a', { side: THREE.DoubleSide })), 0.008); sh.position.set(x, 4.5, -0.5); fa.add(sh); const bl = mesh(new THREE.SphereGeometry(0.12, 10, 8), glowMat('#fff0c0'), { cast: false }); bl.position.set(x, 4.38, -0.5); fa.add(bl); }
    for (let i = 0; i < 8; i++) { const cr = K.crate('JUGUETES', { w: 0.9, h: 0.6, d: 0.7 }); cr.position.set(-9 + (i % 4) * 0.95, Math.floor(i / 4) * 0.6, -5.4); fa.add(cr); }
    // pallets of flat, empty boxes
    for (let p = 0; p < 3; p++) { const x = 3.2 + p * 1.5, z = 3.6; fa.add(box(1.2, 0.14, 1.0, '#a88a5a', x, 0.07, z, 0.006)); for (let k = 0; k < 9 - p * 2; k++) fa.add(box(1.0, 0.1, 0.7, k % 2 ? '#2a3a7a' : '#3a2a6a', x + (hash(k, p) - 0.5) * 0.06, 0.19 + k * 0.1, z, 0.004)); }
    fa.add(box(1.4, 1.1, 0.04, '#1a1a1a', 0.2, 2.9, -6.33, 0.006));
  }
  const calM = toonMat('#ffffff', { map: calD.tex }); const cal = plane(1.3, 1.0, calM, 0.2, 2.9, -6.3); fa.add(cal);
  const clock = new THREE.Group(); clock.position.set(2.0, 3.0, -6.3); fa.add(clock);
  { clock.add(outline(mesh(new THREE.CircleGeometry(0.45, 32), toonMat('#fbf8ec')), 0.02)); const rim2 = mesh(new THREE.TorusGeometry(0.45, 0.04, 8, 32), toonMat('#1a1a1a')); clock.add(rim2);
    const hh = box(0.05, 0.24, 0.02, '#1a1a1a', 0, 0.1, 0.02, 0); const mh = box(0.035, 0.36, 0.02, '#c8222a', 0, 0.16, 0.03, 0); const hp = new THREE.Group(), mp = new THREE.Group(); hp.add(hh); mp.add(mh); hp.position.z = mp.position.z = 0.01; clock.add(hp, mp); clock.userData = { hp, mp }; }

  // ================================================================ a street in spring 1978
  const sr = G.street;
  {
    K.ground(sr, { size: 500, base: '#6aa84a', specks: ['#5a983a', '#7ab85a', '#4a8a3a'], n: 2000, repeat: 80, seed: 3 });
    sr.add(flat(200, 2.2, '#d8d4cc', 0, 0.03, 0.2)); sr.add(flat(200, 7, '#4a4a52', 0, 0.02, 5.2)); for (let i = 0; i < 30; i++) sr.add(box(1.4, 0.02, 0.18, '#f4f0e8', -60 + i * 4, 0.03, 5.2, 0));
    const house = F.usHouse(); house.position.set(0, 0, -9.5); sr.add(house);
    for (const x of [-15, 15]) { const h2 = F.usHouse(); h2.position.set(x, 0, -10.5); sr.add(h2); }
    sr.add(flat(1.3, 4.6, '#d8d4cc', 0, 0.035, -2.9));
    B.picket(sr, [[-7, -1.2], [-0.75, -1.2]], { h: 0.9 }); B.picket(sr, [[0.75, -1.2], [7, -1.2]], { h: 0.9 });
    const mb = B.mailbox('LÓPEZ'); mb.position.set(1.6, 0, -0.7); sr.add(mb);
    // trees in blossom and flower beds
    for (const [x, z, s] of [[-4.2, -3.0, 0.9], [4.6, -3.4, 1.0], [-11, -2, 1.1], [11, -2.5, 1.0]]) { const tr = new THREE.Group(); tr.position.set(x, 0, z); sr.add(tr); tr.add(cylM(0.16 * s, 0.24 * s, 2.6 * s, '#6a4a32', 0, 1.3 * s, 0, 0.01));
      for (let i = 0; i < 7; i++) { const r = (0.8 + hash(i, x | 0) * 0.5) * s, a = i / 7 * Math.PI * 2; const bl = outline(mesh(new THREE.IcosahedronGeometry(r, 1), toonMat(i % 3 ? '#ffb8d0' : '#ffd0e0', { flatShading: true })), 0.014); bl.position.set(Math.cos(a) * 0.9 * s * (i ? 1 : 0), 2.9 * s + hash(i, 4) * 0.6 * s + (i ? 0 : 0.6 * s), Math.sin(a) * 0.9 * s * (i ? 1 : 0)); tr.add(bl); } }
    for (let i = 0; i < 40; i++) { const fl = mesh(new THREE.SphereGeometry(0.08, 8, 6), toonMat(['#ff6a8a', '#ffd43b', '#ffffff', '#c86ae8'][i % 4]), { cast: false }); fl.position.set(-6.8 + (i % 20) * 0.32 + (i % 20 > 9 ? 1.4 : 0), 0.12, -1.6 - Math.floor(i / 20) * 0.25); sr.add(fl); }
    const car = K.oldTruck({ paint: '#3a8a8a', trim: '#2a2a2a' }).group; car.position.set(-9, 0, 4.3); car.rotation.y = Math.PI / 2; sr.add(car);
  }
  const parcel = new THREE.Group(); { parcel.add(box(0.5, 0.3, 0.36, '#c8a070', 0, 0.15, 0, 0.008)); parcel.add(box(0.51, 0.04, 0.37, '#e8e0cc', 0, 0.15, 0, 0)); parcel.add(box(0.2, 0.004, 0.14, '#fbf8ec', 0.08, 0.302, 0.05, 0)); }
  const mailbag = new THREE.Group(); { mailbag.add(box(0.36, 0.42, 0.18, '#6a4a2a', 0, 0, 0, 0.006)); mailbag.add(box(0.37, 0.14, 0.19, '#5a3a1e', 0, 0.16, 0.005, 0)); }

  // ================================================================ an office in 2012
  const md = G.modern;
  {
    md.add(flat(14, 10, '#d8dce0', 0, 0.01, 0)); md.add(plane(12, 3.6, glowMat('#ffffff', { map: texOf(mkCanvas(1024, 320, cityDraw)) }), 0, 1.8, -4.0));
    for (let i = 0; i < 7; i++) md.add(box(0.06, 3.6, 0.08, '#3a3a40', -6 + i * 2, 1.8, -3.96, 0));
    for (const s of [-1, 1]) md.add(box(0.2, 3.6, 10, '#f4f4f2', s * 5.2, 1.8, 0, 0.01)); md.add(box(12, 0.2, 10, '#f4f4f2', 0, 3.7, 0, 0));
    md.add(box(3.4, 0.06, 1.3, '#f8f8f8', 0, 0.76, -1.2, 0.008)); for (const s of [-1, 1]) md.add(box(0.06, 0.72, 1.1, '#c8ccd0', s * 1.5, 0.37, -1.2, 0.004));
    const lap = new THREE.Group(); lap.position.set(0.9, 0.79, -1.3); md.add(lap); lap.add(box(0.36, 0.015, 0.25, '#b8bcc4', 0, 0, 0, 0.003)); const scr = box(0.36, 0.24, 0.01, '#2a2a30', 0, 0.12, -0.12, 0.003); scr.rotation.x = -0.2; lap.add(scr);
    for (const [x, z] of [[0, -2.0], [1.95, -1.2]]) { const ch = new THREE.Group(); ch.position.set(x, 0, z); md.add(ch); ch.add(box(0.55, 0.08, 0.5, '#2a2a30', 0, 0.48, 0, 0.006)); ch.add(cylM(0.04, 0.04, 0.44, '#9aa0a8', 0, 0.24, 0, 0.003)); }
    const tvw = new THREE.Group(); tvw.position.set(-5.05, 1.8, -1.0); tvw.rotation.y = Math.PI / 2; md.add(tvw); tvw.add(box(2.2, 1.25, 0.06, '#1a1a1e', 0, 0, 0, 0.006)); tvw.add(plane(2.05, 1.12, glowMat('#ffffff', { map: texOf(mkCanvas(256, 140, (c, W, H) => { c.fillStyle = '#1a3a6a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#7ee07a'; c.lineWidth = 6; c.beginPath(); for (let x = 0; x < W; x += 8) c.lineTo(x, H * 0.85 - (x / W) * H * 0.6 - Math.sin(x * 0.08) * 8); c.stroke(); })) }), 0, 0, 0.035));
    const pl = WR.palm(5, 0.3); pl.position.set(3.8, 0, -3.2); md.add(pl); md.add(cylM(0.3, 0.25, 0.55, '#f4f4f2', 3.8, 0.28, -3.2, 0.008));
    for (const x of [-0.8, 0.8]) { md.add(cylM(0.006, 0.006, 1.6, '#2a2a2a', x, 2.9, -1.2, 0)); md.add(cylM(0.06, 0.25, 0.25, '#1a1a1e', x, 2.0, -1.2, 0.006)); }
    for (let i = 0; i < 3; i++) md.add(box(0.24, 0.004, 0.32, '#fbf8ec', -0.3 + i * 0.05, 0.795 + i * 0.003, -1.1, 0));
  }

  // ================================================================ the auction room, today
  const au = G.auction;
  const PED = V(0.7, 0, -3.4), LECT = V(-2.1, 0, -3.4);
  const ROWS = [];
  {
    au.add(flat(14, 14, toonMat('#ffffff', { map: P.parquetTex([4, 4]) }), 0, 0.01, 0)); au.add(flat(1.6, 8, '#7a1a2a', 0, 0.015, 1.4));
    const wall = toonMat('#ffffff', { map: P.damaskTex('#6a1a22', '#5a1520', [6, 3]) });
    au.add(box(14, 4.4, 0.2, wall, 0, 2.2, -5.4, 0.01)); for (const s of [-1, 1]) au.add(box(0.2, 4.4, 14, wall, s * 5.4, 2.2, 0, 0.01));
    au.add(box(14, 1.0, 0.24, '#3a1e14', 0, 0.5, -5.28, 0.006)); for (const s of [-1, 1]) au.add(box(0.24, 1.0, 14, '#3a1e14', s * 5.28, 0.5, 0, 0.006));
    const ban = plane(4.2, 1.2, toonMat('#ffffff', { map: texOf(mkCanvas(512, 146, auctionDraw)) }), -0.6, 3.4, -5.28); au.add(ban);
    for (const x of [-4.2, 3.6]) { const fr = new THREE.Group(); fr.position.set(x, 2.3, -5.28); au.add(fr); fr.add(box(1.2, 1.5, 0.06, '#c8a03a', 0, 0, 0, 0.006)); fr.add(plane(1.0, 1.3, toonMat('#ffffff', { map: P.wallpaperTex('#3a4a6a', '#5a6a8a', [1, 1]) }), 0, 0, 0.035)); }
    for (const x of [-3, 3]) { const sc = mesh(new THREE.SphereGeometry(0.14, 10, 8), glowMat('#ffe0a0'), { cast: false }); sc.position.set(x, 2.8, -5.2); au.add(sc); }
    // the lectern and the lot board
    const lc = new THREE.Group(); lc.position.copy(LECT); au.add(lc); lc.add(box(0.8, 1.15, 0.55, '#5a2e1a', 0, 0.575, 0, 0.01)); const top = box(0.9, 0.06, 0.65, '#4a2414', 0, 1.18, 0.02, 0.006); top.rotation.x = 0.2; lc.add(top); lc.add(cylM(0.12, 0.12, 0.04, '#6a3a1e', 0.25, 1.2, 0.1, 0.003));
    const lot = new THREE.Group(); lot.position.set(2.6, 0, -4.2); lot.rotation.y = -0.3; au.add(lot); lot.add(box(0.06, 1.5, 0.06, '#3a2a1a', 0, 0.75, 0, 0.004)); lot.add(box(1.0, 0.7, 0.04, toonMat('#ffffff', { map: texOf(mkCanvas(200, 140, signDraw(['LOTE 77', 'CAJA VACÍA · 1977'], '#fbf6e8', '#5a1a22'))) }), 0, 1.6, 0, 0.006));
    // the chairs for the bidders: three rows of four
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const x = -2.4 + k * 1.15 + (k > 1 ? 0.5 : 0), z = 0.2 + r * 1.3; ROWS.push([x, z]); const ch = new THREE.Group(); ch.position.set(x, 0, z); au.add(ch); ch.add(box(0.5, 0.06, 0.48, '#c8a03a', 0, 0.48, 0, 0.005)); ch.add(box(0.5, 0.6, 0.05, '#7a1a2a', 0, 0.82, 0.24, 0.005)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) ch.add(cylM(0.02, 0.02, 0.48, '#c8a03a', sx * 0.21, 0.24, sz * 0.2, 0)); }
  }
  const ped = pedestal(); ped.position.copy(PED); au.add(ped);
  const spotGeo = new THREE.ConeGeometry(0.95, 4.2, 28, 1, true); spotGeo.translate(0, -2.1, 0);
  const spot = mesh(spotGeo, new THREE.MeshBasicMaterial({ color: '#fff2c8', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), { cast: false }); spot.position.set(PED.x, 5.3, PED.z); au.add(spot);

  // ---------------------------------------------------------------- the cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); return c; };
  const lucas = mk(PAL.lucas, 3), lucasB = mk(PAL.lucasBeach, 4), lucasO = mk(PAL.lucasOld, 5), friend = mk(PAL.friend, 6);
  const execs = [mk(PAL.exec1, 9), mk(PAL.exec2, 11), mk(PAL.exec3, 13)];
  const boss = mk(PAL.boss, 15), lawyer = mk(PAL.lawyer, 17), buyer = mk(PAL.buyer, 19), clerk = mk(PAL.clerk, 21), boss2 = mk(PAL.boss2, 23);
  const mailman = mk(PAL.mailman, 25), auctioneer = mk(PAL.auctioneer, 27), mum = mk(PAL.mum, 29), dad = mk(PAL.dad, 31);
  const crew = CREW.map((p, i) => mk(p, 41 + i * 2)), workers = WORK.map((p, i) => mk(p, 51 + i * 2)), pub = PUB.map((p, i) => mk(p, 61 + i * 2));
  const kids = KIDS.map((p, i) => mk(p, 101 + i * 2, 0.62)), kid = kids[0];
  const people = [lucas, lucasB, lucasO, friend, ...execs, boss, lawyer, buyer, clerk, boss2, mailman, auctioneer, mum, dad, ...crew, ...workers, ...pub, ...kids];
  for (const p of people) { p.root.userData.s0 = p.root.scale.x; p.headMesh.userData.c0 = p.headMesh.material.color.clone(); }

  // ---------------------------------------------------------------- props
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const boxes = [0, 1, 2, 3].map(() => prop(toyBox(certTex))), theBox = boxes[0];
  const wraps = giftTexes.map((t) => prop(wrapper(t)));
  const certP = prop(new THREE.Group()); { const m = plane(0.4, 0.27, toonMat('#ffffff', { map: certTex, side: THREE.DoubleSide })); certP.add(m); }
  const rocketP = prop(rocket());
  const figs = FIGS.map(([col, hair, hel]) => prop(figure(col, hair, hel)));
  const beltFigs = Array.from({ length: 8 }, (_, i) => prop(figure(...FIGS[i % 4])));
  const blis = [0, 1, 2, 3].map((i) => prop(blister(i)));
  const penP = prop(pen()), pileP = prop(moneyPile(12)), pile2 = prop(moneyPile(18));
  const contractP = prop(plane(0.42, 0.42, toonMat('#ffffff', { map: contractD.tex, side: THREE.DoubleSide })));
  const stampTex = [texOf(mkCanvas(256, 160, stampDraw('NO'))), texOf(mkCanvas(256, 160, stampDraw('RECHAZADO'))), texOf(mkCanvas(256, 160, stampDraw('NO')))];
  const stampMarks = stampTex.map((t) => prop(plane(0.34, 0.21, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))));
  const stamper = prop(new THREE.Group()); { stamper.add(box(0.18, 0.05, 0.11, '#2a2a2a', 0, 0.025, 0, 0.004)); stamper.add(cylM(0.025, 0.03, 0.12, '#8a5a34', 0, 0.11, 0, 0.004)); const kn = outline(mesh(new THREE.SphereGeometry(0.05, 12, 10), toonMat('#6a3a1e')), 0.004); kn.position.y = 0.19; stamper.add(kn);
    const hand = outline(mesh(new THREE.SphereGeometry(0.075, 12, 10), toonMat(HAND)), 0.006); hand.position.y = 0.24; stamper.add(hand); const sl = cylM(0.07, 0.08, 0.9, '#3a3a48', 0, 0.4, -0.42, 0.008); sl.rotation.x = -1.2; stamper.add(sl); stamper.userData.sleeve = sl; }
  const SLEEVE = ['#3a3a48', '#5a4a3a', '#2a3a5a'].map((c) => toonMat(c));
  const clapP = prop(clapper(texOf(mkCanvas(256, 192, clapDraw))));
  const handsetP = prop(handset());
  const paddles = [12, 47, 77, 105].map((n) => prop(paddle(texOf(mkCanvas(128, 128, paddleDraw(n))))));
  const gavelP = prop(gavel());
  const parcelP = prop(parcel), bagP = prop(mailbag);
  const flagP = prop(new THREE.Group()); { flagP.add(cylM(0.006, 0.006, 0.3, '#5a4a3a', 0, 0.15, 0, 0)); flagP.add(plane(0.14, 0.09, toonMat('#2a8ae8', { side: THREE.DoubleSide }), 0.07, 0.26, 0)); }
  const mugP = prop(new THREE.Group()); { mugP.add(cylM(0.045, 0.04, 0.1, '#f4f0e8', 0, 0.05, 0, 0.003)); mugP.add(cylM(0.04, 0.04, 0.005, '#5a3a20', 0, 0.098, 0, 0)); }

  // ---------------------------------------------------------------- lighting rigs per set
  const sets = {
    home: { group: hm, env: { fog: ['#f4e0c0', 14, 40], bg: '#f4e0c0', hemi: ['#fff4e4', '#8a6a50', 1.05], sun: ['#fff0d8', 1.5, [-3, 8, 6]], fill: ['#ffd8b0', 0.6, [5, 3, 6]], rim: ['#cfe4ff', 0.7, [-2, 5, -8]], exposure: 1.06, sat: 1.14, warm: 1.06, vig: 0.38, bloom: 0.6, shadows: false }, apply: indoor },
    homeBlue: { group: hm, env: { fog: ['#c8d0e0', 14, 40], bg: '#c8d0e0', hemi: ['#e8ecff', '#5a5060', 0.95], sun: ['#e0e8ff', 1.2, [-3, 8, 6]], fill: ['#b8c8f0', 0.5, [5, 3, 6]], rim: ['#ffd8b0', 0.8, [2, 5, -8]], exposure: 1.06, sat: 1.0, warm: 0.94, vig: 0.5, bloom: 0.7, shadows: false }, apply: indoor },
    study: { group: sd, env: { fog: ['#f0e4c8', 14, 40], bg: '#f0e4c8', hemi: ['#fff8ec', '#7a6a58', 1.0], sun: ['#fff0d8', 1.4, [3, 8, 6]], fill: ['#ffe0c0', 0.6, [-5, 3, 6]], rim: ['#ffd890', 0.8, [3, 5, -8]], exposure: 1.06, sat: 1.12, warm: 1.08, vig: 0.4, bloom: 0.6, shadows: false }, apply: indoor },
    board: { group: bd, env: { fog: ['#d8dce4', 16, 50], bg: '#d8dce4', hemi: ['#f0f4ff', '#4a4048', 0.95], sun: ['#ffffff', 1.3, [6, 8, 2]], fill: ['#d8e4ff', 0.6, [-6, 4, 8]], rim: ['#fff0d8', 0.6, [4, 6, -10]], exposure: 1.06, sat: 1.04, warm: 0.98, vig: 0.45, bloom: 0.5, shadows: false }, apply: indoor },
    office: { group: of, env: { fog: ['#f8ecd4', 14, 40], bg: '#f8ecd4', hemi: ['#fff8ec', '#8a7060', 1.05], sun: ['#fff4e0', 1.6, [-2, 8, 6]], fill: ['#ffe0c0', 0.6, [5, 3, 6]], rim: ['#ffffff', 0.7, [0, 5, -8]], exposure: 1.06, sat: 1.12, warm: 1.06, vig: 0.36, bloom: 0.55, shadows: false }, apply: indoor },
    desert: { group: dt, env: { fog: ['#e8c898', 40, 260], hemi: ['#fff0d8', '#c89a5a', 1.0], sun: ['#fff0d0', 2.2, [6, 14, 8]], fill: ['#ffd8a0', 0.6, [-6, 4, 10]], rim: ['#ffffff', 0.6, [-4, 6, -12]], exposure: 1.05, sat: 1.12, warm: 1.1, vig: 0.32, bloom: 0.5 }, apply: daySky('#5a9ad8', '#e8d0a8', '#f8e0b0') },
    storm: { group: dt, env: { fog: ['#d8b483', 4, 34], bg: '#d8b483', hemi: ['#fff0d8', '#a87a4a', 1.05], sun: ['#ffe8c0', 1.4, [6, 14, 8]], fill: ['#ffd8a0', 0.6, [-6, 4, 10]], rim: ['#fff4d8', 0.7, [-4, 6, -12]], exposure: 1.06, sat: 1.0, warm: 1.12, vig: 0.45, bloom: 0.5 }, apply: () => { daySky('#c8a070', '#d8b888', '#e8c898')(); sun.visible = false; sunGlow.visible = false; } },
    beach: { group: bc, env: { fog: ['#bfe4f4', 60, 400], hemi: ['#e8f4ff', '#c8b080', 1.05], sun: ['#fff4e0', 2.1, [-8, 14, 10]], fill: ['#bfe8ff', 0.6, [6, 4, 10]], rim: ['#ffffff', 0.7, [-4, 6, -12]], exposure: 1.05, sat: 1.18, warm: 1.04, vig: 0.28, bloom: 0.5 }, apply: daySky('#2a8ae0', '#9ad8f4', '#f4f0d8') },
    cinema: { group: cn, env: { fog: ['#dce8f4', 50, 300], hemi: ['#fff8ec', '#6a6a70', 1.05], sun: ['#fff4e0', 2.0, [-6, 14, 10]], fill: ['#d8e8ff', 0.6, [6, 4, 10]], rim: ['#ffffff', 0.6, [-4, 6, -12]], exposure: 1.05, sat: 1.14, warm: 1.04, vig: 0.3, bloom: 0.7 }, apply: daySky('#3a86d8', '#a9d8f0', '#fff0d0') },
    booth: { group: bo, env: { fog: ['#141018', 10, 30], bg: '#141018', hemi: ['#8a8aa8', '#1a1418', 0.6], sun: ['#fff0d0', 0.8, [0, 6, 6]], fill: ['#ffd890', 0.5, [2, 3, 6]], rim: ['#bfe0ff', 0.8, [0, 5, -8]], exposure: 1.12, sat: 1.1, warm: 1.04, vig: 0.55, bloom: 0.9, shadows: false }, apply: indoor },
    store: { group: ts, env: { fog: ['#f4e4c8', 14, 40], bg: '#f4e4c8', hemi: ['#fff4e4', '#8a6a58', 1.05], sun: ['#fff0d8', 1.4, [2, 8, 6]], fill: ['#ffe0c0', 0.6, [-5, 3, 6]], rim: ['#ffd8b0', 0.7, [0, 5, -8]], exposure: 1.06, sat: 1.12, warm: 1.06, vig: 0.4, bloom: 0.6, shadows: false }, apply: indoor },
    storeSpring: { group: ts, env: { fog: ['#f4f4e0', 14, 40], bg: '#f4f4e0', hemi: ['#fffcf0', '#7a8a68', 1.1], sun: ['#fffae8', 1.6, [2, 8, 6]], fill: ['#e8ffe0', 0.6, [-5, 3, 6]], rim: ['#ffffff', 0.7, [0, 5, -8]], exposure: 1.07, sat: 1.14, warm: 1.02, vig: 0.32, bloom: 0.6, shadows: false }, apply: indoor },
    factory: { group: fa, env: { fog: ['#c8ccd0', 18, 60], bg: '#c8ccd0', hemi: ['#e8f0f8', '#5a5a60', 1.0], sun: ['#fff8e8', 1.3, [2, 10, 6]], fill: ['#d8e4f0', 0.6, [-5, 4, 8]], rim: ['#ffe8c0', 0.7, [0, 6, -10]], exposure: 1.06, sat: 1.1, warm: 1.0, vig: 0.42, bloom: 0.6, shadows: false }, apply: indoor },
    street: { group: sr, env: { fog: ['#d8ecf8', 60, 320], hemi: ['#fffaf0', '#5a8a3a', 1.05], sun: ['#fff4e0', 2.1, [8, 14, 10]], fill: ['#d8f0ff', 0.6, [-6, 4, 10]], rim: ['#ffffff', 0.6, [-4, 6, -12]], exposure: 1.04, sat: 1.18, warm: 1.04, vig: 0.28, bloom: 0.5 }, apply: daySky('#4a9ae8', '#b8e0f8', '#fff4e0') },
    modern: { group: md, env: { fog: ['#e8eef4', 14, 40], bg: '#e8eef4', hemi: ['#f4f8ff', '#8a8a90', 1.1], sun: ['#ffffff', 1.4, [2, 8, 6]], fill: ['#e0ecff', 0.6, [-5, 3, 6]], rim: ['#ffffff', 0.7, [0, 5, -8]], exposure: 1.06, sat: 1.06, warm: 0.97, vig: 0.32, bloom: 0.6, shadows: false }, apply: indoor },
    auction: { group: au, env: { fog: ['#2a1418', 14, 40], bg: '#2a1418', hemi: ['#ffe8d0', '#3a2020', 0.9], sun: ['#fff0d8', 1.2, [1, 8, 6]], fill: ['#ffc890', 0.5, [-4, 3, 6]], rim: ['#ffd8a0', 0.7, [0, 5, -8]], exposure: 1.08, sat: 1.12, warm: 1.08, vig: 0.5, bloom: 0.8, shadows: false }, apply: indoor },
    auctionDark: { group: au, env: { fog: ['#0e0608', 8, 24], bg: '#0e0608', hemi: ['#ffe0c0', '#1a0c0c', 0.32], sun: ['#fff0d8', 0.5, [0, 10, 2]], fill: ['#ffc890', 0.15, [-4, 3, 6]], rim: ['#ffe8c0', 0.9, [0, 6, -6]], exposure: 1.1, sat: 1.1, warm: 1.1, vig: 0.7, bloom: 1.0, shadows: false }, apply: indoor },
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
      const p = P.clone().addScaledVector(v, a); p.y -= (o.grav ?? 2.2) * a * a; spr(Array.isArray(kind) ? kind[i % kind.length] : kind, p, (o.size || 0.12) * (0.7 + 0.6 * hash(i, 25)), { rot: a * 6 * (hash(i, 26) - 0.5) + i, op: 1 - sstep(life * 0.7, life, a) }); } }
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

  // ---------------------------------------------------------------- shots
  const HOMEKIDS = [[kids[1], 1.5, -1.0, 1, 2.55], [kids[2], -1.25, -0.7, 2, 2.95], [kids[3], 0.9, -2.0, 3, 3.4]];
  // the living room on Christmas morning: the other children tearing their presents, the parents on the sofa
  function livingRoom(c, o = {}) {
    HOMEKIDS.forEach(([k, x, z, w, tt], j) => {
      const P = W3('home', x, 0, z + 0.55), torn = c.t > tt;
      floorSit(k, c.t, 'home', x, z, { yaw: [-0.5, 0.4, 0.1][j], lean: 0.25, pose: torn ? (j === 1 ? 'cheer' : 'hold') : 'hold', expr: 'happy', mouth: torn ? 0.5 : 0.2, headPitch: torn ? -0.1 : 0.25 });
      const B = place(boxes[w], P, [-0.5, 0.4, 0.1][j]); setFlaps(B, torn ? sstep(tt + 0.2, tt + 0.7, c.t) : 0);
      if (!torn) { place(wraps[w], P, [-0.5, 0.4, 0.1][j], { rz: 0.04 * Math.sin(c.t * 25 + j) }); reach(k, -1, P.clone().add(V(0.15, 0.34, 0))); reach(k, 1, P.clone().add(V(-0.15, 0.34, 0))); }
      burst(['scrap', 'scrap2'], P.clone().add(V(0, 0.32, 0)), c.t, tt, 12, { speed: 1.2, size: 0.1, grav: 1.5, life: 1.2 });
    });
    const sofaY = seatY(mum, 0.5);
    guy(mum, c.t, 'home', -3.6, -2.55, { yaw: 0.35, y: sofaY, sit: 1, pose: 'open', expr: 'happy', mouth: 0.3, headYaw: 0.2 });
    guy(dad, c.t, 'home', -2.8, -2.55, { yaw: 0.25, y: sofaY, sit: 1, pose: 'hold', expr: 'happy', mouth: talkM(c.t, 0.6) });
    holdIn(dad, mugP, -1, { f: 0.3, dy: -0.55 });
    hm.userData.tree.userData.bulbs.forEach((b, i) => b.material.color.set(Math.floor(c.t * 3 + i) % 3 ? ['#ff4a4a', '#ffd43b', '#4ac8ff', '#ff9a3a'][i % 4] : '#5a3a2a'));
    if (o.noHero) return;
  }
  const LAUGH_END = (() => { const a = aim([0.25, 1.55, -1.7], { r: 205, yaw: 0.58, fov: 42, sy: 0.4 }); return { pos: a.pos, look: a.look, lookTo: [1.45, 0.65, -1.35], fov: 42, fovTo: 46 }; })();
  const shots = {
    // the hook: a present torn open in close-up, then the whole room tearing paper
    hook: { set: 'home', cap: 0.86, cam: cams('home', [
      { t1: 2.35, ...mv([0, 0.6, 0.1], { R: 0.26, r: 200, yaw: 0.15, pitch: 0.12, fov: 42, sy: 0.33 }, [0, 0.6, 0.1], { r: 240, yaw: 0.05 }) },
      { t1: 4.91, pos: [-1.9, 2.4, 4.8], to: [-1.2, 2.1, 4.0], look: [0.7, 0.55, -1.2], lookTo: [0.8, 0.6, -1.3], fov: 50 }]),
    act(c) {
      const t = c.t, P = W3('home', 0, 0, 0.62), torn = t > 0.95;
      livingRoom(c);
      floorSit(kid, t, 'home', 0, 0, { lean: torn ? 0.05 : 0.3, pose: torn && t > 1.3 && t < 2.35 ? 'cheer' : 'hold', expr: 'happy', mouth: torn ? 0.55 : 0.25 + 0.1 * Math.sin(t * 10), headPitch: torn ? -0.1 : 0.2 });
      place(theBox, P, 0); setFlaps(theBox, t < 2.35 ? 0 : sstep(3.6, 4.8, t) * 0.55);
      if (!torn) { place(wraps[0], P, 0, { rz: 0.05 * Math.sin(t * 30), s: 1 + 0.02 * Math.sin(t * 40) }); const tear = sstep(0.6, 0.95, t); reach(kid, -1, P.clone().add(V(0.12 + tear * 0.2, 0.35, -0.05))); reach(kid, 1, P.clone().add(V(-0.12 - tear * 0.2, 0.35, -0.05))); }
      else if (t > 2.35) { reach(kid, -1, P.clone().add(V(0.2, 0.32, -0.1))); reach(kid, 1, P.clone().add(V(-0.2, 0.32, -0.1))); }
      burst(['scrap', 'scrap2'], P.clone().add(V(0, 0.34, 0)), t, 0.95, 22, { speed: 0.9, spread: 2.2, toward: 0.1, size: 0.09, grav: 1.6, life: 1.3 });
      if (t < 2.35) { c.focus = headW(kid); if (t > 0.95 && t < 1.1) c.shake = 0.02; }
      else c.focus = W3('home', 0, 0.5, 0);
    } },
    // inside the box, looking up: the face goes from joy to disbelief
    hook2: { set: 'home', cap: 0.16, hand: 0.004, cam: cams('home', [{ pos: [0.03, 0.05, 0.7], to: [0.02, 0.05, 0.69], look: [0, 0.9, 0.42], lookTo: [0, 0.92, 0.44], fov: 84, fovTo: 78 }]),
    act(c) {
      const t = c.t, P = W3('home', 0, 0, 0.62), sh = t > 5.85;
      livingRoom(c);
      guy(kid, t, 'home', 0, 0.12, { lean: 0.55, headPitch: 0.5, pose: 'hold', expr: sh ? 'shock' : 'happy', mouth: sh ? 0.12 : 0.35, look: [0, 0.4] });
      place(theBox, P, 0); setFlaps(theBox, 1);
      reach(kid, -1, P.clone().add(V(0.25, 0.31, -0.12))); reach(kid, 1, P.clone().add(V(-0.25, 0.31, -0.12)));
      if (sh) { const H = headW(kid); for (let i = 0; i < 3; i++) spr('q', H.clone().add(V(-0.25 + i * 0.25, 0.32 + 0.05 * Math.sin(t * 6 + i), 0)), 0.14); if (t < 6.0) c.shake = 0.01; }
      c.focus = headW(kid);
    } },
    // and it's your fault
    hook3: { set: 'home', cap: 0.86, cam: cams('home', [{ ...mv([0, 0.62, 0.05], { R: 0.26, r: 170, yaw: -0.12, pitch: 0.1, fov: 40, sy: 0.35 }, [0, 0.6, 0.05], { r: 250, yaw: 0.05 }), ease: 'io' }]),
    act(c) {
      const t = c.t, P = W3('home', 0, 0, 0.62), up = t < 7.75, ang = t > 7.8;
      livingRoom(c);
      floorSit(kid, t, 'home', 0, 0, { lean: up ? 0.1 : -0.05, pose: ang ? 'point' : 'hold', expr: ang ? 'angry' : 'sad', mouth: ang ? talkM(t, 1.4) : 0.05, headPitch: ang ? 0.05 : 0.0, look: ang ? [0, 0] : [0, 0.3] });
      if (up) { const B = holdBoth(kid, theBox, { f: 0.55, dy: -0.76, rx: 0.9 + 0.08 * Math.sin(t * 22), w: 0.27, gy: 0.12 }); setFlaps(theBox, 1); void B; }
      else { place(theBox, P, 0); setFlaps(theBox, 1); }
      if (ang) { kid.arms.find((a) => a.side === -1).sh.rotation.x -= 0.15; spr('anger', headW(kid).add(V(0.24, 0.24, 0.1)), 0.13 * (1 + 0.15 * Math.sin(t * 14))); if (t > 8.12 && t < 8.3) c.shake = 0.012; }
      c.focus = headW(kid);
    } },

    // you: at the typewriter
    title: { set: 'study', cap: 0.86, cam: cams('study', [mv([0, 1.47, -0.6], { r: 165, yaw: -0.35, pitch: 0.12, fov: 38, sy: 0.47 }, [0, 1.47, -0.6], { r: 195, yaw: -0.25 })]),
    act(c) {
      const t = c.t, up = t > 9.7;
      guy(lucas, t, 'study', 0, -0.75, { y: seatY(lucas, 0.54), sit: 1, lean: up ? -0.05 : 0.18, headYaw: up ? -0.32 : 0, headPitch: up ? -0.05 : 0.2, expr: up ? 'happy' : 'neutral', mouth: up ? 0.3 : 0, look: up ? [-0.2, 0] : [0, 0.4] });
      if (!up) for (const s of [-1, 1]) { const hit = Math.max(0, Math.sin(t * 16 + s * 1.7)); reach(lucas, s, W3('study', -s * 0.12, 0.93 + 0.03 * hit, -0.22)); }
      else { reach(lucas, 1, W3('study', 0.14, 0.92, -0.25)); }
      const n = Math.min(14, Math.floor((t - 8.9) * 8) + 3); pageD.draw(n, typePage(n));
      sd.userData.tw.userData.page.position.y = 0.33 + n * 0.006;
      c.focus = headW(lucas);
    } },
    // nobody wants your space film: the boardroom, the bored executives, your toy rocket
    reject: { set: 'board', cam: cams('board', [
      { t1: 12.62, pos: [0.75, 2.05, 2.6], to: [0.4, 1.92, 1.6], look: [0.1, 1.35, -3.6], lookTo: [0.15, 1.38, -3.8], fov: 34 },
      { t1: 14.11, ...mv([0.3, 1.55, -4.6], { r: 200, yaw: -0.16, fov: 42, sy: 0.42 }, [0.3, 1.55, -4.6], { r: 230, yaw: -0.27 }) }]),
    act(c) {
      const t = c.t, close = t > 12.62;
      const ex = [[execs[0], -1.15, -2.6], [execs[1], 1.15, -1.3], [execs[2], -1.15, 0.0]];
      ex.forEach(([p, x, z], j) => { const yaw = x < 0 ? Math.PI / 2 : -Math.PI / 2;
        const o = [{ pose: 'idle', expr: 'tired', mouth: 0.25 + 0.3 * Math.max(0, Math.sin(t * 1.6)), headPitch: -0.25, headYaw: x < 0 ? 0.9 : -0.9 }, { pose: 'tap', expr: 'bored', headPitch: 0.35, headYaw: 0.4 }, { pose: 'idle', expr: 'bored', headYaw: 0.75, headRoll: 0.25, blink: 1 }][j];
        guy(p, t, 'board', x, z, { yaw, y: seatY(p, 0.52), sit: 1, ...o }); if (j === 2) spr('zz', headW(p).add(V(0, 0.45 + 0.08 * Math.sin(t * 3), 0)), 0.14); });
      guy(lucas, t, 'board', 0.3, -4.6, { yaw: 0, pose: 'talk', talk: 1, expr: 'happy', mouth: talkM(t, 1.1), headYaw: 0.1 * Math.sin(t * 2), lean: -0.05 });
      const w = close ? 3.6 : 2.2, H = headW(lucas), f = fwd(lucas.root), r = rightOf(lucas.root);
      const q = H.clone().addScaledVector(f, 0.5).addScaledVector(r, 0.38 * Math.cos(t * w)).add(V(0, -0.1 + 0.26 * Math.sin(t * w), 0));
      place(rocketP, q, 0); const d = r.clone().multiplyScalar(-0.38 * w * Math.sin(t * w)).add(V(0, 0.26 * w * Math.cos(t * w), 0)).normalize(); rocketP.quaternion.setFromUnitVectors(V(1, 0, 0), d);
      rocketP.userData.flame.scale.set(1, 1 + 0.4 * Math.sin(t * 40), 1); reach(lucas, -1, q);
      if (close && t > 12.85) for (let i = 0; i < 4; i++) { const a = t - 12.85 - i * 0.12; if (a > 0 && a < 0.8) spr('star', q.clone().addScaledVector(d, -0.25 - a * 0.3).add(V(0, (hash(i, 3) - 0.5) * 0.2, 0)), 0.08 * (1 - a), { rot: a * 5 }); }
      c.focus = close ? headW(lucas) : headW(execs[2]);
    } },
    // one studio after another: three desks, three stamps
    reject2: { set: 'board', cap: 0.8, cam: (c) => { const i = c.t < 14.78 ? 0 : c.t < 15.45 ? 1 : 2, a = [14.11, 14.78, 15.45][i], b = [14.78, 15.45, 16.39][i], k = smooth((c.t - a) / (b - a)), D = DESKS3[i];
      return { pos: W3('board', D.x + 0.02, lerp(2.8, 2.5, k), D.z + 0.36), look: W3('board', D.x, 0.8, D.z - 0.02), fov: 42, roll: [0.08, -0.1, 0.05][i] + k * [0.06, 0.06, -0.05][i] }; },
    act(c) {
      const t = c.t, i = t < 14.78 ? 0 : t < 15.45 ? 1 : 2, hitT = [14.45, 15.12, 15.83][i], D = DESKS3[i];
      const down = t < hitT ? 1 - sstep(hitT - 0.28, hitT, t) : sstep(hitT + 0.12, hitT + 0.4, t);
      place(stamper, W3('board', D.x + 0.06, 0.81 + down * 0.7, D.z - 0.02), [0.15, -0.1, 0.2][i]); stamper.userData.sleeve.material = SLEEVE[i];
      if (t > hitT) { const m = place(stampMarks[i], W3('board', D.x + 0.04, 0.803, D.z - 0.02), 0, { rx: -Math.PI / 2, rz: [0.25, -0.18, 0.12][i], s: 1 + 0.4 * Math.max(0, 1 - (t - hitT) / 0.12) }); void m; if (t < hitT + 0.1) c.shake = 0.014; }
    } },

    // at last, a yes: a handshake across the desk
    yes: { set: 'office', cam: cams('office', [mv([0.1, 1.55, -1.55], { r: 175, yaw: 0.58, fov: 40, sx: 0.64, sy: 0.38 }, [0.1, 1.55, -1.55], { r: 198, yaw: 0.52 })]),
    act(c) {
      const t = c.t, shake = t > 17.2, up = sstep(16.45, 16.95, t);
      guy(boss, t, 'office', 0.15, -1.75 + 0.1 * up, { yaw: 0, y: seatY(boss, 0.55) * (1 - up), sit: 1 - up, pose: shake ? 'idle' : 'open', expr: 'happy', mouth: shake ? talkM(t, 1.2) : 0.5, lean: shake ? 0.28 : 0 });
      guy(lucas, t, 'office', -0.34, -0.35, { yaw: Math.PI, pose: 'idle', expr: shake ? 'happy' : 'neutral', mouth: shake ? 0.35 : 0, lean: shake ? 0.22 : 0, look: [0, 0] });
      if (shake) { const M = W3('office', -0.08, 1.06 + 0.035 * Math.sin(t * 15), -1.02); reach(boss, -1, M); reach(lucas, -1, M);
        burst('star', M.clone().add(V(0, 0.1, 0)), t, 17.39, 7, { speed: 0.9, size: 0.08, grav: 0.4, life: 0.8 }); }
      c.focus = headW(boss);
    } },
    // you could ask for much more money...
    deal: { set: 'office', cap: 0.84, cam: cams('office', [mv([0, 1.42, -0.12], { d: 3.3, yaw: Math.PI - 0.3, pitch: 0.12, fov: 46, sy: 0.33 }, [0, 1.42, -0.12], { d: 2.9, yaw: Math.PI - 0.22 })]),
    act(c) {
      const t = c.t, k = sstep(18.35, 19.6, t), pz = lerp(-1.3, -0.78, k);
      guy(lucas, t, 'office', 0, 0, { yaw: Math.PI, y: seatY(lucas, 0.55), sit: 1, expr: t > 19.3 ? 'happy' : 'shock', mouth: t > 19.3 ? 0.25 : 0.1, look: [0, 0.35], lean: 0.08 + 0.1 * k });
      place(pileP, W3('office', 0.02, 0.83, pz), 0.05);
      guy(boss, t, 'office', -0.95, -1.45, { face: [0, pz], lean: 0.35, pose: 'idle', expr: 'happy', mouth: talkM(t, 0.9) });
      reach(boss, -1, W3('office', -0.12, 0.92, pz - 0.12)); reach(boss, 1, W3('office', -0.28, 0.9, pz - 0.02));
      if (t > 19.3) for (let i = 0; i < 5; i++) { const a = (t - 19.3 + i * 0.17) % 0.85; spr('bill', W3('office', -0.2 + i * 0.12, 0.95 + a * 0.5, pz + 0.05), 0.09, { rot: a * 4 + i, op: 1 - a / 0.85 }); }
      c.focus = headW(lucas);
    } },
    // ...but you ask for something else
    deal2: { set: 'office', cam: cams('office', [mv([0, 1.45, -0.12], { r: 250, yaw: Math.PI + 0.32, pitch: 0.06, fov: 48, sy: 0.4 }, [0, 1.45, -0.12], { r: 285, yaw: Math.PI + 0.24 })]),
    act(c) {
      const t = c.t, k = sstep(20.2, 20.9, t), pz = lerp(-0.78, -1.15, k);
      guy(lucas, t, 'office', 0, 0, { yaw: Math.PI, y: seatY(lucas, 0.55), sit: 1, pose: 'idle', expr: 'smirk', mouth: talkM(t, 0.8), lean: 0.12, headYaw: 0.1 });
      place(pileP, W3('office', 0.02, 0.83, pz), 0.05); reach(lucas, 1, W3('office', -0.1, 0.9, pz + 0.12));
      if (t > 20.6) { const a = lucas.arms.find((x) => x.side === -1), u = sstep(20.6, 20.85, t); a.sh.rotation.set(-2.5 * u, 0, -0.3 * u); a.el.rotation.set(-0.25 * u, 0, 0); spr('excl', headW(lucas).add(V(-0.35, 0.35, -0.05)), 0.13 * u); }
      c.focus = headW(lucas);
    } },
    // the sequels: written into the contract
    rights: { set: 'office', cap: 0.86, hand: 0.006, cam: cams('office', [mv([0, 0.84, -0.64], { d: 1.25, yaw: Math.PI - 0.1, pitch: 1.2, fov: 40, sy: 0.5 }, [0, 0.84, -0.64], { d: 1.02, yaw: Math.PI + 0.05 })]),
    act(c) {
      const t = c.t, k1 = sstep(21.65, 22.6, t);
      contractD.draw(k1.toFixed(2) + '/0', contractDraw(k1, 0));
      place(contractP, W3('office', 0.0, 0.836, -0.62), Math.PI, { rx: -Math.PI / 2 });
      guy(lucas, t, 'office', 0, 0, { yaw: Math.PI, y: seatY(lucas, 0.55), sit: 1, lean: 0.12, expr: 'smirk', headPitch: 0.4 });
      const u = -0.4 + 0.55 * k1 + 0.012 * Math.sin(t * 40), v = -0.086 + 0.02 * Math.sin(t * 23);
      const tip = W3('office', -u * 0.42, 0.845 + (k1 > 0 && k1 < 1 ? 0 : 0.03), -0.62 + v * 0.42);
      place(penP, tip, 0, { rz: 0.5, rx: 0.3 }); reach(lucas, -1, tip.clone().add(V(0.04, 0.09, 0.1)));
      c.focus = tip;
    } },
    // ...and the toys
    toys: { set: 'office', cap: 0.86, cam: cams('office', [mv([0, 1.42, -0.1], { r: 250, yaw: Math.PI - 0.25, pitch: 0.06, fov: 50, sx: 0.44, sy: 0.4 }, [0, 1.42, -0.1], { r: 280, yaw: Math.PI - 0.18 })]),
    act(c) {
      const t = c.t, k2 = sstep(23.35, 24.1, t), land = sstep(23.1, 23.42, t);
      contractD.draw('1/' + k2.toFixed(2), contractDraw(1, k2));
      place(contractP, W3('office', 0.0, 0.836, -0.62), Math.PI, { rx: -Math.PI / 2 });
      guy(lucas, t, 'office', 0, 0, { yaw: Math.PI, y: seatY(lucas, 0.55), sit: 1, lean: 0.05, expr: 'happy', mouth: 0.35 + 0.15 * Math.sin(t * 7), headYaw: 0.25 * land, headRoll: -0.1 * land });
      const F0 = holdIn(lucas, figs[0], 1, { f: 0.42, r: 0.42, dy: -0.75 + 0.62 * land, s: 3.2, yaw: 0.35 * Math.sin(t * 2.2), rz: 0.08 * Math.sin(t * 5) });
      burst(['star', 'spark'], F0.clone().add(V(0, 0.3, 0)), t, 23.45, 12, { speed: 0.8, size: 0.07, grav: 0.2, life: 0.9 });
      c.focus = headW(lucas);
    } },
    // the studio laughs; "toys? worth nothing!" into the bin
    laugh: { set: 'office', cam: cams('office', [{ t1: 26.5, ...mv([0, 1.47, -1.85], { r: 140, yaw: 0.5, fov: 44, sy: 0.4 }, [0, 1.47, -1.85], { r: 165, yaw: 0.4 }) },
      { t1: 27.9, ...mv([0.25, 1.55, -1.7], { r: 185, yaw: 0.62, fov: 42, sy: 0.4 }, [0.25, 1.55, -1.7], { r: 205, yaw: 0.58 }) },
      { ...LAUGH_END, ease: 'io' }]),
    act(c) {
      const t = c.t, A = t < 26.5, bob = 0.025 * Math.sin(t * 18);
      guy(lucas, t, 'office', 0, 0, { yaw: Math.PI, y: seatY(lucas, 0.55), sit: 1, expr: 'neutral' });
      if (A) {
        guy(boss, t, 'office', 0.0, -1.8, { yaw: 0, y: seatY(boss, 0.55) + bob, sit: 1, pose: 'hips', expr: 'happy', mouth: 0.6 + 0.2 * Math.sin(t * 16), headPitch: -0.35 });
        reach(boss, -1, W3('office', -0.25, 0.9 + 0.08 * Math.abs(Math.sin(t * 9)), -1.25));
        guy(lawyer, t, 'office', 0.95, -1.95, { face: [0, 0], pose: 'hips', expr: 'happy', mouth: 0.55 + 0.2 * Math.sin(t * 15 + 1), headPitch: -0.3, y: Math.abs(bob) });
        guy(execs[1], t, 'office', -0.95, -2.05, { face: [0, 0], pose: 'point', expr: 'happy', mouth: 0.6 + 0.2 * Math.sin(t * 14 + 2), headPitch: -0.2, lean: 0.15 * Math.sin(t * 9) });
        for (const p of [boss, lawyer]) { const H = headW(p); spr('drop', H.clone().add(V(0.3, 0.05 - (t * 0.6 % 0.3), 0.2)), 0.05, { col: '#9ad8ff' }); }
      } else {
        const toss = t > 27.88;
        guy(boss, t, 'office', 0.25, -1.75, { yaw: 0.25, pose: 'idle', expr: 'smirk', mouth: t < 27.8 ? talkM(t, 1) : 0.45, headYaw: toss ? 0.3 : -0.25, headPitch: toss ? 0 : 0.05 });
        guy(lawyer, t, 'office', 0.95, -2.05, { face: [0, 0], pose: 'hips', expr: 'happy', mouth: 0.4 + 0.15 * Math.sin(t * 14) });
        const H = headW(boss), f = fwd(boss.root), r = rightOf(boss.root);
        if (!toss) { const wind = sstep(27.3, 27.85, t); const q = H.clone().addScaledVector(f, 0.38 - 0.2 * wind).addScaledVector(r, -0.25 - 0.1 * wind).add(V(0, -0.12 + 0.15 * wind, 0)); place(figs[0], q, 0.3, { s: 1.6, rz: 0.4 * Math.sin(t * 3) }); reach(boss, 1, q.clone().add(V(0, 0.06, 0))); }
        else { const a = sstep(27.88, 28.32, t), P0 = H.clone().addScaledVector(f, 0.2).addScaledVector(r, -0.35).add(V(0, 0.03, 0)), P1 = W3('office', 1.6, 0.34, -1.3);
          const q = P0.clone().lerp(P1, a); q.y += Math.sin(a * Math.PI) * 0.45; if (a < 1) place(figs[0], q, a * 9, { s: 1.6, rx: a * 7 }); reach(boss, 1, H.clone().addScaledVector(f, 0.45).addScaledVector(r, -0.4).add(V(0, 0.1, 0)));
          if (t > 28.3) burst('star', P1.clone().add(V(0, 0.1, 0)), t, 28.3, 6, { speed: 0.7, size: 0.07, grav: 0.4, life: 0.7 }); }
      }
      c.focus = A ? headW(boss) : t > 27.95 ? W3('office', 1.4, 0.6, -1.35) : headW(boss);
    } },

    // the shoot: a sandstorm, the canopy torn away, the camera going over
    shoot: { set: 'storm', cam: cams('desert', [mv([-0.3, 1.3, -0.4], { d: 8.2, yaw: 0.18, pitch: 0.12, fov: 44, sy: 0.46 }, [-0.1, 1.35, -0.3], { d: 6.6, yaw: 0.04 })]),
    act(c) {
      const t = c.t; c.shake = 0.018;
      guy(lucas, t, 'desert', 0, 0, { yaw: 0.2, pose: 'flail', flail: 1, expr: 'angry', mouth: talkM(t, 1.5, 11), lean: 0.05 });
      guy(crew[0], t, 'desert', 3 - (t - 28.95) * 3.6, -2.3, { yaw: -Math.PI / 2, pose: 'run', run: 1, expr: 'shock', mouth: 0.12 });
      guy(crew[1], t, 'desert', CANOPY.x - 1.7, CANOPY.z + 1.5, { face: [CANOPY.x - 1.4, CANOPY.z + 1.1], pose: 'hold', lean: -0.2, expr: 'angry', mouth: 0.3 }); reach(crew[1], -1, W3('desert', CANOPY.x - 1.4, 1.5, CANOPY.z + 1.1)); reach(crew[1], 1, W3('desert', CANOPY.x - 1.4, 1.1, CANOPY.z + 1.1));
      const rx = -1.5 + (t - 28.95) * 3.2; reflectors[0].position.set(rx, 0.55 + Math.abs(Math.sin(t * 6)) * 0.4, -1.2); reflectors[0].rotation.set(t * 5, 0.3, t * 3);
      guy(crew[2], t, 'desert', rx - 1.3, -1.4, { yaw: Math.PI / 2, pose: 'flail', flail: 1, run: 1, expr: 'shock', mouth: 0.12 });
      const tip = sstep(29.85, 30.3, t); dcam.position.set(-1.6, 0, -0.6); dcam.rotation.set(0, 0.5, tip * 1.25);
      guy(crew[3], t, 'desert', -2.3, -0.2, { face: [-1.6, -0.6], pose: t > 29.85 ? 'flail' : 'hold', flail: 1, expr: 'shock', mouth: 0.12, lean: 0.1 });
      if (t > 29.85) burst('sand', W3('desert', -1.0, 0.2, -0.6), t, 30.25, 6, { speed: 0.8, size: 0.4, grav: 0.3, life: 0.9 });
      const tear = sstep(29.9, 30.55, t); flap(t, 0.28 * (1 - tear) + 0.1); canopy.userData.cloth.position.set(-1.4 + tear * 3.5, 2.4 + tear * 1.6, 0); canopy.userData.cloth.rotation.set(tear * 0.8, 0, tear * 1.4);
      sandWind(W3('desert', 0, 0, 0), t, 40, { speed: 1.2, h: 3.5, d: 8, size: 0.8 });
      c.focus = headW(lucas);
    } },
    // so sure it will fail
    shoot2: { set: 'desert', desat: 0.3, cam: cams('desert', [mv([0, 1.3, 1.75], { r: 185, yaw: 0.06, pitch: 0.06, fov: 40, sy: 0.42 }, [0, 1.3, 1.75], { r: 215, yaw: -0.02 })]),
    act(c) {
      const t = c.t, up = t > 31.6;
      dchair.position.set(0, 0, 1.6); dchair.rotation.set(0, 0, 0);
      guy(lucas, t, 'desert', 0, 1.62, { yaw: 0, y: seatY(lucas, 0.535), sit: 1, lean: up ? 0.2 : 0.42, headPitch: up ? 0.05 : 0.4, expr: 'sad', mouth: 0, look: [0, up ? 0.2 : 0.5] });
      const H = headW(lucas), f = fwd(lucas.root), r = rightOf(lucas.root);
      if (!up) { reach(lucas, -1, H.clone().addScaledVector(f, 0.3).addScaledVector(r, 0.16).add(V(0, -0.1, 0))); reach(lucas, 1, H.clone().addScaledVector(f, 0.3).addScaledVector(r, -0.16).add(V(0, -0.1, 0))); }
      else { reach(lucas, -1, H.clone().addScaledVector(f, 0.32).addScaledVector(r, 0.2).add(V(0, -0.32, 0))); }
      spr('sweat', H.clone().add(V(0.33, 0.2, 0.1)), 0.1);
      const away = sstep(30.95, 31.35, t), C = W3('desert', 0.1 + away * 1.6, 1.3 - away * 1.1, 3.6);
      guy(crew[1], t, 'desert', 1.0 + away * 1.2, 3.5, { face: [0, 3.6], pose: 'hold', expr: 'neutral' });
      place(clapP, C, 0, { s: 2 }); clapP.userData.stick.rotation.z = 0.55 * (1 - sstep(30.72, 30.82, t)); reach(crew[1], 1, C.clone().add(V(0.12, 0.1, 0)));
      sandWind(W3('desert', 0, 0, 1), t, 12, { speed: 0.5, h: 2, d: 5, size: 0.5, op: 0.4 });
      c.focus = t < 31.0 ? C : headW(lucas);
    } },
    // the day of the premiere you are on a beach in Hawaii, building a sandcastle
    hawaii: { set: 'beach', cap: 0.82, cam: cams('beach', [{ ...mv([0, 0.88, -1.6], { d: 5.3, yaw: 0, pitch: 0.12, fov: 46, sy: 0.42 }, [0, 0.9, -1.8], { d: 8.5, yaw: 0.14, pitch: 0.4, fov: 50, sy: 0.42 }), ease: 'io' }]),
    act(c) {
      const t = c.t; updateSea(bsea, t, 0.5);
      castle.position.set(0, 0.05, -0.95); castle.scale.set(0.85, 0.75, 0.85);
      floorSit(lucasB, t, 'beach', -0.88, -1.8, { floor: 0.05, yaw: 0.45, lean: 0.2, expr: 'happy', mouth: talkM(t, 0.5), headPitch: -0.05 });
      floorSit(friend, t, 'beach', 0.9, -1.85, { floor: 0.05, yaw: -0.45, lean: 0.2, expr: 'happy', mouth: 0.25, headPitch: 0.0 });
      const plant = sstep(33.1, 33.6, t), FP = W3('beach', -0.32, 0.6 + 0.25 * (1 - plant), -1.05);
      place(flagP, FP, 0.3); reach(lucasB, -1, FP.clone().add(V(0, 0.18, 0)));
      reach(friend, 1, W3('beach', 0.45, 0.6 + 0.05 * Math.abs(Math.sin(t * 9)), -0.72));
      place(bucket, W3('beach', 1.0, 0.05, -0.7), 0);
      for (let i = 0; i < 4; i++) spr('gull', W3('beach', -8 + i * 5 + Math.sin(t * 0.5 + i) * 2, 9 + i, -14 - i * 3), 1.2, { rot: 0.2 * Math.sin(t * 4 + i) });
      c.focus = t < 33.5 ? W3('beach', 0, 0.7, -1.2) : W3('beach', 0, 1, -2);
    } },
    // but the film opens in only 32 cinemas: the marquee, then the projector starts
    premiere: { set: (c) => (c.t < 37.7 ? 'cinema' : 'booth'), cam: cams('cinema', [{ t1: 37.7, pos: [3.2, 1.3, 6.5], to: [2.4, 1.4, 5.2], look: [1.4, 2.5, -1.6], lookTo: [0.9, 2.3, -1.6], fov: 50 }, { t1: 39.78, set: 'booth', pos: [1.5, 1.55, 1.9], to: [1.15, 1.45, 1.35], look: [0, 1.3, -0.3], lookTo: [0, 1.32, -0.4], fov: 44 }]),
    act(c) {
      const t = c.t;
      if (t >= 37.7) return booth(c);
      bulbs.forEach((b, i) => b.material.color.set(Math.floor(t * 10 + i) % 3 ? '#ffe08a' : '#7a5a2a'));
      const walk = (p, x0, x1, z, t0, t1, o = {}) => { const k = THREE.MathUtils.clamp((t - t0) / (t1 - t0), 0, 1); guy(p, t, 'cinema', lerp(x0, x1, k), z, { yaw: -Math.PI / 2, pose: 'idle', walk: k < 1 ? 1 : 0, expr: 'happy', ...o }); };
      walk(pub[0], 5.5, 1.0, 0.4, 35.0, 37.7, { mouth: talkM(t, 0.6) }); walk(kids[1], 6.3, 1.8, 0.7, 35.0, 37.7, { pose: 'point' }); walk(pub[2], 7.6, 3.0, 0.3, 35.2, 37.9);
      guy(pub[1], t, 'cinema', -4.4, -0.6, { yaw: Math.PI, pose: 'talk', talk: 1 });
      c.focus = W3('cinema', 0, 3.6, -1.6);
    } },
    // the queues go round the block
    queue: { set: 'cinema', cap: 0.22, cam: cams('cinema', [{ pos: [-3.0, 10, 12], to: [0, 9, 10.5], look: [7.0, 0.5, -5.0], lookTo: [8.5, 0.5, -7.0], fov: 46 }]),
    act(c) {
      const t = c.t;
      bulbs.forEach((b, i) => b.material.color.set(Math.floor(t * 10 + i) % 3 ? '#ffe08a' : '#7a5a2a'));
      QP.forEach((p, i) => { const [x, z] = QUEUE[i], isKid = kids.includes(p), ph = hash(i, 4) * 6; const face = i < 6 ? [x - 1, z] : [x, z + 1], talk = !isKid && Math.sin(t * 0.8 + ph) > 0.3;
        guy(p, t, 'cinema', x + 0.12 * Math.sin(t * 0.5 + ph), z, { face, pose: isKid ? (i % 2 ? 'point' : 'cheer') : talk ? 'talk' : 'idle', talk: talk ? 1 : 0, y: isKid ? 0.12 * Math.max(0, Math.sin(t * 7 + ph)) : 0, expr: 'happy', mouth: talk ? talkM(t + ph, 0.8) : 0, headYaw: isKid ? 0 : 0.5 * Math.sin(ph) }); });
      c.focus = W3('cinema', 9, 1, -4);
    } },
    // in Hawaii, the phone: "put the news on!"
    phone: { set: 'beach', cam: cams('beach', [{ t1: 43.42, ...mv([5.1, 1.55, 1.75], { r: 165, yaw: Math.PI, pitch: 0.08, fov: 40, sx: 0.62, sy: 0.4 }, [5.1, 1.55, 1.75], { r: 195, yaw: Math.PI - 0.08 }) }, { t1: 44.55, ...mv([6.25, 1.33, 1.25], { d: 1.7, yaw: Math.PI + 0.25, pitch: 0.05, fov: 40, sy: 0.42 }, [6.25, 1.33, 1.25], { d: 1.35 }) }]),
    act(c) {
      const t = c.t, got = t > 42.6, news = t > 43.55; updateSea(bsea, t, 0.5);
      const ph = bc.userData.phone; ph.rotation.z = got ? 0 : 0.06 * Math.sin(t * 60);
      guy(lucasB, t, 'beach', 5.1, 1.75, { yaw: Math.PI, pose: 'idle', expr: t > 43.0 ? 'shock' : 'neutral', mouth: t > 43.0 ? 0.12 : talkM(t, got ? 0.6 : 0), lean: t > 43.0 ? -0.1 : 0.05, headYaw: news ? -0.45 : 0 });
      if (!got) { place(handsetP, W3('beach', 4.8, 1.33, 1.25), 0.3, { rz: Math.PI / 2 }); reach(lucasB, 1, W3('beach', 4.85, 1.32, 1.3)); spr('excl', W3('beach', 4.8, 1.6, 1.25), 0.12 * (1 + 0.2 * Math.sin(t * 30))); }
      else holdPhone(lucasB, handsetP, 1);
      tvD.draw(news ? 'news' : 'off', news ? newsDraw : (x, W, H) => { x.fillStyle = '#1a2a2a'; x.fillRect(0, 0, W, H); });
      bc.userData.tv.rotation.y = Math.PI;
      if (news && t < 43.7) c.flash = 0.05;
      c.focus = t < 43.42 ? headW(lucasB) : W3('beach', 6.25, 1.33, 1.1);
    } },
    // the highest-grossing film in history: the sandcastle goes
    record: { set: 'beach', cap: 0.88, cam: cams('beach', [mv([0, 1.4, -2.0], { d: 5.2, yaw: 0.1, pitch: -0.16, fov: 46, sy: 0.46 }, [0, 1.45, -2.0], { d: 4.6, yaw: -0.05 })]),
    act(c) {
      const t = c.t; updateSea(bsea, t, 0.5);
      const fall = sstep(46.2, 46.55, t); castle.position.set(0, 0.05, -1.0); castle.scale.set(1 + 0.25 * fall, 1 - 0.75 * fall, 1 + 0.25 * fall);
      const hug = t > 46.6, j1 = hug ? 0 : 0.28 * Math.max(0, Math.sin(t * 7.5)), j2 = hug ? 0 : 0.28 * Math.max(0, Math.sin(t * 7.5 + 1.6));
      guy(lucasB, t, 'beach', hug ? -0.46 : -0.6, -2.0, { yaw: hug ? 0.45 : 0.15, y: 0.05 + j1, pose: hug ? 'idle' : 'cheer', expr: 'happy', mouth: 0.6 });
      guy(friend, t, 'beach', hug ? 0.46 : 0.62, -2.05, { yaw: hug ? -0.45 : -0.15, y: 0.05 + j2, pose: hug ? 'idle' : 'cheer', expr: 'happy', mouth: 0.55 });
      if (hug) { const M = W3('beach', 0, 1.25, -1.95); reach(lucasB, 1, M.clone().add(V(0.25, 0, -0.15))); reach(friend, -1, M.clone().add(V(-0.25, 0, -0.15))); }
      burst('sand', W3('beach', 0, 0.4, -1.0), t, 46.2, 8, { speed: 0.9, size: 0.3, grav: 0.8, life: 0.8 });
      burst(['star', 'conf'], W3('beach', 0, 1.9, -2.0), t, 44.7, 14, { speed: 1.4, size: 0.1, grav: 1.2, life: 1.5, stagger: 0.05 });
      for (let i = 0; i < 3; i++) spr('gull', W3('beach', -4 + i * 4 + Math.sin(t * 0.6 + i), 6 + i, -8), 0.9, { rot: 0.2 * Math.sin(t * 4 + i) });
      c.focus = W3('beach', 0, 1.6, -2.0);
    } },

    // every child wants the figures... and the shelves are empty
    kids: { set: 'store', cap: 0.86, cam: cams('store', [mv([0, 1.15, -2.9], { d: 4.6, yaw: 0.42, pitch: 0.3, fov: 46, sx: 0.58, sy: 0.52 }, [0, 1.2, -2.9], { d: 4.0, yaw: 0.3 })]),
    act(c) {
      const t = c.t, look = t > 48.7;
      [[kids[1], -0.75, -2.25], [kids[2], 0.05, -2.05], [kids[4], 0.85, -2.3]].forEach(([k, x, z], j) => guy(k, t, 'store', x, z, { face: [0, -3.4], pose: look && j !== 1 ? 'point' : 'idle', expr: look ? 'sad' : 'neutral', headPitch: look ? -0.45 : -0.1, headYaw: look ? 0 : [0.6, -0.5, 0.4][j], y: j === 1 ? 0.08 * Math.max(0, Math.sin(t * 6)) : 0, mouth: 0.05 }));
      guy(clerk, t, 'store', -1.75, -2.5, { face: [0.6, -1.0], pose: 'shrug', expr: 'sad', mouth: 0.05 });
      c.focus = W3('store', 0, 1.0, -2.2);
    } },
    // the toy company can't make them in time for Christmas
    factory: { set: 'factory', cam: cams('factory', [{ t1: 51.15, ...mv([-1.6, 1.15, -0.5], { r: 165, yaw: 0.12, pitch: 0.04, fov: 44, sy: 0.38 }, [1.2, 1.15, -0.5], { yaw: -0.1 }), ease: 'lin' }, { t1: 52.19, ...mv([0.2, 2.9, -6.3], { d: 4.0, yaw: 0.05, pitch: 0, fov: 40, sy: 0.42 }, [0.2, 2.9, -6.3], { d: 3.4, yaw: -0.03 }) }]),
    act(c) { factoryFloor(c); const t = c.t; calD.draw(t < 51.15 ? 18 : Math.min(24, 18 + Math.floor((t - 51.15) / 0.05)), calDraw(t < 51.15 ? 18 : Math.min(24, 18 + Math.floor((t - 51.15) / 0.05)))); c.focus = t < 51.15 ? W3('factory', 0, 1.3, -0.75) : W3('factory', 0.2, 2.9, -6.3); } },
    // the solution: sell an empty box
    box: { set: 'factory', cam: cams('factory', [mv([5.2, 1.5, 2.6], { r: 140, yaw: Math.PI + 0.1, pitch: 0.1, fov: 44, sy: 0.42 }, [5.2, 1.5, 2.6], { r: 168, yaw: Math.PI }) ]),
    act(c) {
      const t = c.t, show2 = t > 53.6; factoryFloor(c, true);
      guy(boss2, t, 'factory', 5.2, 2.6, { yaw: Math.PI, pose: 'idle', expr: show2 ? 'happy' : 'smirk', mouth: talkM(t, 0.9) });
      if (!show2) holdIn(boss2, theBox, -1, { f: 0.25, r: 0.78, dy: -0.18, rz: -0.25, yaw: 0.3 }); else holdBoth(boss2, theBox, { f: 0.5, dy: -0.62, rx: 1.0, w: 0.27, gy: 0.1 }); setFlaps(theBox, 1);
      const H = headW(boss2); if (t > 52.4) spr('bulb', H.clone().add(V(0.0, 0.6 + 0.04 * Math.sin(t * 5), 0)), 0.3 * Math.min(1, (t - 52.4) / 0.15));
      if (t > 52.4) light(H.clone().add(V(0, 0.6, -0.3)), '#ffe890', 0.3, 3, 2);
      guy(workers[0], t, 'factory', 4.2, 1.9, { face: [5.2, 2.6], pose: 'idle', expr: show2 ? 'shock' : 'neutral', mouth: 0.1 }); guy(workers[1], t, 'factory', 6.2, 1.95, { face: [5.2, 2.6], pose: show2 ? 'shrug' : 'idle', expr: 'neutral' });
      if (show2) spr('q', headW(workers[0]).add(V(0, 0.5, 0)), 0.14);
      c.focus = H;
    } },
    // a certificate in every box... and a child reading it
    cert: { set: (c) => (c.t < 56.5 ? 'factory' : 'homeBlue'), cam: cams('factory', [{ t1: 56.5, pos: [0.1, 2.65, 0.75], to: [0.16, 2.3, 0.6], look: [0.16, 0.93, 0.0], lookTo: [0.18, 0.93, 0.0], fov: 42 }, { t1: 58.35, set: 'home', ...mv([0, 0.58, 0.05], { R: 0.26, r: 185, yaw: 0.2, pitch: 0.15, fov: 38, sy: 0.36 }, [0, 0.58, 0.05], { r: 215, yaw: 0.1 }) }]),
    act(c) {
      const t = c.t;
      if (t < 56.5) {
        factoryFloor(c, true, true);
        for (let i = 0; i < 3; i++) { const x = -0.6 + (t - 54.67) * 0.18 + (i - 1) * 0.78; const B = place(boxes[i + 1], W3('factory', x, 0.93, 0), 0); setFlaps(B, i === 1 ? 1 - sstep(55.85, 56.35, t) : i === 0 ? 0 : 1); if (i === 1) { const fall = sstep(54.95, 55.4, t); const cy = lerp(1.7, 0.95, fall); certP.visible = true; place(certP, W3('factory', x + 0.03 * Math.sin(t * 9) * (1 - fall), cy, 0.0), 0.2 * (1 - fall), { rx: -Math.PI / 2 + 0.3 * Math.sin(t * 11) * (1 - fall) }); B.userData.cert.visible = false; } }
                c.focus = W3('factory', 0.16, 0.95, 0);
      } else {
        c.focus = W3('home', 0, 0.55, 0.3);
        livingRoom(c, { noHero: true });
        const sigh = sstep(57.2, 57.6, t);
        floorSit(kid, t, 'home', 0, 0, { lean: 0.05 + 0.15 * sigh, expr: 'sad', mouth: 0.04, look: [0, 0.4], headPitch: 0.12 + 0.12 * sigh });
        holdBoth(kid, certP, { f: 0.36, dy: -0.42 - 0.05 * sigh, rx: -0.25, w: 0.22, s: 1 });
        if (t > 57.5) spr('drop', headW(kid).add(V(0.13, -0.05 - (t - 57.5) * 0.2, 0.25)), 0.05, { col: '#9ad8ff' });
      }
    } },
    // spring 1978: the parcel arrives; 40 million toys
    spring: { set: (c) => (c.t < 60.6 ? 'street' : 'storeSpring'), cam: cams('street', [{ t1: 60.6, ...mv([-0.6, 1.0, -1.0], { d: 7, yaw: 0.35, pitch: 0.1, fov: 46, sy: 0.52 }, [-0.38, 0.95, -0.3], { d: 5.4, yaw: 0.25 }) }, { t1: 62.79, set: 'store', ...mv([1.8, 1.0, 0.4], { d: 4.0, yaw: -0.95, pitch: 0.08, fov: 46, sy: 0.52 }, [1.8, 1.0, 0.4], { d: 3.4, yaw: -0.85 }) }]),
    act(c) {
      const t = c.t;
      if (t < 60.6) {
        const mk2 = sstep(58.35, 59.25, t), kk = sstep(58.5, 59.25, t), got = t > 59.3;
        guy(mailman, t, 'street', lerp(-3.4, -0.62, mk2), 0.35, { yaw: Math.PI / 2, pose: got ? 'wave' : 'hold', walk: mk2 < 1 ? 1 : 0, expr: 'happy', mouth: got ? 0.4 : 0.2 }); place(bagP, headW(mailman).add(V(-0.15, -0.95, 0.3)), 0.3);
        guy(kid, t, 'street', 0.05, lerp(-2.8, -0.35, kk), { face: got ? [2, 3] : [-0.6, 0.35], pose: got ? 'cheer' : 'run', run: kk < 1 ? 1 : 0, y: got ? 0.2 * Math.max(0, Math.sin(t * 8)) : 0, expr: 'happy', mouth: 0.55 });
        if (!got) holdBoth(mailman, parcelP, { f: 0.4, dy: -0.62, w: 0.27, s: 0.9 }); else { const H = headW(kid); place(parcelP, H.clone().add(V(0, 0.42, 0)), 0.3, { s: 0.75 }); reach(kid, -1, H.clone().add(V(0.15, 0.45, 0))); reach(kid, 1, H.clone().add(V(-0.15, 0.45, 0))); }
        guy(mum, t, 'street', 0.9, -4.9, { y: 0.4, face: [0, 0], pose: 'wave', expr: 'happy', mouth: 0.3 });
        for (let i = 0; i < 14; i++) { const ph = (t * 0.25 + hash(i, 51)) % 1; spr('petal', W3('street', -3 + hash(i, 52) * 6 + Math.sin(t + i) * 0.4, 3.2 - ph * 3.2, -2 + hash(i, 53) * 3), 0.08, { rot: t * 2 + i }); }
        c.focus = headW(kid);
      } else {
        xmasDeco.visible = false; emptyShelves.visible = false; fullShelves.visible = true;
        const ring = (t - 60.75) % 0.7;
        guy(clerk, t, 'store', 3.55, -1.65, { face: [1.8, 0.4], pose: 'idle', expr: 'happy', mouth: talkM(t, 0.6) }); reach(clerk, 1, W3('store', 3.1, 1.3 + (ring < 0.12 ? -0.05 : 0.02), -0.8));
        till.userData.drawer.position.z = 0.03 + 0.25 * sstep(60.9, 61.1, t);
        [[kids[2], 1.08, 0.16], [kids[3], 1.88, 0.34], [kids[4], 2.4, 0.73]].forEach(([k, x, z], j) => { guy(k, t, 'store', x, z, { face: [-1.1, 2.5], pose: 'hold', expr: 'happy', mouth: 0.35, y: j === 0 ? 0 : 0.1 * Math.max(0, Math.sin(t * 7 + j)) }); holdBoth(k, blis[j], { f: 0.45, dy: -0.55, w: 0.12, s: 1.1 }); });
        if (t > 60.9) burst('bill', W3('store', 3.0, 1.5, -0.4), t, 60.95, 10, { speed: 1.1, size: 0.1, grav: 0.9, life: 1.5, stagger: 0.12 });
        c.focus = headW(kids[2]);
      }
    } },
    // the rights that were worth nothing make you a multimillionaire
    money: { set: 'study', cam: (c) => { const k = smooth(c.u), a = aim([0, 1.45, 0.9], { d: lerp(5.2, 4.4, k), yaw: lerp(-0.5, 0.45, k), pitch: lerp(-0.05, 0.12, k), fov: 44, sy: 0.46 }); return { pos: W3('study', ...a.pos), look: W3('study', ...a.look), fov: 44 }; },
    act(c) {
      const t = c.t, jump = t > 64.9 && t < 65.6 ? Math.sin((t - 64.9) / 0.7 * Math.PI) * 0.3 : 0;
      sd.userData.frame.visible = true;
      guy(lucas, t, 'study', 0, 1.0, { yaw: 0, y: jump, pose: t > 64.9 ? 'cheer' : 'open', expr: 'happy', mouth: 0.5 + 0.2 * Math.sin(t * 12), headPitch: -0.15 });
      place(pile2, W3('study', 0.1, 0.8, 0.15), 0.2);
      rainOf('bill', W3('study', 0, 0, 1.0), t, t > 64.9 ? 46 : 28, { w: 3.2, h: 3.4, speed: 1.1, size: 0.15, d: 2.2 });
      burst('bill', W3('study', 0, 1.6, 1.0), t, 64.95, 16, { speed: 1.8, size: 0.14, grav: 1.0, life: 1.4 });
      c.focus = headW(lucas);
    } },
    // 2012: you sell your company
    sale: { set: 'modern', cam: cams('modern', [{ t1: 68.4, ...mv([0, 1.4, -1.85], { r: 165, yaw: -0.5, pitch: 0.1, fov: 40, sy: 0.45 }, [0, 1.4, -1.85], { r: 190, yaw: -0.4 }) }, { t1: 70.76, ...mv([1.38, 1.4, -1.5], { d: 5.3, yaw: 0.04, pitch: -0.1, fov: 42, sy: 0.45 }, [1.38, 1.4, -1.5], { d: 4.8, yaw: -0.04 }) }]),
    act(c) {
      const t = c.t;
      if (t < 68.4) {
        guy(lucasO, t, 'modern', 0, -2.0, { yaw: 0, y: seatY(lucasO, 0.52), sit: 1, lean: 0.22, expr: 'smirk', headPitch: 0.3 });
        const tip = W3('modern', 0.05 + 0.1 * sstep(66.4, 67.8, t) + 0.01 * Math.sin(t * 35), 0.81, -1.05 + 0.008 * Math.sin(t * 23)); place(penP, tip, 0, { rz: -0.4, rx: 0.3 }); reach(lucasO, -1, tip.clone().add(V(-0.02, 0.1, -0.03)));
        guy(buyer, t, 'modern', 1.95, -1.2, { yaw: -Math.PI / 2, y: seatY(buyer, 0.52), sit: 1, expr: 'happy', mouth: 0.2, headYaw: 0.15 });
        guy(lawyer, t, 'modern', 1.15, -2.15, { face: [0, -2.0], pose: 'hold', expr: 'neutral', headPitch: 0.2 });
        c.focus = headW(lucasO);
      } else {
        const fl = [68.9, 69.45, 70.1].some((x) => t > x && t < x + 0.08);
        guy(lucasO, t, 'modern', 0.8, -1.95, { face: [1.9, -1.1], expr: 'happy', mouth: 0.35, lean: 0.1 });
        guy(buyer, t, 'modern', 1.95, -1.05, { face: [0.8, -1.95], expr: 'happy', mouth: talkM(t, 0.8), lean: 0.1 });
        const M = W3('modern', 1.38, 1.04 + 0.03 * Math.sin(t * 14), -1.5); reach(lucasO, -1, M); reach(buyer, -1, M);
        if (fl) { c.flash = 0.22; spr('glow', W3('modern', 3.2, 1.8, 0.6), 1.2, { col: '#ffffff' }); }
        c.focus = headW(lucasO);
      }
    } },
    // and that empty box? today it goes under the hammer
    end: { set: 'auctionDark', cam: cams('auction', [{ pos: [0.7, 1.55, -0.9], to: [0.7, 1.5, -1.45], look: [0.7, 1.3, -3.4], lookTo: [0.7, 1.3, -3.4], fov: 40 }]),
    act(c) { auctionBox(c, true); c.focus = W3('auction', PED.x, 1.3, PED.z); } },
    end2: { set: 'auction', cam: cams('auction', [mv([-2.1, 1.6, -3.9], { r: 175, yaw: 0.4, pitch: 0.15, fov: 40, sy: 0.4 }, [-2.1, 1.6, -3.9], { r: 205, yaw: 0.32 })]),
    act(c) { auctionBox(c); auctionRoom(c); c.focus = headW(auctioneer); } },
    end3: { set: (c) => (c.t < 74.45 ? 'auction' : 'auctionDark'), cam: cams('auction', [{ t1: 74.45, ...mv([0, 1.3, 1.5], { d: 5.5, yaw: Math.PI, pitch: 0.35, fov: 50, sy: 0.45 }, [0, 1.3, 1.5], { d: 5.0, yaw: Math.PI + 0.08 }) }, { ...mv([0.7, 1.3, -3.4], { d: 1.5, yaw: 0.5, pitch: 1.3, fov: 40, sy: 0.5 }, [0.7, 1.35, -3.4], { d: 3.4, yaw: 0.15, pitch: 0.62, sy: 0.5 }), ease: 'out' }]),
    act(c) { auctionBox(c, c.t >= 74.45); auctionRoom(c, c.t < 74.45 ? 'bid' : 'calm'); if (c.t > 74.28 && c.t < 74.38) c.shake = 0.01; c.focus = c.t < 74.45 ? W3('auction', 0, 1.3, 0.9) : W3('auction', PED.x, 1.3, PED.z); } },
  };

  // cuts inside a shot get their own cue (same action, the next camera part)
  Object.assign(shots, { hookb: shots.hook, laughb: shots.laugh, laughc: shots.laugh, premiereb: shots.premiere, springb: shots.spring, saleb: shots.sale });

  // the projection booth: the reels turn, the beam goes out
  function booth(c) {
    const t = c.t;
    proj.userData.reels.forEach((r, i) => { r.rotation.x = -t * (i ? 5 : 3.4); });
    beam.material.opacity = 0.15 + 0.035 * Math.sin(t * 37) * Math.sin(t * 11);
    light(W3('booth', 0, 1.5, 1.4), '#ffe8b0', 0.35, 4, 2); light(W3('booth', 0, 1.2, -1.2), '#fff4d0', 0.5 + 0.1 * Math.sin(t * 31), 3, 2);
    for (let i = 0; i < 14; i++) { const ph = (t * 0.15 + hash(i, 71)) % 1, d = 0.2 + hash(i, 74) * 1.7, w = 0.9 * d / 3.2; spr('glow', W3('booth', (hash(i, 72) - 0.5) * w + Math.sin(t + i) * 0.03, 1.2 + (hash(i, 73) - 0.5) * w + ph * 0.1, -d), 0.02, { op: 0.7 * Math.sin(ph * Math.PI) }); }
    c.focus = W3('booth', -0.3, 1.6, 0.8);
  }
  // the queue: the public and the children
  const QP = [pub[0], kids[0], pub[1], pub[2], kids[1], pub[3], pub[4], kids[2], pub[5], pub[6], kids[3], pub[7], pub[8], kids[4], pub[9], pub[10], pub[11], kids[5], pub[12], pub[13], pub[14], pub[15]];
  // the factory floor: the belt runs, the presses pump, the workers rush; the clock spins
  function factoryFloor(c, calm = false, noWorkers = false) {
    const t = c.t, sp = calm ? 0.3 : 1.8; belt.userData.tex.offset.x = -t * sp * 3;
    machines.forEach((m, i) => { m.userData.piston.position.y = 1.05 + 0.22 * Math.abs(Math.sin(t * (calm ? 2 : 7) + i)); m.userData.lights.forEach((l, k) => l.material.color.set(Math.floor(t * 4 + k + i) % 3 ? ['#ff4a4a', '#ffd43b', '#4aff6a'][k] : '#3a3a3a')); });
    clock.userData.hp.rotation.z = -t * (calm ? 0.2 : 3); clock.userData.mp.rotation.z = -t * (calm ? 2 : 30);
    if (!calm) beltFigs.forEach((f, i) => { if (i > 4) return; const x = -4.4 + ((t * sp + i * 1.9) % 8.8); place(f, W3('factory', x, 0.93, 0.05 * Math.sin(i)), i, { s: 1.4 }); });
    if (noWorkers || calm) return;
    workers.forEach((w, i) => { const x = -2.3 + i * 2.3, ph = i * 1.7; guy(w, t, 'factory', x, -0.8, { yaw: 0, pose: i === 1 ? 'flail' : 'hold', flail: 1, lean: 0.25, expr: i === 1 ? 'shock' : 'angry', mouth: i === 1 ? 0.12 : 0.3, headYaw: 0.4 * Math.sin(t * 5 + ph) });
      if (i !== 1) { reach(w, -1, W3('factory', x + 0.2 + 0.25 * Math.sin(t * 9 + ph), 1.0, -0.1)); reach(w, 1, W3('factory', x - 0.2 + 0.25 * Math.sin(t * 9 + ph + 1), 1.0, -0.1)); }
      spr('sweat', headW(w).add(V(0.3, 0.2, 0.1)), 0.09); });
    guy(boss2, t, 'factory', 3.6, 1.2, { face: [0, -0.8], pose: 'flail', flail: 1, expr: 'angry', mouth: talkM(t, 1.3, 12) });
  }
  // the box on its pedestal, under the spotlight
  function auctionBox(c, dark = false) {
    place(theBox, W3('auction', PED.x, 1.14, PED.z), 0.45); setFlaps(theBox, 1);
    light(W3('auction', PED.x, 2.4, PED.z + 0.6), '#fff0c8', dark ? 0.45 : 0.25, 4, 2);
    for (let i = 0; i < 10; i++) { const ph = (c.t * 0.12 + hash(i, 61)) % 1; spr('glow', W3('auction', PED.x + (hash(i, 62) - 0.5) * 1.2, 1.4 + ph * 3, PED.z + (hash(i, 63) - 0.5) * 1.2), 0.025, { op: 0.6 * Math.sin(ph * Math.PI) }); }
    spot.material.opacity = dark ? 0.16 : 0.08;
  }
  // the room: the auctioneer and the bidders
  function auctionRoom(c, mode = 'start') {
    const t = c.t, bang = t > 74.28, up = sstep(72.4, 72.8, t);
    guy(auctioneer, t, 'auction', LECT.x, LECT.z - 0.5, { yaw: 0.15, pose: 'idle', expr: 'happy', mouth: bang && t < 74.6 ? 0.5 : talkM(t, 1.2, 10), lean: 0.08 });
    const H = headW(auctioneer), f = fwd(auctioneer.root), r = rightOf(auctioneer.root);
    const gq = H.clone().addScaledVector(f, 0.4).addScaledVector(r, 0.5).add(V(0, bang ? -0.55 + 0.85 * Math.max(0, 1 - (t - 74.28) / 0.25) : -0.25 + 0.55 * up, 0));
    place(gavelP, gq, auctioneer.root.rotation.y, { rx: bang ? 1.3 : 0.2 }); reach(auctioneer, -1, gq);
    ROWS.forEach(([x, z], i) => { if (i >= 10) return; const p = pub[i]; const pi = [1, 4, 6, 9].indexOf(i), raise = pi >= 0 && mode === 'bid' ? sstep(73.3 + pi * 0.17, 73.45 + pi * 0.17, t) : 0;
      guy(p, t, 'auction', x, z, { yaw: Math.PI, y: seatY(p, 0.51), sit: 1, expr: raise ? 'happy' : 'neutral', mouth: raise ? 0.3 : 0, headYaw: 0.15 * Math.sin(t * 0.7 + i), headPitch: -0.05 });
      if (pi >= 0) { const q = headW(p).add(V(0.0, -0.4 + 0.75 * raise, 0)).addScaledVector(rightOf(p.root), -0.35).addScaledVector(fwd(p.root), 0.15); place(paddles[pi], q, p.root.rotation.y + Math.PI); reach(p, -1, q.clone().add(V(0, 0.05, 0))); } });
  }

  // the canopy cloth: a ripple that the wind can make violent
  function flap(t, amp) { const g = canopy.userData.geo, b0 = canopy.userData.base, p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) p[i + 1] = b0[i + 1] + Math.sin(b0[i] * 2.2 + b0[i + 2] * 1.3 + t * 9) * amp * (b0[i] / 2.9 + 0.2); g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }
  contractP.rotation.order = 'YXZ';

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { lucas, kid, people },
    frame(t) {
      nSpr = 0; nLight = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); s.scale.set(1, 1, 1); }
      for (const L of LIGHTS) L.intensity = 0;
      for (const p of props) { p.visible = false; p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      for (const p of people) { p.root.rotation.order = 'XYZ'; p.root.rotation.set(0, p.root.rotation.y, 0); p.torso.rotation.x = 0; if (p.headMesh.userData.c0) p.headMesh.material.color.copy(p.headMesh.userData.c0); }
      for (const b of boxes) { setFlaps(b, 0); b.userData.cert.visible = true; }
      sd.userData.frame.visible = false;
      xmasDeco.visible = true; emptyShelves.visible = true; fullShelves.visible = false;
      till.userData.drawer.position.z = 0.03;
      castle.position.set(0, 0.05, -1.0); castle.scale.set(1, 1, 1);
      dchair.position.set(0.9, 0, 2.3); dchair.rotation.set(0, -0.5, 0);
      dcam.position.set(-1.6, 0, -0.6); dcam.rotation.set(0, 0.5, 0);
      reflectors.forEach((r, i) => { r.position.set(1.4 + i * 1.3, 0.55, -1.7 - i * 0.4); r.rotation.set(0, -0.4 + i * 0.3, 0); });
      canopy.userData.cloth.position.set(-1.4, 2.4, 0); canopy.userData.cloth.rotation.set(0, 0, 0); flap(t, 0.06);
      bc.userData.phone.rotation.set(0, Math.PI * 0.9, 0); bc.userData.tv.rotation.y = Math.PI;
      spot.material.opacity = 0.1;
      calD.draw(18, calDraw(18));
    },
  };
}
