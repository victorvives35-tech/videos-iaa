// "La fábrica" (Charlie y la fábrica de chocolate, 2005). Sets, cast, shots and cards for videos/fabrica.txt.
// Every little factory worker of the film is the same man: you (a generic toon: short, a big head, short black hair, busy
// brows) danced each step, moved to the next floor mark and danced it again, hundreds of times, in front of a blue screen
// with a motion-control camera robot that repeated its move to the millimetre; you were shrunk by computer and filmed
// next to chairs twice the normal size; you learnt dance, yoga and the guitar (a rock band in which you are every
// musician); six months; the director called you «the hardest-working man in show business». But the voices are not
// yours: the composer sang every one of them himself and a computer multiplied them, as it multiplied you. Two pay slips.
// Nothing from the film is recreated: generic toon workers (mint-and-white striped overalls, a little cap, an apron: not the
// costume nor the design of any version), a generic sweet factory (belts, copper pipes, tanks, wrapping machines; no river,
// no waterfall, no candy meadow, no glass lift, no squirrels), no logos, no real posters. The actor, the director and the
// composer are generic toons with no likeness.
// The copies are one Character posed per frame and drawn many times with InstancedMesh (makeCloner): one draw call per
// body part for any number of copies, all with the same pose and the same face (the master's face canvas).
// Sets: the sweet factory, the blue-screen stage (2004), the backstage corridor (the height chart), the giant-chair set,
// the effects room, the rehearsal room, the rock stage, the recording studio, the payroll office, the split screen.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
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
const PI = Math.PI;
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 24) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, { cast: false }); m.position.set(x, y, z); return m; };
const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, typeof col === 'string' ? toonMat(col) : col); m.rotation.x = -PI / 2; m.position.set(x, y, z); return m; };
const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006, seg = 18) => { const m = mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.75))), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const FONT = '"DejaVu Sans", sans-serif', MONO = '"DejaVu Sans Mono", monospace';
const wob = (x, hz = 3, d = 0.3) => (x > 0 ? Math.exp(-x / d) * Math.sin(2 * PI * hz * x) : 0);
const popK = (t, t0, d = 0.25) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 0.35 * Math.sin(u * PI) * (1 - u) * 2 - (1 - u) * (1 - u) * (1 - u); };
const kf = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, va] = ks[i - 1], [b, vb] = ks[i]; return lerp(va, vb, smooth((t - a) / (b - a))); } return ks[ks.length - 1][1]; };
const lineBetween = (m, a, b) => { m.visible = true; m.position.copy(a).lerp(b, 0.5); m.scale.set(1, Math.max(1e-4, a.distanceTo(b)), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };
// the dance clock: 2 beats a second (the factory march), the same everywhere so every copy and every shot keeps the step
const BPS = 2;
const beatOf = (t, off = 0) => t * BPS + off;

// ---------------------------------------------------------------- people (generic toons, no likeness)
const HAND = '#f0e2cf', YSK = '#d9a57c', WSK = '#f0d2b4', KSK = '#f6dcc4', MSK = '#e2b48c', PSK = '#f4dcc8';
const dress = (top, top2, o = {}) => ({ skin: o.skin || WSK, top, top2, glove: o.glove || HAND, boot: o.boot || '#2a2420', outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', tie: o.tie,
  hair: o.hair, mop: o.mop, mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: o.flare,
  blush: o.blush || '#e8a0a0', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket, belt: o.belt, badge: o.badge, hem: o.hem });
const PAL = {
  // you: warm tan skin, short black hair (side tufts under the cap); the factory overalls (mint and white stripes, added
  // below as a texture), a white cap with a mint visor and a white apron
  job: dress('#bfeedd', '#7ad0b0', { outfit: 'shirt', skin: YSK, hair: '#16120e', style: 'cap', hat: '#f6f4ee', trim: '#5ac8a0', boot: '#f4f0e8', button: '#ff7aa8', blush: '#e89a8a' }),
  // the rehearsal tracksuit (a zip jacket: the hoodie outfit) and the rock T-shirt (a print added below)
  gym: dress('#d8323a', '#9a1e28', { outfit: 'hoodie', skin: YSK, mop: '#16120e', boot: '#f4f4f0', blush: '#e89a8a' }),
  rock: dress('#1e1e24', '#141418', { outfit: 'tee', skin: YSK, mop: '#16120e', boot: '#1a1a1e', blush: '#e89a8a' }),
  // the director: tall, a long dark coat (suit + coat tails), a flat cap, a grey moustache, a scarf (added below)
  dir: dress('#2c2c38', '#1e1e28', { outfit: 'suit', tie: '#8a2a2a', style: 'flatcap', hat: '#5a4a3a', trim: '#3a3026', hair: '#8a8a90', mustache: '#6a6a72', skin: WSK, skirt: '#2c2c38', skirtLen: 0.5, flare: 0.33, boot: '#1a1414' }),
  // the composer: a dark curly mop, a checked shirt (texture below), big headphones (a prop)
  comp: dress('#3a6ab8', '#243e70', { outfit: 'shirt', skin: PSK, mop: '#2a1d18', boot: '#2a2420' }),
  // the dance teacher: a bob, a pink leotard with a short skirt, a headband
  teach: dress('#e8609a', '#b83a72', { outfit: 'tee', skin: KSK, bob: '#2a1a14', skirt: '#f0a0c0', skirtLen: 0.22, flare: 0.4, boot: '#f0d8e0', blush: '#f0a0a8' }),
  // the effects technician: glasses, a green hoodie, a messy mop
  tech: dress('#4a7a5a', '#2e5a40', { outfit: 'hoodie', skin: WSK, mop: '#8a5a2a', glasses: '#1a1a1a', boot: '#3a3a40' }),
  // an actor of normal height (the comparison): a blue shirt, blond hair
  norm: dress('#5a8ad8', '#3a5aa0', { outfit: 'shirt', skin: KSK, mop: '#d8b060' }),
  // the accountant: a white shirt and a tie, a green visor (added below), glasses, a moustache, bald with side tufts
  acct: dress('#f4f2ea', '#d8d4c8', { outfit: 'suit', tie: '#2a5a3a', skin: WSK, hair: '#5a4a3a', glasses: '#2a2a2a', mustache: '#5a4a3a' }),
};

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #7ae0bc; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.sm { font-size: 44px; padding: 10px 22px 6px; border-width: 6px; }
.sc.loc i.pk { background: #ff7aa8; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.loc b.xxs { font-size: 70px; -webkit-text-stroke-width: 14px; letter-spacing: -1px; }
.sc.title { text-align: center; }
.sc.title .t0 { font: 900 78px/1 'Inter Display'; color: #fff; -webkit-text-stroke: 15px #111; paint-order: stroke fill; letter-spacing: -1px; text-shadow: 0 8px 0 rgba(0,0,0,.35); }
.sc.title .tt { font: 900 128px/0.9 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 21px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); margin-top: 8px; }
.sc.title .tt b { color: #ff8ab8; }
.sc.title .yr { display: inline-block; background: #3ac896; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 60px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); margin-top: 14px; -webkit-text-stroke: 0; }
.sc.big { text-align: center; }
.sc.big b { display: block; font: 900 180px/0.86 'Inter Display'; color: #fff; -webkit-text-stroke: 24px #111; paint-order: stroke fill; text-shadow: 0 14px 0 rgba(0,0,0,.35); letter-spacing: -5px; }
.sc.big b.blue { color: #6ab8ff; }
.sc.quote { text-align: center; }
.sc.quote .q { display: inline-block; background: #fffaf0; border: 8px solid #111; border-radius: 34px; padding: 26px 40px 22px; box-shadow: 0 12px 0 rgba(0,0,0,.3); font: 900 70px/1.02 'Inter Display'; color: #111; letter-spacing: -1px; }
.sc.quote .q em { font-style: normal; color: #e8327a; }
.sc.quote .by { display: inline-block; margin-top: 14px; background: #111; color: #ffd43b; border-radius: 18px; padding: 10px 24px 8px; font: 800 44px/1 'Inter Display'; transform: rotate(-2deg); }
#fbsplit { position: absolute; left: 532px; top: 0; width: 16px; height: 1920px; background: #fff; border-left: 5px solid #111; border-right: 5px solid #111; box-sizing: border-box; display: none; box-shadow: 0 0 18px rgba(0,0,0,.35); }
`;
const CARDS = {
  // on screen from the very first frame (the cue is on the first word, 0.15)
  title: { html: `<div class="t0">CHARLIE Y LA</div><div class="tt">FÁBRICA DE<br><b>CHOCOLATE</b></div><div class="yr">2005</div>`, cls: 'title', style: 'left:0; top:64px; width:1080px', anim: 'pop', delay: -0.15, dur: 3.49 },
  name: { html: `<i class="sm">ACTOR</i><b class="xxs">DEEP ROY</b>`, cls: 'loc', style: 'left:52px; top:86px', anim: 'slide' },
  months: { html: `<b class="blue">6 MESES</b>`, cls: 'big', style: 'left:0; top:110px; width:1080px', anim: 'slam', rot: -4 },
  quote: { html: `<div class="q">«EL HOMBRE QUE<br><em>MÁS TRABAJA</em><br>DEL ESPECTÁCULO»</div><br><div class="by">— el director</div>`, cls: 'quote', style: 'left:0; top:78px; width:1080px', anim: 'pop', hold: true, dur: 3.62 },
  elfman: { html: `<i class="sm pk">COMPOSITOR</i><b class="xxs">DANNY ELFMAN</b>`, cls: 'loc', style: 'left:52px; top:86px', anim: 'slide', hold: true, dur: 2.3 },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
const rtex = (w, h, draw, rx = 1, ry = 1) => { const t = tex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function fitLetter(c, s, x, y, maxW, size, col = '#111', font = FONT, w = 900) { let z = size; c.font = `${w} ${z}px ${font}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `${w} ${z}px ${font}`; } letter(c, s, x, y, z, col, font, w); }
const scan = (c, W, H, a = 0.14) => { c.fillStyle = `rgba(0,0,0,${a})`; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2); };
const stripeDraw = (a, b, n = 8, vert = true) => (c, W, H) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; if (vert) c.fillRect(i * W / n, 0, W / n + 1, H); else c.fillRect(0, i * H / n, W, H / n + 1); } };
const tileDraw = (base, grout, n = 8) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); c.fillStyle = grout; for (let i = 0; i <= n; i++) { c.fillRect(i * W / n - 1, 0, 2, H); c.fillRect(0, i * H / n - 1, W, 2); } };
const carpetDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 1600; i++) { c.fillStyle = hash(i, 3) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 3, 3); } };
const woodDraw = (base, line) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'; c.fillRect(0, i * H / 8, W, H / 8); c.fillStyle = line; c.fillRect(0, i * H / 8, W, 3); c.fillRect(hash(i, 5) * W, i * H / 8, 3, H / 8); } };
const concreteDraw = (base, seed = 1) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hash(i, seed) > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + 0.05 * hash(i, seed + 1)})`; c.beginPath(); c.arc(hash(i, seed + 2) * W, hash(i, seed + 3) * H, 2 + 8 * hash(i, seed + 4), 0, 7); c.fill(); } };
const foamDraw = (col) => (c, W, H) => { const n = 8, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const vert = (i + j) % 2;
  for (let k = 0; k < 6; k++) { c.fillStyle = new THREE.Color(col).offsetHSL(0, 0, (k % 2 ? -0.05 : 0.03)).getStyle(); if (vert) c.fillRect(i * s + k * s / 6, j * s, s / 6, s); else c.fillRect(i * s, j * s + k * s / 6, s, s / 6); } } };
const plaidDraw = (a, b, line) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H);
  c.fillStyle = b; for (let i = 0; i < 4; i++) { c.globalAlpha = 0.55; c.fillRect(i * W / 4, 0, W / 10, H); c.fillRect(0, i * H / 4, W, H / 10); }
  c.globalAlpha = 1; c.fillStyle = line; for (let i = 0; i < 4; i++) { c.fillRect(i * W / 4 + W / 7, 0, 3, H); c.fillRect(0, i * H / 4 + H / 7, W, 3); } };
const gratingDraw = (c, W, H) => { c.fillStyle = '#8a929a'; c.fillRect(0, 0, W, H); c.fillStyle = '#5a626a'; for (let i = 0; i < 16; i++) { c.fillRect(i * W / 16, 0, 3, H); c.fillRect(0, i * H / 16, W, 3); }
  c.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 16; i++) c.fillRect(i * W / 16 + 4, 0, 2, H); };
const beltDraw = (c, W, H) => { c.fillStyle = '#3a3a42'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2a30'; for (let i = 0; i < 8; i++) c.fillRect(i * W / 8, 0, W / 16, H); c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(0, H * 0.1, W, 3); c.fillRect(0, H * 0.88, W, 3); };
// the overalls: mint and white vertical stripes with a darker pin line
const overallDraw = (c, W, H) => { const n = 14; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#f6fbf8' : '#7fdcbc'; c.fillRect(i * W / n, 0, W / n + 1, H); } c.fillStyle = 'rgba(30,110,80,0.35)'; for (let i = 0; i < n; i += 2) c.fillRect(i * W / n, 0, 2, H); };
// the tracksuit jacket: red with two white side stripes
const gymDraw = (c, W, H) => { c.fillStyle = '#d8323a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; for (const u of [0.22, 0.28, 0.72, 0.78]) c.fillRect(W * u, 0, W * 0.025, H); c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, H * 0.9, W, H * 0.1); };
// the rock T-shirt: black with a lightning bolt in a star (generic)
const rockDraw = (c, W, H) => { c.fillStyle = '#1e1e24'; c.fillRect(0, 0, W, H); c.save(); c.translate(W * 0.5, H * 0.5); c.scale(1, 1.6);
  c.fillStyle = '#ffd43b'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 18 : 40; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill();
  c.fillStyle = '#e83a3a'; c.beginPath(); c.moveTo(4, -26); c.lineTo(-12, 4); c.lineTo(0, 4); c.lineTo(-6, 26); c.lineTo(12, -6); c.lineTo(0, -6); c.closePath(); c.fill(); c.restore(); };
const leotardDraw = (c, W, H) => { c.fillStyle = '#e8609a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.fillRect(0, H * 0.18, W, H * 0.05); c.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(hash(i, 1) * W, hash(i, 2) * H, 4, 0, 7); c.fill(); } };
// a floor tape mark with a number: a T of bright tape and the number in a box
const markDraw = (n, col = '#ffd43b') => (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = col; c.fillRect(W * 0.08, H * 0.12, W * 0.84, H * 0.14); c.fillRect(W * 0.43, H * 0.12, W * 0.14, H * 0.5);
  c.fillStyle = '#fffaf0'; c.fillRect(W * 0.2, H * 0.64, W * 0.6, H * 0.32); c.strokeStyle = '#111'; c.lineWidth = 5; c.strokeRect(W * 0.2, H * 0.64, W * 0.6, H * 0.32); fitLetter(c, String(n), W / 2, H * 0.81, W * 0.52, H * 0.27, '#111'); };
// a big LED board: TOMA ### (red digits)
const counterDraw = (n) => (c, W, H) => { c.fillStyle = '#121214'; c.fillRect(0, 0, W, H); c.strokeStyle = '#3a3a40'; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
  c.fillStyle = '#ffd43b'; c.font = `900 ${H * 0.24}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TOMA', W / 2, H * 0.22);
  const s = String(n).padStart(3, '0'); c.font = `700 ${H * 0.56}px ${MONO}`; c.fillStyle = 'rgba(255,40,30,0.18)'; c.fillText('888', W / 2, H * 0.64); c.fillStyle = '#ff3a2a'; c.shadowColor = '#ff3a2a'; c.shadowBlur = 18; c.fillText(s, W / 2, H * 0.64); c.shadowBlur = 0; };
// the slate: TOMA n, black and white sticks drawn on the board
const slateDraw = (n) => (c, W, H) => { c.fillStyle = '#1a1a1e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f4f0'; c.lineWidth = 4; for (const y of [0.36, 0.66]) { c.beginPath(); c.moveTo(10, H * y); c.lineTo(W - 10, H * y); c.stroke(); }
  c.beginPath(); c.moveTo(W * 0.5, H * 0.36); c.lineTo(W * 0.5, H * 0.66); c.stroke();
  c.fillStyle = '#f4f4f0'; c.font = `700 ${H * 0.12}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('ESCENA', 14, H * 0.2); c.fillText('TOMA', W * 0.52, H * 0.44);
  c.font = `900 ${H * 0.2}px ${FONT}`; c.fillText('12A', 14, H * 0.51); c.fillText(String(n), W * 0.56, H * 0.56); c.font = `700 ${H * 0.1}px ${FONT}`; c.fillText('PANTALLA AZUL', 14, H * 0.82); };
const slateStickDraw = (c, W, H) => { const n = 8; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#f4f4f0' : '#1a1a1e'; c.beginPath(); c.moveTo(i * W / n, H); c.lineTo(i * W / n + W / n * 0.6, 0); c.lineTo((i + 1) * W / n + W / n * 0.6, 0); c.lineTo((i + 1) * W / n, H); c.closePath(); c.fill(); } };
// the studio wall clock (hands drawn in 3D)
const clockDraw = (c, W, H) => { c.fillStyle = '#fbf8f0'; c.beginPath(); c.arc(W / 2, H / 2, W / 2 - 4, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 12; c.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2, r0 = i % 5 ? W * 0.42 : W * 0.37; c.lineWidth = i % 5 ? 3 : 9; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * r0, H / 2 + Math.sin(a) * r0); c.lineTo(W / 2 + Math.cos(a) * W * 0.45, H / 2 + Math.sin(a) * W * 0.45); c.stroke(); }
  for (let i = 1; i <= 12; i++) { const a = i / 12 * PI * 2 - PI / 2; letter(c, String(i), W / 2 + Math.cos(a) * W * 0.3, H / 2 + Math.sin(a) * W * 0.3 + 2, W * 0.09, '#111'); } };
// the height chart on the backstage wall: k px per toon unit, labels in real centimetres (the toon is mapped so that you are 1,27)
const CHART = { u2cm: 127 / 1.42 };   // the actor's head top is at 1.42 toon units
const chartDraw = (c, W, H) => { const top = 2.4, ppu = H / top; c.fillStyle = '#f8f2e0'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8dcc0'; c.fillRect(W * 0.55, 0, W * 0.45, H);
  for (let cm = 0; cm <= top * CHART.u2cm; cm += 2) { const y = H - (cm / CHART.u2cm) * ppu, big = cm % 10 === 0; c.fillStyle = '#2a2a30'; c.fillRect(0, y - (big ? 2 : 1), big ? W * 0.42 : W * 0.2, big ? 4 : 2);
    if (big && cm % 20 === 0 && cm > 0) letter(c, String(cm), W * 0.72, y, W * 0.16, '#2a2a30'); }
  c.strokeStyle = '#2a2a30'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6); };
// a red tape label
const tagDraw = (s, bg = '#e8323a', fg = '#ffffff') => (c, W, H) => { c.fillStyle = bg; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, H * 0.2); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 6; c.stroke(); fitLetter(c, s, W / 2, H / 2 + 2, W * 0.84, H * 0.62, fg); };
const signDraw = (s, bg, fg, sub) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = Math.max(4, H / 18); c.strokeRect(H / 18, H / 18, W - H / 9, H - H / 9);
  fitLetter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, W * 0.84, H * (sub ? 0.4 : 0.56), fg); if (sub) fitLetter(c, sub, W / 2, H * 0.74, W * 0.8, H * 0.2, fg, FONT, 700); };
// a sweets carton: a coloured box with a big wrapped sweet drawn on the side (no brand)
const cartonDraw = (col, k) => (c, W, H) => { c.fillStyle = '#d8b07a'; c.fillRect(0, 0, W, H); c.fillStyle = col; c.fillRect(0, H * 0.18, W, H * 0.64);
  c.save(); c.translate(W / 2, H / 2); c.fillStyle = ['#ff7aa8', '#7ae0bc', '#ffd43b', '#8ab8ff'][k % 4]; c.beginPath(); c.ellipse(0, 0, W * 0.16, H * 0.18, 0, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 4; c.stroke();
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * W * 0.15, 0); c.lineTo(s * W * 0.3, -H * 0.14); c.lineTo(s * W * 0.3, H * 0.14); c.closePath(); c.fill(); c.stroke(); } c.restore();
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 3; c.strokeRect(2, 2, W - 4, H - 4); };
// the 2004 effects software on a monitor: o.k (ESCALA slider 1 .. 0.5), the normal actor and you on the giant chair as flat toons
function fxScreenDraw(t, o = {}) { return (c, W, H) => {
  c.fillStyle = '#1c2230'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8ccd4'; c.fillRect(0, 0, W, 22); c.fillStyle = '#2a4a8a'; c.fillRect(2, 2, W - 4, 18); c.fillStyle = '#fff'; c.font = `700 13px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('COMPOSICION_v4  ·  plano 12A', 8, 11);
  // the viewer: a blue-screen plate (left: the normal actor; right: you on the giant chair, shrinking)
  const vx = 14, vy = 34, vw = W - 28, vh = H * 0.68; const g = c.createLinearGradient(0, vy, 0, vy + vh); g.addColorStop(0, '#5a3a2a'); g.addColorStop(1, '#3a2418'); c.fillStyle = g; c.fillRect(vx, vy, vw, vh);
  c.fillStyle = '#7a5a3a'; c.fillRect(vx, vy + vh * 0.82, vw, vh * 0.18); c.fillStyle = 'rgba(255,220,160,0.25)'; c.fillRect(vx + vw * 0.62, vy + vh * 0.08, vw * 0.22, vh * 0.3);
  const toonFig = (x, y, s, top, hairC, skin, cap) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 4; c.strokeStyle = '#111';
    c.beginPath(); c.moveTo(-10, 0); c.lineTo(-10, -48); c.moveTo(10, 0); c.lineTo(10, -48); c.stroke();
    c.fillStyle = top; c.beginPath(); c.ellipse(0, -78, 30, 36, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-28, -92); c.lineTo(-42, -52); c.moveTo(28, -92); c.lineTo(42, -52); c.stroke();
    c.fillStyle = skin; c.beginPath(); c.arc(0, -150, 42, 0, 7); c.fill(); c.stroke(); c.fillStyle = hairC; c.beginPath(); c.arc(0, -156, 42, PI * 1.05, PI * 1.95); c.fill();
    if (cap) { c.fillStyle = '#f6f4ee'; c.beginPath(); c.arc(0, -160, 43, PI, 0); c.fill(); c.stroke(); c.fillStyle = '#5ac8a0'; c.fillRect(-8, -166, 52, 9); }
    c.fillStyle = '#fff'; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 14, -150, 9, 11, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(sx * 14 + 2, -148, 4, 0, 7); c.fill(); c.fillStyle = '#fff'; }
    c.beginPath(); c.arc(0, -134, 12, 0.2, PI - 0.2); c.stroke(); c.restore(); };
  // the normal actor (left) standing; you (right) on the big chair, scaled by k about your feet
  // (figures as big as the viewer allows: they must read on a phone)
  c.save(); c.beginPath(); c.rect(vx, vy, vw, vh); c.clip();
  const fs = vh / 250, fy = vy + vh * 0.98, ch = vh * 0.22; toonFig(vx + vw * 0.27, fy, fs, '#5a8ad8', '#d8b060', '#f6dcc4', false);
  const k = o.k ?? 1, cx = vx + vw * 0.7; c.fillStyle = '#8a5a32'; c.strokeStyle = '#111'; c.lineWidth = 4; c.fillRect(cx - 46 * k, fy - 4 - ch * k, 92 * k, 12); c.strokeRect(cx - 46 * k, fy - 4 - ch * k, 92 * k, 12);
  for (const sx of [-1, 1]) { c.fillRect(cx + sx * 38 * k - 4, fy - ch * k, 8, ch * k); c.strokeRect(cx + sx * 38 * k - 4, fy - ch * k, 8, ch * k); }
  toonFig(cx, fy - ch * k, fs * k, '#7fdcbc', '#16120e', '#d9a57c', true);
  // the selection box round you
  c.setLineDash([10, 7]); c.strokeStyle = '#7affd0'; c.lineWidth = 3; c.strokeRect(cx - 50 * fs * k, fy - ch * k - 196 * fs * k, 100 * fs * k, 196 * fs * k + 4); c.setLineDash([]); c.restore();
  // the timeline and the ESCALA slider
  const sy = vy + vh + 18; c.fillStyle = '#2a3040'; c.fillRect(vx, sy, vw, H - sy - 10);
  c.fillStyle = '#c8ccd4'; c.font = `800 22px ${MONO}`; c.fillText('ESCALA', vx + 12, sy + 26);
  const x0 = vx + 130, x1 = vx + vw - 90, kx = lerp(x1, x0, (1 - k) / 0.5 * 0.5 + 0.0); c.fillStyle = '#121620'; c.fillRect(x0, sy + 20, x1 - x0, 10);
  c.fillStyle = '#7affd0'; c.fillRect(x0, sy + 20, kx - x0, 10); c.fillStyle = '#ffd43b'; c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.roundRect(kx - 11, sy + 8, 22, 34, 5); c.fill(); c.stroke();
  c.fillStyle = '#ffd43b'; c.font = `800 22px ${MONO}`; c.textAlign = 'right'; c.fillText(Math.round(k * 100) + '%', vx + vw - 10, sy + 26);
  c.textAlign = 'left'; c.fillStyle = '#7a8090'; c.font = `700 14px ${MONO}`; for (let i = 0; i < 6; i++) c.fillText(['CAPA 1', 'CAPA 2', 'MATTE', 'FONDO', 'SILLA', 'LUZ'][i], vx + 12 + i * 70, sy + 60);
  scan(c, W, H, 0.08); }; }
