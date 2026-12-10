// «¿Qué pasaría si fueras inmortal?» — capítulo 2: Los primeros 100 años. Luis cumple 70, la jubilación de los científicos,
// la foto de familia, las Navidades que se vacían, el reloj de arena de los 73 años, las despedidas en el paso de cebra,
// el amor (café, banco, espejo), el cementerio bajo la lluvia, el récord de 123 años, la ventanilla de los papeles,
// la vida escondida (gabardina, nombres, estaciones, calendarios) y la ciudad del futuro donde ya eres un fantasma.
// Every chapter shares engine/stories/inm_kit.js (the protagonist, the family, the city, the cards).
import * as THREE from 'three';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline } from '../toon.js';
import { Dog } from '../dog.js';
import { stringLights, bunting } from '../fruita.js';
import * as IK from './inm_kit.js';

const { V, PI, hash, sstep, pulse, clamp01, lerp, smooth, box, cylM, ball, rbox, glowMat, tex, letter, stroked, FONT, SERIF, part, merged } = IK;
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 12), G_BALL = new THREE.SphereGeometry(1, 14, 10);
const prop = (scene, o) => { o.visible = false; o.userData.s0 = o.userData.s0 || o.scale.x; scene.add(o); return o; };
const HAIR = IK.HAIR;

// ---------------------------------------------------------------- drawings (portraits on canvases)
// your toon face (the red hoodie, the messy brown hair) centred at x, y with head radius s px
function drawYou(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s / 72, s / 72);
  c.fillStyle = '#d8302a'; c.beginPath(); c.ellipse(0, 130, 100, 70, 0, PI, 0); c.fill();
  c.fillStyle = '#f3d9c0'; c.beginPath(); c.arc(0, 0, 72, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = '#111'; c.stroke();
  c.fillStyle = '#3a2418'; c.beginPath(); c.ellipse(0, -50, 74, 34, 0, PI, 0); c.fill(); for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-58 + i * 20, -60); c.lineTo(-48 + i * 20, -98 + 10 * (i % 2)); c.lineTo(-38 + i * 20, -60); c.fill(); }
  c.fillStyle = '#111'; for (const ex of [-24, 24]) { c.beginPath(); c.arc(ex, 0, 8, 0, 7); c.fill(); } c.lineWidth = 5; c.beginPath(); c.arc(0, 20, 22, 0.2, PI - 0.2); c.stroke(); c.restore(); }
// a generic toon face: o = { skin, hair, top, bun, glasses, grey, beard, smile }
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
const FAMF = { madre: { hair: '#5a3a24', top: '#3a8a96' }, padre: { hair: '#3a2a1e', top: '#8a9a5a', beard: false }, abuela: { hair: '#d8d2c8', top: '#8a5a8a', bun: true, glasses: '#7a4a3a', grey: true },
  luis: { hair: '#2a1a10', top: '#e8a830', glasses: '#161616' }, pareja: { hair: '#8a3a22', top: '#4a8ac8', long: true } };

// ---------------------------------------------------------------- props
function cake(col = '#f4b8c8', s = 1) { const g = new THREE.Group(); g.add(cylM(0.22, 0.22, 0.16, col, 0, 0.08, 0, 0.006, 24)); g.add(cylM(0.16, 0.16, 0.14, '#fff4e8', 0, 0.23, 0, 0.006, 24));
  for (let i = 0; i < 8; i++) g.add(ball(0.028, '#c8102a', Math.cos(i * 0.785) * 0.12, 0.31, Math.sin(i * 0.785) * 0.12, 0.002, 8)); g.add(cylM(0.23, 0.23, 0.02, '#ffffff', 0, 0.165, 0, 0, 24)); g.scale.setScalar(s); return g; }
