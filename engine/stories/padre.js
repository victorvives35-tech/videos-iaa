// "Padre" (El imperio contraataca, 1980). Sets, cast, shots and cards for videos/padre.txt.
// On the set (Elstree, England, 1979) the actor inside the villain's suit (you: a generic toon giant with a kind face, short
// light brown hair) shouted the fake line of his pages, «¡Obi-Wan mató a tu padre!». Only the boy (a generic toon with
// black curly hair) knew: the director took him aside and showed him a slip of paper. You find out in a cinema in 1980,
// with somebody else's voice: the dubbing actor (a generic older toon with a grey beard) thought the villain was lying,
// and the boy's co-star (the Ford toon of indy.js, in a denim jacket) did not know either. Nobody says «Luke, I am...».
// Nothing from the film is recreated: our villain is a black «cube» helmet with one amber visor slit (no flared helmet, no
// mouth grille, no chest box), padded shoulders, a short cape lined in maroon, a round silver buckle and a wardrobe zip
// at the back; no light swords, no ships, no gantries over a shaft, no cut hand, no open hand held out, no logos, no real
// posters. The cast are generic toons with no likeness. Every gag text uses the channel lettering (Inter Display 900).
// Sets: the Elstree stage (a plywood platform on scaffolding, mats, a giant fan, smoke, arc lamps, the 35 mm camera on its
// dolly), the director's dressing room (bulb mirror, the polaroid), the script office, an English pub, a 1980 cinema
// (hall and lobby), the dubbing booth.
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
const PI = Math.PI;
const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 24) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
const plane = (w, h, mat, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, { cast: false }); m.position.set(x, y, z); return m; };
const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, typeof col === 'string' ? toonMat(col) : col); m.rotation.x = -PI / 2; m.position.set(x, y, z); return m; };
const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006, seg = 18) => { const m = mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.75))), typeof col === 'string' ? toonMat(col) : col); m.position.set(x, y, z); return th ? outline(m, th) : m; };
// a static tube between two points (scaffolding, tripod legs, rails)
const tube = (a, b, r, col, th = 0.004, seg = 8) => { const d = b.clone().sub(a), L = d.length(); const m = cylM(r, r, L, col, 0, 0, 0, th, seg); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
const FONT = '"DejaVu Sans", sans-serif', MONO = '"DejaVu Sans Mono", monospace', CH = '"Inter Display", "DejaVu Sans", sans-serif', HANDF = '"DejaVu Sans", sans-serif';
const wob = (x, hz = 3, d = 0.3) => (x > 0 ? Math.exp(-x / d) * Math.sin(2 * PI * hz * x) : 0);
const popK = (t, t0, d = 0.25) => { const u = clamp01((t - t0) / d); return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 0.35 * Math.sin(u * PI) * (1 - u) * 2 - (1 - u) * (1 - u) * (1 - u); };
const kf = (t, ks) => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const [a, va] = ks[i - 1], [b, vb] = ks[i]; return lerp(va, vb, smooth((t - a) / (b - a))); } return ks[ks.length - 1][1]; };
const lineBetween = (m, a, b) => { m.visible = true; m.position.copy(a).lerp(b, 0.5); m.scale.set(1, Math.max(1e-4, a.distanceTo(b)), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };

// ---------------------------------------------------------------- people (generic toons, no likeness)
const SK = '#f2efe8', HAND = '#f0e2cf', WSK = '#f0d2b4', KSK = '#f6dcc4', MSK = '#e2b48c', DSK = '#9a6844', PSK = '#f4dcc8';
const dress = (top, top2, o = {}) => ({ skin: o.skin || WSK, top, top2, glove: o.glove || HAND, boot: o.boot || '#2a2420', outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', tie: o.tie,
  hair: o.hair, mop: o.mop, mustache: o.mustache, glasses: o.glasses, bob: o.bob, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen || 0.42) : undefined, skirtFlare: o.flare,
  blush: o.blush || '#e8a0a0', hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, shortBeard: o.shortBeard, beard: o.beard, pocket: o.pocket, belt: o.belt, badge: o.badge, cuffs: o.cuffs });
const PAL = {
  // you in the suit: a black quilted costume (texture below), black gloves with cuffs and black boots; the face under the
  // helmet: warm skin, a friendly blush, short light brown hair
  suit: dress('#1c1c22', '#121216', { outfit: 'plain', skin: WSK, mop: '#a8804e', glove: '#1a1a20', boot: '#141418', blush: '#f0a08a', cuffs: '#24242c' }),
  // you in 1980, at the cinema: a mustard knitted jumper with a roll neck, light brown hair
  civ: dress('#c89a3a', '#8a6024', { outfit: 'plain', skin: WSK, mop: '#a8804e', boot: '#3a2a1e', blush: '#f0a08a' }),
  // the boy: black curly hair (curls added below), a beige shooting shirt
  boy: dress('#dccaa0', '#b8a478', { outfit: 'shirt', skin: KSK, mop: '#16110e', button: '#f6eedc', boot: '#6a4a30', blush: '#f0a8a0' }),
  // the director: big glasses, a navy wool cap, a light blue shirt under a khaki vest with pockets (added below), a grey moustache
  dir: dress('#bcd0e2', '#8aa0b8', { outfit: 'shirt', skin: WSK, glasses: '#1e1e22', style: 'beanie', hat: '#34405a', trim: '#262f44', mustache: '#8a8a92', button: '#f4f4f0', boot: '#3a2a20' }),
  // the co-star: the head and hair of the Ford toon of indy.js, here in a denim jacket over a white T-shirt
  ford: dress('#5a7ab0', '#44618e', { outfit: 'shirt', skin: SK, mop: '#4a3220', button: '#d8b04a', boot: '#5a3a22' }),
  // the voice: an older, heavy man, a trimmed grey beard, short grey hair, a burgundy knitted jumper (headphones: a prop)
  jones: dress('#7a2e32', '#5a2024', { outfit: 'plain', skin: DSK, shortBeard: '#c8c8cc', mop: '#9a9aa0', boot: '#2a2420', blush: '#b8705a' }),
  // the wardrobe assistant: a bob, a red cardigan, a tape measure round the neck (added below)
  ayud: dress('#b8384a', '#8a2a38', { outfit: 'hoodie', skin: KSK, bob: '#c8903a', boot: '#3a2a2a', skirt: '#4a4a5a', skirtLen: 0.4 }),
  // the camera operator: a moustache, a polo neck, long sideburns (1979)
  camop: dress('#2e3e52', '#223042', { outfit: 'plain', skin: WSK, mop: '#5a3a22', mustache: '#5a3a22', boot: '#3a2a1e' }),
  // the clapper loader: a cap, an orange T-shirt
  claq: dress('#e8823a', '#c86a2a', { outfit: 'plain', skin: KSK, mop: '#c8903a', style: 'cap', hat: '#2a4a8a', trim: '#1e3a6a' }),
  // the typist: a feathered bob, a pink blouse with a bow, glasses on a chain
  typist: dress('#f0a0b4', '#d8809a', { outfit: 'shirt', skin: PSK, bob: '#7a4224', glasses: '#8a3a5a', skirt: '#6a4a3a', skirtLen: 0.42, button: '#ffffff' }),
  // the production assistants: a man with a moustache and a tank-top, a woman with a perm and big glasses
  off1: dress('#e8dcc0', '#c8b890', { outfit: 'shirt', skin: MSK, mop: '#3a2a1e', mustache: '#3a2a1e', button: '#ffffff' }),
  off2: dress('#6aa0c8', '#4a80a8', { outfit: 'shirt', skin: KSK, bob: '#5a3220', glasses: '#2a2a2a', skirt: '#2a3a5a', skirtLen: 0.42 }),
  // the runner: young, a striped ringer T-shirt, a mop of hair
  runner: dress('#f4f0e4', '#e83a3a', { outfit: 'plain', skin: KSK, mop: '#8a5a2a', boot: '#f0f0ea' }),
  // the barman: a white shirt, a waistcoat (suit), side whiskers
  barman: dress('#3a2a22', '#2a1e18', { outfit: 'suit', tie: '#8a2a2a', skin: WSK, hair: '#6a5a4a', mustache: '#6a5a4a' }),
  // a darts player at the pub: a flat cap, a green jumper
  darts: dress('#4a6a3a', '#3a5430', { outfit: 'plain', skin: MSK, style: 'flatcap', hat: '#6a5a44', trim: '#4a3e2e', mustache: '#3a2a1e' }),
  // the cinema: the lady behind you (a perm, big glasses, shoulder pads: a padded blazer), her husband (a moustache, a wide collar)
  lady: dress('#d84a7a', '#a8305a', { outfit: 'suit', tie: '#f4e8f0', skin: PSK, bob: '#c8783a', glasses: '#c83a6a', blush: '#f0a0b0' }),
  hub: dress('#8a6a3a', '#6a5028', { outfit: 'shirt', skin: MSK, mop: '#2a1e14', mustache: '#2a1e14', button: '#f4e8c8' }),
  // the dubbing engineer: headphones on his neck, a checked shirt, a beard
  tech: dress('#5a8a6a', '#3a6a4a', { outfit: 'shirt', skin: WSK, mop: '#6a4a2a', shortBeard: '#6a4a2a', glasses: '#2a2a2a' }),
  // the usherette in the lobby: a red uniform, a pillbox cap
  usher: dress('#c8323a', '#9a222a', { outfit: 'uniform', skin: KSK, bob: '#2a1a14', style: 'cap', hat: '#c8323a', trim: '#8a1a22', belt: '#1a1a1a', badge: '#e8c040' }),
};

// ---------------------------------------------------------------- cards
const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 50%; }
.sc.loc { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; transform-origin: 0 50%; }
.sc.loc i { font-style: normal; background: #ffb43a; border: 7px solid #111; border-radius: 24px; padding: 12px 26px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); }
.sc.loc i.sm { font-size: 42px; padding: 10px 22px 6px; border-width: 6px; }
.sc.loc i.rd { background: #ff5a4a; color: #fff; }
.sc.loc b { font: 900 120px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 20px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc.loc b.xxs { font-size: 68px; -webkit-text-stroke-width: 14px; letter-spacing: -1px; }
.sc.loc u { text-decoration: none; display: inline-block; background: #111; color: #ffb43a; border-radius: 16px; padding: 9px 20px 7px; font: 800 36px/1 'Inter Display'; transform: rotate(-2deg); box-shadow: 0 7px 0 rgba(0,0,0,.3); }
.sc.title { text-align: center; }
.sc.title .tt { font: 900 104px/0.92 'Inter Display'; color: #fff; -webkit-text-stroke: 18px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 12px 0 rgba(0,0,0,.35); }
.sc.title .tt b { display: inline-block; color: #ffb43a; font-size: 122px; margin-top: 4px; -webkit-text-stroke-width: 21px; }
.sc.title .yr { display: inline-block; background: #e8323a; color: #fff; border: 7px solid #111; border-radius: 24px; padding: 8px 30px 6px; font: 900 60px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.35); transform: rotate(-3deg); margin-top: 14px; }
.sc.quote { text-align: center; }
.sc.quote .q { display: inline-block; background: #fffaf0; border: 8px solid #111; border-radius: 34px; padding: 24px 38px 20px; box-shadow: 0 12px 0 rgba(0,0,0,.3); font: 900 64px/1.04 'Inter Display'; color: #111; letter-spacing: -1px; }
.sc.quote .q em { font-style: normal; color: #e8323a; }
.sc.quote .by { display: inline-block; margin-top: 14px; background: #111; color: #ffb43a; border-radius: 18px; padding: 10px 24px 8px; font: 800 42px/1 'Inter Display'; transform: rotate(-2deg); }
.sc.big { text-align: center; }
.sc.big .chip { display: inline-block; background: #e8323a; color: #fff; border: 10px solid #111; border-radius: 40px; padding: 16px 52px 10px; font: 900 190px/0.9 'Inter Display'; letter-spacing: -6px; box-shadow: 0 16px 0 rgba(0,0,0,.35); transform: rotate(-6deg); }
`;
const CARDS = {
  // on screen from the very first frame (the cue is on the first word, 0.15)
  title: { html: `<div class="tt">EL IMPERIO<br><b>CONTRAATACA</b></div><div class="yr">1980</div>`, cls: 'title', style: 'left:0; top:60px; width:1080px', anim: 'pop', delay: -0.45 },
  name: { html: `<i class="sm">EL ACTOR DEL TRAJE</i><b class="xxs">DAVID PROWSE</b><u>ELSTREE · 1979</u>`, cls: 'loc', style: 'left:52px; top:80px', anim: 'slide' },
  quote: { html: `<div class="q">«SI SE FILTRA,<br>SABREMOS QUE<br>HAS SIDO <em>TÚ</em>»</div><br><div class="by">— el director</div>`, cls: 'quote', style: 'left:0; top:64px; width:1080px', anim: 'pop' },
  cinema: { html: `<div class="chip">1980</div>`, cls: 'big', style: 'left:0; top:120px; width:1080px', anim: 'slam', rot: -2 },
  jones: { html: `<i class="sm rd">LA VOZ</i><b class="xxs">JAMES EARL JONES</b>`, cls: 'loc', style: 'left:52px; top:80px', anim: 'slide' },
};

// ---------------------------------------------------------------- canvas art
const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
const rtex = (w, h, draw, rx = 1, ry = 1) => { const t = tex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
function fitLetter(c, s, x, y, maxW, size, col = '#111', font = FONT, w = 900) { let z = size; c.font = `${w} ${z}px ${font}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `${w} ${z}px ${font}`; } letter(c, s, x, y, z, col, font, w); }
// channel lettering with a black outline (the gags)
function chLetter(c, s, x, y, maxW, size, col = '#ffffff', sw = 0.16) { let z = size; c.font = `900 ${z}px ${CH}`; while (z > 6 && c.measureText(s).width > maxW) { z -= 1; c.font = `900 ${z}px ${CH}`; }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (sw > 0) { c.lineWidth = z * sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); return z; }
const scan = (c, W, H, a = 0.14) => { c.fillStyle = `rgba(0,0,0,${a})`; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 2); };
const tileDraw = (base, grout, n = 8, alt) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); if (alt) { c.fillStyle = alt; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if ((i + j) % 2) c.fillRect(i * W / n, j * H / n, W / n, H / n); } c.fillStyle = grout; for (let i = 0; i <= n; i++) { c.fillRect(i * W / n - 1, 0, 2, H); c.fillRect(0, i * H / n - 1, W, 2); } };
const carpetDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 1600; i++) { c.fillStyle = hash(i, 3) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'; c.fillRect(hash(i, 1) * W, hash(i, 2) * H, 3, 3); } };
const woodDraw = (base, line) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { c.fillStyle = hash(i, 4) > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'; c.fillRect(0, i * H / 8, W, H / 8); c.fillStyle = line; c.fillRect(0, i * H / 8, W, 3); c.fillRect(hash(i, 5) * W, i * H / 8, 3, H / 8); } };
const concreteDraw = (base, seed = 1) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${hash(i, seed) > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + 0.05 * hash(i, seed + 1)})`; c.beginPath(); c.arc(hash(i, seed + 2) * W, hash(i, seed + 3) * H, 2 + 8 * hash(i, seed + 4), 0, 7); c.fill(); } };
const curtainDraw = (a, b, n = 18) => (c, W, H) => { for (let x = 0; x < W; x++) { const k = 0.5 + 0.5 * Math.sin(x / W * PI * n); c.fillStyle = new THREE.Color(a).lerp(new THREE.Color(b), k).getStyle(); c.fillRect(x, 0, 1, H); } };
const foamDraw = (col) => (c, W, H) => { const n = 8, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const vert = (i + j) % 2;
  for (let k = 0; k < 6; k++) { c.fillStyle = new THREE.Color(col).offsetHSL(0, 0, (k % 2 ? -0.05 : 0.03)).getStyle(); if (vert) c.fillRect(i * s + k * s / 6, j * s, s / 6, s); else c.fillRect(i * s, j * s + k * s / 6, s, s / 6); } } };
// plywood: grey sheets with a soft grain, seams and screw heads
const plyDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(0,0,0,${0.03 + 0.04 * hash(i, 2)})`; c.lineWidth = 1 + 2 * hash(i, 3); c.beginPath(); const y = hash(i, 4) * H; c.moveTo(0, y); for (let x = 0; x <= W; x += 16) c.lineTo(x, y + 6 * Math.sin(x * 0.02 + i)); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(0, 0, W, 3); c.fillRect(0, 0, 3, H); c.fillStyle = 'rgba(40,40,40,0.6)'; for (let i = 0; i < 6; i++) for (const y of [10, H - 10]) { c.beginPath(); c.arc(12 + i * (W - 24) / 5, y, 2.5, 0, 7); c.fill(); } };
// the costume: black quilting (diamonds) with a sheen line
const quiltDraw = (c, W, H) => { c.fillStyle = '#1c1c24'; c.fillRect(0, 0, W, H); c.strokeStyle = '#34343e'; c.lineWidth = 3;
  for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * W / 8, 0); c.lineTo(i * W / 8 + H, H); c.stroke(); c.beginPath(); c.moveTo(i * W / 8, H); c.lineTo(i * W / 8 + H, 0); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.beginPath(); c.arc((i + 0.5) * W / 8, (j + 0.5) * H / 8, 2, 0, 7); c.fill(); } };
// knitted jumper: ribs and a cable stitch
const knitDraw = (base, dark) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); c.fillStyle = dark; for (let i = 0; i < 16; i++) c.fillRect(i * W / 16, 0, 2, H);
  c.strokeStyle = dark; c.lineWidth = 3; for (const x0 of [W * 0.3, W * 0.7]) { c.beginPath(); for (let y = 0; y <= H; y += 4) c.lineTo(x0 + 7 * Math.sin(y * 0.12), y); c.stroke(); c.beginPath(); for (let y = 0; y <= H; y += 4) c.lineTo(x0 - 7 * Math.sin(y * 0.12), y); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, H * 0.9, W, H * 0.1); };
const ringerDraw = (c, W, H) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, W, H); c.fillStyle = '#e83a3a'; for (const y of [0.3, 0.42, 0.54]) c.fillRect(0, H * y, W, H * 0.05); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, H * 0.92, W, H * 0.08); };
const denimDraw = (c, W, H) => { c.fillStyle = '#5a7ab0'; c.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { c.fillStyle = hash(i, 2) > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,30,0.12)'; c.fillRect(hash(i, 3) * W, hash(i, 4) * H, 4, 1); }
  c.strokeStyle = '#d8a84a'; c.lineWidth = 2; c.setLineDash([5, 4]); for (const x of [0.18, 0.82]) { c.beginPath(); c.moveTo(W * x, 0); c.lineTo(W * x, H); c.stroke(); } c.beginPath(); c.moveTo(0, H * 0.32); c.lineTo(W, H * 0.32); c.stroke(); c.setLineDash([]); };
const checkDraw = (a, b, line) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; for (let i = 0; i < 4; i++) { c.globalAlpha = 0.55; c.fillRect(i * W / 4, 0, W / 10, H); c.fillRect(0, i * H / 4, W, H / 10); }
  c.globalAlpha = 1; c.fillStyle = line; for (let i = 0; i < 4; i++) { c.fillRect(i * W / 4 + W / 7, 0, 3, H); c.fillRect(0, i * H / 4 + H / 7, W, 3); } };
const signDraw = (s, bg, fg, sub, font = FONT) => (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = Math.max(4, H / 18); c.strokeRect(H / 18, H / 18, W - H / 9, H - H / 9);
  fitLetter(c, s, W / 2, sub ? H * 0.4 : H / 2 + 3, W * 0.84, H * (sub ? 0.4 : 0.56), fg, font); if (sub) fitLetter(c, sub, W / 2, H * 0.74, W * 0.8, H * 0.2, fg, FONT, 700); };
// the slate: ESC. 47 · TOMA 3
const slateDraw = (c, W, H) => { c.fillStyle = '#1a1a1e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f4f0'; c.lineWidth = 4; for (const y of [0.36, 0.66]) { c.beginPath(); c.moveTo(10, H * y); c.lineTo(W - 10, H * y); c.stroke(); }
  c.beginPath(); c.moveTo(W * 0.5, H * 0.36); c.lineTo(W * 0.5, H * 0.66); c.stroke();
  c.fillStyle = '#f4f4f0'; c.font = `700 ${H * 0.12}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('ESC.', 14, H * 0.44); c.fillText('TOMA', W * 0.53, H * 0.44); c.fillText('ELSTREE', 14, H * 0.2);
  c.font = `900 ${H * 0.22}px ${FONT}`; c.fillText('47', 14, H * 0.56); c.fillText('3', W * 0.6, H * 0.56); c.font = `700 ${H * 0.1}px ${FONT}`; c.fillText('ESTUDIO 4 · 1979', 14, H * 0.82); };
const slateStickDraw = (c, W, H) => { const n = 8; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#f4f4f0' : '#1a1a1e'; c.beginPath(); c.moveTo(i * W / n, H); c.lineTo(i * W / n + W / n * 0.6, 0); c.lineTo((i + 1) * W / n + W / n * 0.6, 0); c.lineTo((i + 1) * W / n, H); c.closePath(); c.fill(); } };
// a script page: typed lines, one highlighted; o.stamp (red, at the top), o.crumple (folds)
const pageDraw = (col, lines, o = {}) => (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H);
  if (o.crumple) { for (let i = 0; i < 9; i++) { c.strokeStyle = `rgba(0,0,0,${0.06 + 0.06 * hash(i, 8)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(hash(i, 1) * W, 0); c.lineTo(hash(i, 2) * W, H); c.stroke(); } }
  c.fillStyle = 'rgba(40,40,60,0.55)'; for (let i = 0; i < 14; i++) { const y = H * (0.2 + i * 0.05); if (y > H * 0.92) break; const w = W * (0.45 + 0.4 * hash(i, 5)); c.fillRect(W * (i % 4 === 0 ? 0.12 : 0.22), y, w * (i % 4 === 0 ? 0.3 : 1), H * 0.012); }
  lines.forEach(([s, y, size, colr = '#111'], k) => { c.fillStyle = 'rgba(255,255,255,0.9)'; const yy = H * y; c.fillRect(W * 0.06, yy - H * size * 0.7, W * 0.88, H * size * 1.4); fitLetter(c, s, W / 2, yy, W * 0.86, H * size, colr, CH, 900); });
  if (o.stamp) { c.save(); c.translate(W * 0.5, H * 0.1); c.rotate(-0.06); c.strokeStyle = '#d8222a'; c.lineWidth = W * 0.014; c.strokeRect(-W * 0.4, -H * 0.05, W * 0.8, H * 0.1); fitLetter(c, o.stamp, 0, 2, W * 0.74, H * 0.07, '#d8222a', CH, 900); c.restore(); } };
// the folded note «YO SOY TU PADRE» (written with a marker, channel lettering), folded in four
const noteDraw = (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke();
  c.fillStyle = 'rgba(120,150,200,0.25)'; for (let i = 1; i < 9; i++) c.fillRect(0, i * H / 9, W, 2);
  c.save(); c.translate(W / 2, H / 2); c.rotate(-0.05); c.fillStyle = '#16161e'; c.textAlign = 'center'; c.textBaseline = 'middle';
  let z = H * 0.3; c.font = `900 ${z}px ${CH}`; while (c.measureText('YO SOY').width > W * 0.82) { z -= 2; c.font = `900 ${z}px ${CH}`; } c.fillText('YO SOY', 0, -H * 0.17);
  c.fillText('TU PADRE', 0, H * 0.17); c.strokeStyle = '#d8222a'; c.lineWidth = H * 0.025; c.beginPath(); c.moveTo(-W * 0.36, H * 0.34); c.quadraticCurveTo(0, H * 0.38, W * 0.36, H * 0.32); c.stroke(); c.restore(); };
// the polaroid of the producer-creator (the Lucas toon of caja.js: dark hair, a short beard, glasses, a blue shirt), with a pin
const polaroidDraw = (c, W, H) => { c.fillStyle = '#f8f6ee'; c.fillRect(0, 0, W, H); const px = W * 0.08, pw = W * 0.84, ph = pw;
  const g = c.createLinearGradient(0, px, 0, px + ph); g.addColorStop(0, '#9ab8d8'); g.addColorStop(1, '#e8d8b8'); c.fillStyle = g; c.fillRect(px, px, pw, ph);
  const cx = W / 2, cy = px + ph * 0.5, r = pw * 0.27; c.lineWidth = 4; c.strokeStyle = '#111';
  c.fillStyle = '#5a86b8'; c.beginPath(); c.ellipse(cx, px + ph * 1.02, pw * 0.34, ph * 0.3, 0, PI, 0); c.fill(); c.stroke();
  c.fillStyle = '#f2efe8'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.stroke();
  c.fillStyle = '#2a1e16'; c.beginPath(); c.arc(cx, cy - r * 0.05, r * 1.04, PI * 1.02, PI * 1.98); c.closePath(); c.fill();
  c.beginPath(); c.arc(cx, cy + r * 0.32, r * 0.86, PI * 0.08, PI * 0.92); c.lineTo(cx - r * 0.5, cy + r * 0.25); c.quadraticCurveTo(cx, cy + r * 0.55, cx + r * 0.5, cy + r * 0.25); c.closePath(); c.fill();
  c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * r * 0.34, cy - r * 0.08, r * 0.2, r * 0.23, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#111'; c.beginPath(); c.arc(cx + s * r * 0.32, cy - r * 0.04, r * 0.08, 0, 7); c.fill(); c.fillStyle = '#fff'; }
  c.strokeStyle = '#2a2a2a'; c.lineWidth = 4; for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * r * 0.34, cy - r * 0.06, r * 0.27, 0, 7); c.stroke(); }
  c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy + r * 0.3, r * 0.2, 0.3, PI - 0.3); c.stroke();
  };
// the cork board in the office: shooting schedule strips and cards
const corkDraw = (c, W, H) => { c.fillStyle = '#b88a5a'; c.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(80,50,20,${0.1 + 0.2 * hash(i, 1)})`; c.fillRect(hash(i, 2) * W, hash(i, 3) * H, 3, 3); }
  c.strokeStyle = '#5a3a1a'; c.lineWidth = 10; c.strokeRect(0, 0, W, H);
  const cols = ['#f4f0e4', '#a8c8f0', '#f0b8c8', '#f8e078', '#b8e8b8'];
  for (let i = 0; i < 10; i++) { const x = 20 + (i % 5) * (W - 40) / 5, y = 18 + Math.floor(i / 5) * H * 0.46; c.save(); c.translate(x + 30, y + 40); c.rotate(0.06 * Math.sin(i * 2.3)); c.fillStyle = cols[i % 5]; c.fillRect(-30, -36, 64, 84);
    c.fillStyle = 'rgba(30,30,40,0.5)'; for (let k = 0; k < 6; k++) c.fillRect(-24, -26 + k * 11, 40 + 10 * hash(i, k), 3); c.fillStyle = '#d8322a'; c.beginPath(); c.arc(2, -32, 5, 0, 7); c.fill(); c.restore(); }
  c.fillStyle = '#111'; c.font = `900 ${H * 0.09}px ${CH}`; c.textAlign = 'center'; c.fillText('PLAN DE RODAJE', W / 2, H * 0.97); };
// pub carpet: a red ground with gold and green swirls
const pubCarpetDraw = (c, W, H) => { c.fillStyle = '#7a1e24'; c.fillRect(0, 0, W, H); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = (i + 0.5) * W / 4, y = (j + 0.5) * H / 4;
  c.strokeStyle = '#d8a83a'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, W / 12, 0, 7); c.stroke(); c.fillStyle = '#2a5a3a'; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; c.lineTo(x + Math.cos(a) * W / (k % 2 ? 30 : 16), y + Math.sin(a) * W / (k % 2 ? 30 : 16)); } c.closePath(); c.fill(); } };
const wallpaperDraw = (a, b) => (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); c.fillStyle = b; for (let i = 0; i < 8; i++) c.fillRect(i * W / 8, 0, W / 32, H); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { c.beginPath(); c.arc((i + 0.56) * W / 8, (j + 0.5) * H / 8, 4, 0, 7); c.fill(); } };
// the dartboard
const dartDraw = (c, W, H) => { const cx = W / 2, cy = H / 2, R = W / 2 - 4; c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
  for (let i = 0; i < 20; i++) { const a0 = (i - 0.5) / 20 * PI * 2, a1 = (i + 0.5) / 20 * PI * 2; for (const [r0, r1, cA, cB] of [[0.1, 0.62, '#f4e8c8', '#1a1a1a'], [0.62, 0.68, '#d8322a', '#2a8a4a'], [0.68, 0.94, '#f4e8c8', '#1a1a1a'], [0.94, 1.0, '#d8322a', '#2a8a4a']]) {
    c.fillStyle = i % 2 ? cA : cB; c.beginPath(); c.arc(cx, cy, R * 0.85 * r1, a0, a1); c.arc(cx, cy, R * 0.85 * r0, a1, a0, true); c.closePath(); c.fill(); } }
  c.fillStyle = '#2a8a4a'; c.beginPath(); c.arc(cx, cy, R * 0.09, 0, 7); c.fill(); c.fillStyle = '#d8322a'; c.beginPath(); c.arc(cx, cy, R * 0.04, 0, 7); c.fill(); c.strokeStyle = '#c8c8c8'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, R * 0.85, 0, 7); c.stroke(); };
// 80s lobby carpet: a dark purple ground with teal, pink and orange zigzags and triangles
const lobbyCarpetDraw = (c, W, H) => { c.fillStyle = '#2e2048'; c.fillRect(0, 0, W, H); const cols = ['#3ac8c8', '#ff5aa0', '#ffa03a', '#f4e84a'];
  for (let j = 0; j < 6; j++) { c.strokeStyle = cols[j % 4]; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(i * W / 12, (j + 0.5) * H / 6 + (i % 2 ? 12 : -12)); c.stroke(); }
  for (let i = 0; i < 24; i++) { c.fillStyle = cols[i % 4]; const x = hash(i, 2) * W, y = hash(i, 3) * H; c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x + 9, y + 7); c.lineTo(x - 9, y + 7); c.closePath(); c.fill(); } };
// generic posters (no real ones): a sunset with a car, a planet over mountains, a heart, «PRÓXIMAMENTE»
const posterDraw = (k) => (c, W, H) => { const P = [['#ff7a3a', '#3a1a5a'], ['#0e1a3a', '#3a6ab8'], ['#f0c8d8', '#d83a6a'], ['#1a3a2a', '#e8c040']][k % 4];
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, P[1]); g.addColorStop(1, P[0]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (k % 4 === 0) { c.fillStyle = '#ffe04a'; c.beginPath(); c.arc(W / 2, H * 0.5, W * 0.28, PI, 0); c.fill(); c.fillStyle = '#1a1a2a'; c.fillRect(0, H * 0.5, W, H * 0.5); c.fillStyle = '#e83a5a'; c.fillRect(W * 0.2, H * 0.56, W * 0.6, H * 0.06); c.beginPath(); c.arc(W * 0.32, H * 0.63, W * 0.06, 0, 7); c.arc(W * 0.68, H * 0.63, W * 0.06, 0, 7); c.fill(); }
  if (k % 4 === 1) { c.fillStyle = '#f4f0e8'; for (let i = 0; i < 40; i++) c.fillRect(hash(i, 1) * W, hash(i, 2) * H * 0.6, 2, 2); c.fillStyle = '#c87a3a'; c.beginPath(); c.arc(W * 0.6, H * 0.3, W * 0.2, 0, 7); c.fill(); c.fillStyle = '#2a2a4a'; c.beginPath(); c.moveTo(0, H * 0.75); c.lineTo(W * 0.3, H * 0.5); c.lineTo(W * 0.55, H * 0.7); c.lineTo(W * 0.8, H * 0.45); c.lineTo(W, H * 0.7); c.lineTo(W, H); c.lineTo(0, H); c.fill(); }
  if (k % 4 === 2) { c.fillStyle = '#ff3a6a'; c.beginPath(); c.moveTo(W / 2, H * 0.62); c.bezierCurveTo(W * 0.1, H * 0.4, W * 0.2, H * 0.18, W / 2, H * 0.32); c.bezierCurveTo(W * 0.8, H * 0.18, W * 0.9, H * 0.4, W / 2, H * 0.62); c.fill(); }
  if (k % 4 === 3) { c.strokeStyle = '#e8c040'; c.lineWidth = 6; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(W / 2, H * 0.42, W * (0.08 + i * 0.07), 0, 7); c.stroke(); } }
  c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, H * 0.8, W, H * 0.2); fitLetter(c, ['ATARDECER', 'MÁS ALLÁ', 'AMOR EN PARÍS', 'PRÓXIMAMENTE'][k % 4], W / 2, H * 0.88, W * 0.86, H * 0.08, '#ffffff', CH); };
// the dubbing page on the music stand: «NO. YO SOY TU PADRE»
const standPageDraw = (c, W, H) => { c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(40,40,60,0.5)'; for (let i = 0; i < 4; i++) c.fillRect(W * 0.1, H * (0.08 + i * 0.05), W * (0.5 + 0.3 * hash(i, 3)), H * 0.015);
  c.fillStyle = '#111'; c.font = `900 ${H * 0.07}px ${CH}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('VILLANO:', W * 0.1, H * 0.34);
  c.fillStyle = '#fff3a0'; c.fillRect(W * 0.06, H * 0.42, W * 0.88, H * 0.36); chLetter(c, 'NO.', W / 2, H * 0.5, W * 0.8, H * 0.13, '#e8323a', 0.08); chLetter(c, 'YO SOY TU PADRE', W / 2, H * 0.67, W * 0.84, H * 0.13, '#111111', 0.02);
  c.fillStyle = 'rgba(40,40,60,0.5)'; for (let i = 0; i < 3; i++) c.fillRect(W * 0.1, H * (0.84 + i * 0.05), W * (0.4 + 0.3 * hash(i, 7)), H * 0.015); };
