// "El Hombre de Hojalata que no pudo respirar" (1938). Sets, cast, shots and cards for videos/oz.txt. In 1938 the studio
// signed the dancer Buddy Ebsen for The Wizard of Oz as the Scarecrow; Ray Bolger wanted that part and the two were
// swapped. To look like metal, Ebsen's face was painted with white clown base and dusted with aluminium powder several
// times a day; about ten days into the shoot he could not breathe one night and ended up in hospital in an oxygen tent
// (years later he said his lungs had been coated with aluminium). The studio did not believe he was ill until a nurse
// stopped them. Jack Haley replaced him (nobody told him why) and the aluminium was applied as a paste. Ebsen's footage was
// scrapped (only test photos survive), but his voice is still heard in part of "We're Off to See the Wizard"; Haley only
// mouths it. Ebsen went on to The Beverly Hillbillies and Barnaby Jones and died in 2003 aged 95, outliving the other leads.
// Told in the second person (you are the dancer). Nothing from the film is shown: no music, no costume, no set, no likeness,
// no logo. Generic toon people: an invented silver suit with a tin-can cap, a 1938 soundstage with a painted backdrop, a
// make-up room, a bedroom at night, a 1938 hospital ward with an oxygen tent, an executive office, an editing room, a
// recording studio and a living room with a 1960s television. Built on the new engine (people.js, shot.js, rig.js, cine).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { makeCamera } from '../shot.js';
import { people } from '../people.js';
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

const SK = '#f2efe8', HAND = '#f0e2cf', TAN = '#e8c8a8', TAN2 = '#c89a74';
const shirt = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#2a2420', outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', hair: o.hair, mop: o.mop,
  mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: o.flare, blush: o.blush || '#e8a0a0',
  hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket, belt: o.belt });
const hoodie = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: null, glasses: o.glasses, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090', mustache: o.mustache, shortBeard: o.shortBeard });

