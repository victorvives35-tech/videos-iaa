// "La tarántula de Solo en casa" (1990). Sets, cast, shots and cards for videos/solo.txt. The tarantula put on the tall
// burglar's face was real and alive: there was a rubber one, but they shot with the real thing. The actor (Daniel Stern)
// asked for the venom to be removed and was told no, the spider would die; a wrangler walked it over his hand and head
// first. Many (the director, the boy) say he screamed silently and the scream was added later; he insists it was real (he
// had been told tarantulas cannot hear). The boy says the other burglar bit his finger for real in a rehearsal and he still
// has the scar. Shot in the winter of 1990 outside Chicago; many interiors were a set built inside the gym of a closed
// high school. It cost about 18 million dollars, the studio hoped for 70-80; it made 285 in the US and was number one
// twelve weekends in a row. Today the actor is a sculptor and has made the burglar with the tarantula in bronze.
// Told in the second person (you are the tall actor). Nothing from the film is shown: no music, no house, no costume, no
// likeness, no logo. Generic toon people: a winter street of the suburbs at dusk, a school gym with a house set built inside
// (stairs, wallpaper, a Christmas tree) and the film crew, a mixing room, a studio office in 1990 and a sculptor's workshop.
// Built on the new engine (people.js, shot.js, rig.js, cine).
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
const BRONZE = '#a8743a', BRONZE2 = '#8a5a2a';
// you, 1990: a tall actor, curly brown hair, an olive work jacket and jeans (a generic toon, no likeness); a red scarf in
// the street; today, a sculptor: grey hair and beard, glasses, a leather apron
const PAL = {
  you: shirt('#6a6a42', '#3a4660', { skin: WSK, mop: '#5a3a24', boot: '#3a2a1e', button: '#2a2418', pocket: '#585834' }),
  youW: shirt('#6a6a42', '#3a4660', { skin: WSK, mop: '#5a3a24', boot: '#3a2a1e', button: '#2a2418', style: 'scarf', hat: '#b83a2a', trim: '#8a2a1e' }),
  youOld: shirt('#8a6a48', '#4a4a52', { skin: WSK, mop: '#e0e0dc', shortBeard: '#e4e4e0', glasses: '#2a2a2a', boot: '#3a2a1e', button: '#d8c8a8', belt: '#5a3a22', pocket: '#7a5a3a' }),
  partner: shirt('#7a4a32', '#2e2e38', { skin: WSK, mop: '#1a1410', boot: '#1e1612', button: '#e8dcc8' }),
  kid: shirt('#2a8ab8', '#3a3a4a', { skin: '#f6dcc4', mop: '#b07a3e', boot: '#c83a2a', button: '#f4f0e4' }),
  director: shirt('#2a3a5a', '#3a3a42', { mop: '#3a2a1e', shortBeard: '#3a2a1e', glasses: '#2a2a2a', style: 'cap', hat: '#2a5a3a', trim: '#1a3a2a' }),
  wrangler: shirt('#c8b080', '#6a5a40', { mop: '#9a7a4a', mustache: '#9a7a4a', style: 'ranger', hat: '#8a6a40', trim: '#5a4a2a', glove: '#c89a5a', belt: '#4a3a22', pocket: '#b09a6a' }),
  props: hoodie('#8a8a92', '#3a3a44', { mop: '#c86a2a' }),
  sound: hoodie('#2e2e38', '#3a3a44', { mop: '#2a1e14', glasses: '#2a2a2a' }),
  exec: shirt('#2a2a36', '#22222c', { outfit: 'suit', tie: '#c8322a', mop: '#a8a8a8', glasses: '#2a2a2a', boot: '#111111' }),
  aide: shirt('#e8e0d0', '#3a3a4a', { bob: '#c8903a', button: '#c8322a', skirt: '#3a3a4a', skirtLen: 0.46 }),
  reporter: shirt('#3a7a7a', '#2a2a32', { bob: '#2a1e14', button: '#e8e4dc' }),
  hand: shirt('#3a4a5a', '#2a2a32', { mop: '#8a6a3a' }),
  statue: shirt(BRONZE, BRONZE2, { skin: '#b88044', glove: BRONZE, boot: BRONZE2, button: BRONZE2, mop: BRONZE2, blush: '#b88044' }),
};
// the crew on a set in 1990: flannel shirts, puffy vests, caps, a headset or two
const CREW = [
  shirt('#a83a3a', '#3a4660', { mop: '#3a2a1e', style: 'cap', hat: '#2a2a30', trim: '#1a1a20' }),
  hoodie('#3a6a4a', '#3a3a44', { mop: '#c8903a', shortBeard: '#c8903a' }),
  shirt('#5a6a8a', '#2e2e38', { bob: '#2a1e14', button: '#e8e4dc' }),
  shirt('#8a7a5a', '#3a4660', { mop: '#8a8a8a', mustache: '#8a8a8a', glasses: '#2a2a2a', belt: '#3a2a1e' }),
  hoodie('#c8a040', '#3a3a44', { mop: '#1a1410', style: 'cap', hat: '#a83a3a', trim: '#7a2a2a' }),
  shirt('#4a4a5a', '#2a2a32', { bob: '#c86a3a', skirt: '#3a3a48', skirtLen: 0.5 }),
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
  hook: { html: `<i class="red">SOLO EN CASA</i><b class="sm">LA TARÁNTULA</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slam', rot: -4, hold: true, dur: 3.55 },
  title: { html: `<div class="yr">BASADA EN HECHOS REALES</div><div class="tt">DANIEL STERN<b>«LA TARÁNTULA DE SOLO EN CASA»</b></div>`, cls: 'title', style: 'left:0; top:96px; width:1080px', anim: 'pop', delay: 0.05 },
  myth: { html: `<i class="red">¿REAL O NO?</i><b class="sm">EL GRITO</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slam', rot: -3 },
  box: { html: `<i>1990</i><b class="sm">TAQUILLA</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slide' },
};


// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function stroked(c, s, x, y, size, col, sw = 10, font = FONT) { c.font = `900 ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
// ---------------------------------------------------------------- canvas art (this story)
const signDraw = (s, bg, fg, sub) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12); letter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, H * (sub ? 0.36 : 0.5), fg); if (sub) letter(c, sub, W / 2, H * 0.78, H * 0.2, fg, FONT, 700); };
const truckDraw = (label, col, sub = '') => (c, W, H) => { c.fillStyle = '#eceae4'; c.fillRect(0, 0, W, H); c.fillStyle = col; c.fillRect(0, H * 0.62, W, H * 0.1);
  for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(i * W / 6, 0, 2, H); }
  letter(c, label, W / 2, H * 0.36, H * 0.24, col); if (sub) letter(c, sub, W / 2, H * 0.86, H * 0.1, '#3a3a3a', FONT, 700); };
// the green road sign of the suburbs
const roadSign = (c, W, H) => { c.fillStyle = '#1e6a3e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20);
  letter(c, 'CHICAGO', W * 0.42, H * 0.4, H * 0.32, '#ffffff'); letter(c, '16 mi', W * 0.42, H * 0.76, H * 0.22, '#ffffff', FONT, 700);
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(W * 0.8, H * 0.3); c.lineTo(W * 0.93, H * 0.5); c.lineTo(W * 0.8, H * 0.7); c.lineTo(W * 0.8, H * 0.58); c.lineTo(W * 0.72, H * 0.58); c.lineTo(W * 0.72, H * 0.42); c.lineTo(W * 0.8, H * 0.42); c.fill(); };
// the call sheet on the clipboard
const sheetDraw = (c, W, H) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2a2a'; c.fillRect(0, 0, W, H * 0.1); letter(c, 'ORDEN DE RODAJE', W / 2, H * 0.055, H * 0.05, '#ffffff');
  letter(c, 'ESC. 112', W / 2, H * 0.2, H * 0.08, '#1a1a1a'); letter(c, 'LA TARÁNTULA', W / 2, H * 0.31, H * 0.075, '#c8322a');
  c.fillStyle = '#c8c8c8'; for (let i = 0; i < 6; i++) c.fillRect(W * 0.1, H * (0.42 + i * 0.05), W * (0.5 + 0.3 * hash(i, 3)), H * 0.014);
  c.save(); c.translate(W * 0.68, H * 0.8); c.rotate(-0.2); c.strokeStyle = '#c8322a'; c.lineWidth = 8; c.strokeRect(-W * 0.26, -H * 0.06, W * 0.52, H * 0.12); letter(c, '¡ANIMAL VIVO!', 0, 4, H * 0.05, '#c8322a'); c.restore();
  c.save(); c.translate(W * 0.25, H * 0.8); c.fillStyle = '#1a1a1a'; c.beginPath(); c.ellipse(0, 0, 22, 16, 0, 0, 7); c.fill(); c.strokeStyle = '#1a1a1a'; c.lineWidth = 4;
  for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, k = i % 4; c.beginPath(); c.moveTo(s * 10, -8 + k * 6); c.lineTo(s * 34, -24 + k * 12); c.lineTo(s * 42, -6 + k * 12); c.stroke(); } c.restore(); };
// the label on the terrarium
const terrDraw = (c, W, H) => { c.fillStyle = '#f4e8c8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c8322a'; c.lineWidth = 6; c.strokeRect(5, 5, W - 10, H - 10);
  letter(c, '¡VIVA!', W / 2, H * 0.36, H * 0.34, '#c8322a'); letter(c, 'NO TOCAR', W / 2, H * 0.74, H * 0.2, '#1a1a1a', FONT, 800); };
// the gym: the court lines, a banner, a scoreboard
const courtDraw = (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = 'rgba(250,250,250,0.9)'; c.lineWidth = 7; c.strokeRect(W * 0.04, H * 0.03, W * 0.92, H * 0.94);
  c.beginPath(); c.moveTo(W * 0.04, H / 2); c.lineTo(W * 0.96, H / 2); c.stroke(); c.beginPath(); c.arc(W / 2, H / 2, W * 0.1, 0, 7); c.stroke();
  for (const s of [0, 1]) { const y = s ? H * 0.97 : H * 0.03, d = s ? -1 : 1; c.strokeRect(W * 0.38, s ? y - H * 0.18 : y, W * 0.24, H * 0.18); c.beginPath(); c.arc(W / 2, y + d * H * 0.18, W * 0.1, s ? PI : 0, s ? 2 * PI : PI); c.stroke();
    c.beginPath(); c.arc(W / 2, y, W * 0.4, s ? PI : 0, s ? 2 * PI : PI); c.stroke(); }
  c.strokeStyle = 'rgba(200,60,40,0.75)'; c.lineWidth = 9; c.strokeRect(W * 0.02, H * 0.015, W * 0.96, H * 0.97); };
const bannerDraw = (c, W, H) => { c.fillStyle = '#7a1e2a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4c83a'; c.lineWidth = 10; c.strokeRect(10, 10, W - 20, H - 20); letter(c, 'GO HAWKS!', W / 2, H / 2 + 4, H * 0.5, '#f4c83a'); };
const scoreDraw = (c, W, H) => { c.fillStyle = '#141416'; c.fillRect(0, 0, W, H); letter(c, 'HOME', W * 0.25, H * 0.22, H * 0.16, '#ffffff'); letter(c, 'GUESTS', W * 0.75, H * 0.22, H * 0.16, '#ffffff');
  for (const x of [0.25, 0.75]) letter(c, '00', W * x, H * 0.62, H * 0.42, '#ff5a3a', MONO); letter(c, '0:00', W * 0.5, H * 0.86, H * 0.14, '#ffd43b', MONO); };
// the wallpaper of the house set and a framed picture
const paperDraw = (c, W, H) => { c.fillStyle = '#5a7a74'; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 32) { c.fillStyle = 'rgba(255,240,200,0.16)'; c.fillRect(x, 0, 8, H); }
  c.fillStyle = 'rgba(255,240,200,0.2)'; for (let y = 16; y < H; y += 48) for (let x = 20; x < W; x += 32) { c.beginPath(); c.arc(x, y + (x % 64 ? 24 : 0), 4, 0, 7); c.fill(); } };
const pictureDraw = (seed) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, ['#8ab0c8', '#e8c890', '#a8c890'][seed % 3]); g.addColorStop(1, ['#4a6a4a', '#a86a4a', '#4a6a8a'][seed % 3]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(40,40,40,0.5)'; c.beginPath(); c.moveTo(0, H * 0.7); for (let x = 0; x <= W; x += W / 8) c.lineTo(x, H * (0.55 + 0.15 * hash(seed, x))); c.lineTo(W, H); c.lineTo(0, H); c.fill(); };
// the director's monitor (the shot on the stairs) and the mixing room screen (the scream inserted on the timeline)
const villageDraw = (c, W, H) => { c.fillStyle = '#2a2420'; c.fillRect(0, 0, W, H); c.fillStyle = '#5a7a74'; c.fillRect(0, 0, W, H * 0.7); c.fillStyle = '#6a4a32'; c.fillRect(0, H * 0.7, W, H * 0.3);
  c.fillStyle = '#f0d2b4'; c.beginPath(); c.arc(W * 0.5, H * 0.62, H * 0.22, 0, 7); c.fill(); c.fillStyle = '#1a1410'; c.beginPath(); c.ellipse(W * 0.5, H * 0.58, H * 0.14, H * 0.08, 0, 0, 7); c.fill();
  c.strokeStyle = '#1a1410'; c.lineWidth = 4; for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1, k = i % 4; c.beginPath(); c.moveTo(W * 0.5 + s * 10, H * 0.55 + k * 5); c.lineTo(W * 0.5 + s * 46, H * 0.46 + k * 12); c.lineTo(W * 0.5 + s * 56, H * 0.56 + k * 12); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,0.08)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1); c.fillStyle = '#ff3a3a'; c.beginPath(); c.arc(W * 0.92, H * 0.1, 8, 0, 7); c.fill(); letter(c, 'REC', W * 0.82, H * 0.1, 18, '#ff3a3a'); };
const mixDraw = (k, play) => (c, W, H) => { c.fillStyle = '#10141c'; c.fillRect(0, 0, W, H); const rows = [['DIÁLOGO', '#4ab0e8'], ['MÚSICA', '#8ae86a'], ['EFECTOS', '#e8c84a'], ['GRITO', '#ff4a3a']];
  rows.forEach(([n, col], i) => { const y = H * (0.12 + i * 0.2); c.fillStyle = '#1e2430'; c.fillRect(W * 0.2, y, W * 0.76, H * 0.15); letter(c, n, W * 0.1, y + H * 0.075, H * 0.06, '#c8d0dc', FONT, 800);
    const clip = (x0, x1) => { c.fillStyle = col; c.globalAlpha = 0.85; c.fillRect(W * x0, y + 4, W * (x1 - x0), H * 0.15 - 8); c.globalAlpha = 1; c.strokeStyle = '#0a0a0a'; c.lineWidth = 2; c.beginPath();
      for (let x = W * x0 + 4; x < W * x1 - 4; x += 3) { const a = (i === 3 ? 0.9 : 0.4) * Math.abs(Math.sin(x * 0.11) * Math.sin(x * 0.037)); c.moveTo(x, y + H * 0.075 - a * H * 0.06); c.lineTo(x, y + H * 0.075 + a * H * 0.06); } c.stroke(); };
    if (i === 0) { clip(0.22, 0.4); clip(0.62, 0.9); } else if (i === 1) clip(0.22, 0.94); else if (i === 2) { clip(0.3, 0.38); clip(0.7, 0.8); }
    else { const x0 = lerp(0.98, 0.45, k); if (k > 0) clip(x0, x0 + 0.2); } });
  c.fillStyle = '#ffffff'; c.fillRect(W * (0.2 + 0.76 * play), H * 0.08, 3, H * 0.84); };
// the box-office chart: cost 18, hoped 70-80 (a dashed band), the US gross growing to 285 through the top
const chartDraw = (k, n) => (c, W, H) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, W, H); letter(c, 'MILLONES DE $', W / 2, H * 0.06, H * 0.045, '#3a3a3a', FONT, 800);
  const base = H * 0.86, sc = H * 0.0072; c.strokeStyle = '#3a3a3a'; c.lineWidth = 4; c.beginPath(); c.moveTo(W * 0.08, base); c.lineTo(W * 0.95, base); c.stroke();
  c.fillStyle = 'rgba(232,184,58,0.35)'; c.fillRect(W * 0.08, base - 80 * sc, W * 0.87, 10 * sc); c.setLineDash([14, 10]); c.strokeStyle = '#c8901a'; c.beginPath(); c.moveTo(W * 0.08, base - 75 * sc); c.lineTo(W * 0.95, base - 75 * sc); c.stroke(); c.setLineDash([]);
  if (n >= 2) letter(c, '70-80', W * 0.86, base - 86 * sc, H * 0.04, '#c8901a');
  const bar = (x, v, col, lab) => { c.fillStyle = col; c.fillRect(W * x, base - v * sc, W * 0.22, v * sc); c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.strokeRect(W * x, base - v * sc, W * 0.22, v * sc); letter(c, lab, W * (x + 0.11), base + H * 0.05, H * 0.04, '#1a1a1a', FONT, 800); };
  bar(0.14, 18, '#c8322a', 'COSTE'); letter(c, '18', W * 0.25, base - 18 * sc - H * 0.04, H * 0.06, '#c8322a');
  if (n >= 3) { const v = 285 * k; bar(0.56, v, '#3aa85a', 'EE. UU.'); if (k > 0.98) letter(c, '285', W * 0.67, Math.max(H * 0.16, base - v * sc + H * 0.06), H * 0.1, '#ffffff'); } };
// the wall calendar of 1990-91 weekends: n "Nº1" stamps
const weeksDraw = (n) => (c, W, H) => { c.fillStyle = '#f8f4ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a4a7a'; c.fillRect(0, 0, W, H * 0.16); letter(c, 'FINES DE SEMANA', W / 2, H * 0.085, H * 0.07, '#ffffff');
  for (let i = 0; i < 12; i++) { const x = W * (0.06 + (i % 4) * 0.225), y = H * (0.22 + Math.floor(i / 4) * 0.255); c.strokeStyle = '#9a9a9a'; c.lineWidth = 3; c.strokeRect(x, y, W * 0.2, H * 0.22); letter(c, String(i + 1), x + W * 0.03, y + H * 0.035, H * 0.035, '#6a6a6a', FONT, 700);
    if (i < n) { c.save(); c.translate(x + W * 0.1, y + H * 0.12); c.rotate(-0.15 + 0.1 * hash(i, 2)); c.strokeStyle = '#c8322a'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, H * 0.085, 0, 7); c.stroke(); letter(c, 'Nº1', 0, 3, H * 0.07, '#c8322a'); c.restore(); } } };
const posterDraw2 = (seed, title) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, ['#1a2a4a', '#4a1a2a', '#1a3a2a'][seed % 3]); g.addColorStop(1, ['#e8a03a', '#e86a4a', '#8ac8e8'][seed % 3]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,250,230,0.9)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(W * hash(seed, i), H * 0.6 * hash(seed, i + 12), 2.5, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(10,10,20,0.75)'; c.beginPath(); c.arc(W * 0.5, H * 0.56, W * 0.2, 0, 7); c.fill(); c.fillRect(W * 0.34, H * 0.62, W * 0.32, H * 0.3); letter(c, title, W / 2, H * 0.14, H * 0.08, '#fff6dc', FONT, 900); };
// a speaker's plate on the interview camera: nothing; the slate
const clapDraw = (l1, l2, l3) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.strokeRect(8, 8, W - 16, H - 16);
  c.beginPath(); c.moveTo(8, H * 0.4); c.lineTo(W - 8, H * 0.4); c.moveTo(W / 2, H * 0.4); c.lineTo(W / 2, H - 8); c.stroke();
  letter(c, l1, W / 2, H * 0.22, H * 0.15, '#ffffff'); letter(c, l2, W / 4, H * 0.7, H * 0.14, '#ffffff'); letter(c, l3, W * 0.75, H * 0.7, H * 0.14, '#ffffff'); };
const chairDraw = (s) => (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); letter(c, s, W / 2, H / 2 + 3, H * 0.46, '#ffffff'); };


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

