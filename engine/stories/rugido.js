// "El rugido" (Jurassic Park, 1993). Sets, cast, shots and cards for videos/rugido.txt.
// The dinosaurs of the film speak with the voices of real animals. You are the sound designer (a generic toon: glasses,
// brown hair, a flannel shirt, headphones; at the end, older and grey). The raptors: two giant tortoises mating (it takes
// a long time), a goose you make angry (the hiss), a dolphin (the shriek). The T-rex: a whale blowing (the breath), your
// Jack Russell playing with a rope at half speed (shaking its prey), and the roar: adult elephants were boring, but a baby
// elephant screamed once; the keepers had never heard it; it never did it again. That scream, with a tiger and an
// alligator underneath, is in every roar of the film. Two Oscars (Sound, Sound Effects Editing). Years later: «if people
// knew where the sounds came from, the film would be rated for adults».
// Nothing from the film is recreated: generic toon dinosaurs (not its design, not its palette), no kitchen, no toilet, no
// fence, no logos, no real posters; the sound man is a generic toon with no likeness. Comedy tone; the tortoises' pose is
// suggested, white and covered by a palm leaf and hearts.
// Sets: the tortoise pen (Marine World, California, 1992), the 1990s sound studio, a farm, a marine-park pool, the open sea,
// the jungle (night, dusk), your living room, the zoo, a 1993 cinema, a generic awards gala, a radio studio years later.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import { Dog } from '../dog.js';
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
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006) => { const m = mesh(new THREE.SphereGeometry(r, 18, 14), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const FONT = '"DejaVu Sans", sans-serif', MONO = '"DejaVu Sans Mono", monospace';
const PI = Math.PI;
const wob = (x, hz = 3, d = 0.3) => (x > 0 ? Math.exp(-x / d) * Math.sin(2 * PI * hz * x) : 0);
const popK = (t, t0, d = 0.25) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 0.35 * Math.sin(u * PI) * (1 - u) * 2 - (1 - u) * (1 - u) * (1 - u); };
// a bezier point
const bez = (a, b, c, u) => a.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(b, 2 * u * (1 - u)).addScaledVector(c, u * u);

// ---------------------------------------------------------------- people (generic toons, no likeness)
const SK = '#f2efe8', HAND = '#f0e2cf', WSK = '#f0d2b4', KSK = '#f6dcc4', MSK = '#e2b48c', DSK = '#b07a52';
const dress = (top, top2, o = {}) => ({ skin: o.skin || SK, top, top2, glove: o.glove || HAND, boot: o.boot || '#2a2420', outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', tie: o.tie,
  hair: o.hair, mop: o.mop, mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined,
  blush: o.blush || '#e8a0a0', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket, belt: o.belt, badge: o.badge });
const PAL = {
  // you in 1992: about 33, glasses, brown hair, a red flannel shirt (plaid added below), headphones (a prop)
  gary: dress('#b8423a', '#3a4660', { mop: '#6a4426', glasses: '#2a2a2a', skin: WSK, button: '#f4e0d0', pocket: '#963630' }),
  // you at the gala (a dinner jacket) and years later (about 50, grey hair and a short grey beard, a dark green cardigan)
  garyTux: dress('#1e1e26', '#16161c', { outfit: 'suit', tie: '#111114', mop: '#6a4426', glasses: '#2a2a2a', skin: WSK, button: '#ffffff' }),
  garyOld: dress('#3a5a4a', '#2a2a34', { mop: '#c4c4c8', glasses: '#2a2a2a', skin: WSK, shortBeard: '#d0d0d4', button: '#e8e4da', pocket: '#2e4a3c' }),
  // the two keepers: khaki uniforms and green caps; a man with a moustache and a woman with a bob
  keepM: dress('#c8b07a', '#5a5a3a', { outfit: 'uniform', style: 'cap', hat: '#3a6a3a', trim: '#2a4a2a', mop: '#3a2a1e', mustache: '#3a2a1e', skin: MSK, belt: '#3a2a1a', badge: '#e8c040' }),
  keepF: dress('#c8b07a', '#5a5a3a', { outfit: 'uniform', style: 'cap', hat: '#3a6a3a', trim: '#2a4a2a', bob: '#8a4a22', skin: KSK, belt: '#3a2a1a', badge: '#e8c040', blush: '#f0a0a8' }),
  // the cinema: a father and his son (1993 colours)
  dad: dress('#3a7ab8', '#2a3a5a', { mop: '#2a1e14', mustache: '#2a1e14', skin: WSK }),
  kid: dress('#f2c230', '#2f4a8a', { mop: '#c87a3a', skin: KSK, boot: '#eeeeea' }),
  fan: dress('#e86a9a', '#2e2e3a', { bob: '#3a2a1a', skin: MSK }),
};

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffd43b; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.red { background: #ff5a4a; color: #fff; }
.sc.loc i.blue { background: #4a8aff; color: #fff; }
.sc.loc i.sm { font-size: 44px; padding: 10px 22px 6px; border-width: 6px; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.loc b.sm { font-size: 92px; -webkit-text-stroke-width: 17px; }
.sc.loc b.xs { font-size: 76px; -webkit-text-stroke-width: 15px; }
.sc.loc b.xxs { font-size: 66px; -webkit-text-stroke-width: 13px; letter-spacing: -1px; }
.sc.loc b.or { color: #ff9a3a; }
.sc.loc b.cy { color: #7ee8ff; }
.sc.loc b.gr { color: #9aff7a; }
.sc.loc b span { display: inline-block; }
.sc.title { text-align: center; }
.sc.title .yr { display: inline-block; background: #c8322a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 64px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); margin-top: 14px; }
.sc.title .tt { font: 900 150px/0.88 'Inter Display'; color: #fff; -webkit-text-stroke: 22px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { color: #ffd43b; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 170px/0.86 'Inter Display'; color: #fff; -webkit-text-stroke: 24px #111; paint-order: stroke fill; text-shadow: 0 14px 0 rgba(0,0,0,.35); letter-spacing: -5px; }
.sc.big b.gold { color: #ffd43b; }
.sc.big small { display: inline-block; font: 900 52px/1.05 'Inter Display'; color: #111; background: #ffd43b; border: 7px solid #111; border-radius: 22px; padding: 10px 26px 6px; box-shadow: 0 9px 0 rgba(0,0,0,.3); margin-top: 16px; }
.sc.big small.red { background: #ff5a4a; color: #fff; }
#rgtag { position: absolute; left: 48px; top: 1556px; font-family: 'Inter Display', Inter, sans-serif; font: 900 40px/1 'Inter Display'; color: #fff; background: rgba(17,17,17,.82);
  border: 5px solid #ffd43b; border-radius: 18px; padding: 12px 20px 9px; box-shadow: 0 7px 0 rgba(0,0,0,.3); transform-origin: 0 50%; display: none; white-space: nowrap; }
#rgtag em { font-style: normal; color: #ffd43b; }
`;
const CARDS = {
  // starts at the very first frame (the cue is on the first word, 0.23)
  title: { html: `<div class="tt">JURASSIC<br><b>PARK</b></div><div class="yr">1993</div>`, cls: 'title', style: 'left:0; top:70px; width:1080px', anim: 'pop', delay: -0.23, dur: 2.48 },
  name: { html: `<i class="sm">DISEÑADOR DE SONIDO</i><b class="xxs">GARY RYDSTROM</b>`, cls: 'loc', style: 'left:52px; top:86px', anim: 'slide', hold: true, dur: 3.24 },
  // «RAPTOR = tortugas», then «+ ganso» (16.31) and «+ delfín» (19.23) appear (frame() reveals them)
  raptor: { html: `<i class="red">RAPTOR =</i><b class="xxs"><span class="rp0">TORTUGAS</span><span class="rp1">&nbsp;+ GANSO</span></b><b class="xxs cy rp2">+ DELFÍN</b>`, cls: 'loc', style: 'left:52px; top:80px', anim: 'slam', rot: -3, hold: true, dur: 6.33 },
  once: { html: `<b class="gold">1 SOLO<br>GRITO</b>`, cls: 'big', style: 'left:0; top:96px; width:1080px', anim: 'slam', rot: -4, hold: true, dur: 1.2 },
  // «T-REX = cría de elefante», then «+ tigre» (47.11) and «+ caimán» (47.59)
  rex: { html: `<i class="red">T-REX =</i><b class="xxs or">CRÍA DE ELEFANTE</b><b class="xxs"><span class="rx1">+ TIGRE</span><span class="rx2">&nbsp;+ CAIMÁN</span></b>`, cls: 'loc', style: 'left:52px; top:80px', anim: 'slam', rot: -3 },
  oscar: { html: `<b class="gold">2 ÓSCAR</b><small>SONIDO · EFECTOS SONOROS</small>`, cls: 'big', style: 'left:0; top:90px; width:1080px', anim: 'pop', hold: true, dur: 4.52 },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
const rtex = (w, h, draw, rx = 1, ry = 1) => { const t = tex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function fitLetter(c, s, x, y, maxW, size, col = '#111', font = FONT, w = 900) { let z = size; c.font = `${w} ${z}px ${font}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `${w} ${z}px ${font}`; } letter(c, s, x, y, z, col, font, w); }
const scan = (c, W, H) => { c.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2); };
// the tortoise shell: rows of plates (u round the dome, v from the top to the rim), each with growth rings
const scuteDraw = (base, dark, rim) => (c, W, H) => {
  c.fillStyle = base; c.fillRect(0, 0, W, H);
  const rows = [[0, 0.3, 5, 0], [0.3, 0.66, 5, 0.5], [0.66, 0.9, 11, 0.25]];
  for (const [v0, v1, n, off] of rows) for (let i = 0; i < n; i++) {
    const x0 = ((i + off) / n) * W, w = W / n, y0 = v0 * H, h = (v1 - v0) * H;
    for (let k = 0; k < 4; k++) { const ins = k * Math.min(w, h) * 0.1; c.fillStyle = k % 2 ? base : new THREE.Color(base).offsetHSL(0, 0, 0.04 - k * 0.012).getStyle();
      c.beginPath(); c.roundRect(x0 + ins + 4, y0 + ins + 4, w - 2 * ins - 8, h - 2 * ins - 8, 18); c.fill(); }
    c.strokeStyle = dark; c.lineWidth = 7; c.beginPath(); c.roundRect(x0 + 3, y0 + 3, w - 6, h - 6, 16); c.stroke();
    if (x0 + w > W) { c.beginPath(); c.roundRect(x0 - W + 3, y0 + 3, w - 6, h - 6, 16); c.stroke(); }
  }
  c.fillStyle = rim; c.fillRect(0, H * 0.9, W, H * 0.1); c.fillStyle = dark; c.fillRect(0, H * 0.9 - 3, W, 6);
};
// wrinkly scaly skin (repeats)
const scaleDraw = (base, line) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); c.strokeStyle = line; c.lineWidth = 2;
  for (let y = 0; y < H; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < W; x += 12) { c.beginPath(); c.arc(x, y, 5, 0, PI); c.stroke(); } };
// a flannel plaid
const plaidDraw = (a, b, line) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H);
  c.fillStyle = b; for (let i = 0; i < 4; i++) { c.globalAlpha = 0.55; c.fillRect(i * W / 4, 0, W / 10, H); c.fillRect(0, i * H / 4, W, H / 10); }
  c.globalAlpha = 1; c.fillStyle = line; for (let i = 0; i < 4; i++) { c.fillRect(i * W / 4 + W / 7, 0, 3, H); c.fillRect(0, i * H / 4 + H / 7, W, 3); } };
// acoustic foam (wedges) and studio carpet
const foamDraw = (col) => (c, W, H) => { const n = 8, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const vert = (i + j) % 2;
  for (let k = 0; k < 6; k++) { c.fillStyle = new THREE.Color(col).offsetHSL(0, 0, (k % 2 ? -0.05 : 0.03)).getStyle(); if (vert) c.fillRect(i * s + k * s / 6, j * s, s / 6, s); else c.fillRect(i * s, j * s + k * s / 6, s, s / 6); } } };
const carpetDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 1600; i++) { c.fillStyle = hash(i, 3) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 3, 3); } };
// tape boxes: a coloured spine with an animal's name
const tapeBoxDraw = (s, col) => (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = '#f8f4e8'; c.fillRect(W * 0.08, H * 0.2, W * 0.84, H * 0.6); c.strokeStyle = '#111'; c.lineWidth = 4; c.strokeRect(W * 0.08, H * 0.2, W * 0.84, H * 0.6);
  fitLetter(c, s, W / 2, H / 2 + 2, W * 0.76, H * 0.42, '#1a1a1a'); };
// the reel label (the hub): «CRÍA»
// (the name and «1 TOMA» both above the hub hole, so a close-up can keep them clear of the subtitle)
const reelLabelDraw = (s) => (c, W, H) => { c.fillStyle = '#f8f4e8'; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 2, 0, 7); c.fill(); c.strokeStyle = '#c8322a'; c.lineWidth = 10; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 10, 0, 7); c.stroke();
  c.fillStyle = '#2a2a30'; c.beginPath(); c.arc(W / 2, H * 0.6, W * 0.08, 0, 7); c.fill(); fitLetter(c, s, W / 2, H * 0.24, W * 0.62, H * 0.2, '#c8322a'); letter(c, '1 TOMA', W / 2, H * 0.41, H * 0.1, '#2a2a30'); };
// the console surface: channel strips with knobs, buttons and fader slots
const consoleDraw = (n) => (c, W, H) => { c.fillStyle = '#3a3a42'; c.fillRect(0, 0, W, H); const sw = W / n;
  for (let i = 0; i < n; i++) { const x = i * sw; c.fillStyle = i % 2 ? '#44444e' : '#40404a'; c.fillRect(x + 1, 0, sw - 2, H); c.fillStyle = '#1a1a1e'; c.fillRect(x + sw / 2 - 2, H * 0.55, 4, H * 0.4);
    for (let k = 0; k < 6; k++) { c.fillStyle = ['#d8322a', '#3a7ad8', '#3ac85a', '#e8c040', '#d8d8d8', '#d8d8d8'][k]; c.beginPath(); c.arc(x + sw / 2, H * (0.05 + k * 0.075), sw * 0.26, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = hash(i, 7) > 0.6 ? '#ff6a3a' : '#c8c8c0'; c.fillRect(x + sw * 0.25, H * 0.5, sw * 0.5, H * 0.03); }
  c.fillStyle = '#c8c8c0'; for (let k = 0; k < 10; k++) c.fillRect(0, H * 0.55 + k * H * 0.04, W, 1); };
// a VU meter (k 0..1)
const vuDraw = (k) => (c, W, H) => { c.fillStyle = '#f4e8c0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.beginPath(); c.arc(W / 2, H * 1.1, H * 0.85, -PI * 0.78, -PI * 0.22); c.stroke();
  c.strokeStyle = '#c8322a'; c.lineWidth = 6; c.beginPath(); c.arc(W / 2, H * 1.1, H * 0.85, -PI * 0.36, -PI * 0.22); c.stroke(); letter(c, 'VU', W / 2, H * 0.62, H * 0.18, '#2a2a2a');
  const a = -PI * 0.78 + k * PI * 0.56; c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2, H * 1.1); c.lineTo(W / 2 + Math.cos(a) * H * 0.9, H * 1.1 + Math.sin(a) * H * 0.9); c.stroke(); };
const rot2 = (dx, dy, a) => [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
// a toon raptor in profile, facing right, feet at (x, y), s px per unit (about 1.9 tall, 3.4 long). o.mode: 'skin' | 'wire'
// (grey wireframe) | 'sil'; o.jaw 0..1, o.t, o.neck (head down +), o.walk
function raptorSide(c, x, y, s, o = {}) {
  const mode = o.mode || 'skin', t = o.t || 0, jaw = (o.jaw || 0) * 0.75, w = o.walk || 0, ph = t * 6;
  const wire = mode === 'wire', fill = mode === 'skin' ? '#4a8a8a' : mode === 'sil' ? '#141414' : null, belly = mode === 'skin' ? '#f0dca0' : fill;
  const ink = wire ? '#d8dce4' : '#141414';
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); c.translate(0, -Math.abs(Math.sin(ph)) * 0.05 * w);
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = wire ? 0.035 : 0.07;
  if (wire) { c.shadowColor = '#c8d0e0'; c.shadowBlur = 6; }
  const P = (f, col = fill) => { c.beginPath(); f(); if (col) { c.fillStyle = col; c.fill(); } c.stroke(); };
  const tw = Math.sin(t * 2.4) * 0.12;
  // tail
  P(() => { c.moveTo(-0.2, -1.25); c.quadraticCurveTo(-1.0, -1.35 + tw, -1.9, -1.32 + tw * 2); c.quadraticCurveTo(-1.0, -1.15 + tw, -0.15, -0.88); c.closePath(); });
  const leg = (i) => { const p = ph + i * PI, a = Math.sin(p) * 0.4 * w, H0 = [0.05 - i * 0.1, -0.95], K = [H0[0] + 0.25 + a * 0.3, H0[1] + 0.42], A = [K[0] - 0.28, K[1] + 0.4], T = [A[0] + 0.32, 0];
    c.save(); c.lineWidth = wire ? 0.035 : 0.2; c.strokeStyle = wire ? ink : (i ? '#2e5a5a' : fill); if (!wire) { c.save(); c.lineWidth = 0.28; c.strokeStyle = '#141414'; c.beginPath(); c.moveTo(...H0); c.lineTo(...K); c.lineTo(...A); c.lineTo(...T); c.stroke(); c.restore(); }
    c.beginPath(); c.moveTo(...H0); c.lineTo(...K); c.lineTo(...A); c.lineTo(...T); c.stroke(); c.restore();
    P(() => { c.moveTo(A[0] + 0.06, A[1] + 0.12); c.quadraticCurveTo(A[0] + 0.2, A[1] + 0.02, A[0] + 0.22, A[1] + 0.2); c.closePath(); }, wire ? null : '#f4f0e0'); };
  leg(1);
  // body, belly stripes
  P(() => c.ellipse(0.25, -1.08, 0.62, 0.33, -0.18, 0, 7));
  if (!wire && mode === 'skin') { c.fillStyle = belly; c.beginPath(); c.ellipse(0.35, -0.92, 0.45, 0.14, -0.2, 0, PI); c.fill(); c.fillStyle = '#2e5a5a'; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(-0.1 + k * 0.2, -1.32 + k * 0.05, 0.05, 0.12, 0.3, 0, 7); c.fill(); } }
  if (wire) { for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(0.25 + k * 0.22, -1.08 - k * 0.04, 0.05, 0.3 * Math.sqrt(1 - (k / 2.8) ** 2), -0.18, 0, 7); c.stroke(); } }
  leg(0);
  // neck and arm
  P(() => { c.moveTo(0.62, -1.28); c.quadraticCurveTo(0.95, -1.4, 1.0, -1.72); c.lineTo(1.18, -1.66); c.quadraticCurveTo(1.05, -1.25, 0.75, -0.98); c.closePath(); });
  c.save(); c.lineWidth = wire ? 0.035 : 0.09; c.beginPath(); c.moveTo(0.78, -1.02); c.lineTo(0.98, -0.88); c.lineTo(1.12, -0.95); c.stroke(); c.restore();
  // the head: skull, the jaw on its hinge, teeth, eye
  c.save(); c.translate(1.05, -1.72); c.rotate(o.neck || 0);
  c.save(); c.translate(0.02, 0.05); c.rotate(jaw); P(() => { c.moveTo(0, 0); c.lineTo(0.58, 0.02); c.lineTo(0.55, 0.1); c.lineTo(0.02, 0.12); c.closePath(); }, wire ? null : belly);
  if (!wire && jaw > 0.1) { c.fillStyle = '#fffaf0'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(0.12 + k * 0.11, 0.01); c.lineTo(0.18 + k * 0.11, 0.01); c.lineTo(0.15 + k * 0.11, -0.07); c.closePath(); c.fill(); } } c.restore();
  if (!wire && jaw > 0.1) { c.fillStyle = '#7a1a2a'; c.beginPath(); c.moveTo(0.05, 0.05); c.lineTo(0.6, 0.05); c.lineTo(0.02 + 0.58 * Math.cos(jaw), 0.06 + 0.58 * Math.sin(jaw)); c.closePath(); c.fill(); }
  P(() => { c.moveTo(-0.1, 0.05); c.quadraticCurveTo(-0.08, -0.22, 0.2, -0.22); c.quadraticCurveTo(0.5, -0.2, 0.7, -0.06); c.lineTo(0.68, 0.05); c.closePath(); });
  if (!wire) { c.fillStyle = '#fffaf0'; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(0.14 + k * 0.1, 0.05); c.lineTo(0.2 + k * 0.1, 0.05); c.lineTo(0.17 + k * 0.1, 0.13); c.closePath(); c.fill(); } }
  if (wire) { for (const k of [0.15, 0.4]) { c.beginPath(); c.moveTo(k, -0.2); c.lineTo(k, 0.05); c.stroke(); } c.beginPath(); c.arc(0.12, -0.1, 0.045, 0, 7); c.stroke(); }
  else { c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(0.12, -0.1, 0.06, 0, 7); c.fill(); c.lineWidth = 0.03; c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.ellipse(0.13, -0.1, 0.014, 0.045, 0, 0, 7); c.fill();
    c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.0, -0.19); c.lineTo(0.24, -0.15); c.stroke(); }
  c.restore(); c.restore();
}
// a toon T-rex in profile (generic: green with a cream belly), facing right, feet at (x, y), s px per unit (3.5 tall, 9.5 long)
function rexSide(c, x, y, s, o = {}) {
  const mode = o.mode || 'skin', t = o.t || 0, w = o.walk ?? 0, ph = t * 5;
  const fill = { skin: '#5a8a4a', sil: '#141414' }[mode] || null, fill2 = { skin: '#46703a', sil: '#141414' }[mode] || null, ink = mode === 'wire' ? '#d8dce4' : '#141414', thin = !fill;
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); c.translate(0, -Math.abs(Math.sin(ph)) * 0.08 * w);
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = ink; c.lineWidth = thin ? 0.06 : 0.09;
  if (mode === 'wire') { c.shadowColor = ink; c.shadowBlur = 8; }
  const P = (f, col = fill) => { c.beginPath(); f(); if (col) { c.fillStyle = col; c.fill(); } c.stroke(); };
  let lf = fill;
  const line = (pts, wd) => { c.beginPath(); pts.forEach((q, k) => (k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); if (thin) { c.stroke(); return; } c.save(); c.lineWidth = wd + 0.18; c.strokeStyle = ink; c.stroke(); c.lineWidth = wd; c.strokeStyle = lf; c.stroke(); c.restore(); };
  const leg = (i) => { const p = ph + i * PI, a = Math.sin(p) * 0.45 * w, kb = Math.max(0, Math.cos(p)) * 0.6 * w;
    const H0 = [0.25 - i * 0.12, -2.0], dk = rot2(0.3, 0.95, a), K2 = [H0[0] + dk[0], H0[1] + dk[1]], da = rot2(-0.33, 0.78, a + kb), A = [K2[0] + da[0], K2[1] + da[1]], T = [A[0] + 0.5, A[1] + 0.2];
    lf = i ? fill2 : fill; line([K2, A, T], 0.34);
    c.save(); c.translate((H0[0] + K2[0]) / 2 + 0.05, (H0[1] + K2[1]) / 2 - 0.12); c.rotate(-a * 0.8); P(() => c.ellipse(0, 0, 0.52, 0.74, 0, 0, 7), lf); c.restore(); };
  leg(1);
  const wag = Math.sin(t * 2.2) * 0.25, jaw = o.jaw ?? 0.06, hd = o.head || 0;
  P(() => { c.moveTo(-0.5, -2.8); c.quadraticCurveTo(-3.0, -2.6 + wag, -5.6, -2.05 + wag * 2); c.quadraticCurveTo(-3.0, -1.95 + wag, -0.3, -1.5); c.closePath(); });
  P(() => c.ellipse(0.55, -2.15, 1.6, 0.95, -0.08, 0, 7));
  if (mode === 'skin') { c.fillStyle = '#e8d890'; c.beginPath(); c.ellipse(0.85, -1.75, 1.1, 0.45, -0.1, 0, PI); c.fill(); }
  if (mode === 'wire') { for (let k = -3; k <= 3; k++) { c.beginPath(); c.ellipse(0.55 + k * 0.45, -2.15, 0.12, 0.95 * Math.sqrt(1 - (k / 3.6) ** 2), 0, 0, 7); c.stroke(); } }
  P(() => c.ellipse(2.2, -2.75, 0.62, 0.5, -0.5, 0, 7));
  leg(0); lf = fill;
  line([[1.75, -2.2], [2.0, -1.85], [2.15, -1.9]], 0.12);
  c.save(); c.translate(2.55, -3.05); c.rotate(hd);
  c.save(); c.translate(0.05, 0.12); c.rotate(jaw); P(() => c.roundRect(0, 0, 1.35, 0.27, 0.1)); if (fill && jaw > 0.15) { c.fillStyle = '#c84a5a'; c.fillRect(0.1, 0.0, 1.1, 0.08); } c.restore();
  if (fill && jaw > 0.15) { c.fillStyle = '#5a1a22'; c.beginPath(); c.moveTo(0.1, 0.2); c.lineTo(1.25, 0.25); c.lineTo(1.25 * Math.cos(jaw) + 0.05, 0.12 + 1.25 * Math.sin(jaw)); c.closePath(); c.fill(); }
  P(() => c.roundRect(-0.25, -0.3, 1.55, 0.6, 0.2));
  if (fill) { c.fillStyle = '#fffaf0'; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(0.3 + k * 0.16, 0.28); c.lineTo(0.42 + k * 0.16, 0.28); c.lineTo(0.36 + k * 0.16, 0.44); c.closePath(); c.fill(); c.lineWidth = 0.04; c.stroke(); } c.lineWidth = 0.09; }
  if (mode === 'wire') { for (const k of [0.25, 0.65, 1.0]) { c.beginPath(); c.moveTo(k, -0.3); c.lineTo(k, 0.3); c.stroke(); } c.beginPath(); c.arc(0.2, -0.08, 0.09, 0, 7); c.stroke(); }
  else { c.fillStyle = mode === 'sil' ? '#e8e8e8' : '#ffffff'; c.beginPath(); c.arc(0.2, -0.08, 0.11, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(0.24, -0.07, 0.055, 0, 7); c.fill();
    c.strokeStyle = ink; c.lineWidth = 0.12; c.beginPath(); c.moveTo(0.02, -0.26); c.lineTo(0.42, -0.2); c.stroke(); }
  c.restore(); c.restore();
}
// a waveform (seeded), amplitude a(x 0..1) -> 0..1, in a box
function wave(c, x0, y0, w, h, seed, col, k = 1, amp = null) { c.strokeStyle = col; c.lineWidth = 2; c.beginPath();
  for (let i = 0; i <= w; i += 2) { const u = i / w, A = (amp ? amp(u) : 0.3 + 0.7 * Math.abs(Math.sin(u * 7 + seed))) * (0.55 + 0.45 * hash(i, seed)) * h * 0.48 * k; c.moveTo(x0 + i, y0 + h / 2 - A); c.lineTo(x0 + i, y0 + h / 2 + A); } c.stroke(); }
// little icons for the waveform tracks (tortoise, goose, dolphin, tiger, alligator, baby elephant)
function icon(c, kind, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 0.08; c.strokeStyle = '#111'; c.lineJoin = 'round';
  const F2 = (col, f) => { c.fillStyle = col; c.beginPath(); f(); c.fill(); c.stroke(); };
  if (kind === 'tortuga') { F2('#8a9a5a', () => c.ellipse(-0.75, 0.2, 0.22, 0.16, 0, 0, 7)); F2('#8a9a5a', () => { c.rect(-0.5, 0.25, 0.16, 0.3); c.rect(0.3, 0.25, 0.16, 0.3); }); F2('#6a5a3a', () => c.ellipse(0, 0.15, 0.62, 0.45, 0, PI, 0)); F2('#6a5a3a', () => c.rect(-0.62, 0.15, 1.24, 0.12)); }
  else if (kind === 'ganso') { F2('#ffffff', () => c.ellipse(0.1, 0.25, 0.5, 0.3, 0, 0, 7)); F2('#ffffff', () => { c.moveTo(-0.3, 0.1); c.quadraticCurveTo(-0.5, -0.4, -0.35, -0.55); c.lineTo(-0.2, -0.5); c.quadraticCurveTo(-0.3, -0.2, -0.1, 0.05); }); F2('#ff9a2a', () => { c.moveTo(-0.38, -0.55); c.lineTo(-0.7, -0.48); c.lineTo(-0.36, -0.44); }); }
  else if (kind === 'delfin') { F2('#7a9ab8', () => { c.moveTo(-0.7, 0.1); c.quadraticCurveTo(0, -0.45, 0.6, 0.05); c.lineTo(0.85, 0.1); c.lineTo(0.6, 0.18); c.quadraticCurveTo(0, 0.4, -0.7, 0.1); }); F2('#7a9ab8', () => { c.moveTo(-0.65, 0.1); c.lineTo(-0.9, -0.15); c.lineTo(-0.85, 0.35); }); }
  else if (kind === 'tigre') { F2('#ff9a2a', () => c.arc(0, 0, 0.55, 0, 7)); F2('#ff9a2a', () => { c.arc(-0.38, -0.42, 0.16, 0, 7); }); F2('#ff9a2a', () => { c.arc(0.38, -0.42, 0.16, 0, 7); }); c.fillStyle = '#111'; for (const sx of [-1, 1]) { c.fillRect(sx * 0.42 - 0.06, -0.1, 0.12, 0.05); c.fillRect(sx * 0.4 - 0.05, 0.08, 0.1, 0.05); } c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0.25, 0.25, 0.18, 0, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(-0.18, -0.08, 0.06, 0, 7); c.arc(0.18, -0.08, 0.06, 0, 7); c.fill(); }
  else if (kind === 'caiman') { F2('#5a8a3a', () => { c.moveTo(-0.9, 0.1); c.lineTo(0.9, 0.0); c.lineTo(0.9, 0.18); c.lineTo(-0.9, 0.3); c.closePath(); }); c.fillStyle = '#fff'; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(-0.6 + k * 0.25, 0.12); c.lineTo(-0.52 + k * 0.25, 0.12); c.lineTo(-0.56 + k * 0.25, 0.22); c.fill(); } F2('#5a8a3a', () => c.arc(-0.5, -0.05, 0.13, 0, 7)); }
  else if (kind === 'cria') { F2('#9a9aa8', () => c.arc(0, 0, 0.42, 0, 7)); F2('#b8a8b8', () => c.ellipse(-0.48, -0.05, 0.22, 0.34, 0, 0, 7)); F2('#b8a8b8', () => c.ellipse(0.48, -0.05, 0.22, 0.34, 0, 0, 7)); F2('#9a9aa8', () => { c.moveTo(-0.1, 0.25); c.quadraticCurveTo(0.0, 0.7, 0.35, 0.55); c.lineTo(0.3, 0.42); c.quadraticCurveTo(0.1, 0.5, 0.1, 0.25); }); c.fillStyle = '#111'; c.beginPath(); c.arc(-0.15, -0.05, 0.06, 0, 7); c.arc(0.15, -0.05, 0.06, 0, 7); c.fill(); }
  c.restore();
}
// the studio CRT: 1990s UI chrome around the picture (title bar, timecode)
const crtChrome = (c, W, H, label, tc) => { c.fillStyle = '#c8c8c8'; c.fillRect(0, 0, W, 18); c.fillStyle = '#1a1a8a'; c.fillRect(2, 2, W - 4, 14); c.fillStyle = '#ffffff'; c.font = `700 11px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(label, 6, 10);
  c.fillStyle = '#ffd43b'; c.textAlign = 'right'; c.fillText(tc, W - 6, H - 10); };
const gridFloor = (c, W, H, col, y0 = 0.74) => { c.strokeStyle = col; c.lineWidth = 1.2; for (let i = 0; i < 8; i++) { const y = H * y0 + (H * (1 - y0)) * (i / 7) ** 1.6; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } for (let i = -8; i <= 8; i++) { c.beginPath(); c.moveTo(W / 2 + i * 10, H * y0); c.lineTo(W / 2 + i * 70, H); c.stroke(); } };
// the raptor on the studio monitor: o.mode wire (mute, grey) | skin; o.jaw; o.err (the error box), o.wave (the hiss waveform 0..1)
const monRaptorDraw = (t, o = {}) => (c, W, H) => { c.fillStyle = o.mode === 'skin' ? '#0c1a2a' : '#0a0c12'; c.fillRect(0, 0, W, H);
  gridFloor(c, W, H, o.mode === 'skin' ? 'rgba(120,180,255,0.3)' : 'rgba(200,210,230,0.25)');
  raptorSide(c, W * (o.x ?? 0.36), H * 0.9, H / (o.zoom ?? 2.6), { mode: o.mode || 'wire', t, jaw: o.jaw || 0, neck: o.neck || 0 });
  if (o.wave) { c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(10, H * 0.06 + 18, W * 0.5, H * 0.16); wave(c, 16, H * 0.06 + 20, W * 0.5 - 12, H * 0.15, 4, '#7affa0', o.wave); }
  // a small grey «muted» speaker in the corner (the raptor has no voice yet)
  if (o.mute && !(o.err > 0.05)) { c.save(); c.translate(W - 46, 46); c.globalAlpha = 0.85; c.fillStyle = '#c8ccd4'; c.strokeStyle = '#c8ccd4'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-22, -7); c.lineTo(-13, -7); c.lineTo(-2, -17); c.lineTo(-2, 17); c.lineTo(-13, 7); c.lineTo(-22, 7); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(5, -8); c.lineTo(20, 8); c.moveTo(20, -8); c.lineTo(5, 8); c.stroke(); c.restore(); }
  if (o.err) { const k = o.err; c.save(); c.translate(W * 0.74, H * 0.3); c.scale(k, k); c.fillStyle = '#d8322a'; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.roundRect(-58, -40, 116, 80, 10); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-30, -12); c.lineTo(-16, -12); c.lineTo(0, -26); c.lineTo(0, 26); c.lineTo(-16, 12); c.lineTo(-30, 12); c.closePath(); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.moveTo(10, -12); c.lineTo(32, 12); c.moveTo(32, -12); c.lineTo(10, 12); c.stroke(); c.restore(); }
  crtChrome(c, W, H, o.label || 'RAPTOR_v3.ANIM', o.tc || '00:14:22'); scan(c, W, H); };
// the T-rex on the studio monitor (roar!): jaw, and the silly squeak bubble k
const monRexDraw = (t, o = {}) => (c, W, H) => { c.fillStyle = '#0c1a2a'; c.fillRect(0, 0, W, H); gridFloor(c, W, H, 'rgba(120,180,255,0.3)');
  rexSide(c, W * 0.12, H * 1.02, H / 4.6, { mode: 'skin', t, jaw: o.jaw || 0.06, head: o.head || 0 });
  if (o.squeak > 0) { const k = o.squeak; c.save(); c.translate(W * 0.8, H * 0.16); c.scale(k, k); c.rotate(0.08 * Math.sin(t * 40)); c.fillStyle = '#ffffff'; c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 62, 34, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-40, 22); c.lineTo(-60, 46); c.lineTo(-20, 28); c.fill(); letter(c, '¡ÑIIIK!', 0, 2, 26, '#d8322a'); c.restore(); }
  crtChrome(c, W, H, 'T-REX_RUGIDO_v12', '00:31:05'); scan(c, W, H); };
// a roaring tiger face (front) and a snapping caiman head (side, facing right) for the console layers; jaw 0..1
function tigerHead(c, x, y, s, jaw) { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 0.07; c.strokeStyle = '#111';
  const F = (col, path) => { c.fillStyle = col; c.beginPath(); path(); c.fill(); c.stroke(); };
  for (const sx of [-1, 1]) { F('#ff9a2a', () => c.arc(sx * 0.62, -0.62, 0.24, 0, 7)); c.fillStyle = '#ffe0c0'; c.beginPath(); c.arc(sx * 0.62, -0.6, 0.12, 0, 7); c.fill(); }
  F('#ff9a2a', () => c.ellipse(0, 0, 0.92, 0.82, 0, 0, 7));
  c.fillStyle = '#111'; for (const sx of [-1, 1]) { for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(sx * 0.92, -0.2 + k * 0.2); c.lineTo(sx * (0.55 - k * 0.04), -0.15 + k * 0.22); c.lineTo(sx * 0.92, -0.08 + k * 0.2); c.fill(); } }
  for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * 0.18 - 0.05, -0.8); c.lineTo(k * 0.14, -0.5 + Math.abs(k) * 0.1); c.lineTo(k * 0.18 + 0.05, -0.8); c.fill(); }
  F('#fff4e0', () => c.ellipse(0, 0.32, 0.5, 0.36 + 0.18 * jaw, 0, 0, 7));
  for (const sx of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(sx * 0.32, -0.2, 0.16, 0.13, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(sx * 0.3, -0.18, 0.07, 0, 7); c.fill();
    c.lineWidth = 0.09; c.beginPath(); c.moveTo(sx * 0.5, -0.42); c.lineTo(sx * 0.16, -0.32); c.stroke(); c.lineWidth = 0.07; }
  F('#d86a7a', () => { c.moveTo(-0.12, 0.08); c.lineTo(0.12, 0.08); c.lineTo(0, 0.2); c.closePath(); });
  if (jaw > 0.02) { F('#5a0e1a', () => c.ellipse(0, 0.42 + 0.1 * jaw, 0.3, 0.06 + 0.26 * jaw, 0, 0, 7)); c.fillStyle = '#fff';
    for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 0.2, 0.3 + 0.04 * jaw); c.lineTo(sx * 0.13, 0.3 + 0.04 * jaw); c.lineTo(sx * 0.165, 0.46 + 0.06 * jaw); c.fill(); } }
  c.restore(); }
function caimanHead(c, x, y, s, jaw) { c.save(); c.translate(x - 0.35 * s, y + 0.1 * s); c.scale(s, s); c.lineWidth = 0.06; c.strokeStyle = '#111';
  const F = (col, path) => { c.fillStyle = col; c.beginPath(); path(); c.fill(); c.stroke(); }, a = 0.45 * jaw;
  // lower jaw (hinged at the back, swings down), then the upper jaw (swings up)
  c.save(); c.rotate(a * 0.5); F('#6a9a4a', () => { c.moveTo(-0.5, 0.05); c.lineTo(1.55, 0.05); c.quadraticCurveTo(1.7, 0.12, 1.5, 0.24); c.lineTo(-0.4, 0.34); c.closePath(); });
  c.fillStyle = '#fff'; for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(-0.1 + k * 0.22, 0.05); c.lineTo(0.02 + k * 0.22, 0.05); c.lineTo(-0.04 + k * 0.22, -0.1); c.fill(); } c.restore();
  c.save(); c.rotate(-a); F('#5a8a3a', () => { c.moveTo(-0.55, 0.05); c.lineTo(-0.5, -0.32); c.quadraticCurveTo(0.2, -0.36, 1.5, -0.14); c.quadraticCurveTo(1.72, -0.06, 1.58, 0.05); c.closePath(); });
  c.fillStyle = '#fff'; for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(-0.05 + k * 0.22, 0.04); c.lineTo(0.07 + k * 0.22, 0.04); c.lineTo(0.01 + k * 0.22, 0.18); c.fill(); }
  F('#5a8a3a', () => c.arc(-0.2, -0.36, 0.2, 0, 7)); c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(-0.18, -0.4, 0.11, 0, 7); c.fill(); c.fillStyle = '#111'; c.fillRect(-0.2, -0.49, 0.04, 0.18);
  F('#5a8a3a', () => c.arc(1.45, -0.18, 0.07, 0, 7)); c.fillStyle = '#2a4a1a'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(0.2 + k * 0.28, -0.24 + k * 0.025, 0.04, 0, 7); c.fill(); } c.restore();
  c.restore(); }
// the console's little screen: the tortoise waveform (mix!) and the three layers (layers): k = how many lit, tiger t
const consoleScreenDraw = (mode, t, k = 1) => (c, W, H) => { c.fillStyle = '#06120c'; c.fillRect(0, 0, W, H);
  if (mode === 'mix') { c.fillStyle = '#1a3a2a'; c.fillRect(0, 0, W, 22); c.fillStyle = '#7affa0'; c.font = `700 15px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('PISTA 1 · TORTUGAS', 10, 12);
    icon(c, 'tortuga', 48, H * 0.55, 34); const play = (t * 0.35) % 1; wave(c, 96, H * 0.22, W - 110, H * 0.66, 2, '#7affa0', k);
    c.fillStyle = '#ffd43b'; c.fillRect(96 + play * (W - 110), H * 0.2, 3, H * 0.7); }
  else { const names = ['CRÍA DE ELEFANTE', 'TIGRE', 'CAIMÁN'], cols = ['#ff9a5a', '#ffd43b', '#9aff7a'], rh = (H - 12) / 3;
    for (let i = 0; i < 3; i++) { const y0 = 6 + i * rh, h = rh - 6, on = clamp01((k - i) * 4), a = 0.2 + 0.8 * on, cy = y0 + h / 2;
      // the layer pops in when it is added (overshoot), and its animal comes alive: the tiger roars, the caiman snaps
      const age = Math.max(0, (k - i - 0.75) * 1.2), pop = on * (1 + 0.45 * Math.exp(-age * 3) * Math.sin(age * 9 + 0.6));
      c.globalAlpha = a; c.fillStyle = on > 0.5 ? '#14301f' : '#0e1e16'; c.fillRect(6, y0, W - 12, h); c.strokeStyle = cols[i]; c.lineWidth = on > 0.5 ? 2 : 1; c.strokeRect(6, y0, W - 12, h);
      c.save(); c.translate(54, cy); c.scale(i === 0 ? 1 : Math.max(0.6, pop), i === 0 ? 1 : Math.max(0.6, pop));
      if (i === 0) icon(c, 'cria', 0, 0, 36);
      else if (i === 1) tigerHead(c, 0, 0, 40, on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 6.5)) : 0);
      else caimanHead(c, 0, 0, 44, on ? Math.max(0, Math.sin(t * 9)) ** 0.6 : 0);
      c.restore();
      c.fillStyle = cols[i]; c.font = `800 22px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(names[i], 108, y0 + 6);
      wave(c, 108, y0 + 32, W - 124, h - 38, 3 + i * 5, cols[i], 1, i === 0 ? (u) => Math.max(0, Math.sin(u * PI * 1.2)) ** 0.5 : i === 1 ? (u) => 0.5 + 0.5 * Math.sin(u * 9) ** 2 : (u) => 0.4 + 0.3 * Math.sin(u * 3)); c.globalAlpha = 1; }
    c.fillStyle = '#ffffff'; const play = ((t - 46.8) * 0.4) % 1; c.fillRect(108 + Math.max(0, play) * (W - 124), 4, 3, H - 8); }
  scan(c, W, H); };
// the cinema screen: a generic jungle at dusk and a roaring toon T-rex in colour (green, cream belly); a small moon in the
// corner (no titles, nothing like a logo: no dark dinosaur inside a circle)
const filmDraw = (t, jaw) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a3a6a'); g.addColorStop(0.6, '#7a5a8a'); g.addColorStop(1, '#d8805a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#f4f0d0'; c.beginPath(); c.arc(W * 0.1, H * 0.15, H * 0.07, 0, 7); c.fill();
  for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + 0.4 * hash(i, 8)})`; c.fillRect(hash(i, 9) * W, hash(i, 10) * H * 0.45, 2, 2); }
  c.fillStyle = '#1e3a2a'; c.fillRect(0, H * 0.84, W, H); for (let i = 0; i < 7; i++) { const px = i * W / 6 + 20 * Math.sin(i * 3); c.fillStyle = '#2a2018'; c.fillRect(px - 4, H * 0.35, 8, H * 0.5); c.fillStyle = '#1e4a2e'; for (let k = 0; k < 6; k++) { const a = -PI / 2 + (k - 2.5) * 0.55; c.beginPath(); c.ellipse(px + Math.cos(a) * 36, H * 0.36 + Math.sin(a) * 12, 40, 8, a, 0, 7); c.fill(); } }
  rexSide(c, W * 0.42, H * 0.97, H / 4.3, { mode: 'skin', t, jaw, head: -0.35 * jaw }); };
