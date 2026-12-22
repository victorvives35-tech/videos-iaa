// "Vengadores: Doomsday" (2026). Sets, cast, shots and cards for videos/doomsday.txt (motor 3). Sister chapter of ironman.js:
// the same toon designs for the actor, the Marvel boss, the director and the channel's armoured hero.
// You are the actor of Iron Man, back at Marvel as the villain. At Hall H (2024) you hide in a row of identical masked
// villains, step forward and take the mask off; thousands of fans shout your name; «Nueva máscara... misma misión». The boss
// had sworn your death would never be undone: will the ones who cried for you forgive you? It was the boss's idea (the patio,
// 2023: «¿Volver... como qué?»); the comics; the five-hour live of chairs; Pinewood, false names, you behind the mask looking
// at your old team from the other side; the record (USA and Spain); and the twist: before Iron Man you had already met
// Marvel to play the villain. The villain does not have Iron Man's face: Iron Man had the villain's face.
// Nothing from the film or Marvel is recreated: the villain is our own design (a faceted obsidian mask with two slanted
// magenta slits and a three-point crest, an aubergine velvet tunic and hood with aged-copper trim, black leather gloves; no
// green, no silver, no rivets, no cape); the hero is the channel's armour (matte cobalt and graphite, a dome helmet with a
// horizontal amber visor, a lime rhombus on the left shoulder). No logos, no Comic-Con eye, no lettering, music or scenes.
// Sets: Hall H (2024), a living room at night (2024), a Los Angeles patio (2023), the study at night, the live-stream stage
// of the chairs (2025), Pinewood (2025), a US multiplex lobby (2026), a Madrid cinema (2026), the anniversary talk (2023)
// and the 2004 meeting room.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from '../character.js';
import * as F from '../fruita.js';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { mesh, toonMat, outline, outlineMat, canvasTex } from '../toon.js';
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
const tube = (a, b, r, col, th = 0.004, seg = 8) => { const d = b.clone().sub(a), L = d.length(); const m = cylM(r, r, L, col, 0, 0, 0, th, seg); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
const curveTube = (pts, r, col, th = 0.004) => outline(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 4), r, 6), typeof col === 'string' ? toonMat(col) : col), th);
const FONT = '"DejaVu Sans", sans-serif', CH = '"Inter Display", "DejaVu Sans", sans-serif';
const popK = (t, t0, d = 0.25) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 0.35 * Math.sin(u * PI) * (1 - u) * 2 - (1 - u) * (1 - u) * (1 - u); };
const q20 = (x) => Math.round(x * 20) / 20;
const wob = (x, hz = 3, d = 0.3) => (x > 0 ? Math.exp(-x / d) * Math.sin(2 * PI * hz * x) : 0);

// ---------------------------------------------------------------- people (generic toons, no likeness)
const WSK = '#f0d2b4', KSK = '#f6dcc4', MSK = '#e2b48c', DSK = '#9a6844', PSK = '#f4dcc8', YSK = '#f2d0b0', IRIS = '#3aa05a';
const dress = (top, top2, o = {}) => ({ skin: o.skin || WSK, top, top2, glove: o.glove || '#f0e2cf', boot: o.boot || '#2a2420', outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', tie: o.tie,
  hair: o.hair, mop: o.mop, mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: o.flare, hem: o.hem,
  blush: o.blush || 'rgba(0,0,0,0)', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket, belt: o.belt, badge: o.badge, cuffs: o.cuffs,
  iris: o.iris, wrinkles: o.wrinkles, pasta: o.pasta, stubble: o.stubble, freckles: o.freckles });
const AUB = '#4b1a42', AUB2 = '#36112f', COP = '#b8703e', OBS = '#17111f', MAG = '#ff2ad8', GLV = '#18141c';
const PAL = {
  // you, 2024-2026: salt-and-pepper curls, a short grey beard (built below), green eyes, laughter lines
  youH: dress(AUB, AUB2, { outfit: 'plain', skin: YSK, glove: GLV, boot: '#16121a', iris: IRIS, wrinkles: true, skirt: AUB, skirtLen: 0.8, flare: 0.46, hem: COP }),
  youP: dress('#24345a', '#c8bca4', { outfit: 'shirt', skin: YSK, glove: '#f0d0b0', boot: '#6a4a32', iris: IRIS, wrinkles: true, button: '#e8e4d8' }),
  youS: dress('#1e5a66', '#2a2a32', { outfit: 'plain', skin: YSK, glove: '#f0d0b0', boot: '#2a2420', iris: IRIS, wrinkles: true }),
  youC: dress('#16161a', '#16161a', { outfit: 'suit', skin: YSK, glove: '#f0d0b0', boot: '#0e0e10', iris: IRIS, wrinkles: true }),
  // you in 2004: black curls, clean-shaven, a brown leather jacket over a grey T-shirt, jeans
  you04: dress('#6a4026', '#3a4a6a', { outfit: 'suit', skin: YSK, glove: '#f0d0b0', boot: '#3a2a1e', iris: IRIS }),
  // the identical masked villains of Hall H (faces never seen)
  hood: dress(AUB, AUB2, { outfit: 'plain', skin: YSK, glove: GLV, boot: '#16121a', skirt: AUB, skirtLen: 0.8, flare: 0.46, hem: COP }),
  // the Marvel boss: short, red curls going grey (built below), a big watch; maroon turtleneck (Hall H, the talk), maroon polo (patio)
  prod: dress('#7a2430', '#3a4a6a', { outfit: 'plain', skin: PSK, boot: '#2a1e16', blush: '#f0a8a0' }),
  // his wife and producer: a straight black bob with a fringe, bottle-green glasses (3D, built below), white linen, wooden beads
  susan: dress('#f4f2ec', '#e8e2d4', { outfit: 'shirt', skin: KSK, bob: '#141216', boot: '#c8a878', button: '#ffffff', blush: '#f0b4a8' }),
  // the director of Iron Man, 15 years on: tall and thin, shaved head, round thick glasses, olive cap, grey stubble, a cardigan
  fav: dress('#7a6a58', '#3a3e48', { outfit: 'shirt', skin: KSK, glasses: '#1e1a16', pasta: true, style: 'cap', hat: '#6a6a42', trim: '#55552f', boot: '#4a3a2a', button: '#d8ccb8', stubble: '#8a8a8e' }),
  // the boy (8 in 2024): brown spikes (built below), freckles; striped pyjamas / a red coat and a wool hat (2026)
  kidP: dress('#8ab4e8', '#8ab4e8', { outfit: 'plain', skin: KSK, boot: '#e8e0d4', freckles: true, blush: '#f4a8a0' }),
  kidC: dress('#c8322a', '#2a3448', { outfit: 'plain', skin: KSK, boot: '#3a2a1e', freckles: true, blush: '#f4a8a0', style: 'beanie', hat: '#2a5ab0', trim: '#f4f0e4' }),
  // Hall H fans and cosplayers (summer 2024, home-made heroes of our own design)
  fA: dress('#f07a2a', '#2a2a34', { outfit: 'plain', skin: WSK, mop: '#3a2414', boot: '#2a2a2a' }),
  fB: dress('#1a8a8a', '#e8e4dc', { outfit: 'plain', skin: MSK, bob: '#2ad8c8', boot: '#e8e8e8', blush: '#f0a0b0' }),
  fC: dress('#3a3a44', '#4a5a7a', { outfit: 'plain', skin: DSK, mop: '#16120e', boot: '#e8e6e0', shortBeard: '#16120e' }),
  fD: dress('#e8c040', '#3a4a6a', { outfit: 'plain', skin: KSK, mop: '#c8903a', boot: '#3a3a3a', glasses: '#2a2a2a' }),
  fE: dress('#c8508a', '#2a2a34', { outfit: 'plain', skin: PSK, bob: '#6a2a1a', boot: '#2a2a2a' }),
  // the crew: the live-stream techs (also the Hall H photographers): black T-shirts, headsets
  tA: dress('#22222a', '#3a3e48', { outfit: 'plain', skin: MSK, mop: '#2a1a12', boot: '#2a2a2a' }),
  tB: dress('#2c3444', '#22262e', { outfit: 'hoodie', skin: WSK, mop: '#a8783a', shortBeard: '#a8783a', boot: '#e8e6e0' }),
  tC: dress('#5a2a2a', '#2a2a30', { outfit: 'plain', skin: DSK, mop: '#16120e', boot: '#3a3a3a', style: 'cap', hat: '#2a2a30', trim: '#1a1a1e' }),
  // Pinewood: the three hero actors in costumes of our own design, two crew in raincoats
  heroA: dress('#e8742a', '#d8641e', { outfit: 'plain', skin: WSK, mop: '#5a3a1e', boot: '#3a2a20', belt: '#3a2a20' }),
  heroB: dress('#c8962a', '#2a2a34', { outfit: 'suit', skin: MSK, mop: '#1e1612', boot: '#4a3020', shortBeard: '#1e1612' }),
  heroC: dress('#f0f0ec', '#1e5a6a', { outfit: 'plain', skin: DSK, mop: '#16120e', boot: '#1e5a6a', glove: '#1e5a6a' }),
  rA: dress('#e8c020', '#2a3448', { outfit: 'hoodie', skin: KSK, mop: '#6a3a1e', boot: '#2a2a2a' }),
  rB: dress('#24305a', '#2a2a30', { outfit: 'hoodie', skin: MSK, mop: '#16120e', boot: '#2a2a2a' }),
  // the winter fans (the US lobby, the Madrid queue) and the two cinema staff
  wA: dress('#2a5aa8', '#2a2a34', { outfit: 'hoodie', skin: KSK, mop: '#3a2414', boot: '#3a2a1e', style: 'beanie', hat: '#e8c040', trim: '#c8a020' }),
  wB: dress('#8a3a8a', '#2a2a34', { outfit: 'plain', skin: MSK, bob: '#16120e', boot: '#2a2a2a', style: 'beanie', hat: '#e8e4dc', trim: '#c8c4bc' }),
  wC: dress('#3a6a4a', '#3a3e48', { outfit: 'suit', skin: WSK, hair: '#9a9aa0', boot: '#2a2a2a', glasses: '#2a2a2a' }),
  wD: dress('#c84a2a', '#2a2a34', { outfit: 'hoodie', skin: DSK, mop: '#16120e', boot: '#e8e8e8' }),
  wE: dress('#5a4a3a', '#2a2a34', { outfit: 'suit', skin: PSK, bob: '#c8903a', boot: '#3a2a1e', style: 'beanie', hat: '#c8322a', trim: '#a8222a' }),
  eA: dress('#1e1e24', '#1e1e24', { outfit: 'plain', skin: MSK, mop: '#16120e', boot: '#1a1a1a', style: 'cap', hat: '#c8222a', trim: '#a01a20' }),
  eB: dress('#1e1e24', '#1e1e24', { outfit: 'plain', skin: KSK, bob: '#c8903a', boot: '#1a1a1a', style: 'cap', hat: '#c8222a', trim: '#a01a20' }),
  vend: dress('#5a4a3a', '#3a3e48', { outfit: 'shirt', skin: '#e8c4a0', style: 'flatcap', hat: '#4a4038', trim: '#3a3028', mustache: '#a8a8a8', boot: '#2a2420', button: '#e0d0b0' }),
  // 2004: the executives (a beige trouser suit; a ponytail and a blazer over a black T-shirt)
  exW: dress('#d8c8a4', '#cbb994', { outfit: 'suit', tie: '#f4f0e4', skin: KSK, bob: '#6a3a1e', boot: '#3a2a1e' }),
  exM: dress('#3a3e4a', '#2a2e38', { outfit: 'suit', skin: WSK, mop: '#5a4a32', boot: '#1a1a1e' }),
};

