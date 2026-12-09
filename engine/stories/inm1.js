// «¿Qué pasaría si fueras inmortal?» — capítulo 1: Día 1 (hoy). Ciudad española, el autobús, el hospital, las células, la
// medusa inmortal, el tiburón de Groenlandia, el pino de 5.000 años, las noticias, la fiesta, los planes y la azotea.
// Every chapter shares engine/stories/inm_kit.js (the protagonist, the family, the city, the cards).
import * as THREE from 'three';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline } from '../toon.js';
import { rocks, crater, mountains } from '../war.js';
import { stringLights, bunting } from '../fruita.js';
import * as IK from './inm_kit.js';

const { V, PI, hash, sstep, pulse, clamp01, lerp, smooth, box, cylM, ball, rbox, glowMat, tex, letter, stroked, FONT, SERIF, CJK, part, merged } = IK;
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 12), G_BALL = new THREE.SphereGeometry(1, 14, 10);
const prop = (scene, o) => { o.visible = false; o.userData.s0 = o.userData.s0 || o.scale.x; scene.add(o); return o; };

// ---------------------------------------------------------------- small props
function phone() { const g = new THREE.Group(); g.add(rbox(0.09, 0.17, 0.012, 0.012, '#1a1a1e', 0, 0, 0, 0.003));
  const d = IK.dyn(128, 240); d.draw('lunes', (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a4a8a'); gr.addColorStop(1, '#8a3a7a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    letter(c, '08:14', W / 2, 60, 40, '#ffffff', FONT, 700); letter(c, 'LUNES', W / 2, 104, 30, '#ffd43b'); c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 3; i++) { c.fillRect(12, 140 + i * 30, W - 24, 22); } });
  const s = mesh(new THREE.PlaneGeometry(0.08, 0.155), new THREE.MeshBasicMaterial({ map: d.tex, toneMapped: false }), { cast: false }); s.position.z = 0.007; g.add(s); return g; }
function flowerPot() { const g = new THREE.Group(); g.add(cylM(0.17, 0.12, 0.26, '#c0643a', 0, 0.13, 0, 0.008)); g.add(cylM(0.18, 0.18, 0.04, '#a8502e', 0, 0.26, 0, 0.006));
  for (let i = 0; i < 6; i++) g.add(ball(0.07, i % 2 ? '#3a8a3a' : '#e8304a', (hash(i, 1) - 0.5) * 0.24, 0.32 + 0.08 * hash(i, 2), (hash(i, 3) - 0.5) * 0.24, 0.004, 10)); return g; }
function shard(i) { const g = new THREE.Group(); const m = mesh(new THREE.TetrahedronGeometry(0.06 + 0.04 * hash(i, 4)), toonMat(i % 3 ? '#c0643a' : '#5a3a24')); g.add(outline(m, 0.004)); return g; }
function clipboard() { const g = new THREE.Group(); g.add(box(0.26, 0.34, 0.015, '#8a5a30', 0, 0, 0, 0.003)); const p = mesh(new THREE.PlaneGeometry(0.22, 0.27), toonMat('#ffffff', { map: tex(128, 160, (c) => { c.fillStyle = '#f8f6f0'; c.fillRect(0, 0, 128, 160); c.fillStyle = '#5a6a8a'; for (let i = 0; i < 9; i++) c.fillRect(12, 18 + i * 15, 60 + 40 * hash(i, 2), 5); c.strokeStyle = '#c83a2a'; c.lineWidth = 4; c.beginPath(); c.arc(98, 130, 16, 0, 7); c.stroke(); }) }), { cast: false }); p.position.set(0, -0.02, 0.009); g.add(p); g.add(box(0.1, 0.04, 0.03, '#c8c8cc', 0, 0.16, 0.01, 0.002)); return g; }
function syringe() { const g = new THREE.Group(); const b = cylM(0.018, 0.018, 0.16, '#e8f0f4', 0, 0, 0, 0.003, 10); g.add(b); g.add(cylM(0.012, 0.012, 0.1, '#c83a2a', 0, -0.02, 0, 0, 8)); g.add(cylM(0.003, 0.003, 0.08, '#c8c8cc', 0, 0.12, 0, 0, 6)); g.add(box(0.05, 0.01, 0.05, '#3a8ac8', 0, -0.09, 0, 0.002)); g.rotation.x = PI / 2; const w = new THREE.Group(); w.add(g); return w; }
function notebook() { return box(0.2, 0.26, 0.03, '#3a6ac8', 0, 0, 0, 0.003); }
function magnifier() { const g = new THREE.Group(); const r = mesh(new THREE.TorusGeometry(0.09, 0.014, 8, 24), toonMat('#2a2a2a')); r.position.y = 0.16; g.add(outline(r, 0.003)); const gl = mesh(new THREE.CircleGeometry(0.085, 20), new THREE.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.35 })); gl.position.y = 0.16; g.add(gl); g.add(cylM(0.014, 0.018, 0.14, '#5a3a24', 0, 0.03, 0, 0.003, 8)); return g; }
function briefcase() { const g = new THREE.Group(); const base = box(0.62, 0.1, 0.42, '#2a2a2e', 0, 0.05, 0, 0.006); g.add(base);
  const money = new THREE.Group(); g.add(money); const nT = tex(128, 64, (c) => { c.fillStyle = '#8ab87a'; c.fillRect(0, 0, 128, 64); c.strokeStyle = '#3a6a3a'; c.lineWidth = 4; c.strokeRect(4, 4, 120, 56); c.fillStyle = '#3a6a3a'; c.beginPath(); c.arc(40, 32, 16, 0, 7); c.fill(); letter(c, '500', 92, 34, 26, '#2a4a2a'); });
  for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) { const st = mesh(new THREE.BoxGeometry(0.13, 0.06, 0.18), [toonMat('#7aa86a'), toonMat('#7aa86a'), toonMat('#ffffff', { map: nT }), toonMat('#7aa86a'), toonMat('#7aa86a'), toonMat('#7aa86a')]); st.position.set(-0.22 + i * 0.145, 0.11, -0.1 + k * 0.2); money.add(outline(st, 0.003)); }
  const lid = new THREE.Group(); lid.position.set(0, 0.1, -0.21); g.add(lid); lid.add(box(0.62, 0.1, 0.42, '#2a2a2e', 0, 0.05, 0.21, 0.006)); lid.add(box(0.2, 0.04, 0.03, '#c8a050', 0, 0.04, 0.43, 0.003));
  g.userData = { lid, money }; return g; }
function vial() { const g = new THREE.Group(); const gl = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 12), new THREE.MeshBasicMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.45 })); g.add(gl); g.add(cylM(0.022, 0.022, 0.02, '#c83a2a', 0, 0.05, 0, 0.002, 10));
  const d = ball(0.013, '#e8102a', 0, -0.032, 0, 0.002, 10); g.add(d); return g; }
function burger(s = 1) { const g = new THREE.Group(); const L = [['#e8a850', 0.16, 0.08, 0.1], ['#4a8a3a', 0.18, 0.02, 0.15], ['#6a3a1e', 0.17, 0.07, 0.2], ['#ffc83a', 0.18, 0.02, 0.24], ['#c83a2a', 0.16, 0.025, 0.27], ['#e8a850', 0.165, 0.1, 0.33]];
  L.forEach(([c, r, h, y], i) => { const m = i === 5 ? mesh(new THREE.SphereGeometry(r, 18, 10, 0, PI * 2, 0, PI / 2), toonMat(c)) : mesh(new THREE.CylinderGeometry(r, r, h, 18), toonMat(c)); m.position.y = i === 5 ? y - 0.05 : y; if (i === 5) m.scale.y = 0.75; g.add(outline(m, 0.006)); });
  for (let i = 0; i < 7; i++) g.add(ball(0.01, '#f8f0d8', Math.cos(i) * 0.09, 0.39, Math.sin(i * 1.7) * 0.08, 0, 6)); g.scale.setScalar(s); return g; }
function cake(col = '#f4b8c8', s = 1) { const g = new THREE.Group(); g.add(cylM(0.22, 0.22, 0.16, col, 0, 0.08, 0, 0.006, 24)); g.add(cylM(0.16, 0.16, 0.14, '#fff4e8', 0, 0.23, 0, 0.006, 24));
  for (let i = 0; i < 8; i++) g.add(ball(0.028, '#c8102a', Math.cos(i * 0.785) * 0.12, 0.31, Math.sin(i * 0.785) * 0.12, 0.002, 8)); g.add(cylM(0.23, 0.23, 0.02, '#ffffff', 0, 0.165, 0, 0, 24)); g.scale.setScalar(s); return g; }

// ---------------------------------------------------------------- cells (micro world): a membrane, a nucleus, a face; divide(k)
const FACE_T = {}; const faceTex = (kind) => FACE_T[kind] || (FACE_T[kind] = tex(128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = '#1a1a1a';
  if (kind === 'dead' || kind === 'dizzy') { for (const x of [42, 86]) { c.beginPath(); c.moveTo(x - 10, 46); c.lineTo(x + 10, 64); c.moveTo(x + 10, 46); c.lineTo(x - 10, 64); c.stroke(); } c.beginPath(); c.moveTo(48, 92); c.quadraticCurveTo(64, 84, 80, 92); c.stroke(); return; }
  for (const x of [44, 84]) { if (kind === 'tired') { c.beginPath(); c.moveTo(x - 11, 58); c.lineTo(x + 11, 58); c.stroke(); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(x, 62, 6, 0, PI); c.fill(); }
    else { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, 56, 12, 15, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(x + 2, 59, 6, 0, 7); c.fill(); } }
  c.beginPath(); if (kind === 'happy') { c.arc(64, 82, 16, 0.15, PI - 0.15); } else if (kind === 'tired') { c.moveTo(50, 94); c.quadraticCurveTo(64, 86, 78, 94); } else { c.moveTo(52, 90); c.lineTo(76, 90); } c.stroke(); }));
