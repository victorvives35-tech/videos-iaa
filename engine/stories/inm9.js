// «¿Qué pasaría si fueras inmortal?» — capítulo 9: El final (16:9). Hasta los agujeros negros mueren: pierden energía muy
// despacio (la radiación de Hawking). Uno como el Sol tarda un 1 seguido de 67 ceros en evaporarse; los más grandes, un gúgol
// de años (más que átomos hay en el universo). El último se evapora con un destello y llega la muerte térmica: ni luz, ni
// calor, ni movimiento. Y ahí sigues tú, solo, para siempre; intentas recordar tu primer día (el autobús, el hospital, la
// Navidad) y ya no puedes. Con tiempo infinito, hasta lo más improbable pasa (cinco dados que salen seis): un nuevo Big Bang.
// Todo vuelve a empezar: galaxias, la Tierra, la ciudad, un lunes... y el autobús. Final: la azotea y la cena de Navidad con
// toda tu familia viva; el reloj de pared; vivir para siempre no es tener todo el tiempo del mundo, es sobrevivir al mundo.
// Every chapter shares engine/stories/inm_kit.js (the protagonist, the family, the cosmos, the city, the cards).
import * as THREE from 'three';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline } from '../toon.js';
import * as IK from './inm_kit.js';

const { V, PI, hash, sstep, pulse, clamp01, lerp, smooth, box, cylM, ball, rbox, tex, letter, stroked, FONT, SERIF, MONO, part, merged } = IK;
// shot.js places sx for a 9:16 frame (tan * 0.5625); this chapter is 16:9, so a wanted screen x is mapped back
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK;
const TAN = (fov) => Math.tan(fov * PI / 360);
const E3 = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const BACK = (x) => { x = clamp01(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_BALL = new THREE.SphereGeometry(1, 12, 9);
// C1 cubic through keys [[t, v0, v1, ...], ...] (velocity continuous, at rest on the first and the last key)
function herm(t, keys) {
  const n = keys.length; if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let i = 0; while (i < n - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], h = b[0] - a[0], u = (t - a[0]) / h;
  const tan = (j) => (j === 0 || j === n - 1 ? keys[j].slice(1).map(() => 0) : keys[j].slice(1).map((v, k) => (keys[j + 1][k + 1] - keys[j - 1][k + 1]) / (keys[j + 1][0] - keys[j - 1][0])));
  const m0 = tan(i), m1 = tan(i + 1), u2 = u * u, u3 = u2 * u;
  return a.slice(1).map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m0[k] + (-2 * u3 + 3 * u2) * b[k + 1] + (u3 - u2) * h * m1[k]);
}

// ---------------------------------------------------------------- small toon drawings (the polaroids of your first day)
const INK = '#1a1a1a';
function tHead(c, x, y, r, o = {}) {
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(3, r * 0.13);
  if (o.bun) { c.fillStyle = o.hair; c.beginPath(); c.arc(x, y - r * 1.02, r * 0.38, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = o.skin || '#f3d9c0'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
  if (o.hair) { c.fillStyle = o.hair; c.beginPath(); c.arc(x, y - r * 0.12, r * 1.03, PI * 1.08, PI * 1.92); c.quadraticCurveTo(x, y - r * 0.55, x - r * 0.98, y - r * 0.4); c.fill(); c.stroke();
    if (o.messy) for (let i = 0; i < 4; i++) { const a = PI * (1.2 + i * 0.2); c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r - 4); c.lineTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3 - 6); c.lineTo(x + Math.cos(a + 0.12) * r, y + Math.sin(a + 0.12) * r - 2); c.fill(); c.stroke(); } }
  if (o.beard) { c.fillStyle = o.beard; c.beginPath(); c.arc(x, y + r * 0.2, r * 0.82, 0.15, PI - 0.15); c.fill(); }
  c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.34, y + r * 0.02, r * 0.11, 0, 7); c.fill(); }
  if (o.glasses) { c.lineWidth = Math.max(2, r * 0.07); for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.34, y + r * 0.02, r * 0.22, 0, 7); c.stroke(); } }
  c.lineWidth = Math.max(2.5, r * 0.1); c.beginPath();
  if (o.mouth === 'o') { c.fillStyle = '#7a2a2a'; c.ellipse(x, y + r * 0.5, r * 0.15, r * 0.2, 0, 0, 7); c.fill(); c.stroke(); }
  else { c.fillStyle = '#7a2a2a'; c.moveTo(x - r * 0.38, y + r * 0.3); c.quadraticCurveTo(x, y + r * 0.85, x + r * 0.38, y + r * 0.3); c.closePath(); c.fill(); c.stroke(); }
  if (o.cheeks !== false) { c.fillStyle = 'rgba(255,110,110,0.35)'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.58, y + r * 0.3, r * 0.14, 0, 7); c.fill(); } }
}
function tBody(c, x, y, w, h, col) { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(x - w / 2, y, w, h, Math.min(w, h) * 0.35); c.fill(); c.stroke(); }
function tStar(c, x, y, r, rot = 0) { c.fillStyle = '#ffd43b'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * PI / 5 - PI / 2, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); }
const PHOTO = {
  bus(c, W) {
    const g = c.createLinearGradient(0, 0, 0, W); g.addColorStop(0, '#5aa8e8'); g.addColorStop(0.55, '#cfe8f8'); c.fillStyle = g; c.fillRect(0, 0, W, W);
    const BC = ['#e8a878', '#f0d090', '#d88a6a', '#e8c0a0', '#c8a080'];
    for (let i = 0; i < 6; i++) { const x = -12 + i * 66, h = 150 + 50 * hash(i, 3); c.fillStyle = BC[i % 5]; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(x, 210 - h, 64, h); c.strokeRect(x, 210 - h, 64, h);
      for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) { const wy = 210 - h + 16 + r * 34; if (wy > 186) continue; c.fillStyle = '#3a5a7a'; c.fillRect(x + 10 + k * 26, wy, 16, 22); c.fillStyle = '#ffffff'; c.fillRect(x + 6 + k * 26, wy + 22, 24, 4); } }
    c.fillStyle = '#6a6a72'; c.fillRect(0, 210, W, W - 210); c.fillStyle = '#c8c2b4'; c.fillRect(0, 204, W, 10);
    c.fillStyle = '#f4f4f0'; for (let i = 0; i < 5; i++) c.fillRect(238 + i * 22, 300, 14, 52);
    // the bus (red, 27), driving to the right
    c.lineJoin = 'round'; c.fillStyle = '#d8302a'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(14, 176, 222, 116, 22); c.fill(); c.stroke();
    c.fillStyle = '#2e3e52'; c.beginPath(); c.roundRect(26, 190, 196, 44, 8); c.fill(); c.stroke(); c.lineWidth = 3; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(26 + i * 39, 190); c.lineTo(26 + i * 39, 234); c.stroke(); }
    c.fillStyle = '#f4f0e6'; c.fillRect(18, 262, 214, 10); c.fillStyle = '#120a04'; c.fillRect(160, 180, 64, 8); c.fillStyle = '#ffb020'; c.font = `900 22px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('27', 120, 251);
    c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(230, 276, 9, 0, 7); c.fill(); c.stroke();
    for (const x of [62, 192]) { c.fillStyle = INK; c.beginPath(); c.arc(x, 294, 22, 0, 7); c.fill(); c.fillStyle = '#9a9aa2'; c.beginPath(); c.arc(x, 294, 9, 0, 7); c.fill(); }
    // you, flying off with stars
    c.save(); c.translate(292, 132); c.rotate(-0.7); tBody(c, 0, 4, 44, 50, '#d8302a'); c.fillStyle = '#3a5a9a'; c.fillRect(-16, 52, 13, 30); c.fillRect(4, 52, 13, 30); c.strokeRect(-16, 52, 13, 30); c.strokeRect(4, 52, 13, 30); tHead(c, 0, -22, 30, { hair: '#3a2418', messy: true, mouth: 'o' }); c.restore();
    for (let i = 0; i < 4; i++) tStar(c, 262 + 50 * Math.cos(i * 1.6), 86 + 34 * Math.sin(i * 1.6), 11, i);
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(236 - i * 6, 150 + i * 12); c.lineTo(206 - i * 8, 168 + i * 14); c.stroke(); }
  },
  hosp(c, W) {
    c.fillStyle = '#d2ece6'; c.fillRect(0, 0, W, W); c.fillStyle = '#9ac8c4'; c.fillRect(0, 196, W, 24); c.fillStyle = '#b8cad0'; c.fillRect(0, 220, W, W - 220);
    c.strokeStyle = 'rgba(80,110,120,0.35)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 44, 220); c.lineTo(i * 44 - 30, W); c.stroke(); }
    // the X-ray on its lightbox
    c.fillStyle = '#e8eef0'; c.strokeStyle = INK; c.lineWidth = 4; c.fillRect(150, 24, 96, 120); c.strokeRect(150, 24, 96, 120); c.fillStyle = '#0a1420'; c.fillRect(158, 32, 80, 104);
    c.strokeStyle = '#e8f4ff'; c.lineWidth = 4; c.beginPath(); c.arc(198, 52, 13, 0, 7); c.stroke(); c.beginPath(); c.moveTo(198, 66); c.lineTo(198, 118); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(198, 76 + i * 10, 18 - i * 2, 4, 0, 0.2, PI - 0.2); c.stroke(); }
    // the bed and you on it
    c.fillStyle = '#f4f4f0'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.roundRect(118, 236, 170, 30, 8); c.fill(); c.stroke(); c.fillStyle = '#8a9aa8'; c.fillRect(128, 266, 8, 50); c.fillRect(270, 266, 8, 50);
    tBody(c, 204, 176, 56, 64, '#d8302a'); tHead(c, 204, 146, 34, { hair: '#3a2418', messy: true });
    // two doctors, open-mouthed
    for (const [x, hair, gl, beard] of [[68, '#5a3a24', true, null], [326, '#2a1a12', false, '#4a3a2a']]) { tBody(c, x, 196, 70, 100, '#f8f8f8'); c.strokeStyle = '#3a6ac8'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 14, 204); c.quadraticCurveTo(x, 236, x + 14, 204); c.stroke();
      tHead(c, x, 160, 40, { hair, glasses: gl, beard, mouth: 'o' }); }
  },
  xmas(c, W) {
    c.fillStyle = '#e8c890'; c.fillRect(0, 0, W, W); c.fillStyle = 'rgba(180,120,60,0.18)'; for (let x = 0; x < W; x += 28) c.fillRect(x, 0, 10, W);
    c.fillStyle = '#16244a'; c.strokeStyle = '#8a5a38'; c.lineWidth = 8; c.fillRect(24, 28, 108, 110); c.strokeRect(24, 28, 108, 110);
    c.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(30 + 96 * hash(i, 1), 34 + 98 * hash(i, 2), 2.5, 0, 7); c.fill(); }
    for (let i = 0; i < 12; i++) { c.fillStyle = i % 3 ? '#2e6a3a' : '#c8302a'; c.beginPath(); c.arc(16 + i * 12, 22 + 6 * Math.sin(i), 7, 0, 7); c.fill(); }
    // the tree
    c.strokeStyle = INK; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.fillStyle = '#2e6a3a'; c.beginPath(); c.moveTo(310, 46 + i * 50); c.lineTo(352, 136 + i * 54); c.lineTo(268, 136 + i * 54); c.closePath(); c.fill(); c.stroke(); }
    tStar(c, 310, 46, 16); for (let i = 0; i < 12; i++) { c.fillStyle = ['#ff3a3a', '#ffd43b', '#3ab0ff', '#ffffff'][i % 4]; c.beginPath(); c.arc(284 + 52 * hash(i, 5), 96 + 140 * hash(i, 6), 5, 0, 7); c.fill(); }
    // the family behind the table: abuela, madre, you, padre
    const F = [[62, '#d8d2c8', { bun: true, hair: '#d8d2c8', glasses: true }, '#8a4a8a'], [134, '#6a3a22', {}, '#3a8a6a'], [206, '#3a2418', { messy: true }, '#d8302a'], [276, '#2a1a12', { beard: '#3a2a1a' }, '#3a5aa8']];
    for (const [x, hair, o, top] of F) { tBody(c, x, 214, 62, 60, top); tHead(c, x, 186, 34, { hair, ...o }); }
    c.fillStyle = '#f8f4ec'; c.strokeStyle = INK; c.lineWidth = 4; c.fillRect(0, 252, W, 100); c.strokeRect(-4, 252, W + 8, 100); c.fillStyle = '#b82a2a'; c.fillRect(0, 262, W, 18);
    c.fillStyle = '#c8783a'; c.beginPath(); c.ellipse(176, 256, 46, 22, 0, 0, 7); c.fill(); c.stroke();
    for (const x of [96, 256]) { c.fillStyle = '#f4f0e0'; c.fillRect(x - 5, 216, 10, 36); c.strokeRect(x - 5, 216, 10, 36); c.fillStyle = '#ffb040'; c.beginPath(); c.ellipse(x, 208, 6, 10, 0, 0, 7); c.fill(); }
  },
};

export async function build(ctx) {
  const { scene, tl } = ctx;
  const NAMES = ['city', 'bh', 'num', 'atom', 'void', 'cos', 'roof', 'din'];
  const O = {}; NAMES.forEach((k, i) => { O[k] = V(i * 4000, 0, 0); });
  const G = {}; for (const k of NAMES) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  Object.assign(O, { cityLapse: O.city, bhSun: O.bh, bhPop: O.bh, voidBang: O.void });
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, reach, headW, front, handOf, place, walkPath, holdIn } = P;
  const fx = IK.fxPool(scene, 900, 4), spr = fx.spr, light = fx.light;
  const wT = (text, n = 0, after = 0) => IK.wordT(tl, text, n, after);
  const CT = {}; for (const q of tl.cues) if (q.name === 'cam') CT[q.arg.replace('!', '')] = q.t; CT.END = tl.duration;
  // framings for the 16:9 frame (sx = the wanted screen x)
  const A = (T, o = {}) => S.aim(T, { ...o, sx: SX(o.sx ?? 0.5) });
  const AF = (Pp, T, o = {}) => S.aimFrom(Pp, T, { ...o, sx: SX(o.sx ?? 0.5) });
  const dirAt = (fr, sx, sy) => { const p = V(...fr.pos), f = V(...fr.look).sub(p).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), th = TAN(fr.fov ?? 40);
    return f.addScaledVector(r, (sx - 0.5) * 2 * th * 16 / 9).addScaledVector(u, (0.5 - sy) * 2 * th).normalize(); };
  const spot = (fr, sx, sy, d) => V(...fr.pos).addScaledVector(dirAt(fr, sx, sy), d);
  const camFn = (f, meta = {}) => ({ fn: (u, c) => f(c.t, u, c), meta: { move: 'path', size: 'ws', ...meta } });
  const val = (x, t) => (typeof x === 'function' ? x(t) : x);

  // ---------------------------------------------------------------- cast
  const you = IK.makeYou(ctx, 'gastada'), youH = IK.makeYou(ctx, 'hoy');
  const fam = IK.makeFamily(ctx);
  const driver = IK.makePerson(ctx, 'conductor'), vecina = IK.makePerson(ctx, 'vecina'), nino = IK.makePerson(ctx, 'nino'), vecino = IK.makePerson(ctx, 'vecino');
  const everyone = [you, youH, ...Object.values(fam), driver, vecina, nino, vecino];

  // ---------------------------------------------------------------- skies: day sky, space (the stars switched off), the void
  const sky = K.sky(scene, {}); sky.visible = false;
  const tlClouds = IK.clouds(scene, { n: 14, r: 160, y: 70, size: 10 }); tlClouds.visible = false;
  const space = IK.spaceSky(scene, { seed: 93, stars: 2600, nebula: ['#3a1a6a', '#1a3a7a', '#6a1a4a', '#14506a'] }); space.visible = false;
  const voidT = tex(64, 1024, (c, W, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141634'); g.addColorStop(0.3, '#1e2250'); g.addColorStop(0.47, '#30285c'); g.addColorStop(0.53, '#2c2452'); g.addColorStop(0.72, '#1c1636'); g.addColorStop(1, '#100c20'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  const voidSky = new THREE.Mesh(new THREE.SphereGeometry(1250, 32, 24), new THREE.MeshBasicMaterial({ map: voidT, side: THREE.BackSide, fog: false, depthWrite: false }));
  voidSky.renderOrder = -10; voidSky.frustumCulled = false; voidSky.onBeforeRender = (r, s, cam) => { voidSky.position.copy(cam.position); voidSky.updateMatrixWorld(); }; voidSky.visible = false; scene.add(voidSky);
  const skyOf = (top, mid, hor, clouds = false) => () => { sky.visible = true; space.visible = false; voidSky.visible = false; tlClouds.visible = clouds; sky.setColors(top, mid, hor); };
  const spaceOn = () => { sky.visible = false; space.visible = true; voidSky.visible = false; tlClouds.visible = false; };
  const voidOn = () => { sky.visible = false; space.visible = false; voidSky.visible = true; tlClouds.visible = false; };
  const indoor = () => { sky.visible = false; space.visible = false; voidSky.visible = false; tlClouds.visible = false; };
  // the low sun of the rooftop (as in chapter 1)
  const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: IK.spriteTex('glow'), color: '#ffd08a', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); sunDisc.visible = false; scene.add(sunDisc);
  const sunCoreS = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 40, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), color: '#ffe8b0', fog: false, depthWrite: false, transparent: true, toneMapped: false }));
  sunCoreS.visible = false; scene.add(sunCoreS);
  const sunAt = (p, s = 30, col = '#ffb060', core = '#fff0c0') => { sunDisc.visible = true; sunDisc.position.copy(p); sunDisc.scale.setScalar(s * 5); sunDisc.material.color.set(col); sunCoreS.visible = true; sunCoreS.position.copy(p); sunCoreS.scale.setScalar(s); sunCoreS.material.color.set(core); };

  // screen-size labels (a dark pill with a pointer), as in chapter 7
  const labelTex = (txt, col) => tex(640, 176, (c, W) => { c.font = `900 66px ${FONT}`; const w = Math.min(W - 24, c.measureText(txt).width + 76), x0 = (W - w) / 2;
    c.lineJoin = 'round'; c.fillStyle = '#111111'; c.beginPath(); c.moveTo(W / 2 - 22, 118); c.lineTo(W / 2, 160); c.lineTo(W / 2 + 22, 118); c.closePath(); c.fill(); c.strokeStyle = col; c.lineWidth = 7; c.stroke();
    c.beginPath(); c.roundRect(x0, 10, w, 110, 30); c.fill(); c.lineWidth = 8; c.stroke(); letter(c, txt, W / 2, 68, 62, col); });
  const labels = [];
  const label = (txt, col = '#ffd43b') => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(txt, col), sizeAttenuation: false, depthTest: false, depthWrite: false, transparent: true, fog: false }));
    s.center.set(0.5, 16 / 176); s.renderOrder = 40; s.visible = false; scene.add(s); labels.push(s); return s; };
  const show = (s, Pw, h = 0.07, fov = 40, k = 1) => { const kk = clamp01(k); s.visible = kk > 0.01; if (!s.visible) return; const sz = h * 2 * TAN(fov) * (0.6 + 0.4 * E3(kk));
    s.position.copy(Pw); s.scale.set(sz * 640 / 176, sz, 1); s.material.opacity = Math.min(1, kk * 1.6); };
  const lb = { sol: label('EL SOL', '#ffd43b'), bhs: label('MISMA MASA', '#ff9a5a') };

  // ================================================================ BH: the black holes of the last era (almost no stars left)
  const bhBig = IK.blackHole({ size: 4, tilt: 0.24, spin: 1 }); G.bh.add(bhBig);
  const bhNeb = IK.nebula(G.bh, { pos: [120, 60, -900], size: 1100, colors: ['#4a2a8a', '#22348a', '#7a2a5a'], seed: 21, op: 0.3 });
  void bhNeb;
  // «uno como el Sol»: the Sun, an equals sign, a little black hole of the same mass
  const CMP = V(0, 0, 900);
  const solS = IK.sun({ kind: 'normal', r: 3.2 }); solS.position.copy(CMP).add(V(-9.5, 0, 0)); G.bh.add(solS);
  const bhSmall = IK.blackHole({ size: 0.7, tilt: 0.32, spin: 1.8 }); bhSmall.position.copy(CMP).add(V(9.5, 0, 0)); G.bh.add(bhSmall);
  const eqSign = new THREE.Group(); eqSign.position.copy(CMP); G.bh.add(eqSign);
  for (const y of [0.42, -0.42]) { const bar = outline(mesh(new THREE.BoxGeometry(2.6, 0.5, 0.3), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), { cast: false }), 0.05); bar.position.y = y; eqSign.add(bar); }
  const solPL = new THREE.PointLight('#ffe0a0', 0, 0, 0); G.bh.add(solPL);

  // ================================================================ NUM: «un 1 seguido de 67 ceros» (a line that overflows) and the gúgol wall
  const DS = 2.2; // digit scale (a zero is ~3 m tall: you sit on top of the 1)
  const zeroGeo = new THREE.TorusGeometry(0.36, 0.115, 10, 32), zeroM = toonMat('#fff0c8', { emissive: new THREE.Color('#6a5a2a') });
  const mkZero = () => { const g = new THREE.Group(); const m = outline(mesh(zeroGeo, zeroM, { cast: false }), 0.02); m.scale.set(1, 1.42, 1); g.add(m); g.scale.setScalar(DS); return g; };
  const mkOne = () => { const g = new THREE.Group(), col = '#ffc83a'; g.add(box(0.3, 1.5, 0.3, col, 0, 0, 0, 0.02)); const fl = box(0.42, 0.2, 0.28, col, -0.17, 0.6, 0, 0.02); fl.rotation.z = 0.62; g.add(fl);
    g.add(box(0.7, 0.17, 0.32, col, 0, -0.68, 0, 0.02)); g.scale.setScalar(DS); return g; };
  const ONE_TOP = 0.75 * DS; // the top of the 1 (local y; the digits are centred on y = 0)
  const lineOne = mkOne(); G.num.add(lineOne);
  const NZ = 67, ZX = (k) => 2.45 + 2.05 * k;
  const lineZeros = Array.from({ length: NZ }, (_, k) => { const z = mkZero(); z.position.set(ZX(k), 0, 0); G.num.add(z); return z; });
  const tZero = (k) => 9.84 + 2.68 * Math.pow((k + 1) / NZ, 0.72); // the zeros are written faster and faster
  // the wall: 101 digits in rows of 34 (the 1 at the top left), the biggest black hole behind
  const WX = 400, WCOL = 34, WSP = 2.05, WROW = 3.5;
  const wallPos = (i) => V(WX + (i % WCOL - (WCOL - 1) / 2) * WSP, WROW - Math.floor(i / WCOL) * WROW, 0);
  const wallDigits = Array.from({ length: 101 }, (_, i) => { const d = i ? mkZero() : mkOne(); d.position.copy(wallPos(i)); G.num.add(d); return d; });
  const tWall = (i) => (i === 0 ? 14.5 : 14.86 + 1.42 * Math.pow(i / 100, 0.85));
  const bhHuge = IK.blackHole({ size: 30, tilt: 0.2, spin: 0.5 }); bhHuge.position.set(WX + 6, 34, -300); G.num.add(bhHuge);
  const numNeb = IK.nebula(G.num, { pos: [200, 80, -900], size: 1200, colors: ['#5a2a8a', '#22448a', '#8a2a4a'], seed: 41, op: 0.32 }); void numNeb;

  // ================================================================ ATOM: one atom in your hand, then the atoms of the whole universe
  const ringGeo = new THREE.TorusGeometry(0.42, 0.012, 6, 40);
  const mkAtom = (s = 1, seed = 0) => { const g = new THREE.Group(); const nP = [];
    for (let i = 0; i < 7; i++) { const a = i * 2.4, b = (hash(i, seed + 1) - 0.5) * 2.4; nP.push(part(G_BALL, [Math.cos(a) * Math.cos(b) * 0.075, Math.sin(b) * 0.075, Math.sin(a) * Math.cos(b) * 0.075], [0, 0, 0], 0.07, i % 2 ? '#ff5a4a' : '#4a8aff')); }
    g.add(merged(nP, 0.006)); const rings = [];
    for (let k = 0; k < 3; k++) { const r = new THREE.Group(); r.rotation.set(k * 1.05 + 0.4, k * 0.9, k * 0.6); g.add(r); const spin = new THREE.Group(); r.add(spin);
      spin.add(mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#9ad8ff', transparent: true, opacity: 0.7 }), { cast: false })); spin.add(ball(0.035, '#d8f4ff', 0.42, 0, 0, 0.004, 8)); rings.push(spin); }
    g.userData.rings = rings; g.scale.setScalar(s); return g; };
  const handAtom = mkAtom(0.55, 3); G.atom.add(handAtom);
  const ATOMS = []; for (let i = 0; i < 70; i++) { const a = hash(i, 301) * PI * 2, e = (hash(i, 302) - 0.5) * 1.6, d = 1.6 + 26 * Math.pow(hash(i, 303), 1.4);
    const p = V(Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d * 0.7 + 1.3, Math.sin(a) * Math.cos(e) * d);
    if (p.z > 0.5 && Math.abs(p.x) < 2.5 && Math.abs(p.y - 1.3) < 2.2) p.x += 3.5 * Math.sign(p.x || 1); // keep the camera's way back clear
    const at = mkAtom(0.6 + 0.9 * hash(i, 304), i); at.position.copy(p); G.atom.add(at); ATOMS.push(at); }
  { // far atoms: instanced nuclei and rings
    const n = 700, nuc = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 10, 8), toonMat('#ff7a5a'), n), rg = new THREE.InstancedMesh(new THREE.TorusGeometry(0.45, 0.02, 5, 24), new THREE.MeshBasicMaterial({ color: '#8ac8ff' }), n);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) { const a = hash(i, 311) * PI * 2, el = (hash(i, 312) - 0.5) * 2.2, d = 28 + 140 * Math.pow(hash(i, 313), 0.8), s = 1 + 2.5 * hash(i, 314);
      const p = V(Math.cos(a) * Math.cos(el) * d, Math.sin(el) * d * 0.6, Math.sin(a) * Math.cos(el) * d);
      m4.compose(p, q.identity(), V(s, s, s)); nuc.setMatrixAt(i, m4); m4.compose(p, q.setFromEuler(e.set(hash(i, 315) * 3, hash(i, 316) * 3, 0)), V(s, s, s)); rg.setMatrixAt(i, m4); }
    nuc.frustumCulled = false; rg.frustumCulled = false; G.atom.add(nuc); G.atom.add(rg); }
  const atomDust = IK.cosmicDust(G.atom, { center: [0, 0, 0], size: [600, 300, 600], n: 4000, cols: ['#ffb8a0', '#a8d0ff', '#ffffff'], s: 0.9, speed: 0.002, op: 0.7 });
  void atomDust;
  const atomNeb = IK.nebula(G.atom, { pos: [0, 40, -700], size: 1300, colors: ['#3a3aa8', '#a83a8a', '#2a8aa8'], seed: 9, op: 0.3 }); void atomNeb;

  // ================================================================ VOID: the heat death (gradient, faint dust; you rim-lit)
  const voidDust = IK.cosmicDust(G.void, { center: [0, 1.5, 0], size: [36, 16, 36], n: 650, cols: ['#c8d0ff', '#ffd8c0', '#e0c8ff'], s: 0.06, speed: 0.01, op: 0.55 });
  voidDust.userData.tick = null;
  const SEAT = 0.62; // the invisible seat in the void (you sit on nothing at the origin)
  const HV = [0, 1.42, 0]; // your head there (local)
  // the flatline of the universe (heat3): a glowing ECG trace with the last beats, then flat
  const ECG = { N: 700, x0: -46, x1: 46, z: -40, y: 0 };
  const ECG_PTS = [[-1, 0], [-0.55, 0], [-0.45, 0.12], [-0.35, 0], [-0.12, 0], [-0.06, -0.16], [0, 1], [0.07, -0.38], [0.14, 0], [0.4, 0], [0.55, 0.2], [0.7, 0], [1, 0]];
  const BEATS = [[-27, 1.9, 2.6], [-16.5, 1.15, 2.4], [-8, 0.45, 2.2]];
  const ecgY = (x) => { let y = 0; for (const [x0, h, w] of BEATS) { const d = (x - x0) / w; if (d <= -1 || d >= 1) continue; for (let i = 0; i < ECG_PTS.length - 1; i++) { const [a, ya] = ECG_PTS[i], [b, yb] = ECG_PTS[i + 1]; if (d >= a && d <= b) { y += h * (ya + (yb - ya) * (d - a) / (b - a)); break; } } } return y; };
  const ecgGeo = new THREE.BufferGeometry(); { const pos = [], idx = [], wd = 0.09;
    for (let i = 0; i <= ECG.N; i++) { const x = ECG.x0 + (ECG.x1 - ECG.x0) * i / ECG.N, y = ecgY(x), x2 = x + 0.05, dy = (ecgY(x2) - y) / 0.05, l = Math.hypot(1, dy), nx = -dy / l, ny = 1 / l;
      pos.push(x + nx * wd, y + ny * wd, 0, x - nx * wd, y - ny * wd, 0); if (i < ECG.N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    ecgGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ecgGeo.setIndex(idx); }
  const ecg = new THREE.Mesh(ecgGeo, new THREE.MeshBasicMaterial({ color: '#7affa8', toneMapped: false, side: THREE.DoubleSide, fog: false })); ecg.position.set(0, ECG.y, ECG.z); ecg.frustumCulled = false; G.void.add(ecg);
  const ecgHead = (t) => lerp(-40, 14, clamp01((t - 32.1) / 2.55));
  // polaroids of your first day (the bus, the hospital, the Christmas dinner)
  const polaroid = (kind, cap) => { const g = new THREE.Group();
    const frame = mesh(new THREE.PlaneGeometry(0.86, 1.02), toonMat('#fbf8f0'), { cast: false }); g.add(outline(frame, 0.008));
    const ph = mesh(new THREE.PlaneGeometry(0.74, 0.74), new THREE.MeshBasicMaterial({ map: tex(384, 384, (c, W) => PHOTO[kind](c, W)), toneMapped: false }), { cast: false }); ph.position.set(0, 0.08, 0.004); g.add(ph);
    const capM = mesh(new THREE.PlaneGeometry(0.74, 0.16), new THREE.MeshBasicMaterial({ map: tex(384, 84, (c, W, H) => { c.font = `italic 700 40px ${SERIF}`; c.fillStyle = '#2a3a7a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(cap, W / 2, H / 2 + 2); }), transparent: true }), { cast: false });
    capM.position.set(0, -0.4, 0.004); g.add(capM);
    const blank = mesh(new THREE.PlaneGeometry(0.75, 0.75), new THREE.MeshBasicMaterial({ color: '#fbf8f0', transparent: true, opacity: 0, toneMapped: false }), { cast: false }); blank.position.set(0, 0.08, 0.006); g.add(blank);
    const back = mesh(new THREE.PlaneGeometry(0.86, 1.02), toonMat('#e8e4d8'), { cast: false }); back.rotation.y = PI; back.position.z = -0.002; g.add(back);
    g.userData = { blank, ph, capM }; scene.add(g); return g; }; // world positions (W3): a child of the scene, not of G.void
  const polas = [polaroid('bus', 'Día 1: el bus'), polaroid('hosp', 'El hospital'), polaroid('xmas', 'Navidad')];
  const POLA = [[-1.95, 1.72, 0.95, 0.42, 0.06], [0, 2.9, 1.15, 0, -0.05], [1.95, 1.72, 0.95, -0.42, 0.05]]; // x, y, z, yaw, roll
  // chalk equations in the air (the physicists' idea): revealed as they are «written»
  const chalk = (txt, w = 2.4, size = 96) => { const d = IK.dyn(768, 240); const m = mesh(new THREE.PlaneGeometry(w, w * 240 / 768), new THREE.MeshBasicMaterial({ map: d.tex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }), { cast: false });
    m.userData = { set: (k) => { const q = Math.round(clamp01(k) * 24); d.draw(txt + q, (c, W, H) => { c.clearRect(0, 0, W, H); if (!q) return; c.save(); c.beginPath(); c.rect(0, 0, W * q / 24, H); c.clip();
      c.font = `italic 700 ${size}px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(200,220,255,0.9)'; c.shadowBlur = 18; c.fillStyle = '#f6f2e6'; c.fillText(txt, W / 2, H / 2); c.shadowBlur = 0;
      c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(0,0,0,${0.25 + 0.5 * hash(i, 7)})`; c.fillRect(hash(i, 8) * W, hash(i, 9) * H, 3 + 5 * hash(i, 10), 2); } c.restore(); }); } };
    m.userData.set(0); scene.add(m); return m; };
  const eqs = [chalk('S = k · ln W', 2.6, 92), chalk('P > 0', 1.6, 110), chalk('t → ∞', 2.2, 120)];
  const EQ = [[-0.6, 2.75, 2.6], [0.9, 0.85, 3.3], [0.2, 1.85, 4.6]];
  const SPARK = V(0.6, 1.9, 34); // the spark of the next universe, far ahead of you (local)
  // five dice: they all come up six
  const pipT = (n) => tex(128, 128, (c) => { c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#c8c0b0'; c.lineWidth = 8; c.strokeRect(4, 4, 120, 120);
    const PP = { 1: [[64, 64]], 2: [[36, 36], [92, 92]], 3: [[32, 32], [64, 64], [96, 96]], 4: [[36, 36], [92, 36], [36, 92], [92, 92]], 5: [[32, 32], [96, 32], [64, 64], [32, 96], [96, 96]], 6: [[38, 30], [90, 30], [38, 64], [90, 64], [38, 98], [90, 98]] };
    c.fillStyle = n === 1 ? '#d8302a' : '#1a1a1a'; for (const [x, y] of PP[n]) { c.beginPath(); c.arc(x, y, n === 1 ? 17 : 12, 0, 7); c.fill(); } });
  const dieMats = [3, 4, 2, 5, 6, 1].map((n) => toonMat('#ffffff', { map: pipT(n) }));
  const dieGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
  const dice = Array.from({ length: 5 }, () => { const d = outline(new THREE.Mesh(dieGeo, dieMats), 0.008); d.visible = false; scene.add(d); return d; });

  // ================================================================ COS: a new universe (galaxies spin up) and the new Earth
  const gals = [IK.galaxy({ kind: 'espiral', r: 26, tilt: 0.9, spin: 0.4, seed: 17 }), IK.galaxy({ kind: 'espiral', r: 40, tilt: 0.5, spin: 0.3, seed: 23, arms: 2 }), IK.galaxy({ kind: 'andromeda', r: 34, spin: 0.3 })];
  const GALP = [[-8, -4, -70], [70, 18, -230], [-90, 30, -320]];
  gals.forEach((g, i) => { g.position.set(...GALP[i]); g.userData.tick = null; G.cos.add(g); });
  const cosNeb = IK.nebula(G.cos, { pos: [0, 0, -500], size: 1000, colors: ['#ff5aa0', '#5a7aff', '#ffb03a', '#3ad8c8'], seed: 13, op: 0.5 });
  const EARTH = V(0, 0, 2600);
  const earth = IK.planet({ kind: 'earth', tex: 'hoy', r: 6, face: 0, spin: 0, sunDir: [-1, 0.35, 0.5] }); earth.position.copy(EARTH); earth.userData.tick = null; G.cos.add(earth);
  const moon = IK.planet({ kind: 'moon', r: 1.6, spin: 0 }); moon.position.copy(EARTH).add(V(16, 5, -14)); moon.userData.tick = null; G.cos.add(moon);

  // ================================================================ CITY: the same street as chapter 1 (seed 4), another Monday
  const city = IK.city(G.city, { seed: 4, lit: true }); const C = city.C;
  const bus = IK.bus(); G.city.add(bus);
  // a street LED panel by the crossing: «LUNES»
  const ledT = IK.dyn(512, 200); ledT.draw('lunes', (c, W, H) => { c.fillStyle = '#120a04'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffb020'; c.font = `900 92px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LUNES', W / 2, 66);
    c.fillStyle = '#5ad8ff'; c.font = `900 56px ${MONO}`; c.fillText('08:14   17°C', W / 2, 152); c.fillStyle = 'rgba(0,0,0,0.5)'; for (let x = 0; x < W; x += 6) c.fillRect(x, 0, 2, H); for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 2); });
  const LED = [-2.35, -6.15];
  const panel = new THREE.Group(); panel.position.set(LED[0], C.walkY, LED[1]); G.city.add(panel);
  { panel.add(cylM(0.06, 0.07, 2.6, '#3a4a4a', 0, 1.3, 0, 0.008, 10)); panel.add(box(1.5, 0.66, 0.16, '#2a3a3a', 0, 2.75, 0, 0.012));
    const scr = mesh(new THREE.PlaneGeometry(1.36, 0.53), K.emissive('#ffffff', 1.25, { map: ledT.tex }), { cast: false }); scr.position.set(0, 2.75, 0.085); panel.add(scr); }
  // your phone
  const phoneP = new THREE.Group(); { phoneP.add(rbox(0.09, 0.17, 0.012, 0.012, '#1a1a1e', 0, 0, 0, 0.003)); const s = mesh(new THREE.PlaneGeometry(0.08, 0.155), new THREE.MeshBasicMaterial({ color: '#6a8ad8', toneMapped: false }), { cast: false }); s.position.z = 0.007; phoneP.add(s); }
  phoneP.visible = false; scene.add(phoneP);

  // ================================================================ ROOFTOP (sunset) and the DINING ROOM (Christmas, the whole family alive)
  const roof = IK.rooftop(G.roof, {});
  const din = IK.diningRoom(G.din, { open: [], muntins: false, xmas: true });
  const glasses = Array.from({ length: 6 }, () => { const g = new THREE.Group(); g.add(cylM(0.035, 0.022, 0.09, '#f0f4f8', 0, 0.1, 0, 0.003, 10)); g.add(cylM(0.028, 0.028, 0.04, '#b8202a', 0, 0.085, 0, 0, 10)); g.add(cylM(0.006, 0.006, 0.08, '#e8eef2', 0, 0.02, 0, 0.002, 6)); g.add(cylM(0.03, 0.03, 0.008, '#e8eef2', 0, -0.02, 0, 0.002, 10)); g.visible = false; scene.add(g); return g; });

  // ---------------------------------------------------------------- helpers
  // you floating: the body turns about its middle (C = local centre of the body), o.rx/ry/rz the turn, the rest goes to guy()
  function floatYou(c0, t, set, Cc, o = {}) {
    const { rx = 0, ry = 0, rz = 0, ...g } = o;
    guy(c0, t, set, 0, 0, { ...g, y: 0, yaw: 0 });
    const r = c0.root; r.rotation.order = 'YXZ'; r.rotation.set(val(rx, t), val(ry, t), val(rz, t));
    const s = r.scale.x, off = V(0, 0.95 * s, 0).applyEuler(r.rotation);
    r.position.copy(W3(set, Cc[0], Cc[1], Cc[2])).sub(off); r.updateMatrixWorld(true);
  }
  // you sitting on nothing in the void
  const sitVoid = (t, o = {}, set = 'void') => guy(you, t, set, o.x ?? 0, o.z ?? 0, { y: P.seatY(you, o.seat ?? SEAT) + 0.02 * Math.sin(t * 1.1), sit: 1, ...o });
  // Hawking radiation: motes leaving the horizon (C world centre, R radius); o.n, o.reach, o.size, o.life, o.hot (0..1 bluer, faster)
  const hawk = (Cw, R, t, o = {}) => { const n = o.n ?? 40, life = o.life ?? 2.4, hot = o.hot ?? 0;
    for (let i = 0; i < n; i++) { const cyc = t / life + hash(i, 71), ph = cyc % 1, gen = Math.floor(cyc);
      const th = hash(i * 13 + gen, 72) * PI * 2, z = hash(i * 7 + gen, 73) * 2 - 1, s = Math.sqrt(1 - z * z), d = V(Math.cos(th) * s, z * 0.85, Math.sin(th) * s).normalize();
      const r = R * (1.03 + ph * (o.reach ?? 2.6)), col = hot > 0.5 ? (i % 2 ? '#cfe8ff' : '#ffffff') : ['#9ad8ff', '#ffd890', '#ffffff', '#ffb07a'][i % 4];
      spr(i % 3 ? 'glow' : 'spark', Cw.clone().addScaledVector(d, r), (o.size ?? 0.5) * (1 - ph * 0.5), { add: true, col, op: Math.sin(PI * Math.min(1, ph * 1.4)) * 0.95, fog: false, rot: i + t }); } };
  const motes = (C0, t, n, sx, sy, sz, col, size, speed = 0.3, kind = 'dust', op = 0.5) => { for (let i = 0; i < n; i++) { const u = ((t * speed * (0.6 + 0.8 * hash(i, 3)) + hash(i, 4)) % 1);
    spr(kind, C0.clone().add(V((hash(i, 5) - 0.5) * sx + (u - 0.5) * sx * 0.6, (hash(i, 6) - 0.5) * sy + Math.sin(t + i) * 0.1, (hash(i, 7) - 0.5) * sz)), size * (0.6 + 0.6 * hash(i, 8)), { op: op * Math.sin(PI * u), col, rot: i + t * 0.3, fog: false }); } };
  const rimGlow = (c0, k = 1, col = '#9ab8ff') => { const H = headW(c0); spr('glow', H.clone().add(V(0, -0.55, 0)), 2.6 * k, { add: true, col, op: 0.16 * k, fog: false }); };

  // word times (absolute seconds)
  const T = { mueren: wT('mueren'), pierden: wT('Pierden'), despacio: wT('despacio'), radiacion: wT('radiación'), sol: wT('Sol'), tardaria: wT('tardaría'), uno1: wT('1'), n67: wT('67'), ceros: wT('ceros'), evap: wT('evaporarse'),
    grandes: wT('grandes'), uno2: wT('1', 1), n100: wT('100'), gugol: wT('gúgol'), todos: wT('todos'), atomos: wT('átomos'), universo: wT('universo'), final: wT('final'), ultimo: wT('último'), evapora: wT('evapora'), destello: wT('destello'),
    nada: wT('nada'), luz: wT('luz'), calor: wT('calor'), movimiento: wT('movimiento'), muerte: wT('muerte'), termica: wT('térmica'), sigues: wT('sigues'), tu: wT('tú'), solo: wT('Solo'), oscuridad: wT('oscuridad'), siempre: wT('siempre'),
    recordar: wT('recordar'), dia: wT('día'), autobus: wT('autobús'), hospital: wT('hospital'), navidad: wT('Navidad'), recuerdas: wT('recuerdas'), nada2: wT('nada', 1), fisicos: wT('físicos'), especulan: wT('especulan'), infinito: wT('infinito'),
    improbable: wT('improbable'), pasando: wT('pasando'), nuevo: wT('nuevo'), big: wT('Big'), eternidad: wT('eternidad'), empezar: wT('empezar'), lunes: wT('lunes'), otra: wT('otra'), atropella: wT('atropella'), autobus2: wT('autobús', 1),
    piensalo: wT('piénsalo'), vivir: wT('vivir'), tiempo2: wT('tiempo', 0, 60), sobrevivir: wT('sobrevivir'), mundo2: wT('mundo', 1), quiza2: wT('Quizá', 1), valiosa: wT('valiosa'), acaba: wT('acaba') };
  const SUN_CUT = T.uno1 - 0.14; // inside sun!: the Sun and the little black hole, then the number
  const LOOP_CUT = T.eternidad - 0.05; // inside loop!: the galaxies, then the Earth
  const LOOP3_CUT = T.otra - 0.16; // inside loop3: the LED panel «LUNES», then the bus
  const END4_CUT = T.valiosa - 0.05; // inside end4: the clock, then your smile

  // ================================================================ framings that place things (set-local)
  // c9!: you float in the left third, the black hole fills the right two thirds
  const FR_C9 = [AF([-9.6, 2.2, 36.5], [0.6, 0.4, 0], { sx: 0.63, sy: 0.47, fov: 42 }), AF([-10.6, 1.5, 33.6], [0.2, 0.3, 0], { sx: 0.64, sy: 0.47, fov: 42 })];
  const YC9 = spot(FR_C9[1], 0.24, 0.56, 7.0).sub(V(0, 0.55, 0)).toArray();
  // c9b: a medium shot of you, the black hole far behind on the right
  const C9B_P = V(-23, 3.2, 30.5);
  const FR_C9B0 = AF(C9B_P.toArray(), [0, 0, 0], { sx: 0.74, sy: 0.42, fov: 36 });
  const YC9B = spot(FR_C9B0, 0.33, 0.47, 2.6).sub(V(0, 0.62, 0)).toArray();
  const HC9B = V(YC9B[0], YC9B[1] + 0.62, YC9B[2]);
  // pop!: the last black hole, you watching from the left
  const FR_POP = [AF([-16, 3.5, 44], [1.2, 0, 0], { sx: 0.6, sy: 0.46, fov: 40 }), AF([-10.5, 2.2, 30], [0.6, 0, 0], { sx: 0.62, sy: 0.46, fov: 40 })];
  const YPOP = spot(FR_POP[1], 0.26, 0.55, 6.2).sub(V(0, 0.55, 0)).toArray();
  const HPOP = V(YPOP[0], YPOP[1] + 0.6, YPOP[2]);

  // ================================================================ shots
  const shots = {
    // ---------------------------------------------------------------- «Hasta los agujeros negros mueren»: the black hole, its glow leaking away; you watch
    c9: { set: 'bh',
      cam: S.cams('bh', [S.move(FR_C9[0], FR_C9[1], { ease: 'io' })]),
      act(c) { const t = c.t, tm = T.mueren; bhBig.visible = true; bhBig.position.set(0, 0, 0); bhBig.scale.setScalar(1); bhBig.userData.setOp(1);
        const BW = W3('bh', 0, 0, 0); hawk(BW, 4, t, { n: 54, size: 0.9, reach: 3.2, life: 2.6 });
        if (t > tm - 0.05) { const a = clamp01((t - tm + 0.05) / 0.9); spr('ring', BW, 9 + 40 * a, { add: true, col: '#ffd8a0', op: 0.6 * (1 - a), fog: false }); bhBig.userData.setOp(1 - 0.25 * Math.sin(PI * a)); }
        floatYou(you, t, 'bh', YC9, { expr: [[0, 'neutral'], [tm + 0.05, 'shock'], [tm + 0.7, 'sad']], at: BW, pose: [[0, 'idle'], [tm, 'open', { dur: 0.3 }]], react: [[tm + 0.02, 'flinch']],
          rx: (tt) => 0.08 * Math.sin(tt * 0.8), ry: (tt) => -0.55 + 0.05 * Math.sin(tt * 0.6), rz: (tt) => 0.1 * Math.sin(tt * 0.7 + 1) });
        light(headW(you).add(V(2, 0.5, -2)), '#ffb070', 3.2, 9); rimGlow(you, 0.8);
        c.focus = headW(you); } },
    // «Pierden energía, muy despacio:»: one mote crawls out of the black hole towards you; you follow it with your eyes and yawn
    c9b: { set: 'bh',
      cam: S.cams('bh', [S.truck(null, FR_C9B0, 0.3, { ease: 'io' })]),
      act(c) { const t = c.t, td = T.despacio; bhBig.visible = true; bhBig.position.set(0, 0, 0); bhBig.scale.setScalar(1); bhBig.userData.setOp(0.92);
        const BW = W3('bh', 0, 0, 0); hawk(BW, 4, t, { n: 30, size: 0.8, reach: 2.4, life: 3.4 });
        const u = clamp01((t - CT.c9b + 0.4) / 3.0), MP = BW.clone().lerp(W3('bh', HC9B.x + 0.9, HC9B.y + 0.25, HC9B.z - 1.3), E3(u) * 0.97);
        spr('glow', MP, 0.42, { add: true, col: '#bfe4ff', op: 0.95, fog: false }); spr('spark', MP, 0.22, { add: true, col: '#ffffff', op: 0.9, fog: false, rot: t * 2 });
        floatYou(you, t, 'bh', YC9B, { expr: [[0, 'neutral'], [td - 0.05, 'bored'], [td + 0.75, 'tired']], at: MP, mouth: [[0, 0], [td - 0.05, 0.9, { dur: 0.25 }], [td + 0.6, 0, { dur: 0.3 }]],
          pose: [[0, 'idle'], [CT.c9b + 0.5, 'think', { dur: 0.6 }]], headRoll: [[0, 0], [td, -0.12, { dur: 0.4 }], [td + 0.8, 0, { dur: 0.5 }]],
          rx: 0.05, ry: (tt) => 0.62 + 0.04 * Math.sin(tt * 0.7), rz: (tt) => 0.06 * Math.sin(tt * 0.8) });
        rimGlow(you, 0.6); c.focus = headW(you); } },
    // «es la radiación de Hawking»: at the very edge, pairs of sparks: one falls in, one escapes past the camera
    c9c: { set: 'bh',
      cam: S.cams('bh', [S.move(AF([2.6, 2.4, 12.5], [4.6, 0.6, 0], { sx: 0.42, sy: 0.5, fov: 40 }), AF([1.4, 1.2, 10.6], [4.4, 0.3, 0], { sx: 0.44, sy: 0.5, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t; bhBig.visible = true; bhBig.position.set(0, 0, 0); bhBig.scale.setScalar(1); bhBig.userData.setOp(1);
        const BW = W3('bh', 0, 0, 0), cp = V(2.0, 1.8, 11.5), f = cp.clone().negate().normalize(), rt = f.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(f);
        for (let i = 0; i < 16; i++) { const cyc = (t - CT.c9c) / 1.3 + hash(i, 81), ph = cyc % 1, gen = Math.floor(cyc), a = -1.0 + 2.0 * hash(i * 5 + gen, 82);
          const rim = BW.clone().addScaledVector(rt, Math.cos(a) * 4.15).addScaledVector(up, Math.sin(a) * 4.15);
          const inw = rim.clone().lerp(BW, E3(ph) * 0.35), out = rim.clone().addScaledVector(rt, Math.cos(a) * ph * 5).addScaledVector(up, Math.sin(a) * ph * 5).addScaledVector(f, -ph * 6);
          const op = Math.sin(PI * Math.min(1, ph * 1.3));
          spr('glow', inw, 0.45 * (1 - ph), { add: true, col: '#5a8aff', op: op * 0.9, fog: false }); spr('glow', out, 0.55 + 0.6 * ph, { add: true, col: '#ffcf8a', op, fog: false });
          spr('spark', out, 0.3 + 0.4 * ph, { add: true, col: '#ffffff', op: op * 0.8, fog: false, rot: t + i });
          if (ph < 0.12) spr('ring', rim, 0.6 + 3 * ph, { add: true, col: '#ffffff', op: (1 - ph / 0.12) * 0.7, fog: false }); }
        c.focus = W3('bh', 4.2, 0.3, 0); } },
    // ---------------------------------------------------------------- «Uno como el Sol...» (a black hole with the Sun's mass) | the 1 and its 67 zeros, written faster and faster until they overflow
    sun: { set: (c) => (c.t < SUN_CUT ? 'bhSun' : 'num'),
      cam: S.cams('bhSun', [{ t1: SUN_CUT, ...S.move(A([CMP.x + 9.5, 0.3, CMP.z], { yaw: -0.18, pitch: 0.05, d: 17, sx: 0.5, sy: 0.47, fov: 40 }), A([CMP.x - 0.5, 0.2, CMP.z], { yaw: 0.06, pitch: 0.03, d: 23, sx: 0.5, sy: 0.47, fov: 40 }), { ease: 'io' }) },
        { set: 'num', cut: true, ...camFn((t) => { const [xc, d, yl] = herm(t, [[SUN_CUT, 1.6, 9.2, 2.2], [10.3, 3.0, 9.8, 2.0], [11.45, 13.5, 13, 1.4], [12.55, 20.5, 38, 0.6], [13.2, 21, 41, 0.5]]);
          return { pos: [xc - 0.2 * d, yl + 0.16 * d, d], look: [xc, yl, 0], fov: 40 }; }, { size: 'ws', move: 'truck' }) }]),
      act(c) { const t = c.t;
        if (t < SUN_CUT) { const ks = E3((t - T.sol + 0.25) / 0.45), kb = E3((t - CT.sun) / 0.4), ke = BACK((t - T.tardaria + 0.25) / 0.35);
          solS.visible = ks > 0.01; solS.scale.setScalar(Math.max(0.01, ks)); bhSmall.visible = true; bhSmall.scale.setScalar(Math.max(0.01, kb)); eqSign.visible = ke > 0.01; eqSign.scale.setScalar(Math.max(0.01, ke));
          solPL.position.copy(solS.position); solPL.intensity = 0;
          hawk(W3('bhSun', bhSmall.position.x, 0, bhSmall.position.z), 0.7, t, { n: 16, size: 0.35, reach: 3, life: 2 });
          show(lb.sol, W3('bhSun', solS.position.x, 4.6, solS.position.z), 0.065, 40, sstep(T.sol, T.sol + 0.25, t));
          show(lb.bhs, W3('bhSun', bhSmall.position.x, 2.2, bhSmall.position.z), 0.065, 40, sstep(T.tardaria, T.tardaria + 0.25, t));
          c.focus = W3('bhSun', CMP.x + 4, 0, CMP.z); return; }
        // the number: you sit on the 1; the zeros pop in faster and faster
        const kOne = BACK((t - T.uno1 + 0.1) / 0.3); lineOne.visible = true; lineOne.scale.setScalar(DS * Math.max(0.01, kOne)); lineOne.position.set(0, 0, 0);
        let tip = ZX(0); lineZeros.forEach((z, k) => { const a = t - tZero(k); z.visible = a > 0; if (a > 0) { z.scale.setScalar(DS * BACK(a / 0.16)); tip = ZX(k); } });
        const nW = lineZeros.filter((z) => z.visible).length;
        if (nW > 0 && nW < NZ) { const W = W3('num', tip + 1.3, 0.6, 0.4); spr('spark', W, 1.1, { add: true, col: '#fff2b0', op: 0.95, fog: false, rot: t * 9 }); spr('glow', W, 2.0, { add: true, col: '#ffd060', op: 0.6, fog: false }); }
        if (kOne > 0.02 && t < T.uno1 + 0.5) spr('ring', W3('num', 0, 0, 0.5), 1 + 5 * clamp01((t - T.uno1) / 0.5), { add: true, col: '#ffd060', op: 0.8 * (1 - clamp01((t - T.uno1) / 0.5)), fog: false });
        const TIP = W3('num', tip, 0, 0);
        guy(you, t, 'num', 0, 0.08, { y: P.seatY(you, ONE_TOP + 0.05), sit: 1, yaw: 0.35, expr: [[0, 'neutral'], [T.n67 - 0.1, 'shock'], [T.evap, 'tired']], at: [[0, 'cam'], [T.uno1 + 0.3, TIP]],
          pose: [[0, 'idle'], [T.uno1 - 0.15, 'present', { dur: 0.3 }], [T.n67, 'open', { dur: 0.25 }], [T.evap + 0.1, 'shrug', { dur: 0.4 }]], react: [[T.n67 - 0.05, 'take']] });
        rimGlow(you, 0.5, '#ffd8a0'); c.focus = t < 10.4 ? headW(you) : W3('num', Math.min(tip, 20), 0, 0); } },
    // ---------------------------------------------------------------- «Los más grandes, un 1 seguido de 100 ceros»: the giant black hole, then a wall of zeros fills the sky in front of it
    big: { set: 'num',
      cam: S.cams('num', [{ t1: 14.42, ...S.move({ pos: [WX + 2, -6, 34], look: [WX + 6, 30, -300], fov: 42 }, { pos: [WX - 4, -3.5, 32], look: [WX + 3, 24, -300], fov: 42 }, { ease: 'io' }) },
        S.move({ pos: [WX - 4, -3.5, 32], look: [WX + 3, 24, -300], fov: 42 }, { pos: [WX - 13, 2.5, 34], look: [WX - 10, -0.5, 0], fov: 42 }, { ease: 'io' })]),
      act(c) { const t = c.t; bhHuge.visible = true; const g = E3((t - CT.big) / 0.9); bhHuge.scale.setScalar(0.45 + 0.55 * g);
        hawk(bhHuge.getWorldPosition(V()), 30 * (0.45 + 0.55 * g), t, { n: 30, size: 4, reach: 1.6, life: 3 });
        wallDigits.forEach((d, i) => { const a = t - tWall(i); d.visible = a > 0; if (a > 0) d.scale.setScalar(DS * BACK(a / 0.16)); });
        const n = wallDigits.filter((d) => d.visible).length; if (n > 0 && n < 101) { const W = W3('num', ...wallPos(n).toArray()).add(V(-1.2, 0, 0.6)); spr('spark', W, 1.2, { add: true, col: '#fff2b0', op: 0.95, fog: false, rot: t * 9 }); }
        c.focus = t < 14.4 ? bhHuge.getWorldPosition(V()) : W3('num', WX - 10, 0, 0); } },
    // «un gúgol de años»: from below, you float in front of the wall, looking up at it
    big2: { set: 'num',
      cam: S.cams('num', [S.move(A([WX - 9.5, -6.9, 13], { yaw: 1.95, pitch: -0.38, d: 3.4, sx: 0.32, sy: 0.5, fov: 46 }), A([WX - 9.5, -6.9, 13], { yaw: 1.8, pitch: -0.44, d: 3.1, sx: 0.32, sy: 0.5, fov: 46 }), { ease: 'io' })]),
      act(c) { const t = c.t; bhHuge.visible = true; bhHuge.scale.setScalar(1); wallDigits.forEach((d) => { d.visible = true; d.scale.setScalar(DS); });
        hawk(bhHuge.getWorldPosition(V()), 30, t, { n: 24, size: 4, reach: 1.6, life: 3 });
        floatYou(you, t, 'num', [WX - 9.5, -7.6, 13], { expr: [[0, 'shock'], [T.gugol + 0.35, 'happy']], mouth: [[0, 0.5], [T.gugol + 0.3, 0.2]], at: W3('num', WX - 6, 2, 0), headPitch: -0.25,
          pose: [[0, 'open'], [T.gugol + 0.2, 'shrug', { dur: 0.35 }]], react: [[T.gugol + 0.05, 'take']], rx: -0.1, ry: (tt) => 0.4 + 0.05 * Math.sin(tt), rz: (tt) => 0.06 * Math.sin(tt * 0.9) });
        rimGlow(you, 0.6, '#ffd8a0'); c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Un número mayor que todos los átomos del universo»: an atom in your palm, then the camera flies back through all of them
    big3: { set: 'atom',
      cam: S.cams('atom', [camFn((t) => { const L = Math.log, [ld, yaw, pit, sy] = herm(t, [[CT.big3, L(2.5), 0.22, 0.08, 0.5], [T.todos - 0.15, L(2.8), 0.18, 0.06, 0.5], [T.todos + 0.25, L(3.6), 0.17, 0.07, 0.5], [T.universo + 0.1, L(30), 0.12, 0.18, 0.5], [CT.pop, L(42), 0.08, 0.2, 0.5]]), d = Math.exp(ld); // log distance: no dip before the pull-back
        const fr = A([0.25, 1.2, 0], { d, yaw, pitch: pit, sx: lerp(0.56, 0.5, clamp01(d / 10)), sy, fov: 42 }); return { pos: fr.pos, look: fr.look, fov: 42 }; }, { move: 'pull', size: 'mcu' })]),
      act(c) { const t = c.t; floatYou(you, t, 'atom', [-0.35, 0.55, 0], { expr: [[0, 'happy'], [T.todos, 'shock']], at: [[0, handAtom], [T.todos + 0.2, 'cam']], pose: 'present', react: [[T.atomos, 'take']],
          rx: 0.04, ry: (tt) => 0.35 + 0.05 * Math.sin(tt), rz: (tt) => 0.05 * Math.sin(tt * 0.8) });
        const hp = handOf(you, -1); place(handAtom, hp.clone().add(V(0.02, 0.26 + 0.03 * Math.sin(t * 2.2), 0.05)), t * 0.4);
        const sp = (g, k) => g.userData.rings.forEach((r, i) => { r.rotation.z = t * (2.2 + i * 0.7) * k + i; }); sp(handAtom, 1.6); ATOMS.forEach((a, i) => sp(a, 0.8 + 0.4 * hash(i, 5)));
        spr('glow', handAtom.position, 0.6, { add: true, col: '#8ad8ff', op: 0.5, fog: false });
        rimGlow(you, 0.6); c.focus = t < T.todos ? handAtom.position : headW(you); } },
    // ---------------------------------------------------------------- «Y al final, el último agujero negro se evapora...»: it shrinks faster and faster and burns hotter, to a white point
    pop: { set: 'bhPop',
      cam: S.cams('bhPop', [S.move(FR_POP[0], FR_POP[1], { ease: 'io' })]),
      act(c) { const t = c.t, u = clamp01((t - CT.pop) / (T.evapora + 0.3 - CT.pop)), m = Math.pow(1 - u * 0.985, 1 / 3), BW = W3('bhPop', 0, 0, 0);
        bhBig.visible = true; bhBig.position.set(0, 0, 0); bhBig.scale.setScalar(m); bhBig.userData.setOp(clamp01(1.1 - u * 1.2));
        hawk(BW, 4 * m, t, { n: Math.round(30 + 50 * u), size: 0.9 * (0.4 + 0.6 * m), reach: 2.8, life: lerp(2.6, 0.7, u), hot: u });
        const hot = sstep(0.55, 1, u); spr('glow', BW, 3 + 14 * hot, { add: true, col: '#e8f2ff', op: hot, fog: false }); light(BW, '#cfe0ff', 8 * hot, 60, 1);
        floatYou(you, t, 'bhPop', YPOP, { expr: [[0, 'sad'], [T.ultimo, 'neutral'], [T.evapora - 0.1, 'shock']], at: BW, pose: [[0, 'idle'], [T.evapora - 0.2, 'cower', { dur: 0.35 }]],
          rx: (tt) => 0.06 * Math.sin(tt * 0.7), ry: (tt) => -0.62 + 0.04 * Math.sin(tt * 0.5), rz: (tt) => 0.08 * Math.sin(tt * 0.6 + 2) });
        rimGlow(you, 0.7); c.focus = headW(you); } },
    // «...con un último destello»: the white point flares and is gone; you shield your eyes, then lower your arms in the dark
    pop2: { set: 'bhPop',
      cam: S.cams('bhPop', [S.push(null, A(HPOP.toArray(), { yaw: -0.95, pitch: 0.04, d: 2.4, sx: 0.36, sy: 0.44, fov: 40 }), 0.86, { ease: 'io' })]),
      act(c) { const t = c.t, td = T.destello, fl = pulse(t, td - 0.05, td + 0.28, 0.06) + 0.35 * pulse(t, td + 0.28, td + 0.8, 0.25), after = sstep(td + 0.2, td + 1.1, t), BW = W3('bhPop', 0, 0, 0);
        const k = 1 - after; spr('glow', BW, 6 + 50 * fl, { add: true, col: '#f4f8ff', op: Math.max(0.15 * k, fl), fog: false }); spr('spark', BW, 4 + 30 * fl, { add: true, col: '#ffffff', op: fl, fog: false, rot: t });
        if (t > td) { const a = clamp01((t - td) / 1.2); spr('ring', BW, 4 + 70 * a, { add: true, col: '#cfe4ff', op: 0.8 * (1 - a), fog: false }); }
        light(BW, '#e0ecff', 1.5 * k + 30 * fl, 80, 1);
        floatYou(you, t, 'bhPop', YPOP, { expr: [[0, 'shock'], [td + 0.9, 'sad']], at: BW, pose: [[0, 'cower'], [td + 0.85, 'idle', { dur: 0.6 }]], headPitch: [[0, 0.1], [td + 0.9, 0.18]],
          rx: (tt) => 0.06 * Math.sin(tt * 0.7), ry: (tt) => -0.62 + 0.04 * Math.sin(tt * 0.5), rz: (tt) => 0.08 * Math.sin(tt * 0.6 + 2) });
        c.flash = 0.55 * pulse(t, td - 0.02, td + 0.3, 0.05); rimGlow(you, 0.8); c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Después, ya no pasa nada»: the void; you sit on nothing and wait
    heat: { set: 'void',
      cam: S.cams('void', [S.orbit(HV, { d: 6.2, yaw: -0.55, pitch: 0.12, sx: SX(0.62), sy: 0.46, fov: 40 }, 0.28, { ease: 'io' })]),
      act(c) { const t = c.t, tn = T.nada; sitVoid(t, { yaw: 0.25, expr: [[0, 'neutral'], [tn, 'bored']], at: [[0, W3('void', -6, 2, 8)], [CT.heat + 0.8, W3('void', 6, 1.5, 6)], [tn - 0.1, 'cam']], pose: [[0, 'idle'], [tn - 0.1, 'shrug', { dur: 0.35 }]], react: [[tn + 0.3, 'nod']] });
        rimGlow(you, 0.8); c.focus = headW(you); } },
    // «Ni luz, ni calor, ni movimiento»: your last ember goes out; you shiver; then even that stops (the dust freezes)
    heat2: { set: 'void',
      cam: S.cams('void', [S.push(null, A([0, 1.25, 0], { yaw: 0.42, pitch: 0.02, d: 2.7, sx: 0.42, sy: 0.45, fov: 40 }), 0.86, { ease: 'io' })]),
      act(c) { const t = c.t, tl0 = T.luz, tc = T.calor, tm = T.movimiento, shiv = (t > tc && t < tm) ? Math.sin(t * 46) : 0;
        sitVoid(t, { yaw: 0.2, expr: [[0, 'sad'], [tl0 + 0.1, 'shock'], [tc, 'sad'], [tm, 'bored']], at: [[0, front(you, 0.5, 0, -0.5)], [tl0 + 0.3, 'cam']],
          pose: [[0, 'hold'], [tc - 0.1, 'cower', { dur: 0.25 }], [tm + 0.05, 'stiff', { dur: 0.4 }]], headRoll: 0.05 * shiv, lean: t > tc && t < tm ? 0.08 : 0 });
        you.root.position.x += 0.012 * shiv;
        const EP = front(you, 0.42, 0, -0.62), ek = 1 - sstep(tl0 - 0.05, tl0 + 0.15, t);
        if (ek > 0.01) { spr('glow', EP, 0.55 * ek * (1 + 0.1 * Math.sin(t * 17)), { add: true, col: '#ff9a3a', op: 0.95, fog: false }); spr('spark', EP, 0.2 * ek, { add: true, col: '#fff0c0', rot: t * 5, fog: false }); light(EP.clone().add(V(0, 0.1, 0.2)), '#ff9a4a', 4 * ek, 4); }
        if (t > tl0 && t < tl0 + 1.2) { const a = (t - tl0) / 1.2; spr('smoke', EP.clone().add(V(0.05 * a, 0.5 * a, 0)), 0.18 + 0.3 * a, { op: 0.6 * (1 - a), col: '#a8a8b8', fog: false }); }
        rimGlow(you, 0.7); c.focus = headW(you); } },
    // «Es la muerte térmica del universo»: the universe's heartbeat on a monitor line: the last beats, then flat; you sit on it
    heat3: { set: 'void',
      cam: S.cams('void', [camFn((t) => { const xc = lerp(-13, 3, E3((t - CT.heat3) / 2.6)); return { pos: [xc - 1.5, 2.6, ECG.z + 19.5], look: [xc, 0.4, ECG.z], fov: 40 }; }, { move: 'truck', size: 'ws' })]),
      act(c) { const t = c.t, xh = ecgHead(t), i = Math.max(1, Math.round((xh - ECG.x0) / (ECG.x1 - ECG.x0) * ECG.N)); ecg.visible = true; ecgGeo.setDrawRange(0, i * 6);
        const HW = W3('void', xh, ecgY(xh), ECG.z); spr('glow', HW, 1.4, { add: true, col: '#9affc0', op: 0.95, fog: false }); spr('spark', HW, 0.6, { add: true, col: '#ffffff', op: 0.9, fog: false, rot: t * 6 });
        const lift = pulse(t, 33.95, 34.6, 0.15);
        guy(you, t, 'void', 6, ECG.z, { y: P.seatY(you, 0.05) + 0.25 * lift, sit: 1, yaw: -0.25, expr: [[0, 'sad'], [33.85, 'shock'], [34.4, 'smirk']], at: [[0, HW], [34.45, 'cam']], pose: [[0, 'idle'], [33.9, 'open', { dur: 0.2 }]] });
        rimGlow(you, 0.6); c.focus = W3('void', Math.min(xh, 4), 0.5, ECG.z); } },
    // ---------------------------------------------------------------- «Y ahí sigues tú.»: close on your tired face
    you: { set: 'void',
      cam: S.cams('void', [S.push(null, A([0.02, 1.4, 0.02], { yaw: 0.36, pitch: -0.14, d: 1.75, sx: 0.4, sy: 0.44, fov: 38 }), 0.9, { ease: 'io' })]),
      act(c) { const t = c.t; sitVoid(t, { yaw: 0.1, expr: [[0, 'tired'], [T.tu - 0.1, 'sad']], at: [[0, W3('void', -3, 1.2, 5)], [T.sigues, 'cam']], pose: 'hold', headPitch: [[0, 0.12], [T.sigues, 0, { dur: 0.4 }]] });
        rimGlow(you, 0.9); c.focus = headW(you); } },
    // «Solo.»: from straight above, you hug your knees in the middle of nothing
    you2: { set: 'void',
      cam: S.cams('void', [S.orbit([0, 1.0, 0], { d: 6.4, yaw: 0.85, pitch: 0.16, sx: SX(0.34), sy: 0.5, fov: 40 }, 0.18, { ease: 'lin' })]),
      act(c) { const t = c.t; sitVoid(t, { yaw: 0.1, expr: 'sad', pose: 'hold', headPitch: 0.3, lean: 0.25, at: W3('void', 0, 0, 2) });
        rimGlow(you, 1); c.focus = headW(you); } },
    // «En la oscuridad.»: the camera flies back and you shrink to a dot
    you3: { set: 'void',
      cam: S.cams('void', [camFn((t) => { const d = lerp(3.6, 34, E3((t - CT.you3) / 1.45)); const fr = A(HV, { d, yaw: -0.3, pitch: 0.1, sx: 0.5, sy: 0.5, fov: 40 }); return { pos: fr.pos, look: fr.look, fov: 40 }; }, { move: 'pull', size: 'ws' })]),
      act(c) { const t = c.t; sitVoid(t, { yaw: -0.3, expr: 'sad', pose: 'hold', headPitch: 0.2, lean: 0.2, at: 'cam' }); rimGlow(you, 1.4); c.focus = headW(you); } },
    // «Para siempre.»: a tiny point of you in the endless dark
    you4: { set: 'void',
      cam: S.cams('void', [S.move(A(HV, { d: 70, yaw: -0.3, pitch: 0.12, sx: 0.5, sy: 0.64, fov: 40 }), A(HV, { d: 82, yaw: -0.36, pitch: 0.13, sx: 0.5, sy: 0.64, fov: 40 }), { ease: 'lin' })]),
      act(c) { const t = c.t; sitVoid(t, { yaw: -0.3, expr: 'sad', pose: 'hold', headPitch: 0.2, lean: 0.2 }); const H = headW(you);
        spr('glow', H.clone().add(V(0, -0.4, 0)), 4.5, { add: true, col: '#b8c8ff', op: 0.55, fog: false }); spr('glow', H.clone().add(V(0, -0.4, 0)), 1.6, { add: true, col: '#ffffff', op: 0.6, fog: false });
        c.focus = H; } },
    // ---------------------------------------------------------------- «Intentas recordar tu primer día:»: eyes shut, the polaroids materialise round your head
    mem: { set: 'void',
      cam: S.cams('void', [S.orbit([0, 1.75, 0.4], { d: 5.0, yaw: -0.32, pitch: 0.02, sx: SX(0.5), sy: 0.5, fov: 40 }, 0.26, { ease: 'io' })]),
      act(c) { const t = c.t; sitVoid(t, { yaw: 0, expr: [[0, 'tired'], [T.dia, 'neutral']], blink: t < T.dia - 0.05 ? 1 : 0, at: [[0, 'cam'], [T.dia, polas[1]]], pose: [[0, 'idle'], [CT.mem + 0.1, 'scratch', { dur: 0.4 }], [T.dia + 0.1, 'open', { dur: 0.5 }]] });
        polasAt(t, [T.recordar - 0.05, T.recordar + 0.3, T.dia - 0.2]); rimGlow(you, 0.8); c.focus = headW(you); } },
    // «el autobús, el hospital, aquella Navidad...»: a travelling along the three photos, each one on its word
    mem2: { set: 'void',
      cam: S.cams('void', [camFn((t) => { const [x, y, yaw] = herm(t, [[CT.mem2, -2.6, 1.72, 0.3], [T.autobus + 0.15, -1.95, 1.76, 0.36], [T.hospital - 0.35, -1.0, 2.5, 0.12], [T.hospital + 0.2, 0, 2.97, 0], [T.navidad - 0.3, 1.2, 2.0, -0.2], [T.navidad + 0.3, 1.95, 1.74, -0.36], [CT.mem3, 2.25, 1.72, -0.42]]);
        const fr = A([x, y, x === 0 ? 1.15 : 1.0], { d: 1.95, yaw, pitch: 0.02, sx: 0.5, sy: 0.47, fov: 40 }); return { pos: fr.pos, look: fr.look, fov: 40 }; }, { move: 'truck', size: 'ms' })]),
      act(c) { const t = c.t; sitVoid(t, { yaw: 0, expr: 'happy', at: [[0, polas[0]], [T.hospital - 0.2, polas[1]], [T.navidad - 0.2, polas[2]]], pose: 'idle', mouth: [[0, 0], [T.navidad, 0.3]] });
        you.root.visible = false; // only the photos: your head only peeked in cut at the frame edges
        polasAt(t, [0, 0, 0], [T.autobus, T.hospital, T.navidad]); c.focus = polas[t < T.hospital - 0.2 ? 0 : t < T.navidad - 0.2 ? 1 : 2].getWorldPosition(V()); } },
    // «...pero ya no recuerdas nada»: the photos bleach to white and crumble; your face
    mem3: { set: 'void',
      cam: S.cams('void', [S.push(null, A([0.05, 1.45, 0], { yaw: 0.5, pitch: 0.06, d: 3.0, sx: 0.6, sy: 0.47, fov: 40 }), 0.86, { ease: 'io' })]),
      act(c) { const t = c.t; sitVoid(t, { yaw: 0.15, expr: [[0, 'neutral'], [T.recuerdas, 'sad']], at: [[0, polas[2]], [T.recuerdas, polas[0]], [T.nada2, W3('void', 0.5, 0.4, 2)]], pose: [[0, 'idle'], [T.nada2 - 0.1, 'shrug', { dur: 0.4 }]], headPitch: [[0, 0], [T.nada2, 0.15, { dur: 0.4 }]] });
        polasAt(t, [0, 0, 0], null, { bleach: sstep(CT.mem3 + 0.1, T.nada2 - 0.15, t), crumble: sstep(T.nada2 - 0.1, T.nada2 + 0.7, t) }); rimGlow(you, 0.7); c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Algunos físicos especulan que, con tiempo infinito,»: chalk equations appear in the air; far ahead a spark blinks on
    spec: { set: 'void',
      cam: S.cams('void', [S.move(A([0.3, 1.6, 2.2], { yaw: -1.12, pitch: 0.06, d: 7.4, sx: 0.55, sy: 0.48, fov: 40 }), A([0.4, 1.7, 3.2], { yaw: -1.02, pitch: 0.05, d: 7.0, sx: 0.57, sy: 0.48, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t; sitVoid(t, { yaw: 0, expr: [[0, 'neutral'], [T.infinito, 'shock']], at: [[0, eqs[0]], [T.especulan + 0.1, eqs[1]], [T.infinito - 0.3, eqs[2]], [T.infinito + 0.35, W3('void', SPARK.x, SPARK.y, SPARK.z)]], pose: [[0, 'idle'], [T.fisicos, 'scratch', { dur: 0.4 }], [T.infinito + 0.3, 'point', { dur: 0.35 }]] });
        eqsAt(t, [[T.fisicos - 0.15, 0.6], [T.especulan + 0.05, 0.45], [T.infinito - 0.55, 0.55]], -1.07);
        sparkAt(t, sstep(T.infinito + 0.1, T.infinito + 0.4, t)); rimGlow(you, 0.8); c.focus = headW(you); } },
    // «hasta lo más improbable acaba pasando:»: you roll five dice in zero g... all sixes
    spec2: { set: 'void',
      cam: S.cams('void', [{ t1: T.pasando - 0.25, ...S.move(A([0.75, 1.25, 0.6], { yaw: -0.5, pitch: 0.05, d: 3.6, sx: 0.5, sy: 0.47, fov: 40 }), A([0.8, 1.25, 0.65], { yaw: -0.42, pitch: 0.05, d: 3.3, sx: 0.5, sy: 0.47, fov: 40 }), { ease: 'io' }) },
        S.move(A([0.8, 1.25, 0.65], { yaw: -0.42, pitch: 0.05, d: 3.3, sx: 0.5, sy: 0.47, fov: 40 }), A([1.05, 1.2, 0.9], { yaw: -0.36, pitch: 0.06, d: 2.4, sx: 0.5, sy: 0.47, fov: 40 }), { ease: 'out' })]),
      act(c) { const t = c.t, tp = T.pasando, tth = CT.spec2 + 0.32; sitVoid(t, { yaw: 0.35, expr: [[0, 'smirk'], [tp + 0.05, 'shock'], [tp + 0.9, 'happy']], at: [[0, 'cam'], [tth - 0.15, W3('void', 1.3, 1.3, 1.0)]],
          pose: [[0, 'hold'], [tth, 'present', { dur: 0.2 }], [tp + 0.1, 'open', { dur: 0.25 }]], react: [[tp + 0.05, 'take']] });
        diceAt(t, tth, tp, A([0.8, 1.25, 0.65], { yaw: -0.42, pitch: 0.05, d: 3.3 }).pos); rimGlow(you, 0.8); c.focus = W3('void', 1.2, 1.3, 1.0); } },
    // «incluso un nuevo Big Bang»: the spark swells... BOOM: light and colour everywhere; you are blown back
    spec3: { set: 'voidBang',
      cam: S.cams('voidBang', [S.handheld(S.move(A([0.3, 1.7, 3.5], { yaw: -1.32, pitch: 0.05, d: 8.0, sx: 0.58, sy: 0.48, fov: 42 }), A([0.3, 1.8, 4.2], { yaw: -1.28, pitch: 0.06, d: 8.8, sx: 0.58, sy: 0.48, fov: 42 }), { ease: 'io' }), 'calm', 13)]),
      act(c) { const t = c.t, tb = T.big, a = t - tb, k = sstep(0, 1.1, a), SW = W3('voidBang', SPARK.x, SPARK.y, SPARK.z);
        if (a < 0) { sitVoid(t, { yaw: 0, expr: [[0, 'shock'], [T.nuevo, 'happy']], at: SW, pose: [[0, 'point'], [T.nuevo - 0.1, 'open', { dur: 0.3 }]] }, 'voidBang'); }
        else floatYou(you, t, 'voidBang', [0 - 0.9 * E3(a / 0.8), 1.05 + 0.25 * E3(a / 0.8), -1.4 * E3(a / 0.8)], { expr: 'shock', at: SW, pose: 'flail', flail: 1 - sstep(0.6, 1.2, a), rx: -0.6 * E3(a / 0.6), ry: 0.1, rz: 0.15 * Math.sin(a * 5) });
        const g = Math.max(0, 1 - Math.abs(a) * 3) * 0, sw = a < 0 ? sstep(T.nuevo - 0.2, tb, t) : 1; void g;
        sparkAt(t, 1, a < 0 ? 0.6 + 1.2 * sw * (1 + 0.3 * Math.sin(t * 40)) : 0);
        if (a > 0) { bang(SW, a); light(SW.clone().lerp(headW(you), 0.85), '#ffe8c8', 12 * (1 - k * 0.5), 30, 1); }
        c.flash = 0.75 * pulse(t, tb - 0.02, tb + 0.35, 0.04); c.shake = 0.05 * pulse(t, tb, tb + 0.9, 0.08); c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Quizá, después de una eternidad,»: the galaxies spin up | the new Earth
    loop: { set: 'cos',
      cam: S.cams('cos', [{ t1: LOOP_CUT, ...S.move({ pos: [6, 6, 70], look: [-6, -2, -120], fov: 46 }, { pos: [-2, 0.5, 12], look: [-14, -6, -120], fov: 46 }, { ease: 'in' }) },
        { cut: true, ...S.move({ pos: [9, 4, EARTH.z + 30], look: [0, 0, EARTH.z], fov: 40 }, { pos: [4, 2, EARTH.z + 17], look: [0, 0.6, EARTH.z], fov: 40 }, { ease: 'io' }) }]),
      act(c) { const t = c.t, k = sstep(CT.loop - 0.1, LOOP_CUT, t);
        gals.forEach((g, i) => { g.visible = true; g.userData.at(t * (3 + i)); g.userData.setOp(clamp01(k * 1.4 - i * 0.15)); });
        space.userData.stars.userData.setOff(1 - 0.9 * k); cosNeb.userData.setOp(0.5 + 0.5 * k);
        if (t < LOOP_CUT) { for (let i = 0; i < 24; i++) { const u = ((t - CT.loop) * 0.9 + hash(i, 5)) % 1; spr('glow', W3('cos', (hash(i, 6) - 0.5) * 60, (hash(i, 7) - 0.5) * 30, -20 - 120 * hash(i, 8)), 3 + 4 * hash(i, 9), { add: true, col: ['#ff7ab0', '#7ab0ff', '#ffd07a'][i % 3], op: 0.35 * Math.sin(PI * u), fog: false }); } }
        earth.visible = true; earth.userData.at(t * 1.6); moon.visible = true;
        c.focus = t < LOOP_CUT ? W3('cos', ...GALP[0]) : W3('cos', EARTH.x, EARTH.y, EARTH.z); } },
    // «todo vuelve a empezar...»: over the street, the sky races from night to morning
    loop2: { set: 'cityLapse',
      cam: S.cams('cityLapse', [S.move({ pos: [-34, 15, C.busZ + 0.6], look: [10, 2, C.busZ - 1.5], fov: 46 }, { pos: [-22, 8.5, C.busZ + 0.4], look: [8, 2.4, C.busZ - 1.2], fov: 46 }, { ease: 'io' })]),
      act(c) { const t = c.t, u = lerp(0.6, 0.98, sstep(CT.loop2, CT.loop3 - 0.1, t)); IK.timelapse(sky, u); tlClouds.at(t * 40, 0.02);
        city.setLit(1 - sstep(0.72, 0.84, u)); city.lights(Math.floor(t * 6) % 2 ? 'g' : 'r', 'r');
        const L = ctx.lights.sun; L.intensity = 0.6 + 2.0 * sstep(0.7, 0.9, u); L.color.set(u < 0.85 ? '#ffb080' : '#fff1d8'); ctx.lights.hemi.intensity = 0.35 + 0.45 * sstep(0.68, 0.9, u);
        for (let i = 0; i < 8; i++) { const x = -40 + ((t * 30 + i * 17) % 80); spr('glow', W3('cityLapse', x, 0.7, i % 2 ? -2 : 2.5), 0.5, { add: true, col: i % 2 ? '#ff3a2a' : '#fff0c0', op: 0.8 }); }
        c.focus = W3('cityLapse', 0, 1.5, 0); } },
    // «y un lunes cualquiera, otra vez, te atropella un autobús.»: the street panel «LUNES» | the crossing: the 27 comes; you look at us (cut before the hit)
    loop3: { set: 'city',
      cam: S.cams('city', [{ t1: LOOP3_CUT, ...S.move(AF([-4.4, 1.8, -2.4], [-1.4, 2.3, -6.15], { sx: 0.4, sy: 0.45, fov: 44 }), AF([-4.0, 1.75, -2.25], [-1.2, 2.25, -6.15], { sx: 0.4, sy: 0.45, fov: 44 }), { ease: 'io' }) },
        { cut: true, ...S.handheld(S.move(AF([5.9, 1.25, 3.7], [0.4, 1.8, 0.95], { sx: 0.68, sy: 0.44, fov: 44 }), AF([5.5, 1.2, 3.55], [0.4, 1.8, 0.95], { sx: 0.68, sy: 0.44, fov: 44 }), { ease: 'io' }), 'calm', 21) }]),
      act(c) { const t = c.t, tat = T.atropella;
        const KW = [[CT.loop3, 1.9, -6.6], [T.otra + 0.35, 0.4, 0.95]]; const w = walkPath(t, KW);
        const gap = 0.55 + 26 * Math.pow(clamp01((61.7 - t) / 2.6), 2.2), bx = 0.4 - gap - 6, v = 26 * 2.2 / 2.6 * Math.pow(clamp01((61.7 - t) / 2.6), 1.2);
        IK.busAt(bus, bx, t, { z: C.busZ, v: Math.min(10, v), brake: sstep(60.4, 60.8, t) });
        guy(driver, t, 'city', bx + 4.75, C.busZ - 0.7, { y: 0.75, yaw: PI / 2, sit: 1, expr: t < 60.3 ? 'neutral' : 'shock', mouth: t > 60.3 ? 0.8 : 0, at: headW(you) });
        if (t < T.otra + 0.35) { guy(you, t, 'city', null, null, { walk: w, y: C.walkY * (1 - sstep(T.lunes, T.otra, t)), expr: 'happy', at: phoneP.position, headPitch: 0.22, pose: 'hold' }); holdIn(you, phoneP, -1, { f: 0.42, r: 0.16, dy: -0.42, rx: -0.75, toFace: true }); }
        else { guy(you, t, 'city', 0.4, 0.95, { yaw: 0.2, expr: [[0, 'neutral'], [tat - 0.25, 'bored'], [T.autobus2, 'smirk']], at: [[0, W3('city', bx + 6, 2.2, C.busZ)], [tat - 0.15, 'cam']], pose: [[0, 'hold'], [tat + 0.1, 'shrug', { dur: 0.4 }]], react: [[T.otra + 0.3, 'flinch']], headPitch: 0 });
          holdIn(you, phoneP, -1, { f: 0.36, r: 0.22, dy: -0.75, rx: -0.4 }); }
        phoneP.visible = true;
        guy(vecina, t, 'city', -4.2, -6.4, { y: C.walkY, yaw: 0.6, expr: t < 60.2 ? 'neutral' : 'shock', at: t < 60.2 ? undefined : headW(you), pose: t < 60.2 ? 'idle' : 'open', react: [[60.25, 'take']] });
        guy(nino, t, 'city', -3.4, -6.0, { y: C.walkY, yaw: 0.9, expr: 'shock', at: W3('city', bx + 6, 2, C.busZ), pose: 'point' });
        if (t > 60.35) spr(fx.word('¡MOC!', { bg: '#ffe0a0' }), W3('city', bx + 6.6, 3.3, C.busZ + 0.4), 1.0 * sstep(60.35, 60.5, t), { rot: 0.1 });
        city.lights('g', 'r'); c.focus = t < LOOP3_CUT ? W3('city', LED[0], 2.75, LED[1]) : headW(you); } },
    // ---------------------------------------------------------------- «Así que piénsalo:»: the rooftop at sunset, today; you, in profile
    end: { set: 'roof',
      cam: S.cams('roof', [S.truck(null, A([0, 1.62, roof.edge + 0.05], { yaw: PI / 2 + 0.2, pitch: 0.04, d: 4.6, sx: 0.64, sy: 0.44, fov: 42 }), -0.6, { ease: 'io' })]),
      act(c) { const t = c.t; sunAt(W3('roof', -60, 18, -300), 24, '#ff9a50', '#fff0c0'); roof.at(t); roof.setLit(0.3);
        guy(youH, t, 'roof', 0, roof.edge + 0.05, { y: P.seatY(youH, 1.07), sit: 1, yaw: PI, expr: [[0, 'neutral'], [T.piensalo, 'happy']], at: [[0, W3('roof', -60, 15, -300)], [T.piensalo - 0.1, 'cam']], pose: 'idle', react: [[T.piensalo + 0.1, 'nod']] });
        c.focus = headW(youH); } },
    // «vivir para siempre no es tener todo el tiempo del mundo.»: the Christmas dinner, everyone alive, laughing
    end2: { set: 'din',
      cam: S.cams('din', [S.move({ pos: [3.05, 1.78, 0.18], look: [-1.2, 1.12, 0.02], fov: 48 }, { pos: [2.55, 1.72, 0.06], look: [-1.2, 1.12, 0.06], fov: 48 }, { ease: 'io' })]),
      act(c) { const t = c.t; din.at(t); dinner(t, { laugh: [[63.6, 1.4], [65.4, 1.2]] }); c.focus = W3('din', -0.75, 1.3, -0.95); } },
    // «Es sobrevivir al mundo.»: close on you; for a moment the chairs round you are empty
    end3: { set: 'din',
      cam: S.cams('din', [S.push(null, AF([-0.22, 1.42, 0.55], [-0.75, 1.34, -0.95], { sx: 0.34, sy: 0.44, fov: 44 }), 0.88, { ease: 'io' })]),
      act(c) { const t = c.t; din.at(t); const g = sstep(T.sobrevivir - 0.05, T.sobrevivir + 0.55, t);
        dinner(t, { gone: g, youAt: [[0, fam.madre], [T.sobrevivir + 0.1, W3('din', 0.75, 1.25, -0.95)]], youExpr: [[0, 'happy'], [T.sobrevivir + 0.15, 'sad']] });
        c.focus = headW(youH); } },
    // «Quizá lo que hace valiosa tu vida...»: the wall clock, tick-tock | your smile, back among them
    end4: { set: 'din',
      cam: S.cams('din', [{ t1: END4_CUT, ...S.move({ pos: [1.75, 1.8, -0.32], look: [3.1, 1.95, -0.6], fov: 40 }, { pos: [2.35, 1.86, -0.46], look: [3.1, 1.95, -0.6], fov: 40 }, { ease: 'io' }) },
        { cut: true, ...S.push(null, AF([0.25, 1.4, 0.35], [-0.75, 1.34, -0.95], { sx: 0.42, sy: 0.44, fov: 42 }), 0.92, { ease: 'io' }) }]),
      act(c) { const t = c.t; din.at(t); dinner(t, { laugh: [[T.valiosa + 0.3, 1.2]], youAt: [[0, 'cam'], [T.valiosa + 0.35, fam.madre]], youExpr: 'happy' }); c.focus = t < END4_CUT ? W3('din', 3.1, 1.95, -0.6) : headW(youH); } },
    // «es justo que se acaba.»: a toast; everyone laughs; the camera pulls back slowly
    end5: { set: 'din',
      cam: S.cams('din', [S.move({ pos: [2.5, 2.3, 0.2], look: [-0.9, 0.95, 0.05], fov: 50 }, { pos: [2.95, 2.55, 0.3], look: [-0.9, 0.9, 0.05], fov: 54 }, { ease: 'out' })]),
      act(c) { const t = c.t; din.at(t); dinner(t, { toast: T.acaba - 0.35, laugh: [[T.acaba + 0.25, 1.6]] }); c.focus = W3('din', -0.3, 1.2, -0.3); } },
  };

  // ---------------------------------------------------------------- helpers used by the shots
  // polaroids: in(t) appear at the times tin; hi: a bump on their words; o.bleach / o.crumble 0..1
  function polasAt(t, tin, hi = null, o = {}) {
    polas.forEach((p, i) => { const [x, y, z, yaw, roll] = POLA[i], k = tin ? E3((t - tin[i]) / 0.5) : 1, bob = 0.04 * Math.sin(t * 1.3 + i * 2), b = hi ? pulse(t, hi[i] - 0.08, hi[i] + 0.6, 0.12) : 0;
      const cr = o.crumble ? clamp01(o.crumble * 1.4 - i * 0.2) : 0;
      p.visible = k > 0.01 && cr < 0.99; p.position.copy(W3('void', x, y + bob, z)); p.rotation.set(0, yaw + 0.05 * Math.sin(t * 0.7 + i), roll + 0.03 * Math.sin(t + i)); p.scale.setScalar(Math.max(0.01, k * (1 + 0.08 * b)));
      p.userData.blank.material.opacity = clamp01((o.bleach ?? 0) * 1.25 - i * 0.12);
      IK.fade(p, 1 - cr); if (cr > 0 && cr < 1) for (let j = 0; j < 14; j++) { const u = (cr * 1.4 + hash(j, i)) % 1; spr('dust', p.position.clone().add(V((hash(j, 3) - 0.5) * 0.8, (hash(j, 4) - 0.5) * 0.9 + u * 0.6, (hash(j, 5) - 0.5) * 0.2)), 0.08 * (1 - u), { op: Math.sin(PI * u), col: '#f4f0e6', fog: false }); }
      if (k > 0.01 && k < 1) spr('glow', p.position, 1.2 * Math.sin(PI * k), { add: true, col: '#ffe8c0', op: 0.6, fog: false });
      if (b > 0) spr('glow', p.position, 1.4, { add: true, col: '#fff0c8', op: 0.25 * b, fog: false }); });
  }
  // chalk equations: [t0, dur] each, facing the camera yaw
  function eqsAt(t, tt, yaw) { eqs.forEach((m, i) => { const [x, y, z] = EQ[i]; m.visible = true; m.position.copy(W3('void', x, y + 0.04 * Math.sin(t + i), z)); m.rotation.set(0, yaw + 0.08 * Math.sin(t * 0.5 + i), 0); m.userData.set((t - tt[i][0]) / tt[i][1]); }); }
  // the spark of the next universe: k appear, s extra size
  function sparkAt(t, k, s = 0) { if (k <= 0.01) return; const SW = W3('void', SPARK.x, SPARK.y, SPARK.z), tw = 0.8 + 0.2 * Math.sin(t * 13) + 0.1 * Math.sin(t * 31);
    spr('glow', SW, (1.6 + s * 2.5) * tw * k, { add: true, col: '#ffe8b0', op: 0.95, fog: false }); spr('spark', SW, (0.9 + s) * tw * k, { add: true, col: '#ffffff', op: 0.95, fog: false, rot: t * 2 }); }
  // the Big Bang (a = seconds since the bang): a white core, rings of colour, streaks flying out
  function bang(Cw, a) { const k = clamp01(a / 1.2);
    spr('glow', Cw, 20 + 160 * E3(a / 0.8), { add: true, col: '#fff4e0', op: Math.max(0.35, 1 - k * 0.6), fog: false });
    ['#ff5aa0', '#ffd43b', '#5ad8ff', '#a85aff'].forEach((col, i) => { const kk = clamp01((a - i * 0.09) / 1.4); if (kk > 0) spr('ring', Cw, 8 + 120 * E3(kk), { add: true, col, op: 0.9 * (1 - kk), fog: false }); });
    for (let i = 0; i < 90; i++) { const th = hash(i, 91) * PI * 2, z = hash(i, 92) * 2 - 1, s = Math.sqrt(1 - z * z), d = V(Math.cos(th) * s, z * 0.7, Math.sin(th) * s), r = (6 + 30 * hash(i, 93)) * E3((a - 0.02 * hash(i, 94)) / 1.1);
      spr(i % 4 ? 'glow' : 'star', Cw.clone().addScaledVector(d, r), (0.8 + 2 * hash(i, 95)) * (1 - 0.5 * k), { add: true, col: ['#ff5aa0', '#ffd43b', '#5ad8ff', '#ffffff', '#a8ff7a'][i % 5], op: 0.95 * (1 - 0.6 * k), fog: false, rot: i }); } }
  // the dice: held until th, thrown, tumbling, all six facing camPos at tp
  function diceAt(t, th, tp, camPos) { const CAM = W3('void', ...camPos);
    dice.forEach((d, i) => { d.visible = true; const slot = W3('void', 1.0 + (i - 2) * 0.3, 1.3 + 0.12 * Math.sin(i * 2.1) + 0.04 * Math.sin(t * 1.6 + i), 1.0 + 0.1 * Math.cos(i * 1.7)), hand = front(you, 0.4, 0, -0.62).add(V((i - 2) * 0.05, 0.02 * (i % 2), 0));
      const u = clamp01((t - th) / 0.5), Pp = t < th ? hand : hand.clone().lerp(slot, E3(u)).add(V(0, 0.25 * Math.sin(PI * u), 0)); d.position.copy(Pp);
      d.lookAt(CAM); const q = d.quaternion.clone(), e = clamp01((t - th) / (tp - th)), sp = t < th ? 0.4 : 14 * Math.pow(1 - e, 2);
      d.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(sp * (0.8 + hash(i, 1)), sp * (0.6 + hash(i, 2)), sp * 0.5 * hash(i, 3))));
      if (t < th) d.position.y += 0.02 * Math.sin(t * 30 + i);
      if (t > tp - 0.05 && t < tp + 0.6) spr('spark', Pp.clone().add(V(0, 0.18, 0)), 0.22 * Math.sin(PI * clamp01((t - tp + 0.05) / 0.6)), { add: true, col: '#ffe08a', rot: t * 4 + i, fog: false }); }); }
  // the dinner: abuela (far end, facing us), you and madre (back side), pareja and luis (front side), padre standing by the window
  const SEATS = din.seats;
  function dinner(t, o = {}) {
    const lk = (cc) => (o.laugh || []).map(([t0, d], j) => [t0 + 0.12 * ((hash(cc.seed || 1, j) * 10) % 1), 'laugh', { dur: d }]);
    const seat = (cc, k, ex = {}) => { const [x, z, yaw] = SEATS[k]; guy(cc, t, 'din', x, z, { y: P.seatY(cc, 0.5), sit: 1, yaw, expr: 'happy', mouth: 'babble', react: lk(cc), ...ex }); };
    seat(fam.abuela, 2, { at: [[0, youH], [64.6, fam.padre], [66.0, youH]] });
    seat(youH, 0, { at: o.youAt || [[0, fam.madre], [63.9, 'cam'], [64.5, fam.pareja], [65.6, fam.abuela]], expr: o.youExpr || 'happy', mouth: 'babble' });
    seat(fam.madre, 1, { at: [[0, youH], [64.2, fam.luis], [65.3, youH]] });
    seat(fam.pareja, 4, { at: [[0, youH], [64.9, fam.madre]], headYaw: 0 });
    seat(fam.luis, 5, { at: [[0, fam.madre], [63.6, youH], [65.8, fam.abuela]] });
    guy(fam.padre, t, 'din', -2.05, -1.0, { yaw: 1.05, expr: 'happy', mouth: 'babble', at: [[0, fam.abuela], [63.8, youH], [65.2, fam.madre]], pose: 'hold', react: lk(fam.padre) });
    if (o.toast != null) { const k = sstep(o.toast, o.toast + 0.45, t), TC = W3('din', 0, 1.55, 0.1);
      [fam.abuela, youH, fam.madre, fam.pareja, fam.luis, fam.padre].forEach((cc, i) => { if (k > 0.01) { const ch = front(cc, 0.38, -0.12, -0.45); reach(cc, -1, ch.clone().lerp(TC, 0.42 * k).add(V(0, 0.25 * k, 0))); }
        const g = glasses[i]; g.visible = true; g.position.copy(handOf(cc, -1)).add(V(0, 0.03, 0)); g.rotation.set(0, 0, 0); });
      const tc = o.toast + 0.5; if (t > tc && t < tc + 0.7) { const a = (t - tc) / 0.7; spr('star', TC.clone().add(V(0, 0.1, 0)), 0.3 * Math.sin(PI * a), { add: true, col: '#ffe08a', rot: a * 3 }); for (let j = 0; j < 6; j++) spr('spark', TC.clone().add(V(Math.cos(j) * 0.3 * a, 0.1 + 0.2 * a, Math.sin(j) * 0.3 * a)), 0.12 * (1 - a), { add: true, col: '#fff0b0' }); } }
    if (o.gone) { const g = o.gone; for (const cc of [fam.madre, fam.abuela, fam.padre, fam.luis, fam.pareja]) { IK.fade(cc.root, 1 - g); if (g > 0 && g < 1) { const H = headW(cc); for (let j = 0; j < 8; j++) { const u = (g * 1.5 + hash(j, cc.seed || 3)) % 1; spr('gold', H.clone().add(V((hash(j, 1) - 0.5) * 0.6, -0.6 + u * 1.0, (hash(j, 2) - 0.5) * 0.4)), 0.07 * (1 - u), { add: true, op: Math.sin(PI * u) }); } } } faded = true; }
  }
  let faded = false;

  // ================================================================ sets
  const noSky = (e) => { const { sky: _s, ...r } = e; return r; };
  const VOID = { fog: ['#16162e', 3000, 6000], bg: '#16162e', hemi: ['#6a7ab8', '#1a1430', 0.55], sun: ['#c8d4ff', 1.0, [20, 40, 30]], fill: ['#8a90c8', 0.55, 'cam', -1], rim: ['#a8c4ff', 2.0, 'cam', 1],
    exposure: 1.08, sat: 1.05, warm: -0.3, vig: 0.38, bloom: 0.5, bloomThreshold: 0.95, bloomRadius: 0.6, grade: { contrast: 1.06, lift: [0.01, 0.012, 0.03], split: { shadow: '#24306a', high: '#ffd8c0', amt: 0.14 } }, shadows: false, contact: 0 };
  const CITY = noSky(RIG.day({ az: 110, el: 30, fog: ['#d8e4ee', 40, 260] }));
  const ROOF = noSky(RIG.golden({ az: 185, el: 6, fog: ['#f0a878', 60, 520] }));
  const sets = {
    bh: { group: G.bh, env: IK.spaceEnv({ sunDir: [0.4, 0.15, -1], key: '#ffb070', I: 1.6, rimCol: '#9ab8ff', rim: 1.5, fill: 0.5, bloom: 0.55 }), apply: () => { spaceOn(); space.userData.stars.userData.setOff(0.88); } },
    bhSun: { group: G.bh, env: IK.spaceEnv({ sunDir: [-1, 0.2, 0.4], key: '#ffe2b0', I: 1.8, rimCol: '#9ab8ff', rim: 1.2, fill: 0.4, bloom: 0.55 }), apply: () => { spaceOn(); space.userData.stars.userData.setOff(0.85); } },
    bhPop: { group: G.bh, env: IK.spaceEnv({ sunDir: [0.4, 0.15, -1], key: '#cfe0ff', I: 1.2, rimCol: '#9ab8ff', rim: 1.6, fill: 0.5, bloom: 0.6 }), apply: () => { spaceOn(); space.userData.stars.userData.setOff(0.95); } },
    num: { group: G.num, env: IK.spaceEnv({ sunDir: [0.3, 0.5, 1], key: '#fff0d8', I: 2.0, rimCol: '#ffc89a', rim: 1.3, fill: 0.55, bloom: 0.5, bloomThreshold: 1.0 }), apply: () => { spaceOn(); space.userData.stars.userData.setOff(0.85); } },
    atom: { group: G.atom, env: IK.spaceEnv({ sunDir: [0.2, 0.6, 1], key: '#e8f4ff', I: 2.0, rimCol: '#ffb8d8', rim: 1.3, fill: 0.55, bloom: 0.5, bloomThreshold: 1.0 }), apply: () => { spaceOn(); space.userData.stars.userData.setOff(0.7); } },
    void: { group: G.void, env: VOID, apply: voidOn },
    voidBang: { group: G.void, env: { ...VOID, sun: ['#fff0d8', 2.2, [0, 20, 60]], rim: ['#ffd8b0', 2.2, 'cam', 1], bloom: 0.7 }, apply: voidOn },
    cos: { group: G.cos, env: IK.spaceEnv({ sunDir: [-1, 0.35, 0.5], key: '#fff2dc', I: 2.6, bloom: 0.6 }), apply: () => { spaceOn(); } },
    cityLapse: { group: G.city, env: { ...CITY, fog: ['#a8b4c8', 60, 320] }, apply: skyOf('#2f6fc8', '#9cc6ec', '#eaf2f4', true) },
    city: { group: G.city, env: CITY, apply: skyOf('#3a78d0', '#a8cdee', '#f4ead8', true) },
    roof: { group: G.roof, env: ROOF, apply: skyOf('#3a4a8a', '#e88a5a', '#ffb870') },
    din: { group: G.din, env: RIG.interior({ night: true, practical: '#ffb060' }), apply: indoor },
  };

  // ================================================================ cards (the chapter card in the script plus the facts, cued on their words)
  const CARDS = {
    c9: IK.card.chapter('EL FINAL', 'CAPÍTULO 9'),
    hawk: IK.card.fact('HAWKING', null, { pill: 'RADIACIÓN DE', pillCls: 'dark', size: 'm' }),
    n67: IK.card.fact('10<sup>67</sup> AÑOS', 'UN 1 Y 67 CEROS', { size: 's' }),
    gugol: IK.card.fact('GÚGOL', '10<sup>100</sup> AÑOS', { gold: true, size: 'm', x: 0.7 }),
    atoms: IK.card.fact('&gt; 10<sup>80</sup>', 'ÁTOMOS DEL UNIVERSO', { pill: 'UN GÚGOL', pillCls: 'dark', size: 's' }),
    heat: IK.card.fact('MUERTE TÉRMICA', null, { size: 's', pill: 'DEL UNIVERSO', pillCls: 'dark' }),
    inf: IK.card.fact('∞', 'PARA SIEMPRE', { gold: true, size: 'inf' }),
    bang: IK.card.fact('¡BIG BANG!', null, { gold: true, size: 'm', anim: 'slam', x: 0.62 }),
    dia1: IK.card.chapter('DÍA 1', 'OTRA VEZ', { pill: 'red', size: 'm', x: 0.3 }),
  };
  IK.cue(tl, 'hawk', T.radiacion - 0.05); IK.cue(tl, 'n67', T.n67 - 0.05); IK.cue(tl, 'gugol', T.gugol - 0.05); IK.cue(tl, 'atoms', T.atomos - 0.05); IK.cue(tl, 'heat', T.muerte - 0.05);
  IK.cue(tl, 'inf', T.siempre - 0.12); IK.cue(tl, 'bang', T.big - 0.04); IK.cue(tl, 'dia1', T.otra - 0.05);
  tl.cues.sort((a, b) => a.t - b.t);
  const CSS = IK.CSS + `.sc .ik-big sup { font-size: .55em; vertical-align: .72em; line-height: 0; letter-spacing: 0; -webkit-text-stroke-width: .16em; }
.sc .ik-big.inf { font-size: 300px; line-height: 0.8; -webkit-text-stroke-width: 26px; }`;

  return {
    sets, shots, cards: CARDS, css: CSS, dbg: { O, you, youH, fam, T, CT, C, YC9, YC9B, YPOP, HPOP, din },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      fx.reset();
      for (const c of everyone) { c.root.rotation.order = 'XYZ'; c.root.rotation.x = 0; c.root.rotation.z = 0; IK.resetLook(c); IK.setAge(c, 0); if (c.caneP) c.caneP.visible = false; }
      if (faded) { for (const cc of Object.values(fam)) IK.fade(cc.root, 1); faded = false; }
      for (const s of labels) s.visible = false;
      bhBig.visible = false; bhBig.scale.setScalar(1); bhBig.userData.setOp(1); solS.visible = false; bhSmall.visible = false; eqSign.visible = false; solPL.intensity = 0;
      lineOne.visible = false; lineZeros.forEach((z) => { z.visible = false; }); wallDigits.forEach((d) => { d.visible = false; }); bhHuge.visible = false; bhHuge.scale.setScalar(1);
      handAtom.visible = true;
      ecg.visible = false; polas.forEach((p) => { p.visible = false; }); eqs.forEach((m) => { m.visible = false; }); dice.forEach((d) => { d.visible = false; });
      voidDust.userData.at(t < 31.05 ? t : t < 53.6 ? 31.05 : 31.05 + (t - 53.6) * 5);
      gals.forEach((g) => { g.visible = false; }); earth.visible = false; moon.visible = false;
      phoneP.visible = false; glasses.forEach((g) => { g.visible = false; });
      sunDisc.visible = false; sunCoreS.visible = false;
      IK.busAt(bus, -70, t, { z: C.busZ, v: 0 }); city.setLit(0); city.lights('g', 'r'); tlClouds.at(t, 0.004);
      din.at(t); roof.at(t); space.userData.at(t);
    },
  };
}