// speech bubbles / signs (channel lettering): a rounded bubble with a tail (o.tail: 'left' | 'right' | 'down'), o.burst: a comic star
function bubbleDraw(lines, o = {}) { return (c, W, H) => { c.clearRect(0, 0, W, H); const pad = W * 0.03, bh = H * (o.tail === false ? 0.94 : 0.8);
  c.lineJoin = 'round'; c.lineWidth = W * 0.016; c.strokeStyle = '#111'; c.fillStyle = o.bg || '#fffaf0';
  if (o.burst) { c.beginPath(); const n = 22; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * PI * 2, r = i % 2 ? 0.86 : 1; c.lineTo(W / 2 + Math.cos(a) * (W / 2 - pad) * r, H / 2 + Math.sin(a) * (H / 2 - pad) * r); } c.closePath(); c.fill(); c.stroke(); }
  else { c.beginPath(); c.roundRect(pad, pad, W - pad * 2, bh - pad, H * 0.16); c.fill(); c.stroke();
    if (o.tail !== false) { const tx = o.tail === 'right' ? W * 0.72 : o.tail === 'left' ? W * 0.28 : W * 0.5, dx = o.tail === 'right' ? W * 0.05 : o.tail === 'left' ? -W * 0.05 : 0; c.beginPath(); c.moveTo(tx - W * 0.05, bh - pad * 0.5); c.lineTo(tx + dx, H - pad); c.lineTo(tx + W * 0.06, bh - pad * 0.5); c.closePath(); c.fill(); c.stroke(); c.fillRect(tx - W * 0.05 + 6, bh - pad * 1.4, W * 0.11 - 12, pad * 1.2); } }
  const n = lines.length, lh = (o.burst ? H * 0.62 : bh * 0.78) / n;
  lines.forEach(([s, col], i) => chLetter(c, s, W / 2, (o.burst ? H * 0.19 : pad) + lh * (i + 0.5) + (o.burst ? 0 : bh * 0.06), W * (o.burst ? 0.7 : 0.86), lh * 0.86, col || '#111111', o.burst ? 0.14 : 0)); }; }
// the red rubber stamp «NADIE» (text only; the bubble gets a strike through it)
const nadieDraw = (c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(-0.12); c.strokeStyle = '#e8222a'; c.lineWidth = H * 0.08; c.beginPath(); c.roundRect(-W * 0.46, -H * 0.4, W * 0.92, H * 0.8, H * 0.12); c.stroke();
  c.fillStyle = '#e8222a'; c.font = `900 ${H * 0.62}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NADIE', 0, H * 0.04);
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 160; i++) { c.beginPath(); c.arc((hash(i, 1) - 0.5) * W, (hash(i, 2) - 0.5) * H, 1 + 3 * hash(i, 3), 0, 7); c.fill(); } c.restore(); };
// the villain silhouette (our design: the cube helmet with one slit, padded shoulders) for the dubbing monitor and the thought bubble
function helmetIcon(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 0.05; c.strokeStyle = '#111';
  if (o.body !== false) { c.fillStyle = o.col || '#1c1c24'; c.beginPath(); c.moveTo(-1.05, 1.4); c.quadraticCurveTo(-1.0, 0.62, -0.62, 0.55); c.lineTo(0.62, 0.55); c.quadraticCurveTo(1.0, 0.62, 1.05, 1.4); c.closePath(); c.fill(); if (!o.flat) c.stroke(); }
  c.fillStyle = o.col || '#1c1c24'; c.beginPath(); c.roundRect(-0.52, -0.6, 1.04, 1.12, 0.2); c.fill(); if (!o.flat) c.stroke();
  // the nose of the liar (o.nose 0..1): a long cone from the slit
  if (o.nose > 0) { const L = 0.15 + 1.6 * o.nose; c.fillStyle = '#2a2a34'; c.beginPath(); c.moveTo(0.3, -0.04); c.lineTo(0.3 + L, 0.06); c.lineTo(0.3, 0.2); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = o.slit || '#ffb43a'; c.beginPath(); c.roundRect(-0.34, -0.08, 0.68, 0.16, 0.06); c.fill(); if (!o.flat) c.stroke();
  c.restore(); }
// the dubbing monitor: a grey video frame with timecode and the villain silhouette turning its head (a = turn)
const monitorDraw = (t, a) => (c, W, H) => { c.fillStyle = '#1a1e24'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H * 0.4, 10, W / 2, H * 0.5, W * 0.7); g.addColorStop(0, '#6a7088'); g.addColorStop(1, '#2a2e3a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(W * (0.5 + 0.04 * a), 0); c.scale(1 - 0.15 * Math.abs(a), 1); helmetIcon(c, 0, H * 0.48, H * 0.3, { col: '#0c0c10', flat: true, slit: '#ffb43a' }); c.restore();
  c.fillStyle = '#ffffff'; c.font = `700 ${H * 0.08}px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('01:12:' + String(Math.floor(t * 25) % 60).padStart(2, '0') + ':' + String(Math.floor(t * 25 * 25) % 25).padStart(2, '0'), W * 0.05, H * 0.9);
  c.fillStyle = '#ff3a2a'; if (Math.sin(t * 6) > 0) { c.beginPath(); c.arc(W * 0.92, H * 0.1, H * 0.035, 0, 7); c.fill(); } scan(c, W, H, 0.18); };
// a VU meter: a cream dial and a needle (k 0..1)
const vuDraw = (k) => (c, W, H) => { c.fillStyle = '#f4e8c0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.beginPath(); c.arc(W / 2, H * 1.1, H * 0.85, -PI * 0.78, -PI * 0.22); c.stroke();
  c.strokeStyle = '#d8322a'; c.lineWidth = 5; c.beginPath(); c.arc(W / 2, H * 1.1, H * 0.85, -PI * 0.36, -PI * 0.22); c.stroke(); c.fillStyle = '#111'; c.font = `700 ${H * 0.14}px ${FONT}`; c.textAlign = 'center'; c.fillText('VU', W / 2, H * 0.62);
  const a = -PI * 0.75 + PI * 0.5 * clamp01(k); c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2, H * 1.1); c.lineTo(W / 2 + Math.cos(a) * H * 0.95, H * 1.1 + Math.sin(a) * H * 0.95); c.stroke(); };
// the thought bubble of the voice: clouds, the villain's helmet, a nose that grows (k)
const thoughtDraw = (k, t) => (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#fffaf0'; c.strokeStyle = '#111'; c.lineWidth = W * 0.014;
  c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, r = 0.4 + 0.04 * Math.sin(i * 2.7); c.moveTo(W * 0.5 + Math.cos(a) * W * r + W * 0.1, H * 0.42 + Math.sin(a) * H * 0.33); c.arc(W * 0.5 + Math.cos(a) * W * r, H * 0.42 + Math.sin(a) * H * 0.33, W * 0.1, 0, 7); } c.fill(); c.stroke();
  c.beginPath(); c.ellipse(W * 0.5, H * 0.42, W * 0.4, H * 0.33, 0, 0, 7); c.fill();
  for (const [x, y, r] of [[0.28, 0.86, 0.045], [0.2, 0.95, 0.028]]) { c.beginPath(); c.arc(W * x, H * y, W * r, 0, 7); c.fill(); c.stroke(); }
  helmetIcon(c, W * (0.42 - 0.1 * k), H * 0.42, H * 0.2, { nose: k });
  if (k > 0.6) chLetter(c, '¡MIENTE!', W * 0.5, H * 0.23, W * 0.56, H * 0.11, '#e8323a', 0.14); };

// ---------------------------------------------------------------- sprites
function spriteTex(kind) {
  return canvasTex(128, 128, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round';
    const txt = (s, col, size = 110) => { c.fillStyle = col; c.font = `900 ${size}px ${CH}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(s, 64, 68); c.fillText(s, 64, 68); };
    const burst = (n, r0, r1, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? r0 : r1; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); };
    const soft = (r, a) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
    if (kind === 'star') { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
    else if (kind === 'excl') txt('!', '#ffd43b');
    else if (kind === 'q') txt('?', '#ffffff');
    else if (kind === 'qy') txt('?', '#ffb43a');
    else if (kind === 'glow') soft(64, 0.95);
    else if (kind === 'spark') { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 12 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); }
    else if (kind === 'smoke') { for (let i = 0; i < 7; i++) { const x = 30 + hash(i, 4) * 68, y = 36 + hash(i, 5) * 56, r = 20 + hash(i, 6) * 18, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(236,238,246,0.55)'); g.addColorStop(0.6, 'rgba(236,238,246,0.3)'); g.addColorStop(1, 'rgba(236,238,246,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } }
    else if (kind === 'haze') soft(60, 0.5);
    else if (kind === 'impact') burst(8, 26, 60, '#fff4a8');
    else if (kind === 'drop') { c.fillStyle = '#eaf8ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(100, 74, 64, 112); c.quadraticCurveTo(28, 74, 64, 14); c.fill(); c.lineWidth = 6; c.strokeStyle = '#2a6a9a'; c.stroke(); }
    else if (kind === 'note') txt('♪', '#ffd43b', 96);
    else if (kind === 'note2') txt('♫', '#ff8ab8', 92);
    else if (kind === 'dust') soft(30, 0.9);
    else if (kind === 'ring') { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 10; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); }
    else if (kind === 'shh') { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(64, 60, 58, 40, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(40, 92); c.lineTo(30, 118); c.lineTo(62, 98); c.fill(); c.font = `900 40px ${CH}`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SHH', 64, 62); }
    else if (kind === 'grr') { burst(10, 34, 58, '#ff6a5a'); c.font = `900 34px ${CH}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('¡EH!', 64, 66); }
    else if (kind === 'anger') { c.strokeStyle = '#e8222a'; c.lineWidth = 12; for (const [a, b] of [[[30, 50], [54, 54]], [[54, 54], [50, 30]], [[78, 30], [74, 54]], [[74, 54], [98, 50]], [[30, 78], [54, 74]], [[54, 74], [50, 98]], [[78, 98], [74, 74]], [[74, 74], [98, 78]]]) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
    else if (kind === 'leaf') { c.fillStyle = '#d8782a'; c.beginPath(); c.moveTo(64, 10); c.quadraticCurveTo(110, 50, 64, 118); c.quadraticCurveTo(18, 50, 64, 10); c.fill(); c.lineWidth = 6; c.strokeStyle = '#8a3a14'; c.stroke(); c.beginPath(); c.moveTo(64, 20); c.lineTo(64, 112); c.stroke(); }
    else if (kind === 'leaf2') { c.fillStyle = '#c8402a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 26 : 56; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = '#6a1a10'; c.stroke(); }
    else if (kind === 'snow') { soft(40, 1); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 14, 0, 7); c.fill(); }
    else if (kind === 'zip') { c.fillStyle = '#c8ccd4'; c.fillRect(20, 54, 88, 20); c.strokeStyle = '#111'; c.lineWidth = 5; c.strokeRect(20, 54, 88, 20); for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(26 + i * 8, 54); c.lineTo(26 + i * 8, 74); c.stroke(); } c.fillStyle = '#e8c040'; c.beginPath(); c.roundRect(92, 44, 22, 40, 6); c.fill(); c.stroke(); }
    else if (kind === 'gulp') { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(64, 60, 60, 36, 0, 0, 7); c.fill(); c.stroke(); c.font = `900 36px ${CH}`; c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GLUP', 64, 62); }
    else if (kind === 'oh') { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(64, 60, 56, 40, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(80, 92); c.lineTo(96, 120); c.lineTo(62, 98); c.fill(); c.font = `900 44px ${CH}`; c.fillStyle = '#e8323a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('¡OH!', 64, 62); }
    else if (kind === 'pop') { c.fillStyle = '#fff4c8'; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; c.arc(64 + Math.cos(a) * 22, 64 + Math.sin(a) * 22, 22, 0, 7); } c.fill(); c.lineWidth = 5; c.stroke(); }
    else if (kind === 'beam') { const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  });
}

// ---------------------------------------------------------------- the toon: a wink, sweat and ONE raised brow
// Character.drawFace plus this.wink 0..1 (the viewer's right eye closed), this.sweat (drops) and this.brow1 (px: the
// viewer's left brow lifted alone: the co-star's and the voice's «really?»)
const BROWS = { neutral: [[92, 0.05], [92, -0.05]], smirk: [[76, 0.2], [104, -0.12]], shock: [[70, 0.12], [70, -0.12]], happy: [[80, 0.1], [80, -0.1]], bored: [[114, 0], [114, 0]], angry: [[104, -0.3], [104, 0.3]], sad: [[86, 0.32], [86, -0.32]], tired: [[100, 0.15], [100, -0.15]] };
class Toon extends Character {
  drawFace(args) {
    if ((this.life ?? Character.life) && !this._painting) return super.drawFace(args);
    const b1 = this.brow1 || 0;
    super.drawFace(b1 ? { ...args, brows: false } : args);
    const k = this.wink || 0, sw = this.sweat || 0; this._wkDrawn = k; this._swDrawn = sw; this._b1Drawn = b1;
    const ctx = this.faceCtx, cx = 320, ey = 176, dx = 92;
    if (b1 && args.brows !== false) { const e = args.expr || 'neutral', br = BROWS[e] || BROWS.neutral, lift = args.browLift || 0; ctx.strokeStyle = '#0b0b0b'; ctx.lineCap = 'round'; ctx.lineWidth = 15;
      [-1, 1].forEach((s, i) => { const [y, tilt] = br[i], x = cx + s * dx, up = s < 0 ? b1 : 0, by = y - lift - up, arch = e === 'bored' ? 0 : 12 + (up ? 10 : 0), tl = s < 0 ? tilt - 0.25 * Math.min(1, up / 30) : tilt;
        ctx.beginPath(); ctx.moveTo(x - 38, by + tl * 38 * s); ctx.quadraticCurveTo(x, by - arch, x + 38, by - tl * 38 * s); ctx.stroke(); }); }
    if (k >= 0.3) { const x = cx + dx;
      ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(x, ey + 4, 72, 74, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = '#0b0b0b'; ctx.lineCap = 'round'; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(x - 50, ey - 6); ctx.quadraticCurveTo(x, ey + 36, x + 50, ey - 6); ctx.stroke(); }
    if (sw >= 0.05) { ctx.globalAlpha = Math.min(1, sw); ctx.fillStyle = '#bfe8ff'; ctx.strokeStyle = '#2a6a9a'; ctx.lineWidth = 6;
      for (const [x0, y0, s] of [[cx - 230, 110, 1], [cx + 236, 150, 0.8]]) { ctx.beginPath(); ctx.moveTo(x0, y0 - 34 * s); ctx.quadraticCurveTo(x0 + 22 * s, y0, x0, y0 + 16 * s); ctx.quadraticCurveTo(x0 - 22 * s, y0, x0, y0 - 34 * s); ctx.fill(); ctx.stroke(); } ctx.globalAlpha = 1; }
    // the scream of horror (this.scream 0..1): pin-prick pupils in wide eyes and a huge open mouth over the drawn one
    const scr = this.scream || 0; this._scDrawn = scr;
    if (scr >= 0.05) { const my = 326, erx = 68, ery = 76;
      for (const s of [-1, 1]) { const x = cx + s * dx; ctx.fillStyle = '#e4e0d8'; ctx.beginPath(); ctx.ellipse(x, ey, erx - 6, ery - 6, 0, 0, PI * 2); ctx.fill();
        ctx.fillStyle = '#0b0b0b'; ctx.beginPath(); ctx.arc(x - s * 3, ey + 4, lerp(11, 6, scr), 0, PI * 2); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#0b0b0b'; ctx.beginPath(); ctx.ellipse(x, ey, erx, ery, 0, 0, PI * 2); ctx.stroke(); }
      ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.ellipse(cx, my + 12, 86, 62, 0, 0, PI * 2); ctx.fill(); ctx.restore();
      const w = lerp(30, 66, scr), h = lerp(36, 88, scr), y0 = my + 2 + 0.5 * h;
      ctx.beginPath(); ctx.ellipse(cx, y0, w, h, 0, 0, PI * 2); ctx.fillStyle = '#4a1416'; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#e8686e'; ctx.beginPath(); ctx.ellipse(cx + 4, y0 + h * 0.78, w * 0.7, h * 0.42, 0, 0, PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - w, y0 - h, w * 2, h * 0.28); ctx.restore();
      ctx.lineWidth = 9; ctx.strokeStyle = '#0b0b0b'; ctx.beginPath(); ctx.ellipse(cx, y0, w, h, 0, 0, PI * 2); ctx.stroke(); }
    this.faceTex.needsUpdate = true;
  }
}
// this frame's wink / sweat / raised brow (the face repaints only when they change)
const faceFx = (ch, o = {}) => { ch.wink = o.wink || 0; ch.sweat = o.sweat || 0; ch.brow1 = o.brow1 || 0; ch.scream = Math.round((o.scream || 0) * 20) / 20;
  if (ch._wkDrawn !== ch.wink || ch._swDrawn !== ch.sweat || (ch._b1Drawn || 0) !== ch.brow1 || (ch._scDrawn || 0) !== ch.scream) { ch._fk2 = null; ch._fk = null; } };

// ---------------------------------------------------------------- props
const beamMat = (col, op = 0.1) => { const t = tex(16, 128, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  return new THREE.MeshBasicMaterial({ color: col, map: t, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }); };
// a light beam from a point along a direction (a cone, the bright end at the source)
function beamCone(col, len, r0, r1, op = 0.1) { const g = new THREE.CylinderGeometry(r1, r0, len, 28, 1, true); g.translate(0, -len / 2, 0); g.rotateX(PI / 2); g.scale(1, 1, -1);
  const m = mesh(g, beamMat(col, op), { cast: false, receive: false }); m.renderOrder = 5; return m; }
const aimAt = (o, from, to) => { o.position.copy(from); o.lookAt(to); };
// an arc lamp on its stand: the drum head (front +z), barn doors, a glowing lens; userData.head (aim it), .lens
function arcLamp(o = {}) { const g = new THREE.Group(), h = o.h ?? 2.3, dk = '#2a2a30';
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.3; g.add(tube(V(0, 0.75, 0), V(Math.sin(a) * 0.75, 0, Math.cos(a) * 0.75), 0.025, dk)); g.add(ball(0.05, '#5a5a62', Math.sin(a) * 0.75, 0.03, Math.cos(a) * 0.75, 0.003, 8)); }
  g.add(cylM(0.04, 0.045, h - 0.5, '#8a9098', 0, 0.75 + (h - 0.75) / 2 - 0.25, 0, 0.004, 10)); g.add(cylM(0.06, 0.06, 0.12, dk, 0, 0.8, 0, 0.004, 10));
  const yoke = new THREE.Group(); yoke.position.y = h; g.add(yoke);
  for (const s of [-1, 1]) yoke.add(box(0.05, 0.55, 0.06, '#3a3a42', s * 0.42, 0.22, 0, 0.004));
  yoke.add(box(0.9, 0.06, 0.08, '#3a3a42', 0, -0.04, 0, 0.004));
  const head = new THREE.Group(); head.position.y = 0.36; yoke.add(head);
  const drum = cylM(0.38, 0.38, 0.72, o.col || '#4a5058', 0, 0, 0, 0.012, 28); drum.rotation.x = PI / 2; head.add(drum);
  for (let k = 0; k < 6; k++) { const fin = cylM(0.4, 0.4, 0.02, '#2a2a30', 0, 0, -0.3 + k * 0.08, 0.002, 28); fin.rotation.x = PI / 2; head.add(fin); }
  const lens = mesh(new THREE.CircleGeometry(0.33, 28), glowMat(o.glow || '#fff4dc'), { cast: false }); lens.position.z = 0.365; head.add(lens);
  const rim = outline(mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 28), toonMat('#1a1a1e')), 0.004); rim.position.z = 0.37; head.add(rim);
  for (const [x, y, rz] of [[0, 0.4, 0], [0, -0.4, PI], [0.4, 0, -PI / 2], [-0.4, 0, PI / 2]]) { const d = new THREE.Group(); d.position.set(x, y, 0.38); d.rotation.z = rz; head.add(d); const p = box(0.62, 0.26, 0.015, '#1e1e22', 0, 0.13, 0, 0.004); p.rotation.x = -0.6; p.position.z = 0.08; d.add(p); }
  head.add(box(0.1, 0.16, 0.1, '#1e1e22', 0, 0.42, -0.25, 0.004)); head.add(cylM(0.06, 0.06, 0.18, '#1e1e22', 0, 0.48, -0.2, 0.004, 10));
  g.userData.head = head; g.userData.yoke = yoke; g.userData.lens = lens; return g; }
// a giant studio fan (wind machine): a cage, four blades (userData.blades spins about z), a motor, a wheeled stand; front +z
function bigFan() { const g = new THREE.Group(), dk = '#3a3e46';
  g.add(box(1.4, 0.1, 1.0, dk, 0, 0.18, 0, 0.006)); for (const [x, z] of [[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.4], [0.6, 0.4]]) g.add(ball(0.09, '#1a1a1a', x, 0.09, z, 0.004, 10));
  for (const s of [-1, 1]) g.add(box(0.12, 2.1, 0.12, dk, s * 0.62, 1.2, 0, 0.006));
  const hd = new THREE.Group(); hd.position.y = 2.2; g.add(hd); g.userData.headG = hd;
  const cage = outline(mesh(new THREE.TorusGeometry(1.1, 0.06, 10, 40), toonMat('#5a6068')), 0.008); hd.add(cage);
  for (let k = 0; k < 10; k++) { const a = k / 10 * PI; const w = tube(V(Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0.22), V(-Math.cos(a) * 1.1, -Math.sin(a) * 1.1, 0.22), 0.012, '#7a8088', 0.002, 5); hd.add(w); }
  for (const r of [0.4, 0.75]) { const ring = mesh(new THREE.TorusGeometry(r, 0.014, 6, 32), toonMat('#7a8088')); ring.position.z = 0.22; hd.add(ring); }
  hd.add(cylM(0.34, 0.4, 0.6, dk, 0, 0, -0.45, 0.01, 20).rotateX(PI / 2)); hd.add(ball(0.14, '#c8323a', 0, 0, 0.12, 0.005, 12));
  const bl = new THREE.Group(); bl.position.z = 0.05; hd.add(bl); g.userData.blades = bl;
  for (let k = 0; k < 4; k++) { const b = rbox(0.34, 0.95, 0.03, 0.06, '#c8ccd4', 0, 0.55, 0, 0.006); b.rotation.y = 0.35; const p = new THREE.Group(); p.rotation.z = k * PI / 2; p.add(b); bl.add(p); }
  hd.add(box(0.5, 0.2, 0.14, '#ffd43b', 0, -0.95, 0.06, 0.004));
  return g; }
// the 35 mm studio camera on a dolly: a blimped body, a magazine with two lobes, a long lens with a matte box, a viewfinder;
// the dolly: a platform on four wheels and a column (userData.head pans/tilts); origin at the floor, lens to +z
function filmCam35() { const g = new THREE.Group(), dk = '#22242a', grey = '#5a6068';
  g.add(rbox(1.3, 0.22, 0.9, 0.04, '#3a3e46', 0, 0.3, 0, 0.01)); for (const [x, z] of [[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.35], [0.55, 0.35]]) { const w = cylM(0.14, 0.14, 0.1, '#1a1a1a', x, 0.14, z, 0.005, 16); w.rotation.z = PI / 2; g.add(w); }
  g.add(cylM(0.12, 0.14, 0.9, grey, 0, 0.85, 0, 0.008, 16)); g.add(box(0.5, 0.08, 0.4, dk, 0, 1.32, 0, 0.006));
  g.add(cylM(0.02, 0.02, 0.9, '#9aa0a8', -0.4, 0.8, -0.35, 0.003, 6)); g.add(box(0.35, 0.05, 0.25, '#3a3e46', -0.4, 0.6, -0.4, 0.004));
  const head = new THREE.Group(); head.position.y = 1.4; g.add(head); g.userData.head = head;
  head.add(rbox(0.42, 0.42, 0.7, 0.06, '#2a2c34', 0, 0.24, 0, 0.012));
  const mag = new THREE.Group(); mag.position.set(0, 0.62, -0.08); head.add(mag); g.userData.mag = mag;
  for (const z of [-0.2, 0.2]) { const r = cylM(0.24, 0.24, 0.16, '#3a3c44', 0, 0, z, 0.01, 28); r.rotation.z = PI / 2; mag.add(r); const hub = cylM(0.05, 0.05, 0.18, '#9aa0a8', 0, 0, z, 0.003, 12); hub.rotation.z = PI / 2; mag.add(hub); }
  mag.add(box(0.14, 0.12, 0.3, '#3a3c44', 0, -0.12, 0, 0.006));
  const lens = cylM(0.1, 0.12, 0.42, '#16161a', 0, 0.22, 0.55, 0.008, 18); lens.rotation.x = PI / 2; head.add(lens);
  for (let k = 0; k < 3; k++) { const r = cylM(0.125, 0.125, 0.03, '#d8d8dc', 0, 0.22, 0.42 + k * 0.1, 0.002, 18); r.rotation.x = PI / 2; head.add(r); }
  const mb = new THREE.Group(); mb.position.set(0, 0.22, 0.82); head.add(mb); mb.add(box(0.46, 0.36, 0.2, '#16161a', 0, 0, 0, 0.008)); mb.add(box(0.5, 0.03, 0.26, '#16161a', 0, 0.2, 0.04, 0.004));
  mb.add(mesh(new THREE.CircleGeometry(0.1, 20), glowMat('#3a4a6a'), { cast: false }).translateZ(0.101));
  const vf = cylM(0.04, 0.05, 0.36, dk, -0.26, 0.32, -0.3, 0.005, 12); vf.rotation.x = PI / 2; head.add(vf); head.add(ball(0.06, '#1a1a1a', -0.26, 0.32, -0.5, 0.004, 10));
  for (const s of [-1, 1]) { const hdl = cylM(0.025, 0.025, 0.4, '#8a5a34', s * 0.32, 0.08, -0.45, 0.004, 8); hdl.rotation.x = PI / 2 - 0.4; head.add(hdl); }
  head.add(cylM(0.06, 0.06, 0.02, '#e8323a', 0.22, 0.44, 0.15, 0.003, 10).rotateZ(PI / 2));
  return g; }
function directorChair(label) { const g = new THREE.Group(), wd = '#8a5a34';
  for (const s of [-1, 1]) { for (const r of [-1, 1]) { const l = box(0.04, 0.62, 0.04, wd, s * 0.25, 0.3, 0, 0.004); l.rotation.x = r * 0.55; g.add(l); } g.add(box(0.04, 0.5, 0.04, wd, s * 0.25, 0.8, -0.2, 0.004)); g.add(box(0.06, 0.04, 0.42, wd, s * 0.25, 0.68, -0.02, 0.004)); }
  g.add(box(0.5, 0.03, 0.38, '#1a1a1a', 0, 0.52, 0, 0.004));
  g.add(box(0.52, 0.18, 0.03, toonMat('#ffffff', { map: tex(256, 96, (c, W, H) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); fitLetter(c, label, W / 2, H / 2 + 2, W * 0.86, H * 0.5, '#f4f0e8', CH); }) }), 0, 0.92, -0.2, 0.004));
  return g; }
function makeSlate(tx) { const g = new THREE.Group();
  g.add(rbox(0.5, 0.36, 0.025, 0.01, toonMat('#ffffff', { map: tx }), 0, 0.18, 0, 0.006));
  const st = new THREE.Group(); st.position.set(-0.25, 0.37, 0); g.add(st);
  st.add(rbox(0.52, 0.07, 0.03, 0.008, toonMat('#ffffff', { map: tex(256, 32, slateStickDraw) }), 0.26, 0.035, 0.002, 0.005));
  g.add(rbox(0.52, 0.06, 0.028, 0.008, toonMat('#ffffff', { map: tex(256, 32, slateStickDraw) }), 0.0, 0.335, 0, 0.005));
  g.userData.stick = st; return g; }
function makeHeadphones(col = '#2a2a30', pad = '#c8322a') { const g = new THREE.Group();
  g.add(outline(mesh(new THREE.TorusGeometry(0.47, 0.035, 8, 30, PI), toonMat(col)), 0.006));
  for (const s of [-1, 1]) { const cup = cylM(0.15, 0.15, 0.11, col, s * 0.48, -0.03, 0, 0.008, 18); cup.rotation.z = PI / 2; g.add(cup); const pd = cylM(0.11, 0.11, 0.03, pad, s * 0.54, -0.03, 0, 0.004, 18); pd.rotation.z = PI / 2; g.add(pd); }
  return g; }
function makeMicStand(h = 1.5, o = {}) { const g = new THREE.Group(), met = toonMat('#9aa2aa'), dk = toonMat('#2a2a30');
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2, l = cylM(0.015, 0.015, 0.42, dk, Math.sin(a) * 0.17, 0.08, Math.cos(a) * 0.17, 0.004, 6); l.rotation.set(Math.cos(a) * 1.2, 0, -Math.sin(a) * 1.2); g.add(l); }
  g.add(cylM(0.018, 0.018, h, met, 0, h / 2, 0, 0.004, 8));
  const head = new THREE.Group(); head.position.y = h + 0.12; g.add(head);
  head.add(outline(mesh(new THREE.CapsuleGeometry(0.07, 0.14, 6, 14), toonMat('#c8ccd4')), 0.008));
  for (let k = -2; k <= 2; k++) { const r = mesh(new THREE.TorusGeometry(0.072, 0.006, 4, 18), dk, { cast: false }); r.rotation.x = PI / 2; r.position.y = k * 0.04; head.add(r); }
  head.add(cylM(0.05, 0.05, 0.04, dk, 0, -0.15, 0, 0.004, 12));
  if (o.pop) { const pf = new THREE.Group(); pf.position.set(0, h + 0.12, 0.2); g.add(pf); pf.add(outline(mesh(new THREE.TorusGeometry(0.13, 0.012, 6, 24), dk), 0.004));
    pf.add(mesh(new THREE.CircleGeometry(0.125, 24), new THREE.MeshBasicMaterial({ color: '#1a1a1e', transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }), { cast: false })); }
  g.userData.head = head; return g; }
// a music stand (atril) with a page: origin at the floor, the page faces +z
function musicStand(pageTex, h = 1.15) { const g = new THREE.Group(), dk = '#2a2a30';
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; g.add(tube(V(0, 0.3, 0), V(Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3), 0.012, dk)); }
  g.add(cylM(0.015, 0.015, h, dk, 0, h / 2, 0, 0.003, 8));
  const desk = new THREE.Group(); desk.position.y = h; desk.rotation.x = -0.45; g.add(desk);
  desk.add(box(0.5, 0.36, 0.015, dk, 0, 0.12, 0, 0.004)); desk.add(box(0.5, 0.04, 0.06, dk, 0, -0.06, 0.03, 0.003));
  const pg = plane(0.4, 0.3, toonMat('#ffffff', { map: pageTex }), 0, 0.13, 0.01); desk.add(pg); g.userData.page = pg; return g; }
// a typewriter (the office); userData.page (the sheet), .carriage (slides)
function typewriter(pageTex) { const g = new THREE.Group();
  g.add(rbox(0.5, 0.12, 0.4, 0.03, '#5a6a5a', 0, 0.06, 0, 0.008)); g.add(box(0.46, 0.08, 0.18, '#4a5a4a', 0, 0.15, -0.08, 0.006));
  for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) g.add(cylM(0.013, 0.013, 0.014, '#f4f0e8', -0.17 + k * 0.038 + (r % 2) * 0.012, 0.13 + r * 0.013, 0.15 - r * 0.036, 0.002, 8));
  const car = new THREE.Group(); car.position.set(0, 0.22, -0.1); g.add(car); g.userData.carriage = car;
  const roll = cylM(0.035, 0.035, 0.56, '#1a1a1a', 0, 0, 0, 0.004, 12); roll.rotation.z = PI / 2; car.add(roll); car.add(cylM(0.01, 0.01, 0.1, '#c8c8c8', 0.3, 0.02, 0.04, 0.002, 6).rotateX(PI / 2));
  const page = plane(0.24, 0.3, toonMat('#ffffff', { map: pageTex, side: THREE.DoubleSide }), 0, 0.14, -0.02); page.rotation.x = -0.2; car.add(page); g.userData.page = page;
  return g; }
// the photocopier: a big cabinet, the lid, the glass with a moving light bar (userData.bar), the output tray
function photocopier() { const g = new THREE.Group();
  g.add(rbox(1.1, 0.95, 0.7, 0.04, '#d8d4c8', 0, 0.475, 0, 0.01)); g.add(box(1.0, 0.06, 0.6, '#3a3a3e', 0, 0.98, 0, 0.004));
  const lid = box(1.06, 0.05, 0.66, '#c8c4b8', 0, 1.04, 0, 0.006); g.add(lid); g.userData.lid = lid;
  g.add(box(0.36, 0.12, 0.18, '#4a4a52', 0.38, 0.9, 0.38, 0.004)); for (let i = 0; i < 6; i++) g.add(box(0.04, 0.02, 0.03, i === 0 ? '#3ac860' : '#f4f0e8', 0.26 + i * 0.05, 0.97, 0.45, 0.002));
  const bar = mesh(new THREE.BoxGeometry(0.04, 0.02, 0.58), glowMat('#b8ffb8'), { cast: false }); bar.position.set(-0.4, 1.0, 0); g.add(bar); g.userData.bar = bar;
  g.add(box(0.5, 0.03, 0.4, '#9a968a', 0.78, 0.6, 0, 0.004)); for (let i = 0; i < 4; i++) g.add(box(0.34, 0.008, 0.26, ['#ffffff', '#a8c8f0', '#f0b8c8', '#f8e078'][i], 0.78, 0.62 + i * 0.009, (hash(i, 2) - 0.5) * 0.04, 0.002));
  for (let i = 0; i < 2; i++) g.add(box(0.9, 0.12, 0.04, '#c8c4b8', 0, 0.2 + i * 0.25, 0.355, 0.003));
  return g; }
