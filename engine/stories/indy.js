// "El tiro más famoso" (1980-1984). Sets, cast, shots and cards for videos/indy.txt. In the summer of 1980 the shoot of
// Raiders of the Lost Ark in Tunisia was full of people sick with their stomachs; Harrison Ford had dysentery. Spielberg
// escaped it, Ford said, because he only ate tinned food brought from England. The market fight (the hero's whip against
// a swordsman who had trained hard for it; Ford said Spielberg had searched for the best swordsman in the world) was
// planned to take about three days; Ford, ill, proposed to just shoot him, and Spielberg agreed. Audiences roared, and the
// film was the top grosser of 1981. In Temple of Doom (1984) the joke came back: two swordsmen, the hero reaches for the
// gun... and the holster is empty. Told in the second person (you are Ford). Nothing from the films is shown: no music, no
// costume, no poster, no likeness. Generic toon people and their places: a Tunisian market used as a film set, the crew's
// camp in the desert, a cinema in 1981 (inside and out) and a jungle temple at night.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import { Chicken } from '../chicken.js';
import * as F from '../fruita.js';
import * as K from '../kit.js';
import * as WR from '../war.js';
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
const SK = '#f2efe8', HAND = '#f0e2cf', TAN = '#e8c8a8', TAN2 = '#c89a74';
const shirt = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#2a2420', outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', hair: o.hair, mop: o.mop,
  mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: o.flare, blush: o.blush || '#e8a0a0',
  hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket, belt: o.belt });
const hoodie = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: null, glasses: o.glasses, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090', mustache: o.mustache, shortBeard: o.shortBeard });
// a long robe down to the ankles (the market people and the swordsmen)
const robe = (top, top2, o = {}) => shirt(top, top2, { skin: o.skin || TAN, glove: o.glove || TAN, blush: '#c8806a', skirt: o.skirt || top, skirtLen: o.len || 0.56, flare: o.flare || 0.42, ...o, outfit: 'shirt' });
const PAL = {
  // you: a sand-coloured field shirt with two pockets and a belt, a soft bush hat, brown boots (no film costume)
  ford: shirt('#cdb98e', '#ad9a6e', { outfit: 'uniform', mop: '#4a3220', style: 'slouch', hat: '#b0905e', trim: '#5a3a22', belt: '#5a3a22', boot: '#5a3a22', button: '#8a6a3a' }),
  // the director in 1980: a beard, glasses, a baseball cap, a light blue shirt
  spiel: shirt('#9ac0e0', '#7aa0c8', { mop: '#3a2a1e', shortBeard: '#3a2a1e', glasses: '#2a2a2a', style: 'cap', hat: '#2a3a6a', trim: '#1e2a50', button: '#ffffff' }),
  // the swordsman: a big man in a black robe, a black turban with a red band, a short beard
  swd: robe('#26222a', '#1a1820', { mop: '#141010', shortBeard: '#141010', mustache: '#141010', style: 'turban', hat: '#1e1c22', trim: '#c8322a', skirt: '#26222a', len: 0.6, button: '#c8322a' }),
  // the two of 1984: dark red and dark blue, turbans
  swdA: robe('#6a1e22', '#521618', { mop: '#141010', mustache: '#141010', style: 'turban', hat: '#e8d8b8', trim: '#c8a03a', skirt: '#6a1e22', len: 0.6, button: '#c8a03a' }),
  swdB: robe('#1e2a5a', '#162048', { mop: '#141010', shortBeard: '#141010', style: 'turban', hat: '#c8322a', trim: '#e8c040', skirt: '#1e2a5a', len: 0.6, button: '#e8c040' }),
};
// the film crew (1980): caps, sun hats, T-shirts
const CREW = [shirt('#e8a83a', '#c88a24', { mop: '#6a4a2a', style: 'cap', hat: '#2a5aa8', trim: '#1e4a8a' }), hoodie('#f4f0e4', '#d8d0c0', { mop: '#c8903a', style: 'straw', hat: '#e8d090', trim: '#c8322a' }),
  shirt('#c8c0a8', '#a8a088', { mop: '#2a1e14', shortBeard: '#2a1e14', style: 'ranger', hat: '#a8946a', trim: '#5a3a22' }), hoodie('#c84a5a', '#a83a4a', { mop: '#3a2a1e', style: 'cap', hat: '#1a1a1e', trim: '#111' }),
  shirt('#7ab0c8', '#5a90a8', { bob: '#c8903a', skirt: '#4a5a7a', glasses: '#2a2a2a' }), hoodie('#6a9a3a', '#548030', { mop: '#2a2420', mustache: '#2a2420', style: 'cap', hat: '#f4f0e4', trim: '#c8322a' })];
// the market people: robes and long shirts in earth colours, a fez, a turban, a headscarf
const MKT = [robe('#e8dcc0', '#c8bca0', { mop: '#1a1410', style: 'fez', hat: '#b8222a', trim: '#1a1a1a' }), robe('#8a5a3a', '#6a4428', { mop: '#1a1410', mustache: '#1a1410', style: 'turban', hat: '#f4ecd8', trim: '#c8a03a' }),
  robe('#4a6a8a', '#3a5470', { bob: '#1a1410', style: 'scarf', hat: '#c8783a', trim: '#a85a2a' }), robe('#c8a06a', '#a8804a', { mop: '#2a1e14', beard: '#d8d0c8', style: 'turban', hat: '#ffffff', trim: '#4a6a8a' }),
  robe('#a83a2a', '#8a2e22', { bob: '#1a1410', style: 'scarf', hat: '#2a5a7a', trim: '#1e4460' }), robe('#5a7a4a', '#46603a', { mop: '#1a1410', mustache: '#1a1410', style: 'fez', hat: '#9a1e22', trim: '#1a1a1a' }),
  robe('#f4f0e4', '#d8d0c0', { mop: '#3a2a1e', shortBeard: '#3a2a1e' }), robe('#6a4a7a', '#523a60', { bob: '#1a1410', style: 'scarf', hat: '#e8b83a', trim: '#c8902a' }),
  robe('#c87a3a', '#a8602a', { mop: '#1a1410', style: 'turban', hat: '#3a5a8a', trim: '#f4ecd8' }), robe('#b8b0a0', '#98907e', { mop: '#c8c8c8', beard: '#e8e4dc', style: 'fez', hat: '#b8222a', trim: '#1a1a1a' }),
  robe('#3a6a6a', '#2a5454', { bob: '#1a1410', style: 'scarf', hat: '#c8322a', trim: '#a8222a' }), robe('#d8b87a', '#b8985a', { mop: '#2a1e14', mustache: '#2a1e14' })];
// the public in 1981
const PUB = [shirt('#c8622a', '#a84e22', { bob: '#3a2a1a', skirt: true }), hoodie('#4a8a7a', '#38706a', { mop: '#c8903a' }), shirt('#d8a83a', '#b88a2a', { mop: '#2a1e14', mustache: '#2a1e14' }),
  shirt('#7a5ab8', '#5e4498', { bob: '#c8903a', skirt: true }), shirt('#a8582a', '#8a4622', { mop: '#6a4a2a', glasses: '#2a2a2a' }), hoodie('#6a9a3a', '#548030', { bob: '#2a2420' }),
  shirt('#c8b898', '#a89a7a', { mop: '#8a5a2a', mustache: '#8a5a2a' }), shirt('#d86a8a', '#b8506e', { bob: '#e8c070', skirt: true }),
  hoodie('#3a5a7a', '#2a4660', { mop: '#2a2420' }), hoodie('#c8883a', '#a86e2a', { bob: '#6a3a1a' }), shirt('#7ab0c8', '#5a90a8', { mop: '#c8903a', glasses: '#2a2a2a' }),
  shirt('#a83a3a', '#8a2e2e', { bob: '#2a1e14', skirt: true }), hoodie('#6a5ab8', '#52449a', { mop: '#3a2a1e' }), shirt('#5aa87a', '#448a62', { bob: '#c8a060', skirt: true })];
const GREEN = new THREE.Color('#a8d07a');

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.red { background: #ff5a4a; color: #fff; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 92px; -webkit-text-stroke-width: 17px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 56px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 112px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 14px; font-size: 74px; color: #ffd43b; letter-spacing: -1px; -webkit-text-stroke-width: 15px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 200px/0.85 'Inter Display'; color: #fff; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big b.gold { color: #ffd43b; font-size: 150px; letter-spacing: -4px; -webkit-text-stroke-width: 22px; }
.sc.big small { display: inline-block; font: 900 60px/1.05 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
.sc.big small.red { background: #ff5a4a; color: #fff; }
`;
const CARDS = {
  hook: { html: `<i class="red">INDIANA JONES</i><b class="sm">LA ESCENA<br>MÁS FAMOSA</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slam', rot: -4, hold: true, dur: 2.7 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">HARRISON FORD<b>«EL TIRO MÁS FAMOSO»</b></div>`, cls: 'title', style: 'left:0; top:96px; width:1080px', anim: 'pop', delay: 0.05 },
  days: { html: `<b>3 DÍAS</b><small>PARA UNA SOLA PELEA</small>`, cls: 'big', style: 'left:0; top:100px; width:1080px', anim: 'slam', rot: -3 },
  take: { html: `<b class="gold">¡ACCIÓN!</b>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: -5 },
  record: { html: `<b class="gold">¡ÉXITO!</b><small>LA MÁS TAQUILLERA<br>DE 1981</small>`, cls: 'big', style: 'left:0; top:100px; width:1080px', anim: 'slam', rot: -3 },
  temple: { html: `<i class="red">1984</i><b class="sm">EL TEMPLO<br>MALDITO</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slide', rot: 0, hold: true, dur: 2.1 },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function stroked(c, s, x, y, size, col, sw = 10, font = FONT) { c.font = `900 ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
const PAPER = '#fbf8ec', BLUE = '#2a6ab8', WHITE = '#f4f0e6';
// a whitewashed wall: stains, a tiled band, an arched blue door, small windows with blue grilles
const facadeDraw = (seed, door = BLUE) => (c, W, H) => { c.fillStyle = WHITE; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { const g = c.createRadialGradient(hash(i, seed) * W, H * (0.6 + 0.4 * hash(i, seed + 1)), 4, hash(i, seed) * W, H * (0.6 + 0.4 * hash(i, seed + 1)), 20 + 40 * hash(i, seed + 2)); g.addColorStop(0, 'rgba(190,160,110,0.35)'); g.addColorStop(1, 'rgba(190,160,110,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  c.fillStyle = 'rgba(200,170,120,0.45)'; c.fillRect(0, H * 0.93, W, H * 0.07);
  const dx = W * (0.3 + 0.4 * hash(seed, 3)), dw = W * 0.2, dh = H * 0.42;
  c.fillStyle = '#e8c878'; c.beginPath(); c.moveTo(dx - dw / 2 - 8, H); c.lineTo(dx - dw / 2 - 8, H - dh); c.arc(dx, H - dh, dw / 2 + 8, Math.PI, 0); c.lineTo(dx + dw / 2 + 8, H); c.fill();
  c.fillStyle = door; c.beginPath(); c.moveTo(dx - dw / 2, H); c.lineTo(dx - dw / 2, H - dh); c.arc(dx, H - dh, dw / 2, Math.PI, 0); c.lineTo(dx + dw / 2, H); c.fill();
  c.fillStyle = '#1a2a4a'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(dx - dw * 0.3 + (i % 3) * dw * 0.3, H - dh * 0.9 + Math.floor(i / 3) * dh * 0.25, 3, 0, 7); c.fill(); }
  for (let k = 0; k < 2; k++) { const wx = k ? (dx < W / 2 ? W * 0.78 : W * 0.2) : (dx < W / 2 ? W * 0.6 : W * 0.12), wy = H * 0.22 + hash(seed, 5 + k) * H * 0.1;
    c.fillStyle = '#1a1e28'; c.fillRect(wx - 16, wy, 32, 44); c.strokeStyle = door; c.lineWidth = 4; for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(wx - 16 + j * 10.6, wy); c.lineTo(wx - 16 + j * 10.6, wy + 44); c.stroke(); }
    c.fillStyle = door; c.fillRect(wx - 30, wy - 2, 12, 48); c.fillRect(wx + 18, wy - 2, 12, 48); }
  c.fillStyle = '#3a8a8a'; c.fillRect(0, H * 0.06, W, 8); c.fillStyle = '#e8c040'; for (let x = 0; x < W; x += 16) c.fillRect(x + 4, H * 0.06 + 2, 6, 4); };
const awningDraw = (a, b) => (c, W, H) => { const n = 8; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect((i / n) * W, 0, W / n + 1, H); } c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, H - 10, W, 10); };
// a kilim: bands, diamonds and a fringe
const rugDraw = (seed) => (c, W, H) => { const cols = [['#a82a2a', '#e8b83a', '#2a3a6a', '#f4ecd8'], ['#2a4a7a', '#c8322a', '#e8d8b0', '#1a1a1a'], ['#c86a2a', '#3a6a5a', '#f4ecd8', '#5a1e1e']][seed % 3];
  c.fillStyle = cols[0]; c.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { c.fillStyle = cols[1 + (i % 3)]; c.fillRect(0, H * (0.08 + i * 0.16), W, H * 0.03); }
  for (let i = 0; i < 3; i++) { const y = H * (0.2 + i * 0.3); c.fillStyle = cols[1 + ((i + seed) % 3)]; c.beginPath(); c.moveTo(W / 2, y - H * 0.1); c.lineTo(W * 0.8, y); c.lineTo(W / 2, y + H * 0.1); c.lineTo(W * 0.2, y); c.closePath(); c.fill(); c.fillStyle = cols[0]; c.beginPath(); c.moveTo(W / 2, y - H * 0.04); c.lineTo(W * 0.62, y); c.lineTo(W / 2, y + H * 0.04); c.lineTo(W * 0.38, y); c.closePath(); c.fill(); }
  c.strokeStyle = cols[3]; c.lineWidth = 3; for (let x = 4; x < W; x += 8) { c.beginPath(); c.moveTo(x, H - 8); c.lineTo(x, H); c.stroke(); } };
const clapDraw = (l1, l2, l3) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 20); c.beginPath(); c.moveTo(10, H * 0.42); c.lineTo(W - 10, H * 0.42); c.moveTo(W / 2, H * 0.42); c.lineTo(W / 2, H - 10); c.stroke();
  letter(c, l1, W / 2, H * 0.24, H * 0.15, '#ffffff', MONO, 700); letter(c, l2, W * 0.27, H * 0.7, H * 0.13, '#ffffff', MONO, 700); letter(c, l3, W * 0.73, H * 0.7, H * 0.13, '#ffffff', MONO, 700); };
const chairDraw = (s) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); letter(c, s, W / 2, H / 2 + 3, H * 0.46, '#ffffff'); };
// the trailer door: a star and a name
const starDraw = (c, W, H) => { c.fillStyle = '#e8e4da'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8a8478'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6);
  c.fillStyle = '#e8b830'; c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 20 : 48; c.lineTo(W / 2 + Math.cos(a) * r, H * 0.3 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
  letter(c, 'H. FORD', W / 2, H * 0.62, 30, '#1a1a1a'); c.fillStyle = '#b8b0a0'; c.fillRect(W * 0.78, H * 0.72, 14, 8); };
// a cabin door with a crescent moon cut out
const loDoorDraw = (col) => (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 4; for (let x = 20; x < W; x += 26) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(W / 2, H * 0.2, 18, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(W / 2 + 8, H * 0.2 - 5, 16, 0, 7); c.fill(); };
// the Union flag on a crate end
const ukDraw = (c, W, H) => { c.fillStyle = '#b8945a'; c.fillRect(0, 0, W, H); const x0 = W * 0.12, y0 = H * 0.16, w = W * 0.76, h = H * 0.5;
  c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.fillStyle = '#1e3a8a'; c.fillRect(x0, y0, w, h);
  c.strokeStyle = '#ffffff'; c.lineWidth = h * 0.2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + w, y0 + h); c.moveTo(x0 + w, y0); c.lineTo(x0, y0 + h); c.stroke();
  c.strokeStyle = '#c8222a'; c.lineWidth = h * 0.07; c.stroke(); c.fillStyle = '#ffffff'; c.fillRect(x0 + w / 2 - h * 0.17, y0, h * 0.34, h); c.fillRect(x0, y0 + h * 0.33, w, h * 0.34);
  c.fillStyle = '#c8222a'; c.fillRect(x0 + w / 2 - h * 0.1, y0, h * 0.2, h); c.fillRect(x0, y0 + h * 0.4, w, h * 0.2); c.restore();
  letter(c, 'ENGLAND', W / 2, H * 0.82, H * 0.13, '#3a2a1a', MONO, 700); };
const canDraw = (i) => (c, W, H) => { const cols = [['#c8322a', '#ffd43b', 'BEANS'], ['#2a6ab8', '#ffffff', 'SOUP'], ['#3a8a4a', '#ffffff', 'PEAS'], ['#e8a83a', '#1a1a1a', 'SPAGHETTI']][i % 4];
  c.fillStyle = cols[0]; c.fillRect(0, 0, W, H); c.fillStyle = cols[1]; c.fillRect(0, H * 0.18, W, 6); c.fillRect(0, H * 0.78, W, 6); letter(c, cols[2], W * 0.25, H * 0.5, H * 0.26, cols[1]); letter(c, cols[2], W * 0.75, H * 0.5, H * 0.26, cols[1]); };
// the storyboard: three columns (day 1, 2, 3), three frames each of the whip against the sword
const boardDraw = (c, W, H) => { c.fillStyle = '#f8f4e8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a2a'; c.lineWidth = 5; c.strokeRect(4, 4, W - 8, H - 8);
  const cw = W / 3; for (let k = 0; k < 3; k++) { c.fillStyle = ['#ffd43b', '#ff9a5a', '#ff5a4a'][k]; c.fillRect(k * cw + 14, 12, cw - 28, 50); c.strokeRect(k * cw + 14, 12, cw - 28, 50); letter(c, `DÍA ${k + 1}`, k * cw + cw / 2, 39, 34, '#111');
    for (let f = 0; f < 3; f++) { const x = k * cw + 16, y = 76 + f * ((H - 90) / 3), w = cw - 32, h = (H - 90) / 3 - 12; c.fillStyle = '#ffffff'; c.fillRect(x, y, w, h); c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.strokeRect(x, y, w, h);
      const s = k * 3 + f, ax = x + w * 0.28, bx = x + w * 0.72, gy = y + h * 0.82; c.lineWidth = 4; c.strokeStyle = '#2a2a2a';
      for (const [px, flip] of [[ax, 1], [bx, -1]]) { c.beginPath(); c.arc(px, gy - h * 0.55, h * 0.1, 0, 7); c.stroke(); c.beginPath(); c.moveTo(px, gy - h * 0.45); c.lineTo(px, gy - h * 0.18); c.lineTo(px - 10, gy); c.moveTo(px, gy - h * 0.18); c.lineTo(px + 10, gy); c.moveTo(px, gy - h * 0.38); c.lineTo(px + flip * 22, gy - h * (0.4 + 0.15 * hash(s, flip + 3))); c.stroke(); }
      c.strokeStyle = '#8a5a2a'; c.beginPath(); c.moveTo(ax + 22, gy - h * 0.45); c.quadraticCurveTo((ax + bx) / 2, gy - h * (0.9 - 0.3 * hash(s, 7)), bx - 26, gy - h * 0.5); c.stroke();
      c.strokeStyle = '#6a7a8a'; c.lineWidth = 5; c.beginPath(); c.moveTo(bx - 22, gy - h * 0.48); c.lineTo(bx - 22 - 18 * Math.cos(s), gy - h * 0.48 - 26 * Math.abs(Math.sin(s + 1))); c.stroke(); } } };
// the cinema screen in 1981: our own drawing of the joke (a swordsman, a man with a gun, PUM)
const screenDraw = (k) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f8d890'); g.addColorStop(1, '#e8a860'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#f4ecd8'; for (let i = 0; i < 5; i++) c.fillRect(i * W / 5 + 10, H * 0.25, W / 5 - 20, H * 0.5); c.fillStyle = '#c8a070'; c.fillRect(0, H * 0.75, W, H * 0.25);
  c.fillStyle = '#1a1414'; const sx = W * 0.68, gy = H * 0.86; c.save(); c.translate(sx, gy); c.rotate(-k * 1.3); c.beginPath(); c.arc(0, -H * 0.52, H * 0.07, 0, 7); c.fill(); c.fillRect(-H * 0.07, -H * 0.45, H * 0.14, H * 0.45);
  c.strokeStyle = '#6a7080'; c.lineWidth = 8; c.beginPath(); c.moveTo(H * 0.05, -H * 0.35); c.quadraticCurveTo(H * 0.2, -H * 0.55, H * 0.12, -H * 0.72); c.stroke(); c.restore();
  const hx = W * 0.22; c.fillStyle = '#1a1414'; c.beginPath(); c.arc(hx, gy - H * 0.52, H * 0.065, 0, 7); c.fill(); c.fillRect(hx - H * 0.12, gy - H * 0.6, H * 0.24, H * 0.04); c.fillRect(hx - H * 0.065, gy - H * 0.45, H * 0.13, H * 0.45); c.fillRect(hx, gy - H * 0.4, H * 0.2, H * 0.04);
  if (k > 0) { c.fillStyle = '#fff4a8'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 26 : 60; c.lineTo(hx + H * 0.25 + Math.cos(a) * r, gy - H * 0.38 + Math.sin(a) * r); } c.fill(); stroked(c, '¡PUM!', W * 0.45, H * 0.2, 70, '#ff5a4a', 12); } };