// extra sprites for this story
function spriteX(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 8; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); };
    const word = (s, col, size) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeText(s, 64, 66); c.fillText(s, 64, 66); };
    if (kind === 'skull') { c.fillStyle = '#f4f2ea'; c.beginPath(); c.arc(64, 54, 38, PI * 0.85, PI * 2.15); c.lineTo(88, 96); c.lineTo(40, 96); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#111'; for (const x of [48, 80]) { c.beginPath(); c.arc(x, 58, 11, 0, 7); c.fill(); } c.beginPath(); c.moveTo(64, 70); c.lineTo(58, 80); c.lineTo(70, 80); c.fill(); for (const x of [52, 64, 76]) c.fillRect(x - 2, 88, 4, 8); }
    else if (kind === 'ear') { c.fillStyle = '#f0c8a8'; c.beginPath(); c.moveTo(70, 18); c.bezierCurveTo(112, 18, 112, 70, 80, 84); c.quadraticCurveTo(66, 92, 66, 108); c.quadraticCurveTo(44, 112, 46, 90); c.bezierCurveTo(30, 60, 34, 18, 70, 18); c.fill(); c.stroke();
      c.strokeStyle = '#e83a2a'; c.lineWidth = 12; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.stroke(); c.beginPath(); c.moveTo(28, 100); c.lineTo(100, 28); c.stroke(); }
    else if (kind === 'chomp') { burst(10, 38, 62, '#ffffff'); word('¡ÑAM!', '#e83a2a', 34); }
    else if (kind === 'shh') { burst(9, 40, 60, '#fff4a8'); word('¡SHH!', '#2a4ab8', 34); }
    else if (kind === 'ah') { burst(12, 36, 62, '#ff5a3a'); word('¡AAH!', '#ffffff', 34); }
    else if (kind === 'wave') { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 9; for (const r of [20, 38, 56]) { c.beginPath(); c.arc(64, 64, r, -0.7, 0.7); c.stroke(); c.beginPath(); c.arc(64, 64, r, PI - 0.7, PI + 0.7); c.stroke(); } }
    else if (kind === 'mute') { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(22, 50); c.lineTo(44, 50); c.lineTo(72, 24); c.lineTo(72, 104); c.lineTo(44, 78); c.lineTo(22, 78); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#e83a2a'; c.lineWidth = 12; c.beginPath(); c.moveTo(84, 46); c.lineTo(112, 82); c.moveTo(112, 46); c.lineTo(84, 82); c.stroke(); }
    else if (kind === 'zzz') { word('z', '#ffffff', 64); }
    else if (kind === 'tear') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 10); c.quadraticCurveTo(108, 76, 64, 114); c.quadraticCurveTo(20, 76, 64, 10); c.fill(); c.stroke(); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(40, 30, 48, 68); }
    else if (kind === 'chip') { c.fillStyle = '#c8b89a'; c.beginPath(); c.moveTo(30, 40); c.lineTo(96, 30); c.lineTo(86, 96); c.lineTo(40, 90); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke(); }
    else if (kind === 'breath') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(240,246,255,0.7)'); g.addColorStop(1, 'rgba(240,246,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'real') { c.save(); c.translate(64, 64); c.rotate(-0.25); c.strokeStyle = '#e83a2a'; c.lineWidth = 10; c.strokeRect(-56, -26, 112, 52); c.fillStyle = '#e83a2a'; c.font = '900 40px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('REAL', 0, 3); c.restore(); }
  });
}

// ---------------------------------------------------------------- the tarantula
// A hairy body (carapace and abdomen), eight jointed legs with light bands at the knees, two palps, two fangs and a cluster
// of glossy eyes. Built facing +z, standing on y = 0; scale 1 = a leg span of ~0.33 m (big next to the toon hands, right on
// the toon faces). kind: 'real' | 'rubber' (glossy, floppy, no hair) | 'bronze'. userData.pose(t, o) animates it, a pure
// function of t: o.walk 0..1 (a tetrapod gait at o.speed steps/s), o.lift 0..1 (front legs and palps up: the threat pose),
// o.wave 0..1 (one front leg waves), o.curl 0..1 (legs folded), o.flop 0..1 (the rubber legs dangle and wobble).
function tarantula(kind = 'real') {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const col = kind === 'bronze' ? BRONZE : kind === 'rubber' ? '#141416' : '#30241e';
  const band = kind === 'bronze' ? '#c89252' : kind === 'rubber' ? '#26262a' : '#d07a3a';
  const hairC = kind === 'bronze' ? '#b07a40' : '#8a6a52';
  const H0 = 0.095; body.position.y = H0;
  const ceph = outline(mesh(new THREE.SphereGeometry(0.05, 20, 14), toonMat(col)), 0.006); ceph.scale.set(1, 0.62, 1.12); ceph.position.z = 0.02; body.add(ceph);
  const abd = new THREE.Group(); abd.position.set(0, 0.014, -0.088); body.add(abd);
  const abdM = outline(mesh(new THREE.SphereGeometry(0.068, 20, 14), toonMat(col)), 0.006); abdM.scale.set(1, 0.86, 1.2); abd.add(abdM);
  if (kind === 'real') {
    // a lighter patch on the abdomen and tufts of hair along the normals (instanced)
    const pt = mesh(new THREE.SphereGeometry(0.03, 14, 10), toonMat('#5a3e2e'), { cast: false }); pt.scale.set(1, 0.4, 1.3); pt.position.set(0, 0.052, -0.01); abd.add(pt);
    const hairG = new THREE.ConeGeometry(0.0026, 0.026, 4); hairG.translate(0, 0.013, 0);
    const addHair = (parent, n, rx, ry, rz, cy, seed) => { const im = new THREE.InstancedMesh(hairG, toonMat(hairC), n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0);
      for (let i = 0; i < n; i++) { const u = hash(i, seed) * 2 - 1, a = hash(i, seed + 1) * PI * 2, s = Math.sqrt(1 - u * u), nrm = V(s * Math.cos(a), u, s * Math.sin(a)); if (nrm.y < -0.55) nrm.y = -0.55 + 0.2 * hash(i, seed + 2);
        nrm.normalize(); const p = V(nrm.x * rx, nrm.y * ry + cy, nrm.z * rz); q.setFromUnitVectors(up, V(nrm.x / rx, nrm.y / ry, nrm.z / rz).normalize()); m4.compose(p, q, V(1, 0.7 + 0.6 * hash(i, seed + 3), 1)); im.setMatrixAt(i, m4); }
      im.castShadow = false; parent.add(im); };
    addHair(abd, 140, 0.068, 0.058, 0.082, 0, 3); addHair(body, 40, 0.05, 0.031, 0.056, 0, 7);
  }
  if (kind === 'rubber') { const hl = mesh(new THREE.SphereGeometry(0.014, 8, 6), glowMat('#ffffff'), { cast: false }); hl.scale.set(1.6, 0.5, 1); hl.position.set(0.025, 0.055, -0.07); body.add(hl); }
  // eyes: two glossy ones and a ring of small ones on the front of the carapace; the fangs below
  const eyes = new THREE.Group(); eyes.position.set(0, 0.03, 0.05); body.add(eyes);
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.0115, 12, 8), toonMat(kind === 'bronze' ? '#6a4420' : '#0a0a0c'), { cast: false }); e.position.set(s * 0.012, 0, 0); eyes.add(e);
    if (kind !== 'bronze') { const h = mesh(new THREE.SphereGeometry(0.0035, 6, 4), glowMat('#ffffff'), { cast: false }); h.position.set(s * 0.012 + 0.004, 0.006, 0.009); eyes.add(h); }
    for (const [x, y] of [[0.027, -0.004], [0.022, 0.009]]) { const e2 = mesh(new THREE.SphereGeometry(0.005, 8, 6), toonMat(kind === 'bronze' ? '#6a4420' : '#0a0a0c'), { cast: false }); e2.position.set(s * x, y, -0.006); eyes.add(e2); } }
  for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * 0.014, -0.012, 0.066); body.add(f); f.add(outline(mesh(new THREE.SphereGeometry(0.014, 10, 8), toonMat(col)), 0.003));
    const fang = mesh(new THREE.ConeGeometry(0.004, 0.02, 6), toonMat(kind === 'bronze' ? '#8a5a2a' : '#6a1e1e'), { cast: false }); fang.position.set(0, -0.016, 0.006); fang.rotation.x = PI + 0.4; f.add(fang); }
  const seg = (len, r0, r1, c2) => { const geo = new THREE.CylinderGeometry(r1, r0, len, 8); geo.rotateX(PI / 2); geo.translate(0, 0, len / 2); return outline(mesh(geo, toonMat(c2)), 0.004); };
  const legHair = kind === 'real' ? new THREE.ConeGeometry(0.0018, 0.016, 3) : null; if (legHair) legHair.translate(0, 0.008, 0);
  const hairy = (parent, len, r, n, seed) => { if (!legHair) return; const im = new THREE.InstancedMesh(legHair, toonMat(hairC), n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) { const a = hash(i, seed) * PI * 2, z = len * (0.08 + 0.86 * (i + 0.5) / n), d = V(Math.cos(a), Math.sin(a), 0.35).normalize(); q.setFromUnitVectors(V(0, 1, 0), d); m4.compose(V(Math.cos(a) * r, Math.sin(a) * r, z), q, V(1, 1, 1)); im.setMatrixAt(i, m4); }
    im.castShadow = false; parent.add(im); };
  const legs = [], ANG = [0.62, 1.18, 1.86, 2.44];
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
    const hip = new THREE.Group(); hip.position.set(s * 0.032, -0.004, 0.044 - i * 0.022); body.add(hip); hip.userData.yaw0 = s * ANG[i];
    const fem = new THREE.Group(); hip.add(fem); fem.add(seg(0.11, 0.0115, 0.0095, col)); hairy(fem, 0.11, 0.011, 12, 11 + i + (s > 0 ? 0 : 5));
    const knee = new THREE.Group(); knee.position.z = 0.11; fem.add(knee); knee.add(outline(mesh(new THREE.SphereGeometry(0.0115, 10, 8), toonMat(band)), 0.003));
    knee.add(seg(0.12, 0.0095, 0.0075, col)); hairy(knee, 0.12, 0.009, 12, 31 + i + (s > 0 ? 0 : 5));
    const ank = new THREE.Group(); ank.position.z = 0.12; knee.add(ank); ank.add(outline(mesh(new THREE.SphereGeometry(0.008, 8, 6), toonMat(band)), 0.002)); ank.add(seg(0.06, 0.0075, 0.006, col));
    legs.push({ hip, fem, knee, ank, s, i, ph: (s > 0) === (i % 2 === 0) ? 0 : PI });
  }
  const palps = [];
  for (const s of [1, -1]) { const p = new THREE.Group(); p.position.set(s * 0.02, -0.006, 0.07); p.rotation.y = s * 0.25; body.add(p); const a = new THREE.Group(); p.add(a); a.add(seg(0.05, 0.008, 0.007, col));
    const b = new THREE.Group(); b.position.z = 0.05; a.add(b); b.add(seg(0.04, 0.007, 0.0065, col)); palps.push({ p, a, b, s }); }
  g.userData = { body, legs, palps, abd, eyes, H0 };
  g.userData.pose = (t, o = {}) => {
    const walk = o.walk || 0, sp = o.speed ?? 2.2, lift = o.lift || 0, wave = o.wave || 0, curl = o.curl || 0, flop = o.flop || 0, seed = o.seed || 0;
    for (const L of legs) { const ph = 2 * PI * sp * t + L.ph, sw = Math.sin(ph), id = L.i + (L.s > 0 ? 0 : 4) + seed * 8;
      const tw = (o.twitch ?? 1) * 0.12 * Math.pow(Math.max(0, Math.sin(t * (1.3 + 0.37 * hash(id, 5)) + id * 2.1)), 10);
      let yaw = L.hip.userData.yaw0 + L.s * walk * 0.24 * Math.cos(ph), fx = -0.72 - walk * 0.42 * Math.max(0, sw) - tw, kx = 1.92, ax = 0.28;
      if (L.i === 0) { fx -= lift * 1.0; kx -= lift * 0.85; yaw -= L.s * lift * 0.25; }
      if (L.i === 0 && L.s > 0 && wave > 0) { fx -= wave * 1.25; kx -= wave * 0.6; yaw += wave * (-0.3 + 0.35 * Math.sin(t * 9)); }
      fx -= curl * 0.55; kx += curl * 1.0; ax += curl * 0.7;
      if (flop) { fx += flop * (0.55 + 0.25 * Math.sin(t * 11 + id)); kx += flop * 0.4 * Math.sin(t * 13 + id * 1.7); }
      L.hip.rotation.set(0, yaw, 0); L.fem.rotation.x = fx; L.knee.rotation.x = kx; L.ank.rotation.x = ax; }
    for (const P2 of palps) { P2.a.rotation.x = -0.3 - lift * 0.9 + 0.12 * Math.sin(t * 3.1 + P2.s) - curl * 0.3; P2.b.rotation.x = 0.9 - lift * 0.4 + 0.1 * Math.sin(t * 4.3 + P2.s); }
    body.position.y = H0 + walk * 0.005 * Math.sin(4 * PI * sp * t) - curl * 0.04; body.rotation.x = -lift * 0.32;
    abd.scale.setScalar(1 + 0.02 * Math.sin(t * 2.2 + seed)); abd.rotation.x = 0.08 * Math.sin(t * 1.3 + seed) * (1 - curl);
  };
  g.userData.pose(0, {});
  return g;
}

// ---------------------------------------------------------------- props
function terrarium(labelTex) {
  const g = new THREE.Group(), Wd = 0.62, D = 0.42, Hh = 0.36;
  g.add(box(Wd + 0.04, 0.05, D + 0.04, '#26262a', 0, 0.025, 0, 0.004)); g.add(box(Wd - 0.02, 0.07, D - 0.02, '#7a5432', 0, 0.085, 0, 0));
  const lg = cylM(0.045, 0.05, 0.34, '#6a4a2e', -0.08, 0.15, -0.06, 0.004); lg.rotation.z = PI / 2; lg.rotation.y = 0.4; g.add(lg);
  g.add(cylM(0.06, 0.05, 0.03, '#b8c8d0', 0.18, 0.135, 0.1, 0.003)); { const w = mesh(new THREE.CircleGeometry(0.05, 16), toonMat('#4a8ab8'), { cast: false }); w.rotation.x = -PI / 2; w.position.set(0.18, 0.152, 0.1); g.add(w); }
  for (let i = 0; i < 3; i++) { const l = mesh(new THREE.ConeGeometry(0.03, 0.14, 5), toonMat('#4a8a3a')); l.position.set(0.22 + 0.04 * i, 0.19, -0.12); l.rotation.z = (i - 1) * 0.4; g.add(l); }
  const glass = toonMat('#d8eef4', { transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  for (const [w, x, z, ry] of [[Wd, 0, D / 2, 0], [Wd, 0, -D / 2, 0], [D, Wd / 2, 0, PI / 2], [D, -Wd / 2, 0, PI / 2]]) { const p = plane(w, Hh, glass, x, 0.05 + Hh / 2, z); p.rotation.y = ry; g.add(p); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(box(0.022, Hh, 0.022, '#1e1e22', x * Wd / 2, 0.05 + Hh / 2, z * D / 2, 0.002));
  for (const z of [-1, 1]) g.add(box(Wd, 0.022, 0.022, '#1e1e22', 0, 0.05 + Hh, z * D / 2, 0.002));
  const lid = new THREE.Group(); lid.position.set(0, 0.06 + Hh, -D / 2); g.add(lid); lid.add(box(Wd + 0.03, 0.022, D + 0.03, '#2a2a2e', 0, 0, D / 2, 0.004));
  for (let i = 0; i < 18; i++) { const h = mesh(new THREE.CircleGeometry(0.009, 8), toonMat('#0a0a0a'), { cast: false }); h.rotation.x = -PI / 2; h.position.set(-0.22 + (i % 6) * 0.088, 0.012, D / 2 - 0.12 + Math.floor(i / 6) * 0.12); lid.add(h); }
  const lb = plane(0.26, 0.1, toonMat('#ffffff', { map: labelTex }), 0.12, 0.13, D / 2 + 0.004); g.add(lb);
  g.userData.lid = lid; return g;
}
function stairsFlight(n, rise, run, wd, col, nose) { const g = new THREE.Group();
  for (let i = 0; i < n; i++) { g.add(box(run, rise * (i + 1), wd, col, -i * run - run / 2, rise * (i + 1) / 2, 0, 0.006)); g.add(box(run + 0.03, 0.03, wd + 0.02, nose, -i * run - run / 2 + 0.015, rise * (i + 1), 0, 0.003)); }
  return g; }
function xmasTree(h = 2.2) { const g = new THREE.Group(); g.add(cylM(0.22, 0.26, 0.26, '#8a2a2a', 0, 0.13, 0, 0.006)); g.add(cylM(0.06, 0.07, 0.4, '#5a3a22', 0, 0.36, 0, 0.004));
  for (let i = 0; i < 4; i++) { const r = 0.75 - i * 0.16, y = 0.55 + i * 0.4; const c = outline(mesh(new THREE.ConeGeometry(r, 0.75, 14), toonMat(['#2e6a3a', '#357a40', '#2a6034', '#3a8044'][i])), 0.01); c.position.y = y + 0.3; g.add(c); }
  const cols = ['#ff4a4a', '#ffd43b', '#4a9aff', '#5aff7a', '#ff8ad8'];
  for (let i = 0; i < 46; i++) { const u = i / 46, y = 0.6 + u * 1.5, r = (0.72 - u * 0.62) * 0.98, a = i * 2.4; const b = mesh(new THREE.SphereGeometry(0.035, 8, 6), glowMat(cols[i % 5]), { cast: false }); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(b); }
  for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, y = 0.7 + u * 1.3, r = (0.7 - u * 0.6), a = i * 1.7 + 0.5; g.add(ball(0.05, ['#c8322a', '#e8c040', '#3a5ab8'][i % 3], Math.cos(a) * r, y, Math.sin(a) * r, 0.003)); }
  const st = mesh(new THREE.OctahedronGeometry(0.11), glowMat('#ffe060'), { cast: false }); st.position.y = 2.25; g.add(st);
  for (let i = 0; i < 4; i++) g.add(box(0.28, 0.2, 0.26, ['#c8322a', '#3a6ab8', '#e8c040', '#3a8a4a'][i], Math.cos(i * 1.6) * 0.62, 0.1, Math.sin(i * 1.6) * 0.62, 0.005));
  return g; }
function hoop() { const g = new THREE.Group(); g.add(box(1.8, 1.05, 0.06, '#f4f4f0', 0, 3.4, 0, 0.008)); g.add(box(0.6, 0.45, 0.065, '#f4f4f0', 0, 3.2, 0.002, 0)); 
  { const fr = new THREE.Group(); fr.position.set(0, 3.2, 0.035); g.add(fr); for (const [w, h, x, y] of [[0.6, 0.03, 0, 0.22], [0.6, 0.03, 0, -0.22], [0.03, 0.45, 0.3, 0], [0.03, 0.45, -0.3, 0]]) fr.add(box(w, h, 0.01, '#e8582a', x, y, 0, 0)); }
  const rim = mesh(new THREE.TorusGeometry(0.23, 0.014, 8, 24), toonMat('#e8582a')); rim.rotation.x = PI / 2; rim.position.set(0, 3.05, 0.3); g.add(rim);
  const net = mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.42, 12, 1, true), toonMat('#f4f4f4', { wireframe: true })); net.position.set(0, 2.84, 0.3); g.add(net);
  g.add(box(0.1, 0.1, 1.2, '#3a3a40', 0, 3.4, -0.6, 0.004)); return g; }
function bleachers(len, rows) { const g = new THREE.Group(); for (let r = 0; r < rows; r++) { g.add(box(len, 0.42, 0.75, r % 2 ? '#b88a52' : '#c8985e', 0, 0.21 + r * 0.42, -r * 0.75, 0.008)); g.add(box(len, 0.04, 0.32, '#d8a868', 0, 0.44 + r * 0.42, -r * 0.75 + 0.18, 0.003)); }
  for (let x = -len / 2; x <= len / 2; x += len / 6) g.add(box(0.05, rows * 0.42 + 0.9, 0.05, '#8a8a92', x, (rows * 0.42 + 0.9) / 2, -rows * 0.75 + 0.3, 0)); return g; }
