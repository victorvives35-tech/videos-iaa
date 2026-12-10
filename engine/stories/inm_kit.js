// Common kit for «¿Qué pasaría si fueras inmortal?» (9 chapters: engine/stories/inm1..inm9.js). Every chapter imports it
//   import * as IK from './inm_kit.js';
// so the protagonist, the family, the city, the cosmos and the cards are IDENTICAL in the 9 chapters (they are cut into
// one long video). No shared state between chapters: every builder takes what it needs and returns fresh objects.
//
// API (all set-local metres; t = timeline seconds; every animation is a pure function of t)
//   helpers ........ hash V sstep pulse clamp01 lerp smooth PI FONT SERIF MONO CJK box cylM ball rbox plane flat glowMat
//                    mkCanvas texOf tex dyn letter stroked shade
//   fx ............. IK.fxPool(scene, n) -> { spr(kind, pos, size, o), light(pos, col, I, dist), reset(), word(txt, o) }
//                    kinds: glow star spark gold smoke dust impact sweat excl q heart germ ring wave zzz note drop bubble
//                    poof check cross infinity; o = { op, col, rot, add, sy, depthTest, fog }. reset() in frame(t).
//   cast ........... IK.SKIN, IK.PAL; IK.makeYou(ctx, outfit 'hoy'|'futuro'|'gastada', o) ; IK.makePerson(ctx, role, o)
//                    roles: madre padre abuela luis pareja medico medica cientifico cientifica presentador funcionario
//                    conductor vecina vecino nino nina futuro0..futuro5 ; IK.makeFamily(ctx, o) -> { madre, padre, abuela, luis, pareja }
//                    IK.setAge(c, a 0..1) grey hair, wrinkles, paler skin, glasses (abuela), cane, stoop (cached, call it per shot)
//                    IK.aged(c, o) -> guy options with the stoop added ; IK.cane(c, P) after guy(): the cane in the right hand
//                    IK.glow(c, k, col) golden skin sheen (emissive on head/hands) ; IK.resetLook(c) (in frame)
//   cards .......... IK.CSS ; IK.card.chapter(era, sub) | title(top, big, pill) | count(n, unit, o) | fact(big, small, o) | tag(txt, o)
//                    IK.cue(ctx.tl, key, t) adds a card cue (cards not in the script) ; IK.wordT(tl, text, n, after) word start
//   time-lapse ..... IK.skyAt(u) {top, mid, hor, day} (u: 0 noon, .25 sunset, .5 night, .75 sunrise) ; IK.timelapse(sky, u)
//                    IK.clouds(root, o) -> group with .at(t, speed, tint) (toon clouds that race across the sky)
//   fade ........... IK.fade(obj, k) (1 normal, 0 gone) ; IK.grey(obj, k) (0 colour .. 1 dead grey) ; IK.dissolve(fx, obj, k, t)
//   cosmos ......... IK.spaceSky(root, o) ; IK.starfield(root, o) ; IK.planet(o) ; IK.sun(o) ; IK.galaxy(o) ; IK.blackHole(o)
//                    IK.nebula(root, o) ; IK.cosmicDust(root, o) ; IK.spaceEnv(o) (set env) ; IK.PLANET_TEX
//   places ......... IK.city(root, o) the street (bus, zebra crossing, balconies, kiosk, shop window, portal) ; IK.bus(o) ;
//                    IK.busAt(bus, x, t, o) ; IK.rooftop(root, o) ; IK.diningRoom(root, o) ; IK.wallClock(o)
// (details above each function)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Character } from '../character.js';
import * as K from '../kit.js';
import { mesh, toonMat, outline, canvasTex } from '../toon.js';
import { smooth, lerp } from '../timeline.js';
import { planeTree } from '../paris.js';

// ================================================================ helpers
export { smooth, lerp };
export const PI = Math.PI;
export const hash = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const sstep = (a, b, x) => smooth((x - a) / (b - a));
export const pulse = (t, a, b, e = 0.12) => sstep(a, a + e, t) * (1 - sstep(b - e, b, t));
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const FONT = '"DejaVu Sans", sans-serif', SERIF = '"DejaVu Serif", serif', MONO = '"DejaVu Sans Mono", monospace', CJK = '"WenQuanYi Zen Hei", "DejaVu Sans", sans-serif';
const mat = (col) => (typeof col === 'string' || typeof col === 'number' ? toonMat(col) : col);
export const box = (w, h, d, col, x = 0, y = 0, z = 0, th = 0.01, r = null) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 2, r ?? Math.min(0.04, w / 8, h / 8, d / 8)), mat(col)); m.position.set(x, y, z); return th ? outline(m, th) : m; };
export const cylM = (r0, r1, h, col, x = 0, y = 0, z = 0, th = 0.01, seg = 20) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat(col)); m.position.set(x, y, z); return th ? outline(m, th) : m; };
export const ball = (r, col, x = 0, y = 0, z = 0, th = 0.006, seg = 16) => { const m = mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat(col)); m.position.set(x, y, z); return th ? outline(m, th) : m; };
export const rbox = (w, h, d, r, col, x = 0, y = 0, z = 0, th = 0.01) => { const m = mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat(col)); m.position.set(x, y, z); return th ? outline(m, th) : m; };
export const glowMat = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false, ...o });
export const plane = (w, h, m, x = 0, y = 0, z = 0) => { const p = mesh(new THREE.PlaneGeometry(w, h), mat(m), { cast: false }); p.position.set(x, y, z); return p; };
export const flat = (w, d, col, x = 0, y = 0.01, z = 0) => { const m = plane(w, d, col); m.rotation.x = -PI / 2; m.position.set(x, y, z); return m; };
export const mkCanvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
export const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export const tex = (w, h, draw) => texOf(mkCanvas(w, h, draw));
export const shade = (hex, k) => '#' + new THREE.Color(hex).offsetHSL(0, 0, k).getHexString();
export function letter(c, s, x, y, size, col = '#111', font = FONT, w = 900) { c.fillStyle = col; c.font = `${w} ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
export function stroked(c, s, x, y, size, col, sw = 10, font = FONT) { c.font = `900 ${size}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = sw; c.strokeStyle = '#111'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
// a canvas texture redrawn only when its key changes: const d = IK.dyn(512, 256); d.draw(key, (c, W, H) => ...); mesh map: d.tex
export const dyn = (w, h) => { const cv = mkCanvas(w, h, () => {}); const tx = texOf(cv); const c = cv.getContext('2d'); let key = null; return { tex: tx, canvas: cv, draw(k, fn) { if (k === key) return; key = k; c.clearRect(0, 0, w, h); fn(c, w, h); tx.needsUpdate = true; } }; };
const lerpCol = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), clamp01(k)).getHexString();