const marqDraw = (c, W, H) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, W, H); letter(c, 'EN BUSCA DEL', W / 2, H * 0.22, 96, '#1a1a1a'); letter(c, 'ARCA PERDIDA', W / 2, H * 0.52, 120, '#1a1a1a'); letter(c, '¡ESTRENO! · 1981', W / 2, H * 0.84, 66, '#c8322a'); };
const posterDraw = (seed) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, ['#3a1a4a', '#0a2a3a'][seed % 2]); g.addColorStop(1, ['#e8783a', '#e8b83a'][seed % 2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff0c0'; c.beginPath(); c.arc(W * 0.5, H * 0.55, W * 0.24, 0, 7); c.fill(); c.fillStyle = '#1a1014'; c.beginPath(); c.moveTo(0, H * 0.78); c.lineTo(W * 0.3, H * 0.5); c.lineTo(W * 0.55, H * 0.78); c.lineTo(W * 0.75, H * 0.6); c.lineTo(W, H * 0.78); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = '#ffffff'; c.fillRect(W * 0.12, H * 0.86, W * 0.76, H * 0.04); c.fillRect(W * 0.22, H * 0.92, W * 0.56, H * 0.03); };
// carved temple stone: blocks, glyph bands and a grim face
const carveDraw = (seed, face = false) => (c, W, H) => { c.fillStyle = '#8a8670'; c.fillRect(0, 0, W, H); for (let i = 0; i < 200; i++) { c.fillStyle = hash(i, seed) > 0.5 ? 'rgba(255,255,230,0.08)' : 'rgba(30,40,20,0.12)'; c.fillRect(hash(i, seed + 1) * W, hash(i, seed + 2) * H, 6 + hash(i, seed + 3) * 20, 3); }
  c.strokeStyle = 'rgba(40,40,30,0.55)'; c.lineWidth = 3; for (let y = 0; y < H; y += H / 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / (H / 6)) % 2 ? W / 6 : 0; x < W; x += W / 3) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + H / 6); c.stroke(); } }
  c.fillStyle = 'rgba(40,40,30,0.4)'; for (let i = 0; i < 10; i++) { const x = (i + 0.5) * W / 10; c.beginPath(); c.arc(x, H * 0.08, 7, 0, 7); c.fill(); c.fillRect(x - 3, H * 0.92, 6, 14); }
  if (face) { c.fillStyle = 'rgba(30,30,20,0.55)'; c.beginPath(); c.ellipse(W * 0.32, H * 0.38, W * 0.09, H * 0.05, 0.2, 0, 7); c.fill(); c.beginPath(); c.ellipse(W * 0.68, H * 0.38, W * 0.09, H * 0.05, -0.2, 0, 7); c.fill();
    c.fillRect(W * 0.46, H * 0.42, W * 0.08, H * 0.16); c.beginPath(); c.moveTo(W * 0.28, H * 0.7); c.quadraticCurveTo(W * 0.5, H * 0.62, W * 0.72, H * 0.7); c.lineTo(W * 0.66, H * 0.78); c.quadraticCurveTo(W * 0.5, H * 0.72, W * 0.34, H * 0.78); c.fill();
    c.fillStyle = 'rgba(255,200,80,0.8)'; for (const s of [-1, 1]) { c.beginPath(); c.arc(W * (0.5 + s * 0.18), H * 0.38, 7, 0, 7); c.fill(); } } };

// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'q') txt('?', '#fff');
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'note') txt('♪', '#fff', 104);
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'bulb') { c.fillStyle = '#ffe04a'; c.beginPath(); c.arc(64, 52, 36, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#b8b8c0'; c.fillRect(46, 84, 36, 24); c.strokeRect(46, 84, 36, 24); c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(56, 46, 14, 3.4, 4.6); c.stroke(); }
    else if (kind === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'spark') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 12 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'smoke') { c.fillStyle = 'rgba(236,236,242,0.8)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 16, 0, 7); c.fill(); } }
    else if (kind === 'impact') { c.fillStyle = '#fff4a8'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 26 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'flash') { c.fillStyle = '#ffb030'; c.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = i % 2 ? 24 : 62; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.fillStyle = '#fff8d0'; c.beginPath(); c.arc(64, 64, 22, 0, 7); c.fill(); }
    else if (kind === 'swirl') { c.strokeStyle = '#3a8a2a'; c.lineWidth = 12; c.beginPath(); for (let a = 0; a < 15; a += 0.2) { const r = 4 + a * 3.6; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.stroke(); c.strokeStyle = '#9ae86a'; c.lineWidth = 5; c.stroke(); }
    else if (kind === 'pum') { c.fillStyle = '#fff4a8'; c.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = i % 2 ? 40 : 62; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff4a3a'; c.font = '900 40px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeText('PUM', 64, 66); c.fillText('PUM', 64, 66); }
    else if (kind === 'zas') { c.fillStyle = '#ffffff'; c.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = i % 2 ? 34 : 62; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e8a020'; c.font = '900 38px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeText('¡ZAS!', 64, 66); c.fillText('¡ZAS!', 64, 66); }
    else if (kind === 'pop') { c.fillStyle = '#fffaf0'; for (const [x, y, r] of [[52, 58, 22], [76, 54, 20], [64, 78, 22], [60, 44, 16]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = 4; c.stroke(); } c.fillStyle = '#f0c040'; c.beginPath(); c.arc(64, 64, 8, 0, 7); c.fill(); }
    else if (kind === 'leaf') { c.fillStyle = '#4a8a3a'; c.beginPath(); c.moveTo(64, 10); c.quadraticCurveTo(116, 64, 64, 118); c.quadraticCurveTo(12, 64, 64, 10); c.fill(); c.lineWidth = 5; c.stroke(); c.strokeStyle = '#2a5a22'; c.beginPath(); c.moveTo(64, 14); c.lineTo(64, 114); c.stroke(); }
    else if (kind === 'fly') { c.fillStyle = 'rgba(220,235,255,0.8)'; c.lineWidth = 4; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(64 + s * 22, 46, 20, 12, s * 0.5, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#1a1a1a'; c.beginPath(); c.ellipse(64, 70, 16, 22, 0, 0, 7); c.fill(); }
    else if (kind === 'heat') { c.strokeStyle = 'rgba(255,200,120,0.85)'; c.lineWidth = 7; for (let k = 0; k < 3; k++) { c.beginPath(); for (let y = 110; y > 14; y -= 4) c.lineTo(34 + k * 30 + Math.sin(y * 0.12 + k) * 8, y); c.stroke(); } }
    else if (kind === 'moth') { c.fillStyle = '#b8ac98'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(64 + s * 26, 56, 26, 18, s * 0.5, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(64 + s * 18, 80, 16, 12, -s * 0.4, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#6a5a4a'; c.beginPath(); c.ellipse(64, 66, 7, 24, 0, 0, 7); c.fill(); c.stroke(); }
    else if (kind === 'flame') { const g = c.createRadialGradient(64, 84, 4, 64, 70, 56); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.4, 'rgba(255,170,40,0.95)'); g.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(64, 6); c.quadraticCurveTo(110, 80, 64, 120); c.quadraticCurveTo(18, 80, 64, 6); c.fill(); }
    else if (kind === 'check') { c.fillStyle = '#3ac85a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(38, 66); c.lineTo(56, 84); c.lineTo(92, 44); c.stroke(); }
    else if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
  });
}

// ---------------------------------------------------------------- props
function filmCamera() {
  const g = new THREE.Group(), head = new THREE.Group(); head.position.y = 1.35; g.add(head); g.userData.head = head;
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3, l = cylM(0.025, 0.02, 1.45, '#3a3a3e', Math.sin(a) * 0.3, 0.68, Math.cos(a) * 0.3, 0.004); l.rotation.set(Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22); g.add(l); }
  head.add(box(0.26, 0.3, 0.5, '#2a2a30', 0, 0.12, 0, 0.008));
  const lens = cylM(0.08, 0.07, 0.22, '#1a1a1e', 0, 0.12, 0.34, 0.006); lens.rotation.x = Math.PI / 2; head.add(lens);
  head.add(box(0.26, 0.22, 0.04, '#1a1a1e', 0, 0.14, 0.47, 0.004));
  for (const z of [-0.12, 0.14]) { const r = cylM(0.17, 0.17, 0.06, '#3a3a40', 0, 0.42 + (z > 0 ? 0 : 0.02), z, 0.006); r.rotation.z = Math.PI / 2; head.add(r); }
  return g;
}
function directorChair(t) {
  const g = new THREE.Group(), wd = '#8a5a34';
  for (const s of [-1, 1]) { for (const r of [-1, 1]) { const l = box(0.04, 0.62, 0.04, wd, s * 0.25, 0.3, 0, 0.004); l.rotation.x = r * 0.55; g.add(l); } g.add(box(0.04, 0.5, 0.04, wd, s * 0.25, 0.8, -0.2, 0.004)); g.add(box(0.06, 0.04, 0.42, wd, s * 0.25, 0.68, -0.02, 0.004)); }
  g.add(box(0.5, 0.03, 0.38, '#1a1a1a', 0, 0.52, 0, 0.004));
  g.add(box(0.52, 0.18, 0.03, toonMat('#ffffff', { map: t }), 0, 0.92, -0.2, 0.004));
  return g;
}
function clapper(t) { const g = new THREE.Group(); g.add(box(0.32, 0.24, 0.015, toonMat('#ffffff', { map: t }), 0, 0.12, 0, 0.004)); const stick = new THREE.Group(); stick.position.set(-0.16, 0.25, 0); g.add(stick); stick.add(box(0.32, 0.045, 0.016, '#f4f0e8', 0.16, 0.022, 0, 0.004)); for (let i = 0; i < 4; i++) stick.add(box(0.035, 0.046, 0.017, '#1a1a1a', 0.04 + i * 0.08, 0.022, 0, 0)); g.userData.stick = stick; return g; }
// a curved sword. Built along +y from the hilt, then tipped so that in a hand it points forward and up along the forearm
function scimitar() {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner); inner.rotation.x = 2.07; inner.scale.setScalar(1.1);
  const sh = new THREE.Shape(); sh.moveTo(-0.04, 0.02); sh.lineTo(0.035, 0.02); sh.quadraticCurveTo(0.08, 0.4, 0.16, 0.66); sh.quadraticCurveTo(0.21, 0.78, 0.064, 0.86); sh.quadraticCurveTo(0.096, 0.7, -0.016, 0.5); sh.quadraticCurveTo(-0.048, 0.3, -0.04, 0.02);
  const bl = outline(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }), toonMat('#dfe4ec')), 0.006); bl.position.z = -0.006; inner.add(bl);
  const edge = mesh(new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(0.02, 0.06); s.quadraticCurveTo(0.064, 0.4, 0.136, 0.64); s.lineTo(0.12, 0.645); s.quadraticCurveTo(0.048, 0.4, 0.006, 0.06); return s; })(), { depth: 0.014, bevelEnabled: false }), glowMat('#ffffff')); edge.position.z = -0.007; inner.add(edge);
  inner.add(box(0.2, 0.03, 0.04, '#c8a03a', 0, 0.01, 0, 0.004)); inner.add(cylM(0.018, 0.02, 0.15, '#3a1e14', 0, -0.07, 0, 0.004)); inner.add(ball(0.026, '#c8a03a', 0, -0.15, 0, 0.003));
  g.userData.inner = inner; return g;
}
// a revolver for a hand grip: barrel along the forearm (-y), the butt down (-z), the sights up (+z)
function revolver() { const g = new THREE.Group(), m = '#3a3a42';
  const br = cylM(0.016, 0.016, 0.2, m, 0, -0.14, 0.05, 0.004); g.add(br); g.add(cylM(0.035, 0.035, 0.06, '#4a4a54', 0, -0.05, 0.045, 0.004)); g.add(box(0.03, 0.08, 0.05, m, 0, -0.02, 0.04, 0.003));
  const butt = box(0.035, 0.05, 0.11, '#6a4228', 0, 0.01, -0.02, 0.004); butt.rotation.x = -0.35; g.add(butt); g.add(box(0.008, 0.012, 0.012, m, 0, -0.235, 0.07, 0)); return g; }
// the holster on the belt (right hip) with the gun butt sticking out; and the coiled whip on the left hip
function holster() { const g = new THREE.Group(); const h = rbox(0.1, 0.22, 0.07, 0.025, '#6a3e22', 0, -0.06, 0, 0.006); h.rotation.z = 0.12; g.add(h); g.add(box(0.12, 0.05, 0.08, '#5a3420', 0, 0.06, 0, 0.004));
  const gun = new THREE.Group(); gun.add(box(0.036, 0.1, 0.05, '#6a4228', 0, 0.12, 0.0, 0.004)); gun.children[0].rotation.x = 0.4; gun.add(cylM(0.03, 0.03, 0.04, '#3a3a42', 0, 0.06, 0.02, 0.003)); g.add(gun); g.userData.gun = gun; return g; }
