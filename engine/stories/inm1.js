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
  O.cityEve = O.city; O.partyDawn = O.party; O.dinOut = O.din; // sets that share a place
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
  const BALS = []; for (const b of city.rows) { if (b.rotation.y !== 0 || b.position.z > 0) continue; const L = b.userData.o._L; for (const w of L.wins) { const x = b.position.x + w.x; if (w.f === 1 && w.bal) BALS.push({ x, y: 0.15 + w.y - 0.05, z: -C.facade + 0.5 }); } }
  BAL = BALS.filter((q) => q.x > -21.8 && q.x < -16.2).sort((a, b) => Math.abs(a.x + 19) - Math.abs(b.x + 19))[0] || null;
  BAL = BAL || { x: -16, y: 4.2, z: -8.0 };
  // your portal: a 3D door on the front row (z = +8.5, facing -z) between x -32 and -20
  let PORT = null;
  for (const b of city.rows) { if (b.position.z < 0 || Math.abs(b.position.x) > 60) continue; const L = b.userData.o._L, x = b.position.x - L.portal.x; if (x > -32 && x < -20 && !PORT) PORT = { x, z: C.facade }; }
  PORT = PORT || { x: -26, z: C.facade };
  const portal = new THREE.Group(); portal.position.set(PORT.x, 0.15, PORT.z - 0.02); portal.rotation.y = PI; G.city.add(portal);
  { portal.add(box(1.7, 2.9, 0.3, '#efe6d2', 0, 1.45, -0.12, 0.008)); const hole = mesh(new THREE.PlaneGeometry(1.3, 2.55), toonMat('#2a2018'), { cast: false }); hole.position.set(0, 1.28, 0.035); portal.add(hole);
    const leaf = new THREE.Group(); leaf.position.set(-0.65, 0, 0.05); portal.add(leaf); leaf.add(box(1.28, 2.52, 0.06, '#5a3a24', 0.64, 1.27, 0, 0.006)); leaf.add(box(0.5, 0.9, 0.02, '#6a4a2e', 0.64, 1.75, 0.04, 0.003)); leaf.add(ball(0.04, '#d8b050', 1.15, 1.1, 0.06, 0.002, 8)); portal.userData.leaf = leaf;
    const num = mesh(new THREE.PlaneGeometry(0.3, 0.2), toonMat('#ffffff', { map: tex(96, 64, (c) => { c.fillStyle = '#1e4a8a'; c.fillRect(0, 0, 96, 64); letter(c, '14', 48, 34, 40, '#ffffff'); }) }), { cast: false }); num.position.set(0, 2.72, 0.04); portal.add(num); }
  const flowerP = pp(new THREE.Group()); { flowerP.add(cylM(0.008, 0.008, 0.16, '#3a8a3a', 0, 0.08, 0, 0.002, 5)); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; flowerP.add(ball(0.035, '#e8304a', Math.cos(a) * 0.04, 0.17, Math.sin(a) * 0.04, 0.003, 8)); } flowerP.add(ball(0.025, '#ffd43b', 0, 0.18, 0, 0.002, 8)); const lf = ball(0.04, '#4a9a3a', 0.04, 0.06, 0, 0.002, 6); lf.scale.set(1, 0.3, 0.5); flowerP.add(lf); }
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
    tb.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 10), new THREE.MeshBasicMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.22, depthWrite: false }), { cast: false }));
    const fill = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 10), K.emissive('#c01020', 1.0), { cast: false }); fill.position.y = -0.01; tb.add(fill); tb.add(cylM(0.02, 0.02, 0.025, ['#c83a2a', '#3a8ac8', '#e8b830'][i % 3], 0, 0.085, 0, 0.002, 10)); tubes.push(fill); }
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
  const bgCells = []; for (let i = 0; i < 40; i++) { const cc = cell({ col: ['#e86a8a', '#e8808a', '#d85a7a'][i % 3] }); cc.position.set((hash(i, 211) - 0.5) * 7, (hash(i, 213) - 0.5) * 10, -1.5 - 12 * hash(i, 212)); cc.scale.setScalar(0.8 + 0.8 * hash(i, 215)); G.micro.add(cc); bgCells.push(cc); }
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
    for (let i = 0; i < 5; i++) K.shaft(G.sea, { from: [-7 + i * 3.6 + 2, 26, -7 - i * 1.5], to: [-7 + i * 3.6, 0, -5 - i * 1.5], r0: 0.5 + 0.2 * i, r1: 1.6 + 0.3 * i, color: '#d8f8ff', opacity: 0.13 }); }
  // the ruler (1 cm = 0.5 m) lying on a rock shelf, the jellyfish beside it
  const RUL = [0.4, 0.9, -1.2];
  { const rt = tex(1024, 96, (c, Wd, Hd) => { c.fillStyle = '#ffd43b'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#1a1a1a'; for (let i = 0; i <= 50; i++) { const x = 32 + i * (Wd - 64) / 50; c.fillRect(x - 1.5, 0, 3, i % 10 === 0 ? 46 : i % 5 === 0 ? 34 : 22); if (i % 10 === 0) letter(c, String(i / 10), x, 70, 30, '#1a1a1a'); } letter(c, 'cm', Wd - 22, 72, 22, '#1a1a1a'); });
    const r = mesh(new THREE.BoxGeometry(2.7, 0.04, 0.32), [toonMat('#e8b82a'), toonMat('#e8b82a'), toonMat('#ffffff', { map: rt }), toonMat('#e8b82a'), toonMat('#e8b82a'), toonMat('#e8b82a')]); r.position.set(RUL[0], 0.87, RUL[2]); G.sea.add(outline(r, 0.008));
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
  const nibbler = fishMk('#ffd43b'); G.sea.add(nibbler); nibbler.scale.setScalar(0.12);

  // ================================================================ ARCTIC (the Greenland shark under the ice)
  const arcBg = mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: tex(64, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#9ad0e8'); g.addColorStop(0.25, '#2a5a7a'); g.addColorStop(0.55, '#0c2238'); g.addColorStop(1, '#040c18'); c.fillStyle = g; c.fillRect(0, 0, 64, 512); }) }));
  G.arctic.add(arcBg);
  { const ice = []; for (let i = 0; i < 60; i++) { const x = (hash(i, 251) - 0.5) * 80, z = (hash(i, 252) - 0.5) * 80, w = 3 + 8 * hash(i, 253); ice.push(part(G_BOX, [x, 12 - hash(i, 254) * 1.6, z], [0, hash(i, 255) * 3, 0], [w, 1.2 + 2 * hash(i, 256), w * (0.6 + 0.5 * hash(i, 257))], ['#d8eef8', '#bfe0f0', '#a8d0e8'][i % 3])); }
    G.arctic.add(merged(ice, 0.02)); for (let i = 0; i < 5; i++) K.shaft(G.arctic, { from: [-12 + i * 6, 11, -5 - 3 * i], to: [-13 + i * 6, -6, -3 - 3 * i], r0: 0.6, r1: 2.2, color: '#bfe8ff', opacity: 0.1 });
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
  { const db = mesh(new THREE.IcosahedronGeometry(0.28, 2), new THREE.MeshToonMaterial({ color: '#d8e0ff', emissive: new THREE.Color('#5a6aa8'), emissiveIntensity: 0.6, gradientMap: IK.PLANET_GRAD() })); disco.add(outline(db, 0.005)); disco.userData.ball = db; }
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
  const burgerP = pp(burger(1)), bigBurger = pp(burger(1.35)), cakeA = pp(cake('#f4b8c8', 1.3)), cakeB = pp(cake('#8a5a3a', 1.1)), fries = pp(new THREE.Group());
  { const fb = box(0.2, 0.22, 0.12, '#d8302a', 0, 0.11, 0, 0.004); fries.add(fb); for (let i = 0; i < 9; i++) fries.add(box(0.02, 0.2, 0.02, '#ffd43b', -0.07 + (i % 5) * 0.035, 0.26 + 0.03 * hash(i, 4), -0.03 + Math.floor(i / 5) * 0.05, 0.002)); }

  // ================================================================ SKY and FIELD (the jump without a parachute; the crater)
  const deck = new THREE.Group(); G.sky.add(deck);
  for (let i = 0; i < 70; i++) { const c = new THREE.Group(), n = 3 + Math.floor(hash(i, 321) * 4), s = 6 + 10 * hash(i, 322); for (let k = 0; k < n; k++) { const b = mesh(new THREE.SphereGeometry(s * (0.5 + 0.5 * hash(i * 7 + k, 323)), 14, 10), toonMat(k % 3 === 2 ? '#e8eef8' : '#ffffff'), { cast: false }); b.position.set((k - n / 2) * s * 0.7, hash(k, i) * s * 0.3, hash(k, i + 1) * s * 0.4); b.scale.y = 0.55; c.add(outline(b, 0.08)); }
    c.position.set((hash(i, 324) - 0.5) * 500, -60 - 30 * hash(i, 325), (hash(i, 326) - 0.5) * 500); deck.add(c); }
  const plane = new THREE.Group(); G.sky.add(plane);
  { plane.scale.setScalar(2.2); const red = '#e8e4dc'; plane.add(rbox(5.2, 1.4, 1.5, 0.5, red, 0, 0, 0, 0.02)); plane.add(rbox(1.6, 1.0, 1.3, 0.4, '#2a4a8a', 2.0, 0.5, 0, 0.012));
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
  const langBooks = new THREE.Group(); langBooks.position.set(2.0, 0.78, -2.3); G.bed.add(langBooks);
  ['INGLÉS', 'CHINO', 'ÁRABE', 'RUSO', 'JAPONÉS', 'SUAJILI'].forEach((t, i) => { const bt = tex(256, 48, (c) => { c.fillStyle = ['#c83a2a', '#e8b830', '#3a8a5a', '#3a6ac8', '#f4f0e6', '#8a3a8a'][i]; c.fillRect(0, 0, 256, 48); letter(c, t, 128, 26, 28, i === 4 ? '#c83a2a' : '#ffffff'); });
    const b = mesh(new THREE.BoxGeometry(0.62, 0.1, 0.44), [toonMat('#f4f0e0'), toonMat('#ffffff', { map: bt }), toonMat(['#c83a2a', '#e8b830', '#3a8a5a', '#3a6ac8', '#f4f0e6', '#8a3a8a'][i]), toonMat('#f4f0e0'), toonMat('#f4f0e0'), toonMat('#f4f0e0')]);
    b.position.set(-0.4 + (hash(i, 1) - 0.5) * 0.06, 0.05 + i * 0.1, 0.05); b.rotation.y = (hash(i, 2) - 0.5) * 0.3 + PI / 2; langBooks.add(outline(b, 0.004)); });
  const bubbleT = (s, i) => tex(320, 200, (c, Wd, Hd) => { c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = '#111'; c.fillStyle = ['#ffffff', '#ffd43b', '#9ad8ff', '#ffb0c8', '#b8f08a'][i % 5]; c.beginPath(); c.roundRect(10, 10, Wd - 20, Hd - 60, 40); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(80, Hd - 52); c.lineTo(60, Hd - 10); c.lineTo(130, Hd - 52); c.fill(); c.stroke(); c.fillStyle = c.fillStyle; c.fillRect(70, Hd - 56, 70, 8);
    c.font = `900 ${s.length > 5 ? 62 : 76}px ${CJK}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#111'; c.fillText(s, Wd / 2, (Hd - 50) / 2 + 12); });
  const bubbles = ['¡Hola!', 'Hello!', 'Ciao!', '你好!', 'Bonjour!'].map((s, i) => { const m = mesh(new THREE.PlaneGeometry(0.64, 0.4), new THREE.MeshBasicMaterial({ map: bubbleT(s, i), transparent: true, depthWrite: false }), { cast: false }); m.renderOrder = 4; m.visible = false; G.bed.add(m); return m; });
  // the book mountain (back-left corner) and a few flying books
  const BM = [-2.2, -1.4];
  { const bk = []; let n = 0; for (let L = 0; L < 11; L++) { const r = 1.6 * (1 - L / 12), cnt = Math.max(1, Math.round(10 * r)); for (let i = 0; i < cnt; i++) { const a = (i / cnt) * PI * 2 + L * 0.7, rr = r * (0.3 + 0.7 * hash(n, 351)); bk.push(part(G_BOX, [BM[0] + Math.cos(a) * rr, 0.06 + L * 0.13, BM[1] + Math.sin(a) * rr], [(hash(n, 352) - 0.5) * 0.3, hash(n, 353) * 3, (hash(n, 354) - 0.5) * 0.3], [0.46, 0.12, 0.34], ['#c83a2a', '#3a6ac8', '#e8b830', '#3a8a5a', '#8a3a8a', '#f4f0e6', '#2a2a3a', '#ff8a3a'][n % 8])); n++; } } G.bed.add(merged(bk, 0.006)); }
  const flyBooks = Array.from({ length: 6 }, (_, i) => pp(box(0.34, 0.08, 0.26, ['#c83a2a', '#3a6ac8', '#e8b830', '#3a8a5a', '#8a3a8a', '#ff8a3a'][i], 0, 0, 0, 0.004)));
  const readBook = pp(new THREE.Group()); { const cv = box(0.44, 0.04, 0.32, '#3a6ac8', 0, 0, 0, 0.004); readBook.add(cv); const pg = mesh(new THREE.PlaneGeometry(0.4, 0.28), toonMat('#ffffff', { map: tex(128, 96, (c) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, 128, 96); c.fillStyle = '#8a8a9a'; for (let i = 0; i < 10; i++) { c.fillRect(8, 8 + i * 8, 52, 3); c.fillRect(68, 8 + i * 8, 52, 3); } }) }), { cast: false }); pg.rotation.x = -PI / 2; pg.position.y = 0.025; readBook.add(pg); }
  // the globe with pins, the passport
  const globe = new THREE.Group(); globe.position.set(3.15, 0.78, -2.25); G.bed.add(globe);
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
  const din = IK.diningRoom(G.din, { open: [], muntins: false });
  void sunCore;

  // ================================================================ anchors
  const Y0 = C.walkY, HYs = 1.6; // pavement height; your head centre over your feet
  const HD = (x, z, y0 = 0, h = HYs) => [x, y0 + h, z];
  const YH = [-0.4, -4.4]; // the hook spot: on the zebra crossing, clear of the bollards
  const SH = C.shop, SHX = (SH.x0 + SH.x1) / 2; SH.glass.material.side = THREE.DoubleSide; SH.streak.material.side = THREE.DoubleSide;
  const KY = [[9.95, 0.4, -1.4], [11.85, 0.4, 1.5]]; // you on the crossing until the bus
  const busX = (t) => (t < 11.85 ? -5.9 + 10 * (t - 11.85) : -5.9 + 10 * Math.min(t - 11.85, 0.75) - 6.67 * Math.min(t - 11.85, 0.75) ** 2);
  const FLY = (t) => { const u = clamp01((t - 11.85) / 0.62); return { x: lerp(0.4, 9.0, u), y: 4.2 * u * (1 - u) + 0.0, z: lerp(1.5, 1.8, u), u }; };
  const LIE = [9.0, 1.8];
  const stars = (P0, t, n = 5, r = 0.35, size = 0.16) => { for (let i = 0; i < n; i++) { const a = t * 5 + i * PI * 2 / n; spr('star', P0.clone().add(V(Math.cos(a) * r, 0.05 * Math.sin(a * 2), Math.sin(a) * r)), size, { rot: t * 3 + i }); } };
  const dust = (P0, t, t0, n = 10, s = 0.5, col = '#d8c8a8') => { const a = t - t0; if (a < 0 || a > 1.4) return; for (let i = 0; i < n; i++) { const u = a / 1.4, ang = i / n * PI * 2 + hash(i, 5);
    spr('dust', P0.clone().add(V(Math.cos(ang) * (0.2 + u * s * 2), 0.1 + u * 0.6 * hash(i, 6), Math.sin(ang) * (0.2 + u * s * 2))), s * (0.6 + u), { op: (1 - u) * 0.9, rot: i + a, col }); } };
  const sparkles = (P0, t, n = 8, r = 0.5, col = '#ffe08a', size = 0.12) => { for (let i = 0; i < n; i++) { const u = (t * 0.8 + hash(i, 2)) % 1, a = i * 2.4 + t * 0.6; spr('gold', P0.clone().add(V(Math.cos(a) * r * (0.5 + u), (u - 0.5) * r * 2, Math.sin(a) * r * (0.5 + u))), size * Math.sin(PI * u), { add: true, col, rot: t * 2 + i }); } };
  const jellyAt = (t, o = {}) => { // pulse, tentacles trailing, o.old 0..1 (droops, greys), o.cut (a tentacle gone), o.s scale
    const ph = Math.sin(t * 4.2), old = o.old ?? 0, s = o.s ?? 1; jelly.visible = (o.op ?? 1) > 0.01; jelly.scale.set(s * (1 + 0.08 * ph * (1 - old)), s * (1 - 0.12 * ph * (1 - old) - 0.25 * old), s * (1 + 0.08 * ph * (1 - old)));
    jellyM.color.set(old > 0.01 ? '#' + new THREE.Color('#f0e8ff').lerp(new THREE.Color('#9a9488'), old).getHexString() : '#f0e8ff'); jellyM.emissiveIntensity = 0.6 * (1 - 0.8 * old); jellyM.opacity = 0.55 * (o.op ?? 1);
    tents.forEach((seg, i) => { const cut = o.cut != null && i === 3; seg.forEach((sg, k) => { sg.pv.rotation.x = (0.25 + 0.12 * Math.sin(t * 3 + k * 0.8 + i)) * (1 - old) * (k ? 0.5 : 1); sg.pv.rotation.z = 0.15 * Math.sin(t * 2.2 + i + k) * (1 - old);
      sg.pv.visible = !(cut && k >= 2 && t > o.cut); }); }); };
  const cellsDivide = (list, t, o = {}) => list.forEach((cc, i) => { const per = o.per ?? 1.6, k = (((t - (o.t0 ?? 0)) / per + hash(i, 9)) % 1 + 1) % 1; cc.visible = true; cc.userData.set(k < 0.65 ? 0 : (k - 0.65) / 0.35, o.face || 'happy', hash(i, 3) * PI);
    if (k > 0.97) spr('spark', cc.getWorldPosition(V()).add(V(0, 0.4 * cc.scale.y, 0)), 0.25 * cc.scale.x, { add: true, col: o.col || '#ffffff' }); });

  // word times used by the cameras and the set switches (absolute seconds)
  const T = { fab: wT('fabrica'), mide: wT('mide'), para: wT('paracaídas'), hit2: wT('paracaídas') + 0.4, gota: wT('gota') - 0.08, rayos: wT('rayos'), esc: wT('escáner'), mudos: wT('mudos') };
  // extra props of the later shots
  const babies = [0, 1, 2].map(() => { const b = jelly.clone(); b.visible = false; G.sea.add(b); return b; });
  const packP = pp(new THREE.Group()); { packP.add(rbox(0.42, 0.55, 0.22, 0.06, '#3a6a3a', 0, 0, 0, 0.006)); packP.add(box(0.34, 0.08, 0.04, '#e8c020', 0, 0.12, 0.12, 0.003)); for (const s of [-1, 1]) packP.add(box(0.05, 0.5, 0.03, '#2a2a2a', s * 0.14, 0, -0.12, 0.002)); }
  const stampP = pp(new THREE.Group()); { stampP.add(box(0.12, 0.03, 0.08, '#3a3a40', 0, 0.015, 0, 0.003)); stampP.add(cylM(0.018, 0.022, 0.1, '#8a5a30', 0, 0.08, 0, 0.003, 10)); stampP.add(ball(0.035, '#c83a2a', 0, 0.15, 0, 0.003, 10)); }
  const sunCoreS = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 40, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), color: '#ffe8b0', fog: false, depthWrite: false, transparent: true, toneMapped: false }));
  sunCoreS.visible = false; scene.add(sunCoreS);
  const sunAt = (set, x, y, z, s = 30, col = '#ffb060', core = '#fff0c0') => { const p = W3(set, x, y, z); sunDisc.visible = true; sunDisc.position.copy(p); sunDisc.scale.setScalar(s * 5); sunDisc.material.color.set(col); sunCoreS.visible = true; sunCoreS.position.copy(p); sunCoreS.scale.setScalar(s); sunCoreS.material.color.set(core); };
  const dawnShaft = K.shaft(G.party, { from: [-4.55, 2.15, 0.5], to: [-1.2, 0.0, 1.6], w: 1.5, h: 1.4, color: '#ffe4b0', opacity: 0.18 }); dawnShaft.visible = false;
  const gEarth = globe.userData.earth; gEarth.userData.tick = null;
  const dance = (c, t, ph = 0, o = {}) => { const b = (t * 2.1 + ph) % 1, beat = Math.floor(t * 2.1 + ph); const P0 = ['cheer', 'armsUp', 'point', 'cheer', 'wave', 'fist'][(beat + Math.round(ph * 7)) % 6];
    return { pose: [[t - b / 2.1 - 0.4, ['cheer', 'armsUp', 'point', 'cheer', 'wave', 'fist'][(beat + 5 + Math.round(ph * 7)) % 6]], [t - b / 2.1, P0, { dur: 0.18 }]], y: (o.y ?? 0) + 0.06 * Math.abs(Math.sin(PI * (t * 2.1 + ph))), headRoll: 0.18 * Math.sin(PI * (t * 2.1 + ph)), lean: 0.08 * Math.sin(2 * PI * (t * 1.05 + ph)), expr: o.expr || 'happy', mouth: o.mouth ?? 0.35 }; };

  // ================================================================ shots
  const shots = {
    // ---------------------------------------------------------------- the hook: a golden shimmer runs over your skin («inmortal»)
    hook: { set: 'city', cap: 0.86,
      cam: S.cams('city', [S.push(null, S.aim(HD(YH[0], YH[1], Y0), { r: 330, yaw: 0.62, pitch: 0.02, sy: 0.56, sx: 0.47 }), 0.84, { ease: 'io' })]),
      act(c) { const t = c.t, ti = c.word('inmortal'), k = sstep(ti - 0.25, ti + 0.5, t);
        guy(you, t, 'city', YH[0], YH[1], { y: Y0, yaw: 0.62, expr: [[0, 'tired'], [ti - 0.05, 'shock'], [ti + 0.6, 'smirk']], at: 'cam', headPitch: [[0, 0.12], [ti, -0.04, { dur: 0.3 }]], pose: [[0, 'pocket'], [ti + 0.1, 'open', { dur: 0.3 }]] });
        IK.glow(you, 0.1 + 0.28 * Math.sin(PI * k) + 0.08 * k);
        const H = headW(you); for (let i = 0; i < 18; i++) { const u = (k * 1.4 - i / 18 * 0.4); if (u < 0 || u > 1) continue; const a = i * 2.39; spr('gold', H.clone().add(V(Math.cos(a) * 0.46, -0.9 + u * 1.6, Math.sin(a) * 0.46 + 0.1)), 0.16 * Math.sin(PI * u), { add: true, rot: t * 3 + i }); }
        if (t > ti) { const u = clamp01((t - ti) / 0.7); spr('ring', H.clone().add(V(0, 0, 0.1)), 0.4 + u * 2.2, { add: true, op: (1 - u) * 0.8, col: '#ffd060' }); }
        light(H.clone().add(V(0.6, 0.3, 0.9)), '#ffc040', 1.1 * k, 6);
        city.lights('g', 'r'); c.focus = H; } },
    // ...and it is the worst thing that could happen to you: low angle, the camera sinks, the sky races into night behind you
    hookb: { set: 'cityEve', cap: 0.82,
      cam: S.cams('cityEve', [S.crane(HD(YH[0], YH[1], Y0), { d: 3.4, yaw: 1.42, pitch: -0.12, sy: 0.58, sx: 0.42, fov: 46 }, -0.85, { ease: 'io' })]),
      act(c) { const t = c.t, u = sstep(2.55, 5.0, t);
        IK.timelapse(sky, 0.12 + 0.36 * u, { storm: 0.25 * u }); tlClouds.at(t * 30, 0.012, '#' + new THREE.Color('#fff2e0').lerp(new THREE.Color('#3a3e5a'), u).getHexString());
        city.setLit(sstep(0.35, 0.8, u)); city.lights('r', 'g');
        guy(you, t, 'cityEve', YH[0], YH[1], { y: Y0, yaw: 1.05, expr: [[0, 'smirk'], [3.6, 'happy'], [4.3, 'smirk']], at: 'cam', pose: [[2.55, 'pocket'], [3.5, 'shrug', { dur: 0.35 }], [4.4, 'hips', { dur: 0.4 }]], headRoll: 0.12, react: [[3.1, 'laugh']] });
        IK.glow(you, 0.12 * (1 - u));
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- the title. You never age (an instant old in the shop window); you never get ill (the sneeze)
    title: { set: 'city', cap: 0.86,
      cam: S.cams('city', [{ t1: 6.05, ...S.truck(HD(SHX, -7.55, Y0), { r: 250, yaw: PI, pitch: 0.0, sy: 0.5, fov: 42 }, 0.5, { ease: 'io' }) },
        { cut: true, ...S.move(S.aim([SHX - 0.5, 1.72, -7.3], { d: 4.8, yaw: 0.32, pitch: 0.02, sy: 0.5, fov: 42 }), S.aim([SHX - 0.45, 1.72, -7.3], { d: 4.4, yaw: 0.2, pitch: 0.02, sy: 0.5, fov: 42 }), { ease: 'io' }) }]),
      act(c) { const t = c.t, te = c.word('envejeces'), tn = c.word('enfermas');
        if (t < 6.05) { const old = pulse(t, te + 0.1, te + 0.85, 0.12);
          IK.setAge(you, old > 0.5 ? 1 : 0);
          guy(you, t, 'city', SHX, -7.55, IK.aged(you, { y: Y0, yaw: PI, expr: old > 0.5 ? 'shock' : t < te ? 'neutral' : 'smirk', at: 'cam', pose: old > 0.5 ? 'stiff' : 'idle', react: [[te + 0.85, 'take']] }));
          if (old > 0.5) IK.cane(you, P, { groundY: Y0 });
          if (t > te + 0.85 && t < te + 1.3) sparkles(headW(you), t, 6, 0.5);
          handsToFace(you, pulse(t, te + 0.2, te + 0.85, 0.12) * 0.9);
          c.focus = headW(you); }
        else { // the sneeze: the neighbour behind you, ¡ACHÍS!, the germs bounce off you
          guy(you, t, 'city', SHX, -7.0, { y: Y0, yaw: 0.25, expr: t < tn + 0.45 ? 'neutral' : 'smirk', at: 'cam', pose: [[0, 'pocket'], [tn + 0.5, 'shrug', { dur: 0.3 }]], react: [[tn + 0.05, 'flinch', { amp: 0.4 }]] });
          guy(vecino, t, 'city', SHX - 1.0, -7.65, { y: Y0, face: [SHX, -7.0], expr: t < tn - 0.1 ? 'neutral' : t < tn + 0.5 ? 'tired' : 'shock', mouth: t > tn - 0.25 && t < tn + 0.3 ? 0.9 : 0, at: headW(you), headPitch: [[0, -0.1], [tn - 0.3, -0.3], [tn, 0.3, { dur: 0.1 }], [tn + 0.4, 0, { dur: 0.3 }]], react: [[tn + 0.6, 'take']] });
          if (t > tn - 0.3 && t < tn) handsToFace(vecino, 0.5);
          if (t > tn) { const H = headW(vecino).add(V(0.25, -0.1, 0.2)), Y = headW(you), a = t - tn;
            spr(fx.word('¡ACHÍS!', { bg: '#d8ffb0', fg: '#3a8a2a' }), headW(vecino).add(V(-0.1, 0.62, 0.2)), 0.7 * sstep(0, 0.12, a) * (1 - sstep(0.7, 0.9, a)), { rot: -0.15 });
            for (let i = 0; i < 9; i++) { const d = clamp01(a / 0.35 - i * 0.04), back = clamp01((a - 0.35 - i * 0.02) / 0.6), Pg = H.clone().lerp(Y, 0.8 * d).add(V(0, (hash(i, 1) - 0.5) * 0.5, (hash(i, 2) - 0.5) * 0.4));
              if (back > 0) Pg.add(V(-0.9 * back - hash(i, 3) * 0.4 * back, 0.8 * back * (hash(i, 4) - 0.3), 0.5 * back)); if (d > 0) spr('germ', Pg, 0.17 * (1 - sstep(0.7, 1, back)), { rot: t * 4 + i });
              if (back > 0 && back < 0.2) spr('spark', Y.clone().lerp(H, 0.3).add(V(0, (hash(i, 1) - 0.5) * 0.4, 0.1)), 0.2, { add: true }); }
            if (a > 0.5) spr('check', Y.clone().add(V(0.45, 0.5, 0.1)), 0.26 * sstep(0.5, 0.65, a), {}); }
          c.focus = headW(you); } } },
    // nothing can kill you: the flowerpot falls from the balcony on your head, smashes; you do not even blink. Never.
    title2: { set: 'city', cap: 0.82,
      cam: S.cams('city', [{ t1: 8.4, ...S.move(S.aimFrom([BAL.x + 1.4, 0.5, -4.8], [BAL.x + 0.1, 4.6, -7.9], { fov: 48, sy: 0.4 }), S.aimFrom([BAL.x + 1.4, 0.55, -4.8], [BAL.x + 0.5, 1.85, -7.3], { fov: 48, sy: 0.46 }), { ease: 'io' }) },
        { cut: true, ...S.pull(null, S.aim(HD(BAL.x + 0.5, -7.3, Y0), { size: 'mcu', yaw: 0.4, pitch: -0.1, sy: 0.5, sx: 0.55 }), 1.3, { ease: 'out' }) }]),
      act(c) { shots.title2.cap = c.t < c.word('matarte') - 0.03 ? 0.2 : 0.82; const t = c.t, tm = c.word('matarte'), tn = c.word('nunca'), th = tm + 0.25, tf = 0.8, t0 = th - tf;
        guy(you, t, 'city', BAL.x + 0.5, -7.3, { y: Y0, yaw: 0.3, expr: t < th ? 'happy' : t < tn ? 'bored' : 'smirk', at: t < th ? W3('city', BAL.x + 3, 1.6, -3) : t < tn ? W3('city', BAL.x, 6, -7.9) : 'cam', pose: t < tn ? 'pocket' : 'shrug', react: [[th, 'flinch', { amp: 0.25 }]] });
        const H = headW(you), top = H.clone().add(V(0, 0.46, 0)), S0 = W3('city', BAL.x - 0.05, BAL.y + 1.1, -7.95);
        if (t < th) { const a = Math.max(0, t - t0), u = a / tf; place(potP, V(lerp(S0.x, top.x, u), S0.y - (S0.y - top.y) * u * u, lerp(S0.z, top.z, u)), 0.3, { rx: a * 2.5 }); if (a > 0 && a < 0.15) dust(S0, t, t0, 4, 0.2); }
        else { const a = t - th; shards.forEach((sh, i) => { const ang = i / 8 * PI * 2, v = 1.5 + hash(i, 1) * 1.5; place(sh, top.clone().add(V(Math.cos(ang) * v * a, Math.max(-top.y + 0.05, 2.2 * a - 4.9 * a * a), Math.sin(ang) * v * a * 0.6)), a * 6 + i, { rx: a * 9 }); });
          if (a < 0.5) { spr('impact', top.clone().add(V(0, 0.1, 0.3)), 0.9 * (1 - a * 2), { rot: a }); dust(top, t, th, 10, 0.35, '#8a5a3a'); }
          spr(fx.word('¡CRAC!'), top.clone().add(V(0.6, 0.45, 0.3)), 0.75 * sstep(0, 0.1, a) * (1 - sstep(0.6, 0.8, a)), { rot: 0.2 });
          place(flowerP, top.clone().add(V(0.06, -0.08, 0.02)), 0.4, { rz: -0.35, s: 1.6 }); c.shake = 0.02 * (1 - sstep(th, th + 0.3, t)); }
        guy(vecina, t, 'city', BAL.x + 2.4, -6.3, { y: Y0, face: [BAL.x + 0.5, -7.3], expr: t < th ? 'neutral' : 'shock', at: H, pose: t < th + 0.1 ? 'idle' : 'open', mouth: t > th + 0.1 ? 0.7 : 0, react: [[th + 0.05, 'take']] });
        c.focus = t < th ? potP.position : H; } },
    // ---------------------------------------------------------------- a Monday: you cross reading your phone (LUNES), the bus 27 runs you over (toon: you fly, stars)
    bus: { set: 'city', cap: 0.8,
      cam: S.cams('city', [{ t1: 10.55, ...S.follow((t) => { const w = walkPath(t, KY); return [w.x, 1.55, w.z]; }, { size: 'mcu', yaw: 1.15, pitch: 0.0, sy: 0.48, sx: 0.55, fov: 42 }) },
        { t1: 11.15, cut: true, ...S.follow((t) => { const w = walkPath(t, KY); return [w.x, 1.5, w.z]; }, { size: 'mcu', yaw: 0.3, pitch: -0.16, sy: 0.46, fov: 40 }) },
        { cut: true, ...S.move(S.aimFrom([8.2, 0.55, 5.6], [-0.5, 1.6, 0.6], { fov: 44, sy: 0.5 }), S.aimFrom([8.4, 0.6, 5.7], [3.0, 2.4, 1.0], { fov: 44, sy: 0.5 }), { ease: 'io' }) }]),
      act(c) { const t = c.t, ta = c.word('autobús'), hit = 11.85;
        const bx = busX(t); IK.busAt(bus, bx, t, { z: C.busZ, v: t < hit ? 10 : 10 * (1 - clamp01((t - hit) / 0.75)), brake: pulse(t, hit, hit + 0.9, 0.1) });
        guy(driver, t, 'city', bx + 4.75, C.busZ - 0.7, { y: 0.75, yaw: PI / 2, sit: 1, expr: t < hit - 0.4 ? 'neutral' : 'shock', mouth: t > hit - 0.4 ? 0.8 : 0 });
        if (t < hit) { const w = walkPath(t, KY); guy(you, t, 'city', null, null, { walk: w, expr: 'happy', at: phoneP.position, headPitch: 0.22, pose: 'hold' });
          holdIn(you, phoneP, 1, { f: 0.42, r: 0.16, dy: -0.42, rx: -0.75, toFace: true }); spr('glow', phoneP.position.clone().add(V(0, 0.02, 0)), 0.12, { add: true, col: '#bfe0ff', op: 0.6 }); }
        else { const F = FLY(t); guy(you, t, 'city', F.x, F.z, { y: F.y, yaw: 0.2, expr: 'dizzy', pose: 'flail', flail: 1 }); you.root.rotation.order = 'YXZ'; you.root.rotation.x = -F.u * 2.6; you.root.rotation.z = F.u * 0.8;
          const H = headW(you); stars(H, t, 5, 0.5, 0.2); const a = t - hit;
          if (a < 0.45) { spr('impact', W3('city', 0.5, 1.4, 1.6), 1.6 * (1 - a * 2), { rot: a * 3 }); spr(fx.word('¡BAM!'), W3('city', 0.2, 2.7, 1.9), 1.1 * sstep(0, 0.08, a) * (1 - sstep(0.35, 0.45, a)), { rot: -0.12 }); }
          c.shake = 0.05 * (1 - sstep(hit, hit + 0.45, t)); c.flash = 0.35 * (1 - sstep(hit, hit + 0.12, t)); }
        if (t > ta - 0.4 && t < hit) spr(fx.word('¡MOC!', { bg: '#ffe0a0' }), W3('city', bx + 6.6, 3.2, C.busZ + 0.2), 0.9 * pulse(t, ta - 0.4, hit, 0.1), { rot: 0.1 });
        guy(vecina, t, 'city', -3.2, 6.3, { y: Y0, yaw: PI, expr: t < hit ? 'neutral' : 'shock', at: t < hit ? undefined : headW(you), react: [[hit + 0.05, 'take']] });
        city.lights('g', 'r'); c.focus = t < 10.55 ? headW(you) : t < 11.15 ? phoneP.position : t < hit ? W3('city', 0.4, 1.4, 1.0) : headW(you); } },
    // you get up without a scratch: the driver and the passers-by open-mouthed
    bus2: { set: 'city', cap: 0.82,
      cam: S.cams('city', [S.follow(() => headW(you).sub(O.city).toArray(), { d: 3.4, yaw: 1.05, pitch: -0.08, sy: 0.5, sx: 0.45, fov: 46 })]),
      act(c) { const t = c.t, tl0 = c.word('levantas'), tr = c.word('rasguño'), k = sstep(tl0, tl0 + 0.55, t);
        IK.busAt(bus, busX(t), t, { z: C.busZ, v: 0 });
        guy(you, t, 'city', LIE[0], LIE[1], { y: 0.3 * (1 - k), yaw: -PI / 2 + 1.25 * k, expr: t < tl0 + 0.3 ? 'dizzy' : t < tr ? 'neutral' : 'happy', at: t < tr - 0.2 ? undefined : 'cam', pose: t < tr ? 'idle' : 'present', react: [[tr - 0.1, 'nod']] });
        you.root.rotation.order = 'YXZ'; you.root.rotation.x = -(1 - k) * PI / 2;
        if (t < tl0 + 0.4) stars(headW(you), t, 4, 0.45, 0.16);
        const pat = pulse(t, tl0 + 0.55, tr - 0.05, 0.08); if (pat > 0) { const s = Math.sin(t * 22) > 0 ? -1 : 1; reach(you, s, front(you, 0.32, s * -0.2, -0.95)); dust(front(you, 0.3, 0, -1.0), t, tl0 + 0.6, 6, 0.3, '#c8b8a0'); }
        if (t > tr) { spr('check', headW(you).add(V(0.45, 0.55, 0.2)), 0.3 * sstep(tr, tr + 0.15, t)); sparkles(headW(you).add(V(0, -0.8, 0)), t, 6, 0.6); }
        guy(driver, t, 'city', busX(t) + 4.75, C.busZ - 0.7, { y: 0.75, yaw: PI / 2, sit: 1, expr: 'shock', mouth: 0.9, at: headW(you) }); handsToFace(driver, sstep(tl0, tl0 + 0.4, t));
        guy(vecina, t, 'city', 6.6, -6.1, { y: Y0, face: LIE, expr: 'shock', mouth: 0.7, pose: 'open' }); guy(nino, t, 'city', 7.9, -5.9, { y: Y0, face: LIE, expr: 'shock', pose: 'point', react: [[tl0 + 0.2, 'take']] }); guy(vecino, t, 'city', 10.8, -6.4, { y: Y0, face: LIE, expr: 'shock', pose: 'facepalm' });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- the hospital: four doctors round you on the exam bed
    hosp: { set: 'hosp', cap: 0.8,
      cam: S.shot('hosp', S.orbit([-3.5, 1.25, -0.35], { r: 175, yaw: -0.62, pitch: 0.24, sy: 0.5, fov: 50 }, 0.5, { ease: 'io' })),
      act(c) { const t = c.t, td = c.word('todo'), F = [-3.6, -0.42];
        guy(doc3, t, 'hosp', -2.75, -0.95, { face: F, expr: 'neutral', at: W3('hosp', -3.6, 1.3, -0.2), pose: 'idle' });
        const pl = front(you, 0.3, 0.12, 0.06); reach(doc3, -1, pl); spr('glow', handOf(doc3, -1), 0.14, { add: true, col: '#e8f4ff' });
        guy(doc1, t, 'hosp', -2.35, -1.55, { face: F, expr: 'neutral', at: W3('hosp', -3.6, 1.3, -0.4), mouth: 'babble' }); holdIn(doc1, clipP, 1, { f: 0.4, r: 0.16, dy: -0.55, rx: -0.9 });
        guy(doc2, t, 'hosp', -4.45, -1.6, { face: F, expr: 'happy', at: W3('hosp', -3.6, 1.3, -0.4), react: [[15.2, 'nod']] }); holdIn(doc2, hsyr, -1, { f: 0.42, r: 0.24, dy: -0.22, rx: PI / 2 });
        guy(doc4, t, 'hosp', -3.6, -2.2, { face: F, expr: 'happy', at: W3('hosp', -3.6, 1.3, -0.4), pose: 'think' }); holdIn(doc4, noteP[0], 1, { f: 0.36, r: 0.18, dy: -0.6, rx: -0.6 });
        guy(you, t, 'hosp', F[0], F[1], { y: P.seatY(you, 0.8), sit: 1, yaw: 0.15, expr: [[0, 'neutral'], [td - 0.15, 'happy']], at: [[0, pl], [td - 0.25, 'cam']], pose: [[0, 'idle'], [td - 0.1, 'shrug', { dur: 0.3 }]], react: [[td + 0.15, 'nod']] });
        c.focus = headW(you); } },
    // blood tests, X-rays, the scanner (three inserts on the words)
    hosp2: { set: 'hosp', cap: 0.8,
      cam: S.cams('hosp', [{ t1: 'rayos', ...S.move(S.aimFrom([-1.72, 1.2, -0.45], [-2.05, 0.99, -1.2], { fov: 46, sy: 0.44 }), S.aimFrom([-1.85, 1.15, -0.62], [-2.05, 0.99, -1.2], { fov: 46, sy: 0.44 }), { ease: 'io' }) },
        { t1: 'escáner', cut: true, ...S.move(S.aimFrom([1.9, 1.5, 0.2], [1.45, 1.75, -3.7], { fov: 46, sy: 0.42 }), S.aimFrom([1.8, 1.55, -0.3], [1.45, 1.78, -3.75], { fov: 46, sy: 0.42 }), { ease: 'io' }) },
        { cut: true, ...S.move(S.aimFrom([2.25, 1.05, 1.35], [3.55, 1.25, -0.6], { fov: 46, sy: 0.48 }), S.aimFrom([2.65, 1.1, 1.45], [4.0, 1.3, -0.6], { fov: 46, sy: 0.48 }), { ease: 'io' }) }]),
      act(c) { const t = c.t, tr = c.word('rayos'), te = c.word('escáner');
        if (t < tr) { tubes.forEach((f, i) => { const k = sstep(16.45 + i * 0.11, 16.78 + i * 0.11, t); f.scale.y = Math.max(0.03, k); f.position.y = -0.01 - 0.07 * (1 - k);
            if (k > 0.05 && k < 0.98) spr('gold', f.getWorldPosition(V()).add(V(0, 0.07 * k - 0.03, 0.025)), 0.03, { add: true, rot: t * 4 + i }); });
          const sx = HB[0] + 1.37 + Math.min(5, Math.floor((t - 16.45) / 0.11)) * 0.07; place(hsyr, W3('hosp', sx, 1.2, HB[1] - 0.6), 0, { rx: PI / 2 });
          spr('drop', W3('hosp', sx, 1.11 - ((t * 3) % 1) * 0.06, HB[1] - 0.6), 0.022, { col: '#c8102a' });
          guy(doc2, t, 'hosp', HB[0] + 1.75, HB[1] - 1.25, { face: [HB[0] + 1.55, HB[1] - 0.6], expr: 'neutral', at: W3('hosp', sx, 1.05, HB[1] - 0.6), lean: 0.2 }); reach(doc2, -1, W3('hosp', sx, 1.27, HB[1] - 0.6));
          c.focus = W3('hosp', -2.05, 1.0, -1.2); }
        else if (t < te) { const on = sstep(tr, tr + 0.06, t) * (t < tr + 0.22 ? (Math.sin(t * 95) > 0 ? 1 : 0.35) : 1); xrGlow.color.set('#ffffff').multiplyScalar(0.15 + 1.05 * on);
          guy(doc1, t, 'hosp', 1.85, -3.2, { face: [2.6, -1.4], expr: [[0, 'neutral'], [tr + 0.38, 'shock']], at: [[0, W3('hosp', 0.9, 1.85, -3.92)], [tr + 0.42, 'cam']], pose: [[0, 'idle'], [tr + 0.05, 'point', { dur: 0.25 }]], react: [[tr + 0.42, 'take']], mouth: t > tr + 0.42 ? 0.6 : 0 });
          reach(doc1, -1, W3('hosp', 1.12, 1.95, -3.75));
          if (t > tr + 0.1) sparkles(W3('hosp', 0.9, 1.75, -3.82), t, 10, 0.42, '#ffe08a', 0.07);
          c.focus = W3('hosp', 0.95, 1.75, -3.9); }
        else { const k = sstep(te, te + 0.85, t), tb = scanner.userData.table; tb.position.x = 1.0 * k; const x0 = CT[0] - 2.35 + 1.0 * k;
          guy(you, t, 'hosp', x0, CT[1], { y: 1.13, yaw: -PI / 2, expr: 'smirk', headYaw: -0.5, at: 'cam' }); you.root.rotation.order = 'YXZ'; you.root.rotation.x = -PI / 2;
          const inn = scanner.userData.inner; inn.material.color.set('#5ac8ff').multiplyScalar(1.4 + 0.8 * Math.sin(t * 18));
          const R = W3('hosp', CT[0] + 0.36, 1.2, CT[1]); spr('ring', R, 1.3 + 0.08 * Math.sin(t * 20), { add: true, op: 0.45, col: '#5ac8ff', rot: t * 4 });
          spr('glow', W3('hosp', CT[0] - 0.1, 1.2 + 0.4 * Math.sin(t * 9), CT[1] + 0.3), 0.22, { add: true, col: '#7ad8ff' });
          c.focus = headW(you); } } },
    // the doctors read the results... and go speechless
    hosp3: { set: 'hosp', cap: 0.82,
      cam: S.cams('hosp', [{ t1: T.mudos, ...S.move(S.aim([0.75, 1.5, -2.25], { d: 7.0, yaw: 0.05, pitch: 0.03, sy: 0.47, fov: 42 }), S.aim([0.75, 1.5, -2.25], { d: 6.3, yaw: 0.03, pitch: 0.03, sy: 0.47, fov: 42 }), { ease: 'lin' }) },
        { t1: T.mudos + 0.28, ...S.move(S.aim([0.75, 1.5, -2.25], { d: 6.3, yaw: 0.03, pitch: 0.03, sy: 0.47, fov: 42 }), S.aim([0.75, 1.55, -2.25], { d: 4.1, yaw: 0.0, pitch: 0.02, sy: 0.46, fov: 42 }), { ease: 'out' }) },
        S.move(S.aim([0.75, 1.55, -2.25], { d: 4.1, yaw: 0.0, pitch: 0.02, sy: 0.46, fov: 42 }), S.aim([0.75, 1.55, -2.25], { d: 3.85, yaw: -0.03, pitch: 0.02, sy: 0.46, fov: 42 }), { ease: 'lin' })]),
      act(c) { const t = c.t, tm = c.word('mudos'), sh = sstep(tm - 0.05, tm + 0.15, t), drop = clamp01((t - tm - 0.05) / 0.45);
        const pose = (d, x, z, o) => guy(d, t, 'hosp', x, z, { yaw: o.yaw ?? 0, expr: t < tm ? o.e0 : 'shock', at: t < tm ? o.at0 : 'cam', headPitch: t < tm ? 0.32 : -0.05, mouth: t < tm ? o.m0 ?? 0 : 0.75, react: [[tm, 'take', { dur: 2 }]], pose: t < tm ? o.p0 || 'idle' : 'open' });
        pose(doc1, -0.25, -2.2, { e0: 'neutral', at0: W3('hosp', 0.75, 0.9, -1.8), yaw: 0.3, m0: 'babble' });
        pose(doc2, 0.75, -2.45, { e0: 'neutral', at0: W3('hosp', 0.75, 0.9, -1.8) });
        pose(doc3, 1.75, -2.2, { e0: 'neutral', at0: W3('hosp', 0.75, 0.9, -1.8), yaw: -0.3, p0: 'think' });
        if (t < tm) holdBoth(doc2, clipP, { f: 0.38, dy: -0.62, rx: -0.9 });
        else { const H = front(doc2, 0.38, 0, -0.62); place(clipP, H.add(V(0.05 * drop, -Math.min(H.y - O.hosp.y - 0.02, 4.9 * (t - tm - 0.05) ** 2), 0.12 * drop)), 0, { rx: -0.9 - 0.7 * drop }); }
        papers.forEach((pa, i) => { const a = Math.max(0, t - tm - 0.1 - i * 0.04), H = W3('hosp', -0.05 + i * 0.12, 1.05, -1.95);
          place(pa, H.add(V(Math.sin(a * 3 + i) * 0.3 * a, -Math.min(1.03, 0.9 * a), 0.3 * a)), i, { rx: -PI / 2 + Math.sin(a * 6 + i) * 0.8 * Math.min(1, a * 3), rz: a * 2 }); });
        if (t < tm) holdIn(doc1, papers[0], 1, { f: 0.36, r: 0.15, dy: -0.6, rx: -1.1 });
        if (t > tm + 0.4) for (const [d, k] of [[doc1, 0], [doc2, 1], [doc3, 2]]) spr(fx.word('...', { bg: '#ffffff', fg: '#111111' }), headW(d).add(V(0.15, 0.6, 0)), 0.42 * sstep(tm + 0.4 + k * 0.12, tm + 0.55 + k * 0.12, t), { rot: 0.1 - 0.1 * k });
        void sh; c.focus = headW(doc2); } },
    // ---------------------------------------------------------------- cells: the microscope (match cut on the lens) and 330,000 million new cells a day
    cells: { set: (c) => (c.t < T.fab ? 'hosp' : 'micro'), cap: 0.8,
      cam: S.cams('hosp', [{ t1: T.fab - 0.5, ...S.move(S.aim([-1.05, 1.5, -2.9], { d: 3.7, yaw: 1.75, pitch: 0.05, sy: 0.48, fov: 44 }), S.aim([-1.05, 1.45, -2.95], { d: 3.2, yaw: 1.45, pitch: 0.08, sy: 0.48, fov: 44 }), { ease: 'io' }) },
        { t1: T.fab, cut: true, ...S.move(S.aimFrom([-0.45, 1.75, -2.8], [-0.9, 1.14, -3.42], { fov: 40, sy: 0.5 }), S.aimFrom([-0.8, 1.28, -3.25], [-0.9, 1.14, -3.42], { fov: 40, sy: 0.5 }), { ease: 'in' }) },
        { set: 'micro', cut: true, ...S.orbit([0, 0.2, -6], { d: 8.5, yaw: -0.25, pitch: 0.06, sy: 0.5, fov: 46 }, 0.45, { ease: 'io' }) }]),
      act(c) { const t = c.t;
        if (t < T.fab) { const tc = c.word('cuerpo');
          const up = sstep(tc - 0.35, tc + 0.1, t);
          guy(you, t, 'hosp', -1.25, -2.6, { yaw: PI - 1.05 * up, lean: 0.22 * (1 - up), headPitch: 0.24 * (1 - up), expr: [[0, 'neutral'], [tc - 0.1, 'happy']], at: t < tc - 0.2 ? undefined : 'cam', pose: [[0, 'idle'], [tc - 0.1, 'present', { dur: 0.3 }]], react: [[tc + 0.1, 'nod']] });
          if (up < 0.5) { reach(you, 1, W3('hosp', -0.8, 1.13, -3.3)); reach(you, -1, W3('hosp', -1.0, 1.13, -3.3)); }
          if (t > T.fab - 0.35) spr('glow', W3('hosp', -0.9, 1.15, -3.4), 0.5 * sstep(T.fab - 0.35, T.fab, t), { add: true, col: '#bff0ff' });
          c.focus = t < T.fab - 0.5 ? headW(you) : W3('hosp', -0.9, 1.15, -3.42); }
        else { bgCells.forEach((cc) => { cc.visible = true; }); cellsDivide(bgCells, t, { per: 1.25, face: 'happy' });
          const a = t - T.fab; if (a < 0.5) spr('glow', W3('micro', 0, 0.2, -1), 8 * (1 - a * 2), { add: true, op: 1 - a * 2, col: '#d8f8ff' });
          c.focus = W3('micro', 0, 0.2, -6); } } },
    // a normal cell can only divide about 50 times (it tires with every division)
    cells2: { set: 'micro', cap: 0.8,
      cam: S.shot('micro', S.orbit([0, 0, 0], { d: 5.2, yaw: -0.3, pitch: 0.05, sy: 0.53, fov: 42 }, 0.5, { ease: 'io' })),
      act(c) { const t = c.t, D = [c.word('normal'), c.word('dividirse'), c.word('50'), c.word('veces'), c.word('veces') + 0.35];
        bgCells.forEach((cc) => { cc.visible = true; cc.userData.set(0, 'neutral'); });
        normCell.visible = true; normCell.position.set(0, 0, 0); normCell.scale.setScalar(1.15);
        let n = 0, k = 0, axis = 0.3; for (let i = 0; i < D.length; i++) { if (t > D[i] + 0.42) n = i + 1; else if (t > D[i]) { k = (t - D[i]) / 0.42; axis = 0.3 + i * 1.1; } }
        const face = n < 1 ? 'happy' : n < 3 ? 'neutral' : 'tired'; normCell.userData.set(k, face, axis); IK.grey(normCell, n * 0.14);
        normKids.forEach((kd, i) => { if (n <= i) { kd.visible = false; return; } const a = t - D[i] - 0.42, ax = 0.3 + i * 1.1, dir = V(Math.cos(ax), Math.sin(ax), -0.6).normalize();
          kd.visible = true; kd.position.copy(dir.multiplyScalar(0.55 + 1.4 * a)); kd.scale.setScalar(0.95); kd.userData.set(0, 'happy'); IK.grey(kd, 0); });
        if (k > 0.85) spr('spark', W3('micro', 0, 0.75, 0.3), 0.5, { add: true });
        c.focus = W3('micro', 0, 0, 0); } },
    // then it runs out
    cells3: { set: 'micro', cap: 0.8,
      cam: S.shot('micro', S.push(null, S.aim([0, -0.1, 0], { d: 4.2, yaw: 0.05, pitch: 0.12, sy: 0.5, fov: 42 }), 0.78, { ease: 'io' })),
      act(c) { const t = c.t, ta = c.word('agota'), k = sstep(ta - 0.1, ta + 0.5, t);
        bgCells.forEach((cc) => { cc.visible = true; cc.userData.set(0, 'neutral'); });
        normCell.visible = true; normCell.position.set(0, -0.35 * k, 0); normCell.scale.set(1.15 * (1 + 0.06 * k), 1.15 * (1 - 0.2 * k), 1.15 * (1 + 0.06 * k));
        normCell.userData.set(0, t < ta ? 'tired' : 'dead'); IK.grey(normCell, 0.5 + 0.5 * k);
        if (t > ta) { spr('smoke', W3('micro', 0, 0.9 + 0.5 * (t - ta), 0.2), 0.5 + 0.4 * (t - ta), { op: 0.5 * (1 - sstep(ta, ta + 0.8, t)), col: '#9a9a9a' }); }
        if (t < ta) spr('sweat', W3('micro', 0.55, 0.55, 0.5), 0.22, { rot: 0.4 });
        c.focus = W3('micro', 0, 0, 0); } },
    // yours have no limit: your cells (red, with your hair) divide and divide
    cells4: { set: 'micro', cap: 0.8,
      cam: S.shot('micro', S.pull(null, S.aim([0, 0.1, 0], { d: 3.0, yaw: -0.1, pitch: 0.05, sy: 0.52, fov: 44 }), 2.3, { ease: 'io' })),
      act(c) { const t = c.t, tl0 = c.word('tuyas');
        bgCells.forEach((cc) => { cc.visible = true; cc.userData.set(0, 'happy'); });
        const nv = 1 + Math.floor(sstep(tl0 + 0.2, 33.6, t) * 8.99);
        yourCells.forEach((cc, i) => { if (i >= nv) { cc.visible = false; return; } const a = i * 2.4, r = i ? 0.75 + 0.42 * Math.sqrt(i) : 0, pop = sstep(0, 0.25, t - (tl0 + 0.2 + i * 0.19));
          cc.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.75, -0.3 * (i % 3)); cc.scale.setScalar((i ? 1.0 : 1.25) * (i ? pop : 1)); });
        cellsDivide(yourCells.slice(0, nv), t, { per: 0.95, face: 'happy', col: '#ffe08a' });
        for (let i = 0; i < 10; i++) { const u = ((t * 0.6 + hash(i, 8)) % 1); spr('gold', W3('micro', (hash(i, 3) - 0.5) * 4, -1.5 + 3 * u, 0.6), 0.1 * Math.sin(PI * u), { add: true, rot: t + i }); }
        c.focus = W3('micro', 0, 0, 0); } },
    // ---------------------------------------------------------------- the immortal jellyfish: the reef, a crane down through the light shafts
    jelly: { set: 'sea', cap: 0.78,
      cam: S.shot('sea', S.move(S.aimFrom([0.9, 7.5, 6.5], [-0.6, 2.2, -4.0], { fov: 50, sy: 0.5 }), S.aimFrom([0.15, 1.55, 2.4], [-0.6, 1.15, -1.2], { fov: 46, sy: 0.5 }), { ease: 'io' })),
      act(c) { const t = c.t, tp = c.word('parecido');
        fish.forEach((f, i) => { const u = t - 34.11; f.visible = true; f.position.set(-7 + 2.4 * u + i * 2.6 - (i % 2) * 6, 1.6 + i * 0.7 + 0.2 * Math.sin(t * 2 + i), -2.5 - i * 1.1); f.rotation.set(0, i % 2 ? PI : 0, 0.08 * Math.sin(t * 3 + i)); if (i % 2) f.position.x = 8 - 2.2 * u - i * 1.5; f.scale.setScalar(0.35 + 0.1 * (i % 3)); f.userData.tail.rotation.y = 0.45 * Math.sin(t * 11 + i); });
        jelly.position.set(-0.75, 1.22 + 0.04 * Math.sin(t * 2.1), -1.2); jellyAt(t, { op: sstep(34.6, 35.4, t) });
        if (t > tp) spr('glow', jelly.getWorldPosition(V()).add(V(0, 0.02, 0)), 0.6 * sstep(tp, tp + 0.4, t), { add: true, col: '#e0b0ff' });
        light(W3('sea', -0.75, 1.35, -0.9), '#d0a0ff', 1.2, 3);
        c.focus = W3('sea', -0.75, 1.2, -1.2); } },
    // the immortal jellyfish: a close-up, then the pull-back to the ruler (under half a centimetre)
    jelly2: { set: 'sea', cap: 0.82,
      cam: S.cams('sea', [{ t1: T.mide - 0.1, ...S.orbit([-0.75, 1.15, -1.2], { d: 0.95, yaw: -0.25, pitch: 0.08, sy: 0.46, fov: 40 }, 0.35, { ease: 'io' }) },
        S.move(S.aim([-0.75, 1.15, -1.2], { d: 0.95, yaw: 0.1, pitch: 0.08, sy: 0.46, fov: 40 }), S.aimFrom([-0.55, 1.55, 0.12], [-0.55, 1.0, -1.2], { fov: 42, sy: 0.5 }), { ease: 'io' })]),
      act(c) { const t = c.t, ti = c.word('inmortal');
        jelly.position.set(-0.75, 1.2 + 0.03 * Math.sin(t * 2.1), -1.2); jellyAt(t, {});
        const J = jelly.getWorldPosition(V()); light(J.clone().add(V(0, 0.2, 0.4)), '#d0a0ff', 1.4, 3);
        if (t > ti) { const u = clamp01((t - ti) / 0.8); spr('ring', J, 0.2 + 0.7 * u, { add: true, op: (1 - u) * 0.8, col: '#ffd060' }); sparkles(J, t, 10, 0.25, '#ffe08a', 0.05); }
        fish.forEach((f, i) => { f.visible = i < 2; f.position.set(1.5 - 0.5 * (t - 36.5) - i * 1.5, 1.6 + i * 0.5, -3 - i); f.rotation.set(0, PI, 0); f.scale.setScalar(0.3); f.userData.tail.rotation.y = 0.45 * Math.sin(t * 11 + i); });
        c.focus = J; } },
    // when it grows old or gets hurt...
    jelly3: { set: 'sea', cap: 0.82,
      cam: S.shot('sea', S.handheld(S.move(S.aim([-0.75, 1.1, -1.2], { d: 1.15, yaw: -0.5, pitch: 0.04, sy: 0.47, fov: 40 }), S.aim([-0.75, 1.08, -1.2], { d: 1.0, yaw: -0.38, pitch: 0.06, sy: 0.47, fov: 40 }), { ease: 'io' }), 'calm', 5)),
      act(c) { const t = c.t, tv = c.word('vieja'), th = c.word('hiere'), old = sstep(tv - 0.05, tv + 0.45, t) * (1 - 0.3 * sstep(th, th + 0.3, t));
        jelly.position.set(-0.75, 1.2 - 0.06 * old, -1.2); jellyAt(t, { old, cut: th + 0.06 });
        const J = jelly.getWorldPosition(V());
        if (t > tv && t < th) spr('zzz', J.clone().add(V(0.15, 0.2, 0)), 0.12 * sstep(tv + 0.2, tv + 0.4, t), { rot: 0.2 });
        // the nibbler darts in, bites a tentacle, flees
        const a = t - (th - 0.35), x = a < 0.4 ? lerp(0.6, 0.06, smooth(a / 0.4)) : lerp(0.06, 0.9, smooth((a - 0.4) / 0.5));
        nibbler.visible = a > 0 && a < 1.0; nibbler.position.set(J.x - O.sea.x + x, J.y - O.sea.y - 0.16, J.z - O.sea.z + 0.06); nibbler.rotation.set(0, a < 0.4 ? PI : 0, 0); nibbler.userData.tail.rotation.y = 0.6 * Math.sin(t * 22);
        if (t > th + 0.03 && t < th + 0.35) { spr('impact', J.clone().add(V(0.05, -0.16, 0.06)), 0.16 * (1 - (t - th) * 3), { rot: t * 4 }); spr(fx.word('¡ÑAM!'), J.clone().add(V(0.2, 0.05, 0.1)), 0.2, { rot: -0.2 }); }
        if (t > th + 0.06) { const u = t - th - 0.06; spr('glow', J.clone().add(V(0.05 + 0.05 * u, -0.2 - 0.12 * u, 0.06)), 0.05, { add: true, col: '#ffe0ff', op: 1 - sstep(0.4, 1, u) }); }
        light(J.clone().add(V(0, 0.2, 0.4)), '#d0a0ff', 1.2 * (1 - 0.6 * old), 3);
        c.focus = J; } },
    // ...it turns young again (rewind into a polyp) and starts over (baby jellies bud off)
    jelly4: { set: 'sea', cap: 0.82,
      cam: S.shot('sea', S.move(S.aim([-0.75, 1.0, -1.45], { d: 1.15, yaw: 0.1, pitch: 0.1, sy: 0.5, fov: 42 }), S.aim([-0.75, 1.22, -1.45], { d: 1.55, yaw: 0.28, pitch: 0.02, sy: 0.55, fov: 42 }), { ease: 'io' })),
      act(c) { const t = c.t, tj = c.word('joven'), te = c.word('empieza'), r = sstep(42.15, 42.75, t);
        c.chroma = 0.012 * pulse(t, 42.15, 42.8, 0.15);
        jelly.position.set(-0.75, lerp(1.14, 0.95, r), lerp(-1.2, -1.5, r)); jellyAt(t * (1 - 2 * pulse(t, 42.15, 42.75, 0.1)), { old: 0.7 * (1 - r), s: lerp(1, 0.2, r), op: 1 - sstep(42.6, 42.8, t) });
        const pg = sstep(42.55, 43.2, t); polyp.visible = pg > 0.01; polyp.position.set(-0.75, 0.86, -1.55); polyp.scale.setScalar(1.3 * pg); polyp.rotation.z = 0.08 * Math.sin(t * 2.4);
        if (t > tj - 0.1 && t < tj + 0.6) sparkles(W3('sea', -0.75, 1.1, -1.5), t, 8, 0.2, '#ffe08a', 0.045);
        babies.forEach((b, i) => { const a = t - (te + i * 0.22); b.visible = a > 0; if (!b.visible) return; const s = 0.35 * sstep(0, 0.3, a), ph = Math.sin(t * 5 + i);
          b.position.set(-0.75 + (i - 1) * 0.12 * Math.min(1, a), 1.25 + 0.28 * a + 0.02 * ph, -1.55 + 0.05 * i); b.scale.set(s * (1 + 0.1 * ph), s * (1 - 0.12 * ph), s * (1 + 0.1 * ph)); });
        if (t > te && t < te + 0.25) spr('spark', W3('sea', -0.75, 1.28, -1.55), 0.2, { add: true });
        light(W3('sea', -0.75, 1.3, -1.1), '#d0a0ff', 1.0, 3);
        c.focus = W3('sea', -0.75, 1.15, -1.55); } },
    // ---------------------------------------------------------------- the Greenland shark: 400 years under the ice
    shark: { set: 'arctic', cap: 0.82,
      cam: S.shot('arctic', S.follow((t) => [-4.6 + 0.5 * (t - 44.87) + 2.2, 2.6, 0], { d: 9.5, yaw: 0.95, pitch: -0.12, sy: 0.52, fov: 44 })),
      act(c) { const t = c.t, x = -4.6 + 0.5 * (t - 44.87);
        shark.position.set(x, 2.5 + 0.15 * Math.sin(t * 0.7), 0); shark.rotation.set(0.03 * Math.sin(t * 0.9), 0.06 * Math.sin(t * 0.6), 0.02 * Math.sin(t * 0.8)); shark.userData.tail.rotation.y = 0.3 * Math.sin(t * 1.5); light(W3('arctic', x + 2.2, 4.6, 2.2), '#cfeaff', 9, 9);
        c.focus = W3('arctic', x + 2.4, 2.6, 0); } },
    // ---------------------------------------------------------------- the bristlecone pine (California): dawn arc
    pine: { set: 'pine', cap: 0.8,
      cam: S.shot('pine', S.orbit([0.9, 2.9, 0], { d: 13, yaw: 0.12, pitch: -0.04, sy: 0.5, fov: 44 }, 0.6, { ease: 'io' })),
      act(c) { const t = c.t; sunAt('pine', -40, 10, -300, 26, '#ffa060', '#ffe6b0');
        for (let i = 0; i < 6; i++) { const u = ((t * 0.12 + hash(i, 4)) % 1); spr('dust', W3('pine', (hash(i, 1) - 0.5) * 8, 0.5 + 4 * u, (hash(i, 2) - 0.5) * 6), 0.2, { op: 0.35 * Math.sin(PI * u), col: '#ffe0b0' }); }
        c.focus = W3('pine', 0.9, 2.9, 0); } },
    // ...but even they end up dying: the needles fall, the pine greys out, the sky goes dark
    pine2: { set: 'pine', cap: 0.8,
      cam: S.shot('pine', S.push(null, S.aim([1.0, 3.2, 0], { d: 11, yaw: 0.95, pitch: -0.12, sy: 0.48, fov: 44 }), 0.78, { ease: 'io' })),
      act(c) { const t = c.t, tm = c.word('muriendo'), k = sstep(51.3, tm + 0.3, t);
        IK.timelapse(sky, lerp(0.8, 0.98, k), { storm: 0.55 * k }); pineGrey = 1; IK.grey(pine, k);
        pineNeedles.forEach((n, i) => { const kk = sstep(51.4 + i * 0.18, 52.2 + i * 0.18, t); IK.dissolve(fx, n, kk, t, { n: 10, col: '#c8b890', kind: 'dust', size: 0.25 }); });
        for (let i = 0; i < 14; i++) { const a = t - 51.5 - i * 0.07; if (a < 0) continue; const u = a % 1.6; spr('dust', W3('pine', 1.5 + (hash(i, 1) - 0.5) * 3, 5 - 3.2 * u, (hash(i, 2) - 0.5) * 2 + 0.6 * u), 0.12, { col: '#6a7a4a', op: 1 - u / 1.6, rot: a * 3 }); }
        sunAt('pine', -40, lerp(10, -6, k), -300, 26, '#ff8050', '#ffd0a0');
        c.focus = W3('pine', 1.0, 3.2, 0); } },
    // ---------------------------------------------------------------- «Tú, no.»: back in the street, low angle, the finger wag
    you: { set: 'city', cap: 0.8,
      cam: S.shot('city', S.push(null, S.aim(HD(-10.3, -6.3, Y0), { size: 'mcu', yaw: -0.7, pitch: -0.24, sy: 0.47, sx: 0.45, fov: 40 }), 0.86, { ease: 'io' })),
      act(c) { const t = c.t, tn = c.word('no');
        guy(you, t, 'city', -10.3, -6.3, { y: Y0, yaw: -0.55, expr: [[0, 'neutral'], [53.35, 'smirk']], at: 'cam', pose: [[0, 'pocket'], [tn - 0.25, 'idle']], react: [[tn, 'shake', { dur: 0.7 }]] });
        const k = sstep(tn - 0.3, tn - 0.05, t) * (1 - sstep(tn + 0.75, tn + 0.95, t)); if (k > 0) { const P1 = front(you, 0.32, 0.4 + 0.07 * Math.sin((t - tn) * 18), -0.02); reach(you, -1, P1, { toFace: true }); }
        IK.glow(you, 0.18 + 0.15 * Math.sin(t * 3)); sparkles(headW(you), t, 6, 0.55, '#ffe08a', 0.08);
        city.lights('r', 'g'); c.focus = headW(you); } },
    // ---------------------------------------------------------------- the news: the anchor (MS, off-centre), whip to the graphic on «noticias»
    news: { set: 'studio', cap: 0.8,
      cam: (() => { const NA = S.push(HD(-1.25, -2.45, 0), { size: 'ms', yaw: 0.3, pitch: 0.02, sy: 0.5, sx: 0.4, fov: 44 }, 0.88, { ease: 'io' }), GR = S.aimFrom([2.3, 1.9, 1.7], [0.85, 2.3, -4.3], { fov: 46, sy: 0.5 });
        return S.cams('studio', [{ t1: 55.5, ...NA }, { t1: 55.8, ...S.whip({ pos: NA.to, look: NA.lookTo, fov: NA.fovTo, meta: NA.meta }, GR) }, S.move(GR, S.aimFrom([1.9, 1.95, 1.1], [0.75, 2.3, -4.3], { fov: 46, sy: 0.5 }), { ease: 'out' })]); })(),
      act(c) { const t = c.t, tn = c.word('noticias'), on = t > tn;
        scr.draw(on ? 'a1' : 'a0', scrDraw(on ? 1 : 0));
        guy(anchor, t, 'studio', -1.25, -2.45, { yaw: 0.25, expr: on ? 'shock' : 'happy', at: on ? W3('studio', 1.5, 2.6, -4.3) : 'cam', mouth: 'babble', pose: on ? 'present' : [[0, 'talk'], [54.95, 'open', { dur: 0.3 }], [55.3, 'talk', { dur: 0.3 }]], react: [[tn + 0.05, 'take']], headRoll: 0.08 * Math.sin(t * 2.3) });
        if (on) { const a = t - tn; c.flash = 0.25 * (1 - sstep(0, 0.15, a)); spr('ring', W3('studio', 1.7, 2.9, -4.2), 1 + 3 * a, { add: true, op: 0.7 * (1 - sstep(0, 0.6, a)), col: '#ffd43b' }); }
        c.focus = on ? W3('studio', 1.3, 2.6, -4.3) : headW(anchor); } },
    // the scientists queue at your door to study you: your POV from the doorway (the queue waves), then the magnifier in your face
    news2: { set: 'city', cap: 0.8,
      cam: S.cams('city', [{ t1: 57.7, ...S.move(S.aimFrom([PORT.x + 0.05, 1.72, C.facade - 0.3], [PORT.x + 2.52, 1.5, C.facade - 2.77], { fov: 58, sy: 0.48 }), S.aimFrom([PORT.x + 0.1, 1.7, C.facade - 0.45], [PORT.x + 2.45, 1.52, C.facade - 2.85], { fov: 56, sy: 0.48 }), { ease: 'io' }) },
        { cut: true, ...S.move(S.aimFrom([PORT.x - 1.78, 1.55, C.facade - 3.37], [PORT.x + 0.05, 1.72, C.facade - 0.5], { fov: 46, sy: 0.47, sx: 0.6 }), S.aimFrom([PORT.x - 1.55, 1.6, C.facade - 3.1], [PORT.x + 0.05, 1.74, C.facade - 0.5], { fov: 46, sy: 0.47, sx: 0.6 }), { ease: 'out' }) }]),
      act(c) { const t = c.t, ts = c.word('estudiarte'), od = sstep(56.5, 56.9, t), Z = C.facade, pov = t < 57.7;
        portal.userData.leaf.rotation.y = 1.5;
        if (!pov) guy(you, t, 'city', PORT.x + 0.05, Z - 0.5, { y: Y0, yaw: PI - 0.5, expr: t < ts ? 'neutral' : t < ts + 0.6 ? 'shock' : 'smirk', at: t < ts ? headW(sci[1]) : magP.position, lean: -0.18 * sstep(ts, ts + 0.2, t), react: [[ts + 0.05, 'take']] });
        if (pov) c.flash = 0.18 * (1 - sstep(56.39, 56.55, t)); // the door swings open on the bright street
        const pr = [magP, syrP[0], noteP[0], syrP[1], clipP, noteP[1], syrP[2]];
        sci.forEach((d, i) => { const x = PORT.x + 1.2 + i * 0.8, z = Z - 1.9 - 0.12 * i, k = i === 0 ? sstep(ts - 0.15, ts + 0.1, t) : 0;
          guy(d, t, 'city', x - 0.3 * k, z + 0.35 * k, { y: Y0, face: [PORT.x + 0.05, Z - 0.5], at: pov ? 'cam' : i === 0 ? headW(you) : undefined, expr: i === 0 && t > ts ? 'happy' : ['happy', 'neutral', 'happy', 'smirk', 'neutral', 'happy', 'neutral'][i], mouth: 'babble',
            pose: pov && i % 2 === 1 ? [[0, 'idle'], [56.55 + 0.08 * i, 'wave', { dur: 0.25 }]] : undefined, react: [[56.6 + 0.06 * i, 'take'], [57.35 + 0.05 * i, 'nod']] });
          if (i === 0) { if (k > 0) holdIn(d, magP, -1, { f: 0.35 + 0.35 * k, r: 0.1 + 0.1 * k, dy: -0.35 + 0.35 * k, rx: -PI / 2 + 0.2, yaw: 0.2, toFace: true }); else holdIn(d, magP, -1, { f: 0.4, r: 0.2, dy: -0.5, rx: -0.4 }); }
          else if (pr[i] === syrP[0] || pr[i] === syrP[1] || pr[i] === syrP[2]) holdIn(d, pr[i], -1, { f: 0.45, r: 0.24, dy: -0.15, rx: 0, toFace: true });
          else if (!(pov && i % 2 === 1)) holdIn(d, pr[i], 1, { f: 0.4, r: 0.18, dy: -0.58, rx: -0.6 }); });
        if (t > ts) spr('spark', magP.position.clone().add(V(0, 0.16, 0)), 0.2 * pulse(t, ts, ts + 0.3, 0.05), { add: true });
        void od; c.focus = pov ? headW(sci[1]) : headW(you); } },
    // millions for a drop of your blood: side two-shot in profile, the case opens (gold), the vial insert
    news3: { set: 'city', cap: 0.82,
      cam: S.cams('city', [{ t1: T.gota - 0.12, ...S.push([PORT.x + 0.45, 1.55, C.facade - 0.85], { d: 5.3, yaw: -2.6, pitch: 0.03, sy: 0.5, fov: 42 }, 0.86, { ease: 'io' }) },
        { cut: true, fn: () => { const p = vialP.position.clone().sub(O.city); return { pos: p.clone().add(V(-0.32, 0.14, 0.26)).toArray(), look: p.clone().add(V(0, 0.03, 0)).toArray(), fov: 38 }; }, meta: { move: 'static', size: 'ecu' } }]),
      act(c) { const t = c.t, tm = c.word('millones'), tg = c.word('gota'), ts = c.word('sangre'), Z = C.facade, od = sstep(tm - 0.1, tm + 0.35, t), BX = PORT.x + 0.95, BZ = Z - 1.15;
        portal.userData.leaf.rotation.y = 1.5;
        guy(you, t, 'city', PORT.x + 0.05, Z - 0.5, { y: Y0, face: [BX, BZ], expr: t < tm + 0.1 ? 'neutral' : t < tg ? 'shock' : 'smirk', at: t < tm ? headW(boss) : t < tg ? caseP.position : vialP.position, react: [[tm + 0.1, 'take']] });
        guy(boss, t, 'city', BX, BZ, { y: Y0, face: [PORT.x + 0.05, Z - 0.5], expr: 'smirk', mouth: t < tm + 0.5 ? 'babble' : 0, at: headW(you), react: [[tg + 0.5, 'nod']] });
        if (t < tg - 0.12) { holdBoth(boss, caseP, { f: 0.5, dy: -0.72, rx: 0, yaw: 0 }); caseP.userData.lid && (caseP.userData.lid.rotation.x = -1.7 * od);
          if (od > 0.1) { const G0 = caseP.position.clone().add(V(0, 0.2, 0)); light(G0.clone().add(V(0, 0.3, 0)), '#ffd060', 2.5 * od, 3); sparkles(G0, t, 10, 0.3, '#ffe08a', 0.07); spr('glow', G0, 0.6 * od, { add: true, col: '#ffd060', op: 0.6 }); } }
        else { holdIn(boss, vialP, -1, { f: 0.5, r: 0.12, dy: -0.4, rx: 0 }); vialP.scale.setScalar(1.8); vialP.position.y += 0.13; const V0 = vialP.position.clone(), F1 = V0.clone().add(V(0.02, 0.2, 0.02)); reach(you, -1, F1, { toFace: true });
          const a = t - tg; if (a > 0 && a < 0.4) spr('drop', F1.clone().add(V(0, 0.02 - 1.5 * a * a * 4, 0)), 0.035, { col: '#d0102a' });
          if (a > 0.35) { spr('glow', V0.clone().add(V(0, -0.03, 0)), 0.12 + 0.04 * Math.sin(t * 9), { add: true, col: t > ts ? '#ffd060' : '#ff3040' }); if (t > ts) sparkles(V0, t, 8, 0.1, '#ffe08a', 0.025); } }
        sci.forEach((d, i) => { if (i > 3) return; guy(d, t, 'city', PORT.x + 2.05 + i * 0.8, Z - 1.3 - 0.1 * (i % 2), { y: Y0, face: [BX, BZ], expr: t > tm ? 'shock' : 'neutral', react: [[tm + 0.1 + i * 0.05, 'take']] }); });
        c.focus = t < tg - 0.12 ? caseP.position : vialP.position; } },
    // ---------------------------------------------------------------- the party
    fun: { set: 'party', cap: 0.8,
      cam: S.shot('party', S.handheld(S.truck([0.1, 1.45, -0.8], { d: 5.4, yaw: -0.35, pitch: -0.14, sy: 0.5, fov: 50 }, 1.2, { ease: 'io' }), 'operator', 11)),
      act(c) { const t = c.t, tf = c.word('fiesta');
        guy(you, t, 'party', 0.1, -0.6, { ...dance(you, t, 0, {}), at: 'cam', jump: [tf - 0.05, { h: 0.55, dur: 0.62 }], ...(t > tf - 0.1 ? { pose: 'cheer', mouth: 0.6 } : {}) });
        const pos = [[-1.5, -0.2], [1.6, -0.4], [-0.75, -1.9], [0.95, -2.05]];
        friends.forEach((f, i) => { guy(f, t, 'party', pos[i][0], pos[i][1], { ...dance(f, t, 0.27 * (i + 1), {}), face: [0.1, 1.5], react: t > tf ? [[tf + 0.05 * i, 'cheer']] : undefined }); });
        disco.rotation.y = t * 1.6; const cols = ['#ff3a8a', '#3ab0ff', '#ffd43b', '#5ae87a'];
        for (let i = 0; i < 4; i++) { const a = t * 1.6 + i * PI / 2; light(W3('party', Math.cos(a) * 2.2, 2.2, -0.5 + Math.sin(a) * 2.0), cols[i], 2.2, 6); }
        for (let i = 0; i < 16; i++) { const a = t * 1.6 + i * 0.4; spr('glow', W3('party', Math.cos(a) * 4.4, 1.2 + (i % 4) * 0.4, -0.5 + Math.sin(a) * 3.3), 0.3, { add: true, col: cols[i % 4], op: 0.5 }); }
        if (t > tf) for (let i = 0; i < 26; i++) { const a = t - tf, ang = i * 2.4; spr('spark', W3('party', 0.1 + Math.cos(ang) * (0.4 + 2.2 * a), 2.2 + 1.5 * a - 3 * a * a, -0.6 + Math.sin(ang) * (0.4 + 1.5 * a)), 0.12, { add: true, col: cols[i % 4], op: 1 - sstep(0.6, 0.9, a) }); }
        c.focus = headW(you); } },
    // you jump from a plane without a parachute (Luis holds it, aghast)... and climb out of the crater, thumbs up
    fun2: { set: (c) => (c.t < T.para + 0.05 ? 'sky' : 'field'), cap: 0.8,
      cam: S.cams('sky', [{ t1: T.para + 0.05, ...S.move(S.aimFrom([2.5, -2.5, 9.0], [-0.6, -0.5, 1.8], { fov: 50, sy: 0.45 }), S.aimFrom([2.7, -3.3, 9.3], [-0.4, -2.2, 2.4], { fov: 50, sy: 0.45 }), { ease: 'io' }) },
        { set: 'field', cut: true, fn: (u, c) => { const y = fallY(c.t); return { pos: [0.6, 0.9, 7.4], look: [0, c.t < T.hit2 ? Math.max(1.3, y + 0.9) : 1.25 + 0.1 * Math.sin(c.t * 20) * (1 - sstep(T.hit2, T.hit2 + 0.3, c.t)), 0], fov: 46 }; }, meta: { move: 'pan', size: 'fs' } }]),
      act(c) { const t = c.t, ta = c.word('saltas');
        if (t < T.para + 0.05) { const a = Math.max(0, t - ta + 0.05), D0 = [-0.9, -1.2, 1.75];
          deck.position.set(-30 * (t - 60), 0, 0); plane.userData.prop.rotation.x = t * 45; plane.position.y = 0.1 * Math.sin(t * 2);
          guy(you, t, 'sky', D0[0] + 0.5 * a, D0[2] + 2.2 * a, { y: D0[1] + 1.2 * a - 4.9 * a * a, yaw: 0.2, expr: 'happy', pose: [[0, 'cheer'], [ta + 0.3, 'armsUp']], at: 'cam', mouth: 0.6 });
          you.root.rotation.order = 'YXZ'; you.root.rotation.x = Math.min(1.1, a * 1.6);
          guy(fam.luis, t, 'sky', -0.35, 1.45, { y: -1.2, yaw: 0.15, expr: 'shock', mouth: 0.8, at: headW(you), pose: 'hold', react: [[ta + 0.25, 'take']] }); holdBoth(fam.luis, packP, { f: 0.42, dy: -0.6 });
          for (let i = 0; i < 12; i++) { const u = (t * 3 + hash(i, 1)) % 1; spr('wave', W3('sky', 4 - 9 * u, -3 + 5 * hash(i, 2), 1 + 4 * hash(i, 3)), 0.5, { op: 0.35 * Math.sin(PI * u), rot: PI / 2 }); }
          c.focus = headW(you); }
        else { const y = fallY(t), hit = T.hit2, up = sstep(hit + 0.42, hit + 0.75, t);
          guy(you, t, 'field', 0, 0, { y: t < hit ? y : lerp(-1.1, 0.02, up), yaw: 0.1, expr: t < hit ? 'happy' : 'happy', pose: t < hit ? 'armsUp' : up < 0.5 ? 'armsUp' : 'fist', at: 'cam', jump: [hit + 0.42, { h: 0.45, dur: 0.5 }] });
          if (t < hit) { you.root.rotation.order = 'YXZ'; you.root.rotation.x = 0.4; }
          if (t > hit) { const a = t - hit; c.shake = 0.07 * (1 - sstep(0, 0.4, a)); c.flash = 0.3 * (1 - sstep(0, 0.1, a)); dust(W3('field', 0, 0.3, 0), t, hit, 16, 1.3, '#a88a5a');
            if (a < 0.5) { spr('impact', W3('field', 0, 0.9, 0.6), 2.4 * (1 - a * 2), { rot: a * 2 }); spr(fx.word('¡PUM!'), W3('field', 0.9, 2.4, 0.4), 1.2 * sstep(0, 0.06, a) * (1 - sstep(0.4, 0.5, a)), { rot: 0.15 }); }
            if (up > 0.6) spr('check', headW(you).add(V(0.45, 0.55, 0)), 0.32 * sstep(0.6, 1, up)); }
          c.focus = W3('field', 0, 1.2, 0); } } },
    // you eat whatever you want (the giant burger, the cakes)
    fun3: { set: 'party', cap: 0.8,
      cam: S.shot('party', S.push(null, S.aim(HD(-1.6, -0.6, 0), { size: 'mcu', yaw: -0.15, pitch: -0.04, sy: 0.46, fov: 40 }), 0.85, { ease: 'io' })),
      act(c) { const t = c.t, tg = c.word('gana'), b1 = 66.05, chew = t > b1 ? 0.25 + 0.25 * Math.abs(Math.sin((t - b1) * 11)) : 0.15;
        guy(you, t, 'party', -1.6, -0.6, { yaw: 0.1, expr: t < tg ? 'happy' : 'happy', mouth: t < b1 - 0.15 ? 0.75 : chew, at: t < b1 ? bigBurger.position : 'cam', react: [[tg, 'laugh', { dur: 0.6 }]] });
        const toM = pulse(t, b1 - 0.3, b1 + 0.25, 0.18); holdBoth(you, bigBurger, { f: 0.44, dy: lerp(-0.8, -0.55, toM), w: 0.24, toFace: true });
        if (t > b1) { const a = t - b1; for (let i = 0; i < 6; i++) spr('dust', headW(you).add(V((hash(i, 1) - 0.5) * 0.3 + 0.3 * a * (hash(i, 2) - 0.5), -0.35 - 1.2 * a * a, 0.35)), 0.06, { col: '#e8a850', op: 1 - sstep(0.3, 0.6, a) }); }
        place(cakeA, W3('party', -2.35, 0.77, -1.4), 0.3); place(cakeB, W3('party', -0.9, 0.77, -1.45), -0.4); place(fries, W3('party', -1.25, 0.77, -1.2), 0.2); place(burgerP, W3('party', -2.0, 0.77, -1.15), 0.5);
        guy(friends[1], t, 'party', -0.35, -0.85, { face: [-1.6, -0.6], expr: t < b1 ? 'happy' : 'shock', at: headW(you), react: [[b1 + 0.1, 'take'], [tg + 0.1, 'laugh']] });
        c.focus = headW(you); } },
    // ...and you never get a hangover: the morning after, the friends wrecked, you open the curtains, fresh
    fun4: { set: 'partyDawn', cap: 0.8,
      cam: S.shot('partyDawn', S.move(S.aimFrom([-0.6, 1.5, 2.6], [-3.4, 1.25, 0.2], { fov: 48, sy: 0.5 }), S.aimFrom([-0.9, 1.55, 2.4], [-3.6, 1.3, 0.3], { fov: 48, sy: 0.5 }), { ease: 'io' })),
      act(c) { const t = c.t, tr = c.word('resaca'), op = sstep(67.3, 67.7, t);
        guy(you, t, 'partyDawn', -3.75, 0.45, { yaw: -PI / 2 + 1.9 * sstep(67.72, 68.05, t), expr: 'happy', at: t < 67.8 ? undefined : 'cam', pose: t < 67.25 ? 'idle' : t < 67.85 ? 'open' : [[67.85, 'present'], [tr, 'armsUp', { dur: 0.25 }]], react: [[tr + 0.5, 'nod']] });
        if (t > 67.25 && t < 67.8) { reach(you, -1, front(you, 0.5, 0.5 + 0.3 * op, -0.25), { toFace: true }); reach(you, 1, front(you, 0.5, -0.5 - 0.3 * op, -0.25), { toFace: true }); }
        dawnShaft.visible = op > 0.02; light(W3('partyDawn', -4.3, 2.0, 0.6), '#ffe0b0', 1.3 * op, 6);
        const zz = (cc, o) => { if (t < 67.75) spr('zzz', headW(cc).add(V(0.25, 0.45 + 0.1 * Math.sin(t * 2 + o), 0)), 0.22, { rot: 0.2 }); };
        guy(fam.luis, t, 'partyDawn', -1.1, -0.9, { y: P.seatY(fam.luis, 0.12), sit: 1, flat: true, yaw: 0.5, expr: t < 67.7 ? 'tired' : 'shock', headRoll: t < 67.7 ? 0.45 : 0.1, headPitch: t < 67.7 ? 0.35 : 0, react: [[67.75, 'wince']] }); zz(fam.luis, 0);
        if (t > 67.75) handsToFace(fam.luis, sstep(67.75, 68.05, t));
        guy(friends[1], t, 'partyDawn', -2.3, 1.55, { y: 0.15, yaw: PI / 2, expr: 'tired', pose: 'idle' }); friends[1].root.rotation.order = 'YXZ'; friends[1].root.rotation.x = -PI / 2; zz(friends[1], 1);
        guy(friends[2], t, 'partyDawn', -0.1, -0.35, { y: P.seatY(friends[2], 0.12), sit: 1, flat: true, yaw: -0.3, expr: t < 67.7 ? 'dizzy' : 'tired', headRoll: -0.4, lean: 0.35, react: [[67.85, 'wince']] }); zz(friends[2], 2);
        if (t > 67.85) handsToFace(friends[2], sstep(67.85, 68.15, t));
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- huge plans: the list (ECU on the marker, pull back to its size)
    plan: { set: 'bed', cap: 0.82,
      cam: S.cams('bed', [{ t1: 69.8, ...S.move(S.aimFrom([-0.15, 1.85, -0.5], [0.45, 1.85, -2.9], { fov: 44, sy: 0.45 }), S.aimFrom([-0.2, 1.85, -0.2], [0.4, 1.8, -2.9], { fov: 44, sy: 0.45 }), { ease: 'io' }) },
        { cut: true, ...S.move(S.aimFrom([1.0, 1.55, 2.9], [0.75, 1.5, -2.9], { fov: 48, sy: 0.46 }), S.aimFrom([0.9, 1.55, 2.4], [0.8, 1.5, -2.9], { fov: 48, sy: 0.46 }), { ease: 'io' }) }]),
      act(c) { const t = c.t, te = c.word('enormes'), n = 3 + Math.floor(sstep(69.2, 70.6, t) * 11.99);
        listT.draw('l' + n, listDraw(n));
        const wx = 0.3 + 0.6 * ((t * 1.3) % 1), wy = 2.356 - 0.153 * (n - 1);
        guy(you, t, 'bed', 1.1, -2.3, { yaw: t < te + 0.15 ? PI + 0.25 : PI + 0.25 - 2.6 * sstep(te + 0.15, te + 0.55, t), expr: t < te ? 'neutral' : 'happy', at: t < te ? W3('bed', wx, wy, -2.9) : 'cam', pose: t < te + 0.4 ? 'idle' : 'present' });
        if (t < te + 0.2) { const Hn = W3('bed', wx, wy, -2.86); reach(you, 1, Hn, { toFace: true }); place(penP, handOf(you, 1).add(V(0, 0, -0.04)), 0, { rx: 0.6 }); }
        c.focus = t < 69.8 ? W3('bed', 0.1, 1.5, -2.9) : headW(you); } },
    // all the languages: the bubbles pop round your head
    plan2: { set: 'bed', cap: 0.82,
      cam: S.shot('bed', S.orbit(HD(2.0, -1.55, 0), { size: 'ms', yaw: 0.1, pitch: 0.02, sy: 0.6, fov: 44 }, 0.35, { ease: 'io' })),
      act(c) { const t = c.t;
        guy(you, t, 'bed', 2.0, -1.55, { yaw: 0.2, expr: 'happy', mouth: 'babble', at: 'cam', pose: 'talk', react: [[71.2, 'nod'], [71.9, 'nod']] });
        holdIn(you, readBook, 1, { f: 0.42, r: 0.2, dy: -0.6, rx: -1.0 });
        const H = headW(you), offs = [[-0.55, 0.45], [0.6, 0.5], [-0.75, -0.05], [0.7, -0.05], [0.0, 0.75]];
        bubbles.forEach((b, i) => { const t0 = 70.95 + i * 0.27, k = sstep(t0, t0 + 0.12, t); b.visible = k > 0.01; if (!b.visible) return; const sc = k * (1 + 0.15 * Math.sin(PI * clamp01((t - t0) / 0.2)));
          b.position.copy(H).add(V(offs[i][0], offs[i][1] + 0.05 * (t - t0), 0.1)).sub(O.bed); b.scale.setScalar(sc); b.lookAt(W3('bed', 2.3, 1.7, 3.0)); });
        c.focus = H; } },
    // all the books: you on top of the book mountain, books flying round
    plan3: { set: 'bed', cap: 0.82,
      cam: S.shot('bed', S.move(S.aimFrom([-0.4, 0.55, 1.6], [-2.05, 2.05, -1.25], { fov: 46, sy: 0.42 }), S.aimFrom([-0.75, 0.75, 1.35], [-2.1, 2.15, -1.3], { fov: 46, sy: 0.42 }), { ease: 'io' })),
      act(c) { const t = c.t, tl1 = c.word('libros');
        guy(you, t, 'bed', BM[0], BM[1], { y: P.seatY(you, 1.42), sit: 1, yaw: 0.55, expr: 'happy', at: t < tl1 ? readBook.position : 'cam', headPitch: t < tl1 ? 0.3 : 0, react: [[tl1, 'cheer', { dur: 0.6 }]] });
        holdBoth(you, readBook, { f: 0.45, dy: -0.88, rx: -0.9 });
        flyBooks.forEach((b, i) => { const a = t * 1.1 + i * 1.05, r = 1.1 + 0.25 * Math.sin(i), y = 1.0 + 0.9 * ((i * 0.37 + t * 0.25) % 1);
          place(b, W3('bed', BM[0] + Math.cos(a) * r, y + 0.1 * Math.sin(t * 6 + i), BM[1] + Math.sin(a) * r * 0.8), -a, { rz: 0.4 * Math.sin(t * 9 + i) }); });
        c.focus = headW(you); } },
    // all the countries: the globe spins, the pins pop; the passport fills with stamps
    plan4: { set: 'bed', cap: 0.82,
      cam: S.cams('bed', [{ t1: 75.3, ...S.move(S.aimFrom([3.25, 1.75, -0.25], [3.05, 1.35, -2.25], { fov: 42, sy: 0.5 }), S.aimFrom([3.2, 1.7, -0.6], [3.05, 1.36, -2.25], { fov: 42, sy: 0.5 }), { ease: 'io' }) },
        { cut: true, ...S.move(S.aimFrom([2.4, 1.42, -1.35], [2.7, 0.8, -1.98], { fov: 40, sy: 0.5 }), S.aimFrom([2.45, 1.32, -1.5], [2.7, 0.8, -1.98], { fov: 40, sy: 0.5 }), { ease: 'io' }) }]),
      act(c) { const t = c.t;
        const sp = 0.8 + 9 * Math.exp(-Math.max(0, t - 74.15) * 1.6); gEarth.userData.body.rotation.y = -0.35 + (t - 74.07) * sp * 0.5;
        pins.forEach((p, i) => { const t0 = 74.5 + i * 0.065; p.visible = t > t0; p.scale.setScalar(sstep(t0, t0 + 0.08, t) * (1 + 0.3 * pulse(t, t0, t0 + 0.15, 0.05))); });
        if (t < 75.3) { guy(you, t, 'bed', 2.35, -1.75, { yaw: 2.2, expr: 'happy', at: W3('bed', 3.15, 1.38, -2.25), mouth: 'babble' }); reach(you, 1, W3('bed', 2.95 + 0.1 * Math.sin(Math.min(t, 74.4) * 12), 1.45, -2.05));
          c.focus = W3('bed', 3.15, 1.38, -2.25); }
        else { passport.visible = true; passport.position.set(2.7, 0.79, -1.98); passport.rotation.set(0, 0.15, 0); passport.userData.left.rotation.z = 0;
          const ST = [75.35, 75.55, 75.72, 75.88, 76.02, 76.14], n = ST.filter((x) => t > x).length; passport.userData.pg.draw('s' + n, stampDraw(n));
          const last = ST[Math.max(0, n - 1)], ph = n ? t - last : 1, nx = ST[Math.min(ST.length - 1, n)], up = n < ST.length ? Math.min(1, ph / Math.max(0.05, nx - last - 0.05)) : 1;
          const SP = W3('bed', 2.8, 0.8 + 0.18 * Math.sin(PI * Math.min(1, up)) * (n < ST.length ? 1 : 0.6), -1.98);
          place(stampP, SP, 0.2); guy(you, t, 'bed', 3.3, -1.45, { yaw: -2.3, expr: 'happy', at: SP }); reach(you, -1, SP.clone().add(V(0, 0.14, 0)));
          if (n && ph < 0.14) { spr('impact', W3('bed', 2.8, 0.82, -1.98), 0.15 * (1 - ph * 7), { rot: n }); c.shake = 0.008; }
          c.focus = W3('bed', 2.7, 0.8, -1.98); } } },
    // ---------------------------------------------------------------- all the time in the world: the rooftop at sunset
    end: { set: 'roof', cap: 0.82,
      cam: S.path('roof', [{ t: 76.31, ...S.aim(HD(0, roof.edge, 0.47), { r: 95, yaw: 0.62, pitch: 0.14, sy: 0.56, fov: 44 }) }, { t: 77.6, ...S.aim(HD(0, roof.edge, 0.47), { r: 150, yaw: 1.45, pitch: 0.06, sy: 0.52, fov: 44 }) }, { t: 78.78, ...S.aim(HD(0, roof.edge, 0.47), { r: 205, yaw: 2.2, pitch: 0.03, sy: 0.5, fov: 44 }) }]),
      act(c) { const t = c.t, tt = c.word('tiempo'); sunAt('roof', -20, 14, -320, 30, '#ff9a50', '#fff0c0'); roof.at(t);
        guy(you, t, 'roof', 0, roof.edge + 0.05, { y: P.seatY(you, 1.07), sit: 1, yaw: PI, expr: 'happy', at: [[0, W3('roof', -20, 12, -320)], [tt, 'cam']], pose: [[0, 'idle'], [tt - 0.1, 'open', { dur: 0.4 }]], react: [[tt + 0.3, 'nod']] });
        c.focus = headW(you); } },
    // «...o eso crees»: a slow push into your face, a flicker of doubt
    end2: { set: 'roof', cap: 0.82,
      cam: S.shot('roof', S.push(null, S.aim(HD(0, roof.edge, 0.47), { size: 'mcu', yaw: PI - 0.28, pitch: 0.03, sy: 0.46, fov: 40 }), 0.82, { ease: 'io' })),
      act(c) { const t = c.t, tc = c.word('crees'); sunAt('roof', -20, 11, -320, 30, '#ff8a40', '#ffe8b0'); roof.at(t);
        guy(you, t, 'roof', 0, roof.edge + 0.05, { y: P.seatY(you, 1.07), sit: 1, yaw: PI - 0.15, expr: [[0, 'happy'], [tc + 0.15, 'sad']], at: [[0, 'cam'], [tc + 0.1, W3('roof', 2, 0.5, -12)]], headPitch: [[0, 0], [tc + 0.1, 0.18, { dur: 0.6 }]], mouth: 'voice' });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- the family dinner seen through the window, from the cold street
    end3: { set: 'dinOut', cap: 0.8,
      cam: S.shot('dinOut', S.push(null, S.aimFrom([-2.6, 1.8, -5.6], [0.0, 1.3, 1.0], { fov: 38, sy: 0.5 }), 0.85, { ease: 'io' })),
      act(c) { const t = c.t; din.at(t); diner(t, { laugh: true }); for (let i = 0; i < 10; i++) { const u = ((t * 0.15 + hash(i, 6)) % 1); spr('dust', W3('din', -1.2 + (hash(i, 1) - 0.5) * 3, 3 - 3.5 * u, -3.0 - hash(i, 2)), 0.05, { op: 0.4 * Math.sin(PI * u), col: '#c8d8ff' }); }
        c.focus = W3('din', -0.75, 1.3, 1.15); } },
    // «...es para todos los demás»: inside, along the faces (they age as the camera passes), then the clock
    end4: { set: 'din', cap: 0.82,
      cam: S.cams('din', [{ t1: 83.85, ...S.move({ pos: [-0.45, 1.5, -2.2], look: [-1.65, 1.35, 0.1], fov: 40 }, { pos: [-0.55, 1.5, -2.0], look: [-1.65, 1.36, 0.1], fov: 40 }, { ease: 'lin' }) },
        { t1: 84.2, cut: true, ...S.move({ pos: [-0.6, 1.5, -2.1], look: [-0.75, 1.42, 1.15], fov: 40 }, { pos: [-0.62, 1.5, -1.9], look: [-0.75, 1.42, 1.15], fov: 40 }, { ease: 'lin' }) },
        { t1: 84.65, cut: true, ...S.move({ pos: [0.6, 1.5, -2.1], look: [0.75, 1.42, 1.15], fov: 40 }, { pos: [0.62, 1.5, -1.9], look: [0.75, 1.42, 1.15], fov: 40 }, { ease: 'lin' }) },
        { t1: 85.3, cut: true, ...S.move({ pos: [0.3, 1.55, -2.15], look: [1.6, 1.42, 0.1], fov: 40 }, { pos: [0.42, 1.55, -1.95], look: [1.6, 1.44, 0.1], fov: 40 }, { ease: 'lin' }) },
        { cut: true, ...S.move({ pos: [1.5, 1.75, -1.85], look: [3.19, 1.93, -0.6], fov: 40 }, { pos: [2.45, 1.92, -0.85], look: [3.19, 1.93, -0.6], fov: 38 }, { ease: 'io' }) }]),
      act(c) { const t = c.t; din.at(t); const fk = (a, b) => sstep(a, b, t);
        IK.setAge(fam.abuela, 0.6 * fk(83.45, 83.8)); IK.setAge(fam.madre, 0.85 * fk(84.25, 84.6)); IK.setAge(fam.padre, 0.9 * fk(84.75, 85.2));
        diner(t, { laugh: true, aged: true, cam: (cc) => (cc === fam.abuela && t < 83.85) || (cc === you && t > 83.8 && t < 84.25) || (cc === fam.madre && t > 84.15 && t < 84.7) || (cc === fam.padre && t > 84.6 && t < 85.35) });
        c.focus = t < 83.85 ? headW(fam.abuela) : t < 84.2 ? headW(you) : t < 84.65 ? headW(fam.madre) : t < 85.3 ? headW(fam.padre) : W3('din', 3.19, 1.95, -0.6); } },
  };
  // the dinner: abuela (left end), you and madre (facing the window), padre (right end); laughing
  function diner(t, o = {}) { const S0 = din.seats, at = (k) => { const [x, z, yaw] = S0[k]; return { x, z, yaw }; };
    const seat = (cc, k, ph, ex = {}) => { const s = at(k); guy(cc, t, 'din', s.x, s.z, { ...(o.aged ? IK.aged(cc, {}) : {}), y: P.seatY(cc, 0.5), sit: 1, yaw: s.yaw, expr: 'happy', mouth: 'babble', react: o.laugh ? [[80.4 + ph, 'laugh', { dur: 1.2 }], [82.6 + ph * 0.7, 'laugh', { dur: 1.0 }]] : undefined, ...ex }); };
    const L = (cc, other) => (o.cam && o.cam(cc) ? 'cam' : headW(other));
    seat(fam.abuela, 2, 0.3, { at: L(fam.abuela, you) }); seat(you, 4, 0.0, { at: L(you, fam.madre) }); seat(fam.madre, 5, 0.5, { at: L(fam.madre, you) }); seat(fam.padre, 3, 0.15, { at: L(fam.padre, fam.abuela) }); }
  function fallY(t) { const a = T.hit2 - t; return a > 0 ? 0.0 + 3.2 * a + 9 * a * a : 0; }
  let pineGrey = 0;

  // ================================================================ sets
  const noSky = (e) => { const { sky: _s, ...r } = e; return r; };
  const DAY = noSky(RIG.day({ az: 70, el: 48, fog: ['#cfe0ee', 40, 260] }));
  const EVE = noSky(RIG.golden({ az: -100, el: 10, fog: ['#e8b090', 40, 300] }));
  const MICRO = { fog: ['#123a4a', 8, 40], bg: '#0e2a3a', hemi: ['#ffe0ec', '#1a3a4a', 1.0], sun: ['#fff0f4', 1.8, RIG.dir(30, 50)], fill: ['#a8e8ff', 0.5, 'cam', -1], rim: ['#ffb8d8', 1.4, 'cam', 1],
    exposure: 1.08, sat: 1.12, warm: 0, vig: 0.42, bloom: 0.5, bloomThreshold: 1.0, grade: { contrast: 1.06, split: { shadow: '#1a4a6a', high: '#ffd0e0', amt: 0.15 } }, shadows: false, contact: 0 };
  const SEA = { fog: ['#1a6a8a', 3, 34], bg: '#0e4a78', hemi: ['#9ae0ff', '#0a2a3a', 1.0], sun: ['#e0f8ff', 1.8, RIG.dir(20, 70)], fill: ['#8ad8ff', 0.4, 'cam', -1], rim: ['#c8f0ff', 1.2, 'cam', 1],
    exposure: 1.1, sat: 1.12, warm: -0.6, vig: 0.4, bloom: 0.55, bloomThreshold: 0.95, grade: { contrast: 1.06, split: { shadow: '#0a3a5a', high: '#c8fff0', amt: 0.18 } }, shadowRadius: 3, shadowIntensity: 0.6, contact: 0.5 };
  const ARC = { fog: ['#0e2a40', 6, 48], bg: '#0a1a2a', hemi: ['#9ad0e8', '#04101a', 0.75], sun: ['#cfeaff', 1.4, RIG.dir(10, 80)], fill: ['#6a9ac8', 0.35, 'cam', -1], rim: ['#bfe8ff', 1.5, 'cam', 1],
    exposure: 1.15, sat: 0.95, warm: -0.9, vig: 0.5, bloom: 0.5, bloomThreshold: 0.95, grade: { contrast: 1.1, split: { shadow: '#0a2a4a', high: '#d8f0ff', amt: 0.2 } }, shadows: false, contact: 0 };
  const DAWN = noSky(RIG.golden({ az: 195, el: 8, fog: ['#e8a890', 60, 420], exposure: 1.06 }));
  const PARTY = noSky(RIG.night({ practical: '#ff60c0', fog: ['#1a1030', 8, 40], exposure: 1.25, bloom: 0.8, hemi: ['#6a5a9a', '#1a1020', 0.7] }));
  const SKYE = noSky(RIG.day({ az: 40, el: 40, fog: ['#d8ecf8', 120, 700] }));
  const FIELD = noSky(RIG.day({ az: 30, el: 50, fog: ['#cfe0ee', 60, 380] }));
  const ROOF = noSky(RIG.golden({ az: 185, el: 6, fog: ['#f0a878', 60, 520] }));
  const NIGHT = noSky(RIG.night({ practical: '#ffb060', fog: ['#0b1224', 10, 60] }));
  const sets = {
    city: { group: G.city, env: DAY, apply: skyOf({ top: '#2f6fc8', mid: '#9cc6ec', hor: '#eaf2f4' }, { clouds: true }) },
    cityEve: { group: G.city, env: EVE, apply: skyOf({ top: '#3d5fa8', mid: '#e8a878', hor: '#ffd49a' }, { clouds: true }) },
    hosp: { group: G.hosp, env: RIG.interior({ window: hroom.window, fog: ['#dfe8e8', 9, 45] }), apply: indoor },
    micro: { group: G.micro, env: MICRO, apply: indoor },
    sea: { group: G.sea, env: SEA, apply: indoor },
    arctic: { group: G.arctic, env: ARC, apply: indoor },
    pine: { group: G.pine, env: DAWN, apply: skyOf({ top: '#3a4a8a', mid: '#e89a8a', hor: '#ffc890' }) },
    studio: { group: G.studio, env: { ...RIG.screenGlow({ color: '#9ac8ff', side: 1, exposure: 1.05 }), bloom: 0.45, bloomThreshold: 1.15 }, apply: indoor },
    party: { group: G.party, env: PARTY, apply: indoor },
    partyDawn: { group: G.party, env: RIG.interior({ window: proom.window }), apply: indoor },
    sky: { group: G.sky, env: SKYE, apply: skyOf({ top: '#1e5ab8', mid: '#7ab8ec', hor: '#d8ecf8' }) },
    field: { group: G.field, env: FIELD, apply: skyOf({ top: '#2f6fc8', mid: '#9cc6ec', hor: '#eaf2f4' }) },
    bed: { group: G.bed, env: RIG.interior({ window: broom.window }), apply: indoor },
    roof: { group: G.roof, env: ROOF, apply: skyOf({ top: '#3a4a8a', mid: '#e88a5a', hor: '#ffb870' }) },
    din: { group: G.din, env: RIG.interior({ night: true, practical: '#ffb060' }), apply: indoor },
    dinOut: { group: G.din, env: NIGHT, apply: indoor },
  };

  // ================================================================ cards (the two in the script plus the facts, cued on their words)
  const CARDS = {
    hook: IK.card.chapter('DÍA 1', 'CAPÍTULO 1'),
    title: IK.card.title('¿Y SI FUERAS', 'INMORTAL?', 'VERSIÓN EXTREMA'),
    n330: IK.card.count(330000, 'MILLONES AL DÍA', { size: 'm', cdur: 0.9 }),
    n50: IK.card.count(0, 'DIVISIONES', { from: 50, cdur: 1.2, cdelay: 0.35 }),
    inf: IK.card.fact('∞', 'SIN LÍMITE', { gold: true, size: 'inf' }),
    cm: IK.card.fact('&lt; 0,5 cm', 'MEDUSA INMORTAL', { size: 's' }),
    n400: IK.card.count(400, 'AÑOS', { pill: 'GROENLANDIA', pillCls: 'blue', cdelay: 0.55, cdur: 0.8 }),
    n5000: IK.card.count(5000, 'AÑOS', { pill: 'CALIFORNIA', prefix: '≈', cdelay: 0.45, cdur: 0.95 }),
    money: IK.card.count(1000000, '€', { size: 'm', gold: true, cdur: 0.8 }),
  };
  IK.cue(tl, 'n330', wT('330.000')); IK.cue(tl, 'n50', wT('50')); IK.cue(tl, 'inf', wT('límite')); IK.cue(tl, 'cm', wT('medio'));
  IK.cue(tl, 'n400', wT('Groenlandia')); IK.cue(tl, 'n5000', wT('California')); IK.cue(tl, 'money', wT('millones', 0, 58));
  tl.cues.sort((a, b) => a.t - b.t);

  return {
    sets, shots, cards: CARDS, css: IK.CSS + '.sc .ik-big.inf { font-size: 300px; line-height: 0.8; -webkit-text-stroke-width: 26px; }', dbg: { O, you, fam, C, BAL, BALS, PORT, T, vialP, boss, sci },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      fx.reset();
      for (const p of props) { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      for (const c of everyone) { c.root.rotation.order = 'XYZ'; c.root.rotation.x = 0; c.root.rotation.z = 0; IK.resetLook(c); IK.setAge(c, c === youOld ? 1 : 0); if (c.caneP) c.caneP.visible = false; }
      sunDisc.visible = false; sunCoreS.visible = false;
      city.setLit(0); city.lights('g', 'r'); IK.busAt(bus, -70, t, { z: C.busZ, v: 0 }); bus.userData.setDoor(0); portal.userData.leaf.rotation.y = 0;
      tubes.forEach((f) => { f.scale.y = 1; f.position.y = -0.01; }); xrGlow.color.set('#ffffff').multiplyScalar(1.2); scanner.userData.table.position.x = 0; scanner.userData.inner.material.color.set('#5ac8ff').multiplyScalar(1.8);
      for (const cc of [...yourCells, normCell, ...normKids]) { cc.visible = false; cc.userData.set(0); }
      for (const cc of bgCells) { cc.visible = true; cc.userData.set(0); }
      IK.grey(normCell, 0); normKids.forEach((k) => IK.grey(k, 0));
      jelly.position.set(-0.75, 1.2, -1.2); jellyAt(t, {}); polyp.visible = false; babies.forEach((b) => { b.visible = false; }); fish.forEach((f) => { f.visible = false; }); nibbler.visible = false;
      shark.position.set(0, 2.5, 0);
      if (pineGrey) { IK.grey(pine, 0); pineNeedles.forEach((n) => IK.fade(n, 1)); pineGrey = 0; }
      listT.draw('l14', listDraw(14)); bubbles.forEach((b) => { b.visible = false; }); pins.forEach((p) => { p.visible = false; }); passport.visible = false; gEarth.userData.at(t);
      dawnShaft.visible = false; disco.rotation.y = t; deck.position.set(0, 0, 0); plane.position.set(0, 0, 0);
      din.at(t); roof.at(t); tlClouds.at(t, 0.004);
    },
  };
}