// the recording session on the control-room screen: n voice tracks (VOZ 1..), the newest recording, a playhead
function tracksDraw(t, n, o = {}) { return (c, W, H) => {
  c.fillStyle = '#0e1418'; c.fillRect(0, 0, W, H); c.fillStyle = '#c8ccd4'; c.fillRect(0, 0, W, 24); c.fillStyle = '#7a2a5a'; c.fillRect(2, 2, W - 4, 20); c.fillStyle = '#fff'; c.font = `700 14px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('SESION_CORO  ·  48 kHz', 8, 12);
  const rows = 8, rh = (H - 40) / rows, cols = ['#ff7aa8', '#7ae0bc', '#ffd43b', '#8ab8ff', '#ff9a5a', '#c89aff', '#7affa0', '#ff6a6a'];
  for (let i = 0; i < rows; i++) { const y = 32 + i * rh, on = clamp01(n - i), rec = n - i > 0 && n - i < 1;
    c.fillStyle = i % 2 ? '#151c22' : '#121820'; c.fillRect(0, y, W, rh - 3); c.fillStyle = on ? cols[i] : '#3a4048'; c.font = `800 ${Math.round(rh * 0.38)}px ${MONO}`; c.fillText('VOZ ' + (i + 1), 10, y + rh * 0.45);
    if (on > 0) { const x0 = 120, w = (W - 130) * on; c.fillStyle = cols[i]; c.globalAlpha = 0.28; c.fillRect(x0, y + 4, w, rh - 11); c.globalAlpha = 1; c.strokeStyle = cols[i]; c.lineWidth = 2; c.beginPath();
      for (let x = 0; x < w; x += 3) { const a = (0.35 + 0.6 * Math.abs(Math.sin(x * 0.05 + i * 2.1)) * (0.5 + 0.5 * hash(x + i * 100, 7))) * (rh - 14) * 0.45; c.moveTo(x0 + x, y + rh / 2 - 2 - a); c.lineTo(x0 + x, y + rh / 2 - 2 + a); } c.stroke();
      if (rec) { c.fillStyle = '#ff3a2a'; c.beginPath(); c.arc(W - 22, y + rh * 0.42, 8, 0, 7); c.fill(); } } }
  scan(c, W, H, 0.1); }; }
// a grid of the composer's singing face (the computer multiplies the voice): n cells lit, mouth phase t
function choirGridDraw(t, n) { return (c, W, H) => {
  c.fillStyle = '#0c1016'; c.fillRect(0, 0, W, H); const side = n <= 1 ? 1 : n <= 4 ? 2 : n <= 16 ? 4 : 8, cw = W / side, ch = H / side;
  for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) { const k = j * side + i; if (k >= n) continue; const x = i * cw, y = j * ch, cx = x + cw / 2, cy = y + ch * 0.56, r = Math.min(cw, ch) * 0.3;
    c.fillStyle = ['#1a2a3a', '#2a1a3a', '#1a3a2a', '#3a2a1a'][(i + j) % 4]; c.fillRect(x + 2, y + 2, cw - 4, ch - 4);
    const m = 0.35 + 0.6 * Math.abs(Math.sin(t * 9 + k * 0.7)); c.lineWidth = Math.max(1.5, r * 0.08); c.strokeStyle = '#111';
    c.fillStyle = '#2a1d18'; for (let s = 0; s < 9; s++) { const a = PI * (0.95 + s * 0.1375); c.beginPath(); c.arc(cx + Math.cos(a) * r * 1.02, cy + Math.sin(a) * r * 1.02, r * 0.26, 0, 7); c.fill(); }
    c.fillStyle = '#f4dcc8'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#2a2a30'; c.beginPath(); c.arc(cx, cy, r * 1.08, PI * 1.05, PI * 1.95); c.lineWidth = r * 0.12; c.strokeStyle = '#2a2a30'; c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * r * 1.02, cy, r * 0.2, r * 0.3, 0, 0, 7); c.fill(); }
    c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = Math.max(1, r * 0.06); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * r * 0.32, cy - r * 0.2, r * 0.17, r * 0.2, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(cx + s * r * 0.32, cy - r * 0.26, r * 0.07, 0, 7); c.fill(); c.fillStyle = '#fff'; }
    c.lineWidth = Math.max(1.5, r * 0.08); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * r * 0.15, cy - r * 0.5); c.lineTo(cx + s * r * 0.5, cy - r * 0.58 - 0.05 * r * m); c.stroke(); }
    c.fillStyle = '#4a1416'; c.beginPath(); c.ellipse(cx, cy + r * 0.38, r * 0.2 * (1.2 - 0.4 * m), r * 0.22 * m + r * 0.05, 0, 0, 7); c.fill(); c.stroke(); }
  c.strokeStyle = '#7affd0'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, W - 3, H - 3); scan(c, W, H, 0.08); }; }

// ---------------------------------------------------------------- the toon with a wink (the copies' signature)
// Character.drawFace plus one closed eye: this.wink 0..1 (painted over the viewer's right eye) and this.drops (sweat)
class Toon extends Character {
  drawFace(args) {
    if ((this.life ?? Character.life) && !this._painting) return super.drawFace(args);
    if (!(this.life ?? Character.life) && this.mround) args = { ...args, round: this.mround };   // the masters' «uuh» (o.round)
    super.drawFace(args);
    const k = this.wink || 0, sw = this.sweat || 0; this._wkDrawn = k; this._swDrawn = sw;
    if (k < 0.3 && sw < 0.05) return;
    const ctx = this.faceCtx, cx = 320, ey = 176, dx = 92, x = cx + dx;
    if (k >= 0.3) {
      // erase the open eye (the face canvas is transparent over the head: painting skin left a darker disc round the wink)
      ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(x, ey + 4, 72, 74, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#0b0b0b'; ctx.lineCap = 'round'; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(x - 50, ey - 6); ctx.quadraticCurveTo(x, ey + 36, x + 50, ey - 6); ctx.stroke();
      ctx.lineWidth = 8; for (const [a, b] of [[-38, 14], [0, 26], [38, 14]]) { ctx.beginPath(); ctx.moveTo(x + a, ey + b); ctx.lineTo(x + a * 1.15, ey + b + 16); ctx.stroke(); }
    }
    if (sw >= 0.05) { ctx.globalAlpha = Math.min(1, sw); ctx.fillStyle = '#bfe8ff'; ctx.strokeStyle = '#2a6a9a'; ctx.lineWidth = 6;
      for (const [x0, y0, s] of [[cx - 230, 110, 1], [cx + 236, 150, 0.8]]) { ctx.beginPath(); ctx.moveTo(x0, y0 - 34 * s); ctx.quadraticCurveTo(x0 + 22 * s, y0, x0, y0 + 16 * s); ctx.quadraticCurveTo(x0 - 22 * s, y0, x0, y0 - 34 * s); ctx.fill(); ctx.stroke(); } ctx.globalAlpha = 1; }
    this.faceTex.needsUpdate = true;
  }
}
// set the wink / sweat for this frame (repaints the face only when they change)
const winkOf = (ch, k, sweat = 0) => { ch.wink = k; ch.sweat = sweat; if (ch._wkDrawn !== k || ch._swDrawn !== sweat) { ch._fk2 = null; ch._fk = null; } };

// ---------------------------------------------------------------- the copies: one master, drawn N times (InstancedMesh)
// makeCloner(scene) -> clone(master, max, o) -> { show(list), hide() } where list = [{ p: Vector3 (feet), yaw, s }].
// Every mesh of the master gets an InstancedMesh with a lighter geometry (o.seg caps the segments), the same material (or a
// transparent ghost copy with o.ghost = { op, tint }); each frame the instance matrices are the master's part matrices moved to
// each copy's feet (after the master's life layer has painted its face: scene.onBeforeRender). o.blob: contact shadows.
const LODG = new Map();
function lodGeo(g, seg) {
  const key = g.uuid + ':' + seg; if (LODG.has(key)) return LODG.get(key);
  const P = g.parameters || {}, t = g.type; let lo = null;
  try {
    if (t === 'SphereGeometry' && P.widthSegments > seg) lo = new THREE.SphereGeometry(P.radius, seg, Math.max(6, Math.round(seg * 0.7)), P.phiStart, P.phiLength, P.thetaStart, P.thetaLength);
    else if (t === 'CapsuleGeometry' && (P.radialSegments > seg || P.capSegments > 4)) lo = new THREE.CapsuleGeometry(P.radius, P.height ?? P.length, Math.min(4, P.capSegments), Math.min(seg, P.radialSegments));
    else if (t === 'CylinderGeometry' && P.radialSegments > seg) lo = new THREE.CylinderGeometry(P.radiusTop, P.radiusBottom, P.height, seg, 1, P.openEnded, P.thetaStart, P.thetaLength);
    else if (t === 'TorusGeometry' && P.tubularSegments > seg) lo = new THREE.TorusGeometry(P.radius, P.tube, Math.min(P.radialSegments, 6), seg, P.arc);
  } catch (e) { lo = null; }
  if (lo) { g.computeBoundingBox(); lo.computeBoundingBox(); const a = g.boundingBox, b = lo.boundingBox, sa = a.getSize(V(0, 0, 0)), sb = b.getSize(V(0, 0, 0));
    if (Math.abs(sa.x - sb.x) + Math.abs(sa.y - sb.y) + Math.abs(sa.z - sb.z) > 0.08 * (sa.x + sa.y + sa.z)) lo = null; else lo.translate(...a.getCenter(V(0, 0, 0)).sub(b.getCenter(V(0, 0, 0))).toArray()); }
  LODG.set(key, lo || g); return lo || g;
}
const GHOST_OUT = new THREE.ShaderMaterial({
  uniforms: { thickness: { value: 0.012 }, color: { value: new THREE.Color('#1a5a8a') }, op: { value: 0.5 } },
  vertexShader: `uniform float thickness; void main() { vec4 p = vec4(position, 1.0); vec3 nn = normal;
    #ifdef USE_INSTANCING
      p = instanceMatrix * p; nn = mat3(instanceMatrix) * nn;
    #endif
    vec4 mv = modelViewMatrix * p; vec3 n = normalize(normalMatrix * nn); float d = clamp(-mv.z / 2.6, 0.6, 3.0); mv.xyz += n * thickness * d; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform vec3 color; uniform float op; void main() { gl_FragColor = vec4(color, op); }`, side: THREE.BackSide, transparent: true, depthWrite: false });
function ghostOf(m, g) {
  if (m.isShaderMaterial) { const o = GHOST_OUT.clone(); o.uniforms.op.value = g.op * 0.9; o.uniforms.thickness.value = m.uniforms?.thickness?.value ?? 0.012; return o; }
  const c = m.clone(); c.transparent = true; c.opacity = (m.opacity ?? 1) * g.op; c.depthWrite = false;
  if (c.color && !m.map) c.color = c.color.clone().lerp(new THREE.Color(g.tint || '#bfeaff'), 0.45);
  if (c.emissive) c.emissive = new THREE.Color(g.glow || '#1a4a6a');
  return c;
}
function makeCloner(scene) {
  const sets = [];
  const blobTex = tex(64, 64, (c, W, H) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.6, 'rgba(0,0,0,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  const _m = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _l = new THREE.Matrix4(), _r = new THREE.Matrix4(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), Y = V(0, 1, 0);
  // probe stand-ins (the QA probe sees the copies' heads): a pool of empty groups with an actor record
  const proxies = Array.from({ length: 24 }, (_, i) => { const g = new THREE.Group(), h = new THREE.Object3D(); g.add(h); g.name = 'copia' + i; g.visible = false; g.userData.contact = false;
    Object.defineProperty(g.userData, 'actor', { configurable: true, writable: true, enumerable: false, value: { head: h, R: 0.3, name: 'copia', kind: 'person' } }); scene.add(g); return g; });
  let nProxy = 0;
  const rootOf = (c, s) => { _q.setFromAxisAngle(Y, c.yaw || 0); _s.setScalar(s); _m.compose(c.p, _q, _s); if (c.roll || c.lean) _m.multiply(_r.makeRotationFromEuler(_e.set(c.lean || 0, 0, c.roll || 0))); return _m; };
  function clone(master, max, o = {}) {
    const grp = new THREE.Group(); grp.matrixAutoUpdate = false; scene.add(grp); grp.visible = false;
    const parts = [], seg = o.seg ?? 14, minR = o.minR ?? 0;
    master.root.updateMatrixWorld(true);
    master.root.traverse((m) => {
      if (!m.isMesh) return;
      const g = lodGeo(m.geometry, seg);
      if (minR) { if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius < minR) return; }
      const mat = o.ghost ? ghostOf(m.material, o.ghost) : m.material;
      const im = new THREE.InstancedMesh(g, mat, max); im.frustumCulled = false; im.count = 0;
      im.castShadow = !o.ghost && !o.noShadow && m.castShadow; im.receiveShadow = m.receiveShadow; im.renderOrder = m.renderOrder + (o.ghost ? 3 : 0);
      grp.add(im); parts.push({ src: m, im });
    });
    let blobs = null;
    if (o.blob !== false) { blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#000000', map: blobTex, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, opacity: o.ghost ? 0.35 : 0.9 }), max);
      blobs.frustumCulled = false; blobs.count = 0; blobs.castShadow = blobs.receiveShadow = false; blobs.renderOrder = 1; grp.add(blobs); }
    const S = { master, grp, parts, blobs, list: null, max, o, stamp: -1 };
    const chain = (m) => { for (let p = m; p && p !== master.root; p = p.parent) if (!p.visible) return false; return true; };
    S.update = () => {
      const L = S.list; if (!L) return;
      master.root.updateMatrixWorld(true); _inv.copy(master.root.matrixWorld).invert();
      const n = Math.min(L.length, max), s0 = master.root.scale.x;
      for (const P of parts) {
        if (!chain(P.src)) { P.im.count = 0; continue; }
        _l.multiplyMatrices(_inv, P.src.matrixWorld);
        for (let i = 0; i < n; i++) { const c = L[i]; rootOf(c, c.s ?? s0); _m.multiply(_l); P.im.setMatrixAt(i, _m); }
        P.im.count = n; P.im.instanceMatrix.needsUpdate = true;
      }
      if (blobs) { _q.identity(); let k = 0; for (let i = 0; i < n; i++) { const c = L[i]; if (c.noBlob) continue; const s = (c.s ?? s0) * 1.1; _s.set(s, 1, s * 0.8); _p.set(c.p.x, (c.floor ?? c.p.y) + 0.008, c.p.z); _m.compose(_p, _q, _s); blobs.setMatrixAt(k++, _m); } blobs.count = k; blobs.instanceMatrix.needsUpdate = true; }
    };
    // list: [{ p (world feet), yaw, s, roll, lean, floor, noBlob }]; probe: how many of the first entries the QA probe sees
    S.show = (list, probe = 0) => {
      S.list = list; grp.visible = true;
      if (probe > 0) { master.root.updateMatrixWorld(true); const hw = master.head.getWorldPosition(V(0, 0, 0)).applyMatrix4(_inv.copy(master.root.matrixWorld).invert()), s0 = master.root.scale.x;
        for (let i = 0; i < Math.min(probe, list.length) && nProxy < proxies.length; i++) { const c = list[i], g = proxies[nProxy++]; g.visible = true; g.position.set(0, 0, 0); g.children[0].position.copy(hw).applyMatrix4(rootOf(c, c.s ?? s0)); g.userData.actor.R = 0.42 * (c.s ?? s0); } }
    };
    S.hide = () => { S.list = null; grp.visible = false; };
    sets.push(S); return S;
  }
  // called from scene.onBeforeRender (after the Character life layer), so the copies get this frame's final pose
  const update = () => { for (const S of sets) if (S.list && S.grp.visible) S.update(); };
  const reset = () => { for (const S of sets) S.hide(); for (const g of proxies) g.visible = false; nProxy = 0; };
  return { clone, update, reset };
}

// ---------------------------------------------------------------- the dance (every copy and you do the same 8-beat routine)
// b: the beat clock. Beats 0-3 a step-touch with pumping arms, 4-5 jazz hands with a shimmy, 6-7 a kick each side with the
// hands on the hips. Called after guy(): it overrides the legs (IK), the hips, the torso and the arms. o.k blends it in,
// o.tired 0..1 makes it droopy and small, o.only = 'step' keeps the step-touch.
const _hv = new THREE.Vector3(), _hm = new THREE.Matrix4();
function legsTo(ch, feet, hip, roll = 0, yaw = 0) {
  ch.hips.position.copy(hip); ch.hips.rotation.set(0, yaw, roll); ch.hips.updateMatrix();
  const inv = _hm.copy(ch.hips.matrix).invert();
  for (let i = 0; i < 2; i++) { const f = feet[i], side = i ? 1 : -1, T = _hv.set(f[0], 0.04 + f[1], f[2]).applyMatrix4(inv); T.x -= side * 0.11; ch._legIK(ch.legs[i], T.clone(), f[3] || 0, roll, yaw); }
}
function armSet(ch, side, rx, rz, ex, k = 1) { const a = ch.arms.find((x) => x.side === side); a.sh.rotation.set(lerp(a.sh.rotation.x, rx, k), lerp(a.sh.rotation.y, 0, k), lerp(a.sh.rotation.z, rz, k)); a.el.rotation.set(lerp(a.el.rotation.x, ex, k), 0, 0); }
function dance(ch, b, o = {}) {
  const k = clamp01(o.k ?? 1); if (k <= 0) return;
  const td = clamp01(o.tired || 0), A = 1 - 0.55 * td;
  let cyc = ((b % 8) + 8) % 8; if (o.only === 'step') cyc = cyc % 4;
  const n = Math.floor(cyc), f = cyc - n, arc = Math.sin(PI * f), bounce = 0.5 - 0.5 * Math.cos(2 * PI * f);
  const wStep = 1 - sstep(3.75, 4.0, cyc) + sstep(7.8, 8.0, cyc), wJazz = sstep(3.75, 4.0, cyc) * (1 - sstep(5.75, 6.0, cyc)), wKick = sstep(5.75, 6.0, cyc) * (1 - sstep(7.8, 8.0, cyc));
  const feet = [[-0.11, 0, 0, 0], [0.11, 0, 0, 0]];
  // the step-touch: the foot on the moving side steps out and taps back in (beat even: the left foot)
  const s = n % 2 ? -1 : 1, mv = s < 0 ? 0 : 1;
  let hy = 0.6 - 0.05 * A * (1 - bounce) - 0.03 * td, hx = 0, roll = 0, yaw = 0;
  if (wStep > 0) { feet[mv][0] = s * (0.11 + 0.15 * A * arc) * 1; feet[mv][1] = 0.07 * A * arc * wStep; hx -= s * 0.025 * wStep * A; roll += s * 0.05 * arc * wStep * A; }
  if (wJazz > 0) { hy -= 0.06 * wJazz * A; for (const i of [0, 1]) feet[i][0] = (i ? 1 : -1) * (0.11 + 0.08 * wJazz); yaw += 0.12 * Math.sin(2 * PI * 2 * f) * wJazz * A; }
  if (wKick > 0) { const kk = Math.sin(PI * Math.min(1, f * 1.4)) * wKick * A; feet[mv][2] = 0.36 * kk; feet[mv][1] = 0.28 * kk; feet[mv][0] = s * 0.12; feet[mv][3] = -0.4 * kk; hy -= 0.02 * kk; roll -= s * 0.04 * kk; }
  if (o.legs !== false) {
    const hip = V(lerp(ch.hips.position.x, hx, k), lerp(ch.hips.position.y, hy, k), 0);
    legsTo(ch, feet.map((q, i) => (k < 1 ? [lerp(i ? 0.11 : -0.11, q[0], k), q[1] * k, q[2] * k, (q[3] || 0) * k] : q)), hip, roll * k, yaw * k);
  }
  // torso and head ride the beat
  ch.torso.rotation.x += (0.04 + 0.05 * td) * k; ch.torso.rotation.y += (0.18 * Math.sin(PI * cyc) * wStep * A + yaw * 1.5) * k; ch.torso.rotation.z += (-roll * 0.8 + 0.08 * Math.sin(2 * PI * 2 * f) * wJazz * A) * k;
  ch.head.rotation.z += (0.12 * Math.sin(PI * cyc) * A * (wStep + wKick) - 0.06 * td) * k; ch.head.rotation.x += (0.06 * (1 - bounce) * A + 0.18 * td) * k;
  // arms: step = cross-lateral pumps (elbows bent, fists at shoulder height); jazz = up and out, wiggling; kick = hands on hips
  const sR = Math.sin(PI * cyc);
  for (const side of [-1, 1]) {
    const out = side, pump = Math.max(0, side < 0 ? sR : -sR), back = Math.max(0, side < 0 ? -sR : sR);
    let rx = (-1.25 * pump + 0.35 * back) * A + 0.1 * td, rz = out * (0.32 + 0.12 * pump) , ex = -0.7 - 0.85 * pump * A;
    rx = rx * wStep + (-0.35) * wJazz + 0.25 * wKick; rz = rz * wStep + out * (2.15 + 0.15 * Math.sin(2 * PI * 4 * f)) * A * wJazz + out * 0.65 * wKick; ex = ex * wStep + (-0.35 - 0.25 * Math.sin(2 * PI * 4 * f + side)) * wJazz + -1.9 * wKick;
    if (td > 0) { rz = lerp(rz, out * 0.2, td * 0.5); ex = lerp(ex, -0.3, td * 0.4); }
    armSet(ch, side, rx, rz, ex, k);
  }
}
// packing at the belt: reach down and forward to the belt, pick a sweet, turn and drop it in the box at the side (2 s cycle)
function pack(ch, t, o = {}) {
  const ph = ((t * 0.5 + (o.off || 0)) % 1 + 1) % 1, reachK = Math.sin(PI * clamp01(ph / 0.45)), turnK = sstep(0.45, 0.65, ph) * (1 - sstep(0.85, 1, ph));
  ch.torso.rotation.x += 0.35 * reachK; ch.torso.rotation.y += -0.5 * turnK; ch.head.rotation.x += 0.25 * reachK - 0.1 * turnK; ch.head.rotation.y += -0.3 * turnK;
  armSet(ch, -1, -1.1 * reachK - 0.6 * turnK, -0.3 - 0.4 * turnK, -0.5 - 0.6 * turnK); armSet(ch, 1, -1.1 * reachK - 0.3, 0.3, -0.5 - 0.5 * reachK);
  const hy = 0.6 - 0.04 * reachK; legsTo(ch, [[-0.13, 0, 0, 0], [0.13, 0, -0.05, 0]], V(0, hy, 0), 0, -0.2 * turnK);
  return { reachK, turnK, ph };
}
// singing: an open mouth that swells on the long notes; round on the «uuh»
const singMouth = (t, k = 1) => k * (0.55 + 0.4 * Math.abs(Math.sin(t * 2.6)) * (0.7 + 0.3 * Math.sin(t * 7.3)));
const singRound = (t) => 0.5 + 0.5 * Math.sin(t * 1.9);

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
    else if (kind === 'smoke') { c.fillStyle = 'rgba(244,244,248,0.85)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 16, 0, 7); c.fill(); } }
    else if (kind === 'impact') burst(8, 26, 60, '#fff4a8');
    else if (kind === 'heart') { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'drop') { c.fillStyle = '#eaf8ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(100, 74, 64, 112); c.quadraticCurveTo(28, 74, 64, 14); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2a6a9a'; c.stroke(); }
    else if (kind === 'note') txt('♪', '#ffd43b', 96);
    else if (kind === 'note2') txt('♫', '#ff8ab8', 92);
    else if (kind === 'note3') txt('♪', '#7ae0bc', 96);
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(40, 30, 48, 68); }
    else if (kind === 'ray') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.0)'); g.addColorStop(0.3, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(44, 0, 40, H); }
    else if (kind === 'dust') soft(30, 0.9);
    else if (kind === 'ring') { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 10; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); }
    else if (kind === 'shh') { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(64, 60, 58, 40, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(40, 92); c.lineTo(30, 118); c.lineTo(62, 98); c.fill(); c.font = `900 40px "DejaVu Sans"`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SHH', 64, 62); }
    else if (kind === 'x2') { c.fillStyle = '#ffd43b'; c.beginPath(); c.arc(64, 64, 56, 0, 7); c.fill(); c.stroke(); c.font = `900 60px "DejaVu Sans"`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('×2', 64, 68); }
  });
}

// ---------------------------------------------------------------- props
function makeCRT(tx, o = {}) { const w = o.w ?? 0.62, h = o.h ?? 0.5, d = o.d ?? 0.5, col = o.col || '#d4ccb8', g = new THREE.Group();
  g.add(rbox(w, h, d * 0.55, 0.04, col, 0, h / 2, -d * 0.27, 0.012)); g.add(rbox(w * 0.72, h * 0.72, d * 0.5, 0.06, col, 0, h * 0.5, -d * 0.7, 0.012));
  g.add(box(w * 0.88, h * 0.82, 0.02, '#26262a', 0, h * 0.53, 0.005, 0.004));
  const scr = plane(w * 0.78, h * 0.68, new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), 0, h * 0.535, 0.018); g.add(scr);
  { const led = mesh(new THREE.SphereGeometry(0.009, 8, 6), glowMat('#3aff6a'), { cast: false }); led.position.set(-w * 0.38, h * 0.07, 0.012); g.add(led); }
  g.userData.screen = scr; return g; }
// a 2005 flat panel on a foot: origin at the foot, screen to +z
function makeLCD(tx, w = 0.9, h = 0.56, col = '#2a2a30') { const g = new THREE.Group();
  g.add(cylM(0.16, 0.18, 0.03, col, 0, 0.015, 0, 0.006, 20)); g.add(box(0.06, 0.32, 0.04, col, 0, 0.18, -0.02, 0.004));
  g.add(rbox(w + 0.06, h + 0.06, 0.06, 0.02, col, 0, 0.3 + h / 2, 0, 0.01));
  const scr = plane(w, h, new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), 0, 0.3 + h / 2, 0.032); g.add(scr);
  g.userData.screen = scr; return g; }
function makeHeadphones(col = '#2a2a30', pad = '#c8322a') { const g = new THREE.Group();
  g.add(outline(mesh(new THREE.TorusGeometry(0.46, 0.035, 8, 30, PI), toonMat(col)), 0.006));
  for (const s of [-1, 1]) { const cup = cylM(0.15, 0.15, 0.11, col, s * 0.47, -0.03, 0, 0.008, 18); cup.rotation.z = PI / 2; g.add(cup); const pd = cylM(0.11, 0.11, 0.03, pad, s * 0.53, -0.03, 0, 0.004, 18); pd.rotation.z = PI / 2; g.add(pd); }
  return g; }
// a vintage studio microphone on a stand (origin at the floor), capsule at y
function makeMicStand(h = 1.5, o = {}) { const g = new THREE.Group(), met = toonMat('#9aa2aa'), dk = toonMat('#2a2a30');
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2, l = cylM(0.015, 0.015, 0.42, dk, Math.sin(a) * 0.17, 0.08, Math.cos(a) * 0.17, 0.004, 6); l.rotation.set(Math.cos(a) * 1.2, 0, -Math.sin(a) * 1.2); g.add(l); }
  g.add(cylM(0.018, 0.018, h, met, 0, h / 2, 0, 0.004, 8));
  const head = new THREE.Group(); head.position.y = h + 0.12; g.add(head);
  head.add(outline(mesh(new THREE.CapsuleGeometry(0.07, 0.14, 6, 14), toonMat('#c8ccd4')), 0.008));
  for (let k = -2; k <= 2; k++) { const r = mesh(new THREE.TorusGeometry(0.072, 0.006, 4, 18), dk, { cast: false }); r.rotation.x = PI / 2; r.position.y = k * 0.04; head.add(r); }
  head.add(cylM(0.05, 0.05, 0.04, dk, 0, -0.15, 0, 0.004, 12));
  if (o.pop) { const pf = new THREE.Group(); pf.position.set(0, h + 0.12, 0.2); g.add(pf); const ring = outline(mesh(new THREE.TorusGeometry(0.13, 0.012, 6, 24), dk), 0.004); pf.add(ring);
    pf.add(mesh(new THREE.CircleGeometry(0.125, 24), new THREE.MeshBasicMaterial({ color: '#1a1a1e', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }), { cast: false })); }
  g.userData.head = head; return g; }
// the clapper slate: board + hinged stick (stick group rotation.z opens it); origin at the bottom centre, face to +z
function makeSlate(tx) { const g = new THREE.Group();
  g.add(rbox(0.5, 0.36, 0.025, 0.01, toonMat('#ffffff', { map: tx }), 0, 0.18, 0, 0.006));
  const st = new THREE.Group(); st.position.set(-0.25, 0.37, 0); g.add(st);
  const stick = rbox(0.52, 0.07, 0.03, 0.008, toonMat('#ffffff', { map: tex(256, 32, slateStickDraw) }), 0.26, 0.035, 0.002, 0.005); st.add(stick);
  g.add(rbox(0.52, 0.06, 0.028, 0.008, toonMat('#ffffff', { map: tex(256, 32, slateStickDraw) }), 0.0, 0.335, 0, 0.005));
  g.userData.stick = st; return g; }
function makeMug(label, col = '#ffffff', s = 1) { const g = new THREE.Group();
  const lt = tex(256, 128, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); if (label) { fitLetter(c, label, W * 0.5, H * 0.55, W * 0.4, H * 0.62, '#e8327a'); } });
  const body = outline(mesh(new THREE.CylinderGeometry(0.07 * s, 0.065 * s, 0.16 * s, 24, 1, true), toonMat('#ffffff', { map: lt, side: THREE.DoubleSide })), 0.006 * s); body.position.y = 0.08 * s; body.rotation.y = -PI / 2; g.add(body);
  g.add(cylM(0.065 * s, 0.065 * s, 0.01 * s, col, 0, 0.005 * s, 0, 0.003 * s, 20));
  g.add(cylM(0.06 * s, 0.06 * s, 0.01 * s, '#5a2a14', 0, 0.14 * s, 0, 0, 20));
  const h = outline(mesh(new THREE.TorusGeometry(0.04 * s, 0.012 * s, 8, 16, PI * 1.2), toonMat(col)), 0.004 * s); h.position.set(0.075 * s, 0.085 * s, 0); h.rotation.z = -PI * 0.6; g.add(h);
  return g; }
function makeMegaphone() { const g = new THREE.Group();
  const cone = outline(mesh(new THREE.CylinderGeometry(0.16, 0.05, 0.42, 20, 1, true), toonMat('#f4f0e8', { side: THREE.DoubleSide })), 0.008); cone.rotation.x = PI / 2; cone.position.z = 0.22; g.add(cone);
  const band = mesh(new THREE.CylinderGeometry(0.163, 0.163, 0.05, 20, 1, true), toonMat('#e8323a', { side: THREE.DoubleSide })); band.rotation.x = PI / 2; band.position.z = 0.41; g.add(band);
  g.add(box(0.05, 0.14, 0.05, '#2a2a30', 0, -0.08, 0.04, 0.004)); return g; }
function makeGuitar(col = '#e8323a') { const g = new THREE.Group();   // body in the xy plane, neck along +x, origin at the body centre
  const sh = new THREE.Shape(); sh.moveTo(-0.2, -0.16); sh.quadraticCurveTo(-0.3, 0, -0.2, 0.14); sh.quadraticCurveTo(-0.12, 0.22, -0.02, 0.12); sh.quadraticCurveTo(0.08, 0.2, 0.14, 0.12); sh.lineTo(0.1, 0.04); sh.quadraticCurveTo(0.2, -0.02, 0.12, -0.14); sh.quadraticCurveTo(0, -0.24, -0.2, -0.16);
  const b = outline(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }), toonMat(col)), 0.008); b.position.z = -0.025; g.add(b);
  g.add(box(0.12, 0.09, 0.012, '#f4f0e8', -0.06, -0.04, 0.035, 0.003));
  g.add(box(0.56, 0.045, 0.03, '#6a4a2a', 0.36, 0.01, 0.015, 0.004)); g.add(box(0.12, 0.07, 0.025, '#1a1a1e', 0.68, 0.02, 0.015, 0.004));
  for (let i = 0; i < 4; i++) g.add(box(0.7, 0.003, 0.003, '#e8e8f0', 0.28, -0.012 + i * 0.008, 0.04, 0));
  return g; }
function makeAmp(o = {}) { const g = new THREE.Group(), w = o.w ?? 0.7, h = o.h ?? 0.6;
  g.add(rbox(w, h, 0.34, 0.03, '#1e1e22', 0, h / 2, 0, 0.01));
  g.add(plane(w * 0.86, h * 0.62, toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#3a3a3e'; c.fillRect(0, 0, W, H); c.fillStyle = '#2a2a2e'; for (let i = 0; i < 8; i++) c.fillRect(0, i * 8, W, 4); }, 2, 2) }), 0, h * 0.4, 0.172));
  g.add(box(w * 0.9, h * 0.16, 0.02, '#c8a24a', 0, h * 0.84, 0.17, 0.004));
  for (let k = 0; k < 5; k++) g.add(cylM(0.018, 0.018, 0.03, '#f4f0e8', -w * 0.34 + k * w * 0.13, h * 0.84, 0.19, 0.003, 10).rotateX(PI / 2));
  return g; }

// ================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { fac: V(0, 0, 0), blue: V(400, 0, 0), back: V(-400, 0, 0), chair: V(0, 0, 400), fx: V(400, 0, 400), reh: V(-400, 0, 400), rock: V(0, 0, -400), rec: V(400, 0, -400), pay: V(-400, 0, -400), split: V(800, 0, 0) };
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  Object.assign(O, { facD: O.fac, facE: O.fac, blueW: O.blue });
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, place, cast, seatY, holdIn, holdBoth, handsToFace, clap, crossArms, chin, scratchHead, handOf } = P;
  const at = (set, x, y, z) => W3(set, x, y, z);

  // ---------------------------------------------------------------- effects: sprites, dynamic canvases, props
  const TEX = Object.fromEntries(['star', 'excl', 'q', 'glow', 'spark', 'smoke', 'impact', 'heart', 'drop', 'note', 'note2', 'note3', 'conf', 'ray', 'dust', 'ring', 'shh', 'x2'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 320 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || o.map || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? true; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.sx) s.scale.x = size * o.sx; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const ad = (p, o) => { p.add(o); return o; };
  // notes flying up from a point (a singer): n notes, rate hz, spread
  const notes = (c, P0, t0, o = {}) => { if (c.t < t0) return; const n = o.n ?? 5, s = o.s ?? 0.26;
    for (let i = 0; i < n; i++) { const a = ((c.t - t0) * (o.hz ?? 0.7) + i / n) % 1, side = hash(i, 3) > 0.5 ? 1 : -1;
      spr(['note', 'note2', 'note3'][i % 3], P0.clone().add(V(side * (0.15 + 0.5 * a) * (o.w ?? 1), a * (o.h ?? 1.3), 0.1 * Math.sin(i))), s * Math.sin(PI * Math.min(1, a * 1.3)) * (0.8 + 0.4 * hash(i, 2)), { rot: 0.4 * Math.sin(c.t * 4 + i) }); } };
  const sparkle = (c, P0, t0, o = {}) => { const a = c.t - t0; if (a < 0 || a > (o.dur ?? 0.6)) return; const n = o.n ?? 8, R = o.r ?? 0.5, k = 1 - a / (o.dur ?? 0.6);
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 7); spr(i % 2 ? 'spark' : 'star', P0.clone().add(V(Math.cos(ang) * R * (0.4 + a * 2), Math.sin(ang) * R * (0.4 + a * 2) * 0.8, 0.05)), (o.s ?? 0.16) * k * (0.7 + 0.5 * hash(i, 8)), { rot: ang + a * 4, add: !!o.add }); } };

  // ---------------------------------------------------------------- the copies (InstancedMesh) and the probe stand-ins
  const CL = makeCloner(scene);
  {
    const prev = scene.onBeforeRender;
    scene.onBeforeRender = function (r, sc, cam, tg) { if (typeof prev === 'function') prev.call(this, r, sc, cam, tg); if (cam === ctx.camera) CL.update(); };
  }

  // ================================================================ 1. the sweet factory (generic)
  const FAC = {};
  {
    const g = G.fac;
    g.add(flat(52, 48, toonMat('#ffffff', { map: rtex(256, 256, tileDraw('#f4eee0', '#d2d4c4', 4), 13, 12) }), 0, 0, -2));
    for (const z of [1.45, 2.55]) g.add(flat(32, 0.16, '#ff8ab8', 0, 0.013, z));
    const wallT = rtex(256, 256, concreteDraw('#efe0cc', 3), 8, 3);
    const back = mesh(new THREE.BoxGeometry(52, 15, 0.5), toonMat('#ffffff', { map: wallT })); back.position.set(0, 7.5, -24.3); g.add(back);
    g.add(box(52, 1.4, 0.1, '#ff8ab8', 0, 0.9, -24.0, 0.01)); g.add(box(52, 0.2, 0.12, '#7ad0b0', 0, 1.7, -23.98, 0.006));
    for (const s of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(0.5, 15, 48), toonMat('#ffffff', { map: wallT })); w.position.set(s * 25.5, 7.5, -2); g.add(w); g.add(box(0.1, 1.4, 48, '#ff8ab8', s * 25.2, 0.9, -2, 0.01)); }
    const winM = FAC.winM = new THREE.MeshBasicMaterial({ map: tex(64, 128, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#cfeeff'); gr.addColorStop(1, '#fff2d8'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }), toneMapped: false, fog: false });
    for (let i = 0; i < 6; i++) { const x = -17.5 + i * 7; g.add(plane(3.2, 5.4, winM, x, 8.6, -24.02)); for (const dx of [-1.62, 0, 1.62]) g.add(box(0.14, 5.6, 0.14, '#4a5a6a', x + dx, 8.6, -23.98, 0.006)); for (const dy of [-2.7, -0.9, 0.9, 2.7]) g.add(box(3.4, 0.12, 0.14, '#4a5a6a', x, 8.6 + dy, -23.98, 0.006)); }
    // the catwalk (deck top at y 1.66, z -3..-1), its rails, columns and stairs
    const deck = mesh(new THREE.BoxGeometry(30, 0.12, 2), toonMat('#ffffff', { map: rtex(128, 128, gratingDraw, 15, 1) })); deck.position.set(0, 1.6, -2); g.add(outline(deck, 0.012));
    g.add(box(30, 0.16, 0.05, '#ffd43b', 0, 1.74, -1.0, 0.006)); g.add(box(30, 0.16, 0.05, '#ffd43b', 0, 1.74, -3.0, 0.006));
    const railM = toonMat('#f2b42a');
    const hRail = (y, z) => { const r = cylM(0.03, 0.03, 30, railM, 0, y, z, 0.006, 8); r.rotation.z = PI / 2; g.add(r); };
    hRail(2.38, -1.02); hRail(2.62, -2.98); hRail(2.15, -2.98);
    for (let x = -15; x <= 15.01; x += 2.5) { g.add(cylM(0.025, 0.025, 0.72, railM, x, 2.02, -1.02, 0.004, 8)); g.add(cylM(0.025, 0.025, 0.96, railM, x, 2.14, -2.98, 0.004, 8)); }
    for (const x of [-14, -9, -4.5, 0, 4.5, 9, 14]) { g.add(cylM(0.1, 0.12, 1.55, '#5a6a7a', x, 0.78, -2, 0.008, 12)); g.add(box(0.5, 0.06, 0.5, '#5a6a7a', x, 0.03, -2, 0.004)); }
    for (let i = 0; i < 8; i++) g.add(box(0.36, 0.06, 1.6, '#8a929a', 15.2 + i * 0.3, 1.66 - (i + 1) * 0.205, -2, 0.006));
    { const r = cylM(0.03, 0.03, 3.0, railM, 16.4, 1.4, -1.2, 0.004, 8); r.rotation.z = 0.68 + PI / 2; g.add(r); }
    // conveyor belts (top at y 0.82): two in front of the catwalk, four behind it; the belt texture scrolls (frame)
    FAC.beltT = rtex(128, 64, beltDraw, 12, 1);
    FAC.belts = [4.6, -6.5, -10.5, -14.5, -18.5];
    for (const z of FAC.belts) {
      const x0 = -12.5, x1 = 12.5, L = x1 - x0;
      g.add(flat(L, 0.9, toonMat('#ffffff', { map: FAC.beltT }), 0, 0.84, z));
      for (const s of [-1, 1]) g.add(box(L + 0.3, 0.16, 0.08, '#6ac8a4', 0, 0.8, z + s * 0.5, 0.006));
      for (let x = x0; x <= x1 + 0.01; x += 2.5) for (const s of [-1, 1]) g.add(box(0.08, 0.74, 0.08, '#5a6a7a', x, 0.37, z + s * 0.42, 0.004));
      for (const x of [x0, x1]) { const r = cylM(0.11, 0.11, 0.96, '#9aa2aa', x, 0.76, z, 0.006, 14); r.rotation.x = PI / 2; g.add(r); }
      // a pink wrapping tunnel over the middle with a porthole, and a hopper at the left end
      const hood = rbox(2.4, 1.0, 1.3, 0.16, '#ff8ab8', 3.5, 1.32, z, 0.012); g.add(hood);
      g.add(box(2.3, 0.5, 0.06, '#5a1a3a', 3.5, 1.05, z + 0.66, 0.004));
      g.add(ball(0.17, glowMat('#ffe0f0'), 3.5, 1.5, z + 0.62, 0.008, 16));
      const hop = cylM(0.7, 0.25, 0.8, '#7ad0b0', -11.6, 1.7, z, 0.012, 20); g.add(hop); g.add(cylM(0.72, 0.72, 0.08, '#4aa888', -11.6, 2.1, z, 0.006, 20));
      // the wrapper press at the right end (its piston bobs, frame)
      g.add(rbox(1.5, 1.6, 1.3, 0.1, '#ffd43b', 12.9, 0.8, z, 0.012)); g.add(box(1.2, 0.5, 0.05, '#3a2a1a', 12.9, 1.0, z + 0.66, 0.004));
    }
    // the moving sweets on the belts (one InstancedMesh for the wrapped bodies, one for the twisted ends)
    const nPer = 16, nC = nPer * FAC.belts.length;
    const cBody = new THREE.SphereGeometry(0.11, 12, 8); cBody.scale(1.3, 0.8, 0.85);
    const e1 = new THREE.ConeGeometry(0.07, 0.1, 8); e1.rotateZ(PI / 2); e1.translate(0.19, 0, 0); const e2 = new THREE.ConeGeometry(0.07, 0.1, 8); e2.rotateZ(-PI / 2); e2.translate(-0.19, 0, 0);
    FAC.candy = new THREE.InstancedMesh(cBody, toonMat('#ffffff'), nC); FAC.ends = new THREE.InstancedMesh(mergeGeometries([e1, e2]), toonMat('#ffffff'), nC);
    const cc = ['#ff7aa8', '#ffd43b', '#7ae0bc', '#8ab8ff', '#ff9a5a', '#c89aff'], col = new THREE.Color();
    for (let i = 0; i < nC; i++) { col.set(cc[Math.floor(hash(i, 4) * cc.length)]); FAC.candy.setColorAt(i, col); FAC.ends.setColorAt(i, col.offsetHSL(0, 0, 0.12)); }
    for (const m of [FAC.candy, FAC.ends]) { m.frustumCulled = false; m.castShadow = false; g.add(m); }
    const _m4 = new THREE.Matrix4();
    FAC.tick = (t) => { FAC.beltT.offset.x = -t * 0.24; let k = 0;
      FAC.belts.forEach((z, b) => { for (let i = 0; i < nPer; i++) { const x = -12.3 + ((i * 1.55 + t * 0.5 + b * 0.7) % 24.6); _m4.makeRotationY(0.3 * Math.sin(i * 2.3 + b)); _m4.setPosition(x, 0.92, z + 0.18 * Math.sin(i * 1.7 + b)); FAC.candy.setMatrixAt(k, _m4); FAC.ends.setMatrixAt(k, _m4); k++; } });
      FAC.candy.instanceMatrix.needsUpdate = true; FAC.ends.instanceMatrix.needsUpdate = true;
      for (const p of FAC.pistons) p.position.y = 1.85 + 0.18 * Math.max(0, Math.sin(t * 6 + p.userData.ph)); };
    FAC.pistons = FAC.belts.map((z, i) => { const p = cylM(0.12, 0.12, 0.7, '#9aa2aa', 12.9, 1.85, z, 0.006, 12); p.userData.ph = i * 1.3; g.add(p); return p; });
    // tanks with glowing portholes, copper pipes (some candy-striped), trusses and hanging lamps
    const copper = toonMat('#d0844e'), stripe = toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#fff4f4'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8323a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W * 0.5, 0); c.lineTo(0, H * 0.5); c.fill(); c.beginPath(); c.moveTo(W, 0); c.lineTo(W, H * 0.5); c.lineTo(W * 0.5, H); c.lineTo(0, H); c.closePath(); c.fill(); }, 1, 6) });
    for (const [x, col2] of [[-19.5, '#d0844e'], [-15.2, '#7ad0b0'], [15.2, '#d0844e'], [19.5, '#ff8ab8']]) {
      const z = -21.2; g.add(cylM(1.8, 1.8, 6.5, col2, x, 3.25, z, 0.02, 32)); { const d = ball(1.8, col2, x, 6.5, z, 0.02, 28); d.scale.set(1, 0.4, 1); g.add(d); }
      for (const y of [1.0, 3.2, 5.4]) { const r = mesh(new THREE.TorusGeometry(1.82, 0.06, 6, 40), toonMat('#5a4a3a')); r.rotation.x = PI / 2; r.position.set(x, y, z); g.add(r); }
      const port = ball(0.36, glowMat('#ffb0d8'), x, 3.8, z + 1.66, 0.012, 20); port.scale.z = 0.35; g.add(port);
      const rim = mesh(new THREE.TorusGeometry(0.4, 0.06, 8, 24), toonMat('#3a3a40')); rim.position.set(x, 3.8, z + 1.76); g.add(rim);
      g.add(cylM(0.16, 0.16, 0.04, '#f4f0e8', x + 0.9, 2.3, z + 1.58, 0.006, 16).rotateX(PI / 2));
    }
    for (const [y, z, m] of [[8.6, -20.4, copper], [9.8, -12.5, stripe], [10.4, -5.5, copper]]) { const p = cylM(0.22, 0.22, 46, m, 0, y, z, 0.012, 14); p.rotation.z = PI / 2; g.add(p); }
    for (const x of [-15.2, 15.2]) { g.add(cylM(0.18, 0.18, 2.4, copper, x, 7.6, -20.4, 0.01, 12)); }
    for (const z of FAC.belts.slice(1)) g.add(cylM(0.12, 0.12, 8.2, stripe, 3.5, 6.0, z, 0.008, 12));
    for (const z of [-20, -12, -4, 4]) { const tr = box(50, 0.3, 0.3, '#6a7a8a', 0, 12.2, z, 0.008); g.add(tr); }
    for (let i = 0; i < 6; i++) for (const z of [-14, -4, 4]) { const x = -15 + i * 6; g.add(cylM(0.015, 0.015, 2.4, '#2a2a30', x, 11.0, z, 0, 6)); const sh = cylM(0.12, 0.55, 0.4, '#3a6a5a', x, 9.7, z, 0.008, 16); g.add(sh); g.add(ball(0.16, glowMat('#fff2c8'), x, 9.48, z, 0, 12)); }
    // stacks of sweet cartons and signs (generic)
    const cart = [0, 1, 2, 3].map((k) => toonMat('#ffffff', { map: tex(128, 128, cartonDraw(['#ffffff', '#fff0d8', '#e8f8f0', '#fff4c8'][k], k)) }));
    for (const [x, z, n] of [[-21, 2, 4], [-21, -1.5, 3], [21, 1, 5], [20.5, -6, 3], [-20.5, -9, 4], [21, -12, 2]]) for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const b = mesh(new THREE.BoxGeometry(1.0, 0.8, 1.0), cart[(i + j + Math.round(x)) & 3]); b.position.set(x + j * 1.02 - 0.5, 0.4 + i * 0.81, z + 0.05 * Math.sin(i * 3 + j)); b.rotation.y = 0.06 * Math.sin(i * 7 + j); g.add(outline(b, 0.01)); }
    const sg1 = tex(512, 128, signDraw('SECCIÓN 3 · ENVOLTURA', '#3ac896', '#ffffff')), sg2 = tex(512, 128, signDraw('¡CUIDADO! CINTA EN MARCHA', '#ffd43b', '#111111'));
    g.add(box(5.2, 1.3, 0.1, '#ffffff', 0, 6.2, -23.9, 0.01)); g.add(plane(5.0, 1.2, toonMat('#ffffff', { map: sg1 }), 0, 6.2, -23.84));
    { const s2 = plane(3.6, 0.9, toonMat('#ffffff', { map: sg2 }), -24.9, 3.2, -4); s2.rotation.y = PI / 2; g.add(s2); }
    // the empty microphone in the spotlight (secret!): mic, a beam and a pool of light on the floor
    FAC.mic = makeMicStand(1.15); FAC.mic.position.set(0, 0, 0.9); g.add(FAC.mic);
    const beamT = tex(64, 128, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0.15)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); });
    FAC.beam = mesh(new THREE.ConeGeometry(1.5, 9, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c8', map: beamT, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }), { cast: false });
    FAC.beam.position.set(0, 4.5, 0.9); g.add(FAC.beam);
    FAC.pool = flat(3.2, 3.2, new THREE.MeshBasicMaterial({ map: TEX.glow, color: '#fff2c8', transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), 0, 0.02, 0.9); g.add(FAC.pool); FAC.pool.scale.setScalar(0.55);
    FAC.lamp = cylM(0.3, 0.45, 0.6, '#2a2a30', 0, 9.3, 0.9, 0.01, 16); FAC.lamp.castShadow = false; g.add(FAC.lamp);
    FAC.spot = new THREE.SpotLight('#ffe6b8', 0, 0, 0.2, 0.6, 0); FAC.spot.position.set(0, 9.0, 0.9); FAC.spot.target.position.set(0, 0, 0.9); FAC.spot.castShadow = false; g.add(FAC.spot); g.add(FAC.spot.target); FAC.spot.visible = false;
    // steam puffs from the press vents are sprites (frame)
  }
  const facSteam = (c) => { for (const [x, z, ph] of [[12.9, 4.6, 0], [12.9, -6.5, 1.3], [-11.6, -10.5, 2.1], [12.9, -14.5, 0.7]]) for (let i = 0; i < 3; i++) { const a = ((c.t * 0.45 + i / 3 + ph) % 1); spr('smoke', W3('fac', x + 0.3 * Math.sin(i + ph), 2.0 + a * 2.4, z), (0.5 + a * 1.1), { op: 0.55 * Math.sin(PI * a), rot: i + a }); } };

  // ================================================================ 2. the blue-screen stage (2004)
  const BLU = {};
  {
    const g = G.blue, blueM = toonMat('#2c66d8', { side: THREE.DoubleSide });
    // the cyc: floor (z 7 .. -7.8), a curved cove and the back wall up to y 7, as one bent plane; a flat left wall
    const F0 = 14.8, R = 1.2, ARC = R * PI / 2, WALL = 6.0, LEN = F0 + ARC + WALL, cg = new THREE.PlaneGeometry(26, LEN, 1, 48), pp = cg.attributes.position;
    for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), s = pp.getY(i) + LEN / 2; let y, z;
      if (s < F0) { y = 0; z = 7 - s; } else if (s < F0 + ARC) { const a = (s - F0) / R; y = R - R * Math.cos(a); z = 7 - F0 - R * Math.sin(a); } else { y = R + (s - F0 - ARC); z = 7 - F0 - R; }
      pp.setXYZ(i, x, y, z); }
    cg.computeVertexNormals(); g.add(mesh(cg, blueM, { cast: false }));
    { const lw = plane(16, 7.2, blueM, -9, 3.6, -1); lw.rotation.y = PI / 2; g.add(lw); }
    BLU.cycTop = box(26.2, 0.3, 0.3, '#3a3a40', 0, 7.2, -9.1, 0.008); g.add(BLU.cycTop);
    { const fw = plane(40, 14, toonMat('#24242e'), 0, 7, 15); fw.rotation.y = PI; g.add(fw);
      g.add(box(30, 0.25, 0.25, '#4a4a52', 0, 6.4, 12.5, 0.008)); g.add(box(30, 0.25, 0.25, '#4a4a52', 0, 6.9, 12.5, 0.008));
      for (let i = 0; i < 8; i++) { const x = -10.5 + i * 3; const can = cylM(0.26, 0.32, 0.55, '#141418', x, 6.0, 12.5, 0.01, 14); can.rotation.x = 0.7; g.add(can); g.add(ball(0.18, glowMat(i % 3 ? '#ffe6b0' : '#ffd0e8'), x, 5.85, 12.28, 0, 10)); }
      for (const [x, w, h, ry] of [[-6.5, 3.2, 4.6, 0.15], [-3.4, 2.6, 4.0, -0.1], [5.2, 3.6, 4.8, -0.2]]) { const f = box(w, h, 0.12, '#3a3630', x, h / 2, 13.6, 0.01); f.rotation.y = ry; g.add(f); const br = box(0.1, h * 0.9, 0.1, '#6a5a44', x, h * 0.45, 13.1, 0.004); br.rotation.x = -0.35; g.add(br); }
      g.add(box(1.6, 2.6, 0.1, '#3a3a40', 1.2, 1.3, 14.9, 0.008)); g.add(plane(1.4, 2.4, glowMat('#ffd9a0'), 1.2, 1.25, 14.82).rotateY(PI));
      g.add(box(0.9, 0.34, 0.08, '#0e3a1e', 1.2, 2.95, 14.85, 0.004)); g.add(plane(0.84, 0.28, new THREE.MeshBasicMaterial({ map: tex(160, 54, signDraw('SALIDA', '#1aa04a', '#ffffff')), toneMapped: false }), 1.2, 2.95, 14.8).rotateY(PI)); }
    // the dark studio round it: concrete floor, black walls, a lighting grid with lamps and softboxes
    g.add(flat(60, 60, toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#3a3a40', 9), 10, 10) }), 0, -0.01, 0));
    for (const [x, z, ry, w] of [[0, -16, 0, 40], [-16, 0, PI / 2, 40], [16, 0, -PI / 2, 40]]) { const wl = plane(w, 14, toonMat('#1a1a20'), x, 7, z); wl.rotation.y = ry; g.add(wl); }
    for (const z of [-6, -1, 4]) { const b = box(22, 0.16, 0.16, '#5a5a62', 0, 8.2, z, 0.006); g.add(b); }
    for (const x of [-8, 0, 8]) g.add(box(0.16, 0.16, 14, '#5a5a62', x, 8.25, -1, 0.006));
    for (let i = 0; i < 5; i++) for (const z of [-6, -1, 4]) { const x = -8 + i * 4; const can = cylM(0.18, 0.22, 0.4, '#1a1a1e', x, 7.75, z, 0.008, 14); can.rotation.x = z > 0 ? -0.7 : 0.7; g.add(can); g.add(ball(0.12, glowMat('#fff6e0'), x, 7.6, z + (z > 0 ? -0.15 : 0.15), 0, 10)); }
    // softboxes on stands, C-stands with flags, cables
    for (const [x, z, ry] of [[7.5, 3.2, -0.9], [-7.6, 4.6, 0.85], [8.6, -3.5, -1.3]]) { const sb = new THREE.Group(); sb.position.set(x, 0, z); sb.rotation.y = ry; g.add(sb);
      sb.add(cylM(0.03, 0.03, 2.4, '#2a2a30', 0, 1.2, 0, 0.004, 8)); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2, l = cylM(0.02, 0.02, 0.8, '#2a2a30', Math.sin(a) * 0.3, 0.2, Math.cos(a) * 0.3, 0.003, 6); l.rotation.set(Math.cos(a) * 1.0, 0, -Math.sin(a) * 1.0); sb.add(l); }
      sb.add(box(1.2, 0.9, 0.5, '#1e1e22', 0, 2.6, -0.2, 0.01)); sb.add(plane(1.1, 0.8, glowMat('#fffaf0'), 0, 2.6, 0.06)); }
    for (const [x, z] of [[-6.2, 6.5], [6.6, 6.0]]) { g.add(cylM(0.025, 0.025, 2.0, '#6a6a72', x, 1.0, z, 0.004, 8)); const fl = box(0.9, 0.7, 0.03, '#111114', x + 0.4, 2.1, z, 0.006); fl.rotation.y = 0.5; g.add(fl); }
    { const curve = new THREE.CatmullRomCurve3([V(8.6, 0.03, -3.5), V(6, 0.03, 0), V(7, 0.03, 4), V(4, 0.03, 8)]); g.add(mesh(new THREE.TubeGeometry(curve, 40, 0.025, 6), toonMat('#111114'), { cast: false })); }
    // floor marks: one merged quad per mark, numbers from an atlas (1..63); the shots show the first n (draw range)
    const atlas = tex(1024, 1024, (c, W, H) => { for (let i = 0; i < 64; i++) { const cx = (i % 8) * 128, cy = Math.floor(i / 8) * 128; c.save(); c.translate(cx, cy); markDraw(i + 1, i < 3 ? '#ffd43b' : ['#ffd43b', '#ff8ab8', '#7ae0bc'][i % 3])(c, 128, 128); c.restore(); } });
    const marks = [];
    for (let r = 0; r < 7; r++) for (let k = 0; k < 9; k++) { const x = (k - 4) * 1.1, z = 1.2 - r * 1.1; marks.push([x, z, r * 100 + Math.abs(x) + (x < 0 ? 0.05 : 0)]); }
    marks.sort((a, b) => a[2] - b[2]); BLU.marks = marks.map(([x, z]) => [x, z]);
    const pos = [], uv = [], idx = [];
    BLU.marks.forEach(([x, z], i) => { const s = 0.36, u0 = (i % 8) / 8, v0 = 1 - Math.floor(i / 8) / 8, b = pos.length / 3;
      pos.push(x - s, 0.012, z - s * 0.2, x + s, 0.012, z - s * 0.2, x + s, 0.012, z + s * 1.4, x - s, 0.012, z + s * 1.4);
      uv.push(u0, v0, u0 + 1 / 8, v0, u0 + 1 / 8, v0 - 1 / 8, u0, v0 - 1 / 8); idx.push(b, b + 2, b + 1, b, b + 3, b + 2); });
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); mg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); mg.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); mg.setIndex(idx);
    BLU.markMesh = mesh(mg, toonMat('#ffffff', { map: atlas, transparent: true, alphaTest: 0.4, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), { cast: false }); g.add(BLU.markMesh);
    BLU.showMarks = (n) => mg.setDrawRange(0, Math.max(0, Math.min(63, Math.round(n))) * 6);
    // the motion-control robot on its rail (front, z 4.3, facing -z): cart, column (yaw), arm 1 & 2 (pitch), the camera head with a red tally
    const rail = new THREE.Group(); rail.position.set(0, 0, 4.3); g.add(rail); BLU.rail = rail;
    for (const s of [-1, 1]) rail.add(box(14, 0.08, 0.1, '#9aa2aa', 0, 0.06, s * 0.3, 0.004));
    for (let x = -7; x <= 7.01; x += 0.7) rail.add(box(0.12, 0.05, 0.8, '#3a3a40', x, 0.025, 0, 0.003));
    const rb = new THREE.Group(); rail.add(rb); BLU.robot = rb;
    rb.add(rbox(1.1, 0.42, 0.9, 0.06, '#ffd43b', 0, 0.32, 0, 0.012)); rb.add(plane(1.0, 0.14, toonMat('#ffffff', { map: rtex(64, 16, (c, W, H) => { c.fillStyle = '#ffd43b'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; for (let i = -2; i < 8; i++) { c.beginPath(); c.moveTo(i * 12, H); c.lineTo(i * 12 + 6, H); c.lineTo(i * 12 + 14, 0); c.lineTo(i * 12 + 8, 0); c.fill(); } }, 4, 1) }), 0, 0.2, 0.455));
    for (const [x, z] of [[-0.42, 0.3], [0.42, 0.3], [-0.42, -0.3], [0.42, -0.3]]) { const w = cylM(0.09, 0.09, 0.08, '#2a2a30', x, 0.1, z, 0.004, 12); w.rotation.z = PI / 2; rb.add(w); }
    const col = new THREE.Group(); col.position.y = 0.53; rb.add(col); col.add(cylM(0.2, 0.24, 0.7, '#e8e4dc', 0, 0.35, 0, 0.01, 20)); col.add(cylM(0.26, 0.26, 0.1, '#3a3a40', 0, 0.05, 0, 0.006, 20));
    const sh1 = new THREE.Group(); sh1.position.y = 0.78; col.add(sh1); sh1.add(ball(0.17, '#3a3a40', 0, 0, 0, 0.008, 16));
    const a1 = rbox(0.18, 1.5, 0.2, 0.05, '#e8e4dc', 0, 0.75, 0, 0.01); sh1.add(a1);
    const el = new THREE.Group(); el.position.y = 1.5; sh1.add(el); el.add(ball(0.14, '#3a3a40', 0, 0, 0, 0.008, 14));
    const a2 = rbox(0.14, 1.1, 0.16, 0.04, '#e8e4dc', 0, 0.55, 0, 0.01); el.add(a2);
    const hd = new THREE.Group(); hd.position.y = 1.1; el.add(hd);
    hd.add(rbox(0.3, 0.3, 0.48, 0.04, '#2a2a30', 0, 0, 0, 0.01)); hd.add(cylM(0.1, 0.12, 0.26, '#1a1a1e', 0, 0, 0.36, 0.008, 18).rotateX(PI / 2));
    hd.add(box(0.36, 0.28, 0.05, '#1a1a1e', 0, 0, 0.52, 0.006)); { const lens = mesh(new THREE.CircleGeometry(0.085, 20), glowMat('#6a8ad8'), { cast: false }); lens.position.z = 0.495; hd.add(lens); }
    BLU.tally = ball(0.045, glowMat('#ff2a1a'), 0, 0.2, 0.1, 0.006, 12); hd.add(BLU.tally);
    Object.assign(BLU, { col, sh1, el, hd });
    // the robot move, u 0..1: the cart crosses, the column swings and the arm rises and dips (always the same)
    BLU.pose = (u, x0 = -1.4, x1 = 2.6) => { const e = smooth(clamp01(u)); rb.position.x = lerp(x0, x1, e); col.rotation.y = PI + 0.55 * Math.sin(PI * e) * (x1 > x0 ? 1 : -1) - 0.25 * (e - 0.5);
      sh1.rotation.x = -0.35 - 0.35 * Math.sin(PI * e); el.rotation.x = 0.9 + 0.45 * Math.sin(PI * e * 1.0); hd.rotation.x = -(sh1.rotation.x + el.rotation.x) + 0.12 + 0.1 * Math.sin(PI * e); };
    BLU.pose(0);
    BLU.lensW = () => { hd.updateWorldMatrix(true, false); return hd.localToWorld(V(0, 0, 0.55)); };
    // the ghost of the first take (robot2): a translucent shell of the camera head that rides the same path, and the
    // «0,0 mm» check label
    { const gm = new THREE.MeshBasicMaterial({ color: '#8affe6', transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      const gh = new THREE.Group(); gh.add(mesh(new RoundedBoxGeometry(0.3, 0.3, 0.48, 3, 0.05), gm, { cast: false })); { const ln = mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.26, 18), gm, { cast: false }); ln.rotation.x = PI / 2; ln.position.z = 0.36; gh.add(ln); }
      gh.add(mesh(new THREE.BoxGeometry(0.36, 0.28, 0.05), gm, { cast: false }).translateZ(0.52)); BLU.ghostHead = gh; }
    BLU.mmTex = tex(320, 112, (c, W, H) => { c.fillStyle = '#1a1a1e'; c.beginPath(); c.roundRect(6, 6, W - 12, H - 12, 26); c.fill(); c.strokeStyle = '#7affd0'; c.lineWidth = 8; c.stroke();
      fitLetter(c, '0,0 mm', W * 0.42, H / 2 + 3, W * 0.6, H * 0.5, '#ffffff'); c.strokeStyle = '#7affd0'; c.lineWidth = 14; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(W * 0.77, H * 0.52); c.lineTo(W * 0.83, H * 0.68); c.lineTo(W * 0.93, H * 0.3); c.stroke(); });
    // video village: a monitor cart and the director's canvas chair
    const vv = new THREE.Group(); vv.position.set(-6.6, 0, 3.0); vv.rotation.y = 0.75; g.add(vv); BLU.vv = vv;
    vv.add(box(1.4, 0.06, 0.7, '#3a3a40', 0, 0.9, 0, 0.006)); for (const [x, z] of [[-0.62, -0.28], [0.62, -0.28], [-0.62, 0.28], [0.62, 0.28]]) vv.add(cylM(0.025, 0.025, 0.9, '#6a6a72', x, 0.45, z, 0.003, 6));
    BLU.monD = dyn(256, 160); for (const x of [-0.35, 0.35]) { const crt = makeCRT(BLU.monD.tex, { w: 0.56, h: 0.44, d: 0.44, col: '#3a3a40' }); crt.position.set(x, 0.93, 0.05); vv.add(crt); }
    const chairD = new THREE.Group(); chairD.position.set(-5.3, 0, 4.6); chairD.rotation.y = 0.5; g.add(chairD);
    for (const s of [-1, 1]) { const l = box(0.05, 1.0, 0.05, '#c8a070', s * 0.25, 0.5, 0, 0.004); l.rotation.x = 0.25; chairD.add(l); const l2 = box(0.05, 1.0, 0.05, '#c8a070', s * 0.25, 0.5, 0, 0.004); l2.rotation.x = -0.25; chairD.add(l2); chairD.add(box(0.05, 0.7, 0.05, '#c8a070', s * 0.27, 1.25, -0.24, 0.004)); }
    chairD.add(box(0.5, 0.03, 0.4, '#2a2a30', 0, 0.85, 0, 0.004)); chairD.add(box(0.56, 0.24, 0.02, '#2a2a30', 0, 1.42, -0.25, 0.004));
    // the studio wall clock (left wall) and the TAKE counter on a stand
    BLU.clock = new THREE.Group(); BLU.clock.position.set(-0.9, 3.0, -2.6); g.add(BLU.clock); for (const s of [-1, 1]) BLU.clock.add(cylM(0.012, 0.012, 5.2, '#2a2a30', s * 0.45, 2.85, -0.04, 0.002, 6));
    BLU.clock.add(cylM(0.72, 0.72, 0.12, '#2a2a30', 0, 0, -0.05, 0.012, 40).rotateX(PI / 2));
    { const face = mesh(new THREE.CircleGeometry(0.66, 40), toonMat('#ffffff', { map: tex(256, 256, clockDraw) }), { cast: false }); face.position.z = 0.02; BLU.clock.add(face); }
    BLU.hH = new THREE.Group(); BLU.hM = new THREE.Group(); BLU.clock.add(BLU.hH); BLU.clock.add(BLU.hM); BLU.hH.position.z = 0.04; BLU.hM.position.z = 0.05;
    BLU.hH.add(box(0.06, 0.36, 0.02, '#111', 0, 0.15, 0, 0)); BLU.hM.add(box(0.04, 0.54, 0.02, '#111', 0, 0.24, 0, 0)); BLU.clock.add(ball(0.05, '#e8323a', 0, 0, 0.07, 0, 10));
    BLU.cntD = dyn(256, 160);
    const cnt = new THREE.Group(); cnt.position.set(6.4, 0, -1.6); cnt.rotation.y = -0.62; g.add(cnt); BLU.cnt = cnt;
    cnt.add(cylM(0.035, 0.035, 2.2, '#6a6a72', 0, 1.1, 0, 0.004, 8)); cnt.add(box(1.5, 0.06, 0.06, '#6a6a72', 0, 0.04, 0, 0.004)); cnt.add(box(0.06, 0.06, 1.0, '#6a6a72', 0, 0.04, 0, 0.004));
    cnt.add(box(1.34, 0.88, 0.14, '#121214', 0, 2.55, 0, 0.012)); cnt.add(plane(1.24, 0.78, new THREE.MeshBasicMaterial({ map: BLU.cntD.tex, toneMapped: false }), 0, 2.55, 0.075));
    BLU.slateD = dyn(256, 192);
  }

  // ================================================================ 3. backstage: the height chart
  const BCK = {};
  {
    const g = G.back;
    g.add(flat(14, 10, toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#8a8478', 5), 4, 3) }), 0, 0, 2));
    const wallT = rtex(256, 256, (c, W, H) => { c.fillStyle = '#5a6a7a'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < H; y += 32) { c.fillRect(0, y, W, 3); for (let x = (y / 32) % 2 ? 0 : 32; x < W; x += 64) c.fillRect(x, y, 3, 32); } }, 6, 2);
    g.add(plane(14, 6, toonMat('#ffffff', { map: wallT }), 0, 3, -1.5));
    g.add(box(14, 0.16, 0.06, '#3a3a40', 0, 0.08, -1.47, 0.004));
    // the chart: 1.0 x 2.4 (y 0 .. 2.4) at x 0.7
    BCK.chartX = 0.7;
    g.add(box(1.1, 2.5, 0.04, '#2a2a30', BCK.chartX, 1.25, -1.47, 0.006));
    g.add(plane(1.0, 2.4, toonMat('#ffffff', { map: tex(256, 614, chartDraw) }), BCK.chartX, 1.2, -1.44));
    // the red tape strip (scaled in x by the shot) and its label; the head bar of the stadiometer
    BCK.tape = box(1.0, 0.05, 0.012, '#e8323a', BCK.chartX, 0.85, -1.42, 0.003); g.add(BCK.tape);
    BCK.tag = plane(0.5, 0.2, toonMat('#ffffff', { map: tex(256, 100, tagDraw('76 cm')), transparent: true }), BCK.chartX - 0.12, 0.99, -1.4); g.add(BCK.tag);
    BCK.bar = new THREE.Group(); g.add(BCK.bar); BCK.bar.add(box(0.7, 0.05, 0.3, '#ffd43b', 0, 0, 0.12, 0.006)); BCK.bar.add(box(0.08, 0.2, 0.06, '#3a3a40', 0, 0, -0.02, 0.004));
    BCK.tag2 = plane(0.62, 0.22, toonMat('#ffffff', { map: tex(256, 92, tagDraw('1,27 m', '#ffd43b', '#111111')), transparent: true }), 0, 0, 0); g.add(BCK.tag2);
    // a costume rail with striped overalls, flight cases, the RODANDO light, a mirror with bulbs, a water cooler
    const rack = new THREE.Group(); rack.position.set(-2.6, 0, -0.6); g.add(rack);
    rack.add(cylM(0.025, 0.025, 1.9, '#9aa2aa', -0.9, 0.95, 0, 0.004, 8)); rack.add(cylM(0.025, 0.025, 1.9, '#9aa2aa', 0.9, 0.95, 0, 0.004, 8)); { const b = cylM(0.025, 0.025, 1.9, '#9aa2aa', 0, 1.9, 0, 0.004, 8); b.rotation.z = PI / 2; rack.add(b); }
    const ovM = toonMat('#ffffff', { map: rtex(64, 64, overallDraw, 1, 1) });
    for (let i = 0; i < 7; i++) { const x = -0.75 + i * 0.25, hg = new THREE.Group(); hg.position.set(x, 1.9, 0); hg.rotation.y = 1.2 + 0.1 * Math.sin(i); rack.add(hg); hg.add(cylM(0.012, 0.012, 0.12, '#2a2a30', 0, -0.06, 0, 0, 6)); const sh = outline(mesh(new THREE.CapsuleGeometry(0.16, 0.42, 4, 12), ovM), 0.008); sh.scale.z = 0.4; sh.position.y = -0.45; hg.add(sh); hg.add(ball(0.08, '#f6f4ee', 0, -0.06, 0, 0.004, 10)); }
    for (const [x, z, h] of [[2.4, -0.9, 0.7], [2.4, -0.9 + 0.01, 1.4], [3.3, -0.6, 0.7]]) { g.add(rbox(0.85, 0.7, 0.6, 0.04, '#2a2a30', x, h - 0.35, z, 0.01)); for (const s of [-1, 1]) g.add(box(0.86, 0.04, 0.62, '#9aa2aa', x, h - 0.35 + s * 0.28, z, 0.003)); }
    g.add(plane(0.6, 0.2, toonMat('#ffffff', { map: tex(256, 84, signDraw('FRÁGIL', '#2a2a30', '#ffffff')) }), 2.4, 0.35, -0.59));
    BCK.onAir = box(1.1, 0.34, 0.14, '#3a1010', -0.6, 2.75, -1.42, 0.008); g.add(BCK.onAir);
    BCK.onAirD = dyn(256, 80); g.add(plane(1.0, 0.28, new THREE.MeshBasicMaterial({ map: BCK.onAirD.tex, toneMapped: false }), -0.6, 2.75, -1.34));
    g.add(box(0.9, 1.1, 0.06, '#c8a24a', -4.4, 1.6, -1.45, 0.008)); g.add(plane(0.78, 0.98, toonMat('#bcd6e0'), -4.4, 1.6, -1.41)); for (let i = 0; i < 6; i++) g.add(ball(0.045, glowMat('#fff2c8'), -4.4 + (i < 3 ? -0.45 : 0.45), 1.2 + (i % 3) * 0.4, -1.4, 0.004, 8));
    g.add(cylM(0.16, 0.16, 0.4, '#bfe6ff', 4.5, 1.3, -1.1, 0.008, 16)); g.add(rbox(0.36, 1.1, 0.36, 0.04, '#f4f0e8', 4.5, 0.55, -1.1, 0.008));
  }

  // ================================================================ 4. the giant-chair set (a dining room built at twice the size)
  const CHR = {};
  {
    const g = G.chair;
    g.add(flat(16, 10, toonMat('#ffffff', { map: rtex(256, 256, woodDraw('#b07a4a', '#7a4a2a'), 4, 3) }), 0, 0, 0));
    const wp = rtex(128, 128, (c, W, H) => { stripeDraw('#f6e2c8', '#efd2b4', 8)(c, W, H); c.fillStyle = 'rgba(200,90,110,0.35)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc((i % 2 ? 0.25 : 0.75) * W, (i / 6 + 0.08) * H, 7, 0, 7); c.fill(); } }, 8, 3);
    g.add(plane(16, 7, toonMat('#ffffff', { map: wp }), 0, 3.5, -3));
    g.add(box(16, 1.2, 0.08, '#8a5a3a', 0, 0.6, -2.96, 0.008)); g.add(box(16, 0.1, 0.12, '#6a3a22', 0, 1.22, -2.94, 0.004));
    // a window flat (giant) and a painted sky; a picture frame (a generic still life)
    g.add(box(2.6, 3.2, 0.1, '#f4f0e8', -3.2, 3.6, -2.95, 0.01)); g.add(plane(2.3, 2.9, new THREE.MeshBasicMaterial({ map: tex(64, 128, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8ac8ff'); gr.addColorStop(1, '#e8f4ff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(20, 40, 10, 0, 7); c.arc(32, 38, 12, 0, 7); c.fill(); }), toneMapped: false }), -3.2, 3.6, -2.9));
    g.add(box(0.1, 3.0, 0.12, '#f4f0e8', -3.2, 3.6, -2.88, 0.004)); g.add(box(2.4, 0.1, 0.12, '#f4f0e8', -3.2, 3.6, -2.88, 0.004));
    g.add(box(1.5, 1.1, 0.08, '#c8a24a', 3.4, 4.0, -2.95, 0.01)); g.add(plane(1.3, 0.9, toonMat('#ffffff', { map: tex(128, 96, (c, W, H) => { c.fillStyle = '#3a5a4a'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8a03a'; c.beginPath(); c.arc(50, 56, 18, 0, 7); c.fill(); c.fillStyle = '#d83a3a'; c.beginPath(); c.arc(78, 60, 15, 0, 7); c.fill(); c.fillStyle = '#c8b090'; c.fillRect(30, 70, 70, 14); }) }), 3.4, 4.0, -2.9));
    // the giant table (top at 1.6) and chair (seat at 1.0, back to 2.3); the giant mug and plate
    const wood = toonMat('#8a5432'), wood2 = toonMat('#a8683e');
    g.add(rbox(2.8, 0.12, 1.6, 0.03, wood2, 1.6, 1.6, -1.6, 0.014));
    for (const [x, z] of [[0.35, -2.25], [2.85, -2.25], [0.35, -0.95], [2.85, -0.95]]) g.add(box(0.16, 1.55, 0.16, wood, x, 0.78, z, 0.01));
    const chairG = (s) => { const c = new THREE.Group(); c.add(rbox(0.5 * s, 0.06 * s, 0.5 * s, 0.015 * s, wood2, 0, 0.5 * s, 0, 0.012)); for (const [x, z] of [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]]) c.add(box(0.05 * s, 0.5 * s, 0.05 * s, wood, x * s, 0.25 * s, z * s, 0.008));
      for (const x of [-0.21, 0.21]) c.add(box(0.05 * s, 0.62 * s, 0.05 * s, wood, x * s, 0.82 * s, -0.22 * s, 0.008)); for (const y of [0.82, 1.08]) c.add(box(0.46 * s, 0.07 * s, 0.04 * s, wood2, 0, y * s, -0.22 * s, 0.008)); return c; };
    CHR.big = chairG(2); CHR.big.position.set(0.1, 0, -0.75); g.add(CHR.big);
    CHR.small = chairG(1); g.add(CHR.small); CHR.small.position.set(-1.6, 0, -0.5);
    CHR.mug = makeMug('', '#f4f0e8', 2.0); CHR.mug.position.set(0.9, 1.66, -1.3); g.add(CHR.mug);
    g.add(cylM(0.42, 0.36, 0.05, '#f4f0e8', 2.1, 1.685, -1.5, 0.008, 28)); g.add(cylM(0.2, 0.2, 0.04, '#d8a03a', 2.1, 1.72, -1.5, 0.006, 20));
    CHR.x2 = null;
    // the studio round the set: a flat's brace, a lamp on a stand, a dolly track
    g.add(box(0.08, 3.6, 0.08, '#c8a070', 7.6, 1.8, -2.6, 0.004)); { const br = box(0.06, 3.2, 0.06, '#c8a070', 7.0, 1.5, -2.2, 0.004); br.rotation.z = 0.5; g.add(br); }
    for (const [x, z] of [[-6.4, 2.6], [6.2, 2.8]]) { g.add(cylM(0.03, 0.03, 2.6, '#2a2a30', x, 1.3, z, 0.004, 8)); const hd2 = cylM(0.22, 0.3, 0.45, '#1a1a1e', x, 2.7, z, 0.008, 14); hd2.rotation.x = -1.0; hd2.rotation.y = x > 0 ? -0.5 : 0.5; g.add(hd2); }
    for (const s of [-1, 1]) g.add(box(9, 0.05, 0.08, '#9aa2aa', 0, 0.03, 3.6 + s * 0.3, 0.003));
  }

  // ================================================================ 5. the effects room (2004)
  const FX = {};
  {
    const g = G.fx;
    g.add(flat(10, 8, toonMat('#ffffff', { map: rtex(256, 256, carpetDraw('#3a3e4a'), 4, 3) }), 0, 0, 0));
    g.add(plane(10, 4, toonMat('#4a4e5a'), 0, 2, -2.6)); { const lw = plane(8, 4, toonMat('#43475a'), -4, 2, 0); lw.rotation.y = PI / 2; g.add(lw); }
    g.add(box(3.4, 0.06, 1.0, '#c8b8a0', 0, 0.75, -1.9, 0.008)); for (const x of [-1.6, 1.6]) g.add(box(0.06, 0.74, 0.9, '#8a8a90', x, 0.37, -1.9, 0.004));
    FX.scrD = dyn(512, 340);
    FX.lcd = makeLCD(FX.scrD.tex, 1.1, 0.72); FX.lcd.position.set(0.15, 0.78, -2.15); g.add(FX.lcd);
    FX.gridD = dyn(256, 200);
    const crt = makeCRT(FX.gridD.tex, { w: 0.6, h: 0.5, d: 0.5 }); crt.position.set(-1.05, 0.78, -2.05); crt.rotation.y = 0.35; g.add(crt);
    g.add(box(0.46, 0.025, 0.16, '#e8e4dc', -0.35, 0.79, -1.62, 0.003)); FX.mouse = rbox(0.06, 0.03, 0.1, 0.012, '#e8e4dc', 0.14, 0.79, -1.6, 0.003); g.add(FX.mouse);
    g.add(box(0.4, 0.015, 0.3, '#2a2a30', -0.55, 0.785, -1.6, 0.003));
    const mugF = makeMug('', '#e8323a', 0.9); mugF.position.set(0.95, 0.78, -1.75); g.add(mugF);
    for (let i = 0; i < 5; i++) { const n = plane(0.09, 0.09, toonMat(['#ffd43b', '#ff8ab8', '#7ae0bc'][i % 3]), 0.15 - 0.5 + i * 0.25, 1.835 + (i % 2) * 0.025, -2.11); n.rotation.z = 0.1 * Math.sin(i * 3); g.add(n); }
    // a render rack with blinking lights (the LEDs: a dynamic canvas)
    FX.ledD = dyn(64, 256);
    g.add(box(0.7, 2.0, 0.7, '#1e1e24', 2.6, 1.0, -2.1, 0.01)); g.add(plane(0.5, 1.8, new THREE.MeshBasicMaterial({ map: FX.ledD.tex, toneMapped: false }), 2.6, 1.0, -1.74));
    g.add(plane(1.0, 1.4, toonMat('#ffffff', { map: tex(128, 180, (c, W, H) => { c.fillStyle = '#ff8ab8'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd43b'; c.beginPath(); c.ellipse(W / 2, H * 0.45, 34, 26, 0, 0, 7); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 4; c.stroke(); letter(c, 'DULCE', W / 2, H * 0.82, 26, '#111'); }) }), -2.6, 2.1, -2.58));
    // a cork board of storyboard frames above the monitor
    g.add(plane(1.6, 0.72, toonMat('#ffffff', { map: tex(320, 144, (c, W, H) => { c.fillStyle = '#b88a5a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#5a3a1a'; c.lineWidth = 8; c.strokeRect(0, 0, W, H);
      for (let i = 0; i < 8; i++) { const x = 16 + (i % 4) * 76, y = 14 + Math.floor(i / 4) * 64, r = 0.06 * Math.sin(i * 2.3); c.save(); c.translate(x + 32, y + 26); c.rotate(r); c.fillStyle = '#f4efe4'; c.fillRect(-32, -24, 64, 48); c.strokeStyle = '#333'; c.lineWidth = 2; c.strokeRect(-28, -20, 56, 34);
        c.beginPath(); c.arc(-8 + (i % 3) * 8, -6, 7, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-8 + (i % 3) * 8, 1); c.lineTo(-8 + (i % 3) * 8, 10); c.stroke(); c.fillStyle = ['#ff5a5a', '#ffd43b', '#4ab0ff', '#7ae0bc'][i % 4]; c.beginPath(); c.arc(0, -24, 4, 0, 7); c.fill(); c.restore(); } }) }), 0.2, 2.35, -2.585));
    FX.chair = new THREE.Group(); g.add(FX.chair);
    FX.chair.add(cylM(0.04, 0.04, 0.4, '#2a2a30', 0, 0.25, 0, 0.004, 8)); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, l = box(0.32, 0.03, 0.04, '#2a2a30', Math.sin(a) * 0.16, 0.05, Math.cos(a) * 0.16, 0.003); l.rotation.y = a + PI / 2; FX.chair.add(l); }
    FX.chair.add(rbox(0.5, 0.08, 0.48, 0.03, '#3a3a44', 0, 0.48, 0, 0.008)); FX.chair.add(rbox(0.46, 0.6, 0.06, 0.03, '#3a3a44', 0, 0.85, -0.24, 0.008));
    FX.lamp = K.lamp(g, { kind: 'desk', x: -1.45, y: 0.78, z: -1.8, light: false });
  }
  // ================================================================ 6. the rehearsal room: mirror wall, barre, mats, guitar and amp
  const REH = {};
  {
    const g = G.reh;
    g.add(flat(10, 8, toonMat('#ffffff', { map: rtex(256, 256, woodDraw('#c89a62', '#a07440'), 5, 4) }), 0, 0, 0.5));
    const mirT = tex(256, 128, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#c8dce4'); gr.addColorStop(0.5, '#e4f0f4'); gr.addColorStop(1, '#b8ccd6'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,0.55)'; for (const x of [40, 64, 170, 188]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 14, 0); c.lineTo(x - 40, H); c.lineTo(x - 54, H); c.fill(); } });
    g.add(plane(10, 2.6, toonMat('#ffffff', { map: mirT }), 0, 1.55, -3.0)); g.add(box(10, 0.12, 0.1, '#d8d4cc', 0, 2.9, -2.98, 0.006)); g.add(box(10, 0.25, 0.1, '#d8d4cc', 0, 0.12, -2.98, 0.006));
    g.add(plane(10, 1.3, toonMat('#e8d8f0'), 0, 3.5, -3.02));
    for (const z of [-2.62]) { const b = cylM(0.035, 0.035, 9.6, '#c8a070', 0, 0.86, z, 0.006, 10); b.rotation.z = PI / 2; g.add(b); }
    for (const x of [-4.2, -1.4, 1.4, 4.2]) { g.add(cylM(0.02, 0.02, 0.4, '#9aa2aa', x, 0.86, -2.82, 0.003, 6).rotateX(PI / 2)); }
    const ww = rtex(128, 128, stripeDraw('#f4e8f8', '#ecdcf2', 6), 8, 3);
    g.add(plane(10, 4.2, toonMat('#ffffff', { map: ww }), 0, 2.1, 4.2).rotateY(PI));
    for (const s of [-1, 1]) { const w = plane(7.4, 4.2, toonMat('#ffffff', { map: ww }), s * 5, 2.1, 0.5); w.rotation.y = -s * PI / 2; g.add(w); }
    { const wn = plane(2.0, 1.6, new THREE.MeshBasicMaterial({ map: tex(64, 64, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9ad0ff'); gr.addColorStop(1, '#f4faff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }), toneMapped: false }), 1.6, 2.2, 4.17); wn.rotation.y = PI; g.add(wn); g.add(box(2.2, 0.1, 0.1, '#f4f0e8', 1.6, 2.2, 4.12, 0.004)); g.add(box(0.1, 1.8, 0.1, '#f4f0e8', 1.6, 2.2, 4.12, 0.004)); }
    // yoga mats (one laid out, two rolled), a bench with bottles and a towel, a boombox
    REH.mat = flat(1.8, 0.62, '#7ae0bc', 2.6, 0.015, 0.6); g.add(REH.mat);
    for (const [x, z, c] of [[4.2, 2.6, '#ff8ab8'], [4.4, 2.2, '#8ab8ff']]) { const r = cylM(0.1, 0.1, 0.62, c, x, 0.1, z, 0.006, 14); r.rotation.x = PI / 2; g.add(r); }
    g.add(rbox(2.2, 0.08, 0.45, 0.02, '#c8a070', -1.0, 0.45, 3.6, 0.008)); for (const x of [-1.9, -0.1]) g.add(box(0.06, 0.44, 0.4, '#8a6a4a', x, 0.22, 3.6, 0.004));
    for (const [x, c] of [[-1.6, '#8ad8ff'], [-1.4, '#ffd43b']]) { g.add(cylM(0.05, 0.05, 0.22, c, x, 0.6, 3.6, 0.004, 10)); g.add(cylM(0.025, 0.025, 0.05, '#ffffff', x, 0.735, 3.6, 0.002, 8)); }
    g.add(rbox(0.6, 0.06, 0.3, 0.02, '#ff8ab8', -0.5, 0.52, 3.6, 0.004));
    const bb = new THREE.Group(); bb.position.set(-3.6, 0, 2.6); bb.rotation.y = 0.6; g.add(bb); bb.add(rbox(0.7, 0.36, 0.22, 0.04, '#2a2a30', 0, 0.18, 0, 0.008)); for (const s of [-1, 1]) bb.add(cylM(0.1, 0.1, 0.03, '#5a5a62', s * 0.2, 0.17, 0.11, 0.004, 16).rotateX(PI / 2)); bb.add(box(0.6, 0.03, 0.03, '#9aa2aa', 0, 0.42, 0, 0.003));
    // the guitar corner: an amp with its cable
    REH.amp = makeAmp(); REH.amp.position.set(-2.9, 0, -0.4); REH.amp.rotation.y = 0.55; g.add(REH.amp);
    REH.guitar = prop(makeGuitar('#e8323a'));
    // a ceiling with strip lights
    g.add(plane(10, 8, toonMat('#f4f0f6'), 0, 4.2, 0.5).rotateX(PI / 2));
    for (const x of [-2.5, 0, 2.5]) g.add(box(0.2, 0.05, 5, glowMat('#fffaf0'), x, 4.17, 0.5, 0));
  }

  // ================================================================ 7. the rock stage (generic)
  const RCK = {};
  {
    const g = G.rock;
    g.add(flat(40, 30, toonMat('#1a1620'), 0, -0.01, 4));
    g.add(rbox(11, 0.6, 5.6, 0.04, '#2a2630', 0, 0.3, -0.3, 0.012)); g.add(flat(10.9, 5.5, toonMat('#ffffff', { map: rtex(128, 128, woodDraw('#3a3238', '#2a2228'), 5, 3) }), 0, 0.605, -0.3));
    g.add(box(11, 0.06, 0.06, '#ffd43b', 0, 0.6, 2.45, 0.004));
    // the backdrop: a big star with a bolt (generic) on a dark cloth, and a riser for the drums
    g.add(plane(14, 7, toonMat('#2a1a3a'), 0, 3.5, -3.1));
    g.add(plane(4.8, 4.8, toonMat('#ffffff', { map: tex(256, 256, (c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.fillStyle = '#ffd43b'; c.strokeStyle = '#111'; c.lineWidth = 8; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 46 : 118; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e8323a'; c.beginPath(); c.moveTo(10, -70); c.lineTo(-34, 10); c.lineTo(-2, 10); c.lineTo(-16, 72); c.lineTo(34, -14); c.lineTo(2, -14); c.closePath(); c.fill(); c.stroke(); c.restore(); }), transparent: true, alphaTest: 0.3 }), 0, 3.9, -3.05));
    g.add(rbox(3.2, 0.36, 2.0, 0.03, '#1e1a22', 0, 0.78, -1.7, 0.01));
    // drum kit (on the riser, the drummer sits behind it at z -2.2): bass drum, toms, snare, cymbals
    const dk = new THREE.Group(); dk.position.set(-0.45, 0.96, -1.3); g.add(dk); RCK.kit = dk;
    { const bd = cylM(0.42, 0.42, 0.4, '#e8323a', 0, 0.42, 0.1, 0.012, 28); bd.rotation.x = PI / 2; dk.add(bd); const hd = mesh(new THREE.CircleGeometry(0.4, 28), toonMat('#ffffff', { map: tex(128, 128, (c, W, H) => { c.fillStyle = '#f4f0e8'; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.fillStyle = '#2a1a3a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 16 : 40; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }) }), { cast: false }); hd.position.set(0, 0.42, 0.31); dk.add(hd); }
    for (const [x, y, z, r] of [[-0.3, 0.78, -0.05, 0.16], [0.3, 0.78, -0.05, 0.16], [0.62, 0.52, -0.3, 0.22]]) { const tm = cylM(r, r, 0.2, '#e8323a', x, y, z, 0.008, 20); tm.rotation.x = 0.35; dk.add(tm); dk.add(cylM(r * 0.98, r * 0.98, 0.01, '#f4f0e8', x, y + 0.1, z + 0.035, 0, 20)); }
    RCK.snare = cylM(0.18, 0.18, 0.14, '#c8ccd4', -0.5, 0.58, -0.35, 0.008, 20); dk.add(RCK.snare);
    RCK.cym = []; for (const [x, z] of [[-0.85, -0.2], [0.85, -0.1]]) { dk.add(cylM(0.015, 0.015, 1.1, '#9aa2aa', x, 0.55, z, 0.003, 6)); const cy = cylM(0.3, 0.3, 0.012, '#e8c048', x, 1.12, z, 0.004, 24); dk.add(cy); RCK.cym.push(cy); }
    // amps, wedges, mic stands, a keyboard on a stand, the truss with coloured lights
    for (const [x, z] of [[-4.4, -2.2], [4.4, -2.2]]) for (let i = 0; i < 2; i++) { const a = makeAmp({ w: 1.1, h: 0.9 }); a.position.set(x, 0.6 + i * 0.92, z); g.add(a); }
    for (const x of [-2.2, 2.2]) { const wd = new THREE.Group(); wd.position.set(x, 0.6, 1.8); g.add(wd); const w = rbox(0.7, 0.35, 0.5, 0.04, '#1e1e22', 0, 0.17, 0, 0.008); w.rotation.x = -0.5; wd.add(w); }
    RCK.mics = [-2.2, 2.2].map((x) => { const m = makeMicStand(1.05); m.scale.setScalar(0.85); m.position.set(x, 0.6, 1.25); g.add(m); return m; });
    RCK.keys = new THREE.Group(); RCK.keys.position.set(1.32, 0.6, -0.72); RCK.keys.rotation.y = -0.3; g.add(RCK.keys);
    for (const s of [-1, 1]) { const l = cylM(0.02, 0.02, 0.9, '#9aa2aa', 0, 0.4, 0, 0.003, 6); l.rotation.z = s * 0.5; RCK.keys.add(l); }
    RCK.keys.add(rbox(1.1, 0.1, 0.36, 0.02, '#1e1e22', 0, 0.78, 0, 0.008)); RCK.keys.add(plane(1.0, 0.18, toonMat('#ffffff', { map: tex(256, 48, (c, W, H) => { c.fillStyle = '#f8f8f4'; c.fillRect(0, 0, W, H); c.fillStyle = '#111'; for (let i = 0; i < 36; i++) c.fillRect(i * W / 36, 0, 1, H); for (let i = 0; i < 36; i++) if ([1, 3, 6, 8, 10].includes(i % 12)) c.fillRect(i * W / 36 + 4, 0, 4, H * 0.6); }) }), 0, 0.84, 0.06).rotateX(-PI / 2));
    g.add(box(13, 0.25, 0.25, '#4a4a52', 0, 5.4, 0.8, 0.008)); g.add(box(13, 0.25, 0.25, '#4a4a52', 0, 5.4, -2.0, 0.008));
    for (const s of [-1, 1]) g.add(box(0.25, 5.4, 0.25, '#4a4a52', s * 6.4, 2.7, 0.8, 0.008));
    RCK.lights = []; const lc = ['#ff3a6a', '#ffd43b', '#3ac8ff', '#c84aff', '#3aff9a', '#ff9a3a'];
    for (let i = 0; i < 6; i++) { const x = -5 + i * 2; const can = cylM(0.18, 0.22, 0.4, '#1a1a1e', x, 5.1, 0.8, 0.008, 14); can.rotation.x = 0.6; g.add(can);
      const cone = mesh(new THREE.ConeGeometry(1.0, 5.2, 20, 1, true), new THREE.MeshBasicMaterial({ color: lc[i], transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }), { cast: false });
      cone.position.set(x, 2.78, -0.1); cone.rotation.x = 0.39; cone.scale.y = 0.9; g.add(cone); RCK.lights.push(cone); g.add(ball(0.14, glowMat(lc[i]), x, 4.95, 1.0, 0, 10)); }
    // the front row of fans: simple instanced heads and raised arms (generic silhouettes, low in the frame)
    const n = 26, hm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.34, 12, 9), toonMat('#2a2232'), n), bm = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.34, 0.5, 4, 10), toonMat('#221a2a'), n), m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const x = -6 + i * 0.48 + 0.15 * Math.sin(i * 3), z = 4.0 + 0.5 * hash(i, 2); m4.makeTranslation(x, 1.42 + 0.1 * hash(i, 3), z); hm.setMatrixAt(i, m4); m4.makeTranslation(x, 0.62, z); bm.setMatrixAt(i, m4); }
    for (const m of [hm, bm]) { m.castShadow = false; g.add(m); } RCK.fans = { hm, n };
  }

  // ================================================================ 8. the recording studio: booth (foam, mic, pop filter) and the control room
  const REC = {};
  {
    const g = G.rec;
    g.add(flat(12, 10, toonMat('#ffffff', { map: rtex(256, 256, carpetDraw('#5a4a6a'), 4, 4) }), 0, 0, 0.5));
    const foam = rtex(256, 256, foamDraw('#6a5a8a'), 3, 2), foam2 = rtex(256, 256, foamDraw('#3a4a6a'), 3, 2);
    g.add(plane(5, 3.6, toonMat('#ffffff', { map: foam }), 0, 1.8, -3.2));
    for (const s of [-1, 1]) { const w = plane(3.2, 3.6, toonMat('#ffffff', { map: foam }), s * 2.5, 1.8, -1.6); w.rotation.y = -s * PI / 2; g.add(w); }
    // the glass wall between booth and control room (z 0) with its frame
    g.add(box(1.4, 3.6, 0.2, '#3a3440', -1.9, 1.8, 0, 0.008)); g.add(box(1.4, 3.6, 0.2, '#3a3440', 1.9, 1.8, 0, 0.008)); g.add(box(5, 0.9, 0.2, '#3a3440', 0, 0.45, 0, 0.008)); g.add(box(5, 1.0, 0.2, '#3a3440', 0, 3.1, 0, 0.008));
    REC.glass = plane(2.4, 1.7, new THREE.MeshBasicMaterial({ color: '#bfe0ff', transparent: true, opacity: 0.05, depthWrite: false }), 0, 1.75, 0.0); g.add(REC.glass);
    g.add(plane(12, 3.6, toonMat('#ffffff', { map: foam2 }), 0, 1.8, 4.6).rotateY(PI));
    for (const s of [-1, 1]) { const w = plane(4.6, 3.6, toonMat('#ffffff', { map: foam2 }), s * 5, 1.8, 2.3); w.rotation.y = -s * PI / 2; g.add(w); }
    // booth: the mic with pop filter (the composer stands at z -1.9 facing +z), a music stand, a red REC lamp
    REC.mic = makeMicStand(1.38, { pop: true }); REC.mic.position.set(-0.95, 0, -1.5); REC.mic.rotation.y = PI - 0.6; g.add(REC.mic);
    const ms = new THREE.Group(); ms.position.set(-1.25, 0, -1.5); ms.rotation.y = 0.4 + PI; g.add(ms); ms.add(cylM(0.015, 0.015, 1.1, '#2a2a30', 0, 0.55, 0, 0.003, 6)); const sb = box(0.5, 0.34, 0.02, '#2a2a30', 0, 1.2, 0, 0.004); sb.rotation.x = -0.4; ms.add(sb);
    const sheet = plane(0.42, 0.3, toonMat('#ffffff', { map: tex(128, 96, (c, W, H) => { c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#333'; c.lineWidth = 1; for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(6, 14 + k * 28 + i * 3); c.lineTo(W - 6, 14 + k * 28 + i * 3); c.stroke(); } c.fillStyle = '#111'; for (let i = 0; i < 18; i++) { c.beginPath(); c.ellipse(12 + i * 6.3, 16 + (i % 3) * 28 + (i * 7 % 9), 2.4, 1.8, -0.3, 0, 7); c.fill(); } }) }), 0, 1.2, 0.02); sheet.rotation.x = -0.4; ms.add(sheet);
    REC.recD = dyn(128, 48); g.add(box(0.6, 0.26, 0.1, '#1a1a1e', 0, 3.25, 0.12, 0.006)); g.add(plane(0.54, 0.2, new THREE.MeshBasicMaterial({ map: REC.recD.tex, toneMapped: false }), 0, 3.25, 0.175));
    // control room: the desk (faders), the big screen with the tracks, speakers on stands
    const desk = new THREE.Group(); desk.position.set(0, 0, 1.9); g.add(desk); REC.desk = desk;
    desk.add(rbox(3.0, 0.8, 1.1, 0.04, '#2a2a30', 0, 0.4, 0, 0.01)); const top = rbox(3.0, 0.08, 1.0, 0.02, '#3a3a44', 0, 0.86, -0.05, 0.006); top.rotation.x = -0.18; desk.add(top);
    REC.faders = []; for (let i = 0; i < 16; i++) { const x = -1.3 + i * 0.17; desk.add(box(0.02, 0.01, 0.3, '#111', x, 0.91 + 0.0, -0.05, 0)); const f = box(0.06, 0.035, 0.04, i % 4 === 3 ? '#e8323a' : '#e8e4dc', x, 0.93, -0.05, 0.002); f.userData.z0 = -0.05; desk.add(f); REC.faders.push(f); }
    for (let i = 0; i < 16; i++) for (let k = 0; k < 3; k++) desk.add(ball(0.018, ['#ffd43b', '#7ae0bc', '#ff8ab8'][k], -1.3 + i * 0.17, 0.96, -0.32 - k * 0.07, 0.002, 8));
    REC.scrD = dyn(512, 360);
    REC.lcd = makeLCD(REC.scrD.tex, 1.2, 0.8); REC.lcd.position.set(-0.2, 0.9, 1.55 - 1.9); REC.lcd.rotation.y = PI; desk.add(REC.lcd);
    g.add(REC.lcd); REC.lcd.position.set(0.62, 0.78, -1.6); REC.lcd.rotation.y = -0.15; g.add(rbox(0.7, 0.78, 0.5, 0.03, '#2a2a30', 0.62, 0.39, -1.65, 0.008));
    for (const s of [-1, 1]) { const sp = new THREE.Group(); sp.position.set(s * 1.8, 0, 1.6); sp.rotation.y = PI + s * 0.25; g.add(sp); sp.add(cylM(0.03, 0.03, 1.0, '#2a2a30', 0, 0.5, 0, 0.004, 8)); sp.add(rbox(0.4, 0.6, 0.36, 0.03, '#1e1e22', 0, 1.3, 0, 0.008)); sp.add(cylM(0.12, 0.12, 0.02, '#5a5a62', 0, 1.2, 0.18, 0.003, 16).rotateX(PI / 2)); sp.add(cylM(0.05, 0.05, 0.02, '#c8a24a', 0, 1.45, 0.18, 0.002, 12).rotateX(PI / 2)); }
    REC.chair = new THREE.Group(); REC.chair.position.set(0.9, 0, 3.0); g.add(REC.chair); REC.chair.add(rbox(0.5, 0.08, 0.48, 0.03, '#3a3a44', 0, 0.48, 0, 0.008)); REC.chair.add(rbox(0.46, 0.6, 0.06, 0.03, '#3a3a44', 0, 0.85, 0.24, 0.008)); REC.chair.add(cylM(0.04, 0.04, 0.4, '#2a2a30', 0, 0.25, 0, 0.004, 8));
    REC.lamp = K.lamp(g, { kind: 'desk', x: 1.3, y: 0.86, z: 1.55, light: false });
    REC.phones = makeHeadphones('#2a2a30', '#e8323a');
  }

  // ================================================================ 9. the payroll office: the time clock, the giant card rack, the desk
  const PAY = {};
  {
    const g = G.pay;
    g.add(flat(10, 8, toonMat('#ffffff', { map: rtex(256, 256, tileDraw('#c8c0a8', '#a8a088', 6), 5, 4) }), 0, 0, 0.5));
    const wt = rtex(128, 128, (c, W, H) => { c.fillStyle = '#d8e0c8'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.04)'; for (let i = 0; i < 8; i++) c.fillRect(i * 16, 0, 1, H); }, 6, 3);
    // back wall with a doorway on the left (x -3.6 .. -2.6) into a lit corridor
    const BW = 4.2;
    g.add(plane(5.8, BW, toonMat('#ffffff', { map: wt }), 0.3, BW / 2, -3.0));
    g.add(plane(1.4, BW, toonMat('#ffffff', { map: wt }), -4.3, BW / 2, -3.0)); g.add(plane(1.0, BW - 2.1, toonMat('#ffffff', { map: wt }), -3.1, 2.1 + (BW - 2.1) / 2, -3.0)); g.add(plane(1.8, BW, toonMat('#ffffff', { map: wt }), 4.1, BW / 2, -3.0));
    g.add(box(0.1, 2.15, 0.2, '#6a4a32', -3.62, 1.07, -3.0, 0.006)); g.add(box(0.1, 2.15, 0.2, '#6a4a32', -2.58, 1.07, -3.0, 0.006)); g.add(box(1.14, 0.1, 0.2, '#6a4a32', -3.1, 2.15, -3.0, 0.006));
    // the corridor behind the door is wider than the door (the copies hide behind the wall on both sides of it)
    g.add(flat(3.2, 4, toonMat('#b8b098'), -3.1, 0.005, -5.0)); g.add(plane(3.2, 2.6, toonMat('#f4e8c8'), -3.1, 1.3, -7.0)); for (const s of [-1, 1]) { const w = plane(4, 2.6, toonMat('#e8dcc0'), -3.1 + s * 1.6, 1.3, -5.0); w.rotation.y = -s * PI / 2; g.add(w); }
    g.add(plane(3.2, 4, toonMat('#d8ccb0'), -3.1, 2.6, -5.0).rotateX(PI / 2));
    g.add(ball(0.12, glowMat('#fff2c8'), -3.1, 2.5, -5.5, 0, 10));
    { const lw = plane(8, BW, toonMat('#ffffff', { map: wt }), -5, BW / 2, 1.0); lw.rotation.y = PI / 2; g.add(lw); const rw = plane(8, BW, toonMat('#ffffff', { map: wt }), 5, BW / 2, 1.0); rw.rotation.y = -PI / 2; g.add(rw); }
    // the card rack: 24 x 14 slots (x -2.3 .. 2.9, y 0.5 .. 3.7), only two cards in it
    const RX0 = -2.3, RX1 = 2.9, RY0 = 0.55, RY1 = 3.75, nx = 24, ny = 14;
    const rackT = tex(1024, 640, (c, W, H) => { c.fillStyle = '#7a5a3a'; c.fillRect(0, 0, W, H); const cw = W / nx, ch = H / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { c.fillStyle = '#3a2a1a'; c.fillRect(i * cw + 3, j * ch + 4, cw - 6, ch - 8); c.fillStyle = '#c8b088'; c.fillRect(i * cw + 5, j * ch + ch - 10, cw - 10, 3); } });
    g.add(box(RX1 - RX0 + 0.2, RY1 - RY0 + 0.2, 0.3, '#6a4a2a', (RX0 + RX1) / 2, (RY0 + RY1) / 2, -2.82, 0.01));
    g.add(plane(RX1 - RX0, RY1 - RY0, toonMat('#ffffff', { map: rackT }), (RX0 + RX1) / 2, (RY0 + RY1) / 2, -2.66));
    PAY.slot = (i, j) => V(RX0 + (i + 0.5) * (RX1 - RX0) / nx, RY1 - (j + 0.5) * (RY1 - RY0) / ny, -2.6);
    PAY.cards = ['ROY', 'ELFMAN'].map((nm, k) => { const c = new THREE.Group(); g.add(c); const ct = tex(64, 128, (cx, W, H) => { cx.fillStyle = '#fbf6e8'; cx.fillRect(0, 0, W, H); cx.fillStyle = k ? '#ff8ab8' : '#7ae0bc'; cx.fillRect(0, 0, W, 26); fitLetter(cx, nm, W / 2, 14, W * 0.9, 18, '#111'); cx.strokeStyle = '#9aa'; for (let i = 0; i < 7; i++) { cx.beginPath(); cx.moveTo(6, 40 + i * 12); cx.lineTo(W - 6, 40 + i * 12); cx.stroke(); } });
      c.add(box(0.17, 0.34, 0.01, '#fbf6e8', 0, 0, 0, 0.003)); c.add(plane(0.16, 0.32, toonMat('#ffffff', { map: ct }), 0, 0, 0.007)); const p = PAY.slot(k ? 15 : 8, 6); c.position.copy(p).add(V(0, 0.1, 0.02)); return c; });
    // the time clock on the right wall
    const tc = new THREE.Group(); tc.position.set(4.92, 1.5, -1.6); tc.rotation.y = -PI / 2; g.add(tc);
    tc.add(rbox(0.6, 0.8, 0.3, 0.04, '#8a8a90', 0, 0, 0.15, 0.01)); { const f = mesh(new THREE.CircleGeometry(0.2, 28), toonMat('#ffffff', { map: tex(128, 128, clockDraw) }), { cast: false }); f.position.set(0, 0.12, 0.31); tc.add(f); } tc.add(box(0.3, 0.06, 0.04, '#1a1a1e', 0, -0.25, 0.31, 0.003));
    // the desk: envelopes, the stamp and its pad, a lamp, an adding machine
    const desk = new THREE.Group(); desk.position.set(1.4, 0, -0.6); g.add(desk); PAY.desk = desk;
    desk.add(rbox(2.2, 0.08, 1.0, 0.02, '#8a5a3a', 0, 0.78, 0, 0.01)); desk.add(box(2.1, 0.74, 0.9, '#7a4a2a', 0, 0.37, 0.02, 0.008));
    PAY.envs = [0, 1].map((k) => { const e = new THREE.Group(); desk.add(e); e.add(box(0.36, 0.012, 0.22, '#f4e8c8', 0, 0, 0, 0.003)); const fl = box(0.36, 0.004, 0.08, '#e8dcb8', 0, 0.008, -0.07, 0.002); e.add(fl); e.position.set(-0.45 + k * 0.5, 0.83, 0.15); e.rotation.y = 0.1 - k * 0.2; return e; });
    PAY.stamps = PAY.envs.map((e) => { const s = plane(0.18, 0.08, toonMat('#ffffff', { map: tex(128, 56, (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = '#d8323a'; c.lineWidth = 5; c.strokeRect(4, 4, W - 8, H - 8); fitLetter(c, 'PAGADO', W / 2, H / 2 + 2, W * 0.8, H * 0.58, '#d8323a'); }), transparent: true }), 0, 0.009, 0.02); s.rotation.x = -PI / 2; s.rotation.z = 0.15; e.add(s); return s; });
    PAY.stamp = prop(new THREE.Group()); { const st = PAY.stamp; st.add(cylM(0.05, 0.05, 0.12, '#6a3a22', 0, 0.12, 0, 0.004, 12)); st.add(ball(0.06, '#6a3a22', 0, 0.2, 0, 0.004, 12)); st.add(box(0.14, 0.04, 0.08, '#2a2a30', 0, 0.03, 0, 0.003)); st.add(box(0.13, 0.01, 0.07, '#d8323a', 0, 0.005, 0, 0)); }
    desk.add(box(0.3, 0.03, 0.2, '#2a2a30', 0.75, 0.83, 0.2, 0.003)); desk.add(box(0.26, 0.01, 0.16, '#d8323a', 0.75, 0.85, 0.2, 0));
    desk.add(rbox(0.34, 0.14, 0.3, 0.02, '#b8b0a0', -0.85, 0.89, -0.25, 0.006)); for (let i = 0; i < 9; i++) desk.add(box(0.05, 0.02, 0.05, '#2a2a30', -0.95 + (i % 3) * 0.08, 0.97, -0.2 - Math.floor(i / 3) * 0.06, 0.001));
    PAY.lamp = K.lamp(desk, { kind: 'desk', x: 0.85, y: 0.82, z: -0.3, light: false, shade: '#2a6a3a' });
    // a filing cabinet, a calendar-free notice board, a plant
    g.add(rbox(0.6, 1.4, 0.6, 0.03, '#7a8a7a', 4.4, 0.7, -2.4, 0.01)); for (let i = 0; i < 3; i++) g.add(box(0.3, 0.04, 0.02, '#c8c8c0', 4.4, 0.35 + i * 0.42, -2.09, 0.002));
    g.add(cylM(0.18, 0.14, 0.3, '#c8623a', 3.6, 0.15, -2.5, 0.006, 14)); { const bush = mesh(K.bushGeo(7, 0.35, '#4a8a4a'), toonMat('#ffffff', { vertexColors: true })); bush.position.set(3.6, 0.55, -2.5); g.add(bush); }
    PAY.chair = new THREE.Group(); PAY.chair.position.set(1.4, 0, -1.45); g.add(PAY.chair); PAY.chair.add(rbox(0.5, 0.08, 0.48, 0.03, '#2a5a3a', 0, 0.48, 0, 0.008)); PAY.chair.add(rbox(0.46, 0.6, 0.06, 0.03, '#2a5a3a', 0, 0.85, -0.24, 0.008)); PAY.chair.add(cylM(0.04, 0.04, 0.4, '#2a2a30', 0, 0.25, 0, 0.004, 8));
  }

  // ================================================================ 10. the split screen: your side (blue) and his side (foam)
  const SPL = {};
  {
    const g = G.split;
    g.add(flat(8, 8, toonMat('#2c66d8'), -4, 0, 0)); g.add(plane(8, 6, toonMat('#2c66d8'), -4, 3, -3.5));
    g.add(flat(8, 8, toonMat('#ffffff', { map: rtex(256, 256, carpetDraw('#5a4a6a'), 3, 3) }), 4, 0, 0)); g.add(plane(8, 6, toonMat('#ffffff', { map: rtex(256, 256, foamDraw('#6a5a8a'), 3, 2) }), 4, 3, -3.5));
    SPL.mic = makeMicStand(1.38, { pop: true }); SPL.mic.position.set(1.9, 0, -0.4); SPL.mic.rotation.y = -0.6; g.add(SPL.mic);
  }

  // ================================================================ the cast
  PAL.ad = dress('#5a5a66', '#3a3a44', { outfit: 'hoodie', skin: MSK, mop: '#3a2a1e', style: 'beanie', hat: '#e8323a', trim: '#b8222a' });
  const mk = (p, seed, scale = 1) => { const c = new Toon({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const SJ = 0.72;   // you: 1,27 m next to the 1,76 m of a normal actor (scale 1)
  const you = mk(PAL.job, 3, SJ), jobM = mk(PAL.job, 3, SJ), jobB = mk(PAL.job, 3, SJ), gym = mk(PAL.gym, 3, SJ);
  const rk = [0, 1, 2, 3].map(() => mk(PAL.rock, 3, SJ));
  const dir = mk(PAL.dir, 21, 1.1), comp = mk(PAL.comp, 23, 1.0), compM = mk(PAL.comp, 23, 1.0), teach = mk(PAL.teach, 25, 0.95), tech = mk(PAL.tech, 27, 0.98), norm = mk(PAL.norm, 29, 1.0), acct = mk(PAL.acct, 31, 1.0), adr = mk(PAL.ad, 33, 0.98);
  cast({ you, copia: jobM, obrero: jobB, chandal: gym, bateria: rk[0], bajo: rk[1], guitarra: rk[2], teclado: rk[3], director: dir, compositor: comp, coro: compM, profesora: teach, tecnico: tech, actorNormal: norm, contable: acct, ayudante: adr });
  // the overalls: striped body, a white apron with a bib and a mint pocket
  const ovMat = toonMat('#ffffff', { map: rtex(128, 128, overallDraw, 2, 1) });
  for (const c of [you, jobM, jobB]) {
    // no side tufts under the cap: in profile any dark tuft reads as a hole in the face (the cap covers the hair)
    const hairHex = new THREE.Color(PAL.job.hair).getHex();
    for (const m of c.head.children) if (m.isMesh && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius === 0.13 && m.material.color && m.material.color.getHex() === hairHex) m.visible = false;
    c.bodyMesh.material = ovMat;
    const ap = outline(mesh(new THREE.CylinderGeometry(0.288, 0.3, 0.34, 20, 1, true, -0.95, 1.9), toonMat('#fbfaf6', { side: THREE.DoubleSide })), 0.01); ap.scale.z = 0.86; ap.position.y = 0.25; c.torso.add(ap);
    const bib = outline(mesh(new RoundedBoxGeometry(0.22, 0.15, 0.025, 2, 0.01), toonMat('#fbfaf6')), 0.007); bib.position.set(0, 0.5, 0.2); bib.rotation.x = -0.2; c.torso.add(bib);
    const pk = outline(mesh(new RoundedBoxGeometry(0.16, 0.09, 0.02, 2, 0.01), toonMat('#7ad0b0')), 0.006); pk.position.set(0, 0.22, 0.258); c.torso.add(pk);
    for (const s of [-1, 1]) { const st = mesh(new THREE.BoxGeometry(0.03, 0.2, 0.012), toonMat('#fbfaf6'), { cast: false }); st.position.set(s * 0.1, 0.62, 0.17); st.rotation.set(-0.45, 0, s * 0.15); c.torso.add(st); }
  }
  gym.bodyMesh.material = toonMat('#ffffff', { map: rtex(128, 128, gymDraw, 1, 1) });
  const rockMat = toonMat('#ffffff', { map: tex(256, 128, rockDraw) });
  rk.forEach((c, i) => { c.bodyMesh.material = rockMat; const bd = outline(mesh(new THREE.TorusGeometry(0.43, 0.045, 8, 32), toonMat(['#e8323a', '#ffd43b', '#3ac8ff', '#3aff9a'][i])), 0.006); bd.rotation.x = PI / 2 + 0.15; bd.position.y = 0.16; bd.scale.set(1, 0.94, 1); c.head.add(bd);
    const kn = outline(mesh(new THREE.SphereGeometry(0.06, 10, 8), bd.material), 0.005); kn.position.set(0, 0.14, -0.42); c.head.add(kn); });
  // the director: a scarf, a viewfinder on a cord; the composer: a checked shirt, spiky hair, big headphones
  for (const m of dir.head.children) if (m.isMesh && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius === 0.13) m.visible = false; // in profile the side tufts read as a pale disc / an empty eye: the flat cap is enough
  { const sc = outline(mesh(new THREE.TorusGeometry(0.2, 0.07, 10, 28), toonMat('#b8322a')), 0.008); sc.rotation.x = PI / 2; sc.position.y = 0.66; dir.torso.add(sc);
    const tail = outline(mesh(new RoundedBoxGeometry(0.12, 0.4, 0.04, 2, 0.015), toonMat('#b8322a')), 0.006); tail.position.set(0.1, 0.46, 0.23); tail.rotation.set(-0.15, 0, 0.1); dir.torso.add(tail);
    const vf = cylM(0.035, 0.03, 0.14, '#2a2a30', -0.06, 0.38, 0.25, 0.004, 10); vf.rotation.x = 0.2; dir.torso.add(vf); }
  const plaid = toonMat('#ffffff', { map: rtex(128, 128, plaidDraw('#3a6ab8', '#1e3a78', '#e8e0c8'), 2, 2) });
  // the composer's hair: a dark curly mop (no spikes), curls round the back and the crown, clear of the headphone cups
  const curlM = toonMat('#2a1d18'), curlG = new THREE.SphereGeometry(0.1, 12, 9);
  for (const c of [comp, compM]) { c.bodyMesh.material = plaid; if (c.spikes) c.spikes.visible = false;
    if (c.mop) c.mop.material = curlM;
    for (let i = 0; i < 26; i++) { const row = i < 9 ? 0 : i < 18 ? 1 : 2, k = row === 0 ? i : row === 1 ? i - 9 : i - 18, n = row === 2 ? 8 : 9;
      const el = [1.35, 0.95, 0.5][row], az = row === 2 ? (k / n) * PI * 2 + 0.3 : PI * (0.62 + 0.76 * k / (n - 1)), r = 0.43 + 0.015 * Math.sin(i * 2.7);
      const cu = outline(mesh(curlG, curlM), 0.008); cu.position.set(Math.sin(el) * Math.sin(az) * r, 0.05 + Math.cos(el) * r, -0.035 + Math.sin(el) * Math.cos(az) * r);
      cu.scale.setScalar(0.85 + 0.3 * hash(i, 5)); c.head.add(cu); }
    const h = makeHeadphones('#2a2a30', '#e8323a'); h.position.set(0, 0.05, -0.02); h.scale.setScalar(0.98); c.head.add(h); c.phones = h; }
  teach.bodyMesh.material = toonMat('#ffffff', { map: tex(128, 128, leotardDraw) });
  { const hb = outline(mesh(new THREE.TorusGeometry(0.44, 0.035, 8, 30), toonMat('#ffffff')), 0.005); hb.rotation.x = PI / 2 - 0.5; hb.position.set(0, 0.12, 0.02); teach.head.add(hb); }
  { const vz = outline(mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.02, 28, 1, false, -PI / 2 - 0.2, PI + 0.4), toonMat('#3ac860', { transparent: true, opacity: 0.85 })), 0.006); vz.position.set(0, 0.26, 0.12); vz.rotation.x = 0.18; vz.scale.z = 0.85; acct.head.add(vz);
    const band = mesh(new THREE.TorusGeometry(0.425, 0.02, 6, 30), toonMat('#2a8a40')); band.rotation.x = PI / 2 - 0.1; band.position.y = 0.24; acct.head.add(band); }
  // the masters of the copies are posed without the life layer (their faces paint at once, every copy shows the same face)
  for (const m of [jobM, jobB, compM]) m.life = false;
  const CN = CL.clone(jobM, 48, { seg: 20 }), CF = CL.clone(jobM, 140, { seg: 9, minR: 0.03, noShadow: true });
  const CG = CL.clone(jobM, 70, { seg: 14, ghost: { op: 0.55, tint: '#c8f0ff', glow: '#1a5a7a' }, noShadow: true });
  const CPn = CL.clone(jobB, 24, { seg: 16 }), CPf = CL.clone(jobB, 150, { seg: 9, minR: 0.03, noShadow: true });
  const CC = CL.clone(compM, 16, { seg: 14 });
  // thumbs (thumbs-up at «ti»): the thumb sphere of a hand, enlarged and turned up
  const thumbOf = (c, side) => { const a = c.arms.find((x) => x.side === side); const hand = a.el.children.find((m) => m.isMesh && m.children.some((k) => k.isMesh && !k.userData.outline)); return hand.children.find((k) => k.isMesh && !k.userData.outline); };
  const THUMB0 = new Map();
  const thumbUp = (c, side, k) => { const th = thumbOf(c, side); if (!THUMB0.has(th)) THUMB0.set(th, th.position.clone()); const p0 = THUMB0.get(th); th.position.copy(p0).lerp(V(-side * 0.035, 0.1, 0.02), k); th.scale.set(1, 1 + 1.2 * k, 1); };
  const thumbReset = () => { for (const [th, p0] of THUMB0) { th.position.copy(p0); th.scale.set(1, 1, 1); } };

  // ---------------------------------------------------------------- props held by people
  const ghostHead = prop(BLU.ghostHead);
  const slate = prop(makeSlate(BLU.slateD.tex)), tapeRoll = prop(new THREE.Group()), mugN1 = prop(makeMug('N.º 1', '#ffffff', 1.25)), mega = prop(makeMegaphone()), guitar = REH.guitar;
  tapeRoll.add(outline(mesh(new THREE.TorusGeometry(0.06, 0.03, 8, 18), toonMat('#e8323a')), 0.005));
  const bass = prop(makeGuitar('#3a6ad8')), axe2 = prop(makeGuitar('#ffd43b'));
  const sticks = [0, 1].map(() => prop(cylM(0.012, 0.016, 0.42, '#e8d0a0', 0, 0, 0, 0.003, 6)));
  const phonesRec = prop(REC.phones);

  // ---------------------------------------------------------------- shared helpers for the shots
  const OP = (o, set, x, y, z, yaw = 0, s) => { o.root.visible = true; o.root.position.copy(W3(set, x, y, z)); o.root.rotation.set(0, yaw, 0); o.root.scale.setScalar(s ?? o.root.userData.s0); return o; };
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const cl = (set, x, y, z, yaw = 0, o = {}) => ({ p: W3(set, x, y, z), yaw, ...o });
  // the copies' master: placed (hidden unless o.show), posed, danced; returns it (its head and hands are what every copy has)
  const master = (m, t, set, x, z, o = {}) => {
    winkOf(m, o.wink || 0, o.sweat || 0);
    if ((m.mround ?? 0) !== (o.round ?? 0)) { m.mround = o.round ?? 0; m._fk = null; }
    guy(m, t, set, x, z, { life: false, yaw: o.yaw ?? 0, pose: o.pose || 'idle', expr: o.expr || 'happy', mouth: o.mouth ?? 0, look: o.look || [0, 0], blink: o.blink, y: o.y });
    // the non-life pose does not reset what dance()/pack()/legsTo() add: back to rest every frame (no drift between frames,
    // the same angles whatever frame a render worker starts at)
    m.torso.rotation.y = 0; m.hips.position.x = 0; m.hips.position.z = 0; m.hips.rotation.set(0, 0, 0);
    for (const L of m.legs) { L.pivot.rotation.y = 0; L.pivot.rotation.z = 0; L.boot.rotation.set(0, 0, 0); }
    if (o.dance !== false && o.dance !== undefined) dance(m, o.dance, { k: o.k ?? 1, tired: o.tired, only: o.only });
    if (o.head) { m.head.rotation.x += o.head[0] || 0; m.head.rotation.y += o.head[1] || 0; m.head.rotation.z += o.head[2] || 0; }
    if (o.then) o.then(m);
    m.root.updateMatrixWorld(true);
    if (!o.show) m.root.visible = false;
    return m;
  };
  // a crowd of copies facing a point: rows of [x, z] (set-local), y the floor height of each
  const facing = (pts, set, tx, tz, o = {}) => pts.map(([x, z, y = 0]) => cl(set, x, y, z, yawTo(x, z, tx, tz) + (o.dyaw || 0), o.extra || {}));
  // a mouth that sings (copies), the same for all
  const shushArm = (c, k, side = -1) => { if (k <= 0) return; const a = c.arms.find((x) => x.side === side); const T = front(c, 0.44, side < 0 ? 0.02 : -0.02, -0.27); const q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
    reach(c, side, T, { toFace: true, pole: [side * 0.25, -1, 0.35] }); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } a.finger.visible = k > 0.5; };

  // ================================================================ shot helpers
  const youBeat = (t) => (t - 6.78) * 2;
  const rowX = (x0, x1, step, z, y = 0) => { const a = []; for (let x = x0; x <= x1 + 1e-6; x += step) a.push([+x.toFixed(3), z, y]); return a; };
  const near = (pts, cx, cz) => pts.slice().sort((a, b) => Math.hypot(a[0] - cx, a[1] - cz) - Math.hypot(b[0] - cx, b[1] - cz));
  const without = (pts, x, z) => pts.filter((p) => !(Math.abs(p[0] - x) < 0.05 && Math.abs(p[1] - z) < 0.05));
  const HOOK_CAT = rowX(-12.8, 12.8, 1.6, -2, 1.66), HOOK_FLOOR = rowX(-12, 12, 1.6, 0.2);
  const PACK_REAR = []; for (const z of FAC.belts.slice(1)) for (let x = -11; x <= 11.01; x += 1.45) PACK_REAR.push([x, z - 0.85]);
  const PACK_FRONT = rowX(-11, 11, 1.45, 3.75);
  const packing = (t, set, pts, nNear = 0, cx = 0, cz = 8) => { master(jobB, t, set, 0, 0, { expr: 'happy', then: (m) => pack(m, t) }); const L = near(pts, cx, cz).map(([x, z]) => cl(set, x, 0, z, 0)); if (nNear) CPn.show(L.slice(0, nNear), Math.min(4, nNear)); CPf.show(L.slice(nNear)); };
  // the copies round the empty microphone (secret): two half rings and the catwalk
  const SEMI = []; for (const [r, n] of [[2.3, 8], [3.5, 10]]) for (let i = 0; i < n; i++) { const a = (-70 + i * 140 / (n - 1)) * PI / 180; SEMI.push([+(r * Math.sin(a)).toFixed(3), +(0.9 - r * Math.cos(a)).toFixed(3), 0]); }
  const SEMI_CAT = rowX(-6, 6, 1.5, -2, 1.66);
  const CHOIR = [...rowX(-6, 6, 1.0, 0.2), ...rowX(-7, 7, 1.0, -2, 1.66)];
  const parkBlue = () => { BLU.pose(0, -6.6, -6.6); BLU.tally.visible = false; };
  const counter = (n) => BLU.cntD.draw('n' + n, counterDraw(n));
  // the robot camera head aims at a world point
  const robotAim = (P) => { BLU.hd.rotation.set(0, 0, 0); BLU.hd.updateWorldMatrix(true, false); const q = new THREE.Quaternion(); BLU.hd.parent.getWorldQuaternion(q); const m = new THREE.Matrix4().lookAt(BLU.hd.getWorldPosition(V(0, 0, 0)), P, V(0, 1, 0)); const qw = new THREE.Quaternion().setFromRotationMatrix(m); qw.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), PI)); BLU.hd.quaternion.copy(q.invert().multiply(qw)); };
  const trailPts = Array.from({ length: 40 }, (_, i) => { BLU.pose(i / 39); BLU.rail.updateWorldMatrix(true, true); return BLU.hd.getWorldPosition(V(0, 0, 0)).sub(O.blue); }); BLU.pose(0);

  // the robot shot: a high angle from behind you as the robot rolls in, then (37.05) its own point of view: the lens follows you
  let POV = null;
  const robotCamA = S.cams('blue', [{ pos: [-2.6, 1.6, 8.8], to: [-2.35, 1.5, 8.2], look: [-0.6, 2.15, 2.4], lookTo: [-0.25, 2.0, 2.4], fov: 58, ease: 'out' }]);
  const robotCam = Object.assign((c) => (c.t < 37.05 || !POV ? robotCamA(c) : { pos: POV.pos, look: POV.look, fov: 34 }), { meta: robotCamA.meta, cutTimes: () => [37.05] });
  // ================================================================ shots (times from build/fabrica/timeline.json)
  const shots = {
    // 0.00-3.64 the hook: a row of identical workers dancing in sync on the catwalk and on the floor (low angle, lateral travelling)
    hook: { set: 'fac', cap: 0.72, cam: S.cams('fac', [{ pos: [-4.3, 0.82, 3.35], to: [-3.0, 0.88, 3.15], look: [2.2, 1.45, -0.9], lookTo: [3.3, 1.52, -0.9], fov: 44, ease: 'lin' }]),
      act: (c) => { const t = c.t, b = t * 2 + 0.5;
        master(jobM, t, 'fac', 0, 0, { dance: b });
        CN.show(facing(near([...HOOK_FLOOR, ...HOOK_CAT], 1.0, 0.2).slice(0, 36), 'fac', -3.2, 4.6), 1);
        packing(t, 'fac', PACK_REAR);
        facSteam(c); } },
    // 3.64-5.75 push in on one of them; at «mismo» every head snaps to the camera, at «hombre» the same wink
    hookb: { set: 'fac', cap: 0.72, cam: S.cams('fac', [{ pos: [-1.1, 0.95, 4.1], to: [1.05, 1.16, 2.05], look: [0.75, 1.2, 0.2], lookTo: [0.8, 1.02, 0.2], fov: 40, fovTo: 36, ease: 'out3', t1: 4.45 }, { pos: [1.05, 1.16, 2.05], to: [1.0, 1.14, 1.8], look: [0.8, 1.02, 0.2], lookTo: [0.86, 1.0, 0.2], fov: 36, ease: 'io' }]),
      act: (c) => { const t = c.t, b = t * 2 + 0.5, snap = sstep(4.36, 4.5, t), CX = 1.0, CZ = 1.9;
        master(jobM, t, 'fac', 0.8, 0.2, { show: true, dance: b, k: 1 - snap, pose: 'hips', yaw: lerp(yawTo(0.8, 0.2, -3.2, 4.6), yawTo(0.8, 0.2, CX, CZ), snap), expr: t > 4.79 ? 'smirk' : 'happy', wink: sstep(4.8, 4.88, t), head: [0, 0, 0.2 * sstep(4.5, 4.72, t) + 0.05 * wob(t - 4.8, 2.5, 0.4)], blink: 0 });
        const pts = near(without([...HOOK_FLOOR, ...HOOK_CAT], 0.8, 0.2), CX, CZ).slice(0, 40);
        CN.show(pts.map(([x, z, y = 0]) => cl('fac', x, y, z, lerp(yawTo(x, z, -3.2, 4.6), yawTo(x, z, CX, CZ), snap))), 8);
        packing(t, 'fac', PACK_REAR);
        if (t > 4.84) spr('star', front(jobM, 0.32, -0.36, 0.2), 0.17 * popK(t, 4.84, 0.2), { rot: t * 2 });
        facSteam(c); } },
    // 5.75-6.55 «Tú.»: the blue stage, you alone on a mark, waving
    you: { set: 'blue', cap: 0.72, cam: S.cams('blue', [{ pos: [1.55, 1.0, 5.4], to: [1.2, 1.02, 4.85], look: [0.05, 0.95, 1.2], lookTo: [0.05, 0.98, 1.2], fov: 36, ease: 'out' }]),
      act: (c) => { const t = c.t;
        guy(you, t, 'blue', 0, 1.2, { pose: 'wave', expr: 'happy', face: [1.4, 5.2], mouth: 0.15, at: 'cam', react: [5.78, 'take', { dur: 0.35 }] });
        BLU.showMarks(3); parkBlue(); counter(1); } },
    // 6.55-7.59 «Bailas un paso»: the slate claps, you dance the step (worm's eye)
    dance: { set: 'blue', cap: 0.72, cam: S.cams('blue', [{ pos: [0.62, 0.24, 3.75], to: [0.42, 0.22, 3.45], look: [0.0, 1.02, 1.2], lookTo: [0.02, 1.0, 1.2], fov: 44, ease: 'out' }]),
      act: (c) => { const t = c.t, out = sstep(6.72, 7.05, t);
        guy(you, t, 'blue', 0, 1.2, { expr: 'happy', yaw: 0, at: 'cam' });
        dance(you, youBeat(t), { k: sstep(6.78, 6.95, t) });
        slate.visible = true; slate.position.copy(W3('blue', 0.46 + 1.4 * out, 0.34 + 0.3 * out, 1.82)); slate.rotation.set(-0.12, -0.1, -0.12 * out); slate.userData.stick.rotation.z = 0.55 * (1 - sstep(6.56, 6.62, t));
        BLU.slateD.draw('s1', slateDraw(1));
        guy(adr, t, 'blue', 1.05 + 1.4 * out, 1.95, { yaw: -PI / 2, expr: 'neutral', at: you });
        slate.updateMatrixWorld(true); reach(adr, -1, slate.localToWorld(V(0.24, 0.16, 0)), { pole: [-0.4, -1, -0.3] });
        if (t > 6.62 && t < 6.82) spr('impact', W3('blue', 0.3, 0.74, 1.86), 0.3 * (1 - (t - 6.62) / 0.2), { add: true });
        BLU.showMarks(3); parkBlue(); counter(1); } },
    // 7.59-8.83 «te cambias de sitio»: crane from high, you walk to mark 2; a ghost stays on mark 1 repeating the step
    dance2: { set: 'blue', cap: 0.72, cam: S.cams('blue', [{ pos: [2.9, 4.3, 4.9], to: [2.45, 3.6, 4.35], look: [0.45, 0.42, 0.9], lookTo: [0.55, 0.5, 0.8], fov: 40, ease: 'io' }]),
      act: (c) => { const t = c.t, b = youBeat(t);
        const W = walkPath(t, [[7.74, 0, 1.2], [8.15, 1.1, 1.2]], { scale: SJ, face: [2.4, 6] });
        guy(you, t, 'blue', null, null, { walk: W, expr: 'happy', at: 'cam' });
        dance(you, b, { k: 1 - sstep(7.59, 7.72, t) + sstep(8.32, 8.48, t) });
        if (t > 8.17) { master(jobM, t, 'blue', 0, 1.2, { dance: b, expr: 'happy' }); CG.show([cl('blue', 0, 0, 1.2, 0, { s: SJ * popK(t, 8.17, 0.25) })], 1); sparkle(c, W3('blue', 0, 0.8, 1.2), 8.17, { r: 0.45, n: 10, add: true, s: 0.2 }); }
        BLU.showMarks(5); parkBlue(); counter(2); } },
    // 8.83-10.31 «y lo vuelves a bailar»: frontal travelling, you and 2-3 ghosts in sync
    dance3: { set: 'blue', cap: 0.72, cam: S.cams('blue', [{ pos: [6.6, 1.05, 3.1], to: [6.15, 1.0, 3.55], look: [-0.2, 0.95, 1.15], lookTo: [-0.3, 0.92, 1.15], fov: 34, ease: 'lin' }]),
      act: (c) => { const t = c.t, b = youBeat(t), CX = 6.4, CZ = 3.3;
        guy(you, t, 'blue', 1.1, 1.2, { expr: 'happy', yaw: yawTo(1.1, 1.2, CX, CZ), at: 'cam' }); dance(you, b);
        master(jobM, t, 'blue', 0, 1.2, { dance: b, expr: 'happy' });
        const L = [cl('blue', 0, 0, 1.2, yawTo(0, 1.2, CX, CZ))]; for (const [x, t0] of [[-1.1, 9.0], [-2.2, 9.48]]) if (t > t0) { L.push(cl('blue', x, 0, 1.2, yawTo(x, 1.2, CX, CZ), { s: SJ * popK(t, t0, 0.22) })); sparkle(c, W3('blue', x, 0.8, 1.2), t0, { r: 0.45, n: 10, add: true, s: 0.2 }); }
        CG.show(L, 3); BLU.cnt.visible = false;
        BLU.showMarks(5); parkBlue(); counter(3); } },
    // 10.31-11.91 «Cientos de veces.»: the TAKE counter jumps 3 -> 165, pull back: the floor fills with marks and ghosts
    hundreds: { set: 'blue', cap: 0.86, cam: S.cams('blue', [{ pos: [5.2, 2.6, 6.3], to: [6.0, 6.8, 10.8], look: [2.7, 2.25, 2.3], lookTo: [0.8, 0.2, -2.0], fov: 38, fovTo: 42, ease: 'io' }]),
      act: (c) => { const t = c.t, b = youBeat(t);
        guy(you, t, 'blue', 1.1, 1.2, { expr: 'happy', yaw: 0.2, at: 'cam' }); dance(you, b);
        master(jobM, t, 'blue', 0, 1.2, { dance: b, expr: 'happy' });
        const L = []; BLU.marks.forEach(([x, z], i) => { if (i === 1) return; const t0 = i < 5 ? 0 : 10.36 + 0.011 * i; if (t < t0) return; L.push(cl('blue', x, 0, z, 0, { s: SJ * popK(t, t0, 0.2) })); });
        CG.show(L, 4);
        BLU.showMarks(5 + 58 * sstep(10.32, 11.05, t)); parkBlue();
        counter(Math.round(3 + 162 * sstep(10.31, 10.8, t)));
        BLU.cnt.updateMatrixWorld(true); if (t > 10.31 && t < 10.9) for (let i = 0; i < 3; i++) spr('spark', BLU.cnt.localToWorld(V(-0.55 + i * 0.55, 2.55 + 0.45 * Math.sin(t * 17 + i), 0.12)), 0.18, { add: true, rot: t * 5 + i });
      } },
    // 11.91-13.67 the factory goes dark: the copies stop and stare at the empty microphone in the spotlight
    secret: { set: 'facD', cap: 0.72, cam: S.cams('facD', [{ pos: [0.38, 1.32, 3.8], to: [0.16, 1.22, 2.95], look: [0.0, 1.18, -0.6], lookTo: [0.0, 1.12, -0.8], fov: 40, ease: 'lin' }]),
      act: (c) => { const t = c.t, stop = sstep(11.92, 12.02, t), on = t > 11.98 ? (t < 12.12 ? (Math.sin(t * 90) > 0 ? 1 : 0.3) : 1) : 0;
        master(jobM, t, 'facD', 0, 0, { dance: t * 2 + 0.5, k: 1 - stop, pose: 'stiff', expr: t > 12.0 ? 'shock' : 'happy', head: [0.06 * stop + 0.03 * Math.sin(t * 2.3) * stop, 0.14 * Math.sin((t - 12) * 1.5) * stop, 0.06 * Math.sin((t - 12) * 1.9) * stop] });
        const pts = [...SEMI, ...SEMI_CAT];
        CN.show(pts.map(([x, z, y = 0]) => cl('facD', x, y, z, yawTo(x, z, 0, 0.9) + 0.0)), 8);
        FAC.mic.visible = true; FAC.mic.position.x = 0.16 - 0.06 * sstep(11.91, 13.67, t); // in the gap between the two front copies, not on a face
        FAC.spot.visible = true; FAC.spot.intensity = 4.0 * on; FAC.winM.color.set('#3a4258'); FAC.beam.visible = on > 0; FAC.beam.material.opacity = 0.05 * on; FAC.pool.visible = false;
        if (t > 12.0 && t < 12.6) for (const [x, z] of [[-1.2, -1.0], [1.4, -0.8]]) spr('excl', W3('facD', x, 1.85, z), 0.32 * popK(t, 12.02, 0.2) * (1 - sstep(12.4, 12.6, t)));
      } },
    // 13.67-15.10 «que no es tuya»: you (in the tracksuit) come in, see the microphone and point at yourself: «¿yo?»; every copy shakes its head
    secret2: { set: 'facD', cap: 0.86, cam: S.cams('facD', [{ pos: [0.5, 1.0, 3.85], to: [0.4, 1.0, 3.72], look: [0.55, 1.12, 0.9], lookTo: [0.55, 1.1, 0.9], fov: 48, ease: 'io' }]),
      act: (c) => { const t = c.t;
        const W = walkPath(t, [[13.4, 2.5, 2.5], [13.95, 0.62, 1.55]], { scale: SJ, face: [0.4, 3.8] });
        guy(gym, t, 'facD', null, null, { walk: W, expr: t > 13.95 ? 'shock' : 'neutral', at: t < 13.95 ? W3('facD', 0, 1.3, 0.9) : 'cam', browLift: t > 14.0 ? 12 : 0, react: [13.98, 'take', { dur: 0.5 }] });
        if (t > 13.9) { const k = sstep(13.9, 14.05, t) * (1 - sstep(14.8, 14.98, t)); const a = gym.arms.find((x) => x.side === -1); const q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
          reach(gym, -1, front(gym, 0.34, 0.04, -0.52), { pole: [-1, -0.6, 0.2] }); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } a.finger.visible = t > 14.0 && t < 14.8; }
        if (t > 14.05 && t < 14.6) spr('q', front(gym, 0.1, 0, 0.62), 0.32 * popK(t, 14.05, 0.2), { rot: 0.2 * Math.sin(t * 6) });
        const no = Math.sin(clamp01((t - 14.07) / 0.5) * PI * 3) * 0.45 * (t > 14.07 && t < 14.57 ? 1 : 0);
        master(jobM, t, 'facD', 0, 0, { pose: 'stiff', expr: 'bored', head: [0.05, no, 0] });
        CN.show([...SEMI, ...SEMI_CAT].map(([x, z, y = 0]) => cl('facD', x, y, z, yawTo(x, z, 0.62, 1.55))), 6);
        FAC.mic.visible = true; FAC.spot.visible = true; FAC.spot.intensity = 4.0; FAC.winM.color.set('#3a4258'); FAC.beam.visible = true; FAC.pool.visible = false; FAC.beam.material.opacity = 0.05;
      } },
    // 15.10-16.95 «y casi nadie lo sabe»: close-up, a copy puts a finger to its lips, and so does every one behind it
    secret3: { set: 'facD', cap: 0.72, cam: S.cams('facD', [{ pos: [-0.22, 1.1, 0.45], to: [-0.15, 1.16, 1.05], look: [-0.38, 1.02, -1.27], lookTo: [-0.36, 1.05, -1.4], fov: 36, ease: 'io' }]),
      act: (c) => { const t = c.t, sh = sstep(15.3, 15.52, t);
        const yawC = yawTo(-0.38, -1.27, -0.2, 0.4);
        master(jobM, t, 'facD', -0.38, -1.27, { show: true, yaw: yawC, pose: 'stiff', expr: 'smirk', look: [0, 0], mouth: 0.05 + 0.1 * sh, then: (m) => shushArm(m, sh) });
        if (t > 15.55) spr('shh', front(jobM, 0.4, 0.12, 0.64), 0.28 * popK(t, 15.55, 0.25), { rot: 0.1 * Math.sin(t * 3) });
        const pts = without([...SEMI, ...SEMI_CAT], -0.38, -1.27);
        CN.show(pts.map(([x, z, y = 0]) => cl('facD', x, y, z, yawTo(x, z, -0.2, 0.4))), 6);
        FAC.mic.visible = true; FAC.spot.visible = true; FAC.spot.intensity = 4.0; FAC.winM.color.set('#3a4258'); FAC.beam.visible = true; FAC.pool.visible = false; FAC.beam.material.opacity = 0.05;
      } },
    // 16.95-19.63 «Burton los quiere de setenta y seis centímetros»: the director tapes a red line at 76 cm on the height chart
    size: { set: 'back', cap: 0.72, cam: S.cams('back', [{ pos: [1.5, 0.55, 2.4], to: [1.25, 0.6, 2.0], look: [-0.05, 1.5, -0.6], lookTo: [0.15, 1.35, -0.8], fov: 40, ease: 'io', t1: 17.62 }, { pos: [1.25, 0.6, 2.0], to: [1.7, 1.0, 1.45], look: [0.15, 1.35, -0.8], lookTo: [0.35, 0.8, -1.2], fov: 40, ease: 'io', t1: 18.4 }, { pos: [1.7, 1.0, 1.45], to: [1.6, 1.1, 2.15], look: [0.35, 0.8, -1.2], lookTo: [0.08, 1.12, -1.0], fov: 40, ease: 'io' }]),
      act: (c) => { const t = c.t, turn = sstep(17.35, 17.7, t), cr = sstep(17.55, 17.85, t) * (1 - sstep(18.55, 18.95, t));
        guy(dir, t, 'back', lerp(-0.25, 0.05, turn), -0.85, { yaw: lerp(0.45, 0.85, turn) - 0.85 * sstep(18.6, 19.0, t) * 0.6, expr: t < 17.5 || t > 17.7 ? 'smirk' : 'neutral', mouth: t < 17.55 || t > 18.8 ? 'babble' : 0, talk: 0.6, at: t < 17.5 || t > 17.62 ? 'cam' : W3('back', BCK.chartX - 0.1, 0.85, -1.0), pose: t > 18.95 ? 'present' : 'idle' });
        if (cr > 0) dir.crouch(cr * 0.85);
        const tapeK = sstep(17.86, 18.06, t);
        if (t > 17.6 && t < 18.7) { const P0 = W3('back', BCK.chartX - 0.5 + tapeK, 0.85, -1.36); reach(dir, -1, P0, { pole: [-0.6, -1, 0.2] }); tapeRoll.visible = true; tapeRoll.position.copy(P0).add(V(0, 0, 0.04)); }
        if (t > 18.95) reach(dir, 1, front(dir, 0.45, -0.35, -0.78), { pole: [0.8, -1, 0] });
        BCK.tape.scale.x = Math.max(0.001, tapeK); BCK.tape.position.x = BCK.chartX - 0.5 + tapeK / 2;
        BCK.tag.visible = t > 18.47; BCK.tag.scale.setScalar(popK(t, 18.47, 0.25));
        if (t > 17.9 && t < 18.1) spr('impact', W3('back', BCK.chartX - 0.3, 0.85, -1.3), 0.3, { add: true });
        BCK.bar.visible = false; BCK.tag2.visible = false; onAir(t);
      } },
    // 19.63-21.75 «y tú mides más de un metro veinte»: you against the chart, the head bar stops at 1,27 m; the director shakes his head
    size2: { set: 'back', cap: 0.72, cam: S.cams('back', [{ pos: [1.2, 1.1, 2.85], to: [1.0, 1.16, 2.5], look: [0.31, 1.12, -0.83], lookTo: [0.31, 1.15, -0.85], fov: 44, ease: 'io' }]),
      act: (c) => { const t = c.t, bar = sstep(20.15, 20.6, t);
        guy(you, t, 'back', BCK.chartX, -1.15, { yaw: 0.1, pose: 'stiff', expr: t > 20.7 ? 'smirk' : 'neutral', at: t > 20.7 ? 'cam' : W3('back', BCK.chartX, 2.0, -0.6), headPitch: -0.08 * (1 - sstep(20.6, 20.8, t)) });
        const top = 1.42 + 0.02;
        BCK.bar.visible = true; BCK.bar.position.set(BCK.chartX, lerp(2.15, top, bar) - 0.03 * wob(t - 20.6, 4, 0.2), -1.3);
        BCK.tag2.visible = t > 20.63; BCK.tag2.position.set(BCK.chartX + 0.1, top + 0.22, -1.2); BCK.tag2.scale.setScalar(popK(t, 20.63, 0.25));
        BCK.tape.scale.x = 1; BCK.tape.position.x = BCK.chartX; BCK.tag.visible = true; BCK.tag.scale.setScalar(1);
        const no = t > 20.95 ? Math.sin((t - 20.95) * 14) * 0.35 * (1 - sstep(21.5, 21.75, t)) : 0;
        guy(dir, t, 'back', -0.05, -0.6, { face: [BCK.chartX, -1.1], pose: t > 20.9 ? 'hips' : 'idle', expr: t > 20.9 ? 'bored' : 'neutral', at: you, headYaw: no });
        onAir(t);
      } },
    // 21.75-24.66 «Así que te ruedan con sillas el doble de grandes»: you climb the giant chair and sit, legs dangling; a normal chair slides in
    chair: { set: 'chair', cap: 0.72, cam: S.cams('chair', [{ pos: [1.5, 0.55, 4.4], to: [1.2, 0.75, 3.4], look: [-0.95, 1.15, -0.4], lookTo: [-0.6, 1.45, -0.7], fov: 42, ease: 'io', t1: 23.3 }, { pos: [1.25, 0.75, 3.4], to: [1.0, 0.9, 4.6], look: [-0.55, 1.45, -0.7], lookTo: [-0.95, 1.15, -0.6], fov: 42, fovTo: 44, ease: 'io' }]),
      act: (c) => { const t = c.t, top = 1.06, sx = -0.5, sz = -0.68;
        const jump = clamp01((t - 22.3) / 0.45), air = jump > 0 && jump < 1;
        const x = lerp(-1.25, sx, smooth(jump)), z = lerp(0.35, sz, smooth(jump)), y = jump <= 0 ? 0 : jump >= 1 ? seatY(you, top) : lerp(0, seatY(you, top), smooth(jump)) + 0.55 * Math.sin(PI * jump);
        if (t < 22.79) guy(you, t, 'chair', x, z, { y, yaw: lerp(yawTo(-1.25, 0.35, sx, sz), 0.15, sstep(22.45, 22.75, t)), pose: air ? 'armsUp' : t > 22.05 ? 'cower' : 'idle', expr: t > 22.0 ? 'angry' : 'neutral', at: t < 22.0 ? W3('chair', sx, 1.2, sz) : null });
        else { const boing = wob(t - 22.79, 5, 0.25); guy(you, t, 'chair', sx, sz, { y: seatY(you, top) + 0.06 * boing, sit: 1, yaw: 0.15, pose: t > 23.9 ? 'hips' : 'open', expr: 'happy', at: 'cam' }); you.root.scale.set(SJ * (1 + 0.06 * boing), SJ * (1 - 0.08 * boing), SJ * (1 + 0.06 * boing));
          for (const L of you.legs) L.knee.rotation.x = 0.9 + 0.35 * Math.sin(t * 7 + (L === you.legs[0] ? 0 : PI)); }
        if (t > 22.0 && t < 22.3) you.crouch(sstep(22.05, 22.25, t) * 0.7);
        if (t > 22.79 && t < 23.2) for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; spr('dust', W3('chair', sx + Math.cos(a) * 0.6 * (t - 22.7) * 3, top + 0.05, sz + Math.sin(a) * 0.4), 0.25 * (1 - (t - 22.79) / 0.4), { op: 0.7 }); }
        const sl = sstep(23.3, 23.6, t); CHR.small.position.set(lerp(-3.6, -1.85, sl), 0, 0.0); CHR.small.rotation.y = 0.35 * (1 - sl);
        if (t > 23.47) spr('x2', W3('chair', -1.2, 1.85, -0.3), 0.55 * popK(t, 23.47, 0.25), { rot: 0.1 * Math.sin(t * 3) });
        if (t > 24.0) reach(you, 1, W3('chair', 0.35, 1.95, -0.95).lerp(CHR.mug.getWorldPosition(V(0, 0, 0)).add(V(-0.2, 0.25, 0.1)), 0.5), { pole: [1, -0.5, 0] });
      } },
    // 24.66-26.47 «y el ordenador te encoge»: over the technician's shoulder, the ESCALA slider shrinks you on screen
    chair2: { set: 'fx', cap: 0.86, cam: S.cams('fx', [{ pos: [0.66, 1.48, 0.98], to: [0.5, 1.44, 0.62], look: [0.14, 1.12, -2.15], lookTo: [0.16, 1.11, -2.15], fov: 40, ease: 'io' }]),
      act: (c) => { const t = c.t, k = 1 - 0.5 * sstep(25.25, 25.9, t);
        FX.chair.position.copy(W3('fx', -0.45, 0, -0.95)); FX.chair.rotation.y = yawTo(-0.45, -0.95, 0.1, -2.12);
        seatedTech(t, k);
        FX.scrD.draw('f' + Math.round(t * 30), fxScreenDraw(t, { k }));
        if (t > 25.5 && t < 25.95) spr('spark', W3('fx', 0.5, 1.1, -2.1), 0.12, { add: true, rot: t * 9 });
      } },
    // 26.47-27.71 «Aprendes baile»: from the mirror, you dance; the teacher claps the beat behind you
    train: { set: 'reh', cap: 0.72, cam: S.cams('reh', [{ pos: [0.38, 0.97, -2.82], to: [0.05, 1.0, -2.75], look: [0.18, 0.98, 0.4], lookTo: [0.24, 0.98, 0.4], fov: 42, ease: 'lin' }]),
      act: (c) => { const t = c.t, b = (t - 27.03) * 2 + 4.5;
        guy(gym, t, 'reh', 0, -0.6, { yaw: PI, expr: t > 26.95 ? 'happy' : 'angry', at: 'cam' }); dance(gym, b, { k: sstep(26.5, 26.65, t) });
        guy(teach, t, 'reh', 0.5, 0.55, { yaw: PI - 0.3, expr: 'happy', mouth: 'babble', at: t < 26.9 ? 'cam' : gym }); clap(teach, t, 1, { hz: 2 });
      } },
    // 27.71-28.35 «yoga»: the tree pose on the mat, wobbling
    yoga: { set: 'reh', cap: 0.72, cam: S.cams('reh', [{ pos: [4.45, 0.78, 3.25], to: [4.2, 0.84, 2.95], look: [2.6, 0.78, 0.6], lookTo: [2.6, 0.8, 0.6], fov: 38, ease: 'lin' }]),
      act: (c) => { const t = c.t, wb = Math.sin(t * 13) * 0.07 + Math.sin(t * 7.3) * 0.04;
        winkOf(gym, 0, 0.8);
        guy(gym, t, 'reh', 2.6, 0.6, { yaw: 0.5, pose: 'armsUp', expr: 'angry', mouth: 0.12, at: 'cam', roll: wb, blink: 0 });
        legsTo(gym, [[-0.02, 0.26, 0.12, 0], [0.11, 0, 0, 0]], V(0.02 * Math.sin(t * 13), 0.6, 0), 0, 0);
        for (const a of gym.arms) { a.sh.rotation.z = a.side * (2.65 + 0.12 * Math.sin(t * 11 + a.side)); a.el.rotation.x = -0.55; }
      } },
    // 28.35-29.75 «y hasta a tocar la guitarra»: the guitar and the amp, a big strum at «guitarra» with sparks
    guitar: { set: 'reh', cap: 0.72, cam: S.cams('reh', [{ pos: [-1.05, 0.42, 2.7], to: [-1.35, 0.55, 2.15], look: [-2.05, 1.0, 0.4], lookTo: [-2.05, 1.02, 0.4], fov: 40, ease: 'io' }]),
      act: (c) => { const t = c.t, hit = t > 29.15 ? 1 : 0, up = sstep(28.85, 29.1, t) * (1 - sstep(29.15, 29.2, t));
        winkOf(gym, 0, 0);
        guy(gym, t, 'reh', -2.05, 0.4, { yaw: 0.35, expr: t > 28.75 ? 'angry' : 'neutral', mouth: t > 29.1 ? 0.8 : 0.1, at: t > 29.2 ? 'cam' : null, look: t < 29.2 ? [0.2, -0.5] : undefined, headPitch: t < 29.2 ? 0.15 : -0.1, lean: -0.08 * hit });
        guitar.visible = true; const gp = front(gym, 0.32, 0.04, -0.98); guitar.position.copy(gp); guitar.rotation.set(0, gym.root.rotation.y, 0.5); guitar.scale.setScalar(1.0); guitar.updateMatrixWorld(true);
        reach(gym, 1, guitar.localToWorld(V(0.5, 0.0, 0.06)), { pole: [0.6, -1, 0.3] });
        reach(gym, -1, guitar.localToWorld(V(-0.04 + 0.04 * Math.sin(t * 18), 0.08 + 0.55 * up - 0.12 * sstep(29.15, 29.25, t), 0.12)), { pole: [-0.8, -0.6, 0.3] });
        if (t > 29.15) { sparkle(c, guitar.localToWorld(V(0, 0, 0.2)), 29.15, { r: 0.4, n: 10, add: true, s: 0.22 }); notes(c, REH.amp.localToWorld(V(0, 0.7, 0.2)), 29.15, { n: 4, s: 0.28 }); c.shake = (c.shake || 0) + 0.02 * Math.exp(-(t - 29.15) * 6); }
      } },
    // 29.75-30.63 «para una banda de rock»: the stage, four musicians and every one of them is you
    band: { set: 'rock', cap: 0.72, cam: S.cams('rock', [{ pos: [0.35, 2.95, 7.7], to: [0.22, 2.6, 6.1], look: [0.15, 1.45, -0.6], lookTo: [0.15, 1.5, -0.7], fov: 40, ease: 'out' }]),
      act: (c) => { const t = c.t; bandPlay(c, 30.39); } },
    // 30.63-33.03 «en la que eres todos los músicos»: travelling along the band, the same grimace at «todos», a final pose together
    band2: { set: 'rock', cap: 0.72, cam: S.cams('rock', [{ pos: [-1.5, 1.45, 3.3], to: [-1.28, 1.5, 2.95], look: [-0.62, 1.68, 0.55], lookTo: [-0.62, 1.7, 0.55], fov: 36, ease: 'io', t1: 31.36 }, { pos: [0.28, 2.45, 5.7], to: [0.28, 2.42, 5.35], look: [0.28, 1.52, -0.7], lookTo: [0.28, 1.54, -0.7], fov: 48, ease: 'lin', t1: 32.3, cut: true }, { pos: [0.28, 2.42, 5.35], to: [0.3, 2.95, 6.9], look: [0.28, 1.54, -0.7], lookTo: [0.25, 1.5, -0.7], fov: 48, ease: 'out' }]),
      act: (c) => { const t = c.t; bandPlay(c, 32.5); } },
    // 33.03-35.27 «Seis meses delante de una pantalla azul»: wide, the clock spins, you dance more and more tired
    blue: { set: 'blueW', cap: 0.8, cam: S.cams('blue', [{ pos: [0.9, 1.1, 4.6], to: [0.8, 1.12, 4.0], look: [-0.12, 1.62, -1.3], lookTo: [-0.12, 1.6, -1.3], fov: 44, ease: 'lin' }]),
      act: (c) => { const t = c.t, td = sstep(33.2, 35.0, t);
        winkOf(you, 0, td);
        guy(you, t, 'blue', 0.4, -0.6, { expr: td > 0.5 ? 'tired' : 'happy', yaw: 0.15, mouth: 0.1 + 0.3 * td });
        dance(you, (t - 33) * 2 * (1 - 0.3 * td), { tired: td });
        BLU.clockSpin = (t - 33.03) * 9;
        BLU.showMarks(63); parkBlue(); counter(Math.round(165 + (t - 33.03) * 140));
      } },
    // 35.27-38.07 «con una cámara robot que repite al milímetro»: the robot rolls in on its rail and does its move round you
    robot: { set: 'blue', cap: 0.88, cam: robotCam,
      act: (c) => { const t = c.t;
        winkOf(you, 0, 0.6);
        guy(you, t, 'blue', 0.6, 0.6, { expr: t > 35.95 && t < 36.5 ? 'shock' : 'tired', yaw: 0.1 - 0.25 * sstep(35.6, 35.95, t), mouth: 0.25, at: t > 35.6 ? BLU.hd : null, react: [35.95, 'take', { dur: 0.4 }] }); dance(you, (t - 33) * 1.6, { tired: 0.65 });
        // it rolls in from the left edge (already in frame at the cut), and at «robot» it wakes up: the arm rises, the tally lights
        const inK = sstep(35.27, 35.85, t), u = clamp01((t - 36.3) / 1.65);
        if (t <= 36.3) { BLU.pose(0, lerp(-2.5, -1.4, inK), lerp(-2.5, -1.4, inK)); BLU.el.rotation.x += 0.6 * (1 - sstep(35.75, 36.2, t)); BLU.sh1.rotation.x += 0.25 * (1 - sstep(35.75, 36.2, t)); } else BLU.pose(u);
        BLU.tally.visible = t > 35.91 && Math.sin(t * 8) > -0.2;
        if (t > 35.91 && t < 36.3) { BLU.tally.updateWorldMatrix(true, false); spr('glow', BLU.tally.getWorldPosition(V(0, 0, 0)), 0.5 * (1 - (t - 35.91) / 0.39), { col: '#ff4a3a', add: true }); } BLU.rail.updateWorldMatrix(true, true); robotAim(headW(you)); BLU.hd.updateWorldMatrix(true, true); POV = { pos: BLU.lensW().toArray(), look: headW(you).add(V(0, -0.12, 0)).toArray() };
        if (t > 36.3) for (let i = 0; i < 22; i++) { const v = i / 21; if (v > u) break; spr('glow', W3('blue', ...trailAt(v)), 0.1, { col: '#ff5a6a', add: true, op: 0.8 }); }
        BLU.showMarks(63); counter(Math.round(2400 + (t - 35) * 3));
      } },
    // 38.07-39.67 «el mismo recorrido»: the robot repeats it to the millimetre: the trails of every pass lie on top of each other; you pant
    robot2: { set: 'blue', cap: 0.86, cam: S.cams('blue', [{ pos: [1.2, 0.74, -2.45], to: [0.98, 0.8, -2.0], look: [0.45, 2.2, 4.0], lookTo: [0.5, 2.05, 4.0], fov: 50, ease: 'io' }]),
      act: (c) => { const t = c.t, u = clamp01((t - 38.1) / 1.45), turn = sstep(38.85, 39.2, t), pant = sstep(39.05, 39.3, t);
        winkOf(you, 0, 1);
        // dancing for the robot (your back to us), then you turn round, hands on hips, and pant at the camera
        guy(you, t, 'blue', 0.6, 0.6, { expr: 'tired', yaw: lerp(0.2, yawTo(0.6, 0.6, 1.0, -2.2), turn), mouth: 0.35 + 0.3 * Math.abs(Math.sin(t * 9)), at: turn > 0.5 ? 'cam' : BLU.hd, pose: pant > 0.5 ? 'hips' : 'idle', lean: 0.22 * pant, headPitch: -0.12 * pant * Math.abs(Math.sin(t * 4.5)) });
        if (turn < 1) dance(you, (t - 33) * 1.4, { tired: 0.9, k: 1 - turn });
        BLU.pose(u); BLU.tally.visible = true; BLU.rail.updateWorldMatrix(true, true); robotAim(headW(you));
        // take 1 (red) is drawn whole; this take (yellow) traces exactly over it as the arm goes
        for (let i = 0; i < 40; i++) { const v = i / 39, P = W3('blue', ...trailAt(v)); spr('glow', P, 0.15, { col: '#ff4a5a', add: true, op: 0.85 }); if (v <= u) spr('glow', P, 0.08, { col: '#ffe14a', add: true, op: 1 }); }
        // at «mismo» the ghost of take 1 rides the same path: a translucent shell over the real head
        const gk = sstep(38.28, 38.42, t);
        if (gk > 0) { BLU.hd.updateWorldMatrix(true, false); ghostHead.visible = true; BLU.hd.matrixWorld.decompose(ghostHead.position, ghostHead.quaternion, ghostHead.scale); ghostHead.scale.multiplyScalar(1.22 * gk); }
        // at «recorrido» the check: 0,0 mm
        if (t > 38.63) spr('mm', W3('blue', ...trailAt(0.42)).add(V(0, 0.6, 0)), 0.42 * popK(t, 38.63, 0.25), { map: BLU.mmTex, sx: 2.85, depthTest: false, top: true });
        if (t > 39.1) for (const k of [0, 1]) spr('drop', front(you, 0.15, k ? -0.42 : 0.42, 0.35 - 0.32 * ((t * 1.6 + k * 0.5) % 1)), 0.11, {});
        BLU.showMarks(63); counter(Math.round(2405 + (t - 38) * 3));
      } },
    // 39.67-43.35 «Burton te llama...»: the director claps, gives you a mug «N.º 1», shakes your hand (two angles)
    burton: { set: 'blue', cap: 0.72, cam: S.cams('blue', [{ pos: [2.9, 1.35, 6.0], to: [2.6, 1.38, 5.5], look: [-0.5, 1.4, 0.6], lookTo: [-0.4, 1.38, 0.6], fov: 46, ease: 'io', t1: 41.45 }, { pos: [2.45, 1.55, 3.55], to: [2.3, 1.55, 3.3], look: [-0.05, 1.42, 0.75], lookTo: [-0.05, 1.42, 0.75], fov: 50, ease: 'io', cut: true }]),
      act: (c) => { const t = c.t;
        winkOf(you, 0, 0.6 * (1 - sstep(41.5, 42.5, t)));
        const W = walkPath(t, [[39.45, -1.75, 1.6], [40.45, -0.45, 1.0]], { scale: 1.1, face: [0.6, 0.6] });
        guy(dir, t, 'blue', null, null, { walk: W, expr: 'happy', mouth: t > 40.6 && t < 41.3 ? 'babble' : 0.1, at: you, react: [39.7, 'clap', { dur: 0.9 }] });
        if (t < 40.6) clap(dir, t, 1, { hz: 3 });
        // three quarters to the camera (between it and the director) so your face reads; a little more to him for the handshake
        guy(you, t, 'blue', 0.55, 0.6, { yaw: lerp(yawTo(0.55, 0.6, 0.6, 3.5), yawTo(0.55, 0.6, -0.2, 2.4), sstep(41.25, 41.6, t)), expr: t > 41.0 ? 'happy' : 'tired', mouth: t > 41.1 ? 0.3 : 0.2, at: t > 42.3 || (t > 40.1 && t < 40.6) ? 'cam' : dir, pose: 'idle', lean: 0.15 * (1 - sstep(40.6, 41.2, t)) });
        const give = sstep(40.7, 41.1, t), took = t > 41.15;
        mugN1.visible = t > 40.55;
        if (mugN1.visible) { if (!took) { const P0 = front(dir, 0.55, -0.1, -0.75).lerp(front(you, 0.42, -0.25, -0.62), give); mugN1.position.copy(P0); mugN1.rotation.set(0, dir.root.rotation.y + PI, 0); reach(dir, 1, P0.clone().add(V(0, 0.12, 0)), { pole: [0.6, -1, 0] }); }
          else { const P0 = front(you, 0.38, -0.25, -0.55 + 0.25 * sstep(42.4, 42.7, t)); mugN1.position.copy(P0); mugN1.rotation.set(0, you.root.rotation.y + PI * 0.8, 0); }
          if (give > 0.6) reach(you, 1, mugN1.position.clone().add(V(0, 0.1, 0)), { pole: [0.8, -1, 0] }); }
        if (t > 41.55) { const sh = 0.04 * Math.sin(t * 14) * (1 - sstep(42.4, 42.6, t)); const mid = headW(dir).lerp(headW(you), 0.55).add(V(0, -0.85 + sh, 0.12)); if (t < 42.6) { reach(dir, -1, mid, { pole: [-0.6, -1, 0] }); reach(you, -1, mid.clone().add(V(0.04, 0, 0)), { pole: [-0.6, -1, 0] }); } }
        if (t > 42.6) sparkle(c, front(you, 0.4, -0.25, -0.2), 42.6, { r: 0.35, n: 8, s: 0.14 });
        BLU.showMarks(63); BLU.pose(1); BLU.tally.visible = false; counter(2500);
      } },
    // 43.35-45.51 «Pero cuando los Oompa Loompas cantan»: the copies sing in chorus (mouths open at «cantan»)
    sing: { set: 'fac', cap: 0.72, cam: S.cams('fac', [{ pos: [0.5, 0.9, 4.0], to: [0.3, 1.3, 3.7], look: [0.0, 1.25, 0.0], lookTo: [0.0, 1.15, -0.6], fov: 46, ease: 'io' }]),
      act: (c) => { const t = c.t, sing = sstep(44.5, 44.62, t);
        master(jobM, t, 'fac', 0, 0, { pose: 'hold', expr: 'happy', mouth: Math.min(1, 1.3 * sing * singMouth(t)), round: 0.7 * sing, head: [-0.25 * sing, 0, 0.08 * Math.sin(t * 2.2)] });
        CN.show(near(CHOIR, 0.4, 6.4).map(([x, z, y = 0]) => cl('fac', x, y, z, yawTo(x, z, 0.4, 7.5))), 8);
        if (t > 44.55) { for (const [x, y, z] of [[-2, 2.0, 1.6], [1.5, 2.0, 1.6], [0, 3.4, -2], [-4, 3.4, -2], [3.5, 3.4, -2]]) notes(c, W3('fac', x, y, z), 44.55 + 0.1 * x, { n: 3, s: 0.32, h: 1.6, w: 1.4 });
          for (const [x, z] of [[-0.4, 0.5], [0.4, 0.45]]) notes(c, W3('fac', x, 1.2, z), 44.5, { n: 3, s: 0.2, h: 0.8, w: 0.35, hz: 0.9 }); }
        packing(t, 'fac', PACK_REAR); facSteam(c);
      } },
    // 45.51-47.27 «esa voz no es tuya»: close-up, at «no» you shut your mouth and the song goes on; you look round, lost
    voice: { set: 'fac', cap: 0.72, cam: S.cams('fac', [{ pos: [0.75, 1.2, 3.5], to: [0.6, 1.16, 2.85], look: [0.5, 1.02, 1.6], lookTo: [0.5, 1.0, 1.6], fov: 38, ease: 'io' }]),
      act: (c) => { const t = c.t, shut = sstep(46.05, 46.12, t), look = t > 46.25 ? Math.sin((t - 46.25) * 3.2) : 0;
        master(jobM, t, 'fac', 0.5, 1.6, { show: true, yaw: yawTo(0.5, 1.6, 0.7, 3.2), pose: t > 46.3 ? 'shrug' : 'hold', expr: t > 46.1 ? 'shock' : 'happy', mouth: (1 - shut) * singMouth(t), look: [0.6 * look, 0.05], head: [-0.12 * (1 - shut), 0.3 * look, 0.05 * Math.sin(t * 2.2) * (1 - shut)] });
        CN.show(near(without(CHOIR, 0.5, 1.6), 0.7, 3.2).slice(0, 30).map(([x, z, y = 0]) => cl('fac', x, y, z, yawTo(x, z, 0.4, 7.5))), 6);
        notes(c, W3('fac', 0.5, 1.8, 1.0), 45.51, { n: 6, s: 0.3, h: 1.4, w: 1.8 });
        if (t > 46.2 && t < 46.9) spr('q', front(jobM, 0.1, 0, 0.62), 0.3 * popK(t, 46.2, 0.2), { rot: 0.2 * Math.sin(t * 5) });
        facSteam(c);
      } },
    // 47.27-49.67 «Es del compositor, Danny Elfman»: whip to the recording booth, he sings with passion
    elfman: { set: 'rec', cap: 0.72, cam: S.cams('rec', [{ pos: [1.0, 1.5, 0.65], to: [0.85, 1.52, 0.35], look: [-0.55, 1.45, -1.95], lookTo: [-0.55, 1.47, -1.95], fov: 38, ease: 'io' }]),
      act: (c) => { const t = c.t, big = sstep(48.45, 48.7, t) * (1 - sstep(49.3, 49.6, t));
        guy(comp, t, 'rec', -0.5, -1.95, { yaw: 0, pose: big > 0.5 ? 'fist' : 'talk', expr: big > 0.5 ? 'happy' : 'neutral', mouth: singMouth(t, 0.9), round: singRound(t), at: W3('rec', -0.5, 1.5, -1.25), headPitch: -0.25 * big, browLift: 10 });
        reach(comp, 1, front(comp, 0.05, -0.5, 0.0), { toFace: true, pole: [1, -0.6, 0] });
        notes(c, W3('rec', -0.5, 2.1, -1.6), 47.4, { n: 4, s: 0.26, h: 1.0 });
        recScreens(t);
      } },
    // 49.67-51.87 «Canta todas las voces él solo»: from the desk, the screen fills with tracks VOZ 1, 2, 3...; high and low voices
    elfman2: { set: 'rec', cap: 0.72, cam: S.cams('rec', [{ pos: [-0.55, 1.42, 2.25], to: [-0.42, 1.47, 1.9], look: [-0.14, 1.42, -1.8], lookTo: [-0.08, 1.44, -1.8], fov: 46, ease: 'io' }]),
      act: (c) => { const t = c.t, hi = (t < 50.4 || t > 51.1) ? 1 : 0;
        guy(comp, t, 'rec', -0.5, -1.95, { yaw: 0, pose: hi ? 'fist' : 'think', expr: hi ? 'happy' : 'angry', mouth: singMouth(t, hi ? 1 : 0.7), round: hi ? 0.2 : 0.9, headPitch: hi ? -0.3 : 0.25, browLift: hi ? 18 : -6, at: W3('rec', -0.5, 1.5, -1.25) });
        recScreens(t, 1 + 7 * sstep(49.9, 51.6, t));
        REC.chair.rotation.y = 0.6 * Math.sin(t * 1.3);
      } },
    // 51.87-53.67 «y un ordenador las multiplica»: push into the screen, his face multiplies in a grid
    elfman3: { set: 'rec', cap: 0.72, cam: S.cams('rec', [{ pos: [0.5, 1.52, 2.4], to: [0.55, 1.5, 0.6], look: [0.6, 1.49, -1.6], lookTo: [0.61, 1.48, -1.6], fov: 40, fovTo: 34, ease: 'io' }]),
      act: (c) => { const t = c.t, n = t < 52.19 ? 1 : t < 52.6 ? 4 : t < 52.87 ? 16 : 64;
        guy(comp, t, 'rec', -0.5, -1.95, { yaw: 0, pose: 'talk', expr: 'happy', mouth: singMouth(t), at: W3('rec', -0.5, 1.5, -1.25) });
        REC.scrD.draw('g' + n + '_' + Math.round(t * 30), choirGridDraw(t, n));
        recScreens(t, 8, true);
      } },
    // 53.67-54.87 «igual que a ti»: split screen, your copies and his, singing; thumbs up across the line at «ti»
    mirror: { set: 'split', cap: 0.72, cam: S.cams('split', [{ pos: [0, 1.4, 5.7], to: [0, 1.38, 5.2], look: [0, 1.2, 0], lookTo: [0, 1.2, 0], fov: 40, ease: 'io' }]),
      act: (c) => { const t = c.t, tu = sstep(53.95, 54.15, t);
        master(jobM, t, 'split', 0, 0, { pose: 'hold', expr: 'happy', mouth: singMouth(t), head: [-0.1, 0, 0.06 * Math.sin(t * 2.2)] });
        CN.show([[-2.6, -1.4], [-1.6, -2.2], [-0.7, -1.5], [-2.9, -2.8], [-1.2, -3.0]].map(([x, z]) => cl('split', x, 0, z, 0.1)), 3);
        master(compM, t, 'split', 0, 0, { pose: 'talk', expr: 'happy', mouth: singMouth(t + 0.3), head: [-0.15, 0, 0.06 * Math.sin(t * 2.4)] });
        CC.show([[2.5, -1.5], [1.5, -2.3], [0.7, -1.6], [2.9, -2.9], [1.2, -3.1]].map(([x, z]) => cl('split', x, 0, z, -0.1)), 3);
        guy(you, t, 'split', -0.55, 0.75, { yaw: 0.25 + 0.5 * tu, pose: 'idle', expr: 'happy', mouth: tu > 0.5 ? 0 : singMouth(t), at: tu > 0.3 ? comp : 'cam' });
        guy(comp, t, 'split', 0.6, 0.6, { yaw: -0.25 - 0.5 * tu, pose: 'idle', expr: 'happy', mouth: tu > 0.5 ? 0 : singMouth(t + 0.2), at: tu > 0.3 ? you : 'cam' });
        if (tu > 0) { reach(you, 1, front(you, 0.42, -0.3, -0.45), { pole: [0.8, -1, 0] }); thumbUp(you, 1, tu); reach(comp, -1, front(comp, 0.42, 0.3, -0.45), { pole: [-0.8, -1, 0] }); thumbUp(comp, -1, tu); }
        if (t > 54.15) { sparkle(c, front(you, 0.45, -0.3, -0.3), 54.15, { r: 0.3, n: 6, s: 0.12 }); sparkle(c, front(comp, 0.45, 0.3, -0.3), 54.15, { r: 0.3, n: 6, s: 0.12 }); }
        notes(c, W3('split', -1.8, 1.9, -1.8), 53.67, { n: 3, s: 0.24 }); notes(c, W3('split', 1.8, 2.3, -1.8), 53.7, { n: 3, s: 0.24 });
        splitLine = t < 54.79; // off once the whip out starts, so the turn reads as a pan
      } },
    // 54.87-57.26 «Cientos de trabajadores en la fábrica»: crane up over hundreds of identical workers
    end: { set: 'facE', cap: 0.72, cam: S.cams('facE', [{ pos: [1.32, 0.85, 8.4], to: [2.2, 9.5, 14.5], look: [1.32, 1.3, 3.6], lookTo: [0.0, 0.4, -6.5], fov: 40, fovTo: 44, ease: 'io' }]),
      act: (c) => { const t = c.t;
        packing(t, 'facE', PACK_REAR, 14, 0.9, 8.4);
        master(jobM, t, 'facE', 0, 0, { dance: t * 2 });
        CN.show(HOOK_CAT.map(([x, z, y]) => cl('facE', x, y, z, 0)), 4);
        facSteam(c);
      } },
    // 57.26-60.47 «y solo dos nóminas»: the giant card rack is empty but for two cards; two envelopes stamped; the copies peek in and wink
    end2: { set: 'pay', cap: 0.88, cam: S.cams('pay', [{ pos: [0.9, 2.6, 3.2], to: [1.3, 1.65, 2.6], look: [-0.2, 2.6, -2.6], lookTo: [0.95, 1.2, -0.9], fov: 42, ease: 'io', t1: 57.95 }, { pos: [1.3, 1.65, 2.6], to: [1.25, 1.6, 2.45], look: [0.95, 1.2, -0.9], lookTo: [1.0, 1.18, -0.9], fov: 42, ease: 'io', t1: 58.75 }, { pos: [1.25, 1.6, 2.45], to: [-1.6, 1.45, 1.9], look: [1.0, 1.18, -0.9], lookTo: [-3.1, 1.0, -3.2], fov: 42, ease: 'io', t1: 59.3 }, { pos: [-1.6, 1.45, 1.9], to: [-2.4, 1.38, 1.3], look: [-3.1, 1.0, -3.2], lookTo: [-3.1, 0.95, -3.2], fov: 42, ease: 'io' }]),
      act: (c) => { const t = c.t;
        const s1 = sstep(57.7, 57.88, t) * (1 - sstep(57.92, 58.02, t)), s2 = sstep(58.04, 58.2, t) * (1 - sstep(58.24, 58.36, t));
        guy(acct, t, 'pay', 1.4, -1.45, { y: seatY(acct, 0.52), sit: 1, yaw: 0, expr: t > 58.3 ? 'smirk' : 'neutral', at: t > 58.4 ? 'cam' : PAY.envs[t < 58.0 ? 0 : 1], pose: 'idle' });
        PAY.stamp.visible = true; const e = PAY.envs[t < 58.0 ? 0 : 1].getWorldPosition(V(0, 0, 0)); const lift = t < 58.0 ? s1 : s2; const sp = e.clone().add(V(0, 0.02 + 0.18 * (1 - lift) * (t > 57.6 && t < 58.4 ? 1 : 0.4), 0));
        if (t > 58.4) sp.copy(front(acct, 0.45, -0.2, -0.85));
        PAY.stamp.position.copy(sp); reach(acct, -1, sp.clone().add(V(0, 0.22, 0)), { pole: [-0.8, -1, 0] });
        PAY.stamps[0].visible = t > 57.91; PAY.stamps[1].visible = t > 58.23;
        for (const [t0, k] of [[57.91, 0], [58.23, 1]]) if (t > t0 && t < t0 + 0.4) spr('impact', PAY.envs[k].getWorldPosition(V(0, 0, 0)).add(V(0, 0.05, 0)), 0.3 * (1 - (t - t0) / 0.4), { add: true });
        for (let k = 0; k < 2; k++) { const cw = PAY.cards[k].getWorldPosition(V(0, 0, 0)); if (t > 57.4 && t < 58.4) spr('ring', cw.add(V(0, 0, 0.05)), 0.5 + 0.08 * Math.sin(t * 8 + k), { col: '#ffd43b', op: 0.9 }); }
        // the copies peek round the doorway (bodies hidden by the wall), lean in and wink
        if (t > 58.75) { const lean = sstep(58.85, 59.15, t), wk = sstep(59.45, 59.53, t);
          master(jobM, t, 'pay', 0, 0, { pose: 'idle', expr: wk > 0 ? 'smirk' : 'happy', wink: wk, blink: 0, head: [0, 0, 0.18 * sstep(59.3, 59.45, t)] });
          const CXp = -2.4, CZp = 1.3, L = [];
          [[-2.2, -3.35, -0.3, 0.55], [-4.1, -3.4, 0.0, -0.55], [-2.2, -3.45, 0.3, 0.55], [-4.1, -3.5, 0.6, -0.55], [-2.2, -3.55, 0.9, 0.55]].forEach(([x, z, y, roll], i) => { const lk = sstep(58.85 + 0.06 * i, 59.15 + 0.06 * i, t); L.push(cl('pay', x, y, z, yawTo(x, z, CXp, CZp), { roll: roll * lk, floor: y, noBlob: true })); });
          CN.show(L, 5);
          if (t > 59.55) spr('star', W3('pay', -3.1, 2.3, -3.1), 0.2 * popK(t, 59.55, 0.2), { rot: t * 2 });
        }
      } },
  };

  // ---------------------------------------------------------------- helpers used by the shots (defined after them, called at render time)
  const trailAt = (v) => { const f = clamp01(v) * 39, i = Math.min(38, Math.floor(f)), k = f - i; return trailPts[i].clone().lerp(trailPts[i + 1], k).toArray(); };
  const onAir = (t) => BCK.onAirD.draw('on', (c, W, H) => { c.fillStyle = '#ff3a2a'; c.fillRect(0, 0, W, H); letter(c, 'RODANDO', W / 2, H / 2 + 3, H * 0.6, '#fff4e8'); });
  const seatedTech = (t, k) => {
    guy(tech, t, 'fx', -0.45, -0.95, { y: seatY(tech, 0.52), sit: 1, yaw: yawTo(-0.45, -0.95, 0.1, -2.12), expr: k < 0.9 ? 'smirk' : 'neutral', at: W3('fx', 0.15, 1.15, -2.1), pose: 'idle', lean: 0.12 });
    const mx = 0.14 - 0.14 * (1 - k) * 2; FX.mouse.position.x = mx;
    reach(tech, -1, W3('fx', mx, 0.85, -1.58), { pole: [-0.8, -1, 0.2] });
    reach(tech, 1, W3('fx', -0.5 + 0.03 * Math.sin(t * 9), 0.84, -1.62), { pole: [0.8, -1, 0.2] });
  };
  const recScreens = (t, n = 1, grid = false) => {
    if (!grid) REC.scrD.draw('t' + Math.round(n * 20) + '_' + Math.round(t * 15), tracksDraw(t, n));
    REC.recD.draw(Math.sin(t * 6) > 0 ? 'r1' : 'r0', (c, W, H) => { c.fillStyle = '#1a1a1e'; c.fillRect(0, 0, W, H); const on = Math.sin(t * 6) > 0; c.fillStyle = on ? '#ff3a2a' : '#5a1a1a'; c.beginPath(); c.arc(24, H / 2, 12, 0, 7); c.fill(); letter(c, 'REC', 80, H / 2 + 2, 30, on ? '#ff6a5a' : '#6a2a2a'); });
    REC.faders.forEach((f, i) => { f.position.z = f.userData.z0 + 0.1 * Math.sin(t * 1.3 + i * 0.7); });
  };
  // the band: four of you; tHit = the big hit (flash, jump, arms up)
  const bandPlay = (c, tHit) => {
    const t = c.t, grim = sstep(31.38, 31.5, t) * (1 - sstep(32.1, 32.3, t)), hit = sstep(tHit - 0.06, tHit, t) * (1 - sstep(tHit + 0.55, tHit + 0.8, t));
    const bang = 0.18 * Math.sin(t * 2 * PI * 2), face = (base) => (grim > 0.5 ? 'angry' : hit > 0.5 ? 'happy' : base);
    const common = (o) => ({ expr: face(o.expr || 'happy'), mouth: grim > 0.5 ? 1 : hit > 0.5 ? 0.9 : 0.15, at: grim > 0.3 || hit > 0.3 ? 'cam' : o.at, browLift: grim > 0.5 ? -10 : 0, blink: grim > 0.5 ? 0 : undefined });
    // guitarist
    guy(rk[2], t, 'rock', -0.62, 0.55, { y: 0.6, yaw: 0.25, ...common({ at: t > 30.63 && t < 31.36 ? 'cam' : rk[0] }), headPitch: grim > 0.5 ? -0.1 : bang, pose: hit > 0.5 ? 'cheer' : 'idle', jump: [tHit - 0.05, { h: 0.35, dur: 0.5 }] });
    if (hit < 0.5) { axe2.visible = true; const gp = front(rk[2], 0.32, 0.04, -0.98); axe2.position.copy(gp); axe2.rotation.set(0, rk[2].root.rotation.y, 0.5); axe2.updateMatrixWorld(true); reach(rk[2], 1, axe2.localToWorld(V(0.5, 0, 0.06)), { pole: [0.6, -1, 0.3] }); reach(rk[2], -1, axe2.localToWorld(V(-0.04, 0.08 + 0.1 * Math.sin(t * 16), 0.12)), { pole: [-0.8, -0.6, 0.3] }); }
    else { axe2.visible = true; axe2.position.copy(front(rk[2], 0.32, 0.04, -0.98)); axe2.rotation.set(0, rk[2].root.rotation.y, 0.75); axe2.updateMatrixWorld(true); reach(rk[2], 1, axe2.localToWorld(V(0.5, 0, 0.06)), { pole: [0.6, -1, 0.3] }); } // the hit: the guitar stays on its strap, neck hand on it, the picking arm thrown up
    // bassist
    guy(rk[1], t, 'rock', 0.62, 0.55, { y: 0.6, yaw: -0.3, ...common({ at: rk[2] }), headPitch: grim > 0.5 ? -0.1 : -bang, pose: hit > 0.5 ? 'cheer' : 'idle', jump: [tHit - 0.02, { h: 0.35, dur: 0.5 }] });
    if (hit < 0.5) { bass.visible = true; const gp = front(rk[1], 0.32, 0.04, -1.0); bass.position.copy(gp); bass.rotation.set(0, rk[1].root.rotation.y, 0.45); bass.scale.set(1.15, 1, 1); bass.updateMatrixWorld(true); reach(rk[1], 1, bass.localToWorld(V(0.5, 0, 0.06)), { pole: [0.6, -1, 0.3] }); reach(rk[1], -1, bass.localToWorld(V(-0.04, 0.06 + 0.06 * Math.sin(t * 12), 0.12)), { pole: [-0.8, -0.6, 0.3] }); }
    else { bass.visible = true; bass.position.copy(front(rk[1], 0.32, 0.04, -1.0)); bass.rotation.set(0, rk[1].root.rotation.y, 0.7); bass.scale.set(1.15, 1, 1); bass.updateMatrixWorld(true); reach(rk[1], 1, bass.localToWorld(V(0.5, 0, 0.06)), { pole: [0.6, -1, 0.3] }); }
    // keyboardist (behind the keyboard)
    guy(rk[3], t, 'rock', 1.45, -1.12, { y: 0.6, yaw: -0.3, ...common({ at: rk[1] }), pose: hit > 0.5 ? 'cheer' : 'idle', headPitch: grim > 0.5 ? -0.05 : 0.2 + 0.5 * bang });
    if (hit < 0.5) { RCK.keys.updateMatrixWorld(true); for (const s of [-1, 1]) reach(rk[3], s, RCK.keys.localToWorld(V(-s * 0.25 + 0.05 * Math.sin(t * 9 + s), 0.86 + 0.03 * Math.max(0, Math.sin(t * 14 + s * 2)), 0.05)), { pole: [s * 0.8, -1, 0] }); }
    // drummer (seated on the riser)
    guy(rk[0], t, 'rock', -0.45, -2.05, { y: seatY(rk[0], 0.96 + 0.42), sit: 1, yaw: 0, ...common({ at: 'cam' }), pose: hit > 0.5 ? 'cheer' : 'idle', headPitch: grim > 0.5 ? -0.1 : bang * 1.3 });
    if (hit < 0.5) { RCK.kit.updateMatrixWorld(true); for (const s of [-1, 1]) { const ph = Math.max(0, Math.sin(t * 2 * PI * 4 + (s > 0 ? PI : 0))); const T = RCK.kit.localToWorld(V(s < 0 ? -0.5 : 0.3, 0.75 + 0.25 * ph, s < 0 ? -0.3 : -0.05)); reach(rk[0], s, T, { pole: [s * 0.8, -1, 0] });
      const st = sticks[s < 0 ? 0 : 1]; st.visible = true; const hp = handOf(rk[0], s); st.position.copy(hp); st.lookAt(T.clone().add(V(s * -0.05, -0.2, 0.3))); st.rotateX(PI / 2); st.translateY(0.15); } }
    // the lights: colour pulses on the beat, a strobe on the hit; fans bob
    RCK.lights.forEach((L, i) => { L.material.opacity = 0.07 + 0.08 * Math.max(0, Math.sin(t * 2 * PI * 2 + i)) + 0.25 * hit; });
    for (const cy of RCK.cym) cy.rotation.x = 0.12 * Math.sin(t * 20);
    const m4 = new THREE.Matrix4(); for (let i = 0; i < RCK.fans.n; i++) { const x = -6 + i * 0.48 + 0.15 * Math.sin(i * 3), z = 4.0 + 0.5 * hash(i, 2); m4.makeTranslation(x, 1.42 + 0.1 * hash(i, 3) + 0.12 * Math.max(0, Math.sin(t * 2 * PI * 2 + i)), z); RCK.fans.hm.setMatrixAt(i, m4); } RCK.fans.hm.instanceMatrix.needsUpdate = true;
    if (t > tHit && t < tHit + 0.3) c.flash = (c.flash || 0) + 0.5 * (1 - (t - tHit) / 0.3);
    if (t > tHit) sparkle(c, W3('rock', 0, 2.4, 0.5), tHit, { r: 1.8, n: 14, s: 0.3, dur: 0.8 });
    for (let i = 0; i < 4; i++) spr('smoke', W3('rock', -4 + i * 2.6, 0.9 + 0.2 * Math.sin(t + i), 1.6), 1.6, { op: 0.35, rot: t * 0.2 + i });
  };

  // ---------------------------------------------------------------- screens: default frames (the shots draw their own)
  let splitLine = false;
  const village = (t) => BLU.monD.draw('v' + Math.round(t * 10), (c, W, H) => { c.fillStyle = '#2c66d8'; c.fillRect(0, 0, W, H); c.fillStyle = '#f6f4ee'; c.beginPath(); c.arc(W / 2, H * 0.4, 18, 0, 7); c.fill(); c.fillStyle = '#7fdcbc'; c.fillRect(W / 2 - 14, H * 0.52, 28, 34); c.fillStyle = '#ff3a2a'; if (Math.sin(t * 6) > 0) { c.beginPath(); c.arc(16, 14, 6, 0, 7); c.fill(); } c.fillStyle = '#fff'; c.font = `700 14px ${MONO}`; c.fillText('TC 01:' + String(Math.floor(t)).padStart(2, '0'), W - 90, 18); scan(c, W, H); });
  const leds = (t) => FX.ledD.draw('l' + Math.round(t * 6), (c, W, H) => { c.fillStyle = '#121216'; c.fillRect(0, 0, W, H); for (let j = 0; j < 16; j++) for (let i = 0; i < 3; i++) { const on = hash(i + j * 3, Math.round(t * 6)) > 0.45; c.fillStyle = on ? ['#3aff6a', '#ffd43b', '#3ac8ff'][i] : '#2a2a30'; c.fillRect(10 + i * 18, 8 + j * 15, 8, 6); } });

  // ================================================================ sets: the light of each place
  const sets = {
    fac: { group: G.fac, env: RIG.interior({ practical: '#ffe0b0', az: -35, el: 52, exposure: 1.02, fog: ['#e8d6c4', 26, 90], bg: '#e8d6c4', hemi: ['#fff6ec', '#8a6a58', 0.6], sun: ['#fff0d8', 2.3, RIG.dir(-35, 55)], bloom: 0.2, bloomThreshold: 1.5, grade: { contrast: 1.14, lift: [0.0, -0.004, -0.008], gain: [1.02, 1.0, 0.97], split: { shadow: '#3a4a6a', high: '#ffcc90', amt: 0.12 } }, fill: ['#ffe8c8', 0.45, 'cam', -1], rim: ['#ffffff', 0.8, 'cam', 1], warm: 0.45, shadowSize: 16 }) },
    facD: { group: G.fac, env: RIG.interior({ night: true, practical: '#ffe0b0', fog: ['#140f1c', 7, 30], bg: '#0e0a14', exposure: 1.1, bloom: 0.32, bloomThreshold: 1.25, hemi: ['#4a4a6a', '#0c0a10', 0.26], sun: ['#ffe6c0', 0.55, RIG.dir(10, 82)], fill: ['#ffd8a0', 0.4, 'cam', -1], rim: ['#9ab8ff', 1.1, 'cam', 1], shadowSize: 8, vig: 0.62 }) },
    facE: { group: G.fac, env: RIG.interior({ practical: '#ffe0b0', az: -35, el: 52, exposure: 1.02, fog: ['#e8d6c4', 30, 100], bg: '#e8d6c4', hemi: ['#fff6ec', '#8a6a58', 0.62], sun: ['#fff0d8', 2.3, RIG.dir(-35, 55)], bloom: 0.2, bloomThreshold: 1.5, grade: { contrast: 1.14, lift: [0.0, -0.004, -0.008], gain: [1.02, 1.0, 0.97], split: { shadow: '#3a4a6a', high: '#ffcc90', amt: 0.12 } }, fill: ['#ffe8c8', 0.4, 'cam', -1], warm: 0.45, shadowSize: 26 }) },
    blue: { group: G.blue, env: RIG.interior({ practical: '#ffffff', fog: ['#0e0e16', 16, 52], bg: '#0c0c12', exposure: 1.02, hemi: ['#e8eeff', '#202430', 0.6], sun: ['#ffffff', 2.15, RIG.dir(25, 58)], bloom: 0.18, bloomThreshold: 1.6, fill: ['#f0f4ff', 0.5, 'cam', -1], rim: ['#ffffff', 0.9, 'cam', 1], warm: 0.1, sat: 1.12, shadowSize: 10 }) },
    blueW: { group: G.blue, env: RIG.interior({ practical: '#ffffff', fog: ['#0e0e16', 16, 52], bg: '#0c0c12', exposure: 1.0, hemi: ['#e0e8ff', '#202430', 0.56], sun: ['#fff4e8', 2.1, RIG.dir(-30, 50)], bloom: 0.18, bloomThreshold: 1.6, fill: ['#f0f4ff', 0.45, 'cam', -1], warm: 0.0, sat: 1.1, shadowSize: 12, vig: 0.45 }) },
    back: { group: G.back, env: RIG.interior({ practical: '#ffc890', fog: ['#2a2622', 8, 30], bg: '#1e1a16', exposure: 1.1, hemi: ['#ffe8d0', '#3a2e24', 0.62], sun: ['#fff0d8', 2.3, RIG.dir(-40, 45)], warm: 0.55, shadowSize: 6 }) },
    chair: { group: G.chair, env: RIG.interior({ practical: '#ffd8a0', fog: ['#3a2e26', 10, 36], bg: '#2a201a', exposure: 1.1, hemi: ['#ffeedd', '#5a4434', 0.66], sun: ['#fff2dc', 2.5, RIG.dir(-50, 45)], warm: 0.6, shadowSize: 7 }) },
    fx: { group: G.fx, env: RIG.interior({ night: true, practical: '#9ac8ff', fog: ['#10141c', 5, 22], exposure: 1.15, hemi: ['#6a7aa0', '#101014', 0.48], sun: ['#c8d8ff', 1.4, RIG.dir(170, 35)], fill: ['#9ac8ff', 0.7, 'cam', -1], rim: ['#ffc890', 1.0, 'cam', 1], shadowSize: 5 }) },
    reh: { group: G.reh, env: RIG.interior({ practical: '#fff0e0', fog: ['#e8dcd0', 10, 34], bg: '#e8dcd0', exposure: 1.1, hemi: ['#fff8f0', '#8a6a5a', 0.75], sun: ['#fff4e4', 2.4, RIG.dir(160, 40)], fill: ['#fff0e0', 0.45, 'cam', -1], warm: 0.4, shadowSize: 7 }) },
    rock: { group: G.rock, env: RIG.interior({ night: true, practical: '#ff8ac8', fog: ['#120a1a', 9, 40], bg: '#0a0612', exposure: 1.15, hemi: ['#6a4a8a', '#0a0610', 0.5], sun: ['#ffe0f0', 2.2, RIG.dir(15, 55)], fill: ['#ff9ad8', 0.55, 'cam', -1], rim: ['#7ab8ff', 1.8, 'cam', 1], sat: 1.2, bloom: 0.9, shadowSize: 9 }) },
    rec: { group: G.rec, env: RIG.interior({ night: true, practical: '#ffc078', fog: ['#16121c', 7, 28], exposure: 1.16, hemi: ['#8a7a9a', '#141018', 0.52], sun: ['#ffe2c4', 1.8, RIG.dir(20, 50)], fill: ['#ffc078', 0.6, 'cam', -1], rim: ['#ffcf9a', 1.0, 'cam', 1], warm: 0.25, shadowSize: 7 }) },
    pay: { group: G.pay, env: RIG.interior({ practical: '#f0ffe0', fog: ['#c8d0b8', 9, 32], bg: '#b8c0a8', exposure: 1.08, hemi: ['#f4fff0', '#5a5a44', 0.72], sun: ['#fffef0', 2.3, RIG.dir(-30, 55)], warm: 0.2, sat: 1.05, shadowSize: 7 }) },
    split: { group: G.split, env: RIG.interior({ practical: '#ffffff', fog: ['#202028', 9, 30], exposure: 1.1, hemi: ['#f0f0ff', '#303040', 0.7], sun: ['#ffffff', 2.3, RIG.dir(0, 50)], fill: ['#fff4e8', 0.5, 'cam', -1], shadowSize: 6 }) },
  };

  // ================================================================ frame(t): resets, then the shot's act() runs; after(): DOM and faces
  const ALL = [you, jobM, jobB, gym, ...rk, dir, comp, compM, teach, tech, norm, acct, adr];
  let splitEl = null;
  const splitOf = () => { if (splitEl && splitEl.isConnected) return splitEl; const ov = document.getElementById('ov') || document.body; splitEl = document.createElement('div'); splitEl.id = 'fbsplit'; ov.appendChild(splitEl); return splitEl; };
  const frame = (t) => {
    nSpr = 0; for (const s of sprites) s.visible = false;
    for (const p of props) { p.visible = false; p.scale.setScalar(p.userData.s0 || 1); }
    CL.reset(); thumbReset(); splitLine = false;
    for (const ch of ALL) { ch.wink = 0; ch.sweat = 0; ch.root.scale.setScalar(ch.root.userData.s0); }
    FAC.tick(t); FAC.mic.position.x = 0; FAC.beam.visible = false; FAC.pool.visible = false; FAC.mic.visible = false; FAC.spot.visible = false; FAC.winM.color.set('#ffffff');
    BLU.pose(0, -6.6, -6.6); BLU.tally.visible = false; BLU.showMarks(63); BLU.clockSpin = 0; BLU.cnt.position.set(3.4, 0, 2.6); BLU.cnt.rotation.y = 0.45; BLU.cnt.visible = true;
    village(t); leds(t); counter(165);
    BCK.tape.scale.x = 1; BCK.tape.position.x = BCK.chartX; BCK.tag.visible = true; BCK.tag.scale.setScalar(1); BCK.bar.visible = false; BCK.tag2.visible = false;
    CHR.small.position.set(-1.85, 0, 0); CHR.small.rotation.y = 0;
    PAY.stamps[0].visible = false; PAY.stamps[1].visible = false;
    FX.scrD.draw('idle', fxScreenDraw(0, { k: 1 }));
    recScreens(t, 1);
  };
  const after = (t) => {
    const el = splitOf(); el.style.display = splitLine ? 'block' : 'none';
    // the studio clock: normal time, or spinning (six months)
    const sp = BLU.clockSpin || 0; BLU.hM.rotation.z = -(1.1 + sp * 2 * PI); BLU.hH.rotation.z = -(3.4 + sp * 2 * PI / 12);
    // faces with the life layer: repaint when the wink or the sweat changed
    for (const ch of ALL) if ((ch._wkDrawn ?? 0) !== (ch.wink || 0) || (ch._swDrawn ?? 0) !== (ch.sweat || 0)) { ch._fk2 = null; ch._fk = null; }
  };

  return { sets, shots, cards: CARDS, css: CSS, cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' }, frame, after };
}
