// "La otra voz de Shrek" (2001). Sets, cast, shots and cards for videos/shrek.txt. The ogre was first voiced by Chris
// Farley (a TV comedy star), who recorded most of the part (80-90 % depending on the source) before he died in December
// 1997, aged 33; his friend David Spade said five days of recording were left. The studio hired Mike Myers (his old TV
// partner), who recorded the whole part in his Canadian accent, then, after seeing the cut, asked to redo it in a Scottish
// accent (the ogre as a working-class guy next to a stiff lord). Scenes already animated had to be redone so the mouth
// matched the new voice; the studio head put it at about 4 million dollars (Myers says it was not that much). The film
// opened in 2001 and won the first Oscar ever for an animated feature; in 2015 a test recording with Farley's voice came out.
// Told in the second person (you are Myers, from shot `you`). Nothing from the film is shown: no ogre of the film, no
// music, no likeness, no logo. Generic toon people and a generic fairy-tale ogre (olive skin, lower tusks, shaggy hair,
// plain pointed ears, a brown tunic): a recording studio in 1997, a TV comedy stage, your living room in 1998, the studio's
// meeting room, the animators' floor, a screening room, the boss's office, a cinema street in 2001, an awards gala in
// 2002 and a room in 2015 (with a podcast corner). Built on the new engine (people.js, shot.js, rig.js, cine).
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
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const box = F.box;
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 24) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, { cast: false }); m.position.set(x, y, z); return m; };
const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, typeof col === 'string' ? toonMat(col) : col); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m; };
const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006) => { const m = mesh(new THREE.SphereGeometry(r, 16, 12), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
// a cylinder from a to b (local arrays or vectors)
const rod = (a, b, r, col, th = 0.003) => { const A = a.isVector3 ? a : V(...a), B = b.isVector3 ? b : V(...b), d = B.clone().sub(A), L = d.length();
  const m = cylM(r, r, L, col, 0, 0, 0, th, 10); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
const FONT = '"DejaVu Sans", sans-serif', SERIF = '"DejaVu Serif", serif', MONO = '"DejaVu Sans Mono", monospace';
const PI = Math.PI;

const SK = '#f2efe8', HAND = '#f0e2cf';
const shirt = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#2a2420', outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', hair: o.hair, mop: o.mop,
  mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: o.flare, blush: o.blush || '#e8a0a0',
  hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket, belt: o.belt, tie: o.tie, phones: o.phones });
const hoodie = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#3a3a44', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim,
  hair: o.hair, mop: o.mop, bob: o.bob, strings: null, glasses: o.glasses, skirt: o.skirt, skirtLen: o.skirt ? 0.36 : undefined, blush: '#f09090', mustache: o.mustache, shortBeard: o.shortBeard, phones: o.phones });