// a reel-to-reel tape machine (dubbing): a tall cabinet, two reels (userData.reels, spin about z), heads, VU meters
function tapeMachine(vuTex) { const g = new THREE.Group();
  g.add(rbox(0.9, 1.5, 0.55, 0.03, '#b8b4a8', 0, 0.75, 0, 0.01)); g.add(box(0.84, 0.86, 0.02, '#2a2a30', 0, 1.06, 0.28, 0.004));
  const reels = [];
  for (const x of [-0.22, 0.22]) { const r = new THREE.Group(); r.position.set(x, 1.22, 0.31); g.add(r); r.add(cylM(0.17, 0.17, 0.02, '#c8ccd4', 0, 0, 0, 0.004, 28).rotateX(PI / 2)); r.add(cylM(0.12, 0.12, 0.03, '#5a3a22', 0, 0, 0.005, 0.002, 24).rotateX(PI / 2));
    for (let k = 0; k < 3; k++) { const h = box(0.05, 0.08, 0.035, '#2a2a30', 0, 0.06, 0.01, 0); const p = new THREE.Group(); p.rotation.z = k * PI * 2 / 3; p.add(h); r.add(p); } r.add(cylM(0.025, 0.025, 0.05, '#9aa0a8', 0, 0, 0.01, 0.002, 10).rotateX(PI / 2)); reels.push(r); }
  g.add(box(0.3, 0.1, 0.05, '#6a6a72', 0, 0.94, 0.3, 0.003)); const tp = tube(V(-0.22, 1.08, 0.33), V(0.22, 1.08, 0.33), 0.004, '#3a2414', 0); g.add(tp);
  if (vuTex) for (const x of [-0.18, 0.18]) g.add(plane(0.22, 0.12, toonMat('#ffffff', { map: vuTex }), x, 0.72, 0.281));
  for (let i = 0; i < 6; i++) g.add(box(0.06, 0.04, 0.04, ['#e8323a', '#3a3a3e', '#3a3a3e', '#3ac860', '#3a3a3e', '#ffd43b'][i], -0.25 + i * 0.1, 0.52, 0.29, 0.002));
  g.userData.reels = reels; return g; }
// a pint of bitter (the pub)
function pint(level = 0.85) { const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.042, 0.16, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#dde8f0', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }), { cast: false }).translateY(0.08));
  g.add(cylM(0.046, 0.04, 0.15 * level, '#b8661e', 0, 0.075 * level, 0, 0.002, 14)); g.add(cylM(0.047, 0.047, 0.02, '#f8f0dc', 0, 0.15 * level + 0.005, 0, 0.002, 14)); return g; }
// a folded or flat sheet held in the hand (the slip «YO SOY TU PADRE», a script page): a plane on a group, front +z
function sheet(w, h, mat) { const g = new THREE.Group(); const p = plane(w, h, mat); g.add(p); const back = plane(w, h, toonMat('#f4f0e4')); back.rotation.y = PI; back.position.z = -0.001; g.add(back); g.userData.face = p; return g; }
// a ceiling: a downward plane that casts no shadow (the sun still reaches the room), lifted by a little emissive glow
const ceiling = (w, d, col, glow, x, y, z, map) => { const m = mesh(new THREE.PlaneGeometry(w, d), toonMat(col, { emissive: glow, ...(map ? { map } : {}) }), { cast: false, receive: false }); m.rotation.x = PI / 2; m.position.set(x, y, z); return m; };
const plasterDraw = (base) => (c, W, H) => { c.fillStyle = base; c.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { c.fillStyle = hash(i, 5) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'; c.fillRect(hash(i, 6) * W, hash(i, 7) * H, 3, 3); } };
// a speech bubble / sign facing the camera (unlit, always crisp): plane w x h with a canvas
const signMat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...o });
// a 1980 audience: instanced blobs (body, head, and hair: a cap, a big perm/afro, or a centre parting with wings), each
// [x, y, z, yaw]; jump(dy) moves member i by dy(i) (applause, protests)
function blobCrowd(root, list, o = {}) { const n = list.length, m4 = new THREE.Matrix4(), col = new THREE.Color(), S0 = new THREE.Matrix4().makeScale(0, 0, 0);
  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.24, 0.3, 4, 10), toonMat('#ffffff'), n), head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 12, 10), toonMat('#ffffff'), n);
  const capH = new THREE.InstancedMesh(new THREE.SphereGeometry(0.235, 12, 8, 0, PI * 2, 0, 1.3), toonMat('#ffffff'), n), bigH = new THREE.InstancedMesh(new THREE.SphereGeometry(0.31, 12, 10), toonMat('#ffffff'), n);
  const tops = o.tops || ['#c8783a', '#6a8a3a', '#d8a83a', '#8a3a2a', '#3a5a8a', '#e8dcc0', '#7a4a8a', '#c8323a', '#2a3a4a', '#a86a3a'], skins = o.skins || [MSK, KSK, WSK, DSK, PSK], hairs = ['#16120e', '#3a2a1e', '#6a4a2a', '#c8a060', '#1e1612', '#8a5a2a'];
  const kind = (i) => (hash(i, 6) < 0.32 ? 1 : 0);
  const pose = (dy) => list.forEach(([x, y, z, ry = 0], i) => { const j = dy ? dy(i) : 0; m4.makeRotationY(ry); m4.setPosition(x, y + 0.42 + j, z); body.setMatrixAt(i, m4);
    m4.setPosition(x, y + 0.95 + j * 1.15, z); head.setMatrixAt(i, m4);
    if (kind(i)) { capH.setMatrixAt(i, S0); m4.makeRotationY(ry); m4.scale(V(1.05, 0.92, 1.05)); m4.setPosition(x, y + 1.02 + j * 1.15, z + 0.06); bigH.setMatrixAt(i, m4); }
    else { bigH.setMatrixAt(i, S0); m4.makeRotationY(ry); m4.setPosition(x, y + 0.98 + j * 1.15, z + 0.02); capH.setMatrixAt(i, m4); } });
  pose(null);
  list.forEach((_, i) => { body.setColorAt(i, col.set(tops[Math.floor(hash(i, 3) * tops.length)])); head.setColorAt(i, col.set(skins[Math.floor(hash(i, 4) * skins.length)])); const hc = hairs[Math.floor(hash(i, 5) * hairs.length)]; capH.setColorAt(i, col.set(hc)); bigH.setColorAt(i, col.set(hc)); });
  for (const m of [body, head, capH, bigH]) { m.castShadow = false; m.receiveShadow = true; root.add(m); }
  return { jump(dy) { pose(dy); for (const m of [body, head, capH, bigH]) m.instanceMatrix.needsUpdate = true; } }; }