function cell(o = {}) {
  const g = new THREE.Group(), col = o.col || '#6ac8e8', halves = [];
  for (let i = 0; i < 2; i++) { const h = new THREE.Group(); g.add(h);
    const mem = mesh(new THREE.SphereGeometry(0.5, 28, 20), toonMat(col, { transparent: true, opacity: 0.9 })); h.add(outline(mem, 0.012));
    const nuc = mesh(new THREE.SphereGeometry(0.2, 18, 12), toonMat(o.nuc || IK.shade(col, -0.25))); nuc.position.set(0.08, 0.02, -0.12); h.add(nuc);
    for (let k = 0; k < 5; k++) h.add(ball(0.035, IK.shade(col, 0.2), (hash(k, i + 3) - 0.5) * 0.6, (hash(k, i + 5) - 0.5) * 0.6, 0.18 + 0.1 * hash(k, 7), 0, 8));
    const face = mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: faceTex('happy'), transparent: true, depthWrite: false }), { cast: false }); face.position.set(0, 0.02, 0.505); face.renderOrder = 2; h.add(face);
    if (o.hair) { for (let k = 0; k < 4; k++) { const tf = outline(mesh(new THREE.ConeGeometry(0.06, 0.2, 5), toonMat(IK.HAIR)), 0.006); tf.position.set(-0.12 + k * 0.08, 0.5, 0.05); tf.rotation.z = 0.3 - k * 0.2; h.add(tf); } }
    halves.push({ g: h, mem, nuc, face }); }
  g.userData = { halves, col,
    set(k, face = 'happy', axis = 0) { const sep = smooth(clamp01(k)) * 0.62, sq = Math.sin(PI * clamp01(k)); for (let i = 0; i < 2; i++) { const H = halves[i], s = i ? 1 : -1;
      H.g.position.set(Math.cos(axis) * s * sep, Math.sin(axis) * s * sep, 0); H.g.scale.set(1 - 0.18 * smooth(k) + 0.12 * sq, 1 - 0.18 * smooth(k) - 0.1 * sq, 1 - 0.18 * smooth(k));
      H.g.visible = i === 0 || k > 0.02; H.face.material.map = faceTex(face); } } };
  g.userData.set(0); return g;
}