// the cast (generic toons, no likeness): Farley, a big blond comic in a loud Hawaiian shirt; you (Myers), dark hair, an
// informal jacket, no glasses; Spade, slim, a brown fringe, a hoodie; the studio head, big glasses, a dark sweater; a sound
// engineer, executives and animators of the late 90s; people of 2001-2002 and 2015
const PAL = {
  farley: shirt('#e8502a', '#2a7ab8', { mop: '#e8c868', boot: '#3a2a1e', button: '#f4f0e4', pocket: false }),
  you: shirt('#4a5a72', '#2a2a32', { mop: '#2a1a12', boot: '#2a2018', button: '#d8d0c0' }),
  spade: hoodie('#3a4a5a', '#2a3440', { mop: '#7a4a24' }),
  boss: shirt('#22222a', '#30303a', { mop: '#2a2018', glasses: '#141414', boot: '#141414', button: '#22222a' }),
  tech: hoodie('#7a7a84', '#3a3a44', { mop: '#3a2a1e', shortBeard: '#3a2a1e', phones: true }),
  exec1: shirt('#3a3a46', '#2a2a32', { outfit: 'suit', tie: '#c8322a', mop: '#5a4a3a', boot: '#111111' }),
  exec2: shirt('#2a3450', '#22283a', { outfit: 'suit', tie: '#e8b84a', bob: '#8a5a2a', boot: '#111111' }),
  exec3: shirt('#5a4a3a', '#3a2e24', { outfit: 'suit', tie: '#2a5a8a', hair: '#8a8a8a', glasses: '#2a2a2a', boot: '#111111' }),
  anim1: hoodie('#3a7a5a', '#2a4a3a', { mop: '#c8903a', style: 'cap', hat: '#2a4a8a', trim: '#1a2a5a' }),
  anim2: shirt('#8a3a3a', '#3a3a4a', { bob: '#2a1e14', glasses: '#2a2a2a', button: '#f4f0e4' }),
  listen1: shirt('#c86a3a', '#3a3a4a', { bob: '#3a2418', button: '#f4f0e4' }),
  listen2: hoodie('#4a5a6a', '#2a3440', { mop: '#5a3a22', shortBeard: '#5a3a22' }),
};
// crowds of 1997-2002: TV audience, the queue at the premiere, the gala
const CROWD = [
  shirt('#a83a3a', '#3a4660', { mop: '#3a2a1e' }),
  hoodie('#3a6a8a', '#2a3a4a', { bob: '#c8903a' }),
  shirt('#e8c040', '#3a3a44', { mop: '#1a1410', glasses: '#2a2a2a' }),
  shirt('#5a3a6a', '#2e2e38', { bob: '#6a3a1e', button: '#e8e4dc' }),
  hoodie('#c86a2a', '#3a3a44', { mop: '#8a6a3a', style: 'cap', hat: '#2a2a30', trim: '#1a1a20' }),
  shirt('#2a6a5a', '#2a2a32', { bob: '#1a1410', button: '#f4f0e4' }),
  shirt('#d8d0c0', '#3a4660', { mop: '#9a9a9a', mustache: '#9a9a9a' }),
  hoodie('#8a2a4a', '#3a3a44', { mop: '#3a2418' }),
];

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.red { background: #ff5a4a; color: #fff; }
.sc.loc i.grn { background: #7ad84a; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc.loc b.sm { font-size: 92px; -webkit-text-stroke-width: 17px; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #ff5a4a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 64px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); }
.sc.title .tt { margin-top: 18px; font: 900 112px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: block; margin-top: 14px; font-size: 70px; color: #9ae86a; letter-spacing: -1px; -webkit-text-stroke-width: 15px; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 210px/0.85 'Inter Display'; color: #9ae86a; -webkit-text-stroke: 26px #111; paint-order: stroke fill; text-shadow: 0 16px 0 rgba(0,0,0,.35); letter-spacing: -6px; }
.sc.big small { display: inline-block; font: 900 60px/1.05 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 28px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 18px; }
`;
const CARDS = {
  hook: { html: `<i class="grn">SHREK · 2001</i><b class="sm">LA OTRA VOZ</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slam', rot: -4, hold: true, dur: 3.7 },
  title: { html: `<div class="yr">1997</div><div class="tt">CHRIS FARLEY<b>LA PRIMERA VOZ DEL OGRO</b></div>`, cls: 'title', style: 'left:0; top:96px; width:1080px', anim: 'pop', delay: 0.05 },
  screen: { html: `<i>PASE PRIVADO</i><b class="sm">EL MONTAJE</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slide' },
  boss: { html: `<b><span data-count="4" data-dur="0.6">0</span></b><small>MILLONES DE $</small>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'drop', delay: 0.95 },
  oscar: { html: `<i class="red">MAYO 2001</i><b class="sm">EL ESTRENO</b>`, cls: 'loc', style: 'left:56px; top:100px', anim: 'slam', rot: -3 },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function stroked(c, s, x, y, size, col, sw = 10, font = FONT) { c.font = `900 ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
const signDraw = (s, bg, fg, sub) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12); letter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, H * (sub ? 0.36 : 0.5), fg); if (sub) letter(c, sub, W / 2, H * 0.78, H * 0.2, fg, FONT, 700); };
const glowSign = (s, col, bg = '#1a0a0a') => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.shadowColor = col; c.shadowBlur = H * 0.25; letter(c, s, W / 2, H / 2 + 3, H * 0.56, col); c.shadowBlur = 0; letter(c, s, W / 2, H / 2 + 3, H * 0.56, '#fff4f0'); };
// a loud Hawaiian print: hibiscus and leaves on orange-red (tiles)
const hawaiiDraw = (c, W, H) => { c.fillStyle = '#e8502a'; c.fillRect(0, 0, W, H);
  const wrap = (fn) => { for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { c.save(); c.translate(dx, dy); fn(); c.restore(); } };
  for (let i = 0; i < 9; i++) { const x = W * hash(i, 1), y = H * hash(i, 2), a = hash(i, 3) * 6.28; wrap(() => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = i % 2 ? '#1e7a46' : '#2e9a52'; c.beginPath(); c.ellipse(0, 0, W * 0.13, W * 0.045, 0, 0, 7); c.fill(); c.strokeStyle = '#145a32'; c.lineWidth = 2; c.beginPath(); c.moveTo(-W * 0.12, 0); c.lineTo(W * 0.12, 0); c.stroke(); c.restore(); }); }
  for (let i = 0; i < 7; i++) { const x = W * hash(i, 5), y = H * hash(i, 6), col = ['#ffe04a', '#ffffff', '#ff8ad0', '#ffe04a'][i % 4], r = W * (0.05 + 0.025 * hash(i, 7));
    wrap(() => { c.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + i; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.75, r * 0.5, a, 0, 7); c.fill(); }
      c.fillStyle = '#c8202a'; c.beginPath(); c.arc(x, y, r * 0.32, 0, 7); c.fill(); }); } };
// tartan for the scarf and the blanket of the Scottish take
const tartanDraw = (c, W, H) => { c.fillStyle = '#b8202a'; c.fillRect(0, 0, W, H);
  for (const [p, w, col, a] of [[0.0, 0.22, '#1e4a2e', 0.75], [0.5, 0.22, '#1e4a2e', 0.75], [0.3, 0.06, '#1a1e3a', 0.8], [0.8, 0.06, '#1a1e3a', 0.8], [0.42, 0.015, '#f4d84a', 0.9], [0.92, 0.015, '#f4f0e4', 0.9]]) {
    c.globalAlpha = a; c.fillStyle = col; c.fillRect(p * W, 0, w * W, H); c.fillRect(0, p * H, W, w * H); }
  c.globalAlpha = 0.12; c.fillStyle = '#000'; for (let i = 0; i < W; i += 4) c.fillRect(i, 0, 1, H); c.globalAlpha = 1; };
// acoustic foam: wedges in a checker of light and dark
const foamDraw = (c, W, H) => { const n = 8, s = W / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = (x + y) % 2;
  const g = v ? c.createLinearGradient(x * s, 0, x * s + s, 0) : c.createLinearGradient(0, y * s, 0, y * s + s); g.addColorStop(0, '#46424c'); g.addColorStop(0.5, '#2a2830'); g.addColorStop(1, '#3a3640');
  c.fillStyle = g; c.fillRect(x * s, y * s, s, s); c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2; c.strokeRect(x * s, y * s, s, s); } };
// the session board in the control room: 30 sessions, the crossed ones, the five that never came, and the bar of the part
// recorded. o = { n: crossed, part: 0..1 of the stroke on cell n, circ: 0..5 red circles on the empty cells, bar: 0..1, pct }
const boardDraw = (o) => (c, W, H) => { c.fillStyle = '#f6f6f0'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(120,140,170,0.08)'; c.fillRect(0, H * 0.6, W, H * 0.4);
  letter(c, 'SESIONES · VOZ DEL OGRO', W / 2, H * 0.065, H * 0.05, '#1a3a8a', FONT, 800);
  const gx = W * 0.05, gy = H * 0.12, cw = W * 0.9 / 6, ch = H * 0.5 / 5;
  for (let i = 0; i < 30; i++) { const x = gx + (i % 6) * cw, y = gy + Math.floor(i / 6) * ch; c.strokeStyle = '#4a4a4a'; c.lineWidth = 3; c.strokeRect(x + 5, y + 5, cw - 10, ch - 10);
    letter(c, String(i + 1), x + cw * 0.17, y + ch * 0.27, ch * 0.2, '#7a7a7a', FONT, 700);
    const k = i < o.n ? 1 : i === o.n ? (o.part || 0) : 0;
    if (k > 0) { c.strokeStyle = '#2a4ab8'; c.lineWidth = 9; c.lineCap = 'round'; const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1);
      c.beginPath(); c.moveTo(x + cw * 0.22, y + ch * 0.22); c.lineTo(x + cw * (0.22 + 0.56 * a), y + ch * (0.22 + 0.56 * a)); c.stroke();
      if (b > 0) { c.beginPath(); c.moveTo(x + cw * 0.78, y + ch * 0.22); c.lineTo(x + cw * (0.78 - 0.56 * b), y + ch * (0.22 + 0.56 * b)); c.stroke(); } }
    const ci = i - 25; if (ci >= 0 && ci < (o.circ || 0)) { const u = Math.min(1, (o.circ - ci) * 1.5); c.strokeStyle = '#e8202a'; c.lineWidth = 8; c.beginPath(); c.ellipse(x + cw / 2, y + ch / 2, cw * 0.44, ch * 0.42, 0, -PI / 2, -PI / 2 + u * 2 * PI); c.stroke(); } }
  if ((o.circ || 0) >= 5) stroked(c, '¡5 DÍAS!', W * 0.72, gy + ch * 5 + H * 0.06, H * 0.07, '#ff4a3a', 9);
  const by = H * 0.76, bw = W * 0.9, bh = H * 0.13; letter(c, 'PAPEL GRABADO', W * 0.26, by - H * 0.04, H * 0.045, '#1a1a1a', FONT, 800);
  c.fillStyle = '#ffffff'; c.fillRect(gx, by, bw, bh); c.fillStyle = '#3ab84a'; c.fillRect(gx, by, bw * (o.bar || 0), bh);
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(gx, by, bw * (o.bar || 0), bh * 0.3);
  c.strokeStyle = '#1a1a1a'; c.lineWidth = 6; c.strokeRect(gx, by, bw, bh); for (let i = 1; i < 10; i++) { c.lineWidth = 2; c.beginPath(); c.moveTo(gx + bw * i / 10, by + bh * 0.7); c.lineTo(gx + bw * i / 10, by + bh); c.stroke(); }
  if (o.pct != null) stroked(c, Math.round(o.pct) + ' %', gx + bw * Math.max(0.12, (o.bar || 0)) - W * 0.09, by + bh / 2 + 3, bh * 0.62, '#ffffff', 9); };
// the calendar on the booth wall
const calDraw = (c, W, H) => { c.fillStyle = '#f8f4ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a3a6a'; c.fillRect(0, 0, W, H * 0.36);
  const g = c.createLinearGradient(0, 0, W, H * 0.36); g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H * 0.36);
  letter(c, 'DICIEMBRE', W / 2, H * 0.13, H * 0.11, '#ffffff'); letter(c, '1997', W / 2, H * 0.27, H * 0.12, '#ffd43b');
  const d0 = 0; ['L', 'M', 'X', 'J', 'V', 'S', 'D'].forEach((s, i) => letter(c, s, W * (0.09 + i * 0.137), H * 0.42, H * 0.04, '#8a2a2a', FONT, 800));
  for (let d = 1; d <= 31; d++) { const k = d - 1 + d0, x = W * (0.09 + (k % 7) * 0.137), y = H * (0.5 + Math.floor(k / 7) * 0.1); letter(c, String(d), x, y, H * 0.045, k % 7 > 4 ? '#c83a3a' : '#2a2a2a', FONT, 700); } };
// the storyboard panels pinned in the booth and in the meeting room (generic: a forest, a tower, a hut, a bridge...)
const panelDraw = (seed) => (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a2a'; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H * 0.72 - 10);
  c.lineWidth = 3; c.strokeStyle = '#4a4a4a'; const k = seed % 6, by = H * 0.6;
  c.beginPath(); c.moveTo(14, by); c.bezierCurveTo(W * 0.3, by - 14, W * 0.6, by + 10, W - 14, by - 6); c.stroke();
  if (k === 0) for (let i = 0; i < 5; i++) { const x = W * (0.15 + i * 0.18), h = H * (0.25 + 0.15 * hash(i, seed)); c.beginPath(); c.moveTo(x, by); c.lineTo(x - 16, by - h * 0.4); c.lineTo(x, by - h); c.lineTo(x + 16, by - h * 0.4); c.closePath(); c.stroke(); }
  if (k === 1) { c.strokeRect(W * 0.4, H * 0.18, W * 0.2, by - H * 0.18); c.beginPath(); c.moveTo(W * 0.37, H * 0.18); c.lineTo(W * 0.5, H * 0.06 + 10); c.lineTo(W * 0.63, H * 0.18); c.stroke(); for (let i = 0; i < 3; i++) c.strokeRect(W * (0.45 + i * 0.04), H * 0.3, 8, 14); }
  if (k === 2) { c.strokeRect(W * 0.3, H * 0.36, W * 0.36, by - H * 0.36); c.beginPath(); c.moveTo(W * 0.26, H * 0.38); c.lineTo(W * 0.48, H * 0.18); c.lineTo(W * 0.7, H * 0.38); c.stroke(); c.strokeRect(W * 0.44, H * 0.46, W * 0.08, by - H * 0.46); }
  if (k === 3) { c.beginPath(); c.arc(W * 0.5, by + H * 0.25, W * 0.36, PI * 1.15, PI * 1.85); c.stroke(); for (let i = 0; i < 7; i++) { const x = W * (0.2 + i * 0.1); c.beginPath(); c.moveTo(x, by - H * 0.05 - Math.sin(i / 6 * PI) * H * 0.12); c.lineTo(x, by); c.stroke(); } }
  if (k === 4) { c.beginPath(); c.arc(W * 0.5, H * 0.36, H * 0.17, 0, 7); c.stroke(); c.beginPath(); c.moveTo(W * 0.38, H * 0.3); c.lineTo(W * 0.3, H * 0.2); c.lineTo(W * 0.4, H * 0.26); c.moveTo(W * 0.62, H * 0.3); c.lineTo(W * 0.7, H * 0.2); c.lineTo(W * 0.6, H * 0.26); c.stroke();
    c.beginPath(); c.arc(W * 0.5, H * 0.42, H * 0.07, 0.2, PI - 0.2); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(W * 0.5 + s * H * 0.05, H * 0.45); c.lineTo(W * 0.5 + s * H * 0.055, H * 0.4); c.stroke(); } }
  if (k === 5) { c.beginPath(); c.moveTo(W * 0.2, by); c.quadraticCurveTo(W * 0.5, H * 0.15, W * 0.8, by); c.stroke(); c.beginPath(); c.arc(W * 0.78, H * 0.2, 14, 0, 7); c.stroke(); }
  c.fillStyle = '#6a6a6a'; c.fillRect(W * 0.08, H * 0.8, W * (0.5 + 0.3 * hash(seed, 2)), 5); c.fillRect(W * 0.08, H * 0.88, W * (0.3 + 0.3 * hash(seed, 3)), 5); letter(c, 'ESC. ' + (10 + seed), W * 0.84, H * 0.84, H * 0.06, '#c8322a', FONT, 800); };
// the ogre in pencil: a working-class guy (a hard hat, a lunch box) and the stiff lord (a ruff, a monocle), for the corkboard
function ogreFace2D(c, x, y, r, o = {}) { // a generic fairy-tale ogre head: shaggy hair, plain pointed ears, lower tusks
  c.lineWidth = o.lw || 5; c.strokeStyle = o.ink || '#2a2a2a'; c.fillStyle = o.skin || 'rgba(140,170,70,0.85)';
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 0.85, y - r * 0.1); c.lineTo(x + s * r * 1.45, y - r * 0.55); c.lineTo(x + s * r * 0.9, y + r * 0.25); c.closePath(); c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(x, y, r, r * 0.95, 0, 0, 7); c.fill(); c.stroke();
  if (!o.noHair) { c.fillStyle = o.hair || '#3a2a1e'; c.beginPath(); for (let i = 0; i <= 10; i++) { const a = PI * 1.05 + i / 10 * PI * 0.9, rr = r * (i % 2 ? 1.08 : 1.28); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.95); } c.lineTo(x + r * 0.6, y - r * 0.45); c.lineTo(x - r * 0.6, y - r * 0.45); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = o.ink || '#2a2a2a'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.34, y - r * 0.1, r * 0.1, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + s * r * 0.6, y - r * 0.32); c.lineTo(x + s * r * 0.12, y - r * 0.24); c.stroke(); }
  c.beginPath(); c.ellipse(x, y + r * 0.12, r * 0.16, r * 0.12, 0, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(x - r * 0.45, y + r * 0.42); c.quadraticCurveTo(x, y + r * (0.62 + (o.open || 0)), x + r * 0.45, y + r * 0.42); c.stroke();
  c.fillStyle = '#fbf8ee'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 0.3, y + r * 0.5); c.lineTo(x + s * r * 0.24, y + r * 0.26); c.lineTo(x + s * r * 0.18, y + r * 0.52); c.closePath(); c.fill(); c.stroke(); } }
const workerDraw = (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); c.lineJoin = 'round';
  const x = W * 0.5, y = H * 0.3, r = W * 0.17; c.lineWidth = 5; c.strokeStyle = '#2a2a2a';
  c.fillStyle = 'rgba(150,100,60,0.7)'; c.beginPath(); c.moveTo(x - r * 1.1, y + r * 0.9); c.lineTo(x + r * 1.1, y + r * 0.9); c.lineTo(x + r * 1.35, H * 0.82); c.lineTo(x - r * 1.35, H * 0.82); c.closePath(); c.fill(); c.stroke();
  ogreFace2D(c, x, y, r, { noHair: true });
  c.fillStyle = '#f4c83a'; c.beginPath(); c.ellipse(x, y - r * 0.55, r * 1.05, r * 0.6, 0, PI, 2 * PI); c.fill(); c.stroke(); c.fillRect(x - r * 1.25, y - r * 0.6, r * 2.5, r * 0.16); c.strokeRect(x - r * 1.25, y - r * 0.6, r * 2.5, r * 0.16);
  c.fillStyle = '#5a7ab8'; c.fillRect(x + r * 1.2, H * 0.62, r * 0.9, r * 0.6); c.strokeRect(x + r * 1.2, H * 0.62, r * 0.9, r * 0.6); c.beginPath(); c.arc(x + r * 1.65, H * 0.62, r * 0.22, PI, 2 * PI); c.stroke();
  c.beginPath(); c.moveTo(x + r * 1.15, y + r * 1.2); c.lineTo(x + r * 1.6, H * 0.62); c.stroke();
  letter(c, 'OGRO: CURRANTE', W / 2, H * 0.92, H * 0.06, '#2a4ab8', FONT, 800); };
const nobleDraw = (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#2a2a2a';
  const x = W * 0.5, y = H * 0.2, r = W * 0.1;
  c.fillStyle = 'rgba(120,60,140,0.6)'; c.beginPath(); c.moveTo(x - r * 1.0, y + r * 1.4); c.lineTo(x + r * 1.0, y + r * 1.4); c.lineTo(x + r * 1.2, H * 0.84); c.lineTo(x - r * 1.2, H * 0.84); c.closePath(); c.fill(); c.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 1.0, y + r * 1.25 + Math.sin(a) * r * 0.3, r * 0.35, r * 0.2, a, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = 'rgba(250,236,220,0.9)'; c.beginPath(); c.ellipse(x, y, r * 0.8, r * 1.05, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#c8a040'; c.beginPath(); c.moveTo(x - r * 0.8, y - r * 0.7); c.lineTo(x - r * 0.6, y - r * 1.4); c.lineTo(x - r * 0.25, y - r * 0.95); c.lineTo(x, y - r * 1.5); c.lineTo(x + r * 0.25, y - r * 0.95); c.lineTo(x + r * 0.6, y - r * 1.4); c.lineTo(x + r * 0.8, y - r * 0.7); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.arc(x + r * 0.32, y - r * 0.1, r * 0.22, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x + r * 0.5, y + r * 0.05); c.lineTo(x + r * 0.7, y + r * 0.7); c.stroke();
  c.fillStyle = '#2a2a2a'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.1, r * 0.08, 0, 7); c.fill(); c.beginPath(); c.arc(x + r * 0.32, y - r * 0.1, r * 0.08, 0, 7); c.fill();
  c.beginPath(); c.moveTo(x - r * 0.2, y + r * 0.55); c.lineTo(x + r * 0.2, y + r * 0.55); c.stroke(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + r * 0.1, y + r * 0.3); c.stroke();
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 1.0, y + r * 1.6); c.lineTo(x + s * r * 1.05, H * 0.8); c.stroke(); }
  letter(c, 'EL LORD: ESTIRADO', W / 2, H * 0.93, H * 0.055, '#8a2ab8', FONT, 800); };
// the casting board: who is the voice now? silhouettes and question marks
const castDraw = (c, W, H) => { c.fillStyle = '#f6f6f0'; c.fillRect(0, 0, W, H); letter(c, 'VOZ DEL OGRO', W / 2, H * 0.11, H * 0.1, '#c8322a', FONT, 900);
  for (let i = 0; i < 5; i++) { const x = W * (0.12 + i * 0.19), y = H * 0.5; c.fillStyle = '#e8e4d8'; c.fillRect(x - W * 0.08, y - H * 0.26, W * 0.16, H * 0.5); c.strokeStyle = '#3a3a3a'; c.lineWidth = 3; c.strokeRect(x - W * 0.08, y - H * 0.26, W * 0.16, H * 0.5);
    c.fillStyle = '#8a8a92'; c.beginPath(); c.arc(x, y - H * 0.06, H * 0.1, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, y + H * 0.2, W * 0.065, H * 0.12, 0, PI, 2 * PI); c.fill();
    letter(c, '?', x, y - H * 0.06, H * 0.14, '#ffffff', FONT, 900); c.fillStyle = ['#ffe04a', '#8ad0ff', '#ff9ac0', '#b8f08a', '#ffe04a'][i]; c.save(); c.translate(x + W * 0.05, y - H * 0.24); c.rotate(0.2); c.fillRect(-14, -14, 28, 28); c.restore(); }
  c.strokeStyle = '#2a4ab8'; c.lineWidth = 5; c.beginPath(); c.moveTo(W * 0.1, H * 0.92); c.lineTo(W * 0.9, H * 0.92); c.stroke(); letter(c, '¿QUIÉN?', W * 0.5, H * 0.85, H * 0.07, '#2a4ab8', FONT, 800); };
// the framed photo on your shelf: the two of you on a TV stage, years ago (generic toons)
const photoDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1e2a5a'); g.addColorStop(1, '#4a2a5a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,240,200,0.18)'; c.beginPath(); c.moveTo(W * 0.3, 0); c.lineTo(W * 0.7, 0); c.lineTo(W * 0.95, H); c.lineTo(W * 0.05, H); c.fill();
  c.fillStyle = '#ffd43b'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(W * (0.04 + i * 0.07), H * 0.06, 5, 0, 7); c.fill(); }
  c.fillStyle = '#3a2a4a'; c.fillRect(0, H * 0.84, W, H * 0.16);
  const fig = (x, s, shirtC, hair, big) => { c.lineWidth = 5; c.strokeStyle = '#111'; c.fillStyle = shirtC; c.beginPath(); c.ellipse(x, H * 0.72, W * (big ? 0.15 : 0.12) * s, H * 0.17, 0, 0, 7); c.fill(); c.stroke();
    if (big) { c.fillStyle = '#ffe04a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x - W * 0.08 + (i % 3) * W * 0.07, H * (0.64 + Math.floor(i / 3) * 0.1), 7, 0, 7); c.fill(); } }
    c.fillStyle = '#f2efe8'; c.beginPath(); c.arc(x, H * 0.4, W * 0.13 * s, 0, 7); c.fill(); c.stroke();
    c.fillStyle = hair; c.beginPath(); c.arc(x, H * 0.37, W * 0.135 * s, PI * 1.05, PI * 1.95); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#111'; for (const dx of [-1, 1]) { c.beginPath(); c.arc(x + dx * W * 0.04 * s, H * 0.4, 5, 0, 7); c.fill(); }
    c.beginPath(); c.arc(x, H * 0.44, W * 0.055 * s, 0.1, PI - 0.1); c.fill(); };
  fig(W * 0.32, 1.1, '#e8502a', '#e8c868', true); fig(W * 0.68, 1.0, '#4a5a72', '#2a1a12', false);
  c.strokeStyle = '#111'; c.lineWidth = 6; c.beginPath(); c.moveTo(W * 0.42, H * 0.66); c.quadraticCurveTo(W * 0.5, H * 0.6, W * 0.58, H * 0.64); c.stroke(); };
// the wireframe ogre on the animators' monitors: the mouth takes the shape of each sound (A, E, O, M, F...)
const PHON = ['A', 'E', 'O', 'M', 'F', 'U', 'I', 'L'];
const mouthShape = (c, x, y, s, ph) => { c.beginPath(); const w = { A: 0.36, E: 0.46, O: 0.24, M: 0.4, F: 0.36, U: 0.18, I: 0.42, L: 0.34 }[ph] * s, h = { A: 0.3, E: 0.14, O: 0.28, M: 0.02, F: 0.06, U: 0.16, I: 0.08, L: 0.18 }[ph] * s;
  c.ellipse(x, y, w, Math.max(2, h), 0, 0, 7); };
const crtOgreDraw = (ph, k = 0, o = {}) => (c, W, H) => { c.fillStyle = '#081428'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(90,160,255,0.12)'; c.lineWidth = 1; for (let x = 0; x < W; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  const x = W * (o.cx ?? 0.5), y = H * (o.cy ?? 0.46), r = H * (o.r ?? 0.3), G = '#6aff8a';
  c.strokeStyle = G; c.lineWidth = 2;
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(x, y, r * Math.cos(i / 4 * PI / 2) * 1.0, r * 0.95, 0, 0, 7); c.stroke(); }
  for (let i = -3; i <= 3; i++) { const yy = y + i / 4 * r * 0.95, rr = r * Math.sqrt(Math.max(0, 1 - (i / 4) ** 2)); c.beginPath(); c.ellipse(x, yy, rr, rr * 0.18, 0, 0, 7); c.stroke(); }
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 0.88, y - r * 0.1); c.lineTo(x + s * r * 1.45, y - r * 0.6); c.lineTo(x + s * r * 0.92, y + r * 0.22); c.stroke(); }
  c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.34, y - r * 0.12, r * 0.1, 0, 7); c.stroke(); }
  c.beginPath(); c.moveTo(x - r * 0.55, y - r * 0.32); c.lineTo(x + r * 0.55, y - r * 0.32); c.stroke();
  c.fillStyle = 'rgba(10,30,20,0.9)'; c.strokeStyle = '#b8ffc8'; c.lineWidth = 4; mouthShape(c, x, y + r * 0.45, r, ph); c.fill(); c.stroke();
  c.strokeStyle = '#ffffff'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 0.26, y + r * 0.5); c.lineTo(x + s * r * 0.2, y + r * 0.3); c.lineTo(x + s * r * 0.14, y + r * 0.52); c.stroke(); }
  c.fillStyle = '#ffd43b'; c.fillRect(W * 0.04, H * 0.05, W * 0.26, H * 0.1); letter(c, ph, W * 0.17, H * 0.105, H * 0.08, '#111');
  if (o.ui !== false) { c.fillStyle = '#1a2a48'; c.fillRect(0, H * 0.86, W, H * 0.14); c.strokeStyle = '#6a8ac8'; c.lineWidth = 2; c.beginPath(); c.moveTo(W * 0.05, H * 0.93); c.lineTo(W * 0.95, H * 0.93); c.stroke();
    for (let i = 0; i < 9; i++) { const xx = W * (0.08 + i * 0.105); c.fillStyle = '#ffd43b'; c.beginPath(); c.moveTo(xx, H * 0.905); c.lineTo(xx + 7, H * 0.93); c.lineTo(xx, H * 0.955); c.lineTo(xx - 7, H * 0.93); c.fill(); }
    c.fillStyle = '#ff4a3a'; c.fillRect(W * (0.05 + 0.9 * k), H * 0.875, 3, H * 0.11); }
  c.fillStyle = 'rgba(255,255,255,0.05)'; for (let yy = 0; yy < H; yy += 4) c.fillRect(0, yy, W, 1); };
// thumbnails of animated scenes on the wall of monitors (shaded ogre in a forest: generic)
const sceneDraw = (seed, k = 0) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, ['#8ac8e8', '#e8a878', '#6a7ab8', '#a8d8a8'][seed % 4]); g.addColorStop(1, '#3a6a3a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#2a5a2a'; for (let i = 0; i < 6; i++) { const x = W * hash(i, seed); c.beginPath(); c.moveTo(x, H * 0.75); c.lineTo(x - 20, H * 0.75); c.lineTo(x - 10, H * (0.2 + 0.2 * hash(i, seed + 1))); c.fill(); }
  c.fillStyle = '#4a6a2a'; c.fillRect(0, H * 0.75, W, H * 0.25);
  const x = W * (0.3 + 0.4 * ((seed * 0.37 + k * 0.1) % 1)), y = H * 0.48;
  c.fillStyle = '#7a4a2a'; c.fillRect(x - W * 0.07, y + H * 0.08, W * 0.14, H * 0.22); ogreFace2D(c, x, y, H * 0.12, { lw: 3, open: 0.1 * Math.abs(Math.sin(k * 9 + seed)) });
  letter(c, 'ESC ' + (12 + seed), W * 0.16, H * 0.1, H * 0.1, '#ffffff', MONO, 800); c.fillStyle = 'rgba(255,255,255,0.05)'; for (let yy = 0; yy < H; yy += 4) c.fillRect(0, yy, W, 1); };
// the cut on the screening-room screen: the ogre in a sunny clearing in front of his hut (generic), talking
const filmDraw = (k, t) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7ac0f0'); g.addColorStop(0.6, '#d8f0e0'); g.addColorStop(1, '#5a9a3a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(W * 0.82, H * 0.18, H * 0.09, 0, 7); c.fill();
  for (let i = 0; i < 8; i++) { const x = W * (i / 7), h = H * (0.35 + 0.2 * hash(i, 4)); c.fillStyle = i % 2 ? '#2e6a3a' : '#3a7a40'; c.beginPath(); c.moveTo(x - W * 0.07, H * 0.72); c.lineTo(x, H * 0.72 - h); c.lineTo(x + W * 0.07, H * 0.72); c.fill(); }
  c.fillStyle = '#6a9a3a'; c.fillRect(0, H * 0.7, W, H * 0.3); c.fillStyle = '#8a6a3a'; c.fillRect(W * 0.08, H * 0.42, W * 0.2, H * 0.3); c.fillStyle = '#6a4a2a'; c.beginPath(); c.moveTo(W * 0.05, H * 0.44); c.lineTo(W * 0.18, H * 0.28); c.lineTo(W * 0.31, H * 0.44); c.fill();
  c.fillStyle = '#3a2a1e'; c.fillRect(W * 0.16, H * 0.56, W * 0.05, H * 0.16);
  const x = W * 0.55, y = H * 0.44, r = H * 0.15;
  c.fillStyle = '#7a4a2a'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - r * 0.9, y + r * 0.8); c.lineTo(x + r * 0.9, y + r * 0.8); c.lineTo(x + r * 1.2, H * 0.9); c.lineTo(x - r * 1.2, H * 0.9); c.closePath(); c.fill(); c.stroke();
  ogreFace2D(c, x, y, r, { lw: 4, skin: '#8aaa48', ink: '#1a1a1a', open: 0.25 * Math.abs(Math.sin(t * 11)) });
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, 0, W, H * 0.06); c.fillRect(0, H * 0.94, W, H * 0.06); void k; };
// the calculator display; the laptop of 2015 with the test recording; the marquee; the TV studio backdrop
const lcdDraw = (s) => (c, W, H) => { c.fillStyle = '#9aa88a'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, 0, W, H * 0.2); c.font = `700 ${H * 0.62}px ${MONO}`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = '#1a2418'; c.fillText(s, W * 0.95, H * 0.55); };
const waveDraw = (k) => (c, W, H) => { c.fillStyle = '#1e2228'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a3038'; c.fillRect(0, 0, W, H * 0.12); letter(c, 'prueba_voz_1997.wav', W * 0.32, H * 0.065, H * 0.055, '#c8d0dc', MONO, 700);
  c.fillStyle = '#ff5a4a'; c.beginPath(); c.arc(W * 0.93, H * 0.065, H * 0.03, 0, 7); c.fill();
  const mid = H * 0.5; for (let x = W * 0.04; x < W * 0.96; x += 3) { const u = (x - W * 0.04) / (W * 0.92), a = (0.25 + 0.75 * Math.abs(Math.sin(u * 37) * Math.sin(u * 11.3 + 1))) * (u > 0.88 ? 0.15 : 1) * H * 0.3;
    c.fillStyle = u < k ? '#5ae08a' : '#5a6a7a'; c.fillRect(x, mid - a, 2, a * 2); }
  c.fillStyle = '#ffffff'; c.fillRect(W * (0.04 + 0.92 * k), H * 0.16, 3, H * 0.68); c.fillStyle = '#3a4048'; c.fillRect(W * 0.04, H * 0.88, W * 0.92, H * 0.04); c.fillStyle = '#5ae08a'; c.fillRect(W * 0.04, H * 0.88, W * 0.92 * k, H * 0.04); };
const marqDraw = (c, W, H) => { c.fillStyle = '#fbf6e4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#1a1a1a'; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20);
  letter(c, 'GRAN ESTRENO', W / 2, H * 0.24, H * 0.16, '#1a1a1a'); stroked(c, 'HOY', W / 2, H * 0.53, H * 0.34, '#e8302a', 12); letter(c, 'SESIONES 18:00 · 20:30 · 23:00', W / 2, H * 0.83, H * 0.1, '#1a1a1a', FONT, 800); };
const posterDraw = (seed) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, ['#2a3a6a', '#5a2a3a', '#2a5a3a'][seed % 3]); g.addColorStop(1, ['#e8a03a', '#e86a4a', '#8ac8e8'][seed % 3]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(10,10,20,0.7)'; c.beginPath(); c.arc(W * 0.5, H * 0.52, W * 0.22, 0, 7); c.fill(); c.fillRect(W * 0.3, H * 0.6, W * 0.4, H * 0.3);
  letter(c, ['AVENTURA', 'COMEDIA', 'FAMILIAR'][seed % 3], W / 2, H * 0.12, H * 0.08, '#fff6dc'); letter(c, 'PRÓXIMAMENTE', W / 2, H * 0.94, H * 0.05, '#fff6dc', FONT, 700); };
const tvBackDraw = (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1440'); g.addColorStop(1, '#3a1e5a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff6d0'; for (let i = 0; i < 70; i++) c.fillRect(W * hash(i, 1), H * 0.55 * hash(i, 2), 2, 2);
  for (let i = 0; i < 18; i++) { const x = W * (i / 18), w = W / 18 - 4, h = H * (0.2 + 0.35 * hash(i, 3)); c.fillStyle = i % 2 ? '#1a1a3a' : '#22224a'; c.fillRect(x, H - h, w, h);
    for (let k = 0; k < 10; k++) if (hash(i * 13 + k, 4) > 0.5) { c.fillStyle = '#ffd890'; c.fillRect(x + 4 + (k % 3) * (w / 3), H - h + 8 + Math.floor(k / 3) * 22, 6, 9); } }
  c.fillStyle = '#ffd43b'; for (let i = 0; i < 22; i++) { c.beginPath(); c.arc(W * (0.03 + i * 0.045), H * 0.06, 6, 0, 7); c.fill(); } };
const mapleDraw = (c, W, H) => { c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, W, H); c.fillStyle = '#d8202a'; c.fillRect(0, 0, W * 0.22, H); c.fillRect(W * 0.78, 0, W * 0.22, H);
  c.save(); c.translate(W / 2, H * 0.52); c.scale(H * 0.0042, H * 0.0042); c.beginPath();
  const P = [[0, -95], [12, -70], [30, -78], [24, -30], [52, -48], [58, -36], [86, -42], [72, -10], [88, 0], [40, 26], [46, 44], [6, 40], [6, 80], [-6, 80], [-6, 40], [-46, 44], [-40, 26], [-88, 0], [-72, -10], [-86, -42], [-58, -36], [-52, -48], [-24, -30], [-30, -78], [-12, -70]];
  P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.restore(); };
const goldRecDraw = (c, W, H) => { c.fillStyle = '#1a1a22'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H * 0.42, 4, W / 2, H * 0.42, W * 0.36); g.addColorStop(0, '#fff4c0'); g.addColorStop(0.4, '#e8c040'); g.addColorStop(1, '#a87a20'); c.fillStyle = g; c.beginPath(); c.arc(W / 2, H * 0.42, W * 0.36, 0, 7); c.fill();
  c.strokeStyle = 'rgba(120,80,10,0.5)'; c.lineWidth = 1; for (let r = W * 0.14; r < W * 0.35; r += 5) { c.beginPath(); c.arc(W / 2, H * 0.42, r, 0, 7); c.stroke(); } c.fillStyle = '#c8322a'; c.beginPath(); c.arc(W / 2, H * 0.42, W * 0.11, 0, 7); c.fill();
  c.fillStyle = '#e8e4d8'; c.fillRect(W * 0.15, H * 0.84, W * 0.7, H * 0.08); };
const tapeLabel = (s, col) => (c, W, H) => { c.fillStyle = '#1a1a1e'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f0e4'; c.fillRect(W * 0.08, H * 0.18, W * 0.84, H * 0.64); c.fillStyle = col; c.fillRect(W * 0.08, H * 0.18, W * 0.84, H * 0.16); letter(c, s, W / 2, H * 0.58, H * 0.34, '#1a1a1a', MONO, 800); };
const meterDraw = (k) => (c, W, H) => { c.fillStyle = '#101418'; c.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { const v = 0.3 + 0.7 * Math.abs(Math.sin(k * 7 + i * 1.7) * Math.sin(k * 3.1 + i)); for (let j = 0; j < 10; j++) { if (j / 10 > v) break; c.fillStyle = j > 7 ? '#ff4a3a' : j > 5 ? '#ffd43b' : '#4ae06a'; c.fillRect(W * (0.03 + i * 0.06), H * (0.88 - j * 0.085), W * 0.045, H * 0.06); } } };


// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); };
    const word = (s, col, size) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeText(s, 64, 66); c.fillText(s, 64, 66); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'q') txt('?', '#fff');
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'note') txt('♪', '#fff', 104);
    else if (kind === 'sweat') { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'tear') { c.fillStyle = '#8ad0ff'; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 10); c.quadraticCurveTo(108, 76, 64, 114); c.quadraticCurveTo(20, 76, 64, 10); c.fill(); c.stroke(); }
    else if (kind === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (kind === 'spark') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 12 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(40, 30, 48, 68); }
    else if (kind === 'wave') { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 9; for (const r of [20, 38, 56]) { c.beginPath(); c.arc(64, 64, r, -0.7, 0.7); c.stroke(); c.beginPath(); c.arc(64, 64, r, PI - 0.7, PI + 0.7); c.stroke(); } }
    else if (kind === 'ring') { c.strokeStyle = '#ffffff'; c.lineWidth = 10; for (const [r, a] of [[30, 0.5], [50, 0.45]]) for (const s of [-1, 1]) { c.beginPath(); c.arc(64, 64, r, (s < 0 ? PI : 0) - a, (s < 0 ? PI : 0) + a); c.stroke(); } }
    else if (kind === 'puff') { c.fillStyle = 'rgba(240,244,250,0.9)'; c.lineWidth = 5; for (const [x, y, r] of [[48, 70, 26], [76, 62, 30], [62, 44, 22]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); } }
    else if (kind === 'bill') { c.fillStyle = '#8acb7a'; c.fillRect(14, 36, 100, 56); c.lineWidth = 5; c.strokeRect(14, 36, 100, 56); c.strokeStyle = '#3a7a3a'; c.lineWidth = 4; c.strokeRect(24, 44, 80, 40); c.fillStyle = '#3a7a3a'; c.beginPath(); c.arc(64, 64, 13, 0, 7); c.fill(); c.fillStyle = '#e8f8d8'; c.font = '900 22px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 64, 65); }
    else if (kind === 'drop') { c.fillStyle = '#7a4a22'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); }
    else if (kind === 'haha') { burst(10, 40, 60, '#fff4a8'); word('JA JA', '#e83a2a', 28); }
    else if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'paper') { c.fillStyle = '#f4f0e4'; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, r = 34 + 14 * hash(i, 7); c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = 4; c.stroke(); c.strokeStyle = '#9a9a9a'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(40 + i * 10, 40); c.lineTo(50 + i * 8, 88); c.stroke(); } }
    else if (kind === 'page') { c.fillStyle = '#fbf8ee'; c.fillRect(30, 14, 68, 100); c.lineWidth = 4; c.strokeRect(30, 14, 68, 100); c.fillStyle = '#8a8a8a'; for (let i = 0; i < 8; i++) c.fillRect(38, 26 + i * 11, 40 + 12 * hash(i, 2), 4); }
    else if (kind === 'sigh') { c.strokeStyle = 'rgba(230,240,255,0.95)'; c.lineWidth = 8; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 10; x < 118; x += 4) c.lineTo(x, 40 + k * 24 + Math.sin(x * 0.12 + k) * 7); c.stroke(); } }
  });
}

// ---------------------------------------------------------------- props
// the generic fairy-tale ogre maquette (sculptor's clay on a little plinth): v 0 = the first one, v 1 = a little different
// (a lighter tunic, a belt and a rounder face). ~0.66 m tall at scale 1, built facing +z
function ogreMaq(v = 0) {
  const g = new THREE.Group(), sk = v ? '#8aa848' : '#78983a', skD = v ? '#6a8a32' : '#5a7a2a', tun = v ? '#a8783a' : '#6e4426', hair = v ? '#5a3a1e' : '#2a1e14';
  g.add(cylM(0.17, 0.18, 0.05, '#4a3424', 0, 0.025, 0, 0.004)); g.add(cylM(0.172, 0.172, 0.012, '#c8a050', 0, 0.05, 0, 0));
  for (const s of [-1, 1]) { g.add(cylM(0.036, 0.042, 0.12, sk, s * 0.055, 0.11, 0, 0.003)); g.add(rbox(0.075, 0.045, 0.11, 0.018, skD, s * 0.055, 0.07, 0.02, 0.003)); }
  const body = outline(mesh(new THREE.SphereGeometry(0.13, 20, 14), toonMat(tun)), 0.005); body.scale.set(1.05, 1.1, 0.85); body.position.y = 0.27; g.add(body);
  const belt = mesh(new THREE.TorusGeometry(0.128, 0.012, 6, 28), toonMat(v ? '#3a2414' : '#4a3020')); belt.rotation.x = PI / 2; belt.scale.set(1.04, 0.84, 1); belt.position.y = 0.23; g.add(belt);
  if (v) g.add(rbox(0.04, 0.03, 0.01, 0.006, '#d8b860', 0, 0.23, 0.115, 0.002));
  for (const s of [-1, 1]) { const a = cylM(0.03, 0.026, 0.2, sk, s * 0.15, 0.27, 0.01, 0.003); a.rotation.z = s * 0.22; g.add(a); g.add(ball(0.042, sk, s * 0.175, 0.17, 0.02, 0.003)); }
  const head = new THREE.Group(); head.position.y = 0.48; g.add(head); g.userData.head = head;
  const hm = outline(mesh(new THREE.SphereGeometry(0.125, 24, 18), toonMat(sk)), 0.006); hm.scale.set(1.08, v ? 1.0 : 0.96, 0.98); head.add(hm);
  const jaw = outline(mesh(new THREE.SphereGeometry(0.1, 18, 12), toonMat(sk)), 0.005); jaw.scale.set(1.15, 0.6, 0.9); jaw.position.set(0, -0.06, 0.03); head.add(jaw);
  const brow = outline(mesh(new THREE.SphereGeometry(0.06, 14, 10), toonMat(skD)), 0.004); brow.scale.set(1.9, 0.45, 0.7); brow.position.set(0, 0.035, 0.095); head.add(brow);
  for (const s of [-1, 1]) { const e = ball(0.017, '#141414', s * 0.042, 0.005, 0.112, 0); head.add(e); head.add(ball(0.006, glowMat('#ffffff'), s * 0.042 + 0.006, 0.012, 0.127, 0));
    const ear = cylM(0.0, 0.035, 0.1, sk, s * 0.135, 0.02, 0, 0.004, 8); ear.rotation.z = -s * 1.1; ear.rotation.x = 0.2; head.add(ear);
    const tusk = cylM(0.0, 0.013, 0.05, '#f4ecd8', s * 0.04, -0.045, 0.115, 0.002, 8); tusk.rotation.z = s * 0.15; head.add(tusk); }
  const nose = ball(0.03, skD, 0, -0.015, 0.125, 0.003); nose.scale.set(1.3, 0.9, 1); head.add(nose);
  const mouth = mesh(new THREE.TorusGeometry(0.04, 0.007, 6, 16, PI), toonMat('#2a1410')); mouth.rotation.z = PI; mouth.position.set(0, -0.05, 0.118); head.add(mouth);
  const hairM = toonMat(hair); for (let i = 0; i < 26; i++) { const a = hash(i, 3) * PI * 2, el = 0.15 + hash(i, 4) * 1.0; const dir = V(Math.sin(a) * Math.sin(el), Math.cos(el), Math.cos(a) * Math.sin(el) * 0.9 - 0.25).normalize();
    if (dir.z > 0.55 && dir.y < 0.6) continue; const cn = outline(mesh(new THREE.ConeGeometry(0.03, 0.09 + 0.05 * hash(i, 5), 6), hairM), 0.003); cn.position.copy(dir).multiplyScalar(0.115); cn.quaternion.setFromUnitVectors(V(0, 1, 0), dir); head.add(cn); }
  return g;
}
// the condenser microphone: a gold-grille capsule in a shock mount (the stand and the boom are built in the set)
function condMic() { const g = new THREE.Group();
  const body = cylM(0.038, 0.034, 0.16, '#c8ccd4', 0, 0, 0, 0.004); g.add(body); const grille = ball(0.04, '#d8b860', 0, 0.09, 0, 0.004); grille.scale.set(1, 1.15, 1); g.add(grille);
  for (let k = 0; k < 4; k++) { const r = mesh(new THREE.TorusGeometry(0.041, 0.002, 4, 18), toonMat('#8a7030')); r.rotation.x = PI / 2; r.position.y = 0.065 + k * 0.018; g.add(r); }
  const sm = mesh(new THREE.TorusGeometry(0.07, 0.006, 6, 24), toonMat('#2a2a30')); sm.rotation.x = PI / 2; g.add(sm); g.add(rod([0.07, 0, 0], [0.11, -0.04, 0], 0.006, '#2a2a30'));
  return g; }
// a pop filter: a black ring with dark mesh and a gooseneck
function popFilter() { const g = new THREE.Group(); const r = mesh(new THREE.TorusGeometry(0.075, 0.008, 6, 28), toonMat('#141418')); g.add(outline(r, 0.003));
  const m = mesh(new THREE.CircleGeometry(0.075, 24), toonMat('#2a2a36', { transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }), { cast: false }); g.add(m); return g; }
// big studio headphones (worn: on the head group; hanging: from a hook, userData.swing)
function phonesWorn(c) { const g = new THREE.Group(); const band = mesh(new THREE.TorusGeometry(0.47, 0.03, 8, 32, PI), toonMat('#2a2a30')); band.position.y = 0.04; g.add(outline(band, 0.006));
  for (const s of [-1, 1]) { const e = cylM(0.14, 0.14, 0.1, '#2a2a30', s * 0.46, 0.0, 0, 0.006); e.rotation.z = PI / 2; g.add(e); const cap = cylM(0.1, 0.1, 0.02, '#c8322a', s * 0.52, 0, 0, 0); cap.rotation.z = PI / 2; g.add(cap); }
  c.hatG.add(g); g.visible = false; return g; }
function phonesHang() { const g = new THREE.Group(), sw = new THREE.Group(); g.add(sw); g.userData.swing = sw;
  const band = mesh(new THREE.TorusGeometry(0.085, 0.008, 6, 24, PI), toonMat('#2a2a30')); band.position.y = -0.085; band.rotation.z = PI; sw.add(outline(band, 0.003));
  for (const s of [-1, 1]) { const e = cylM(0.04, 0.04, 0.03, '#2a2a30', s * 0.085, -0.17, 0, 0.003); e.rotation.z = PI / 2; sw.add(e); const cap = cylM(0.028, 0.028, 0.006, '#c8322a', s * 0.1, -0.17, 0, 0); cap.rotation.z = PI / 2; sw.add(cap); }
  const cord = mesh(new THREE.TorusGeometry(0.06, 0.004, 4, 16, PI * 1.4), toonMat('#1a1a1a')); cord.position.set(0.09, -0.26, 0.02); cord.rotation.z = -0.4; sw.add(cord);
  return g; }
function musicStand(scriptTex) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i * 2.1; g.add(rod([0, 0.12, 0], [Math.sin(a) * 0.25, 0.0, Math.cos(a) * 0.25], 0.008, '#1a1a1e')); }
  g.add(cylM(0.01, 0.01, 1.0, '#1a1a1e', 0, 0.6, 0, 0.003)); const desk = new THREE.Group(); desk.position.set(0, 1.12, 0); desk.rotation.x = -0.55; g.add(desk);
  desk.add(box(0.5, 0.34, 0.012, '#1a1a1e', 0, 0, 0, 0.003)); desk.add(box(0.5, 0.03, 0.05, '#1a1a1e', 0, -0.17, 0.02, 0.002)); desk.add(plane(0.21, 0.29, toonMat('#ffffff', { map: scriptTex }), -0.105, 0.01, 0.012)); desk.add(plane(0.21, 0.29, toonMat('#ffffff', { map: scriptTex }), 0.112, 0.01, 0.012)); return g; }
const scriptDraw = (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); letter(c, 'OGRO', W / 2, H * 0.08, H * 0.05, '#1a1a1a', MONO, 800); c.fillStyle = '#5a5a5a';
  for (let i = 0; i < 16; i++) { if (i % 4 === 0) { letter(c, 'OGRO', W * 0.5, H * (0.16 + i * 0.05), H * 0.03, '#1a1a1a', MONO, 800); continue; } c.fillRect(W * 0.18, H * (0.15 + i * 0.05), W * (0.5 + 0.2 * hash(i, 4)), 3); }
  c.strokeStyle = '#ffd43b'; c.globalAlpha = 0.5; c.lineWidth = 10; c.beginPath(); c.moveTo(W * 0.16, H * 0.31); c.lineTo(W * 0.8, H * 0.31); c.stroke(); c.globalAlpha = 1; };
function consoleDesk(mTex) { const g = new THREE.Group(); g.add(box(2.6, 0.72, 0.9, '#2a2a30', 0, 0.36, 0, 0.01)); const top = box(2.6, 0.08, 0.95, '#3a3a44', 0, 0.78, 0.02, 0.006); top.rotation.x = 0.16; g.add(top);
  for (let i = 0; i < 24; i++) { const x = -1.15 + i * 0.1; g.add(box(0.018, 0.012, 0.3, '#141418', x, 0.83, 0.08, 0)); g.add(box(0.05, 0.03, 0.03, '#e8e8ec', x, 0.845, 0.02 + 0.2 * hash(i, 3), 0));
    for (let k = 0; k < 3; k++) g.add(cylM(0.014, 0.014, 0.02, ['#e83a2a', '#3a8ae8', '#e8c83a'][k], x, 0.82 + 0.035 * k, -0.18 - k * 0.07, 0, 8)); }
  g.add(box(2.4, 0.16, 0.06, '#1a1a20', 0, 0.98, -0.38, 0.004)); g.add(plane(2.3, 0.12, glowMat('#ffffff', { map: mTex }), 0, 0.98, -0.348));
  return g; }
function speakerBox(h = 1.0) { const g = new THREE.Group(); g.add(cylM(0.03, 0.03, h, '#2a2a30', 0, h / 2, 0, 0.004)); g.add(box(0.36, 0.55, 0.32, '#1e1e24', 0, h + 0.27, 0, 0.008));
  for (const [y, r] of [[h + 0.36, 0.11], [h + 0.12, 0.05]]) { const c = mesh(new THREE.CircleGeometry(r, 18), toonMat('#3a3a44'), { cast: false }); c.position.set(0, y, 0.162); g.add(c); } return g; }
// the reel-to-reel tape machine: a cabinet with two reels that turn (userData.reels)
function tapeMachine() { const g = new THREE.Group(); g.add(box(0.9, 1.0, 0.6, '#8a8a90', 0, 0.5, 0, 0.01)); const top = box(0.9, 0.06, 0.62, '#5a5a62', 0, 1.02, 0, 0.004); g.add(top);
  const face = box(0.86, 0.7, 0.04, '#c8c8cc', 0, 1.42, -0.2, 0.006); face.rotation.x = -0.3; g.add(face);
  const reels = []; for (const s of [-1, 1]) { const r = new THREE.Group(); r.position.set(s * 0.22, 1.5, -0.15); r.rotation.x = -0.3; g.add(r); const d = cylM(0.17, 0.17, 0.02, '#b8bcc4', 0, 0, 0, 0.004); d.rotation.x = PI / 2; r.add(d);
    const tp = cylM(0.12, 0.12, 0.022, '#3a2a1e', 0, 0, 0.004, 0); tp.rotation.x = PI / 2; r.add(tp); for (let k = 0; k < 3; k++) { const sp = box(0.03, 0.24, 0.026, '#8a8a90', 0, 0, 0.01, 0); sp.rotation.z = k * PI / 3; r.add(sp); } reels.push(r); }
  for (let i = 0; i < 6; i++) g.add(cylM(0.02, 0.02, 0.03, ['#1a1a1a', '#e83a2a'][i % 2], -0.25 + i * 0.1, 1.03, 0.2, 0, 8)); g.userData.reels = reels; return g; }
function crt(map, o = {}) { const g = new THREE.Group(), c = o.col || '#d8d4c8';
  g.add(rbox(0.56, 0.48, 0.5, 0.04, c, 0, 0.24, 0, 0.006)); g.add(box(0.36, 0.3, 0.2, c, 0, 0.2, -0.32, 0.006));
  g.add(box(0.48, 0.38, 0.02, '#1a1a1e', 0, 0.25, 0.25, 0));
  const sc = plane(0.44, 0.33, glowMat('#ffffff', { map }), 0, 0.25, 0.262); g.add(sc); g.userData.screen = sc;
  if (o.kb !== false) { g.add(box(0.5, 0.03, 0.18, c, 0, -0.035, 0.42, 0.004)); for (let r = 0; r < 3; r++) g.add(box(0.44, 0.012, 0.035, '#8a8680', 0, -0.012, 0.37 + r * 0.045, 0)); }
  return g; }
function deskChair(col = '#2a2a34') { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const a = i * 1.257; g.add(rod([0, 0.08, 0], [Math.sin(a) * 0.28, 0.04, Math.cos(a) * 0.28], 0.018, '#3a3a40')); }
  g.add(cylM(0.03, 0.03, 0.36, '#3a3a40', 0, 0.26, 0, 0.003)); g.add(rbox(0.5, 0.08, 0.48, 0.04, col, 0, 0.46, 0, 0.005)); g.add(rbox(0.46, 0.5, 0.07, 0.04, col, 0, 0.78, -0.22, 0.005)); return g; }
function sofa(col = '#8a5a3a', w = 2.0) { const g = new THREE.Group(); g.add(rbox(w, 0.42, 0.85, 0.08, col, 0, 0.21, 0, 0.01)); g.add(rbox(w, 0.5, 0.22, 0.1, col, 0, 0.62, -0.34, 0.01));
  for (const s of [-1, 1]) g.add(rbox(0.22, 0.6, 0.85, 0.08, col, s * (w / 2 - 0.08), 0.33, 0, 0.01));
  for (let i = 0; i < 2; i++) g.add(rbox(w / 2 - 0.2, 0.14, 0.62, 0.06, col, (i - 0.5) * (w / 2 - 0.16), 0.48, 0.06, 0.006)); return g; }
function phone90(col = '#e8e4dc') { const g = new THREE.Group(); g.add(rbox(0.16, 0.05, 0.2, 0.02, col, 0, 0.025, 0, 0.003)); g.add(rbox(0.05, 0.03, 0.08, 0.01, '#4a4a4a', 0, 0.055, -0.04, 0.002));
  g.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), glowMat('#4aff6a'))); g.children.at(-1).position.set(0.05, 0.052, 0.07); return g; }
function handset(col = '#e8e4dc') { const g = new THREE.Group(); g.add(rbox(0.055, 0.2, 0.03, 0.012, col, 0, 0, 0, 0.003)); g.add(cylM(0.006, 0.006, 0.07, '#3a3a3a', 0.018, 0.13, 0, 0, 6));
  for (let i = 0; i < 9; i++) g.add(box(0.008, 0.008, 0.004, '#5a5a5a', -0.012 + (i % 3) * 0.012, -0.03 + Math.floor(i / 3) * 0.018, 0.017, 0)); return g; }
function moneyBrick() { const g = new THREE.Group(); g.add(box(0.17, 0.04, 0.08, '#8acb7a', 0, 0.02, 0, 0.003)); g.add(box(0.04, 0.042, 0.082, '#f4ecd0', 0, 0.02, 0, 0)); return g; }
function wastebasket(col = '#5a5a62') { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.38, 20, 1, true), toonMat(col, { side: THREE.DoubleSide })); b.position.y = 0.19; g.add(outline(b, 0.005));
  g.add(cylM(0.14, 0.14, 0.01, '#3a3a40', 0, 0.005, 0, 0)); const rim = mesh(new THREE.TorusGeometry(0.18, 0.008, 6, 24), toonMat('#3a3a40')); rim.rotation.x = PI / 2; rim.position.y = 0.38; g.add(rim); return g; }
function paperBall(s = 1) { const m = outline(mesh(new THREE.IcosahedronGeometry(0.045 * s, 0), toonMat('#f4f0e4')), 0.003); return m; }
function calculator(lcd) { const g = new THREE.Group(); const b = rbox(0.26, 0.05, 0.32, 0.02, '#3a3a40', 0, 0.025, 0, 0.004); g.add(b); const tilt = new THREE.Group(); tilt.position.y = 0.05; tilt.rotation.x = -0.12; g.add(tilt);
  tilt.add(plane(0.2, 0.06, glowMat('#ffffff', { map: lcd }), 0, 0.002, -0.1)); tilt.children[0].rotation.x = -PI / 2 + 0.5;
  for (let i = 0; i < 20; i++) { const k = box(0.038, 0.02, 0.034, i % 4 === 3 ? '#e87a3a' : '#e8e4dc', -0.075 + (i % 4) * 0.05, 0.01, -0.02 + Math.floor(i / 4) * 0.042, 0.002); tilt.add(k); }
  const roll = cylM(0.04, 0.04, 0.2, '#f4f0e4', 0, 0.06, -0.18, 0.003); roll.rotation.z = PI / 2; g.add(roll); const paper = plane(0.14, 0.24, toonMat('#fbf8ee', { side: THREE.DoubleSide }), 0, 0.14, -0.2); paper.rotation.x = -0.25; g.add(paper);
  return g; }
function boombox() { const g = new THREE.Group(); g.add(rbox(0.62, 0.3, 0.16, 0.03, '#2a2a30', 0, 0.15, 0, 0.006)); const handle = mesh(new THREE.TorusGeometry(0.22, 0.015, 6, 20, PI), toonMat('#2a2a30')); handle.position.set(0, 0.3, 0); g.add(outline(handle, 0.003));
  for (const s of [-1, 1]) { const sp = cylM(0.09, 0.09, 0.02, '#141418', s * 0.2, 0.14, 0.08, 0.003); sp.rotation.x = PI / 2; g.add(sp); const cn = cylM(0.03, 0.03, 0.025, '#5a5a62', s * 0.2, 0.14, 0.085, 0); cn.rotation.x = PI / 2; g.add(cn); }
  g.add(box(0.18, 0.12, 0.012, '#c8c8cc', 0, 0.16, 0.082, 0.002)); g.add(plane(0.15, 0.08, toonMat('#3a2a2a', { transparent: true, opacity: 0.9 }), 0, 0.165, 0.09));
  const reels = []; for (const s of [-1, 1]) { const r = new THREE.Group(); r.position.set(s * 0.035, 0.165, 0.092); g.add(r); const d = mesh(new THREE.CircleGeometry(0.018, 12), toonMat('#f4f0e4'), { cast: false }); r.add(d); for (let k = 0; k < 6; k++) { const tth = box(0.006, 0.012, 0.002, '#2a2a2a', Math.cos(k * PI / 3) * 0.012, Math.sin(k * PI / 3) * 0.012, 0.002, 0); tth.rotation.z = k * PI / 3; r.add(tth); } reels.push(r); }
  for (let i = 0; i < 5; i++) g.add(box(0.03, 0.018, 0.02, '#8a8a90', -0.06 + i * 0.03, 0.29, 0.03, 0.001));
  g.add(cylM(0.004, 0.004, 0.4, '#c8c8cc', 0.26, 0.45, -0.04, 0, 6)); g.userData.reels = reels; return g; }
function laptop(map) { const g = new THREE.Group(); g.add(rbox(0.38, 0.02, 0.26, 0.01, '#b8bcc4', 0, 0.01, 0, 0.003)); g.add(plane(0.3, 0.14, toonMat('#2a2a30'), 0, 0.021, 0.02)); g.children.at(-1).rotation.x = -PI / 2;
  const lid = new THREE.Group(); lid.position.set(0, 0.02, -0.13); lid.rotation.x = -0.32; g.add(lid); lid.add(rbox(0.38, 0.25, 0.012, 0.01, '#b8bcc4', 0, 0.125, 0, 0.003)); const sc = plane(0.34, 0.21, glowMat('#ffffff', { map }), 0, 0.127, 0.007); lid.add(sc); g.userData.screen = sc; return g; }
// a generic golden statuette (not any real award): a gold star on a column over a film reel
function statuette() { const g = new THREE.Group(), gold = toonMat('#f0c040'); g.add(cylM(0.06, 0.07, 0.06, '#1a1a1a', 0, 0.03, 0, 0.003)); const reel = cylM(0.055, 0.055, 0.025, gold, 0, 0.08, 0, 0.003); reel.rotation.x = PI / 2; g.add(reel);
  for (let k = 0; k < 5; k++) { const h = mesh(new THREE.CircleGeometry(0.012, 10), toonMat('#a87a20'), { cast: false }); h.position.set(Math.cos(k * 1.257) * 0.032, 0.08 + Math.sin(k * 1.257) * 0.032, 0.014); g.add(h); }
  g.add(cylM(0.012, 0.018, 0.16, gold, 0, 0.17, 0, 0.003)); const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2 + PI / 2, r = k % 2 ? 0.032 : 0.075; k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const st = outline(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.022, bevelEnabled: false }), gold), 0.004); st.position.set(0, 0.31, -0.011); g.add(st); return g; }
function projectorBox() { const g = new THREE.Group(); g.add(box(0.5, 0.45, 0.9, '#5a6a7a', 0, 0, 0, 0.01)); const lens = cylM(0.09, 0.08, 0.3, '#1a1a1e', 0, 0, -0.58, 0.006); lens.rotation.x = PI / 2; g.add(lens);
  const reels = []; for (const [y, z] of [[0.62, 0.25], [0.62, -0.25]]) { const r = new THREE.Group(); r.position.set(0.3, y, z); g.add(r); const d = cylM(0.3, 0.3, 0.04, '#9aa0a8', 0, 0, 0, 0.006); d.rotation.z = PI / 2; r.add(d); for (let k = 0; k < 3; k++) { const sp = box(0.05, 0.5, 0.04, '#5a6068', 0.025, 0, 0, 0); sp.rotation.x = k * PI / 3; r.add(sp); } reels.push(r); }
  g.userData.reels = reels; return g; }
function cinemaSeat(col = '#8a1a22') { const g = new THREE.Group(); g.add(rbox(0.56, 0.12, 0.5, 0.04, col, 0, 0.42, 0, 0.004)); g.add(rbox(0.56, 0.7, 0.12, 0.05, col, 0, 0.78, -0.25, 0.005));
  for (const s of [-1, 1]) g.add(box(0.06, 0.62, 0.5, '#2a2a30', s * 0.31, 0.31, -0.02, 0.003)); return g; }
function makeCar({ paint = '#7a1e26' } = {}) {
  const g = new THREE.Group(), P = toonMat(paint), glass = toonMat('#2a3a4a', { transparent: true, opacity: 0.55, depthWrite: false });
  const L = 4.5, Wd = 1.76; g.add(rbox(Wd, 0.6, L, 0.18, P, 0, 0.62, 0, 0.016)); const cab = rbox(Wd - 0.14, 0.55, 2.3, 0.2, P, 0, 1.15, -0.25, 0.014); g.add(cab);
  for (const s of [-1, 1]) { const w = plane(2.0, 0.42, glass, s * (Wd / 2 - 0.065), 1.17, -0.25); w.rotation.y = s * PI / 2; g.add(w); }
  { const w = plane(1.5, 0.45, glass, 0, 1.15, 0.92); w.rotation.x = -0.4; g.add(w); const w2 = plane(1.5, 0.45, glass, 0, 1.15, -1.42); w2.rotation.x = 0.4; w2.rotation.y = PI; g.add(w2); }
  for (const s of [-1, 1]) { const hl = mesh(new THREE.CircleGeometry(0.11, 16), glowMat('#fff4d0'), { cast: false }); hl.position.set(s * 0.62, 0.7, L / 2 + 0.012); g.add(hl); const tl2 = plane(0.3, 0.1, glowMat('#ff3a2a'), s * 0.62, 0.75, -L / 2 - 0.012); tl2.rotation.y = PI; g.add(tl2); }
  for (const [x, z] of [[-1, 1.4], [1, 1.4], [-1, -1.4], [1, -1.4]]) { const tyre = cylM(0.32, 0.32, 0.22, '#1a1a1e', x * 0.8, 0.32, z, 0.008); tyre.rotation.z = PI / 2; g.add(tyre); }
  return g; }
function tvCamera() { const g = new THREE.Group(); g.add(cylM(0.35, 0.4, 0.12, '#3a3a40', 0, 0.06, 0, 0.006)); g.add(cylM(0.07, 0.08, 1.2, '#5a5a62', 0, 0.7, 0, 0.004));
  const head = new THREE.Group(); head.position.y = 1.4; g.add(head); head.add(box(0.36, 0.4, 0.7, '#4a4a52', 0, 0, 0, 0.008)); const lens = cylM(0.12, 0.1, 0.4, '#1a1a1e', 0, 0, 0.5, 0.006); lens.rotation.x = PI / 2; head.add(lens);
  head.add(box(0.3, 0.24, 0.05, '#1a1a1e', 0, 0.05, -0.37, 0.004)); const tally = ball(0.04, glowMat('#ff2a2a'), 0, 0.26, 0.2, 0.003); head.add(tally);
  for (const s of [-1, 1]) { const hb = cylM(0.015, 0.015, 0.6, '#2a2a30', s * 0.3, -0.05, -0.55, 0.002); hb.rotation.x = 1.2; head.add(hb); } g.userData.tally = tally; return g; }
function parCan(col) { const g = new THREE.Group(); const c = cylM(0.14, 0.12, 0.34, '#1a1a1e', 0, 0, 0, 0.005); c.rotation.x = PI / 2; g.add(c); const f = mesh(new THREE.CircleGeometry(0.12, 16), glowMat(col), { cast: false }); f.position.z = 0.175; g.add(f);
  g.add(rod([0, 0.15, 0], [0, 0.3, 0], 0.012, '#2a2a30')); return g; }
// a light beam (additive cone), apex at the origin pointing down -y, length L, radius r
function beam(L, r, col = '#fff4d8', op = 0.1) { const geo = new THREE.ConeGeometry(r, L, 24, 1, true); geo.translate(0, -L / 2, 0);
  return mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), { cast: false }); }
// the insert hand with a marker (the board)
function markerHand(sleeve, skin) { const g = new THREE.Group(); const sl = cylM(0.075, 0.07, 0.6, sleeve, 0, 0, -0.32, 0.006); sl.rotation.x = PI / 2; g.add(sl);
  g.add(rbox(0.15, 0.08, 0.17, 0.035, skin, 0, 0, 0.02, 0.005)); const mk = cylM(0.016, 0.016, 0.16, '#2a4ab8', 0.0, -0.02, 0.12, 0.003); mk.rotation.x = PI / 2 - 0.5; g.add(mk); const cap = cylM(0.01, 0.006, 0.02, '#1a1a1a', 0.0, -0.06, 0.19, 0); cap.rotation.x = PI / 2 - 0.5; g.add(cap);
  for (let i = 0; i < 3; i++) { const f = cylM(0.017, 0.016, 0.07, skin, -0.04 + i * 0.03, -0.01, 0.1, 0.003); f.rotation.x = PI / 2; g.add(f); } return g; }
function neckScarf(c, map) { const g = new THREE.Group(), m = toonMat('#ffffff', { map }); const r = mesh(new THREE.TorusGeometry(0.2, 0.07, 10, 24), m); r.rotation.x = PI / 2; r.position.set(0, 0.68, 0.02); g.add(outline(r, 0.008));
  for (const [x, rz] of [[0.08, 0.15], [0.16, -0.1]]) { const e = rbox(0.12, 0.34, 0.04, 0.02, m, x, 0.5, 0.2, 0.006); e.rotation.z = rz; e.rotation.x = -0.15; g.add(e); }
  c.torso.add(g); g.visible = false; return g; }

export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { studio: V(0, 0, 0), tv: V(-3000, 0, 0), home: V(3000, 0, 0), meet: V(0, 0, -3000), anim: V(0, 0, 3000), screen: V(-3000, 0, 3000), office: V(3000, 0, 3000),
    street: V(-3000, 0, -3000), gala: V(3000, 0, -3000), modern: V(0, 0, 6000) };
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const loc = (s, v) => [v.x - O[s].x, v.y - O[s].y, v.z - O[s].z];
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const S = makeCamera(ctx, W3);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, handOf, place, crowd, cast, seatY, holdIn, holdBoth } = P;
  const hl = (s, c) => loc(s, headW(c));
  // explicit framings (pos, look in set-local metres)
  const PL = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll, meta: { r: 90, size: 'ws', yaw: Math.atan2(pos[0] - look[0], pos[2] - look[2]), pitch: Math.asin(Math.max(-1, Math.min(1, (pos[1] - look[1]) / Math.max(1e-6, Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]))))), sx: 0.5, sy: 0.5, T: look, d: Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]) } });

  // ---------------------------------------------------------------- sky (the street at night)
  const sky = K.sky(scene, {});
  const follow = (o, off, face = false) => { o.onBeforeRender = (r, sc, cam) => { const f = off(); o.position.set(cam.position.x + f[0], cam.position.y + f[1], cam.position.z + f[2]); if (face) o.lookAt(cam.position); o.updateMatrixWorld(); }; o.frustumCulled = false; return o; };
  const starsM = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 1500 }, (_, i) => { const k = Math.floor(i / 3), a = hash(k, 1) * PI * 2, e = 0.1 + hash(k, 2) * 1.3; return [Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500][i % 3]; }), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7 }));
  starsM.frustumCulled = false; starsM.onBeforeRender = (r, sc, cam) => { starsM.position.copy(cam.position); starsM.updateMatrixWorld(); }; scene.add(starsM);
  const nightSky = (cols) => () => { sky.visible = true; sky.setColors(cols.top, cols.mid, cols.hor); starsM.visible = true; };
  const indoor = () => { sky.visible = false; starsM.visible = false; };
  void follow;

  // ---------------------------------------------------------------- effects: sprite and light pools, dynamic canvases
  const TEX = Object.fromEntries(['star', 'q', 'excl', 'note', 'sweat', 'tear', 'glow', 'spark', 'conf', 'wave', 'ring', 'puff', 'bill', 'drop', 'haha', 'heart', 'paper', 'page', 'sigh'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 220 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; return s; };
  const LIGHTS = Array.from({ length: 4 }, () => { const L = new THREE.PointLight('#ffb060', 0, 60, 1.2); scene.add(L); return L; });
  let nLight = 0;
  const light = (pos, col, I, dist = 30, decay = 1.2) => { const L = LIGHTS[nLight++ % LIGHTS.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const ptLight = (root, pos, col, I, dist, decay = 1.4) => { const L = new THREE.PointLight(col, I, dist, decay); L.position.set(...pos); L.castShadow = false; root.add(L); return L; };
  const swapMats = []; // emissive materials switched on/off per shot (reset in frame)
  const lamp = (mat, on) => { mat.color.set(on ? mat.userData.on : mat.userData.off); };
  const switchable = (on, off) => { const m = glowMat(on); m.userData = { on, off }; swapMats.push(m); return m; };

  // ================================================================ the recording studio, 1997: the booth (foam, a condenser mic with a pop filter, a music
  // stand with the script, storyboards, a calendar, the ogre maquette on a pedestal, a pendant over the mic) behind a big
  // window; the control room (the console with its meters, a reel-to-reel, a rack, speakers, the session board, gold
  // records, a couch, a little table with a boombox)
  const st = G.studio;
  const FAR = [0, -1.85], MAQ = [1.2, -1.95], MIC = [0, -1.22], STAND = [0.6, -0.92], TECH = [0.05, 1.95], BOARD = [3.12, 1.55, 2.25], BOX = [-1.85, 2.45];
  const boardD = dyn(720, 500), meterD = dyn(512, 32);
  let micG, popG, boomM, goose, hangPh, maq, maq2, tapeM, boomboxG, recMat, pendant, pendantBeam, boothBulb, maqSpot = [], blanket, mugP0;
  {
    const booth = K.room({ open: ['front'], w: 4.0, d: 2.6, h: 2.7, wall: 'plaster', wallColor: '#4a4250', floor: 'carpet', floorColor: '#5a3a4a', seed: 31 }); booth.group.position.z = -1.3; st.add(booth.group);
    const ctl = K.room({ open: ['back'], w: 6.4, d: 4.4, h: 2.7, wall: 'wood', wallColor: '#6a4a34', floor: 'carpet', floorColor: '#30303a', seed: 33 }); ctl.group.position.z = 2.2; st.add(ctl.group);
    const foam = tex(256, 256, foamDraw); foam.wrapS = foam.wrapT = THREE.RepeatWrapping;
    const foamPanel = (w, h, x, y, z, ry) => { const t = foam.clone(); t.repeat.set(w / 0.6, h / 0.6); t.needsUpdate = true; const m = box(w, h, 0.07, toonMat('#ffffff', { map: t }), x, y, z, 0.006); m.rotation.y = ry; st.add(m); return m; };
    foamPanel(1.3, 1.7, 1.2, 1.45, -2.52, 0); foamPanel(1.3, 1.7, -1.35, 1.45, -2.52, 0);
    for (const s of [-1, 1]) { foamPanel(1.0, 1.5, s * 1.93, 1.45, -1.75, -s * PI / 2); }
    for (let i = 0; i < 9; i++) st.add(box(0.06, 1.5, 0.08 + 0.06 * hash(i, 2), '#8a5a3a', 1.93, 1.45, -0.95 + i * 0.09 - 0.1, 0.002)); // a wooden diffuser by the window
    // the glass wall between the booth and the control room
    const wm = toonMat('#3e3028');
    for (const [w, h, x, y] of [[1.9, 2.7, -2.25, 1.35], [1.9, 2.7, 2.25, 1.35], [2.6, 0.95, 0, 0.475], [2.6, 0.6, 0, 2.4]]) { const m = mesh(new THREE.BoxGeometry(w, h, 0.22), wm); m.position.set(x, y, 0); st.add(outline(m, 0.008)); }
    for (const [w, h, x, y] of [[2.66, 0.07, 0, 0.98], [2.66, 0.07, 0, 2.08], [0.07, 1.16, -1.3, 1.53], [0.07, 1.16, 1.3, 1.53]]) st.add(box(w, h, 0.26, '#1e1814', x, y, 0, 0.004));
    const streak = tex(256, 128, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,0.16)'; for (const [x, w] of [[0.18, 0.08], [0.32, 0.03], [0.7, 0.05]]) { c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * (x + w), 0); c.lineTo(W * (x + w - 0.2), H); c.lineTo(W * (x - 0.2), H); c.fill(); } });
    st.add(plane(2.58, 1.12, new THREE.MeshBasicMaterial({ color: '#c8e0f0', map: streak, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }), 0, 1.53, 0.02));
    // the condenser mic: the stand (tripod and pole), the boom and the pop filter (placed per singer by micAt)
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.3; st.add(rod([STAND[0], 0.1, STAND[1]], [STAND[0] + Math.sin(a) * 0.3, 0.01, STAND[1] + Math.cos(a) * 0.3], 0.012, '#1a1a1e')); }
    st.add(cylM(0.014, 0.014, 1.4, '#1a1a1e', STAND[0], 0.78, STAND[1], 0.003)); st.add(cylM(0.024, 0.024, 0.05, '#3a3a40', STAND[0], 1.47, STAND[1], 0.003));
    boomM = cylM(0.011, 0.011, 1, '#1a1a1e', 0, 0, 0, 0.003, 8); st.add(boomM); goose = cylM(0.006, 0.006, 1, '#1a1a1e', 0, 0, 0, 0.002, 6); st.add(goose);
    micG = condMic(); st.add(micG); popG = popFilter(); st.add(popG);
    hangPh = phonesHang(); hangPh.position.set(STAND[0] - 0.03, 1.32, STAND[1] + 0.02); hangPh.rotation.y = 0.6; st.add(hangPh);
    { const ms = musicStand(tex(256, 340, scriptDraw)); ms.position.set(-0.62, 0, -1.3); ms.rotation.y = Math.atan2(FAR[0] + 0.62, FAR[1] + 1.3); st.add(ms); }
    // a little side table: a pile of scripts, water, the mug
    { const tb = new THREE.Group(); tb.position.set(-1.3, 0, -1.95); st.add(tb); tb.add(cylM(0.26, 0.26, 0.04, '#5a3a24', 0, 0.68, 0, 0.004)); tb.add(cylM(0.03, 0.03, 0.66, '#2a2a2e', 0, 0.34, 0, 0.003)); tb.add(cylM(0.18, 0.2, 0.03, '#2a2a2e', 0, 0.015, 0, 0.003));
      for (let i = 0; i < 6; i++) { const p = box(0.22, 0.012, 0.3, '#f4f0e4', -0.06, 0.71 + i * 0.013, -0.02, 0.002); p.rotation.y = (hash(i, 7) - 0.5) * 0.3; tb.add(p); }
      tb.add(cylM(0.035, 0.035, 0.2, toonMat('#a8d8f0', { transparent: true, opacity: 0.6 }), 0.13, 0.8, 0.08, 0.002)); tb.add(cylM(0.02, 0.02, 0.03, '#2a6ab8', 0.13, 0.915, 0.08, 0)); }
    mugP0 = [-1.18, 0.7, -1.8];
    // the stool, the storyboards on a corkboard, the calendar, the clock
    { const sg = new THREE.Group(); sg.position.set(-1.45, 0, -0.55); st.add(sg); sg.add(cylM(0.2, 0.2, 0.05, '#2a2a30', 0, 0.68, 0, 0.004)); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; sg.add(rod([0, 0.66, 0], [Math.sin(a) * 0.22, 0, Math.cos(a) * 0.22], 0.014, '#8a8a92')); } }
    st.add(box(1.25, 0.95, 0.04, '#b8865a', 0.0, 1.62, -2.55, 0.006));
    for (let i = 0; i < 6; i++) { const x = -0.4 + (i % 3) * 0.4, y = 1.84 - Math.floor(i / 3) * 0.44; const p = plane(0.34, 0.36, toonMat('#ffffff', { map: tex(192, 200, panelDraw(i)) }), x, y, -2.525); p.rotation.z = (hash(i, 3) - 0.5) * 0.06; st.add(p); st.add(ball(0.012, '#e83a2a', x, y + 0.16, -2.52, 0)); }
    { const cal = plane(0.46, 0.6, toonMat('#ffffff', { map: tex(300, 390, calDraw) }), -1.93, 1.62, -0.72); cal.rotation.y = PI / 2; st.add(cal); st.add(box(0.03, 0.62, 0.48, '#c8c8c8', -1.95, 1.62, -0.72, 0.002)); }
    // the ogre maquette on its pedestal, beside the mic (and its twin, only for the end)
    st.add(box(0.42, 1.0, 0.42, '#26232a', MAQ[0], 0.5, MAQ[1], 0.008)); st.add(box(0.46, 0.04, 0.46, '#3a3640', MAQ[0], 1.02, MAQ[1], 0.004));
    maq = ogreMaq(0); maq.scale.setScalar(1.15); maq.position.set(MAQ[0], 1.04, MAQ[1]); maq.rotation.y = -0.45; st.add(maq);
    maq2 = ogreMaq(1); maq2.scale.setScalar(1.15); st.add(maq2); maq2.visible = false;
    // the pendant over the mic (bulb + glowing shade), its light and a soft beam
    { const pl = K.lamp(st, { kind: 'pendant', x: 0.05, y: 2.45, z: -1.45, drop: 0.25, shade: '#2a2a30', light: { intensity: 1.6, distance: 4.5 } }); pendant = pl.light; boothBulb = pl.bulb;
      pendantBeam = beam(2.2, 0.75, '#ffe8c0', 0.07); pendantBeam.position.set(0.05, 2.33, -1.45); st.add(pendantBeam); }
    for (const s of [0, 1]) { const b = beam(1.4, 0.42, '#ffe0b0', 0.0); st.add(b); maqSpot.push(b); }
    // a tartan blanket hung on the back wall (the Scottish take only)
    blanket = plane(1.7, 1.25, toonMat('#ffffff', { map: (() => { const t = tex(256, 256, tartanDraw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1.5); return t; })(), side: THREE.DoubleSide }), 0, 1.55, -2.45); st.add(blanket); blanket.visible = false;

    // ---- the control room
    const cd = consoleDesk(meterD.tex); cd.position.set(0, 0, 1.05); st.add(cd);
    { const ch = deskChair('#1e1e26'); ch.position.set(TECH[0], 0, TECH[1]); ch.rotation.y = PI; st.add(ch); }
    for (const s of [-1, 1]) { const sp = speakerBox(1.0); sp.position.set(s * 1.75, 0, 0.55); sp.rotation.y = Math.atan2(TECH[0] - s * 1.75, TECH[1] - 0.55); st.add(sp); }
    tapeM = tapeMachine(); tapeM.position.set(-2.55, 0, 1.25); tapeM.rotation.y = PI / 2; st.add(tapeM);
    { const rk = new THREE.Group(); rk.position.set(-2.75, 0, 3.0); rk.rotation.y = PI / 2; st.add(rk); rk.add(box(0.7, 1.7, 0.55, '#1a1a20', 0, 0.85, 0, 0.008));
      for (let i = 0; i < 9; i++) { rk.add(box(0.62, 0.13, 0.02, '#2e2e36', 0, 0.3 + i * 0.16, 0.28, 0.002)); for (let k = 0; k < 4; k++) rk.add(plane(0.025, 0.025, glowMat(['#4aff6a', '#ffd43b', '#ff4a3a', '#4ad0ff'][(i + k) % 4]), -0.22 + k * 0.06, 0.3 + i * 0.16, 0.295)); } }
    { const so = sofa('#5a2a2a', 2.2); so.position.set(0.4, 0, 3.75); so.rotation.y = PI; st.add(so); }
    for (let i = 0; i < 3; i++) { const fr = box(0.5, 0.62, 0.03, '#1a1a1a', -1.1 + i * 0.75, 1.75, 4.32, 0.004); st.add(fr); const pl = plane(0.44, 0.56, toonMat('#ffffff', { map: tex(160, 200, goldRecDraw) }), -1.1 + i * 0.75, 1.75, 4.3); pl.rotation.y = PI; st.add(pl); }
    // the session board on the right wall
    { st.add(box(0.05, 1.32, 1.92, '#b8bcc4', BOARD[0] + 0.03, BOARD[1], BOARD[2], 0.006)); const b = plane(1.8, 1.25, toonMat('#ffffff', { map: boardD.tex }), BOARD[0], BOARD[1], BOARD[2]); b.rotation.y = -PI / 2; st.add(b);
      st.add(box(0.1, 0.04, 1.6, '#8a8a92', BOARD[0] - 0.04, BOARD[1] - 0.66, BOARD[2], 0.003)); }
    // a little table with the boombox and a desk lamp
    { const tb = new THREE.Group(); tb.position.set(BOX[0], 0, BOX[1]); st.add(tb); tb.add(box(0.9, 0.05, 0.55, '#5a3a24', 0, 0.62, 0, 0.004)); for (const x of [-1, 1]) for (const z of [-1, 1]) tb.add(box(0.04, 0.6, 0.04, '#3a2418', x * 0.4, 0.3, z * 0.22, 0.002));
      boomboxG = boombox(); boomboxG.position.set(0.05, 0.645, 0.02); boomboxG.rotation.y = 0.3; tb.add(boomboxG); for (let i = 0; i < 3; i++) tb.add(box(0.07, 0.11, 0.012, ['#c8322a', '#2a4ab8', '#e8c040'][i], -0.32 + i * 0.03, 0.7, 0.12, 0.002)); }
    K.lamp(st, { kind: 'desk', x: BOX[0] - 0.3, y: 0.645, z: BOX[1] - 0.12, light: { intensity: 0.7, distance: 3 } });
    K.lamp(st, { kind: 'floor', x: 2.7, y: 0, z: 3.9, light: { intensity: 0.6, distance: 4 } });
    { const pl = new THREE.Group(); pl.position.set(2.75, 0, 0.45); st.add(pl); pl.add(cylM(0.18, 0.14, 0.36, '#8a5a3a', 0, 0.18, 0, 0.004)); for (let i = 0; i < 6; i++) { const l = mesh(new THREE.ConeGeometry(0.12, 0.8, 6), toonMat('#3a7a3a')); l.position.set(Math.cos(i) * 0.1, 0.72, Math.sin(i) * 0.1); l.rotation.set(Math.cos(i) * 0.5, 0, -Math.sin(i) * 0.5); pl.add(l); } }
    // the red sign over the window: GRABANDO
    recMat = switchable('#ffffff', '#5a3a3a'); recMat.map = tex(320, 80, glowSign('GRABANDO', '#ff4a3a')); { st.add(box(0.86, 0.26, 0.1, '#1a1a1a', 0, 2.38, 0.16, 0.004)); st.add(plane(0.8, 0.2, recMat, 0, 2.38, 0.215)); }
    ptLight(st, [0, 2.3, 2.0], '#ffd8a8', 1.2, 6); ptLight(st, [0, 1.0, 0.6], '#9ab8ff', 0.4, 3);
  }
  // put the mic in front of a mouth at height y (the grille at the mouth, the pop filter between)
  function micAt(y, z = MIC[1]) {
    const M = V(MIC[0], y, z); micG.position.set(M.x, M.y - 0.09, M.z); micG.rotation.y = 0.2;
    const top = V(STAND[0], 1.48, STAND[1]), end = V(M.x + 0.11, M.y - 0.13, M.z), d = end.clone().sub(top);
    boomM.position.copy(top).addScaledVector(d, 0.5); boomM.scale.set(1, d.length(), 1); boomM.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    const pf = V(M.x, M.y, M.z - 0.12); popG.position.copy(pf); popG.rotation.set(0, 0, 0);
    const g0 = V(STAND[0], 1.4, STAND[1]), g1 = pf.clone().add(V(0.075, -0.02, 0)), dg = g1.clone().sub(g0);
    goose.position.copy(g0).addScaledVector(dg, 0.5); goose.scale.set(1, dg.length(), 1); goose.quaternion.setFromUnitVectors(V(0, 1, 0), dg.normalize());
  }
  micAt(1.53);

  // ================================================================ the TV comedy stage, mid 90s: a stage with a painted night skyline, a sketch sofa, a
  // lighting truss with coloured cans, an APLAUSOS sign, the studio audience on risers and a pedestal camera with its tally
  const tv = G.tv;
  const FTV = [0, -1.5], TVY = 0.35;
  let tvCam, applause;
  {
    tv.add(flat(40, 40, '#16162a', 0, 0, 0));
    tv.add(box(8, TVY, 4.6, '#2a2a5a', 0, TVY / 2, -2.3, 0.012)); tv.add(plane(8, 0.06, glowMat('#ff4ab0'), 0, TVY - 0.04, 0.012));
    { const ft = K.floorTex('boards', '#3a3a7a', 12); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4, 2); tv.add(flat(7.9, 4.5, toonMat('#ffffff', { map: ft }), 0, TVY + 0.005, -2.3)); }
    tv.add(plane(11, 5.4, glowMat('#ffffff', { map: tex(1024, 512, tvBackDraw) }), 0, TVY + 2.7, -4.55));
    for (const s of [-1, 1]) { const fl = box(0.2, 3.6, 2.2, s < 0 ? '#c8322a' : '#2a8ab8', s * 3.9, TVY + 1.8, -3.0, 0.01); tv.add(fl); tv.add(box(0.22, 2.2, 0.9, '#f4e8c8', s * 3.9, TVY + 1.1, -2.5, 0.006)); }
    { const so = sofa('#e8a03a', 1.8); so.position.set(1.7, TVY, -3.5); tv.add(so); const lp = K.lamp(tv, { kind: 'floor', x: 2.9, y: TVY, z: -3.7, light: false }); void lp; }
    tv.add(box(9.4, 0.2, 0.2, '#3a3a40', 0, 5.4, -1.2, 0.004)); tv.add(box(9.4, 0.2, 0.2, '#3a3a40', 0, 5.4, 1.8, 0.004));
    for (let i = 0; i < 7; i++) { const x = -3.6 + i * 1.2, cp = parCan(['#ff4ab0', '#ffd43b', '#4ad0ff', '#ffffff', '#4ad0ff', '#ffd43b', '#ff4ab0'][i]); cp.position.set(x, 5.1, -1.2); cp.lookAt(W3('tv', x * 0.3, 0.6, -2.0).sub(O.tv).add(V(0, 0, 0))); tv.add(cp); }
    for (let i = 0; i < 3; i++) { const b = beam(5.2, 1.1, ['#ff8ad0', '#ffe8a0', '#8ad8ff'][i], 0.06); b.position.set(-2.4 + i * 2.4, 5.0, -1.2); b.rotation.z = (i - 1) * -0.3; b.rotation.x = -0.12; tv.add(b); }
    // the audience risers (z 2..5)
    for (let r = 0; r < 3; r++) { tv.add(box(8, 0.3 + r * 0.3, 0.9, '#3a2a3a', 0, (0.3 + r * 0.3) / 2, 2.6 + r * 0.9, 0.006)); for (let k = 0; k < 7; k++) tv.add(rbox(0.6, 0.12, 0.45, 0.04, '#8a1a2a', -3 + k * 1.0, 0.36 + r * 0.3, 2.55 + r * 0.9, 0.003)); }
    applause = switchable('#ffffff', '#4a2a2a'); applause.map = tex(512, 128, glowSign('APLAUSOS', '#ff3a3a'));
    tv.add(box(2.4, 0.6, 0.12, '#1a1a1a', 0, 3.6, 1.2, 0.006)); tv.add(plane(2.3, 0.5, applause, 0, 3.6, 1.13)); tv.children.at(-1).rotation.y = PI;
    tv.add(rod([-0.9, 3.9, 1.2], [-0.9, 5.4, 1.2], 0.01, '#3a3a40')); tv.add(rod([0.9, 3.9, 1.2], [0.9, 5.4, 1.2], 0.01, '#3a3a40'));
    tvCam = tvCamera(); tvCam.position.set(2.3, 0, 1.0); tvCam.rotation.y = Math.atan2(0 - 2.3, -1.6 - 1.0); tv.add(tvCam);
    { const c2 = tvCamera(); c2.position.set(-2.6, 0, 0.8); c2.rotation.y = Math.atan2(0 + 2.6, -1.6 - 0.8); tv.add(c2); }
    for (let i = 0; i < 6; i++) { const cb = mesh(new THREE.TorusGeometry(0.3 + 0.08 * hash(i, 2), 0.02, 6, 24), toonMat('#0e0e0e')); cb.rotation.x = PI / 2; cb.position.set(-3 + 6 * hash(i, 3), 0.02, 0.3 + 1.2 * hash(i, 4)); tv.add(cb); }
    ptLight(tv, [0, 3.2, 0.2], '#ffe8d0', 2.6, 9); ptLight(tv, [-2.5, 2.5, -2.4], '#ff8ad0', 1.4, 6); ptLight(tv, [2.5, 2.5, -2.4], '#8ad8ff', 1.4, 6);
  }

  // ================================================================ your living room, 1998: sunny window, a sofa, a cordless phone on the side table, the
  // shelf with the framed photo, a CRT on a stand, a hockey stick and a pennant on the wall, a rug, a lamp, plants
  const hm = G.home;
  const YH = [1.45, -0.95], PHOTO = [-2.82, 1.3, -0.2];
  let homeRoom, phoneBase;
  {
    homeRoom = K.room({ open: [], w: 6, d: 5, h: 2.8, wall: 'wallpaper', wallColor: '#d8c89a', floor: 'boards', floorColor: '#9a6a40', seed: 41, window: { wall: 'back', x: -0.9, y: 1.55, w: 1.9, h: 1.45, view: 'day', light: 1.8, curtains: '#c88a4a' }, door: { wall: 'right', x: 1.4 } }); hm.add(homeRoom.group);
    { const rg = tex(256, 192, (c, W, H) => { c.fillStyle = '#7a3a2a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8c870'; c.lineWidth = 8; c.strokeRect(12, 12, W - 24, H - 24); c.strokeStyle = '#2e4a6a'; c.lineWidth = 5; c.strokeRect(28, 28, W - 56, H - 56); }); hm.add(flat(3.0, 2.2, toonMat('#ffffff', { map: rg }), 0.5, 0.012, -0.7)); }
    { const so = sofa('#6a7a4a', 2.2); so.position.set(0.4, 0, -1.75); hm.add(so); hm.add(rbox(0.4, 0.36, 0.14, 0.06, '#e8c040', -0.4, 0.62, -1.9, 0.004)); }
    { const ct = new THREE.Group(); ct.position.set(0.4, 0, -0.55); hm.add(ct); ct.add(box(1.1, 0.06, 0.6, '#6a4428', 0, 0.42, 0, 0.004)); for (const x of [-1, 1]) for (const z of [-1, 1]) ct.add(box(0.05, 0.4, 0.05, '#5a3a22', x * 0.5, 0.2, z * 0.25, 0.002));
      for (let i = 0; i < 3; i++) { const m = box(0.22, 0.012, 0.3, ['#c83a3a', '#2a6ab8', '#f4f0e4'][i], -0.25 + i * 0.12, 0.456 + i * 0.012, 0.02, 0.002); m.rotation.y = (i - 1) * 0.3; ct.add(m); } ct.add(cylM(0.045, 0.04, 0.1, '#f4f4f0', 0.35, 0.5, 0.05, 0.002)); }
    { const sd = new THREE.Group(); sd.position.set(2.05, 0, -1.85); hm.add(sd); sd.add(box(0.55, 0.6, 0.5, '#6a4428', 0, 0.3, 0, 0.006)); phoneBase = phone90(); phoneBase.position.set(-0.08, 0.6, 0.06); phoneBase.rotation.y = -0.4; sd.add(phoneBase); }
    K.lamp(hm, { kind: 'desk', x: 2.18, y: 0.6, z: -1.95, light: { intensity: 0.5, distance: 3 } });
    // the bookcase on the left wall with the framed photo
    { const bc = new THREE.Group(); bc.position.set(-2.82, 0, -0.2); bc.rotation.y = PI / 2; hm.add(bc); bc.add(box(1.6, 2.1, 0.36, '#5a3a22', 0, 1.05, 0, 0.008));
      for (let r = 0; r < 4; r++) { bc.add(box(1.5, 0.03, 0.34, '#6a4428', 0, 0.3 + r * 0.5, 0.02, 0.002)); if (r === 2) continue; for (let i = 0; i < 10; i++) bc.add(box(0.06 + 0.03 * hash(i, r), 0.3 + 0.08 * hash(i, r + 3), 0.24, ['#8a2a2a', '#2a4a6a', '#c8a040', '#3a5a3a', '#6a3a6a'][(i + r) % 5], -0.65 + i * 0.13, 0.3 + r * 0.5 + 0.17, 0.04, 0.002)); }
      const fr = new THREE.Group(); fr.position.set(0.05, 1.3 + 0.2, 0.06); fr.rotation.x = -0.12; bc.add(fr); fr.add(box(0.48, 0.38, 0.03, '#c8a040', 0, 0, 0, 0.004)); fr.add(plane(0.4, 0.3, toonMat('#ffffff', { map: tex(320, 240, photoDraw) }), 0, 0, 0.017));
      bc.add(cylM(0.06, 0.05, 0.16, '#3a7a5a', -0.5, 1.4, 0.04, 0.003)); bc.add(ball(0.1, '#3a8a3a', -0.5, 1.55, 0.04, 0.004)); }
    // the TV on its stand, the hockey stick and a maple-leaf pennant, a plant, a floor lamp
    { const tvs = new THREE.Group(); tvs.position.set(-2.1, 0, -1.9); tvs.rotation.y = 0.6; hm.add(tvs); tvs.add(box(0.9, 0.5, 0.5, '#3a2a1e', 0, 0.25, 0, 0.006)); const t = crt(tex(256, 192, (c, W, H) => { c.fillStyle = '#1a2a3a'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1); }), { col: '#2a2a2e', kb: false }); t.position.set(0, 0.5, 0); t.scale.setScalar(1.3); tvs.add(t); }
    { const ws = new THREE.Group(); ws.position.set(1.6, 0, -2.44); hm.add(ws); const st2 = rod([-0.35, 0.9, 0.06], [0.3, 2.1, 0.06], 0.02, '#a87a4a'); ws.add(st2); ws.add(box(0.28, 0.08, 0.05, '#1a1a1a', -0.42, 0.85, 0.07, 0.003));
      const pen = new THREE.Shape(); pen.moveTo(0, 0); pen.lineTo(0.7, 0.16); pen.lineTo(0, 0.32); pen.closePath(); const pm = mesh(new THREE.ShapeGeometry(pen), toonMat('#ffffff', { map: tex(256, 128, mapleDraw), side: THREE.DoubleSide }), { cast: false }); pm.position.set(-0.05, 1.55, 0.04); ws.add(pm); }
    { const pl = new THREE.Group(); pl.position.set(-1.9, 0, 1.9); hm.add(pl); pl.add(cylM(0.2, 0.16, 0.4, '#b8603a', 0, 0.2, 0, 0.004)); for (let i = 0; i < 7; i++) { const l = mesh(new THREE.ConeGeometry(0.13, 0.9, 6), toonMat('#3a7a3a')); l.position.set(Math.cos(i) * 0.12, 0.8, Math.sin(i) * 0.12); l.rotation.set(Math.cos(i) * 0.5, 0, -Math.sin(i) * 0.5); pl.add(l); } }
    K.lamp(hm, { kind: 'floor', x: -0.9, y: 0, z: -2.1, light: { intensity: 0.4, distance: 4 } });
    K.wallDecor(homeRoom.decor('right'), { w: 5, h: 2.8, frames: 2, clock: true, seed: 7, avoid: [[0.6, 0, 2.2, 2.3]] });
  }

  // ================================================================ the studio's meeting room: a long table, the casting board (silhouettes, question marks),
  // a corkboard with the storyboards and your two sketches, a speakerphone, papers, coffee; a window over the city
  const mt = G.meet;
  const CORK = [-3.42, 1.55, 0.2], WORK = [-3.4, 1.6, -0.45], NOBLE = [-3.4, 1.6, 0.85];
  let meetRoom, deskPhone;
  {
    meetRoom = K.room({ open: [], w: 7, d: 5.5, h: 2.9, wall: 'plaster', wallColor: '#c8ccd0', floor: 'carpet', floorColor: '#4a5a6a', seed: 51, window: { wall: 'right', x: -0.4, y: 1.6, w: 2.6, h: 1.6, view: 'day', light: 1.5 } }); mt.add(meetRoom.group);
    mt.add(rbox(3.4, 0.07, 1.3, 0.03, '#6a4a32', 0.3, 0.74, 0.2, 0.008)); for (const x of [-1.1, 1.7]) mt.add(box(0.12, 0.72, 0.9, '#4a3424', x, 0.36, 0.2, 0.004));
    for (const [x, z, ry] of [[-0.6, -0.65, 0], [0.4, -0.65, 0], [1.3, -0.65, 0], [-0.6, 1.05, PI], [0.4, 1.05, PI], [1.3, 1.05, PI]]) { const ch = deskChair('#2a3a5a'); ch.position.set(x, 0, z); ch.rotation.y = ry; mt.add(ch); }
    for (let i = 0; i < 5; i++) { const p = box(0.22, 0.012, 0.3, '#f4f0e4', -0.4 + i * 0.5, 0.785, 0.1 + 0.2 * hash(i, 2), 0.002); p.rotation.y = (hash(i, 3) - 0.5) * 0.5; mt.add(p); mt.add(cylM(0.04, 0.035, 0.1, ['#f4f4f0', '#c83a3a'][i % 2], -0.2 + i * 0.5, 0.83, 0.5, 0.002)); }
    deskPhone = new THREE.Group(); deskPhone.position.set(1.05, 0.775, 0.55); mt.add(deskPhone); deskPhone.add(rbox(0.24, 0.06, 0.2, 0.02, '#1a1a1e', 0, 0.03, 0, 0.003)); deskPhone.add(rbox(0.12, 0.012, 0.1, 0.005, '#3a3a40', 0, 0.065, 0.03, 0));
    mt.add(cylM(0.09, 0.11, 0.26, toonMat('#a8d8f0', { transparent: true, opacity: 0.55 }), -0.8, 0.9, 0.35, 0.003));
    // the casting board on the back wall
    mt.add(box(2.5, 1.38, 0.05, '#b8bcc4', 0.6, 1.62, -2.7, 0.006)); mt.add(plane(2.4, 1.28, toonMat('#ffffff', { map: tex(960, 512, castDraw) }), 0.6, 1.62, -2.67));
    // the corkboard on the left wall: your sketches and storyboards
    { const cg = new THREE.Group(); cg.position.set(CORK[0], CORK[1], CORK[2]); cg.rotation.y = PI / 2; mt.add(cg); cg.add(box(2.7, 1.45, 0.05, '#b8865a', 0, 0, -0.03, 0.006)); cg.add(box(2.8, 1.55, 0.03, '#5a3a22', 0, 0, -0.05, 0.004));
      const sk = (draw, x, y, w, h, rz) => { const p = plane(w, h, toonMat('#ffffff', { map: tex(Math.round(400 * w / h), 400, draw) }), x, y, 0.01); p.rotation.z = rz; cg.add(p); cg.add(ball(0.014, '#e83a2a', x, y + h / 2 - 0.04, 0.02, 0)); };
      sk(workerDraw, -0.65, 0.05, 0.62, 0.86, 0.03); sk(nobleDraw, 0.65, 0.05, 0.5, 0.9, -0.025);
      for (let i = 0; i < 4; i++) sk(panelDraw(i + 2), [-1.18, 1.15, -1.18, 1.15][i], [0.4, 0.4, -0.3, -0.3][i], 0.3, 0.32, (hash(i, 9) - 0.5) * 0.1);
      cg.add(plane(0.2, 0.2, toonMat('#ffe04a'), 0.0, 0.5, 0.012)); }
    K.wallDecor(meetRoom.decor('back'), { w: 7, h: 2.9, frames: 1, posters: ['ESTRENOS'], seed: 13, avoid: [[-0.75, 0.8, 1.95, 2.4]] });
    { const pl = new THREE.Group(); pl.position.set(3.0, 0, -2.3); mt.add(pl); pl.add(cylM(0.2, 0.16, 0.4, '#8a5a3a', 0, 0.2, 0, 0.004)); for (let i = 0; i < 6; i++) { const l = mesh(new THREE.ConeGeometry(0.13, 0.9, 6), toonMat('#3a7a3a')); l.position.set(Math.cos(i) * 0.1, 0.8, Math.sin(i) * 0.1); l.rotation.set(Math.cos(i) * 0.5, 0, -Math.sin(i) * 0.5); mt.add(l); l.position.add(pl.position); } }
    ptLight(mt, [0.3, 2.6, 0.2], '#fff4e0', 0.8, 7);
  }

  // ================================================================ the animators' floor: fluorescent panels, desks with beige CRTs (the wireframe ogre and
  // its mouth shapes), cubicle partitions with drawings, a shelf of tapes ESC 12, 13..., a wall of monitors playing scenes,
  // wastebaskets full of drawings
  const an = G.anim;
  const HERO = [0, -0.7], ANIM1 = [0, 0.05], SHELF = [-4.35, 0, -0.2], WALLM = [1.7, -3.35];
  const heroD = dyn(512, 384), wallD = Array.from({ length: 9 }, () => dyn(256, 192));
  let heroCrt, animRoom;
  {
    animRoom = K.room({ open: [], w: 9, d: 7, h: 3.0, wall: 'plaster', wallColor: '#b8bcc4', floor: 'carpet', floorColor: '#3a4a5a', seed: 61 }); an.add(animRoom.group);
    for (let i = 0; i < 6; i++) { const x = -3 + (i % 3) * 3, z = -2 + Math.floor(i / 3) * 3; an.add(box(1.2, 0.05, 0.6, '#e8eaf0', x, 2.97, z, 0)); an.add(plane(1.1, 0.5, K.emissive('#f4f8ff', 1.8), x, 2.94, z)); an.children.at(-1).rotation.x = PI / 2; }
    const deskAt = (x, z, ry, map, hero) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; an.add(g); g.add(box(1.5, 0.05, 0.78, '#d8d0c0', 0, 0.74, 0, 0.006)); for (const s of [-1, 1]) g.add(box(0.05, 0.72, 0.7, '#9a9aa2', s * 0.7, 0.36, 0, 0.003));
      const c = crt(map); c.position.set(0.05, 0.79, -0.15); c.scale.setScalar(1.05); g.add(c);
      for (let i = 0; i < 3; i++) { const p = box(0.22, 0.01, 0.3, '#fbf8ee', -0.55 + i * 0.05, 0.77 + i * 0.01, 0.15, 0.002); p.rotation.y = (hash(i, x) - 0.5) * 0.4; g.add(p); }
      g.add(cylM(0.04, 0.035, 0.1, ['#c83a3a', '#2a6ab8', '#e8c040'][Math.abs(Math.round(x)) % 3], 0.55, 0.82, 0.1, 0.002));
      g.add(box(1.6, 1.4, 0.06, '#7a8a9a', 0, 0.7, -0.45, 0.006)); for (let i = 0; i < 3; i++) { const p = plane(0.28, 0.3, toonMat('#ffffff', { map: tex(160, 170, panelDraw(i + Math.abs(Math.round(x * 3)))) }), -0.5 + i * 0.5, 1.15, -0.41); p.rotation.z = (hash(i, z) - 0.5) * 0.1; g.add(p); }
      const ch = deskChair('#3a3a44'); ch.position.set(0, 0, 0.75); ch.rotation.y = PI; g.add(ch);
      const wb = wastebasket(); wb.position.set(0.85, 0, 0.35); g.add(wb); for (let i = 0; i < 5; i++) { const b = paperBall(1); b.position.set(0.85 + (hash(i, 4) - 0.5) * 0.2, 0.36 + (i > 2 ? 0.05 : 0), 0.35 + (hash(i, 5) - 0.5) * 0.2); g.add(b); }
      if (hero) { heroCrt = c; g.userData.wb = wb; } return g; };
    const hd = deskAt(HERO[0], HERO[1], 0, heroD.tex, true); an.userData.hero = hd;
    deskAt(-2.6, -0.7, 0, tex(256, 192, sceneDraw(2, 0.3)), false); deskAt(2.6, -0.7, 0, tex(256, 192, crtOgreDraw('O', 0.4, { ui: true })), false);
    deskAt(-1.4, 2.1, PI, tex(256, 192, sceneDraw(5, 0.7)), false); deskAt(1.6, 2.1, PI, tex(256, 192, crtOgreDraw('M', 0.7)), false);
    // the shelf of tapes on the left wall: five rows of labelled cassettes (one plane per row with the spines)
    { const sh = new THREE.Group(); sh.position.set(SHELF[0], 0, SHELF[2]); sh.rotation.y = PI / 2; an.add(sh); sh.add(box(3.6, 2.4, 0.4, '#5a4a3a', 0, 1.2, -0.05, 0.008));
      for (let r = 0; r < 5; r++) { sh.add(box(3.5, 0.03, 0.36, '#7a6a52', 0, 0.25 + r * 0.45, 0.0, 0.002)); const row = r; const lab = tex(1024, 96, (c, W, H) => { c.fillStyle = '#141418'; c.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { const x = i * W / 16; c.fillStyle = '#1e1e24'; c.fillRect(x + 2, 0, W / 16 - 4, H); c.fillStyle = '#f4f0e4'; c.fillRect(x + 6, H * 0.2, W / 16 - 12, H * 0.6); c.fillStyle = ['#e83a2a', '#2a6ab8', '#e8c040', '#3a8a4a'][(i + row) % 4]; c.fillRect(x + 6, H * 0.2, W / 16 - 12, H * 0.14); letter(c, String(12 + row * 16 + i), x + W / 32, H * 0.58, H * 0.32, '#1a1a1a', MONO, 800); } });
        const p = plane(3.4, 0.2, toonMat('#ffffff', { map: lab }), 0, 0.37 + r * 0.45, 0.16); sh.add(p); sh.add(box(3.4, 0.2, 0.3, '#1e1e24', 0, 0.37 + r * 0.45, 0.0, 0.003)); }
      const lb = plane(1.0, 0.24, toonMat('#ffffff', { map: tex(400, 96, signDraw('ESCENAS', '#ffd43b', '#1a1a1a')) }), 0, 2.52, 0.16); sh.add(lb); }
    // the wall of monitors on the back wall
    { const wg = new THREE.Group(); wg.position.set(WALLM[0], 0, WALLM[1]); an.add(wg); wg.add(box(2.4, 2.0, 0.5, '#2a2a30', 0, 1.35, -0.1, 0.008));
      for (let i = 0; i < 9; i++) { const x = -0.76 + (i % 3) * 0.76, y = 0.75 + Math.floor(i / 3) * 0.6; wg.add(box(0.72, 0.56, 0.1, '#1a1a1e', x, y, 0.17, 0.004)); wg.add(plane(0.64, 0.48, glowMat('#ffffff', { map: wallD[i].tex }), x, y, 0.225)); } }
    an.add(rbox(0.9, 1.9, 0.6, 0.04, '#9a9aa2', 3.9, 0.95, -2.9, 0.006)); an.add(box(0.5, 0.06, 0.4, '#4a4a52', 3.9, 1.0, -2.55, 0.003));
    ptLight(an, [0, 2.6, 0.2], '#f4f8ff', 0.9, 8);
  }

  // ================================================================ the screening room: a dark room, a screen with the cut, red curtains, three rows of seats on
  // risers, the projection window at the back and its beam
  const sr = G.screen;
  const filmD = dyn(640, 344);
  const ROWY = [0, 0.22, 0.44], ROWZ = [-0.6, 0.6, 1.8], SEATX = [-1.8, -0.9, 0, 0.9, 1.8];
  let projBeam, scrRoom;
  {
    scrRoom = K.room({ open: [], w: 7, d: 9, h: 3.8, wall: 'plaster', wallColor: '#3a2a34', floor: 'carpet', floorColor: '#3a1e26', seed: 71 }); sr.add(scrRoom.group);
    sr.add(box(5.7, 3.2, 0.08, '#141418', 0, 2.0, -4.42, 0.006)); sr.add(plane(5.4, 2.9, glowMat('#ffffff', { map: filmD.tex }), 0, 2.0, -4.37));
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) sr.add(cylM(0.14, 0.14, 3.6, k % 2 ? '#8a1a22' : '#7a141c', s * (2.9 + k * 0.15), 1.8, -4.3 + k * 0.03, 0.004));
    sr.add(box(7, 0.4, 1.0, '#2a1a20', 0, 0.2, -3.9, 0.006));
    for (let r = 0; r < 3; r++) { if (ROWY[r] > 0) sr.add(box(7, ROWY[r], 1.2, '#2a1a20', 0, ROWY[r] / 2, ROWZ[r] - 0.05, 0.004)); for (const x of SEATX) { const s = cinemaSeat(); s.position.set(x, ROWY[r], ROWZ[r]); s.rotation.y = PI; sr.add(s); } }
    sr.add(box(1.0, 0.6, 0.1, '#0a0a0c', 0, 2.7, 4.44, 0.004)); sr.add(plane(0.9, 0.5, glowMat('#fff4d0'), 0, 2.7, 4.39)); sr.children.at(-1).rotation.y = PI;
    { const pj = projectorBox(); pj.position.set(0.0, 2.7, 4.9); sr.add(pj); }
    { const from = V(0, 2.7, 4.35), to = V(0, 2.0, -4.35), d = to.clone().sub(from), L = d.length(); projBeam = beam(L, 2.4, '#e8f0ff', 0.05); projBeam.position.copy(from); projBeam.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize()); sr.add(projBeam); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { sr.add(box(0.1, 0.16, 0.06, '#2a1a1a', s * 3.44, 2.4, -3 + i * 2.2, 0.002)); sr.add(plane(0.07, 0.1, glowMat('#ffb060'), s * 3.38, 2.42, -3 + i * 2.2)); sr.children.at(-1).rotation.y = -s * PI / 2; }
    ptLight(sr, [0, 2.0, -3.2], '#9ab8ff', 1.4, 7);
  }

  // ================================================================ the studio head's office: a big desk with a desk calculator (a paper roll), a phone, papers,
  // a wastebasket, posters, a sofa, a plant, a window over the city
  const of = G.office;
  const DESK = [0.7, -0.5], BOSSW = [-1.25, -2.05], CALC = [0.45, 0.79, -0.42], BIN = [1.75, -0.05];
  const lcdD = dyn(256, 72);
  let offRoom;
  {
    offRoom = K.room({ open: [], w: 6.5, d: 5.5, h: 3.1, wall: 'plaster', wallColor: '#d8cdb8', floor: 'carpet', floorColor: '#5a4a46', seed: 81, window: { wall: 'back', x: -1.25, y: 1.7, w: 2.6, h: 1.9, view: 'day', light: 1.4 } }); of.add(offRoom.group);
    of.add(rbox(2.2, 0.08, 1.0, 0.03, '#5a3422', DESK[0], 0.75, DESK[1], 0.008)); of.add(box(2.1, 0.72, 0.9, '#4a2c1c', DESK[0], 0.36, DESK[1], 0.008));
    { const ch = new THREE.Group(); ch.position.set(DESK[0], 0, DESK[1] - 0.8); of.add(ch); ch.add(rbox(0.7, 0.16, 0.62, 0.06, '#2a1a14', 0, 0.5, 0, 0.004)); ch.add(rbox(0.7, 0.9, 0.16, 0.08, '#2a1a14', 0, 1.0, -0.26, 0.004)); ch.add(cylM(0.04, 0.04, 0.4, '#3a3a40', 0, 0.22, 0, 0.003)); }
    { const c = calculator(lcdD.tex); c.position.set(CALC[0], CALC[1], CALC[2]); c.rotation.y = 0.15; of.add(c); }
    K.clutter(of, { x0: DESK[0] + 0.2, z0: DESK[1] - 0.35, x1: DESK[0] + 0.95, z1: DESK[1] + 0.3, y: 0.79 }, ['papers', 'pencils', 'mug'], { seed: 6 });
    { const ph = new THREE.Group(); ph.position.set(DESK[0] - 0.75, 0.79, DESK[1] - 0.2); of.add(ph); ph.add(rbox(0.22, 0.07, 0.2, 0.02, '#1a1a1e', 0, 0.035, 0, 0.003)); ph.add(rbox(0.06, 0.04, 0.22, 0.015, '#1a1a1e', 0, 0.09, 0, 0.003)); }
    { const wb = wastebasket('#3a3a42'); wb.position.set(BIN[0], 0, BIN[1]); of.add(wb); }
    for (const [x, sd] of [[1.3, 0], [2.4, 1]]) { of.add(box(0.74, 1.0, 0.04, '#1a1a1e', x, 1.9, -2.72, 0.004)); of.add(plane(0.66, 0.92, toonMat('#ffffff', { map: tex(240, 336, posterDraw(sd)) }), x, 1.9, -2.69)); }
    { const so = sofa('#3a2a22', 2.0); so.position.set(-3.0, 0, 0.6); so.rotation.y = PI / 2; of.add(so); }
    { const pl = new THREE.Group(); pl.position.set(2.8, 0, 1.8); of.add(pl); pl.add(cylM(0.2, 0.16, 0.4, '#8a5a3a', 0, 0.2, 0, 0.004)); for (let i = 0; i < 6; i++) { const l = mesh(new THREE.ConeGeometry(0.14, 0.9, 6), toonMat('#3a7a3a')); l.position.set(Math.cos(i) * 0.12, 0.8, Math.sin(i) * 0.12); l.rotation.set(Math.cos(i) * 0.5, 0, -Math.sin(i) * 0.5); pl.add(l); } }
    { const bs = new THREE.Group(); bs.position.set(3.15, 0, -0.6); bs.rotation.y = -PI / 2; of.add(bs); bs.add(box(1.6, 2.2, 0.36, '#5a3a22', 0, 1.1, 0, 0.008)); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) bs.add(box(0.1, 0.32, 0.24, ['#8a2a2a', '#2a4a6a', '#c8a040', '#3a5a3a'][(i + r) % 4], -0.66 + i * 0.16, 0.35 + r * 0.52, 0.04, 0.002)); }
    K.lamp(of, { kind: 'desk', x: DESK[0] + 0.8, y: 0.79, z: DESK[1] - 0.3, light: { intensity: 0.5, distance: 3 } });
  }

  // ================================================================ the premiere, 2001, at night: the cinema front with its marquee and chasing bulbs, a
  // vertical sign, poster cases, the ticket booth, the queue, street lamps, parked cars, buildings, searchlights
  const sw = G.street;
  const bulbs = [];
  let searchB = [];
  {
    sw.add(flat(160, 40, '#2a2a32', 0, 0.005, 8)); sw.add(flat(160, 5, '#6a6670', 0, 0.02, 0.2)); sw.add(box(160, 0.18, 0.3, '#8a8690', 0, 0.09, 2.7, 0.004));
    for (let i = 0; i < 10; i++) sw.add(box(0.08, 0.012, 1.5, '#e8d870', -36 + i * 8, 0.012, 6.5, 0));
    const fac = new THREE.Group(); fac.position.set(0, 0, -2.4); sw.add(fac);
    fac.add(box(14, 10, 1, '#5a2a3a', 0, 5, -0.5, 0.02)); fac.add(box(14.2, 0.35, 1.2, '#e8c040', 0, 10.1, -0.5, 0.006));
    fac.add(box(4.4, 2.7, 0.1, '#1a1018', 0, 1.35, 0.02, 0.008)); for (const sx of [-1, 0, 1]) fac.add(plane(1.3, 2.4, glowMat('#ffe0a0'), sx * 1.4, 1.4, 0.08));
    for (const [sx, sd] of [[-1, 0], [1, 1]]) { fac.add(box(1.4, 2.0, 0.08, '#e8c040', sx * 4.9, 1.9, 0.05, 0.006)); fac.add(plane(1.2, 1.8, glowMat('#ffffff', { map: tex(160, 240, posterDraw(sd + 1)) }), sx * 4.9, 1.9, 0.1)); }
    const marq = new THREE.Group(); marq.position.set(0, 4.4, 1.0); fac.add(marq);
    marq.add(box(7.0, 2.6, 1.8, '#1a1a24', 0, 0, 0, 0.02)); marq.add(plane(6.4, 2.1, glowMat('#ffffff', { map: tex(1024, 336, marqDraw) }), 0, 0, 0.91));
    for (let i = 0; i < 48; i++) { const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), glowMat('#ffe08a'), { cast: false }); const k = i % 24; b.position.set(-3.3 + k * 0.287, i < 24 ? 1.2 : -1.2, 0.95); marq.add(b); bulbs.push(b); }
    const vs = new THREE.Group(); vs.position.set(0, 7.8, 0.6); fac.add(vs); vs.add(box(1.4, 3.2, 0.4, '#1a1a24', 0, 0, 0, 0.012));
    vs.add(plane(1.2, 2.9, glowMat('#ffffff', { map: tex(96, 288, (c, W, H) => { c.fillStyle = '#1a1a24'; c.fillRect(0, 0, W, H); 'CINE'.split('').forEach((ch, i) => { c.shadowColor = '#ff4ab0'; c.shadowBlur = 14; letter(c, ch, W / 2, 40 + i * 70, 64, '#ff8ad0'); }); }) }), 0, 0, 0.21));
    { const tb = F.ticketBooth('TAQUILLA'); tb.position.set(-4.0, 0, -1.0); sw.add(tb); }
    for (let i = 0; i < 6; i++) { const h = 7 + hash(i, 1) * 6, left = i < 3, x = left ? -11.5 - i * 8.5 : 11.5 + (i - 3) * 8.5; sw.add(box(8, h, 8, ['#4a4a5a', '#5a4a4a', '#3a4a5a'][i % 3], x, h / 2, -6.5, 0.02));
      for (let k = 0; k < 8; k++) sw.add(plane(0.9, 1.1, hash(i * 9 + k, 3) > 0.45 ? glowMat('#ffd890') : toonMat('#1a2030'), x - 2.7 + (k % 4) * 1.8, 3 + Math.floor(k / 4) * 2.6, -2.45)); }
    for (const x of [-8.5, 8.5]) { sw.add(cylM(0.08, 0.1, 4.6, '#2a2a30', x, 2.3, 2.4, 0.006)); sw.add(cylM(0.24, 0.12, 0.3, '#2a2a30', x, 4.7, 2.4, 0.006)); sw.add(ball(0.15, glowMat('#ffe8b0'), x, 4.5, 2.4, 0)); }
    for (const [x, p, yaw] of [[-7.5, '#3a5a8a', PI / 2], [7.8, '#b8b8c0', -PI / 2], [14.5, '#8a2a2a', -PI / 2]]) { const car = makeCar({ paint: p }); car.position.set(x, 0, 4.2); car.rotation.y = yaw; sw.add(car); }
    // the rope line of the premiere: posts with a red rope
    for (let i = 0; i < 6; i++) { const x = -5.5 + i * 2.2; sw.add(cylM(0.05, 0.08, 0.95, '#e8c040', x, 0.48, 1.6, 0.003)); sw.add(ball(0.07, '#e8c040', x, 0.98, 1.6, 0.003)); if (i < 5) { const r = mesh(new THREE.TorusGeometry(1.1, 0.03, 6, 20, PI), toonMat('#c8202a')); r.rotation.z = PI; r.scale.y = 0.25; r.position.set(x + 1.1, 0.9, 1.6); sw.add(r); } }
    searchB = [-1, 1].map((s) => { const b = beam(60, 2.2, '#cfe8ff', 0.1); b.position.set(s * 6.0, 10.4, -3.0); sw.add(b); return b; });
    ptLight(sw, [0, 3.2, 1.6], '#ffd8a0', 3.2, 12); ptLight(sw, [-5, 2.2, 0.8], '#ffb0d8', 1.0, 8);
  }
  const QUEUE = Array.from({ length: 8 }, (_, i) => [-4.8 + i * 1.05, 0.8 + (i % 2) * 0.18]);

  // ================================================================ the gala, 2002: a stage with red curtains, a gold proscenium, a starry backdrop, a lectern,
  // spotlights, the audience below
  const ga = G.gala;
  const GY = 0.8;
  let statP;
  {
    ga.add(flat(30, 30, '#2a1418', 0, 0.005, 4)); ga.add(box(14, GY, 6, '#4a2a1e', 0, GY / 2, -1.2, 0.01)); ga.add(box(14.1, 0.08, 0.1, '#e8c040', 0, GY, 1.8, 0.004));
    for (let i = 0; i < 4; i++) ga.add(box(3.2, 0.2, 0.5, '#5a3426', 0, 0.1 + i * 0.2, 2.25 - i * 0.18, 0.004));
    const back = tex(1024, 560, (c, W, H) => { const g = c.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.45, W * 0.6); g.addColorStop(0, '#5a3a8a'); g.addColorStop(1, '#140a28'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,240,200,${0.4 + 0.6 * hash(i, 3)})`; c.beginPath(); c.arc(W * hash(i, 1), H * hash(i, 2), 1 + 2.5 * hash(i, 4), 0, 7); c.fill(); }
      c.strokeStyle = 'rgba(255,220,140,0.35)'; c.lineWidth = 6; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(W / 2, H * 1.25, W * 0.25 + i * 50, PI * 1.15, PI * 1.85); c.stroke(); } });
    ga.add(plane(14, 7.5, glowMat('#ffffff', { map: back }), 0, GY + 3.6, -4.1));
    const red = toonMat('#b81e2a'), red2 = toonMat('#981822');
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const x = s * (4.2 + k * 0.36); ga.add(cylM(0.22, 0.22, 7.6, k % 2 ? red : red2, x, GY + 3.8, -3.6 + k * 0.05, 0.006)); }
    ga.add(box(16, 1.0, 0.5, '#981822', 0, GY + 7.4, -3.3, 0.008)); for (let k = 0; k < 20; k++) ga.add(ball(0.12, '#e8c040', -7.5 + k * 0.79, GY + 6.85, -3.0, 0.003));
    for (const s of [-1, 1]) ga.add(box(0.6, 8.6, 0.6, '#d8a830', s * 7.6, 4.3, 1.4, 0.01)); ga.add(box(15.8, 0.8, 0.6, '#d8a830', 0, 8.6, 1.4, 0.01));
    // two giant film reels on the backdrop (generic gala decoration)
    for (const s of [-1, 1]) { const r = cylM(1.2, 1.2, 0.12, '#e8c040', s * 2.9, GY + 4.4, -3.9, 0.01, 40); r.rotation.x = PI / 2; ga.add(r); for (let k = 0; k < 5; k++) { const h = mesh(new THREE.CircleGeometry(0.28, 20), toonMat('#5a3a8a'), { cast: false }); h.position.set(s * 2.9 + Math.cos(k * 1.257) * 0.66, GY + 4.4 + Math.sin(k * 1.257) * 0.66, -3.83); ga.add(h); } }
    const lec = new THREE.Group(); lec.position.set(2.4, GY, 0.2); lec.rotation.y = -0.4; ga.add(lec); lec.add(box(0.7, 1.1, 0.5, '#3a2418', 0, 0.55, 0, 0.008)); lec.add(box(0.6, 0.06, 0.06, '#e8c040', 0, 0.8, 0.26, 0)); lec.add(rod([0, 1.1, 0.1], [0, 1.45, 0.2], 0.012, '#2a2a2e')); lec.add(ball(0.04, '#1a1a1a', 0, 1.48, 0.21, 0.003));
    for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { const s = new THREE.Group(); s.position.set(-4 + k * 1.0, 0, 4.2 + r * 1.3); ga.add(s); s.add(box(0.7, 0.12, 0.6, '#8a1a22', 0, 0.45, 0, 0.004)); s.add(box(0.7, 0.75, 0.12, '#8a1a22', 0, 0.85, 0.3, 0.004)); }
    for (const s of [-1, 1]) { const b = beam(12, 1.4, '#fff4d8', 0.08); b.position.set(s * 4, 11, 7); b.lookAt(W3('gala', 0, GY, 0.2).sub(O.gala).add(V(0, 0, 0))); b.rotateX(-PI / 2); ga.add(b); }
    ptLight(ga, [0, GY + 3.0, 2.5], '#fff0d0', 2.4, 10); ptLight(ga, [-3, GY + 2.5, -1.5], '#ff9ab0', 1.0, 6);
  }

  // ================================================================ a room in 2015 (and later): a podcast corner (a dynamic mic on an arm, headphones, a neon
  // EN EL AIRE, hexagon panels) and a sofa with a laptop on the coffee table (the test recording)
  const md = G.modern;
  const SPADE = [-1.7, -1.75], LAP = [1.55, 0.45, -0.75], SOFA = [1.55, -1.75];
  const waveD = dyn(512, 300);
  let podArm, modRoom;
  {
    modRoom = K.room({ open: [], w: 7, d: 5.5, h: 2.8, wall: 'plaster', wallColor: '#3a4656', floor: 'boards', floorColor: '#b89a74', seed: 91, window: { wall: 'right', x: -0.5, y: 1.6, w: 1.6, h: 1.4, view: 'night', light: 1.1 } }); md.add(modRoom.group);
    // the podcast desk (Spade sits behind it, facing +z)
    md.add(box(1.6, 0.05, 0.75, '#2a2a30', SPADE[0], 0.74, SPADE[1] + 0.62, 0.006)); for (const s of [-1, 1]) md.add(box(0.05, 0.72, 0.7, '#1a1a20', SPADE[0] + s * 0.75, 0.36, SPADE[1] + 0.62, 0.003));
    { const ch = deskChair('#1a1a22'); ch.position.set(SPADE[0], 0, SPADE[1]); md.add(ch); }
    podArm = new THREE.Group(); md.add(podArm);
    { const base = V(SPADE[0] + 0.55, 0.77, SPADE[1] + 0.85), el = V(SPADE[0] + 0.45, 1.25, SPADE[1] + 0.75), mic = V(SPADE[0] + 0.12, 1.18, SPADE[1] + 0.45);
      podArm.add(cylM(0.04, 0.04, 0.06, '#1a1a1a', base.x, base.y, base.z, 0.003)); podArm.add(rod(base, el, 0.014, '#1a1a1a')); podArm.add(rod(el, mic.clone().add(V(0.06, 0.08, 0.05)), 0.014, '#1a1a1a'));
      const m = cylM(0.045, 0.04, 0.2, '#2a2a30', mic.x, mic.y, mic.z, 0.004); m.rotation.x = -0.9; m.rotation.z = 0.4; podArm.add(m); const gr = ball(0.048, '#3a3a44', mic.x - 0.04, mic.y - 0.06, mic.z - 0.06, 0.004); podArm.add(gr); }
    { const lp = laptop(tex(256, 160, (c, W, H) => { c.fillStyle = '#1e2228'; c.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { c.fillStyle = ['#ff5a4a', '#5ae08a', '#4ab0ff', '#ffd43b'][i]; c.fillRect(W * 0.08, H * (0.15 + i * 0.2), W * (0.3 + 0.5 * hash(i, 2)), H * 0.1); } })); lp.position.set(SPADE[0] - 0.45, 0.77, SPADE[1] + 0.55); lp.rotation.y = PI + 0.3; md.add(lp); }
    { const ns = plane(1.4, 0.4, glowMat('#ffffff', { map: tex(512, 146, glowSign('EN EL AIRE', '#ff3a4a', '#200a10')) }), SPADE[0], 2.0, -2.69); md.add(ns); md.add(box(1.5, 0.5, 0.05, '#1a0a10', SPADE[0], 2.0, -2.72, 0.004)); }
    for (let i = 0; i < 7; i++) { const hx = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 6), toonMat(['#2a8a8a', '#e8a03a', '#3a3a5a'][i % 3])); hx.rotation.x = PI / 2; hx.rotation.y = PI / 6; hx.position.set(SPADE[0] - 1.05 + (i % 4) * 0.36 + (Math.floor(i / 4) % 2) * 0.18, 1.3 + Math.floor(i / 4) * 0.32, -2.7); md.add(outline(hx, 0.004)); }
    { const led = ptLight(md, [SPADE[0] - 0.6, 1.6, SPADE[1] + 1.0], '#c8a0ff', 0.9, 4); void led; }
    // the sofa corner with the laptop on the coffee table (screen towards the sofa)
    { const so = sofa('#4a6a7a', 2.0); so.position.set(SOFA[0], 0, SOFA[1]); md.add(so); }
    { const ct = new THREE.Group(); ct.position.set(LAP[0], 0, LAP[2] - 0.05); md.add(ct); ct.add(box(1.0, 0.05, 0.55, '#c8a878', 0, 0.42, 0, 0.004)); for (const x of [-1, 1]) for (const z of [-1, 1]) ct.add(cylM(0.02, 0.02, 0.4, '#2a2a2a', x * 0.44, 0.2, z * 0.22, 0.002)); ct.add(cylM(0.045, 0.04, 0.1, '#e8e4dc', -0.35, 0.5, 0.12, 0.002)); }
    { const lp = laptop(waveD.tex); lp.position.set(LAP[0], LAP[1], LAP[2]); lp.rotation.y = PI; lp.scale.setScalar(1.25); md.add(lp); }
    K.lamp(md, { kind: 'floor', x: SOFA[0] + 1.35, y: 0, z: SOFA[1] - 0.2, light: { intensity: 0.8, distance: 4 } });
    { const pl = new THREE.Group(); pl.position.set(-3.0, 0, 1.9); md.add(pl); pl.add(cylM(0.18, 0.15, 0.36, '#e8e4dc', 0, 0.18, 0, 0.004)); for (let i = 0; i < 7; i++) { const l = mesh(new THREE.ConeGeometry(0.12, 0.85, 6), toonMat('#3a8a5a')); l.position.set(Math.cos(i) * 0.1, 0.75, Math.sin(i) * 0.1); l.rotation.set(Math.cos(i) * 0.5, 0, -Math.sin(i) * 0.5); pl.add(l); } }
    K.wallDecor(modRoom.decor('back'), { w: 7, h: 2.8, frames: 2, seed: 19, avoid: [[-2.7, 0.8, -0.6, 2.5]] });
  }