function bareTree(s = 1, seed = 1) { const g = new THREE.Group(), wood = '#4a3a30';
  const tr = cylM(0.12 * s, 0.2 * s, 3.2 * s, wood, 0, 1.6 * s, 0, 0.008); g.add(tr);
  for (let i = 0; i < 7; i++) { const a = hash(seed, i) * PI * 2, y = (1.6 + 1.4 * hash(seed, i + 7)) * s, L = (0.9 + 0.8 * hash(seed, i + 14)) * s; const b = cylM(0.025 * s, 0.07 * s, L, wood, Math.sin(a) * L * 0.35, y + L * 0.3, Math.cos(a) * L * 0.35, 0.005); b.rotation.set(Math.cos(a) * 0.8, 0, -Math.sin(a) * 0.8); g.add(b);
    const sn = ball(0.09 * s, '#f4f6fa', Math.sin(a) * L * 0.5, y + L * 0.45, Math.cos(a) * L * 0.5, 0); sn.scale.set(1.6, 0.4, 1.6); g.add(sn); }
  return g; }
// a two-storey clapboard house of the suburbs: gabled roof with snow, shutters, a porch with columns, a wreath, lit windows,
// strings of Christmas bulbs along the eaves (a generic house, not the film's)
function colonial(col, trim, shut, seed, lit = 0.7) { const g = new THREE.Group(), Wd = 11, D = 7, H = 6.2;
  const sid = tex(512, 512, (c, W, Hh) => { c.fillStyle = col; c.fillRect(0, 0, W, Hh); c.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < Hh; y += 22) c.fillRect(0, y, W, 3); }); sid.wrapS = sid.wrapT = THREE.RepeatWrapping; sid.repeat.set(3, 2);
  const m = toonMat('#ffffff', { map: sid }); const bx = outline(mesh(new THREE.BoxGeometry(Wd, H, D), m), 0.02); bx.position.y = H / 2; g.add(bx);
  const roof = new THREE.Shape(); roof.moveTo(-Wd / 2 - 0.5, 0); roof.lineTo(0, 2.9); roof.lineTo(Wd / 2 + 0.5, 0); roof.lineTo(-Wd / 2 - 0.5, 0);
  const rg = new THREE.ExtrudeGeometry(roof, { depth: D + 0.8, bevelEnabled: false }); rg.translate(0, 0, -(D + 0.8) / 2); const rm = outline(mesh(rg, toonMat('#3a3a42')), 0.02); rm.position.y = H; g.add(rm);
  for (const s of [-1, 1]) { const sn = box(Wd / 2 + 0.5, 0.18, D + 0.9, '#f6f8fc', s * (Wd / 4 + 0.1), H + 1.5, 0, 0.006); sn.rotation.z = -s * 0.54; g.add(sn); }
  g.add(box(0.9, 2.4, 0.9, '#8a4a3a', 3.2, H + 1.6, -1.2, 0.01)); g.add(box(1.0, 0.16, 1.0, '#f6f8fc', 3.2, H + 2.85, -1.2, 0));
  const win = (x, y, on) => { g.add(box(1.25, 1.65, 0.1, trim, x, y, D / 2 + 0.03, 0.006)); g.add(plane(1.05, 1.45, on ? K.emissive('#ffd890', 1.6) : toonMat('#2a3446'), x, y, D / 2 + 0.09));
    g.add(box(0.05, 1.45, 0.04, trim, x, y, D / 2 + 0.11, 0)); g.add(box(1.05, 0.05, 0.04, trim, x, y, D / 2 + 0.11, 0)); for (const s of [-1, 1]) g.add(box(0.45, 1.65, 0.06, shut, x + s * 0.88, y, D / 2 + 0.05, 0.004)); };
  for (const x of [-3.8, -1.6, 1.6, 3.8]) win(x, 4.5, hash(seed, x + 9) < lit); for (const x of [-3.8, -1.9, 1.9, 3.8]) win(x, 1.9, hash(seed, x + 3) < lit + 0.2);
  g.add(box(1.4, 2.4, 0.12, trim, 0, 1.2, D / 2 + 0.04, 0.006)); g.add(box(1.1, 2.2, 0.1, '#3a2a2a', 0, 1.1, D / 2 + 0.08, 0.006));
  const wr = mesh(new THREE.TorusGeometry(0.26, 0.09, 8, 18), toonMat('#2e6a3a')); wr.position.set(0, 1.7, D / 2 + 0.18); g.add(wr); g.add(box(0.14, 0.12, 0.04, '#c8322a', 0, 1.42, D / 2 + 0.24, 0));
  g.add(box(3.6, 0.3, 1.8, '#d8d8d4', 0, 0.15, D / 2 + 0.9, 0.006)); g.add(box(3.8, 0.16, 2.0, trim, 0, 3.0, D / 2 + 0.95, 0.006)); g.add(box(3.9, 0.12, 2.1, '#f6f8fc', 0, 3.14, D / 2 + 0.95, 0));
  for (const x of [-1.6, 1.6]) g.add(cylM(0.1, 0.12, 2.7, trim, x, 1.65, D / 2 + 1.7, 0.004));
  const cols = ['#ff4a4a', '#ffd43b', '#4a9aff', '#5aff7a'];
  for (let i = 0; i <= 36; i++) { const u = i / 36, x = -Wd / 2 + u * Wd; const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), glowMat(cols[i % 4]), { cast: false }); b.position.set(x, H - 0.1 - 0.12 * Math.sin(u * PI * 9) ** 2, D / 2 + 0.25); g.add(b); }
  for (let i = 0; i <= 14; i++) { const u = i / 14; const b = mesh(new THREE.SphereGeometry(0.06, 8, 6), glowMat(cols[(i + 1) % 4]), { cast: false }); b.position.set(-1.9 + u * 3.8, 2.95 - 0.1 * Math.sin(u * PI * 4) ** 2, D / 2 + 1.98); g.add(b); }
  return g; }
function consoleDesk() { const g = new THREE.Group(); g.add(box(2.6, 0.72, 0.9, '#2a2a30', 0, 0.36, 0, 0.01)); const top = box(2.6, 0.08, 0.95, '#3a3a44', 0, 0.78, 0.02, 0.006); top.rotation.x = 0.16; g.add(top);
  for (let i = 0; i < 24; i++) { const x = -1.15 + i * 0.1; g.add(box(0.018, 0.012, 0.3, '#141418', x, 0.83, 0.08, 0)); g.add(box(0.05, 0.03, 0.03, '#e8e8ec', x, 0.845, 0.02 + 0.2 * hash(i, 3), 0));
    for (let k = 0; k < 3; k++) g.add(cylM(0.014, 0.014, 0.02, ['#e83a2a', '#3a8ae8', '#e8c83a'][k], x, 0.82 + 0.035 * k, -0.18 - k * 0.07, 0)); }
  for (let i = 0; i < 2; i++) { const m = rbox(0.62, 0.42, 0.08, 0.03, '#1a1a20', -0.55 + i * 1.1, 1.18, -0.32, 0.006); g.add(m); }
  return g; }
function speaker() { const g = new THREE.Group(); g.add(cylM(0.03, 0.03, 1.0, '#2a2a30', 0, 0.5, 0, 0.004)); g.add(box(0.36, 0.55, 0.32, '#1e1e24', 0, 1.25, 0, 0.008));
  for (const [y, r] of [[1.36, 0.11], [1.12, 0.05]]) { const c = mesh(new THREE.CircleGeometry(r, 18), toonMat('#3a3a44'), { cast: false }); c.position.set(0, y, 0.162); g.add(c); } return g; }
function easel(texD) { const g = new THREE.Group(); for (const s of [-1, 1]) { const l = box(0.05, 2.2, 0.05, '#6a4a2e', s * 0.55, 1.05, 0, 0.004); l.rotation.z = s * 0.08; g.add(l); } { const l = box(0.05, 2.0, 0.05, '#6a4a2e', 0, 0.95, -0.45, 0.004); l.rotation.x = -0.25; g.add(l); }
  g.add(box(1.5, 0.06, 0.12, '#6a4a2e', 0, 0.55, 0.04, 0.004)); g.add(box(1.4, 1.6, 0.04, '#f4f2ea', 0, 1.4, 0.04, 0.006)); g.add(plane(1.3, 1.5, toonMat('#ffffff', { map: texD }), 0, 1.4, 0.065)); return g; }
function pedestal() { const g = new THREE.Group(); g.add(box(1.0, 0.9, 1.0, '#e8e4dc', 0, 0.45, 0, 0.01)); g.add(box(1.1, 0.08, 1.1, '#d0ccc4', 0, 0.94, 0, 0.006)); g.add(cylM(0.42, 0.42, 0.06, '#3a3a40', 0, 1.01, 0, 0.004)); return g; }
function bust(col, s = 1, seed = 1) { const g = new THREE.Group(); g.add(cylM(0.12 * s, 0.16 * s, 0.9 * s, '#5a4a3a', 0, 0.45 * s, 0, 0.004)); const h = ball(0.22 * s, col, 0, 1.12 * s, 0, 0.008); h.scale.set(1, 1.15, 1); g.add(h);
  g.add(ball(0.05 * s, col, 0, 1.1 * s, 0.21 * s, 0.003)); const sh = ball(0.28 * s, col, 0, 0.88 * s, 0, 0.008); sh.scale.set(1.3, 0.5, 0.8); g.add(sh); return g; }
function stamp() { const g = new THREE.Group(); g.add(cylM(0.035, 0.04, 0.1, '#6a3a22', 0, 0.09, 0, 0.003)); g.add(ball(0.045, '#6a3a22', 0, 0.16, 0, 0.003)); g.add(box(0.1, 0.03, 0.07, '#c8322a', 0, 0.02, 0, 0.003)); return g; }
function chisel() { const g = new THREE.Group(); g.add(cylM(0.014, 0.016, 0.11, '#8a5a32', 0, 0.05, 0, 0.002)); g.add(box(0.012, 0.09, 0.02, '#b8bcc4', 0, -0.04, 0, 0.002)); return g; }
function mallet() { const g = new THREE.Group(); g.add(cylM(0.012, 0.012, 0.24, '#8a5a32', 0, 0, 0, 0.002)); const h = cylM(0.045, 0.045, 0.12, '#a87a4a', 0, 0.13, 0, 0.003); h.rotation.z = PI / 2; g.add(h); return g; }
function notebook() { const g = new THREE.Group(); g.add(box(0.14, 0.2, 0.015, '#f4f0e4', 0, 0, 0, 0.002)); g.add(box(0.145, 0.205, 0.006, '#c8322a', 0, 0, -0.01, 0)); return g; }
function clipboard(t) { const g = new THREE.Group(); g.add(box(0.26, 0.36, 0.012, '#8a5a32', 0, 0, 0, 0.003)); g.add(plane(0.23, 0.31, toonMat('#ffffff', { map: t }), 0, -0.01, 0.008)); g.add(box(0.1, 0.03, 0.02, '#b8bcc4', 0, 0.17, 0.01, 0.002)); return g; }
function micBoom() { const g = new THREE.Group(); const pole = cylM(0.014, 0.014, 2.6, '#2a2a30', 0, 0, 0, 0.003); pole.rotation.z = PI / 2; g.add(pole); const m = cylM(0.06, 0.06, 0.32, '#5a5a62', 1.36, -0.06, 0, 0.004); m.rotation.z = PI / 2; g.add(m);
  const fur = ball(0.075, '#8a8a90', 1.36, -0.06, 0, 0.004); fur.scale.set(2.4, 1, 1); g.add(fur); return g; }
function camTripod() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.1, l = cylM(0.015, 0.012, 1.3, '#2a2a30', Math.sin(a) * 0.22, 0.62, Math.cos(a) * 0.22, 0.003); l.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); g.add(l); }
  g.add(rbox(0.16, 0.14, 0.26, 0.02, '#1a1a1e', 0, 1.36, 0, 0.004)); const ln = cylM(0.04, 0.035, 0.1, '#111', 0, 1.36, 0.17, 0.003); ln.rotation.x = PI / 2; g.add(ln); return g; }
function ledPanel() { const g = new THREE.Group(); g.add(cylM(0.015, 0.015, 1.7, '#2a2a30', 0, 0.85, 0, 0.003)); g.add(box(0.5, 0.36, 0.05, '#2a2a30', 0, 1.8, 0, 0.004)); g.add(plane(0.44, 0.3, K.emissive('#fff4e0', 2.4), 0, 1.8, 0.03)); return g; }
// the video village: a monitor on a rolling cart showing the shot on the stairs
function monitorCart() { const g = new THREE.Group(); g.add(box(0.7, 0.05, 0.5, '#3a3a40', 0, 0.8, 0, 0.004)); g.add(box(0.7, 0.05, 0.5, '#3a3a40', 0, 0.25, 0, 0.004));
  for (const x of [-1, 1]) for (const z of [-1, 1]) { g.add(box(0.03, 0.8, 0.03, '#5a5a62', x * 0.32, 0.45, z * 0.22, 0)); g.add(ball(0.04, '#1a1a1a', x * 0.32, 0.04, z * 0.22, 0)); }
  g.add(rbox(0.56, 0.44, 0.44, 0.04, '#2a2a30', 0, 1.06, -0.02, 0.008)); const sc = plane(0.46, 0.34, glowMat('#ffffff', { map: tex(256, 192, villageDraw) }), 0, 1.07, 0.205); g.add(sc);
  g.add(box(0.3, 0.2, 0.25, '#2a2a30', 0, 0.33, 0, 0.004)); g.userData.screen = sc; return g; }
// the insert hands: an adult's hand with a scar on the finger, a boy's finger
function handInsert(sleeve, skin) { const g = new THREE.Group(); const sl = cylM(0.075, 0.07, 0.6, sleeve, 0, 0, -0.32, 0.006); sl.rotation.x = PI / 2; g.add(sl);
  const palm = rbox(0.17, 0.06, 0.18, 0.03, skin, 0, 0, 0.02, 0.005); g.add(palm); const th = cylM(0.022, 0.02, 0.09, skin, -0.09, 0, 0.05, 0.003); th.rotation.set(PI / 2, 0, 0.6); g.add(th);
  const fingers = []; for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(-0.055 + i * 0.037, 0, 0.11); g.add(f); const m = cylM(0.017, 0.016, i === 0 ? 0.13 : 0.11, skin, 0, 0, (i === 0 ? 0.13 : 0.11) / 2, 0.003); m.rotation.x = PI / 2; f.add(m); f.add(ball(0.017, skin, 0, 0, i === 0 ? 0.13 : 0.11, 0)); fingers.push(f); }
  const scar = box(0.006, 0.004, 0.05, '#c8606a', -0.055, 0.016, 0.18, 0); g.add(scar); for (let i = 0; i < 4; i++) g.add(box(0.026, 0.004, 0.004, '#c8606a', -0.055, 0.016, 0.16 + i * 0.013, 0));
  g.userData = { fingers, scar }; return g; }

// ---------------------------------------------------------------- props (shared with Titanic)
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
function foldTable(w, d = 0.8, h = 0.74, top = '#eeece6') { const g = new THREE.Group(); g.add(box(w, 0.04, d, top, 0, h, 0, 0.008)); g.add(box(w - 0.04, 0.06, 0.02, '#c8c4b8', 0, h - 0.05, d / 2 - 0.02, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(box(0.035, h, 0.035, '#5a5a62', x * (w / 2 - 0.12), h / 2, z * (d / 2 - 0.08), 0.003)); return g; }
// a white box truck from the 1990s, side label
function boxTruck(label, col, sub) { const g = new THREE.Group(); const bt = tex(512, 220, truckDraw(label, col, sub));
  g.add(box(2.4, 2.6, 6.4, '#eceae4', 0, 1.9, -0.8, 0.016)); const side = plane(6.2, 2.4, toonMat('#ffffff', { map: bt }), 1.205, 1.9, -0.8); side.rotation.y = PI / 2; g.add(side);
  const side2 = plane(6.2, 2.4, toonMat('#ffffff', { map: bt }), -1.205, 1.9, -0.8); side2.rotation.y = -PI / 2; g.add(side2);
  g.add(rbox(2.3, 1.7, 1.7, 0.18, col, 0, 1.35, 3.2, 0.014)); g.add(plane(1.9, 0.7, toonMat('#2a3a4a'), 0, 1.75, 4.06)); g.add(box(2.4, 0.35, 0.2, '#3a3a40', 0, 0.55, 4.1, 0.006));
  for (const s of [-1, 1]) { g.add(plane(0.7, 0.5, toonMat('#2a3a4a'), s * 1.155, 1.75, 3.3)); g.children.at(-1).rotation.y = s * PI / 2;
    for (const z of [3.1, -0.4, -2.6]) { const w = cylM(0.45, 0.45, 0.3, '#1a1a1e', s * 1.05, 0.45, z, 0.008); w.rotation.z = PI / 2; g.add(w); g.add(cylM(0.2, 0.2, 0.32, '#8a8a90', s * 1.06, 0.45, z, 0)); g.children.at(-1).rotation.z = PI / 2; } }
  for (const s of [-1, 1]) { const hl = mesh(new THREE.CircleGeometry(0.12, 14), glowMat('#fff4d0'), { cast: false }); hl.position.set(s * 0.8, 0.9, 4.06); g.add(hl); }
  return g; }
// an HMI on a stand: a big lamp head with barn doors, the lens glowing
function hmi() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.1, l = cylM(0.02, 0.02, 1.3, '#3a3a40', Math.sin(a) * 0.32, 0.55, Math.cos(a) * 0.32, 0.003); l.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); g.add(l); }
  g.add(cylM(0.03, 0.03, 1.8, '#3a3a40', 0, 1.6, 0, 0.004)); const head = new THREE.Group(); head.position.y = 2.6; g.add(head); g.userData.head = head;
  const body = cylM(0.32, 0.3, 0.5, '#2a2a30', 0, 0, 0, 0.008); body.rotation.x = PI / 2; head.add(body);
  const lens = mesh(new THREE.CircleGeometry(0.28, 28), K.emissive('#eef4ff', 6), { cast: false }); lens.position.z = 0.26; head.add(lens);
  for (const [x, y, rz] of [[0, 0.36, 0], [0, -0.36, PI], [0.36, 0, -PI / 2], [-0.36, 0, PI / 2]]) { const d = box(0.56, 0.02, 0.3, '#2a2a30', x, y, 0.38, 0.004); d.rotation.z = rz; d.rotation.x = y > 0 ? -0.5 : y < 0 ? 0.5 : 0; head.add(d); }
  return g; }
function lampPost(col = '#ffb050') { const g = new THREE.Group(); g.add(cylM(0.07, 0.09, 5.2, '#3a3a42', 0, 2.6, 0, 0.006)); g.add(box(0.9, 0.06, 0.06, '#3a3a42', 0.4, 5.1, 0, 0.004));
  g.add(rbox(0.5, 0.14, 0.26, 0.05, '#3a3a42', 0.85, 5.04, 0, 0.006)); const b = plane(0.42, 0.2, glowMat(col), 0.85, 4.96, 0); b.rotation.x = PI / 2; g.add(b); return g; }
function walkie() { const g = new THREE.Group(); g.add(rbox(0.06, 0.14, 0.035, 0.01, '#1a1a1e', 0, 0, 0, 0.002)); g.add(cylM(0.006, 0.006, 0.1, '#1a1a1e', 0.018, 0.11, 0, 0)); return g; }
function headset(c) { const g = new THREE.Group(); const band = mesh(new THREE.TorusGeometry(0.45, 0.02, 6, 30, PI), toonMat('#1a1a1e')); band.position.y = 0.02; g.add(band); for (const s of [-1, 1]) { const e = cylM(0.1, 0.1, 0.06, '#1a1a1e', s * 0.45, 0.02, 0, 0.003); e.rotation.z = PI / 2; g.add(e); }
  const mic = cylM(0.008, 0.008, 0.3, '#1a1a1e', -0.38, -0.12, 0.16, 0); mic.rotation.x = 1.1; g.add(mic); c.hatG.add(g); return g; }