// tags and signs
const signDraw = (s, bg, fg, sub) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = Math.max(4, H / 18); c.strokeRect(H / 18, H / 18, W - H / 9, H - H / 9);
  fitLetter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, W * 0.84, H * (sub ? 0.4 : 0.56), fg); if (sub) fitLetter(c, sub, W / 2, H * 0.74, W * 0.8, H * 0.2, fg, FONT, 700); };
const woodDraw = (base, line) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'; c.fillRect(0, i * H / 8, W, H / 8); c.fillStyle = line; c.fillRect(0, i * H / 8, W, 3); c.fillRect(hash(i, 5) * W, i * H / 8, 3, H / 8); } };
const dirtDraw = (base, specks, n = 500) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { c.fillStyle = specks[i % specks.length]; c.beginPath(); c.arc(hash(i, 5) * W, hash(i, 6) * H, 1.5 + hash(i, 7) * 5, 0, 7); c.fill(); } };
const tileDraw = (base, grout) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); c.fillStyle = grout; const n = 8; for (let i = 0; i <= n; i++) { c.fillRect(i * W / n - 1, 0, 2, H); c.fillRect(0, i * H / n - 1, W, 2); } };
const curtainDraw = (a, b) => (c, W, H) => { for (let x = 0; x < W; x++) { const k = 0.5 + 0.5 * Math.sin(x / W * PI * 18); c.fillStyle = new THREE.Color(a).lerp(new THREE.Color(b), k).getStyle(); c.fillRect(x, 0, 1, H); } };
const rugDraw = (c, W, H) => { c.fillStyle = '#8a3a3a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8c87a'; c.lineWidth = 10; c.strokeRect(14, 14, W - 28, H - 28); c.strokeStyle = '#2a3a5a'; c.lineWidth = 8; c.strokeRect(34, 34, W - 68, H - 68);
  c.fillStyle = '#e8c87a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(W / 2, H / 2 - 80 + i * 10); c.lineTo(W / 2 + 80 - i * 10, H / 2); c.lineTo(W / 2, H / 2 + 80 - i * 10); c.lineTo(W / 2 - 80 + i * 10, H / 2); c.closePath(); c.fillStyle = i % 2 ? '#2a3a5a' : '#e8c87a'; c.fill(); } };
const wallpaperDraw = (a, b) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; for (let i = 0; i < 8; i++) c.fillRect(i * W / 8, 0, W / 32, H); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { c.beginPath(); c.arc((i + 0.56) * W / 8, (j + 0.5) * H / 8, 4, 0, 7); c.fill(); } };
const skyTVDraw = (t) => (c, W, H) => { c.fillStyle = '#2a3a6a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(255,255,255,${0.1 + 0.3 * hash(i, Math.floor(t * 12))})`; c.fillRect(hash(i, 1) * W, hash(i, 2 + Math.floor(t * 12)) * H, 2, 2); } scan(c, W, H); };

// ================================================================ the animals (toons built here)
// C1 actor registry for the probe: root.userData.actor = { head, R, name }
const setActor = (root, head, R, name) => { Object.defineProperty(root.userData, 'actor', { configurable: true, writable: true, enumerable: false,
  value: { head, get R() { return R * root.scale.x; }, name, kind: name } }); root.name = name; };
// a toon eye: white, a pupil (with a glint) that looks around, an upper lid that closes, a brow above; on a group facing +z
function toonEye(r, lidCol, o = {}) {
  const g = new THREE.Group();
  g.add(outline(mesh(new THREE.SphereGeometry(r, 18, 14), toonMat(o.white || '#fbfbf6')), r * 0.12));
  const pup = new THREE.Group(); g.add(pup);
  const pm = mesh(new THREE.SphereGeometry(r * (o.pupil ?? 0.55), 14, 10), glowMat(o.iris || '#0c0c10'), { cast: false }); pm.scale.z = 0.5; pm.position.z = r * 0.78; pup.add(pm);
  const gl = mesh(new THREE.SphereGeometry(r * 0.17, 8, 6), glowMat('#ffffff'), { cast: false }); gl.position.set(r * 0.2, r * 0.25, r * 0.98); pup.add(gl);
  const lid = new THREE.Group(); g.add(lid);
  const lm = outline(mesh(new THREE.SphereGeometry(r * 1.08, 18, 10, 0, PI * 2, 0, PI / 2), toonMat(lidCol)), r * 0.1); lid.add(lm);
  const brow = mesh(new THREE.CapsuleGeometry(r * 0.16, r * 0.9, 4, 8), glowMat(o.brow || '#1a1a1a'), { cast: false }); brow.rotation.z = PI / 2; brow.position.set(0, r * 1.45, r * 0.55); g.add(brow);
  // close 0 (open) .. 1 (shut); look [x, y] -1..1; tilt: brow angle (+ = angry, for the left eye pass -tilt)
  g.userData.set = (close, look = [0, 0], tilt = 0, browY = 0) => { lid.rotation.x = lerp(-PI / 2 - 0.25, 0.08, clamp01(close)); pup.rotation.set(-look[1] * 0.45, look[0] * 0.5, 0);
    brow.rotation.set(0, 0, PI / 2 + tilt); brow.position.y = r * (1.45 + browY); };
  g.userData.set(0); g.userData.brow = brow; g.userData.pupil = pm;
  return g;
}

// ---------------------------------------------------------------- a giant tortoise: a domed shell with plates, an elephant-leg stance,
// a long wrinkly neck that comes out (ext 1) or hides in the shell (ext 0), a beak mouth, big eyes with lids and brows, blush.
// Facing +z, feet on y = 0; shell about 1.2 m long, 1 m high.
function makeTortoise(o = {}) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skin = o.skin || '#9a9a7a', shellC = o.shell || '#7a6a42', dark = o.dark || '#3a2e1a';
  const skinM = toonMat('#ffffff', { map: rtex(64, 64, scaleDraw(skin, new THREE.Color(skin).offsetHSL(0, 0, -0.14).getStyle()), 3, 3) });
  const legs = [];
  for (const [x, z] of [[-0.4, 0.42], [0.4, 0.42], [-0.4, -0.42], [0.4, -0.42]]) {
    const piv = new THREE.Group(); piv.position.set(x, 0.44, z); body.add(piv);
    const L = outline(mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.44, 14), skinM), 0.012); L.position.y = -0.22; piv.add(L);
    for (const k of [-1, 0, 1]) piv.add(ball(0.032, '#e8dcc0', k * 0.065, -0.42, 0.12, 0.004));
    legs.push({ piv, x, z });
  }
  const shellT = tex(512, 512, scuteDraw(shellC, dark, new THREE.Color(shellC).offsetHSL(0, 0, -0.08).getStyle()));
  const shell = outline(mesh(new THREE.SphereGeometry(0.6, 44, 22, 0, PI * 2, 0, PI / 2), toonMat('#ffffff', { map: shellT })), 0.02);
  shell.scale.set(1.0, 1.08, 1.25); shell.position.y = 0.38; body.add(shell);
  const rim = outline(mesh(new THREE.TorusGeometry(0.6, 0.065, 10, 40), toonMat(new THREE.Color(shellC).offsetHSL(0, 0, -0.06).getStyle())), 0.012); rim.rotation.x = PI / 2; rim.scale.set(1, 1.25, 1); rim.position.y = 0.39; body.add(rim);
  const plast = mesh(new THREE.SphereGeometry(0.58, 24, 12), toonMat('#d8c48a')); plast.scale.set(1, 0.28, 1.2); plast.position.y = 0.38; body.add(plast);
  const tail = outline(mesh(new THREE.ConeGeometry(0.06, 0.18, 10), skinM), 0.008); tail.rotation.x = -PI / 2 - 0.5; tail.position.set(0, 0.36, -0.8); body.add(tail);
  // the neck (slides out of the shell) and the head
  const neckG = new THREE.Group(); neckG.position.set(0, 0.5, 0.6); body.add(neckG);
  const ng = new THREE.CapsuleGeometry(0.1, 0.32, 6, 14); ng.rotateX(PI / 2); ng.translate(0, 0, 0.18);
  const neck = outline(mesh(ng, skinM), 0.012); neckG.add(neck);
  for (let k = 0; k < 3; k++) { const w = mesh(new THREE.TorusGeometry(0.102, 0.012, 6, 18), toonMat(new THREE.Color(skin).offsetHSL(0, 0, -0.12).getStyle())); w.position.z = 0.08 + k * 0.1; w.scale.set(1, 0.9, 1); neckG.add(w); }
  const head = new THREE.Group(); head.position.set(0, 0.06, 0.42); neckG.add(head);
  const skull = outline(mesh(new THREE.SphereGeometry(0.16, 22, 16), skinM), 0.014); skull.scale.set(1.0, 0.9, 1.15); head.add(skull);
  const snout = outline(mesh(new THREE.SphereGeometry(0.11, 18, 12), skinM), 0.012); snout.scale.set(0.95, 0.72, 0.9); snout.position.set(0, -0.04, 0.12); head.add(snout);
  for (const s of [-1, 1]) head.add(ball(0.012, '#1a1a1a', s * 0.03, 0.0, 0.215, 0));
  const jaw = new THREE.Group(); jaw.position.set(0, -0.07, 0.04); head.add(jaw);
  const jm = outline(mesh(new THREE.SphereGeometry(0.1, 16, 10), skinM), 0.01); jm.scale.set(0.9, 0.42, 0.95); jm.position.set(0, -0.02, 0.08); jaw.add(jm);
  const mouthIn = mesh(new THREE.SphereGeometry(0.085, 14, 8), toonMat('#7a2a32')); mouthIn.scale.set(0.85, 0.35, 0.8); mouthIn.position.set(0, -0.075, 0.1); head.add(mouthIn);
  const lipLine = mesh(new THREE.TorusGeometry(0.095, 0.008, 6, 20, PI), glowMat('#1a1a1a'), { cast: false }); lipLine.rotation.set(PI / 2, 0, 0); lipLine.scale.set(1, 1, 1); lipLine.position.set(0, -0.07, 0.1); head.add(lipLine);
  const eyes = [];
  for (const s of [-1, 1]) { const e = toonEye(0.062, skin); e.position.set(s * 0.1, 0.055, 0.1); e.rotation.y = s * 0.35; head.add(e); eyes.push({ e, s }); }
  const blush = [];
  for (const s of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshBasicMaterial({ color: '#ff7a9a', transparent: true, opacity: 0.85 }), { cast: false }); b.scale.set(1.3, 0.6, 0.4); b.position.set(s * 0.125, -0.03, 0.12); b.rotation.y = s * 0.6; head.add(b); blush.push(b); }
  setActor(root, head, o.R ?? 0.22, o.name || 'tortuga');
  root.userData.contact = 0.62;
  const self = {
    root, body, head, neckG, shell, eyes, jaw, legs,
    // q: walk, bob, roll, pitch, ext (neck out 0..1), neckUp, neckYaw, headPitch, headYaw, headRoll, close (lids), look, mouth, angry, blush, sad
    pose(t, q = {}) {
      const w = q.walk || 0, ph = t * 4 + (o.seed || 0);
      body.position.y = (q.bob || 0) + 0.015 * Math.sin(t * 1.6 + (o.seed || 0)) * (1 - w) + 0.02 * Math.abs(Math.sin(ph)) * w;
      body.rotation.set(q.pitch || 0, 0, (q.roll || 0) + 0.04 * Math.sin(ph) * w);
      legs.forEach((L, i) => { L.piv.rotation.x = w * 0.35 * Math.sin(ph + (i === 0 || i === 3 ? 0 : PI)); });
      const ext = clamp01(q.ext ?? 1);
      neckG.position.set(0, 0.5 - 0.06 * (1 - ext), lerp(0.18, 0.6, ext)); neckG.scale.setScalar(lerp(0.6, 1, ext));
      const br = 0.02 * Math.sin(t * 2.1 + (o.seed || 0));
      neckG.rotation.set(-(q.neckUp || 0) - br, q.neckYaw || 0, 0);
      head.rotation.set((q.headPitch || 0) + br, q.headYaw || 0, q.headRoll || 0);
      jaw.rotation.x = 0.55 * (q.mouth || 0); mouthIn.visible = (q.mouth || 0) > 0.05;
      const an = q.angry || 0, sd = q.sad || 0;
      for (const { e, s } of eyes) e.userData.set(q.close ?? 0.12, q.look || [0, 0], s * (0.4 * an - 0.4 * sd), 0.25 * (q.brow || 0));
      for (const b of blush) { b.visible = (q.blush || 0) > 0.02; b.material.opacity = 0.85 * clamp01(q.blush || 0); }
      return self;
    },
    headW() { root.updateMatrixWorld(true); return head.getWorldPosition(V()); },
    pt(x, y, z) { root.updateMatrixWorld(true); return body.localToWorld(V(x, y, z)); },
  };
  return self.pose(0);
}

// ---------------------------------------------------------------- a goose: white, an S neck (a tapered tube on a curve that bends from upright to a
// low forward hiss), an orange beak that opens, wings that spread and flap, puffs up (angry), angry brows; feet on y = 0, facing +z
function makeGoose(o = {}) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.position.y = 0.44;
  const WH = o.col || '#f6f4ee', G2 = o.col2 || '#dcd8d0', OR = '#ff9a2a';
  const torso = outline(mesh(new THREE.SphereGeometry(0.26, 24, 18), toonMat(WH)), 0.012); torso.scale.set(0.85, 0.78, 1.3); body.add(torso);
  const tail = new THREE.Group(); tail.position.set(0, 0.08, -0.3); body.add(tail);
  { const tm = outline(mesh(new THREE.ConeGeometry(0.11, 0.24, 12), toonMat(WH)), 0.01); tm.rotation.x = -PI / 2 - 0.7; tm.position.z = -0.06; tail.add(tm); }
  const wings = [];
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * 0.2, 0.1, 0.14); body.add(piv);
    const wm = outline(mesh(new THREE.SphereGeometry(0.2, 18, 12), toonMat(G2)), 0.01); wm.scale.set(0.22, 0.55, 1.3); wm.position.set(s * 0.02, -0.02, -0.2); piv.add(wm);
    for (let k = 0; k < 3; k++) { const f = outline(mesh(new THREE.ConeGeometry(0.05, 0.24, 8), toonMat(k % 2 ? WH : G2)), 0.006); f.rotation.x = -PI / 2 + 0.25 * k; f.scale.set(0.45, 1, 1); f.position.set(s * 0.02, -0.03 - k * 0.04, -0.44 - k * 0.02); piv.add(f); }
    wings.push({ piv, s }); }
  const legs = [];
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * 0.1, -0.13, 0.03); body.add(piv);
    piv.add(cylM(0.026, 0.026, 0.3, OR, 0, -0.15, 0, 0.004));
    const sh = new THREE.Shape(); sh.moveTo(0, -0.02); sh.lineTo(-0.085, 0.15); sh.lineTo(0, 0.115); sh.lineTo(0.085, 0.15); sh.closePath();
    const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: false }); fg.rotateX(PI / 2);
    const fm = outline(mesh(fg, toonMat(OR)), 0.004); fm.position.set(0, -0.29, -0.02); piv.add(fm);
    legs.push({ piv, s }); }
  // the neck: one tapered tube laid along the bezier every frame (rings x segments), so its outline is a single smooth contour
  const NR = 16, NS = 16, neckGeo = new THREE.BufferGeometry(), nIdx = [];
  neckGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NR * NS * 3), 3));
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS, c = (i + 1) * NS + j, d = (i + 1) * NS + (j + 1) % NS; nIdx.push(a, b, c, b, d, c); }
  neckGeo.setIndex(nIdx);
  const neckM = outline(mesh(neckGeo, toonMat(WH)), 0.01); neckM.frustumCulled = false; neckM.children.forEach((k) => (k.frustumCulled = false)); body.add(neckM);
  const layNeck = (A, B, C, pf) => { const pos = neckGeo.attributes.position, S0 = V(1, 0, 0), N = V(), Bn = V();
    for (let i = 0; i < NR; i++) { const u = i / (NR - 1), P = bez(A, B, C, u), T = bez(A, B, C, Math.min(1, u + 0.02)).sub(bez(A, B, C, Math.max(0, u - 0.02))).normalize();
      N.copy(S0).addScaledVector(T, -S0.dot(T)).normalize(); Bn.crossVectors(T, N); const r = lerp(0.092, 0.06, u) * (1 + 0.2 * pf * (1 - u));
      for (let j = 0; j < NS; j++) { const th = j / NS * PI * 2, x = Math.cos(th) * r, y = Math.sin(th) * r; pos.setXYZ(i * NS + j, P.x + N.x * x + Bn.x * y, P.y + N.y * x + Bn.y * y, P.z + N.z * x + Bn.z * y); } }
    pos.needsUpdate = true; neckGeo.computeVertexNormals(); };
  const ruff = new THREE.Group(); body.add(ruff);
  for (let i = 0; i < 9; i++) { const c = outline(mesh(new THREE.ConeGeometry(0.035, 0.12, 6), toonMat(WH)), 0.005); ruff.add(c); }
  const head = new THREE.Group(); body.add(head);
  const hm = outline(mesh(new THREE.SphereGeometry(0.1, 20, 14), toonMat(WH)), 0.011); hm.scale.set(0.85, 0.9, 1.12); head.add(hm);
  const beakU = outline(mesh(new THREE.ConeGeometry(0.055, 0.16, 12), toonMat(OR)), 0.008); beakU.rotation.x = PI / 2; beakU.scale.set(1, 1, 0.65); beakU.position.set(0, -0.005, 0.15); head.add(beakU);
  head.add(ball(0.016, '#3a2a1a', 0, 0.012, 0.225, 0));
  const jaw = new THREE.Group(); jaw.position.set(0, -0.03, 0.08); head.add(jaw);
  const beakL = outline(mesh(new THREE.ConeGeometry(0.04, 0.13, 10), toonMat('#f08a1a')), 0.007); beakL.rotation.x = PI / 2; beakL.scale.set(1, 1, 0.45); beakL.position.set(0, -0.01, 0.07); jaw.add(beakL);
  const tongue = mesh(new THREE.SphereGeometry(0.03, 10, 8), toonMat('#ff6a8a')); tongue.scale.set(0.8, 0.4, 1.4); tongue.position.set(0, 0.005, 0.06); jaw.add(tongue);
  const eyes = [];
  for (const s of [-1, 1]) { const e = toonEye(0.032, WH, { pupil: 0.62 }); e.position.set(s * 0.065, 0.035, 0.045); e.rotation.y = s * 0.7; head.add(e); eyes.push({ e, s }); }
  const tie = new THREE.Group(); tie.visible = false; body.add(tie);
  for (const s of [-1, 1]) { const c = outline(mesh(new THREE.ConeGeometry(0.06, 0.1, 4), toonMat('#1a1a1e')), 0.005); c.rotation.z = s * PI / 2; c.position.x = s * 0.05; tie.add(c); }
  tie.add(ball(0.025, '#1a1a1e', 0, 0, 0, 0.004));
  setActor(root, head, o.R ?? 0.16, o.name || 'ganso');
  root.userData.contact = 0.3;
  const N0 = V(0, 0.1, 0.24);
  const self = {
    root, body, head, wings, tie,
    // q: walk, run, puff, hiss (0 up .. 1 low forward), stretch (alarm, head high), beak, wings (open 0..1), flap, headYaw, headPitch, angry, close, look, waddle
    pose(t, q = {}) {
      const w = Math.max(q.walk || 0, q.run || 0), sp = q.run ? 15 : 9, ph = t * sp + (o.seed || 0), pf = clamp01(q.puff || 0), hs = clamp01(q.hiss || 0), st = clamp01(q.stretch || 0);
      body.position.y = 0.44 + 0.025 * Math.abs(Math.sin(ph)) * w + 0.03 * pf;
      body.rotation.set(-0.08 * hs + 0.05 * pf - 0.12 * (q.run || 0), q.bodyYaw || 0, 0.09 * Math.sin(ph) * w);
      torso.scale.set(0.85 * (1 + 0.22 * pf), 0.78 * (1 + 0.25 * pf), 1.3 * (1 + 0.08 * pf));
      legs.forEach((L, i) => { L.piv.rotation.x = 0.6 * Math.sin(ph + i * PI) * w; });
      const wo = clamp01(q.wings || 0), fl = q.flap || 0;
      wings.forEach(({ piv, s }) => { piv.rotation.set(-0.25 * wo, 0, s * (-1.35 * wo - fl * (0.4 + 0.4 * Math.sin(t * 16)))); });
      tail.rotation.set(0.2 * pf, 0.25 * Math.sin(t * 9) * (w + 0.2), 0);
      // the neck: a bezier from the chest to the head, between upright (0), hiss (1) and stretch
      const Hn = V(0, 0.62, 0.36).lerp(V(0, 0.2, 0.82), hs).lerp(V(0, 0.78, 0.42), st), Cn = V(0, 0.5, 0.16).lerp(V(0, 0.26, 0.52), hs).lerp(V(0, 0.6, 0.26), st);
      Hn.y += 0.02 * Math.sin(t * 2.3 + (o.seed || 0)); Hn.x += 0.03 * Math.sin(t * 1.7) * (1 - hs);
      layNeck(N0, Cn, Hn, pf);
      ruff.children.forEach((c, i) => { const u = 0.15 + 0.7 * (i / 8), p = bez(N0, Cn, Hn, u), tg = bez(N0, Cn, Hn, Math.min(1, u + 0.05)).sub(p).normalize();
        c.position.copy(p).add(V(0, 0.06, -0.04).multiplyScalar(0.6 + pf)); c.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 1, -0.6).add(tg.multiplyScalar(-0.3)).normalize()); c.scale.setScalar(0.15 + 0.5 * pf); c.visible = pf > 0.05; });
      head.position.copy(Hn);
      head.rotation.set((q.headPitch || 0) + 0.45 * hs - 0.15 * st, q.headYaw || 0, q.headRoll || 0);
      const bk = clamp01(q.beak ?? 0); jaw.rotation.x = 0.7 * bk; tongue.visible = bk > 0.15;
      const an = clamp01(q.angry ?? pf);
      for (const { e, s } of eyes) e.userData.set(q.close ?? 0.05, q.look || [0, 0], s * 0.7 * an, -0.1 * an);
      tie.visible = !!q.tie; tie.position.copy(bez(N0, Cn, Hn, 0.12)).add(V(0, -0.02, 0.07));
      return self;
    },
    headW() { root.updateMatrixWorld(true); return head.getWorldPosition(V()); },
    beakW() { root.updateMatrixWorld(true); return head.localToWorld(V(0, -0.02, 0.2)); },
  };
  return self.pose(0);
}

// ---------------------------------------------------------------- dolphins and whales: a lathed body along +z (head at +z), two-tone
// by vertex colour (dark back, light belly), a tail section on a pivot (the stroke), flukes, flippers, a dorsal fin, eyes, blowhole;
// a dolphin has a beak with a jaw that opens; a whale has knobs on the head, long white flippers and throat grooves.
const DOLPHIN_PROF = [[0, 0.07], [0.08, 0.15], [0.25, 0.42], [0.42, 0.72], [0.56, 0.92], [0.68, 1.0], [0.8, 0.94], [0.9, 0.78], [0.96, 0.58], [1, 0.36]];
const WHALE_PROF = [[0, 0.06], [0.1, 0.16], [0.26, 0.44], [0.42, 0.78], [0.56, 0.96], [0.68, 1.0], [0.8, 0.95], [0.9, 0.84], [0.97, 0.64], [1, 0.4]];
function makeCetacean(o = {}) {
  const whale = !!o.whale, L = o.L ?? (whale ? 11 : 2.3), R = o.R ?? (whale ? 1.5 : 0.31), topC = new THREE.Color(o.top || (whale ? '#3a4a66' : '#6a8cb0')), botC = new THREE.Color(o.belly || (whale ? '#e4e8ee' : '#eef2f6'));
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); root.rotation.order = 'YXZ';
  const pts = new THREE.SplineCurve((o.prof || (whale ? WHALE_PROF : DOLPHIN_PROF)).map(([s, r]) => new THREE.Vector2(s, r))).getPoints(80);
  const radAt = (s) => { let i = 1; while (i < pts.length - 1 && pts[i].x < s) i++; const a = pts[i - 1], b = pts[i]; return lerp(a.y, b.y, clamp01((s - a.x) / Math.max(1e-6, b.x - a.x))) * R; };
  const zOf = (s) => s * L - L / 2, SPLIT = 0.36;
  const mat = toonMat('#ffffff', { vertexColors: true });
  const lathe = (s0, s1, dz) => { const P = []; for (let i = 0; i <= 40; i++) { const s = lerp(s0, s1, i / 40); P.push(new THREE.Vector2(Math.max(0.004, radAt(s) * (whale && s > 0.9 ? 0.92 : 1)), zOf(s) - dz)); }
    if (s1 >= 1) P.push(new THREE.Vector2(0.001, zOf(1) - dz + 0.02 * L));
    const g = new THREE.LatheGeometry(P, 40); g.rotateX(PI / 2); g.scale(o.sx ?? (whale ? 1.08 : 0.88), whale ? 0.86 : 1, 1);
    const p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i) + dz, r = Math.max(1e-3, radAt((z + L / 2) / L));
      let k = y > r * (-0.2 + 0.12 * Math.sin(z / L * 14)) ? 0 : 1;
      if (whale && k && Math.abs(Math.sin(x / R * 22)) > 0.78 && z > 0) k = 0.55;
      const c = topC.clone().lerp(botC, k); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
  const front = outline(mesh(lathe(SPLIT - 0.02, 1, 0), mat), whale ? 0.05 : 0.016); body.add(front);
  const tail = new THREE.Group(); tail.position.z = zOf(SPLIT); body.add(tail);
  tail.add(outline(mesh(lathe(0, SPLIT, zOf(SPLIT)), mat), whale ? 0.05 : 0.016));
  const topM = toonMat(topC.getStyle()), botM = toonMat(botC.getStyle());
  // flukes
  { const s = new THREE.Shape(); s.moveTo(0, 0.1); s.quadraticCurveTo(0.3, 0.06, 0.5, -0.05); s.quadraticCurveTo(0.9, -0.25, 1.05, -0.6); s.quadraticCurveTo(0.6, -0.5, 0.25, -0.45); s.quadraticCurveTo(0.06, -0.4, 0, -0.32);
    s.quadraticCurveTo(-0.06, -0.4, -0.25, -0.45); s.quadraticCurveTo(-0.6, -0.5, -1.05, -0.6); s.quadraticCurveTo(-0.9, -0.25, -0.5, -0.05); s.quadraticCurveTo(-0.3, 0.06, 0, 0.1);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -0.03); g.rotateX(PI / 2);
    const fk = whale ? 2.2 : 0.42, f = outline(mesh(g, topM), whale ? 0.04 : 0.012); f.scale.setScalar(fk); f.position.z = zOf(0.02) - zOf(SPLIT); tail.add(f);
    if (whale) { const u = mesh(g, botM); u.scale.set(fk * 0.9, fk * 0.5, fk * 0.85); u.position.set(0, -0.06, zOf(0.02) - zOf(SPLIT) - 0.1); tail.add(u); } }
  // dorsal fin (a curved shape that sweeps back), small on the whale
  { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-0.04, 0.26, 0.2, 0.4); s.quadraticCurveTo(0.14, 0.16, 0.34, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -0.025); g.rotateY(PI / 2);
    const fk = whale ? 1.6 : 0.95, f = outline(mesh(g, topM), whale ? 0.03 : 0.01); f.scale.setScalar(fk); f.position.set(0, radAt(0.5) * (whale ? 0.82 : 0.92) - 0.03 * fk, zOf(whale ? 0.4 : 0.56)); body.add(f); }
  // flippers on pivots
  const flips = [];
  for (const sx of [-1, 1]) { const piv = new THREE.Group(); const s0 = whale ? 0.74 : 0.72; piv.position.set(sx * radAt(s0) * 0.7, -radAt(s0) * 0.45, zOf(s0)); body.add(piv);
    const fl = outline(mesh(new THREE.SphereGeometry(1, 16, 10), whale ? botM : topM), whale ? 0.03 : 0.008); const len = whale ? 3.2 : 0.24; fl.scale.set(len, len * (whale ? 0.07 : 0.14), len * (whale ? 0.18 : 0.42)); fl.position.x = sx * len * 0.9; piv.add(fl);
    if (whale) for (let k = 0; k < 5; k++) piv.add(ball(0.12, '#cfd6de', sx * (0.6 + k * 1.1), 0.14, -0.5 + 0.05 * k, 0.01));
    flips.push({ piv, sx }); }
  // eyes, mouth line, beak / jaw, blowhole
  const eyes = [], sE = whale ? 0.8 : 0.86;
  for (const sx of [-1, 1]) { const e = toonEye(whale ? 0.16 : 0.048, topC.getStyle(), { brow: '#1a2230' }); const r = radAt(sE); e.position.set(sx * r * (whale ? 0.95 : 0.8), whale ? -r * 0.35 : r * 0.1, zOf(sE)); e.rotation.y = sx * (PI / 2 - (whale ? 0.25 : 0.45)); body.add(e); eyes.push({ e, sx }); }
  const jaw = new THREE.Group(), beakTop = new THREE.Group();
  if (!whale) {
    beakTop.position.set(0, -0.05, zOf(0.97)); body.add(beakTop);
    const bg = new THREE.CapsuleGeometry(0.06, 0.2, 6, 12); bg.rotateX(PI / 2); bg.translate(0, 0, 0.14);
    const bu = outline(mesh(bg, topM), 0.01); bu.scale.set(1, 0.6, 1); bu.position.y = 0.02; beakTop.add(bu);
    jaw.position.set(0, -0.08, zOf(0.95)); body.add(jaw);
    const bl = outline(mesh(bg, botM), 0.01); bl.scale.set(0.92, 0.55, 1.02); bl.position.y = -0.005; jaw.add(bl);
    const mi = mesh(new THREE.BoxGeometry(0.09, 0.02, 0.24), toonMat('#e87a8a')); mi.position.set(0, 0.012, 0.15); jaw.add(mi);
  } else {
    for (let k = 0; k < 9; k++) body.add(ball(0.13, '#2e3a52', (hash(k, 3) - 0.5) * 1.2, radAt(0.9) * 0.62 + 0.05, zOf(0.86 + 0.13 * hash(k, 4)), 0.012));
    const mp = []; for (let i = 0; i <= 12; i++) { const s = lerp(0.72, 0.99, i / 12), r = radAt(s); mp.push(V(r * 0.98 * (o.sx ?? 1.08) * Math.cos(-0.45 - 0.3 * (i / 12)), -r * 0.5, zOf(s))); }
    for (const sx of [-1, 1]) body.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mp.map((p) => V(sx * Math.abs(p.x), p.y, p.z))), 20, 0.05, 6), glowMat('#141820'), { cast: false }));
  }
  const blow = new THREE.Group(); blow.position.set(0, radAt(0.8) * (whale ? 0.86 : 0.95), zOf(whale ? 0.82 : 0.78)); body.add(blow);
  { const bh = mesh(new THREE.TorusGeometry(whale ? 0.16 : 0.03, whale ? 0.04 : 0.008, 6, 14, PI), glowMat('#141820'), { cast: false }); bh.rotation.x = -PI / 2; blow.add(bh); }
  const face = new THREE.Group(); face.position.set(0, whale ? 0 : 0.02, zOf(whale ? 0.85 : 0.88)); body.add(face);
  setActor(root, face, o.Rf ?? (whale ? 1.5 : 0.24), o.name || (whale ? 'ballena' : 'delfin'));
  root.userData.contact = false;
  const self = {
    root, body, tail, flips, eyes, jaw, blow, face,
    // q: pos (world), yaw, pitch (+ snout up), roll, s, swim (tail stroke amp), hz, jaw, flip, close, look, happy
    pose(t, q = {}) {
      root.visible = true; if (q.pos) root.position.copy(q.pos); root.rotation.set(-(q.pitch || 0), q.yaw || 0, q.roll || 0); if (q.s) root.scale.setScalar(q.s);
      const A = q.swim ?? 0.15, ph = t * (q.hz ?? 1.2) * PI * 2;
      tail.rotation.x = A * Math.sin(ph) + (q.tailUp || 0); body.rotation.x = -0.25 * A * Math.sin(ph - 0.8);
      jaw.rotation.x = 0.5 * (q.jaw || 0); beakTop.rotation.x = -0.12 * (q.jaw || 0);
      for (const f of flips) f.piv.rotation.set(0, 0, f.sx * (-0.35 + (q.flip || 0.15) * Math.sin(t * 3 + f.sx)));
      for (const { e, sx } of eyes) e.userData.set(q.close ?? 0.1, q.look || [0.3, 0], sx * (q.angry || 0) * 0.5, 0);
      return self;
    },
    blowW() { root.updateMatrixWorld(true); return blow.getWorldPosition(V()); },
    beakW() { root.updateMatrixWorld(true); return body.localToWorld(V(0, -0.05, zOf(1) + 0.3)); },
  };
  return self.pose(0);
}