const DIGIT = {}; const digitTex = (ch, col) => DIGIT[ch + col] || (DIGIT[ch + col] = tex(128, 160, (c) => { c.clearRect(0, 0, 128, 160); c.font = `900 150px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#111'; c.strokeText(ch, 64, 86); c.fillStyle = col; c.fillText(ch, 64, 86);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 10; y < 160; y += 34) c.fillRect(0, y, 128, 12); }));
function numCandle(ch, col = '#4ab0ff', w = 0.13) { const g = new THREE.Group(); const m = mesh(new THREE.PlaneGeometry(w, w * 1.25), toonMat('#ffffff', { map: digitTex(ch, col), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), { cast: false }); m.position.y = w * 0.62; g.add(m);
  g.add(cylM(0.004, 0.004, 0.03, '#2a2a2a', 0, w * 1.25 + 0.01, 0, 0, 4)); g.userData.top = w * 1.25 + 0.04; return g; }
function partyHat(col, col2) { const g = new THREE.Group(); const cn = outline(mesh(new THREE.ConeGeometry(0.15, 0.36, 16), toonMat(col)), 0.008); cn.position.y = 0.18; g.add(cn);
  g.add(ball(0.05, col2, 0, 0.37, 0, 0.004, 8)); for (let i = 0; i < 3; i++) { const d = ball(0.025, col2, Math.cos(i * 2.1) * (0.11 - i * 0.03), 0.06 + i * 0.1, Math.sin(i * 2.1) * (0.11 - i * 0.03) + 0.02, 0, 6); g.add(d); } return g; }
function giftBox(col = '#3a8ae8', rib = '#ffd43b', s = 1) { const g = new THREE.Group(); g.add(box(0.36, 0.26, 0.3, col, 0, 0.13, 0, 0.006)); g.add(box(0.38, 0.06, 0.32, col, 0, 0.27, 0, 0.005));
  g.add(box(0.06, 0.3, 0.32, rib, 0, 0.15, 0, 0)); g.add(box(0.38, 0.3, 0.06, rib, 0, 0.15, 0, 0)); for (const s2 of [-1, 1]) { const b = ball(0.06, rib, s2 * 0.06, 0.33, 0, 0.004, 8); b.scale.set(1.3, 0.7, 0.6); g.add(b); } g.scale.setScalar(s); return g; }
function umbrella(col = '#1a1a22') { const g = new THREE.Group(); const d = outline(mesh(new THREE.SphereGeometry(0.72, 20, 8, 0, PI * 2, 0, PI * 0.42), toonMat(col, { side: THREE.DoubleSide })), 0.012); d.scale.y = 0.62; g.add(d);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.add(ball(0.025, '#8a8a8a', Math.cos(a) * 0.69, -0.0, Math.sin(a) * 0.69, 0, 5)); }
  g.add(cylM(0.012, 0.012, 1.0, '#2a2a2a', 0, -0.32, 0, 0.003, 6)); const hk = mesh(new THREE.TorusGeometry(0.05, 0.016, 6, 12, PI), toonMat('#5a3a24')); hk.position.set(0.05, -0.82, 0); hk.rotation.z = PI; g.add(hk); g.add(ball(0.03, '#2a2a2a', 0, 0.45, 0, 0.003, 6)); return g; }
function bouquet() { const g = new THREE.Group(); const cone = outline(mesh(new THREE.ConeGeometry(0.1, 0.34, 12, 1, true), toonMat('#f4ecd8', { side: THREE.DoubleSide })), 0.005); cone.rotation.x = PI; cone.position.y = 0.0; g.add(cone);
  for (let i = 0; i < 7; i++) { const a = i * 2.4, r = i ? 0.06 : 0; g.add(ball(0.045, ['#ffffff', '#f4c8d8', '#ffffff', '#e8e0f8'][i % 4], Math.cos(a) * r, 0.2 + 0.02 * (i % 2), Math.sin(a) * r, 0.003, 8)); } g.add(ball(0.04, '#4a8a3a', 0.07, 0.15, 0.03, 0.003, 6)); return g; }
function trophy() { const g = new THREE.Group(); const gold = '#e8b830'; g.add(box(0.2, 0.06, 0.2, '#3a2a1e', 0, 0.03, 0, 0.004)); g.add(cylM(0.025, 0.035, 0.14, gold, 0, 0.13, 0, 0.004, 10));
  const cup = outline(mesh(new THREE.CylinderGeometry(0.13, 0.05, 0.2, 18, 1, true), toonMat(gold, { side: THREE.DoubleSide })), 0.006); cup.position.y = 0.3; g.add(cup);
  for (const s of [-1, 1]) { const h = outline(mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12), toonMat(gold)), 0.003); h.position.set(s * 0.14, 0.31, 0); h.rotation.y = PI / 2; g.add(h); }
  g.add(ball(0.03, '#fff4b0', 0, 0.4, 0, 0, 6)); return g; }
function walkman() { const g = new THREE.Group(); g.add(rbox(0.12, 0.17, 0.035, 0.012, '#c8c8cc', 0, 0, 0, 0.003)); g.add(box(0.08, 0.05, 0.01, '#2a3a5a', 0, 0.025, 0.019, 0)); g.add(box(0.03, 0.015, 0.015, '#ff8a2a', 0.03, 0.09, 0, 0.002)); return g; }
function camTripod() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; const l = cylM(0.015, 0.015, 1.4, '#2a2a2a', Math.sin(a) * 0.22, 0.66, Math.cos(a) * 0.22, 0.003, 6); l.rotation.set(Math.cos(a) * 0.17, 0, -Math.sin(a) * 0.17); g.add(l); }
  g.add(box(0.24, 0.16, 0.12, '#1e1e22', 0, 1.42, 0, 0.005)); const lens = cylM(0.05, 0.05, 0.1, '#2a2a2a', 0, 1.42, -0.1, 0.004, 14); lens.rotation.x = PI / 2; g.add(lens);
  const led = mesh(new THREE.SphereGeometry(0.018, 8, 6), K.emissive('#ff2a1a', 2.4)); led.position.set(0.08, 1.48, -0.065); g.add(led); g.userData.led = led; return g; }
function paperStack(n, seed) { const P = []; for (let i = 0; i < n; i++) P.push(part(G_BOX, [(hash(i, seed) - 0.5) * 0.04, 0.012 + i * 0.024, (hash(i, seed + 1) - 0.5) * 0.04], [0, (hash(i, seed + 2) - 0.5) * 0.2, 0], [0.32, 0.022, 0.24], i % 5 === 4 ? '#e8d8a0' : i % 7 === 3 ? '#c8e0f0' : '#f8f6f0')); const g = merged(P, 0.003); g.userData.h = n * 0.024; return g; }

export async function build(ctx) {
  const { scene, tl } = ctx;
  const O = { city: V(0, 0, 0), bday: V(700, 0, 0), lab: V(1400, 0, 0), garden: V(2100, 0, 0), din: V(2800, 0, 0), space: V(3500, 0, 0), cafe: V(4200, 0, 0),
    park: V(4900, 0, 0), bath: V(5600, 0, 0), cem: V(6300, 0, 0), gala: V(7000, 0, 0), office: V(7700, 0, 0), station: V(8400, 0, 0), flat: V(9100, 0, 0) };
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const G = {}; for (const k of Object.keys(O)) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  for (const k of ['cityDusk', 'cityGrey', 'cityTL', 'cityFut', 'cityEve', 'cityNight']) O[k] = O.city; O.labN = O.lab; // sets that share a place
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, holdIn, holdBoth, place, front, headW, handOf, handsToFace, clap, scratchHead, fwd, rightOf } = P;
  const fx = IK.fxPool(scene, 460, 4), spr = fx.spr, light = fx.light;
  const props = []; const pp = (o) => { props.push(prop(scene, o)); return o; };
  const wT = (text, n = 0, after = 0) => IK.wordT(tl, text, n, after);
  const confT = tex(32, 32, (c) => { c.fillStyle = '#111'; c.fillRect(4, 8, 24, 16); c.fillStyle = '#ffffff'; c.fillRect(7, 11, 18, 10); });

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
  const everyone = [you, ghostA, ghostB, ...Object.values(fam), frV, frM, frN, ...sci, hijo, hija, nieto, nieta, bisnieto, funci, neigh, host, ...fut, ...fut2];
  const faded = new Set(); // characters faded or dissolved this frame (restored in frame())
  // a fade that keeps the current colours (setAge changes the original materials after IK.fade has cloned them)
  const ghost = (c, k) => { const obj = c.root || c; faded.add(obj);
    obj.traverse((o) => { const a = o.userData.fadeOrig, b = o.userData.fadeMat; if (!a || !b) return; const A = [].concat(a), B = [].concat(b);
      A.forEach((m, i) => { const n = B[i]; if (!n) return; if (m.color && n.color) n.color.copy(m.color); n.map = m.map; n.userData.op0 = m.opacity ?? 1; }); });
    IK.fade(obj, k); };
  const dissolveC = (c, k, t, o = {}) => { ghost(c, 1 - k); if (k <= 0 || k >= 1) return; const b = new THREE.Box3().setFromObject(c.root), s = b.getSize(V()), ce = b.getCenter(V());
    for (let i = 0; i < (o.n ?? 26); i++) { const u = (k * 1.3 + hash(i, 3)) % 1, p = ce.clone().add(V((hash(i, 1) - 0.5) * s.x, (hash(i, 2) - 0.5) * s.y + u * s.y * 0.8, (hash(i, 4) - 0.5) * s.z));
      spr(o.kind || 'gold', p, (o.size ?? 0.14) * (1 - u), { add: true, op: Math.sin(PI * u), col: o.col || '#ffe08a', rot: t * 2 + i }); } };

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
  const tagT = IK.dyn(256, 176), tagM = mesh(new THREE.PlaneGeometry(0.3, 0.2), toonMat('#ffffff', { map: tagT.tex }), { cast: false }); tagM.position.set(-0.17, 0.47, 0.25); tagM.rotation.set(-0.1, -0.5, 0); coat.add(tagM);
  const tagDraw = (nm, cross) => (c, Wd, Hd) => { c.fillStyle = '#d8302a'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#ffffff'; c.fillRect(10, 60, Wd - 20, Hd - 72); letter(c, 'HOLA, ME LLAMO', Wd / 2, 32, 30, '#ffffff');
    c.font = `900 ${nm.length > 6 ? 52 : 62}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1a1a2a'; c.fillText(nm, Wd / 2, 116);
    if (cross) { c.strokeStyle = '#1a1a2a'; c.lineWidth = 9; c.beginPath(); c.moveTo(30, 120); c.lineTo(Wd - 30, 108); c.stroke(); } };
  const fedora = new THREE.Group(); you.head.add(fedora); fedora.visible = false; fedora.position.set(0, 0.3, -0.02); fedora.rotation.x = -0.12;
  { fedora.add(cylM(0.58, 0.58, 0.03, '#5a4a3a', 0, 0, 0, 0.008, 30)); fedora.add(cylM(0.34, 0.38, 0.27, '#5a4a3a', 0, 0.145, 0, 0.008, 24)); fedora.add(cylM(0.385, 0.385, 0.07, '#2a2018', 0, 0.05, 0, 0, 24)); }
  const shades = new THREE.Group(); you.head.add(shades); shades.visible = false;
  { for (const s of [-1, 1]) { const l = mesh(new THREE.CircleGeometry(0.105, 18), toonMat('#121418')); l.position.set(s * 0.145, 0.03, 0.392); l.rotation.y = s * 0.36; l.scale.y = 0.78; shades.add(l); }
    shades.add(box(0.12, 0.025, 0.02, '#111111', 0, 0.05, 0.41, 0)); }
  const phones = new THREE.Group(); you.head.add(phones); phones.visible = false;
  { const band = outline(mesh(new THREE.TorusGeometry(0.47, 0.035, 8, 28, PI), toonMat('#3a3a40')), 0.006); band.position.y = 0.0; phones.add(band);
    for (const s of [-1, 1]) { const cup = cylM(0.15, 0.15, 0.09, '#3a3a40', s * 0.46, 0.0, 0, 0.006, 18); cup.rotation.z = PI / 2; phones.add(cup); const pad = cylM(0.135, 0.135, 0.05, '#ff8a2a', s * 0.41, 0.0, 0, 0.004, 18); pad.rotation.z = PI / 2; phones.add(pad); } }
  const wear = [...hats, coat, ...sleeves, fedora, shades, phones];

  // ---------------------------------------------------------------- skies
  const sky = K.sky(scene, {});
  const tlClouds = IK.clouds(scene, { n: 14, r: 160, y: 70, size: 10 });
  const skyOf = (c, o = {}) => () => { sky.visible = true; sky.setColors(c.top, c.mid, c.hor); tlClouds.visible = !!o.clouds; };
  const indoor = () => { sky.visible = false; tlClouds.visible = false; };

  // ================================================================ CITY (the street of chapter 1; in the future: glass towers, holo signs, drones)
  const city = IK.city(G.city, { seed: 4, lit: true }); const C = city.C;
  const futG = new THREE.Group(); G.city.add(futG); const towers = [];
  { const tT = [0, 1, 2].map((k) => { const d = (lit) => IK.mkCanvas(128, 512, (c, Wd, Hd) => { c.fillStyle = lit ? '#05070c' : ['#7ab8d8', '#9ac8c0', '#a8a8d8'][k]; c.fillRect(0, 0, Wd, Hd);
      for (let y = 6; y < Hd; y += 14) for (let x = 6; x < Wd; x += 16) { const on = hash(x * 3 + y, k + 5) > (lit ? 0.45 : 2); c.fillStyle = lit ? (on ? ['#ffd8a0', '#a8f0ff', '#ff9ad8'][(x + y) % 3] : '#05070c') : (hash(x + y * 7, k) > 0.5 ? '#d8f0ff' : '#5a8ab0'); c.fillRect(x, y, 11, 8); }
      if (!lit) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, 0, 10, Hd); } });
      return { map: IK.texOf(d(false)), em: IK.texOf(d(true)) }; });
    for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, x = -80 + (i >> 1) * 11 + hash(i, 501) * 5, z = s * (24 + 20 * hash(i, 502)), h = 34 + 46 * hash(i, 503), w = 8 + 6 * hash(i, 504), k = i % 3;
      const tw = new THREE.Group(); tw.position.set(x, 0, z); futG.add(tw);
      const m = new THREE.MeshToonMaterial({ color: '#ffffff', map: tT[k].map, emissiveMap: tT[k].em, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0, gradientMap: IK.PLANET_GRAD() }); m.map.repeat.set(1, h / 40); m.map.wrapT = THREE.RepeatWrapping; m.emissiveMap.repeat.copy(m.map.repeat); m.emissiveMap.wrapT = THREE.RepeatWrapping;
      const b = mesh(new THREE.BoxGeometry(w, h, w * 0.8), m); b.position.y = h / 2; tw.add(outline(b, 0.05));
      if (i % 3 === 0) { const sp = outline(mesh(new THREE.ConeGeometry(w * 0.3, 8, 4), toonMat('#c8d8e8')), 0.04); sp.position.y = h + 4; sp.rotation.y = PI / 4; tw.add(sp); }
      if (i % 4 === 1) { const ring = mesh(new THREE.TorusGeometry(w * 0.62, 0.35, 6, 32), K.emissive('#5af0ff', 1.6)); ring.rotation.x = PI / 2; ring.position.y = h * 0.8; tw.add(ring); }
      tw.userData = { h, m }; towers.push(tw); }
    // holo signs on the facades and two hover pods
    const holoT = (s, col) => tex(512, 160, (c, Wd, Hd) => { c.fillStyle = 'rgba(10,20,40,0.55)'; c.fillRect(0, 0, Wd, Hd); c.strokeStyle = col; c.lineWidth = 8; c.strokeRect(6, 6, Wd - 12, Hd - 12); c.font = `900 70px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, Wd / 2, Hd / 2 + 4); });
    for (const [s, col, x, y, z, ry] of [['AEROTAXI', '#5af0ff', 9, 7.5, -8.2, 0], ['VIAJES A MARTE', '#ff6ad8', -6, 8.5, 8.2, PI], ['HOLO-CINE', '#ffe05a', 22, 6.5, 8.2, PI], ['NUBE 9', '#7aff9a', -18, 7.0, -8.2, 0]]) {
      const hm = mesh(new THREE.PlaneGeometry(4.2, 1.3), new THREE.MeshBasicMaterial({ map: holoT(s, col), transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }), { cast: false }); hm.position.set(x, y, z); hm.rotation.y = ry; futG.add(hm); }
    futG.userData.pods = [0, 1].map((i) => { const g = new THREE.Group(); g.add(rbox(2.4, 0.7, 1.2, 0.3, i ? '#f4f4f8' : '#ff6a3a', 0, 0, 0, 0.012)); g.add(rbox(1.2, 0.5, 1.0, 0.25, '#3a5a8a', 0.2, 0.45, 0, 0.01));
      const gl = mesh(new THREE.TorusGeometry(0.5, 0.06, 6, 20), K.emissive('#5af0ff', 2)); gl.rotation.x = PI / 2; gl.position.y = -0.4; g.add(gl); futG.add(g); return g; }); }

  // ================================================================ BDAY (Luis turns 70: the living room, the banner, the cake with the 7 and the 0)
  const broom = K.room({ w: 8, d: 6, h: 2.9, wall: 'wallpaper', wallColor: '#e8d4b0', floor: 'boards', floorColor: '#8a5a38', window: { wall: 'left', x: 0.4, y: 1.55, w: 1.5, h: 1.4, view: 'day', light: 1.3, curtains: '#3a7a6a' }, door: { wall: 'right', x: -1.4 }, seed: 81 });
  G.bday.add(broom.group);
  K.wallDecor(broom.decor('back'), { w: 8, h: 2.9, frames: 3, avoid: [[-2.4, 1.7, 2.4, 2.7]], seed: 83 });
  { const bt = tex(1024, 170, (c, Wd, Hd) => { c.fillStyle = '#ffd43b'; c.beginPath(); c.roundRect(4, 14, Wd - 8, Hd - 28, 30); c.fill(); c.lineWidth = 8; c.strokeStyle = '#111'; c.stroke(); stroked(c, '¡FELICES 70, LUIS!', Wd / 2, Hd / 2 + 4, 84, '#e8302a', 12); });
    const bn = mesh(new THREE.PlaneGeometry(4.2, 0.7), toonMat('#ffffff', { map: bt }), { cast: false }); bn.position.set(0, 2.2, -2.93); G.bday.add(bn);
    bunting(G.bday, [V(-3.9, 2.75, -2.9), V(3.9, 2.75, -2.9)], { n: 16 }); bunting(G.bday, [V(-3.9, 2.75, -2.9), V(-3.9, 2.75, 2.8)], { n: 12 });
    const P2 = []; P2.push(part(G_BOX, [0, 0.73, -1.0], [0, 0, 0], [2.0, 0.06, 0.95], '#7a4a2a')); for (const [dx, dz] of [[-0.9, -0.4], [0.9, -0.4], [-0.9, 0.4], [0.9, 0.4]]) P2.push(part(G_BOX, [dx, 0.36, -1.0 + dz], [0, 0, 0], [0.07, 0.72, 0.07], '#6a3e22'));
    P2.push(part(G_BOX, [-3.0, 0.3, -1.6], [0, 0, 0], [1.0, 0.6, 2.2], '#3a6a8a'), part(G_BOX, [-3.38, 0.75, -1.6], [0, 0, 0], [0.25, 0.6, 2.2], '#3a6a8a'), part(G_BOX, [-3.0, 0.55, -2.65], [0, 0, 0], [1.0, 0.3, 0.2], '#2e5a78'), part(G_BOX, [-3.0, 0.55, -0.55], [0, 0, 0], [1.0, 0.3, 0.2], '#2e5a78'));
    P2.push(part(G_BOX, [3.2, 0.5, -2.5], [0, 0, 0], [1.2, 1.0, 0.5], '#6a3e22'), part(G_CYL, [3.0, 1.12, -2.5], [0, 0, 0], [0.12, 0.22, 0.12], '#c83a5a'));
    for (let i = 0; i < 7; i++) P2.push(part(G_CYL, [-0.75 + i * 0.25, 0.81, -1.32 + 0.6 * (i % 2)], [0, 0, 0], [0.04, 0.1, 0.04], ['#e83a3a', '#3a8ae8', '#ffd43b', '#5ae87a'][i % 4]));
    for (const [x, z] of [[-0.6, -0.7], [0.6, -0.7], [-0.55, -1.3], [0.55, -1.3]]) P2.push(part(G_CYL, [x, 0.765, z], [0, 0, 0], [0.13, 0.012, 0.13], '#ffffff'));
    G.bday.add(merged(P2, 0.007));
    const cloth = mesh(new THREE.BoxGeometry(2.15, 0.02, 1.08), toonMat('#ffffff', { map: tex(128, 64, (c) => { c.fillStyle = '#fff6f0'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#ff9ab0'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 37) % 128, (i * 23) % 64, 4, 0, 7); c.fill(); } }) })); cloth.position.set(0, 0.765, -1.0); G.bday.add(outline(cloth, 0.004));
    const rug = mesh(new THREE.CircleGeometry(2.2, 32), toonMat('#a83a4a'), { cast: false }); rug.rotation.x = -PI / 2; rug.position.set(0, 0.01, -0.6); rug.scale.y = 0.7; G.bday.add(rug); }
  const bCake = cake('#f4b8c8', 1.3); bCake.position.set(0, 0.775, -0.95); G.bday.add(bCake);
  const candles = [numCandle('7', '#4ab0ff'), numCandle('0', '#ff5a8a')]; candles.forEach((cd, i) => { cd.position.set(-0.075 + i * 0.15, 0.775 + 0.39, -0.95); G.bday.add(cd); });
  const balloonsB = []; { const bT = (ch) => tex(160, 220, (c) => { c.clearRect(0, 0, 160, 220); c.font = `900 210px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = '#111'; c.strokeText(ch, 80, 114); c.fillStyle = '#e8b830'; c.fillText(ch, 80, 114); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(52, 60, 10, 26, 0.3, 0, 7); c.fill(); });
    ['7', '0'].forEach((ch, i) => { const g = new THREE.Group(); g.position.set(2.55 + i * 0.62, 1.95, -2.5); G.bday.add(g); const m = mesh(new THREE.PlaneGeometry(0.6, 0.82), toonMat('#ffffff', { map: bT(ch), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), { cast: false }); g.add(m); g.add(cylM(0.004, 0.004, 1.2, '#efefef', 0, -1.0, 0, 0, 4)); balloonsB.push(g); });
    for (let i = 0; i < 7; i++) { const b = new THREE.Group(); b.position.set(-3.5 + (i % 3) * 0.35, 2.2 + 0.25 * (i % 2), -2.5 + 0.3 * (i >> 1)); G.bday.add(b); const s = outline(mesh(new THREE.SphereGeometry(0.2, 16, 12), toonMat(['#ff4a6a', '#ffd43b', '#3ab0ff', '#5ae87a', '#c86aff'][i % 5])), 0.006); s.scale.y = 1.2; b.add(s); b.add(cylM(0.003, 0.003, 0.8, '#efefef', 0, -0.6, 0, 0, 4)); balloonsB.push(b); } }

  // ================================================================ LAB (the retirement of the scientists who studied you; the dusty file, years later)
  const lroom = K.room({ w: 10, d: 7, h: 3.2, wall: '#e4eeec', floor: 'tiles', floorColor: '#c8d4d8', window: { wall: 'back', x: 3.4, y: 1.75, w: 1.8, h: 1.4, view: 'day', light: 1.3 }, door: { wall: 'right', x: 1.2 }, wainscot: { kind: 'plaster', color: '#9ac8c4' }, seed: 91 });
  G.lab.add(lroom.group);
  { const P2 = []; P2.push(part(G_BOX, [-3.6, 0.9, -3.0], [0, 0, 0], [2.6, 0.06, 0.9], '#f0f0ec'), part(G_BOX, [-3.6, 0.45, -3.0], [0, 0, 0], [2.5, 0.86, 0.8], '#c8d8dc'));
    for (let i = 0; i < 9; i++) P2.push(part(G_CYL, [-4.6 + i * 0.25, 1.05, -3.05 + 0.2 * (i % 2)], [0, 0, 0], [0.05, 0.24, 0.05], ['#7ad8a8', '#ff8ab0', '#8ab8ff', '#ffd45a'][i % 4]));
    P2.push(part(G_BOX, [4.0, 0.74, -2.75], [0, 0, 0], [1.9, 0.05, 0.9], '#b89a70'), part(G_BOX, [4.85, 0.37, -2.75], [0, 0, 0], [0.12, 0.72, 0.8], '#9a7a50'), part(G_BOX, [3.15, 0.37, -2.75], [0, 0, 0], [0.12, 0.72, 0.8], '#9a7a50'));
    P2.push(part(G_BOX, [4.5, 1.0, -0.6], [0, 0, 0], [0.6, 2.0, 1.4], '#d8e4e8'), part(G_BOX, [1.9, 0.45, -1.8], [0, 0, 0], [1.4, 0.04, 0.8], '#f0f0ec'), part(G_BOX, [1.9, 0.22, -1.8], [0, 0, 0], [1.3, 0.44, 0.7], '#c8d8dc'));
    G.lab.add(merged(P2, 0.006));
    const ban = mesh(new THREE.PlaneGeometry(4.4, 0.72), toonMat('#ffffff', { map: tex(1024, 168, (c, Wd, Hd) => { c.fillStyle = '#3a8ac8'; c.beginPath(); c.roundRect(4, 12, Wd - 8, Hd - 24, 26); c.fill(); c.lineWidth = 8; c.strokeStyle = '#111'; c.stroke(); stroked(c, '¡FELIZ JUBILACIÓN!', Wd / 2, Hd / 2 + 4, 82, '#ffd43b', 12); }) }), { cast: false });
    ban.position.set(0.4, 2.55, -3.43); G.lab.add(ban);
    bunting(G.lab, [V(-1.8, 2.95, -3.4), V(2.6, 2.95, -3.4)], { n: 12 });
    // the whiteboard: your portrait, «SUJETO 001», equations and question marks
    const wb = mesh(new THREE.PlaneGeometry(2.4, 1.35), toonMat('#ffffff', { map: tex(768, 432, (c, Wd, Hd) => { c.fillStyle = '#f8f8f4'; c.fillRect(0, 0, Wd, Hd); c.lineWidth = 10; c.strokeStyle = '#8a9aa8'; c.strokeRect(0, 0, Wd, Hd);
      c.fillStyle = '#cfe0f0'; c.fillRect(40, 50, 220, 260); drawYou(c, 150, 170, 64); letter(c, 'SUJETO 001', 150, 350, 34, '#c83a2a');
      c.font = `700 34px ${FONT}`; c.fillStyle = '#2a4a8a'; c.textAlign = 'left'; ['edad = 25 + t', 'células: ∞', 'dt/dt = 0 ??'].forEach((s, i) => c.fillText(s, 300, 90 + i * 60));
      for (let i = 0; i < 6; i++) stroked(c, '?', 340 + i * 68, 330 + 30 * Math.sin(i * 1.7), 70 + 10 * (i % 2), '#e8302a', 8); }) }), { cast: false });
    wb.position.set(-2.4, 1.7, -3.43); G.lab.add(wb); G.lab.add(box(2.5, 1.45, 0.04, '#9aa8b0', -2.4, 1.7, -3.47, 0.004)); }
  const labCake = cake('#8ac8ff', 1.1); labCake.position.set(1.9, 0.47, -1.8); G.lab.add(labCake);
  const gift = pp(giftBox('#e8302a', '#ffd43b', 1.0));
  // the chief's desk years later: the dusty file, his glasses, the photo with the black ribbon, the empty chair with his coat
  const desk = new THREE.Group(); desk.position.set(4.0, 0.765, -2.65); G.lab.add(desk);
  const folder = new THREE.Group(); folder.position.set(-0.15, 0.0, 0.05); folder.rotation.y = 0.15; desk.add(folder);
  { const dust = '#b8b0a0'; folder.add(box(0.5, 0.012, 0.36, '#8a7a5a', 0, 0.006, 0, 0.003)); folder.add(box(0.46, 0.05, 0.33, '#f4f0e4', 0, 0.035, 0, 0.003));
    const pg = mesh(new THREE.PlaneGeometry(0.44, 0.31), toonMat('#ffffff', { map: tex(256, 180, (c, Wd, Hd) => { c.fillStyle = '#fbf8ee'; c.fillRect(0, 0, Wd, Hd); drawYou(c, 52, 64, 30); c.fillStyle = '#5a6a8a'; for (let i = 0; i < 6; i++) c.fillRect(100, 30 + i * 16, 120 - 20 * (i % 3), 6); for (let i = 0; i < 3; i++) stroked(c, '?', 70 + i * 60, 150, 44, '#e8302a', 6); }) }), { cast: false });
    pg.rotation.x = -PI / 2; pg.position.y = 0.062; folder.add(pg);
    const cover = new THREE.Group(); cover.position.set(-0.25, 0.065, 0); folder.add(cover); folder.userData.cover = cover;
    const cv = mesh(new THREE.BoxGeometry(0.5, 0.01, 0.36), [toonMat(dust), toonMat(dust), toonMat('#ffffff', { map: tex(256, 184, (c, Wd, Hd) => { c.fillStyle = '#c8b890'; c.fillRect(0, 0, Wd, Hd); c.fillStyle = '#efe6cc'; c.fillRect(30, 30, Wd - 60, 52); letter(c, 'EXPEDIENTE', Wd / 2, 46, 26, '#5a3a24'); letter(c, 'SUJETO 001', Wd / 2, 70, 22, '#c83a2a');
      c.save(); c.translate(Wd / 2, 130); c.rotate(-0.18); c.strokeStyle = '#c83a2a'; c.lineWidth = 6; c.strokeRect(-92, -22, 184, 44); letter(c, 'SIN RESOLVER', 0, 2, 26, '#c83a2a'); c.restore();
      c.fillStyle = 'rgba(200,190,170,0.55)'; for (let i = 0; i < 400; i++) c.fillRect(hash(i, 31) * Wd, hash(i, 32) * Hd, 3, 3); }) }), toonMat(dust), toonMat(dust), toonMat(dust)]);
    cv.position.set(0.25, 0, 0); cover.add(outline(cv, 0.003));
    const gl = new THREE.Group(); gl.position.set(0.05, 0.08, 0.02); folder.add(gl); folder.userData.glasses = gl; for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(0.035, 0.006, 6, 16), toonMat('#2a2a2a')); r.rotation.x = PI / 2; r.position.x = s * 0.045; gl.add(r); } gl.add(box(0.03, 0.006, 0.006, '#2a2a2a', 0, 0, 0, 0));
    const ph = new THREE.Group(); ph.position.set(0.55, 0, -0.25); ph.rotation.y = -0.35; desk.add(ph); ph.add(box(0.22, 0.28, 0.02, '#3a2a1e', 0, 0.14, 0, 0.003)); const pp2 = mesh(new THREE.PlaneGeometry(0.17, 0.22), toonMat('#ffffff', { map: tex(128, 160, (c) => { c.fillStyle = '#d8e0e8'; c.fillRect(0, 0, 128, 160); drawFace(c, 64, 84, 40, { hair: '#e6e4de', top: '#f6f6f2', glasses: '#2a2a2a', grey: true }); c.fillStyle = '#9a9a9a'; c.fillRect(30, 104, 68, 10); }) }), { cast: false }); pp2.position.set(0, 0.14, 0.012); ph.add(pp2);
    const rib = box(0.05, 0.16, 0.005, '#111111', 0.07, 0.24, 0.014, 0); rib.rotation.z = 0.7; ph.add(rib);
    const web = mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: tex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.strokeStyle = 'rgba(240,240,240,0.8)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 0.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 256, Math.sin(a) * 256); c.stroke(); } for (let r = 30; r < 256; r += 34) { c.beginPath(); c.arc(0, 0, r, 0, PI / 2); c.stroke(); } }), transparent: true, depthWrite: false, side: THREE.DoubleSide }), { cast: false });
    web.position.set(-0.55, 0.5, -0.38); web.rotation.y = 0.5; desk.add(web);
    const chair = new THREE.Group(); chair.position.set(-0.1, -0.765, 0.75); chair.rotation.y = PI + 0.3; desk.add(chair); chair.add(box(0.5, 0.06, 0.48, '#2a3a4a', 0, 0.5, 0, 0.004)); chair.add(box(0.48, 0.55, 0.06, '#2a3a4a', 0, 0.82, -0.22, 0.004)); chair.add(cylM(0.03, 0.03, 0.45, '#5a5a5a', 0, 0.25, 0, 0.003, 8)); chair.add(cylM(0.28, 0.28, 0.03, '#3a3a3a', 0, 0.03, 0, 0.003, 5));
    const lc = outline(mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.7, 16, 1, true, 0, PI), toonMat('#f6f6f2', { side: THREE.DoubleSide })), 0.008); lc.position.set(0, 0.95, -0.2); lc.rotation.y = PI; chair.add(lc); }
  const deskLamp = K.lamp(desk, { kind: 'desk', x: -0.6, y: 0, z: -0.25, shade: '#2f5a4a', power: 5, light: { intensity: 2.2, distance: 5 } });
  const labMotes = IK.cosmicDust(G.lab, { center: [3.6, 1.4, -2.4], size: [2.4, 1.8, 1.6], n: 140, cols: ['#fff4d8', '#ffffff'], s: 0.018, speed: 0.01, op: 0.7 });