export async function build(ctx) {
  const { scene, tl } = ctx;
  const O = { city: V(0, 0, 0), hosp: V(700, 0, 0), micro: V(1400, 0, 0), sea: V(2100, 0, 0), arctic: V(2800, 0, 0), pine: V(3500, 0, 0), studio: V(4200, 0, 0),
    party: V(4900, 0, 0), sky: V(5600, 400, 0), field: V(6300, 0, 0), bed: V(7000, 0, 0), roof: V(7700, 0, 0), din: V(8400, 0, 0) };
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const G = {}; for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, holdIn, holdBoth, place, front, headW, handOf, handsToFace, crossArms, clap, chin, scratchHead } = P;
  const fx = IK.fxPool(scene, 360, 4), spr = fx.spr, light = fx.light;
  const props = []; const pp = (o) => { props.push(prop(scene, o)); return o; };
  const wT = (text, n = 0, after = 0) => IK.wordT(tl, text, n, after);

  // ---------------------------------------------------------------- cast
  const you = IK.makeYou(ctx, 'hoy');
  const youOld = IK.makeYou(ctx, 'hoy'); IK.setAge(youOld, 1);
  const fam = IK.makeFamily(ctx);
  const doc1 = IK.makePerson(ctx, 'medico'), doc2 = IK.makePerson(ctx, 'medica'), doc3 = IK.makePerson(ctx, 'cirujano'), doc4 = IK.makePerson(ctx, 'cientifica');
  const sci = ['cientifico', 'cientifica', 'cientifico', 'cientifica', 'cientifico', 'cientifica', 'cientifico'].map((r, i) => IK.makePerson(ctx, r, { seed: 60 + i * 3,
    palette: { ...IK.PAL[r], ...(i % 3 === 1 ? { mop: '#2a1a12', bob: r === 'cientifica' ? '#2a1a12' : undefined, mustache: undefined } : i % 3 === 2 ? { mop: '#8a4a22', bob: r === 'cientifica' ? '#e8c060' : undefined, glasses: '#1a3a8a' } : {}) } }));
  const anchor = IK.makePerson(ctx, 'presentador'), boss = IK.makePerson(ctx, 'funcionario', { palette: { ...IK.PAL.funcionario, top: '#1e1e24', top2: '#141418', tie: '#d8b040', glasses: '#111111' } });
  const driver = IK.makePerson(ctx, 'conductor'), vecina = IK.makePerson(ctx, 'vecina'), vecino = IK.makePerson(ctx, 'vecino'), nino = IK.makePerson(ctx, 'nino');
  const friends = [fam.luis, IK.makePerson(ctx, 'vecina', { seed: 91, palette: { ...IK.PAL.vecina, top: '#8a4ae8', top2: '#6a2ac8', bob: '#e8b040' } }), IK.makePerson(ctx, 'vecino', { seed: 93, palette: { ...IK.PAL.vecino, top: '#2ab0a0', top2: '#1a8a7a', shortBeard: undefined } }), IK.makePerson(ctx, 'nina', { seed: 95, scale: 0.97, palette: { ...IK.PAL.vecina, top: '#ffb03a', top2: '#e8901e', bob: '#3a2414' } })];
  const everyone = [you, youOld, ...Object.values(fam), doc1, doc2, doc3, doc4, ...sci, anchor, boss, driver, vecina, vecino, nino, ...friends.slice(1)];

  // ---------------------------------------------------------------- skies
  const sky = K.sky(scene, {});
  const tlClouds = IK.clouds(scene, { n: 14, r: 160, y: 70, size: 10 });
  const sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: IK.spriteTex('glow'), color: '#ffd08a', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); sunDisc.visible = false; scene.add(sunDisc);
  const sunCore = mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: '#ffe0a0', fog: false, toneMapped: false }), { cast: false }); sunCore.visible = false; scene.add(sunCore);
  const skyOf = (c, o = {}) => () => { sky.visible = true; sky.setColors(c.top, c.mid, c.hor); tlClouds.visible = !!o.clouds; };
  const indoor = () => { sky.visible = false; tlClouds.visible = false; };

  // ================================================================ CITY (chapter 1 street: bus 27, the crossing, the shop window, your portal)
  const city = IK.city(G.city, { seed: 4, lit: true }); const C = city.C;
  const bus = IK.bus(); G.city.add(bus);
  const phoneP = pp(phone()), potP = pp(flowerPot()), shards = Array.from({ length: 8 }, (_, i) => pp(shard(i)));
  // the balcony of the falling pot: the first back-row block with a first-floor balcony between x -24 and -11
  let BAL = null;
  for (const b of city.rows) { if (b.rotation.y !== 0 || b.position.z > 0) continue; const L = b.userData.o._L; for (const w of L.wins) { const x = b.position.x + w.x; if (w.f === 1 && w.bal && x > -24 && x < -11 && !BAL) BAL = { x, y: 0.15 + w.y - 0.05, z: -C.facade + 0.5 }; } }
  BAL = BAL || { x: -16, y: 4.2, z: -8.0 };
  // your portal: a 3D door on the front row (z = +8.5, facing -z) between x -32 and -20
  let PORT = null;
  for (const b of city.rows) { if (b.position.z < 0 || Math.abs(b.position.x) > 60) continue; const L = b.userData.o._L, x = b.position.x - L.portal.x; if (x > -32 && x < -20 && !PORT) PORT = { x, z: C.facade }; }
  PORT = PORT || { x: -26, z: C.facade };
  const portal = new THREE.Group(); portal.position.set(PORT.x, 0.15, PORT.z - 0.02); portal.rotation.y = PI; G.city.add(portal);
  { portal.add(box(1.7, 2.9, 0.3, '#efe6d2', 0, 1.45, -0.12, 0.008)); const hole = mesh(new THREE.PlaneGeometry(1.3, 2.55), toonMat('#2a2018'), { cast: false }); hole.position.set(0, 1.28, 0.035); portal.add(hole);
    const leaf = new THREE.Group(); leaf.position.set(-0.65, 0, 0.05); portal.add(leaf); leaf.add(box(1.28, 2.52, 0.06, '#5a3a24', 0.64, 1.27, 0, 0.006)); leaf.add(box(0.5, 0.9, 0.02, '#6a4a2e', 0.64, 1.75, 0.04, 0.003)); leaf.add(ball(0.04, '#d8b050', 1.15, 1.1, 0.06, 0.002, 8)); portal.userData.leaf = leaf;
    const num = mesh(new THREE.PlaneGeometry(0.3, 0.2), toonMat('#ffffff', { map: tex(96, 64, (c) => { c.fillStyle = '#1e4a8a'; c.fillRect(0, 0, 96, 64); letter(c, '14', 48, 34, 40, '#ffffff'); }) }), { cast: false }); num.position.set(0, 2.72, 0.04); portal.add(num); }
  const syrP = [0, 1, 2].map(() => pp(syringe())), noteP = [0, 1].map(() => pp(notebook())), magP = pp(magnifier()), caseP = pp(briefcase()), vialP = pp(vial());

  // ================================================================ HOSPITAL (exam bed, blood tubes, the X-ray lightbox, the scanner, the microscope)
  const hroom = K.room({ w: 13, d: 8, h: 3.2, wall: '#e4eeec', floor: 'tiles', floorColor: '#c8d4d8', window: { wall: 'back', x: -4.8, y: 1.7, w: 1.8, h: 1.4, view: 'day', light: 1.4 }, door: { wall: 'right', x: 1 }, wainscot: { kind: 'plaster', color: '#9ac8c4' }, seed: 41 });
  G.hosp.add(hroom.group);
  const HB = [-3.6, -0.6]; // exam bed centre (x, z), along x
  { const hp = []; hp.push(part(G_BOX, [HB[0], 0.72, HB[1]], [0, 0, 0], [2.0, 0.16, 0.85], '#f4f4f0'), part(G_BOX, [HB[0], 0.6, HB[1]], [0, 0, 0], [1.95, 0.08, 0.8], '#8a9aa8'));
    for (const [dx, dz] of [[-0.9, -0.35], [0.9, -0.35], [-0.9, 0.35], [0.9, 0.35]]) hp.push(part(G_CYL, [HB[0] + dx, 0.3, HB[1] + dz], [0, 0, 0], [0.03, 0.6, 0.03], '#b8c0c8'));
    hp.push(part(G_BOX, [HB[0] - 0.75, 0.86, HB[1]], [0, 0, 0.3], [0.5, 0.12, 0.8], '#f4f4f0'));
    // the tube cart next to the bed
    hp.push(part(G_BOX, [HB[0] + 1.55, 0.85, HB[1] - 0.6], [0, 0, 0], [0.6, 0.04, 0.45], '#d8dee4'), part(G_BOX, [HB[0] + 1.55, 0.45, HB[1] - 0.6], [0, 0, 0], [0.6, 0.04, 0.45], '#d8dee4'));
    for (const [dx, dz] of [[-0.27, -0.2], [0.27, -0.2], [-0.27, 0.2], [0.27, 0.2]]) hp.push(part(G_CYL, [HB[0] + 1.55 + dx, 0.44, HB[1] - 0.6 + dz], [0, 0, 0], [0.015, 0.86, 0.015], '#9aa4ac'));
    hp.push(part(G_BOX, [HB[0] + 1.55, 0.9, HB[1] - 0.6], [0, 0, 0], [0.42, 0.06, 0.12], '#3a7ac8'));
    // the lab bench with the microscope (back wall, x -0.6)
    hp.push(part(G_BOX, [-0.6, 0.9, -3.45], [0, 0, 0], [2.2, 0.06, 0.8], '#f0f0ec'), part(G_BOX, [-0.6, 0.45, -3.45], [0, 0, 0], [2.1, 0.86, 0.7], '#c8d8dc'));
    // cabinets, a sink, a monitor on a stand
    hp.push(part(G_BOX, [5.6, 1.0, -3.6], [0, 0, 0], [1.4, 2.0, 0.6], '#d8e4e8'), part(G_BOX, [-6.0, 0.5, 2.6], [0, 0, 0], [0.8, 1.0, 1.4], '#d8e4e8'));
    G.hosp.add(merged(hp, 0.006)); }
  const tubes = []; for (let i = 0; i < 6; i++) { const tb = new THREE.Group(); tb.position.set(HB[0] + 1.37 + i * 0.07, 1.0, HB[1] - 0.6); G.hosp.add(tb);
    tb.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 10), new THREE.MeshBasicMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.5 }), { cast: false }));
    const fill = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 10), toonMat('#c8102a'), { cast: false }); fill.position.y = -0.01; tb.add(fill); tb.add(cylM(0.02, 0.02, 0.025, ['#c83a2a', '#3a8ac8', '#e8b830'][i % 3], 0, 0.085, 0, 0.002, 10)); tubes.push(fill); }
  // the lightbox and the X-ray of your skeleton (a perfect one, with a golden glow)
  const XR = [0.9, 1.75, -3.92];
  const xrT = tex(256, 384, (c, Wd, Hd) => { c.fillStyle = '#0a1420'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = 'rgba(230,245,255,0.95)'; c.fillStyle = 'rgba(230,245,255,0.95)'; c.lineCap = 'round';
    c.beginPath(); c.ellipse(128, 70, 48, 54, 0, 0, 7); c.fill(); c.fillStyle = '#0a1420'; for (const x of [108, 148]) { c.beginPath(); c.ellipse(x, 66, 12, 14, 0, 0, 7); c.fill(); } c.beginPath(); c.moveTo(118, 96); c.lineTo(138, 96); c.lineTo(128, 82); c.fill();
    c.fillStyle = 'rgba(230,245,255,0.95)'; c.lineWidth = 10; c.beginPath(); c.moveTo(128, 124); c.lineTo(128, 290); c.stroke(); c.lineWidth = 7;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(128, 160 + i * 20, 56 - i * 3, 12, 0, PI * 0.1, PI * 0.9); c.stroke(); }
    c.lineWidth = 9; c.beginPath(); c.moveTo(70, 140); c.lineTo(186, 140); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(128 + s * 58, 140); c.lineTo(128 + s * 80, 230); c.lineTo(128 + s * 90, 300); c.stroke(); c.beginPath(); c.moveTo(128 + s * 26, 300); c.lineTo(128 + s * 34, 380); c.stroke(); }
    c.beginPath(); c.ellipse(128, 296, 44, 18, 0, 0, 7); c.stroke(); });
  const lightbox = new THREE.Group(); lightbox.position.set(...XR); G.hosp.add(lightbox); lightbox.add(box(1.0, 1.25, 0.08, '#d8dee4', 0, 0, 0, 0.006));
  const xrGlow = K.emissive('#ffffff', 1.2, { map: xrT }); const xr = mesh(new THREE.PlaneGeometry(0.82, 1.1), xrGlow, { cast: false }); xr.position.z = 0.045; lightbox.add(xr);
  // the CT scanner: a thick ring with lights and a sliding table
  const CT = [4.2, -0.6];
  const scanner = new THREE.Group(); scanner.position.set(CT[0], 0, CT[1]); G.hosp.add(scanner);
  { const ring = outline(mesh(new THREE.TorusGeometry(0.95, 0.38, 20, 48), toonMat('#f0f2f4')), 0.012); ring.position.y = 1.2; ring.rotation.y = PI / 2; ring.scale.z = 1.4; scanner.add(ring);
    scanner.add(box(0.7, 0.9, 2.2, '#e4e8ec', 0, 0.45, 0, 0.008));
    const inner = mesh(new THREE.TorusGeometry(0.62, 0.04, 8, 48), K.emissive('#5ac8ff', 1.8)); inner.position.y = 1.2; inner.rotation.y = PI / 2; inner.position.x = 0.36; scanner.add(inner);
    const badge = mesh(new THREE.PlaneGeometry(0.5, 0.18), K.emissive('#ffffff', 0.8, { map: tex(128, 48, (c) => { c.fillStyle = '#123a5a'; c.fillRect(0, 0, 128, 48); letter(c, 'TAC', 64, 26, 30, '#5ad8ff'); }) }), { cast: false }); badge.position.set(0.68, 2.05, 0); badge.rotation.y = PI / 2; scanner.add(badge);
    const table = new THREE.Group(); scanner.add(table); table.add(box(2.4, 0.1, 0.6, '#f4f4f0', -1.4, 0.92, 0, 0.006)); table.add(box(0.5, 0.82, 0.4, '#c8d0d8', -2.2, 0.41, 0, 0.006)); scanner.userData.table = table; scanner.userData.inner = inner; }
  // the microscope on the lab bench
  const MIC = [-0.9, 0.93, -3.45];
  const micro = new THREE.Group(); micro.position.set(...MIC); G.hosp.add(micro);
  { micro.add(box(0.36, 0.05, 0.28, '#2a2a30', 0, 0.025, 0, 0.004)); const arm = box(0.08, 0.5, 0.08, '#e8e8ec', 0, 0.28, -0.1, 0.004); arm.rotation.x = -0.2; micro.add(arm);
    micro.add(box(0.22, 0.03, 0.18, '#2a2a30', 0, 0.2, 0.02, 0.003)); const tube = cylM(0.04, 0.05, 0.3, '#e8e8ec', 0, 0.48, 0.02, 0.004, 14); tube.rotation.x = 0.35; micro.add(tube);
    micro.add(cylM(0.03, 0.03, 0.08, '#2a2a30', 0, 0.62, 0.07, 0.003, 12)); micro.add(cylM(0.015, 0.012, 0.08, '#c8c8cc', 0, 0.3, 0.06, 0.002, 8)); micro.add(box(0.07, 0.005, 0.025, '#d8f0ff', 0, 0.22, 0.04, 0)); }
  const clipP = pp(clipboard()), papers = Array.from({ length: 5 }, (_, i) => pp(box(0.2, 0.27, 0.004, '#f8f6f0', 0, 0, 0, 0.002))), penP = pp(cylM(0.008, 0.008, 0.14, '#3a6ac8', 0, 0, 0, 0.002, 6));
  const hsyr = pp(syringe());

  // ================================================================ MICRO (inside you: cells dividing)
  const microBg = mesh(new THREE.SphereGeometry(90, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tex(512, 512, (c, Wd) => { const g = c.createRadialGradient(256, 256, 30, 256, 256, 360); g.addColorStop(0, '#2a6a7a'); g.addColorStop(0.6, '#123a4a'); g.addColorStop(1, '#081a24'); c.fillStyle = g; c.fillRect(0, 0, Wd, Wd);
    for (let i = 0; i < 40; i++) { const x = hash(i, 201) * Wd, y = hash(i, 202) * Wd, r = 10 + 40 * hash(i, 203); const rg = c.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(255,120,160,0.18)'); rg.addColorStop(1, 'rgba(255,120,160,0)'); c.fillStyle = rg; c.fillRect(x - r, y - r, 2 * r, 2 * r); } }) }));
  G.micro.add(microBg);
  const motes = IK.cosmicDust(G.micro, { center: [0, 0, 0], size: [16, 16, 16], n: 260, cols: ['#a8f0ff', '#ffb8d8'], s: 0.06, speed: 0.01, op: 0.6 });
  const bgCells = []; for (let i = 0; i < 26; i++) { const cc = cell({ col: ['#e86a8a', '#e8808a', '#d85a7a'][i % 3] }); const a = hash(i, 211) * PI * 2, d = 4 + 9 * hash(i, 212); cc.position.set(Math.cos(a) * d, (hash(i, 213) - 0.5) * 9, -2 - Math.abs(Math.sin(a)) * d * 0.8 - 2 * hash(i, 214)); cc.scale.setScalar(0.8 + 0.8 * hash(i, 215)); G.micro.add(cc); bgCells.push(cc); }
  const yourCells = []; for (let i = 0; i < 9; i++) { const cc = cell({ col: '#ff7a5a', nuc: '#c83a2a', hair: true }); G.micro.add(cc); yourCells.push(cc); }
  const normCell = cell({ col: '#7ac8e8', nuc: '#3a7aa8' }); G.micro.add(normCell);
  const normKids = Array.from({ length: 4 }, () => { const cc = cell({ col: '#7ac8e8', nuc: '#3a7aa8' }); G.micro.add(cc); return cc; });

  // ================================================================ SEA (the immortal jellyfish: the macro reef, the ruler, the polyp)
  const seaBg = mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tex(64, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#8ad8f0'); g.addColorStop(0.35, '#2a8ab8'); g.addColorStop(0.6, '#0e4a78'); g.addColorStop(1, '#06223e'); c.fillStyle = g; c.fillRect(0, 0, 64, 512); }) }));
  G.sea.add(seaBg);
  { const sand = tex(512, 512, (c, Wd) => { c.fillStyle = '#d8c08a'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 6000; i++) { c.fillStyle = ['#c8ac78', '#e8d4a0', '#b89a68', '#f0e0b8'][i % 4]; c.fillRect(hash(i, 221) * Wd, hash(i, 222) * Wd, 2 + 3 * hash(i, 223), 2 + 2 * hash(i, 224)); }
      c.strokeStyle = 'rgba(160,130,90,0.4)'; c.lineWidth = 6; for (let i = 0; i < 9; i++) { c.beginPath(); for (let x = 0; x <= Wd; x += 16) c.lineTo(x, i * 60 + 20 + Math.sin(x * 0.03 + i) * 10); c.stroke(); } });
    sand.wrapS = sand.wrapT = THREE.RepeatWrapping; sand.repeat.set(20, 20);
    const fl = mesh(new THREE.PlaneGeometry(200, 200), toonMat('#ffffff', { map: sand }), { cast: false }); fl.rotation.x = -PI / 2; G.sea.add(fl);
    rocks(G.sea, [[-4, -3, 2.2], [3.5, -5, 2.8], [-1.5, -7, 1.6], [6, 1.5, 1.4], [-6.5, 2, 1.8], [1.0, -2.6, 0.9], [-9, -10, 4], [10, -12, 5]].map(([x, z, s]) => [x, z, s]), '#7a8a8a', { seed: 5 });
    const weed = []; for (let i = 0; i < 46; i++) { const x = (hash(i, 231) - 0.5) * 26, z = -2 - hash(i, 232) * 16, h = 1.4 + 3 * hash(i, 233); if (Math.abs(x) < 1.6 && z > -4) continue; for (let k = 0; k < 5; k++) weed.push(part(new THREE.ConeGeometry(0.14 - k * 0.02, h / 5 + 0.1, 6), [x + Math.sin(k + i) * 0.12 * k, h / 10 + k * h / 5, z], [0.12 * Math.sin(i + k), 0, 0.1 * Math.cos(i * 2 + k)], 1, k % 2 ? '#3a9a5a' : '#2e8a4a')); }
    const wm = merged(weed, 0.006); G.sea.add(wm); G.sea.userData.weed = wm;
    const coral = []; for (let i = 0; i < 30; i++) { const x = (hash(i, 241) - 0.5) * 22, z = -1.5 - hash(i, 242) * 12; if (Math.abs(x) < 1.4 && z > -3.5) continue; const col = ['#ff7a5a', '#ffb03a', '#e85ab0', '#c8a0ff'][i % 4];
      for (let k = 0; k < 4; k++) coral.push(part(G_CYL, [x + (hash(k, i) - 0.5) * 0.5, 0.3 + 0.3 * k * hash(k, i + 1), z + (hash(k, i + 2) - 0.5) * 0.5], [(hash(k, i + 3) - 0.5) * 0.8, 0, (hash(k, i + 4) - 0.5) * 0.8], [0.07, 0.6 + 0.4 * hash(k, i + 5), 0.07], col), part(G_BALL, [x + (hash(k, i) - 0.5) * 0.5, 0.65 + 0.5 * k * hash(k, i + 1), z + (hash(k, i + 2) - 0.5) * 0.5], [0, 0, 0], 0.1, col)); }
    G.sea.add(merged(coral, 0.006));
    for (let i = 0; i < 4; i++) K.shaft(G.sea, { x: -6 + i * 4, z: -6 - i, h: 30, r: 1.2 + i * 0.3, color: '#c8f0ff', opacity: 0.12 }); }
  // the ruler (1 cm = 0.5 m) lying on a rock shelf, the jellyfish beside it
  const RUL = [0.4, 0.9, -1.2];
  { const rt = tex(1024, 96, (c, Wd, Hd) => { c.fillStyle = '#ffd43b'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#1a1a1a'; for (let i = 0; i <= 50; i++) { const x = 32 + i * (Wd - 64) / 50; c.fillRect(x - 1.5, 0, 3, i % 10 === 0 ? 46 : i % 5 === 0 ? 34 : 22); if (i % 10 === 0) letter(c, String(i / 10), x, 70, 30, '#1a1a1a'); } letter(c, 'cm', Wd - 22, 72, 22, '#1a1a1a'); });
    const r = mesh(new THREE.BoxGeometry(2.7, 0.04, 0.32), [toonMat('#e8b82a'), toonMat('#e8b82a'), toonMat('#ffffff', { map: rt }), toonMat('#e8b82a'), toonMat('#e8b82a'), toonMat('#e8b82a')]); r.position.set(...RUL); r.rotation.set(-0.5, 0.0, 0.0); G.sea.add(outline(r, 0.008));
    G.sea.add(box(3.2, 0.9, 1.0, '#8a9a9a', RUL[0], 0.4, RUL[2] - 0.15, 0.012, 0.2)); }
  const jelly = new THREE.Group(); G.sea.add(jelly);
  const jellyM = new THREE.MeshToonMaterial({ color: '#f0e8ff', transparent: true, opacity: 0.55, gradientMap: IK.PLANET_GRAD(), emissive: new THREE.Color('#5a3a8a'), emissiveIntensity: 0.6, depthWrite: false });
  const bell = mesh(new THREE.SphereGeometry(0.12, 24, 14, 0, PI * 2, 0, PI * 0.55), jellyM, { cast: false }); bell.renderOrder = 3; jelly.add(bell);
  const gut = mesh(new THREE.SphereGeometry(0.05, 14, 10), new THREE.MeshToonMaterial({ color: '#ff5a3a', emissive: new THREE.Color('#ff3a1a'), emissiveIntensity: 0.9, gradientMap: IK.PLANET_GRAD() }), { cast: false }); gut.position.y = 0.03; gut.scale.y = 1.3; jelly.add(gut);
  const rim = mesh(new THREE.TorusGeometry(0.105, 0.008, 6, 32), glowMat('#ffd0ff')); rim.rotation.x = PI / 2; rim.position.y = 0.006; jelly.add(rim);
  const tents = []; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, tg = new THREE.Group(); tg.position.set(Math.cos(a) * 0.1, 0.0, Math.sin(a) * 0.1); jelly.add(tg);
    const seg = []; for (let k = 0; k < 5; k++) { const s = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.045, 4), glowMat('#ffe0ff'), { cast: false }); s.position.y = -0.022; const pv = new THREE.Group(); pv.add(s); (seg[k - 1] ? seg[k - 1].pv : tg).add(pv); if (k) pv.position.y = -0.045; seg.push({ pv }); }
    tents.push(seg); }
  const jfx = { glow: null }; void jfx;
  const polyp = new THREE.Group(); G.sea.add(polyp);
  { polyp.add(cylM(0.02, 0.03, 0.22, '#f0d8e8', 0, 0.11, 0, 0.004, 8)); const hd = ball(0.05, '#ffb0c8', 0, 0.25, 0, 0.004, 12); polyp.add(hd); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, t = cylM(0.006, 0.004, 0.09, '#ffe0f0', Math.cos(a) * 0.05, 0.3, Math.sin(a) * 0.05, 0.002, 5); t.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); polyp.add(t); } }
  const fish = []; const fishMk = (col) => { const g = new THREE.Group(); const b = outline(mesh(new THREE.SphereGeometry(0.5, 18, 12), toonMat(col)), 0.012); b.scale.set(1.6, 1, 0.6); g.add(b); const tail = outline(mesh(new THREE.ConeGeometry(0.4, 0.6, 4), toonMat(IK.shade(col, -0.1))), 0.01); tail.rotation.z = PI / 2; tail.position.x = -0.95; tail.scale.z = 0.3; g.add(tail);
    const e = ball(0.12, '#ffffff', 0.55, 0.12, 0.22, 0.006, 10); g.add(e); g.add(ball(0.06, '#111111', 0.6, 0.12, 0.3, 0, 8)); g.userData.tail = tail; return g; };
  for (let i = 0; i < 5; i++) { const f = fishMk(['#ffb03a', '#3ab0ff', '#ff5a8a', '#ffd43b', '#5ae8b0'][i]); G.sea.add(f); fish.push(f); }
  const nibbler = fishMk('#ffd43b'); G.sea.add(nibbler); nibbler.scale.setScalar(0.32);

  // ================================================================ ARCTIC (the Greenland shark under the ice)
  const arcBg = mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tex(64, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#9ad0e8'); g.addColorStop(0.25, '#2a5a7a'); g.addColorStop(0.55, '#0c2238'); g.addColorStop(1, '#040c18'); c.fillStyle = g; c.fillRect(0, 0, 64, 512); }) }));
  G.arctic.add(arcBg);
  { const ice = []; for (let i = 0; i < 60; i++) { const x = (hash(i, 251) - 0.5) * 80, z = (hash(i, 252) - 0.5) * 80, w = 3 + 8 * hash(i, 253); ice.push(part(G_BOX, [x, 12 - hash(i, 254) * 1.6, z], [0, hash(i, 255) * 3, 0], [w, 1.2 + 2 * hash(i, 256), w * (0.6 + 0.5 * hash(i, 257))], ['#d8eef8', '#bfe0f0', '#a8d0e8'][i % 3])); }
    G.arctic.add(merged(ice, 0.02)); for (let i = 0; i < 4; i++) K.shaft(G.arctic, { x: -10 + i * 7, z: -6 - 3 * i, h: 14, r: 1.6, color: '#bfe8ff', opacity: 0.1 });
    const ab = mesh(new THREE.PlaneGeometry(200, 200), toonMat('#0e2030'), { cast: false }); ab.rotation.x = -PI / 2; ab.position.y = -6; G.arctic.add(ab); }
  const snowA = IK.cosmicDust(G.arctic, { center: [0, 3, 0], size: [30, 16, 30], n: 420, cols: ['#d8f0ff', '#ffffff'], s: 0.05, speed: 0.008, op: 0.55 });
  const shark = new THREE.Group(); G.arctic.add(shark);
  { const skin = toonMat('#5a5a5a'), belly = toonMat('#7a7670');
    const body = outline(mesh(new THREE.SphereGeometry(1, 32, 20), skin), 0.03); body.scale.set(3.0, 0.75, 0.78); shark.add(body);
    const bl = mesh(new THREE.SphereGeometry(1, 32, 20, 0, PI * 2, PI * 0.55, PI * 0.45), belly); bl.scale.set(2.95, 0.74, 0.77); shark.add(bl);
    const snout = outline(mesh(new THREE.SphereGeometry(0.6, 20, 14), skin), 0.02); snout.position.set(2.55, -0.05, 0); snout.scale.set(1, 0.85, 1.05); shark.add(snout);
    const tailG = new THREE.Group(); tailG.position.x = -2.8; shark.add(tailG); const tb = outline(mesh(new THREE.ConeGeometry(0.45, 1.6, 12), skin), 0.02); tb.rotation.z = PI / 2; tb.position.x = -0.6; tailG.add(tb);
    const tf = outline(mesh(new THREE.ConeGeometry(0.5, 1.3, 3), skin), 0.02); tf.position.set(-1.4, 0.35, 0); tf.rotation.z = 0.5; tf.scale.z = 0.2; tailG.add(tf); const tf2 = outline(mesh(new THREE.ConeGeometry(0.35, 0.8, 3), skin), 0.02); tf2.position.set(-1.3, -0.3, 0); tf2.rotation.z = PI - 0.6; tf2.scale.z = 0.2; tailG.add(tf2);
    for (const [x, y, s] of [[0.3, 0.75, 0.5], [-1.2, 0.6, 0.35]]) { const d = outline(mesh(new THREE.ConeGeometry(0.3 * s * 2, 0.6 * s * 2, 3), skin), 0.015); d.position.set(x, y, 0); d.rotation.z = -0.3; d.scale.z = 0.2; shark.add(d); }
    for (const s of [-1, 1]) { const pf = outline(mesh(new THREE.ConeGeometry(0.3, 1.1, 3), skin), 0.015); pf.position.set(1.0, -0.45, s * 0.7); pf.rotation.set(s * 1.1, 0, 1.9); pf.scale.z = 0.2; shark.add(pf);
      const e = ball(0.09, '#1a2a2a', 2.7, 0.15, s * 0.38, 0.004, 10); shark.add(e); const cp = ball(0.05, '#e8e0a0', 2.72, 0.16, s * 0.47, 0.003, 8); if (s > 0) shark.add(cp);
      for (let k = 0; k < 5; k++) { const gl = mesh(new THREE.BoxGeometry(0.02, 0.36, 0.02), toonMat('#3a3a3a'), { cast: false }); gl.position.set(1.7 - k * 0.14, 0.0, s * 0.74); shark.add(gl); } }
    const mouth = mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 16, PI), toonMat('#2a2a2a')); mouth.position.set(2.55, -0.38, 0); mouth.rotation.set(PI / 2, 0, PI); shark.add(mouth);
    for (let i = 0; i < 50; i++) { const s = mesh(new THREE.CircleGeometry(0.05 + 0.05 * hash(i, 261), 8), toonMat('#4a4a48'), { cast: false }); const a = hash(i, 262) * PI, x = (hash(i, 263) - 0.5) * 4.6; s.position.set(x, Math.cos(a) * 0.74 * Math.sqrt(Math.max(0, 1 - (x / 3) ** 2)) + 0.002, Math.sin(a) * 0.78 * Math.sqrt(Math.max(0, 1 - (x / 3) ** 2)) * (i % 2 ? 1 : -1)); s.lookAt(s.position.clone().multiplyScalar(2)); shark.add(s); }
    shark.userData.tail = tailG; }

  // ================================================================ PINE (White Mountains, California: the ancient bristlecone at dawn)
  const pineSet = G.pine;
  { const gT = tex(512, 512, (c, Wd) => { c.fillStyle = '#d8d0c0'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 4000; i++) { c.fillStyle = ['#c8bea8', '#e8e0d0', '#b8ac98', '#a89a88'][i % 4]; c.fillRect(hash(i, 271) * Wd, hash(i, 272) * Wd, 2 + 4 * hash(i, 273), 2 + 3 * hash(i, 274)); } });
    gT.wrapS = gT.wrapT = THREE.RepeatWrapping; gT.repeat.set(30, 30);
    const geo = new THREE.PlaneGeometry(240, 240, 80, 80); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.04 * x * 0 + Math.max(0, -y) * 0.18 + Math.sin(x * 0.08) * 1.2 + Math.sin(y * 0.11 + x * 0.05) * 0.8 - (Math.abs(x) < 6 && Math.abs(y) < 6 ? (6 - Math.max(Math.abs(x), Math.abs(y))) * 0.05 : 0)); } geo.computeVertexNormals();
    const gr = mesh(geo, toonMat('#ffffff', { map: gT }), { cast: false }); gr.rotation.x = -PI / 2; pineSet.add(gr);
    mountains(pineSet, { seed: 11, n: 18, dist: 230, arc: PI * 1.3, center: PI, h: [40, 90], colors: ['#8a7a9a', '#9a8aa8', '#7a6a8a'] });
    rocks(pineSet, Array.from({ length: 24 }, (_, i) => [(hash(i, 281) - 0.5) * 50, -4 - hash(i, 282) * 40, 0.4 + 1.6 * hash(i, 283)]), '#c8c0b0', { seed: 9 });
    for (let i = 0; i < 9; i++) { const sm = new THREE.Group(); const x = (hash(i, 291) - 0.5) * 70, z = -20 - hash(i, 292) * 50; sm.position.set(x, Math.sin(x * 0.08) * 1.2, z); pineSet.add(sm);
      sm.add(cylM(0.15, 0.3, 3, '#a89a88', 0, 1.5, 0, 0.012, 7)); for (let k = 0; k < 3; k++) sm.add(ball(0.9, '#4a6a3a', (hash(k, i) - 0.5) * 1.4, 2.6 + k * 0.6, (hash(k, i + 2) - 0.5) * 1.4, 0.014, 8)); } }
  const pine = new THREE.Group(); pineSet.add(pine);
  const pineNeedles = [];
  { const wood = toonMat('#c8b8a0'), dead = toonMat('#d8d0c4'), bark = toonMat('#8a5a3a');
    const seg = (a, b, r0, r1, m) => { const d = b.clone().sub(a), L = d.length(); const c = mesh(new THREE.CylinderGeometry(r1, r0, L, 9), m); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); pine.add(outline(c, 0.02)); };
    const pts = [V(0, -0.3, 0), V(0.3, 1.2, 0.1), V(-0.2, 2.4, 0.2), V(0.4, 3.4, -0.1), V(1.4, 4.2, 0.2)]; for (let i = 0; i < pts.length - 1; i++) { seg(pts[i], pts[i + 1], 1.1 - i * 0.22, 0.88 - i * 0.2, i % 2 ? wood : bark); }
    seg(V(0, -0.3, 0), V(-1.0, -0.2, 0.6), 0.5, 0.2, bark); seg(V(0, -0.3, 0), V(1.0, -0.25, -0.5), 0.5, 0.2, bark);
    const branches = [[pts[2], V(-1.8, 3.6, 0.6), 0.32, 0.1, dead], [pts[3], V(-0.8, 5.0, -0.6), 0.28, 0.08, dead], [pts[3], V(2.2, 3.4, 0.9), 0.3, 0.12, wood], [pts[4], V(2.6, 5.0, -0.2), 0.22, 0.08, wood], [pts[4], V(0.8, 5.6, 0.5), 0.2, 0.06, dead], [V(2.2, 3.4, 0.9), V(3.3, 4.0, 1.3), 0.12, 0.05, wood]];
    for (const [a, b, r0, r1, m] of branches) seg(a, b, r0, r1, m);
    for (const [x, y, z, s] of [[2.6, 5.1, -0.2, 0.9], [3.3, 4.2, 1.3, 0.8], [2.0, 3.6, 1.0, 0.7], [1.6, 4.5, 0.4, 0.6]]) { const n = new THREE.Group(); n.position.set(x, y, z); pine.add(n); for (let k = 0; k < 4; k++) n.add(ball(0.45 * s, k % 2 ? '#3a5a2a' : '#4a6a34', (hash(k, x * 9) - 0.5) * s, (hash(k, y) - 0.2) * 0.5 * s, (hash(k, z * 7) - 0.5) * s, 0.012, 8)); pineNeedles.push(n); }
    pine.position.set(0, 0.2, 0); }

  // ================================================================ STUDIO (the news: ÚLTIMA HORA)
  const sroom = K.room({ w: 12, d: 9, h: 4.5, wall: '#1a2a4a', floor: 'tiles', floorColor: '#2a3a5a', seed: 51 }); G.studio.add(sroom.group);
  const scr = IK.dyn(1024, 576);
  const portraitT = tex(256, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#5ab0e8'); g.addColorStop(1, '#2a6aa8'); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#d8302a'; c.beginPath(); c.ellipse(128, 250, 100, 70, 0, PI, 0); c.fill(); c.fillStyle = '#f3d9c0'; c.beginPath(); c.arc(128, 120, 72, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = '#111'; c.stroke();
    c.fillStyle = '#3a2418'; c.beginPath(); c.ellipse(128, 70, 74, 34, 0, PI, 0); c.fill(); for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(70 + i * 20, 60); c.lineTo(80 + i * 20, 22 + 10 * (i % 2)); c.lineTo(90 + i * 20, 60); c.fill(); }
    c.fillStyle = '#111'; for (const x of [104, 152]) { c.beginPath(); c.arc(x, 120, 8, 0, 7); c.fill(); } c.lineWidth = 5; c.beginPath(); c.arc(128, 140, 22, 0.2, PI - 0.2); c.stroke(); });
  const scrDraw = (k) => (c, Wd, Hd) => { const g = c.createLinearGradient(0, 0, Wd, Hd); g.addColorStop(0, '#0e2a5a'); g.addColorStop(1, '#1a4a8a'); c.fillStyle = g; c.fillRect(0, 0, Wd, Hd);
    c.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < 12; i++) c.fillRect(0, i * 48, Wd, 2);
    if (k > 0) { c.drawImage(portraitT.image, 620, 70, 330, 330); c.lineWidth = 10; c.strokeStyle = '#ffffff'; c.strokeRect(620, 70, 330, 330); }
    c.fillStyle = '#e8202a'; c.fillRect(0, 420, Wd, 70); c.fillStyle = '#ffffff'; c.fillRect(0, 490, Wd, 86);
    letter(c, 'ÚLTIMA HORA', 200, 456, 46, '#ffffff'); letter(c, 'EL HUMANO INMORTAL', Wd / 2, 534, 60, '#111111');
    if (k > 0) { stroked(c, '¡SOBREVIVE', 300, 170, 62, '#ffd43b', 12); stroked(c, 'A UN AUTOBÚS!', 300, 250, 62, '#ffd43b', 12); } };
  scr.draw('a', scrDraw(1));
  const screen = mesh(new THREE.PlaneGeometry(6.4, 3.6), K.emissive('#ffffff', 1.1, { map: scr.tex }), { cast: false }); screen.position.set(0, 2.5, -4.35); G.studio.add(screen);
  G.studio.add(box(6.7, 3.9, 0.2, '#0a0a12', 0, 2.5, -4.46, 0.01));
  { const desk = new THREE.Group(); desk.position.set(0, 0, -1.6); G.studio.add(desk); desk.add(rbox(3.4, 0.95, 1.0, 0.2, '#e8eef4', 0, 0.48, 0, 0.012)); desk.add(box(3.5, 0.06, 1.1, '#2a3a5a', 0, 0.98, 0, 0.008));
    const lg = mesh(new THREE.PlaneGeometry(2.4, 0.5), K.emissive('#ffffff', 1.0, { map: tex(512, 108, (c) => { c.fillStyle = '#e8202a'; c.fillRect(0, 0, 512, 108); letter(c, 'NOTICIAS 24H', 256, 56, 58, '#ffffff'); }) }), { cast: false }); lg.position.set(0, 0.55, 0.51); desk.add(lg);
    for (const s of [-1, 1]) { const st = new THREE.Group(); st.position.set(s * 4.6, 0, 1.4); G.studio.add(st); st.add(cylM(0.04, 0.04, 3.2, '#2a2a2a', 0, 1.6, 0, 0.004, 8)); const h = box(0.5, 0.4, 0.4, '#2a2a2a', 0, 3.2, 0, 0.006); h.rotation.x = 0.5; st.add(h);
      const lens = mesh(new THREE.CircleGeometry(0.16, 16), K.emissive('#fff4e0', 2.2), { cast: false }); lens.position.set(0, 3.1, -0.22); lens.rotation.x = PI - 0.5; st.add(lens); }
    const cam = new THREE.Group(); cam.position.set(2.3, 0, 2.6); cam.rotation.y = -0.5; G.studio.add(cam); cam.add(cylM(0.05, 0.08, 1.2, '#3a3a3a', 0, 0.6, 0, 0.004, 8)); cam.add(box(0.36, 0.4, 0.8, '#2a2a30', 0, 1.4, 0, 0.008)); cam.add(cylM(0.12, 0.12, 0.2, '#1a1a1a', 0, 1.4, -0.5, 0.004, 12).rotateX(PI / 2));
    const tally = mesh(new THREE.SphereGeometry(0.04, 8, 6), K.emissive('#ff2a1a', 2.5)); tally.position.set(0, 1.65, 0.1); cam.add(tally); }

  // ================================================================ PARTY (the living room: disco ball, lights, balloons, the giant food; at dawn, the hangover)
  const proom = K.room({ w: 9, d: 7, h: 3, wall: 'wallpaper', wallColor: '#3a3a6a', floor: 'boards', floorColor: '#6a4a30', window: { wall: 'left', x: 0.5, y: 1.55, w: 1.6, h: 1.5, view: 'golden', light: 1.4, curtains: '#c83a5a' }, seed: 61 }); G.party.add(proom.group);
  K.wallDecor(proom.decor('back'), { w: 9, h: 3, frames: 2, posters: ['FIESTA', 'ROCK'], seed: 63 });
  const disco = new THREE.Group(); disco.position.set(0, 2.55, -0.5); G.party.add(disco); disco.add(cylM(0.01, 0.01, 0.4, '#2a2a2a', 0, 0.2, 0, 0, 4));
  { const db = mesh(new THREE.IcosahedronGeometry(0.28, 2), new THREE.MeshToonMaterial({ color: '#d8e0ff', emissive: new THREE.Color('#5a6aa8'), emissiveIntensity: 0.6, flatShading: true, gradientMap: IK.PLANET_GRAD() })); disco.add(outline(db, 0.005)); disco.userData.ball = db; }
  stringLights(G.party, [V(-4.4, 2.8, -3.4), V(0, 2.5, -3.3), V(4.4, 2.8, -3.4)], { n: 18 }); stringLights(G.party, [V(-4.4, 2.75, -3.3), V(-4.4, 2.5, 0), V(-4.4, 2.75, 3.2)], { n: 14 });
  bunting(G.party, [V(-4.3, 2.6, -1.5), V(4.3, 2.6, -1.5)], { n: 14 });
  const balloons = []; for (let i = 0; i < 12; i++) { const b = new THREE.Group(); const x = -4 + hash(i, 301) * 8, z = -3.2 + hash(i, 302) * 2.8; b.position.set(x, 2.3 + 0.4 * hash(i, 303), z); G.party.add(b);
    b.add(outline(mesh(new THREE.SphereGeometry(0.22, 16, 12), toonMat(['#ff4a6a', '#ffd43b', '#3ab0ff', '#5ae87a', '#c86aff'][i % 5])), 0.006)); b.children[0].scale.y = 1.2; b.add(cylM(0.003, 0.003, 0.5, '#efefef', 0, -0.5, 0, 0, 4)); balloons.push(b); }
  { const pt = []; pt.push(part(G_BOX, [1.6, 0.36, 2.6], [0, 0, 0], [2.6, 0.42, 1.0], '#8a3a4a'), part(G_BOX, [1.6, 0.8, 3.05], [0, 0, 0], [2.6, 0.55, 0.25], '#8a3a4a'), part(G_BOX, [0.3, 0.55, 2.6], [0, 0, 0], [0.25, 0.4, 1.0], '#7a2a3a'), part(G_BOX, [2.9, 0.55, 2.6], [0, 0, 0], [0.25, 0.4, 1.0], '#7a2a3a'));
    for (const [x, c] of [[1.0, '#ffd43b'], [2.1, '#3ab0ff']]) pt.push(part(G_BOX, [x, 0.66, 2.55], [0.2, 0, 0.1], [0.5, 0.18, 0.4], c));
    // the party table, cups, bottles, pizza boxes
    pt.push(part(G_BOX, [-1.6, 0.74, -1.6], [0, 0, 0], [2.2, 0.06, 1.0], '#7a4a2a')); for (const [dx, dz] of [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]]) pt.push(part(G_BOX, [-1.6 + dx, 0.36, -1.6 + dz], [0, 0, 0], [0.07, 0.72, 0.07], '#6a3e22'));
    for (let i = 0; i < 7; i++) pt.push(part(G_CYL, [-2.5 + i * 0.3, 0.84, -1.9 + 0.3 * hash(i, 311)], [0, 0, 0], [0.04, 0.14, 0.04], ['#e83a3a', '#3a8ae8', '#e8e8e8'][i % 3]));
    pt.push(part(G_BOX, [-0.9, 0.79, -1.4], [0, 0.3, 0], [0.42, 0.05, 0.42], '#e8d8b0'), part(G_BOX, [-0.2, 0.06, 1.2], [0, 0.4, 0], [0.42, 0.05, 0.42], '#e8d8b0'), part(G_BOX, [-3.2, 0.06, 2.2], [0, -0.3, 0], [0.42, 0.05, 0.42], '#e8d8b0'));
    G.party.add(merged(pt, 0.007)); }
  const confetti = IK.cosmicDust(G.party, { center: [0, 1.6, 0], size: [8, 3.2, 6], n: 260, cols: ['#ff4a6a', '#ffd43b', '#3ab0ff', '#5ae87a'], s: 0.05, speed: 0.06, op: 0.9 });
  const burgerP = pp(burger(1)), bigBurger = pp(burger(1.9)), cakeA = pp(cake('#f4b8c8', 1.3)), cakeB = pp(cake('#8a5a3a', 1.1)), fries = pp(new THREE.Group());
  { const fb = box(0.2, 0.22, 0.12, '#d8302a', 0, 0.11, 0, 0.004); fries.add(fb); for (let i = 0; i < 9; i++) fries.add(box(0.02, 0.2, 0.02, '#ffd43b', -0.07 + (i % 5) * 0.035, 0.26 + 0.03 * hash(i, 4), -0.03 + Math.floor(i / 5) * 0.05, 0.002)); }

  // ================================================================ SKY and FIELD (the jump without a parachute; the crater)
  const deck = new THREE.Group(); G.sky.add(deck);
  for (let i = 0; i < 70; i++) { const c = new THREE.Group(), n = 3 + Math.floor(hash(i, 321) * 4), s = 6 + 10 * hash(i, 322); for (let k = 0; k < n; k++) { const b = mesh(new THREE.SphereGeometry(s * (0.5 + 0.5 * hash(i * 7 + k, 323)), 14, 10), toonMat(k % 3 === 2 ? '#e8eef8' : '#ffffff'), { cast: false }); b.position.set((k - n / 2) * s * 0.7, hash(k, i) * s * 0.3, hash(k, i + 1) * s * 0.4); b.scale.y = 0.55; c.add(outline(b, 0.08)); }
    c.position.set((hash(i, 324) - 0.5) * 500, -60 - 30 * hash(i, 325), (hash(i, 326) - 0.5) * 500); deck.add(c); }
  const plane = new THREE.Group(); G.sky.add(plane);
  { const red = '#e8e4dc'; plane.add(rbox(5.2, 1.4, 1.5, 0.5, red, 0, 0, 0, 0.02)); plane.add(rbox(1.6, 1.0, 1.3, 0.4, '#2a4a8a', 2.0, 0.5, 0, 0.012));
    plane.add(box(0.6, 0.08, 11, red, 0.6, 0.55, 0, 0.02)); plane.add(box(1.1, 0.06, 3.0, red, -2.6, 0.3, 0, 0.012)); const fin = box(1.0, 1.2, 0.08, '#c83a2a', -2.6, 0.9, 0, 0.012); plane.add(fin);
    plane.add(box(0.07, 0.6, 11, '#c83a2a', 0.6, 0.52, 0, 0)); const prop = new THREE.Group(); prop.position.set(2.75, 0, 0); plane.add(prop); prop.add(box(0.06, 2.2, 0.2, '#2a2a2a', 0, 0, 0, 0.005)); prop.add(cylM(0.18, 0.1, 0.3, '#c83a2a', 0.1, 0, 0, 0.005).rotateZ(-PI / 2)); plane.userData.prop = prop;
    const door = mesh(new THREE.PlaneGeometry(0.9, 1.1), toonMat('#1a1a22'), { cast: false }); door.position.set(-0.4, 0, 0.755); plane.add(door);
    for (let i = 0; i < 3; i++) { const w = mesh(new THREE.CircleGeometry(0.16, 14), toonMat('#5a8ac8'), { cast: false }); w.position.set(1.0 - i * 0.5 - (i > 0 ? 0.9 : 0), 0.25, 0.755); plane.add(w); } }
  { const fT = tex(512, 512, (c, Wd) => { c.fillStyle = '#7ab84a'; c.fillRect(0, 0, Wd, Wd); for (let i = 0; i < 5000; i++) { c.fillStyle = ['#6aa83a', '#8ac85a', '#5a9a34', '#9ad06a'][i % 4]; c.fillRect(hash(i, 331) * Wd, hash(i, 332) * Wd, 2 + 3 * hash(i, 333), 3 + 5 * hash(i, 334)); } });
    fT.wrapS = fT.wrapT = THREE.RepeatWrapping; fT.repeat.set(40, 40); const f = mesh(new THREE.PlaneGeometry(400, 400), toonMat('#ffffff', { map: fT }), { cast: false }); f.rotation.x = -PI / 2; G.field.add(f);
    crater(G.field, 0, 0, 2.2, { color: '#6a4a2a', rim: '#8a6a3a' });
    for (let i = 0; i < 14; i++) { const t = new THREE.Group(); const a = hash(i, 341) * PI * 2, d = 30 + 60 * hash(i, 342); t.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); G.field.add(t); t.add(cylM(0.3, 0.4, 3, '#6a4a2a', 0, 1.5, 0, 0.02)); for (let k = 0; k < 3; k++) t.add(ball(2 - k * 0.3, '#4a8a3a', (hash(k, i) - 0.5) * 2, 3.5 + k * 1.2, (hash(k, i + 3) - 0.5) * 2, 0.03, 10)); }
    mountains(G.field, { seed: 13, n: 16, dist: 260, h: [30, 70], colors: ['#6a8aa8', '#7a9ab8', '#5a7a98'] }); }

  // ================================================================ BEDROOM (the huge list, languages, the book mountain, the globe and the passport)
  const broom = K.room({ w: 8, d: 6, h: 2.9, wall: 'wallpaper', wallColor: '#c8d8e8', floor: 'boards', floorColor: '#9a7048', window: { wall: 'right', x: 0.6, y: 1.55, w: 1.4, h: 1.4, view: 'day', light: 1.3, curtains: '#3a6ac8' }, seed: 71 });
  G.bed.add(broom.group);
  const listT = IK.dyn(640, 720);
  const listDraw = (n) => (c, Wd, Hd) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = '#c8d8f0'; c.lineWidth = 2; for (let y = 90; y < Hd; y += 44) { c.beginPath(); c.moveTo(0, y); c.lineTo(Wd, y); c.stroke(); } c.strokeStyle = '#f0a0a0'; c.beginPath(); c.moveTo(60, 0); c.lineTo(60, Hd); c.stroke();
    letter(c, 'MI LISTA', Wd / 2, 52, 60, '#d8302a', FONT, 900);
    const items = ['1. Aprender TODOS los idiomas', '2. Leer TODOS los libros', '3. Pisar TODOS los países', '4. Subir al Everest (x10)', '5. Aprender piano', '6. Ver amanecer en la Luna', '7. Dar la vuelta al mundo', '8. Contar hasta un billón', '9. Probar todas las tartas', '10. Ver el año 3000', '11. ...', '12. ...', '13. ...', '14. ...'];
    items.slice(0, n).forEach((s, i) => { c.font = `700 30px ${FONT}`; c.textAlign = 'left'; c.fillStyle = '#1a2a5a'; c.fillText(s, 76, 128 + i * 44); }); };
  const listBoard = new THREE.Group(); listBoard.position.set(-0.4, 0, -2.93); G.bed.add(listBoard);
  { const sh = mesh(new THREE.PlaneGeometry(3.4, 2.5), toonMat('#ffffff', { map: listT.tex }), { cast: false }); sh.position.set(0, 1.55, 0.02); listBoard.add(sh); for (const [x, y] of [[-1.6, 2.72], [1.6, 2.72], [-1.6, 0.38], [1.6, 0.38]]) listBoard.add(ball(0.04, '#d8302a', x, y, 0.04, 0.002, 8));
    for (let i = 0; i < 5; i++) { const n = box(0.32, 0.32, 0.005, ['#ffd43b', '#ff9ab0', '#9ad8ff', '#a8f08a', '#ffb03a'][i], 2.1 + (i % 2) * 0.4, 0.9 + i * 0.36, 0.02, 0); n.rotation.z = (hash(i, 3) - 0.5) * 0.3; listBoard.add(n); } }
  listT.draw('l14', listDraw(14));
  { const bt = []; bt.push(part(G_BOX, [2.6, 0.75, -2.3], [0, 0, 0], [1.8, 0.06, 0.9], '#8a6a4a')); for (const [dx, dz] of [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]]) bt.push(part(G_BOX, [2.6 + dx, 0.37, -2.3 + dz], [0, 0, 0], [0.06, 0.74, 0.06], '#6a4a2e'));
    bt.push(part(G_BOX, [-2.8, 0.25, 1.4], [0, 0, 0], [1.6, 0.5, 2.2], '#3a5a9a'), part(G_BOX, [-2.8, 0.52, 1.4], [0, 0, 0], [1.5, 0.08, 2.1], '#f4f4f0'), part(G_BOX, [-2.8, 0.6, 0.5], [0, 0, 0], [1.2, 0.12, 0.4], '#ffffff'));
    bt.push(part(G_BOX, [3.6, 1.0, 0.8], [0, 0, 0], [0.4, 2.0, 1.4], '#8a6a4a')); for (let i = 0; i < 4; i++) for (let k = 0; k < 7; k++) bt.push(part(G_BOX, [3.55, 0.45 + i * 0.45, 0.25 + k * 0.17], [0, 0, (hash(i, k) - 0.5) * 0.1], [0.28, 0.32, 0.12], ['#c83a2a', '#3a6ac8', '#e8b830', '#3a8a5a', '#8a3a8a'][(i + k) % 5]));
    G.bed.add(merged(bt, 0.006)); }
  const langBooks = new THREE.Group(); langBooks.position.set(2.6, 0.78, -2.3); G.bed.add(langBooks);
  ['INGLÉS', 'CHINO', 'ÁRABE', 'RUSO', 'JAPONÉS', 'SUAJILI'].forEach((t, i) => { const bt = tex(256, 48, (c) => { c.fillStyle = ['#c83a2a', '#e8b830', '#3a8a5a', '#3a6ac8', '#f4f0e6', '#8a3a8a'][i]; c.fillRect(0, 0, 256, 48); letter(c, t, 128, 26, 28, i === 4 ? '#c83a2a' : '#ffffff'); });
    const b = mesh(new THREE.BoxGeometry(0.62, 0.1, 0.44), [toonMat('#f4f0e0'), toonMat('#ffffff', { map: bt }), toonMat(['#c83a2a', '#e8b830', '#3a8a5a', '#3a6ac8', '#f4f0e6', '#8a3a8a'][i]), toonMat('#f4f0e0'), toonMat('#f4f0e0'), toonMat('#f4f0e0')]);
    b.position.set(-0.4 + (hash(i, 1) - 0.5) * 0.06, 0.05 + i * 0.1, 0.05); b.rotation.y = (hash(i, 2) - 0.5) * 0.3 + PI / 2; langBooks.add(outline(b, 0.004)); });
  const bubbleT = (s, i) => tex(320, 200, (c, Wd, Hd) => { c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = '#111'; c.fillStyle = ['#ffffff', '#ffd43b', '#9ad8ff', '#ffb0c8', '#b8f08a'][i % 5]; c.beginPath(); c.roundRect(10, 10, Wd - 20, Hd - 60, 40); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(80, Hd - 52); c.lineTo(60, Hd - 10); c.lineTo(130, Hd - 52); c.fill(); c.stroke(); c.fillStyle = c.fillStyle; c.fillRect(70, Hd - 56, 70, 8);
    c.font = `900 ${s.length > 5 ? 62 : 76}px ${CJK}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#111'; c.fillText(s, Wd / 2, (Hd - 50) / 2 + 12); });
  const bubbles = ['¡Hola!', 'Hello!', 'Ciao!', '你好!', 'Bonjour!'].map((s, i) => { const m = mesh(new THREE.PlaneGeometry(0.64, 0.4), new THREE.MeshBasicMaterial({ map: bubbleT(s, i), transparent: true, depthWrite: false }), { cast: false }); m.renderOrder = 4; m.visible = false; G.bed.add(m); return m; });
  // the book mountain (back-left corner) and a few flying books
  const BM = [-2.2, -1.4];
  { const bk = []; let n = 0; for (let L = 0; L < 14; L++) { const r = 1.7 * (1 - L / 15), cnt = Math.max(1, Math.round(10 * r)); for (let i = 0; i < cnt; i++) { const a = (i / cnt) * PI * 2 + L * 0.7, rr = r * (0.3 + 0.7 * hash(n, 351)); bk.push(part(G_BOX, [BM[0] + Math.cos(a) * rr, 0.06 + L * 0.13, BM[1] + Math.sin(a) * rr], [(hash(n, 352) - 0.5) * 0.3, hash(n, 353) * 3, (hash(n, 354) - 0.5) * 0.3], [0.46, 0.12, 0.34], ['#c83a2a', '#3a6ac8', '#e8b830', '#3a8a5a', '#8a3a8a', '#f4f0e6', '#2a2a3a', '#ff8a3a'][n % 8])); n++; } } G.bed.add(merged(bk, 0.006)); }
  const flyBooks = Array.from({ length: 6 }, (_, i) => pp(box(0.34, 0.08, 0.26, ['#c83a2a', '#3a6ac8', '#e8b830', '#3a8a5a', '#8a3a8a', '#ff8a3a'][i], 0, 0, 0, 0.004)));
  const readBook = pp(new THREE.Group()); { const cv = box(0.44, 0.04, 0.32, '#3a6ac8', 0, 0, 0, 0.004); readBook.add(cv); const pg = mesh(new THREE.PlaneGeometry(0.4, 0.28), toonMat('#ffffff', { map: tex(128, 96, (c) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, 128, 96); c.fillStyle = '#8a8a9a'; for (let i = 0; i < 10; i++) { c.fillRect(8, 8 + i * 8, 52, 3); c.fillRect(68, 8 + i * 8, 52, 3); } }) }), { cast: false }); pg.rotation.x = -PI / 2; pg.position.y = 0.025; readBook.add(pg); }
  // the globe with pins, the passport
  const globe = new THREE.Group(); globe.position.set(2.2, 0.78, -2.25); G.bed.add(globe);
  { globe.add(cylM(0.14, 0.18, 0.05, '#5a3a24', 0, 0.025, 0, 0.004, 16)); globe.add(cylM(0.015, 0.015, 0.28, '#c8a050', 0, 0.16, 0, 0.002, 6)); const arc = mesh(new THREE.TorusGeometry(0.33, 0.012, 6, 32, PI), toonMat('#c8a050')); arc.position.y = 0.6; arc.rotation.z = PI / 2 + 0.4; globe.add(outline(arc, 0.002));
    const e = IK.planet({ kind: 'earth', tex: 'hoy', r: 0.3, clouds: false, atmo: false, face: -20, spin: 0.6 }); e.position.y = 0.6; e.rotation.z = 0.4; globe.add(e); globe.userData.earth = e; }
  const pins = Array.from({ length: 12 }, (_, i) => { const p = new THREE.Group(); p.add(cylM(0.004, 0.004, 0.06, '#d8d8d8', 0, 0.03, 0, 0, 4)); p.add(ball(0.016, ['#e8302a', '#3a8ae8', '#ffd43b', '#3ac85a'][i % 4], 0, 0.065, 0, 0.002, 8)); globe.userData.earth.userData.body.add(p);
    const lat = (hash(i, 361) - 0.4) * 1.6, lon = hash(i, 362) * PI * 2; const n = V(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)); p.position.copy(n).multiplyScalar(0.3); p.quaternion.setFromUnitVectors(V(0, 1, 0), n); p.visible = false; return p; });
  const passport = new THREE.Group(); G.bed.add(passport); passport.visible = false;
  { const pc = box(0.2, 0.012, 0.28, '#7a1a2a', -0.105, 0, 0, 0.002); const left = new THREE.Group(); left.add(pc); passport.add(left); passport.userData.left = left;
    const pgT = IK.dyn(256, 352); passport.userData.pg = pgT; const pg = mesh(new THREE.PlaneGeometry(0.2, 0.28), toonMat('#ffffff', { map: pgT.tex }), { cast: false }); pg.rotation.x = -PI / 2; pg.position.set(0.105, 0.008, 0); passport.add(pg); passport.add(box(0.21, 0.012, 0.29, '#efe6d0', 0.105, 0, 0, 0.002)); }
  const stampDraw = (n) => (c, Wd, Hd) => { c.fillStyle = '#efe6d0'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = 'rgba(120,100,140,0.25)'; c.lineWidth = 2; for (let y = 0; y < Hd; y += 12) { c.beginPath(); c.moveTo(0, y); c.lineTo(Wd, y + 6); c.stroke(); }
    const ST = [['FRANCE', '#2a4ab8'], ['JAPAN', '#c82a2a'], ['PERÚ', '#2a8a4a'], ['KENYA', '#8a3a8a'], ['ÍSLAND', '#2a6a8a'], ['INDIA', '#c86a1a'], ['MÉXICO', '#1a7a5a'], ['EGYPT', '#8a5a1a']];
    for (let i = 0; i < n; i++) { const [s, col] = ST[i % ST.length], x = 60 + (i % 2) * 130 + (hash(i, 1) - 0.5) * 20, y = 50 + Math.floor(i / 2) * 82; c.save(); c.translate(x, y); c.rotate((hash(i, 2) - 0.5) * 0.6); c.strokeStyle = col; c.lineWidth = 5; c.globalAlpha = 0.85;
      if (i % 3 === 1) { c.beginPath(); c.arc(0, 0, 36, 0, 7); c.stroke(); } else c.strokeRect(-52, -30, 104, 60); c.fillStyle = col; c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore(); } };

  // ================================================================ ROOFTOP (sunset) and DINING ROOM (the family dinner, the clock)
  const roof = IK.rooftop(G.roof, {});
  const din = IK.diningRoom(G.din, {});
  void sunCore;
