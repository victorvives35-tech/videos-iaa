// «¿Qué pasaría si fueras inmortal?» — capítulo 2: Los primeros 100 años (16:9). Tus amigos envejecen ante tus ojos y Luis
// sopla las velas del 70, la jubilación de los científicos y su expediente sin resolver, la foto de familia (pareces el nieto),
// la mesa de Navidad que se vacía, la Tierra y el reloj de arena de los 73 años, el tren de las despedidas, el amor (café,
// banco del parque con las estaciones, el espejo), el cementerio bajo la lluvia, el cachorro, la gala del récord (123 años),
// la ventanilla de los papeles, la vida escondida (gabardina, nombres, estaciones, mudanzas) y la ciudad del futuro donde
// ya eres un fantasma. Every chapter shares engine/stories/inm_kit.js (the protagonist, the family, the city, the cards).
import * as THREE from 'three';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline } from '../toon.js';
import { Dog } from '../dog.js';
import { stringLights, bunting } from '../fruita.js';
import * as IK from './inm_kit.js';

const { V, PI, hash, sstep, pulse, clamp01, lerp, smooth, box, cylM, ball, rbox, tex, letter, stroked, FONT, SERIF, part, merged } = IK;
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 12), G_BALL = new THREE.SphereGeometry(1, 14, 10);
const prop = (scene, o) => { o.visible = false; o.userData.s0 = o.userData.s0 || o.scale.x; scene.add(o); return o; };
const HAIR = IK.HAIR;
// shot.js places sx for a 9:16 frame (tan * 0.5625); this chapter is 16:9, so a wanted screen x is mapped back
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK;

// ---------------------------------------------------------------- drawings (portraits on canvases)
function drawYou(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s / 72, s / 72);
  c.fillStyle = '#d8302a'; c.beginPath(); c.ellipse(0, 130, 100, 70, 0, PI, 0); c.fill();
  c.fillStyle = '#f3d9c0'; c.beginPath(); c.arc(0, 0, 72, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = '#111'; c.stroke();
  c.fillStyle = '#3a2418'; c.beginPath(); c.ellipse(0, -50, 74, 34, 0, PI, 0); c.fill(); for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-58 + i * 20, -60); c.lineTo(-48 + i * 20, -98 + 10 * (i % 2)); c.lineTo(-38 + i * 20, -60); c.fill(); }
  c.fillStyle = '#111'; for (const ex of [-24, 24]) { c.beginPath(); c.arc(ex, 0, 8, 0, 7); c.fill(); } c.lineWidth = 5; c.beginPath(); c.arc(0, 20, 22, 0.2, PI - 0.2); c.stroke(); c.restore(); }