function coil() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const t = mesh(new THREE.TorusGeometry(0.1 - i * 0.008, 0.012, 6, 20), toonMat('#4a2c18')); t.position.z = i * 0.012; g.add(i ? t : outline(t, 0.004)); } g.add(cylM(0.016, 0.016, 0.16, '#3a2214', 0.05, -0.08, 0.03, 0.003)); return g; }
function whipHandle() { const g = new THREE.Group(); g.add(cylM(0.018, 0.016, 0.2, '#3a2214', 0, -0.06, 0, 0.004)); g.add(ball(0.022, '#2a160c', 0, 0.04, 0, 0.003)); return g; }
function tin(i) { const g = new THREE.Group(); const m = [toonMat('#ffffff', { map: tex(128, 48, canDraw(i)) }), toonMat('#c8ccd4'), toonMat('#c8ccd4')]; const c = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.11, 18), m); g.add(outline(c, 0.004)); g.userData.lid = cylM(0.045, 0.045, 0.004, '#d8dce4', 0, 0.057, 0, 0.002); g.add(g.userData.lid); return g; }
function fork() { const g = new THREE.Group(); g.add(box(0.012, 0.13, 0.006, '#c8ccd4', 0, 0, 0, 0.002)); for (let i = 0; i < 3; i++) g.add(box(0.004, 0.04, 0.005, '#c8ccd4', -0.008 + i * 0.008, 0.08, 0, 0)); return g; }
function makeCar({ paint = '#7a1e26' } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const P = toonMat(paint), glass = toonMat('#2a3a4a', { transparent: true, opacity: 0.45, depthWrite: false });
  const L = 4.8, Wd = 1.76, zf = 0.75, zb = -1.25, yb = 0.94, yt = 1.7;
  body.add(box(Wd, 0.6, L, P, 0, 0.64, 0, 0.016)); body.add(box(Wd, 0.1, 1.0, P, 0, 0.95, -1.9, 0.01));
  body.add(box(Wd - 0.14, 0.07, zf - zb - 0.1, toonMat('#efe8d8'), 0, yt, (zf + zb) / 2 - 0.05, 0.012));
  for (const s of [-1, 1]) { for (const z of [zb + 0.04, -0.55, zf - 0.32]) body.add(box(0.07, yt - yb, 0.09, P, s * (Wd / 2 - 0.08), (yb + yt) / 2, z, 0.006));
    const side = mesh(new THREE.PlaneGeometry(zf - zb - 0.4, yt - yb - 0.06), glass, { cast: false }); side.rotation.y = s * Math.PI / 2; side.position.set(s * (Wd / 2 - 0.075), (yb + yt) / 2, (zf + zb) / 2 - 0.15); body.add(side);
    body.add(box(0.05, 0.05, L - 0.3, '#d8d8d4', s * (Wd / 2 + 0.01), 0.72, 0, 0.003)); }
  const ws = mesh(new THREE.PlaneGeometry(Wd - 0.2, (yt - yb) / Math.cos(0.55)), glass, { cast: false }); ws.position.set(0, (yb + yt) / 2, zf + 0.12); ws.rotation.x = -0.55; body.add(ws);
  for (const s of [-1, 1]) { const hl = mesh(new THREE.CircleGeometry(0.13, 16), glowMat('#fff4d0'), { cast: false }); hl.position.set(s * 0.62, 0.72, L / 2 + 0.012); body.add(hl); }
  for (const [x, z] of [[-1, 1.5], [1, 1.5], [-1, -1.5], [1, -1.5]]) { const tyre = cylM(0.33, 0.33, 0.22, '#1a1a1e', x * 0.8, 0.33, z, 0.008); tyre.rotation.z = Math.PI / 2; g.add(tyre); }
  return g;
}
// a market stall: a table under a striped awning, cones of spice, baskets, jars, a hanging rug
function stall(seed, a, b) {
  const g = new THREE.Group();
  g.add(box(2.2, 0.08, 0.9, '#8a5a34', 0, 0.8, 0, 0.008)); for (const x of [-1.0, 1.0]) for (const z of [-0.38, 0.38]) g.add(box(0.07, 0.8, 0.07, '#6a4428', x, 0.4, z, 0.004));
  for (const x of [-1.1, 1.1]) { g.add(box(0.06, 2.4, 0.06, '#6a4428', x, 1.2, 0.5, 0.004)); g.add(box(0.06, 2.6, 0.06, '#6a4428', x, 1.3, -0.5, 0.004)); }
  const aw = mesh(new THREE.PlaneGeometry(2.5, 1.3), toonMat('#ffffff', { map: tex(256, 128, awningDraw(a, b)), side: THREE.DoubleSide })); aw.rotation.x = -Math.PI / 2 + 0.28; aw.position.set(0, 2.5, 0.05); g.add(outline(aw, 0.008));
  const val = mesh(new THREE.PlaneGeometry(2.5, 0.22), toonMat('#ffffff', { map: tex(256, 32, awningDraw(a, b)), side: THREE.DoubleSide })); val.position.set(0, 2.25, 0.68); g.add(val);
  const spice = ['#c8502a', '#e8b030', '#8a3a1e', '#d8782a', '#a8a02a', '#c82a2a'];
  for (let i = 0; i < 5; i++) { const x = -0.8 + i * 0.4, col = spice[(i + seed) % spice.length]; g.add(cylM(0.15, 0.13, 0.08, '#c8a06a', x, 0.88, 0.12, 0.004)); const cn = mesh(new THREE.ConeGeometry(0.14, 0.26, 16), toonMat(col)); cn.position.set(x, 1.05, 0.12); g.add(outline(cn, 0.005)); }
  for (let i = 0; i < 3; i++) { const j = new THREE.Group(); j.position.set(-0.7 + i * 0.7, 0.84, -0.22); j.add(ball(0.13, ['#b8643a', '#2a6ab8', '#c89a4a'][(i + seed) % 3], 0, 0.13, 0, 0.005)); j.children[0].scale.y = 1.2; j.add(cylM(0.05, 0.07, 0.1, ['#b8643a', '#2a6ab8', '#c89a4a'][(i + seed) % 3], 0, 0.3, 0, 0.004)); g.add(j); }
  const rug = plane(0.9, 1.4, toonMat('#ffffff', { map: tex(128, 200, rugDraw(seed)), side: THREE.DoubleSide }), 0, 1.6, -0.52); g.add(rug);
  g.add(cylM(0.06, 0.06, 0.16, '#c8a03a', 0.9, 2.0, 0.3, 0.004)); g.add(ball(0.05, glowMat('#ffd890'), 0.9, 1.9, 0.3, 0));
  for (let i = 0; i < 3; i++) g.add(cylM(0.2, 0.17, 0.3, '#a8804a', 1.4 + (i % 2) * 0.1, 0.15, -0.3 + i * 0.35, 0.005));
  return g;
}
// a whitewashed house with a flat roof and parapet; dome or not
function house(w, h, d, seed, o = {}) {
  const g = new THREE.Group(); g.add(box(w, h, d, WHITE, 0, h / 2, 0, 0.02));
  g.add(plane(w * 0.98, h * 0.98, toonMat('#ffffff', { map: tex(256, Math.round(256 * h / w), facadeDraw(seed, o.door || [BLUE, '#3a8a8a', '#2a5aa8', '#c8622a'][seed % 4])) }), 0, h * 0.49, d / 2 + 0.012));
  g.add(box(w + 0.12, 0.25, d + 0.12, '#ece6d8', 0, h + 0.05, 0, 0.012));
  if (o.dome) { const dm = mesh(new THREE.SphereGeometry(Math.min(w, d) * 0.34, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toonMat(o.domeCol || WHITE)); dm.position.set(0, h + 0.15, 0); g.add(outline(dm, 0.016)); g.add(cylM(0.03, 0.03, 0.5, '#c8a03a', 0, h + 0.15 + Math.min(w, d) * 0.34 + 0.2, 0, 0.004)); }
  if (o.awn) { const aw = mesh(new THREE.PlaneGeometry(w * 0.6, 1.0), toonMat('#ffffff', { map: tex(128, 64, awningDraw(o.awn, '#f4ecd8')), side: THREE.DoubleSide })); aw.rotation.x = -Math.PI / 2 + 0.5; aw.position.set(0, h * 0.55, d / 2 + 0.42); g.add(outline(aw, 0.006)); }
  return g;
}
// an arcade wall: three arches cut out of a thick wall
function arcade(w = 7, h = 4, n = 3) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0);
  const aw = w / n * 0.62, ah = h * 0.55; for (let i = 0; i < n; i++) { const cx = -w / 2 + (i + 0.5) * w / n, hole = new THREE.Path(); hole.moveTo(cx - aw / 2, 0.01); hole.lineTo(cx + aw / 2, 0.01); hole.lineTo(cx + aw / 2, ah); hole.absarc(cx, ah, aw / 2, 0, Math.PI, false); hole.lineTo(cx - aw / 2, 0.01); s.holes.push(hole); }
  const g = new THREE.Group(); const m = outline(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false }), toonMat('#efe8da')), 0.016); m.position.z = -0.3; g.add(m); return g;
}
function minaret() { const g = new THREE.Group(); g.add(box(2.2, 12, 2.2, '#e8dcc4', 0, 6, 0, 0.02)); g.add(box(2.6, 0.35, 2.6, '#3a8a8a', 0, 9.5, 0, 0.012)); g.add(box(2.5, 0.4, 2.5, '#e8dcc4', 0, 12.2, 0, 0.012));
  g.add(box(1.5, 2.2, 1.5, '#e8dcc4', 0, 13.5, 0, 0.014)); const dm = mesh(new THREE.SphereGeometry(0.8, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toonMat('#3a8a8a')); dm.position.y = 14.6; g.add(outline(dm, 0.012)); g.add(cylM(0.04, 0.04, 0.9, '#c8a03a', 0, 15.6, 0, 0.004));
  for (const [x, z, r] of [[0, 1.11, 0], [1.11, 0, Math.PI / 2], [0, -1.11, Math.PI], [-1.11, 0, -Math.PI / 2]]) { const w2 = plane(0.4, 0.9, toonMat('#1a2030'), x * 1.001, 10.6, z * 1.001); w2.rotation.y = r; g.add(w2); }
  return g; }
function easel(boardTex) { const g = new THREE.Group(); for (const s of [-1, 1]) { const l = box(0.05, 2.1, 0.05, '#8a5a34', s * 0.55, 1.0, 0.1, 0.004); l.rotation.z = s * -0.1; g.add(l); } const bk = box(0.05, 2.0, 0.05, '#8a5a34', 0, 0.95, -0.4, 0.004); bk.rotation.x = 0.35; g.add(bk);
  g.add(box(1.6, 1.05, 0.04, '#5a4030', 0, 1.45, 0.14, 0.008)); g.add(plane(1.52, 0.97, toonMat('#ffffff', { map: boardTex }), 0, 1.45, 0.165)); g.add(box(1.7, 0.05, 0.12, '#8a5a34', 0, 0.9, 0.18, 0.004)); return g; }
function reflector() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.1, l = cylM(0.015, 0.015, 1.1, '#2a2a2e', Math.sin(a) * 0.25, 0.5, Math.cos(a) * 0.25, 0.003); l.rotation.set(Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4); g.add(l); }
  g.add(cylM(0.02, 0.02, 0.9, '#2a2a2e', 0, 1.3, 0, 0.003)); const d = cylM(0.55, 0.55, 0.02, '#e8ecf4', 0, 1.9, 0, 0.008); d.rotation.x = Math.PI / 2 - 0.3; g.add(d); return g; }
function boom() { const g = new THREE.Group(); const p = cylM(0.015, 0.015, 2.6, '#c8c8cc', 0, 0, 0, 0.003); p.rotation.z = Math.PI / 2; p.position.x = 1.3; g.add(p); const m = cylM(0.06, 0.06, 0.26, '#6a6a70', 2.65, -0.04, 0, 0.004); m.rotation.z = Math.PI / 2; g.add(m); return g; }
function thermo() { const g = new THREE.Group(); g.add(rbox(0.22, 0.9, 0.04, 0.015, '#f4f0e4', 0, 0, 0, 0.006)); g.add(ball(0.06, '#e8322a', 0, -0.34, 0.03, 0.004)); g.add(box(0.03, 0.64, 0.02, '#e8e8ec', 0, 0.04, 0.03, 0.002));
  const red = box(0.026, 0.64, 0.024, '#e8322a', 0, 0, 0.03, 0); red.geometry.translate(0, 0.32, 0); red.position.y = -0.28; g.add(red); g.userData.red = red; for (let i = 0; i < 8; i++) g.add(box(0.05, 0.008, 0.01, '#3a3a3a', 0.05, -0.24 + i * 0.08, 0.025, 0)); return g; }