// ================================================================ sprites (one pool per chapter)
const SPRITE_DRAW = {
  glow: (c, W) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.4, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W); },
  star: (c) => { c.fillStyle = '#ffe04a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 - PI / 2, r = i % 2 ? 22 : 54; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); },
  spark: (c) => { c.fillStyle = '#fff6c8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2, r = i % 2 ? 12 : 58; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); },
  gold: (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 30); g.addColorStop(0, 'rgba(255,250,210,1)'); g.addColorStop(1, 'rgba(255,200,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    c.fillStyle = '#fff2a8'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + PI / 8, r = i % 2 ? 9 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); },
  smoke: (c) => { c.fillStyle = 'rgba(236,236,236,0.8)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(34 + hash(i, 4) * 60, 34 + hash(i, 5) * 60, 18 + hash(i, 6) * 18, 0, 7); c.fill(); } },
  dust: (c) => { c.fillStyle = 'rgba(200,180,150,0.75)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(30 + hash(i, 14) * 68, 30 + hash(i, 15) * 68, 14 + hash(i, 16) * 16, 0, 7); c.fill(); } },
  poof: (c) => { c.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; c.beginPath(); c.arc(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34, 22, 0, 7); c.fill(); c.stroke(); } c.beginPath(); c.arc(64, 64, 36, 0, 7); c.fill(); },
  impact: (c) => { c.fillStyle = '#fff4a8'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2, r = i % 2 ? 26 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); },
  sweat: (c) => { c.fillStyle = '#8ad0ff'; c.beginPath(); c.moveTo(64, 14); c.quadraticCurveTo(104, 74, 64, 112); c.quadraticCurveTo(24, 74, 64, 14); c.fill(); c.stroke(); },
  drop: (c) => { c.fillStyle = '#d8222a'; c.beginPath(); c.moveTo(64, 10); c.quadraticCurveTo(108, 76, 64, 116); c.quadraticCurveTo(20, 76, 64, 10); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(52, 78, 8, 14, -0.3, 0, 7); c.fill(); },
  excl: (c) => { c.fillStyle = '#ffd43b'; c.font = '900 110px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('!', 64, 68); c.fillText('!', 64, 68); },
  q: (c) => { c.fillStyle = '#ffffff'; c.font = '900 110px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('?', 64, 68); c.fillText('?', 64, 68); },
  heart: (c) => { c.fillStyle = '#ff4a6a'; c.beginPath(); c.moveTo(64, 108); c.bezierCurveTo(10, 70, 14, 22, 44, 22); c.bezierCurveTo(56, 22, 64, 34, 64, 42); c.bezierCurveTo(64, 34, 72, 22, 84, 22); c.bezierCurveTo(114, 22, 118, 70, 64, 108); c.closePath(); c.fill(); c.stroke(); },
  germ: (c) => { c.fillStyle = '#7ad84a'; c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, r = i % 2 ? 30 : 44; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(64 + s * 11, 58, 9, 0, 7); c.fill(); c.stroke(); } c.fillStyle = '#111'; for (const s of [-1, 1]) { c.beginPath(); c.arc(64 + s * 11, 60, 4, 0, 7); c.fill(); }
    c.lineWidth = 5; c.beginPath(); c.moveTo(52, 80); c.lineTo(58, 76); c.lineTo(64, 80); c.lineTo(70, 76); c.lineTo(76, 80); c.stroke(); },
  ring: (c) => { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 10; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); },
  wave: (c) => { c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 9; for (const r of [20, 38, 56]) { c.beginPath(); c.arc(64, 64, r, -0.7, 0.7); c.stroke(); c.beginPath(); c.arc(64, 64, r, PI - 0.7, PI + 0.7); c.stroke(); } },
  zzz: (c) => { c.fillStyle = '#ffffff'; c.font = '900 70px "DejaVu Sans"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 7; c.strokeText('Z', 64, 66); c.fillText('Z', 64, 66); },
  note: (c) => { c.fillStyle = '#ffd43b'; c.beginPath(); c.ellipse(46, 92, 20, 15, -0.4, 0, 7); c.fill(); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(64, 90); c.lineTo(64, 22); c.quadraticCurveTo(84, 30, 96, 48); c.stroke(); },
  bubble: (c) => { c.strokeStyle = 'rgba(230,248,255,0.95)'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 44, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.ellipse(48, 46, 10, 6, -0.6, 0, 7); c.fill(); },
  check: (c) => { c.fillStyle = '#3ac85a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(38, 66); c.lineTo(56, 84); c.lineTo(92, 44); c.stroke(); },
  cross: (c) => { c.fillStyle = '#e83a3a'; c.beginPath(); c.arc(64, 64, 52, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.beginPath(); c.moveTo(42, 42); c.lineTo(86, 86); c.moveTo(86, 42); c.lineTo(42, 86); c.stroke(); },
  infinity: (c) => { c.lineCap = 'round'; c.strokeStyle = '#111'; c.lineWidth = 26; const path = () => { c.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * PI * 2, d = 1 + Math.sin(a) ** 2; c.lineTo(64 + 50 * Math.cos(a) / d, 64 + 50 * Math.sin(a) * Math.cos(a) / d); } c.closePath(); }; path(); c.stroke(); c.strokeStyle = '#ffd43b'; c.lineWidth = 13; path(); c.stroke(); },
};
const spriteTexCache = new Map();
export function spriteTex(kind) {
  if (spriteTexCache.has(kind)) return spriteTexCache.get(kind);
  const t = canvasTex(128, 128, (c, W, H) => { c.clearRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.lineCap = 'round'; (SPRITE_DRAW[kind] || SPRITE_DRAW.glow)(c, W, H); });
  spriteTexCache.set(kind, t); return t;
}
// a comic word in a burst (cached by text): fx.spr(fx.word('¡BAM!'), pos, 0.8)
const wordCache = new Map();
export function wordTex(s, o = {}) {
  const key = s + '|' + (o.bg || '') + '|' + (o.fg || '');
  if (wordCache.has(key)) return wordCache.get(key);
  const t = canvasTex(256, 256, (c, W) => { c.clearRect(0, 0, W, W); c.lineJoin = 'round'; c.lineWidth = 10; c.strokeStyle = '#111';
    c.fillStyle = o.bg || '#fff4a8'; c.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * PI * 2, r = i % 2 ? 86 : 124; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.8); } c.closePath(); c.fill(); c.stroke();
    const sz = Math.min(76, 330 / Math.max(3, s.length)); c.font = `900 ${sz}px "DejaVu Sans"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeText(s, 128, 132); c.fillStyle = o.fg || '#e8322a'; c.fillText(s, 128, 132); });
  wordCache.set(key, t); return t;
}
// fxPool(scene, n): sprites and point lights reused every frame. spr(kind | texture, pos, size, o) ; light(pos, col, I, dist)
// Call reset() at the start of frame(t) (story.frame) so nothing from the previous frame stays.
export function fxPool(scene, n = 320, nLights = 4) {
  const sprites = Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex('glow'), depthWrite: false })); s.visible = false; scene.add(s); return s; });
  const lights = Array.from({ length: nLights }, () => { const L = new THREE.PointLight('#ffb060', 0, 30, 1.4); scene.add(L); return L; });
  let ns = 0, nl = 0;
  const spr = (kind, pos, size = 0.2, o = {}) => { const s = sprites[ns++ % sprites.length], m = s.material; s.visible = size > 1e-4 && (o.op ?? 1) > 0.002;
    m.map = kind && kind.isTexture ? kind : spriteTex(kind); m.rotation = o.rot || 0; m.opacity = o.op ?? 1; m.transparent = true; m.depthTest = o.depthTest ?? true;
    m.color.set(o.col || '#ffffff'); m.blending = o.add ? THREE.AdditiveBlending : THREE.NormalBlending; m.fog = o.fog ?? true; m.toneMapped = o.toneMapped ?? !o.add;
    s.renderOrder = o.order ?? 0; s.position.copy(pos); s.scale.set(size * (o.sx ?? 1), size * (o.sy ?? 1), 1); return s; };
  const light = (pos, col, I, dist = 20, decay = 1.4) => { const L = lights[nl++ % lights.length]; L.position.copy(pos); L.color.set(col); L.intensity = I; L.distance = dist; L.decay = decay; return L; };
  const reset = () => { ns = 0; nl = 0; for (const s of sprites) s.visible = false; for (const L of lights) L.intensity = 0; };
  return { spr, light, reset, word: wordTex, sprites, lights };
}

// ================================================================ cast
// TÚ: about 25 for ever; dark-brown messy hair, the RED hoodie (identity in every chapter), jeans, white trainers.
export const SKIN = '#f3d9c0';
export const HAIR = '#3a2418';
const hoodie = (top, top2, o = {}) => ({ skin: o.skin || SKIN, top, top2, glove: o.glove || o.skin || SKIN, boot: o.boot || '#3a3a44', strings: o.strings ?? null, blush: o.blush ?? '#f0a08c',
  mop: o.mop, bob: o.bob, glasses: o.glasses, mustache: o.mustache, shortBeard: o.shortBeard, hatStyle: o.style || null, hat: o.hat, hatTrim: o.trim, hair: o.tufts });
const dress = (top, top2, o = {}) => ({ ...hoodie(top, top2, o), outfit: o.outfit || 'shirt', button: o.button || '#efe8dc', tie: o.tie, skirt: o.skirt, skirtLen: o.skirt ? (o.skirtLen ?? 0.4) : undefined, skirtFlare: o.flare, hem: o.hem, cuffs: o.cuffs, belt: o.belt });
export const PAL = {
  you_hoy: hoodie('#d8302a', '#a8201c', { mop: HAIR, boot: '#f6f6f2', strings: '#f4f0e8' }),
  you_futuro: hoodie('#c83a32', '#98241e', { mop: HAIR, boot: '#d8e4ec', strings: '#5af0ff' }),
  you_gastada: hoodie('#a8463a', '#7a2e26', { mop: HAIR, boot: SKIN, strings: null, blush: '#e8a088' }),
  madre: dress('#3a8a96', '#2a6a74', { bob: '#5a3a24', skirt: '#5a4a6e', skirtLen: 0.4, boot: '#7a3a2a', blush: '#f09a9a' }),
  padre: dress('#8a9a5a', '#6a7a40', { mop: '#3a2a1e', mustache: '#3a2a1e', boot: '#5a3a24', button: '#f4f0e4' }),
  abuela: dress('#8a5a8a', '#6a3e6a', { bob: '#d8d2c8', glasses: '#7a4a3a', skirt: '#4a3a4e', skirtLen: 0.46, flare: 0.4, boot: '#3a2a2a', blush: '#f0a0a0', skin: '#f2dccb' }),
  luis: dress('#e8a830', '#c8881e', { mop: '#2a1a10', glasses: '#161616', boot: '#3a5a8a', button: '#3a3a3a' }),
  pareja: dress('#4a8ac8', '#2e6aa8', { boot: '#2a2a3a', blush: '#f09a9a', button: '#f4f0e8' }),
  medico: dress('#f6f6f2', '#d8e4e8', { mop: '#6a5a4a', glasses: '#3a4a5a', boot: '#e8e8e8', skirt: '#f6f6f2', skirtLen: 0.42, flare: 0.34, button: '#b8c8d0', cuffs: '#f0f0ec' }),
  medica: dress('#f6f6f2', '#d8e4e8', { bob: '#2a1a12', boot: '#e8e8e8', skirt: '#f6f6f2', skirtLen: 0.42, flare: 0.34, button: '#b8c8d0', cuffs: '#f0f0ec', blush: '#f09a9a' }),
  cirujano: hoodie('#5aa89a', '#3a887a', { style: 'cap', hat: '#5aa89a', trim: '#3a887a', boot: '#e8e8e8', glasses: '#2a3a4a' }),
  cientifico: dress('#f6f6f2', '#dfe6ea', { mop: '#9a9a9a', mustache: '#9a9a9a', glasses: '#2a2a2a', boot: '#3a3a3a', skirt: '#f6f6f2', skirtLen: 0.44, flare: 0.34, cuffs: '#f0f0ec' }),
  cientifica: dress('#f6f6f2', '#dfe6ea', { bob: '#c8903a', glasses: '#8a2a2a', boot: '#3a3a3a', skirt: '#f6f6f2', skirtLen: 0.44, flare: 0.34, cuffs: '#f0f0ec', blush: '#f09a9a' }),
  presentador: dress('#2a3a5a', '#1a2438', { outfit: 'suit', tie: '#c8322a', mop: '#2a1e14', boot: '#1a1a1a' }),
  funcionario: dress('#7a7a70', '#5a5a52', { outfit: 'suit', tie: '#4a5a8a', mop: '#5a4a3a', glasses: '#3a3a3a', boot: '#2a2a2a' }),
  conductor: dress('#4a6a9a', '#2e4a7a', { mop: '#4a3a2a', mustache: '#4a3a2a', boot: '#2a2a2a', button: '#f0e8d0' }),
  vecina: dress('#e86a8a', '#c84a6a', { bob: '#8a5a2a', skirt: '#4a4a6a', skirtLen: 0.36, boot: '#5a2a3a', blush: '#f09a9a' }),
  vecino: hoodie('#3a6a4a', '#2a4a34', { mop: '#1a1410', shortBeard: '#1a1410', boot: '#3a3a44' }),
  nino: hoodie('#3ab0e0', '#2a88b8', { mop: '#6a4a2a', boot: '#e83a3a' }),
  nina: dress('#ffb03a', '#e8901e', { bob: '#3a2414', skirt: '#e85a8a', skirtLen: 0.3, boot: '#8a3aa8', blush: '#f09a9a' }),
  // people of the far future: odd colours, impossible hair (nothing from any saga)
  futuro0: hoodie('#7a3ad8', '#5a2ab0', { mop: '#3af0c8', boot: '#e8e8f0', strings: '#f0f0ff', skin: '#e0c8f0' }),
  futuro1: dress('#e8e83a', '#2a2a2a', { outfit: 'uniform', bob: '#ff5ab0', boot: '#2a2a2a', skin: '#c8e8d8' }),
  futuro2: hoodie('#f4f4f4', '#9a9aa8', { mop: '#ff8a1a', glasses: '#3af0ff', boot: '#ff3a8a', skin: '#d8b89a' }),
  futuro3: dress('#1ac8a8', '#0e8a74', { bob: '#e8e8ff', skirt: '#2a2a6a', skirtLen: 0.5, flare: 0.5, boot: '#e8e8ff', skin: '#b8d8f0' }),
  futuro4: hoodie('#ff6a3a', '#c8401e', { mop: '#4a3ae8', boot: '#2a2a2a', skin: '#f0d0a8' }),
  futuro5: dress('#a8b8c8', '#6a7a8a', { outfit: 'uniform', mop: '#f0f0f0', boot: '#5af0ff', skin: '#e8d0c8', glasses: '#ff3a6a' }),
};
const ROLE_SCALE = { madre: 0.98, padre: 1.05, abuela: 0.9, luis: 1.0, pareja: 0.98, nino: 0.72, nina: 0.7 };
const ROLE_AGE0 = { abuela: 0.82, padre: 0.35, madre: 0.32, cientifico: 0.55, funcionario: 0.3 };
const TROUSERS = { you_hoy: '#3c5c8e', you_futuro: '#8ab8c8', you_gastada: '#3a4e6e', padre: '#c8b48a', luis: '#3a3a48', pareja: '#2a2a3e', conductor: '#2a3448', vecino: '#4a4a5a', nino: '#3a5a8a',
  presentador: '#1a2438', funcionario: '#4a4a44', cirujano: '#5aa89a', futuro0: '#e8e8f0', futuro2: '#3a3a4a', futuro4: '#2a2a3a', futuro5: '#6a7a8a', medico: '#3a4a5a', cientifico: '#4a4a4a' };

// the Character plus the body parts the palettes cannot express: trousers on the stick legs, messy hair tufts, long hair,
// a bun, patches and frays on the hoodie, bare feet
function mkChar(ctx, p, seed, scale) { const c = new Character({ palette: p, seed, scale }); ctx.scene.add(c.root); ctx.actor(c.root); c.root.userData.s0 = scale; return c; }
export function addTrousers(c, col, o = {}) {
  const m = toonMat(col), parts = [];
  for (const L of c.legs) {
    const th = outline(mesh(new THREE.CylinderGeometry(0.068, 0.075, 0.33, 14), m), 0.008); th.position.y = -0.15; L.pivot.add(th); parts.push(th);
    const len = o.short ? 0.08 : 0.21;
    const sh = outline(mesh(new THREE.CylinderGeometry(o.short ? 0.066 : 0.062, 0.066, len, 14), m), 0.008); sh.position.y = -len / 2 - 0.01; L.knee.add(sh); parts.push(sh);
    if (o.frayed) for (let i = 0; i < 7; i++) { const f = mesh(new THREE.ConeGeometry(0.018, 0.05, 4), m); const a = i / 7 * PI * 2; f.position.set(Math.cos(a) * 0.06, -len - 0.03, Math.sin(a) * 0.06); f.rotation.x = PI; L.knee.add(f); }
  }
  const hip = outline(mesh(new THREE.CylinderGeometry(0.205, 0.215, 0.16, 20), m), 0.008); hip.scale.z = 0.82; hip.position.y = 0.0; c.hips.add(hip); parts.push(hip);
  c.trousers = parts; return parts;
}
export function addTufts(c, col, o = {}) {
  const m = toonMat(col), g = new THREE.Group(); c.head.add(g);
  const n = o.n ?? 9, seed = o.seed ?? 3;
  for (let i = 0; i < n; i++) {
    const az = -0.9 + 1.8 * (i / (n - 1)) + (hash(i, seed) - 0.5) * 0.3, el = 0.22 + 0.5 * hash(i, seed + 1);
    const dir = V(Math.sin(el) * Math.sin(az), Math.cos(el), Math.sin(el) * Math.cos(az) * 0.9 + 0.2).normalize();
    const h = (o.len ?? 0.2) * (0.7 + 0.6 * hash(i, seed + 2)), geo = new THREE.ConeGeometry(0.07, h, 5); geo.translate(0, h / 2, 0);
    const tf = outline(mesh(geo, m), 0.009); tf.position.copy(dir).multiplyScalar(0.4); tf.position.y += 0.02;
    tf.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().add(V((hash(i, seed + 3) - 0.5) * 0.9, 0.3, 0.5)).normalize()); g.add(tf);
  }
  // a fringe falling over the forehead (left side)
  for (let i = 0; i < 3; i++) { const geo = new THREE.ConeGeometry(0.06, 0.2, 5); geo.translate(0, -0.1, 0); const f = outline(mesh(geo, m), 0.008); f.position.set(-0.05 - i * 0.09, 0.34, 0.25); f.rotation.set(-0.5, 0, 0.35 + 0.15 * i); g.add(f); }
  c.tufts = g; c.hairMats = [...(c.hairMats || []), m]; return g;
}
export function addLongHair(c, col, o = {}) {
  const len = o.len ?? 0.62, R = 0.42, a0 = o.a0 ?? 0.62, geo = new THREE.CylinderGeometry(R * 0.92, R * (o.flare ?? 1.08), len, 28, 3, true, PI * a0, PI * (2 - 2 * a0));
  const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < -len / 2 + 0.01) { const a = Math.atan2(p.getX(i), p.getZ(i)); p.setY(i, y + 0.035 * Math.sin(a * 9)); } } geo.computeVertexNormals();
  const m = toonMat(col, { side: THREE.DoubleSide }), h = outline(mesh(geo, m), 0.012); h.position.set(0, (o.top ?? 0.06) - len / 2, -0.03); c.head.add(h);
  const cap = outline(mesh(new THREE.SphereGeometry(R * 1.04, 36, 18, 0, PI * 2, 0, 1.2), m), 0.014); cap.position.set(0, 0.03, -0.04); c.head.add(cap);
  c.hairMats = [...(c.hairMats || []), m]; return h;
}
function addBun(c, col) { const m = toonMat(col); const b = outline(mesh(new THREE.SphereGeometry(0.15, 18, 12), m), 0.012); b.position.set(0, 0.36, -0.3); c.head.add(b); c.hairMats = [...(c.hairMats || []), m]; return b; }
function addPatches(c, cols) { const P = [[0.14, 0.46, 0.21, 0.1, 0.09], [-0.16, 0.26, 0.21, 0.12, 0.08], [0.02, 0.6, 0.18, 0.09, 0.07]];
  P.forEach(([x, y, z, w, h], i) => { const pt = box(w, h, 0.02, cols[i % cols.length], x, y, z, 0.004); pt.rotation.set(-0.15, Math.atan2(x, 0.25), (hash(i, 7) - 0.5) * 0.5); c.torso.add(pt);
    for (let k = 0; k < 4; k++) { const st = mesh(new THREE.BoxGeometry(0.012, 0.004, 0.004), toonMat('#f4f0e4'), { cast: false }); st.position.set(x - w / 2 + 0.01 + k * w / 3.6, y + h / 2 + 0.004, z + 0.012); st.rotation.y = Math.atan2(x, 0.25); c.torso.add(st); } }); }
function addHoles(c) { const dk = toonMat('#3a1a16'); for (const [x, y, s] of [[0.1, 0.32, 0.05], [-0.12, 0.52, 0.035], [0.18, 0.2, 0.03]]) { const h = mesh(new THREE.CircleGeometry(s, 10), dk, { cast: false }); const z = 0.82 * Math.sqrt(Math.max(0, 0.0729 - x * x)) + 0.004; h.position.set(x, y, z); h.rotation.y = Math.atan2(x, z) * 0.9; c.torso.add(h); }
  // a frayed hem: jagged triangles round the bottom of the hoodie
  const m = toonMat(c.p.top); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, f = mesh(new THREE.ConeGeometry(0.035, 0.07, 3), m); f.rotation.x = PI; f.position.set(Math.sin(a) * 0.265, 0.08 - 0.02 * hash(i, 3), Math.cos(a) * 0.22); c.torso.add(f); } }
function addFuture(c) { // a glowing collar ring and a cyan stripe on the trousers under the patched hoodie
  const ring = mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 28), glowMat('#5af0ff')); ring.rotation.x = PI / 2; ring.position.set(0, 0.7, 0.01); c.torso.add(ring);
  for (const L of c.legs) { const s = mesh(new THREE.BoxGeometry(0.015, 0.3, 0.02), glowMat('#5af0ff'), { cast: false }); s.position.set(L.pivot.position.x > 0 ? 0.07 : -0.07, -0.15, 0); L.pivot.add(s); } }
function bareFeet(c) { for (const L of c.legs) { L.boot.scale.set(0.85, 0.7, 0.95); L.boot.traverse((o) => { if (o.isMesh && !o.userData.outline && o.material.color && o.material.color.getHexString() === 'efe6d2') o.visible = false; });
  for (let i = 0; i < 4; i++) { const toe = ball(0.022, SKIN, -0.05 + i * 0.033, -0.01, 0.13, 0.003); L.boot.add(toe); } } }

// wrinkles: a transparent patch over the face (forehead lines, crow's feet, folds), its opacity follows the age
const WRINKLE = (() => { let t = null; return () => t || (t = tex(640, 640, (c) => {
  // map the face canvas (640x488, theta 1.25..2.70) onto this patch (theta 0.85..2.75)
  const Y = (fy) => ((1.25 + fy / 488 * 1.45) - 0.85) / 1.9 * 640;
  c.strokeStyle = 'rgba(120,70,50,0.7)'; c.lineCap = 'round'; c.lineWidth = 7;
  for (let i = 0; i < 3; i++) { const y = Y(30 - i * 26); c.beginPath(); c.moveTo(210 + i * 8, y + 6); c.quadraticCurveTo(320, y - 10, 430 - i * 8, y + 6); c.stroke(); }
  for (const s of [-1, 1]) { const x = 320 + s * 172, y = Y(176); for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x, y + k * 16); c.lineTo(x + s * 28, y + k * 24); c.stroke(); }
    c.beginPath(); c.moveTo(320 + s * 70, Y(262)); c.quadraticCurveTo(320 + s * 100, Y(312), 320 + s * 78, Y(368)); c.stroke();
    c.beginPath(); c.moveTo(320 + s * 60, Y(252)); c.quadraticCurveTo(320 + s * 92, Y(246), 320 + s * 128, Y(258)); c.stroke(); }
})); })();
function addWrinkles(c) { const R = 0.42, PHI = 1.9; const m = toonMat('#ffffff', { map: WRINKLE(), transparent: true, depthWrite: false, opacity: 0 });
  const w = mesh(new THREE.SphereGeometry(R * 1.006, 40, 30, PI / 2 - PHI / 2, PHI, 0.85, 1.9), m, { cast: false }); w.renderOrder = 3; w.scale.copy(c.headMesh.scale); c.head.add(w); w.visible = false; c.wrinkles = w; return w; }
function caneProp() { const g = new THREE.Group(); g.add(cylM(0.018, 0.018, 0.86, '#6a4a2e', 0, -0.43, 0, 0.004, 8)); const h = mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 14, PI), toonMat('#6a4a2e')); h.position.set(0.06, 0, 0); g.add(outline(h, 0.004)); g.add(cylM(0.022, 0.022, 0.03, '#2a2a2a', 0, -0.86, 0, 0.003, 8)); return g; }

// makeYou(ctx, outfit, o): o = { seed, scale }. c.outfit = 'hoy' | 'futuro' | 'gastada'
export function makeYou(ctx, outfit = 'hoy', o = {}) {
  const key = 'you_' + outfit, c = mkChar(ctx, PAL[key] || PAL.you_hoy, o.seed ?? 3, o.scale ?? 1.04);
  c.outfit = outfit; c.role = 'you';
  addTrousers(c, TROUSERS[key] || TROUSERS.you_hoy, { short: outfit === 'gastada', frayed: outfit === 'gastada' });
  addTufts(c, HAIR, { n: 9, len: outfit === 'gastada' ? 0.26 : 0.2 }); if (c.mop) c.hairMats = [...(c.hairMats || []), c.mop.material];
  if (outfit === 'futuro') { addPatches(c, ['#e8b830', '#3a8ac8', '#5a5a64']); addFuture(c); }
  if (outfit === 'gastada') { addPatches(c, ['#6a5a4a', '#3a4a6a']); addHoles(c); bareFeet(c); }
  addWrinkles(c); c.age0 = 0; c.age = -1; setAge(c, 0);
  return c;
}
// makePerson(ctx, role, o): o = { seed, scale, age (0..1 on top of the role's own age), palette (override) }
export function makePerson(ctx, role, o = {}) {
  const p = o.palette || PAL[role] || PAL.vecino, c = mkChar(ctx, p, o.seed ?? (11 + Object.keys(PAL).indexOf(role) * 7), o.scale ?? ROLE_SCALE[role] ?? 1.0);
  c.role = role;
  if (TROUSERS[role] && !p.skirt) addTrousers(c, TROUSERS[role]);
  if (role === 'pareja') addLongHair(c, '#8a3a22', { len: 0.66 });
  if (role === 'abuela') addBun(c, '#d8d2c8');
  if (role === 'luis') addTufts(c, '#2a1a10', { n: 7, len: 0.15, seed: 9 });
  if (role === 'futuro0') addTufts(c, '#3af0c8', { n: 11, len: 0.42, seed: 5 });
  if (role === 'futuro2') addTufts(c, '#ff8a1a', { n: 5, len: 0.55, seed: 2 });
  if (role === 'futuro4') { const crest = outline(mesh(new THREE.BoxGeometry(0.06, 0.34, 0.62), toonMat('#4a3ae8')), 0.01); crest.position.set(0, 0.42, -0.02); c.head.add(crest); }
  if (c.mop) c.hairMats = [...(c.hairMats || []), c.mop.material];
  c.head.traverse((m) => { if (m.isMesh && !m.userData.outline && p.bob && m.material.color && m.material.color.getHexString() === new THREE.Color(p.bob).getHexString()) c.hairMats = [...(c.hairMats || []), m.material]; });
  c.hairCols = (c.hairMats || []).map((m) => '#' + m.color.getHexString());
  addWrinkles(c); c.age0 = ROLE_AGE0[role] ?? 0; c.age = -1; setAge(c, o.age ?? 0);
  return c;
}
export function makeFamily(ctx, o = {}) {
  const f = {}; for (const r of ['madre', 'padre', 'abuela', 'luis', 'pareja']) f[r] = makePerson(ctx, r, { age: o.age ?? 0 });
  return f;
}
// age 0..1 on top of the role's own age (abuela starts old): grey hair, wrinkles, paler skin, the cane over 0.7, the stoop
export function setAge(c, a) {
  if (c.age === a) return c; c.age = a;
  const A = clamp01((c.age0 || 0) + a * (1 - (c.age0 || 0)));
  c.ageA = A;
  if (!c.hairCols) c.hairCols = (c.hairMats || []).map((m) => '#' + m.color.getHexString());
  (c.hairMats || []).forEach((m, i) => m.color.set(lerpCol(c.hairCols[i], '#e6e4de', sstep(0.25, 0.85, A))));
  c.headMesh.material.color.set(lerpCol(c.p.skin, '#ecdcd2', 0.45 * sstep(0.5, 1, A)));
  if (c.wrinkles) { const k = sstep(0.4, 0.9, A); c.wrinkles.visible = k > 0.02; c.wrinkles.material.opacity = k; }
  if (A > 0.72 && !c.caneP) { c.caneP = caneProp(); c.root.parent.add(c.caneP); }
  if (c.caneP) c.caneP.visible = false;
  return c;
}
// guy() options with the stoop of age (lean forward, the head up to look ahead, a bit smaller)
export function aged(c, o = {}) {
  const A = c.ageA || 0, st = sstep(0.55, 1, A);
  const add = (v, d) => (Array.isArray(v) ? v.map(([t, x, oo]) => [t, x + d, oo]) : (v ?? 0) + d);
  return { ...o, lean: add(o.lean, 0.28 * st), headPitch: add(o.headPitch, -0.22 * st), size: (o.size || c.root.userData.s0 || 1) * (1 - 0.07 * st) };
}
// the cane in the right hand, its tip on the ground a little forward and out (call after guy)
export function cane(c, P, o = {}) {
  if (!c.caneP || (c.ageA || 0) < 0.72 || o.off) return;
  const f = P.fwd(c.root), r = P.rightOf(c.root), sc = c.root.scale.x, base = c.root.position.clone();
  const tip = base.clone().addScaledVector(f, 0.36 * sc).addScaledVector(r, 0.3 * sc); tip.y = o.groundY ?? c.root.position.y;
  const hand = tip.clone().add(V(0, 0.84 * sc, 0)).addScaledVector(f, -0.04);
  P.reach(c, -1, hand); const h = P.handOf(c, -1);
  c.caneP.visible = true; c.caneP.position.copy(h); c.caneP.rotation.set(0, c.root.rotation.y + PI / 2, 0); c.caneP.scale.setScalar(sc);
}
// golden skin sheen (the hook of chapter 1): emissive gold on the head and the hands, k 0..1
export function glow(c, k, col = '#ffb020') {
  const mats = c._glowMats || (c._glowMats = [c.headMesh.material, ...c.arms.map((a) => a.grip.parent.children.find((m) => m.isMesh && m.geometry.type === 'SphereGeometry' && m.scale.y > 1.05)?.material).filter(Boolean)]);
  for (const m of mats) { m.emissive = m.emissive || new THREE.Color(); m.emissive.set(col).multiplyScalar(clamp01(k) * 0.9); }
}
export function resetLook(c) { if (c._glowMats) for (const m of c._glowMats) if (m.emissive) m.emissive.set(0x000000); }

// ================================================================ cards (style shared by the 9 chapters; always at the top)
export const CSS = `
.sc-pos { position: absolute; }
.sc { font-family: 'Inter Display', Inter, sans-serif; color: #111; transform-origin: 50% 0; text-align: center; }
.wide .sc-pos { transform: scale(.74); transform-origin: 50% 0; } /* 16:9: same look for the 1080 px tall frame */
.sc .ik-pill { display: inline-block; background: #ffd43b; color: #111; border: 7px solid #111; border-radius: 24px; padding: 10px 30px 6px; font: 900 50px/1 'Inter Display'; box-shadow: 0 9px 0 rgba(0,0,0,.3); transform: rotate(-2deg); letter-spacing: 1px; }
.sc .ik-pill.red { background: #ff4a3a; color: #fff; }
.sc .ik-pill.blue { background: #3ab0ff; color: #fff; }
.sc .ik-pill.dark { background: #1a1a2e; color: #ffd43b; }
.sc .ik-big { display: block; margin-top: 12px; font: 900 168px/0.9 'Inter Display'; color: #fff; -webkit-text-stroke: 24px #111; paint-order: stroke fill; letter-spacing: -4px; text-shadow: 0 13px 0 rgba(0,0,0,.35); white-space: nowrap; }
.sc .ik-big.gold { color: #ffd43b; }
.sc .ik-big.m { font-size: 128px; -webkit-text-stroke-width: 20px; letter-spacing: -3px; }
.sc .ik-big.s { font-size: 104px; -webkit-text-stroke-width: 17px; letter-spacing: -2px; }
.sc .ik-big.xs { font-size: 84px; -webkit-text-stroke-width: 15px; letter-spacing: -1px; }
.sc .ik-sub { display: block; margin-top: 10px; font: 900 64px/1 'Inter Display'; color: #fff; -webkit-text-stroke: 13px #111; paint-order: stroke fill; text-shadow: 0 8px 0 rgba(0,0,0,.3); }
.sc .ik-top { display: block; font: 900 92px/0.95 'Inter Display'; color: #fff; -webkit-text-stroke: 17px #111; paint-order: stroke fill; letter-spacing: -2px; text-shadow: 0 10px 0 rgba(0,0,0,.35); }
.sc .ik-unit { display: inline-block; margin-top: 4px; background: #fff; color: #111; border: 7px solid #111; border-radius: 22px; padding: 8px 26px 5px; font: 900 56px/1 'Inter Display'; box-shadow: 0 8px 0 rgba(0,0,0,.3); transform: rotate(1.5deg); }
.sc .ik-tag { display: inline-block; background: #111; color: #ffd43b; border-radius: 20px; padding: 12px 28px 8px; font: 900 58px/1 'Inter Display'; box-shadow: 0 8px 0 rgba(0,0,0,.3); transform: rotate(-3deg); }
`;
// top: px of a 1920 px tall frame (kept as a share of the height, so 16:9 works too); o.x: centre of the card (0..1, 16:9 sides)
const POS = (top = 96, x = 0.5) => `left:${((x - 0.5) * 100).toFixed(2)}%; top:${(top / 19.2).toFixed(3)}%; width:100%`;
export const card = {
  // chapter / era: «DÍA 1» big + «CAPÍTULO 1» pill (o.pill colour 'red'|'blue'|'dark'; o.size 'm'|'s'|'xs'; o.top px)
  chapter: (era, sub, o = {}) => ({ html: `<span class="ik-pill ${o.pill || ''}">${sub}</span><b class="ik-big ${o.size || ''} ${o.gold ? 'gold' : ''}">${era}</b>`, style: POS(o.top, o.x), anim: o.anim || 'slam', rot: o.rot ?? -3, dur: o.dur, hold: o.hold, delay: o.delay }),
  // the title: a white top line, a big gold line, an optional pill above
  title: (top, big, pill = null, o = {}) => ({ html: `${pill ? `<span class="ik-pill red">${pill}</span>` : ''}<b class="ik-top" style="margin-top:14px">${top}</b><b class="ik-big gold ${o.size || 'm'}">${big}</b>`, style: POS(o.top, o.x), anim: o.anim || 'pop', dur: o.dur, hold: o.hold, delay: o.delay ?? 0.05 }),
  // a number that rolls (n: number; o.from, o.dur s, o.prefix, o.suffix, o.pill above, o.size)
  count: (n, unit, o = {}) => ({ html: `${o.pill ? `<span class="ik-pill ${o.pillCls || ''}">${o.pill}</span>` : ''}<b class="ik-big ${o.size || ''} ${o.gold ? 'gold' : ''}"><span data-count="${n}" data-from="${o.from ?? 0}" data-dur="${o.cdur ?? 1.1}" data-delay="${o.cdelay ?? 0}" data-prefix="${o.prefix || ''}" data-suffix="${o.suffix || ''}">${o.from ?? 0}</span></b>${unit ? `<span class="ik-unit">${unit}</span>` : ''}`, style: POS(o.top, o.x), anim: o.anim || 'pop', dur: o.dur, hold: o.hold, delay: o.delay }),
  // a big fact: big text + small line (o.gold, o.size, o.pill)
  fact: (big, small, o = {}) => ({ html: `${o.pill ? `<span class="ik-pill ${o.pillCls || ''}">${o.pill}</span>` : ''}<b class="ik-big ${o.size || 's'} ${o.gold ? 'gold' : ''}">${big}</b>${small ? `<span class="ik-sub">${small}</span>` : ''}`, style: POS(o.top, o.x), anim: o.anim || 'pop', rot: o.rot, dur: o.dur, hold: o.hold, delay: o.delay }),
  tag: (txt, o = {}) => ({ html: `<span class="ik-tag">${txt}</span>`, style: POS(o.top ?? 110, o.x), anim: o.anim || 'drop', rot: o.rot ?? -3, dur: o.dur, hold: o.hold, delay: o.delay }),
};
// a card that is not in the script: IK.cue(ctx.tl, 'n330', IK.wordT(ctx.tl, '330.000')) (call in build, before returning)
export function cue(tl, key, t) { if (t != null && isFinite(t)) tl.cues.push({ t, name: 'card', arg: key }); return t; }
const normW = (s) => String(s).toLowerCase().replace(/[¡!¿?.,;:…"«»()[\]{}*'’‘“”—–-]/g, '').trim();
const stripW = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
// start time of a word (or words) in the narration: n = occurrence after `after` seconds; end = true for its end
export function wordT(tl, text, n = 0, after = 0, end = false) {
  const q = normW(text).split(/\s+/).map(stripW), W = tl.words || []; let hit = 0;
  for (let i = 0; i + q.length <= W.length; i++) { if (W[i].start < after - 0.05) continue; let ok = true; for (let k = 0; k < q.length; k++) if (stripW(normW(W[i + k].text)) !== q[k]) { ok = false; break; }
    if (ok && hit++ === n) return end ? W[i + q.length - 1].end : W[i].start; }
  console.warn('inm_kit: word not found', text); return null;
}

// ================================================================ time-lapse
const SKY_KEYS = [ // u (0 noon .. 1 next noon), top, mid, horizon, daylight
  [0.00, '#2f6fc8', '#9cc6ec', '#eaf2f4', 1], [0.16, '#3d5fa8', '#e8a878', '#ffd49a', 0.85], [0.24, '#2e2e6a', '#c8647a', '#ff9a5a', 0.55],
  [0.31, '#0c1238', '#22306a', '#4a3a6a', 0.2], [0.5, '#04060f', '#0a1230', '#141e40', 0.08], [0.68, '#0a1030', '#2a3a6a', '#6a5a8a', 0.18],
  [0.75, '#3a5aa8', '#f0a888', '#ffc890', 0.55], [0.84, '#3a74c4', '#a8ccec', '#f0e8d8', 0.9], [1.0, '#2f6fc8', '#9cc6ec', '#eaf2f4', 1]];
export function skyAt(u) {
  u = ((u % 1) + 1) % 1; let i = 0; while (i < SKY_KEYS.length - 2 && u > SKY_KEYS[i + 1][0]) i++;
  const a = SKY_KEYS[i], b = SKY_KEYS[i + 1], k = smooth((u - a[0]) / (b[0] - a[0]));
  return { top: lerpCol(a[1], b[1], k), mid: lerpCol(a[2], b[2], k), hor: lerpCol(a[3], b[3], k), day: lerp(a[4], b[4], k) };
}
// set a K.sky to the time of day u (see skyAt); o.storm 0..1 darkens it towards a storm grey
export function timelapse(sky, u, o = {}) { const s = skyAt(u); const st = o.storm ?? 0;
  sky.setColors(lerpCol(s.top, '#2a2e3a', st), lerpCol(s.mid, '#4a4e5a', st), lerpCol(s.hor, '#6a6a72', st)); return s; }
// toon clouds in a ring around (0, y, 0): .at(t, speed, tint) turns the ring (speed rad/s; a time-lapse uses 0.2-0.6) and
// tints them (tint: a colour or null). o = { n, r, y, seed, size, color }
export function clouds(root, o = {}) {
  const g = new THREE.Group(), n = o.n ?? 16, R = o.r ?? 140, y = o.y ?? 60, m = new THREE.MeshBasicMaterial({ color: o.color || '#ffffff', fog: false });
  const sh = new THREE.MeshBasicMaterial({ color: shade(o.color || '#ffffff', -0.12), fog: false });
  for (let i = 0; i < n; i++) { const c = new THREE.Group(), k = 4 + Math.floor(hash(i, 1) * 4), s = (o.size ?? 9) * (0.7 + 0.6 * hash(i, 2));
    for (let j = 0; j < k; j++) { const b = mesh(new THREE.SphereGeometry(s * (0.55 + 0.45 * hash(i, j + 5)), 14, 10), j % 3 === 2 ? sh : m, { cast: false, receive: false }); b.position.set((j - k / 2) * s * 0.75, hash(i, j + 9) * s * 0.3, hash(i, j + 13) * s * 0.4); b.scale.y = 0.62; c.add(outline(b, 0.05)); }
    const a = i / n * PI * 2 + hash(i, 3) * 0.3; c.position.set(Math.cos(a) * R * (0.85 + 0.3 * hash(i, 4)), y + hash(i, 6) * 30, Math.sin(a) * R * (0.85 + 0.3 * hash(i, 4))); c.lookAt(0, c.position.y, 0); g.add(c); }
  root.add(g);
  g.at = (t, speed = 0.01, tint = null) => { g.rotation.y = t * speed; if (tint) { m.color.set(tint); sh.color.set(shade(tint, -0.12)); } else { m.color.set(o.color || '#ffffff'); sh.color.set(shade(o.color || '#ffffff', -0.12)); } };
  return g;
}

// ================================================================ fade / grey / dissolve
// fade(obj, k): 1 = as built, 0 = gone (materials are cloned once, outlines hide while fading)
export function fade(obj, k) {
  k = clamp01(k); obj.visible = k > 0.002;
  obj.traverse((o) => {
    if (o === obj && !o.isMesh) return;
    if (o.userData.outline) { o.visible = k > 0.985; return; }
    if (!(o.isMesh || o.isPoints || o.isSprite) || !o.material) return;
    if (!o.userData.fadeOrig) { o.userData.fadeOrig = o.material; const ms = Array.isArray(o.material) ? o.material : [o.material];
      const cl = ms.map((m) => { const c = m.clone(); c.userData.op0 = m.opacity ?? 1; return c; }); o.userData.fadeMat = Array.isArray(o.material) ? cl : cl[0]; }
    if (k >= 0.999) { o.material = o.userData.fadeOrig; return; }
    o.material = o.userData.fadeMat; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { m.transparent = true; m.opacity = m.userData.op0 * k; m.depthWrite = k > 0.6; }
  });
  return obj;
}
// grey(obj, k): drain the colour (dead plants, a cell that runs out): lerp every toon colour towards a dark grey
export function grey(obj, k, to = '#7a7670') {
  obj.traverse((o) => { if (!o.isMesh || o.userData.outline || !o.material || !o.material.color || o.material.isShaderMaterial) return;
    const m = o.material; if (m.userData.c0 == null) m.userData.c0 = '#' + m.color.getHexString();
    const c0 = new THREE.Color(m.userData.c0), g = (c0.r + c0.g + c0.b) / 3, t = new THREE.Color(to).multiplyScalar(0.6 + 0.8 * g);
    m.color.copy(c0).lerp(t, clamp01(k)); });
  return obj;
}
// dissolve(fx, obj, k, t): fade plus a rising cloud of golden motes from the object's bounding box (k 0 = whole, 1 = gone)
export function dissolve(fx, obj, k, t, o = {}) {
  fade(obj, 1 - k); if (k <= 0 || k >= 1) return;
  const b = new THREE.Box3().setFromObject(obj), s = b.getSize(V()), c = b.getCenter(V());
  for (let i = 0; i < (o.n ?? 24); i++) { const u = (k * 1.3 + hash(i, 3)) % 1, p = c.clone().add(V((hash(i, 1) - 0.5) * s.x, (hash(i, 2) - 0.5) * s.y + u * s.y * 0.8, (hash(i, 4) - 0.5) * s.z));
    fx.spr(o.kind || 'gold', p, (o.size ?? 0.12) * (1 - u), { add: true, op: Math.sin(PI * u), col: o.col || '#ffe08a', rot: t * 2 + i }); }
}

// ================================================================ cosmos
// Planets: toon spheres with a hand-painted equirect map, a dark night side (PLANET_GRAD), a coloured limb glow on the
// lit side and, for the living Earth, a cloud layer. planet({ kind, tex, r, face, spin, atmo, clouds, sunDir })
//   kind 'earth' (tex 'hoy' | 'hielo' | 'pangea' | 'seca' | 'horno' | 'muerta') | 'mars' | 'venus' | 'mercury' | 'moon'
//   face: the longitude that faces +z at t = 0 (Europe 10, America -90, Pacific 180); spin: rad/s (tick turns it)
//   returns a Group; userData: { body, clouds, atmo, setTex(tex), setSun(dirVec3), at(t) }. Scale with r (radius, m).
const LAND = {
  na: [[-168, 66], [-162, 70], [-140, 70], [-125, 70], [-95, 72], [-80, 72], [-62, 60], [-56, 52], [-66, 45], [-70, 42], [-76, 38], [-81, 31], [-80, 26], [-82, 25], [-84, 30], [-90, 29], [-97, 26], [-97, 22], [-92, 18], [-87, 21], [-88, 16], [-83, 10], [-79, 8], [-82, 8], [-86, 12], [-92, 14], [-105, 20], [-110, 24], [-114, 31], [-117, 33], [-121, 36], [-124, 40], [-124, 46], [-125, 50], [-133, 57], [-142, 60], [-152, 58], [-158, 56], [-165, 60]],
  gl: [[-55, 60], [-44, 60], [-40, 65], [-22, 70], [-18, 77], [-30, 83], [-50, 82], [-62, 78], [-58, 72], [-52, 66]],
  sa: [[-79, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-44, -2], [-35, -6], [-38, -13], [-40, -22], [-48, -26], [-53, -34], [-58, -38], [-62, -40], [-65, -46], [-68, -52], [-72, -54], [-75, -50], [-74, -42], [-72, -30], [-71, -18], [-76, -14], [-81, -6], [-80, 0], [-78, 4]],
  eu: [[-9, 37], [-9, 43], [-2, 44], [-5, 48], [-2, 49], [2, 51], [4, 52], [8, 54], [9, 57], [12, 56], [11, 59], [5, 59], [5, 62], [12, 65], [18, 70], [25, 71], [33, 70], [40, 66], [45, 68], [60, 68], [70, 73], [80, 73], [100, 77], [112, 74], [130, 71], [150, 71], [170, 69], [180, 66], [178, 62], [170, 60], [163, 56], [156, 51], [155, 58], [142, 59], [136, 54], [141, 48], [135, 43], [130, 42], [129, 37], [126, 35], [126, 38], [121, 40], [122, 37], [119, 35], [122, 30], [120, 26], [116, 22], [110, 21], [108, 17], [109, 12], [105, 9], [103, 10], [100, 13], [100, 8], [103, 2], [101, 3], [98, 8], [98, 15], [94, 17], [92, 22], [88, 22], [86, 20], [80, 15], [78, 8], [76, 10], [73, 17], [72, 21], [67, 25], [62, 25], [57, 26], [56, 24], [59, 22], [55, 17], [52, 16], [45, 13], [43, 15], [39, 21], [35, 28], [33, 30], [35, 33], [36, 36], [30, 36], [27, 37], [26, 40], [23, 38], [22, 37], [20, 40], [19, 42], [14, 45], [12, 44], [16, 40], [16, 38], [12, 42], [9, 44], [6, 43], [3, 42], [0, 39], [-2, 37]],
  af: [[-17, 21], [-16, 28], [-10, 30], [-6, 36], [10, 37], [11, 33], [20, 31], [25, 32], [32, 31], [34, 28], [39, 18], [43, 12], [51, 12], [47, 5], [40, -3], [40, -11], [35, -20], [35, -25], [32, -29], [27, -34], [20, -35], [18, -30], [12, -17], [13, -8], [9, -1], [9, 4], [4, 6], [-5, 5], [-12, 8], [-17, 13]],
  mg: [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
  au: [[114, -22], [114, -34], [118, -35], [124, -34], [129, -31], [135, -35], [138, -34], [141, -38], [146, -39], [150, -37], [153, -31], [153, -25], [146, -19], [142, -11], [141, -14], [136, -12], [132, -11], [129, -15], [126, -14], [122, -18]],
  nz: [[172, -34], [175, -37], [178, -38], [175, -41], [171, -46], [167, -46], [172, -41], [174, -38]],
  jp: [[130, 31], [132, 34], [135, 34], [140, 36], [142, 40], [141, 45], [145, 44], [142, 42], [140, 38], [137, 34], [131, 33]],
  uk: [[-5, 50], [1, 51], [2, 53], [-2, 56], [-2, 58], [-5, 58], [-6, 56], [-3, 54], [-5, 52]],
  ie: [[-10, 52], [-6, 52], [-6, 55], [-8, 55], [-10, 54]],
  is: [[-24, 64], [-14, 64], [-14, 66], [-22, 66]],
  su: [[95, 5], [98, 4], [106, -6], [104, -6]], bo: [[109, 1], [114, 5], [119, 6], [118, 0], [116, -4], [110, -3]], jv: [[105, -6], [115, -8], [114, -9], [105, -7]],
  ng: [[131, -1], [141, -3], [150, -10], [142, -9], [138, -8]], ph: [[120, 18], [122, 18], [126, 8], [124, 7], [120, 12]],
  cu: [[-85, 22], [-80, 23], [-74, 20], [-78, 20]], sk: [[-80, 72], [-62, 82], [-90, 82], [-110, 78], [-120, 74], [-95, 72]],
};
const SEAS = { black: [[28, 41], [34, 42], [41, 41], [40, 44], [37, 47], [31, 46], [28, 43]], caspian: [[47, 37], [54, 37], [53, 41], [52, 45], [49, 47], [47, 44], [49, 41]] };
const PANGEA = [[-40, 72], [0, 78], [40, 72], [70, 55], [80, 35], [60, 22], [42, 12], [50, -2], [70, -20], [60, -45], [30, -62], [-10, -66], [-45, -58], [-62, -38], [-60, -10], [-48, 8], [-58, 25], [-64, 45], [-58, 62]];
function equi(c, W, H) { const X = (lon) => (lon + 180) / 360 * W, Y = (lat) => (90 - lat) / 180 * H; return { X, Y, poly: (pts, scale = 1, cx = 0, cy = 0) => { c.beginPath(); pts.forEach(([lo, la], i) => { const x = X(cx + (lo - cx) * scale), y = Y(cy + (la - cy) * scale); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); } }; }
function blobs(c, n, seed, x0, y0, x1, y1, r0, r1, cols, alpha = 1) { c.globalAlpha = alpha; for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(x0 + (x1 - x0) * hash(i, seed), y0 + (y1 - y0) * hash(i, seed + 1), r0 + (r1 - r0) * hash(i, seed + 2), (r0 + (r1 - r0) * hash(i, seed + 3)) * 0.7, hash(i, seed + 4) * PI, 0, 7); c.fill(); } c.globalAlpha = 1; }
function craters(c, W, H, n, seed, col, rim, rmax = 22) { for (let i = 0; i < n; i++) { const x = hash(i, seed) * W, y = H * (0.08 + 0.84 * hash(i, seed + 1)), r = 3 + rmax * Math.pow(hash(i, seed + 2), 2.5);
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0, 7); c.fill(); c.strokeStyle = rim; c.lineWidth = Math.max(1.5, r * 0.25); c.beginPath(); c.ellipse(x - r * 0.1, y - r * 0.12, r, r * 0.8, 0, PI * 0.9, PI * 2.1); c.stroke(); } }
const landKeys = Object.keys(LAND);
function drawEarth(c, W, H, kind) {
  const E = equi(c, W, H), all = (fn) => landKeys.forEach((k) => { fn(LAND[k], k); });
  const ocean = { hoy: '#2a6ac0', hielo: '#24548e', pangea: '#2a64b4', seca: '#5a5236', horno: '#2a1410', muerta: '#2e2c2c' }[kind];
  c.fillStyle = ocean; c.fillRect(0, 0, W, H);
  if (kind === 'hoy' || kind === 'hielo') {
    const landC = kind === 'hoy' ? '#5aa84a' : '#8a9a6a';
    c.lineJoin = 'round'; c.strokeStyle = kind === 'hoy' ? '#4a9ae0' : '#3a76a8'; c.lineWidth = kind === 'hielo' ? 22 : 10; all((p) => { E.poly(p); c.stroke(); });
    if (kind === 'hielo') { c.strokeStyle = landC; c.lineWidth = 9; all((p) => { E.poly(p); c.stroke(); }); }
    c.fillStyle = landC; all((p) => { E.poly(p); c.fill(); });
    c.save(); c.beginPath(); all((p) => { const q = E; p.forEach(([lo, la], i) => (i ? c.lineTo(q.X(lo), q.Y(la)) : c.moveTo(q.X(lo), q.Y(la)))); c.closePath(); }); c.clip();
    if (kind === 'hoy') { blobs(c, 26, 3, E.X(-15), E.Y(32), E.X(35), E.Y(14), 18, 46, ['#e0c87a', '#d8b868'], 0.95); blobs(c, 10, 5, E.X(36), E.Y(30), E.X(58), E.Y(16), 14, 34, ['#e0c87a'], 0.95);
      blobs(c, 12, 7, E.X(120), E.Y(-20), E.X(140), E.Y(-30), 20, 40, ['#d8a860', '#e0c07a'], 0.9); blobs(c, 8, 9, E.X(90), E.Y(46), E.X(115), E.Y(38), 16, 30, ['#c8b478'], 0.8);
      blobs(c, 18, 11, E.X(-75), E.Y(5), E.X(-50), E.Y(-15), 16, 40, ['#2e8a3a', '#3a9a44'], 0.9); blobs(c, 12, 13, E.X(10), E.Y(5), E.X(30), E.Y(-8), 14, 32, ['#2e8a3a'], 0.9);
      blobs(c, 30, 15, 0, E.Y(72), W, E.Y(58), 18, 40, ['#8aa070', '#7a9468'], 0.85); blobs(c, 10, 17, E.X(-120), E.Y(50), E.X(-105), E.Y(35), 10, 24, ['#a8865a'], 0.8); blobs(c, 8, 19, E.X(70), E.Y(40), E.X(95), E.Y(28), 12, 26, ['#a8865a', '#f4f4f4'], 0.8); }
    else { c.fillStyle = '#eef4f8'; c.beginPath(); c.rect(E.X(-140), 0, E.X(-50) - E.X(-140), E.Y(48)); c.fill(); c.beginPath(); c.rect(E.X(-12), 0, E.X(60) - E.X(-12), E.Y(52)); c.fill();
      blobs(c, 40, 21, E.X(-140), E.Y(50), E.X(-50), E.Y(44), 10, 26, ['#eef4f8', '#d8e4ee'], 1); blobs(c, 30, 23, E.X(-12), E.Y(54), E.X(60), E.Y(48), 10, 22, ['#eef4f8', '#d8e4ee'], 1);
      blobs(c, 26, 25, E.X(-15), E.Y(32), E.X(35), E.Y(14), 18, 40, ['#d0c088'], 0.9); }
    c.restore();
    c.strokeStyle = 'rgba(16,40,30,0.55)'; c.lineWidth = 2; all((p) => { E.poly(p); c.stroke(); });
    c.fillStyle = kind === 'hoy' ? '#2a6ac0' : '#24548e'; for (const s of Object.values(SEAS)) { E.poly(s); c.fill(); }
    // ice: the poles (bigger in the ice age), Greenland
    c.fillStyle = '#f4f8fc'; c.fillRect(0, 0, W, E.Y(kind === 'hielo' ? 66 : 80)); c.fillRect(0, E.Y(kind === 'hielo' ? -58 : -66), W, H);
    blobs(c, 40, 31, 0, E.Y(kind === 'hielo' ? 66 : 80), W, E.Y(kind === 'hielo' ? 62 : 77), 8, 22, ['#f4f8fc', '#dce8f2'], 1); blobs(c, 40, 33, 0, E.Y(kind === 'hielo' ? -58 : -66), W, E.Y(kind === 'hielo' ? -54 : -63), 8, 22, ['#f4f8fc'], 1);
    E.poly(LAND.gl); c.fillStyle = '#eef4f8'; c.fill();
  } else if (kind === 'pangea') {
    c.lineJoin = 'round'; c.strokeStyle = '#4a9ae0'; c.lineWidth = 16; E.poly(PANGEA); c.stroke();
    c.fillStyle = '#6aa84a'; E.poly(PANGEA); c.fill();
    c.save(); E.poly(PANGEA); c.clip(); blobs(c, 40, 41, E.X(-30), E.Y(30), E.X(40), E.Y(-30), 20, 60, ['#d8c070', '#c8a860', '#e0c87a'], 0.95); blobs(c, 18, 43, E.X(-40), E.Y(60), E.X(30), E.Y(45), 14, 30, ['#3a8a3a'], 0.9); c.restore();
    c.fillStyle = '#2a64b4'; c.beginPath(); c.moveTo(E.X(80), E.Y(35)); c.lineTo(E.X(10), E.Y(10)); c.lineTo(E.X(14), E.Y(4)); c.lineTo(E.X(60), E.Y(22)); c.closePath(); c.fill(); // the Tethys
    c.strokeStyle = 'rgba(16,40,30,0.55)'; c.lineWidth = 2; E.poly(PANGEA); c.stroke();
    c.fillStyle = '#f4f8fc'; c.fillRect(0, 0, W, E.Y(84)); c.fillRect(0, E.Y(-80), W, H);
  } else if (kind === 'seca') {
    c.fillStyle = '#b8884a'; c.fillRect(0, 0, W, H);
    blobs(c, 60, 51, 0, 0, W, H, 20, 70, ['#a8763a', '#c8985a', '#9a6a34', '#d0a868'], 0.9);
    const basin = (lo, la, rx, ry) => { c.fillStyle = '#e8e0cc'; c.beginPath(); c.ellipse(E.X(lo), E.Y(la), rx * 1.25, ry * 1.25, 0, 0, 7); c.fill(); c.fillStyle = '#3a5a6e'; c.beginPath(); c.ellipse(E.X(lo), E.Y(la), rx, ry, 0, 0, 7); c.fill(); };
    basin(-150, 10, 70, 40); basin(-130, -30, 50, 26); basin(170, 25, 44, 24); basin(-35, 15, 20, 30); basin(75, -25, 40, 22);
    c.strokeStyle = 'rgba(60,30,10,0.35)'; c.lineWidth = 3; landKeys.forEach((k) => { E.poly(LAND[k]); c.stroke(); });
    c.fillStyle = '#e8dcc8'; c.fillRect(0, 0, W, E.Y(86)); c.fillRect(0, E.Y(-86), W, H);
  } else if (kind === 'horno') {
    c.fillStyle = '#3a1e14'; c.fillRect(0, 0, W, H); blobs(c, 70, 61, 0, 0, W, H, 14, 60, ['#4a2618', '#2a140e', '#5a2e1a'], 0.9);
    c.strokeStyle = '#ff7a1a'; c.lineCap = 'round'; for (let i = 0; i < 90; i++) { let x = hash(i, 63) * W, y = H * (0.1 + 0.8 * hash(i, 64)); c.lineWidth = 2 + 4 * hash(i, 65); c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (hash(i * 7 + k, 66) - 0.5) * 60; y += (hash(i * 7 + k, 67) - 0.5) * 40; c.lineTo(x, y); } c.stroke(); }
    c.globalAlpha = 0.35; c.strokeStyle = '#ffd04a'; c.lineWidth = 9; for (let i = 0; i < 30; i++) { const x = hash(i, 63) * W, y = H * (0.1 + 0.8 * hash(i, 64)); c.beginPath(); c.arc(x, y, 6, 0, 7); c.stroke(); } c.globalAlpha = 1;
  } else { // muerta
    c.fillStyle = '#3a3634'; c.fillRect(0, 0, W, H); blobs(c, 50, 71, 0, 0, W, H, 20, 70, ['#2a2726', '#4a4542', '#34302e'], 0.9);
    c.strokeStyle = 'rgba(20,18,18,0.5)'; c.lineWidth = 3; landKeys.forEach((k) => { E.poly(LAND[k]); c.stroke(); });
    craters(c, W, H, 140, 73, '#2a2626', '#5a5450', 26);
  }
}
const PLANET_DRAW = {
  mars: (c, W, H) => { c.fillStyle = '#c8643a'; c.fillRect(0, 0, W, H); blobs(c, 40, 81, 0, H * 0.2, W, H * 0.8, 20, 70, ['#a84a2a', '#8a3a22', '#d87a4a'], 0.85);
    c.strokeStyle = '#6a2a18'; c.lineWidth = 7; c.beginPath(); c.moveTo(W * 0.3, H * 0.52); c.bezierCurveTo(W * 0.38, H * 0.5, W * 0.44, H * 0.56, W * 0.52, H * 0.53); c.stroke();
    craters(c, W, H, 60, 83, '#a8502e', '#e09060', 16); c.fillStyle = '#f4f0ec'; c.fillRect(0, 0, W, H * 0.06); c.fillRect(0, H * 0.95, W, H); blobs(c, 20, 85, 0, H * 0.05, W, H * 0.08, 8, 20, ['#f4f0ec'], 1); },
  venus: (c, W, H) => { c.fillStyle = '#e8cc88'; c.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const y = H * (i / 26); c.strokeStyle = ['#d8b06a', '#f4e0a8', '#c8a060'][i % 3]; c.lineWidth = 10 + 14 * hash(i, 91); c.beginPath();
      for (let x = 0; x <= W; x += 16) c.lineTo(x, y + Math.sin(x / W * PI * 4 + i) * 14 + Math.sin(x / W * PI * 10 + i * 2) * 5); c.stroke(); } },
  mercury: (c, W, H) => { c.fillStyle = '#9a948c'; c.fillRect(0, 0, W, H); blobs(c, 40, 95, 0, 0, W, H, 20, 60, ['#8a847c', '#aaa49c'], 0.8); craters(c, W, H, 160, 97, '#7a746c', '#c0bab2', 24); },
  moon: (c, W, H) => { c.fillStyle = '#bcbab4'; c.fillRect(0, 0, W, H); blobs(c, 14, 101, W * 0.35, H * 0.3, W * 0.65, H * 0.6, 30, 80, ['#7e7c78', '#8a8884'], 0.95); craters(c, W, H, 130, 103, '#a2a09a', '#dcdad4', 22); },
};
const planetTexCache = new Map();
export function PLANET_TEX(kind, texKind = 'hoy') {
  const key = kind + ':' + texKind; if (planetTexCache.has(key)) return planetTexCache.get(key);
  const t = canvasTex(1024, 512, (c, W, H) => (kind === 'earth' ? drawEarth(c, W, H, texKind) : (PLANET_DRAW[kind] || PLANET_DRAW.moon)(c, W, H)));
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; planetTexCache.set(key, t); return t;
}
const CLOUD_TEX = (() => { let t = null; return () => t || (t = canvasTex(1024, 512, (c, W, H) => { c.clearRect(0, 0, W, H);
  for (let i = 0; i < 38; i++) { const y = H * (0.14 + 0.72 * hash(i, 111)), x = hash(i, 112) * W, w = 30 + 90 * hash(i, 113); c.fillStyle = 'rgba(255,255,255,0.9)';
    for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + (k - 2.5) * w * 0.25, y + Math.sin(k * 1.7 + i) * 5, w * 0.2, 5 + 7 * hash(i * 6 + k, 114), 0, 0, 7); c.fill(); } }
  for (let i = 0; i < 6; i++) { const x = hash(i, 115) * W, y = H * (0.25 + 0.5 * hash(i, 116)); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 10; c.beginPath(); for (let a = 0; a < 9; a += 0.2) c.lineTo(x + Math.cos(a) * a * 6, y + Math.sin(a) * a * 4); c.stroke(); }
})); })();
// toon gradient with a dark night side: 5 bands (night, deep dusk, terminator, day, highlight)
let _pgrad = null;
export function PLANET_GRAD() { if (_pgrad) return _pgrad; const d = new Uint8Array([10, 26, 120, 215, 255]); _pgrad = new THREE.DataTexture(d, 5, 1, THREE.RedFormat); _pgrad.minFilter = _pgrad.magFilter = THREE.NearestFilter; _pgrad.needsUpdate = true; return _pgrad; }
const ATMO = { hoy: '#6ab8ff', hielo: '#a8d8ff', pangea: '#6ab8ff', seca: '#e8b878', horno: '#ff8a3a', muerta: null, mars: '#e8a078', venus: '#ffe0a0', mercury: null, moon: null };
export function planet(o = {}) {
  const kind = o.kind || 'earth', texKind = o.tex || 'hoy', r = o.r ?? 1, g = new THREE.Group();
  const bodyM = new THREE.MeshToonMaterial({ color: o.tint || '#cfcfcf', map: PLANET_TEX(kind, texKind), gradientMap: PLANET_GRAD() });
  const body = mesh(new THREE.SphereGeometry(r, 72, 48), bodyM, { cast: false }); g.add(outline(body, o.outline ?? r * 0.01));
  body.rotation.y = -((o.face ?? 10) + 90) * PI / 180; const rot0 = body.rotation.y;
  let cl = null;
  if ((o.clouds ?? (kind === 'earth' && (texKind === 'hoy' || texKind === 'hielo' || texKind === 'pangea'))) !== false) {
    cl = mesh(new THREE.SphereGeometry(r * 1.012, 64, 40), new THREE.MeshToonMaterial({ color: '#e4e4e4', map: CLOUD_TEX(), transparent: true, opacity: 0.92, depthWrite: false, gradientMap: PLANET_GRAD() }), { cast: false }); g.add(cl); }
  const sunU = { value: V(...(o.sunDir || [1, 0.3, 0.6])).normalize() };
  const atmoCol = o.atmo === false ? null : (o.atmo || ATMO[kind === 'earth' ? texKind : kind]);
  let atmo = null;
  if (atmoCol) { atmo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.045, 64, 40), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uCol: { value: new THREE.Color(atmoCol) }, uSun: sunU, uI: { value: o.atmoI ?? 1.0 } },
    vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uCol; uniform vec3 uSun; uniform float uI; varying vec3 vN; varying vec3 vW;
      void main(){ vec3 v = normalize(cameraPosition - vW); float f = 1.0 - abs(dot(v, normalize(vN))); f = pow(f, 2.2); float lit = 0.18 + 0.82 * smoothstep(-0.35, 0.5, dot(normalize(vN), uSun));
        gl_FragColor = vec4(uCol * f * lit * uI, 1.0); }` })); atmo.castShadow = false; g.add(atmo); }
  const spin = o.spin ?? 0.03;
  g.userData = { body, clouds: cl, atmo, kind, tex: texKind,
    setTex(tk) { if (tk === g.userData.tex) return; g.userData.tex = tk; bodyM.map = PLANET_TEX(kind, tk); bodyM.needsUpdate = true; if (cl) cl.visible = tk === 'hoy' || tk === 'hielo' || tk === 'pangea';
      if (atmo) { const ac = ATMO[kind === 'earth' ? tk : kind]; atmo.visible = !!ac; if (ac) atmo.material.uniforms.uCol.value.set(ac); } },
    setSun(d) { sunU.value.copy(d).normalize(); },
    at(t) { body.rotation.y = rot0 + t * spin; if (cl) cl.rotation.y = rot0 + t * spin * 1.35; } };
  g.userData.tick = g.userData.at;
  return g;
}

// The Sun: a glowing granulated core, two additive coronas and slow rays. sun({ kind, r }) kind 'normal' | 'brillante' |
// 'gigante' (red giant, boiling) | 'enana' (white dwarf, a blue-white point with spikes). userData: { setKind(k), at(t), core }
const SUNK = {
  normal: { cells: ['#ffc830', '#ffb420', '#ffe27a'], base: '#ffd04a', glow: '#ffa020', glow2: '#ff6a10', rays: '#ffe08a', power: 1.0, halo: 2.6, halo2: 4.6, spots: 6, rim: 0xd8701a },
  brillante: { cells: ['#fffbe8', '#fff4d0', '#ffffff'], base: '#fffaf0', glow: '#fff2c8', glow2: '#ffc860', rays: '#ffffff', power: 1.18, halo: 2.8, halo2: 4.8, spots: 0, rim: 0xffc860 },
  gigante: { cells: ['#e8401a', '#ff8a3a', '#c8301a', '#ff6a2a'], base: '#f0502a', glow: '#ff4a1a', glow2: '#a81a0a', rays: '#ff8a4a', power: 1.1, halo: 2.0, halo2: 3.6, spots: 12, rim: 0x8a1a0a, boil: true },
  enana: { cells: ['#e8f0ff', '#ffffff', '#d8e8ff'], base: '#f4f8ff', glow: '#9ac8ff', glow2: '#5a8aff', rays: '#e8f4ff', power: 1.6, halo: 5.5, halo2: 12, spots: 0, rim: 0x9ac8ff, spike: true },
};
const sunTexCache = new Map();
function sunTex(kind) { if (sunTexCache.has(kind)) return sunTexCache.get(kind); const k = SUNK[kind];
  const t = canvasTex(512, 256, (c, W, H) => { c.fillStyle = k.base; c.fillRect(0, 0, W, H); const big = k.boil ? 3 : 1;
    for (let i = 0; i < 900 / big; i++) { c.fillStyle = k.cells[i % k.cells.length]; c.globalAlpha = 0.55; c.beginPath(); c.ellipse(hash(i, 121) * W, hash(i, 122) * H, (4 + 6 * hash(i, 123)) * big, (3 + 5 * hash(i, 124)) * big, hash(i, 125) * PI, 0, 7); c.fill(); }
    c.globalAlpha = 1; for (let i = 0; i < k.spots; i++) { const x = hash(i, 126) * W, y = H * (0.3 + 0.4 * hash(i, 127)), r = 4 + 7 * hash(i, 128); c.fillStyle = k.boil ? '#7a1a0a' : '#c86a1a'; c.beginPath(); c.arc(x, y, r * 1.6, 0, 7); c.fill(); c.fillStyle = k.boil ? '#4a0a04' : '#5a2a0a'; c.beginPath(); c.arc(x, y, r * 0.8, 0, 7); c.fill(); } });
  t.wrapS = THREE.RepeatWrapping; sunTexCache.set(kind, t); return t; }
const radialTex = (() => { const m = new Map(); return (inner = 0.0, soft = 1) => { const key = inner + ':' + soft; if (m.has(key)) return m.get(key);
  const t = canvasTex(256, 256, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(Math.max(0.01, inner), 'rgba(255,255,255,0.9)'); g.addColorStop(Math.min(0.99, inner + 0.35 * soft), 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W); });
  m.set(key, t); return t; }; })();
const RAYS_TEX = (() => { let t = null; return () => t || (t = canvasTex(512, 512, (c, W) => { c.translate(W / 2, W / 2); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2, L = W * (0.3 + 0.18 * hash(i, 131)), w = 0.05 + 0.04 * hash(i, 132);
  const g = c.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); c.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); c.closePath(); c.fill(); } })); })();
const SPIKE_TEX = (() => { let t = null; return () => t || (t = canvasTex(512, 512, (c, W) => { c.translate(W / 2, W / 2); for (const a of [0, PI / 2, PI / 4, -PI / 4]) { const L = a % (PI / 2) ? W * 0.28 : W * 0.5, w = a % (PI / 2) ? 3 : 6; for (const s of [-1, 1]) {
  const g = c.createLinearGradient(0, 0, s * Math.cos(a) * L, s * Math.sin(a) * L); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = g; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * Math.cos(a) * L, s * Math.sin(a) * L); c.stroke(); } } })); })();
export function sun(o = {}) {
  const g = new THREE.Group(), r = o.r ?? 1;
  const coreM = new THREE.MeshBasicMaterial({ color: '#ffffff', map: sunTex(o.kind || 'normal'), fog: false });
  const core = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), coreM); g.add(core);
  const rimM = new THREE.MeshBasicMaterial({ color: 0xd8701a, side: THREE.BackSide, fog: false }); const rim = new THREE.Mesh(new THREE.SphereGeometry(r * 1.025, 48, 32), rimM); g.add(rim);
  const sp = (map, order) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); s.renderOrder = order; g.add(s); return s; };
  const halo = sp(radialTex(0.12, 1), 1), halo2 = sp(radialTex(0.0, 1.4), 0), rays = sp(RAYS_TEX(), 1), spike = sp(SPIKE_TEX(), 2);
  let kind = null;
  const setKind = (k) => { if (k === kind) return; kind = k; const K0 = SUNK[k] || SUNK.normal; coreM.map = sunTex(k); coreM.color.set('#ffffff').multiplyScalar(K0.power); coreM.needsUpdate = true; rimM.color.set(K0.rim);
    halo.material.color.set(K0.glow); halo2.material.color.set(K0.glow2); rays.material.color.set(K0.rays); spike.visible = !!K0.spike; spike.material.color.set(K0.glow); };
  setKind(o.kind || 'normal');
  const at = (t) => { const K0 = SUNK[kind]; core.rotation.y = t * (K0.boil ? 0.12 : 0.04); const p = 1 + 0.03 * Math.sin(t * 2.1) + (K0.boil ? 0.025 * Math.sin(t * 5.3) : 0);
    halo.scale.setScalar(r * K0.halo * p); halo2.scale.setScalar(r * K0.halo2 * (1 + 0.02 * Math.sin(t * 1.3))); rays.scale.setScalar(r * K0.halo * 1.5); rays.material.rotation = t * 0.05; rays.material.opacity = K0.boil ? 0.3 : 0.38;
    spike.scale.setScalar(r * K0.halo2 * 0.9); spike.material.opacity = 0.9; halo.material.opacity = 0.7 * (o.op ?? 1); halo2.material.opacity = 0.4 * (o.op ?? 1); };
  at(0);
  g.userData = { core, halo, halo2, rays, spike, setKind, at, get kind() { return kind; } };
  g.userData.tick = at;
  return g;
}

// points with a size in world units (attenuated) or in pixels; soft round dots. o = { pos, col, size, add, px, op }
function softPoints(pos, col, size, o = {}) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('aSize', new THREE.Float32BufferAttribute(size, 1));
  if (o.extra) for (const [k, v, n] of o.extra) geo.setAttribute(k, new THREE.Float32BufferAttribute(v, n));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: o.add === false ? THREE.NormalBlending : THREE.AdditiveBlending, fog: false,
    uniforms: { uScale: { value: 800 }, uOp: { value: o.op ?? 1 }, uT: { value: 0 }, uOff: { value: 0 }, uPx: { value: 1 }, uTw: { value: o.twinkle ?? 0 } },
    vertexShader: `attribute vec3 aCol; attribute float aSize; ${o.rank ? 'attribute float aRank;' : ''} uniform float uScale, uT, uOff, uPx, uTw; varying vec3 vC; varying float vA;
      void main(){ vC = aCol; vec4 mv = modelViewMatrix * vec4(position, 1.0); float tw = 1.0 + uTw * 0.45 * sin(uT * (1.3 + fract(aSize * 91.7) * 3.0) + aSize * 517.0);
        vA = ${o.rank ? 'step(uOff, aRank)' : '1.0'}; gl_PointSize = ${o.px ? 'aSize * uPx * tw' : 'aSize * length(modelMatrix[0].xyz) * uScale / max(0.01, -mv.z) * tw'} * vA; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uOp; varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float a = 1.0 - smoothstep(0.0, 1.0, r); a = a * a * (0.6 + 0.4 * (1.0 - smoothstep(0.0, 0.3, r)));
      ${o.add === false ? 'gl_FragColor = vec4(vC, a * uOp * vA);' : 'gl_FragColor = vec4(vC * a * uOp * vA, 1.0);'} }` });
  const p = new THREE.Points(geo, m); p.frustumCulled = false;
  p.onBeforeRender = (renderer, scene, camera) => { const H = renderer.getDrawingBufferSize(new THREE.Vector2()).y; m.uniforms.uScale.value = H * 0.5 / Math.tan(camera.fov * PI / 360); m.uniforms.uPx.value = Math.max(H, renderer.getDrawingBufferSize(new THREE.Vector2()).x) / 1920; }; // px sizes kept in 16:9 too
  return p;
}
// starfield(root, o): a sphere of stars round the camera with a gentle twinkle. o = { n, r, size (px at 1080x1920), seed,
// follow (default true), op }. userData: { setOff(k) (0..1: the fraction of stars switched off, ch.8), setOp(k), at(t) }
export function starfield(root, o = {}) {
  const n = o.n ?? 2600, R = o.r ?? 1100, pos = [], col = [], size = [], rank = [], seed = o.seed ?? 7;
  const C = ['#ffffff', '#dfe8ff', '#bcd0ff', '#fff2d8', '#ffd8b0', '#ffb8a0'].map((h) => new THREE.Color(h));
  for (let i = 0; i < n; i++) { const u = hash(i, seed) * 2 - 1, a = hash(i, seed + 1) * PI * 2, s = Math.sqrt(1 - u * u); pos.push(Math.cos(a) * s * R, u * R, Math.sin(a) * s * R);
    const c = C[Math.floor(hash(i, seed + 2) * C.length)], b = 0.55 + 0.45 * hash(i, seed + 3); col.push(c.r * b, c.g * b, c.b * b);
    size.push((o.size ?? 2.2) * (0.7 + 1.6 * Math.pow(hash(i, seed + 4), 6)) + 0.001 * hash(i, 9)); rank.push(hash(i, seed + 5)); }
  const p = softPoints(pos, col, size, { px: true, twinkle: 1, rank: true, extra: [['aRank', rank, 1]], op: o.op ?? 1 }); p.renderOrder = -9;
  if (o.follow !== false) { const ob = p.onBeforeRender; p.onBeforeRender = (r, s, cam) => { ob(r, s, cam); p.position.copy(cam.position); p.updateMatrixWorld(); }; }
  root.add(p);
  p.userData = { setOff: (k) => { p.material.uniforms.uOff.value = k; }, setOp: (k) => { p.material.uniforms.uOp.value = k; }, at: (t) => { p.material.uniforms.uT.value = t; } };
  p.userData.tick = p.userData.at; return p;
}
// the space background: a deep gradient sphere with soft nebulae and a faint milky way band, plus a starfield.
// o = { top, bottom, nebula: [colours] | false, band (true), stars (n), seed }. Returns a Group (follows the camera);
// userData: { stars, setOp(k) (fades the whole sky: for the end of the universe), at(t) }
export function spaceSky(root, o = {}) {
  const g = new THREE.Group(), seed = o.seed ?? 5;
  const t = canvasTex(2048, 1024, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, o.top || '#05071a'); gr.addColorStop(0.5, o.mid || '#0a0c26'); gr.addColorStop(1, o.bottom || '#06051a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (o.band !== false) { c.save(); c.translate(W / 2, H / 2); c.rotate(-0.35); for (let i = 0; i < 2600; i++) { const x = (hash(i, seed + 11) - 0.5) * W * 1.3, y = (hash(i, seed + 12) + hash(i, seed + 13) - 1) * H * 0.12; c.fillStyle = `rgba(${200 + 55 * hash(i, 3)},${200 + 40 * hash(i, 4)},255,${0.12 + 0.25 * hash(i, 5)})`; c.fillRect(x, y, 2, 2); }
      const bg = c.createLinearGradient(0, -H * 0.16, 0, H * 0.16); bg.addColorStop(0, 'rgba(120,110,200,0)'); bg.addColorStop(0.5, 'rgba(150,140,220,0.16)'); bg.addColorStop(1, 'rgba(120,110,200,0)'); c.fillStyle = bg; c.fillRect(-W, -H * 0.16, W * 2, H * 0.32); c.restore(); }
    const neb = o.nebula === false ? [] : (o.nebula || ['#6a2a8a', '#2a5a9a', '#a82a6a', '#1a7a8a']);
    neb.forEach((col, i) => { for (let k = 0; k < 14; k++) { const x = W * (0.1 + 0.8 * hash(i * 31 + k, seed + 20)), y = H * (0.25 + 0.5 * hash(i * 31 + k, seed + 21)), r = 60 + 220 * hash(i * 31 + k, seed + 22);
      const rg = c.createRadialGradient(x, y, 0, x, y, r); const cc = new THREE.Color(col); rg.addColorStop(0, `rgba(${cc.r * 255 | 0},${cc.g * 255 | 0},${cc.b * 255 | 0},0.22)`); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(x - r, y - r, r * 2, r * 2); } }); });
  const bgm = new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false, transparent: true });
  const sph = new THREE.Mesh(new THREE.SphereGeometry(1300, 48, 24), bgm); sph.renderOrder = -10; sph.frustumCulled = false; g.add(sph);
  sph.onBeforeRender = (r, s, cam) => { sph.position.copy(cam.position); sph.updateMatrixWorld(); };
  const stars = starfield(g, { n: o.stars ?? 2600, seed });
  root.add(g);
  g.userData = { stars, sphere: sph, setOp: (k) => { bgm.opacity = k; stars.userData.setOp(k); }, at: (tt) => stars.userData.at(tt) };
  return g;
}
// a spiral galaxy of soft points: galaxy({ kind 'espiral' | 'andromeda', r, n, seed, spin }). userData: { at(t), setOp(k) }
export function galaxy(o = {}) {
  const kind = o.kind || 'espiral', And = kind === 'andromeda', n = o.n ?? 14000, R = 1, seed = o.seed ?? (And ? 31 : 17), arms = And ? 2 : (o.arms ?? 4);
  const g = new THREE.Group(), pos = [], col = [], size = [];
  const cCore = new THREE.Color(And ? '#ffe0b0' : '#fff0d0'), cArm = new THREE.Color(And ? '#c8d8ff' : '#a8c4ff'), cPink = new THREE.Color('#ff7ab0'), cBlue = new THREE.Color('#8ab0ff');
  const gauss = (i, k) => (hash(i, k) + hash(i, k + 1) + hash(i, k + 2) - 1.5) / 1.5;
  for (let i = 0; i < n; i++) {
    let x, y, z, c, s;
    if (hash(i, seed) < (And ? 0.3 : 0.2)) { const rr = 0.2 * Math.pow(hash(i, seed + 1), 1.5); const a = hash(i, seed + 2) * PI * 2, e = gauss(i, seed + 3); x = Math.cos(a) * rr; z = Math.sin(a) * rr; y = e * 0.07 * (1 - rr * 3); c = cCore.clone(); s = 0.02; }
    else { const arm = i % arms, rr = 0.1 + 0.9 * Math.pow(hash(i, seed + 4), And ? 0.9 : 0.75), th = arm * PI * 2 / arms + (And ? 2.2 : 3.0) * Math.log(rr / 0.08) + (hash(i, seed + 5) - 0.5) * (And ? 0.9 : 0.7) * (1.25 - rr);
      const sp = 0.06 * (hash(i, seed + 6) - 0.5); x = Math.cos(th) * rr + sp; z = Math.sin(th) * rr + sp; y = gauss(i, seed + 7) * 0.025 * (1.2 - rr);
      c = cCore.clone().lerp(cArm, Math.min(1, rr * 1.4)); if (hash(i, seed + 8) < 0.05) c = cPink.clone(); else if (hash(i, seed + 9) < 0.06) c = cBlue.clone(); s = 0.008 + 0.014 * Math.pow(hash(i, seed + 10), 4); }
    const b = 0.45 + 0.55 * hash(i, seed + 11); pos.push(x * R, y * R, z * R); col.push(c.r * b, c.g * b, c.b * b); size.push(s); }
  const pts = softPoints(pos, col, size, { op: o.op ?? 0.9 }); g.add(pts);
  let dust = null;
  if (And || o.dust) { const dp = [], dc = [], ds = []; for (let i = 0; i < 2600; i++) { const arm = i % 2, rr = 0.25 + 0.7 * hash(i, seed + 40), th = arm * PI + 2.2 * Math.log(rr / 0.08) + 0.35 + (hash(i, seed + 41) - 0.5) * 0.25;
      dp.push(Math.cos(th) * rr, 0.004, Math.sin(th) * rr); dc.push(0.12, 0.07, 0.05); ds.push(0.035 + 0.02 * hash(i, seed + 42)); }
    dust = softPoints(dp, dc, ds, { add: false, op: 0.55 }); dust.renderOrder = 2; g.add(dust); }
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(0.05, 1), color: And ? '#ffd8a0' : '#fff0d0', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); core.scale.setScalar(And ? 0.6 : 0.42); core.material.opacity = 0.8; g.add(core);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(0.0, 1.6), color: And ? '#8a7ab8' : '#6a7ac8', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0.2 })); halo.scale.setScalar(2.4); g.add(halo);
  const wrap = new THREE.Group(); wrap.add(g); if (And) { g.rotation.set(0.34, 0, 0); wrap.rotation.z = 0.62; } else g.rotation.x = o.tilt ?? 0.5;
  wrap.scale.setScalar(o.r ?? 10);
  const spin = o.spin ?? 0.02;
  wrap.userData = { inner: g, points: pts, dust, core, at: (t) => { pts.rotation.y = -t * spin; if (dust) dust.rotation.y = -t * spin; pts.material.uniforms.uT.value = t; },
    setOp: (k) => { pts.material.uniforms.uOp.value = (o.op ?? 0.9) * k; if (dust) dust.material.uniforms.uOp.value = 0.55 * k; core.material.opacity = 0.8 * k; halo.material.opacity = 0.2 * k; } };
  wrap.userData.tick = wrap.userData.at;
  return wrap;
}
// a black hole: the black shadow, a tilted toon accretion disk (bands, swirls), a lensed halo ring that faces the camera
// and a thin photon ring. blackHole({ size (shadow radius), tilt, spin, op }). userData: { at(t), setOp(k), disk, halo }
export function blackHole(o = {}) {
  const g = new THREE.Group(), r = o.size ?? 1;
  const hole = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ color: '#000000', fog: false })); g.add(hole);
  const diskMat = (k) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    uniforms: { uT: { value: 0 }, uIn: { value: r * k[0] }, uOut: { value: r * k[1] }, uOp: { value: 1 }, uSw: { value: k[2] } },
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uT, uIn, uOut, uOp, uSw; varying vec2 vP;
      void main(){ float r = length(vP); float s = clamp((r - uIn) / (uOut - uIn), 0.0, 1.0); float a = atan(vP.y, vP.x);
        float sw = 0.5 + 0.5 * sin(a * 6.0 + log(r) * 9.0 - uT * uSw); float sw2 = 0.5 + 0.5 * sin(a * 13.0 - log(r) * 5.0 - uT * uSw * 1.7);
        float b = clamp(pow(1.0 - s, 1.5) * 1.05 + 0.26 * (sw - 0.5) + 0.12 * (sw2 - 0.5), 0.0, 1.0); float band = floor(b * 4.0 + 0.5) / 4.0;
        vec3 c = mix(vec3(0.45, 0.04, 0.02), vec3(0.95, 0.36, 0.05), smoothstep(0.0, 0.5, band)); c = mix(c, vec3(1.0, 0.72, 0.25), smoothstep(0.5, 0.8, band)); c = mix(c, vec3(1.0, 0.95, 0.8), smoothstep(0.85, 1.0, band));
        float al = (1.0 - smoothstep(0.78, 1.0, s)) * smoothstep(0.0, 0.03, s);
        gl_FragColor = vec4(c * (0.5 + 0.5 * band) * uOp, al * uOp); }` });
  const disk = new THREE.Mesh(new THREE.RingGeometry(r * 1.5, r * 5.2, 160, 3), diskMat([1.5, 5.2, 2.2])); disk.renderOrder = 3;
  const tiltG = new THREE.Group(); tiltG.rotation.set(-PI / 2 + (o.tilt ?? 0.22), 0, o.roll ?? 0.12); tiltG.add(disk); g.add(tiltG);
  const halo = new THREE.Mesh(new THREE.RingGeometry(r * 1.12, r * 2.3, 128, 2), diskMat([1.12, 2.3, 1.2])); halo.renderOrder = 1; g.add(halo);
  const pr = new THREE.Mesh(new THREE.RingGeometry(r * 1.0, r * 1.07, 96, 1), new THREE.MeshBasicMaterial({ color: '#ffe8b8', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); pr.renderOrder = 4; g.add(pr);
  const face = (m) => { m.onBeforeRender = (rd, sc, cam) => { m.quaternion.copy(cam.quaternion); if (m.parent) { const pq = m.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); m.quaternion.premultiply(pq); } m.updateMatrixWorld(); }; };
  face(halo); face(pr);
  const glowS = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex(0.3, 1.2), color: '#ff8a3a', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: 0.3 })); glowS.scale.setScalar(r * 7); glowS.renderOrder = 0; g.add(glowS);
  g.userData = { hole, disk, halo, ring: pr, glow: glowS, at: (t) => { disk.material.uniforms.uT.value = t * (o.spin ?? 1); halo.material.uniforms.uT.value = t * (o.spin ?? 1); },
    setOp: (k) => { disk.material.uniforms.uOp.value = k; halo.material.uniforms.uOp.value = k; pr.material.opacity = k; glowS.material.opacity = 0.3 * k; } };
  g.userData.tick = g.userData.at;
  return g;
}
// a nebula: layered soft additive clouds. nebula(root, { pos, size, colors, seed, op }) -> Group (userData.at(t): slow drift, setOp)
const nebTexCache = new Map();
function nebTex(seed) { if (nebTexCache.has(seed)) return nebTexCache.get(seed);
  const t = canvasTex(512, 512, (c, W) => { for (let i = 0; i < 46; i++) { const a = hash(i, seed) * PI * 2, d = Math.pow(hash(i, seed + 1), 0.7) * W * 0.32, x = W / 2 + Math.cos(a) * d, y = W / 2 + Math.sin(a) * d * 0.7, r = W * (0.06 + 0.16 * hash(i, seed + 2));
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${0.12 + 0.14 * hash(i, seed + 3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W); }
    c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 14; i++) { const x = W * (0.2 + 0.6 * hash(i, seed + 5)), y = W * (0.2 + 0.6 * hash(i, seed + 6)), r = W * (0.03 + 0.06 * hash(i, seed + 7)); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W); } });
  nebTexCache.set(seed, t); return t; }
export function nebula(root, o = {}) {
  const g = new THREE.Group(), cols = o.colors || ['#b04ae8', '#3a8ae8', '#ff5aa0', '#3ad8c8'], seed = o.seed ?? 3, S = o.size ?? 200;
  cols.forEach((col, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: nebTex(seed + i * 17), color: col, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true, opacity: o.op ?? 0.8 }));
    s.position.set((hash(i, seed) - 0.5) * S * 0.5, (hash(i, seed + 1) - 0.5) * S * 0.35, (hash(i, seed + 2) - 0.5) * S * 0.3); s.scale.setScalar(S * (0.6 + 0.5 * hash(i, seed + 3))); s.material.rotation = hash(i, seed + 4) * 6; s.renderOrder = -5; g.add(s); });
  if (o.pos) g.position.set(...o.pos); root.add(g);
  g.userData = { at: (t) => g.children.forEach((s, i) => { s.material.rotation = hash(i, seed + 4) * 6 + t * 0.01 * (i % 2 ? 1 : -1); }), setOp: (k) => g.children.forEach((s) => { s.material.opacity = (o.op ?? 0.8) * k; }) };
  g.userData.tick = g.userData.at; return g;
}
// drifting cosmic dust / glowing motes in a box (pure function of t). cosmicDust(root, { center, size: [x, y, z], n, col, s, speed })
export function cosmicDust(root, o = {}) {
  const n = o.n ?? 500, S = o.size || [30, 30, 30], C = o.center || [0, 0, 0], pos = [], col = [], size = [], base = [];
  const cs = (o.cols || [o.col || '#ffe8c0', '#c8d8ff']).map((h) => new THREE.Color(h));
  for (let i = 0; i < n; i++) { base.push([hash(i, 151), hash(i, 152), hash(i, 153)]); pos.push(0, 0, 0); const c = cs[i % cs.length], b = 0.4 + 0.6 * hash(i, 154); col.push(c.r * b, c.g * b, c.b * b); size.push((o.s ?? 0.08) * (0.5 + hash(i, 155))); }
  const p = softPoints(pos, col, size, { op: o.op ?? 0.8 }); root.add(p);
  const at = (t) => { const a = p.geometry.attributes.position, sp = o.speed ?? 0.02; for (let i = 0; i < n; i++) { const b = base[i]; a.setXYZ(i, C[0] + (((b[0] + t * sp * (0.5 + b[1])) % 1) - 0.5) * S[0], C[1] + (((b[1] + t * sp * 0.3 * (b[2] - 0.5)) % 1 + 1) % 1 - 0.5) * S[1], C[2] + (b[2] - 0.5) * S[2]); } a.needsUpdate = true; };
  at(0); p.userData = { at, setOp: (k) => { p.material.uniforms.uOp.value = (o.op ?? 0.8) * k; } }; p.userData.tick = at; return p;
}
// the set env for space (story.js applySet): the key comes from the Sun (sunDir), a cool rim from the camera so TÚ
// always separates from the black, strong bloom, no fog, no shadows. o = { sunDir, key, I, rim, rimCol, fill, hemi, exposure, bloom, warm }
export function spaceEnv(o = {}) {
  const sd = V(...(o.sunDir || [1, 0.35, 0.6])).normalize().multiplyScalar(60).toArray();
  return { fog: ['#04050c', 3000, 6000], bg: o.bg || '#04050c', hemi: ['#4a5a8a', '#0a0a14', o.hemi ?? 0.3],
    sun: [o.key || '#fff2dc', o.I ?? 2.6, sd], fill: ['#6a7ab8', o.fill ?? 0.22, 'cam', -1], rim: [o.rimCol || '#8ab8ff', o.rim ?? 1.2, 'cam', 1],
    exposure: o.exposure ?? 1.05, sat: o.sat ?? 1.12, warm: o.warm ?? -0.15, vig: o.vig ?? 0.42, bloom: o.bloom ?? 0.6, bloomThreshold: o.bloomThreshold ?? 0.95, bloomRadius: 0.6,
    grade: { contrast: 1.1, lift: [0.004, 0.006, 0.02], split: { shadow: '#1a2a5a', high: '#ffd0a0', amt: 0.16 } }, shadows: false, contact: 0 };
}

// ================================================================ places
// merge many small parts into one vertex-coloured toon mesh (balconies, pots, bars...): part(geo, [x,y,z], [rx,ry,rz], [sx,sy,sz], col)
const _M4 = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler();
export function part(geo, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], col = '#ffffff') {
  const g = geo.index ? geo.clone() : geo.clone(); _M4.compose(V(...p), _Q.setFromEuler(_E.set(...r)), V(...(typeof s === 'number' ? [s, s, s] : s))); g.applyMatrix4(_M4);
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  return K.colorize(g, col); }
export function merged(parts, th = 0.006, o = {}) { if (!parts.length) return new THREE.Group();
  const m = mesh(mergeGeometries(parts.map((g) => (g.index ? g : g))), toonMat('#ffffff', { vertexColors: true, ...(o.mat || {}) }), { cast: o.cast ?? true }); return th ? outline(m, th) : m; }
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 10), G_BALL = new THREE.SphereGeometry(1, 10, 8);

// ---------------------------------------------------------------- Spanish city blocks (facade texture + 3D balconies)
const FAC_COLS = ['#e8c890', '#f2e2c4', '#d89a7a', '#efe8da', '#c97c5c', '#e6d49e', '#c9cfb4', '#e3b49a', '#d6bfa4', '#f0d0a0'];
const SHUT_COLS = ['#3e6e4e', '#6e4c30', '#efe9dc', '#2f5c6c', '#7e3a2c', '#8a8a7a', '#3e6e4e'];
const SHOPS = [['FARMACIA', '#2e8a4a'], ['PANADERÍA', '#b8702a'], ['BAR', '#a82a2a'], ['ZAPATERÍA', '#3a4a7a'], ['FRUTERÍA', '#4a8a2a'], ['PELUQUERÍA', '#8a3a7a'], ['FERRETERÍA', '#5a5a5a'], ['CAFETERÍA', '#6a3a1a'], ['LIBRERÍA', '#2a5a7a'], ['MERCERÍA', '#b84a6a']];
function facadeLayout(o) {
  if (o._L) return o._L; const nc = Math.max(2, Math.round(o.w / 2.7)), cw = o.w / nc, wins = [];
  for (let f = 1; f <= o.floors; f++) for (let i = 0; i < nc; i++) {
    const k = f * 13 + i, bal = f === 1 ? hash(i, o.seed + 1) < 0.85 : hash(k, o.seed + 2) < 0.5, y = o.gf + (f - 1) * o.fh;
    wins.push({ x: -o.w / 2 + (i + 0.5) * cw, y: bal ? y + 0.05 : y + 0.95, w: bal ? 1.05 : 1.0, h: bal ? 2.2 : 1.3, bal, f, i,
      p: hash(k, o.seed + 3) < 0.25 ? 0 : 0.15 + 0.65 * hash(k, o.seed + 4), shut: o.shut || SHUT_COLS[Math.floor(hash(k, o.seed + 5) * SHUT_COLS.length)],
      lit: hash(k, o.seed + 6) < 0.5, litCol: ['#ffd27a', '#ffe8b0', '#ffc070', '#d8e8ff'][Math.floor(hash(k, o.seed + 7) * 4)], ac: !bal && hash(k, o.seed + 8) < 0.3, pots: bal && hash(k, o.seed + 9) < 0.6 });
  }
  const pl = hash(o.seed, 11) < 0.5 ? -1 : 1, portal = { x: pl * (o.w / 2 - 1.1), w: 1.3 };
  const shop = o.shop === false ? null : { x0: pl < 0 ? portal.x + 1.0 : -o.w / 2 + 0.45, x1: pl < 0 ? o.w / 2 - 0.45 : portal.x - 1.0 };
  return (o._L = { wins, portal, shop, nc });
}
function facadeTex(o, lit = false) {
  const PX = 52, w = o.w, H = o.gf + o.floors * o.fh, L = facadeLayout(o);
  return tex(Math.round(w * PX), Math.round(H * PX), (c, W, Hp) => {
    const X = (x) => (x + w / 2) * PX, Y = (y) => Hp - y * PX;
    if (lit) { c.fillStyle = '#000'; c.fillRect(0, 0, W, Hp); }
    else {
      c.fillStyle = o.col; c.fillRect(0, 0, W, Hp);
      for (let i = 0; i < w * H * 5; i++) { c.fillStyle = hash(i, o.seed) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(60,30,10,0.06)'; c.fillRect(hash(i, o.seed + 1) * W, hash(i, o.seed + 2) * Hp, 3 + 7 * hash(i, 3), 2 + 4 * hash(i, 4)); }
      c.fillStyle = shade(o.col, 0.07); for (let f = 1; f <= o.floors; f++) c.fillRect(0, Y(o.gf + (f - 1) * o.fh) - 4, W, 8);
      for (let i = 0; i < 3; i++) { const x = hash(i, o.seed + 30) * W, g = c.createLinearGradient(0, Y(o.gf + 1.6), 0, Y(o.gf)); g.addColorStop(0, 'rgba(60,40,20,0)'); g.addColorStop(1, 'rgba(60,40,20,0.12)'); c.fillStyle = g; c.fillRect(x, Y(o.gf + 1.6), 30 + 40 * hash(i, 31), 1.6 * PX); }
      c.fillStyle = o.stone || shade(o.col, -0.22); c.fillRect(0, Y(o.gf), W, o.gf * PX);
      c.strokeStyle = 'rgba(0,0,0,0.16)'; c.lineWidth = 2; for (let y = 0.55; y < o.gf; y += 0.55) { c.beginPath(); c.moveTo(0, Y(y)); c.lineTo(W, Y(y)); c.stroke(); }
    }
    for (const wd of L.wins) { const x0 = X(wd.x - wd.w / 2), x1 = X(wd.x + wd.w / 2), y0 = Y(wd.y + wd.h), y1 = Y(wd.y), ph = (y1 - y0 - 8) * wd.p;
      if (lit) { if (wd.lit) { c.fillStyle = wd.litCol; c.fillRect(x0 + 5, y0 + 5 + ph, x1 - x0 - 10, y1 - y0 - 10 - ph); c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect((x0 + x1) / 2 - 3, y0, 6, y1 - y0); } continue; }
      c.fillStyle = '#f6f2e8'; c.fillRect(x0 - 7, y0 - 7, x1 - x0 + 14, y1 - y0 + 14);
      c.fillStyle = '#28323e'; c.fillRect(x0 + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6);
      c.fillStyle = 'rgba(170,205,235,0.32)'; c.beginPath(); c.moveTo(x0 + 6, y1 - 6); c.lineTo(x0 + (x1 - x0) * 0.42, y0 + 6); c.lineTo(x0 + (x1 - x0) * 0.62, y0 + 6); c.lineTo(x0 + (x1 - x0) * 0.24, y1 - 6); c.fill();
      c.fillStyle = '#f6f2e8'; c.fillRect((x0 + x1) / 2 - 3, y0 + 3, 6, y1 - y0 - 6);
      c.fillStyle = wd.shut; c.fillRect(x0 + 3, y0 + 3, x1 - x0 - 6, ph); c.strokeStyle = 'rgba(0,0,0,0.28)'; c.lineWidth = 2;
      for (let y = y0 + 9; y < y0 + 3 + ph; y += 6) { c.beginPath(); c.moveTo(x0 + 3, y); c.lineTo(x1 - 3, y); c.stroke(); }
      if (ph > 4) { c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x0 + 3, y0 + 3 + ph - 3, x1 - x0 - 6, 3); }
      c.fillStyle = shade(o.col, 0.12); c.fillRect(x0 - 11, y0 - 17, x1 - x0 + 22, 10);
      if (!wd.bal) { c.fillStyle = shade(o.col, 0.1); c.fillRect(x0 - 11, y1 + 3, x1 - x0 + 22, 9); }
    }
    // the ground floor: the portal (wooden door, number) and the shop (dark window, goods, the sign)
    const P = L.portal, px0 = X(P.x - P.w / 2), px1 = X(P.x + P.w / 2), py = Y(2.7);
    if (!lit) {
      c.fillStyle = '#efe6d2'; c.fillRect(px0 - 10, py - 10, px1 - px0 + 20, Y(0) - py + 10);
      c.fillStyle = o.door || '#5a3a24'; c.fillRect(px0, py, px1 - px0, Y(0) - py);
      c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 3; c.strokeRect(px0 + 8, py + 10, (px1 - px0) / 2 - 12, (Y(0) - py) * 0.42); c.strokeRect((px0 + px1) / 2 + 4, py + 10, (px1 - px0) / 2 - 12, (Y(0) - py) * 0.42);
      c.fillStyle = '#d8b050'; c.beginPath(); c.arc((px0 + px1) / 2 + 10, Y(1.05), 4, 0, 7); c.fill();
      c.fillStyle = '#1e4a8a'; c.fillRect((px0 + px1) / 2 - 16, py - 34, 32, 22); letter(c, String(2 + Math.floor(hash(o.seed, 12) * 60)), (px0 + px1) / 2, py - 23, 16, '#ffffff');
    }
    if (L.shop && !o.recess) { const S = L.shop, sx0 = X(S.x0), sx1 = X(S.x1), [nm, sc] = o.shop || SHOPS[Math.floor(hash(o.seed, 13) * SHOPS.length)];
      if (lit) { c.fillStyle = '#ffdca0'; c.fillRect(sx0 + 6, Y(2.6), sx1 - sx0 - 12, Y(0.45) - Y(2.6)); }
      else {
        c.fillStyle = sc; c.fillRect(sx0 - 6, Y(3.55), sx1 - sx0 + 12, 0.75 * PX); stroked(c, nm, (sx0 + sx1) / 2, Y(3.17), Math.min(30, (sx1 - sx0) / (nm.length * 0.68)), '#ffffff', 5);
        c.fillStyle = '#20262e'; c.fillRect(sx0, Y(2.7), sx1 - sx0, Y(0.4) - Y(2.7));
        for (let i = 0; i < 14; i++) { c.fillStyle = ['#e8b84a', '#c84a3a', '#5a9a4a', '#e8e0cc', '#4a7ab8', '#d88a3a'][i % 6]; const gx = sx0 + 10 + hash(i, o.seed + 40) * (sx1 - sx0 - 30), gy = Y(0.5 + 1.6 * hash(i, o.seed + 41)); c.fillRect(gx, gy, 12 + 10 * hash(i, 42), 10 + 8 * hash(i, 43)); }
        c.fillStyle = 'rgba(190,220,240,0.25)'; c.beginPath(); c.moveTo(sx0 + 10, Y(0.45)); c.lineTo(sx0 + (sx1 - sx0) * 0.3, Y(2.65)); c.lineTo(sx0 + (sx1 - sx0) * 0.42, Y(2.65)); c.lineTo(sx0 + (sx1 - sx0) * 0.14, Y(0.45)); c.fill();
        c.fillStyle = '#3a3a3a'; for (let x = sx0; x <= sx1; x += (sx1 - sx0) / Math.max(1, Math.round((sx1 - sx0) / PX / 1.6))) c.fillRect(x - 3, Y(2.7), 6, Y(0.4) - Y(2.7));
        c.fillStyle = shade(o.stone || shade(o.col, -0.22), -0.15); c.fillRect(sx0, Y(0.4), sx1 - sx0, 0.4 * PX);
      } }
  });
}
// one building, its facade on local z = 0 facing +z, base y = 0. o = { w, floors, col, seed, shop: [name, colour] | false, recess (the
// shop window is a real hollow: o.recess = true), lit (an emissive map of lit windows for the evening), stone, shut }
export function block(o) {
  o = { gf: 4, fh: 3, D: 10, floors: 4, w: 9, col: FAC_COLS[o.seed % FAC_COLS.length], ...o }; const L = facadeLayout(o), H = o.gf + o.floors * o.fh, g = new THREE.Group();
  const side = toonMat(shade(o.col, -0.05)), frontM = toonMat('#ffffff', { map: facadeTex(o) });
  if (o.lit) { frontM.emissiveMap = facadeTex(o, true); frontM.emissive = new THREE.Color('#ffd8a0'); frontM.emissiveIntensity = 0; }
  const y0 = o.recess ? o.gf : 0, bodyG = new THREE.BoxGeometry(o.w, H - y0, o.D);
  if (o.recess) { const uv = bodyG.attributes.uv; for (let i = 16; i < 20; i++) uv.setY(i, uv.getY(i) * (H - y0) / H + y0 / H); } // face 4 (+z) shows the upper part only
  const body = mesh(bodyG, [side, side, side, side, frontM, side]); body.position.set(0, y0 + (H - y0) / 2, -o.D / 2); g.add(outline(body, 0.02));
  const P = [];
  P.push(part(G_BOX, [0, H - 0.15, 0.2], [0, 0, 0], [o.w + 0.25, 0.32, 0.45], shade(o.col, 0.1)), part(G_BOX, [0, H + 0.45, -0.05], [0, 0, 0], [o.w, 0.9, 0.22], shade(o.col, -0.04)));
  P.push(part(G_BOX, [0, o.gf, 0.09], [0, 0, 0], [o.w, 0.2, 0.18], shade(o.col, 0.12)));
  const iron = '#1e2224';
  for (const wd of L.wins) {
    if (wd.bal) { const bw = 1.55, bd = 0.55, y = wd.y - 0.05; P.push(part(G_BOX, [wd.x, y - 0.05, bd / 2], [0, 0, 0], [bw, 0.1, bd], shade(o.col, 0.15)));
      P.push(part(G_BOX, [wd.x, y + 1.0, bd - 0.02], [0, 0, 0], [bw, 0.05, 0.05], iron), part(G_BOX, [wd.x, y + 0.12, bd - 0.02], [0, 0, 0], [bw, 0.03, 0.03], iron));
      for (const s of [-1, 1]) P.push(part(G_BOX, [wd.x + s * (bw / 2 - 0.02), y + 1.0, bd / 2], [0, 0, 0], [0.05, 0.05, bd], iron), part(G_BOX, [wd.x + s * (bw / 2 - 0.02), y + 0.5, bd / 2], [0, 0, 0], [0.03, 1.0, 0.03], iron));
      for (let k = 0; k < 11; k++) P.push(part(G_CYL, [wd.x - bw / 2 + 0.07 + k * (bw - 0.14) / 10, y + 0.56, bd - 0.02], [0, 0, 0], [0.012, 0.88, 0.012], iron));
      if (wd.pots) for (let k = 0; k < 2; k++) { const px = wd.x + (k ? 0.48 : -0.5), pz = bd - 0.16; P.push(part(G_CYL, [px, y + 0.14, pz], [0, 0, 0], [0.11, 0.2, 0.11], '#b8603a'));
        for (let j = 0; j < 4; j++) P.push(part(G_BALL, [px + (hash(j, wd.f + k) - 0.5) * 0.2, y + 0.32 + 0.08 * hash(j, 3), pz + (hash(j, 5) - 0.5) * 0.12], [0, 0, 0], 0.09, j % 2 ? '#4a8a3a' : ['#e8304a', '#f07ab0', '#e8e8e8'][(wd.f + k + j) % 3])); }
    } else if (wd.ac) { P.push(part(G_BOX, [wd.x + 0.1, wd.y - 0.42, 0.17], [0, 0, 0], [0.78, 0.5, 0.32], '#e6e6e0'), part(G_CYL, [wd.x + 0.22, wd.y - 0.42, 0.34], [PI / 2, 0, 0], [0.17, 0.02, 0.17], '#8a8a86')); }
    else P.push(part(G_BOX, [wd.x, wd.y - 0.06, 0.08], [0, 0, 0], [1.2, 0.08, 0.16], shade(o.col, 0.14)));
  }
  // drain pipe and a step at the portal
  P.push(part(G_CYL, [o.w / 2 - 0.12, H / 2, 0.08], [0, 0, 0], [0.05, H, 0.05], '#7a7a74'), part(G_BOX, [L.portal.x, 0.07, 0.18], [0, 0, 0], [1.5, 0.14, 0.36], '#c8c0b0'));
  g.add(merged(P, 0.006));
  // awning over bars, fruit shops and cafés
  if (L.shop && !o.recess) { const [nm] = o.shop || SHOPS[Math.floor(hash(o.seed, 13) * SHOPS.length)], aw = L.shop.x1 - L.shop.x0;
    if (/BAR|FRUTER|CAFETER|PANADER/.test(nm)) { const at = tex(256, 64, (c, W, Hh) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4ecd8' : (o.awning || ['#2e7a4a', '#c83a2a', '#3a5aa8'][o.seed % 3]); c.fillRect(i * W / 8, 0, W / 8, Hh); } });
      const a = outline(mesh(new THREE.PlaneGeometry(aw, 1.3), toonMat('#ffffff', { map: at, side: THREE.DoubleSide })), 0.008); a.position.set((L.shop.x0 + L.shop.x1) / 2, 3.0, 0.6); a.rotation.x = -PI / 2 + 0.42; g.add(a);
      const val = mesh(new THREE.PlaneGeometry(aw, 0.22), toonMat('#ffffff', { map: at, side: THREE.DoubleSide })); val.position.set(a.position.x, 2.72, 1.18); g.add(val); }
    if (/FARMACIA/.test(nm)) { const ct = tex(128, 128, (c) => { c.fillStyle = '#123a1e'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#3aff7a'; c.fillRect(44, 14, 40, 100); c.fillRect(14, 44, 100, 40); });
      const cr = new THREE.Group(); cr.add(box(0.12, 0.8, 0.8, '#1a2a1e', 0, 0, 0, 0.006)); for (const s of [-1, 1]) { const f = mesh(new THREE.PlaneGeometry(0.74, 0.74), K.emissive('#ffffff', 1.6, { map: ct }), { cast: false }); f.position.x = s * 0.065; f.rotation.y = s * PI / 2; cr.add(f); }
      cr.position.set(L.shop.x1 - 0.2, 3.5, 0.55); g.add(cr); } }
  // a real shop window (the reflection in chapter 1): piers, the sign, a dark interior 3 m deep and the glass
  if (o.recess && L.shop) { const S = L.shop, st = o.stone || shade(o.col, -0.22), [nm, sc] = o.shop || ['MODA', '#2a2a3a'];
    g.add(box(S.x0 + o.w / 2, o.gf, 0.4, st, (-o.w / 2 + S.x0) / 2, o.gf / 2, -0.2, 0.01), box(o.w / 2 - S.x1, o.gf, 0.4, st, (S.x1 + o.w / 2) / 2, o.gf / 2, -0.2, 0.01));
    const signT = tex(512, 96, (c, W, Hh) => { c.fillStyle = sc; c.fillRect(0, 0, W, Hh); stroked(c, nm, W / 2, Hh / 2 + 3, 60, '#ffe8b0', 8, SERIF); });
    const sign = mesh(new THREE.BoxGeometry(S.x1 - S.x0, o.gf - 2.8, 0.4), [toonMat(sc), toonMat(sc), toonMat(sc), toonMat(sc), toonMat('#ffffff', { map: signT }), toonMat(sc)]); sign.position.set((S.x0 + S.x1) / 2, (o.gf + 2.8) / 2, -0.2); g.add(outline(sign, 0.01));
    g.add(box(S.x1 - S.x0, 0.35, 0.45, st, (S.x0 + S.x1) / 2, 0.175, -0.2, 0.008));
    const dk = toonMat('#2a2c34'), iw = S.x1 - S.x0, idp = 3.2, inner = new THREE.Group(); inner.position.set((S.x0 + S.x1) / 2, 0, -0.4); g.add(inner);
    const fl = mesh(new THREE.PlaneGeometry(iw, idp), toonMat('#3a3430'), { cast: false }); fl.rotation.x = -PI / 2; fl.position.set(0, 0.36, -idp / 2); inner.add(fl);
    const bw = mesh(new THREE.PlaneGeometry(iw, 2.6), dk); bw.position.set(0, 1.5, -idp); inner.add(bw);
    for (const s of [-1, 1]) { const sw = mesh(new THREE.PlaneGeometry(idp, 2.6), dk); sw.rotation.y = -s * PI / 2; sw.position.set(s * iw / 2, 1.5, -idp / 2); inner.add(sw); }
    for (let i = 0; i < 3; i++) { const sh = box(0.9, 0.05, 0.35, '#5a4a3a', -iw / 2 + 0.8 + i * (iw - 1.6) / 2, 1.1 + 0.6 * (i % 2), -idp + 0.25, 0.004); inner.add(sh);
      for (let k = 0; k < 3; k++) inner.add(box(0.2, 0.12, 0.26, ['#c84a3a', '#e8e0cc', '#3a5a8a'][(i + k) % 3], sh.position.x - 0.28 + k * 0.28, sh.position.y + 0.09, sh.position.z, 0.004)); }
    const glass = mesh(new THREE.PlaneGeometry(iw, 2.45), new THREE.MeshBasicMaterial({ color: '#c8dcea', transparent: true, opacity: 0.14, depthWrite: false }), { cast: false }); glass.position.set((S.x0 + S.x1) / 2, 0.35 + 1.225, -0.06); g.add(glass);
    const streakT = tex(256, 256, (c) => { c.fillStyle = 'rgba(255,255,255,0.0)'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(255,255,255,0.55)'; for (const [x, w] of [[40, 26], [84, 10], [170, 34], [216, 8]]) { c.beginPath(); c.moveTo(x, 256); c.lineTo(x + 90, 0); c.lineTo(x + 90 + w, 0); c.lineTo(x + w, 256); c.fill(); } });
    const streak = mesh(new THREE.PlaneGeometry(iw, 2.45), new THREE.MeshBasicMaterial({ map: streakT, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }), { cast: false }); streak.position.copy(glass.position).add(V(0, 0, 0.005)); g.add(streak);
    g.userData.shop = { x0: S.x0, x1: S.x1, z: -0.06, y0: 0.35, y1: 2.8, depth: idp, glass, streak }; }
  g.userData.front = frontM; g.userData.H = H; g.userData.o = o;
  return g;
}

// a modern hatchback, length along local z (front +z). car({ paint })
export function car(o = {}) {
  const g = new THREE.Group(), p = o.paint || '#c83a2a';
  g.add(rbox(1.75, 0.62, 4.05, 0.2, p, 0, 0.62, 0, 0.012));
  const cab = rbox(1.6, 0.6, 2.2, 0.22, p, 0, 1.15, -0.25, 0.012); g.add(cab);
  const gm = toonMat('#2a3a4a'); for (const [w, h, x, y, z, ry, rx] of [[1.42, 0.5, 0, 1.15, 0.87, 0, -0.55], [1.42, 0.44, 0, 1.17, -1.37, PI, -0.45]]) { const gl = mesh(new THREE.PlaneGeometry(w, h), gm, { cast: false }); gl.position.set(x, y, z); gl.rotation.set(rx, ry, 0); g.add(gl); }
  for (const s of [-1, 1]) { const gl = mesh(new THREE.PlaneGeometry(1.9, 0.42), gm, { cast: false }); gl.position.set(s * 0.805, 1.18, -0.25); gl.rotation.y = s * PI / 2; g.add(gl);
    const pil = box(0.03, 0.46, 0.06, '#1a1a1a', s * 0.81, 1.17, -0.15, 0); g.add(pil);
    for (const z of [1.3, -1.25]) { const w = mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 18), toonMat('#1c1c1e')); w.rotation.z = PI / 2; w.position.set(s * 0.8, 0.33, z); g.add(outline(w, 0.008));
      const hub = mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.25, 12), toonMat('#b8bcc4')); hub.rotation.z = PI / 2; hub.position.set(s * 0.81, 0.33, z); g.add(hub); }
    const hl = mesh(new THREE.BoxGeometry(0.34, 0.12, 0.04), K.emissive('#fff8e0', 1.2), { cast: false }); hl.position.set(s * 0.6, 0.72, 2.03); g.add(hl);
    const tl = mesh(new THREE.BoxGeometry(0.28, 0.14, 0.04), K.emissive('#ff2a1a', 0.8), { cast: false }); tl.position.set(s * 0.66, 0.8, -2.03); g.add(tl);
    const mir = box(0.16, 0.1, 0.08, p, s * 0.92, 1.0, 0.62, 0.004); g.add(mir); }
  g.add(box(1.7, 0.16, 0.1, '#2a2a2a', 0, 0.42, 2.02, 0.004), box(1.7, 0.16, 0.1, '#2a2a2a', 0, 0.42, -2.02, 0.004));
  const pl = mesh(new THREE.PlaneGeometry(0.52, 0.12), toonMat('#ffffff', { map: tex(128, 32, (c) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, 128, 32); c.fillStyle = '#2a4aa8'; c.fillRect(0, 0, 14, 32); letter(c, (1000 + Math.floor(hash(o.seed ?? 1, 2) * 8999)) + ' ' + ['KLM', 'BCD', 'HJT', 'MNP'][(o.seed ?? 1) % 4], 72, 17, 18, '#111'); }) }), { cast: false });
  pl.position.set(0, 0.5, 2.08); g.add(pl);
  return g;
}

// ---------------------------------------------------------------- the red city bus (12 m along local x, the front at +x, doors on +z)
export function bus(o = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const red = o.paint || '#d8302a', L = 12, Wd = 2.55;
  body.add(rbox(L, 2.75, Wd, 0.28, red, 0, 1.78, 0, 0.02));
  body.add(rbox(L - 0.3, 0.32, Wd + 0.02, 0.1, '#f4f0e6', 0, 0.95, 0, 0)); // the white skirt band
  body.add(box(L - 3, 0.36, 1.6, '#e8e4dc', -0.5, 3.3, 0, 0.012)); // roof unit
  const glassM = new THREE.MeshToonMaterial({ color: '#2e3e52', transparent: true, opacity: 0.72, gradientMap: PLANET_GRAD() });
  for (const s of [-1, 1]) { const band = mesh(new THREE.PlaneGeometry(L - 1.0, 1.15), glassM, { cast: false }); band.position.set(-0.35, 2.15, s * (Wd / 2 + 0.012)); band.rotation.y = s > 0 ? 0 : PI; body.add(band);
    for (let i = 0; i <= 7; i++) body.add(box(0.12, 1.2, 0.03, '#1a1a1e', -0.35 - (L - 1.0) / 2 + i * (L - 1.0) / 7, 2.15, s * (Wd / 2 + 0.02), 0)); }
  const ws = mesh(new THREE.PlaneGeometry(Wd - 0.2, 1.9), glassM, { cast: false }); ws.position.set(L / 2 + 0.012, 2.05, 0); ws.rotation.y = PI / 2; body.add(ws);
  body.add(box(0.05, 1.9, 0.06, '#1a1a1e', L / 2 + 0.02, 2.05, 0, 0));
  const signT = dyn(512, 96); signT.draw(o.sign || '27 CENTRO', (c, W, H) => { c.fillStyle = '#120a04'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffb020'; c.font = `900 64px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.sign || '27 CENTRO', W / 2, H / 2 + 3);
    c.fillStyle = 'rgba(0,0,0,0.45)'; for (let x = 0; x < W; x += 6) c.fillRect(x, 0, 2, H); for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 2); });
  const sign = mesh(new THREE.PlaneGeometry(Wd - 0.5, 0.42), K.emissive('#ffffff', 1.3, { map: signT.tex }), { cast: false }); sign.position.set(L / 2 + 0.016, 3.0, 0); sign.rotation.y = PI / 2; body.add(sign);
  const side = mesh(new THREE.PlaneGeometry(1.6, 0.3), K.emissive('#ffffff', 1.2, { map: signT.tex }), { cast: false }); side.position.set(3.4, 2.95, Wd / 2 + 0.015); body.add(side);
  // doors (+z side): glass leaves in black frames
  const doors = [];
  for (const dx of [4.6, -0.6]) { const d = new THREE.Group(); d.position.set(dx, 0, Wd / 2 + 0.02); body.add(d); doors.push(d);
    for (const s of [-1, 1]) { const leaf = new THREE.Group(); leaf.position.x = s * 0.55; d.add(leaf); leaf.add(box(0.56, 2.45, 0.04, '#1a1a1e', -s * 0.28 + s * 0.0, 1.55, 0, 0.004));
      const gl = mesh(new THREE.PlaneGeometry(0.44, 2.2), glassM, { cast: false }); gl.position.set(-s * 0.28, 1.6, 0.025); leaf.add(gl); leaf.userData.s = s; } }
  // lights, bumper, mirrors, number
  for (const s of [-1, 1]) { const hl = mesh(new THREE.CircleGeometry(0.15, 16), K.emissive('#fff6d8', 2.0), { cast: false }); hl.position.set(L / 2 + 0.03, 0.75, s * 0.9); hl.rotation.y = PI / 2; body.add(hl);
    const tl = mesh(new THREE.PlaneGeometry(0.2, 0.5), K.emissive('#ff2a1a', 1.0), { cast: false }); tl.position.set(-L / 2 - 0.02, 1.0, s * 1.0); tl.rotation.y = -PI / 2; body.add(tl);
    const arm = cylM(0.025, 0.025, 0.7, '#1a1a1e', L / 2 + 0.25, 2.75, s * 1.35, 0.004, 6); arm.rotation.x = s * 0.9; body.add(arm);
    body.add(box(0.06, 0.4, 0.22, '#1a1a1e', L / 2 + 0.45, 2.45, s * 1.55, 0.005)); }
  body.add(box(0.2, 0.3, Wd, '#2a2a2e', L / 2 + 0.06, 0.5, 0, 0.008), box(0.2, 0.3, Wd, '#2a2a2e', -L / 2 - 0.06, 0.5, 0, 0.008));
  const numT = tex(128, 128, (c) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = '#111'; c.stroke(); letter(c, '27', 64, 68, 62, '#d8302a'); });
  const num = mesh(new THREE.CircleGeometry(0.32, 20), toonMat('#ffffff', { map: numT }), { cast: false }); num.position.set(-L / 2 - 0.02, 2.4, 0); num.rotation.y = -PI / 2; body.add(num);
  // seats seen through the glass, the driver's seat at the front left (-z)
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) body.add(box(0.5, 0.6, 0.9, '#3a4a6a', 3.3 - i * 1.15, 1.25, s * 0.72, 0));
  body.add(box(0.6, 0.9, 0.6, '#2a2a2e', L / 2 - 1.2, 1.3, -0.7, 0));
  const wheels = [];
  for (const wx of [L / 2 - 2.3, -L / 2 + 2.8]) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(wx, 0.52, s * (Wd / 2 - 0.12)); g.add(w);
    const tyre = mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.34, 22), toonMat('#1a1a1c')); tyre.rotation.x = PI / 2; w.add(outline(tyre, 0.01));
    const hub = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.36, 10), toonMat('#c8c8cc')); hub.rotation.x = PI / 2; w.add(hub);
    for (let k = 0; k < 5; k++) { const n = box(0.05, 0.05, 0.38, '#5a5a5e', Math.cos(k * 1.256) * 0.16, Math.sin(k * 1.256) * 0.16, 0, 0); w.add(n); } wheels.push(w); }
  g.userData = { body, wheels, doors, sign: signT, L, W: Wd,
    setDoor(k) { for (const d of doors) for (const leaf of d.children) leaf.position.x = leaf.userData.s * (0.55 + 0.5 * clamp01(k)); } };
  return g;
}
// busAt(b, x, t, o): the bus at set-local x (its centre), z = o.z; the wheels roll with the distance, the body bobs a little,
// o.brake 0..1 dips the nose, o.v (m/s) adds a speed shake
export function busAt(b, x, t, o = {}) {
  b.position.set(x, o.y ?? 0, o.z ?? b.position.z); b.rotation.y = o.yaw ?? 0; const U = b.userData;
  for (const w of U.wheels) w.rotation.z = -x / 0.52;
  U.body.position.y = 0.025 * Math.sin(t * 9 + x * 0.6) * clamp01((o.v ?? 6) / 6) + 0.015 * Math.sin(t * 3.1);
  U.body.rotation.z = -0.035 * (o.brake ?? 0) + 0.004 * Math.sin(t * 7);
  if (o.door != null) U.setDoor(o.door);
}