const PI = Math.PI;
const WSK = '#f0d2b4';
const SILVER = '#c9ced8', SILV2 = '#a4abb8', SILVSKIN = '#dde2ea', RIVET = '#7a8292';
// you, 1938: a tall young dancer in a navy suit, fair hair (a generic toon, no likeness); in costume, an invented silver suit
// with a tin-can cap; a straw-hat farmhand costume for the part you lose; pyjamas; then the 1960s, the 1970s and 2003
const PAL = {
  you: shirt('#34466a', '#283858', { skin: WSK, outfit: 'suit', tie: '#c8322a', mop: '#d8b060', boot: '#2a2420' }),
  youTin: shirt(SILVER, SILV2, { skin: SILVSKIN, glove: SILVER, boot: SILV2, button: RIVET, belt: RIVET, style: 'fez', hat: '#b9bfca', trim: RIVET, mop: '#d8b060' }),
  youStraw: shirt('#a8823e', '#8a6a30', { skin: WSK, outfit: 'shirt', glove: '#e8d8a0', button: '#5a3a22', belt: '#6a4a2a', style: 'slouch', hat: '#d8b860', trim: '#8a6a30', mop: '#e8c860' }),
  youBed: shirt('#dfe4f0', '#c4cadc', { skin: '#e2dcd8', button: '#8a9ab8', mop: '#d8b060' }),
  youRural: shirt('#7a4a2a', '#5e3820', { skin: WSK, button: '#2a1e14', belt: '#3a2a1e', style: 'slouch', hat: '#6a5a44', trim: '#3a2e24', mop: '#c8c0a8', boot: '#3a2a1e' }),
  youDet: shirt('#b8b0a0', '#9a9282', { skin: WSK, outfit: 'suit', tie: '#3a4a6a', mop: '#dcdcdc', boot: '#2a2420' }),
  youOld: shirt('#6a7a9a', '#56647e', { skin: WSK, mop: '#f4f4f4', glasses: '#2a2a2a', button: '#e8e4dc', boot: '#3a2a1e' }),
  bolger: shirt('#6a3a2a', '#542e20', { outfit: 'suit', tie: '#e8b83a', mop: '#3a2a1e', boot: '#1e1612' }),
  haley: shirt('#4e3e2e', '#3c3024', { outfit: 'suit', tie: '#2a4a7a', mop: '#241a14', boot: '#1e1612' }),
  haleyTin: shirt(SILVER, SILV2, { skin: SILVSKIN, glove: SILVER, boot: SILV2, button: RIVET, belt: RIVET, style: 'fez', hat: '#b9bfca', trim: RIVET, mop: '#241a14' }),
  artist: shirt('#f4f0e8', '#dcd8d0', { bob: '#a84a22', button: '#c8322a' }),
  nurse: shirt('#f6f6f2', '#dedcd4', { bob: '#3a2a1e', style: 'nurse', boot: '#f0f0f0' }),
  doctor: shirt('#f4f4f0', '#d8d8d2', { outfit: 'suit', tie: '#2a3a5a', mop: '#9a9a9a', mustache: '#9a9a9a', glasses: '#2a2a2a', boot: '#1e1e1e' }),
  boss: shirt('#2a2a32', '#1e1e26', { outfit: 'suit', tie: '#8a1e1a', mop: '#1a1410', mustache: '#1a1410', boot: '#111111' }),
  boss2: shirt('#5a5a64', '#46464e', { outfit: 'suit', tie: '#d4a83a', mop: '#8a8a8a', glasses: '#2a2a2a', boot: '#111111' }),
  director: shirt('#c8b890', '#a89a72', { mop: '#3a2a1e', style: 'flatcap', hat: '#5a4a3a', trim: '#3a2e24', glasses: '#2a2a2a', boot: '#3a2a1e' }),
  clerk: shirt('#e8e0cc', '#ccc4b0', { mop: '#5a3a22', glasses: '#2a2a2a', belt: '#3a2a1e', button: '#8a7a5a' }),
  engineer: shirt('#e8e4dc', '#ccc8c0', { mop: '#2a1e14', style: 'cap', hat: '#2a2a30', trim: '#1a1a20', glasses: '#2a2a2a' }),
};
// the crew on a 1938 soundstage: shirtsleeves and waistcoats, flat caps
const CREW = [
  shirt('#e8e0cc', '#ccc4b0', { mop: '#3a2a1e', style: 'flatcap', hat: '#5a4a3a', trim: '#3a2e24', belt: '#3a2a1e' }),
  shirt('#8a5a3a', '#704a2e', { mop: '#c8903a', mustache: '#c8903a', belt: '#2a1e14' }),
  shirt('#5a6a7a', '#465664', { mop: '#1a1410', style: 'cap', hat: '#2a2a30', trim: '#1a1a20' }),
  shirt('#d8d0b8', '#bcb49c', { bob: '#2a1e14', skirt: '#4a3a5a', skirtLen: 0.5 }),
  shirt('#6a7a4a', '#55623a', { mop: '#8a8a8a', shortBeard: '#9a9a9a', style: 'flatcap', hat: '#3a3a3a', trim: '#2a2a2a' }),
  shirt('#c8c0a8', '#aca48c', { mop: '#5a3a22', glasses: '#2a2a2a', belt: '#3a2a1e' }),
];
// the singers, 1938
const SING = [
  shirt('#7a2a3a', '#5e1e2c', { bob: '#e8c070', skirt: '#7a2a3a', skirtLen: 0.56 }),
  shirt('#2a3a5a', '#1e2c46', { outfit: 'suit', tie: '#c8322a', mop: '#3a2a1e', boot: '#111111' }),
  shirt('#3a5a4a', '#2c4a3a', { bob: '#3a2a1e', skirt: '#3a5a4a', skirtLen: 0.56 }),
];
// a family in the 1960s, in front of the television
const FAM = [
  shirt('#c8883a', '#a86e2a', { mop: '#3a2a1e', button: '#f4f0e4' }),
  shirt('#5a8aa8', '#46708a', { bob: '#c8903a', skirt: '#e8c84a', skirtLen: 0.46, flare: 0.12 }),
  shirt('#c83a3a', '#a82e2e', { mop: '#e8c070' }),
];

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
  hook: { html: `<i class="red">EL MAGO DE OZ</i><b class="sm">SIN<br>AIRE</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slam', rot: -4, hold: true, dur: 4.3 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">BUDDY EBSEN<b>«EL HOMBRE DE HOJALATA»</b></div>`, cls: 'title', style: 'left:0; top:96px; width:1080px', anim: 'pop', delay: 0.05 },
  night: { html: `<i>DÍA 10</i><b class="sm">DE NOCHE</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slide' },
  voice: { html: `<i class="red">LO QUE NO</i><b class="sm">BORRARON</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slam', rot: -3 },
  end: { html: `<b>95</b><small>AÑOS</small>`, cls: 'big', style: 'left:0; top:100px; width:1080px', anim: 'slam', rot: -3 },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function stroked(c, s, x, y, size, col, sw = 10, font = FONT) { c.font = `900 ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
const clapDraw = (l1, l2, l3) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 20); c.beginPath(); c.moveTo(10, H * 0.42); c.lineTo(W - 10, H * 0.42); c.moveTo(W / 2, H * 0.42); c.lineTo(W / 2, H - 10); c.stroke();
  letter(c, l1, W / 2, H * 0.24, H * 0.15, '#ffffff', MONO, 700); letter(c, l2, W * 0.27, H * 0.7, H * 0.13, '#ffffff', MONO, 700); letter(c, l3, W * 0.73, H * 0.7, H * 0.13, '#ffffff', MONO, 700); };
const chairDraw = (s) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); letter(c, s, W / 2, H / 2 + 3, H * 0.46, '#ffffff'); };
// a painted backdrop for the soundstage: rolling hills, round trees, a winding path, a far castle on a hill (generic)
const backdropDraw = (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H * 0.62); g.addColorStop(0, '#5a8ad8'); g.addColorStop(1, '#bfe0f4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,0.9)'; for (const [x, y, s] of [[0.15, 0.14, 1], [0.42, 0.08, 0.8], [0.7, 0.16, 1.2], [0.9, 0.07, 0.7]]) for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(W * x + (k - 2) * 34 * s, H * y + (k % 2) * -14 * s, 34 * s, 0, PI * 2); c.fill(); }
  c.fillStyle = '#8ea6c8'; c.beginPath(); c.moveTo(0, H * 0.5); for (let x = 0; x <= W; x += 24) c.lineTo(x, H * 0.44 - Math.abs(Math.sin(x * 0.006)) * H * 0.1); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = '#d8d0e8'; c.fillRect(W * 0.66, H * 0.3, 18, 46); c.fillRect(W * 0.66 + 40, H * 0.27, 18, 60); c.fillRect(W * 0.66 + 80, H * 0.31, 16, 42); c.fillRect(W * 0.66 - 6, H * 0.35, 110, 30);
  for (const [col, y0, a, f] of [['#7ab85a', 0.6, 0.05, 0.004], ['#5a9a46', 0.7, 0.06, 0.0033], ['#4a8a3a', 0.82, 0.05, 0.0051]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 16) c.lineTo(x, H * y0 - Math.sin(x * f + y0 * 9) * H * a); c.lineTo(W, H); c.fill(); }
  c.strokeStyle = '#d8c8a0'; c.lineWidth = 46; c.lineCap = 'round'; c.beginPath(); c.moveTo(W * 0.52, H * 1.02); c.bezierCurveTo(W * 0.3, H * 0.86, W * 0.62, H * 0.74, W * 0.5, H * 0.64); c.stroke();
  for (let i = 0; i < 16; i++) { const x = W * hash(i, 1), y = H * (0.6 + 0.3 * hash(i, 2)), r = 22 + 30 * hash(i, 3) * (y / H);
    c.fillStyle = '#5a3a22'; c.fillRect(x - r * 0.12, y - r * 0.2, r * 0.24, r * 0.9); c.fillStyle = ['#3a7a3a', '#4a8a3a', '#2e6a34'][i % 3]; c.beginPath(); c.arc(x, y - r * 0.5, r, 0, PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.8, r * 0.4, 0, PI * 2); c.fill(); }
};
// a test photo, black and white: a figure in a silver suit with a tin-can cap (k: which pose)
const tinPhotoDraw = (k) => (c, W, H) => {
  c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8a8a86'); g.addColorStop(1, '#4a4a48'); c.fillStyle = g; c.fillRect(18, 18, W - 36, H - 70);
  const cx = W / 2 + (k - 1) * 18, cy = H * 0.42, s = W / 300;
  c.fillStyle = '#d8d8d4'; c.beginPath(); c.arc(cx, cy, 52 * s, 0, PI * 2); c.fill(); c.fillStyle = '#c4c4c0'; c.fillRect(cx - 34 * s, cy - 104 * s, 68 * s, 54 * s); c.fillStyle = '#e4e4e0'; c.fillRect(cx - 40 * s, cy - 56 * s, 80 * s, 10 * s);
  c.fillStyle = '#b4b4b0'; c.fillRect(cx - 44 * s, cy + 48 * s, 88 * s, 110 * s); c.fillRect(cx - 44 * s - 22 * s, cy + 56 * s, 20 * s, 80 * s); c.fillRect(cx + 46 * s, cy + 56 * s - (k === 2 ? 60 * s : 0), 20 * s, 80 * s);
  c.fillStyle = '#222'; for (const dx of [-16, 16]) { c.beginPath(); c.arc(cx + dx * s, cy - 4 * s, 6 * s, 0, PI * 2); c.fill(); } c.lineWidth = 4 * s; c.strokeStyle = '#222'; c.beginPath(); c.arc(cx, cy + 14 * s, 14 * s, 0.2, PI - 0.2); c.stroke();
  c.fillStyle = '#8a8a86'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(cx, cy + 66 * s + i * 24 * s, 4 * s, 0, PI * 2); c.fill(); }
  letter(c, ['PRUEBA 1', 'PRUEBA 2', 'PRUEBA 3'][k % 3], W / 2, H - 28, 24, '#3a3a38', MONO, 700);
};
// the film strip on the light box: three frames of you dancing in the suit; the middle one is erased (k 0..1)
const stripDraw = (k) => (c, W, H) => {
  c.fillStyle = '#2a2420'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f0e4'; for (let x = 10; x < W; x += 34) { c.fillRect(x, 8, 18, 16); c.fillRect(x, H - 24, 18, 16); }
  for (let i = 0; i < 3; i++) { const x0 = 16 + i * (W - 32) / 3, fw = (W - 32) / 3 - 14; const g = c.createLinearGradient(0, 36, 0, H - 36); g.addColorStop(0, '#c8a870'); g.addColorStop(1, '#8a6a40'); c.fillStyle = g; c.fillRect(x0, 36, fw, H - 72);
    const a = i === 1 ? 1 - k : 1; if (a <= 0.01) continue; c.globalAlpha = a; const cx = x0 + fw / 2 + (i - 1) * 6, cy = H * 0.44;
    c.fillStyle = '#e8ecf2'; c.beginPath(); c.arc(cx, cy, 26, 0, PI * 2); c.fill(); c.fillRect(cx - 17, cy - 52, 34, 28); c.fillRect(cx - 22, cy + 24, 44, 52); c.fillRect(cx - 22, cy + 76, 16, 40); c.fillRect(cx + 6, cy + 76 - (i === 1 ? 10 : 0), 16, 40);
    c.save(); c.translate(cx - 22, cy + 30); c.rotate(-0.6 - i * 0.3); c.fillRect(-36, -6, 36, 12); c.restore(); c.save(); c.translate(cx + 22, cy + 30); c.rotate(0.6 + i * 0.2); c.fillRect(0, -6, 36, 12); c.restore();
    c.fillStyle = '#222'; c.beginPath(); c.arc(cx - 8, cy - 3, 3.5, 0, PI * 2); c.arc(cx + 8, cy - 3, 3.5, 0, PI * 2); c.fill(); c.globalAlpha = 1; }
  if (k > 0 && k < 1) { c.fillStyle = 'rgba(240,160,170,0.9)'; for (let i = 0; i < 18; i++) c.fillRect(16 + (W - 32) / 3 + hash(i, 7) * ((W - 32) / 3 - 20), 60 + hash(i, 8) * (H - 120), 7, 5); }
};
// the x-ray on the light box: ribs and lungs, glittering specks of metal in them
const xrayDraw = (c, W, H) => {
  c.fillStyle = '#0a1622'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H * 0.5, 20, W / 2, H * 0.5, W * 0.6); g.addColorStop(0, 'rgba(120,170,210,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(190,220,240,0.25)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(W / 2 + s * W * 0.2, H * 0.52, W * 0.17, H * 0.3, s * 0.12, 0, PI * 2); c.fill(); }
  c.strokeStyle = 'rgba(230,240,250,0.85)'; c.lineWidth = 9; c.beginPath(); c.moveTo(W / 2, H * 0.12); c.lineTo(W / 2, H * 0.9); c.stroke(); c.lineWidth = 7;
  for (let i = 0; i < 7; i++) { const y = H * (0.24 + i * 0.085); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(W / 2, y); c.quadraticCurveTo(W / 2 + s * W * 0.34, y - 20, W / 2 + s * W * 0.36, y + 40); c.stroke(); } }
  c.strokeStyle = 'rgba(230,240,250,0.9)'; c.lineWidth = 10; c.beginPath(); c.moveTo(W * 0.18, H * 0.16); c.quadraticCurveTo(W / 2, H * 0.08, W * 0.82, H * 0.16); c.stroke();
  for (let i = 0; i < 160; i++) { const s = i % 2 ? 1 : -1, a = hash(i, 3) * PI * 2, r = Math.sqrt(hash(i, 4)); c.fillStyle = hash(i, 5) > 0.7 ? '#ffffff' : '#c8d4e0';
    c.fillRect(W / 2 + s * W * 0.2 + Math.cos(a) * r * W * 0.15, H * 0.52 + Math.sin(a) * r * H * 0.27, 4, 4); }
  letter(c, '1938', W - 60, H - 30, 26, 'rgba(230,240,250,0.8)', MONO, 700);
};
// the contract: the studio's offer and your signature (k 0..1, drawn as it is signed)
const contractDraw = (k) => (c, W, H) => {
  c.fillStyle = '#fbf6e6'; c.fillRect(0, 0, W, H); letter(c, 'CONTRATO', W / 2, 70, 56, '#2a2a2a', SERIF, 900); c.fillStyle = '#c8322a'; c.fillRect(W * 0.2, 104, W * 0.6, 5);
  c.fillStyle = '#8a8478'; for (let i = 0; i < 9; i++) c.fillRect(46, 150 + i * 30, (W - 92) * (0.6 + 0.4 * hash(i, 2)), 9);
  letter(c, 'PAPEL:', 130, 444, 30, '#2a2a2a', SERIF, 900); stroked(c, 'ESPANTAPÁJAROS', W / 2 + 70, 444, 34, '#c8322a', 0, SERIF);
  c.fillStyle = '#2a2a2a'; c.fillRect(W * 0.45, H - 70, W * 0.48, 3);
  if (k > 0) { c.strokeStyle = '#1a2a6a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); const n = Math.floor(40 * k); for (let i = 0; i <= n; i++) { const u = i / 40, x = W * 0.47 + u * W * 0.42, y = H - 86 + Math.sin(u * 22) * 12 * (1 - u * 0.5) - 6 * Math.sin(u * 5); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
};
// labels for the make-up jars
const jarDraw = (s, col) => (c, W, H) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, W, H); c.fillStyle = col; c.fillRect(0, 0, W, H * 0.22); c.fillRect(0, H * 0.78, W, H * 0.22); letter(c, s, W / 2, H / 2 + 4, H * 0.32, '#2a2a2a', FONT, 900); };
const signDraw2 = (s, bg, fg) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16); letter(c, s, W / 2, H / 2 + 4, H * 0.5, fg, FONT, 900); };
// the 1960s television: 0 static/warm-up, 1 a country comedy (you in an old hat by a cabin), 2 a detective (you with a magnifying glass)
const tvDraw = (mode, k) => (c, W, H) => {
  c.fillStyle = '#20262a'; c.fillRect(0, 0, W, H);
  if (mode === 0) { for (let i = 0; i < 900; i++) { const v = Math.floor(80 + 175 * hash(i, Math.floor(k * 30))); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 5, 3); }
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(W / 2, H / 2, W * 0.5 * k, Math.max(3, H * 0.5 * k * k), 0, 0, PI * 2); c.fill(); return; }
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mode === 1 ? '#c8d4dc' : '#6a6e74'); g.addColorStop(1, mode === 1 ? '#8a9a7a' : '#3a3e44'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const cx = W * 0.5, cy = H * 0.52, s = H / 260;
  if (mode === 1) { c.fillStyle = '#6a5a44'; c.fillRect(W * 0.04, H * 0.3, W * 0.3, H * 0.45); c.fillStyle = '#4a3e30'; c.beginPath(); c.moveTo(W * 0.02, H * 0.32); c.lineTo(W * 0.19, H * 0.12); c.lineTo(W * 0.36, H * 0.32); c.fill(); c.fillStyle = '#2a2420'; c.fillRect(W * 0.15, H * 0.5, W * 0.07, H * 0.25);
    c.fillStyle = '#5a5a58'; c.fillRect(W * 0.66, H * 0.56, W * 0.3, H * 0.16); c.fillRect(W * 0.7, H * 0.46, W * 0.14, H * 0.12); c.fillStyle = '#222'; c.beginPath(); c.arc(W * 0.71, H * 0.74, 14 * s, 0, PI * 2); c.arc(W * 0.91, H * 0.74, 14 * s, 0, PI * 2); c.fill(); }
  else { c.fillStyle = '#4a4440'; c.fillRect(0, H * 0.7, W, H * 0.3); c.fillStyle = '#7a7268'; c.fillRect(W * 0.06, H * 0.12, W * 0.24, H * 0.3); c.fillStyle = '#b4aa98'; c.fillRect(W * 0.08, H * 0.14, W * 0.2, H * 0.26); }
  const by = Math.sin(k * 14) * 3 * s; c.fillStyle = mode === 1 ? '#5e3820' : '#9a9282'; c.fillRect(cx - 30 * s, cy + 30 * s + by, 60 * s, 80 * s);
  c.fillStyle = '#e8e6e0'; c.beginPath(); c.arc(cx, cy + by, 40 * s, 0, PI * 2); c.fill(); c.fillStyle = mode === 1 ? '#c8c0a8' : '#dcdcdc'; c.beginPath(); c.arc(cx, cy - 22 * s + by, 34 * s, PI, PI * 2); c.fill();
  if (mode === 1) { c.fillStyle = '#5a4a38'; c.fillRect(cx - 52 * s, cy - 40 * s + by, 104 * s, 10 * s); c.fillRect(cx - 32 * s, cy - 66 * s + by, 64 * s, 28 * s); }
  c.fillStyle = '#222'; for (const dx of [-13, 13]) { c.beginPath(); c.arc(cx + dx * s, cy - 2 * s + by, 4.5 * s, 0, PI * 2); c.fill(); } c.lineWidth = 3.5 * s; c.strokeStyle = '#222'; c.beginPath(); c.arc(cx, cy + 12 * s + by, 12 * s, 0.2, PI - 0.2); c.stroke();
  if (mode === 2) { const mx = cx + 58 * s, my = cy - 8 * s + by + Math.sin(k * 9) * 4 * s; c.strokeStyle = '#2a2420'; c.lineWidth = 7 * s; c.beginPath(); c.moveTo(mx + 14 * s, my + 18 * s); c.lineTo(mx + 34 * s, my + 52 * s); c.stroke(); c.strokeStyle = '#c8a040'; c.lineWidth = 5 * s; c.beginPath(); c.arc(mx, my, 22 * s, 0, PI * 2); c.stroke(); c.fillStyle = 'rgba(220,240,255,0.5)'; c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.06)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1.5);
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
};
// framed portraits on the shelf at the end: a man in a tin-can cap, a man in a straw hat (generic toons)
const portraitDraw = (kind) => (c, W, H) => {
  c.fillStyle = '#e8e0cc'; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9a9688'); g.addColorStop(1, '#5a564e'); c.fillStyle = g; c.fillRect(14, 14, W - 28, H - 28);
  const cx = W / 2, cy = H * 0.56, s = W / 200; c.fillStyle = kind ? '#8a7a5a' : '#b4b4b0'; c.fillRect(cx - 50 * s, cy + 38 * s, 100 * s, 80 * s);
  c.fillStyle = kind ? '#e8e0d0' : '#d8d8d4'; c.beginPath(); c.arc(cx, cy, 44 * s, 0, PI * 2); c.fill();
  if (kind) { c.fillStyle = '#c8b070'; c.beginPath(); c.ellipse(cx, cy - 34 * s, 66 * s, 14 * s, 0, 0, PI * 2); c.fill(); c.beginPath(); c.arc(cx, cy - 40 * s, 34 * s, PI, PI * 2); c.fill(); c.strokeStyle = '#e8d090'; c.lineWidth = 3 * s; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(cx - 30 * s + i * 10 * s, cy + 30 * s); c.lineTo(cx - 36 * s + i * 12 * s, cy + 48 * s); c.stroke(); } }
  else { c.fillStyle = '#a8a8a4'; c.fillRect(cx - 28 * s, cy - 92 * s, 56 * s, 52 * s); c.fillStyle = '#c4c4c0'; c.fillRect(cx - 34 * s, cy - 46 * s, 68 * s, 9 * s); }
  c.fillStyle = '#222'; for (const dx of [-14, 14]) { c.beginPath(); c.arc(cx + dx * s, cy - 2 * s, 5 * s, 0, PI * 2); c.fill(); } c.lineWidth = 3.5 * s; c.strokeStyle = '#222'; c.beginPath(); c.arc(cx, cy + 12 * s, 13 * s, 0.25, PI - 0.25); c.stroke();
};
// the wall calendar in the bedroom, October 1938
const calDraw38 = (c, W, H) => { c.fillStyle = '#f8f4ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#c83a3a'; c.fillRect(0, 0, W, H * 0.24); letter(c, 'OCTUBRE', W / 2, H * 0.1, H * 0.09, '#ffffff', FONT, 900); letter(c, '1938', W / 2, H * 0.19, H * 0.06, '#ffffff', FONT, 800);
  c.fillStyle = '#3a3a3a'; for (let i = 0; i < 31; i++) { const x = W * (0.1 + (i % 7) * 0.13), y = H * (0.34 + Math.floor(i / 7) * 0.13); c.font = `700 ${Math.round(H * 0.05)}px ${FONT}`; c.textAlign = 'center'; c.fillText(String(i + 1), x + W * 0.04, y); }
  c.strokeStyle = '#c83a3a'; c.lineWidth = 5; for (let i = 0; i < 9; i++) { const x = W * (0.1 + (i % 7) * 0.13) + W * 0.04, y = H * (0.34 + Math.floor(i / 7) * 0.13) - H * 0.02; c.beginPath(); c.moveTo(x - 14, y - 12); c.lineTo(x + 14, y + 12); c.moveTo(x + 14, y - 12); c.lineTo(x - 14, y + 12); c.stroke(); }
  c.beginPath(); c.arc(W * (0.1 + 2 * 0.13) + W * 0.04, H * (0.34 + 0.13) - H * 0.02, 26, 0, PI * 2); c.stroke(); };
// the rec light and the studio door signs
const recDraw = (on) => (c, W, H) => { c.fillStyle = on ? '#e8322a' : '#5a1e1a'; c.fillRect(0, 0, W, H); letter(c, 'GRABANDO', W / 2, H / 2 + 4, H * 0.48, on ? '#fff6e8' : '#8a4a40', FONT, 900); };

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
// ---------------------------------------------------------------- props (this story)
const steel = () => toonMat('#b8bcc4');
// a big stockpot of chowder: creamy soup with mussels, clams and bits of carrot on top
function stockPot() {
  const g = new THREE.Group();
  const body = mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.44, 36, 1, true), toonMat('#b8bcc4', { side: THREE.DoubleSide })); body.position.y = 0.22; g.add(outline(body, 0.008));
  g.add(cylM(0.28, 0.28, 0.02, '#9a9ea6', 0, 0.01, 0, 0));
  const rim = mesh(new THREE.TorusGeometry(0.3, 0.014, 8, 40), steel()); rim.rotation.x = PI / 2; rim.position.y = 0.44; g.add(rim);
  for (const s of [-1, 1]) { const h = outline(mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 16, PI), toonMat('#2a2a2e')), 0.004); h.position.set(s * 0.32, 0.36, 0); h.rotation.set(0, s > 0 ? 0 : PI, s * PI / 2); g.add(h); }
  g.add(cylM(0.285, 0.285, 0.012, '#e8a866', 0, 0.38, 0, 0));
  for (let i = 0; i < 16; i++) { const a = hash(i, 3) * 7, r = 0.05 + hash(i, 4) * 0.2, k = i % 3;
    const b = mesh(new THREE.SphereGeometry(k === 0 ? 0.034 : 0.022, 10, 6), toonMat(['#2a2a3a', '#d8582a', '#f4f0e0'][k]), { cast: false });
    b.scale.set(1, 0.4, k === 0 ? 0.6 : 1); b.position.set(Math.cos(a) * r, 0.39, Math.sin(a) * r); b.rotation.y = a; g.add(b); }
  return g;
}
function burner() { const g = new THREE.Group(); g.add(box(0.5, 0.06, 0.5, '#2a2a30', 0, 0.06, 0, 0.004)); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(box(0.04, 0.06, 0.04, '#2a2a30', x * 0.22, 0.03, z * 0.22, 0)); g.add(cylM(0.12, 0.12, 0.012, '#4a90ff', 0, 0.096, 0, 0)); return g; }
function ladle() { const g = new THREE.Group(); const h = cylM(0.012, 0.012, 0.5, '#c8ccd4', 0, 0.2, 0, 0.003); g.add(h); const bw = mesh(new THREE.SphereGeometry(0.06, 16, 8, 0, PI * 2, PI / 2, PI / 2), toonMat('#c8ccd4', { side: THREE.DoubleSide })); bw.position.y = -0.06; g.add(outline(bw, 0.003));
  const s = cylM(0.055, 0.055, 0.01, '#e8a866', 0, -0.07, 0, 0); g.add(s); const m = ball(0.02, '#2a2a3a', 0.01, -0.06, 0, 0.002); m.scale.set(1, 0.45, 0.6); g.add(m); g.userData.soup = s; return g; }
function soupBowl() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.07, 20, 1, true), toonMat('#f4f2ea', { side: THREE.DoubleSide })); b.position.y = 0.035; g.add(outline(b, 0.003)); g.add(cylM(0.06, 0.06, 0.004, '#f4f2ea', 0, 0.002, 0, 0)); g.add(cylM(0.084, 0.084, 0.004, '#ecdcb0', 0, 0.056, 0, 0)); return g; }
function spoon() { const g = new THREE.Group(); g.add(cylM(0.006, 0.006, 0.15, '#d8dce4', 0, -0.03, 0, 0.002)); const b = ball(0.018, '#d8dce4', 0, -0.11, 0.004, 0.002); b.scale.set(1, 1.3, 0.4); g.add(b); return g; }
function foldTable(w, d = 0.8, h = 0.74, top = '#eeece6') { const g = new THREE.Group(); g.add(box(w, 0.04, d, top, 0, h, 0, 0.008)); g.add(box(w - 0.04, 0.06, 0.02, '#c8c4b8', 0, h - 0.05, d / 2 - 0.02, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(box(0.035, h, 0.035, '#5a5a62', x * (w / 2 - 0.12), h / 2, z * (d / 2 - 0.08), 0.003)); return g; }
function bench(w) { const g = new THREE.Group(); g.add(box(w, 0.05, 0.3, '#8a6a48', 0, 0.43, 0, 0.006)); for (const x of [-1, 1]) g.add(box(0.05, 0.42, 0.26, '#5a5a62', x * (w / 2 - 0.2), 0.21, 0, 0.003)); return g; }
// the catering canopy: four poles, a white roof and a red-and-white scalloped valance, a string of bulbs
function canopy(w, d, h, bulbs) { const g = new THREE.Group();
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(cylM(0.03, 0.03, h, '#c8ccd4', x * w / 2, h / 2, z * d / 2, 0.004));
  const roof = mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 1.02, 0.6, 4, 1, true), toonMat('#f4f2ec', { side: THREE.DoubleSide })); roof.rotation.y = PI / 4; roof.scale.set(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414); roof.position.y = h + 0.3; g.add(outline(roof, 0.01));
  const val = tex(512, 48, (c, W, H) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#c8322a' : '#f4f2ec'; c.fillRect(i * W / 16, 0, W / 16 + 1, H * 0.6); c.beginPath(); c.arc((i + 0.5) * W / 16, H * 0.6, W / 32, 0, PI); c.fill(); } });
  for (const [L, x, z, ry] of [[w, 0, d / 2, 0], [w, 0, -d / 2, PI], [d, w / 2, 0, PI / 2], [d, -w / 2, 0, -PI / 2]]) { const v = plane(L, 0.24, toonMat('#ffffff', { map: val, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), x, h - 0.1, z); v.rotation.y = ry; g.add(v); }
  for (let i = 0; i <= 10; i++) { const u = i / 10, b = mesh(new THREE.SphereGeometry(0.035, 8, 6), glowMat('#ffd890'), { cast: false }); b.position.set(-w / 2 + u * w, h - 0.18 - 0.08 * Math.sin(u * PI), d / 2 + 0.02); g.add(b); bulbs.push(b); }
  return g; }
// a white box truck from the 1990s, side label
function boxTruck(label, col, sub) { const g = new THREE.Group(); const bt = tex(512, 220, truckDraw(label, col, sub));
  g.add(box(2.4, 2.6, 6.4, '#eceae4', 0, 1.9, -0.8, 0.016)); const side = plane(6.2, 2.4, toonMat('#ffffff', { map: bt }), 1.205, 1.9, -0.8); side.rotation.y = PI / 2; g.add(side);
  const side2 = plane(6.2, 2.4, toonMat('#ffffff', { map: bt }), -1.205, 1.9, -0.8); side2.rotation.y = -PI / 2; g.add(side2);
  g.add(rbox(2.3, 1.7, 1.7, 0.18, col, 0, 1.35, 3.2, 0.014)); g.add(plane(1.9, 0.7, toonMat('#2a3a4a'), 0, 1.75, 4.06)); g.add(box(2.4, 0.35, 0.2, '#3a3a40', 0, 0.55, 4.1, 0.006));
  for (const s of [-1, 1]) { g.add(plane(0.7, 0.5, toonMat('#2a3a4a'), s * 1.155, 1.75, 3.3)); g.children.at(-1).rotation.y = s * PI / 2;
    for (const z of [3.1, -0.4, -2.6]) { const w = cylM(0.45, 0.45, 0.3, '#1a1a1e', s * 1.05, 0.45, z, 0.008); w.rotation.z = PI / 2; g.add(w); g.add(cylM(0.2, 0.2, 0.32, '#8a8a90', s * 1.06, 0.45, z, 0)); g.children.at(-1).rotation.z = PI / 2; } }
  for (const s of [-1, 1]) { const hl = mesh(new THREE.CircleGeometry(0.12, 14), glowMat('#fff4d0'), { cast: false }); hl.position.set(s * 0.8, 0.9, 4.06); g.add(hl); }
  return g; }
function trailer() { const g = new THREE.Group(); g.add(rbox(4.2, 2.2, 2.2, 0.2, '#ece8de', 0, 1.6, 0, 0.016)); g.add(box(4.22, 0.14, 2.22, '#3a6a9a', 0, 1.0, 0, 0));
  g.add(plane(0.8, 1.8, toonMat('#d8d4c8'), 1.2, 1.4, 1.105)); g.add(ball(0.03, '#8a8a90', 0.9, 1.4, 1.13, 0.002)); g.add(plane(1.0, 0.6, toonMat('#2a3a4a'), -0.7, 1.9, 1.105));
  g.add(box(0.8, 0.12, 0.5, '#8a8a90', 1.2, 0.3, 1.35, 0.004)); for (const x of [-1.2, 1.4]) { const w = cylM(0.36, 0.36, 0.24, '#1a1a1e', x, 0.36, 1.0, 0.006); w.rotation.x = PI / 2; g.add(w); const w2 = w.clone(); w2.position.z = -1.0; g.add(w2); }
  const lp = mesh(new THREE.SphereGeometry(0.06, 10, 8), glowMat('#ffe8b0'), { cast: false }); lp.position.set(1.2, 2.45, 1.16); g.add(lp); return g; }
// an HMI on a stand: a big lamp head with barn doors, the lens glowing
function hmi() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.1, l = cylM(0.02, 0.02, 1.3, '#3a3a40', Math.sin(a) * 0.32, 0.55, Math.cos(a) * 0.32, 0.003); l.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); g.add(l); }
  g.add(cylM(0.03, 0.03, 1.8, '#3a3a40', 0, 1.6, 0, 0.004)); const head = new THREE.Group(); head.position.y = 2.6; g.add(head); g.userData.head = head;
  const body = cylM(0.32, 0.3, 0.5, '#2a2a30', 0, 0, 0, 0.008); body.rotation.x = PI / 2; head.add(body);
  const lens = mesh(new THREE.CircleGeometry(0.28, 28), K.emissive('#eef4ff', 6), { cast: false }); lens.position.z = 0.26; head.add(lens);
  for (const [x, y, rz] of [[0, 0.36, 0], [0, -0.36, PI], [0.36, 0, -PI / 2], [-0.36, 0, PI / 2]]) { const d = box(0.56, 0.02, 0.3, '#2a2a30', x, y, 0.38, 0.004); d.rotation.z = rz; d.rotation.x = y > 0 ? -0.5 : y < 0 ? 0.5 : 0; head.add(d); }
  return g; }
// a monitor on a rolling cart (the video village), with a picture of the ship
function monitorCart() { const g = new THREE.Group(); g.add(box(0.7, 0.05, 0.5, '#3a3a40', 0, 0.8, 0, 0.004)); g.add(box(0.7, 0.05, 0.5, '#3a3a40', 0, 0.2, 0, 0.004));
  for (const x of [-1, 1]) for (const z of [-1, 1]) { g.add(box(0.03, 0.8, 0.03, '#5a5a62', x * 0.32, 0.45, z * 0.22, 0)); g.add(ball(0.04, '#1a1a1a', x * 0.32, 0.04, z * 0.22, 0.002)); }
  g.add(rbox(0.56, 0.44, 0.44, 0.04, '#2a2a30', 0, 1.06, -0.02, 0.008)); g.add(plane(0.46, 0.34, glowMat('#ffffff', { map: tex(256, 192, screenDraw) }), 0, 1.07, 0.205));
  g.add(box(0.3, 0.2, 0.25, '#2a2a30', 0, 0.33, 0, 0.004)); return g; }
function dollyRig() { const g = new THREE.Group(); g.add(box(0.9, 0.12, 0.6, '#3a3a40', 0, 0.22, 0, 0.006)); for (const x of [-1, 1]) for (const z of [-1, 1]) { const w = cylM(0.07, 0.07, 0.05, '#1a1a1a', x * 0.38, 0.1, z * 0.26, 0.003); w.rotation.z = PI / 2; g.add(w); }
  g.add(cylM(0.06, 0.07, 0.7, '#2a2a30', 0, 0.62, 0, 0.004)); g.add(cylM(0.015, 0.015, 0.9, '#c8c8cc', -0.4, 0.75, 0, 0.003)); g.children.at(-1).rotation.z = 0.4; return g; }
function track(len) { const g = new THREE.Group(); for (const z of [-0.26, 0.26]) { const r = cylM(0.025, 0.025, len, '#9a9aa2', 0, 0.06, z, 0.003); r.rotation.z = PI / 2; g.add(r); } for (let x = -len / 2 + 0.2; x < len / 2; x += 0.6) g.add(box(0.12, 0.04, 0.7, '#6a5a48', x, 0.02, 0, 0)); return g; }
// a flag on a pole: the cloth is a segmented plane that waves (wave(t) in the frame)
function flagPole(tx, h, w = 1.6) { const g = new THREE.Group(); g.add(cylM(0.04, 0.05, h, '#d8dce4', 0, h / 2, 0, 0.004)); g.add(ball(0.07, '#c8a03a', 0, h + 0.05, 0, 0.003));
  const geo = new THREE.PlaneGeometry(w, w / 2, 16, 4); geo.translate(w / 2, 0, 0); const f = mesh(geo, toonMat('#ffffff', { map: tx, side: THREE.DoubleSide }), { cast: false }); f.position.set(0.04, h - w / 4 - 0.05, 0); g.add(f);
  const base = geo.attributes.position.array.slice();
  g.userData.wave = (t) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], u = x / w; p.setZ(i, u * 0.16 * Math.sin(t * 5 - x * 3.2 + y * 0.8) + u * u * 0.08 * Math.sin(t * 7.3 - x * 5)); p.setY(i, y - u * u * 0.06); } p.needsUpdate = true; geo.computeVertexNormals(); };
  return g; }
function lampPost(col = '#ffb050') { const g = new THREE.Group(); g.add(cylM(0.07, 0.09, 5.2, '#3a3a42', 0, 2.6, 0, 0.006)); g.add(box(0.9, 0.06, 0.06, '#3a3a42', 0.4, 5.1, 0, 0.004));
  g.add(rbox(0.5, 0.14, 0.26, 0.05, '#3a3a42', 0.85, 5.04, 0, 0.006)); const b = plane(0.42, 0.2, glowMat(col), 0.85, 4.96, 0); b.rotation.x = PI / 2; g.add(b); return g; }
// the research ship: a white hull with a blue band, superstructure and bridge with lit windows, a mast, an A-frame crane
// at the stern and two yellow submersibles on deck; built along +x (bow at +x), near side at z = -4
function researchShip(nameTex, flagTex) { const g = new THREE.Group(), L = 44;
  g.add(box(L, 5.6, 8, '#eef0f2', 0, 1.6, 0, 0.03)); g.add(box(L + 0.04, 1.4, 8.04, '#1e3a6a', 0, -0.6, 0, 0)); g.add(box(L + 0.06, 0.25, 8.06, '#c8322a', 0, 0.2, 0, 0));
  const bow = mesh(new THREE.CylinderGeometry(4, 4, 5.6, 3, 1), toonMat('#eef0f2')); bow.scale.set(1.6, 1, 1); bow.rotation.y = PI / 2; bow.position.set(L / 2 + 0.5, 1.6, 0); g.add(outline(bow, 0.03));
  g.add(box(L, 0.2, 8.2, '#8a8a90', 0, 4.45, 0, 0.01));
  for (let x = -L / 2 + 2; x < L / 2 - 1; x += 1.6) { g.add(box(0.05, 0.9, 0.05, '#d8dce4', x, 4.95, -4, 0)); } g.add(box(L - 2, 0.05, 0.05, '#d8dce4', 0, 5.4, -4, 0));
  g.add(box(14, 3.6, 7, '#f4f4f6', -2, 6.2, 0, 0.02)); g.add(box(10, 2.2, 7.4, '#f4f4f6', 0, 9.1, 0, 0.02)); g.add(box(10.4, 0.18, 7.8, '#d8dce4', 0, 10.3, 0, 0.01));
  for (let i = 0; i < 9; i++) { const w = plane(0.8, 0.6, glowMat(hash(i, 4) > 0.3 ? '#ffe2a8' : '#5a6a7a'), -4 + i * 1.0, 9.3, -3.72); w.rotation.y = PI; g.add(w); }
  for (let i = 0; i < 12; i++) { const w = plane(0.5, 0.4, glowMat(hash(i, 5) > 0.4 ? '#ffdca0' : '#4a5a6a'), -8 + i * 1.1, 6.6, -3.52); w.rotation.y = PI; g.add(w); }
  for (let i = 0; i < 18; i++) { const p = mesh(new THREE.CircleGeometry(0.16, 14), glowMat(hash(i, 6) > 0.5 ? '#ffd890' : '#3a4a5a'), { cast: false }); p.position.set(-L / 2 + 4 + i * 2.2, 2.8, -4.02); p.rotation.y = PI; g.add(p); }
  const fun = cylM(1.0, 1.1, 3.2, '#eef0f2', 3.5, 12.0, 0, 0.012); g.add(fun); g.add(cylM(1.02, 1.02, 0.5, '#1e3a6a', 3.5, 12.9, 0, 0)); g.add(cylM(1.02, 1.02, 0.3, '#c8322a', 3.5, 12.4, 0, 0));
  g.add(cylM(0.12, 0.16, 8, '#d8dce4', -1, 14.2, 0, 0.006)); g.add(box(2.4, 0.12, 0.12, '#d8dce4', -1, 16.4, 0, 0.004)); g.add(box(1.6, 0.25, 0.3, '#3a3a42', -1, 17.6, 0, 0.004));
  for (const [y, col] of [[18.2, '#ffffff'], [16.6, '#ff3a2a'], [15.0, '#3aff7a']]) { const b = mesh(new THREE.SphereGeometry(0.14, 10, 8), glowMat(col), { cast: false }); b.position.set(-1, y, 0); g.add(b); }
  for (const s of [-1, 1]) { const leg = box(0.5, 9, 0.5, '#e8b83a', -L / 2 + 3, 9, s * 2.6, 0.01); leg.rotation.z = -0.25; g.add(leg); } g.add(box(1.2, 0.6, 6, '#e8b83a', -L / 2 + 1.9, 13.2, 0, 0.01));
  for (const [x, sd] of [[-14, 0], [-9, 1]]) { const sb = new THREE.Group(); sb.position.set(x, 4.55, 0.6); g.add(sb); sb.add(box(3.4, 0.3, 2.4, '#5a5a62', 0, 0.15, 0, 0.008));
    const hull = mesh(new THREE.SphereGeometry(1.25, 24, 16), toonMat('#ffd02a')); hull.scale.set(1.25, 0.95, 0.95); hull.position.y = 1.5; sb.add(outline(hull, 0.016));
    sb.add(cylM(0.42, 0.42, 0.5, '#ffd02a', 0.2, 2.75, 0, 0.008)); sb.add(box(3.0, 0.16, 0.16, '#f4f4f6', 0, 1.6, -1.18, 0)); const port = mesh(new THREE.CircleGeometry(0.22, 18), glowMat('#8ac8ff'), { cast: false }); port.position.set(1.42, 1.3, -0.3); port.rotation.y = PI / 2 + 0.6; sb.add(port);
    for (const s of [-1, 1]) { const t = cylM(0.18, 0.18, 0.6, '#3a3a42', -1.3, 1.5, s * 0.7, 0.004); t.rotation.z = PI / 2; sb.add(t); } }
  const nm = plane(7, 1.6, toonMat('#ffffff', { map: nameTex, transparent: true }), 14, 3.0, -4.03); nm.rotation.y = PI; g.add(nm);
  g.add(cylM(0.04, 0.04, 3, '#d8dce4', -L / 2 - 0.4, 5.6, 0, 0.003)); const fl = plane(1.5, 1.0, toonMat('#ffffff', { map: flagTex, side: THREE.DoubleSide }), -L / 2 - 1.15, 6.6, 0); g.add(fl); g.userData.flag = fl;
  for (let i = 0; i < 6; i++) { const b = mesh(new THREE.SphereGeometry(0.12, 8, 6), glowMat('#ffe0a0'), { cast: false }); b.position.set(-L / 2 + 4 + i * 7, 5.5, -3.9); g.add(b); }
  return g; }
// emergency room furniture
function gurney() { const g = new THREE.Group(); g.add(box(0.75, 0.12, 2.0, '#d8dce4', 0, 0.78, 0, 0.006)); g.add(box(0.7, 0.1, 1.9, '#f4f6f8', 0, 0.88, 0, 0.004)); g.add(rbox(0.6, 0.1, 0.4, 0.04, '#ffffff', 0, 0.97, -0.72, 0.004));
  for (const x of [-1, 1]) for (const z of [-1, 1]) { g.add(cylM(0.02, 0.02, 0.7, '#9aa0a8', x * 0.3, 0.4, z * 0.85, 0)); g.add(ball(0.05, '#1a1a1a', x * 0.3, 0.05, z * 0.85, 0.002)); }
  for (const x of [-1, 1]) g.add(box(0.03, 0.2, 1.4, '#9aa0a8', x * 0.38, 1.0, 0.1, 0)); return g; }
function curtain(len, col = '#8ac0b0') { const g = new THREE.Group(); g.add(box(len, 0.04, 0.04, '#c8ccd4', 0, 2.5, 0, 0)); const sh = new THREE.Shape(); sh.moveTo(-len / 2, 0); for (let i = 0; i <= 20; i++) sh.lineTo(-len / 2 + len * i / 20, 0.04 * Math.sin(i * 1.6)); sh.lineTo(len / 2, 0.06);
  const geo = new THREE.PlaneGeometry(len, 1.9, 24, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.06 * Math.sin(p.getX(i) * 9)); geo.computeVertexNormals();
  const c = mesh(geo, toonMat(col, { side: THREE.DoubleSide }), { cast: false }); c.position.y = 1.5; g.add(c); return g; }
function wheelchair() { const g = new THREE.Group(); g.add(box(0.5, 0.06, 0.46, '#2a3a5a', 0, 0.5, 0, 0.004)); g.add(box(0.5, 0.5, 0.05, '#2a3a5a', 0, 0.78, -0.22, 0.004));
  for (const s of [-1, 1]) { const w = mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 28), toonMat('#1a1a1e')); w.rotation.y = PI / 2; w.position.set(s * 0.3, 0.3, -0.08); g.add(outline(w, 0.004)); const hub = cylM(0.04, 0.04, 0.04, '#c8ccd4', s * 0.3, 0.3, -0.08, 0); hub.rotation.z = PI / 2; g.add(hub);
    for (let k = 0; k < 6; k++) { const sp = box(0.01, 0.58, 0.01, '#c8ccd4', s * 0.3, 0.3, -0.08, 0); sp.rotation.x = k * PI / 6; g.add(sp); }
    g.add(ball(0.06, '#1a1a1e', s * 0.2, 0.06, 0.24, 0.002)); g.add(box(0.03, 0.45, 0.03, '#c8ccd4', s * 0.24, 0.3, 0.22, 0)); g.add(box(0.03, 0.03, 0.5, '#c8ccd4', s * 0.25, 0.72, 0, 0)); g.add(box(0.03, 0.3, 0.03, '#c8ccd4', s * 0.24, 1.0, -0.26, 0)); }
  g.add(box(0.4, 0.03, 0.12, '#3a3a40', 0, 0.12, 0.3, 0)); return g; }
// double swinging doors: two leaves on vertical hinges with round windows (userData.leaves for the animation)
function swingDoors(w = 1.9, h = 2.3) { const g = new THREE.Group(), leaves = [];
  g.add(box(w + 0.24, 0.16, 0.16, '#9aa0a8', 0, h + 0.08, 0, 0.004)); for (const s of [-1, 1]) g.add(box(0.12, h, 0.16, '#9aa0a8', s * (w / 2 + 0.06), h / 2, 0, 0.004));
  for (const s of [-1, 1]) { const L = new THREE.Group(); L.position.set(s * w / 2, 0, 0); g.add(L); leaves.push(L);
    L.add(box(w / 2 - 0.02, h - 0.04, 0.05, '#c8d4d0', -s * w / 4, h / 2, 0, 0.006)); const win = mesh(new THREE.CircleGeometry(0.16, 20), toonMat('#9ac8e8'), { cast: false }); win.position.set(-s * w / 4, 1.6, 0.03); L.add(win); const win2 = win.clone(); win2.rotation.y = PI; win2.position.z = -0.03; L.add(win2);
    L.add(box(w / 2 - 0.1, 0.3, 0.06, '#9aa0a8', -s * w / 4, 0.4, 0, 0)); }
  g.userData.leaves = leaves; return g; }
// lab bits
function tubeRack(cols) { const g = new THREE.Group(); g.add(box(0.36, 0.05, 0.1, '#e8e8ec', 0, 0.06, 0, 0.003)); g.add(box(0.36, 0.03, 0.1, '#e8e8ec', 0, 0.16, 0, 0.003));
  cols.forEach((col, i) => { const x = -0.14 + i * 0.07, t = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 10, 1, true), toonMat('#e8f4ff', { transparent: true, opacity: 0.5, side: THREE.DoubleSide })); t.position.set(x, 0.12, 0); g.add(t); if (col) g.add(cylM(0.012, 0.012, 0.08, col, x, 0.07, 0, 0)); }); return g; }
function microscope() { const g = new THREE.Group(); g.add(rbox(0.2, 0.04, 0.26, 0.02, '#e8e8ec', 0, 0.02, 0, 0.003)); const arm = box(0.05, 0.3, 0.06, '#e8e8ec', 0, 0.18, -0.08, 0.003); arm.rotation.x = 0.2; g.add(arm);
  const tube = cylM(0.025, 0.025, 0.2, '#2a2a30', 0, 0.28, 0, 0.003); tube.rotation.x = -0.4; g.add(tube); g.add(box(0.14, 0.02, 0.12, '#2a2a30', 0, 0.12, 0.03, 0)); return g; }
function flask(col) { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.02, 0.09, 0.18, 18, 1, true), toonMat('#e8f4ff', { transparent: true, opacity: 0.5, side: THREE.DoubleSide })); b.position.y = 0.09; g.add(b); g.add(cylM(0.022, 0.022, 0.07, '#e8f4ff', 0, 0.21, 0, 0)); g.add(cylM(0.07, 0.085, 0.07, col, 0, 0.04, 0, 0)); return g; }
// a filing cabinet with a drawer that slides (userData.drawer)
function cabinet() { const g = new THREE.Group(); g.add(box(0.5, 1.3, 0.6, '#7a8088', 0, 0.65, 0, 0.008)); const dr = []; for (let i = 0; i < 4; i++) { const d = new THREE.Group(); d.position.set(0, 0.17 + i * 0.31, 0.3); g.add(d);
  d.add(box(0.46, 0.28, 0.04, '#8a9098', 0, 0, 0.02, 0.004)); d.add(box(0.14, 0.03, 0.03, '#c8ccd4', 0, 0.04, 0.05, 0)); d.add(box(0.42, 0.24, 0.54, '#5a6068', 0, 0, -0.27, 0)); dr.push(d); }
  g.userData.drawer = dr[2]; return g; }
// a generic gold statuette: a little toon figure on a black base
function statuette() { const g = new THREE.Group(), gold = toonMat('#e8b83a'); g.add(cylM(0.06, 0.07, 0.08, '#1a1a1a', 0, 0.04, 0, 0.003)); g.add(cylM(0.035, 0.05, 0.03, gold, 0, 0.095, 0, 0.002));
  const b = mesh(new THREE.CapsuleGeometry(0.035, 0.12, 4, 12), gold); b.position.y = 0.19; g.add(outline(b, 0.003)); g.add(ball(0.045, gold, 0, 0.31, 0, 0.003));
  for (const s of [-1, 1]) { const a = cylM(0.012, 0.012, 0.11, gold, s * 0.03, 0.2, 0.02, 0.002); a.rotation.x = 0.6; a.rotation.z = -s * 0.2; g.add(a); } return g; }
function podium() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.34, 0.42, 1.1, 6), toonMat('#3a2a5a')); b.position.y = 0.55; g.add(outline(b, 0.012)); g.add(cylM(0.42, 0.42, 0.06, '#e8b83a', 0, 1.13, 0, 0.004));
  const m = cylM(0.008, 0.008, 0.4, '#2a2a2a', 0, 1.34, 0.2, 0.002); m.rotation.x = 0.5; g.add(m); g.add(ball(0.03, '#1a1a1a', 0, 1.5, 0.3, 0.002)); return g; }
function pen() { const g = new THREE.Group(); g.add(cylM(0.009, 0.009, 0.15, '#2a4ab8', 0, 0, 0, 0.002)); g.add(cylM(0.004, 0.009, 0.025, '#e8e8ec', 0, -0.085, 0, 0)); g.add(box(0.005, 0.06, 0.012, '#e8e8ec', 0.01, 0.04, 0, 0)); return g; }
function packet() { const g = new THREE.Group(); const b = box(0.08, 0.1, 0.02, '#f4f0e4', 0, 0, 0, 0.002); b.rotation.z = 0.2; g.add(b); return g; }
function walkie() { const g = new THREE.Group(); g.add(rbox(0.06, 0.14, 0.035, 0.01, '#1a1a1e', 0, 0, 0, 0.002)); g.add(cylM(0.006, 0.006, 0.1, '#1a1a1e', 0.018, 0.11, 0, 0)); return g; }
function envelope() { const g = new THREE.Group(); g.add(box(0.26, 0.17, 0.01, '#e8dcb8', 0, 0, 0, 0.002)); return g; }
function toque(c) { const g = new THREE.Group(); g.add(cylM(0.28, 0.25, 0.32, '#ffffff', 0, 0.52, 0, 0.008)); const p = ball(0.34, '#ffffff', 0, 0.78, 0, 0.008); p.scale.set(1, 0.6, 1); g.add(p); c.hatG.add(g); return g; }
function headset(c) { const g = new THREE.Group(); const band = mesh(new THREE.TorusGeometry(0.45, 0.02, 6, 30, PI), toonMat('#1a1a1e')); band.position.y = 0.02; g.add(band); for (const s of [-1, 1]) { const e = cylM(0.1, 0.1, 0.06, '#1a1a1e', s * 0.45, 0.02, 0, 0.003); e.rotation.z = PI / 2; g.add(e); }
  const mic = cylM(0.008, 0.008, 0.3, '#1a1a1e', -0.38, -0.12, 0.16, 0); mic.rotation.x = 1.1; g.add(mic); c.hatG.add(g); return g; }

// ---------------------------------------------------------------- Oz props (1938 studio, hospital, 1960s home)
function vanity() { const g = new THREE.Group(); g.add(box(1.7, 0.78, 0.55, '#6a4a32', 0, 0.39, 0, 0.01)); g.add(box(1.76, 0.05, 0.6, '#4a3222', 0, 0.8, 0, 0.004));
  g.add(box(1.2, 1.05, 0.06, '#8a6a4a', 0, 1.42, -0.22, 0.008)); g.add(plane(1.06, 0.92, toonMat('#bcd0dc', { emissive: '#5a6a78', emissiveIntensity: 0.25 }), 0, 1.42, -0.185));
  const bulbs = []; for (let i = 0; i < 12; i++) { const k = i / 11, a = i < 4 ? [-0.6, 0.98 + i * 0.3] : i < 8 ? [-0.45 + (i - 4) * 0.3, 1.98] : [0.6, 0.98 + (i - 8) * 0.3]; const b = ball(0.045, glowMat('#f0dca8'), a[0], a[1], -0.17, 0); g.add(b); bulbs.push(b); }
  g.userData.bulbs = bulbs; return g; }
function makeupChair() { const g = new THREE.Group(); g.add(cylM(0.05, 0.08, 0.36, '#8a8a90', 0, 0.18, 0, 0.004)); g.add(cylM(0.3, 0.3, 0.04, '#6a6a70', 0, 0.02, 0, 0.004));
  g.add(rbox(0.56, 0.12, 0.52, 0.05, '#8a2a2a', 0, 0.42, 0, 0.008)); g.add(rbox(0.56, 0.72, 0.1, 0.05, '#8a2a2a', 0, 0.82, -0.24, 0.008)); for (const s of [-1, 1]) g.add(rbox(0.08, 0.06, 0.46, 0.02, '#4a3222', s * 0.3, 0.62, 0, 0.004)); return g; }
function puff() { const g = new THREE.Group(); const p = ball(0.07, '#f4f2ee', 0, 0, 0, 0.004); p.scale.set(1, 0.5, 1); g.add(p); g.add(cylM(0.03, 0.03, 0.012, '#c8a0b0', 0, 0.035, 0, 0.002)); return g; }
function brush() { const g = new THREE.Group(); const h = cylM(0.012, 0.016, 0.22, '#2a2a2a', 0, 0, 0, 0.002); g.add(h); g.add(cylM(0.018, 0.012, 0.03, '#c8ccd4', 0, 0.12, 0, 0.002)); g.add(cylM(0.026, 0.018, 0.07, '#f4f0e8', 0, 0.165, 0, 0.002)); return g; }
function jar(label, col, r = 0.09, h = 0.13) { const g = new THREE.Group(); g.add(cylM(r, r, h, '#f0ece4', 0, h / 2, 0, 0.004)); g.add(cylM(r * 1.04, r * 1.04, 0.035, col, 0, h + 0.017, 0, 0.003));
  const L = mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, h * 0.62, 24, 1, true, -0.9, 1.8), toonMat('#ffffff', { map: tex(256, 110, jarDraw(label, col)) }), { cast: false }); L.position.y = h / 2; g.add(L); return g; }
// a 1930s studio lamp: a round housing with a fresnel lens on a tall tripod; .lens glows, .light (a spot) shines
function studioLamp(col = '#ffe6b8', I = 6) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2, l = cylM(0.02, 0.02, 1.5, '#2a2a2e', Math.cos(a) * 0.25, 0.72, Math.sin(a) * 0.25, 0.003); l.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18); g.add(l); }
  g.add(cylM(0.025, 0.025, 0.7, '#2a2a2e', 0, 1.7, 0, 0.003)); const head = new THREE.Group(); head.position.y = 2.1; g.add(head);
  const hs = cylM(0.26, 0.3, 0.42, '#3a3a40', 0, 0, 0, 0.008); hs.rotation.x = PI / 2; head.add(hs); for (let i = 0; i < 4; i++) { const f = box(0.6, 0.012, 0.04, '#2a2a2e', 0, 0.12 - i * 0.08, -0.12, 0.002); head.add(f); }
  const lens = mesh(new THREE.CircleGeometry(0.24, 32), glowMat(col), { cast: false }); lens.position.z = 0.215; head.add(lens);
  for (const s of [-1, 1]) { const door = box(0.02, 0.46, 0.22, '#2a2a2e', s * 0.32, 0, 0.32, 0.003); door.rotation.y = s * 0.5; head.add(door); }
  const L = new THREE.SpotLight(col, I, 18, 0.5, 0.6, 1.2); L.position.set(0, 0, 0.25); const tg = new THREE.Object3D(); tg.position.set(0, -0.3, 3); head.add(tg); L.target = tg; L.castShadow = false; head.add(L);
  g.userData = { head, lens, light: L }; return g; }
// the big blimped 1938 colour camera on a pedestal: two film magazines on top, a lens hood, a seat
function bigCamera() { const g = new THREE.Group(); g.add(cylM(0.35, 0.45, 0.1, '#3a3a40', 0, 0.05, 0, 0.004)); g.add(cylM(0.09, 0.12, 1.0, '#4a4a50', 0, 0.6, 0, 0.005));
  const b = new THREE.Group(); b.position.y = 1.25; g.add(b); b.add(rbox(0.62, 0.5, 0.86, 0.08, '#2e3440', 0, 0, 0, 0.01)); b.add(rbox(0.5, 0.4, 0.3, 0.05, '#262a34', 0, 0, 0.55, 0.008));
  const hood = cylM(0.12, 0.2, 0.22, '#1a1a1e', 0, 0, 0.78, 0.004); hood.rotation.x = PI / 2; b.add(hood); b.add(mesh(new THREE.CircleGeometry(0.1, 24), toonMat('#3a5a8a', { emissive: '#1a2a4a', emissiveIntensity: 0.6 }), { cast: false })); b.children[b.children.length - 1].position.z = 0.9;
  for (const z of [-0.18, 0.2]) { const m = cylM(0.24, 0.24, 0.1, '#262a34', 0, 0.42, z, 0.006); m.rotation.z = PI / 2; b.add(m); }
  b.add(box(0.3, 0.04, 0.3, '#2a2a2e', 0.5, -0.5, -0.3, 0.004)); g.userData.body = b; return g; }
function megaphone() { const g = new THREE.Group(); const c = cylM(0.03, 0.14, 0.42, '#e8e0cc', 0, 0, 0, 0.004); c.rotation.x = PI / 2; g.add(c); return g; }
// the silver suit on a stand (the costume you are handed)
function tinSuit() { const g = new THREE.Group(); g.add(cylM(0.03, 0.03, 1.1, '#3a2a1e', 0, 0.55, 0, 0.003)); g.add(cylM(0.25, 0.25, 0.04, '#3a2a1e', 0, 0.02, 0, 0.003));
  g.add(rbox(0.52, 0.62, 0.36, 0.14, SILVER, 0, 1.3, 0, 0.01)); for (let i = 0; i < 4; i++) g.add(ball(0.025, RIVET, 0, 1.12 + i * 0.12, 0.18, 0));
  for (const s of [-1, 1]) { const a = cylM(0.08, 0.07, 0.56, SILVER, s * 0.33, 1.28, 0, 0.006); a.rotation.z = s * 0.12; g.add(a); }
  g.add(cylM(0.06, 0.06, 0.12, SILV2, 0, 1.66, 0, 0.004)); g.add(ball(0.24, SILVSKIN, 0, 1.92, 0, 0.008)); g.add(cylM(0.17, 0.19, 0.24, '#b9bfca', 0, 2.2, 0, 0.006)); g.add(cylM(0.2, 0.2, 0.04, RIVET, 0, 2.08, 0, 0.003)); return g; }
function strawHat() { const g = new THREE.Group(); g.add(cylM(0.36, 0.36, 0.03, '#d8b860', 0, 0, 0, 0.005)); g.add(cylM(0.17, 0.2, 0.2, '#d8b860', 0, 0.11, 0, 0.005)); g.add(cylM(0.205, 0.205, 0.05, '#8a3a2a', 0, 0.05, 0, 0.002));
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2, s = box(0.01, 0.01, 0.12, '#e8d080', Math.cos(a) * 0.36, -0.01, Math.sin(a) * 0.36, 0); s.rotation.y = -a; g.add(s); } return g; }
function tinCap() { const g = new THREE.Group(); g.add(cylM(0.17, 0.19, 0.24, '#b9bfca', 0, 0.12, 0, 0.006)); g.add(cylM(0.2, 0.2, 0.04, RIVET, 0, 0.0, 0, 0.003)); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; g.add(ball(0.018, RIVET, Math.cos(a) * 0.185, 0.12, Math.sin(a) * 0.185, 0)); } return g; }
// a 1930s bed with a wooden headboard, a pillow and a blanket
function bed(col = '#8a4a4a') { const g = new THREE.Group(); g.add(box(1.1, 0.36, 2.0, '#6a4a32', 0, 0.18, 0, 0.008)); g.add(rbox(1.04, 0.16, 1.94, 0.05, '#f0ece4', 0, 0.44, 0, 0.006)); g.add(box(1.16, 1.0, 0.08, '#5a3a24', 0, 0.62, -1.0, 0.008));
  g.add(rbox(0.6, 0.12, 0.34, 0.06, '#ffffff', 0, 0.56, -0.74, 0.005)); g.add(rbox(1.1, 0.07, 1.3, 0.03, col, 0, 0.54, 0.3, 0.006)); g.add(box(1.16, 0.5, 0.06, '#5a3a24', 0, 0.42, 1.0, 0.006)); return g; }
// the hospital bed: a white iron frame
function hospBed() { const g = new THREE.Group(); for (const [x, z] of [[-0.48, -0.95], [0.48, -0.95], [-0.48, 0.95], [0.48, 0.95]]) g.add(cylM(0.025, 0.025, 0.6, '#e8eaec', x, 0.3, z, 0.003));
  g.add(box(1.0, 0.06, 1.95, '#d8dadc', 0, 0.5, 0, 0.004)); g.add(rbox(0.96, 0.14, 1.9, 0.04, '#f6f6f4', 0, 0.6, 0, 0.005)); g.add(rbox(0.56, 0.12, 0.32, 0.05, '#ffffff', 0, 0.72, -0.72, 0.004)); g.add(rbox(1.0, 0.06, 1.25, 0.03, '#c8d8e0', 0, 0.69, 0.32, 0.005));
  for (const z of [-0.97, 0.97]) { g.add(cylM(0.02, 0.02, 1.0, '#e8eaec', 0, 0.95, z, 0.003)); g.children[g.children.length - 1].rotation.z = PI / 2; for (const x of [-0.48, 0.48]) g.add(cylM(0.025, 0.025, z < 0 ? 1.1 : 0.8, '#e8eaec', x, z < 0 ? 0.55 : 0.4, z, 0.003)); }
  return g; }
// the oxygen tent: a frame over the bed and a clear canopy, a green tank with a gauge
function oxyTent() { const g = new THREE.Group(); const fr = '#c8ccd0'; for (const z of [-1.0, 0.2]) { g.add(cylM(0.015, 0.015, 1.55, fr, -0.55, 0.78, z, 0.002)); g.add(cylM(0.015, 0.015, 1.55, fr, 0.55, 0.78, z, 0.002)); const t = cylM(0.015, 0.015, 1.1, fr, 0, 1.55, z, 0.002); t.rotation.z = PI / 2; g.add(t); }
  const can = mesh(new THREE.BoxGeometry(1.14, 0.9, 1.25), new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.22, roughness: 0.15, side: THREE.DoubleSide, depthWrite: false }), { cast: false }); can.position.set(0, 1.1, -0.4); g.add(can);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.14, 0.9, 1.25)), new THREE.LineBasicMaterial({ color: '#9ab0c0' })); edges.position.copy(can.position); g.add(edges); g.userData.can = can; return g; }
function oxyTank() { const g = new THREE.Group(); g.add(cylM(0.13, 0.13, 1.2, '#3a7a4a', 0, 0.62, 0, 0.008)); g.add(ball(0.13, '#3a7a4a', 0, 1.22, 0, 0.006)); g.add(cylM(0.03, 0.03, 0.12, '#c8c8c0', 0, 1.38, 0, 0.003));
  const gauge = cylM(0.06, 0.06, 0.03, '#f4f0e4', 0.07, 1.42, 0, 0.003); gauge.rotation.z = PI / 2; g.add(gauge); const hose = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 1.42, 0), V(0.3, 1.6, 0.1), V(0.6, 1.3, 0.2), V(0.8, 1.2, 0.25)]), 20, 0.018, 8), toonMat('#2a2a2a')); g.add(hose);
  g.add(cylM(0.18, 0.18, 0.05, '#2a2a2a', 0, 0.025, 0, 0.003)); return g; }
// a wall light box (x-rays, films)
function lightBox(w, h, map) { const g = new THREE.Group(); g.add(box(w + 0.1, h + 0.1, 0.08, '#d8dadc', 0, 0, 0, 0.006)); const p = plane(w, h, glowMat('#ffffff', { map }), 0, 0, 0.045); g.add(p); g.userData.face = p; return g; }
// the big executive desk with a candlestick phone, an ashtray, a blotter
function phone38() { const g = new THREE.Group(); g.add(cylM(0.06, 0.07, 0.03, '#141414', 0, 0.015, 0, 0.003)); g.add(cylM(0.014, 0.014, 0.24, '#141414', 0, 0.14, 0, 0.002)); g.add(cylM(0.04, 0.025, 0.05, '#141414', 0, 0.27, 0.02, 0.003));
  const rec = new THREE.Group(); rec.position.set(0.07, 0.17, 0); g.add(rec); rec.add(cylM(0.02, 0.028, 0.08, '#141414', 0, 0, 0, 0.002)); g.userData.rec = rec; return g; }
function execDesk() { const g = new THREE.Group(); g.add(box(2.0, 0.74, 0.95, '#5a3a22', 0, 0.37, 0, 0.01)); g.add(box(2.08, 0.05, 1.02, '#3e2818', 0, 0.765, 0, 0.004)); g.add(box(0.8, 0.012, 0.5, '#2e4a3a', 0, 0.795, 0.05, 0.002));
  g.add(cylM(0.07, 0.08, 0.03, '#b8a888', 0.7, 0.805, 0.2, 0.002)); for (let i = 0; i < 3; i++) g.add(box(0.26, 0.04, 0.34, ['#e8e0cc', '#d8c8a8', '#c8b898'][i], -0.75, 0.81 + i * 0.04, -0.15, 0.002)); return g; }
function bossChair() { const g = new THREE.Group(); g.add(cylM(0.05, 0.06, 0.4, '#2a2a2a', 0, 0.2, 0, 0.003)); g.add(rbox(0.62, 0.14, 0.58, 0.06, '#5a1e1a', 0, 0.47, 0, 0.006)); g.add(rbox(0.66, 0.9, 0.16, 0.08, '#5a1e1a', 0, 0.95, -0.26, 0.008)); return g; }
function cigar() { const g = new THREE.Group(); const c = cylM(0.012, 0.012, 0.14, '#6a3a1e', 0, 0, 0, 0.002); c.rotation.z = PI / 2; g.add(c); g.add(ball(0.013, glowMat('#ff7a2a'), 0.072, 0, 0, 0)); return g; }
// the editing room: film cans, reels, a bin
function filmCan(col = '#8a8e96') { const g = new THREE.Group(); g.add(cylM(0.19, 0.19, 0.05, col, 0, 0.025, 0, 0.004)); g.add(cylM(0.2, 0.2, 0.012, '#6a6e76', 0, 0.05, 0, 0.002)); return g; }
function reel() { const g = new THREE.Group(); const d = cylM(0.2, 0.2, 0.02, '#c8ccd4', 0, 0, 0, 0.004); d.rotation.x = PI / 2; g.add(d); const f = cylM(0.13, 0.13, 0.03, '#3a2a1e', 0, 0, 0, 0.003); f.rotation.x = PI / 2; g.add(f);
  for (let i = 0; i < 3; i++) { const h = mesh(new THREE.CircleGeometry(0.04, 16), toonMat('#2a2a2a'), { cast: false }); const a = i / 3 * PI * 2; h.position.set(Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0.017); g.add(h); } return g; }
function bin() { const g = new THREE.Group(); g.add(cylM(0.24, 0.2, 0.5, '#5a6a5a', 0, 0.25, 0, 0.006)); g.add(cylM(0.25, 0.25, 0.03, '#4a5a4a', 0, 0.5, 0, 0.003)); return g; }
function eraser() { const g = new THREE.Group(); g.add(rbox(0.16, 0.05, 0.07, 0.015, '#f09aa8', 0, 0, 0, 0.004)); g.add(rbox(0.07, 0.052, 0.072, 0.01, '#4a7ac8', -0.05, 0, 0, 0.002)); return g; }
// the recording studio: a 1930s ribbon microphone on a stand; a lathe cutting a lacquer disc
function ribbonMic() { const g = new THREE.Group(); g.add(cylM(0.2, 0.22, 0.04, '#2a2a2e', 0, 0.02, 0, 0.004)); g.add(cylM(0.018, 0.018, 1.5, '#c8ccd4', 0, 0.77, 0, 0.003));
  const m = new THREE.Group(); m.position.y = 1.62; g.add(m); m.add(rbox(0.12, 0.2, 0.08, 0.04, '#c8ccd4', 0, 0, 0, 0.005)); for (let i = 0; i < 6; i++) m.add(box(0.1, 0.008, 0.085, '#6a6e76', 0, -0.07 + i * 0.028, 0, 0)); g.userData.head = m; return g; }
function lathe() { const g = new THREE.Group(); g.add(box(0.9, 0.8, 0.7, '#4a3a2e', 0, 0.4, 0, 0.008)); g.add(box(0.94, 0.04, 0.74, '#2a2a2e', 0, 0.82, 0, 0.003));
  const disc = new THREE.Group(); disc.position.set(-0.08, 0.86, 0); g.add(disc); disc.add(cylM(0.25, 0.25, 0.012, '#141416', 0, 0, 0, 0.003)); disc.add(cylM(0.07, 0.07, 0.014, '#c8322a', 0, 0.001, 0, 0)); disc.add(box(0.2, 0.014, 0.01, '#3a3a40', 0.13, 0.002, 0, 0));
  const arm = new THREE.Group(); arm.position.set(0.32, 0.92, -0.2); g.add(arm); arm.add(box(0.04, 0.04, 0.4, '#c8ccd4', 0, 0, 0.18, 0.003)); arm.add(cylM(0.04, 0.04, 0.08, '#c8ccd4', 0, 0.02, 0, 0.003)); g.userData = { disc, arm }; return g; }
// the 1960s living room: a wooden cabinet television with rabbit ears; a sofa; a birthday cake
function tv60(map) { const g = new THREE.Group(); g.add(rbox(1.0, 0.8, 0.55, 0.06, '#7a4a2a', 0, 0.62, 0, 0.01)); for (const x of [-0.4, 0.4]) g.add(cylM(0.025, 0.015, 0.22, '#3a2a1e', x, 0.11, 0, 0.003));
  g.add(rbox(0.66, 0.52, 0.04, 0.06, '#2a2a2a', -0.08, 0.64, 0.27, 0.004)); const scr = plane(0.6, 0.46, glowMat('#ffffff', { map }), -0.08, 0.64, 0.295); g.add(scr);
  for (let i = 0; i < 2; i++) g.add(cylM(0.03, 0.03, 0.02, '#c8b070', 0.38, 0.75 - i * 0.14, 0.28, 0.002)); for (const s of [-1, 1]) { const a = cylM(0.006, 0.006, 0.6, '#c8ccd4', s * 0.15, 1.28, 0, 0); a.rotation.z = s * 0.5; g.add(a); } g.add(ball(0.05, '#3a3a3a', 0, 1.04, 0, 0.003)); g.userData.screen = scr; return g; }
function sofa(col = '#3a7a7a') { const g = new THREE.Group(); g.add(rbox(1.9, 0.42, 0.8, 0.08, col, 0, 0.3, 0, 0.01)); g.add(rbox(1.9, 0.5, 0.2, 0.08, col, 0, 0.7, -0.32, 0.01)); for (const s of [-1, 1]) g.add(rbox(0.18, 0.56, 0.8, 0.07, col, s * 1.0, 0.4, 0, 0.008));
  for (const x of [-0.85, 0.85]) for (const z of [-0.3, 0.3]) g.add(cylM(0.025, 0.015, 0.12, '#2a1e14', x, 0.06, z, 0.002)); return g; }
function cake95() { const g = new THREE.Group(); g.add(cylM(0.28, 0.28, 0.12, '#f4e8f0', 0, 0.06, 0, 0.006)); g.add(cylM(0.2, 0.2, 0.1, '#f8f0f4', 0, 0.17, 0, 0.005)); g.add(cylM(0.29, 0.29, 0.02, '#e86a8a', 0, 0.11, 0, 0.002));
  const flames = []; for (const [x, d] of [[-0.07, '9'], [0.07, '5']]) { const tx = tex(96, 128, (c, W, H) => { stroked(c, d, W / 2, H / 2 + 8, 118, '#e8b83a', 12); }); const p = plane(0.13, 0.17, toonMat('#ffffff', { map: tx, transparent: true, side: THREE.DoubleSide }), x, 0.31, 0.04); g.add(p);
    g.add(cylM(0.006, 0.006, 0.05, '#ffffff', x, 0.42, 0.04, 0)); const f = ball(0.018, glowMat('#ffb030'), x, 0.46, 0.04, 0); f.scale.y = 1.6; g.add(f); flames.push(f); } g.userData.flames = flames; return g; }
function pFrame(map, w = 0.32, h = 0.4, col = '#8a6a3a') { const g = new THREE.Group(); g.add(box(w + 0.06, h + 0.06, 0.03, col, 0, 0, 0, 0.004)); g.add(plane(w, h, toonMat('#ffffff', { map }), 0, 0, 0.017)); return g; }
// the playback horn on the soundstage (it plays the recorded song while the actor mouths it)
function hornSpeaker() { const g = new THREE.Group(); g.add(cylM(0.25, 0.3, 0.06, '#2a2a2e', 0, 0.03, 0, 0.004)); g.add(cylM(0.03, 0.03, 1.2, '#3a3a40', 0, 0.62, 0, 0.003)); g.add(box(0.36, 0.3, 0.3, '#3a3a40', 0, 1.3, 0, 0.006));
  const h = cylM(0.06, 0.42, 0.7, '#c8a040', 0, 1.36, 0.46, 0.008); h.rotation.x = PI / 2; g.add(h); const m = mesh(new THREE.CircleGeometry(0.4, 28), toonMat('#2a2420'), { cast: false }); m.position.set(0, 1.36, 0.805); g.add(m); return g; }
const slateDraw = (c, W, H) => { c.fillStyle = '#1e1e22'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f0e4'; c.lineWidth = 4; c.strokeRect(8, 8, W - 16, H - 16); c.beginPath(); c.moveTo(8, H * 0.5); c.lineTo(W - 8, H * 0.5); c.moveTo(W / 2, H * 0.5); c.lineTo(W / 2, H - 8); c.stroke();
  letter(c, 'BAILE · TOMA 3', W / 2, H * 0.28, 30, '#f4f0e4', FONT, 900); letter(c, '1938', W * 0.25, H * 0.75, 48, '#ffd43b', FONT, 900); letter(c, 'PLATÓ 27', W * 0.75, H * 0.75, 30, '#f4f0e4', FONT, 900); };

export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { stage: V(0, 0, 0), office: V(-3000, 0, 0), makeup: V(3000, 0, 0), bed: V(-3000, 0, 3000), hosp: V(3000, 0, 3000), edit: V(0, 0, 3000), rec: V(0, 0, -3000), home: V(3000, 0, -3000) };
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const loc = (s, v) => [v.x - O[s].x, v.y - O[s].y, v.z - O[s].z];
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const S = makeCamera(ctx, W3);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, handOf, place, crowd, clap, handsToFace, crossArms, chin, scratchHead, cast, seatY } = P;
  const hl = (s, c) => loc(s, headW(c));
  // explicit framings (pos, look in set-local metres)
  const PL = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll, meta: { r: 90, size: 'ws', yaw: Math.atan2(pos[0] - look[0], pos[2] - look[2]), pitch: Math.asin(Math.max(-1, Math.min(1, (pos[1] - look[1]) / Math.max(1e-6, Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]))))), sx: 0.5, sy: 0.5, T: look, d: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]) } });
  // a cam function with an extra roll on top (keeps the shot.js metadata for the QA)
  const rollCam = (base, fn) => { const f = (c) => { const r = base(c); r.roll = (r.roll || 0) + fn(c.t); return r; }; f.meta = base.meta; f.cutTimes = base.cutTimes; return f; };

  // ---------------------------------------------------------------- sky, moon and stars (unused here: the windows carry their own views)
  const sky = K.sky(scene, {});
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { const f = off(); o.position.set(cam.position.x + f[0], cam.position.y + f[1], cam.position.z + f[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const TEX = Object.fromEntries(['star', 'q', 'excl', 'note', 'sweat', 'bulb', 'glow', 'spark', 'smoke', 'impact', 'flash', 'swirl', 'pum', 'zas', 'pop', 'leaf', 'fly', 'heat', 'moth', 'flame', 'check', 'heart'].map((k) => [k, spriteTex(k)]));
  const MOON = [-160, 120, 260];
  const moon = follow(mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#f4f0dc', fog: false }), { cast: false }), () => MOON, true); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#bcd0ff', transparent: true, opacity: 0.45, depthWrite: false, fog: false })); moonGlow.scale.setScalar(70); follow(moonGlow, () => [MOON[0] * 0.997, MOON[1] * 0.997, MOON[2] * 0.997]); scene.add(moonGlow);
  const starsM = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 1500 }, (_, i) => { const k = Math.floor(i / 3), a = hash(k, 1) * PI * 2, e = 0.1 + hash(k, 2) * 1.3; return [Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500][i % 3]; }), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 }));
  starsM.frustumCulled = false; starsM.onBeforeRender = (r, sc, cam) => { starsM.position.copy(cam.position); starsM.updateMatrixWorld(); }; scene.add(starsM);
  const nightSky = (cols, moonOn = true) => () => { sky.visible = true; sky.setColors(cols.top, cols.mid, cols.hor); moon.visible = moonOn; moonGlow.visible = moonOn; starsM.visible = true; };
  const indoor = () => { sky.visible = false; moon.visible = false; moonGlow.visible = false; starsM.visible = false; };

  // ---------------------------------------------------------------- effects: sprite and light pools, dynamic canvases
  const sprites = Array.from({ length: 260 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; return s; };
  const LIGHTS = Array.from({ length: 4 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const ptLight = (root, pos, col, I, dist, decay = 1.4) => { const L = new THREE.PointLight(col, I, dist, decay); L.position.set(...pos); L.castShadow = false; root.add(L); return L; };
  const clockMesh = (hh, s = 0.36) => { const g = new THREE.Group(); g.add(outline(mesh(new THREE.CylinderGeometry(s / 2, s / 2, 0.04, 32), toonMat('#f8f6ee')), 0.006)); g.children[0].rotation.x = PI / 2;
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, m = box(0.012, 0.03, 0.01, '#222', Math.sin(a) * s * 0.4, Math.cos(a) * s * 0.4, 0.025, 0); m.rotation.z = -a; g.add(m); }
    const hand = (L, w, a) => { const h = box(w, L, 0.01, '#111', 0, 0, 0.03, 0); h.geometry.translate(0, L / 2, 0); h.rotation.z = a; g.add(h); };
    hand(s * 0.24, 0.02, -hh / 12 * PI * 2); hand(s * 0.36, 0.012, -(hh % 1) * PI * 2); return g; };


  // a wall clock whose hands are set every frame (userData.set(hours))
  const wallClock = (s = 0.36) => { const g = new THREE.Group(); const f = outline(mesh(new THREE.CylinderGeometry(s / 2, s / 2, 0.04, 32), toonMat('#f8f6ee')), 0.006); f.rotation.x = PI / 2; g.add(f);
    g.add(outline(mesh(new THREE.TorusGeometry(s / 2, 0.018, 8, 32), toonMat('#3a2a1e')), 0.004));
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, m = box(0.012, 0.03, 0.01, '#222', Math.sin(a) * s * 0.4, Math.cos(a) * s * 0.4, 0.025, 0); m.rotation.z = -a; g.add(m); }
    const hand = (L, w) => { const h = box(w, L, 0.01, '#111', 0, 0, 0.03, 0); h.geometry.translate(0, L / 2, 0); g.add(h); return h; };
    const hh = hand(s * 0.24, 0.022), mm = hand(s * 0.36, 0.013); g.userData.set = (hr) => { hh.rotation.z = -hr / 12 * PI * 2; mm.rotation.z = -(hr % 1) * PI * 2; }; return g; };
  const toonTree = (s = 1, seed = 1) => { const g = new THREE.Group(); g.add(cylM(0.16 * s, 0.24 * s, 2.2 * s, '#6a4a2e', 0, 1.1 * s, 0, 0.01));
    for (let i = 0; i < 4; i++) g.add(ball((0.75 + 0.3 * hash(seed, i)) * s, ['#3a7a3a', '#4a8a3a', '#2e6a34'][i % 3], (hash(seed, i + 4) - 0.5) * 1.0 * s, (2.5 + 0.5 * hash(seed, i + 8)) * s, (hash(seed, i + 12) - 0.5) * 0.8 * s, 0.012)); return g; };
  const posterTex = (seed, title) => tex(300, 420, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, ['#2a1a4a', '#4a1a1a', '#1a3a4a'][seed % 3]); g.addColorStop(1, ['#c8783a', '#e8b83a', '#e86a4a'][seed % 3]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,240,200,0.9)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(W * hash(seed, i), H * 0.5 * hash(seed, i + 9), 3, 0, PI * 2); c.fill(); }
    c.fillStyle = '#1a1410'; c.beginPath(); c.arc(W * 0.5, H * 0.52, 60, 0, PI * 2); c.fill(); c.fillRect(W * 0.5 - 50, H * 0.58, 100, 140); letter(c, title, W / 2, H * 0.16, 44, '#fff4d8', SERIF, 900); letter(c, '1938', W / 2, H * 0.92, 30, '#fff4d8', FONT, 900); });

  // ================================================================ the soundstage, 1938: a wooden dance floor before a painted backdrop of hills and
  // trees, two built trees, tall studio lamps on tripods, a big blimped colour camera, a director's chair, the costume rack
  const st = G.stage;
  const stageLamps = [];
  let tinStand;
  {
    st.add(box(30, 0.1, 26, '#34302c', 0, -0.05, 0, 0)); const fl = K.floorTex('boards', '#b88a5a', 5); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(4, 3);
    st.add(box(4.6, 0.14, 3.4, toonMat('#ffffff', { map: fl }), 0, 0.07, 0, 0.01)); st.add(box(4.7, 0.04, 3.5, '#5a3a22', 0, 0.01, 0, 0.004));
    const bd = plane(19, 7.6, toonMat('#ffffff', { map: tex(2048, 820, backdropDraw) }), 0, 3.7, -6.6); st.add(bd);
    st.add(box(19.4, 0.3, 0.3, '#2a2420', 0, 7.6, -6.6, 0.004)); for (const s of [-1, 1]) st.add(box(1.2, 8.4, 0.4, '#1e1a1a', s * 9.8, 4.2, -6.4, 0.01));
    for (const [x, z, s, sd] of [[-3.7, -4.3, 1.05, 3], [4.1, -4.9, 1.2, 7], [-6.4, -5.6, 1.3, 9], [6.8, -5.8, 1.0, 11]]) { const t = toonTree(s, sd); t.position.set(x, 0, z); st.add(t); }
    for (let i = 0; i < 30; i++) { const b = ball(0.12 + 0.12 * hash(i, 2), ['#d84a5a', '#e8c84a', '#f4f0e4', '#c86ad8'][i % 4], -6 + 12 * hash(i, 3), 0.1, -3.2 - 2.6 * hash(i, 4), 0.004); st.add(b); }
    for (const s of [-1, 1]) st.add(box(0.3, 10, 22, '#141210', s * 11, 5, 0, 0));
    st.add(box(24, 0.3, 0.5, '#2a2a2e', 0, 8.2, -2, 0.004)); st.add(box(24, 0.3, 0.5, '#2a2a2e', 0, 8.2, 3, 0.004));
    for (const [x, z, aim] of [[-3.8, 2.6, [0, 1.2, 0]], [4.0, 2.2, [0, 1.2, 0]], [-4.8, -1.6, [0, 1.2, -0.5]], [5.2, -2.0, [0, 1.2, -0.5]]]) {
      const L = studioLamp('#ffe6b8', 3.4); L.position.set(x, 0, z); L.rotation.y = Math.atan2(aim[0] - x, aim[2] - z); L.userData.head.rotation.x = 0.2; st.add(L); stageLamps.push(L); }
    { const cm = bigCamera(); cm.position.set(1.9, 0, 4.6); cm.rotation.y = Math.atan2(-1.9, -4.6); st.add(cm); }
    { const ch = directorChair(tex(256, 96, signDraw2('DIRECTOR', '#2a2a2a', '#f4f0e4'))); ch.position.set(3.6, 0, 4.9); ch.rotation.y = Math.atan2(-3.6, -4.9); st.add(ch); }
    { const r = new THREE.Group(); r.position.set(-3.0, 0, 1.6); r.rotation.y = 0.6; st.add(r); r.add(cylM(0.02, 0.02, 1.9, '#3a3a40', -0.8, 0.95, 0, 0.003)); r.add(cylM(0.02, 0.02, 1.9, '#3a3a40', 0.8, 0.95, 0, 0.003));
      const bar = cylM(0.02, 0.02, 1.7, '#3a3a40', 0, 1.88, 0, 0.003); bar.rotation.z = PI / 2; r.add(bar); for (let i = 0; i < 4; i++) { const c = box(0.36, 0.8, 0.05, ['#6a2a3a', '#2a4a6a', '#a8823e', '#4a6a3a'][i], -0.55 + i * 0.3, 1.45, 0, 0.004); c.rotation.y = 0.9; r.add(c); } }
    tinStand = tinSuit(); tinStand.position.set(-1.2, 0.14, -0.2); st.add(tinStand); tinStand.visible = false;
    for (let i = 0; i < 6; i++) { const cb = mesh(new THREE.TorusGeometry(0.22 + 0.05 * hash(i, 2), 0.02, 6, 24), toonMat('#141414')); cb.rotation.x = PI / 2; cb.position.set(-5 + 10 * hash(i, 3), 0.02, 2 + 3 * hash(i, 4)); st.add(cb); }
    for (const [x, z] of [[-5.2, 3.8], [5.6, 3.4]]) { st.add(rbox(0.5, 0.26, 0.34, 0.08, '#8a7a5a', x, 0.13, z, 0.004)); st.add(rbox(0.5, 0.26, 0.34, 0.08, '#8a7a5a', x + 0.1, 0.38, z, 0.004)); }
    { const sp = new THREE.PointLight('#ffe0b0', 2.2, 12, 1.4); sp.position.set(0, 4.5, 2.5); st.add(sp); }
  }

  // ================================================================ the executive office: a big desk, a candlestick phone, a cigar, posters, a door
  const of = G.office;
  const contractD = dyn(360, 520);
  let offRoom, offDoor, phoneP, offLamp;
  {
    offRoom = K.room({ open: [], w: 6, d: 5, h: 3.1, wall: 'wallpaper', wallColor: '#c8b890', floor: 'carpet', floorColor: '#6a2a2a', seed: 7, window: { wall: 'back', x: 1.7, y: 1.75, w: 1.6, h: 1.4, view: 'day', light: 1.1 } }); of.add(offRoom.group);
    of.add(box(6, 0.9, 0.04, '#5a3a22', 0, 0.45, -2.47, 0.004)); for (const s of [-1, 1]) of.add(box(0.04, 0.9, 5, '#5a3a22', s * 2.97, 0.45, 0, 0.004));
    { const d = execDesk(); d.position.set(0, 0, -0.9); of.add(d); }
    { const c = bossChair(); c.position.set(0, 0, -1.7); of.add(c); }
    for (const x of [-0.7, 0.7]) { const c = new THREE.Group(); c.position.set(x, 0, 0.35); c.rotation.y = PI + (x < 0 ? -0.25 : 0.25); of.add(c); c.add(rbox(0.5, 0.1, 0.48, 0.04, '#2a4a3a', 0, 0.46, 0, 0.005)); c.add(rbox(0.5, 0.55, 0.08, 0.04, '#2a4a3a', 0, 0.75, -0.2, 0.005)); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) c.add(cylM(0.02, 0.02, 0.42, '#3a2a1e', a, 0.21, b, 0.002)); }
    phoneP = phone38(); phoneP.position.set(-0.62, 0.79, -1.0); phoneP.rotation.y = 0.4; of.add(phoneP);
    { const p = plane(0.34, 0.49, toonMat('#ffffff', { map: contractD.tex }), 0.1, 0.802, -0.62); p.rotation.x = -PI / 2; p.rotation.z = 0.08; of.add(p); }
    { const a = cigar(); a.position.set(0.72, 0.83, -0.7); a.rotation.y = 0.5; of.add(a); }
    for (const [x, s, t] of [[-1.7, 0, 'ESTRELLAS'], [-0.6, 1, 'EL GRAN BAILE'], [-2.97, 2, 'TORMENTA']]) { const f = pFrame(posterTex(s, t), 0.62, 0.86, '#c8a040'); if (x === -2.97) { f.position.set(-2.95, 1.75, -0.4); f.rotation.y = PI / 2; } else f.position.set(x, 1.8, -2.45); of.add(f); }
    { const cab = new THREE.Group(); cab.position.set(-2.6, 0, -1.9); of.add(cab); cab.add(box(0.7, 1.9, 0.4, '#5a3a22', 0, 0.95, 0, 0.008)); for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) cab.add(box(0.08, 0.3, 0.26, ['#8a2a2a', '#2a4a6a', '#e8d8b0', '#3a5a3a'][(i + k) % 4], -0.24 + k * 0.095, 0.55 + i * 0.5, 0.04, 0.002)); }
    offDoor = new THREE.Group(); offDoor.position.set(2.96, 0, 1.4); of.add(offDoor); of.add(box(0.1, 2.3, 1.06, '#3a2a1e', 2.97, 1.15, 0.92, 0.004));
    { const leaf = new THREE.Group(); leaf.position.set(0, 0, -0.48); offDoor.add(leaf); leaf.add(box(0.05, 2.15, 0.94, '#7a5a3a', -0.03, 1.08, 0.47, 0.006)); leaf.add(plane(0.5, 0.6, glowMat('#e8f0e0', { transparent: true, opacity: 0.6 }), -0.06, 1.6, 0.47)); leaf.children[1].rotation.y = -PI / 2;
      leaf.add(ball(0.04, '#c8a040', -0.08, 1.0, 0.85, 0.003)); offDoor.userData.leaf = leaf; }
    offLamp = K.lamp(of, { kind: 'desk', x: 0.85, y: 0.79, z: -1.15, shade: '#2a6a4a', power: 2, light: { intensity: 0.8, distance: 4 } });
    { const pl = new THREE.Group(); pl.position.set(2.5, 0, -2.0); of.add(pl); pl.add(cylM(0.2, 0.16, 0.4, '#8a4a2a', 0, 0.2, 0, 0.004)); for (let i = 0; i < 6; i++) { const l = ball(0.22, '#3a7a3a', (hash(i, 2) - 0.5) * 0.4, 0.6 + i * 0.12, (hash(i, 3) - 0.5) * 0.4, 0.004); l.scale.y = 0.6; pl.add(l); } }
  }

  // ================================================================ the make-up room: a mirror ringed with bulbs, the red chair, jars, a wall clock, the rack
  const mu = G.makeup;
  let mkClock, vanityG;
  {
    const r = K.room({ open: [], w: 5, d: 4.5, h: 2.9, wall: 'plaster', wallColor: '#e8d4b8', floor: 'checker', floorColor: '#e8e4dc', seed: 9 }); mu.add(r.group);
    vanityG = vanity(); vanityG.position.set(0, 0, -1.95); mu.add(vanityG);
    { const ch = makeupChair(); ch.position.set(0, 0, -1.12); mu.add(ch); }
    for (const [x, l, col] of [[-0.62, 'BLANCO', '#e8e4dc'], [0.5, 'ALUMINIO', '#8a909c'], [0.72, 'POLVOS', '#d8a0b0']]) { const j = jar(l, col); j.position.set(x, 0.825, -1.82); j.rotation.y = -x * 0.4; mu.add(j); }
    for (let i = 0; i < 5; i++) mu.add(cylM(0.02, 0.02, 0.16, ['#c8322a', '#2a2a2a', '#d8a0b0', '#3a5a8a', '#e8b83a'][i], -0.3 + i * 0.07, 0.9, -1.9, 0.002));
    mkClock = wallClock(0.42); mkClock.position.set(-1.6, 2.15, -2.22); mu.add(mkClock);
    { const s = tinSuit(); s.position.set(1.85, 0, -1.6); s.rotation.y = -0.5; mu.add(s); }
    { const sign = plane(0.9, 0.24, toonMat('#ffffff', { map: tex(360, 96, signDraw2('MAQUILLAJE', '#2a2a2a', '#f4e8c8')) }), -1.6, 2.55, -2.22); mu.add(sign); }
    for (const [x, y, s] of [[-2.47, 1.5, 0], [-2.47, 1.5, 1]]) { const f = pFrame(posterTex(s + 3, s ? 'VALS' : 'CLAQUÉ'), 0.5, 0.7, '#c8a040'); f.position.set(x, y, -0.6 + s * 0.9); f.rotation.y = PI / 2; mu.add(f); }
    { const L = new THREE.PointLight('#fff0d0', 1.15, 6, 1.4); L.position.set(0, 1.6, -1.6); mu.add(L); }
    K.lamp(mu, { kind: 'pendant', x: 0, y: 2.6, z: 0.2, drop: 0.25, shade: '#f4e8c8', power: 1.4, light: { intensity: 0.3, distance: 6 } });
  }

  // ================================================================ the bedroom at night: the bed, a bedside lamp, the moonlit window, the calendar
  const bd = G.bed;
  let bedLamp, bedRoom;
  {
    bedRoom = K.room({ open: [], w: 4.6, d: 4.2, h: 2.8, wall: 'wallpaper', wallColor: '#5a6a8a', floor: 'boards', floorColor: '#6a4a32', seed: 13, window: { wall: 'left', x: -0.6, y: 1.6, w: 1.2, h: 1.3, view: 'night', light: 0.7 } }); bd.add(bedRoom.group);
    { const b = bed('#8a3a4a'); b.position.set(0.3, 0, -1.05); bd.add(b); }
    bd.add(box(0.5, 0.6, 0.45, '#5a3a24', 1.2, 0.3, -1.75, 0.006)); bedLamp = K.lamp(bd, { kind: 'desk', x: 1.2, y: 0.6, z: -1.8, shade: '#e8d8a0', power: 2, light: { intensity: 1.2, distance: 5 } });
    { const c = plane(0.4, 0.54, toonMat('#ffffff', { map: tex(240, 320, calDraw38) }), -1.2, 1.6, -2.07); bd.add(c); }
    { const ck = wallClock(0.3); ck.position.set(1.2, 0.68, -1.85); ck.rotation.x = -0.15; ck.scale.setScalar(0.5); ck.userData.set(3.1); bd.add(ck); }
    { const ch = new THREE.Group(); ch.position.set(-1.5, 0, 0.6); ch.rotation.y = 0.8; bd.add(ch); ch.add(rbox(0.48, 0.08, 0.46, 0.03, '#6a4a32', 0, 0.45, 0, 0.004)); ch.add(box(0.48, 0.6, 0.05, '#6a4a32', 0, 0.78, -0.21, 0.004)); for (const [a, b2] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) ch.add(cylM(0.02, 0.02, 0.44, '#4a3222', a, 0.22, b2, 0.002));
      ch.add(rbox(0.5, 0.06, 0.4, 0.02, SILVER, 0, 0.52, 0.0, 0.004)); }
    { const L = new THREE.PointLight('#8aa8ff', 1.2, 7, 1.2); L.position.set(-1.8, 1.8, -0.4); bd.add(L); }
  }

  // ================================================================ the hospital ward, 1938: iron beds, the oxygen tent and its tank, a screen, the x-ray box
  const hp = G.hosp;
  const BED = [0.9, -1.4];
  let tentG, xrayBox, hospRoom;
  {
    const r = hospRoom = K.room({ open: [], w: 7, d: 6, h: 3.2, wall: 'tile', wallColor: '#e2eae6', floor: 'tiles', floorColor: '#c4ccc8', seed: 17, window: { wall: 'right', x: -0.4, y: 1.8, w: 1.4, h: 1.4, view: 'night', light: 0.5 } }); hp.add(r.group);
    for (const x of [-2.2, BED[0], 3.0]) { const b = hospBed(); b.position.set(x, 0, BED[1]); hp.add(b); }
    tentG = oxyTent(); tentG.position.set(BED[0], 0, BED[1]); hp.add(tentG);
    { const t = oxyTank(); t.position.set(BED[0] + 0.95, 0, BED[1] - 0.75); t.rotation.y = PI; hp.add(t); }
    { const cu = curtain(2.2, '#a8c8c0'); cu.position.set(-0.75, 0, BED[1]); cu.rotation.y = PI / 2; hp.add(cu); }
    xrayBox = lightBox(0.86, 1.06, tex(430, 530, xrayDraw)); xrayBox.position.set(-1.1, 1.75, -2.93); hp.add(xrayBox);
    hp.add(box(0.5, 0.75, 0.4, '#e8eaec', BED[0] - 0.85, 0.375, BED[1] - 0.6, 0.006)); hp.add(cylM(0.04, 0.05, 0.16, '#c8e0f0', BED[0] - 0.85, 0.83, BED[1] - 0.6, 0.003));
    { const c = wallClock(0.36); c.position.set(BED[0], 2.6, -2.93); c.userData.set(2.4); hp.add(c); }
    K.lamp(hp, { kind: 'pendant', x: BED[0], y: 3.0, z: BED[1] + 0.6, drop: 0.6, shade: '#e8ecef', power: 2.5, light: { intensity: 1.2, distance: 6 } });
    K.lamp(hp, { kind: 'pendant', x: -2.0, y: 3.0, z: 0.4, drop: 0.6, shade: '#e8ecef', power: 2.5, light: { intensity: 0.9, distance: 6 } });
  }

  // ================================================================ the editing room: a light-box table with the film strip, the test photos, cans, the bin
  const ed = G.edit;
  const stripD = dyn(900, 300);
  const binG = bin();
  const PHOT = [[1.08, -1.32, 0.12, 0], [1.46, -1.22, -0.1, 1], [1.84, -1.34, 0.2, 2]];
  {
    const r = K.room({ open: [], w: 5.4, d: 4.6, h: 2.8, wall: 'brick', wallColor: '#8a5a4a', floor: 'concrete', floorColor: '#7a7670', seed: 19 }); ed.add(r.group);
    ed.add(box(0.9, 0.86, 1.6, '#4a4a50', -0.6, 0.43, -1.0, 0.01)); ed.add(plane(0.72, 1.4, glowMat('#fff8e8'), -0.6, 0.865, -1.0)); ed.children[ed.children.length - 1].rotation.x = -PI / 2;
    { const p = plane(1.3, 0.43, toonMat('#ffffff', { map: stripD.tex, emissive: '#ffffff', emissiveIntensity: 0.1 }), -0.6, 0.868, -1.0); p.rotation.set(-PI / 2, 0, PI / 2); ed.add(p); }
    for (const [x, z] of [[-0.92, -0.32], [-0.28, -1.66]]) { const rl = reel(); rl.position.set(x, 0.9, z); rl.rotation.x = -PI / 2 + 0.3; ed.add(rl); }
    ed.add(box(1.3, 0.8, 0.8, '#6a4a32', 1.45, 0.4, -1.3, 0.008)); ed.add(box(1.36, 0.04, 0.86, '#4a3222', 1.45, 0.82, -1.3, 0.003));
    for (const [x, z, rz, k] of PHOT) { const p = plane(0.3, 0.38, toonMat('#ffffff', { map: tex(300, 380, tinPhotoDraw(k)) }), x, 0.845 + k * 0.002, z); p.rotation.x = -PI / 2; p.rotation.z = rz; ed.add(p); }
    for (let i = 0; i < 3; i++) { ed.add(box(4.6, 0.04, 0.42, '#5a4a3a', 0, 0.9 + i * 0.6, -2.05, 0.004)); for (let k = 0; k < 9; k++) { const c = filmCan(['#8a8e96', '#9a8a6a', '#6a7a8a'][(i + k) % 3]); c.position.set(-2.0 + k * 0.5, 0.94 + i * 0.6, -2.05); c.rotation.x = PI / 2; c.position.y += 0.18; ed.add(c); } }
    binG.position.set(0.55, 0, 0.1); ed.add(binG); for (let i = 0; i < 2; i++) { const c = filmCan(); c.position.set(0.55 + (i - 0.5) * 0.1, 0.42 + i * 0.03, 0.1); c.rotation.set(0.5 - i, 0, 0.3); ed.add(c); }
    K.lamp(ed, { kind: 'pendant', x: 0.4, y: 2.7, z: -1.1, drop: 0.7, shade: '#3a5a4a', power: 3, light: { intensity: 1.4, distance: 6 } });
  }

  // ================================================================ the recording studio: acoustic panels, the ribbon microphone, the lathe, the red light
  const rc = G.rec;
  const MIC = [0, 0.2];
  let latheG, recD;
  {
    const r = K.room({ open: [], w: 7, d: 6, h: 3.4, wall: 'plaster', wallColor: '#c8b8a0', floor: 'boards', floorColor: '#8a6040', seed: 29 }); rc.add(r.group);
    for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) { const p = rbox(0.9, 0.9, 0.08, 0.06, ['#8a5a3a', '#6a4a32'][(i + k) % 2], -2.6 + i * 1.04, 1.2 + k * 1.05, 2.94, 0.004); rc.add(p); }
    for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) rc.add(rbox(0.08, 0.9, 0.9, 0.06, ['#8a5a3a', '#6a4a32'][(i + k) % 2], -3.44, 1.2 + k * 1.05, -2.2 + i * 1.05, 0.004));
    { const m = ribbonMic(); m.position.set(MIC[0], 0, MIC[1]); rc.add(m); }
    latheG = lathe(); latheG.position.set(2.5, 0, -0.6); latheG.rotation.y = -0.6; rc.add(latheG);
    recD = dyn(360, 110); { const s = plane(0.9, 0.28, glowMat('#ffffff', { map: recD.tex }), 0, 2.85, 2.94); s.rotation.y = PI; rc.add(s); }
    { const st2 = new THREE.Group(); st2.position.set(-2.4, 0, 1.6); rc.add(st2); st2.add(cylM(0.015, 0.015, 1.2, '#2a2a2e', 0, 0.6, 0, 0.002)); const pg = box(0.45, 0.32, 0.02, '#2a2a2e', 0, 1.25, 0.05, 0.003); pg.rotation.x = -0.5; st2.add(pg); }
    rc.add(box(1.3, 0.04, 0.9, '#3a2a1e', -2.2, 0.75, -2.0, 0.004)); { const pn = new THREE.Group(); pn.position.set(-2.2, 0, -2.0); rc.add(pn); pn.add(box(1.3, 0.72, 0.9, '#2a2420', 0, 0.36, 0, 0.008)); pn.add(box(1.3, 0.5, 0.06, '#2a2420', 0, 1.0, -0.42, 0.006)); }
    K.lamp(rc, { kind: 'pendant', x: 0, y: 3.3, z: 0.4, drop: 0.8, shade: '#c8a040', power: 3, light: { intensity: 1.4, distance: 7 } });
  }

  // ================================================================ the living room in the 1960s: a cabinet TV, a sofa, a shelf with two portraits and the tin cap
  const hm = G.home;
  const tvD = dyn(320, 240);
  let tvG, homeRoom;
  {
    const r = homeRoom = K.room({ open: [], w: 6, d: 5, h: 2.8, wall: 'wallpaper', wallColor: '#d8c890', floor: 'carpet', floorColor: '#c87a3a', seed: 23, window: { wall: 'left', x: 0.4, y: 1.5, w: 1.6, h: 1.3, view: 'golden', light: 1.0 } }); hm.add(r.group);
    tvG = tv60(tvD.tex); tvG.position.set(0, 0, -1.95); hm.add(tvG);
    { const s = sofa('#3a7a7a'); s.position.set(0, 0, 1.0); s.rotation.y = PI; hm.add(s); }
    hm.add(rbox(1.0, 0.06, 0.55, 0.03, '#7a4a2a', 0, 0.42, 0.0, 0.004)); for (const [x, z] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) hm.add(cylM(0.02, 0.015, 0.4, '#3a2a1e', x, 0.2, z, 0.002));
    hm.add(box(0.3, 0.04, 1.8, '#7a4a2a', 2.84, 1.35, -0.6, 0.004));
    for (const [z, k] of [[-1.15, 0], [-0.6, 1]]) { const f = pFrame(tex(200, 250, portraitDraw(k)), 0.3, 0.38, '#c8a040'); f.position.set(2.86, 1.6, z); f.rotation.y = -PI / 2 + 0.12; hm.add(f); }
    { const c = tinCap(); c.position.set(2.84, 1.37, -0.05); c.scale.setScalar(0.8); hm.add(c); }
    { const f = pFrame(tex(200, 250, tinPhotoDraw(0)), 0.34, 0.44, '#e8e0cc'); f.position.set(-1.4, 1.75, -2.45); hm.add(f); }
    { const fl = new THREE.Group(); fl.position.set(2.3, 0, 1.6); hm.add(fl); fl.add(cylM(0.15, 0.15, 0.03, '#2a2a2a', 0, 0.015, 0, 0.003)); fl.add(cylM(0.015, 0.015, 1.5, '#c8a040', 0, 0.75, 0, 0.002)); fl.add(cylM(0.16, 0.26, 0.32, '#f4e8c8', 0, 1.55, 0, 0.004)); const L = new THREE.PointLight('#ffd8a0', 1.2, 5, 1.4); L.position.set(0, 1.45, 0); fl.add(L); }
    { const p = new THREE.Group(); p.position.set(-2.4, 0, -1.9); hm.add(p); p.add(cylM(0.2, 0.15, 0.36, '#c86a3a', 0, 0.18, 0, 0.004)); for (let i = 0; i < 7; i++) { const l = ball(0.24, '#3a7a3a', (hash(i, 2) - 0.5) * 0.5, 0.6 + i * 0.13, (hash(i, 3) - 0.5) * 0.5, 0.004); l.scale.y = 0.55; p.add(l); } }
    hm.add(box(1.2, 0.02, 0.8, '#2a6a8a', 0, 0.015, 0.1, 0));
  }

  // ---------------------------------------------------------------- cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const you = mk(PAL.you, 3, 1.05), youTin = mk(PAL.youTin, 3, 1.05), youStraw = mk(PAL.youStraw, 3, 1.05), youBed = mk(PAL.youBed, 3, 1.05), youRural = mk(PAL.youRural, 3, 1.04),
    youDet = mk(PAL.youDet, 3, 1.04), youOld = mk(PAL.youOld, 3, 0.98), bolger = mk(PAL.bolger, 5), haley = mk(PAL.haley, 7), haleyTin = mk(PAL.haleyTin, 7),
    artist = mk(PAL.artist, 9), nurse = mk(PAL.nurse, 11), doctor = mk(PAL.doctor, 13), boss = mk(PAL.boss, 15, 1.03), boss2 = mk(PAL.boss2, 17), director = mk(PAL.director, 19),
    clerk = mk(PAL.clerk, 21), engineer = mk(PAL.engineer, 23);
  const crew = CREW.map((p, i) => mk(p, 31 + i * 2)), sing = SING.map((p, i) => mk(p, 51 + i * 2)), fam = FAM.map((p, i) => mk(p, 61 + i * 2, i === 2 ? 0.8 : 1));
  cast({ you, youTin, youStraw, youBed, youRural, youDet, youOld, bolger, haley, haleyTin, artist, nurse, doctor, boss, boss2, director, clerk, engineer });
  crew.forEach((c, i) => cast({ ['crew' + i]: c })); sing.forEach((c, i) => cast({ ['sing' + i]: c })); fam.forEach((c, i) => cast({ ['fam' + i]: c }));
  const everyone = [you, youTin, youStraw, youBed, youRural, youDet, youOld, bolger, haley, haleyTin, artist, nurse, doctor, boss, boss2, director, clerk, engineer, ...crew, ...sing, ...fam];

  // ---------------------------------------------------------------- props that move
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const whiteP = prop(jar('BLANCO', '#e8e4dc')), puffP = prop(puff()), brushP = prop(brush()), pasteP = prop(jar('PASTA', '#6a7080', 0.1, 0.12)), alumP = prop(jar('ALUMINIO', '#8a909c', 0.09, 0.13)), strawP = prop(strawHat()), capP = prop(tinCap());
  const penP = prop(pen()), megaP = prop(megaphone()), cigarP = prop(cigar()), eraserP = prop(eraser()), cans = [prop(filmCan()), prop(filmCan('#9a8a6a')), prop(filmCan('#6a7a8a'))];
  const recvP = prop((() => { const g = new THREE.Group(); const h = cylM(0.02, 0.028, 0.08, '#141414', 0, 0, 0, 0.002); g.add(h); return g; })());
  const quilt = prop(rbox(0.86, 0.12, 1.15, 0.05, '#8a3a4a', 0, 0, 0, 0.006)), quiltH = prop(rbox(0.86, 0.1, 1.1, 0.04, '#c8d8e0', 0, 0, 0, 0.005));
  const cakeP = prop(cake95()), magP = prop((() => { const g = new THREE.Group(); const r = mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 24), toonMat('#c8a040')); g.add(r); const h = cylM(0.01, 0.01, 0.12, '#2a2420', 0, -0.12, 0, 0.002); g.add(h); return g; })());
  const tinPhoto = prop(plane(0.3, 0.38, toonMat('#ffffff', { map: tex(300, 380, tinPhotoDraw(1)), side: THREE.DoubleSide }))), scriptP = prop(box(0.22, 0.3, 0.02, '#f4f0e4', 0, 0, 0, 0.002));
  const gurneyP = prop(hospBed());
  const slateP = prop(clapper(tex(320, 240, slateDraw))), hornP = prop(hornSpeaker());
  // the insert hand (the clerk's sleeve and hand holding the eraser)
  const armE = prop((() => { const g = new THREE.Group(); const sl = cylM(0.06, 0.05, 0.9, '#e8e0cc', 0.47, 0, 0); sl.rotation.z = PI / 2; g.add(sl); g.add(ball(0.06, WSK, 0, 0, 0, 0.004)); return g; })());

  // ---------------------------------------------------------------- helpers
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const headTop = (c, up = 0.62) => headW(c).add(V(0, up * c.root.scale.x, 0));
  const nose = (c, f = 0.36, dy = -0.04) => front(c, f, 0, dy);
  // the aluminium powder: a cloud of silver dust and glints bursting from P at t0
  function silver(P0, t, t0, n = 26, R = 0.5, dur = 1.6) { const a = t - t0; if (a < 0 || a > dur) return; for (let i = 0; i < n; i++) { const u = a / dur, r = R * Math.sqrt(hash(i, 1)) * (0.3 + 0.7 * (1 - Math.pow(1 - u, 3)));
    const th = hash(i, 2) * PI * 2, ph = (hash(i, 3) - 0.3) * 1.6, q = P0.clone().add(V(Math.cos(th) * Math.cos(ph) * r, Math.sin(ph) * r * 0.6 - u * u * 0.15, Math.sin(th) * Math.cos(ph) * r));
    spr('glow', q, (0.06 + 0.1 * hash(i, 4)) * (0.6 + u), { op: 0.55 * (1 - u), col: '#dfe6f0' }); if (i % 3 === 0) spr('spark', q, 0.06 + 0.04 * hash(i, 5), { add: true, col: '#ffffff', op: 1 - u, rot: t * 3 + i }); } }
  // a thin stream of glittering dust drawn into the nose (or blown out: dir -1)
  function inhale(c, t, t0, t1, n = 16, dir = 1, from = null) { if (t < t0 || t > t1) return; const N = nose(c); const A = from || N.clone().add(V(0.0, -0.05, 0)).add(fwdOf(c).multiplyScalar(0.55));
    for (let i = 0; i < n; i++) { let u = ((t - t0) * 0.9 + i / n) % 1; if (dir < 0) u = 1 - u; const q = A.clone().lerp(N, u).add(V(Math.sin(i * 1.7 + t * 4) * 0.04 * (1 - u), Math.cos(i * 2.3 + t * 5) * 0.03 * (1 - u), 0));
      spr(i % 3 ? 'glow' : 'spark', q, i % 3 ? 0.03 : 0.045, { op: 0.9 * Math.sin(u * PI), col: '#e8eef8', add: i % 3 === 0, rot: i }); } }
  const fwdOf = (c) => V(Math.sin(c.root.rotation.y), 0, Math.cos(c.root.rotation.y));
  // music notes rising from P
  function notes(P0, t, t0, n = 5, col = '#ffd43b') { if (t < t0) return; for (let i = 0; i < n; i++) { const u = ((t - t0) * 0.6 + i / n) % 1; spr('note', P0.clone().add(V(Math.sin(i * 2.1 + u * 4) * 0.25, u * 0.9, Math.cos(i * 1.3) * 0.1)), 0.16, { op: Math.sin(u * PI), col, rot: Math.sin(t * 3 + i) * 0.3 }); } }
  // a character's face takes a colour (white base, silver) on top of its skin
  const skinTo = (c, col, k) => { if (k <= 0) return; c.headMesh.material.color.set(c.p.skin).lerp(new THREE.Color(col), clamp01(k)); };
  // lying on a bed (feet at [x, z], head towards -z), and the sheet over the body
  const lie = (c, t, set, x, z, y, o = {}) => guy(c, t, set, x, z, { yaw: 0, tilt: -PI / 2 + (o.up || 0), y, expr: o.expr || 'tired', at: o.at, mouth: o.mouth, headPitch: o.headPitch, react: o.react, pose: o.pose || 'idle', headRoll: o.headRoll });
  const tap = (t, t0, every = 0.26) => (t > t0 ? Math.abs(Math.sin((t - t0) / every * PI)) : 0);

  // ================================================================ shots
  const H_MK = [0, 1.5, -1.12];           // your head in the make-up chair
  const CHAIR_Y = (c) => seatY(c, 0.48);
  const FL = 0.14;                         // the dance floor
  const H_BOSS = [0, 1.53, -1.7];
  // tap dancing: quick alternating heel-and-toe kicks, a bounce, arms swinging
  function tapDance(c, t, t0, k = 1) { const ph = (t - t0) * PI * 2 * 2.3, s = Math.sin(ph);
    c.legs[0].pivot.rotation.x = -0.6 * k * Math.max(0, s); c.legs[1].pivot.rotation.x = -0.6 * k * Math.max(0, -s);
    c.legs[0].pivot.rotation.z = -0.12 * k * Math.max(0, s); c.legs[1].pivot.rotation.z = 0.12 * k * Math.max(0, -s); c.root.position.y += 0.04 * k * Math.abs(s); }
  // the artist's puff: wind-up, pat (at each time in hits), back; returns the face point
  function patting(c, who, t, hits, side = -1) { const F = front(who, 0.36, -0.06, -0.04); const Wd = F.clone().add(V(0.28, 0.22, 0.2));
    let k = 0; for (const h of hits) k = Math.max(k, 1 - Math.abs(t - h) / 0.22); const P = Wd.clone().lerp(F, clamp01(k) ** 0.7);
    reach(c, side, P); place(puffP, P, 0, { rx: 0.3, rz: -0.5 }); return F; }
  function stageCrew(t, o = {}) {
    const W = [[crew[0], -2.6, 1.4], [crew[1], 2.7, 1.1], [crew[4], -2.2, -1.6], [crew[5], 3.0, -1.0]];
    W.forEach(([c, x, z], i) => { if (o.skip && o.skip.includes(i)) return; guy(c, t, 'stage', x, z, { face: [0, 0], expr: o.expr || 'happy', react: o.react ? [o.react[0] + i * 0.12, o.react[1], { dur: 1.4 }] : null, pose: o.pose || (i % 2 ? 'hips' : 'idle') }); });
  }

  const shots = {
    // ---------------------------------------------------------------- the hook: a powder puff slaps a silver face; it chokes
    hook: { set: 'makeup', cap: 0.82,
      cam: S.cams('makeup', [S.push(null, S.two(H_MK, [0.62, 1.52, -0.6], { pitch: 0.04, sy: 0.6, fov: 46, m: 0.03 }), 0.86)]),
      act(c) { const t = c.t;
        const cough = t > 2.45 ? Math.max(0, Math.sin((t - 2.45) * 11)) * (1 - sstep(3.9, 4.5, t)) : 0;
        guy(youTin, t, 'makeup', 0, -1.12, { sit: 1, y: CHAIR_Y(youTin), yaw: 0, expr: [[0, 'neutral'], [0.62, 'shock'], [1.2, 'tired'], [1.4, 'shock'], [2.0, 'tired'], [2.45, 'shock']],
          mouth: t > 2.45 ? 0.5 + 0.4 * cough : t > 0.62 && t < 1.1 ? 0.3 : 0, headPitch: -0.15 * cough + (t > 0.6 && t < 0.9 ? 0.1 : 0), headRoll: 0.05 * Math.sin(t * 3), lean: 0.12 * cough, at: t < 2.45 ? 'cam' : null });
        if (t > 2.55) { reach(youTin, 1, front(youTin, 0.2, 0.02, -0.5), { toFace: true }); reach(youTin, -1, front(youTin, 0.34, 0.12, -0.75)); }
        const back = sstep(2.42, 2.9, t); guy(artist, t, 'makeup', 0.62 + 0.75 * back, -0.6 + 0.4 * back, { face: [0, -1.12], expr: t < 2.45 ? 'smirk' : 'shock', mouth: 0, react: [2.5, 'flinch', { dur: 0.5 }] });
        const F = t < 2.42 ? patting(artist, youTin, t, [0.6, 1.38]) : front(youTin, 0.36, -0.06, -0.04);
        silver(F, t, 0.6, 30, 0.5, 2.2); silver(F, t, 1.38, 30, 0.55, 2.4); silver(F.clone().add(V(0, 0.05, 0.05)), t, 2.4, 22, 0.4, 2.3);
        if (t > 2.6) for (let i = 0; i < 3; i++) { const u = ((t - 2.6) * 1.2 + i / 3) % 1; spr('glow', front(youTin, 0.42 + u * 0.3, 0, -0.1 + u * 0.1), 0.08 + u * 0.12, { op: 0.5 * (1 - u), col: '#e8eef6' }); }
        c.focus = headW(youTin); } },
    // ... and they erased him from the film: an eraser rubs the silver dancer off the film strip
    hookb: { set: 'edit', cap: 0.74,
      cam: S.cams('edit', [S.push(null, PL([-0.6, 2.3, -0.62], [-0.6, 0.87, -1.02], 44), 0.88)]),
      act(c) { const t = c.t, rub = sstep(4.85, 5.0, t) * (1 - sstep(6.4, 6.6, t));
        const E = W3('edit', -0.56 + 0.05 * Math.sin(t * 15) * rub + 0.5 * (1 - sstep(4.6, 4.9, t)) + 0.5 * sstep(6.45, 6.8, t), 0.9 + 0.01 * Math.abs(Math.sin(t * 15)), -1.0 + 0.07 * Math.sin(t * 7.5) * rub);
        place(armE, E.clone().add(V(0.02, 0.02, 0)), -0.15, { rz: 0.4 }); place(eraserP, E.clone().add(V(-0.06, -0.01, 0)), 0.2);
        if (rub > 0.5) for (let i = 0; i < 6; i++) { const u = ((t * 2 + i / 6) % 1); spr('glow', E.clone().add(V(-0.12 - u * 0.1, 0.01, (hash(i, 3) - 0.5) * 0.2)), 0.02, { op: 1 - u, col: '#f0a0aa' }); }
        c.focus = W3('edit', -0.6, 0.87, -1.0); } },

    // ---------------------------------------------------------------- 1938: you, a dancer
    title: { set: 'stage', cap: 0.74,
      cam: S.cams('stage', [S.orbit([0, 1.4 + FL, 0], S.fs([0, 1.4 + FL, 0], { yaw: -0.65, pitch: -0.05, fov: 44, sy: 0.55 }), 0.5, { ease: 'io' })]),
      act(c) { const t = c.t;
        guy(you, t, 'stage', 0.0, 0.0, { y: FL, yaw: 0.15 * Math.sin(t * 1.3), expr: 'happy', pose: Math.floor(t * 2.3) % 4 < 2 ? 'open' : 'cheer', headRoll: 0.12 * Math.sin(t * 4.6), at: 'cam' });
        tapDance(you, t, 6.84);
        stageCrew(t, { pose: 'idle' });
        guy(director, t, 'stage', 2.3, 2.9, { face: [0, 0], expr: 'happy', pose: 'idle' }); P.holdIn(director, megaP, -1, { f: 0.36, r: 0.18, dy: -0.25 });
        if (t > 8.95 && t < 10.0) { const out = sstep(9.4, 9.95, t); const S0 = W3('stage', 0.05 + out * 1.4, 1.45 - out * 0.3, 2.55); place(slateP, S0, 0, {}); slateP.userData.stick.rotation.z = 0.5 * (1 - sstep(9.12, 9.2, t)); }
        if (t > 8.0 && t < 8.95) for (let i = 0; i < 3; i++) spr('note', headW(you).add(V(-0.5 + i * 0.5, 0.5 + ((t * 0.8 + i / 3) % 1) * 0.6, 0)), 0.15, { op: 0.8, col: '#ffd43b' });
        c.focus = headW(you); } },
    // the studio signs you for the Wizard of Oz... as the Scarecrow
    mgm: { set: 'office', cap: 0.9,
      cam: S.cams('office', [{ t1: 12.36, ...S.orbit(H_BOSS, S.aim(H_BOSS, { r: 280, yaw: -0.45, pitch: 0.02, fov: 44, sx: 0.5, sy: 0.47 }), 0.18, { ease: 'io' }) },
        { cut: true, ...S.push(null, PL([0.16, 1.42, -0.08], [0.1, 0.8, -0.62], 38), 0.9) }]),
      act(c) { const t = c.t;
        guy(boss, t, 'office', 0, -1.7, { sit: 1, y: seatY(boss, 0.54), yaw: 0, expr: 'smirk', mouth: t < 12.3 ? 'babble' : 0, pose: t < 11.9 ? 'present' : 'idle', at: 'cam' });
        P.holdIn(boss, cigarP, 1, { f: 0.34, r: -0.2, dy: -0.32 });
        const sign = sstep(12.5, 13.6, t), tip = W3('office', 0.1 - 0.12 + 0.24 * sign, 0.815, -0.66 - 0.02 * Math.sin(sign * 22) * (sign > 0 && sign < 1 ? 1 : 0));
        if (t > 12.3) { const Hd = tip.clone().add(V(0.02, 0.06, 0.1)); place(armE, Hd, -PI / 2 + 0.5, { rz: 0.55 }); place(penP, tip.clone().add(V(0, 0.07, 0.03)), PI, { rx: 0.5 }); }
        c.focus = t < 12.36 ? headW(boss) : tip; } },
    scare: { set: 'stage', cap: 0.74,
      cam: S.cams('stage', [S.handheld(S.push(null, S.ms([0, 1.62 + FL, 0], { yaw: 0.3, pitch: 0.12, fov: 44, sy: 0.46 }), 0.9), 'operator', 5)]),
      act(c) { const t = c.t;
        guy(youStraw, t, 'stage', 0.08 * Math.sin(t * 2.6), 0, { y: FL, yaw: 0.2 * Math.sin(t * 2.2), expr: 'happy', pose: 'flail', lean: 0.14 * Math.sin(t * 5.2), headRoll: 0.3 * Math.sin(t * 4.1), tilt: 0.06 * Math.sin(t * 5.2), at: 'cam' });
        youStraw.legs[0].pivot.rotation.z = -0.35 * Math.max(0, Math.sin(t * 5.2)); youStraw.legs[1].pivot.rotation.z = 0.35 * Math.max(0, -Math.sin(t * 5.2));
        for (let i = 0; i < 8; i++) { const u = ((t * 0.9 + i / 8) % 1); spr('leaf', headW(youStraw).add(V((hash(i, 2) - 0.5) * 1.2, -u * 1.4 + 0.2, (hash(i, 3) - 0.5) * 0.4)), 0.09, { col: '#e8d080', rot: t * 3 + i, op: 1 - u * 0.5 }); }
        stageCrew(t, { react: [14.6, 'laugh'], expr: 'happy' });
        c.focus = headW(youStraw); } },
    // but another actor wants that part...
    swap: { set: 'office', cap: 0.74,
      cam: S.cams('office', [{ t1: 17.7, ...S.truck(null, S.aim([0.5, 1.6, -0.05], { r: 330, yaw: 2.5, pitch: 0.15, fov: 54, sx: 0.5, sy: 0.46 }), 0.3) },
        { cut: true, ...S.push(null, S.aim(H_BOSS, { r: 330, yaw: -0.6, pitch: -0.18, fov: 48, sx: 0.5, sy: 0.45 }), 0.9) }]),
      act(c) { const t = c.t;
        guy(boss, t, 'office', 0, -1.7, { sit: 1, y: seatY(boss, 0.54), yaw: 0, expr: [[15.8, 'bored'], [18.2, 'smirk']], pose: t < 17.5 ? 'think' : 'idle', react: [18.3, 'nod', { dur: 0.6 }], at: headW(bolger) });
        P.holdIn(boss, cigarP, 1, { f: 0.34, r: -0.2, dy: -0.32 });
        offLamp.group.visible = false;
        guy(bolger, t, 'office', 0.5, -0.05, { yaw: PI + 0.25, expr: [[15.8, 'happy'], [16.9, 'sad'], [17.8, 'happy']], mouth: 'babble', lean: 0.12, at: t < 17.7 ? 'cam' : headW(boss) });
        P.holdBoth(bolger, strawP, { f: 0.34, dy: -0.48 });
        c.focus = t < 17.7 ? headW(bolger) : headW(bolger); } },
    // ... and the studio swaps your parts: the straw hat flies to him, the tin cap to you
    swap2: { set: 'stage', cap: 0.74,
      cam: S.cams('stage', [S.push(null, S.two([-0.62, 1.6 + FL, 0], [0.62, 1.6 + FL, 0], { yaw: 0, pitch: 0.06, fov: 50, sy: 0.47 }), 0.92)]),
      act(c) { const t = c.t, a = sstep(19.3, 19.9, t), b = sstep(19.45, 20.05, t);
        guy(you, t, 'stage', -0.62, 0, { y: FL, yaw: 0.25, expr: [[18.7, 'happy'], [19.5, 'shock'], [20.2, 'sad']], at: t < 19.3 ? 'cam' : strawP.position, react: [20.1, 'slump', { dur: 0.6 }] });
        guy(bolger, t, 'stage', 0.62, 0, { y: FL, yaw: -0.25, expr: [[18.7, 'neutral'], [19.9, 'happy']], at: t < 19.3 ? 'cam' : strawP.position, react: [20.0, 'cheer', { dur: 0.7 }] });
        guy(director, t, 'stage', 0, -1.25, { y: FL, face: [0, 1], expr: 'smirk', pose: t > 19.1 && t < 19.9 ? 'point' : 'idle', mouth: t < 19.3 ? 'babble' : 0 });
        const HA = headTop(you, 0.32), HB = headTop(bolger, 0.32);
        place(strawP, HA.clone().lerp(HB, a).add(V(0, 0.6 * Math.sin(a * PI), 0)), 0, { rz: a * PI * 2 });
        const B0 = handOf(bolger, -1).add(V(0, 0.1, 0)); if (t < 19.45) reach(bolger, -1, front(bolger, 0.4, 0.25, -0.35));
        place(capP, (t < 19.45 ? B0 : B0.clone().lerp(HA, b)).add(V(0, 0.5 * Math.sin(b * PI), 0)), 0, { rx: b * PI * 2 });
        c.focus = W3('stage', 0, 1.8, 0); } },
    tin: { set: 'stage', cap: 0.74,
      cam: S.cams('stage', [S.pull(null, S.aim([-0.6, 1.5 + FL, 0.12], { r: 250, yaw: -0.62, pitch: 0.06, fov: 50, sx: 0.5, sy: 0.5 }), 1.22)]),
      act(c) { const t = c.t; tinStand.visible = true;
        const W = walkPath(t, [[20.6, 0.9, 0.9], [21.3, 0.0, 0.45]], { face: [-1.2, -0.2] });
        guy(you, t, 'stage', null, null, { walk: W, y: FL, expr: [[20.6, 'neutral'], [21.4, 'shock']], react: [21.45, 'take', { dur: 0.8 }], at: W3('stage', -1.2, 2.0, -0.2), headPitch: -0.15 });
        place(capP, headTop(you, 0.32), you.root.rotation.y);
        if (t > 21.45 && t < 22.4) spr('excl', headTop(you, 0.9), 0.32 * sstep(21.45, 21.6, t), {});
        spr('spark', W3('stage', -1.2 + 0.14, 2.25, -0.05), 0.2 * pulse(t, 21.5, 22.3), { add: true, rot: t * 2 });
        c.focus = W3('stage', -1.2, 1.6, -0.2); } },

    // ---------------------------------------------------------------- the make-up: white base, then aluminium powder, several times a day
    makeup: { set: 'makeup', cap: 0.78,
      cam: S.cams('makeup', [S.push(null, S.mcu(H_MK, { yaw: -0.42, pitch: 0.06, sx: 0.52, sy: 0.43, fov: 40 }), 0.88)]),
      act(c) { const t = c.t;
        guy(you, t, 'makeup', 0, -1.12, { sit: 1, y: CHAIR_Y(you), yaw: 0, expr: [[22.7, 'neutral'], [24.0, 'bored']], at: 'cam', headRoll: 0.04 * Math.sin(t * 2) });
        skinTo(you, '#fdfdfb', sstep(23.2, 25.0, t));
        guy(artist, t, 'makeup', 0.6, -0.62, { face: [0, -1.12], expr: 'happy', mouth: 0 });
        const st = (t - 23.2) * 2.4, B = front(you, 0.4, 0.1 * Math.sin(st * PI), 0.05 * Math.cos(st * 0.7 * PI) - 0.04);
        reach(artist, -1, B.clone().add(V(0.05, 0, 0.03))); place(brushP, B.clone().add(V(0.05, -0.02, 0.03)), 0, { rz: 1.2, rx: -0.3 });
        P.holdIn(artist, whiteP, 1, { f: 0.3, r: 0.25, dy: -0.55 });
        c.focus = headW(you); } },
    powder: { set: 'makeup', cap: 0.78,
      cam: S.cams('makeup', [S.handheld(S.push(null, S.aim(H_MK, { r: 330, yaw: -0.3, pitch: 0.1, fov: 50, sx: 0.46, sy: 0.48 }), 0.86), 'calm', 3)]),
      act(c) { const t = c.t;
        guy(you, t, 'makeup', 0, -1.12, { sit: 1, y: CHAIR_Y(you), yaw: 0, expr: [[25.3, 'bored'], [25.95, 'shock'], [26.3, 'tired']], react: [25.95, 'flinch', { dur: 0.4 }], at: t < 25.9 ? headW(artist) : null });
        you.headMesh.material.color.set('#fdfdfb').lerp(new THREE.Color(SILVSKIN), sstep(25.9, 27.0, t));
        guy(artist, t, 'makeup', 0.62, -0.6, { face: [0, -1.12], expr: 'smirk' });
        const F = patting(artist, you, t, [25.95, 26.7]); silver(F, t, 25.95, 30, 0.55, 1.8); silver(F, t, 26.7, 26, 0.5, 1.6);
        P.holdIn(artist, alumP, 1, { f: 0.3, r: 0.28, dy: -0.5 });
        c.focus = headW(you); } },
    powder2: { set: 'makeup', cap: 0.74,
      cam: S.cams('makeup', [{ t1: 28.05, ...S.push(null, PL([-1.4, 2.0, -1.25], [-1.6, 2.15, -2.22], 36), 0.85) },
        { cut: true, ...S.push(null, S.aim([0.3, 1.45, -0.9], { r: 230, yaw: -0.7, pitch: 0.35, fov: 58, sx: 0.5, sy: 0.5 }), 0.92) }]),
      act(c) { const t = c.t; mkClock.userData.set(8 + (t - 27.44) * 6);
        guy(you, t, 'makeup', 0, -1.12, { sit: 1, y: CHAIR_Y(you), yaw: 0, expr: 'tired', react: [27.9 + 0.4 * Math.min(2, Math.floor(Math.max(0, t - 27.75) / 0.4)), 'flinch', { dur: 0.25 }] });
        you.headMesh.material.color.set(SILVSKIN);
        guy(artist, t, 'makeup', 0.62, -0.6, { face: [0, -1.12], expr: 'happy' });
        const F = patting(artist, you, t, [27.9, 28.3, 28.7]); for (const h of [27.9, 28.3, 28.7]) silver(F, t, h, 18, 0.45, 1.2);
        c.focus = t < 28.1 ? W3('makeup', -1.6, 2.15, -2.22) : headW(you); } },
    // ... and you breathe it in
    breathe: { set: 'makeup', cap: 0.78,
      cam: S.cams('makeup', [S.push(null, S.cu(H_MK, { yaw: 0.45, pitch: 0.02, sx: 0.46, sy: 0.45, fov: 36 }), 0.9)]),
      act(c) { const t = c.t, br = 0.5 - 0.5 * Math.cos((t - 28.88) * 2.6);
        guy(you, t, 'makeup', 0, -1.12, { sit: 1, y: CHAIR_Y(you), yaw: 0, expr: [[28.8, 'tired'], [30.2, 'sad']], headPitch: -0.12 * br, mouth: 0.05 });
        you.headMesh.material.color.set(SILVSKIN); you.torso.scale.set(1 + 0.04 * br, 1 + 0.03 * br, 1 + 0.06 * br);
        inhale(you, t, 29.2, 30.8, 18, 1);
        c.focus = headW(you); } },

    // ---------------------------------------------------------------- day 10, at night: you can't breathe
    night: { set: 'bed', cap: 0.74,
      cam: S.cams('bed', [{ t1: 31.95, ...S.push(null, PL([-1.02, 1.6, -1.0], [-1.2, 1.66, -2.07], 36), 0.86) },
        { cut: true, ...S.push(null, PL([1.45, 2.55, 0.7], [0.3, 0.95, -1.25], 44), 0.9) }]),
      act(c) { const t = c.t, br = 0.5 - 0.5 * Math.cos(t * 1.8);
        lie(youBed, t, 'bed', 0.3, -0.12, 0.62, { up: 0.35, expr: 'tired', headRoll: 0.15 });
        skinTo(youBed, SILVSKIN, 0.35); youBed.torso.scale.set(1, 1, 1 + 0.06 * br);
        place(quilt, W3('bed', 0.3, 0.74, -0.75), 0, { rx: -0.18 });
        bedLamp.light.intensity = 0; bedLamp.bulb.visible = false;
        c.focus = t < 31.95 ? W3('bed', -1.2, 1.6, -2.07) : headW(youBed); } },
    gasp: { set: 'bed', cap: 0.8,
      cam: S.cams('bed', [S.handheld(S.push(null, S.mcu([0.3, 1.5, -1.5], S.low({ yaw: 0.15, sx: 0.5, sy: 0.44, fov: 42 })), 0.9), 'operator', 7)]),
      act(c) { const t = c.t, jolt = sstep(33.05, 33.28, t), gasp = Math.max(0, Math.sin((t - 33.3) * 7.5));
        guy(youBed, t, 'bed', 0.3, -1.45, { sit: 1, y: seatY(youBed, 0.52), yaw: 0, lean: -0.5 + 0.65 * jolt + 0.08 * gasp, expr: 'shock', mouth: 0.55 + 0.4 * gasp, headPitch: -0.22 * gasp - 0.1, at: t > 34.5 ? 'cam' : null });
        skinTo(youBed, SILVSKIN, 0.35);
        if (t > 33.35) { reach(youBed, 1, front(youBed, 0.2, 0.08, -0.52), { toFace: true }); reach(youBed, -1, front(youBed, 0.22, -0.1, -0.58), { toFace: true }); }
        place(quilt, W3('bed', 0.3, 0.68, -0.85), 0, {});
        const on = t > 33.45; bedLamp.light.intensity = on ? 1.2 : 0; bedLamp.bulb.visible = on;
        if (t > 33.3) spr('sweat', headTop(youBed, 0.35).add(V(0.35, 0, 0)), 0.16, { op: 0.9 });
        c.shake = 0.25 * jolt * (1 - sstep(33.6, 34.2, t)) + 0.08; c.focus = headW(youBed); } },
    gasp2: { set: 'bed', cap: 0.78,
      cam: rollCam(S.cams('bed', [S.pull(null, S.aim([0.3, 1.4, -1.45], { r: 380, yaw: 0.3, pitch: 0.75, fov: 72 }), 1.15)]), (t) => 0.35 * sstep(35.4, 36.8, t)),
      act(c) { const t = c.t, k = sstep(35.4, 36.7, t);
        guy(youBed, t, 'bed', 0.3, -1.45, { sit: 1, y: seatY(youBed, 0.52), yaw: 0, lean: 0.15 - 0.55 * k, expr: 'dizzy', mouth: 0.4, headRoll: 0.25 * Math.sin(t * 2.4), react: [36.1, 'slump', { dur: 0.7 }] });
        skinTo(youBed, SILVSKIN, 0.35); reach(youBed, 1, front(youBed, 0.2, 0.05, -0.55), { toFace: true });
        place(quilt, W3('bed', 0.3, 0.68, -0.85), 0, {}); bedLamp.light.intensity = 1.2; bedLamp.bulb.visible = true;
        c.blur = 0.012 * k; c.chroma = 0.3 * k; c.focus = headW(youBed); } },

    // ---------------------------------------------------------------- the hospital: the oxygen tent, the lungs
    hosp: { set: 'hosp', cap: 0.74,
      cam: S.cams('hosp', [S.follow((t) => [-0.6, 1.05, 2.1 - 1.7 * sstep(36.84, 38.04, t) - 0.45], { r: 260, yaw: 1.45, pitch: 0.35, fov: 50, sx: 0.5, sy: 0.5 }, {})]),
      act(c) { const t = c.t, zg = 2.1 - 1.7 * sstep(36.84, 38.04, t);
        place(gurneyP, W3('hosp', -0.6, 0, zg), 0, {});
        lie(youBed, t, 'hosp', -0.6, zg + 0.95, 0.77, { up: 0.3, expr: 'tired', headRoll: 0.2 }); skinTo(youBed, SILVSKIN, 0.35);
        place(quiltH, W3('hosp', -0.6, 0.85, zg + 0.35), 0, { rx: -0.1 });
        guy(nurse, t, 'hosp', -0.6, zg + 1.45, { walk: 1, yaw: PI, expr: 'angry', lean: 0.15 }); reach(nurse, -1, W3('hosp', -0.8, 0.95, zg + 0.98)); reach(nurse, 1, W3('hosp', -0.4, 0.95, zg + 0.98));
        guy(doctor, t, 'hosp', -1.45, zg - 0.2, { walk: 1, yaw: PI, expr: 'sad', at: headW(youBed) });
        c.focus = headW(youBed); } },
    tent: { set: 'hosp', cap: 0.76,
      cam: S.cams('hosp', [S.orbit([BED[0], 1.05, -1.75], S.aim([BED[0], 1.05, -1.75], { r: 230, yaw: 0.2, pitch: 0.35, fov: 46, sx: 0.5, sy: 0.48 }), 0.3, { ease: 'io' })]),
      act(c) { const t = c.t, br = 0.5 - 0.5 * Math.cos((t - 38.04) * 2.4);
        lie(youBed, t, 'hosp', BED[0], BED[1] + 0.95, 0.77, { up: 0.32, expr: 'tired', headRoll: -0.1, mouth: 0.15 * br }); skinTo(youBed, SILVSKIN, 0.35); youBed.torso.scale.set(1, 1, 1 + 0.07 * br);
        place(quiltH, W3('hosp', BED[0], 0.85, BED[1] + 0.35), 0, { rx: -0.1 });
        guy(nurse, t, 'hosp', BED[0] + 1.25, BED[1] - 0.25, { face: [BED[0] + 0.95, BED[1] - 0.75], expr: 'neutral', lean: 0.1 });
        reach(nurse, -1, W3('hosp', BED[0] + 0.95 + 0.03 * Math.sin(t * 6) * sstep(38.4, 38.6, t), 1.42, BED[1] - 0.66));
        for (let i = 0; i < 6; i++) spr('glow', W3('hosp', BED[0] + (hash(i, 2) - 0.5) * 0.8, 1.0 + hash(i, 3) * 0.6, BED[1] - 0.4 + (hash(i, 4) - 0.5) * 0.9), 0.35, { op: 0.12 + 0.12 * br, col: '#e8f4ff' });
        c.focus = headW(youBed); } },
    lungs: { set: 'hosp', cap: 0.76,
      cam: S.cams('hosp', [S.push(null, PL([-1.05, 1.72, -1.86], [-1.1, 1.74, -2.93], 40), 0.86)]),
      act(c) { const t = c.t;
        guy(doctor, t, 'hosp', -0.35, -2.15, { yaw: t < 42.5 ? yawTo(-0.35, -2.15, -1.1, -2.93) : [[42.5, yawTo(-0.35, -2.15, -1.1, -2.93)], [42.9, 0.75, { dur: 0.4 }]], expr: t < 42.6 ? 'neutral' : 'shock', at: t < 42.6 ? W3('hosp', -1.1, 1.7, -2.93) : 'cam', mouth: t > 42.6 ? 0.3 : 0 });
        if (t < 42.6) { const tip = W3('hosp', -1.1 + 0.18 * Math.sin(t * 1.6), 1.7 + 0.1 * Math.cos(t * 1.3), -2.86); reach(doctor, -1, tip.clone().add(V(0.06, -0.04, 0.06))); place(penP, tip, 0, { rx: 1.2 }); }
        for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1; spr('spark', W3('hosp', -1.1 + s * 0.17 + (hash(i, 2) - 0.5) * 0.22, 1.72 + (hash(i, 3) - 0.5) * 0.5, -2.86), 0.06 * pulse((t * 0.8 + hash(i, 4)) % 1, 0.2, 0.8), { add: true, rot: t * 2 + i }); }
        c.focus = t < 42.4 ? W3('hosp', -1.1, 1.72, -2.93) : headW(doctor); } },

    // ---------------------------------------------------------------- the studio doesn't believe you... until a nurse stops them
    suits: { set: 'office', cap: 0.74,
      cam: S.cams('office', [S.push(null, PL([1.4, 1.15, 2.0], [-0.65, 1.42, -1.42], 50), 0.9)]),
      act(c) { const t = c.t;
        guy(boss, t, 'office', 0, -1.7, { sit: 1, y: seatY(boss, 0.54), yaw: 0.1, expr: [[44.3, 'smirk'], [45.7, 'happy']], mouth: t < 45.6 ? 'babble' : 0.6, react: [45.7, 'laugh', { dur: 1.2 }] });
        if (t < 45.7) { const R = front(boss, 0.06, -0.38, -0.05); reach(boss, -1, R.clone().add(V(0, -0.06, 0.04)), { toFace: true }); place(recvP, R, 0, { rx: 0.3 }); }
        P.holdIn(boss, cigarP, 1, { f: 0.34, r: -0.2, dy: -0.32 });
        guy(boss2, t, 'office', -0.95, -1.15, { face: [0.6, 0.6], expr: 'happy', react: [45.4, 'laugh', { dur: 1.4 }], mouth: 0.4 });
        if (t > 44.5 && t < 45.4) { reach(boss2, 1, front(boss2, 0.3, 0.05, -0.18), { toFace: true }); spr('pum', headTop(boss2, 0.5).add(V(0.2, 0, 0)), 0.22 * pulse(t, 44.6, 45.3), {}); }
        for (let i = 0; i < 3; i++) { const u = ((t * 0.4 + i / 3) % 1); spr('smoke', handOf(boss, 1).add(V(0.05, 0.1 + u * 0.6, 0)), 0.1 + u * 0.25, { op: 0.4 * (1 - u), col: '#c8c8c8' }); }
        c.focus = headW(boss); } },
    nurse: { set: 'office', cap: 0.74,
      cam: S.cams('office', [{ t1: 48.3, ...S.move(PL([-2.5, 1.6, 1.9], [2.9, 1.35, 1.3], 46), PL([-2.45, 1.58, 1.85], [1.2, 1.35, 0.4], 44), { ease: 'io' }) },
        { cut: true, ...S.handheld(S.push(null, S.aim([0.62, 1.6, -0.12], { r: 330, yaw: 2.95, pitch: -0.15, fov: 54, sx: 0.5, sy: 0.44 }), 0.9), 'operator', 4) }]),
      act(c) { const t = c.t, slam = pulse(t, 48.4, 48.7, 0.05); offLamp.group.visible = t < 48.3;
        offDoor.userData.leaf.rotation.y = -1.5 * sstep(46.95, 47.15, t) + 0.15 * Math.sin(sstep(47.15, 47.6, t) * PI * 3) * (1 - sstep(47.15, 47.8, t));
        const W = walkPath(t, [[47.05, 2.6, 1.35], [48.25, 0.62, -0.12]], { face: [0, -1.7] });
        guy(nurse, t, 'office', null, null, { walk: W, expr: 'angry', mouth: t > 48.6 ? 'babble' : 0, pose: t > 48.75 ? 'point' : 'fist', lean: 0.1 + 0.2 * slam, at: headW(boss) });
        if (t > 48.3 && t < 48.75) { reach(nurse, 1, W3('office', 0.45, 0.82, -0.47)); spr('impact', W3('office', 0.45, 0.9, -0.47), 0.5 * slam, { add: true }); }
        guy(boss, t, 'office', 0, -1.7, { sit: 1, y: seatY(boss, 0.54), yaw: 0.1, expr: t < 47.0 ? 'happy' : 'shock', react: [48.45, 'flinch', { dur: 0.5 }], pose: t > 48.8 ? 'cower' : 'idle', at: headW(nurse), lean: -0.15 * sstep(48.4, 48.7, t) });
        guy(boss2, t, 'office', -0.95, -1.15, { face: t < 47.0 ? [0, -1.7] : [2.6, 1.3], expr: t < 47.0 ? 'happy' : 'shock', pose: t > 48.5 ? 'cower' : 'idle', react: [47.05, 'take', { dur: 0.5 }] });
        if (t < 48.45) P.holdIn(boss, cigarP, 1, { f: 0.34, r: -0.2, dy: -0.32 }); else place(cigarP, W3('office', 0.3, 0.82 + 0.3 * (1 - sstep(48.45, 48.8, t)), -1.05), 0.4, { rz: t * 6 * (t < 48.8 ? 1 : 0) });
        c.focus = headW(nurse); } },

    // ---------------------------------------------------------------- Jack Haley takes over; nobody tells him why; the aluminium goes on as a paste
    haley: { set: 'stage', cap: 0.74,
      cam: S.cams('stage', [{ t1: 52.5, ...S.follow((t) => { const k = sstep(50.24, 52.4, t); return [-4.4 + 1.5 * k, 1.45, 3.1 - 1.0 * k]; }, { r: 190, yaw: 0.95, pitch: 0.1, fov: 44, sy: 0.5 }, {}) },
        { cut: true, ...S.push(null, S.ms([-2.9, 1.55, 2.1], { yaw: -0.4, pitch: 0.04, sx: 0.5, sy: 0.46, fov: 42 }), 0.9) }]),
      act(c) { const t = c.t;
        const W = walkPath(t, [[50.24, -4.6, 3.3], [52.45, -2.9, 2.1]], { face: [-1.0, 3.5] });
        const D = walkPath(t, [[50.24, -4.15, 3.75], [52.45, -1.85, 2.6]], { face: [-2.9, 2.1] });
        light(headW(haley).add(V(0.6, 1.6, 1.4)), '#ffe6b8', 3.0, 7);
        guy(haley, t, 'stage', null, null, { walk: W, yaw: t > 52.5 ? [[52.5, 0.94], [52.75, -0.3, { dur: 0.35 }]] : undefined, expr: 'happy', pose: t > 52.6 ? 'wave' : 'idle', at: t > 52.6 ? 'cam' : headW(director), mouth: t > 52.6 && t < 53.3 ? 'babble' : 0 });
        guy(director, t, 'stage', null, null, { walk: D, expr: 'happy', mouth: t < 52.5 ? 'babble' : 0, pose: 'present' });
        if (t < 52.45) reach(director, 1, headW(haley).add(V(0.1, -0.45, 0.2)));
        stageCrew(t, { react: [52.7, 'clap'], skip: [0] });
        c.focus = headW(haley); } },
    haley2: { set: 'stage', cap: 0.74,
      cam: S.cams('stage', [S.orbit([-2.9, 1.55, 2.1], S.aim([-2.9, 1.55, 2.1], { r: 300, yaw: 0.1, pitch: 0.06, sx: 0.5, sy: 0.46, fov: 50 }), 0.3, { ease: 'io' })]),
      act(c) { const t = c.t;
        guy(haley, t, 'stage', -2.9, 2.1, { yaw: 0.2, expr: 'neutral', pose: t > 54.1 ? 'shrug' : 'idle', headYaw: t < 54.2 ? 0.45 * Math.sin((t - 53.6) * 3.2) : 0, at: t > 54.2 ? 'cam' : null, browLift: 0.5 });
        light(W3('stage', -2.3, 3.0, 3.6), '#ffe6b8', 1.6, 7);
        if (t > 54.2) spr('q', headTop(haley, 0.7), 0.3 * sstep(54.2, 54.35, t), {});
        for (const [i, x, z, ph] of [[0, -1.75, 2.75, 0], [1, -3.45, 0.25, 1], [4, -0.7, 1.0, 2]]) {
          guy(crew[i], t, 'stage', x, z, { face: [x + 2 * Math.sin(ph + 1), z - 2], expr: 'smirk', pose: 'pocket', headPitch: -0.25, mouth: 0.15 });
          spr('note', headTop(crew[i], 0.2).add(V(0.25, ((t * 0.8 + ph / 3) % 1) * 0.5, 0)), 0.13, { op: 0.8, col: '#ffffff' }); }
        c.focus = headW(haley); } },
    paste: { set: 'makeup', cap: 0.78,
      cam: S.cams('makeup', [S.push(null, S.ms([0.4, 1.5, -1.05], { yaw: -0.3, pitch: 0.12, sx: 0.5, sy: 0.47, fov: 54 }), 0.9)]),
      act(c) { const t = c.t, sw = sstep(56.85, 57.3, t);
        guy(haley, t, 'makeup', 0, -1.12, { sit: 1, y: seatY(haley, 0.48), yaw: 0, expr: [[55.2, 'neutral'], [57.2, 'happy']], at: headW(artist) });
        guy(artist, t, 'makeup', 0.8, -1.0, { face: [0, -0.6], expr: [[55.2, 'neutral'], [56.4, 'smirk']], react: [56.2, 'shake', { dur: 0.7 }], mouth: 'babble' });
        if (sw < 1) P.holdIn(artist, alumP, 1, { f: 0.36, r: 0.25 + 0.2 * sw, dy: -0.42 - 0.3 * sw });
        if (t > 56.9) P.holdIn(artist, pasteP, -1, { f: 0.42, r: -0.15, dy: -0.25 + 0.15 * sw, toFace: false });
        if (t > 57.2) spr('spark', pasteP.position.clone().add(V(0, 0.16, 0)), 0.14, { add: true, rot: t * 3 });
        c.focus = headW(haley); } },
    paste2: { set: 'makeup', cap: 0.8,
      cam: S.cams('makeup', [S.push(null, S.mcu([0, 1.45, -1.12], { yaw: -0.4, pitch: 0.05, sx: 0.5, sy: 0.43, fov: 40 }), 0.88)]),
      act(c) { const t = c.t;
        guy(haley, t, 'makeup', 0, -1.12, { sit: 1, y: seatY(haley, 0.48), yaw: 0, expr: 'happy', at: 'cam' });
        haley.headMesh.material.color.set(haley.p.skin).lerp(new THREE.Color(SILVSKIN), sstep(57.8, 59.2, t));
        guy(artist, t, 'makeup', 0.62, -0.6, { face: [0, -1.12], expr: 'happy' });
        const st = (t - 57.7) * 2.6, B = front(haley, 0.4, 0.12 * Math.sin(st * PI), 0.06 * Math.cos(st * 0.7 * PI) - 0.04);
        reach(artist, -1, B.clone().add(V(0.05, 0, 0.03))); place(brushP, B.clone().add(V(0.05, -0.02, 0.03)), 0, { rz: 1.2, rx: -0.3 });
        P.holdIn(artist, pasteP, 1, { f: 0.32, r: 0.25, dy: -0.5 });
        c.focus = headW(haley); } },

    // ---------------------------------------------------------------- everything you shot goes in the bin; only some photos are left
    scrap: { set: 'edit', cap: 0.74,
      cam: S.cams('edit', [S.truck(null, S.aim([0.8, 1.0, 0.3], { r: 230, yaw: -1.65, pitch: 0.12, fov: 56, sx: 0.5, sy: 0.5 }), 0.5)]),
      act(c) { const t = c.t;
        guy(clerk, t, 'edit', 1.1, 0.6, { face: [0.55, 0.1], expr: [[59.5, 'bored'], [61.1, 'smirk']], pose: 'idle' });
        const HN = [60.35, 60.75, 61.1];
        cans.forEach((cn, i) => { const h = HN[i], u = clamp01((t - h) / 0.42), A = handOf(clerk, -1), B = W3('edit', 0.55 + (i - 1) * 0.05, 0.45, 0.1);
          if (t < h) { if (t > h - 0.4) { reach(clerk, -1, front(clerk, 0.25, 0.3, -0.3 - 0.2 * sstep(h - 0.4, h, t))); place(cn, handOf(clerk, -1), 0, { rx: PI / 2 }); } }
          else if (u < 1) place(cn, A.clone().lerp(B, u).add(V(0, 0.45 * Math.sin(u * PI), 0)), 0, { rx: PI / 2 + u * 5, rz: u * 3 }); });
        for (const h of HN) if (t > h + 0.42 && t < h + 1.0) spr('smoke', W3('edit', 0.55, 0.6, 0.1), 0.25 + (t - h - 0.42) * 0.5, { op: 0.5 * (1 - (t - h - 0.42) / 0.58), col: '#c8c0b0' });
        c.focus = W3('edit', 0.7, 0.8, 0.3); } },
    photos: { set: 'edit', cap: 0.76,
      cam: S.cams('edit', [S.move(PL([1.0, 1.62, -0.98], [1.08, 0.845, -1.3], 38), PL([1.9, 1.62, -1.0], [1.84, 0.845, -1.32], 38), { ease: 'io' })]),
      act(c) { const t = c.t;
        spr('spark', W3('edit', 1.84 - 0.04, 0.9, -1.36), 0.12 * pulse(t, 63.4, 64.4), { add: true, rot: t * 2 });
        c.focus = W3('edit', 1.46, 0.845, -1.28); } },

    // ---------------------------------------------------------------- what they couldn't erase: your voice on the record
    voice: { set: 'rec', cap: 0.74,
      cam: S.cams('rec', [S.push(null, PL([1.85, 1.3, 0.12], [2.42, 0.87, -0.55], 40), 0.86)]),
      act(c) { const t = c.t; latheG.userData.disc.rotation.y = -t * 3.6; latheG.userData.arm.rotation.x = 0.15 * (1 - sstep(64.6, 65.0, t));
        guy(engineer, t, 'rec', 3.05, 0.25, { face: [2.5, -0.6], expr: 'neutral', headPitch: 0.25, lean: 0.1 });
        for (let i = 0; i < 4; i++) { const u = ((t * 0.7 + i / 4) % 1); spr('glow', W3('rec', 2.5 + Math.cos(u * 9) * 0.1, 0.9 + u * 0.3, -0.5), 0.02, { op: 1 - u, col: '#2a2a2a' }); }
        c.focus = W3('rec', 2.42, 0.87, -0.55); } },
    song: { set: 'rec', cap: 0.74,
      cam: S.cams('rec', [S.push(null, PL([0.05, 1.75, -1.6], [0, 1.5, 0.85], 48), 0.9)]),
      act(c) { const t = c.t;
        const SG = [[you, -0.36, 0.95], [sing[0], -1.02, 0.72], [sing[1], 0.36, 0.95], [sing[2], 1.02, 0.72]];
        SG.forEach(([p, x, z], i) => { guy(p, t, 'rec', x, z, { face: [MIC[0], MIC[1]], expr: 'happy', mouth: 0.35 + 0.35 * Math.abs(Math.sin(t * 5 + i)), headRoll: 0.08 * Math.sin(t * 2.4 + i) }); });
        reach(sing[1], -1, front(sing[1], 0.35, -0.15, -0.6));
        notes(W3('rec', 0, 2.1, 0.7), t, 66.8, 6);
        c.focus = headW(you); } },
    song2: { set: 'rec', cap: 0.78,
      cam: S.cams('rec', [S.push(null, S.mcu([-0.36, 1.62, 0.95], { yaw: PI + 0.25, pitch: 0.04, sx: 0.5, sy: 0.43, fov: 40 }), 0.86)]),
      act(c) { const t = c.t;
        const SG = [[you, -0.36, 0.95], [sing[0], -1.5, 0.62], [sing[1], 0.85, 0.92], [sing[2], 1.5, 0.62]];
        SG.forEach(([p, x, z], i) => { guy(p, t, 'rec', x, z, { face: [MIC[0], MIC[1]], expr: 'happy', mouth: 0.35 + 0.35 * Math.abs(Math.sin(t * 5 + i)), headRoll: 0.08 * Math.sin(t * 2.4 + i) }); });
        if (t > 70.5) spr('glow', headW(you).add(V(0, 0.1, 0.25)), 1.4 * sstep(70.5, 70.9, t), { op: 0.35, col: '#ffe8a0', add: true });
        notes(headTop(you, 0.4), t, 69.6, 4, t > 70.5 ? '#ffd43b' : '#ffffff');
        c.focus = headW(you); } },
    lips: { set: 'stage', cap: 0.74,
      cam: S.cams('stage', [S.push(null, PL([-1.15, 1.55, 3.1], [0.15, 1.6, 0.2], 42), 0.9)]),
      act(c) { const t = c.t;
        guy(haleyTin, t, 'stage', 0.2, 0.2, { y: FL, yaw: -0.2, expr: 'happy', pose: 'open', mouth: 0.3 + 0.35 * Math.abs(Math.sin(t * 5.2)), headRoll: 0.08 * Math.sin(t * 2.6), at: 'cam' });
        place(hornP, W3('stage', -1.25, FL, 0.95), 2.4, {});
        notes(W3('stage', -1.0, 1.6, 1.3), t, 71.5, 5, '#ffd43b');
        for (let i = 0; i < 3; i++) { const u = ((t * 0.9 + i / 3) % 1); spr('swirl', W3('stage', -0.85 + u * 0.4, 1.5, 1.35 + u * 0.3), 0.15 + u * 0.4, { op: 0.5 * (1 - u), col: '#ffe8a0' }); }
        stageCrew(t, { skip: [2, 3] });
        c.focus = headW(haleyTin); } },

    // ---------------------------------------------------------------- the 1960s and 70s: you on television; then 95 years
    later: { set: 'stage', cap: 0.74,
      cam: S.cams('stage', [S.pull(null, S.aim([0, 1.55 + FL, 0.3], { r: 330, yaw: 0.25, pitch: -0.2, fov: 44, sx: 0.5, sy: 0.47 }), 1.3)]),
      act(c) { const t = c.t, up = sstep(73.75, 74.5, t);
        guy(youRural, t, 'stage', 0, 0.3, { y: FL, yaw: 0.25, expr: [[73.6, 'sad'], [74.3, 'happy']], pose: t < 74.55 ? 'idle' : 'hips', lean: 0.32 * (1 - up), headPitch: 0.35 * (1 - up), at: t > 74.4 ? 'cam' : null, react: [74.55, 'fist', { dur: 0.6 }] });
        light(W3('stage', 0.4, 3.2, 1.6), '#ffe6b8', 0.4 + 2.2 * up, 8);
        if (t > 74.5) spr('spark', headTop(youRural, 0.35).add(V(0.35, 0, 0)), 0.16 * pulse(t, 74.5, 75.1), { add: true, rot: t * 3 });
        stageCrew(t, { react: [74.65, 'clap'], skip: [0, 1] });
        c.focus = headW(youRural); } },
    jed: { set: 'home', cap: 0.74,
      cam: S.cams('home', [S.move(PL([0.45, 1.2, 0.5], [-0.08, 0.68, -1.65], 42), PL([0.0, 0.98, -0.62], [-0.08, 0.64, -1.68], 38), { ease: 'io' })]),
      act(c) { const t = c.t; famSofa(t, { expr: 'happy', laugh: 76.0 });
        light(W3('home', 0, 0.8, -1.4), '#9ac8ff', 1.2, 5);
        c.focus = W3('home', -0.08, 0.64, -1.66); } },
    barnaby: { set: 'home', cap: 0.74,
      cam: S.cams('home', [{ t1: 78.6, ...S.push(null, PL([0.55, 1.55, -2.3], [0.05, 1.15, 1.0], 60), 0.92) },
        { cut: true, ...S.push(null, PL([-0.08, 0.7, -0.88], [-0.08, 0.64, -1.66], 40), 0.9) }]),
      act(c) { const t = c.t; famSofa(t, { expr: t < 78.7 ? 'shock' : 'happy', react: [78.8, 'nod'] });
        light(W3('home', 0, 0.85, -1.3), '#9ac8ff', 1.5 + 0.3 * Math.sin(t * 9) * (t < 77.7 ? 1 : 0), 5);
        c.focus = t < 78.6 ? headW(fam[1]) : W3('home', -0.08, 0.64, -1.66); } },
    end: { set: 'home', cap: 0.76,
      cam: S.cams('home', [S.push(null, S.ms([0.1, 1.45, 1.0], { yaw: PI + 0.45, pitch: 0.12, sx: 0.5, sy: 0.5, fov: 54 }), 0.88)]),
      act(c) { const t = c.t, blow = sstep(81.7, 81.95, t);
        guy(youOld, t, 'home', 0.1, 1.0, { sit: 1, y: seatY(youOld, 0.51), yaw: PI, expr: [[80, 'happy'], [81.6, 'neutral'], [82.2, 'happy']], lean: 0.25 * blow, mouth: t > 81.7 && t < 82.2 ? 0.45 : 0, at: cakeP.position });
        place(cakeP, W3('home', 0, 0.45, 0.0), PI, {});
        cakeP.userData.flames.forEach((f) => { f.visible = t < 81.95; f.scale.set(1 + 0.15 * Math.sin(t * 17), 1.6 + 0.3 * Math.sin(t * 13), 1); });
        if (t > 81.95) for (let i = 0; i < 4; i++) { const u = ((t - 81.95) * 0.8 + i * 0.12); if (u < 1) spr('smoke', W3('home', (i % 2 ? 0.07 : -0.07), 0.95 + u * 0.6, 0.04), 0.08 + u * 0.2, { op: 0.5 * (1 - u), col: '#d8d8d8' }); }
        guy(fam[0], t, 'home', -0.75, 1.75, { face: [0, 0], expr: 'happy', react: [82.0, 'clap', { dur: 1.2 }] });
        guy(fam[1], t, 'home', 0.85, 1.75, { face: [0, 0], expr: 'happy', react: [82.0, 'cheer', { dur: 1.0 }] });
        if (t > 82.0) for (let i = 0; i < 6; i++) spr('star', headTop(youOld, 0.3).add(V(Math.cos(i + t) * 0.6, 0.2 * Math.sin(t * 3 + i), Math.sin(i + t) * 0.3)), 0.12, { op: 1 - sstep(82.4, 82.8, t), col: '#ffd43b' });
        c.focus = headW(youOld); } },
    end2: { set: 'home', cap: 0.76,
      cam: S.cams('home', [{ t1: 83.95, ...S.push(null, PL([1.7, 1.62, -1.25], [2.86, 1.6, -1.14], 40), 0.85) },
        { cut: true, ...S.pull(null, PL([2.0, 1.6, -0.52], [2.86, 1.6, -0.6], 40), 1.3) }]),
      act(c) { const t = c.t;
        spr('spark', W3('home', 2.84, 1.75, -1.1), 0.12 * pulse(t, 83.0, 83.6), { add: true, rot: t * 2 });
        spr('spark', W3('home', 2.84, 1.75, -0.55), 0.12 * pulse(t, 83.9, 84.6), { add: true, rot: t * 2 });
        c.focus = W3('home', 2.86, 1.6, t < 83.95 ? -1.14 : -0.6); } },
    end3: { set: 'home', cap: 0.76,
      cam: S.cams('home', [S.push(null, S.aim([-1.4, 1.5, -0.4], { r: 440, yaw: -PI / 2 - 0.45, pitch: 0.02, fov: 64, sx: 0.48, sy: 0.45 }), 0.92)]),
      act(c, alt) { const t = c.t, br = sstep(85.6, 86.6, t) * (1 - sstep(87.0, 88.2, t));
        guy(youOld, t, 'home', -1.4, -0.4, { yaw: alt ? [[87.48, 0.2], [87.95, 0.75, { dur: 0.6 }]] : [[85.1, -PI / 2], [86.9, -PI / 2 - 0.35, { dur: 0.5 }]], expr: [[85.1, 'neutral'], [85.7, 'tired'], [87.1, 'happy']], react: [88.6, 'nod', { dur: 0.6 }], headPitch: -0.15 * br, mouth: t > 87.0 && t < 88.0 ? 0.25 : 0, at: t > 86.9 && t < 87.4 ? 'cam' : t > 88.0 ? 'cam' : null });
        youOld.torso.scale.set(1 + 0.05 * br, 1 + 0.03 * br, 1 + 0.08 * br);
        if (t > 87.0 && t < 89.5) for (let i = 0; i < 10; i++) { const u = ((t - 87.0) * 0.5 + i / 10) % 1; spr(i % 3 ? 'glow' : 'spark', front(youOld, 1.55 - u * 1.15, (hash(i, 5) - 0.5) * 0.3, 0.25 - u * 0.3), 0.04 + 0.03 * u, { op: Math.sin(u * PI) * (1 - sstep(89.0, 89.5, t)), col: '#e8eef8', add: i % 3 === 0, rot: i }); }
        c.focus = headW(youOld); } },
  };
  Object.assign(shots, {
    hook2: { ...shots.hook, cap: 0.84, cam: S.cams('makeup', [S.handheld(S.push(null, S.cu(H_MK, S.low({ yaw: 0.3, fov: 46, sy: 0.54 })), 0.9), 'operator', 3)]),
      act(c) { shots.hook.act(c); guy(artist, c.t, 'makeup', 1.7, 0.1, { face: [0, -1.12], expr: 'shock', react: [2.5, 'flinch', { dur: 0.5 }] }); } },
    title2: { ...shots.title, cam: S.cams('stage', [S.push(null, PL([0.15, 1.62, 3.7], [0, 1.5, 0], 40), 0.85)]) },
    lungs2: { ...shots.lungs, cam: S.cams('hosp', [S.push(null, S.ms([-0.35, 1.55, -2.15], { yaw: 0.75, pitch: 0.05, sx: 0.58, sy: 0.46, fov: 44 }), 0.9)]) },
    end4: { ...shots.end3, cam: S.cams('home', [S.pull(null, PL([-0.1, 1.65, 1.0], [-1.8, 1.4, -0.55], 50), 1.35)]), act(c) { shots.end3.act(c, true); } },
  });
  // the family on the sofa, in front of the TV
  function famSofa(t, o = {}) { [[fam[0], -0.6, 1.0], [fam[1], 0.05, 1.0], [fam[2], 0.62, 1.0]].forEach(([p, x, z], i) => {
    guy(p, t, 'home', x, z, { sit: 1, y: seatY(p, 0.51), yaw: PI + (0.5 - i * 0.5) * 0.25, expr: o.expr || 'happy', react: o.laugh ? [o.laugh + i * 0.15, 'laugh', { dur: 1.2 }] : o.react ? [o.react[0] + i * 0.1, o.react[1], { dur: 0.6 }] : null, at: W3('home', -0.08, 0.64, -1.66), mouth: o.laugh && t > o.laugh ? 0.5 : 0 }); }); }

  // ================================================================ sets
  const { sky: _s1, ...STAGE } = RIG.night({ moon: false, practical: '#ffe0b0', fog: ['#16120e', 14, 60], bg: '#16120e', hemi: ['#9a8a7a', '#1a1410', 0.62], rim: ['#ffe8c0', 1.3, 'cam', 1] });
  const sets = {
    stage: { group: G.stage, env: STAGE, apply: indoor },
    office: { group: G.office, env: RIG.interior({ window: offRoom.window, warm: 0.3 }), apply: indoor },
    makeup: { group: G.makeup, env: RIG.interior({ az: 40, el: 55, warm: 0.35 }), apply: indoor },
    bed: { group: G.bed, env: RIG.interior({ window: bedRoom.window, night: true, practical: '#ffc070' }), apply: indoor },
    hosp: { group: G.hosp, env: RIG.interior({ window: hospRoom.window, night: true, practical: '#f4f6ff' }), apply: indoor },
    edit: { group: G.edit, env: RIG.interior({ night: true, practical: '#ffd090' }), apply: indoor },
    rec: { group: G.rec, env: RIG.interior({ az: 30, el: 60, warm: 0.3, practical: '#ffd8a0' }), apply: indoor },
    home: { group: G.home, env: RIG.interior({ window: homeRoom.window, warm: 0.4 }), apply: indoor },
  };

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { O, you, youTin, youBed, youOld, haley, haleyTin, bolger, artist, nurse, doctor, boss, boss2, director, crew, sing, fam },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      nSpr = 0; nLight = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); s.scale.set(1, 1, 1); }
      for (const L of LIGHTS) L.intensity = 0;
      for (const p of props) { p.visible = false; p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      for (const c of everyone) { c.root.rotation.order = 'XYZ'; c.root.rotation.set(0, c.root.rotation.y, 0); c.torso.rotation.x = 0; c.torso.scale.set(1, 1, 1); c.headMesh.material.color.set(c.p.skin); }
      tinStand.visible = false; offLamp.group.visible = true; offDoor.userData.leaf.rotation.y = 0; mkClock.userData.set(10.2);
      slateP.userData.stick.rotation.z = 0.5; bedLamp.light.intensity = 1.2; bedLamp.bulb.visible = true;
      latheG.userData.disc.rotation.y = -t * 3.6; latheG.userData.arm.rotation.x = 0;
      recD.draw(1, recDraw(true));
      const ck = Math.round(40 * sstep(12.5, 13.6, t)) / 40; contractD.draw(ck, contractDraw(ck));
      const sk = Math.round(40 * sstep(4.9, 6.4, t)) / 40; stripD.draw(sk, stripDraw(sk));
      if (t < 73.75) tvD.draw('off', (c2, W, H) => { c2.fillStyle = '#1a1e20'; c2.fillRect(0, 0, W, H); c2.fillStyle = 'rgba(255,255,255,0.06)'; c2.fillRect(W * 0.1, H * 0.1, W * 0.3, H * 0.2); });
      else if (t < 74.7) { const k = Math.round(30 * sstep(73.75, 74.7, t)) / 30; tvD.draw('w' + k, tvDraw(0, k)); }
      else if (t < 77.45) { const k = Math.round((t - 74.7) * 12) / 12; tvD.draw('a' + k, tvDraw(1, k)); }
      else if (t < 77.72) { const k = Math.round(t * 30) / 30; tvD.draw('s' + k, tvDraw(0, (k * 7.3) % 1 * 0.2)); }
      else { const k = Math.round((t - 77.72) * 12) / 12; tvD.draw('b' + k, tvDraw(2, k)); }
    },
  };
}
