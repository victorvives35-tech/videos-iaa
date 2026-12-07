// "El perro de 40 dólares" (1975-1977). Sets, cast, shots and cards for videos/rocky.txt. Sylvester Stallone, an actor
// with no parts and no money, could not feed his dog Butkus (a bullmastiff) and sold him to a stranger outside a shop for
// 40 dollars. After watching Chuck Wepner, an unknown, last almost fifteen rounds against Muhammad Ali on TV, he wrote the
// script of Rocky in about three days. The producers offered up to 360,000 dollars for a star to play it; he refused unless he
// played the boxer, and the film was made for about a million. With his first money he bought Butkus back (he said the new
// owner asked 15,000 dollars); Butkus is in Rocky and Rocky II. The poster of the fight was painted with the colours of the
// shorts the wrong way round; there was no money to redo it, so a scene was written in which the boxer complains and is told
// it does not matter. Rocky was the top-grossing film of 1976 and won the Oscar for best picture. Told in the second person.
// Nothing from the film is shown: no music, no costume, no poster, no likeness. Generic toon people and their places: the
// apartment, the shop at night (and by day), the arena, the producers' office, a street film set, the steps at dawn, the
// cinema in 1976 (night, snow) and the gala.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import { Dog } from '../dog.js';
import * as F from '../fruita.js';
import * as K from '../kit.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';

const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sstep = (a, b, x) => smooth((x - a) / (b - a));
const pulse = (t, a, b, e = 0.12) => sstep(a, a + e, t) * (1 - sstep(b - e, b, t));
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
const shirt = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#2a2420', outfit: 'shirt', button: o.button || '#efe8dc', hair: o.hair, mop: o.mop,
  mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, blush: o.blush || '#e8a0a0',
  hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket });
const suit = (top, top2, tie, o = {}) => ({ ...shirt(top, top2, o), outfit: 'suit', tie, button: o.button || '#f4f0e8' });
const hoodie = (top, top2, o = {}) => ({ skin: SK, top, top2, glove: HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: null, glasses: o.glasses, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090', mustache: o.mustache, shortBeard: o.shortBeard });
const boxer = (shorts, stripe, gloves, o = {}) => ({ ...shirt(o.skin || SK, shorts, o), top: o.skin || SK, outfit: 'boxer', shorts, stripe, boxGloves: true, glove: gloves, boot: o.boot || '#f4f0e8', ink: o.ink });
const HAIR = '#241a14';
const PAL = {
  // you: dark hair, a burgundy shirt; a brown corduroy jacket for business; white trunks with a red stripe as the boxer; a dinner jacket
  sly: shirt('#8a3a3a', '#6e2e2e', { mop: HAIR, button: '#f4e0d0', pocket: '#6e2e2e' }),
  slyJ: suit('#7a5636', '#5e4028', '#c89a4a', { mop: HAIR }),
  slyBox: boxer('#f6f2ea', '#c8322a', '#c8322a', { mop: HAIR }),
  slyTux: suit('#1e1e26', '#16161c', '#111114', { mop: HAIR, button: '#ffffff' }),
  // the stranger who buys the dog: a moustache, a flat cap, a green work jacket
  buyer: shirt('#4a6a4a', '#3a5a3a', { mop: '#3a2a1e', mustache: '#3a2a1e', style: 'flatcap', hat: '#5a4a3a', trim: '#4a3a2a', button: '#d8d0b8', pocket: '#3a5a3a' }),
  // the champion (white trunks, a black stripe) and the unknown boxer (blue trunks)
  champ: boxer('#f6f2ea', '#1a1a1a', '#c8322a', { skin: '#8a5a3e', mop: '#141010', ink: '#5a3424', blush: '#a8604a' }),
  wep: boxer('#2a5aa8', '#f6f2ea', '#c8322a', { mop: '#6a4a2a', ink: '#a88a78' }),
  ref: shirt('#f4f4f4', '#d8d8d8', { mop: '#8a8a8a', mustache: '#8a8a8a', button: '#1a1a1a' }),
  // the two producers: grey suit and glasses; brown suit and a moustache
  prodA: suit('#5a5e68', '#484c54', '#a8322a', { mop: '#3a3a3a', glasses: '#2a2a2a' }),
  prodB: suit('#6a4a32', '#543a26', '#2a5a8a', { mop: '#1a1410', mustache: '#1a1410' }),
  // the painter of the poster (overalls, a cap) and the promoter in the scene (a bow-tie suit)
  painter: shirt('#e8e0cc', '#c8c0aa', { mop: '#6a4a2a', style: 'cap', hat: '#c8322a', trim: '#a8222a', button: '#d8d0b8' }),
  promo: suit('#2e2e3a', '#22222c', '#c8322a', { mop: '#c8c8c8', mustache: '#c8c8c8' }),
  director: shirt('#4a7aa8', '#3a6288', { mop: '#3a2a1e', shortBeard: '#3a2a1e', style: 'cap', hat: '#1a1a1e', trim: '#111', button: '#e8e0d0' }),
};
// the crew: caps and work shirts
const CREW = [shirt('#e8a83a', '#c88a24', { mop: '#6a4a2a', style: 'cap', hat: '#2a5aa8', trim: '#1e4a8a' }), hoodie('#5a9a6a', '#467a54', { bob: '#c8903a' }),
  shirt('#c8c0a8', '#a8a088', { mop: '#2a1e14', shortBeard: '#2a1e14' }), hoodie('#c84a5a', '#a83a4a', { mop: '#3a2a1e', style: 'cap', hat: '#1a1a1e', trim: '#111' })];
// the public (seventies colours)
const PUB = [shirt('#c8622a', '#a84e22', { bob: '#3a2a1a', skirt: true }), hoodie('#4a8a7a', '#38706a', { mop: '#c8903a' }), shirt('#d8a83a', '#b88a2a', { mop: '#2a1e14', mustache: '#2a1e14' }),
  shirt('#7a5ab8', '#5e4498', { bob: '#c8903a', skirt: true }), shirt('#a8582a', '#8a4622', { mop: '#6a4a2a', glasses: '#2a2a2a' }), hoodie('#6a9a3a', '#548030', { bob: '#2a2420' }),
  shirt('#c8b898', '#a89a7a', { mop: '#8a5a2a', mustache: '#8a5a2a' }), shirt('#d86a8a', '#b8506e', { bob: '#e8c070', skirt: true }),
  hoodie('#3a5a7a', '#2a4660', { mop: '#2a2420' }), hoodie('#c8883a', '#a86e2a', { bob: '#6a3a1a' }), shirt('#7ab0c8', '#5a90a8', { mop: '#c8903a', glasses: '#2a2a2a' }),
  shirt('#a83a3a', '#8a2e2e', { bob: '#2a1e14', skirt: true }), hoodie('#6a5ab8', '#52449a', { mop: '#3a2a1e' }), shirt('#5aa87a', '#448a62', { bob: '#c8a060', skirt: true })];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.red { background: #ff5a4a; color: #fff; }
.sc.loc i.live { background: #e8222a; color: #fff; font-size: 46px; padding: 10px 22px 6px; }
.sc.loc i.wht { background: #fff; font-size: 46px; padding: 10px 22px 6px; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 92px; -webkit-text-stroke-width: 17px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 128px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 14px; font-size: 74px; color: #ffd43b; letter-spacing: -1px; -webkit-text-stroke-width: 15px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 200px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big b.gold { color: #ffd43b; font-size: 150px; letter-spacing: -4px; -webkit-text-stroke-width: 22px; }
.sc.big b.green { color: #7aff9a; font-size: 150px; letter-spacing: -4px; -webkit-text-stroke-width: 22px; }
.sc.big small { display: inline-block; font: 900 60px/1.05 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.big small.red { background: #ff5a4a; color: #fff; }
`;
const CARDS = {
  hook: { html: `<i class="red">ROCKY</i><b class="sm">VENDISTE<br>A TU PERRO</b>`, cls: 'loc', style: 'left:56px; top:110px', anim: 'slam', rot: -4, hold: true, dur: 3.5 },
  '15k': { html: `<b class="green"><span data-count="15000" data-dur="0.6" data-suffix=" $"></span></b><small>¡PARA RECUPERARLO!</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -3 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">STALLONE<b>«EL PERRO DE 40 $»</b></div>`, cls: 'title', style: 'left:0; top:100px; width:1080px', anim: 'pop', delay: 0.05 },
  live: { html: `<i class="live">● EN DIRECTO</i><i class="wht">1975</i>`, cls: 'loc', style: 'left:50px; top:90px', anim: 'slide', rot: 0, hold: true, dur: 6.75 },
  '3days': { html: `<b>3 DÍAS</b><small>UN GUION ENTERO</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -3 },
  offer: { html: `<b class="gold"><span data-count="360000" data-dur="0.9" data-suffix=" $"></span></b><small class="red">SI NO LO HACES TÚ</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -3 },
  budget: { html: `<b class="green">1 MILLÓN $</b><small>PARA TODA LA PELÍCULA</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -3 },
  record: { html: `<b class="gold">¡ÉXITO!</b><small>LA MÁS TAQUILLERA<br>DE 1976</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -3 },
  oscar: { html: `<i class="red">1977</i><b class="sm">ÓSCAR A LA<br>MEJOR PELÍCULA</b>`, cls: 'loc', style: 'left:56px; top:110px', anim: 'pop', rot: -3, delay: 0.3, hold: true, dur: 1.7 },
  two: { html: `<b class="gold">2 PELÍCULAS</b><small>ROCKY Y ROCKY II</small>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'pop', rot: -3 },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function stars(c, W, H, n, seed, col = '#ffe86a', r0 = 4, r1 = 9) { c.fillStyle = col; for (let i = 0; i < n; i++) { const x = hash(i, seed) * W, y = hash(i, seed + 1) * H, r = r0 + hash(i, seed + 2) * (r1 - r0); c.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.42 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); } }
const PAPER = '#fbf8ec';
const woodDraw = (base, line) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)'; c.fillRect(0, i * H / 8, W, H / 8); c.fillStyle = line; c.fillRect(0, i * H / 8, W, 3); c.fillRect(hash(i, 5) * W, i * H / 8, 3, H / 8); } };
// faded striped wallpaper with damp stains and a peeling corner
const wallpaperDraw = (c, W, H) => { c.fillStyle = '#a8b08a'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 32) { c.fillStyle = 'rgba(255,250,220,0.22)'; c.fillRect(x, 0, 12, H); c.fillStyle = 'rgba(90,100,60,0.18)'; c.fillRect(x + 18, 0, 3, H); }
  for (let i = 0; i < 5; i++) { const g = c.createRadialGradient(hash(i, 3) * W, hash(i, 4) * H * 0.5, 4, hash(i, 3) * W, hash(i, 4) * H * 0.5, 30 + hash(i, 5) * 50); g.addColorStop(0, 'rgba(120,96,50,0.35)'); g.addColorStop(1, 'rgba(120,96,50,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  c.fillStyle = '#d8ccb0'; c.beginPath(); c.moveTo(W * 0.78, H * 0.1); c.lineTo(W * 0.9, H * 0.12); c.lineTo(W * 0.84, H * 0.26); c.closePath(); c.fill(); c.strokeStyle = 'rgba(60,50,30,0.5)'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = 'rgba(60,50,30,0.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(W * 0.2, 0); c.lineTo(W * 0.24, H * 0.2); c.lineTo(W * 0.21, H * 0.32); c.stroke(); };
const brickDraw = (base = '#9a4a3a', mortar = '#c8b8a0') => (c, W, H) => { c.fillStyle = mortar; c.fillRect(0, 0, W, H); const bw = 32, bh = 14;
  for (let r = 0; r * bh < H; r++) for (let k = -1; k * bw < W; k++) { const x = k * bw + (r % 2) * bw / 2; c.fillStyle = new THREE.Color(base).offsetHSL(0, 0, (hash(r * 31 + k, 2) - 0.5) * 0.08).getStyle(); c.fillRect(x + 1, r * bh + 1, bw - 2, bh - 2); } };
// the window of the apartment: a brick wall and a fire escape across the alley; at night lit windows and a pink neon glow
const winDraw = (night) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); if (night) { g.addColorStop(0, '#0e1430'); g.addColorStop(1, '#3a2048'); } else { g.addColorStop(0, '#a8b4c0'); g.addColorStop(1, '#d8dce0'); } c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = night ? '#2a1e2a' : '#8a5a4a'; c.fillRect(W * 0.05, H * 0.18, W * 0.62, H); c.fillStyle = night ? '#1e1820' : '#7a4a3a'; c.fillRect(W * 0.72, H * 0.05, W * 0.3, H);
  for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) { const lit = night && hash(i * 3 + k, 7) > 0.4; c.fillStyle = lit ? '#ffd88a' : night ? '#141018' : '#4a5a6a'; c.fillRect(W * (0.1 + (i % 3) * 0.18), H * (0.3 + k * 0.34 + Math.floor(i / 3) * 0.0), W * 0.1, H * 0.16); }
  c.strokeStyle = night ? '#0a0a0e' : '#3a3a3e'; c.lineWidth = 4; for (const y of [0.52, 0.86]) { c.beginPath(); c.moveTo(W * 0.05, H * y); c.lineTo(W * 0.66, H * y); c.stroke(); for (let x = 0.07; x < 0.66; x += 0.05) { c.beginPath(); c.moveTo(W * x, H * y); c.lineTo(W * x, H * (y - 0.07)); c.stroke(); } }
  c.beginPath(); c.moveTo(W * 0.1, H * 0.86); c.lineTo(W * 0.5, H * 0.52); c.stroke();
  if (night) { c.fillStyle = 'rgba(255,80,160,0.35)'; c.beginPath(); c.arc(W * 0.86, H * 0.2, 40, 0, 7); c.fill(); letter(c, 'HOTEL', W * 0.86, H * 0.2, 22, '#ff7ac8', FONT, 900); }
  else { c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, 0, W, H * 0.12); } };
const calDraw = (day, month = 'MARZO', year = '1975') => (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8222a'; c.fillRect(0, 0, W, H * 0.34); letter(c, month, W / 2, H * 0.11, 34, '#ffffff'); letter(c, year, W / 2, H * 0.26, 44, '#ffe0d0');
  letter(c, `${day}`, W / 2, H * 0.66, 120, '#2a2a2a'); };
const noDraw = (seed) => (c, W, H) => { c.fillStyle = PAPER; c.fillRect(0, 0, W, H); c.fillStyle = '#6a6a74'; for (let i = 0; i < 7; i++) c.fillRect(12, 14 + i * 13, W - 24 - hash(i, seed) * 40, 4);
  c.save(); c.translate(W / 2, H * 0.62); c.rotate(-0.3 + hash(seed, 3) * 0.2); c.strokeStyle = 'rgba(210,30,40,0.9)'; c.lineWidth = 7; c.strokeRect(-46, -24, 92, 48); letter(c, 'NO', 0, 2, 40, 'rgba(210,30,40,0.92)'); c.restore(); };
const typePage = (n) => (c, W, H) => { c.fillStyle = PAPER; c.fillRect(0, 0, W, H); c.fillStyle = '#3a3a3a'; for (let i = 0; i < n; i++) c.fillRect(16, 16 + i * 14, W - 32 - hash(i, 7) * 60, 6); };
const coverDraw = (c, W, H) => { c.fillStyle = PAPER; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.strokeRect(10, 10, W - 20, H - 20); letter(c, 'ROCKY', W / 2, H * 0.3, 64, '#1a1a1a', MONO, 700);
  letter(c, 'GUION ORIGINAL', W / 2, H * 0.44, 22, '#3a3a3a', MONO, 700); c.strokeStyle = '#3a3a3a'; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, H * 0.66, 26, 0, 7); c.stroke(); c.beginPath(); c.moveTo(W / 2, H * 0.71); c.lineTo(W / 2, H * 0.86); c.moveTo(W / 2 - 36, H * 0.74); c.lineTo(W / 2 + 36, H * 0.74); c.stroke(); };
const checkDraw = (c, W, H) => { c.fillStyle = '#d8eed8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a6a3a'; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = '#2a6a3a'; c.fillRect(6, 6, W - 12, 26); letter(c, 'BANCO', 60, 20, 18, '#ffffff');
  c.font = `700 22px ${MONO}`; c.fillStyle = '#1a1a1a'; c.textAlign = 'left'; c.fillText('PÁGUESE A: S. STALLONE', 20, 64); letter(c, '360.000 $', W * 0.72, H * 0.72, 40, '#1a3a1a', MONO, 900); c.strokeStyle = '#1a1a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(24, H - 30); c.bezierCurveTo(60, H - 60, 90, H - 10, 140, H - 36); c.stroke(); };
const billDraw = (c, W, H) => { c.fillStyle = '#9ad88a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a5a2a'; c.lineWidth = 6; c.strokeRect(5, 5, W - 10, H - 10); c.beginPath(); c.arc(W / 2, H / 2, H * 0.3, 0, 7); c.stroke(); letter(c, '20', W * 0.16, H * 0.28, 28, '#2a5a2a'); letter(c, '20', W * 0.84, H * 0.72, 28, '#2a5a2a'); letter(c, '$', W / 2, H / 2 + 2, 40, '#2a5a2a'); };
const starPhoto = (c, W, H) => { c.fillStyle = '#e8c040'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a2a5a'; c.fillRect(14, 14, W - 28, H - 28); const g = c.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.45, W * 0.6); g.addColorStop(0, '#6a8ae8'); g.addColorStop(1, '#1a2a5a'); c.fillStyle = g; c.fillRect(14, 14, W - 28, H - 28);
  c.fillStyle = '#e8b890'; c.beginPath(); c.arc(W / 2, H * 0.46, W * 0.26, 0, 7); c.fill(); c.fillStyle = '#e8c040'; c.beginPath(); c.ellipse(W / 2, H * 0.27, W * 0.28, W * 0.12, 0, Math.PI, 0); c.fill(); c.beginPath(); c.ellipse(W * 0.6, H * 0.24, W * 0.2, W * 0.08, -0.3, 0, 7); c.fill();
  c.fillStyle = '#111'; c.fillRect(W * 0.28, H * 0.4, W * 0.44, H * 0.07); c.fillRect(W * 0.3, H * 0.42, W * 0.16, H * 0.08); c.fillRect(W * 0.54, H * 0.42, W * 0.16, H * 0.08);
  c.strokeStyle = '#7a2a2a'; c.lineWidth = 5; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(W / 2, H * 0.55, W * 0.12, 0.1, Math.PI - 0.1); c.fill(); c.stroke();
  c.fillStyle = '#c8322a'; c.fillRect(W * 0.3, H * 0.72, W * 0.4, H * 0.2); stars(c, W, H, 9, 3, '#fff6c8', 6, 13); letter(c, '★ ESTRELLA ★', W / 2, H - 30, 26, '#ffd43b'); };
const clapDraw = (l1, l2) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 20); c.beginPath(); c.moveTo(10, H / 2); c.lineTo(W - 10, H / 2); c.stroke();
  letter(c, l1, W / 2, H * 0.3, H * 0.2, '#ffffff', MONO, 700); letter(c, l2, W / 2, H * 0.72, H * 0.18, '#ffffff', MONO, 700); };
const chairDraw = (s) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); letter(c, s, W / 2, H / 2 + 3, H * 0.5, '#ffffff'); };
const roundDraw = (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8322a'; c.lineWidth = 10; c.strokeRect(8, 8, W - 16, H - 16); letter(c, 'ASALTO', W / 2, H * 0.26, 40, '#1a1a1a'); letter(c, '15', W / 2, H * 0.66, 120, '#c8322a'); };
const signDraw = (lines, bg, fg) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(8, 8, W - 16, H - 16); lines.forEach((s, i) => letter(c, s, W / 2, H * (i + 0.5) / lines.length + 4, Math.min(H / lines.length * 0.62, W / (s.length * 0.8)), fg)); };
const neonDraw = (on) => (c, W, H) => { c.fillStyle = '#1a1420'; c.fillRect(0, 0, W, H); c.strokeStyle = '#3a2a3a'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8);
  if (on) { c.shadowColor = '#ff4aa8'; c.shadowBlur = 24; } letter(c, 'TIENDA', W / 2, H * 0.48, H * 0.62, on ? '#ff8ad0' : '#5a3a4a'); c.shadowBlur = 0; };
const openDraw = (on) => (c, W, H) => { c.fillStyle = '#140e14'; c.fillRect(0, 0, W, H); if (on) { c.shadowColor = '#5af0ff'; c.shadowBlur = 16; } letter(c, 'ABIERTO 24 H', W / 2, H / 2 + 2, H * 0.46, on ? '#8af4ff' : '#2a3a40'); c.shadowBlur = 0; };
// the lit shop window: shelves of tins, bottles and boxes
const shelvesDraw = (c, W, H) => { c.fillStyle = '#fff4d8'; c.fillRect(0, 0, W, H); const cols = ['#c8322a', '#2a6ad8', '#e8a83a', '#3aa86a', '#8a5ad8', '#e8e0d0', '#d86a3a'];
  for (let r = 0; r < 4; r++) { const y = 20 + r * (H - 30) / 4; c.fillStyle = '#a8886a'; c.fillRect(0, y + (H - 30) / 4 - 10, W, 8); for (let k = 0; k < 18; k++) { const x = 8 + k * (W - 16) / 18, h = 24 + hash(r * 20 + k, 2) * 30, w = (W - 16) / 18 - 4; c.fillStyle = cols[(r * 5 + k) % cols.length]; c.fillRect(x, y + (H - 30) / 4 - 10 - h, w, h); } }
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.moveTo(W * 0.1, 0); c.lineTo(W * 0.3, 0); c.lineTo(W * 0.15, H); c.lineTo(0, H); c.fill(); };
// the boxing match on the TV: the ring from the TV camera, two boxers trading punches, the crowd, scan lines
const tvFight = (t, o = {}) => (c, W, H) => { c.fillStyle = '#1a1e2a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${200 + hash(i, 2) * 55},${180 + hash(i, 3) * 60},160,0.5)`; c.beginPath(); c.arc(hash(i, 4) * W, H * 0.12 + hash(i, 5) * H * 0.32, 3 + hash(i, 6) * 3, 0, 7); c.fill(); }
  if (Math.floor(t * 7) % 5 === 0) { c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(hash(Math.floor(t * 7), 9) * W, H * 0.25, 7, 0, 7); c.fill(); }
  c.fillStyle = '#d8d8d0'; c.beginPath(); c.moveTo(W * 0.12, H * 0.58); c.lineTo(W * 0.88, H * 0.58); c.lineTo(W, H * 0.95); c.lineTo(0, H * 0.95); c.fill();
  c.strokeStyle = '#c8322a'; c.lineWidth = 3; for (const y of [0.46, 0.38]) { c.beginPath(); c.moveTo(W * 0.12, H * (y + 0.12)); c.lineTo(W * 0.12, H * y); c.lineTo(W * 0.88, H * y); c.lineTo(W * 0.88, H * (y + 0.12)); c.stroke(); }
  const bx = (x, sh, sk, hit, punch) => { const y = H * 0.82; c.fillStyle = sk; c.fillRect(x - 12, y - 66, 24, 40); c.beginPath(); c.arc(x + hit * 4, y - 80, 15, 0, 7); c.fill(); c.fillStyle = sh; c.fillRect(x - 14, y - 30, 28, 18); c.fillStyle = '#1a1a1a'; c.fillRect(x - 10, y - 12, 7, 14); c.fillRect(x + 3, y - 12, 7, 14);
    c.fillStyle = '#c8322a'; c.beginPath(); c.arc(x + punch, y - 64, 8, 0, 7); c.fill(); c.beginPath(); c.arc(x - Math.sign(punch || 1) * 6, y - 56, 8, 0, 7); c.fill(); };
  const p = Math.max(0, Math.sin(t * 9)) * 22, h = Math.max(0, Math.sin(t * 9 - 0.4));
  bx(W * 0.4 - h * 3, '#2a5aa8', '#f2e0d0', -h, 18); bx(W * 0.6, '#f6f2ea', '#8a5a3e', 0, -p - 8);
  c.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2); const g = c.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#e8222a'; c.fillRect(10, 10, 70, 20); letter(c, 'DIRECTO', 45, 21, 13, '#ffffff'); };
// the poster of the fight, hanging in the arena: two painted boxers; k paints the shorts of the one on the left (the wrong colours)
const bannerDraw = (k = 1) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2a6a'); g.addColorStop(0.6, '#5a1a2a'); g.addColorStop(1, '#2a0e14'); c.fillStyle = g; c.fillRect(0, 0, W, H); stars(c, W, H * 0.3, 16, 4, '#fff6c8', 5, 11);
  c.strokeStyle = '#e8c040'; c.lineWidth = 14; c.strokeRect(10, 10, W - 20, H - 20); letter(c, 'GRAN COMBATE', W / 2, H * 0.09, 74, '#ffd43b'); c.fillStyle = '#ffffff'; c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.fillText('★ ★ ★', W / 2, H * 0.16);
  const fig = (x, skin, shorts, stripe, flip, paint = 1) => { c.save(); c.translate(x, 0); c.scale(flip ? -1 : 1, 1); c.lineWidth = 6; c.strokeStyle = '#111';
    c.fillStyle = skin; c.beginPath(); c.ellipse(0, H * 0.48, 92, 120, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(0, H * 0.3, 78, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#111'; c.beginPath(); c.arc(-24, H * 0.29, 8, 0, 7); c.arc(24, H * 0.29, 8, 0, 7); c.fill(); c.lineWidth = 6; c.beginPath(); c.moveTo(-36, H * 0.255); c.lineTo(-12, H * 0.265); c.moveTo(36, H * 0.255); c.lineTo(12, H * 0.265); c.stroke(); c.beginPath(); c.moveTo(-20, H * 0.345); c.lineTo(20, H * 0.345); c.stroke();
    c.fillStyle = '#c8322a'; for (const [gx, gy] of [[90, H * 0.36], [-70, H * 0.44]]) { c.beginPath(); c.arc(gx, gy, 46, 0, 7); c.fill(); c.stroke(); }
    c.save(); c.beginPath(); c.rect(-110, H * 0.56, 220, (H * 0.2) * paint); c.clip(); c.fillStyle = shorts; c.beginPath(); c.roundRect(-100, H * 0.56, 200, H * 0.16, 20); c.fill(); c.stroke(); c.fillStyle = stripe; c.fillRect(-100, H * 0.56, 200, 18); c.fillRect(-100, H * 0.56, 18, H * 0.16); c.fillRect(82, H * 0.56, 18, H * 0.16); c.restore();
    if (paint < 1) { c.strokeStyle = 'rgba(255,255,255,0.6)'; c.setLineDash([10, 10]); c.lineWidth = 3; c.strokeRect(-100, H * 0.56, 200, H * 0.16); c.setLineDash([]); c.strokeStyle = '#111'; }
    c.fillStyle = '#111'; c.fillRect(-60, H * 0.72, 40, H * 0.16); c.fillRect(20, H * 0.72, 40, H * 0.16); c.restore(); };
  fig(W * 0.28, '#f2e0d0', '#c8322a', '#f6f2ea', false, k); fig(W * 0.72, '#c8986a', '#e8c040', '#1a1a1a', true);
  letter(c, 'VS', W / 2, H * 0.5, 90, '#ffffff'); c.fillStyle = '#e8c040'; c.fillRect(W * 0.1, H * 0.9, W * 0.8, H * 0.06); letter(c, '¡ESTE SÁBADO!', W / 2, H * 0.93, 46, '#1a1a1a'); };
const marqDraw = (s2) => (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); letter(c, 'ROCKY', W / 2, H * 0.36, 220, '#1a1a1a'); letter(c, s2, W / 2, H * 0.82, 66, '#c8322a'); };
const posterDraw = (seed, a = '#0a0e2a', b = '#3a1a4a') => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); stars(c, W, H, 24, seed, '#fff6c8', 2, 5);
  c.fillStyle = ['#ff8a3a', '#6ad8ff', '#ffd43b'][seed % 3]; c.beginPath(); c.arc(W * (0.3 + hash(seed, 2) * 0.4), H * 0.45, W * 0.22, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(W * 0.12, H * 0.78, W * 0.76, H * 0.06); c.fillRect(W * 0.22, H * 0.87, W * 0.56, H * 0.04); };
const laDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5aa8e8'); g.addColorStop(1, '#e8f0e0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#a8a07a'; c.beginPath(); c.moveTo(0, H * 0.62); c.quadraticCurveTo(W * 0.3, H * 0.38, W * 0.55, H * 0.56); c.quadraticCurveTo(W * 0.8, H * 0.42, W, H * 0.55); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = '#d8d0c0'; for (let i = 0; i < 9; i++) c.fillRect(W * (0.05 + i * 0.1), H * (0.68 - hash(i, 3) * 0.1), W * 0.07, H * 0.4); c.fillStyle = '#2a3a2a';
  for (const px of [0.16, 0.42, 0.83]) { c.fillRect(W * px - 2, H * 0.3, 5, H * 0.6); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.5; c.beginPath(); c.ellipse(W * px + Math.cos(a) * 16, H * 0.3 + Math.sin(a) * 8 + 4, 18, 4, a, 0, 7); c.fill(); } } };
// the crowd in the dark around the ring: rows of heads against the bleachers
const crowdDraw = (seed) => (c, W, H) => { c.fillStyle = '#0e0c14'; c.fillRect(0, 0, W, H); for (let r = 0; r < 7; r++) for (let k = 0; k < 26; k++) { const x = (k + (r % 2) * 0.5) * W / 26, y = H * (0.12 + r * 0.13);
  c.fillStyle = ['#3a2a3a', '#2a2a3e', '#4a3a2a', '#2e3a3a'][(r + k + seed) % 4]; c.beginPath(); c.arc(x, y + 14, 15, Math.PI, 0); c.fill(); c.fillStyle = ['#c8a888', '#a87a5a', '#e8c8a8', '#7a5a3a'][(r * 3 + k + seed) % 4]; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); } };
// the row houses of the street film set
const rowDraw = (base, seed) => (c, W, H) => { brickDraw(base, '#d8c8b0')(c, W, H); for (let f = 0; f < 3; f++) for (let k = 0; k < 2; k++) { const x = W * (0.16 + k * 0.42), y = H * (0.1 + f * 0.3);
  c.fillStyle = '#f4f0e4'; c.fillRect(x - 6, y - 6, W * 0.26 + 12, H * 0.17 + 12); c.fillStyle = hash(f * 2 + k, seed) > 0.6 ? '#ffe8a8' : '#3a4a5a'; c.fillRect(x, y, W * 0.26, H * 0.17); c.fillStyle = '#f4f0e4'; c.fillRect(x + W * 0.125, y, 4, H * 0.17); } };
// the city at sunrise from the top of the steps: a long avenue, trees, towers, the low sun
const skylineDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a7ac8'); g.addColorStop(0.45, '#f8a87a'); g.addColorStop(0.7, '#ffd890'); g.addColorStop(1, '#ffe8c0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const sg = c.createRadialGradient(W * 0.56, H * 0.6, 10, W * 0.56, H * 0.6, 260); sg.addColorStop(0, 'rgba(255,250,220,1)'); sg.addColorStop(0.2, 'rgba(255,230,160,0.9)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff8e0'; c.beginPath(); c.arc(W * 0.56, H * 0.6, 46, 0, 7); c.fill();
  for (let i = 0; i < 26; i++) { const w = 24 + hash(i, 4) * 50, h = 40 + hash(i, 5) * (i % 5 === 2 ? 220 : 120), x = hash(i, 6) * W; c.fillStyle = i % 2 ? '#7a5a7a' : '#8a6a8a'; c.fillRect(x, H * 0.78 - h, w, h + H * 0.3); c.fillStyle = 'rgba(255,220,150,0.55)'; for (let k = 0; k < h / 16; k++) if (hash(i * 9 + k, 7) > 0.6) c.fillRect(x + 5, H * 0.78 - h + 8 + k * 16, w - 10, 5); }
  c.fillStyle = '#5a4a5a'; c.fillRect(0, H * 0.78, W, H); };
const stoneDraw = (c, W, H) => { c.fillStyle = '#d8ccb4'; c.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { c.fillStyle = hash(i, 2) > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(90,70,50,0.08)'; c.fillRect(hash(i, 3) * W, hash(i, 4) * H, 4 + hash(i, 5) * 12, 2); } };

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
    else if (kind === 'dollar') txt('$', '#7aff9a', 104);
    else if (kind === 'anger') { c.strokeStyle = '#e8322a'; c.lineWidth = 16; for (const [a, b] of [[[30, 50], [54, 54]], [[50, 30], [54, 54]], [[98, 50], [74, 54]], [[78, 30], [74, 54]], [[30, 78], [54, 74]], [[50, 98], [54, 74]], [[98, 78], [74, 74]], [[78, 98], [74, 74]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'bulb') { c.fillStyle = '#ffe04a'; c.beginPath(); c.arc(64, 52, 36, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#b8b8c0'; c.fillRect(46, 84, 36, 24); c.strokeRect(46, 84, 36, 24); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(56, 46, 14, 3.4, 4.6); c.stroke(); }
    else if (kind === 'drop') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(64, 14); c.bezierCurveTo(64, 14, 104, 66, 100, 84); c.arc(64, 84, 36, 0, Math.PI); c.bezierCurveTo(24, 66, 64, 14, 64, 14); c.closePath(); c.fill(); }
    else if (kind === 'streak') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(200,220,255,0)'); g.addColorStop(1, 'rgba(220,235,255,0.9)'); c.fillStyle = g; c.fillRect(58, 0, 12, H); }
    else if (kind === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'spark') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 12 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'smoke') { c.fillStyle = 'rgba(236,236,242,0.8)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 16, 0, 7); c.fill(); } }
    else if (kind === 'bill') { c.fillStyle = '#9ad88a'; c.strokeStyle = '#2a5a2a'; c.lineWidth = 5; c.fillRect(8, 34, 112, 60); c.strokeRect(8, 34, 112, 60); c.beginPath(); c.arc(64, 64, 18, 0, 7); c.stroke(); c.fillStyle = '#2a5a2a'; c.font = '900 30px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 64, 66); }
    else if (kind === 'page') { c.fillStyle = '#fbf6e8'; c.strokeStyle = '#2a2a2a'; c.lineWidth = 5; c.fillRect(20, 10, 88, 108); c.strokeRect(20, 10, 88, 108); c.fillStyle = '#3a3a3a'; for (let i = 0; i < 6; i++) c.fillRect(30, 24 + i * 14, 64 - (i % 3) * 12, 5); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(34, 50, 60, 28); }
    else if (kind === 'flake') { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 26, 0, 7); c.fill(); }
    else if (kind === 'ticket') { c.fillStyle = '#ff9a3a'; c.strokeStyle = '#8a3a1a'; c.lineWidth = 5; c.fillRect(12, 38, 104, 52); c.strokeRect(12, 38, 104, 52); c.setLineDash([6, 6]); c.beginPath(); c.moveTo(86, 40); c.lineTo(86, 88); c.stroke(); c.setLineDash([]); c.fillStyle = '#8a3a1a'; c.font = '900 22px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CINE', 48, 65); }
    else if (kind === 'moth') { c.fillStyle = '#b8ac98'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(64 + s * 26, 56, 26, 18, s * 0.5, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(64 + s * 18, 80, 16, 12, -s * 0.4, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#6a5a4a'; c.beginPath(); c.ellipse(64, 66, 7, 24, 0, 0, 7); c.fill(); c.stroke(); }
    else if (kind === 'cross') { c.fillStyle = '#e8322a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(42, 42); c.lineTo(86, 86); c.moveTo(86, 42); c.lineTo(42, 86); c.stroke(); }
    else if (kind === 'check') { c.fillStyle = '#3ac85a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(38, 66); c.lineTo(56, 84); c.lineTo(92, 44); c.stroke(); }
    else if (kind === 'crumb') { c.fillStyle = '#a8763a'; c.beginPath(); c.arc(64, 64, 34, 0, 7); c.fill(); c.stroke(); }
    else if (kind === 'impact') { c.fillStyle = '#fff4a8'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 26 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'lick') { c.fillStyle = '#ff8aa8'; c.beginPath(); c.ellipse(64, 64, 22, 44, 0, 0, 7); c.fill(); c.stroke(); }
  });
}

// ---------------------------------------------------------------- props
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
function studioLight(col = '#fff0d0') { const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, l = cylM(0.02, 0.02, 0.9, '#2a2a2e', Math.sin(a) * 0.22, 0.42, Math.cos(a) * 0.22, 0.003); l.rotation.set(Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3); g.add(l); }
  g.add(cylM(0.025, 0.025, 1.4, '#2a2a2e', 0, 1.4, 0, 0.003)); const h = new THREE.Group(); h.position.y = 2.15; g.add(h);
  const can = cylM(0.24, 0.2, 0.36, '#3a3a40', 0, 0, 0, 0.006); can.rotation.x = Math.PI / 2; h.add(can); const f = mesh(new THREE.CircleGeometry(0.22, 20), glowMat(col), { cast: false }); f.position.z = 0.19; h.add(f);
  g.userData.head = h; g.userData.face = f; return g; }
function trophy() { const g = new THREE.Group(); g.add(box(0.14, 0.06, 0.14, '#3a2a1e', 0, 0.03, 0, 0.003)); g.add(cylM(0.02, 0.03, 0.1, '#e8c040', 0, 0.11, 0, 0.003)); g.add(cylM(0.07, 0.03, 0.12, '#e8c040', 0, 0.22, 0, 0.003)); return g; }
function typewriter() {
  const g = new THREE.Group();
  g.add(box(0.46, 0.1, 0.36, '#3a4a5a', 0, 0.05, 0, 0.008)); g.add(box(0.44, 0.06, 0.16, '#2e3c4a', 0, 0.13, -0.08, 0.006));
  for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) { const key = cylM(0.012, 0.012, 0.012, '#f4f0e8', -0.17 + k * 0.038 + (r % 2) * 0.012, 0.11 + r * 0.012, 0.13 - r * 0.035, 0.002); g.add(key); }
  const roll = cylM(0.03, 0.03, 0.5, '#1a1a1a', 0, 0.19, -0.1, 0.004); roll.rotation.z = Math.PI / 2; g.add(roll);
  const pm = toonMat('#ffffff', { map: tex(128, 160, typePage(6)), side: THREE.DoubleSide });
  const page = plane(0.24, 0.3, pm, 0, 0.33, -0.13); page.rotation.x = -0.25; g.add(page); g.userData.page = page;
  return g;
}
function moneyBrick() { const g = new THREE.Group(); g.add(box(0.17, 0.04, 0.08, '#8acb7a', 0, 0.02, 0, 0.003)); g.add(box(0.04, 0.042, 0.082, '#f4ecd0', 0, 0.02, 0, 0)); return g; }
function moneyPile(n = 12) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const b = moneyBrick(); b.position.set(((i % 3) - 1) * 0.18, Math.floor(i / 6) * 0.042, (Math.floor(i / 3) % 2 - 0.5) * 0.09); b.rotation.y = (hash(i, 3) - 0.5) * 0.15; g.add(b); } return g; }
function phoneBase() { const g = new THREE.Group(); g.add(box(0.22, 0.09, 0.24, '#1a1a1a', 0, 0.045, 0, 0.005)); const top = cylM(0.1, 0.11, 0.06, '#1a1a1a', 0, 0.11, 0.02, 0.004); g.add(top); const dial = cylM(0.06, 0.06, 0.01, '#f4f0e8', 0, 0.1, 0.11, 0.003); dial.rotation.x = 1.0; g.add(dial); return g; }
function handset() { const g = new THREE.Group(); g.add(box(0.04, 0.2, 0.035, '#1a1a1a', 0, 0, 0, 0.004)); for (const s of [-1, 1]) g.add(cylM(0.032, 0.032, 0.04, '#1a1a1a', 0, s * 0.1, 0.02, 0.004)); return g; }
function tvSet(scrMat) { const g = new THREE.Group(); g.add(rbox(0.56, 0.44, 0.44, 0.04, '#8a5a34', 0, 0.22, 0, 0.008)); g.add(box(0.44, 0.34, 0.01, '#1a1a1a', -0.04, 0.23, 0.22, 0)); const s = plane(0.38, 0.29, scrMat, -0.04, 0.23, 0.226); g.add(s);
  for (let i = 0; i < 2; i++) g.add(cylM(0.022, 0.022, 0.02, '#d8c8a8', 0.21, 0.3 - i * 0.1, 0.225, 0.002)).rotation.x = Math.PI / 2;
  for (const s2 of [-1, 1]) { const a = cylM(0.005, 0.005, 0.46, '#c8c8c8', s2 * 0.1, 0.62, 0, 0); a.rotation.z = s2 * 0.5; g.add(a); g.add(ball(0.012, '#c8c8c8', s2 * 0.21, 0.82, 0, 0)); } g.userData.screen = s; return g; }
function makeCar({ paint = '#7a1e26', wagon = true } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const P = toonMat(paint), dark = toonMat('#1e1e22'), glass = toonMat('#2a3a4a', { transparent: true, opacity: 0.45, depthWrite: false });
  const L = 4.8, Wd = 1.76, zf = 0.75, zb = wagon ? -2.25 : -1.25, yb = 0.94, yt = 1.7;
  body.add(box(Wd, 0.6, L, P, 0, 0.64, 0, 0.016));
  if (!wagon) body.add(box(Wd, 0.1, 1.0, P, 0, 0.95, -1.9, 0.01));
  body.add(box(Wd - 0.14, 0.07, zf - zb - 0.1, wagon ? P : toonMat('#efe8d8'), 0, yt, (zf + zb) / 2 - 0.05, 0.012));
  for (const s of [-1, 1]) {
    for (const z of [zb + 0.04, -0.55, zf - 0.32]) body.add(box(0.07, yt - yb, 0.09, P, s * (Wd / 2 - 0.08), (yb + yt) / 2, z, 0.006));
    const side = mesh(new THREE.PlaneGeometry(zf - zb - 0.4, yt - yb - 0.06), glass, { cast: false }); side.rotation.y = s * Math.PI / 2; side.position.set(s * (Wd / 2 - 0.075), (yb + yt) / 2, (zf + zb) / 2 - 0.15); body.add(side);
    body.add(box(0.05, 0.05, L - 0.3, '#d8d8d4', s * (Wd / 2 + 0.01), 0.72, 0, 0.003));
  }
  const ws = mesh(new THREE.PlaneGeometry(Wd - 0.2, (yt - yb) / Math.cos(0.55)), glass, { cast: false }); ws.position.set(0, (yb + yt) / 2, zf + 0.12); ws.rotation.x = -0.55; body.add(ws);
  body.add(box(Wd - 0.2, 0.06, 0.5, P, 0, yb - 0.02, zf + 0.35, 0.008));
  for (const z of [L / 2 + 0.06, -L / 2 - 0.06]) body.add(box(Wd + 0.06, 0.2, 0.16, '#c8c8cc', 0, 0.42, z, 0.008));
  body.add(box(0.9, 0.24, 0.03, dark, 0, 0.72, L / 2 + 0.01, 0.004));
  for (const s of [-1, 1]) { const hl = mesh(new THREE.CircleGeometry(0.13, 16), glowMat('#fff4d0'), { cast: false }); hl.position.set(s * 0.62, 0.72, L / 2 + 0.012); body.add(hl); body.add(box(0.2, 0.3, 0.04, '#c8222a', s * (Wd / 2 - 0.14), 0.7, -L / 2 - 0.005, 0.004)); }
  for (const s of [-1, 1]) { body.add(box(0.6, 0.14, 0.55, '#5a4030', s * 0.42, 0.78, 0.15, 0.005)); body.add(box(0.58, 0.62, 0.12, '#5a4030', s * 0.42, 1.15, -0.14, 0.005)); }
  for (const [x, z] of [[-1, 1.5], [1, 1.5], [-1, -1.5], [1, -1.5]]) { const w = new THREE.Group(); w.position.set(x * 0.8, 0.33, z); g.add(w); const tyre = cylM(0.33, 0.33, 0.22, '#1a1a1e', 0, 0, 0, 0.008); tyre.rotation.z = Math.PI / 2; w.add(tyre); const hub = cylM(0.18, 0.18, 0.23, '#c8c8cc', 0, 0, 0, 0.004); hub.rotation.z = Math.PI / 2; w.add(hub); }
  return g;
}
function streetLamp(on = true) { const g = new THREE.Group(); g.add(cylM(0.07, 0.1, 4.4, '#2a2a30', 0, 2.2, 0, 0.006)); const arm = box(0.9, 0.08, 0.08, '#2a2a30', 0.4, 4.35, 0, 0.004); g.add(arm); g.add(cylM(0.25, 0.12, 0.25, '#2a2a30', 0.85, 4.3, 0, 0.006)); const b = ball(0.13, glowMat('#ffe8b0'), 0.85, 4.15, 0, 0); g.add(b); g.userData.bulb = b; return g; }
function trashCan() { const g = new THREE.Group(); g.add(cylM(0.27, 0.24, 0.8, '#8a8e94', 0, 0.4, 0, 0.008)); g.add(cylM(0.3, 0.3, 0.06, '#9a9ea4', 0, 0.83, 0, 0.006)); g.add(cylM(0.04, 0.04, 0.06, '#7a7e84', 0, 0.89, 0, 0.004)); return g; }
function hydrant() { const g = new THREE.Group(); g.add(cylM(0.13, 0.15, 0.6, '#c8322a', 0, 0.3, 0, 0.006)); g.add(ball(0.14, '#c8322a', 0, 0.62, 0, 0.006)); const n = cylM(0.06, 0.06, 0.36, '#c8322a', 0, 0.42, 0, 0.004); n.rotation.z = Math.PI / 2; g.add(n); return g; }
function payphone() { const g = new THREE.Group(); g.add(box(0.4, 0.7, 0.22, '#9aa0a8', 0, 1.35, 0, 0.006)); g.add(box(0.3, 0.12, 0.05, '#2a2a30', 0, 1.55, 0.12, 0.003)); const h = box(0.07, 0.28, 0.07, '#1a1a1a', -0.16, 1.32, 0.14, 0.003); g.add(h); g.add(box(0.5, 0.12, 0.3, '#3a6ab8', 0, 1.78, 0, 0.004)); return g; }
function bowl(full = false) { const g = new THREE.Group(); const m = mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.08, 20, 1, true), toonMat('#c8322a', { side: THREE.DoubleSide })); m.position.y = 0.04; g.add(outline(m, 0.004)); g.add(cylM(0.12, 0.12, 0.01, '#8a1e1a', 0, 0.006, 0, 0));
  const food = cylM(0.14, 0.14, 0.02, '#8a5a2a', 0, 0.07, 0, 0); food.visible = full; g.add(food); for (let i = 0; i < 7; i++) { const b = ball(0.03, '#a8703a', Math.cos(i * 0.9) * 0.08, 0.085, Math.sin(i * 0.9) * 0.08, 0.002); b.visible = full; g.add(b); } g.userData.food = [food, ...g.children.slice(-7)]; return g; }
function foodBag() { const g = new THREE.Group(); const b = rbox(0.24, 0.32, 0.12, 0.03, '#c8a06a', 0, 0, 0, 0.004); g.add(b); g.add(plane(0.18, 0.12, toonMat('#ffffff', { map: tex(96, 64, (c, W, H) => { c.fillStyle = '#c8322a'; c.fillRect(0, 0, W, H); letter(c, 'COMIDA', W / 2, H * 0.36, 18, '#ffffff'); letter(c, 'PERRO', W / 2, H * 0.72, 18, '#ffd43b'); }) }), 0, 0.02, 0.062)); return g; }
function cashBox() { const g = new THREE.Group(); g.add(box(0.4, 0.14, 0.28, '#3a6a4a', 0, 0.07, 0, 0.006)); const lid = new THREE.Group(); lid.position.set(0, 0.14, -0.14); g.add(lid); lid.add(box(0.4, 0.03, 0.28, '#3a6a4a', 0, 0.015, 0.14, 0.006)); g.add(box(0.36, 0.01, 0.24, '#1a2a1e', 0, 0.141, 0, 0)); g.userData.lid = lid; return g; }
function moneyBag() { const g = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(0.11, 16, 12), toonMat('#c8a06a')); b.scale.set(1, 0.9, 1); b.position.y = 0.1; g.add(outline(b, 0.005)); g.add(cylM(0.04, 0.06, 0.06, '#c8a06a', 0, 0.21, 0, 0.004)); g.add(cylM(0.045, 0.045, 0.015, '#8a5a2a', 0, 0.19, 0, 0)); const s = plane(0.1, 0.1, toonMat('#ffffff', { map: tex(64, 64, (c, W, H) => { c.clearRect(0, 0, W, H); letter(c, '$', W / 2, H / 2 + 2, 52, '#3a6a2a'); }), transparent: true }), 0, 0.1, 0.112); g.add(s); return g; }
function scaffold(h = 3.9) { const g = new THREE.Group(); for (const x of [-0.8, 0.8]) for (const z of [-0.5, 0.5]) g.add(box(0.06, h, 0.06, '#8a8e94', x, h / 2, z, 0.004)); for (let y = 1; y < h; y += 1.3) { g.add(box(1.7, 0.05, 0.05, '#8a8e94', 0, y, -0.5, 0.003)); g.add(box(1.7, 0.05, 0.05, '#8a8e94', 0, y, 0.5, 0.003)); }
  g.add(box(1.8, 0.08, 1.1, '#a8865a', 0, h, 0, 0.006)); for (const z of [0.52]) g.add(box(1.7, 0.04, 0.04, '#8a8e94', 0, h + 0.9, z, 0.002)); for (let i = 0; i < 3; i++) g.add(box(0.05, 0.05, 0.05, '#c8322a', -0.6 + i * 0.12, h + 0.07, 0.3, 0)); return g; }

export async function build(ctx) {
  const { scene, actor, show } = ctx;
  const O = { apt: V(0, 0, 0), store: V(-3000, 0, 0), arena: V(3000, 0, 0), office: V(-3000, 0, 3000), street: V(0, 0, 3000), cinema: V(3000, 0, 3000), oscar: V(0, 0, -3000), steps: V(3000, 0, -3000) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const W3 = (s, x, y, z) => V(...at(s, x, y, z));
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const sky = K.sky(scene, {});
  const SUNOFF = [120, 70, -300];
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { const f = off(); o.position.set(cam.position.x + f[0], cam.position.y + f[1], cam.position.z + f[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const TEX = Object.fromEntries(['heart', 'star', 'q', 'excl', 'note', 'dollar', 'anger', 'sweat', 'bulb', 'drop', 'streak', 'glow', 'spark', 'smoke', 'bill', 'page', 'conf', 'flake', 'ticket', 'moth', 'cross', 'check', 'crumb', 'impact', 'lick'].map((k) => [k, spriteTex(k)]));
  const sun = follow(mesh(new THREE.CircleGeometry(14, 32), new THREE.MeshBasicMaterial({ color: '#fff4d0', fog: false }), { cast: false }), () => SUNOFF, true); scene.add(sun);
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#ffe0a0', transparent: true, opacity: 0.6, depthWrite: false, fog: false })); sunGlow.scale.setScalar(110); follow(sunGlow, () => [SUNOFF[0], SUNOFF[1], SUNOFF[2] + 1]); scene.add(sunGlow);
  const moon = follow(mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#f4f0dc', fog: false }), { cast: false }), () => [-90, 110, -300], true); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#bcd0ff', transparent: true, opacity: 0.45, depthWrite: false, fog: false })); moonGlow.scale.setScalar(70); follow(moonGlow, () => [-90, 110, -299]); scene.add(moonGlow);
  const starsM = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => { const k = Math.floor(i / 3), a = hash(k, 1) * Math.PI * 2, e = 0.08 + hash(k, 2) * 1.3; return [Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500][i % 3]; }), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 }));
  starsM.frustumCulled = false; starsM.onBeforeRender = (r, sc, cam) => { starsM.position.copy(cam.position); starsM.updateMatrixWorld(); }; scene.add(starsM);
  const skyMode = (mode, cols, off = [120, 70, -300]) => () => { sky.visible = true; sky.setColors(...cols); const day = mode === 'day'; sun.visible = day; sunGlow.visible = day; moon.visible = !day; moonGlow.visible = !day; starsM.visible = !day; SUNOFF.splice(0, 3, ...off); };
  const daySky = (a = '#3a7ac9', b = '#a9d0ee', c = '#fff0d0', off) => skyMode('day', [a, b, c], off);
  const nightSky = (a = '#0a1230', b = '#1a2a5a', c = '#3a4a7a') => skyMode('night', [a, b, c]);
  const indoor = () => { sky.visible = false; sun.visible = false; sunGlow.visible = false; moon.visible = false; moonGlow.visible = false; starsM.visible = false; };

  // ---------------------------------------------------------------- effects
  const sprites = Array.from({ length: 200 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.heart, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; return s; };
  const LIGHTS = Array.from({ length: 6 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const tvD = dyn(256, 192), winD = dyn(256, 208), calD = dyn(128, 160), bannerD = dyn(512, 680), neonD = dyn(512, 96), openD = dyn(256, 64), pageD = dyn(128, 160), marqD = dyn(1024, 476);
  // a leash: a sagging rope from a to b, in short straight pieces
  const ropeM = toonMat('#8a2a1e');
  const ropeSegs = Array.from({ length: 16 }, () => { const m = mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), ropeM, { cast: false }); m.visible = false; scene.add(m); return m; });
  let nRope = 0;
  const seg = (a, b) => { const m = ropeSegs[nRope++ % ropeSegs.length]; const d = b.clone().sub(a), L = d.length(); m.visible = true; m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.scale.set(1, Math.max(0.001, L), 1); };
  function leash(a, b, sag = 0.15) { const c = a.clone().lerp(b, 0.5); c.y -= 2 * sag; let p = a; for (let i = 1; i <= 5; i++) { const u = i / 5, q = a.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(c, 2 * u * (1 - u)).addScaledVector(b, u * u); seg(p, q); p = q; } }

  // ================================================================ the apartment, 1975: a bed, a desk with a typewriter under the window, an armchair and the TV
  const ap = G.apt;
  const AH = 3.4;
  const aptWalls = {};
  const DESK = V(1.0, 0.8, -1.6), TVP = V(-2.95, 0.55, 0.9), BOWL = V(0.25, 0, 0.45);
  {
    ap.add(flat(7, 6.2, toonMat('#ffffff', { map: tex(512, 512, woodDraw('#7a5a3e', '#5a3e28')) }), 0, 0.005, 0));
    ap.add(flat(2.4, 1.7, toonMat('#ffffff', { map: tex(256, 180, (c, W, H) => { c.fillStyle = '#7a3a3a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8a05a'; c.lineWidth = 8; c.strokeRect(14, 14, W - 28, H - 28); c.fillStyle = '#5a2a2a'; c.fillRect(W * 0.6, H * 0.5, 40, 30); for (let i = 0; i < 18; i++) { c.fillStyle = '#c8a05a'; c.fillRect(i * W / 18, H - 6, 4, 10); } }) }), -0.6, 0.012, 0.5));
    const wpM = toonMat('#ffffff', { map: tex(512, 384, wallpaperDraw) });
    aptWalls.back = box(7, AH, 0.2, wpM, 0, AH / 2, -2.95, 0.01); ap.add(aptWalls.back);
    aptWalls.left = box(0.2, AH, 6.2, wpM, -3.3, AH / 2, 0, 0.01); ap.add(aptWalls.left);
    aptWalls.right = box(0.2, AH, 6.2, wpM, 3.3, AH / 2, 0, 0.01); ap.add(aptWalls.right);
    ap.add(box(7, 0.2, 6.2, '#c8c0a8', 0, AH, 0, 0));
    for (const [x, z, w, d] of [[0, -2.84, 7, 0.04], [-3.19, 0, 0.04, 6.2], [3.19, 0, 0.04, 6.2]]) ap.add(box(w, 0.14, d, '#5a3e28', x, 0.07, z, 0.003));
    // the window over the desk, its frame, the radiator under it
    const win = plane(1.3, 1.05, glowMat('#ffffff', { map: winD.tex }), DESK.x, 1.95, -2.84); ap.add(win);
    for (const [y, h] of [[2.5, 0.08], [1.4, 0.08], [1.95, 0.05]]) ap.add(box(1.42, h, 0.08, '#e8e0cc', DESK.x, y, -2.82, 0.004)); for (const x of [-0.68, 0, 0.68]) ap.add(box(0.06, 1.14, 0.08, '#e8e0cc', DESK.x + x, 1.95, -2.82, 0.003));
    ap.add(box(1.4, 0.06, 0.18, '#e8e0cc', DESK.x, 1.38, -2.76, 0.004));
    for (let i = 0; i < 8; i++) ap.add(box(0.06, 0.55, 0.1, '#c8c0b0', DESK.x - 0.42 + i * 0.12, 0.5, -2.8, 0.003));
    // the desk, the chair, the lamp, the phone, a mug
    ap.add(box(1.3, 0.06, 0.7, '#6a4a2e', DESK.x, DESK.y - 0.03, DESK.z, 0.008)); for (const sx of [-0.6, 0.6]) for (const sz of [-0.3, 0.3]) ap.add(box(0.06, DESK.y - 0.06, 0.06, '#4a3420', DESK.x + sx, (DESK.y - 0.06) / 2, DESK.z + sz, 0.004));
    const ch = new THREE.Group(); ch.position.set(DESK.x, 0, -2.25); ap.add(ch); ch.add(box(0.48, 0.05, 0.44, '#7a5230', 0, 0.47, 0, 0.004)); ch.add(box(0.48, 0.6, 0.05, '#7a5230', 0, 0.8, -0.22, 0.004)); for (const sx of [-0.21, 0.21]) for (const sz of [-0.19, 0.19]) ch.add(box(0.04, 0.46, 0.04, '#5a3a20', sx, 0.23, sz, 0.003));
    const lampG = new THREE.Group(); lampG.position.set(DESK.x - 0.5, DESK.y, DESK.z - 0.2); ap.add(lampG); lampG.add(cylM(0.09, 0.1, 0.03, '#2a4a3a', 0, 0.015, 0, 0.003)); const arm = cylM(0.012, 0.012, 0.42, '#2a4a3a', 0.06, 0.22, 0, 0.002); arm.rotation.z = -0.3; lampG.add(arm); const sh = cylM(0.05, 0.12, 0.14, '#2a4a3a', 0.14, 0.42, 0.04, 0.004); sh.rotation.z = -0.7; lampG.add(sh);
    const ph = phoneBase(); ph.position.set(DESK.x - 0.45, DESK.y, DESK.z + 0.12); ph.rotation.y = Math.PI + 0.3; ap.add(ph);
    ap.add(cylM(0.045, 0.04, 0.11, '#e8e0cc', DESK.x + 0.52, DESK.y + 0.055, DESK.z + 0.18, 0.003));
    for (let i = 0; i < 4; i++) { const b = plane(0.2, 0.26, toonMat('#ffffff', { map: tex(64, 84, (c, W, H) => { c.fillStyle = PAPER; c.fillRect(0, 0, W, H); c.fillStyle = '#c8322a'; c.fillRect(6, 6, W - 12, 12); c.fillStyle = '#6a6a74'; for (let k = 0; k < 4; k++) c.fillRect(8, 26 + k * 12, W - 20, 4); }), side: THREE.DoubleSide }), DESK.x + 0.15 + i * 0.05, DESK.y + 0.004 + i * 0.002, DESK.z + 0.22); b.rotation.set(-Math.PI / 2, 0, 0.3 * i - 0.4); ap.add(b); }
    // the rejection letters pinned on the wall, the calendar
    for (let i = 0; i < 5; i++) { const p = plane(0.34, 0.44, toonMat('#ffffff', { map: tex(128, 166, noDraw(i + 2)) }), -0.15 + (i % 3) * 0.4 - (i > 2 ? 0.2 : 0), 1.62 + (i > 2 ? 0.5 : 0) + hash(i, 4) * 0.08, -2.83); p.rotation.z = (hash(i, 5) - 0.5) * 0.25; ap.add(p); }
    ap.add(plane(0.44, 0.56, toonMat('#ffffff', { map: calD.tex }), -1.2, 1.85, -2.83));
    // the bed in the corner: a thin mattress, a grey blanket, a pillow
    const bed = new THREE.Group(); bed.position.set(-2.55, 0, -1.75); ap.add(bed);
    bed.add(box(1.15, 0.3, 2.1, '#5a4a3a', 0, 0.2, 0, 0.008)); bed.add(rbox(1.08, 0.16, 2.0, 0.05, '#e8e4d8', 0, 0.42, 0, 0.006)); bed.add(rbox(1.12, 0.1, 1.4, 0.05, '#6a7a8a', 0, 0.52, 0.32, 0.006)); bed.add(rbox(0.7, 0.14, 0.4, 0.07, '#f4f0e4', 0, 0.56, -0.75, 0.006));
    bed.add(box(1.15, 0.7, 0.08, '#5a4a3a', 0, 0.55, -1.05, 0.006));
    // the TV on its stand (the screen is drawn every frame) and the armchair
    ap.add(box(0.5, 0.55, 0.7, '#4a3420', TVP.x, 0.275, TVP.z, 0.006));
    const arm2 = new THREE.Group(); arm2.position.set(-1.75, 0, 0.9); arm2.rotation.y = -Math.PI / 2; ap.add(arm2);
    arm2.add(rbox(0.8, 0.42, 0.75, 0.08, '#8a6a3a', 0, 0.22, 0, 0.008)); arm2.add(rbox(0.8, 0.7, 0.2, 0.08, '#8a6a3a', 0, 0.7, -0.3, 0.008)); for (const s of [-1, 1]) arm2.add(rbox(0.16, 0.34, 0.75, 0.06, '#7a5a30', s * 0.36, 0.55, 0, 0.006));
    arm2.add(box(0.2, 0.12, 0.02, '#c8a06a', 0.12, 0.8, -0.19, 0)); arm2.add(ball(0.03, '#e8e0cc', -0.2, 0.42, 0.37, 0.003));
    const fl = new THREE.Group(); fl.position.set(-2.75, 0, 2.0); ap.add(fl); fl.add(cylM(0.14, 0.16, 0.04, '#2a2a2e', 0, 0.02, 0, 0.003)); fl.add(cylM(0.015, 0.015, 1.6, '#2a2a2e', 0, 0.8, 0, 0.002)); fl.add(cylM(0.16, 0.26, 0.3, '#d8c090', 0, 1.65, 0, 0.006));
    // the kitchen corner: a counter, a hot plate and a pot, an empty cupboard (open)
    ap.add(box(0.65, 0.9, 1.8, '#c8b89a', 2.95, 0.45, 0.2, 0.008)); ap.add(box(0.68, 0.05, 1.84, '#8a8a8e', 2.95, 0.92, 0.2, 0.004)); ap.add(box(0.36, 0.06, 0.5, '#3a3a3e', 2.95, 0.97, -0.25, 0.004)); ap.add(cylM(0.14, 0.13, 0.16, '#8a8e94', 2.95, 1.08, -0.25, 0.004));
    ap.add(box(0.45, 0.8, 1.2, '#d8c8a8', 3.0, 2.2, 0.4, 0.008)); ap.add(box(0.4, 0.03, 1.1, '#c8b89a', 2.95, 2.2, 0.4, 0.003)); const door = box(0.04, 0.78, 0.58, '#d8c8a8', 2.62, 2.2, 1.2, 0.004); door.rotation.y = 0.9; ap.add(door);
    // the door of the flat, a coat on its hook, a bare bulb hanging from the ceiling
    ap.add(box(0.06, 2.4, 1.0, '#6a4a2e', 3.2, 1.2, -1.6, 0.006)); ap.add(ball(0.04, '#d8b84a', 3.15, 1.15, -1.25, 0.003));
    ap.add(cylM(0.008, 0.008, 0.8, '#1a1a1a', 0, AH - 0.4, 0.2, 0)); ap.add(ball(0.07, glowMat('#fff2c8'), 0, AH - 0.85, 0.2, 0));
    // the dog's blanket by the counter
    ap.add(rbox(0.9, 0.06, 0.7, 0.03, '#6a5a8a', 1.9, 0.03, 1.15, 0.004));
  }
  const tvS = tvSet(glowMat('#ffffff', { map: tvD.tex })); tvS.position.copy(TVP).add(V(0, 0.55, 0)); tvS.position.y = 0.55; tvS.rotation.y = Math.PI / 2; tvS.scale.setScalar(1.4); ap.add(tvS);
  const tw = typewriter(); tw.position.set(DESK.x, DESK.y, DESK.z + 0.05); tw.rotation.y = Math.PI; ap.add(tw);
  const stack = new THREE.Group(); stack.position.set(DESK.x + 0.45, DESK.y, DESK.z - 0.15); ap.add(stack); for (let i = 0; i < 24; i++) { const p = box(0.22, 0.008, 0.29, PAPER, (hash(i, 2) - 0.5) * 0.02, 0.004 + i * 0.008, (hash(i, 3) - 0.5) * 0.02, 0.002); p.rotation.y = (hash(i, 4) - 0.5) * 0.08; stack.add(p); }
  const bowlA = bowl(false); bowlA.position.copy(BOWL); ap.add(bowlA);

  // ================================================================ the shop at night (and by day): the lit window, the neon sign, the sidewalk, parked cars
  const sp = G.store;
  let neonP, openP, lampS;
  {
    sp.add(flat(120, 3.2, toonMat('#ffffff', { map: tex(256, 64, (c, W, H) => { c.fillStyle = '#9a9a9e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#7a7a80'; c.lineWidth = 2; for (let x = 0; x < W; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } }) }), 0, 0.02, 0.6));
    sp.children.at(-1).material.map.wrapS = THREE.RepeatWrapping; sp.children.at(-1).material.map.repeat.set(20, 1);
    sp.add(box(120, 0.16, 0.25, '#8a8a90', 0, 0.08, 2.2, 0.004)); sp.add(flat(120, 16, '#2e2e36', 0, 0.005, 10));
    for (let i = 0; i < 12; i++) sp.add(box(2.2, 0.01, 0.14, '#d8c84a', -26 + i * 4.8, 0.012, 7.0, 0));
    // the facade: the shop in the middle, brick buildings on both sides, fire escapes, upper windows
    const brickM = (b, rep = 6) => { const t = tex(256, 256, brickDraw(b)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep * 0.6); return toonMat('#ffffff', { map: t }); };
    sp.add(box(6.2, 9, 1, brickM('#8a3a2e', 3), 0, 4.5, -1.5, 0.02)); sp.add(box(8, 11, 1, brickM('#6a4a3a', 4), -7.1, 5.5, -1.6, 0.02)); sp.add(box(8, 8, 1, brickM('#7a5a4a', 4), 7.1, 4, -1.6, 0.02));
    for (const [x, w] of [[-14, 6], [14, 6], [-20, 6], [20, 6]]) sp.add(box(w, 7 + hash(x, 2) * 4, 1, brickM(['#5a4a4a', '#6a3a2e'][Math.abs(x) % 2], 3), x, 4, -1.6, 0.02));
    sp.add(box(5.6, 2.8, 0.1, '#1a1a20', 0, 1.4, -0.98, 0.006));
    sp.add(plane(2.3, 1.55, glowMat('#ffffff', { map: tex(512, 344, shelvesDraw) }), -1.3, 1.35, -0.92));
    sp.add(plane(1.0, 2.3, glowMat('#fff0c8'), 1.0, 1.2, -0.92)); sp.add(box(1.1, 0.06, 0.08, '#c8c8cc', 1.0, 2.37, -0.9, 0.003)); sp.add(box(0.06, 0.4, 0.04, '#c8c8cc', 0.62, 1.15, -0.88, 0.002));
    sp.add(box(5.8, 0.25, 0.9, '#c8322a', 0, 3.35, -0.6, 0.008)); for (let i = 0; i < 12; i++) sp.add(box(0.47, 0.25, 0.03, i % 2 ? '#c8322a' : '#f4f0e4', -2.65 + i * 0.48, 3.12, -0.14, 0.002));
    for (const s of [-1, 1]) for (let f = 0; f < 2; f++) { sp.add(plane(1.0, 1.3, (hash(s + 2, f) > 0.4) ? glowMat('#ffd890') : toonMat('#2a3040'), s * 1.6, 5.0 + f * 2.4, -0.98)); sp.add(box(1.1, 0.08, 0.15, '#d8d0c0', s * 1.6, 4.32 + f * 2.4, -0.92, 0.003)); }
    for (const x of [-7.1, 7.1]) for (let f = 0; f < 3; f++) { const y = 2.6 + f * 2.4; sp.add(box(2.6, 0.06, 0.8, '#1e1e22', x, y, -0.7, 0.004)); for (let k = 0; k < 9; k++) sp.add(box(0.025, 0.55, 0.025, '#1e1e22', x - 1.25 + k * 0.31, y + 0.28, -0.32, 0)); sp.add(box(2.6, 0.03, 0.03, '#1e1e22', x, y + 0.55, -0.32, 0)); const lad = box(0.05, 2.6, 0.5, '#1e1e22', x + 0.8, y - 1.1, -0.7, 0.002); lad.rotation.x = 0.4; sp.add(lad);
      for (let k = 0; k < 2; k++) sp.add(plane(0.9, 1.2, hash(x + f, k + 3) > 0.5 ? glowMat('#ffc880') : toonMat('#252a36'), x - 0.7 + k * 1.4, y + 0.9, -1.08)); }
    sp.add(plane(2.4, 1.6, glowMat('#ffffff', { map: tex(256, 170, (c, W, H) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { c.fillStyle = '#8a9aa8'; c.beginPath(); c.arc(30 + i * 62, H * 0.6, 26, 0, 7); c.fill(); c.fillStyle = '#2a3a4a'; c.beginPath(); c.arc(30 + i * 62, H * 0.6, 16, 0, 7); c.fill(); } letter(c, 'LAVANDERÍA', W / 2, H * 0.18, 26, '#2a5aa8'); }) }), -7.1, 1.3, -1.08));
    // the far side of the street: dark blocks with lit windows
    for (let i = 0; i < 9; i++) { const x = -32 + i * 8, h = 8 + hash(i, 4) * 8; sp.add(box(7.6, h, 3, ['#3a3040', '#40343a', '#2e3442'][i % 3], x, h / 2, 17, 0.02)); for (let k = 0; k < 8; k++) sp.add(plane(0.9, 1.1, hash(i * 9 + k, 3) > 0.5 ? glowMat('#ffd890') : toonMat('#1a2030'), x - 2.7 + (k % 4) * 1.8, 2.5 + Math.floor(k / 4) * 2.6, 15.45)); }
    sp.children.slice(-81).forEach((m) => { if (m.geometry && m.geometry.type === 'PlaneGeometry') m.rotation.y = Math.PI; });
    // street furniture
    const pp = payphone(); pp.position.set(2.85, 0, -0.85); sp.add(pp);
    for (const x of [3.7, 4.25]) { const tc = trashCan(); tc.position.set(x, 0, -0.55); sp.add(tc); }
    const hy = hydrant(); hy.position.set(1.9, 0, 1.75); sp.add(hy);
    sp.add(box(0.5, 1.0, 0.45, '#2a5aa8', -2.5, 0.5, -0.6, 0.006)); sp.add(plane(0.36, 0.3, glowMat('#ffffff', { map: tex(64, 54, (c, W, H) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, W, H); letter(c, 'DIARIO', W / 2, 14, 13, '#1a1a1a'); c.fillStyle = '#6a6a74'; for (let k = 0; k < 3; k++) c.fillRect(6, 26 + k * 8, W - 12, 4); }) }), -2.5, 0.75, -0.37));
    for (const [x, p, w, yaw] of [[-8.8, '#6a4a2a', true, Math.PI / 2], [5.6, '#c8a03a', false, -Math.PI / 2], [12.5, '#4a6a5a', false, -Math.PI / 2], [-13.5, '#8a2a2a', false, Math.PI / 2]]) { const car = makeCar({ paint: p, wagon: w }); car.position.set(x, 0, 3.4); car.rotation.y = yaw; sp.add(car); }
  }
  neonP = plane(4.4, 0.82, glowMat('#ffffff', { map: neonD.tex }), 0, 3.95, -0.88); sp.add(neonP); sp.add(box(4.6, 1.0, 0.12, '#1a1420', 0, 3.95, -0.95, 0.006));
  openP = plane(0.9, 0.22, glowMat('#ffffff', { map: openD.tex }), -1.3, 2.25, -0.9); sp.add(openP);
  lampS = streetLamp(); lampS.position.set(3.5, 0, 1.9); lampS.rotation.y = -Math.PI / 2 - 0.3; sp.add(lampS);
  const lampS2 = streetLamp(); lampS2.position.set(6.5, 0, 1.85); lampS2.rotation.y = Math.PI / 2; sp.add(lampS2);

  // ================================================================ the arena: the ring under its lights, the crowd in the dark, the poster hanging at the back
  const ar = G.arena;
  const RT = 1.0, BAN = V(0, 6.2, -11);
  let bannerP, scaf, rigLamps = [], arCrowd = []; const backStands = new THREE.Group();
  {
    ar.add(flat(60, 60, '#1e1c22', 0, 0.005, 0));
    ar.add(box(6.2, RT, 6.2, '#1a1a2a', 0, RT / 2, 0, 0.012)); ar.add(flat(6.0, 6.0, '#e8e4dc', 0, RT + 0.012, 0)); ar.add(flat(5.2, 5.2, '#d8d4ca', 0, RT + 0.014, 0));
    for (const s of [-1, 1]) { ar.add(box(6.24, 0.24, 0.05, '#c8322a', 0, RT - 0.14, s * 3.1, 0.004)); ar.add(box(0.05, 0.24, 6.24, '#c8322a', s * 3.1, RT - 0.14, 0, 0.004)); }
    const corners = [[-2.75, -2.75, '#c8322a'], [2.75, 2.75, '#2a5aa8'], [-2.75, 2.75, '#f4f0e4'], [2.75, -2.75, '#f4f0e4']];
    for (const [x, z, c] of corners) { ar.add(cylM(0.07, 0.07, 1.5, '#c8c8cc', x, RT + 0.75, z, 0.006)); ar.add(rbox(0.26, 1.2, 0.26, 0.06, c, x, RT + 0.8, z, 0.006)); }
    const ropeCols = ['#c8322a', '#f4f0e4', '#2a5aa8'];
    for (let r = 0; r < 3; r++) { const y = RT + 0.45 + r * 0.42; for (const [a, b] of [[[-2.75, -2.75], [2.75, -2.75]], [[2.75, -2.75], [2.75, 2.75]], [[2.75, 2.75], [-2.75, 2.75]], [[-2.75, 2.75], [-2.75, -2.75]]]) {
      const A = V(a[0], y, a[1]), B = V(b[0], y, b[1]), d = B.clone().sub(A), L = d.length(); const m = outline(mesh(new THREE.CylinderGeometry(0.03, 0.03, L, 8), toonMat(ropeCols[r])), 0.004); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); ar.add(m); } }
    for (const [x, z] of [[-2.35, -2.35], [2.35, 2.35]]) { ar.add(cylM(0.18, 0.2, 0.06, '#5a3a24', x, RT + 0.5, z, 0.004)); for (let k = 0; k < 3; k++) { const a = k * 2.1; ar.add(cylM(0.025, 0.025, 0.5, '#5a3a24', x + Math.sin(a) * 0.13, RT + 0.25, z + Math.cos(a) * 0.13, 0.002)); } }
    for (let i = 0; i < 3; i++) ar.add(box(1.0, 0.33 * (i + 1), 0.4, '#3a3a44', 2.0, 0.165 * (i + 1), 3.35 + (2 - i) * 0.4, 0.004));
    // the light rig over the ring
    ar.add(box(5.4, 0.12, 0.12, '#3a3a40', 0, 6.4, -2.4, 0.004)); ar.add(box(5.4, 0.12, 0.12, '#3a3a40', 0, 6.4, 2.4, 0.004)); ar.add(box(0.12, 0.12, 5.4, '#3a3a40', -2.4, 6.4, 0, 0.004)); ar.add(box(0.12, 0.12, 5.4, '#3a3a40', 2.4, 6.4, 0, 0.004));
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.cos(a) * 2.4, z = Math.sin(a) * 2.4; const l = cylM(0.22, 0.16, 0.36, '#2a2a30', x, 6.15, z, 0.004); ar.add(l); const f = mesh(new THREE.CircleGeometry(0.15, 16), glowMat('#fff4d8'), { cast: false }); f.rotation.x = Math.PI / 2; f.position.set(x, 5.96, z); ar.add(f); rigLamps.push(f); }
    ar.add(cylM(0.02, 0.02, 10, '#2a2a30', 0, 11.4, 0, 0));
    // the bleachers in the dark: stepped rows with painted crowds
    ar.add(backStands); ar.add(box(34, 13, 0.4, '#6a5e6e', 0, 6.5, -14.2, 0.01)); for (let i = 0; i < 5; i++) { const wl = mesh(new THREE.CircleGeometry(0.35, 16), glowMat('#fff4d8'), { cast: false }); wl.position.set(-12 + i * 6, 11, -13.95); ar.add(wl); } for (let i = 0; i < 6; i++) ar.add(box(0.3, 13, 0.5, '#2a2630', -15 + i * 6, 6.5, -13.9, 0.004));
    for (const [x, z, w, h] of [[3.4, -12.6, 1.2, 0.9], [4.5, -12.8, 0.9, 0.7], [3.9, -12.5, 0.8, 0.6], [-5.2, -12.7, 1.4, 1.0]]) ar.add(box(w, h, w * 0.8, '#7a5a3a', x, h / 2 + (x === 3.9 ? 0.9 : 0), z, 0.006));
    for (let side = 0; side < 4; side++) { const a = side * Math.PI / 2, P = side === 2 ? backStands : ar; for (let r = 0; r < 5; r++) { const d = 8 + r * 1.4, h = 0.6 + r * 0.7; const b = box(22, h, 1.4, '#1a1820', 0, h / 2, 0, 0.006); b.position.set(Math.sin(a) * d, h / 2, Math.cos(a) * d); b.rotation.y = a; P.add(b);
      const cp = plane(22, 1.6, toonMat('#ffffff', { map: tex(512, 64, crowdDraw(side * 5 + r)) }), Math.sin(a) * (d - 0.71), h + 0.7, Math.cos(a) * (d - 0.71)); cp.rotation.y = a + Math.PI; P.add(cp); arCrowd.push(cp); } }
    // the commentators' table at ringside with the TV camera
    ar.add(box(2.4, 0.75, 0.6, '#2a3a6a', -3.0, 0.375, 4.4, 0.006)); ar.add(box(2.5, 0.05, 0.7, '#e8e4dc', -3.0, 0.77, 4.4, 0.004));
    const tvcam = new THREE.Group(); tvcam.position.set(3.8, 0, 4.4); tvcam.rotation.y = yawTo(3.8, 4.4, 0, 0); ar.add(tvcam); tvcam.add(cylM(0.06, 0.08, 1.6, '#3a3a40', 0, 0.8, 0, 0.004)); tvcam.add(box(0.36, 0.36, 0.7, '#6a6a74', 0, 1.8, 0, 0.008)); const tl = cylM(0.12, 0.1, 0.3, '#1a1a1e', 0, 1.8, 0.48, 0.004); tl.rotation.x = Math.PI / 2; tvcam.add(tl); tvcam.add(box(0.3, 0.06, 0.2, '#e8222a', 0, 2.02, 0.1, 0.003));
  }
  bannerP = plane(6.0, 8.0, glowMat('#ffffff', { map: bannerD.tex }), BAN.x, BAN.y, BAN.z); ar.add(bannerP); bannerP.visible = false;
  const banRig = new THREE.Group(); ar.add(banRig); banRig.add(box(6.6, 0.12, 0.12, '#3a3a40', 0, BAN.y + 4.1, BAN.z, 0.004)); for (const s of [-1, 1]) banRig.add(cylM(0.015, 0.015, 3, '#2a2a30', s * 2.8, BAN.y + 5.6, BAN.z, 0));
  scaf = scaffold(3.9); scaf.position.set(-1.6, 0, BAN.z + 0.55); ar.add(scaf);
  const rigBeam = (() => { const geo = new THREE.ConeGeometry(3.2, 5.2, 24, 1, true); geo.translate(0, -2.6, 0); const m = mesh(geo, new THREE.MeshBasicMaterial({ color: '#fff4d8', transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), { cast: false }); m.position.set(0, 6.2, 0); ar.add(m); return m; })();

  // ================================================================ the producers' office, 1975: wood panels, a big desk, a window on the hills
  const of = G.office;
  const OD = V(0, 0.8, -0.75), OH = 3.4;
  const offWalls = {};
  {
    of.add(flat(7, 6.4, toonMat('#ffffff', { map: tex(256, 256, (c, W, H) => { c.fillStyle = '#a8784a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 600; i++) { c.fillStyle = hash(i, 2) > 0.5 ? 'rgba(255,240,200,0.08)' : 'rgba(80,40,10,0.08)'; c.fillRect(hash(i, 3) * W, hash(i, 4) * H, 3, 3); } }) }), 0, 0.005, 0));
    const panel = toonMat('#ffffff', { map: tex(256, 256, (c, W, H) => { c.fillStyle = '#7a4e2e'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 32) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x, 0, 3, H); c.fillStyle = 'rgba(255,220,180,0.06)'; c.fillRect(x + 6, 0, 10, H); } }) });
    offWalls.back = new THREE.Group(); of.add(offWalls.back);
    offWalls.back.add(box(2.1, OH, 0.2, panel, -2.45, OH / 2, -2.7, 0.01)); offWalls.back.add(box(2.1, OH, 0.2, panel, 2.45, OH / 2, -2.7, 0.01)); offWalls.back.add(box(2.8, 0.9, 0.2, panel, 0, 0.45, -2.7, 0.01)); offWalls.back.add(box(2.8, 1.0, 0.2, panel, 0, OH - 0.5, -2.7, 0.01));
    offWalls.back.add(plane(2.8, 1.5, glowMat('#ffffff', { map: tex(512, 274, laDraw) }), 0, 1.65, -2.75)); for (const x of [-1.4, 0, 1.4]) offWalls.back.add(box(0.07, 1.5, 0.1, '#e8e0cc', x, 1.65, -2.62, 0.003)); offWalls.back.add(box(2.9, 0.07, 0.1, '#e8e0cc', 0, 2.4, -2.62, 0.003)); offWalls.back.add(box(2.9, 0.07, 0.12, '#e8e0cc', 0, 0.9, -2.6, 0.003));
    offWalls.left = box(0.2, OH, 6.4, panel, -3.5, OH / 2, 0, 0.01); of.add(offWalls.left); offWalls.right = box(0.2, OH, 6.4, panel, 3.5, OH / 2, 0, 0.01); of.add(offWalls.right);
    of.add(box(7, 0.2, 6.4, '#e8dcc8', 0, OH, 0, 0)); of.add(flat(3.4, 2.4, '#6a2a22', 0, 0.012, -0.2));
    // framed film posters (generic), a plant, a sofa, a bar cart
    for (const [x, z, sd, ry] of [[-3.38, -1.2, 3, Math.PI / 2], [-3.38, 0.6, 7, Math.PI / 2], [3.38, -1.2, 11, -Math.PI / 2], [3.38, 0.6, 5, -Math.PI / 2]]) { const g = new THREE.Group(); g.position.set(x, 1.95, z); g.rotation.y = ry; of.add(g); g.add(box(1.0, 1.4, 0.05, '#e8c040', 0, 0, 0, 0.006)); g.add(plane(0.88, 1.28, glowMat('#ffffff', { map: tex(128, 184, posterDraw(sd, ['#0a0e2a', '#2a0a1a', '#0a2a1a'][sd % 3], '#3a1a4a')) }), 0, 0, 0.03)); }
    of.add(cylM(0.22, 0.17, 0.42, '#c8603a', 2.7, 0.21, -2.1, 0.006)); for (let i = 0; i < 8; i++) { const lf = mesh(new THREE.SphereGeometry(0.22, 10, 8), toonMat(i % 2 ? '#3a7a3a' : '#4a8a3a')); lf.scale.set(0.5, 1.4, 0.2); lf.position.set(2.7 + Math.cos(i) * 0.2, 0.75 + hash(i, 2) * 0.3, -2.1 + Math.sin(i) * 0.2); lf.rotation.set(Math.cos(i) * 0.5, i, Math.sin(i) * 0.5); of.add(outline(lf, 0.005)); }
    const sofa = new THREE.Group(); sofa.position.set(-2.7, 0, -0.6); sofa.rotation.y = Math.PI / 2; of.add(sofa); sofa.add(rbox(1.8, 0.42, 0.8, 0.08, '#c89a5a', 0, 0.22, 0, 0.008)); sofa.add(rbox(1.8, 0.6, 0.2, 0.08, '#c89a5a', 0, 0.65, -0.32, 0.008));
    // the desk: a leather top, a lamp, a phone, the name plate, an ashtray; the chairs
    of.add(box(2.1, 0.08, 1.0, '#5a3420', OD.x, OD.y - 0.04, OD.z, 0.01)); of.add(box(2.0, 0.74, 0.9, '#6a3e24', OD.x, (OD.y - 0.08) / 2, OD.z - 0.02, 0.01)); of.add(box(1.4, 0.005, 0.6, '#2a4a3a', OD.x, OD.y + 0.002, OD.z, 0));
    const dl = new THREE.Group(); dl.position.set(-0.85, OD.y, OD.z - 0.3); of.add(dl); dl.add(cylM(0.08, 0.1, 0.04, '#c8a040', 0, 0.02, 0, 0.003)); dl.add(cylM(0.015, 0.015, 0.36, '#c8a040', 0, 0.2, 0, 0.002)); dl.add(cylM(0.06, 0.16, 0.14, '#2a6a4a', 0, 0.42, 0, 0.004));
    const ph = phoneBase(); ph.position.set(0.82, OD.y, OD.z - 0.25); ph.rotation.y = 0.3 + Math.PI; of.add(ph);
    of.add(box(0.42, 0.1, 0.06, '#c8a040', 0.35, OD.y + 0.05, OD.z + 0.38, 0.003)); of.add(cylM(0.08, 0.06, 0.03, '#a8b0bc', -0.55, OD.y + 0.015, OD.z + 0.25, 0.003));
    for (const [x, z, ry] of [[-0.5, -1.55, 0], [0.55, -1.55, 0], [0, 0.55, Math.PI]]) { const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; of.add(ch); const leather = z < 0 ? '#3a2018' : '#5a3a28'; ch.add(rbox(0.6, 0.14, 0.56, 0.05, leather, 0, 0.44, 0, 0.006)); ch.add(rbox(0.6, z < 0 ? 0.95 : 0.6, 0.12, 0.05, leather, 0, z < 0 ? 0.95 : 0.8, -0.28, 0.006)); ch.add(cylM(0.04, 0.04, 0.38, '#2a2a2e', 0, 0.19, 0, 0.003)); }
  }

  // ================================================================ the street film set, 1976: row houses, stoops, a camera on a dolly, the dog's chair
  const stG = G.street;
  {
    stG.add(flat(120, 3.4, '#a8a8aa', 0, 0.02, -0.8)); stG.add(box(120, 0.16, 0.25, '#8a8a90', 0, 0.08, 0.9, 0.004)); stG.add(flat(120, 12, '#3a3a40', 0, 0.005, 6.5));
    for (let i = 0; i < 9; i++) { const x = -16 + i * 4.0, h = 8 + (i % 3) * 0.6, col = ['#9a4a3a', '#8a3e30', '#a8584a'][i % 3]; const t = tex(256, 512, rowDraw(col, i)); stG.add(box(4.0, h, 1, toonMat('#ffffff', { map: t }), x, h / 2, -3.0, 0.016));
      stG.add(box(4.1, 0.3, 1.2, '#d8d0c0', x, h, -2.95, 0.008)); stG.add(box(0.9, 2.0, 0.08, ['#2a4a6a', '#6a2a2a', '#2a5a3a'][i % 3], x - 1.2, 1.4, -2.48, 0.004));
      for (let k = 0; k < 3; k++) stG.add(box(1.2, 0.2 * (k + 1), 0.4, '#d8d0c0', x - 1.2, 0.1 * (k + 1), -2.2 - k * 0.0 + (2 - k) * 0.4 - 0.4, 0.004)); }
    for (let i = 0; i < 9; i++) { const x = -16 + i * 4.0, h = 7 + (i % 2) * 1.2; stG.add(box(4.0, h, 1, toonMat('#ffffff', { map: tex(256, 512, rowDraw(['#7a4a3a', '#8a5a4a'][i % 2], i + 20)) }), x, h / 2, 13, 0.016)); }
    for (const [x, p, w] of [[-9, '#3a6a8a', false], [6.5, '#8a6a2a', true], [13, '#6a2a2a', false]]) { const car = makeCar({ paint: p, wagon: w }); car.position.set(x, 0, 2.4); car.rotation.y = Math.PI / 2; stG.add(car); }
    for (const x of [-6, 9]) { const l = streetLamp(); l.position.set(x, 0, 0.6); l.rotation.y = -Math.PI / 2; stG.add(l); }
    for (const x of [-4.2, -3.7]) { const tc = trashCan(); tc.position.set(x, 0, 0.3); stG.add(tc); } const hy = hydrant(); hy.position.set(4.6, 0, 0.5); stG.add(hy);
    // the crew: dolly track along the street, a lamp, a reflector
    for (const s of [-1, 1]) stG.add(box(7, 0.05, 0.06, '#8a8a94', -0.5, 0.03, 2.2 + s * 0.3, 0.003)); for (let k = 0; k < 12; k++) stG.add(box(0.1, 0.04, 0.8, '#6a4a2a', -3.8 + k * 0.6, 0.02, 2.2, 0.003));
  }
  const scam = filmCamera(); scene.add(scam); const dolly = box(0.9, 0.3, 0.7, '#3a3a42', 0, 0.25, 0, 0.006); scene.add(dolly);
  const sLamp = studioLight('#fff6e0'); sLamp.position.set(3.6, 0, 2.6); sLamp.rotation.y = yawTo(3.6, 2.6, 0, -0.8); sLamp.userData.head.rotation.x = 0.3; stG.add(sLamp);
  const refl = new THREE.Group(); refl.position.set(-3.2, 0, 1.6); refl.rotation.y = 0.6; stG.add(refl); refl.add(box(1.2, 1.2, 0.03, '#f4f0e0', 0, 1.3, 0, 0.004)); refl.add(box(0.04, 1.4, 0.04, '#2a2a30', 0, 0.7, -0.05, 0.003));
  const chairT = tex(256, 96, chairDraw('BUTKUS')); const dogChair = directorChair(chairT); dogChair.add(box(0.5, 0.15, 0.02, toonMat('#ffffff', { map: chairT }), 0, 0.42, 0.21, 0.003)); dogChair.position.set(2.4, 0, 1.5); dogChair.rotation.y = yawTo(2.4, 1.5, 0.5, 4.0); stG.add(dogChair);
  const bowlB = bowl(true); scene.add(bowlB); bowlB.visible = false;

  // ================================================================ the steps at dawn: a wide stone stair up to a museum, the city behind
  const stp = G.steps;
  const NS = 24, SH = 0.16, SD = 0.45, TOPZ = -NS * SD, TOPY = NS * SH;
  const stepY = (z) => THREE.MathUtils.clamp(Math.ceil(-z / SD - 1e-6), 0, NS) * SH;
  const stepYs = (z) => THREE.MathUtils.clamp(-z / SD, 0, NS) * SH;
  {
    const stone = toonMat('#ffffff', { map: tex(256, 64, stoneDraw) });
    stp.add(flat(200, 200, '#9a9488', 0, 0.004, 80)); stp.add(flat(16, 120, '#b8ae9c', 0, 0.008, 60));
    for (let i = 0; i < NS; i++) { const y = (i + 1) * SH; stp.add(box(14, SH, SD + 0.02, stone, 0, y - SH / 2, -i * SD - SD / 2, i % 4 === 0 ? 0.008 : 0)); stp.add(box(14, y, SD, '#b8ac94', 0, y / 2 - 0.005, -i * SD - SD / 2, 0)); }
    stp.add(box(30, TOPY, 14, stone, 0, TOPY / 2, TOPZ - 7, 0.01));
    for (const s of [-1, 1]) { const wall = box(1.0, 1.2, -TOPZ + 1, '#c8bca4', s * 7.5, 0, TOPZ / 2, 0.01); wall.position.y = TOPY / 2 + 0.6; wall.rotation.x = Math.atan2(TOPY, -TOPZ); stp.add(wall); }
    // the museum: a long front with columns and a pediment
    const mus = new THREE.Group(); mus.position.set(0, TOPY, TOPZ - 10); stp.add(mus);
    mus.add(box(34, 12, 4, '#e0d4bc', 0, 6, -2, 0.02)); for (let i = 0; i < 10; i++) mus.add(cylM(0.6, 0.65, 10, '#efe6d2', -10.8 + i * 2.4, 5, 0.8, 0.01)); mus.add(box(26, 1.2, 2.6, '#e8dcc4', 0, 10.6, 0.6, 0.012));
    const ped = new THREE.Shape(); ped.moveTo(-13, 0); ped.lineTo(13, 0); ped.lineTo(0, 4); ped.closePath(); const pm = outline(mesh(new THREE.ExtrudeGeometry(ped, { depth: 2.4, bevelEnabled: false }), toonMat('#e8dcc4')), 0.012); pm.position.set(0, 11.2, -0.6); mus.add(pm);
    for (let i = 0; i < 3; i++) mus.add(box(2.6, 6, 0.2, '#3a2e24', -5 + i * 5, 3, 0.05, 0.004));
    // lamp posts and trees along the avenue below; the city at sunrise
    for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const l = streetLamp(); l.position.set(s * 9, 0, 6 + k * 9); l.rotation.y = s > 0 ? Math.PI : 0; stp.add(l); const tr = outline(mesh(K.bushGeo(k + 3, 1.6, '#4a7a3a'), toonMat('#ffffff', { vertexColors: true })), 0.01); tr.position.set(s * 11, 2.6, 10 + k * 9); stp.add(tr); stp.add(cylM(0.15, 0.2, 2.8, '#5a4030', s * 11, 1.4, 10 + k * 9, 0.006)); }
    const sk = plane(420, 160, new THREE.MeshBasicMaterial({ map: tex(1024, 390, skylineDraw), fog: false, toneMapped: false }), 0, 40, 200); sk.rotation.y = Math.PI; stp.add(sk);
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const h = 10 + hash(k, s + 4) * 14; stp.add(box(9, h, 9, ['#a89aa8', '#9a8a9a', '#b8a8a8'][k % 3], s * (22 + hash(k, 9) * 8), h / 2, 30 + k * 18, 0.02)); }
  }

  // ================================================================ the cinema, November 1976, at night, snow: the marquee, the queue
  const cn = G.cinema;
  const bulbs = [];
  {
    cn.add(flat(140, 12, '#e8eef4', 0, 0.005, 6)); cn.add(flat(140, 4, '#c8ccd4', 0, 0.02, -0.5)); cn.add(box(140, 0.18, 0.3, '#a8acb4', 0, 0.09, 1.5, 0.004));
    const fac = new THREE.Group(); fac.position.set(0, 0, -2.6); cn.add(fac);
    fac.add(box(15, 10, 1, '#5a2a2a', 0, 5, -0.5, 0.02)); fac.add(box(15.2, 0.4, 1.2, '#ffd43b', 0, 10.1, -0.5, 0)); fac.children.at(-1).material = glowMat('#ffd43b');
    fac.add(box(4, 2.6, 0.1, '#1a1018', 0, 1.3, 0.02, 0.008)); for (const sx of [-1, 1]) fac.add(plane(1.6, 2.4, glowMat('#ffe0a0'), sx * 3.2, 1.6, 0.04));
    for (const [sx, sd2] of [[-1, 13], [1, 14]]) { fac.add(box(1.3, 1.9, 0.06, '#1a1a1a', sx * 5.6, 1.8, 0.05, 0.006)); fac.add(plane(1.15, 1.75, glowMat('#ffffff', { map: tex(128, 192, posterDraw(sd2, '#2a0a3a', '#0a3a5a')) }), sx * 5.6, 1.8, 0.09)); }
    const marq = new THREE.Group(); marq.position.set(0, 4.65, 0.9); fac.add(marq);
    marq.add(box(6.0, 3.0, 1.6, '#1a1a24', 0, 0, 0, 0.02)); marq.add(plane(5.6, 2.6, glowMat('#ffffff', { map: marqD.tex }), 0, 0, 0.81));
    for (let i = 0; i < 40; i++) { const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), glowMat('#ffe08a'), { cast: false }); b.position.set(i < 32 ? -2.85 + (i % 16) * 0.38 : (i < 36 ? -2.95 : 2.95), i < 32 ? (i < 16 ? 1.42 : -1.42) : -0.9 + (i % 4) * 0.6, 0.86); marq.add(b); bulbs.push(b); }
    marq.add(box(6.1, 0.12, 1.7, '#f4f8ff', 0, 1.56, 0, 0.004));
    const vs = new THREE.Group(); vs.position.set(0, 8.1, 0.6); fac.add(vs); vs.add(box(1.3, 3.6, 0.4, '#1a1a24', 0, 0, 0, 0.012));
    vs.add(plane(1.1, 3.3, glowMat('#ffffff', { map: tex(96, 320, (c, W, H) => { c.fillStyle = '#1a1a24'; c.fillRect(0, 0, W, H); 'CINE'.split('').forEach((ch, i) => letter(c, ch, W / 2, 44 + i * 76, 70, '#ff6a5a')); }) }), 0, 0, 0.21));
    const tb = F.ticketBooth('$3'); tb.position.set(-4.6, 0, -1.3); cn.add(tb);
    for (let i = 0; i < 6; i++) { const h = 7 + hash(i, 1) * 6, left = i < 3, x = left ? -12.5 - i * 8.5 : 12.5 + (i - 3) * 8.5; cn.add(box(8, h, 8, ['#4a4a5a', '#5a4a4a', '#3a4a5a'][i % 3], x, h / 2, -7, 0.02)); cn.add(box(8.1, 0.2, 8.1, '#f4f8ff', x, h + 0.1, -7, 0));
      for (let k = 0; k < 8; k++) cn.add(plane(0.9, 1.1, hash(i * 9 + k, 3) > 0.45 ? glowMat('#ffd890') : toonMat('#1a2030'), x - 2.7 + (k % 4) * 1.8, 3 + Math.floor(k / 4) * 2.6, -2.95)); }
    for (const x of [-9, 9.8, 22]) { cn.add(cylM(0.08, 0.1, 4.4, '#2a2a30', x, 2.2, 1.2, 0.006)); cn.add(cylM(0.22, 0.12, 0.3, '#2a2a30', x, 4.5, 1.2, 0.006)); cn.add(ball(0.14, glowMat('#ffe8b0'), x, 4.3, 1.2, 0)); }
    for (const [x, p, yaw] of [[-8, '#3a5a8a', Math.PI / 2], [19, '#8a3a2a', -Math.PI / 2], [-15, '#c8a03a', Math.PI / 2]]) { const car = makeCar({ paint: p, wagon: false }); car.position.set(x, 0, 7.2); car.rotation.y = yaw; cn.add(car); car.add(box(1.7, 0.08, 2.0, '#f4f8ff', 0, 1.76, -0.3, 0)); }
  }
  const QUEUE = Array.from({ length: 14 }, (_, i) => [-3.3 + i * 0.95, 0.9 + (i % 2) * 0.15]);

  // ================================================================ the gala, 1977: a stage, red curtains, a starry backdrop, the audience below
  const os = G.oscar;
  const SY = 0.8;
  {
    const starsBack = (c, W, H) => { const g = c.createRadialGradient(W / 2, H * 0.4, 20, W / 2, H * 0.5, W * 0.7); g.addColorStop(0, '#3a4ab8'); g.addColorStop(1, '#0e1240'); c.fillStyle = g; c.fillRect(0, 0, W, H); stars(c, W, H, 60, 7, '#ffe8a0', 4, 14); };
    os.add(flat(30, 30, '#2a1418', 0, 0.005, 4)); os.add(box(14, SY, 6, '#4a2a1e', 0, SY / 2, -1.2, 0.01)); os.add(box(14.1, 0.08, 0.1, '#e8c040', 0, SY, 1.8, 0.004));
    os.add(box(3.2, 0.2, 0.6, '#5a3426', 0, 0.1, 2.1, 0.006)); os.add(box(3.2, 0.2, 0.6, '#5a3426', 0, 0.3, 1.9, 0)); os.add(box(3.2, 0.2, 0.6, '#5a3426', 0, 0.5, 1.7, 0));
    os.add(plane(14, 7.5, glowMat('#ffffff', { map: tex(1024, 560, starsBack) }), 0, SY + 3.6, -4.1));
    const red = toonMat('#b81e2a'), red2 = toonMat('#981822');
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const x = s * (4.2 + k * 0.36); const c = cylM(0.22, 0.22, 7.6, k % 2 ? red : red2, x, SY + 3.8, -3.6 + k * 0.05, 0.006); os.add(c); }
    os.add(box(16, 1.0, 0.5, '#981822', 0, SY + 7.4, -3.3, 0.008)); for (let k = 0; k < 20; k++) os.add(ball(0.12, '#e8c040', -7.5 + k * 0.79, SY + 6.85, -3.0, 0.003));
    for (const s of [-1, 1]) os.add(box(0.6, 8.6, 0.6, '#d8a830', s * 7.6, 4.3, 1.4, 0.01)); os.add(box(15.8, 0.8, 0.6, '#d8a830', 0, 8.6, 1.4, 0.01));
    for (const s of [-1, 1]) { const g = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + Math.PI / 2, r = k % 2 ? 0.45 : 1.1; k ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      const m = outline(mesh(new THREE.ExtrudeGeometry(g, { depth: 0.15, bevelEnabled: false }), toonMat('#f0c030')), 0.01); m.position.set(s * 2.8, SY + 4.6, -3.9); os.add(m); }
    const lec = new THREE.Group(); lec.position.set(1.7, SY, 0.4); lec.rotation.y = -0.4; os.add(lec); lec.add(box(0.7, 1.1, 0.5, '#3a2418', 0, 0.55, 0, 0.008)); lec.add(box(0.6, 0.06, 0.06, '#e8c040', 0, 0.8, 0.26, 0)); const ms = cylM(0.012, 0.012, 0.4, '#2a2a2e', 0, 1.3, 0.1, 0.003); ms.rotation.x = -0.4; lec.add(ms); lec.add(ball(0.04, '#1a1a1a', 0, 1.5, 0.18, 0.003));
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const s = new THREE.Group(); s.position.set(-4 + k * 1.0, 0, 4.2 + r * 1.3); os.add(s); s.add(box(0.7, 0.12, 0.6, '#8a1a22', 0, 0.45, 0, 0.004)); s.add(box(0.7, 0.75, 0.12, '#8a1a22', 0, 0.85, 0.3, 0.004)); }
  }

  // ---------------------------------------------------------------- the cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); return c; };
  const sly = mk(PAL.sly, 3), slyJ = mk(PAL.slyJ, 3), slyBox = mk(PAL.slyBox, 3), slyTux = mk(PAL.slyTux, 3);
  const buyer = mk(PAL.buyer, 7), champ = mk(PAL.champ, 9, 1.02), wep = mk(PAL.wep, 11, 1.05), ref = mk(PAL.ref, 13);
  const prodA = mk(PAL.prodA, 15), prodB = mk(PAL.prodB, 17), painter = mk(PAL.painter, 19), promo = mk(PAL.promo, 21), director = mk(PAL.director, 23);
  const crew = CREW.map((p, i) => mk(p, 41 + i * 2)), pub = PUB.map((p, i) => mk(p, 61 + i * 2));
  const people = [sly, slyJ, slyBox, slyTux, buyer, champ, wep, ref, prodA, prodB, painter, promo, director, ...crew, ...pub];
  for (const p of people) { p.root.userData.s0 = p.root.scale.x; }
  const butkus = new Dog({ palette: 'fawn', breed: 'mastiff', seed: 5, scale: 1.12 }); scene.add(butkus.root); actor(butkus.root);

  // ---------------------------------------------------------------- props
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const billsP = prop((() => { const g = new THREE.Group(); const m = toonMat('#ffffff', { map: tex(128, 56, billDraw), side: THREE.DoubleSide }); for (let i = 0; i < 2; i++) { const b = plane(0.24, 0.105, m, 0.02 * i, 0.01 * i, 0.002 * i); b.rotation.z = 0.25 * i - 0.1; g.add(b); } return g; })());
  const wadP = prop(moneyPile(12), 1.0);
  const checkP = prop(plane(0.34, 0.16, toonMat('#ffffff', { map: tex(256, 120, checkDraw), side: THREE.DoubleSide })));
  const scriptP = prop((() => { const g = new THREE.Group(); g.add(box(0.24, 0.05, 0.31, PAPER, 0, 0, 0, 0.003)); const cv = plane(0.24, 0.31, toonMat('#ffffff', { map: tex(192, 248, coverDraw) }), 0, 0.026, 0); cv.rotation.x = -Math.PI / 2; g.add(cv); return g; })());
  const photoP = prop(box(0.42, 0.56, 0.03, toonMat('#ffffff', { map: tex(192, 256, starPhoto) }), 0, 0, 0, 0.004));
  const handP = prop(handset());
  const bagP = prop(foodBag());
  const bagS = prop(moneyBag(), 1);
  const cashP = prop(cashBox());
  const roundP = prop(box(0.7, 0.5, 0.03, toonMat('#ffffff', { map: tex(192, 140, roundDraw) }), 0, 0, 0, 0.004));
  const clapS = prop(clapper(tex(256, 192, clapDraw('ROCKY', 'TOMA 1'))));
  const brushP = prop((() => { const g = new THREE.Group(); g.add(cylM(0.012, 0.012, 0.4, '#c8a06a', 0, 0, 0, 0.002)); g.add(box(0.06, 0.08, 0.02, '#c8322a', 0, 0.22, 0, 0.002)); return g; })());
  const pencilP = prop((() => { const g = new THREE.Group(); g.add(cylM(0.008, 0.008, 0.16, '#e8c040', 0, 0, 0, 0.002)); g.add(cylM(0.008, 0.001, 0.025, '#2a2a2a', 0, -0.09, 0, 0)); return g; })());
  const trophyP = prop(trophy(), 1.6);
  const paperBag = prop(rbox(0.26, 0.34, 0.16, 0.03, '#c8a06a', 0, 0, 0, 0.004));
  const bowlP = prop(bowl(true), 1);

  // ---------------------------------------------------------------- lighting rigs per set
  const IND = { shadows: false };
  const sets = {
    apt: { group: ap, env: { fog: ['#3a3530', 12, 34], bg: '#3a3530', hemi: ['#e8eef4', '#4a4038', 1.0], sun: ['#e8f0f8', 1.3, [2, 6, -6]], fill: ['#ffd8b0', 0.5, [-4, 3, 6]], rim: ['#cfe0ff', 0.8, [1, 4, -8]], exposure: 1.08, sat: 0.98, warm: 0.98, vig: 0.5, bloom: 0.6, ...IND }, apply: indoor },
    aptNight: { group: ap, env: { fog: ['#10141e', 10, 30], bg: '#10141e', hemi: ['#7a8ab8', '#141018', 0.6], sun: ['#ffd8a0', 0.8, [2, 6, 4]], fill: ['#8ab0ff', 0.55, [-5, 2, 2]], rim: ['#9ab0ff', 0.8, [2, 5, -8]], exposure: 1.14, sat: 1.02, warm: 1.0, vig: 0.6, bloom: 0.9, ...IND }, apply: indoor },
    store: { group: sp, env: { fog: ['#120e22', 18, 80], hemi: ['#8a7ad0', '#20142a', 0.8], sun: ['#ffc890', 1.1, [-4, 8, 6]], fill: ['#ff6a9a', 0.6, [2, 3, 4]], rim: ['#7ad8ff', 0.8, [3, 6, -8]], exposure: 1.12, sat: 1.15, warm: 1.0, vig: 0.45, bloom: 1.2 }, apply: nightSky('#0a0820', '#1e1a4a', '#3a2a5a') },
    storeDay: { group: sp, env: { fog: ['#d8dce4', 30, 140], hemi: ['#ffffff', '#6a6058', 1.0], sun: ['#fff0d8', 2.0, [6, 12, 8]], fill: ['#d8e8ff', 0.6, [-6, 4, 10]], rim: ['#ffffff', 0.6, [-4, 6, -12]], exposure: 1.05, sat: 1.12, warm: 1.02, vig: 0.32, bloom: 0.5 }, apply: daySky('#5a98d8', '#cfe0ec', '#f4ecd8') },
    arena: { group: ar, env: { fog: ['#0a0a12', 14, 50], bg: '#0a0a12', hemi: ['#9aa0c8', '#121018', 0.6], sun: ['#fff4e0', 2.2, [1, 12, 3]], fill: ['#ffd8a0', 0.5, [-6, 3, 6]], rim: ['#8ab8ff', 1.0, [3, 6, -8]], exposure: 1.1, sat: 1.12, warm: 1.0, vig: 0.55, bloom: 1.0, ...IND }, apply: indoor },
    arenaWork: { group: ar, env: { fog: ['#5a5262', 20, 60], bg: '#5a5262', hemi: ['#f0e8e0', '#5a5458', 1.25], sun: ['#fff0d8', 1.6, [-3, 12, 6]], fill: ['#ffd8b0', 0.6, [6, 3, 6]], rim: ['#cfe0ff', 0.8, [0, 6, -10]], exposure: 1.08, sat: 1.08, warm: 1.02, vig: 0.45, bloom: 0.8, ...IND }, apply: indoor },
    office: { group: of, env: { fog: ['#3a2a1e', 14, 40], bg: '#3a2a1e', hemi: ['#fff0dc', '#5a4030', 1.0], sun: ['#fff4dc', 1.6, [-2, 8, -6]], fill: ['#ffd8b0', 0.6, [5, 3, 6]], rim: ['#ffe0a8', 0.9, [0, 5, -8]], exposure: 1.07, sat: 1.12, warm: 1.08, vig: 0.4, bloom: 0.8, ...IND }, apply: indoor },
    street: { group: stG, env: { fog: ['#e0d8cc', 30, 150], hemi: ['#fff8f0', '#6a5a4a', 1.0], sun: ['#fff0d0', 2.0, [-7, 12, 8]], fill: ['#d8e8ff', 0.6, [6, 4, 10]], rim: ['#ffffff', 0.7, [4, 6, -12]], exposure: 1.05, sat: 1.14, warm: 1.04, vig: 0.32, bloom: 0.55 }, apply: daySky('#5a98d8', '#d8e4ec', '#fff0d8') },
    steps: { group: stp, env: { fog: ['#f0c8a8', 40, 260], hemi: ['#ffe8d0', '#6a5048', 0.95], sun: ['#ffc890', 2.2, [0, 4, 14]], fill: ['#a8b8ff', 0.5, [-6, 5, -10]], rim: ['#ffd8a0', 0.9, [0, 5, 12]], exposure: 1.06, sat: 1.16, warm: 1.12, vig: 0.38, bloom: 0.9 }, apply: () => { daySky('#5a7ac8', '#f8b88a', '#ffd8a0', [0, 8, 300])(); sun.visible = false; sunGlow.visible = false; } },
    cinema: { group: cn, env: { fog: ['#1a1830', 26, 140], hemi: ['#a8a0e0', '#2a2438', 0.85], sun: ['#ffd8a0', 1.2, [-4, 8, 8]], fill: ['#ff9ad8', 0.45, [6, 3, 6]], rim: ['#9ae8ff', 0.8, [2, 6, -10]], exposure: 1.1, sat: 1.12, warm: 1.0, vig: 0.38, bloom: 1.1 }, apply: nightSky('#0a0820', '#1e1a4a', '#3a3a5a') },
    oscar: { group: os, env: { fog: ['#140a14', 16, 60], bg: '#140a14', hemi: ['#d8c8f0', '#2a1418', 0.75], sun: ['#fff0d0', 1.6, [-2, 10, 8]], fill: ['#ff9ab0', 0.5, [6, 3, 6]], rim: ['#ffd890', 1.0, [0, 6, -8]], exposure: 1.1, sat: 1.16, warm: 1.04, vig: 0.45, bloom: 1.1, ...IND }, apply: indoor },
  };

  // ---------------------------------------------------------------- helpers: people, dogs and props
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
    if (o.kneel) kneel(c, o.kneel);
    const blink = o.expr === 'happy' ? 0 : (o.blink ?? blinkAt(t + c.seed * 1.7));
    const look = o.look || [0, 0], mouth = o.expr === 'shock' ? Math.min(0.12, o.mouth || 0) : (o.mouth || 0);
    const key = `${o.expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
    if (c._fk !== key) { c.drawFace({ expr: o.expr || 'neutral', mouth, blink, look }); c._fk = key; }
    return c;
  }
  function sitDown(c, k, flatLegs = false) { c.root.position.y -= 0.14 * k; for (const L of c.legs) { L.pivot.rotation.x = -(flatLegs ? 1.45 : 1.5) * k; L.knee.rotation.x = (flatLegs ? 0.12 : 1.5) * k; } }
  function kneel(c, k) { c.root.position.y -= 0.3 * k * c.root.scale.x; for (const L of c.legs) { L.pivot.rotation.x = -0.1 * k; L.knee.rotation.x = 1.5 * k; } }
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
  // a point in front of someone: f forward, r to their right, dy below the head (scaled)
  const front = (c, f, r = 0, dy = -0.62) => { const sc = c.root.scale.x; return headW(c).addScaledVector(fwd(c.root), f * sc).addScaledVector(rightOf(c.root), r * sc).add(V(0, dy * sc, 0)); };
  function holdIn(c, p, side = -1, o = {}) { const q = front(c, o.f ?? 0.42, (side < 0 ? 1 : -1) * (o.r ?? 0.3), o.dy ?? -0.62); place(p, q, c.root.rotation.y + (o.yaw || 0), { rx: o.rx || 0, rz: o.rz || 0, s: o.s ?? 1 }); reach(c, side, q); return q; }
  function holdBoth(c, p, o = {}) { const q = front(c, o.f ?? 0.45, 0, o.dy ?? -0.6), r = rightOf(c.root); place(p, q, c.root.rotation.y + (o.yaw || 0), { rx: o.rx || 0, rz: o.rz || 0, s: o.s ?? 1 });
    const w = (o.w ?? 0.22) * (o.s ?? 1), gy = o.gy ?? 0; reach(c, -1, q.clone().addScaledVector(r, w).add(V(0, gy, 0))); reach(c, 1, q.clone().addScaledVector(r, -w).add(V(0, gy, 0))); return q; }
  function holdPhone(c, hs, side = -1) { const H = headW(c), f = fwd(c.root), r = rightOf(c.root).multiplyScalar(side < 0 ? 1 : -1), sc = c.root.scale.x;
    const p = H.clone().addScaledVector(r, 0.43 * sc).addScaledVector(f, 0.05 * sc).add(V(0, -0.1 * sc, 0)); place(hs, p, c.root.rotation.y + (side < 0 ? 0 : Math.PI), { rz: 0.25 * (side < 0 ? -1 : 1), s: sc }); reach(c, side, p.clone().addScaledVector(r, 0.04 * sc)); return p; }
  const seatY = (c, top, o = {}) => top - 0.6 * (o.size || c.root.userData.s0 || 1) + 0.14;
  // boxers: the guard (both gloves up in front of the face), a punch toward a point (k 0..1)
  function guard(c, k = 1, o = {}) { for (const s of [-1, 1]) reach(c, s, front(c, 0.3 + 0.05 * (1 - k), (s < 0 ? 1 : -1) * (0.17 + 0.12 * (1 - k)), -0.3 - 0.35 * (1 - k) + (o.dy || 0))); }
  function punch(c, side, T, k) { const g = front(c, 0.32, (side < 0 ? 1 : -1) * 0.17, -0.3); reach(c, side, g.lerp(T, k)); }
  // the dog
  function dogW(d, t, pos, yaw, o = {}) { show(d.root); d.root.position.copy(pos); d.root.rotation.set(o.pitch || 0, yaw, o.roll || 0); d.root.scale.setScalar(o.size || d.size); d.update(t, { blink: o.expr === 'sleep' ? 0 : blinkAt(t * 1.1 + d.seed), collar: 1, ...o }); return d; }
  function dog(d, t, set, x, z, o = {}) { return dogW(d, t, W3(set, x, o.y || 0, z), o.face ? yawTo(x, z, o.face[0], o.face[1]) : (o.yaw || 0), o); }
  const collarW = (d) => { d.root.updateMatrixWorld(true); return d.collar.getWorldPosition(V(0, 0, 0)).add(V(0, 0.02, 0)); };
  // a pop of sprites from P
  function burst(kind, P, t, t0, n = 10, o = {}) { const a0 = t - t0; if (a0 < 0) return; const life = o.life || 1.1;
    for (let i = 0; i < n; i++) { const a = a0 - (o.stagger || 0) * i; if (a < 0 || a > life) continue; const sp2 = o.speed || 1.6, k = hash(i, 21) * Math.PI * 2;
      const v = V(Math.cos(k) * (0.4 + hash(i, 22)) * (o.spread ?? 1), 0.6 + hash(i, 23) * 1.2, Math.sin(k) * (0.4 + hash(i, 24)) * (o.spread ?? 1) + (o.toward || 0)).multiplyScalar(sp2);
      const p = P.clone().addScaledVector(v, a); p.y -= (o.grav ?? 2.2) * a * a; spr(Array.isArray(kind) ? kind[i % kind.length] : kind, p, (o.size || 0.12) * (0.7 + 0.6 * hash(i, 25)), { rot: a * 6 * (hash(i, 26) - 0.5) + i, op: (o.op ?? 1) * (1 - sstep(life * 0.7, life, a)), col: o.col }); } }
  function rainOf(kind, C, t, n, o = {}) { const w = o.w || 2.4, h = o.h || 3, sp2 = o.speed || 0.9;
    for (let i = 0; i < n; i++) { const ph = (t * sp2 / h + hash(i, 31)) % 1; const p = C.clone().add(V((hash(i, 32) - 0.5) * w + Math.sin(t * 2 + i) * (o.sway ?? 0.15), h * (1 - ph), (hash(i, 33) - 0.5) * (o.d || w))); spr(kind, p, (o.size || 0.16), { rot: o.rot ?? Math.sin(t * 3 + i) * 1.2, op: o.op ?? 1, sy: o.sy }); } }
  // camera helpers
  function cams(set, parts) {
    return (c) => { const t0 = c.t - c.s; let i = parts.findIndex((p) => c.t < p.t1); if (i < 0) i = parts.length - 1; const p = parts[i]; const a = i ? parts[i - 1].t1 : t0, b = p.t1 ?? (t0 + c.dur);
      const u = THREE.MathUtils.clamp((c.t - a) / Math.max(0.01, b - a), 0, 1), k = p.ease === 'lin' ? u : p.ease === 'out' ? 1 - (1 - u) * (1 - u) : p.ease === 'in' ? u * u : smooth(u);
      const S = p.set || set, pos = W3(S, ...p.pos), look = W3(S, ...p.look); if (p.to) pos.lerp(W3(S, ...p.to), k); if (p.lookTo) look.lerp(W3(S, ...p.lookTo), k);
      return { pos, look, fov: lerp(p.fov ?? 40, p.fovTo ?? p.fov ?? 40, k), roll: lerp(p.roll || 0, p.rollTo ?? p.roll ?? 0, k) }; };
  }
  function aim(T, o = {}) {
    const fov = o.fov ?? 40, th = Math.tan(fov * Math.PI / 360), d = o.d ?? (960 * (o.R ?? 0.42) / ((o.r ?? 220) * th));
    const yaw = o.yaw ?? 0, pit = o.pitch ?? 0.08, X = V(...T);
    const cam = X.clone().add(V(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)).multiplyScalar(d));
    let f = X.clone().sub(cam).normalize(); const right = f.clone().cross(V(0, 1, 0)).normalize();
    const phi = Math.atan(((o.sx ?? 0.5) - 0.5) * 2 * th * 0.5625); f = f.multiplyScalar(Math.cos(phi)).addScaledVector(right, -Math.sin(phi)).normalize();
    const up = right.clone().cross(f).normalize(), theta = Math.atan((0.5 - (o.sy ?? 0.42)) * 2 * th); f = f.multiplyScalar(Math.cos(theta)).addScaledVector(up, -Math.sin(theta)).normalize();
    return { pos: cam.toArray(), look: cam.clone().addScaledVector(f, d).toArray(), fov };
  }
  const mv = (T0, o0, T1 = T0, o1 = o0, x = {}) => { const a = aim(T0, o0), b = aim(T1, { ...o0, ...o1 }); return { pos: a.pos, to: b.pos, look: a.look, lookTo: b.look, fov: a.fov, fovTo: b.fov, ...x }; };
  const talkM = (t, k = 1, sp2 = 9) => k * (0.22 + 0.25 * Math.abs(Math.sin(t * sp2)) * Math.abs(Math.sin(t * sp2 * 0.37 + 1)));
  const walkTo = (t, a, b, P0, P1) => { const u = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1); return { x: lerp(P0[0], P1[0], u), z: lerp(P0[1], P1[1], u), moving: u > 0 && u < 1 }; };

  // ---------------------------------------------------------------- helpers for this story
  const SEAT = [DESK.x, -2.2];
  const atDesk = (c, t, o = {}) => guy(c, t, 'apt', SEAT[0], SEAT[1], { yaw: 0, y: seatY(c, 0.5), sit: 1, ...o });
  const winMode = (night) => winD.draw(night ? 'n' : 'd', winDraw(night));
  const tvOn = (t) => { tvD.draw(`f${Math.floor(t * 12)}`, tvFight(t)); light(W3('apt', -2.2, 1.0, 0.9), '#8ab8ff', 1.4 + 0.4 * Math.sin(t * 13) * Math.sin(t * 5), 4.5); };
  const neon = (on) => { neonD.draw(on ? 'on' : 'off', neonDraw(on)); openD.draw(on ? 'on' : 'off', openDraw(on)); };
  // the night at the shop: lamp light pools, the neon glow
  function storeNight(t, o = {}) { neon(o.neon ?? true); lampS.userData.bulb.visible = true; light(W3('store', 3.0, 3.8, 1.9), '#ffd8a0', 1.6, 9); light(W3('store', 0, 3.4, 0.4), '#ff6ab8', 1.1 * (o.neonK ?? 1), 7); light(W3('store', -1.3, 1.3, 0.2), '#fff0c8', 1.0, 5); }
  const BUY = [0.5, 0.35], YOU = [-0.5, 0.45], DOGP = [0.0, 1.05];
  // the arena: the ring lights, flash bulbs popping in the crowd
  function flashes(t, n = 6, o = {}) { for (let i = 0; i < n; i++) { const ph = (t * (1.3 + hash(i, 3)) + hash(i, 4)) % 1; if (ph > 0.14) continue; const a = hash(i, 5) * Math.PI * 2 + Math.floor(t * 1.3 + hash(i, 4)) * 1.7, d = 7 + hash(i, 6) * 5;
    spr('glow', W3('arena', Math.sin(a) * d, 1.4 + hash(i, 7) * 3, Math.cos(a) * d), 0.9 * (o.s || 1), { col: '#ffffff', add: true, op: 1 - ph / 0.14 }); spr('spark', W3('arena', Math.sin(a) * d, 1.4 + hash(i, 7) * 3, Math.cos(a) * d), 0.4 * (o.s || 1), { col: '#ffffff', add: true, op: 1 - ph / 0.14, rot: t * 3 }); } }
  function ringLights(t, k = 1) { rigLamps.forEach((l) => { l.material.color.set('#fff4d8'); }); rigBeam.visible = k > 0; light(W3('arena', 0, 5, 0), '#fff4e0', 2.6 * k, 12); }
  function ringside(t, o = {}) { const P = [[-4.2, 3.9], [-3.4, 4.0], [-2.6, 3.9], [3.2, 4.1], [4.0, 3.9], [-4.4, -4.0], [-3.6, -4.1], [3.8, -4.0], [4.6, -3.9], [-4.4, 0.6], [4.4, -0.8], [4.5, 1.2]];
    P.forEach(([x, z], i) => { const p = pub[i], up = o.cheer && hash(i, 7) > 0.3, laugh = o.laugh && hash(i, 8) > 0.4; guy(p, t + i, 'arena', x, z, { face: [0, 0], y: seatY(p, 0.45), sit: up ? 0 : 1, pose: up ? 'cheer' : laugh ? (i % 2 ? 'point' : 'hips') : 'idle', expr: up || laugh ? 'happy' : 'neutral', mouth: up ? 0.5 + 0.3 * Math.sin(t * 9 + i) : laugh ? 0.4 + 0.3 * Math.abs(Math.sin(t * 12 + i)) : 0, headRoll: laugh ? 0.12 * Math.sin(t * 10 + i) : 0 }); }); }
  // the empty arena where the scene is shot: the work lights, the poster
  const CHAMP = [0.6, 0.15], WEP = [-0.45, -0.05], CHAMP4 = [0.5, 0.05];
  const SB = [-2.0, -8.5], PR = [-1.0, -8.6];
  function emptyArena(o = {}) { arCrowd.forEach((m) => { m.visible = false; }); backStands.visible = false; bannerP.visible = true; rigBeam.visible = false; const k = o.k ?? 1; bannerD.draw(`b${k}`, bannerDraw(k)); scaf.visible = !!o.scaf; light(W3('arena', -1.4, 4.5, -6.5), '#fff0d8', 1.3, 14); }
  // the producers behind the desk; you in front of it
  const prodSit = (c, t, x, o = {}) => guy(c, t, 'office', x, -1.55, { yaw: 0, y: seatY(c, 0.51), sit: 1, ...o });
  const youSit = (c, t, o = {}) => guy(c, t, 'office', 0, 0.55, { yaw: Math.PI, y: seatY(c, 0.51), sit: 1, ...o });
  // the cinema
  function cinemaLife(t, cheer) { bulbs.forEach((b, i) => { b.material.color.set((i + Math.floor(t * 6)) % 3 ? '#ffe08a' : '#fff8e0'); });
    QUEUE.forEach(([x, z], i) => { const p = pub[i % pub.length], up = cheer && hash(i, 91) > 0.25; guy(p, t + i, 'cinema', x, z, { yaw: (up ? -0.25 : -Math.PI / 2 + 0.85) + (hash(i, 92) - 0.5) * 0.6, pose: up ? 'cheer' : (i % 3 ? 'idle' : 'talk'), talk: up ? 0 : 1, expr: up ? 'happy' : (i % 2 ? 'happy' : 'neutral'), mouth: up ? 0.6 + 0.3 * Math.sin(t * 8 + i) : talkM(t + i, 0.6), headYaw: (hash(i, 93) - 0.5) * 0.6 }); });
    rainOf('flake', W3('cinema', 0, 0, 3), t, 110, { w: 16, h: 9, d: 8, speed: 0.8, size: 0.11, sway: 0.4, rot: 0 }); }
  function audience(t, clap, skip = -1) { for (let i = 0; i < 12; i++) { if (i === skip) continue; const r = Math.floor(i / 6), k = i % 6, x = -3.0 + k * 1.0 + (r % 2) * 0.5; guy(pub[i], t + i, 'oscar', x, 4.2 + r * 1.3, { yaw: Math.PI, y: seatY(pub[i], 0.51), sit: 1, pose: clap ? 'cheer' : 'idle', expr: 'happy', headYaw: (hash(i, 95) - 0.5) * 0.3 }); } }
  // the steps: someone running up them (y follows the stair)
  const upY = (z) => stepYs(z);

  // ---------------------------------------------------------------- shots
  const shots = {
    // the hook: at night outside the shop, the leash passes from your hand to a stranger's; your dog sits between you, looking up
    hook: { set: 'store', cap: 0.86, hand: 0.003, cam: cams('store', [mv([0.0, 1.2, 0.6], { d: 3.7, yaw: 0.08, pitch: 0.0, fov: 50, sy: 0.5 }, [0.0, 1.2, 0.6], { d: 3.25, yaw: -0.02 })]),
      act(c) { const t = c.t, g = sstep(1.05, 1.4, t);
        storeNight(t);
        guy(sly, t, 'store', ...YOU, { yaw: 1.16, expr: 'sad', headPitch: 0.3, look: [0.25, 0.6], headYaw: 0.15 });
        guy(buyer, t, 'store', ...BUY, { yaw: -0.98, expr: 'smirk', headPitch: 0.2, look: [-0.2, 0.5] });
        const meet = W3('store', 0.0, 1.0, 0.75);
        reach(sly, -1, meet.clone().add(V(-0.08 + 0.05 * g, 0, 0)));
        reach(buyer, 1, front(buyer, 0.3, -0.25, -0.95).lerp(meet.clone().add(V(0.07, 0.02, 0)), sstep(0.55, 1.05, t)));
        reach(buyer, -1, front(buyer, 0.2, 0.3, -1.0));
        dog(butkus, t, 'store', ...DOGP, { yaw: -0.2, sit: 1, expr: 'sad', ears: 0.5, tailDown: 1, look: [-0.35 + 0.08 * Math.sin(t * 1.4), 0.5], eyeY: 0.6 });
        leash(collarW(butkus), g > 0.5 ? handOf(buyer, 1) : handOf(sly, -1), 0.1);
        c.focus = butkus.headPos(); } },
    // ...for 40 dollars: two bills land in your hand; the stranger walks off with him, and he looks back at you
    hookb: { set: 'store', cap: 0.86, cam: cams('store', [{ t1: 3.0, ...mv([-0.5, 1.3, 0.45], { d: 2.5, yaw: 0.78, pitch: 0.02, fov: 44, sy: 0.45 }, [-0.5, 1.3, 0.45], { d: 2.25, yaw: 0.7 }), ease: 'out' },
      { t1: 3.89, ...mv([-0.5, 1.3, 0.45], { d: 2.25, yaw: 0.7, pitch: 0.02, fov: 44, sy: 0.45 }, [0.55, 1.05, 0.85], { d: 3.5, yaw: 0.12, pitch: 0.05, fov: 46, sy: 0.5 }), ease: 'io' }]),
      act(c) { const t = c.t, give = sstep(2.28, 2.46, t), go = walkTo(t, 2.85, 3.89, BUY, [1.9, 0.5]), dw = walkTo(t, 2.95, 3.89, DOGP, [1.2, 0.95]);
        storeNight(t);
        guy(sly, t, 'store', ...YOU, { yaw: 1.16 + 0.25 * sstep(3.0, 3.5, t), expr: 'sad', headPitch: give > 0.5 ? 0.4 : 0.15, look: [0.2, give > 0.5 ? 0.7 : 0.2], mouth: 0 });
        const myHand = front(sly, 0.42, 0.12, -0.62); reach(sly, -1, myHand);
        guy(buyer, t, 'store', go.x, go.z, { yaw: go.moving ? Math.PI / 2 : -0.98, walk: go.moving ? 1 : 0, expr: 'smirk' });
        const bh = myHand.clone().lerp(front(buyer, 0.42, 0.15, -0.6), 1 - give); if (t < 2.75) reach(buyer, -1, bh.clone().add(V(0, 0.03, 0))); else reach(buyer, -1, front(buyer, 0.2, 0.3, -1.0));
        place(billsP, bh.clone().add(V(0, 0.035, 0)), 0.3, { rx: -1.25, rz: 0.15 * give });
        if (t > 2.44 && t < 2.7) spr('impact', myHand.clone().add(V(0, 0.08, 0.1)), 0.2 * (1 - sstep(2.44, 2.7, t)), { op: 0.8 });
        reach(buyer, 1, front(buyer, 0.25, -0.25, -0.9));
        const back = sstep(3.3, 3.55, t);
        dog(butkus, t, 'store', dw.x, dw.z, { yaw: t > 2.95 ? Math.PI / 2 : -0.2, walk: dw.moving ? 1 : 0, sit: t < 2.95 ? 1 : 0, expr: 'sad', ears: 0.6, tailDown: 1, look: [-1.3 * back, 0.15], eyeY: 0.5 });
        leash(collarW(butkus), handOf(buyer, 1), 0.1);
        c.focus = t < 3.0 ? myHand : butkus.headPos(); } },
    // ...and to get him back: by day, at the same door, you hold a thick wad of money
    hook2: { set: 'storeDay', cap: 0.86, cam: cams('store', [mv([-0.2, 1.42, 0.75], { d: 2.9, yaw: -0.3, pitch: 0.0, fov: 42, sy: 0.43, roll: 0.05 }, [-0.2, 1.44, 0.75], { d: 2.45, yaw: -0.18 }, { rollTo: 0.015 })]),
      act(c) { const t = c.t; neon(false); guy(slyJ, t, 'store', -0.2, 0.75, { yaw: 0.2, expr: 'neutral', headPitch: 0.25, look: [0, 0.7], lean: 0.06 }); holdBoth(slyJ, wadP, { f: 0.42, dy: -0.52, s: 0.9 });
        spr('sweat', headW(slyJ).add(V(0.32, 0.25, 0.2)), 0.14 * sstep(4.4, 4.6, t), { rot: 0.3 }); c.focus = headW(slyJ); } },
    // ...you paid fifteen thousand! the money flies
    hook3: { set: 'storeDay', cap: 0.86, cam: cams('store', [{ t1: 5.75, ...mv([-0.2, 1.4, 0.75], { d: 1.9, yaw: -0.15, pitch: -0.05, fov: 44, sy: 0.5 }, [-0.2, 1.4, 0.75], { d: 3.3, yaw: 0.1, pitch: -0.12 }), ease: 'out' },
      { t1: 6.78, ...mv([-0.2, 1.4, 0.75], { d: 3.3, yaw: 0.1, pitch: -0.12, fov: 44, sy: 0.5 }, [-0.2, 1.5, 0.75], { d: 3.6, yaw: 0.22 }), ease: 'io' }]),
      act(c) { const t = c.t, up = sstep(5.39, 5.6, t); neon(false); guy(slyJ, t, 'store', -0.2, 0.75, { yaw: 0.1, expr: 'happy', mouth: 0.5, pose: up > 0.5 ? 'cheer' : 'hold', headPitch: -0.15 });
        if (up < 0.5) holdBoth(slyJ, wadP, { f: 0.42, dy: -0.52, s: 0.9 });
        burst('bill', W3('store', -0.2, 2.2, 0.85), t, 5.42, 34, { speed: 2.2, spread: 1.6, size: 0.2, grav: 0.9, life: 1.6, stagger: 0.012, toward: 0.4 });
        if (t > 5.9) rainOf('bill', W3('store', -0.2, 0, 1.0), t, 26, { w: 4, h: 3.4, speed: 0.9, size: 0.18 });
        if (t > 5.39 && t < 5.55) c.shake = 0.012; c.focus = headW(slyJ); } },

    // you are Sylvester Stallone: the shabby flat from above, you on the edge of the bed, the dog at your feet
    title: { set: 'apt', cap: 0.86, cam: cams('apt', [mv([-1.6, 1.0, -1.35], { d: 3.4, yaw: 0.8, pitch: 0.42, fov: 50, sy: 0.6 }, [-1.6, 1.0, -1.35], { d: 3.0, yaw: 0.45, pitch: 0.36 })]),
      act(c) { const t = c.t; winMode(false); calD.draw('c1', calDraw(14));
        guy(sly, t, 'apt', -1.95, -1.55, { yaw: Math.PI / 2, y: seatY(sly, 0.58), sit: 1, expr: 'sad', headPitch: 0.3, lean: 0.25, look: [0.2, 0.5] }); for (const s of [-1, 1]) reach(sly, s, front(sly, 0.35, s * -0.12, -0.95));
        dog(butkus, t, 'apt', -0.95, -1.35, { yaw: -Math.PI / 2 - 0.3, lie: 1, headDown: 1 - sstep(7.9, 8.3, t), expr: t > 7.9 ? 'sad' : 'sleep', ears: 0.3, wag: 0.2, look: [0.2 * sstep(7.9, 8.3, t), 0.35 * sstep(7.9, 8.3, t)] });
        light(W3('apt', 1.0, 2.0, -2.3), '#e8f0ff', 1.2, 6); c.focus = headW(sly); } },
    // it's 1975 and you are broke: the calendar, then your pockets turned out (a moth flies out)
    flat: { set: 'apt', cap: 0.86, cam: cams('apt', [{ t1: 9.4, ...mv([-1.2, 1.85, -2.83], { d: 1.4, yaw: 0.3, pitch: 0.0, fov: 40, sy: 0.45 }, [-1.2, 1.85, -2.83], { d: 1.2, yaw: 0.22 }), ease: 'out' },
      { t1: 11.54, ...mv([-1.2, 1.85, -2.83], { d: 1.2, yaw: 0.22, pitch: 0.0, fov: 40, sy: 0.45 }, [-0.4, 1.55, -1.2], { d: 4.0, yaw: 0.2, pitch: 0.05, fov: 44, sy: 0.38 }), ease: 'out' }]),
      act(c) { const t = c.t, pk = sstep(10.2, 10.5, t); winMode(false); calD.draw('c1', calDraw(14));
        guy(sly, t, 'apt', -0.4, -1.2, { yaw: 0.15, expr: pk > 0.5 ? 'sad' : 'neutral', headPitch: 0.35 * pk, look: [0, 0.6 * pk], pose: 'idle' });
        for (const s of [-1, 1]) { const q = front(sly, 0.2 + 0.18 * pk, s * -0.32, -0.95 + 0.1 * pk); reach(sly, s, q); if (pk > 0) spr('drop', q.clone().add(V(0, -0.02, 0.05)), 0.13 * pk, { col: '#f4f0e8', rot: Math.PI }); }
        if (t > 10.45) { const a = t - 10.45; spr('moth', front(sly, 0.4, 0.2, -0.9).add(V(0.3 * a + 0.05 * Math.sin(t * 20), 0.6 * a, 0.2 * a)), 0.16, { rot: 0.4 * Math.sin(t * 30) }); }
        dog(butkus, t, 'apt', 0.75, -0.7, { face: [-0.4, -1.2], sit: 1, expr: 'neutral', tilt: 0.3 * Math.sin(t * 2), look: [0, 0.3] });
        c.focus = t < 9.6 ? W3('apt', -1.2, 1.85, -2.83) : headW(sly); } },
    // nobody gives you a part: the phone goes down, the letters on the wall say NO
    flat2: { set: 'apt', cap: 0.86, cam: cams('apt', [mv([DESK.x, 1.4, -2.2], { d: 2.6, yaw: 0.55, pitch: 0.06, fov: 46, sy: 0.45 }, [DESK.x, 1.4, -2.2], { d: 2.3, yaw: 0.42 })]),
      act(c) { const t = c.t, dn = sstep(12.15, 12.35, t); winMode(false);
        atDesk(sly, t, { expr: dn > 0.5 ? 'sad' : 'neutral', mouth: dn > 0.5 ? 0 : talkM(t, 0.5), headPitch: 0.3 * dn, headYaw: 0.15, lean: 0.12 * dn });
        if (dn < 1) { holdPhone(sly, handP, -1); if (dn > 0) { const q = W3('apt', DESK.x - 0.45, DESK.y + 0.14, DESK.z + 0.12); handP.position.lerp(q, dn); handP.rotation.set(0, Math.PI / 2, Math.PI / 2 * dn); reach(sly, -1, handP.position); } }
        else { place(handP, W3('apt', DESK.x - 0.45, DESK.y + 0.14, DESK.z + 0.12), Math.PI / 2, { rz: Math.PI / 2 }); reach(sly, -1, W3('apt', DESK.x - 0.4, DESK.y + 0.16, DESK.z + 0.1)); }
        reach(sly, 1, W3('apt', DESK.x + 0.25, DESK.y + 0.05, DESK.z - 0.15)); if (t > 12.3 && t < 12.5) c.shake = 0.006; c.focus = headW(sly); } },
    // and you can't even feed Butkus: the bag of food is empty; he pushes his empty bowl to you
    flat3: { set: 'apt', cap: 0.86, cam: cams('apt', [{ t1: 13.95, ...mv([-0.45, 1.3, 0.35], { d: 3.2, yaw: 0.45, pitch: 0.05, fov: 46, sy: 0.42 }, [-0.45, 1.3, 0.35], { d: 2.9, yaw: 0.35 }), ease: 'io' },
      { t1: 15.62, ...mv([-0.45, 1.3, 0.35], { d: 2.9, yaw: 0.35, pitch: 0.05, fov: 46, sy: 0.42 }, [0.38, 0.45, 0.4], { d: 2.6, yaw: 0.1, pitch: 0.5, fov: 46, sy: 0.5 }), ease: 'io' }]),
      act(c) { const t = c.t, push = sstep(14.0, 14.6, t), sh = sstep(13.0, 13.2, t) * (1 - sstep(13.9, 14.1, t)); winMode(false); bowlA.visible = false;
        const bx = lerp(0.3, 0.02, push); place(bowlP, W3('apt', bx, 0, 0.4), 0); bowlP.userData.food.forEach((m) => { m.visible = false; });
        dog(butkus, t, 'apt', bx + 0.62, 0.4, { yaw: -Math.PI / 2 + 0.35, walk: push > 0 && push < 1 ? 0.6 : 0, sit: push >= 1 ? 1 : 0, expr: 'sad', ears: 0.5, tailDown: 0.6, look: [0.25, push < 1 ? -0.45 : 0.55 * sstep(14.7, 15.0, t)], eyeY: 0.5 });
        guy(sly, t, 'apt', -0.45, 0.35, { yaw: Math.PI / 2 - 0.55, expr: 'sad', headPitch: t < 14.0 ? -0.05 : 0.35, look: t < 14.0 ? [0, -0.2] : [0.2, 0.6] });
        const r = rightOf(sly.root), bq = front(sly, 0.42, 0, -0.4 + 0.06 * Math.sin(t * 20) * sh); place(bagP, bq, sly.root.rotation.y, { rx: Math.PI }); reach(sly, -1, bq.clone().add(V(0, -0.08, 0)).addScaledVector(r, 0.11)); reach(sly, 1, bq.clone().add(V(0, -0.08, 0)).addScaledVector(r, -0.11));
        if (t > 13.1 && t < 14.2) burst('crumb', bq.clone().add(V(0, -0.2, 0)), t, 13.15, 4, { speed: 0.25, spread: 0.3, size: 0.035, grav: 3, life: 0.6, stagger: 0.18 });
        c.focus = t < 13.95 ? headW(sly) : butkus.headPos(); } },

    // so you take him to the door of a shop: night, the two of you walking along the sidewalk; the neon sign buzzes on
    store: { set: 'store', cap: 0.86, cam: cams('store', [mv([-5.4, 1.4, 0.45], { d: 3.4, yaw: 0.85, pitch: 0.02, fov: 46, sy: 0.45 }, [-0.6, 2.55, 0.0], { d: 6.0, yaw: 0.25, pitch: 0.06, sy: 0.45 }, { ease: 'io' })]),
      act(c) { const t = c.t, w = walkTo(t, 15.62, 17.3, [-6.0, 0.35], [-1.3, 0.45]); const fl = t < 16.85 ? 0 : (t > 17.1 ? 1 : (Math.sin(t * 70) > 0 ? 1 : 0));
        storeNight(t, { neon: fl > 0.5, neonK: fl });
        guy(sly, t, 'store', w.x, w.z, { yaw: Math.PI / 2, walk: w.moving ? 1 : 0, expr: 'sad', headPitch: 0.25, look: [0.3, 0.5], headYaw: t > 16.4 ? -0.25 : 0 });
        dog(butkus, t, 'store', w.x + 0.55, w.z + 0.45, { yaw: Math.PI / 2, walk: w.moving ? 1 : 0, expr: 'neutral', look: [-0.4 * sstep(16.2, 16.6, t), 0.35], wag: 0.6 });
        reach(sly, -1, front(sly, 0.25, 0.25, -0.95)); leash(collarW(butkus), handOf(sly, -1), 0.14); c.focus = headW(sly); } },
    // and sell him to a stranger: he comes out of the shop, pays with two bills; you hand over the leash
    store2: { set: 'store', cap: 0.86, cam: cams('store', [{ t1: 18.1, ...mv([0.0, 1.45, 0.3], { d: 4.8, yaw: 0.18, pitch: 0.04, fov: 42, sy: 0.42 }, [0.0, 1.45, 0.3], { d: 4.4, yaw: 0.1 }), ease: 'io' },
      { t1: 19.3, ...mv([0.0, 1.45, 0.3], { d: 4.4, yaw: 0.1, pitch: 0.04, fov: 42, sy: 0.42 }, [0.4, 1.5, 0.35], { d: 2.9, yaw: 0.14 }), ease: 'out' }]),
      act(c) { const t = c.t, out = walkTo(t, 17.42, 17.95, [0.95, -0.7], BUY), give = sstep(18.4, 18.6, t), take = sstep(18.85, 19.1, t); storeNight(t);
        guy(buyer, t, 'store', out.x, out.z, { yaw: out.moving ? yawTo(0.95, -0.7, ...BUY) : -0.98, walk: out.moving ? 1 : 0, expr: t > 18.1 ? 'smirk' : 'neutral', look: [-0.2, 0.2] });
        guy(sly, t, 'store', ...YOU, { yaw: 1.16, expr: 'sad', headPitch: 0.2, look: [0.2, 0.3] });
        if (t > 18.2) { const bq = front(buyer, 0.42, 0.15, -0.6).lerp(front(sly, 0.42, 0.12, -0.62), give); place(billsP, bq.clone().add(V(0, 0.035, 0)), 0.3, { rx: -1.25 }); if (give < 1) reach(buyer, -1, bq); else reach(buyer, -1, front(buyer, 0.2, 0.3, -1.0)); reach(sly, -1, give > 0.5 ? bq : front(sly, 0.3, 0.2, -0.95)); }
        else { reach(buyer, -1, front(buyer, 0.2, 0.3, -1.0)); reach(sly, -1, front(sly, 0.3, 0.2, -0.95)); }
        const lh = front(sly, 0.35, -0.2, -0.85).lerp(front(buyer, 0.35, -0.2, -0.8), take); reach(sly, 1, lh); if (take > 0.6) reach(buyer, 1, lh); else reach(buyer, 1, front(buyer, 0.25, -0.25, -0.95));
        dog(butkus, t, 'store', ...DOGP, { yaw: -0.2, sit: 1, expr: 'sad', ears: 0.5, tailDown: 1, look: [-0.4 + 0.5 * take, 0.5] });
        leash(collarW(butkus), take > 0.6 ? handOf(buyer, 1) : handOf(sly, 1), 0.12); c.focus = t < 18.1 ? W3('store', 0, 1.45, 0.3) : headW(buyer); } },
    // and you walk home alone: rain; the dog watches you go
    store3: { set: 'store', cap: 0.86, cam: cams('store', [{ pos: [1.85, 1.1, 2.75], to: [2.05, 1.35, 3.1], look: [-1.6, 1.0, 0.6], lookTo: [-2.9, 1.0, 0.75], fov: 46, ease: 'io' }]),
      act(c) { const t = c.t, w = walkTo(t, 19.3, 20.92, [-0.8, 0.55], [-3.4, 0.75]); storeNight(t);
        guy(sly, t, 'store', w.x, w.z, { yaw: -Math.PI / 2, walk: 0.8, expr: 'sad', headPitch: 0.4, look: [0, 0.6], lean: 0.12 });
        guy(buyer, t, 'store', 1.0, 0.75, { yaw: -2.4, expr: 'neutral' }); reach(buyer, -1, front(buyer, 0.2, 0.3, -1.0));
        dog(butkus, t, 'store', 0.55, 1.75, { yaw: -2.0, sit: 1, expr: 'sad', ears: 0.8, tailDown: 1, look: [0.35, 0.1], mouth: t > 20.2 ? 0.25 * Math.abs(Math.sin(t * 6)) : 0 });
        reach(buyer, 1, collarW(butkus).add(V(0.25, 0.3, -0.2))); leash(collarW(butkus), handOf(buyer, 1), 0.08);
        rainOf('streak', W3('store', -1.0, 0, 1.2), t, 80, { w: 7, h: 5, d: 5, speed: 9, size: 0.22, sy: 2.5, rot: 0, sway: 0, op: 0.7 });
        c.focus = headW(sly); } },

    // one day you watch a fight on TV: the flat at night, over your shoulder, into the screen
    tv: { set: 'aptNight', cap: 0.86, cam: cams('apt', [{ t1: 22.15, pos: [-0.35, 1.95, 1.75], to: [-0.75, 1.85, 1.62], look: [-2.63, 0.87, 0.95], lookTo: [-2.63, 0.87, 0.95], fov: 44, ease: 'io' },
      { t1: 22.62, pos: [-0.75, 1.85, 1.62], to: [-1.95, 1.2, 1.55], look: [-2.63, 0.87, 0.95], lookTo: [-2.63, 0.87, 0.95], fov: 44, fovTo: 40, ease: 'in' },
      { t1: 22.92, pos: [-1.95, 1.2, 1.55], to: [-2.25, 0.9, 1.05], look: [-2.63, 0.87, 0.95], lookTo: [-2.63, 0.87, 0.95], fov: 40, fovTo: 36, ease: 'lin' }]),
      act(c) { const t = c.t; winMode(true); tvOn(t);
        guy(sly, t, 'apt', -1.7, 0.9, { yaw: -Math.PI / 2, y: seatY(sly, 0.45), sit: 1, expr: 'neutral', headPitch: 0.05, lean: -0.1 + 0.2 * sstep(21.6, 22.2, t), look: [0, 0.1] });
        dog(butkus, t, 'apt', -0.6, 1.75, { yaw: -Math.PI / 2 - 0.4, lie: 1, expr: 'sleep', headDown: 1 });
        light(W3('apt', -1.9, 1.7, 1.75), '#ffd8a0', 0.5, 3); c.focus = W3('apt', -2.63, 0.87, 0.95); } },
    // Muhammad Ali, the champion: dancing on his toes under the lights (a low orbit inside the ring)
    tv2: { set: 'arena', cap: 0.86, hand: 0.004, cam: cams('arena', [mv([CHAMP[0], RT + 1.5, CHAMP[1]], { d: 2.7, yaw: -0.5, pitch: -0.14, fov: 48, sy: 0.42 }, [CHAMP[0], RT + 1.5, CHAMP[1]], { d: 2.5, yaw: -1.05 })]),
      act(c) { const t = c.t; ringLights(t); flashes(t, 8); ringside(t, {});
        guy(champ, t, 'arena', CHAMP[0] + 0.08 * Math.sin(t * 3), CHAMP[1], { y: RT + 0.05 * Math.abs(Math.sin(t * 7)), yaw: -0.97, walk: 0.5, expr: 'smirk', headRoll: 0.08 * Math.sin(t * 3.5), look: [0.3, 0] }); guard(champ, 1, { dy: 0.04 * Math.sin(t * 7) });
        guy(ref, t, 'arena', 1.8, -1.6, { y: RT, face: [0, 0], expr: 'neutral' }); c.focus = headW(champ); } },
    // against Chuck Wepner, a boxer nobody knows: in his corner, nervous; the crowd laughs
    tv3: { set: 'arena', cap: 0.86, cam: cams('arena', [{ t1: 26.2, ...mv([-2.1, RT + 1.4, -2.1], { d: 4.6, yaw: Math.PI / 4 + 0.25, pitch: 0.04, fov: 40, sy: 0.42 }, [-2.1, RT + 1.45, -2.1], { d: 3.9, yaw: Math.PI / 4 + 0.12 }), ease: 'io' },
      { t1: 27.92, ...mv([-2.1, RT + 1.45, -2.1], { d: 3.9, yaw: Math.PI / 4 + 0.12, pitch: 0.04, fov: 40, sy: 0.42 }, [-2.1, RT + 1.45, -2.1], { d: 3.1, yaw: Math.PI / 4 }), ease: 'io' }]),
      act(c) { const t = c.t, lol = t > 26.5; ringLights(t); flashes(t, 5); ringside(t, { laugh: lol });
        guy(wep, t, 'arena', -2.1, -2.1, { face: [0, 0], y: seatY(wep, RT + 0.5), sit: 1, expr: lol ? 'sad' : 'shock', mouth: 0.1, headPitch: lol ? 0.15 : -0.05, look: [lol ? 0.4 : 0, 0.1], headYaw: lol ? 0.3 * sstep(26.5, 26.9, t) : 0 });
        for (const s of [-1, 1]) reach(wep, s, front(wep, 0.4, s * -0.22, -0.95));
        if (t > 25.4) spr('sweat', headW(wep).add(V(-0.25, 0.3, 0.25)), 0.15, { rot: -0.3 }); if (t > 26.0) spr('sweat', headW(wep).add(V(0.28, 0.2, 0.22)), 0.12, { rot: 0.3 });
        guy(crew[2], t, 'arena', -2.55, -3.05, { y: RT - 0.02, face: [0.5, 0.5], expr: 'neutral', talk: 1, mouth: talkM(t, 0.5) }); reach(crew[2], 1, headW(wep).add(V(-0.1, -0.5, -0.3)));
        guy(champ, t, 'arena', 2.0, 2.0, { y: RT + 0.05 * Math.abs(Math.sin(t * 7)), face: [-2, -2], walk: 0.5, expr: 'smirk' }); guard(champ, 1);
        c.focus = headW(wep); } },
    // everyone thinks he'll go down at once: the champion's jabs, his head snaps back (handheld, inside the ring)
    tv4: { set: 'arena', cap: 0.86, hand: 0.008, cam: cams('arena', [mv([0.02, RT + 1.5, 0.0], { d: 2.8, yaw: -0.12, pitch: 0.03, fov: 58, sy: 0.42 }, [0.02, RT + 1.5, 0.0], { d: 2.6, yaw: 0.1 })]),
      act(c) { const t = c.t; ringLights(t); flashes(t, 9); ringside(t, { cheer: t > 28.5 });
        const hits = [28.05, 28.5, 28.75, 29.25], hk = hits.reduce((m, h) => Math.max(m, pulse(t, h, h + 0.22, 0.07)), 0), big = pulse(t, 28.5, 28.75, 0.06);
        guy(wep, t, 'arena', WEP[0] - 0.12 * hk, WEP[1], { y: RT, yaw: Math.PI / 2 - 0.75, expr: hk > 0.3 ? 'shock' : 'angry', headRoll: 0.25 * hk, headPitch: -0.3 * big, lean: -0.18 * hk + 0.05, walk: 0.3 }); guard(wep, 1 - 0.5 * hk);
        guy(champ, t, 'arena', CHAMP4[0], CHAMP4[1], { y: RT + 0.04 * Math.abs(Math.sin(t * 7)), yaw: -Math.PI / 2 + 0.6, expr: 'angry', walk: 0.4, lean: 0.1 * hk });
        guard(champ); const T = headW(wep).add(V(0.15, -0.05, 0)); hits.forEach((h, i) => { const k = pulse(t, h - 0.08, h + 0.12, 0.06); if (k > 0) punch(champ, i % 2 ? 1 : -1, T, k); });
        if (big > 0.5) { spr('impact', headW(wep).add(V(0.2, 0.1, 0.25)), 0.5, { op: 0.9 }); c.shake = 0.01; } else if (hk > 0.6) spr('impact', headW(wep).add(V(0.2, 0.1, 0.25)), 0.3, { op: 0.8 });
        guy(ref, t, 'arena', 0.3, -1.9, { y: RT, face: [0, 0], expr: 'shock', mouth: 0.1 }); c.focus = W3('arena', 0, RT + 1.5, 0); } },
    // and he lasts almost fifteen rounds: the unknown boxer raises his gloves; the round card behind him
    tv5: { set: 'arena', cap: 0.86, cam: cams('arena', [mv([-0.4, RT + 1.5, -0.6], { d: 2.7, yaw: 0.4, pitch: -0.25, fov: 52, sy: 0.45 }, [-0.4, RT + 1.6, -0.6], { d: 2.3, yaw: 0.25, pitch: -0.3 })]),
      act(c) { const t = c.t, up = sstep(30.4, 30.8, t); ringLights(t); flashes(t, 12, { s: 1.2 }); ringside(t, { cheer: t > 30.6 });
        guy(wep, t, 'arena', -0.4, -0.6, { y: RT, yaw: 0.35, expr: up > 0.5 ? 'angry' : 'tired', mouth: up > 0.5 ? 0.5 : 0.1, pose: up > 0.5 ? 'cheer' : 'idle', headPitch: -0.12 * up, headRoll: 0.1 * (1 - up) * Math.sin(t * 3) }); if (up < 0.5) guard(wep, 0.6);
        if (up > 0.5) spr('excl', headW(wep).add(V(0.45, 0.6, 0)), 0.3, { rot: 0.15 });
        const rk = sstep(30.2, 30.6, t); guy(crew[3], t, 'arena', -1.35, -2.3, { y: RT, face: [0.5, 2], pose: 'idle', expr: 'happy' }); place(roundP, headW(crew[3]).add(V(0, 0.65 + 0.25 * (1 - rk), 0.05)), yawTo(-1.35, -2.3, 0.5, 2)); for (const s of [-1, 1]) reach(crew[3], s, roundP.position.clone().add(V(s * 0.25, -0.2, 0.05)));
        guy(ref, t, 'arena', 1.1, -2.0, { y: RT, face: [-0.4, -0.6], expr: 'shock', mouth: 0.1 }); c.focus = headW(wep); } },

    // you write without stopping: the typewriter at night (a low dolly from the side)
    write: { set: 'aptNight', cap: 0.86, hand: 0.003, cam: cams('apt', [mv([DESK.x, 1.3, -2.15], { d: 2.6, yaw: 0.7, pitch: -0.04, fov: 52, sy: 0.45 }, [DESK.x, 1.3, -2.15], { d: 2.2, yaw: 0.55 }, { ease: 'out' })]),
      act(c) { const t = c.t; winMode(true); atDesk(sly, t, { expr: 'angry', headPitch: 0.25 + 0.04 * Math.sin(t * 16), lean: 0.2, look: [0.15 * Math.sin(t * 3), 0.5] });
        for (const s of [-1, 1]) reach(sly, s, W3('apt', DESK.x + s * -0.1 + 0.04 * Math.sin(t * 22 + s), DESK.y + 0.14 + 0.04 * Math.max(0, Math.sin(t * 28 + s * 1.6)), DESK.z - 0.08));
        burst('page', W3('apt', DESK.x, DESK.y + 0.5, DESK.z + 0.1), t, 32.6, 6, { speed: 1.2, spread: 0.8, size: 0.14, grav: 0.8, life: 0.9, stagger: 0.12, toward: 0.6 });
        light(W3('apt', DESK.x - 0.6, DESK.y + 0.7, DESK.z - 0.1), '#ffd8a0', 0.7, 3); c.focus = headW(sly); } },
    // and in three days you have a script: days and nights fly past the window; the pile of pages grows
    write2: { set: 'aptNight', cap: 0.86, cam: cams('apt', [mv([DESK.x, 1.45, -2.2], { d: 4.0, yaw: -0.4, pitch: -0.02, fov: 50, sy: 0.5 }, [DESK.x, 1.45, -2.2], { d: 3.6, yaw: -0.2 })]),
      act(c) { const t = c.t, ph = (t - 33.56) / 2.0, day = Math.floor(ph * 6) % 2 === 0, d = 1 + Math.min(2, Math.floor(ph * 3)); winMode(!day); calD.draw(`c${d}`, calDraw(14 + d));
        const pose = Math.floor(t * 6) % 4; atDesk(sly, t, { expr: pose === 2 ? 'tired' : 'angry', headPitch: pose === 2 ? 0.45 : 0.12, lean: pose === 2 ? 0.3 : 0.1, headRoll: pose === 1 ? 0.2 : 0, look: [0, 0.4] });
        for (const s of [-1, 1]) reach(sly, s, pose === 3 ? headW(sly).add(V(s * -0.4, 0.3, 0)) : W3('apt', DESK.x + s * -0.1 + 0.04 * Math.sin(t * 30 + s), DESK.y + 0.14 + 0.04 * Math.max(0, Math.sin(t * 36 + s)), DESK.z - 0.08));
        stack.scale.y = 0.15 + 0.85 * THREE.MathUtils.clamp(ph, 0, 1);
        light(W3('apt', DESK.x, 2.0, -2.4), day ? '#e8f0ff' : '#ffd8a0', day ? 1.4 : 1.0, 5); c.focus = headW(sly); } },
    // a boxer down on his luck who gets a chance: you hold up the finished script at dawn
    write3: { set: 'apt', cap: 0.86, cam: cams('apt', [mv([0.15, 1.45, -1.85], { d: 2.8, yaw: -0.45, pitch: -0.12, fov: 44, sy: 0.42 }, [0.15, 1.5, -1.85], { d: 2.4, yaw: 0.25, pitch: -0.08 })]),
      act(c) { const t = c.t, up = sstep(35.7, 36.1, t); winMode(false); calD.draw('c3', calDraw(17)); stack.scale.y = 1;
        guy(sly, t, 'apt', 0.15, -1.85, { yaw: 0.2, expr: 'happy', mouth: t > 37.4 ? 0.5 : 0.2, headPitch: -0.1, look: [0.2, -0.1] });
        holdBoth(sly, scriptP, { f: 0.5, dy: lerp(-0.85, -0.5, up), rx: Math.PI / 2 - 0.15, s: 1.2, w: 0.16 });
        spr('bulb', headW(sly).add(V(0.0, 0.75, 0)), 0.3 * sstep(37.3, 37.5, t), { rot: 0.1 * Math.sin(t * 6) }); if (t > 37.4) burst('star', headW(sly).add(V(0, 0.6, 0)), t, 37.45, 8, { speed: 0.8, spread: 1.2, size: 0.08, grav: 0.5, life: 0.9, col: '#ffd43b' });
        light(W3('apt', DESK.x, 2.0, -2.5), '#ffe0b0', 1.4, 5); c.focus = headW(sly); } },

    // the producers love it: they read, they laugh, one slaps the desk
    office: { set: 'office', cap: 0.86, cam: cams('office', [mv([0.05, 1.35, -1.55], { d: 4.4, yaw: 0.5, pitch: 0.1, fov: 46, sy: 0.46 }, [0.05, 1.4, -1.55], { d: 3.4, yaw: 0.36 })]),
      act(c) { const t = c.t, lol = t > 39.5;
        prodSit(prodA, t, -0.5, { expr: lol ? 'happy' : 'neutral', mouth: lol ? 0.6 + 0.2 * Math.sin(t * 14) : 0, headPitch: lol ? -0.1 : 0.3, headRoll: lol ? 0.1 * Math.sin(t * 10) : 0, look: [0.1, 0.4] });
        prodSit(prodB, t, 0.55, { expr: lol ? 'happy' : 'neutral', mouth: lol ? 0.6 + 0.2 * Math.sin(t * 13 + 1) : 0, headPitch: lol ? -0.05 : 0.3, headYaw: 0.4, lean: 0.15, look: [-0.3, 0.4] });
        holdIn(prodA, scriptP, 1, { f: 0.45, r: 0.05, dy: -0.55, rx: Math.PI / 2 - 0.6, s: 1.1 }); if (lol) reach(prodA, -1, W3('office', -0.75, OD.y + 0.08 + 0.15 * Math.max(0, Math.sin(t * 10)), OD.z - 0.15)); if (lol) reach(prodB, 1, headW(prodB).add(V(0.1, 0.55, 0.2)));
        youSit(slyJ, t, { expr: 'neutral', headPitch: 0.05 });
        if (lol) burst('note', headW(prodA).add(V(0, 0.5, 0)), t, 39.6, 4, { speed: 0.6, spread: 0.8, size: 0.12, grav: -0.3, life: 0.8, stagger: 0.1 });
        c.focus = headW(prodA); } },
    // they offer you 360,000 dollars: the cheque slides across the desk; your eyes pop
    office2: { set: 'office', cap: 0.86, cam: cams('office', [{ t1: 41.45, pos: [0.9, 0.98, -0.95], to: [0.6, 0.96, -0.4], look: [0.05, 0.82, -0.85], lookTo: [-0.05, 0.84, -0.25], fov: 46, ease: 'io' },
      { t1: 43.2, ...mv([0, 1.45, 0.55], { d: 2.3, yaw: Math.PI + 0.55, pitch: 0.04, fov: 46, sy: 0.45 }, [0, 1.45, 0.55], { d: 2.05, yaw: Math.PI + 0.45 }), ease: 'io' }]),
      act(c) { const t = c.t, sl = sstep(40.55, 41.3, t), wow = t > 41.6;
        prodSit(prodA, t, -0.5, { expr: 'smirk', lean: 0.2 * (1 - sl) + 0.1, headPitch: 0.1 }); prodSit(prodB, t, 0.55, { expr: 'happy', headYaw: -0.3 });
        const q = W3('office', lerp(-0.35, -0.05, sl), OD.y + 0.006, lerp(-1.0, -0.35, sl)); place(checkP, q, 0.2 * (1 - sl), { rx: -Math.PI / 2 }); if (sl < 1) reach(prodA, 1, q.clone().add(V(0, 0.05, -0.05)));
        youSit(slyJ, t, { expr: wow ? 'shock' : 'neutral', mouth: wow ? 0.12 : 0, headPitch: wow ? 0.1 : 0.35, look: [0, wow ? 0.2 : 0.6], lean: wow ? -0.1 : 0.05 });
        if (wow) spr('excl', headW(slyJ).add(V(-0.3, 0.6, 0)), 0.26, { rot: -0.15 }); c.focus = t < 41.45 ? q : headW(slyJ); } },
    // if a star plays the boxer: the producer shows you a glossy photo of one
    office3: { set: 'office', cap: 0.86, cam: cams('office', [mv([0.95, 1.45, -1.45], { d: 3.1, yaw: 0.4, pitch: 0.02, fov: 46, sy: 0.42 }, [0.95, 1.45, -1.45], { d: 2.7, yaw: 0.25 })]),
      act(c) { const t = c.t, up = sstep(43.25, 43.7, t);
        prodSit(prodB, t, 0.55, { expr: 'happy', mouth: talkM(t, 0.6), headYaw: 0.25, talk: 1 }); holdIn(prodB, photoP, 1, { f: 0.3, r: 0.8, dy: lerp(-0.9, -0.2, up), s: 1.0 });
        if (t > 44.1) { for (let i = 0; i < 6; i++) spr('spark', photoP.position.clone().add(V(Math.cos(i * 1.1 + t * 2) * 0.35, Math.sin(i * 1.7 + t * 2) * 0.4, 0.08)), 0.1 + 0.05 * Math.sin(t * 9 + i), { col: '#fff6c8', add: true, rot: t * 3 + i }); }
        prodSit(prodA, t, -0.5, { expr: 'smirk', headYaw: 0.35, look: [0.3, 0] }); youSit(slyJ, t, { expr: 'neutral' }); c.focus = photoP.position.clone(); } },
    // you don't even have enough to eat: a close-up from the side, sweating, your stomach grumbles
    no: { set: 'office', cap: 0.86, cam: cams('office', [mv([0, 1.45, 0.55], { d: 2.3, yaw: Math.PI - 0.55, pitch: 0.06, fov: 50, sy: 0.42, roll: -0.04 }, [0, 1.45, 0.55], { d: 2.05, yaw: Math.PI - 0.45 }, { rollTo: -0.09 })]),
      act(c) { const t = c.t; place(checkP, W3('office', -0.05, OD.y + 0.006, -0.35), 0, { rx: -Math.PI / 2 });
        youSit(slyJ, t, { expr: 'sad', headPitch: 0.4, look: [0, 0.7], mouth: 0.05 + 0.05 * Math.sin(t * 5) }); for (const s of [-1, 1]) reach(slyJ, s, front(slyJ, 0.45, s * -0.2, -0.9));
        spr('sweat', headW(slyJ).add(V(0.25, 0.3, -0.25)), 0.14 * sstep(45.4, 45.6, t), { rot: 0.3 });
        if (t > 45.7) for (let i = 0; i < 3; i++) spr('smoke', front(slyJ, 0.3, (i - 1) * 0.12, -0.95).add(V(0, 0.05 * Math.sin(t * 20 + i), 0)), 0.1, { col: '#ffd8a0', op: 0.5 * pulse(t, 45.7 + i * 0.1, 46.6) });
        prodSit(prodA, t, -0.5, { expr: 'smirk' }); prodSit(prodB, t, 0.55, { expr: 'happy' }); c.focus = headW(slyJ); } },
    // and you say no: your hand comes down on the cheque and pushes it back
    no2: { set: 'office', cap: 0.86, cam: cams('office', [mv([0, 1.15, -0.05], { d: 2.4, yaw: Math.PI - 0.7, pitch: 0.18, fov: 48, sy: 0.48 }, [0, 1.15, -0.05], { d: 2.2, yaw: Math.PI - 0.62 })]),
      act(c) { const t = c.t, sl = sstep(47.25, 47.36, t), bk = sstep(47.4, 47.7, t);
        youSit(slyJ, t, { expr: 'angry', mouth: t > 46.8 && t < 47.5 ? talkM(t, 0.8) : 0.1, lean: 0.25, headPitch: 0.1 }); const q = W3('office', -0.05, OD.y + 0.006, lerp(-0.35, -1.1, bk));
        place(checkP, q, 0.3 * bk, { rx: -Math.PI / 2 }); reach(slyJ, -1, sl < 1 ? front(slyJ, 0.55, 0.1, -0.3).lerp(q.clone().add(V(0, 0.06, 0)), sl) : q.clone().add(V(0, 0.06, 0.15 * (1 - bk))));
        if (t > 47.32 && t < 47.5) { c.shake = 0.012; spr('impact', q.clone().add(V(0, 0.15, 0)), 0.35, { op: 0.9 }); }
        prodSit(prodA, t, -0.5, { expr: t > 47.35 ? 'shock' : 'smirk', mouth: 0.1, lean: -0.2 * sstep(47.35, 47.5, t) }); prodSit(prodB, t, 0.55, { expr: t > 47.35 ? 'shock' : 'happy', mouth: 0.1, lean: -0.25 * sstep(47.35, 47.5, t) });
        c.focus = W3('office', 0, 1.2, 0.2); } },
    // the boxer is you! you stand, thumb to your chest; low angle against the panelled wall
    no3: { set: 'office', cap: 0.86, cam: cams('office', [mv([0, 1.6, 0.65], { d: 2.4, yaw: Math.PI + 0.95, pitch: -0.33, fov: 52, sy: 0.4 }, [0, 1.62, 0.65], { d: 2.2, yaw: Math.PI + 0.8, pitch: -0.36 })]),
      act(c) { const t = c.t, st = sstep(47.8, 48.15, t);
        guy(slyJ, t, 'office', 0, 0.55 + 0.1 * st, { yaw: Math.PI, y: lerp(seatY(slyJ, 0.51), 0, st), sit: 1 - st, expr: 'angry', mouth: t > 48.5 && t < 49.2 ? talkM(t, 0.8) : 0.15, headPitch: -0.1, lean: -0.08 * st });
        reach(slyJ, -1, front(slyJ, 0.28, 0.0, -0.55)); reach(slyJ, 1, front(slyJ, 0.35, -0.35, -0.95));
        if (t > 48.9) spr('excl', headW(slyJ).add(V(0.35, 0.6, 0)), 0.3, { rot: 0.15 });
        prodSit(prodA, t, -0.5, { expr: 'shock', mouth: 0.12, lean: -0.2 }); prodSit(prodB, t, 0.55, { expr: 'shock', mouth: 0.12, lean: -0.2 }); c.focus = headW(slyJ); } },
    // in the end they give in: a look between them, a sigh, a handshake
    deal: { set: 'office', cap: 0.86, cam: cams('office', [mv([0.02, 1.42, -1.55], { d: 3.9, yaw: 0.6, pitch: 0.06, fov: 46, sy: 0.45 }, [0.02, 1.42, -1.55], { d: 3.6, yaw: 0.48 })]),
      act(c) { const t = c.t, sh = sstep(50.0, 50.3, t);
        prodSit(prodA, t, -0.5, { expr: 'tired', headYaw: 0.5 * (1 - sh), lean: 0.05, look: [0.4, 0] }); prodSit(prodB, t, 0.55, { expr: 'tired', headYaw: -0.5 * (1 - sh), look: [-0.4, 0] });
        spr('sweat', headW(prodA).add(V(-0.3, 0.3, 0.2)), 0.12, { rot: -0.3 }); const hs = W3('office', -0.2, 1.05 + 0.03 * Math.sin(t * 18) * sh, -0.3); if (sh > 0) reach(prodA, -1, hs);
        guy(slyJ, t, 'office', 0.1, 0.45, { face: [-0.4, -1.5], expr: 'happy' }); if (sh > 0) reach(slyJ, -1, hs.clone().add(V(0.02, 0, 0.03)));
        c.focus = headW(prodA); } },
    // but with a tiny budget: a small bag of money drops on the big desk; you grab it, delighted
    deal2: { set: 'office', cap: 0.86, cam: cams('office', [{ t1: 52.4, ...mv([0.1, OD.y + 0.15, -0.6], { d: 1.5, yaw: -0.6, pitch: 0.45, fov: 44, sy: 0.55 }, [0.1, OD.y + 0.2, -0.6], { d: 1.3, yaw: -0.45 }), ease: 'io' },
      { t1: 54.12, ...mv([0.4, 1.3, 0.1], { d: 2.6, yaw: Math.PI - 0.5, pitch: 0.08, fov: 48, sy: 0.45 }, [0.45, 1.4, 0.15], { d: 2.3, yaw: Math.PI - 0.62 }), ease: 'io' }]),
      act(c) { const t = c.t, dr = sstep(50.7, 50.95, t), gr = sstep(52.9, 53.3, t), turn = sstep(53.2, 53.6, t);
        const bq = W3('office', 0.1, OD.y + 0.6 * (1 - dr), -0.6); if (gr < 0.5) place(bagS, bq, 0.3); if (t > 50.95 && t < 51.4) burst('smoke', W3('office', 0.1, OD.y + 0.05, -0.6), t, 50.95, 5, { speed: 0.4, spread: 1.2, size: 0.1, grav: 0, life: 0.4, col: '#e8dcc8' });
        prodSit(prodA, t, -0.5, { expr: 'smirk', headPitch: 0.2 }); prodSit(prodB, t, 0.55, { expr: 'tired', headPitch: 0.2 }); if (dr < 1) reach(prodA, 1, bq.clone().add(V(0, 0.22, 0)));
        guy(slyJ, t, 'office', 0.55, 0.3, { yaw: lerp(Math.PI + 0.3, Math.PI - 0.6, turn), expr: gr > 0.3 ? 'happy' : 'neutral', mouth: gr > 0.3 ? 0.5 : 0, headPitch: 0.25 * (1 - gr), pose: turn > 0.5 ? 'cheer' : 'idle', lean: 0.15 * (1 - gr) });
        if (gr >= 0.5) { reach(slyJ, -1, headW(slyJ).add(V(0, 0.55, 0)).addScaledVector(rightOf(slyJ.root), 0.25)); place(bagS, handOf(slyJ, -1).add(V(0, -0.05, 0)), 0); }
        else if (t > 52.5) reach(slyJ, -1, bq.clone().add(V(0, 0.2, 0.05)));
        c.focus = t < 52.4 ? bq : headW(slyJ); } },

    // with your first cheque you go back for Butkus: by day, you run up the sidewalk waving it; he sees you
    back: { set: 'storeDay', cap: 0.86, cam: cams('store', [{ t1: 55.4, ...mv([-5.4, 1.55, 0.5], { d: 3.6, yaw: 1.0, pitch: 0.04, fov: 44, sy: 0.42 }, [-1.3, 1.55, 0.55], { d: 3.6, yaw: 0.8 }), ease: 'lin' },
      { t1: 56.52, ...mv([-1.3, 1.55, 0.55], { d: 3.6, yaw: 0.8, pitch: 0.04, fov: 44, sy: 0.42 }, [-0.45, 1.2, 0.75], { d: 4.6, yaw: 0.3, fov: 46, sy: 0.45 }), ease: 'out' }]),
      act(c) { const t = c.t, w = walkTo(t, 54.12, 55.4, [-5.4, 0.5], [-1.3, 0.55]); neon(false);
        guy(slyJ, t, 'store', w.x, w.z, { yaw: Math.PI / 2 - (w.moving ? 0 : 0.3 * sstep(55.4, 55.8, t)), run: w.moving ? 1 : 0, expr: 'happy', mouth: 0.4, look: [0.3, 0] });
        holdIn(slyJ, checkP, 1, { f: 0.25, r: 0.15, dy: 0.1 + 0.1 * Math.sin(t * 14), rz: 0.3 * Math.sin(t * 12) });
        const spot = t > 55.6; guy(buyer, t, 'store', 1.0, 0.45, { yaw: spot ? -1.2 : 0.3, expr: spot ? 'shock' : 'neutral', mouth: spot ? 0.1 : 0 }); reach(buyer, 1, collarW(butkus).add(V(0.25, 0.35, -0.2)));
        dog(butkus, t, 'store', 0.35, 0.95, { face: spot ? [w.x, w.z] : [3, 2], sit: spot ? 0 : 1, expr: spot ? 'happy' : 'neutral', ears: spot ? -0.3 : 0.4, wag: spot ? 2 : 0.2, look: [0, 0.2], jump: spot ? 0.3 * Math.max(0, Math.sin(t * 12)) : 0, bark: spot && t < 56.2 });
        leash(collarW(butkus), handOf(buyer, 1), 0.06); c.focus = t < 55.5 ? headW(slyJ) : butkus.headPos(); } },
    // his new owner won't give him back: arms crossed, head shaking; Butkus pulls toward you
    back2: { set: 'storeDay', cap: 0.86, cam: cams('store', [mv([-0.05, 1.35, 0.55], { d: 4.9, yaw: 0.12, pitch: 0.03, fov: 46, sy: 0.45 }, [0.6, 1.5, 0.5], { d: 3.2, yaw: -0.1 }, { ease: 'io' })]),
      act(c) { const t = c.t; neon(false);
        guy(buyer, t, 'store', 0.75, 0.5, { yaw: -1.0, expr: 'angry', headYaw: 0.35 * Math.sin(t * 7) * pulse(t, 57.1, 58.1), mouth: t > 57.2 && t < 58.2 ? talkM(t, 0.5) : 0 });
        reach(buyer, -1, front(buyer, 0.3, 0.12, -0.72)); reach(buyer, 1, collarW(butkus).add(V(0.3, 0.35, -0.15)));
        guy(slyJ, t, 'store', -0.55, 0.55, { yaw: 1.05, expr: 'sad', pose: 'open', headRoll: -0.1 });
        dog(butkus, t, 'store', 0.05, 0.95, { yaw: -Math.PI / 2 + 0.3, walk: 0.6, lean: -0.1, expr: 'happy', ears: 0.2, wag: 2.2, look: [0.2, 0.25], mouth: 0.3 * Math.abs(Math.sin(t * 7)) });
        leash(collarW(butkus), handOf(buyer, 1), 0.0); c.focus = headW(buyer); } },
    // and you end up paying fifteen thousand dollars: the money, his eyes, the dog jumps into your arms
    back3: { set: 'storeDay', cap: 0.86, cam: cams('store', [{ t1: 60.25, ...mv([0.1, 1.35, 0.55], { d: 4.8, yaw: 0.1, pitch: 0.04, fov: 46, sy: 0.45 }, [0.1, 1.35, 0.55], { d: 4.5, yaw: 0.0 }), ease: 'io' },
      { t1: 61.24, ...mv([0.1, 1.35, 0.55], { d: 4.5, yaw: 0.0, pitch: 0.04, fov: 46, sy: 0.45 }, [-0.5, 1.05, 0.75], { d: 2.8, yaw: 0.5, pitch: 0.08, sy: 0.45 }), ease: 'io' }]),
      act(c) { const t = c.t, give = sstep(58.75, 59.3, t), wow = t > 59.4, jmp = sstep(60.2, 60.55, t); neon(false);
        guy(buyer, t, 'store', 0.75, 0.5, { yaw: -1.0, expr: wow ? 'shock' : 'angry', mouth: wow ? 0.12 : 0, lean: wow ? -0.15 : 0 });
        guy(slyJ, t, 'store', -0.55, 0.55, { yaw: 1.05, expr: jmp > 0.5 ? 'happy' : 'neutral', mouth: jmp > 0.5 ? 0.6 : 0, kneel: jmp, headPitch: 0.2 * jmp });
        const wq = front(slyJ, 0.45, 0.0, -0.55).lerp(front(buyer, 0.42, 0.0, -0.55), give); place(wadP, wq, slyJ.root.rotation.y, { s: 0.9 });
        const r = rightOf(slyJ.root); if (give < 1) { reach(slyJ, -1, wq.clone().addScaledVector(r, 0.14)); reach(slyJ, 1, wq.clone().addScaledVector(r, -0.14)); }
        if (give > 0.6) { const r2 = rightOf(buyer.root); reach(buyer, -1, wq.clone().addScaledVector(r2, 0.14)); reach(buyer, 1, wq.clone().addScaledVector(r2, -0.14)); } else { reach(buyer, -1, front(buyer, 0.3, 0.12, -0.72)); reach(buyer, 1, front(buyer, 0.3, -0.12, -0.72)); }
        if (wow && t < 60.25) { spr('dollar', headW(buyer).add(V(-0.2, 0.65, 0)), 0.3, { rot: 0.1 }); spr('dollar', headW(buyer).add(V(0.25, 0.6, 0)), 0.24, { rot: -0.2 }); }
        const dx = lerp(0.1, -0.15, jmp), dyy = 0.4 * Math.sin(Math.PI * Math.min(1, jmp)) * (1 - sstep(60.55, 60.7, t));
        dog(butkus, t, 'store', dx, 0.9, { yaw: -Math.PI / 2 + 0.3, walk: jmp > 0 && jmp < 1 ? 1 : 0.4, jump: jmp > 0 && jmp < 1 ? 1 : 0, y: dyy, expr: 'happy', wag: 2.5, ears: -0.2, pant: 1, look: [0, 0.35] });
        if (jmp >= 1) { for (const s of [-1, 1]) reach(slyJ, s, butkus.headPos().add(V(0, -0.15, s * 0.22))); }
        if (t > 60.55) burst('heart', butkus.headPos().add(V(0, 0.3, 0)), t, 60.6, 6, { speed: 0.7, spread: 0.8, size: 0.12, grav: -0.4, life: 0.8, stagger: 0.06 });
        c.focus = t < 60.25 ? headW(buyer) : butkus.headPos(); } },
    // Butkus is in Rocky: a street film set; he walks with you in front of the film camera, the clapper snaps
    dog: { set: 'street', cap: 0.86, cam: cams('street', [{ pos: [-1.6, 1.45, 3.0], to: [-1.2, 1.4, 2.7], look: [1.0, 1.05, -0.5], lookTo: [0.9, 1.1, -0.5], fov: 50, ease: 'io' }]),
      act(c) { const t = c.t, cl = sstep(62.08, 62.15, t), w = walkTo(t, 61.24, 62.76, [3.2, -0.75], [1.5, -0.75]);
        place(scam, W3('street', -6, 0, 1.4), 0); place(dolly, W3('street', -6, 0.15, 1.4), 0.3); scam.position.y = O.street.y;
        guy(slyJ, t, 'street', w.x, w.z, { yaw: -Math.PI / 2 + 0.35, walk: w.moving ? 1 : 0, expr: 'happy', look: [0.3, 0.3] }); reach(slyJ, -1, front(slyJ, 0.25, 0.25, -0.95));
        dog(butkus, t, 'street', w.x - 0.45, w.z + 0.45, { yaw: -Math.PI / 2 + 0.35, walk: w.moving ? 1 : 0, expr: 'happy', wag: 1.5, pant: 0.6, look: [-0.3, 0.2] }); leash(collarW(butkus), handOf(slyJ, -1), 0.12);
        guy(crew[0], t, 'street', 0.3, -0.5, { face: [-1.4, 2.8], expr: t > 62.15 ? 'happy' : 'neutral' }); const q = front(crew[0], 0.42, 0.25, -0.35); place(clapS, q, crew[0].root.rotation.y + Math.PI); clapS.userData.stick.rotation.z = 0.5 * (1 - cl); reach(crew[0], -1, q.clone().add(V(0, -0.05, 0)));
        if (t > 62.15 && t < 62.4) spr('star', q.clone().add(V(0, 0.32, 0)), 0.14, { col: '#ffffff' });
        c.focus = butkus.headPos(); } },
    // he's the boxer's dog: his own chair with his name, and a full bowl this time
    dog2: { set: 'street', cap: 0.86, cam: cams('street', [mv([2.4, 1.2, 1.5], { d: 2.7, yaw: -0.4, pitch: 0.1, fov: 44, sy: 0.42 }, [2.4, 1.2, 1.5], { d: 2.3, yaw: -0.75 })]),
      act(c) { const t = c.t, put = sstep(63.0, 63.45, t);
        dog(butkus, t, 'street', 2.4, 1.48, { y: 0.52, yaw: dogChair.rotation.y, sit: 1, expr: 'happy', wag: 1.2, pant: 0.8, look: [0, 0.1 - 0.5 * sstep(63.5, 63.8, t)], bark: t > 62.9 && t < 63.2 });
        guy(crew[1], t, 'street', 3.3, 2.0, { face: [2.4, 1.5], expr: 'happy', lean: 0.25 * put }); const bq = front(crew[1], 0.45, 0, -0.75).lerp(W3('street', 2.1, 0.02, 1.9), put); place(bowlB, bq, 0); bowlB.visible = true; if (put < 1) { reach(crew[1], -1, bq.clone().add(V(0.1, 0.05, 0))); reach(crew[1], 1, bq.clone().add(V(-0.1, 0.05, 0))); }
        if (t > 63.5) burst('heart', butkus.headPos().add(V(0, 0.3, 0)), t, 63.55, 4, { speed: 0.6, spread: 0.6, size: 0.1, grav: -0.3, life: 0.8, stagger: 0.1 });
        c.focus = butkus.headPos(); } },

    // but the money doesn't stretch further: the cash box in the empty arena; a moth flies out
    poster: { set: 'arenaWork', cap: 0.86, cam: cams('arena', [mv([-3.4, 1.35, -6.0], { d: 2.6, yaw: 0.4, pitch: 0.22, fov: 44, sy: 0.45 }, [-3.4, 1.35, -6.0], { d: 3.2, yaw: 0.25, pitch: 0.16 })]),
      act(c) { const t = c.t, op = sstep(64.6, 64.95, t); emptyArena({ k: 0, scaf: true });
        guy(prodA, t, 'arena', -3.4, -6.0, { yaw: 0.1, expr: op > 0.5 ? 'sad' : 'neutral', headPitch: 0.45, look: [0, 0.7] }); const q = front(prodA, 0.45, 0, -0.8); place(cashP, q, prodA.root.rotation.y); cashP.userData.lid.rotation.x = -1.8 * op; reach(prodA, -1, q.clone().add(V(0.2, 0.05, 0))); reach(prodA, 1, op > 0 ? q.clone().add(V(0, 0.25 * op, -0.05)) : q.clone().add(V(-0.2, 0.05, 0)));
        if (t > 65.0) { const a = t - 65.0; spr('moth', q.clone().add(V(0.25 * a + 0.04 * Math.sin(t * 22), 0.25 + 0.55 * a, 0.3 * a)), 0.14, { rot: 0.4 * Math.sin(t * 30) }); }
        light(W3('arena', -3.4, 2.5, -4.6), '#fff0d0', 1.0, 5); c.focus = q; } },
    // on the poster of the fight they paint the boxer's shorts: up the poster to the painter on the scaffold
    poster2: { set: 'arenaWork', cap: 0.86, cam: cams('arena', [{ t1: 67.35, pos: [-0.6, 1.5, -3.6], to: [-0.8, 2.2, -4.0], look: [-0.9, 2.6, -11], lookTo: [-0.9, 6.0, -11], fov: 52, ease: 'io' },
      { t1: 68.76, pos: [-0.8, 2.2, -4.0], to: [-0.1, 5.1, -7.7], look: [-0.9, 6.0, -11], lookTo: [-1.5, 5.15, -10.8], fov: 52, fovTo: 46, ease: 'io' }]),
      act(c) { const t = c.t, k = sstep(67.3, 68.7, t); emptyArena({ k: Math.round(k * 20) / 20, scaf: true });
        guy(painter, t, 'arena', -1.6, BAN.z + 0.5, { y: 3.94, yaw: Math.PI - 0.6, expr: 'happy', headPitch: 0.1 });
        const bq = W3('arena', lerp(-2.0, -1.05, (Math.sin(t * 6) + 1) / 2), 5.72 - 1.28 * k, BAN.z + 0.1); place(brushP, bq, 0, { rx: -0.6 }); reach(painter, -1, bq.clone().add(V(0, -0.12, 0.15)));
        guy(prodA, t, 'arena', -3.0, -6.4, { face: [-1.6, -11], expr: 'neutral', headPitch: -0.4 }); c.focus = bq; } },
    // with the colours the wrong way round: you, in your trunks, look up at it
    poster3: { set: 'arenaWork', cap: 0.86, cam: cams('arena', [mv([-1.4, 1.55, -8.4], { d: 2.7, yaw: 0.65, pitch: -0.38, fov: 56, sy: 0.64 }, [-1.4, 1.55, -8.4], { d: 2.4, yaw: 0.5, pitch: -0.42 })]),
      act(c) { const t = c.t; emptyArena();
        guy(slyBox, t, 'arena', -1.4, -8.4, { yaw: Math.PI, expr: t > 69.3 ? 'shock' : 'neutral', mouth: 0.1, headPitch: -0.45, headYaw: t > 69.55 ? -1.2 * sstep(69.55, 69.85, t) : 0, headRoll: t > 69.3 ? 0.15 : 0, look: [0, -0.4] });
        reach(slyBox, -1, front(slyBox, 0.25, 0.28, -0.98)); reach(slyBox, 1, front(slyBox, 0.25, -0.28, -0.98));
        spr('q', headW(slyBox).add(V(0.45, 0.6, 0)), 0.3 * sstep(69.4, 69.6, t), { rot: 0.15 }); if (t > 69.5) { spr('cross', W3('arena', -1.32, 5.1, BAN.z + 0.3), 0.9 * sstep(69.5, 69.7, t), { rot: 0.1 }); }
        c.focus = headW(slyBox); } },
    // there's no money to paint it again: the painter shrugs, the producer turns out his pockets
    poster4: { set: 'arenaWork', cap: 0.86, cam: cams('arena', [mv([-1.5, 1.5, -8.75], { d: 4.7, yaw: 0.18, pitch: 0.05, fov: 46, sy: 0.42 }, [-1.5, 1.5, -8.75], { d: 4.2, yaw: 0.05 })]),
      act(c) { const t = c.t, pk = sstep(71.0, 71.3, t); emptyArena({ scaf: true });
        guy(painter, t, 'arena', -0.95, -9.0, { yaw: -1.0, pose: 'shrug', expr: 'sad', headRoll: 0.15 });
        guy(prodA, t, 'arena', -2.05, -8.5, { yaw: 0.9, expr: pk > 0.5 ? 'sad' : 'tired', headYaw: 0.3 * Math.sin(t * 8) * pulse(t, 70.5, 71.0), headPitch: 0.3 * pk, look: [0, 0.5 * pk] });
        for (const s of [-1, 1]) { const q = front(prodA, 0.2 + 0.18 * pk, s * -0.32, -1.0 + 0.08 * pk); reach(prodA, s, q); if (pk > 0) spr('drop', q.clone().add(V(0, -0.02, 0.05)), 0.12 * pk, { col: '#f4f0e8', rot: Math.PI }); }
        if (t > 71.3) { const a = t - 71.3; spr('moth', front(prodA, 0.4, 0.2, -0.9).add(V(0.25 * a, 0.5 * a, 0.2 * a)), 0.13, { rot: 0.4 * Math.sin(t * 30) }); }
        c.focus = headW(prodA); } },
    // so you add a scene: on the edge of the ring, a pencil, a grin
    poster5: { set: 'arenaWork', cap: 0.86, cam: cams('arena', [mv([-2.2, RT + 0.9, 3.15], { d: 2.9, yaw: -0.5, pitch: 0.08, fov: 44, sy: 0.44 }, [-2.2, RT + 0.9, 3.15], { d: 2.4, yaw: -0.1 })]),
      act(c) { const t = c.t, wr = t > 72.9; emptyArena();
        guy(slyBox, t, 'arena', -2.2, 3.25, { yaw: 0.1, y: seatY(slyBox, RT + 0.02), sit: 1, expr: 'smirk', headPitch: wr ? 0.35 : 0.05, look: wr ? [0, 0.6] : [0.4, 0], headYaw: wr ? 0 : 0.3 });
        holdIn(slyBox, scriptP, 1, { f: 0.45, r: 0.05, dy: -0.62, rx: Math.PI / 2 - 0.9, s: 1.1 }); const pq = scriptP.position.clone().add(V(0.05 * Math.sin(t * 20), 0.08, 0.05)); place(pencilP, pq, 0, { rz: 0.5, rx: 0.4 }); reach(slyBox, -1, pq);
        spr('bulb', headW(slyBox).add(V(0.0, 0.75, 0)), 0.3 * sstep(72.6, 72.8, t), { rot: 0.1 * Math.sin(t * 6) }); c.focus = headW(slyBox); } },
    // the boxer complains about the mistake: the scene being shot under the poster
    poster6: { set: 'arenaWork', cap: 0.86, cam: cams('arena', [{ pos: [-0.5, 1.9, -3.45], to: [-0.85, 2.0, -3.7], look: [-1.5, 2.55, -9.0], lookTo: [-1.5, 2.7, -9.0], fov: 50, ease: 'io' }]),
      act(c) { const t = c.t; emptyArena();
        guy(slyBox, t, 'arena', ...SB, { yaw: 0.9, expr: 'angry', mouth: talkM(t, 0.8), talk: 1, pose: t > 74.6 ? 'point' : 'talk', headYaw: t > 74.6 ? 0.6 : 0, headPitch: t > 74.6 ? -0.4 : 0 });
        if (t > 74.6) reach(slyBox, 1, W3('arena', -1.4, 3.4, -9.6));
        guy(promo, t, 'arena', ...PR, { yaw: -0.9, expr: 'neutral' });
        place(scam, W3('arena', -1.6, 0, -5.9), Math.PI + 0.05); guy(director, t, 'arena', 0.7, -6.2, { face: SB, expr: 'happy' }); guy(crew[0], t, 'arena', -2.7, -6.0, { face: SB, expr: 'neutral' });
        c.focus = headW(slyBox); } },
    // and they tell him it doesn't matter: a wave of the hand; you put your face in your glove
    poster7: { set: 'arenaWork', cap: 0.86, cam: cams('arena', [mv([-1.5, 1.55, -8.55], { d: 4.0, yaw: 0.06, pitch: 0.04, fov: 46, sy: 0.42 }, [-1.5, 1.55, -8.55], { d: 3.6, yaw: -0.06 })]),
      act(c) { const t = c.t, dg = t > 76.6; emptyArena();
        guy(promo, t, 'arena', ...PR, { yaw: -0.9, expr: dg ? 'bored' : 'neutral', mouth: t > 75.9 && t < 77.2 ? talkM(t, 0.6) : 0, pose: dg ? 'shrug' : 'talk', talk: 1, headRoll: dg ? 0.15 : 0 });
        guy(slyBox, t, 'arena', ...SB, { yaw: 0.9, expr: dg ? 'tired' : 'shock', mouth: dg ? 0 : 0.1, pose: t > 77.0 ? 'facepalm' : 'idle', headPitch: t > 77.0 ? 0.2 : 0 });
        c.focus = W3('arena', -1.5, 1.55, -8.55); } },

    // 1976: Rocky reaches the cinemas; snow, the queue, the marquee
    premiere: { set: 'cinema', cap: 0.86, cam: cams('cinema', [{ t1: 79.3, pos: [-1.2, 0.6, 4.8], to: [-0.6, 1.4, 6.6], look: [-1.8, 1.0, 0.8], lookTo: [-0.8, 2.4, -0.4], fov: 46, ease: 'io' },
      { t1: 80.68, pos: [-0.6, 1.4, 6.6], to: [0.0, 2.2, 10.2], look: [-0.8, 2.4, -0.4], lookTo: [0, 4.4, -1.7], fov: 46, ease: 'io' }]),
      act(c) { const t = c.t; marqD.draw('m', marqDraw('¡ESTRENO! · 1976')); cinemaLife(t, false); c.focus = t < 79.3 ? W3('cinema', -1.8, 1.5, 0.9) : W3('cinema', 0, 4.4, -1.7); } },
    // and it's the top-grossing film of the year: tickets fly from the booth, the queue cheers (from above)
    premiere2: { set: 'cinema', cap: 0.86, cam: cams('cinema', [mv([-3.4, 1.4, 0.4], { d: 5.2, yaw: 0.55, pitch: 0.5, fov: 46, sy: 0.5 }, [-3.4, 1.4, 0.4], { d: 4.7, yaw: 0.4, pitch: 0.55 })]),
      act(c) { const t = c.t; marqD.draw('m', marqDraw('¡ESTRENO! · 1976')); cinemaLife(t, t > 81.6);
        burst('ticket', W3('cinema', -4.6, 1.5, -0.6), t, 80.75, 30, { speed: 1.5, spread: 1.0, size: 0.18, grav: 1.2, life: 1.4, stagger: 0.05, toward: 0.8 });
        c.focus = W3('cinema', -3.4, 1.4, 0.4); } },
    // it wins the Oscar: the producers lift it on the stage
    oscar: { set: 'oscar', cap: 0.86, cam: cams('oscar', [mv([0, SY + 1.5, 0.3], { d: 5.6, yaw: 0.1, pitch: 0.1, fov: 42, sy: 0.45 }, [0, SY + 1.55, 0.3], { d: 5.0, yaw: 0.04 })]),
      act(c) { const t = c.t, up = sstep(83.3, 83.6, t);
        guy(prodA, t, 'oscar', -0.45, 0.3, { y: SY, yaw: 0.1, expr: 'happy', mouth: 0.5, pose: up > 0.5 ? 'cheer' : 'idle' }); guy(prodB, t, 'oscar', 0.5, 0.3, { y: SY, yaw: -0.1, expr: 'happy', mouth: 0.5, pose: 'cheer' });
        const H = headW(prodA); place(trophyP, H.clone().add(V(-0.3, 0.22 + 0.3 * (1 - up), 0.1)), 0); reach(prodA, -1, trophyP.position.clone()); spr('glow', trophyP.position.clone().add(V(0, 0.25, 0)), 1.2, { col: '#fff0a8', add: true, op: 0.5 * up });
        audience(t, t > 83.5, 2); guy(slyTux, t, 'oscar', -1.0, 4.2, { yaw: Math.PI, y: seatY(slyTux, 0.51), sit: 1, expr: 'happy' });
        if (t > 83.5) rainOf('conf', W3('oscar', 0, SY, 1.0), t, 50, { w: 7, h: 5.5, speed: 1.2, size: 0.12 });
        spr('glow', W3('oscar', 0, SY + 1.4, 0.4), 2.6, { col: '#fff0c8', add: true, op: 0.25 }); light(W3('oscar', 0, SY + 3, 2.5), '#fff0d0', 2.0, 8); c.focus = H; } },
    // for best picture: in the audience you jump up from your seat, cheering
    oscar2: { set: 'oscar', cap: 0.86, cam: cams('oscar', [mv([-1.0, 1.5, 4.2], { d: 2.6, yaw: Math.PI + 0.3, pitch: 0.02, fov: 46, sy: 0.45 }, [-1.0, 1.6, 4.2], { d: 2.3, yaw: Math.PI + 0.15 })]),
      act(c) { const t = c.t, jump = sstep(83.85, 84.1, t);
        audience(t, true, 2); guy(slyTux, t, 'oscar', -1.0, 4.2, { yaw: Math.PI, y: lerp(seatY(slyTux, 0.51), 0.12 * Math.abs(Math.sin(t * 8)), jump), sit: 1 - jump, pose: jump > 0.5 ? 'cheer' : 'idle', expr: 'happy', mouth: 0.6 + 0.2 * Math.sin(t * 12) });
        rainOf('conf', W3('oscar', -1.0, 0, 4.0), t, 50, { w: 5, h: 4.5, speed: 1.2, size: 0.1 });
        light(W3('oscar', -1.0, 3, 2.5), '#fff0d0', 1.6, 8); c.focus = headW(slyTux); } },

    // and Butkus? dawn, the bottom of the steps; he looks at the camera, head on one side
    end: { set: 'steps', cap: 0.86, cam: cams('steps', [mv([0.2, 0.95, 1.6], { d: 2.4, yaw: 0.3, pitch: 0.12, fov: 44, sy: 0.5 }, [0.2, 0.95, 1.6], { d: 2.1, yaw: 0.2 })]),
      act(c) { const t = c.t, turn = sstep(85.35, 85.7, t);
        dog(butkus, t, 'steps', 0.2, 1.6, { yaw: 0.3, sit: 1, expr: 'alert', ears: -0.3, tilt: 0.35 * turn, look: [-0.5 + 0.5 * turn, 0.15], wag: 1 });
        spr('q', butkus.headPos().add(V(0.15, 0.4, 0)), 0.22 * sstep(85.6, 85.8, t), { rot: 0.15 }); c.focus = butkus.headPos(); } },
    // the dog you sold for 40 dollars: the two of you run up the steps (side tracking shot)
    end2: { set: 'steps', cap: 0.86, cam: cams('steps', [{ pos: [5.6, 1.2, 1.5], to: [5.4, 2.6, -4.6], look: [0, 1.0, 0.8], lookTo: [0, 2.3, -5.2], fov: 46, ease: 'lin' }]),
      act(c) { const t = c.t, u = THREE.MathUtils.clamp((t - 86.28) / 2.16, 0, 1), z = lerp(1.2, -5.6, u);
        guy(sly, t, 'steps', -0.45, z, { y: upY(z), yaw: Math.PI, run: 1, expr: 'happy', mouth: 0.4, lean: 0.12 }); dog(butkus, t, 'steps', 0.45, z + 0.2, { y: upY(z + 0.2), yaw: Math.PI, run: 1, speed: 12, expr: 'happy', pant: 1, ears: 0.3 });
        c.focus = headW(sly); } },
    // ended up in two films: from the top, the two of you come up the last steps toward the camera
    end3: { set: 'steps', cap: 0.86, cam: cams('steps', [mv([0, TOPY + 0.6, TOPZ + 1.2], { d: 5.6, yaw: Math.PI + 0.2, pitch: 0.32, fov: 46, sy: 0.6 }, [0, TOPY + 0.9, TOPZ + 0.4], { d: 4.6, yaw: Math.PI + 0.05, pitch: 0.24 })]),
      act(c) { const t = c.t, u = THREE.MathUtils.clamp((t - 88.44) / 2.22, 0, 1), z = lerp(-5.6, TOPZ - 0.5, u);
        guy(sly, t, 'steps', -0.45, z, { y: upY(z), yaw: Math.PI, run: u < 0.92 ? 1 : 0, walk: u < 0.92 ? 0 : 1, expr: 'happy', mouth: 0.4, lean: 0.1 }); dog(butkus, t, 'steps', 0.45, z + 0.2, { y: upY(z + 0.2), yaw: Math.PI, run: u < 0.92 ? 1 : 0, speed: 12, expr: 'happy', pant: 1, ears: 0.3 });
        c.focus = headW(sly); } },
    // and one of them won the Oscar: at the top you kneel and hug him; the camera rises, the city at sunrise behind you
    end4: { set: 'steps', cap: 0.86, cam: cams('steps', [{ t1: 92.0, ...mv([0.0, TOPY + 1.0, TOPZ - 1.0], { d: 3.0, yaw: Math.PI - 0.15, pitch: 0.05, fov: 44, sy: 0.5 }, [0.0, TOPY + 1.0, TOPZ - 1.0], { d: 2.7, yaw: Math.PI - 0.05 }), ease: 'io' },
      { t1: 93.56, ...mv([0.0, TOPY + 1.0, TOPZ - 1.0], { d: 2.7, yaw: Math.PI - 0.05, pitch: 0.05, fov: 44, sy: 0.5 }, [0.0, TOPY + 0.8, TOPZ - 1.0], { d: 6.2, yaw: Math.PI + 0.08, pitch: 0.36, fov: 50, sy: 0.72 }), ease: 'io' }]),
      act(c) { const t = c.t, kn = sstep(90.7, 91.0, t), lk = pulse(t, 91.3, 92.0, 0.1);
        guy(sly, t, 'steps', -0.35, TOPZ - 0.95, { y: TOPY, yaw: Math.PI - 0.6, kneel: kn, expr: 'happy', mouth: 0.4 + 0.2 * lk, headRoll: -0.15 * lk, headYaw: -0.1 });
        dog(butkus, t, 'steps', 0.25, TOPZ - 1.2, { y: TOPY, yaw: Math.PI + 0.35, sit: 1, expr: 'happy', wag: 2, pant: 1 - lk, mouth: 0.4 * lk, look: [0.3 + 0.6 * lk, 0.2], tilt: -0.2 * lk });
        { const r = rightOf(sly.root); for (const s of [-1, 1]) reach(sly, s, butkus.headPos().add(V(0, -0.25, 0)).addScaledVector(r, s * -0.18)); }
        if (lk > 0.2) spr('lick', butkus.headPos().add(V(-0.3, 0.05, -0.15)), 0.12 * lk, { rot: 0.6 });
        if (t > 91.2) burst('heart', headW(sly).add(V(0.2, 0.4, 0)), t, 91.25, 5, { speed: 0.5, spread: 0.6, size: 0.12, grav: -0.3, life: 1.0, stagger: 0.15 });
        c.focus = headW(sly); } },
  };

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { sly, butkus, people },
    frame(t) {
      nSpr = 0; nLight = 0; nRope = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); s.scale.set(1, 1, 1); }
      for (const m of ropeSegs) m.visible = false;
      for (const L of LIGHTS) L.intensity = 0;
      for (const p of props) { p.visible = false; p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      for (const p of people) { p.root.rotation.order = 'XYZ'; p.root.rotation.set(0, p.root.rotation.y, 0); p.torso.rotation.x = 0; }
      bowlP.userData.food.forEach((m) => { m.visible = true; });
      winD.draw('d', winDraw(false)); calD.draw('c1', calDraw(14)); tvD.draw('off', (cx, W, H) => { cx.fillStyle = '#1a1e24'; cx.fillRect(0, 0, W, H); }); neon(true); marqD.draw('m', marqDraw('¡ESTRENO! · 1976'));
      bannerP.visible = false; scaf.visible = false; bowlB.visible = false; backStands.visible = true; arCrowd.forEach((m) => { m.visible = true; }); dogChair.visible = true; bowlA.visible = true; stack.scale.y = 0.15; rigBeam.visible = true; lampS.userData.bulb.visible = true;
      place(scam, W3('street', -0.4, 0, 1.4), yawTo(-0.4, 1.4, 2.0, -0.75)); place(dolly, W3('street', -0.4, 0.15, 1.4), 0.3); clapS.userData.stick.rotation.z = 0;
    },
  };
}