// ================================================================ build
export async function build(ctx) {
  const { scene, actor } = ctx;
  const O = { stage: V(0, 0, 0), dress: V(400, 0, 0), office: V(-400, 0, 0), pub: V(0, 0, 400), cine: V(400, 0, 400), lobby: V(-400, 0, 400), booth: V(0, 0, -400) };
  const G = {};
  for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  Object.assign(O, { stageE: O.stage, cineV: O.cine });
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3);
  const P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, front, headW, place, cast, seatY, holdIn, holdBoth, handsToFace, clap, crossArms, chin, scratchHead, handOf, fwd, rightOf } = P;
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

  // ---------------------------------------------------------------- effects: sprites, dynamic canvases, props
  const TEX = Object.fromEntries(['star', 'excl', 'q', 'qy', 'glow', 'spark', 'smoke', 'haze', 'impact', 'drop', 'note', 'note2', 'dust', 'ring', 'shh', 'grr', 'anger', 'leaf', 'leaf2', 'snow', 'zip', 'gulp', 'oh', 'pop'].map((k) => [k, spriteTex(k)]));
  const sprites = Array.from({ length: 360 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, depthWrite: false })); s.visible = false; scene.add(s); return s; });
  let nSpr = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[nSpr++ % sprites.length]; s.visible = true; s.material.map = TEX[kind] || o.map || TEX.glow; s.material.rotation = o.rot || 0; s.material.opacity = o.op ?? 1; s.material.transparent = true; s.material.depthTest = o.depthTest ?? !o.top; s.material.color.set(o.col || '#ffffff'); s.material.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; s.renderOrder = o.top ? 20 : 0; s.position.copy(pos); s.scale.setScalar(size); if (o.sy) s.scale.y = size * o.sy; if (o.sx) s.scale.x = size * o.sx; return s; };
  const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
  const props = [];
  const prop = (g, s0) => { scene.add(g); props.push(g); g.visible = false; if (s0) g.userData.s0 = s0; return g; };
  const ad = (p, o) => { p.add(o); return o; };
  const sparkle = (c, P0, t0, o = {}) => { const a = c.t - t0; if (a < 0 || a > (o.dur ?? 0.6)) return; const n = o.n ?? 8, R = o.r ?? 0.5, k = 1 - a / (o.dur ?? 0.6);
    for (let i = 0; i < n; i++) { const ang = i / n * PI * 2 + hash(i, 7); spr(i % 2 ? 'spark' : 'star', P0.clone().add(V(Math.cos(ang) * R * (0.4 + a * 2), Math.sin(ang) * R * (0.4 + a * 2) * 0.8, 0.05)), (o.s ?? 0.16) * k * (0.7 + 0.5 * hash(i, 8)), { rot: ang + a * 4, add: !!o.add }); } };
  // smoke: n puffs drifting from a point (deterministic in t), o.dir drift, o.r spread, o.s size
  const smoke = (t, set, x, y, z, o = {}) => { const n = o.n ?? 10, d = o.dir || [-0.5, 0.25, 0.1];
    for (let i = 0; i < n; i++) { const a = ((t * (o.hz ?? 0.12)) + i / n) % 1, r = (o.r ?? 1.2) * (0.3 + a);
      spr('smoke', W3(set, x + d[0] * a * 6 + Math.sin(i * 2.1) * r, y + d[1] * a * 6 + 0.3 * Math.sin(i * 1.3 + t * 0.4), z + d[2] * a * 6 + Math.cos(i * 1.7) * r), (o.s ?? 1.6) * (0.5 + a), { op: (o.op ?? 0.32) * Math.sin(PI * a), rot: i + t * 0.1 }); } };
  // a gag sign (a plane facing the camera that pops in): canvas texture, size, popped by k
  const gag = (w, h, map) => { const g = prop(new THREE.Group()); const m = plane(w, h, signMat(map, { depthTest: false })); m.renderOrder = 30; g.add(m); g.userData.m = m; return g; };
  const faceCam = (o) => { o.quaternion.copy(ctx.camera.quaternion); };

  // ================================================================ 1. the Elstree stage, 1979: a plywood deck on tube scaffolding (~3 m), blue crash mats and
  // cardboard boxes beside it, arc lamps on stands, a giant fan, a smoke machine, the 35 mm camera on its dolly and rails,
  // canvas chairs, a «SILENCIO» sign with a red bulb, cables, the tea urn, black drapes and the lighting grid
  const STG = {}, PT = 2.6;
  {
    const g = G.stage;
    g.add(flat(80, 80, toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#5a5c62', 3), 16, 16) }), 0, 0, 0));
    // black drapes behind, a grey studio wall left and right, the lighting grid
    g.add(plane(60, 18, toonMat('#ffffff', { map: rtex(256, 64, curtainDraw('#16161c', '#2a2a34', 20), 6, 1) }), 0, 9, -14));
    for (const s of [-1, 1]) { const w = plane(40, 18, toonMat('#ffffff', { map: rtex(256, 256, concreteDraw('#4a4c54', 7), 6, 3) }), s * 16, 9, 2); w.rotation.y = -s * PI / 2; g.add(w); }
    { const tx = tex(512, 160, (c, W, H) => { c.clearRect(0, 0, W, H); fitLetter(c, 'ESTUDIO 4', W / 2, H / 2, W * 0.9, H * 0.7, '#e8e0c8', CH); }); const w = plane(7, 2.2, toonMat('#ffffff', { map: tx, transparent: true }), -15.9, 7.5, 5.5); w.rotation.y = PI / 2; g.add(w); }
    for (const z of [-8, -3.5, 1, 5.5]) g.add(cylM(0.06, 0.06, 26, '#3a3c44', 0, 9.6, z, 0.004, 8).rotateZ(PI / 2));
    for (const x of [-9, -3, 3, 9]) g.add(cylM(0.05, 0.05, 16, '#3a3c44', x, 9.6, -1.5, 0.004, 8).rotateX(PI / 2));
    for (let i = 0; i < 10; i++) { const x = -10 + (i % 5) * 5, z = i < 5 ? -3.5 : 5.5; g.add(cylM(0.22, 0.22, 0.45, '#2a2a30', x, 9.2, z, 0.008, 14)); g.add(mesh(new THREE.CircleGeometry(0.18, 16), glowMat('#fff2d8'), { cast: false }).translateX(x).translateY(8.97).translateZ(z).rotateX(PI / 2)); }
    // the deck: grey plywood, a dark fascia, tube scaffolding with ledgers, transoms, braces, couplers and base plates
    const ply = toonMat('#ffffff', { map: rtex(256, 256, plyDraw('#9a9ca0'), 3, 2) });
    g.add(box(5.6, 0.1, 3.6, ply, 0, PT - 0.05, -0.2, 0.012));
    g.add(box(5.6, 0.22, 0.05, '#3a3c42', 0, PT - 0.2, 1.6, 0.006));
    STG.posts = []; const XS = [-2.6, -1.3, 0, 1.3, 2.6], ZS = [-1.85, -0.2, 1.45];
    for (const x of XS) for (const z of ZS) { const top = x === 2.6 ? PT + 1.15 : z === -1.85 ? PT + 1.1 : PT - 0.1; g.add(tube(V(x, 0, z), V(x, top, z), 0.035, '#a8b0b8')); g.add(box(0.16, 0.02, 0.16, '#5a5e66', x, 0.01, z, 0.003)); STG.posts.push([x, z]); }
    for (const y of [0.35, 1.3, 2.25]) for (const z of [-1.85, 1.45]) { g.add(tube(V(-2.6, y, z), V(2.6, y, z), 0.03, '#a8b0b8')); for (const x of XS) g.add(ball(0.055, '#6a7078', x, y, z + (z > 0 ? 0.03 : -0.03), 0.003, 8)); }
    for (const y of [1.3, 2.25]) for (const x of XS) g.add(tube(V(x, y, -1.85), V(x, y, 1.45), 0.028, '#a8b0b8'));
    for (let i = 0; i < 4; i++) { const a = XS[i], b = XS[i + 1]; g.add(tube(i % 2 ? V(a, 0.35, 1.47) : V(a, 2.25, 1.47), i % 2 ? V(b, 2.25, 1.47) : V(b, 0.35, 1.47), 0.026, '#98a0a8')); }
    // handholds: the right edge rails and the back rail (the boy grips one)
    for (const y of [PT + 0.5, PT + 1.05]) g.add(tube(V(2.6, y, -1.85), V(2.6, y, 1.45), 0.03, '#a8b0b8'));
    g.add(tube(V(-2.6, PT + 1.0, -1.85), V(2.6, PT + 1.0, -1.85), 0.03, '#a8b0b8'));
    // the stair at the back right
    const nS = 12; for (let i = 0; i < nS; i++) { const y = PT - (i + 1) * PT / (nS + 1), z = -1.95 - (i + 0.5) * 0.29; g.add(box(1.0, 0.05, 0.3, ply, 1.5, y, z, 0.005)); }
    for (const x of [0.98, 2.02]) { g.add(tube(V(x, PT, -1.95), V(x, 0.05, -5.4), 0.04, '#7a6a52', 0.004)); g.add(tube(V(x, PT + 0.9, -1.95), V(x, 0.95, -5.4), 0.022, '#a8b0b8')); }
    // blue crash mats and cardboard boxes (for the falls)
    const foam = toonMat('#ffffff', { map: rtex(128, 128, foamDraw('#2e5ec8'), 2, 2) });
    g.add(rbox(2.8, 0.45, 3.2, 0.12, foam, 4.3, 0.225, -0.1, 0.014)); g.add(rbox(2.4, 0.35, 2.2, 0.1, foam, 4.4, 0.62, 0.2, 0.012));
    for (let i = 0; i < 9; i++) { const x = 6.2 + (i % 3) * 0.66, y = 0.3 + Math.floor(i / 3) * 0.6, z = -1.6 + (hash(i, 2) - 0.5) * 0.3; const b = box(0.62, 0.58, 0.62, i % 2 ? '#c89a5a' : '#b8884a', x, y, z, 0.008); b.rotation.y = (hash(i, 3) - 0.5) * 0.3; g.add(b); g.add(box(0.63, 0.06, 0.1, '#d8c8a0', x, y + 0.27, z, 0)); }
    // the giant fan on a rolling riser (blows towards -x: the cape flies to the left)
    STG.fan = bigFan(); STG.fan.position.set(7.6, 1.5, 0.3); STG.fan.rotation.y = -PI / 2 - 0.12; g.add(STG.fan); g.add(box(1.6, 1.5, 1.2, '#3a3c44', 7.6, 0.75, 0.3, 0.01));
    // the smoke machine and its hose
    g.add(rbox(0.7, 0.4, 0.45, 0.04, '#3a3a40', -3.9, 0.2, 1.4, 0.008)); g.add(cylM(0.06, 0.06, 0.3, '#2a2a30', -3.55, 0.3, 1.4, 0.004, 10).rotateZ(PI / 2)); g.add(box(0.1, 0.06, 0.02, '#e8323a', -3.9, 0.3, 1.63, 0));
    // arc lamps on stands (aimed at the deck), their beams
    STG.lamps = [];
    for (const [x, z, h, aim, col] of [[-6.2, -4.6, 4.6, [-0.4, PT + 1.6, 0.2], '#fff4dc'], [6.0, -6.0, 5.0, [0.6, PT + 1.4, -0.2], '#dce8ff'], [-5.4, 5.4, 3.8, [-0.2, PT + 1.4, 0.4], '#fff0d4']]) {
      const L = arcLamp({ h, glow: col }); L.position.set(x, 0, z); g.add(L); L.updateMatrixWorld(true);
      const hp = V(x, h + 0.36, z); L.userData.yoke.rotation.y = Math.atan2(aim[0] - x, aim[2] - z); const dh = Math.hypot(aim[0] - x, aim[2] - z); L.userData.head.rotation.x = -Math.atan2(aim[1] - hp.y, dh);
      const bm = beamCone(col, 11, 0.32, 2.4, 0.07); aimAt(bm, hp.clone().add(V(aim[0] - x, aim[1] - hp.y, aim[2] - z).normalize().multiplyScalar(0.4)), V(...aim)); g.add(bm); STG.lamps.push({ L, bm }); }
    // the 35 mm camera on its dolly and rails, aimed up at the deck
    for (const zz of [6.0, 6.6]) g.add(tube(V(-4.5, 0.04, zz), V(4.5, 0.04, zz), 0.03, '#9aa0a8'));
    for (let i = 0; i < 12; i++) g.add(box(0.12, 0.05, 0.9, '#6a4a2a', -4.3 + i * 0.78, 0.025, 6.3, 0.003));
    STG.cam = filmCam35(); STG.cam.position.set(0.9, 0, 6.3); STG.cam.rotation.y = PI - 0.1; STG.cam.userData.head.rotation.x = -0.32; g.add(STG.cam);
    // canvas chairs, the «SILENCIO» sign with its red bulb, the tea urn on a trestle table, cables, sandbags, a ladder
    const ch1 = directorChair('DIRECTOR'); ch1.position.set(-3.4, 0, 6.6); ch1.rotation.y = PI + 0.3; g.add(ch1);
    const ch2 = directorChair('PRODUCCIÓN'); ch2.position.set(-2.6, 0, 7.1); ch2.rotation.y = PI + 0.1; g.add(ch2);
    STG.sil = new THREE.Group(); STG.sil.position.set(-7.6, 0, -2.4); STG.sil.rotation.y = 0.55; g.add(STG.sil);
    STG.sil.add(cylM(0.04, 0.04, 3.6, '#2a2a30', 0, 1.8, 0, 0.004, 8)); STG.sil.add(box(1.8, 0.56, 0.12, '#1a1a1e', 0, 3.7, 0, 0.008));
    STG.sil.add(plane(1.66, 0.44, toonMat('#ffffff', { map: tex(512, 128, signDraw('SILENCIO', '#1a1a1e', '#ff4a3a', null, CH)) }), 0, 3.7, 0.061));
    STG.bulbM = glowMat('#ff2a1a'); STG.bulb = mesh(new THREE.SphereGeometry(0.14, 16, 12), STG.bulbM, { cast: false }); STG.bulb.position.set(0, 4.12, 0); STG.sil.add(STG.bulb); STG.sil.add(cylM(0.12, 0.14, 0.08, '#2a2a30', 0, 4.02, 0, 0.004, 12));
    const tt = new THREE.Group(); tt.position.set(-7.2, 0, 3.6); tt.rotation.y = 0.9; g.add(tt);
    tt.add(box(1.8, 0.05, 0.7, '#e8e0cc', 0, 0.8, 0, 0.006)); for (const s of [-1, 1]) tt.add(box(0.05, 0.8, 0.6, '#6a5a44', s * 0.75, 0.4, 0, 0.004));
    tt.add(cylM(0.16, 0.18, 0.45, '#b8bcc4', -0.5, 1.05, 0, 0.008, 18)); tt.add(cylM(0.04, 0.04, 0.08, '#2a2a30', -0.5, 1.32, 0, 0.003, 8)); tt.add(box(0.06, 0.04, 0.08, '#2a2a30', -0.5, 0.95, 0.18, 0.002));
    for (let i = 0; i < 6; i++) tt.add(cylM(0.045, 0.04, 0.09, i % 2 ? '#f4f0e4' : '#e8c8a0', 0.0 + (i % 3) * 0.14, 0.87, -0.12 + Math.floor(i / 3) * 0.2, 0.003, 10));
    tt.add(box(0.3, 0.12, 0.2, '#c83a2a', 0.6, 0.89, 0, 0.004));
    for (let i = 0; i < 4; i++) { const pts = []; for (let k = 0; k <= 8; k++) pts.push(V(-6 + i * 1.2 + k * 1.1, 0.03, 4.5 - i * 1.6 + 0.6 * Math.sin(k * 1.3 + i))); for (let k = 0; k < 8; k++) g.add(tube(pts[k], pts[k + 1], 0.03, '#141416', 0.002, 6)); }
    for (const [x, z] of [[-6.2, -4.6], [6.0, -6.0], [-5.4, 5.4]]) for (let k = 0; k < 2; k++) g.add(rbox(0.36, 0.14, 0.22, 0.05, '#6a5a3a', x + 0.5 - k * 0.2, 0.07, z + 0.4, 0.004));
    { const lad = new THREE.Group(); lad.position.set(-3.2, 0, -1.2); lad.rotation.set(0, 0.3, 0.18); g.add(lad); for (const s of [-1, 1]) lad.add(box(0.06, 3.4, 0.06, '#c8a050', s * 0.25, 1.7, 0, 0.004)); for (let i = 0; i < 9; i++) lad.add(box(0.5, 0.04, 0.05, '#c8a050', 0, 0.3 + i * 0.36, 0, 0.002)); }
    // painted flats leaning at the back (a canvas sky, a rock wall) and a monitor-free video village: the clapperboard table
    for (const [x, z, ry, c1, c2] of [[-9, -9, 0.3, '#8aa8c8', '#c8d8e8'], [-5.5, -10, 0.05, '#6a6460', '#8a847a'], [8.5, -9, -0.35, '#4a4e5a', '#6a6e7a']]) {
      const f = plane(3.6, 5.2, toonMat('#ffffff', { map: tex(128, 192, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, c1); gr.addColorStop(1, c2); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.strokeStyle = '#3a2a1a'; c.lineWidth = 6; c.strokeRect(0, 0, W, H); }) }), x, 2.6, z); f.rotation.set(-0.08, ry, 0); g.add(f); }
    STG.slateD = dyn(256, 192); STG.slateD.draw('s', slateDraw);
  }

  // ================================================================ 2. the director's dressing room by the stage (warm): a bulb mirror with the polaroid, the
  // dressing table, a costume rail with spare capes, a tea flask, a plywood folding screen, the door open to the corridor
  const DRS = {};
  {
    const g = G.dress, wall = toonMat('#ffffff', { map: rtex(128, 128, wallpaperDraw('#d8c8a0', '#c4b088'), 3, 2) });
    g.add(flat(12, 10, toonMat('#ffffff', { map: rtex(128, 128, carpetDraw('#7a4a3a'), 5, 4) }), 0, 0, 0));
    g.add(box(5.2, 3.4, 0.12, wall, -1.4, 1.7, -3.06, 0.01)); g.add(box(1.6, 3.4, 0.12, wall, 3.2, 1.7, -3.06, 0.01)); g.add(box(1.2, 0.8, 0.12, wall, 1.8, 3.0, -3.06, 0.01));
    g.add(box(0.12, 3.4, 8, wall, -4.06, 1.7, 0.9, 0.01)); g.add(box(0.12, 3.4, 8, wall, 4.06, 1.7, 0.9, 0.01));
    g.add(box(8.2, 0.12, 0.06, '#8a6a4a', 0, 0.06, -2.98, 0.003)); g.add(box(8.2, 0.06, 0.06, '#8a6a4a', 0, 2.4, -2.98, 0.003));
    // the ceiling: cream plaster, a cornice, a fluorescent fitting over the mirror and a round lamp over the screen
    g.add(ceiling(8.3, 8.2, '#e4d8bc', '#5a4c36', 0, 3.4, 0.9, rtex(128, 128, plasterDraw('#e4d8bc'), 4, 4)));
    for (const [w, d, x, z] of [[8.2, 0.12, 0, -2.94], [0.12, 8, -3.94, 0.9], [0.12, 8, 3.94, 0.9]]) g.add(mesh(new THREE.BoxGeometry(w, 0.1, d), toonMat('#c8b894'), { cast: false }).translateX(x).translateY(3.35).translateZ(z));
    g.add(mesh(new THREE.BoxGeometry(1.5, 0.07, 0.28), toonMat('#ecece4'), { cast: false }).translateX(-1.45).translateY(3.36).translateZ(-1.9)); g.add(mesh(new THREE.BoxGeometry(1.36, 0.03, 0.16), glowMat('#f4fff0'), { cast: false }).translateX(-1.45).translateY(3.32).translateZ(-1.9));
    g.add(mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.12, 20), glowMat('#fff0d0'), { cast: false }).translateX(0.6).translateY(3.34).translateZ(0.6));
    g.add(ceiling(3.0, 3.6, '#b8b4aa', '#3a3a36', 1.8, 3.2, -4.9));
    // the door frame and the open door; the corridor behind (concrete, a fluorescent tube, a fire bucket)
    for (const x of [1.18, 2.42]) g.add(box(0.08, 2.65, 0.18, '#6a4a30', x, 1.32, -3.04, 0.004)); g.add(box(1.32, 0.08, 0.18, '#6a4a30', 1.8, 2.62, -3.04, 0.004));
    { const dr = new THREE.Group(); dr.position.set(2.4, 0, -3.0); dr.rotation.y = 1.9; g.add(dr); dr.add(box(1.2, 2.58, 0.06, '#8a5a3a', -0.6, 1.29, 0, 0.008));
      dr.add(plane(0.5, 0.36, toonMat('#ffffff', { map: tex(256, 184, (c, W, H) => { c.fillStyle = '#fbf6e4'; c.fillRect(0, 0, W, H); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8); fitLetter(c, 'DIRECTOR', W / 2, H * 0.42, W * 0.84, H * 0.3, '#111', CH); fitLetter(c, '★', W / 2, H * 0.75, W * 0.3, H * 0.28, '#d8a020', FONT); }) }), -0.6, 1.7, 0.035)); dr.add(ball(0.04, '#c8a050', -1.08, 1.1, 0.05, 0.003, 8)); }
    g.add(flat(3.0, 4.0, toonMat('#ffffff', { map: rtex(128, 128, concreteDraw('#8a8a86', 5), 2, 2) }), 1.8, 0.005, -5.0));
    g.add(box(3.0, 3.2, 0.1, '#a8a49a', 1.8, 1.6, -6.6, 0.01)); for (const x of [0.4, 3.2]) g.add(box(0.1, 3.2, 3.6, '#a8a49a', x, 1.6, -4.9, 0.01));
    g.add(box(1.6, 0.08, 0.14, '#e8e8e0', 1.8, 3.05, -5.0, 0.004)); g.add(mesh(new THREE.BoxGeometry(1.4, 0.03, 0.08), glowMat('#f4fff4'), { cast: false }).translateX(1.8).translateY(3.0).translateZ(-5.0));
    g.add(cylM(0.15, 0.12, 0.3, '#d8322a', 2.9, 1.2, -6.4, 0.006, 14)); g.add(plane(0.5, 0.2, toonMat('#ffffff', { map: tex(256, 96, signDraw('PLATÓ 4 →', '#f4f0e4', '#1a1a1a', null, CH)) }), 1.2, 2.0, -6.54));
    // the bulb mirror and the dressing table
    const mx = -1.45, my = 1.72, mz = -2.98;
    g.add(box(1.5, 1.1, 0.06, '#e8dcc0', mx, my, mz, 0.008));
    g.add(plane(1.3, 0.92, toonMat('#ffffff', { map: tex(128, 96, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#c8d8e0'); gr.addColorStop(0.5, '#9ab0bc'); gr.addColorStop(1, '#c0d0d8'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(W * 0.1, 0); c.lineTo(W * 0.3, 0); c.lineTo(W * 0.05, H); c.lineTo(0, H); c.fill(); }) }), mx, my, mz + 0.035));
    DRS.bulbs = [];
    for (let i = 0; i < 16; i++) { let x, y; if (i < 6) { x = mx - 0.62 + i * 0.248; y = my + 0.6; } else if (i < 11) { x = mx - 0.8; y = my + 0.45 - (i - 6) * 0.22; } else { x = mx + 0.8; y = my + 0.45 - (i - 11) * 0.22; }
      const b = mesh(new THREE.SphereGeometry(0.055, 12, 10), glowMat('#fff2c8'), { cast: false }); b.position.set(x, y, mz + 0.07); g.add(b); DRS.bulbs.push(b); }
    DRS.pol = new THREE.Group(); DRS.pol.position.set(-1.95, 1.98, -2.935); DRS.pol.rotation.z = 0.1; g.add(DRS.pol);
    DRS.pol.add(box(0.27, 0.32, 0.006, '#f8f6ee', 0, 0, 0, 0.003)); DRS.pol.add(plane(0.26, 0.31, toonMat('#ffffff', { map: tex(256, 304, polaroidDraw) }), 0, 0, 0.004)); DRS.pol.add(box(0.12, 0.04, 0.008, '#f0e8a0', 0, 0.16, 0.006, 0));
    g.add(box(2.4, 0.06, 0.6, '#8a5a3a', mx, 0.82, -2.7, 0.008)); for (const s of [-1, 1]) g.add(box(0.06, 0.8, 0.55, '#7a4a2a', mx + s * 1.1, 0.4, -2.7, 0.006)); g.add(box(0.6, 0.18, 0.5, '#7a4a2a', mx + 0.7, 0.7, -2.7, 0.004));
    for (let i = 0; i < 5; i++) g.add(cylM(0.035, 0.035, 0.08 + 0.04 * hash(i, 2), ['#e8a0a0', '#f4e8c8', '#3a3a40', '#c8a050', '#a0c8e8'][i], mx - 0.9 + i * 0.12, 0.89 + 0.02 * hash(i, 2), -2.85, 0.003, 10));
    g.add(cylM(0.09, 0.08, 0.34, '#3a6a4a', mx + 0.85, 1.02, -2.82, 0.006, 14)); g.add(cylM(0.05, 0.05, 0.08, '#2a2a30', mx + 0.85, 1.22, -2.82, 0.003, 10));
    { const scr = box(0.32, 0.02, 0.42, '#f4f0e4', mx - 0.2, 0.86, -2.62, 0.003); scr.rotation.y = 0.2; g.add(scr); const cv = box(0.33, 0.01, 0.43, '#3a6ab8', mx - 0.2, 0.875, -2.62, 0.002); cv.rotation.y = 0.2; g.add(cv); }
    { const st = new THREE.Group(); st.position.set(mx - 0.85, 0, -2.25); g.add(st); st.add(cylM(0.22, 0.22, 0.08, '#c8322a', 0, 0.62, 0, 0.006, 18)); st.add(cylM(0.03, 0.03, 0.6, '#9aa0a8', 0, 0.3, 0, 0.003, 8)); st.add(cylM(0.2, 0.2, 0.03, '#2a2a30', 0, 0.02, 0, 0.003, 14)); }
    // the plywood folding screen (three panels) at x ~0.3: behind it the director tells the boy
    DRS.screen = new THREE.Group(); DRS.screen.position.set(0.35, 0, -1.6); g.add(DRS.screen);
    for (let k = 0; k < 3; k++) { const p = new THREE.Group(); p.position.set(0, 0, -0.85 + k * 0.62); p.rotation.y = (k % 2 ? 0.35 : -0.35); DRS.screen.add(p);
      p.add(box(0.05, 2.0, 0.6, toonMat('#ffffff', { map: tex(64, 192, (c, W, H) => { c.fillStyle = '#c8b088'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(90,60,30,0.2)'; for (let i = 0; i < 9; i++) c.fillRect(0, i * H / 9, W, 3); c.strokeStyle = '#6a4a2a'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6); }) }), 0, 1.06, 0, 0.008));
      p.add(box(0.06, 0.08, 0.06, '#4a3a2a', 0, 0.03, 0.24, 0.002)); p.add(box(0.06, 0.08, 0.06, '#4a3a2a', 0, 0.03, -0.24, 0.002)); }
    // the costume rail (spare capes lined in maroon, a garment bag), a sofa, a standard lamp, a framed poster
    { const rl = new THREE.Group(); rl.position.set(3.1, 0, -1.2); rl.rotation.y = -PI / 2; g.add(rl);
      for (const s of [-1, 1]) rl.add(cylM(0.025, 0.025, 1.9, '#9aa0a8', s * 0.8, 0.95, 0, 0.003, 8)); rl.add(cylM(0.022, 0.022, 1.7, '#9aa0a8', 0, 1.88, 0, 0.003, 8).rotateZ(PI / 2));
      for (let k = 0; k < 4; k++) { const cp = new THREE.Group(); cp.position.set(-0.6 + k * 0.3, 1.86, 0); rl.add(cp); cp.add(box(0.36, 0.03, 0.03, '#3a3a40', 0, 0, 0, 0.002));
        const cm = outline(mesh(new THREE.CylinderGeometry(0.12, 0.22, 1.1, 14, 1, true, PI * 0.15, PI * 1.7), toonMat(k === 3 ? '#4a5a6a' : '#16161c', { side: THREE.FrontSide })), 0.008); cm.position.y = -0.58; cp.add(cm);
        if (k < 3) { const li = mesh(cm.geometry, toonMat('#7a1424', { side: THREE.BackSide })); li.position.y = -0.58; cp.add(li); } } }
    { const so = new THREE.Group(); so.position.set(-3.3, 0, 0.4); so.rotation.y = PI / 2; g.add(so); so.add(rbox(1.8, 0.4, 0.8, 0.08, '#5a7a5a', 0, 0.35, 0, 0.01)); so.add(rbox(1.8, 0.6, 0.2, 0.08, '#4a6a4a', 0, 0.75, -0.32, 0.01)); for (const s of [-1, 1]) so.add(rbox(0.2, 0.5, 0.8, 0.06, '#4a6a4a', s * 0.95, 0.55, 0, 0.008)); }
    DRS.lamp = K.lamp(g, { kind: 'floor', x: -3.4, y: 0, z: -2.3, color: '#ffd8a0', power: 4, light: { intensity: 2.0, distance: 6 } });
    { const pf = plane(0.9, 1.3, toonMat('#ffffff', { map: tex(128, 192, posterDraw(1)) }), -3.99, 1.8, -0.6); pf.rotation.y = PI / 2; g.add(pf); g.add(box(0.03, 1.38, 0.98, '#1a1a1a', -4.0, 1.8, -0.6, 0.003)); }
  }

  // ================================================================ 3. the production office (the script room): a typist at an electric typewriter, the
  // photocopier, coloured revision pages, the «CONFIDENCIAL» stamp, a briefcase with a padlock, a dial phone, the cork
  // board with the shooting schedule, a door to the corridor (the villain peeks in)
  const OFF = {};
  {
    const g = G.office, wall = toonMat('#ffffff', { map: rtex(128, 128, wallpaperDraw('#c8d0b0', '#b8c09a'), 3, 2) });
    g.add(flat(14, 12, toonMat('#ffffff', { map: rtex(128, 128, tileDraw('#a89a80', '#8a7c64', 8, '#b8aa90'), 7, 6) }), 0, 0, 0));
    g.add(box(6.6, 3.6, 0.12, wall, -1.9, 1.8, -4.06, 0.01)); g.add(box(1.4, 3.6, 0.12, wall, 4.5, 1.8, -4.06, 0.01)); g.add(box(1.4, 0.3, 0.12, wall, 3.2, 3.45, -4.06, 0.01));
    g.add(box(0.12, 3.6, 9, wall, -5.2, 1.8, 0.4, 0.01)); g.add(box(0.12, 3.6, 9, wall, 5.2, 1.8, 0.4, 0.01));
    g.add(box(10.4, 0.9, 0.04, '#8a7a5a', 0, 0.45, -3.98, 0.003));
    // the door (open inwards) and the corridor behind
    for (const x of [2.46, 3.94]) g.add(box(0.08, 3.3, 0.2, '#5a4a3a', x, 1.65, -4.04, 0.004)); g.add(box(1.56, 0.08, 0.2, '#5a4a3a', 3.2, 3.3, -4.04, 0.004));
    { const dr = new THREE.Group(); dr.position.set(3.9, 0, -3.95); dr.rotation.y = -1.35; g.add(dr); dr.add(box(1.4, 3.25, 0.06, '#7a6a52', -0.7, 1.63, 0, 0.008)); dr.add(plane(0.7, 0.5, glowMat('#dce8f0'), -0.7, 2.4, 0.035));
      dr.add(plane(0.56, 0.2, toonMat('#ffffff', { map: tex(256, 96, signDraw('GUION', '#f4f0e4', '#1a1a1a', null, CH)) }), -0.7, 1.7, 0.035)); dr.add(ball(0.04, '#c8a050', -1.28, 1.1, 0.05, 0.003, 8)); }
    g.add(flat(3, 3, '#8a8478', 3.2, 0.004, -5.4)); g.add(box(3, 3.6, 0.1, '#b8b4a4', 3.2, 1.8, -6.9, 0.01)); for (const x of [1.7, 4.7]) g.add(box(0.1, 3.6, 3, '#b8b4a4', x, 1.8, -5.4, 0.01));
    // windows with blinds, the cork board, a wall clock
    for (const x of [-4.0, -2.2]) { g.add(plane(1.4, 1.5, glowMat('#cfe0ec'), x, 1.95, -3.99)); for (let i = 0; i < 12; i++) g.add(box(1.42, 0.06, 0.02, '#e8e4d8', x, 1.25 + i * 0.12, -3.97, 0.001)); g.add(box(1.5, 0.06, 0.1, '#e8e4d8', x, 1.2, -3.95, 0.003)); }
    g.add(plane(1.9, 1.15, toonMat('#ffffff', { map: tex(512, 312, corkDraw) }), 0.6, 2.0, -3.99));
    { const ck = new THREE.Group(); ck.position.set(1.95, 2.85, -3.98); g.add(ck); ck.add(cylM(0.2, 0.2, 0.04, '#f4f0e4', 0, 0, 0, 0.006, 24).rotateX(PI / 2)); OFF.hM = box(0.012, 0.15, 0.01, '#111', 0, 0.06, 0.03, 0); ck.add(OFF.hM); ck.add(box(0.016, 0.1, 0.01, '#111', 0.03, 0.03, 0.03, 0).rotateZ(-0.9)); }
    // fluorescent ceiling lamps
    for (const [x, z] of [[-2.5, -1.5], [1.5, -1.5], [-2.5, 1.5], [1.5, 1.5]]) { g.add(box(1.4, 0.08, 0.3, '#e8e8e0', x, 3.5, z, 0.004)); g.add(mesh(new THREE.BoxGeometry(1.3, 0.02, 0.2), glowMat('#f4fff0'), { cast: false }).translateX(x).translateY(3.45).translateZ(z)); }
    // the typist's desk: an electric typewriter, a dial phone, an in-tray
    const desk = (x, z, ry, w = 1.6) => { const d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = ry; g.add(d); d.add(box(w, 0.06, 0.8, '#7a5a3a', 0, 0.76, 0, 0.008)); d.add(box(0.5, 0.72, 0.74, '#6a4a2e', w / 2 - 0.3, 0.37, 0, 0.006)); d.add(box(0.05, 0.72, 0.7, '#6a4a2e', -w / 2 + 0.05, 0.37, 0, 0.004)); for (let i = 0; i < 3; i++) d.add(box(0.4, 0.02, 0.02, '#c8c0a8', w / 2 - 0.3, 0.2 + i * 0.22, 0.38, 0)); return d; };
    OFF.d1 = desk(-0.55, -2.0, 0.25); OFF.tw = typewriter(tex(128, 160, pageDraw('#ffffff', [], {}))); OFF.tw.position.set(-0.1, 0.79, 0.05); OFF.d1.add(OFF.tw);
    { const ph = new THREE.Group(); ph.position.set(0.55, 0.79, -0.15); OFF.d1.add(ph); ph.add(box(0.22, 0.09, 0.24, '#d8322a', 0, 0.045, 0, 0.005)); ph.add(cylM(0.06, 0.06, 0.01, '#f4f0e8', 0, 0.1, 0.06, 0.003, 14).rotateX(1.0)); ph.add(box(0.26, 0.05, 0.06, '#c82a22', 0, 0.13, -0.04, 0.004)); }
    for (let i = 0; i < 3; i++) OFF.d1.add(box(0.3, 0.012, 0.4, ['#a8c8f0', '#f0b8c8', '#f8e078'][i], -0.6, 0.8 + i * 0.012, -0.1 + i * 0.01, 0.002));
    OFF.chair1 = new THREE.Group(); OFF.chair1.position.set(-0.4, 0, -1.25); OFF.chair1.rotation.y = 0.25 + PI; g.add(OFF.chair1); OFF.chair1.add(rbox(0.5, 0.08, 0.5, 0.03, '#3a5a8a', 0, 0.5, 0, 0.006)); OFF.chair1.add(rbox(0.46, 0.5, 0.06, 0.03, '#3a5a8a', 0, 0.85, 0.24, 0.006)); OFF.chair1.add(cylM(0.035, 0.035, 0.45, '#2a2a30', 0, 0.25, 0, 0.003, 8)); OFF.chair1.add(cylM(0.25, 0.25, 0.04, '#2a2a30', 0, 0.04, 0, 0.003, 5));
    // the second desk: stacks of coloured revision pages, the CONFIDENCIAL stamp and its pad, a briefcase with a padlock
    OFF.d2 = desk(1.2, -0.5, -0.15, 1.8);
    const cols = ['#ffffff', '#a8c8f0', '#f0b8c8', '#f8e078', '#b8e8b8'];
    for (let s = 0; s < 4; s++) for (let i = 0; i < 6; i++) OFF.d2.add(box(0.3, 0.012, 0.4, cols[(s + i) % 5], -0.65 + s * 0.34, 0.8 + i * 0.013, -0.12 + 0.02 * Math.sin(i * 3 + s), 0.001));
    OFF.d2.add(box(0.2, 0.025, 0.14, '#2a2a30', 0.55, 0.8, 0.2, 0.003)); OFF.d2.add(box(0.17, 0.01, 0.11, '#d8222a', 0.55, 0.815, 0.2, 0));
    { const bc = new THREE.Group(); bc.position.set(0.45, 0.79, -0.2); bc.rotation.y = 0.3; OFF.d2.add(bc); bc.add(rbox(0.5, 0.34, 0.12, 0.03, '#5a3a22', 0, 0.17, 0, 0.008)); bc.add(box(0.16, 0.04, 0.04, '#3a2414', 0, 0.38, 0, 0.003)); bc.add(box(0.06, 0.07, 0.03, '#c8a050', 0, 0.28, 0.07, 0.002)); const lk = outline(mesh(new THREE.TorusGeometry(0.025, 0.008, 6, 12, PI), toonMat('#c8c8d0')), 0.002); lk.position.set(0, 0.33, 0.075); bc.add(lk); }
    OFF.stamp = prop(new THREE.Group()); { const st = OFF.stamp; st.add(cylM(0.035, 0.035, 0.1, '#6a3a22', 0, 0.09, 0, 0.004, 12)); st.add(ball(0.05, '#6a3a22', 0, 0.16, 0, 0.004, 12)); st.add(box(0.16, 0.035, 0.09, '#2a2a30', 0, 0.025, 0, 0.003)); st.add(box(0.15, 0.008, 0.08, '#d8222a', 0, 0.004, 0, 0)); }
    // the photocopier against the back wall, filing cabinets, a coat stand, a water cooler, a bin of crumpled pages
    OFF.copier = photocopier(); OFF.copier.position.set(-3.7, 0, -3.4); g.add(OFF.copier);
    for (let i = 0; i < 2; i++) { g.add(rbox(0.6, 1.4, 0.65, 0.02, '#7a8a8a', 4.4, 0.7, -2.2 + i * 0.7, 0.01)); for (let k = 0; k < 3; k++) g.add(box(0.02, 0.04, 0.3, '#c8c8c0', 4.08, 0.35 + k * 0.42, -2.2 + i * 0.7, 0.002)); }
    { const cs = new THREE.Group(); cs.position.set(-4.6, 0, -2.6); g.add(cs); cs.add(cylM(0.03, 0.03, 1.9, '#5a3a22', 0, 0.95, 0, 0.003, 8)); cs.add(cylM(0.22, 0.25, 0.04, '#5a3a22', 0, 0.02, 0, 0.003, 10)); cs.add(rbox(0.45, 0.9, 0.2, 0.08, '#8a6a3a', 0.1, 1.35, 0.1, 0.008)); cs.add(ball(0.13, '#3a3a40', -0.08, 1.95, 0.05, 0.004, 10)); }
    g.add(cylM(0.17, 0.14, 0.36, '#7a8a9a', -0.3, 0.18, -2.9, 0.006, 14)); for (let i = 0; i < 4; i++) g.add(ball(0.06, '#f4f0e4', -0.3 + (hash(i, 1) - 0.5) * 0.15, 0.38 + 0.03 * i, -2.9 + (hash(i, 2) - 0.5) * 0.15, 0.003, 8));
    // the corridor pages: a stack on the floor by the copier
    OFF.pageD = dyn(256, 320);
  }

  // ================================================================ 4. an English pub near the studios, 1979: the wooden bar with hand pumps, bottles, a
  // dartboard, a patterned carpet, green wallpaper over wood panelling, a window to the street (leaves fall, then snow)
  const PUB = {};
  {
    const g = G.pub, wall = toonMat('#ffffff', { map: rtex(128, 128, wallpaperDraw('#2e5a44', '#24483a'), 4, 2) }), pan = toonMat('#ffffff', { map: rtex(128, 128, woodDraw('#6a3e22', '#4a2a16'), 4, 1) });
    g.add(flat(14, 12, toonMat('#ffffff', { map: rtex(256, 256, pubCarpetDraw, 4, 4) }), 0, 0, 0));
    g.add(box(10.6, 3.4, 0.12, wall, 0, 1.7, -4.06, 0.01)); g.add(box(0.12, 3.4, 9, wall, -5.3, 1.7, 0.4, 0.01)); g.add(box(0.12, 3.4, 9, wall, 5.3, 1.7, 0.4, 0.01));
    g.add(box(10.5, 1.1, 0.05, pan, 0, 0.55, -3.98, 0.004)); g.add(box(0.05, 1.1, 9, pan, -5.22, 0.55, 0.4, 0.004)); g.add(box(10.5, 0.08, 0.1, '#4a2a16', 0, 1.12, -3.95, 0.003));
    for (const x of [-4, -1.5, 1, 3.5]) g.add(box(0.25, 0.25, 9, '#4a2a16', x, 3.3, 0.4, 0.006));
    g.add(ceiling(10.7, 9.2, '#e8d8b4', '#6a4a2a', 0, 3.42, 0.4, rtex(128, 128, plasterDraw('#e8d8b4'), 5, 4)));
    // the window to the street (right of the back wall): the street outside, small panes, a sill with a plant
    PUB.win = V(2.6, 1.95, -4.0);
    PUB.outD = dyn(512, 384);
    g.add(plane(2.4, 1.6, new THREE.MeshBasicMaterial({ map: PUB.outD.tex, toneMapped: false }), 2.6, 1.95, -3.99));
    g.add(box(2.6, 0.1, 0.2, '#4a2a16', 2.6, 1.12, -3.95, 0.004)); g.add(box(2.6, 0.1, 0.12, '#4a2a16', 2.6, 2.78, -4.0, 0.004)); for (const x of [1.35, 3.85]) g.add(box(0.1, 1.76, 0.12, '#4a2a16', x, 1.95, -4.0, 0.004));
    for (const x of [1.95, 2.6, 3.25]) g.add(box(0.04, 1.62, 0.04, '#4a2a16', x, 1.95, -4.0, 0)); for (const y of [1.55, 1.95, 2.35]) g.add(box(2.42, 0.04, 0.04, '#4a2a16', 2.6, y, -4.0, 0));
    g.add(cylM(0.1, 0.08, 0.16, '#b8623a', 3.4, 1.25, -3.92, 0.004, 12)); g.add(ball(0.14, '#3a7a3a', 3.4, 1.42, -3.92, 0.004, 10));
    // the bar along the left of the back wall: counter, hand pumps, the back shelves with bottles and a mirror
    const bar = new THREE.Group(); bar.position.set(-2.3, 0, -2.6); g.add(bar); PUB.bar = bar;
    bar.add(box(4.4, 1.05, 0.7, pan, 0, 0.525, 0, 0.01)); bar.add(box(4.6, 0.08, 0.86, '#4a2a16', 0, 1.09, 0, 0.006)); bar.add(box(4.4, 0.06, 0.05, '#c8a050', 0, 0.12, 0.38, 0.002));
    for (let i = 0; i < 4; i++) { const x = -1.2 + i * 0.5; bar.add(cylM(0.04, 0.05, 0.18, '#e8e0c8', x, 1.22, 0.1, 0.003, 10)); const h = cylM(0.025, 0.03, 0.36, i % 2 ? '#2a1a10' : '#e8e0c8', x, 1.48, 0.12, 0.003, 8); h.rotation.x = 0.2; bar.add(h); bar.add(box(0.08, 0.1, 0.02, ['#d8322a', '#2a6a3a', '#c8a020', '#2a3a8a'][i], x, 1.55, 0.17, 0.002)); }
    bar.add(box(4.4, 2.2, 0.06, '#3a2216', 0, 2.2, -1.35, 0.006)); bar.add(plane(2.0, 0.9, toonMat('#ffffff', { map: tex(64, 32, (c, W, H) => { c.fillStyle = '#8aa0a8'; c.fillRect(0, 0, W, H); }) }), 0, 2.5, -1.31));
    for (const y of [1.6, 2.0]) { bar.add(box(4.2, 0.04, 0.25, '#4a2a16', 0, y, -1.2, 0.003)); for (let i = 0; i < 18; i++) { if (i > 5 && i < 12 && y > 1.8) continue; const x = -2.0 + i * 0.23; bar.add(cylM(0.04, 0.045, 0.2 + 0.06 * hash(i, y), ['#2a6a3a', '#8a3a1a', '#d8c87a', '#3a2a1a', '#c8d8e0'][i % 5], x, y + 0.13, -1.2, 0.003, 8)); } }
    // the dartboard on the left wall, a chalk scoreboard, darts in it
    PUB.dart = new THREE.Group(); PUB.dart.position.set(-5.2, 1.75, -0.4); PUB.dart.rotation.y = PI / 2; g.add(PUB.dart);
    PUB.dart.add(cylM(0.34, 0.34, 0.06, '#1a1a1a', 0, 0, 0, 0.006, 32).rotateX(PI / 2)); PUB.dart.add(mesh(new THREE.CircleGeometry(0.33, 40), toonMat('#ffffff', { map: tex(256, 256, dartDraw) }), { cast: false }).translateZ(0.032));
    PUB.darts = [0, 1, 2].map((i) => { const d = new THREE.Group(); d.add(cylM(0.008, 0.012, 0.12, '#c8c8d0', 0, 0, 0.06, 0.002, 6).rotateX(PI / 2)); d.add(box(0.05, 0.002, 0.04, '#e8323a', 0, 0, 0.13, 0)); d.add(box(0.002, 0.05, 0.04, '#e8323a', 0, 0, 0.13, 0)); d.position.set(-0.06 + i * 0.07, 0.05 - i * 0.06, 0.04); PUB.dart.add(d); return d; });
    { const sb = plane(0.6, 0.8, toonMat('#ffffff', { map: tex(128, 172, (c, W, H) => { c.fillStyle = '#1a2a22'; c.fillRect(0, 0, W, H); c.strokeStyle = '#6a4a2a'; c.lineWidth = 10; c.strokeRect(0, 0, W, H); c.fillStyle = 'rgba(240,240,230,0.85)'; c.font = `700 22px ${FONT}`; c.textAlign = 'center'; ['501', '441', '380', '312', '260'].forEach((s, i) => c.fillText(s, W / 2, 34 + i * 28)); }) }), -5.22, 1.75, 0.6); sb.rotation.y = PI / 2; g.add(sb); }
    // tables, stools, a bench seat along the right wall, sconces, a fireplace glow
    PUB.table = V(1.9, 0, -1.3);
    { const tb = new THREE.Group(); tb.position.copy(PUB.table); g.add(tb); tb.add(cylM(0.55, 0.55, 0.05, '#5a3218', 0, 0.74, 0, 0.008, 28)); tb.add(cylM(0.05, 0.07, 0.7, '#3a2010', 0, 0.37, 0, 0.004, 10)); tb.add(cylM(0.3, 0.32, 0.04, '#3a2010', 0, 0.02, 0, 0.004, 16));
      tb.add(cylM(0.06, 0.06, 0.01, '#f4e8c8', -0.2, 0.775, 0.1, 0.002, 12)); tb.add(cylM(0.06, 0.06, 0.01, '#f4e8c8', 0.22, 0.775, -0.05, 0.002, 12)); }
    for (const [x, z] of [[-1.8, 1.2], [3.6, 0.8], [-0.4, 2.4]]) { const tb = new THREE.Group(); tb.position.set(x, 0, z); g.add(tb); tb.add(cylM(0.45, 0.45, 0.05, '#5a3218', 0, 0.74, 0, 0.008, 24)); tb.add(cylM(0.05, 0.07, 0.7, '#3a2010', 0, 0.37, 0, 0.004, 10)); const pt = pint(0.4 + 0.5 * hash(x, z)); pt.position.set(0.1, 0.765, 0); tb.add(pt); }
    PUB.stool = (x, z) => { const s = new THREE.Group(); s.position.set(x, 0, z); g.add(s); s.add(cylM(0.2, 0.2, 0.06, '#8a2a22', 0, 0.5, 0, 0.005, 16)); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; s.add(tube(V(Math.sin(a) * 0.12, 0.48, Math.cos(a) * 0.12), V(Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2), 0.02, '#4a2a16')); } return s; };
    PUB.stool(PUB.table.x - 0.72, PUB.table.z + 0.05); PUB.stool(PUB.table.x + 0.72, PUB.table.z + 0.05);
    g.add(rbox(0.6, 0.45, 5, 0.06, '#7a2a22', 4.9, 0.25, 0.6, 0.01)); g.add(rbox(0.15, 0.6, 5, 0.06, '#6a2018', 5.15, 0.75, 0.6, 0.01));
    for (const [x, z, ry] of [[-5.2, -2.2, PI / 2], [5.2, -1.4, -PI / 2], [5.2, 2.2, -PI / 2]]) { const L = K.lamp(g, { kind: 'sconce', x, y: 2.3, z, color: '#ffc070', power: 4, light: false }); L.group.rotation.y = ry; }
    PUB.lamp = K.lamp(g, { kind: 'pendant', x: 1.9, y: 3.2, z: -1.3, drop: 0.9, color: '#ffcf8a', power: 4, shade: '#2a5a3a', light: { intensity: 2.2, distance: 7 } });
    { const fp = new THREE.Group(); fp.position.set(-5.2, 0, 2.0); fp.rotation.y = PI / 2; g.add(fp); fp.add(box(1.6, 1.2, 0.3, '#6a3a2a', 0, 0.6, 0.05, 0.01)); fp.add(box(0.9, 0.7, 0.32, '#1a0e0a', 0, 0.4, 0.06, 0.004)); fp.add(box(1.8, 0.08, 0.4, '#4a2a16', 0, 1.24, 0.08, 0.004));
      fp.add(mesh(new THREE.PlaneGeometry(0.7, 0.4), glowMat('#ff8a3a'), { cast: false }).translateY(0.28).translateZ(0.23)); PUB.fire = fp; }
  }

  // ================================================================ 5. a cinema in 1980 (generic): raked rows of red velvet seats, the screen (white light only:
  // never an image of the film), curtains, sconces, the projection booth window and the dusty beam; the lobby: an 80s carpet,
  // a sweets counter with a popcorn machine, generic posters, a velvet rope, the usherette
  const CIN = {};
  const ROWY = (i) => 0.2 * i, ROWZ = (i) => -3.6 + i * 1.2;
  {
    const g = G.cine;
    g.add(flat(16, 28, toonMat('#ffffff', { map: rtex(128, 128, carpetDraw('#4a1a22'), 8, 14) }), 0, 0, 0));
    for (let i = 0; i < 11; i++) g.add(box(15.6, ROWY(i) + 0.02, 1.2, '#3a1418', 0, (ROWY(i) + 0.02) / 2, ROWZ(i), 0.01));
    const wm = toonMat('#ffffff', { map: rtex(128, 128, curtainDraw('#3a1420', '#6a2232'), 4, 1) });
    for (const s of [-1, 1]) { g.add(box(0.2, 8, 28, wm, s * 8, 4, 0, 0.02)); for (let k = 0; k < 5; k++) { const L = K.lamp(g, { kind: 'sconce', x: s * 7.88, y: 2.8, z: -6 + k * 3.8, color: '#ffc070', power: 3, light: false }); L.group.rotation.y = -s * PI / 2; } }
    g.add(box(16.2, 0.3, 28, '#140a0e', 0, 8.0, 0, 0.02)); g.add(box(16.2, 8, 0.2, '#22121a', 0, 4, 12.6, 0.02));
    g.add(box(16, 0.8, 1.4, '#22121a', 0, 0.4, -9.6, 0.02));
    CIN.scrM = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }); CIN.scr = plane(11, 4.6, CIN.scrM, 0, 3.9, -10.1); g.add(CIN.scr);
    g.add(box(11.8, 0.5, 0.2, '#111', 0, 6.45, -10.05, 0.01)); g.add(box(11.8, 0.3, 0.2, '#111', 0, 1.5, -10.05, 0.01));
    for (const s of [-1, 1]) g.add(plane(2.6, 7.2, toonMat('#ffffff', { map: rtex(128, 64, curtainDraw('#7a1424', '#b82a36'), 2, 1), side: THREE.DoubleSide }), s * 6.9, 3.6, -9.95));
    // seats: instanced backs and cushions (gaps: you in row 4, the lady and her husband in row 5)
    const rows = 10, per = 18, n = rows * per, seatBack = new THREE.InstancedMesh(new RoundedBoxGeometry(0.66, 0.72, 0.12, 2, 0.05), toonMat('#b8242e'), n), seatC = new THREE.InstancedMesh(new RoundedBoxGeometry(0.62, 0.12, 0.5, 2, 0.04), toonMat('#a01e28'), n);
    const m4 = new THREE.Matrix4(), crowdL = []; CIN.seatX = (j) => -6.4 + j * 0.8; CIN.ROWY = ROWY; CIN.ROWZ = ROWZ;
    let k = 0; for (let i = 0; i < rows; i++) for (let j = 0; j < per; j++) { const x = CIN.seatX(j), y = ROWY(i), z = ROWZ(i);
      m4.makeTranslation(x, y + 0.76, z + 0.32); seatBack.setMatrixAt(k, m4); m4.makeTranslation(x, y + 0.44, z); seatC.setMatrixAt(k, m4); k++;
      if ((i === 4 && j >= 7 && j <= 9) || (i === 5 && j >= 7 && j <= 9) || (i <= 3 && j === 8) || hash(i * 31 + j, 3) < 0.1) continue; crowdL.push([x, y + 0.14, z - 0.05, PI]); }
    for (const m of [seatBack, seatC]) { m.castShadow = false; m.receiveShadow = true; g.add(m); }
    CIN.crowd = blobCrowd(g, crowdL);
    // the booth window at the back, the projector glare, the beam with dust
    CIN.boothP = V(0, 6.0, 12.45);
    g.add(box(2.0, 1.0, 0.3, '#0e0a0c', 0, 6.0, 12.5, 0.006)); g.add(plane(1.4, 0.6, glowMat('#fff0c8'), 0, 6.0, 12.48).rotateY(PI));
    CIN.beam = beamCone('#dce8ff', 23.2, 0.3, 3.4, 0.09); aimAt(CIN.beam, CIN.boothP, V(0, 3.9, -10.1)); g.add(CIN.beam);
    CIN.beamDir = V(0, 3.9, -10.1).sub(CIN.boothP).normalize();
    // the booth (seen in cinema!): the projector behind the window, a reel
    { const pj = new THREE.Group(); pj.position.set(0, 4.9, 13.4); pj.rotation.y = PI; g.add(pj); pj.add(box(0.6, 0.5, 1.0, '#4a5a6a', 0, 1.1, 0, 0.008)); pj.add(cylM(0.1, 0.09, 0.34, '#1a1a1e', 0, 1.1, 0.64, 0.004, 14).rotateX(PI / 2));
      CIN.reels = []; for (const [y, z] of [[1.85, -0.2], [0.55, -0.2]]) { const r = new THREE.Group(); r.position.set(0.34, y, z); pj.add(r); r.add(cylM(0.45, 0.45, 0.05, '#9aa0a8', 0, 0, 0, 0.008, 28).rotateZ(PI / 2)); for (let q = 0; q < 3; q++) { const sp = box(0.06, 0.74, 0.06, '#5a6068', 0.03, 0, 0, 0); sp.rotation.x = q * PI / 3; r.add(sp); } CIN.reels.push(r); }
      pj.add(cylM(0.12, 0.16, 0.9, '#3a3a44', 0, 0.45, 0, 0.006, 12)); g.add(box(4, 0.1, 3, '#1a1416', 0, 4.9, 13.6, 0.004)); g.add(box(4, 3, 0.1, '#1a1416', 0, 6.4, 15, 0.004)); }
  }
  const LOB = {};
  {
    const g = G.lobby, wall = toonMat('#ffffff', { map: rtex(128, 128, wallpaperDraw('#6a2a3a', '#5a2232'), 4, 2) });
    g.add(flat(16, 14, toonMat('#ffffff', { map: rtex(256, 256, lobbyCarpetDraw, 5, 4) }), 0, 0, 0));
    g.add(box(14, 3.8, 0.12, wall, 0, 1.9, -4.56, 0.01)); for (const s of [-1, 1]) g.add(box(0.12, 3.8, 10, wall, s * 7, 1.9, 0.4, 0.01));
    g.add(box(14, 0.12, 0.08, '#c8a050', 0, 2.7, -4.48, 0.003));
    // the ceiling: burgundy coffers between gold beams, rows of marquee bulbs along the beams, a chandelier in the middle
    g.add(ceiling(14.2, 10.2, '#a85a6a', '#4a1e2a', 0, 3.92, 0.4));
    for (let i = 0; i <= 6; i++) { const x = -7 + i * 14 / 6; g.add(mesh(new THREE.BoxGeometry(0.2, 0.16, 10), toonMat('#d8b060', { emissive: '#3a2a10' }), { cast: false }).translateX(x).translateY(3.84).translateZ(0.4)); }
    for (let k = 0; k <= 4; k++) { const z = -4.6 + k * 10 / 4; g.add(mesh(new THREE.BoxGeometry(14, 0.16, 0.2), toonMat('#d8b060', { emissive: '#3a2a10' }), { cast: false }).translateY(3.84).translateZ(z));
      for (let i = 0; i < 28; i++) g.add(mesh(new THREE.SphereGeometry(0.045, 8, 6), glowMat('#fff2c0'), { cast: false }).translateX(-6.75 + i * 0.5).translateY(3.74).translateZ(z)); }
    { const ch = new THREE.Group(); ch.position.set(-1.0, 3.2, -0.2); g.add(ch); ch.add(cylM(0.012, 0.012, 0.7, '#c8a050', 0, 0.35, 0, 0.002, 6));
      for (const [r, y, n] of [[0.42, 0, 10], [0.26, -0.18, 7]]) { const ring = mesh(new THREE.TorusGeometry(r, 0.02, 6, 28), toonMat('#d8b060'), { cast: false }); ring.rotation.x = PI / 2; ring.position.y = y; ch.add(ring);
        for (let i = 0; i < n; i++) { const a = i / n * PI * 2; ch.add(mesh(new THREE.SphereGeometry(0.06, 10, 8), glowMat('#fff0c8'), { cast: false }).translateX(Math.cos(a) * r).translateY(y + 0.06).translateZ(Math.sin(a) * r)); } }
      ch.add(mesh(new THREE.SphereGeometry(0.1, 12, 10), glowMat('#fff4d8'), { cast: false }).translateY(-0.3)); }
    // the doors to the hall (padded, with round windows), «SALA 1»
    for (const x of [-4.6, -3.2]) { g.add(box(1.3, 2.5, 0.08, '#8a1a2a', x, 1.25, -4.48, 0.008)); g.add(cylM(0.18, 0.18, 0.02, '#ffe8b0', x, 1.8, -4.44, 0.003, 18).rotateX(PI / 2)); for (let i = 0; i < 9; i++) g.add(ball(0.025, '#c8a050', x - 0.5 + (i % 3) * 0.5, 0.5 + Math.floor(i / 3) * 0.6, -4.43, 0, 6)); }
    g.add(plane(1.6, 0.4, toonMat('#ffffff', { map: tex(256, 64, signDraw('SALA 1', '#1a1a1e', '#ffd43b', null, CH)) }), -3.9, 2.95, -4.49));
    // generic posters in lit frames
    for (let i = 0; i < 4; i++) { const x = -0.4 + i * 1.75; g.add(box(1.2, 1.7, 0.06, '#c8a050', x, 1.75, -4.48, 0.006)); g.add(plane(1.05, 1.55, toonMat('#ffffff', { map: tex(128, 188, posterDraw(i)), emissive: '#2a2a2a' }), x, 1.75, -4.44)); }
    // the sweets counter with a popcorn machine (glass box, red top), jars, a till
    const ct = new THREE.Group(); ct.position.set(-4.2, 0, 1.6); ct.rotation.y = PI / 2; g.add(ct); LOB.ct = ct;
    ct.add(box(3.2, 1.0, 0.7, '#c8323a', 0, 0.5, 0, 0.01)); ct.add(box(3.3, 0.06, 0.8, '#f4e8c8', 0, 1.03, 0, 0.004)); ct.add(box(3.2, 0.12, 0.72, '#ffd43b', 0, 0.85, 0, 0.003));
    { const pc = new THREE.Group(); pc.position.set(-1.0, 1.06, 0); ct.add(pc); pc.add(box(0.7, 0.12, 0.6, '#c8323a', 0, 0.06, 0, 0.004)); pc.add(mesh(new THREE.BoxGeometry(0.66, 0.6, 0.56), new THREE.MeshBasicMaterial({ color: '#fff8e0', transparent: true, opacity: 0.22, depthWrite: false }), { cast: false }).translateY(0.42)); pc.add(box(0.72, 0.14, 0.62, '#c8323a', 0, 0.78, 0, 0.004));
      for (let i = 0; i < 40; i++) pc.add(ball(0.04, '#fff4c8', (hash(i, 1) - 0.5) * 0.56, 0.16 + hash(i, 2) * 0.22, (hash(i, 3) - 0.5) * 0.46, 0, 6)); pc.add(plane(0.5, 0.12, toonMat('#ffffff', { map: tex(256, 64, signDraw('PALOMITAS', '#ffd43b', '#c8222a', null, CH)) }), 0, 0.78, 0.315)); }
    for (let i = 0; i < 4; i++) { ct.add(cylM(0.1, 0.1, 0.26, '#e8f4ff', 0.0 + i * 0.3, 1.19, -0.1, 0.004, 12)); ct.add(cylM(0.09, 0.09, 0.14, ['#e8323a', '#ffd43b', '#3ac860', '#ff8ab8'][i], 0.0 + i * 0.3, 1.13, -0.1, 0, 12)); }
    ct.add(box(0.36, 0.3, 0.3, '#3a3a40', 1.2, 1.2, 0, 0.004));
    // the velvet rope, palms, a lobby bench, a ceiling of light boxes
    for (let i = 0; i < 4; i++) { const x = -1.4 + i * 1.4; g.add(cylM(0.04, 0.04, 0.95, '#c8a050', x, 0.48, -2.2, 0.003, 10)); g.add(ball(0.06, '#c8a050', x, 0.98, -2.2, 0.003, 10)); g.add(cylM(0.14, 0.16, 0.04, '#c8a050', x, 0.02, -2.2, 0.003, 12)); if (i < 3) { const pts = []; for (let k = 0; k <= 6; k++) pts.push(V(x + k * 1.4 / 6, 0.92 - 0.18 * Math.sin(PI * k / 6), -2.2)); for (let k = 0; k < 6; k++) g.add(tube(pts[k], pts[k + 1], 0.025, '#a8122a', 0.002, 6)); } }
    for (const [x, z] of [[6.2, -3.8], [-6.2, -3.8]]) { g.add(cylM(0.3, 0.24, 0.5, '#c8a050', x, 0.25, z, 0.006, 14)); const b = mesh(K.bushGeo(9, 0.6, '#3a7a3a'), toonMat('#ffffff', { vertexColors: true })); b.position.set(x, 1.0, z); g.add(b); }
    for (const [x, z] of [[-3, -1], [1.5, -1], [-3, 2], [1.5, 2]]) { g.add(box(1.4, 0.04, 0.6, glowMat('#fff2d8'), x, 3.74, z, 0)); }
    // the street side (z 5.4): the glass entrance doors to the night street, two poster frames, a green exit sign, sconces
    g.add(box(14, 3.8, 0.12, wall, 0, 1.9, 5.42, 0.01)); g.add(box(14, 0.12, 0.08, '#c8a050', 0, 2.7, 5.34, 0.003));
    { const street = tex(128, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0c1430'); gr.addColorStop(0.7, '#1e2a4a'); gr.addColorStop(1, '#3a3040'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
        c.fillStyle = '#1a1a26'; c.fillRect(0, H * 0.42, W * 0.5, H * 0.4); c.fillRect(W * 0.62, H * 0.36, W * 0.38, H * 0.46); c.fillStyle = '#ffd890'; for (let i = 0; i < 10; i++) c.fillRect(6 + (i % 3) * 18 + (i > 5 ? 74 : 0), H * 0.46 + Math.floor(i / 3) * 22, 8, 10);
        c.fillStyle = 'rgba(255,190,110,0.9)'; c.beginPath(); c.arc(W * 0.56, H * 0.3, 7, 0, 7); c.fill(); c.fillStyle = '#2a2a34'; c.fillRect(W * 0.55, H * 0.3, 3, H * 0.52);
        c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 6; c.beginPath(); c.moveTo(W * 0.1, H * 0.9); c.lineTo(W * 0.8, H * 0.1); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(W * 0.3, H * 0.95); c.lineTo(W, H * 0.25); c.stroke(); });
      for (const x of [2.9, 4.3]) { g.add(box(1.36, 2.6, 0.1, '#c8a050', x, 1.3, 5.34, 0.006)); const gl = plane(1.16, 2.36, toonMat('#ffffff', { map: street, emissive: '#3a4a6a' }), x, 1.32, 5.28); gl.rotation.y = PI; g.add(gl); g.add(box(0.06, 0.5, 0.06, '#e8c060', x + (x < 3.6 ? 0.5 : -0.5), 1.15, 5.22, 0.002)); }
      const ex = plane(0.8, 0.26, toonMat('#ffffff', { map: tex(128, 40, signDraw('SALIDA', '#1e9a4a', '#ffffff', null, CH)), emissive: '#2a8a4a' }), 3.6, 2.95, 5.3); ex.rotation.y = PI; g.add(ex);
      for (const [x, k] of [[0.6, 1], [6.0, 3]]) { g.add(box(1.2, 1.7, 0.06, '#c8a050', x, 1.75, 5.36, 0.006)); const po = plane(1.05, 1.55, toonMat('#ffffff', { map: tex(128, 188, posterDraw(k)), emissive: '#2a2a2a' }), x, 1.75, 5.32); po.rotation.y = PI; g.add(po); }
      for (const x of [-2.0, 1.8, 5.2]) { const L = K.lamp(g, { kind: 'sconce', x, y: 2.35, z: 5.3, color: '#ffc070', power: 3, light: false }); L.group.rotation.y = PI; } }
    // people leaving the screening, chatting by the counter and the posters
    const L = []; for (let i = 0; i < 14; i++) { const x = -5.6 + (i % 7) * 1.25 + (hash(i, 1) - 0.5) * 0.5, z = (i < 7 ? -3.4 : 0.6) + (hash(i, 2) - 0.5) * 0.8; if ((x > -5 && x < -1.4 && z > -3.8 && z < 0) || (z > -0.4 && x > -3.4)) continue; L.push([x, 0, z, (hash(i, 3) - 0.5) * 2.5]); }
    LOB.crowd = blobCrowd(g, L);
  }

  // ================================================================ 6. the dubbing booth, 1980: acoustic foam, the studio mic with its pop filter, the music
  // stand with the page; through the glass, the control room: the console, the reel-to-reel machine, VU meters, a small
  // monitor with the villain's silhouette (our design) for the sync
  const BTH = {};
  {
    const g = G.booth, foam = toonMat('#ffffff', { map: rtex(128, 128, foamDraw('#5a5a72'), 3, 2) }), cw = toonMat('#ffffff', { map: rtex(128, 128, wallpaperDraw('#8a8a7a', '#7a7a6a'), 3, 2) });
    g.add(flat(12, 12, toonMat('#ffffff', { map: rtex(128, 128, carpetDraw('#3a3e4a'), 5, 5) }), 0, 0, 0));
    // the booth (z < 0.3): foam walls, the glass
    g.add(box(6, 3.2, 0.12, foam, 0, 1.6, -3.4, 0.01)); for (const s of [-1, 1]) g.add(box(0.12, 3.2, 3.8, foam, s * 3, 1.6, -1.5, 0.01));
    g.add(box(6, 0.9, 0.3, '#4a4a58', 0, 0.45, 0.3, 0.008)); g.add(box(6, 0.8, 0.3, '#4a4a58', 0, 2.8, 0.3, 0.008)); for (const x of [-2.6, 2.6]) g.add(box(0.8, 1.6, 0.3, '#4a4a58', x, 1.7, 0.3, 0.008));
    g.add(box(4.4, 0.06, 0.32, '#2a2a30', 0, 0.92, 0.3, 0.003)); g.add(box(4.4, 0.06, 0.32, '#2a2a30', 0, 2.42, 0.3, 0.003));
    BTH.glass = mesh(new THREE.PlaneGeometry(4.4, 1.5), new THREE.MeshBasicMaterial({ color: '#a8c8e0', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }), { cast: false }); BTH.glass.position.set(0, 1.67, 0.3); g.add(BTH.glass);
    for (let i = 0; i < 3; i++) { const r = plane(0.05, 1.5, glowMat('#ffffff', { transparent: true, opacity: 0.25 }), -1.6 + i * 0.4, 1.67, 0.32); r.rotation.z = 0.5; g.add(r); }
    BTH.mic = makeMicStand(1.6, { pop: true }); BTH.mic.position.set(0.52, 0, -1.32); BTH.mic.rotation.y = -2.42; g.add(BTH.mic);
    BTH.pageD = dyn(512, 384); BTH.pageD.draw('p', standPageDraw);
    BTH.stand = musicStand(BTH.pageD.tex, 1.1); BTH.stand.position.set(-0.45, 0, -1.15); BTH.stand.rotation.y = 2.36; g.add(BTH.stand);
    g.add(cylM(0.24, 0.24, 0.06, '#2a2a30', 0.15, 0.7, -2.1, 0.004, 16)); g.add(cylM(0.04, 0.04, 0.68, '#9aa0a8', 0.15, 0.34, -2.1, 0.003, 8));
    K.lamp(g, { kind: 'pendant', x: 0.2, y: 3.1, z: -1.6, drop: 0.5, color: '#ffe2b0', power: 4, shade: '#2a2a30', light: { intensity: 1.6, distance: 5 } });
    { const sg = plane(0.9, 0.3, toonMat('#ffffff', { map: tex(256, 86, (c, W, H) => { c.fillStyle = '#1a0a0a'; c.fillRect(0, 0, W, H); fitLetter(c, 'GRABANDO', W / 2, H / 2 + 2, W * 0.84, H * 0.6, '#ff3a2a', CH); }) }), 0, 2.95, -3.33); g.add(sg); BTH.recSign = sg; }
    // the control room (z > 0.3): the console, the tape machine, the monitor, a chair
    g.add(box(6, 3.2, 0.12, cw, 0, 1.6, 4.6, 0.01)); for (const s of [-1, 1]) g.add(box(0.12, 3.2, 4.3, cw, s * 3, 1.6, 2.45, 0.01));
    BTH.con = new THREE.Group(); BTH.con.position.set(0.2, 0, 1.35); g.add(BTH.con);
    BTH.con.add(box(3.0, 0.8, 0.9, '#3a3a44', 0, 0.4, 0, 0.01)); const top = box(3.0, 0.06, 0.95, '#2a2a32', 0, 0.86, 0.06, 0.006); top.rotation.x = 0.18; BTH.con.add(top);
    for (let i = 0; i < 16; i++) { const x = -1.35 + i * 0.18; BTH.con.add(box(0.03, 0.02, 0.42, '#1a1a1e', x, 0.9, 0.08, 0)); BTH.con.add(box(0.06, 0.04, 0.08, ['#f4f0e4', '#e8323a', '#3a8ad8'][i % 3], x, 0.92, 0.1 + 0.15 * Math.sin(i * 1.7), 0.002)); for (let k = 0; k < 3; k++) BTH.con.add(cylM(0.022, 0.022, 0.03, ['#e8c040', '#3ac860', '#f4f0e4'][k], x, 0.93, -0.28 + k * 0.08, 0.002, 8)); }
    BTH.vuD = [dyn(128, 80), dyn(128, 80)];
    BTH.vus = [-0.5, 0.5].map((x, i) => { const v = plane(0.34, 0.2, toonMat('#ffffff', { map: BTH.vuD[i].tex }), x, 1.12, -0.36); v.rotation.x = 0; BTH.con.add(v); BTH.con.add(box(0.4, 0.26, 0.06, '#2a2a30', x, 1.12, -0.4, 0.003)); return v; });
    BTH.monD = dyn(320, 240);
    BTH.mon = new THREE.Group(); BTH.mon.position.set(0.0, 0.92, -0.22); BTH.mon.rotation.y = 0.12; BTH.mon.scale.setScalar(0.88); BTH.con.add(BTH.mon);
    BTH.mon.add(rbox(0.6, 0.48, 0.45, 0.04, '#c8c4b8', 0, 0.26, 0, 0.008)); BTH.mon.add(plane(0.48, 0.36, new THREE.MeshBasicMaterial({ map: BTH.monD.tex, toneMapped: false }), 0, 0.27, 0.226));
    BTH.tape = tapeMachine(); BTH.tape.position.set(-2.1, 0, 2.2); BTH.tape.rotation.y = 0.9; g.add(BTH.tape);
    BTH.chair = new THREE.Group(); BTH.chair.position.set(0.5, 0, 2.15); g.add(BTH.chair); BTH.chair.add(rbox(0.5, 0.08, 0.5, 0.03, '#2a2a30', 0, 0.5, 0, 0.006)); BTH.chair.add(rbox(0.46, 0.5, 0.06, 0.03, '#2a2a30', 0, 0.85, 0.24, 0.006)); BTH.chair.add(cylM(0.035, 0.035, 0.45, '#9aa0a8', 0, 0.25, 0, 0.003, 8));
    BTH.lamp = K.lamp(BTH.con, { kind: 'desk', x: -1.25, y: 0.9, z: -0.1, color: '#ffd8a0', power: 4, shade: '#2a2a30', light: { intensity: 1.2, distance: 4 } });
    for (let i = 0; i < 5; i++) g.add(box(0.12, 0.34, 0.34, ['#c83a2a', '#3a6ab8', '#e8c040', '#3a8a4a', '#8a3ab8'][i], 2.6, 1.6 + 0.0 * i, 3.2 - i * 0.14, 0.003).rotateZ(0.05 * i));
    g.add(box(0.4, 1.8, 1.2, '#6a4a2a', 2.75, 0.9, 3.0, 0.006));
  }

  // ================================================================ the cast (generic toons, no likeness)
  const mk = (p, seed, scale = 1) => { const c = new Toon({ palette: p, seed, scale }); scene.add(c.root); actor(c.root); c.root.userData.s0 = scale; return c; };
  const SV = 1.3;   // you: a giant of almost 2 m next to the 1,75 m of the others
  const vader = mk(PAL.suit, 11, SV), you = mk(PAL.civ, 11, SV);
  const boy = mk(PAL.boy, 13, 1.0), dir = mk(PAL.dir, 21, 1.04), ford = mk(PAL.ford, 3, 1.04), jones = mk(PAL.jones, 41, 1.12);
  const ayud = mk(PAL.ayud, 25, 0.95), camop = mk(PAL.camop, 27, 1.0), claq = mk(PAL.claq, 29, 0.97);
  const typist = mk(PAL.typist, 31, 0.95), off1 = mk(PAL.off1, 33, 1.0), off2 = mk(PAL.off2, 35, 0.96), runner = mk(PAL.runner, 37, 0.93);
  const barman = mk(PAL.barman, 43, 1.02), darts = mk(PAL.darts, 45, 1.0), lady = mk(PAL.lady, 47, 0.95), hub = mk(PAL.hub, 49, 1.0), tech = mk(PAL.tech, 51, 1.0), usher = mk(PAL.usher, 53, 0.94);
  cast({ you, villano: vader, chico: boy, director: dir, ford, jones, ayudante: ayud, operador: camop, claquetista: claq, mecanografa: typist, ayudante1: off1, ayudante2: off2, meritorio: runner, camarero: barman, dardos: darts, senora: lady, marido: hub, tecnico: tech, acomodadora: usher });
  const ALL = [vader, you, boy, dir, ford, jones, ayud, camop, claq, typist, off1, off2, runner, barman, darts, lady, hub, tech, usher];
  // no side tufts anywhere: in profile a dark tuft reads as a hole in the face
  for (const c of ALL) for (const m of c.head.children) if (m.isMesh && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius === 0.13) m.visible = false;

  // ---- the villain (you in the suit): our own design. A black «cube» helmet with ONE amber visor slit (the actor's eyes
  // show through it when the glass dims), padded shoulders, a short cape lined in maroon (wind from the fan), a round silver
  // buckle, black gloves, a wardrobe zip at the back (it is a costume)
  const V3 = {};
  {
    const c = vader, hm = toonMat('#262632'), qm = toonMat('#ffffff', { map: rtex(128, 128, quiltDraw, 2, 2) });
    c.bodyMesh.material = qm; if (c.mop) c.mop.visible = false; if (c.spikes) c.spikes.visible = false;
    const H = new THREE.Group(); c.head.add(H); V3.helmet = H;
    H.add(rbox(1.0, 0.5, 0.98, 0.13, hm, 0, 0.295, 0, 0.02));
    H.add(rbox(0.94, 0.26, 0.92, 0.09, hm, 0, -0.3, 0, 0.02));
    H.add(box(0.98, 0.24, 0.68, hm, 0, -0.07, -0.15, 0.012));
    for (const s of [-1, 1]) H.add(rbox(0.24, 0.24, 0.3, 0.04, hm, s * 0.37, -0.07, 0.32, 0.012));
    H.add(box(0.1, 0.05, 0.9, '#2e2e38', 0, 0.55, -0.02, 0.006));
    for (const s of [-1, 1]) { const b = cylM(0.07, 0.07, 0.03, '#c8ccd4', s * 0.505, -0.07, 0.05, 0.004, 16); b.rotation.z = PI / 2; H.add(b); H.add(ball(0.025, '#8a8e98', s * 0.525, -0.07, 0.05, 0.002, 8)); }
    // the shine on the shell and the slit's edges
    { const sh = plane(0.34, 0.022, new THREE.MeshBasicMaterial({ color: '#c8d0e8', transparent: true, opacity: 0.22, depthWrite: false }), -0.16, 0.45, 0.492); sh.rotation.z = 0.06; H.add(sh); }
    H.add(box(0.52, 0.025, 0.04, '#0a0a0e', 0, 0.045, 0.45, 0)); H.add(box(0.52, 0.025, 0.04, '#0a0a0e', 0, -0.185, 0.45, 0));
    V3.visorM = new THREE.MeshBasicMaterial({ color: '#ffaa33', transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false });
    V3.visor = mesh(new THREE.PlaneGeometry(0.5, 0.21), V3.visorM, { cast: false }); V3.visor.position.set(0, -0.07, 0.452); V3.visor.renderOrder = 4; H.add(V3.visor);
    V3.glow = mesh(new THREE.PlaneGeometry(0.46, 0.06), glowMat('#ffd890', { transparent: true, opacity: 0.6 }), { cast: false }); V3.glow.position.set(0, -0.07, 0.454); V3.glow.renderOrder = 5; H.add(V3.glow);
    // shoulder pads, the belt and its round buckle
    for (const s of [-1, 1]) { const p = outline(mesh(new THREE.SphereGeometry(0.2, 20, 14), qm), 0.012); p.scale.set(1.05, 0.62, 1.0); p.position.set(s * 0.44, 0.5, 0); p.rotation.z = -s * 0.25; c.torso.add(p); }
    { const b = outline(mesh(new THREE.TorusGeometry(0.276, 0.036, 10, 40), toonMat('#121216')), 0.008); b.rotation.x = PI / 2; b.scale.set(1, 0.84, 1); b.position.y = 0.27; c.torso.add(b);
      const bk = cylM(0.075, 0.075, 0.03, '#c8ccd4', 0, 0.27, 0.235, 0.006, 24); bk.rotation.x = PI / 2; c.torso.add(bk); const bk2 = mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 20), toonMat('#8a8e98')); bk2.position.set(0, 0.27, 0.252); c.torso.add(bk2); }
    // the wardrobe zip at the back (k: closed 0..1), with the vest showing through the open part
    // (the slider is big and bright, a chrome tab with a ring; through the open part, the actor's beige jumper)
    V3.zipT = box(0.045, 0.42, 0.012, '#b8bec8', 0, 0.41, -0.228, 0.002); c.torso.add(V3.zipT);
    V3.gap = box(0.13, 0.42, 0.01, '#c8a878', 0, 0.41, -0.222, 0.003); c.torso.add(V3.gap);
    V3.pull = new THREE.Group(); V3.pull.position.set(0, 0.2, -0.245); c.torso.add(V3.pull);
    { const met = toonMat('#b4bcc8'); V3.pull.add(rbox(0.075, 0.06, 0.03, 0.01, met, 0, 0, 0, 0.004)); V3.pull.add(rbox(0.05, 0.11, 0.016, 0.012, met, 0, -0.08, -0.008, 0.004));
      const rg = outline(mesh(new THREE.TorusGeometry(0.022, 0.007, 6, 16), met), 0.003); rg.position.set(0, -0.14, -0.01); V3.pull.add(rg); }
    // the cape: a cone segment behind (outside black, lining maroon); a pivot at the top back to lift it; wind deforms it
    const CH0 = 0.95; V3.capeGeo = new THREE.CylinderGeometry(0.34, 0.54, CH0, 20, 10, true, PI / 2 + 0.38, PI - 0.76); V3.capeGeo.translate(0, -CH0 / 2, 0.3);
    V3.capeBase = V3.capeGeo.attributes.position.array.slice();
    V3.capeP = new THREE.Group(); V3.capeP.position.set(0, 0.64, -0.3); c.torso.add(V3.capeP);
    const co = outline(mesh(V3.capeGeo, toonMat('#141418', { side: THREE.FrontSide })), 0.012); V3.capeP.add(co);
    V3.capeP.add(mesh(V3.capeGeo, toonMat('#7a1424', { side: THREE.BackSide })));
    V3.CH0 = CH0;
  }
  // the cape in the wind: w = strength (0..1.5), the world wind direction (the fan blows to -x), lift (assistant), from t only
  const capeWind = (t, w = 1, lift = 0, wd = [-1, 0]) => {
    const c = vader, th = c.root.rotation.y, wx = wd[0] * Math.cos(th) - wd[1] * Math.sin(th), wz = wd[0] * Math.sin(th) + wd[1] * Math.cos(th);
    const a = V3.capeGeo.attributes.position, B = V3.capeBase, n = a.count;
    for (let i = 0; i < n; i++) { const x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2], v = clamp01(-y / V3.CH0), v15 = Math.pow(v, 1.4);
      const fl = Math.sin(t * 7.3 - v * 5 + x * 4) * 0.5 + Math.sin(t * 11.1 - v * 7 + x * 6) * 0.25;
      const dx = w * (wx * 0.42 * v15 + 0.05 * v * fl), dz = w * (Math.min(0.04, wz * 0.42 * v15) - 0.22 * v15 - 0.06 * v * fl), dy = w * 0.12 * v15 * (1 + 0.3 * fl);
      a.array[i * 3] = x + dx; a.array[i * 3 + 1] = y + dy; a.array[i * 3 + 2] = z + dz; }
    a.needsUpdate = true; V3.capeGeo.computeVertexNormals(); V3.capeP.rotation.set(-1.25 * lift, 0, 0);
  };
  const zip = (k) => { const L = 0.42 * (1 - k); V3.pull.position.y = 0.2 + 0.42 * k; V3.gap.visible = L > 0.01; V3.gap.scale.y = Math.max(0.01, 1 - k); V3.gap.position.y = 0.62 - L / 2; };
  const visor = (op) => { V3.visorM.opacity = op; V3.glow.material.opacity = 0.6 * clamp01((op - 0.3) / 0.6); };
  // the cold backlight on the stage (you, shout, shout2, end4): a point light behind you that rims the helmet and the pads
  V3.back = new THREE.PointLight('#b8ccff', 0, 5, 1.2); V3.back.castShadow = false; scene.add(V3.back);

  // ---- you in 1980 (the same face, light brown hair): a mustard knitted jumper with a roll neck
  you.bodyMesh.material = toonMat('#ffffff', { map: rtex(128, 128, knitDraw('#c89a3a', '#a87a24'), 2, 1) });
  { const rn = outline(mesh(new THREE.TorusGeometry(0.17, 0.075, 10, 28), toonMat('#b8862e')), 0.008); rn.rotation.x = PI / 2; rn.position.y = 0.69; you.torso.add(rn); }
  // ---- the boy: black curls, a beige shooting shirt with a belt
  { const curlM = toonMat('#16110e'), curlG = new THREE.SphereGeometry(0.1, 12, 9); if (boy.mop) boy.mop.material = curlM;
    for (let i = 0; i < 28; i++) { const row = i < 9 ? 0 : i < 19 ? 1 : 2, k = row === 0 ? i : row === 1 ? i - 9 : i - 19, n = row === 0 ? 9 : row === 1 ? 10 : 9;
      const el = [1.4, 0.95, 0.45][row], az = row === 2 ? (k / n) * PI * 2 + 0.3 : PI * (0.6 + 0.8 * k / (n - 1)), r = 0.43 + 0.015 * Math.sin(i * 2.7);
      const cu = outline(mesh(curlG, curlM), 0.008); cu.position.set(Math.sin(el) * Math.sin(az) * r, 0.05 + Math.cos(el) * r, -0.035 + Math.sin(el) * Math.cos(az) * r); cu.scale.setScalar(0.85 + 0.3 * hash(i, 5)); boy.head.add(cu); }
    const fr = []; for (let i = 0; i < 5; i++) { const cu = outline(mesh(curlG, curlM), 0.007); cu.position.set(-0.24 + i * 0.12, 0.33 + 0.03 * Math.sin(i * 2), 0.22); cu.scale.setScalar(0.8); boy.head.add(cu); fr.push(cu); }
    const b = mesh(new THREE.TorusGeometry(0.262, 0.03, 8, 40), toonMat('#6a4a2a')); b.rotation.x = PI / 2; b.scale.set(1, 0.82, 1); b.position.y = 0.16; boy.torso.add(b); }
  // ---- the director: a khaki vest with pockets over the shirt, a viewfinder on a cord round the neck
  { const vm = toonMat('#a89a6a', { side: THREE.DoubleSide }); const ve = outline(mesh(new THREE.CylinderGeometry(0.285, 0.29, 0.5, 24, 1, true, 0.32, PI * 2 - 0.64), vm), 0.01); ve.scale.z = 0.86; ve.position.y = 0.4; dir.torso.add(ve);
    for (const [x, y] of [[-0.14, 0.27], [0.14, 0.27], [-0.15, 0.48], [0.15, 0.48]]) { const pk = rbox(0.1, 0.09, 0.03, 0.01, '#8a7c50', x, y, 0.2, 0.005); pk.rotation.y = x > 0 ? 0.55 : -0.55; dir.torso.add(pk); }
    const cord = mesh(new THREE.TorusGeometry(0.17, 0.008, 4, 24), toonMat('#1a1a1a')); cord.rotation.x = PI / 2 - 0.5; cord.position.set(0, 0.6, 0.06); dir.torso.add(cord);
    V3.vf = cylM(0.04, 0.032, 0.16, '#2a2a30', 0.0, 0.4, 0.25, 0.005, 12); V3.vf.rotation.x = 0.25; dir.torso.add(V3.vf); }
  V3.vfHand = prop(new THREE.Group()); V3.vfHand.add(cylM(0.045, 0.035, 0.18, '#2a2a30', 0, 0, 0, 0.005, 12)); V3.vfHand.add(cylM(0.05, 0.05, 0.02, '#4a4a52', 0, 0.09, 0, 0.003, 12));
  // ---- the co-star: a denim jacket over a white T-shirt
  ford.bodyMesh.material = toonMat('#ffffff', { map: rtex(128, 128, denimDraw, 1, 1) });
  { const ts = mesh(new THREE.SphereGeometry(0.12, 16, 10), toonMat('#f4f2ec'), { cast: false }); ts.scale.set(1.0, 0.9, 0.3); ts.position.set(0, 0.6, 0.19); ford.torso.add(ts); }
  // ---- the voice: a heavy build, a cable-knit jumper, studio headphones (on in the booth)
  jones.bodyMesh.material = toonMat('#ffffff', { map: rtex(128, 128, knitDraw('#7a2e32', '#5a2024'), 2, 1) }); jones.bodyMesh.scale.set(1.18, 1.02, 0.95);
  V3.phones = makeHeadphones('#2a2a30', '#3a3a42'); V3.phones.position.set(0, 0.1, -0.02); jones.head.add(V3.phones);
  { const rn = outline(mesh(new THREE.TorusGeometry(0.19, 0.06, 10, 28), toonMat('#6a2428')), 0.008); rn.rotation.x = PI / 2; rn.position.y = 0.69; jones.torso.add(rn); }
  // ---- the crew and the extras
  { const tm = mesh(new THREE.TorusGeometry(0.2, 0.012, 4, 28, PI * 1.3), toonMat('#ffd43b')); tm.rotation.set(PI / 2 - 0.4, 0, PI * 0.85); tm.position.set(0, 0.62, 0.05); ayud.torso.add(tm);
    for (const s of [-1, 1]) { const e = box(0.03, 0.3, 0.012, '#ffd43b', s * 0.1, 0.44, 0.22, 0); e.rotation.x = -0.25; ayud.torso.add(e); } }
  camop.bodyMesh.material = toonMat('#ffffff', { map: rtex(128, 128, knitDraw('#2e3e52', '#223042'), 2, 1) });
  { const rn = outline(mesh(new THREE.TorusGeometry(0.17, 0.07, 10, 28), toonMat('#26364a')), 0.008); rn.rotation.x = PI / 2; rn.position.y = 0.69; camop.torso.add(rn); }
  runner.bodyMesh.material = toonMat('#ffffff', { map: tex(128, 128, ringerDraw) });
  tech.bodyMesh.material = toonMat('#ffffff', { map: rtex(128, 128, checkDraw('#5a8a6a', '#3a6a4a', '#2a4a3a'), 2, 2) });
  V3.techPh = makeHeadphones('#2a2a30', '#c8322a'); V3.techPh.scale.setScalar(0.9); V3.techPh.position.set(0, -0.55, 0.05); V3.techPh.rotation.x = 1.2; tech.head.add(V3.techPh);
  // the lady's shoulder pads and her husband's wide collar (1980)
  for (const s of [-1, 1]) { const p = outline(mesh(new THREE.SphereGeometry(0.13, 14, 10), toonMat('#c83a6a')), 0.008); p.scale.set(1.2, 0.55, 1); p.position.set(s * 0.3, 0.58, 0); lady.torso.add(p); }
  { const perm = toonMat('#c8783a'), g = new THREE.SphereGeometry(0.11, 10, 8); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, el = i % 2 ? 0.9 : 1.25; const cu = outline(mesh(g, perm), 0.006); cu.position.set(Math.sin(el) * Math.sin(a) * 0.47, 0.08 + Math.cos(el) * 0.47, Math.sin(el) * Math.cos(a) * 0.47 - 0.05); if (cu.position.z > 0.25 && cu.position.y < 0.3) continue; lady.head.add(cu); } }
  for (const s of [-1, 1]) { const cl = outline(mesh(new RoundedBoxGeometry(0.24, 0.1, 0.03, 2, 0.012), toonMat('#f4e8c8')), 0.006); cl.position.set(s * 0.1, 0.63, 0.2); cl.rotation.set(-0.7, 0, s * 0.75); hub.torso.add(cl); }

  // ---------------------------------------------------------------- held props, gags
  const page = prop(sheet(0.24, 0.32, toonMat('#ffffff', { map: tex(256, 340, pageDraw('#f4f0e4', [['…OBI-WAN MATÓ', 0.55, 0.075, '#d8222a'], ['A TU PADRE', 0.65, 0.075, '#d8222a']], { crumple: true })), side: THREE.FrontSide })));
  const pagesC = prop(sheet(0.24, 0.32, toonMat('#ffffff', { map: tex(256, 340, pageDraw('#f8e078', [['…OBI-WAN MATÓ', 0.55, 0.075], ['A TU PADRE', 0.65, 0.075]], { stamp: 'CONFIDENCIAL' })) })));
  const pagesUnder = [0, 1].map((i) => { const s = box(0.24, 0.004, 0.32, ['#a8c8f0', '#f0b8c8'][i], 0, 0, -0.005 * (i + 1) - 0.002, 0.001); s.rotation.x = PI / 2; s.rotation.z = 0.05 * (i ? 1 : -1); pagesC.add(s); return s; });
  const slate = prop(makeSlate(STG.slateD.tex));
  const stampH = OFF.stamp;
  // the folded note (four quarters on two creases: a1 opens the vertical crease, a2 the horizontal one)
  const NOTE = {};
  {
    const g = prop(new THREE.Group()), w = 0.26, h = 0.18, nt = tex(512, 354, noteDraw);
    const quad = (u0, v0) => { const q = new THREE.Group(); const geo = new THREE.PlaneGeometry(w / 2, h / 2); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * 0.5, v0 + uv.getY(i) * 0.5);
      q.add(mesh(geo, toonMat('#ffffff', { map: nt }), { cast: false })); const bk = mesh(new THREE.PlaneGeometry(w / 2, h / 2), toonMat('#ece6d4'), { cast: false }); bk.rotation.y = PI; bk.position.z = -0.0015; q.add(bk); return q; };
    const BL = quad(0, 0); BL.position.set(-w / 4, -h / 4, 0); g.add(BL);
    const PV = new THREE.Group(); g.add(PV); const BR = quad(0.5, 0); BR.position.set(w / 4, -h / 4, 0.001); PV.add(BR);
    const PH = new THREE.Group(); g.add(PH); const TL = quad(0, 0.5); TL.position.set(-w / 4, h / 4, 0.002); PH.add(TL);
    const PH2 = new THREE.Group(); PV.add(PH2); const TR = quad(0.5, 0.5); TR.position.set(w / 4, h / 4, 0.003); PH2.add(TR);
    NOTE.g = g; NOTE.set = (a1, a2) => { PV.rotation.y = -PI * (1 - a1) * 0.985; PH.rotation.x = PI * (1 - a2) * 0.985; PH2.rotation.x = PI * (1 - a2) * 0.985;
      PH.position.z = PH2.position.z = 0.006 * (1 - a2); }; // (the folded flap lies wholly in front: no writing shows through it)
  }
  // gag bubbles and signs (channel lettering)
  const shoutT = tex(1024, 640, bubbleDraw([['¡OBI-WAN MATÓ', '#ffffff'], ['A TU PADRE!', '#ffd43b']], { burst: true, bg: '#e8323a' }));
  const gShout = gag(2.6, 1.62, shoutT);
  const gLuke = gag(2.7, 1.25, tex(1024, 474, bubbleDraw([['«LUKE,', '#111'], ['YO SOY TU PADRE»', '#111']], { tail: 'left' })));
  const gNadie = gag(1.7, 0.75, tex(512, 226, nadieDraw)); gNadie.userData.m.renderOrder = 32;
  const gNo = gag(2.5, 1.2, tex(1024, 492, bubbleDraw([['«NO.', '#e8323a'], ['YO SOY TU PADRE»', '#111']], { tail: 'left' })));
  const gStrike = prop(new THREE.Group()); { const m = plane(2.5, 0.09, signMat(tex(64, 8, (c, W, H) => { c.fillStyle = '#e8222a'; c.fillRect(0, 0, W, H); }))); m.renderOrder = 31; gStrike.add(m); gStrike.userData.m = m; }
  const thD = dyn(512, 420); const gThink = gag(1.3, 1.07, thD.tex); gThink.userData.m.material.color.set('#d8d8d8');
  const gChaval = gag(1.6, 0.75, tex(768, 360, bubbleDraw([['¡CHAVAL!', '#e8323a'], ['¿Y ESTO?', '#111']], { tail: 'right' })));
  const gYo = gag(0.8, 0.5, tex(384, 240, bubbleDraw([['¿YO?', '#111']], { tail: 'down' }))); gYo.userData.m.material.color.set('#d4d4d4');
  const pint1 = prop(pint(0.8)), pint2 = prop(pint(0.6));
  const dartH = prop(new THREE.Group()); dartH.add(cylM(0.008, 0.012, 0.12, '#c8c8d0', 0, 0, 0, 0.002, 6)); dartH.add(box(0.05, 0.04, 0.002, '#e8323a', 0, -0.08, 0, 0));
  // thumbs (thumbs-up, the director's thumb pointing at the polaroid)
  const thumbOf = (c, side) => { const a = c.arms.find((x) => x.side === side); const hand = a.el.children.find((m) => m.isMesh && m.children.some((k) => k.isMesh && !k.userData.outline)); return hand.children.find((k) => k.isMesh && !k.userData.outline); };
  const THUMB0 = new Map();
  const thumbUp = (c, side, k) => { const th = thumbOf(c, side); if (!THUMB0.has(th)) THUMB0.set(th, th.position.clone()); const p0 = THUMB0.get(th); th.position.copy(p0).lerp(V(-side * 0.035, 0.1, 0.02), k); th.scale.set(1, 1 + 1.2 * k, 1); };
  const thumbReset = () => { for (const [th, p0] of THUMB0) { th.position.copy(p0); th.scale.set(1, 1, 1); } };
  const fingers = (c, on = true, side = -1) => { c.arms.find((a) => a.side === side).finger.visible = on; };
  // blend an IK target into the current arm (k 0..1)
  const blendReach = (c, side, T, k, o = {}) => { if (k <= 0) return; const a = c.arms.find((x) => x.side === side), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
    reach(c, side, T, o); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };
  // point with the index finger at a world point (the arm straight towards it)
  const pointAt = (c, side, T, k = 1, o = {}) => { if (k <= 0) return; c.root.updateMatrixWorld(true); const a = c.arms.find((x) => x.side === side), S0 = a.sh.getWorldPosition(V(0, 0, 0)), d = T.clone().sub(S0).normalize();
    blendReach(c, side, S0.addScaledVector(d, (o.ext ?? 0.6) * c.root.scale.x), k, { pole: o.pole || [side * 0.5, -1, 0] }); a.finger.visible = k > 0.4; };
  // a hand across the mouth (zip it / hush), or over the mouth
  const zipMouth = (c, k, side = -1) => { if (k <= 0) return; const u = clamp01(k); blendReach(c, side, front(c, 0.44, (side < 0 ? 1 : -1) * lerp(0.16, -0.14, u), -0.27), sstep(0, 0.15, k) * (1 - sstep(0.95, 1.1, k)), { toFace: true, pole: [side * 0.3, -1, 0.3] }); };
  const handMouth = (c, k, side = -1) => blendReach(c, side, front(c, 0.42, (side < 0 ? 1 : -1) * 0.02, -0.26), k, { toFace: true, pole: [side * 0.4, -1, 0.2] });

  // ---------------------------------------------------------------- more held props and helpers for the shots
  const V3c = (a) => (a.isVector3 ? a.clone() : V(...a));
  // your gloved pointing hand alone (it enters the edge of the boy's close-up): a quilted sleeve, the cuff, the glove, the index
  const gloveP = prop(new THREE.Group());
  { const qm = toonMat('#ffffff', { map: rtex(64, 64, quiltDraw, 1, 1) }); const sl = cylM(0.085, 0.1, 0.55, qm, 0, 0, -0.38, 0.01, 16); sl.rotation.x = PI / 2; gloveP.add(sl);
    const cf = cylM(0.1, 0.1, 0.08, '#24242c', 0, 0, -0.1, 0.006, 16); cf.rotation.x = PI / 2; gloveP.add(cf);
    const h = ball(0.1, '#1a1a20', 0, 0, 0.0, 0.012, 16); h.scale.set(1, 0.85, 1.15); gloveP.add(h);
    const fi = outline(mesh(new THREE.CapsuleGeometry(0.03, 0.12, 4, 10), toonMat('#1a1a20')), 0.009); fi.rotation.x = PI / 2; fi.position.set(0, 0.02, 0.15); gloveP.add(fi);
    gloveP.add(ball(0.04, '#1a1a20', -0.07, 0.03, 0.04, 0.008, 10)); }
  // the office pages hidden behind backs; the runner's stamped copies (clean / stamped)
  const pageA = prop(sheet(0.24, 0.32, toonMat('#ffffff', { map: tex(256, 340, pageDraw('#a8c8f0', [['ESC. 47', 0.3, 0.06]], {})) })));
  const pageB = prop(sheet(0.24, 0.32, toonMat('#ffffff', { map: tex(256, 340, pageDraw('#f0b8c8', [['ESC. 47', 0.3, 0.06]], {})) })));
  const PG = { clean: tex(256, 340, pageDraw('#f8e078', [['…OBI-WAN MATÓ', 0.55, 0.075], ['A TU PADRE', 0.65, 0.075]], {})), stamped: tex(256, 340, pageDraw('#f8e078', [['…OBI-WAN MATÓ', 0.55, 0.075], ['A TU PADRE', 0.65, 0.075]], { stamp: 'CONFIDENCIAL' })) };
  // a box of popcorn in your lap at the cinema
  const popc = prop(new THREE.Group()); { popc.add(cylM(0.085, 0.065, 0.2, toonMat('#ffffff', { map: tex(64, 32, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e8323a'; c.fillRect(i * W / 8, 0, W / 8, H); } }) }), 0, 0.1, 0, 0.005, 14));
    for (let i = 0; i < 9; i++) popc.add(ball(0.035, '#fff4c8', (hash(i, 1) - 0.5) * 0.12, 0.2 + hash(i, 2) * 0.05, (hash(i, 3) - 0.5) * 0.12, 0.003, 6)); }
  // scratch the helmet (the hand clear of the cube)
  const scratchHelm = (t, k) => blendReach(vader, -1, front(vader, 0.05, 0.62, 0.3 + 0.04 * Math.sin(t * 14)), k, { toFace: true, pole: [-1, 0.2, 0] });
  // the bubble «LUKE, YO SOY TU PADRE» over the deck
  const bubbleLuke = (c, t0, name) => { if (c.t < t0) return; gLuke.visible = true; gLuke.position.copy(W3('stage', 0.45, PT + 3.4, -0.1)); gLuke.lookAt(V3c(camOf(name, c).pos)); gLuke.scale.setScalar(0.75 * popK(c.t, t0, 0.3) * (1 + 0.015 * Math.sin(c.t * 4))); };
  // the street through the pub window: autumn (orange trees, falling leaves) to winter (bare trees, snow), sea 0..1
  const streetDraw = (sea, t) => (c, W, H) => {
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, new THREE.Color('#9ab0c8').lerp(new THREE.Color('#c8ccd4'), sea).getStyle()); sky.addColorStop(1, new THREE.Color('#e8d8c0').lerp(new THREE.Color('#eef0f4'), sea).getStyle()); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) { const x = i * 140 - 20; c.fillStyle = ['#8a4a3a', '#7a4234', '#94523e', '#82463a'][i]; c.fillRect(x, H * 0.22, 132, H * 0.56); c.fillStyle = '#3a2a2a'; c.beginPath(); c.moveTo(x - 4, H * 0.22); c.lineTo(x + 66, H * 0.08); c.lineTo(x + 136, H * 0.22); c.fill();
      if (sea > 0.3) { c.fillStyle = `rgba(250,250,255,${sea})`; c.beginPath(); c.moveTo(x - 4, H * 0.22); c.lineTo(x + 66, H * 0.08); c.lineTo(x + 136, H * 0.22); c.lineTo(x + 120, H * 0.2); c.lineTo(x + 66, H * 0.11); c.lineTo(x + 12, H * 0.2); c.fill(); }
      for (let k = 0; k < 2; k++) { c.fillStyle = '#f4e0a0'; c.fillRect(x + 20 + k * 60, H * 0.32, 34, 40); c.fillRect(x + 20 + k * 60, H * 0.52, 34, 40); c.strokeStyle = '#f4f0e8'; c.lineWidth = 4; c.strokeRect(x + 20 + k * 60, H * 0.32, 34, 40); c.strokeRect(x + 20 + k * 60, H * 0.52, 34, 40); } }
    c.fillStyle = new THREE.Color('#6a6a6a').lerp(new THREE.Color('#f4f6fa'), sea).getStyle(); c.fillRect(0, H * 0.78, W, H * 0.22);
    c.fillStyle = '#d8222a'; c.fillRect(W * 0.72, H * 0.42, 46, 130); c.fillStyle = '#b81a22'; c.fillRect(W * 0.72, H * 0.4, 46, 12); c.fillStyle = '#f4f0c8'; for (let i = 0; i < 3; i++) c.fillRect(W * 0.72 + 8, H * 0.46 + i * 34, 30, 26);
    c.fillStyle = '#2a2a2a'; c.fillRect(W * 0.2, H * 0.3, 8, H * 0.5); c.fillStyle = '#f4e8a0'; c.beginPath(); c.arc(W * 0.2 + 4, H * 0.3, 12, 0, 7); c.fill();
    // the tree: orange crown in autumn, bare branches in winter
    const tx = W * 0.45; c.strokeStyle = '#3a2a1a'; c.lineWidth = 14; c.beginPath(); c.moveTo(tx, H * 0.85); c.lineTo(tx, H * 0.35); c.stroke(); c.lineWidth = 6; for (const [dx, dy] of [[-60, -40], [50, -60], [-30, -80], [70, -20]]) { c.beginPath(); c.moveTo(tx, H * 0.45); c.lineTo(tx + dx, H * 0.45 + dy); c.stroke(); }
    if (sea < 1) { c.globalAlpha = 1 - sea; c.fillStyle = '#d8782a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(tx + (hash(i, 1) - 0.5) * 160, H * 0.3 + (hash(i, 2) - 0.5) * 90, 30 + 16 * hash(i, 3), 0, 7); c.fill(); } c.fillStyle = '#c8502a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(tx + (hash(i, 4) - 0.5) * 140, H * 0.28 + (hash(i, 5) - 0.5) * 70, 22, 0, 7); c.fill(); } c.globalAlpha = 1; }
    if (sea > 0.2) { c.globalAlpha = sea; c.fillStyle = '#ffffff'; for (const [dx, dy] of [[-60, -40], [50, -60], [-30, -80], [70, -20]]) { c.beginPath(); c.ellipse(tx + dx * 0.7, H * 0.45 + dy * 0.7 - 4, 16, 6, Math.atan2(dy, dx), 0, 7); c.fill(); } c.globalAlpha = 1; }
    // falling leaves, then snow
    for (let i = 0; i < 26; i++) { const a = ((t * 0.35 + hash(i, 7)) % 1), x = (hash(i, 8) * W + Math.sin(t * 2 + i) * 30) % W, y = a * H;
      if (sea < 0.7 && i < 12) { c.globalAlpha = 1 - sea; c.fillStyle = i % 2 ? '#d8782a' : '#c8402a'; c.save(); c.translate(x, y); c.rotate(t * 3 + i); c.beginPath(); c.ellipse(0, 0, 10, 5, 0, 0, 7); c.fill(); c.restore(); c.globalAlpha = 1; }
      if (sea > 0.25) { c.globalAlpha = sea; c.fillStyle = '#ffffff'; c.beginPath(); c.arc((hash(i, 9) * W + Math.sin(t + i) * 20) % W, ((t * 0.18 + hash(i, 10)) % 1) * H, 4 + 3 * hash(i, 11), 0, 7); c.fill(); c.globalAlpha = 1; } }
  };
  // the cinema around you: you in your seat (o.slide: down in the seat, o.stand: up), the lady and her husband behind, the
  // 1980 audience, the projector's flicker on the white screen
  const cinemaFolk = (c, o = {}) => { const t = c.t, slide = o.slide || 0, stand = o.stand || 0, Y4 = ROWY(4), Y5 = ROWY(5);
    const sitTop = Y4 + 0.5, ys = seatY(you, sitTop), yz = ROWZ(4) - 0.32;
    guy(you, t, 'cine', 0.0, yz, { y: lerp(ys - 0.3 * slide, Y4, stand), sit: 1 - stand, yaw: PI, pose: 'idle', expr: o.youExpr || (slide > 0.5 ? 'sad' : 'neutral'), at: o.selfPoint ? 'cam' : W3('cine', 0, 3.9, -10), lean: -0.25 * slide * (1 - stand), mouth: o.youExpr === 'shock' ? 0.5 : 0, react: stand > 0 ? [38.55, 'take', { dur: 0.5 }] : null });
    if (stand < 0.5) { for (const L of you.legs) { L.pivot.rotation.x = -1.95 + 0.25 * slide; L.knee.rotation.x = 2.2 - 0.3 * slide; } }
    if (o.selfPoint) { blendReach(you, -1, front(you, 0.44, 0.12, -0.64), o.selfPoint, { pole: [-0.7, -1, 0.2] }); fingers(you, o.selfPoint > 0.4, -1); }
    else if (stand < 0.3) { holdIn(you, popc, 1, { f: 0.35, r: 0.12, dy: -0.95 }); }
    if (stand > 0.2 && t < 39.2) for (let i = 0; i < 10; i++) { const a = clamp01((t - 38.6) / 0.6), ang = i / 10 * PI * 2; spr('pop', W3('cine', 0.15 + Math.cos(ang) * 0.4 * a, 1.6 + 1.2 * a - 1.6 * a * a, yz - 0.3 + Math.sin(ang) * 0.3 * a), 0.1, { rot: i }); }
    const lean = o.ladyLean ?? 0;
    guy(lady, t, 'cine', -0.8, ROWZ(5) - 0.32, { y: seatY(lady, Y5 + 0.5), sit: 1, yaw: PI - 0.25 * lean, pose: o.protest ? 'cheer' : 'idle', expr: o.lady || 'neutral', at: you, lean: 0.35 * lean, headRoll: lean * 0.4, mouth: o.protest ? 'babble' : 0 });
    lady.root.position.x += 0.22 * lean; lady.root.position.z -= 0.3 * lean;
    if (o.tap) { you.root.updateMatrixWorld(true); const sh = you.arms.find((a) => a.side === 1).sh.getWorldPosition(V(0, 0, 0)).add(V(0, 0.12 + 0.05 * Math.max(0, Math.sin(t * 22)), 0.05)); blendReach(lady, -1, sh, o.tap, { pole: [-0.5, -1, 0.3] }); }
    guy(hub, t, 'cine', 0.8, ROWZ(5) - 0.32, { y: seatY(hub, Y5 + 0.5), sit: 1, yaw: PI, pose: o.protest ? 'flail' : 'idle', expr: o.protest ? 'angry' : 'neutral', at: o.protest ? you : W3('cine', 0, 3.9, -10), mouth: o.protest ? 'babble' : 0 });
    CIN.scrM.color.setScalar(0.92 + 0.06 * Math.sin(t * 23) * Math.sin(t * 7.7));
    if (o.protest) { CIN.crowd.jump((i) => (hash(i, 9) < 0.35 ? 0.06 * o.protest * Math.abs(Math.sin(t * 9 + i)) : 0)); CIN.dirty = true; }
  };
  // the booth: the voice at the mic (one hand on a headphone cup), the reels, the monitor, the VU needles
  const booth = (c, o = {}) => { const t = c.t, run = o.run ?? 1;
    const P0 = BTH.stand.userData.page.getWorldPosition(V(0, 0, 0));
    guy(jones, t, 'booth', 0.15, -1.75, { yaw: 0.05, pose: 'idle', expr: o.jonesExpr || 'neutral', at: o.read ? P0 : 'cam', mouth: o.sing ? 'babble' : 0, talk: 0.5, react: o.laugh ? [o.laugh, 'laugh', { dur: 1.2 }] : null });
    faceFx(jones, { brow1: o.brow1 || 0 });
    blendReach(jones, 1, front(jones, 0.02, -0.58, 0.02), 1, { toFace: true, pole: [0.8, -0.6, 0] });
    for (const r of BTH.tape.userData.reels) r.rotation.z = -Math.max(0, t - 39.9) * 5 * run;
    BTH.monD.draw('m' + Math.round(t * 10), monitorDraw(t, 0.8 * Math.sin(t * 1.6)));
    const lv = run * (0.35 + 0.3 * Math.abs(Math.sin(t * 7.1)) + 0.2 * Math.abs(Math.sin(t * 13.3)));
    BTH.vuD.forEach((d, i) => d.draw('v' + Math.round(lv * 30 + i), vuDraw(lv * (i ? 0.92 : 1))));
  };
  // the lobby: the usherette at the doors, people leaving the screening (blobs that bob as they chat)
  const lobbyFolk = (c) => { const t = c.t;
    guy(usher, t, 'lobby', -3.9, -3.7, { yaw: 0.3, pose: 'hold', expr: 'happy', at: ford, react: [45.2, 'nod'] });
    LOB.crowd.jump((i) => 0.025 * Math.abs(Math.sin(t * 2.2 + i * 1.7))); };
  // internal-cut cameras
  const P2a = S.cams('dress', [{ pos: [-0.92, 2.6, -1.4], to: [-0.92, 2.5, -1.44], look: [-0.92, 1.2, -1.68], lookTo: [-0.92, 1.2, -1.68], fov: 44, fovTo: 41, ease: 'out' }]);
  const P2b = S.cams('dress', [{ pos: [0.2, 1.58, 0.72], to: [0.08, 1.57, 0.52], look: [-1.5, 1.48, -1.95], lookTo: [-1.5, 1.48, -1.95], fov: 42, ease: 'out' }]);
  const WPa = S.cams('dress', [{ pos: [-1.92, 1.98, -2.18], to: [-1.93, 2.0, -2.5], look: [-1.95, 1.98, -2.94], lookTo: [-1.95, 1.98, -2.94], fov: 40, ease: 'out' }]);
  const WPb = S.cams('dress', [{ pos: [-1.05, 1.05, 2.9], to: [-1.03, 1.08, 2.6], look: [-1.02, 1.5, -2.0], lookTo: [-1.02, 1.5, -2.0], fov: 40, ease: 'lin' }]);
  const W2a = S.cams('dress', [{ pos: [-1.5, 1.64, 0.44], to: [-1.4, 1.64, 0.22], look: [-0.55, 1.6, -2.1], lookTo: [-0.55, 1.6, -2.1], fov: 38, ease: 'lin' }]);
  const W2b = S.cams('dress', [{ pos: [-0.63, 1.58, 0.81], to: [-0.7, 1.57, 0.6], look: [-1.5, 1.5, -1.95], lookTo: [-1.5, 1.5, -1.95], fov: 44, ease: 'out' }]);
  const PG2 = S.cams('office', [{ pos: [2.6, 2.05, -1.95], to: [2.62, 1.97, -2.03], look: [2.66, 1.24, -2.68], lookTo: [2.66, 1.24, -2.68], fov: 40, ease: 'out' }]);
  const PG1 = S.cams('office', [{ pos: [2.5, 1.15, 2.4], to: [2.4, 1.25, 1.9], look: [2.45, 1.5, -3.0], lookTo: [2.45, 1.5, -3.0], fov: 48, ease: 'out' }]);
  const L1 = S.cams('booth', [{ pos: [-0.3, 1.95, -1.62], to: [-0.32, 1.88, -1.55], look: [-0.45, 1.23, -1.15], lookTo: [-0.45, 1.23, -1.15], fov: 42, ease: 'out' }]);
  const L2 = S.cams('booth', [{ pos: [-0.25, 0.95, 0.6], to: [-0.2, 0.97, 0.45], look: [0.17, 1.58, -1.75], lookTo: [0.17, 1.6, -1.75], fov: 50, ease: 'out' }]);
  // over the boy's shoulder (his curls and shoulder in the right foreground), the co-star 3/4 front
  // (the heads are 0.84 m wide and 1 m apart, so the camera sits 55° off the co-star's line of sight: his face clear on the
  // left, the back of the boy's curls on the right, the poke between them)
  let nowT = 0;
  const F1 = S.cams('lobby', [{ pos: [-5.1, 1.62, -3.79], to: [-4.97, 1.6, -3.67], look: [-2.27, 1.22, -1.22], lookTo: [-2.28, 1.23, -1.22], fov: 50, ease: 'out' }]);
  const FDX = -2.95 + 0.943, FDZ = -1.25 - 0.333;
  const F2 = S.cams('lobby', [{ pos: [-0.78, 1.66, -2.02], to: [-0.95, 1.64, -1.96], look: [-2.95, 1.45, -1.25], lookTo: [-2.95, 1.45, -1.25], fov: 46, ease: 'out' }]);

  // ================================================================ shot helpers
  const VX = -0.6, VZ = 0.25, BX = 2.05, BZ = -0.45, VYAW = yawTo(VX, VZ, BX, BZ), BYAW = yawTo(BX, BZ, VX, VZ);
  const TUBE = (dy = 0.98) => W3('stage', 2.6, PT + dy, -0.2);
  // a point around you on the deck: ang 0 = in front of you, PI = behind, +PI/2 = your right; d metres, h above the deck
  const VF = V(Math.sin(VYAW), 0, Math.cos(VYAW)), VR = V(-VF.z, 0, VF.x);
  const aroundV = (ang, d, h) => [VX + d * (Math.cos(ang) * VF.x + Math.sin(ang) * VR.x), PT + h, VZ + d * (Math.cos(ang) * VF.z + Math.sin(ang) * VR.z)];
  let shots = null;
  const camOf = (name, c) => shots[name].cam(c);
  // the villain: placed on the deck, cape in the wind, zip closed, visor glass (o.visor: opacity; low = his face shows)
  const villain = (c, x, z, o = {}) => { const t = c.t;
    guy(vader, t, o.set || 'stage', x, z, { y: o.y ?? (o.set && o.set !== 'stage' ? 0 : PT), yaw: o.yaw ?? VYAW, pose: o.pose || 'idle', expr: o.expr || 'neutral', from: o.from, k: o.k, at: o.at, look: o.look, react: o.react, lean: o.lean, headPitch: o.hp, headYaw: o.hy, headRoll: o.hr, blink: o.blink, walk: o.walk, jump: o.jump, mouth: o.mouth ?? 0, sit: o.sit });
    vader.legs.forEach((L, i) => { L.pivot.rotation.z = (o.splay || 0) * (i ? 1 : -1); });
    faceFx(vader, { sweat: o.sweat || 0 }); capeWind(t, o.wind ?? 1, o.lift || 0, o.wd); zip(o.zip ?? 1); visor(o.visor ?? 0.92); return vader; };
  // a lamp in the smoke beyond you (away from the camera): a soft cold glow and lit smoke behind the helmet, and the backlight
  // (V3.back) just behind your head, so the black cube and the pads read against the dark studio. o.d: metres behind the head
  const backGlow = (c, name, o = {}) => { const P0 = V3c(camOf(name, c).pos), Hd = o.at ? V3c(o.at) : headW(vader), D = Hd.clone().sub(P0); D.y = 0; D.normalize();
    const B = Hd.clone().addScaledVector(D, o.d ?? 2.6).add(V(0, o.dy ?? 0.1, 0)), s = o.s ?? 4.2;
    spr('glow', B, s, { col: o.col || '#7f9ad8', op: o.op ?? 0.6, add: true }); spr('glow', B.clone().add(V(0, 0.15, 0)), s * 0.42, { col: '#e8f0ff', op: 0.55 * (o.op ?? 0.6) / 0.6, add: true });
    for (let i = 0; i < 7; i++) { const a = (c.t * 0.12 + i / 7) % 1; spr('smoke', B.clone().add(V(Math.sin(i * 2.3) * s * 0.28 - 0.5 * a, s * (-0.18 + 0.3 * a) + 0.2 * Math.sin(i * 1.1), Math.cos(i * 1.7) * 0.4)), s * (0.4 + 0.3 * a), { op: 0.5 * Math.sin(PI * a), rot: i + c.t * 0.15, col: '#d0dcf4' }); }
    V3.back.position.copy(Hd).addScaledVector(D, 0.7).add(V(0, 1.1, 0)); V3.back.intensity = o.light ?? 1.6; };
  // the shout «¡Obi-Wan mató a tu padre!» (shout2, and end3 repeats it): the helmet nods on each syllable, the right fist goes
  // up on «Obi-Wan» and shakes on «mató»
  const SYL = [8.39, 8.5, 8.62, 8.83, 8.95, 9.11, 9.23, 9.39, 9.55];
  const shoutNod = (t, dt = 0) => SYL.reduce((a, w) => a + 0.13 * pulse(t, w + dt, w + dt + 0.11, 0.04), 0);
  const shoutFist = (t, dt = 0, k = 1) => { const up = sstep(8.3 + dt, 8.47 + dt, t) * k; if (up <= 0) return;
    const shk = t > 8.83 + dt ? Math.sin((t - 8.83 - dt) * 30) * (1 - sstep(9.75 + dt, 10.1 + dt, t)) : 0, pump = pulse(t, 8.39 + dt, 8.62 + dt, 0.06) + pulse(t, 9.39 + dt, 9.62 + dt, 0.06);
    blendReach(vader, -1, front(vader, 0.3 + 0.08 * pump, 0.74 + 0.05 * shk, 0.02 + 0.12 * pump + 0.07 * shk), up, { pole: [-0.9, -0.5, -0.3] }); };
  // the «?» over the helmet (hookb, end5)
  const qMark = (c, t0, dy = 1.02, sz = 0.62) => { if (c.t < t0) return; const k = popK(c.t, t0, 0.3); spr('q', headW(vader).add(V(0.08, dy + 0.03 * Math.sin(c.t * 5), 0)), sz * k, { rot: 0.12 * Math.sin(c.t * 3), top: true }); };
  // the stage around: smoke at the foot of the deck and on it, haze in the lamp beams, the «SILENCIO» bulb (rec: a take)
  const stageAmb = (c, o = {}) => { const t = c.t;
    smoke(t, 'stage', -3.0, 0.5, 1.3, { n: 7, dir: [0.45, 0.12, -0.05], s: 2.4, op: 0.26 });
    smoke(t + 3, 'stage', 0.2, PT + 0.1, 0.6, { n: 6, dir: [-0.5, 0.0, 0.05], s: 0.9, op: o.deckSmoke ?? 0.2, r: 0.9, hz: 0.16 }); // low and small: a puff over a face washes out the eyes
    STG.lamps.forEach((l, i) => { l.bm.visible = (o.beams || []).includes(i); });
    STG.bulbM.color.set(o.rec ? (Math.sin(t * 9) > -0.6 ? '#ff2a1a' : '#a8221a') : '#4a1612'); };
  // the crew round the film camera: the operator at the eyepiece, the director with his viewfinder, the clapper loader
  const crew = (c, o = {}) => { const t = c.t;
    guy(camop, t, 'stage', 0.9, 7.15, { yaw: PI - 0.1, pose: 'hold', expr: o.camopExpr || 'neutral', lean: 0.18, at: W3('stage', VX, PT + 1.8, VZ), react: o.camopReact });
    if (o.thumb) { reach(camop, -1, front(camop, 0.4, 0.35, -0.35), { pole: [-0.8, -1, 0] }); thumbUp(camop, -1, o.thumb); }
    else reach(camop, -1, W3('stage', 0.62, 1.62, 6.8), { pole: [-0.6, -1, 0] });
    reach(camop, 1, W3('stage', 1.22, 1.5, 6.85), { pole: [0.6, -1, 0] });
    if (o.dir !== false) { guy(dir, t, 'stage', -0.3, 6.9, { yaw: PI + 0.25, pose: 'idle', expr: 'neutral', at: W3('stage', VX, PT + 1.8, VZ) });
      V3.vf.visible = false; holdIn(dir, V3.vfHand, -1, { f: 0.36, r: 0.06, dy: -0.06, toFace: true, rx: -PI / 2 + 0.1 }); }
  };

  // ================================================================ shots (times from build/padre/timeline.json)
  shots = {
    // 0.00-2.87 the hook: worm's-eye crane up; the villain on the plywood deck points his finger at the boy, who backs to the
    // edge gripping a scaffold tube; the cape flies in the fan's wind; smoke and the arc lamps behind; the title on top
    hook: { set: 'stage', cap: 0.8, cam: S.cams('stage', [{ pos: [-4.9, 1.55, 4.3], to: [-4.4, 2.5, 3.8], look: [0.6, PT + 1.62, -0.15], lookTo: [0.65, PT + 1.72, -0.15], fov: 46, ease: 'out' }]),
      act: (c) => { const t = c.t, step = sstep(0.15, 0.6, t), jab = pulse(t, 1.8, 2.15, 0.07), half = sstep(1.72, 2.0, t);
        // the boy backs off to the rail, grabs the scaffold tube and trembles; on «Darth Vader» your jab makes him recoil again
        const bk = sstep(0.12, 0.8, t), bk2 = sstep(1.86, 2.12, t), tr = 0.012 * Math.sin(t * 47);
        guy(boy, t, 'stage', lerp(1.55, BX - 0.14, bk) + 0.14 * bk2 + tr, lerp(-0.25, BZ + 0.05, bk) - 0.05 * bk2, { y: PT, yaw: BYAW + 0.25, walk: (bk > 0.03 && bk < 0.97) || (bk2 > 0.05 && bk2 < 0.95) ? 1 : 0, pose: [[0, 'idle'], [0.2, 'cower']], expr: 'shock', at: vader, lean: -0.1 - 0.08 * bk2, headRoll: 0.06 * Math.sin(t * 38), react: [[0.15, 'flinch'], [1.88, 'flinch']] });
        blendReach(boy, 1, TUBE(), sstep(0.62, 0.9, t), { pole: [0.6, -1, -0.3] });
        faceFx(boy, { sweat: sstep(1.9, 2.2, t) });
        // you: a step towards him, the finger aimed at him all the sentence; half a step more and a jab of the index on «Darth Vader»
        villain(c, VX + 0.18 * step + 0.16 * half, VZ - 0.05 * step - 0.05 * half, { yaw: 0.2, pose: 'idle', lean: 0.1 * step + 0.14 * jab, hp: -0.08 * jab, at: 'cam', expr: 'angry', walk: (step > 0.05 && step < 0.95) || (half > 0.05 && half < 0.95) ? 1 : 0, wind: 1.45 });
        pointAt(vader, 1, headW(boy).add(V(0, -0.1, 0)), sstep(0.1, 0.38, t) * (1 - sstep(2.62, 2.85, t)), { ext: 0.5 + 0.12 * jab + 0.03 * Math.sin(t * 9) * (1 - jab) });
        if (t > 1.83 && t < 2.15) spr('impact', handOf(vader, 1).add(V(0.1, 0.05, 0)), 0.3 * (1 - (t - 1.83) / 0.32), { add: true });
        c.focus = headW(vader);
        crew(c, { dir: false }); stageAmb(c, { rec: true, deckSmoke: 0, beams: [0, 1] }); } },
    // 2.87-4.83 «¡no sabía que era el padre!»: a fast push to the visor; he turns to us, the glass dims: inside, the actor's
    // face, sweating, all smiles... with a «?» over the helmet
    hookb: { set: 'stage', cap: 0.72, cam: S.cams('stage', [{ pos: [6.38, PT + 2.63, 2.88], to: [4.33, PT + 2.43, 2.1], look: [VX, PT + 1.95, VZ], lookTo: [VX + 0.02, PT + 2.02, VZ], fov: 40, fovTo: 38, ease: 'out3', t1: 3.6 }, { pos: [4.33, PT + 2.43, 2.1], to: [4.2, PT + 2.42, 2.05], look: [VX + 0.02, PT + 2.02, VZ], lookTo: [VX + 0.02, PT + 2.02, VZ], fov: 38, ease: 'io' }]),
      act: (c) => { const t = c.t, turn = sstep(2.9, 3.2, t);
        villain(c, VX, VZ, { yaw: lerp(VYAW, yawTo(VX, VZ, 4.3, 2.1), turn), pose: 'idle', expr: t > 3.25 ? 'happy' : 'neutral', at: 'cam', sweat: sstep(3.3, 3.6, t), visor: lerp(0.92, 0.1, sstep(3.0, 3.3, t)), hr: 0.18 * sstep(3.4, 3.7, t) + 0.04 * Math.sin(t * 3), react: [3.25, 'take', { dur: 0.4 }], wind: 0.8 });
        qMark(c, 3.4, 1.0, 0.55); stageAmb(c, { rec: true });
        if (t < 3.05) c.shake = 0.008; } },
    // 4.83-6.47 «Tú, dentro del traje negro»: behind you, hand-held: the wardrobe assistant lifts the cape and zips the
    // costume up; you settle the helmet with both hands and crack your neck
    'you': { set: 'stage', cap: 0.72, hand: 'operator', cam: S.cams('stage', [{ pos: aroundV(-2.66, 5.7, 1.55), to: aroundV(-2.58, 5.1, 1.6), look: aroundV(2.2, 0.32, 1.2), lookTo: aroundV(2.2, 0.34, 1.28), fov: 42, ease: 'out' }]),
      act: (c) => { const t = c.t, lift = sstep(4.83, 5.0, t) * (1 - sstep(6.02, 6.25, t)), zk = sstep(5.5, 6.0, t);
        const adj = pulse(t, 5.5, 6.08, 0.12), crack = t - 6.08;
        villain(c, VX, VZ, { pose: 'idle', expr: 'neutral', lift, zip: zk, hr: crack > 0 ? 0.32 * Math.sin(Math.min(PI, crack * 11)) * (crack < 0.15 ? 1 : -1) * (1 - sstep(0.28, 0.38, crack)) : 0, wind: 0.6 });
        if (adj > 0) { for (const s of [-1, 1]) blendReach(vader, s, front(vader, 0.0, (s < 0 ? 1 : -1) * 0.62, 0.0 + 0.03 * Math.sin(t * 18)), adj, { toFace: true, pole: [s * 0.8, -0.6, 0] }); }
        if (crack > 0 && crack < 0.35) { const hp = headW(vader).add(V(0, -0.75, 0)); spr('impact', hp.clone().add(V(crack < 0.15 ? 0.45 : -0.45, 0, -0.2)), 0.28 * (1 - crack / 0.35), { add: true }); }
        // the assistant at your right side, reaching round to the zip at your back (her face to the camera all the shot):
        // one hand holds the cape up, the other pulls the slider up on «traje negro»
        const f = fwd(vader.root), r = rightOf(vader.root), ax = VX - f.x * 0.16 + r.x * 0.86, az = VZ - f.z * 0.16 + r.z * 0.86, zx = VX - f.x * 0.3, zz = VZ - f.z * 0.3;
        guy(ayud, t, 'stage', ax, az, { y: PT, yaw: yawTo(ax, az, zx, zz) - 0.35, pose: 'hold', expr: t > 6.0 ? 'happy' : 'neutral', at: t > 6.05 ? 'cam' : V3.pull.getWorldPosition(V(0, 0, 0)), lean: 0.1, react: [6.02, 'nod'] });
        vader.root.updateMatrixWorld(true);
        reach(ayud, -1, V3.pull.getWorldPosition(V(0, 0, 0)).addScaledVector(f, -0.05), { pole: [-0.6, -1, 0.2] });
        if (lift > 0.05) reach(ayud, 1, V3.capeP.localToWorld(V(-0.25, -0.75, 0.05)), { pole: [0.6, -0.5, 0] }); else crossArms(ayud, 0.0);
        if (t > 5.95 && t < 6.25) sparkle(c, V3.pull.getWorldPosition(V(0, 0, 0)), 5.98, { r: 0.12, n: 6, s: 0.06, add: true });
        backGlow(c, 'you', { d: 2.8, s: 4.6 });
        stageAmb(c, { deckSmoke: 0.1 }); } },
    // 6.47-8.39 «gritas lo que pone tu guion»: over your shoulder, down at the crumpled page hidden in your glove; below, the
    // operator gives a thumbs-up, the director squints through his viewfinder, the slate claps
    shout: { set: 'stage', cap: 0.72, cam: S.cams('stage', [{ pos: [2.75, PT + 1.5, 2.75], to: [2.45, PT + 1.48, 2.5], look: [-0.3, PT + 1.72, 0.5], lookTo: [-0.3, PT + 1.72, 0.5], fov: 46, ease: 'io' }]),
      act: (c) => { const t = c.t, yaw = 0.42;
        villain(c, VX, VZ, { yaw, pose: 'idle', expr: 'neutral', hp: 0.5 + 0.05 * Math.sin(t * 2.2), hy: 0.12 * Math.sin((t - 6.47) * 4.2) * (1 - sstep(7.25, 7.4, t)), hr: 0.1 * sstep(7.25, 7.45, t), react: [7.3, 'take', { dur: 0.35 }], wind: 0.7 });
        { const q = front(vader, 0.72, -0.05, -0.42); reach(vader, -1, q, { pole: [-0.5, -1, 0.2] }); vader.root.updateMatrixWorld(true); page.visible = true; page.position.copy(handOf(vader, -1)).add(V(0, 0.26, 0.02)); page.lookAt(V3c(camOf('shout', c).pos).add(V(0, 0.6, 0))); page.rotateZ(-0.12); page.scale.setScalar(1.5); }
        reach(vader, 1, front(vader, 0.5, -0.35, -0.72), { pole: [0.6, -1, 0] });
        if (t > 8.1) { const k = sstep(8.1, 8.3, t); page.scale.setScalar(1.5 * (1 - 0.7 * k)); }
        // the «!» pops over the visor (inside the frame: the camera's own axes)
        if (t > 7.25 && t < 7.9) { const cm = camOf('shout', c), P0 = V3c(cm.pos), F = V3c(cm.look).sub(P0).normalize(), Rr = F.clone().cross(V(0, 1, 0)).normalize(), U = Rr.clone().cross(F);
          spr('excl', headW(vader).addScaledVector(F, -0.7).addScaledVector(U, 0.12).addScaledVector(Rr, 0.42), 0.34 * popK(t, 7.3, 0.2), { rot: -0.15, top: true }); }
        backGlow(c, 'shout', { d: 2.4, s: 4.4 });
        stageAmb(c, { rec: t > 7.3 }); } },
    // 8.39-10.20 «¡Obi-Wan mató a tu padre!»: worm's eye, a short lateral track with a shaking camera: you shout with your fist
    // up and the line bursts out of you as a huge sign (the same framing comes back in end3)
    shout2: { set: 'stage', cap: 0.72, cam: S.cams('stage', [{ pos: [VX + 1.5, PT + 0.1, VZ + 3.7], to: [VX + 0.9, PT + 0.15, VZ + 3.9], look: [VX + 0.3, PT + 1.7, VZ + 0.05], lookTo: [VX + 0.22, PT + 1.75, VZ], fov: 50, ease: 'lin' }]),
      act: (c) => { const t = c.t, beat = (w) => pulse(t, w, w + 0.25, 0.08);
        villain(c, VX, VZ, { yaw: lerp(VYAW, yawTo(VX, VZ, VX + 1.2, VZ + 3.8), 0.75), pose: 'idle', expr: 'angry', lean: 0.1 + 0.14 * sstep(8.3, 8.5, t) + 0.06 * (beat(8.39) + beat(8.83) + beat(9.39)), hp: shoutNod(t) - 0.06, hy: 0.05 * Math.sin(t * 9), wind: 1.3 });
        shoutFist(t);
        const k = popK(t, 8.45, 0.3); if (k > 0) { gShout.visible = true; { const cm = camOf('shout2', c), P0 = V3c(cm.pos), F = V3c(cm.look).sub(P0).normalize(), Rr = F.clone().cross(V(0, 1, 0)).normalize(), U = Rr.clone().cross(F); gShout.position.copy(P0).addScaledVector(F, 3.6).addScaledVector(U, 1.05); gShout.lookAt(P0); } gShout.scale.setScalar(0.62 * k * (1 + 0.03 * Math.sin(t * 30))); gShout.rotateZ(0.06 * Math.sin(t * 7)); }
        for (let i = 0; i < 3; i++) { const a = ((t - 8.4) * 2.2 + i / 3) % 1; if (t > 8.4) spr('ring', headW(vader).add(V(0.1, -0.1, 0.5)), 0.6 + 1.2 * a, { op: 0.22 * (1 - a), add: true }); }
        c.shake = 0.012 + 0.012 * (beat(8.39) + beat(8.83) + beat(9.39));
        guy(boy, t, 'stage', BX, BZ, { y: PT, yaw: BYAW + 0.25, pose: 'cower', expr: 'shock', at: vader, react: [8.5, 'flinch'] }); blendReach(boy, 1, TUBE(), 1, { pole: [0.6, -1, -0.3] });
        backGlow(c, 'shout2', { d: 2.6, s: 5.0, dy: 0.5 }); backGlow(c, 'shout2', { d: 3.4, s: 6.5, dy: 2.2, op: 0.45, light: 1.6 });
        stageAmb(c, { rec: true }); } },
    // 10.20-12.08 «El chico pone cara de horror»: close on the boy hugging the scaffold tube, the horror face of his life,
    // trembling eyes; your gloved finger comes into the edge of the frame
    boy: { set: 'stage', cap: 0.72, cam: S.cams('stage', [{ pos: [BX - 3.52, PT + 1.68, BZ + 1.13], to: [BX - 3.1, PT + 1.64, BZ + 1.0], look: [BX + 0.22, PT + 1.48, BZ + 0.08], lookTo: [BX + 0.22, PT + 1.48, BZ + 0.08], fov: 38, ease: 'out' }]),
      act: (c) => { const t = c.t, bx = BX + 0.22, bz = BZ + 0.08, hor = sstep(11.26, 11.4, t);
        // on «horror»: the scream of his life (huge mouth, pin-prick pupils, brows up), hands to his cheeks, the head shaking
        guy(boy, t, 'stage', bx, bz, { y: PT, yaw: BYAW + 0.2, pose: 'idle', expr: 'shock', at: 'cam', look: [0.25 * Math.sin(t * 40) * (1 - hor), 0.1 * Math.sin(t * 33) * (1 - hor)], blink: 0, browLift: 28 * hor,
          headRoll: 0.05 * Math.sin(t * 30) * sstep(10.9, 11.1, t) + 0.07 * hor * Math.sin(t * 43), headYaw: 0.06 * hor * Math.sin(t * 37), headPitch: -0.08 * hor, lean: -0.08 - 0.07 * hor });
        reach(boy, 1, TUBE(1.08), { pole: [0.8, -0.6, -0.3] }); reach(boy, -1, TUBE(0.86), { pole: [-0.6, -1, 0.5] });
        if (hor > 0) handsToFace(boy, hor);
        faceFx(boy, { sweat: sstep(11.2, 11.5, t), scream: hor });
        // the glove: your pointing hand in the left edge of the frame from the first frame (out of focus), shaking with rage;
        // on «horror» it pushes further in
        const cm = camOf('boy', c), P0 = V3c(cm.pos), F = V3c(cm.look).sub(P0).normalize(), R = F.clone().cross(V(0, 1, 0)).normalize(), U = R.clone().cross(F);
        const gk = lerp(-0.36, -0.31, sstep(10.2, 10.7, t)) + 0.03 * sstep(11.2, 11.45, t), gp = P0.clone().addScaledVector(F, 2.2).addScaledVector(R, gk + 0.008 * Math.sin(t * 50)).addScaledVector(U, -0.19 + 0.01 * Math.sin(t * 37));
        gloveP.visible = true; gloveP.position.copy(gp); gloveP.lookAt(headW(boy));
        if (t > 11.32 && t < 11.62) spr('impact', headW(boy).addScaledVector(R, -0.5).add(V(0, 0.45, 0)), 0.35 * (1 - (t - 11.32) / 0.3), { add: true });
        stageAmb(c, { rec: true, deckSmoke: 0.12 }); } },
    // 12.08-14.52 «pero sabe algo que tú no sabes»: the boy in the foreground turns to us with half a smile; behind him, out of
    // focus, you scratch your helmet without a clue
    boy2: { set: 'stage', cap: 0.72, cam: S.cams('stage', [{ pos: [5.4, PT + 1.3, 0.22], to: [5.1, PT + 1.3, 0.12], look: [0.1, PT + 1.62, -0.25], lookTo: [0.05, PT + 1.62, -0.27], fov: 44, ease: 'io' }]),
      act: (c) => { const t = c.t, turn = sstep(12.25, 12.55, t);
        guy(boy, t, 'stage', BX, BZ, { y: PT, yaw: lerp(BYAW, yawTo(BX, BZ, 4.9, 0.1), turn), pose: 'idle', expr: [[12.08, 'shock'], [12.4, 'smirk']], at: turn > 0.5 ? 'cam' : vader, react: [12.45, 'nod'] });
        faceFx(boy, { wink: t > 13.05 && t < 13.35 ? 1 : 0 });
        blendReach(boy, 1, TUBE(), 1 - turn * 0.0, { pole: [0.6, -1, -0.3] });
        if (t > 13.3 && t < 14.2) zipMouth(boy, (t - 13.3) / 0.7, -1);
        villain(c, VX + 0.35, VZ - 0.15, { pose: 'idle', expr: 'neutral', at: boy, hr: 0.25 * sstep(12.4, 12.8, t), wind: 1.0 });
        scratchHelm(t, sstep(12.3, 12.6, t));
        stageAmb(c, { rec: true }); } },

    // ================================================================ the dressing room (warm)
    // 14.52-17.72 «Antes de rodar, el director se ha llevado aparte a Mark Hamill»: a lateral track; the director hurries in,
    // looks left and right; through the open door you do push-ups in the corridor, helmet on; at «Mark Hamill» he grabs the
    // boy by the arm and pulls him behind the plywood screen
    'aside': { set: 'dress', cap: 0.72, hand: 'calm', cam: S.cams('dress', [{ pos: [2.15, 1.52, 3.7], to: [2.0, 1.5, 3.45], look: [1.5, 1.4, -2.5], lookTo: [1.45, 1.38, -2.5], fov: 46, ease: 'out', t1: 16.5 }, { pos: [2.0, 1.5, 3.45], to: [0.6, 1.5, 2.8], look: [1.45, 1.38, -2.5], lookTo: [-1.0, 1.38, -2.0], fov: 46, ease: 'io' }]),
      act: (c) => { const t = c.t;
        // the director comes in through the door (past you in the corridor), stops by the boy, glances left and right
        // (and at us), grabs his arm on «Mark Hamill» and pulls him behind the screen
        const DW = walkPath(t, [[14.52, 1.3, -4.1], [14.95, 1.5, -3.0], [15.7, 2.3, -1.2], [16.35, 2.3, -1.2], [16.6, 1.8, -0.4], [17.0, 0.6, -0.5], [17.35, -0.15, -1.2], [17.72, -0.55, -2.1]], { scale: 1.04 });
        const look = t > 15.8 && t < 16.55 ? Math.sin((t - 15.8) * 8.4) : 0;
        guy(dir, t, 'dress', null, null, { walk: DW, yaw: t > 15.7 && t < 16.35 ? -0.25 : undefined, expr: t < 16.55 ? 'neutral' : 'smirk', at: t > 16.55 ? boy : t > 15.75 ? null : null, headYaw: 0.7 * look, look: t > 15.8 && t < 16.55 ? [0.9 * look, 0] : undefined, react: [16.2, 'nod'] });
        V3.vf.visible = true;
        const BW = walkPath(t, [[14.52, 1.3, 0.2], [16.65, 1.3, 0.2], [17.05, 0.2, -0.4], [17.35, -0.6, -1.2], [17.65, -1.5, -1.95]], { scale: 1.0 });
        // dragged sideways by the arm, he looks back at us in shock on «Mark Hamill» (ends at the paper shot's yaw)
        const bk = sstep(16.9, 17.3, t), dyw = Math.atan2(Math.sin(-0.35 - BW.yaw), Math.cos(-0.35 - BW.yaw));
        guy(boy, t, 'dress', null, null, { walk: BW, yaw: t < 16.65 ? 0.2 : BW.yaw + bk * dyw, expr: t < 16.7 ? 'happy' : 'shock', at: t < 16.6 ? null : t < 17.0 ? dir : 'cam', look: t < 16.6 ? [0, -0.7] : undefined, headPitch: t < 16.6 ? 0.25 : 0, react: [16.75, 'take'] });
        if (t < 16.6) { holdBoth(boy, page, { f: 0.42, dy: -0.72, w: 0.13, rx: -0.9 }); page.scale.setScalar(1.0); }
        else { holdIn(boy, page, -1, { f: 0.3, r: 0.32, dy: -0.75, rx: -1.3 }); page.scale.setScalar(1.0); }
        if (t > 16.68) { boy.root.updateMatrixWorld(true); const a = boy.arms.find((x) => x.side === 1); reach(dir, -1, a.el.localToWorld(V(0, -0.15, 0)), { pole: [-0.6, -1, 0] }); }
        // through the door: you doing jumping jacks in the corridor, helmet on
        // (at 16.35 he jogs off down the corridor, behind the wall)
        const jj = 0.5 + 0.5 * Math.sin(t * 9 - 1.2), go = sstep(16.3, 16.85, t);
        if (t < 16.85) { villain(c, 1.45 - 1.6 * go, -4.9, { set: 'dress', y: 0.1 * Math.abs(Math.sin(t * 4.5 - 0.6)) * (1 - go), yaw: lerp(0.2, -PI / 2, sstep(16.3, 16.4, t)), pose: go > 0 ? 'run' : 'armsUp', from: 'idle', k: go > 0 ? 1 : jj, walk: go > 0 ? 1 : 0, splay: 0.28 * jj * (1 - go), expr: 'tired', wind: 0.3, visor: 0.92 });
          if (Math.sin(t * 4.5) > 0.9 && go === 0) spr('drop', headW(vader).add(V(0.5, 0.3, 0.2)), 0.12, {}); }
        DRS.screen.visible = true; } },
    // 17.72-19.55 «y le ha enseñado un papel»: top-down insert: the director's hand unfolds a slip of paper folded in four,
    // the boy leans over it
    paper: { set: 'dress', cap: 0.82, cam: S.cams('dress', [{ pos: [-1.1, 1.75, 3.1], to: [-1.08, 1.64, 2.55], look: [-1.1, 1.4, -1.95], lookTo: [-1.1, 1.32, -1.9], fov: 44, fovTo: 42, ease: 'io' }]),
      act: (c) => { const t = c.t;
        guy(dir, t, 'dress', -0.55, -2.1, { yaw: -0.23, pose: 'hold', expr: 'neutral', at: NOTE.g.position, headPitch: 0.25 });
        guy(boy, t, 'dress', -1.5, -1.95, { yaw: 0.23, pose: 'idle', expr: 'neutral', at: NOTE.g.position, lean: 0.18 * sstep(18.2, 18.9, t), headPitch: 0.3 });
        NOTE.set(sstep(18.0, 18.6, t), 0.0);
        // once unfolded he lifts it between the two of them, the written side to the boy and its blank back to the lens
        const rk = sstep(18.12, 18.55, t);
        NOTE.g.visible = true; NOTE.g.position.copy(W3('dress', lerp(-0.92, -1.0, rk), lerp(1.2, 1.1, rk), lerp(-1.68, -1.62, rk))); NOTE.g.rotation.set(lerp(-PI / 2 + 0.25, -PI + 0.32, rk), 0, lerp(0.12, -0.08, rk)); NOTE.g.scale.setScalar(lerp(1.25, 1.7, rk));
        NOTE.g.updateMatrixWorld(true);
        reach(dir, -1, NOTE.g.localToWorld(V(-0.13, -0.04, -0.01)), { pole: [-0.7, -1, 0] }); reach(dir, 1, NOTE.g.localToWorld(V(0.14, -0.03, -0.01)), { pole: [0.7, -1, 0] }); } },
    // 19.55-21.22 «Yo soy tu padre»: the paper opens: in marker, YO SOY TU PADRE; cut to the boy's jaw dropping
    paper2: { set: 'dress', cap: 0.72, cam: Object.assign((c) => (c.t < 20.42 ? P2a(c) : P2b(c)), { meta: null, cutTimes: () => [20.42] }),
      act: (c) => { const t = c.t;
        if (t < 20.42) guy(dir, t, 'dress', -0.55, -2.1, { yaw: -0.23, pose: 'hold', expr: 'smirk', at: boy, headPitch: 0.1 });
        guy(boy, t, 'dress', -1.5, -1.95, { yaw: 0.23, pose: t > 20.42 ? [[20.42, 'idle'], [20.6, 'cower']] : 'idle', expr: t > 20.42 ? 'shock' : 'neutral', at: t > 20.5 ? 'cam' : NOTE.g.position, lean: t < 20.42 ? 0.0 : 0.05, headPitch: t < 20.42 ? 0.3 : -0.05, react: [20.47, 'take', { dur: 0.6 }], mouth: t > 20.42 ? 0.1 : 0 });
        if (t < 20.42) { NOTE.set(1, sstep(19.6, 19.85, t));
          NOTE.g.visible = true; NOTE.g.position.copy(W3('dress', -0.92, 1.2, -1.68)); NOTE.g.rotation.set(-PI / 2 + 0.25, 0, 0.12); NOTE.g.scale.setScalar(1.45); NOTE.g.updateMatrixWorld(true);
          reach(dir, -1, NOTE.g.localToWorld(V(-0.165, 0.07, -0.02)), { pole: [-0.9, -1, 0] }); reach(dir, 1, NOTE.g.localToWorld(V(0.165, 0.07, -0.02)), { pole: [0.9, -1, 0] });
          dir.head.visible = false; boy.head.visible = false; }
        if (t > 20.42) { spr('excl', headW(boy).add(V(0.25, 0.62, 0)), 0.42 * popK(t, 20.48, 0.2), { rot: -0.2 }); c.shake = t < 20.6 ? 0.01 : 0; }
        if (t > 19.85 && t < 20.4) sparkle(c, W3('dress', -0.92, 1.28, -1.63), 19.85, { r: 0.18, n: 8, s: 0.06, add: true }); } },
    // 21.22-24.75 «Lo sabe George Lucas, lo sé yo... y ahora tú»: a close, low two-shot at the bulb mirror; at «George Lucas»
    // his thumb jabs at the polaroid on the mirror (the camera dives to it), at «lo sé yo» he points at himself, at «y ahora
    // tú» his finger pokes the boy's chest; the boy gulps
    warn: { set: 'dress', cap: 0.72, cam: Object.assign((c) => (c.t >= 21.62 && c.t < 22.5 ? WPa(c) : WPb(c)), { meta: null, cutTimes: () => [21.62, 22.5] }),
      act: (c) => { const t = c.t;
        guy(dir, t, 'dress', -0.55, -2.1, { yaw: -0.23, pose: 'idle', expr: t < 23.5 ? 'smirk' : 'angry', at: boy, mouth: 'voice', lean: 0.12 * sstep(23.6, 23.9, t), headPitch: 0.05 });
        guy(boy, t, 'dress', -1.5, -1.95, { yaw: 0.23, pose: 'idle', expr: t < 23.8 ? 'neutral' : 'shock', at: t > 21.6 && t < 22.4 ? DRS.pol.getWorldPosition(V(0, 0, 0)) : dir, react: [24.0, 'flinch'] });
        faceFx(boy, { sweat: sstep(23.9, 24.2, t) });
        // the thumb over the shoulder at the polaroid, then a finger at his own chest, then at the boy's chest
        const th = pulse(t, 21.45, 22.45, 0.15), me = pulse(t, 22.55, 23.3, 0.12), you = sstep(23.62, 23.85, t);
        if (th > 0) { blendReach(dir, 1, DRS.pol.getWorldPosition(V(0, 0, 0)).lerp(headW(dir), 0.55), th, { pole: [0.6, -0.4, -0.5] }); thumbUp(dir, 1, th); }
        if (me > 0) { blendReach(dir, -1, front(dir, 0.33, 0.0, -0.66), me, { pole: [-0.7, -1, 0.2] }); fingers(dir, me > 0.5, -1); }
        if (you > 0) { const T = front(boy, 0.28, 0, -0.75).add(V(0, 0, 0)), poke = 0.04 * Math.max(0, Math.sin((t - 23.85) * 18)); blendReach(dir, -1, T.clone().addScaledVector(fwd(dir.root), -0.05 + poke), you, { pole: [-0.7, -1, 0.2] }); fingers(dir, true, -1); }
        if (t > 24.2) spr('gulp', headW(boy).lerp(headW(dir), 0.42).add(V(0, 0.5, 0.15)), 0.36 * popK(t, 24.2, 0.2), { rot: 0.1 });
        if (t >= 21.62 && t < 22.5) sparkle(c, DRS.pol.getWorldPosition(V(0, 0, 0)).add(V(0, 0, 0.05)), 21.7, { r: 0.12, n: 8, s: 0.05, add: true }); } },
    // 24.75-27.30 «Si se filtra, sabremos que has sido tú»: the director in extreme close-up, hard side light, a serious look
    // over his glasses; on «tú», the boy zips his mouth shut with an imaginary zip
    warn2: { set: 'dress', get cap() { return nowT < 26.25 ? 0.72 : 0.84; }, cam: Object.assign((c) => (c.t < 26.25 ? W2a(c) : W2b(c)), { meta: null, cutTimes: () => [26.25] }),
      act: (c) => { const t = c.t;
        if (t < 26.25) guy(dir, t, 'dress', -0.55, -2.1, { yaw: -0.23 + 0.35, pose: 'idle', expr: 'angry', at: 'cam', look: [0, -0.35], headPitch: 0.16, mouth: 'voice', browLift: 10 });
        if (t >= 26.25) guy(boy, t, 'dress', -1.5, -1.95, { yaw: 0.3, pose: 'idle', expr: t < 26.6 ? 'shock' : 'smirk', at: t > 26.4 ? 'cam' : dir, react: [26.55, 'nod'] });
        if (t > 26.25) { zipMouth(boy, (t - 26.4) / 0.55, -1); if (t > 26.5 && t < 27.1) spr('zip', front(boy, 0.55, -0.1 + 0.3 * sstep(26.4, 26.95, t), -0.28), 0.26, { rot: 0 }); faceFx(boy, { wink: t > 26.95 ? 1 : 0 }); } } },

    // ================================================================ the office
    // 27.30-28.79 «A ti no te lo cuenta nadie»: a wide of the script office, tracking to the door: you peek in; the typist
    // and two assistants hide the pages behind their backs and whistle at the ceiling
    'fake': { set: 'office', cap: 0.72, cam: S.cams('office', [{ pos: [-3.0, 2.5, 4.4], to: [-2.6, 2.4, 3.8], look: [1.6, 1.25, -2.6], lookTo: [1.95, 1.38, -3.1], fov: 50, ease: 'out' }]),
      act: (c) => { const t = c.t, hide = sstep(27.62, 27.85, t);
        villain(c, 3.12, -4.55, { set: 'office', yaw: -0.45, pose: 'idle', expr: 'neutral', at: typist, lean: 0.1 * sstep(27.35, 27.7, t), hr: 0.3 * sstep(27.6, 27.9, t), wind: 0.15 });
        if (t > 27.8) spr('q', headW(vader).add(V(-0.55, 0.75, 0.3)), 0.42 * popK(t, 27.85, 0.25), { top: true });
        const sit = seatY(typist, 0.54);
        guy(typist, t, 'office', -0.4, -1.25, { y: sit, sit: 1, yaw: lerp(0.25 + PI, 2 * PI - 0.75, hide), pose: 'idle', expr: hide > 0.5 ? 'happy' : 'neutral', at: hide > 0.5 ? null : vader, look: hide > 0.5 ? [0.3, -0.9] : undefined, headPitch: -0.35 * hide, mouth: hide > 0.5 ? 0.15 : 0 });
        OFF.chair1.rotation.y = lerp(0.25 + PI, 2 * PI - 0.75, hide);
        for (const s of [-1, 1]) reach(typist, s, hide > 0.5 ? front(typist, -0.3, (s < 0 ? 1 : -1) * 0.25, -0.75) : OFF.tw.localToWorld(V(s * -0.12, 0.16, 0.12)), { pole: [s * 0.6, -1, hide > 0.5 ? -0.6 : 0] });
        guy(off1, t, 'office', 0.75, 0.2, { yaw: lerp(-0.4, -0.1, hide), pose: hide > 0.5 ? 'pocket' : 'hold', expr: hide > 0.5 ? 'happy' : 'neutral', at: hide > 0.5 ? null : vader, headPitch: -0.4 * hide, mouth: hide > 0.5 ? 0.2 : 0 });
        guy(off2, t, 'office', 1.0, -2.6, { yaw: lerp(-0.2, -0.9, hide), pose: hide > 0.5 ? 'pocket' : 'hold', expr: hide > 0.5 ? 'happy' : 'neutral', at: hide > 0.5 ? null : vader, headPitch: -0.45 * hide, mouth: hide > 0.5 ? 0.2 : 0 });
        if (hide < 0.5) { for (const [p, ch] of [[pageA, off1], [pageB, off2]]) holdBoth(ch, p, { f: 0.4, dy: -0.72, w: 0.13, rx: -0.9 }); }
        else { for (const [p, ch] of [[pageA, off1], [pageB, off2]]) { p.visible = true; p.position.copy(front(ch, -0.32, 0, -0.95)); p.rotation.set(0, ch.root.rotation.y, 0.2); } }
        if (hide > 0.5) for (const ch of [typist, off1, off2]) { const a = (t * 1.6 + ch.seed * 0.1) % 1; spr(ch.seed % 2 ? 'note' : 'note2', headW(ch).add(V(0.15 + 0.2 * a, 0.25 + 0.5 * a, 0.1)), 0.2 * Math.sin(PI * a), { rot: 0.3 * Math.sin(t * 5) }); }
        OFF.copier.userData.bar.position.x = -0.4 + 0.8 * ((t * 0.9) % 1); } },
    // 28.79-30.66 «tus páginas son falsas»: a low insert: the runner dashes in and slaps freshly copied pages into your glove;
    // on «falsas», bang: a red CONFIDENCIAL stamp on top
    pages: { set: 'office', cap: 0.72, cam: Object.assign((c) => (c.t < 29.4 ? PG1(c) : PG2(c)), { meta: null, cutTimes: () => [29.4] }),
      act: (c) => { const t = c.t;
        villain(c, 3.0, -3.3, { set: 'office', yaw: 0.15, pose: 'idle', expr: 'neutral', at: t < 29.15 ? runner : W3('office', 2.66, 1.2, -2.73), hp: t < 29.15 ? 0 : 0.2, wind: 0.1 });
        const RW = walkPath(t, [[28.79, -0.4, -3.0], [29.1, 1.85, -2.72], [29.95, 1.85, -2.72], [30.66, -0.2, -3.1]], { scale: 0.93, run: true, face: [3.0, -3.3] });
        guy(runner, t, 'office', null, null, { walk: RW, expr: t < 29.6 ? 'happy' : 'smirk', at: t < 29.3 ? 'cam' : vader, mouth: t > 29.15 && t < 29.4 ? 0.5 : 0 });
        // the glove: low, at the belt, palm up (never held out); in the insert it holds still (a small flinch at the bang)
        const bang = sstep(29.68, 29.74, t), G0 = t < 29.4 ? front(vader, 0.38, 0.35, -0.62) : W3('office', 2.66, 1.2 - 0.035 * bang * (1 - sstep(29.74, 29.95, t)), -2.73);
        reach(vader, -1, G0, { pole: [-0.6, -1, 0.3] }); vader.root.updateMatrixWorld(true);
        if (t < 29.12) { holdIn(runner, pagesC, -1, { f: 0.45, r: 0.15, dy: -0.6, rx: -1.2 }); }
        else { const cp = V3c(camOf('pages', c).pos), gp = handOf(vader, -1); pagesC.visible = true; pagesC.position.copy(gp).addScaledVector(cp.clone().sub(gp).normalize(), 0.08); pagesC.lookAt(cp); pagesC.rotateZ(0.06);
          if (t < 29.42) reach(runner, -1, pagesC.position.clone().add(V(0, 0.05 + 0.1 * (1 - sstep(29.12, 29.3, t)), 0)), { pole: [-0.6, -1, 0] }); }
        if (t > 29.12 && t < 29.35) spr('impact', pagesC.position.clone().add(V(0, 0.08, 0)), 0.32 * (1 - (t - 29.12) / 0.23), { add: true });
        // the stamp: up, then bang on «falsas» (it comes down along the page's normal, onto its top, where CONFIDENCIAL goes)
        const st = sstep(29.4, 29.62, t) * (1 - sstep(29.95, 30.2, t));
        if (st > 0) { const n = V(0, 0, 1).applyQuaternion(pagesC.quaternion), up = V(0, 1, 0).applyQuaternion(pagesC.quaternion);
          const lift = Math.max(1 - bang, sstep(29.95, 30.2, t)); stampH.visible = true; stampH.position.copy(pagesC.position).addScaledVector(up, 0.12 + 0.38 * lift).addScaledVector(n, 0.01 + 0.2 * lift); stampH.quaternion.copy(pagesC.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), PI / 2 - 0.5 * lift)); }
        pagesC.userData.face.material.map = t > 29.72 ? PG.stamped : PG.clean;
        if (t > 29.72 && t < 30.0) { spr('impact', pagesC.position.clone().add(V(0, 0.1, 0.04)), 0.4 * (1 - (t - 29.72) / 0.28), { add: true }); c.shake = 0.012; }
        OFF.copier.userData.bar.position.x = -0.4 + 0.8 * ((t * 0.9) % 1); } },

    // ================================================================ the pub
    // 30.66-33.38 «Y Hamill pasa meses sin soltar prenda»: a crane down from a wide of the pub to the table: the co-star leans in,
    // one brow up; the boy whistles and claps a hand over his mouth; through the window the leaves fall... then it snows
    months: { set: 'pub', cap: 0.72, cam: S.cams('pub', [{ pos: [1.55, 3.28, 5.4], to: [1.8, 1.6, 3.5], look: [1.9, 1.0, -1.6], lookTo: [1.76, 1.38, -1.4], fov: 50, fovTo: 44, ease: 'io' }]),
      act: (c) => { const t = c.t, TB = PUB.table;
        const sy = seatY(boy, 0.53);
        guy(boy, t, 'pub', TB.x - 0.7, TB.z + 0.05, { y: sy, sit: 1, yaw: PI / 2 - 0.45, pose: 'idle', expr: t < 31.8 ? 'happy' : 'smirk', at: t < 31.3 ? ford : null, look: t > 31.3 ? [0.4, -0.8] : undefined, headPitch: t > 31.3 ? -0.25 : 0, mouth: t > 31.3 ? 0.12 : 0 });
        guy(ford, t, 'pub', TB.x + 0.7, TB.z + 0.05, { y: seatY(ford, 0.53), sit: 1, yaw: -PI / 2 + 0.45, pose: 'idle', expr: 'smirk', at: boy, lean: 0.25 * sstep(30.9, 31.4, t), mouth: 'babble', talk: 0.6 });
        faceFx(ford, { brow1: 26 * sstep(31.0, 31.25, t) });
        holdIn(ford, pint1, 1, { f: 0.4, r: 0.2, dy: -0.72 });
        pint2.visible = true; pint2.position.copy(W3('pub', TB.x - 0.25, 0.765, TB.z + 0.12));
        if (t > 32.1) handMouth(boy, sstep(32.1, 32.35, t), -1);
        else reach(boy, -1, pint2.position.clone().add(V(0.02, 0.09, 0)), { pole: [-0.6, -1, 0] });
        if (t > 31.3 && t < 32.2) { const a = ((t - 31.3) * 1.8) % 1; spr('note', headW(boy).add(V(-0.2 - 0.2 * a, 0.25 + 0.5 * a, 0.2)), 0.24 * Math.sin(PI * a)); spr('note2', headW(boy).add(V(-0.1 - 0.3 * ((a + 0.5) % 1), 0.2 + 0.5 * ((a + 0.5) % 1), 0.2)), 0.2 * Math.sin(PI * ((a + 0.5) % 1))); }
        // the barman polishes a glass, the darts player throws
        guy(barman, t, 'pub', -2.6, -3.35, { yaw: 0.2, pose: 'hold', expr: 'neutral', at: ford });
        for (const s of [-1, 1]) reach(barman, s, W3('pub', -2.55 + s * 0.16 + 0.09 * Math.sin(t * 8 + s), 1.17, -2.78 + 0.05 * Math.cos(t * 8 + s)), { pole: [s * 0.7, -1, 0] });
        guy(darts, t, 'pub', -3.4, 0.1, { yaw: -PI / 2 - 0.1, pose: [[30.66, 'idle'], [31.0, 'point'], [31.25, 'idle']], expr: 'neutral', at: W3('pub', -5.2, 1.75, -0.4) });
        // through the window: the seasons go by
        const sea = sstep(31.5, 32.4, t);
        PUB.outD.draw('s' + Math.round(t * 25), streetDraw(sea, t));
        if (t > 30.75 && t < 31.6) { const k = (t - 30.75) / 0.85, dp = W3('pub', -3.0, 1.62, -0.25).lerp(W3('pub', -5.15, 1.75, -0.42), k); dartH.visible = true; dartH.position.copy(dp); dartH.rotation.set(0, 0, PI / 2); dartH.lookAt(W3('pub', -5.2, 1.75, -0.4)); dartH.rotateX(PI / 2); }
        PUB.darts[2].visible = t > 31.6; } },

    // ================================================================ the cinema, 1980
    // 33.38-35.50 «Te enteras en 1980»: from the projection booth, a crane down along the dusty beam over the 1980 audience:
    // one head in the rows is enormous: yours
    'cinema': { set: 'cine', cap: 0.72, cam: S.cams('cine', [{ pos: [0.35, 6.1, 12.1], to: [0.33, 4.29, 7.45], look: [0.05, 2.6, 0.5], lookTo: [0.0, 2.15, -1.2], fov: 52, fovTo: 46, ease: 'io' }]),
      act: (c) => { const t = c.t;
        cinemaFolk(c, { lady: 'neutral' }); CIN.beam.material.opacity = 0.09 * (1 - sstep(34.75, 35.25, t)); CIN.beam.visible = t < 35.25; // low over the rows the camera reaches the beam's wall (a grey flash at 35.30): the beam fades out before
        for (let i = 0; i < 14; i++) { const a = ((t * 0.05 + hash(i, 1)) % 1); spr('dust', CIN.boothP.clone().add(G.cine.position).addScaledVector(CIN.beamDir, 3 + a * 18).add(V((hash(i, 2) - 0.5) * a * 2.4, (hash(i, 3) - 0.5) * a * 1.8, 0)), 0.05, { op: 0.6, add: true }); }
        for (const r of CIN.reels) r.rotation.x = -t * 4; } },
    // 35.50-38.01 «sentado en el cine, como un espectador más»: frontal medium shot, slow push: the giant wedged in his seat,
    // knees against the seat in front; the lady behind taps his shoulder and he slides down in his seat
    seat: { set: 'cineV', cap: 0.72, cam: S.cams('cine', [{ pos: [0.1, 2.35, -3.1], to: [0.06, 2.35, -2.65], look: [0.0, 2.15, 1.2], lookTo: [0.0, 2.15, 1.2], fov: 48, ease: 'lin' }]),
      act: (c) => { const t = c.t, slide = sstep(36.95, 37.35, t);
        cinemaFolk(c, { slide, lady: t < 36.95 ? 'angry' : 'happy', tap: pulse(t, 36.0, 36.95, 0.1), ladyLean: (1 - slide) * 0.35 });
        if (t > 37.35) spr('star', headW(lady).add(V(0.3, 0.55, 0)), 0.16 * popK(t, 37.35, 0.2), { rot: t }); } },
    // 38.01-39.54 «¡y con la voz de otro!»: close-up lit by the white screen; your jaw drops, you shoot up and point at yourself;
    // the row behind protests
    voice: { set: 'cineV', cap: 0.84, cam: S.cams('cine', [{ pos: [0.1, 1.62, -1.15], to: [0.08, 1.63, -1.0], look: [0.0, 2.12, 0.88], lookTo: [0.0, 2.14, 0.88], fov: 50, ease: 'lin', t1: 38.58 }, { pos: [0.08, 1.63, -1.0], to: [0.12, 1.7, -1.45], look: [0.0, 2.14, 0.88], lookTo: [0.0, 2.6, 0.88], fov: 50, fovTo: 54, ease: 'out', t1: 38.95 }, { pos: [0.12, 1.7, -1.45], to: [0.11, 1.7, -1.38], look: [0.0, 2.6, 0.88], lookTo: [0.0, 2.62, 0.88], fov: 54, ease: 'lin' }]),
      act: (c) => { const t = c.t, up = sstep(38.55, 38.8, t);
        cinemaFolk(c, { slide: 1 - up, stand: up, youExpr: t < 38.4 ? 'neutral' : 'shock', lady: up > 0.5 ? 'angry' : 'happy', protest: up, selfPoint: sstep(38.85, 39.05, t) });
        if (t > 38.9) { gYo.visible = true; gYo.position.copy(headW(you).add(V(-0.08, 0.9, -0.2))); gYo.lookAt(V3c(camOf('voice', c).pos)); gYo.scale.setScalar(0.75 * popK(t, 38.9, 0.25)); }
        if (up > 0.5) { for (const ch of [lady, hub]) spr('grr', headW(ch).add(V(0.2, 0.55, 0)), 0.32 * popK(t, 38.75 + ch.seed * 0.003, 0.2), { rot: 0.2 * Math.sin(t * 9 + ch.seed) }); }
        if (t > 38.1 && t < 38.6) c.shake = 0.006; } },

    // ================================================================ the dubbing booth
    // 39.54-41.33 «Te dobla James Earl Jones»: through the control-room glass, a push in: the voice at the mic in headphones;
    // the engineer starts the reels; on the small monitor, the villain's silhouette turns its head
    'booth': { set: 'booth', cap: 0.72, cam: S.cams('booth', [{ pos: [-0.55, 1.62, 3.85], to: [-0.25, 1.62, 3.05], look: [0.15, 1.62, -1.6], lookTo: [0.15, 1.68, -1.6], fov: 46, ease: 'out' }]),
      act: (c) => { const t = c.t, run = sstep(39.85, 40.1, t);
        booth(c, { run, jonesExpr: 'neutral', sing: t > 40.4 });
        guy(tech, t, 'booth', 0.5, 2.15, { y: seatY(tech, 0.54), sit: 1, yaw: PI, pose: 'idle', expr: 'happy', at: jones });
        reach(tech, -1, BTH.con.localToWorld(V(-0.2 + 0.2 * run, 0.95, 0.1)), { pole: [-0.6, -1, 0] }); if (t > 39.7 && t < 40.0) spr('star', BTH.con.localToWorld(V(-0.1, 1.05, 0.1)), 0.12, { add: true }); } },
    // 41.33-42.54 «y al leer la frase»: the page on the stand, NO. YO SOY TU PADRE; cut to a low angle: one eyebrow goes up
    lie: { set: 'booth', cap: 0.72, cam: Object.assign((c) => (c.t < 41.93 ? L1(c) : L2(c)), { meta: null, cutTimes: () => [41.93] }),
      act: (c) => { const t = c.t; booth(c, { run: 1, jonesExpr: t > 42.0 ? 'smirk' : 'neutral', brow1: 30 * sstep(42.05, 42.25, t), read: true }); } },
    // 42.54-44.34 «¡piensa que Vader miente!»: close on the voice with a thought bubble: the villain's helmet grows a long
    // liar's nose; he chuckles
    lie2: { set: 'booth', cap: 0.86, cam: S.cams('booth', [{ pos: [0.5, 1.95, 0.95], to: [0.45, 1.96, 0.75], look: [-0.06, 1.83, -1.76], lookTo: [-0.06, 1.85, -1.76], fov: 46, ease: 'io' }]),
      act: (c) => { const t = c.t, nose = popK(t, 43.36, 0.3);
        BTH.recSign.visible = false;   // the bubble would cut «GRABANDO» to «ABANDO»
        booth(c, { run: 1, jonesExpr: t > 43.6 ? 'happy' : 'smirk', brow1: t < 43.6 ? 26 : 0, laugh: t > 43.6 ? 43.6 : null });
        thD.draw('n' + Math.round(nose * 40), thoughtDraw(nose, t));
        gThink.visible = true; gThink.position.copy(headW(jones).add(V(-0.3, 0.6, 0.25))); gThink.lookAt(V3c(camOf('lie2', c).pos)); gThink.scale.setScalar(0.5 * popK(t, 42.6, 0.3) * (1 + 0.02 * Math.sin(t * 4)));
        if (t > 43.4 && t < 43.9) spr('pop', gThink.position.clone().add(V(0.2, 0, 0.05)), 0.25 * (1 - (t - 43.4) / 0.5)); } },

    // ================================================================ the lobby
    // 44.34-47.75 «Y Harrison Ford, al ver la película, se gira hacia Hamill»: the lobby after a screening, an arc round the two;
    // the co-star turns slowly to the boy with narrowed eyes
    'ford': { set: 'lobby', cap: 0.72, cam: S.cams('lobby', [{ pos: [0.6, 1.6, 2.6], to: [-1.75, 1.7, 3.5], look: [-2.35, 1.45, -1.5], lookTo: [-2.5, 1.5, -1.4], fov: 44, ease: 'io' }]),
      act: (c) => { const t = c.t, turn = sstep(46.5, 47.1, t);
        const FW = walkPath(t, [[44.34, -3.6, -3.7], [45.7, -2.1, -1.55]], { scale: 1.04, face: [-1.0, 1.0] });
        const BW = walkPath(t, [[44.34, -4.4, -3.55], [45.75, -2.95, -1.25]], { scale: 1.0, face: [-1.2, 1.2] });
        guy(ford, t, 'lobby', null, null, { walk: FW, expr: t < 46.5 ? 'happy' : 'bored', at: turn > 0.4 ? boy : 'cam', mouth: t < 45.6 ? 'babble' : 0, talk: 0.4, headYaw: -0.6 * turn });
        if (turn > 0) ford.root.rotation.y = lerp(FW.yaw, yawTo(-2.1, -1.55, -2.95, -1.25), turn);
        faceFx(ford, { brow1: 30 * sstep(46.9, 47.2, t) });
        guy(boy, t, 'lobby', null, null, { walk: BW, expr: t < 46.9 ? 'happy' : 'neutral', at: turn > 0.6 ? ford : 'cam', mouth: t < 45.6 ? 'babble' : 0, talk: 0.4 });
        if (t > 47.1) spr('excl', headW(boy).add(V(0.25, 0.6, 0)), 0.3 * popK(t, 47.2, 0.2), {});
        lobbyFolk(c); } },
    // 47.75-50.19 «Chaval, ¡eso no me lo habías contado!»: close on the co-star poking the boy's chest; the boy plays innocent
    // and shrugs
    ford2: { set: 'lobby', cap: 0.86, cam: Object.assign((c) => (c.t < 49.05 ? F1(c) : F2(c)), { meta: null, cutTimes: () => [49.05] }),
      act: (c) => { const t = c.t;
        guy(boy, t, 'lobby', -2.95, -1.25, { yaw: yawTo(-2.95, -1.25, -2.1, -1.55), pose: t > 49.1 ? [[49.1, 'idle'], [49.35, 'shrug']] : 'idle', expr: t < 49.1 ? 'neutral' : 'happy', at: t > 49.05 ? 'cam' : ford, react: t < 49.1 ? [[48.0, 'flinch', { dur: 0.3 }], [48.6, 'flinch', { dur: 0.3 }]] : [49.35, 'nod'], headRoll: t > 49.2 ? 0.15 : 0 });
        if (t < 49.05) { const yB = yawTo(FDX, FDZ, -2.95, -1.25), yC = yawTo(FDX, FDZ, -5.0, -3.7);
          guy(ford, t, 'lobby', FDX, FDZ, { yaw: yB + 0.3 * Math.atan2(Math.sin(yC - yB), Math.cos(yC - yB)), pose: 'idle', expr: 'smirk', at: boy, mouth: 'voice', lean: 0.04 + 0.03 * Math.sin(t * 3) });
          faceFx(ford, { brow1: 30 });
          // the index pokes the boy's chest (his near side, inside the frame), on «Chaval» and on «contado»
          const pk = sstep(47.85, 48.0, t), poke = 0.05 * Math.max(0, Math.sin((t - 47.9) * 16));
          if (pk > 0) { blendReach(ford, -1, front(boy, 0.22, -0.16, -0.8).addScaledVector(fwd(ford.root), -0.06 + poke), pk, { pole: [-0.7, -1, 0.2] }); fingers(ford, true, -1); } }
        if (t > 49.3) sparkle(c, headW(boy).add(V(0, 0.6, 0)), 49.3, { r: 0.35, n: 8, s: 0.12 });
        lobbyFolk(c); } },

    // ================================================================ back on the stage (the loop)
    // 50.19-52.79 «Por cierto: «Luke, yo soy tu padre»»: the wide of the deck like the hook; over the two, a huge bubble
    'end': { set: 'stageE', cap: 0.72, cam: S.cams('stage', [{ pos: [-4.62, PT + 3.0, 5.33], to: [-4.22, PT + 2.8, 4.93], look: [0.6, PT + 2.2, 0.07], lookTo: [0.57, PT + 2.3, 0.07], fov: 46, ease: 'lin' }]),
      act: (c) => { const t = c.t;
        guy(boy, t, 'stage', BX, BZ, { y: PT, yaw: BYAW + 0.25, pose: 'cower', expr: 'shock', at: t < 51.3 ? vader : W3('stage', 0.45, PT + 3.4, -0.1), react: [50.4, 'flinch'] }); blendReach(boy, 1, TUBE(), 1, { pole: [0.6, -1, -0.3] });
        villain(c, VX, VZ, { yaw: 0.2, pose: 'idle', expr: 'angry', at: 'cam', wind: 1.0 }); pointAt(vader, 1, headW(boy).add(V(0, -0.1, 0)), sstep(50.3, 50.6, t) * (1 - sstep(51.15, 51.4, t)));
        bubbleLuke(c, 51.23, 'end'); stageAmb(c, { rec: true, deckSmoke: 0.12 }); } },
    // 52.79-54.23 «...no lo dice nadie»: push in; a red NADIE stamp slams onto the bubble and strikes it out; you shake the helmet
    // (the camera goes on from the last frame of «end» at the same speed, so the cut does not show; on the stamp, a punch-in)
    end2: { set: 'stageE', cap: 0.72, cam: S.cams('stage', [{ pos: [-4.22, PT + 2.8, 4.93], to: [-4.123, PT + 2.7515, 4.833], look: [0.57, PT + 2.3, 0.07], lookTo: [0.5628, PT + 2.3243, 0.07], fov: 46, ease: 'lin', t1: 53.42 },
      { pos: [-4.123, PT + 2.7515, 4.833], to: [-3.6, PT + 2.72, 4.28], look: [0.5628, PT + 2.3243, 0.07], lookTo: [0.5, PT + 2.42, 0.05], fov: 46, fovTo: 44, ease: 'out3', t1: 53.64 },
      { pos: [-3.6, PT + 2.72, 4.28], to: [-3.5, PT + 2.7, 4.18], look: [0.5, PT + 2.42, 0.05], lookTo: [0.5, PT + 2.43, 0.05], fov: 44, ease: 'lin' }]),
      act: (c) => { const t = c.t, no = t > 53.5 ? Math.sin((t - 53.5) * 14) * (1 - sstep(54.0, 54.2, t)) : 0;
        villain(c, VX, VZ, { yaw: 0.2, pose: 'idle', expr: 'neutral', at: 'cam', hy: 0.45 * no, wind: 1.0 });
        guy(boy, t, 'stage', BX, BZ, { y: PT, yaw: BYAW + 0.25, pose: 'idle', expr: t > 53.5 ? 'smirk' : 'neutral', at: vader, react: [53.55, 'nod'] }); blendReach(boy, 1, TUBE(), 1, { pole: [0.6, -1, -0.3] });
        bubbleLuke(c, 50.0, 'end2');
        const sk = sstep(53.44, 53.56, t); if (t > 53.4) { gNadie.visible = true; gNadie.position.copy(gLuke.position).addScaledVector(V3c(camOf('end2', c).pos).sub(gLuke.position).normalize(), 0.12).add(V(0.05, 0.03, 0)); gNadie.quaternion.copy(gLuke.quaternion); gNadie.scale.setScalar(0.75 * lerp(2.6, 1, sk) * (1 + 0.06 * wob(t - 53.56, 4, 0.2))); gNadie.rotateZ(0.12);
          gStrike.visible = sk > 0.9; gStrike.position.copy(gLuke.position).add(V(0, 0.0, 0.05)); gStrike.quaternion.copy(gLuke.quaternion); gStrike.rotateZ(-0.12); gStrike.scale.set(0.8 * sstep(53.56, 53.7, t) + 0.001, 0.75, 1); }
        if (t > 53.56 && t < 53.8) { c.shake = 0.014; spr('impact', gLuke.position.clone().add(V(0, 0, 0.1)), 1.0 * (1 - (t - 53.56) / 0.24), { add: true, top: true }); }
        stageAmb(c, { rec: true, deckSmoke: 0.12 }); } },
    // 54.23-55.63 «Ni tú en el rodaje...»: the match cut: shout2's framing exactly, fist up, the same sign: you realise, the
    // sign shrinks and drops, you lower the fist and scratch the helmet, sheepish
    end3: { set: 'stageE', cap: 0.72, cam: S.cams('stage', [{ pos: [VX + 1.5, PT + 0.1, VZ + 3.7], to: [VX + 1.2, PT + 0.12, VZ + 3.8], look: [VX + 0.3, PT + 1.7, VZ + 0.05], lookTo: [VX + 0.26, PT + 1.72, VZ + 0.02], fov: 50, ease: 'lin' }]),
      act: (c) => { const t = c.t, down = sstep(54.85, 55.25, t), dt = 45.64;
        villain(c, VX, VZ, { yaw: lerp(VYAW, yawTo(VX, VZ, VX + 1.2, VZ + 3.8), 0.75), pose: 'idle', expr: 'angry', lean: 0.24 * (1 - down), hp: 0.3 * down - 0.06 + 0.6 * shoutNod(t, dt) * (1 - down), hy: 0.05 * Math.sin(t * 9) * (1 - down), hr: 0.2 * down, wind: 1.3 - 0.4 * down });
        shoutFist(t, dt, 1 - down);
        if (down > 0.3) scratchHelm(t, down);
        // the sign: it sags and tilts when you realise, then pops like a balloon (nothing left by the cut)
        const sag = sstep(54.9, 55.15, t), gone = t > 55.22; gShout.visible = !gone;
        { const cm = camOf('end3', c), P0 = V3c(cm.pos), F = V3c(cm.look).sub(P0).normalize(), Rr = F.clone().cross(V(0, 1, 0)).normalize(), U = Rr.clone().cross(F); gShout.position.copy(P0).addScaledVector(F, 3.6).addScaledVector(U, 1.05 - 0.25 * sag).addScaledVector(Rr, -0.1 * sag); gShout.lookAt(P0);
          if (t > 55.15 && t < 55.45) { const a = (t - 55.15) / 0.3; spr('pop', gShout.position, 1.1 * (0.6 + a) * (1 - a), { rot: a * 2, top: true }); spr('impact', gShout.position, 1.3 * (1 - a), { add: true, top: true }); } }
        gShout.scale.setScalar(0.62 * popK(t, 54.23, 0.12) * lerp(1, 0.72, sag) * (1 - sstep(55.15, 55.22, t)) + 1e-4); gShout.rotateZ(0.35 * sag + 0.08 * Math.sin(t * 20) * sag);
        if (t > 55.0) spr('drop', headW(vader).add(V(0.5, 0.5, 0.25)), 0.22 * popK(t, 55.0, 0.2));
        c.shake = 0.012 * (1 - down);
        guy(boy, t, 'stage', BX, BZ, { y: PT, yaw: BYAW + 0.25, pose: 'idle', expr: 'smirk', at: vader }); blendReach(boy, 1, TUBE(), 1, { pole: [0.6, -1, -0.3] });
        backGlow(c, 'end3', { d: 2.6, s: 5.0, dy: 0.5 }); backGlow(c, 'end3', { d: 3.4, s: 6.5, dy: 2.2, op: 0.45, light: 1.6 });
        stageAmb(c, { rec: true }); } },
    // 55.63-57.42 «...ni Vader en la película»: hand-held medium of you from the front-left: you turn to the boy and wag your
    // index finger, «no»; behind, the boy leans out from his scaffold tube with a cheeky grin
    end4: { set: 'stageE', cap: 0.72, hand: 'operator', cam: S.cams('stage', [{ pos: [-4.1, PT + 1.95, 4.76], to: [-3.76, PT + 1.9, 4.51], look: [VX + 0.37, PT + 1.8, VZ - 0.13], lookTo: [VX + 0.42, PT + 1.82, VZ - 0.15], fov: 50, fovTo: 49, ease: 'out' }]),
      act: (c) => { const t = c.t, turn = sstep(55.7, 56.0, t);
        const peek = sstep(56.2, 56.5, t);
        guy(boy, t, 'stage', BX, BZ, { y: PT, yaw: BYAW + 0.25, pose: 'idle', expr: peek > 0.5 ? 'smirk' : 'neutral', at: peek > 0.5 ? 'cam' : vader, lean: 0.22 * peek, headRoll: -0.35 * peek });
        blendReach(boy, 1, TUBE(1.08), 1, { pole: [0.6, -1, -0.3] }); blendReach(boy, -1, TUBE(0.86), 1, { pole: [-0.6, -1, 0.3] });
        if (t > 56.5) faceFx(boy, { wink: t > 56.7 && t < 57.0 ? 1 : 0 });
        villain(c, VX, VZ, { yaw: lerp(0.2, -0.3, turn), pose: 'idle', expr: 'neutral', at: 'cam', hr: 0.12 * Math.sin((t - 56.0) * 8) * sstep(55.95, 56.15, t), wind: 1.0, react: [55.75, 'take'] });
        // the «no» with the index: the right glove up beside the helmet (not over the visor), against a lit haze
        const fk = sstep(55.95, 56.15, t), cm = camOf('end4', c), P0 = V3c(cm.pos), F = V3c(cm.look).sub(P0).normalize(), Rr = F.clone().cross(V(0, 1, 0)).normalize();
        // (the arm is stretched up and out from the shoulder, so the glove clears the helmet; the haze sits right behind it)
        const aR = vader.arms.find((a) => a.side === -1), sh = aR.sh.getWorldPosition(V(0, 0, 0));
        const FP = sh.clone().addScaledVector(Rr.clone().multiplyScalar(-0.6 + 0.16 * Math.sin((t - 56.0) * 16)).add(V(0, 0.75, 0)).addScaledVector(F, -0.3).normalize(), 1.2);
        if (fk > 0) { blendReach(vader, -1, FP, fk, { pole: [-0.8, -1, 0.2] }); fingers(vader, true, -1); aR.finger.scale.setScalar(1.6); }
        vader.root.updateMatrixWorld(true);
        backGlow(c, 'end4', { at: fk > 0 ? aR.finger.getWorldPosition(V(0, 0, 0)) : headW(vader).addScaledVector(Rr, -0.9), d: 1.6, s: 3.0, op: 0.85 });
        stageAmb(c, { rec: true, deckSmoke: 0.12 }); } },
    // 57.42-60.59 «No. Yo soy tu padre»: the hook's worm's-eye, a slow push that ends on the hook's very first framing (the
    // loop): the bubble NO. YO SOY TU PADRE; the boy steps out, «¡oh!»; the glass dims: your face, and the same «?»
    end5: { set: 'stageE', cap: 0.72, cam: S.cams('stage', [{ pos: [-5.75, 1.2, 5.0], to: [-4.9, 1.55, 4.3], look: [0.5, PT + 1.5, -0.15], lookTo: [0.6, PT + 1.62, -0.15], fov: 46, ease: 'out' }]),
      act: (c) => { const t = c.t;
        const BW = walkPath(t, [[58.4, BX, BZ], [59.0, 1.55, -0.25]], { scale: 1.0, yaw0: BYAW + 0.25, face: BYAW + 0.25 });
        guy(boy, t, 'stage', null, null, { y: PT, walk: BW, pose: [[57.42, 'cower'], [58.3, 'open']], expr: t > 58.3 ? 'shock' : 'neutral', at: vader, mouth: t > 58.3 ? 0.1 : 0, react: [58.35, 'take'] });
        if (t < 58.35) blendReach(boy, 1, TUBE(), 1, { pole: [0.6, -1, -0.3] });
        villain(c, VX, VZ, { yaw: 0.2, pose: 'idle', lean: 0.06 * (1 - sstep(59.2, 59.6, t)), at: t > 59.25 ? 'cam' : boy, expr: t > 59.3 ? 'happy' : 'angry', visor: lerp(0.92, 0.12, sstep(59.25, 59.6, t)), sweat: sstep(59.5, 59.8, t) });
        pointAt(vader, 1, headW(boy).add(V(0, -0.1, 0)), sstep(57.45, 57.75, t) * (1 - sstep(59.1, 59.45, t))); c.focus = headW(vader);
        if (t > 58.35 && t < 59.6) { const hb = headW(boy), toC = V3c(camOf('end5', c).pos).sub(hb).normalize(); spr('oh', hb.addScaledVector(toC, 0.6).add(V(0, 0.75, 0)), 0.5 * popK(t, 58.35, 0.2) * (1 - sstep(59.35, 59.6, t)), { rot: -0.1, top: true }); } // in front of and above his head, on the camera side
        const bk = popK(t, 57.45, 0.28) * (1 - sstep(59.0, 59.25, t));
        if (bk > 0.01) { gNo.visible = true; gNo.position.copy(W3('stage', VX + 0.95, PT + 3.35, VZ - 0.05)); gNo.lookAt(V3c(camOf('end5', c).pos)); gNo.scale.setScalar(0.78 * bk); }
        qMark(c, 59.4); crew(c, { dir: false }); stageAmb(c, { rec: true, deckSmoke: 0, beams: [0, 1] }); } },
  };

  // ================================================================ sets: the light of each place
  const sets = {
    stage: { group: G.stage, env: RIG.interior({ night: true, practical: '#dce8ff', fog: ['#12141c', 14, 52], bg: '#0e1016', exposure: 1.12, hemi: ['#8a9ab8', '#22222c', 0.68], sun: ['#f4f6ff', 2.3, RIG.dir(-35, 52)], fill: ['#c8d8ff', 0.75, 'cam', -1], rim: ['#ffe2b8', 2.2, 'cam', 1], warm: -0.1, sat: 1.06, bloom: 0.55, bloomThreshold: 1.05, vig: 0.42, shadowSize: 16, grade: { contrast: 1.12, lift: [0.0, 0.006, 0.02], gain: [1.0, 1.0, 1.02], split: { shadow: '#26346a', high: '#ffd8a8', amt: 0.22 } } }) },
    stageE: { group: G.stage, env: RIG.interior({ night: true, practical: '#dce8ff', fog: ['#12141c', 16, 56], bg: '#0e1016', exposure: 1.12, hemi: ['#8a9ab8', '#22222c', 0.68], sun: ['#f4f6ff', 2.3, RIG.dir(-35, 52)], fill: ['#c8d8ff', 0.75, 'cam', -1], rim: ['#ffe2b8', 2.2, 'cam', 1], warm: -0.05, sat: 1.08, bloom: 0.55, bloomThreshold: 1.05, vig: 0.42, shadowSize: 18, grade: { contrast: 1.12, lift: [0.0, 0.006, 0.02], gain: [1.0, 1.0, 1.02], split: { shadow: '#26346a', high: '#ffd8a8', amt: 0.22 } } }) },
    dress: { group: G.dress, env: RIG.interior({ practical: '#ffd8a0', fog: ['#3a2a20', 9, 28], bg: '#2a1e16', exposure: 1.08, hemi: ['#ffeedd', '#5a4434', 0.66], sun: ['#ffe8c8', 2.25, RIG.dir(-40, 48)], fill: ['#ffd8a0', 0.45, 'cam', -1], rim: ['#fff0d8', 0.9, 'cam', 1], warm: 0.7, shadowSize: 7 }) },
    office: { group: G.office, env: RIG.interior({ practical: '#f0fff0', fog: ['#c8ccb8', 10, 32], bg: '#b8bca8', exposure: 1.06, hemi: ['#f4fff0', '#5a5a44', 0.72], sun: ['#fffef0', 2.2, RIG.dir(-20, 60)], fill: ['#f0fff0', 0.4, 'cam', -1], warm: 0.1, sat: 1.04, shadowSize: 8 }) },
    pub: { group: G.pub, env: RIG.interior({ practical: '#ffb860', fog: ['#2a1a12', 8, 28], bg: '#1e140e', exposure: 1.12, hemi: ['#ffdcb0', '#3a2414', 0.58], sun: ['#ffd8a8', 2.0, RIG.dir(30, 50)], fill: ['#ffc890', 0.5, 'cam', -1], rim: ['#ffe0b0', 1.0, 'cam', 1], warm: 0.85, bloom: 0.5, shadowSize: 7 }) },
    cine: { group: G.cine, env: RIG.screenGlow({ color: '#e8eeff', side: 1, fog: ['#0e0c16', 10, 46], exposure: 1.2, hemi: ['#5a5a7a', '#120c12', 0.36] }) },
    cineV: { group: G.cine, env: RIG.screenGlow({ color: '#f0f4ff', side: 0.4, fog: ['#0e0c16', 8, 36], exposure: 1.18, hemi: ['#6a6a8a', '#140e14', 0.42], sun: ['#eef2ff', 1.6, 'cam', 0.4, 'key'], rim: ['#ffc890', 1.0, 'cam', -1] }) },
    lobby: { group: G.lobby, env: RIG.interior({ practical: '#ffd0a0', fog: ['#2a1420', 9, 30], bg: '#1e1018', exposure: 1.2, hemi: ['#ffe0e8', '#6a3a4a', 0.86], sun: ['#ffe8d0', 2.0, RIG.dir(20, 58)], fill: ['#ffd0e0', 0.45, 'cam', -1], rim: ['#ffe8c8', 0.9, 'cam', 1], warm: 0.4, sat: 1.15, bloom: 0.6, shadowSize: 8 }) },
    booth: { group: G.booth, env: RIG.interior({ night: true, practical: '#ffd8a0', fog: ['#16141c', 7, 24], bg: '#121018', exposure: 1.14, hemi: ['#8a8aa0', '#141018', 0.52], sun: ['#ffe2c4', 1.8, RIG.dir(20, 55)], fill: ['#ffd8a0', 0.55, 'cam', -1], rim: ['#9ab8ff', 1.0, 'cam', 1], warm: 0.2, shadowSize: 7 }) },
  };

  // ================================================================ frame(t): everything a shot changes is reset here; after(): faces
  const frame = (t) => {
    nowT = t; nSpr = 0; for (const s of sprites) s.visible = false;
    for (const p of props) { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
    thumbReset(); CIN.beam.visible = true; CIN.beam.material.opacity = 0.09;
    for (const ch of ALL) { ch.wink = 0; ch.sweat = 0; ch.brow1 = 0; ch.scream = 0; ch.root.scale.setScalar(ch.root.userData.s0); ch.root.rotation.set(0, 0, 0); for (const a of ch.arms) { a.finger.visible = false; a.finger.scale.setScalar(1); } ch.head.visible = true; }
    zip(1); visor(0.92); V3.capeP.rotation.set(0, 0, 0); V3.vf.visible = true;
    pagesC.userData.face.material.map = PG.stamped; NOTE.set(0, 0); page.scale.setScalar(1);
    STG.fan.userData.blades.rotation.z = -t * 13; STG.bulbM.color.set('#4a1612');
    OFF.copier.userData.bar.position.x = -0.4; OFF.hM.rotation.z = -t * 0.2; OFF.chair1.rotation.y = 0.25 + PI;
    for (const r of BTH.tape.userData.reels) r.rotation.z = 0;
    for (const r of CIN.reels) r.rotation.x = -t * 4;
    CIN.scrM.color.setScalar(0.95);
    if (CIN.dirty) { CIN.crowd.jump(null); CIN.dirty = false; }
    DRS.screen.visible = true; PUB.darts[2].visible = true; BTH.recSign.visible = true;
    for (const l of STG.lamps) l.bm.visible = false;
    V3.back.intensity = 0;
  };
  const after = (t) => {
    for (const ch of ALL) if ((ch._wkDrawn ?? 0) !== (ch.wink || 0) || (ch._swDrawn ?? 0) !== (ch.sweat || 0) || (ch._b1Drawn ?? 0) !== (ch.brow1 || 0) || (ch._scDrawn ?? 0) !== (ch.scream || 0)) { ch._fk2 = null; ch._fk = null; }
  };

  const dbg = { vader, you, boy, dir, ford, jones, ayud, claq, camop, typist, off1, off2, runner, barman, lady, hub, tech, usher, page, pagesC, NOTE, gShout, gloveP, STG, DRS, OFF, PUB, CIN, BTH, LOB, W3, camOf };
  return { dbg, sets, shots, cards: CARDS, css: CSS, cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' }, frame, after };
}
