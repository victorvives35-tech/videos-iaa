// «¿Qué pasaría si fueras inmortal?» — capítulo 6: La Tierra muere (16:9). El Sol blanco que se hincha, las moléculas de
// CO2 que se van, las hojas que se secan, el bosque marrón, el árbol que riegas cada día, la sabana sin comida y los
// huesos, la costa que humea, la última botella de agua de mar, el fondo del océano seco (montañas submarinas, corales
// blanqueados, barcos hundidos), el cielo de vapor, el horno, la Tierra junto a Venus, los últimos microbios en la grieta
// de una roca, sus luces que se apagan y tú, lo único vivo, sentado sobre la Tierra muerta.
// Every chapter shares engine/stories/inm_kit.js (the protagonist, the cosmos, the cards).
import * as THREE from 'three';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline } from '../toon.js';
import { rocks, mountains, ship } from '../war.js';
import { blobGeo } from '../world.js';
import * as IK from './inm_kit.js';

const { V, PI, hash, sstep, pulse, clamp01, lerp, box, cylM, ball, glowMat, tex, letter, FONT, part, merged, shade } = IK;
// shot.js places sx for a 9:16 frame (tan * 0.5625); this chapter is 16:9, so a wanted screen x is mapped back
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK;
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 9), G_BALL = new THREE.SphereGeometry(1, 12, 9), G_CONE = new THREE.ConeGeometry(1, 1, 7);
const BONE = '#efe4c8';
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const lerpC = (a, b, k) => '#' + _c1.set(a).lerp(_c2.set(b), clamp01(k)).getHexString();
const lerp3 = (A, k) => (k < 0.5 ? lerpC(A[0], A[1], k * 2) : lerpC(A[1], A[2], k * 2 - 1));

// a limb (cylinder) from a to b, radius r0 at a and r1 at b
function limb(a, b, r0, r1, col, th = 0.012, seg = 10) {
  const d = b.clone().sub(a), L = Math.max(1e-3, d.length()), m = cylM(r1, r0, L, col, 0, 0, 0, th, seg);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
}
// a displaced ground: hf(x, z) heights, colFn(x, y, z) -> vertex colour (optional)
function terrain(root, size, seg, hf, mat, colFn) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-PI / 2);
  const p = g.attributes.position, cols = colFn ? new Float32Array(p.count * 3) : null, c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = hf(x, z); p.setY(i, y); if (cols) { c.set(colFn(x, y, z)); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; } }
  if (cols) g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals();
  const m = mesh(g, mat, { cast: false }); root.add(m); return m;
}
const noiseTex = (base, cols, n, seed, rep = 30, draw) => { const t = tex(512, 512, (c, W) => { c.fillStyle = base; c.fillRect(0, 0, W, W);
  for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.globalAlpha = 0.55; c.beginPath(); c.ellipse(hash(i, seed) * W, hash(i, seed + 1) * W, 2 + 7 * hash(i, seed + 2), 1.5 + 3 * hash(i, seed + 3), hash(i, seed + 4) * 3, 0, 7); c.fill(); }
  c.globalAlpha = 1; if (draw) draw(c, W); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t; };
// a polygon crack network (salt crust, the furnace ground, the dead basalt)
const cracks = (c, W, col, lw, seed, n = 60) => { c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round';
  for (let i = 0; i < n; i++) { let x = hash(i, seed) * W, y = hash(i, seed + 1) * W; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 5; k++) { const a = hash(i * 7 + k, seed + 2) * PI * 2; x += Math.cos(a) * 40; y += Math.sin(a) * 40; c.lineTo(x, y); } c.stroke(); } };

// ---------------------------------------------------------------- savanna animals (toon, generic). Local +z forward, feet on y = 0
const ANIMAL = {
  ele: { len: 3.0, h: 1.9, w: 1.7, leg: 1.25, legR: 0.25, col: '#a09a94', head: 0.62, neckUp: 0.1, neckFwd: 0.15 },
  gir: { len: 2.0, h: 1.2, w: 0.95, leg: 1.9, legR: 0.1, col: '#e8b850', head: 0.32, neckUp: 2.1, neckFwd: 0.5, spots: '#9a5a22' },
  zeb: { len: 1.9, h: 1.0, w: 0.75, leg: 0.95, legR: 0.09, col: '#f4f2ec', head: 0.32, neckUp: 0.55, neckFwd: 0.35, stripes: '#1e1e1e' },
  ant: { len: 1.5, h: 0.8, w: 0.6, leg: 0.95, legR: 0.07, col: '#c8864a', head: 0.27, neckUp: 0.45, neckFwd: 0.3, horns: '#3a2a1e' },
};
function animal(kind) {
  const o = ANIMAL[kind], g = new THREE.Group(), L = o.len, H = o.h, Wd = o.w, leg = o.leg, lr = o.legR, col = o.col, dark = shade(col, -0.22), th = 0.02;
  const top = leg + H * 0.42, body = new THREE.Group(); body.position.y = top; g.add(body);
  const bt = (o.stripes || o.spots) ? tex(256, 256, (c, W) => { c.fillStyle = col; c.fillRect(0, 0, W, W);
    if (o.stripes) { c.fillStyle = o.stripes; for (let i = 0; i < 13; i++) { const y = i * W / 13; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 16) c.lineTo(x, y + 5 * Math.sin(x * 0.05 + i)); for (let x = W; x >= 0; x -= 16) c.lineTo(x, y + 8 + 5 * Math.sin(x * 0.05 + i)); c.fill(); } }
    if (o.spots) { c.fillStyle = o.spots; c.strokeStyle = shade(col, 0.1); c.lineWidth = 5; for (let i = 0; i < 46; i++) { const x = hash(i, 71) * W, y = hash(i, 72) * W, r = 9 + 9 * hash(i, 73); c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2 + hash(i, k); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9); } c.closePath(); c.fill(); c.stroke(); } } }) : null;
  const torsoG = new THREE.SphereGeometry(1, 26, 18); torsoG.rotateX(PI / 2);
  const torso = outline(mesh(torsoG, toonMat(bt ? '#ffffff' : col, bt ? { map: bt } : {})), th); torso.scale.set(Wd / 2, H / 2, L / 2); body.add(torso);
  const legs = [], hipY = top - H * 0.12;
  for (const [i, z] of [[0, L * 0.3], [1, -L * 0.3]]) for (const s of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(s * Wd * 0.27, hipY, z); g.add(pv);
    pv.add(cylM(lr, lr * 0.85, hipY, o.stripes ? '#f4f2ec' : col, 0, -hipY / 2, 0, th * 0.8, 10)); const ft = ball(lr * 1.1, kind === 'ele' ? '#8a847e' : '#2a221c', 0, -hipY + lr * 0.45, lr * 0.2, th * 0.6, 10); ft.scale.set(1, 0.55, 1.2); pv.add(ft); legs.push({ pv, i, s }); }
  const nb = V(0, top + H * 0.15, L * 0.36), hp = V(0, top + H * 0.15 + o.neckUp, L * 0.5 + o.neckFwd), nr = kind === 'ele' ? H * 0.32 : H * 0.2;
  const neck = limb(nb, hp, nr, nr * 0.7, col, th); g.add(neck);
  if (o.stripes) { const mane = limb(nb.clone().add(V(0, nr * 0.9, -0.05)), hp.clone().add(V(0, nr * 0.8, -0.1)), 0.06, 0.05, '#1e1e1e', 0.008, 6); g.add(mane); }
  if (o.spots) for (let k = 0; k < 6; k++) { const p = nb.clone().lerp(hp, 0.12 + k * 0.15); const s = ball(0.07, o.spots, 0, 0, 0, 0, 8); s.position.copy(p).add(V((k % 2 ? 1 : -1) * nr * 0.62, 0, 0.02)); s.scale.set(0.4, 1, 1); g.add(s); }
  const head = new THREE.Group(); head.position.copy(hp); g.add(head);
  const hs = o.head; const sk = ball(hs, col, 0, 0, 0, th, 18); sk.scale.set(0.9, 0.88, 1.05); head.add(sk);
  if (kind !== 'ele') { const sn = ball(hs * 0.62, o.stripes ? '#2a2a2a' : shade(col, 0.08), 0, -hs * 0.25, hs * 0.85, th, 14); sn.scale.set(0.85, 0.75, 1.2); head.add(sn); }
  const lids = [];
  for (const s of [-1, 1]) { head.add(ball(hs * 0.22, '#ffffff', s * hs * 0.45, hs * 0.2, hs * 0.78, th * 0.5, 10)); head.add(ball(hs * 0.11, '#111111', s * hs * 0.5, hs * 0.2, hs * 0.94, 0, 8));
    const lid = ball(hs * 0.235, col, s * hs * 0.45, hs * 0.2, hs * 0.78, 0, 10); lid.scale.y = 0.05; head.add(lid); lids.push(lid);
    if (kind === 'ele') { const e = ball(hs * 1.05, col, s * hs * 0.95, hs * 0.05, -hs * 0.2, th, 14); e.scale.set(0.16, 1, 0.82); e.rotation.y = s * 0.5; head.add(e); }
    else { const e = ball(hs * 0.28, col, s * hs * 0.72, hs * 0.55, -hs * 0.1, th * 0.6, 10); e.scale.set(0.35, 1, 0.7); e.rotation.z = s * -0.6; head.add(e); }
    if (o.horns) { const hn = cylM(0.005, 0.035, 0.45, o.horns, s * hs * 0.35, hs * 0.95, -hs * 0.2, 0.006, 6); hn.rotation.x = -0.5; hn.rotation.z = s * -0.15; head.add(hn); }
    if (o.spots) { head.add(cylM(0.03, 0.03, 0.2, o.spots, s * hs * 0.32, hs * 0.95, -hs * 0.1, 0.006, 6)); head.add(ball(0.045, '#3a2a1a', s * hs * 0.32, hs * 1.08, -hs * 0.1, 0.004, 8)); } }
  let trunk = null;
  if (kind === 'ele') { trunk = []; let par = head; const seg = hs * 0.48;
    for (let k = 0; k < 5; k++) { const pv = new THREE.Group(); if (k === 0) pv.position.set(0, -hs * 0.3, hs * 0.85); else pv.position.set(0, -seg, 0); par.add(pv);
      const r = hs * (0.26 - k * 0.035); pv.add(cylM(r * 0.85, r, seg, col, 0, -seg / 2, 0, th * 0.6, 10)); pv.add(ball(r * 0.85, col, 0, -seg, 0, 0, 8)); trunk.push(pv); par = pv; }
    for (const s of [-1, 1]) { const tk = cylM(0.02, 0.06, 0.6, '#f4ecd8', s * hs * 0.4, -hs * 0.55, hs * 0.75, 0.006, 8); tk.rotation.x = 1.0; head.add(tk); } }
  const tail = new THREE.Group(); tail.position.set(0, top + H * 0.1, -L * 0.5); g.add(tail); tail.add(cylM(0.02, 0.03, 0.6, col, 0, -0.3, 0, 0.006, 6)); tail.add(ball(0.06, o.stripes ? '#1e1e1e' : dark, 0, -0.62, 0, 0.004, 8));
  g.userData = { legs, head, trunk, tail, lids, hp: hp.clone(),
    at(t, q = {}) { const w = q.walk ?? 0, mv = q.moving ?? (q.walk != null ? 1 : 0);
      legs.forEach((L0) => { L0.pv.rotation.x = mv * 0.32 * Math.sin(w * PI + (L0.i ? PI : 0) + (L0.s > 0 ? PI : 0)); });
      head.rotation.x = (q.nod ?? 0) + 0.04 * Math.sin(t * 1.3 + hp.x); head.rotation.y = q.look ?? 0;
      lids.forEach((l) => { l.scale.y = q.sad ? 0.55 : 0.05; });
      if (trunk) trunk.forEach((pv, k) => { pv.rotation.x = -(q.trunk ?? 0.12) - 0.1 * Math.sin(t * 2.0 + k * 0.7); });
      tail.rotation.z = 0.3 * Math.sin(t * 3.1 + L); g.position.y = mv * 0.03 * Math.abs(Math.sin(w * PI)); } };
  return g;
}
// a skeleton lying on the ground (ribs arching over the spine), len along z
function skeleton(len, seed, o = {}) {
  const P = [], r = len * 0.22;
  for (let i = 0; i < 9; i++) P.push(part(G_BALL, [0, r * 0.25, -len * 0.45 + i * len * 0.11], [0, 0, 0], r * 0.16, BONE));
  for (let i = 0; i < 6; i++) { const z = -len * 0.18 + i * len * 0.075, rr = r * (1 - Math.abs(i - 2.5) * 0.1), tg = new THREE.TorusGeometry(rr, r * 0.07, 6, 16, PI * (0.8 + 0.15 * hash(i, seed)));
    P.push(part(tg, [0, r * 0.25, z], [0, 0, 0.1 + (hash(i, seed + 1) - 0.5) * 0.3], 1, BONE)); }
  for (let i = 0; i < 4; i++) P.push(part(G_CYL, [(hash(i, seed + 3) - 0.5) * len * 0.6, r * 0.08, (hash(i, seed + 4) - 0.2) * len * 0.5], [PI / 2, hash(i, seed + 5) * 3, 0], [r * 0.08, len * 0.3, r * 0.08], BONE));
  const sk = o.skull ?? r * 0.55; P.push(part(G_BALL, [0, sk * 0.55, len * 0.55], [0, 0, 0], [sk, sk * 0.85, sk * 1.1], BONE), part(G_BALL, [0, sk * 0.35, len * 0.55 + sk * 0.9], [0, 0, 0], [sk * 0.55, sk * 0.45, sk * 0.8], BONE));
  for (const s of [-1, 1]) P.push(part(G_BALL, [s * sk * 0.45, sk * 0.7, len * 0.55 + sk * 0.7], [0, 0, 0], sk * 0.22, '#3a3228'));
  if (o.tusks) for (const s of [-1, 1]) P.push(part(new THREE.TorusGeometry(sk * 1.1, sk * 0.1, 6, 12, PI * 0.6), [s * sk * 0.5, sk * 0.2, len * 0.55 + sk * 1.5], [0, -s * PI / 2, -PI / 2], 1, '#f4ecd8'));
  return merged(P, 0.012);
}
// a tree: trunk + limbs (merged, brown) and canopy clumps (white vertex colour: the material colour paints them)
function treeParts(seed, s, x0, y0, z0, o = {}) {
  const T = [], C = [], R = (k) => hash(seed, k), trunkH = (3.2 + 1.6 * R(1)) * s, lean = (R(2) - 0.5) * 0.12;
  T.push(part(G_CYL, [x0 + lean * trunkH / 2, y0 + trunkH / 2, z0], [0, 0, -lean], [0.2 * s, trunkH, 0.2 * s], o.bark || '#6a4a30'));
  const top = V(x0 + lean * trunkH, y0 + trunkH, z0), clumps = [];
  const nb = o.limbs ?? 4;
  for (let i = 0; i < nb; i++) { const a = i / nb * PI * 2 + R(3 + i) * 1.2, up = 0.6 + 0.5 * R(10 + i), L = (1.0 + 0.8 * R(20 + i)) * s, d = V(Math.cos(a) * 0.8, up, Math.sin(a) * 0.8).normalize();
    const b0 = top.clone().add(V(0, -0.8 * s * R(30 + i), 0)), b1 = b0.clone().addScaledVector(d, L);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), e = new THREE.Euler().setFromQuaternion(q);
    T.push(part(G_CYL, b0.clone().lerp(b1, 0.5).toArray(), [e.x, e.y, e.z], [0.08 * s, L, 0.08 * s], o.bark || '#6a4a30')); clumps.push(b1); }
  clumps.push(top.clone().add(V(0, 0.6 * s, 0)));
  for (const [i, c] of clumps.entries()) { const r = (1.05 + 0.5 * R(40 + i)) * s * (o.cs ?? 1); C.push({ c, r, geo: blobGeo(r, seed * 17 + i, 1, 0.3) }); }
  return { T, C };
}
// a clump list -> one canopy mesh centred on the clumps' middle (scaled about it)
function canopyMesh(C, th = 0.03) { const ctr = C.reduce((a, q) => a.add(q.c), V()).multiplyScalar(1 / C.length);
  const P = C.map((q, i) => part(q.geo, [q.c.x - ctr.x, q.c.y - ctr.y, q.c.z - ctr.z], [0, i, 0], [1, 0.72, 1], i % 2 ? '#ffffff' : '#e4e4e4'));
  const m = merged(P, th); m.position.copy(ctr); return m; }