export async function build(ctx) {
  const { scene, actor, show } = ctx;
  const O = { souk: V(0, 0, 0), camp: V(-3000, 0, 0), cine: V(-3000, 0, 3000), cineExt: V(3000, 0, 3000), temple: V(0, 0, 3000) };
  const at = (s, x, y, z) => [O[s].x + x, O[s].y + y, O[s].z + z];
  const W3 = (s, x, y, z) => V(...at(s, x, y, z));
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const sky = K.sky(scene, {});
  const SUNOFF = [60, 150, -260];
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { const f = off(); o.position.set(cam.position.x + f[0], cam.position.y + f[1], cam.position.z + f[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const TEX = Object.fromEntries(['star', 'q', 'excl', 'note', 'sweat', 'bulb', 'glow', 'spark', 'smoke', 'impact', 'flash', 'swirl', 'pum', 'zas', 'pop', 'leaf', 'fly', 'heat', 'moth', 'flame', 'check', 'heart'].map((k) => [k, spriteTex(k)]));
  const sun = follow(mesh(new THREE.CircleGeometry(14, 32), new THREE.MeshBasicMaterial({ color: '#fff8e0', fog: false }), { cast: false }), () => SUNOFF, true); scene.add(sun);
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#ffe8b0', transparent: true, opacity: 0.75, depthWrite: false, fog: false })); sunGlow.scale.setScalar(150); follow(sunGlow, () => [SUNOFF[0], SUNOFF[1], SUNOFF[2] + 1]); scene.add(sunGlow);
  const moon = follow(mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#f4f0dc', fog: false }), { cast: false }), () => [-90, 110, -300], true); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#bcd0ff', transparent: true, opacity: 0.45, depthWrite: false, fog: false })); moonGlow.scale.setScalar(70); follow(moonGlow, () => [-90, 110, -299]); scene.add(moonGlow);
  const starsM = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => { const k = Math.floor(i / 3), a = hash(k, 1) * Math.PI * 2, e = 0.08 + hash(k, 2) * 1.3; return [Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500][i % 3]; }), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 }));
  starsM.frustumCulled = false; starsM.onBeforeRender = (r, sc, cam) => { starsM.position.copy(cam.position); starsM.updateMatrixWorld(); }; scene.add(starsM);
  const skyMode = (mode, cols, off = [60, 150, -260]) => () => { sky.visible = true; sky.setColors(...cols); const day = mode === 'day'; sun.visible = day; sunGlow.visible = day; moon.visible = !day; moonGlow.visible = !day; starsM.visible = !day; SUNOFF.splice(0, 3, ...off); };
  const daySky = (a, b, c, off) => skyMode('day', [a, b, c], off);
  const nightSky = (a = '#0a1230', b = '#1a2a5a', c = '#3a4a7a') => skyMode('night', [a, b, c]);
  const indoor = () => { sky.visible = false; sun.visible = false; sunGlow.visible = false; moon.visible = false; moonGlow.visible = false; starsM.visible = false; };

  // ---------------------------------------------------------------- effects
  const sprites = Array.from({ length: 240 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; return s; };
  const LIGHTS = Array.from({ length: 6 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const scrD = dyn(512, 256);
  // the whip: a tapering leather line in short straight pieces
  const whipSegs = Array.from({ length: 14 }, (_, i) => { const r = lerp(0.017, 0.006, i / 13); const m = mesh(new THREE.CylinderGeometry(r, r, 1, 6), toonMat('#4a2c18'), { cast: false }); m.visible = false; scene.add(m); return m; });
  const seg = (m, a, b) => { const d = b.clone().sub(a), L = d.length(); m.visible = true; m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.scale.set(1, Math.max(0.001, L), 1); };

  // ================================================================ the market in Tunisia, 1980, dressed as a film set: whitewashed houses, blue doors, an arcade,
  // a minaret, stalls under striped awnings, palms; the crew on the near side (camera, director's chair, reflector, storyboard)
  const sk = G.souk;
  const SWD = [0, -1.8], FORD = [0, 2.0], CAMP_ = [2.6, 4.6], SPC = [4.0, 5.4], EASEL = [-3.6, 6.6], CRATE = [-5.0, 3.3], POLE = [-5.7, 2.5];
  let thermoP;
  {
    K.ground(sk, { size: 400, base: '#dcc090', specks: ['#c8a878', '#e8d4a8', '#b89868', '#d0b080'], n: 2600, repeat: 60, seed: 11 });
    K.patch(sk, 13, 13, (c, W, H) => { c.fillStyle = '#d4b484'; c.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { c.fillStyle = hash(i, 2) > 0.5 ? 'rgba(255,240,210,0.35)' : 'rgba(150,110,60,0.25)'; c.beginPath(); c.ellipse(hash(i, 3) * W, hash(i, 4) * H, 10 + hash(i, 5) * 16, 7 + hash(i, 6) * 10, hash(i, 7) * 3, 0, 7); c.fill(); } }, { x: 0, z: 0, y: 0.012 });
    const H = (x, z, rot, w, h, d, seed, o) => { const hs = house(w, h, d, seed, o); hs.position.set(x, 0, z); hs.rotation.y = rot; sk.add(hs); return hs; };
    H(-11.5, -9.5, 0, 5, 5.5, 5, 1); H(-6.6, -9.8, 0, 4.4, 4.2, 5, 2, { awn: '#c8322a' }); H(6.6, -9.6, 0, 4.6, 5.0, 5, 3, { dome: true }); H(11.6, -9.4, 0, 5, 6.5, 5, 4, { awn: '#2a6ab8' });
    const ac = arcade(7.4, 4.6, 3); ac.position.set(0, 0, -7.4); sk.add(ac); sk.add(box(8.6, 6.2, 4, '#ece4d4', 0, 3.1, -10.2, 0.02)); sk.add(box(8.8, 0.3, 4.2, '#e4dccc', 0, 6.3, -10.2, 0.012));
    { const dm = mesh(new THREE.SphereGeometry(1.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toonMat('#f4f0e6')); dm.position.set(1.8, 6.4, -10.4); sk.add(outline(dm, 0.016)); }
    for (const [z, sd2, h] of [[-4.4, 5, 4.8], [0.8, 6, 5.6], [6.2, 7, 4.4]]) { H(-10, z, Math.PI / 2, 5.2, h, 5, sd2, sd2 === 6 ? { awn: '#e8a83a' } : {}); H(10, z, -Math.PI / 2, 5.2, h + 0.6, 5, sd2 + 3, sd2 === 5 ? { dome: true } : {}); }
    for (const [x, sd2, h] of [[-9, 10, 5], [-3.4, 11, 4.2], [2.4, 12, 5.4], [8.2, 13, 4.6]]) H(x, 12.5, Math.PI, 5.4, h, 5, sd2);
    for (let i = 0; i < 10; i++) H(-22 + i * 5 + hash(i, 1) * 2, -17 - hash(i, 2) * 4, 0, 4 + hash(i, 3) * 2, 3.5 + hash(i, 4) * 4, 4, 20 + i, hash(i, 5) > 0.7 ? { dome: true } : {});
    const mn = minaret(); mn.position.set(-4.5, 0, -18); sk.add(mn);
    for (const [x, z, rot, sd2, a, b] of [[-6.4, -3.4, Math.PI / 2, 0, '#c8322a', '#f4ecd8'], [-6.4, 0.6, Math.PI / 2, 1, '#2a6ab8', '#f4ecd8'], [6.4, -3.0, -Math.PI / 2, 2, '#e8a83a', '#f4ecd8'], [6.4, 1.2, -Math.PI / 2, 3, '#3a8a5a', '#f4ecd8'], [-3.8, -6.2, 0, 4, '#c8622a', '#f4ecd8'], [3.8, -6.2, 0, 5, '#7a3a8a', '#f4ecd8']]) { const st = stall(sd2, a, b); st.position.set(x, 0, z); st.rotation.y = rot; sk.add(st); }
    for (const [x, z, s, sd2] of [[-10.8, -6.2, 1.1, 1], [11.2, -6.0, 1.2, 2], [-10.6, 9.6, 1.0, 3], [10.8, 9.2, 1.1, 4], [-2.6, -14.5, 1.3, 5], [8.4, -15, 1.2, 6], [-14, 2, 1.2, 7], [14.5, 3, 1.1, 8]]) { const p = WR.palm(sd2, s); p.position.set(x, 0, z); sk.add(p); }
    F.mesas(sk, { seed: 7, n: 18, dist: 140, arc: Math.PI * 2, center: 0, color: '#c8a070', band: '#b08858', cap: '#dcb888' });
    F.bunting(sk, [[-7.4, 4.4, -4.6], [0, 3.7, -5.2], [7.4, 4.4, -4.6]], { sag: 0.4, n: 14, colors: ['#c8322a', '#f4ecd8', '#2a6ab8', '#e8b83a'] });
    F.bunting(sk, [[-7.4, 4.2, 2.0], [7.4, 4.2, 2.6]], { sag: 0.6, n: 14, colors: ['#3a8a5a', '#f4ecd8', '#c8622a', '#e8b83a'] });
    // the crew's corner: the camera on its tripod, the director's chair, a reflector, the storyboard, flight cases, a boom; a shade for the actors with a crate
    const fc = filmCamera(); fc.position.set(...[CAMP_[0], 0, CAMP_[1]]); fc.rotation.y = yawTo(...CAMP_, 0, -0.5); sk.add(fc);
    const ch = directorChair(tex(256, 96, chairDraw('DIRECTOR'))); ch.position.set(SPC[0], 0, SPC[1]); ch.rotation.y = yawTo(...SPC, 0, 0); sk.add(ch);
    const rf = reflector(); rf.position.set(5.6, 0, 2.8); rf.rotation.y = yawTo(5.6, 2.8, 0, 1); sk.add(rf);
    const ea = easel(tex(768, 512, boardDraw)); ea.position.set(EASEL[0], 0, EASEL[1]); sk.add(ea);
    for (const [x, z, r] of [[1.2, 6.4, 0.2], [1.75, 6.3, -0.1], [6.2, 5.6, 0.6], [5.4, 6.6, 0.1]]) { sk.add(box(0.7, 0.45, 0.45, '#2a2a30', x, 0.225, z, 0.008)); sk.children.at(-1).rotation.y = r; sk.add(box(0.72, 0.04, 0.47, '#c8ccd4', x, 0.4, z, 0)); sk.children.at(-1).rotation.y = r; }
    const bm = boom(); bm.position.set(-0.6, 2.6, 5.0); bm.rotation.set(0, 1.9, 0.18); sk.add(bm);
    for (const [x, z] of [[-4.4, 2.6], [-6.0, 2.6], [-4.4, 4.2], [-6.0, 4.2]]) sk.add(box(0.06, 2.3, 0.06, '#8a6a48', x, 1.15, z, 0.004));
    { const sh = plane(1.9, 1.9, toonMat('#f4f0e4', { side: THREE.DoubleSide }), -5.2, 2.32, 3.4); sh.rotation.x = -Math.PI / 2; sk.add(outline(sh, 0.008)); }
    sk.add(box(0.62, 0.45, 0.46, '#8a6a42', CRATE[0], 0.225, CRATE[1], 0.008)); sk.add(cylM(0.18, 0.18, 0.5, '#3a6a3a', -4.4, 0.25, 4.5, 0.006));
    thermoP = thermo(); thermoP.position.set(1.23, 3.4, -7.06); thermoP.scale.setScalar(2.2); sk.add(thermoP);
    // a two-wheeled cart, pots and baskets
    { const cart = new THREE.Group(); cart.position.set(-6.6, 0, 6.4); cart.rotation.y = 0.5; sk.add(cart); cart.add(box(1.6, 0.12, 1.0, '#8a5a34', 0, 0.7, 0, 0.008)); for (const s of [-1, 1]) { cart.add(box(1.6, 0.3, 0.05, '#8a5a34', 0, 0.9, s * 0.5, 0.004)); const w = cylM(0.45, 0.45, 0.08, '#6a4428', 0, 0.45, s * 0.58, 0.006); w.rotation.x = Math.PI / 2; cart.add(w); }
      for (let i = 0; i < 5; i++) cart.add(ball(0.16, ['#e8a83a', '#7aa83a', '#c8322a'][i % 3], -0.5 + i * 0.25, 0.92, (hash(i, 3) - 0.5) * 0.4, 0.005)); }
    for (let i = 0; i < 8; i++) { const x = (hash(i, 31) - 0.5) * 12, z = -6.8 + hash(i, 32) * 1.2; sk.add(cylM(0.18, 0.14, 0.34, ['#b8643a', '#c89a4a', '#8a5a34'][i % 3], x < 0 ? x - 1 : x + 1, 0.17, z, 0.005)); }
  }

  // ================================================================ the camp in the desert: the stars' trailers, three cabins with a long queue, a parasol over the
  // director's chair and a crate of tins from England; tents, jerrycans, dunes
  const cp = G.camp;
  const TRL = [-3.2, -1.6], CAB = [[2.6, -3.0], [3.75, -3.0], [4.9, -3.0]], SPK = [1.2, 2.4], UKC = [2.0, 2.6];
  const doors = [];
  let trlDoor;
  {
    K.ground(cp, { size: 400, base: '#e4c896', specks: ['#d4b480', '#f0dcb0', '#c8a470', '#e8d0a0'], n: 2600, repeat: 60, seed: 12 });
    for (let i = 0; i < 14; i++) { const a = -Math.PI * 0.9 + (i / 13) * Math.PI * 1.8, d = 26 + hash(i, 1) * 14; const dn = mesh(new THREE.SphereGeometry(8 + hash(i, 2) * 8, 24, 12), toonMat(['#e8c890', '#dcb880', '#f0d4a0'][i % 3])); dn.scale.set(1.4, 0.22 + hash(i, 3) * 0.12, 1); dn.position.set(Math.sin(a) * d, -0.5, -Math.cos(a) * d); cp.add(dn); }
    F.mesas(cp, { seed: 9, n: 16, dist: 160, arc: Math.PI * 2, center: 0, color: '#c88a58', band: '#a86a40', cap: '#dca070' });
    // the trailer
    const tr = new THREE.Group(); tr.position.set(TRL[0], 0, TRL[1]); cp.add(tr);
    tr.add(rbox(5.4, 2.4, 2.3, 0.25, '#f0ece0', 0, 1.7, 0, 0.02)); tr.add(box(5.42, 0.22, 2.32, '#c8622a', 0, 1.6, 0, 0)); tr.add(box(5.42, 0.08, 2.32, '#e8a83a', 0, 1.42, 0, 0));
    for (const x of [-1.6, 1.6]) { const w = cylM(0.4, 0.4, 0.3, '#1a1a1e', x, 0.4, 1.0, 0.008); w.rotation.x = Math.PI / 2; tr.add(w); }
    for (const x of [-1.9, -0.6]) tr.add(plane(0.9, 0.55, toonMat('#2a3a4a'), x, 2.2, 1.16));
    trlDoor = new THREE.Group(); trlDoor.position.set(1.66, 0.55, 1.16); tr.add(trlDoor);
    trlDoor.add(box(0.86, 1.95, 0.05, '#e8e4da', -0.43, 0.98, 0.03, 0.006)); trlDoor.add(plane(0.6, 0.6, toonMat('#ffffff', { map: tex(160, 160, starDraw) }), -0.43, 1.35, 0.06));
    tr.add(plane(0.84, 1.93, toonMat('#1a1410'), 1.23, 1.52, 1.155)); tr.add(box(1.0, 0.25, 0.6, '#8a8a90', 1.23, 0.28, 1.45, 0.006)); tr.add(box(1.0, 0.12, 0.4, '#8a8a90', 1.23, 0.06, 1.85, 0.004));
    // the cabins
    CAB.forEach(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); cp.add(g); const col = ['#3a7ac8', '#3a9a6a', '#3a7ac8'][i];
      g.add(box(1.05, 2.2, 1.05, col, 0, 1.1, 0, 0.012)); g.add(box(1.2, 0.12, 1.2, '#e8e4da', 0, 2.26, 0, 0.008)); g.add(plane(0.3, 0.12, toonMat('#2a2a30'), 0, 2.0, 0.53));
      const d = new THREE.Group(); d.position.set(-0.4, 0.05, 0.54); g.add(d); d.add(plane(0.8, 1.95, toonMat('#ffffff', { map: tex(128, 256, loDoorDraw(col)), side: THREE.DoubleSide }), 0.4, 0.98, 0.0)); d.add(box(0.05, 0.05, 0.06, '#c8c8cc', 0.72, 1.0, 0.03, 0.002)); doors.push(d);
      g.add(plane(0.8, 1.95, toonMat('#141418'), 0, 1.03, 0.525)); });
    { const sg = plane(1.2, 0.5, toonMat('#ffffff', { map: tex(256, 108, (c, W, H) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a2a'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); letter(c, 'ASEOS', W / 2, H / 2 + 3, 62, '#c8322a'); }) }), 1.6, 2.4, -2.45); cp.add(sg); cp.add(box(0.05, 2.4, 0.05, '#8a6a48', 1.6, 1.2, -2.5, 0.004)); }
    // the director's corner: a parasol, the chair, the crate of tins, a folding table
    const ch2 = directorChair(tex(256, 96, chairDraw('DIRECTOR'))); ch2.position.set(SPK[0], 0, SPK[1]); cp.add(ch2);
    cp.add(cylM(0.03, 0.03, 2.6, '#e8e4da', SPK[0] - 0.4, 1.3, SPK[1] - 0.35, 0.004));
    { const um = mesh(new THREE.ConeGeometry(1.5, 0.6, 12, 1, true), toonMat('#ffffff', { map: tex(256, 32, awningDraw('#c8322a', '#f4ecd8')), side: THREE.DoubleSide })); um.position.set(SPK[0] - 0.4, 2.5, SPK[1] - 0.35); cp.add(outline(um, 0.012)); }
    const uk = new THREE.Group(); uk.position.set(UKC[0], 0, UKC[1]); uk.rotation.y = -0.35; cp.add(uk);
    uk.add(box(0.8, 0.5, 0.5, '#b8945a', 0, 0.25, 0, 0.008)); uk.add(plane(0.76, 0.46, toonMat('#ffffff', { map: tex(256, 160, ukDraw) }), 0, 0.25, 0.256));
    let k2 = 0; for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) { const c = tin(k2++); c.position.set(-0.2 + i * 0.1 + r * 0.05 + 0.1, 0.56 + r * 0.11, 0); uk.add(c); }
    for (let i = 0; i < 3; i++) { const c = tin(i + 3); c.position.set(-0.28 + i * 0.1, 0.56, -0.15); uk.add(c); }
    // tents, jerrycans, crates, a water tank
    for (const [x, z, s2] of [[-9, -8, ['#c8b48a', '#f0e4c8']], [-13, -2, ['#a8946a', '#e8dcc0']], [9.5, -9, ['#c8b48a', '#f0e4c8']], [13, -3, ['#8a9a6a', '#e8e4d0']], [-7, 6, ['#c8b48a', '#f0e4c8']]]) { const t = F.tent({ r: 2.2, h: 1.9, peak: 1.6, stripes: s2 }); t.position.set(x, 0, z); cp.add(t); }
    for (let i = 0; i < 6; i++) cp.add(box(0.36, 0.48, 0.16, '#4a6a3a', -1.4 + i * 0.4, 0.24, -3.2, 0.006));
    for (const [x, z, l] of [[-0.6, -3.4, 'CÁMARA 2'], [6.4, 0.4, 'ATREZO'], [-6.4, 1.6, 'VESTUARIO']]) { const c = K.crate(l, { w: 1.1, h: 0.6, d: 0.6 }); c.position.set(x, 0.3, z); cp.add(c); }
    cp.add(cylM(0.9, 0.9, 2.6, '#c8c8cc', -8.6, 1.6, 2.0, 0.012)); cp.children.at(-1).rotation.z = Math.PI / 2;
    for (const [x, z, s, sd2] of [[-5.8, -9, 1.1, 2], [8.5, 6.5, 1.0, 3], [-12, 8, 1.2, 4]]) { const p = WR.palm(sd2, s); p.position.set(x, 0, z); cp.add(p); }
    for (let i = 0; i < 4; i++) { const b = mesh(K.bushGeo(40 + i, 0.5, '#8a8a5a'), toonMat('#ffffff', { vertexColors: true })); b.position.set(-4 + i * 4.2, 0, 7 + hash(i, 3) * 3); cp.add(b); }
  }

  // ================================================================ inside a cinema, summer 1981: the screen, red seats, the projector beam in the dark
  const ci = G.cine;
  const SEATS = [];
  {
    ci.add(flat(16, 22, '#5a1e22', 0, 0.005, 0)); ci.add(box(16, 8, 0.4, '#2a1a20', 0, 4, -9, 0.01)); for (const s of [-1, 1]) ci.add(box(0.4, 8, 22, '#3a2228', s * 8, 4, 0, 0.01)); ci.add(box(16, 8, 0.4, '#2a1a20', 0, 4, 10, 0.01)); ci.add(box(16, 0.4, 22, '#1a1014', 0, 8, 0, 0.01));
    ci.add(box(10.4, 5.2, 0.1, '#1a1a1a', 0, 3.6, -8.7, 0.01)); ci.add(plane(9.6, 4.6, glowMat('#ffffff', { map: scrD.tex }), 0, 3.6, -8.62));
    for (const s of [-1, 1]) { const cu = mesh(new THREE.CylinderGeometry(0.5, 0.6, 6, 16, 1, true, 0, Math.PI), toonMat('#8a1e2a', { side: THREE.DoubleSide })); cu.position.set(s * 5.6, 3.4, -8.4); cu.scale.set(1, 1, 0.5); ci.add(cu); }
    ci.add(box(11, 0.6, 0.6, '#3a1a20', 0, 0.3, -8.2, 0.008));
    const seatG = new THREE.BoxGeometry(0.62, 0.5, 0.12), seatB = new THREE.BoxGeometry(0.62, 0.12, 0.5);
    const mat = toonMat('#a8222a'), n = 9 * 12;
    const ib = new THREE.InstancedMesh(seatG, mat, n), is2 = new THREE.InstancedMesh(seatB, mat, n); const m4 = new THREE.Matrix4();
    let k = 0; for (let r = 0; r < 9; r++) for (let i = 0; i < 12; i++) { const x = -4.4 + i * 0.8 + (r % 2) * 0.12, z = -4.5 + r * 1.15, y = 0.12 * r; SEATS.push([x, z, y]); m4.makeTranslation(x, y + 0.75, z + 0.22); ib.setMatrixAt(k, m4); m4.makeTranslation(x, y + 0.42, z); is2.setMatrixAt(k, m4); k++; }
    ci.add(ib); ci.add(is2); for (let r = 0; r < 9; r++) ci.add(box(11, 0.12 * r + 0.01, 1.15, '#4a161a', 0, (0.12 * r) / 2, -4.5 + r * 1.15, 0));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { ci.add(box(0.3, 0.4, 0.16, '#3a2a20', s * 7.75, 4.2, -5 + i * 5, 0.004)); ci.add(ball(0.12, glowMat('#ffb070'), s * 7.7, 4.3, -5 + i * 5, 0)); }
    ci.add(plane(1.0, 0.36, glowMat('#ffffff', { map: tex(160, 56, (c, W, H) => { c.fillStyle = '#1a8a3a'; c.fillRect(0, 0, W, H); letter(c, 'SALIDA', W / 2, H / 2 + 2, 34, '#ffffff'); }) }), -7.78, 6.0, 6)); ci.children.at(-1).rotation.y = Math.PI / 2;
    ci.add(plane(0.7, 0.5, glowMat('#fff4d0'), 0, 6.2, 9.79)); ci.children.at(-1).rotation.y = Math.PI;
  }
  const beam = mesh(new THREE.ConeGeometry(4.6, 18.5, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), { cast: false });
  beam.geometry.translate(0, -9.25, 0); beam.position.copy(W3('cine', 0, 6.2, 9.7)); beam.rotation.x = -Math.PI / 2 - 0.14; scene.add(beam);

  // ================================================================ outside the cinema, 1981, at dusk: the marquee with bulbs, posters, the queue, cars, palms
  const ce = G.cineExt;
  const bulbs = [];
  {
    ce.add(flat(140, 12, '#5a5a62', 0, 0.005, 6)); ce.add(flat(140, 4, '#b8b4ac', 0, 0.02, -0.5)); ce.add(box(140, 0.18, 0.3, '#a8a49c', 0, 0.09, 1.5, 0.004));
    for (let i = -6; i <= 6; i++) ce.add(box(1.4, 0.02, 0.18, '#e8d870', i * 4, 0.012, 6.0, 0));
    const fac = new THREE.Group(); fac.position.set(0, 0, -2.6); ce.add(fac);
    fac.add(box(15, 10, 1, '#c8a878', 0, 5, -0.5, 0.02)); fac.add(box(15.2, 0.4, 1.2, '#2a6a7a', 0, 10.1, -0.5, 0.008)); for (let i = 0; i < 7; i++) fac.add(box(0.5, 9.6, 0.2, '#b8946a', -6.6 + i * 2.2, 5, 0.05, 0.006));
    fac.add(box(4, 2.6, 0.1, '#1a1018', 0, 1.3, 0.12, 0.008)); for (const sx of [-1, 1]) fac.add(plane(1.6, 2.4, glowMat('#ffe0a0'), sx * 3.2, 1.6, 0.14));
    for (const [sx, sd2] of [[-1, 0], [1, 1]]) { fac.add(box(1.3, 1.9, 0.06, '#1a1a1a', sx * 5.6, 1.8, 0.15, 0.006)); fac.add(plane(1.15, 1.75, glowMat('#ffffff', { map: tex(128, 192, posterDraw(sd2)) }), sx * 5.6, 1.8, 0.19)); }
    const marq = new THREE.Group(); marq.position.set(0, 4.65, 0.9); fac.add(marq);
    marq.add(box(6.4, 3.0, 1.6, '#1a1a24', 0, 0, 0, 0.02)); marq.add(plane(6.0, 2.6, glowMat('#ffffff', { map: tex(1024, 444, marqDraw) }), 0, 0, 0.81));
    for (let i = 0; i < 42; i++) { const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), glowMat('#ffe08a'), { cast: false }); b.position.set(i < 34 ? -3.05 + (i % 17) * 0.38 : (i < 38 ? -3.15 : 3.15), i < 34 ? (i < 17 ? 1.42 : -1.42) : -0.9 + (i % 4) * 0.6, 0.86); marq.add(b); bulbs.push(b); }
    const vs = new THREE.Group(); vs.position.set(0, 8.1, 0.6); fac.add(vs); vs.add(box(1.3, 3.6, 0.4, '#1a1a24', 0, 0, 0, 0.012));
    vs.add(plane(1.1, 3.3, glowMat('#ffffff', { map: tex(96, 320, (c, W, H) => { c.fillStyle = '#1a1a24'; c.fillRect(0, 0, W, H); 'CINE'.split('').forEach((ch, i) => letter(c, ch, W / 2, 44 + i * 76, 70, '#ffd43b')); }) }), 0, 0, 0.21));
    const tb = F.ticketBooth('$3'); tb.position.set(-4.6, 0, -1.3); ce.add(tb);
    for (let i = 0; i < 6; i++) { const h = 7 + hash(i, 1) * 6, left = i < 3, x = left ? -12.5 - i * 8.5 : 12.5 + (i - 3) * 8.5; ce.add(box(8, h, 8, ['#c8a07a', '#a8b0b8', '#d8c0a0'][i % 3], x, h / 2, -7, 0.02));
      for (let k = 0; k < 8; k++) ce.add(plane(0.9, 1.1, hash(i * 9 + k, 3) > 0.45 ? glowMat('#ffd890') : toonMat('#2a3040'), x - 2.7 + (k % 4) * 1.8, 3 + Math.floor(k / 4) * 2.6, -2.95)); }
    for (const x of [-9, 9.8, 22]) { ce.add(cylM(0.08, 0.1, 4.4, '#2a2a30', x, 2.2, 1.2, 0.006)); ce.add(cylM(0.22, 0.12, 0.3, '#2a2a30', x, 4.5, 1.2, 0.006)); ce.add(ball(0.14, glowMat('#ffe8b0'), x, 4.3, 1.2, 0)); }
    for (const [x, p, yaw] of [[-8, '#3a6a8a', Math.PI / 2], [19, '#c8a03a', -Math.PI / 2], [-15, '#8a3a2a', Math.PI / 2]]) { const car = makeCar({ paint: p }); car.position.set(x, 0, 7.2); car.rotation.y = yaw; ce.add(car); }
    for (const [x, z, s, sd2] of [[-7.2, 2.4, 1.3, 11], [7.6, 2.4, 1.4, 12], [-26, -1, 1.5, 13], [26, -1, 1.4, 14]]) { const p = WR.palm(sd2, s); p.position.set(x, 0, z); ce.add(p); }
  }
  const QUEUE = Array.from({ length: 14 }, (_, i) => [-3.3 + i * 0.95, 0.9 + (i % 2) * 0.15]);

  // ================================================================ a jungle temple at night (1984): a stepped stone front, a dark doorway, carved pillars, stone heads,
  // torches, hanging vines, giant leaves, mist
  const tp = G.temple;
  const TORCH = [[-2.6, -3.2], [2.6, -3.2], [-4.6, 1.4], [4.6, 1.4]];
  const T1 = [-0.8, -0.9], T2 = [0.8, -0.9], TF = [0, 2.4];
  {
    K.ground(tp, { size: 300, base: '#3a3a26', specks: ['#2a3a1e', '#4a4a30', '#2a2a1a', '#3a4a26'], n: 2600, repeat: 50, seed: 13 });
    K.patch(tp, 11, 11, (c, W, H) => { c.fillStyle = '#5a5a48'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a1e'; c.lineWidth = 4; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(0, i * H / 8); c.lineTo(W, i * H / 8); c.stroke(); for (let j = 0; j <= 8; j++) { c.beginPath(); c.moveTo(j * W / 8 + (i % 2) * W / 16, i * H / 8); c.lineTo(j * W / 8 + (i % 2) * W / 16, (i + 1) * H / 8); c.stroke(); } }
      for (let i = 0; i < 80; i++) { c.fillStyle = 'rgba(70,110,40,0.5)'; c.beginPath(); c.arc(hash(i, 2) * W, hash(i, 3) * H, 6 + hash(i, 4) * 12, 0, 7); c.fill(); } }, { x: 0, z: -0.5, y: 0.012 });
    const stone = (w, h, d, sd2, face) => toonMat('#ffffff', { map: tex(256, Math.max(64, Math.round(256 * h / w)), carveDraw(sd2, face)) });
    for (let i = 0; i < 4; i++) { const w = 16 - i * 3.2, h = 2.2, y = i * h; tp.add(box(w, h, 6 - i * 0.8, stone(w, h, 6, i + 1), 0, y + h / 2, -9 - i * 0.4, 0.02)); }
    tp.add(box(3.6, 3.6, 3.6, stone(3.6, 3.6, 3.6, 7), 0, 10.6, -10.6, 0.02)); { const c = mesh(new THREE.ConeGeometry(2.2, 4, 8), stone(3, 4, 3, 8)); c.position.set(0, 14.4, -10.6); tp.add(outline(c, 0.02)); }
    tp.add(box(3.4, 3.4, 0.4, '#0a0a08', 0, 1.7, -5.95, 0)); tp.add(box(4.4, 0.7, 0.8, stone(4.4, 0.7, 0.8, 9), 0, 3.75, -5.8, 0.012));
    for (const s of [-1, 1]) { tp.add(box(1.0, 4.4, 1.0, stone(1, 4.4, 1, 10 + s, true), s * 2.3, 2.2, -5.6, 0.016));
      const hd = box(1.8, 2.0, 1.4, stone(1.8, 2.0, 1.4, 12 + s, true), s * 5.0, 1.0, -5.2, 0.016); hd.rotation.y = -s * 0.3; tp.add(hd); }
    // vines from the top of the front
    const vm = toonMat('#3a6a2a'); for (let i = 0; i < 16; i++) { const x = -7 + hash(i, 1) * 14, L = 1.5 + hash(i, 2) * 4, z = -5.9 + hash(i, 4) * 0.2, y0 = 4.4 + hash(i, 3) * 2;
      const pts = []; for (let k = 0; k <= 6; k++) pts.push(V(x + Math.sin(k * 1.3 + i) * 0.15, y0 - k * L / 6, z + k * 0.04)); tp.add(outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.035, 5), vm), 0.006));
      for (let k = 1; k < 6; k++) { const lf = mesh(new THREE.SphereGeometry(0.09, 8, 6), toonMat('#4a8a3a')); lf.scale.set(1, 0.4, 1.6); lf.position.copy(pts[k]).add(V(0.08 * (k % 2 ? 1 : -1), 0, 0.06)); tp.add(lf); } }
    TORCH.forEach(([x, z]) => { tp.add(cylM(0.05, 0.06, 1.9, '#4a3220', x, 0.95, z, 0.006)); tp.add(cylM(0.14, 0.08, 0.22, '#3a2a1a', x, 2.0, z, 0.006)); });
    for (const [x, z, s, sd2] of [[-9, -2, 1.3, 21], [9.5, -1, 1.4, 22], [-12, 4, 1.2, 23], [12, 5, 1.3, 24], [-7, -12, 1.5, 25], [8, -13, 1.4, 26]]) { const p = WR.palm(sd2, s); p.position.set(x, 0, z); tp.add(p); }
    const leafM = toonMat('#2e5a26'), leaf2 = toonMat('#3e7a30');
    for (let i = 0; i < 26; i++) { const a = hash(i, 5) * Math.PI * 2, x = (hash(i, 6) > 0.5 ? 1 : -1) * (4.5 + hash(i, 7) * 6), z = -5 + hash(i, 8) * 12; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = a; tp.add(g);
      for (let k = 0; k < 5; k++) { const lg = new THREE.ConeGeometry(0.35, 1.6 + hash(i * 5 + k, 9), 4, 1); lg.translate(0, 0.8, 0); lg.scale(1, 1, 0.15); const l = outline(mesh(lg, k % 2 ? leafM : leaf2), 0.008); l.rotation.set(0, k * 1.26, 0.9 + hash(i * 5 + k, 10) * 0.5); g.add(l); } }
    for (let i = 0; i < 8; i++) { const b = mesh(K.bushGeo(60 + i, 0.8, '#2e4a26'), toonMat('#ffffff', { vertexColors: true })); b.position.set((i % 2 ? 1 : -1) * (7 + hash(i, 3) * 4), 0, -7 + i * 2); tp.add(b); }
  }

  // ---------------------------------------------------------------- cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); return c; };
  const ford = mk(PAL.ford, 3), spiel = mk(PAL.spiel, 5), swd = mk(PAL.swd, 7, 1.25), swdA = mk(PAL.swdA, 9, 1.15), swdB = mk(PAL.swdB, 11, 1.18);
  const crew = CREW.map((p, i) => mk(p, 21 + i * 2)), mkt = MKT.map((p, i) => mk(p, 41 + i * 2)), pub = PUB.map((p, i) => mk(p, 71 + i * 2));
  const people = [ford, spiel, swd, swdA, swdB, ...crew, ...mkt, ...pub];
  for (const p of people) { p.root.userData.s0 = p.root.scale.x; }
  // sashes for the swordsmen
  for (const [c, col] of [[swd, '#c8322a'], [swdA, '#e8c040'], [swdB, '#c8322a']]) { const s = outline(mesh(new THREE.TorusGeometry(0.272, 0.055, 8, 36), toonMat(col)), 0.008); s.rotation.x = Math.PI / 2; s.scale.set(1, 0.82, 1); s.position.y = 0.16; c.torso.add(s); }
  // you: the holster on the right hip (with the gun in it), the coiled whip on the left; a revolver and a whip handle for the right hand
  const hol = holster(); hol.position.set(-0.3, 0.1, 0.04); hol.rotation.z = 0.1; ford.torso.add(hol); const holG = hol.userData.gun;
  const whipC = coil(); whipC.position.set(0.3, 0.12, 0.05); whipC.rotation.y = Math.PI / 2; ford.torso.add(whipC);
  const gunR = ford.attach(revolver(), -1), whipH = ford.attach(whipHandle(), -1);
  const swordS = swd.attach(scimitar(), -1), swordA = swdA.attach(scimitar(), -1), swordB = swdB.attach(scimitar(), 1);
  for (const s of [swordS, swordA, swordB]) s.userData.inner.rotation.x = 0;
  const hens = [0, 1, 2].map((i) => { const h = new Chicken({ palette: ['brown', 'white', 'speck'][i], rooster: false, seed: i + 3, scale: 0.42 }); scene.add(h.root); actor(h.root); return h; });

  // ---------------------------------------------------------------- props
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const swordW = prop(scimitar(), 1.25); swordW.userData.inner.rotation.x = 0;
  const clapS = prop(clapper(tex(256, 192, clapDraw('ARCA PERDIDA', 'TÚNEZ', '1980'))));
  const tinP = prop(tin(0)), forkP = prop(fork()), pencilP = prop(cylM(0.008, 0.008, 0.18, '#e8c040', 0, 0, 0, 0.002));
  const bucketP = prop((() => { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.2, 16), toonMat('#ffffff', { map: tex(128, 32, awningDraw('#c8322a', '#ffffff')) })); g.add(outline(b, 0.004)); for (let i = 0; i < 6; i++) g.add(ball(0.035, '#fffaf0', Math.cos(i) * 0.06, 0.11, Math.sin(i) * 0.06, 0.002)); return g; })());

  // ---------------------------------------------------------------- lighting rigs per set
  const sets = {
    souk: { group: sk, env: { fog: ['#f0dcc0', 40, 220], hemi: ['#fff8e8', '#a08050', 1.1], sun: ['#fff0d0', 2.6, [5, 14, 6]], fill: ['#ffe0b0', 0.5, [-6, 4, 8]], rim: ['#ffffff', 0.7, [-4, 8, -12]], exposure: 1.04, sat: 1.12, warm: 1.08, vig: 0.35, bloom: 0.7 }, apply: daySky('#3a82d0', '#c8dcec', '#fff0d8', [40, 230, -250]) },
    camp: { group: cp, env: { fog: ['#f0d8b8', 40, 220], hemi: ['#fff4e0', '#a8804a', 1.1], sun: ['#fff0c8', 2.6, [-5, 14, 8]], fill: ['#ffd8a8', 0.5, [6, 4, 8]], rim: ['#ffffff', 0.7, [4, 8, -12]], exposure: 1.04, sat: 1.14, warm: 1.12, vig: 0.35, bloom: 0.7 }, apply: daySky('#3a8ad8', '#d0e0ec', '#fff0d0', [-80, 150, -240]) },
    cine: { group: ci, env: { fog: ['#120e14', 12, 40], bg: '#120e14', hemi: ['#8a7ab8', '#140e14', 0.55], sun: ['#d8e8ff', 1.5, [0, 4, -8]], fill: ['#ff9a6a', 0.35, [5, 3, 6]], rim: ['#6a8aff', 0.7, [0, 5, 8]], exposure: 1.12, sat: 1.1, warm: 1.0, vig: 0.5, bloom: 1.1, shadows: false }, apply: indoor },
    cineExt: { group: ce, env: { fog: ['#4a3050', 30, 150], hemi: ['#d8b8e0', '#3a2a3a', 0.85], sun: ['#ffb890', 1.4, [-8, 6, 10]], fill: ['#ff9ad8', 0.4, [6, 3, 6]], rim: ['#9ae8ff', 0.7, [2, 6, -10]], exposure: 1.1, sat: 1.14, warm: 1.04, vig: 0.4, bloom: 1.1 }, apply: skyMode('day', ['#2a2a6a', '#c86a8a', '#ffb070'], [-120, 12, -300]) },
    temple: { group: tp, env: { fog: ['#0e1a16', 8, 42], bg: '#0e1a16', hemi: ['#6a8ab8', '#0a120a', 0.55], sun: ['#a8c0ff', 0.9, [-4, 10, 6]], fill: ['#ff9a4a', 0.55, [3, 2, 4]], rim: ['#8ab8ff', 0.9, [2, 6, -10]], exposure: 1.15, sat: 1.08, warm: 1.0, vig: 0.55, bloom: 1.2 }, apply: nightSky('#060a1a', '#10203a', '#1a3a3a') },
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
    if (o.kneel) kneel(c, o.kneel);
    if (o.roll) c.root.rotation.z = o.roll;
    if (o.tilt) c.root.rotation.x = o.tilt;
    const blink = o.expr === 'happy' ? 0 : (o.blink ?? blinkAt(t + c.seed * 1.7));
    const look = o.look || [0, 0], mouth = o.expr === 'shock' ? Math.min(0.12, o.mouth || 0) : (o.mouth || 0);
    const key = `${o.expr}|${mouth.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
    if (c._fk !== key) { c.drawFace({ expr: o.expr || 'neutral', mouth, blink, look }); c._fk = key; }
    if (o.sick) sick(c, o.sick);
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
  const front = (c, f, r = 0, dy = -0.62) => { const sc = c.root.scale.x; return headW(c).addScaledVector(fwd(c.root), f * sc).addScaledVector(rightOf(c.root), r * sc).add(V(0, dy * sc, 0)); };
  function holdIn(c, p, side = -1, o = {}) { const q = front(c, o.f ?? 0.42, (side < 0 ? 1 : -1) * (o.r ?? 0.3), o.dy ?? -0.62); place(p, q, c.root.rotation.y + (o.yaw || 0), { rx: o.rx || 0, rz: o.rz || 0, s: o.s ?? 1 }); reach(c, side, q); return q; }
  const seatY = (c, top, o = {}) => top - 0.6 * (o.size || c.root.userData.s0 || 1) + 0.14;
  function burst(kind, P, t, t0, n = 10, o = {}) { const a0 = t - t0; if (a0 < 0) return; const life = o.life || 1.1;
    for (let i = 0; i < n; i++) { const a = a0 - (o.stagger || 0) * i; if (a < 0 || a > life) continue; const sp2 = o.speed || 1.6, k = hash(i, 21) * Math.PI * 2;
      const v = V(Math.cos(k) * (0.4 + hash(i, 22)) * (o.spread ?? 1), 0.6 + hash(i, 23) * 1.2, Math.sin(k) * (0.4 + hash(i, 24)) * (o.spread ?? 1) + (o.toward || 0)).multiplyScalar(sp2);
      const p = P.clone().addScaledVector(v, a); p.y -= (o.grav ?? 2.2) * a * a; spr(Array.isArray(kind) ? kind[i % kind.length] : kind, p, (o.size || 0.12) * (0.7 + 0.6 * hash(i, 25)), { rot: a * 6 * (hash(i, 26) - 0.5) + i, op: (o.op ?? 1) * (1 - sstep(life * 0.7, life, a)), col: o.col, add: o.add }); } }
  function cams(set, parts) {
    return (c) => { const t0 = c.t - c.s; let i = parts.findIndex((p) => c.t < p.t1); if (i < 0) i = parts.length - 1; const p = parts[i]; const a = i ? parts[i - 1].t1 : t0, b = p.t1 ?? (t0 + c.dur);
      const u = THREE.MathUtils.clamp((c.t - a) / Math.max(0.01, b - a), 0, 1), k = p.ease === 'lin' ? u : p.ease === 'out' ? 1 - (1 - u) * (1 - u) : p.ease === 'in' ? u * u : smooth(u);
      const S = p.set || set, pos = W3(S, ...p.pos), look = W3(S, ...p.look); if (p.to) pos.lerp(W3(S, ...p.to), k); if (p.lookTo) look.lerp(W3(S, ...p.lookTo), k);
      return { pos, look, fov: lerp(p.fov ?? 40, p.fovTo ?? p.fov ?? 40, k), roll: lerp(p.roll || 0, p.rollTo ?? p.roll ?? 0, k) }; };
  }
  function aim(T, o = {}) {
    const fov = o.fov ?? 40, th = Math.tan(fov * Math.PI / 360), d = o.d ?? 3;
    const yaw = o.yaw ?? 0, pit = o.pitch ?? 0.08, X = V(...T);
    const cam = X.clone().add(V(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)).multiplyScalar(d));
    let f = X.clone().sub(cam).normalize(); const right = f.clone().cross(V(0, 1, 0)).normalize();
    const phi = Math.atan(((o.sx ?? 0.5) - 0.5) * 2 * th * 0.5625); f = f.multiplyScalar(Math.cos(phi)).addScaledVector(right, -Math.sin(phi)).normalize();
    const up = right.clone().cross(f).normalize(), theta = Math.atan((0.5 - (o.sy ?? 0.42)) * 2 * th); f = f.multiplyScalar(Math.cos(theta)).addScaledVector(up, -Math.sin(theta)).normalize();
    return { pos: cam.toArray(), look: cam.clone().addScaledVector(f, d).toArray(), fov };
  }
  const mv = (T0, o0, T1 = T0, o1 = o0, x = {}) => { const a = aim(T0, o0), b = aim(T1, { ...o0, ...o1 }); return { pos: a.pos, to: b.pos, look: a.look, lookTo: b.look, fov: a.fov, fovTo: b.fov, ...x }; };
  // a camera move from one framing to another (both from aim)
  const P = (t1, A, B, ease = 'io', x = {}) => ({ t1, pos: A.pos, to: B.pos, look: A.look, lookTo: B.look, fov: A.fov, fovTo: B.fov, ease, ...x });
  const talkM = (t, k = 1, sp2 = 9) => k * (0.22 + 0.25 * Math.abs(Math.sin(t * sp2)) * Math.abs(Math.sin(t * sp2 * 0.37 + 1)));
  const walkTo = (t, a, b, P0, P1) => { const u = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1); return { x: lerp(P0[0], P1[0], u), z: lerp(P0[1], P1[1], u), moving: u > 0 && u < 1 }; };

  // ---------------------------------------------------------------- helpers for this story
  // a sick stomach: the face turns green
  function sick(c, k) { c.headMesh.material.color.set(c.p.skin).lerp(GREEN, Math.min(1, k)); }
  const bellyW = (c, r = 0) => front(c, 0.24, r, -1.02);
  function clutch(c, k = 1) { reach(c, -1, bellyW(c, 0.06).lerp(front(c, 0.1, 0.3, -1.0), 1 - k)); reach(c, 1, bellyW(c, -0.08).add(V(0, 0.08, 0)).lerp(front(c, 0.1, -0.3, -1.0), 1 - k)); }
  function gurgle(c, t, t0, n = 3, s = 1) { const a = t - t0; if (a < 0 || a > 1.0) return; const B = bellyW(c); for (let i = 0; i < n; i++) { const u = a - i * 0.12; if (u < 0) continue; spr('swirl', B.clone().add(V(Math.cos(i * 2.1) * 0.22, 0.05 + u * 0.35, Math.sin(i * 2.1) * 0.1 + 0.12)), 0.17 * s * sstep(0, 0.12, u) * (1 - sstep(0.6, 0.9, u)), { rot: -t * 7 - i }); } }
  function sweat(c, t, n = 2) { const H = headW(c); for (let i = 0; i < n; i++) { const ph = (t * 0.9 + i * 0.5) % 1; spr('sweat', H.clone().add(V((i ? -1 : 1) * 0.34, 0.15 - ph * 0.4, 0.15)), 0.1 * (1 - sstep(0.7, 1, ph)), { rot: (i ? 0.3 : -0.3) }); } }
  // the sword hand out at his side; the blade sweeps up and out in an arc, its flat to the front
  const _m4 = new THREE.Matrix4(), _qw = new THREE.Quaternion(), _qp = new THREE.Quaternion();
  function swordsman(c, sw, t, set, x, z, o = {}) {
    guy(c, t, set, x, z, { yaw: o.yaw ?? 0, face: o.face, expr: o.expr || 'angry', mouth: o.mouth ?? (0.25 + 0.2 * Math.abs(Math.sin(t * 5))), lean: o.lean, headPitch: o.headPitch, headYaw: o.headYaw, look: o.look, walk: o.walk, tilt: o.tilt, roll: o.roll });
    const side = o.side ?? -1, r = side < 0 ? 1 : -1;
    if (o.sword === false) { sw.visible = false; } else {
      sw.visible = true; const a = t * (o.speed ?? 7) + (o.ph || 0), k = o.k ?? 1;
      const Pn = front(c, 0.24 + 0.06 * Math.sin(a), r * (0.66 + 0.08 * Math.cos(a) * k), -0.42 + 0.12 * Math.sin(a) * k + (o.dy || 0));
      reach(c, side, o.hand || Pn);
      const th = 0.6 + 0.7 * Math.min(1, k) * Math.sin(a), f = fwd(c.root), out = rightOf(c.root).multiplyScalar(r);
      const b = V(0, Math.cos(th), 0).addScaledVector(out, Math.sin(th)).addScaledVector(f, 0.15).normalize(), z = f.clone().addScaledVector(b, -f.dot(b)).normalize();
      _m4.makeBasis(b.clone().cross(z), b, z); _qw.setFromRotationMatrix(_m4); sw.parent.getWorldQuaternion(_qp); sw.quaternion.copy(_qp.invert().multiply(_qw)); }
    if (o.free === 'hip' || !o.free) reach(c, -side, front(c, 0.02, -r * 0.34, -0.95));
    else if (o.free === 'up') reach(c, -side, front(c, 0.2, -r * 0.56, 0.02 + 0.05 * Math.sin(t * 9)));
  }
  // you, with what you carry
  function you(t, set, x, z, o = {}) {
    guy(ford, t, set, x, z, o);
    gunR.visible = !!o.gun; holG.visible = !o.gun && !o.empty; whipH.visible = !!o.whip; whipC.visible = !o.whip;
    return ford;
  }
  const muzzle = () => { ford.root.updateMatrixWorld(true); return gunR.localToWorld(V(0, -0.26, 0.05)); };
  function bang(t, t0, o = {}) { const a = t - t0; if (a < 0) return 0; const M = muzzle();
    if (a < 0.12) { spr('flash', M, 0.55 * (1 - a / 0.12) + 0.2, { rot: a * 9 }); spr('glow', M, 0.9, { col: '#ffd080', add: true, op: 0.8 * (1 - a / 0.12) }); light(M, '#ffb060', 2.2 * (1 - a / 0.12), 3); }
    if (a < 0.45) spr('pum', M.clone().add(V(0, 0.34 + (o.dy || 0), 0)).addScaledVector(fwd(ford.root), -0.3), 0.42 * sstep(0, 0.06, a) * (1 - sstep(0.3, 0.45, a)), { rot: -0.2, depthTest: false });
    for (let i = 0; i < 4; i++) { const u = a - 0.05 - i * 0.08; if (u < 0 || u > 1.4) continue; spr('smoke', M.clone().add(V(0.05 * i, 0.25 * u + 0.02 * i, 0)), 0.12 + 0.18 * u, { op: 0.7 * (1 - u / 1.4), col: '#e8e4dc', rot: i }); }
    return a < 0.15 ? 1 - a / 0.15 : 0; }
  // the whip: from the hand to a tip that rolls out (k 0 hanging, 1 straight to E)
  function whip(H, E, k, t, o = {}) { const n = whipSegs.length, D = E.clone().sub(H), L = o.len ?? 2.6, back = o.back || V(0, 0, 0); let prev = H.clone();
    for (let i = 0; i < n; i++) { const u = (i + 1) / n; const ext = H.clone().addScaledVector(D, u);
      const hang = H.clone().add(V(0, -Math.min(Math.max(0.02, H.y - O[o.set || 'souk'].y - 0.03), u * L * 0.7), 0)).addScaledVector(back, Math.max(0, u * L - (H.y - O[o.set || 'souk'].y)) * 0.8);
      const p = hang.lerp(ext, k); p.y += Math.sin(u * Math.PI) * (o.arc ?? 0.6) * k * (1 - k) * 4 * 0.25 + Math.sin(u * Math.PI * 3 - t * 20) * 0.06 * u * (1 - k);
      seg(whipSegs[i], prev, p); prev = p; }
    return prev; }
  // the market people around the square
  const CROWD = [[-3.4, -3.8], [-2.3, -4.7], [-1.0, -5.1], [0.4, -5.2], [1.7, -4.8], [2.9, -4.0], [-4.2, -1.5], [4.3, -1.3], [-4.3, 0.9], [4.2, 1.1], [-5.0, -2.6], [5.1, -2.2]];
  function market(t, o = {}) {
    CROWD.forEach(([x, z], i) => { if (o.skip && o.skip.includes(i)) return; const c = mkt[i], mood = o.mood || 'watch';
      const cheer = mood === 'cheer' && hash(i, 3) > 0.3, shock = mood === 'shock' && hash(i, 4) > 0.25, laugh = mood === 'laugh' && hash(i, 6) > 0.2;
      const back = o.back ? o.back * Math.max(0, 1 - Math.abs(x) / 2.5) : 0;
      guy(c, t + i * 0.7, 'souk', x, z - back, { face: o.face || [0, -0.4], pose: cheer ? 'cheer' : shock ? 'shrug' : laugh ? (i % 2 ? 'hips' : 'point') : (i % 4 === 1 ? 'talk' : i % 4 === 3 ? 'point' : 'idle'), talk: 1, expr: cheer || laugh ? 'happy' : shock ? 'shock' : (i % 3 ? 'neutral' : 'happy'),
        mouth: cheer ? 0.4 + 0.3 * Math.sin(t * 8 + i) : laugh ? 0.4 + 0.3 * Math.abs(Math.sin(t * 12 + i)) : talkM(t + i, 0.35), headYaw: 0.25 * Math.sin(t * 0.9 + i), headRoll: laugh ? 0.12 * Math.sin(t * 11 + i) : 0, lean: shock ? -0.14 : 0 }); });
    [[-5.2, -1.6, 0.6], [5.0, -0.2, -2.2], [-2.6, -6.0, 2.8]].forEach(([x, z, yaw], i) => { const h = hens[i], w = Math.sin(t * 0.7 + i * 2) > 0.3 ? 1 : 0; show(h.root); h.root.position.copy(W3('souk', x + (w ? 0.25 * Math.sin(t * 0.7 + i * 2) : 0), 0, z)); h.root.rotation.set(0, yaw + (w ? 0.6 : 0), 0); h.update(t, { walk: w, peck: w ? 0 : 1 }); });
  }
  // the crew at the camera (operator, boom, script), in the market
  function crewCorner(t, o = {}) {
    guy(crew[3], t, 'souk', CAMP_[0] + 0.15, CAMP_[1] + 0.5, { face: [0, -0.5], lean: 0.1, headPitch: 0.15 });
    guy(crew[4], t + 2, 'souk', -0.9, 5.5, { face: [0, 0], pose: 'hold', expr: 'neutral' }); reach(crew[4], -1, W3('souk', -0.6, 2.55, 5.0)); reach(crew[4], 1, W3('souk', -0.45, 2.5, 4.95));
    if (o.all) guy(crew[5], t + 4, 'souk', 5.4, 4.0, { face: [0, 0], pose: 'talk', talk: 1, mouth: talkM(t, 0.5), sick: 0.6 });
  }
  const spielSit = (t, o = {}) => guy(spiel, t, 'souk', SPC[0], SPC[1], { yaw: yawTo(...SPC, 0, 0), y: seatY(spiel, 0.55), sit: 1, ...o });
  const torches = (t, set = 'temple') => { TORCH.forEach(([x, z], i) => { const f = 1 + 0.12 * Math.sin(t * 17 + i * 3) + 0.08 * Math.sin(t * 29 + i); spr('flame', W3(set, x, 2.38, z), 0.55 * f, { add: true, sy: 1.3 }); spr('glow', W3(set, x, 2.3, z), 1.6, { col: '#ff9a3a', add: true, op: 0.55 }); if (i < 4) light(W3(set, x, 2.6, z + 0.3), '#ffa050', 2.2 * f, 9); });
    for (let i = 0; i < 14; i++) { const ph = t * 0.4 + hash(i, 3) * 6; spr('glow', W3(set, -5 + hash(i, 4) * 10 + Math.sin(ph) * 0.4, 0.6 + hash(i, 5) * 2 + Math.sin(ph * 1.7) * 0.2, -3 + hash(i, 6) * 7), 0.12, { col: '#c8ff8a', add: true, op: 0.5 + 0.5 * Math.sin(t * 3 + i) }); } };
  const SEATED = [[2, 4], [2, 5], [2, 6], [2, 7], [3, 3], [3, 5], [3, 6], [3, 8], [4, 4], [4, 5], [4, 7], [5, 3], [5, 6], [5, 7]];
  function audience(t, o = {}) { SEATED.forEach(([r, i], k) => { const [x, z, y] = SEATS[r * 12 + i], c = pub[k], lg = o.laugh ? sstep(o.laugh + hash(k, 3) * 0.3, o.laugh + 0.2 + hash(k, 3) * 0.3, t) : 0;
    guy(c, t + k, 'cine', x, z, { yaw: Math.PI + (hash(k, 9) - 0.5) * 0.2, y: seatY(c, y + 0.48), sit: 1, expr: lg > 0.5 ? 'happy' : (o.shock ? 'shock' : 'neutral'), mouth: lg > 0.5 ? 0.45 + 0.3 * Math.abs(Math.sin(t * 13 + k)) : 0, headRoll: lg * 0.14 * Math.sin(t * 10 + k), lean: lg * (0.12 + 0.1 * Math.sin(t * 9 + k)), headPitch: lg * -0.15,
      pose: lg > 0.5 && k % 3 === 0 ? 'cheer' : 'idle' }); if (lg > 0.5 && k % 3 === 1) reach(c, -1, bellyW(c)); }); }
  function cinemaLife(t, cheer) { bulbs.forEach((b, i) => { b.material.color.set((i + Math.floor(t * 6)) % 3 ? '#ffe08a' : '#fff8e0'); });
    QUEUE.forEach(([x, z], i) => { const p = pub[i % pub.length], up = cheer && hash(i, 91) > 0.3; guy(p, t + i, 'cineExt', x, z, { yaw: (up ? -0.25 : -Math.PI / 2 + 0.85) + (hash(i, 92) - 0.5) * 0.6, pose: up ? 'cheer' : (i % 3 ? 'idle' : 'talk'), talk: up ? 0 : 1, expr: up ? 'happy' : (i % 2 ? 'happy' : 'neutral'), mouth: up ? 0.6 + 0.3 * Math.sin(t * 8 + i) : talkM(t + i, 0.6), headYaw: (hash(i, 93) - 0.5) * 0.6 }); }); }
  // the queue at the cabins
  const QQ = [[3.75, -1.85], [4.3, -1.25], [4.9, -0.7], [5.45, -0.1], [6.05, 0.45]];
  function queue(t, o = {}) { QQ.forEach(([x, z], i) => { if (o.skip === i) return; const c = crew[i], hop = Math.abs(Math.sin(t * (5 + i) + i)) * 0.05 * (i % 2);
    const fc = i ? QQ[i - 1] : [3.75, -3], sh = (o.shift || 0) * (i ? 1 : 0); guy(c, t + i, 'camp', lerp(x, fc[0], sh * 0.75), lerp(z, fc[1], sh * 0.75), { y: hop, face: fc, expr: i % 2 ? 'tired' : 'sad', sick: 0.75, headPitch: 0.15, headYaw: i % 2 ? 0.55 : 0.15 * Math.sin(t * 2 + i), roll: 0.06 * Math.sin(t * 6 + i), walk: o.shift && i ? sstep(0, 0.3, o.shift) * (1 - sstep(0.7, 1, o.shift)) : 0 }); clutch(c, 1); }); }

  // ---------------------------------------------------------------- shots
  const pi = Math.PI, FY = yawTo(...SPC, 0, 0);
  const CL = [0.6, 0.7], CLY = yawTo(...CL, ...CAMP_);
  const FD = [4.62, 4.8], FD2 = [4.7, 4.1], FDY2 = yawTo(...FD2, ...SPC), MID = [4.31, 1.4, 5.1], MID2 = [4.35, 1.4, 4.75];
  const clapIn = (t, snap) => { guy(crew[0], t, 'souk', ...CL, { yaw: CLY, expr: 'happy', headPitch: 0.05 }); place(clapS, front(crew[0], 0.46, 0, -0.8), CLY); const st = clapS.userData.stick; st.rotation.z = 0.5 * (1 - sstep(snap, snap + 0.07, t)); clapS.updateMatrixWorld(true);
    reach(crew[0], -1, clapS.localToWorld(V(-0.17, 0.1, 0.02))); reach(crew[0], 1, st.localToWorld(V(0.3, 0.02, 0.03))); };
  const CLT = [CL[0] + 0.2 * Math.sin(CLY), 1.3, CL[1] + 0.2 * Math.cos(CLY)];
  const shots = {
    // the most famous scene of the films: in the market, a giant swordsman spins his blade at you, the crowd roars (low angle, push in)
    hook: { set: 'souk', cap: 0.86, hand: 0.004, cam: cams('souk', [mv([0, 1.95, -1.8], { d: 4.1, yaw: -0.4, pitch: -0.22, fov: 52, sy: 0.42, sx: 0.62 }, [0, 1.95, -1.8], { d: 3.4, yaw: -0.2, pitch: -0.26 })]),
      act(c) { const t = c.t; swordsman(swd, swordS, t, 'souk', ...SWD, { expr: 'angry', mouth: 0.45 + 0.25 * Math.abs(Math.sin(t * 4)), speed: 8, free: 'up' }); market(t, { mood: 'cheer' });
        swd.root.updateMatrixWorld(true); if ((t * 1.3) % 1 < 0.2) spr('spark', swordS.userData.inner.localToWorld(V(0.06, 0.8, 0)), 0.3 * (1 - ((t * 1.3) % 1) / 0.2), { add: true, rot: t * 4 });
        c.focus = headW(swd); } },
    // ...was born from diarrhoea: you, the hero, grab your belly; you go green (punch in on the word)
    hookb: { set: 'souk', cap: 0.86, cam: cams('souk', [{ t1: 2.95, ...mv([0, 1.45, 2.0], { d: 2.6, yaw: pi + 0.32, pitch: 0.0, fov: 44, sx: 0.6, sy: 0.46 }, [0, 1.45, 2.0], { d: 2.3, yaw: pi + 0.25 }), ease: 'out' },
      { t1: 3.76, ...mv([0, 1.2, 2.0], { d: 2.05, yaw: pi + 0.18, pitch: 0.0, fov: 44, sy: 0.5 }, [0, 1.2, 2.0], { d: 1.85, yaw: pi + 0.12 }, { roll: 0.05, rollTo: 0.09 }), ease: 'out' }]),
      act(c) { const t = c.t, g = sstep(2.4, 2.9, t); you(t, 'souk', ...FORD, { yaw: pi, expr: t < 2.55 ? 'smirk' : t < 2.98 ? 'tired' : 'shock', mouth: t > 2.98 ? 0.1 : 0, sick: 0.15 + 0.75 * g, look: [0, t > 2.98 ? 0.4 : 0], headPitch: t > 2.98 ? 0.12 : 0, lean: 0.12 * g });
        clutch(ford, sstep(2.4, 2.6, t)); gurgle(ford, t, 2.5, 2, 0.9); gurgle(ford, t, 2.98, 4, 1.3); if (t > 2.98) { sweat(ford, t); spr('excl', headW(ford).add(V(0.15, 0.62, 0)), 0.3 * sstep(2.98, 3.08, t)); c.shake = t < 3.15 ? 0.01 : 0; }
        c.focus = headW(ford); } },

    // you are Harrison Ford: in the camp the trailer door with the star swings open and you step out, touching your hat
    title: { set: 'camp', cap: 0.86, cam: cams('camp', [mv([-1.9, 1.35, 0.3], { d: 4.5, yaw: 0.55, pitch: -0.08, fov: 46, sy: 0.56 }, [-1.9, 1.35, 0.3], { d: 3.7, yaw: 0.38 })]),
      act(c) { const t = c.t, op = sstep(3.76, 4.1, t), u = sstep(4.0, 4.7, t); trlDoor.rotation.y = 1.9 * op;
        you(t, 'camp', -1.97 + 0.12 * u, lerp(-0.75, 0.45, u), { y: lerp(0.55, 0, sstep(4.15, 4.6, t)), yaw: 0.25 * u, walk: u > 0 && u < 1 ? 1 : 0, expr: 'smirk', look: [0.1, 0], headPitch: -0.05 });
        const tip = pulse(t, 4.75, 5.28, 0.15); if (tip > 0) reach(ford, -1, front(ford, 0.32, 0.22, 0.12).lerp(front(ford, 0.1, 0.3, -1.0), 1 - tip));
        c.focus = headW(ford); } },
    // 1980, the Lost Ark, Tunisia: a crane over the white town and its minaret down into the market... then the slate
    tun: { set: 'souk', cap: 0.86, cam: cams('souk', [{ t1: 7.2, pos: [13, 15, 17], to: [7.5, 6.0, 11.5], look: [-3, 5, -14], lookTo: [0, 1.4, -1.2], fov: 50, fovTo: 46, ease: 'io' },
      { t1: 8.96, ...mv(CLT, { d: 2.75, yaw: CLY - 0.15, pitch: 0.04, fov: 40, sy: 0.45 }, CLT, { d: 2.5, yaw: CLY - 0.05 }) }]),
      act(c) { const t = c.t; market(t); crewCorner(t, { all: true }); spielSit(t, { expr: 'happy', look: [0.2, 0] }); clapIn(t, 8.3);
        swordsman(swd, swordS, t, 'souk', ...SWD, { expr: 'neutral', mouth: 0, speed: 3, k: 0.4 }); you(t, 'souk', ...FORD, { yaw: pi, sick: 0.3, expr: 'tired' });
        c.focus = t < 7.2 ? W3('souk', 0, 1, 0) : clapS.position.clone(); } },
    // under a blazing sun: up at the sun over the arcade, the thermometer climbs, down to the crew fanning themselves
    tun2: { set: 'souk', cap: 0.86, cam: cams('souk', [{ pos: [1.0, 1.4, -0.7], to: [1.6, 1.55, -1.5], look: [1.57, 5.11, -6.61], lookTo: [1.35, 1.35, -5.0], fov: 56, fovTo: 50, ease: 'io' }]),
      act(c) { const t = c.t; thermoP.userData.red.scale.y = lerp(0.35, 1.0, sstep(9.1, 10.0, t)); if (t > 9.9) spr('spark', thermoP.localToWorld(V(0, 0.38, 0.05)), 0.4, { add: true, rot: t * 5 });
        guy(crew[1], t, 'souk', 0.75, -5.4, { face: [2.3, -1.5], pose: 'wave', expr: 'tired', sick: 0.2, headPitch: -0.2 });
        guy(crew[2], t + 3, 'souk', 2.05, -5.2, { face: [2.3, -1.5], expr: 'tired', headPitch: -0.1 }); reach(crew[2], -1, front(crew[2], 0.3, 0.05, -0.05 + 0.05 * Math.sin(t * 8)));
        you(t, 'souk', 1.4, -4.55, { face: [2.3, -1.5], expr: 'tired', sick: 0.5, headPitch: 0.15, lean: 0.08 }); reach(ford, -1, front(ford, 0.25, 0.4, 0.1 + 0.05 * Math.sin(t * 7)));
        for (const k of [crew[1], crew[2], ford]) sweat(k, t + k.seed);
        for (let i = 0; i < 8; i++) { const ph = (t * 0.6 + hash(i, 2)) % 1; spr('heat', W3('souk', -1 + hash(i, 3) * 5, 0.3 + ph * 2.6, -6.6 + hash(i, 4) * 0.8), 0.5, { op: 0.6 * Math.sin(ph * pi) }); }
        market(t, { skip: [1, 2, 3, 4, 5] }); c.focus = t < 9.9 ? thermoP.position.clone() : headW(ford); } },
    // almost the whole crew falls ill: tracking along the queue at the cabins; a door bursts open, one stumbles out, the next one rushes in
    sick: { set: 'camp', cap: 0.86, hand: 0.006, cam: cams('camp', [{ pos: [1.5, 3.0, 6.2], to: [3.0, 1.9, 2.5], look: [4.6, 1.0, -1.0], lookTo: [3.9, 1.15, -1.9], fov: 46, ease: 'io' }]),
      act(c) { const t = c.t, op = sstep(11.75, 11.9, t) * (1 - sstep(12.75, 12.85, t)); doors[1].rotation.y = -1.6 * op; if (t > 12.75 && t < 12.95) c.shake = 0.01;
        const run = sstep(12.1, 12.7, t); queue(t, { skip: 0, shift: sstep(12.4, 13.2, t) });
        if (t < 12.75) { guy(crew[0], t, 'camp', lerp(3.75, 3.75, run), lerp(-1.85, -2.9, run), { yaw: pi, run: run > 0 && run < 1 ? 1 : 0, expr: 'shock', sick: 0.8 }); clutch(crew[0]); }
        if (t > 11.8) { const u = sstep(11.85, 12.6, t); guy(crew[5], t, 'camp', lerp(3.75, 2.6, u), lerp(-2.7, -1.4, u), { yaw: lerp(0, -1.0, u), walk: u < 1 ? 1 : 0, expr: 'tired', sick: 0.9, roll: 0.12 * Math.sin(t * 7) }); clutch(crew[5], 0.8); }
        for (let i = 0; i < 6; i++) spr('fly', W3('camp', 3.8 + 0.5 * Math.sin(t * 3 + i), 2.3 + 0.2 * Math.sin(t * 5 + i * 2), -2.2 + 0.4 * Math.cos(t * 4 + i)), 0.08, { rot: Math.sin(t * 20 + i) });
        if (t > 11.85) burst('swirl', W3('camp', 3.75, 1.4, -2.3), t, 11.9, 5, { speed: 0.6, size: 0.18, grav: -0.2, life: 0.9, stagger: 0.06 });
        c.focus = headW(crew[2]); } },
    // ...except Spielberg: under his parasol, fresh as a daisy, humming; the queue behind him
    spiel: { set: 'camp', cap: 0.86, cam: cams('camp', [mv([1.2, 1.45, 2.4], { d: 2.6, yaw: -0.3, pitch: 0.06, fov: 46, sy: 0.4 }, [1.2, 1.45, 2.4], { d: 2.2, yaw: -0.2 })]),
      act(c) { const t = c.t; guy(spiel, t, 'camp', ...SPK, { yaw: 0, y: seatY(spiel, 0.55), sit: 1, expr: 'happy', mouth: 0.15, headRoll: 0.1 * Math.sin(t * 6), pose: 'wave' }); queue(t);
        burst('note', headW(spiel).add(V(0.3, 0.3, 0)), t, 13.35, 3, { speed: 0.5, spread: 0.4, size: 0.16, grav: -0.3, life: 0.8, stagger: 0.18 }); c.focus = headW(spiel); } },
    // ...who only eats tins from England: a forkful from a tin, then down to the crate with the flag
    spiel2: { set: 'camp', cap: 0.86, cam: (() => { const a = aim([1.2, 1.25, 2.4], { d: 2.3, yaw: 0.2, pitch: 0.02, fov: 42, sy: 0.36 }), b = aim([1.2, 1.25, 2.4], { d: 2.05, yaw: 0.28, pitch: 0.02, fov: 42, sy: 0.36 }), d = aim([2.0, 0.6, 2.6], { d: 1.75, yaw: -0.3, pitch: 0.2, fov: 44, sy: 0.52 }), e = aim([2.0, 0.6, 2.6], { d: 1.55, yaw: -0.36, pitch: 0.2, fov: 44, sy: 0.52 });
        return cams('camp', [P(15.05, a, b, 'out'), P(15.75, b, d, 'io'), P(16.44, d, e, 'out')]); })(),
      act(c) { const t = c.t, bite = pulse(t, 14.35, 14.95, 0.15), grab = sstep(15.5, 16.1, t);
        guy(spiel, t, 'camp', ...SPK, { yaw: 0, y: seatY(spiel, 0.55), sit: 1, expr: 'happy', mouth: bite > 0.6 ? 0.45 : 0.15 * Math.abs(Math.sin(t * 9)), look: [0, 0.3 * (1 - bite)] });
        holdIn(spiel, tinP, 1, { f: 0.38, r: 0.16, dy: -0.55 }); tinP.userData.lid.visible = false;
        const fk = front(spiel, 0.38, 0.12, -0.5).lerp(front(spiel, 0.46, 0.02, -0.2), bite); if (grab > 0) fk.lerp(W3('camp', UKC[0] - 0.05, 0.95, UKC[1]), grab); place(forkP, fk, 0, { rx: -0.4 - bite * 0.6 }); reach(spiel, -1, fk);
        queue(t); c.focus = t < 15.2 ? headW(spiel) : W3('camp', ...UKC.slice(0, 1), 0.5, UKC[1]); } },

    // that day it is the big fight in the market: a wide crane down over the square, the crowd, the camera, the crew
    plan: { set: 'souk', cap: 0.86, cam: cams('souk', [{ pos: [-8.5, 8.5, 11.5], to: [-5.0, 2.5, 8.2], look: [0.6, 0.5, -3], lookTo: [0.3, 1.4, -0.8], fov: 50, fovTo: 46, ease: 'io' }]),
      act(c) { const t = c.t; market(t); crewCorner(t, { all: true }); spielSit(t, { expr: 'neutral', pose: 'talk', talk: 1, mouth: talkM(t, 0.5) }); clapIn(t, 99);
        swordsman(swd, swordS, t, 'souk', ...SWD, { expr: 'smirk', mouth: 0, speed: 4, k: 0.6 }); you(t, 'souk', ...FORD, { yaw: pi, sick: 0.35, expr: 'tired' }); reach(ford, 1, front(ford, 0.12, -0.3, 0.2));
        c.focus = W3('souk', 0, 1.3, 0); } },
    // Spielberg searched the world for the best swordsman: he presents him... the swordsman flourishes (pan to a low angle)
    sword: { set: 'souk', cap: 0.86, cam: (() => { const a = aim([-1.5, 1.5, -0.6], { d: 2.7, yaw: 0.55, pitch: 0.03, fov: 44, sy: 0.42 }), b = aim([-1.5, 1.5, -0.6], { d: 2.45, yaw: 0.45, pitch: 0.03, fov: 44, sy: 0.42 }),
        d = aim([0, 2.0, -1.8], { d: 3.8, yaw: -0.3, pitch: -0.2, fov: 48, sy: 0.42, sx: 0.62 }), e = aim([0, 2.0, -1.8], { d: 3.6, yaw: -0.12, pitch: -0.24, fov: 48, sy: 0.42, sx: 0.62 });
        return cams('souk', [P(19.9, a, b, 'out'), P(20.45, b, d, 'io'), P(21.72, d, e, 'out')]); })(),
      act(c) { const t = c.t, fl = sstep(20.4, 20.6, t);
        guy(spiel, t, 'souk', -1.5, -0.6, { yaw: 0.5, pose: 'talk', talk: 1, expr: 'happy', mouth: talkM(t, 0.8), headYaw: t > 20.2 ? 0.5 : 0 }); reach(spiel, 1, front(spiel, 0.45, -0.55, -0.45));
        swordsman(swd, swordS, t, 'souk', ...SWD, { expr: fl > 0.5 ? 'angry' : 'smirk', mouth: fl > 0.5 ? 0.5 : 0, speed: lerp(3, 9, fl), k: lerp(0.4, 1.2, fl), dy: 0.25 * fl, free: fl > 0.5 ? 'up' : 'hip' });
        if (t > 20.45) { swd.root.updateMatrixWorld(true); spr('spark', swordS.userData.inner.localToWorld(V(0.06, 0.82, 0)), 0.45 * pulse(t, 20.5, 21.0, 0.1), { add: true, rot: t * 4 }); }
        market(t, { mood: t > 20.5 ? 'cheer' : 'watch' }); c.focus = t < 20.2 ? headW(spiel) : headW(swd); } },
    // and you have to disarm him with your whip: your hand on the handle... then the lash wraps the blade and yanks it away (rehearsal)
    whip: { set: 'souk', cap: 0.86, cam: cams('souk', [{ t1: 22.85, ...mv([0, 1.3, 1.0], { d: 2.0, yaw: pi - 0.5, pitch: 0.0, fov: 44, sy: 0.38 }, [0, 1.3, 1.0], { d: 1.75, yaw: pi - 0.4 }), ease: 'out' },
      { t1: 24.4, ...mv([0, 1.3, -0.25], { d: 6.4, yaw: pi / 2 + 0.36, pitch: 0.06, fov: 46, sy: 0.46 }, [0, 1.3, -0.2], { d: 6.0, yaw: pi / 2 + 0.26 }), ease: 'io' }]),
      act(c) { const t = c.t, wind = sstep(22.95, 23.25, t), lash = sstep(23.25, 23.52, t), yank = sstep(23.52, 23.75, t);
        you(t, 'souk', 0, 0.9, { yaw: pi, whip: true, expr: t < 22.85 ? 'smirk' : 'angry', sick: 0.3, headPitch: t < 22.85 ? 0.1 : 0, headYaw: t < 22.85 ? 0 : -0.25 });
        let hand = front(ford, 0.4, 0.15, -0.45); if (t > 22.9) hand = front(ford, 0.4, 0.15, -0.45).lerp(front(ford, -0.15, 0.3, 0.1), wind).lerp(front(ford, 0.55, 0.2, -0.5), lash).lerp(front(ford, 0.15, 0.25, -0.45), yank);
        reach(ford, -1, hand); const H = (() => { ford.root.updateMatrixWorld(true); return whipH.localToWorld(V(0, -0.17, 0)); })();
        const held = t < 23.53; swordsman(swd, swordS, t, 'souk', 0, -0.9, { expr: held ? 'smirk' : 'shock', mouth: 0, speed: held ? 2 : 0, k: 0.3, sword: held, free: 'hip', headPitch: held ? 0 : 0.2 });
        if (!held) reach(swd, -1, front(swd, 0.45, 0.3, -0.35));
        swd.root.updateMatrixWorld(true); const B = held ? swordS.userData.inner.localToWorld(V(0.05, 0.5, 0)) : null;
        if (held) { if (t < 22.9) whip(H, H, 0, t, { back: V(0, 0, 0.3) }); else whip(H, B, lash, t, { back: V(0, 0, 1), arc: 0.9 }); }
        else { const u = sstep(23.53, 23.95, t), A = W3('souk', 0.1, 1.9, -0.6), E = W3('souk', 0.35, 0.7, 0.4), S = A.clone().lerp(E, u); S.y += Math.sin(u * pi) * 0.9;
          if (u < 1) place(swordW, S, 0, { rx: -t * 14, rz: 0.3 }); else place(swordW, E, 0.4, { rx: pi + 0.25, rz: 0.1 });
          whip(H, u < 0.6 ? S : E.clone().add(V(0, 0.2, 0)), u < 0.6 ? 1 : 1 - sstep(0.6, 1, u), t, { back: V(0, 0, -0.4) }); if (u >= 1) burst('smoke', W3('souk', 0.35, 0.05, 0.4), t, 23.96, 6, { speed: 0.6, size: 0.25, grav: -0.2, col: '#e8d4a8', life: 0.6 }); }
        if (t > 23.5 && t < 23.85) spr('zas', W3('souk', 0.1, 1.95, -0.7), 0.55 * sstep(23.5, 23.56, t), { rot: -0.15 });
        guy(crew[3], t, 'souk', -3.0, -1.0, { face: [0, 0], expr: t > 23.55 ? 'happy' : 'neutral', pose: t > 23.6 ? 'cheer' : 'idle' }); guy(spiel, t, 'souk', -3.2, 0.6, { face: [0, -0.2], expr: t > 23.55 ? 'happy' : 'neutral', pose: t > 23.6 ? 'cheer' : 'hips' });
        c.focus = t < 22.85 ? H : W3('souk', 0, 1.2, -0.3); } },
    // shooting it would take three days: the storyboard, DAY 1, DAY 2, DAY 3; the director taps the third
    days: { set: 'souk', cap: 0.9, cam: cams('souk', [mv([-4.05, 1.45, 6.77], { d: 2.6, yaw: 0.1, pitch: 0.02, fov: 44, sy: 0.56 }, [-3.15, 1.45, 6.77], { d: 2.45, yaw: -0.08 })]),
      act(c) { const t = c.t, tap = sstep(25.25, 25.45, t) * (1 - 0.3 * Math.abs(Math.sin(t * 14)) * sstep(25.45, 25.6, t));
        guy(spiel, t, 'souk', -2.45, 7.2, { yaw: -0.85, expr: t > 25.4 ? 'sad' : 'neutral', pose: 'talk', talk: 1, mouth: talkM(t, 0.5), headYaw: -0.3 });
        const pt = W3('souk', -3.09, 1.5, 6.86).lerp(front(spiel, 0.3, 0.25, -0.6), 1 - tap); holdIn(spiel, pencilP, -1, { f: 0.3, r: 0.25, dy: -0.6 }); reach(spiel, -1, pt); place(pencilP, pt.clone().add(V(0.04, 0.02, 0.03)), 0, { rz: 0.9, rx: -0.4 });
        market(t); c.focus = W3('souk', -3.6, 1.45, 6.77); } },

    // but you have dysentery: on a crate in the shade, green, hugging your belly (dolly zoom on the word)
    you: { set: 'souk', cap: 0.86, cam: cams('souk', [mv([-5.0, 1.3, 3.3], { d: 2.9, yaw: 1.87, pitch: 0.05, fov: 32, sy: 0.42 }, [-5.0, 1.3, 3.3], { d: 1.7, yaw: 1.87, fov: 52 })]),
      act(c) { const t = c.t; you(t, 'souk', ...CRATE, { yaw: 1.87, y: seatY(ford, 0.47), sit: 1, expr: 'tired', sick: 0.85, lean: 0.18 + 0.05 * Math.sin(t * 2), headPitch: 0.12, look: [0, 0.2] }); clutch(ford);
        gurgle(ford, t, 26.35, 2, 0.9); gurgle(ford, t, 27.0, 4, 1.3); sweat(ford, t, 2);
        for (let i = 0; i < 2; i++) spr('fly', headW(ford).add(V(0.45 * Math.sin(t * 4 + i * 3), 0.45 + 0.1 * Math.sin(t * 7 + i), 0.45 * Math.cos(t * 4 + i * 3))), 0.08, { rot: Math.sin(t * 25 + i) });
        market(t); c.focus = headW(ford); } },
    // and you can barely stand: you get up, wobble, your knees give way, you grab a pole (hand-held, dutch angle)
    you2: { set: 'souk', cap: 0.86, hand: 0.012, cam: cams('souk', [mv([-5.0, 1.2, 3.0], { d: 2.9, yaw: 1.87 - 0.5, pitch: -0.16, fov: 46, sy: 0.42 }, [-4.95, 1.1, 2.9], { d: 2.5, yaw: 1.87 - 0.25 }, { roll: 0.1, rollTo: -0.12, ease: 'io' })]),
      act(c) { const t = c.t, up = sstep(27.8, 28.3, t), kn = sstep(28.85, 29.15, t), grab = sstep(28.7, 29.0, t);
        you(t, 'souk', -5.0, lerp(3.3, 3.0, up), { yaw: 1.87, y: lerp(seatY(ford, 0.47), 0, up), sit: 1 - up, kneel: 0.55 * kn, expr: kn > 0.5 ? 'dizzy' : 'tired', sick: 0.85, roll: up * (0.14 * Math.sin(t * 4.5)) * (1 - 0.6 * kn), lean: 0.15 });
        reach(ford, -1, bellyW(ford, 0.06)); if (grab > 0) reach(ford, 1, front(ford, 0.1, -0.3, -0.9).lerp(W3('souk', -4.43, 1.25 - 0.25 * kn, 2.62), grab)); else reach(ford, 1, front(ford, 0.25, -0.45, -0.7 + 0.15 * Math.sin(t * 6)));
        if (kn > 0.5) for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; spr('star', headW(ford).add(V(Math.cos(a) * 0.4, 0.45, Math.sin(a) * 0.4)), 0.13); }
        sweat(ford, t, 2); gurgle(ford, t, 28.4, 2, 0.8); market(t); c.focus = headW(ford); } },
    // so you go to Spielberg: you cross to his chair, holding your belly, and tap him on the shoulder
    idea: { set: 'souk', cap: 0.86, cam: cams('souk', [mv(MID, { d: 3.9, yaw: -2.25, pitch: -0.04, fov: 48, sy: 0.42 }, MID, { d: 3.5, yaw: -2.38 })]),
      act(c) { const t = c.t, w = walkTo(t, 29.68, 30.22, [5.15, 4.3], FD), tap = pulse(t, 30.28, 30.8, 0.08);
        you(t, 'souk', w.x, w.z, { face: w.moving ? FD : SPC, walk: w.moving ? 1 : 0, expr: 'tired', sick: 0.7, lean: 0.1 }); reach(ford, 1, bellyW(ford, -0.06));
        if (tap > 0) reach(ford, -1, front(ford, 0.3, 0.35, -0.55).lerp(headW(spiel).add(V(0.24, -0.48, -0.18)).add(V(0, 0.04 * Math.sin(t * 30), 0)), tap));
        spielSit(t, { expr: t > 30.5 ? 'neutral' : 'happy', headYaw: -0.75 * sstep(30.45, 30.7, t), pose: 'idle' }); crewCorner(t); market(t);
        c.focus = headW(ford); } },
    // "what if I just shoot him?": you draw the revolver and hold it up by your face, grinning at us... his face
    idea2: { set: 'souk', cap: 0.86, cam: (() => { const H = [FD2[0], 1.45, FD2[1]], S = [SPC[0], 1.42, SPC[1]];
        const a = aim(H, { d: 3.0, yaw: FDY2 + 0.85, pitch: 0.02, fov: 42, sy: 0.42, sx: 0.64 }), b = aim(H, { d: 2.7, yaw: FDY2 + 0.75, pitch: 0.02, fov: 42, sy: 0.42, sx: 0.64 }),
          d = aim(S, { d: 2.05, yaw: -2.6, pitch: 0.03, fov: 42, sy: 0.42, sx: 0.6 }), e = aim(S, { d: 1.85, yaw: -2.66, pitch: 0.03, fov: 42, sy: 0.42, sx: 0.6 });
        return cams('souk', [P(32.55, a, b, 'out'), P(33.44, d, e, 'out')]); })(),
      act(c) { const t = c.t, dr = sstep(31.6, 31.85, t); const g = dr > 0.5;
        you(t, 'souk', ...FD2, { face: SPC, expr: 'smirk', sick: 0.55, gun: g, headYaw: 0.45 * sstep(31.4, 31.7, t), headRoll: 0.08 * Math.sin(t * 7), mouth: 0.1 });
        reach(ford, -1, front(ford, 0.05, 0.32, -1.0).lerp(front(ford, 0.2, 0.62, -0.35 + 0.04 * Math.sin(t * 5)), dr)); reach(ford, 1, bellyW(ford, -0.06));
        spielSit(t, { headYaw: -0.75, expr: t > 32.6 ? 'shock' : 'neutral', mouth: 0.1 }); if (t > 32.7) spr('q', headW(spiel).add(V(0.1, 0.62, 0)), 0.28 * sstep(32.7, 32.85, t), { rot: 0.1 * Math.sin(t * 6) });
        crewCorner(t); market(t); c.focus = t < 32.55 ? headW(ford) : headW(spiel); } },
    // he loves it: he jumps out of his chair laughing, arms up, a light bulb; you grin with the gun up (low two-shot)
    yes: { set: 'souk', cap: 0.86, cam: cams('souk', [mv(MID2, { d: 4.6, yaw: -2.38, pitch: -0.1, fov: 54, sy: 0.45 }, MID2, { d: 4.2, yaw: -2.45 })]),
      act(c) { const t = c.t, up = sstep(33.45, 33.75, t);
        guy(spiel, t, 'souk', SPC[0], SPC[1], { yaw: FY - 0.5 * up, y: lerp(seatY(spiel, 0.55), 0, up), sit: 1 - up, pose: up > 0.6 ? 'cheer' : 'idle', expr: 'happy', mouth: 0.5 + 0.3 * Math.abs(Math.sin(t * 12)), headRoll: 0.12 * Math.sin(t * 10) });
        spr('bulb', headW(spiel).add(V(0, 0.7, 0)), 0.36 * sstep(33.7, 33.85, t), { rot: 0.1 * Math.sin(t * 5) }); burst('star', headW(spiel).add(V(0, 0.7, 0)), t, 33.8, 6, { speed: 0.9, size: 0.12, grav: 0.4, life: 0.8 });
        you(t, 'souk', ...FD2, { yaw: FDY2 - 0.7, expr: 'happy', sick: 0.5, gun: true, mouth: 0.3, headYaw: -0.4 }); reach(ford, -1, front(ford, 0.25, 0.52, 0.0)); reach(ford, 1, bellyW(ford, -0.06));
        market(t); c.focus = headW(spiel); } },

    // action: the slate snaps in front of the swordsman
    take: { set: 'souk', cap: 0.86, cam: cams('souk', [mv(CLT, { d: 2.5, yaw: CLY - 0.3, pitch: -0.14, fov: 46, sy: 0.5 }, CLT, { d: 2.2, yaw: CLY - 0.22 })]),
      act(c) { const t = c.t; clapIn(t, 34.82); if (t > 34.82 && t < 34.95) c.shake = 0.008;
        swordsman(swd, swordS, t, 'souk', ...SWD, { expr: 'angry', mouth: 0.2, speed: 5, k: 0.6 }); market(t); c.focus = clapS.position.clone(); } },
    // the swordsman's show: an orbit round him; he spins the blade, throws it up and catches it, the crowd cheers
    twirl: { set: 'souk', cap: 0.86, cam: cams('souk', [mv([0, 1.7, -1.8], { d: 3.9, yaw: -0.65, pitch: -0.08, fov: 48, sy: 0.42, sx: 0.58 }, [0, 1.7, -1.8], { d: 3.5, yaw: 0.2 }, { ease: 'lin' })]),
      act(c) { const t = c.t, up = t > 36.05 && t < 36.65, x = 0.3 * Math.sin(t * 2.4);
        swordsman(swd, swordS, t, 'souk', x, -1.8, { yaw: 0.25 * Math.sin(t * 2.4), expr: 'smirk', mouth: 0.1, speed: 10, k: 1.2, sword: !up, free: 'up', hand: up ? front(swd, 0.35, 0.25, 0.05) : undefined });
        if (up) { const u = (t - 36.05) / 0.6; const Hh = handOf(swd, -1); place(swordW, Hh.add(V(0, Math.sin(u * pi) * 1.5 + 0.1, 0)), 0, { rz: u * 4 * pi }); }
        if (t > 36.65 && t < 36.85) { swd.root.updateMatrixWorld(true); spr('spark', swordS.userData.inner.localToWorld(V(0.06, 0.8, 0)), 0.4, { add: true }); }
        market(t, { mood: 'cheer' }); c.focus = headW(swd); } },
    // ...and you: bang. Bored, you draw and fire once
    bang: { set: 'souk', cap: 0.86, cam: cams('souk', [mv([0, 1.4, 2.0], { d: 2.7, yaw: pi - 1.25, pitch: -0.04, fov: 44, sy: 0.42, sx: 0.36 }, [0, 1.4, 2.0], { d: 2.35, yaw: pi - 1.15 })]),
      act(c) { const t = c.t, dr = sstep(37.6, 37.85, t), rec = pulse(t, 37.97, 38.2, 0.05);
        you(t, 'souk', ...FORD, { yaw: pi, expr: t < 37.55 ? 'bored' : 'smirk', sick: 0.45, gun: dr > 0.4, headYaw: t < 37.5 ? 0.25 : 0, look: [t < 37.5 ? 0.3 : 0, 0] });
        reach(ford, -1, front(ford, 0.05, 0.32, -1.0).lerp(W3('souk', 0.38, 1.08 + 0.2 * rec, 1.45), dr)); reach(ford, 1, bellyW(ford, -0.06));
        const k = bang(t, 37.97, { dy: 0.2 * (1 - rec) }); if (k > 0) c.shake = 0.022 * k;
        crewCorner(t); spielSit(t, { expr: 'happy' }); c.focus = headW(ford); } },
    // one shot and it's over: the swordsman topples like a tree, the sword sticks in the ground; you blow on the barrel and hurry off
    fall: { set: 'souk', cap: 0.86, cam: cams('souk', [{ t1: 39.55, ...mv([0, 1.2, -2.4], { d: 4.7, yaw: 1.0, pitch: 0.06, fov: 46, sy: 0.5 }, [0, 1.0, -2.6], { d: 4.3, yaw: 0.9 }), ease: 'out' },
      { t1: 40.36, ...mv([0, 1.45, 2.0], { d: 2.3, yaw: pi + 0.45, pitch: 0.02, fov: 44, sy: 0.42 }, [-0.2, 1.45, 2.05], { d: 2.5, yaw: pi + 0.6 }), ease: 'io' }]),
      act(c) { const t = c.t, k = sstep(38.85, 39.35, t), dn = k * k, bounce = t > 39.35 ? 0.06 * Math.sin((t - 39.35) * 18) * Math.exp(-(t - 39.35) * 8) : 0;
        swordsman(swd, swordS, t, 'souk', ...SWD, { expr: t < 39.3 ? 'shock' : 'dizzy', mouth: 0.1, sword: false, tilt: -1.45 * dn + bounce, headPitch: t < 38.85 ? 0.35 : 0, free: 'hip' }); reach(swd, -1, front(swd, 0.3, 0.45, -0.3));
        if (t > 39.35) { for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; spr('star', headW(swd).add(V(Math.cos(a) * 0.45, 0.3, Math.sin(a) * 0.45)), 0.14); } burst('smoke', W3('souk', 0, 0.1, -3.2), t, 39.36, 10, { speed: 0.9, size: 0.35, grav: -0.1, col: '#e8d4a8', life: 0.9 }); }
        { const u = sstep(38.7, 39.3, t), A = W3('souk', 0.35, 2.2, -1.3), E = W3('souk', 0.95, 0.68, -1.2), S = A.clone().lerp(E, u); S.y += Math.sin(u * pi) * 1.2; if (t > 38.7) { if (u < 1) place(swordW, S, 0, { rz: t * 12 }); else place(swordW, E, 0.6, { rx: pi + 0.2, rz: 0.15 }); } }
        market(t, { mood: t > 39.3 ? 'laugh' : 'shock', back: 0.7 * k });
        const blow = pulse(t, 39.55, 39.95, 0.08), off = walkTo(t, 40.0, 40.36, FORD, [-0.6, 2.2]);
        you(t, 'souk', off.x, off.z, { yaw: t < 40.0 ? pi : -pi / 2 - 0.4, walk: off.moving ? 1 : 0, expr: blow > 0.5 ? 'smirk' : 'tired', sick: 0.6, gun: t < 39.95, mouth: blow > 0.5 ? 0.12 : 0 });
        if (t < 39.95) { reach(ford, -1, front(ford, 0.2, 0.35, -0.15)); if (blow > 0.3) burst('smoke', muzzle(), t, 39.6, 3, { speed: 0.3, size: 0.1, grav: -0.4, life: 0.5, stagger: 0.1 }); } else reach(ford, -1, bellyW(ford, 0.06));
        reach(ford, 1, bellyW(ford, -0.06)); if (t > 39.95) gurgle(ford, t, 39.98, 3, 1);
        c.focus = t < 39.55 ? headW(swd) : headW(ford); } },

    // in the cinemas the public falls about laughing: the beam over the heads, the joke on the screen... the faces in the light
    cinema: { set: 'cine', cap: 0.86, cam: (() => { const b = aim([0, 1.5, -0.2], { d: 6.2, yaw: pi - 0.5, pitch: 0.28, fov: 50, sy: 0.5 }), e = aim([0, 1.5, -0.2], { d: 5.6, yaw: pi - 0.42, pitch: 0.26, fov: 50, sy: 0.5 });
        return cams('cine', [{ t1: 41.45, pos: [0.8, 2.5, 5.6], to: [0.4, 2.4, 4.4], look: [0, 3.2, -8.6], lookTo: [0, 3.4, -8.6], fov: 50, ease: 'out' }, P(42.88, b, e, 'out')]); })(),
      act(c) { const t = c.t; scrD.draw(t > 40.75 ? 'b' : 'a', screenDraw(t > 40.75 ? 1 : 0)); audience(t, { laugh: 41.6 }); beam.visible = true;
        light(W3('cine', 0, 3.4, -7), '#e8f0ff', 2.6 + 0.4 * Math.sin(t * 23) * Math.sin(t * 7), 18);
        for (let i = 0; i < 16; i++) { const ph = (t * 0.05 + hash(i, 4)) % 1; spr('glow', W3('cine', -1.5 + hash(i, 5) * 3, 3.2 + hash(i, 6) * 2.4, 8 - ph * 15), 0.05, { add: true, op: 0.5 }); }
        if (t > 41.8) burst('pop', W3('cine', 0.2, 2.0, -0.2), t, 41.85, 14, { speed: 1.4, size: 0.1, grav: 2.0, life: 1.0, stagger: 0.03 });
        c.focus = t < 41.45 ? W3('cine', 0, 3.4, -8.6) : W3('cine', 0, 1.6, -1); } },
    // nobody saw it coming: two faces, a frozen gasp... then they explode laughing and the popcorn flies
    cinema2: { set: 'cine', cap: 0.86, hand: 0.008, cam: cams('cine', [mv([0, 1.68, -2.2], { d: 2.9, yaw: pi + 0.12, pitch: 0.02, fov: 42, sy: 0.42 }, [0, 1.68, -2.2], { d: 2.55, yaw: pi + 0.04 })]),
      act(c) { const t = c.t; scrD.draw('b', screenDraw(1)); beam.visible = true; audience(t, { laugh: 43.25, shock: t < 43.25 }); light(W3('cine', 0, 3.4, -7), '#e8f0ff', 2.6 + 0.4 * Math.sin(t * 23), 18);
        const man = pub[1]; if (t < 43.4) { holdIn(man, bucketP, 1, { f: 0.35, r: 0.12, dy: -0.85 }); } else { const u = sstep(43.4, 43.9, t); place(bucketP, headW(man).add(V(0.15, 0.2 + Math.sin(u * pi) * 0.5, -0.1)), 0, { rz: u * 3 }); }
        if (t > 43.42) burst('pop', headW(man).add(V(0.1, 0.3, 0)), t, 43.45, 18, { speed: 1.3, size: 0.09, grav: 1.6, life: 0.8, stagger: 0.015 });
        if (t > 43.5) spr('sweat', headW(pub[2]).add(V(-0.28, 0.0, -0.2)), 0.08, { col: '#bfe6ff' });
        c.focus = headW(man); } },
    // and it is the top grosser of 1981: a crane from the queue up to the marquee
    record: { set: 'cineExt', cap: 0.86, cam: cams('cineExt', [{ pos: [0.4, 3.2, 9.5], to: [1.2, 2.2, 12.5], look: [0, 4.2, -1.7], lookTo: [0, 3.0, -1.7], fov: 46, fovTo: 48, ease: 'io' }]),
      act(c) { const t = c.t; cinemaLife(t, t > 45.3); light(W3('cineExt', 0, 3.6, -0.6), '#ffe0a0', 2.2, 10); c.focus = W3('cineExt', 0, 3.0, -1); } },

    // three years later, The Temple of Doom: a jungle temple at night, torches; you walk in through the vines
    temple: { set: 'temple', cap: 0.86, cam: cams('temple', [{ pos: [0.9, 1.3, 9.8], to: [0.3, 1.6, 6.8], look: [0, 2.6, -5], lookTo: [0, 2.0, -4], fov: 50, fovTo: 46, ease: 'io' }]),
      act(c) { const t = c.t, w = walkTo(t, 48.0, 50.12, [0.6, 6.3], [0.15, 3.8]); torches(t);
        you(t, 'temple', w.x, w.z, { yaw: pi, walk: w.moving ? 1 : 0, expr: 'neutral' });
        for (let i = 0; i < 5; i++) { const ph = (t * 0.25 + hash(i, 7)) % 1; spr('leaf', W3('temple', (i % 2 ? 1 : -1) * (0.8 + hash(i, 8)), 3.2 - ph * 3.2, 7.4 - hash(i, 9)), 0.28, { rot: t * 2 + i, op: Math.sin(ph * pi) }); }
        c.focus = headW(ford); } },
    // they put two swordsmen in front of you: from your eye line, two blades step out of the dark doorway and spin in time
    temple2: { set: 'temple', cap: 0.86, cam: cams('temple', [{ pos: [0.2, 0.9, 4.7], to: [0.1, 0.95, 4.1], look: [0, 1.75, -1.0], lookTo: [0, 1.75, -1.0], fov: 52, ease: 'io' }]),
      act(c) { const t = c.t; torches(t); const a = walkTo(t, 50.12, 50.85, [-0.7, -2.7], T1), b = walkTo(t, 50.12, 50.85, [0.7, -2.7], T2), sp = sstep(50.85, 51.1, t);
        swordsman(swdA, swordA, t, 'temple', a.x, a.z, { yaw: 0.15, walk: a.moving ? 1 : 0, expr: 'smirk', mouth: 0.1, speed: lerp(2, 9, sp), k: lerp(0.3, 1.2, sp), free: sp > 0.5 ? 'up' : 'hip' });
        swordsman(swdB, swordB, t, 'temple', b.x, b.z, { yaw: -0.15, walk: b.moving ? 1 : 0, expr: 'angry', mouth: 0.2, side: 1, speed: lerp(2, 9, sp), k: lerp(0.3, 1.2, sp), ph: pi, free: sp > 0.5 ? 'up' : 'hip' });
        if (t > 50.9) for (const [sw, s] of [[swordA, swdA], [swordB, swdB]]) { s.root.updateMatrixWorld(true); spr('spark', sw.userData.inner.localToWorld(V(0.06, 0.8, 0)), 0.35 * pulse(t, 50.95, 51.5, 0.1), { add: true }); }
        c.focus = W3('temple', 0, 1.8, -0.9); } },
    // you smile, like last time... and your hand goes for the gun (from your face down to the holster)
    temple3: { set: 'temple', cap: 0.86, cam: (() => { const a = aim([0, 1.5, 2.4], { d: 1.8, yaw: pi + 0.28, pitch: 0.02, fov: 42, sy: 0.42 }), b = aim([0, 1.5, 2.4], { d: 1.6, yaw: pi + 0.2, pitch: 0.02, fov: 42, sy: 0.42 }),
        d = aim([0, 1.45, 2.4], { d: 2.0, yaw: pi - 0.4, pitch: 0.02, fov: 42, sy: 0.4 }), e = aim([0.3, 0.8, 2.4], { d: 1.3, yaw: pi - 0.65, pitch: 0.18, fov: 42, sy: 0.5 });
        return cams('temple', [P(53.85, a, b, 'out'), { ...P(55.51, d, e, 'io') }]); })(),
      act(c) { const t = c.t, hk = sstep(54.0, 55.3, t); torches(t);
        you(t, 'temple', ...TF, { yaw: pi, expr: 'smirk', mouth: 0.08, headRoll: 0.08 * Math.sin(t * 3), headPitch: -0.05 + 0.06 * pulse(t, 53.0, 53.6, 0.15), look: [0, 0] });
        reach(ford, -1, front(ford, 0.05, 0.36, -1.0).lerp(W3('temple', 0.36, 0.95 + 0.03 * Math.sin(t * 12) * hk, 2.45), hk)); reach(ford, 1, front(ford, 0.05, -0.36, -1.0));
        swordsman(swdA, swordA, t, 'temple', ...T1, { yaw: 0.15, expr: 'smirk', speed: 8, free: 'up' }); swordsman(swdB, swordB, t, 'temple', ...T2, { yaw: -0.15, expr: 'angry', side: 1, speed: 8, ph: pi, free: 'up' });
        c.focus = t < 53.85 ? headW(ford) : W3('temple', 0.3, 0.8, 2.4); } },
    // ...and the holster is empty: your hand pats it, a moth flies out; your face (dolly zoom)
    end: { set: 'temple', cap: 0.86, cam: cams('temple', [{ t1: 56.15, ...mv([0.3, 0.75, 2.4], { d: 1.0, yaw: pi - 0.7, pitch: 0.14, fov: 40, sy: 0.5 }, [0.3, 0.75, 2.4], { d: 0.88, yaw: pi - 0.62 }), ease: 'out' },
      { t1: 57.39, ...mv([0, 1.5, 2.4], { d: 2.7, yaw: pi + 0.1, pitch: 0.02, fov: 30, sy: 0.42 }, [0, 1.5, 2.4], { d: 1.55, yaw: pi + 0.08, fov: 50 }), ease: 'io' }]),
      act(c) { const t = c.t, pat = Math.abs(Math.sin((t - 55.6) * 14)) * sstep(55.6, 55.7, t) * (1 - sstep(56.05, 56.15, t)); torches(t);
        you(t, 'temple', ...TF, { yaw: pi, empty: true, expr: t < 56.2 ? 'smirk' : 'shock', mouth: t > 56.2 ? 0.1 : 0.05, look: [0, t > 56.2 ? 0.45 : 0], headPitch: t > 56.2 ? 0.1 : 0 });
        reach(ford, -1, W3('temple', 0.36, 0.86 + 0.07 * pat, 2.45)); reach(ford, 1, front(ford, 0.05, -0.36, -1.0));
        if (t > 55.85) { const a = t - 55.85; spr('moth', W3('temple', 0.36 + 0.25 * a + 0.04 * Math.sin(t * 20), 0.86 + 0.5 * a, 2.45 - 0.35 * a), 0.12, { rot: 0.4 * Math.sin(t * 30) }); }
        if (t > 56.22) { sweat(ford, t, 2); spr('excl', headW(ford).add(V(0.0, 0.66, 0)), 0.32 * sstep(56.22, 56.32, t)); }
        swordsman(swdA, swordA, t, 'temple', ...T1, { yaw: 0.15, expr: 'smirk', speed: 8, free: 'up' }); swordsman(swdB, swordB, t, 'temple', ...T2, { yaw: -0.15, expr: 'angry', side: 1, speed: 8, ph: pi, free: 'up' });
        c.focus = t < 56.15 ? W3('temple', 0.3, 0.8, 2.4) : headW(ford); } },
    // this time... you'll have to fight: you gulp, then raise your fists; the camera cranes up and away over the courtyard
    end2: { set: 'temple', cap: 0.86, cam: cams('temple', [{ t1: 58.4, ...mv([0, 1.5, 2.4], { d: 1.9, yaw: pi - 0.2, pitch: 0.02, fov: 44, sy: 0.42 }, [0, 1.5, 2.4], { d: 1.75, yaw: pi - 0.12 }), ease: 'out' },
      { t1: 60.8, pos: [1.6, 2.4, 5.6], to: [3.0, 4.4, 6.4], look: [0, 1.4, 0.4], lookTo: [0, 1.1, 1.3], fov: 46, fovTo: 48, ease: 'out' }]),
      act(c) { const t = c.t, fist = sstep(58.55, 58.85, t), adv = sstep(58.6, 60.8, t); torches(t);
        you(t, 'temple', 0, 2.4 + 0.05 * Math.sin(t * 9) * fist, { yaw: pi, empty: true, y: 0.04 * Math.abs(Math.sin(t * 8)) * fist, expr: t < 57.9 ? 'shock' : 'happy', mouth: t < 57.9 ? 0.1 : 0.2, headPitch: pulse(t, 57.5, 57.8, 0.1) * 0.15 });
        if (t < 58.5) { sweat(ford, t, 2); reach(ford, -1, front(ford, 0.05, 0.36, -1.0)); reach(ford, 1, front(ford, 0.05, -0.36, -1.0)); }
        else for (const s of [-1, 1]) reach(ford, s, front(ford, 0.32, (s < 0 ? 1 : -1) * 0.18, -0.35 + 0.03 * Math.sin(t * 9 + s)).lerp(front(ford, 0.05, (s < 0 ? 1 : -1) * 0.36, -1.0), 1 - fist));
        if (t < 57.75 && t > 57.45) spr('sweat', headW(ford).add(V(0, -0.5, 0.3)), 0.1);
        swordsman(swdA, swordA, t, 'temple', lerp(T1[0], -0.7, adv), lerp(T1[1], 0.4, adv), { yaw: 0.25, walk: adv > 0 && adv < 1 ? 1 : 0, expr: 'smirk', speed: 8, free: 'up' });
        swordsman(swdB, swordB, t, 'temple', lerp(T2[0], 0.7, adv), lerp(T2[1], 0.4, adv), { yaw: -0.25, walk: adv > 0 && adv < 1 ? 1 : 0, expr: 'angry', side: 1, speed: 8, ph: pi, free: 'up' });
        c.focus = headW(ford); } },
  };

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { ford, swd, spiel, people },
    frame(t) {
      nSpr = 0; nLight = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); s.scale.set(1, 1, 1); }
      for (const m of whipSegs) m.visible = false;
      for (const L of LIGHTS) L.intensity = 0;
      for (const p of props) { p.visible = false; p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      for (const p of people) { p.root.rotation.order = 'XYZ'; p.root.rotation.set(0, p.root.rotation.y, 0); p.torso.rotation.x = 0; p.headMesh.material.color.set(p.p.skin); }
      gunR.visible = false; whipH.visible = false; whipC.visible = true; holG.visible = true; beam.visible = false;
      for (const s of [swordS, swordA, swordB]) { s.visible = true; s.rotation.set(0, 0, 0); }
      trlDoor.rotation.y = 0; doors.forEach((d) => { d.rotation.y = 0; }); thermoP.userData.red.scale.y = 0.35; clapS.userData.stick.rotation.z = 0.5;
      tinP.userData.lid.visible = true;
    },
  };
}