export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { gym: V(0, 0, 0), town: V(-3000, 0, 0), post: V(3000, 0, 0), office: V(0, 0, 3000), studio: V(-3000, 0, 3000) };
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const loc = (s, v) => [v.x - O[s].x, v.y - O[s].y, v.z - O[s].z];
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const S = makeCamera(ctx, W3);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, handOf, place, crowd, clap, handsToFace, crossArms, chin, scratchHead, cast, seatY, holdIn, holdBoth, kneel, sitDown } = P;
  const hl = (s, c) => loc(s, headW(c));
  // explicit framings (pos, look in set-local metres)
  const PL = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll, meta: { r: 90, size: 'ws', yaw: Math.atan2(pos[0] - look[0], pos[2] - look[2]), pitch: Math.asin(Math.max(-1, Math.min(1, (pos[1] - look[1]) / Math.max(1e-6, Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]))))), sx: 0.5, sy: 0.5, T: look, d: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]) } });
  // a cam function with an extra roll on top (keeps the shot.js metadata for the QA)
  const rollCam = (base, fn) => { const f = (c) => { const r = base(c); r.roll = (r.roll || 0) + fn(c.t); return r; }; f.meta = base.meta; f.cutTimes = base.cutTimes; return f; };

  // ---------------------------------------------------------------- sky, moon and stars (night sets)
  const sky = K.sky(scene, {});
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { const f = off(); o.position.set(cam.position.x + f[0], cam.position.y + f[1], cam.position.z + f[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const TEX = Object.fromEntries(['star', 'q', 'excl', 'note', 'sweat', 'bulb', 'glow', 'spark', 'smoke', 'impact', 'flash', 'swirl', 'pum', 'zas', 'pop', 'leaf', 'fly', 'heat', 'moth', 'flame', 'check', 'heart'].map((k) => [k, spriteTex(k)]));
  Object.assign(TEX, Object.fromEntries(['skull', 'ear', 'chomp', 'shh', 'ah', 'wave', 'mute', 'zzz', 'tear', 'conf', 'chip', 'breath', 'real'].map((k) => [k, spriteX(k)])));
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


  // ================================================================ the gym of a closed high school, 1990: a maple court with its lines, cream block walls with
  // a maroon dado, high windows (night outside), trusses and round lamps, two hoops, wooden bleachers, a banner and a
  // scoreboard; inside it, the house set: wallpapered flats braced from behind, a staircase with a banister, a landing, a
  // Christmas tree, a rug, a hall table; around it the crew's gear: a film camera on a dolly, two HMIs, the video village,
  // the props table with the terrarium, a rehearsal corner, cables and sandbags
  const gy = G.gym;
  const HEAD0 = [1.3, -5.05];                                  // where your head lies at the foot of the stairs (feet at [1.3, -3.4])
  const TERR = [7.3, 0.78, -3.0], VIL = [4.9, 3.5], REH = [8.6, 6.4], CAMP = [3.7, -2.6];
  let terrG, villageScr, boomG;
  {
    { const ft = K.floorTex('boards', '#d8a868', 6); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(8, 10); gy.add(box(24, 0.1, 30, toonMat('#ffffff', { map: ft }), 0, -0.05, 0, 0)); }
    { const ct = plane(15, 28, toonMat('#ffffff', { map: tex(512, 960, courtDraw), transparent: true, depthWrite: false }), 0, 0.006, 0); ct.rotation.x = -PI / 2; gy.add(ct); }
    const wallM = toonMat('#ddd3bc'), dado = toonMat('#7a1e2a');
    for (const [w, d, x, z] of [[0.3, 30, -12, 0], [0.3, 30, 12, 0], [24, 0.3, 0, -15], [24, 0.3, 0, 15]]) { { const m = mesh(new THREE.BoxGeometry(w, 9, d), wallM); m.position.set(x, 4.5, z); gy.add(outline(m, 0.01)); }
      { const m = mesh(new THREE.BoxGeometry(w + 0.04, 2.0, d + 0.04), dado); m.position.set(x, 1.0, z); gy.add(m); } }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -11 + i * 4.4; gy.add(box(0.12, 1.9, 2.5, '#e8e4dc', s * 11.86, 6.6, z, 0.006)); gy.add(plane(2.2, 1.6, toonMat('#1e2a44'), 0, 0, 0)); const p = gy.children.at(-1); p.position.set(s * 11.79, 6.6, z); p.rotation.y = -s * PI / 2;
      for (const dz of [-0.55, 0.55]) gy.add(box(0.05, 1.6, 0.05, '#e8e4dc', s * 11.78, 6.6, z + dz, 0)); }
    gy.add(box(24, 0.3, 30, '#4a4a52', 0, 9.1, 0, 0));
    for (let i = 0; i < 6; i++) { const z = -12.5 + i * 5; gy.add(box(24, 0.5, 0.18, '#5a5a64', 0, 8.6, z, 0.004)); for (const x of [-6, 0, 6]) { gy.add(cylM(0.45, 0.55, 0.35, '#3a3a42', x, 8.2, z + 2.5, 0.006)); const d = mesh(new THREE.CircleGeometry(0.44, 20), K.emissive('#fff4dc', 2.2), { cast: false }); d.rotation.x = PI / 2; d.position.set(x, 8.02, z + 2.5); gy.add(d); } }
    for (const s of [-1, 1]) { const h = hoop(); h.position.set(0, 0, s * 14.6); h.rotation.y = s < 0 ? 0 : PI; gy.add(h); }
    { const bl = bleachers(20, 6); bl.position.set(-7.4, 0, 0); bl.rotation.y = PI / 2; gy.add(bl); }
    gy.add(plane(6.2, 1.5, toonMat('#ffffff', { map: tex(1024, 248, bannerDraw) }), -6.0, 6.4, -14.84));
    { gy.add(box(3.6, 2.0, 0.3, '#1a1a1e', 6.0, 6.3, -14.7, 0.01)); gy.add(plane(3.3, 1.75, glowMat('#ffffff', { map: tex(512, 272, scoreDraw) }), 6.0, 6.3, -14.54)); }
    { gy.add(box(2.2, 2.6, 0.1, '#5a6a7a', 11.88, 1.3, 8, 0.006)); const ex = plane(0.7, 0.26, glowMat('#ffffff', { map: tex(160, 60, signDraw('EXIT', '#c8322a', '#ffffff')) }), 11.78, 2.9, 8); ex.rotation.y = -PI / 2; gy.add(ex); }

    // ---- the house set
    { const ft = K.floorTex('boards', '#7a5232', 9); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(3, 2); gy.add(box(9.2, 0.04, 6.2, toonMat('#ffffff', { map: ft }), -0.4, 0.02, -3.9, 0)); }
    { const rg = tex(256, 192, (c, W, H) => { c.fillStyle = '#8a2e2e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8c870'; c.lineWidth = 8; c.strokeRect(14, 14, W - 28, H - 28); c.strokeStyle = '#2e5a3a'; c.lineWidth = 6; c.strokeRect(30, 30, W - 60, H - 60);
      c.fillStyle = '#e8c870'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(W / 2 + (i - 2) * 34, H / 2, 8, 0, 7); c.fill(); } }); gy.add(flat(3.2, 2.3, toonMat('#ffffff', { map: rg }), 2.2, 0.045, -2.8)); }
    const paper = tex(256, 256, paperDraw); paper.wrapS = paper.wrapT = THREE.RepeatWrapping;
    const flatWall = (len, x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; gy.add(g);
      g.add(box(len, 3.2, 0.1, '#c8a878', 0, 1.6, -0.05, 0.01)); const tx = paper.clone(); tx.repeat.set(len / 1.1, 3.2 / 1.1); tx.needsUpdate = true;
      g.add(plane(len, 2.15, toonMat('#ffffff', { map: tx }), 0, 2.12, 0.006)); g.add(box(len, 1.04, 0.04, '#ece4d2', 0, 0.52, 0.02, 0.004)); g.add(box(len, 0.06, 0.06, '#c8b898', 0, 1.06, 0.03, 0.002)); g.add(box(len, 0.14, 0.05, '#5a3a22', 0, 0.07, 0.04, 0.002));
      g.add(box(len, 0.12, 0.08, '#ece4d2', 0, 3.14, 0.04, 0.003));
      for (let k = 0; k < Math.floor(len / 1.6); k++) { const bx = -len / 2 + 0.8 + k * 1.6; const br = box(0.08, 3.4, 0.08, '#b89868', bx, 1.55, -1.05, 0.004); br.rotation.x = -0.32; g.add(br); g.add(rbox(0.36, 0.16, 0.24, 0.06, '#8a7a5a', bx, 0.08, -1.55, 0.004)); }
      return g; };
    const back = flatWall(9.2, -0.4, -7.0, 0), left = flatWall(6.0, -5.0, -3.95, PI / 2), right = flatWall(2.4, 4.2, -5.8, -PI / 2);
    for (const [x, y, w, h, sd] of [[2.4, 2.1, 0.8, 0.6, 0], [3.4, 1.9, 0.5, 0.7, 1], [-1.6, 2.6, 0.55, 0.42, 2]]) { back.add(box(w + 0.08, h + 0.08, 0.04, '#6a4a2a', x + 0.4, y, 0.03, 0.004)); back.add(plane(w, h, toonMat('#ffffff', { map: tex(160, 128, pictureDraw(sd)) }), x + 0.4, y, 0.056)); }
    for (const x of [1.0, 4.0]) { back.add(box(0.08, 0.2, 0.06, '#c8a040', x, 2.2, 0.04, 0.002)); const b = mesh(new THREE.SphereGeometry(0.07, 10, 8), K.emissive('#ffd890', 2.0), { cast: false }); b.position.set(x, 2.36, 0.1); back.add(b); }
    { left.add(box(1.1, 2.3, 0.1, '#f2ece0', 1.3, 1.15, 0.04, 0.006)); left.add(box(0.9, 2.1, 0.06, '#7a2e2a', 1.3, 1.05, 0.08, 0.006)); left.add(ball(0.04, '#d8b040', 1.65, 1.05, 0.13, 0.002)); left.add(plane(0.3, 0.4, toonMat('#2a3a5a'), 1.3, 1.75, 0.115)); }
    { left.add(box(0.9, 0.06, 0.4, '#6a4428', -1.2, 0.82, 0.22, 0.004)); for (const x of [-1.55, -0.85]) left.add(box(0.04, 0.8, 0.04, '#5a3a22', x, 0.41, 0.22, 0)); const ph = rbox(0.18, 0.08, 0.14, 0.03, '#c8322a', -1.0, 0.89, 0.22, 0.003); left.add(ph); left.add(cylM(0.08, 0.1, 0.3, '#e8d8b8', -1.4, 1.0, 0.22, 0.004)); }
    { const st = stairsFlight(10, 0.21, 0.3, 1.1, '#6a4428', '#8a5a32'); st.position.set(0.4, 0, -6.35); gy.add(st); gy.add(box(2.4, 2.1, 1.15, '#6a4428', -3.8, 1.05, -6.42, 0.008)); gy.add(box(2.42, 0.04, 1.17, '#8a5a32', -3.8, 2.11, -6.42, 0.003));
      const rise = (x) => (0.4 - x) / 0.3 * 0.21;
      for (let i = 0; i < 10; i++) { const x = 0.25 - i * 0.3, y = 0.21 * (i + 1); gy.add(cylM(0.022, 0.022, 0.86, '#f2ece0', x, y + 0.43, -5.84, 0.003)); }
      const L = Math.hypot(3.0, 2.1); const rail = box(L + 0.2, 0.07, 0.09, '#5a3a22', -1.1, 0.95 + 1.05, -5.84, 0.004); rail.rotation.z = -Math.atan2(2.1, 3.0); gy.add(rail);
      gy.add(box(0.14, 1.15, 0.14, '#5a3a22', 0.42, 0.58, -5.84, 0.006)); gy.add(ball(0.1, '#5a3a22', 0.42, 1.2, -5.84, 0.004));
      for (let i = 0; i < 7; i++) gy.add(cylM(0.022, 0.022, 0.86, '#f2ece0', -2.7 - i * 0.3, 2.1 + 0.43, -5.84, 0.003)); gy.add(box(2.2, 0.07, 0.09, '#5a3a22', -3.8, 3.0, -5.84, 0.004)); void rise; }
    { const xt = xmasTree(2.3); xt.position.set(2.9, 0.02, -5.5); gy.add(xt); gy.userData.tree = xt; }
    { const cr = new THREE.Group(); cr.position.set(-4.4, 0, -1.6); gy.add(cr); cr.add(cylM(0.03, 0.04, 1.8, '#5a3a22', 0, 0.9, 0, 0.003)); for (let i = 0; i < 3; i++) { const c = rbox(0.34, 0.8, 0.16, 0.08, ['#3a4a6a', '#8a3a2a', '#5a5a3a'][i], Math.cos(i * 2.1) * 0.14, 1.3, Math.sin(i * 2.1) * 0.14, 0.004); c.rotation.y = i * 2.1; cr.add(c); } }

    // ---- the crew's gear
    { const cam = filmCamera(); cam.position.set(CAMP[0], 0.3, CAMP[1]); cam.rotation.y = Math.atan2(1.3 - CAMP[0], -4.6 - CAMP[1]); gy.add(cam); gy.add(box(1.0, 0.3, 0.7, '#3a3a40', CAMP[0], 0.15, CAMP[1], 0.006));
      for (const z of [-0.26, 0.26]) { const r = cylM(0.025, 0.025, 4, '#9a9aa2', CAMP[0] + 1.2, 0.04, CAMP[1] + z, 0.003); r.rotation.z = PI / 2; gy.add(r); } }
    gy.add(rbox(1.5, 0.25, 2.5, 0.08, '#2a5aa8', 1.3, 0.125, -4.25, 0.008)); gy.add(box(1.52, 0.03, 2.52, '#1e4a8a', 1.3, 0.02, -4.25, 0));
    for (const [x, z, a] of [[-4.2, 1.6, [0.8, 1.2, -5]], [3.4, 3.2, [1.6, 1.2, -5]]]) { const L = hmi(); L.position.set(x, 0, z); L.rotation.y = Math.atan2(a[0] - x, a[2] - z); L.userData.head.rotation.x = 0.25; gy.add(L); }
    { const mc = monitorCart(); mc.position.set(VIL[0], 0, VIL[1]); mc.rotation.y = PI + 0.5; gy.add(mc); villageScr = mc.userData.screen;
      const ch = directorChair(tex(256, 96, chairDraw('DIRECTOR'))); ch.position.set(VIL[0] + 1.0, 0, VIL[1] + 0.6); ch.rotation.y = PI + 0.3; gy.add(ch); }
    { const tb = foldTable(2.0, 0.8); tb.position.set(TERR[0] - 0.1, 0, TERR[2]); gy.add(tb); terrG = terrarium(tex(256, 100, terrDraw)); terrG.position.set(TERR[0], 0.76, TERR[2]); gy.add(terrG);
      for (const [x, z, c2] of [[6.6, -3.1, '#3a3a40'], [6.7, -2.85, '#c8a040'], [8.0, -3.2, '#2a5a8a']]) gy.add(rbox(0.3, 0.16, 0.22, 0.03, c2, x, 0.86, z, 0.004)); }
    { const tb = foldTable(1.6, 0.8); tb.position.set(REH[0], 0, REH[1]); gy.add(tb); for (const [x, z] of [[-0.5, -0.7], [0.5, -0.7], [-0.5, 0.7], [0.5, 0.7]]) { const ch = new THREE.Group(); ch.position.set(REH[0] + x, 0, REH[1] + z); ch.rotation.y = z > 0 ? PI : 0; gy.add(ch);
        ch.add(box(0.42, 0.04, 0.4, '#5a5a62', 0, 0.45, 0, 0.003)); ch.add(box(0.42, 0.4, 0.03, '#5a5a62', 0, 0.72, -0.2, 0.003)); for (const s of [-1, 1]) for (const r of [-1, 1]) ch.add(box(0.025, 0.45, 0.025, '#3a3a42', s * 0.18, 0.22, r * 0.17, 0)); }
      for (const [x, z, c2] of [[-0.3, 0.1, '#f4f0e4'], [0.4, -0.15, '#f4f0e4']]) gy.add(box(0.22, 0.02, 0.3, c2, REH[0] + x, 0.77, REH[1] + z, 0.002)); gy.add(cylM(0.04, 0.035, 0.1, '#f4f4f0', REH[0] + 0.1, 0.81, REH[1] + 0.2, 0.002)); }
    for (let i = 0; i < 7; i++) { const cb = mesh(new THREE.TorusGeometry(0.26 + 0.06 * hash(i, 2), 0.022, 6, 24), toonMat('#141414')); cb.rotation.x = PI / 2; cb.position.set(-3 + 9 * hash(i, 3), 0.025, 0.5 + 4 * hash(i, 4)); gy.add(cb); }
    for (const [x, z] of [[-2.6, 2.4], [3.2, 2.2], [6.2, 4.6]]) { gy.add(rbox(0.5, 0.26, 0.34, 0.06, '#c8a878', x, 0.13, z, 0.004)); gy.add(rbox(0.5, 0.26, 0.34, 0.06, '#c8a878', x + 0.05, 0.39, z, 0.004)); }
    for (const [x, z] of [[-6.0, -0.8], [9.9, 2.4]]) { const cs = new THREE.Group(); cs.position.set(x, 0, z); gy.add(cs); cs.add(cylM(0.02, 0.02, 2.8, '#c8ccd4', 0, 1.4, 0, 0.003)); const arm = cylM(0.015, 0.015, 1.4, '#c8ccd4', 0.5, 2.7, 0, 0.003); arm.rotation.z = PI / 2.4; cs.add(arm); cs.add(box(0.7, 0.5, 0.02, '#1a1a1a', 1.1, 2.5, 0, 0.004)); for (let k = 0; k < 3; k++) { const l = box(0.03, 0.8, 0.03, '#c8ccd4', Math.sin(k * 2.1) * 0.3, 0.3, Math.cos(k * 2.1) * 0.3, 0); l.rotation.set(Math.cos(k * 2.1) * 0.5, 0, -Math.sin(k * 2.1) * 0.5); cs.add(l); } }
    boomG = micBoom(); gy.add(boomG); boomG.visible = false;
    ptLight(gy, [0.6, 2.6, -2.2], '#ffe2b8', 2.4, 9); ptLight(gy, [6.8, 2.4, -1.2], '#fff0d8', 1.1, 6); ptLight(gy, [7.6, 2.4, 6.0], '#fff0d8', 1.0, 6);
  }

  // ================================================================ a street of the suburbs at dusk, winter 1990: snow on the lawns and the roofs, a road with
  // snowbanks, clapboard houses with Christmas lights, bare trees, street lamps, parked cars with snow on the roof, the
  // film company's trucks, an HMI lighting a front door, a snowman, the green road sign to Chicago; snow falling
  const tw = G.town;
  let snow;
  {
    tw.add(flat(160, 90, '#e4eaf4', 0, 0, -10)); tw.add(flat(160, 7.5, '#3a3c46', 0, 0.01, 2.25)); tw.add(flat(160, 1.5, '#c4c8d2', 0, 0.015, -2.25)); tw.add(flat(160, 1.5, '#c4c8d2', 0, 0.015, 6.75));
    for (let i = 0; i < 60; i++) { const x = -40 + 80 * hash(i, 2), z = hash(i, 9) < 0.5 ? -1.45 : 5.95; const m = ball(0.4 + 0.4 * hash(i, 3), '#f2f5fa', x, 0, z, 0); m.scale.set(2.2, 0.45, 0.8); tw.add(m); }
    for (let i = 0; i < 9; i++) tw.add(box(0.06, 0.012, 1.4, '#e8d870', -32 + i * 8, 0.018, 2.25, 0));
    const houses = [[0, -13, 0, '#efe6cc', '#f8f6f0', '#2e4a3a', 3, 0.8], [-14.5, -13.5, 0, '#a8bcd0', '#f4f4f0', '#3a3a4a', 5, 0.6], [14.5, -13.2, 0, '#d8c4a4', '#f4f2ea', '#6a2a2a', 7, 0.5],
      [-7.5, 18.5, PI, '#c8b8d0', '#f4f4f0', '#3a3a5a', 9, 0.6], [8, 18.8, PI, '#b8c8b0', '#f4f4f0', '#4a3a2a', 11, 0.7]];
    for (const [x, z, ry, c1, c2, c3, sd, lit] of houses) { const h = colonial(c1, c2, c3, sd, lit); h.position.set(x, 0, z); h.rotation.y = ry; tw.add(h); }
    for (const [x, z, s, sd] of [[-5.2, -4.0, 1.1, 2], [6.0, -4.2, 1.2, 5], [16, -4.0, 1.0, 7], [-16, -4.1, 1.15, 9], [-3, 8.6, 1.1, 11], [12, 8.4, 1.0, 13]]) { const tr = bareTree(s, sd); tr.position.set(x, 0, z); tw.add(tr); }
    for (const x of [-9.5, 9.5]) { const lp = lampPost('#ffd8a0'); lp.position.set(x, 0, -2.6); lp.rotation.y = -PI / 2; tw.add(lp); }
    for (const [x, p, yaw] of [[-11, '#5a6a8a', PI / 2], [4.2, '#8a3a2a', -PI / 2], [-21, '#d8d0b8', PI / 2]]) { const car = makeCar({ paint: p }); car.position.set(x, 0, 0.4); car.rotation.y = yaw; tw.add(car); const sn = box(1.6, 0.14, 2.0, '#f4f6fa', x, 1.78, 0.4, 0); sn.rotation.y = yaw; tw.add(sn); const sh = box(1.4, 0.1, 1.0, '#f4f6fa', x, 1.0, 0.4, 0); sh.rotation.y = yaw; sh.position.x += (yaw > 0 ? 1 : -1) * 1.9; tw.add(sh); }
    { const tk = boxTruck('PRODUCCIÓN', '#2a4a8a', 'CÁMARAS · LUCES · SONIDO'); tk.position.set(14, 0, 4.4); tk.rotation.y = -PI / 2; tw.add(tk); }
    { const L = hmi(); L.position.set(-3.6, 0, -6.0); L.rotation.y = Math.atan2(0 - -3.6, -9.4 - -6.0); L.userData.head.rotation.x = 0.1; tw.add(L); }
    { const sg = new THREE.Group(); sg.position.set(-2.8, 0, -2.4); tw.add(sg); sg.add(cylM(0.05, 0.05, 2.9, '#8a8a92', -0.75, 1.45, 0, 0.004)); sg.add(cylM(0.05, 0.05, 2.9, '#8a8a92', 0.75, 1.45, 0, 0.004));
      sg.add(box(2.0, 0.95, 0.06, '#1e6a3e', 0, 2.55, 0, 0.008)); sg.add(plane(1.92, 0.88, toonMat('#ffffff', { map: tex(512, 236, roadSign) }), 0, 2.55, 0.035)); sg.add(box(2.0, 0.08, 0.1, '#f4f6fa', 0, 3.06, 0, 0)); }
    { const sm = new THREE.Group(); sm.position.set(-10.5, 0, -6.5); tw.add(sm); sm.add(ball(0.55, '#f6f8fc', 0, 0.5, 0, 0.01)); sm.add(ball(0.4, '#f6f8fc', 0, 1.25, 0, 0.01)); sm.add(ball(0.28, '#f6f8fc', 0, 1.82, 0, 0.008));
      const nose = mesh(new THREE.ConeGeometry(0.05, 0.22, 8), toonMat('#e8782a')); nose.rotation.x = PI / 2; nose.position.set(0, 1.82, 0.36); sm.add(nose); for (const s of [-1, 1]) sm.add(ball(0.035, '#111', s * 0.1, 1.92, 0.24, 0));
      sm.add(box(0.7, 0.1, 0.12, '#c8322a', 0, 1.55, 0.02, 0.003)); const arm = cylM(0.02, 0.02, 0.7, '#5a3a22', 0.6, 1.4, 0, 0.002); arm.rotation.z = 1.0; sm.add(arm); }
    for (let i = 0; i < 10; i++) { const x = -18 + i * 1.8; if (Math.abs(x) < 1.2) continue; tw.add(box(0.06, 0.7, 0.06, '#f4f4f0', x, 0.35, -3.2, 0.002)); } tw.add(box(36, 0.06, 0.05, '#f4f4f0', 0, 0.55, -3.2, 0.002));
    { const mb = new THREE.Group(); mb.position.set(1.6, 0, -2.9); tw.add(mb); mb.add(cylM(0.04, 0.04, 1.1, '#5a3a22', 0, 0.55, 0, 0.003)); mb.add(rbox(0.22, 0.24, 0.46, 0.08, '#2a2a30', 0, 1.18, 0, 0.004)); mb.add(box(0.24, 0.06, 0.48, '#f4f6fa', 0, 1.33, 0, 0)); }
    const n = 1400, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = -16 + hash(i, 1) * 32; pos[i * 3 + 1] = hash(i, 2) * 14; pos[i * 3 + 2] = -10 + hash(i, 3) * 22; }
    snow = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: '#ffffff', size: 0.075, transparent: true, opacity: 0.9, depthWrite: false }));
    snow.userData.base = pos.slice(); snow.frustumCulled = false; tw.add(snow);
    ptLight(tw, [0, 3.2, -5.6], '#ffd8a0', 2.6, 10); ptLight(tw, [-9.5, 4.8, -1.8], '#ffd8a0', 1.6, 9); ptLight(tw, [9.5, 4.8, -1.8], '#ffd8a0', 1.4, 9); ptLight(tw, [-3, 2.4, 0.5], '#c8d8ff', 0.8, 8);
  }

  // ================================================================ the mixing room: dark acoustic walls, the console with faders, two monitors with the
  // timeline, a big screen with the shot, speakers on stands, a desk lamp; a side desk for the insert of the hand
  const ps = G.post;
  const mixD = dyn(640, 400), bigD = dyn(640, 360);
  let postRoom;
  {
    postRoom = K.room({ open: [], w: 6, d: 5, h: 2.8, wall: '#2e3038', floor: 'carpet', floorColor: '#34343c', seed: 21 }); ps.add(postRoom.group);
    for (let i = 0; i < 12; i++) { const s = i < 6 ? -1 : 1, k = i % 6; const p = box(0.06, 0.62, 0.62, ['#3a4a6a', '#4a3a5a', '#2e4a4a'][i % 3], s * 2.94, 1.0 + (k % 2) * 0.72, -1.9 + Math.floor(k / 2) * 1.3, 0.004); ps.add(p); }
    const cd = consoleDesk(); cd.position.set(0, 0, -1.05); ps.add(cd);
    for (let i = 0; i < 2; i++) ps.add(plane(0.56, 0.36, glowMat('#ffffff', { map: mixD.tex }), -0.55 + i * 1.1, 1.18, -1.32));
    ps.add(box(2.8, 1.6, 0.08, '#141418', 0, 1.7, -2.44, 0.01)); ps.add(plane(2.64, 1.46, glowMat('#ffffff', { map: bigD.tex }), 0, 1.7, -2.39));
    for (const s of [-1, 1]) { const sp = speaker(); sp.position.set(s * 1.75, 0, -1.7); sp.rotation.y = -s * 0.35; ps.add(sp); }
    { const ch = new THREE.Group(); ch.position.set(0, 0, 0.15); ps.add(ch); ch.add(cylM(0.04, 0.04, 0.45, '#2a2a30', 0, 0.23, 0, 0.003)); ch.add(rbox(0.5, 0.1, 0.48, 0.04, '#1a1a20', 0, 0.48, 0, 0.004)); ch.add(rbox(0.48, 0.55, 0.08, 0.04, '#1a1a20', 0, 0.8, 0.26, 0.004)); }
    K.lamp(ps, { kind: 'desk', x: 1.15, y: 0.82, z: -1.0, light: { intensity: 0.6, distance: 4 } });
    { const tb = foldTable(1.1, 0.6, 0.74, '#6a5040'); tb.position.set(2.1, 0, 1.2); ps.add(tb); ps.add(rbox(0.08, 0.16, 0.012, 0.01, '#1a1a1e', 2.3, 0.77, 1.1, 0.002)); ps.add(cylM(0.04, 0.035, 0.1, '#c8322a', 1.8, 0.81, 1.35, 0.002)); }
    ptLight(ps, [0, 1.7, -1.6], '#6a9aff', 1.6, 6); ptLight(ps, [0.6, 2.4, 0.8], '#ffd8b0', 0.5, 6);
  }

  // ================================================================ the studio office, 1990: a big desk with a phone, a leather chair, the easel with the
  // chart, the wall calendar of weekends, framed posters, a plant, a bookshelf, a window over the city by day
  const of = G.office;
  const chartD = dyn(640, 740), weeksD = dyn(640, 480);
  let offRoom;
  {
    offRoom = K.room({ open: [], w: 6.5, d: 5.5, h: 3.1, wall: 'plaster', wallColor: '#d8cdb8', floor: 'carpet', floorColor: '#5a4a46', seed: 23, window: { wall: 'back', x: -1.6, y: 1.7, w: 2.0, h: 1.6, view: 'day', light: 1.0 } }); of.add(offRoom.group);
    of.add(rbox(2.2, 0.08, 1.0, 0.03, '#5a3422', 0.4, 0.78, -1.4, 0.008)); of.add(box(2.1, 0.74, 0.9, '#4a2c1c', 0.4, 0.38, -1.4, 0.008));
    of.add(rbox(0.26, 0.1, 0.2, 0.03, '#1a1a1e', 1.2, 0.87, -1.3, 0.003)); K.clutter(of, { x0: -0.5, z0: -1.75, x1: 0.6, z1: -1.2, y: 0.82 }, ['papers', 'pencils', 'mug'], { seed: 4 });
    { const ch = new THREE.Group(); ch.position.set(0.4, 0, -2.2); of.add(ch); ch.add(rbox(0.7, 0.16, 0.62, 0.06, '#2a1a14', 0, 0.5, 0, 0.004)); ch.add(rbox(0.7, 0.9, 0.16, 0.08, '#2a1a14', 0, 1.0, -0.26, 0.004)); ch.add(cylM(0.04, 0.04, 0.4, '#3a3a40', 0, 0.22, 0, 0.003)); }
    { const ea = easel(chartD.tex); ea.position.set(2.0, 0, -1.2); ea.rotation.y = -0.55; of.add(ea); }
    { const cg = new THREE.Group(); cg.position.set(-3.2, 0, 0.2); cg.rotation.y = PI / 2; of.add(cg); cg.add(box(1.8, 1.4, 0.04, '#f4f0e4', 0, 1.72, 0.0, 0.006)); cg.add(plane(1.72, 1.3, toonMat('#ffffff', { map: weeksD.tex }), 0, 1.72, 0.025)); }
    for (const [x, sd, t] of [[1.3, 0, 'ESTRENOS'], [2.5, 1, 'TAQUILLA']]) { of.add(box(0.74, 1.0, 0.04, '#1a1a1e', x, 1.9, -2.72, 0.004)); of.add(plane(0.66, 0.92, toonMat('#ffffff', { map: tex(240, 336, posterDraw2(sd, t)) }), x, 1.9, -2.69)); }
    { const pl = new THREE.Group(); pl.position.set(2.8, 0, 1.6); of.add(pl); pl.add(cylM(0.2, 0.16, 0.4, '#8a5a3a', 0, 0.2, 0, 0.004)); for (let i = 0; i < 6; i++) { const l = mesh(new THREE.ConeGeometry(0.14, 0.9, 6), toonMat('#3a7a3a')); l.position.set(Math.cos(i) * 0.12, 0.8, Math.sin(i) * 0.12); l.rotation.set(Math.cos(i) * 0.5, 0, -Math.sin(i) * 0.5); pl.add(l); } }
    { const bs = new THREE.Group(); bs.position.set(3.15, 0, -0.6); bs.rotation.y = -PI / 2; of.add(bs); bs.add(box(1.6, 2.2, 0.36, '#5a3a22', 0, 1.1, 0, 0.008)); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) bs.add(box(0.1, 0.32, 0.24, ['#8a2a2a', '#2a4a6a', '#c8a040', '#3a5a3a'][(i + r) % 4], -0.66 + i * 0.16, 0.35 + r * 0.52, 0.04, 0.002)); }
    K.lamp(of, { kind: 'floor', x: -2.6, y: 0, z: -2.2, light: { intensity: 0.5, distance: 5 } });
  }

  // ================================================================ today: the sculptor's workshop: brick walls, a big window, shelves of clay heads, a
  // workbench with tools, sacks of plaster, a turntable pedestal with the bronze, a clay bust on a stand; the interview
  // camera and a light panel
  const sc = G.studio;
  const STAT = [-1.1, -1.7], BUST = [1.5, -0.7];
  let studRoom;
  {
    studRoom = K.room({ open: [], w: 7.5, d: 6.5, h: 3.6, wall: 'brick', wallColor: '#a8684e', floor: 'concrete', floorColor: '#8a8680', seed: 27, window: { wall: 'left', x: -0.6, y: 1.9, w: 2.4, h: 2.0, view: 'day', light: 1.6 } }); sc.add(studRoom.group);
    { const pd = pedestal(); pd.position.set(STAT[0], 0, STAT[1]); sc.add(pd); }
    { const st = new THREE.Group(); st.position.set(BUST[0], 0, BUST[1]); sc.add(st); for (let i = 0; i < 3; i++) { const l = cylM(0.025, 0.025, 1.0, '#5a4a3a', Math.sin(i * 2.1) * 0.2, 0.48, Math.cos(i * 2.1) * 0.2, 0.003); l.rotation.set(Math.cos(i * 2.1) * 0.2, 0, -Math.sin(i * 2.1) * 0.2); st.add(l); }
      st.add(cylM(0.22, 0.22, 0.05, '#6a5a4a', 0, 0.98, 0, 0.003)); const b = bust('#b8a48a', 0.6, 3); b.position.y = 1.0; st.add(b); }
    { const wb = new THREE.Group(); wb.position.set(2.6, 0, -2.6); sc.add(wb); wb.add(box(2.2, 0.1, 0.9, '#8a6a48', 0, 0.9, 0, 0.006)); for (const x of [-1, 1]) for (const z of [-1, 1]) wb.add(box(0.08, 0.9, 0.08, '#6a4a30', x * 1.0, 0.45, z * 0.38, 0.003));
      wb.add(box(2.0, 1.2, 0.04, '#c8a878', 0, 1.8, -0.44, 0.004)); for (let i = 0; i < 9; i++) { const tl = box(0.04, 0.3 + 0.2 * hash(i, 2), 0.03, ['#5a5a62', '#8a5a32', '#b8bcc4'][i % 3], -0.85 + i * 0.21, 1.85, -0.4, 0.002); wb.add(tl); }
      for (let i = 0; i < 3; i++) { const b = bust(['#b8a48a', '#c8b89a', '#a89070'][i], 0.32, i); b.position.set(-0.7 + i * 0.6, 0.95, 0.05); wb.add(b); } }
    { const sh = new THREE.Group(); sh.position.set(-3.6, 0, 1.4); sh.rotation.y = PI / 2; sc.add(sh); sh.add(box(2.0, 0.05, 0.4, '#6a4a30', 0, 1.2, 0, 0.004)); sh.add(box(2.0, 0.05, 0.4, '#6a4a30', 0, 1.9, 0, 0.004));
      for (let i = 0; i < 6; i++) { const b = bust(['#b8a48a', '#c8b89a', '#8a6a4a'][i % 3], 0.22, i + 4); b.position.set(-0.75 + (i % 3) * 0.75, i < 3 ? 1.22 : 1.92, 0); sh.add(b); } }
    for (const [x, z] of [[3.2, 1.6], [2.8, 2.2]]) { const sk = rbox(0.6, 0.3, 0.4, 0.12, '#e8e0cc', x, 0.15, z, 0.004); sk.rotation.y = hash(x, 2); sc.add(sk); }
    { const bk = cylM(0.18, 0.15, 0.36, '#3a5a8a', 2.0, 0.18, 0.6, 0.004); sc.add(bk); }
    { const tp = camTripod(); tp.position.set(1.9, 0, 2.0); tp.rotation.y = Math.atan2(0.1 - 1.9, 0.3 - 2.0); sc.add(tp); const lp = ledPanel(); lp.position.set(-1.2, 0, 1.8); lp.rotation.y = Math.atan2(0.1 + 1.2, 0.3 - 1.8); sc.add(lp); }
    ptLight(sc, [-0.8, 2.6, 0.6], '#fff0dc', 1.4, 7); ptLight(sc, [1.6, 2.8, -1.2], '#ffe0b8', 0.8, 6);
  }

  // ---------------------------------------------------------------- cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const you = mk(PAL.you, 3, 1.1), youW = mk(PAL.youW, 3, 1.1), youOld = mk(PAL.youOld, 3, 1.04), partner = mk(PAL.partner, 5, 0.86), kid = mk(PAL.kid, 7, 0.64),
    director = mk(PAL.director, 9), wrangler = mk(PAL.wrangler, 11), propsM = mk(PAL.props, 13), sound = mk(PAL.sound, 15), exec = mk(PAL.exec, 17, 1.02), aide = mk(PAL.aide, 19, 0.96),
    reporter = mk(PAL.reporter, 21, 0.95), statue = mk(PAL.statue, 23, 1.08);
  const crew = CREW.map((p, i) => mk(p, 31 + i * 2, 0.97 + 0.05 * hash(i, 3)));
  cast({ you, youW, youOld, partner, kid, director, wrangler, propsM, sound, exec, aide, reporter, statue });
  crew.forEach((c, i) => cast({ ['crew' + i]: c }));
  const everyone = [you, youW, youOld, partner, kid, director, wrangler, propsM, sound, exec, aide, reporter, statue, ...crew];

  // ---------------------------------------------------------------- props that move
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const spider = prop(tarantula('real')), rubberP = prop(tarantula('rubber'), 0.75), handY = prop(handInsert('#6a6a42', WSK)), handW = prop(handInsert('#c8b080', '#c89a5a')), spider2 = prop(tarantula('real'), 0.55), bronzeSp = prop(tarantula('bronze'), 1.1);
  const sheetP = prop(clipboard(tex(256, 340, sheetDraw))), slateP = prop(clapper(tex(320, 240, clapDraw('SOLO EN CASA', 'ESC. 112', 'TOMA 1'))));
  const megaP = prop((() => { const g = new THREE.Group(); const c = mesh(new THREE.CylinderGeometry(0.1, 0.035, 0.3, 16, 1, true), toonMat('#e8e4dc', { side: THREE.DoubleSide })); c.rotation.x = -PI / 2; c.position.z = 0.15; g.add(outline(c, 0.004)); g.add(cylM(0.02, 0.02, 0.1, '#2a2a30', 0, -0.06, 0.02, 0.002)); return g; })());
  const stampP = prop(stamp()), chiselP = prop(chisel()), malletP = prop(mallet()), noteP = prop(notebook()), mugP = prop(cylM(0.045, 0.04, 0.11, '#f4f4f0', 0, 0, 0, 0.003));
  const handA = prop(handInsert('#3a4a5a', WSK)), handK = prop(handInsert('#2a8ab8', '#f6dcc4'), 0.8), scriptP = prop(box(0.22, 0.3, 0.02, '#f4f0e4', 0, 0, 0, 0.002)), scriptP2 = prop(box(0.22, 0.3, 0.02, '#f4f0e4', 0, 0, 0, 0.002));
  const glassesP = prop((() => { const g = new THREE.Group(); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.07, 0.01, 6, 18), toonMat('#2a2a2a')); r.position.x = s * 0.09; g.add(r); } g.add(box(0.06, 0.012, 0.01, '#2a2a2a', 0, 0.01, 0, 0)); return g; })());

  // ---------------------------------------------------------------- helpers
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const headTop = (c, up = 0.62) => headW(c).add(V(0, up * c.root.scale.x, 0));
  const fwdOf = (c) => V(Math.sin(c.root.rotation.y), 0, Math.cos(c.root.rotation.y));
  const HR = (c) => 0.42 * c.root.scale.x;                       // the head radius of c
  // put the spider on a surface: at P, its back along the normal n, heading along h (projected on the surface)
  const _m4 = new THREE.Matrix4();
  function onSurf(sp, P0, n, h, s = 1, t = 0, o = {}) { const up = n.clone().normalize(), f = h.clone().addScaledVector(up, -h.dot(up)).normalize(), r = up.clone().cross(f).normalize();
    _m4.makeBasis(r, up, f); sp.visible = true; sp.position.copy(P0); sp.quaternion.setFromRotationMatrix(_m4); sp.scale.setScalar(s * (sp.userData.s0 || 1)); sp.userData.pose(t, o); return sp; }
  // the spider on a head: at the angles (az around the head from its front, el up from the eyes' level), heading up the face (or o.head)
  function onHead(sp, c, az, el, t, o = {}) { const Hc = headW(c), yaw = c.root.rotation.y, R = HR(c);
    const tl = c.root.rotation.x;   // lying: the face looks up
    let n = V(Math.sin(yaw + az) * Math.cos(el), Math.sin(el), Math.cos(yaw + az) * Math.cos(el));
    if (Math.abs(tl) > 0.5) n = V(Math.sin(az) * Math.cos(el), Math.cos(el) * Math.cos(az), -Math.sin(el)).normalize();
    const P0 = Hc.clone().addScaledVector(n, R * (o.sink ?? 0.96)); const hd = o.head || (Math.abs(tl) > 0.5 ? V(0, 0, -1) : V(0, 1, 0));
    return onSurf(sp, P0, n, hd, o.s ?? 1, t, o); }
  // breath in the cold: puffs from the mouth every ~1.6 s
  function breathe(c, t, t0 = 0) { const a = ((t - t0) % 1.7 + 1.7) % 1.7; if (a > 0.9) return; const u = a / 0.9, m = front(c, 0.5 + u * 0.35, 0, -0.18 + u * 0.08);
    spr('breath', m, 0.18 + 0.35 * u, { op: 0.55 * (1 - u) }); }
  // sound waves rings from P towards the camera
  function shout(P0, t, t0, n = 3, col = '#ffffff') { if (t < t0) return; for (let i = 0; i < n; i++) { const u = ((t - t0) * 1.6 + i / n) % 1; spr('wave', P0, 0.3 + 1.1 * u, { op: 0.9 * (1 - u), col, rot: i * 0.6 }); } }
  const tap = (t, t0, every = 0.26) => (t > t0 ? Math.abs(Math.sin((t - t0) / every * PI)) : 0);
  // confetti over P from t0
  function confetti(P0, t, t0, n = 30) { if (t < t0) return; const a = t - t0; for (let i = 0; i < n; i++) { const u = (a * 0.35 + hash(i, 1)) % 1;
    spr('conf', P0.clone().add(V((hash(i, 2) - 0.5) * 3 + Math.sin(a * 2 + i) * 0.2, 1.6 - u * 2.4, (hash(i, 3) - 0.5) * 1.5)), 0.07, { col: ['#ff4a4a', '#ffd43b', '#4a9aff', '#5aff7a', '#ff8ad8'][i % 5], rot: a * 4 + i, op: 1 }); } }
  // lying on your back on the stunt mat (feet at [x, z], head towards -z, the face up)
  const lie = (c, t, set, x, z, y, o = {}) => guy(c, t, set, x, z, { yaw: 0, tilt: -PI / 2 + (o.up || 0), y, expr: o.expr || 'neutral', at: o.at, mouth: o.mouth, headPitch: o.headPitch, headYaw: o.headYaw, headRoll: o.headRoll, react: o.react, pose: o.pose || 'idle', blink: o.blink });
  const YL = 0.47;                                              // the root height of you lying on the mat
  const lieYou = (t, o = {}) => lie(you, t, 'gym', 1.3, -3.4, YL, o);
  // the spider walks from A to B (world) between t0 and t1, on a surface with normal n (default up)
  const walkTo = (sp, A, B, t, t0, t1, o = {}) => { const u = sstep(t0, t1, t), P0 = A.clone().lerp(B, u); const h = B.clone().sub(A); if (h.lengthSq() < 1e-8) h.set(0, 0, 1);
    return onSurf(sp, P0, o.n || V(0, 1, 0), o.h || h, o.s ?? 1, t, { walk: u > 0 && u < 1 ? 1 : (o.idleWalk || 0), ...o }); };

  // ================================================================ shots
  const HY = [1.3, 0.47, -5.1], HS = [5.6, 1.71, -1.5], HWR = [7.0, 1.55, -2.0];
  const YOU_S = [5.6, -1.5], WR_S = [7.0, -2.0], YAW_YW = Math.atan2(WR_S[0] - YOU_S[0], WR_S[1] - YOU_S[1]), YAW_WY = YAW_YW + PI;
  const lidEdge = (a) => W3('gym', TERR[0], 1.2 - 0.42 * Math.sin(a), TERR[2] - 0.21 + 0.42 * Math.cos(a));
  const SUB = TERR[1] + 0.12;                                     // the terrarium floor
  // everyone at work on the gym set (for the wide shots): the director at the monitor, the crew at the lights, the camera,
  // the boom and the props table, the boy on the stairs
  function gymCrew(t, o = {}) {
    if (!o.noDir) guy(director, t, 'gym', VIL[0] - 0.55, VIL[1] - 0.3, { face: [1.3, -4.6], pose: 'think', expr: 'neutral' });
    guy(crew[0], t, 'gym', -3.9, 1.1, { face: [-4.2, 1.6], pose: 'point', react: [t0of(t), 'nod'] });
    guy(crew[1], t, 'gym', null, null, { walk: walkPath(t, [[o.t0 ?? 0, -2.6, 1.9], [(o.t0 ?? 0) + 3, 0.2, 2.2], [(o.t0 ?? 0) + 6, -2.6, 1.9]], { face: [0, 0] }), expr: 'neutral' });
    if (!o.noCam) guy(crew[3], t, 'gym', CAMP[0] + 0.55, CAMP[1] + 0.55, { face: [1.3, -4.6], pose: 'hold' });
    guy(crew[4], t, 'gym', 3.4, -0.4, { face: [1.0, -3.0], pose: 'talk', mouth: 'babble' });
    if (!o.noProps) { guy(wrangler, t, 'gym', TERR[0], TERR[2] - 0.85, { yaw: 0, pose: 'idle', expr: 'happy', at: terrG }); guy(propsM, t, 'gym', TERR[0] + 1.3, TERR[2] + 1.1, { yaw: -0.8, pose: 'talk', mouth: 'babble' }); }
  }
  const t0of = (t) => Math.floor(t / 4) * 4 + 1.3;

  const shots = {
    // ---------------------------------------------------------------- the hook: from your hair, a tarantula walks down onto your face
    hook: { set: 'gym', cap: 0.84,
      cam: S.cams('gym', [S.push(null, PL([1.3, 2.96, -3.84], [1.3, 0.42, -4.92], 50), 0.91)]),
      act(c) { const t = c.t;
        lieYou(t, { expr: [[0, 'neutral'], [0.85, 'shock']], at: spider, mouth: 0.06 });
        const el = lerp(1.3, 0.16, sstep(0.0, 2.6, t)), az = 0.14 * Math.sin(t * 1.3);
        onHead(spider, you, az, el, t, { walk: t < 2.6 ? 1 : 0.15, speed: 2.4, s: 1.05, head: V(0.1 * Math.cos(t * 1.3), 0, 1) });
        if (t > 1.3) spr('sweat', headW(you).add(V(0.45, 0.2, -0.05)), 0.13, { op: pulse(t, 1.3, 2.75) });
        c.focus = spider.position; } },
    hookb: { set: 'gym', cap: 0.86,
      cam: S.cams('gym', [S.push(null, PL([1.62, 1.0, -4.12], [1.3, 1.0, -5.2], 40, -0.08), 0.87)]),
      act(c) { const t = c.t;
        lieYou(t, { expr: 'shock', at: spider, mouth: 0.1 });
        onHead(spider, you, 0.06, 0.16, t, { lift: sstep(2.8, 3.1, t), s: 1.05, head: V(0.2, 0, 1) });
        if (t > 2.95) { const e = spider.userData.eyes.getWorldPosition(V()); spr('spark', e.add(V(0.03, 0.04, 0.02)), 0.08, { add: true, op: pulse(t, 2.95, 3.7), rot: t * 4 }); }
        spr('excl', headW(you).add(V(0.55, 0.45, 0.1)), 0.32 * sstep(2.74, 2.9, t));
        c.focus = spider.position; } },

    // ---------------------------------------------------------------- you, the tall one: you sneak across the set with the short one
    title: { set: 'gym', cap: 0.8,
      cam: S.cams('gym', [S.truck(null, PL([0.6, 0.32, 0.9], [-0.6, 1.45, -3.6], 46), 1.3)]),
      act(c) { const t = c.t;
        const W = walkPath(t, [[3.88, -2.6, -3.4], [5.35, -0.55, -3.4]], { face: [0.9, 1.2] });
        const W2 = walkPath(t, [[3.88, -3.6, -3.1], [5.7, -1.35, -3.05]], { face: [0.9, 1.2] });
        const look = t > 6.35;
        guy(you, t, 'gym', null, null, { walk: W, lean: t < 5.35 ? 0.2 : 0, expr: t < 5.4 ? 'smirk' : look ? 'smirk' : 'happy', at: look ? headW(partner) : 'cam', react: [5.45, 'nod'] });
        if (t > 5.85 && t < 6.9) { const k = pulse(t, 5.85, 6.9, 0.15); for (const s of [-1, 1]) reach(you, s, front(you, 0.36, s * (0.05 + 0.03 * Math.sin(t * 22)), -0.6)); void k; }
        guy(partner, t, 'gym', null, null, { walk: W2, lean: t < 5.7 ? 0.22 : 0, expr: look ? 'neutral' : 'smirk', at: look ? headW(you) : 'cam', headPitch: look ? -0.25 : 0 });
        guy(crew[0], t, 'gym', -4.3, -0.2, { face: [-4.2, 1.6], pose: 'point' });
        c.focus = headW(you); } },

    // ---------------------------------------------------------------- winter 1990, outside Chicago: from the lights on the roofs down to you in the snow
    winter: { set: 'town', cap: 0.84,
      cam: S.path('town', [{ t: 7.24, ...PL([1.2, 6.6, 6.5], [0.2, 5.4, -9.5], 46) }, { t: 8.9, ...PL([-2.6, 3.4, 5.6], [-2.2, 2.6, -4.0], 46) }, { t: 10.88, ...PL([-6.4, 1.6, 5.2], [-3.6, 2.0, -1.75], 50) }]),
      act(c) { const t = c.t; const W = walkPath(t, [[7.24, -9.4, -2.0], [10.88, -4.4, -2.0]]);
        guy(youW, t, 'town', null, null, { walk: W, expr: 'happy', at: t > 9.7 ? W3('town', -2.8, 2.6, -2.4) : null });
        breathe(youW, t, 7.3);
        guy(crew[4], t, 'town', 11.6, 2.4, { face: [14, 4.4], pose: 'talk', mouth: 'babble' }); guy(crew[1], t, 'town', 12.4, 1.7, { face: [11.6, 2.4], pose: 'idle' });
        c.focus = headW(youW); } },
    // the house exists...
    gym: { set: 'town', cap: 0.82,
      cam: S.cams('town', [S.move(PL([5.6, 2.1, 5.2], [0.2, 3.3, -9.5], 46), PL([1.8, 1.7, 0.9], [0.0, 2.9, -9.5], 44), { ease: 'io' })]),
      act(c) { const t = c.t; const W = walkPath(t, [[10.88, 0.9, -1.9], [11.8, 0.5, -3.6], [13.96, 0.15, -7.5]]);
        guy(youW, t, 'town', null, null, { walk: W }); breathe(youW, t, 10.9);
        guy(crew[0], t, 'town', -1.3, -8.6, { face: [0.5, -3], pose: [[10.88, 'idle'], [12.2, 'wave']], expr: 'happy' });
        guy(crew[3], t, 'town', -3.0, -5.2, { face: [-3.6, -6.0], pose: 'point' });
        c.focus = W3('town', 0, 2.6, -9.5); } },
    // ...but inside it's a set built in a school gym: pull back and up from the stairs to the whole gym
    gym2: { set: 'gym', cap: 0.88,
      cam: S.cams('gym', [S.move(PL([-2.6, 1.62, -1.95], [0.3, 1.4, -5.9], 48), PL([3.2, 7.6, 9.8], [-0.6, 1.9, -6.0], 54), { ease: 'io' })]),
      act(c) { const t = c.t;
        guy(kid, t, 'gym', -0.35, -6.35, { yaw: 0.25, sit: 1, y: seatY(kid, 0.63), expr: 'happy', pose: 'talk', mouth: 'babble' });
        guy(you, t, 'gym', 0.9, -5.4, { face: [-0.35, -6.35], expr: 'happy', pose: 'talk', mouth: 'babble', at: headW(kid) });
        guy(director, t, 'gym', 5.0, -3.4, { face: [1.15, -4.7], pose: 'think', expr: 'neutral' });
        guy(crew[3], t, 'gym', CAMP[0] + 0.55, CAMP[1] + 0.55, { face: [1.3, -4.6], pose: 'hold' });
        guy(wrangler, t, 'gym', TERR[0], TERR[2] - 0.85, { yaw: 0, pose: 'idle', expr: 'happy', at: terrG }); guy(propsM, t, 'gym', TERR[0] + 1.3, TERR[2] + 1.1, { yaw: -0.8, pose: 'talk', mouth: 'babble' }); guy(crew[2], t, 'gym', 2.6, -5.7, { face: [1.3, -5.0], pose: 'hold' });
        c.focus = W3('gym', 0.6, 1.4, -5.4); } },

    // ---------------------------------------------------------------- today: the scene everybody fears (the call sheet)
    scene: { set: 'gym', cap: 0.8,
      cam: S.cams('gym', [{ t1: 17.62, ...S.push(null, PL([3.2, 2.15, -1.8], [2.05, 1.0, -1.1], 32), 0.85) }, { cut: true, ...S.push(null, S.cu([2.0, 1.71, -1.6], { yaw: 0.35, pitch: 0.05, fov: 40, sx: 0.5, sy: 0.43 }), 0.9) }]),
      act(c) { const t = c.t;
        guy(you, t, 'gym', 2.0, -1.6, { yaw: 0, expr: t < 17.75 ? 'neutral' : 'shock', headPitch: t < 17.62 ? 0.4 : [[17.62, 0.4], [17.95, -0.05, { dur: 0.3 }], [18.3, 0.12, { dur: 0.15 }], [18.45, 0, { dur: 0.2 }]], mouth: t > 17.95 ? 0.12 : 0 });
        holdBoth(you, sheetP, { f: 0.44, dy: -0.66, rx: 0.75, yaw: PI, w: 0.14 });
        if (t > 17.9) spr('sweat', headW(you).add(V(0.44, 0.32, 0.25)), 0.13, { op: pulse(t, 17.9, 18.68) });
        gymCrew(t, { t0: 16.56 });
        c.focus = t < 17.62 ? sheetP.position : headW(you); } },
    // the boy puts a tarantula on your face: he shows it from the landing; then your view from the mat
    scene2: { set: 'gym', cap: 0.86,
      cam: S.cams('gym', [{ t1: 19.95, ...S.push(null, PL([-2.05, 3.95, -4.55], [-3.35, 2.85, -6.25], 44), 0.9) }, { cut: true, ...S.push(null, PL([1.42, 0.36, -5.3], [1.05, 1.15, -3.9], 56), 0.92) }]),
      act(c) { const t = c.t;
        if (t < 19.95) {
          guy(kid, t, 'gym', -3.4, -6.3, { y: 2.12, yaw: 0.55, expr: 'smirk', at: 'cam', react: [19.75, 'nod'] });
          const q = front(kid, 0.42, 0, -0.32 + 0.25 * sstep(19.5, 19.8, t)); onSurf(spider, q, V(0, 1, 0), V(Math.sin(0.55), 0, Math.cos(0.55)), 0.8, t, { lift: sstep(19.7, 19.9, t) * 0.6 });
          reach(kid, -1, q.clone().add(V(0.08, -0.06, 0))); reach(kid, 1, q.clone().add(V(-0.08, -0.06, 0)));
        } else {
          guy(kid, t, 'gym', 1.08, -3.75, { y: 0.25, yaw: PI, lean: 0.4, headPitch: 0.35, expr: 'smirk', at: 'cam' });
          const A = front(kid, 0.55, 0, -0.5), B = W3('gym', 1.38, 0.5, -5.05), u = sstep(20.1, 21.12, t);
          onSurf(spider, A.clone().lerp(B, u), V(0, 1, 0), V(0, 0, -1), 0.9, t, { walk: 0.5, lift: 0.4 });
          const q = spider.position; reach(kid, -1, q.clone().add(V(0.09, 0.02, 0))); reach(kid, 1, q.clone().add(V(-0.09, 0.02, 0)));
        }
        c.focus = spider.position; } },

    // ---------------------------------------------------------------- the rubber one, the real one
    rubber: { set: 'gym', cap: 0.8,
      cam: S.cams('gym', [S.orbit([8.55, 1.4, -1.92], S.mcu([8.56, 1.5, -1.91], { yaw: -0.85, pitch: 0.02, fov: 44, sx: 0.5, sy: 0.4 }), 0.25, { ease: 'io' })]),
      act(c) { const t = c.t;
        guy(propsM, t, 'gym', 8.6, -1.9, { yaw: -0.8, expr: 'happy', at: rubberP, react: [21.85, 'laugh', { dur: 0.7 }] });
        const q = front(propsM, 0.42, 0.3, -0.62 + 0.06 * Math.sin(t * 9)); place(rubberP, q.clone().add(V(0, -0.1, 0)), -0.8 + 0.25 * Math.sin(t * 6), { rz: 0.35 * Math.sin(t * 7) }); rubberP.userData.pose(t, { flop: 1, twitch: 0 }); reach(propsM, -1, q);
        guy(wrangler, t, 'gym', TERR[0], TERR[2] - 0.85, { yaw: 0, expr: 'bored', at: rubberP, pose: 'idle' }); P.crossArms(wrangler, 1);
        c.focus = rubberP.position; } },
    real: { set: 'gym', cap: 0.8,
      cam: S.cams('gym', [S.move(PL([7.45, 1.95, -0.6], [7.3, 1.0, -3.0], 44), PL([7.38, 1.45, -1.75], [7.28, 0.98, -3.0], 42), { ease: 'io' })]),
      act(c) { const t = c.t, u = sstep(22.6, 23.4, t), lid = terrG.userData.lid; lid.rotation.x = -0.3 * Math.sin(u * PI); lid.position.set(0.95 * u, 0.42 + 0.14 * Math.sin(u * PI), -0.21);
        guy(wrangler, t, 'gym', TERR[0], TERR[2] - 0.85, { yaw: 0, expr: 'happy', at: spider });
        if (t < 23.5) reach(wrangler, 1, W3('gym', TERR[0] + 0.95 * u - 0.2, 1.22 + 0.14 * Math.sin(u * PI), TERR[2] - 0.2));
        guy(propsM, t, 'gym', 8.6, -1.9, { yaw: -0.8, expr: 'happy', at: spider, react: [22.55, 'point', { dur: 0.4 }] });
        { const u = clamp01((t - 22.55) / 0.7); if (u < 1) { const h = handOf(propsM, -1); place(rubberP, h.clone().add(V(0.6 * u, 1.2 * u - 1.6 * u * u + 0.05, 0.8 * u)), t * 9, { rx: t * 7 }); rubberP.userData.pose(t, { flop: 1, twitch: 0 }); } }
        walkTo(spider, W3('gym', 7.12, SUB, -3.08), W3('gym', 7.34, SUB, -2.96), t, 22.7, 23.6, { s: 0.8, lift: sstep(23.8, 24.1, t) * 0.5 });
        c.focus = spider.position; } },
    real2: { set: 'gym', cap: 0.82,
      cam: S.cams('gym', [S.push(null, PL([7.58, 1.06, -2.38], [7.33, 0.97, -2.96], 38), 0.78)]),
      act(c) { const t = c.t; terrG.userData.lid.rotation.x = 0; terrG.userData.lid.position.set(0.95, 0.42, -0.21);
        onSurf(spider, W3('gym', 7.34, SUB, -2.96), V(0, 1, 0), V(0.5, 0, 1), 0.8, t, { lift: sstep(24.7, 24.95, t), twitch: 2 });
        const e = spider.userData.eyes.getWorldPosition(V()); spr('spark', e.add(V(0.01, 0.02, 0.02)), 0.05, { add: true, op: pulse(t, 24.75, 25.4), rot: t * 5 });
        guy(wrangler, t, 'gym', TERR[0], TERR[2] - 0.85, { yaw: 0, expr: 'happy', at: spider });
        c.focus = spider.position; } },

    // ---------------------------------------------------------------- the venom: you ask; no; then the one who dies is me
    venom: { set: 'gym', cap: 0.82,
      cam: S.cams('gym', [S.push(null, PL([6.1, 1.62, 3.5], [6.3, 1.42, -1.75], 50), 0.9)]),
      act(c) { const t = c.t;
        guy(you, t, 'gym', YOU_S[0], YOU_S[1], { yaw: YAW_YW, expr: 'sad', at: headW(wrangler), pose: 'talk', mouth: 'voice', react: [26.3, 'point', { dur: 0.6 }] });
        if (t < 26.25) { const k = sstep(25.5, 25.75, t); P.handsToFace && null; for (const s of [-1, 1]) reach(you, s, front(you, 0.36, s * 0.03, -0.58 + 0.03 * Math.sin(t * 8))); void k; }
        guy(wrangler, t, 'gym', WR_S[0], WR_S[1], { yaw: YAW_WY, expr: 'neutral', at: headW(you), pose: 'idle' });
        gymCrew(t, { t0: 25.48, noProps: true });
        c.focus = headW(you); } },
    venom2: { set: 'gym', cap: 0.82,
      cam: S.cams('gym', [{ t1: 28.55, ...S.handheld(S.mcu(HWR, S.low({ yaw: -1.85, fov: 44, sx: 0.5, sy: 0.42 })), 'calm', 4) }, { cut: true, ...S.push(null, S.aim([6.72, 1.12, -1.82], { d: 1.2, yaw: -0.5, pitch: -0.28, fov: 44, sx: 0.5, sy: 0.43 }), 0.9) }]),
      act(c) { const t = c.t;
        guy(you, t, 'gym', YOU_S[0], YOU_S[1], { yaw: YAW_YW, expr: 'sad', at: headW(wrangler) });
        guy(wrangler, t, 'gym', WR_S[0], WR_S[1], { yaw: YAW_WY, expr: t < 28.6 ? 'neutral' : 'happy', at: t < 28.6 ? headW(you) : spider, react: [27.45, 'shake'], headPitch: t > 28.6 ? 0.3 : 0 });
        const q = front(wrangler, 0.46, -0.05, -0.62); onSurf(spider, q.clone().add(V(0, 0.02, 0)), V(0, 1, 0), fwdOf(wrangler).negate().add(V(0.3, 0, 0)), 0.75, t, { curl: t > 29.1 ? 0.3 * sstep(29.1, 29.5, t) : 0 });
        reach(wrangler, -1, q.clone().add(V(0, -0.03, 0))); reach(wrangler, 1, q.clone().add(V(0.02 * Math.sin(t * 5), 0.1 + 0.03 * Math.sin(t * 5), 0.04)));
        c.focus = t < 28.55 ? headW(wrangler) : spider.position; } },
    venom3: { set: 'gym', cap: 0.8,
      cam: S.cams('gym', [S.push(null, S.cu(HS, { yaw: 1.3, pitch: 0.02, fov: 38, sx: 0.5, sy: 0.43 }), 0.88)]),
      act(c) { const t = c.t;
        guy(you, t, 'gym', YOU_S[0], YOU_S[1], { yaw: YAW_YW, expr: 'bored', at: 'cam', headPitch: [[30.1, 0], [32.4, 0.12, { dur: 0.15 }], [32.6, 0, { dur: 0.2 }]] });
        const sk = sstep(31.6, 31.85, t); if (sk > 0) { const P0 = headTop(you, 0.75).add(V(0.35, 0.2, 0.1)); spr('smoke', P0, 0.55 * sk, { op: 0.85 }); spr('skull', P0, 0.34 * sk * (1 + 0.08 * Math.sin(t * 9))); }
        guy(wrangler, t, 'gym', WR_S[0], WR_S[1], { yaw: YAW_WY, expr: 'happy', at: spider });
        const q = front(wrangler, 0.46, -0.05, -0.62); onSurf(spider, q.clone().add(V(0, 0.02, 0)), V(0, 1, 0), V(-1, 0, 0.3), 0.75, t, {}); reach(wrangler, -1, q.clone().add(V(0, -0.03, 0)));
        c.focus = headW(you); } },

    // ---------------------------------------------------------------- the wrangler introduces it; on your hand; on your head
    wrangler: { set: 'gym', cap: 0.82,
      cam: S.cams('gym', [S.push(null, S.two(HS, HWR, { yaw: -0.45, fov: 44, sy: 0.44 }), 0.92)]),
      act(c) { const t = c.t;
        guy(you, t, 'gym', YOU_S[0], YOU_S[1], { yaw: YAW_YW, expr: 'shock', at: spider, lean: -0.12 * sstep(33.2, 33.6, t), pose: [[33.08, 'idle'], [33.85, 'wave']] });
        guy(wrangler, t, 'gym', WR_S[0], WR_S[1], { yaw: YAW_WY, expr: 'happy', at: headW(you) });
        const q = front(wrangler, 0.46 + 0.18 * sstep(33.1, 33.5, t), -0.02, -0.55); onSurf(spider, q.clone().add(V(0, 0.02, 0)), V(0, 1, 0), fwdOf(wrangler), 0.8, t, { wave: pulse(t, 33.55, 34.5, 0.15) });
        reach(wrangler, -1, q.clone().add(V(0, -0.03, 0)));
        c.focus = headW(you); } },
    walk: { set: 'gym', cap: 0.84,
      cam: S.cams('gym', [S.push(null, S.two(HS, HWR, { yaw: 0.84, pitch: -0.1, fov: 42, sy: 0.42, m: 0.04 }), 0.9)]),
      act(c) { const t = c.t, tr = 0.012 * Math.sin(t * 31) * sstep(35.0, 35.3, t);
        guy(you, t, 'gym', YOU_S[0], YOU_S[1], { yaw: YAW_YW, expr: 'shock', at: spider, lean: -0.08, mouth: 0.1 });
        guy(wrangler, t, 'gym', WR_S[0], WR_S[1], { yaw: YAW_WY, expr: 'happy', at: spider });
        const M = W3('gym', 6.3, 1.12, -1.75), A = M.clone().add(V(0.13, 0, -0.04)), B = M.clone().add(V(-0.13, tr, 0.04));
        reach(wrangler, 1, A.clone().add(V(0, -0.04, 0))); reach(you, -1, B.clone().add(V(0, -0.04, 0)));
        walkTo(spider, A.clone().add(V(0, 0.03, 0)), B.clone().add(V(0, 0.03, 0)), t, 34.75, 35.75, { s: 0.75, h: V(-1, 0, 0.3) });
        if (t > 35.3) spr('sweat', headW(you).add(V(0.35, 0.25, 0.25)), 0.1, { op: pulse(t, 35.3, 36.1) });
        c.focus = spider.position; } },
    walk2: { set: 'gym', cap: 0.86,
      cam: S.cams('gym', [S.push(null, S.mcu(HS, { yaw: 1.45, pitch: 0.14, fov: 42, sx: 0.5, sy: 0.58 }), 0.9)]),
      act(c) { const t = c.t;
        guy(you, t, 'gym', YOU_S[0], YOU_S[1], { yaw: YAW_YW, expr: 'shock', at: headTop(you, 1.2), headPitch: -0.12, mouth: 0.05 });
        onHead(spider, you, 0.5 * Math.sin((t - 36.16) * 1.4), 1.3, t, { walk: 1, speed: 2.2, s: 0.82, head: V(Math.cos(t * 1.4), 0, -Math.sin(t * 1.4)) });
        for (let i = 0; i < 2; i++) spr('sweat', headW(you).add(V(0.48 * (i ? -1 : 1), 0.12 - 0.3 * ((t * 1.3 + i * 0.5) % 1), 0.15)), 0.11, { op: 0.9 });
        c.focus = headW(you); } },

    // ---------------------------------------------------------------- action! the slate; the spider on your face; mouth open; the scream
    action: { set: 'gym', cap: 0.84,
      cam: S.cams('gym', [S.push(null, PL([3.05, 1.85, 0.45], [1.5, 0.95, -4.2], 44), 0.92)]),
      act(c) { const t = c.t;
        lieYou(t, { expr: 'shock', at: kid }); boomOver(t);
        guy(kid, t, 'gym', 0.72, -4.85, { y: 0.25, yaw: PI / 2, kneel: 1, expr: 'smirk', at: headW(you) });
        const q = front(kid, 0.4, -0.05, -0.4); onSurf(spider, q, V(0, 1, 0), V(1, 0, 0), 0.9, t, {}); reach(kid, -1, q.clone().add(V(0, -0.03, 0)));
        const W = walkPath(t, [[37.36, 2.05, -1.75], [38.25, 2.05, -1.75], [38.68, 3.4, -1.2]]);
        guy(crew[0], t, 'gym', null, null, { walk: W, yaw: t < 38.25 ? 0.4 : undefined, expr: 'happy' });
        if (t < 38.5) { const s = front(crew[0], 0.46, 0, -0.3); place(slateP, s, crew[0].root.rotation.y); reach(crew[0], -1, s.clone().add(V(0.1, 0.05, 0))); reach(crew[0], 1, s.clone().add(V(-0.12, 0.26, 0)));
          slateP.userData.stick.rotation.z = 0.5 * (1 - sstep(37.95, 38.12, t)); }
        if (t > 38.12) spr('impact', slateP.position.clone().add(V(0, 0.27, 0.05)), 0.25 * pulse(t, 38.12, 38.4, 0.05));
        c.focus = W3('gym', 1.3, 0.8, -4.9); } },
    face: { set: 'gym', cap: 0.86,
      cam: S.cams('gym', [S.push(null, PL([2.95, 2.45, -3.35], [1.15, 0.55, -4.95], 46), 0.86)]),
      act(c) { const t = c.t;
        lieYou(t, { expr: t < 38.95 ? 'neutral' : 'shock', at: spider }); boomOver(t);
        guy(kid, t, 'gym', 0.72, -4.85, { y: 0.25, yaw: PI / 2, kneel: 1, expr: 'smirk', at: spider });
        if (t < 39.5) { const A = front(kid, 0.4, -0.05, -0.4); onHead(spider, you, 0.08, 0.2, t, { s: 1.0, head: V(0, 0, 1) }); const B = spider.position.clone(), u = sstep(38.72, 39.45, t);
          spider.position.copy(A.lerp(B, u).add(V(0, 0.15 * Math.sin(u * PI), 0))); reach(kid, -1, spider.position.clone().add(V(-0.02, 0.06, 0))); }
        else { onHead(spider, you, 0.08, 0.2, t, { s: 1.0, head: V(0, 0, 1) }); }
        gymCrew(t, { t0: 38.68, noProps: true });
        c.focus = headW(you); } },
    scream: { set: 'gym', cap: 0.86,
      cam: S.cams('gym', [S.push(null, S.aim([1.3, 0.6, -5.1], { d: 2.3, yaw: 0.69, pitch: 0.79, fov: 40, sx: 0.5, sy: 0.4 }), 0.88)]),
      act(c) { const t = c.t;
        lieYou(t, { expr: 'shock', at: spider, mouth: 0.95 * sstep(40.6, 41.5, t) });
        onHead(spider, you, 0.08, 0.2, t, { s: 1.0, head: V(0, 0, 1), twitch: 1.5 });
        guy(kid, t, 'gym', 0.72, -4.85, { y: 0.25, yaw: PI / 2, kneel: 1, expr: 'happy', at: spider });
        c.focus = spider.position; } },
    scream2: { set: 'gym', cap: 0.86,
      cam: S.cams('gym', [S.handheld(S.push(null, PL([2.75, 1.6, -2.3], [1.3, 0.62, -4.95], 52, -0.12), 0.88), 'operator', 6)]),
      act(c) { const t = c.t;
        lieYou(t, { expr: 'shock', at: spider, mouth: 1 }); boomOver(t, 42.05);
        onHead(spider, you, 0.08, 0.2, t, { s: 1.0, head: V(0, 0, 1), lift: 0.6, twitch: 2 });
        guy(kid, t, 'gym', 0.72, -4.85, { y: 0.25, yaw: PI / 2, kneel: 1, expr: 'shock', react: [42.05, 'wince', { dur: 1.2 }] });
        const M = front(you, 0.5, 0, -0.18); shout(M, t, 42.0, 4, '#ffffff'); spr('ah', headW(you).add(V(-0.35, 1.0, -0.35)), 0.5 * sstep(42.0, 42.12, t));
        c.focus = headW(you); } },

    // ---------------------------------------------------------------- or not? the director says you screamed in silence; the scream was added later
    myth: { set: 'gym', cap: 0.82,
      cam: S.cams('gym', [S.push(null, S.mcu([4.35, 1.55, 3.2], { yaw: -2.6, pitch: 0.02, fov: 42, sx: 0.5, sy: 0.56 }), 0.9)]),
      act(c) { const t = c.t;
        guy(director, t, 'gym', 4.35, 3.2, { face: [1.3, -4.6], expr: 'smirk', at: 'cam', pose: 'shrug', react: [43.2, 'shake'] });
        spr('q', headTop(director, 0.7).add(V(0.3, 0.1, 0)), 0.3 * sstep(43.15, 43.3, t), { rot: 0.2 * Math.sin(t * 5) });
        c.focus = headW(director); } },
    myth2: { set: 'gym', cap: 0.86,
      cam: S.cams('gym', [S.truck(null, S.two([0.42, 1.25, -4.55], [1.3, 0.6, -5.1], { yaw: 1.3, pitch: 0.32, fov: 60, sy: 0.42, m: 0.06 }), 0.35)]),
      act(c) { const t = c.t; G.gym.userData.tree.visible = false;
        lieYou(t, { expr: 'shock', at: spider, mouth: 0.95 }); boomOver(t);
        onHead(spider, you, 0.08, 0.2, t, { s: 1.0, head: V(0, 0, 1) });
        const M = front(you, 0.5, 0, -0.18); spr('mute', M.clone().add(V(0.45, 0.35, 0.1)), 0.32 * sstep(44.3, 44.5, t));
        guy(director, t, 'gym', 0.42, -4.55, { face: [1.3, -5.1], kneel: 1, expr: 'neutral', at: t < 44.6 ? headW(you) : 'cam', react: [45.5, 'nod'] });
        if (t > 45.3) { reach(director, -1, front(director, 0.42, 0, -0.2), { toFace: true }); spr('shh', headTop(director, 0.65).add(V(0.25, 0.05, 0.2)), 0.3 * sstep(45.55, 45.75, t)); }
        c.focus = headW(you); } },
    myth3: { set: 'gym', cap: 0.86,
      cam: S.cams('gym', [S.push(null, PL([1.98, 1.02, -4.82], [1.32, 0.96, -5.1], 36), 0.85)]),
      act(c) { const t = c.t;
        lieYou(t, { expr: 'shock', at: spider, mouth: 0.9 });
        onHead(spider, you, 0.08, 0.2, t, { s: 1.0, head: V(0, 0, 1), twitch: 0.3 });
        for (let i = 0; i < 3; i++) { const u = ((t - 46.44) * 0.7 + i / 3) % 1; spr('zzz', spider.position.clone().add(V(0.12 + 0.1 * u, 0.15 + 0.35 * u, 0.05)), 0.07 + 0.06 * u, { op: Math.sin(u * PI) }); }
        c.focus = spider.position; } },
    myth4: { set: 'post', cap: 0.8,
      cam: S.cams('post', [{ t1: 48.6, ...S.push(null, PL([1.05, 1.45, 0.1], [0.42, 1.12, -1.8], 46), 0.9) }, { cut: true, ...S.truck(null, S.aim([0.01, 1.48, 0.18], { d: 2.1, yaw: 2.35, pitch: 0.06, fov: 52, sx: 0.5, sy: 0.42 }), 0.25) }]),
      act(c) { const t = c.t;
        guy(sound, t, 'post', 0, 0.18, { yaw: PI, sit: 1, y: seatY(sound, 0.53), expr: t < 48.6 ? 'neutral' : 'happy', at: W3('post', 0, 1.2, -1.32), react: [48.75, 'nod'] });
        reach(sound, -1, W3('post', 0.25 + 0.15 * sstep(48.0, 48.55, t), 0.86, -0.85)); reach(sound, 1, W3('post', -0.35, 0.86 - 0.04 * pulse(t, 48.55, 48.75, 0.05), -0.9));
        if (t > 48.65) for (const s of [-1, 1]) shout(W3('post', s * 1.68, 1.36, -1.48), t, 48.65, 2, '#9ad0ff');
        c.focus = t < 48.6 ? W3('post', 0.3, 1.2, -1.4) : headW(sound); } },

    // ---------------------------------------------------------------- but you're sure: the scream was real; they told you tarantulas can't hear
    real3: { set: 'studio', cap: 0.8,
      cam: S.cams('studio', [S.push(null, S.ms([0.3, 1.61, 0.1], { yaw: 0.55, pitch: 0.02, fov: 50, sx: 0.44, sy: 0.45 }), 0.9)]),
      act(c) { const t = c.t;
        guy(youOld, t, 'studio', 0.3, 0.1, { yaw: 0.93, expr: 'smirk', at: headW(reporter), pose: 'talk', mouth: 'voice' });
        if (t > 50.3) reach(youOld, -1, front(youOld, 0.3, 0.52 + 0.05 * Math.sin(t * 13), 0.1));
        guy(reporter, t, 'studio', 1.95, 1.4, { face: [0.3, 0.1], expr: 'happy', at: headW(youOld), react: [50.7, 'nod'] }); P.holdIn(reporter, noteP, 1, { f: 0.4, dy: -0.62, rx: 0.6 });
        c.focus = headW(youOld); } },
    real4: { set: 'gym', cap: 0.86,
      cam: S.cams('gym', [S.handheld(S.push(null, PL([1.1, 2.75, -1.35], [1.25, 0.62, -4.9], 50), 0.9), 'operator', 5)]),
      act(c) { const t = c.t;
        lieYou(t, { expr: 'shock', at: spider, mouth: 1 }); boomOver(t, 51.5);
        onHead(spider, you, 0.08, 0.2, t, { s: 1.0, head: V(0, 0, 1), lift: 0.7, twitch: 2 });
        const M = front(you, 0.5, 0, -0.18); shout(M, t, 51.35, 4, '#ffffff'); spr('ah', M.clone().add(V(0.5, 0.5, 0.2)), 0.45 * sstep(51.35, 51.5, t));
        spr('real', W3('gym', 2.15, 1.55, -4.4), 0.7 * sstep(52.15, 52.28, t) * (1 + 0.1 * pulse(t, 52.15, 52.5, 0.08)));
        guy(kid, t, 'gym', 0.72, -4.85, { y: 0.25, yaw: PI / 2, kneel: 1, expr: 'shock', react: [51.4, 'wince', { dur: 2 }] });
        guy(director, t, 'gym', 2.35, -4.3, { face: [1.3, -5.1], kneel: 1, expr: 'shock', react: [51.45, 'wince', { dur: 2 }] });
        c.focus = headW(you); } },
    ears: { set: 'gym', cap: 0.84,
      cam: S.cams('gym', [S.orbit([6.3, 1.63, -1.75], S.two(HS, HWR, { yaw: -0.15, pitch: -0.08, fov: 50, sy: 0.47 }), 0.75, { ease: 'io' })]),
      act(c) { const t = c.t, WX = 6.75, WZ = -1.95, yw = Math.atan2(YOU_S[0] - WX, YOU_S[1] - WZ);
        guy(you, t, 'gym', YOU_S[0], YOU_S[1], { yaw: yw + PI, expr: t < 54.3 ? 'neutral' : 'smirk', at: spider, react: [54.5, 'nod'] });
        guy(wrangler, t, 'gym', WX, WZ, { yaw: yw, expr: 'happy', at: headW(you), pose: 'talk', mouth: 'babble' });
        const q = front(wrangler, 0.5, -0.04, -0.55); onSurf(spider, q.clone().add(V(0, 0.02, 0)), V(Math.sin(t * 3) * 0.25 * pulse(t, 54.3, 55.2), 1, 0), V(0, 0, 1), 0.78, t, { lift: 0.25 * pulse(t, 54.3, 55.0) });
        reach(wrangler, -1, q.clone().add(V(0, -0.03, 0))); if (t > 53.6) reach(wrangler, 1, q.clone().add(V(0.05, 0.2, 0.05)));
        spr('ear', q.clone().add(V(0.0, 0.42, 0.08)), 0.3 * sstep(53.7, 53.9, t) * (1 - sstep(54.35, 54.45, t)));
        spr('q', q.clone().add(V(0.05, 0.4, 0.08)), 0.26 * sstep(54.42, 54.6, t), { rot: 0.2 * Math.sin(t * 4) });
        c.focus = spider.position; } },

    // ---------------------------------------------------------------- the boy too: in a rehearsal, the short one bit his finger for real
    pesci: { set: 'gym', cap: 0.82,
      cam: S.cams('gym', [S.truck(null, S.two([9.15, 0.99, 5.1], [8.05, 1.33, 5.15], { fov: 46, sy: 0.5, m: 0.04 }), 0.5)]),
      act(c) { const t = c.t;
        guy(partner, t, 'gym', 8.05, 5.15, { yaw: PI / 2 - 0.25, expr: 'angry', at: headW(kid), pose: 'talk', mouth: 'babble', react: [56.2, 'point', { dur: 0.8 }] });
        guy(kid, t, 'gym', 9.15, 5.1, { yaw: -PI / 2 + 0.25, expr: 'happy', at: headW(partner), react: [56.6, 'laugh', { dur: 0.9 }] });
        P.holdIn(partner, scriptP, 1, { f: 0.42, dy: -0.62, rx: 0.6 }); P.holdIn(kid, scriptP2, 1, { f: 0.4, dy: -0.6, rx: 0.6 });
        guy(crew[5], t, 'gym', 9.6, 7.3, { face: [8.6, 6.0], pose: 'idle', expr: 'happy' });
        c.focus = W3('gym', 8.6, 1.15, 5.12); } },
    pesci2: { set: 'gym', cap: 0.82,
      cam: S.cams('gym', [{ t1: 59.55, ...S.push(null, S.two([8.95, 0.99, 5.1], [8.1, 1.33, 5.15], { yaw: -2.48, fov: 44, sy: 0.5 }), 0.92) }, { cut: true, ...S.push(null, S.two([8.95, 0.99, 5.1], [8.1, 1.33, 5.15], { yaw: -3.14, fov: 40, sy: 0.52, m: 0.06 }), 0.9) }]),
      act(c) { const t = c.t, bite = pulse(t, 59.6, 60.25, 0.08);
        guy(partner, t, 'gym', 8.1, 5.15, { yaw: PI / 2, expr: t < 59.5 ? 'angry' : 'smirk', at: handOf(kid, -1), lean: 0.12 * bite, headPitch: 0.2 * bite, mouth: 0.3 * bite });
        guy(kid, t, 'gym', 8.95, 5.1, { yaw: -PI / 2, expr: t < 59.75 ? 'neutral' : 'shock', at: headW(partner), react: [59.8, 'take', { dur: 1.4 }], mouth: t > 59.8 ? 0.8 : 0 });
        const H = front(partner, 0.52, 0, -0.18); reach(kid, -1, H); reach(partner, -1, H.clone().add(V(0, -0.06, 0.05)));
        if (t > 59.7) spr('chomp', H.clone().add(V(0, 0.45, -0.1)), 0.26 * pulse(t, 59.72, 60.5, 0.06));
        if (t > 60.0) for (let i = 0; i < 2; i++) { const u = ((t - 60) * 1.4 + i * 0.5) % 1; spr('tear', headW(kid).add(V(-0.2, -0.05 - 0.25 * u, (i ? -1 : 1) * 0.15)), 0.08, { op: 1 - u }); }
        c.focus = H; } },
    scar: { set: 'post', cap: 0.8,
      cam: S.cams('post', [S.push(null, PL([2.28, 1.26, 1.58], [1.98, 0.81, 1.1], 40), 0.78)]),
      act(c) { const t = c.t;
        place(handA, W3('post', 2.15, 0.8, 1.15), -PI / 2); handA.userData.fingers.forEach((f, i) => { f.rotation.x = 0.06 * Math.sin(t * 1.5 + i); });
        place(mugP, W3('post', 2.4, 0.83, 0.9), 0);
        if (t > 61.8) spr('spark', W3('post', 1.97, 0.84, 1.1), 0.08, { add: true, op: pulse(t, 61.85, 62.6), rot: t * 3 });
        c.focus = W3('post', 1.98, 0.81, 1.1); } },

    // ---------------------------------------------------------------- the box office: 18 million; they hoped for 70 or 80; it made 285; twelve weekends at number one
    box: { set: 'office', cap: 0.8,
      cam: S.cams('office', [S.push(null, S.two([1.4, 1.57, -0.78], [2.0, 1.35, -1.2], { yaw: 0.35, fov: 54, sy: 0.42, m: 0.04 }), 0.94)]),
      act(c) { const t = c.t; chartD.draw('1', chartDraw(1, 1));
        guy(exec, t, 'office', 1.4, -0.78, { yaw: 0.88, expr: 'smirk', at: 'cam', pose: 'talk', mouth: 'babble' });
        if (t > 63.8) reach(exec, 1, chartPt(0.25, 0.78 + 0.01 * Math.sin(t * 8)));
        c.focus = headW(exec); } },
    box2: { set: 'office', cap: 0.8,
      cam: S.cams('office', [{ t1: 67.0, ...S.push(null, S.aim([2.04, 1.5, -1.18], { d: 3.0, yaw: -0.1, pitch: 0.02, fov: 44, sx: 0.5, sy: 0.45 }), 0.92) }, { cut: true, ...S.push(null, S.mcu([1.15, 1.58, -0.65], { yaw: 0.35, pitch: 0.02, fov: 42, sx: 0.5, sy: 0.43 }), 0.92) }]),
      act(c) { const t = c.t; chartD.draw(t > 66.8 ? '2' : '1b', chartDraw(1, t > 66.8 ? 2 : 1));
        guy(exec, t, 'office', t < 67 ? 0.55 : 1.15, t < 67 ? -0.2 : -0.65, { yaw: t < 67 ? 1.6 : 0.35, expr: 'happy', at: t < 67 ? chartPt(0.6, 0.3) : 'cam', headPitch: t > 67 ? -0.12 : 0, react: [67.6, 'nod'] });
        if (t > 67.0) for (const s of [-1, 1]) reach(exec, s, front(exec, 0.34, s * 0.03, -0.42), { toFace: true });
        c.focus = t < 67 ? chartPt(0.5, 0.35) : headW(exec); } },
    box3: { set: 'office', cap: 0.8,
      cam: S.cams('office', [{ t1: 69.9, ...S.push(null, PL([1.45, 1.25, 0.6], [2.1, 1.5, -1.2], 50), 0.9) }, { cut: true, ...S.handheld(S.pull(null, PL([2.5, 1.5, 0.0], [0.75, 1.5, -0.55], 50), 1.15), 'operator', 3) }]),
      act(c) { const t = c.t, k = sstep(69.0, 69.96, t); const kk = Math.round(k * 40) / 40; chartD.draw('3' + kk, chartDraw(kk, 3));
        guy(exec, t, 'office', 1.15, -0.65, { yaw: 1.2, expr: t < 69.95 ? 'happy' : 'shock', at: chartPt(0.67, 0.2), react: [69.96, 'take', { dur: 1.6 }] });
        guy(aide, t, 'office', 0.1, -0.35, { face: [2.0, -1.2], expr: t < 70 ? 'neutral' : 'happy', at: chartPt(0.67, 0.2), react: [70.1, 'cheer', { dur: 1.6 }] });
        if (t > 69.9) spr('zas', chartPt(0.67, 0.06).add(V(-0.1, 0.25, 0.2)), 0.45 * pulse(t, 69.92, 70.7, 0.06));
        confetti(W3('office', 1.2, 1.4, -0.9), t, 70.0, 34);
        c.focus = chartPt(0.6, 0.4); } },
    weeks: { set: 'office', cap: 0.8,
      cam: S.cams('office', [{ t1: 73.85, ...S.orbit([-3.15, 1.72, 0.2], S.aim([-3.15, 1.72, 0.2], { r: 300, yaw: PI / 2 + 0.3, pitch: 0, fov: 44, sx: 0.5, sy: 0.42 }), 0.25, { ease: 'io' }) },
        { cut: true, ...S.push(null, S.two([-1.0, 1.58, 0.85], [-0.95, 1.49, 0.35], { yaw: -PI / 2 + 0.15, fov: 62, m: 0.02 }), 0.92) }]),
      act(c) { const t = c.t, n = Math.min(12, Math.floor(clamp01((t - 72.0) / (73.85 - 72.0)) * 12 + 0.001) + (t >= 73.85 ? 12 : 0)); const nn = Math.min(12, n); weeksD.draw(nn, weeksDraw(nn));
        if (t < 73.85 && nn > 0) { const i = nn - 1, a = 72.0 + i * (1.85 / 12); spr('impact', calPt(i), 0.3 * pulse(t, a, a + 0.18, 0.04)); }
        guy(exec, t, 'office', -1.0, 0.85, { face: [-3.2, 0.2], expr: 'happy', at: t < 73.85 ? calPt(nn) : 'cam', react: [73.9, 'cheer', { dur: 1.2 }] });
        guy(aide, t, 'office', -0.95, 0.35, { face: [-3.2, 0.2], expr: 'happy', at: t < 73.85 ? calPt(nn) : headW(exec), react: [73.95, 'clap', { dur: 1.2 }] });
        confetti(W3('office', -0.8, 1.6, 0.6), t, 73.9, 30);
        c.focus = t < 73.85 ? W3('office', -3.15, 1.72, 0.2) : headW(exec); } },

    // ---------------------------------------------------------------- today you're a sculptor; the bronze; with the tarantula on its face; this time, no scream
    end: { set: 'studio', cap: 0.8,
      cam: S.cams('studio', [S.push(null, PL([2.65, 1.62, 1.35], [1.1, 1.45, -0.75], 46), 0.88)]),
      act(c) { const t = c.t, hit = tap(t, 75.0, 0.22);
        guy(youOld, t, 'studio', 0.82, -0.78, { yaw: 1.49, expr: 'happy', at: W3('studio', BUST[0], 1.66, BUST[1] + 0.1), lean: 0.08 });
        const C = W3('studio', BUST[0] - 0.16, 1.62, BUST[1] + 0.08); place(chiselP, C.clone().add(V(-0.05, 0, 0)), 0, { rz: PI / 2 + 0.2 }); reach(youOld, 1, C.clone().add(V(-0.1, 0, 0)));
        const Mt = C.clone().add(V(-0.2 - 0.08 * hit, 0.05 + 0.05 * hit, 0)); place(malletP, Mt, 0, { rz: 0.6 }); reach(youOld, -1, Mt.clone().add(V(0, -0.1, 0)));
        for (let i = 0; i < 6; i++) { const u = ((t - 75) * 1.8 + i / 6) % 1; spr('chip', C.clone().add(V(0.05 + 0.25 * u, 0.1 * Math.sin(u * PI) - 0.5 * u * u, (hash(i, 3) - 0.5) * 0.3 * u)), 0.04, { op: 1 - u, rot: u * 6 + i }); }
        c.focus = C; } },
    end2: { set: 'studio', cap: 0.86,
      cam: S.cams('studio', [S.orbit([-1.1, 2.05, -1.7], S.aim([-1.1, 2.05, -1.7], { r: 190, yaw: -0.72, pitch: 0.05, fov: 60, sx: 0.5, sy: 0.45 }), 0.82, { ease: 'io' })]),
      act(c) { const t = c.t; statuePose(t);
        guy(youOld, t, 'studio', 0.7, -0.8, { face: [STAT[0], STAT[1]], expr: 'happy', at: t < 77.5 ? headW(statue) : 'cam', react: [77.6, 'nod'] });
        c.focus = headW(statue); } },
    end3: { set: 'studio', cap: 0.84,
      cam: S.cams('studio', [S.push(null, S.cu([-1.1, 2.72, -1.7], { yaw: 0.25, pitch: -0.08, fov: 40, sx: 0.5, sy: 0.44 }), 0.88)]),
      act(c) { const t = c.t; statuePose(t);
        spr('spark', headW(statue).add(V(0.25, 0.3, 0.4)), 0.1, { add: true, op: pulse(t, 78.9, 79.6), rot: t * 3 });
        c.focus = headW(statue); } },
    end4: { set: 'studio', cap: 0.84,
      cam: S.cams('studio', [{ t1: 81.5, ...S.push(null, S.mcu([0.05, 1.61, -1.15], { yaw: 0.35, pitch: 0.02, fov: 42, sx: 0.5, sy: 0.42 }), 0.92) }, { cut: true, ...S.pull(null, PL([0.9, 1.85, 1.6], [-0.6, 1.85, -1.5], 50), 1.22) }]),
      act(c) { const t = c.t; statuePose(t);
        guy(youOld, t, 'studio', 0.05, -1.15, { yaw: 0.35, expr: 'happy', at: t < 80.8 ? spider2 : 'cam', blink: t > 80.9 && t < 81.15 ? 1 : undefined, headRoll: t > 80.9 ? 0.08 : 0 });
        const q = front(youOld, 0.44, 0.12, -0.5); walkTo(spider2, q.clone().add(V(-0.06, 0, 0)), q.clone().add(V(0.06, 0, 0.03)), t, 80.0, 81.2, { s: 1, idleWalk: 0.2 }); reach(youOld, -1, q.clone().add(V(0, -0.03, 0)));
        c.focus = t < 81.5 ? headW(youOld) : W3('studio', -0.6, 1.85, -1.5); } },
  };
  function boomOver(t, jolt = 99) { const B = [2.7, -5.95], F = [1.3, -5.1], d = V(F[0] - B[0], 0, F[1] - B[1]).normalize();
    guy(crew[2], t, 'gym', B[0], B[1], { face: F, pose: 'hold', expr: t > jolt ? 'shock' : 'neutral', at: headW(you), react: [jolt, 'wince', { dur: 1.5 }] });
    const C = W3('gym', B[0] + d.x * 0.25, 1.95 + 0.02 * Math.sin(t * 1.3), B[1] + d.z * 0.25); boomG.visible = true; boomG.position.copy(C); boomG.rotation.set(0, Math.atan2(-d.z, d.x), -0.39);
    const ax = V(d.x * Math.cos(0.39), -Math.sin(0.39), d.z * Math.cos(0.39)); reach(crew[2], -1, C.clone().addScaledVector(ax, -0.1)); reach(crew[2], 1, C.clone().addScaledVector(ax, -0.45)); }
  // a point (u, v) of the chart on the easel; the centre of calendar cell i
  function chartPt(u, v) { const lx = (u - 0.5) * 1.3, ly = 1.4 + (0.5 - v) * 1.5, lz = 0.07, a = -0.55; return W3('office', 2.0 + lx * Math.cos(a) + lz * Math.sin(a), ly, -1.2 - lx * Math.sin(a) + lz * Math.cos(a)); }
  function calPt(i) { i = Math.max(0, Math.min(11, i)); const u = 0.06 + (i % 4) * 0.225 + 0.1, v = 0.22 + Math.floor(i / 4) * 0.255 + 0.12; return W3('office', -3.15, 1.72 + (0.5 - v) * 1.3, 0.2 - (u - 0.5) * 1.72); }
  // the bronze: the burglar with the tarantula on his face, arms up, on the pedestal
  function statuePose(t) { guy(statue, 0, 'studio', STAT[0], STAT[1], { y: 1.04, yaw: 0, expr: 'shock', mouth: 0.9, pose: 'armsUp', blink: 0 }); onHead(bronzeSp, statue, 0.0, 0.18, 0, { s: 1.05, twitch: 0, head: V(0.3, 1, 0) }); }

  // ================================================================ sets
  const { sky: TSKY, ...TOWN } = RIG.night({ practical: '#ffc880', fog: ['#3a4668', 14, 90], exposure: 1.2 });
  const DUSK = { top: '#101c40', mid: '#38487a', hor: '#c88a8a' };
  const GYM = { ...RIG.interior({ az: 25, el: 70, warm: 0.2, practical: '#ffe8c0' }), fog: ['#3a342c', 16, 60], bg: '#2a2620' };
  const sets = {
    gym: { group: G.gym, env: GYM, apply: indoor },
    town: { group: G.town, env: TOWN, apply: nightSky(DUSK, false) },
    post: { group: G.post, env: RIG.interior({ night: true, practical: '#9ab8ff' }), apply: indoor },
    office: { group: G.office, env: RIG.interior({ window: offRoom.window, warm: 0.3 }), apply: indoor },
    studio: { group: G.studio, env: RIG.interior({ window: studRoom.window, warm: 0.35 }), apply: indoor },
  };

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { O, you, youW, youOld, partner, kid, director, wrangler, propsM, sound, exec, aide, reporter, statue, crew, spider },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      nSpr = 0; nLight = 0;
      for (const s of sprites) { s.visible = false; s.material.color.set('#ffffff'); s.scale.set(1, 1, 1); }
      for (const L of LIGHTS) L.intensity = 0;
      for (const p of props) { p.visible = false; p.rotation.set(0, 0, 0); p.quaternion.identity(); p.scale.setScalar(p.userData.s0 || 1); }
      for (const c of everyone) { c.root.rotation.order = 'XYZ'; c.root.rotation.set(0, c.root.rotation.y, 0); c.torso.rotation.x = 0; c.torso.scale.set(1, 1, 1); c.headMesh.material.color.set(c.p.skin); }
      boomG.visible = false; G.gym.userData.tree.visible = true; terrG.userData.lid.rotation.x = 0; terrG.userData.lid.position.set(0, 0.42, -0.21); slateP.userData.stick.rotation.z = 0.5;
      place(rubberP, W3('gym', TERR[0] + 0.66, TERR[1] + 0.02, TERR[2] + 0.14), -0.6); rubberP.userData.pose(0, { twitch: 0 });
      if (t < 22.6 || t > 26) onSurf(spider, W3('gym', 7.2, SUB, -3.02), V(0, 1, 0), V(0.4, 0, 1), 0.8, t, { twitch: 1 });
      // the snow is a pure function of t
      { const a = snow.geometry.attributes.position, b = snow.userData.base; for (let i = 0; i < a.count; i++) { const sp = 0.4 + 0.45 * hash(i, 5);
        a.array[i * 3] = b[i * 3] + 0.25 * Math.sin(t * 0.6 + i); a.array[i * 3 + 1] = (((b[i * 3 + 1] - t * sp) % 14) + 14) % 14; } a.needsUpdate = true; }
      // the screens of the mixing room
      const play = Math.round(clamp01((t - 47.84) / 2.2) * 60) / 60, mk = Math.round(sstep(48.0, 48.55, t) * 30) / 30; mixD.draw(mk + ':' + play, mixDraw(mk, play));
      const fl = t > 48.6 && t < 49.0 ? 1 : 0; bigD.draw(fl, (c2, W, H) => { villageDraw(c2, W, H); if (fl) { c2.fillStyle = 'rgba(255,255,255,0.35)'; c2.fillRect(0, 0, W, H); } });
    },
  };
}