// ---------------------------------------------------------------- the street (chapters 1, 2 and 9)
// The road runs along x (z -5..5: a lane each way plus a parking lane on each side), raised pavements (y 0.15) to the
// building rows at z = ±8.5, a zebra crossing at x = 0, plane trees, lamp posts, traffic lights, a bus stop, a newspaper
// kiosk, parked cars, a church tower closing the street at -x. city(root, o) -> { group, shop, C (constants), setLit(k),
// lights(state 'car'|'ped'), at(t) }. o = { seed, lit (evening windows), cars (true) }. C = { walkY, curb, facade, busZ,
// crossX, stop: [x, z], kiosk: [x, z], shopX }. The shop window (a real hollow for reflections) is in the back row at x ≈ C.shopX.
export function city(root, o = {}) {
  const g = new THREE.Group(); root.add(g); const seed = o.seed ?? 4, C = { walkY: 0.15, curb: 5, facade: 8.5, busZ: 1.5, crossX: 0, stop: [13.5, 6.9], kiosk: [-12.5, -6.6], shopX: -5.5 };
  // the road: asphalt with patches, lane lines, the zebra crossing
  const asph = tex(512, 512, (c, W) => { c.fillStyle = '#4a4c52'; c.fillRect(0, 0, W, W); for (let i = 0; i < 5000; i++) { c.fillStyle = hash(i, 1) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.1)'; c.fillRect(hash(i, 2) * W, hash(i, 3) * W, 2 + 3 * hash(i, 4), 2 + 3 * hash(i, 5)); }
    for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(30,30,34,0.35)'; c.fillRect(hash(i, 6) * W, hash(i, 7) * W, 60 + 90 * hash(i, 8), 40 + 50 * hash(i, 9)); }
    c.strokeStyle = 'rgba(20,20,20,0.4)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); let x = hash(i, 10) * W, y = 0; c.moveTo(x, y); while (y < W) { y += 20; x += (hash(i * 50 + y, 11) - 0.5) * 18; c.lineTo(x, y); } c.stroke(); } });
  asph.wrapS = asph.wrapT = THREE.RepeatWrapping; asph.repeat.set(160 / 8, 10 / 8);
  const road = mesh(new THREE.PlaneGeometry(160, 10), toonMat('#ffffff', { map: asph }), { cast: false }); road.rotation.x = -PI / 2; g.add(road);
  const paint = [], wh = '#f4f2ea';
  for (let x = -78; x < 78; x += 6) if (Math.abs(x) > 4) paint.push(part(G_BOX, [x + 1.5, 0.01, 0], [0, 0, 0], [3, 0.01, 0.14], wh));
  for (const z of [-3.05, 3.05]) for (let x = -78; x < 78; x += 2.5) if (Math.abs(x) > 3) paint.push(part(G_BOX, [x + 0.6, 0.01, z], [0, 0, 0], [1.2, 0.01, 0.12], wh));
  for (let z = -4.5; z <= 4.51; z += 1) paint.push(part(G_BOX, [0, 0.012, z], [0, 0, 0], [3.6, 0.012, 0.5], wh));
  for (const s of [-1, 1]) paint.push(part(G_BOX, [s * 4.2, 0.011, 1.5 * s], [0, 0, 0], [0.3, 0.01, 3], wh)); // stop lines
  const stopBus = tex(256, 64, (c) => { c.fillStyle = '#ffd43b'; c.font = `900 54px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BUS', 128, 34); });
  const bl = mesh(new THREE.PlaneGeometry(2.4, 0.9), new THREE.MeshToonMaterial({ map: stopBus, transparent: true, gradientMap: PLANET_GRAD() }), { cast: false }); bl.rotation.set(-PI / 2, 0, PI / 2); bl.position.set(C.stop[0] - 4, 0.013, 4.0); g.add(bl);
  const pm = merged(paint, 0, { cast: false }); pm.receiveShadow = true; g.add(pm);
  // pavements: panot tiles, kerbs
  const panot = tex(256, 256, (c, W) => { c.fillStyle = '#b8b0a2'; c.fillRect(0, 0, W, W); c.strokeStyle = '#8a8478'; c.lineWidth = 4; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, W); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(W, i * 64); c.stroke(); }
    c.fillStyle = 'rgba(120,112,100,0.35)'; for (let i = 0; i < 16; i++) for (let k = 0; k < 4; k++) { c.beginPath(); c.arc((i % 4) * 64 + 16 + (k % 2) * 32, Math.floor(i / 4) * 64 + 16 + Math.floor(k / 2) * 32, 9, 0, 7); c.fill(); }
    for (let i = 0; i < 1500; i++) { c.fillStyle = hash(i, 21) > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)'; c.fillRect(hash(i, 22) * W, hash(i, 23) * W, 2, 2); } });
  panot.wrapS = panot.wrapT = THREE.RepeatWrapping; panot.repeat.set(160 / 1.6, 3.5 / 1.6);
  for (const s of [-1, 1]) { const pv = mesh(new THREE.BoxGeometry(160, 0.15, 3.5), [toonMat('#b0a89a'), toonMat('#b0a89a'), toonMat('#ffffff', { map: panot }), toonMat('#b0a89a'), toonMat('#b0a89a'), toonMat('#b0a89a')]); pv.position.set(0, 0.075, s * (C.curb + 1.75)); pv.receiveShadow = true; g.add(pv);
    g.add(box(160, 0.17, 0.22, '#d8d4cc', 0, 0.085, s * (C.curb + 0.1), 0.006));
    const lot = mesh(new THREE.PlaneGeometry(160, 6), toonMat('#a8a092'), { cast: false }); lot.rotation.x = -PI / 2; lot.position.set(0, 0.14, s * 11.5); g.add(lot); }
  // the building rows (back row faces +z at z = -8.5, front row faces -z at z = +8.5); the shop window in the back row
  const rows = [];
  for (const s of [-1, 1]) { let x = -64 + (s > 0 ? 3.7 : 0), i = 0;
    while (x < 64) { const w = 7 + Math.round(hash(i, seed + (s > 0 ? 50 : 0)) * 5), sd = seed * 7 + i * 3 + (s > 0 ? 101 : 0);
      const isShop = s < 0 && x < C.shopX && x + w > C.shopX;
      const b = block({ w, floors: 3 + Math.floor(hash(i, seed + 3 + (s > 0 ? 9 : 0)) * 3), seed: sd, col: FAC_COLS[(i * 3 + (s > 0 ? 5 : 0)) % FAC_COLS.length], lit: o.lit,
        recess: isShop, shop: isShop ? ['MODA', '#2a2a3a'] : undefined });
      b.position.set(x + w / 2, 0.15, s * C.facade); b.rotation.y = s < 0 ? 0 : PI; g.add(b); rows.push(b);
      if (isShop) { const sh = b.userData.shop; C.shop = { x0: x + w / 2 + sh.x0, x1: x + w / 2 + sh.x1, z: -C.facade + sh.z, y0: 0.15 + sh.y0, y1: 0.15 + sh.y1, depth: sh.depth, glass: sh.glass, streak: sh.streak, block: b }; }
      x += w; i++; } }
  // the church closing the street at -x, taller blocks at +x
  { const ch = new THREE.Group(); ch.position.set(-86, 0, 0); g.add(ch); const sto = '#d8c4a0';
    ch.add(box(10, 14, 16, sto, -5, 7, 0, 0.03)); const tw = box(4.6, 26, 4.6, sto, 1, 13, -4.5, 0.03); ch.add(tw);
    const bel = tex(128, 256, (c) => { c.fillStyle = sto; c.fillRect(0, 0, 128, 256); c.fillStyle = '#2a2420'; for (const y of [30, 150]) { c.beginPath(); c.moveTo(34, y + 70); c.lineTo(34, y + 24); c.arc(64, y + 24, 30, PI, 0); c.lineTo(94, y + 70); c.fill(); } });
    const bf = mesh(new THREE.PlaneGeometry(4.0, 8), toonMat('#ffffff', { map: bel }), { cast: false }); bf.position.set(3.31, 21, -4.5); bf.rotation.y = PI / 2; ch.add(bf);
    const sp = outline(mesh(new THREE.ConeGeometry(3.4, 5, 4), toonMat('#8a4a3a')), 0.03); sp.position.set(1, 28.5, -4.5); sp.rotation.y = PI / 4; ch.add(sp);
    ch.add(cylM(0.06, 0.06, 2.2, '#2a2a2a', 1, 32, -4.5, 0.006)); ch.add(box(0.9, 0.12, 0.12, '#2a2a2a', 1, 32.4, -4.5, 0.004));
    const rose = mesh(new THREE.CircleGeometry(1.6, 24), toonMat('#ffffff', { map: tex(128, 128, (c) => { c.fillStyle = '#3a5a8a'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = '#d8c4a0'; c.lineWidth = 6; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + 62 * Math.cos(i * PI / 6), 64 + 62 * Math.sin(i * PI / 6)); c.stroke(); } c.beginPath(); c.arc(64, 64, 24, 0, 7); c.stroke(); }) }), { cast: false });
    rose.position.set(0.02, 10, 2); rose.rotation.y = PI / 2; ch.add(rose); }
  for (let i = 0; i < 5; i++) { const b = block({ w: 14, floors: 7 + (i % 3) * 2, seed: 300 + i, lit: o.lit }); b.position.set(84 + (i % 2) * 6, 0, -22 + i * 11); b.rotation.y = -PI / 2; g.add(b); rows.push(b); }
  // street furniture
  const deco = [], iron = '#2a3a30', alc = '#5a4030';
  const lamps = [], lampM = K.emissive('#ffe2a8', 0.0);
  for (const s of [-1, 1]) for (let x = -54; x <= 54; x += 13) { if (Math.abs(x - 1) < 3) continue; const z = s * (C.curb + 0.6), lx = x + (s > 0 ? 6 : 0);
    deco.push(part(G_CYL, [lx, 0.15 + 2.1, z], [0, 0, 0], [0.07, 4.2, 0.07], iron), part(G_CYL, [lx, 0.35, z], [0, 0, 0], [0.14, 0.4, 0.14], iron), part(G_BOX, [lx, 4.3 + 0.15, z], [0, 0, 0], [0.12, 0.12, 0.12], iron));
    deco.push(part(new THREE.ConeGeometry(0.34, 0.3, 4), [lx, 4.95 + 0.15, z], [0, PI / 4, 0], 1, iron));
    const lb = mesh(new THREE.BoxGeometry(0.36, 0.5, 0.36), lampM, { cast: false }); lb.position.set(lx, 4.6 + 0.15, z); g.add(lb); lamps.push(lb); }
  for (const s of [-1, 1]) for (let x = -50; x <= 50; x += 9) { const tx = x + (s > 0 ? 4.5 : 0); if (Math.abs(tx) < 4 || Math.abs(tx - C.stop[0]) < 3.5 || Math.abs(tx - C.kiosk[0]) < 2.5 || Math.abs(tx - C.shopX) < 3) continue;
    const tr = planeTree(Math.round(tx * 7 + s * 3)); tr.position.set(tx, 0.15, s * 6.6); tr.scale.setScalar(1.15); tr.rotation.y = hash(tx, 3) * 6; g.add(tr);
    deco.push(part(G_BOX, [tx, 0.155, s * 6.6], [0, 0, 0], [1.2, 0.01, 1.2], alc)); }
  // bollards and benches and bins
  for (const s of [-1, 1]) for (const x of [-2.6, -1.4, 1.4, 2.6]) deco.push(part(G_CYL, [x, 0.6, s * (C.curb + 0.35)], [0, 0, 0], [0.08, 0.9, 0.08], '#2a2a2a'), part(G_CYL, [x, 0.92, s * (C.curb + 0.35)], [0, 0, 0], [0.085, 0.08, 0.085], '#f4f0e6'));
  for (const [x, s] of [[-20, -1], [24, 1], [-34, 1], [38, -1]]) { const z = s * (C.facade - 1.0); deco.push(part(G_BOX, [x, 0.6, z], [0, 0, 0], [1.8, 0.07, 0.45], '#7a5a3a'), part(G_BOX, [x, 0.95, z + s * 0.2], [0, 0, 0], [1.8, 0.4, 0.06], '#7a5a3a'));
    for (const k of [-0.75, 0.75]) deco.push(part(G_BOX, [x + k, 0.38, z], [0, 0, 0], [0.06, 0.45, 0.45], '#2a2a2a')); }
  for (const [x, s] of [[-7.5, -1], [6.5, 1], [-28, 1], [30, -1], [19, 1]]) { const z = s * (C.curb + 0.5); deco.push(part(G_CYL, [x, 0.6, z], [0, 0, 0], [0.04, 0.9, 0.04], '#3a3a3a'), part(G_CYL, [x, 0.95, z + s * 0.12], [0, 0, 0], [0.2, 0.5, 0.2], '#e86a1a')); }
  // a yellow post box
  deco.push(part(G_CYL, [-17, 0.6, -(C.facade - 0.6)], [0, 0, 0], [0.3, 0.9, 0.3], '#f0c020'), part(G_BALL, [-17, 1.05, -(C.facade - 0.6)], [0, 0, 0], [0.3, 0.16, 0.3], '#f0c020'));
  g.add(merged(deco, 0.008));
  // traffic lights and the blue crossing signs
  const tlM = { r: K.emissive('#ff2a1a', 0.2), a: K.emissive('#ffb020', 0.2), g: K.emissive('#2aff6a', 0.2), pr: K.emissive('#ff3a2a', 0.2), pg: K.emissive('#3aff7a', 0.2) };
  const pedT = (walk) => tex(64, 96, (c) => { c.fillStyle = '#111'; c.fillRect(0, 0, 64, 96); c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 18, 8, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.beginPath();
    if (walk) { c.moveTo(32, 30); c.lineTo(30, 58); c.lineTo(18, 84); c.moveTo(30, 58); c.lineTo(46, 84); c.moveTo(32, 36); c.lineTo(16, 52); c.moveTo(32, 36); c.lineTo(48, 50); } else { c.moveTo(32, 30); c.lineTo(32, 62); c.lineTo(26, 86); c.moveTo(32, 62); c.lineTo(38, 86); c.moveTo(32, 36); c.lineTo(22, 58); c.moveTo(32, 36); c.lineTo(42, 58); } c.stroke(); });
  tlM.pr.map = pedT(false); tlM.pg.map = pedT(true); tlM.pr.needsUpdate = tlM.pg.needsUpdate = true;
  for (const s of [-1, 1]) { const tg = new THREE.Group(); tg.position.set(-s * 2.6, 0.15, s * (C.curb + 0.45)); tg.rotation.y = s < 0 ? 0 : PI; g.add(tg);
    tg.add(cylM(0.06, 0.07, 3.3, '#5a5e62', 0, 1.65, 0, 0.006, 10));
    const hd = box(0.36, 1.0, 0.3, '#2a2c2e', 0, 3.0, 0, 0.008); hd.rotation.y = s < 0 ? -PI / 2 : PI / 2; tg.add(hd);
    [['r', 0.32], ['a', 0], ['g', -0.32]].forEach(([k, dy]) => { const L = mesh(new THREE.CircleGeometry(0.11, 14), tlM[k], { cast: false }); L.position.set(0, 3.0 + dy, 0); L.rotation.y = s < 0 ? -PI / 2 : PI / 2; L.position.x = s < 0 ? -0.16 : 0.16; tg.add(L); });
    const ph = box(0.3, 0.62, 0.22, '#2a2c2e', 0, 2.2, -0.04, 0.006); tg.add(ph);
    for (const [k, dy] of [['pr', 0.14], ['pg', -0.15]]) { const L = mesh(new THREE.PlaneGeometry(0.2, 0.26), tlM[k], { cast: false }); L.position.set(0, 2.2 + dy, -0.16); L.rotation.y = PI; tg.add(L); }
    tg.add(box(0.12, 0.2, 0.1, '#e8c020', 0, 1.1, -0.08, 0.004));
    const sgT = tex(128, 128, (c) => { c.fillStyle = '#1e5ab8'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(64, 14); c.lineTo(118, 110); c.lineTo(10, 110); c.closePath(); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(64, 50, 7, 0, 7); c.fill(); c.lineWidth = 7; c.strokeStyle = '#111'; c.beginPath(); c.moveTo(64, 58); c.lineTo(60, 80); c.lineTo(50, 100); c.moveTo(60, 80); c.lineTo(74, 100); c.moveTo(64, 64); c.lineTo(50, 76); c.moveTo(64, 64); c.lineTo(78, 74); c.stroke(); for (let i = 0; i < 4; i++) c.fillRect(30 + i * 20, 102, 12, 6); });
    const sg = mesh(new THREE.PlaneGeometry(0.62, 0.62), toonMat('#ffffff', { map: sgT, side: THREE.DoubleSide }), { cast: false }); sg.position.set(0, 3.75, 0.02); tg.add(sg); }
  const setLights = (car = 'g', ped = 'r') => { tlM.r.emissiveIntensity = car === 'r' ? 2.4 : 0.15; tlM.a.emissiveIntensity = car === 'a' ? 2.4 : 0.15; tlM.g.emissiveIntensity = car === 'g' ? 2.4 : 0.15; tlM.pr.emissiveIntensity = ped === 'r' ? 1.8 : 0.12; tlM.pg.emissiveIntensity = ped === 'g' ? 1.8 : 0.12; };
  setLights();
  // the bus stop shelter (+z pavement, facing the road)
  { const st = new THREE.Group(); st.position.set(C.stop[0], 0.15, C.stop[1]); g.add(st);
    st.add(box(4.2, 0.1, 1.7, '#d8dcdc', 0, 2.55, -0.25, 0.008)); for (const x of [-2, 2]) st.add(cylM(0.05, 0.05, 2.5, '#6a6e72', x, 1.25, 0.45, 0.004, 8));
    const gl = mesh(new THREE.PlaneGeometry(4, 2.2), new THREE.MeshBasicMaterial({ color: '#d8ecf4', transparent: true, opacity: 0.22, depthWrite: false }), { cast: false }); gl.position.set(0, 1.35, 0.5); st.add(gl);
    st.add(box(2.4, 0.08, 0.4, '#6a6e72', -0.6, 0.55, 0.25, 0.004));
    const adT = tex(256, 384, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ff8a3a'); gr.addColorStop(1, '#ffd43b'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#fff4d0'; c.beginPath(); c.arc(W / 2, H * 0.4, 70, 0, 7); c.fill(); c.fillStyle = '#3ab0e0'; c.fillRect(0, H * 0.62, W, H * 0.38);
      stroked(c, 'VERANO', W / 2, H * 0.12, 46, '#ffffff', 8); stroked(c, '-30%', W / 2, H * 0.8, 70, '#ffffff', 10); });
    const ad = mesh(new THREE.PlaneGeometry(1.15, 1.75), K.emissive('#ffffff', 0.9, { map: adT }), { cast: false }); ad.position.set(1.4, 1.3, 0.47); ad.rotation.y = PI; st.add(ad);
    st.add(box(1.25, 1.85, 0.12, '#6a6e72', 1.4, 1.3, 0.55, 0.004));
    const pole = cylM(0.05, 0.05, 3.2, '#6a6e72', -3.0, 1.6, -0.9, 0.004, 8); st.add(pole);
    const psT = tex(128, 192, (c) => { c.fillStyle = '#d8302a'; c.fillRect(0, 0, 128, 192); c.fillStyle = '#fff'; c.fillRect(8, 8, 112, 70); letter(c, 'BUS', 64, 46, 44, '#d8302a'); letter(c, '27', 40, 112, 34, '#fff'); letter(c, '33', 88, 112, 34, '#fff'); letter(c, 'N4', 64, 158, 34, '#ffd43b'); });
    const ps = mesh(new THREE.PlaneGeometry(0.5, 0.75), toonMat('#ffffff', { map: psT, side: THREE.DoubleSide }), { cast: false }); ps.position.set(-3.0, 2.9, -0.88); st.add(ps); }
  // the newspaper kiosk (green), magazines on the front
  { const k = new THREE.Group(); k.position.set(C.kiosk[0], 0.15, C.kiosk[1]); g.add(k); const gr = '#2e6a4a';
    k.add(box(2.8, 2.3, 1.8, gr, 0, 1.15, -0.1, 0.012)); k.add(box(3.4, 0.18, 2.5, shade(gr, -0.08), 0, 2.42, 0.1, 0.01)); k.add(box(2.7, 0.08, 0.5, '#d8d0b8', 0, 1.0, 0.95, 0.006));
    const magT = tex(512, 256, (c, W, H) => { c.fillStyle = '#1a2a22'; c.fillRect(0, 0, W, H); for (let i = 0; i < 18; i++) { const x = 6 + (i % 9) * 56, y = 6 + Math.floor(i / 9) * 124; c.fillStyle = ['#e83a3a', '#3a8ae8', '#ffd43b', '#e85ab0', '#3ac85a', '#f4f0e6', '#8a3ae8', '#ff8a1a', '#2a2a2a'][(i * 5) % 9]; c.fillRect(x, y, 50, 116);
      c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(x + 4, y + 8, 42, 10); c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.arc(x + 25, y + 62, 14, 0, 7); c.fill(); } });
    const mg = mesh(new THREE.PlaneGeometry(2.6, 1.3), toonMat('#ffffff', { map: magT }), { cast: false }); mg.position.set(0, 1.75, 0.82); k.add(mg);
    const nT = tex(256, 64, (c, W, H) => { c.fillStyle = '#f4f0e0'; c.fillRect(0, 0, W, H); letter(c, 'PRENSA · REVISTAS', W / 2, H / 2 + 2, 26, '#2e6a4a'); });
    const nm = mesh(new THREE.PlaneGeometry(2.4, 0.32), toonMat('#ffffff', { map: nT }), { cast: false }); nm.position.set(0, 2.42, 1.36); k.add(nm);
    for (let i = 0; i < 5; i++) { const p = box(0.36, 0.5, 0.02, '#f0ece0', -1.0 + i * 0.5, 0.55, 0.82, 0.003); p.rotation.x = -0.1; k.add(p); } }
  // parked cars (parking lanes at z = ±4), away from the crossing and the bus stop
  if (o.cars !== false) { const PAINT = ['#f2f2ee', '#9aa2aa', '#c8322a', '#2a4a8a', '#1e1e22', '#d8c8a0', '#3a6a4a', '#e8e8e8'];
    [[-9, -1], [-15, -1], [-24, -1], [-31, -1], [9.5, -1], [17, -1], [26, -1], [-8.5, 1], [-17, 1], [-25, 1], [24, 1], [31, 1], [40, -1], [-40, 1]].forEach(([x, s], i) => {
      const cc = car({ paint: PAINT[i % PAINT.length], seed: i }); cc.position.set(x, 0, s * 4.0); cc.rotation.y = s < 0 ? -PI / 2 : PI / 2; g.add(cc); }); }
  const setLit = (k) => { lampM.emissiveIntensity = 2.6 * k; lampM.color.set(k > 0.05 ? '#ffe2a8' : '#c8ccd0'); for (const b of rows) if (b.userData.front.emissiveMap) b.userData.front.emissiveIntensity = 1.4 * k; };
  setLit(0);
  return { group: g, rows, C, shop: C.shop, setLit, lights: setLights, lamps };
}

// ---------------------------------------------------------------- the rooftop terrace at sunset (chapters 1 and 9)
// rooftop(root, o): the terrace floor at y = 0, a parapet round it (top y = 1.05), the city below and around (roofs from
// -16 to +10 m), the church tower far off. The view (and the low sun) is towards -z. Returns { group, at(t), setLit(k),
// seat: [x, y, z] (sitting on the parapet, facing -z), edge: z of the parapet }
export function rooftop(root, o = {}) {
  const g = new THREE.Group(); root.add(g); const W = 12, D = 10, edge = -D / 2;
  const tileT = tex(256, 256, (c, Wp) => { c.fillStyle = '#b8603a'; c.fillRect(0, 0, Wp, Wp); for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) { c.fillStyle = `rgba(${hash(i, k) > 0.5 ? '255,255,255' : '60,20,10'},${0.05 + 0.08 * hash(k, i)})`; c.fillRect(i * 32 + 2, k * 32 + 2, 28, 28); }
    c.strokeStyle = '#8a4a2e'; c.lineWidth = 3; for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, Wp); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(Wp, i * 32); c.stroke(); } });
  tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(W / 2.4, D / 2.4);
  const fl = mesh(new THREE.PlaneGeometry(W, D), toonMat('#ffffff', { map: tileT }), { cast: false }); fl.rotation.x = -PI / 2; g.add(fl);
  const wallC = '#e8dcc4', P = [];
  for (const [x, z, w, d] of [[0, edge, W + 0.5, 0.25], [0, D / 2, W + 0.5, 0.25], [-W / 2, 0, 0.25, D], [W / 2, 0, 0.25, D]]) { P.push(part(G_BOX, [x, 0.5, z], [0, 0, 0], [w, 1.0, d], wallC), part(G_BOX, [x, 1.03, z], [0, 0, 0], [w + 0.1, 0.08, d + 0.12], '#f4efe4')); }
  // water tank, chimneys, aerials, the stair hut
  P.push(part(G_BOX, [W / 2 - 1.6, 1.3, D / 2 - 1.5], [0, 0, 0], [2.6, 2.6, 2.4], '#e0d4bc'), part(G_BOX, [W / 2 - 1.6, 2.65, D / 2 - 1.5], [0, 0, 0], [2.8, 0.14, 2.6], '#b8603a'));
  P.push(part(G_BOX, [W / 2 - 1.1, 1.0, D / 2 - 0.25], [0, 0, 0], [0.9, 2.0, 0.06], '#5a3a24'));
  P.push(part(G_CYL, [-W / 2 + 1.4, 1.9, D / 2 - 1.4], [0, 0, 0], [0.75, 1.4, 0.75], '#d8dcdc'), part(G_CYL, [-W / 2 + 1.4, 0.6, D / 2 - 1.4], [0, 0, 0], [0.82, 1.2, 0.82], '#9a9a96'));
  for (const [x, z] of [[-2.5, 3.6], [3.0, -3.8]]) P.push(part(G_BOX, [x, 0.9, z], [0, 0, 0], [0.6, 1.8, 0.6], '#c8a888'), part(G_BOX, [x, 1.85, z], [0, 0, 0], [0.8, 0.1, 0.8], '#8a5a3a'));
  for (const [x, z, h] of [[-4.2, 1.5, 3.4], [1.8, 3.8, 2.8], [4.6, -1.2, 3.1]]) { P.push(part(G_CYL, [x, h / 2, z], [0, 0, 0], [0.03, h, 0.03], '#8a8a8a'));
    for (let k = 0; k < 5; k++) P.push(part(G_CYL, [x, h - 0.2 - k * 0.18, z], [0, 0, PI / 2], [0.015, 1.2 - k * 0.16, 0.015], '#8a8a8a')); }
  P.push(part(G_CYL, [-W / 2 + 0.7, 1.6, -1.0], [0, 0, 0.5], [0.45, 0.08, 0.45], '#e8e8e4'));
  // potted geraniums along the parapet, a white plastic chair
  for (let i = 0; i < 7; i++) { const x = -W / 2 + 0.8 + i * 1.6; if (Math.abs(x) < 1.2) continue; P.push(part(G_CYL, [x, 0.2, edge + 0.4], [0, 0, 0], [0.16, 0.4, 0.16], '#b8603a'));
    for (let j = 0; j < 4; j++) P.push(part(G_BALL, [x + (hash(i, j) - 0.5) * 0.25, 0.48 + 0.08 * hash(j, i), edge + 0.4 + (hash(j, i + 3) - 0.5) * 0.2], [0, 0, 0], 0.11, j % 2 ? '#4a8a3a' : '#e8304a')); }
  for (const [x, y, z, w, h, d] of [[3.4, 0.45, 1.5, 0.5, 0.06, 0.5], [3.4, 0.75, 1.27, 0.5, 0.6, 0.05]]) P.push(part(G_BOX, [x, y, z], [0, 0, 0], [w, h, d], '#f4f4f0'));
  for (const [dx, dz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) P.push(part(G_CYL, [3.4 + dx, 0.22, 1.5 + dz], [0, 0, 0], [0.025, 0.44, 0.025], '#f4f4f0'));
  g.add(merged(P, 0.008));
  // the clothes line (sways)
  const line = new THREE.Group(); g.add(line); line.add(cylM(0.03, 0.03, 1.9, '#8a8a8a', -1.5, 0.95, 3.2, 0.003, 6), cylM(0.03, 0.03, 1.9, '#8a8a8a', 3.5, 0.95, 3.2, 0.003, 6));
  const rope = mesh(new THREE.CylinderGeometry(0.008, 0.008, 5, 4), toonMat('#efefe8')); rope.rotation.z = PI / 2; rope.position.set(1, 1.85, 3.2); line.add(rope);
  const clothes = []; [['#f4f4f0', 0.9, 0.8], ['#3a7ac8', 0.6, 0.55], ['#e8b84a', 0.5, 0.6], ['#e85a7a', 0.9, 0.7], ['#f4f4f0', 0.55, 0.45]].forEach(([col, w, h], i) => {
    const c = outline(mesh(new THREE.PlaneGeometry(w, h), toonMat(col, { side: THREE.DoubleSide })), 0.005); const pv = new THREE.Group(); pv.position.set(-1.0 + i * 1.0, 1.84, 3.2); c.position.y = -h / 2; pv.add(c); line.add(pv); clothes.push(pv); });
  // the city around: roofs and facades below, lit windows in the evening
  const around = [];
  for (let i = 0; i < 46; i++) { const a = -PI / 2 + (hash(i, 61) - 0.5) * PI * 1.9, d = 16 + Math.pow(hash(i, 62), 0.8) * 150, fl = 3 + Math.floor(hash(i, 63) * 6);
    const b = block({ w: 9 + Math.round(hash(i, 64) * 7), floors: fl, seed: 400 + i, lit: true, shop: false, D: 12 });
    b.position.set(Math.cos(a) * d, -(4 + 3 * 5) + (hash(i, 65) - 0.5) * 6 - 2, Math.sin(a) * d); b.lookAt(0, b.position.y, 0); g.add(b); around.push(b);
    const roof = box(b.userData.o.w + 0.2, 0.3, 12, '#b8603a', 0, b.userData.H + 0.6, -6, 0.02); b.add(roof); }
  { const ch = new THREE.Group(); ch.position.set(-40, -18, -130); g.add(ch); ch.add(box(5, 40, 5, '#d8c4a0', 0, 20, 0, 0.04)); const sp = outline(mesh(new THREE.ConeGeometry(3.8, 7, 4), toonMat('#8a4a3a')), 0.04); sp.position.y = 43.5; sp.rotation.y = PI / 4; ch.add(sp);
    const dome = outline(mesh(new THREE.SphereGeometry(8, 24, 12, 0, PI * 2, 0, PI / 2), toonMat('#9aa8b0')), 0.04); dome.position.set(18, 16, 6); ch.add(dome); ch.add(cylM(8.2, 8.2, 16, '#d8c4a0', 18, 8, 6, 0.04, 24)); }
  const setLit = (k) => { for (const b of around) b.userData.front.emissiveIntensity = 1.5 * k; };
  setLit(0);
  const at = (t) => { clothes.forEach((c, i) => { c.rotation.x = 0.18 * Math.sin(t * 1.7 + i) + 0.12; c.rotation.z = 0.05 * Math.sin(t * 2.3 + i * 2); }); };
  return { group: g, at, setLit, seat: [0, 1.07, edge], edge, W, D };
}

// ---------------------------------------------------------------- the wall clock (tick-tock: the omen of chapters 1, 2 and 9)
// wallClock(o): a wooden pendulum clock, its face at local z = 0.09 facing +z, its centre at y = 0. userData.at(t, o): the
// second hand jumps every second (o.speed multiplies the time: a time-lapse spins the hands), the pendulum swings.
export function wallClock(o = {}) {
  const g = new THREE.Group(), r = o.r ?? 0.3, wood = o.wood || '#6a3e22';
  g.add(rbox(r * 2.5, r * 4.6, 0.16, 0.06, wood, 0, -r * 1.2, 0, 0.008));
  const face = mesh(new THREE.CircleGeometry(r, 40), toonMat('#ffffff', { map: tex(256, 256, (c, W) => { c.fillStyle = '#f6efdc'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = '#c8a050'; c.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * PI * 2; c.lineWidth = i % 5 ? 2 : 5; c.strokeStyle = '#2a2420'; c.beginPath(); c.moveTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); c.lineTo(128 + Math.sin(a) * (i % 5 ? 104 : 96), 128 - Math.cos(a) * (i % 5 ? 104 : 96)); c.stroke(); }
    const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; letter(c, R[i], 128 + Math.sin(a) * 76, 130 - Math.cos(a) * 76, 22, '#2a2420', SERIF, 700); } }) }), { cast: false });
  face.position.z = 0.085; g.add(face);
  const rim = mesh(new THREE.TorusGeometry(r, r * 0.08, 8, 40), toonMat('#c8a050')); rim.position.z = 0.085; g.add(outline(rim, 0.004));
  const hand = (len, w, col) => { const p = new THREE.Group(); p.position.z = 0.1; const m = mesh(new THREE.BoxGeometry(w, len, 0.012), toonMat(col), { cast: false }); m.position.y = len / 2 - len * 0.12; p.add(m); g.add(p); return p; };
  const hH = hand(r * 0.55, r * 0.09, '#1a1410'), hM = hand(r * 0.82, r * 0.06, '#1a1410'), hS = hand(r * 0.9, r * 0.025, '#c8302a'); hS.position.z = 0.108;
  g.add(ball(r * 0.06, '#c8a050', 0, 0, 0.115, 0.002));
  const win = mesh(new THREE.PlaneGeometry(r * 1.6, r * 2.3), toonMat('#3a2a1c'), { cast: false }); win.position.set(0, -r * 2.35, 0.082); g.add(win);
  const pend = new THREE.Group(); pend.position.set(0, -r * 1.25, 0.095); g.add(pend);
  const rod = mesh(new THREE.BoxGeometry(r * 0.05, r * 1.9, 0.01), toonMat('#c8a050'), { cast: false }); rod.position.y = -r * 0.95; pend.add(rod);
  const bob = mesh(new THREE.CircleGeometry(r * 0.26, 20), toonMat('#e8c060'), { cast: false }); bob.position.set(0, -r * 1.9, 0.006); pend.add(outline(bob, 0.003));
  const glass = mesh(new THREE.PlaneGeometry(r * 1.6, r * 2.3), new THREE.MeshBasicMaterial({ color: '#d8e8f0', transparent: true, opacity: 0.12, depthWrite: false }), { cast: false }); glass.position.set(0, -r * 2.35, 0.13); g.add(glass);
  const top = outline(mesh(new THREE.ConeGeometry(r * 1.5, r * 0.5, 4), toonMat(wood)), 0.006); top.rotation.y = PI / 4; top.scale.z = 0.12; top.position.set(0, r * 1.15, 0); g.add(top);
  g.userData = { hH, hM, hS, pend, at(t, oo = {}) { const T = (oo.t0 ?? 36000 + 19 * 3600 + 47 * 60) + t * (oo.speed ?? 1), s = Math.floor(T), fr = T - s, kick = fr < 0.12 ? Math.sin(fr / 0.12 * PI) * 0.06 : 0;
    hS.rotation.z = -((s % 60) / 60 * PI * 2 + kick); hM.rotation.z = -((T / 60) % 60) / 60 * PI * 2; hH.rotation.z = -((T / 3600) % 12) / 12 * PI * 2;
    pend.rotation.z = 0.22 * Math.sin(PI * T); return fr; } };
  g.userData.tick = (t) => g.userData.at(t);
  return g;
}

// ---------------------------------------------------------------- the dining room (the family dinner of chapters 1, 2 and 9)
// diningRoom(root, o): K.room 6.4 x 5 with the window on the back wall (z = -2.5) looking out to the night street, a table
// for six (top at y = 0.76) with the cloth, the dinner and candles, the pendant lamp, a sideboard with photos and the wall
// clock on the right wall; o.xmas adds the tree, garlands and a red runner. Outside the window: the facade, so the camera can
// look in from the street (z < -2.6). Returns { group, room, table: { x, z, y }, seats: [[x, z, yaw] x6], clock, xmas,
// win: { x, y, z }, at(t) }. o.open: the walls left open (default ['front']; [] closes the room so the camera can look at +z);
// o.muntins: false removes the window cross (for shots through the glass)
export function diningRoom(root, o = {}) {
  const g = new THREE.Group(); root.add(g); const w = 6.4, d = 5, h = 2.85;
  const room = K.room({ w, d, h, wall: 'wallpaper', wallColor: o.wall || '#e8d8b0', floor: 'boards', floorColor: '#8a5a38', window: { wall: 'back', x: -1.2, y: 1.45, w: 1.4, h: 1.5, view: 'night', light: 1.2, curtains: '#a83a32', muntins: o.muntins }, door: { wall: 'left', x: 1.2 }, wainscot: { color: '#8a5a38' }, seed: 31, open: o.open });
  g.add(room.group);
  if (o.open && !o.open.includes('front')) K.wallDecor(room.decor('front'), { w, h, frames: 2, seed: 35 });
  K.wallDecor(room.decor('back'), { w, h, frames: 3, avoid: [[-2.0, 0.6, -0.4, 2.3]], seed: 33 });
  const T = { x: 0, z: 0.1, y: 0.76 }, P = [];
  // table and chairs
  P.push(part(G_BOX, [T.x, T.y - 0.03, T.z], [0, 0, 0], [2.5, 0.06, 1.15], '#7a4a2a'));
  for (const [dx, dz] of [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]]) P.push(part(G_BOX, [T.x + dx, T.y / 2 - 0.03, T.z + dz], [0, 0, 0], [0.08, T.y - 0.06, 0.08], '#6a3e22'));
  const seats = [[-0.75, -0.95, 0], [0.75, -0.95, 0], [-1.65, 0.1, PI / 2], [1.65, 0.1, -PI / 2], [-0.75, 1.15, PI], [0.75, 1.15, PI]];
  for (const [x, z, yaw] of seats) { const f = V(Math.sin(yaw), 0, Math.cos(yaw)); P.push(part(G_BOX, [x, 0.46, z], [0, yaw, 0], [0.48, 0.06, 0.46], '#7a4a2a'), part(G_BOX, [x - f.x * 0.22, 0.85, z - f.z * 0.22], [0, yaw, 0], [0.46, 0.72, 0.05], '#7a4a2a'));
    for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) { const rx = a * Math.cos(yaw) + b * Math.sin(yaw), rz = -a * Math.sin(yaw) + b * Math.cos(yaw); P.push(part(G_BOX, [x + rx, 0.22, z + rz], [0, 0, 0], [0.05, 0.44, 0.05], '#6a3e22')); } }
  // sideboard with photos, a plant
  P.push(part(G_BOX, [1.6, 0.45, -2.25], [0, 0, 0], [1.8, 0.9, 0.45], '#6a3e22'), part(G_BOX, [1.6, 0.91, -2.25], [0, 0, 0], [1.9, 0.04, 0.5], '#5a3018'));
  for (let i = 0; i < 3; i++) P.push(part(G_BOX, [1.0 + i * 0.55, 1.08, -2.3], [-0.15, 0, 0], [0.26, 0.32, 0.03], '#c8a050'));
  P.push(part(G_CYL, [-2.8, 0.25, -2.0], [0, 0, 0], [0.2, 0.5, 0.2], '#b8603a'));
  for (let j = 0; j < 6; j++) P.push(part(G_BALL, [-2.8 + (hash(j, 1) - 0.5) * 0.4, 0.75 + 0.4 * hash(j, 2), -2.0 + (hash(j, 3) - 0.5) * 0.3], [0, 0, 0], 0.18, '#3a7a3a'));
  g.add(merged(P, 0.007));
  for (const [x, z] of [[-0.6, -0.1], [0.6, -0.1]]) { }
  const cloth = outline(mesh(new THREE.BoxGeometry(2.7, 0.02, 1.35), toonMat(o.xmas ? '#f4f0e6' : '#f4f0e6')), 0.006); cloth.position.set(T.x, T.y + 0.01, T.z); g.add(cloth);
  const runner = mesh(new THREE.BoxGeometry(2.72, 0.022, 0.4), toonMat('#b82a2a')); runner.position.set(T.x, T.y + 0.012, T.z); g.add(runner);
  // the dinner: plates, glasses, a roast, bread, a bottle, candles
  const D = [];
  for (const [x, z] of seats.map(([x, z]) => [x * 0.62, T.z + (z - T.z) * 0.5])) { D.push(part(G_CYL, [x, T.y + 0.03, z], [0, 0, 0], [0.16, 0.015, 0.16], '#ffffff'), part(G_CYL, [x, T.y + 0.04, z], [0, 0, 0], [0.11, 0.01, 0.11], '#e8d8b0'));
    D.push(part(G_CYL, [x + 0.2, T.y + 0.1, z - 0.06], [0, 0, 0], [0.035, 0.16, 0.035], '#d8e8f0')); }
  D.push(part(G_CYL, [0, T.y + 0.05, T.z], [0, 0, 0], [0.32, 0.04, 0.32], '#f4f4f0'), part(G_BALL, [0, T.y + 0.14, T.z], [0, 0, 0], [0.22, 0.12, 0.15], '#c8783a'));
  for (const s of [-1, 1]) D.push(part(G_BALL, [s * 0.18, T.y + 0.13, T.z + 0.06], [0, 0, 0], [0.06, 0.05, 0.05], '#d8904a'));
  D.push(part(G_BOX, [-0.7, T.y + 0.07, T.z + 0.05], [0, 0.4, 0], [0.4, 0.1, 0.16], '#d8a050'), part(G_CYL, [0.55, T.y + 0.18, T.z + 0.02], [0, 0, 0], [0.045, 0.34, 0.045], '#2a4a2a'), part(G_CYL, [0.55, T.y + 0.39, T.z + 0.02], [0, 0, 0], [0.015, 0.08, 0.015], '#2a4a2a'));
  for (const x of [-0.35, 0.3]) D.push(part(G_CYL, [x, T.y + 0.04, T.z - 0.12], [0, 0, 0], [0.05, 0.04, 0.05], '#c8a050'), part(G_CYL, [x, T.y + 0.16, T.z - 0.12], [0, 0, 0], [0.018, 0.22, 0.018], '#f4f0e0'));
  g.add(merged(D, 0.004));
  const flames = [-0.35, 0.3].map((x) => { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex('glow'), color: '#ffb040', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); f.position.set(x, T.y + 0.31, T.z - 0.12); f.scale.set(0.07, 0.11, 1); g.add(f); return f; });
  // the pendant lamp over the table, a warm interior
  const lamp = K.lamp(g, { kind: 'pendant', x: T.x, y: 2.05, z: T.z, shade: '#e8c070', power: 6, light: { intensity: 3.2, distance: 8 } });
  // the wall clock on the right wall, facing -x
  const clock = wallClock({ r: 0.22 }); clock.position.set(w / 2 - 0.01, 1.95, -0.6); clock.rotation.y = -PI / 2; g.add(clock);
  // Christmas: the tree in the corner, a garland over the window
  const xmas = new THREE.Group(); g.add(xmas); xmas.visible = !!o.xmas;
  { const tr = new THREE.Group(); tr.position.set(-2.6, 0, 1.6); xmas.add(tr); tr.add(cylM(0.06, 0.08, 0.4, '#5a3a24', 0, 0.2, 0, 0.004, 8)); tr.add(cylM(0.22, 0.26, 0.3, '#b82a2a', 0, 0.15, 0, 0.004, 12));
    for (let i = 0; i < 4; i++) { const c = outline(mesh(new THREE.ConeGeometry(0.65 - i * 0.14, 0.62, 12), toonMat('#2e6a3a')), 0.008); c.position.y = 0.6 + i * 0.36; tr.add(c); }
    const st = mesh(new THREE.OctahedronGeometry(0.1), K.emissive('#ffd43b', 1.5)); st.position.y = 2.05; tr.add(st);
    for (let i = 0; i < 18; i++) { const a = i * 2.4, y = 0.45 + (i / 18) * 1.4, rr = (0.62 - (y - 0.45) * 0.36); const b = mesh(new THREE.SphereGeometry(0.035, 8, 6), K.emissive(['#ff3a3a', '#ffd43b', '#3ab0ff', '#f4f4f0'][i % 4], 1.6), { cast: false }); b.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); tr.add(b); } }
  for (let i = 0; i < 14; i++) { const x = -2.0 + i * 0.123, y = 2.35 - 0.12 * Math.sin(i / 13 * PI); const b = ball(0.05, i % 3 ? '#2e6a3a' : '#c8302a', x, y, -2.42, 0.003, 8); xmas.add(b); }
  // outside: the facade round the window (the camera can look in from the street)
  const ext = new THREE.Group(); g.add(ext); const fcol = '#e3b49a';
  const fT = tex(512, 512, (c, W) => { c.fillStyle = fcol; c.fillRect(0, 0, W, W); for (let i = 0; i < 2500; i++) { c.fillStyle = hash(i, 71) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(60,30,10,0.07)'; c.fillRect(hash(i, 72) * W, hash(i, 73) * W, 4, 3); } });
  for (const [x, y, ww, hh] of [[-4.5, 1.6, 5.2, 5.6], [2.8, 1.6, 6.6, 5.6], [-1.2, 3.8, 1.4, 1.2], [-1.2, -0.6, 1.4, 1.2]]) { const pnl = mesh(new THREE.PlaneGeometry(ww, hh), toonMat('#ffffff', { map: fT }), { cast: false }); pnl.position.set(x, y, -d / 2 - 0.14); pnl.rotation.y = PI; ext.add(pnl); }
  ext.add(box(1.75, 0.08, 0.35, '#f4efe4', -1.2, 0.62, -d / 2 - 0.25, 0.006));
  for (const s of [-1, 1]) { const sh = box(0.75, 1.6, 0.04, '#3e6e4e', -1.2 + s * 1.12, 1.45, -d / 2 - 0.2, 0.006); sh.rotation.y = s * 0.5; ext.add(sh); }
  for (let j = 0; j < 4; j++) ext.add(ball(0.09, j % 2 ? '#4a8a3a' : '#e8304a', -1.5 + j * 0.2, 0.78, -d / 2 - 0.3, 0.004, 8));
  const at = (t) => { flames.forEach((f, i) => { const k = 1 + 0.15 * Math.sin(t * 13 + i * 2) + 0.08 * Math.sin(t * 29 + i); f.scale.set(0.07 * k, 0.12 * k, 1); }); clock.userData.at(t); };
  return { group: g, room, table: T, seats, clock, xmas, lamp, ext, win: { x: -1.2, y: 1.45, z: -d / 2 }, at, w, d, h };
}