// ---------------------------------------------------------------- cards (the channel's lettering, as in ironman/siempre)
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc.r { align-items: flex-end; transform-origin: 100% 50%; }
.sc.loc i { font-style: normal; background: #ffb43a; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.sm { font-size: 42px; padding: 10px 22px 6px; border-width: 6px; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.loc b.xxs { font-size: 72px; -webkit-text-stroke-width: 14px; letter-spacing: -1px; }
.sc.loc b.xs { font-size: 92px; -webkit-text-stroke-width: 16px; letter-spacing: -1px; }
.sc.loc u { text-decoration: none; display: inline-block; background: #111; color: #ffb43a; border-radius: 16px; padding: 9px 20px 7px; font: 800 36px/1 'Inter Display'; transform: rotate(-2deg); box-shadow: 0 7px 0 rgba(0,0,0,.3); }
.sc.title { text-align: center; }
.sc.title .tt { font: 900 150px/0.92 'Inter Display'; color: #ffd43b; -webkit-text-stroke: 24px #111; paint-order: stroke fill; letter-spacing: -3px; text-shadow: 0 12px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.title .tt.s { font-size: 92px; color: #fff; -webkit-text-stroke-width: 16px; letter-spacing: -2px; }
.sc.title .yr { display: inline-block; background: #c8327a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 60px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); margin-top: 10px; }
.sc.quote { text-align: right; }
.sc.quote .q { display: inline-block; text-align: center; background: #fffaf0; border: 8px solid #111; border-radius: 34px; padding: 22px 34px 18px; box-shadow: 0 12px 0 rgba(0,0,0,.3); font: 900 62px/1.04 'Inter Display'; color: #111; letter-spacing: -1px; }
.sc.quote .q em { font-style: normal; color: #c8227a; }
.sc.quote .by { display: inline-block; margin-top: 14px; background: #111; color: #ffb43a; border-radius: 18px; padding: 10px 22px 8px; font: 800 32px/1 'Inter Display'; transform: rotate(-2deg); }
.sc.tag { display: inline-block; font-style: normal; background: #ffb43a; color: #111; border: 6px solid #111; border-radius: 22px; padding: 10px 22px 6px; font: 900 40px/1 'Inter Display'; box-shadow: 0 8px 0 rgba(0,0,0,.3); white-space: nowrap; transform-origin: 0 50%; }
.sc.tag em { font-style: normal; color: #c8323a; }
.sc.pov { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }
`;
const CARDS = {
  // on screen from frame 0 (the motor 3 title: 1.2 s), at the top, off the mask
  title: { html: `<div class="tt s">VENGADORES:</div><div class="tt">DOOMSDAY</div><div class="yr">2026</div>`, cls: 'title', style: 'left:0; top:56px; width:1080px', anim: 'pop' },
  name: { html: `<i class="sm">EL ACTOR DE IRON MAN</i><b class="xxs">ROBERT DOWNEY JR.</b><u>COMIC-CON · SAN DIEGO · 2024</u>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide' },
  quote: { html: `<div class="q">«NEW MASK,<br><em>SAME TASK</em>»</div><br><div class="by">— DOWNEY, CON LA MÁSCARA EN LA MANO</div>`, cls: 'quote', style: 'right:40px; top:64px; width:1000px', anim: 'pop', dur: 1.9 },
  feige: { html: `<i class="sm">EL JEFE DE MARVEL STUDIOS</i><b class="xxs">KEVIN FEIGE</b><u>LO JURÓ EN DIC. 2023</u>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide' },
  susan: { html: `<i class="sm">SU MUJER Y PRODUCTORA</i><b class="xxs">SUSAN DOWNEY</b>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide' },
  doom: { html: `<i class="sm">EL VILLANO DE LOS CÓMICS</i><b class="xs">DOCTOR DOOM</b><u>EN ESPAÑA, «DOCTOR MUERTE»</u>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide' },
  chairs: { html: `<b class="xxs">27 SILLAS · 5 H 27 MIN</b><u>275 MILLONES DE VISUALIZACIONES · MARZO 2025</u>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide', hold: true, dur: 2.5 },
  set: { html: `<i class="sm">RODAJE · PINEWOOD (INGLATERRA) · 2025</i>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide', dur: 2.0 },
  money: { html: `<i class="sm">RÉCORD · PRIMER DÍA EN EE. UU.</i><b class="xxs"><span data-count="180" data-dur="0.8" data-delay="0.15">0</span> MILLONES $</b>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide', dur: 2.72 },
  spain: { html: `<i class="sm">RÉCORD · PRIMER DÍA EN ESPAÑA</i><b class="xxs">3,4 MILLONES €</b>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide', dur: 0.72 },
  favreau: { html: `<i class="sm">EL DIRECTOR DE IRON MAN</i><b class="xxs">JON FAVREAU</b><u>LO CONTÓ EN 2023</u>`, cls: 'loc', style: 'left:52px; top:70px', anim: 'slide', dur: 1.62 },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
const rtex = (w, h, draw, rx = 1, ry = 1) => { const t = tex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function fitLetter(c, s, x, y, maxW, size, col = '#111', font = FONT, w = 900) { let z = size; c.font = `${w} ${z}px ${font}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `${w} ${z}px ${font}`; } letter(c, s, x, y, z, col, font, w); }
function chLetter(c, s, x, y, maxW, size, col = '#ffffff', sw = 0.16) { let z = size; c.font = `900 ${z}px ${CH}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `900 ${z}px ${CH}`; }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (sw > 0) { c.lineWidth = z * sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); return z; }
const scan = (c, W, H, a = 0.14, st = 4) => { c.fillStyle = `rgba(0,0,0,${a})`; for (let y = 0; y < H; y += st) c.fillRect(0, y, W, st / 2); };
const woodDraw = (base, line, n = 8) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { c.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.07)'; c.fillRect(0, i * H / n, W, H / n); c.fillStyle = line; c.fillRect(0, i * H / n, W, 3); c.fillRect(hash(i, 5) * W, i * H / n, 3, H / n); }
  c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const y = hash(i, 9) * H; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 16) c.lineTo(x, y + 3 * Math.sin(x * 0.03 + i)); c.stroke(); } };
const concreteDraw = (base, seed = 1) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hash(i, seed) > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + 0.05 * hash(i, seed + 1)})`; c.beginPath(); c.arc(hash(i, seed + 2) * W, hash(i, seed + 3) * H, 2 + 8 * hash(i, seed + 4), 0, 7); c.fill(); } };
const tileDraw = (base, grout, n = 8, alt) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); if (alt) { c.fillStyle = alt; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if ((i + j) % 2) c.fillRect(i * W / n, j * H / n, W / n, H / n); } c.fillStyle = grout; for (let i = 0; i <= n; i++) { c.fillRect(i * W / n - 1, 0, 2, H); c.fillRect(0, i * H / n - 1, W, 2); } };
const curtainDraw = (a, b, n = 18) => (c, W, H) => { for (let x = 0; x < W; x++) { const k = 0.5 + 0.5 * Math.sin(x / W * PI * n); c.fillStyle = new THREE.Color(a).lerp(new THREE.Color(b), k).getStyle(); c.fillRect(x, 0, 1, H); } };
const stripeDraw = (a, b, n = 8, vert = true) => (c, W, H) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? b : a; if (vert) c.fillRect(i * W / n, 0, W / n, H); else c.fillRect(0, i * H / n, W, H / n); } };
const signMat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...o });
const signDraw = (s, bg, fg, sub) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = Math.max(4, H / 18); c.strokeRect(H / 18, H / 18, W - H / 9, H - H / 9);
  fitLetter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, W * 0.84, H * (sub ? 0.4 : 0.56), fg, CH); if (sub) fitLetter(c, sub, W / 2, H * 0.74, W * 0.8, H * 0.2, fg, CH, 800); };

// ---- the villain (our design), drawn: centre of the mask at (x, y), mask half-width r. o.style: 'comic' (flat colours and
// halftone), 'pencil' (a sketch on paper), 'card' (marker on cardboard), 'poster'; o.glow 0..1 the slits; o.wave the tunic
// ripple (phase); o.body false = the mask alone
function villainArt(c, x, y, r, o = {}) {
  const st = o.style || 'comic', pencil = st === 'pencil', card = st === 'card', LW = r * (pencil ? 0.05 : 0.08), gl = o.glow ?? 1, wv = o.wave || 0;
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = pencil ? '#5a5a62' : '#111'; c.lineWidth = LW;
  const fill = (col) => { if (pencil) return; c.fillStyle = col; c.fill(); };
  if (o.body !== false) {
    // the tunic (aubergine) with the copper trim, the stiff collar; the hood round the mask
    c.beginPath(); c.moveTo(-r * 1.1, r * 0.9); for (let i = 0; i <= 8; i++) { const u = i / 8; c.lineTo(-r * (1.1 + 1.3 * u) + r * 0.12 * Math.sin(wv + u * 5), r * (0.9 + 3.6 * u)); }
    for (let i = 0; i <= 12; i++) { const u = i / 12; c.lineTo(-r * 2.4 + r * 4.8 * u, r * 4.5 + r * 0.14 * Math.sin(wv * 1.3 + u * 9)); }
    for (let i = 8; i >= 0; i--) { const u = i / 8; c.lineTo(r * (1.1 + 1.3 * u) + r * 0.12 * Math.sin(wv + 2 + u * 5), r * (0.9 + 3.6 * u)); }
    c.closePath(); fill(card ? '#6a3a5a' : AUB); c.stroke();
    if (!pencil) { c.strokeStyle = card ? '#c8783a' : COP; c.lineWidth = LW * 1.3; c.beginPath(); c.moveTo(0, r * 1.0); c.lineTo(r * 0.05 * Math.sin(wv), r * 4.45); c.stroke();
      c.beginPath(); c.moveTo(-r * 2.4, r * 4.4); for (let i = 0; i <= 12; i++) { const u = i / 12; c.lineTo(-r * 2.4 + r * 4.8 * u, r * 4.38 + r * 0.14 * Math.sin(wv * 1.3 + u * 9)); } c.stroke(); c.strokeStyle = '#111'; c.lineWidth = LW; }
    c.beginPath(); c.moveTo(-r * 0.8, r * 0.75); c.lineTo(-r * 0.95, r * 1.25); c.lineTo(r * 0.95, r * 1.25); c.lineTo(r * 0.8, r * 0.75); c.closePath(); fill(card ? '#5a2a4a' : AUB2); c.stroke();
    c.beginPath(); c.ellipse(0, r * 0.05, r * 1.32, r * 1.45, 0, 0, 7); fill(card ? '#6a3a5a' : AUB); c.stroke();
    c.beginPath(); c.ellipse(0, r * 0.1, r * 1.08, r * 1.22, 0, 0, 7); fill('#1a0a18'); c.stroke();
    if (!pencil) { c.strokeStyle = card ? '#c8783a' : COP; c.lineWidth = LW * 1.1; c.beginPath(); c.ellipse(0, r * 0.1, r * 1.12, r * 1.26, 0, 0, 7); c.stroke(); c.strokeStyle = '#111'; c.lineWidth = LW; }
  }
  // the faceted mask: an outline with a pointed chin, facet lines, the crest of three points
  const P = [[0, -1.0], [0.55, -0.92], [0.92, -0.5], [0.98, 0.05], [0.8, 0.55], [0.42, 0.95], [0, 1.12], [-0.42, 0.95], [-0.8, 0.55], [-0.98, 0.05], [-0.92, -0.5], [-0.55, -0.92]];
  c.beginPath(); c.moveTo(0, -r * 1.55); c.lineTo(r * 0.12, -r * 0.95); c.lineTo(r * 0.42, -r * 1.3); c.lineTo(r * 0.36, -r * 0.9); c.lineTo(-r * 0.36, -r * 0.9); c.lineTo(-r * 0.42, -r * 1.3); c.lineTo(-r * 0.12, -r * 0.95); c.closePath(); fill(card ? '#3a2a30' : OBS); c.stroke();
  c.beginPath(); P.forEach(([px, py], i) => (i ? c.lineTo(px * r, py * r) : c.moveTo(px * r, py * r))); c.closePath(); fill(card ? '#4a3a3a' : OBS); c.stroke();
  // facets: lighter wedges (violet reflections)
  if (!pencil) { const fc = card ? ['#5a4a46', '#3e302e'] : ['#3a2a52', '#241a34', '#5a3a7a'];
    const F2 = [[[0, -1.0], [0.55, -0.92], [0.3, -0.35], [0, -0.45]], [[0.92, -0.5], [0.98, 0.05], [0.55, 0.15], [0.55, -0.4]], [[0, 0.2], [0.42, 0.95], [0, 1.12]], [[-0.8, 0.55], [-0.42, 0.95], [-0.3, 0.45]], [[-0.92, -0.5], [-0.55, -0.92], [-0.35, -0.4]]];
    F2.forEach((f, i) => { c.beginPath(); f.forEach(([px, py], k) => (k ? c.lineTo(px * r, py * r) : c.moveTo(px * r, py * r))); c.closePath(); c.fillStyle = fc[i % fc.length]; c.fill(); }); }
  c.lineWidth = LW * 0.5; for (const [a, b] of [[[0, -1.0], [0, 1.12]], [[-0.55, -0.92], [-0.3, 0.45]], [[0.55, -0.92], [0.3, 0.45]], [[-0.98, 0.05], [0, 0.2]], [[0.98, 0.05], [0, 0.2]], [[-0.42, 0.95], [0, 0.2]], [[0.42, 0.95], [0, 0.2]]]) { c.beginPath(); c.moveTo(a[0] * r, a[1] * r); c.lineTo(b[0] * r, b[1] * r); c.stroke(); }
  c.lineWidth = LW;
  // the slanted slits (magenta glow)
  for (const s of [-1, 1]) { c.save(); c.translate(s * r * 0.42, -r * 0.12); c.rotate(s * -0.32); c.beginPath(); c.moveTo(-r * 0.3, 0); c.quadraticCurveTo(0, -r * 0.16, r * 0.3, 0); c.quadraticCurveTo(0, r * 0.08, -r * 0.3, 0); c.closePath();
    if (pencil) { c.stroke(); } else { if (gl > 0.05) { c.shadowColor = MAG; c.shadowBlur = r * 0.5 * gl; } c.fillStyle = gl > 0.05 ? `rgba(255,${Math.round(42 + 160 * (1 - gl))},216,1)` : '#2a0a2a'; c.fill(); c.shadowBlur = 0; c.stroke(); } c.restore(); }
  if (st === 'comic') { c.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 120; i++) { const px = (hash(i, 3) - 0.5) * r * 1.8, py = (hash(i, 4) - 0.5) * r * 2; c.beginPath(); c.arc(px, py, r * 0.018, 0, 7); c.fill(); } }
  c.restore();
}

// ---- the actor (our toon), drawn: head centre (x, y), radius r. o.era: '24' (grey temples, short grey beard) | '04' (black, shaven);
// o.robe (the villain tunic, the hood down), o.mask (the mask held up beside the face), o.grin, o.talk, o.wink, o.look
function actorArt(c, x, y, r, o = {}) {
  const era = o.era || '24', LW = r * 0.07; c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#111'; c.lineWidth = LW;
  const body = o.robe ? AUB : o.body || '#24345a';
  c.fillStyle = body; c.beginPath(); c.roundRect(-r * 1.3, r * 0.78, r * 2.6, r * 2.6, r * 0.6); c.fill(); c.stroke();
  if (o.robe) { c.fillStyle = AUB2; c.beginPath(); c.ellipse(0, r * 0.95, r * 0.9, r * 0.32, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = COP; c.lineWidth = LW * 1.2; c.beginPath(); c.moveTo(0, r * 1.25); c.lineTo(0, r * 3.3); c.stroke(); c.strokeStyle = '#111'; c.lineWidth = LW; }
  c.fillStyle = '#f2d0b0'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
  const hc = era === '24' ? '#3a3840' : '#16141a', hl = era === '24' ? '#c8c8cc' : '#3a3640';
  for (let i = 0; i < 15; i++) { const a = PI * (1.05 + 0.9 * i / 14), rr = r * (0.97 + 0.05 * hash(i, 2)); c.fillStyle = (i % 3 === 1 || (era === '24' && (i < 3 || i > 11))) ? hl : hc; c.beginPath(); c.arc(Math.cos(a) * rr * 0.86, Math.sin(a) * rr * 0.78 - r * 0.08, r * 0.24, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = hc; c.beginPath(); c.ellipse(0, -r * 0.5, r * 0.8, r * 0.42, 0, PI, 0); c.fill();
  if (era === '24') { c.fillStyle = '#a8a8b0'; c.beginPath(); c.ellipse(0, r * 0.5, r * 0.66, r * 0.45, 0, 0, PI); c.fill(); c.stroke(); }
  const lk = (o.look || 0) * r * 0.07;
  for (const s of [-1, 1]) { const ex = s * r * 0.32, ey = -r * 0.02, wk = o.wink && s > 0; c.fillStyle = '#fff';
    if (wk) { c.lineWidth = LW * 1.3; c.beginPath(); c.moveTo(ex - r * 0.15, ey); c.quadraticCurveTo(ex, ey + r * 0.12, ex + r * 0.15, ey); c.stroke(); c.lineWidth = LW; }
    else { c.beginPath(); c.ellipse(ex, ey, r * 0.17, r * 0.2, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = IRIS; c.beginPath(); c.arc(ex + lk, ey + r * 0.03, r * 0.08, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(ex + lk, ey + r * 0.03, r * 0.045, 0, 7); c.fill(); }
    c.lineWidth = LW * 1.3; c.beginPath(); c.moveTo(ex - r * 0.16, ey - r * 0.3 - (s > 0 ? (o.brow || 0) * r * 0.1 : 0)); c.quadraticCurveTo(ex, ey - r * 0.4, ex + r * 0.16, ey - r * 0.3); c.stroke(); c.lineWidth = LW; }
  const tk = o.talk || 0, gr = o.grin ?? 0.6, my = r * 0.45;
  if (tk > 0.1 || gr > 0.5) { c.fillStyle = '#4a1416'; c.beginPath(); c.moveTo(-r * 0.28, my - gr * r * 0.06); c.quadraticCurveTo(0, my + r * (0.06 + 0.3 * tk + 0.1 * gr), r * 0.28, my - gr * r * 0.1); c.closePath(); c.fill(); c.stroke(); }
  else { c.beginPath(); c.moveTo(-r * 0.24, my); c.quadraticCurveTo(0, my + r * 0.1, r * 0.26, my - r * 0.08); c.stroke(); }
  if (o.mask) { c.save(); c.translate(r * 1.55, r * 0.15); c.rotate(0.15); villainArt(c, 0, 0, r * 0.55, { body: false, glow: 0.6 }); c.restore(); }
  c.restore();
}

// ---- the channel's armoured hero (ironman.js), drawn: helmet centre (x, y), radius r. o.visor 0..1 lifts the faceplate and
// shows your face (2024); o.bust: shoulders with the lime rhombus
function heroArt(c, x, y, r, o = {}) {
  const LW = r * 0.06, v = clamp01(o.visor || 0); c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#111'; c.lineWidth = LW;
  if (o.bust !== false) { c.fillStyle = '#2e4c9c'; c.beginPath(); c.roundRect(-r * 1.8, r * 0.85, r * 3.6, r * 2.4, r * 0.8); c.fill(); c.stroke();
    for (const s of [-1, 1]) { c.fillStyle = '#34549e'; c.beginPath(); c.ellipse(s * r * 1.3, r * 1.05, r * 0.6, r * 0.45, 0, PI, 0); c.fill(); c.stroke(); }
    c.fillStyle = '#4a4f58'; c.beginPath(); c.roundRect(-r * 0.55, r * 0.8, r * 1.1, r * 0.3, r * 0.1); c.fill(); c.stroke();
    c.save(); c.translate(r * 1.3, r * 0.92); c.fillStyle = '#b4ff30'; c.shadowColor = '#b4ff30'; c.shadowBlur = r * 0.3; c.beginPath(); c.moveTo(0, -r * 0.16); c.lineTo(r * 0.12, 0); c.lineTo(0, r * 0.16); c.lineTo(-r * 0.12, 0); c.closePath(); c.fill(); c.shadowBlur = 0; c.stroke(); c.restore(); }
  c.fillStyle = '#2e4c9c'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
  // the face opening (your face behind the faceplate)
  if (v > 0.02) { c.save(); c.beginPath(); c.ellipse(0, r * 0.12, r * 0.72, r * 0.78, 0, 0, 7); c.clip(); c.fillStyle = '#1a1420'; c.fillRect(-r, -r, r * 2, r * 2); actorArt(c, 0, r * 0.08, r * 0.62, { era: '24', grin: 0.9, brow: 1, body: '#2e4c9c' }); c.restore(); c.beginPath(); c.ellipse(0, r * 0.12, r * 0.72, r * 0.78, 0, 0, 7); c.stroke(); }
  // the faceplate with the amber visor, sliding up into the dome
  if (v < 0.98) { c.save(); c.beginPath(); c.arc(0, 0, r * 1.02, 0, 7); c.clip(); c.translate(0, -v * r * 1.5);
    c.fillStyle = '#34549e'; c.beginPath(); c.ellipse(0, r * 0.12, r * 0.78, r * 0.84, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#ffb42a'; c.shadowColor = '#ffb42a'; c.shadowBlur = r * 0.35; c.beginPath(); c.roundRect(-r * 0.72, -r * 0.08, r * 1.44, r * 0.26, r * 0.1); c.fill(); c.shadowBlur = 0; c.stroke(); c.restore(); }
  c.fillStyle = '#4a4f58'; c.beginPath(); c.roundRect(-r * 0.08, -r * 1.02, r * 0.16, r * 0.6, r * 0.06); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.ellipse(-r * 0.4, -r * 0.55, r * 0.25, r * 0.12, -0.6, 0, 7); c.fill();
  c.restore();
}
// the farewell image on the LED wall: the hero's helmet on a pedestal under a beam, flowers round it (no scene of a film)
const memorialDraw = (c, W, H) => { c.fillStyle = '#0a0812'; c.fillRect(0, 0, W, H); const g = c.createLinearGradient(W / 2, 0, W / 2, H); g.addColorStop(0, 'rgba(255,240,210,0.55)'); g.addColorStop(1, 'rgba(255,240,210,0.05)');
  c.fillStyle = g; c.beginPath(); c.moveTo(W * 0.44, 0); c.lineTo(W * 0.56, 0); c.lineTo(W * 0.7, H); c.lineTo(W * 0.3, H); c.closePath(); c.fill();
  c.fillStyle = '#2a2630'; c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); c.roundRect(W * 0.42, H * 0.62, W * 0.16, H * 0.34, 6); c.fill(); c.stroke(); c.fillStyle = '#3a3640'; c.fillRect(W * 0.4, H * 0.6, W * 0.2, H * 0.04); c.strokeRect(W * 0.4, H * 0.6, W * 0.2, H * 0.04);
  heroArt(c, W / 2, H * 0.47, H * 0.12, { bust: false });
  const fl = ['#f4f0e4', '#e8c040', '#e86a9a', '#f4f0e4', '#c8a0e8', '#ffffff', '#e84a4a'];
  for (let i = 0; i < 46; i++) { const fx = W * (0.18 + 0.64 * hash(i, 1)), fy = H * (0.86 + 0.12 * hash(i, 2)), fr = H * (0.018 + 0.014 * hash(i, 3)); c.fillStyle = '#2a5a3a'; c.fillRect(fx - 1, fy, 2, H * 0.06);
    c.fillStyle = fl[i % fl.length]; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(fx + Math.cos(k * 1.26) * fr * 0.7, fy + Math.sin(k * 1.26) * fr * 0.7, fr * 0.6, 0, 7); c.fill(); } c.fillStyle = '#e8c040'; c.beginPath(); c.arc(fx, fy, fr * 0.35, 0, 7); c.fill(); }
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.7)'); c.fillStyle = v; c.fillRect(0, 0, W, H); };
// the Hall H stage as seen on a broadcast (the tablet, the TV): violet light, you with the mask in your hand
const broadcastDraw = (o = {}) => (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1240'); g.addColorStop(1, '#0a0614'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(180,120,255,0.25)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(W * (0.15 + 0.23 * i), 0); c.lineTo(W * (0.05 + 0.3 * i), H); c.lineTo(W * (0.2 + 0.3 * i), H); c.closePath(); c.fill(); }
  c.fillStyle = '#16101e'; c.fillRect(0, H * 0.72, W, H * 0.28);
  actorArt(c, W * 0.5, H * 0.36, H * 0.14, { robe: true, mask: true, grin: o.grin ?? 0.8, wink: o.wink });
  c.fillStyle = '#0a0610'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(W * (i + 0.5) / 26, H * (0.95 + 0.03 * hash(i, 2)), H * 0.07, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 9; i++) c.fillRect(W * hash(i, 5), H * (0.8 + 0.08 * hash(i, 6)), W * 0.012, H * 0.03);
  c.fillStyle = '#e8222a'; c.beginPath(); c.arc(W * 0.07, H * 0.08, W * 0.022, 0, 7); c.fill(); fitLetter(c, 'EN DIRECTO', W * 0.22, H * 0.085, W * 0.22, H * 0.06, '#ffffff', CH);
  scan(c, W, H, 0.1, 3); };

// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); };
    const soft = (r, a) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    const say = (s, col = '#111', size = 36, bg = '#ffffff') => { c.fillStyle = bg; c.beginPath(); c.ellipse(64, 60, 60, 38, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(40, 92); c.lineTo(30, 118); c.lineTo(62, 98); c.fill(); c.font = `900 ${size}px ${CH}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 64, 62); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'q') txt('?', '#ffffff');
    else if (kind === 'glow') soft(64, 0.95);
    else if (kind === 'spark') { c.fillStyle = '#fffbe0'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 9 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'smoke') { for (let i = 0; i < 7; i++) { const x = 30 + hash(i, 4) * 68, y = 36 + hash(i, 5) * 56, r = 20 + hash(i, 6) * 18, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(236,238,246,0.55)'); g.addColorStop(0.6, 'rgba(236,238,246,0.3)'); g.addColorStop(1, 'rgba(236,238,246,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'steam') { for (let i = 0; i < 5; i++) { const x = 44 + hash(i, 4) * 40, y = 30 + i * 16, r = 14 + i * 3, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'flame') { const g = c.createRadialGradient(64, 84, 4, 64, 70, 54); g.addColorStop(0, 'rgba(255,250,210,1)'); g.addColorStop(0.35, 'rgba(255,190,70,0.95)'); g.addColorStop(0.7, 'rgba(255,90,30,0.6)'); g.addColorStop(1, 'rgba(255,60,20,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(64, 6); c.quadraticCurveTo(110, 70, 64, 124); c.quadraticCurveTo(18, 70, 64, 6); c.fill(); }
    else if (kind === 'rain') { c.strokeStyle = 'rgba(220,235,255,0.75)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = 8 + hash(i, 2) * 112, y = hash(i, 3) * 90; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 34); c.stroke(); } }
    else if (kind === 'conf') { c.fillStyle = '#ffffff'; c.fillRect(44, 30, 40, 68); }
    else if (kind === 'heart') { c.fillStyle = '#ff5a8a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(4, 64, 24, 14, 64, 42); c.bezierCurveTo(104, 14, 124, 64, 64, 108); c.fill(); c.stroke(); }
    else if (kind === 'zzz') txt('Z', '#ffffff', 84);
    else if (kind === 'wow') say('¡GUAU!', '#c8227a', 34);
    else if (kind === 'ha') { c.font = `900 56px ${CH}`; c.fillStyle = '#ffd43b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('JA', 64, 66); c.fillText('JA', 64, 66); }
    else if (kind === 'clic') { burst(8, 30, 56, '#fff4a8'); c.font = `900 28px ${CH}`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CLAC', 64, 66); }
    else if (kind === 'pum') { burst(9, 30, 60, '#ff9a3a'); c.font = `900 32px ${CH}`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('¡PUM!', 64, 66); }
    else if (kind === 'ding') { burst(8, 30, 56, '#fff4a8'); c.font = `900 30px ${CH}`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('¡DING!', 64, 66); }
    else if (kind === 'idea') { soft(60, 0.7); c.fillStyle = '#fff2a0'; c.beginPath(); c.arc(64, 54, 30, 0, 7); c.fill(); c.lineWidth = 7; c.stroke(); c.fillStyle = '#c8c8d0'; c.fillRect(50, 82, 28, 22); c.strokeRect(50, 82, 28, 22); }
    else if (kind === 'q2') say('¿?', '#111', 48, '#ffffff');
  });
}

// ---------------------------------------------------------------- the toon: Character.drawFace plus green irises (p.iris), crow's feet
// (p.wrinkles), thick round frames (p.pasta), grey stubble (p.stubble), freckles (p.freckles); per frame: this.wink, this.tear
class Toon extends Character {
  drawFace(args) {
    if ((this.life ?? Character.life) && !this._painting) return super.drawFace(args);
    const ctx = this.faceCtx, p = this.p;
    let arc0 = null;
    if (p.iris) { arc0 = ctx.arc; ctx.arc = function (x, y, r, a0, a1, ccw) { if ((r === 17 || r === 11) && a0 === 0) { const fs = this.fillStyle; this.fillStyle = p.iris; arc0.call(this, x, y, r * 1.75, 0, PI * 2); this.fill(); this.fillStyle = '#0b0b0b'; this.beginPath(); this.fillStyle = fs; } return arc0.call(this, x, y, r, a0, a1, ccw); }; }
    try { super.drawFace(args); } finally { if (arc0) ctx.arc = arc0; }
    const cx = 320, ey = 176, dx = 92, my = 326, tr = this.tear || 0, wk = this.wink || 0;
    this._xDrawn = this.xKey();
    if (p.pasta) { ctx.lineWidth = 16; ctx.strokeStyle = p.glasses || '#1e1a16'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * dx, ey + 4, 72, 72, 0, 0, PI * 2); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(cx - 22, ey - 10); ctx.quadraticCurveTo(cx, ey - 22, cx + 22, ey - 10); ctx.stroke(); ctx.strokeStyle = '#0b0b0b'; }
    if (p.wrinkles) { ctx.strokeStyle = 'rgba(90,50,30,0.55)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = cx + s * (dx + 76); ctx.beginPath(); ctx.moveTo(x, ey - 18 + i * 18); ctx.lineTo(x + s * 30, ey - 26 + i * 26); ctx.stroke(); }
      for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(cx - 110, 34 + i * 20); ctx.quadraticCurveTo(cx, 24 + i * 20, cx + 110, 34 + i * 20); ctx.stroke(); } ctx.strokeStyle = '#0b0b0b'; }
    if (p.stubble) { ctx.fillStyle = p.stubble; ctx.globalAlpha = 0.55; for (let i = 0; i < 520; i++) { const x = cx + (hash(i, 31) - 0.5) * 420, y = my - 70 + hash(i, 32) * 170; const dxm = (x - cx) / 210, dym = (y - my + 10) / 160;
        if (Math.abs(x - cx) < 78 && y > my - 40 && y < my + 34) continue; if (y < my - 30 && Math.abs(x - cx) < 150) continue; if (dxm * dxm + dym * dym > 1.15) continue; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, PI * 2); ctx.fill(); } ctx.globalAlpha = 1; }
    if (p.freckles) { ctx.fillStyle = 'rgba(170,90,50,0.65)'; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(cx + s * (110 + 60 * hash(i, 41 + s)), ey + 78 + 40 * hash(i, 43 + s), 5 + 3 * hash(i, 45), 0, PI * 2); ctx.fill(); } }
    if (wk >= 0.3) { const x = cx + dx; ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(x, ey + 4, 74, 76, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#0b0b0b'; ctx.lineCap = 'round'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(x - 52, ey - 4); ctx.quadraticCurveTo(x, ey + 36, x + 52, ey - 4); ctx.stroke(); }
    if (tr >= 0.05) { ctx.globalAlpha = Math.min(1, tr);
      for (const s of [-1, 1]) { const x = cx + s * dx; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x - 18, ey - 18, 13, 0, PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(x + 14, ey + 14, 7, 0, PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(170,220,255,0.75)'; ctx.beginPath(); ctx.ellipse(x, ey + 58, 46, 10, 0, 0, PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1; }
    this.faceTex.needsUpdate = true;
  }
  xKey() { return `${(this.tear || 0).toFixed(2)}|${(this.wink || 0) >= 0.3 ? 1 : 0}`; }
}
const fx = (ch, o = {}) => { ch.tear = q20(o.tear || 0); ch.wink = o.wink || 0; if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } };


// ================================================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { hall: V(0, 0, 0), tv: V(1000, 0, 0), patio: V(-1000, 0, 0), study: V(0, 0, 1000), live: V(1000, 0, 1000), pine: V(-1000, 0, 1000),
    lobby: V(0, 0, -1000), madrid: V(1000, 0, -1000), talk: V(-1000, 0, -1000), room: V(0, 0, 2000) };
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, place, cast, holdIn, holdBoth, handsToFace, clap, crossArms, chin, scratchHead, handOf, fwd, rightOf, seatY } = P;
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

  // ---------------------------------------------------------------- effects: sprites, dynamic canvases, props
  const TEX = Object.fromEntries(['star', 'excl', 'q', 'glow', 'spark', 'smoke', 'steam', 'flame', 'rain', 'conf', 'heart', 'zzz', 'wow', 'ha', 'clic', 'pum', 'ding', 'idea', 'q2'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 700 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || o.map || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? !o.top; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.sx) s.scale.x = size * o.sx; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const sparkle = (t, P0, t0, o = {}) => { const a = t - t0; if (a < 0 || a > (o.dur ?? 0.6)) return; const n = o.n ?? 8, R = o.r ?? 0.5, k = 1 - a / (o.dur ?? 0.6);
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 7); spr(i % 2 ? 'spark' : 'star', P0.clone().add(V(Math.cos(ang) * R * (0.4 + a * 2), Math.sin(ang) * R * (0.4 + a * 2) * 0.8, 0.05)), (o.s ?? 0.16) * k * (0.7 + 0.5 * hash(i, 8)), { rot: ang + a * 4, add: !!o.add, top: !!o.top }); } };
  const puff = (t, P0, t0, o = {}) => { const a = t - t0, d = o.dur ?? 0.9; if (a < 0 || a > d) return; const n = o.n ?? 10;
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 3), r = (o.r ?? 0.6) * (0.3 + 1.2 * smooth(a / d)); spr(o.kind || 'smoke', P0.clone().add(V(Math.cos(ang) * r, (o.up ?? 0.3) * a + 0.15 * Math.sin(i), Math.sin(ang) * r * (o.flat ?? 1))), (o.s ?? 0.9) * (0.6 + 0.8 * a / d), { op: (o.op ?? 0.7) * (1 - a / d), rot: i + a, col: o.col }); } };
  const steam = (t, P0, o = {}) => { for (let i = 0; i < (o.n ?? 4); i++) { const a = ((t * 0.5) + i / (o.n ?? 4)) % 1; spr('steam', P0.clone().add(V(0.03 * Math.sin(i * 2 + t * 2), a * (o.h ?? 0.35), 0)), (o.s ?? 0.16) * (0.6 + a), { op: (o.op ?? 0.55) * Math.sin(PI * a), rot: i + a }); } };
  // a camera flash: a white burst at P0 that snaps on and fades in 0.18 s
  const flashAt = (t, P0, t0, s = 0.5) => { const a = t - t0; if (a < 0 || a > 0.2) return 0; const k = a < 0.03 ? a / 0.03 : Math.exp(-(a - 0.03) / 0.05);
    spr('glow', P0, s * 1.6 * k, { add: true, op: 0.95 }); spr('spark', P0, s * k, { add: true, rot: 0.4 }); return k; };

  // ================================================================ the cast (generic toons, no likeness)
  const mk = (p, seed, scale = 1) => { const c = new Toon({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const youH = mk(PAL.youH, 7), youP = mk(PAL.youP, 7), youS = mk(PAL.youS, 7), youC = mk(PAL.youC, 7), you04 = mk(PAL.you04, 7);
  const hoods = Array.from({ length: 8 }, (_, i) => mk(PAL.hood, 101 + i * 2, 1.0));
  const prod = mk(PAL.prod, 23, 0.9), susan = mk(PAL.susan, 25, 0.93), fav = mk(PAL.fav, 21, 1.1);
  const kidP = mk(PAL.kidP, 61, 0.62), kidC = mk(PAL.kidC, 61, 0.68);
  const fA = mk(PAL.fA, 41, 0.98), fB = mk(PAL.fB, 43, 0.92), fC = mk(PAL.fC, 45, 1.04), fD = mk(PAL.fD, 47, 0.96), fE = mk(PAL.fE, 49, 0.92);
  const tA = mk(PAL.tA, 33, 1.0), tB = mk(PAL.tB, 35, 1.0), tC = mk(PAL.tC, 37, 1.0);
  const heroA = mk(PAL.heroA, 71, 1.0), heroB = mk(PAL.heroB, 73, 1.02), heroC = mk(PAL.heroC, 75, 1.0), rA = mk(PAL.rA, 77, 0.96), rB = mk(PAL.rB, 79, 1.0);
  const wA = mk(PAL.wA, 81, 0.74), wB = mk(PAL.wB, 83, 0.72), wC = mk(PAL.wC, 85, 1.0), wD = mk(PAL.wD, 87, 0.98), wE = mk(PAL.wE, 89, 0.94), eA = mk(PAL.eA, 91, 1.0), eB = mk(PAL.eB, 93, 0.95), vend = mk(PAL.vend, 95, 1.0);
  const exW = mk(PAL.exW, 27, 0.95), exM = mk(PAL.exM, 29, 1.0);
  cast({ actor_2024: youH, actor_patio: youP, actor_casa: youS, actor_directo: youC, actor_2004: you04, jefe: prod, mujer: susan, director: fav, nino: kidP, nino_2026: kidC,
    fan1: fA, fan2: fB, fan3: fC, fan4: fD, fan5: fE, tecnico1: tA, tecnico2: tB, tecnico3: tC, heroe1: heroA, heroe2: heroB, heroe3: heroC, lluvia1: rA, lluvia2: rB,
    invierno1: wA, invierno2: wB, invierno3: wC, invierno4: wD, invierno5: wE, empleado1: eA, empleado2: eB, castanero: vend, ejecutiva: exW, ejecutivo: exM });
  hoods.forEach((h, i) => cast({ ['encapuchado' + (i + 1)]: h }));
  const ALL = [youH, youP, youS, youC, you04, ...hoods, prod, susan, fav, kidP, kidC, fA, fB, fC, fD, fE, tA, tB, tC, heroA, heroB, heroC, rA, rB, wA, wB, wC, wD, wE, eA, eB, vend, exW, exM];
  const YOUS = [youH, youP, youS, youC];
  // no side tufts except the grey ones of the old fan
  for (const c of ALL) if (c !== wC) for (const m of c.head.children) if (m.isMesh && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius === 0.13) m.visible = false;
  const RZ = (y) => { const d = y > 0.46 ? y - 0.46 : y < 0.26 ? 0.26 - y : 0; return Math.sqrt(Math.max(0, 0.0729 - d * d)); };
  const lathe = (y0, y1, off, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const y = lerp(y0, y1, i / n); return new THREE.Vector2(RZ(y) + off, y); });
  const headSpace = (c) => { const g = new THREE.Group(); g.scale.copy(c.headMesh.scale); c.head.add(g); return g; };
  const onSphere = (r, th, ph) => V(r * Math.sin(th) * Math.sin(ph), r * Math.cos(th), r * Math.sin(th) * Math.cos(ph));
  const armOf = (c, side) => c.arms.find((a) => a.side === side);

  // ---- short curly hair (ironman.js): a cap and a crop of curls off the face; mats[1] = the streaks that go grey first
  const curly = (c, col, col2, o = {}) => { const g = headSpace(c), mats = [toonMat(col), toonMat(col2 ?? col)], R = 0.42, cr = o.r ?? 0.085;
    const cap = outline(mesh(new THREE.SphereGeometry(R * 1.035, 36, 16, 0, PI * 2, 0, 1.12), mats[0]), 0.012); cap.position.set(0, 0.02, -0.035); g.add(cap);
    const back = mesh(new THREE.SphereGeometry(R * 1.03, 36, 20, PI * 1.1, PI * 0.8, 0.9, 0.95), mats[0]); back.position.set(0, 0.02, -0.035); g.add(back);
    const pts = []; for (let th = 0.12; th < 1.95; th += 0.24) { const n = Math.max(1, Math.round(10 * Math.sin(th) + 1)); for (let i = 0; i < n; i++) { const ph = (i / n) * PI * 2 + th * 1.7, a = Math.abs(Math.atan2(Math.sin(ph), Math.cos(ph)));
      const lim = a < 0.95 ? 1.12 : a < 1.35 ? 1.4 : (o.long ?? 1.8); if (th > lim) continue; pts.push([th, ph]); } }
    pts.forEach(([th, ph], i) => { const side = Math.abs(Math.sin(ph)) > 0.75 && th > 0.9; const m = outline(mesh(new THREE.SphereGeometry(cr * (0.85 + 0.3 * hash(i, 5)), 12, 9), mats[(o.temples && side) || hash(i, 9) < (o.grey ?? 0.38) ? 1 : 0]), 0.008); m.position.copy(onSphere(R * 1.03, th, ph)); g.add(m); });
    return { g, mats }; };
  const HAIR = new Map();
  for (const c of YOUS) HAIR.set(c, curly(c, '#2e2c34', '#72727c', { temples: true, grey: 0.18, r: 0.075 }));
  HAIR.set(you04, curly(you04, '#16141a', '#24202a'));
  HAIR.set(prod, curly(prod, '#c8582a', '#d8b0a0', { r: 0.1, grey: 0.25 }));
  // the short grey beard: small curls along the jaw and the chin (the mouth stays clear) and a slim moustache joined to it
  const curlBeard = (c, col, col2) => { const mats = [toonMat(col), toonMat(col2)], g = headSpace(c); let i = 0;
    const put = (th, ph, k = 1) => { const m = outline(mesh(new THREE.SphereGeometry(0.037 * k * (0.85 + 0.3 * hash(i, 3)), 10, 8), mats[hash(i, 7) < 0.45 ? 1 : 0]), 0.006); m.position.copy(onSphere(0.42, th, ph)); g.add(m); i++; };
    for (let th = 2.02; th <= 2.8; th += 0.13) for (let ph = 0.4; ph <= 1.95; ph += 0.15 / Math.max(0.5, Math.sin(th))) for (const sd of [-1, 1]) put(th + 0.03 * hash(i, 1), sd * ph);
    for (let th = 1.72; th < 2.02; th += 0.13) for (const ph of [1.55, 1.75, 1.92]) for (const sd of [-1, 1]) put(th, sd * ph, 0.95);
    for (let th = 2.62; th <= 2.86; th += 0.12) for (let ph = -0.36; ph <= 0.37; ph += 0.18) put(th, ph, 0.9);
    for (const s of [-1, 1]) { const m = outline(mesh(new THREE.SphereGeometry(0.07, 12, 10), mats[0]), 0.006); m.scale.set(1.15, 0.26, 0.55); m.position.set(s * 0.074, -0.205, 0.378); m.rotation.z = s * 0.2; c.head.add(m); g.userData.moustache = (g.userData.moustache || []).concat(m); }
    return g; };
  const BEARD = new Map(); for (const c of YOUS) BEARD.set(c, curlBeard(c, '#55555d', '#8a8a92'));
  // the director's shaved head; the boy's brown spikes; the executive's ponytail
  { const g = headSpace(fav); const m = outline(mesh(new THREE.SphereGeometry(0.42 * 1.02, 32, 14, 0, PI * 2, 0, 1.18), toonMat('#d8b498')), 0.01); g.add(m); m.position.set(0, 0.01, -0.03); }
  for (const k of [kidP, kidC]) { const g = headSpace(k), hm = toonMat('#7a4a26'); const cap = outline(mesh(new THREE.SphereGeometry(0.44, 28, 12, 0, PI * 2, 0, 1.1), hm), 0.012); cap.position.set(0, 0.03, -0.04); g.add(cap);
    if (k === kidP) for (let i = 0; i < 13; i++) { const th = 0.25 + 0.75 * hash(i, 2), ph = i / 13 * PI * 2; const sp = outline(mesh(new THREE.ConeGeometry(0.07, 0.2, 6), hm), 0.008); sp.position.copy(onSphere(0.44, th, ph)); sp.quaternion.setFromUnitVectors(V(0, 1, 0), onSphere(1, th * 0.8, ph)); g.add(sp); } }
  { const g = headSpace(exM); const pt = outline(mesh(new THREE.SphereGeometry(0.11, 12, 10), toonMat('#5a4a32')), 0.008); pt.scale.set(0.8, 1.6, 0.8); pt.position.set(0, -0.12, -0.46); g.add(pt); g.add(ball(0.04, '#1a1a1e', 0, 0.02, -0.44, 0.004, 8)); }

  // ---- the villain (our design): a faceted obsidian mask with two slanted magenta slits and a crest of three points; an aubergine velvet
  // hood with an aged-copper trim; a stiff collar; the long tunic (the palette skirt) with a copper stripe; black leather gloves
  const obsMat = toonMat('#4e3c66', { emissive: '#120820' }), slitMat = glowMat(MAG), velvet = toonMat(AUB, { side: THREE.DoubleSide }), copper = toonMat(COP);
  const maskGeo = (() => { const g = new THREE.SphereGeometry(0.447, 10, 8, PI / 2 - 1.22, 2.44, 0.6, 2.05); const pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), k = 1 + 0.035 * (hash(Math.round(x * 97 + y * 53), 3) - 0.5) + 0.05 * Math.max(0, 1 - Math.abs(x) / 0.12) * Math.max(0, 1 - Math.abs(y + 0.05) / 0.25);
      pa.setXYZ(i, x * k, y * k + (y < -0.25 ? -0.03 * (1 - Math.abs(x) / 0.3) : 0), z * k); }
    g.computeVertexNormals(); return g; })();
  const slitShape = (() => { const s = new THREE.Shape(), w = 0.088, h = 0.036; s.moveTo(-w, 0); s.quadraticCurveTo(0, h, w, 0.012); s.quadraticCurveTo(0, -h * 0.55, -w, 0); return s; })();
  const maskFlat = (() => { const f = maskGeo.toNonIndexed(); f.computeVertexNormals(); const n = f.attributes.normal, cols = [], c0 = new THREE.Color(), FC = ['#5a4678', '#3c2c54', '#4a3866', '#2e2244', '#6a5290', '#43325e'];
      for (let i = 0; i < n.count; i += 3) { c0.set(FC[Math.floor(hash(i / 3, 21) * FC.length)]).multiplyScalar(0.85 + 0.35 * Math.max(0, n.getY(i))); for (let k = 0; k < 3; k++) cols.push(c0.r, c0.g, c0.b); }
      f.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); return f; })();
  const maskEdges = new THREE.EdgesGeometry(maskFlat, 22), edgeMat = new THREE.LineBasicMaterial({ color: '#d0b0ff', transparent: true, opacity: 0.28, toneMapped: false }), facetMat = toonMat('#ffffff', { vertexColors: true, emissive: '#100618' });
  const buildMask = () => { const g = new THREE.Group(), slitM = glowMat(MAG); g.userData.slit = slitM; g.userData.slitP = []; const fm = mesh(maskFlat, facetMat); { const ol = new THREE.Mesh(maskGeo, outlineMat(0.012)); ol.castShadow = false; ol.receiveShadow = false; ol.userData.outline = true; fm.add(ol); } fm.add(new THREE.LineSegments(maskEdges, edgeMat)); g.add(fm);
    for (const s of [-1, 1]) { const back = mesh(new THREE.ShapeGeometry(slitShape, 10), toonMat('#050308'), { cast: false }); back.scale.set(s * 1.25, 1.6, 1); const sl = mesh(new THREE.ShapeGeometry(slitShape, 10), slitM, { cast: false }); sl.scale.set(s, 1, 1);
      const p = new THREE.Group(); p.position.set(s * 0.152, -0.06, 0.43); p.rotation.set(0.12, s * 0.36, s * 0.3); sl.position.z = 0.004; p.add(back, sl); g.add(p); g.userData.slitP.push(p); }
    for (const [x, y, z, h, rz] of [[0, 0.27, 0.33, 0.24, 0], [0.1, 0.24, 0.35, 0.16, -0.42], [-0.1, 0.24, 0.35, 0.16, 0.42]]) { const sp = outline(mesh(new THREE.ConeGeometry(0.04, h, 4), obsMat), 0.008); sp.position.set(x, y + h * 0.4, z); sp.rotation.set(-0.45, PI / 4, rz); g.add(sp); }
    return g; };
  const hoodGeo = (() => { const gg = new THREE.Group(), r = 0.53;
    gg.add(outline(mesh(new THREE.SphereGeometry(r, 30, 8, 0, PI * 2, 0, 0.62), velvet), 0.014));
    gg.add(outline(mesh(new THREE.SphereGeometry(r, 30, 14, PI / 2 + 0.98, PI * 2 - 1.96, 0.62, 1.78), velvet), 0.014));
    const pk = outline(mesh(new THREE.ConeGeometry(0.16, 0.3, 12), velvet), 0.012); pk.position.set(0, 0.42, -0.24); pk.rotation.x = -1.0; gg.add(pk);
    const edge = (ph) => Array.from({ length: 9 }, (_, i) => { const th = 0.62 + 1.78 * i / 8; return V(-r * Math.cos(ph) * Math.sin(th), r * Math.cos(th), r * Math.sin(ph) * Math.sin(th)).multiplyScalar(1.01); });
    gg.add(curveTube(edge(PI / 2 + 0.98), 0.022, COP, 0.005)); gg.add(curveTube(edge(PI / 2 - 0.98), 0.022, COP, 0.005));
    gg.add(curveTube(Array.from({ length: 9 }, (_, i) => { const ph = PI / 2 - 0.98 + 1.96 * i / 8; return V(-r * Math.cos(ph) * Math.sin(0.62), r * Math.cos(0.62), r * Math.sin(ph) * Math.sin(0.62)).multiplyScalar(1.01); }), 0.022, COP, 0.005));
    return gg; })();
  const villainGear = (c) => { const R = {};
    R.mask = buildMask(); headSpace(c).add(R.mask);
    R.hoodPiv = new THREE.Group(); R.hoodPiv.position.set(0, -0.3, -0.25); headSpace(c).add(R.hoodPiv); R.hood = hoodGeo.clone(); R.hood.position.set(0, 0.32, 0.22); R.hoodPiv.add(R.hood);
    R.down = new THREE.Group(); c.torso.add(R.down); { const d = outline(mesh(new THREE.TorusGeometry(0.27, 0.1, 10, 26, PI * 1.3), velvet), 0.012); d.rotation.set(PI / 2, 0, PI * 1.85); d.position.set(0, 0.74, -0.02); R.down.add(d);
      const fold = outline(mesh(new THREE.SphereGeometry(0.2, 16, 12), velvet), 0.012); fold.scale.set(1.3, 0.8, 0.6); fold.position.set(0, 0.62, -0.26); R.down.add(fold); R.down.add(curveTube([V(-0.28, 0.76, 0.06), V(-0.2, 0.83, -0.15), V(0, 0.86, -0.27), V(0.2, 0.83, -0.15), V(0.28, 0.76, 0.06)], 0.02, COP, 0.004)); }
    const col = outline(mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.2, 24, 1, true), velvet), 0.012); col.position.y = 0.76; c.torso.add(col); R.collar = col;
    const tr = outline(mesh(new THREE.TorusGeometry(0.21, 0.018, 6, 26), copper), 0.004); tr.rotation.x = PI / 2; tr.position.y = 0.86; c.torso.add(tr);
    for (const s of [-1, 1]) c.torso.add(curveTube([0.66, 0.5, 0.36, 0.2, 0.06].map((y) => V(s * 0.055, y, RZ(y) * 0.82 + 0.012)), 0.015, COP, 0.003));
    const sk = c.hips.children.find((m) => m.isMesh && m.geometry.type === 'CylinderGeometry' && m.geometry.parameters.openEnded);
    if (sk) { const p = sk.geometry.parameters, top = 0.2, len = p.height; for (const s of [-1, 1]) sk.add(tube(V(s * 0.05, top, p.radiusTop + 0.01), V(s * 0.08, top - len, p.radiusBottom + 0.01), 0.014, COP, 0.003, 6)); }
    for (const a of c.arms) { const cf = outline(mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 16, 1, true), velvet), 0.008); cf.position.y = -0.2; a.el.add(cf); const ring = outline(mesh(new THREE.TorusGeometry(0.12, 0.012, 6, 18), copper), 0.003); ring.rotation.x = PI / 2; ring.position.y = -0.24; a.el.add(ring); }
    return R; };
  const VG = new Map([[youH, villainGear(youH)], ...hoods.map((h) => [h, villainGear(h)])]);
  for (const h of hoods) { h.face.visible = false; }
  // the actor's mask once it is off (a prop with the same scale as the head space)
  const maskP = prop(buildMask()); maskP.userData.s0 = 1;
  const MASK_S = youH.headMesh.scale.clone();
  const LOCAL0 = { pos: V(0, 0, 0), q: new THREE.Quaternion() };
  // the pose of a head-space object on a character's face (world)
  const facePose = (c, R = LOCAL0) => { c.root.updateMatrixWorld(true); const m = new THREE.Matrix4().compose(R.pos, R.q, MASK_S); m.premultiply(c.head.matrixWorld); const p = V(0, 0, 0), q = new THREE.Quaternion(), s = V(1, 1, 1); m.decompose(p, q, s); return { p, q, s }; };
  // the actor's mask: k 0 = on the face (head space), 1 = in the hand `side` (hold: grip offset + rotation)
  const maskAt = (c, k, side = 1, o = {}) => { const G0 = VG.get(c); if (k <= 0) { G0.mask.visible = true; maskP.visible = false; return; }
    G0.mask.visible = false; const F0 = facePose(c), a = armOf(c, side), gp = a.grip.getWorldPosition(V(0, 0, 0)), gq = a.grip.getWorldQuaternion(new THREE.Quaternion());
    const hq = gq.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot || [-0.2, 0, 0]))));
    const hp = gp.clone().add(V(...(o.off || [0, -0.12, 0.08])).applyQuaternion(gq));
    maskP.visible = true; maskP.position.copy(F0.p).lerp(hp, k); maskP.quaternion.copy(F0.q).slerp(hq, k); maskP.scale.copy(F0.s); };
  const hoodState = (c, u) => { const G0 = VG.get(c); G0.hoodPiv.rotation.x = -1.7 * u; G0.hood.visible = u < 0.85; G0.down.visible = u >= 0.85; };

  // ---- the boss: a turtleneck roll, a denim jacket (Hall H), a polo collar (patio), a big watch
  const PR = {};
  { PR.roll = outline(mesh(new THREE.TorusGeometry(0.15, 0.05, 10, 28), toonMat('#6a1e28')), 0.008); PR.roll.rotation.x = PI / 2; PR.roll.position.y = 0.66; prod.torso.add(PR.roll);
    PR.jacket = new THREE.Group(); prod.torso.add(PR.jacket); const dn = toonMat('#4a6a9a', { side: THREE.DoubleSide });
    const j = outline(mesh(new THREE.LatheGeometry(lathe(0.04, 0.68, 0.03, 12), 32, 0.5, 2 * PI - 1.0), dn), 0.01); j.scale.z = 0.86; PR.jacket.add(j);
    for (const s of [-1, 1]) { const lp = outline(mesh(new THREE.BoxGeometry(0.1, 0.24, 0.02), toonMat('#3e5a86')), 0.005); lp.position.set(s * 0.12, 0.56, RZ(0.56) * 0.86 + 0.04); lp.rotation.set(-0.15, s * 0.5, s * -0.3); PR.jacket.add(lp);
      const pk = rbox(0.1, 0.08, 0.02, 0.01, '#3e5a86', s * 0.15, 0.44, RZ(0.44) * 0.86 + 0.035, 0.004); pk.rotation.y = s * 0.4; PR.jacket.add(pk); }
    PR.sleeves = prod.arms.map((a) => { const sl = outline(mesh(new THREE.CylinderGeometry(0.09, 0.085, 0.26, 14), dn), 0.008); sl.position.y = -0.14; a.sh.add(sl); const f = outline(mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.2, 14), dn), 0.008); f.position.y = -0.12; a.el.add(f); return [sl, f]; });
    PR.polo = new THREE.Group(); prod.torso.add(PR.polo); for (const s of [-1, 1]) { const f = outline(mesh(new THREE.BoxGeometry(0.13, 0.02, 0.1), toonMat('#8a2a38')), 0.004); f.position.set(s * 0.08, 0.67, 0.12); f.rotation.set(0.5, s * 0.3, s * -0.4); PR.polo.add(f); } PR.polo.add(box(0.03, 0.14, 0.01, '#6a1e28', 0, 0.58, RZ(0.58) * 0.82 + 0.012, 0));
    const a = armOf(prod, 1); a.el.add(rbox(0.07, 0.05, 0.07, 0.015, '#c8ccd4', 0, -0.2, 0, 0.004)); a.el.add(cylM(0.056, 0.056, 0.03, '#2a2a30', 0, -0.2, 0, 0, 12)); }
  const prodLook = (k) => { PR.jacket.visible = k === 'hall'; for (const [a, b] of PR.sleeves) { a.visible = b.visible = k === 'hall'; } PR.roll.visible = k !== 'patio'; PR.polo.visible = k === 'patio'; };
  // ---- your wife: bottle-green glasses (a prop: she takes them off), long wooden beads
  const GLS = { pos: V(0, -0.075, 0.405), q: new THREE.Quaternion() };
  const glassesS = prop(new THREE.Group()); { const gm = toonMat('#1e5a3a'); for (const s of [-1, 1]) { const r = outline(mesh(new THREE.TorusGeometry(0.082, 0.016, 8, 22), gm), 0.004); r.position.x = s * 0.112; glassesS.add(r); const lens = mesh(new THREE.CircleGeometry(0.078, 18), new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.12, depthWrite: false })); lens.position.x = s * 0.112; glassesS.add(lens);
      const arm = box(0.012, 0.012, 0.26, gm, s * 0.19, 0.01, -0.13, 0); glassesS.add(arm); } glassesS.add(box(0.05, 0.014, 0.014, gm, 0, 0.012, 0, 0)); }
  const glassesAt = (k, side = -1) => { const F0 = facePose(susan, GLS), a = armOf(susan, side), gp = a.grip.getWorldPosition(V(0, 0, 0)), gq = a.grip.getWorldQuaternion(new THREE.Quaternion());
    const hq = gq.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.3, 0, 0))), hp = gp.clone().add(V(0.0, -0.02, 0.1).applyQuaternion(gq));
    glassesS.visible = true; glassesS.position.copy(F0.p).lerp(hp, k); glassesS.quaternion.copy(F0.q).slerp(hq, k); glassesS.scale.setScalar(susan.root.scale.x); };
  for (let i = 0; i < 15; i++) { const u = i / 14, y = 0.62 - 0.42 * Math.sin(u * PI), x = (u - 0.5) * 0.34; susan.torso.add(ball(0.026, i % 3 ? '#8a5a34' : '#c8a070', x, y, RZ(y) * 0.82 + 0.025, 0.003, 10)); }
  // ---- the boy's striped pyjamas; the cosplays, the signs; the crew's headsets and lanyards
  kidP.bodyMesh.material = toonMat('#ffffff', { map: rtex(64, 64, stripeDraw('#8ab4e8', '#f4f0e4', 8, false), 1, 2) });
  const headset = (c, col = '#2a2a30') => { const g = new THREE.Group(); const band = outline(mesh(new THREE.TorusGeometry(0.47, 0.03, 8, 30, PI), toonMat(col)), 0.006); g.add(band);
    for (const s of [-1, 1]) { const cup = outline(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 18), toonMat(col)), 0.008); cup.rotation.z = PI / 2; cup.position.set(s * 0.46, -0.05, 0); g.add(cup); }
    const mic = tube(V(-0.48, -0.1, 0.05), V(-0.25, -0.33, 0.38), 0.012, col, 0.003, 6); g.add(mic); g.position.set(0, 0.06, -0.02); g.scale.setScalar(1.15); c.head.add(g); return g; };
  headset(tA); headset(tC); headset(rA, '#e8c020');
  const lanyard = (c, col = '#c8327a') => { const ly = outline(mesh(new THREE.TorusGeometry(0.2, 0.012, 5, 24), toonMat(col)), 0.004); ly.rotation.x = PI / 2 - 0.5; ly.position.set(0, 0.58, 0.06); c.torso.add(ly);
    const cd = rbox(0.09, 0.12, 0.012, 0.01, '#f4f4f0', 0, 0.36, RZ(0.36) * 0.82 + 0.03, 0.004); c.torso.add(cd); cd.add(box(0.07, 0.02, 0.004, col, 0, 0.035, 0.007, 0)); };
  for (const c of [fD, fE, tA, tB, fC]) lanyard(c, c === tA || c === tB ? '#2a6ad8' : '#c8327a');
  const cape = (c, col, o = {}) => { const g = new THREE.Group(); g.position.set(0, 0.68, -0.2); c.torso.add(g); const geo = new THREE.PlaneGeometry(0.62, 1.05, 6, 6); geo.translate(0, -0.52, 0); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, -0.05 * Math.cos(pa.getX(i) * 5) - 0.06 * (-pa.getY(i)));
    const m = outline(mesh(geo, toonMat(col, { side: THREE.DoubleSide })), 0.01); m.rotation.x = 0.12; g.add(m); if (o.star) { const st = mesh(new THREE.CircleGeometry(0.1, 5), toonMat(o.star, { side: THREE.DoubleSide })); st.position.set(0, -0.45, -0.075); st.rotation.y = PI; m.add(st); } g.userData.m = m; return g; };
  const CAPES = [cape(fA, '#c8322a'), cape(fB, '#f4f0e4', { star: '#e8c040' })];
  { const g = headSpace(fA); const hm = outline(mesh(new THREE.SphereGeometry(0.47, 28, 14, 0, PI * 2, 0, 1.25), toonMat('#e8b030')), 0.012); g.add(hm); const fin = outline(mesh(new THREE.BoxGeometry(0.05, 0.22, 0.46), toonMat('#c8322a')), 0.008); fin.position.set(0, 0.48, -0.04); g.add(fin); }
  { const g = headSpace(fC); for (const s of [-1, 1]) { const h = outline(mesh(new THREE.ConeGeometry(0.07, 0.34, 8), toonMat('#c8a46a')), 0.006); h.position.set(s * 0.28, 0.42, 0); h.rotation.z = -s * 0.5; g.add(h); } }
  const signHall = (s, bg) => { const g = prop(new THREE.Group()); g.add(rbox(0.9, 0.5, 0.012, 0.01, '#f4f0e4', 0, 0, 0, 0.006)); g.add(plane(0.86, 0.46, toonMat('#ffffff', { map: tex(512, 270, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); chLetter(c, s, W / 2, H / 2 + 4, W * 0.88, H * 0.5, '#ffffff', 0.14); }) }), 0, 0, 0.008)); return g; };
  const SIGNS = [signHall('¡R·D·J!', '#c8227a'), signHall('¡HAS VUELTO!', '#2a5ab0')];
  // the heroes of Pinewood: the orange flight suit (helmet under the arm), the mustard jacket (aviator goggles up), the white and
  // petrol armour; the crew's rain hoods
  const heliA = prop(new THREE.Group()); { heliA.add(ball(0.2, '#f4f0e4', 0, 0, 0, 0.008, 20)); const v = ball(0.16, '#1e1e24', 0, 0.0, 0.08, 0.005, 16); v.scale.set(1, 0.55, 0.8); heliA.add(v); heliA.add(box(0.36, 0.05, 0.2, '#e8742a', 0, 0.12, -0.03, 0.004)); }
  { const g = headSpace(heroB); const band = outline(mesh(new THREE.TorusGeometry(0.43, 0.025, 6, 30), toonMat('#3a2a1e')), 0.004); band.rotation.x = PI / 2 - 0.35; band.position.y = 0.16; g.add(band);
    for (const s of [-1, 1]) { const gg = outline(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16), toonMat('#8a6a3a')), 0.005); gg.rotation.x = PI / 2 - 0.4; gg.position.set(s * 0.12, 0.3, 0.32); g.add(gg); const l = mesh(new THREE.CircleGeometry(0.06, 14), glowMat('#9ad8e8')); l.position.set(s * 0.12, 0.315, 0.355); l.rotation.x = -0.4; g.add(l); } }
  { const pm = toonMat('#1e5a6a'); for (const s of [-1, 1]) { const pad = outline(mesh(new THREE.SphereGeometry(0.15, 16, 10, 0, PI * 2, 0, PI * 0.5), pm), 0.008); pad.position.set(s * 0.28, 0.6, 0); pad.rotation.z = -s * 0.3; heroC.torso.add(pad); }
    const ch = outline(mesh(new THREE.LatheGeometry(lathe(0.3, 0.62, 0.02, 8), 24, -0.9, 1.8), pm), 0.008); ch.scale.z = 0.84; ch.rotation.y = PI / 2 - 0.9 + 0.9; heroC.torso.add(ch); heroC.torso.add(box(0.36, 0.05, 0.3, '#f4c040', 0, 0.2, 0, 0.004)); }
  for (const c of [rA, rB]) { const g = headSpace(c); const h = outline(mesh(new THREE.SphereGeometry(0.47, 24, 12, PI / 2 + 0.9, PI * 2 - 1.8, 0, 1.9), toonMat(c === rA ? '#e8c020' : '#24305a', { side: THREE.DoubleSide })), 0.01); h.position.set(0, 0.03, -0.03); g.add(h);
    const cp = outline(mesh(new THREE.SphereGeometry(0.47, 24, 6, 0, PI * 2, 0, 0.55), toonMat(c === rA ? '#e8c020' : '#24305a')), 0.01); cp.position.set(0, 0.03, -0.03); g.add(cp); }
  const umbrella = (col) => { const g = prop(new THREE.Group()); const can = outline(mesh(new THREE.ConeGeometry(0.62, 0.28, 8, 1, true), toonMat(col, { side: THREE.DoubleSide })), 0.01); can.position.y = 0.86; g.add(can); g.add(cylM(0.012, 0.012, 0.9, '#2a2a30', 0, 0.45, 0, 0.002, 6)); g.add(tube(V(0, 0.0, 0), V(0.05, -0.06, 0), 0.014, '#2a2a30', 0.002, 6)); return g; };
  const UMB = [umbrella('#1a1a1e'), umbrella('#c8322a')];
  // the winter fans: scarves; the cinema staff aprons; the chestnut seller's apron
  for (const [c, col] of [[wA, '#c8322a'], [wB, '#e8c040'], [wC, '#8a2a3a'], [wD, '#2a5ab0'], [wE, '#f4f0e4'], [vend, '#5a3a2a'], [kidC, '#e8c040']]) { const s = outline(mesh(new THREE.TorusGeometry(0.2, 0.065, 8, 22), toonMat(col)), 0.008); s.rotation.x = PI / 2; s.position.y = 0.66; c.torso.add(s); const e = rbox(0.1, 0.26, 0.05, 0.02, col, 0.1, 0.5, RZ(0.5) * 0.82 + 0.04, 0.005); e.rotation.z = 0.15; c.torso.add(e); }
  { const ap = outline(mesh(new THREE.LatheGeometry(lathe(0.0, 0.5, 0.02, 8), 20, -0.9, 1.8), toonMat('#e8e0d0', { side: THREE.DoubleSide })), 0.006); ap.scale.z = 0.86; ap.rotation.y = 0; vend.torso.add(ap); }
  for (const c of [eA, eB]) { const vs = outline(mesh(new THREE.LatheGeometry(lathe(0.08, 0.6, 0.02, 10), 26, 0.5, 2 * PI - 1.0), toonMat('#c8222a', { side: THREE.DoubleSide })), 0.008); vs.scale.z = 0.84; c.torso.add(vs); }
  // the shirts under the jackets: 2004 (grey T-shirt), the live stream (white shirt open); the linen shirt rolled up
  const shirtOf = (c, col) => { for (const m of c.torso.children) { if (!m.isMesh) continue; const y = m.position.y;
      if (m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius === 0.12) m.material = toonMat(col);
      else if ((Math.abs(y - 0.62) < 0.01 && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius === 0.03) || Math.abs(y - 0.47) < 0.01) m.visible = false; } };
  shirtOf(you04, '#9a9aa4'); shirtOf(youC, '#f6f6f2'); shirtOf(heroB, '#e8e0d0'); shirtOf(exM, '#1a1a1e'); shirtOf(wC, '#e8e4dc'); shirtOf(wE, '#e8e4dc');
  you04.bodyMesh.material = toonMat('#6a4026');
  // the 2004 executive's ponytail tie done above; you04's leather jacket shine
  { const sh = mesh(new THREE.PlaneGeometry(0.06, 0.3), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, depthWrite: false })); sh.position.set(-0.18, 0.4, 0.2); sh.rotation.y = -0.6; you04.torso.add(sh); }

  // ---- the channel's hero helmet (ironman.js): cobalt dome, amber visor, graphite ridge (the toys)
  const COB = '#2e4c9c', GRA = '#4a4f58', RUB = '#16161a';
  const helmet3D = (s = 1) => { const g = new THREE.Group(), cob = toonMat(COB), gra = toonMat(GRA);
    const dome = outline(mesh(new THREE.SphereGeometry(0.46, 32, 20), cob), 0.016); dome.scale.set(1, 1.04, 1.02); g.add(dome);
    const visor = mesh(new THREE.SphereGeometry(0.468, 32, 6, PI / 2 - 0.95, 1.9, PI / 2 - 0.16, 0.24), glowMat('#ffb42a'), { cast: false }); visor.scale.copy(dome.scale); g.add(visor);
    for (const d of [-0.2, 0.16]) { const vr = mesh(new THREE.SphereGeometry(0.472, 32, 2, PI / 2 - 1.0, 2.0, PI / 2 + d, 0.04), toonMat(RUB)); vr.scale.copy(dome.scale); g.add(vr); }
    const ridge = outline(mesh(new THREE.TorusGeometry(0.47, 0.03, 8, 36, PI), gra), 0.006); ridge.rotation.y = PI / 2; ridge.scale.set(1.02, 1.04, 1); g.add(ridge);
    const ring = outline(mesh(new THREE.TorusGeometry(0.3, 0.06, 10, 26), gra), 0.008); ring.rotation.x = PI / 2; ring.position.y = -0.42; g.add(ring); g.scale.setScalar(s); g.userData.visor = visor; return g; };
  const toyHelm = [0, 1, 2, 3].map(() => prop(helmet3D(0.34), 0.34));
  // the cardboard villain masks (cut out of a print / the sketch): a curved card with the drawn mask
  const cardMaskT = tex(256, 300, (c, W, H) => { c.clearRect(0, 0, W, H); villainArt(c, W / 2, H * 0.56, W * 0.42, { body: false, style: 'card', glow: 0.8 }); });
  const sketchMaskT = tex(256, 300, (c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.moveTo(W * 0.5, H * 0.04); c.lineTo(W * 0.92, H * 0.3); c.lineTo(W * 0.95, H * 0.62); c.lineTo(W * 0.5, H * 0.98); c.lineTo(W * 0.05, H * 0.62); c.lineTo(W * 0.08, H * 0.3); c.closePath(); c.fillStyle = '#f4efe2'; c.fill(); c.clip(); villainArt(c, W / 2, H * 0.56, W * 0.42, { body: false, style: 'pencil' }); c.restore(); });
  const cardMask = (map, s = 1) => { const g = prop(new THREE.Group()); const geo = new THREE.PlaneGeometry(0.36, 0.42, 8, 1); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, -0.25 * pa.getX(i) * pa.getX(i));
    const m = mesh(geo, toonMat('#ffffff', { map, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), { cast: false }); g.add(m); g.add(cylM(0.006, 0.006, 0.3, '#c8a46a', 0.0, -0.32, -0.01, 0.002, 6)); g.scale.setScalar(s); g.userData.s0 = s; return g; };
  const cMasks = [cardMask(cardMaskT), cardMask(cardMaskT), cardMask(cardMaskT), cardMask(cardMaskT)], sketchMask = cardMask(sketchMaskT); sketchMask.children[1].visible = false;
  // held props
  const micP = prop(new THREE.Group()); { micP.add(cylM(0.022, 0.016, 0.2, '#1a1a1e', 0, -0.06, 0, 0.003, 12)); micP.add(ball(0.04, '#5a5e66', 0, 0.06, 0, 0.004, 14)); micP.add(cylM(0.026, 0.026, 0.02, '#c8227a', 0, 0.025, 0, 0.002, 12)); }
  const tabletP = prop(new THREE.Group()); const TABD = dyn(320, 220); { tabletP.add(rbox(0.3, 0.21, 0.014, 0.012, '#1a1a1e', 0, 0, 0, 0.003)); tabletP.add(plane(0.27, 0.18, glowMat('#ffffff', { map: TABD.tex }), 0, 0, 0.008)); }
  const glassP = () => { const g = prop(new THREE.Group()); g.add(cylM(0.04, 0.034, 0.12, new THREE.MeshToonMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.45 }), 0, 0.06, 0, 0.003, 14));
    g.add(cylM(0.035, 0.031, 0.085, '#f4e890', 0, 0.045, 0, 0, 14)); for (let i = 0; i < 3; i++) g.add(box(0.025, 0.025, 0.025, '#ffffff', -0.012 + 0.012 * i, 0.08 + 0.008 * i, 0.008 * (i - 1), 0)); const sl = cylM(0.025, 0.025, 0.006, '#e8e040', 0.032, 0.11, 0, 0.002, 12); sl.rotation.z = PI / 2; g.add(sl); return g; };
  const GLASS = [glassP(), glassP(), glassP()];
  const comicP = prop(new THREE.Group()); const COMD = dyn(256, 360); { const L = plane(0.25, 0.34, toonMat('#ffffff', { map: COMD.tex, side: THREE.DoubleSide }), 0.13, 0, 0); comicP.add(L); const Rp = plane(0.25, 0.34, toonMat('#f4ecd8', { side: THREE.DoubleSide, map: tex(128, 180, (c, W, H) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#111'; c.lineWidth = 3; for (const [x, y, w, h] of [[6, 6, 56, 80], [66, 6, 56, 80], [6, 92, 116, 82]]) { c.fillStyle = ['#e8c040', '#5a8ad8', '#e85a3a'][x % 3]; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); } }) }), -0.13, 0, 0); comicP.add(Rp); comicP.userData.L = L; comicP.userData.R = Rp; }
  const pageP = prop(new THREE.Group()); pageP.add(plane(0.25, 0.34, toonMat('#f4ecd8', { side: THREE.DoubleSide }), 0.125, 0, 0));
  const pizzaP = prop(new THREE.Group()); for (let i = 0; i < 3; i++) { const b = rbox(0.42, 0.06, 0.42, 0.01, i % 2 ? '#e8dcc0' : '#f0e4c8', 0.01 * hash(i, 2), i * 0.062, 0.01 * hash(i, 3), 0.005); pizzaP.add(b); pizzaP.add(plane(0.2, 0.1, toonMat('#c8322a'), 0, i * 0.062 + 0.031, 0.21)); }
  const teacupP = prop(new THREE.Group()); { teacupP.add(cylM(0.045, 0.034, 0.07, '#f4f0e8', 0, 0.035, 0, 0.004, 14)); teacupP.add(cylM(0.04, 0.04, 0.004, '#8a5a2a', 0, 0.066, 0, 0, 14)); const sc = cylM(0.075, 0.075, 0.008, '#f4f0e8', 0, 0, 0, 0.003, 18); teacupP.add(sc); const h = mesh(new THREE.TorusGeometry(0.02, 0.007, 6, 12), toonMat('#f4f0e8')); h.position.set(0.05, 0.04, 0); teacupP.add(h); }
  const stampP = prop(new THREE.Group()); { stampP.add(cylM(0.035, 0.045, 0.11, '#6a3a22', 0, 0.11, 0, 0.004, 12)); stampP.add(ball(0.05, '#6a3a22', 0, 0.19, 0, 0.004, 12)); stampP.add(rbox(0.16, 0.04, 0.09, 0.008, '#3a3a40', 0, 0.04, 0, 0.004)); stampP.add(box(0.15, 0.012, 0.08, '#c8222a', 0, 0.012, 0, 0)); }
  const popB = () => { const g = prop(new THREE.Group()); g.add(cylM(0.085, 0.065, 0.2, toonMat('#ffffff', { map: tex(64, 32, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#c8222a' : '#ffffff'; c.fillRect(i * W / 8, 0, W / 8, H); } }) }), 0, 0.1, 0, 0.005, 14));
    for (let i = 0; i < 9; i++) g.add(ball(0.03, '#fff4c8', (hash(i, 1) - 0.5) * 0.1, 0.2 + hash(i, 2) * 0.04, (hash(i, 3) - 0.5) * 0.1, 0.002, 6)); return g; };
  const POPS = [popB(), popB(), popB()];
  const coffeeP = prop(new THREE.Group()); { coffeeP.add(cylM(0.045, 0.036, 0.13, '#f4f0e8', 0, 0.065, 0, 0.004, 14)); coffeeP.add(cylM(0.047, 0.047, 0.02, '#2a2a30', 0, 0.13, 0, 0.003, 14)); coffeeP.add(cylM(0.047, 0.042, 0.04, '#8a5a34', 0, 0.06, 0, 0, 14)); }
  const folderP = prop(new THREE.Group()); { folderP.add(rbox(0.26, 0.34, 0.02, 0.006, '#3a6ab0', 0, 0, 0, 0.004)); folderP.add(box(0.24, 0.32, 0.012, '#f4f2ea', 0.006, 0, 0.008, 0)); }
  const flipP = prop(new THREE.Group()); { flipP.add(rbox(0.05, 0.09, 0.018, 0.008, '#a8acb4', 0, 0, 0, 0.003)); const top = rbox(0.05, 0.09, 0.014, 0.008, '#a8acb4', 0, 0.085, -0.012, 0.003); top.rotation.x = 0.3; flipP.add(top); }
  const pdaP = prop(new THREE.Group()); { pdaP.add(rbox(0.08, 0.12, 0.016, 0.008, '#3a3e46', 0, 0, 0, 0.003)); pdaP.add(plane(0.06, 0.07, glowMat('#9ad8c0'), 0, 0.015, 0.009)); }
  const penP = prop(new THREE.Group()); { const pn = cylM(0.007, 0.007, 0.15, '#1a1a1e', 0, 0, 0, 0.002, 6); pn.rotation.x = PI / 2; penP.add(pn); }
  // the hands: a prop in the grip with an offset/rotation (o.rot Euler, o.off along the grip)
  const inHand = (c, side, p, o = {}) => { c.root.updateMatrixWorld(true); const a = armOf(c, side); p.visible = true; a.grip.getWorldPosition(p.position); a.grip.getWorldQuaternion(p.quaternion);
    if (o.rot) p.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.rot))); if (o.off) p.position.add(V(...o.off).applyQuaternion(p.quaternion)); p.scale.setScalar((o.s ?? 1) * (p.userData.s0 || 1)); return p; };
  const blendReach = (c, side, T, k, o = {}) => { if (k <= 0) return; const a = armOf(c, side), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
    reach(c, side, T, o); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };
  const waveArm = (c, side, t, k = 1, amp = 1) => { c.root.updateMatrixWorld(true); const a = armOf(c, side), S0 = a.sh.getWorldPosition(V(0, 0, 0)), sc = c.root.scale.x;
    const T = S0.addScaledVector(rightOf(c.root), -side * (0.55 + 0.14 * amp * Math.sin(t * 9)) * sc).addScaledVector(fwd(c.root), 0.28 * sc).add(V(0, (0.66 + 0.04 * Math.sin(t * 18)) * sc, 0));
    blendReach(c, side, T, k, { pole: [side * 1, -0.6, -0.2] }); };
  const pointAt = (c, side, T, k = 1, o = {}) => { if (k <= 0) return; c.root.updateMatrixWorld(true); const a = armOf(c, side), S0 = a.sh.getWorldPosition(V(0, 0, 0)), d = T.clone().sub(S0).normalize();
    blendReach(c, side, S0.addScaledVector(d, (o.ext ?? 0.6) * c.root.scale.x), k, { pole: o.pole || [side * 0.5, -1, 0] }); armOf(c, side).finger.visible = k > 0.4; };
  const armUp = (c, side, t, k = 1, o = {}) => { if (k <= 0) return; c.root.updateMatrixWorld(true); const a = armOf(c, side), S0 = a.sh.getWorldPosition(V(0, 0, 0)), sc = c.root.scale.x;
    blendReach(c, side, S0.addScaledVector(rightOf(c.root), -side * (o.out ?? 0.18) * sc).addScaledVector(fwd(c.root), (o.f ?? 0.12) * sc).add(V(0, (o.h ?? 0.6) * sc + 0.03 * Math.sin(t * (o.hz ?? 9) + c.seed), 0)), k, { pole: [side, -0.3, -0.3] }); };
  const ad = (g, m) => { g.add(m); return m; };

  // instanced toon parts with an instanced outline (crowds, rows of things)
  const inst = (g, geo, col, n, th = 0.008, o = {}) => { const m = new THREE.InstancedMesh(geo, o.mat || toonMat('#ffffff'), n); m.castShadow = false; m.receiveShadow = !o.mat; m.frustumCulled = false; g.add(m);
    if (th) { const ol = new THREE.InstancedMesh(geo, outlineMat(th), n); ol.instanceMatrix = m.instanceMatrix; ol.frustumCulled = false; m.add(ol); }
    const c = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, c.set(typeof col === 'function' ? col(i) : col)); return m; };
  const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _s4 = new THREE.Vector3(), _p4 = new THREE.Vector3(), _e4 = new THREE.Euler();
  const setI = (m, i, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => { _q4.setFromEuler(_e4.set(rx, ry, rz)); _m4.compose(_p4.set(x, y, z), _q4, _s4.set(sx, sy, sz)); m.setMatrixAt(i, _m4); };
  const SUMMER = ['#e8e4dc', '#2a5aa8', '#c8322a', '#2a2a34', '#e8c040', '#3a8a5a', '#8a3a8a', '#f07a2a', '#1a8a8a', '#e86a9a', '#5a6a7a', '#f4f0e4'];
  const WINTER = ['#2a3448', '#5a2a2a', '#3a3e48', '#8a6a3a', '#1e1e24', '#2a5a4a', '#6a2a4a', '#4a4a52', '#c8322a', '#24305a'];
  const SKINS = [WSK, KSK, MSK, DSK, PSK, '#c8946a'], HAIRS = ['#16120e', '#3a2414', '#6a3a1e', '#c8903a', '#9a9aa0', '#2a1a12', '#8a4a2a'];
  // a crowd of simple toons standing in rows (instanced): update(t, { jump, arms, phones, yaw }) animates them
  const crowdField = (g, o) => { const L = []; for (let r = 0; r < o.rows; r++) { const n = o.perRow; for (let i = 0; i < n; i++) { const k = L.length;
      const x = o.x0 + (i + 0.5 * (r % 2)) * o.dx + (hash(k, 1) - 0.5) * 0.3, z = o.z0 + r * o.dz + (hash(k, 2) - 0.5) * 0.25; if (o.skip && o.skip(x, z)) continue;
      L.push({ x, z, y0: (o.rake || 0) * r, s: 0.92 + 0.18 * hash(k, 3), ph: hash(k, 4) * 6.28, arm: hash(k, 5) < (o.armP ?? 0.45) ? (hash(k, 6) < 0.5 ? -1 : 1) : 0, phone: hash(k, 7) < (o.phoneP ?? 0.5), ry: (hash(k, 8) - 0.5) * 0.5 }); } }
    const N = L.length, pal = o.palette || SUMMER;
    const body = inst(g, new THREE.CapsuleGeometry(0.26, 0.32, 4, 10), (i) => pal[Math.floor(hash(i, 11) * pal.length)], N, 0.012);
    const head = inst(g, new THREE.SphereGeometry(0.32, 14, 10), (i) => SKINS[Math.floor(hash(i, 12) * SKINS.length)], N, 0.012);
    const hair = inst(g, new THREE.SphereGeometry(0.335, 14, 8, 0, PI * 2, 0, 1.25), (i) => HAIRS[Math.floor(hash(i, 13) * HAIRS.length)], N, 0.01);
    const arm = inst(g, new THREE.CylinderGeometry(0.06, 0.07, 0.62, 6), (i) => pal[Math.floor(hash(i, 11) * pal.length)], N, 0.008);
    const hand = inst(g, new THREE.SphereGeometry(0.075, 8, 6), (i) => SKINS[Math.floor(hash(i, 12) * SKINS.length)], N, 0.006);
    const phone = inst(g, new THREE.BoxGeometry(0.12, 0.2, 0.02), '#1a1a1e', N, 0.004);
    const lamp = inst(g, new THREE.CircleGeometry(0.05, 8), '#ffffff', N, 0, { mat: glowMat('#ffffff') });
    const band = inst(g, new THREE.SphereGeometry(0.05, 8, 6), '#ffffff', N, 0, { mat: glowMat('#ffffff') });
    const BC = ['#b86aff', '#2ae8d8', '#ff4ab8', '#6a8aff'], cc = new THREE.Color();
    const update = (t, u = {}) => { const jump = u.jump || 0, arms = u.arms ?? 0, phones = u.phones ?? 0, yaw = u.yaw ?? PI;
      for (let i = 0; i < N; i++) { const p = L[i], b = jump * 0.16 * Math.max(0, Math.sin(2 * PI * (1.9 + 0.4 * hash(i, 9)) * t + p.ph)) + 0.015 * Math.sin(t * 1.4 + p.ph), y = p.y0 + b, s = p.s, ry = yaw + p.ry;
        setI(body, i, p.x, y + 0.92 * s, p.z, 0, ry, 0, s); setI(head, i, p.x, y + 1.5 * s, p.z, 0.05 * Math.sin(t * 0.9 + p.ph), ry, 0, s); setI(hair, i, p.x, y + 1.53 * s, p.z, -0.15, ry, 0, s);
        const up = p.arm && hash(i, 14) < arms ? 1 : 0, sd = p.arm || 1, wv = 0.18 * Math.sin(t * (5 + 3 * hash(i, 15)) + p.ph) * (u.wave ?? 1), sx = Math.cos(ry), sz = -Math.sin(ry);
        if (up) { const ax = p.x + sd * 0.3 * s * sx, az = p.z + sd * 0.3 * s * sz, tilt = sd * (0.18 + wv); setI(arm, i, ax + sd * 0.1 * s * sx, y + 1.5 * s, az + sd * 0.1 * s * sz, 0, ry, -tilt * (sx > 0 ? 1 : -1), s);
          const hx = ax + sd * 0.2 * s * sx + Math.sin(tilt) * 0.0, hy = y + 1.82 * s, hz = az + sd * 0.2 * s * sz; setI(hand, i, hx, hy, hz, 0, 0, 0, s);
          if (p.phone && phones > 0) { setI(phone, i, hx, hy + 0.12, hz, 0, ry + PI, 0, s); setI(lamp, i, hx - 0.012, hy + 0.17, hz - 0.016 * Math.cos(ry), 0, ry + PI, 0, s * (0.8 + 0.4 * Math.sin(t * 3 + p.ph))); setI(band, i, 0, -99, 0, 0, 0, 0, 0); }
          else { setI(phone, i, 0, -99, 0, 0, 0, 0, 0); setI(lamp, i, 0, -99, 0, 0, 0, 0, 0); setI(band, i, hx, hy - 0.1, hz, 0, 0, 0, s); band.setColorAt(i, cc.set(BC[(i + Math.floor(t * 2.2)) % 4])); } }
        else { setI(arm, i, 0, -99, 0, 0, 0, 0, 0); setI(hand, i, 0, -99, 0, 0, 0, 0, 0); setI(phone, i, 0, -99, 0, 0, 0, 0, 0); setI(lamp, i, 0, -99, 0, 0, 0, 0, 0); setI(band, i, 0, -99, 0, 0, 0, 0, 0); } }
      for (const m of [body, head, hair, arm, hand, phone, lamp, band]) m.instanceMatrix.needsUpdate = true; band.instanceColor.needsUpdate = true; };
    update(0); return { update, N }; };

  // ================================================================ 1. Hall H, San Diego Comic-Con (27/7/2024): a huge dark hall, a black stage with three
  // LED walls, haze and violet/teal beams sweeping from the truss, the row of masked villains, the presenter's lectern, a mic stand;
  // the press pit with 2024 cameras on tripods; thousands of fans on their feet, phones up, light-up wristbands, home-made cosplays
  const HL = { beams: [], fixtures: [] };
  { const g = G.hall;
    ad(g, flat(90, 90, toonMat('#ffffff', { map: rtex(128, 128, concreteDraw('#1a1620', 5), 30, 30) }), 0, 0.001, 6));
    ad(g, box(90, 18, 0.5, '#0c0a12', 0, 9, -6.5, 0)); for (const x of [-30, 30]) ad(g, box(0.5, 18, 70, '#0e0c14', x, 9, 20, 0));
    // the stage, its glowing lip, the floor wedges
    ad(g, box(20, 1.2, 6.2, '#121016', 0, 0.6, -0.9, 0.012)); ad(g, flat(20, 6.2, toonMat('#ffffff', { map: rtex(128, 128, concreteDraw('#1e1a26', 3), 8, 3) }), 0, 1.202, -0.9));
    HL.lip = ad(g, box(20, 0.05, 0.03, glowMat('#a86aff'), 0, 1.14, 2.22, 0)); ad(g, box(20, 0.05, 0.03, glowMat('#a86aff'), 0, 0.08, 2.22, 0));
    for (const x of [-2.4, 0.9, 3.2]) { const w = rbox(0.6, 0.32, 0.5, 0.04, '#16161c', x, 1.36, 1.75, 0.006); w.rotation.x = -0.4; g.add(w); }
    // the LED walls (the live feed) in black frames
    HL.scr = dyn(800, 450); HL.side = dyn(400, 225);
    ad(g, box(10.6, 6.0, 0.3, '#0a0a0e', 0, 5.0, -4.65, 0.01)); HL.big = ad(g, plane(10.2, 5.6, glowMat('#ffffff', { map: HL.scr.tex }), 0, 5.0, -4.48));
    for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * 9.2, 4.6, -3.3); f.rotation.y = -s * 0.42; g.add(f); f.add(box(5.4, 3.2, 0.25, '#0a0a0e', 0, 0, -0.14, 0.01)); f.add(plane(5.1, 2.9, glowMat('#ffffff', { map: HL.side.tex }), 0, 0, 0.0)); }
    // the truss, the moving heads and their beams (pivots: c.sway in the shots)
    for (const z of [1.6, -2.6]) { for (const dy of [0, 0.5]) ad(g, tube(V(-13, 9.4 + dy, z), V(13, 9.4 + dy, z), 0.06, '#3a3a44', 0.003, 6)); for (let i = 0; i < 26; i++) ad(g, tube(V(-13 + i, 9.4, z), V(-12.5 + i, 9.9, z), 0.025, '#3a3a44', 0, 4)); }
    const beam = (x, z, to, col, op = 0.055) => { const piv = new THREE.Group(); piv.position.set(x, 9.2, z); g.add(piv); const hd = rbox(0.34, 0.4, 0.34, 0.06, '#1e1e24', 0, 0, 0, 0.006); piv.add(hd); const ln = mesh(new THREE.CircleGeometry(0.12, 14), glowMat(col), { cast: false });
      const d = V(to[0] - x, to[1] - 9.2, to[2] - z).normalize(); ln.position.copy(d.clone().multiplyScalar(0.21)); ln.lookAt(d.clone().multiplyScalar(2)); piv.add(ln);
      K.shaft(piv, { from: [0, 0, 0], to: [to[0] - x, to[1] - 9.2, to[2] - z], r0: 0.1, r1: 1.1, color: col, opacity: op }); HL.beams.push(piv); return piv; };
    const VIO = '#a060ff', TEAL = '#2ad8c8';
    [[-7, 1.6, [-5, 1.2, -1]], [-3.5, 1.6, [-1.5, 1.2, -0.5]], [3.5, 1.6, [1.5, 1.2, -0.5]], [7, 1.6, [5, 1.2, -1]], [-9, -2.6, [-3, 1.2, 1]], [9, -2.6, [3, 1.2, 1]], [-1.2, -2.6, [0, 1.2, 0.5]], [1.2, -2.6, [0.5, 1.2, 0.8]]].forEach(([x, z, to], i) => beam(x, z, to, i % 2 ? TEAL : VIO, 0.05));
    [[-11, 1.6, [-8, 0, 14]], [-5, 1.6, [-3, 0, 16]], [5, 1.6, [3, 0, 16]], [11, 1.6, [8, 0, 14]], [0, 1.6, [0, 0, 18]]].forEach(([x, z, to], i) => beam(x, z, to, i % 2 ? VIO : TEAL, 0.045));
    K.haze(g, { center: [0, 2.6, -0.5], size: [22, 4.5, 7], color: '#4a2a6a', opacity: 0.06, layers: 6, seed: 7 });
    K.haze(g, { center: [0, 3.2, 10], size: [30, 5, 14], color: '#2a1a4a', opacity: 0.05, layers: 5, seed: 9 });
    // the presenter's lectern (stage left), the mic stand (centre front)
    HL.lec = new THREE.Group(); HL.lec.position.set(-5.35, 1.2, 0.95); HL.lec.rotation.y = -0.4; g.add(HL.lec);
    HL.lec.add(rbox(0.82, 1.08, 0.52, 0.04, '#18161e', 0, 0.54, 0, 0.01)); HL.lec.add(box(0.7, 0.05, 0.02, glowMat('#a86aff'), 0, 0.95, 0.27, 0)); const lt = rbox(0.9, 0.05, 0.56, 0.015, '#242030', 0, 1.1, -0.02, 0.006); lt.rotation.x = 0.2; HL.lec.add(lt);
    HL.lec.add(tube(V(0.2, 1.12, 0.1), V(0.12, 1.42, 0.24), 0.008, '#1a1a1e', 0.002, 5)); HL.lec.add(ball(0.03, '#2a2a30', 0.12, 1.44, 0.26, 0.003, 10)); HL.lec.add(cylM(0.03, 0.05, 0.08, '#2a2a30', -0.3, 1.16, -0.1, 0.002, 8));
    HL.stand = new THREE.Group(); HL.stand.position.set(0.35, 1.2, 1.45); g.add(HL.stand); HL.stand.add(cylM(0.18, 0.2, 0.03, '#1a1a1e', 0, 0.015, 0, 0.004, 18)); HL.stand.add(cylM(0.014, 0.014, 1.36, '#2a2a30', 0, 0.68, 0, 0.002, 8)); HL.stand.add(cylM(0.022, 0.022, 0.07, '#1a1a1e', 0, 1.36, 0.02, 0.002, 8));
    // flight cases and lamps in the wings (the feige shot looks between them)
    for (const [x, z, h] of [[-8.3, 0.2, 0.9], [-8.6, 1.3, 0.6], [-7.6, -1.6, 1.2], [8.3, 0.3, 0.9], [8.0, -1.4, 1.1]]) { ad(g, rbox(1.1, h, 0.8, 0.04, '#1c1c22', x, 1.2 + h / 2, z, 0.008)); for (const dx of [-0.52, 0.52]) ad(g, box(0.05, h, 0.82, '#8a9098', x + dx, 1.2 + h / 2, z, 0)); }
    for (const [x, z] of [[-7.4, 1.6], [7.4, 1.6]]) { const L = new THREE.Group(); L.position.set(x, 1.2, z); g.add(L); L.add(cylM(0.03, 0.03, 1.6, '#2a2a30', 0, 0.8, 0, 0.002, 6)); const hd = rbox(0.4, 0.3, 0.3, 0.04, '#1e1e24', 0, 1.7, 0, 0.005); L.add(hd); const ln = mesh(new THREE.CircleGeometry(0.12, 14), glowMat('#f4e8ff'), { cast: false }); ln.position.set(-Math.sign(x) * 0.0, 1.7, 0.16); L.add(ln); L.rotation.y = -Math.sign(x) * 0.8; }
    // the press pit: three 2024 cameras on tripods, a barrier; the front of the house
    HL.cams = []; for (const [x, z, yw] of [[-2.6, 3.6, 0.15], [1.2, 3.3, -0.05], [3.8, 3.7, -0.3]]) { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = PI + yw; g.add(c);
      for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; c.add(tube(V(0, 1.35, 0), V(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5), 0.02, '#2a2a30', 0.002, 6)); }
      c.add(rbox(0.26, 0.26, 0.5, 0.04, '#2a2c34', 0, 1.55, 0, 0.007)); const l = cylM(0.08, 0.1, 0.36, '#121216', 0, 1.55, 0.42, 0.006, 14); l.rotation.x = PI / 2; c.add(l); c.add(rbox(0.16, 0.12, 0.04, 0.02, '#1a1a1e', -0.15, 1.7, -0.22, 0.004));
      const tl = mesh(new THREE.CircleGeometry(0.02, 8), glowMat('#ff2a2a'), { cast: false }); tl.position.set(0.1, 1.66, 0.25); c.add(tl); HL.cams.push(c); }
    for (let i = 0; i <= 24; i++) ad(g, cylM(0.025, 0.025, 1.0, '#8a9098', -12 + i, 0.5, 5.3, 0.002, 6)); for (const y of [0.35, 0.95]) ad(g, tube(V(-12, y, 5.3), V(12, y, 5.3), 0.025, '#8a9098', 0.002, 6));
    HL.crowd = crowdField(g, { rows: 24, perRow: 34, x0: -14.5, dx: 0.86, z0: 6.3, dz: 0.95, rake: 0.12, armP: 0.55, phoneP: 0.55, skip: (x, z) => z < 8.2 && Math.abs(x + 0.4) < 2.6 });
    K.dust(g, { center: [0, 3, 0], size: [14, 5, 6], n: 140, color: '#e8d8ff', scale: 0.03, bright: 1.3 });
    HL.key = new THREE.SpotLight('#fff0e4', 0, 26, 0.42, 0.6, 1.0); HL.key.position.set(1.5, 9.0, 8.0); HL.key.target.position.set(0, 2.4, -0.4); g.add(HL.key, HL.key.target);
    HL.wash = new THREE.PointLight('#a070ff', 0, 18, 1.2); HL.wash.position.set(0, 6, -2); g.add(HL.wash);
    HL.house = new THREE.PointLight('#8a6aff', 0, 30, 1.0); HL.house.position.set(0, 7, 12); g.add(HL.house);
  }
  // the live feed on the LED walls: o.mode 'villain' (a masked figure, our design), 'visor' (the hero's helmet, v = visor lift),
  // 'actor' (you, the mask in your hand), 'memorial'
  const hallScreens = (t, o = {}) => { const k = `${o.mode}|${q20(o.v || 0)}|${o.wink ? 1 : 0}|${q20((o.pulse ?? 0))}|${o.vy || 0}|${o.vs || 0}`;
    HL.scr.draw(k, (c, W, H) => { const g0 = c.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.6); g0.addColorStop(0, '#3a1a5a'); g0.addColorStop(1, '#0a0614'); c.fillStyle = g0; c.fillRect(0, 0, W, H);
      if (o.mode === 'memorial') { memorialDraw(c, W, H); }
      else if (o.mode === 'visor') { c.strokeStyle = 'rgba(160,110,255,0.35)'; c.lineWidth = 6; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(W / 2, H * 0.5, H * (0.3 + 0.08 * i), 0, 7); c.stroke(); } heroArt(c, W / 2, H * (o.vy || 0.5), H * (o.vs || 0.17), { visor: o.v || 0 }); }
      else if (o.mode === 'actor') { broadcastDraw({ wink: o.wink })(c, W, H); }
      else { c.fillStyle = 'rgba(255,42,216,0.18)'; for (let i = 0; i < 12; i++) c.fillRect(0, H * i / 12, W, 3); villainArt(c, W / 2, H * 0.36, H * 0.17, { style: 'poster', glow: 0.6 + 0.4 * (o.pulse ?? 0) }); }
      const v = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = v; c.fillRect(0, 0, W, H); scan(c, W, H, 0.08, 3); });
    HL.side.draw(k, (c, W, H) => { c.drawImage(HL.scr.tex.image, 0, 0, W, H); }); };

  // ================================================================ 10. the living room at night (summer 2024): the boy on the grey sofa with the toy helmet
  // and a tablet; the TV on with the same live feed, the hero poster, the floor lamp, toys, the window with the street, a fan, a curtain
  const TV = {};
  { const g = G.tv;
    ad(g, flat(9, 9, toonMat('#ffffff', { map: rtex(128, 128, woodDraw('#8a6a48', 'rgba(60,30,10,0.4)', 6), 4, 4) }), 0, 0.001, 0));
    ad(g, flat(3.4, 2.2, toonMat('#ffffff', { map: tex(128, 96, (c, W, H) => { c.fillStyle = '#6a4a6a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8c040'; c.lineWidth = 4; c.strokeRect(8, 8, W - 16, H - 16); for (let i = 0; i < 6; i++) { c.fillStyle = ['#c8322a', '#2a5ab0', '#e8c040'][i % 3]; c.beginPath(); c.arc(20 + i * 18, H / 2, 6, 0, 7); c.fill(); } }) }), 0, 0.006, 0.6));
    const wm = toonMat('#4a5a6e'); ad(g, box(9, 3.2, 0.2, wm, 0, 1.6, -2.4, 0.01)); ad(g, box(0.2, 3.2, 9, wm, -3.4, 1.6, 0, 0.01)); ad(g, box(9, 0.1, 9, '#3a4656', 0, 3.2, 0, 0));
    // the window (night street: a lamp post, parked cars, houses with lit windows) and the curtain
    ad(g, box(1.8, 1.5, 0.08, '#e8e4dc', 1.3, 1.7, -2.28, 0.006)); TV.win = ad(g, plane(1.6, 1.3, glowMat('#ffffff', { map: tex(320, 260, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a1430'); gr.addColorStop(1, '#2a2a4a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 4; i++) { c.fillStyle = '#141a2a'; c.fillRect(i * 84 - 10, H * 0.35 + 20 * hash(i, 2), 76, H); for (let k = 0; k < 4; k++) if (hash(i, k + 4) > 0.4) { c.fillStyle = '#ffd890'; c.fillRect(i * 84 + 4 + (k % 2) * 30, H * 0.45 + Math.floor(k / 2) * 34 + 20 * hash(i, 2), 18, 20); } }
      c.fillStyle = '#2a2a34'; c.fillRect(W * 0.7, H * 0.25, 6, H); const lg = c.createRadialGradient(W * 0.7, H * 0.25, 2, W * 0.7, H * 0.25, 50); lg.addColorStop(0, 'rgba(255,220,150,1)'); lg.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = lg; c.fillRect(0, 0, W, H);
      c.fillStyle = '#3a3a5a'; c.beginPath(); c.roundRect(W * 0.1, H * 0.84, 90, 30, 10); c.fill(); }) }), 1.3, 1.7, -2.22));
    ad(g, box(0.06, 1.3, 0.06, '#e8e4dc', 1.3, 1.7, -2.2, 0)); ad(g, box(1.6, 0.06, 0.06, '#e8e4dc', 1.3, 1.7, -2.2, 0));
    TV.curt = new THREE.Group(); TV.curt.position.set(2.35, 2.55, -2.15); g.add(TV.curt); { const geo = new THREE.PlaneGeometry(0.7, 2.3, 10, 1); geo.translate(0, -1.15, 0); const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.05 * Math.sin(pa.getX(i) * 22)); TV.curt.add(outline(mesh(geo, toonMat('#c8a46a', { side: THREE.DoubleSide })), 0.008)); }
    // the poster of the hero (our design) on the left wall
    ad(g, rbox(1.0, 1.4, 0.03, 0.01, '#f4f0e4', -1.5, 1.9, -2.28, 0.006)); TV.poster = ad(g, plane(0.92, 1.32, toonMat('#ffffff', { map: tex(256, 368, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1a2a5a'); gr.addColorStop(1, '#0a1020'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(255,180,42,0.35)'; c.lineWidth = 10; for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; c.beginPath(); c.moveTo(W / 2, H * 0.4); c.lineTo(W / 2 + Math.cos(a) * W, H * 0.4 + Math.sin(a) * W); c.stroke(); } heroArt(c, W / 2, H * 0.4, W * 0.2, {}); }) }), -1.5, 1.9, -2.26));
    // the sofa (grey fabric, cushions), the side table, the floor lamp, the TV on a low cabinet, toys
    TV.sofa = new THREE.Group(); TV.sofa.position.set(-0.6, 0, -1.25); g.add(TV.sofa); const sf = toonMat('#8a8e96'), sf2 = toonMat('#7a7e86');
    TV.sofa.add(rbox(2.4, 0.42, 0.95, 0.12, sf, 0, 0.24, 0, 0.012)); TV.sofa.add(rbox(2.4, 0.75, 0.25, 0.12, sf2, 0, 0.62, -0.38, 0.012)); for (const s of [-1, 1]) TV.sofa.add(rbox(0.25, 0.62, 0.95, 0.1, sf2, s * 1.18, 0.38, 0, 0.012));
    for (const s of [-1, 1]) TV.sofa.add(rbox(1.04, 0.16, 0.78, 0.08, '#9a9ea6', s * 0.54, 0.52, 0.05, 0.008)); for (const [x, c, r] of [[-0.85, '#e8c040', 0.3], [0.75, '#c8508a', -0.2]]) { const cu = rbox(0.4, 0.4, 0.14, 0.08, c, x, 0.78, -0.22, 0.008); cu.rotation.set(-0.3, 0, r); TV.sofa.add(cu); }
    TV.lamp = K.lamp(g, { kind: 'floor', x: -2.2, z: -1.6, color: '#ffc880', shade: '#f0e0c0', light: { intensity: 2.6, distance: 7 } });
    ad(g, rbox(1.8, 0.5, 0.5, 0.03, '#5a3e2a', 2.0, 0.25, -1.9, 0.008)); TV.tvD = dyn(400, 225); { const tvg = new THREE.Group(); tvg.position.set(2.0, 1.02, -1.95); tvg.rotation.y = -0.25; g.add(tvg); tvg.add(rbox(1.24, 0.74, 0.06, 0.02, '#111114', 0, 0, 0, 0.006)); tvg.add(plane(1.18, 0.68, glowMat('#ffffff', { map: TV.tvD.tex }), 0, 0, 0.035)); tvg.add(box(0.3, 0.06, 0.2, '#111114', 0, -0.4, 0, 0.003)); }
    TV.tvL = K.screenLight(g, [1.9, 1.1, -1.3], { color: '#a070ff', intensity: 1.6, distance: 5, flicker: 0.2, hz: 5 });
    for (const [x, z, c, k] of [[0.9, 0.2, '#c8322a', 0], [1.2, 0.5, '#2a5ab0', 1], [0.6, 0.7, '#e8c040', 0], [-0.2, 0.9, '#2aa84a', 1]]) { const b = k ? rbox(0.28, 0.12, 0.16, 0.04, c, x, 0.06, z, 0.005) : rbox(0.12, 0.12, 0.12, 0.02, c, x, 0.06, z, 0.005); b.rotation.y = hash(x * 10, 2) * 3; g.add(b); }
    TV.fan = new THREE.Group(); TV.fan.position.set(0.4, 3.0, -0.4); g.add(TV.fan); TV.fan.add(cylM(0.1, 0.12, 0.14, '#e8e4dc', 0, 0, 0, 0.004, 14)); for (let i = 0; i < 4; i++) { const bl = rbox(0.9, 0.02, 0.16, 0.01, '#a87a4a', 0.5, -0.06, 0, 0.003); const pv = new THREE.Group(); pv.rotation.y = i * PI / 2; pv.add(bl); TV.fan.add(pv); }
  }

  // ================================================================ 2. the patio of a house in Los Angeles (2023, at sunset): three teak armchairs with cream
  // cushions round a low table (a jug of lemonade, glasses with ice), fuchsia bougainvillea on a pergola, the pool, palms, a hummingbird
  // by its feeder, a sprinkler
  const PA = {};
  { const g = G.patio;
    ad(g, flat(40, 40, toonMat('#ffffff', { map: rtex(128, 128, tileDraw('#c87a5a', '#a86a4a', 4), 20, 20) }), 0, 0.001, 0));
    ad(g, flat(30, 12, '#6a9a4a', 0, 0.003, -12)); K.sky(g, { top: '#4a5aa8', mid: '#e8a878', hor: '#ffd49a' });
    // the pool
    ad(g, box(8.4, 0.12, 4.4, '#e8dcc8', 1.0, 0.06, -7.6, 0.008)); PA.pool = ad(g, flat(8.0, 4.0, glowMat('#ffffff', { map: rtex(128, 64, (c, W, H) => { c.fillStyle = '#3ab0d8'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, i * 8 + 4 + 3 * Math.sin(x * 0.2 + i)); c.stroke(); } }, 2, 1) }), 1.0, 0.125, -7.6));
    // palms, hills, the house wall with its glowing glass door
    const palmT = (h = 7, seed = 1) => { const p = new THREE.Group(), n = 8, lean = 0.9 * (hash(seed, 2) - 0.3);
      for (let i = 0; i < n; i++) { const u = i / n; p.add(cylM(0.2 - 0.06 * u, 0.22 - 0.06 * u, h / n + 0.05, '#8a6a44', lean * Math.sin(u * 1.6), (i + 0.5) * h / n, 0, 0.008, 10)); }
      const top = V(lean * Math.sin(1.6), h, 0), fm = toonMat(hash(seed, 5) > 0.5 ? '#3a7a3a' : '#2e6a34', { side: THREE.DoubleSide }); const crown = new THREE.Group(); crown.position.copy(top); p.add(crown);
      for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2 + hash(seed, k), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(1.6, 0.45, 3.2, -0.2); sh.quadraticCurveTo(1.6, -0.1, 0, 0);
        const f = outline(mesh(new THREE.ShapeGeometry(sh, 8), fm), 0.02); const piv = new THREE.Group(); piv.rotation.set(0, a, -0.35 - 0.3 * hash(seed, k + 9)); piv.add(f); f.rotation.x = PI / 2 * 0.2; crown.add(piv); }
      p.userData.crown = crown; return p; };
    PA.palms = []; for (const [x, z, h, s] of [[-4, -11, 8, 1], [5.5, -12, 9.5, 2], [9, -9, 7, 3], [-8, -14, 10, 4]]) { const p = ad(g, palmT(h, s)); p.position.set(x, 0, z); PA.palms.push(p); }
    for (let i = 0; i < 5; i++) { const hl = ball(6 + 3 * hash(i, 1), '#b89a7a', -20 + i * 10, -2, -40, 0); hl.scale.set(1.6, 0.7, 1); g.add(hl); }
    ad(g, box(0.3, 3.4, 12, '#f0e4d0', -4.2, 1.7, -1, 0.01)); ad(g, plane(2.4, 2.6, glowMat('#ffd8a0'), -4.04, 1.4, 0.5)).rotation.y = PI / 2; ad(g, box(0.12, 2.7, 0.08, '#3a3a40', -4.0, 1.4, 0.5, 0));
    // the pergola: posts, beams, the bougainvillea (instanced fuchsia clusters, some swaying)
    const wd = toonMat('#8a6a4a'); for (const [x, z] of [[-2.4, 1.2], [2.4, 1.2], [-2.4, -2.6], [2.4, -2.6]]) ad(g, box(0.18, 2.9, 0.18, wd, x, 1.45, z, 0.008));
    for (const z of [1.2, -2.6]) ad(g, box(5.2, 0.2, 0.16, wd, 0, 2.95, z, 0.008)); for (let i = 0; i < 9; i++) ad(g, box(0.1, 0.14, 4.2, wd, -2.4 + i * 0.6, 3.1, -0.7, 0.006));
    PA.flowers = []; const fl = toonMat('#e8287a'), fl2 = toonMat('#c81e6a'), lf = toonMat('#3a7a3a');
    for (let i = 0; i < 26; i++) { const cl = new THREE.Group(); const x = -2.6 + 5.2 * hash(i, 1), z = (i % 3 === 0 ? 1.2 : i % 3 === 1 ? -2.6 : -0.7 + 3 * (hash(i, 2) - 0.5)), y = 3.15 - (i % 4 === 0 ? 0.6 * hash(i, 3) : 0); cl.position.set(x, y, z); g.add(cl);
      for (let k = 0; k < 6; k++) { const b = outline(mesh(new THREE.IcosahedronGeometry(0.12 + 0.06 * hash(i * 7 + k, 4), 0), k % 3 === 2 ? lf : k % 2 ? fl : fl2), 0.008); b.position.set((hash(i, k + 5) - 0.5) * 0.5, -(hash(i, k + 6)) * 0.35, (hash(i, k + 7) - 0.5) * 0.5); cl.add(b); } PA.flowers.push(cl); }
    // the table, the jug, the three armchairs (teak, cream cushions)
    ad(g, rbox(1.3, 0.08, 0.8, 0.02, '#a8784a', 0, 0.42, 0, 0.008)); for (const [x, z] of [[-0.55, -0.32], [0.55, -0.32], [-0.55, 0.32], [0.55, 0.32]]) ad(g, box(0.06, 0.4, 0.06, '#8a5a34', x, 0.2, z, 0.003));
    PA.jug = new THREE.Group(); PA.jug.position.set(0.15, 0.46, -0.1); g.add(PA.jug); PA.jug.add(cylM(0.09, 0.075, 0.26, new THREE.MeshToonMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.45 }), 0, 0.13, 0, 0.004, 16)); PA.jug.add(cylM(0.08, 0.07, 0.18, '#f4e890', 0, 0.1, 0, 0, 16)); PA.jug.add(cylM(0.03, 0.03, 0.008, '#e8e040', 0.02, 0.2, 0.02, 0.002, 12));
    ad(g, plane(0.3, 0.3, toonMat('#f4f0e4', { side: THREE.DoubleSide }), -0.25, 0.465, 0.12)).rotation.x = -PI / 2;
    const armchair = (x, z, yaw) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = yaw; g.add(c); const tk = toonMat('#9a6a3e');
      c.add(rbox(0.78, 0.1, 0.72, 0.02, tk, 0, 0.34, 0, 0.006)); c.add(rbox(0.72, 0.12, 0.66, 0.05, '#efe6d2', 0, 0.45, 0.02, 0.006)); const bk = rbox(0.74, 0.56, 0.1, 0.04, '#efe6d2', 0, 0.75, -0.32, 0.006); bk.rotation.x = -0.18; c.add(bk);
      for (const s of [-1, 1]) { c.add(rbox(0.08, 0.06, 0.72, 0.02, tk, s * 0.4, 0.62, 0, 0.004)); c.add(box(0.06, 0.62, 0.06, tk, s * 0.4, 0.31, 0.3, 0.003)); c.add(box(0.06, 0.95, 0.06, tk, s * 0.4, 0.47, -0.33, 0.003)); } return c; };
    PA.seats = { you: [-1.0, -0.45], susan: [-0.8, 0.72], prod: [1.15, 0.05] }; armchair(-1.0, -0.45, yawTo(-1.0, -0.45, 0.3, 0.1)); armchair(-0.8, 0.72, yawTo(-0.8, 0.72, 0.3, -0.05)); armchair(1.15, 0.05, yawTo(1.15, 0.05, -0.6, 0.85));
    // the hummingbird feeder (hanging from the pergola) and the bird; the sprinkler on the lawn
    PA.feeder = new THREE.Group(); PA.feeder.position.set(2.1, 2.95, 0.6); g.add(PA.feeder); PA.feeder.add(cylM(0.004, 0.004, 0.5, '#2a2a2a', 0, -0.25, 0, 0, 4)); PA.feeder.add(cylM(0.06, 0.08, 0.16, new THREE.MeshToonMaterial({ color: '#ff6a8a', transparent: true, opacity: 0.8 }), 0, -0.58, 0, 0.004, 12)); PA.feeder.add(cylM(0.12, 0.12, 0.03, '#c8222a', 0, -0.68, 0, 0.004, 14));
    PA.bird = new THREE.Group(); g.add(PA.bird); { const b = ball(0.045, '#2a8a6a', 0, 0, 0, 0.004, 10); b.scale.set(1, 0.9, 1.6); PA.bird.add(b); PA.bird.add(ball(0.03, '#3aa07a', 0, 0.03, 0.06, 0.003, 8)); const bk = cylM(0.004, 0.002, 0.08, '#1a1a1a', 0, 0.03, 0.12, 0, 4); bk.rotation.x = PI / 2; PA.bird.add(bk); PA.bird.add(ball(0.018, '#c8223a', 0, 0.005, 0.05, 0, 6));
      PA.wings = [-1, 1].map((s) => { const w = mesh(new THREE.PlaneGeometry(0.1, 0.04), toonMat('#5a9a8a', { side: THREE.DoubleSide, transparent: true, opacity: 0.6 })); w.position.set(s * 0.05, 0.02, 0); PA.bird.add(w); return w; }); }
    PA.spr = V(3.6, 0.1, -3.4); ad(g, cylM(0.04, 0.05, 0.1, '#3a3a40', 3.6, 0.05, -3.4, 0.003, 8));
    K.dust(g, { center: [0, 1.6, -0.5], size: [6, 2.5, 4], n: 80, color: '#fff0c8', scale: 0.025, bright: 1.2 });
  }

  // ================================================================ 3. the study at night: a banker's lamp, piles of old comics (60s covers of our own, halftone:
  // on top, the villain of our design), a full bookcase, the window with the far city, a steaming mug, a wall clock
  const ST = {};
  { const g = G.study;
    ad(g, flat(10, 10, toonMat('#ffffff', { map: rtex(128, 128, woodDraw('#5a3a24', 'rgba(20,10,0,0.45)', 6), 4, 4) }), 0, 0.001, 0));
    ad(g, flat(2.8, 2.0, '#6a2a2a', 0, 0.004, -0.4)); const wm = toonMat('#3a2e3a'); ad(g, box(10, 3.2, 0.2, wm, 0, 1.6, -2.6, 0.01)); ad(g, box(0.2, 3.2, 10, wm, 2.8, 1.6, 0, 0.01)); ad(g, box(0.2, 3.2, 10, wm, -2.8, 1.6, 0, 0.01)); ad(g, box(10, 0.1, 10, '#2a222a', 0, 3.2, 0, 0));
    // the bookcase (back wall): shelves and spines
    ad(g, box(3.6, 2.7, 0.4, '#5a3a24', -0.6, 1.35, -2.35, 0.012)); for (let r = 0; r < 5; r++) { ad(g, box(3.5, 0.04, 0.38, '#4a2e1c', -0.6, 0.12 + r * 0.55, -2.33, 0.004)); let x = -2.3;
      while (x < 1.05) { const w = 0.05 + 0.06 * hash(x * 50 + r, 1), h = 0.32 + 0.14 * hash(x * 50 + r, 2); if (hash(x * 31 + r, 5) > 0.92) { x += 0.12; continue; } ad(g, box(w, h, 0.26, ['#7a2a2a', '#2a4a6a', '#c8a050', '#3a5a3a', '#5a3a6a', '#e8e0c8', '#2a2a30'][Math.floor(hash(x * 50 + r, 3) * 7)], x + w / 2, 0.14 + r * 0.55 + h / 2, -2.3, 0.002)); x += w + 0.005; } }
    // the window with the far city (night) and its frame
    ST.win = ad(g, plane(1.2, 1.5, glowMat('#ffffff', { map: tex(240, 300, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a1028'); gr.addColorStop(1, '#2a2040'); c.fillStyle = gr; c.fillRect(0, 0, W, H); for (let i = 0; i < 160; i++) { c.fillStyle = hash(i, 3) > 0.5 ? '#ffd890' : '#a8c8ff'; c.fillRect(hash(i, 1) * W, H * 0.55 + hash(i, 2) * H * 0.4, 2, 2); } c.fillStyle = '#111622'; for (let i = 0; i < 9; i++) c.fillRect(i * 28, H * (0.6 + 0.15 * hash(i, 7)), 24, H); }) }), 2.69, 1.7, -0.6)); ST.win.rotation.y = -PI / 2;
    ad(g, box(0.1, 1.6, 1.3, '#4a2e1c', 2.7, 1.7, -0.6, 0.006));
    // the desk, the lamp (green shade), comic piles, the mug, the clock
    ad(g, rbox(1.9, 0.08, 0.9, 0.02, toonMat('#ffffff', { map: rtex(128, 128, woodDraw('#6a4228', 'rgba(20,10,0,0.45)', 5), 2, 1) }), 0, 0.76, -0.75, 0.01)); for (const s of [-1, 1]) ad(g, rbox(0.42, 0.72, 0.8, 0.02, '#5a3820', s * 0.7, 0.36, -0.75, 0.008));
    ST.lamp = K.lamp(g, { kind: 'desk', x: -0.6, y: 0.8, z: -0.95, color: '#ffe0a0', shade: '#1e6a3a', light: { intensity: 3.2, distance: 5 } }); ST.lamp.group.rotation.y = 0.5;
    const covT = (k) => tex(128, 180, (c, W, H) => { c.fillStyle = ['#e8c040', '#3a9ad8', '#e85a3a', '#5ac8a8', '#c85ab0', '#f0a030'][k % 6]; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 160; i++) { c.beginPath(); c.arc((i % 16) * 8 + 4, Math.floor(i / 16) * 18 + 9, 2.5, 0, 7); c.fill(); }
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, 34); c.strokeStyle = '#111'; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H - 4); chLetter(c, ['¡ZAS!', 'ASTRO', 'TRUENO', 'MISTERIO', 'COMETA', 'VÉRTIGO'][k % 6], W / 2, 18, W * 0.86, 24, '#c8222a', 0.1);
      c.fillStyle = '#111'; c.beginPath(); c.arc(W / 2, H * 0.58, W * 0.22, 0, 7); c.fill(); });
    const COV = [0, 1, 2, 3, 4, 5].map(covT);
    const pile = (x, y, z, n, ry = 0, top) => { const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); for (let i = 0; i < n; i++) { const b = box(0.26, 0.012, 0.36, ['#f4ecd8', '#e8dcc0'][i % 2], (hash(i + x * 9, 1) - 0.5) * 0.03, 0.006 + i * 0.013, (hash(i + x * 9, 2) - 0.5) * 0.03, 0.002); b.rotation.y = (hash(i + x * 7, 3) - 0.5) * 0.25; p.add(b); }
      const tp = plane(0.25, 0.35, toonMat('#ffffff', { map: top || COV[Math.floor(hash(x * 10 + z, 4) * 6)] }), 0, 0.013 * n + 0.004, 0); tp.rotation.x = -PI / 2; p.add(tp); return p; };
    ST.piles = [pile(0.55, 0.8, -0.95, 9, 0.2), pile(0.75, 0.8, -0.55, 5, -0.3), pile(-0.15, 0.8, -1.05, 4, 0.1), pile(-1.6, 0, -0.4, 16, 0.4), pile(-1.3, 0, 0.1, 11, -0.2), pile(1.5, 0, -0.1, 14, 0.6), pile(1.3, 0, 0.5, 8, 0.1), pile(-1.0, 0, 0.9, 6, 0.3)];
    ST.cover = dyn(512, 720); ST.top = new THREE.Group(); ST.top.position.set(0.38, 0.802, -0.62); ST.top.rotation.y = 0.12; g.add(ST.top); ST.topM = plane(0.3, 0.42, toonMat('#ffffff', { map: ST.cover.tex, emissive: '#2a2a2a' }), 0, 0, 0); ST.topM.rotation.x = -PI / 2; ST.top.add(ST.topM); ST.topM.userData.keyProp = true;
    for (let i = 0; i < 6; i++) ST.top.add(box(0.3, 0.012, 0.42, '#f4ecd8', 0, -0.008 - i * 0.012, 0, 0.002));
    ST.mug = new THREE.Group(); ST.mug.position.set(0.72, 0.8, -1.0); g.add(ST.mug); ST.mug.add(cylM(0.05, 0.05, 0.11, '#c8322a', 0, 0.055, 0, 0.004, 16)); ST.mug.add(cylM(0.045, 0.045, 0.005, '#4a2a12', 0, 0.105, 0, 0, 14)); ST.mug.userData.steam = { size: 0.12, op: 0.5 };
    ST.clock = new THREE.Group(); ST.clock.position.set(1.6, 2.3, -2.48); g.add(ST.clock); ad(ST.clock, cylM(0.24, 0.24, 0.05, '#5a3a24', 0, 0, 0, 0.006, 24)).rotation.x = PI / 2; const cf = mesh(new THREE.CircleGeometry(0.21, 24), toonMat('#f4ecd8')); cf.position.z = 0.03; ST.clock.add(cf);
    ST.hands = [0.14, 0.19].map((l, i) => { const p = new THREE.Group(); p.position.z = 0.035 + i * 0.004; ST.clock.add(p); p.add(box(0.014, l, 0.006, '#111', 0, l / 2, 0, 0)); return p; });
    ST.chair = new THREE.Group(); ST.chair.position.set(0.05, 0, -0.05); g.add(ST.chair); ST.chair.add(rbox(0.62, 0.14, 0.58, 0.05, '#5a2a1a', 0, 0.46, 0, 0.008)); ST.chair.add(rbox(0.62, 0.7, 0.12, 0.06, '#5a2a1a', 0, 0.86, 0.3, 0.008)); ST.chair.add(cylM(0.03, 0.03, 0.38, '#2a2a2a', 0, 0.2, 0, 0.003, 8));
    K.dust(g, { center: [-0.2, 1.4, -0.8], size: [2.5, 1.6, 2], n: 70, color: '#fff0c8', scale: 0.02, bright: 1.3 });
  }

  // ================================================================ 4. the live-stream stage (26/3/2025): a black void; 27 black canvas director's chairs on a long
  // curved row, each under its own top light; the live camera with its red «EN DIRECTO» tally, the monitor with the live clock, techs
  // with headsets, pizza boxes, one asleep on a light case
  const LV = { chairs: [], spots: [] };
  { const g = G.live;
    ad(g, flat(80, 80, toonMat('#ffffff', { map: rtex(128, 128, concreteDraw('#0e0e12', 4), 30, 30) }), 0, 0.001, 0));
    const nameT = (s, i) => tex(256, 96, (c, W, H) => { c.fillStyle = '#121216'; c.fillRect(0, 0, W, H); if (s) chLetter(c, s, W / 2, H / 2 + 3, W * 0.86, H * 0.58, '#f4f0e4', 0); else { c.strokeStyle = 'rgba(244,240,228,0.75)'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(W * 0.18, H / 2); for (let x = W * 0.18; x < W * (0.62 + 0.2 * hash(i, 3)); x += 10) c.lineTo(x, H / 2 + 8 * Math.sin(x * 0.3 + i)); c.stroke(); } });
    const dchair = (s, i) => { const c = new THREE.Group(), fr = toonMat('#1a1a1e'), cv = toonMat('#141418', { side: THREE.DoubleSide });
      for (const sx of [-1, 1]) { c.add(tube(V(sx * 0.28, 0, -0.26), V(sx * 0.28, 0.7, 0.26), 0.022, fr, 0.003, 6)); c.add(tube(V(sx * 0.28, 0, 0.26), V(sx * 0.28, 0.7, -0.26), 0.022, fr, 0.003, 6)); c.add(tube(V(sx * 0.3, 0.7, -0.3), V(sx * 0.3, 1.25, -0.32), 0.022, fr, 0.003, 6)); c.add(box(0.06, 0.04, 0.56, fr, sx * 0.3, 0.72, 0, 0.003)); }
      c.add(box(0.58, 0.02, 0.52, cv, 0, 0.7, 0, 0.004)); const bk = plane(0.6, 0.24, toonMat('#ffffff', { map: nameT(s, i), side: THREE.DoubleSide }), 0, 1.12, -0.33); bk.rotation.y = PI; c.add(bk); c.userData.back = bk; return c; };
    LV.N = 27; for (let i = 0; i < LV.N; i++) { const a = -1.05 + 2.1 * i / (LV.N - 1), x = 10 * Math.sin(a), z = 3 - 10 * Math.cos(a) + 3; const c = dchair(i === LV.N - 1 ? 'DOWNEY JR.' : null, i); c.position.set(x, 0, z); c.rotation.y = yawTo(x, z, 0, 9); g.add(c); LV.chairs.push(c);
      const sp = K.shaft(g, { from: [x, 7.5, z], to: [x, 0.02, z], r0: 0.14, r1: 0.85, color: '#fff4e0', opacity: 0.07, pool: 0.45 }); LV.spots.push(sp); ad(g, cylM(0.16, 0.12, 0.3, '#1e1e24', x, 7.6, z, 0.004, 12)); }
    LV.last = LV.chairs[LV.N - 1]; LV.last.userData.back.userData.keyProp = true;
    // the name reads right from both sides (single-sided back + a front copy: no mirrored «RL YENWO» when the camera goes round)
    { const bk = LV.last.userData.back; bk.material.side = THREE.FrontSide; const fr = plane(0.6, 0.24, bk.material, 0, 1.12, -0.33); fr.userData.keyProp = true; LV.last.add(fr); }
    // the live camera on its tripod with the tally, the monitor with the clock, the light case, the techs' table with the pizzas
    LV.cam = new THREE.Group(); LV.cam.position.set(1.6, 0, 9.6); LV.cam.rotation.y = PI + 0.25; g.add(LV.cam);
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; LV.cam.add(tube(V(0, 1.2, 0), V(Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55), 0.024, '#2a2a30', 0.003, 6)); }
    LV.cam.add(rbox(0.34, 0.36, 0.7, 0.05, '#2a2c34', 0, 1.45, 0, 0.008)); const ln = cylM(0.11, 0.13, 0.42, '#121216', 0, 1.45, 0.52, 0.006, 16); ln.rotation.x = PI / 2; LV.cam.add(ln); LV.cam.add(rbox(0.4, 0.3, 0.06, 0.02, '#16161a', 0, 1.45, 0.76, 0.004));
    LV.tally = ad(LV.cam, rbox(0.3, 0.1, 0.03, 0.01, glowMat('#ff2a2a'), 0, 1.7, -0.36, 0.004)); LV.tallyS = plane(0.5, 0.12, signMat(tex(256, 64, (c, W, H) => { c.fillStyle = '#c8121a'; c.fillRect(0, 0, W, H); chLetter(c, '● EN DIRECTO', W / 2, H / 2 + 2, W * 0.9, H * 0.62, '#ffffff', 0); })), 0, 1.86, -0.32); LV.tallyS.rotation.y = PI; LV.cam.add(LV.tallyS);
    LV.mon = dyn(400, 260); LV.monG = new THREE.Group(); LV.monG.position.set(-2.45, 1.25, 10.45); LV.monG.rotation.y = 0.05; g.add(LV.monG); LV.monG.add(rbox(0.82, 0.56, 0.08, 0.02, '#16161a', 0, 0, 0, 0.006)); LV.monG.add(plane(0.76, 0.5, glowMat('#ffffff', { map: LV.mon.tex }), 0, 0, 0.045)); LV.monG.add(cylM(0.03, 0.03, 1.0, '#2a2a30', 0, -0.75, 0, 0.003, 8));
    LV.monG.userData.keyProp = true;
    ad(g, rbox(1.4, 0.06, 0.7, 0.02, '#2a2a30', -2.6, 0.75, 9.6, 0.006)); for (const [x, z] of [[-3.2, 9.3], [-2.0, 9.3], [-3.2, 9.9], [-2.0, 9.9]]) ad(g, cylM(0.02, 0.02, 0.75, '#8a9098', x, 0.375, z, 0.002, 6));
    const pz = new THREE.Group(); pz.position.set(-2.9, 0.78, 9.5); g.add(pz); for (let i = 0; i < 2; i++) { pz.add(rbox(0.42, 0.06, 0.42, 0.01, '#e8dcc0', 0.3 * i, 0.03, 0, 0.005)); }
    LV.case = new THREE.Group(); LV.case.position.set(-3.6, 0, 7.6); LV.case.rotation.y = 0.4; g.add(LV.case); LV.case.add(rbox(1.2, 0.6, 0.6, 0.04, '#1c1c22', 0, 0.3, 0, 0.008)); for (const dx of [-0.57, 0.57]) LV.case.add(box(0.05, 0.6, 0.62, '#8a9098', dx, 0.3, 0, 0));
    for (let i = 0; i < 4; i++) { const pts = []; for (let k = 0; k <= 8; k++) pts.push(V(-3 + i * 1.6 + 0.5 * Math.sin(k + i), 0.02, 9.8 - k * 0.6)); ad(g, mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.02, 5), toonMat('#16161a'), { cast: false })); }
    K.dust(g, { center: [4, 3, 1], size: [10, 5, 8], n: 120, color: '#fff4e0', scale: 0.03, bright: 1.6 });
    LV.key = new THREE.PointLight('#fff0dc', 0, 10, 1.2); g.add(LV.key);
  }
  const liveClock = (t0, t1, t) => { const k = clamp01((t - t0) / (t1 - t0)), sec = Math.round(k * k * (5 * 3600 + 27 * 60)); const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s2 = sec % 60;
    LV.mon.draw(`${sec}`, (c, W, H) => { c.fillStyle = '#08080c'; c.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const x = W * (0.08 + i * 0.105); c.fillStyle = 'rgba(255,244,224,0.25)'; c.beginPath(); c.moveTo(x - 6, H * 0.05); c.lineTo(x + 6, H * 0.05); c.lineTo(x + 22, H * 0.55); c.lineTo(x - 22, H * 0.55); c.fill(); c.fillStyle = '#1e1e24'; c.fillRect(x - 12, H * 0.4, 24, 20); }
      c.fillStyle = '#c8121a'; c.fillRect(W * 0.04, H * 0.62, W * 0.3, H * 0.13); chLetter(c, '● EN DIRECTO', W * 0.19, H * 0.69, W * 0.28, H * 0.09, '#ffffff', 0);
      chLetter(c, `${h}:${String(m).padStart(2, '0')}:${String(s2).padStart(2, '0')}`, W * 0.62, H * 0.86, W * 0.6, H * 0.24, '#ffffff', 0.12); scan(c, W, H, 0.1, 3); }); };

  // ================================================================ 5. Pinewood (England, 2025): a huge hangar with the gate open to the English rain (puddles,
  // grey sky, golf carts, crew in raincoats); inside, a stone hall of our own design (obsidian columns, braziers with gas flames, a
  // staircase), 2025 LED panels, a camera crane, the catering table with a big teapot, folding chairs with code names on tape, the
  // script table with red «NOMBRE FALSO» stamps over crossed-out names
  const PW = { flames: [], rain: [] };
  { const g = G.pine;
    ad(g, flat(70, 70, toonMat('#ffffff', { map: rtex(128, 128, concreteDraw('#5a5a5e', 6), 24, 24) }), 0, 0.001, 0));
    const corr = toonMat('#ffffff', { map: rtex(64, 64, stripeDraw('#6e727a', '#5e626a', 8), 10, 1) });
    ad(g, box(30, 12, 0.3, corr, 0, 6, -14, 0)); for (const x of [-15, 15]) ad(g, box(0.3, 12, 24, corr, x, 6, -2, 0));
    // the front wall with the big open gate (x -5..5, h 8) and the rails
    for (const s of [-1, 1]) ad(g, box(10, 12, 0.3, corr, s * 10, 6, 10, 0)); ad(g, box(10, 4, 0.3, corr, 0, 10, 10, 0)); ad(g, box(10.4, 0.3, 0.4, '#e8c020', 0, 8.0, 10, 0.006));
    for (const s of [-1, 1]) { const d = box(5, 8, 0.25, toonMat('#ffffff', { map: rtex(64, 64, stripeDraw('#7a7e86', '#6a6e76', 8), 4, 1) }), s * 7.6, 4, 10.35, 0.008); g.add(d); }
    ad(g, box(30, 0.3, 24, '#3a3c42', 0, 12.1, -2, 0)); for (let i = 0; i < 8; i++) { ad(g, box(0.25, 0.6, 24, '#4a4c52', -13 + i * 3.7, 11.6, -2, 0.004)); }
    // the outside: wet tarmac, puddles, the grey sky, a golf cart with a canopy, hedges, far sheds
    ad(g, flat(60, 30, toonMat('#3a3e44'), 0, 0.002, 25)); PW.puddles = [];
    for (let i = 0; i < 9; i++) { const pd = flat(1.2 + 1.6 * hash(i, 1), 0.6 + 0.8 * hash(i, 2), toonMat('#8a9aae', { emissive: '#2a3240' }), -8 + 16 * hash(i, 3), 0.004, 11.5 + 8 * hash(i, 4)); g.add(pd); PW.puddles.push(pd); }
    K.sky(g, { top: '#5a626e', mid: '#8a929e', hor: '#b4bac2' });
    for (let i = 0; i < 4; i++) ad(g, box(8, 5 + 2 * hash(i, 1), 6, '#5a6068', -18 + i * 12, 2.6, 34 + 4 * hash(i, 2), 0.012));
    PW.cart = new THREE.Group(); PW.cart.position.set(4.6, 0, 15.5); PW.cart.rotation.y = 1.2; g.add(PW.cart);
    { const c = PW.cart; c.add(rbox(1.2, 0.5, 2.2, 0.1, '#f4f0e4', 0, 0.55, 0, 0.01)); c.add(rbox(1.1, 0.4, 0.6, 0.08, '#2a2a30', 0, 0.9, -0.2, 0.008)); c.add(rbox(1.3, 0.06, 1.8, 0.03, '#2a6a3a', 0, 1.9, -0.1, 0.008));
      for (const [x, z] of [[-0.55, -0.8], [0.55, -0.8], [-0.55, 0.6], [0.55, 0.6]]) { c.add(cylM(0.02, 0.02, 1.0, '#8a9098', x * 0.95, 1.4, z, 0.002, 6)); const w = cylM(0.22, 0.22, 0.14, '#1a1a1e', x * 1.05, 0.22, z * 1.1, 0.006, 16); w.rotation.z = PI / 2; c.add(w); } }
    for (let i = 0; i < 5; i++) ad(g, rbox(3, 1.1, 1.0, 0.3, '#2e4e2e', -14 + i * 3.1, 0.55, 19, 0.01));
    // the stone hall set of our design: obsidian columns, a staircase, a back wall with a magenta-glowing rose
    const obsM = toonMat('#1e1626', { emissive: '#160a1e' });
    for (const [x, z] of [[-6, -4], [-6, -8], [6, -4], [6, -8], [-3, -10.5], [3, -10.5]]) { const col = outline(mesh(new THREE.CylinderGeometry(0.55, 0.7, 9, 6), obsM), 0.012); col.position.set(x, 4.5, z); g.add(col); g.add(box(1.7, 0.4, 1.7, '#2a2232', x, 0.2, z, 0.008)); }
    for (let i = 0; i < 6; i++) ad(g, box(6 - i * 0.4, 0.25, 0.7, '#2a2232', 0, 0.125 + i * 0.25, -6.5 - i * 0.7, 0.006));
    ad(g, box(14, 8, 0.4, '#18121e', 0, 4, -11.8, 0.01)); const rose = ad(g, mesh(new THREE.RingGeometry(0.9, 1.6, 12), glowMat('#b02a9a'), { cast: false })); rose.position.set(0, 5.6, -11.55); PW.rose = rose;
    for (let i = 0; i < 12; i++) { const sp = box(0.12, 0.8, 0.05, '#2a1a2a', 0, 0, 0, 0.004); sp.position.set(Math.cos(i / 12 * PI * 2) * 1.25, 5.6 + Math.sin(i / 12 * PI * 2) * 1.25, -11.5); sp.rotation.z = i / 12 * PI * 2 + PI / 2; g.add(sp); }
    // the braziers (gas flames)
    for (const [x, z] of [[-3.4, -4.6], [3.4, -4.6], [-4.6, -9], [4.6, -9]]) { const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; b.add(tube(V(Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4), V(0, 1.1, 0), 0.04, '#2a2a30', 0.003, 6)); }
      b.add(cylM(0.5, 0.3, 0.3, '#3a3036', 0, 1.2, 0, 0.008, 14)); PW.flames.push(V(x, 1.45, z)); const L = new THREE.PointLight('#ff8a3a', 1.6, 7, 1.3); L.position.set(0, 1.8, 0); b.add(L); b.userData.L = L; }
    // LED panels on stands, the camera crane
    PW.panels = []; for (const [x, z, ry] of [[-8, 0, 0.7], [8.5, -1.5, -0.8], [-2.5, 4.5, 0.2]]) { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p); p.add(cylM(0.04, 0.04, 2.4, '#2a2a30', 0, 1.2, 0, 0.003, 6)); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; p.add(tube(V(0, 0.4, 0), V(Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5), 0.02, '#2a2a30', 0.002, 6)); }
      p.add(rbox(1.2, 0.8, 0.08, 0.02, '#1e1e24', 0, 2.6, 0, 0.006)); p.add(plane(1.1, 0.7, glowMat('#f4f0ff'), 0, 2.6, 0.045)); PW.panels.push(p); }
    PW.crane = new THREE.Group(); PW.crane.position.set(3.6, 0, 1.2); g.add(PW.crane); PW.crane.add(rbox(1.2, 0.3, 1.6, 0.05, '#2a2a30', 0, 0.3, 0, 0.008)); PW.crane.add(cylM(0.12, 0.14, 2.2, '#3a3a40', 0, 1.4, 0, 0.006, 10));
    PW.arm = new THREE.Group(); PW.arm.position.y = 2.5; PW.crane.add(PW.arm); PW.arm.add(box(6, 0.18, 0.22, '#3a3a40', 1.2, 0, 0, 0.006)); PW.arm.add(rbox(0.5, 0.4, 0.6, 0.05, '#1e1e24', 4.2, -0.3, 0, 0.006)); PW.arm.add(box(0.6, 0.6, 0.6, '#6a6a70', -1.9, 0, 0, 0.006));
    // the catering table: a big teapot, cups, a cake stand, biscuits (the heroes chat round it)
    PW.cat = new THREE.Group(); PW.cat.position.set(6.4, 0, 2.2); g.add(PW.cat); PW.cat.add(rbox(2.2, 0.06, 0.8, 0.02, '#f4f0e8', 0, 0.78, 0, 0.006)); PW.cat.add(box(2.24, 0.5, 0.84, '#e8e4dc', 0, 0.52, 0, 0.006));
    for (const s of [-1, 1]) PW.cat.add(box(0.05, 0.78, 0.05, '#8a9098', s * 1.0, 0.39, 0.35, 0.002));
    PW.pot = new THREE.Group(); PW.pot.position.set(-0.5, 0.81, -0.05); PW.cat.add(PW.pot); { const b = outline(mesh(new THREE.SphereGeometry(0.2, 18, 14), toonMat('#c8d8e8')), 0.008); b.scale.set(1, 0.85, 1); b.position.y = 0.17; PW.pot.add(b); PW.pot.add(cylM(0.09, 0.12, 0.08, '#c8d8e8', 0, 0.34, 0, 0.005, 14)); PW.pot.add(ball(0.035, '#2a3a5a', 0, 0.4, 0, 0.003, 10));
      PW.pot.add(tube(V(0.17, 0.12, 0), V(0.32, 0.3, 0), 0.03, '#c8d8e8', 0.004, 8)); const hd = mesh(new THREE.TorusGeometry(0.11, 0.02, 6, 14, PI * 1.2), toonMat('#2a3a5a')); hd.position.set(-0.2, 0.2, 0); hd.rotation.z = PI / 2; PW.pot.add(hd); }
    for (let i = 0; i < 6; i++) { const cu = new THREE.Group(); cu.position.set(-0.05 + i * 0.16, 0.81, 0.18 - (i % 2) * 0.28); PW.cat.add(cu); cu.add(cylM(0.04, 0.03, 0.07, i % 3 ? '#f4f0e8' : '#c8322a', 0, 0.035, 0, 0.003, 12)); }
    PW.cat.add(cylM(0.18, 0.18, 0.01, '#f4f0e8', 0.75, 0.84, -0.1, 0.003, 18)); for (let i = 0; i < 6; i++) PW.cat.add(cylM(0.04, 0.04, 0.012, '#c8964a', 0.7 + 0.08 * Math.cos(i), 0.85, -0.1 + 0.08 * Math.sin(i), 0.002, 10));
    // the folding chairs with code names on tape (the villain's on the left, alone; three more by the catering)
    const fchair = (x, z, yaw, code) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = yaw; g.add(c); const fm = toonMat('#2a2a30');
      for (const sx of [-1, 1]) { c.add(tube(V(sx * 0.22, 0, 0.22), V(sx * 0.22, 0.95, -0.22), 0.018, fm, 0.003, 6)); c.add(tube(V(sx * 0.22, 0, -0.22), V(sx * 0.22, 0.46, 0.2), 0.018, fm, 0.003, 6)); }
      c.add(rbox(0.46, 0.04, 0.42, 0.01, '#4a4a52', 0, 0.46, 0, 0.004)); const bk = rbox(0.46, 0.22, 0.03, 0.01, '#4a4a52', 0, 0.84, -0.18, 0.004); bk.rotation.x = -0.2; c.add(bk);
      if (code) { const tp = plane(0.36, 0.07, toonMat('#ffffff', { map: tex(256, 50, (cc, W, H) => { cc.fillStyle = '#ece6d6'; cc.fillRect(0, 0, W, H); letter(cc, code, W / 2, H / 2 + 2, 30, '#222', 'Marker Felt, Comic Sans MS, cursive', 700); }) }), 0, 0.86, -0.16); tp.rotation.x = -0.2; c.add(tp); } return c; };
    PW.vChair = fchair(-2.6, 2.2, 1.48, '«PIEDRA»'); fchair(4.6, 4.2, -2.2, '«HALCÓN»'); fchair(8.2, 3.6, 2.6, '«LUNA»'); fchair(-2.2, 6.2, 0.3, null);
    PW.side = new THREE.Group(); PW.side.position.set(-4.7, 0, 1.6); g.add(PW.side); PW.side.add(cylM(0.2, 0.2, 0.62, '#3a3a40', 0, 0.31, 0, 0.006, 14)); PW.side.add(cylM(0.24, 0.24, 0.03, '#2a2a30', 0, 0.63, 0, 0.004, 16));
    // the script table near the gate: a pile of scripts, the open top page (dyn: names crossed out, the stamp), a desk lamp, a walkie
    PW.tab = new THREE.Group(); PW.tab.position.set(-1.6, 0, 6.6); PW.tab.rotation.y = 0.1; g.add(PW.tab); PW.tab.add(rbox(1.6, 0.05, 0.8, 0.015, '#d8d4cc', 0, 0.76, 0, 0.006)); for (const [x, z] of [[-0.75, -0.35], [0.75, -0.35], [-0.75, 0.35], [0.75, 0.35]]) PW.tab.add(cylM(0.02, 0.02, 0.76, '#8a9098', x, 0.38, z, 0.002, 6));
    for (let i = 0; i < 4; i++) { const sc = box(0.3, 0.04, 0.4, ['#f4f2ea', '#e8e4f4', '#f4e8e8', '#e8f0e4'][i], -0.5 + 0.03 * i, 0.8 + i * 0.04, 0.05 - 0.02 * i, 0.003); sc.rotation.y = 0.1 * i; PW.tab.add(sc); }
    PW.page = dyn(360, 480); PW.pageM = plane(0.34, 0.45, toonMat('#ffffff', { map: PW.page.tex, emissive: '#3a3a3a' }), 0.2, 0.792, 0.02); PW.pageM.rotation.x = -PI / 2; PW.tab.add(PW.pageM); PW.pageM.userData.keyProp = true;
    PW.tab.add(rbox(0.07, 0.18, 0.04, 0.01, '#1a1a1e', 0.65, 0.87, -0.2, 0.004)); PW.tab.add(cylM(0.006, 0.006, 0.12, '#1a1a1e', 0.67, 1.0, -0.2, 0, 4));
    const tl = K.lamp(PW.tab, { kind: 'desk', x: -0.68, y: 0.78, z: -0.28, color: '#fff0d0', shade: '#3a3a40', light: { intensity: 1.0, distance: 3 } }); tl.group.rotation.y = 1.2;
    // rain: in front of the gate and on the far side (sprites, drawn per frame), ripples on the puddles
    K.haze(g, { center: [0, 2, 16], size: [20, 5, 10], color: '#a8b0bc', opacity: 0.12, layers: 5, seed: 3 });
    K.dust(g, { center: [0, 3, -2], size: [16, 6, 12], n: 120, color: '#f4f0ff', scale: 0.035, bright: 1.0 });
    PW.pool = K.shaft(g, { from: [1.4, 11.6, 2.5], to: [1.4, 0.02, 2.5], r0: 0.35, r1: 1.5, color: '#eef2ff', opacity: 0.09, pool: 0.55 });
    PW.light = new THREE.PointLight('#e8e4f4', 0, 16, 1.2); PW.light.position.set(0, 9, 0); g.add(PW.light);
  }
  const pageDraw = (stamp) => PW.page.draw(`p${q20(stamp)}`, (c, W, H) => { c.fillStyle = '#f6f4ec'; c.fillRect(0, 0, W, H); c.fillStyle = '#9a9aa4'; for (let i = 0; i < 16; i++) c.fillRect(W * 0.12, H * (0.26 + i * 0.042), W * (0.5 + 0.26 * hash(i, 4)), 5);
    letter(c, 'GUION · ESCENA 47', W / 2, H * 0.08, 30, '#222', 'Courier New, monospace', 700); const names = ['VÍCTOR', 'EL CONDE', 'EL HERRERO', 'SR. FUEGO'];
    names.forEach((n, i) => { const y = H * (0.16 + i * 0.045); letter(c, n, W * 0.3, y, 24, '#222', 'Courier New, monospace', 700); c.strokeStyle = '#111'; c.lineWidth = 6; c.beginPath(); c.moveTo(W * 0.1, y); c.lineTo(W * 0.5, y + 2); c.stroke(); });
    if (stamp > 0) { c.save(); c.translate(W * 0.56, H * 0.6); c.rotate(-0.22); c.globalAlpha = Math.min(1, stamp * 1.5); const sw = W * 0.86, sh = H * 0.17; c.strokeStyle = '#d0141e'; c.lineWidth = 10; c.strokeRect(-sw / 2, -sh / 2, sw, sh); c.lineWidth = 3; c.strokeRect(-sw / 2 + 10, -sh / 2 + 10, sw - 20, sh - 20);
      fitLetter(c, 'NOMBRE FALSO', 0, 4, sw - 40, sh * 0.62, '#d0141e', CH); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(0,0,0,${0.3 + 0.4 * hash(i, 7)})`; c.beginPath(); c.arc((hash(i, 1) - 0.5) * sw, (hash(i, 2) - 0.5) * sh, 3 + 4 * hash(i, 3), 0, 7); c.fill(); } c.restore(); } });
  pageDraw(0);

  // ================================================================ 6. the multiplex lobby (USA, 18/12/2026): a patterned carpet, the popcorn counter with the menu
  // screens above it, the winter crowd, Christmas garlands, a poster of the villain (ours, no title), neon strips
  const LB = {};
  { const g = G.lobby;
    ad(g, flat(40, 40, toonMat('#ffffff', { map: rtex(128, 128, (c, W, H) => { c.fillStyle = '#3a1a4a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { c.fillStyle = ['#e8c040', '#2ac8c8', '#e8508a', '#5a8aff'][i % 4]; const x = hash(i, 1) * W, y = hash(i, 2) * H; c.beginPath(); if (i % 3 === 0) c.arc(x, y, 6, 0, 7); else { c.moveTo(x, y - 8); c.lineTo(x + 8, y + 6); c.lineTo(x - 8, y + 6); } c.fill(); }
      c.strokeStyle = '#e8c040'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, 20 + i * 44 + 8 * Math.sin(x * 0.1)); c.stroke(); } }, 14, 14) }), 0, 0.001, 2));
    ad(g, box(24, 7, 0.3, '#2a1a3a', 0, 3.5, -5.2, 0)); for (const x of [-12, 12]) ad(g, box(0.3, 7, 20, '#2a1a3a', x, 3.5, 4, 0)); ad(g, box(24, 0.2, 20, '#1e1428', 0, 7, 4, 0));
    // the counter (red front, glass case with popcorn), the popcorn machine, the menu screens (dyn)
    ad(g, rbox(9, 1.05, 0.9, 0.04, '#c8222a', 0, 0.525, -3.2, 0.012)); ad(g, rbox(9.2, 0.07, 1.0, 0.02, '#f4f0e8', 0, 1.08, -3.2, 0.006)); ad(g, box(9, 0.06, 0.06, glowMat('#ffd84a'), 0, 0.95, -2.74, 0));
    LB.pm = new THREE.Group(); LB.pm.position.set(-3.0, 1.1, -3.3); g.add(LB.pm); LB.pm.add(rbox(0.9, 1.1, 0.7, 0.04, '#c8222a', 0, 0.55, 0, 0.008)); LB.pm.add(plane(0.78, 0.7, toonMat('#fff4c8', { emissive: '#8a6a20', transparent: true, opacity: 0.9 }), 0, 0.5, 0.36));
    for (let i = 0; i < 30; i++) LB.pm.add(ball(0.035, '#fff4c8', (hash(i, 1) - 0.5) * 0.7, 0.18 + 0.25 * hash(i, 2), 0.2 + 0.1 * hash(i, 3), 0.002, 6));
    ad(g, box(10, 0.12, 0.2, '#16101e', 0, 5.05, -4.6, 0)); LB.menu = []; for (let i = 0; i < 5; i++) { const d = dyn(320, 200); const x = -3.6 + i * 1.8; ad(g, rbox(1.72, 1.12, 0.1, 0.02, '#0a0a0e', x, 4.3, -4.85, 0.006)); const m = ad(g, plane(1.62, 1.02, glowMat('#ffffff', { map: d.tex }), x, 4.3, -4.79)); m.userData.keyProp = true; LB.menu.push({ d, m, x }); }
    LB.ml = new THREE.PointLight('#ffd890', 0, 9, 1.3); LB.ml.position.set(0, 4, -3.4); g.add(LB.ml);
    // garlands with bulbs (the shape of a sagging chain), neon strips, the villain poster, a stand-up of the hero helmet
    LB.bulbs = []; for (const [x0, x1, y, z] of [[-11, 11, 6.4, -5.0], [-11, -3, 6.3, 6], [3, 11, 6.3, 6]]) { const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(V(lerp(x0, x1, u), y - 0.5 * Math.sin(u * PI * 3) ** 2, z)); } g.add(curveTube(pts, 0.05, '#2a6a3a', 0.004));
      pts.forEach((p, i) => { if (i % 2) return; const b = ball(0.07, glowMat(['#ff4a4a', '#ffd84a', '#4ae86a', '#4ab0ff'][i % 4]), p.x, p.y - 0.08, p.z, 0, 8); g.add(b); LB.bulbs.push(b); }); }
    for (const x of [-11.8, 11.8]) { const st = ad(g, box(0.06, 0.06, 18, glowMat(x < 0 ? '#ff4ab8' : '#2ae8d8'), x * 0.99, 6.6, 4, 0)); }
    ad(g, rbox(2.2, 3.2, 0.06, 0.02, '#111', -11.75, 3.2, 1.0, 0.006)).rotation.y = PI / 2; LB.poster = ad(g, plane(2.0, 3.0, toonMat('#ffffff', { map: tex(256, 384, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a0a2a'); gr.addColorStop(1, '#0a0410'); c.fillStyle = gr; c.fillRect(0, 0, W, H); villainArt(c, W / 2, H * 0.3, W * 0.16, { style: 'poster', glow: 1 }); c.fillStyle = 'rgba(255,42,216,0.25)'; c.fillRect(0, H * 0.9, W, H * 0.1); }), emissive: '#1a0a1a' }), -11.7, 3.2, 1.0)); LB.poster.rotation.y = PI / 2;
    // the back wall over the counter: three lit villain posters in black frames with a neon strip (the money shot's middle band)
    for (const x of [-2.4, 0, 2.4]) { ad(g, rbox(1.36, 1.96, 0.06, 0.02, '#0a0a0e', x, 2.6, -5.02, 0.006)); ad(g, plane(1.24, 1.84, LB.poster.material, x, 2.6, -4.98)); }
    ad(g, box(7.6, 0.05, 0.05, glowMat('#ff4ab8'), 0, 3.62, -5.0, 0)); ad(g, box(7.6, 0.05, 0.05, glowMat('#2ae8d8'), 0, 1.5, -5.0, 0));
    // the queue ropes, the far crowd (instanced, winter), a ticket kiosk
    for (let i = 0; i < 6; i++) { ad(g, cylM(0.04, 0.05, 1.0, '#c8a040', -5 + i * 2, 0.5, 1.6, 0.003, 8)); if (i < 5) ad(g, mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(-5 + i * 2, 0.9, 1.6), V(-4 + i * 2, 0.6, 1.6), V(-3 + i * 2, 0.9, 1.6)), 10, 0.03, 6), toonMat('#a81a2a'))); }
    LB.crowd = crowdField(g, { rows: 6, perRow: 22, x0: -10, dx: 0.95, z0: 3.4, dz: 1.1, armP: 0.4, phoneP: 0.3, palette: WINTER, skip: (x, z) => z < 6.5 && Math.abs(x - 0.5) < 3.0 });
    LB.fill = new THREE.PointLight('#ffd8b0', 0, 14, 1.1); LB.fill.position.set(0, 5, 3); g.add(LB.fill);
  }
  const menuDraw = (t, mode, k = 0) => { LB.menu.forEach((M, i) => { const kk = mode === 'rec' ? clamp01(k * 1.3 - i * 0.07) : 0, fig = Math.round(kk * kk * 180);
    M.d.draw(`${mode}|${mode === 'rec' ? fig : ''}|${i}`, (c, W, H) => { if (mode === 'off') { c.fillStyle = '#050508'; c.fillRect(0, 0, W, H); return; }
      if (mode === 'menu') { c.fillStyle = ['#c8222a', '#1a3a7a', '#e8a020', '#1a6a4a', '#6a1a6a'][i]; c.fillRect(0, 0, W, H); const items = [['PALOMITAS', 'GRANDE'], ['REFRESCO', 'XL'], ['NACHOS', 'QUESO'], ['COMBO', 'DÚO'], ['HELADO', 'DOBLE']][i]; fitLetter(c, items[0], W / 2, H * 0.32, W * 0.86, H * 0.24, '#ffffff', CH); fitLetter(c, items[1], W / 2, H * 0.62, W * 0.7, H * 0.18, '#ffe48a', CH); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(W * 0.82, H * 0.82, H * 0.1, 0, 7); c.fill(); scan(c, W, H, 0.08, 3); return; }
      const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a0a3a'); gr.addColorStop(1, '#120412'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,42,216,0.25)'; for (let r = 0; r < 8; r++) { c.beginPath(); c.moveTo(W / 2, H * 0.55); c.arc(W / 2, H * 0.55, W, r * 0.8, r * 0.8 + 0.3); c.fill(); }
      chLetter(c, 'RÉCORD', W / 2, H * 0.32, W * 0.86, H * 0.3, '#ffe04a', 0.12); chLetter(c, `${fig} M $`, W / 2, H * 0.7, W * 0.8, H * 0.28, '#ffffff', 0.12); scan(c, W, H, 0.08, 3); }); }); };
  menuDraw(0, 'menu');

  // ================================================================ 7. a great avenue in Madrid (17/12/2026, a winter morning): a 1930s cinema facade with a bulb
  // marquee and loose letters (no real title), the queue round the block in coats, hats and scarves, Christmas lights over the street,
  // the chestnut stand steaming, a red city bus passing, pigeons
  const MD = { bulbs: [], pigeons: [] };
  { const g = G.madrid;
    ad(g, flat(80, 40, toonMat('#ffffff', { map: rtex(128, 128, tileDraw('#a8a49c', '#8a867e', 6), 30, 15) }), 0, 0.001, -2)); ad(g, flat(80, 12, '#3e4046', 0, 0.002, 9)); for (let i = 0; i < 16; i++) ad(g, flat(2.2, 0.18, '#e8e4dc', -36 + i * 5, 0.004, 9));
    ad(g, box(80, 0.18, 0.3, '#c8c4bc', 0, 0.09, 3.0, 0.004));
    // the facade: stone, tall windows, the cinema in the middle with its marquee and vertical sign
    const stone = toonMat('#ffffff', { map: rtex(128, 128, (c, W, H) => { c.fillStyle = '#d8c8a8'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(90,70,40,0.25)'; c.lineWidth = 2; for (let y = 0; y < H; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }, 8, 6) });
    ad(g, box(60, 22, 1.2, stone, 0, 11, -4, 0.01)); for (let fl = 0; fl < 4; fl++) for (let i = 0; i < 18; i++) { const x = -28 + i * 3.3; if (Math.abs(x) < 6.5 && fl < 2) continue; ad(g, box(1.3, 2.2, 0.2, '#3a4a5a', x, 7.4 + fl * 3.6, -3.35, 0.006)); ad(g, box(1.6, 0.2, 0.4, '#c8b898', x, 6.2 + fl * 3.6, -3.2, 0.004)); }
    ad(g, box(12, 6, 0.3, '#8a1a22', 0, 3.0, -3.35, 0.01)); for (let i = 0; i < 4; i++) ad(g, box(2.2, 2.8, 0.2, '#2a1a12', -4.2 + i * 2.8, 1.4, -3.2, 0.006));
    for (const x of [-2.8, 0, 2.8]) { const pb = ad(g, box(0.56, 0.84, 0.06, '#1a1a1e', x, 1.65, -3.18, 0.004)); ad(g, plane(0.5, 0.78, glowMat('#ffffff', { map: tex(160, 250, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a1040'); gr.addColorStop(1, '#0a0612'); c.fillStyle = gr; c.fillRect(0, 0, W, H); villainArt(c, W / 2, H * 0.44, W * 0.3, { style: 'card', glow: 1 }); fitLetter(c, 'ESTRENO', W / 2, H * 0.86, W * 0.8, H * 0.08, '#ffd84a', CH); }) }), x, 1.65, -3.145)); }
    MD.marq = new THREE.Group(); MD.marq.position.set(0, 4.2, -2.4); g.add(MD.marq); MD.marq.add(box(13, 1.6, 1.8, '#f4ecd8', 0, 0, 0, 0.012)); MD.marq.add(box(12.4, 1.1, 0.06, '#1a1a1e', 0, 0, 0.92, 0.004));
    const word = 'ESTRENO HOY'; for (let i = 0; i < word.length; i++) { if (word[i] === ' ') continue; const L = plane(0.8, 0.9, signMat(tex(96, 110, (c, W, H) => { c.fillStyle = '#f4f0e4'; c.fillRect(4, 4, W - 8, H - 8); fitLetter(c, word[i], W / 2, H / 2 + 4, W * 0.8, H * 0.8, '#c8121a', CH); })), -4.8 + i * 0.96, 0, 0.96); MD.marq.add(L); }
    for (let i = 0; i < 60; i++) { const x = -6.4 + (i % 30) * 0.44, y = i < 30 ? 0.72 : -0.72; const b = ball(0.06, glowMat('#ffe8a0'), x, y, 0.92, 0, 8); MD.marq.add(b); MD.bulbs.push(b); }
    MD.vert = new THREE.Group(); MD.vert.position.set(5.6, 9.5, -2.6); g.add(MD.vert); MD.vert.add(box(1.4, 6, 0.6, '#8a1a22', 0, 0, 0, 0.012)); 'AVENIDA'.split('').forEach((ch, i) => { const L = plane(1.0, 0.72, signMat(tex(96, 70, (c, W, H) => fitLetter(c, ch, W / 2, H / 2 + 3, W * 0.9, H * 0.9, '#fff4c8', CH))), 0, 2.4 - i * 0.8, 0.31); MD.vert.add(L); });
    for (let i = 0; i < 16; i++) { const b = ball(0.06, glowMat('#ffe8a0'), (i % 2 ? 0.6 : -0.6), 2.9 - Math.floor(i / 2) * 0.8, 0.32, 0, 8); MD.vert.add(b); MD.bulbs.push(b); }
    // the Christmas lights across the street: chains of warm bulbs and big stars
    for (let k = 0; k < 4; k++) { const z = 2 + k * 3.2, pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(V(-14 + 28 * u, 9.5 - 1.2 * Math.sin(u * PI), z)); } g.add(curveTube(pts, 0.025, '#2a2a2a', 0));
      pts.forEach((p, i) => { const b = ball(0.08, glowMat(i % 3 ? '#fff0b0' : '#ffc8e0'), p.x, p.y - 0.1, p.z, 0, 8); g.add(b); MD.bulbs.push(b); });
      const st = ad(g, mesh(new THREE.CircleGeometry(0.6, 5), glowMat('#fff0b0'), { cast: false })); st.position.set(-6 + k * 4, 8.2, z); MD.bulbs.push(st); }
    // the chestnut stand: a cart with a roof, the drum with smoke, paper cones
    MD.stand = new THREE.Group(); MD.stand.position.set(-7.0, 0, 1.0); MD.stand.rotation.y = 0.3; g.add(MD.stand); MD.stand.add(rbox(1.6, 0.9, 0.8, 0.04, '#5a2a1a', 0, 0.45, 0, 0.01)); MD.stand.add(rbox(1.9, 0.08, 1.1, 0.03, '#2a5a3a', 0, 2.1, 0, 0.008));
    for (const s of [-1, 1]) MD.stand.add(cylM(0.03, 0.03, 1.2, '#2a2a2a', s * 0.85, 1.5, 0, 0.002, 6)); MD.stand.add(cylM(0.28, 0.3, 0.3, '#2a2a2e', -0.3, 1.05, 0, 0.006, 14)); MD.stand.add(cylM(0.05, 0.05, 0.6, '#2a2a2e', -0.3, 1.5, -0.1, 0.004, 8));
    MD.stand.add(plane(1.2, 0.3, toonMat('#ffffff', { map: tex(256, 64, (c, W, H) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, W, H); fitLetter(c, 'CASTAÑAS ASADAS', W / 2, H / 2 + 2, W * 0.9, H * 0.6, '#8a1a1a', CH); }) }), 0, 0.6, 0.41)); for (let i = 0; i < 5; i++) { const cn = cylM(0.04, 0.0, 0.14, '#e8dcc0', 0.3 + i * 0.1, 0.97, 0.15, 0.002, 8); cn.rotation.x = PI; MD.stand.add(cn); }
    MD.smoke = V(-7.3, 1.85, 1.0);
    // the red bus (moves along the road), lamp posts, the queue (instanced + the characters), pigeons
    MD.bus = new THREE.Group(); g.add(MD.bus); { const b = MD.bus; b.add(rbox(10, 2.8, 2.5, 0.25, '#c8121a', 0, 1.75, 0, 0.014)); b.add(box(9.4, 0.9, 0.06, '#1a2a3a', 0, 2.3, 1.26, 0.004)); b.add(box(9.4, 0.12, 0.08, '#f4f0e4', 0, 1.6, 1.27, 0.002));
      for (const x of [-3.2, 3.2]) { const w = cylM(0.48, 0.48, 0.4, '#1a1a1e', x, 0.48, 1.1, 0.008, 18); w.rotation.x = PI / 2; b.add(w); } ad(b, plane(1.4, 0.4, glowMat('#ffd84a'), 4.95, 2.9, 0)).rotation.y = PI / 2; }
    for (let i = 0; i < 5; i++) { const x = -16 + i * 8; ad(g, cylM(0.07, 0.09, 4.5, '#1e2a2a', x, 2.25, 3.4, 0.004, 8)); ad(g, ball(0.2, glowMat('#fff0c8'), x, 4.6, 3.4, 0, 10)); }
    MD.crowd = crowdField(g, { rows: 2, perRow: 40, x0: -24, dx: 0.85, z0: -1.8, dz: 0.8, armP: 0.15, phoneP: 0.2, palette: WINTER, skip: (x) => x > -6.5 && x < 2.5 });
    for (let i = 0; i < 7; i++) { const p = new THREE.Group(); p.position.set(-3 + 1.4 * hash(i, 1) * 4, 0, 1.8 + 0.8 * hash(i, 2)); g.add(p); const b = ball(0.12, '#7a7e8a', 0, 0.14, 0, 0.004, 10); b.scale.set(0.8, 0.8, 1.3); p.add(b); p.add(ball(0.07, '#5a5e6a', 0, 0.26, 0.1, 0.003, 8)); const bk = cylM(0.012, 0.0, 0.05, '#e8a040', 0, 0.25, 0.18, 0, 4); bk.rotation.x = PI / 2; p.add(bk); MD.pigeons.push(p); }
    MD.sun = new THREE.PointLight('#fff0dc', 0, 20, 1.0); MD.sun.position.set(-4, 8, 8); g.add(MD.sun);
  }

  // ================================================================ 8. the anniversary talk (2023): two brown leather armchairs, a grey curtain lit in a gradient,
  // a small table with two glasses of water, a camera and a reportage light
  const TK = {};
  { const g = G.talk;
    ad(g, flat(20, 20, '#2a2a30', 0, 0.001, 0)); ad(g, rbox(5.6, 0.12, 3.4, 0.03, '#3a3a42', 0, 0.06, 0.2, 0.006));
    TK.curt = ad(g, plane(14, 5, toonMat('#ffffff', { map: rtex(256, 64, curtainDraw('#5a5e66', '#3a3e46', 22), 3, 1) }), 0, 2.5, -2.4));
    TK.glow = ad(g, plane(6, 4, new THREE.MeshBasicMaterial({ map: tex(128, 128, (c, W, H) => { const gr = c.createRadialGradient(W / 2, H * 0.6, 4, W / 2, H * 0.6, W / 2); gr.addColorStop(0, 'rgba(160,190,255,0.55)'); gr.addColorStop(1, 'rgba(160,190,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }), transparent: true, depthWrite: false }), 0, 2.2, -2.35));
    const chair = (x, yaw) => { const c = new THREE.Group(); c.position.set(x, 0.12, 0); c.rotation.y = yaw; g.add(c); const lt = toonMat('#6a3a22'), lt2 = toonMat('#5a2e1a');
      c.add(rbox(0.95, 0.42, 0.9, 0.1, lt2, 0, 0.21, 0, 0.012)); c.add(rbox(0.8, 0.16, 0.76, 0.08, lt, 0, 0.5, 0.04, 0.01)); c.add(rbox(0.95, 0.72, 0.22, 0.1, lt, 0, 0.78, -0.36, 0.012)); for (const s of [-1, 1]) c.add(rbox(0.18, 0.5, 0.9, 0.08, lt2, s * 0.44, 0.55, 0, 0.012));
      for (let i = 0; i < 6; i++) c.add(ball(0.018, '#3a1e10', -0.3 + i * 0.12, 0.95, -0.24, 0, 6)); return c; };
    TK.seats = { fav: [-0.62, 0.55], prod: [0.62, -0.55] }; chair(-0.62, 0.55); chair(0.62, -0.55);
    ad(g, cylM(0.25, 0.25, 0.04, '#2a2a30', 0, 0.62, 0.15, 0.004, 18)); ad(g, cylM(0.04, 0.06, 0.48, '#2a2a30', 0, 0.38, 0.15, 0.003, 8));
    for (const x of [-0.08, 0.1]) { ad(g, cylM(0.035, 0.03, 0.12, new THREE.MeshToonMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.5 }), x, 0.7, 0.15, 0.003, 12)); ad(g, cylM(0.03, 0.027, 0.08, '#cfe8ff', x, 0.68, 0.15, 0, 12)); }
    TK.cam = new THREE.Group(); TK.cam.position.set(2.6, 0, 3.2); TK.cam.rotation.y = -2.5; g.add(TK.cam); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; TK.cam.add(tube(V(0, 1.3, 0), V(Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45), 0.02, '#2a2a30', 0.002, 6)); } TK.cam.add(rbox(0.26, 0.26, 0.5, 0.04, '#2a2c34', 0, 1.5, 0, 0.006)); ad(TK.cam, cylM(0.08, 0.1, 0.3, '#121216', 0, 1.5, 0.38, 0.005, 12)).rotation.x = PI / 2;
    TK.soft = new THREE.Group(); TK.soft.position.set(-2.8, 0, 2.4); TK.soft.rotation.y = 2.4; g.add(TK.soft); TK.soft.add(cylM(0.03, 0.03, 2.2, '#2a2a30', 0, 1.1, 0, 0.002, 6)); TK.soft.add(rbox(0.9, 0.9, 0.3, 0.04, '#1e1e24', 0, 2.2, 0, 0.006)); TK.soft.add(plane(0.8, 0.8, glowMat('#fff4e8'), 0, 2.2, 0.16));
    TK.key = new THREE.PointLight('#fff0e0', 0, 9, 1.2); TK.key.position.set(-2.2, 2.4, 2.0); g.add(TK.key);
    K.dust(g, { center: [0, 1.6, 0.5], size: [4, 2, 2], n: 50, color: '#fff4e8', scale: 0.02, bright: 1.1 });
  }

  // ================================================================ 9. the meeting room of 2004: humming fluorescents (one stutters), a folding table with water
  // bottles and folders, blue fabric office chairs, the corkboard (on an easel) with pencil sketches of the villain and photos of
  // generic actors, a DV camera on a tripod, the window with venetian blinds and palm trees, a flip phone, the door sign
  const RM = { tubes: [] };
  { const g = G.room;
    ad(g, flat(10, 10, toonMat('#ffffff', { map: rtex(64, 64, tileDraw('#8a8e9a', '#7a7e8a', 4), 8, 8) }), 0, 0.001, 0));
    const wl = toonMat('#d8d4c4'); ad(g, box(1.55, 3, 0.15, wl, -3.225, 1.5, -2.3, 0.008)); ad(g, box(5.35, 3, 0.15, wl, 1.325, 1.5, -2.3, 0.008)); ad(g, box(1.1, 0.85, 0.15, wl, -1.9, 2.575, -2.3, 0.008)); ad(g, box(0.15, 3, 8, wl, -3.0, 1.5, 0.5, 0.008)); ad(g, box(0.15, 3, 8, wl, 3.0, 1.5, 0.5, 0.008)); ad(g, box(8, 0.1, 8, '#e8e6e0', 0, 3.0, 0.5, 0));
    for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) ad(g, box(1.2, 0.01, 1.2, '#dcdad2', -3 + i * 1.25, 2.99, -2.1 + k * 1.25, 0.002));
    // the fluorescents (two tubes each)
    for (const [x, z] of [[-0.9, -0.6], [0.9, -0.6], [0, 1.2]]) { const f = new THREE.Group(); f.position.set(x, 2.94, z); g.add(f); f.add(box(1.3, 0.06, 0.34, '#e8e6e0', 0, 0, 0, 0.004)); const ts = [-0.08, 0.08].map((dz) => { const tb = cylM(0.025, 0.025, 1.2, glowMat('#f4fff4'), 0, -0.04, dz, 0, 8); tb.rotation.z = PI / 2; f.add(tb); return tb; }); RM.tubes.push(ts); }
    RM.tl = new THREE.PointLight('#e8fff0', 0, 8, 1.2); RM.tl.position.set(-0.9, 2.6, -0.6); g.add(RM.tl);
    // the door (back wall, left) with its paper sign; it opens on its hinge
    // a real doorway: thin jambs and lintel, a dim corridor behind (a water cooler, a notice board, a lit sconce); the door
    // swings into the room (hinge at x -2.4), so you come in at x >= -1.9, clear of it
    for (const x of [-2.485, -1.315]) ad(g, box(0.07, 2.2, 0.24, '#8a8e96', x, 1.1, -2.3, 0.004)); ad(g, box(1.24, 0.07, 0.24, '#8a8e96', -1.9, 2.185, -2.3, 0.004));
    ad(g, flat(6, 1.5, '#4a4c54', -2.0, 0.003, -3.05)); ad(g, box(6, 3, 0.1, '#2a2a32', -2.0, 1.5, -3.8, 0.004)); ad(g, box(6, 0.1, 1.5, '#1c1c22', -2.0, 3.0, -3.05, 0)); ad(g, box(0.1, 3, 1.5, '#24242c', -4.9, 1.5, -3.05, 0.004)); ad(g, box(0.1, 3, 1.5, '#24242c', 0.9, 1.5, -3.05, 0.004));
    ad(g, rbox(0.62, 0.44, 0.03, 0.01, '#6a4a2a', -0.9, 1.5, -3.74, 0.004)); for (let i = 0; i < 4; i++) ad(g, plane(0.14, 0.18, toonMat(['#f4f0e4', '#f8e8a0', '#c8e0f4', '#f4d0d8'][i]), -1.08 + 0.12 * i, 1.5 + (i % 2 ? 0.06 : -0.05), -3.72)).rotation.z = (hash(i, 6) - 0.5) * 0.3;
    { const wc = new THREE.Group(); wc.position.set(-2.95, 0, -3.5); g.add(wc); wc.add(rbox(0.32, 0.95, 0.32, 0.03, '#e8e6e0', 0, 0.475, 0, 0.005)); wc.add(cylM(0.13, 0.13, 0.42, new THREE.MeshToonMaterial({ color: '#8ac8f4', transparent: true, opacity: 0.75 }), 0, 1.16, 0, 0.004, 14)); RM.cooler = wc; }
    RM.sconce = ad(g, mesh(new THREE.CircleGeometry(0.14, 16), glowMat('#fff0c8'), { cast: false })); RM.sconce.position.set(-2.0, 2.3, -3.74); RM.hallL = new THREE.PointLight('#ffe8c0', 1.6, 3.2, 1.4); RM.hallL.position.set(-2.0, 2.2, -3.4); g.add(RM.hallL);
    RM.door = new THREE.Group(); RM.door.position.set(-2.4, 0, -2.2); g.add(RM.door); RM.door.add(rbox(0.96, 2.1, 0.05, 0.01, '#a88a5a', 0.48, 1.05, 0, 0.008)); RM.door.add(ball(0.04, '#c8c8d0', 0.86, 1.0, 0.05, 0.003, 10));
    RM.door.add(plane(0.3, 0.22, toonMat('#ffffff', { map: tex(200, 140, (c, W, H) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H); letter(c, 'REUNIÓN', W / 2, H * 0.36, 38, '#111', FONT, 900); letter(c, '11:00', W / 2, H * 0.7, 38, '#c8121a', FONT, 900); }) }), 0.48, 1.5, 0.03));
    // the window with venetian blinds and palms (right wall)
    ad(g, plane(2.2, 1.4, glowMat('#ffffff', { map: tex(256, 160, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8ac8f0'); gr.addColorStop(1, '#e8f0f4'); c.fillStyle = gr; c.fillRect(0, 0, W, H); for (const [x, h] of [[60, 120], [190, 140]]) { c.strokeStyle = '#6a5a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, H); c.lineTo(x + 6, H - h); c.stroke(); c.fillStyle = '#3a7a3a'; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(x + 6 + Math.cos(k) * 22, H - h + Math.sin(k) * 8, 26, 7, k, 0, 7); c.fill(); } } }) }), 2.92, 1.6, 0.6)).rotation.y = -PI / 2;
    RM.blinds = new THREE.Group(); RM.blinds.position.set(2.86, 2.3, 0.6); g.add(RM.blinds); for (let i = 0; i < 14; i++) { const sl = box(0.02, 0.05, 2.2, '#e8e6e0', 0, -i * 0.1, 0, 0.002); sl.rotation.z = 0.6; RM.blinds.add(sl); }
    // the table, bottles, folders, the flip phone; the chairs
    ad(g, rbox(2.2, 0.05, 1.1, 0.01, '#d8d4cc', 0, 0.74, 0, 0.006)); for (const [x, z] of [[-1.0, -0.45], [1.0, -0.45], [-1.0, 0.45], [1.0, 0.45]]) ad(g, cylM(0.02, 0.02, 0.74, '#8a9098', x, 0.37, z, 0.002, 6));
    for (const [x, z] of [[-0.7, 0.3], [0.35, 0.32], [0.2, -0.3], [-0.85, -0.25]]) { ad(g, cylM(0.035, 0.035, 0.2, new THREE.MeshToonMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.6 }), x, 0.87, z, 0.003, 10)); ad(g, cylM(0.02, 0.02, 0.03, '#2a6ad8', x, 0.98, z, 0.002, 8)); }
    ad(g, rbox(0.26, 0.03, 0.34, 0.005, '#3a6ab0', -0.35, 0.78, 0.25, 0.003)); ad(g, rbox(0.26, 0.03, 0.34, 0.005, '#c8a040', 0.7, 0.78, 0.2, 0.003)).rotation.y = 0.3;
    RM.flip = new THREE.Group(); RM.flip.position.set(0.95, 0.77, 0.05); RM.flip.rotation.y = 0.5; g.add(RM.flip); RM.flip.add(rbox(0.05, 0.018, 0.09, 0.006, '#a8acb4', 0, 0, 0, 0.003)); RM.flipL = ad(RM.flip, plane(0.03, 0.02, glowMat('#6ab0ff'), 0, 0.011, 0.02)); RM.flipL.rotation.x = -PI / 2;
    RM.sketchT = tex(256, 320, (c, W, H) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, W, H); villainArt(c, W / 2, H * 0.48, W * 0.3, { body: false, style: 'pencil' }); c.strokeStyle = 'rgba(80,80,90,0.5)'; c.lineWidth = 1.5; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(W * 0.1 + i * 6, H * 0.9); c.lineTo(W * 0.3 + i * 6, H * 0.8); c.stroke(); } letter(c, 'MÁSCARA · v3', W / 2, H * 0.92, 18, '#5a5a62', 'Courier New, monospace', 700); });
    RM.tSheet = ad(g, plane(0.21, 0.28, toonMat('#ffffff', { map: RM.sketchT }), 0.05, 0.768, -0.22)); RM.tSheet.rotation.x = -PI / 2; RM.tSheet.rotation.z = 0.15;
    const ochair = (x, z, yaw) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = yaw; g.add(c); c.add(rbox(0.5, 0.1, 0.5, 0.04, '#2a4a8a', 0, 0.46, 0, 0.006)); c.add(rbox(0.48, 0.5, 0.08, 0.04, '#2a4a8a', 0, 0.8, -0.24, 0.006)); c.add(cylM(0.03, 0.03, 0.4, '#2a2a30', 0, 0.22, 0, 0.003, 8));
      for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; c.add(tube(V(0, 0.05, 0), V(Math.sin(a) * 0.28, 0.03, Math.cos(a) * 0.28), 0.02, '#2a2a30', 0.002, 5)); } return c; };
    RM.seats = { you: [0.05, -0.85, 0], exM: [-0.55, 0.85, PI], exW: [1.55, -0.2, -PI / 2] }; ochair(0.05, -0.85, 0); ochair(-0.55, 0.85, PI);
    // the easel corkboard (right of the actor), the generic actor photos, the big pencil sketch of the mask, the cut-out cardboard mask
    RM.easel = new THREE.Group(); RM.easel.position.set(0.9, 0, -1.2); RM.easel.rotation.y = -0.45; g.add(RM.easel);
    for (const s of [-1, 1]) RM.easel.add(tube(V(s * 0.5, 0, 0.25), V(s * 0.38, 2.0, 0), 0.025, '#6a4a2a', 0.003, 6)); RM.easel.add(tube(V(0, 0, -0.45), V(0, 1.9, -0.02), 0.025, '#6a4a2a', 0.003, 6));
    RM.easel.add(rbox(1.2, 0.9, 0.04, 0.01, '#6a4a2a', 0, 1.45, 0.04, 0.006)); RM.easel.add(plane(1.12, 0.82, toonMat('#ffffff', { map: rtex(64, 64, (c, W, H) => { c.fillStyle = '#c8a070'; c.fillRect(0, 0, W, H); for (let i = 0; i < 120; i++) { c.fillStyle = hash(i, 1) > 0.5 ? '#b08a5a' : '#d8b080'; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 2, 2); } }, 3, 2) }), 0, 1.45, 0.065));
    RM.sketch = plane(0.36, 0.45, toonMat('#ffffff', { map: RM.sketchT }), -0.28, 1.5, 0.075); RM.sketch.rotation.z = 0.03; RM.easel.add(RM.sketch); RM.sketch.userData.keyProp = true;
    for (const [x, y, r, k] of [[0.2, 1.7, -0.06, 0], [0.42, 1.68, 0.08, 1], [0.24, 1.3, 0.05, 2], [0.45, 1.27, -0.04, 3]]) { const ph = plane(0.17, 0.21, toonMat('#ffffff', { map: tex(64, 80, (c, W, H) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, W, H); c.fillStyle = ['#8ab0d8', '#d8a88a', '#a8c89a', '#c8a8d8'][k]; c.fillRect(5, 5, W - 10, H - 22); c.fillStyle = [WSK, KSK, MSK, DSK][k]; c.beginPath(); c.arc(W / 2, H * 0.4, 13, 0, 7); c.fill(); c.fillStyle = ['#2a1a12', '#c8903a', '#16120e', '#6a3a1e'][k]; c.beginPath(); c.arc(W / 2, H * 0.34, 13, PI, 0); c.fill(); }) }), x, y, 0.075); ph.rotation.z = r; RM.easel.add(ph); }
    for (const [x, y] of [[-0.28, 1.74], [0.2, 1.82], [0.42, 1.8], [0.24, 1.42], [0.45, 1.39]]) RM.easel.add(ball(0.015, '#c8121a', x, y, 0.085, 0, 6));
    RM.pin = V(-0.4, 1.16, 0.1); // where the cardboard mask hangs (easel space)
    RM.dv = new THREE.Group(); RM.dv.position.set(-2.2, 0, 1.4); RM.dv.rotation.y = 2.2; g.add(RM.dv); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; RM.dv.add(tube(V(0, 1.2, 0), V(Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35), 0.015, '#2a2a30', 0.002, 6)); } RM.dv.add(rbox(0.1, 0.12, 0.22, 0.02, '#2a2a30', 0, 1.3, 0, 0.004)); RM.dvL = ad(RM.dv, ball(0.015, glowMat('#ff2a2a'), 0.03, 1.38, 0.1, 0, 6));
    RM.clk = new THREE.Group(); RM.clk.position.set(0.8, 2.4, -2.2); g.add(RM.clk); ad(RM.clk, cylM(0.18, 0.18, 0.04, '#f4f4f0', 0, 0, 0, 0.005, 20)).rotation.x = PI / 2; RM.clkH = [0.09, 0.14].map((l) => { const p = new THREE.Group(); p.position.z = 0.03; RM.clk.add(p); p.add(box(0.012, l, 0.005, '#111', 0, l / 2, 0, 0)); return p; });
    K.dust(g, { center: [0.5, 1.6, 0], size: [4, 2, 3], n: 60, color: '#ffffff', scale: 0.02, bright: 1.1 });
  }

  // ================================================================================================ shots
  const shots = {};
  let NOW = 0;   // this frame's time (set in frame(t))
  const cam = (fn, cuts = []) => Object.assign(fn, { meta: null, cutTimes: () => cuts });
  const L3 = (a, b, u) => V(...a).lerp(V(...b), u);
  const mv2 = (set, A, B, u) => ({ pos: W3(set, ...L3(A.pos, B.pos, u).toArray()), look: W3(set, ...L3(A.look, B.look, u).toArray()), fov: lerp(A.fov, B.fov, u), roll: lerp(A.roll || 0, B.roll || 0, u) });
  const WP = (set, p) => W3(set, ...p);

  // ---------------------------------------------------------------- Hall H helpers
  const _c0 = new THREE.Color('#2a0626'), _cM = new THREE.Color(MAG);
  // the slits of a mask: k 0 dim, 1 lit, >1 flaring (and a bloom sprite of size g on each)
  const slits = (mask, k, g = 0) => { mask.userData.slit.color.copy(_c0).lerp(_cM, clamp01(k)).multiplyScalar(1 + 1.8 * Math.max(0, k - 1));
    if (g > 0.01 && mask.visible) { mask.updateWorldMatrix(true, true); for (const p of mask.userData.slitP) spr('glow', p.getWorldPosition(V()), g, { add: true, col: MAG, op: 0.85 }); } };
  const ROW = [-4.6, -3.5, -2.5, -1.5, 1.5, 2.5, 3.5, 4.6], RZ0 = -0.6;
  // gloved hands clasped in front of the belly (the villains' stance)
  const clasp = (c, k = 1) => { if (k <= 0) return; const C = front(c, 0.3, 0, -1.02); blendReach(c, -1, C.clone().addScaledVector(rightOf(c.root), 0.06 * c.root.scale.x), k, { pole: [-0.8, -1, -0.1] }); blendReach(c, 1, C.clone().addScaledVector(rightOf(c.root), -0.06 * c.root.scale.x), k, { pole: [0.8, -1, -0.1] }); };
  // the row of hooded villains (o.fanT: they step aside in a V from that time; o.fan 0..1 a static V; o.glow the slits)
  const rowAt = (t, o = {}) => { hoods.forEach((h, i) => { const x0 = ROW[i], ax = Math.abs(x0), z0 = o.z ?? RZ0, x1 = x0 * (o.fanX ? o.fanX(x0) : 1.16), z1 = z0 - 0.3 * ax;
      let w = null, x = x0, z = z0;
      if (o.fanT != null) w = walkPath(t, [[o.fanT + 0.03 * ax, x0, z0], [o.fanT + 0.75 + 0.04 * ax, x1, z1]], { face: [x1 * 0.15, 9] });
      else if (o.fan) { x = lerp(x0, x1, o.fan); z = lerp(z0, z1, o.fan); }
      guy(h, t, 'hall', w ? null : x, w ? null : z, { y: 1.2, walk: w || undefined, yaw: w ? undefined : yawTo(x, z, x * 0.15, 9), pose: 'idle', expr: 'neutral', mouth: 0, blink: 0,
        at: o.at ? o.at(h, i) : W3('hall', x * 0.5, 1.4, 9), headPitch: o.pitch ?? 0.1 });
      clasp(h, 1); slits(VG.get(h).mask, o.glowI ? o.glowI(i) : o.glow ?? 0.4); }); };
  // you in Hall H: o.mask 0 on the face .. 1 in the left hand (o.hold: grip offset/rotation); o.hood 0 up .. 1 down
  const youHAt = (t, o = {}) => { const g = VG.get(youH), mk = o.mask ?? 0, hd = o.hood ?? 0;
    guy(youH, t, 'hall', o.walk ? null : (o.x ?? 0), o.walk ? null : (o.z ?? RZ0), { y: 1.2, pose: 'idle', expr: 'neutral', mouth: 0, ...o.g, walk: o.walk });
    hoodState(youH, hd); HAIR.get(youH).g.visible = hd > 0.3 || mk > 0.04; const bv = mk > 0.04; BEARD.get(youH).visible = bv; for (const m of BEARD.get(youH).userData.moustache) m.visible = bv; youH.face.visible = bv;
    maskAt(youH, mk, 1, o.hold || {}); slits(g.mask, o.glow ?? 0.4, o.glowS || 0); slits(maskP, o.glowP ?? 0.3); };
  // the hall around: the crowd, the beams, the LED walls, the haze, the lights; the press; the front-row fans
  const hallLife = (c, t, o = {}) => { const k = o.crowd || {};
    HL.crowd.update(t, { jump: k.jump ?? 0, arms: k.arms ?? 0.35, phones: k.phones ?? 1, wave: k.wave ?? 1 });
    const bk = o.beam ?? 1; HL.beams.forEach((b, i) => { b.rotation.x = 0.2 * bk * Math.sin(t * (0.55 + 0.11 * i) + i * 1.7); b.rotation.z = 0.24 * bk * Math.sin(t * (0.43 + 0.09 * i) + i); });
    hallScreens(t, o.scr || { mode: 'villain', pulse: 0.5 + 0.5 * Math.sin(t * 3.2) }); const sp = 0.92 + 0.08 * Math.sin(t * 5.1); HL.big.material.color.setScalar(sp);
    HL.lip.material.color.set('#a86aff').multiplyScalar(0.8 + 0.4 * Math.sin(t * 2.4));
    HL.key.intensity = o.key ?? 9; HL.wash.intensity = o.wash ?? 3; HL.house.intensity = o.house ?? 1.6;
    for (let i = 0; i < 16; i++) { const x = -6 + 12 * hash(i, 1) + 0.35 * Math.sin(t * 0.25 + i), z = -2.2 + 4.2 * hash(i, 3); spr('smoke', W3('hall', x, 1.32 + 0.18 * hash(i, 2), z), 1.7 + 0.8 * hash(i, 4), { op: (o.smoke ?? 0.22) * (0.7 + 0.3 * Math.sin(t * 0.7 + i)), rot: i + t * 0.06, col: '#cdb8ff' }); }
    // the press: the operators behind their tripods
    [[tA, 0], [tB, 2]].forEach(([p, ci]) => { const cm = HL.cams[ci], x = cm.position.x, z = cm.position.z + 0.6; guy(p, t, 'hall', x, z, { yaw: PI + (ci ? -0.3 : 0.15), pose: 'idle', expr: 'neutral', mouth: 0, at: W3('hall', 0, 2.6, 0) });
      reach(p, -1, W3('hall', x - 0.12, 1.55, cm.position.z - 0.05 + 0.25), { pole: [-0.8, -1, 0] }); reach(p, 1, W3('hall', x + 0.12, 1.62, cm.position.z + 0.15), { pole: [0.8, -1, 0] }); });
    c.flicker(HL.wash, 0.15, 3); };
  const FANS = [[fA, -2.3, 6.75], [fB, -1.35, 6.95], [fC, -0.2, 6.65], [fD, 0.95, 7.05], [fE, 1.85, 6.8]];
  const fansAt = (t, o = {}) => { const roar = o.roar ?? 99;
    FANS.forEach(([f, x, z], i) => { const up = t > roar + 0.04 * i;
      guy(f, t, 'hall', x, z, { yaw: yawTo(x, z, 0, 0.5), pose: 'idle', expr: up ? 'happy' : o.expr || 'smirk', mouth: up ? 0.55 + 0.3 * Math.abs(Math.sin(t * 9 + i)) : 0, at: o.at || W3('hall', 0, 2.6, 0.6),
        react: up ? [[roar + 0.04 * i, 'cheer', { k: 1, dur: 1.6 }]] : [], jump: up && i % 2 === 0 ? [roar + 0.1 + 0.06 * i, { h: 0.22, dur: 0.5 }] : undefined });
      CAPES[i] && (CAPES[i].userData.m.rotation.x = 0.12 + 0.06 * Math.sin(t * 3 + i) + (up ? 0.15 : 0)); });
    holdBoth(fD, SIGNS[0], { f: 0.35, dy: 0.62 + (t > roar ? 0.08 * Math.sin(t * 8) : 0.02 * Math.sin(t * 2)), toFace: true, w: 0.36, gy: -0.22 });
    holdBoth(fE, SIGNS[1], { f: 0.35, dy: 0.6 + (t > roar ? 0.08 * Math.sin(t * 7 + 1) : 0.02 * Math.sin(t * 2 + 1)), toFace: true, w: 0.36, gy: -0.22 }); };
  const prodHall = (t, o = {}) => { prodLook('hall'); guy(prod, t, 'hall', -5.6, 0.45, { y: 1.2, yaw: -0.45, pose: 'idle', expr: o.expr || 'smirk', mouth: o.mouth ?? 0, at: o.at || W3('hall', 0, 2.7, 1.0), react: o.react || [] }); };
  const fgPhones = [['#2a5aa8', KSK], ['#c8322a', MSK]].map(([sl, sk]) => { const g = prop(new THREE.Group()); g.add(cylM(0.05, 0.06, 0.8, sl, 0, -0.42, 0, 0.006, 10)); g.add(ball(0.055, sk, 0, 0.0, 0, 0.005, 12));
    g.add(rbox(0.085, 0.16, 0.012, 0.012, '#141418', 0, 0.07, 0.02, 0.004)); g.add(plane(0.074, 0.145, glowMat('#ffffff', { map: HL.scr.tex }), 0, 0.07, 0.027)); return g; });
  // place them in front of the camera C (pos, look): [forward, right, up] offsets in metres, a little hand shake
  const phonesAt = (t, C, L = [[1.0, 0.2, -0.24], [1.35, -0.3, -0.3]]) => { const f = C.look.clone().sub(C.pos).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f);
    fgPhones.forEach((g, i) => { const [a, b, d] = L[i]; g.visible = true; g.position.copy(C.pos).addScaledVector(f, a).addScaledVector(r, b + 0.006 * Math.sin(t * 5 + i * 2)).addScaledVector(u, d + 0.005 * Math.sin(t * 7 + i));
      g.lookAt(C.pos.clone().addScaledVector(u, -0.3)); g.rotateZ((i ? 0.18 : -0.22) + 0.03 * Math.sin(t * 3 + i)); }); };
  const confetti = (t, t0, set, C, n = 70, o = {}) => { if (t < t0) return; const a = t - t0;
    for (let i = 0; i < n; i++) { const d = a - 0.4 * hash(i, 9); if (d < 0) continue; const x = C[0] + (hash(i, 1) - 0.5) * (o.w ?? 8) + 0.3 * Math.sin(d * 2 + i), y = C[1] + (o.h ?? 4) - d * (0.9 + 0.5 * hash(i, 3)) * 1.4, z = C[2] + (hash(i, 2) - 0.5) * (o.d ?? 4);
      if (y < C[1] - 1) continue; if (o.cam && o.avoid && o.avoid.some(([Q, rq]) => { const P0 = W3(set, x, y, z), AB = Q.clone().sub(o.cam), sp = P0.clone().sub(o.cam).dot(AB) / AB.lengthSq(); return sp > 0 && sp < 1.15 && P0.distanceTo(o.cam.clone().addScaledVector(AB, sp)) < rq * sp + 0.04; })) continue;
      spr('conf', W3(set, x, y, z), 0.12 + 0.05 * hash(i, 4), { rot: d * (4 + 4 * hash(i, 5)) + i, col: ['#b86aff', '#ff4ab8', '#d8c4f4', '#8a5aff', '#c8a0f0'][i % 5], sx: 0.6 + 0.4 * Math.abs(Math.sin(d * 6 + i)) }); } };

  // hook (0.05 - 2.58): a low oblique crane down through the smoke to the row of hooded villains; on «Doomsday» the one in the
  // middle snaps his head up to the camera and his slits flare (turn)
  const HK = { A: { pos: [-2.6, 3.5, 4.6], look: [0.35, 2.45, -0.6], fov: 48, roll: 0.06 }, B: { pos: [-2.0, 2.4, 4.0], look: [0.3, 2.55, -0.6], fov: 44, roll: 0.02 } };
  const hookCam = (t) => mv2('hall', HK.A, HK.B, sstep(0.05, 2.58, t));
  shots.hook = { set: 'hall', dof: 'auto', hand: 0.004, focus: () => headW(youH),
    cam: cam((c) => hookCam(c.t)),
    act: (c) => { const t = c.t, T0 = c.mark('turn', 0.3), k = sstep(T0 - 0.06, T0 + 0.07, t), fl = pulse(t, T0, T0 + 0.5, 0.06);
      rowAt(t, { glowI: (i) => 0.25 + 0.3 * k + 0.9 * pulse(t, 0.95 + 0.07 * Math.abs(ROW[i]), 1.5 + 0.07 * Math.abs(ROW[i]), 0.08), pitch: 0.16 });
      const C = hookCam(t).pos; youHAt(t, { g: { at: W3('hall', 0, 1.3, 6).lerp(C, k), headPitch: 0.2 * (1 - k) }, glow: 0.3 + 1.2 * k - 0.3 * sstep(T0 + 0.5, 2.0, t), glowS: 0.35 * fl });
      clasp(youH, 1); c.key(VG.get(youH).mask);
      hallLife(c, t, { crowd: { arms: 0.2, phones: 1 }, smoke: 0.3 }); prodHall(t); fansAt(t); },
  };
  // hookb (2.58 - 4.69): low, close on the masked one with the LED wall behind him: on «cara» the visor of the hero's helmet
  // on the screen slides up and shows your face (visor); he tilts his head like a mirror; the focus racks from the screen to him
  const HB = { A: { pos: [1.15, 2.0, 2.65], look: [-0.3, 2.85, -2.0], fov: 49, roll: -0.04 }, B: { pos: [0.3, 2.05, 2.8], look: [-0.28, 2.85, -2.0], fov: 49, roll: -0.02 } };
  shots.hookb = { set: 'hall', dof: 'auto', hand: 0.004, get focus() { return NOW < 3.5 ? W3('hall', 0, 5.4, -4.4) : headW(youH); },
    cam: cam((c) => mv2('hall', HB.A, HB.B, sstep(2.58, 4.69, c.t))),
    act: (c) => { const t = c.t, V0 = c.mark('visor', 3.14), v = sstep(V0, V0 + 0.32, t), tilt = sstep(3.45, 3.8, t), fl = pulse(t, 3.72, 4.4, 0.1);
      rowAt(t, { glow: 0.5, pitch: 0.1 });
      youHAt(t, { g: { at: 'cam', headRoll: -0.2 * tilt, headPitch: -0.04 }, glow: 0.6 + 0.8 * fl, glowS: 0.25 * fl }); clasp(youH, 1); c.key(VG.get(youH).mask);
      hallLife(c, t, { scr: { mode: 'visor', v }, crowd: { arms: 0.3 + 0.4 * v, phones: 1 }, smoke: 0.25 }); prodHall(t); fansAt(t); },
  };
  // you! (4.69 - 7.16): from the press pit, hand-held: the row; on «escondido» the others step aside in a V and leave you in the
  // middle (part); the name card
  const YU = { A: { pos: [5.1, 3.5, 5.05], look: [0.18, 2.22, -0.75], fov: 42, roll: 0.02 }, B: { pos: [4.95, 3.45, 4.85], look: [0.24, 2.22, -0.75], fov: 42, roll: 0.01 } };
  shots.you = { set: 'hall', dof: 'auto', hand: 'operator', cap: 0.24, focus: () => headW(youH),
    cam: cam((c) => mv2('hall', YU.A, YU.B, sstep(4.69, 7.16, c.t))),
    act: (c) => { const t = c.t, P0 = c.mark('part', 5.08);
      rowAt(t, { fanT: P0 - 0.05, glow: 0.45, fanX: (x) => (x > 0 ? 0.98 : 1.24) }); youHAt(t, { g: { at: 'cam', headPitch: 0.02, react: [[5.3, 'nod', { k: 0.4 }]] }, glow: 0.7 }); clasp(youH, 1); c.key(VG.get(youH).mask);
      hallLife(c, t, { scr: { mode: 'visor', v: 1 }, crowd: { arms: 0.55, phones: 1 } }); prodHall(t); fansAt(t); },
  };
  // step (7.16 - 8.59): a medium shot, the camera backs off as you step forward to the edge of the stage (step: the boot)
  const STW = (t) => walkPath(t, [[7.22, 0, RZ0], [8.4, 0, 1.0]], { face: [0, 9] });
  const stepCam = (t) => { const w = STW(t), u = sstep(7.16, 8.59, t); return { pos: W3('hall', lerp(0.78, 0.62, u), lerp(1.56, 1.5, u), lerp(4.55, 5.15, u)), look: W3('hall', lerp(-0.42, -0.32, u), lerp(2.6, 2.72, u), w.z), fov: 44, roll: -0.03 }; };
  shots.step = { set: 'hall', dof: 'auto', hand: 0.005, cap: 0.24, focus: () => headW(youH),
    cam: cam((c) => stepCam(c.t)),
    act: (c) => { const t = c.t, S0 = c.mark('step', 7.49);
      rowAt(t, { fan: 1, glow: 0.45, at: (h) => headW(youH) }); youHAt(t, { walk: STW(t), g: { at: 'cam', expr: 'neutral' }, glow: 0.8 }); c.key(VG.get(youH).mask);
      if (t > S0 && t < S0 + 0.5) puff(t, W3('hall', -0.12, 1.25, STW(S0).z + 0.12), S0, { n: 8, r: 0.35, s: 0.35, op: 0.35, dur: 0.5, col: '#d8c8ff' });
      phonesAt(t, stepCam(t)); hallLife(c, t, { scr: { mode: 'villain', pulse: 1 }, crowd: { arms: 0.6, phones: 1, jump: 0.2 } }); prodHall(t); fansAt(t); },
  };
  // unmask^ (8.59 - 10.09): frontal close-up, a push: both hands take the mask off (unmask), the hood falls back, half a smile;
  // the mask stays in your left hand
  shots.unmask = { set: 'hall', dof: 'auto', hand: 0.004, cap: 0.24, focus: () => headW(youH),
    cam: cam((c) => { const u = sstep(8.59, 10.09, c.t); return { pos: W3('hall', lerp(0.06, 0.04, u), lerp(2.76, 2.74, u), lerp(4.3, 3.95, u)), look: W3('hall', 0.0, 2.62, 1.0), fov: 42, roll: 0 }; }),
    act: (c) => { const t = c.t, U0 = c.mark('unmask', 9.0), g2 = sstep(8.66, 8.95, t), off = sstep(U0, U0 + 0.4, t), hd = sstep(9.32, 9.7, t), sm = sstep(9.4, 9.7, t);
      youHAt(t, { x: 0, z: 1.0, mask: off, hood: hd, g: { at: 'cam', expr: sm > 0.5 ? 'smirk' : 'neutral', headPitch: -0.05 * off, browLift: 0.5 * sm }, glow: 0.9, glowP: 0.5 });
      // both hands to the edges of the mask, then the right one lets go and pulls the hood back
      const F0 = facePose(youH), sc = youH.root.scale.x, R = rightOf(youH.root);
      if (off < 1) { blendReach(youH, -1, F0.p.clone().addScaledVector(R, 0.36 * sc).add(V(0, -0.05, 0.1)), g2 * (1 - hd), { toFace: true, pole: [-1, -0.6, 0] }); }
      blendReach(youH, 1, (off > 0 ? maskP.position.clone() : F0.p.clone().addScaledVector(R, -0.36 * sc).add(V(0, -0.05, 0.1))), g2 * (1 - off), { toFace: true, pole: [1, -0.6, 0] });
      if (hd > 0) blendReach(youH, -1, headW(youH).add(V(0.0, 0.45 - 0.3 * hd, -0.25 - 0.1 * hd)), pulse(t, 9.28, 9.85, 0.15), { toFace: true, pole: [-1, 0.3, 0] });
      if (off > 0) maskAt(youH, off, 1, { off: [0, -0.16, 0.1], rot: [-0.4, 0, 0] });
      c.key(maskP.visible ? maskP : VG.get(youH).mask); sparkle(t, headW(youH).add(V(0.3, 0.3, 0.3)), 9.55, { n: 6, r: 0.4, s: 0.12, top: true });
      rowAt(t, { fan: 1, glow: 0.45 }); hallLife(c, t, { scr: { mode: 'villain', pulse: 1 }, crowd: { arms: 0.6, phones: 1, jump: 0.2 } }); prodHall(t); fansAt(t); },
  };
  // crowd~ (10.09 - 12.22): the reverse over your shoulder: the hall roars (roar), phones and wristbands up; the crane rises to
  // show the thousands; you raise the mask in your left hand
  const CR = { A: { pos: [1.2, 3.5, -3.0], look: [-1.5, 1.85, 10], fov: 50, roll: 0.03 }, B: { pos: [1.3, 3.6, -3.2], look: [-1.6, 1.9, 10], fov: 48, roll: 0.01 } };
  shots.crowd = { set: 'hall', dof: 'auto', hand: 0.006, cap: 0.24, focus: () => W3('hall', 0.5, 2.4, 9),
    cam: cam((c) => mv2('hall', CR.A, CR.B, sstep(10.09, 12.22, c.t))),
    act: (c) => { const t = c.t, R0 = c.mark('roar', 10.09), up = sstep(R0 + 0.05, R0 + 0.45, t);
      youHAt(t, { x: 0, z: 1.0, mask: 1, hood: 1, g: { at: W3('hall', 2.5 - 5 * sstep(10.6, 11.8, t), 3, 10), expr: 'happy', headPitch: -0.08 }, glowP: 0.6, hold: { off: [0, -0.14, 0.1], rot: [-0.5 - 0.6 * up, 0, 0] } });
      armUp(youH, 1, t, up, { h: 0.55, out: 0.25, f: 0.1, hz: 3 }); maskAt(youH, 1, 1, { off: [0, -0.14, 0.1], rot: [-0.5 - 0.7 * up, 0, 0] }); c.key(maskP);
      hallLife(c, t, { scr: { mode: 'actor' }, crowd: { arms: 0.3 + 0.7 * up, phones: 1, jump: up }, house: 3.2 }); fansAt(t, { roar: R0, at: headW(youH) }); prodHall(t);
      for (let i = 0; i < 8; i++) flashAt(t, W3('hall', -6 + 12 * hash(i, 1), 1.9 + 1.5 * hash(i, 2), 7 + 12 * hash(i, 3)), R0 + 0.1 + 1.6 * hash(i, 4), 0.5); },
  };
  // mic (12.22 - 15.38): lateral medium shot: you take the mic from the stand (mic), raise the mask beside your face and give the
  // line; a wink to the camera on «misión» (wink); the quote card top right
  const MCW = (t) => walkPath(t, [[12.0, 0, 1.0], [12.45, -0.18, 1.12]], { face: [0.4, 9] });
  const MC = { A: { pos: [1.9, 2.62, 4.6], look: [-0.35, 2.61, 1.0], fov: 40, roll: 0.02 }, B: { pos: [1.7, 2.6, 4.3], look: [-0.35, 2.61, 1.0], fov: 39, roll: 0.01 } };
  shots.mic = { set: 'hall', dof: 'auto', hand: 0.005, cap: 0.24, focus: () => headW(youH),
    cam: cam((c) => mv2('hall', MC.A, MC.B, sstep(12.22, 15.38, c.t))),
    act: (c) => { const t = c.t, M0 = c.mark('mic', 12.3), W0 = c.mark('wink', 14.8), take = sstep(12.05, M0, t), raise = sstep(13.2, 13.55, t), wk = pulse(t, W0 - 0.05, W0 + 0.45, 0.06);
      youHAt(t, { walk: MCW(t), mask: 1, hood: 1, g: { at: t > 14.55 ? 'cam' : W3('hall', 1.5, 2.6, 9), expr: t > 14.5 ? 'smirk' : 'happy', mouth: t > 13.25 && t < 15.2 ? 'voice' : 0, talk: 0.6, react: [[W0 - 0.1, 'nod', { k: 0.4 }]], ...(t > 14.42 && t < 14.56 ? { blink: 1 } : {}) }, glowP: 0.7 });
      fx(youH, { wink: wk > 0.5 ? 1 : 0 });
      const stTop = W3('hall', -0.35, 2.62, 1.47); HL.stand.visible = true; HL.stand.position.x = -0.35;
      if (take < 1) { blendReach(youH, -1, stTop, sstep(12.0, 12.2, t), { pole: [-1, -1, 0] }); place(micP, stTop.clone().add(V(0, 0.08, 0)), 0, { rx: 0.2 }); }
      else { const H = front(youH, 0.24, 0.06, -0.24); blendReach(youH, -1, H, 1, { toFace: true, pole: [-1, -0.8, 0] }); inHand(youH, -1, micP, { rot: [-0.3, 0, 0], off: [0, 0.06, 0] }); }
      // the mask up beside the face (the camera side), its slits turned to the lens; the hand holds it by the chin
      const MP = front(youH, -0.14, -0.62, 0.02 + 0.03 * Math.sin(t * 2)), Mk = MP.clone().add(V(0, -0.24 * youH.root.scale.x, 0)); blendReach(youH, 1, Mk, raise, { toFace: true, pole: [1, -0.5, 0] });
      maskAt(youH, 1, 1, { off: [0, -0.14, 0.1], rot: [-0.5, 0, 0] });
      if (raise > 0) { const C = mv2('hall', MC.A, MC.B, sstep(12.22, 15.38, t)), p0 = maskP.position.clone(), q0 = maskP.quaternion.clone(); maskP.position.copy(MP); maskP.lookAt(C.pos); maskP.rotateZ(0.12);
        maskP.position.copy(p0.lerp(MP, raise)); maskP.quaternion.copy(q0.slerp(maskP.quaternion.clone(), raise)); }
      c.key(maskP);
      if (wk > 0.3) sparkle(t, headW(youH).add(V(-0.25, 0.25, 0.3)), W0, { n: 7, r: 0.35, s: 0.12, top: true });
      hallLife(c, t, { scr: { mode: 'actor', wink: wk > 0.5 }, crowd: { arms: 0.6, phones: 1, jump: t > 15.0 ? 0.7 : 0.2 } }); fansAt(t, { roar: 15.0, at: headW(youH) }); prodHall(t);
      rowAt(t, { fan: 1, glow: 0.4 }); },
  };
  // feige! (15.38 - 17.49): from the stage wing, a slow lateral track: the boss at his lectern in the foreground (a short howl
  // of feedback makes him wince: feedback), then he claps with a tight smile and checks his watch; you, far right, wave the mask
  const FG = { A: { pos: [-7.0, 2.5, 3.6], look: [-5.5, 2.55, 0.5], fov: 42, roll: 0.0 }, B: { pos: [-6.38, 2.55, 3.88], look: [-5.5, 2.6, 0.5], fov: 42, roll: 0.01 } };
  shots.feige = { set: 'hall', dof: 'auto', hand: 0.004, cap: 0.24, focus: () => headW(prod),
    cam: cam((c) => mv2('hall', FG.A, FG.B, sstep(15.38, 17.49, c.t))),
    act: (c) => { const t = c.t, F0 = c.mark('feedback', 15.6), cl = sstep(15.95, 16.1, t) * (1 - sstep(16.75, 16.9, t)), wt = sstep(16.85, 17.05, t);
      youHAt(t, { x: -0.2, z: 1.12, mask: 1, hood: 1, g: { yaw: 0.4, at: W3('hall', -2, 2.6, 8), expr: 'happy', mouth: 0.3 }, glowP: 0.6 }); waveArm(youH, 1, t, 1, 1.2); inHand(youH, -1, micP, { rot: [-0.3, 0, 0], off: [0, 0.06, 0] }); maskAt(youH, 1, 1, { off: [0, -0.1, 0.1], rot: [-1.3, 0, 0] });
      prodHall(t, { expr: t < F0 + 0.35 ? 'neutral' : 'smirk', at: t < 16.85 ? headW(youH) : null, react: [[F0, 'wince', { k: 0.8 }], [16.95, 'nod', { k: 0.3 }]] });
      clap(prod, t, cl, { t0: 15.95, hz: 3.4, dy: -0.6 }); if (wt > 0) { blendReach(prod, -1, front(prod, 0.34, 0.0, -0.66), wt, { pole: [-0.8, -1, 0] }); blendReach(prod, 1, front(prod, 0.3, -0.08, -0.7), wt, { pole: [0.8, -1, 0] }); guy && (prod.head.rotation.x += 0.35 * wt); }
      if (t > F0 && t < F0 + 0.5) spr('excl', headW(prod).add(V(0.15, 0.48, 0.05)), 0.26 * popK(t, F0, 0.15) * (1 - sstep(F0 + 0.3, F0 + 0.5, t)), { top: true });
      if (t > F0 && t < F0 + 0.45) for (let i = 0; i < 3; i++) { const a = (t - F0) / 0.45 - i * 0.2; if (a > 0 && a < 1) spr('glow', HL.lec.localToWorld(V(0.05, 1.2, 0.1)), 0.15 + 0.5 * a, { op: 0.5 * (1 - a), add: true, col: '#ffe0a0' }); }
      c.key(HL.lec); hallLife(c, t, { scr: { mode: 'actor' }, crowd: { arms: 0.7, phones: 1, jump: 0.6 } }); fansAt(t, { roar: 15.0 }); rowAt(t, { fan: 1, glow: 0.4 }); },
  };
  // vow (17.49 - 19.90): a low hand-held camera rising towards the LED wall: the farewell (the helmet on the pedestal: screen);
  // you, a silhouette in the foreground, turn to look at it; the hall goes quiet
  const VW = { A: { pos: [1.1, 1.9, 5.6], look: [-0.4, 4.55, -4.4], fov: 48, roll: 0.03 }, B: { pos: [0.9, 2.0, 5.2], look: [-0.3, 4.65, -4.4], fov: 50, roll: 0.0 } };
  shots.vow = { set: 'hall', dof: 'auto', hand: 'operator', cap: 0.24, focus: () => W3('hall', 0, 5.0, -4.4),
    cam: cam((c) => mv2('hall', VW.A, VW.B, sstep(17.49, 19.9, c.t))),
    act: (c) => { const t = c.t, S0 = c.mark('screen', 17.77), turn = sstep(17.9, 18.6, t);
      youHAt(t, { x: -0.2, z: 1.12, mask: 1, hood: 1, g: { yaw: lerp(0.15, PI - 0.25, turn), at: W3('hall', 0, 5.0, -4.4), expr: 'sad', headPitch: -0.15 }, glowP: 0.2 }); inHand(youH, -1, micP, { rot: [-0.3, 0, 0], off: [0, 0.06, 0] });
      hallLife(c, t, { scr: { mode: t < S0 ? 'actor' : 'memorial' }, crowd: { arms: 0.35 * (1 - sstep(S0, S0 + 0.6, t)), phones: 1, jump: 0, wave: 0.3 }, beam: 0.4, key: 2, house: 0.6, smoke: 0.3 }); rowAt(t, { fan: 1, glow: 0.3, at: () => W3('hall', 0, 5, -4.4) }); prodHall(t, { expr: 'sad', at: W3('hall', 0, 5, -4.4) });
      c.key(HL.big); },
  };
  // end5~ (63.85 - 67.17): the match cut: the obsidian mask comes down (unmask2) like the cardboard one; low, like the hook, a slow
  // push: you smile at the camera; behind you the LED helmet lifts its visor with the same face; on «villano» the hall erupts
  // (end) and violet confetti falls
  const E5 = { A: { pos: [-0.75, 2.45, 2.75], look: [0.0, 2.82, -0.6], fov: 44, roll: 0.03 }, B: { pos: [-0.7, 2.7, 3.6], look: [-0.1, 3.55, -0.6], fov: 46, roll: 0.01 } };
  const e5Cam = (t) => { const C = mv2('hall', E5.A, E5.B, sstep(63.9, 65.2, t)), k = 0.06 * sstep(65.2, 67.17, t); C.pos.lerp(C.look, k); return C; };
  shots.end5 = { set: 'hall', dof: 'auto', hand: 0.004, match: true, cap: 0.24, focus: () => headW(youH),
    cam: cam((c) => e5Cam(c.t)),
    act: (c) => { const t = c.t, U0 = c.mark('unmask2', 63.85), E0 = c.mark('end', 65.8), off = sstep(U0 - 0.25, U0 + 0.35, t), v = sstep(64.25, 64.9, t), boom = sstep(E0, E0 + 0.3, t);
      youHAt(t, { x: 0, z: 0.4, mask: off, hood: 0, g: { at: 'cam', expr: t > 64.3 ? 'happy' : 'smirk', mouth: t > E0 ? 0.35 : 0, browLift: 0.6 * sstep(64.2, 64.5, t), react: [[E0 + 0.05, 'laugh', { k: 0.5, dur: 0.6 }]] }, glow: 0.9, glowP: 1.0 });
      const F0 = facePose(youH); if (off < 1) blendReach(youH, -1, F0.p.clone().addScaledVector(rightOf(youH.root), 0.36).add(V(0, -0.1 - 0.3 * off, 0.1)), 1 - sstep(64.2, 64.5, t), { toFace: true, pole: [-1, -0.6, 0] });
      maskAt(youH, off, 1, { off: [0, -0.16, 0.1], rot: [-0.4, 0, 0] }); c.key(maskP.visible ? maskP : VG.get(youH).mask);
      rowAt(t, { z: -1.6, glow: 0.4 + 0.8 * boom, at: () => headW(youH) });
      hallLife(c, t, { scr: { mode: 'visor', v, vy: 0.52, vs: 0.15 }, crowd: { arms: 0.5 + 0.5 * boom, phones: 1, jump: boom }, house: 2 + 2 * boom, key: 9 + 4 * boom }); fansAt(t, { roar: E0 }); prodHall(t);
      confetti(t, E0, 'hall', [0.1, 2.35, 0.9], 120, { w: 3.6, h: 1.3, d: 2.2, cam: e5Cam(t).pos, avoid: [[headW(youH), 0.34], [W3('hall', 0, 4.89, -4.48), 0.62]] });
      if (t > E0) for (let i = 0; i < 6; i++) flashAt(t, W3('hall', -5 + 10 * hash(i, 5), 2 + 2 * hash(i, 6), 8 + 10 * hash(i, 7)), E0 + 0.05 + 0.5 * hash(i, 8), 0.5); },
  };

  // ---------------------------------------------------------------- the comic of our own (the cover, the open pages)
  const coverDraw = (o = {}) => (c, W, H) => { c.fillStyle = '#e8c040'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(200,60,20,0.22)'; for (let y = 0; y < H; y += 14) for (let x = (y / 14) % 2 ? 7 : 0; x < W; x += 14) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + (o.spin || 0); c.beginPath(); c.moveTo(W / 2, H * 0.45); c.lineTo(W / 2 + Math.cos(a) * W, H * 0.45 + Math.sin(a) * W); c.lineTo(W / 2 + Math.cos(a + 0.12) * W, H * 0.45 + Math.sin(a + 0.12) * W); c.fill(); }
    villainArt(c, W / 2, H * 0.4 + (o.bob || 0) * W * 0.01, W * 0.17, { style: 'comic', glow: o.glow ?? 0.3, wave: o.wave || 0 });
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H * 0.15); c.fillStyle = '#c8222a'; c.fillRect(0, H * 0.15, W, H * 0.012); chLetter(c, 'TERROR CÓSMICO', W * 0.47, H * 0.075, W * 0.78, H * 0.1, '#c8222a', 0.1); fitLetter(c, 'Nº 1 · 12¢', W * 0.92, H * 0.075, W * 0.12, H * 0.03, '#111', CH);
    c.save(); c.translate(W * 0.8, H * 0.24); c.rotate(0.12); c.fillStyle = '#ffffff'; c.strokeStyle = '#111'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, r = i % 2 ? W * 0.12 : W * 0.17; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.7); } c.closePath(); c.fill(); c.stroke();
    fitLetter(c, '¡EL AMO', 0, -H * 0.015, W * 0.2, H * 0.03, '#c8222a', CH); fitLetter(c, 'DE LA MÁSCARA!', 0, H * 0.02, W * 0.22, H * 0.026, '#c8222a', CH); c.restore();
    c.fillStyle = '#fff4c8'; c.strokeStyle = '#111'; c.lineWidth = 4; c.fillRect(W * 0.06, H * 0.86, W * 0.6, H * 0.09); c.strokeRect(W * 0.06, H * 0.86, W * 0.6, H * 0.09); fitLetter(c, '¡NADIE HA VISTO SU CARA!', W * 0.36, H * 0.905, W * 0.56, H * 0.04, '#111', CH);
    c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); };
  COMD.draw('c', coverDraw({ glow: 0.9 })); comicP.userData.L.position.x = 0; comicP.userData.R.visible = false; comicP.add(Object.assign(plane(0.25, 0.34, toonMat('#2a4a8a', { side: THREE.DoubleSide }), 0, 0, -0.004), {}));
  const INT = tex(256, 360, (c, W, H) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#111'; c.lineWidth = 4; const P = [[10, 10, 112, 150], [130, 10, 116, 150], [10, 170, 236, 180]];
    P.forEach(([x, y, w, h], i) => { c.fillStyle = ['#8ac8e8', '#e8a060', '#c8a0e8'][i]; c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h); }); villainArt(c, 128, 250, 34, { style: 'comic', glow: 0.8, body: false }); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(70, 50, 48, 24, 0, 0, 7); c.fill(); c.stroke(); fitLetter(c, '¡JA, JA!', 70, 50, 80, 20, '#111', CH); });
  const comicOpen = prop(new THREE.Group()); comicOpen.add(plane(0.25, 0.34, toonMat('#ffffff', { map: INT, side: THREE.DoubleSide }), 0.128, 0, 0)); comicOpen.add(plane(0.25, 0.34, toonMat('#ffffff', { map: INT, side: THREE.DoubleSide }), -0.128, 0, 0));
  pageP.children[0].material = toonMat('#ffffff', { map: INT, side: THREE.DoubleSide });

  // ================================================================ fans (19.90 - 22.17): the living room at night, a close track: the boy in pyjamas with the
  // toy helmet and the tablet (the farewell on it); he glances at the poster of the hero, hugs the helmet (hug), a tear; on
  // «perdonarán» the TV and the tablet show you with the mask in your hand and he lights up
  const FN = { A: { pos: [-1.3, 1.12, 1.05], look: [-0.42, 0.92, -1.0], fov: 40, roll: 0.02 }, B: { pos: [-0.85, 1.15, 1.2], look: [-0.38, 0.92, -1.0], fov: 40, roll: 0.0 } };
  shots.fans = { set: 'tv', dof: 'auto', hand: 0.004, focus: () => headW(kidP),
    cam: cam((c) => mv2('tv', FN.A, FN.B, sstep(19.9, 22.17, c.t))),
    act: (c) => { const t = c.t, H0 = c.mark('hug', 20.45), hug = sstep(H0 - 0.15, H0 + 0.1, t) * (1 - sstep(21.45, 21.7, t)), joy = sstep(21.45, 21.75, t), sad = t > 20.2 && t < 21.45;
      guy(kidP, t, 'tv', -0.3, -1.05, { y: seatY(kidP, 0.6), sit: 1, yaw: 0.25, pose: 'idle', expr: joy > 0.5 ? 'happy' : sad ? 'sad' : 'neutral', mouth: joy > 0.5 ? 0.45 : 0,
        at: t < 20.25 ? W3('tv', -1.5, 1.9, -2.28) : joy > 0.3 ? W3('tv', 2.0, 1.05, -1.95) : null, headPitch: sad && joy < 0.3 ? 0.25 : 0, react: [[21.5, 'take', { k: 0.6 }]] });
      fx(kidP, { tear: sad ? sstep(20.4, 20.8, t) : 0 });
      if (hug > 0.01) holdBoth(kidP, toyHelm[0], { f: lerp(0.4, 0.2, hug), dy: -0.62, w: 0.19, s: 1 });
      else if (joy > 0) { holdBoth(kidP, toyHelm[0], { f: 0.35, dy: lerp(-0.62, 0.05, joy), w: 0.2, toFace: true }); }
      else holdIn(kidP, toyHelm[0], 1, { f: 0.38, dy: -0.85, r: 0.18 });
      if (hug < 0.01 && joy < 0.01) { holdIn(kidP, tabletP, -1, { f: 0.36, dy: -0.72, r: 0.12, rx: -1.0, yaw: PI }); }
      else place(tabletP, W3('tv', 0.25, 0.62, -1.0), 2.8, { rx: -PI / 2 + 0.25 });
      TABD.draw(t < 21.4 ? 'm' : 'b', t < 21.4 ? memorialDraw : broadcastDraw({ grin: 1 })); TV.tvD.draw(t < 21.4 ? 'm' : 'b', t < 21.4 ? memorialDraw : broadcastDraw({ grin: 1 }));
      if (joy > 0) sparkle(t, headW(kidP).add(V(0.2, 0.3, 0.2)), 21.55, { n: 7, r: 0.25, s: 0.08, top: true });
      c.spin(TV.fan, 2.2); c.sway(TV.curt, 0.08, 0.45, 'x'); c.key(toyHelm[0]); TV.tvL.intensity = 1.6; c.flicker(TV.tvL, 0.25, 5); },
  };

  // ================================================================ the patio, Los Angeles, 2023, at sunset
  const sitAt = (ch, t, set, xz, top, o = {}) => guy(ch, t, set, xz[0], xz[1], { y: seatY(ch, top), sit: 1, pose: 'idle', ...o });
  const patioLife = (c, t) => { PA.palms.forEach((p, i) => c.sway(p.userData.crown, 0.05, 0.3 + 0.05 * i, 'z')); PA.flowers.forEach((f, i) => { if (i % 2 === 0) c.sway(f, 0.06, 0.5, 'x'); });
    c.sway(PA.feeder, 0.05, 0.6, 'z'); const bx = 2.1 + 0.25 * Math.sin(t * 1.3), by = 2.3 + 0.06 * Math.sin(t * 7), bz = 0.6 + 0.2 + 0.1 * Math.cos(t * 1.1); PA.bird.position.set(bx, by, bz); PA.bird.rotation.y = -1.2 + 0.4 * Math.sin(t * 1.3);
    PA.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * 0.8 * Math.sin(t * 60); });
    for (let i = 0; i < 14; i++) { const a = ((t * 0.9 + i / 14) % 1), ang = t * 2.2 + i * 0.45; spr('rain', W3('patio', PA.spr.x + Math.cos(ang) * 1.6 * a, 0.2 + 1.0 * a * (1 - a) * 4 * 0.4, PA.spr.z + Math.sin(ang) * 1.6 * a), 0.35, { op: 0.6 * (1 - a), rot: ang }); }
    PA.pool.material.map.offset.x = t * 0.03; };
  const patioCast = (t, o = {}) => { prodLook('patio');
    sitAt(youP, t, 'patio', PA.seats.you, 0.51, { yaw: yawTo(-1.0, -0.45, 0.3, 0.1), expr: o.youExpr || 'happy', mouth: o.youMouth ?? 0, at: o.youAt || headW(prod), react: o.youReact || [] });
    sitAt(susan, t, 'patio', PA.seats.susan, 0.51, { yaw: yawTo(-0.8, 0.72, 0.3, -0.05), expr: o.suExpr || 'smirk', mouth: o.suMouth ?? 0, at: o.suAt || headW(prod), react: o.suReact || [], browLift: o.suBrow || 0 });
    sitAt(prod, t, 'patio', PA.seats.prod, 0.51, { yaw: yawTo(1.15, 0.05, -0.6, 0.85), expr: o.prExpr || 'happy', mouth: o.prMouth ?? 'babble', talk: 0.7, at: o.prAt || headW(youP), react: o.prReact || [] });
    if (!o.noGlass) { const k = o.sip ?? 0; const G0 = front(youP, lerp(0.38, 0.28, k), 0.2 - 0.12 * k, lerp(-0.85, -0.3, k)); blendReach(youP, -1, G0, 1, { toFace: k > 0.5, pole: [-1, -1, 0] }); place(GLASS[0], G0.clone().add(V(0, -0.02, 0)), 0); }
    place(GLASS[1], W3('patio', -0.3, 0.46, 0.25), 0); const pg = o.prGlass !== false; if (pg) place(GLASS[2], W3('patio', 0.45, 0.46, 0.05), 0); };
  // patio! (22.17 - 24.54): a wide crane down through the bougainvillea onto the three armchairs; the chip «2023»; on «jefe» the
  // boss spreads his hands (the idea is his)
  const PT = { A: { pos: [-0.75, 2.8, 4.2], look: [1.0, 0.95, 0.1], fov: 44, roll: 0.03 }, B: { pos: [-0.95, 1.68, 3.95], look: [1.05, 1.05, 0.1], fov: 40, roll: 0.0 } };
  shots.patio = { set: 'patio', dof: 'auto', hand: 0.004, cap: 0.24, focus: () => headW(prod),
    cam: cam((c) => mv2('patio', PT.A, PT.B, sstep(22.17, 24.54, c.t))),
    act: (c) => { const t = c.t, sp = sstep(23.75, 24.0, t) * (1 - sstep(24.4, 24.6, t));
      patioCast(t, { prMouth: t > 22.4 ? 'babble' : 0, prReact: [[23.9, 'nod', { k: 0.5 }]], youExpr: 'happy', youAt: headW(prod), prAt: t > 23.0 ? 'cam' : undefined });
      if (sp > 0) for (const sd of [-1, 1]) blendReach(prod, sd, front(prod, 0.42, sd * -0.45, -0.25), sp, { pole: [sd, -0.6, 0] });
      patioLife(c, t); c.key(GLASS[0]); },
  };
  // patio2 (24.54 - 27.17): a slow orbit on the three: the boss frames the air with his hands («Si volvieras...»); your glass stops
  // half way to your mouth (ice); she looks at him over her glasses
  shots.patio2 = { set: 'patio', dof: 'auto', hand: 0.004, cap: 0.24, focus: () => headW(youP),
    cam: cam((c) => { const t = c.t, a = lerp(0.6, 0.42, sstep(24.54, 27.17, t)), R = 7.0; return { pos: W3('patio', Math.sin(a) * R, 1.95, 0.1 + Math.cos(a) * R), look: W3('patio', 0.1, 1.12, 0.1), fov: 44, roll: 0.01 }; }),
    act: (c) => { const t = c.t, I0 = c.mark('ice', 26.03), fr = sstep(25.95, 26.3, t) * (1 - sstep(26.95, 27.1, t)), sip = sstep(25.6, I0, t);
      patioCast(t, { sip, youExpr: t > I0 ? 'shock' : 'happy', youAt: headW(prod), prMouth: t > 25.3 ? 'babble' : 0, prAt: t < 25.25 ? headW(susan) : headW(youP), suAt: headW(prod), suExpr: 'smirk', suBrow: 0.4 * fr });
      fx(youP, {}); if (fr > 0) { for (const sd of [-1, 1]) { blendReach(prod, sd, front(prod, 0.5, sd * -0.2, 0.02 + 0.04 * sd), fr, { toFace: true, pole: [sd, 0.2, 0] }); armOf(prod, sd).finger.visible = fr > 0.6; } }
      if (t > I0 && t < I0 + 0.45) sparkle(t, GLASS[0].position.clone().add(V(0, 0.15, 0)), I0, { n: 5, r: 0.12, s: 0.06, dur: 0.45 });
      patioLife(c, t); c.key(GLASS[0]); },
  };
  // what (27.17 - 29.41): her close-up, hand-held, a short push: she takes her glasses off (glasses) and raises an eyebrow:
  // «¿Volver como qué?»
  const SUF = (k) => ({ pos: W3('patio', lerp(1.5, 1.3, k), lerp(1.6, 1.58, k), lerp(3.3, 3.05, k)), look: W3('patio', -0.7, lerp(1.32, 1.33, k), 0.72), fov: 46, roll: -0.02 });
  shots.what = { set: 'patio', dof: 'auto', hand: 'operator', cap: 0.24, focus: () => headW(susan),
    cam: cam((c) => SUF(sstep(27.17, 29.41, c.t))),
    act: (c) => { const t = c.t, G0 = c.mark('glasses', 28.27), off = sstep(G0 - 0.25, G0 + 0.12, t), br = sstep(G0, G0 + 0.25, t);
      patioCast(t, { suExpr: t > G0 ? 'smirk' : 'neutral', suAt: t > 27.9 ? 'cam' : headW(prod), suMouth: t > 28.25 && t < 29.25 ? 'voice' : 0, suBrow: 1.2 * br, prMouth: 0, youExpr: 'shock' });
      fx(susan, {}); const reachK = pulse(t, G0 - 0.35, G0 + 0.3, 0.12); if (reachK > 0) blendReach(susan, -1, off < 0.5 ? facePose(susan, GLS).p.clone().addScaledVector(rightOf(susan.root), 0.18) : front(susan, 0.35, 0.18, -0.45), reachK, { toFace: true, pole: [-1, -0.6, 0] });
      if (off < 1) glassesAt(off, -1); else { glassesS.visible = true; inHand(susan, -1, glassesS, { rot: [-1.3, 0, 0], off: [0, 0, 0.08], s: 1 / glassesS.userData.s0 || 1 }); glassesS.scale.setScalar(susan.root.scale.x); }
      if (t > 28.4) spr('q2', headW(susan).add(V(0.46, 0.26, 0.12)), 0.28 * popK(t, 28.45, 0.2), { top: true, rot: 0.1 });
      patioLife(c, t); c.key(glassesS); },
  };

  // ================================================================ the study at night
  const studyLife = (c, t) => { ST.hands[0].rotation.z = -t * 0.02 - 1.2; ST.hands[1].rotation.z = -t * 0.25; ST.lamp.light.intensity = 3.2; c.flicker(ST.lamp.light, 0.05, 4); steam(t, W3('study', 0.72, 0.92, -1.0), { n: 4, h: 0.3, s: 0.12, op: 0.45 }); };
  // doom! (29.41 - 32.07): almost overhead on the comic on the desk: a page turns away and shows the cover of our villain; on «Doom»
  // the drawn slits light up (slits) and his tunic waves; the card «DOCTOR DOOM»; your hand comes in to take it
  shots.doom = { set: 'study', dof: 'auto', hand: 0.003, cap: 0.85, focus: () => ST.top.getWorldPosition(V()),
    cam: cam((c) => { const u = sstep(29.41, 32.07, c.t); return { pos: W3('study', lerp(0.39, 0.37, u), lerp(1.55, 1.47, u), lerp(-0.2, -0.26, u)), look: W3('study', 0.38, 0.8, lerp(-0.53, -0.54, u)), fov: 40, roll: lerp(0.06, 0.02, u) }; }),
    act: (c) => { const t = c.t, P0 = c.mark('page', 29.41), S0 = c.mark('slits', 30.1), gl = sstep(S0 - 0.05, S0 + 0.15, t), pg = sstep(P0, P0 + 0.45, t);
      ST.cover.draw(`${q20(gl)}|${Math.round(t * 12) % 24}`, coverDraw({ glow: 0.2 + 1.0 * gl, wave: t * 3 * gl, bob: Math.sin(t * 4) * gl, spin: t * 0.05 }));
      if (pg < 1) { pageP.visible = true; pageP.position.copy(W3('study', 0.38 - 0.15 * Math.cos(0.12), 0.808, -0.62 + 0.15 * Math.sin(0.12))); pageP.rotation.set(-PI / 2, 0, 0); pageP.rotateY(0); pageP.rotation.order = 'YXZ'; pageP.rotation.set(-PI / 2 + PI * pg * 0, 0.12, 0); pageP.quaternion.setFromEuler(new THREE.Euler(0, 0.12, 0)); pageP.rotateZ(PI * pg); pageP.rotateX(-PI / 2); pageP.scale.set(1.2, 1.24, 1); }
      if (gl > 0.3) sparkle(t, ST.top.getWorldPosition(V()).add(V(0, 0.05, -0.02)), S0, { n: 8, r: 0.12, s: 0.05, add: true });
      const hk = sstep(31.35, 31.9, t); if (hk > 0) { guy(youS, t, 'study', 0.4, 0.45, { yaw: PI, pose: 'idle', expr: 'happy', at: ST.top.getWorldPosition(V()) }); blendReach(youS, -1, ST.top.getWorldPosition(V()).add(V(0.12, 0.05 + 0.1 * hk, 0.25 - 0.15 * hk)), hk, {}); }
      studyLife(c, t); c.key(ST.topM); },
  };
  // comics| (32.07 - 34.81): a lateral track past the piles of comics: you read in the lamp light, the pages fly faster and faster
  // (flip); on «Guau» you turn the cover to the camera (wow)
  const CM = { A: { pos: [2.3, 1.3, 2.9], look: [0.1, 1.08, 0.15], fov: 40, roll: -0.02 }, B: { pos: [1.2, 1.3, 3.4], look: [0.1, 1.08, 0.15], fov: 40, roll: 0.01 } };
  shots.comics = { set: 'study', dof: 'auto', hand: 0.004, cap: 0.85, focus: () => headW(youS),
    cam: cam((c) => mv2('study', CM.A, CM.B, sstep(32.07, 34.81, c.t))),
    act: (c) => { const t = c.t, F0 = c.mark('flip', 32.3), W0 = c.mark('wow', 34.12), tr = sstep(W0 - 0.2, W0 + 0.1, t);
      ST.chair.rotation.y = 0.45 + PI; guy(youS, t, 'study', 0.05, 0.0, { y: seatY(youS, 0.53), sit: 1, yaw: 0.45, pose: 'idle', expr: t > W0 - 0.25 ? 'shock' : 'neutral', mouth: tr > 0.5 ? 0.7 : 0, at: tr > 0.5 ? 'cam' : null, headPitch: tr > 0.5 ? 0 : 0.35, browLift: tr > 0.5 ? 1 : 0.3, react: [[W0, 'take', { k: 0.8 }]], ...(t > W0 - 0.28 && t < W0 - 0.12 ? { blink: 1 } : {}) });
      if (tr < 0.5) { holdBoth(youS, comicOpen, { f: 0.4, dy: -0.62, rx: -0.75, w: 0.24, yaw: PI });
        const sp = 1.2 + 6 * sstep(F0, 33.8, t), ph = (t - F0) * sp; if (t > F0) { const k = ph % 1; pageP.visible = true; pageP.position.copy(comicOpen.position); pageP.quaternion.copy(comicOpen.quaternion); pageP.rotateY(-PI * k); pageP.scale.setScalar(1); } }
      else { holdBoth(youS, comicP, { f: 0.42, dy: -0.48, rx: 0, w: 0.16, toFace: true }); comicP.scale.setScalar(1.15); }
      if (t > W0) spr('wow', headW(youS).add(V(0.45, 0.42, 0.2)), 0.42 * popK(t, W0 + 0.03, 0.2), { top: true, rot: -0.1 });
      ST.top.visible = false; studyLife(c, t); c.key(tr < 0.5 ? comicOpen : comicP); },
  };

  // ================================================================ the live stream of the chairs (26/3/2025)
  const liveLife = (c, t, o = {}) => { LV.spots.forEach((s, i) => { s.material.uniforms.opacity.value = 0.065 + 0.01 * Math.sin(t * 1.3 + i); }); LV.key.intensity = 0;
    const on = o.tally ?? 1; LV.tally.material.color.set(on ? '#ff2a2a' : '#3a0a0a').multiplyScalar(on ? 1.4 + 0.3 * Math.sin(t * 6) : 1); LV.tallyS.visible = on > 0;
    liveClock(36.15, 37.7, t); };
  const techsAt = (t, o = {}) => { guy(tA, t, 'live', -2.75, 9.15, { yaw: 0.35, pose: 'idle', expr: o.yawn ? 'tired' : 'bored', mouth: o.yawn ? 0.9 : 0, at: o.at || W3('live', 0.5, 1.3, 9.0), react: o.yawnT ? [[o.yawnT, 'slump', { k: 0.5 }]] : [] });
    if (o.yawn) { blendReach(tA, -1, front(tA, 0.3, 0.05, -0.2), o.yawn, { toFace: true }); blendReach(tA, 1, headW(tA).add(V(0.25, 0.55, 0)), o.yawn * 0.8, { pole: [1, 0.3, 0] }); }
    guy(tB, t, 'live', -3.55, 7.75, { y: seatY(tB, 0.6), sit: 1, yaw: 0.9, pose: 'idle', expr: 'tired', mouth: 0.15, blink: 1, headPitch: 0.5, headRoll: 0.35 + 0.03 * Math.sin(t * 1.2), lean: 0.25 });
    for (let i = 0; i < 3; i++) { const a = ((t * 0.45 + i / 3) % 1); spr('zzz', headW(tB).add(V(0.25 + 0.25 * a, 0.35 + 0.5 * a, 0.1)), 0.14 + 0.1 * a, { op: Math.sin(PI * a), top: false, rot: 0.2 * Math.sin(t + i) }); }
    place(pizzaP, W3('live', -2.95, 0.78, 9.55), 0.2); };
  // chairs! (34.81 - 36.09): a high oblique crane forward over the live camera, its tally lights up «EN DIRECTO» (live); the
  // 27 empty chairs in their pools of light; the card
  shots.chairs = { set: 'live', dof: 'auto', hand: 0.004, cap: 0.85, focus: () => W3('live', 0.6, 0.8, -1.5),
    cam: cam((c) => { const u = sstep(34.81, 36.09, c.t); return { pos: W3('live', lerp(2.3, 2.05, u), lerp(2.15, 1.95, u), lerp(12.8, 11.9, u)), look: W3('live', lerp(0.95, 0.85, u), lerp(0.78, 0.72, u), 0.0), fov: 32, roll: 0.02 }; }),
    act: (c) => { const t = c.t, L0 = c.mark('live', 34.85);
      liveLife(c, t, { tally: t >= L0 ? 1 : 0 }); if (t > L0 && t < L0 + 0.4) spr('glow', LV.tally.getWorldPosition(V()), 0.6 * (1 - (t - L0) / 0.4), { add: true, col: '#ff3a3a' });
      techsAt(t); c.key(LV.tally); },
  };
  // clock (36.09 - 38.51): the monitor's live clock runs (clock) from 0:00 to 5:27; the camera pans off it to the crew: a yawn
  // (yawn), one asleep on a light case, the pizza
  shots.clock = { set: 'live', dof: 'auto', hand: 0.004, cap: 0.85, get focus() { return NOW < 37.0 ? LV.monG.getWorldPosition(V()) : headW(tA); },
    cam: cam((c) => { const t = c.t, p = sstep(36.95, 37.55, t), u = sstep(36.09, 38.51, t); return { pos: W3('live', lerp(-2.3, -1.9, p) + 0.05 * u, lerp(1.32, 2.2, p), lerp(12.45, 12.8, p)), look: W3('live', lerp(-2.45, -2.95, p), lerp(1.25, 1.05, p), lerp(10.45, 8.5, p)), fov: lerp(44, 42, p), roll: 0.01 }; }),
    act: (c) => { const t = c.t, C0 = c.mark('clock', 36.15), Y0 = c.mark('yawn', 37.4), yw = pulse(t, Y0 - 0.1, Y0 + 0.75, 0.15);
      liveLife(c, t); techsAt(t, { yawn: yw, at: t < 37.2 ? W3('live', 0.5, 1.3, 9.0) : W3('live', -1.9, 2.2, 12.8) }); c.key(LV.monG); },
  };
  // chairs2 (38.51 - 41.18): at floor level behind the row: the backs of the empty chairs slide past; the last one, «DOWNEY JR.»:
  // you, in a black suit, walk in and sit down (sit), cross your legs and look back at the camera over your shoulder
  const LAST = LV.last.position, LYAW = LV.last.rotation.y, LB2 = V(-Math.sin(LYAW), 0, -Math.cos(LYAW));
  const CW = (t) => walkPath(t, [[38.55, 7.2, 4.2], [40.25, LAST.x + 0.55 * Math.sin(LYAW), LAST.z + 0.55 * Math.cos(LYAW)], [40.4, LAST.x + 0.5 * Math.sin(LYAW), LAST.z + 0.5 * Math.cos(LYAW)]], { face: LYAW + PI });
  const TY0 = (() => { const y = CW(39.95).yaw; return LYAW + (((y - LYAW) % (2 * PI)) + 2 * PI) % (2 * PI); })(); // the turn to sit runs down from here to LYAW (past the camera)
  const TGc = V(Math.cos(1.05), 0, Math.sin(1.05)), SDc = TGc.clone().addScaledVector(LB2, -TGc.dot(LB2)).normalize();
  const PB0 = LB2.clone().multiplyScalar(3.0).addScaledVector(TGc, 2.0), PH0 = Math.atan2(PB0.dot(SDc), PB0.dot(LB2)), PR0 = Math.hypot(PB0.dot(SDc), PB0.dot(LB2));
  const orbitC = (v) => { const ph = lerp(PH0, 2.2, v), r = lerp(PR0, 2.75, v); return LB2.clone().multiplyScalar(Math.cos(ph) * r).addScaledVector(SDc, Math.sin(ph) * r); };
  shots.chairs2 = { set: 'live', dof: 'auto', hand: 0.004, cap: 0.85, motionBlur: 0.006, get focus() { return NOW < 39.4 ? W3('live', 6.5, 0.9, -1.5) : headW(youC); },
    cam: cam((c) => { const t = c.t, u = sstep(38.51, 40.4, t), v = sstep(40.25, 41.18, t);
      const PA = V(LAST.x, 0, LAST.z).addScaledVector(LB2, 2.6).addScaledVector(TGc, -2.0), PB = V(LAST.x, 0, LAST.z).add(PB0), D = orbitC(v).sub(PB0);
      const LA = V(LAST.x, 1.0, LAST.z).addScaledVector(TGc, -0.2), LBk = V(LAST.x, 1.2, LAST.z), w = CW(Math.min(t, 40.3)), k = sstep(38.7, 39.1, t) * (1 - sstep(39.9, 40.45, t));
      const Lx = lerp(lerp(LA.x, LBk.x, u), w.x, 0.85 * k), Lz = lerp(lerp(LA.z, LBk.z, u), w.z, 0.85 * k);
      return { pos: W3('live', lerp(PA.x, PB.x, u) + D.x, lerp(0.7, 1.35, u) - 0.2 * v, lerp(PA.z, PB.z, u) + D.z), look: W3('live', Lx, lerp(1.0, 1.2, u) - 0.05 * v, Lz), fov: 44, roll: 0.03 * (1 - u) }; }),
    act: (c) => { const t = c.t, S0 = c.mark('sit', 40.61), sk = sstep(S0 - 0.3, S0, t), lk = sstep(40.75, 41.0, t), w = CW(t);
      guy(youC, t, 'live', sk > 0 ? lerp(w.x, LAST.x, sk) : null, sk > 0 ? lerp(w.z, LAST.z, sk) : null, { walk: sk > 0 ? undefined : w, yaw: t > 39.95 ? lerp(TY0, LYAW, sstep(39.95, 40.5, t)) : undefined, y: sk > 0 ? lerp(0, seatY(youC, 0.72), sk) : 0, sit: sk, pose: 'idle', expr: lk > 0.5 ? 'smirk' : 'neutral', at: lk > 0.5 ? 'cam' : null, headYaw: 0 });
      if (sk >= 1) { const L = youC.legs.find((l) => l.pivot.position.x < 0) || youC.legs[0]; L.pivot.rotation.x -= 0.35 * lk; L.pivot.rotation.z = -0.35 * lk; L.knee.rotation.x -= 0.4 * lk; }
      liveLife(c, t); c.key(LV.last.userData.back); },
  };

  // ================================================================ Pinewood, 2025: the rain, the hangar, the obsidian hall
  const pineLife = (c, t, o = {}) => { for (let i = 0; i < (o.rain ?? 90); i++) { const x = -9 + 18 * hash(i, 1), z = 10.6 + 14 * hash(i, 2), y = 9 - ((t * 11 + hash(i, 3) * 9) % 9), P0 = W3('pine', x, y, z);
      const k = o.cam ? clamp01((P0.distanceTo(o.cam) - 1.3) / 2.2) : 1; if (k <= 0) continue; spr('rain', P0, 0.9 * (0.6 + 0.4 * k), { op: 0.55 * k }); }
    PW.puddles.forEach((p, i) => { const a = (t * 1.3 + hash(i, 6)) % 1; spr('glow', p.getWorldPosition(V()).add(V(0.2 * Math.sin(i), 0.02, 0)), 0.1 + 0.4 * a, { op: 0.25 * (1 - a), col: '#c8d8ff' }); });
    PW.flames.forEach((f, i) => { for (let k = 0; k < 3; k++) spr('flame', W3('pine', f.x + 0.12 * Math.sin(t * 7 + k * 2 + i), f.y + 0.15 * k + 0.05 * Math.sin(t * 11 + k), f.z), 0.75 - 0.15 * k + 0.08 * Math.sin(t * 9 + i + k), { add: true, op: 0.85 }); });
    PW.rose.material.opacity = 0.92; c.flicker(PW.rose.material, 0.15, 3); PW.arm.rotation.y = 0.3 * Math.sin(t * 0.3); PW.arm.rotation.z = 0.06 * Math.sin(t * 0.4);
    steam(t, PW.pot.getWorldPosition(V()).add(V(0.32, 0.32, 0)), { n: 4, h: 0.35, s: 0.15, op: 0.5 });
    // the crew in raincoats under umbrellas, the golf cart
    const wx = -6 + ((t * 0.9) % 14); guy(rA, t, 'pine', wx, 14.5, { yaw: PI / 2, pose: 'idle', walk: 1, expr: 'neutral' }); inHand(rA, -1, UMB[0], { rot: [0, 0, 0], off: [0, 0.0, 0] }); reach(rA, -1, front(rA, 0.25, 0.1, -0.35), {});
    guy(rB, t, 'pine', 3.6, 14.2, { yaw: -0.8, pose: 'idle', expr: 'neutral', mouth: 'babble', at: W3('pine', 5, 1.4, 16) }); reach(rB, 1, front(rB, 0.22, -0.12, -0.3), {}); inHand(rB, 1, UMB[1], {});
    c.sway(UMB[0], 0.05, 0.6); };
  const heroesAt = (t, o = {}) => { const L = o.laugh ?? [];
    [[heroA, 6.4, 2.4], [heroB, 7.2, 2.9], [heroC, 6.4, 3.9]].forEach(([h, x, z], i) => { const lg = L.some((tt) => t > tt && t < tt + 1.0);
      guy(h, t, 'pine', x, z, { yaw: yawTo(x, z, 5.6, 3.1), pose: 'idle', expr: lg ? 'happy' : 'smirk', mouth: lg ? 0.6 + 0.25 * Math.abs(Math.sin(t * 16 + i)) : 'babble', talk: 0.5, at: headW([heroA, heroB, heroC][(i + 1) % 3]), react: L.map((tt) => [tt + 0.05 * i, 'laugh', { k: 0.7, dur: 0.9 }]) });
      if (o.ha && lg) { const tt = L.find((x0) => t > x0 && t < x0 + 1.0) + 0.08 * i; if (t > tt) spr('ha', headW(h).add(V(-0.25, 0.5 + 0.1 * Math.sin(t * 9 + i), 0.15 * (i - 1))), 0.42 * popK(t, tt, 0.18) * (1 - sstep(tt + 0.75, tt + 0.95, t)), { top: true, rot: 0.15 * (i - 1) }); } });
    inHand(heroA, 1, heliA, { off: [0.05, -0.05, -0.08] }); reach(heroA, 1, front(heroA, 0.15, -0.32, -0.85), { pole: [1, -1, 0] }); place(heliA, front(heroA, 0.12, -0.36, -0.78), heroA.root.rotation.y);
    holdIn(heroB, teacupP, -1, { f: 0.36, dy: -0.75, r: 0.2 }); };
  // set! (41.18 - 44.38): a crane in through the open gate, from the rain to the script table: the red stamp comes down and
  // prints «NOMBRE FALSO» over the crossed-out names (stamp); the card
  const SET = { A: { pos: [-1.0, 5.6, 21.5], look: [-1.3, 1.6, 6.0], fov: 46, roll: 0.03 }, B: { pos: [-1.25, 2.15, 8.7], look: [-1.5, 1.0, 6.4], fov: 44, roll: -0.02 } };
  shots.set = { set: 'pine', dof: 'auto', hand: 0.004, cap: 0.85, get focus() { return NOW < 42.8 ? W3('pine', -1.3, 1.4, 8) : PW.pageM.getWorldPosition(V()); },
    cam: cam((c) => mv2('pine', SET.A, SET.B, sstep(41.18, 43.55, c.t))),
    act: (c) => { const t = c.t, S0 = c.mark('stamp', 43.6), dn = sstep(43.25, S0, t), up = sstep(S0 + 0.15, S0 + 0.55, t), pg = PW.pageM.getWorldPosition(V());
      pageDraw(t >= S0 ? 1 : 0);
      guy(tC, t, 'pine', -1.65, 5.85, { yaw: 0.1, pose: 'idle', expr: t > S0 ? 'smirk' : 'neutral', at: pg, headPitch: 0.25 });
      const sp = pg.clone().add(V(0.06, 0.03 + 0.35 * (1 - dn) + 0.3 * up, -0.02)); place(stampP, sp, 0.3); reach(tC, -1, sp.clone().add(V(0, 0.2, 0)), { pole: [-1, -0.5, 0] });
      if (t > S0 && t < S0 + 0.4) { spr('pum', pg.clone().add(V(0.18, 0.2, 0)), 0.32 * popK(t, S0, 0.12), { top: true }); c.shake = 0.008 * (1 - (t - S0) / 0.4); }
      pineLife(c, t, { cam: mv2('pine', SET.A, SET.B, sstep(41.18, 43.55, t)).pos }); heroesAt(t); guy(youH, t, 'pine', -2.6, 2.2, { y: seatY(youH, 0.48), sit: 1, yaw: 1.48, pose: 'idle', expr: 'neutral' }); hoodState(youH, 0); HAIR.get(youH).g.visible = false; BEARD.get(youH).visible = false; youH.face.visible = false;
      c.key(PW.pageM); },
  };
  // alone (44.38 - 46.06): through your mask (mask_in): the two slits frame the heroes laughing round the teapot; a breath
  const villainSit = (t, o = {}) => { guy(youH, t, 'pine', -2.6, 2.2, { y: seatY(youH, 0.48), sit: 1, yaw: 1.48, pose: 'idle', expr: 'neutral', at: W3('pine', 6.7, 1.6, 3.1), headPitch: o.pitch || 0, ...o.g });
    hoodState(youH, 0); HAIR.get(youH).g.visible = false; for (const m of BEARD.get(youH).userData.moustache) m.visible = false; BEARD.get(youH).visible = false; youH.face.visible = false; slits(VG.get(youH).mask, 0.5); };
  shots.alone = { set: 'pine', dof: 0, hand: 'operator', cap: 0.85, focus: () => W3('pine', 6.6, 1.6, 3.1),
    cam: cam((c) => { const t = c.t, b = 0.02 * Math.sin((t - 44.38) * 3.2); return { pos: W3('pine', -2.15, 1.47 + b, 2.24), look: W3('pine', 6.4, 1.33 + b * 3, 3.14), fov: 36, roll: 0.02 * Math.sin(t * 1.3) }; }),
    act: (c) => { const t = c.t, M0 = c.mark('mask_in', 44.385); villainSit(t); youH.head.visible = false; youH.root.visible = false; PW.pool.visible = false;
      heroesAt(t, { laugh: [44.6, 45.4] }); pineLife(c, t, { rain: 30 }); c.key(heroB.head); },
  };
  // alone2 (46.06 - 48.62): very wide: you alone on a folding chair on the left, the mask on, the cup of tea you cannot drink; far
  // right, the three heroes laughing; between you, empty floor and a pool of light; you raise a hand to wave... and lower it (wave_down)
  const A2 = (t) => { const u = sstep(46.06, 48.62, t); return { pos: W3('pine', lerp(-10.3, -10.4, u), lerp(1.62, 1.6, u), lerp(4.45, 4.1, u)), look: W3('pine', -0.5, 1.33, 2.62), fov: 30, roll: 0.01 }; };
  shots.alone2 = { set: 'pine', dof: 'auto', hand: 0.003, cap: 0.85, get focus() { return NOW > 46.5 && NOW < 47.55 ? W3('pine', 6.7, 1.6, 3.1) : headW(youH); },
    cam: cam((c) => A2(c.t)),
    act: (c) => { const t = c.t, D0 = c.mark('wave_down', 48.06), up = sstep(47.0, 47.35, t) * (1 - sstep(D0 - 0.05, D0 + 0.3, t)), away = sstep(D0 + 0.05, D0 + 0.45, t);
      villainSit(t, { pitch: 0.14 * sstep(D0, D0 + 0.4, t), g: away > 0 ? { yaw: 1.48 - 1.15 * sstep(D0 + 0.05, D0 + 0.55, t), at: A2(t).pos.clone().lerp(W3('pine', 6.7, 1.4, 3.1), 1 - away).add(V(0, -0.6 * away, 0)) } : {} });
      holdIn(youH, teacupP, 1, { f: 0.34, dy: -0.82, r: 0.16 }); if (up > 0) waveArm(youH, -1, t, up, 0.6 * (1 - sstep(47.6, 47.9, t)));
      PW.light.position.set(-1.2, 2.6, 0.9); PW.light.intensity = 5; PW.light.distance = 5.5; PW.light.color.set('#d8c8ff');
      heroesAt(t, { laugh: [46.4, 47.5], ha: true }); pineLife(c, t, { rain: 40 }); c.key(youH.head); },
  };

  // ================================================================ the multiplex lobby (USA, 18/12/2026) and the menu screens
  const lobbyLife = (c, t, o = {}) => { LB.crowd.update(t, { jump: o.jump ?? 0.1, arms: o.arms ?? 0.25, phones: 0.6 }); LB.bulbs.forEach((b, i) => b.material.color.set(['#ff4a4a', '#ffd84a', '#4ae86a', '#4ab0ff'][(i + Math.floor(t * 3)) % 4]));
    LB.ml.intensity = o.ml ?? 2.2; LB.fill.intensity = 1.6; for (let i = 0; i < 5; i++) { const a = ((t * 0.7 + i / 5) % 1); spr('glow', W3('lobby', -3.0 + 0.3 * Math.sin(i), 1.8 + 0.3 * a, -3.2), 0.18, { op: 0.4 * (1 - a), col: '#fff4c8' }); } };
  const lobbyCast = (t, o = {}) => { const turn = o.turn ?? 99, tk = (i) => sstep(turn + 0.06 * i, turn + 0.3 + 0.06 * i, t);
    [[wC, -0.85, 2.7, 0], [wD, 1.45, 2.5, 1], [wE, -1.75, 1.9, 2], [kidC, 0.35, 3.55, 3]].forEach(([ch, x, z, i]) => { const k = tk(i), y0 = yawTo(x, z, 0.6, 7);
      guy(ch, t, 'lobby', x, z, { yaw: lerp(y0, ch === kidC && o.kidTurn != null ? y0 + o.kidTurn : y0 + (PI - y0 + (i % 2 ? 0.2 : -0.2)) * 1, k), pose: 'idle', expr: k > 0.5 ? 'shock' : 'happy', mouth: k > 0.5 ? 0.5 : 'babble', talk: 0.4, at: k > 0.5 ? W3('lobby', 0, 4.2, -4.8) : (ch === kidC ? 'cam' : headW(kidC)), react: k > 0 ? [[turn + 0.06 * i, 'take', { k: 0.7 }]] : [] }); });
    holdIn(kidC, toyHelm[1], -1, { f: 0.36, dy: -0.72, r: 0.24 }); holdIn(kidC, cMasks[0], 1, { f: 0.36, dy: -0.66, r: 0.22, rx: -0.2, s: 1.1 });
    holdIn(wC, POPS[0], -1, { f: 0.36, dy: -0.8 }); place(cMasks[2], headW(wC).addScaledVector(fwd(wC.root), 0.1).add(V(0, 0.48, 0)), wC.root.rotation.y, { rx: -0.9, s: 1.25 });
    holdIn(wD, toyHelm[2], 1, { f: 0.38, dy: -0.75, r: 0.25 }); holdIn(wD, POPS[1], -1, { f: 0.36, dy: -0.8 }); holdIn(wE, cMasks[3], 1, { f: 0.4, dy: -0.5, r: 0.15, toFace: true, s: 1.2 });
    guy(eA, t, 'lobby', -1.3, -3.75, { yaw: 0, pose: 'idle', expr: o.staff ? 'happy' : 'smirk', mouth: o.staff ? 0.6 : 0, at: 'cam', react: o.staff ? [[o.staff, 'cheer', { k: 1, dur: 1.6 }]] : [] });
    guy(eB, t, 'lobby', 1.6, -3.7, { yaw: -0.1, pose: 'idle', expr: o.staff ? 'happy' : 'neutral', mouth: o.staff ? 0.6 : 0, at: o.staff ? W3('lobby', 0, 4.3, -4.8) : W3('lobby', 0, 1.5, 3), react: o.staff ? [[o.staff + 0.1, 'cheer', { k: 1, dur: 1.6 }]] : [] }); };
  // premiere! (48.62 - 50.54): hand-held among the winter fans with toy helmets, cardboard masks and popcorn; the boy from the
  // living room, two years older, the helmet in one hand and the villain mask in the other; on «Récord» everyone turns to the counter
  shots.premiere = { set: 'lobby', dof: 'auto', hand: 'operator', cap: 0.24, focus: () => headW(kidC),
    cam: cam((c) => { const u = sstep(48.62, 50.54, c.t); return { pos: W3('lobby', lerp(0.95, 0.6, u), 0.98, lerp(6.3, 6.0, u)), look: W3('lobby', 0.3, 0.92, 3.5), fov: 48, roll: -0.02 }; }),
    act: (c) => { const t = c.t; menuDraw(t, t < 50.25 ? 'menu' : 'off'); lobbyCast(t, { turn: 49.87, kidTurn: 0.75 }); lobbyLife(c, t); c.key(toyHelm[1], cMasks[0]); },
  };
  // money (50.54 - 53.47): a low angle pushing in on the menu screens: they go dark together and light up «RÉCORD» with a rising
  // figure (record); the staff throw their arms up; the card
  shots.money = { set: 'lobby', dof: 'auto', hand: 0.004, cap: 0.24, focus: () => W3('lobby', 0, 4.3, -4.8),
    cam: cam((c) => { const u = sstep(50.54, 53.47, c.t); return { pos: W3('lobby', lerp(0.18, 0.2, u), lerp(1.55, 1.5, u), lerp(2.7, 3.8, u)), look: W3('lobby', 0.0, lerp(3.1, 3.0, u), -4.8), fov: lerp(54, 56, u), roll: 0.02 }; }),
    act: (c) => { const t = c.t, R0 = c.mark('record', 50.6), mode = t < R0 ? 'off' : 'rec';
      menuDraw(t, mode, mode === 'rec' ? sstep(R0, 52.6, t) : 0); lobbyCast(t, { turn: 49.0, staff: R0 + 0.25 }); lobbyLife(c, t, { ml: mode === 'off' ? 0.3 : 2.6, arms: t > R0 ? 0.8 : 0.3, jump: t > R0 ? 0.7 : 0.1 });
      if (t > R0) for (let i = 0; i < 5; i++) { const tt = R0 + 0.07 * i; if (t > tt && t < tt + 0.35) spr('ding', W3('lobby', LB.menu[i].x + 0.5, 4.9, -4.6), 0.4 * popK(t, tt, 0.12), { top: true }); }
      c.key(...LB.menu.map((m) => m.m)); },
  };

  // ================================================================ Madrid (17/12/2026), a winter morning, the queue round the block
  // spain (53.47 - 54.39): a lateral track along the queue under the Christmas lights; the red bus slides past below; the boy with
  // the cardboard villain pushes it up onto his forehead and high-fives his friend (hifive); the card
  shots.spain = { set: 'madrid', dof: 'auto', hand: 0.004, cap: 0.24, focus: () => headW(wA),
    cam: cam((c) => { const u = sstep(53.47, 54.39, c.t); return { pos: W3('madrid', lerp(-1.3, -0.45, u), 0.95, 3.5), look: W3('madrid', lerp(-0.8, -0.62, u), 1.9, -1.3), fov: 50, roll: 0 }; }),
    act: (c) => { const t = c.t, H0 = c.mark('hifive', 53.7), up = sstep(53.5, 53.66, t), hf = pulse(t, H0 - 0.12, H0 + 0.25, 0.08);
      guy(wA, t, 'madrid', -1.05, -1.25, { yaw: 0.9, pose: 'idle', expr: 'happy', mouth: 0.5, at: headW(wB), react: [[H0, 'cheer', { k: 0.6 }]] });
      guy(wB, t, 'madrid', -0.35, -1.15, { yaw: -0.9, pose: 'idle', expr: 'happy', mouth: 0.5, at: headW(wA), react: [[H0, 'cheer', { k: 0.6 }]] });
      const mp = facePose(wA, { pos: V(0, lerp(0, 0.5, up), lerp(0.46, 0.3, up)), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.9 * up, 0, 0)) }); cMasks[1].visible = true; cMasks[1].position.copy(mp.p); cMasks[1].quaternion.copy(mp.q); cMasks[1].scale.setScalar(2.0 * wA.root.scale.x); cMasks[1].children[1].visible = false;
      if (up < 1) blendReach(wA, 1, mp.p.clone().addScaledVector(rightOf(wA.root), -0.15), pulse(t, 53.45, 53.7, 0.08), { toFace: true });
      const mid = headW(wA).lerp(headW(wB), 0.5).add(V(0, 0.32, 0)); blendReach(wA, -1, mid, hf, { pole: [-1, 0, 0] }); blendReach(wB, 1, mid, hf, { pole: [1, 0, 0] });
      if (t > H0 && t < H0 + 0.35) spr('star', mid.clone().add(V(0, 0.1, 0.1)), 0.3 * popK(t, H0, 0.1), { top: true });
      [[wC, -2.5, -1.45, 0.2], [wD, 0.3, -1.6, -0.3], [wE, 1.4, -1.5, 0.1]].forEach(([ch, x, z, y]) => guy(ch, t, 'madrid', x, z, { yaw: y, pose: 'idle', expr: 'happy', mouth: 'babble', talk: 0.4, at: headW(wA) }));
      guy(vend, t, 'madrid', -7.4, 1.55, { yaw: 0.3, pose: 'idle', expr: 'happy', at: headW(wA) });
      MD.crowd.update(t, { jump: 0.05, arms: 0.15, phones: 0.3 }); MD.bulbs.forEach((b, i) => b.material.color.set((i + Math.floor(t * 4)) % 5 ? '#fff0b0' : '#ffe0f0').multiplyScalar(1.2 + 0.3 * Math.sin(t * 3 + i)));
      MD.bus.position.copy(W3('madrid', -14 + 26 * sstep(53.4, 54.5, t), 0, 9.6)); MD.pigeons.forEach((p, i) => c.bob(p, 0.02, 1.3 + 0.2 * i)); steam(t, W3('madrid', MD.smoke.x, MD.smoke.y, MD.smoke.z), { n: 5, h: 0.8, s: 0.35, op: 0.5 });
      c.key(cMasks[1]); },
  };

  // ================================================================ the anniversary talk (2023)
  // end! (54.39 - 56.23): a two-shot in the leather armchairs, a gentle hand-held: the director of Iron Man laughs remembering it and
  // points at the boss (laugh); the boss nods and covers his face; the card
  shots.end = { set: 'talk', dof: 'auto', hand: 0.005, cap: 0.24, focus: () => headW(fav),
    cam: cam((c) => { const u = sstep(54.39, 56.23, c.t); return { pos: W3('talk', lerp(-0.6, -0.45, u), 1.65, lerp(5.0, 4.6, u)), look: W3('talk', 0.0, 1.35, 0.0), fov: 44, roll: 0.01 }; }),
    act: (c) => { const t = c.t, L0 = c.mark('laugh', 54.5), pt = sstep(54.75, 55.0, t) * (1 - sstep(55.9, 56.1, t)), cv = sstep(55.2, 55.5, t);
      prodLook('talk');
      guy(fav, t, 'talk', -0.62, 0.05, { y: seatY(fav, 0.7), sit: 1, yaw: 0.55, pose: 'idle', expr: 'happy', mouth: 0.55 + 0.25 * Math.abs(Math.sin(t * 14)), at: headW(prod), react: [[L0, 'laugh', { k: 0.9, dur: 1.2 }]] });
      guy(prod, t, 'talk', 0.62, 0.05, { y: seatY(prod, 0.7), sit: 1, yaw: -0.55, pose: 'idle', expr: cv > 0.5 ? 'happy' : 'smirk', mouth: cv > 0.5 ? 0.4 : 0, at: headW(fav), react: [[54.9, 'nod', { k: 0.6 }], [55.2, 'laugh', { k: 0.5, dur: 0.9 }]] });
      pointAt(fav, 1, headW(prod), pt, { ext: 0.62 }); handsToFace(prod, cv);
      if (t > L0) spr('ha', headW(fav).add(V(0.34, 0.12, 0.3)), 0.26 * popK(t, L0 + 0.1, 0.2) * (1 - sstep(55.6, 55.9, t)), { top: true, rot: 0.15 });
      TK.key.intensity = 2.2; c.flicker(TK.key, 0.04, 2); c.sway(TK.curt, 0.01, 0.2, 'y'); },
  };

  // ================================================================ the meeting room of 2004
  const roomLife = (c, t) => { RM.tubes.forEach((ts, i) => { const k = i === 1 ? (Math.sin(t * 37) > 0.75 || (t % 1.7) < 0.08 ? 0.25 : 1) : 1; ts.forEach((tb) => tb.material.color.set('#f4fff4').multiplyScalar(k * 1.1)); }); RM.tl.intensity = 2.4; c.flicker(RM.tl, 0.08, 11);
    RM.clkH[0].rotation.z = -1.0 - t * 0.01; RM.clkH[1].rotation.z = -t * 0.1; c.sway(RM.blinds, 0.015, 0.4, 'x'); RM.dvL.material.color.set(Math.sin(t * 4) > 0 ? '#ff2a2a' : '#5a0a0a'); };
  const roomCast = (t, o = {}) => {
    sitAt(exM, t, 'room', [-0.55, 0.85], 0.51, { yaw: PI, expr: o.mExpr || 'neutral', mouth: o.mMouth ?? 0, at: o.mAt || headW(you04) }); place(pdaP, front(exM, 0.35, 0.15, -0.7), exM.root.rotation.y, { rx: -1.0 }); reach(exM, -1, pdaP.position.clone(), {});
    guy(exW, t, 'room', 1.25, -0.75, { yaw: yawTo(1.25, -0.75, 0.2, -0.6), pose: 'idle', expr: o.wExpr || 'smirk', mouth: o.wMouth ?? 0, at: o.wAt || headW(you04) }); holdIn(exW, folderP, 1, { f: 0.34, dy: -0.78, r: 0.16, rx: -0.3 }); };
  // end2 (56.23 - 57.63): a crane down from the fluorescent: the door («REUNIÓN · 11:00») opens (door) and you, young, come in with a
  // coffee; the chip «AÑOS ANTES DE IRON MAN»
  const YW = (t) => walkPath(t, [[56.42, -1.86, -3.15], [57.7, -1.45, -1.35]], {});
  shots.end2 = { set: 'room', dof: 'auto', hand: 0.004, cap: 0.24, focus: () => headW(you04),
    cam: cam((c) => { const u = sstep(56.23, 57.63, c.t); return { pos: W3('room', lerp(1.55, 1.45, u), lerp(2.85, 1.75, u), lerp(1.9, 2.2, u)), look: W3('room', lerp(-1.6, -1.4, u), lerp(1.6, 1.4, u), lerp(-2.0, -1.6, u)), fov: lerp(50, 48, u), roll: 0.02 * (1 - u) }; }),
    act: (c) => { const t = c.t, D0 = c.mark('door', 56.3), op = sstep(D0, D0 + 0.35, t); RM.door.rotation.y = -1.45 * op;
      guy(you04, t, 'room', null, null, { walk: YW(t), pose: 'idle', expr: 'happy', mouth: 0, at: headW(exM) }); holdIn(you04, coffeeP, -1, { f: 0.4, dy: -0.72, r: 0.22 }); steam(t, coffeeP.position.clone().add(V(0, 0.16, 0)), { n: 3, h: 0.2, s: 0.08, op: 0.4 });
      roomCast(t, { mAt: headW(you04), wAt: headW(you04) }); roomLife(c, t); c.key(RM.door); },
  };
  // end3 (57.63 - 60.40): over the executive's shoulder, a slow push to the corkboard: you sit facing them; behind you the pencil
  // sketch of the faceted mask; on «Doom» she taps the sketch with her pen (tap) and you raise your eyebrows
  shots.end3 = { set: 'room', dof: 'auto', hand: 0.003, cap: 0.24, get focus() { return NOW < 59.6 ? headW(you04) : RM.sketch.getWorldPosition(V()); },
    cam: cam((c) => { const u = sstep(57.63, 60.4, c.t); return { pos: W3('room', lerp(0.2, 0.3, u), lerp(1.7, 1.65, u), lerp(3.6, 3.2, u)), look: W3('room', 0.5, 1.36, -1.0), fov: 46, roll: 0 }; }),
    act: (c) => { const t = c.t, T0 = c.mark('tap', 59.91), tp = sstep(59.45, 59.8, t), tap = Math.max(0, Math.sin(PI * clamp01((t - T0 + 0.06) / 0.12))), br = sstep(T0 + 0.0, T0 + 0.1, t), sk = popK(t, T0, 0.22);
      sitAt(you04, t, 'room', [0.05, -0.85], 0.51, { yaw: 0, expr: br > 0.5 ? 'shock' : 'neutral', mouth: t < 59.3 ? 'babble' : br > 0.5 ? 0.3 : 0, talk: 0.7, at: br > 0.2 ? RM.sketch.getWorldPosition(V()) : t < 59.3 ? headW(exW) : headW(exM), browLift: 1.4 * br, react: [[57.9, 'nod', { k: 0.4 }], [T0 + 0.02, 'take', { k: 0.5 }]] });
      if (t > T0) { RM.sketch.scale.setScalar(1 + 0.45 * sk); RM.sketch.material.emissive.setScalar(0.45 * (1 - sstep(T0 + 0.25, T0 + 0.5, t))); }
      place(coffeeP, W3('room', 0.35, 0.77, -0.55), 0); if (t < 59.2) { const gk = 0.5 + 0.5 * Math.sin(t * 6); blendReach(you04, -1, front(you04, 0.42, 0.35, -0.3 - 0.08 * gk), 0.8, {}); blendReach(you04, 1, front(you04, 0.42, -0.3, -0.25 + 0.06 * gk), 0.8, {}); }
      roomCast(t, { wAt: RM.sketch.getWorldPosition(V()), wExpr: 'smirk', mAt: headW(you04) });
      const S = RM.sketch.getWorldPosition(V()).add(V(0.02, 0.06, 0.06)), T = S.clone().add(V(0.0, 0.0, 0.12 + 0.08 * (1 - tap))); blendReach(exW, -1, T, tp, { pole: [-1, -0.4, 0] });
      if (tp > 0) inHand(exW, -1, penP, { rot: [0.6, 0, 0], off: [0, 0.05, 0.05] });
      if (t > T0 && t < T0 + 0.45) { spr('star', S.clone().add(V(0.12, 0.16, 0.12)), 0.28 * popK(t, T0, 0.1) * (1 - sstep(T0 + 0.3, T0 + 0.45, t)), {}); sparkle(t, S.clone().add(V(0, 0, 0.12)), T0, { n: 8, r: 0.3, s: 0.08, dur: 0.45 }); }
      roomLife(c, t); c.key(RM.sketch); },
  };
  // end4 (60.40 - 63.85): your close-up, a fixed camera: you peel the cardboard mask cut from the sketch off the board, hold it up in
  // front of your face with a villain scowl (cardboard) and lower it, laughing, as we cut
  shots.end4 = { set: 'room', dof: 'auto', hand: 0.002, cap: 0.24, focus: () => headW(you04),
    cam: cam((c) => { const u = sstep(60.4, 63.85, c.t); return { pos: W3('room', lerp(0.15, 0.12, u), 1.5, lerp(2.0, 1.8, u)), look: W3('room', 0.08, 1.44, -0.85), fov: 40, roll: 0 }; }),
    act: (c) => { const t = c.t, C0 = c.mark('cardboard', 61.25), grab = sstep(60.55, 60.85, t), up = sstep(60.85, C0, t), dn = sstep(63.25, 63.95, t);
      sitAt(you04, t, 'room', [0.05, -0.85], 0.51, { yaw: 0, expr: dn > 0.2 ? 'happy' : t > C0 ? 'angry' : 'smirk', mouth: dn > 0.3 ? 0.6 + 0.2 * Math.abs(Math.sin(t * 15)) : 0, at: t < 60.85 ? RM.easel.localToWorld(RM.pin.clone()) : 'cam', react: dn > 0 ? [[63.4, 'laugh', { k: 0.6, dur: 0.8 }]] : [] });
      const pin = RM.easel.localToWorld(RM.pin.clone()), F0 = facePose(you04, { pos: V(0, -0.02, 0.5), q: new THREE.Quaternion() }), low = front(you04, 0.5, -0.05, -0.85);
      let P0; if (up <= 0) P0 = pin; else P0 = pin.clone().lerp(F0.p, up); if (dn > 0) P0 = F0.p.clone().lerp(low, dn);
      sketchMask.visible = true; sketchMask.position.copy(P0); if (up > 0) { sketchMask.quaternion.copy(F0.q); } else { sketchMask.quaternion.copy(RM.easel.quaternion); } sketchMask.scale.setScalar(2.0);
      if (grab > 0 || up > 0) blendReach(you04, 1, P0.clone().addScaledVector(rightOf(you04.root), -0.28).add(V(0, -0.05, -0.05)), Math.max(grab, up > 0 ? 1 : 0), { toFace: true, pole: [1, -0.6, 0] });
      if (up > 0.5) blendReach(you04, -1, P0.clone().addScaledVector(rightOf(you04.root), 0.28).add(V(0, -0.05, -0.05)), sstep(61.0, 61.25, t), { toFace: true, pole: [-1, -0.6, 0] });
      roomCast(t, { wAt: headW(you04), mAt: headW(you04) }); roomLife(c, t); c.key(sketchMask); },
  };

  // ================================================================ sets: the light of each place
  const sets = {
    hall: { group: G.hall, env: RIG.night({ practical: '#c8a0ff', moon: false, fog: ['#120c1c', 16, 80], bg: '#0c0812', exposure: 1.55, hemi: ['#8a7aaa', '#1a1424', 1.0], bloom: 0.9, bloomThreshold: 0.8 }) },
    tv: { group: G.tv, env: RIG.screenGlow({ color: '#b8a0ff', side: 1, hemi: ['#7a6a9a', '#1a1218', 0.6], exposure: 1.32, fog: ['#141020', 6, 30], bg: '#141020' }) },
    patio: { group: G.patio, env: RIG.golden({ az: -120, el: 12, fog: ['#f2bf8e', 22, 160], exposure: 1.1 }) },
    study: { group: G.study, env: RIG.interior({ night: true, practical: '#ffd890', exposure: 1.32, fog: ['#1a1420', 6, 30], bg: '#1a1420' }) },
    live: { group: G.live, env: RIG.night({ moon: false, practical: '#fff0dc', fog: ['#060608', 12, 60], bg: '#060608', exposure: 1.5, hemi: ['#5a5a6a', '#0a0a0c', 0.55], bloom: 0.8, bloomThreshold: 0.9 }) },
    pine: { group: G.pine, env: RIG.overcast({ az: 10, el: 30, fog: ['#9aa2ac', 16, 90], exposure: 1.12, hemi: ['#d8dce8', '#4a4a50', 1.1] }) },
    lobby: { group: G.lobby, env: RIG.interior({ practical: '#ffd8a0', az: 20, el: 50, exposure: 1.18, fog: ['#2a1a3a', 12, 40], bg: '#2a1a3a' }) },
    madrid: { group: G.madrid, env: RIG.day({ az: 25, el: 28, warm: 0.8, fog: ['#dce4ec', 30, 200], exposure: 1.06, sky: { top: '#6a9ad8', mid: '#b8d0e8', hor: '#f0e8dc' } }) },
    talk: { group: G.talk, env: RIG.interior({ practical: '#fff0e0', az: -40, el: 35, exposure: 1.14, fog: ['#2a2a30', 6, 30], bg: '#2a2a30' }) },
    room: { group: G.room, env: RIG.interior({ practical: '#f0fff0', az: 80, el: 30, exposure: 1.1, warm: 0.2 }) },
  };

  // «who is who» / «what is false» / where-when: small chips that slide in (DOM, in the cards layer); the POV of the mask
  const TAGS = [
    { html: '2023', t0: 22.2, t1: 24.45, style: 'right:52px; top:84px' },
    { html: 'ESTRENO · 18/12/2026', t0: 48.65, t1: 50.45, style: 'right:52px; top:84px' },
    { html: 'AÑOS ANTES DE IRON MAN', t0: 56.26, t1: 57.55, style: 'left:52px; top:84px' },
  ];
  const tagsAt = (t) => { if (typeof document === 'undefined') return; const L = document.getElementById('scards'); if (!L) return;
    for (const g of TAGS) { if (!g.el) { g.pos = document.createElement('div'); g.pos.className = 'sc-pos'; g.pos.style.cssText = g.style; g.el = document.createElement('div'); g.el.className = 'sc tag'; g.el.innerHTML = g.html; g.pos.appendChild(g.el); L.appendChild(g.pos); }
      const s0 = t - g.t0, out = t - g.t1; if (s0 < 0 || out > 0.2) { g.pos.style.display = 'none'; continue; }
      g.pos.style.display = ''; const k = Math.min(1, s0 / 0.3), b = 1 + 2.9 * Math.pow(k - 1, 3) + 1.9 * Math.pow(k - 1, 2); let op = Math.min(1, s0 / 0.07), tf = `translateX(${((1 - b) * (g.style.startsWith('right') ? 900 : -900)).toFixed(1)}px)`;
      if (out > 0) { const u = out / 0.2; op *= 1 - u; tf += ` translateY(${(-40 * u * u).toFixed(1)}px)`; } g.el.style.transform = tf; g.el.style.opacity = op.toFixed(3); } };
  // the view from inside the mask (alone): the dark faceted inside of the mask lit by the magenta rim of two big slanted almond
  // slits (each ~40 % of the width), and the fog of your breath that comes and goes at the bottom; it breathes a little
  let POV = null, POVF = null;
  const povAt = (t) => { if (typeof document === 'undefined') return; const L = document.getElementById('scards'); if (!L) return;
    if (!POV) { POV = document.createElement('div'); POV.className = 'sc-pos'; POV.style.cssText = 'left:0; top:0; width:1080px; height:1920px; pointer-events:none';
      const SL = `<path d="M24,940 Q285,640 538,780 Q335,1060 24,940 Z" transform="rotate(13 285 860)"/><path d="M1056,940 Q795,640 542,780 Q745,1060 1056,940 Z" transform="rotate(-13 795 860)"/>`, TF = 'translate(0,860) scale(1,2.25) translate(0,-860)';
      const FC = [['0,0 1080,0 540,330', '#1e0e2c'], ['0,0 540,330 0,700', '#170a24'], ['1080,0 1080,700 540,330', '#140820'], ['540,330 0,700 540,1000', '#22102f'], ['540,330 1080,700 540,1000', '#1a0b27'],
        ['0,700 540,1000 0,1400', '#120720'], ['1080,700 1080,1400 540,1000', '#170a25'], ['0,1400 540,1000 540,1920 0,1920', '#1c0c2a'], ['1080,1400 540,1000 540,1920 1080,1920', '#150923']];
      POV.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg"><defs><filter id="pvb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter>
        <radialGradient id="pvfg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f4e8ff" stop-opacity="0.55"/><stop offset="1" stop-color="#f4e8ff" stop-opacity="0"/></radialGradient>
        <mask id="pvm"><rect width="1080" height="1920" fill="white"/><g fill="black" transform="${TF}">${SL}</g></mask></defs>
        <g mask="url(#pvm)">${FC.map(([pt, col]) => `<polygon points="${pt}" fill="${col}" stroke="#3a1a50" stroke-width="5"/>`).join('')}
        <g fill="none" stroke="#ff2ad8" stroke-width="70" opacity="0.38" filter="url(#pvb)" transform="${TF}">${SL}</g>
        <ellipse id="pvf" cx="540" cy="1560" rx="430" ry="260" fill="url(#pvfg)" opacity="0"/></g>
        <g fill="none" stroke="#ff5ae0" stroke-width="7" opacity="0.85" transform="${TF}">${SL}</g></svg>`;
      L.insertBefore(POV, L.firstChild); POVF = POV.querySelector('#pvf'); }
    const on = t >= 44.385 && t < 46.06; POV.style.display = on ? '' : 'none';
    if (on) { const ph = (t - 44.38) * 3.2, b = 1.03 + 0.012 * Math.sin(ph); POV.style.transform = `scale(${b.toFixed(4)})`; POV.style.transformOrigin = '540px 860px'; POVF.setAttribute('opacity', (0.15 + 0.6 * Math.max(0, Math.sin(ph - 0.6))).toFixed(3)); } };

  // ================================================================ frame(t): everything a shot changes is reset here; after(): faces
  const frame = (t) => {
    NOW = t; nSpr = 0; for (const s of sprites) s.visible = false; tagsAt(t); povAt(t);
    for (const p of props) { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.quaternion.identity(); p.scale.setScalar(p.userData.s0 || 1); }
    for (const ch of ALL) { ch.root.scale.setScalar(ch.root.userData.s0); ch.root.rotation.set(0, 0, 0); ch.root.position.set(0, -100, 0); for (const a of ch.arms) { a.finger.visible = false; a.finger.scale.setScalar(1); } ch.head.visible = true; fx(ch, {}); }
    for (const [ch, g] of VG) { g.mask.visible = true; g.hoodPiv.rotation.x = 0; g.hood.visible = true; g.down.visible = false; }
    for (const c of YOUS) { HAIR.get(c).g.visible = true; BEARD.get(c).visible = true; for (const m of BEARD.get(c).userData.moustache) m.visible = true; c.face.visible = true; }
    HAIR.get(youH).g.visible = false; HL.stand.visible = false; RM.door.rotation.y = 0; RM.sketch.scale.setScalar(1); RM.sketch.material.emissive.setScalar(0); PW.light.intensity = 0; ST.chair.rotation.y = 0; ST.top.visible = true; youH.root.visible = true; PW.pool.visible = true;
    for (const L of youC.legs) L.pivot.rotation.z = 0;
  };
  const after = (t) => { for (const ch of ALL) if (ch._xDrawn !== ch.xKey()) { ch._fk2 = null; ch._fk = null; } };

  const dbg = { W3, shots, HL, youH, prod, VG, hoods, maskP, O, C: { youH, youP, youS, youC, you04, prod, susan, fav, kidP, kidC, tA, tB, tC, heroA, heroB, heroC, rA, rB, wA, wB, wC, wD, wE, eA, eB, exW, exM, vend, fA, fB, fC, fD, fE }, K: { toy0: toyHelm[0], toy1: toyHelm[1], glass0: GLASS[0], cover: ST.topM, comicP, comicOpen, tally: LV.tally, mon: LV.monG, last: LV.last, page: PW.pageM, chair: PW.vChair, teacup: teacupP, cm0: cMasks[0], cm1: cMasks[1], sketch: RM.sketch, sketchMask, door: RM.door, easel: RM.easel, stand: HL.stand, lec: HL.lec, big: HL.big, tablet: tabletP, menu2: LB.menu[2].m, marq: MD.marq } };
  return { dbg, sets, shots, cards: CARDS, css: CSS, cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' }, frame, after };
}