export async function build(ctx) {
  const { scene, tl } = ctx;
  const NAMES = ['land', 'coast', 'sea', 'crack', 'micro', 'space'];
  const O = {}; NAMES.forEach((k, i) => { O[k] = V(i * 1600, 0, 0); });
  const G = {}; for (const k of NAMES) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  Object.assign(O, { hook: O.land, landDry: O.land, coastLow: O.coast, vapor: O.sea, furnace: O.sea, sunS: O.space, earthS: O.space, sun10: O.space, venusS: O.space, endS: O.space });
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, headW, handOf, front, holdIn, seatY } = P;
  const fx = IK.fxPool(scene, 640, 4), spr = fx.spr, light = fx.light;
  const wT = (text, n = 0, after = 0) => IK.wordT(tl, text, n, after);
  const CT = {}; for (const q of tl.cues) if (q.name === 'cam') CT[q.arg.replace('!', '')] = q.t; CT.END = tl.duration;
  // framings for the 16:9 frame (sx = the wanted screen x)
  const A = (Tt, o = {}) => S.aim(Tt, { ...o, sx: SX(o.sx ?? 0.5) });
  const AF = (Pp, Tt, o = {}) => S.aimFrom(Pp, Tt, { ...o, sx: SX(o.sx ?? 0.5) });
  const HY = 1.62;
  const props = []; const pp = (o) => { o.visible = false; o.userData.s0 = o.userData.s0 || o.scale.x; scene.add(o); props.push(o); return o; };

  // ---------------------------------------------------------------- cast
  const you = IK.makeYou(ctx, 'gastada');

  // ---------------------------------------------------------------- sprites and textures of this chapter
  const LEAF_T = tex(64, 64, (c) => { c.clearRect(0, 0, 64, 64); c.fillStyle = '#ffffff'; c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.beginPath(); c.moveTo(32, 4); c.quadraticCurveTo(62, 30, 32, 60); c.quadraticCurveTo(2, 30, 32, 4); c.fill(); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(32, 10); c.lineTo(32, 55); c.stroke(); });
  const DROP_T = tex(64, 64, (c) => { c.clearRect(0, 0, 64, 64); c.fillStyle = '#7ac8ff'; c.strokeStyle = '#1a3a5a'; c.lineWidth = 4; c.beginPath(); c.moveTo(32, 6); c.quadraticCurveTo(56, 40, 32, 58); c.quadraticCurveTo(8, 40, 32, 6); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(26, 40, 4, 7, -0.3, 0, 7); c.fill(); });
  const O2_T = tex(128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.fillStyle = 'rgba(200,238,255,0.9)'; c.strokeStyle = '#1a3a5a'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill(); c.stroke(); letter(c, 'O₂', 64, 68, 54, '#1a4a8a'); c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(40, 34, 12, 7, -0.6, 0, 7); c.fill(); });
  const chipT = (txt, bg, fg, w = 256) => tex(w, 112, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = bg; c.strokeStyle = '#111'; c.lineWidth = 9; c.beginPath(); c.roundRect(8, 8, W - 16, H - 16, 44); c.fill(); c.stroke(); letter(c, txt, W / 2, H / 2 + 4, 60, fg); });
  const CO2_T = chipT('CO₂', '#ffffff', '#111111');
  const sayT = (s, col = '#ffffff') => tex(320, 200, (c, Wd, Hd) => { c.clearRect(0, 0, Wd, Hd); c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = '#111'; c.fillStyle = col; c.beginPath(); c.roundRect(10, 10, Wd - 20, Hd - 60, 40); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(80, Hd - 52); c.lineTo(60, Hd - 10); c.lineTo(130, Hd - 52); c.fill(); c.stroke(); c.fillRect(70, Hd - 57, 70, 9); letter(c, s, Wd / 2, (Hd - 50) / 2 + 12, s.length > 5 ? 60 : 76, '#111111'); });
  const HOLA_T = sayT('¿HOLA?'), DOTS_T = sayT('…', '#e8f8ff');
  const label = (root, txt, col = '#ffd43b') => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(512, 160, (c, W, H) => { c.fillStyle = '#111111'; c.beginPath(); c.roundRect(10, 10, W - 20, H - 50, 30); c.fill(); c.strokeStyle = col; c.lineWidth = 8; c.stroke(); c.beginPath(); c.moveTo(W / 2 - 24, H - 42); c.lineTo(W / 2, H - 6); c.lineTo(W / 2 + 24, H - 42); c.fill(); letter(c, txt, W / 2, (H - 40) / 2 + 6, 70, col); }), depthTest: false, transparent: true, fog: false }));
    s.renderOrder = 20; s.visible = false; root.add(s); return s; };

  // ---------------------------------------------------------------- skies (a gradient dome; the space sky; a sun disc for the ground sets)
  const sky = K.sky(scene, {}); sky.visible = false;
  const space = IK.spaceSky(scene, { seed: 23, nebula: ['#7a3a2a', '#2a4a8a', '#8a2a5a'] }); space.visible = false;
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: IK.spriteTex('glow'), color: '#fff0c0', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); sunGlow.visible = false; scene.add(sunGlow);
  const sunCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 40, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), color: '#fff8e8', fog: false, depthWrite: false, transparent: true, toneMapped: false }));
  sunCore.visible = false; scene.add(sunCore);
  const sunAt = (p, s, col, core, op = 1) => { sunGlow.visible = true; sunGlow.position.copy(p); sunGlow.scale.setScalar(s * 5); sunGlow.material.color.set(col); sunGlow.material.opacity = op; sunCore.visible = true; sunCore.position.copy(p); sunCore.scale.setScalar(s); sunCore.material.color.set(core); sunCore.material.opacity = Math.min(1, op * 1.2); };
  const dirV = (az, el) => V(Math.sin(az * PI / 180) * Math.cos(el * PI / 180), Math.sin(el * PI / 180), Math.cos(az * PI / 180) * Math.cos(el * PI / 180));
  const skyOf = (top, mid, hor) => () => { sky.visible = true; space.visible = false; sky.setColors(top, mid, hor); };
  const spaceOn = () => { sky.visible = false; space.visible = true; };
  const sunH = IK.sun({ kind: 'normal', r: 1, op: 0.75 }); sunH.visible = false; scene.add(sunH);
  const sunHAt = (P, r, kind, t) => { sunH.visible = true; sunH.userData.setKind(kind); sunH.position.copy(P); sunH.scale.setScalar(r); sunH.userData.at(t); };
  // the set-local point at screen (x, y) of framing F (from A / AF), dist metres from its camera
  const skyPt = (F, x, y, dist) => { const p = V(...F.pos), f = V(...F.look).sub(p).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), th = Math.tan(F.fov * PI / 360);
    return p.clone().addScaledVector(f.addScaledVector(r, (2 * x - 1) * th * 16 / 9).addScaledVector(u, (1 - 2 * y) * th).normalize(), dist); };

  // ================================================================ LAND: the forest edge, the meadow (macro plants), the lone tree on its mound, the savanna
  const TREE = [24, -4], HK = [2, 16], MAC = [-6.5, 7.5];
  const hL = (x, z) => 0.75 * Math.exp(-((x - TREE[0]) ** 2 + (z - TREE[1]) ** 2) / 14) + 0.22 * Math.sin(x * 0.045 + 0.6) * Math.cos(z * 0.05) + 0.06 * Math.sin(x * 0.21 + z * 0.17);
  const grassT = noiseTex('#ffffff', ['#c8c8c8', '#e0e0e0', '#a8a8a8', '#f4f4f4'], 7000, 301, 60);
  const landMat = toonMat('#c8c078', { map: grassT });
  terrain(G.land, 420, 300, hL, landMat);
  const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 0.34, 4), toonMat('#9aa848'), 3400); tufts.castShadow = false; G.land.add(tufts);
  { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let n = 0;
    for (let i = 0; n < 3400 && i < 9000; i++) { const x = -60 + 150 * hash(i, 311), z = -70 + 100 * hash(i, 312); if (Math.abs(x - TREE[0]) < 1.6 && Math.abs(z - TREE[1]) < 1.6) continue;
      const s = 0.6 + 0.9 * hash(i, 313); q.setFromEuler(e.set((hash(i, 314) - 0.5) * 0.5, 0, (hash(i, 315) - 0.5) * 0.5)); m4.compose(V(x, hL(x, z) + 0.15 * s, z), q, V(s, s, s)); tufts.setMatrixAt(n++, m4); }
    tufts.count = n; }
  mountains(G.land, { seed: 61, n: 30, dist: 240, h: [26, 62], colors: ['#a8906e', '#b89c74', '#e0d0b0'], line: 0.82 });
  // the forest (x < -13): one merged trunk mesh, a canopy per tree (its colour goes green -> brown)
  const forest = [];
  { const TR = [];
    for (let i = 0; i < 120 && forest.length < 74; i++) { const x = -80 + 66 * hash(i, 321), z = -62 + 78 * hash(i, 322); if (x > -13 - 3 * hash(i, 323)) continue; if (Math.hypot(x - MAC[0], z - MAC[1]) < 5) continue;
      const s = 0.95 + 0.5 * hash(i, 324), tp = treeParts(100 + i, s, x, hL(x, z), z); TR.push(...tp.T); const cm = canopyMesh(tp.C, 0.035); G.land.add(cm);
      forest.push({ canopy: cm, x, z, bare: hash(i, 325) < 0.45, green: ['#4a8a34', '#5a9a3a', '#3e7a30', '#6a9a3e'][i % 4], s0: 1 }); }
    G.land.add(merged(TR, 0.03)); }
  const setTreeDry = (tr, k) => { tr.canopy.visible = !(tr.bare && k > 0.9); const c = k < 0.55 ? lerpC(tr.green, '#c89a3a', k / 0.55) : lerpC('#c89a3a', '#8a5a30', (k - 0.55) / 0.45); tr.canopy.material.color.set(c); tr.canopy.scale.setScalar(1 - 0.32 * sstep(0.55, 1, k)); };
  // the meadow at the forest edge: bushes and the macro plants with big leaves
  const bushes = []; { const BP = []; for (let i = 0; i < 26; i++) { const a = hash(i, 331) * PI * 2, r = 2.2 + 7 * hash(i, 332), x = MAC[0] + Math.cos(a) * r, z = MAC[1] + Math.sin(a) * r - 2; if (Math.hypot(x - MAC[0], z - MAC[1]) < 1.6) continue;
      const s = 0.35 + 0.45 * hash(i, 333); for (let k = 0; k < 3; k++) BP.push(part(blobGeo(s * (0.7 + 0.3 * hash(k, i)), i * 5 + k, 1, 0.3), [x + (hash(k, i + 1) - 0.5) * s, hL(x, z) + s * 0.55, z + (hash(k, i + 2) - 0.5) * s], [0, 0, 0], [1, 0.75, 1], k % 2 ? '#ffffff' : '#dcdcdc')); }
    const bm = merged(BP, 0.016); G.land.add(bm); bushes.push(bm); }
  const LEAF_G = (() => { const g = new THREE.SphereGeometry(1, 18, 8); g.scale(0.085, 0.014, 0.2); g.translate(0, 0, 0.19); return g; })();
  const plants = []; // { g, leaves: [{ pv, m, d, a, up }] }
  for (let p = 0; p < 5; p++) { const g = new THREE.Group(), ang = p * 1.3, rr = p === 0 ? 0 : 0.45 + 0.25 * hash(p, 341), x = MAC[0] + Math.cos(ang) * rr, z = MAC[1] + Math.sin(ang) * rr;
    g.position.set(x, hL(x, z), z); G.land.add(g); const h = 0.75 + 0.35 * hash(p, 342); g.add(cylM(0.014, 0.022, h, '#5a8a3a', 0, h / 2, 0, 0.004, 6));
    const leaves = []; for (let i = 0; i < 9; i++) { const pv = new THREE.Group(), y = h * (0.25 + 0.75 * i / 8), a = i * 2.4 + p; pv.position.set(0, y, 0); pv.rotation.order = 'YXZ'; pv.rotation.y = a; g.add(pv);
      const mat = toonMat('#4a9a3a'), m = outline(mesh(LEAF_G, mat), 0.005); m.scale.setScalar(1.25 - 0.06 * i); pv.add(m); const rib = cylM(0.003, 0.003, 0.36, '#2e6a24', 0, 0.012, 0.19, 0, 4); rib.rotation.x = PI / 2; m.add(rib);
      leaves.push({ pv, m, mat, d: hash(i * 5 + p, 343), up: -0.55 + 0.25 * hash(i, p + 344) }); }
    plants.push({ g, leaves }); }
  const setPlants = (k, t, o = {}) => plants.forEach((pl, p) => pl.leaves.forEach((L0, i) => { const kk = clamp01((k - L0.d * 0.45) / 0.55), sway = 0.04 * Math.sin(t * 2.1 + i + p);
    L0.mat.color.set(kk < 0.5 ? lerpC('#4a9a3a', '#c8a83a', kk * 2) : lerpC('#c8a83a', '#7a4a22', kk * 2 - 1)); L0.pv.rotation.x = L0.up + 1.1 * sstep(0.3, 1, kk) + sway; L0.m.scale.x = (1.25 - 0.06 * i) * (1 - 0.35 * sstep(0.5, 1, kk));
    L0.m.visible = !(o.drop && kk > 0.98 && hash(i, p) < 0.4); }));
  // CO2 molecules round the plants
  const mols = Array.from({ length: 13 }, (_, i) => { const g = new THREE.Group(); g.add(ball(0.026, '#3a3a3e', 0, 0, 0, 0.003, 12)); for (const s of [-1, 1]) g.add(ball(0.021, '#e8402a', s * 0.042, 0, 0, 0.003, 12)); const bond = cylM(0.006, 0.006, 0.084, '#ffffff', 0, 0, 0, 0, 6); bond.rotation.z = PI / 2; g.add(bond); g.visible = false; G.land.add(g); return g; });
  const MOL0 = [[0.15, 1.02, 0.3], [-0.3, 0.82, -0.25], [0.55, 0.62, -0.1]];
  const molAt = (i, t, away) => { const b = i < 3 ? V(MAC[0] + MOL0[i][0], MOL0[i][1], MAC[1] + MOL0[i][2]) : V(MAC[0] + 0.3 + (hash(i, 351) - 0.5) * 1.5, 0.55 + 0.6 * hash(i, 352), MAC[1] + 0.4 + (hash(i, 353) - 0.5) * 1.0);
    b.add(V(0.12 * Math.sin(t * 0.9 + i), 0.08 * Math.sin(t * 1.3 + i * 2), 0.1 * Math.cos(t * 0.8 + i))); const a = clamp01(away - hash(i, 354) * 0.5) * 2; b.add(V(0.4 * a, 2.2 * a * a, -0.3 * a)); return { p: b, a }; };
  // the lone tree on its mound: trunk + limbs (merged), five clumps that brown and shrink one by one
  const lone = { g: new THREE.Group(), clumps: [] }; G.land.add(lone.g);
  { const y0 = hL(...TREE) - 0.05, tp = treeParts(77, 0.85, TREE[0], y0, TREE[1], { limbs: 5, cs: 0.85 }); lone.g.add(merged(tp.T, 0.03));
    tp.C.forEach((q, i) => { const m = merged([part(q.geo, [0, 0, 0], [0, i, 0], [1, 0.75, 1], '#ffffff')], 0.03); m.position.copy(q.c); lone.g.add(m); lone.clumps.push({ m, c: q.c.clone(), r: q.r, d: hash(i, 361) }); });
    rocks(G.land, [[TREE[0] + 1.3, TREE[1] + 0.9, 0.35], [TREE[0] - 1.1, TREE[1] - 1.2, 0.28], [TREE[0] + 0.4, TREE[1] - 1.5, 0.2]].map(([x, z, r]) => [x, z, r, r * 0.7, hL(x, z) - 0.05]), '#9a8a74', { seed: 17 }); }
  const setLone = (k, t) => lone.clumps.forEach((q) => { const kk = clamp01((k - q.d * 0.35) / 0.65); q.m.visible = kk < 0.97; q.m.scale.setScalar(Math.max(0.01, 1 - 0.85 * sstep(0.45, 1, kk)) * (1 + 0.015 * Math.sin(t * 2 + q.d * 9)));
    q.m.material.color.set(kk < 0.5 ? lerpC('#5a9a3a', '#c8a83a', kk * 2) : lerpC('#c8a83a', '#8a5a2a', kk * 2 - 1)); });
  const leafFall = (C0, t, t0, n, R, col, dur = 1.6, size = 0.12) => { for (let i = 0; i < n; i++) { const a = t - t0 - hash(i, 371) * 0.6; if (a < 0 || a > dur) continue; const u = a / dur;
    const p = C0.clone().add(V((hash(i, 372) - 0.5) * R * 2 + 0.3 * Math.sin(a * 5 + i), (hash(i, 373) - 0.3) * R - 3.2 * u * u * (1 + hash(i, 374)), (hash(i, 375) - 0.5) * R * 2 + 0.3 * Math.cos(a * 4 + i)));
    spr(LEAF_T, p, size * (0.7 + 0.6 * hash(i, 376)), { col, rot: a * 4 + i, op: 1 - sstep(0.8, 1, u) }); } };
  // the savanna: dead flat-topped trees, termite mounds, rocks; the herd; the bones
  const acacia = (seed, s) => { const P = [], h = 3.2 * s; P.push(part(G_CYL, [0, h / 2, 0], [0, 0, 0.05], [0.14 * s, h, 0.14 * s], '#5a4434'));
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + hash(seed, i), L = 1.6 * s; P.push(part(G_CYL, [Math.cos(a) * L * 0.35, h + L * 0.25, Math.sin(a) * L * 0.35], [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9], [0.06 * s, L, 0.06 * s], '#5a4434')); }
    return merged(P, 0.02); };
  const SAV = []; for (let i = 0; i < 16; i++) { const x = 34 + 110 * hash(i, 381), z = -95 + 90 * hash(i, 382), a = acacia(i, 0.8 + 0.6 * hash(i, 383)); a.position.set(x, hL(x, z), z); a.rotation.y = hash(i, 384) * 6; G.land.add(a); SAV.push(a); }
  for (let i = 0; i < 5; i++) { const x = 40 + 70 * hash(i, 391), z = -80 + 60 * hash(i, 392), tm = cylM(0.2, 0.9, 2.2 + hash(i, 393), '#b8743e', x, hL(x, z) + 1.0, z, 0.03, 9); G.land.add(tm); }
  rocks(G.land, Array.from({ length: 18 }, (_, i) => { const x = 30 + 100 * hash(i, 401), z = -90 + 95 * hash(i, 402), r = 0.4 + 1.2 * hash(i, 403); return [x, z, r, r * 0.6, hL(x, z) - 0.1]; }), '#a89478', { seed: 23 });
  const herd = [['ele', 51.2, -30.0], ['gir', 55.8, -32.6], ['zeb', 47.6, -30.6], ['zeb', 49.4, -33.4], ['ant', 53.6, -33.2]].map(([k, x, z]) => { const a = animal(k); G.land.add(a); a.userData.x0 = x; a.userData.z0 = z; a.visible = false; return a; });
  const bushB = merged(Array.from({ length: 3 }, (_, k) => part(G_CYL, [0.15 * k - 0.15, 0.35, 0], [0.4 * (k - 1), 0, 0.3], [0.025, 0.8, 0.025], '#6a5038')), 0.01); bushB.position.set(52.6, hL(52.6, -28.2), -28.2); G.land.add(bushB);
  const bones = [skeleton(3.0, 5, { tusks: true, skull: 0.5 }), skeleton(1.8, 9), skeleton(1.4, 13)];
  bones.forEach((b, i) => { const [x, z, ry] = [[41.4, -40.6, 2.2], [47, -47, -0.6], [36, -50, 1.1]][i]; b.position.set(x, hL(x, z) - 0.04, z); b.rotation.y = ry; b.visible = false; G.land.add(b); });
  const SKULL = [41.4, -40.6];
  // props: the watering can
  const can = pp(new THREE.Group()); { can.add(cylM(0.12, 0.13, 0.24, '#3a8a6a', 0, 0, 0, 0.006, 18)); can.add(cylM(0.122, 0.122, 0.03, '#2a6a52', 0, 0.12, 0, 0.004, 18)); can.add(cylM(0.135, 0.135, 0.025, '#c8402a', 0, -0.06, 0, 0, 18));
    const sp = cylM(0.018, 0.028, 0.36, '#3a8a6a', 0, 0.05, 0.22, 0.004, 8); sp.rotation.x = 0.95; can.add(sp); const rose = cylM(0.045, 0.02, 0.06, '#2a6a52', 0, 0.16, 0.37, 0.004, 10); rose.rotation.x = 0.95; can.add(rose);
    const hd = mesh(new THREE.TorusGeometry(0.1, 0.014, 6, 16, PI), toonMat('#2a6a52')); hd.position.set(0, 0.13, -0.02); hd.rotation.y = PI / 2; can.add(outline(hd, 0.003)); can.userData.tip = V(0, 0.18, 0.4); }

  // ================================================================ COAST: the rocky shore, the sea that steams and drops, the last rock pool
  const POOL = [3.2, -9.0];
  const hC = (x, z) => { const s = z > 0 ? 0.45 + 0.03 * z : 0.45 + 0.2 * z, n = 0.18 * Math.sin(x * 0.37 + z * 0.21) + 0.12 * Math.cos(x * 0.19 - z * 0.33); return Math.max(-9.5, s + n * (z < 1 ? 1.4 : 0.6)); };
  const coastCol = (x, y) => (y > 0.55 ? (hash(Math.floor(x * 3), Math.floor(y * 9)) < 0.5 ? '#dcc490' : '#d0b682') : y > -1.6 ? '#8a7a5e' : y > -5 ? '#6e7458' : '#5a6650');
  terrain(G.coast, 300, 220, hC, toonMat('#ffffff', { vertexColors: true, map: noiseTex('#ffffff', ['#d0d0d0', '#e4e4e4', '#b8b8b8'], 5000, 411, 50) }), coastCol);
  for (const [x, z, r, h] of [[-27, -4, 13, 20], [31, -8, 15, 24], [-62, -40, 24, 26], [70, -60, 28, 30], [-40, 10, 10, 14], [46, 8, 12, 15]]) { const g = blobGeo(1, Math.round(x * 7 + z), 3, 0.28); const m = outline(mesh(g, toonMat('#8e7e6a')), 0.12); m.scale.set(r, h, r * 0.8); m.position.set(x, h * 0.32 + hC(x, z), z); G.coast.add(m); }
  rocks(G.coast, Array.from({ length: 40 }, (_, i) => { const x = -22 + 46 * hash(i, 421), z = -30 + 36 * hash(i, 422), r = 0.3 + 1.1 * hash(i, 423) * (z < -3 ? 1.4 : 0.8); return [x, z, r, r * 0.6, hC(x, z) - 0.15]; }).filter(([x, z]) => Math.hypot(x - POOL[0], z - POOL[1]) > 2.2 && Math.hypot(x + 3, z - 1.4) > 1.5 && Math.hypot(x + 1.8, z - 5) > 3.6 && !(x > -1 && x < 6 && z > -6 && z < 2)), '#7e7262', { seed: 29 });
  { const SW = []; for (let i = 0; i < 70; i++) { const x = -20 + 40 * hash(i, 431), z = -26 + 22 * hash(i, 432); if (Math.hypot(x - POOL[0], z - POOL[1]) < 1.6) continue; for (let k = 0; k < 4; k++) SW.push(part(G_CONE, [x + (hash(k, i) - 0.5) * 0.5, hC(x, z) + 0.03, z + (hash(k, i + 1) - 0.5) * 0.5], [PI / 2, hash(k, i + 2) * 6, 0], [0.06, 0.5 + 0.4 * hash(k, i + 3), 0.02], k % 2 ? '#3a5a2a' : '#4a4a22')); }
    G.coast.add(merged(SW, 0.006)); }
  const rockSeat = outline(mesh(blobGeo(1, 5, 2, 0.2), toonMat('#8a7a68')), 0.02); rockSeat.scale.set(0.7, 0.45, 0.6); rockSeat.position.set(-3, hC(-3, 1.4) + 0.12, 1.4); G.coast.add(rockSeat);
  const waveT = tex(512, 512, (c, W) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, W); c.strokeStyle = '#d6eef8'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = hash(i, 441) * W, y = hash(i, 442) * W, L = 20 + 40 * hash(i, 443); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y - 6, x + L, y); c.stroke(); } });
  waveT.wrapS = waveT.wrapT = THREE.RepeatWrapping; waveT.repeat.set(70, 70);
  const seaMat = toonMat('#3a8ac0', { map: waveT, transparent: true, opacity: 0.9 });
  const sea = mesh(new THREE.PlaneGeometry(1400, 1400), seaMat, { cast: false }); sea.rotation.x = -PI / 2; G.coast.add(sea);
  const pool = new THREE.Group(); pool.position.set(POOL[0], hC(...POOL), POOL[1]); G.coast.add(pool);
  { rocks(pool, Array.from({ length: 11 }, (_, i) => { const a = i / 11 * PI * 2; return [Math.cos(a) * 0.95, Math.sin(a) * 0.8, 0.3 + 0.15 * hash(i, 451), 0.3, -0.08]; }), '#7a6e5e', { seed: 31 });
    pool.add(mesh(new THREE.CircleGeometry(0.95, 24).rotateX(-PI / 2).translate(0, -0.06, 0), toonMat('#5a5a44'), { cast: false })); }
  const poolW = mesh(new THREE.CircleGeometry(0.8, 28).rotateX(-PI / 2), toonMat('#4aa0d0', { transparent: true, opacity: 0.85 }), { cast: false }); poolW.position.y = 0.02; pool.add(poolW);
  // the bottle (the last sea water) and its cork
  const bottle = pp(new THREE.Group());
  { const glass = new THREE.MeshToonMaterial({ color: '#bfe8d0', transparent: true, opacity: 0.42, gradientMap: IK.PLANET_GRAD(), depthWrite: false });
    const body = outline(mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.2, 18), glass, { cast: false }), 0.004); body.position.y = 0.1; bottle.add(body);
    const sh = outline(mesh(new THREE.SphereGeometry(0.048, 18, 8, 0, PI * 2, 0, PI / 2), glass, { cast: false }), 0.004); sh.position.y = 0.2; bottle.add(sh);
    const nk = outline(mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.07, 12), glass, { cast: false }), 0.003); nk.position.y = 0.27; bottle.add(nk);
    const fill = mesh(new THREE.CylinderGeometry(0.043, 0.043, 1, 16), toonMat('#3a9ae8', { transparent: true, opacity: 0.85 }), { cast: false }); bottle.add(fill);
    const cork = cylM(0.019, 0.016, 0.04, '#b8844a', 0, 0.31, 0, 0.003, 10); bottle.add(cork);
    bottle.userData = { fill, cork, set(k, ck) { fill.visible = k > 0.01; fill.scale.y = Math.max(0.001, 0.19 * k); fill.position.y = 0.01 + 0.095 * k; cork.visible = ck > 0.01; cork.position.y = 0.33 - 0.03 * ck; } }; }

  // ================================================================ SEA: the dry ocean floor (salt crust, seamounts with salt rings, bleached corals, wrecks)
  const hS = (x, z) => 0.55 * Math.sin(x * 0.05 + 1) * Math.cos(z * 0.045) + 0.22 * Math.sin(x * 0.17 - z * 0.11) + 0.08 * Math.sin(x * 0.6 + z * 0.4);
  const saltT = noiseTex('#ffffff', ['#e4e0d6', '#d6d0c4', '#f4f2ec'], 4000, 461, 26, (c, W) => cracks(c, W, 'rgba(150,140,120,0.55)', 3, 462, 70));
  const saltMat = toonMat('#efe6d2', { map: saltT });
  const hotT = noiseTex('#5a4436', ['#4a362a', '#6a5240', '#3a2a22'], 3000, 463, 26, (c, W) => cracks(c, W, '#ffb050', 4, 462, 70));
  const hotEm = noiseTex('#000000', ['#000000'], 1, 464, 26, (c, W) => cracks(c, W, '#ff7a20', 5, 462, 70));
  const hotMat = toonMat('#ffffff', { map: hotT, emissive: new THREE.Color('#ff8a3a'), emissiveMap: hotEm, emissiveIntensity: 1.2 });
  const seaFloor = terrain(G.sea, 700, 260, hS, saltMat);
  const seamount = (x, z, r, h, seed) => { const g = new THREE.ConeGeometry(r, h, 40, 44, true), p = g.attributes.position, cols = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), a = Math.atan2(Z, X), yy = Y + h / 2, k = 1 + 0.16 * Math.sin(a * 5 + seed) + 0.09 * Math.sin(a * 11 + yy * 0.12 + seed * 2) + 0.06 * Math.sin(yy * 0.3 + seed); p.setXYZ(i, X * k, Y, Z * k); }
    for (let i = 0; i < p.count; i++) { const yy = p.getY(i) + h / 2, a = Math.atan2(p.getZ(i), p.getX(i)), ring = Math.cos((yy + 3 * Math.sin(a * 3 + seed)) * PI * 2 / 12), salt = sstep(0.55, 0.9, ring), foot = 1 - sstep(h * 0.08, h * 0.2, yy);
      c.set(lerpC(lerpC('#7a6c60', '#92836f', 0.5 + 0.5 * Math.sin(a * 7 + yy * 0.2 + seed)), '#f2ece0', Math.max(salt * 0.9, foot))); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals();
    const m = outline(mesh(g, toonMat('#ffffff', { vertexColors: true }), { cast: false }), r * 0.004); m.position.set(x, h / 2 + hS(x, z) - 4, z); G.sea.add(m); return m; };
  [[-58, -62, 52, 78, 1], [66, -84, 62, 96, 2], [6, -175, 85, 120, 3], [-150, -50, 60, 70, 4], [165, -40, 66, 74, 5], [-110, -160, 70, 90, 6], [120, -170, 70, 95, 7]].forEach((a) => seamount(...a));
  { const CR = [], coral = (x, z, s, seed) => { const y = hS(x, z); const col = ['#ece6da', '#ded6c8', '#e8d0c8', '#d8d4cc'][seed % 4];
      for (let k = 0; k < 6; k++) { const a = hash(k, seed) * 6, L = (0.4 + 0.5 * hash(k, seed + 1)) * s; CR.push(part(G_CYL, [x + Math.cos(a) * 0.15 * s, y + L / 2, z + Math.sin(a) * 0.15 * s], [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], [0.05 * s, L, 0.05 * s], col), part(G_BALL, [x + Math.cos(a) * (0.15 * s + 0.5 * L * 0.48), y + L * 0.92, z + Math.sin(a) * (0.15 * s + 0.5 * L * 0.48)], [0, 0, 0], 0.07 * s, col)); }
      if (seed % 3 === 0) CR.push(part(G_BALL, [x + 0.5 * s, y + 0.2 * s, z], [0, 0, 0], [0.45 * s, 0.35 * s, 0.45 * s], '#d8cfc0'));
      if (seed % 4 === 1) CR.push(part(G_CYL, [x - 0.4 * s, y + 0.45 * s, z], [0, hash(seed, 3) * 3, PI / 2], [0.4 * s, 0.03, 0.4 * s], '#e0c4bc')); };
    for (let i = 0; i < 150; i++) { const ring = i % 3, [cx, cz, R0] = [[-58, -62, 46], [66, -84, 56], [6, -175, 78]][ring], a = hash(i, 471) * PI * 2, r = R0 * (0.95 + 0.4 * hash(i, 472)); coral(cx + Math.cos(a) * r, cz + Math.sin(a) * r, 1.2 + 1.6 * hash(i, 473), i); }
    for (let i = 0; i < 70; i++) { const x = -30 + 70 * hash(i, 474), z = -40 + 46 * hash(i, 475); if (Math.abs(z - 2) < 3.5 && x < 6) continue; coral(x, z, 0.6 + 0.9 * hash(i, 476), i + 7); }
    G.sea.add(merged(CR, 0.012));
    const SW = []; for (let i = 0; i < 90; i++) { const x = -30 + 70 * hash(i, 481), z = -30 + 40 * hash(i, 482); for (let k = 0; k < 3; k++) SW.push(part(G_CONE, [x + (hash(k, i) - 0.5) * 0.6, hS(x, z) + 0.03, z + (hash(k, i + 1) - 0.5) * 0.6], [PI / 2, hash(k, i + 2) * 6, 0], [0.07, 0.7 + 0.6 * hash(k, i + 3), 0.02], k % 2 ? '#5a4a2a' : '#4a3e2a')); }
    for (let i = 0; i < 60; i++) { const x = -20 + 50 * hash(i, 483), z = -14 + 24 * hash(i, 484), y = hS(x, z); if (i % 3 === 0) { for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; SW.push(part(G_CONE, [x + Math.cos(a) * 0.09, y + 0.02, z + Math.sin(a) * 0.09], [PI / 2, 0, -a + PI / 2], [0.05, 0.18, 0.02], '#d88a5a')); } }
      else SW.push(part(G_CONE, [x, y + 0.05, z], [0.3, hash(i, 485) * 6, 0], [0.07, 0.12, 0.07], i % 2 ? '#f0dcc8' : '#e8c0a0')); }
    G.sea.add(merged(SW, 0.006)); }
  rocks(G.sea, Array.from({ length: 30 }, (_, i) => { const x = -40 + 90 * hash(i, 491), z = -45 + 50 * hash(i, 492), r = 0.4 + 1.6 * hash(i, 493); return [x, z, r, r * 0.6, hS(x, z) - 0.1]; }).filter(([x, z]) => Math.abs(z - 2) > 3 && Math.hypot(x - 13.5, z + 7) > 6), '#7a6e64', { seed: 37 });
  // the wrecks: a wooden sailing ship on its side (half buried) and a rusted freighter
  const WRK = [13.5, -9];
  const galleon = new THREE.Group(); G.sea.add(galleon);
  { const plank = tex(256, 128, (c, W, H) => { c.fillStyle = '#8a6440'; c.fillRect(0, 0, W, H); c.strokeStyle = '#5a3e26'; c.lineWidth = 3; for (let y = 0; y < H; y += 14) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(240,236,220,0.35)'; c.beginPath(); c.ellipse(hash(i, 501) * W, hash(i, 502) * H, 6 + 10 * hash(i, 503), 3, 0, 0, 7); c.fill(); } });
    const hg = new THREE.CylinderGeometry(1.7, 1.7, 9, 18, 6, true, PI, PI); hg.rotateZ(PI / 2); const p = hg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), f = x > 2 ? 1 - 0.75 * ((x - 2) / 2.5) ** 1.5 : x < -3.5 ? 1 - 0.15 * (-3.5 - x) : 1; p.setY(i, p.getY(i) * f * 0.85); p.setZ(i, p.getZ(i) * f * 0.75); } hg.computeVertexNormals();
    const hull = outline(mesh(hg, toonMat('#ffffff', { map: plank, side: THREE.DoubleSide })), 0.05); galleon.add(hull);
    galleon.add(box(8.4, 0.14, 2.3, '#7a5636', -0.3, -0.02, 0, 0.03)); galleon.add(box(2.2, 1.5, 2.3, '#7a5232', -3.6, 0.72, 0, 0.03)); galleon.add(box(2.3, 0.18, 2.4, '#5a3e26', -3.6, 1.5, 0, 0.02));
    for (const z of [-1.16, 1.16]) for (let k = 0; k < 3; k++) galleon.add(box(0.3, 0.28, 0.06, '#2a1e14', -3.9 + k * 0.6, 0.9, z, 0)); const mast = cylM(0.14, 0.17, 3.6, '#6a4a2e', 0.6, 1.7, 0, 0.03, 8); mast.rotation.z = 0.25; galleon.add(mast);
    const yard = cylM(0.07, 0.07, 2.6, '#6a4a2e', 0.2, 2.9, 0, 0.02, 6); yard.rotation.x = PI / 2; yard.rotation.y = 0.3; galleon.add(yard); const bs = cylM(0.06, 0.1, 2.4, '#6a4a2e', 5.2, 0.4, 0, 0.02, 6); bs.rotation.z = -1.1; galleon.add(bs);
    const sail = mesh(new THREE.PlaneGeometry(1.8, 1.4, 6, 4), toonMat('#d8ccb0', { side: THREE.DoubleSide })); sail.position.set(0.35, 2.1, 0.06); sail.rotation.set(0.1, 0.3, 0.2); galleon.add(outline(sail, 0.01));
    galleon.position.set(WRK[0], hS(...WRK) + 0.75, WRK[1]); galleon.rotation.set(0.05, -0.5, 0.42); }
  const freighter = ship(56); freighter.scale.setScalar(0.42); freighter.position.set(46, hS(46, -40) - 1.6, -40); freighter.rotation.set(0.05, 0.9, 0.32); G.sea.add(freighter); IK.grey(freighter, 0.72, '#8a4a26');
  const anchor = new THREE.Group(); { anchor.add(cylM(0.06, 0.06, 1.3, '#5a3a2a', 0, 0.65, 0, 0.01, 8)); const arm = mesh(new THREE.TorusGeometry(0.45, 0.06, 6, 16, PI), toonMat('#5a3a2a')); arm.rotation.z = PI; arm.position.y = 0.4; anchor.add(outline(arm, 0.01)); const ar = mesh(new THREE.TorusGeometry(0.12, 0.04, 6, 12), toonMat('#5a3a2a')); ar.position.y = 1.36; anchor.add(ar); }
  anchor.position.set(9.8, hS(9.8, -5.4) + 0.05, -5.4); anchor.rotation.set(0.2, 0.6, 1.3); G.sea.add(anchor);
  // the ghost sea level of dry2 (a translucent surface high above, fish silhouettes)
  const ghost = mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshBasicMaterial({ color: '#5ac8ff', map: waveT, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, fog: false }), { cast: false }); ghost.rotation.x = -PI / 2; ghost.position.y = 135; G.sea.add(ghost);
  const FISH_T = tex(128, 64, (c) => { c.clearRect(0, 0, 128, 64); c.fillStyle = 'rgba(20,60,110,0.9)'; c.beginPath(); c.ellipse(56, 32, 40, 16, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(92, 32); c.lineTo(124, 12); c.lineTo(124, 52); c.fill(); });
  // the vapour deck (venus!)
  const puffs = Array.from({ length: 36 }, (_, i) => ({ a: hash(i, 511) * PI * 2, r: 30 + 140 * hash(i, 512), y: 34 + 40 * hash(i, 513), s: 40 + 60 * hash(i, 514), d: hash(i, 515) }));

  // ================================================================ CRACK: the dead world, the boulder with the crack (the last microbes inside)
  const hK = (x, z) => 0.3 * Math.sin(x * 0.07 + 2) * Math.cos(z * 0.06) + 0.12 * Math.sin(x * 0.23 - z * 0.19);
  const basT = noiseTex('#ffffff', ['#c8c0b8', '#a8a098', '#e0d8d0'], 5000, 521, 30, (c, W) => cracks(c, W, 'rgba(40,30,24,0.6)', 3, 522, 60));
  terrain(G.crack, 500, 220, hK, toonMat('#6a5a50', { map: basT }));
  mountains(G.crack, { seed: 67, n: 28, dist: 200, h: [20, 50], colors: ['#4a3e38', '#5a4a40', '#7a6050'], line: 0.9 });
  rocks(G.crack, Array.from({ length: 34 }, (_, i) => { const a = hash(i, 531) * PI * 2, r = 6 + 50 * hash(i, 532), x = Math.cos(a) * r, z = Math.sin(a) * r - 6, s = 0.3 + 1.4 * hash(i, 533); return [x, z, s, s * 0.6, hK(x, z) - 0.1]; }).filter(([x, z]) => Math.hypot(x, z - 3) > 5), '#5a4e46', { seed: 41 });
  const BLD = [0, -1.6];
  const boulder = outline(mesh(blobGeo(1, 9, 3, 0.18), toonMat('#6e6258')), 0.03); boulder.scale.set(1.9, 1.45, 1.55); boulder.position.set(BLD[0], hK(...BLD) + 0.9, BLD[1]); G.crack.add(boulder);
  boulder.updateMatrixWorld(true); G.crack.updateMatrixWorld(true);
  const FIS = (() => { const rc = new THREE.Raycaster(W3('crack', 0.3, 0.75, 8), V(0, 0, -1)); const h = rc.intersectObject(boulder, false)[0]; return h ? h.point.clone().sub(O.crack) : V(0.3, 0.75, BLD[1] + 1.4); })();
  const fissure = new THREE.Group(); fissure.position.copy(FIS); G.crack.add(fissure);
  { const sl = mesh(new THREE.PlaneGeometry(0.16, 1.15, 1, 6), new THREE.MeshBasicMaterial({ color: '#0e0806' }), { cast: false }); const p = sl.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (0.4 + 0.6 * Math.sin(PI * (p.getY(i) / 1.15 + 0.5))) + 0.04 * Math.sin(p.getY(i) * 9)); sl.position.set(0, 0.05, 0.03); fissure.add(sl);
    const lip = mesh(new THREE.TorusGeometry(0.1, 0.025, 5, 12), toonMat('#4a3e36')); lip.scale.set(0.9, 6.2, 0.6); lip.position.set(0, 0.05, 0.02); fissure.add(lip); }
  const fisGlow = (k, t, n = 6) => { if (k < 0.01) return; for (let i = 0; i < n; i++) { const y = -0.4 + 0.85 * hash(i, 541) + 0.03 * Math.sin(t * 2 + i); spr('glow', W3('crack', FIS.x + 0.01 * Math.sin(t * 3 + i), FIS.y + y, FIS.z + 0.06), 0.28 * (0.7 + 0.3 * Math.sin(t * 3.1 + i * 2)), { add: true, col: ['#7af07a', '#5ae8e8', '#ff8ad8'][i % 3], op: 0.75 * k }); }
    light(W3('crack', FIS.x, FIS.y, FIS.z + 0.4), '#8affc8', 1.6 * k, 3.5); };

  // ================================================================ MICRO: inside the crack (magnified): rock walls, the glowing microbes
  { const wall = (x, y, z, sx, sy, sz, seed, col) => { const m = outline(mesh(blobGeo(1, seed, 3, 0.22), toonMat(col)), 0.03); m.scale.set(sx, sy, sz); m.position.set(x, y, z); G.micro.add(m); };
    wall(-2.7, 1.6, -3, 1.5, 3.4, 9.5, 101, '#5e524a'); wall(2.7, 1.6, -3, 1.5, 3.4, 9.5, 102, '#62564c'); wall(0, 4.6, -4, 2.8, 1.2, 9, 103, '#564a42'); wall(0, -0.9, -3, 3.2, 1.1, 10, 104, '#4e4440');
    wall(-1.7, 0.4, -1.2, 0.7, 0.6, 0.9, 105, '#6a5c52'); wall(1.6, 1.0, -3.6, 0.6, 0.5, 0.8, 106, '#6a5c52'); wall(-1.5, 2.4, -5.4, 0.6, 0.5, 0.9, 107, '#6a5c52'); wall(1.3, 0.2, 1.2, 0.6, 0.4, 0.8, 108, '#6a5c52');
    wall(0, -0.2, -12.5, 3, 4, 1.5, 109, '#3e3632');
    const out = mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ fog: false, map: tex(64, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#c86a3a'); g.addColorStop(0.5, '#ffb070'); g.addColorStop(1, '#8a4a2a'); c.fillStyle = g; c.fillRect(0, 0, 64, 256); }) }), { cast: false }); out.position.set(0, 2, 30); out.rotation.y = PI; G.micro.add(out); }
  const MIC = [[-1.05, 0.62, -0.9, 0.3, '#7af07a'], [0.95, 1.35, -2.1, 0.26, '#5ae8e8'], [-0.55, 0.32, -3.1, 0.32, '#ff8ad8'], [0.35, 0.3, 0.7, 0.24, '#ffe05a'], [1.05, 0.62, 1.5, 0.22, '#7af07a'],
    [-1.0, 1.95, -0.3, 0.2, '#5ae8e8'], [0.55, 0.35, -4.5, 0.28, '#7af07a'], [-0.45, 1.25, -5.6, 0.24, '#ff8ad8'], [0.85, 2.15, -3.7, 0.21, '#ffe05a']];
  const microbes = MIC.map(([x, y, z, r, col], i) => { const g = new THREE.Group(); g.position.set(x, y, z); G.micro.add(g);
    const mat = toonMat(col, { emissive: new THREE.Color(col), emissiveIntensity: 0.55 }); const b = outline(mesh(blobGeo(r, 200 + i, 2, 0.14), mat), 0.012); g.add(b);
    const eyes = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * r * 0.34, r * 0.22, r * 0.86); g.add(e); e.add(ball(r * 0.2, '#ffffff', 0, 0, 0, 0.004, 10)); e.add(ball(r * 0.1, '#111111', 0, 0, r * 0.13, 0, 8)); eyes.push(e); }
    const cil = []; for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2, c = cylM(0.004, 0.012, r * 0.5, shade(col, -0.15), 0, 0, 0, 0, 4); const pv = new THREE.Group(); pv.position.set(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, -r * 0.1); pv.rotation.z = a - PI / 2; c.position.y = r * 0.25; pv.add(c); g.add(pv); cil.push(pv); }
    g.rotation.y = (hash(i, 551) - 0.5) * 1.4; return { g, mat, eyes, cil, col, r, ph: hash(i, 552) * 6 }; });
  const microAt = (t, onK) => microbes.forEach((m, i) => { const k = onK(i), sq = Math.sin(t * 3 + m.ph);
    m.mat.emissiveIntensity = 0.6 * k; m.mat.color.set(lerpC('#5a5652', m.col, k)); m.g.scale.set(1 + 0.06 * sq * k, 1 - 0.06 * sq * k, 1);
    m.eyes.forEach((e) => { e.scale.y = k > 0.3 ? (Math.sin(t * 1.7 + m.ph * 3) > 0.96 ? 0.15 : 1) : 0.12; });
    m.cil.forEach((c, j) => { c.rotation.x = 0.4 * Math.sin(t * 6 + j + m.ph) * k; });
    if (k > 0.02) spr('glow', m.g.getWorldPosition(V()), m.r * 4.2 * (0.85 + 0.15 * sq), { add: true, col: m.col, op: 0.55 * k }); });

  // ================================================================ SPACE: the Sun, the Earth that dries, the furnace Earth beside Venus, the dead Earth with you on top
  const sunK = IK.sun({ kind: 'brillante', r: 30 }); G.space.add(sunK); const sunN = IK.sun({ kind: 'normal', r: 16, op: 0.8 }); sunN.visible = false; G.space.add(sunN);
  const E1 = IK.planet({ kind: 'earth', tex: 'hoy', r: 10, face: 15 }); E1.userData.tick = null; G.space.add(E1);
  const E1s = IK.planet({ kind: 'earth', tex: 'seca', r: 10.03, face: 15, atmo: false }); E1s.userData.tick = null; G.space.add(E1s);
  const E2P = V(2500, 0, 0), E2 = IK.planet({ kind: 'earth', tex: 'horno', r: 10, face: 40 }); E2.userData.tick = null; E2.position.copy(E2P); G.space.add(E2);
  const E2v = IK.planet({ kind: 'venus', r: 10.06, face: 0, atmo: false }); E2v.userData.tick = null; E2v.position.copy(E2P); G.space.add(E2v);
  const VEP = E2P.clone().add(V(29, 1.5, -6)), venus = IK.planet({ kind: 'venus', r: 9.5, face: 60 }); venus.userData.tick = null; venus.position.copy(VEP); G.space.add(venus);
  const E3P = V(-2500, 0, 0), R3 = 8, E3 = IK.planet({ kind: 'earth', tex: 'muerta', r: R3, face: 100, tint: '#ffffff', atmo: '#d0704a' }); E3.userData.tick = null; E3.position.copy(E3P); G.space.add(E3);
  O.endp = O.space.clone().add(E3P).add(V(0, R3, 0));
  rocks(E3, [[1.4, 0.8, 0.35], [-1.1, 1.2, 0.25], [0.6, -1.5, 0.3], [-1.8, -0.6, 0.4], [2.4, -1.4, 0.3]].map(([x, z, r]) => [x, z, r, r * 0.6, Math.sqrt(R3 * R3 - x * x - z * z) - 0.1]), '#4a4440', { seed: 43 });
  const lbE = label(G.space, 'TIERRA', '#ff9a5a'), lbV = label(G.space, 'VENUS', '#ffe08a'), lbHoy = label(G.space, 'HOY', '#ffffff');
  const ring0 = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 96 }, (_, i) => V(Math.cos(i / 96 * PI * 2), Math.sin(i / 96 * PI * 2), 0))), new THREE.LineDashedMaterial({ color: '#ffffff', dashSize: 0.06, gapSize: 0.05, transparent: true, opacity: 0.95, fog: false, depthTest: false }));
  ring0.computeLineDistances(); ring0.renderOrder = 15; ring0.visible = false; G.space.add(ring0);
  const SUN_B = V(-0.32, 0.16, -1).normalize(), RB = SUN_B.clone().cross(V(0, 1, 0)).normalize(), UB = RB.clone().cross(SUN_B), CB = (D, a, b) => SUN_B.clone().multiplyScalar(-D).addScaledVector(RB, a).addScaledVector(UB, b).toArray(), SUN_C = V(0.75, 0.3, 0.6).normalize(), SUN_V = V(-0.55, 0.25, 0.8).normalize(), SUN_E = V(0.75, 0.35, 0.55).normalize();
  const camPos = (c) => window.dbg && window.dbg.camera ? window.dbg.camera.position : null; void camPos;

  // ---------------------------------------------------------------- small helpers
  const dust = (P0, t, t0, n = 10, s = 0.5, col = '#d8c8a8', life = 1.4) => { const a = t - t0; if (a < 0 || a > life) return; for (let i = 0; i < n; i++) { const u = a / life, ang = i / n * PI * 2 + hash(i, 5);
    spr('dust', P0.clone().add(V(Math.cos(ang) * (0.2 + u * s * 2), 0.1 + u * 0.6 * hash(i, 6), Math.sin(ang) * (0.2 + u * s * 2))), s * (0.6 + u), { op: (1 - u) * 0.9, rot: i + a, col }); } };
  const motes = (C0, t, n, sx, sy, sz, col, size, speed = 0.3, kind = 'dust', op = 0.5, add = false) => { for (let i = 0; i < n; i++) { const u = ((t * speed * (0.6 + 0.8 * hash(i, 3)) + hash(i, 4)) % 1);
    spr(kind, C0.clone().add(V((hash(i, 5) - 0.5) * sx + (u - 0.5) * sx * 0.6, (hash(i, 6) - 0.5) * sy + u * sy * 0.3, (hash(i, 7) - 0.5) * sz)), size * (0.6 + 0.6 * hash(i, 8)), { op: op * Math.sin(PI * u), col, rot: i + t * 0.3, add }); } };
  const sweat = (c, t, k = 1) => { if (k < 0.05) return; const H = headW(c); for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1, s = i % 2 ? 1 : -1; spr('sweat', H.clone().add(V(s * (0.42 + 0.1 * u), 0.25 - 0.5 * u, 0.12)), 0.13 * k * Math.sin(PI * Math.min(1, u * 1.4)), { rot: s * 0.3 }); } };
  // the right hand shading the eyes (call after guy)
  const shadeEyes = (c, k) => { if (k < 0.02) return; const a = c.arms.find((x) => x.side === -1), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
    reach(c, -1, front(c, 0.5, -0.06, 0.26), { toFace: true, pole: [-0.9, -0.3, -0.4] }); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };
  const fanFace = (c, t, k) => { if (k < 0.02) return; const a = c.arms.find((x) => x.side === 1), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
    reach(c, 1, front(c, 0.18, -0.5 - 0.06 * Math.sin(t * 16), -0.3 + 0.08 * Math.sin(t * 16)), { toFace: true, pole: [0.9, -0.6, -0.2] }); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };

  // ================================================================ set states (every shot sets what it uses: frames render independently)
  const FOREST_K = { hook: 0.12, meadow: 0.25, dead: 1 };
  function landScene(t, o = {}) {
    const dry = o.dry ?? 0;
    landMat.color.set(lerp3(['#bcc078', '#d8bc84', '#d6b07c'], dry)); tufts.material.color.set(lerp3(['#8aa840', '#b8a04e', '#b08a4e'], dry)); bushes[0].material.color.set(lerp3(['#5a8a3a', '#a89a48', '#8a6a3e'], dry));
    forest.forEach((tr, i) => setTreeDry(tr, o.forestK ? o.forestK(tr, i) : (o.forest ?? dry)));
    setPlants(o.plants ?? dry, t, { drop: o.dropLeaves }); setLone(o.lone ?? 0, t);
    mols.forEach((m) => { m.visible = false; }); herd.forEach((a) => { a.visible = false; }); bones.forEach((b) => { b.visible = !!o.bones; });
  }
  function seaScene(t, o = {}) {
    seaFloor.material = o.hot ? hotMat : saltMat; ghost.material.opacity = 0;
  }

  // ================================================================ shots
  const T = { mil: wT('millones'), sol: wT('Sol'), fuerte: wT('fuerte'), aguanta: wT('aguanta'), co2: wT('CO2'), baja: wT('baja'), plantas: wT('plantas'), foto: wT('fotosíntesis'), secan: wT('secan'),
    arbol: wT('árbol'), riegas: wT('riegas'), seca: wT('seca'), oxi: wT('oxígeno'), animales: wT('animales'), comida: wT('comida'), desap: wT('desaparecen'), diez: wT('10'), oceanos: wT('océanos'), evap: wT('evaporarse'),
    botella: wT('botella'), ultimo: wT('último'), acaso: wT('acaso'), montanas: wT('montañas'), bajo: wT('bajo'), barcos: wT('barcos'), vapor: wT('vapor'), horno: wT('horno'), venus: wT('Venus'), microbios: wT('microbios'),
    escondidos: wT('escondidos'), contestan: wT('contestan'), ellos: wT('ellos'), apagan: wT('apagan'), unico: wT('único'), miles: wT('miles') };
  const CUT_ANI = T.animales - 0.06; // inside animals!: the wide savanna, then the hungry animals
  const CUT_MIC = T.microbios - 0.12; // inside microbe!: the dead plain, then inside the crack
  const CUT_BOT = T.ultimo - 0.1; // inside bottle!: you kneel, then the insert of the bottle in the pool
  const CUT_TALK = T.apagan + 0.32; // inside talk3: the last lights, then you
  const HKY = hL(...HK), TRY = (x, z) => hL(x, z); void TRY;
  const F_OC = A([-3, hC(-3, 1.4) + 1.25, 1.4], { d: 5.3, yaw: 0.3, pitch: 0.06, sx: 0.36, sy: 0.42, fov: 42 }), SUN_OC = skyPt(F_OC, 0.72, 0.1, 420).add(O.coast);
  const F_HOOK = A([HK[0], HKY + HY, HK[1]], { d: 3.0, yaw: 0.44, pitch: -0.12, sx: 0.33, sy: 0.55, fov: 46 }), F_HOOK1 = A([HK[0], HKY + HY, HK[1]], { d: 4.7, yaw: 0.5, pitch: -0.08, sx: 0.33, sy: 0.56, fov: 46 });
  const SUN_HOOK = skyPt(F_HOOK, 0.74, 0.3, 420).add(O.hook), sunHookP = () => SUN_HOOK.clone();

  const shots = {
    // ---------------------------------------------------------------- «600 millones de años»: the Sun swells and turns white over the drying land
    c6: { set: 'hook',
      cam: S.cams('hook', [S.move(F_HOOK, F_HOOK1, { ease: 'out' })]),
      act(c) { const t = c.t, tm = T.mil, k = sstep(tm - 0.15, tm + 0.55, t);
        landScene(t, { dry: 0.2, forest: FOREST_K.hook, plants: 0.1 });
        sunHAt(sunHookP(), lerp(19, 34, k) * (1 + 0.015 * Math.sin(t * 9)), k > 0.5 ? 'brillante' : 'normal', t);
        guy(you, t, 'hook', HK[0], HK[1], { y: HKY, yaw: 0.62, expr: [[0, 'tired'], [tm + 0.02, 'shock'], [tm + 0.85, 'sad']], at: [[0, 'cam'], [tm + 0.05, sunHookP()], [tm + 0.8, 'cam']], react: [[tm + 0.02, 'flinch', { amp: 0.5 }], [tm + 0.9, 'wince']], pose: 'idle' });
        fanFace(you, t, sstep(tm + 0.9, tm + 1.2, t)); sweat(you, t, sstep(tm + 0.5, tm + 0.9, t));
        motes(W3('hook', HK[0] - 2, HKY + 1.6, HK[1] - 3), t, 14, 10, 3, 6, '#fff0c8', 0.12, 0.25, 'glow', 0.35, true);
        c.flash = 0.22 * pulse(t, tm, tm + 0.4, 0.1); c.focus = headW(you); } },
    // «El Sol brilla cada vez más fuerte»: the white Sun behind the Earth's crescent; it swells on «fuerte»
    c6b: { set: 'sunS',
      cam: S.cams('sunS', [S.move(AF(CB(58, 23, 11), SUN_B.clone().multiplyScalar(470).toArray(), { sx: 0.66, sy: 0.36, fov: 38 }), AF(CB(50, 20, 9.5), SUN_B.clone().multiplyScalar(470).toArray(), { sx: 0.66, sy: 0.37, fov: 38 }), { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(T.fuerte - 0.35, T.fuerte + 0.4, t);
        sunK.visible = true; sunK.position.copy(SUN_B.clone().multiplyScalar(470)); sunK.scale.setScalar(1 + 0.3 * k + 0.08 * sstep(CT.c6b, T.fuerte, t)); sunK.userData.at(t);
        E1.visible = true; E1.userData.at(t * 0.3); E1.userData.setSun(SUN_B); E1s.visible = false; E1.userData.clouds.material.opacity = 0.92; E1.userData.atmo.material.uniforms.uCol.value.set('#6ab8ff');
        c.flash = 0.12 * pulse(t, T.fuerte - 0.05, T.fuerte + 0.35, 0.1); c.focus = W3('space', 0, 0, 0); } },
    // «y la Tierra no lo aguanta»: the blue Earth browns, its clouds thin, its air turns orange
    c6c: { set: 'earthS',
      cam: S.cams('earthS', [S.orbit([0, 0, 0], { d: 46, yaw: 0.28, pitch: 0.14, sy: 0.46, fov: 38 }, 0.22, { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(CT.c6c + 0.25, T.aguanta + 0.3, t);
        E1.visible = true; E1.userData.at(1 + t * 0.03); E1.userData.setSun(SUN_C); if (E1.userData.clouds) E1.userData.clouds.material.opacity = 0.92 * (1 - k);
        if (E1.userData.atmo) E1.userData.atmo.material.uniforms.uCol.value.set(lerpC('#6ab8ff', '#ffa050', k));
        E1s.visible = k > 0.01; E1s.userData.at(1 + t * 0.03); IK.fade(E1s, k);
        c.focus = W3('space', 0, 0, 0); } },
    // ---------------------------------------------------------------- «El CO2 del aire baja tanto»: the molecules round the leaves rise and leave
    plants: { set: 'land', dof: 'auto',
      cam: S.cams('land', [S.truck([MAC[0] - 0.05, 0.78, MAC[1]], { d: 1.55, yaw: 1.2, pitch: 0.05, sx: 0.5, sy: 0.5, fov: 40 }, 0.5, { ease: 'io' })]),
      act(c) { const t = c.t, away = sstep(T.baja - 0.2, CT.plants2 + 0.2, t);
        landScene(t, { dry: 0.25, forest: FOREST_K.meadow, plants: 0.05 });
        mols.forEach((m, i) => { const q = molAt(i, t, away); m.visible = q.a < 0.98 || hash(i, 355) < 0.15; m.position.copy(q.p); m.rotation.set(t * 0.7 + i, t * 0.5 + i * 2, 0); m.scale.setScalar(1 - 0.6 * q.a);
          if (q.a > 0.02 && q.a < 0.9) spr('ring', W3('land', q.p.x, q.p.y, q.p.z), 0.18 * q.a, { op: 0.5 * (1 - q.a), add: true }); });
        [0, 1, 2].forEach((j, n) => { const L = mols[j], lk = pulse(t, T.co2 - 0.05 + n * 0.12, T.baja + 0.15 + n * 0.1, 0.12); if (lk > 0.01 && L.visible) spr(CO2_T, L.position.clone().add(O.land).add(V(0, 0.09, 0)), 0.15 * lk, { sx: 2.3, depthTest: false, order: 10 }); });
        c.focus = W3('land', MAC[0], 0.8, MAC[1]); } },
    // «que la mayoría de las plantas ya no puede hacer la fotosíntesis»: you kneel by the plant; the leaves brown and the light sparks stop
    plants2: { set: 'land',
      cam: S.cams('land', [S.move(A([MAC[0] + 1.25, hL(MAC[0] + 1.25, MAC[1] + 0.45) + 1.0, MAC[1] + 0.45], { d: 3.0, yaw: -1.25, pitch: 0.02, sx: 0.64, sy: 0.44, fov: 42 }), A([MAC[0] + 1.25, hL(MAC[0] + 1.25, MAC[1] + 0.45) + 1.0, MAC[1] + 0.45], { d: 2.6, yaw: -1.45, pitch: 0.0, sx: 0.64, sy: 0.44, fov: 42 }), { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(T.plantas - 0.3, T.foto + 0.6, t), tf = T.foto;
        landScene(t, { dry: 0.3, forest: 0.3, plants: k * 1.05, dropLeaves: true });
        const yx = MAC[0] + 1.25, yz = MAC[1] + 0.45;
        guy(you, t, 'land', yx, yz, { y: hL(yx, yz), kneel: 1, face: [MAC[0], MAC[1]], expr: [[0, 'neutral'], [T.plantas + 0.3, 'sad'], [tf + 0.2, 'shock'], [tf + 0.8, 'sad']], at: [[0, W3('land', MAC[0], 0.7, MAC[1])], [tf + 0.75, 'cam']], react: [[tf + 0.15, 'flinch', { amp: 0.3 }]] });
        if (t < tf + 0.6) reach(you, -1, W3('land', MAC[0] + 0.32, 0.62 + 0.03 * Math.sin(t * 2), MAC[1] + 0.12));
        // photosynthesis: light motes flowing into the leaves, until «fotosíntesis»
        const on = 1 - sstep(tf - 0.2, tf + 0.3, t); for (let i = 0; i < 16; i++) { const u = (t * 0.7 + hash(i, 561)) % 1, a = hash(i, 562) * PI * 2, P0 = W3('land', MAC[0] + Math.cos(a) * (0.9 - 0.7 * u), 0.5 + 0.6 * hash(i, 563) + (1 - u) * 0.8, MAC[1] + Math.sin(a) * (0.9 - 0.7 * u));
          spr('gold', P0, 0.07 * Math.sin(PI * u) * on, { add: true, col: '#d8ff8a' }); }
        if (t > tf - 0.1) leafFall(W3('land', MAC[0], 0.8, MAC[1]), t, tf - 0.1, 8, 0.5, '#a87a3a', 1.6, 0.09);
        c.focus = headW(you); } },
    // «Los bosques se secan»: flying over the forest; the browning sweeps from tree to tree
    plants3: { set: 'landDry',
      cam: S.cams('landDry', [S.move(AF([-8, 22, 18], [-34, 4, -14], { fov: 46, sy: 0.45 }), AF([-20, 20, 6], [-46, 3, -24], { fov: 46, sy: 0.45 }), { ease: 'lin' })]),
      act(c) { const t = c.t, t0 = CT.plants3;
        landScene(t, { dry: 0.6, forestK: (tr) => 0.25 + 0.75 * sstep(t0 + 0.05 + 0.04 * (-tr.x - 13) + 0.015 * (-tr.z), t0 + 0.75 + 0.04 * (-tr.x - 13) + 0.015 * (-tr.z), t) });
        for (let i = 0; i < 40; i++) { const tr = forest[(i * 7) % forest.length], a = (t * 0.6 + hash(i, 571)) % 1; spr(LEAF_T, W3('landDry', tr.x + (hash(i, 572) - 0.5) * 4, tr.canopy.position.y + 1 - 6 * a, tr.z + (hash(i, 573) - 0.5) * 4), 0.35, { col: '#c8903a', rot: t * 3 + i, op: Math.sin(PI * a) }); }
        c.focus = W3('landDry', -38, 4, -18); } },
    // ---------------------------------------------------------------- «Intentas salvar un árbol»: you march up the mound with a watering can
    tree: { set: 'landDry',
      cam: S.cams('landDry', [S.move(AF([18.6, hL(18.6, 5.2) + 1.0, 5.2], [21.6, hL(21.6, -3.2) + 2.1, -3.2], { fov: 44, sy: 0.5, sx: 0.5 }), AF([21.0, hL(21.0, 4.4) + 1.0, 4.4], [22.6, hL(22.6, -3.6) + 2.2, -3.6], { fov: 44, sy: 0.5, sx: 0.5 }), { ease: 'lin' })]),
      act(c) { const t = c.t; landScene(t, { dry: 0.75, forest: 1, plants: 1, lone: 0.18 + 0.1 * sstep(CT.tree, CT.tree2, t) });
        const w = walkPath(t, [[CT.tree, 18.6, -1.6], [CT.tree2 - 0.05, 21.5, -3.0]]);
        guy(you, t, 'landDry', null, null, { walk: w, y: hL(w.x, w.z), expr: [[0, 'angry'], [T.arbol, 'neutral']], at: W3('landDry', TREE[0], 2.4, TREE[1]), pose: 'idle' });
        holdIn(you, can, -1, { f: 0.28, r: 0.42, dy: -0.95, s: 1.1 });
        if (t > T.arbol - 0.1) leafFall(W3('landDry', TREE[0], hL(...TREE) + 4.2, TREE[1]), t, T.arbol - 0.1, 5, 1.6, '#c8a83a', 1.6, 0.14);
        c.focus = headW(you); } },
    // «Lo riegas cada día...»: watering, day after day (the sky races, you change stance each «day»)
    tree2: { set: 'landDry',
      cam: S.cams('landDry', [S.move(A([22.9, hL(22.9, -3.5) + 2.6, -3.5], { d: 8.2, yaw: 0.12, pitch: 0.02, sx: 0.5, sy: 0.52, fov: 46 }), A([22.9, hL(22.9, -3.5) + 2.6, -3.5], { d: 7.5, yaw: 0.3, pitch: 0.04, sx: 0.5, sy: 0.52, fov: 46 }), { ease: 'lin' })]),
      act(c) { const t = c.t, a = t - CT.tree2, day = Math.floor(a / 0.47), u = (a % 0.47) / 0.47;
        landScene(t, { dry: 0.8, forest: 1, plants: 1, lone: 0.3 + 0.08 * day });
        IK.timelapse(sky, (a / 0.47) % 1 * 0.22 + 0.02);
        const sp = [[21.6, -3.0, 'idle'], [21.8, -3.7, 'idle'], [21.5, -2.6, 'idle'], [21.9, -3.3, 'idle']][day % 4];
        guy(you, t, 'landDry', sp[0], sp[1], { y: hL(sp[0], sp[1]), face: TREE, kneel: day % 2 ? 1 : 0, expr: day < 2 ? 'neutral' : 'sad', at: W3('landDry', TREE[0], hL(...TREE) + 0.4, TREE[1]), lean: 0.12 });
        const tip = holdIn(you, can, -1, { f: 0.5, r: 0.2, dy: -0.78, rx: 0.65, s: 1.1 });
        const tipW = can.localToWorld(can.userData.tip.clone()), base = W3('landDry', TREE[0] - 0.3, hL(...TREE) + 0.05, TREE[1] + 0.2); void tip;
        for (let i = 0; i < 12; i++) { const s = (u * 2.2 + i / 12) % 1; spr(DROP_T, tipW.clone().lerp(base, s).add(V(0, 0.35 * Math.sin(PI * s), 0)), 0.06, { rot: 0.3 }); }
        for (let i = 0; i < 4; i++) { const s = (t * 1.3 + i / 4) % 1; spr('smoke', base.clone().add(V((hash(i, 581) - 0.5) * 0.3, 0.1 + s * 0.8, 0)), 0.25 + 0.3 * s, { op: 0.45 * Math.sin(PI * s) }); }
        if (u < 0.12 && a > 0.1) c.flash = 0.06;
        c.focus = headW(you); } },
    // «pero se seca igual»: every leaf falls at once; the can drops from your hand
    tree3: { set: 'landDry',
      cam: S.cams('landDry', [S.move(AF([24.4, hL(24.4, -0.9) + 0.45, -0.9], [22.6, hL(22.6, -3.0) + 2.4, -3.0], { fov: 52, sy: 0.32, sx: 0.5 }), AF([24.7, hL(24.7, -0.6) + 0.4, -0.6], [22.6, hL(22.6, -3.0) + 2.5, -3.0], { fov: 52, sy: 0.32, sx: 0.5 }), { ease: 'io' })]),
      act(c) { const t = c.t, ts = T.seca, k = sstep(ts - 0.15, ts + 0.5, t);
        landScene(t, { dry: 0.85, forest: 1, plants: 1, lone: 0.6 + 0.45 * k });
        leafFall(W3('landDry', TREE[0], hL(...TREE) + 3.8, TREE[1]), t, ts - 0.2, 46, 2.2, '#b8843a', 1.4, 0.17);
        const yx = 21.4, yz = -2.4;
        guy(you, t, 'landDry', yx, yz, { y: hL(yx, yz), face: TREE, expr: [[0, 'neutral'], [ts, 'shock'], [ts + 0.55, 'sad']], at: [[0, W3('landDry', TREE[0], hL(...TREE) + 3.5, TREE[1])], [ts + 0.45, 'cam']], react: [[ts + 0.05, 'take'], [ts + 0.7, 'slump']] });
        if (t < ts + 0.1) holdIn(you, can, -1, { f: 0.3, r: 0.42, dy: -0.95, s: 1.1 });
        else { const a = t - ts - 0.1, h = Math.max(0, 0.5 - 4.9 * a * a); can.visible = true; can.position.copy(W3('landDry', yx + 0.25, hL(yx, yz) + 0.12 + h, yz + 0.3)); can.rotation.set(0, 0.6, Math.min(1.45, a * 6)); }
        c.focus = W3('landDry', TREE[0], hL(...TREE) + 2.6, TREE[1]); } },
    // ---------------------------------------------------------------- «Sin plantas, baja el oxígeno, y los animales se quedan sin comida» (internal cut)
    animals: { set: 'landDry',
      cam: S.cams('landDry', [{ t1: CUT_ANI, ...S.move(AF([41, 4.6, -15.5], [52.5, 2.0, -30.5], { fov: 44, sy: 0.5 }), AF([43, 4.0, -16.5], [52.8, 2.0, -30.5], { fov: 44, sy: 0.5 }), { ease: 'io' }) },
        { cut: true, ...S.move(AF([59.2, 1.6, -21.6], [52.6, 2.1, -30.2], { fov: 44, sy: 0.5, sx: 0.5 }), AF([58.0, 1.55, -21.2], [52.2, 2.1, -30.4], { fov: 44, sy: 0.5, sx: 0.5 }), { ease: 'io' }) }]),
      act(c) { const t = c.t, to = T.oxi;
        landScene(t, { dry: 1, forest: 1, plants: 1, lone: 1 });
        herd.forEach((a, i) => { a.visible = true; const x = a.userData.x0, z = a.userData.z0; a.position.set(x, hL(x, z), z); a.rotation.y = [0.75, 0.35, 1.0, 1.25, 0.55][i];
          const sad = t > T.comida - 0.3; a.userData.at(t, { nod: i === 1 ? -0.3 + 0.1 * Math.sin(t * 1.5) : 0.3 + 0.1 * Math.sin(t * 2 + i), look: 0.2 * Math.sin(t * 0.9 + i * 2), sad, trunk: i === 0 ? 0.32 + 0.12 * Math.sin(t * 3) : 0.12 }); });
        if (t < CUT_ANI) for (let i = 0; i < 10; i++) { const p0 = W3('landDry', 46 + 12 * hash(i, 591), 2.6 + 3 * hash(i, 592) + 0.3 * Math.sin(t * 2 + i), -27 - 8 * hash(i, 593)), tp = to - 0.2 + i * 0.09, pop = sstep(tp, tp + 0.18, t);
          if (pop < 1) spr(O2_T, p0, 0.8 * (1 + 0.3 * pop) * (1 - pop * pop), { op: 1 - pop }); else if (t < tp + 0.4) spr('ring', p0, 1.6 + 2 * (t - tp), { op: 0.6 * (1 - (t - tp) / 0.4), add: true }); }
        c.focus = t < CUT_ANI ? W3('landDry', 53, 2, -30) : W3('landDry', 53.5, 2.0, -28.4); } },
    // «Uno a uno, desaparecen»: the herd walks away along the horizon; one by one they vanish into dust. Bones in front
    animals2: { set: 'landDry',
      cam: S.cams('landDry', [S.move(AF([39.2, 0.55, -37.6], [45.5, 1.6, -54], { fov: 36, sy: 0.55, sx: 0.5 }), AF([39.6, 0.45, -38.3], [45.8, 1.8, -54], { fov: 36, sy: 0.55, sx: 0.5 }), { ease: 'io' })]),
      act(c) { const t = c.t, a0 = CT.animals2;
        landScene(t, { dry: 1, forest: 1, plants: 1, lone: 1, bones: true });
        herd.forEach((an, i) => { const x = 38.5 + i * 3.6 + 0.9 * (t - a0), z = -58 + (i % 2) * 1.4; an.visible = true; an.position.set(x, hL(x, z), z); an.rotation.y = PI / 2; an.userData.at(t, { walk: (t - a0) * 1.6 + i * 0.5, sad: true, nod: 0.25 });
          const td = a0 + 0.35 + [0, 3, 1, 4, 2][i] * 0.4, k = sstep(td, td + 0.45, t); if (k > 0) { IK.fade(an, 1 - k); if (k < 1) dust(an.position.clone().add(V(0, 1.2, 0)), t, td, 10, 1.0, '#e0c8a0', 0.9); } });
        motes(W3('landDry', 42, 0.6, -44), t, 14, 10, 1, 8, '#e8d4b0', 0.45, 0.5, 'dust', 0.45);
        c.focus = W3('landDry', 46, 1.6, -60); } },
    // ---------------------------------------------------------------- «Mil millones de años»: the coast under the white Sun; the sea steams
    ocean: { set: 'coast',
      cam: S.cams('coast', [S.move(F_OC, A([-3, hC(-3, 1.4) + 1.25, 1.4], { d: 4.5, yaw: 0.42, pitch: 0.07, sx: 0.36, sy: 0.42, fov: 42 }), { ease: 'io' })]),
      act(c) { const t = c.t; sea.visible = true; sea.position.y = 0; waveT.offset.set(t * 0.02, t * 0.01); pool.visible = false;
        sunHAt(SUN_OC, 19, 'brillante', t); sunAt(SUN_OC, 30, '#ffc860', '#ffffff', 1);
        guy(you, t, 'coast', -3, 1.4, { y: seatY(you, hC(-3, 1.4) + 0.52), sit: 1, yaw: 0.38, expr: [[0, 'sad'], [CT.ocean + 1.0, 'tired']], at: [[0, 'cam'], [CT.ocean + 0.9, W3('coast', -2.2, hC(-2.2, 3.2), 3.2)]], react: [[CT.ocean + 1.2, 'slump']] });
        for (let i = 0; i < 46; i++) { const u = (t * 0.22 + hash(i, 601)) % 1, x = -46 + 92 * hash(i, 602), z = -10 - 60 * hash(i, 603); spr('smoke', W3('coast', x, u * 3.5, z), 3 + 4 * u, { op: 0.5 * Math.sin(PI * u), col: '#ffffff' }); }
        c.focus = headW(you); } },
    // «El Sol ya brilla un 10 % más que hoy»: the dashed circle of today's Sun, and the Sun beyond it
    ocean2: { set: 'sun10',
      cam: S.cams('sun10', [S.move(AF([-6, 4, 270], [0, 6, 0], { fov: 34, sy: 0.52, sx: 0.5 }), AF([6, 2, 250], [0, 6, 0], { fov: 34, sy: 0.52, sx: 0.5 }), { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(T.diez - 0.3, T.diez + 0.35, t);
        E1.visible = false; E1s.visible = false; sunK.visible = true; sunK.position.set(52, 0, 0); sunK.scale.setScalar(0.56 * (1 + 0.14 * k)); sunK.userData.at(t);
        sunN.visible = true; sunN.position.set(-56, 0, 0); sunN.userData.at(t);
        lbHoy.visible = true; lbHoy.position.set(-56, 38, 10); lbHoy.scale.set(52, 16.2, 1);
        c.flash = 0.1 * pulse(t, T.diez - 0.05, T.diez + 0.4, 0.1); c.focus = W3('space', 0, 0, 0); } },
    // «Y los océanos empiezan a evaporarse»: the sea boils into steam and draws back; you step back
    ocean3: { set: 'coast',
      cam: S.cams('coast', [S.crane(null, A([0.2, hC(0.2, -1.4) + 1.45, -1.4], { d: 4.4, yaw: 1.67, pitch: 0.05, sx: 0.33, sy: 0.42, fov: 44 }), 1.5, { ease: 'io' })]),
      act(c) { const t = c.t, a = t - CT.ocean3, wl = -1.7 * sstep(CT.ocean3 + 0.1, CT.bottle, t); sea.visible = true; sea.position.y = wl; waveT.offset.set(t * 0.02, t * 0.01); pool.visible = false;
        sunAt(W3('coast', -1, 0, -6).add(dirV(186, 13).multiplyScalar(420)), 70, '#fff2d8', '#ffffff');
        const yx = 0.2 + 0.4 * sstep(T.evap - 0.2, T.evap + 0.4, t), yz = -1.4;
        guy(you, t, 'coast', yx, yz, { y: hC(yx, yz), yaw: lerp(PI - 0.3, 1.75, sstep(T.evap - 0.1, T.evap + 0.5, t)), expr: [[0, 'neutral'], [T.oceanos, 'shock']], at: [[0, W3('coast', -2, 0, -20)], [T.evap + 0.2, 'cam']], react: [[T.oceanos + 0.05, 'take']] });
        for (let i = 0; i < 60; i++) { const u = (a * 0.5 + hash(i, 611)) % 1, x = -22 + 30 * hash(i, 612), z = -5 - 30 * hash(i, 613); spr('smoke', W3('coast', x, wl + u * 4, z), 1.6 + 3 * u, { op: 0.7 * Math.sin(PI * u), col: '#ffffff' }); }
        for (let i = 0; i < 18; i++) { const u = (a * 1.4 + hash(i, 614)) % 1; spr('bubble', W3('coast', -8 + 18 * hash(i, 615), wl + 0.05 + 0.1 * u, -3.5 - 10 * hash(i, 616)), 0.2 + 0.2 * u, { op: 0.8 * (1 - u) }); }
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Llenas una botella con el último agua de mar» (internal cut: the insert)
    bottle: { set: 'coastLow',
      cam: S.cams('coastLow', [{ t1: CUT_BOT, ...S.move(A([POOL[0] + 1.15, hC(POOL[0] + 1.15, POOL[1] + 0.35) + 1.0, POOL[1] + 0.35], { d: 3.2, yaw: -1.35, pitch: -0.08, sx: 0.62, sy: 0.4, fov: 42 }), A([POOL[0] + 1.15, hC(POOL[0] + 1.15, POOL[1] + 0.35) + 1.0, POOL[1] + 0.35], { d: 2.8, yaw: -1.55, pitch: -0.05, sx: 0.62, sy: 0.4, fov: 42 }), { ease: 'io' }) },
        { cut: true, ...S.move(AF([POOL[0] - 0.35, hC(...POOL) + 0.85, POOL[1] + 0.6], [POOL[0] + 0.32, hC(...POOL) + 0.06, POOL[1] + 0.1], { fov: 40, sy: 0.46 }), AF([POOL[0] - 0.2, hC(...POOL) + 0.7, POOL[1] + 0.5], [POOL[0] + 0.32, hC(...POOL) + 0.06, POOL[1] + 0.1], { fov: 40, sy: 0.46 }), { ease: 'io' }) }]),
      act(c) { const t = c.t; sea.visible = true; sea.position.y = -7.5; pool.visible = true; const shrink = 1 - 0.3 * sstep(CT.bottle, CT.bottle2, t); poolW.scale.setScalar(shrink);
        const yx = POOL[0] + 1.15, yz = POOL[1] + 0.35;
        guy(you, t, 'coastLow', yx, yz, { y: hC(yx, yz) - 0.05, kneel: 1, face: [POOL[0] + 0.2, POOL[1]], lean: 0.22, expr: [[0, 'neutral'], [T.ultimo, 'sad']], at: [[0, W3('coastLow', POOL[0] + 0.3, hC(...POOL), POOL[1] + 0.1)], [T.botella + 0.5, 'cam'], [T.ultimo - 0.3, W3('coastLow', POOL[0] + 0.3, hC(...POOL), POOL[1] + 0.1)]], headPitch: 0.08 });
        const fillK = sstep(T.botella + 0.2, CT.bottle2 - 0.1, t), bp = W3('coastLow', POOL[0] + 0.3, hC(...POOL) + 0.03, POOL[1] + 0.12);
        bottle.visible = true; bottle.position.copy(bp); bottle.rotation.set(0, 0.6, 1.15); bottle.userData.set(fillK, 0);
        reach(you, -1, bp.clone().add(V(0.12, 0.1, 0.02)));
        for (let i = 0; i < 8; i++) { const u = (t * 1.6 + i / 8) % 1; spr('bubble', bp.clone().add(V(0.05 + 0.05 * hash(i, 621), 0.02 + u * 0.12, (hash(i, 622) - 0.5) * 0.12)), 0.035, { op: 0.9 * (1 - u) * sstep(T.botella, T.botella + 0.2, t) }); }
        if (t < CUT_BOT) for (let i = 0; i < 4; i++) { const u = (t * 0.6 + hash(i, 623)) % 1; spr('smoke', W3('coastLow', POOL[0] - 0.3 + (hash(i, 624) - 0.5), hC(...POOL) + 0.05 + u * 0.7, POOL[1] - 0.3 + (hash(i, 625) - 0.5) * 0.6), 0.25 + 0.3 * u, { op: 0.25 * Math.sin(PI * u) }); }
        c.focus = t < CUT_BOT ? headW(you) : bp; } },
    // «Por si acaso»: you stand, push the cork in, look at it and at us
    bottle2: { set: 'coastLow',
      cam: S.cams('coastLow', [S.move(A([POOL[0] + 1.25, hC(POOL[0] + 1.25, POOL[1] + 0.35) + 1.3, POOL[1] + 0.35], { d: 2.5, yaw: -0.55, pitch: 0.04, sx: 0.42, sy: 0.42, fov: 40 }), A([POOL[0] + 1.25, hC(POOL[0] + 1.25, POOL[1] + 0.35) + 1.3, POOL[1] + 0.35], { d: 2.2, yaw: -0.4, pitch: 0.04, sx: 0.42, sy: 0.42, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, tc = T.acaso - 0.12, ck = sstep(tc - 0.15, tc + 0.05, t); sea.visible = true; sea.position.y = -7.5; pool.visible = true; poolW.scale.setScalar(0.7);
        const yx = POOL[0] + 1.25, yz = POOL[1] + 0.35;
        guy(you, t, 'coastLow', yx, yz, { y: hC(yx, yz) - 0.05, yaw: -0.2, expr: [[0, 'neutral'], [tc + 0.1, 'smirk']], at: [[0, W3('coastLow', POOL[0] + 1.1, hC(POOL[0] + 1.25, POOL[1] + 0.35) + 0.9, POOL[1] + 0.85)], [tc + 0.35, 'cam']], react: [[tc + 0.4, 'nod']] });
        const bp = holdIn(you, bottle, -1, { f: 0.36, r: 0.42, dy: -0.92, s: 1.25 }); bottle.userData.set(1, ck);
        reach(you, 1, bp.clone().add(V(0, 0.44 + 0.08 * (1 - ck), 0)));
        if (t > tc && t < tc + 0.35) spr(fx.word('¡POP!', { bg: '#ffffff', fg: '#2a8ae8' }), bp.clone().add(V(0.25, 0.55, 0.15)), 0.32 * sstep(tc, tc + 0.06, t) * (1 - sstep(tc + 0.25, tc + 0.35, t)), { rot: 0.15 });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Caminas por el fondo del océano»: across the salt crust, the bottle at your side
    dry: { set: 'sea',
      cam: S.cams('sea', [S.follow((t) => { const w = walkPath(t, [[CT.dry, -5.2, 2], [CT.dry2 + 0.2, -1.6, 2]]); return [w.x + 0.6, hS(w.x, 2) + 1.3, 2]; }, { d: 5.2, yaw: 0.25, pitch: 0.02, sx: SX(0.42), sy: 0.48, fov: 42 })]),
      act(c) { const t = c.t; seaScene(t);
        const w = walkPath(t, [[CT.dry, -5.2, 2], [CT.dry2 + 0.2, -1.6, 2]]);
        guy(you, t, 'sea', null, null, { walk: w, y: hS(w.x, w.z), expr: 'neutral', at: W3('sea', 30, 6, -40), pose: 'idle' }); holdIn(you, bottle, -1, { f: 0.12, r: 0.42, dy: -1.0, s: 1.25 }); bottle.userData.set(1, 1);
        motes(W3('sea', w.x + 2, 0.4, 2), t, 12, 12, 0.6, 6, '#f0e8d8', 0.35, 0.4, 'dust', 0.4);
        c.focus = headW(you); } },
    // «entre montañas que antes estaban bajo el agua»: you, tiny between the seamounts; the old sea level appears above
    dry2: { set: 'sea',
      cam: S.cams('sea', [S.move(AF([2.8, 1.0, 13], [2.4, 4.5, -60], { fov: 50, sy: 0.55 }), AF([3.2, 5.0, 15], [2.4, 22, -60], { fov: 50, sy: 0.55 }), { ease: 'io' })]),
      act(c) { const t = c.t, tb = T.bajo, gk = pulse(t, tb - 0.25, CT.dry3 + 0.2, 0.35); seaScene(t); ghost.material.opacity = 0.42 * gk; waveT.offset.set(t * 0.03, 0);
        const w = walkPath(t, [[CT.dry2, 5.4, 4.8], [CT.dry3 + 0.3, 6.6, 1.4]]);
        guy(you, t, 'sea', null, null, { walk: w, y: hS(w.x, w.z), expr: 'neutral', at: [[0, W3('sea', 60, 50, -80)], [T.montanas + 0.2, W3('sea', -40, 60, -60)]], pose: 'idle' }); holdIn(you, bottle, -1, { f: 0.12, r: 0.42, dy: -1.0, s: 1.25 }); bottle.userData.set(1, 1);
        if (gk > 0.01) { for (let i = 0; i < 9; i++) { const x = -80 + 160 * ((hash(i, 631) + t * 0.02 * (i % 2 ? 1 : -1)) % 1), y = 70 + 50 * hash(i, 632), z = -40 - 60 * hash(i, 633); spr(FISH_T, W3('sea', x, y, z), 9 + 6 * hash(i, 634), { op: 0.5 * gk, sx: 2 * (i % 2 ? 1 : -1), fog: false }); }
        }
        c.focus = W3('sea', 2, 20, -60); } },
    // «Encuentras barcos hundidos hace millones de años»: the sailing ship on its side; the rusted freighter behind
    dry3: { set: 'sea',
      cam: S.cams('sea', [S.orbit([WRK[0] - 1.5, 1.6, WRK[1] + 2.2], { d: 9.5, yaw: 0.15, pitch: 0.08, sx: 0.5, sy: 0.5, fov: 44 }, 0.45, { ease: 'io' })]),
      act(c) { const t = c.t; seaScene(t);
        const w = walkPath(t, [[CT.dry3, 8.6, -2.6], [T.barcos + 0.4, 10.8, -4.6]]);
        guy(you, t, 'sea', null, null, { walk: w, y: hS(w.x, w.z), expr: [[0, 'neutral'], [T.barcos, 'shock'], [T.barcos + 1.4, 'happy']], at: [[0, W3('sea', WRK[0], 2.5, WRK[1])], [T.barcos + 1.6, 'cam']], pose: [[0, 'idle'], [T.barcos + 0.6, 'present', { dur: 0.4 }]] });
        holdIn(you, bottle, 1, { f: 0.12, r: 0.42, dy: -1.0, s: 1.25 }); bottle.userData.set(1, 1);
        c.focus = W3('sea', WRK[0] - 1.5, 1.6, WRK[1] + 2.2); } },
    // ---------------------------------------------------------------- «El cielo se llena de vapor»: worm's-eye view, the clouds pile up over you
    venus: { set: 'vapor',
      cam: S.cams('vapor', [S.move(AF([2.3, 0.3, 5.2], [1.0, 3.2, 1.6], { fov: 52, sy: 0.3, sx: 0.4 }), AF([2.5, 0.25, 5.6], [0.6, 4.4, 1.2], { fov: 54, sy: 0.36, sx: 0.4 }), { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(CT.venus, T.vapor + 0.3, t); seaScene(t);
        sky.setColors(lerpC('#7aa0c8', '#b8b4ac', k), lerpC('#c8d8e4', '#d8d2c8', k), lerpC('#f0ece0', '#e8e0d0', k));
        puffs.forEach((q, i) => { const kk = sstep(q.d * 0.6, q.d * 0.6 + 0.4, k); if (kk < 0.01) return; const a = q.a + t * 0.02; spr('smoke', W3('vapor', Math.cos(a) * q.r, q.y - 6 * kk, -20 + Math.sin(a) * q.r), q.s * kk, { op: 0.85 * kk, col: '#f4f0ea', rot: t * 0.05 + i, fog: false }); });
        guy(you, t, 'vapor', 1.2, 2.8, { y: hS(1.2, 2.8), yaw: 0.6, expr: [[0, 'neutral'], [T.vapor - 0.2, 'shock']], at: [[0, 'cam'], [CT.venus + 0.5, W3('vapor', 3, 40, 8)]], react: [[T.vapor - 0.15, 'take']], pose: 'idle' }); holdIn(you, bottle, -1, { f: 0.12, r: 0.42, dy: -1.0, s: 1.25 }); bottle.userData.set(1, 1);
        c.focus = headW(you); } },
    // «La Tierra se convierte en un horno»: orange haze, the ground glows; you fan yourself (hand-held)
    venus2: { set: 'furnace',
      cam: S.cams('furnace', [S.handheld(S.move(A([1.2, hS(1.2, 2.8) + HY, 2.8], { d: 2.3, yaw: 0.55, pitch: 0.04, sx: 0.42, sy: 0.45, fov: 42 }), A([1.2, hS(1.2, 2.8) + HY, 2.8], { d: 2.0, yaw: 0.45, pitch: 0.04, sx: 0.42, sy: 0.45, fov: 42 }), { ease: 'io' }), 'operator', 11)]),
      act(c) { const t = c.t, th = T.horno; seaScene(t, { hot: true });
        puffs.forEach((q, i) => { const a = q.a + t * 0.02; spr('smoke', W3('furnace', Math.cos(a) * q.r, q.y - 6, -20 + Math.sin(a) * q.r), q.s, { op: 0.8, col: '#c87048', rot: t * 0.05 + i, fog: false }); });
        guy(you, t, 'furnace', 1.2, 2.8, { y: hS(1.2, 2.8), yaw: 0.4, expr: [[0, 'tired'], [th, 'angry'], [th + 0.7, 'tired']], at: 'cam', react: [[th + 0.02, 'flinch', { amp: 0.4 }]], mouth: [[0, 0.3], [th, 0.6], [th + 0.5, 0.25]] });
        fanFace(you, t, 1); sweat(you, t, 1); holdIn(you, bottle, -1, { f: 0.12, r: 0.42, dy: -1.0, s: 1.25 }); bottle.userData.set(1, 1);
        for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1; spr('smoke', headW(you).add(V((hash(i, 641) - 0.5) * 0.6, -0.9 + u * 1.6, -0.2)), 0.25 + 0.3 * u, { op: 0.35 * Math.sin(PI * u), col: '#c8b8a8' }); }
        motes(W3('furnace', 1.2, 1.5, 1), t, 26, 8, 3, 6, '#ffb050', 0.07, 0.6, 'spark', 0.9, true);
        c.flash = 0.08 * pulse(t, th, th + 0.4, 0.1); c.focus = headW(you); } },
    // «cada vez más parecida a Venus»: the furnace Earth wraps itself in Venus's clouds, beside Venus
    venus3: { set: 'venusS',
      cam: S.cams('venusS', [S.truck(E2P.clone().add(V(14.5, 0.5, -3)).toArray(), { d: 68, yaw: 0.1, pitch: 0.06, sx: 0.5, sy: 0.48, fov: 36 }, 8, { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(CT.venus3 + 0.3, T.venus + 0.3, t);
        E2.visible = true; E2.userData.at(t * 0.05); E2.userData.setSun(SUN_V); E2v.visible = k > 0.01; IK.fade(E2v, 0.75 * k); E2v.userData.at(t * 0.04); venus.visible = true; venus.userData.at(t * 0.03); venus.userData.setSun(SUN_V);
        lbE.visible = true; const ke = sstep(CT.venus3, CT.venus3 + 0.2, t); lbE.position.copy(E2P).add(V(0, 14.5, 0)); lbE.scale.set(15 * ke, 4.7 * ke, 1);
        lbV.visible = t > T.venus - 0.1; const kv = sstep(T.venus - 0.1, T.venus + 0.1, t); lbV.position.copy(VEP).add(V(0, 14, 0)); lbV.scale.set(15 * kv, 4.7 * kv, 1);
        c.focus = W3('space', E2P.x + 14, 0, 0); } },
    // ---------------------------------------------------------------- «Al final, solo quedan algunos microbios escondidos bajo tierra» (internal cut: into the crack)
    microbe: { set: (c) => (c.t < CUT_MIC ? 'crack' : 'micro'),
      cam: S.cams('crack', [{ t1: CUT_MIC, ...S.move(AF([3.5, 0.7, 13], [FIS.x, FIS.y + 0.2, FIS.z], { fov: 44, sy: 0.5, sx: 0.5 }), AF([2.0, 0.85, 8.2], [FIS.x, FIS.y + 0.2, FIS.z], { fov: 44, sy: 0.5, sx: 0.5 }), { ease: 'io' }) },
        { set: 'micro', cut: true, ...S.move(AF([0.6, 1.2, 3.6], [-0.3, 0.7, -2.0], { fov: 44, sy: 0.5 }), AF([0.4, 1.0, 1.8], [-0.4, 0.8, -3.0], { fov: 44, sy: 0.5 }), { ease: 'io' }) }]),
      act(c) { const t = c.t;
        if (t < CUT_MIC) { fisGlow(0.55, t, 4); motes(W3('crack', 1, 0.5, 6), t, 22, 16, 1.2, 10, '#c8906a', 0.5, 0.7, 'dust', 0.5); c.focus = W3('crack', FIS.x, FIS.y, FIS.z); }
        else { microAt(t, () => 1); c.focus = W3('micro', -0.4, 0.7, -2.2); } } },
    // «Y tú.»: you sit against the boulder, alone
    microbe2: { set: 'crack',
      cam: S.cams('crack', [S.pull(null, A([FIS.x - 1.0, hK(FIS.x - 1.0, FIS.z + 0.5) + 1.05, FIS.z + 0.5], { d: 3.6, yaw: 0.3, pitch: 0.05, sx: 0.42, sy: 0.5, fov: 42 }), 1.45, { ease: 'out' })]),
      act(c) { const t = c.t, yx = FIS.x - 1.0, yz = FIS.z + 0.5;
        guy(you, t, 'crack', yx, yz, { y: seatY(you, hK(yx, yz) + 0.02), sit: 1, flat: true, yaw: 0.15, expr: 'sad', at: [[0, W3('crack', FIS.x, FIS.y, FIS.z)], [CT.microbe2 + 0.35, 'cam']], lean: -0.15 });
        fisGlow(0.7, t, 5); motes(W3('crack', 0, 0.6, 3), t, 16, 12, 1, 8, '#c8906a', 0.4, 0.6, 'dust', 0.45);
        c.focus = headW(you); } },
    // «Les hablas.»: kneeling at the crack, you talk to them
    talk: { set: 'crack',
      cam: S.cams('crack', [S.move(A([FIS.x + 0.05, hK(FIS.x, FIS.z + 1.15) + 1.15, FIS.z + 0.75], { d: 3.1, yaw: 2.05, pitch: 0.02, sx: 0.5, sy: 0.42, fov: 40 }), A([FIS.x + 0.05, hK(FIS.x, FIS.z + 1.15) + 1.15, FIS.z + 0.75], { d: 2.7, yaw: 1.9, pitch: 0.03, sx: 0.5, sy: 0.42, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, yx = FIS.x + 0.05, yz = FIS.z + 1.15;
        guy(you, t, 'crack', yx, yz, { y: hK(yx, yz), kneel: 1, yaw: PI, lean: 0.18, expr: [[0, 'happy'], [CT.talk + 0.8, 'neutral']], at: W3('crack', FIS.x, FIS.y + 0.25, FIS.z), mouth: 'babble' });
        reach(you, -1, W3('crack', FIS.x - 0.12, FIS.y + 0.3, FIS.z + 0.4));
        spr(HOLA_T, headW(you).add(V(0.3, 0.42, 0.55)), 0.5 * sstep(CT.talk + 0.15, CT.talk + 0.3, t), { sx: 1.6, depthTest: false, order: 10 });
        fisGlow(0.75, t, 5); c.focus = headW(you); } },
    // «No te contestan.»: from inside the crack: your giant face in the opening; they just glow
    talk2: { set: 'micro',
      cam: S.cams('micro', [S.move(AF([0.15, 0.8, -3.2], [0, 2.2, 7.6], { fov: 44, sy: 0.4 }), AF([0.1, 0.75, -2.5], [0, 2.2, 7.6], { fov: 44, sy: 0.4 }), { ease: 'io' })]),
      act(c) { const t = c.t; microAt(t, (i) => (i === 1 || i === 5 ? 0 : 1)); microbes[1].g.visible = false; microbes[5].g.visible = false; light(W3('micro', 0, 2.4, 4.6), '#ffd8b0', 2.4, 8);
        guy(you, t, 'micro', 0, 7.6, { size: 5.0, y: 2.3 - 1.62 * 5.0, yaw: PI, expr: [[0, 'happy'], [T.contestan - 0.1, 'neutral'], [T.contestan + 0.45, 'sad']], at: W3('micro', 0.3, 0.8, -2), mouth: [[0, 0.35], [CT.talk2 + 0.4, 0]], headPitch: 0.12 });
        spr(DOTS_T, W3('micro', -0.75, 1.12, -0.9), 0.4 * sstep(T.contestan - 0.1, T.contestan + 0.1, t), { sx: 1.6, depthTest: false, order: 10, col: '#9aa4a8' });
        c.focus = W3('micro', 0, 0.8, -1.5); } },
    // «Hasta que un día, ellos también se apagan» (internal cut: their lights go out; then you, in the dark)
    talk3: { set: (c) => (c.t < CUT_TALK ? 'micro' : 'crack'),
      cam: S.cams('micro', [{ t1: CUT_TALK, ...S.move(AF([-0.2, 1.3, 2.6], [0, 0.9, -3.0], { fov: 44, sy: 0.5 }), AF([-0.1, 1.15, 1.2], [0, 0.85, -3.4], { fov: 44, sy: 0.5 }), { ease: 'io' }) },
        { set: 'crack', cut: true, ...S.move(A([FIS.x + 0.05, FIS.y + 0.55, FIS.z + 0.8], { d: 2.8, yaw: 2.3, pitch: 0.06, sx: 0.42, sy: 0.5, fov: 40 }), A([FIS.x + 0.05, FIS.y + 0.55, FIS.z + 0.8], { d: 3.3, yaw: 2.2, pitch: 0.08, sx: 0.42, sy: 0.5, fov: 40 }), { ease: 'out' }) }]),
      act(c) { const t = c.t, te = T.ellos - 0.3, ta = T.apagan + 0.2, off = (i) => 1 - sstep(te + (ta - te) * (i / microbes.length), te + (ta - te) * (i / microbes.length) + 0.22, t);
        if (t < CUT_TALK) { microAt(t, (i) => off([3, 4, 0, 5, 1, 2, 8, 6, 7].indexOf(i))); microbes.forEach((m, i) => { const ti = te + (ta - te) * ([3, 4, 0, 5, 1, 2, 8, 6, 7].indexOf(i) / microbes.length) + 0.1; if (t > ti && t < ti + 0.6) spr('smoke', m.g.getWorldPosition(V()).add(V(0, m.r + 0.3 * (t - ti), 0)), 0.3 + 0.4 * (t - ti), { op: 0.5 * (1 - (t - ti) / 0.6), col: '#8a8078' }); });
          c.focus = W3('micro', 0, 0.8, -2); }
        else { const yx = FIS.x + 0.05, yz = FIS.z + 0.95; guy(you, t, 'crack', yx, yz, { y: hK(yx, yz), kneel: 1, yaw: PI - 0.15, lean: 0.12, expr: 'sad', at: [[0, W3('crack', FIS.x, FIS.y, FIS.z)], [CUT_TALK + 0.5, 'cam']], react: [[CUT_TALK + 0.6, 'slump']] });
          fisGlow(0.5 * (1 - sstep(CUT_TALK, CUT_TALK + 0.35, t)), t, 4); c.focus = headW(you); } } },
    // ---------------------------------------------------------------- «Eres lo único vivo del planeta»: the dead Earth; a tiny red ping on top: you
    end: { set: 'endS',
      cam: S.cams('endS', [S.orbit(E3P.clone().add(V(0, 0.5, 0)).toArray(), { d: 34, yaw: -0.2, pitch: 0.16, sx: 0.5, sy: 0.5, fov: 38 }, 0.3, { ease: 'io' })]),
      act(c) { const t = c.t; E3.visible = true; E3.userData.at(0); E3.userData.setSun(SUN_E); sunK.visible = true; sunK.position.copy(E3P).addScaledVector(SUN_E, 620); sunK.scale.setScalar(1.15); sunK.userData.at(t);
        guy(you, t, 'endp', 0, 0, { y: seatY(you, 0.05), sit: 1, flat: true, yaw: 0.6, expr: 'sad', at: sunK.position.clone().add(O.space) });
        const tu = T.unico - 0.1; if (t > tu) { const H = headW(you); for (let k = 0; k < 2; k++) { const u = ((t - tu) * 0.9 + k * 0.5) % 1; spr('ring', H, 0.8 + 5 * u, { add: true, col: '#ff5a4a', op: 0.9 * (1 - u), depthTest: false, order: 12 }); } spr('glow', H, 1.6, { add: true, col: '#ff6a5a', op: 0.9 * sstep(tu, tu + 0.2, t), depthTest: false, order: 12 }); }
        c.focus = W3('space', E3P.x, R3, 0); } },
    // «Y aún te quedan...»: you, sitting on top of the dead world, the white Sun on the horizon
    end2: { set: 'endS',
      cam: S.cams('endS', [S.move(A([E3P.x, R3 + 0.95, 0], { d: 3.6, yaw: 1.55, pitch: 0.12, sx: 0.4, sy: 0.46, fov: 40 }), A([E3P.x, R3 + 0.95, 0], { d: 3.2, yaw: 1.4, pitch: 0.12, sx: 0.4, sy: 0.46, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t; E3.visible = true; E3.userData.at(0); E3.userData.setSun(SUN_E); sunK.visible = true; sunK.position.copy(E3P).addScaledVector(SUN_E, 620); sunK.scale.setScalar(1.15); sunK.userData.at(t);
        guy(you, t, 'endp', 0, 0, { y: seatY(you, 0.05), sit: 1, flat: true, yaw: 0.6, expr: [[0, 'sad'], [CT.end2 + 0.7, 'tired']], at: [[0, sunK.position.clone().add(O.space)], [CT.end2 + 0.55, 'cam']], headPitch: -0.05 });
        c.focus = headW(you); } },
    // «miles de millones de años.»: the camera pulls far away: you become a dot on a dead planet among the stars
    end3: { set: 'endS',
      cam: S.cams('endS', [{ fn: (u, c) => { const e = 1 - Math.pow(1 - clamp01((c.t - CT.end3) / (CT.END - CT.end3)), 2.2), d = 3.4 * Math.pow(27, e), Tt = V(E3P.x, R3 + 0.95, 0).lerp(V(E3P.x, 0, 0), sstep(0.15, 0.75, e));
        return A(Tt.toArray(), { d, yaw: 1.4 - 0.5 * e, pitch: 0.12 + 0.18 * e, sx: lerp(0.4, 0.5, e), sy: lerp(0.46, 0.48, e), fov: 40 }); }, meta: { move: 'pull', size: 'ews' } }]),
      act(c) { const t = c.t; E3.visible = true; E3.userData.at(0); E3.userData.setSun(SUN_E); sunK.visible = true; sunK.position.copy(E3P).addScaledVector(SUN_E, 620); sunK.scale.setScalar(1.15); sunK.userData.at(t);
        guy(you, t, 'endp', 0, 0, { y: seatY(you, 0.05), sit: 1, flat: true, yaw: 0.6, expr: 'sad', at: sunK.position.clone().add(O.space), headPitch: -0.05 });
        const e = sstep(T.miles + 0.6, CT.END, t); if (e > 0.01) spr('glow', headW(you), 1.2 + 2 * e, { add: true, col: '#ff6a5a', op: 0.6 * e, depthTest: false, order: 12 });
        c.focus = headW(you); } },
  };

  // ================================================================ sets
  const noSky = (e) => { const { sky: _s, ...r } = e; return r; };
  const HOOK = noSky(RIG.day({ az: 172, el: 17, fog: ['#f2ead6', 40, 330], exposure: 1.12, warm: 0.9, bloom: 0.5, bloomThreshold: 1.0 }));
  const LAND = noSky(RIG.day({ az: 55, el: 48, fog: ['#e8e4d0', 50, 330], warm: 0.8 }));
  const LDRY = noSky(RIG.day({ az: 215, el: 42, fog: ['#f0dcb8', 40, 300], warm: 1.3, sat: 1.02, exposure: 1.1 }));
  const COAST = noSky(RIG.day({ az: 186, el: 14, fog: ['#f4e8d4', 70, 520], warm: 0.9, exposure: 1.1, bloom: 0.45, bloomThreshold: 1.05 }));
  const COASTL = noSky(RIG.day({ az: 120, el: 38, fog: ['#f4e8d4', 60, 480], warm: 1.0, exposure: 1.08 }));
  const SEAD = noSky(RIG.day({ az: 140, el: 55, fog: ['#f0ece2', 80, 560], warm: 0.9, exposure: 1.06 }));
  const VAP = noSky(RIG.overcast({ fog: ['#e4e0d8', 60, 460], exposure: 1.1, warm: 0.4 }));
  const FURN = noSky(RIG.golden({ az: 120, el: 30, fog: ['#b85a2a', 18, 190], exposure: 1.1, warm: 1.6, bloom: 0.55, bloomThreshold: 0.9, grade: { contrast: 1.1, split: { shadow: '#5a1a0a', high: '#ffb060', amt: 0.3 } } }));
  const CRK = noSky(RIG.golden({ az: 150, el: 9, fog: ['#8a5a40', 24, 190], exposure: 1.06, warm: 0.9, sat: 0.88, bloom: 0.5, bloomThreshold: 0.95 }));
  const MICR = { fog: ['#160e0a', 6, 26], bg: '#160e0a', hemi: ['#6a4a3a', '#0a0604', 0.55], sun: ['#ffb070', 1.3, RIG.dir(0, 18)], fill: ['#8affc8', 0.35, 'cam', -1], rim: ['#ffb080', 1.0, 'cam', 1],
    exposure: 1.16, sat: 1.15, warm: 0.2, vig: 0.5, bloom: 0.75, bloomThreshold: 0.85, grade: { contrast: 1.08, split: { shadow: '#1a2a2a', high: '#ffd0a0', amt: 0.16 } }, shadows: false, contact: 0 };
  const sets = {
    hook: { group: G.land, env: HOOK, apply: skyOf('#4a7ab8', '#d8b888', '#f6dcae') },
    land: { group: G.land, env: LAND, apply: skyOf('#5a8ac8', '#c8dcec', '#f4f0e0') },
    landDry: { group: G.land, env: LDRY, apply: skyOf('#8aa4c0', '#e6d8bc', '#fff0d2') },
    coast: { group: G.coast, env: COAST, apply: skyOf('#2a58a0', '#5a8ac8', '#d0c8b8') },
    coastLow: { group: G.coast, env: COASTL, apply: skyOf('#8aa2c0', '#ece4d4', '#fff2e0') },
    sea: { group: G.sea, env: SEAD, apply: skyOf('#7aa0c8', '#c8d8e4', '#f0ece0') },
    vapor: { group: G.sea, env: VAP, apply: skyOf('#7aa0c8', '#c8d8e4', '#f0ece0') },
    furnace: { group: G.sea, env: FURN, apply: skyOf('#6a2a1a', '#c8582a', '#ff9a4a') },
    crack: { group: G.crack, env: CRK, apply: skyOf('#3a2a2a', '#8a5a40', '#d08a5a') },
    micro: { group: G.micro, env: MICR, apply: () => { sky.visible = false; space.visible = false; } },
    sunS: { group: G.space, env: IK.spaceEnv({ sunDir: SUN_B.toArray(), bloom: 0.55 }), apply: spaceOn },
    earthS: { group: G.space, env: IK.spaceEnv({ sunDir: SUN_C.toArray(), bloom: 0.5 }), apply: spaceOn },
    sun10: { group: G.space, env: IK.spaceEnv({ sunDir: [0, 0, 1], bloom: 0.45 }), apply: spaceOn },
    venusS: { group: G.space, env: IK.spaceEnv({ sunDir: SUN_V.toArray(), bloom: 0.5 }), apply: spaceOn },
    endS: { group: G.space, env: IK.spaceEnv({ sunDir: SUN_E.toArray(), bloom: 0.5, rim: 1.6, I: 3.6, hemi: 0.45, exposure: 1.12 }), apply: spaceOn },
  };

  // ================================================================ cards (the chapter card in the script plus the facts, cued on their words)
  const CARDS = {
    c6: IK.card.chapter('600 MILLONES DE AÑOS', 'CAPÍTULO 6', { size: 'm' }),
    m1000: IK.card.count(1000, 'MILLONES DE AÑOS', { from: 600, cdelay: 0.05, cdur: 0.55, size: 'm' }),
    p10: IK.card.count(10, 'MÁS QUE HOY', { prefix: '+', suffix: ' %', cdelay: 0.1, cdur: 0.45, gold: true, x: 0.69 }),
  };
  IK.cue(tl, 'm1000', CT.ocean + 0.02); IK.cue(tl, 'p10', T.diez - 0.55);
  tl.cues.sort((a, b) => a.t - b.t);

  return {
    sets, shots, cards: CARDS, css: IK.CSS, dbg: { O, you, T, CT, FIS, forest, herd },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      fx.reset();
      you.root.rotation.order = 'XYZ'; you.root.rotation.x = 0; you.root.rotation.z = 0; IK.resetLook(you);
      for (const p of props) { p.visible = false; p.position.set(0, -50, 0); p.rotation.set(0, 0, 0); p.scale.setScalar(p.userData.s0 || 1); }
      sunGlow.visible = false; sunCore.visible = false; ring0.visible = false; lbE.visible = false; lbV.visible = false; lbHoy.visible = false;
      sunK.visible = false; sunN.visible = false; sunH.visible = false; E1.visible = false; E1s.visible = false; E2.visible = false; E2v.visible = false; venus.visible = false; E3.visible = false;
      herd.forEach((a) => { a.visible = false; IK.fade(a, 1); }); microbes.forEach((m) => { m.g.visible = true; });
    },
  };
}