// a generic toon face: o = { skin, hair, top, bun, glasses, grey, beard, long }
function drawFace(c, x, y, s, o = {}) { c.save(); c.translate(x, y); c.scale(s / 72, s / 72);
  c.fillStyle = o.top || '#3a6ac8'; c.beginPath(); c.ellipse(0, 130, 100, 70, 0, PI, 0); c.fill();
  if (o.long) { c.fillStyle = o.hair; c.beginPath(); c.ellipse(0, 20, 84, 100, 0, 0, 7); c.fill(); }
  c.fillStyle = o.skin || '#f3d9c0'; c.beginPath(); c.arc(0, 0, 72, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = '#111'; c.stroke();
  c.fillStyle = o.hair || '#3a2418'; c.beginPath(); c.ellipse(0, -46, 76, 38, 0, PI, 0); c.fill(); if (o.bun) { c.beginPath(); c.arc(0, -86, 26, 0, 7); c.fill(); }
  if (o.beard) { c.beginPath(); c.ellipse(0, 46, 52, 30, 0, 0, PI); c.fill(); }
  c.fillStyle = '#111'; for (const ex of [-24, 24]) { c.beginPath(); c.arc(ex, 0, 7, 0, 7); c.fill(); }
  if (o.glasses) { c.lineWidth = 5; c.strokeStyle = o.glasses; for (const ex of [-24, 24]) { c.beginPath(); c.arc(ex, 0, 17, 0, 7); c.stroke(); } }
  c.lineWidth = 5; c.strokeStyle = '#111'; c.beginPath(); c.arc(0, 22, 20, 0.25, PI - 0.25); c.stroke();
  if (o.grey) { c.strokeStyle = 'rgba(120,70,50,0.6)'; c.lineWidth = 3; for (const s2 of [-1, 1]) { c.beginPath(); c.moveTo(s2 * 46, -6); c.lineTo(s2 * 58, -12); c.stroke(); } c.beginPath(); c.moveTo(-20, -30); c.lineTo(20, -30); c.stroke(); }
  c.restore(); }
const FAMF = { madre: { hair: '#5a3a24', top: '#3a8a96' }, padre: { hair: '#3a2a1e', top: '#8a9a5a' }, abuela: { hair: '#d8d2c8', top: '#8a5a8a', bun: true, glasses: '#7a4a3a', grey: true },
  luis: { hair: '#2a1a10', top: '#e8a830', glasses: '#161616' }, pareja: { hair: '#8a3a22', top: '#4a8ac8', long: true } };

// ---------------------------------------------------------------- props
function cake(col = '#f4b8c8', s = 1) { const g = new THREE.Group(); g.add(cylM(0.22, 0.22, 0.16, col, 0, 0.08, 0, 0.006, 24)); g.add(cylM(0.16, 0.16, 0.14, '#fff4e8', 0, 0.23, 0, 0.006, 24));
  for (let i = 0; i < 8; i++) g.add(ball(0.028, '#c8102a', Math.cos(i * 0.785) * 0.12, 0.31, Math.sin(i * 0.785) * 0.12, 0.002, 8)); g.add(cylM(0.23, 0.23, 0.02, '#ffffff', 0, 0.165, 0, 0, 24)); g.scale.setScalar(s); return g; }
const DIGIT = {}; const digitTex = (ch, col) => DIGIT[ch + col] || (DIGIT[ch + col] = tex(128, 160, (c) => { c.clearRect(0, 0, 128, 160); c.font = `900 150px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#111'; c.strokeText(ch, 64, 86); c.fillStyle = col; c.fillText(ch, 64, 86);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 10; y < 160; y += 34) c.fillRect(0, y, 128, 12); }));
function numCandle(ch, col = '#4ab0ff', w = 0.13) { const g = new THREE.Group(); const m = mesh(new THREE.PlaneGeometry(w, w * 1.25), toonMat('#ffffff', { map: digitTex(ch, col), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), { cast: false }); m.position.y = w * 0.62; g.add(m);
  g.add(cylM(0.004, 0.004, 0.03, '#2a2a2a', 0, w * 1.25 + 0.01, 0, 0, 4)); g.userData.top = w * 1.25 + 0.04; return g; }
function partyHat(col, col2) { const g = new THREE.Group(); const cn = outline(mesh(new THREE.ConeGeometry(0.15, 0.36, 16), toonMat(col)), 0.008); cn.position.y = 0.18; g.add(cn);
  g.add(ball(0.05, col2, 0, 0.37, 0, 0.004, 8)); for (let i = 0; i < 3; i++) g.add(ball(0.025, col2, Math.cos(i * 2.1) * (0.11 - i * 0.03), 0.06 + i * 0.1, Math.sin(i * 2.1) * (0.11 - i * 0.03) + 0.02, 0, 6)); return g; }
function giftBox(col = '#3a8ae8', rib = '#ffd43b', s = 1) { const g = new THREE.Group(); g.add(box(0.36, 0.26, 0.3, col, 0, 0.13, 0, 0.006)); g.add(box(0.38, 0.06, 0.32, col, 0, 0.27, 0, 0.005));
  g.add(box(0.06, 0.3, 0.32, rib, 0, 0.15, 0, 0)); g.add(box(0.38, 0.3, 0.06, rib, 0, 0.15, 0, 0)); for (const s2 of [-1, 1]) { const b = ball(0.06, rib, s2 * 0.06, 0.33, 0, 0.004, 8); b.scale.set(1.3, 0.7, 0.6); g.add(b); } g.scale.setScalar(s); return g; }
function umbrella(col = '#1a1a22') { const g = new THREE.Group(); const d = outline(mesh(new THREE.SphereGeometry(0.72, 20, 8, 0, PI * 2, 0, PI * 0.42), toonMat(col, { side: THREE.DoubleSide })), 0.012); d.scale.y = 0.62; g.add(d);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.add(ball(0.025, '#8a8a8a', Math.cos(a) * 0.69, 0.0, Math.sin(a) * 0.69, 0, 5)); }
  g.add(cylM(0.012, 0.012, 1.0, '#2a2a2a', 0, -0.32, 0, 0.003, 6)); const hk = mesh(new THREE.TorusGeometry(0.05, 0.016, 6, 12, PI), toonMat('#5a3a24')); hk.position.set(0.05, -0.82, 0); hk.rotation.z = PI; g.add(hk); g.add(ball(0.03, '#2a2a2a', 0, 0.45, 0, 0.003, 6)); return g; }
function bouquet() { const g = new THREE.Group(); const cone = outline(mesh(new THREE.ConeGeometry(0.1, 0.34, 12, 1, true), toonMat('#f4ecd8', { side: THREE.DoubleSide })), 0.005); cone.rotation.x = PI; g.add(cone);
  for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.06 : 0; g.add(ball(0.045, ['#ffffff', '#f4c8d8', '#ffffff', '#e8e0f8'][i % 4], Math.cos(a) * r, 0.2 + 0.02 * (i % 2), Math.sin(a) * r, 0.003, 8)); } g.add(ball(0.04, '#4a8a3a', 0.07, 0.15, 0.03, 0.003, 6)); return g; }
function trophy() { const g = new THREE.Group(); const gold = '#e8b830'; g.add(box(0.2, 0.06, 0.2, '#3a2a1e', 0, 0.03, 0, 0.004)); g.add(cylM(0.025, 0.035, 0.14, gold, 0, 0.13, 0, 0.004, 10));
  const cup = outline(mesh(new THREE.CylinderGeometry(0.13, 0.05, 0.2, 18, 1, true), toonMat(gold, { side: THREE.DoubleSide })), 0.006); cup.position.y = 0.3; g.add(cup);
  for (const s of [-1, 1]) { const h = outline(mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12), toonMat(gold)), 0.003); h.position.set(s * 0.14, 0.31, 0); h.rotation.y = PI / 2; g.add(h); }
  g.add(ball(0.03, '#fff4b0', 0, 0.4, 0, 0, 6)); return g; }
function walkman() { const g = new THREE.Group(); g.add(rbox(0.12, 0.17, 0.035, 0.012, '#c8c8cc', 0, 0, 0, 0.003)); g.add(box(0.08, 0.05, 0.01, '#2a3a5a', 0, 0.025, 0.019, 0)); g.add(box(0.03, 0.015, 0.015, '#ff8a2a', 0.03, 0.09, 0, 0.002)); return g; }
function camTripod() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; const l = cylM(0.015, 0.015, 1.4, '#2a2a2a', Math.sin(a) * 0.22, 0.66, Math.cos(a) * 0.22, 0.003, 6); l.rotation.set(Math.cos(a) * 0.17, 0, -Math.sin(a) * 0.17); g.add(l); }
  g.add(box(0.24, 0.16, 0.12, '#1e1e22', 0, 1.42, 0, 0.005)); const lens = cylM(0.05, 0.05, 0.1, '#2a2a2a', 0, 1.42, 0.1, 0.004, 14); lens.rotation.x = PI / 2; g.add(lens);
  const led = mesh(new THREE.SphereGeometry(0.018, 8, 6), K.emissive('#ff2a1a', 2.4)); led.position.set(0.08, 1.48, 0.065); g.add(led); g.userData.led = led;
  const fl = mesh(new THREE.PlaneGeometry(0.1, 0.05), K.emissive('#ffffff', 0.4), { cast: false }); fl.position.set(-0.04, 1.53, 0.05); g.add(fl); g.userData.flash = fl; return g; }
function paperStack(n, seed) { const P = []; for (let i = 0; i < n; i++) P.push(part(G_BOX, [(hash(i, seed) - 0.5) * 0.04, 0.012 + i * 0.024, (hash(i, seed + 1) - 0.5) * 0.04], [0, (hash(i, seed + 2) - 0.5) * 0.2, 0], [0.32, 0.022, 0.24], i % 5 === 4 ? '#e8d8a0' : i % 7 === 3 ? '#c8e0f0' : '#f8f6f0')); const g = merged(P, 0.003); g.userData.h = n * 0.024; return g; }
function wineGlass(col = '#a8102a') { const g = new THREE.Group(); g.add(cylM(0.035, 0.035, 0.006, '#e8f0f4', 0, 0.003, 0, 0.002, 12)); g.add(cylM(0.006, 0.006, 0.08, '#e8f0f4', 0, 0.045, 0, 0.001, 6));
  const bowl = mesh(new THREE.CylinderGeometry(0.048, 0.022, 0.09, 14, 1, true), new THREE.MeshBasicMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }), { cast: false }); bowl.position.y = 0.13; g.add(bowl);
  g.add(cylM(0.04, 0.022, 0.05, col, 0, 0.11, 0, 0, 12)); g.scale.setScalar(1.5); return g; }
function napkin(col = '#c8302a') { const g = new THREE.Group(); const n = box(0.2, 0.025, 0.2, '#f8f4ec', 0, 0.012, 0, 0.003); n.rotation.y = PI / 4; g.add(n); const f = box(0.14, 0.03, 0.06, '#f8f4ec', 0, 0.035, 0, 0.003); f.rotation.y = PI / 4; g.add(f);
  const r = mesh(new THREE.TorusGeometry(0.03, 0.01, 6, 14), toonMat(col)); r.position.y = 0.04; r.rotation.y = PI / 4; g.add(r); return g; }
function suitcase(col = '#8a4a2a') { const g = new THREE.Group(); g.add(rbox(0.52, 0.4, 0.18, 0.04, col, 0, 0.2, 0, 0.006)); g.add(box(0.03, 0.4, 0.19, '#5a2a1a', -0.12, 0.2, 0, 0)); g.add(box(0.03, 0.4, 0.19, '#5a2a1a', 0.12, 0.2, 0, 0));
  const h = mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 12, PI), toonMat('#2a2a2a')); h.position.y = 0.41; g.add(h); return g; }
function movingBox(label) { const g = new THREE.Group(); const m = toonMat('#c89a5a'); const b = outline(mesh(new THREE.BoxGeometry(0.6, 0.44, 0.46), [m, m, toonMat('#d8aa6a'), m, toonMat('#ffffff', { map: tex(256, 192, (c, W, H) => { c.fillStyle = '#c89a5a'; c.fillRect(0, 0, W, H); c.fillStyle = '#b8884a'; c.fillRect(0, 0, W, 18);
    c.fillStyle = '#f4ecd8'; c.fillRect(34, 60, W - 68, 86); letter(c, label, W / 2, 104, 46, '#1a1a2a'); c.strokeStyle = 'rgba(80,50,20,0.5)'; c.lineWidth = 4; c.strokeRect(34, 60, W - 68, 86); }) }), m]), 0.006); b.position.y = 0.22; g.add(b);
  g.add(box(0.61, 0.02, 0.08, '#e8d8a0', 0, 0.445, 0, 0)); return g; }
function dniCard() { const g = new THREE.Group(); const t = tex(512, 320, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#dce8f4'); gr.addColorStop(1, '#f4e4d4'); c.fillStyle = gr; c.beginPath(); c.roundRect(0, 0, W, H, 26); c.fill();
    c.fillStyle = '#c8302a'; c.fillRect(0, 0, W, 54); letter(c, 'DOCUMENTO DE IDENTIDAD', W / 2, 29, 30, '#ffffff'); c.fillStyle = '#cfe0f0'; c.fillRect(28, 74, 150, 190); drawYou(c, 103, 170, 46);
    c.textAlign = 'left'; c.fillStyle = '#5a6a8a'; c.font = `700 24px ${FONT}`; c.fillText('NOMBRE', 205, 96); c.fillText('NACIMIENTO', 205, 176);
    c.fillStyle = '#1a2a4a'; c.font = `900 34px ${FONT}`; c.fillText('TÚ', 205, 132); c.fillStyle = '#c8302a'; c.font = `900 64px ${FONT}`; c.fillText('2001', 205, 236);
    c.strokeStyle = 'rgba(40,60,120,0.25)'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(430, 250, 20 + i * 10, 0, 7); c.stroke(); } });
  const m = mesh(new THREE.BoxGeometry(0.34, 0.214, 0.006), [toonMat('#e8e8f0'), toonMat('#e8e8f0'), toonMat('#e8e8f0'), toonMat('#e8e8f0'), toonMat('#ffffff', { map: t }), toonMat('#c8d0e0')]); g.add(outline(m, 0.003)); return g; }
const photoTex = (draw, cap) => tex(256, 300, (c, W, H) => { c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, W, H); c.fillStyle = '#9ac8e8'; c.fillRect(16, 16, W - 32, 210); c.fillStyle = '#7ab86a'; c.fillRect(16, 170, W - 32, 56); draw(c); if (cap) letter(c, cap, W / 2, 262, 26, '#3a3a5a', SERIF, 700); });
function photoCard(t) { const g = new THREE.Group(); const m = mesh(new THREE.PlaneGeometry(0.17, 0.2), toonMat('#ffffff', { map: t, side: THREE.DoubleSide }), { cast: false }); m.rotation.x = -PI / 2; m.position.y = 0.002; g.add(m); g.add(box(0.172, 0.002, 0.202, '#e8e4da', 0, 0.0, 0, 0)); return g; }
function ticket() { const g = new THREE.Group(); g.add(mesh(new THREE.PlaneGeometry(0.1, 0.16), toonMat('#ffffff', { side: THREE.DoubleSide, map: tex(96, 160, (c, W, H) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, W, H); letter(c, 'TURNO', W / 2, 30, 18, '#5a6a8a'); letter(c, 'A-123', W / 2, 80, 26, '#c8302a'); c.fillStyle = '#8a8a9a'; for (let i = 0; i < 3; i++) c.fillRect(14, 112 + i * 12, W - 28, 4); }) }), { cast: false })); return g; }
function mic() { const g = new THREE.Group(); g.add(cylM(0.02, 0.016, 0.2, '#2a2a2e', 0, 0, 0, 0.003, 10)); g.add(ball(0.04, '#8a8a92', 0, 0.12, 0, 0.003, 12)); g.add(box(0.05, 0.03, 0.005, '#e8302a', 0, 0.03, 0.021, 0)); g.rotation.x = 0; return g; }
function hourglass() { const g = new THREE.Group(), wood = '#8a5a30';
  for (const y of [-1.38, 1.38]) { g.add(cylM(0.98, 0.98, 0.16, wood, 0, y, 0, 0.02, 32)); g.add(cylM(0.9, 0.9, 0.06, '#e8b830', 0, y + (y > 0 ? -0.1 : 0.1), 0, 0.01, 32)); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.5; g.add(cylM(0.06, 0.06, 2.62, wood, Math.cos(a) * 0.84, 0, Math.sin(a) * 0.84, 0.01, 10)); for (const y of [-0.9, 0, 0.9]) g.add(ball(0.09, wood, Math.cos(a) * 0.84, y, Math.sin(a) * 0.84, 0.006, 10)); }
  const pts = []; for (let i = 0; i <= 30; i++) { const y = -1.28 + 2.56 * i / 30, k = Math.abs(y) / 1.28; pts.push(new THREE.Vector2(0.07 + 0.62 * Math.sin(Math.min(1, k * 1.15) * PI / 2) * (1 - 0.25 * Math.max(0, k - 0.85) / 0.15), y)); }
  const glass = mesh(new THREE.LatheGeometry(pts, 40), new THREE.MeshToonMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide, gradientMap: IK.PLANET_GRAD() }), { cast: false }); g.add(glass);
  const rimG = mesh(new THREE.LatheGeometry(pts, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false }), { cast: false }); rimG.scale.setScalar(1.02); g.add(rimG);
  const sandM = toonMat('#f0c060');
  const topS = mesh(new THREE.ConeGeometry(0.6, 0.95, 32), sandM); topS.rotation.x = PI; const topG = new THREE.Group(); topG.position.y = 0.1; topS.position.y = 0.475; topG.add(topS); g.add(topG);
  const botS = mesh(new THREE.ConeGeometry(0.66, 0.7, 32), sandM); botS.position.y = 0.35; const botG = new THREE.Group(); botG.position.y = -1.27; botG.add(botS); g.add(botG);
  const stream = mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), toonMat('#f8d070'), { cast: false }); g.add(stream);
  g.userData = { set(k, s) { const a = Math.max(0.05, Math.cbrt(1 - k)), b = Math.max(0.05, Math.cbrt(k)); topG.scale.setScalar(a); botG.scale.setScalar(b); const y0 = 0.1, y1 = -1.27 + 0.7 * b; stream.position.y = (y0 + y1) / 2; stream.scale.y = y0 - y1; stream.visible = s !== false && k < 0.99; } };
  g.userData.set(0.2); return g; }

export async function build(ctx) {
  const { scene, tl } = ctx;
  const O = { city: V(0, 0, 0), bday: V(700, 0, 0), lab: V(1400, 0, 0), garden: V(2100, 0, 0), din: V(2800, 0, 0), space: V(3500, 0, 0), station: V(4200, 0, 0),
    park: V(4900, 0, 0), bath: V(5600, 0, 0), cem: V(6300, 0, 0), gala: V(7000, 0, 0), office: V(7700, 0, 0) };
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const G = {}; for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  for (const k of ['cityGrey', 'cityTL', 'cityFut', 'cityEve']) O[k] = O.city; O.labN = O.lab; O.bdayMove = O.bday; O.cemHigh = O.cem; // sets that share a place
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, holdIn, holdBoth, place, front, headW, handOf, handsToFace, clap, scratchHead, crossArms } = P;
  const fx = IK.fxPool(scene, 520, 4), spr = fx.spr, light = fx.light;
  const props = []; const pp = (o) => { props.push(prop(scene, o)); return o; };
  const wT = (text, n = 0, after = 0) => IK.wordT(tl, text, n, after);
  // framings for the 16:9 frame (sx = the wanted screen x)
  const A = (T, o = {}) => S.aim(T, { ...o, sx: SX(o.sx ?? 0.5) });
  const AF = (Pp, T, o = {}) => S.aimFrom(Pp, T, { ...o, sx: SX(o.sx ?? 0.5) });

  // ---------------------------------------------------------------- cast (the same people as chapter 1, fifty and a hundred years on)
  const you = IK.makeYou(ctx, 'hoy');
  const ghostA = IK.makeYou(ctx, 'hoy'), ghostB = IK.makeYou(ctx, 'hoy');
  const fam = IK.makeFamily(ctx);
  const frV = IK.makePerson(ctx, 'vecina', { seed: 91, palette: { ...IK.PAL.vecina, top: '#8a4ae8', top2: '#6a2ac8', bob: '#e8b040' } });
  const frM = IK.makePerson(ctx, 'vecino', { seed: 93, palette: { ...IK.PAL.vecino, top: '#2ab0a0', top2: '#1a8a7a', shortBeard: undefined } });
  const frN = IK.makePerson(ctx, 'nina', { seed: 95, scale: 0.97, palette: { ...IK.PAL.vecina, top: '#ffb03a', top2: '#e8901e', bob: '#3a2414' } });
  const sci = ['cientifico', 'cientifica', 'cientifico', 'cientifica'].map((r, i) => IK.makePerson(ctx, r, { seed: 60 + i * 3,
    palette: { ...IK.PAL[r], ...(i % 3 === 1 ? { mop: '#2a1a12', bob: r === 'cientifica' ? '#2a1a12' : undefined, mustache: undefined } : i % 3 === 2 ? { mop: '#8a4a22', bob: r === 'cientifica' ? '#e8c060' : undefined, glasses: '#1a3a8a' } : {}) } }));
  const hijo = IK.makePerson(ctx, 'padre', { seed: 121, palette: { ...IK.PAL.padre, top: '#4a6a9a', top2: '#34507a', mop: HAIR, mustache: HAIR } });
  const hija = IK.makePerson(ctx, 'madre', { seed: 123, palette: { ...IK.PAL.madre, top: '#c84a6a', top2: '#a8304e', bob: '#8a3a22', skirt: '#3a3a5a' } });
  const nieto = IK.makePerson(ctx, 'vecino', { seed: 125, palette: { ...IK.PAL.vecino, top: '#7a4ab0', top2: '#5a3090', mop: '#3a2418', shortBeard: '#3a2418' } });
  const nieta = IK.makePerson(ctx, 'vecina', { seed: 127, palette: { ...IK.PAL.vecina, top: '#2aa0a0', top2: '#1a7a7a', bob: '#8a3a22', skirt: '#2a3a5a' } });
  const bisnieto = IK.makePerson(ctx, 'nino', { seed: 129, palette: { ...IK.PAL.nino, top: '#ffd43b', top2: '#e8b020', mop: '#8a3a22' } });
  const funci = IK.makePerson(ctx, 'funcionario');
  const neigh = IK.makePerson(ctx, 'vecina', { seed: 141, palette: { ...IK.PAL.vecina, top: '#ff8ab0', top2: '#e8608a', bob: '#2a1a12', skirt: '#3a6a8a' } });
  const host = IK.makePerson(ctx, 'presentador', { palette: { ...IK.PAL.presentador, top: '#5a2a8a', top2: '#3a1a6a', tie: '#5af0ff' } });
  const fut = [0, 1, 2, 3, 4, 5].map((i) => IK.makePerson(ctx, 'futuro' + i));
  const fut2 = [1, 3, 0, 4].map((i, k) => IK.makePerson(ctx, 'futuro' + i, { seed: 160 + k * 7, palette: { ...IK.PAL['futuro' + i], top: ['#ff5ab0', '#3ac8ff', '#c8e83a', '#ff8a3a'][k], top2: ['#d83a90', '#2aa0d8', '#a0c02a', '#d86a1a'][k] } }));
  const pup = new Dog({ palette: 'cream', pup: true, scale: 0.6, seed: 7 }); scene.add(pup.root); ctx.actor(pup.root);
  const named = { you, ghostA, ghostB, ...fam, frV, frM, frN, sci0: sci[0], sci1: sci[1], sci2: sci[2], sci3: sci[3], hijo, hija, nieto, nieta, bisnieto, funci, neigh, host };
  fut.forEach((c, i) => { named['fut' + i] = c; }); fut2.forEach((c, i) => { named['futB' + i] = c; });
  for (const [k, c] of Object.entries(named)) { c.name = k; c.root.name = k; }
  pup.root.name = 'pup';
  const everyone = Object.values(named);
  const faded = new Set(); // characters faded this frame (restored in frame())
  // a fade that keeps the current colours (setAge changes the original materials after IK.fade has cloned them)
  const ghost = (c, k) => { const obj = c.root || c; faded.add(obj);
    obj.traverse((o) => { const a = o.userData.fadeOrig, b = o.userData.fadeMat; if (!a || !b) return; const Aa = [].concat(a), B = [].concat(b);
      Aa.forEach((m, i) => { const n = B[i]; if (!n) return; if (m.color && n.color) n.color.copy(m.color); n.map = m.map; n.userData.op0 = m.opacity ?? 1; }); });
    IK.fade(obj, k); };
  const dissolveC = (c, k, t, o = {}) => { ghost(c, 1 - k); if (k <= 0 || k >= 1) return; const b = new THREE.Box3().setFromObject(c.root), s = b.getSize(V()), ce = b.getCenter(V());
    for (let i = 0; i < (o.n ?? 26); i++) { const u = (k * 1.3 + hash(i, 3)) % 1, p = ce.clone().add(V((hash(i, 1) - 0.5) * s.x, (hash(i, 2) - 0.5) * s.y + u * s.y * 0.8, (hash(i, 4) - 0.5) * s.z));
      spr(o.kind || 'gold', p, (o.size ?? 0.14) * (1 - u), { add: true, op: Math.sin(PI * u), col: o.col || '#ffe08a', rot: t * 2 + i }); } };
  // aged pose + cane in one call
  const oldGuy = (c, t, set, x, z, o = {}, gy = 0) => { guy(c, t, set, x, z, IK.aged(c, o)); IK.cane(c, P, { groundY: O[set].y + gy }); };

  // things the cast wear: party hats, your disguise (coat, hat, sunglasses, the name tag), the old headphones
  const hatCols = [['#e8302a', '#ffd43b'], ['#3ab0ff', '#ffffff'], ['#5ae87a', '#e8302a'], ['#c86aff', '#ffd43b'], ['#ffd43b', '#3a6ac8']];
  const hats = [fam.luis, frV, frM, frN, you].map((c, i) => { const h = partyHat(...hatCols[i]); h.position.set(0.08, 0.36, 0.05); h.rotation.set(-0.15, 0, -0.3); h.visible = false; c.head.add(h); return h; });
  const coat = new THREE.Group(); you.torso.add(coat); coat.visible = false; const sleeves = [];
  { const cm = toonMat('#c8a070', { side: THREE.DoubleSide }), dk = toonMat('#9a7848');
    const body = outline(mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.95, 28, 1, true, 0.42, PI * 2 - 0.84), cm), 0.012); body.position.y = 0.26; body.scale.z = 0.88; coat.add(body);
    for (const s of [-1, 1]) { const lap = box(0.1, 0.4, 0.03, '#b89060', s * 0.13, 0.52, 0.262, 0.006); lap.rotation.set(-0.12, s * 0.4, s * 0.22); coat.add(lap); }
    const col = outline(mesh(new THREE.TorusGeometry(0.21, 0.055, 8, 22), dk), 0.008); col.rotation.x = PI / 2; col.position.y = 0.74; col.scale.set(1, 0.86, 1); coat.add(col);
    const belt = mesh(new THREE.TorusGeometry(0.34, 0.026, 6, 28), dk); belt.rotation.x = PI / 2; belt.position.y = 0.2; belt.scale.set(1, 0.88, 1); coat.add(belt);
    for (const a of you.arms) { const s1 = outline(mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.3, 12), cm), 0.008); s1.position.y = -0.15; a.sh.add(s1); const s2 = outline(mesh(new THREE.CylinderGeometry(0.062, 0.075, 0.25, 12), cm), 0.008); s2.position.y = -0.13; a.el.add(s2); sleeves.push(s1, s2); } }
  const tagT = IK.dyn(256, 176), tagM = mesh(new THREE.PlaneGeometry(0.3, 0.2), toonMat('#ffffff', { map: tagT.tex }), { cast: false }); tagM.position.set(-0.13, 0.47, 0.27); tagM.rotation.set(-0.1, -0.35, 0); coat.add(tagM);
  const tagDraw = (nm, cross, nm2, k2 = 1) => (c, Wd, Hd) => { c.fillStyle = '#d8302a'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#ffffff'; c.fillRect(10, 60, Wd - 20, Hd - 72); letter(c, 'HOLA, ME LLAMO', Wd / 2, 32, 30, '#ffffff');
    const y1 = nm2 ? 92 : 116; c.font = `900 ${nm2 ? 40 : nm.length > 6 ? 52 : 62}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = nm2 ? '#7a7a8a' : '#1a1a2a'; c.fillText(nm, Wd / 2, y1);
    if (cross) { c.strokeStyle = '#d8302a'; c.lineWidth = 7; c.beginPath(); c.moveTo(Wd / 2 - 60, y1 + 4); c.lineTo(Wd / 2 - 60 + 120 * cross, y1 - 4); c.stroke(); }
    if (nm2) { c.save(); c.beginPath(); c.rect(0, 112, 30 + (Wd - 40) * k2, 60); c.clip(); c.font = `italic 900 48px ${FONT}`; c.fillStyle = '#1e3a8a'; c.fillText(nm2, Wd / 2, 142); c.restore(); } };
  const fedora = new THREE.Group(); you.head.add(fedora); fedora.visible = false; fedora.position.set(0, 0.3, -0.02); fedora.rotation.x = -0.12;
  { fedora.add(cylM(0.58, 0.58, 0.03, '#5a4a3a', 0, 0, 0, 0.008, 30)); fedora.add(cylM(0.34, 0.38, 0.27, '#5a4a3a', 0, 0.145, 0, 0.008, 24)); fedora.add(cylM(0.385, 0.385, 0.07, '#2a2018', 0, 0.05, 0, 0, 24)); }
  const shades = new THREE.Group(); you.head.add(shades); shades.visible = false;
  { for (const s of [-1, 1]) { const l = mesh(new THREE.CircleGeometry(0.105, 18), toonMat('#121418')); l.position.set(s * 0.145, 0.03, 0.392); l.rotation.y = s * 0.36; l.scale.y = 0.78; shades.add(l); }
    shades.add(box(0.12, 0.025, 0.02, '#111111', 0, 0.05, 0.41, 0)); }
  const phones = new THREE.Group(); you.head.add(phones); phones.visible = false;
  { const band = outline(mesh(new THREE.TorusGeometry(0.47, 0.035, 8, 28, PI), toonMat('#3a3a40')), 0.006); phones.add(band);
    for (const s of [-1, 1]) { const cup = cylM(0.15, 0.15, 0.09, '#3a3a40', s * 0.46, 0.0, 0, 0.006, 18); cup.rotation.z = PI / 2; phones.add(cup); const pad = cylM(0.135, 0.135, 0.05, '#ff8a2a', s * 0.41, 0.0, 0, 0.004, 18); pad.rotation.z = PI / 2; phones.add(pad); } }
  // the ghosts' own disguises (a different hat and a scarf each: other lives)
  const gHat = new THREE.Group(); ghostA.head.add(gHat); gHat.position.set(0, 0.36, 0); { gHat.add(cylM(0.36, 0.36, 0.05, '#2a3a5a', 0, 0, 0.06, 0.008, 24)); gHat.add(cylM(0.4, 0.4, 0.16, '#2a3a5a', 0, 0.1, 0, 0.008, 24)); }
  const gScarf = outline(mesh(new THREE.TorusGeometry(0.2, 0.07, 8, 20), toonMat('#3ab06a')), 0.006); gScarf.rotation.x = PI / 2; gScarf.position.y = 0.72; ghostB.torso.add(gScarf);
  const wear = [...hats, coat, ...sleeves, fedora, shades, phones];

  // ---------------------------------------------------------------- skies
  const sky = K.sky(scene, {});
  const tlClouds = IK.clouds(scene, { n: 14, r: 160, y: 70, size: 10 });
  const skyOf = (c, o = {}) => () => { sky.visible = true; sky.setColors(c.top, c.mid, c.hor); tlClouds.visible = !!o.clouds; };
  const indoor = () => { sky.visible = false; tlClouds.visible = false; };

  // ================================================================ CITY (the street of chapter 1; the café terrace; in the future: glass towers, holo signs, pods)
  const city = IK.city(G.city, { seed: 4, lit: true }); const C = city.C, Y0 = C.walkY;
  const cars = city.group.children.filter((o) => o.isGroup && Math.abs(Math.abs(o.position.z) - 4) < 0.01 && o.position.y === 0);
  const futG = new THREE.Group(); G.city.add(futG); const towers = [];
  { const tT = [0, 1, 2].map((k) => { const d = (lit) => IK.mkCanvas(128, 512, (c, Wd, Hd) => { c.fillStyle = lit ? '#05070c' : ['#7ab8d8', '#9ac8c0', '#a8a8d8'][k]; c.fillRect(0, 0, Wd, Hd);
      for (let y = 6; y < Hd; y += 14) for (let x = 6; x < Wd; x += 16) { const on = hash(x * 3 + y, k + 5) > (lit ? 0.45 : 2); c.fillStyle = lit ? (on ? ['#ffd8a0', '#a8f0ff', '#ff9ad8'][(x + y) % 3] : '#05070c') : (hash(x + y * 7, k) > 0.5 ? '#d8f0ff' : '#5a8ab0'); c.fillRect(x, y, 11, 8); }
      if (!lit) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, 0, 10, Hd); } });
      return { map: IK.texOf(d(false)), em: IK.texOf(d(true)) }; });
    for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, x = -90 + (i >> 1) * 11 + hash(i, 501) * 5, z = s * (22 + 22 * hash(i, 502)), h = 34 + 50 * hash(i, 503), w = 8 + 6 * hash(i, 504), k = i % 3;
      const tw = new THREE.Group(); tw.position.set(x, 0, z); futG.add(tw);
      const m = new THREE.MeshToonMaterial({ color: '#ffffff', map: tT[k].map.clone(), emissiveMap: tT[k].em.clone(), emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0, gradientMap: IK.PLANET_GRAD() });
      m.map.repeat.set(1, h / 40); m.map.wrapT = THREE.RepeatWrapping; m.map.needsUpdate = true; m.emissiveMap.repeat.copy(m.map.repeat); m.emissiveMap.wrapT = THREE.RepeatWrapping; m.emissiveMap.needsUpdate = true;
      const b = mesh(new THREE.BoxGeometry(w, h, w * 0.8), m); b.position.y = h / 2; tw.add(outline(b, 0.05));
      if (i % 3 === 0) { const sp = outline(mesh(new THREE.ConeGeometry(w * 0.3, 8, 4), toonMat('#c8d8e8')), 0.04); sp.position.y = h + 4; sp.rotation.y = PI / 4; tw.add(sp); }
      if (i % 4 === 1) { const ring = mesh(new THREE.TorusGeometry(w * 0.62, 0.35, 6, 32), K.emissive('#5af0ff', 1.6)); ring.rotation.x = PI / 2; ring.position.y = h * 0.8; tw.add(ring); }
      tw.userData = { h, m, t0: hash(i, 505) }; towers.push(tw); }
    const holoT = (s, col) => tex(512, 160, (c, Wd, Hd) => { c.fillStyle = 'rgba(10,20,40,0.55)'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = col; c.lineWidth = 8; c.strokeRect(6, 6, Wd - 12, Hd - 12); c.font = `900 ${s.length > 10 ? 54 : 70}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, Wd / 2, Hd / 2 + 4); });
    futG.userData.holo = [];
    for (const [s, col, x, y, z, ry] of [['AEROTAXI', '#5af0ff', 9, 7.5, -8.2, 0], ['VIAJES A MARTE', '#ff6ad8', -6, 8.5, 8.2, PI], ['HOLO-CINE', '#ffe05a', 22, 6.5, 8.2, PI], ['NUBE 9', '#7aff9a', -18, 7.0, -8.2, 0],
      ['BAR ÓRBITA', '#ff9a3a', -2.5, 6.0, -8.2, 0], ['TELETRANSPORTE', '#9a8aff', 3.5, 9.5, 8.2, PI], ['ROBOTS 2x1', '#5af0ff', -12, 5.5, 8.2, PI]]) {
      const hm = mesh(new THREE.PlaneGeometry(4.2, 1.3), new THREE.MeshBasicMaterial({ map: holoT(s, col), transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }), { cast: false }); hm.position.set(x, y, z); hm.rotation.y = ry; futG.add(hm); futG.userData.holo.push(hm); }
    // glowing kerb strips and floating street lights
    for (const s of [-1, 1]) { const st = mesh(new THREE.BoxGeometry(150, 0.05, 0.1), K.emissive('#5af0ff', 1.4), { cast: false }); st.position.set(0, 0.19, s * 5.0); futG.add(st); }
    for (let i = 0; i < 12; i++) { const x = -40 + i * 7.5, s = i % 2 ? 1 : -1; const orb = mesh(new THREE.SphereGeometry(0.28, 14, 10), K.emissive(['#ff8ad8', '#8af0ff'][i % 2], 1.8), { cast: false }); orb.position.set(x, 5.4, s * 5.6); futG.add(orb); }
    futG.userData.pods = [0, 1, 2].map((i) => { const g = new THREE.Group(); g.add(rbox(2.4, 0.7, 1.2, 0.3, ['#ff6a3a', '#f4f4f8', '#3a8aff'][i], 0, 0, 0, 0.012)); g.add(rbox(1.2, 0.5, 1.0, 0.25, '#3a5a8a', 0.2, 0.45, 0, 0.01));
      const gl = mesh(new THREE.TorusGeometry(0.5, 0.06, 6, 20), K.emissive('#5af0ff', 2)); gl.rotation.x = PI / 2; gl.position.y = -0.4; g.add(gl); futG.add(g); return g; }); }
  const setFuture = (k) => { futG.visible = k > 0; for (const c of cars) c.visible = k <= 0; towers.forEach((tw) => { const u = clamp01(k * 1.6 - tw.userData.t0 * 0.6); tw.scale.set(1, Math.max(0.001, u), 1); tw.visible = u > 0.002; }); };
  // the café terrace (back pavement, x 6.6): two tables, an awning, the blackboard
  const CAF = [6.6, -7.3];
  { const P2 = [], cx = CAF[0], cz = CAF[1];
    for (const [dx, dz] of [[0, 0], [2.3, 0.4]]) { const x = cx + dx, z = cz + dz; P2.push(part(G_CYL, [x, Y0 + 0.73, z], [0, 0, 0], [0.42, 0.04, 0.42], '#f4f0e6'), part(G_CYL, [x, Y0 + 0.36, z], [0, 0, 0], [0.04, 0.72, 0.04], '#3a3a3a'), part(G_CYL, [x, Y0 + 0.02, z], [0, 0, 0], [0.25, 0.04, 0.25], '#3a3a3a'));
      for (const s of [-1, 1]) { const side = dx === 0, ch = x + s * (side ? 0.4 : 0.62), cz2 = side ? z - 0.52 : z;
        P2.push(part(G_BOX, [ch, Y0 + 0.45, cz2], [0, 0, 0], [0.42, 0.05, 0.42], '#c8a060'), side ? part(G_BOX, [ch, Y0 + 0.75, cz2 - 0.2], [0, 0, 0], [0.42, 0.6, 0.04], '#c8a060') : part(G_BOX, [ch + s * 0.2, Y0 + 0.75, z], [0, 0, 0], [0.04, 0.6, 0.42], '#c8a060'));
        for (const [a, b] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) P2.push(part(G_CYL, [ch + a, Y0 + 0.22, cz2 + b], [0, 0, 0], [0.018, 0.45, 0.018], '#3a3a3a')); } }
    P2.push(part(G_BOX, [cx - 1.4, Y0 + 0.55, cz - 0.4], [0, 0.3, 0], [0.5, 1.1, 0.05], '#2a2a2a'), part(G_BOX, [cx + 3.9, Y0 + 0.3, cz - 0.9], [0, 0, 0], [0.9, 0.6, 0.4], '#8a5a3a'));
    for (let j = 0; j < 5; j++) P2.push(part(G_BALL, [cx + 3.6 + j * 0.15, Y0 + 0.72 + 0.08 * hash(j, 3), cz - 0.9], [0, 0, 0], 0.16, j % 2 ? '#4a8a3a' : '#e85a7a'));
    G.city.add(merged(P2, 0.006));
    const bb = mesh(new THREE.PlaneGeometry(0.46, 0.7), toonMat('#ffffff', { map: tex(128, 192, (c, Wd, Hd) => { c.fillStyle = '#1e2a22'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#c8a060'; c.lineWidth = 8; c.strokeRect(0, 0, Wd, Hd); letter(c, 'CAFÉ', Wd / 2, 40, 30, '#f4f0e6'); c.fillStyle = '#f4f0e6'; for (let i = 0; i < 4; i++) c.fillRect(20, 80 + i * 24, 60 + 20 * hash(i, 1), 5); c.fillStyle = '#ff8ab0'; c.beginPath(); c.arc(98, 160, 12, 0, 7); c.fill(); }), side: THREE.DoubleSide }), { cast: false });
    bb.position.set(cx - 1.4, Y0 + 0.65, cz - 0.37); bb.rotation.y = 0.3; G.city.add(bb);
    const awT = tex(256, 64, (c, Wd, Hh) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4ecd8' : '#c83a5a'; c.fillRect(i * Wd / 8, 0, Wd / 8, Hh); } });
    const aw = outline(mesh(new THREE.PlaneGeometry(5.4, 1.6), toonMat('#ffffff', { map: awT, side: THREE.DoubleSide })), 0.008); aw.position.set(cx + 1.1, Y0 + 2.95, -C.facade + 0.7); aw.rotation.x = -PI / 2 + 0.45; G.city.add(aw);
    const val = mesh(new THREE.PlaneGeometry(5.4, 0.25), toonMat('#ffffff', { map: awT, side: THREE.DoubleSide })); val.position.set(cx + 1.1, Y0 + 2.6, -C.facade + 1.42); G.city.add(val); }
  const cups = [0, 1].map(() => pp(new THREE.Group())); cups.forEach((g, i) => { g.add(cylM(0.05, 0.04, 0.08, '#ffffff', 0, 0.04, 0, 0.003, 12)); g.add(cylM(0.045, 0.045, 0.005, '#6a3a1e', 0, 0.078, 0, 0, 12)); g.add(cylM(0.08, 0.08, 0.008, '#ffffff', 0, 0.004, 0, 0.002, 14)); const h = mesh(new THREE.TorusGeometry(0.02, 0.007, 6, 10), toonMat('#ffffff')); h.position.set(0.055, 0.045, 0); g.add(h); });

  // ================================================================ BDAY (Luis turns 70: the living room, the banner, the cake with the 7 and the 0; later, your moving boxes)
  const broom = K.room({ w: 11, d: 9, h: 3.0, wall: 'wallpaper', wallColor: '#e8d4b0', floor: 'boards', floorColor: '#8a5a38', window: { wall: 'left', x: 0.6, y: 1.55, w: 1.7, h: 1.5, view: 'day', light: 1.3, curtains: '#3a7a6a' }, door: { wall: 'right', x: -1.6 }, seed: 81 });
  G.bday.add(broom.group);
  K.wallDecor(broom.decor('back'), { w: 11, h: 3.0, frames: 4, avoid: [[-2.8, 1.75, 2.8, 2.75], [3.9, 0.9, 5.1, 2.6], [2.2, 1.7, 3.8, 2.7], [-4.4, 1.2, -2.9, 2.7]], seed: 83 });
  K.wallDecor(broom.decor('left'), { w: 9, h: 3.0, frames: 2, avoid: [[-0.4, 0.7, 1.6, 2.4]], seed: 85 });
  const bParty = new THREE.Group(); G.bday.add(bParty);
  const BT = [-0.3, -2.3]; // the party table (top y 0.76)
  { const bt = tex(1024, 170, (c, Wd, Hd) => { c.fillStyle = '#ffd43b'; c.beginPath(); c.roundRect(4, 14, Wd - 8, Hd - 28, 30); c.fill(); c.lineWidth = 8; c.strokeStyle = '#111'; c.stroke(); stroked(c, '¡FELICES 70, LUIS!', Wd / 2, Hd / 2 + 4, 84, '#e8302a', 12); });
    const bn = mesh(new THREE.PlaneGeometry(4.6, 0.76), toonMat('#ffffff', { map: bt }), { cast: false }); bn.position.set(0, 2.42, -4.43); bParty.add(bn);
    bunting(bParty, [V(-5.4, 2.9, -4.4), V(-2.45, 2.9, -4.4)], { n: 7, sag: 0.25 }); bunting(bParty, [V(2.45, 2.9, -4.4), V(5.4, 2.9, -4.4)], { n: 7, sag: 0.25 }); bunting(bParty, [V(-5.4, 2.85, -4.4), V(-5.4, 2.85, 2.0)], { n: 12 });
    stringLights(bParty, [V(-5.3, 2.95, -1.0), V(0, 2.92, -1.2), V(5.3, 2.95, -1.0)], { n: 20, sag: 0.18 });
    const P2 = []; P2.push(part(G_BOX, [BT[0], 0.73, BT[1]], [0, 0, 0], [2.6, 0.06, 1.0], '#7a4a2a')); for (const [dx, dz] of [[-1.2, -0.42], [1.2, -0.42], [-1.2, 0.42], [1.2, 0.42]]) P2.push(part(G_BOX, [BT[0] + dx, 0.36, BT[1] + dz], [0, 0, 0], [0.07, 0.72, 0.07], '#6a3e22'));
    for (let i = 0; i < 9; i++) P2.push(part(G_CYL, [BT[0] + 0.1 + i * 0.13, 0.81, BT[1] - 0.3 + 0.55 * (i % 2)], [0, 0, 0], [0.04, 0.1, 0.04], ['#e83a3a', '#3a8ae8', '#ffd43b', '#5ae87a'][i % 4]));
    for (const [x, z] of [[-0.85, 0.25], [0.45, 0.25], [-0.15, -0.3], [0.95, -0.25]]) P2.push(part(G_CYL, [BT[0] + x, 0.765, BT[1] + z], [0, 0, 0], [0.13, 0.012, 0.13], '#ffffff'));
    bParty.add(merged(P2, 0.007));
    const cloth = mesh(new THREE.BoxGeometry(2.75, 0.02, 1.1), toonMat('#ffffff', { map: tex(128, 64, (c) => { c.fillStyle = '#fff6f0'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#ff9ab0'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 37) % 128, (i * 23) % 64, 4, 0, 7); c.fill(); } }) })); cloth.position.set(BT[0], 0.765, BT[1]); bParty.add(outline(cloth, 0.004));
    const P3 = []; // the living room: sofa, sideboard, armchair, bookcase, plants
    P3.push(part(G_BOX, [-4.2, 0.3, -1.6], [0, 0, 0], [1.1, 0.6, 2.6], '#3a6a8a'), part(G_BOX, [-4.65, 0.78, -1.6], [0, 0, 0], [0.25, 0.65, 2.6], '#3a6a8a'), part(G_BOX, [-4.2, 0.55, -2.95], [0, 0, 0], [1.1, 0.35, 0.22], '#2e5a78'), part(G_BOX, [-4.2, 0.55, -0.25], [0, 0, 0], [1.1, 0.35, 0.22], '#2e5a78'));
    P3.push(part(G_BOX, [3.6, 0.45, -4.15], [0, 0, 0], [1.4, 0.9, 0.5], '#6a3e22'), part(G_CYL, [3.2, 1.05, -4.15], [0, 0, 0], [0.12, 0.25, 0.12], '#c83a5a'));
    P3.push(part(G_BOX, [5.15, 1.1, 0.6], [0, 0, 0], [0.5, 2.2, 1.8], '#7a5030')); for (let i = 0; i < 4; i++) for (let k = 0; k < 8; k++) P3.push(part(G_BOX, [4.95, 0.45 + i * 0.5, -0.15 + k * 0.2], [0, 0, (hash(i, k) - 0.5) * 0.12], [0.28, 0.36, 0.14], ['#c83a2a', '#3a6ac8', '#e8b830', '#3a8a5a', '#8a3a8a'][(i + k) % 5]));
    P3.push(part(G_BOX, [3.4, 0.35, 1.4], [0, -0.6, 0], [1.0, 0.7, 0.9], '#a83a4a'), part(G_BOX, [3.75, 0.8, 1.65], [0, -0.6, 0], [0.9, 0.7, 0.25], '#a83a4a'));
    for (const [x, z] of [[-5.0, -4.0], [5.0, -4.0], [-5.0, 3.6]]) { P3.push(part(G_CYL, [x, 0.25, z], [0, 0, 0], [0.22, 0.5, 0.22], '#b8603a')); for (let j = 0; j < 6; j++) P3.push(part(G_BALL, [x + (hash(j, x) - 0.5) * 0.4, 0.75 + 0.5 * hash(j, 2), z + (hash(j, 3) - 0.5) * 0.3], [0, 0, 0], 0.2, '#3a7a3a')); }
    G.bday.add(merged(P3, 0.007));
    const rug = mesh(new THREE.CircleGeometry(2.6, 32), toonMat('#a83a4a'), { cast: false }); rug.rotation.x = -PI / 2; rug.position.set(0, 0.01, -1.6); rug.scale.y = 0.7; G.bday.add(rug); }
  const bCake = cake('#f4b8c8', 1.3); bCake.position.set(BT[0] - 0.55, 0.775, BT[1] - 0.05); bParty.add(bCake);
  const candles = [numCandle('7', '#4ab0ff'), numCandle('0', '#ff5a8a')]; candles.forEach((cd, i) => { cd.position.set(BT[0] - 0.55 - 0.075 + i * 0.15, 0.775 + 0.39, BT[1] - 0.05); bParty.add(cd); });
  const CANDLE_TOP = candles.map((cd) => W3('bday', cd.position.x, cd.position.y + cd.userData.top + 0.03, cd.position.z));
  const balloonsB = []; { const bT = (ch) => tex(160, 220, (c) => { c.clearRect(0, 0, 160, 220); c.font = `900 210px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = '#111'; c.strokeText(ch, 80, 114); c.fillStyle = '#e8b830'; c.fillText(ch, 80, 114); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(52, 60, 10, 26, 0.3, 0, 7); c.fill(); });
    ['7', '0'].forEach((ch, i) => { const g = new THREE.Group(); g.position.set(-4.0 + i * 0.66, 2.05, -3.9); bParty.add(g); const m = mesh(new THREE.PlaneGeometry(0.62, 0.86), toonMat('#ffffff', { map: bT(ch), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), { cast: false }); g.add(m); g.add(cylM(0.004, 0.004, 1.2, '#efefef', 0, -1.0, 0, 0, 4)); balloonsB.push(g); });
    for (let i = 0; i < 9; i++) { const b = new THREE.Group(); b.position.set(2.4 + (i % 4) * 0.38, 2.15 + 0.25 * (i % 2), -4.0 + 0.3 * (i >> 2)); bParty.add(b); const s = outline(mesh(new THREE.SphereGeometry(0.2, 16, 12), toonMat(['#ff4a6a', '#ffd43b', '#3ab0ff', '#5ae87a', '#c86aff'][i % 5])), 0.006); s.scale.y = 1.2; b.add(s); b.add(cylM(0.003, 0.003, 0.8, '#efefef', 0, -0.6, 0, 0, 4)); balloonsB.push(b); } }
  const bClock = IK.wallClock({ r: 0.26 }); bClock.position.set(4.5, 2.15, -4.42); G.bday.add(bClock); bClock.userData.tick = null;
  const confB = IK.cosmicDust(G.bday, { center: [0, 1.7, -2.4], size: [7, 2.6, 3], n: 220, cols: ['#ff4a6a', '#ffd43b', '#3ab0ff', '#5ae87a'], s: 0.05, speed: 0.05, op: 0.9 });
  // your moving day, years later (hide4): boxes «VIDA 3/4/5», the calendar on the wall
  const bMove = new THREE.Group(); G.bday.add(bMove);
  { [['VIDA 3', -1.2, -3.7, 0.1], ['VIDA 4', -0.55, -3.75, -0.1], ['VIDA 4', -0.9, -3.72, 0.05, 0.44], ['VIDA 5', 1.9, -3.4, 0.25], ['VIDA 5', 2.5, -3.9, -0.2], ['VIDA 6', 0.7, -2.7, 0.06]].forEach(([s, x, z, r, y], i) => { const b = movingBox(s); b.position.set(x, y || 0, z); b.rotation.y = r; bMove.add(b); });
    const sheet = mesh(new THREE.BoxGeometry(2.4, 0.5, 1.1), toonMat('#efeae0')); sheet.position.set(-4.2, 0.65, -1.6); sheet.rotation.y = PI / 2; bMove.add(outline(sheet, 0.006)); }
  const calT = IK.dyn(256, 320), cal = new THREE.Group(); cal.position.set(-1.2, 1.75, -4.43); G.bday.add(cal);
  { const m = mesh(new THREE.PlaneGeometry(0.62, 0.78), toonMat('#ffffff', { map: calT.tex }), { cast: false }); cal.add(m); cal.add(ball(0.025, '#c8302a', 0, 0.42, 0.01, 0.002, 8)); }
  const calDraw = (yr) => (c, Wd, Hd) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#c8302a'; c.fillRect(0, 0, Wd, 96); letter(c, String(yr), Wd / 2, 52, 64, '#ffffff');
    c.fillStyle = '#5a6a8a'; for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { c.fillStyle = (r * 7 + k) % 6 === 5 ? '#c8302a' : '#5a6a8a'; c.fillRect(18 + k * 32, 118 + r * 38, 22, 22); } };
  const calPages = Array.from({ length: 6 }, () => pp(mesh(new THREE.PlaneGeometry(0.6, 0.62), toonMat('#fbf8ee', { side: THREE.DoubleSide }), { cast: false })));
  const tapeP = pp(new THREE.Group()); { tapeP.add(cylM(0.06, 0.06, 0.05, '#c8a050', 0, 0, 0, 0.003, 14)); tapeP.children[0].rotation.x = PI / 2; tapeP.add(box(0.12, 0.004, 0.06, '#e8d8a0', 0.06, -0.06, 0, 0)); }

  // ================================================================ LAB (the scientists who studied you retire: the banner, your portrait on the whiteboard; at night, the dusty file)
  const lroom = K.room({ w: 12, d: 9, h: 3.2, wall: 'tiles', wallColor: '#d8e8e2', floor: 'tiles', floorColor: '#b8c0c4', window: { wall: 'right', x: -0.4, y: 1.7, w: 2.0, h: 1.5, view: 'day', light: 1.2 }, door: { wall: 'left', x: 1.2 }, seed: 91 });
  G.lab.add(lroom.group);
  const labParty = new THREE.Group(); G.lab.add(labParty);
  { const wb = new THREE.Group(); wb.position.set(-3.0, 1.75, -4.43); G.lab.add(wb);
    wb.add(box(2.9, 1.6, 0.06, '#c8ccd0', 0, 0, 0, 0.008));
    const wt = tex(1024, 560, (c, Wd, Hd) => { c.fillStyle = '#fbfcfc'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#2a4a9a'; c.lineWidth = 6; c.strokeRect(40, 40, 300, 360); c.fillStyle = '#e8f0f8'; c.fillRect(43, 43, 294, 354); drawYou(c, 190, 220, 92);
      stroked(c, 'SUJETO 001', 190, 450, 54, '#e8302a', 8);
      c.strokeStyle = '#1a1a2a'; c.lineWidth = 5; c.beginPath(); c.moveTo(420, 380); c.lineTo(420, 80); c.moveTo(420, 380); c.lineTo(960, 380); c.stroke();
      letter(c, 'EDAD APARENTE', 690, 60, 36, '#1a1a2a'); c.strokeStyle = '#2a8a4a'; c.lineWidth = 9; c.beginPath(); c.moveTo(430, 250); c.lineTo(950, 250); c.stroke();
      for (let i = 0; i < 6; i++) letter(c, String(2030 + i * 4), 470 + i * 95, 410, 26, '#5a5a6a');
      letter(c, '25', 960, 220, 40, '#2a8a4a'); stroked(c, '¿¿??', 690, 490, 78, '#e8302a', 8); c.strokeStyle = '#e8302a'; c.lineWidth = 6; c.beginPath(); c.arc(690, 250, 70, 0, 7); c.stroke(); });
    const wm = mesh(new THREE.PlaneGeometry(2.8, 1.5), toonMat('#ffffff', { map: wt }), { cast: false }); wm.position.z = 0.035; wb.add(wm);
    wb.add(box(2.6, 0.04, 0.1, '#9aa0a8', 0, -0.82, 0.07, 0.004)); for (let i = 0; i < 3; i++) wb.add(box(0.12, 0.025, 0.025, ['#e8302a', '#2a4a9a', '#1a1a1a'][i], -0.4 + i * 0.2, -0.79, 0.09, 0));
    const bt = tex(1024, 150, (c, Wd, Hd) => { c.fillStyle = '#3ab0ff'; c.beginPath(); c.roundRect(4, 12, Wd - 8, Hd - 24, 26); c.fill(); c.lineWidth = 8; c.strokeStyle = '#111'; c.stroke(); stroked(c, '¡FELIZ JUBILACIÓN!', Wd / 2, Hd / 2 + 4, 78, '#ffd43b', 12); });
    const bn = mesh(new THREE.PlaneGeometry(4.2, 0.62), toonMat('#ffffff', { map: bt }), { cast: false }); bn.position.set(1.5, 2.55, -4.42); labParty.add(bn);
    bunting(labParty, [V(-6, 2.95, -4.4), V(6, 2.95, -4.4)], { n: 24 });
    const P2 = []; // benches with glassware, the shelves of binders, the fume hood, the centrifuge
    P2.push(part(G_BOX, [-5.6, 0.45, -1.0], [0, 0, 0], [0.75, 0.9, 5.0], '#e8ecee'), part(G_BOX, [-5.6, 0.92, -1.0], [0, 0, 0], [0.8, 0.05, 5.05], '#2a3a4a'));
    for (let i = 0; i < 9; i++) { const z = -3.2 + i * 0.55, k = i % 3; P2.push(part(k === 2 ? G_BALL : G_CYL, [-5.55, 1.0 + (k === 2 ? 0.08 : 0.1), z], [0, 0, 0], k === 2 ? 0.09 : [0.05, 0.2, 0.05], ['#5ae87a', '#ff6a9a', '#5ac8ff'][i % 3])); }
    P2.push(part(G_BOX, [-5.55, 1.15, 1.0], [0, 0, 0], [0.3, 0.45, 0.25], '#3a3a44'), part(G_CYL, [-5.45, 1.42, 1.0], [0, 0, PI / 2], [0.05, 0.25, 0.05], '#3a3a44'));
    for (let r = 0; r < 3; r++) { P2.push(part(G_BOX, [3.6, 0.6 + r * 0.6, -4.25], [0, 0, 0], [2.4, 0.04, 0.4], '#8a9aa8'));
      for (let k = 0; k < 12; k++) P2.push(part(G_BOX, [2.55 + k * 0.19, 0.83 + r * 0.6, -4.25], [0, 0, (hash(k, r) - 0.5) * 0.1], [0.14, 0.42, 0.32], ['#c83a2a', '#3a6ac8', '#e8b830', '#e8e4da'][(k + r) % 4])); }
    P2.push(part(G_BOX, [3.6, 1.1, -4.25], [0, 0, 0], [0.05, 1.9, 0.4], '#8a9aa8'));
    P2.push(part(G_BOX, [5.5, 1.1, 2.6], [0, 0, 0], [0.9, 2.2, 1.4], '#d8dcde'), part(G_BOX, [5.1, 1.35, 2.6], [0, 0, 0], [0.05, 0.9, 1.2], '#9ab8c8'));
    G.lab.add(merged(P2, 0.007));
    // the farewell table (white cloth): the cake, plastic cups, a bottle, the gift
    const LT = [0.6, -2.4], P3 = [];
    P3.push(part(G_BOX, [LT[0], 0.73, LT[1]], [0, 0, 0], [2.4, 0.06, 0.9], '#f4f4f0'), part(G_BOX, [LT[0], 0.5, LT[1] + 0.45], [0, 0, 0], [2.4, 0.45, 0.02], '#f4f4f0'));
    for (const dx of [-1.1, 1.1]) for (const dz of [-0.38, 0.38]) P3.push(part(G_BOX, [LT[0] + dx, 0.36, LT[1] + dz], [0, 0, 0], [0.05, 0.72, 0.05], '#8a8a92'));
    for (let i = 0; i < 8; i++) P3.push(part(G_CYL, [LT[0] + 0.3 + (i % 4) * 0.16, 0.81, LT[1] - 0.2 + 0.25 * (i >> 2)], [0, 0, 0], [0.035, 0.1, 0.035], ['#ff6a9a', '#5ac8ff', '#ffd43b', '#5ae87a'][i % 4]));
    P3.push(part(G_CYL, [LT[0] + 1.0, 0.92, LT[1] - 0.25], [0, 0, 0], [0.05, 0.34, 0.05], '#2a5a3a'));
    labParty.add(merged(P3, 0.006));
    const lc = cake('#c8e8ff', 1.2); lc.position.set(LT[0] - 0.4, 0.765, LT[1]); labParty.add(lc);
    const lg = giftBox('#e8302a', '#ffd43b', 1.1); lg.position.set(LT[0] - 1.0, 0.765, LT[1] + 0.1); lg.rotation.y = 0.4; labParty.add(lg); }
  const labConf = IK.cosmicDust(G.lab, { center: [0.6, 1.8, -2.4], size: [6, 2.4, 3], n: 200, cols: ['#ff4a6a', '#ffd43b', '#3ab0ff', '#5ae87a'], s: 0.05, speed: 0.06, op: 0.9 });
  labParty.add(labConf);
  // night: the dusty desk with the file nobody solved, the photo with the black ribbon, the empty chair with the white coat
  const labNight = new THREE.Group(); G.lab.add(labNight); const DK = [3.0, -2.2];
  { const P2 = []; P2.push(part(G_BOX, [DK[0], 0.74, DK[1]], [0, 0, 0], [1.8, 0.05, 0.85], '#6a4a32'), part(G_BOX, [DK[0] - 0.62, 0.36, DK[1]], [0, 0, 0], [0.5, 0.72, 0.8], '#5a3e2a'));
    for (const dx of [0.85]) for (const dz of [-0.38, 0.38]) P2.push(part(G_BOX, [DK[0] + dx, 0.36, DK[1] + dz], [0, 0, 0], [0.05, 0.72, 0.05], '#4a3020'));
    const ch = [DK[0] + 0.25, DK[1] - 0.75]; P2.push(part(G_BOX, [ch[0], 0.48, ch[1]], [0, 0, 0], [0.5, 0.07, 0.48], '#3a3a44'), part(G_BOX, [ch[0], 0.85, ch[1] - 0.24], [0, 0, 0], [0.5, 0.65, 0.06], '#3a3a44'), part(G_CYL, [ch[0], 0.24, ch[1]], [0, 0, 0], [0.04, 0.45, 0.04], '#2a2a2a'));
    labNight.add(merged(P2, 0.007));
    const coatOn = new THREE.Group(); coatOn.position.set(ch[0], 1.05, ch[1] - 0.2); labNight.add(coatOn);
    const cm = outline(mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.55, 18, 1, true, -0.2, PI + 0.4), toonMat('#f4f4f0', { side: THREE.DoubleSide })), 0.008); cm.rotation.y = PI; coatOn.add(cm);
    for (const s of [-1, 1]) { const sl = cylM(0.06, 0.07, 0.5, '#eeeeea', s * 0.3, -0.22, 0.03, 0.006, 10); sl.rotation.z = s * 0.12; coatOn.add(sl); }
    const file = new THREE.Group(); file.position.set(DK[0] - 0.05, 0.765, DK[1] + 0.1); file.rotation.y = 0.18; labNight.add(file); labNight.userData.file = file; labNight.userData.photo = null;
    const fT = tex(512, 380, (c, Wd, Hd) => { c.fillStyle = '#d8b878'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = 'rgba(120,90,40,0.25)'; for (let i = 0; i < 200; i++) c.fillRect(hash(i, 1) * Wd, hash(i, 2) * Hd, 3, 3);
      letter(c, 'EXPEDIENTE', Wd / 2, 70, 48, '#3a2a1a'); letter(c, 'SUJETO 001', Wd / 2, 140, 62, '#1a1a2a');
      c.save(); c.translate(Wd / 2, 270); c.rotate(-0.12); c.strokeStyle = '#d8302a'; c.lineWidth = 10; c.strokeRect(-200, -46, 400, 92); letter(c, 'SIN RESOLVER', 0, 4, 54, '#d8302a'); c.restore();
      c.fillStyle = 'rgba(240,236,226,0.35)'; c.fillRect(0, 0, Wd, Hd); });
    file.add(mesh(new THREE.BoxGeometry(0.5, 0.05, 0.37), [toonMat('#c8a868'), toonMat('#c8a868'), toonMat('#ffffff', { map: fT }), toonMat('#c8a868'), toonMat('#f0ece0'), toonMat('#c8a868')]));
    const gl = new THREE.Group(); gl.position.set(0.12, 0.035, 0.08); gl.rotation.y = 0.5; file.add(gl); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.035, 0.006, 6, 16), toonMat('#2a2a2a')); r.rotation.x = PI / 2; r.position.x = s * 0.045; gl.add(r); } gl.add(box(0.03, 0.006, 0.006, '#2a2a2a', 0, 0, 0, 0));
    const ph = new THREE.Group(); ph.position.set(DK[0] + 0.55, 0.765, DK[1] - 0.2); ph.rotation.y = -0.35; labNight.add(ph); labNight.userData.photo = ph;
    ph.add(box(0.28, 0.34, 0.03, '#2a2a2a', 0, 0.17, 0, 0.004)); const pm = mesh(new THREE.PlaneGeometry(0.22, 0.27), toonMat('#ffffff', { map: tex(160, 200, (c) => { c.fillStyle = '#c8c0b0'; c.fillRect(0, 0, 160, 200); drawFace(c, 80, 96, 50, { hair: '#e6e4de', top: '#f4f4f0', glasses: '#2a2a2a', grey: true, beard: true }); }) }), { cast: false }); pm.position.set(0, 0.17, 0.017); ph.add(pm);
    const rib = box(0.03, 0.2, 0.005, '#111111', 0.09, 0.27, 0.02, 0); rib.rotation.z = -0.78; ph.add(rib); const rib2 = box(0.03, 0.2, 0.005, '#111111', -0.09, 0.27, 0.02, 0); rib2.rotation.z = 0.78; ph.add(rib2);
    const web = mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ map: tex(256, 256, (c) => { c.strokeStyle = 'rgba(230,230,240,0.7)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i / 8 * PI / 2) * 256, Math.sin(i / 8 * PI / 2) * 256); c.stroke(); }
      for (let r = 30; r < 256; r += 34) { c.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); } }), transparent: true, depthWrite: false, side: THREE.DoubleSide }), { cast: false });
    web.position.set(DK[0] - 0.95, 1.3, DK[1] - 0.45); web.rotation.y = PI / 4; labNight.add(web);
    K.lamp(labNight, { kind: 'desk', x: DK[0] - 0.72, y: 0.765, z: DK[1] - 0.22, shade: '#2f5a4a', power: 3, light: { intensity: 1.9, distance: 5 } }); }
  const labMotes = IK.cosmicDust(labNight, { center: [DK[0], 1.4, DK[1]], size: [2.2, 1.6, 1.6], n: 90, cols: ['#fff2d0'], s: 0.03, speed: 0.01, op: 0.6 });
  const fileP = labNight.userData.file, photoP = labNight.userData.photo;

  // ================================================================ GARDEN (the family photo: your children are old, the grandchildren are adults; you look like the grandson)
  const grassT = tex(512, 512, (c, Wd) => { c.fillStyle = '#6aa84a'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 6000; i++) { c.fillStyle = ['rgba(40,90,30,0.25)', 'rgba(150,200,90,0.25)', 'rgba(90,150,60,0.3)'][i % 3]; c.fillRect(hash(i, 1) * Wd, hash(i, 2) * Wd, 2, 6); } });
  grassT.wrapS = grassT.wrapT = THREE.RepeatWrapping; grassT.repeat.set(24, 24);
  const ground = (root, size, map, col = '#ffffff') => { const g = mesh(new THREE.PlaneGeometry(size, size), toonMat(col, { map }), { cast: false }); g.rotation.x = -PI / 2; g.receiveShadow = true; root.add(g); return g; };
  ground(G.garden, 120, grassT);
  // a generic toon tree / cypress / hedge (merged parts)
  const treeParts = (P2, x, z, s = 1, cols = ['#3a8a3a', '#4a9a3a', '#2e7a32'], seed = 1) => { P2.push(part(G_CYL, [x, 1.1 * s, z], [0, 0, (hash(seed, 1) - 0.5) * 0.1], [0.16 * s, 2.2 * s, 0.16 * s], '#6a4a32'));
    for (let j = 0; j < 7; j++) { const a = j * 2.4 + seed, r = (j ? 0.75 : 0) * s; P2.push(part(G_BALL, [x + Math.cos(a) * r, (2.5 + 0.6 * hash(j, seed) + (j ? 0 : 0.5)) * s, z + Math.sin(a) * r * 0.8], [0, 0, 0], (0.85 + 0.3 * hash(j, seed + 3)) * s, cols[j % cols.length])); } };
  const cypress = (P2, x, z, h = 6, col = '#2a5a32') => { P2.push(part(G_CYL, [x, 0.4, z], [0, 0, 0], [0.12, 0.8, 0.12], '#5a3a24'), part(G_BALL, [x, h * 0.5, z], [0, 0, 0], [0.75, h * 0.55, 0.75], col)); };
  { const P2 = [];
    const house = IK.block({ w: 13, floors: 1, seed: 17, col: '#f0dcb8', shop: false }); house.position.set(0.5, 0, -8.5); G.garden.add(house);
    for (const x of [-11, 12]) { const h2 = IK.block({ w: 10, floors: 2, seed: 23 + x, col: x < 0 ? '#e8c0a8' : '#d8d8c0', shop: false }); h2.position.set(x, 0, -10.5); G.garden.add(h2); }
    for (let i = 0; i < 26; i++) { const x = -13 + i; P2.push(part(G_BOX, [x, 0.55, -6.2], [0, 0, 0], [1.02, 1.1, 0.8], i % 2 ? '#3a7a3a' : '#357236')); }
    for (let i = 0; i < 14; i++) for (const s of [-1, 1]) P2.push(part(G_BOX, [s * 7.2, 0.55, -5.6 + i], [0, 0, 0], [0.8, 1.1, 1.02], '#3a7a3a'));
    treeParts(P2, -5.4, -4.6, 1.25, undefined, 3); treeParts(P2, 5.9, -4.2, 1.1, ['#4a9a3a', '#5aa84a', '#3a8a3a'], 7); treeParts(P2, -9.5, 1.5, 1.3, undefined, 11); treeParts(P2, 9.8, 2.0, 1.4, undefined, 13);
    // the pergola with the climbing roses
    for (const x of [-2.6, 2.6]) for (const z of [-4.6, -2.6]) P2.push(part(G_BOX, [x, 1.25, z], [0, 0, 0], [0.14, 2.5, 0.14], '#f4efe4'));
    for (const z of [-4.6, -2.6]) P2.push(part(G_BOX, [0, 2.55, z], [0, 0, 0], [5.6, 0.12, 0.14], '#f4efe4')); for (let i = 0; i < 9; i++) P2.push(part(G_BOX, [-2.6 + i * 0.65, 2.65, -3.6], [0, 0, 0], [0.08, 0.08, 2.4], '#f4efe4'));
    for (let i = 0; i < 22; i++) P2.push(part(G_BALL, [(hash(i, 5) - 0.5) * 5.4, 2.6 + 0.2 * hash(i, 6), -4.6 + (i % 2) * 2.0 + (hash(i, 7) - 0.5) * 0.3], [0, 0, 0], 0.18 + 0.1 * hash(i, 8), i % 3 ? '#3a7a3a' : '#e85a7a'));
    // flower beds and the path
    for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, x = s * (3.6 + 2.6 * hash(i, 9)), z = -5.4 + 7 * hash(i, 10); P2.push(part(G_BALL, [x, 0.12, z], [0, 0, 0], 0.13, ['#e85a7a', '#ffd43b', '#f4f4f0', '#c86aff', '#ff8a3a'][i % 5])); }
    G.garden.add(merged(P2, 0.008));
    const pathT = tex(256, 256, (c, Wd) => { c.fillStyle = '#d8c8a8'; c.fillRect(0, 0, Wd, Wd); c.strokeStyle = '#b8a888'; c.lineWidth = 6; for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(20 + k * 44 + (i % 2) * 22, 20 + i * 44, 18, 14, 0, 0, 7); c.stroke(); } });
    const pth = mesh(new THREE.PlaneGeometry(2.2, 9), toonMat('#ffffff', { map: pathT }), { cast: false }); pth.rotation.x = -PI / 2; pth.position.set(0, 0.012, -2.0); G.garden.add(pth);
    stringLights(G.garden, [V(-2.6, 2.45, -2.6), V(0, 2.2, -2.6), V(2.6, 2.45, -2.6)], { n: 14 });
    const P3 = []; P3.push(part(G_BOX, [0, 0.45, -1.3], [0, 0, 0], [2.4, 0.07, 0.55], '#8a5a3a'), part(G_BOX, [0, 0.82, -1.55], [-0.15, 0, 0], [2.4, 0.5, 0.06], '#8a5a3a'));
    for (const x of [-1.1, 1.1]) P3.push(part(G_BOX, [x, 0.25, -1.3], [0, 0, 0], [0.08, 0.5, 0.5], '#2a2a2a'), part(G_BOX, [x, 0.62, -1.3], [0, 0, 0], [0.07, 0.05, 0.55], '#2a2a2a'));
    G.garden.add(merged(P3, 0.007)); }
  const GB = [0, -1.3]; // the garden bench (seat top y 0.48)
  const tripod = camTripod(); tripod.position.set(-0.4, 0, 3.4); tripod.rotation.y = PI; G.garden.add(tripod);
  const gPhoto = pp(new THREE.Group()); { gPhoto.add(box(0.36, 0.42, 0.012, '#fbf8f0', 0, 0, 0, 0.003));
    const t = tex(300, 340, (c, Wd, Hd) => { c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#9ac8e8'; c.fillRect(14, 14, Wd - 28, 260); c.fillStyle = '#6aa84a'; c.fillRect(14, 200, Wd - 28, 74);
      const F = [[60, 150, { hair: '#e6e4de', top: '#4a6a9a', grey: true, beard: true }], [116, 128, { hair: '#3a2418', top: '#7a4ab0', beard: true }], [240, 150, { hair: '#e6e4de', top: '#c84a6a', grey: true, long: true }], [186, 128, { hair: '#8a3a22', top: '#2aa0a0' }]];
      for (const [x, y, o] of F) drawFace(c, x, y, 26, o); drawYou(c, 150, 122, 27); drawFace(c, 150, 200, 20, { hair: '#8a3a22', top: '#ffd43b' });
      c.strokeStyle = '#e8302a'; c.lineWidth = 5; c.beginPath(); c.arc(150, 122, 40, 0, 7); c.stroke(); letter(c, '¿EL NIETO?', Wd / 2, 306, 30, '#e8302a', SERIF); });
    const m = mesh(new THREE.PlaneGeometry(0.33, 0.374), toonMat('#ffffff', { map: t }), { cast: false }); m.position.z = 0.007; gPhoto.add(m); }

  // ================================================================ DIN (Christmas at the same table, year after year: one more empty chair)
  const din = IK.diningRoom(G.din, { xmas: true }); din.clock.userData.tick = null;
  const glasses = [0, 1, 2, 3, 4, 5].map((i) => pp(wineGlass(['#a8102a', '#e8c060', '#a8102a', '#f4e8a0', '#a8102a', '#e8c060'][i])));
  const napkins = [0, 1, 2, 3, 4, 5].map(() => pp(napkin('#c8302a')));
  const crackers = [0, 1].map(() => pp(new THREE.Group())); crackers.forEach((g, i) => { g.add(cylM(0.035, 0.035, 0.22, i ? '#2a8a4a' : '#c8302a', 0, 0, 0, 0.003, 10)); g.children[0].rotation.z = PI / 2; for (const s of [-1, 1]) { const e = cylM(0.045, 0.02, 0.06, '#ffd43b', s * 0.14, 0, 0, 0.002, 10); e.rotation.z = PI / 2; g.add(e); } });
  const snowOut = (t) => { for (let i = 0; i < 36; i++) { const u = (t * (0.18 + 0.1 * hash(i, 2)) + hash(i, 1)) % 1; spr('star', W3('din', -2.3 + 2.2 * hash(i, 3) + 0.1 * Math.sin(t + i), 2.4 - u * 2.2, -2.9 - 1.2 * hash(i, 4)), 0.05 + 0.03 * hash(i, 5), { col: '#ffffff', op: 0.9 }); } };

  // ================================================================ SPACE (the Earth and the hourglass of the 73 years)
  const spSky = IK.spaceSky(G.space, { seed: 12, nebula: ['#3a2a8a', '#1a5a8a', '#8a2a6a'] });
  const SUN_DIR = [0.75, 0.35, 0.55];
  const earth = IK.planet({ kind: 'earth', tex: 'hoy', r: 1.55, face: 10, sunDir: SUN_DIR }); earth.position.set(-2.7, 0, 0); G.space.add(earth); earth.userData.tick = null;
  const moon = IK.planet({ kind: 'moon', r: 0.32, sunDir: SUN_DIR }); moon.position.set(-5.2, 1.6, -5); G.space.add(moon); moon.userData.tick = null;
  const sunS = IK.sun({ kind: 'normal', r: 3 }); sunS.position.set(40, 14, -60); G.space.add(sunS);
  const hglass = hourglass(); hglass.position.set(2.7, 0, 0); hglass.scale.setScalar(1.05); G.space.add(hglass);
  const spDust = IK.cosmicDust(G.space, { center: [0, 0, -2], size: [16, 9, 10], n: 260, cols: ['#ffe8c0', '#c8d8ff'], s: 0.05, speed: 0.01, op: 0.7 });
  // little lives (glowing dots) that spark and go out round the globe
  const lives = (t, k) => { for (let i = 0; i < 40; i++) { const a = hash(i, 1) * PI * 2 + t * 0.12, b = (hash(i, 2) - 0.5) * 2.4, ph = (t * 0.35 + hash(i, 3)) % 1, R = 1.6;
    const p = V(Math.cos(a) * Math.cos(b) * R, Math.sin(b) * R * 0.9, Math.sin(a) * Math.cos(b) * R); if (p.z < 0.2) continue;
    spr('glow', W3('space', -2.7 + p.x, p.y, p.z), 0.12 * Math.sin(PI * ph) * k, { add: true, col: ph < 0.7 ? '#ffe08a' : '#ff8a6a', op: 0.9 }); } };

  // ================================================================ STATION (the train of the goodbyes; the departures board of your new cities)
  const tileT = tex(256, 256, (c, Wd) => { c.fillStyle = '#c8c0b4'; c.fillRect(0, 0, Wd, Wd); c.strokeStyle = '#a8a094'; c.lineWidth = 4; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, Wd); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(Wd, i * 64); c.stroke(); } });
  tileT.wrapS = tileT.wrapT = THREE.RepeatWrapping; tileT.repeat.set(40, 4);
  { const pf = mesh(new THREE.BoxGeometry(90, 1.1, 8), [toonMat('#8a8478'), toonMat('#8a8478'), toonMat('#ffffff', { map: tileT }), toonMat('#8a8478'), toonMat('#8a8478'), toonMat('#8a8478')]); pf.position.set(0, -0.55, 4); G.station.add(outline(pf, 0.01));
    const P2 = [];
    P2.push(part(G_BOX, [0, 0.005, 0.35], [0, 0, 0], [90, 0.01, 0.25], '#ffd43b'));
    for (let i = 0; i < 40; i++) P2.push(part(G_BOX, [-45 + i * 2.25, -0.005, 0.62], [0, 0, 0], [1.2, 0.01, 0.06], '#f4f4ec'));
    // the track bed, sleepers, rails; the next platform and the far wall with arches
    P2.push(part(G_BOX, [0, -1.2, -3.6], [0, 0, 0], [90, 0.2, 7.2], '#6a625a'));
    for (let i = 0; i < 120; i++) P2.push(part(G_BOX, [-45 + i * 0.75, -1.05, -1.9], [0, 0, 0], [0.25, 0.1, 2.6], '#5a4030'));
    for (const z of [-1.2, -2.6]) P2.push(part(G_BOX, [0, -0.95, z], [0, 0, 0], [90, 0.12, 0.08], '#8a8a92'));
    P2.push(part(G_BOX, [0, -0.55, -8.0], [0, 0, 0], [90, 1.1, 2.4], '#8a8478'), part(G_BOX, [0, 4.0, -10.2], [0, 0, 0], [90, 10, 0.6], '#c8a888'));
    for (let i = 0; i < 12; i++) { const x = -40 + i * 7.5; P2.push(part(G_BOX, [x, 3.0, -9.85], [0, 0, 0], [4.2, 5.6, 0.1], '#3a3e4a'), part(G_BOX, [x, 0.9, -9.8], [0, 0, 0], [4.6, 0.3, 0.2], '#b89878')); }
    // the canopy: iron columns and the roof
    for (let i = 0; i < 12; i++) { const x = -40 + i * 7.5; P2.push(part(G_CYL, [x, 2.25, 4.4], [0, 0, 0], [0.13, 4.5, 0.13], '#3a5a5a'), part(G_BOX, [x, 4.4, 2.2], [0, 0, 0], [0.12, 0.2, 5.0], '#3a5a5a')); }
    P2.push(part(G_BOX, [0, 4.6, 3.0], [0, 0, 0], [90, 0.12, 7.6], '#4a6a6a'), part(G_BOX, [0, 4.5, -0.6], [0, 0, 0], [90, 0.4, 0.1], '#3a5a5a'));
    // benches, bins, a clock post, the back wall of the platform with posters
    for (const x of [-14, -3.5, 9, 20]) { P2.push(part(G_BOX, [x, 0.45, 6.6], [0, 0, 0], [2.0, 0.08, 0.5], '#7a5a3a'), part(G_BOX, [x, 0.8, 6.85], [0, 0, 0], [2.0, 0.5, 0.06], '#7a5a3a')); for (const k of [-0.85, 0.85]) P2.push(part(G_BOX, [x + k, 0.22, 6.6], [0, 0, 0], [0.06, 0.45, 0.45], '#2a2a2a')); }
    P2.push(part(G_BOX, [0, 2.5, 8.1], [0, 0, 0], [90, 5.2, 0.3], '#d8c0a0'));
    G.station.add(merged(P2, 0.008));
    for (let i = 0; i < 6; i++) { const x = -22 + i * 9; const pt = mesh(new THREE.PlaneGeometry(1.6, 2.2), toonMat('#ffffff', { map: tex(160, 220, (c, Wd, Hd) => { c.fillStyle = ['#3a8ac8', '#e8902a', '#5aa84a', '#c83a5a', '#8a5ac8', '#2aa0a0'][i]; c.fillRect(0, 0, Wd, Hd); c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(80, 90, 44, 0, 7); c.fill(); letter(c, ['PLAYA', 'MONTAÑA', 'TREN', 'MUSEO', 'FERIA', 'VIAJA'][i], 80, 180, 26, '#ffffff'); }) }), { cast: false });
      pt.position.set(x, 1.7, 7.94); pt.rotation.y = PI; G.station.add(pt); } }
  // the train (three cars along x; the platform side at z -0.4 with real window holes; a door per car)
  const train = new THREE.Group(); G.station.add(train); const doors = [];
  { const L = 14, H = 3.0, sideT = tex(1024, 220, (c, Wd, Hd) => { c.fillStyle = '#e8ecee'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#c83a2a'; c.fillRect(0, Hd * 0.72, Wd, 16); c.fillStyle = '#2a4a8a'; c.fillRect(0, Hd * 0.8, Wd, 10);
      c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7; i++) { const x = 30 + i * 140; if (i === 3) continue; c.beginPath(); c.roundRect(x, Hd * 0.2, 110, Hd * 0.38, 12); c.fill(); }
      c.fillRect(3 * 140 + 34, Hd * 0.1, 100, Hd * 0.82); c.globalCompositeOperation = 'source-over'; });
    for (let k = 0; k < 3; k++) { const car = new THREE.Group(); car.position.x = k * (L + 0.6); train.add(car);
      const sd = mesh(new THREE.PlaneGeometry(L, H), toonMat('#ffffff', { map: sideT, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); sd.position.set(0, -0.35 + H / 2 - 0.2, -0.4); car.add(sd);
      car.add(box(L, 0.25, 2.9, '#c8ccd0', 0, H - 0.4, -1.85, 0.012)); car.add(box(L, 2.6, 0.1, '#3a3e4a', 0, 1.0, -3.25, 0)); car.add(box(L, 0.1, 2.9, '#5a5a62', 0, -0.25, -1.85, 0));
      car.add(box(L, 0.7, 2.9, '#3a3e44', 0, -0.75, -1.85, 0.01)); for (const s of [-1, 1]) car.add(box(0.12, H, 2.9, '#d8dcde', s * L / 2, H / 2 - 0.55, -1.85, 0.01));
      const lt = mesh(new THREE.BoxGeometry(L - 1, 0.05, 0.3), K.emissive('#fff4d8', 1.6), { cast: false }); lt.position.set(0, H - 0.55, -1.8); car.add(lt);
      for (let i = 0; i < 6; i++) { const sx = -L / 2 + 1.2 + i * 2.3; car.add(box(0.5, 0.9, 0.5, '#3a6aa8', sx, 0.1, -2.6, 0.006)); }
      const dx = -L / 2 + (3 * 140 + 84) / 1024 * L, dw = 100 / 1024 * L; const lv = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(dx + s * dw / 4, 0, -0.42); car.add(g);
        g.add(box(dw / 2, 2.2, 0.06, '#c8302a', 0, 0.95, 0, 0.006)); const gl = mesh(new THREE.PlaneGeometry(dw / 2 - 0.12, 0.8), new THREE.MeshBasicMaterial({ color: '#bfe0f0', transparent: true, opacity: 0.35, depthWrite: false }), { cast: false }); gl.position.set(0, 1.5, 0.04); g.add(gl); g.userData.s = s; return g; });
      doors.push({ car, dx, dw, lv }); }
    const nose = box(1.6, 2.6, 2.9, '#c8302a', -L / 2 - 0.8, 0.9, -1.85, 0.012); train.add(nose); }
  const setDoors = (k) => { for (const d of doors) for (const g of d.lv) g.position.x = d.dx + g.userData.s * (d.dw / 4 + k * d.dw / 2 * 0.95); };
  const CAR_X = (k) => k * 14.6; // car centre (train-local)
  const boardT = IK.dyn(1024, 384), board = new THREE.Group(); board.position.set(-1.5, 3.25, 2.3); G.station.add(board);
  { board.add(box(4.4, 1.7, 0.2, '#1a1a22', 0, 0, 0, 0.01)); const bm = mesh(new THREE.PlaneGeometry(4.2, 1.55), K.emissive('#ffffff', 1.0, { map: boardT.tex }), { cast: false }); bm.position.z = 0.11; board.add(bm);
    const bm2 = bm.clone(); bm2.position.z = -0.11; bm2.rotation.y = PI; board.add(bm2); for (const s of [-1, 1]) board.add(cylM(0.02, 0.02, 0.8, '#2a2a2a', s * 1.8, 1.2, 0, 0, 6)); }
  const CITIES = ['MADRID', 'SEVILLA', 'BILBAO', 'VALENCIA', 'ZARAGOZA', 'CÁDIZ'];
  const boardDraw = (k, flip) => (c, Wd, Hd) => { c.fillStyle = '#111318'; c.fillRect(0, 0, Wd, Hd); letter(c, 'SALIDAS', 140, 44, 40, '#ffd43b'); letter(c, 'DESTINO', 520, 44, 30, '#8a8a9a'); letter(c, 'VÍA', 900, 44, 30, '#8a8a9a');
    for (let r = 0; r < 3; r++) { const y = 130 + r * 92, nm = r === 0 && flip ? '########'.slice(0, 4 + (k % 4)) : CITIES[(k + r) % CITIES.length]; c.fillStyle = '#22252c'; for (let i = 0; i < 10; i++) c.fillRect(300 + i * 46, y - 34, 40, 68);
      c.fillStyle = '#e8e8ea'; c.font = `900 50px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(nm, 310, y + 2); letter(c, ['10:15', '11:40', '12:05'][r], 140, y, 46, '#e8e8ea'); letter(c, String(r + 1), 900, y, 50, '#ffd43b'); } };
  boardT.draw('k0', boardDraw(0, false));

  // ================================================================ PARK (the bench under the tree, through the seasons: your partner grows old at your side)
  const parkGround = ground(G.park, 140, grassT.clone(), '#ffffff'); parkGround.material.map.repeat.set(28, 28);
  { const P2 = [];
    P2.push(part(G_BOX, [0, 0.45, 0], [0, 0, 0], [2.2, 0.07, 0.55], '#9a6a3a'), part(G_BOX, [0, 0.85, -0.27], [-0.18, 0, 0], [2.2, 0.55, 0.06], '#9a6a3a'));
    for (const x of [-1.0, 1.0]) P2.push(part(G_BOX, [x, 0.25, 0], [0, 0, 0], [0.08, 0.5, 0.5], '#2a3a30'), part(G_BOX, [x, 0.62, 0.02], [0, 0, 0], [0.07, 0.05, 0.55], '#2a3a30'));
    P2.push(part(G_CYL, [-2.6, 2.1, -0.3], [0, 0, 0], [0.07, 4.2, 0.07], '#2a3a30'), part(G_BOX, [-2.6, 4.3, -0.3], [0, 0, 0], [0.4, 0.5, 0.4], '#f4e8c0'));
    P2.push(part(G_CYL, [2.0, 0.4, 0.2], [0, 0, 0], [0.22, 0.8, 0.22], '#2a3a30'));
    // far trees, a skyline, the path
    for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1; treeParts(P2, (i - 9) * 4.4 + hash(i, 3) * 2, -14 - 6 * hash(i, 4), 1.1 + 0.4 * hash(i, 5), ['#3a8a3a', '#4a9a4a', '#2e7a32'], i * 3); }
    G.park.add(merged(P2, 0.008));
    for (let i = 0; i < 9; i++) { const b = IK.block({ w: 10 + 4 * hash(i, 7), floors: 4 + Math.floor(5 * hash(i, 8)), seed: 400 + i, shop: false }); b.position.set(-44 + i * 11, 0, -34 - 4 * hash(i, 9)); G.park.add(b); }
    const pthT = tex(256, 64, (c, Wd, Hd) => { c.fillStyle = '#d8c8a0'; c.fillRect(0, 0, Wd, Hd); for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(120,100,70,0.25)'; c.fillRect(hash(i, 1) * Wd, hash(i, 2) * Hd, 3, 2); } });
    const pth = mesh(new THREE.PlaneGeometry(60, 2.4), toonMat('#ffffff', { map: pthT }), { cast: false }); pth.rotation.x = -PI / 2; pth.position.set(0, 0.012, 1.7); G.park.add(pth);
    const pond = mesh(new THREE.CircleGeometry(3.2, 40), toonMat('#5a9ac8'), { cast: false }); pond.rotation.x = -PI / 2; pond.scale.y = 0.55; pond.position.set(-6.5, 0.015, -4.0); G.park.add(pond); }
  // the big tree behind the bench, with seasonal foliage
  const pTree = new THREE.Group(); pTree.position.set(1.6, 0, -2.6); G.park.add(pTree); const foliage = [], blossoms = [];
  { pTree.add(cylM(0.3, 0.42, 3.4, '#6a4a32', 0, 1.7, 0, 0.012, 14)); for (const [a, l] of [[0.7, 1.6], [-0.8, 1.4], [0.1, 1.3]]) { const br = cylM(0.09, 0.16, l, '#6a4a32', Math.sin(a) * l * 0.4, 3.3 + l * 0.3, 0, 0.008, 8); br.rotation.z = -a; pTree.add(br); }
    const fm = toonMat('#3a8a3a'), fm2 = toonMat('#4a9a3a');
    for (let j = 0; j < 10; j++) { const a = j * 2.4, r = j ? 1.3 + 0.4 * hash(j, 1) : 0; const b = outline(mesh(new THREE.SphereGeometry(1.0 + 0.35 * hash(j, 2), 16, 12), j % 2 ? fm : fm2), 0.012); b.position.set(Math.cos(a) * r, 4.1 + 0.8 * hash(j, 3) + (j ? 0 : 0.6), Math.sin(a) * r * 0.7); pTree.add(b); foliage.push(b); }
    for (let j = 0; j < 30; j++) { const a = j * 2.1, r = 1.4 + 0.9 * hash(j, 4); const b = ball(0.12, '#ffb0c8', Math.cos(a) * r, 3.6 + 1.6 * hash(j, 5), Math.sin(a) * r * 0.7 + 0.5, 0.003, 8); pTree.add(b); blossoms.push(b); }
    pTree.userData = { fm, fm2 }; }
  const SEASONS = [['#7ac84a', '#8ad85a', 1], ['#3a8a3a', '#4a9a3a', 0], ['#e8902a', '#d8602a', 0], ['#ffffff', '#ffffff', 0]];
  const season = (u) => { const n = SEASONS.length, x = ((u % 1) + 1) % 1 * n, i = Math.floor(x), f = sstep(0.6, 1, x - i), A = SEASONS[i], B = SEASONS[(i + 1) % n];
    const c1 = new THREE.Color(A[0]).lerp(new THREE.Color(B[0]), f), c2 = new THREE.Color(A[1]).lerp(new THREE.Color(B[1]), f);
    pTree.userData.fm.color.copy(c1); pTree.userData.fm2.color.copy(c2); const bare = (i === 3 ? 1 - f : 0) + (i === 2 ? f : 0);
    foliage.forEach((b, j) => { b.scale.setScalar(Math.max(0.001, 1 - bare * (0.55 + 0.45 * hash(j, 9)))); });
    blossoms.forEach((b) => { b.visible = i === 0 && f < 0.5 || i === 3 && f > 0.5; });
    parkGround.material.color.set('#ffffff').lerp(new THREE.Color('#f4f8ff').multiplyScalar(1.6), i === 3 ? 1 - f : i === 2 ? f : 0);
    return { i, f, snow: i === 3 ? 1 - f * 0.8 : i === 2 ? f : 0, fall: i === 2 ? 1 - f : i === 1 ? f : 0 }; };

  // ================================================================ BATH (the camera is the mirror: you look for a wrinkle; your partner, old, behind you)
  const bathR = K.room({ w: 4.4, d: 3.4, h: 2.7, wall: 'tiles', wallColor: '#bfe0e0', floor: 'checker', floorColor: '#e8e8e8', open: ['back'], window: { wall: 'right', x: 0.2, y: 1.7, w: 0.9, h: 0.8, view: 'day', light: 1.2 }, door: { wall: 'front', x: 1.2 }, seed: 141 });
  G.bath.add(bathR.group);
  { const P2 = []; // the sink (between you and the mirror), the bathtub, the towel rail, the shelf
    P2.push(part(G_BOX, [0, 0.82, -1.45], [0, 0, 0], [1.2, 0.08, 0.5], '#f4f4f0'), part(G_CYL, [0, 0.45, -1.5], [0, 0, 0], [0.12, 0.8, 0.12], '#f4f4f0'));
    P2.push(part(G_CYL, [0, 0.98, -1.62], [0, 0, 0], [0.025, 0.24, 0.025], '#c8ccd0'), part(G_BOX, [0, 1.08, -1.55], [0, 0, 0], [0.04, 0.03, 0.18], '#c8ccd0'));
    P2.push(part(G_CYL, [0.42, 0.93, -1.5], [0, 0, 0], [0.04, 0.14, 0.04], '#5ac8e8'), part(G_CYL, [0.44, 1.05, -1.5], [0, 0, 0.2], [0.008, 0.16, 0.008], '#e8302a'), part(G_CYL, [0.4, 1.05, -1.5], [0, 0, -0.2], [0.008, 0.16, 0.008], '#3a8ae8'));
    P2.push(part(G_BOX, [-1.55, 0.3, 0.4], [0, 0, 0], [1.2, 0.6, 2.2], '#f4f4f0'), part(G_BOX, [-1.55, 0.55, 0.4], [0, 0, 0], [1.0, 0.1, 2.0], '#9ad8f0'));
    P2.push(part(G_BOX, [0.9, 1.55, 1.66], [0, 0, 0], [0.8, 0.03, 0.06], '#c8ccd0'), part(G_BOX, [0.9, 1.25, 1.64], [0, 0, 0], [0.6, 0.6, 0.04], '#e8806a'), part(G_BOX, [-0.4, 1.4, 1.64], [0, 0, 0], [0.8, 0.04, 0.18], '#f4f4f0'));
    for (let i = 0; i < 4; i++) P2.push(part(G_CYL, [-0.7 + i * 0.2, 1.5, 1.62], [0, 0, 0], [0.05, 0.16, 0.05], ['#ff8ab0', '#5ae87a', '#ffd43b', '#3ab0ff'][i]));
    G.bath.add(merged(P2, 0.006));
    const curtain = new THREE.PlaneGeometry(2.2, 2.0, 20, 1); const pa = curtain.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getX(i) * 9) * 0.06); curtain.computeVertexNormals();
    const cu = outline(mesh(curtain, toonMat('#f4d86a', { side: THREE.DoubleSide })), 0.006); cu.rotation.y = PI / 2; cu.position.set(-0.92, 1.5, 0.4); G.bath.add(cu); }
  // the gilded frame (seen from behind the glass: the edges of the mirror round the frame)
  const mirrorF = new THREE.Group(); G.bath.add(mirrorF);
  { const fT = tex(1024, 576, (c, Wd, Hd) => { c.clearRect(0, 0, Wd, Hd); const gr = c.createLinearGradient(0, 0, Wd, Hd); gr.addColorStop(0, '#f8d878'); gr.addColorStop(0.5, '#b8862a'); gr.addColorStop(1, '#f0c860'); c.fillStyle = gr; c.fillRect(0, 0, Wd, Hd);
      c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.roundRect(70, 60, Wd - 140, Hd - 120, 90); c.fill(); c.globalCompositeOperation = 'source-over';
      c.strokeStyle = '#7a5418'; c.lineWidth = 8; c.beginPath(); c.roundRect(70, 60, Wd - 140, Hd - 120, 90); c.stroke(); c.strokeStyle = 'rgba(255,240,200,0.7)'; c.lineWidth = 4; c.beginPath(); c.roundRect(30, 24, Wd - 60, Hd - 48, 110); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.10)'; c.beginPath(); c.moveTo(Wd * 0.62, 60); c.lineTo(Wd * 0.74, 60); c.lineTo(Wd * 0.5, Hd - 60); c.lineTo(Wd * 0.38, Hd - 60); c.fill(); });
    const fm = mesh(new THREE.PlaneGeometry(1.0, 0.5625), new THREE.MeshBasicMaterial({ map: fT, transparent: true, depthWrite: false, toneMapped: true }), { cast: false }); mirrorF.add(fm); fm.renderOrder = 5; }

  // ================================================================ CEM (rain; the grave of your partner; the field of all the goodbyes still to come)
  const wetT = tex(256, 256, (c, Wd) => { c.fillStyle = '#4a6a42'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 4000; i++) { c.fillStyle = ['rgba(30,50,30,0.3)', 'rgba(110,140,100,0.25)'][i % 2]; c.fillRect(hash(i, 1) * Wd, hash(i, 2) * Wd, 2, 5); } });
  wetT.wrapS = wetT.wrapT = THREE.RepeatWrapping; wetT.repeat.set(40, 40); ground(G.cem, 200, wetT);
  { const P2 = [];
    for (let r = -14; r <= 10; r++) for (let k = -16; k <= 16; k++) { const x = k * 2.4 + (r % 2) * 1.2 + (hash(r, k) - 0.5) * 0.3, z = r * 2.6; if (Math.abs(x) < 2.2 && z > -3.5 && z < 5) continue; const kind = Math.floor(hash(k, r + 40) * 3), g = '#a8a8a0', g2 = '#8a8a84';
      if (kind === 0) P2.push(part(G_BOX, [x, 0.45, z], [0, (hash(k, r) - 0.5) * 0.1, (hash(r, k + 3) - 0.5) * 0.08], [0.7, 0.9, 0.16], g));
      else if (kind === 1) P2.push(part(G_BOX, [x, 0.6, z], [0, 0, 0], [0.12, 1.2, 0.12], g2), part(G_BOX, [x, 0.85, z], [0, 0, 0], [0.62, 0.12, 0.12], g2));
      else P2.push(part(G_BOX, [x, 0.35, z], [0, 0, 0], [0.6, 0.7, 0.16], g), part(G_CYL, [x, 0.7, z], [PI / 2, 0, 0], [0.3, 0.16, 0.3], g));
      P2.push(part(G_BOX, [x, 0.04, z + 0.75], [0, 0, 0], [0.8, 0.08, 1.3], '#7a7a74')); }
    for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1; cypress(P2, s * (6 + (i >> 1) % 5 * 9 + hash(i, 1) * 3), -36 + (i >> 1) * 3.4, 5 + 3 * hash(i, 2), '#2a4a2e'); }
    P2.push(part(G_BOX, [0, 4, -44], [0, 0, 0], [9, 8, 7], '#c8b898'), part(G_CYL, [0, 9.5, -44], [0, PI / 4, 0], [5, 3.5, 5], '#8a5a4a'), part(G_BOX, [0, 2, -40.4], [0, 0, 0], [2.2, 4, 0.2], '#4a3a2a'));
    P2.push(part(G_BOX, [0, 1.0, -60], [0, 0, 0], [200, 2, 0.6], '#9a9488'));
    G.cem.add(merged(P2, 0.008)); }
  // the new grave: the stone with a heart, the flowers you leave
  const grave = new THREE.Group(); G.cem.add(grave);
  { grave.add(box(0.9, 1.05, 0.2, '#c8c4bc', 0, 0.52, 0, 0.01)); grave.add(cylM(0.45, 0.45, 0.2, '#c8c4bc', 0, 1.05, 0, 0.01, 24)); grave.children[1].rotation.x = PI / 2;
    const gt = tex(256, 300, (c, Wd, Hd) => { c.fillStyle = '#c8c4bc'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#c83a4a'; c.beginPath(); c.moveTo(128, 120); c.bezierCurveTo(60, 70, 80, 20, 128, 50); c.bezierCurveTo(176, 20, 196, 70, 128, 120); c.fill();
      letter(c, 'SIEMPRE', 128, 180, 34, '#4a4a48', SERIF, 700); c.fillStyle = '#6a6a66'; for (let i = 0; i < 2; i++) c.fillRect(60, 220 + i * 26, 136, 6); });
    const gm = mesh(new THREE.PlaneGeometry(0.76, 0.9), toonMat('#ffffff', { map: gt }), { cast: false }); gm.position.set(0, 0.62, 0.105); grave.add(gm);
    grave.add(box(1.0, 0.1, 1.8, '#7a6a5a', 0, 0.05, 1.0, 0.006)); }
  const bouq = pp(bouquet()); const umb = pp(umbrella()); const umbs = [0, 1, 2].map(() => pp(umbrella('#2a2a34')));
  const rain = (t, set, C0, o = {}) => { const n = o.n ?? 160, R = o.r ?? 7; for (let i = 0; i < n; i++) { const u = (t * (1.6 + 0.6 * hash(i, 1)) + hash(i, 2)) % 1, x = C0[0] + (hash(i, 3) - 0.5) * 2 * R, z = C0[2] + (hash(i, 4) - 0.5) * 2 * R;
      spr('drop', W3(set, x, C0[1] + 5 - u * 6.5, z), 0.07, { sy: 4.5, col: '#c8d8f0', op: 0.55 }); }
    for (let i = 0; i < (o.rings ?? 14); i++) { const u = (t * 1.3 + hash(i, 7)) % 1; spr('ring', W3(set, C0[0] + (hash(i, 8) - 0.5) * R * 1.4, 0.03, C0[2] + (hash(i, 9) - 0.5) * R * 1.2), 0.1 + 0.3 * u, { op: 0.5 * (1 - u), col: '#dfe8f4', sy: 0.3 }); } };

  // ================================================================ GALA (the world record: 123 candles, the trophy, the flashes; the board of the previous record)
  const galaFloor = mesh(new THREE.PlaneGeometry(80, 80), toonMat('#2a1e2a'), { cast: false }); galaFloor.rotation.x = -PI / 2; G.gala.add(galaFloor);
  const STG = 1.0; // stage top
  { const P2 = [];
    P2.push(part(G_BOX, [0, STG / 2, -3.0], [0, 0, 0], [16, STG, 6], '#3a2a3a'), part(G_BOX, [0, STG - 0.02, 0.02], [0, 0, 0], [16, 0.06, 0.06], '#e8b830'));
    for (let i = 0; i < 3; i++) P2.push(part(G_BOX, [0, 0.17 + i * 0.33 - 0.33 * 0, 0.35 + (2 - i) * 0.3], [0, 0, 0], [3.0, 0.33 * (i + 1), 0.3], '#4a3a4a'));
    P2.push(part(G_BOX, [0, 4.0, -6.2], [0, 0, 0], [24, 8, 0.4], '#1a1420'));
    for (let i = 0; i < 26; i++) { const x = -12 + i * 0.95; P2.push(part(G_CYL, [x, 4.2, -5.9], [0, 0, 0], [0.32, 7.6, 0.18], i % 2 ? '#a81a2a' : '#8a1222')); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) P2.push(part(G_CYL, [s * (7.2 + i * 0.5), 4.2, -0.4 - i * 0.6], [0, 0, 0], [0.3, 7.6, 0.2], i % 2 ? '#a81a2a' : '#8a1222'));
    P2.push(part(G_BOX, [0, 7.6, -1.0], [0, 0, 0], [18, 1.0, 0.3], '#8a1222'));
    for (let i = 0; i < 7; i++) P2.push(part(G_BOX, [-6 + i * 2, 7.0, -0.4], [0, 0, 0], [0.4, 0.4, 0.5], '#2a2a2e'));
    // the audience: rows of dark heads and shoulders (silhouettes, never faces)
    for (let r = 0; r < 4; r++) for (let k = 0; k < 18; k++) { const x = -8.5 + k + (r % 2) * 0.5 + (hash(k, r) - 0.5) * 0.2, z = 3.0 + r * 1.2, y = 1.05 + r * 0.12 + 0.08 * hash(k, r + 5);
      P2.push(part(G_BALL, [x, y, z], [0, 0, 0], [0.26, 0.3, 0.26], '#120c16'), part(G_BALL, [x, y - 0.42, z], [0, 0, 0], [0.42, 0.3, 0.3], '#120c16')); }
    G.gala.add(merged(P2, 0.006));
    const bt = tex(1024, 200, (c, Wd, Hd) => { const gr = c.createLinearGradient(0, 0, 0, Hd); gr.addColorStop(0, '#ffe07a'); gr.addColorStop(1, '#e8a020'); c.fillStyle = gr; c.beginPath(); c.roundRect(6, 10, Wd - 12, Hd - 20, 30); c.fill(); c.lineWidth = 10; c.strokeStyle = '#111'; c.stroke(); stroked(c, '★ RÉCORD MUNDIAL ★', Wd / 2, Hd / 2 + 4, 92, '#ffffff', 14); });
    const bn = mesh(new THREE.PlaneGeometry(6.4, 1.25), K.emissive('#ffffff', 0.9, { map: bt }), { cast: false }); bn.position.set(0, 5.4, -5.95); G.gala.add(bn);
    // spotlights (beams) and bulbs round the banner
    for (let i = 0; i < 18; i++) { const a = i / 17; const b = mesh(new THREE.SphereGeometry(0.07, 8, 6), K.emissive('#ffe8a0', 2.4), { cast: false }); b.position.set(-3.4 + a * 6.8, 6.15, -5.9); G.gala.add(b); const b2 = b.clone(); b2.position.y = 4.65; G.gala.add(b2); } }
  const beams = [-1, 1].map((s) => { const m = new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const b = mesh(new THREE.ConeGeometry(1.4, 7, 24, 1, true), m, { cast: false }); b.position.set(s * 2.5, 4.3, -1.5); b.rotation.z = s * 0.32; G.gala.add(b); return b; });
  // the cake with 123 candles on its trolley (stage left), the podium with the trophy, the scoreboard (stage right)
  const bigCake = new THREE.Group(); bigCake.position.set(-3.6, STG, -2.0); G.gala.add(bigCake); const CANDLES = [];
  { bigCake.add(box(1.8, 0.7, 1.2, '#c8ccd0', 0, 0.35, 0, 0.008)); for (const [x, z] of [[-0.8, -0.5], [0.8, -0.5], [-0.8, 0.5], [0.8, 0.5]]) bigCake.add(ball(0.08, '#2a2a2a', x, 0.05, z, 0.004, 8));
    const tiers = [[0.8, 0.38, '#f4b8c8'], [0.62, 0.34, '#fff4e8'], [0.44, 0.3, '#f4b8c8']]; let y = 0.72;
    for (const [r, h, col] of tiers) { bigCake.add(cylM(r, r, h, col, 0, y + h / 2, 0, 0.008, 40)); for (let i = 0; i < 14; i++) bigCake.add(ball(0.04, '#c8102a', Math.cos(i / 14 * PI * 2) * r, y + h, Math.sin(i / 14 * PI * 2) * r, 0.002, 6)); y += h; }
    let n = 0; const rings = [[0.74, 0.72 + 0.38, 52], [0.56, 0.72 + 0.72, 40], [0.36, 0.72 + 1.02, 24], [0.16, 0.72 + 1.02, 7]];
    const cm = toonMat('#ffffff'); const cg = new THREE.CylinderGeometry(0.014, 0.014, 0.14, 6);
    for (const [r, yy, k] of rings) for (let i = 0; i < k && n < 123; i++, n++) { const a = i / k * PI * 2 + r, c2 = mesh(cg, cm, { cast: false }); c2.position.set(Math.cos(a) * r, yy + 0.07, Math.sin(a) * r); bigCake.add(c2); CANDLES.push(c2.position.clone().add(V(0, 0.1, 0))); } }
  const podium = new THREE.Group(); podium.position.set(-1.5, STG, -2.6); G.gala.add(podium);
  { podium.add(box(0.9, 1.1, 0.6, '#1a1a2e', 0, 0.55, 0, 0.008)); podium.add(box(0.95, 0.06, 0.65, '#e8b830', 0, 1.12, 0, 0.004)); const st = mesh(new THREE.PlaneGeometry(0.6, 0.3), K.emissive('#ffd43b', 0.8, { map: tex(256, 128, (c) => { c.fillStyle = '#1a1a2e'; c.fillRect(0, 0, 256, 128); stroked(c, '123', 128, 66, 80, '#ffd43b', 8); }) }), { cast: false }); st.position.set(0, 0.6, 0.31); podium.add(st); }
  const troph = pp(trophy()); const micP = pp(mic());
  const scoreT = IK.dyn(512, 320), score = new THREE.Group(); score.position.set(4.3, STG, -2.5); score.rotation.y = -0.35; G.gala.add(score);
  { score.add(box(2.2, 1.5, 0.2, '#1a1a22', 0, 2.0, 0, 0.01)); for (const s of [-1, 1]) score.add(cylM(0.05, 0.05, 1.3, '#2a2a2a', s * 0.8, 0.65, 0, 0.004, 8)); const sm = mesh(new THREE.PlaneGeometry(2.05, 1.3), K.emissive('#ffffff', 1.0, { map: scoreT.tex }), { cast: false }); sm.position.set(0, 2.0, 0.11); score.add(sm); }
  const scoreDraw = (n, d, isNew) => (c, Wd, Hd) => { c.fillStyle = '#0c0e14'; c.fillRect(0, 0, Wd, Hd); letter(c, isNew ? '¡NUEVO RÉCORD!' : 'RÉCORD ANTERIOR', Wd / 2, 44, 40, isNew ? '#5aff8a' : '#ffd43b');
    c.fillStyle = '#e8e8ea'; c.font = `900 150px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), Wd / 2, 160); letter(c, d, Wd / 2, 270, 40, '#8ac8ff'); };
  // the previous record: a board on an easel (the flag, the country, the name: no portrait)
  const recBoard = new THREE.Group(); recBoard.position.set(2.4, STG, -0.9); recBoard.rotation.y = -0.45; G.gala.add(recBoard);
  { for (const [x, r] of [[-0.35, 0.12], [0.35, -0.12]]) { const l = cylM(0.025, 0.025, 1.9, '#8a5a30', x, 0.9, 0, 0.004, 6); l.rotation.z = r; recBoard.add(l); } const bk = cylM(0.025, 0.025, 1.8, '#8a5a30', 0, 0.85, -0.35, 0.004, 6); bk.rotation.x = -0.2; recBoard.add(bk);
    const rt = tex(400, 500, (c, Wd, Hd) => { c.fillStyle = '#f8f4ea'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#c8a040'; c.lineWidth = 14; c.strokeRect(7, 7, Wd - 14, Hd - 14); letter(c, 'RÉCORD ANTERIOR', Wd / 2, 56, 30, '#3a3a5a');
      for (let i = 0; i < 3; i++) { c.fillStyle = ['#1e3a8a', '#f4f4f4', '#d82a2a'][i]; c.fillRect(110 + i * 60, 100, 60, 120); } c.strokeStyle = '#2a2a2a'; c.lineWidth = 3; c.strokeRect(110, 100, 180, 120);
      letter(c, 'FRANCIA', Wd / 2, 256, 34, '#1e3a8a'); letter(c, 'JEANNE', Wd / 2, 316, 44, '#1a1a2a', SERIF, 700); letter(c, 'CALMENT', Wd / 2, 364, 44, '#1a1a2a', SERIF, 700);
      letter(c, '122 AÑOS', Wd / 2, 422, 44, '#c8302a'); letter(c, 'Y 164 DÍAS', Wd / 2, 466, 30, '#c8302a'); });
    const rb = mesh(new THREE.BoxGeometry(0.8, 1.0, 0.04), [toonMat('#c8a040'), toonMat('#c8a040'), toonMat('#c8a040'), toonMat('#c8a040'), toonMat('#ffffff', { map: rt }), toonMat('#c8a040')]); rb.position.set(0, 1.35, 0.06); rb.rotation.x = -0.08; recBoard.add(outline(rb, 0.006));
    recBoard.add(box(0.9, 0.04, 0.12, '#8a5a30', 0, 0.82, 0.1, 0.003)); }
  const galaConf = IK.cosmicDust(G.gala, { center: [0, 3.2, -1.5], size: [9, 4.5, 4], n: 260, cols: ['#ffd43b', '#ff4a6a', '#3ab0ff', '#ffffff'], s: 0.06, speed: 0.08, op: 0.95 });

  // ================================================================ OFFICE (the window of the papers: ticket A-123, the clerk, the empty waiting room)
  const oroom = K.room({ w: 12, d: 9, h: 3.0, wall: 'plaster', wallColor: '#cfd8c8', floor: 'tiles', floorColor: '#c8c4b8', window: { wall: 'left', x: 0.4, y: 1.7, w: 2.2, h: 1.3, view: 'day', light: 1.0 }, wainscot: { kind: 'wood', color: '#8a9a88', h: 1.0 }, seed: 171 });
  G.office.add(oroom.group);
  const CT = -2.4; // the counter front (z); the clerk sits behind it
  { const P2 = [];
    P2.push(part(G_BOX, [0, 0.55, CT - 0.35], [0, 0, 0], [9, 1.1, 0.7], '#8a7a60'), part(G_BOX, [0, 1.12, CT - 0.3], [0, 0, 0], [9.1, 0.05, 0.85], '#d8ccb0'));
    for (let i = 0; i < 4; i++) P2.push(part(G_BOX, [-4.5 + i * 3, 1.8, CT - 0.4], [0, 0, 0], [0.08, 1.3, 0.08], '#8a8a92'));
    P2.push(part(G_BOX, [0, 2.48, CT - 0.4], [0, 0, 0], [9.1, 0.08, 0.1], '#8a8a92'));
    // the clerk's desk behind the window, cabinets, the paper mountains
    P2.push(part(G_BOX, [2.7, 0.72, CT - 1.5], [0, 0, 0], [1.6, 0.05, 0.8], '#6a5a48'), part(G_CYL, [0, 0.3, -3.3], [0, 0, 0], [0.05, 0.6, 0.05], '#3a3a3a'), part(G_CYL, [0, 0.6, -3.3], [0, 0, 0], [0.24, 0.05, 0.24], '#2a2a32'), part(G_CYL, [0, 0.02, -3.3], [0, 0, 0], [0.25, 0.04, 0.25], '#3a3a3a'), part(G_BOX, [1.8, 0.7, -4.2], [0, 0, 0], [1.2, 1.4, 0.5], '#8a8a92'), part(G_BOX, [-2.0, 0.9, -4.2], [0, 0, 0], [1.0, 1.8, 0.5], '#8a8a92'));
    for (let i = 0; i < 10; i++) P2.push(part(G_BOX, [-3.4 + (i % 5) * 0.35, 0.85 + (i >> 2) * 0.05, -3.6 - (i % 2) * 0.3], [0, 0.2 * hash(i, 1), 0], [0.32, 1.7 * hash(i, 2) + 0.2, 0.24], i % 3 ? '#f4f0e6' : '#e8d8a0'));
    // waiting chairs (rows, facing the counter), a plant, the ticket machine, the water cooler
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const x = -3.4 + k * 0.62 + (k > 2 ? 1.2 : 0), z = 0.6 + r * 1.2; P2.push(part(G_BOX, [x, 0.45, z], [0, 0, 0], [0.5, 0.06, 0.46], '#e8902a'), part(G_BOX, [x, 0.78, z + 0.22], [0, 0, 0], [0.5, 0.6, 0.05], '#e8902a')); }
    for (let r = 0; r < 3; r++) P2.push(part(G_BOX, [-1.85, 0.24, 0.6 + r * 1.2], [0, 0, 0], [4.6, 0.04, 0.12], '#4a4a52'));
    P2.push(part(G_CYL, [5.3, 0.3, 3.2], [0, 0, 0], [0.25, 0.6, 0.25], '#c86a3a')); for (let j = 0; j < 7; j++) P2.push(part(G_BALL, [5.3 + (hash(j, 1) - 0.5) * 0.5, 0.9 + 0.7 * hash(j, 2), 3.2 + (hash(j, 3) - 0.5) * 0.4], [0, 0, 0], 0.24, '#3a7a3a'));
    P2.push(part(G_BOX, [-5.0, 0.75, 1.6], [0, 0, 0], [0.5, 1.5, 0.45], '#c8302a'), part(G_BOX, [-4.76, 1.15, 1.6], [0, 0, 0], [0.03, 0.3, 0.3], '#1a2a3a'));
    P2.push(part(G_CYL, [5.2, 0.55, -1.0], [0, 0, 0], [0.18, 1.1, 0.18], '#e8ecee'), part(G_CYL, [5.2, 1.3, -1.0], [0, 0, 0], [0.16, 0.45, 0.16], '#8ac8f0'));
    G.office.add(merged(P2, 0.007));
    const glass = new THREE.MeshBasicMaterial({ color: '#d8ecf4', transparent: true, opacity: 0.18, depthWrite: false });
    for (let i = 0; i < 3; i++) { const g = mesh(new THREE.PlaneGeometry(2.92, 1.3), glass, { cast: false }); g.position.set(-3 + i * 3, 1.8, CT - 0.4); G.office.add(g);
      const lt = mesh(new THREE.PlaneGeometry(1.4, 0.26), toonMat('#ffffff', { map: tex(256, 48, (c, Wd, Hd) => { c.fillStyle = '#1e4a8a'; c.fillRect(0, 0, Wd, Hd); letter(c, 'VENTANILLA ' + (i + 1), Wd / 2, Hd / 2 + 2, 26, '#ffffff'); }) }), { cast: false }); lt.position.set(-3 + i * 3, 2.62, CT - 0.34); G.office.add(lt);
      const hole = mesh(new THREE.PlaneGeometry(0.5, 0.18), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.0 }), { cast: false }); hole.position.set(-3 + i * 3, 1.2, CT - 0.39); G.office.add(hole); }
    for (const [s, x, y, col] of [['CERTIFICADOS', -3.6, 2.1, '#3a6a9a'], ['TRÁMITES', 3.6, 2.1, '#9a3a3a'], ['ESPERE SU TURNO', 0, 2.95, '#2a5a3a']]) { const m = mesh(new THREE.PlaneGeometry(s.length * 0.13 + 0.3, 0.34), toonMat('#ffffff', { map: tex(512, 96, (c, Wd, Hd) => { c.fillStyle = col; c.fillRect(0, 0, Wd, Hd); letter(c, s, Wd / 2, Hd / 2 + 3, 44, '#ffffff'); }) }), { cast: false }); m.position.set(x, y, -4.43); G.office.add(m); }
    for (let i = 0; i < 4; i++) { const f = mesh(new THREE.BoxGeometry(2.2, 0.06, 0.4), K.emissive('#f4fbff', 1.4), { cast: false }); f.position.set(-3.3 + (i % 2) * 6.6, 2.96, -2.5 + (i >> 1) * 3.6); G.office.add(f); } }
  const turnT = IK.dyn(512, 160), turn = new THREE.Group(); turn.position.set(0, 2.32, -4.3); G.office.add(turn);
  { turn.add(box(1.7, 0.6, 0.18, '#1a1a22', 0, 0, 0, 0.008)); const tm = mesh(new THREE.PlaneGeometry(1.6, 0.5), K.emissive('#ffffff', 1.2, { map: turnT.tex }), { cast: false }); tm.position.z = 0.095; turn.add(tm); }
  const turnDraw = (n, blink) => (c, Wd, Hd) => { c.fillStyle = '#0c0e10'; c.fillRect(0, 0, Wd, Hd); letter(c, 'TURNO', 120, Hd / 2, 50, '#8a8a9a'); letter(c, 'A-' + n, 350, Hd / 2 + 4, 104, blink ? '#ff4a3a' : '#ffb03a'); };
  const papers = pp(paperStack(42, 9)); const dni = pp(dniCard()); const tick = pp(ticket()); const penP = pp(cylM(0.008, 0.008, 0.15, '#1e3a8a', 0, 0, 0, 0.002, 6));
  const oldPhotos = [['madre', 'MAMÁ'], ['padre', 'PAPÁ'], ['abuela', 'ABUELA'], ['luis', 'LUIS'], ['pareja', '']].map(([k, cap]) => pp(photoCard(photoTex((c) => drawFace(c, 128, 120, 64, FAMF[k]), cap))));
  const newsP = pp(new THREE.Group()); { const m = mesh(new THREE.PlaneGeometry(0.62, 0.42), toonMat('#ffffff', { side: THREE.DoubleSide, map: tex(310, 210, (c, Wd, Hd) => { c.fillStyle = '#efeae0'; c.fillRect(0, 0, Wd, Hd); letter(c, 'EL DIARIO', Wd / 2, 26, 30, '#1a1a1a', SERIF); c.fillStyle = '#2a2a2a'; c.fillRect(10, 44, Wd - 20, 4);
    for (let i = 0; i < 12; i++) c.fillRect(14 + (i % 2) * 150, 60 + (i >> 1) * 22, 130, 8); c.fillStyle = '#8a8a8a'; c.fillRect(170, 64, 120, 60); }) }), { cast: false }); newsP.add(m); }
  const walk = pp(walkman()); const suit = pp(suitcase('#8a4a2a')); const suits = [0, 1, 2].map((i) => pp(suitcase(['#3a6a9a', '#6a8a3a', '#8a3a5a'][i])));

  // ================================================================ helpers for the shots
  const HD = (x, z, y0 = 0, h = 1.58) => [x, y0 + h, z], tEnd = (c) => c.t - c.s + c.dur;
  const WALK3 = [[37.59, 30.6, -6.0], [39.6, 34.0, -6.15]];
  const GRAVES = []; for (let r = -14; r <= 10; r++) for (let k = -16; k <= 16; k++) { const x = k * 2.4 + (r % 2) * 1.2 + (hash(r, k) - 0.5) * 0.3, z = r * 2.6; if (Math.abs(x) < 2.2 && z > -3.5 && z < 5) continue; GRAVES.push([x, z]); }
  const sitA = (c, t, set, x, z, top, o = {}, gy = 0) => { const oo = c.ageA > 0.5 ? IK.aged(c, o) : o; return guy(c, t, set, x, z, { ...oo, y: gy + P.seatY(c, top, { size: oo.size }), sit: 1 }); };
  const mote = (H, t, n = 6, r = 0.5, col = '#ffe08a') => { for (let i = 0; i < n; i++) { const u = (t * 0.9 + i / n) % 1, a = i * 2.39 + t; spr('gold', H.clone().add(V(Math.cos(a) * r, -0.6 + u * 1.3, Math.sin(a) * r * 0.6)), 0.12 * Math.sin(PI * u), { add: true, col, rot: t * 2 + i }); } };
  const hearts = (P0, t, t0, n = 5) => { const a = t - t0; if (a < 0 || a > 1.6) return; for (let i = 0; i < n; i++) { const u = clamp01(a / 1.2 - i * 0.08); if (u <= 0 || u >= 1) continue; spr('heart', P0.clone().add(V((hash(i, 1) - 0.5) * 0.6, u * 0.8, (hash(i, 2) - 0.5) * 0.3)), 0.16 * Math.sin(PI * u) + 0.04, { rot: (hash(i, 3) - 0.5) * 0.6 }); } };
  const label = (txt, P0, t, t0, o = {}) => { const a = t - t0; if (a < 0 || a > (o.dur ?? 1.4)) return; spr(fx.word(txt, { bg: o.bg || '#ffd43b', fg: o.fg }), P0, (o.size ?? 0.6) * sstep(0, 0.12, a) * (1 - sstep((o.dur ?? 1.4) - 0.2, o.dur ?? 1.4, a)), { rot: o.rot ?? -0.1 }); };
  const smokeAt = (P0, t, t0, n = 5) => { const a = t - t0; if (a < 0 || a > 1.2) return; for (let i = 0; i < n; i++) { const u = clamp01(a / 1.1 - i * 0.05); spr('smoke', P0.clone().add(V((hash(i, 1) - 0.5) * 0.1 + 0.05 * u, u * 0.5, 0)), 0.08 + 0.18 * u, { op: 0.6 * (1 - u), col: '#e8e8ec' }); } };
  const flame = (P0, t, i, s = 1) => { spr('glow', P0, 0.07 * s * (1 + 0.15 * Math.sin(t * 17 + i)), { add: true, col: '#ffb040', sy: 1.5 }); spr('glow', P0.clone().add(V(0, 0.01, 0)), 0.03 * s, { add: true, col: '#fff4c0', sy: 1.6 }); };
  const FR = () => [[frV, -2.3, -3.0, 0.2], [fam.luis, -0.95, -3.15, 0.05], [frM, 1.55, -3.05, -0.1], [frN, 2.55, -2.75, -0.3]];
  // the train: car k window i (world x of the window), the people at the windows
  const WX = [-5.84, -3.92, -2.01, 0, 1.82, 3.73, 5.65], TX0 = -14.49;
  const winX = (k, i) => train.position.x + CAR_X(k) + WX[i];
  const atWindow = (c, t, k, i, o = {}) => { const A0 = o.age ?? 0; if (A0) IK.setAge(c, A0); guy(c, t, 'station', winX(k, i), -1.35, { ...(A0 > 0.3 ? IK.aged(c, {}) : {}), y: -0.2, yaw: 0, expr: o.expr || 'happy', pose: o.pose || 'wave', at: o.at, mouth: o.mouth, react: o.react }); };

  // ================================================================ shots
  const shots = {
    // ---------------------------------------------------------------- 50 years in two seconds: your friends grow old while they dance; you do not
    c2: { set: 'bday', cap: 0.84,
      cam: S.cams('bday', [S.move(A(HD(0.15, -3.05, 0, 1.45), { d: 7.8, yaw: -0.16, pitch: 0.1, sy: 0.56, fov: 38 }), A(HD(0.3, -3.05, 0, 1.45), { d: 6.0, yaw: 0.05, pitch: 0.08, sy: 0.56, fov: 38 }), { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(0.5, 1.95, t);
        FR().forEach(([cc, x, z, yaw], i) => { IK.setAge(cc, 0.92 * k); hats[[1, 0, 2, 3][i]].visible = true;
          guy(cc, t, 'bday', x, z, IK.aged(cc, { yaw, y: 0.05 * Math.abs(Math.sin(t * 6.5 + i)) * (1 - k), expr: k < 0.75 ? 'happy' : ['smirk', 'happy', 'tired', 'happy'][i], at: k < 0.6 ? 'cam' : headW(you),
            pose: [[0, ['cheer', 'armsUp', 'wave', 'fist'][i]], [1.25 + i * 0.1, ['idle', 'hips', 'idle', 'idle'][i], { dur: 0.5 }]], mouth: k < 0.6 ? 'babble' : 0.15, react: [[1.95 + i * 0.07, 'laugh']] }));
          IK.cane(cc, P, { groundY: O.bday.y });
          if (k > 0.02 && k < 0.98) mote(headW(cc), t + i, 5, 0.42); });
        hats[4].visible = true;
        guy(you, t, 'bday', 0.35, -3.25, { yaw: 0, y: 0.06 * Math.abs(Math.sin(t * 6.5 + 2)) * (1 - sstep(1.0, 1.3, t)), expr: [[0, 'happy'], [1.2, 'shock'], [1.95, 'smirk']], at: t < 1.15 ? 'cam' : t < 1.55 ? headW(fam.luis) : headW(frM),
          pose: [[0, 'cheer'], [1.15, 'open', { dur: 0.3 }]], mouth: t < 1.1 ? 'babble' : 0, react: [[1.2, 'take']] });
        bClock.userData.at(t, { t0: 107220 + 14400 * sstep(0.35, 2.0, t) });
        c.focus = headW(you); } },
    // Luis blows out the 7 and the 0 (seventy); the old friends clap
    c2b: { set: 'bday', cap: 0.84,
      cam: S.cams('bday', [S.push(null, A([-0.85, 1.25, -2.85], { d: 3.1, yaw: 0.5, pitch: 0.26, sx: 0.52, sy: 0.5, fov: 38 }), 0.88, { ease: 'io' })]),
      act(c) { const t = c.t, ts = c.word('setenta'), tb = ts + 0.28;
        IK.setAge(fam.luis, 0.9); IK.setAge(frV, 0.92); IK.setAge(frM, 0.9); IK.setAge(frN, 0.88); hats[0].visible = hats[1].visible = hats[2].visible = hats[3].visible = true;
        guy(fam.luis, t, 'bday', -0.85, -2.98, IK.aged(fam.luis, { yaw: 0.05, lean: [[0, 0], [ts - 0.2, 0.06, { dur: 0.3 }], [tb + 0.6, 0.0, { dur: 0.4 }]], headPitch: [[0, 0], [ts - 0.25, 0.1, { dur: 0.25 }]],
          expr: [[0, 'happy'], [ts - 0.25, 'neutral'], [tb + 0.55, 'happy']], mouth: t > tb - 0.05 && t < tb + 0.45 ? 0.75 : t > tb + 0.55 ? 'babble' : 0.1, round: t > tb - 0.05 && t < tb + 0.45 ? 1 : 0, at: t < tb + 0.5 ? CANDLE_TOP[0] : 'cam',
          pose: [[0, 'idle'], [tb + 0.55, 'cheer', { dur: 0.3 }]], react: [[tb + 0.55, 'laugh']] }));
        guy(frV, t, 'bday', -1.6, -3.75, IK.aged(frV, { yaw: 0.65, expr: 'happy', at: t < tb + 0.4 ? CANDLE_TOP[0] : headW(fam.luis), pose: 'idle', react: [[tb + 0.45, 'cheer']] })); if (t > tb + 0.1) clap(frV, t, 1);
        guy(frM, t, 'bday', -0.15, -3.95, IK.aged(frM, { yaw: 0.25, expr: 'happy', at: headW(fam.luis), pose: 'idle', mouth: t > tb + 0.3 ? 'babble' : 0 })); IK.cane(frM, P, { groundY: 0 }); if (t > tb + 0.1) clap(frM, t, 0.8);
        guy(frN, t, 'bday', 0.3, -3.95, IK.aged(frN, { yaw: 0.3, expr: 'happy', at: headW(fam.luis), pose: [[0, 'idle'], [tb + 0.3, 'cheer', { dur: 0.3 }]] }));
        CANDLE_TOP.forEach((p, i) => { if (t < tb + 0.08 * i) flame(p, t, i, t > tb - 0.06 ? 0.7 : 1); else smokeAt(p, t, tb + 0.08 * i, 4); });
        if (t > tb - 0.05 && t < tb + 0.4) for (let i = 0; i < 4; i++) { const u = clamp01((t - tb + 0.05) / 0.4 - i * 0.12); spr('wave', headW(fam.luis).lerp(CANDLE_TOP[0], 0.3 + 0.6 * u).add(V(0, -0.15, 0)), 0.12 + 0.1 * u, { op: 0.5 * (1 - u), col: '#dff0ff' }); }
        if (t > tb + 0.4) for (let i = 0; i < 16; i++) { const a = t - tb - 0.4, u = clamp01(a / 1.4 - i * 0.02); spr('spark', W3('bday', -0.8 + (hash(i, 1) - 0.5) * 2.6, 2.4 - u * 1.8, -2.6 + (hash(i, 2) - 0.5) * 1.2), 0.08, { add: true, col: ['#ff4a6a', '#ffd43b', '#3ab0ff', '#5ae87a'][i % 4], op: 1 - u, rot: t * 4 + i }); }
        label('70', headW(fam.luis).add(V(0.55, 0.42, 0.1)), t, tb + 0.5, { size: 0.42, dur: 1.2, bg: '#ff8ab0' });
        bClock.userData.at(t, {});
        c.focus = t < tb + 0.4 ? CANDLE_TOP[0].clone().lerp(headW(fam.luis), 0.5) : headW(fam.luis); } },
    // ...and you still look 25: an old friend pinches your cheek
    c2c: { set: 'bday', cap: 0.84,
      cam: S.cams('bday', [S.orbit(null, A(HD(0.35, -3.35, 0, 1.5), { d: 3.0, yaw: 0.3, pitch: 0.06, sx: 0.5, sy: 0.46, fov: 38 }), -0.5, { ease: 'io' })]),
      act(c) { const t = c.t, tv = c.word('veinticinco'), kp = pulse(t, tv - 0.1, tv + 1.0, 0.25);
        IK.setAge(fam.luis, 0.9); IK.setAge(frV, 0.92); IK.setAge(frM, 0.9); IK.setAge(frN, 0.88); for (const h of hats) h.visible = true;
        guy(you, t, 'bday', 0.35, -3.25, { yaw: 0.1, expr: [[0, 'smirk'], [tv + 0.05, 'happy'], [tv + 0.9, 'smirk']], at: t < tv - 0.2 ? 'cam' : headW(frV), mouth: 'voice', pose: [[0, 'pocket'], [tv + 0.1, 'shrug', { dur: 0.3 }]], headRoll: [[0, 0], [tv, -0.15, { dur: 0.3 }]], react: [[tv + 0.05, 'flinch', { amp: 0.4 }]] });
        guy(frV, t, 'bday', -0.38, -3.6, IK.aged(frV, { face: [0.35, -2.9], expr: 'happy', at: headW(you), mouth: t > tv ? 'babble' : 0, pose: 'idle', react: [[tv + 0.3, 'laugh']] }));
        const H = headW(you), cheek = H.clone().add(V(-0.27, -0.1, 0.22)), rest = front(frV, 0.32, 0.22, -0.78); reach(frV, -1, rest.lerp(cheek, kp), { toFace: true });
        guy(frM, t, 'bday', 1.25, -3.75, IK.aged(frM, { face: [0.35, -2.7], expr: [[0, 'neutral'], [tv + 0.2, 'happy']], at: headW(you), pose: 'idle', react: [[tv + 0.3, 'laugh']] })); IK.cane(frM, P, { groundY: 0 });
        guy(fam.luis, t, 'bday', -1.3, -3.95, IK.aged(fam.luis, { face: [0.35, -2.7], expr: 'happy', at: headW(you), pose: 'idle' }));
        guy(frN, t, 'bday', 2.15, -3.95, IK.aged(frN, { face: [0.35, -2.7], expr: 'smirk', at: headW(you), pose: 'idle' }));
        label('25', H.clone().add(V(0.6, 0.5, 0.1)), t, tv + 0.05, { size: 0.42, bg: '#5ae87a', dur: 1.2 });
        if (kp > 0.6) spr('heart', cheek.clone().add(V(0.05, 0.12, 0.1)), 0.1 * kp, { op: 0.8 });
        c.focus = H; } },
    // ---------------------------------------------------------------- the scientists who studied you retire (your portrait still on the whiteboard)
    sci: { set: 'lab', cap: 0.84,
      cam: S.cams('lab', [S.move(A(HD(-0.6, -3.0, 0, 1.45), { d: 7.4, yaw: -0.1, pitch: 0.1, sy: 0.56, fov: 40 }), A(HD(-0.2, -3.0, 0, 1.45), { d: 6.0, yaw: 0.08, pitch: 0.09, sy: 0.56, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, te = c.word('estudiaban'), tj = c.word('jubilan');
        const S4 = [[-1.45, -3.15, 0.25, 0.75], [-0.3, -3.3, 0.05, 0.9], [0.95, -3.35, -0.05, 0.85], [2.1, -3.1, -0.25, 0.85]];
        sci.forEach((cc, i) => { const [x, z, yaw, a] = S4[i]; IK.setAge(cc, a);
          const pt = i === 0 && t > te - 0.1 && t < tj - 0.1;
          guy(cc, t, 'lab', x, z, IK.aged(cc, { yaw: pt ? -1.1 : yaw, expr: [[0, 'happy'], [tj, 'happy']], at: pt ? W3('lab', -3.0, 1.9, -4.4) : t < tj ? 'cam' : headW(you), mouth: t > tj ? 'babble' : i === 0 && pt ? 'babble' : 0,
            pose: pt ? 'point' : [[0, i === 1 ? 'hold' : 'idle'], [tj + 0.05 * i, i % 2 ? 'cheer' : 'armsUp', { dur: 0.3 }]], react: [[tj + 0.05 * i, 'cheer']] }));
          if (i === 3) IK.cane(cc, P, { groundY: 0 }); });
        guy(you, t, 'lab', -2.55, -2.35, { yaw: 0.55, expr: [[0, 'neutral'], [te + 0.1, 'smirk'], [tj + 0.1, 'happy']], at: t < te ? headW(sci[1]) : t < tj ? W3('lab', -3.0, 1.9, -4.4) : headW(sci[1]), pose: [[0, 'pocket'], [tj + 0.1, 'idle', { dur: 0.2 }]] });
        if (t > tj + 0.1) clap(you, t, 1);
        if (t > te && t < tj) spr('excl', W3('lab', -3.0, 2.75, -4.3), 0.28 * sstep(te, te + 0.15, t), { rot: 0.1 });
        if (t > tj) { const a = t - tj; for (let i = 0; i < 22; i++) { const u = clamp01(a / 1.0 - i * 0.015), ang = i * 0.29 + 0.3; spr('spark', W3('lab', 0.6 + Math.cos(ang) * u * 1.8, 1.3 + Math.sin(ang) * u * 1.6 - u * u * 0.8, -2.6), 0.1, { add: true, col: ['#ff4a6a', '#ffd43b', '#3ab0ff', '#5ae87a'][i % 4], op: 1 - u, rot: t * 5 + i }); } }
        c.focus = W3('lab', -0.4, 1.4, -3.1); } },
    // ...and they die before understanding you: the dusty file, the black ribbon, the empty chair with the white coat
    sci2: { set: 'labN', cap: 0.84,
      cam: S.cams('labN', [S.move(AF([1.75, 1.45, 0.45], [3.45, 1.15, -2.45], { sx: 0.52, sy: 0.5, fov: 40 }), AF([2.35, 1.38, 0.05], [3.45, 1.15, -2.45], { sx: 0.55, sy: 0.5, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, tm = c.word('mueren'), ta = c.word('antes'); labParty.visible = false; labNight.visible = true;
        guy(you, t, 'labN', 3.95, -2.8, { face: [3.0, -2.0], expr: [[0, 'sad'], [ta + 0.4, 'tired']], at: t < ta ? photoP.getWorldPosition(V()) : fileP.getWorldPosition(V()), headPitch: 0.25, pose: [[0, 'pocket'], [ta + 0.3, 'idle', { dur: 0.4 }]] });
        if (t > ta + 0.3) { const g = fileP.getWorldPosition(V()); reach(you, 1, V(lerp(headW(you).x - 0.2, g.x + 0.2, sstep(ta + 0.3, ta + 0.9, t)), lerp(g.y + 0.3, g.y + 0.06, sstep(ta + 0.3, ta + 0.9, t)), lerp(headW(you).z + 0.3, g.z, sstep(ta + 0.3, ta + 0.9, t)))); }
        for (let i = 0; i < 6; i++) { const u = (t * 0.12 + hash(i, 4)) % 1; spr('dust', fileP.getWorldPosition(V()).add(V((hash(i, 1) - 0.5) * 0.5, 0.05 + u * 0.4, (hash(i, 2) - 0.5) * 0.3)), 0.05, { op: 0.4 * Math.sin(PI * u), col: '#f4ead0' }); }
        c.focus = t < tm + 0.3 ? photoP.getWorldPosition(V()) : fileP.getWorldPosition(V()); } },
    // ---------------------------------------------------------------- the family photo: your children are old; you look like the grandson
    photo: { set: 'garden', cap: 0.84,
      cam: S.cams('garden', [S.push(null, A([0, 1.25, -1.6], { d: 6.6, yaw: 0.06, pitch: 0.07, sx: 0.56, sy: 0.5, fov: 36 }), 0.84, { ease: 'io' })]),
      act(c) { const t = c.t, tn = c.word('nieto'), tc = tn - 0.12; familyPhoto(t, { smile: true, tc });
        tripod.userData.led.material.emissiveIntensity = Math.sin(t * 12) > 0 ? 2.6 : 0.3;
        if (t > tc && t < tc + 0.25) { c.flash = 0.45 * (1 - (t - tc) / 0.25); tripod.userData.flash.material.emissiveIntensity = 4; } else tripod.userData.flash.material.emissiveIntensity = 0.4;
        label('¿NIETO?', headW(you).add(V(0, 0.68, 0)), t, tn + 0.05, { size: 0.5, bg: '#ff8ab0', dur: 1.0 });
        label('¡CLIC!', W3('garden', -1.4, 2.0, 1.2), t, tc, { size: 0.42, bg: '#ffffff', dur: 0.6, rot: 0.12 });
        c.focus = headW(you); } },
    // ...when you are the grandfather: the printed photo, the wink, your old son's pat
    photo2: { set: 'garden', cap: 0.86,
      cam: S.cams('garden', [S.push(null, A([0.0, 1.2, -1.4], { d: 3.0, yaw: -0.12, pitch: 0.08, sx: 0.5, sy: 0.47, fov: 38 }), 0.86, { ease: 'io' })]),
      act(c) { const t = c.t, tr = c.word('realidad'), tab = c.word('abuelo'); familyPhoto(t, { tr, tab, print: true });
        label('¡ABUELO!', headW(you).add(V(0.05, 0.62, 0.1)), t, tab, { size: 0.5, bg: '#ffd43b', dur: 1.0, rot: 0.08 });
        if (t > tab) for (let i = 0; i < 5; i++) { const u = clamp01((t - tab) / 0.8 - i * 0.1); spr('star', headW(you).add(V(Math.cos(i * 1.3) * 0.55 * u, 0.3 + 0.3 * u, 0.1)), 0.12 * Math.sin(PI * u), { add: true, col: '#ffe08a' }); }
        c.focus = t < tr ? gPhoto.position : headW(you); } },
    // ---------------------------------------------------------------- Christmas, the same table, year after year (the toast)
    table: { set: 'din', cap: 0.84,
      cam: S.cams('din', [S.move(A([0, 0.95, -0.4], { d: 4.9, yaw: 0.28, pitch: 0.3, sy: 0.5, fov: 40 }), A([0, 0.95, -0.4], { d: 4.2, yaw: 0.04, pitch: 0.27, sy: 0.5, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, tn = c.word('Navidad'), tm = c.word('mesa'); xmasTable(t, { toast: tn + 0.15, clink: tn + 0.55 });
        din.clock.userData.at(t, { speed: 600 });
        label('NAVIDAD', W3('din', 0, 2.1, -1.2), t, tn, { size: 0.5, bg: '#c8302a', fg: '#ffffff', dur: 1.5, rot: -0.06 });
        c.focus = W3('din', 0, 1.1, -0.5); } },
    // ...one more empty chair: grandma dissolves into gold dust
    table2: { set: 'din', cap: 0.84,
      cam: S.cams('din', [S.move(A([-0.35, 1.18, -0.45], { d: 3.4, yaw: 0.03, pitch: 0.05, sx: 0.55, sy: 0.5, fov: 38 }), A([-0.95, 1.1, -0.25], { d: 2.7, yaw: -0.08, pitch: 0.04, sx: 0.42, sy: 0.52, fov: 38 }), { ease: 'io' })]),
      act(c) { const t = c.t, ts = c.word('silla'), tv = c.word('vacía'), k = sstep(ts - 0.15, ts + 0.55, t); xmasTable(t, { gone: k, sad: tv });
        din.clock.userData.at(t, {});
        c.focus = t < tv ? W3('din', -1.65, 1.2, 0.1) : headW(you); } },
    // ---------------------------------------------------------------- life expectancy: the Earth and the hourglass of the 73 years
    avg: { set: 'space', cap: 0.84,
      cam: S.cams('space', [S.orbit(null, A([0, 0.05, 0], { d: 10.6, yaw: -0.12, pitch: 0.05, sy: 0.54, fov: 40 }), 0.24, { ease: 'io' })]),
      act(c) { const t = c.t, te = c.word('esperanza'), tm = c.word('mundo'), t73 = c.word('73'), fl = sstep(te - 0.05, te + 0.55, t);
        hglass.rotation.z = PI * (1 - fl); hglass.position.y = 0.25 * Math.sin(PI * fl);
        hglass.userData.set(fl < 1 ? 0 : 0.62 * sstep(te + 0.55, tEnd(c) + 0.4, t), fl >= 1);
        earth.userData.at(t * 1.4); moon.userData.at(t * 0.2); lives(t, sstep(tm - 0.1, tm + 0.4, t));
        if (t > t73) { const a = t - t73; spr('ring', W3('space', 2.7, 0, 0.3), 1.2 + a * 2.5, { add: true, op: 0.6 * (1 - sstep(0, 0.9, a)), col: '#ffd060' }); }
        spr('glow', W3('space', 2.7, -1.2, 0.4), 1.4, { add: true, op: 0.25 + 0.2 * sstep(t73, t73 + 0.3, t), col: '#ffc060' });
        c.focus = W3('space', 0, 0, 0); } },
    // ---------------------------------------------------------------- one by one: grandma boards the train, the doors close; the others wait their turn
    avg2: { set: 'station', cap: 0.84,
      cam: S.cams('station', [S.move(AF([1.9, 1.55, 5.4], [0.45, 1.3, 0.3], { sx: 0.5, sy: 0.47, fov: 40 }), AF([1.6, 1.5, 4.8], [0.45, 1.3, 0.3], { sx: 0.5, sy: 0.47, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, t1 = c.word('uno'), t2 = c.word('uno', 1);
        train.position.x = TX0; setDoors(1 - sstep(t2, t2 + 0.38, t)); boardT.draw('k0', boardDraw(0, false));
        IK.setAge(fam.abuela, 0.5); const zin = lerp(0.3, -0.7, sstep(t1 - 0.1, t1 + 0.35, t));
        guy(fam.abuela, t, 'station', 0.05, zin, IK.aged(fam.abuela, { y: zin < 0 ? -0.2 * sstep(0, -0.4, zin) : 0, yaw: t < t1 - 0.1 ? 0.25 : lerp(0.25, PI - 0.3, sstep(t1 - 0.1, t1 + 0.2, t)), expr: [[0, 'happy'], [t2 - 0.1, 'sad']], at: t < t1 ? 'cam' : undefined, pose: [[0, 'idle'], [t1 - 0.15, 'wave', { dur: 0.25 }]], mouth: t < t1 ? 'babble' : 0 }));
        [[fam.madre, -1.45, 0.75, 0], [fam.padre, 1.35, 0.85, 1], [fam.luis, 2.15, 1.3, 2]].forEach(([cc, x, z, i]) => { IK.setAge(cc, 0.9);
          guy(cc, t, 'station', x, z, IK.aged(cc, { face: [1.7, 5.0], expr: i === 2 ? 'smirk' : 'neutral', at: (t > t1 && t < t2 && i !== 1) ? headW(fam.abuela) : 'cam', pose: 'idle', react: [[t2 + 0.1 + i * 0.1, 'nod']] })); IK.cane(cc, P, { groundY: 0 });
          place(suits[i], W3('station', x + 0.42, 0, z - 0.1), -0.4); });
                c.focus = headW(fam.abuela); } },
    // ...and so you say goodbye to everyone you know: the train leaves, the faces at the windows wave
    avg3: { set: 'station', cap: 0.84,
      cam: S.cams('station', [S.move(AF([-5.4, 1.5, 1.05], [-1.3, 1.45, 2.55], { sx: 0.64, sy: 0.46, fov: 42 }), AF([-4.7, 1.48, 1.2], [-1.3, 1.45, 2.55], { sx: 0.6, sy: 0.46, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, a = Math.max(0, t - 24.45), to = c.word('todas'); train.position.x = TX0 - 2.3 * a * a; setDoors(0); boardT.draw('k0', boardDraw(0, false));
        [[fam.abuela, 1, 2, 0.5], [fam.madre, 1, 4, 0.9], [fam.padre, 1, 5, 0.9], [fam.luis, 1, 6, 0.9], [frV, 2, 0, 0.92], [frM, 2, 1, 0.9], [frN, 2, 2, 0.88], [sci[1], 2, 4, 0.9], [fam.pareja, 2, 5, 0.85]].forEach(([cc, k, i, ag], j) =>
          atWindow(cc, t, k, i, { age: ag, at: headW(you), expr: j % 3 === 1 ? 'sad' : 'happy', pose: t > to - 0.4 + j * 0.05 ? 'wave' : 'idle' }));
        guy(you, t, 'station', -1.3, 2.55, { face: [-5.5, 0.2], expr: [[0, 'sad'], [c.word('conoces'), 'tired']], at: W3('station', -4.5, 1.3, -0.5), pose: [[0, 'wave'], [26.3, 'idle', { dur: 0.6 }]], headPitch: [[0, 0], [26.4, 0.18, { dur: 0.5 }]] });
        if (a > 0) for (let i = 0; i < 8; i++) { const u = (t * 2 + hash(i, 3)) % 1; spr('dust', W3('station', -3.5 + 7 * hash(i, 1), 0.15 + 0.3 * u, 0.25), 0.1 + 0.1 * u, { op: 0.3 * (1 - u) * sstep(0, 1, a), col: '#d8d0c0' }); }
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- you fall in love (the café, the steam, the hearts)
    love: { set: 'city', cap: 0.84,
      cam: S.cams('city', [S.push(null, A([CAF[0], Y0 + 1.2, CAF[1] - 0.5], { d: 3.2, yaw: 0.22, pitch: 0.07, sx: 0.5, sy: 0.47, fov: 36 }), 0.84, { ease: 'io' })]),
      act(c) { const t = c.t, te = c.word('enamoras');
        sitA(you, t, 'city', CAF[0] - 0.4, CAF[1] - 0.52, Y0 + 0.48, { yaw: 0.12, expr: [[0, 'neutral'], [te + 0.05, 'happy']], at: t < te - 0.35 ? W3('city', CAF[0] - 1.6, Y0 + 1.2, CAF[1] + 3) : W3('city', CAF[0] + 0.3, Y0 + 1.25, CAF[1] + 0.4), headRoll: [[0, 0], [te + 0.1, 0.12, { dur: 0.4 }]], react: [[te + 0.02, 'take', { amp: 0.4 }]] });
        sitA(fam.pareja, t, 'city', CAF[0] + 0.4, CAF[1] - 0.52, Y0 + 0.48, { yaw: -0.12, expr: [[0, 'smirk'], [te + 0.1, 'happy']], at: W3('city', CAF[0] - 0.3, Y0 + 1.25, CAF[1] + 0.4), headRoll: [[0, 0], [te + 0.2, -0.15, { dur: 0.4 }]], mouth: t < te ? 'babble' : 0 });
        cups.forEach((g, i) => place(g, W3('city', CAF[0] + (i ? 0.18 : -0.2), Y0 + 0.755, CAF[1] + 0.05), 0.3 * i));
        for (let i = 0; i < 2; i++) { const u = (t * 0.6 + i * 0.5) % 1; spr('smoke', W3('city', CAF[0] + (i ? 0.18 : -0.2), Y0 + 0.88 + u * 0.3, CAF[1] + 0.05), 0.05 + 0.08 * u, { op: 0.35 * (1 - u), col: '#ffffff' }); }
        hearts(W3('city', CAF[0], Y0 + 1.75, CAF[1] - 0.4), t, te + 0.05, 6);
        c.focus = W3('city', CAF[0], Y0 + 1.3, CAF[1] - 0.5); } },
    // your partner grows old at your side: the bench, the tree through the seasons
    love2: { set: 'park', cap: 0.84,
      cam: S.cams('park', [S.truck(null, A([0, 1.28, 0], { d: 3.5, yaw: -0.2, pitch: 0.05, sx: 0.5, sy: 0.48, fov: 38 }), 1.5, { ease: 'io' })]),
      act(c) { const t = c.t, u = clamp01((t - 28.27) / 1.76), se = season(0.12 + 0.95 * u), ag = 0.04 + 0.8 * sstep(0.05, 1, u);
        IK.setAge(fam.pareja, ag);
        sitA(you, t, 'park', -0.42, 0.02, 0.48, { yaw: 0.12, expr: [[0, 'happy'], [c.word('envejece') + 0.4, 'smirk']], at: headW(fam.pareja), headRoll: 0.08 });
        sitA(fam.pareja, t, 'park', 0.42, 0.02, 0.48, { yaw: -0.12, expr: ag > 0.6 ? 'happy' : 'happy', at: u < 0.7 ? headW(you) : 'cam', headRoll: [[0, 0], [29.4, -0.22, { dur: 0.5 }]], lean: 0.05 * u });
        reach(you, 1, handOf(fam.pareja, -1).lerp(front(you, 0.32, -0.3, -0.95), 0.4));
        for (let i = 0; i < 26; i++) { const v = (t * 0.45 + hash(i, 2)) % 1, x = (hash(i, 3) - 0.5) * 6, z = -2.6 + (hash(i, 4) - 0.5) * 4;
          if (se.fall > 0.05) spr('drop', W3('park', x + Math.sin(t * 2 + i) * 0.3, 4.2 - v * 4.3, z + 1.2), 0.09, { col: i % 2 ? '#e8902a' : '#d8602a', op: se.fall, rot: t * 3 + i });
          if (se.snow > 0.05) spr('star', W3('park', x + Math.sin(t + i) * 0.2, 4.0 - v * 4.1, z + 1.5), 0.05, { col: '#ffffff', op: se.snow }); }
        c.focus = W3('park', 0, 1.3, 0); } },
    // ...and you do not get a single wrinkle: the camera is the mirror
    love3: { set: 'bath', cap: 0.84,
      cam: S.cams('bath', [S.move(AF([0, 1.6, -2.55], [-0.05, 1.52, 0.2], { sx: 0.5, sy: 0.5, fov: 40 }), AF([0.04, 1.6, -2.55], [0.0, 1.52, 0.2], { sx: 0.5, sy: 0.5, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, ta = c.word('arruga'), ts = c.word('sale');
        mirrorF.position.set(0.02, 1.583, -1.9); mirrorF.rotation.set(-0.01, PI, 0); mirrorF.scale.set(0.86, 0.5 / 0.5625, 1);
        IK.setAge(fam.pareja, 0.85);
        guy(you, t, 'bath', -0.38, -0.78, { yaw: PI + 0.1, expr: [[0, 'neutral'], [ta + 0.1, 'smirk'], [ta + 0.75, 'sad']], at: t < ta + 0.7 ? 'cam' : headW(fam.pareja), headYaw: [[0, 0.25], [ts, -0.25, { dur: 0.5 }], [ta - 0.2, 0.0, { dur: 0.3 }]], headPitch: -0.05, pose: [[0, 'idle'], [ta + 0.1, 'shrug', { dur: 0.25 }], [ta + 0.6, 'idle', { dur: 0.3 }]] });
        handsToFace(you, pulse(t, 30.1, ta + 0.05, 0.25) * 0.85);
        guy(fam.pareja, t, 'bath', 0.62, 0.35, IK.aged(fam.pareja, { yaw: PI - 0.2, expr: [[0, 'smirk'], [ta, 'sad']], at: t < ta ? headW(you) : 'cam', pose: 'idle' }));
        if (t > ta) handsToFace(fam.pareja, 0.45 * sstep(ta, ta + 0.4, t));
        if (t > ta + 0.05 && t < ta + 0.9) spr('q', headW(you).add(V(0.45, 0.45, -0.1)), 0.22, { rot: 0.1 });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- until one day you say goodbye to her too (rain, the umbrella, the flowers)
    bury: { set: 'cem', cap: 0.84,
      cam: S.cams('cem', [S.move(AF([2.1, 1.35, -1.9], [0.5, 1.35, 1.9], { sx: 0.5, sy: 0.45, fov: 40 }), AF([1.9, 1.2, -1.6], [0.3, 1.05, 1.42], { sx: 0.5, sy: 0.45, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, td = c.word('despides'), w = walkPath(t, [[32.37, 1.25, 3.9], [33.4, 0.28, 1.42]], { face: [0, 0] }), kn = sstep(33.45, 33.85, t);
        guy(you, t, 'cem', null, null, { walk: w, expr: 'sad', at: kn > 0.5 ? W3('cem', 0, 0.3, 0.3) : W3('cem', 0, 0.9, 0), kneel: kn, headPitch: 0.15 * kn, mouth: 0 });
        const H = headW(you), up = H.clone().add(V(0.32, -0.55 + 0.1 * kn, 0.1)); reach(you, 1, up); place(umb, up.clone().add(V(-0.05, 0.92, -0.05)), 0, { rz: 0.12 });
        if (t < td + 0.05) holdIn(you, bouq, -1, { f: 0.38 + 0.15 * kn, r: 0.18, dy: -0.75 + 0.15 * kn, rx: 0.4 + 0.8 * kn });
        else place(bouq, W3('cem', 0.05, 0.08, 0.32), 0.3, { rx: PI / 2 - 0.25 });
        [[nieto, -2.3, 4.3, 0], [nieta, -1.5, 4.8, 1]].forEach(([cc, x, z, i]) => { IK.setAge(cc, 0.75); guy(cc, t, 'cem', x, z, IK.aged(cc, { face: [0, 0], expr: 'sad', at: H, pose: 'idle' }));
          const hp = headW(cc).add(V(0.28, -0.5, 0.1)); reach(cc, 1, hp); place(umbs[i], hp.clone().add(V(-0.05, 0.92, 0)), 0); });
        rain(t, 'cem', [0.3, 0, 1.2], { r: 6, n: 170 });
        c.focus = H; } },
    // ...and you understand it will happen always: the crane rises over a whole field of goodbyes
    bury2: { set: 'cemHigh', cap: 0.84,
      cam: S.cams('cemHigh', [S.crane(null, A(HD(0.28, 1.42, 0, 1.25), { d: 3.4, yaw: PI - 0.5, pitch: 0.1, sx: 0.5, sy: 0.48, fov: 42 }), 5.5, { ease: 'io' })]),
      act(c) { const t = c.t, ts = c.word('siempre'), up = sstep(34.95, 35.5, t);
        guy(you, t, 'cemHigh', 0.28, 1.42, { face: [0, 0], expr: [[0, 'sad'], [ts, 'tired']], at: t < ts - 0.3 ? W3('cem', 0, 0.4, 0.2) : 'cam', kneel: 1 - up, headPitch: 0.1 });
        const H = headW(you), hp = H.clone().add(V(0.32, -0.5, 0.1)); reach(you, 1, hp); place(umb, hp.clone().add(V(-0.05, 0.92, -0.05)), 0, { rz: 0.1 });
        place(bouq, W3('cem', 0.05, 0.08, 0.32), 0.3, { rx: PI / 2 - 0.25 });
        const R = 2 + 26 * sstep(ts - 0.9, tEnd(c), t); for (const [x, z] of GRAVES) { const d = Math.hypot(x - 0.28, z - 1.42); if (d < R && d > R - 6) spr('glow', W3('cem', x, 1.1, z), 0.55 * (1 - (R - d) / 6), { add: true, col: '#fff0c0', op: 0.8 }); }
        rain(t, 'cem', [0.3, 0, 1.2], { r: 8, n: 150, rings: 0 });
        c.focus = H; } },
    // you try not to get attached to anyone: you walk past the friendly neighbour
    bury3: { set: 'cityGrey', cap: 0.84,
      cam: S.cams('cityGrey', [S.follow((t) => { const w = walkPath(t, WALK3); return [w.x, Y0 + 1.45, w.z]; }, { d: 5.2, yaw: 1.25, pitch: 0.05, sx: SX(0.42), sy: 0.46, fov: 40 })]),
      act(c) { const t = c.t, tn = c.word('nadie'), te = c.word('encariñarte'), w = walkPath(t, WALK3);
        guy(you, t, 'cityGrey', null, null, { walk: w, y: Y0, expr: [[0, 'bored'], [te, 'tired'], [tn, 'bored']], at: t > te - 0.4 && t < tn ? headW(neigh) : undefined, headYaw: [[0, 0], [tn - 0.1, -0.55, { dur: 0.3 }]], pose: t > tn ? undefined : 'pocket' });
        crossArms(you, sstep(tn - 0.1, tn + 0.3, t));
        guy(neigh, t, 'cityGrey', 33.5, -7.35, { y: Y0, face: [35.0, -4.6], expr: [[0, 'happy'], [tn + 0.2, 'sad']], at: headW(you), mouth: t < tn ? 'babble' : 0, pose: [[0, 'wave'], [te - 0.2, 'open', { dur: 0.3 }], [tn + 0.2, 'idle', { dur: 0.4 }]] });
        city.setLit(0); c.focus = headW(you); } },
    // ...it does not work: a puppy runs to you and you melt
    bury4: { set: 'cityGrey', cap: 0.84,
      cam: S.cams('cityGrey', [S.move(AF([37.3, 1.15, -4.0], [34.5, 0.85, -6.1], { sx: 0.45, sy: 0.58, fov: 42 }), AF([37.0, 1.05, -4.15], [34.5, 0.8, -6.1], { sx: 0.45, sy: 0.58, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, tf = c.word('funciona'), kn = sstep(39.8, 40.1, t);
        guy(you, t, 'cityGrey', 34.25, -6.15, { y: Y0, yaw: 0.65, kneel: kn, expr: [[0, 'bored'], [tf + 0.15, 'happy']], at: pup.headPos(), mouth: t > tf + 0.3 ? 'babble' : 0, react: [[tf + 0.2, 'laugh']] });
        const px = lerp(36.6, 34.85, sstep(39.79, 40.2, t)), pz = lerp(-5.6, -5.75, sstep(39.79, 40.2, t)); pup.root.visible = true; pup.root.position.copy(W3('cityGrey', px, Y0, pz)); pup.root.rotation.set(0, t < 40.2 ? -PI / 2 - 0.1 : -PI / 2 - 0.6, 0);
        pup.update(t, { run: t < 40.2 ? 1 : 0, sit: t > 40.25 ? 1 : 0, expr: 'happy', mouth: 0.6, pant: 1, wag: 1, tilt: t > 40.3 ? 0.3 : 0, look: [0.3, 0.3] });
        if (t > 40.25) reach(you, -1, pup.headPos().add(V(0.02, 0.1 + 0.02 * Math.sin(t * 9), 0)));
        hearts(pup.headPos().add(V(0, 0.25, 0)), t, tf + 0.25, 4);
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- 123: the oldest person in history (the cake of 123 candles, then the stage)
    record: { set: 'gala', cap: 0.84,
      cam: S.cams('gala', [{ t1: 'persona', ...S.orbit(null, A([-3.0, STG + 1.55, -2.1], { d: 4.0, yaw: 0.42, pitch: 0.16, sx: 0.5, sy: 0.5, fov: 40 }), -0.5, { ease: 'io' }) },
        { cut: true, ...S.push(null, A(HD(0.05, -1.15, STG, 1.55), { d: 5.4, yaw: 0.12, pitch: -0.13, sx: 0.47, sy: 0.52, fov: 40 }), 0.84, { ease: 'io' }) }]),
      act(c) { const t = c.t, tp = c.word('persona'), th = c.word('historia');
        if (t < tp) { const k = clamp01((t - 40.87) / 0.45);
          CANDLES.forEach((p, i) => { if (i / 123 < k) flame(W3('gala', bigCake.position.x + p.x, STG + p.y, bigCake.position.z + p.z), t, i, 0.42); });
          light(W3('gala', -3.6, STG + 2.4, -1.2), '#ffb040', 1.3 * k, 6);
          guy(you, t, 'gala', -2.35, -2.25, { y: STG, yaw: -0.45, expr: [[0, 'shock'], [41.6, 'happy']], at: W3('gala', -3.6, STG + 1.6, -2.0), pose: 'open', react: [[41.12, 'take']] });
          guy(host, t, 'gala', -1.45, -1.75, { y: STG, face: [-2.6, -0.3], expr: 'happy', at: W3('gala', -3.6, STG + 1.9, -2.0), pose: 'present', mouth: 'babble' });
          c.focus = W3('gala', -3.6, STG + 2.0, -2.0); }
        else { CANDLES.forEach((p, i) => { if (i % 3 === 0) flame(W3('gala', bigCake.position.x + p.x, STG + p.y, bigCake.position.z + p.z), t, i, 0.5); });
          const up = sstep(th - 0.35, th + 0.05, t);
          guy(you, t, 'gala', 0.05, -1.15, { y: STG, yaw: 0.12, expr: [[0, 'smirk'], [th, 'happy']], at: t < th ? headW(host) : 'cam', mouth: t > th ? 'babble' : 0, react: [[th + 0.05, 'cheer']] });
          holdBoth(you, troph, { f: 0.4, dy: lerp(-0.62, 0.18, up), toFace: up > 0.3, w: 0.16 });
          guy(host, t, 'gala', 1.55, -1.1, { y: STG, face: [1.0, 2.0], expr: 'happy', at: t < th ? 'cam' : headW(you), mouth: t < th ? 'babble' : 0.3, pose: 'idle', react: [[th + 0.1, 'clap']] });
          holdIn(host, micP, -1, { f: 0.42, r: 0.12, dy: -0.42, toFace: true, rx: -0.3 });
          for (let i = 0; i < 6; i++) { const ph = (t * 1.7 + hash(i, 1)) % 1; if (ph < 0.12) spr('glow', W3('gala', -6 + 12 * hash(i, 2) + i, 1.6 + 0.4 * hash(i, 3), 3.5 + 2.5 * hash(i, 4)), 0.6, { add: true, col: '#ffffff', op: 1 - ph / 0.12 }); }
          if (t > th) { const a = t - th; for (let i = 0; i < 30; i++) { const u = clamp01(a / 1.3 - i * 0.01), s = i % 2 ? 1 : -1; spr('spark', W3('gala', s * (5.5 - u * 3.5 * hash(i, 5)), STG + 0.3 + u * 4.2 - u * u * 3.2, -1.0 + (hash(i, 6) - 0.5) * 2), 0.1, { add: true, col: ['#ffd43b', '#ff4a6a', '#3ab0ff', '#ffffff'][i % 4], op: 1 - u * 0.7, rot: t * 4 + i }); } c.flash = 0.2 * (1 - sstep(th, th + 0.2, t)); }
          c.focus = headW(you); }
        beams.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * (0.32 + 0.12 * Math.sin(t * 1.3 + i)); b.material.opacity = 0.12; }); } },
    // the previous record: a Frenchwoman (the board on the easel)
    record2: { set: 'gala', cap: 0.84,
      cam: S.cams('gala', [S.move(AF([1.0, STG + 1.5, 2.5], [0.6, STG + 1.5, -1.25], { sx: 0.4, sy: 0.47, fov: 40 }), AF([1.4, STG + 1.45, 2.6], [2.0, STG + 1.38, -1.05], { sx: 0.52, sy: 0.48, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, tf = c.word('francesa'), tj = c.word('Jeanne'); beams.forEach((bm) => { bm.material.opacity = 0.12; });
        guy(you, t, 'gala', 0.6, -1.25, { y: STG, face: [1.6, 1.4], expr: [[0, 'neutral'], [tj, 'smirk']], at: W3('gala', 2.4, STG + 1.4, -0.85), pose: 'idle', headPitch: 0.05 });
        holdIn(you, troph, 1, { f: 0.32, r: 0.26, dy: -0.85 });
        guy(host, t, 'gala', 3.75, -1.75, { y: STG, face: [2.4, 1.2], expr: 'happy', at: t < tf - 0.2 ? 'cam' : W3('gala', 2.4, STG + 1.4, -0.85), mouth: 'babble', pose: t < tf - 0.2 ? 'present' : 'point' });
        holdIn(host, micP, 1, { f: 0.38, r: 0.15, dy: -0.4, toFace: true, rx: -0.3 });
        light(W3('gala', 2.0, STG + 2.6, 0.2), '#fff0d0', 2.2 * sstep(tf - 0.3, tf + 0.2, t), 6);
        c.focus = t < tf ? headW(you) : W3('gala', 2.4, STG + 1.35, -0.88); } },
    // 122 years and 164 days: the scoreboard; then it flips to your 123
    record3: { set: 'gala', cap: 0.84,
      cam: S.cams('gala', [{ t1: '164', ...S.push(null, A([3.7, STG + 1.75, -1.9], { d: 6.0, yaw: -0.12, pitch: 0.0, sx: 0.5, sy: 0.48, fov: 40 }), 0.88, { ease: 'io' }) },
        { cut: true, ...S.orbit(null, A(HD(3.4, -1.2, STG, 1.55), { d: 2.6, yaw: -0.3, pitch: -0.04, sx: 0.4, sy: 0.48, fov: 38 }), 0.18, { ease: 'io' }) }]),
      act(c) { const t = c.t, t164 = c.word('164'), tdd = c.word('días'), nw = t > tdd + 0.35;
        beams.forEach((bm) => { bm.material.opacity = t < t164 ? 0.12 : 0.0; }); // the close-up: the beam must not wash the face
        scoreT.draw(nw ? 'n' : t < t164 ? 'a' : 'b', scoreDraw(nw ? 123 : 122, nw ? 'AÑOS · ¡TÚ!' : 'AÑOS Y 164 DÍAS', nw));
        guy(you, t, 'gala', 3.4, -1.2, { y: STG, yaw: -0.12, expr: [[0, 'neutral'], [t164, 'shock'], [tdd + 0.4, 'happy']], at: t < t164 ? W3('gala', 1.0, STG + 1.6, 1.5) : 'cam', pose: [[0, 'idle'], [t164 + 0.1, 'think', { dur: 0.3 }], [tdd + 0.4, 'cheer', { dur: 0.3 }]], headRoll: [[0, 0], [t164 + 0.1, 0.15, { dur: 0.3 }], [tdd + 0.4, 0, { dur: 0.3 }]] });
        if (!(t > tdd + 0.4)) holdIn(you, troph, 1, { f: 0.32, r: 0.26, dy: -0.85 }); else holdIn(you, troph, -1, { f: 0.3, r: 0.32, dy: 0.25, toFace: true });
        guy(host, t, 'gala', 1.25, -1.45, { y: STG, face: [2.6, 1.2], expr: 'happy', at: headW(you), mouth: t < tdd ? 'babble' : 0, pose: [[0, 'present'], [tdd + 0.4, 'idle', { dur: 0.3 }]], react: [[tdd + 0.45, 'clap']] });
        holdIn(host, micP, -1, { f: 0.4, r: 0.15, dy: -0.45, rx: -0.3 });
        if (nw) { const a = t - tdd - 0.35; spr('ring', W3('gala', 4.3, STG + 2.0, -2.3), 0.8 + a * 3, { add: true, op: 0.7 * (1 - sstep(0, 0.8, a)), col: '#5aff8a' }); }
        for (let i = 0; i < 5; i++) { const ph = (t * 1.5 + hash(i, 1)) % 1; if (ph < 0.12) spr('glow', W3('gala', -5 + 10 * hash(i, 2) + i, 1.6 + 0.4 * hash(i, 3), 3.5 + 2.5 * hash(i, 4)), 0.6, { add: true, col: '#ffffff', op: 1 - ph / 0.12 }); }
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- the papers: the turn A-123 (your age), the clerk, the stack, your ID (born 2001)
    docs: { set: 'office', cap: 0.84,
      cam: S.cams('office', [{ t1: (c) => c.word('problema') + 0.2, ...S.push(null, A([0, 2.3, -4.2], { d: 3.0, yaw: 0.08, pitch: -0.1, sx: 0.5, sy: 0.42, fov: 40 }), 0.8, { ease: 'io' }) },
        { cut: true, ...S.push(null, AF([0.35, 1.4, -1.5], [0.68, 1.32, 0.6], { sx: 0.5, sy: 0.47, fov: 40 }), 0.88, { ease: 'io' }) }]),
      act(c) { const t = c.t, tp = c.word('problema'), bl = t > tp && Math.floor((t - tp) * 6) % 2 === 0;
        turnT.draw((t > tp ? '123' : '122') + (bl ? 'b' : ''), turnDraw(t > tp ? 123 : 122, bl));
        sitA(you, t, 'office', 0.68, 0.6, 0.48, { yaw: PI, expr: [[0, 'neutral'], [tp + 0.3, 'shock'], [tp + 1.0, 'tired']], at: W3('office', 0, 2.3, -4.3), headPitch: -0.15, react: [[tp + 0.35, 'take']] });
        holdIn(you, tick, -1, { f: 0.3, r: 0.1, dy: -0.62, rx: -0.3 });
        if (t > tp + 0.5) spr('sweat', headW(you).add(V(0.33, 0.2, 0.15)), 0.14, {});
        if (t > tp && t < tp + 0.6) spr('excl', W3('office', 0.95, 2.4, -4.1), 0.3, {});
        c.focus = t < tp + 0.2 ? W3('office', 0, 2.3, -4.25) : headW(you); } },
    docs2: { set: 'office', cap: 0.84,
      cam: S.cams('office', [S.push(null, AF([0.55, 1.55, -0.9], [-0.25, 1.45, -2.9], { sx: 0.5, sy: 0.47, fov: 40 }), 0.9, { ease: 'io' })]),
      act(c) { const t = c.t, tp = c.word('papeles'), a = t - tp + 0.12; clerk(t, { bored: true }); turnT.draw('123', turnDraw(123, false));
        guy(you, t, 'office', -1.6, -1.7, { yaw: PI - 0.5, expr: [[0, 'neutral'], [tp + 0.1, 'shock']], at: papers.position, pose: 'idle', react: [[tp + 0.1, 'flinch']] });
        const y = a < 0 ? 0.55 : Math.max(0, 0.55 - 9 * a * a); place(papers, W3('office', -0.5, 1.145 + y, -2.6), 0.1);
        if (a > 0.25 && a < 0.9) { const u = (a - 0.25) / 0.65; spr('poof', W3('office', -0.5, 1.3 + 0.3 * u, -2.6), 0.4 + 0.6 * u, { op: 0.7 * (1 - u), col: '#efe8d8' }); spr('impact', W3('office', -0.5, 1.25, -2.4), 0.5 * (1 - u), { op: 1 - u }); }
        c.shake = 0.02 * pulse(t, tp + 0.12, tp + 0.4, 0.05);
        c.focus = papers.position; } },
    docs3: { set: 'office', cap: 0.84,
      cam: S.cams('office', [S.move(AF([0.5, 1.95, -0.85], [0.02, 1.2, -2.45], { sx: 0.5, sy: 0.72, fov: 36 }), AF([0.5, 1.7, -1.0], [0.0, 1.8, -3.3], { sx: 0.47, sy: 0.45, fov: 36 }), { ease: 'io' })]),
      act(c) { const t = c.t, tq = c.word('quién'); clerk(t, { dni: true, tq }); turnT.draw('123', turnDraw(123, false));
        place(dni, W3('office', 0.02, 1.152, -2.45), 0.15, { rx: -PI / 2 });
        c.focus = t < tq - 0.3 ? dni.position : headW(funci); } },
    docs4: { set: 'office', cap: 0.84,
      cam: S.cams('office', [{ t1: 'nadie', ...S.move(A([0.0, 1.15, -2.42], { d: 1.3, yaw: 0.0, pitch: 1.42, sy: 0.5, fov: 40 }), A([0.0, 1.15, -2.42], { d: 1.15, yaw: 0.12, pitch: 1.42, sy: 0.5, fov: 40 }), { ease: 'io' }) },
        { cut: true, ...S.push(null, AF([-0.45, 1.5, 3.6], [0.1, 1.5, -1.8], { sx: 0.47, sy: 0.47, fov: 40 }), 0.9, { ease: 'io' }) }]),
      act(c) { const t = c.t, tn = c.word('nadie'); turnT.draw('123', turnDraw(123, false));
        oldPhotos.forEach((ph, i) => { const t0 = 55.62 + i * 0.12, u = sstep(t0, t0 + 0.25, t); if (t < t0) return; place(ph, W3('office', lerp(0.5, -0.56 + i * 0.28, u), 1.15, lerp(-1.9, -2.5 + (i % 2) * 0.12, u)), (hash(i, 1) - 0.5) * 0.5); });
        place(dni, W3('office', 0.3, 1.152, -2.3), 0.4, { rx: -PI / 2 });
        clerk(t, { shake: tn + 0.1 });
        if (t < tn) { const ph = oldPhotos[Math.min(4, Math.max(0, Math.floor((t - 55.62) / 0.12)))]; guy(you, t, 'office', 0.15, -1.62, { yaw: PI, pose: 'idle' }); if (ph) reach(you, -1, ph.position.clone().add(V(0.05, 0.04, 0.08))); }
        else guy(you, t, 'office', lerp(0.15, 0.1, sstep(tn, tn + 0.5, t)), -1.62, { yaw: lerp(PI, 0.15, sstep(tn, tn + 0.5, t)), expr: [[0, 'sad'], [tn + 0.6, 'tired']], look: [0, 0.15], free: false, pose: 'idle', headPitch: 0.1 });
                c.focus = t < tn ? W3('office', 0, 1.15, -2.45) : headW(you); } },
    // ---------------------------------------------------------------- you start hiding: coat, hat, sunglasses, the newspaper at the bus stop
    hide: { set: 'city', cap: 0.84,
      cam: S.cams('city', [S.push(null, AF([12.1, 1.35, 3.4], [12.85, 1.3, 7.05], { sx: 0.56, sy: 0.46, fov: 38 }), 0.85, { ease: 'io' })]),
      act(c) { const t = c.t, te = c.word('esconderte'); disguise(true);
        sitA(you, t, 'city', 12.85, 7.12, Y0 + 0.6, { yaw: PI + 0.1, expr: [[0, 'neutral'], [te, 'shock'], [59.0, 'smirk']], at: headW(neigh), headPitch: 0.05 });
        const up = sstep(te - 0.2, te + 0.1, t) * (1 - sstep(58.95, 59.2, t));
        holdBoth(you, newsP, { f: 0.42, dy: lerp(-0.62, 0.02, up), toFace: true, w: 0.26 });
        const w = walkPath(t, [[57.99, 9.6, 6.0], [59.43, 12.3, 6.05]]);
        guy(neigh, t, 'city', null, null, { walk: w, y: Y0, expr: [[0, 'happy'], [te + 0.2, 'neutral']], at: headW(you), mouth: t < te ? 'babble' : 0 });
        c.focus = headW(you); } },
    hide2: { set: 'city', cap: 0.84,
      cam: S.cams('city', [S.push(null, A([12.4, Y0 + 1.22, 6.55], { d: 3.4, yaw: PI + 0.22, pitch: 0.06, sx: 0.5, sy: 0.56, fov: 38 }), 0.92, { ease: 'io' })]),
      act(c) { const t = c.t, tn = c.word('nombre'); disguise(true, { cross: sstep(59.55, 59.85, t), nm2: t > 59.9 ? 'MARCOS' : null, k2: sstep(59.9, tn + 0.2, t) });
        guy(you, t, 'city', 12.4, 6.55, { y: Y0, yaw: PI + 0.2, expr: [[0, 'neutral'], [tn + 0.2, 'smirk']], at: t < tn + 0.15 ? tagM.getWorldPosition(V()) : 'cam', headPitch: [[0, 0.3], [tn + 0.15, 0, { dur: 0.3 }]], pose: 'idle' });
        const tg = tagM.getWorldPosition(V()); reach(you, 1, tg.clone().add(V(-0.06 + 0.1 * Math.sin(t * 9), 0.0, 0.12)));
        place(penP, handOf(you, 1).add(V(0, 0.03, 0.02)), 0, { rx: 0.5, rz: 0.4 });
        c.focus = tg; } },
    hide3: { set: 'station', cap: 0.84,
      cam: S.cams('station', [S.move(AF([0.6, 0.5, 6.4], [-1.3, 2.3, 2.4], { sx: 0.5, sy: 0.45, fov: 44 }), AF([0.75, 0.48, 6.2], [-1.0, 2.25, 2.4], { sx: 0.5, sy: 0.45, fov: 44 }), { ease: 'io' })]),
      act(c) { const t = c.t, tc = c.word('ciudad'), fl = t > tc - 0.1 && t < tc + 0.4; boardT.draw(fl ? 'f' + Math.floor(t * 16) : 'k1', boardDraw(fl ? Math.floor(t * 16) : 1, fl));
        train.position.x = TX0; setDoors(0); disguise(true);
        const w = walkPath(t, [[60.55, -3.6, 3.5], [61.51, -0.4, 3.35]]);
        guy(you, t, 'station', null, null, { walk: w, expr: 'neutral', at: board.position, headPitch: -0.3 });
        holdIn(you, suit, -1, { f: 0.05, r: 0.36, dy: -1.25 });
        c.focus = W3('station', -1.5, 3.25, 2.3); } },
    hide4: { set: 'bdayMove', cap: 0.84,
      cam: S.cams('bdayMove', [S.truck(null, A([0.1, 1.3, -3.0], { d: 4.7, yaw: 0.1, pitch: 0.08, sx: 0.5, sy: 0.5, fov: 40 }), 1.1, { ease: 'io' })]),
      act(c) { const t = c.t, tv = c.word('veinte'), ta = c.word('años', 0, 62); bParty.visible = false; bMove.visible = true; cal.visible = true;
        const yr = t < tv ? 2101 : 2121; calT.draw('y' + yr, calDraw(yr));
        if (t > tv - 0.1) calPages.forEach((pg, i) => { const a = t - tv + 0.1 - i * 0.05; if (a < 0 || a > 1.2) return; place(pg, W3('bday', -1.2 + a * (0.8 + i * 0.3), 1.72 + a * 0.6 - a * a * 1.4, -4.3 + a * 1.2), a * 3 + i, { rx: a * 4, rz: a * 2 }); });
        guy(you, t, 'bdayMove', 0.85, -3.3, { yaw: -0.1, expr: [[0, 'neutral'], [tv, 'shock'], [ta + 0.2, 'smirk']], at: t < tv - 0.1 ? W3('bday', 0.7, 0.55, -2.7) : 'cam', lean: t < tv ? 0.22 : 0, pose: 'idle', react: [[tv, 'take']] });
        if (t < tv) { const p = W3('bday', 0.55 + 0.3 * Math.sin(t * 3), 0.48, -2.72); reach(you, 1, p); place(tapeP, p.clone().add(V(0, 0.05, 0)), 0.3); }
        label('+20 AÑOS', W3('bday', -1.2, 2.55, -4.2), t, ta, { size: 0.55, bg: '#ffd43b', dur: 1.0 });
        c.focus = t < tv ? headW(you) : W3('bday', -1.2, 1.75, -4.4); } },
    // ---------------------------------------------------------------- the cities change: a time-lapse while you stand still on the zebra crossing
    city: { set: 'cityTL', cap: 0.84,
      cam: S.cams('cityTL', [S.push(null, AF([-9.5, 0.85, -0.3], [0.0, 1.35, -0.9], { sx: 0.5, sy: 0.6, fov: 44 }), 0.9, { ease: 'io' })]),
      act(c) { const t = c.t, u = (t - 63.75) / 1.36, tl2 = 0.05 + 1.6 * u, day = IK.skyAt(tl2 % 1);
        IK.timelapse(sky, tl2 % 1); tlClouds.at(t * 40, 0.02); setFuture(sstep(0.15, 0.95, u)); city.setLit(1 - day.day); for (const tw of towers) tw.userData.m.emissiveIntensity = 1.4 * (1 - day.day);
        guy(you, t, 'cityTL', 0.0, -0.9, { yaw: -PI / 2 + 0.2, expr: [[0, 'neutral'], [c.word('cambian'), 'shock']], at: 'cam', pose: 'pocket', headYaw: 0.25 * Math.sin(t * 3) });
        for (let i = 0; i < 16; i++) { const v = (t * 1.8 + hash(i, 1)) % 1, s = i % 2 ? 1 : -1, x = s * (-40 + 80 * v); spr('glow', W3('city', x, 0.6, s * 1.6 + (hash(i, 2) - 0.5)), 0.35, { add: true, sx: 9, col: s > 0 ? '#ff5a3a' : '#fff0c0', op: 0.7 * clamp01((Math.abs(x + 9.5) - 2) / 4) }); } // no light streak through the lens
        c.focus = headW(you); } },
    city2: { set: 'cityFut', cap: 0.84,
      cam: S.cams('cityFut', [S.push(null, A([4.1, Y0 + 1.42, -6.2], { d: 4.9, yaw: 0.06, pitch: 0.05, sx: 0.5, sy: 0.47, fov: 40 }), 0.88, { ease: 'io' })]),
      act(c) { const t = c.t, tn = c.word('nadie', 0, 66); setFuture(1); phones.visible = true; futureAt(t);
        guy(you, t, 'cityFut', 3.1, -6.2, { y: Y0 + 0.06 * Math.abs(Math.sin(t * 7)) * (t < tn + 0.2 ? 1 : 0), yaw: 0.35, expr: [[0, 'happy'], [tn + 0.25, 'neutral']], at: t < tn ? 'cam' : headW(fut2[0]), mouth: t < tn + 0.2 ? 'babble' : 0, headRoll: t < tn + 0.2 ? 0.18 * Math.sin(t * 7) : 0, pose: [[0, 'hold'], [tn + 0.3, 'idle', { dur: 0.3 }]] });
        holdIn(you, walk, 1, { f: 0.36, r: 0.22, dy: -0.5, rx: -0.4 });
        if (t < tn + 0.2) for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; spr('note', headW(you).add(V(0.3 + 0.4 * u, 0.2 + 0.5 * u, 0.05)), 0.16 * Math.sin(PI * u), { rot: Math.sin(t * 4 + i) * 0.4, col: ['#ff6ad8', '#5af0ff', '#ffe05a', '#7aff9a'][i] }); }
        [[fut2[0], 5.1, -6.0, 0], [fut2[1], 5.8, -6.7, 1]].forEach(([cc, x, z, i]) => { const w = walkPath(t, [[tn + 0.3 + i * 0.1, x, z], [tn + 1.4 + i * 0.1, x + 2.4, z - 0.2]]);
          guy(cc, t, 'cityFut', t > tn + 0.3 ? null : x, t > tn + 0.3 ? null : z, { walk: t > tn + 0.3 ? w : undefined, y: Y0, face: t > tn + 0.3 ? undefined : [3.4, -4.6], expr: [[0, 'neutral'], [tn - 0.1, 'bored']], at: t < tn + 0.4 ? headW(you) : undefined, pose: t < tn ? (i ? 'think' : 'idle') : 'shrug', react: [[tn - 0.05, 'shake']] });
          if (t > 65.6 && t < tn + 0.3) spr('q', headW(cc).add(V(0.1, 0.55, 0)), 0.2, { rot: 0.1 * i }); });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- a ghost that jumps from life to life (the other yous: the hat, the scarf)
    end: { set: 'cityFut', cap: 0.84,
      cam: S.cams('cityFut', [{ t1: 'salta', ...S.follow((t) => { const w = walkPath(t, WALKE); return [w.x, Y0 + 1.45, w.z]; }, { d: 4.4, yaw: 0.8, pitch: 0.05, sx: SX(0.45), sy: 0.46, fov: 40 }) },
        { cut: true, ...S.move(A([1.4, Y0 + 1.2, -5.95], { d: 4.6, yaw: -0.08, pitch: 0.08, sx: 0.5, sy: 0.5, fov: 40 }), A([7.4, Y0 + 1.2, -5.95], { d: 4.6, yaw: 0.12, pitch: 0.08, sx: 0.5, sy: 0.5, fov: 40 }), { ease: 'io' }) }]),
      act(c) { const t = c.t, ts = c.word('salta'), tf = c.word('fantasma'); setFuture(1); futureAt(t);
        if (t < ts) { const w = walkPath(t, WALKE); guy(you, t, 'cityFut', null, null, { walk: w, y: Y0, expr: 'sad', headPitch: 0.1 }); ghost(you, lerp(1, 0.42, sstep(tf - 0.4, tf + 0.3, t)));
          [[fut[0], [[67.95, -0.6, -6.3], [69.6, -6.6, -6.25]]], [fut[3], [[67.95, -8.2, -6.9], [69.6, -2.6, -6.95]]], [fut[4], [[67.95, 0.8, -7.4], [69.6, -4.0, -7.45]]]].forEach(([cc, K2]) => guy(cc, t, 'cityFut', null, null, { walk: walkPath(t, K2), y: Y0, expr: 'neutral' }));
          if (t > tf - 0.2) mote(headW(you), t, 6, 0.45, '#cfe8ff');
          c.focus = headW(you); }
        else { const L = [[you, 0.6, ts], [ghostA, 4.4, ts + 0.42], [ghostB, 8.2, 70.47]];
          L.forEach(([cc, x, t0], i) => { const t1 = i < 2 ? L[i + 1][2] : 99, a = t - t0;
            if (a < -0.05 || t > t1 + 0.12) return; const vis = i === 0 ? 1 - sstep(t1 - 0.05, t1 + 0.12, t) : sstep(t0 - 0.05, t0 + 0.12, t) * (1 - sstep(t1 - 0.05, t1 + 0.12, t));
            guy(cc, t, 'cityFut', x + (i ? 0 : 0), -5.95, { y: Y0, yaw: 0.25, expr: i === 2 ? 'sad' : 'happy', at: 'cam', jump: [[t0 - (i ? 0 : 0.1), 0.5]], pose: 'idle' });
            ghost(cc, 0.62 * vis);
            if (i < 2 && t > t1 - 0.25 && t < t1 + 0.4) { const u = clamp01((t - t1 + 0.25) / 0.6); for (let k = 0; k < 8; k++) spr('gold', headW(cc).lerp(W3('city', L[i + 1][1], Y0 + 1.5, -5.95), u - k * 0.04), 0.12, { add: true, col: '#cfe8ff', op: 1 - Math.abs(u - 0.5) * 1.5 }); }
            if (a > -0.05 && a < 0.35 && i > 0) spr('poof', W3('city', x, Y0 + 1.0, -5.9), 0.6 + a * 2, { op: 0.6 * (1 - a / 0.35), col: '#e0f0ff' }); });
          [[fut[1], [[69.51, -1.5, -6.9], [71.34, 4.0, -6.95]]], [fut[2], [[69.51, 10.8, -6.6], [71.34, 5.3, -6.65]]], [fut[5], [[69.51, 3.6, -7.5], [71.34, 9.2, -7.5]]]].forEach(([cc, K2]) => guy(cc, t, 'cityFut', null, null, { walk: walkPath(t, K2), y: Y0, expr: 'neutral' }));
          c.focus = W3('city', 4.4, Y0 + 1.4, -5.95); } } },
    // ...and you have only lived one century: dusk in the future city, alone on a bench, the crane pulls away
    end2: { set: 'cityEve', cap: 0.84,
      cam: S.path('cityEve', [{ t: 71.34, ...A(HD(24.3, 7.45, Y0, 1.22), { d: 3.0, yaw: PI - 0.15, pitch: 0.04, sx: 0.5, sy: 0.5, fov: 40 }) },
        { t: 73.9, ...A(HD(24.3, 7.45, Y0, 1.22), { d: 12.5, yaw: PI - 0.62, pitch: 0.34, sx: 0.5, sy: 0.6, fov: 42 }) }, { t: 74.47, ...A(HD(24.3, 7.45, Y0, 1.22), { d: 12.9, yaw: PI - 0.64, pitch: 0.345, sx: 0.5, sy: 0.6, fov: 42 }) }], { end: 'settle' }),
      act(c) { const t = c.t, tsg = c.word('siglo'); setFuture(1); futureAt(t); city.setLit(1); for (const tw of towers) tw.userData.m.emissiveIntensity = 1.3;
        sitA(you, t, 'cityEve', 24.3, 7.45, 0.64, { yaw: PI, expr: [[0, 'sad'], [tsg + 0.3, 'smirk']], at: t < 72.2 ? W3('city', 18, 9, -10) : 'cam', headPitch: [[0, -0.2], [72.2, 0.05, { dur: 0.6 }]], mouth: 0 });
        c.focus = headW(you); } },
  };

  // ================================================================ scene functions used by several shots
  const WALKE = [[67.95, -5.8, -6.0], [69.6, -2.3, -6.05]];
  const plate = (k) => { const [x, z] = din.seats[k]; return W3('din', x * 0.62, 0.8, din.table.z + (z - din.table.z) * 0.5); };
  function disguise(on, o = {}) { coat.visible = on; sleeves.forEach((s) => { s.visible = on; }); fedora.visible = on; shades.visible = on;
    const cr = o.cross ?? 0, k2 = o.k2 ?? 1; tagT.draw('t' + cr.toFixed(2) + (o.nm2 || '') + k2.toFixed(2), tagDraw('TÚ', cr, o.nm2, k2)); }
  function clerk(t, o = {}) {
    sitA(funci, t, 'office', 0.0, -3.3, 0.63, { yaw: 0, expr: o.dni ? [[0, 'neutral'], [o.tq - 0.2, 'angry']] : o.shake ? [[0, 'neutral'], [o.shake, 'bored']] : 'bored',
      at: o.dni ? (t < o.tq - 0.25 ? dni.position : 'cam') : headW(you), headPitch: o.dni && t < o.tq - 0.25 ? 0.3 : 0, mouth: (o.dni && t > o.tq) || (o.shake && t > o.shake) ? 'babble' : 0,
      react: o.shake ? [[o.shake, 'shake']] : o.dni ? [[o.tq - 0.15, 'take', { amp: 0.3 }]] : undefined, pose: o.bored ? [[0, 'idle'], [53.15, 'present', { dur: 0.2 }], [53.6, 'idle', { dur: 0.4 }]] : 'idle' });
    if (o.dni && t > o.tq) spr('q', headW(funci).add(V(0.42, 0.45, 0.1)), 0.2, {}); }
  function futureAt(t) {
    futG.userData.pods.forEach((g, i) => { const u = (t * (0.05 + 0.02 * i) + i * 0.33) % 1; g.position.set(-60 + 120 * u, 9 + 3 * i + Math.sin(t + i) * 0.4, [-2, 3, 0.5][i]); g.rotation.set(0, 0, Math.sin(t * 2 + i) * 0.05); });
    futG.userData.holo.forEach((h, i) => { h.material.opacity = 0.8 + 0.2 * Math.sin(t * 9 + i * 2); }); }
  function familyPhoto(t, o = {}) {
    IK.setAge(hijo, 0.85); IK.setAge(hija, 0.85); IK.setAge(nieto, 0.35); IK.setAge(nieta, 0.3);
    const tc = o.tc ?? 99, tab = o.tab ?? 99, tr = o.tr ?? 99;
    sitA(hijo, t, 'garden', -0.62, GB[1], 0.485, { yaw: 0.08, expr: 'happy', at: o.print ? (t < tab ? gPhoto.position : headW(you)) : 'cam', mouth: o.print && t > tr ? 'babble' : 0, react: o.print ? [[tab + 0.1, 'laugh']] : [[tc + 0.3, 'laugh']] });
    sitA(hija, t, 'garden', 0.62, GB[1], 0.485, { yaw: -0.08, expr: 'happy', at: o.print ? gPhoto.position : 'cam', react: o.print ? [[tr + 0.2, 'laugh']] : undefined });
    if (o.print) holdBoth(hija, gPhoto, { f: 0.36, dy: -0.42, toFace: true, rx: -0.45, w: 0.16 });
    guy(nieto, t, 'garden', -0.36, -1.95, { yaw: 0.1, expr: 'happy', at: o.print ? headW(you) : 'cam', pose: o.print ? 'idle' : [[0, 'idle'], [tc + 0.3, 'cheer', { dur: 0.3 }]] });
    guy(nieta, t, 'garden', 0.36, -1.95, { yaw: -0.1, expr: 'happy', at: o.print ? headW(you) : 'cam', pose: 'idle', react: [[tc + 0.35, 'laugh']] });
    guy(bisnieto, t, 'garden', o.print ? 0.95 : 1.15, o.print ? -1.0 : -0.75, { yaw: -0.2, expr: 'happy', at: 'cam', pose: o.print ? 'idle' : 'cheer', jump: o.print ? undefined : [[tc + 0.3, 0.3]] });
    sitA(you, t, 'garden', 0.0, GB[1] + 0.05, 0.485, { yaw: 0, expr: o.print ? [[0, 'happy'], [tr, 'smirk'], [tab, 'happy']] : 'happy', at: 'cam', mouth: o.print && t > tr && t < tab ? 'voice' : 0,
      headRoll: o.print ? [[0, 0], [tr, 0.18, { dur: 0.25 }], [tab - 0.1, 0, { dur: 0.3 }]] : 0 });
    if (!o.print && t > tc - 0.4) { const k = sstep(tc - 0.4, tc - 0.2, t); reach(you, -1, front(you, 0.25, 0.3, -0.75).lerp(headW(you).add(V(-0.45, 0.25, 0.1)), k)); reach(you, 1, front(you, 0.25, -0.3, -0.75).lerp(headW(you).add(V(0.45, 0.25, 0.1)), k)); }
    if (o.print && t > tab - 0.15) { const k = sstep(tab - 0.15, tab + 0.25, t);
      reach(you, -1, front(you, 0.3, 0.25, -0.8).lerp(headW(hijo).add(V(0.12, -0.42, -0.05)), k)); reach(you, 1, front(you, 0.3, -0.25, -0.8).lerp(headW(hija).add(V(-0.12, -0.42, -0.05)), k)); } }
  function xmasTable(t, o = {}) {
    const S0 = din.seats, toast = o.toast ?? 99, sad = o.sad ?? 99, gone = o.gone ?? 0, EMPTY = W3('din', -1.65, 1.2, 0.1);
    const seat = (cc, k, ex = {}) => { const [x, z, yaw] = S0[k]; return sitA(cc, t, 'din', x, z, 0.5, { yaw, ...ex }); };
    IK.setAge(fam.madre, 0.9); IK.setAge(fam.padre, 0.9); IK.setAge(fam.abuela, 0.6);
    seat(fam.madre, 0, { expr: t < sad ? 'happy' : 'sad', at: t < sad ? (t < toast + 0.6 ? 'cam' : headW(fam.padre)) : EMPTY, mouth: t < sad ? 'babble' : 0, react: [[toast + 0.5, 'laugh']] });
    seat(you, 1, { expr: t < sad - 0.3 ? 'happy' : 'sad', at: t < sad - 0.3 ? (t < toast ? headW(fam.madre) : 'cam') : EMPTY, react: [[toast + 0.45, 'laugh']] });
    seat(fam.padre, 3, { yaw: -PI / 2 + 0.55, expr: t < sad ? 'happy' : 'sad', at: t < sad ? W3('din', -0.2, 1.25, 1.6) : EMPTY, mouth: t < sad ? 'babble' : 0 });
    if (gone < 1) seat(fam.abuela, 2, { yaw: PI / 2 - 0.55, expr: 'happy', at: W3('din', 0.2, 1.25, 1.6), react: [[toast + 0.5, 'laugh']] });
    dissolveC(fam.abuela, gone, t, { n: 30 });
    const up = (j) => sstep(toast - 0.15 + j * 0.05, toast + 0.25 + j * 0.05, t) * (1 - sstep(toast + 1.25, toast + 1.6, t));
    [[fam.madre, 0], [you, 1], [fam.padre, 3], [fam.abuela, 2]].forEach(([cc, k], j) => { const u = up(j); if (u > 0.01 && !(k === 2 && gone > 0)) holdIn(cc, glasses[k], -1, { f: 0.34, r: 0.2, dy: lerp(-0.6, -0.08, u), toFace: u > 0.5 }); });
    for (const k of [4, 5]) place(napkins[k], plate(k), 0.3);
    if (gone >= 0.8) place(napkins[2], plate(2), 0.3);
    if (o.clink && t > o.clink && t < o.clink + 0.5) for (let i = 0; i < 10; i++) { const u = (t - o.clink) / 0.5; spr('spark', W3('din', 0, 1.45, -0.25).add(V(Math.cos(i * 0.63) * u * 0.6, Math.sin(i * 0.63) * u * 0.5, 0)), 0.1, { add: true, col: '#ffe08a', op: 1 - u }); }
    snowOut(t); }

  // ================================================================ sets
  const noSky = (e) => { const { sky: _s, ...r } = e; return r; };
  const SKY_DAY = { top: '#2f6fc8', mid: '#9cc6ec', hor: '#eaf2f4' };
  const GALA = { ...noSky(RIG.night({ practical: '#ffc070', fog: ['#140c1a', 14, 60], moon: false, bloom: 0.7, exposure: 1.18 })), sun: ['#ffe8c0', 1.7, RIG.dir(15, 50)], hemi: ['#6a4a7a', '#140c14', 0.5] };
  const sets = {
    city: { group: G.city, env: noSky(RIG.day({ az: 70, el: 48, fog: ['#cfe0ee', 40, 260] })), apply: skyOf(SKY_DAY, { clouds: true }) },
    cityGrey: { group: G.city, env: noSky(RIG.overcast({ fog: ['#aab2bc', 22, 150] })), apply: skyOf({ top: '#6e7a88', mid: '#97a0aa', hor: '#bcc2c8' }, { clouds: true }) },
    cityTL: { group: G.city, env: noSky(RIG.day({ az: 70, el: 40, fog: ['#cfe0ee', 60, 340] })), apply: skyOf(SKY_DAY, { clouds: true }) },
    cityFut: { group: G.city, env: noSky(RIG.day({ az: 120, el: 42, fog: ['#d8e4f0', 70, 380], bloom: 0.45, bloomThreshold: 1.05 })), apply: skyOf({ top: '#3a6ad8', mid: '#a8c8f0', hor: '#f0e8f8' }, { clouds: true }) },
    cityEve: { group: G.city, env: noSky(RIG.golden({ az: -100, el: 5, fog: ['#b87a98', 60, 380], bloom: 0.65, bloomThreshold: 0.95 })), apply: skyOf({ top: '#26286a', mid: '#c8648a', hor: '#ffb070' }, { clouds: true }) },
    bday: { group: G.bday, env: RIG.interior({ window: broom.window }), apply: indoor },
    bdayMove: { group: G.bday, env: RIG.interior({ window: broom.window, exposure: 1.04 }), apply: indoor },
    lab: { group: G.lab, env: RIG.interior({ window: lroom.window, fog: ['#dfe8e8', 9, 45] }), apply: indoor },
    labN: { group: G.lab, env: RIG.interior({ night: true, window: lroom.window, practical: '#ffd8a0' }), apply: indoor },
    garden: { group: G.garden, env: noSky(RIG.golden({ az: 150, el: 24, fog: ['#f2c8a0', 30, 220] })), apply: skyOf({ top: '#3d6ab8', mid: '#e8b898', hor: '#ffe0b0' }) },
    din: { group: G.din, env: RIG.interior({ night: true, practical: '#ffb060' }), apply: indoor },
    space: { group: G.space, env: IK.spaceEnv({ sunDir: SUN_DIR, bloom: 0.55 }), apply: indoor },
    station: { group: G.station, env: noSky(RIG.day({ az: 150, el: 36, fog: ['#d8e0e8', 30, 160] })), apply: skyOf(SKY_DAY) },
    park: { group: G.park, env: noSky(RIG.day({ az: 60, el: 40, fog: ['#d8e8f0', 30, 200] })), apply: skyOf(SKY_DAY) },
    bath: { group: G.bath, env: RIG.interior({ window: bathR.window }), apply: indoor },
    cem: { group: G.cem, env: noSky(RIG.overcast({ fog: ['#6e7884', 10, 70], exposure: 1.0, sat: 0.8 })), apply: skyOf({ top: '#3a424e', mid: '#5a626e', hor: '#7a828c' }) },
    cemHigh: { group: G.cem, env: noSky(RIG.overcast({ fog: ['#6e7884', 18, 110], exposure: 1.0, sat: 0.8 })), apply: skyOf({ top: '#3a424e', mid: '#5a626e', hor: '#7a828c' }) },
    gala: { group: G.gala, env: GALA, apply: indoor },
    office: { group: G.office, env: RIG.interior({ window: oroom.window, fog: ['#dfe4dc', 9, 45] }), apply: indoor },
  };

  // ================================================================ cards (the chapter card in the script plus the numbers, cued on their words)
  const CARDS = {
    c2: IK.card.chapter('50 AÑOS DESPUÉS', 'CAPÍTULO 2', { size: 'm', dur: 1.85 }),
    n73: IK.card.count(73, 'AÑOS', { pill: 'ESPERANZA DE VIDA', pillCls: 'blue', cdelay: 0.0, cdur: 1.0 }),
    n123: IK.card.count(123, 'AÑOS', { from: 100, cdur: 0.25, gold: true, pill: 'RÉCORD', pillCls: 'red' }),
    n122: IK.card.count(122, 'AÑOS', { from: 115, cdur: 0.3, size: 'm', x: 0.8 }),
    d164: IK.card.tag('+ 164 DÍAS', { top: 560, x: 0.72 }),
    n100: IK.card.count(100, 'AÑOS', { pill: 'UN SIGLO', pillCls: 'dark', cdelay: 0.13, cdur: 1.0, hold: true }),
  };
  const t73 = wT('73'), tEsp = wT('esperanza');
  CARDS.n73 = IK.card.count(73, 'AÑOS', { pill: 'ESPERANZA DE VIDA', pillCls: 'blue', cdelay: Math.max(0, t73 - tEsp - 1.0), cdur: 1.0 });
  IK.cue(tl, 'n73', tEsp); IK.cue(tl, 'n123', wT('Con', 0, 40)); IK.cue(tl, 'n122', wT('122')); IK.cue(tl, 'd164', wT('164')); IK.cue(tl, 'n100', wT('y', 0, 71));
  CARDS.n100 = IK.card.count(100, 'AÑOS', { pill: 'UN SIGLO', pillCls: 'dark', cdelay: Math.max(0, wT('siglo') - wT('y', 0, 71) - 1.0), cdur: 1.0, hold: true });
  tl.cues.sort((a, b) => a.t - b.t);

  return {
    sets, shots, cards: CARDS, css: IK.CSS, dbg: { O, you, fam, sci, hijo, hija, nieto, nieta, bisnieto, funci, host, neigh, fut, fut2, pup, train, CAF, STG, CANDLES },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      fx.reset();
      for (const p of props) { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      for (const o of faded) IK.fade(o, 1); faded.clear();
      for (const c of everyone) { c.root.rotation.order = 'XYZ'; c.root.rotation.x = 0; c.root.rotation.z = 0; IK.resetLook(c); IK.setAge(c, 0); if (c.caneP) c.caneP.visible = false; }
      for (const w of wear) w.visible = false;
      tagT.draw('t0', tagDraw('TÚ', 0));
      setFuture(0); city.setLit(0); city.lights('g', 'r'); for (const tw of towers) tw.userData.m.emissiveIntensity = 0;
      cars.forEach((cc) => { if (Math.abs(cc.position.x - 9.5) < 0.1 && cc.position.z < 0) cc.visible = false; });
      bParty.visible = true; bMove.visible = false; cal.visible = false; labParty.visible = true; labNight.visible = false;
      bClock.userData.at(t, {}); din.at(t); din.clock.userData.at(t, {});
      setDoors(0); train.position.x = TX0; boardT.draw('k0', boardDraw(0, false));
      hglass.rotation.z = 0; hglass.position.y = 0; hglass.userData.set(0.2); earth.userData.at(t); moon.userData.at(t);
      season(0.3); pTree.visible = true;
      scoreT.draw('a', scoreDraw(122, 'AÑOS Y 164 DÍAS', false)); turnT.draw('122', turnDraw(122, false));
      galaConf.visible = true; tlClouds.at(t, 0.004); futureAt(t);
      tripod.userData.led.material.emissiveIntensity = 2.4; tripod.userData.flash.material.emissiveIntensity = 0.4;
      pup.root.visible = false;
    },
  };
}