// ---------------------------------------------------------------- an elephant (adult or baby): a round body, pillar legs, big ears that flap,
// a trunk of 9 segments that hangs, swings, or rises and curls back to trumpet, a mouth that opens (yawn, scream), eyes with lids,
// tusks (adults), a tail with a tuft; feet on y = 0, facing +z. An adult is about 3 m to the top of the head at scale 1.
function makeElephant(o = {}) {
  const baby = !!o.baby, col = o.col || (baby ? '#b9abb8' : '#8e8e98'), darkC = new THREE.Color(col).offsetHSL(0, 0, -0.12).getStyle(), earIn = o.earIn || (baby ? '#e8b0b8' : '#b8a0a8');
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); body.position.y = 1.7;
  const skinM = toonMat(col), darkM = toonMat(darkC);
  const torso = outline(mesh(new THREE.SphereGeometry(1, 30, 22), skinM), 0.03); torso.scale.set(0.95, 0.85, 1.3); body.add(torso);
  const legs = [];
  for (const [x, z] of [[-0.5, 0.65], [0.5, 0.65], [-0.5, -0.62], [0.5, -0.62]]) { const piv = new THREE.Group(); piv.position.set(x, -0.42, z); body.add(piv);
    const lg = outline(mesh(new THREE.CylinderGeometry(0.27, 0.3, 1.3, 18), skinM), 0.025); lg.position.y = -0.62; piv.add(lg);
    for (let k = 0; k < 3; k++) { const w = mesh(new THREE.TorusGeometry(0.29, 0.018, 6, 20), darkM); w.rotation.x = PI / 2; w.position.y = -0.9 + k * 0.08; piv.add(w); }
    for (const k of [-1, 0, 1]) piv.add(ball(0.07, '#ece4d4', k * 0.13, -1.22, 0.24, 0.006));
    legs.push({ piv, x, z }); }
  const tail = new THREE.Group(); tail.position.set(0, 0.2, -1.25); body.add(tail);
  tail.add(cylM(0.04, 0.025, 0.8, col, 0, -0.4, 0, 0.006)); tail.add(ball(0.08, '#3a3438', 0, -0.82, 0, 0.006));
  const head = new THREE.Group(); head.position.set(0, 0.42, 1.18); body.add(head);
  const hm = outline(mesh(new THREE.SphereGeometry(0.66, 28, 20), skinM), 0.03); hm.scale.set(0.95, 1.0, 0.85); head.add(hm);
  if (baby) for (let i = 0; i < 7; i++) { const sp = outline(mesh(new THREE.ConeGeometry(0.025, 0.2, 5), toonMat('#4a4048')), 0.004); const a = (i - 3) * 0.22; sp.position.set(Math.sin(a) * 0.3, 0.64, Math.cos(a) * 0.1); sp.rotation.set(-0.3, 0, -a * 1.2); head.add(sp); }
  // ears: a flat lobe each, on a pivot at the side of the head
  const ears = [];
  for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * 0.48, 0.12, -0.12); head.add(piv);
    const s = new THREE.Shape(); s.moveTo(0, 0.35); s.quadraticCurveTo(0.6, 0.6, 0.85, 0.1); s.quadraticCurveTo(0.95, -0.55, 0.45, -0.85); s.quadraticCurveTo(0.15, -0.95, 0.05, -0.55); s.lineTo(0, -0.3); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 12 }); g.translate(0, 0, -0.03);
    const inner = new THREE.Group(); inner.rotation.y = sx > 0 ? -PI / 2 + 0.25 : PI / 2 - 0.25; inner.scale.x = sx > 0 ? 1 : -1; piv.add(inner);
    const em = outline(mesh(g, skinM), 0.02); em.scale.x = -1; inner.add(em);
    const ein = mesh(g, toonMat(earIn)); ein.scale.set(-0.82, 0.82, 0.6); ein.position.set(-0.08, -0.05, 0.03); inner.add(ein);
    ears.push({ piv, sx }); }
  // trunk
  const trunk = [], NT = 9; let par = head;
  for (let i = 0; i < NT; i++) { const seg = new THREE.Group(); seg.position.set(0, i === 0 ? -0.18 : -0.2, i === 0 ? 0.52 : 0); par.add(seg);
    const r0 = lerp(0.22, 0.08, i / NT), r1 = lerp(0.22, 0.08, (i + 1) / NT);
    const m = outline(mesh(new THREE.CylinderGeometry(r1, r0, 0.23, 14), skinM), 0.012); m.position.y = -0.1; seg.add(m);
    if (i % 2 === 0 && i < NT - 1) { const w = mesh(new THREE.TorusGeometry(lerp(r0, r1, 0.5) + 0.006, 0.012, 6, 16), darkM); w.rotation.x = PI / 2; w.position.y = -0.1; seg.add(w); }
    trunk.push(seg); par = seg; }
  const tip = new THREE.Group(); tip.position.y = -0.22; par.add(tip); tip.add(cylM(0.085, 0.09, 0.05, darkC, 0, 0, 0, 0.006)); for (const sx of [-1, 1]) tip.add(ball(0.022, '#141214', sx * 0.03, -0.03, 0, 0));
  if (!baby) for (const sx of [-1, 1]) { const tk = outline(mesh(new THREE.ConeGeometry(0.06, 0.42, 10), toonMat('#f4eee0')), 0.008); tk.position.set(sx * 0.24, -0.38, 0.5); tk.rotation.set(1.9, 0, sx * 0.15); head.add(tk); }
  // the mouth under the trunk: a lower lip on a hinge and a pink inside
  const jaw = new THREE.Group(); jaw.position.set(0, -0.4, 0.3); head.add(jaw);
  const lip = outline(mesh(new THREE.SphereGeometry(0.2, 16, 10), skinM), 0.012); lip.scale.set(1, 0.45, 1); lip.position.set(0, -0.06, 0.12); jaw.add(lip);
  const mouthIn = mesh(new THREE.SphereGeometry(0.18, 14, 10), toonMat('#c8506a')); mouthIn.scale.set(0.9, 0.6, 0.7); mouthIn.position.set(0, -0.42, 0.4); head.add(mouthIn);
  const eyes = [];
  for (const sx of [-1, 1]) { const e = toonEye(baby ? 0.1 : 0.075, col, { brow: '#2a2428' }); e.position.set(sx * 0.42, 0.08, 0.38); e.rotation.y = sx * 0.75; head.add(e); eyes.push({ e, sx }); }
  if (baby) head.scale.setScalar(1.18);
  setActor(root, head, o.R ?? 0.75, o.name || (baby ? 'cria' : 'elefante'));
  root.userData.contact = baby ? 0.9 : 1.6;
  const self = {
    root, body, head, ears, trunk, tip, jaw, legs,
    // q: walk, sp, headPitch, headYaw, headRoll, ears (flap amp), spread, up (trunk up 0..1), curl, swing, mouth, close, look, tail, roll (body rock), happy, angry, tiltUp (body rears)
    pose(t, q = {}) {
      const w = q.walk || 0, ph = t * (q.sp || 3.2) + (o.seed || 0), sd = o.seed || 0;
      body.position.y = 1.7 + 0.04 * Math.abs(Math.sin(ph)) * w + 0.012 * Math.sin(t * 1.4 + sd);
      body.rotation.set(-(q.tiltUp || 0), q.bodyYaw || 0, (q.roll || 0) + 0.035 * Math.sin(ph) * w);
      legs.forEach((L, i) => { L.piv.rotation.x = 0.32 * Math.sin(ph + (i === 0 || i === 3 ? 0 : PI)) * w; });
      head.rotation.set((q.headPitch || 0) + 0.02 * Math.sin(t * 1.1 + sd), (q.headYaw || 0) + 0.04 * Math.sin(t * 0.7 + sd), q.headRoll || 0);
      const ea = q.ears ?? 0.15, spr2 = q.spread || 0;
      for (const E of ears) E.piv.rotation.set(0, E.sx * (0.25 + 0.9 * spr2 + ea * (0.5 + 0.5 * Math.sin(t * (q.earHz || 3) + E.sx))), 0);
      const up = clamp01(q.up || 0), cu = q.curl ?? 0.25, swg = q.swing ?? 0.1;
      trunk.forEach((s, i) => { const u = i / (NT - 1);
        s.rotation.set(-0.04 - cu * 0.2 * u - up * (0.38 + 0.12 * u) + 0.06 * Math.sin(t * 2.2 + sd - i * 0.5), 0, swg * Math.sin(t * 1.6 + sd - i * 0.35) * (0.4 + u)); });
      const mo = clamp01(q.mouth || 0); jaw.rotation.x = 0.6 * mo; mouthIn.visible = mo > 0.05; mouthIn.scale.set(0.9, 0.6 + 0.5 * mo, 0.7);
      for (const { e, sx } of eyes) e.userData.set(q.close ?? 0.15, q.look || [0, 0], sx * (0.5 * (q.angry || 0) - 0.4 * (q.sad || 0)), 0.3 * (q.brow || 0));
      tail.rotation.set(0.15, 0, 0.35 * Math.sin(t * (q.tailHz || 2.5) + sd) * (q.tail ?? 0.6));
      return self;
    },
    headW() { root.updateMatrixWorld(true); return head.getWorldPosition(V()); },
    tipW() { root.updateMatrixWorld(true); return tip.getWorldPosition(V()); },
  };
  return self.pose(0);
}

// ---------------------------------------------------------------- the toon raptor (generic: teal with a cream belly, dark bands, an orange
// crest of quills; not the film's design): hips at 1 m, a long S neck, a long head with a jaw that opens, yellow eyes with slit pupils
// (contract), three-clawed arms, the raised sickle claw, a stiff tail. Facing +z.
function makeRaptor(o = {}) {
  const th = 0.014, col = o.col || '#3f8a8e', belly = o.belly || '#f0dca0', dark = o.dark || '#25585c', crest = o.crest || '#f08a3a';
  const root = new THREE.Group(), hips = new THREE.Group(); hips.position.y = 1.0; root.add(hips);
  const F_ = (geo, c, parent, x, y, z, sc = [1, 1, 1]) => { const m = outline(mesh(geo, toonMat(c)), th); m.position.set(x, y, z); m.scale.set(...sc); parent.add(m); return m; };
  const sph = (r) => new THREE.SphereGeometry(r, 20, 14);
  const body = new THREE.Group(); hips.add(body);
  F_(sph(1), col, body, 0, 0.05, 0.2, [0.38, 0.42, 0.85]);
  F_(sph(1), belly, body, 0, -0.1, 0.3, [0.3, 0.3, 0.68]);
  for (let i = 0; i < 4; i++) F_(sph(0.1), dark, body, 0, 0.42, -0.25 + i * 0.22, [1.6, 0.5, 0.7]);
  const neck = new THREE.Group(); neck.position.set(0, 0.2, 0.85); body.add(neck);
  { const g = new THREE.CapsuleGeometry(0.15, 0.4, 6, 12); g.translate(0, 0.25, 0); const n = F_(g, col, neck, 0, 0, 0); n.rotation.x = 0.35; F_(sph(0.12), belly, neck, 0, 0.12, 0.14, [0.9, 1.6, 0.6]); }
  const head = new THREE.Group(); head.position.set(0, 0.6, 0.2); neck.add(head);
  F_(new RoundedBoxGeometry(0.32, 0.28, 0.5, 3, 0.11), col, head, 0, 0.04, 0.12);
  F_(new RoundedBoxGeometry(0.24, 0.17, 0.42, 3, 0.07), col, head, 0, 0.0, 0.45);
  for (const s of [-1, 1]) F_(new RoundedBoxGeometry(0.06, 0.05, 0.26, 2, 0.02), dark, head, s * 0.13, 0.2, 0.12);
  for (const s of [-1, 1]) head.add(ball(0.018, '#111', s * 0.05, 0.06, 0.66, 0));
  const toothD = new THREE.ConeGeometry(0.02, 0.07, 5); toothD.rotateX(PI);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) F_(toothD, '#fffaf0', head, s * 0.1, -0.1, 0.25 + i * 0.07);
  const roof = mesh(new THREE.BoxGeometry(0.18, 0.02, 0.48), toonMat('#7a1a2a')); roof.position.set(0, -0.08, 0.38); head.add(roof);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.08, 0.02); head.add(jaw);
  F_(new RoundedBoxGeometry(0.22, 0.1, 0.64, 3, 0.04), belly, jaw, 0, -0.04, 0.34);
  const tongue = mesh(new THREE.BoxGeometry(0.13, 0.03, 0.42), toonMat('#c8405a')); tongue.position.set(0, 0.015, 0.33); jaw.add(tongue);
  const toothU = new THREE.ConeGeometry(0.017, 0.06, 5);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) F_(toothU, '#fffaf0', jaw, s * 0.085, 0.03, 0.22 + i * 0.08);
  // eyes: yellow iris, a slit pupil (pupil 0 round .. 1 slit), an angry brow ridge
  const eyes = [];
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.15, 0.1, 0.18); g.rotation.y = s * 0.55; head.add(g);
    g.add(outline(mesh(sph(0.065), toonMat('#ffd43b')), 0.008)); const p = mesh(sph(0.04), glowMat('#0a0a0a'), { cast: false }); p.position.z = 0.05; g.add(p);
    const gl = mesh(sph(0.012), glowMat('#ffffff'), { cast: false }); gl.position.set(0.02, 0.025, 0.06); g.add(gl);
    const br = F_(new RoundedBoxGeometry(0.12, 0.04, 0.08, 2, 0.015), dark, g, 0, 0.065, 0.02); br.rotation.z = -s * 0.35;
    eyes.push({ g, p, br, s }); }
  for (let i = 0; i < 7; i++) { const q = F_(new THREE.ConeGeometry(0.03, 0.16 - i * 0.012, 6), crest, i < 3 ? head : neck, 0, i < 3 ? 0.2 : 0.42 - (i - 3) * 0.12, i < 3 ? 0.0 - i * 0.1 : -0.1 - (i - 3) * 0.02); q.rotation.x = -0.7; }
  // arms
  const arms = [];
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.26, -0.05, 0.75); body.add(a);
    const up = F_(new THREE.CylinderGeometry(0.05, 0.04, 0.3, 8), col, a, 0, -0.12, 0.05); up.rotation.x = 0.6;
    const fa = new THREE.Group(); fa.position.set(0, -0.22, 0.14); a.add(fa); const f2 = F_(new THREE.CylinderGeometry(0.04, 0.03, 0.26, 8), col, fa, 0, -0.08, 0.08); f2.rotation.x = -0.6;
    for (const k of [-1, 0, 1]) { const cl = F_(new THREE.ConeGeometry(0.018, 0.09, 6), '#2a2a22', fa, k * 0.025, -0.15, 0.2); cl.rotation.x = 2.3; }
    arms.push({ a, fa, s }); }
  // legs
  const legs = [];
  for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(s * 0.26, 1.0, 0.05); root.add(hip);
    F_(sph(1), col, hip, s * 0.02, -0.15, 0.05, [0.18, 0.36, 0.28]);
    const knee = new THREE.Group(); knee.position.set(0, -0.45, 0.16); hip.add(knee);
    const sh = F_(new THREE.CylinderGeometry(0.08, 0.06, 0.48, 10), col, knee, 0, -0.2, -0.1); sh.rotation.x = -0.45;
    const ankle = new THREE.Group(); ankle.position.set(0, -0.42, -0.2); knee.add(ankle);
    const mt = F_(new THREE.CylinderGeometry(0.05, 0.045, 0.16, 8), col, ankle, 0, -0.05, 0.02); mt.rotation.x = 0.35;
    for (const k of [-1, 1]) { const tw = F_(new RoundedBoxGeometry(0.06, 0.05, 0.24, 2, 0.02), col, ankle, k * 0.05, -0.12, 0.12); tw.rotation.y = k * 0.12;
      const cl = F_(new THREE.ConeGeometry(0.02, 0.07, 6), '#2a2a22', ankle, k * 0.05, -0.13, 0.26); cl.rotation.x = PI / 2; }
    const sick = F_(new THREE.TorusGeometry(0.07, 0.016, 6, 10, PI * 0.8), '#2a2a22', ankle, s * 0.01, -0.02, 0.1); sick.rotation.set(0, PI / 2, 0.3);
    legs.push({ hip, knee, ankle }); }
  const tail = []; let par = body, pos = [0, 0.06, -0.6];
  const TR = [0.28, 0.2, 0.14, 0.09, 0.05];
  for (let i = 0; i < 5; i++) { const seg = new THREE.Group(); seg.position.set(...pos); par.add(seg); const r1 = i < 4 ? TR[i + 1] : 0.015;
    const geo = new THREE.CylinderGeometry(r1, TR[i], 0.5, 10); geo.rotateX(-PI / 2); geo.translate(0, 0, -0.22); F_(geo, col, seg, 0, 0, 0);
    if (i < 4) F_(sph(0.06), dark, seg, 0, TR[i] * 0.85, -0.25, [1.3, 0.5, 0.8]); tail.push(seg); par = seg; pos = [0, 0, -0.45]; }
  setActor(root, head, o.R ?? 0.3, o.name || 'raptor');
  root.userData.contact = 0.6;
  const self = {
    root, hips, body, neck, head, jaw, eyes, legs, tail, arms,
    // q: t, jaw, neck (pitch +down), neckYaw, head (pitch), headYaw, headRoll, pupil (0 round .. 1 slit), crouch, breath, walk, arms, sway, roll
    pose(t, q = {}) {
      const w = q.walk || 0, ph = t * 7, br = (q.breath ?? 1) * Math.sin(t * 2.6);
      hips.position.y = 1.0 - 0.15 * (q.crouch || 0) - 0.04 * Math.abs(Math.sin(ph)) * w + 0.012 * br;
      body.rotation.set((q.pitch || 0) + 0.02 * br, q.yaw || 0, q.roll || 0);
      neck.rotation.set((q.neck || 0) - 0.02 * br, q.neckYaw || 0, 0);
      head.rotation.set(q.head || 0, q.headYaw || 0, q.headRoll || 0); jaw.rotation.x = 0.75 * (q.jaw || 0);
      const pu = clamp01(q.pupil ?? 0.5); for (const e of eyes) e.p.scale.set(lerp(1, 0.25, pu), lerp(1, 1.25, pu), 0.5);
      legs.forEach((l, i) => { const p = ph + i * PI; l.hip.rotation.x = Math.sin(p) * 0.5 * w - 0.4 * (q.crouch || 0); l.knee.rotation.x = Math.max(0, Math.cos(p)) * 0.6 * w + 0.7 * (q.crouch || 0); l.ankle.rotation.x = -0.3 * (q.crouch || 0); });
      tail.forEach((s, i) => s.rotation.set(0.03 + (i ? 0 : (q.tailUp || 0)), Math.sin(t * 2.0 - i * 0.6) * (q.sway ?? 0.06), 0));
      arms.forEach((a) => { a.a.rotation.x = -(q.arms || 0) * 1.0 + 0.08 * Math.sin(t * 3 + a.s); a.fa.rotation.x = -(q.arms || 0) * 0.6; });
      return self;
    },
    headW() { root.updateMatrixWorld(true); return head.getWorldPosition(V()); },
    mouthW() { root.updateMatrixWorld(true); return head.localToWorld(V(0, -0.1, 0.6)); },
  };
  return self.pose(0);
}

// ---------------------------------------------------------------- the toon T-rex (generic: green, cream belly, dark back plates).
// Root on the ground between the feet, facing +z; about 3.5 tall and 9.5 long at scale 1. pose(p): walk, speed, t, pitch, yaw, neck,
// neckYaw, head, headYaw, jaw, tailUp, sway, lift, nostril (flare 0..1)
function makeRex(o = {}) {
  const th = o.th ?? 0.02, col = o.col || '#5a8a4a', belly = o.belly || '#e8d890', dark = o.dark || '#3a6232';
  const g = new THREE.Group();
  const sph = (r) => new THREE.SphereGeometry(r, 18, 14);
  const F_ = (geo, c, parent, x, y, z, sc = [1, 1, 1]) => { const m = outline(mesh(geo, toonMat(c)), th); m.position.set(x, y, z); m.scale.set(...sc); parent.add(m); return m; };
  const hips = new THREE.Group(); hips.position.y = 2.0; g.add(hips);
  const body = new THREE.Group(); hips.add(body);
  F_(sph(1), col, body, 0, 0.15, 0.55, [0.85, 0.95, 1.6]);
  F_(sph(1), belly, body, 0, -0.2, 0.85, [0.68, 0.7, 1.28]);
  for (let i = 0; i < 7; i++) { const z = -0.55 + i * 0.42, y = 0.15 + 0.95 * Math.sqrt(Math.max(0.05, 1 - ((z - 0.55) / 1.6) ** 2)); F_(sph(0.15), dark, body, 0, y - 0.02, z, [0.6, 0.8, 1.3]); }
  const neck = new THREE.Group(); neck.position.set(0, 0.55, 1.85); body.add(neck);
  F_(sph(0.5), col, neck, 0, 0.2, 0.35, [1.0, 1.1, 1.2]);
  const head = new THREE.Group(); head.position.set(0, 0.55, 0.65); neck.add(head);
  F_(new RoundedBoxGeometry(0.9, 0.62, 1.55, 3, 0.22), col, head, 0, 0.1, 0.55);
  for (const s of [-1, 1]) F_(new RoundedBoxGeometry(0.26, 0.12, 0.36, 2, 0.05), dark, head, s * 0.3, 0.42, 0.32);
  const nostrils = []; for (const s of [-1, 1]) nostrils.push(F_(sph(0.06), '#1a1a1a', head, s * 0.18, 0.3, 1.27, [1, 0.6, 1]));
  const eyes = [];
  for (const s of [-1, 1]) { const e = ball(0.12, '#ffffff', s * 0.42, 0.24, 0.42, th * 0.6); head.add(e); const p = ball(0.065, '#111111', s * 0.5, 0.25, 0.47, 0); head.add(p); eyes.push(e, p); }
  const toothD = new THREE.ConeGeometry(0.045, 0.16, 6); toothD.rotateX(PI);
  const toothU = new THREE.ConeGeometry(0.04, 0.14, 6);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) F_(toothD, '#fffaf0', head, s * 0.4, -0.26, 0.32 + i * 0.17);
  F_(new RoundedBoxGeometry(0.74, 0.06, 1.2, 2, 0.02), '#7a2a32', head, 0, -0.2, 0.6);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.14, 0.05); head.add(jaw);
  F_(new RoundedBoxGeometry(0.8, 0.26, 1.35, 3, 0.1), col, jaw, 0, -0.12, 0.6);
  F_(new RoundedBoxGeometry(0.56, 0.06, 1.05, 2, 0.02), '#c84a5a', jaw, 0, 0.02, 0.55);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) F_(toothU, '#fffaf0', jaw, s * 0.3, 0.06, 0.4 + i * 0.17);
  const arms = [];
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.55, -0.25, 1.62); body.add(a); const up = F_(new THREE.CylinderGeometry(0.09, 0.07, 0.42, 8), col, a, 0, -0.18, 0.06); up.rotation.x = 0.5;
    for (const k of [-1, 1]) { const cl = F_(new THREE.ConeGeometry(0.035, 0.12, 6), '#fffaf0', a, k * 0.04, -0.38, 0.2); cl.rotation.x = 2.2; } arms.push(a); }
  const legs = [];
  for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(s * 0.6, 2.0, 0.25); g.add(hip);
    F_(sph(1), col, hip, s * 0.04, -0.35, 0.1, [0.42, 0.8, 0.62]);
    const knee = new THREE.Group(); knee.position.set(0, -0.95, 0.3); hip.add(knee);
    const sh = F_(new THREE.CylinderGeometry(0.2, 0.15, 0.88, 10), col, knee, 0, -0.38, -0.17); sh.rotation.x = -0.42;
    const ankle = new THREE.Group(); ankle.position.set(0, -0.78, -0.33); knee.add(ankle);
    const mt = F_(new THREE.CylinderGeometry(0.14, 0.12, 0.3, 8), col, ankle, 0, -0.08, 0.04); mt.rotation.x = 0.4;
    for (const k of [-1, 0, 1]) { const toe = F_(new RoundedBoxGeometry(0.14, 0.12, 0.44, 2, 0.05), col, ankle, k * 0.13, -0.18, 0.24 - Math.abs(k) * 0.04); toe.rotation.y = k * 0.25;
      const cl = F_(new THREE.ConeGeometry(0.045, 0.14, 6), '#2a2a22', ankle, k * 0.19, -0.2, 0.48 - Math.abs(k) * 0.05); cl.rotation.x = PI / 2; cl.rotation.z = -k * 0.25; }
    legs.push({ hip, knee, ankle }); }
  const tail = []; let par = body, pos = [0, 0.2, -0.6];
  const TR = [0.6, 0.46, 0.33, 0.21, 0.11];
  for (let i = 0; i < 5; i++) { const seg = new THREE.Group(); seg.position.set(...pos); par.add(seg); const r1 = i < 4 ? TR[i + 1] : 0.02;
    const geo = new THREE.CylinderGeometry(r1, TR[i], 1.15, 12); geo.rotateX(-PI / 2); geo.translate(0, 0, -0.5); F_(geo, col, seg, 0, 0, 0);
    if (i < 4) F_(sph(0.12), dark, seg, 0, TR[i] * 0.9, -0.4, [0.6, 0.8, 1.3]); tail.push(seg); par = seg; pos = [0, -0.04, -1.0]; }
  const face = new THREE.Group(); face.position.set(0, 0.15, 0.7); head.add(face);
  setActor(g, face, o.R ?? 0.85, o.name || 'trex');
  g.userData.contact = 1.4;
  const self = {
    root: g, body, hips, neck, head, jaw, legs, tail, arms, nostrils, face,
    pose(p = {}) {
      const t = p.t || 0, w = p.walk || 0, ph = t * (p.speed || 5), L = p.lift || [0, 0];
      hips.position.y = 2.0 - Math.abs(Math.sin(ph)) * 0.1 * w + Math.sin(t * 2.2) * 0.02 + (p.dy || 0);
      body.rotation.set((p.pitch || 0) + Math.sin(ph * 2) * 0.02 * w, (p.yaw || 0) + Math.sin(ph) * 0.05 * w, (p.roll || 0) + Math.sin(ph) * 0.04 * w);
      neck.rotation.set((p.neck || 0) + Math.sin(ph * 2 + 0.6) * 0.05 * w + Math.sin(t * 2.2 + 0.5) * 0.02, p.neckYaw || 0, 0);
      head.rotation.set(p.head || 0, p.headYaw || 0, p.headRoll || 0); jaw.rotation.x = p.jaw || 0;
      legs.forEach((l, i) => { const q = ph + i * PI; l.hip.rotation.x = Math.sin(q) * 0.5 * w - 0.9 * L[i]; l.knee.rotation.x = Math.max(0, Math.cos(q)) * 0.7 * w + 1.3 * L[i]; l.ankle.rotation.x = -Math.sin(q) * 0.25 * w - 0.4 * L[i]; });
      tail.forEach((s, i) => s.rotation.set((i ? 0.04 : (p.tailUp || 0)) + Math.sin(ph * 2 - i * 0.6) * 0.03 * w, Math.sin(t * (p.tailSp || 1.8) - i * 0.7) * (p.sway ?? 0.08), 0));
      arms.forEach((a, i) => { a.rotation.x = (p.arms || 0) + Math.sin(t * 3 + i) * 0.12; });
      const nf = 1 + 0.9 * (p.nostril || 0); for (const n of nostrils) n.scale.set(nf, 0.6 * (1 + 0.5 * (p.nostril || 0)), nf);
      return self;
    },
    nostrilW(i = 0) { g.updateMatrixWorld(true); return nostrils[i].getWorldPosition(V()); },
    faceW() { g.updateMatrixWorld(true); return face.getWorldPosition(V()); },
  };
  return self.pose({});
}

// ================================================================ more textures, sprites and scenery helpers
const waterDraw = (deep, light, foam = 'rgba(255,255,255,0.55)', n = 60) => (c, W, H) => {
  c.fillStyle = deep; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 44; i++) { c.fillStyle = light; c.globalAlpha = 0.38; c.beginPath(); c.ellipse(hash(i, 1) * W, hash(i, 2) * H, 40 + hash(i, 3) * 60, 10 + hash(i, 4) * 12, 0, 0, 7); c.fill(); }
  c.globalAlpha = 1; c.strokeStyle = foam; c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = hash(i, 5) * W, y = hash(i, 6) * H, l = 14 + hash(i, 7) * 30; c.lineWidth = 3 + hash(i, 8) * 3; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 7, x + l, y); c.stroke(); }
};
const poolDraw = (col, line) => (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.strokeStyle = line; c.lineWidth = 5;
  for (let i = 0; i < 46; i++) { c.beginPath(); c.ellipse(hash(i, 1) * W, hash(i, 2) * H, 24 + hash(i, 3) * 40, 14 + hash(i, 4) * 22, hash(i, 5) * 3, 0, 7); c.stroke(); } };
const concreteDraw = (base, seed = 1) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hash(i, seed) > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + 0.05 * hash(i, seed + 1)})`; c.beginPath(); c.arc(hash(i, seed + 2) * W, hash(i, seed + 3) * H, 2 + 8 * hash(i, seed + 4), 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 2; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, i * H / 4); c.lineTo(W, i * H / 4); c.stroke(); c.beginPath(); c.moveTo(i * W / 4, 0); c.lineTo(i * W / 4, H); c.stroke(); } };
const grassDraw = (base = '#4a7a3a') => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H; c.strokeStyle = ['rgba(20,40,20,0.35)', 'rgba(150,190,110,0.35)', 'rgba(40,70,40,0.35)'][i % 3]; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (hash(i, 3) - 0.5) * 6, y - 6 - hash(i, 4) * 8); c.stroke(); } };
const stripeDraw = (a, b, n = 8, vert = true) => (c, W, H) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; if (vert) c.fillRect(i * W / n, 0, W / n + 1, H); else c.fillRect(0, i * H / n, W, H / n + 1); } };
const plateDraw = (c, W, H) => { c.fillStyle = '#e8e4d8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#111'; c.lineWidth = 5; c.strokeRect(3, 3, W - 6, H - 6);
  c.beginPath(); c.arc(W / 2, H * 0.95, H * 0.62, -PI * 0.86, -PI * 0.14); c.stroke();
  letter(c, '1', W * 0.2, H * 0.36, H * 0.4, '#111'); letter(c, '½', W * 0.8, H * 0.36, H * 0.44, '#c8322a'); letter(c, 'VELOCIDAD', W / 2, H * 0.84, H * 0.14, '#3a3a3a', FONT, 700); };
const onAirDraw = (on) => (c, W, H) => { c.fillStyle = on ? '#e8202a' : '#4a1a1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8);
  fitLetter(c, 'EN EL AIRE', W / 2, H / 2 + 3, W * 0.86, H * 0.5, on ? '#fff4e8' : '#8a4a4a'); };
const bowlDraw = (c, W, H) => { c.fillStyle = '#2a6ad8'; c.fillRect(0, 0, W, H); fitLetter(c, 'BUSTER', W / 2, H / 2 + 2, W * 0.8, H * 0.6, '#ffffff'); };
const posterDraw = (k) => (c, W, H) => { const cols = [['#2a4a8a', '#f2c230'], ['#c8322a', '#f4f0e4'], ['#3a8a5a', '#f4f0e4']][k % 3]; c.fillStyle = cols[0]; c.fillRect(0, 0, W, H);
  c.fillStyle = cols[1]; c.beginPath(); c.arc(W / 2, H * 0.4, W * 0.28, 0, 7); c.fill(); c.fillRect(W * 0.15, H * 0.76, W * 0.7, H * 0.05); c.fillRect(W * 0.25, H * 0.85, W * 0.5, H * 0.03); };

function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); };
    const soft = (r, a) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'q') txt('?', '#ffffff');
    else if (kind === 'glow') soft(64, 0.95);
    else if (kind === 'spark') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 12 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'smoke') { c.fillStyle = 'rgba(236,236,242,0.8)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 16, 0, 7); c.fill(); } }
    else if (kind === 'impact') burst(8, 26, 60, '#fff4a8');
    else if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'drop') { c.fillStyle = '#eaf8ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(100, 74, 64, 112); c.quadraticCurveTo(28, 74, 64, 14); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2a6a9a'; c.stroke(); }
    else if (kind === 'foam') { c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(80,140,180,0.9)'; c.lineWidth = 5; for (const [x, y, r] of [[48, 70, 26], [80, 66, 28], [64, 48, 26], [40, 50, 18], [90, 46, 18]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }
      for (const [x, y, r] of [[48, 70, 24], [80, 66, 26], [64, 48, 24], [40, 50, 16], [90, 46, 16]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
    else if (kind === 'spray') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 60); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.55, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); }
    else if (kind === 'bubble') { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 44, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(48, 46, 10, 0, 7); c.fill(); }
    else if (kind === 'note') txt('♪', '#ffd43b', 96);
    else if (kind === 'zz') txt('Z', '#ffffff', 96);
    else if (kind === 'pop') { c.fillStyle = '#fff8e0'; c.strokeStyle = '#3a2a1a'; c.lineWidth = 5; for (const [x, y, r] of [[52, 60, 24], [76, 56, 22], [64, 78, 22], [60, 40, 18]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#f2c84a'; c.beginPath(); c.arc(64, 62, 12, 0, 7); c.fill(); }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(40, 30, 48, 68); }
    else if (kind === 'ray') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.0)'); g.addColorStop(0.3, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(44, 0, 40, H); }
    else if (kind === 'dust') soft(30, 0.9);
    else if (kind === 'wave') { c.strokeStyle = '#ffffff'; c.lineWidth = 10; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(30, 64, 26 + k * 26, -0.7, 0.7); c.stroke(); } }
    else if (kind === 'leaf') { c.fillStyle = '#4a9a3a'; c.beginPath(); c.moveTo(14, 100); c.quadraticCurveTo(30, 20, 114, 20); c.quadraticCurveTo(100, 100, 14, 100); c.fill(); c.lineWidth = 6; c.stroke(); }
  });
}

// the sea (from keiko): a toon ocean that heaves
const waveH = (x, z, t, a = 1) => a * (0.2 * Math.sin(0.33 * x + 1.1 * t) + 0.13 * Math.sin(0.47 * z - 0.85 * t + 1.0) + 0.07 * Math.sin(0.9 * (x + z) + 1.7 * t) + 0.04 * Math.sin(1.7 * x - 1.3 * z + 2.3 * t));
function makeSea(root, { size = 260, seg = 110, deep = '#1f6a9a', light = '#2f86b8', foam, far = 1600, farCol, rep = 18 } = {}) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-PI / 2);
  const tx = rtex(512, 512, waterDraw(deep, light, foam), rep, rep);
  const m = mesh(geo, toonMat('#ffffff', { map: tx }), { cast: false }); root.add(m);
  const farM = mesh(new THREE.CircleGeometry(far, 48), toonMat(farCol || deep), { cast: false }); farM.rotation.x = -PI / 2; farM.position.y = -0.5; root.add(farM);
  return { mesh: m, geo, base: geo.attributes.position.array.slice(), tex: tx, far: farM };
}
function updateSea(sea, t, a = 1) {
  const p = sea.geo.attributes.position.array, b = sea.base;
  for (let i = 0; i < p.length; i += 3) p[i + 1] = waveH(b[i], b[i + 2], t, a);
  sea.geo.attributes.position.needsUpdate = true; sea.geo.computeVertexNormals();
  sea.tex.offset.set(t * 0.004, t * 0.002);
}

// scenery: palms, rocks, crowds, ferns, jungle trees, bushes
function palm(h = 7, seed = 1, o = {}) { const g = new THREE.Group(); const n = 8; for (let i = 0; i < n; i++) { const u = i / n, s = cylM(0.2 - 0.06 * u, 0.22 - 0.06 * u, h / n + 0.05, o.trunk || '#8a6a44', 0.5 * Math.sin(u * 1.6) * (hash(seed, 2) - 0.3), (i + 0.5) * h / n, 0, 0.008, 10); g.add(s); }
  const top = V(0.5 * Math.sin(1.6) * (hash(seed, 2) - 0.3), h, 0), fm = toonMat(o.leaf || '#3a7a3a', { side: THREE.DoubleSide });
  for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2 + hash(seed, k), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(1.6, 0.45, 3.2, -0.2); sh.quadraticCurveTo(1.6, -0.1, 0, 0);
    const f = outline(mesh(new THREE.ShapeGeometry(sh, 8), fm), 0.02); const piv = new THREE.Group(); piv.position.copy(top); piv.rotation.set(0, a, -0.35 - 0.3 * hash(seed, k + 9)); piv.add(f); f.rotation.x = PI / 2 * 0.2; g.add(piv); }
  g.add(ball(0.32, '#5a4a2a', top.x, top.y - 0.2, top.z, 0.01)); return g; }
function crag(r, col, seed, o = {}) { const g = new THREE.IcosahedronGeometry(r, o.detail ?? 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 0.82 + 0.3 * hash(Math.round(x * 7.1 + y * 3.3 + z * 5.7 + seed * 13), seed); p.setXYZ(i, x * n, y * n * (o.sy ?? 1), z * n); }
  g.computeVertexNormals(); const m = mesh(g, toonMat(col)); return o.th === 0 ? m : outline(m, o.th ?? 0.05); }
function blobCrowd(root, list, o = {}) { const n = list.length, m4 = new THREE.Matrix4(), col = new THREE.Color();
  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.24, 0.3, 4, 10), toonMat('#ffffff'), n), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 12, 10), toonMat('#ffffff'), n), hair = new THREE.InstancedMesh(new THREE.SphereGeometry(0.235, 12, 8, 0, PI * 2, 0, 1.3), toonMat('#ffffff'), n);
  const tops = o.tops || ['#e83a3a', '#3a8ad8', '#f2d23a', '#3aa85a', '#e86a9a', '#f4f2ec', '#7a3ab8', '#f07a1e', '#2a3a5a'], skins = o.skins || [MSK, KSK, WSK, DSK, MSK], hairs = ['#16120e', '#3a2a1e', '#6a4a2a', '#c8a060', '#1e1612'];
  const pose = (dy) => list.forEach(([x, y, z, ry = 0], i) => { const j = dy ? dy(i) : 0; m4.makeRotationY(ry); m4.setPosition(x, y + 0.42 + j, z); body.setMatrixAt(i, m4);
    m4.setPosition(x, y + 0.95 + j * 1.15, z); head.setMatrixAt(i, m4); m4.setPosition(x, y + 0.98 + j * 1.15, z - 0.02); hair.setMatrixAt(i, m4); });
  pose(null);
  list.forEach((_, i) => { body.setColorAt(i, col.set(tops[Math.floor(hash(i, 3) * tops.length)])); head.setColorAt(i, col.set(skins[Math.floor(hash(i, 4) * skins.length)])); hair.setColorAt(i, col.set(hairs[Math.floor(hash(i, 5) * hairs.length)])); });
  for (const m of [body, head, hair]) { m.castShadow = false; m.receiveShadow = true; root.add(m); }
  // jump(dy): move every member by dy(i) (a scare, applause): instance matrices rewritten
  return { body, head, hair, jump(dy) { pose(dy); for (const m of [body, head, hair]) m.instanceMatrix.needsUpdate = true; } }; }
// a fern: fronds (flat pinnate shapes) fanning out and arching from a crown
const FERN_GEO = (() => { const s = new THREE.Shape(), n = 9; s.moveTo(-0.03, 0);
  for (let i = 1; i <= n; i++) { const u = i / n, w = 0.2 * Math.sin(PI * Math.min(1, 0.15 + u * 0.95)); s.lineTo(-(w + 0.04), u - 0.07); s.lineTo(-0.02, u - 0.02); }
  s.lineTo(0, 1.04); for (let i = n; i >= 1; i--) { const u = i / n, w = 0.2 * Math.sin(PI * Math.min(1, 0.15 + u * 0.95)); s.lineTo(0.02, u - 0.02); s.lineTo(w + 0.04, u - 0.07); } s.lineTo(0.03, 0); s.closePath();
  const g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); g.scale(1, 1, -1); return g; })();
function fern(seed = 1, s = 1, col = '#3a7a3a') { const g = new THREE.Group(), n = 9 + Math.floor(hash(seed, 1) * 4);
  for (let i = 0; i < n; i++) { const piv = new THREE.Group(); piv.rotation.set(0, i / n * PI * 2 + hash(seed, i), 0); g.add(piv);
    const L = (0.9 + 0.5 * hash(seed, i + 20)) * s; const c2 = new THREE.Color(col).offsetHSL(0.02 * (hash(seed, i + 40) - 0.5), 0, (hash(seed, i + 30) - 0.5) * 0.1).getStyle();
    const lo = new THREE.Group(); lo.rotation.x = -(0.55 + 0.45 * hash(seed, i + 50)); piv.add(lo);
    const m1 = mesh(FERN_GEO, toonMat(c2, { side: THREE.DoubleSide })); m1.scale.set(L * 0.9, 1, L * 0.55); lo.add(m1);
    const hi = new THREE.Group(); hi.position.z = L * 0.5; hi.rotation.x = 0.55; lo.add(hi);
    const m2 = mesh(FERN_GEO, toonMat(c2, { side: THREE.DoubleSide })); m2.scale.set(L * 0.6, 1, L * 0.55); hi.add(m2); }
  return g; }
function jungleTree(seed = 1, h = 9, o = {}) { const g = new THREE.Group(), tc = o.trunk || '#5a4632', lc = o.leaf || '#2e5a2e';
  let y = 0, x = 0, z = 0; for (let i = 0; i < 4; i++) { const sh = h / 4, r0 = 0.42 - i * 0.07, dx = (hash(seed, i) - 0.5) * 0.5, dz = (hash(seed, i + 9) - 0.5) * 0.5;
    const c = cylM(r0 - 0.06, r0, sh + 0.1, tc, x + dx / 2, y + sh / 2, z + dz / 2, 0.02, 10); c.rotation.set(dz * 0.2, 0, -dx * 0.2); g.add(c); x += dx; z += dz; y += sh; }
  for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 + hash(seed, 30 + k), r = cylM(0.04, 0.22, 1.2, tc, Math.cos(a) * 0.4, 0.4, Math.sin(a) * 0.4, 0.015, 6); r.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); g.add(r); }
  for (let k = 0; k < (o.blobs ?? 6); k++) { const a = k * 2.4 + hash(seed, 40 + k), rr = 1.0 + 1.3 * hash(seed, 50 + k), b = crag(1.4 + hash(seed, 60 + k) * 1.1, new THREE.Color(lc).offsetHSL(0, 0, (hash(seed, 70 + k) - 0.5) * 0.08).getStyle(), seed * 10 + k, { sy: 0.7, th: 0.04, detail: 1 });
    b.position.set(x + Math.cos(a) * rr, y + 0.4 + hash(seed, 80 + k) * 1.4, z + Math.sin(a) * rr); g.add(b); }
  for (let k = 0; k < (o.vines ?? 5); k++) { const a = hash(seed, 90 + k) * PI * 2, rr = 1.2 + hash(seed, 95 + k), L = 2.5 + hash(seed, 99 + k) * 3.5;
    g.add(cylM(0.025, 0.025, L, '#3a5a2a', x + Math.cos(a) * rr, y - L / 2 + 0.3, z + Math.sin(a) * rr, 0, 5)); g.add(ball(0.12, '#4a7a3a', x + Math.cos(a) * rr, y - L + 0.3, z + Math.sin(a) * rr, 0.008)); }
  return g; }
const bushM = (seed, r = 0.6, col = '#5a8a4a') => mesh(K.bushGeo(seed, r, col), toonMat('#ffffff', { vertexColors: true }));
// a cycad / small palm with stiff fronds at ground level
function cycad(seed = 1, s = 1) { const g = new THREE.Group(); g.add(cylM(0.18 * s, 0.24 * s, 0.6 * s, '#6a5232', 0, 0.3 * s, 0, 0.01, 10));
  const fm = toonMat('#4a8a3a', { side: THREE.DoubleSide });
  for (let k = 0; k < 10; k++) { const piv = new THREE.Group(); piv.position.y = 0.6 * s; piv.rotation.set(0, k / 10 * PI * 2 + hash(seed, k), 0); g.add(piv);
    const lo = new THREE.Group(); lo.rotation.x = -(0.4 + 0.5 * hash(seed, k + 10)); piv.add(lo); const m = mesh(FERN_GEO, fm); m.scale.set(1.3 * s, 1, 1.3 * s); lo.add(m); }
  return g; }

// ---------------------------------------------------------------- props
// a 1990s CRT monitor: beige case, dark bezel, a glowing screen (map = a dynamic canvas); origin at the bottom of the front face, screen to +z
function makeCRT(tx, o = {}) { const w = o.w ?? 0.62, h = o.h ?? 0.5, d = o.d ?? 0.5, col = o.col || '#d4ccb8', g = new THREE.Group();
  g.add(rbox(w, h, d * 0.55, 0.04, col, 0, h / 2, -d * 0.27, 0.012)); g.add(rbox(w * 0.72, h * 0.72, d * 0.5, 0.06, col, 0, h * 0.5, -d * 0.7, 0.012));
  g.add(box(w * 0.88, h * 0.82, 0.02, '#26262a', 0, h * 0.53, 0.005, 0.004));
  const scr = plane(w * 0.78, h * 0.68, new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), 0, h * 0.535, 0.018); g.add(scr);
  for (let k = 0; k < 3; k++) g.add(box(0.035, 0.018, 0.012, '#5a564c', w * 0.36 - k * 0.05, h * 0.07, 0.008, 0.002));
  { const led = mesh(new THREE.SphereGeometry(0.009, 8, 6), glowMat('#3aff6a'), { cast: false }); led.position.set(-w * 0.38, h * 0.07, 0.012); g.add(led); }
  g.userData.screen = scr; return g; }
// the boom pole with the fluffy windshield; grip at the origin, the pole along +z (aim it with lookAt)
function makeBoom(L = 2.8) { const g = new THREE.Group();
  const pole = cylM(0.016, 0.021, L, '#2a2a30', 0, 0, L / 2, 0.004, 8); pole.rotation.x = PI / 2; g.add(pole);
  for (let k = 1; k < 4; k++) { const r = cylM(0.025, 0.025, 0.05, '#6a6a72', 0, 0, k * L / 4, 0.002, 8); r.rotation.x = PI / 2; g.add(r); }
  const fz = new THREE.Group(); fz.position.z = L + 0.14; g.add(fz);
  const core = outline(mesh(new THREE.CapsuleGeometry(0.08, 0.22, 6, 12), toonMat('#8a8a8e')), 0.008); core.rotation.x = PI / 2; fz.add(core);
  const hg = new THREE.ConeGeometry(0.022, 0.08, 4);
  for (let i = 0; i < 46; i++) { const a = hash(i, 1) * PI * 2, zz = (hash(i, 2) - 0.5) * 0.32, cap = Math.abs(zz) > 0.11; const d = cap ? V(Math.cos(a) * 0.6, Math.sin(a) * 0.6, Math.sign(zz)).normalize() : V(Math.cos(a), Math.sin(a), 0);
    const hm = mesh(hg, toonMat(i % 3 ? '#9a9aa0' : '#76767e'), { cast: false }); hm.position.set(d.x * 0.085, d.y * 0.085, zz + (cap ? Math.sign(zz) * 0.03 : 0)); hm.quaternion.setFromUnitVectors(V(0, 1, 0), d); fz.add(hm); }
  g.userData.tip = fz; g.userData.L = L; return g; }
function makeHeadphones(col = '#2a2a30', pad = '#c8322a') { const g = new THREE.Group();
  g.add(outline(mesh(new THREE.TorusGeometry(0.46, 0.03, 8, 30, PI), toonMat(col)), 0.006));
  for (const s of [-1, 1]) { const cup = cylM(0.14, 0.14, 0.1, col, s * 0.47, -0.03, 0, 0.008, 18); cup.rotation.z = PI / 2; g.add(cup); const pd = cylM(0.105, 0.105, 0.03, pad, s * 0.41, -0.03, 0, 0.004, 18); pd.rotation.z = PI / 2; g.add(pd); }
  return g; }
// a tape reel (flanges with three windows, the brown tape, a label on the hub); faces +z
function makeReel(lt, r = 0.17, o = {}) { const g = new THREE.Group(), flM = toonMat(o.flange || '#c8ccd4', { side: THREE.DoubleSide });
  for (const z of [-0.013, 0.013]) { const f = mesh(new THREE.CircleGeometry(r, 40), flM); f.position.z = z; if (z < 0) f.rotation.y = PI; g.add(f); }
  const tape = cylM(r * 0.8, r * 0.8, 0.022, '#4a3222', 0, 0, 0, 0, 36); tape.rotation.x = PI / 2; g.add(tape);
  for (let k = 0; k < 3; k++) { const a = PI / 2 + k * PI * 2 / 3; for (const z of [-0.0138, 0.0138]) { const hm = mesh(new THREE.CircleGeometry(r * 0.26, 20), toonMat('#2a1c14'), { cast: false }); hm.position.set(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, z); if (z < 0) hm.rotation.y = PI; g.add(hm); } }
  g.add(mesh(new THREE.TorusGeometry(r, 0.007, 6, 40), toonMat('#7a7e86'), { cast: false }));
  if (lt) { const hub = mesh(new THREE.CircleGeometry(r * (o.label ?? 0.36), 32), toonMat('#ffffff', { map: lt }), { cast: false }); hub.position.z = 0.0145; g.add(hub); }
  else { const hub = mesh(new THREE.CircleGeometry(r * 0.2, 20), toonMat('#e8e4dc'), { cast: false }); hub.position.z = 0.0145; g.add(hub); }
  return g; }
// the studio's tape machine: a cabinet, a sloped deck with two reels, transport buttons and two VU meters
function makeReelDeck(lt) { const g = new THREE.Group();
  g.add(box(0.9, 0.85, 0.7, '#5a5a62', 0, 0.425, 0, 0.012)); g.add(box(0.92, 0.06, 0.72, '#3a3a40', 0, 0.88, 0, 0.008));
  const deck = new THREE.Group(); deck.position.set(0, 0.91, 0.05); deck.rotation.x = -0.32; g.add(deck);
  deck.add(box(0.88, 0.9, 0.12, '#c8c8c4', 0, 0.45, -0.06, 0.01));
  const reels = []; for (const s of [-1, 1]) { const r = makeReel(s < 0 ? lt : null, 0.2); r.position.set(s * 0.22, 0.62, 0.03); deck.add(r); reels.push(r); }
  deck.add(box(0.26, 0.1, 0.06, '#2a2a2e', 0, 0.3, 0.02, 0.004));
  for (let k = 0; k < 5; k++) deck.add(box(0.07, 0.04, 0.03, ['#2a2a2e', '#2a2a2e', '#c8322a', '#2a2a2e', '#2a2a2e'][k], -0.16 + k * 0.08, 0.12, 0.015, 0.002));
  g.userData.reels = reels; g.userData.deck = deck; return g; }
// the portable recorder in the living room: two reels on top, the speed selector (1 / ½) with a pointer, a carrying handle
function makeRecorder(plateT) { const g = new THREE.Group();
  g.add(rbox(0.62, 0.2, 0.42, 0.03, '#8a8e94', 0, 0.1, 0, 0.01)); g.add(box(0.6, 0.012, 0.4, '#3a3a40', 0, 0.205, 0, 0.004));
  const reels = []; for (const s of [-1, 1]) { const r = makeReel(null, 0.12, { flange: '#d8dce2' }); r.rotation.x = -PI / 2; r.position.set(s * 0.15, 0.235, -0.04); g.add(r); reels.push(r); }
  g.add(box(0.12, 0.03, 0.05, '#c8c8c8', 0, 0.22, 0.1, 0.003));
  // the selector, on the front-right of the top: a plate and a pointer knob
  const sel = new THREE.Group(); sel.position.set(0.18, 0.214, 0.13); sel.rotation.x = -PI / 2 + 0.0; g.add(sel);
  sel.add(plane(0.2, 0.1, toonMat('#ffffff', { map: plateT }), 0, 0, 0.001));
  const knob = new THREE.Group(); knob.position.set(0, -0.045, 0.004); sel.add(knob);
  { const kb = cylM(0.022, 0.022, 0.02, '#1a1a1e', 0, 0, 0.01, 0.003, 16); kb.rotation.x = PI / 2; knob.add(kb); }
  const ptr = box(0.008, 0.055, 0.006, '#d8322a', 0, 0.03, 0.022, 0.002); knob.add(ptr);
  for (let k = 0; k < 4; k++) g.add(box(0.05, 0.03, 0.03, '#2a2a2e', -0.2 + k * 0.06, 0.215, 0.15, 0.002));
  const hd = mesh(new THREE.TorusGeometry(0.16, 0.015, 6, 16, PI), toonMat('#2a2a2e')); hd.position.set(0, 0.2, -0.19); g.add(outline(hd, 0.003));
  g.userData.reels = reels; g.userData.knob = knob; return g; }
// a golden trophy (generic: a star on a column), origin at the base
function makeStatuette() { const g = new THREE.Group(), gold = toonMat('#f4c430', { emissive: '#4a3206' });
  g.add(box(0.12, 0.07, 0.12, '#1a1a1e', 0, 0.035, 0, 0.004)); g.add(cylM(0.022, 0.03, 0.22, gold, 0, 0.18, 0, 0.003, 12));
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.045 : 0.1; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath();
  const st = outline(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 1 }), gold), 0.004); st.position.set(0, 0.37, -0.015); g.add(st);
  return g; }
function makeTrough(L = 2.6) { const g = new THREE.Group(), wd = toonMat('#ffffff', { map: rtex(128, 128, woodDraw('#8a6440', 'rgba(50,30,15,0.5)'), 2, 1) });
  g.add(box(L, 0.08, 0.6, wd, 0, 0.1, 0, 0.01)); for (const s of [-1, 1]) { g.add(box(L, 0.5, 0.07, wd, 0, 0.35, s * 0.3, 0.01)); g.add(box(0.07, 0.5, 0.6, wd, s * L / 2, 0.35, 0, 0.01)); }
  for (const s of [-1, 1]) g.add(box(0.12, 0.2, 0.7, '#5a4028', s * (L / 2 - 0.25), 0.05, 0, 0.008));
  const w = flat(L - 0.1, 0.5, toonMat('#6ab0c8', { transparent: true, opacity: 0.85 }), 0, 0.5, 0); g.add(w); return g; }
function makeBoat() { const g = new THREE.Group(), hullM = toonMat('#f2efe6', { side: THREE.DoubleSide });
  const hull = outline(mesh(new THREE.SphereGeometry(1, 28, 12, 0, PI * 2, PI / 2, PI / 2), hullM), 0.02); hull.scale.set(0.82, 0.5, 1.9); hull.position.y = 0.42; g.add(hull);
  const band = mesh(new THREE.TorusGeometry(1, 0.05, 8, 40), toonMat('#c8322a')); band.rotation.x = PI / 2; band.scale.set(0.82, 1.9, 1); band.position.y = 0.4; g.add(outline(band, 0.01));
  for (const z of [-0.6, 0.35]) g.add(box(1.4, 0.05, 0.3, '#a8784a', 0, 0.34, z, 0.006));
  g.add(box(0.22, 0.34, 0.24, '#3a3a40', 0, 0.62, -1.88, 0.008)); g.add(cylM(0.03, 0.03, 0.6, '#3a3a40', 0, 0.2, -1.92, 0.004)); g.add(box(0.05, 0.05, 0.45, '#2a2a2e', 0, 0.72, -1.6, 0.004));
  return g; }
function makeCup() { const g = new THREE.Group(); g.add(cylM(0.045, 0.035, 0.12, '#f4f2ec', 0, 0.06, 0, 0.004, 14)); g.add(cylM(0.046, 0.042, 0.045, '#a8743a', 0, 0.065, 0, 0.002, 14)); g.add(cylM(0.047, 0.047, 0.012, '#ffffff', 0, 0.126, 0, 0.002, 14)); return g; }
function makeBucket() { const g = new THREE.Group(); g.add(cylM(0.17, 0.13, 0.3, '#a8b0b8', 0, 0.15, 0, 0.008, 18));
  const hd = mesh(new THREE.TorusGeometry(0.17, 0.008, 6, 16, PI), toonMat('#5a6068')); hd.position.y = 0.3; g.add(hd);
  const fruit = new THREE.Group(); fruit.position.y = 0.3; g.add(fruit);
  for (let i = 0; i < 6; i++) { const a = i * 1.1; fruit.add(ball(0.055, i % 3 ? '#d8322a' : '#7ac83a', Math.cos(a) * 0.08, 0.01 + (i % 2) * 0.03, Math.sin(a) * 0.08, 0.005)); }
  const ban = mesh(new THREE.TorusGeometry(0.08, 0.022, 6, 10, PI * 0.8), toonMat('#f2d23a')); ban.position.set(0.02, 0.05, 0); ban.rotation.set(0.3, 0, 0.5); fruit.add(outline(ban, 0.004));
  g.userData.fruit = fruit; return g; }
function makeBroadcastMic() { const g = new THREE.Group();
  g.add(cylM(0.06, 0.06, 0.06, '#2a2a2e', 0, 0.03, 0, 0.004, 12));
  const a1 = new THREE.Group(); a1.position.y = 0.06; a1.rotation.z = -0.5; g.add(a1); a1.add(box(0.03, 0.55, 0.03, '#3a3a40', 0, 0.27, 0, 0.004));
  const a2 = new THREE.Group(); a2.position.y = 0.54; a2.rotation.z = 1.4; a1.add(a2); a2.add(box(0.03, 0.5, 0.03, '#3a3a40', 0, 0.25, 0, 0.004));
  const head = new THREE.Group(); head.position.y = 0.52; head.rotation.z = -0.9; a2.add(head);
  const ring = mesh(new THREE.TorusGeometry(0.085, 0.01, 6, 20), toonMat('#1a1a1e')); ring.rotation.y = PI / 2; head.add(ring);
  const body = outline(mesh(new THREE.CapsuleGeometry(0.055, 0.16, 6, 14), toonMat('#3a3a40')), 0.006); head.add(body);
  const grill = outline(mesh(new THREE.SphereGeometry(0.06, 14, 10), toonMat('#8a8a92')), 0.004); grill.position.y = 0.1; head.add(grill);
  for (let k = 0; k < 4; k++) { const r = mesh(new THREE.TorusGeometry(0.061, 0.004, 4, 16), toonMat('#5a5a62')); r.rotation.x = PI / 2; r.position.y = 0.06 + k * 0.025; head.add(r); }
  g.userData.head = head; return g; }
function makePopcorn() { const g = new THREE.Group(); g.add(box(0.14, 0.18, 0.1, toonMat('#ffffff', { map: tex(64, 64, stripeDraw('#d8322a', '#f4f0e4', 6)) }), 0, 0.09, 0, 0.004));
  for (let i = 0; i < 7; i++) g.add(ball(0.03, '#fff4d8', (hash(i, 1) - 0.5) * 0.1, 0.19 + hash(i, 2) * 0.03, (hash(i, 3) - 0.5) * 0.06, 0.003)); return g; }
function makeStool() { const g = new THREE.Group(); g.add(box(0.4, 0.04, 0.34, '#3a5a8a', 0, 0.45, 0, 0.006));
  for (const s of [-1, 1]) { const l = cylM(0.012, 0.012, 0.62, '#c8c8c8', s * 0.16, 0.22, 0, 0.003, 6); l.rotation.x = s * 0.55; g.add(l); } return g; }
function makeOfficeChair(col = '#2a2a34') { const g = new THREE.Group(); g.add(cylM(0.035, 0.035, 0.36, '#8a8a92', 0, 0.22, 0, 0.004, 8));
  for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2, l = box(0.04, 0.03, 0.32, '#3a3a40', Math.sin(a) * 0.16, 0.05, Math.cos(a) * 0.16, 0.003); l.rotation.y = a; g.add(l); g.add(ball(0.025, '#1a1a1a', Math.sin(a) * 0.3, 0.025, Math.cos(a) * 0.3, 0.003)); }
  g.add(rbox(0.5, 0.08, 0.48, 0.03, col, 0, 0.44, 0, 0.008)); g.add(rbox(0.46, 0.5, 0.07, 0.03, col, 0, 0.78, -0.24, 0.008)); return g; }

// ================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { pen: V(0, 0, 0), studio: V(3000, 0, 0), farm: V(-3000, 0, 0), marine: V(0, 0, 3000), sea: V(3000, 0, 3000), jungle: V(-3000, 0, 3000),
    living: V(0, 0, -3000), zoo: V(3000, 0, -3000), cinema: V(-3000, 0, -3000), gala: V(6000, 0, 0), radio: V(-6000, 0, 0) };
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  Object.assign(O, { penT: O.pen, studioD: O.studio, jungleN: O.jungle, jungleD: O.jungle, jungleS: O.jungle, cinemaS: O.cinema });
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, place, cast, seatY, holdIn, holdBoth, handsToFace, clap, crossArms, chin, scratchHead } = P;
  const at = (set, x, y, z) => W3(set, x, y, z);
  const toLocal = (set, p) => p.clone().sub(O[set]);

  // ---------------------------------------------------------------- sky, sun discs, stars
  const sky = K.sky(scene, {});
  const discs = { sun: K.sunDisc(scene, { dir: RIG.dir(40, 55), size: 30, color: '#fff4d8', power: 3 }), moon: K.sunDisc(scene, { dir: RIG.dir(20, 24), size: 34, color: '#f4f0d8', power: 2.2 }),
    sunset: K.sunDisc(scene, { dir: RIG.dir(180, 9), size: 70, color: '#ffb070', power: 3.4 }), moonB: K.sunDisc(scene, { dir: RIG.dir(188, 30), size: 40, color: '#eef2ff', power: 2.6 }), late: K.sunDisc(scene, { dir: RIG.dir(-100, 12), size: 40, color: '#ffc890', power: 3 }) };
  const starsM = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 1500 }, (_, i) => { const k = Math.floor(i / 3), a = hash(k, 1) * PI * 2, e = 0.12 + hash(k, 2) * 1.3; return [Math.cos(a) * Math.cos(e) * 500, Math.sin(e) * 500, Math.sin(a) * Math.cos(e) * 500][i % 3]; }), 3)),
    new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7 }));
  starsM.frustumCulled = false; starsM.onBeforeRender = (r, sc, cam) => { starsM.position.copy(cam.position); starsM.updateMatrixWorld(); }; scene.add(starsM);
  const skyOf = (cols, o = {}) => () => { sky.visible = true; sky.setColors(cols.top, cols.mid, cols.hor); for (const [k, d] of Object.entries(discs)) d.visible = o.disc === k; starsM.visible = !!o.stars; };
  const indoor = () => { sky.visible = false; for (const d of Object.values(discs)) d.visible = false; starsM.visible = false; };

  // ---------------------------------------------------------------- effects: sprites, dynamic canvases, props
  const TEX = Object.fromEntries(['star', 'excl', 'q', 'glow', 'spark', 'smoke', 'impact', 'heart', 'drop', 'foam', 'spray', 'bubble', 'note', 'zz', 'pop', 'conf', 'ray', 'dust', 'wave', 'leaf'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 360 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || o.map || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.sx) s.scale.x = size * o.sx; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const ad = (p, o) => { p.add(o); return o; };
  const lineBetween = (m, a, b) => { m.visible = true; m.position.copy(a).lerp(b, 0.5); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };
  // water: a crown of drops and a foam ring; a column of vapour (the whale's blow)
  const splash = (c, P0, t0, o = {}) => { const a = c.t - t0, dur = o.dur ?? 1.4, R = o.r ?? 1.6, n = o.n ?? 26, hgt = o.h ?? 3.2, sc = o.s ?? 1;
    if (a < 0 || a > dur + 0.6) return;
    for (let i = 0; i < n; i++) { const ang = hash(i, 51) * PI * 2, sp = 0.4 + 0.6 * hash(i, 52), vy = hgt * (0.6 + 0.6 * hash(i, 53)), tt = a * (0.8 + 0.4 * hash(i, 54));
      const y = vy * tt - 4.9 * tt * tt * (o.g ?? 1); if (y < -0.3 || tt > dur) continue; const rr = R * sp * (0.5 + tt);
      spr('drop', P0.clone().add(V(Math.cos(ang) * rr, y, Math.sin(ang) * rr)), (0.16 + 0.14 * hash(i, 55)) * sc, { rot: ang }); }
    for (let i = 0; i < (o.foam ?? 9); i++) { const ang = i / (o.foam ?? 9) * PI * 2 + hash(i, 56), rr = R * (0.6 + 0.9 * clamp01(a / 0.8)); const k = 1 - clamp01((a - 0.3) / (dur + 0.3));
      spr('foam', P0.clone().add(V(Math.cos(ang) * rr, 0.1 + 0.25 * Math.sin(PI * clamp01(a / 0.5)), Math.sin(ang) * rr)), (0.9 + 0.6 * hash(i, 57)) * sc * k, { rot: hash(i, 58) * 3 }); } };
  const foamAt = (c, P0, r = 1.2, n = 6, s = 0.7) => { for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + c.t * 0.4 + hash(i, 61); spr('foam', P0.clone().add(V(Math.cos(a) * r, 0.06 + 0.04 * Math.sin(c.t * 3 + i), Math.sin(a) * r * 0.7)), s * (0.8 + 0.3 * Math.sin(c.t * 2 + i)), { rot: a }); } };
  const spout = (c, P0, t0, o = {}) => { const a = c.t - t0; if (a < 0 || a > (o.life ?? 1.8)) return; const s = o.s ?? 1;
    for (let i = 0; i < 14; i++) { const u = clamp01(a * 1.5 - i * 0.04); if (u <= 0) continue; const y = 4.2 * s * Math.pow(u, 0.55) * (0.35 + 0.65 * (i / 13)), sp = 0.5 * s * u * (1 + i * 0.25);
      spr('spray', P0.clone().add(V((hash(i, 71) - 0.5) * sp + (o.lean || 0) * y, y, (hash(i, 72) - 0.5) * sp)), (0.7 + 1.3 * u) * s, { op: 0.9 * (1 - clamp01((a - 0.8) / 1.0)) }); } };
  // a breath of vapour from a point along a direction (the T-rex's nostrils)
  // little outlined toon clouds (the 'foam' sprite) that start at the nostril and drift out along d, shrinking as they fade
  const puff = (c, P0, d, t0, o = {}) => { const a = c.t - t0; if (a < 0 || a > 1.2) return;
    for (let i = 0; i < 6; i++) { const u = clamp01(a * 1.6 - i * 0.09); if (u <= 0 || u >= 1) continue; spr('foam', P0.clone().addScaledVector(d, (o.len ?? 1.0) * Math.pow(u, 0.7)).add(V(0, -0.15 * u, 0)), (o.s ?? 0.25) * (0.55 + 0.9 * u) * (1 - 0.35 * u), { op: 1 - u * u, rot: i * 1.3 + u }); } };

  // ================================================================ A. the tortoise pen (Marine World, California, 1992): a sandy pen in full sun, rocks and
  // bushes round it (no fence), palms, a thatched shade, a pond, a lettuce trough, eucalyptus and green hills behind
  const pn = G.pen;
  const penFrond = prop(new THREE.Group());
  {
    pn.add(flat(600, 600, toonMat('#ffffff', { map: rtex(256, 256, grassDraw('#6a9a42'), 120, 120) }), 0, 0, 0));
    pn.add(flat(22, 16, toonMat('#ffffff', { map: rtex(256, 256, dirtDraw('#dcbc88', ['#c8a470', '#e8cc9c', '#b89460', '#d0ac78'], 700), 5, 4) }), 0, 0.012, -1.5));
    // the boundary: rocks and bushes round the back and the sides
    for (let i = 0; i < 26; i++) { const a = -PI * 1.08 + i / 25 * PI * 1.16, r = 9.2 + 1.2 * hash(i, 3), x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r * 0.85 - 1.5;
      if (i % 3 === 1) { const b = bushM(10 + i, 0.9 + 0.4 * hash(i, 4), '#5a8a44'); b.position.set(x, 0, z); pn.add(b); }
      else { const c = crag(0.7 + 0.6 * hash(i, 5), ['#a89a82', '#9a8c76', '#b4a68c'][i % 3], 20 + i, { sy: 0.55, th: 0.03 }); c.position.set(x, 0.15, z); pn.add(c); } }
    for (const [x, z, s] of [[-6.5, 1.5, 0.8], [6.8, 1.2, 0.9], [-3.6, -6.4, 0.7], [3.2, -7.4, 0.8]]) { const b = bushM(40 + x, s, '#6a9a4a'); b.position.set(x, 0, z); pn.add(b); }
    for (const [x, z, h, s] of [[-7.5, -6.5, 7.5, 1], [7.2, -7.8, 8.2, 2], [-10, 2.5, 7, 3], [10.5, 1.0, 7.6, 4], [-2, -12, 8.5, 5], [13, -12, 7, 6]]) { const p = palm(h, s); p.position.set(x, 0, z); pn.add(p); }
    // the thatched shade: four posts and a cone of straw
    { const pl = new THREE.Group(); pl.position.set(-4.6, 0, -4.4); pn.add(pl); for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) pl.add(cylM(0.08, 0.1, 2.3, '#8a6a44', x, 1.15, z, 0.008, 8));
      const roof = outline(mesh(new THREE.ConeGeometry(2.3, 1.3, 10), toonMat('#d8b060')), 0.02); roof.position.y = 2.85; pl.add(roof);
      for (let k = 0; k < 20; k++) { const a = k / 20 * PI * 2, f = cylM(0.02, 0.02, 0.4, '#c8a050', Math.cos(a) * 2.2, 2.05, Math.sin(a) * 2.2, 0, 4); pl.add(f); } }
    // the pond
    { const pd = mesh(new THREE.CircleGeometry(1.7, 30), toonMat('#5aa8c8'), { cast: false }); pd.rotation.x = -PI / 2; pd.position.set(4.8, 0.02, -4.2); pd.scale.set(1.3, 1, 1); pn.add(pd);
      for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, c = crag(0.28 + 0.12 * hash(i, 8), '#9a8c76', 60 + i, { sy: 0.5, th: 0.015, detail: 1 }); c.position.set(4.8 + Math.cos(a) * 2.25, 0.06, -4.2 + Math.sin(a) * 1.75); pn.add(c); } }
    // the lettuce trough and leaves on the ground
    { const tr = new THREE.Group(); tr.position.set(-2.4, 0, -2.9); tr.rotation.y = 0.3; pn.add(tr); tr.add(box(1.6, 0.25, 0.5, '#8a6440', 0, 0.125, 0, 0.008));
      for (let i = 0; i < 6; i++) tr.add(ball(0.13, i % 2 ? '#7ac84a' : '#9ad85a', -0.6 + i * 0.24, 0.27, (hash(i, 9) - 0.5) * 0.2, 0.006)); }
    for (let i = 0; i < 7; i++) { const l = ball(0.1, '#8ad04a', -1.5 + hash(i, 11) * 3.6, 0.03, -0.6 + hash(i, 12) * 1.6, 0.005); l.scale.y = 0.3; pn.add(l); }
    // eucalyptus and hills behind
    for (let i = 0; i < 9; i++) { const tr = K.gumTree(30 + i, 1.1 + 0.4 * hash(i, 13)); tr.position.set(-26 + i * 6.5 + 3 * hash(i, 14), 0, -20 - 6 * hash(i, 15)); pn.add(tr); }
    for (let i = 0; i < 7; i++) { const h = crag(40 + 20 * hash(i, 16), ['#7aa05a', '#6a9450', '#86aa62'][i % 3], 80 + i, { sy: 0.28, th: 0 }); h.position.set(-180 + i * 60, -4, -200 - 40 * hash(i, 17)); pn.add(h); }
    K.clouds(pn, 7, { n: 12, color: '#ffffff', glow: '#e8f0ff', y: 60, dist: 320 });
    // the palm frond that covers the tortoises' romance (hook2, end3): a big leaf on a stalk, in front of the lens
    const fs = new THREE.Shape(); fs.moveTo(0, 0); for (let i = 0; i <= 12; i++) { const u = i / 12; fs.lineTo(u * 3.2, 0.62 * Math.sin(PI * u) * (1 - 0.25 * u) + (i % 2 ? 0.12 : 0)); }
    for (let i = 12; i >= 0; i--) { const u = i / 12; fs.lineTo(u * 3.2, -0.62 * Math.sin(PI * u) * (1 - 0.25 * u) - (i % 2 ? 0.12 : 0)); } fs.closePath();
    const fm = mesh(new THREE.ShapeGeometry(fs, 4), toonMat('#3a8a3a', { side: THREE.DoubleSide })); penFrond.add(fm);
    const rib = mesh(new THREE.BoxGeometry(3.3, 0.04, 0.03), toonMat('#2a6a2a')); rib.position.set(1.6, 0, 0.01); penFrond.add(rib);
    for (let i = 1; i < 12; i++) { const v = mesh(new THREE.BoxGeometry(0.02, 1.0 * Math.sin(PI * i / 12), 0.01), toonMat('#2e7030')); v.position.set(i * 3.2 / 12, 0, 0.012); v.rotation.z = 0.5; penFrond.add(v); }
  }
  // the pen's sun, sky and shadows can move (the timelapse in «wait»)
  const PEN_SKY = { top: '#3a7ad0', mid: '#a8d0f0', hor: '#eef4f2' };

  // ================================================================ B. the sound studio, 1992: foam walls, a big analogue console with a screen, faders and knobs,
  // a meter bridge with VU meters, a CRT on top, a second CRT, two reel-to-reel machines, racks with LEDs, the tape shelf,
  // the window into the live room, a side table (the CRÍA reel under a spot)
  const st = G.studio;
  const crtD = dyn(512, 384), crt2D = dyn(256, 192), conD = dyn(512, 300), vuD = [dyn(128, 80), dyn(128, 80)];
  let faders = [], crt, crt2, crt3, conScreen, decks = [], tapeBoxes = [], reelSpot, spotCone, reelLight, studioLamps = [], ledsM;
  {
    const foamA = rtex(256, 256, foamDraw('#3a3e4c'), 1, 1), foamB = rtex(256, 256, foamDraw('#2c4a6a'), 1, 1);
    st.add(flat(9.2, 7.8, toonMat('#ffffff', { map: rtex(256, 256, carpetDraw('#5a4e48'), 6, 5) }), 0, 0, 0));
    const wallM = toonMat('#5a5a66');
    st.add(box(9.2, 3.3, 0.14, wallM, 0, 1.65, -3.9, 0.02)); st.add(box(9.2, 3.3, 0.14, wallM, 0, 1.65, 3.9, 0.02));
    for (const s of [-1, 1]) st.add(box(0.14, 3.3, 7.8, wallM, s * 4.6, 1.65, 0, 0.02));
    ad(st, flat(9.2, 7.8, toonMat('#ffffff', { map: rtex(128, 128, tileDraw('#c8c4b8', '#8a8a86'), 9, 8) }), 0, 3.28, 0)).rotation.x = PI / 2;
    // foam panels on every wall (skip the live-room window and the shelf)
    const panel = (x, y, z, ry, k) => { const m = plane(1.1, 1.1, toonMat('#ffffff', { map: k ? foamB : foamA }), x, y, z); m.rotation.y = ry; st.add(m); };
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { const x = -3.85 + i * 1.1; if (j === 0 && x < -1.0 && x > -3.5) continue; if (x > 1.6 && j === 0) continue; panel(x, 1.05 + j * 1.2, -3.82, 0, (i + j) % 2); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { panel(-4.52, 1.05 + j * 1.2, -3.0 + i * 1.15, PI / 2, (i + j) % 2); panel(4.52, 1.05 + j * 1.2, -3.0 + i * 1.15, -PI / 2, (i + j + 1) % 2); }
    for (let i = 0; i < 8; i++) panel(-3.85 + i * 1.1, 1.6, 3.82, PI, i % 2);
    // ceiling lights
    for (const [x, z] of [[-2.5, -1.5], [0, -1.5], [2.5, -1.5], [-2.5, 1.5], [0, 1.5], [2.5, 1.5]]) { const l = mesh(new THREE.CircleGeometry(0.16, 20), glowMat('#fff0d0'), { cast: false }); l.rotation.x = PI / 2; l.position.set(x, 3.26, z); st.add(l); }
    // the live-room window (back wall, left): a lit room with a mic stand, a drum and a gong behind glass
    { const lr = tex(512, 256, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6a5a4a'); g.addColorStop(1, '#3a2e26'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.fillStyle = '#8a6a4a'; c.fillRect(0, H * 0.78, W, H * 0.22); c.fillStyle = '#ffd890'; c.globalAlpha = 0.25; c.beginPath(); c.ellipse(W * 0.5, H * 0.1, W * 0.4, H * 0.2, 0, 0, 7); c.fill(); c.globalAlpha = 1;
        c.strokeStyle = '#1a1a1a'; c.lineWidth = 6; c.beginPath(); c.moveTo(W * 0.3, H * 0.85); c.lineTo(W * 0.3, H * 0.35); c.lineTo(W * 0.42, H * 0.28); c.stroke(); c.fillStyle = '#2a2a2a'; c.beginPath(); c.ellipse(W * 0.43, H * 0.27, 10, 16, 0.6, 0, 7); c.fill();
        c.fillStyle = '#c89a3a'; c.beginPath(); c.arc(W * 0.72, H * 0.45, H * 0.22, 0, 7); c.fill(); c.strokeStyle = '#6a4a1a'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#c8322a'; c.fillRect(W * 0.12, H * 0.6, W * 0.12, H * 0.22); });
      const win = plane(2.4, 1.15, toonMat('#ffffff', { map: lr }), -2.25, 1.55, -3.82); st.add(win);
      const gl = plane(2.4, 1.15, new THREE.MeshBasicMaterial({ color: '#aaccee', transparent: true, opacity: 0.12 }), -2.25, 1.55, -3.8); st.add(gl);
      for (const [w, h, x, y] of [[2.6, 0.1, -2.25, 2.17], [2.6, 0.1, -2.25, 0.93], [0.1, 1.34, -3.5, 1.55], [0.1, 1.34, -1.0, 1.55]]) st.add(box(w, h, 0.12, '#2a2a30', x, y, -3.78, 0.006)); }
    // the console (centre z -1.2): a wooden base, the sloped surface (strips, knobs), the screen, faders, the meter bridge
    st.add(box(3.7, 0.78, 1.25, '#3a2e26', 0, 0.39, -1.2, 0.015)); for (const s of [-1, 1]) st.add(box(0.12, 0.98, 1.3, '#7a4e2e', s * 1.86, 0.49, -1.2, 0.01));
    const surf = new THREE.Group(); surf.position.set(0, 0.86, -1.2); surf.rotation.x = 0.2; st.add(surf); st.userData.surf = surf;
    surf.add(box(3.6, 0.06, 1.15, toonMat('#ffffff', { map: tex(1024, 320, consoleDraw(28)) }), 0, 0, 0, 0.008));
    // the screen in the middle of the surface (toward the back)
    surf.add(box(0.86, 0.03, 0.54, '#1a1a1e', 0, 0.04, -0.22, 0.005));
    conScreen = plane(0.78, 0.46, new THREE.MeshBasicMaterial({ map: conD.tex, toneMapped: false }), 0, 0.058, -0.22); conScreen.rotation.x = -PI / 2; surf.add(conScreen);
    // faders: 24 channels across the front of the surface, a cap each (they slide in z); the four in front of the screen are the masters
    for (let i = 0; i < 24; i++) { const x = -1.66 + i * 0.1445, fc = new THREE.Group(); fc.position.set(x, 0.045, 0.3); surf.add(fc);
      fc.add(box(0.05, 0.035, 0.07, i >= 10 && i <= 13 ? '#e8322a' : i % 4 === 0 ? '#e8e4d8' : '#2a2a30', 0, 0, 0, 0.003)); fc.userData.z0 = 0.3; faders.push(fc); }
    // meter bridge
    st.add(box(3.6, 0.32, 0.16, '#2e2e34', 0, 1.18, -1.86, 0.01));
    for (let i = 0; i < 8; i++) { const v = plane(0.24, 0.15, new THREE.MeshBasicMaterial({ map: vuD[i % 2].tex, toneMapped: false }), -1.5 + i * 0.43, 1.18, -1.775); st.add(v); }
    for (const s of [-1, 1]) { const sp = new THREE.Group(); sp.position.set(s * 1.55, 1.34, -1.85); sp.rotation.y = -s * 0.25; st.add(sp); sp.add(box(0.26, 0.4, 0.26, '#e8e4d8', 0, 0.2, 0, 0.008));
      ad(sp, cylM(0.09, 0.09, 0.02, '#1a1a1e', 0, 0.15, 0.13, 0.003, 18)).rotation.x = PI / 2; ad(sp, cylM(0.035, 0.035, 0.02, '#1a1a1e', 0, 0.31, 0.13, 0.002, 12)).rotation.x = PI / 2; }
    // the CRT on the meter bridge (the picture: the raptor, the T-rex) and a second one (the edit list)
    crt = makeCRT(crtD.tex, { w: 0.7, h: 0.56, d: 0.55 }); crt.position.set(0.72, 1.34, -1.82); crt.rotation.y = -0.12; st.add(crt);
    crt2 = makeCRT(crt2D.tex, { w: 0.5, h: 0.4, d: 0.42 }); crt2.position.set(-0.75, 1.34, -1.86); crt2.rotation.y = 0.15; st.add(crt2);
    // a third CRT on a rolling cart by the tape shelf (same picture as the main one: the mute wireframe raptor in «name»)
    { const cart = new THREE.Group(); cart.position.set(3.5, 0, -2.55); cart.rotation.y = -0.3; st.add(cart);
      for (const y of [0.3, 1.08]) cart.add(box(0.72, 0.04, 0.56, '#3a3a42', 0, y, 0, 0.006));
      for (const [x, z] of [[-0.33, -0.25], [0.33, -0.25], [-0.33, 0.25], [0.33, 0.25]]) { cart.add(cylM(0.016, 0.016, 1.04, '#9a9aa2', x, 0.58, z, 0.003, 6)); cart.add(ball(0.035, '#1a1a1e', x, 0.035, z, 0.004)); }
      cart.add(box(0.44, 0.1, 0.3, '#2a2a30', -0.06, 0.37, 0.0, 0.004)); cart.add(plane(0.16, 0.03, glowMat('#3affd0'), -0.12, 0.37, 0.151));
      crt3 = makeCRT(crtD.tex, { w: 0.64, h: 0.52, d: 0.5 }); crt3.position.set(0, 1.1, 0.05); cart.add(crt3); }
    // the chair, a mug, papers, a lamp on the console's end, a DAT machine
    const ch = makeOfficeChair(); ch.position.set(0, 0, 0.25); st.add(ch); st.userData.chair = ch;
    ad(st, makeCup()).position.set(1.45, 0.93, -0.75);
    K.clutter(st, { x0: -1.75, z0: -1.0, x1: -1.25, z1: -0.75, y: 0.92 }, ['papers', 'pencils'], { seed: 4, n: 2 });
    { const L = K.lamp(st, { kind: 'desk', x: -1.62, y: 0.99, z: -1.55, color: '#ffd08a', power: 5, light: { intensity: 1.6, distance: 4 } }); studioLamps.push(L); }
    { const dat = new THREE.Group(); dat.position.set(1.95, 0.98, -0.9); st.add(dat); dat.add(box(0.44, 0.1, 0.3, '#2a2a30', 0, 0.05, 0, 0.004)); dat.add(plane(0.18, 0.04, glowMat('#3affd0'), -0.08, 0.06, 0.151)); }
    // two tape machines on the left wall, racks with LEDs on the right
    for (const z of [-2.5, -1.0]) { const d = makeReelDeck(tex(128, 128, reelLabelDraw(z < -2 ? 'MASTER' : 'MEZCLA'))); d.position.set(-3.7, 0, z); d.rotation.y = PI / 2; st.add(d); decks.push(d); }
    { const n = 60, geo = new THREE.SphereGeometry(0.012, 6, 4); ledsM = new THREE.InstancedMesh(geo, glowMat('#ffffff'), n); const m4 = new THREE.Matrix4(), col = new THREE.Color();
      for (const z of [-0.4, 0.5]) { st.add(box(0.6, 2.0, 0.65, '#26262c', 4.15, 1.0, z, 0.012)); for (let k = 0; k < 9; k++) st.add(box(0.5, 0.16, 0.02, k % 3 ? '#3a3a42' : '#5a5a62', 3.84, 0.3 + k * 0.2, z, 0.003)); }
      for (let i = 0; i < n; i++) { m4.makeTranslation(3.83, 0.3 + (i % 9) * 0.2 + 0.03, (i < 30 ? -0.4 : 0.5) - 0.2 + ((i * 7) % 10) * 0.04); ledsM.setMatrixAt(i, m4); ledsM.setColorAt(i, col.set(['#ff3a2a', '#3aff6a', '#ffd43b'][i % 3])); }
      ledsM.rotation.y = 0; st.add(ledsM); }
    // the tape shelf (back wall, right): three shelves of tape boxes with animals' names on the spines
    const NAMES = ['LEÓN', 'MORSA', 'CABALLO', 'MONO', 'BURRO', 'KOALA', 'OSO', 'CERDO', 'GALLO', 'PUMA', 'CABRA', 'FOCA', 'LOBO', 'TORO', 'BÚHO', 'CAMELLO', 'PATO', 'GATO', 'MULA', 'ÁGUILA', 'RANA', 'HIENA', 'VACA', 'OVEJA'];
    const COLS = ['#c8322a', '#2a5aa8', '#e8b83a', '#3a8a5a', '#8a4a8a', '#e86a2a'];
    for (let j = 0; j < 4; j++) st.add(box(2.5, 0.04, 0.36, '#7a5a3a', 3.05, 0.75 + j * 0.55, -3.62, 0.006));
    for (const s of [-1, 1]) st.add(box(0.04, 2.0, 0.36, '#7a5a3a', 3.05 + s * 1.25, 1.55, -3.62, 0.006));
    for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) { const k = j * 8 + i, bx = new THREE.Group(); bx.position.set(2.0 + i * 0.29, 0.77 + j * 0.55 + 0.17, -3.58); st.add(bx);
      bx.add(box(0.07, 0.34, 0.3, toonMat('#ffffff', { map: tex(64, 256, (c, W, H) => { c.save(); c.translate(W / 2, H / 2); c.rotate(-PI / 2); c.translate(-H / 2, -W / 2); tapeBoxDraw(NAMES[k], COLS[k % 6])(c, H, W); c.restore(); }) }), 0, 0, 0, 0.004));
      tapeBoxes.push(bx); }
    // posters (generic), a clock, cables on the floor
    for (const [x, k] of [[-4.5, 0], [4.5, 1]]) { const p = plane(0.7, 0.95, toonMat('#ffffff', { map: tex(140, 190, posterDraw(k)) }), x + (x < 0 ? 0.1 : -0.1), 2.6, 1.6); p.rotation.y = x < 0 ? PI / 2 : -PI / 2; st.add(p); }
    for (let i = 0; i < 4; i++) { const cb = cylM(0.012, 0.012, 2.5, '#1a1a1e', -1.5 + i * 0.4, 0.012, -0.8, 0, 6); cb.rotation.set(PI / 2, 0, 0.4 * (hash(i, 5) - 0.5)); st.add(cb); }
    // the side table for the CRÍA reel (left, near the front): the reel on a little easel, a spot from above (once!)
    { const tb = new THREE.Group(); tb.position.set(-2.7, 0, 1.6); st.add(tb); tb.add(cylM(0.42, 0.42, 0.05, '#3a2a22', 0, 0.78, 0, 0.008, 28)); tb.add(cylM(0.05, 0.08, 0.76, '#2a2a2e', 0, 0.38, 0, 0.006, 10)); tb.add(cylM(0.25, 0.28, 0.04, '#2a2a2e', 0, 0.02, 0, 0.004, 18));
      reelSpot = makeReel(tex(256, 256, reelLabelDraw('CRÍA')), 0.2, { label: 0.62, flange: '#d8dce2' }); reelSpot.position.set(0, 1.03, -0.02); reelSpot.rotation.x = -0.18; tb.add(reelSpot);
      { const ea = box(0.03, 0.3, 0.03, '#3a3a40', 0, 0.94, -0.1, 0.003); ea.rotation.x = 0.3; tb.add(ea); tb.add(box(0.2, 0.02, 0.05, '#3a3a40', 0, 0.81, 0.07, 0.003)); }
      spotCone = mesh(new THREE.ConeGeometry(0.5, 2.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.018, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }), { cast: false, receive: false });
      spotCone.position.set(0, 2.1, 0); tb.add(spotCone); spotCone.visible = false;
      // the real spot on the reel (intensity 0 except in «once»)
      reelLight = new THREE.SpotLight('#ffe6b8', 0, 5, 0.42, 0.55, 1.2); reelLight.position.set(0.15, 3.1, 0.55); tb.add(reelLight); reelLight.target = reelSpot; tb.add(cylM(0.12, 0.16, 0.2, '#1a1a1e', 0, 3.2, 0, 0.004, 14)); }
  }

  // ================================================================ C. the farm: a red barn, a wooden trough, hay bales, a pump, a windmill, a farmhouse, fields
  const fm = G.farm;
  {
    fm.add(flat(600, 600, toonMat('#ffffff', { map: rtex(256, 256, grassDraw('#7aa04a'), 120, 120) }), 0, 0, 0));
    fm.add(flat(18, 12, toonMat('#ffffff', { map: rtex(256, 256, dirtDraw('#a8845a', ['#98744c', '#b8946a', '#8a6a44'], 600), 4, 3) }), 0, 0.012, -1));
    const barn = F.barn(); barn.position.set(-6.5, 0, -11); barn.rotation.y = 0.35; fm.add(barn);
    const tr = makeTrough(2.6); tr.position.set(0, 0, 0); fm.add(tr); fm.userData.trough = tr;
    const hayM = toonMat('#ffffff', { map: rtex(128, 128, (c, W, H) => { c.fillStyle = '#e0c060'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(140,100,30,0.5)'; c.lineWidth = 2; for (let i = 0; i < 120; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 12 * (hash(i, 3) - 0.5), y + 10); c.stroke(); } c.fillStyle = '#8a5a2a'; c.fillRect(W * 0.3, 0, 5, H); c.fillRect(W * 0.7, 0, 5, H); }) });
    for (const [x, y, z, r] of [[3.8, 0.3, -2.2, 0.2], [4.9, 0.3, -1.6, -0.3], [4.3, 0.9, -1.9, 0.0], [-4.0, 0.3, -3.4, 0.5], [-4.6, 0.3, -2.5, 0.1], [5.6, 0.3, -5.6, 0.3]]) { const hb = box(1.1, 0.6, 0.6, hayM, x, y, z, 0.01); hb.rotation.y = r; fm.add(hb); }
    { const pp = new THREE.Group(); pp.position.set(-2.1, 0, -1.4); fm.add(pp); pp.add(cylM(0.1, 0.12, 1.0, '#3a4a5a', 0, 0.5, 0, 0.008, 10)); ad(pp, cylM(0.04, 0.04, 0.3, '#3a4a5a', 0, 0.82, 0.14, 0.004, 8)).rotation.x = PI / 2;
      const hd = box(0.05, 0.05, 0.6, '#3a4a5a', 0, 1.08, -0.22, 0.004); hd.rotation.x = -0.5; pp.add(hd); pp.add(cylM(0.3, 0.28, 0.25, '#7a8a9a', 0, 0.12, 0.45, 0.006, 16)); }
    const wm = K.windmill(10); wm.group.position.set(14, 0, -22); fm.add(wm.group); fm.userData.fan = wm.fan;
    const fh = K.farmhouse(2); fh.position.set(-22, 0, -30); fh.rotation.y = 0.5; fm.add(fh);
    for (let i = 0; i < 6; i++) { const tr2 = K.gumTree(70 + i, 1.0 + 0.4 * hash(i, 21)); tr2.position.set(-30 + i * 12 + 4 * hash(i, 22), 0, -36 - 10 * hash(i, 23)); fm.add(tr2); }
    for (let i = 0; i < 5; i++) fm.add(flat(40, 18, ['#c8b060', '#9ab858', '#d8c070', '#8aa850', '#c0a858'][i], -60 + i * 30, 0.008, -60 - (i % 2) * 20));
    for (let i = 0; i < 8; i++) { const b = bushM(90 + i, 0.7 + 0.3 * hash(i, 24), '#5a8a3a'); b.position.set(-9 + i * 2.6, 0, -7.5 - hash(i, 25) * 2); fm.add(b); }
    { const bk = new THREE.Group(); bk.position.set(1.9, 0, -2.4); fm.add(bk); bk.add(cylM(0.15, 0.12, 0.3, '#a8b0b8', 0, 0.15, 0, 0.006, 14)); for (let i = 0; i < 5; i++) bk.add(ball(0.03, '#f2d23a', (hash(i, 26) - 0.5) * 0.4, 0.01, 0.25 + hash(i, 27) * 0.3, 0)); }
    K.clouds(fm, 11, { n: 10, color: '#ffffff', glow: '#eef4ff', y: 60, dist: 300 });
  }

  // ================================================================ D. the marine park: a tiled pool, blue stands behind (empty: a recording day), a show stage,
  // palms; the hydrophone on its cable
  const mr = G.marine;
  const POOL = { x: 9, z: 5, y: -0.38, floor: -3.2 };
  let poolTex;
  {
    const ct = (rx, ry) => rtex(256, 256, concreteDraw('#e4dcca', 5), rx, ry);
    for (const [w, d, x, z] of [[80, 40, 0, -25], [80, 40, 0, 25], [31, 10, -24.5, 0], [31, 10, 24.5, 0]]) mr.add(flat(w, d, toonMat('#ffffff', { map: ct(w / 6, d / 6) }), x, 0, z));
    const cop = toonMat('#f4f2ec');
    for (const s of [-1, 1]) { mr.add(box(19.2, 0.16, 0.6, cop, 0, 0.05, s * (POOL.z + 0.3), 0.02)); mr.add(box(0.6, 0.16, 10.6, cop, s * (POOL.x + 0.3), 0.05, 0, 0.02)); }
    const tt = (rx, ry) => rtex(256, 256, tileDraw('#4ab0d8', '#2a80a8'), rx, ry), depth = -POOL.floor;
    for (const s of [-1, 1]) { const w1 = plane(18, depth, toonMat('#ffffff', { map: tt(9, depth / 1.5) }), 0, POOL.floor / 2, s * POOL.z); w1.rotation.y = s > 0 ? PI : 0; mr.add(w1);
      const w2 = plane(10, depth, toonMat('#ffffff', { map: tt(5, depth / 1.5) }), s * POOL.x, POOL.floor / 2, 0); w2.rotation.y = -s * PI / 2; mr.add(w2); }
    mr.add(flat(18, 10, toonMat('#ffffff', { map: tt(9, 5) }), 0, POOL.floor, 0));
    poolTex = rtex(256, 256, poolDraw('#3ab8e0', 'rgba(255,255,255,0.5)'), 5, 3);
    const pw = plane(18, 10, toonMat('#ffffff', { map: poolTex, transparent: true, opacity: 0.78, depthWrite: false }), 0, POOL.y, 0); pw.rotation.x = -PI / 2; pw.renderOrder = 2; mr.add(pw);
    // the stands behind the near side (z > 6): blue tiers, a railing
    for (let i = 0; i < 9; i++) { mr.add(box(26, 0.45 * (i + 1), 1.1, '#e8e4dc', 0, 0.225 * (i + 1), 7.6 + i * 1.1, 0.02)); mr.add(box(25.6, 0.12, 0.42, '#2a7ad8', 0, 0.45 * (i + 1) + 0.06, 7.45 + i * 1.1, 0.006)); }
    for (let x = -12.6; x <= 12.7; x += 1.4) mr.add(cylM(0.03, 0.03, 0.9, '#c8ccd2', x, 0.45, 6.75, 0.003, 6));
    { const r = cylM(0.04, 0.04, 25.4, '#c8ccd2', 0, 0.9, 6.75, 0.004); r.rotation.z = PI / 2; mr.add(r); }
    for (const [x, a, b] of [[-8.6, '#2a8ad8', '#f4f0e4'], [0, '#f2d23a', '#2a8ad8'], [8.6, '#2a8ad8', '#f4f0e4']]) { const aw = plane(8.4, 10, toonMat('#ffffff', { map: rtex(128, 128, stripeDraw(a, b), 3, 1), side: THREE.DoubleSide })); aw.position.set(x, 6.6, 12); aw.rotation.x = -PI / 2 - 0.2; mr.add(aw); }
    // the show stage at the far side: a platform, a backdrop with painted waves (no names), the slide-out ledge
    { const sg = new THREE.Group(); sg.position.set(0, 0, -7.2); mr.add(sg); sg.add(box(12, 0.7, 3.2, '#2a6ab8', 0, 0.35, 0, 0.02)); sg.add(box(12.2, 0.08, 3.4, '#f4f2ec', 0, 0.72, 0, 0.01));
      const bd = plane(13, 5.5, toonMat('#ffffff', { map: tex(512, 220, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7ad0f0'); g.addColorStop(1, '#2a8ad8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.fillStyle = '#ffffff'; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, H * (0.55 + k * 0.15) + 14 * Math.sin(x / 40 + k)); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.globalAlpha = 0.35 + k * 0.2; c.fill(); } c.globalAlpha = 1;
        c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(W * 0.8, H * 0.25, H * 0.13, 0, 7); c.fill(); }) }), 0, 3.4, -1.5); sg.add(bd);
      sg.add(box(13.4, 0.3, 0.3, '#f4f2ec', 0, 6.2, -1.5, 0.01)); for (const s of [-1, 1]) sg.add(box(0.3, 6, 0.3, '#f4f2ec', s * 6.6, 3.0, -1.5, 0.01)); }
    for (const [x, z, h, s] of [[-12, -9, 8, 1], [12.5, -9.5, 8.5, 2], [-14, 3, 7.5, 3], [14, 2.5, 8, 4], [-18, -14, 9, 5], [18, -15, 8, 6]]) { const p = palm(h, s); p.position.set(x, 0, z); mr.add(p); }
    // a bucket of fish and a lifebuoy by the pool
    mr.add(cylM(0.18, 0.15, 0.32, '#e8e8e8', 4.6, 0.16, 5.7, 0.008, 16));
    { const lb = mesh(new THREE.TorusGeometry(0.36, 0.11, 10, 24), toonMat('#f07a1e')); lb.position.set(-3.6, 0.12, 5.9); lb.rotation.x = PI / 2; mr.add(outline(lb, 0.012)); }
    K.clouds(mr, 5, { n: 12, color: '#ffffff', glow: '#eef4ff', y: 60, dist: 300 });
  }

  // ================================================================ E. the open sea: a heaving ocean, a far coast, a small boat
  const sa = G.sea;
  const seaA = makeSea(sa, { size: 260, seg: 110, deep: '#1f5a8a', light: '#3a80b0', foam: 'rgba(255,255,255,0.55)', farCol: '#2a6a9a', rep: 22 });
  const boat = makeBoat(); sa.add(boat);
  {
    for (let i = 0; i < 8; i++) { const c = crag(22 + 22 * hash(i, 1), '#5a7a6a', 140 + i, { sy: 0.35, th: 0 }); c.position.set(-260 + i * 75 + 30 * hash(i, 2), -3, -300 - 50 * hash(i, 3)); sa.add(c); }
    K.clouds(sa, 9, { n: 14, color: '#ffffff', glow: '#e8f0ff', y: 55, dist: 320 });
  }
  let seaNow = null;

  // ================================================================ F. the jungle (generic): ferns, cycads, buttressed trees with vines, palms, rocks, mist.
  // By night (the raptor), at dusk (the T-rex) and against the sunset (the silhouette)
  const jg = G.jungle;
  {
    jg.add(flat(600, 600, toonMat('#ffffff', { map: rtex(256, 256, dirtDraw('#4a5a32', ['#3a4a28', '#5a6a3a', '#42502e', '#6a6a3a'], 700), 100, 100) }), 0, 0, 0));
    const ferns = [[-1.3, 0.6, 1.0], [1.4, 0.4, 1.1], [0.9, 1.9, 0.8], [-1.0, 2.2, 0.9], [-2.6, -0.6, 1.3], [2.5, -1.0, 1.2], [0.2, -1.8, 1.0], [-3.8, 1.6, 1.1], [3.6, 1.2, 1.0],
      [-2.0, -6, 1.4], [3.0, -7, 1.5], [-4.6, -10, 1.6], [4.8, -11, 1.5], [-1.4, -16, 1.4], [2.2, -18, 1.6], [-6, -4, 1.4], [6.2, -3.5, 1.3], [-0.8, 4.2, 1.0], [1.8, 4.6, 0.9], [-5.5, 6, 1.4], [5.6, 6.6, 1.3]];
    ferns.forEach(([x, z, s], i) => { const f = fern(i + 3, s, ['#3a7a3a', '#2e6a34', '#4a8a3a'][i % 3]); f.position.set(x, 0, z); jg.add(f); });
    for (const [x, z, h, s] of [[-5.5, -9, 11, 1], [5.8, -12, 12, 2], [-8.5, -2, 10, 3], [8.5, -4, 10.5, 4], [-3.5, -22, 13, 5], [6, -24, 12, 6], [-11, -16, 11, 7], [11, -19, 12, 8], [-7, 5, 9, 9], [7.5, 4.5, 9.5, 10], [-14, -6, 12, 11], [14, -8, 11, 12]]) {
      const tr = jungleTree(s + 20, h, { leaf: ['#2e5a2e', '#2a522e', '#36623a'][s % 3] }); tr.position.set(x, 0, z); tr.rotation.y = hash(s, 4) * 6; jg.add(tr); }
    for (const [x, z, h, s] of [[-3.2, -13, 8, 31], [3.8, -15, 9, 32], [-9.5, -11, 8.5, 33], [9.8, -13, 9, 34]]) { const p = palm(h, s, { leaf: '#2e6a32', trunk: '#6a5236' }); p.position.set(x, 0, z); jg.add(p); }
    for (const [x, z, s] of [[-2.8, -3.5, 1.1], [2.9, -4.5, 1.2], [-4.2, -14, 1.4], [4.5, -16.5, 1.3], [-1.6, -25, 1.5]]) { const c = cycad(s * 10, s); c.position.set(x, 0, z); jg.add(c); }
    for (let i = 0; i < 12; i++) { const c = crag(0.6 + 0.9 * hash(i, 41), ['#6a6a5a', '#5a5e4e', '#7a7462'][i % 3], 200 + i, { sy: 0.6, th: 0.03 }); c.position.set((hash(i, 42) - 0.5) * 24, 0.1, -2 - hash(i, 43) * 26); jg.add(c); }
    // far forest: dark crags as a wall of canopy, and a volcano far away
    for (let i = 0; i < 14; i++) { const c = crag(14 + 10 * hash(i, 44), '#1e3a24', 300 + i, { sy: 0.8, th: 0 }); c.position.set(-120 + i * 18, 4, -70 - 20 * hash(i, 45)); jg.add(c); }
    { const v = mesh(new THREE.ConeGeometry(70, 60, 9), toonMat('#3a4a5a')); v.position.set(60, 20, -300); jg.add(v); }
  }

  // ================================================================ G. your living room, 1992: wallpaper, a window, a sofa, a rug, the TV and the VCR, a floor
  // lamp, plants, a bookshelf, Buster's bed and bowl, the recorder on the rug
  const lv = G.living;
  let recorder, tvD = dyn(256, 192);
  {
    const room = K.room({ w: 7, d: 6, h: 2.8, wall: 'wallpaper', wallColor: '#e8d4a8', floor: 'boards', floorColor: '#9a6a40', window: { wall: 'left', x: -0.6, y: 1.5, w: 1.4, h: 1.2, view: 'day' }, door: { wall: 'right', x: -1.6 } });
    lv.add(room.group || room); lv.userData.room = room;
    lv.add(flat(3.4, 2.4, toonMat('#ffffff', { map: tex(512, 360, rugDraw) }), 0, 0.012, 0.3));
    // the sofa against the back wall
    { const sf = new THREE.Group(); sf.position.set(0, 0, -2.45); lv.add(sf); const sc = '#7a8a5a';
      sf.add(rbox(2.4, 0.42, 0.9, 0.08, sc, 0, 0.21, 0, 0.012)); sf.add(rbox(2.4, 0.6, 0.25, 0.08, sc, 0, 0.7, -0.33, 0.012));
      for (const s of [-1, 1]) sf.add(rbox(0.25, 0.62, 0.9, 0.08, sc, s * 1.2, 0.31, 0, 0.012));
      for (const s of [-1, 1]) sf.add(rbox(1.04, 0.16, 0.68, 0.07, '#8a9a6a', s * 0.54, 0.5, 0.06, 0.01));
      ad(sf, rbox(0.4, 0.36, 0.14, 0.06, '#d8a04a', -0.75, 0.75, -0.12, 0.008)).rotation.z = 0.2; }
    { const ct = new THREE.Group(); ct.position.set(-1.6, 0, -1.2); lv.add(ct); ct.add(box(0.9, 0.05, 0.55, '#7a4e2e', 0, 0.42, 0, 0.008)); for (const [x, z] of [[-0.4, -0.23], [0.4, -0.23], [-0.4, 0.23], [0.4, 0.23]]) ct.add(box(0.05, 0.42, 0.05, '#6a4226', x, 0.21, z, 0.004));
      K.clutter(ct, { x0: -0.4, z0: -0.2, x1: 0.4, z1: 0.2, y: 0.445 }, ['mug', 'books', 'papers'], { seed: 7, n: 3 }); }
    // the TV on its stand with the VCR (right), facing the sofa
    { const tv = new THREE.Group(); tv.position.set(2.7, 0, -1.4); tv.rotation.y = -1.1; lv.add(tv); tv.add(box(1.0, 0.5, 0.5, '#4a3a2e', 0, 0.25, 0, 0.01)); tv.add(box(0.42, 0.08, 0.32, '#1e1e22', 0, 0.54, 0.02, 0.004));
      tv.add(plane(0.12, 0.025, glowMat('#3aff6a'), 0.1, 0.545, 0.181)); const set = makeCRT(tvD.tex, { w: 0.72, h: 0.58, d: 0.5, col: '#2a2a2e' }); set.position.set(0, 0.58, 0.06); tv.add(set);
      ad(tv, cylM(0.006, 0.006, 0.5, '#8a8a8a', -0.15, 1.36, -0.15, 0, 4)).rotation.z = 0.4; ad(tv, cylM(0.006, 0.006, 0.5, '#8a8a8a', 0.15, 1.36, -0.15, 0, 4)).rotation.z = -0.4; }
    const L = K.lamp(lv, { kind: 'floor', x: -2.9, y: 0, z: -2.3, color: '#ffd8a0', power: 4, light: { intensity: 1.2, distance: 5 } });
    for (const [x, z, s] of [[-3.0, 1.8, 0.6], [2.9, -2.6, 0.7]]) { lv.add(cylM(0.2, 0.15, 0.36, '#c8643a', x, 0.18, z, 0.008, 14)); const b = bushM(x * 10, s, '#4a8a3a'); b.position.set(x, 0.3, z); lv.add(b); }
    { const bs = new THREE.Group(); bs.position.set(-3.3, 0, 0.6); bs.rotation.y = PI / 2; lv.add(bs); bs.add(box(1.4, 1.8, 0.35, '#7a5232', 0, 0.9, 0, 0.012));
      for (let j = 0; j < 4; j++) { bs.add(box(1.3, 0.03, 0.3, '#5a3a22', 0, 0.25 + j * 0.42, 0.02, 0.003)); for (let i = 0; i < 9; i++) bs.add(box(0.1 + 0.04 * hash(i + j * 9, 3), 0.28 + 0.08 * hash(i + j * 9, 4), 0.22, ['#c84a3a', '#2a5a8a', '#e8b84a', '#3a7a5a', '#8a4a7a'][(i + j) % 5], -0.55 + i * 0.13, 0.42 + j * 0.42, 0.04, 0.003)); } }
    for (const [x, k] of [[-1.2, 1], [1.2, 2]]) lv.add(box(0.6, 0.8, 0.03, toonMat('#ffffff', { map: tex(120, 160, posterDraw(k)) }), x, 1.75, -2.97, 0.006));
    // Buster's bed and bowl
    { const bd = new THREE.Group(); bd.position.set(2.1, 0, 0.9); lv.add(bd); lv.userData.bed = bd; const r = mesh(new THREE.TorusGeometry(0.4, 0.12, 10, 24), toonMat('#c8322a')); r.rotation.x = PI / 2; r.position.y = 0.12; bd.add(outline(r, 0.01)); bd.add(cylM(0.38, 0.38, 0.06, '#e8d8b8', 0, 0.04, 0, 0.004, 24));
      const bw = cylM(0.14, 0.11, 0.08, toonMat('#ffffff', { map: tex(256, 64, bowlDraw) }), 0.65, 0.04, 0.35, 0.004, 20); bd.add(bw); }
    recorder = makeRecorder(tex(256, 128, plateDraw)); recorder.position.set(0.85, 0, 0.75); recorder.rotation.y = -0.35; lv.add(recorder);
  }

  // ================================================================ H. the zoo's elephant yard: sand, a rock wall behind, a pool, a dead trunk to scratch on, trees,
  // the keepers' house with hay
  const zo = G.zoo;
  let zooLog;
  {
    zo.add(flat(600, 600, toonMat('#ffffff', { map: rtex(256, 256, grassDraw('#6a8a42'), 120, 120) }), 0, 0, 0));
    zo.add(flat(50, 34, toonMat('#ffffff', { map: rtex(256, 256, dirtDraw('#c8a070', ['#b89060', '#d8b080', '#a8805a'], 600), 8, 6) }), 0, 0.012, -4));
    for (let i = 0; i < 16; i++) { const a = -PI * 0.95 + i / 15 * PI * 0.9, r = 17 + 2 * hash(i, 3), c = crag(2.2 + 1.6 * hash(i, 4), ['#a8927a', '#9a8670', '#b49e84'][i % 3], 400 + i, { sy: 0.9, th: 0.04 });
      c.position.set(Math.cos(a) * r * 1.3, 1.0, Math.sin(a) * r * 0.8 - 6); zo.add(c); }
    { const pd = mesh(new THREE.CircleGeometry(3.2, 30), toonMat('#6ab0b8'), { cast: false }); pd.rotation.x = -PI / 2; pd.position.set(9, 0.025, -7); pd.scale.set(1.4, 1, 1); zo.add(pd); }
    // the dead trunk (an elephant scratches on it)
    zooLog = new THREE.Group(); zooLog.position.set(-7.0, 0, -5.8); zo.add(zooLog);
    { const tk = cylM(0.45, 0.6, 4.2, '#7a6a5a', 0, 2.0, 0, 0.03, 12); tk.rotation.z = 0.12; zooLog.add(tk); const b1 = cylM(0.18, 0.28, 1.8, '#7a6a5a', 0.5, 3.6, 0, 0.02, 8); b1.rotation.z = -0.8; zooLog.add(b1); const b2 = cylM(0.14, 0.22, 1.4, '#7a6a5a', -0.4, 3.9, 0.2, 0.02, 8); b2.rotation.z = 0.7; zooLog.add(b2); }
    for (const [x, z, s] of [[-16, -20, 1], [-6, -24, 2], [5, -23, 3], [15, -21, 4], [24, -14, 5], [-24, -12, 6]]) { const tr = K.gumTree(100 + s, 1.4); tr.position.set(x, 0, z); zo.add(tr); }
    for (const [x, z, h, s] of [[-19, -4, 8, 41], [20, -3, 8.5, 42]]) { const p = palm(h, s); p.position.set(x, 0, z); zo.add(p); }
    // the keepers' house: a low building with a door, a sloped roof, hay
    { const kh = new THREE.Group(); kh.position.set(13.5, 0, -11); kh.rotation.y = -0.5; zo.add(kh); kh.add(box(7, 3.4, 4, '#e8d8b8', 0, 1.7, 0, 0.03)); const rf = box(7.6, 0.3, 4.8, '#8a4a2a', 0, 3.6, 0, 0.02); rf.rotation.x = 0.12; kh.add(rf);
      kh.add(box(1.6, 2.6, 0.08, '#6a4a2a', -1.4, 1.3, 2.02, 0.01)); kh.add(box(1.2, 0.8, 0.06, '#9ad0f0', 1.6, 2.1, 2.02, 0.01)); for (const x of [2.4, 3.2]) kh.add(box(1.0, 0.6, 0.6, '#e0c060', x, 0.3, 2.6, 0.01)); }
    { const hp = crag(1.2, '#e0c060', 500, { sy: 0.45, th: 0.02 }); hp.position.set(4.5, 0.2, -8); zo.add(hp); }
    zo.add(box(3, 0.6, 0.8, '#8a7a6a', -2.5, 0.3, -9.5, 0.02));
    K.clouds(zo, 13, { n: 12, color: '#ffffff', glow: '#eef4ff', y: 60, dist: 300 });
  }

  // ================================================================ I. a cinema in 1993 (generic): red seats in rows on a raked floor, a big screen with curtains,
  // sconces, the projection booth's window and beam; an audience (blobs) and, in the middle, a father and his son
  const cn = G.cinema;
  const filmD = dyn(512, 256);
  let cinemaCrowd, beam;
  const ROWY = (i) => 0.18 * i, ROWZ = (i) => -3.6 + i * 1.15;
  {
    cn.add(flat(14, 24, toonMat('#ffffff', { map: rtex(128, 128, carpetDraw('#5a1e24'), 8, 12) }), 0, 0, 0));
    for (let i = 0; i < 10; i++) cn.add(box(13.6, ROWY(i) + 0.02, 1.15, '#4a1a20', 0, (ROWY(i) + 0.02) / 2, ROWZ(i), 0.01));
    const wm = toonMat('#ffffff', { map: rtex(128, 128, curtainDraw('#4a1420', '#7a2232'), 4, 1) });
    for (const s of [-1, 1]) { cn.add(box(0.2, 7, 26, wm, s * 7, 3.5, 0, 0.02)); for (let k = 0; k < 5; k++) { const L = K.lamp(cn, { kind: 'sconce', x: s * 6.88, y: 2.6, z: -6 + k * 3.6, color: '#ffc880', power: 4, light: false }); L.group.rotation.y = -s * PI / 2; } }
    cn.add(box(14.2, 0.3, 26, '#1a0e12', 0, 7.0, 0, 0.02)); cn.add(box(14.2, 7, 0.2, '#2a1418', 0, 3.5, 11, 0.02));
    // the screen and its curtains, the stage edge
    cn.add(box(14, 0.8, 1.2, '#2a1418', 0, 0.4, -9.4, 0.02));
    const scr = plane(9.6, 4.8, new THREE.MeshBasicMaterial({ map: filmD.tex, toneMapped: false }), 0, 3.6, -9.9); cn.add(scr);
    cn.add(box(10.4, 0.5, 0.2, '#1a1a1a', 0, 6.25, -9.85, 0.01)); cn.add(box(10.4, 0.25, 0.2, '#1a1a1a', 0, 1.1, -9.85, 0.01));
    for (const s of [-1, 1]) { const cu = plane(2.4, 6.6, toonMat('#ffffff', { map: rtex(128, 64, curtainDraw('#8a1a24', '#c8323a'), 2, 1), side: THREE.DoubleSide }), s * 6.0, 3.3, -9.8); cn.add(cu); }
    // seats: instanced backs and cushions; the audience in them (two gaps in row 3 for the father and son)
    const rows = 9, per = 16, n = rows * per, seatBack = new THREE.InstancedMesh(new RoundedBoxGeometry(0.62, 0.7, 0.12, 2, 0.05), toonMat('#b8242e'), n), seatC = new THREE.InstancedMesh(new RoundedBoxGeometry(0.58, 0.12, 0.5, 2, 0.04), toonMat('#a01e28'), n);
    const m4 = new THREE.Matrix4(), crowdL = [];
    let k = 0; for (let i = 0; i < rows; i++) for (let j = 0; j < per; j++) { const x = -5.6 + j * 0.75, y = ROWY(i), z = ROWZ(i);
      m4.makeTranslation(x, y + 0.75, z + 0.3); seatBack.setMatrixAt(k, m4); m4.makeTranslation(x, y + 0.42, z); seatC.setMatrixAt(k, m4); k++;
      if ((i === 3 && (j === 7 || j === 8)) || hash(i * 31 + j, 3) < 0.12) continue; crowdL.push([x, y + 0.12, z - 0.05, PI]); }
    for (const m of [seatBack, seatC]) { m.castShadow = false; m.receiveShadow = true; cn.add(m); }
    cinemaCrowd = blobCrowd(cn, crowdL);
    // the booth window and the beam from the back wall to the screen
    ad(cn, plane(1.2, 0.6, glowMat('#fff0c8'), 0, 5.4, 10.88)).rotation.y = PI;
    beam = mesh(new THREE.CylinderGeometry(0.25, 3.2, 1, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#dce8ff', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }), { cast: false, receive: false });
    lineBetween(beam, V(0, 3.6, -9.8), V(0, 5.4, 10.8)); cn.add(beam);
  }

  // ================================================================ J. the gala, 1994 (generic): a stage with a red curtain and a gold arch, a podium, spotlights, the
  // front row (two tortoises, the goose in a bow tie, Buster) and an audience in evening dress
  const gl = G.gala;
  let galaCrowd, galaSpots = [];
  {
    gl.add(flat(40, 40, toonMat('#ffffff', { map: rtex(128, 128, carpetDraw('#2a1a3a'), 10, 10) }), 0, 0, 0));
    gl.add(box(12, 1.0, 4.4, '#1a1418', 0, 0.5, -2.4, 0.02)); gl.add(box(12.2, 0.06, 4.6, '#c89a3a', 0, 1.02, -2.4, 0.01));
    for (let k = 0; k < 5; k++) gl.add(box(1.6, 0.2 * (k + 1), 0.32, '#2a1e26', 3.6, 0.1 * (k + 1), 0.16 + (4 - k) * 0.3, 0.006));
    const cur = plane(14, 8, toonMat('#ffffff', { map: rtex(256, 64, curtainDraw('#7a0e1a', '#d8323e'), 3, 1) }), 0, 4.6, -4.5); gl.add(cur);
    // the gold arch and stars
    const gold = toonMat('#e8b83a', { emissive: '#3a2a06' });
    for (const s of [-1, 1]) gl.add(box(0.6, 8, 0.6, gold, s * 6.6, 4.5, -4.2, 0.02)); gl.add(box(13.8, 0.8, 0.6, gold, 0, 8.4, -4.2, 0.02));
    for (let i = 0; i < 7; i++) { const st2 = makeStatuette(); st2.scale.setScalar(2.2); st2.position.set(-4.5 + i * 1.5, 6.6, -4.35); st2.children.forEach((c) => (c.visible = c.position.y > 0.3)); gl.add(st2); }
    const pod = new THREE.Group(); pod.position.set(0.4, 1.04, -1.6); gl.add(pod); pod.add(box(0.9, 1.15, 0.6, '#2a1e26', 0, 0.575, 0, 0.012)); pod.add(box(0.95, 0.06, 0.65, gold, 0, 1.17, 0, 0.006));
    { const m = cylM(0.01, 0.01, 0.4, '#3a3a40', 0.2, 1.38, 0.15, 0.002, 6); m.rotation.x = 0.6; pod.add(m); pod.add(ball(0.035, '#2a2a2e', 0.2, 1.55, 0.27, 0.003)); }
    // seats: the front row (z 3) and rows behind with a crowd in evening dress
    const rows = 6, per = 14, n = rows * per, sb = new THREE.InstancedMesh(new RoundedBoxGeometry(0.66, 0.75, 0.12, 2, 0.05), toonMat('#7a1424'), n), sc = new THREE.InstancedMesh(new RoundedBoxGeometry(0.62, 0.12, 0.52, 2, 0.04), toonMat('#6a101e'), n);
    const m4 = new THREE.Matrix4(), cl = []; let k = 0;
    for (let i = 0; i < rows; i++) for (let j = 0; j < per; j++) { const x = -5.2 + j * 0.8, z = 3 + i * 1.2; m4.makeTranslation(x, 0.8, z + 0.3); sb.setMatrixAt(k, m4); m4.makeTranslation(x, 0.45, z); sc.setMatrixAt(k, m4); k++;
      if (i === 0 && j >= 2 && j <= 7) continue; if (hash(i * 17 + j, 5) < 0.08) continue; cl.push([x, 0.15, z, PI]); }
    for (const m of [sb, sc]) { m.castShadow = false; m.receiveShadow = true; gl.add(m); }
    galaCrowd = blobCrowd(gl, cl, { tops: ['#1a1a20', '#2a2a34', '#c8323a', '#1a1a20', '#e8b8c8', '#1a1a20', '#3a2a6a'] });
    for (const x of [-4, 0.4, 4]) { const sp = mesh(new THREE.ConeGeometry(1.2, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff4d8', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }), { cast: false, receive: false });
      sp.position.set(x, 5.6, -1.4); sp.rotation.z = x * -0.05; gl.add(sp); galaSpots.push(sp); }
    gl.add(box(40, 12, 0.3, '#140c18', 0, 6, 12, 0)); for (const s of [-1, 1]) gl.add(box(0.3, 12, 30, '#1a1020', s * 10, 6, 0, 0));
  }

  // ================================================================ K. the radio booth, years later: foam, a desk, the broadcast mic, the EN EL AIRE light, the
  // window into the control room
  const rd = G.radio;
  const onAirD = dyn(256, 96);
  let bmic;
  {
    rd.add(flat(5, 5, toonMat('#ffffff', { map: rtex(128, 128, carpetDraw('#3a3a48'), 3, 3) }), 0, 0, 0));
    const fa = rtex(256, 256, foamDraw('#3a4a6a'), 1, 1), fb = rtex(256, 256, foamDraw('#2a2e3a'), 1, 1);
    rd.add(box(5, 2.8, 0.1, '#3a3a44', 0, 1.4, -2.0, 0.01)); for (const s of [-1, 1]) rd.add(box(0.1, 2.8, 4.4, '#3a3a44', s * 2.5, 1.4, 0, 0.01));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { if (i >= 1 && i <= 2 && j === 1) continue; const p = plane(1.0, 1.0, toonMat('#ffffff', { map: (i + j) % 2 ? fa : fb }), -1.65 + i * 1.1, 0.9 + j * 1.15, -1.94); rd.add(p); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) for (const s of [-1, 1]) { const p = plane(1.0, 1.0, toonMat('#ffffff', { map: (i + j) % 2 ? fa : fb }), s * 2.44, 0.9 + j * 1.15, -1.5 + i * 1.05); p.rotation.y = -s * PI / 2; rd.add(p); }
    // the control-room window (back wall, upper middle): a producer at a console, lit
    { const cw = tex(256, 128, (c, W, H) => { c.fillStyle = '#2a3a4a'; c.fillRect(0, 0, W, H); c.fillStyle = '#4a5a6a'; c.fillRect(0, H * 0.62, W, H); for (let i = 0; i < 20; i++) { c.fillStyle = ['#ff6a3a', '#3aff6a', '#ffd43b'][i % 3]; c.fillRect(20 + i * 11, H * 0.7, 6, 4); }
        c.fillStyle = '#1a1a22'; c.beginPath(); c.arc(W * 0.66, H * 0.42, 20, 0, 7); c.fill(); c.fillRect(W * 0.66 - 26, H * 0.5, 52, 40); c.fillStyle = 'rgba(160,200,255,0.18)'; c.fillRect(0, 0, W, H); });
      rd.add(plane(2.0, 0.95, toonMat('#ffffff', { map: cw }), 0, 2.05, -1.94)); rd.add(box(2.15, 0.08, 0.1, '#1a1a1e', 0, 2.56, -1.92, 0.004)); rd.add(box(2.15, 0.08, 0.1, '#1a1a1e', 0, 1.54, -1.92, 0.004)); }
    rd.add(box(0.9, 0.34, 0.06, toonMat('#ffffff', { map: onAirD.tex, emissive: '#000000' }), -0.55, 2.66, -1.9, 0.006));
    { const ol = rd.children[rd.children.length - 1]; ol.material = new THREE.MeshBasicMaterial({ map: onAirD.tex, toneMapped: false }); rd.userData.onAir = ol; }
    // the desk in front of you (you face +z, the camera)
    rd.add(box(2.2, 0.06, 0.9, '#5a4434', 0, 0.78, 0.85, 0.01)); for (const s of [-1, 1]) rd.add(box(0.06, 0.78, 0.85, '#4a3628', s * 1.05, 0.39, 0.85, 0.006));
    bmic = makeBroadcastMic(); bmic.position.set(0.62, 0.81, 0.95); bmic.rotation.y = PI + 0.5; rd.add(bmic); bmic.visible = false;
    // the broadcast mic you speak into: a spring arm clamped to the desk; its head sits just below-right of your mouth, aimed at it
    { const rMic = new THREE.Group(); rd.add(rMic);
      const rods = [0, 1].map(() => ad(rMic, cylM(0.017, 0.017, 1, '#2a2a30', 0, 0, 0, 0.004, 10)));
      const clampB = ad(rMic, box(0.08, 0.1, 0.1, '#1a1a1e', 0.62, 0.86, 0.5, 0.004));
      const hd = ad(rMic, new THREE.Group());
      { const body = outline(mesh(new THREE.CapsuleGeometry(0.062, 0.15, 6, 14), toonMat('#2e2e34')), 0.007); body.rotation.x = PI / 2; hd.add(body);
        const grill = outline(mesh(new THREE.SphereGeometry(0.068, 16, 12), toonMat('#a2a2aa')), 0.005); grill.position.z = 0.1; hd.add(grill);
        for (let k = 0; k < 3; k++) { const r = mesh(new THREE.TorusGeometry(0.067, 0.004, 4, 18), toonMat('#5a5a62')); r.position.z = 0.06 + k * 0.03; hd.add(r); }
        const ring = outline(mesh(new THREE.TorusGeometry(0.1, 0.009, 6, 22), toonMat('#1a1a1e')), 0.003); ring.position.z = -0.03; hd.add(ring);
        const pin = cylM(0.028, 0.028, 0.05, '#c8c8d0', 0, 0, -0.14, 0.003, 10); pin.rotation.x = PI / 2; hd.add(pin); }
      rd.userData.micAt = (headWorld) => { const H = rd.worldToLocal(headWorld.clone()), mouth = H.clone().add(V(0, -0.2, 0.38));
        const m = H.clone().add(V(0.27, -0.36, 0.36)), base = V(0.62, 0.9, 0.5), elbow = V(0.72, H.y + 0.02, 0.12);
        hd.position.copy(m); hd.lookAt(rd.localToWorld(mouth.clone()));
        lineBetween(rods[0], base, elbow); lineBetween(rods[1], elbow, m.clone().add(m.clone().sub(mouth).normalize().multiplyScalar(0.16))); clampB.visible = true; }; }
    ad(rd, makeCup()).position.set(-0.7, 0.81, 0.75); K.clutter(rd, { x0: -0.9, z0: 0.95, x1: -0.2, z1: 1.2, y: 0.81 }, ['papers'], { seed: 9, n: 2 });
    { const hp = makeHeadphones('#1a1a1e', '#3a3a44'); hp.scale.setScalar(0.45); hp.position.set(-0.4, 0.84, 1.0); hp.rotation.set(-PI / 2, 0, 0.3); rd.add(hp); }
    ad(rd, makeOfficeChair('#3a3a44')).position.set(0, 0, 0.0);
  }

  // ================================================================ the elephant house behind the keepers (zoo, +z side): a long building with arched doors
  {
    const eh = new THREE.Group(); eh.position.set(1, 0, 15); eh.rotation.y = PI; zo.add(eh);
    eh.add(box(26, 5.5, 6, '#e8d4b0', 0, 2.75, 0, 0.04)); const rf = box(27, 0.4, 7, '#7a4a2e', 0, 5.8, 0, 0.03); eh.add(rf);
    for (let i = 0; i < 3; i++) { const x = -8 + i * 8; eh.add(box(3.4, 4.2, 0.1, '#5a3a24', x, 2.1, 3.02, 0.02)); const ar = mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.12, 20, 1, false, 0, PI), toonMat('#5a3a24')); ar.rotation.set(PI / 2, 0, PI / 2); ar.position.set(x, 4.2, 3.02); eh.add(ar); }
    for (let i = 0; i < 6; i++) eh.add(box(1.2, 0.8, 0.08, '#9ad0f0', -11 + i * 4.4 + (i > 2 ? 1 : -1), 4.6, 3.02, 0.01));
    for (let i = 0; i < 7; i++) { const tr = K.gumTree(150 + i, 1.2); tr.position.set(-18 + i * 6, 0, 24 + 3 * hash(i, 7)); zo.add(tr); }
    for (let i = 0; i < 6; i++) { const b = bushM(160 + i, 0.9, '#5a8a3a'); b.position.set(-12 + i * 5, 0, 10.5); zo.add(b); }
    for (const x of [-9, 0, 9]) { zo.add(cylM(0.06, 0.06, 3.2, '#3a3a40', x, 1.6, 9.5, 0.006, 8)); zo.add(ball(0.2, glowMat('#fff4d8'), x, 3.3, 9.5, 0.006)); }
  }

  // ================================================================ the cast
  const mk = (p, seed, scale = 1) => { const c = new Character({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const gary = mk(PAL.gary, 3), garyTux = mk(PAL.garyTux, 3), garyOld = mk(PAL.garyOld, 5), keepM = mk(PAL.keepM, 7), keepF = mk(PAL.keepF, 9, 0.95), dad = mk(PAL.dad, 11), kid = mk(PAL.kid, 13, 0.62);
  // the keepers' caps sit over the hair (seen from above, the mop/bob poked through), and the visor casts no band across the face
  for (const [k, sc, dz] of [[keepM, [1.06, 1.08, 1.12], -0.04], [keepF, [1.08, 1.12, 1.2], -0.07]]) {
    const [cap, visor] = k.hatG.children; cap.scale.set(...sc); cap.position.z = dz; cap.position.y = 0.03;
    visor.traverse(m => { m.castShadow = false; }); }
  cast({ gary, garyTux, garyOld, keepM, keepF, dad, kid });
  // your flannel shirt (plaid), and the headphones: on the head or round the neck (gary, garyOld)
  gary.bodyMesh.material = toonMat('#ffffff', { map: rtex(128, 128, plaidDraw('#b8423a', '#5a1a1a', '#f0d8b0'), 2, 2) });
  const phonesOf = (ch, col, pad) => { const h = makeHeadphones(col, pad); h.position.set(0, 0.04, -0.02); ch.head.add(h);
    const n = makeHeadphones(col, pad); n.scale.setScalar(0.62); n.position.set(0, 0.5, -0.02); n.rotation.x = -PI / 2 + 0.25; ch.torso.add(n); ch.root.userData.ph = { head: h, neck: n }; };
  phonesOf(gary, '#2a2a30', '#c8322a'); phonesOf(garyOld, '#1a1a1e', '#3a3a44');
  const phones = (ch, mode) => { ch.root.userData.ph.head.visible = mode === 'head'; ch.root.userData.ph.neck.visible = mode === 'neck'; };

  // the animals
  const showA = (o) => { o.root.visible = true; return o; };
  const tortA = makeTortoise({ seed: 1, name: 'tortugaA', skin: '#9c9a78', shell: '#7a6a42' }), tortB = makeTortoise({ seed: 2.3, name: 'tortugaB', skin: '#aaa48a', shell: '#8e7c52', dark: '#4a3a22' });
  const goose = makeGoose({ name: 'ganso', seed: 1 });
  const dolphin = makeCetacean({ name: 'delfin' }), whale = makeCetacean({ whale: true, name: 'ballena' });
  const eA = makeElephant({ seed: 1, name: 'elefanteA' }), eB = makeElephant({ seed: 2, name: 'elefanteB', col: '#9a96a0' }), eC = makeElephant({ seed: 3, name: 'elefanteC', col: '#86869a' }), baby = makeElephant({ baby: true, seed: 4, name: 'cria' });
  const raptor = makeRaptor({ name: 'raptor' });
  const rex = makeRex({ name: 'trex' }), rexSil = makeRex({ col: '#17141c', belly: '#17141c', dark: '#17141c', th: 0.0, name: 'trexS' });
  // the silhouette T-rex: every part black (mouth, tongue, teeth, eyes, claws), so the profile reads as one shape against the sun
  // the inside of the mouth is hidden, so the open jaws show the sky through the teeth
  { const silM = toonMat('#17141c'), inside = ['7a2a32', 'c84a5a'];
    rexSil.root.traverse((o) => { if (!o.isMesh || o.userData.outline) return; if (inside.includes(o.material.color.getHexString())) o.visible = false; o.material = silM; }); }
  for (const a of [tortA, tortB, goose, dolphin, whale, eA, eB, eC, baby, raptor, rex, rexSil]) { scene.add(a.root); actor(a.root); }
  // Buster: a Jack Russell (white, a brown saddle, brown ears folded down and a brown cap on the head)
  const JRT = { coat: '#f6f2ea', saddle: '#9a6236', side: '#f6f2ea', legs: '#f6f2ea', cream: '#fbf8f2', cheek: '#f6f2ea', muzzle: '#fbf8f2', top: '#f6f2ea', nose: '#1a1414', eye: '#3a2414', inner: '#e8b0a8', tongue: '#e8707a', mouth: '#4a1c1a', paw: '#f6f2ea', brow: '#f6f2ea' };
  const buster = new Dog({ palette: JRT, seed: 5, scale: 0.62 }); scene.add(buster.root); actor(buster.root); buster.root.name = 'buster';
  for (const E of buster.ears) { E.piv.children.forEach((c) => (c.visible = false)); E.piv.position.set(E.s * 0.125, 0.085, 0.0); const f = outline(mesh(new THREE.SphereGeometry(0.075, 14, 10), toonMat('#9a6236')), 0.008); f.scale.set(0.32, 0.95, 0.9); f.position.set(E.s * 0.03, -0.035, 0.035); f.rotation.z = E.s * 0.55; E.piv.add(f); E.flop = true; }
  { const cap = outline(mesh(new THREE.SphereGeometry(0.17, 20, 14), toonMat('#9a6236')), 0.01); cap.scale.set(1.02, 0.92, 1.0); cap.position.set(0, 0.03, -0.035); buster.head.add(cap); }
  buster.collar.material = toonMat('#2a6ad8');

  // ---------------------------------------------------------------- props held or animated in shots
  const boom = prop(makeBoom(2.8)), boom2 = prop(makeBoom(2.4));
  const handMic = prop(new THREE.Group()); { const hb = cylM(0.022, 0.016, 0.2, '#2a2a30', 0, 0, 0.1, 0.004, 10); hb.rotation.x = PI / 2; handMic.add(hb); handMic.add(ball(0.04, '#8a8a92', 0, 0, 0.22, 0.004)); }
  const hydro = prop(new THREE.Group()); { hydro.add(cylM(0.035, 0.035, 0.16, '#2a2a30', 0, -0.08, 0, 0.004, 10)); hydro.add(ball(0.035, '#3a3a40', 0, -0.16, 0, 0.003)); }
  const cable = prop(cylM(0.008, 0.008, 1, '#141418', 0, 0, 0, 0, 5));
  const cups = Array.from({ length: 6 }, () => prop(makeCup()));
  const stool = prop(makeStool());
  const crate = prop(new THREE.Group()); { crate.add(box(0.5, 0.4, 0.4, toonMat('#ffffff', { map: tex(128, 128, woodDraw('#b08050', 'rgba(60,35,15,0.6)')) }), 0, 0.2, 0, 0.008)); }
  const phonesFly = prop(makeHeadphones('#2a2a30', '#c8322a'));
  const coverBush = prop(bushM(77, 1.0, '#5a8a44'));
  const flyBoxes = Array.from({ length: 3 }, (_, i) => prop(box(0.07, 0.34, 0.3, toonMat('#ffffff', { map: tex(64, 256, (c, W, H) => { c.save(); c.translate(W / 2, H / 2); c.rotate(-PI / 2); c.translate(-H / 2, -W / 2); tapeBoxDraw(['LEÓN', 'MORSA', 'CABALLO'][i], ['#c8322a', '#2a5aa8', '#e8b83a'][i])(c, H, W); c.restore(); }) }), 0, 0, 0, 0.004)));
  const handBox = prop(box(0.07, 0.34, 0.3, toonMat('#ffffff', { map: tex(64, 256, (c, W, H) => { c.save(); c.translate(W / 2, H / 2); c.rotate(-PI / 2); c.translate(-H / 2, -W / 2); tapeBoxDraw('OSO', '#3a8a5a')(c, H, W); c.restore(); }) }), 0, 0, 0, 0.004));
  // a big setting sun for the silhouette (in front of the far canopy, behind the trees and the T-rex) with a warm halo
  const sunBig = prop(new THREE.Group()); { const sm = (r, col, op) => { const m = mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: col, toneMapped: false, fog: false, transparent: op < 1, opacity: op, depthWrite: op >= 1 }), { cast: false, receive: false }); return m; };
    sunBig.add(sm(8, '#ffe08a', 1)); const h1 = sm(11, '#ffb060', 0.35); h1.position.z = -0.2; sunBig.add(h1); const h2 = sm(15, '#ff8a50', 0.18); h2.position.z = -0.4; sunBig.add(h2); }
  // the rope toy (a chain of segments laid along a curve each frame) and the branch in the T-rex's jaws
  const ropeSegs = Array.from({ length: 9 }, () => prop(cylM(0.03, 0.03, 1, '#e8d8b0', 0, 0, 0, 0.004, 8)));
  const ropeKnots = [prop(ball(0.06, '#d8322a', 0, 0, 0, 0.006)), prop(ball(0.06, '#d8322a', 0, 0, 0, 0.006))];
  const rope = (pts) => { for (let i = 0; i < ropeSegs.length; i++) { const a = pts.getPointAt(i / ropeSegs.length), b = pts.getPointAt((i + 1) / ropeSegs.length); lineBetween(ropeSegs[i], a, b); } ropeKnots[0].visible = ropeKnots[1].visible = true; ropeKnots[0].position.copy(pts.getPointAt(0)); ropeKnots[1].position.copy(pts.getPointAt(1)); };
  // the leafy branch the silhouette T-rex shakes: held at one end (the origin), hanging down local -y; a thin stick, twigs and
  // leaves all in the local xy plane (turned to the lens), black
  const branch = prop(new THREE.Group()); { const bm = toonMat('#17141c', { side: THREE.DoubleSide });
    const stick = (a, b, r) => { const m = mesh(new THREE.CylinderGeometry(r * 0.55, r, 1, 6), bm, { cast: false }); m.position.copy(a).lerp(b, 0.5); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); branch.add(m); };
    const lf = new THREE.Shape(); lf.moveTo(0, 0); lf.quadraticCurveTo(0.13, 0.17, 0, 0.42); lf.quadraticCurveTo(-0.13, 0.17, 0, 0); const leafG = new THREE.ShapeGeometry(lf, 6);
    const leaf = (p, a, s = 1) => { const m = mesh(leafG, bm, { cast: false }); m.position.copy(p); m.rotation.z = a; m.scale.setScalar(s); branch.add(m); };
    const P = (u) => V(0.12 * Math.sin(u * 2.2), 0.25 - 2.55 * u, 0);
    stick(P(0), P(1), 0.05);
    for (let i = 0; i < 6; i++) { const u = 0.2 + i * 0.14, s = i % 2 ? 1 : -1, a = P(u), b = a.clone().add(V(s * (0.45 + 0.15 * hash(i, 3)), -0.3 - 0.15 * hash(i, 4), 0)); stick(a, b, 0.022);
      for (let k = 0; k < 3; k++) leaf(a.clone().lerp(b, 0.45 + k * 0.28), s * (1.2 + 0.4 * k) + (hash(i + k, 5) - 0.5) * 0.5, 0.9 + 0.3 * hash(i, k + 6)); }
    for (let k = 0; k < 5; k++) leaf(P(0.3 + k * 0.16).add(V(0, -0.05, 0)), (k % 2 ? 1 : -1) * 0.6 + PI, 0.85);
    leaf(P(1), PI + 0.2, 1.1); }
  const ledge = prop(crag(2.4, '#17141c', 777, { sy: 0.6, th: 0 }));
  const bucket = prop(makeBucket());
  const apples = Array.from({ length: 5 }, (_, i) => prop(ball(0.055, i % 2 ? '#d8322a' : '#7ac83a', 0, 0, 0, 0.005)));
  const peanut = prop(new THREE.Group()); { const a = ball(0.03, '#d8b078', 0, 0, 0, 0.004); a.scale.set(1, 1, 1.7); peanut.add(a); }
  const apple = prop(ball(0.06, '#d8322a', 0, 0, 0, 0.006));
  const statA = prop(makeStatuette()), statB = prop(makeStatuette());
  const popA = prop(makePopcorn()), popB = prop(makePopcorn());
  const bowtie = goose.tie;
  const lettuce = [prop(ball(0.07, '#8ad04a', 0, 0, 0, 0.005)), prop(ball(0.07, '#8ad04a', 0, 0, 0, 0.005))];

  // ---------------------------------------------------------------- dynamic screens (default frames; the shots draw their own)
  crt2D.draw('list', (c, W, H) => { c.fillStyle = '#0a1a2a'; c.fillRect(0, 0, W, H); c.font = `700 12px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'top';
    ['EDL  REEL 4', '01 TORTUGAS  A', '02 GANSO     B', '03 DELFÍN    C', '04 BALLENA   D', '05 PERRO 1/2 E', '06 ???       F'].forEach((s, i) => { c.fillStyle = i ? '#7affa0' : '#ffd43b'; c.fillText(s, 10, 12 + i * 24); }); scan(c, W, H); });
  tvD.draw('tv', skyTVDraw(0));
  // the location tag (mic!): a DOM label at the bottom left, under the subtitle band
  let tagEl = null; // created on the first frame (the overlay is rebuilt after build())
  const tagOf = () => { if (tagEl && tagEl.isConnected) return tagEl; const ov = document.getElementById('ov') || document.body; tagEl = document.createElement('div'); tagEl.id = 'rgtag'; tagEl.innerHTML = 'Marine World · <em>California</em>'; ov.appendChild(tagEl); return tagEl; };

  // ---------------------------------------------------------------- shared helpers for the shots
  const OP = (o, set, x, y, z, yaw = 0, s = 1) => { showA(o); o.root.position.copy(W3(set, x, y, z)); o.root.rotation.set(0, yaw, 0); o.root.scale.setScalar(s); return o; };
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const seated = (ch, t, set, x, z, top, o = {}) => guy(ch, t, set, x, z, { y: seatY(ch, top), sit: 1, ...o });
  // the boom held in both hands: the grip in front of the chest, the pole aimed at a world target; o.drop tips it down
  const holdBoom = (ch, target, o = {}) => { const b = o.boom || boom; b.visible = true; const grip = front(ch, o.f ?? 0.32, o.r ?? -0.12, o.dy ?? -0.66);
    b.position.copy(grip); b.lookAt(target); b.updateMatrixWorld(true);
    reach(ch, -1, grip, { pole: [-0.7, -1, -0.2] }); reach(ch, 1, b.localToWorld(V(0, 0, o.reachF ?? 0.42)), { pole: [0.7, -1, -0.2] }); return b; };
  // the tortoise pair in love: B below, A on B's back (pitched up), the palm frond and hearts do the rest
  const lovers = (t, set, x, z, yaw, o = {}) => { const fx = Math.sin(yaw), fz = Math.cos(yaw), rock = 0.03 * Math.sin(t * (o.hz ?? 5));
    OP(tortB, set, x, 0, z, yaw); tortB.pose(t, { ext: 1, neckUp: 0.12, headYaw: 0.25 * Math.sin(t * 0.7), look: [0.4, 0.1], close: 0.4, mouth: 0.25 + 0.2 * Math.sin(t * 7), ...(o.B || {}) });
    OP(tortA, set, x - fx * 0.78, 0.34 + rock, z - fz * 0.78, yaw); tortA.pose(t, { pitch: -0.4 + rock, ext: 1, neckUp: 0.35, headPitch: 0.25, close: 0.85, blush: 1, mouth: 0.15, ...(o.A || {}) });
    return tortB.pt(0, 0.85, -0.55); };
  const hearts = (c, P0, t0, n = 5, s = 0.28) => { for (let i = 0; i < n; i++) { const a = ((c.t - t0) * 0.6 + i / n) % 1; if (c.t < t0) continue; spr('heart', P0.clone().add(V(0.6 * Math.sin(i * 2.1 + c.t), a * 1.6, 0.4 * Math.cos(i * 1.3))), s * Math.sin(PI * a) * (0.8 + 0.4 * hash(i, 2)), { rot: 0.3 * Math.sin(c.t * 3 + i) }); } };
  // the pen's sun for the timelapse (k 0 morning .. 1 dusk)
  const penSun = (k) => { const L = ctx.lights.sun, az = lerp(70, -95, k), el = lerp(58, 6, k) + 18 * Math.sin(PI * k) * 0;
    L.userData.dir = V(...RIG.dir(az, el)).normalize(); L.color.set(new THREE.Color('#fff1d8').lerp(new THREE.Color('#ff9a4a'), sstep(0.5, 1, k))); L.intensity = lerp(2.6, 2.1, k); L.userData.base = L.intensity;
    ctx.lights.hemi.intensity = lerp(0.78, 0.5, k);
    const C = (a, b) => new THREE.Color(a).lerp(new THREE.Color(b), sstep(0.45, 1, k)).getStyle(); sky.setColors(C(PEN_SKY.top, '#3a4a8a'), C(PEN_SKY.mid, '#f0a070'), C(PEN_SKY.hor, '#ffd090'));
    discs.sun.visible = false; };
  // studio: console faders (k 0 down .. 1 up per channel list), tape reels turning, VU needles
  const fadersUp = (list, k) => { for (const i of list) faders[i].position.z = faders[i].userData.z0 - 0.22 * k; };
  const studioLife = (t, o = {}) => { const sp = o.reel ?? 0; decks.forEach((d, i) => d.userData.reels.forEach((r, j) => (r.rotation.z = -t * sp * (j ? 1.3 : 1) - i))); };

  // ================================================================ shots
  // kf(t, [[t0, v0], [t1, v1], ...]): eased keys for the creatures' numbers
  const kf = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, va] = ks[i - 1], [b, vb] = ks[i]; return lerp(va, vb, smooth((t - a) / (b - a))); } return ks[ks.length - 1][1]; };
  const chew = (t, hz = 7) => 0.25 + 0.25 * Math.sin(t * hz);
  const dogAt = (set, x, z, yaw, s = 0.62, y = 0) => { buster.root.visible = true; buster.root.position.copy(W3(set, x, y, z)); buster.root.rotation.set(0, yaw, 0); buster.root.scale.setScalar(s); return buster; };
  const crtRaptor = (t, o) => crtD.draw('r' + (o.mode || 'w') + Math.round(t * 30), monRaptorDraw(t, o));
  // the rope in Buster's mouth: through the mouth, across the head, the ends lagging behind the shake
  const ropeIn = (t, yawNow, yawLag, o = {}) => { const m = buster.mouthPos(), q = new THREE.Quaternion(); buster.head.getWorldQuaternion(q);
    const side = V(1, 0, 0).applyQuaternion(q).setY(0).normalize(), back = V(0, 0, -1).applyQuaternion(q).setY(0).normalize(), lag = (yawLag - yawNow) * 0.9;
    const L = o.len ?? 0.36, pts = [];
    for (const s of [-1, 1]) { const e = m.clone().addScaledVector(side, s * L).addScaledVector(back, Math.abs(lag) * 0.4 * s * Math.sign(lag) - 0.05).add(V(0, -0.12 - 0.06 * Math.sin(t * 9 + s), 0)); pts.push(e); }
    rope(new THREE.CatmullRomCurve3([pts[0], m.clone().addScaledVector(side, -0.07), m, m.clone().addScaledVector(side, 0.07), pts[1]])); };
  const holdHandMic = (ch, target, side = 1, o = {}) => { handMic.visible = true; const g = front(ch, o.f ?? 0.42, (side < 0 ? 1 : -1) * (o.r ?? 0.22), o.dy ?? -0.5); handMic.position.copy(g); handMic.lookAt(target); reach(ch, side, g, { pole: [side * 0.6, -1, -0.3] }); };

  const shots = {
    // 0.23 «¿Los velociraptores de Jurassic Park?»: a toon raptor in the ferns at night opens its jaws at the lens, the pupil a slit;
    // at «Park» it lunges and roars (the title card at the top)
    hook: { set: 'jungleN', hand: 'calm', dof: false,
      // the first frame is already the hook: close, low, jaws half open, a cold moon rim on the raptor
      cam: S.cams('jungle', [{ pos: [0.3, 0.82, 4.15], to: [0.18, 0.9, 3.7], look: [0.02, 1.58, 1.05], lookTo: [0, 1.66, 1.1], fov: 44, fovTo: 43, ease: 'linear' }]),
      act(c) { const t = c.t, op = lerp(0.6, 1, sstep(0.05, 0.3, t)), lu = sstep(1.05, 1.35, t), ro = sstep(1.55, 1.72, t);
        OP(raptor, 'jungle', 0, 0, 0.45 * lu, 0);
        raptor.pose(t, { jaw: Math.max(op * (0.42 + 0.12 * Math.sin(t * 11)), ro * 0.95), neck: 0.25 - 0.12 * lu, head: 0.12 - 0.12 * ro + 0.05 * Math.sin(t * 3), headRoll: 0.22 * Math.sin(t * 1.4) * (1 - ro),
          headYaw: 0.15 * Math.sin(t * 0.9) * (1 - lu), pupil: 0.3 + 0.7 * op, crouch: 0.35 - 0.3 * lu, arms: 0.3 + 0.5 * lu, sway: 0.1, tailUp: 0.1 * lu });
        if (t > 1.67) c.shake = 0.035 * Math.exp(-(t - 1.67) * 4);
        for (let i = 0; i < 16; i++) spr('glow', at('jungle', -3 + 6 * hash(i, 1) + 0.3 * Math.sin(t * 1.3 + i), 0.4 + 2.4 * hash(i, 2) + 0.2 * Math.sin(t * 2 + i), -3.5 + 5 * hash(i, 3)), 0.12, { add: true, col: '#d8ff7a', op: 0.5 + 0.5 * Math.sin(t * 5 + i * 2) });
         } },

    // 2.51 «¡Son dos tortugas...»: hard cut to full sun: two giant tortoises; the camera comes down; one munches lettuce,
    // the other gazes at her, brows up, and blushes
    hookb: { set: 'pen', hand: 'calm', dof: 'auto',
      cam: S.cams('pen', [{ pos: [0.8, 2.3, 4.6], to: [0.45, 0.7, 3.45], look: [-0.35, 0.45, -0.25], lookTo: [-0.4, 0.33, -0.25], fov: 46, ease: 'out' }]),
      act(c) { const t = c.t, cr = sstep(2.6, 4.1, t);
        OP(tortB, 'pen', 0.45, 0, 0, -0.45); tortB.pose(t, { ext: 1, neckUp: -0.1, headPitch: 0.2, mouth: chew(t, 9), close: 0.35, look: [0.3, -0.3], headYaw: 0.12 * Math.sin(t * 2) });
        spr('leaf', tortB.head.localToWorld(V(0.02, -0.09, 0.27)), 0.16, { rot: 0.5 + 0.3 * Math.sin(t * 9) });
        OP(tortA, 'pen', -1.25 + 0.3 * cr, 0, -0.75 + 0.12 * cr, 0.95);
        tortA.pose(t, { walk: pulse(t, 2.6, 4.1) * 0.8, ext: 1, neckUp: 0.25 + 0.1 * Math.sin(t * 3), neckYaw: -0.15, headYaw: 0.1 * Math.sin(t * 1.7), look: [0.6, 0], brow: 0.6 + 0.4 * Math.sin(t * 12), blush: sstep(3.0, 3.7, t), close: 0.0, mouth: 0.08 });
        hearts(c, tortA.headW().add(V(0, 0.25, 0)), 3.55, 3, 0.2); } },

    // 4.19 «...apareándose!»: wide: one on top of the other; a palm frond swings in and covers the join, little hearts rise
    hook2: { set: 'pen', hand: 'calm', dof: false,
      cam: S.cams('pen', [{ pos: [3.0, 1.55, 4.9], to: [2.6, 1.42, 4.35], look: [-0.15, 0.45, -0.25], lookTo: [-0.2, 0.4, -0.25], fov: 44, ease: 'linear' }]),
      act(c) { const t = c.t, J = lovers(t, 'pen', 0, 0, 0.55, { B: { mouth: chew(t, 8), close: 0.55, look: [0.6, 0.2] }, A: { close: 0.92 } });
        const camP = W3('pen', 2.8, 1.5, 4.6), P0 = J.clone().lerp(camP, 0.3), sw = sstep(4.2, 4.55, t), s = 0.48;
        penFrond.visible = true; penFrond.scale.setScalar(s); penFrond.position.set(0, 0, 0); penFrond.lookAt(camP.clone().sub(P0)); penFrond.rotateZ(-0.62);
        const base = P0.clone().sub(V(1.7 * s, 0, 0).applyQuaternion(penFrond.quaternion));
        penFrond.position.copy(base); penFrond.lookAt(camP); penFrond.rotateZ(lerp(1.2, -0.62, sw) + 0.08 * Math.sin((t - 4.5) * 9) * Math.exp(-Math.max(0, t - 4.5) * 3) + 0.02 * Math.sin(t * 2));
        hearts(c, J.clone().add(V(0, 0.5, 0)), 4.3, 6, 0.3); } },

    // 5.67 «Las grabaste tú, micrófono en mano...»: whip, handheld behind you, kneeling by the pen with the boom (the furry mic);
    // the tortoises beyond, in focus; the tag «Marine World · California» bottom left
    mic: { set: 'pen', hand: 'operator', dof: 'auto',
      cam: S.cams('pen', [{ pos: [1.05, 1.28, 6.9], to: [0.85, 1.22, 6.3], look: [0.5, 0.78, 0], lookTo: [0.55, 0.76, 0], fov: 40, fovTo: 38, ease: 'linear' }]),
      act(c) { const t = c.t, J = lovers(t, 'pen', 0, 0, 0.25, { B: { mouth: chew(t, 8), close: 0.5, look: [0.4, 0.1] }, A: { close: 0.9 } });
        guy(gary, t, 'pen', 1.45, -0.35, { kneel: 1, face: [0.1, 1.4], expr: [[5.6, 'happy'], [7.3, 'smirk']], at: [[5.6, tortA.headW()], [7.45, 'cam']], mouth: 0, browLift: 10 * sstep(7.4, 7.6, t) });
        phones(gary, 'head');
        holdBoom(gary, W3('pen', 0.2 + 0.08 * Math.sin(t * 1.3), 1.72 + 0.05 * Math.sin(t * 2), 0.2 + sstep(6.8, 7.3, t) * 0.15));
        hearts(c, J.clone().add(V(0, 0.15, 0.2)), 5.7, 6, 0.3); } },

    // 8.22 «y en tortugas, eso tarda muchísimo»: locked wide, a timelapse: the sun crosses the sky, the coffee cups pile up, you
    // yawn, nod off, the boom drops at «muchísimo» and you jump awake; the tortoises barely move
    wait: { set: 'penT', hand: 'locked', dof: false,
      cam: S.cams('pen', [{ pos: [0.75, 0.95, 6.5], to: [0.72, 0.95, 6.35], look: [0.65, 1.05, 0], lookTo: [0.65, 1.05, 0], fov: 46, ease: 'linear' }]),
      act(c) { const t = c.t, k = sstep(8.3, 10.9, t);
        penSun(k);
        const J = lovers(t, 'pen', 0, 0, 0.25, { hz: 2.5, B: { mouth: chew(t, 3), close: lerp(0.5, 0.85, k), look: [0.4, 0.1] }, A: { close: 0.95 } });
        hearts(c, J.clone().add(V(0, 0.15, 0.2)), 8.0, 4, 0.3);
        place(stool, W3('pen', 1.5, 0, -0.35), -PI / 2);
        const drop = sstep(9.95, 10.2, t), nod = sstep(9.2, 9.9, t) * (1 - sstep(10.1, 10.25, t));
        guy(gary, t, 'pen', 1.5, -0.35, { y: seatY(gary, 0.47), sit: 1, face: [0.1, 1.4], expr: [[8.2, 'bored'], [8.5, 'tired'], [10.12, 'shock']], mouth: pulse(t, 8.5, 9.05, 0.15),
          headPitch: 0.35 * nod - 0.2 * pulse(t, 8.5, 9.05, 0.15), headRoll: 0.15 * nod, blink: nod > 0.5 ? 1 : undefined, react: [10.12, 'take'], jump: [10.15, { h: 0.15, dur: 0.3 }] });
        phones(gary, 'neck');
        const aim = W3('pen', 0.2, 1.72, 0.2).lerp(W3('pen', 0.5, 1.1, 0.4), nod * 0.5);
        if (drop <= 0) holdBoom(gary, aim);
        else { boom.visible = true; const g0 = front(gary, 0.32, -0.12, -0.66), g1 = W3('pen', 1.05, 0.05, -0.1); boom.position.copy(g0.lerp(g1, drop)); boom.lookAt(aim.clone().lerp(W3('pen', -1.3, 0.05, 0.9), drop)); }
        // the coffee cups pile up in a tower on a crate beside you
        place(crate, W3('pen', 1.1, 0, 0.6), 0.3);
        cups.forEach((cp, i) => { const t0 = 8.45 + i * 0.27, p = popK(t, t0, 0.16); if (p <= 0) return; place(cp, W3('pen', 1.1 + 0.02 * Math.sin(i * 2), 0.42 + i * 0.125, 0.6), i, { s: p }); });
        if (t > 9.95 && t < 10.5) for (let i = 0; i < 6; i++) spr('dust', W3('pen', -0.2 + i * 0.25, 0.1 + (t - 9.95) * 0.6, 0.6 + i * 0.05), 0.35 * (1 - (t - 9.95) * 2), { op: 0.6 }); } },

    // 11.03 «Buscas la voz de unos animales»: the studio, a lateral move from the monitor (the wireframe raptor, mute) to you,
    // reading tape boxes with animals' names and throwing them over your shoulder
    name: { set: 'studio', hand: 'calm', dof: 'auto',
      // starts close on the cart CRT (the mute wireframe raptor) and trucks left and back to you, the CRT kept at the right
      cam: S.cams('studio', [{ t1: 11.42, pos: [3.18, 1.42, -1.5], to: [3.12, 1.43, -1.4], look: [3.48, 1.27, -2.49], lookTo: [3.46, 1.27, -2.49], fov: 42, ease: 'linear' },
        { pos: [3.12, 1.43, -1.4], to: [2.55, 1.75, 0.35], look: [3.46, 1.27, -2.49], lookTo: [3.08, 1.25, -3.0], fov: 42, fovTo: 52, ease: 'out' }]),
      act(c) { const t = c.t; st.userData.chair.position.set(0, 0, 0.25);
        studioLife(t, { reel: 0 });
        // you, in front of the tape shelf (animal names on the spines): read a box, shake your head, throw it; turn, grab another...
        const turn = kf(t, [[11.0, 0], [11.47, 0], [11.55, 1], [11.7, 1], [11.8, 0]]);
        guy(gary, t, 'studio', 2.84, -2.95, { yaw: lerp(-0.18 + 0.12 * Math.sin(t * 1.7), PI - 0.45, turn), expr: [[11.0, 'bored'], [11.38, 'angry'], [11.8, 'neutral'], [12.0, 'angry'], [12.25, 'bored']],
          at: turn > 0.5 ? W3('studio', 3.1, 1.5, -3.6) : front(gary, 0.5, -0.1, -0.35), headPitch: turn > 0.5 ? 0 : 0.22, mouth: 0,
          react: [[11.4, 'shake'], [12.02, 'shake']] });
        phones(gary, 'neck');
        const hold = t < 11.45 || (t > 11.75 && t < 12.1);
        if (hold) { handBox.visible = true; holdIn(gary, handBox, -1, { f: 0.42, r: 0.12, dy: -0.4, toFace: true, yaw: PI / 2, rx: 0.3 }); }
        else if (t < 11.75) reach(gary, -1, W3('studio', 3.05, 1.5, -3.45), { pole: [-0.6, -1, 0] });
        else reach(gary, -1, headW(gary).add(V(-0.45, 0.25, 0)), { toFace: true, pole: [-1, 0, 0] });
        // the rejected boxes fly over your shoulder and clatter on the floor
        flyBoxes.forEach((b, i) => { const t0 = [11.45, 12.1, 99][i], a = t - t0; if (a < 0) return; const p0 = W3('studio', 2.67, 1.35, -3.15), u = Math.min(a, 0.62);
          b.visible = true; b.position.copy(p0).add(V(-1.1 * u - 0.5 * i * u, 2.9 * u - 4.9 * u * u, -0.25 * u)); if (b.position.y < 0.05) b.position.y = 0.05; b.rotation.set(a < 0.62 ? a * 9 : 5.6, a * 4, a < 0.62 ? a * 6 : PI / 2); }); } },

    // 12.47 «que nadie ha oído jamás»: close on the monitor: the raptor opens its jaws: silence, an error at «jamás»; then the
    // reverse: you, one eyebrow up
    job2: { set: 'studio', hand: 'calm', dof: 'auto',
      cam: S.cams('studio', [{ t1: 13.95, pos: [0.86, 1.6, -0.45], to: [0.82, 1.6, -0.7], look: [0.72, 1.6, -1.82], lookTo: [0.72, 1.6, -1.82], fov: 42, fovTo: 40, ease: 'linear' },
        { cut: true, pos: [0.18, 1.45, -1.55], to: [0.16, 1.45, -1.45], look: [0.0, 1.28, 0.4], lookTo: [0.0, 1.28, 0.4], fov: 50, ease: 'linear' }]),
      act(c) { const t = c.t; st.userData.chair.position.set(0, 0, 0.45);
        
        studioLife(t, { reel: 0 });
        guy(gary, t, 'studio', 0, 0.45, { y: seatY(gary, 0.5), sit: 1, yaw: PI, expr: [[12.4, 'neutral'], [14.0, 'smirk']], at: [[12.4, W3('studio', 0.72, 1.6, -1.82)], [14.1, 'cam']], browLift: 10 * kf(t, [[13.9, 0], [14.05, 1]]), headRoll: [[13.9, 0], [14.1, 0.12]], mouth: 0 });
        phones(gary, 'neck'); } },

    // 14.47 «Así que a las tortugas les sumas»: top-down on the console: the tortoise waveform on its little screen, the masters up
    mix: { set: 'studio', hand: 'calm', dof: 'auto',
      cam: S.cams('studio', [{ pos: [0.55, 1.78, -0.12], to: [0.36, 1.7, -0.3], look: [0.0, 0.95, -1.3], lookTo: [-0.02, 0.93, -1.3], fov: 44, fovTo: 41, ease: 'linear' }]),
      act(c) { const t = c.t; st.userData.chair.position.set(0, 0, 0.25);
        const up = sstep(15.85, 16.15, t); fadersUp([10, 11, 12, 13], up); fadersUp([0, 1, 2], sstep(15.2, 15.5, t) * 0.6);
        studioLife(t, { reel: 4 * up });
        guy(gary, t, 'studio', 0, 0.25, { y: seatY(gary, 0.5), sit: 1, yaw: PI, expr: 'happy', mouth: 0 });
        phones(gary, 'head');
        const fd = (i) => st.localToWorld(V(-1.66 + i * 0.1445, 0.92, -0.92 - 0.22 * up));
        reach(gary, 1, fd(10).add(V(0.05, 0.02, 0)), { pole: [0.6, -1, -0.2] }); reach(gary, -1, fd(13).add(V(-0.05, 0.02, 0)), { pole: [-0.6, -1, -0.2] });
        } },

    // 16.19 «un ganso, al que haces enfadar...»: the farm, handheld: you hold the boom out over a goose; at «enfadar» you poke it,
    // it puffs up, spreads its wings and hisses at the lens, beak wide open, while you jump in shock behind it; then you run
    // and it charges the lens (match cut to the monitor)
    goose: { set: 'farm', hand: 'operator', dof: 'auto', cap: 0.86,
      cam: S.cams('farm', [{ t1: 17.3, pos: [1.2, 0.6, 4.75], to: [1.12, 0.62, 4.62], look: [0.05, 1.05, 1.0], lookTo: [0.02, 1.02, 1.04], fov: 50, ease: 'linear' },
        { t1: 17.62, pos: [1.12, 0.62, 4.62], to: [1.32, 0.8, 5.35], look: [0.02, 1.02, 1.04], lookTo: [0.2, 0.92, 1.5], fov: 50, fovTo: 56, ease: 'out' },
        { pos: [1.32, 0.8, 5.35], to: [0.95, 0.88, 5.55], look: [0.2, 0.92, 1.5], lookTo: [0.5, 0.72, 4.2], fov: 56, fovTo: 52, ease: 'io' }]),
      act(c) { const t = c.t, an = sstep(17.3, 17.45, t), ch = t >= 17.6;
        // the goose, pecking in front of you; «enfadar»: the poke, the puff, the hiss at the lens; then the charge
        const gp = walkPath(t, [[17.6, 0.65, 2.85], [18.07, 0.55, 4.3]], { run: true });
        const gx = ch ? gp.x : 0.65, gz = ch ? gp.z : 2.85;
        const gy = t < 17.3 ? 0.55 + 0.12 * Math.sin(t * 1.3) : lerp(0.55 + 0.12 * Math.sin(17.3 * 1.3), 0.15, sstep(17.3, 17.42, t));
        OP(goose, 'farm', gx, 0, gz, gy);
        const peck = t < 17.0 ? Math.max(0, Math.sin(t * 7)) ** 3 : 0;
        goose.pose(t, { walk: t < 17.3 ? 0.15 : 0, run: ch ? 1 : 0, puff: 0.6 * an, hiss: 0.7 * an, wings: an * 0.9, flap: an * 0.6, beak: Math.max(0.15 * pulse(t, 16.45, 16.7), an * (0.8 + 0.15 * Math.sin(t * 30))), angry: an,
          headYaw: t < 17.3 ? 0.35 * Math.sin(t * 2.2) : 0.08 * Math.sin(t * 18) * an, headPitch: -0.1 * an, look: t < 17.3 ? [0.3 * Math.sin(t * 1.4), 0.1 - 0.6 * peck] : [0, 0] });
        if (an > 0.5) for (let i = 0; i < 3; i++) spr('spark', goose.beakW().add(V(0.15 * Math.sin(t * 20 + i * 2), 0.12 * Math.cos(t * 17 + i), 0.1)), 0.12, { add: true, col: '#ffffff', op: 0.6 });
        if (t > 17.12 && t < 17.3) spr('star', goose.headW().add(V(0, 0.2, 0)), 0.16, { add: true, col: '#ffe14a' });
        // you: the boom out over the goose, a cheeky poke at «enfadar», a jump in shock at the hiss (facing the lens), then run
        if (t < 17.6) { const poke = pulse(t, 17.0, 17.25, 0.06);
          guy(gary, t, 'farm', -0.5, 0.9, { face: [gx, gz], lean: 0.12 + 0.12 * poke - 0.1 * an, expr: [[16.1, 'smirk'], [16.95, 'happy'], [17.33, 'shock']], at: t < 17.3 && t > 16.6 ? goose.headW() : 'cam', mouth: 0.6 * an,
            jump: [17.33, { h: 0.18, dur: 0.25 }], browLift: 10 * an });
          holdBoom(gary, goose.headW().add(V(-0.05, 0.6 - 0.62 * poke + 0.5 * an, -0.2 * an)), { boom: boom2 }); }
        else { const run = walkPath(t, [[17.6, -0.5, 0.9], [17.85, -1.3, -0.4], [18.07, -1.8, -2.2]], { run: true }); guy(gary, t, 'farm', null, null, { walk: run, expr: 'shock', mouth: 0.8, flail: 1, at: goose.headW() }); }
        phones(gary, 'neck');
        if (t > 17.75) c.shake = 0.012; } },

    // 18.07 «para el bufido»: match cut: the raptor on the monitor hisses with the same open mouth, the waveform on screen
    goose2: { set: 'studio', hand: 'calm', dof: 'auto',
      cam: S.cams('studio', [{ pos: [0.8, 1.68, -0.6], to: [0.84, 1.71, -0.95], look: [0.88, 1.72, -1.82], lookTo: [0.89, 1.73, -1.82], fov: 40, ease: 'out' }]),
      act(c) { const t = c.t; st.userData.chair.position.set(0, 0, 0.25);
        guy(gary, t, 'studio', 0, 0.25, { y: seatY(gary, 0.5), sit: 1, yaw: PI, expr: 'happy' }); phones(gary, 'head'); } },

    // 19.07 «Y un delfín, para el chillido»: a marine-park pool at water level: a dolphin pops up and chatters; you, kneeling
    // at the edge with the hydrophone in the water, press your headphones
    dolphin: { set: 'marine', hand: 'calm', dof: 'auto', cap: 0.86,
      cam: S.cams('marine', [{ pos: [0.55, -0.1, 0.0], to: [0.65, -0.08, 0.4], look: [1.15, 0.62, 5.2], lookTo: [1.17, 0.64, 5.2], fov: 52, ease: 'linear' }]),
      act(c) { const t = c.t, up = sstep(18.95, 19.3, t);
        // the dolphin pops up on the right and chatters at «chillido»; you, kneeling on the edge (left), with the hydrophone in the water
        const DX = 0.5, DZ = 3.95;
        dolphin.pose(t, { pos: W3('marine', DX, POOL.y - 1.4 + 1.25 * up + 0.05 * Math.sin(t * 3), DZ), yaw: 2.9 + 0.1 * Math.sin(t * 1.5), pitch: 0.95 * up, swim: 0.1, hz: 1.4, jaw: Math.max(0, Math.sin(t * 26)) * pulse(t, 19.95, 20.9, 0.05) * 0.9 + 0.25 * up, flip: 0.5, look: [0.5, 0.2], close: 0.1 });
        splash(c, W3('marine', DX, POOL.y, DZ), 18.95, { r: 0.8, h: 2.2, n: 18, s: 0.42, foam: 5, dur: 1.0 });
        if (up > 0.5) foamAt(c, W3('marine', DX, POOL.y, DZ), 0.55, 6, 0.4);
        if (t > 20.0 && t < 20.95) for (let i = 0; i < 3; i++) spr('wave', dolphin.beakW().add(V(0.1 + i * 0.15, 0.05, -0.1 * i)), 0.25 + 0.12 * ((t * 4 + i / 3) % 1), { op: 0.8, rot: -0.3 });
        const press = sstep(20.05, 20.25, t);
        guy(gary, t, 'marine', 1.95, 5.45, { kneel: 1, face: [DX + 0.4, DZ - 0.8], expr: [[19.0, 'neutral'], [19.3, 'happy'], [20.1, 'shock']], at: dolphin.beakW(), mouth: 0, lean: 0.15,
          react: [[19.3, 'nod'], [20.1, 'take']] });
        phones(gary, 'head');
        const hnd = front(gary, 0.45, -0.2, -0.75); reach(gary, 1, hnd, { pole: [0.6, -1, -0.2] });
        const hp = W3('marine', 1.65, POOL.y - 0.6, 4.7); lineBetween(cable, hnd, hp); place(hydro, hp, 0);
        if (press > 0) reach(gary, -1, headW(gary).add(V(-0.45, 0.0, 0.05).applyAxisAngle(V(0, 1, 0), gary.root.rotation.y)), { toFace: true, pole: [-1, 0, 0] });
        for (let i = 0; i < 4; i++) spr('bubble', hp.clone().add(V(0.1 * Math.sin(i * 2 + t), ((t * 0.8 + i * 0.25) % 1) * 0.55, 0)), 0.06, { op: 0.8 }); } },

    // 21.00 «¿Y el rugido del T-rex?»: whip to the jungle: a huge toon T-rex walks out between the trees in slow motion, low angle;
    // it opens its jaws... and nothing
    rex: { set: 'jungleD', hand: 'calm', dof: false,
      cam: S.cams('jungle', [{ pos: [0.4, 0.4, 1.0], to: [-0.1, 0.5, 0.2], look: [0.3, 3.4, -8], lookTo: [0.3, 4.3, -8], fov: 54, ease: 'linear' }]),
      act(c) { const t = c.t, u = (t - 21.0) / 1.67, jw = kf(t, [[21.1, 0.05], [21.6, 0.75], [22.4, 0.8]]);
        OP(rex, 'jungle', 0.3, 0, -16.5 + 2.7 * u, -0.04, 1.8);
        rex.pose({ t, walk: 0.55, speed: 2.2, jaw: jw, neck: -0.08 - 0.12 * sstep(21.1, 21.6, t), head: -0.25 * sstep(21.1, 21.7, t), headRoll: 0.05 * Math.sin(t * 1.2), tailUp: 0.05, sway: 0.12, arms: 0.2 });
        // each heavy step shakes the ground (the lens) and lifts dust
        const ph = (t * 2.2 * 0.55 * 2) % 1; if (ph < 0.12) c.shake = 0.01;
        for (let i = 0; i < 18; i++) { const k = (t * 0.12 + hash(i, 1)) % 1; spr('leaf', at('jungle', -4 + 8 * hash(i, 2) + 0.5 * Math.sin(t + i), 7 - 7 * k, -6 - 6 * hash(i, 3)), 0.22, { rot: t * 2 + i }); }
        for (let i = 0; i < 20; i++) spr('dust', at('jungle', -3 + 6 * hash(i, 4), 0.5 + 4 * hash(i, 5) + 0.1 * Math.sin(t + i), -2 - 8 * hash(i, 6)), 0.12, { add: true, op: 0.35, col: '#fff0c8' }); } },

    // 22.67 «Primero, su respiración»: a fast push in to the nostrils, which flare and puff out steam
    rex2: { set: 'jungleD', hand: 'calm', dof: 'auto',
      cam: S.cams('jungle', [{ t1: 23.15, pos: [-1.9, 5.3, 6.9], to: [-3.3, 5.17, 3.6], look: [-2.4, 4.9, -1.6], lookTo: [-2.42, 4.72, -1.6], fov: 48, ease: 'expo' },
        { pos: [-3.3, 5.17, 3.6], to: [-3.5, 5.15, 3.2], look: [-2.42, 4.72, -1.6], lookTo: [-2.45, 4.68, -1.6], fov: 48, fovTo: 46, ease: 'linear' }]),
      act(c) { const t = c.t, br = Math.max(0, Math.sin((t - 23.3) * 4.2));
        OP(rex, 'jungle', 0, 0, -6, -0.5, 1.5);
        rex.pose({ t, walk: 0, jaw: 0.05 + 0.04 * br, neck: 0.12, head: -0.05 - 0.04 * br, headYaw: 0.05 * Math.sin(t * 0.8), nostril: br, sway: 0.05 });
        // the breath: two jets of little toon clouds from the nostrils, out to each side and down, away from the eyes
        { const q = new THREE.Quaternion(); rex.head.getWorldQuaternion(q); const side = V(1, 0, 0).applyQuaternion(q), fw = V(0, 0, 1).applyQuaternion(q);
          for (const i of [0, 1]) { const n = rex.nostrilW(i), sg = i ? 1 : -1, d = side.clone().multiplyScalar(sg * 0.75).addScaledVector(fw, 0.45).add(V(0, -0.5, 0)).normalize();
            puff(c, n, d, 23.4, { len: 1.5, s: 0.33 }); puff(c, n, d, 24.0, { len: 1.4, s: 0.3 }); } }
        if (t > 23.3) c.shake = 0.004; } },

    // 24.39 «una ballena resoplando»: the open sea: you in a little boat with the boom; a whale surfaces beside you and its spout
    // soaks you
    whale: { set: 'sea', hand: 'calm', dof: false, cap: 0.86,
      cam: S.cams('sea', [{ pos: [-2.1, 1.55, 4.9], to: [-1.8, 1.5, 4.3], look: [3.0, 1.05, -4.0], lookTo: [3.0, 1.12, -4.0], fov: 50, ease: 'linear' }]),
      act(c) { const t = c.t, sur = sstep(24.15, 24.62, t), bob = waveH(0, 0, t, 0.7);
        boat.position.set(0, bob - 0.05, 0); boat.rotation.set(0.04 * Math.sin(t * 1.3), 0.6, 0.06 * Math.sin(t * 1.1));
        // the whale surfaces beyond the boat, heading your way; its spout (a tall column) leans on the wind... and soaks you
        whale.pose(t, { pos: W3('sea', 5.8 - 0.5 * sur, -2.6 + 2.15 * sur + 0.08 * Math.sin(t * 1.2), -7.4 + 0.6 * sur), yaw: -0.65, pitch: 0.05, swim: 0.05, hz: 0.4, close: 0.2, look: [-0.4, 0.2] });
        spout(c, whale.blowW(), 24.97, { s: 1.45, life: 1.0, lean: -0.3 });
        { const a = t - 24.97, B = whale.blowW(); if (a > 0 && a < 1.15) for (let i = 0; i < 16; i++) { const u = clamp01(a * 2.2 - i * 0.03); if (u <= 0) continue; const f = i / 15, y = 5.6 * Math.pow(u, 0.6) * (0.2 + 0.8 * f);
          spr('foam', B.clone().add(V(-0.32 * y + (hash(i, 7) - 0.5) * 0.7 * u * (1 + f), y, (hash(i, 8) - 0.5) * 0.5 * u)), 0.5 + 1.1 * u * (0.5 + f), { op: 1 - clamp01((a - 0.8) / 0.35), rot: i }); } }
        if (t > 24.5 && t < 25.6) foamAt(c, whale.blowW().setY(0.1), 3.0, 10, 1.0);
        const wet = sstep(25.2, 25.4, t);
        guy(gary, t, 'sea', 0, 0, { y: bob + seatY(gary, 0.42), sit: 1, yaw: 0.8, expr: [[24.3, 'neutral'], [24.6, 'shock'], [25.4, 'sad']], at: t < 25.35 ? whale.blowW().add(V(0, 1.5, 0)) : 'cam', mouth: 0.4 * sstep(24.6, 24.8, t),
          react: [[24.62, 'take']] });
        phones(gary, 'head');
        holdBoom(gary, whale.blowW().add(V(-1.0, 2.2, 0.6)));
        if (wet > 0) for (let i = 0; i < 26; i++) { const k = (t * 1.8 + hash(i, 1)) % 1; spr('drop', headW(gary).add(V((hash(i, 2) - 0.5) * 2.2, 1.6 - 2.6 * k, (hash(i, 3) - 0.5) * 2.2)), 0.12, { op: wet }); }
        if (wet > 0) for (let i = 0; i < 4; i++) spr('drop', headW(gary).add(V(-0.3 + 0.2 * i, -0.3 - ((t * 2 + i * 0.3) % 1) * 0.5, 0.3)), 0.08, {}); } },

    // 25.95 «Cuando sacude a su presa...»: the T-rex in silhouette, in profile against a huge setting sun, whips its head up
    // and down and the leafy branch hanging from its jaws swings from side to side
    dog: { set: 'jungleS', hand: 'calm', dof: false,
      cam: S.cams('jungle', [{ pos: [0.9, 2.4, 11.6], to: [0.85, 2.45, 10.8], look: [1.05, 3.0, -4.2], lookTo: [1.05, 3.05, -4.2], fov: 46, ease: 'linear' }]),
      act(c) { const t = c.t, on = sstep(26.0, 26.2, t), w = 9.5, sh = Math.sin((t - 26.05) * w) * on, shL = Math.sin((t - 26.05) * w - 1.2) * on;
        sunBig.visible = true; sunBig.position.copy(at('jungle', -1.5, 10.2, -45)); sunBig.rotation.set(0, 0, 0);
        OP(rexSil, 'jungle', 3.3, 1.05, -4.2, -PI / 2, 1.22); place(ledge, at('jungle', 2.7, -0.3, -4.4), 0.4);
        rexSil.pose({ t, neck: 0.1 + 0.1 * sh, head: -0.08 + 0.18 * sh, headRoll: 0.05 * sh, pitch: 0.03 * sh, jaw: 0.36, tailUp: 0.12, sway: 0.2, arms: 0.5 + 0.2 * sh });
        branch.visible = true; branch.position.copy(rexSil.head.localToWorld(V(0, -0.3, 1.2))); branch.rotation.set(0, 0, 0.3 + 0.85 * shL - 0.15 * (1 - on));
        for (let i = 0; i < 10; i++) { const a = t - 26.1 - i * 0.12; if (a < 0) continue; spr('leaf', branch.position.clone().add(V((hash(i, 1) - 0.5) * 2.4 + 0.5 * a, -0.6 - a * 2, (hash(i, 2) - 0.5))), 0.22, { rot: a * 5, col: '#1a1418' }); } } },

    // 27.43 «es tu perro, Buster, jugando con una cuerda...»: match cut on the same shake: Buster shakes a rope on the rug; you
    // kneel behind with a hand mic; the tape recorder beside him
    dog2: { set: 'living', hand: 'calm', dof: 'auto', cap: 0.86,
      cam: S.cams('living', [{ pos: [0.9, 0.52, 1.85], to: [0.8, 0.5, 1.6], look: [-0.1, 0.7, -0.9], lookTo: [-0.08, 0.68, -0.9], fov: 50, ease: 'linear' }]),
      act(c) { const t = c.t, sh = Math.sin(t * 13), shL = Math.sin(t * 13 - 0.7);
        lv.userData.bed.position.set(-1.6, 0, -1.6); recorder.position.set(0.8, 0, 0.55); recorder.rotation.y = 0.3;
        recorder.userData.reels.forEach((r, j) => (r.rotation.z = -t * 6 * (j ? 1.3 : 1))); recorder.userData.knob.rotation.z = 0.6;
        dogAt('living', 0.3 + 0.03 * sh, -0.35, 0.05 + 0.12 * sh);
        buster.update(t, { look: [0.65 * sh, -0.1], expr: 'determined', mouth: 0.35, ears: 0.3 * sh, wag: 1, tail: 1, collar: true, tilt: 0.1 * sh });
        ropeIn(t, 0.65 * sh, 0.65 * shL);
        guy(gary, t, 'living', -0.6, -1.0, { kneel: 1, face: [0.3, -0.1], expr: [[27.4, 'happy'], [28.6, 'smirk']], at: buster.headPos(), mouth: 0, react: [28.2, 'laugh'] });
        phones(gary, 'head'); holdHandMic(gary, buster.mouthPos(), 1, { f: 0.5, dy: -0.55 }); } },

    // 29.95 «a media velocidad»: low on the recorder: the selector goes to «½», the reels slow down; behind, Buster in slow motion
    dog3: { set: 'living', hand: 'calm', dof: 2.0, cap: 0.86,
      cam: S.cams('living', [{ pos: [1.4, 0.42, 1.16], to: [1.34, 0.4, 1.08], look: [1.01, 0.22, 0.6], lookTo: [1.0, 0.23, 0.6], fov: 47, fovTo: 45, ease: 'linear' }]),
      act(c) { const t = c.t, k = sstep(30.1, 30.35, t), sp = lerp(6, 2.6, k), ph = 29.95 * 6 + (t - 29.95) * sp;
        lv.userData.bed.position.set(-1.6, 0, -1.6); recorder.position.set(0.8, 0, 0.55); recorder.rotation.y = 0.3;
        recorder.userData.reels.forEach((r, j) => (r.rotation.z = -ph * (j ? 1.3 : 1))); recorder.userData.knob.rotation.z = lerp(0.6, -0.6, k);
        const ts = 29.95 + (t - 29.95) * 0.45, sh = Math.sin(ts * 13), shL = Math.sin(ts * 13 - 0.7);
        dogAt('living', 0.3 + 0.03 * sh, -0.35, 0.05 + 0.12 * sh);
        buster.update(ts, { look: [0.65 * sh, -0.1], expr: 'determined', mouth: 0.35, ears: -0.8 + 0.6 * sh, wag: 1, tail: 1, collar: true, tilt: 0.1 * sh });
        ropeIn(ts, 0.65 * sh, 0.65 * shL);
        if (k > 0 && k < 1) spr('spark', recorder.userData.knob.getWorldPosition(V()).add(V(0, 0.04, 0)), 0.08, { add: true, op: 0.7 }); } },

    // 31.46 «Pero el rugido... no te sale»: whip to the studio: on the monitor the T-rex opens its jaws and squeaks; then you
    // pull off your headphones and slump
    roar: { set: 'studio', hand: 'calm', dof: 'auto',
      cam: S.cams('studio', [{ t1: 32.45, pos: [0.8, 1.6, -0.6], to: [0.76, 1.6, -0.85], look: [0.72, 1.6, -1.82], lookTo: [0.72, 1.6, -1.82], fov: 42, ease: 'linear' },
        { cut: true, pos: [0.25, 1.6, -1.05], to: [0.2, 1.58, -0.95], look: [0.0, 1.12, 0.95], lookTo: [0.0, 1.02, 0.95], fov: 46, ease: 'linear' }]),
      act(c) { const t = c.t; st.userData.chair.position.set(0, 0, 0.95);
        const jw = kf(t, [[31.5, 0.06], [31.66, 0.6], [32.2, 0.6], [32.4, 0.2]]);
        
        const off = sstep(32.55, 32.85, t);
        guy(gary, t, 'studio', 0, 0.95, { y: seatY(gary, 0.5), sit: 1, yaw: PI, expr: [[31.4, 'neutral'], [32.5, 'sad']], at: [[31.4, W3('studio', 0.72, 1.6, -1.82)], [32.9, null]], headPitch: [[32.9, 0], [33.2, 0.1]], react: [33.0, 'slump'], mouth: 0 });
        phones(gary, off < 0.5 ? 'head' : 'neck');
        if (t > 32.45 && t < 32.95) for (const s of [-1, 1]) reach(gary, s, headW(gary).add(V(s * 0.46, 0.05 - 0.25 * off, 0).applyAxisAngle(V(0, 1, 0), gary.root.rotation.y)), { toFace: true, pole: [s, 0, 0] }); } },

    // 33.67 «Grabas elefantes adultos... y nada»: the zoo, a lateral move past you and the boom: three adult elephants yawn,
    // one scratches its bottom on a dead trunk; you shrug
    elephants: { set: 'zoo', hand: 'calm', dof: 'auto',
      cam: S.cams('zoo', [{ pos: [2.8, 3.75, 8.3], to: [2.3, 3.4, 7.4], look: [0.5, 0.9, -2.0], lookTo: [0.4, 0.95, -2.0], fov: 48, ease: 'linear' }]),
      act(c) { const t = c.t;
        zooLog.position.set(-4.6, 0, -6.6);
        OP(eA, 'zoo', -0.6, 0, -2.8, 0.35, 1.1); eA.pose(t, { mouth: pulse(t, 34.0, 35.0, 0.25), up: 0.35 * pulse(t, 34.0, 35.0, 0.25), close: lerp(0.3, 0.9, pulse(t, 34.0, 35.0, 0.2)), ears: 0.2, headPitch: -0.15 * pulse(t, 34.0, 35.0, 0.25), swing: 0.12 });
        OP(eB, 'zoo', 2.0, 0, -6.4, -0.3, 1.15); eB.pose(t, { mouth: pulse(t, 34.6, 35.6, 0.25), up: 0.3 * pulse(t, 34.6, 35.6, 0.25), close: lerp(0.4, 0.9, pulse(t, 34.6, 35.6, 0.2)), ears: 0.15, swing: 0.15 });
        OP(eC, 'zoo', -3.3, 0, -6.4 + 0.12 * Math.sin(t * 5), -PI / 2 - 0.15, 1.1); eC.pose(t, { roll: 0.06 * Math.sin(t * 5), close: 0.85, ears: 0.3, swing: 0.2, curl: 0.4, tail: 1.2, tailHz: 5, mouth: 0.25 });
        guy(gary, t, 'zoo', 1.6, 1.6, { face: [-0.3, -2.6], expr: [[33.6, 'bored'], [35.4, 'sad']], at: t < 35.4 ? eA.headW() : 'cam', pose: [[33.6, 'idle'], [35.45, 'shrug', { dur: 0.3 }]], mouth: 0, headRoll: [[35.4, 0], [35.7, 0.15]] });
        phones(gary, 'neck');
        if (t < 35.45) holdBoom(gary, eA.headW().add(V(1.2, 0.9, 1.4))); else { boom.visible = true; const g = front(gary, 0.35, -0.2, -0.75); boom.position.copy(g); boom.lookAt(g.clone().add(V(-1.5, -0.95, -2.5))); reach(gary, -1, g, { pole: [-0.6, -1, -0.2] }); }
        if (t > 34.2) for (let i = 0; i < 3; i++) spr('zz', eA.headW().add(V(0.6 + 0.2 * i, 0.9 + ((t * 0.5 + i * 0.33) % 1) * 0.8, 0)), 0.28, { op: 0.8 }); } },

    // 36.41 «Hasta que una cría suelta un grito...»: a baby peeks out from behind its mother, trots out, raises its trunk and
    // screams: a fast push in, the impact, your headphones fly off
    baby: { set: 'zoo', hand: 'calm', dof: 'auto', cap: 0.86,
      cam: S.cams('zoo', [{ t1: 37.45, pos: [1.9, 1.15, 3.4], to: [1.7, 1.1, 2.9], look: [0.0, 1.35, -3.1], lookTo: [0.4, 1.3, -2.8], fov: 46, ease: 'linear' },
        { pos: [1.7, 1.1, 2.9], to: [1.15, 0.85, -0.5], look: [0.4, 1.3, -2.8], lookTo: [0.75, 1.22, -2.6], fov: 46, fovTo: 42, ease: 'expo' }]),
      act(c) { const t = c.t, out = sstep(36.45, 36.85, t), scr = sstep(37.5, 37.62, t) * (1 - sstep(38.1, 38.3, t));
        OP(eA, 'zoo', -0.6, 0, -4.4, PI / 2 + 0.25, 1.1); eA.pose(t, { close: 0.5, ears: 0.15 + 0.6 * scr, spread: 0.4 * scr, swing: 0.1, headYaw: 0.3 * sstep(36.6, 37.0, t), look: [0.6, 0] });
        const bx = lerp(-0.7, 0.75, out), bz = lerp(-4.6, -2.75, out);
        OP(baby, 'zoo', bx, 0, bz, lerp(0.6, 0.25, out), 0.48);
        baby.pose(t, { walk: pulse(t, 36.45, 36.9, 0.1), sp: 9, headPitch: lerp(0.1, -0.35, scr) + 0.1 * Math.sin(t * 6) * (1 - out), headYaw: (1 - out) * 0.5, up: Math.max(0.2, scr), curl: 0.1, ears: 0.6 * (1 - scr) + scr * 0.3, spread: scr, earHz: 9, mouth: 0.15 + scr, close: scr > 0.3 ? 0.85 : 0.0, look: [0.4, 0.2], tail: 1.5, tailHz: 9 });
        if (scr > 0.2) { c.shake = 0.03 * scr; const H = baby.tipW(); for (let i = 0; i < 3; i++) spr('wave', H.clone().add(V(0.15 * i, 0.1 * i, 0)), 0.4 + 0.5 * ((t * 3 + i / 3) % 1), { op: 0.9, rot: PI / 2 + 0.3 }); spr('impact', H.clone().add(V(0.05, 0.42, 0.1)), 0.75 + 0.12 * Math.sin(t * 30), { op: 0.85 }); }
        if (t > 37.6 && t < 37.7) c.flash = 0.1;
        // your headphones fly across the frame
        const a = t - 37.66; if (a > 0 && a < 0.7) place(phonesFly, W3('zoo', 2.6 - 4.2 * a, 1.6 + 1.4 * a - 3 * a * a, -0.9 + 0.6 * a), a * 12, { s: 0.55, rx: a * 8 }); } },

    // 38.27 «y sus cuidadores se quedan de piedra»: two keepers in uniform, open-mouthed; at «piedra» one drops the fruit bucket
    keepers: { set: 'zoo', hand: 'calm', dof: 'auto',
      cam: S.cams('zoo', [{ pos: [2.0, 1.6, 0.0], to: [1.9, 1.56, 0.4], look: [1.88, 1.35, 3.6], lookTo: [1.88, 1.32, 3.6], fov: 48, ease: 'linear' }]),
      act(c) { const t = c.t, dr = t - 39.55;
        guy(keepM, t, 'zoo', 1.5, 3.6, { face: [1.0, -2.5], expr: [[38.2, 'shock']], mouth: 0.75 + 0.05 * Math.sin(t * 3), at: W3('zoo', 0.7, 1.0, -2.5), headPitch: -0.05, lean: -0.05 + 0.02 * Math.sin(t * 7) });
        guy(keepF, t, 'zoo', 2.3, 3.45, { face: [1.0, -2.5], expr: [[38.2, 'shock']], mouth: 0.6, at: W3('zoo', 0.7, 1.0, -2.5), react: [38.4, 'flinch'] });
        handsToFace(keepF, sstep(38.5, 38.8, t));
        if (dr < 0) { bucket.visible = true; holdIn(keepM, bucket, 1, { f: 0.35, r: 0.32, dy: -0.95 }); }
        else { const p0 = front(keepM, 0.35, -0.32, -0.95), u = Math.min(dr, 0.28); bucket.visible = true; bucket.position.copy(p0).add(V(0, -4.9 * u * u, 0)); if (bucket.position.y < 0) bucket.position.y = 0; bucket.rotation.set(sstep(0.2, 0.45, dr) * 1.4, 0, 0.3 * sstep(0.2, 0.45, dr)); bucket.scale.setScalar(1);
          apples.forEach((ap, i) => { const a = Math.max(0, dr - 0.28); ap.visible = true; ap.position.copy(W3('zoo', 1.55, 0.055, 3.25)).add(V((hash(i, 1) - 0.5) * 2.2 * Math.min(a, 0.8), 0.25 * Math.abs(Math.sin(a * 9 + i)) * Math.exp(-a * 4), -0.9 * Math.min(a, 0.8) * (0.5 + hash(i, 2)))); }); } } },

    // 40.39 «¡Nunca le habíamos oído eso!»: low angle, close on the keeper pointing at the baby, which flaps its ears behind
    keepers2: { set: 'zoo', hand: 'calm', dof: 'auto',
      cam: S.cams('zoo', [{ pos: [2.95, 1.05, 5.3], to: [2.85, 1.02, 5.05], look: [1.85, 1.5, 3.2], lookTo: [1.8, 1.47, 3.2], fov: 48, ease: 'linear' }]),
      act(c) { const t = c.t;
        guy(keepF, t, 'zoo', 1.9, 3.3, { face: [3.4, 6.0], expr: [[40.3, 'shock'], [41.4, 'happy']], mouth: 'voice', at: 'cam', browLift: 10, react: [40.45, 'point'] });
        reach(keepF, -1, front(keepF, 0.38, 0.46, 0.04 + 0.04 * Math.sin(t * 9) * sstep(40.4, 40.6, t)), { pole: [-0.6, -0.3, -1] });
        } },

    // 42.23 «Intentáis que lo repita...»: from the side, a little in front of the baby (its face and trunk in 3/4): you kneel and
    // hold out a peanut to its trunk, a keeper offers an apple, the other claps; the baby sniffs, flaps its ears... and nothing
    again: { set: 'zoo', hand: 'calm', dof: 'auto', cap: 0.86,
      cam: S.cams('zoo', [{ pos: [-0.6, 1.3, 5.7], to: [-0.5, 1.25, 5.35], look: [-0.38, 0.98, -0.6], lookTo: [-0.34, 0.96, -0.6], fov: 46, fovTo: 44, ease: 'linear' }]),
      act(c) { const t = c.t;
        OP(baby, 'zoo', 0.65, 0, -0.65, -0.97 + 0.06 * Math.sin(t * 1.1), 0.48);
        baby.pose(t, { ears: 0.35, earHz: 4, swing: 0.3, up: 0.55 + 0.15 * Math.sin(t * 2.3), curl: 0.2, headPitch: 0.02, headYaw: 0.18 * Math.sin(t * 1.3), look: [0.6 * Math.sin(t * 1.7), 0.1], close: 0.15, mouth: 0, tail: 0.8 });
        const bh = baby.headW(), tip = baby.tipW(), fb = () => [bh.x - O.zoo.x, bh.z - O.zoo.z];
        // the peanut and the apple stick out of the glove, towards the trunk, so they read
        const offer = (ch, p, o) => { const q = holdIn(ch, p, o.side || -1, o); p.position.add(tip.clone().sub(q).setY(0).normalize().multiplyScalar(o.out)); };
        guy(gary, t, 'zoo', -0.5, -0.2, { kneel: 1, face: fb(), expr: 'happy', mouth: 'babble', lean: 0.18, at: tip }); phones(gary, 'neck');
        offer(gary, peanut, { f: 0.66, r: 0.02, dy: -0.36, s: 2.6, rx: 0.4, out: 0.11 });
        guy(keepM, t, 'zoo', 0.5, -1.85, { face: fb(), expr: 'happy', mouth: 0.3, lean: 0.25, at: tip });
        offer(keepM, apple, { side: 1, f: 0.3, r: 0.56, dy: -0.02 + 0.05 * Math.sin(t * 5), s: 2.3, out: 0, toFace: true });
        guy(keepF, t, 'zoo', -1.45, -0.75, { face: fb(), expr: 'happy', mouth: 0.45, at: bh }); clap(keepF, t, 1, { dy: -0.42 }); } },

    // 43.63 «y no lo repite jamás»: high wide: the baby turns away and trots back to its mother wagging its tail; you lower the boom
    never: { set: 'zoo', hand: 'calm', dof: false, cap: 0.86,
      cam: S.cams('zoo', [{ pos: [1.6, 5.2, 7.2], to: [1.4, 4.95, 6.7], look: [-0.7, 0.4, -1.4], lookTo: [-0.75, 0.4, -1.5], fov: 46, ease: 'linear' }]),
      act(c) { const t = c.t, tr = sstep(43.75, 44.1, t), w = sstep(44.0, 45.2, t);
        OP(eA, 'zoo', -2.4, 0, -4.8, 0.8, 1.1); eA.pose(t, { ears: 0.2, swing: 0.15, headYaw: -0.2, look: [0.3, 0] });
        OP(baby, 'zoo', lerp(0.65, -0.3, w), 0, lerp(-0.65, -3.5, w), lerp(-0.97, -2.82, tr), 0.48); baby.pose(t, { walk: w > 0 && w < 1 ? 1 : 0, sp: 6, tail: 2.2, tailHz: 9, ears: 0.4, swing: 0.2 });
        guy(gary, t, 'zoo', -0.7, -0.1, { kneel: [[43.63, 1], [43.95, 0]], face: [0.65, -0.65], expr: [[43.6, 'neutral'], [44.5, 'sad']], at: baby.headW(), mouth: 0, react: [44.55, 'slump'] }); phones(gary, 'neck');
        const lo = sstep(44.3, 44.9, t); { boom.visible = true; const g = front(gary, 0.35, -0.12, -0.66); boom.position.copy(g); boom.lookAt(g.clone().add(V(0.6, lerp(1.1, -1.2, lo), -2.4))); reach(gary, -1, g, { pole: [-0.6, -1, -0.2] }); reach(gary, 1, boom.localToWorld(V(0, 0, 0.42)), { pole: [0.6, -1, -0.2] }); }
        guy(keepM, t, 'zoo', 0.95, -1.7, { face: [0.65, -0.65], expr: [[43.6, 'neutral'], [44.4, 'sad']], at: baby.headW(), mouth: 0, react: [44.6, 'shake'] });
        guy(keepF, t, 'zoo', -1.45, -0.75, { face: [0.65, -0.65], expr: [[43.6, 'neutral'], [44.4, 'sad']], at: baby.headW(), mouth: 0, pose: [[43.6, 'idle'], [44.2, 'hips']] }); } },

    // 45.39 «Y ese único grito,»: whip to the studio at night: a tape reel labelled CRÍA under a single spotlight
    once: { set: 'studioD', hand: 'calm', dof: 'auto',
      cam: S.cams('studio', [{ pos: [-2.35, 1.29, 2.73], to: [-2.58, 1.24, 2.58], look: [-2.7, 1.05, 1.58], lookTo: [-2.7, 1.04, 1.58], fov: 40, fovTo: 38, ease: 'linear' }]),
      act(c) { const t = c.t; spotCone.visible = true; reelLight.intensity = 6.5;
        reelSpot.rotation.z = -0.15 * sstep(45.5, 46.6, t);
        for (let i = 0; i < 24; i++) spr('dust', W3('studio', -2.7 + (hash(i, 1) - 0.5) * 0.9 + 0.05 * Math.sin(t + i), 1.1 + 1.6 * ((hash(i, 2) + t * 0.03 * (1 + hash(i, 3))) % 1), 1.6 + (hash(i, 4) - 0.5) * 0.6), 0.035, { add: true, op: 0.6, col: '#fff0c8' }); } },

    // 46.79 «con un tigre y un caimán debajo,»: the console screen: three stacked waveforms light up one by one, the tiger roaring
    // in its little window
    layers: { set: 'studioD', hand: 'calm', dof: 'auto',
      cam: S.cams('studio', [{ pos: [0.0, 2.95, -0.99], to: [0.0, 2.86, -1.01], look: [0.0, 0.96, -1.3], lookTo: [0.0, 0.96, -1.3], fov: 44, fovTo: 41, ease: 'linear' }]),
      act(c) { const t = c.t, k = 1 + sstep(47.05, 47.3, t) + sstep(47.55, 47.8, t);
        
        fadersUp([10, 11, 12, 13], 1); studioLife(t, { reel: 3 });
        guy(gary, t, 'studio', 0, 0.25, { y: seatY(gary, 0.5), sit: 1, yaw: PI, expr: 'smirk', mouth: 0 }); phones(gary, 'head');
        const fd = st.localToWorld(V(-1.66 + 11 * 0.1445, 0.92, -1.12 + 0.02 * Math.sin(t * 3))); reach(gary, 1, fd, { pole: [0.6, -1, -0.2] }); } },

    // 48.51 «está en todos los rugidos de la película»: a 1993 cinema: over the heads to the screen, the T-rex roars; then from the
    // screen: the audience jumps in their seats, popcorn flies, a boy clings to his father
    every: { set: 'cinema', hand: 'calm', dof: false,
      cam: S.cams('cinema', [{ t1: 49.3, pos: [0.6, 3.0, 3.4], to: [0.5, 2.9, 2.6], look: [1.0, 1.5, -9.9], lookTo: [1.0, 1.55, -9.9], fov: 40, ease: 'linear' },
        { cut: true, pos: [0.15, 2.05, -5.6], to: [0.08, 1.9, -4.7], look: [0.05, 1.4, 0.2], lookTo: [0.05, 1.35, 0.2], fov: 46, fovTo: 42, ease: 'linear' }]),
      act(c) { const t = c.t, jw = kf(t, [[48.6, 0.1], [49.0, 1], [49.9, 1], [50.4, 0.3]]), j = t - 49.42;
        // the projector beam: only on the reverse (from the screen), never across the lens in the first part
        beam.visible = t >= 49.3;
        cinemaCrowd.jump((i) => (j > 0 ? 0.32 * Math.max(0, Math.sin(Math.min(j * 7 + hash(i, 9) * 0.6, PI))) * (j < 0.6 ? 1 : 0) : 0) + 0.02 * Math.sin(t * 3 + i));
        const sy = 0.54 + 0.48;
        guy(dad, t, 'cinema', -0.35, -0.2, { y: seatY(dad, sy) + 0.25 * pulse(t, 49.42, 49.9, 0.1), sit: 1, yaw: PI, expr: [[48.5, 'neutral'], [49.4, 'shock']], mouth: 0.7 * sstep(49.42, 49.55, t), at: W3('cinema', 0, 3.4, -9.9) });
        guy(kid, t, 'cinema', 0.4, -0.2, { y: seatY(kid, sy), sit: 1, yaw: PI + 0.5 * sstep(49.42, 49.6, t), lean: 0.2 * sstep(49.42, 49.6, t), expr: [[48.5, 'happy'], [49.4, 'shock']], mouth: 0.8 * sstep(49.42, 49.55, t), at: W3('cinema', 0, 3.4, -9.9) });
        if (t > 49.42) { for (const s of [-1, 1]) reach(kid, s, headW(dad).add(V(0.25 + 0.15 * s, -0.55, 0.05)), { pole: [s * 0.5, -1, -0.3] }); }
        else holdIn(kid, popA, 1, { f: 0.35, dy: -0.55 });
        if (t < 49.45) holdIn(dad, popB, -1, { f: 0.35, dy: -0.6 });
        if (j > 0) for (let i = 0; i < 40; i++) { const a = j * (0.8 + 0.4 * hash(i, 1)), x = (hash(i, 2) - 0.5) * 6, z = -2.5 + 4 * hash(i, 3); const y = 1.5 + 0.4 * hash(i, 4) + 3.2 * a - 4.9 * a * a; if (y > 0) spr('pop', W3('cinema', x + 0.6 * a * (hash(i, 5) - 0.5), y, z), 0.09, { rot: a * 8 }); } } },

    // 50.83 «Y con todo ese zoo, te llevas dos Óscar:»: whip to a gala: a tracking shot past the front row (the tortoises, the goose
    // in a bow tie, Buster, all cheering); you climb to the podium and hold up the golden statuettes
    oscar: { set: 'gala', hand: 'calm', dof: 'auto',
      cam: S.cams('gala', [{ t1: 51.85, pos: [-3.9, 1.1, 0.55], to: [-1.25, 1.12, 0.65], look: [-3.45, 0.8, 3.0], lookTo: [-1.25, 0.84, 3.0], fov: 48, ease: 'linear' },
        { cut: true, pos: [1.45, 2.3, 3.5], to: [1.35, 2.3, 2.8], look: [1.45, 2.3, -1.05], lookTo: [1.35, 2.3, -1.05], fov: 46, ease: 'linear' }]),
      act(c) { const t = c.t, sy = 0.51;
        OP(tortA, 'gala', -3.6, sy, 3.0, PI, 0.42); tortA.pose(t, { ext: 1, neckUp: 0.5, bob: 0.03 * Math.abs(Math.sin(t * 8)), close: 0.2, mouth: 0.3, blush: 0.5 });
        OP(tortB, 'gala', -2.8, sy, 3.0, PI, 0.42); tortB.pose(t, { ext: 1, neckUp: 0.45, bob: 0.03 * Math.abs(Math.sin(t * 8 + 1)), close: 0.1, mouth: 0.3 });
        OP(goose, 'gala', -2.0, sy, 3.0, PI, 0.62); goose.pose(t, { tie: true, wings: 0.7, flap: 0.8, beak: 0.4 + 0.3 * Math.sin(t * 14), stretch: 0.5 });
        dogAt('gala', -1.2, 3.0, PI, 0.62, sy); buster.update(t, { sit: 1, expr: 'happy', wag: 1, tail: 1, look: [0.2 * Math.sin(t * 5), 0.2], collar: true });
        const path = walkPath(t, [[50.83, 4.4, -0.4], [52.25, 1.25, -1.05]], {});
        const climb = 1;
        guy(garyTux, t, 'gala', null, null, { walk: path, yaw: [[52.2, -1.774], [52.45, 0.03]], y: climb * 1.04, expr: 'happy', at: t < 52.25 ? null : 'cam', mouth: t > 52.4 ? 0.5 : 0, react: [52.45, 'cheer'] });
        // he turns to camera and lifts one statuette in each hand, beside his head (the face stays clear); the hand holds the stem
        if (t > 52.3) { const hk = sstep(52.3, 52.55, t); for (const [sd, st2] of [[-1, statA], [1, statB]]) { const q = front(garyTux, 0.18, -sd * (0.6 + 0.04 * Math.sin(t * 7 + sd)), lerp(-0.7, -0.08, hk));
          place(st2, q.clone().add(V(0, -0.09, 0)), garyTux.root.rotation.y, { s: 0.9, rz: sd * 0.12 }); reach(garyTux, sd, q, { toFace: true, pole: [sd * 0.8, -0.6, -0.3] }); } }
        galaCrowd.jump((i) => 0.05 * Math.max(0, Math.sin(t * 9 + i)));
        if (t > 52.45) for (let i = 0; i < 30; i++) { const a = ((t - 52.45) * 0.5 + hash(i, 1)) % 1; spr('conf', W3('gala', (hash(i, 2) - 0.5) * 6, 5.5 - 5 * a, -1 + 3 * hash(i, 3)), 0.12, { rot: t * 4 + i, col: ['#ffd43b', '#e8322a', '#3a8ad8', '#ffffff'][i % 4] }); } } },

    // 53.31 «el de sonido y el de efectos sonoros»: medium: you hold one statuette at each ear, like headphones
    oscar2: { set: 'gala', hand: 'calm', dof: 'auto',
      cam: S.cams('gala', [{ pos: [2.25, 2.6, 2.75], to: [1.95, 2.55, 2.3], look: [1.15, 2.38, -1.05], lookTo: [1.15, 2.36, -1.05], fov: 46, ease: 'linear' }]),
      act(c) { const t = c.t, ear = sstep(53.4, 53.75, t);
        guy(garyTux, t, 'gala', 1.15, -1.05, { y: 1.04, yaw: 0.35, expr: [[53.3, 'happy'], [54.2, 'smirk']], at: 'cam', mouth: 0, headRoll: 0.12 * Math.sin(t * 4) * ear, headPitch: -0.05 });
        for (const [s, st2] of [[-1, statA], [1, statB]]) { const p = headW(garyTux).add(V(s * lerp(0.62, 0.54, ear), lerp(-0.4, -0.12, ear), 0.06).applyAxisAngle(V(0, 1, 0), garyTux.root.rotation.y));
          place(st2, p, garyTux.root.rotation.y, { s: 0.9, rz: -s * 0.15 }); reach(garyTux, s, p.clone().add(V(0, 0.09, 0)), { toFace: true, pole: [s * 0.8, -0.6, -0.2] }); }
        for (let i = 0; i < 40; i++) { const a = ((t - 53.3) * 0.45 + hash(i, 1)) % 1; spr('conf', W3('gala', 1.15 + (hash(i, 2) - 0.5) * 3, 4.6 - 3.8 * a, -1.0 + (hash(i, 3) - 0.3) * 2.2), 0.08, { rot: t * 5 + i, col: ['#ffd43b', '#e8322a', '#3a8ad8', '#ffffff'][i % 4] }); }
        if (t > 54.3 && t < 55.0) for (let i = 0; i < 3; i++) spr('note', headW(garyTux).add(V(-0.7 + i * 0.7, 0.6 + ((t * 1.2 + i * 0.3) % 1) * 0.5, 0)), 0.2, {}); } },

    // 55.55 «Años después, lo confiesas:»: whip to a radio booth, years later: the ON AIR light comes on; you, grey now, at the mic
    end: { set: 'radio', hand: 'calm', dof: 'auto', cap: 0.86,
      cam: S.cams('radio', [{ pos: [0.55, 1.72, 3.35], to: [0.45, 1.66, 2.95], look: [-0.1, 1.38, -0.2], lookTo: [-0.05, 1.33, 0.0], fov: 47, fovTo: 45, ease: 'out' }]),
      act(c) { const t = c.t; 
        guy(garyOld, t, 'radio', 0, 0.0, { y: seatY(garyOld, 0.5), sit: 1, yaw: 0, expr: [[55.5, 'neutral'], [56.4, 'smirk']], at: [[55.5, W3('radio', 0.5, 1.1, 0.95)], [56.3, 'cam']], mouth: 'voice', lean: 0.1 });
        phones(garyOld, 'head'); G.radio.userData.micAt(headW(garyOld)); reach(garyOld, -1, W3('radio', 0.35, 0.86, 0.55), { pole: [-0.6, -1, -0.2] }); reach(garyOld, 1, W3('radio', -0.35, 0.86, 0.55), { pole: [0.6, -1, -0.2] }); } },

    // 57.58 «Si la gente supiera de dónde salen estos sonidos...»: a slow push in: you lower your voice and smile at the camera
    end2: { set: 'radio', hand: 'calm', dof: 'auto', cap: 0.86,
      cam: S.cams('radio', [{ pos: [0.32, 1.58, 2.8], to: [0.2, 1.54, 2.3], look: [0.0, 1.14, 0.0], lookTo: [0.0, 1.16, 0.0], fov: 40, fovTo: 38, ease: 'linear' }]),
      act(c) { const t = c.t; 
        guy(garyOld, t, 'radio', 0, 0.0, { y: seatY(garyOld, 0.5), sit: 1, yaw: 0, expr: [[57.5, 'smirk']], at: 'cam', mouth: 'voice', lean: [[57.5, 0.1], [58.5, 0.25]], browLift: 10 * kf(t, [[58.0, 0], [58.3, 1], [59.4, 1], [59.8, 0.3]]), headRoll: [[58.0, 0], [58.4, 0.1]] });
        phones(garyOld, 'head'); G.radio.userData.micAt(headW(garyOld)); reach(garyOld, -1, W3('radio', 0.3, 0.86, 0.5), { pole: [-0.6, -1, -0.2] });
        reach(garyOld, 1, headW(garyOld).add(V(-0.18, -0.25, 0.38)), { toFace: true, pole: [0.6, -1, 0] }); } },

    // 60.43 «la película sería para adultos»: back to the pen of the opening: the two tortoises hear «para adultos»; the one on
    // top looks at the camera, blushes and pulls its head into its shell (loops into the start)
    end3: { set: 'pen', hand: 'calm', dof: 'auto',
      cam: S.cams('pen', [{ pos: [2.2, 1.3, 4.4], to: [1.95, 1.22, 3.95], look: [-0.1, 0.78, -0.2], lookTo: [-0.1, 0.76, -0.2], fov: 44, ease: 'linear' }]),
      act(c) { const t = c.t, lk = sstep(61.6, 61.85, t), hide = sstep(62.0, 62.4, t);
        const J = lovers(t, 'pen', 0, 0, 0.55, { hz: 3, B: { mouth: chew(t, 8), close: lerp(0.55, 0.1, sstep(62.2, 62.4, t)), look: [lerp(0.6, 0.9, lk), 0.1] },
          A: { close: lerp(0.9, 0.0, lk), look: [0.8 * lk, 0.1], neckYaw: 0.5 * lk, ext: 1 - hide, blush: 1 + lk, brow: lk } });
        const camP = W3('pen', 2.05, 1.25, 4.15), P0 = J.clone().lerp(camP, 0.3), s = 0.48;
        penFrond.visible = true; penFrond.scale.setScalar(s); penFrond.position.set(0, 0, 0); penFrond.lookAt(camP.clone().sub(P0)); penFrond.rotateZ(-0.62);
        const base = P0.clone().sub(V(1.7 * s, 0, 0).applyQuaternion(penFrond.quaternion));
        penFrond.position.copy(base); penFrond.lookAt(camP); penFrond.rotateZ(-0.62 + 0.03 * Math.sin(t * 2));
        hearts(c, J.clone().add(V(0, 0.5, 0)), 60.3, 5, 0.26);
        if (t > 62.05 && t < 62.6) for (let i = 0; i < 3; i++) spr('excl', tortA.pt(0.3 * (i - 1), 1.3 + 0.1 * i, 0.4), 0.2 * popK(t, 62.05 + i * 0.06, 0.15), {}); } },
  };

  // ================================================================ screens (one source for every monitor: a pure function of t)
  const screens = (t) => {
    // the studio monitor
    if (t >= 31.4 && t < 33.7) { const jw = kf(t, [[31.5, 0.06], [31.66, 0.6], [32.2, 0.6], [32.4, 0.2]]); crtD.draw('x' + Math.round(t * 30), monRexDraw(t, { jaw: jw, head: -0.2 * jw, squeak: popK(t, 31.68, 0.16) * (1 - sstep(32.3, 32.45, t)) })); }
    else if (t >= 18.0 && t < 19.1) crtRaptor(t, { mode: 'skin', jaw: 0.85 + 0.12 * Math.sin(t * 28), neck: 0.15, x: 0.3, zoom: 2.2, wave: 0.6 + 0.4 * Math.abs(Math.sin(t * 9)), label: 'RAPTOR + GANSO' });
    else if (t >= 14.4 && t < 18.0) crtRaptor(t, { mode: 'wire', jaw: 0.1, neck: 0.04 * Math.sin(t * 2) });
    else if (t < 14.4) crtRaptor(t, { mode: 'wire', jaw: kf(t, [[12.6, 0.04], [12.9, 1], [13.4, 1], [13.7, 0.7]]), neck: 0.1 * sstep(12.6, 12.9, t) + 0.04 * Math.sin(t * 2), err: popK(t, 13.59, 0.15), mute: 1 });
    else crtD.draw('rexIdle', monRexDraw(46, { jaw: 0.5, head: -0.1 }));
    // the console's little screen
    if (t >= 14.4 && t < 16.3) conD.draw('m' + Math.round(t * 30), consoleScreenDraw('mix', t, 0.15 + 0.85 * sstep(15.1, 15.5, t)));
    else if (t >= 46.7 && t < 48.6) conD.draw('l' + Math.round(t * 30), consoleScreenDraw('layers', t, 1 + sstep(47.05, 47.3, t) + sstep(47.55, 47.8, t)));
    else if (t > 45) conD.draw('lIdle', consoleScreenDraw('layers', 46.8, 3));
    else conD.draw('mIdle', consoleScreenDraw('mix', 15.6, 1));
    // VU meters, the cinema screen, the ON AIR light
    const vk = Math.round(t * 15); vuD.forEach((d, i) => d.draw('v' + vk, vuDraw(0.35 + 0.3 * Math.abs(Math.sin(t * 5 + i * 1.7)) + 0.15 * Math.sin(t * 13 + i))));
    if (t >= 48.4 && t < 50.9) filmD.draw('f' + Math.round(t * 30), filmDraw(t, kf(t, [[48.6, 0.1], [49.0, 1], [49.9, 1], [50.4, 0.3]])));
    else filmD.draw('fIdle', filmDraw(48.5, 0.1));
    onAirD.draw(t > 55.7 ? 'on' : 'off', onAirDraw(t > 55.7));
  };

  // ================================================================ sets: the light of each place
  const envOf = (e) => { const { sky: cols, ...env } = e; return [env, cols]; };
  const mkSet = (group, e, o = {}) => { const [env, cols] = envOf(e); return { group, env, apply() { if (cols && !o.indoor) skyOf(cols, o)(); else indoor(); seaNow = o.sea || null; if (o.then) o.then(); } }; };
  const penEnv = () => RIG.day({ az: 40, el: 55, fog: ['#e4eef2', 40, 260], sky: PEN_SKY, warm: 0.7 });
  const sets = {
    pen: mkSet(G.pen, penEnv(), { disc: 'sun' }),
    penT: mkSet(G.pen, penEnv(), {}),
    studio: mkSet(G.studio, RIG.interior({ night: true, practical: '#ffc078', fog: ['#1a1626', 9, 34], exposure: 1.2, hemi: ['#6a6a9a', '#1a1414', 0.5] }), { indoor: true }),
    studioD: mkSet(G.studio, RIG.interior({ night: true, practical: '#ffb060', fog: ['#0e0c14', 5, 22], exposure: 1.0, hemi: ['#3a3a5a', '#0a0a10', 0.28], fill: ['#ffb060', 0.3, 'cam', -1] }), { indoor: true }),
    farm: mkSet(G.farm, RIG.day({ az: -40, el: 48, fog: ['#e8eef0', 40, 300], sky: { top: '#3a7ad0', mid: '#a8d0f0', hor: '#f0f4ee' } }), { disc: 'sun' }),
    marine: mkSet(G.marine, RIG.day({ az: 160, el: 50, fog: ['#e0ecf2', 40, 260], sky: { top: '#2f6fc8', mid: '#9cc6ec', hor: '#eaf2f4' } }), { disc: 'sun' }),
    sea: mkSet(G.sea, RIG.day({ az: 30, el: 40, fog: ['#d8e6ee', 80, 500], sky: { top: '#3a7ac8', mid: '#a8d0ec', hor: '#eef4f6' } }), { sea: [seaA, 0.7], disc: 'sun' }),
    jungleN: mkSet(G.jungle, RIG.night({ az: 165, el: 30, fog: ['#0b1426', 8, 60], exposure: 1.25, sun: ['#b8ccff', 1.6, RIG.dir(165, 30)], rim: ['#cfe0ff', 3.2, 'cam', 1], fill: ['#ffc890', 0.55, 'cam', -1], hemi: ['#4a5a8a', '#0a0a14', 0.5] }), { disc: 'moonB', stars: true }),
    jungleD: mkSet(G.jungle, RIG.overcast({ fog: ['#9ab0a0', 12, 90], sky: { top: '#7a9a9a', mid: '#a8c0b8', hor: '#c8d8c8' }, sun: ['#fff4e0', 1.5, RIG.dir(150, 50)], hemi: ['#e0f0e0', '#3a4a2a', 1.0], sat: 1.05 }), {}),
    jungleS: mkSet(G.jungle, RIG.golden({ az: 180, el: 9, exposure: 0.85, sky: { top: '#2a1a4a', mid: '#e8603a', hor: '#ffb04a' }, fog: ['#e0703a', 25, 200], hemi: ['#ff9a6a', '#1a0a14', 0.22], fill: ['#5a3a6a', 0.08, 'cam', -1], rim: ['#ffb060', 2.0, 'cam', 1] }), { disc: 'sunset' }),
    living: mkSet(G.living, RIG.interior({ window: lv.userData.room.window, practical: '#ffc078' }), { indoor: true }),
    zoo: mkSet(G.zoo, RIG.day({ az: 20, el: 50, fog: ['#e6ecee', 40, 260], sky: { top: '#3a7ad0', mid: '#a8d0f0', hor: '#f0f4ee' }, warm: 0.8 }), { disc: 'sun' }),
    cinema: mkSet(G.cinema, RIG.screenGlow({ color: '#c8d8ff', side: 1 }), { indoor: true }),
    gala: mkSet(G.gala, RIG.interior({ night: true, practical: '#ffd08a', fog: ['#1a1020', 10, 40], warm: 0.6, exposure: 1.18, sun: ['#fff0d0', 2.2, RIG.dir(10, 55)], hemi: ['#8a6a8a', '#1a1014', 0.55] }), { indoor: true }),
    radio: mkSet(G.radio, RIG.interior({ night: true, practical: '#ffc078', az: 20, el: 40, exposure: 1.18, hemi: ['#8a7a72', '#1a1414', 0.5], sun: ['#ffe2c4', 1.55, RIG.dir(20, 40)], fill: ['#ffc078', 0.7, 'cam', -1], rim: ['#ffcf9a', 1.0, 'cam', 1], warm: 0.2, grade: { split: { shadow: '#26304e', high: '#ffc080', amt: 0.18 } } }), { indoor: true }),
  };

  // ================================================================ frame(t): resets, then the shot's act() runs
  const qs = (s) => document.querySelectorAll(s);
  const frame = (t) => {
    nSpr = 0; for (const s of sprites) s.visible = false;
    for (const p of props) { p.visible = false; p.scale.setScalar(p.userData.s0 || 1); }
    if (seaNow) updateSea(seaNow[0], t, seaNow[1]);
    screens(t);
    // defaults the shots move
    discs.sunset.scale.setScalar(70); spotCone.visible = false; reelLight.intensity = 0; st.userData.chair.position.set(0, 0, 0.25);
    for (const f of faders) f.position.z = f.userData.z0;
    lv.userData.bed.position.set(2.1, 0, 0.9); recorder.position.set(0.85, 0, 0.75); recorder.rotation.y = -0.35;
    zooLog.position.set(-7, 0, -5.8); boat.position.set(0, 0, 0);
    phones(gary, 'neck'); phones(garyOld, 'head');
    // the cards fill in: RAPTOR = tortugas (+ ganso at «ganso», + delfín at «delfín»); T-REX = cría (+ tigre, + caimán)
    for (const [cl, t0] of [['.rp1', 16.31], ['.rp2', 19.23], ['.rx1', 47.11], ['.rx2', 47.59]]) for (const e of qs(cl)) { const k = clamp01((t - t0) / 0.18); e.style.opacity = k; e.style.transform = `scale(${1 + 0.4 * (1 - k)})`; e.style.display = 'inline-block'; }
    const tg = tagOf(); tg.style.display = t > 5.8 && t < 8.15 ? 'block' : 'none'; tg.style.opacity = clamp01(Math.min((t - 5.8) / 0.2, (8.15 - t) / 0.2));
  };

  return { sets, shots, cards: CARDS, css: CSS, cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' }, frame };
}
