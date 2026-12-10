// «¿Qué pasaría si fueras inmortal?» — capítulo 5: Millones de años (16:9). La línea de las especies que se extinguen (la de
// los humanos, cortita), la ciudad devorada por la selva, los seres en que quizá evolucionamos, la autopista rota (eres el
// último), los animales nuevos del valle, Fobos que se rompe y le hace un anillo a Marte, la grieta a tus pies, los
// continentes que derivan (como las uñas) y se juntan en un supercontinente, la Luna que se aleja, el atardecer larguísimo y
// el reloj de 25 horas, el asteroide (como el de los dinosaurios), el cráter, el campo de fósiles y el Sol.
// Every chapter shares engine/stories/inm_kit.js (the protagonist, the cosmos, the cards).
import * as THREE from 'three';
import * as K from '../kit.js';
import * as RIG from '../rig.js';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline, outlineMat } from '../toon.js';
import { rocks, mountains, deadTree } from '../war.js';
import { blobGeo } from '../world.js';
import * as IK from './inm_kit.js';

const { V, PI, hash, sstep, pulse, clamp01, lerp, box, cylM, ball, rbox, glowMat, tex, letter, FONT, part, merged, shade } = IK;
// shot.js places sx for a 9:16 frame (tan * 0.5625); this chapter is 16:9, so a wanted screen x is mapped back
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK;
const G_BOX = new THREE.BoxGeometry(1, 1, 1), G_CYL = new THREE.CylinderGeometry(1, 1, 1, 9), G_BALL = new THREE.SphereGeometry(1, 12, 9), G_CONE = new THREE.ConeGeometry(1, 1, 7);
const BONE = '#efe4c8';
const gball = (r, col, x = 0, y = 0, z = 0) => { const m = mesh(new THREE.SphereGeometry(r, 12, 9), glowMat(col), { cast: false }); m.position.set(x, y, z); return m; };

// a limb (cylinder) from a to b, radius r0 at a and r1 at b
function limb(a, b, r0, r1, col, th = 0.012, seg = 10) {
  const d = b.clone().sub(a), L = Math.max(1e-3, d.length()), m = cylM(r1, r0, L, col, 0, 0, 0, th, seg);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
}
// own materials of a creature (to grey / fade it without touching anything else)
const GREYC = new THREE.Color('#8a8478'), _gc = new THREE.Color();
function matsOf(obj) { const L = []; obj.traverse((o) => { if (!o.isMesh || o.userData.outline || !o.material || !o.material.color) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (!L.some((e) => e.m === m)) L.push({ m, c0: m.color.clone(), op0: m.opacity ?? 1, tr0: m.transparent }); }); return L; }
function tint(obj, M, grey = 0, op = 1) {
  for (const e of M) { const m = e.m; if (grey > 0) { const g = (e.c0.r + e.c0.g + e.c0.b) / 3; m.color.copy(e.c0).lerp(_gc.copy(GREYC).multiplyScalar(0.55 + 0.7 * g), grey); } else m.color.copy(e.c0);
    m.opacity = e.op0 * op; m.transparent = e.tr0 || op < 0.999; m.depthWrite = op > 0.5; }
  obj.traverse((o) => { if (o.userData.outline) o.visible = op > 0.98; }); obj.visible = op > 0.01;
}
// a lumpy rock with vertex-colour craters (Phobos, the asteroid, the debris)
function lumpy(r, seed, col, o = {}) {
  const geo = blobGeo(r, seed, o.detail ?? 3, o.amp ?? 0.3), pos = geo.attributes.position, cols = new Float32Array(pos.count * 3), c0 = new THREE.Color(col), c = new THREE.Color(), v = V();
  const dirs = Array.from({ length: o.craters ?? 9 }, (_, i) => V(hash(i, seed) - 0.5, hash(i, seed + 1) - 0.5, hash(i, seed + 2) - 0.5).normalize());
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).normalize(); let k = 0.92 + 0.12 * Math.sin(v.x * 9 + v.y * 7 + seed);
    dirs.forEach((d, j) => { const a = v.angleTo(d), cr = 0.16 + 0.2 * hash(j, seed + 5); if (a < cr) k *= 0.7; else if (a < cr * 1.35) k *= 1.14; });
    c.copy(c0).multiplyScalar(k); cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const m = mesh(geo, toonMat('#ffffff', { vertexColors: true, ...(o.mat || {}) })); return o.th === 0 ? m : outline(m, o.th ?? r * 0.03);
}

// ---------------------------------------------------------------- creatures (toon, generic). Local +z forward, feet on y = 0
// beast(o): a quadruped (pairs 2) or the six-legged deer (pairs 3); mammoth, giant deer, sabre-tooth, woolly rhino...
function beast(o = {}) {
  const g = new THREE.Group(), L = o.len ?? 2.4, H = o.h ?? 1.3, Wd = o.w ?? 1.0, leg = o.leg ?? 1.1, lr = o.legR ?? 0.14, col = o.col ?? '#8a5a3a', col2 = o.col2 ?? shade(col, 0.14), dark = o.dark ?? shade(col, -0.18), th = o.th ?? 0.02, pairs = o.pairs ?? 2;
  const top = leg + H * 0.42, body = new THREE.Group(); body.position.y = top; g.add(body);
  const onE = (a, zz) => { const f = Math.sqrt(Math.max(0, 1 - zz * zz)); return V(Math.sin(a) * Wd / 2 * f, Math.cos(a) * H / 2 * f, zz * L / 2); };
  const torso = ball(1, col, 0, 0, 0, th, 22); torso.scale.set(Wd / 2, H / 2, L / 2); body.add(torso);
  const belly = ball(1, col2, 0, -H * 0.16, 0.02, 0, 16); belly.scale.set(Wd * 0.44, H * 0.34, L * 0.42); body.add(belly);
  if (o.hump) { const h = ball(H * 0.34, col, 0, H * 0.32, L * 0.2, th, 16); h.scale.set(1.15, 1, 1.4); body.add(h); }
  if (o.stripes) for (let k = 0; k < 6; k++) { const zz = -0.55 + k * 0.2, f = Math.sqrt(1 - zz * zz), b = ball(1, o.stripes, 0, 0, zz * L / 2, 0, 18); b.scale.set(Wd / 2 * f * 1.02, H / 2 * f * 1.02, 0.05 + 0.02 * hash(k, 5)); body.add(b); }
  if (o.spots) for (let i = 0; i < 16; i++) { const p = onE((hash(i, 7) - 0.5) * 2.4, (hash(i, 8) - 0.5) * 1.5), s = ball(0.06 + 0.05 * hash(i, 9), o.spots, p.x, p.y, p.z, 0, 8); s.scale.y = 0.6; body.add(s); }
  if (o.fur) for (let i = 0; i < 9; i++) { const p = onE((hash(i, 11) - 0.5) * 0.9, -0.7 + i * 0.17), c = cylM(0, 0.1 * H, 0.32 * H, o.fur, p.x, p.y + 0.08 * H, p.z, th * 0.6, 5); c.rotation.x = -0.6; body.add(c); }
  const legs = [], hipY = top - H * 0.12;
  for (let i = 0; i < pairs; i++) { const z = pairs === 1 ? 0 : lerp(L * 0.3, -L * 0.3, i / (pairs - 1));
    for (const s of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(s * Wd * 0.27, hipY, z); g.add(pv);
      pv.add(ball(lr * 1.5, col, 0, 0, 0, th, 10)); pv.add(cylM(lr, lr * 0.82, hipY, col, 0, -hipY / 2, 0, th * 0.8, 10));
      const ft = ball(lr * 1.12, dark, 0, -hipY + lr * 0.45, lr * 0.25, th * 0.6, 10); ft.scale.set(1, 0.55, 1.25); pv.add(ft); legs.push({ pv, i, s }); } }
  const nb = V(0, top + H * 0.18, L * 0.36), hp = V(0, top + H * 0.18 + (o.neckUp ?? 0.35), L * 0.5 + (o.neckFwd ?? 0.3)), nr = o.neckR ?? H * 0.26;
  g.add(limb(nb, hp, nr, nr * 0.75, col, th));
  const head = new THREE.Group(); head.position.copy(hp); g.add(head);
  const hs = o.head ?? H * 0.34, sn0 = o.snout ?? 0;
  const sk = ball(hs, col, 0, 0, 0, th, 18); sk.scale.set(0.92, 0.86, 1.08); head.add(sk);
  const sn = ball(hs * 0.62, col2, 0, -hs * 0.28, hs * (0.8 + sn0), th, 14); sn.scale.set(0.9, 0.75, 1 + sn0); head.add(sn);
  head.add(ball(hs * 0.12, '#2a1a14', 0, -hs * 0.17, hs * (1.34 + 1.6 * sn0), 0.004, 8));
  for (const s of [-1, 1]) { head.add(ball(hs * 0.2, '#ffffff', s * hs * 0.45, hs * 0.22, hs * 0.82, th * 0.5, 10)); head.add(ball(hs * 0.1, o.eye ?? '#111111', s * hs * 0.5, hs * 0.23, hs * 0.95, 0, 8));
    if (o.ears !== false) { const e = ball(hs * (o.ears === 'big' ? 0.5 : 0.26), col, s * hs * 0.72, hs * 0.5, -hs * 0.15, th * 0.6, 10); e.scale.set(0.35, 1, 0.75); e.rotation.z = s * -0.6; head.add(e); } }
  if (o.tusks) for (const s of [-1, 1]) { const P = [[0.32, -0.4, 0.95], [0.42, -0.95, 1.25], [0.46, -1.2, 1.8], [0.4, -0.95, 2.3], [0.3, -0.45, 2.5]].map(([x, y, z]) => V(s * x * hs, y * hs, z * hs));
    for (let k = 0; k < P.length - 1; k++) head.add(limb(P[k], P[k + 1], hs * (0.11 - k * 0.018), hs * (0.11 - (k + 1) * 0.018), o.tusks, th * 0.5, 8)); }
  let trunk = null;
  if (o.trunk) { trunk = []; let par = head; const seg = hs * 0.55;
    for (let k = 0; k < 5; k++) { const pv = new THREE.Group(); if (k === 0) pv.position.set(0, -hs * 0.3, hs * 1.2); else pv.position.set(0, -seg, 0); par.add(pv);
      const r = hs * (0.22 - k * 0.03); pv.add(cylM(r * 0.85, r, seg, col, 0, -seg / 2, 0, th * 0.6, 10)); pv.add(ball(r * 0.85, col, 0, -seg, 0, 0, 8)); trunk.push(pv); par = pv; } }
  if (o.antlers) for (const s of [-1, 1]) { const ac = o.antlerCol ?? '#e8dcb8', base = V(s * hs * 0.38, hs * 0.62, -hs * 0.05);
    if (o.antlers === 'palm') { head.add(limb(base, V(s * hs * 1.5, hs * 1.3, -hs * 0.3), hs * 0.09, hs * 0.07, ac, th * 0.6, 8));
      const pl = ball(1, ac, s * hs * 2.1, hs * 1.55, -hs * 0.3, th * 0.6, 14); pl.scale.set(hs * 0.9, hs * 0.08, hs * 0.55); pl.rotation.z = s * 0.35; head.add(pl);
      for (let k = 0; k < 5; k++) { const a = -0.6 + k * 0.3; head.add(limb(V(s * hs * (2.1 + Math.cos(a) * 0.75), hs * 1.7, -hs * 0.3 + Math.sin(a) * hs * 0.45), V(s * hs * (2.1 + Math.cos(a) * 1.05), hs * 2.05, -hs * 0.3 + Math.sin(a) * hs * 0.62), hs * 0.05, hs * 0.015, ac, th * 0.5, 6)); } }
    else { const P = [base, V(s * hs * 0.8, hs * 1.4, -hs * 0.2), V(s * hs * 1.1, hs * 2.2, -hs * 0.45), V(s * hs * 1.0, hs * 2.9, -hs * 0.5)];
      for (let k = 0; k < 3; k++) head.add(limb(P[k], P[k + 1], hs * (0.08 - k * 0.015), hs * (0.065 - k * 0.015), ac, th * 0.5, 7));
      for (let k = 1; k < 3; k++) { const tip = P[k].clone().add(V(s * hs * 0.1, hs * 0.55, hs * 0.35)); head.add(limb(P[k], tip, hs * 0.05, hs * 0.02, ac, th * 0.4, 6)); if (o.antlerGlow) head.add(gball(hs * 0.08, o.antlerGlow, tip.x, tip.y, tip.z)); }
      if (o.antlerGlow) head.add(gball(hs * 0.09, o.antlerGlow, P[3].x, P[3].y, P[3].z)); } }
  if (o.horns) { const h1 = cylM(0, hs * 0.2, hs * 1.0, o.horns, 0, hs * 0.1, hs * 1.4, th * 0.5, 8); h1.rotation.x = 0.45; head.add(h1); const h2 = cylM(0, hs * 0.13, hs * 0.55, o.horns, 0, hs * 0.35, hs * 0.95, th * 0.5, 8); h2.rotation.x = 0.3; head.add(h2); }
  if (o.fangs) for (const s of [-1, 1]) { const f = cylM(hs * 0.07, 0.002, hs * 0.75, '#f8f4e8', s * hs * 0.22, -hs * 0.74, hs * 1.15, th * 0.4, 8); f.rotation.x = 0.15; head.add(f); }
  const tail = new THREE.Group(); tail.position.set(0, top + H * 0.15, -L * 0.48); g.add(tail);
  const tl0 = o.tail ?? L * 0.28; tail.add(cylM(0.035 * H + 0.02, 0.05 * H + 0.03, tl0, col, 0, -tl0 / 2, 0, th * 0.6, 8)); tail.add(ball(0.08 * H + 0.04, o.tuft ?? dark, 0, -tl0, 0, th * 0.6, 8));
  g.userData = { legs, head, tail, trunk, body, top, hs,
    at(t, a = {}) { const w = a.walk ?? 0, mv = a.moving ?? 1, amp = (a.amp ?? 0.42) * mv;
      for (const Lg of legs) Lg.pv.rotation.x = amp * Math.sin(w + Lg.i * PI * 0.55 + (Lg.s > 0 ? PI : 0));
      body.position.y = top + 0.05 * H * Math.abs(Math.sin(w)) * mv; body.rotation.z = 0.025 * Math.sin(w) * mv;
      head.rotation.set((a.nod ?? 0) + 0.06 * Math.sin(w * 2 + 0.5) * mv + 0.03 * Math.sin(t * 1.7), (a.look ?? 0) + 0.05 * Math.sin(t * 0.9), a.roll ?? 0);
      tail.rotation.set(0.45 + 0.1 * Math.sin(t * 2.2), 0.35 * Math.sin(t * 2.6 + w * 0.3), 0);
      if (trunk) trunk.forEach((pv, k) => { pv.rotation.x = (k ? 0.22 : 0.1) + 0.12 * Math.sin(t * 2 + k * 0.7) - (a.trunkUp ?? 0) * (k ? 0.45 : 0.7); }); } };
  g.userData.M = matsOf(g); return g;
}
// a giant flightless bird (stub wings, long neck, crest)
function bird(o = {}) {
  const g = new THREE.Group(), col = o.col ?? '#e8608a', col2 = o.col2 ?? '#4a8ae8', lc = o.legCol ?? '#ffb03a', th = 0.02, hip = 2.0;
  const body = new THREE.Group(); body.position.y = hip + 0.55; g.add(body);
  const b = ball(1, col, 0, 0, 0, th, 20); b.scale.set(0.8, 0.72, 1.05); body.add(b);
  const chest = ball(0.6, shade(col, 0.12), 0, -0.1, 0.45, 0, 14); chest.scale.set(1, 0.9, 0.8); body.add(chest);
  for (let i = 0; i < 5; i++) { const p = cylM(0.03, 0.2, 0.95, i % 2 ? col2 : shade(col, -0.12), (i - 2) * 0.16, 0.25 + 0.04 * Math.abs(i - 2), -1.05, th * 0.6, 6); p.rotation.x = -1.15 + 0.08 * Math.abs(i - 2); body.add(p); }
  for (const s of [-1, 1]) { const w = ball(0.32, shade(col, -0.08), s * 0.72, 0.1, 0.05, th * 0.6, 10); w.scale.set(0.3, 0.6, 1); body.add(w); }
  const neck = new THREE.Group(); neck.position.set(0, hip + 0.9, 0.75); g.add(neck);
  const NL = 1.7; neck.add(limb(V(0, 0, 0), V(0, NL, 0.35), 0.2, 0.12, col2, th, 10));
  const head = new THREE.Group(); head.position.set(0, NL, 0.35); neck.add(head);
  head.add(ball(0.24, col2, 0, 0, 0, th, 14));
  const beak = cylM(0, 0.11, 0.42, lc, 0, -0.04, 0.36, th * 0.6, 8); beak.rotation.x = PI / 2; head.add(beak);
  for (const s of [-1, 1]) { head.add(ball(0.08, '#ffffff', s * 0.16, 0.07, 0.13, th * 0.4, 8)); head.add(ball(0.045, '#111111', s * 0.19, 0.08, 0.18, 0, 6)); }
  const crest = cylM(0, 0.07, 0.38, '#ffd43b', 0, 0.3, -0.05, th * 0.5, 6); crest.rotation.x = -0.4; head.add(crest);
  const legs = [];
  for (const s of [-1, 1]) { const hp = new THREE.Group(); hp.position.set(s * 0.36, hip + 0.35, 0.05); g.add(hp);
    hp.add(ball(0.26, col, 0, 0, 0, th, 10)); hp.add(limb(V(0, 0, 0), V(0, -1.05, 0.28), 0.16, 0.09, col, th, 8));
    const kn = new THREE.Group(); kn.position.set(0, -1.05, 0.28); hp.add(kn); kn.add(limb(V(0, 0, 0), V(0, -1.3, -0.22), 0.07, 0.06, lc, th * 0.8, 8));
    for (const a of [-0.45, 0, 0.45]) { const toe = cylM(0.015, 0.04, 0.32, lc, Math.sin(a) * 0.12, -1.28, -0.22 + Math.cos(a) * 0.14, th * 0.5, 6); toe.rotation.set(PI / 2 - 0.1, 0, -a); kn.add(toe); }
    legs.push({ hp, kn, s }); }
  g.userData = { legs, neck, head, body,
    at(t, a = {}) { const w = a.walk ?? 0, mv = a.moving ?? 1;
      for (const Lg of legs) { const ph = w + (Lg.s > 0 ? PI : 0); Lg.hp.rotation.x = -0.45 * Math.sin(ph) * mv; Lg.kn.rotation.x = 0.5 * Math.max(0, Math.sin(ph + 0.8)) * mv; }
      body.position.y = hip + 0.55 + 0.07 * Math.abs(Math.sin(w)) * mv;
      neck.rotation.x = 0.12 * Math.sin(w * 2) * mv + (a.nod ?? 0) + 0.04 * Math.sin(t * 1.3); neck.rotation.y = (a.look ?? 0) * 0.5; head.rotation.set(-(a.nod ?? 0) * 0.6, (a.look ?? 0) * 0.5, 0); } };
  g.userData.M = matsOf(g); return g;
}
// a fish that walks out of the water on four stubby fins
function walkFish(o = {}) {
  const g = new THREE.Group(), col = o.col ?? '#ff8a3a', col2 = o.col2 ?? '#ffe0a0', th = 0.008;
  const body = new THREE.Group(); body.position.y = 0.36; g.add(body);
  const b = ball(1, col, 0, 0, 0, th, 18); b.scale.set(0.26, 0.24, 0.48); body.add(b);
  const bl = ball(1, col2, 0, -0.06, 0.05, 0, 14); bl.scale.set(0.2, 0.15, 0.38); body.add(bl);
  const tail = new THREE.Group(); tail.position.set(0, 0.02, -0.42); body.add(tail);
  const tf = ball(1, shade(col, -0.1), 0, 0, -0.18, th, 12); tf.scale.set(0.03, 0.22, 0.2); tail.add(tf);
  const dorsal = ball(1, o.fin ?? shade(col, -0.1), 0, 0.24, -0.02, th, 10); dorsal.scale.set(0.025, 0.13, 0.24); body.add(dorsal);
  for (const sd of [-1, 1]) { body.add(ball(0.085, '#ffffff', sd * 0.12, 0.17, 0.26, th, 10)); body.add(ball(0.045, '#111111', sd * 0.135, 0.19, 0.33, 0, 8)); }
  const mouth = mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12, PI), toonMat('#5a1a1a')); mouth.position.set(0, -0.04, 0.47); mouth.rotation.z = PI; body.add(mouth);
  const legs = [];
  for (const [z, i] of [[0.2, 0], [-0.15, 1]]) for (const sd of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(sd * 0.2, 0.28, z); g.add(pv);
    pv.add(cylM(0.035, 0.04, 0.24, shade(col, -0.05), 0, -0.12, 0, th, 8)); const ft = ball(0.07, shade(col, -0.15), 0, -0.25, 0.03, th, 8); ft.scale.set(1.3, 0.45, 1.5); pv.add(ft); legs.push({ pv, i, s: sd }); }
  g.userData = { legs, tail, body, at(t, a = {}) { const w = a.walk ?? 0, mv = a.moving ?? 1; for (const Lg of legs) Lg.pv.rotation.x = 0.6 * Math.sin(w + Lg.i * PI + (Lg.s > 0 ? PI : 0)) * mv;
    body.rotation.z = 0.12 * Math.sin(w) * mv; body.position.y = 0.36 + 0.03 * Math.abs(Math.sin(w)); tail.rotation.y = 0.5 * Math.sin(t * 7); body.rotation.x = a.tilt ?? 0; } };
  g.userData.M = matsOf(g); return g;
}
// what humans might evolve into: tall, thin, a big head, glowing almond eyes
function being(o = {}) {
  const g = new THREE.Group(), col = o.col ?? '#9a92c8', th = 0.012, eye = o.eye ?? '#7af8ff';
  const legs = []; for (const s of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(s * 0.13, 1.45, 0); g.add(pv); pv.add(cylM(0.075, 0.05, 1.45, col, 0, -0.72, 0, th, 8)); const f = ball(0.09, shade(col, -0.15), 0, -1.42, 0.06, th, 8); f.scale.set(0.8, 0.4, 1.6); pv.add(f); legs.push(pv); }
  const torso = new THREE.Group(); torso.position.y = 1.45; g.add(torso);
  torso.add(cylM(0.25, 0.15, 0.95, col, 0, 0.47, 0, th, 12)); torso.add(ball(0.17, col, 0, 0.02, 0, th, 10));
  const arms = []; for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(s * 0.3, 0.88, 0); torso.add(sh); sh.add(ball(0.08, col, 0, 0, 0, th, 8));
    sh.add(cylM(0.05, 0.04, 0.75, col, 0, -0.37, 0, th, 8)); const el = new THREE.Group(); el.position.y = -0.75; sh.add(el); el.add(cylM(0.04, 0.03, 0.7, col, 0, -0.35, 0, th, 8));
    for (let k = 0; k < 3; k++) { const f = cylM(0.012, 0.018, 0.2, col, (k - 1) * 0.025, -0.78, 0, th * 0.5, 5); f.rotation.z = (k - 1) * 0.25; el.add(f); }
    arms.push({ sh, el, s }); }
  const neck = new THREE.Group(); neck.position.y = 0.95; torso.add(neck); neck.add(cylM(0.05, 0.06, 0.3, col, 0, 0.15, 0, th, 8));
  const head = new THREE.Group(); head.position.y = 0.55; neck.add(head);
  const sk = ball(0.36, col, 0, 0, 0, th, 18); sk.scale.set(0.88, 1.28, 0.95); head.add(sk);
  const eyes = []; for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.1, 14, 10), glowMat(eye), { cast: false }); e.scale.set(1.25, 0.6, 0.4); e.position.set(s * 0.14, 0.04, 0.31); e.rotation.z = s * -0.35; head.add(e); eyes.push(e); }
  g.userData = { legs, arms, head, neck, torso, eyes,
    at(t, a = {}) { const ph = a.ph ?? 0; torso.rotation.z = 0.03 * Math.sin(t * 0.8 + ph); torso.position.y = 1.45 + 0.02 * Math.sin(t * 1.6 + ph);
      head.rotation.set(0.08 * Math.sin(t * 0.7 + ph), a.look ?? 0, 0.12 * Math.sin(t * 0.5 + ph * 2) + (a.tilt ?? 0));
      for (const A of arms) { A.sh.rotation.set(0.08 * Math.sin(t * 0.9 + ph + A.s), 0, A.s * 0.12); A.el.rotation.x = -0.15 - 0.1 * Math.sin(t * 1.1 + ph); }
      if (a.wave) { const A = arms[1]; A.sh.rotation.z = 2.2 * a.wave; A.sh.rotation.x = -0.25 * a.wave; A.el.rotation.x = -0.4 * a.wave + 0.35 * a.wave * Math.sin(t * 5); } } };
  return g;
}
// a cartoon T-rex (the flashback)
function trex() {
  const g = new THREE.Group(), col = '#5a9a4a', col2 = '#d0dc98', dark = '#3e7034', th = 0.025, hipY = 2.6;
  const body = new THREE.Group(); body.position.y = hipY; g.add(body);
  const b = ball(1, col, 0, 0.2, 0.3, th, 22); b.scale.set(0.95, 1.0, 1.7); body.add(b);
  const bel = ball(1, col2, 0, -0.18, 0.62, 0, 14); bel.scale.set(0.74, 0.68, 1.25); body.add(bel);
  for (let k = 0; k < 5; k++) { const z = -0.9 + k * 0.42, f = Math.sqrt(Math.max(0.05, 1 - ((z - 0.3) / 1.7) ** 2)), s = ball(1, dark, 0, 0.32, z, 0, 14); s.scale.set(0.9 * f, 0.92 * f, 0.07); body.add(s); }
  const tail = []; let par = body;
  for (let k = 0; k < 4; k++) { const pv = new THREE.Group(); pv.position.copy(k ? V(0, -0.06, -0.88) : V(0, 0.2, -1.3)); par.add(pv); const r = 0.55 - k * 0.13; pv.add(limb(V(0, 0, 0), V(0, -0.06, -0.92), r, Math.max(0.06, r - 0.13), col, th, 10)); tail.push(pv); par = pv; }
  const neck = new THREE.Group(); neck.position.set(0, 0.75, 1.55); body.add(neck);
  neck.add(limb(V(0, -0.35, -0.3), V(0, 0.6, 0.3), 0.62, 0.5, col, th, 12));
  const head = new THREE.Group(); head.position.set(0, 0.85, 0.5); neck.add(head);
  head.add(rbox(0.9, 0.72, 1.5, 0.3, col, 0, 0.12, 0.35, th));
  head.add(rbox(0.95, 0.12, 0.5, 0.05, dark, 0, 0.5, 0.0, th * 0.6));
  for (let k = 0; k < 6; k++) for (const s of [-1, 1]) head.add(cylM(0.045, 0, 0.15, '#fffaf0', s * 0.34, -0.3, -0.12 + k * 0.21, 0.004, 5));
  for (const s of [-1, 1]) { head.add(ball(0.13, '#ffffff', s * 0.42, 0.33, 0.12, th * 0.4, 10)); head.add(ball(0.07, '#111111', s * 0.5, 0.33, 0.17, 0, 8)); head.add(ball(0.04, '#2a3a20', s * 0.15, 0.3, 1.08, 0, 6)); }
  const jaw = new THREE.Group(); jaw.position.set(0, -0.2, -0.25); head.add(jaw);
  jaw.add(rbox(0.82, 0.26, 1.38, 0.11, col2, 0, -0.12, 0.62, th));
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) jaw.add(cylM(0, 0.04, 0.12, '#fffaf0', s * 0.31, 0.06, 0.12 + k * 0.22, 0.004, 5));
  const arms = []; for (const s of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(s * 0.62, -0.05, 1.25); body.add(pv); pv.add(limb(V(0, 0, 0), V(0, -0.35, 0.25), 0.1, 0.07, col, th * 0.6, 8)); pv.add(ball(0.08, col, 0, -0.38, 0.28, th * 0.5, 8)); arms.push(pv); }
  const legs = [];
  for (const s of [-1, 1]) { const hp = new THREE.Group(); hp.position.set(s * 0.7, hipY, 0.15); g.add(hp); hp.add(ball(0.62, col, 0, 0, 0, th, 14));
    hp.add(limb(V(0, 0, 0), V(0, -1.35, 0.42), 0.45, 0.28, col, th, 10)); const kn = new THREE.Group(); kn.position.set(0, -1.35, 0.42); hp.add(kn);
    kn.add(limb(V(0, 0, 0), V(0, -1.1, -0.3), 0.26, 0.18, col, th, 10)); kn.add(rbox(0.36, 0.16, 0.6, 0.06, dark, 0, -1.17, -0.15, th));
    for (const a of [-0.3, 0, 0.3]) kn.add(cylM(0.05, 0.0, 0.18, '#f4ecd8', Math.sin(a) * 0.15, -1.18, 0.18 + Math.cos(a) * 0.05, 0.004, 5).rotateX(PI / 2));
    legs.push({ hp, kn, s }); }
  g.userData = { body, neck, head, jaw, tail, arms, legs,
    at(t, a = {}) { const up = a.up ?? 0; neck.rotation.set(-0.5 * up + 0.04 * Math.sin(t * 1.4), (a.look ?? 0) * 0.6, 0); head.rotation.set(-0.45 * up, (a.look ?? 0) * 0.4, 0);
      jaw.rotation.x = (a.jaw ?? 0.08) + 0.03 * Math.sin(t * 3); tail.forEach((pv, k) => { pv.rotation.set(0.04 * Math.sin(t * 1.2 + k), 0.12 * Math.sin(t * 1.5 + k * 0.6), 0); });
      arms.forEach((pv, k) => { pv.rotation.x = -0.3 + (a.flap ?? 0) * 0.6 * Math.sin(t * 14 + k * PI); }); body.rotation.x = -0.12 * up; } };
  return g;
}
// a fossil skeleton half-buried in the sand: spine, ribs, skull, leg bones (o.tusks, o.antlers, o.pairs)
function skeleton(o = {}) {
  const g = new THREE.Group(), L = o.len ?? 4, H = o.h ?? 2.2, top = o.top ?? 2.6, th = 0.014, b = BONE, pairs = o.pairs ?? 2, Wd = o.w ?? 1.4;
  const sp = (u) => V(0, top + 0.25 * Math.sin(PI * u) - (u < 0.2 ? (0.2 - u) * 4 : 0), lerp(-L * 0.8, L * 0.5, u));
  for (let k = 0; k <= 22; k++) { const u = k / 22, p = sp(u); g.add(ball(0.09 + 0.05 * Math.sin(PI * u), b, p.x, p.y, p.z, th, 8)); if (k % 2 === 0 && u > 0.25) g.add(cylM(0.02, 0.04, 0.3 * Math.sin(PI * u) + 0.05, b, p.x, p.y + 0.18, p.z, th * 0.6, 5)); }
  for (let k = 0; k < 9; k++) { const z = lerp(-L * 0.35, L * 0.3, k / 8), y = sp((z + L * 0.8) / (L * 1.3)).y, r = (H * 0.42) * (0.75 + 0.35 * Math.sin(PI * k / 8));
    const rib = mesh(new THREE.TorusGeometry(r, 0.045, 6, 20, PI * 0.92), toonMat(b)); outline(rib, th * 0.7); rib.rotation.set(0, 0, 0.04 * PI); rib.scale.x = Wd / (2 * r); rib.position.set(0, y - r, z); g.add(rib); }
  const hp = sp(1).add(V(0, -0.1, 0.45)), skull = new THREE.Group(); skull.position.copy(hp); skull.rotation.x = 0.25; g.add(skull);
  const hs = o.skull ?? 0.45; const sk = ball(hs, b, 0, 0, 0, th, 14); sk.scale.set(0.9, 0.85, 1.2); skull.add(sk); skull.add(rbox(hs * 1.1, hs * 0.8, hs * 1.4, hs * 0.2, b, 0, -hs * 0.25, hs * 0.9, th));
  for (const s of [-1, 1]) skull.add(ball(hs * 0.24, '#3a3028', s * hs * 0.42, hs * 0.15, hs * 0.75, 0, 8));
  skull.add(ball(hs * 0.16, '#3a3028', 0, -hs * 0.1, hs * 1.6, 0, 8));
  if (o.tusks) for (const s of [-1, 1]) { const P = [[0.32, -0.4, 0.95], [0.42, -0.95, 1.25], [0.46, -1.2, 1.8], [0.4, -0.95, 2.3], [0.3, -0.45, 2.5]].map(([x, y, z]) => V(s * x * hs * 1.6, y * hs * 1.6, z * hs * 1.6));
    for (let k = 0; k < 4; k++) skull.add(limb(P[k], P[k + 1], hs * (0.18 - k * 0.03), hs * (0.18 - (k + 1) * 0.03), '#f4ecd8', th * 0.6, 8)); }
  if (o.antlers) for (const s of [-1, 1]) { const P = [V(s * hs * 0.38, hs * 0.62, 0), V(s * hs * 1.1, hs * 1.6, -hs * 0.2), V(s * hs * 1.5, hs * 2.6, -hs * 0.5), V(s * hs * 1.3, hs * 3.5, -hs * 0.6)];
    for (let k = 0; k < 3; k++) skull.add(limb(P[k], P[k + 1], hs * (0.1 - k * 0.02), hs * (0.08 - k * 0.02), b, th * 0.5, 6));
    for (let k = 1; k < 3; k++) skull.add(limb(P[k], P[k].clone().add(V(s * hs * 0.1, hs * 0.6, hs * 0.45)), hs * 0.06, hs * 0.02, b, th * 0.4, 5)); }
  for (let i = 0; i < pairs; i++) { const z = pairs === 1 ? 0 : lerp(L * 0.25, -L * 0.45, i / (pairs - 1)), y0 = sp((z + L * 0.8) / (L * 1.3)).y - 0.3;
    for (const s of [-1, 1]) { const hipP = V(s * Wd * 0.36, y0, z), kn = V(s * Wd * 0.4, y0 * 0.48, z + 0.15 * s), ft = V(s * Wd * 0.42, -0.1, z - 0.1);
      g.add(ball(0.13, b, hipP.x, hipP.y, hipP.z, th, 8)); g.add(limb(hipP, kn, 0.08, 0.06, b, th * 0.6, 7)); g.add(ball(0.09, b, kn.x, kn.y, kn.z, th, 8)); g.add(limb(kn, ft, 0.06, 0.05, b, th * 0.6, 7)); } }
  return g;
}
// the cartoon hand for the nails insert: palm down, fingers along +x, the frayed red sleeve
function cartoonHand() {
  const g = new THREE.Group(), sk = '#d99a72', th = 0.0022, nails = [];
  const palm = rbox(0.1, 0.038, 0.095, 0.017, sk, 0, 0.024, 0, th); g.add(palm);
  [[0.032, 0.058, 0.0145], [0.0, 0.064, 0.015], [-0.032, 0.056, 0.0145]].forEach(([z, L, r], i) => { const f = new THREE.Group(); f.position.set(0.048, 0.024, z); f.rotation.y = (1 - i) * 0.04; g.add(f);
    const m = cylM(r, r * 1.05, L, sk, L / 2, 0, 0, th, 14); m.rotation.z = -PI / 2; f.add(m); f.add(ball(r, sk, L, 0, 0, th, 14));
    f.add(cylM(r * 1.02, r * 1.02, 0.002, shade(sk, -0.08), L * 0.45, 0, 0, 0, 14).rotateZ(PI / 2));
    const nail = new THREE.Group(); nail.position.set(L + r * 0.15, r * 0.93, 0); nail.rotation.z = -0.12; f.add(nail);
    const nm = box(0.016, 0.004, r * 1.45, '#ff9fb2', 0, 0, 0, 0.0016); nail.add(nm);
    const tip = box(1, 0.0042, r * 1.4, '#fffdf6', 0, 0, 0, 0.0016); nail.add(tip); nails.push({ nail, nm, tip, f: 1 - 0.07 * i }); });
  const th0 = new THREE.Group(); th0.position.set(0.02, 0.02, -0.05); th0.rotation.y = 0.7; g.add(th0); const tm = cylM(0.014, 0.016, 0.045, sk, 0.022, 0, 0, th, 12); tm.rotation.z = -PI / 2; th0.add(tm); th0.add(ball(0.014, sk, 0.045, 0, 0, th, 12));
  const sl = cylM(0.054, 0.058, 0.12, '#a8463a', -0.11, 0.03, 0, 0.003, 18); sl.rotation.z = PI / 2; g.add(sl);
  const cuff = cylM(0.057, 0.057, 0.014, '#7a2e26', -0.056, 0.03, 0, 0.002, 18); cuff.rotation.z = PI / 2; g.add(cuff);
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + 0.3, fr = cylM(0.006, 0.0, 0.016, '#7a2e26', -0.046, 0.03 + Math.sin(a) * 0.054, Math.cos(a) * 0.054, 0.0012, 4); fr.rotation.z = -PI / 2; g.add(fr); }
  const patch = rbox(0.04, 0.004, 0.035, 0.004, '#6a5a4a', -0.12, 0.086, 0.0, 0.0015); g.add(patch);
  g.userData = { nails, grow(k) { nails.forEach((n) => { const ext = 0.0015 + 0.03 * k * n.f; n.tip.scale.x = ext; n.tip.position.x = 0.008 + ext / 2; }); } };
  return g;
}
// pebbles and grit around the hand insert (scale)
function grit(n, seed, R0, R1) { const P = []; for (let i = 0; i < n; i++) { const a = hash(i, seed) * PI * 2, r = R0 + (R1 - R0) * hash(i, seed + 1), s = 0.004 + 0.016 * Math.pow(hash(i, seed + 2), 2);
  P.push(part(G_BALL, [Math.cos(a) * r, s * 0.35, Math.sin(a) * r], [hash(i, 4), hash(i, 5), 0], [s, s * 0.6, s * 0.8], ['#9a7a5a', '#b89a78', '#7a5a40', '#c8aa88'][i % 4])); } return merged(P, 0.0015); }

// ---------------------------------------------------------------- the continents (for the drifting globe)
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
const PLATES = [
  { keys: ['na', 'gl', 'sk', 'cu', 'sa'], f: 0.85, seed: 3 },
  { keys: ['eu', 'uk', 'ie', 'is', 'jp', 'su', 'bo', 'jv', 'ph'], f: 0.5, seed: 5 },
  { keys: ['af', 'mg'], f: 0.25, seed: 7 },
  { keys: ['au', 'ng', 'nz'], f: 0.8, seed: 9 },
];
const LL = (lon, lat) => { const a = lon * PI / 180, b = lat * PI / 180; return V(Math.cos(a) * Math.cos(b), Math.sin(b), -Math.sin(a) * Math.cos(b)); };
function plateTex(keys, seed) {
  return tex(1024, 512, (c, W, H) => { c.clearRect(0, 0, W, H); const X = (lo) => (lo + 180) / 360 * W, Y = (la) => (90 - la) / 180 * H;
    const poly = (pts) => { c.beginPath(); pts.forEach(([lo, la], i) => (i ? c.lineTo(X(lo), Y(la)) : c.moveTo(X(lo), Y(la)))); c.closePath(); };
    c.lineJoin = 'round'; c.strokeStyle = '#4a9ae0'; c.lineWidth = 12; keys.forEach((k) => { poly(LAND[k]); c.stroke(); });
    c.fillStyle = '#5aa84a'; keys.forEach((k) => { poly(LAND[k]); c.fill(); });
    c.save(); c.beginPath(); keys.forEach((k) => { LAND[k].forEach(([lo, la], i) => (i ? c.lineTo(X(lo), Y(la)) : c.moveTo(X(lo), Y(la)))); c.closePath(); }); c.clip();
    for (let i = 0; i < 70; i++) { c.fillStyle = ['#e0c87a', '#d8b868', '#2e8a3a', '#3a9a44', '#8aa070'][i % 5]; c.globalAlpha = 0.9; c.beginPath(); c.ellipse(hash(i, seed) * W, H * (0.15 + 0.7 * hash(i, seed + 1)), 14 + 34 * hash(i, seed + 2), 10 + 22 * hash(i, seed + 3), hash(i, seed + 4) * PI, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.restore(); c.strokeStyle = 'rgba(16,40,30,0.55)'; c.lineWidth = 2; keys.forEach((k) => { poly(LAND[k]); c.stroke(); });
    if (keys.includes('gl')) { poly(LAND.gl); c.fillStyle = '#eef4f8'; c.fill(); } });
}
const OCEAN_TEX = () => tex(1024, 512, (c, W, H) => { c.fillStyle = '#2a64b4'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? 'rgba(60,130,210,0.25)' : 'rgba(20,70,150,0.25)'; c.beginPath(); c.ellipse(hash(i, 21) * W, H * (0.1 + 0.8 * hash(i, 22)), 30 + 80 * hash(i, 23), 10 + 30 * hash(i, 24), 0, 0, 7); c.fill(); }
  c.fillStyle = '#f4f8fc'; c.fillRect(0, 0, W, H * 0.06); c.fillRect(0, H * 0.9, W, H); for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(hash(i, 31) * W, H * 0.9, 10 + 18 * hash(i, 32), 6 + 10 * hash(i, 33), 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(hash(i, 34) * W, H * 0.06, 10 + 18 * hash(i, 35), 5 + 8 * hash(i, 36), 0, 0, 7); c.fill(); } });

export async function build(ctx) {
  const { scene, tl } = ctx;
  const NAMES = ['wild', 'tl', 'ruins', 'hwy', 'rift', 'space', 'impact', 'dino', 'bones'];
  const O = {}; NAMES.forEach((k, i) => { O[k] = V(i * 1500, 0, 0); });
  const G = {}; for (const k of NAMES) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  Object.assign(O, { wildTL: O.wild, wildDay: O.wild, wildSet: O.wild, mars: O.space, earth: O.space, impact2: O.impact, bones2: O.bones });
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, walkPath, reach, headW, handOf, front, handsToFace, seatY } = P;
  const fx = IK.fxPool(scene, 520, 4), spr = fx.spr, light = fx.light;
  const wT = (text, n = 0, after = 0) => IK.wordT(tl, text, n, after);
  const CT = {}; for (const q of tl.cues) if (q.name === 'cam') CT[q.arg.replace('!', '')] = q.t; CT.END = tl.duration;
  // framings for the 16:9 frame (sx = the wanted screen x)
  const A = (T, o = {}) => S.aim(T, { ...o, sx: SX(o.sx ?? 0.5) });
  const AF = (Pp, T, o = {}) => S.aimFrom(Pp, T, { ...o, sx: SX(o.sx ?? 0.5) });
  const HY = 1.62; const HD = (x, z, y0 = 0) => [x, y0 + HY, z];

  // ---------------------------------------------------------------- cast
  const you = IK.makeYou(ctx, 'gastada');

  // ---------------------------------------------------------------- skies (a gradient dome; the space sky for the cosmos)
  const sky = K.sky(scene, {}); sky.visible = false;
  const space = IK.spaceSky(scene, { seed: 15, nebula: ['#6a2a8a', '#2a5a9a', '#a83a4a'] }); space.visible = false;
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: IK.spriteTex('glow'), color: '#ffb060', blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); sunGlow.visible = false; scene.add(sunGlow);
  const sunCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 40, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), color: '#ffe8b0', fog: false, depthWrite: false, transparent: true, toneMapped: false }));
  sunCore.visible = false; scene.add(sunCore);
  const sunAt = (set, x, y, z, s = 30, col = '#ffb060', core = '#fff0c0') => { const p = W3(set, x, y, z); sunGlow.visible = true; sunGlow.position.copy(p); sunGlow.scale.setScalar(s * 5); sunGlow.material.color.set(col); sunCore.visible = true; sunCore.position.copy(p); sunCore.scale.setScalar(s); sunCore.material.color.set(core); };
  const skyOf = (top, mid, hor) => () => { sky.visible = true; space.visible = false; sky.setColors(top, mid, hor); };
  const spaceOn = () => { sky.visible = false; space.visible = true; };

  // ================================================================ WILD: the valley of the new animals, your mesa (the clock), the river
  const MC = [30, 0], MR = 7.5, MT = 6.1; // the mesa: centre, radius, top
  const riverX = (z) => -30 + 6 * Math.sin(z * 0.035) + 3 * Math.sin(z * 0.09 + 1);
  {
    const WL = G.wild;
    K.ground(WL, { size: 900, base: '#6aa04a', specks: ['#5a9040', '#7ab058', '#4a8038', '#88bc60', '#a8c070'], n: 4000, repeat: 110, seed: 11 });
    // the river and its sandy banks
    const strip = (w, y, col, map) => { const pos = [], idx = [], uv = []; const N = 120;
      for (let i = 0; i <= N; i++) { const z = -260 + i * 520 / N, x = riverX(z); pos.push(x - w / 2, y, z, x + w / 2, y, z); uv.push(0, i / 6, 1, i / 6); if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); gg.computeVertexNormals();
      const m = mesh(gg, toonMat(col, map ? { map } : {}), { cast: false }); WL.add(m); return m; };
    strip(11, 0.025, '#d8c890');
    const wtex = tex(64, 256, (c, W, H) => { c.fillStyle = '#3a8ad8'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(220,240,255,0.7)'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { const y = hash(i, 5) * H, x = 8 + hash(i, 6) * 40; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 10 + 10 * hash(i, 7), y); c.stroke(); } });
    wtex.wrapS = wtex.wrapT = THREE.RepeatWrapping; WL.userData.water = strip(7, 0.05, '#ffffff', wtex); WL.userData.wtex = wtex;
    mountains(WL, { seed: 21, n: 26, dist: 330, h: [60, 140], colors: ['#5a7a8a', '#6a8a9a', '#e8f0f4'], line: 0.8, sharp: 1.7 });
    // flora: giant mushroom trees, tree ferns, crystal clusters, boulders, grass tufts
    const fl = [], free = (x, z) => Math.abs(x - riverX(z)) > 7 && Math.hypot(x - MC[0], z - MC[1]) > MR + 4 && !(x > -26 && x < 12 && z > -16 && z < 12);
    for (let i = 0; i < 70; i++) { const x = -150 + 170 * hash(i, 41), z = -140 + 230 * hash(i, 42); if (!free(x, z) || (x > -46 && x < 14 && z > -18 && z < 20)) continue; const h = 5 + 9 * hash(i, 43), r = 2.5 + 3.5 * hash(i, 44), cc = ['#e85a8a', '#5ac8e8', '#a86ae8', '#ff9a3a', '#e8d84a'][i % 5];
      fl.push(part(G_CYL, [x, h / 2, z], [0, 0, (hash(i, 45) - 0.5) * 0.15], [0.35 + 0.3 * hash(i, 46), h, 0.35 + 0.3 * hash(i, 46)], '#efe6d6'));
      fl.push(part(new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI / 2), [x, h - 0.3, z], [0, 0, 0], [r, r * 0.55, r], cc));
      for (let k = 0; k < 5; k++) { const a = k * 1.3 + i, rr = r * 0.6 * hash(k, i); fl.push(part(G_BALL, [x + Math.cos(a) * rr, h - 0.3 + r * 0.5 * Math.sqrt(Math.max(0, 1 - (rr / r) ** 2)), z + Math.sin(a) * rr], [0, 0, 0], [0.35, 0.18, 0.35], '#fff8ec')); } }
    for (let i = 0; i < 60; i++) { const x = -140 + 160 * hash(i, 51), z = -130 + 210 * hash(i, 52); if (!free(x, z)) continue; const h = 2.5 + 3 * hash(i, 53);
      fl.push(part(G_CYL, [x, h / 2, z], [0, 0, 0], [0.18, h, 0.18], '#6a4a2a'));
      for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2 + i; fl.push(part(G_CONE, [x + Math.cos(a) * 0.9, h + 0.1, z + Math.sin(a) * 0.9], [Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25], [0.35, 2.2, 0.12], k % 2 ? '#3a9a4a' : '#4aa858')); } }
    for (let i = 0; i < 16; i++) { const x = -120 + 140 * hash(i, 61), z = -110 + 160 * hash(i, 62); if (!free(x, z)) continue;
      for (let k = 0; k < 5; k++) { const h = 1 + 2.4 * hash(k, i + 63); fl.push(part(new THREE.CylinderGeometry(0.35, 0.45, 1, 6), [x + (hash(k, i) - 0.5) * 1.6, h / 2, z + (hash(k, i + 1) - 0.5) * 1.6], [(hash(k, i + 2) - 0.5) * 0.5, 0, (hash(k, i + 3) - 0.5) * 0.5], [1, h, 1], k % 2 ? '#6ae8e0' : '#a8f0ff')); } }
    for (let i = 0; i < 260; i++) { const x = -110 + 150 * hash(i, 71), z = -100 + 150 * hash(i, 72); if (Math.abs(x - riverX(z)) < 4.5 || Math.hypot(x - MC[0], z - MC[1]) < MR + 1) continue;
      for (let k = 0; k < 3; k++) fl.push(part(G_CONE, [x + (k - 1) * 0.18, 0.25, z + (hash(k, i) - 0.5) * 0.2], [(k - 1) * 0.3, 0, 0], [0.09, 0.55 + 0.3 * hash(k, i + 3), 0.09], k % 2 ? '#4a9a3a' : '#6ab84a')); }
    WL.add(merged(fl, 0.02));
    rocks(WL, [[-8, -30, 3, 2], [14, -40, 4, 3], [-40, 10, 2.5, 1.6], [6, 18, 2, 1.3], [-18, 24, 3.2, 2], [20, -14, 1.6, 1], [-52, -20, 3.5, 2.6]], '#9a8a7a', { seed: 13 });
    // your mesa: stratified rock, a grassy top, a boulder seat and the stone clock you built (24 hours... then 25)
    const ms = []; for (let k = 0; k < 5; k++) ms.push(part(new THREE.CylinderGeometry(MR + 0.4 - k * 0.12, MR + 0.9 - k * 0.12, 1.24, 11), [MC[0], 0.62 + k * 1.2, MC[1]], [0, k * 0.4, 0], 1, ['#b8825a', '#a87250', '#c8946a', '#a06a48', '#b88a60'][k]));
    ms.push(part(new THREE.CylinderGeometry(MR + 0.15, MR + 0.3, 0.3, 11), [MC[0], MT - 0.15, MC[1]], [0, 0.2, 0], 1, '#6aa04a'));
    for (let i = 0; i < 40; i++) { const a = hash(i, 81) * PI * 2, rr = MR * Math.sqrt(hash(i, 82)) * 0.92; if (rr > MR - 0.6 && Math.cos(a) < -0.6) continue; ms.push(part(G_CONE, [MC[0] + Math.cos(a) * rr, MT + 0.18, MC[1] + Math.sin(a) * rr], [0, 0, 0], [0.08, 0.4, 0.08], i % 2 ? '#4a9a3a' : '#7ab858')); }
    ms.push(part(G_CYL, [25.4, MT + 0.22, 1.6], [0, 0, 0], [0.55, 0.45, 0.5], '#8a7a6a'));
    WL.add(merged(ms, 0.025));
    rocks(WL, [[MC[0] - 8, MC[1] + 3, 2.2, 1.6], [MC[0] + 3, MC[1] - 8.4, 2.6, 2], [MC[0] - 6, MC[1] - 6, 1.8, 1.3], [MC[0] + 8, MC[1] + 2, 2, 1.5]], '#a07050', { seed: 17 });
  }
  const SEAT = [25.4, 1.6, MT + 0.47];
  const wildClouds = IK.clouds(G.wild, { n: 16, r: 230, y: 95, size: 14, seed: 4 });
  // the clock (dial redraws with 24 or 25 hours)
  const CL = [28.4, -1.9]; // clock pillar (x, z) on the mesa, dial facing +z
  const dialT = IK.dyn(512, 512);
  const drawDial = (n, hi) => dialT.draw('d' + n + (hi ? 'h' : ''), (c) => { c.fillStyle = '#f4ead2'; c.beginPath(); c.arc(256, 256, 252, 0, 7); c.fill(); c.lineWidth = 16; c.strokeStyle = '#3a2a1a'; c.stroke();
    if (hi) { const a = -PI / 2; const g = c.createRadialGradient(256 + Math.cos(a) * 178, 256 + Math.sin(a) * 178, 4, 256 + Math.cos(a) * 178, 256 + Math.sin(a) * 178, 60); g.addColorStop(0, 'rgba(255,212,59,0.9)'); g.addColorStop(1, 'rgba(255,212,59,0)'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); }
    for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * PI * 2 - PI / 2, r0 = i % 4 ? 226 : 210; c.lineWidth = i % 4 ? 3 : 8; c.strokeStyle = '#3a2a1a'; c.beginPath(); c.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0); c.lineTo(256 + Math.cos(a) * 242, 256 + Math.sin(a) * 242); c.stroke(); }
    for (let i = 1; i <= n; i++) { const a = i / n * PI * 2 - PI / 2, gold = hi && i === n; letter(c, String(i), 256 + Math.cos(a) * 178, 259 + Math.sin(a) * 178, gold ? 50 : 34, gold ? '#c88a00' : '#2a1e14'); }
    letter(c, 'HORAS', 256, 352, 28, '#8a6a4a'); });
  drawDial(24, false);
  const clock = new THREE.Group(); clock.position.set(CL[0], MT, CL[1]); G.wild.add(clock);
  { clock.add(box(1.0, 1.7, 0.7, '#a89880', 0, 0.85, 0, 0.02)); clock.add(box(1.25, 0.2, 0.9, '#8a7a64', 0, 0.1, 0, 0.02)); clock.add(cylM(1.12, 1.12, 0.32, '#8a7a64', 0, 2.55, 0, 0.02, 32).rotateX(PI / 2));
    const face = mesh(new THREE.CircleGeometry(1.0, 48), new THREE.MeshBasicMaterial({ map: dialT.tex, color: '#ffeedd' }), { cast: false }); face.position.set(0, 2.55, 0.165); clock.add(face);
    const hh = new THREE.Group(); hh.position.set(0, 2.55, 0.19); clock.add(hh); hh.add(box(0.07, 0.55, 0.03, '#2a1e14', 0, 0.25, 0, 0.006));
    const mh = new THREE.Group(); mh.position.set(0, 2.55, 0.21); clock.add(mh); mh.add(box(0.045, 0.82, 0.025, '#2a1e14', 0, 0.38, 0, 0.005));
    clock.add(ball(0.06, '#c8a050', 0, 2.55, 0.23, 0.005, 10)); clock.userData = { hh, mh, face }; }
  // the new animals: a herd of six-legged deer (and a fawn), giant flightless birds, fish that walk out of the river
  const deer6 = (s, seed) => { const d = beast({ pairs: 3, len: 2.5, h: 1.0, w: 0.85, leg: 1.35, legR: 0.09, col: ['#3ab0a0', '#2a9aa8', '#4ac0a0'][seed % 3], col2: '#f4ead2', spots: '#f8f4e8', antlers: 'branch', antlerCol: '#e8e0f8', antlerGlow: '#8af8ff', neckUp: 0.75, neckFwd: 0.2, neckR: 0.18, head: 0.3, snout: 0.25, ears: 'big', tail: 0.35, tuft: '#f4ead2' }); d.scale.setScalar(s); G.wild.add(d); return d; };
  const herd = [0, 1, 2, 3, 4].map((i) => deer6(0.95 + 0.12 * hash(i, 3), i));
  const fawn = deer6(0.55, 1);
  const birds = [bird({ col: '#e8608a', col2: '#4a8ae8' }), bird({ col: '#ff9a3a', col2: '#8a4ae8', legCol: '#e8d84a' })]; birds.forEach((b) => G.wild.add(b));
  const fishes = [walkFish({ col: '#ff8a3a' }), walkFish({ col: '#3ab0ff', col2: '#e0f4ff', fin: '#ff5a8a' }), walkFish({ col: '#a8e04a', col2: '#f4ffd8' })]; fishes.forEach((f) => G.wild.add(f));
  const HERD = (i, t) => { const z = -12 + i * 2.1 + 0.6 * hash(i, 2), x0 = -30 - 3.5 * i + 2 * hash(i, 1), x = x0 + 1.9 * (t - CT.new); return { x, z, walk: (x - x0) / 2.4 * PI * 2 }; };

  // ================================================================ TL: the steppe of the species lanes (each ribbon = how long a species lasts)
  const LANES = [{ z: -15, L: 19, col: '#e8a05a', who: 'mam' }, { z: -9.5, L: 13, col: '#7ab8e8', who: 'deerG' }, { z: -4, L: 16, col: '#c88ae8', who: 'saber' }, { z: 1.5, L: 11, col: '#8ad87a', who: 'rhino' }, { z: 7, L: 3, col: '#ff4a3a', who: 'hum' }];
  {
    const TG = G.tl;
    K.ground(TG, { size: 900, base: '#c8b478', specks: ['#b8a468', '#d8c488', '#a89458', '#e0cc98', '#9a8a50'], n: 4000, repeat: 110, seed: 23 });
    mountains(TG, { seed: 25, n: 24, dist: 300, h: [50, 120], colors: ['#7a8a9a', '#8a9aaa', '#f4f8fa'], line: 0.62, sharp: 1.6 });
    const ribT = (col) => { const t2 = tex(512, 64, (c, W, H) => { c.fillStyle = col; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i <= 8; i++) { const x = i * W / 8; c.fillRect(x - 2, 0, 4, i % 4 === 0 ? H : H * 0.35); } c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, H - 6, W, 6); c.fillRect(0, 0, W, 4); }); t2.wrapS = THREE.RepeatWrapping; return t2; };
    LANES.forEach((ln) => { const tx = ribT(ln.col); tx.repeat.set(ln.L / 8, 1); const r = mesh(new THREE.PlaneGeometry(ln.L, 2.3), toonMat('#ffffff', { map: tx }), { cast: false }); r.rotation.x = -PI / 2; r.position.set(ln.L / 2, 0.03, ln.z); TG.add(r);
      TG.add(box(0.25, 0.5, 2.6, '#f4f0e6', 0, 0.25, ln.z, 0.012)); });
    // the «1 MILLÓN» and «2 MILLONES» lines with their signs
    const lineT = tex(64, 64, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 32); }); lineT.wrapS = lineT.wrapT = THREE.RepeatWrapping; lineT.repeat.set(1, 18);
    for (const [x, txt] of [[10, '1 MILLÓN DE AÑOS'], [20, '2 MILLONES DE AÑOS']]) { const ln = mesh(new THREE.PlaneGeometry(0.22, 30), new THREE.MeshBasicMaterial({ map: lineT, transparent: true, color: '#fff8e8' }), { cast: false }); ln.rotation.x = -PI / 2; ln.position.set(x, 0.035, -4); TG.add(ln);
      const sg = new THREE.Group(); sg.position.set(x, 0, 10.6); TG.add(sg); sg.add(cylM(0.08, 0.08, 2.4, '#6a4a2a', 0, 1.2, 0, 0.01, 8));
      const bd = mesh(new THREE.PlaneGeometry(2.6, 0.9), toonMat('#ffffff', { map: tex(512, 176, (c, W, H) => { c.fillStyle = '#f4ead2'; c.fillRect(0, 0, W, H); c.strokeStyle = '#5a3a1e'; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, H - 14); letter(c, txt, W / 2, H / 2 + 4, 50, '#3a2414'); }) }), { cast: false });
      bd.position.set(0, 2.2, 0.06); sg.add(bd); sg.add(box(2.7, 1.0, 0.08, '#6a4a2a', 0, 2.2, 0, 0.01)); }
    const tf = []; for (let i = 0; i < 300; i++) { const x = -60 + 120 * hash(i, 91), z = -70 + 90 * hash(i, 92); if (z > -18 && z < 12 && x > -2 && x < 24) continue; for (let k = 0; k < 3; k++) tf.push(part(G_CONE, [x + (k - 1) * 0.2, 0.3, z], [(k - 1) * 0.3, 0, 0], [0.1, 0.6 + 0.3 * hash(k, i), 0.1], k % 2 ? '#a89a50' : '#c8b060')); }
    TG.add(merged(tf, 0.012));
    rocks(TG, [[-14, -20, 2.4, 1.6], [30, -26, 3, 2], [-8, 14, 1.6, 1], [34, 8, 2, 1.4]], '#9a9488', { seed: 27 });
  }
  const tlAnim = {
    mam: beast({ len: 3.4, h: 2.3, w: 2.0, leg: 1.7, legR: 0.3, col: '#8a5a32', col2: '#a8744a', hump: true, tusks: '#f4ecd8', trunk: true, fur: '#6a4024', ears: 'small', neckUp: 0.1, neckFwd: 0.2, neckR: 0.9, head: 0.9, tail: 0.6 }),
    deerG: beast({ len: 2.4, h: 1.2, w: 0.95, leg: 1.5, legR: 0.1, col: '#9a6a3a', col2: '#e8d4b0', antlers: 'palm', neckUp: 0.6, neckFwd: 0.25, neckR: 0.24, head: 0.34, snout: 0.2, ears: 'big', tail: 0.25 }),
    saber: beast({ len: 2.2, h: 1.0, w: 0.9, leg: 0.85, legR: 0.13, col: '#d8a050', col2: '#f4e0b8', stripes: '#8a5a24', fangs: true, neckUp: 0.2, neckFwd: 0.25, neckR: 0.3, head: 0.42, snout: 0.1, ears: 'small', tail: 0.4 }),
    rhino: beast({ len: 3.0, h: 1.6, w: 1.5, leg: 0.9, legR: 0.22, col: '#7a6048', col2: '#9a8068', hump: true, fur: '#5a4030', horns: '#e8dcc0', neckUp: 0.0, neckFwd: 0.25, neckR: 0.6, head: 0.6, snout: 0.25, ears: 'small', tail: 0.4 }),
  };
  for (const a of Object.values(tlAnim)) G.tl.add(a);
  const ash = Object.fromEntries(Object.keys(tlAnim).map((k) => { const g = new THREE.Group(); G.tl.add(g); rocks(g, [[0, 0, 0.8, 0.35], [0.7, 0.3, 0.5, 0.25], [-0.6, -0.2, 0.55, 0.25]], '#9a948a', { seed: 31 }); g.visible = false; return [k, g]; }));
  const LANE = Object.fromEntries(LANES.map((l) => [l.who, l]));
  const GREYT = { rhino: 5.05, deerG: 5.4, saber: 5.8, mam: 6.15 };

  // ================================================================ RUINS: the city swallowed by the jungle (no one left)
  const ruin = IK.city(G.ruins, { seed: 6, lit: false });
  IK.grey(ruin.group, 0.42, '#5f6a52');
  const rbus = IK.bus(); rbus.position.set(-3, 0.12, -2.0); rbus.rotation.set(0, 0.28, 0.06); G.ruins.add(rbus); IK.grey(rbus, 0.55, '#6a5a48');
  {
    const RG = G.ruins, og = [];
    for (const [x, z, s] of [[-9, 2.6, 1.2], [-22, -2.4, 1.4], [-36, 2.2, 1.3], [-50, -1.8, 1.5], [6, 3.2, 1.0], [-64, 2.0, 1.4], [-15, -6.2, 0.9], [-30, 6.4, 0.9]]) { const h = 10 * s;
      og.push(part(G_CYL, [x, h / 2, z], [0.04 * s, 0, -0.05], [0.55 * s, h, 0.55 * s], '#5a4a32'));
      for (let k = 0; k < 4; k++) { const a = k * 1.7 + x; og.push(part(G_CYL, [x + Math.cos(a) * 0.7 * s, 0.5, z + Math.sin(a) * 0.7 * s], [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6], [0.22 * s, 1.4, 0.22 * s], '#5a4a32')); }
      for (let k = 0; k < 7; k++) og.push(part(G_BALL, [x + (hash(k, x) - 0.5) * 6 * s, h + (hash(k, x + 1) - 0.3) * 2.5 * s, z + (hash(k, x + 2) - 0.5) * 6 * s], [0, 0, 0], [2.6 * s, 2.0 * s, 2.6 * s], ['#3a7a32', '#4a8a3a', '#2e6a2a'][k % 3]));
      for (let k = 0; k < 5; k++) { const lx = x + (hash(k, x + 5) - 0.5) * 5 * s, lz = z + (hash(k, x + 6) - 0.5) * 5 * s, lh = 3 + 4 * hash(k, x + 7); og.push(part(G_CYL, [lx, h - lh / 2, lz], [0, 0, 0], [0.05, lh, 0.05], '#3a6a2a')); } }
    for (let i = 0; i < 150; i++) { const s = hash(i, 1) > 0.5 ? 1 : -1, x = -70 + 140 * hash(i, 2), top = 7 + 9 * hash(i, 3), len = 3 + 7 * hash(i, 4), z = s * (8.42 - 0.02);
      og.push(part(G_BOX, [x, top - len / 2, z], [0, 0, 0], [0.16, len, 0.1], '#2e6a2a'));
      for (let k = 0; k < 4; k++) og.push(part(G_BALL, [x + (hash(k, i) - 0.5) * 0.5, top - len * hash(k, i + 9), z - s * 0.1], [0, 0, 0], [0.32, 0.26, 0.12], k % 2 ? '#4a8a3a' : '#3a7a32')); }
    for (let i = 0; i < 160; i++) { const x = -75 + 150 * hash(i, 11), z = (hash(i, 12) - 0.5) * 16; og.push(part(G_BALL, [x, 0.12, z], [0, hash(i, 13) * 3, 0], [0.6 + 1.2 * hash(i, 14), 0.15, 0.5 + 1.0 * hash(i, 15)], ['#4a7a32', '#5a8a3a', '#3a6a2a'][i % 3])); }
    for (let i = 0; i < 400; i++) { const x = -75 + 150 * hash(i, 21), z = (hash(i, 22) - 0.5) * 17; for (let k = 0; k < 3; k++) og.push(part(G_CONE, [x + (k - 1) * 0.15, 0.3, z], [(k - 1) * 0.35, 0, 0], [0.08, 0.6 + 0.4 * hash(k, i), 0.08], k % 2 ? '#4a8a3a' : '#6aa848')); }
    for (let i = 0; i < 12; i++) { const x = -3 + (hash(i, 31) - 0.5) * 9, z = -2 + (hash(i, 32) - 0.5) * 2; og.push(part(G_BALL, [x, 3.05 + 0.1 * hash(i, 33), z], [0, 0, 0], [0.9, 0.3, 0.7], '#4a8a3a')); }
    RG.add(merged(og, 0.02));
    rocks(RG, [[-12, -4, 0.9, 0.6], [-26, 3.4, 1.2, 0.7], [-44, -3, 1, 0.6], [2, 4.2, 0.7, 0.4]], '#7a7a70', { seed: 33 });
    for (let i = 0; i < 4; i++) K.shaft(RG, { from: [-12 - i * 14, 20, -4 + i * 2], to: [-6 - i * 14, 0, 1 + i], r0: 0.8, r1: 2.6, color: '#e8ffd0', opacity: 0.12 });
  }
  const crows = Array.from({ length: 8 }, (_, i) => { const b = new THREE.Group(); b.add(ball(0.12, '#2a2a2a', 0, 0, 0, 0.006, 8)); const wl = new THREE.Group(), wr = new THREE.Group(); b.add(wl); b.add(wr);
    wl.add(box(0.34, 0.02, 0.14, '#2a2a2a', -0.17, 0, 0, 0.004)); wr.add(box(0.34, 0.02, 0.14, '#2a2a2a', 0.17, 0, 0, 0.004)); b.userData = { wl, wr }; G.ruins.add(b); return b; });

  // ================================================================ HWY: the broken motorway at dusk (and the ridge of the evolved ones)
  const DECK = 7;
  {
    const HG = G.hwy;
    K.ground(HG, { size: 900, base: '#8a7a5a', specks: ['#7a6a4a', '#9a8a68', '#6a5a3e', '#a89a70'], n: 3000, repeat: 100, seed: 37 });
    mountains(HG, { seed: 39, n: 20, dist: 280, h: [40, 90], colors: ['#5a3a5a', '#6a4a6a', '#8a5a6a'], line: 0.95, arc: PI, center: PI });
    const asT = tex(512, 512, (c, W) => { c.fillStyle = '#4a4a50'; c.fillRect(0, 0, W, W); for (let i = 0; i < 3000; i++) { c.fillStyle = hash(i, 1) > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.12)'; c.fillRect(hash(i, 2) * W, hash(i, 3) * W, 3, 3); }
      c.fillStyle = 'rgba(240,230,200,0.6)'; for (let y = 0; y < W; y += 64) { c.fillRect(W * 0.33 - 4, y, 8, 34); c.fillRect(W * 0.66 - 4, y + 20, 8, 34); }
      c.strokeStyle = 'rgba(20,20,20,0.7)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { let x = hash(i, 4) * W, y = hash(i, 5) * W; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (hash(i * 9 + k, 6) - 0.5) * 70; y += (hash(i * 9 + k, 7) - 0.3) * 50; c.lineTo(x, y); } c.stroke(); } });
    asT.wrapS = asT.wrapT = THREE.RepeatWrapping; asT.repeat.set(1, 102 / 13);
    const top = mesh(new THREE.PlaneGeometry(13, 102), toonMat('#ffffff', { map: asT }), { cast: false }); top.rotation.set(-PI / 2, 0, PI / 2); top.position.set(-39, DECK + 0.01, 0); HG.add(top);
    const hw = []; hw.push(part(G_BOX, [-39, DECK - 0.6, 0], [0, 0, 0], [102, 1.2, 13], '#a8a49a'));
    for (let x = -84; x < 10; x += 18) { hw.push(part(G_CYL, [x, DECK / 2 - 0.6, 0], [0, 0, 0], [1.3, DECK - 1, 1.3], '#a09c92'), part(G_BOX, [x, DECK - 1.6, 0], [0, 0, 0], [2.2, 0.8, 10], '#a09c92')); }
    for (const s of [-1, 1]) for (let x = -88; x < 10; x += 4) { if (hash(x, s + 3) < 0.15) continue; hw.push(part(G_BOX, [x + 2, DECK + 0.4, s * 6.2], [0, 0, (hash(x, s) - 0.5) * 0.08], [3.9, 0.8, 0.4], '#c8c4b8')); }
    // the broken end (x = 12): rubble, rebar
    for (let i = 0; i < 9; i++) hw.push(part(G_BOX, [10.5 + hash(i, 41) * 2.5, DECK - 0.6 + (hash(i, 42) - 0.5) * 0.5, (hash(i, 43) - 0.5) * 12], [hash(i, 44), hash(i, 45), hash(i, 46)], [1 + hash(i, 47), 0.9, 1.2 + hash(i, 48)], '#a8a49a'));
    for (let i = 0; i < 14; i++) hw.push(part(G_CYL, [11.6 + hash(i, 51) * 0.8, DECK - 0.4, (hash(i, 52) - 0.5) * 12], [0, 0, PI / 2 + (hash(i, 53) - 0.5) * 0.8], [0.04, 1.6 + hash(i, 54), 0.04], '#6a3a24'));
    // the fallen span beyond the gap
    hw.push(part(G_BOX, [36, DECK * 0.45, 0], [0, 0, 0.22], [34, 1.2, 13], '#a8a49a'));
    // the sign gantry (tilted), weeds in the cracks
    hw.push(part(G_CYL, [-46, DECK + 3, -6.6], [0, 0, 0], [0.18, 6, 0.18], '#7a7a74'), part(G_CYL, [-46, DECK + 2.6, 6.6], [0, 0, 0.12], [0.18, 5.4, 0.18], '#7a7a74'), part(G_BOX, [-46, DECK + 5.8, 0], [0.06, 0, 0], [0.3, 0.3, 13.4], '#7a7a74'));
    for (let i = 0; i < 160; i++) { const x = -88 + 98 * hash(i, 61), z = (hash(i, 62) - 0.5) * 12; for (let k = 0; k < 3; k++) hw.push(part(G_CONE, [x + (k - 1) * 0.15, DECK + 0.25, z], [(k - 1) * 0.35, 0, 0], [0.07, 0.5 + 0.4 * hash(k, i), 0.07], k % 2 ? '#6a8a3a' : '#8aa048')); }
    // the ridge (north) where the evolved ones stand
    for (let i = 0; i < 9; i++) hw.push(part(G_BALL, [-44 + i * 6, 5 + 2 * hash(i, 71), -56 - 2 * hash(i, 72)], [0, hash(i, 73) * 3, 0], [6 + 2 * hash(i, 74), 7 + 2 * hash(i, 75), 5], '#4a3a44'));
    hw.push(part(G_BOX, [-20, 11.0, -55], [0, 0, 0], [44, 1.2, 7], '#4a3a44'));
    // the dead city far away
    for (let i = 0; i < 26; i++) { const x = i % 2 ? -140 - 160 * hash(i, 81) : 70 + 170 * hash(i, 81), h = 20 + 60 * hash(i, 82), w = 10 + 14 * hash(i, 83); hw.push(part(G_BOX, [x, h / 2, -230 - 60 * hash(i, 84)], [0, 0, (hash(i, 85) - 0.5) * 0.12], [w, h, w], '#5a4a5a')); }
    HG.add(merged(hw, 0.025));
    const sign = mesh(new THREE.PlaneGeometry(4.2, 1.6), toonMat('#ffffff', { map: tex(512, 196, (c, W, H) => { c.fillStyle = '#1e4a9a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f4f4f4'; c.lineWidth = 10; c.strokeRect(10, 10, W - 20, H - 20); letter(c, 'SALIDA 12', W / 2 - 40, H / 2, 64, '#f4f4f4'); c.fillStyle = '#f4f4f4'; c.beginPath(); c.moveTo(W - 90, 60); c.lineTo(W - 40, 98); c.lineTo(W - 90, 136); c.fill();
      c.fillStyle = 'rgba(90,60,40,0.5)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(hash(i, 91) * W, hash(i, 92) * H, 20, 12, 0, 0, 7); c.fill(); } }) }), { cast: false });
    sign.position.set(-45.8, DECK + 4.9, -2.5); sign.rotation.set(0, PI / 2, 0.08); HG.add(sign);
    for (const [x, z, r, p] of [[-34, -3.2, 0.3, '#8a5a3a'], [-12, 2.8, -0.4, '#5a6a7a'], [-58, 1.5, 2.9, '#7a3a2a']]) { const cr = IK.car({ paint: p }); cr.position.set(x, DECK, z); cr.rotation.y = r; HG.add(cr); IK.grey(cr, 0.6, '#7a5a40'); }
  }
  const beings = [0, 1, 2, 3, 4].map((i) => { const b = being({ col: ['#9a92c8', '#8aa0c8', '#a88ab8', '#92a8b8', '#9a8ac0'][i], eye: i === 2 ? '#c8ff8a' : '#7af8ff' }); b.position.set(-29 + i * 4.4 + (hash(i, 3) - 0.5), 11.6, -55 + (hash(i, 4) - 0.5) * 2); b.scale.setScalar(0.95 + 0.15 * hash(i, 5)); G.hwy.add(b); return b; });

  // ================================================================ RIFT: the ground that splits (and the nails insert on the same rock)
  const crackZ = (x) => 0.22 * Math.sin(x * 1.3) + 0.14 * Math.sin(x * 3.1 + 1) + 0.08 * Math.sin(x * 7.3 + 2);
  const slabs = [];
  {
    const RT = G.rift, D = 4;
    const rockT = tex(512, 512, (c, W) => { c.fillStyle = '#b88a5a'; c.fillRect(0, 0, W, W); for (let i = 0; i < 4000; i++) { c.fillStyle = ['#a87a4a', '#c89a6a', '#9a6a40', '#d0a878'][i % 4]; c.fillRect(hash(i, 1) * W, hash(i, 2) * W, 2 + 4 * hash(i, 3), 2 + 3 * hash(i, 4)); }
      c.strokeStyle = 'rgba(90,60,30,0.35)'; c.lineWidth = 2; for (let i = 0; i < 18; i++) { let x = hash(i, 5) * W, y = hash(i, 6) * W; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (hash(i * 7 + k, 7) - 0.5) * 50; y += (hash(i * 7 + k, 8) - 0.5) * 50; c.lineTo(x, y); } c.stroke(); } });
    rockT.wrapS = rockT.wrapT = THREE.RepeatWrapping; rockT.repeat.set(0.05, 0.05);
    for (const side of [-1, 1]) { const sh = new THREE.Shape(), N = 160, X0 = -120, X1 = 120;
      const edge = []; for (let i = 0; i <= N; i++) { const x = X0 + (X1 - X0) * i / N; edge.push([x, crackZ(x)]); }
      // shape coordinates (x, -z): the slab on side s covers z from the crack to s * 120
      sh.moveTo(X0, -side * 120); sh.lineTo(X1, -side * 120); for (let i = N; i >= 0; i--) sh.lineTo(edge[i][0], -edge[i][1]); sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false, curveSegments: 1 }); geo.rotateX(-PI / 2); geo.translate(0, -D, 0);
      const m = mesh(geo, [toonMat('#ffffff', { map: rockT }), toonMat('#7a5232')]); const sg = new THREE.Group(); sg.add(outline(m, 0.02)); RT.add(sg); slabs.push(sg);
      const dec = []; for (let i = 0; i < 120; i++) { const x = -60 + 120 * hash(i, 101 + side), z = side * (1.2 + 50 * hash(i, 103 + side)); if (Math.abs(x) < 4 && Math.abs(z) < 4) continue;
        if (i % 3 === 0) dec.push(part(G_BALL, [x, 0.1, z], [0, hash(i, 1) * 3, 0], [0.3 + 0.6 * hash(i, 2), 0.25, 0.3 + 0.5 * hash(i, 3)], '#9a7a5a'));
        else for (let k = 0; k < 3; k++) dec.push(part(G_CONE, [x + (k - 1) * 0.15, 0.22, z], [(k - 1) * 0.35, 0, 0], [0.06, 0.45, 0.06], '#8a8a4a')); }
      sg.add(merged(dec, 0.012)); }
    const lava = mesh(new THREE.PlaneGeometry(240, 6), glowMat('#ff6a1a'), { cast: false }); lava.rotation.x = -PI / 2; lava.position.y = -3.2; RT.add(lava);
    const dark = mesh(new THREE.PlaneGeometry(240, 6), toonMat('#2a1a10'), { cast: false }); dark.rotation.x = -PI / 2; dark.position.y = -3.6; RT.add(dark);
    mountains(RT, { seed: 43, n: 22, dist: 300, h: [40, 100], colors: ['#a87a5a', '#b88a6a', '#e8d8c8'], line: 0.85, sharp: 1.4 });
    rocks(RT, [[-14, -9, 2.2, 1.4], [-24, 6, 2.6, 1.6], [6, -14, 1.8, 1.2], [-36, -4, 3, 2]], '#9a7a5a', { seed: 45 });
  }
  const HAND = [16, 6.5]; // the hand insert on slab B (z > 0)
  const hand = cartoonHand(); hand.position.set(HAND[0], 0.0, HAND[1]); slabs[1].add(hand);
  const ruler = new THREE.Group(); ruler.position.set(HAND[0] + 0.124, 0.0, HAND[1] + 0.068); slabs[1].add(ruler);
  const pebbles = grit(90, 7, 0.09, 0.42); pebbles.position.set(HAND[0] + 0.06, 0, HAND[1]); slabs[1].add(pebbles);
  { const rt = tex(1024, 128, (c, W, H) => { c.fillStyle = '#ffd43b'; c.fillRect(0, 0, W, H); c.fillStyle = '#1a1a1a'; for (let i = 0; i <= 100; i++) { const x = 24 + i * (W - 48) / 100; c.fillRect(x - 1.5, 0, 3, i % 10 === 0 ? 56 : i % 5 === 0 ? 40 : 24); if (i % 10 === 0) letter(c, String(i / 10), x, 84, 34, '#1a1a1a'); } letter(c, 'cm', W - 36, 108, 24, '#1a1a1a'); });
    const r = mesh(new THREE.BoxGeometry(0.12 * 1.06, 0.005, 0.03), [toonMat('#e8b82a'), toonMat('#e8b82a'), toonMat('#ffffff', { map: rt }), toonMat('#e8b82a'), toonMat('#e8b82a'), toonMat('#e8b82a')]); r.position.set(0.06 * 1.06 - 0.003, 0.0025, 0); ruler.add(outline(r, 0.0012)); }

  // ================================================================ SPACE: Mars, Phobos and its ring; the Earth and its drifting plates; the Moon
  const SUND = V(1, 0.3, 0.55).normalize();
  const mars = IK.planet({ kind: 'mars', r: 10, face: 40, spin: 0.02, sunDir: SUND.toArray() }); G.space.add(mars);
  const TILT = 0.32;
  const orbitP = (a, r, y = 0) => V(r * Math.sin(a), y, r * Math.cos(a)).applyAxisAngle(V(1, 0, 0), -TILT);
  const phobos = lumpy(1.15, 51, '#8a7a6a', { amp: 0.32, craters: 12, mat: { emissive: new THREE.Color('#ff5a1a'), emissiveIntensity: 0 } }); phobos.scale.set(1.35, 1, 1.05); G.space.add(phobos);
  const chunks = Array.from({ length: 16 }, (_, i) => { const c = lumpy(0.22 + 0.3 * hash(i, 61), 60 + i, '#8a7a6a', { amp: 0.4, detail: 1, craters: 3 }); G.space.add(c); return c; });
  const NDEB = 420, debGeo = blobGeo(0.2, 7, 1, 0.35);
  const deb = new THREE.InstancedMesh(debGeo, toonMat('#a8988a'), NDEB), debO = new THREE.InstancedMesh(debGeo, outlineMat(0.02), NDEB); debO.instanceMatrix = deb.instanceMatrix; G.space.add(deb); G.space.add(debO);
  deb.frustumCulled = false; debO.frustumCulled = false;
  const ringT = tex(512, 512, (c, W) => { const R0 = 12.5 / 18, cx = W / 2; for (let i = 0; i < 160; i++) { const u = i / 160, rr = (R0 + (1 - R0) * u) * W / 2; c.strokeStyle = `rgba(232,212,190,${(0.25 + 0.55 * Math.abs(Math.sin(u * 23 + 1.3) * Math.sin(u * 7))).toFixed(3)})`; c.lineWidth = 2; c.beginPath(); c.arc(cx, cx, rr, 0, 7); c.stroke(); } });
  const ring = mesh(new THREE.RingGeometry(12.5, 18, 160, 1), new THREE.MeshBasicMaterial({ map: ringT, transparent: true, side: THREE.DoubleSide, depthWrite: false, color: '#f0dcc8', opacity: 0 }), { cast: false });
  ring.rotation.x = -PI / 2 - TILT; G.space.add(ring);
  const label = (txt, col = '#ffd43b') => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(512, 160, (c, W, H) => { c.fillStyle = '#111111'; c.beginPath(); c.roundRect(10, 10, W - 20, H - 50, 30); c.fill(); c.strokeStyle = col; c.lineWidth = 8; c.stroke(); c.beginPath(); c.moveTo(W / 2 - 24, H - 42); c.lineTo(W / 2, H - 6); c.lineTo(W / 2 + 24, H - 42); c.fill(); letter(c, txt, W / 2, (H - 40) / 2 + 6, 70, col); }), depthTest: false, transparent: true, fog: false }));
    s.renderOrder = 20; s.visible = false; G.space.add(s); return s; };
  const lbMars = label('MARTE', '#ff9a6a'), lbPhob = label('FOBOS');
  // the Earth (2000 m away in the same set): the kit's «pangea» world under an ocean shell and four drifting plates
  const EP = V(2000, 0, 0), ER = 10, FACE = -25, ROT0 = -((FACE + 90) * PI / 180);
  const earthG = new THREE.Group(); earthG.position.copy(EP); G.space.add(earthG);
  const kitEarth = IK.planet({ kind: 'earth', tex: 'pangea', r: ER, face: FACE, sunDir: SUND.toArray() }); kitEarth.userData.tick = null; earthG.add(kitEarth);
  if (kitEarth.userData.clouds) kitEarth.userData.clouds.material.opacity = 0.55;
  const plateMats = [];
  const oceanM = new THREE.MeshToonMaterial({ color: '#cfcfcf', map: OCEAN_TEX(), gradientMap: IK.PLANET_GRAD(), transparent: true, opacity: 1 }); plateMats.push(oceanM);
  const ocean = mesh(new THREE.SphereGeometry(ER * 1.002, 72, 48), oceanM, { cast: false }); ocean.rotation.y = ROT0; ocean.renderOrder = 1; earthG.add(ocean);
  const CENTER = LL(4, 6).applyAxisAngle(V(0, 1, 0), ROT0);
  const plates = PLATES.map((pl, i) => { const pv = new THREE.Group(); earthG.add(pv);
    const m = new THREE.MeshToonMaterial({ color: '#cfcfcf', map: plateTex(pl.keys, pl.seed), gradientMap: IK.PLANET_GRAD(), transparent: true, alphaTest: 0.4 }); plateMats.push(m);
    const sh = mesh(new THREE.SphereGeometry(ER * (1.004 + 0.0015 * i), 72, 48), m, { cast: false }); sh.rotation.y = ROT0; sh.renderOrder = 2 + i; pv.add(sh);
    const cen = V(); let n = 0; for (const k of pl.keys) for (const [lo, la] of LAND[k]) { cen.add(LL(lo, la)); n++; } cen.divideScalar(n).normalize().applyAxisAngle(V(0, 1, 0), ROT0);
    const qFull = new THREE.Quaternion().setFromUnitVectors(cen, CENTER), q = new THREE.Quaternion().slerp(qFull, pl.f), tgt = cen.clone().applyQuaternion(q);
    // an arrow on the plate pointing where it drifts
    const d = tgt.clone().sub(cen); d.addScaledVector(cen, -cen.dot(d)).normalize();
    const arrow = new THREE.Group(); arrow.add(cylM(0.36, 0.36, 3.2, '#ffd43b', 0, 0, 0, 0.05, 8)); const hd = cylM(0, 1.1, 1.6, '#ffd43b', 0, 2.3, 0, 0.05, 3); hd.scale.z = 0.35; arrow.add(hd);
    const xA = d.clone().cross(cen).normalize(); arrow.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, d, cen)); arrow.position.copy(cen).multiplyScalar(ER * 1.06); arrow.visible = false; pv.add(arrow);
    return { pv, q, sh, arrow, cen }; });
  const QI = new THREE.Quaternion();
  const drift = (k) => plates.forEach((p) => p.pv.quaternion.copy(QI).slerp(p.q, k));
  const moon = IK.planet({ kind: 'moon', r: 2.7, face: 0, spin: 0.01, sunDir: SUND.toArray() }); G.space.add(moon);
  const orbitLine = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 128 }, (_, i) => V(Math.cos(i / 128 * PI * 2), 0, Math.sin(i / 128 * PI * 2)))), new THREE.LineDashedMaterial({ color: '#9ac8ff', dashSize: 0.03, gapSize: 0.02, transparent: true, opacity: 0.7, fog: false }));
  orbitLine.computeLineDistances(); orbitLine.position.copy(EP); G.space.add(orbitLine);

  // ================================================================ IMPACT: the desert at dusk, the asteroid, the crater
  {
    const IG = G.impact;
    K.ground(IG, { size: 900, base: '#c8804a', specks: ['#b8703a', '#d8905a', '#a8603a', '#e0a070'], n: 4000, repeat: 110, seed: 47 });
    mountains(IG, { seed: 49, n: 24, dist: 310, h: [30, 80], colors: ['#7a3a4a', '#8a4a5a', '#a86a6a'], line: 0.95, sharp: 1.1 });
    const ms = []; for (const [x, z, r, h] of [[-60, -110, 18, 26], [40, -140, 24, 34], [-130, -60, 16, 22], [110, -80, 20, 28], [-20, -200, 30, 40]]) { ms.push(part(new THREE.CylinderGeometry(r * 0.85, r, h, 10), [x, h / 2, z], [0, hash(x, 1), 0], 1, '#a85a3a'), part(new THREE.CylinderGeometry(r * 0.86, r * 0.86, h * 0.12, 10), [x, h * 0.75, z], [0, hash(x, 2), 0], 1, '#c87a4a')); }
    for (let i = 0; i < 70; i++) { const x = -80 + 160 * hash(i, 111), z = -90 + 130 * hash(i, 112); if (Math.hypot(x, z) < 16) continue; for (let k = 0; k < 3; k++) ms.push(part(G_CONE, [x + (k - 1) * 0.2, 0.3, z], [(k - 1) * 0.4, 0, 0], [0.09, 0.6, 0.09], '#8a7a3a')); }
    IG.add(merged(ms, 0.025));
    rocks(IG, [[-18, -8, 1.8, 1.2], [22, -14, 2.4, 1.5], [-30, 12, 2, 1.3], [14, 22, 1.6, 1], [-8, -30, 3, 2]], '#9a5a3a', { seed: 53 });
    for (const [x, z, s] of [[-24, -18, 1.4], [30, 4, 1.2], [-12, 26, 1.1]]) { const t2 = deadTree(Math.round(x), s); t2.position.set(x, 0, z); IG.add(t2); }
  }
  const astr = new THREE.Group(); G.impact.add(astr); astr.add(lumpy(3.2, 81, '#4a3a32', { amp: 0.35, craters: 10, mat: { emissive: new THREE.Color('#ff4a10'), emissiveIntensity: 0.35 } }));
  const crater = new THREE.Group(); G.impact.add(crater);
  { const pit = mesh(new THREE.CircleGeometry(10, 40), toonMat('#3a2620'), { cast: false }); pit.rotation.x = -PI / 2; pit.position.y = 0.03; crater.add(pit);
    const inner = mesh(new THREE.RingGeometry(3, 9.6, 40, 1), toonMat('#5a3a2a'), { cast: false }); inner.rotation.x = -PI / 2; inner.position.y = 0.04; crater.add(inner);
    const rim = outline(mesh(new THREE.TorusGeometry(10.4, 1.3, 10, 48), toonMat('#8a5a3a')), 0.02); rim.rotation.x = PI / 2; rim.scale.z = 0.5; crater.add(rim);
    rocks(crater, Array.from({ length: 14 }, (_, i) => { const a = i / 14 * PI * 2 + hash(i, 5); return [Math.cos(a) * (12 + 3 * hash(i, 6)), Math.sin(a) * (12 + 3 * hash(i, 6)), 0.5 + 0.8 * hash(i, 7), 0.4 + 0.5 * hash(i, 8)]; }), '#6a4a3a', { seed: 57 }); }
  const fling = Array.from({ length: 12 }, (_, i) => { const r = lumpy(0.5 + 0.6 * hash(i, 9), 90 + i, '#6a4a3a', { detail: 1, craters: 2 }); G.impact.add(r); return r; });
  const fireball = mesh(new THREE.SphereGeometry(1, 32, 20, 0, PI * 2, 0, PI / 2), glowMat('#fff6d0', { transparent: true, fog: false, depthWrite: false }), { cast: false }); fireball.visible = false; G.impact.add(fireball);
  const shockR = mesh(new THREE.RingGeometry(0.86, 1, 72), glowMat('#ffd08a', { transparent: true, fog: false, side: THREE.DoubleSide, depthWrite: false }), { cast: false }); shockR.rotation.x = -PI / 2; shockR.position.y = 0.4; shockR.visible = false; G.impact.add(shockR);
  const _fc0 = new THREE.Color('#fff6d0'), _fc1 = new THREE.Color('#ff5a1a');
  const AST = (t) => { const u = clamp01((t - CT.rock) / (CT.rock2 + 0.02 - CT.rock)), e = Math.pow(u, 1.7); return V(lerp(-90, 0, e), lerp(250, 1.5, e), lerp(-470, -2, e)); };
  const AST1 = (t) => { const e = clamp01((t - CT.rock) / (ROCK_A + 0.4 - CT.rock)); return V(lerp(-150, -55, e), lerp(130, 52, e), lerp(-230, -150, e)); };
  const YI = [0, 0]; // you on the impact ground (before it)
  const RIM = [0, 10.2]; // where you climb out of the crater

  // ================================================================ DINO: 66 million years ago (the flashback)
  const rex = trex(); G.dino.add(rex);
  {
    const DG = G.dino, d = [];
    K.ground(DG, { size: 900, base: '#4a7a3a', specks: ['#3a6a2a', '#5a8a4a', '#2e5a24', '#6a9a4a'], n: 3000, repeat: 100, seed: 61 });
    mountains(DG, { seed: 63, n: 18, dist: 280, h: [40, 90], colors: ['#4a3a3a', '#5a4040', '#6a4a40'], line: 0.95, sharp: 1.3 });
    d.push(part(new THREE.CylinderGeometry(8, 60, 80, 14), [-90, 40, -240], [0, 0, 0], 1, '#4a3030'), part(new THREE.CylinderGeometry(8.5, 9, 4, 14), [-90, 80, -240], [0, 0, 0], 1, '#ff6a1a'));
    for (let i = 0; i < 60; i++) { const x = -60 + 120 * hash(i, 121), z = -70 + 80 * hash(i, 122); if (Math.abs(x) < 7 && z > -8) continue; const h = 2 + 5 * hash(i, 123);
      d.push(part(G_CYL, [x, h / 2, z], [0, 0, 0], [0.3, h, 0.3], '#6a5030'));
      for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2 + i; d.push(part(G_CONE, [x + Math.cos(a) * 1.1, h + 0.2, z + Math.sin(a) * 1.1], [Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3], [0.4, 2.6, 0.12], k % 2 ? '#3a8a3a' : '#5aa04a')); } }
    for (let i = 0; i < 160; i++) { const x = -40 + 80 * hash(i, 131), z = -40 + 60 * hash(i, 132); if (Math.abs(x) < 4 && Math.abs(z) < 4) continue; for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2; d.push(part(G_CONE, [x + Math.cos(a) * 0.35, 0.4, z + Math.sin(a) * 0.35], [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9], [0.15, 1.1, 0.05], k % 2 ? '#2e7a2e' : '#4a9a3a')); } }
    DG.add(merged(d, 0.02));
  }
  // ================================================================ BONES: the field of fossils, and the Sun
  {
    const BG = G.bones;
    K.ground(BG, { size: 900, base: '#e0c890', specks: ['#d0b880', '#ecd8a0', '#c8ac70', '#f4e4b8'], n: 3000, repeat: 100, seed: 71 });
    mountains(BG, { seed: 73, n: 22, dist: 310, h: [25, 60], colors: ['#d8b080', '#e8c090', '#f4dcb0'], line: 0.95, sharp: 0.9 });
    const du = []; for (let i = 0; i < 14; i++) { const x = -80 + 160 * hash(i, 141), z = -90 + 60 * hash(i, 142); du.push(part(G_BALL, [x, -2, z], [0, hash(i, 143) * 3, 0], [12 + 10 * hash(i, 144), 5 + 3 * hash(i, 145), 8 + 6 * hash(i, 146)], '#e8d098')); }
    for (let i = 0; i < 40; i++) { const x = -40 + 60 * hash(i, 151), z = -20 + 26 * hash(i, 152); du.push(part(G_CYL, [x, 0.06, z], [0, hash(i, 153) * 3, PI / 2], [0.06, 0.5 + 0.8 * hash(i, 154), 0.06], BONE)); }
    BG.add(merged(du, 0.02));
    for (const [o, x, z, ry, rz] of [[{ len: 4.2, h: 2.6, top: 2.8, w: 1.8, tusks: true, skull: 0.7 }, -7, -3.5, 0.5, 0.08], [{ len: 3.2, h: 1.4, top: 2.0, w: 1.0, pairs: 3, antlers: true, skull: 0.38 }, -16.5, -5.0, -0.6, -0.1], [{ len: 5, h: 3.2, top: 3.2, w: 2.2, skull: 0.8 }, 2.5, -7.5, 2.4, 0.12]]) { const s = skeleton(o); s.position.set(x, -0.35, z); s.rotation.set(0, ry, rz); BG.add(s); }
  }
  const SUNB = IK.sun({ kind: 'normal', r: 52 }); G.bones.add(SUNB);
  const SUNP = V(-10.4 + 104, 184, 3 - 240); SUNB.position.copy(SUNP);
  const YB = [-10.4, 3.0]; // where you stop in the fossil field

  // ---------------------------------------------------------------- small helpers
  const dust = (P0, t, t0, n = 10, s = 0.5, col = '#d8c8a8', life = 1.4) => { const a = t - t0; if (a < 0 || a > life) return; for (let i = 0; i < n; i++) { const u = a / life, ang = i / n * PI * 2 + hash(i, 5);
    spr('dust', P0.clone().add(V(Math.cos(ang) * (0.2 + u * s * 2), 0.1 + u * 0.6 * hash(i, 6), Math.sin(ang) * (0.2 + u * s * 2))), s * (0.6 + u), { op: (1 - u) * 0.9, rot: i + a, col }); } };
  const sparkles = (P0, t, n = 8, r = 0.5, col = '#ffe08a', size = 0.12) => { for (let i = 0; i < n; i++) { const u = (t * 0.8 + hash(i, 2)) % 1, a = i * 2.4 + t * 0.6; spr('gold', P0.clone().add(V(Math.cos(a) * r * (0.5 + u), (u - 0.5) * r * 2, Math.sin(a) * r * (0.5 + u))), size * Math.sin(PI * u), { add: true, col, rot: t * 2 + i }); } };
  const motes = (C0, t, n, sx, sy, sz, col, size, speed = 0.3, kind = 'dust', op = 0.5) => { for (let i = 0; i < n; i++) { const u = ((t * speed * (0.6 + 0.8 * hash(i, 3)) + hash(i, 4)) % 1);
    spr(kind, C0.clone().add(V((hash(i, 5) - 0.5) * sx + (u - 0.5) * sx * 0.6, (hash(i, 6) - 0.5) * sy + Math.sin(t + i) * 0.1, (hash(i, 7) - 0.5) * sz)), size * (0.6 + 0.6 * hash(i, 8)), { op: op * Math.sin(PI * u), col, rot: i + t * 0.3 }); } };
  const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

  // ================================================================ shots
  const T = { mam: wT('mamífero'), uno: wT('uno'), hum: wT('humanos'), n300: wT('300.000'), desap: wT('desaparecen'), otra: wT('otra'), ultimo: wT('último'), nunca: wT('nunca'), crit: wT('criaturas'),
    marte: wT('Marte'), fobos: wT('Fobos'), acerca: wT('acerca'), rompe: wT('rompe'), anillo: wT('anillo'), mueve: wT('mueve'), unas: wT('uñas'), cont: wT('continentes'), sup: wT('supercontinente'), m200: wT('200'),
    luna: wT('Luna'), n4: wT('4'), largos: wT('largos'), d200: wT('200', 0, 47), n25: wT('25'), ast: wT('asteroide'), dino: wT('dinosaurios'), bum: wT('Bum'), sales: wT('sales'), sacudes: wT('sacudes'), polvo: wT('polvo'),
    especies: wT('especies', 0, 60), problema: wT('problema'), arriba: wT('arriba'), sol: wT('Sol') };
  const TBR = T.rompe + 0.02; // Phobos breaks
  const TIMP = CT.rock2 + 0.02; // the impact
  const MARS_CUT = T.acerca - 0.12; // inside mars!: the wide shot, then the close one
  const ROCK_CUT = wT('como', 0, 55) - 0.05; // inside rock!: the fireball, you, then the flashback
  const ROCK_A = T.ast + 0.25;

  const shots = {
    // ---------------------------------------------------------------- «Un millón de años»: your mesa above the valley, the sky racing (time-lapse)
    c5: { set: 'wildTL',
      cam: S.cams('wildTL', [S.move(AF([20.4, MT + 0.75, 3.9], HD(23.9, 0.6, MT), { sx: 0.33, sy: 0.55, fov: 46 }), AF([20.9, MT + 0.85, 4.4], HD(23.9, 0.6, MT), { sx: 0.34, sy: 0.55, fov: 46 }), { ease: 'io' })]),
      act(c) { const t = c.t, k = clamp01((t - CT.c5) / (CT.c5b - CT.c5));
        IK.timelapse(sky, 0.03 + 0.17 * k); wildClouds.at(t, 0.35); clock.visible = false;
        const az = lerp(1.95, 2.85, k), el = lerp(0.62, 0.06, k); sunAt('wild', 23.9 + 380 * Math.sin(az), MT + 380 * Math.tan(el), 0.6 + 380 * Math.cos(az), 26, '#ffc070');
        guy(you, t, 'wild', 23.9, 0.6, { y: MT, yaw: -0.85, expr: [[0, 'neutral'], [0.55, 'shock'], [1.25, 'smirk']], at: [[0, W3('wild', -60, 90, -40)], [1.3, 'cam']], headPitch: [[0, -0.25], [1.25, 0, { dur: 0.3 }]], pose: [[0, 'hips'], [0.7, 'open', { dur: 0.3 }]] });
        c.focus = headW(you); } },
    // the species lanes: every ribbon is how long a species lasts; the mammals walk along theirs
    c5b: { set: 'tl',
      cam: S.cams('tl', [S.move(AF([24.5, 3.6, -3.6], [6.0, 1.7, -4.0], { fov: 46, sy: 0.5 }), AF([22.5, 3.3, -3.8], [6.5, 1.7, -4.0], { fov: 46, sy: 0.5 }), { ease: 'io' })]),
      act(c) { const t = c.t; laneAnim(t, 'walk'); c.focus = W3('tl', 6, 2, -4); } },
    // ...one or two million years: at the end of the ribbon they go grey and crumble
    c5c: { set: 'tl',
      cam: S.cams('tl', [S.move(AF([11.5, 12.5, 15.5], [13.5, 0.8, -5.0], { fov: 44, sy: 0.55 }), AF([13.0, 11.5, 14.8], [14.0, 0.8, -5.0], { fov: 44, sy: 0.55 }), { ease: 'io' })]),
      act(c) { const t = c.t; laneAnim(t, 'end'); c.focus = W3('tl', 14, 1, -5); } },
    // humans: a short red ribbon. You stand at its end, look at the long ones and shrug
    c5d: { set: 'tl',
      cam: S.cams('tl', [S.move(AF([-1.6, 1.75, 12.2], HD(3.0, 7.0), { sx: 0.34, sy: 0.5, fov: 42 }), AF([-1.0, 1.7, 11.4], HD(3.0, 7.0), { sx: 0.34, sy: 0.5, fov: 42 }), { ease: 'io' })]),
      act(c) { const t = c.t; laneAnim(t, 'gone');
        guy(you, t, 'tl', 3.0, 7.0, { yaw: -0.6, expr: [[0, 'neutral'], [T.hum + 0.2, 'bored'], [T.n300 - 0.1, 'smirk']], at: [[0, W3('tl', 17, 1.2, -6)], [T.n300 - 0.25, 'cam']],
          pose: [[0, 'pocket'], [T.hum - 0.3, 'point', { dur: 0.3 }], [T.n300 - 0.2, 'shrug', { dur: 0.3 }]], react: [[T.n300 + 0.3, 'nod']] });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Quizá los humanos desaparecen»: the jungle has eaten the city
    last: { set: 'ruins', fg: { kind: 'leaves', side: 'both', depth: 0.6, color: '#2e6a2a' },
      cam: S.cams('ruins', [S.move(AF([22, 1.6, 0.6], [-40, 5.5, 0.2], { fov: 46, sy: 0.5 }), AF([15.5, 2.6, 0.3], [-40, 6.0, 0.0], { fov: 46, sy: 0.5 }), { ease: 'io' })]),
      act(c) { const t = c.t, a = t - (T.desap - 0.1);
        crows.forEach((b, i) => { const s = Math.max(0, a - i * 0.06), p = V(-5 + (hash(i, 1) - 0.5) * 4, 3.4, -2 + (hash(i, 2) - 0.5) * 2); if (s > 0) p.add(V(-3 * s * (0.6 + hash(i, 3)), 4 * s + 1.5 * s * s, (hash(i, 4) - 0.5) * 3 * s));
          b.position.copy(W3('ruins', p.x, p.y, p.z)); b.rotation.y = -PI / 2 + (hash(i, 5) - 0.5) * 0.6; const f = s > 0 ? Math.sin(t * 22 + i) * 0.8 : 0.1; b.userData.wl.rotation.z = f; b.userData.wr.rotation.z = -f; b.visible = true; });
        motes(W3('ruins', 4, 3, 0), t, 18, 14, 5, 8, '#c8f0a0', 0.1, 0.15, 'dust', 0.6);
        c.focus = W3('ruins', -12, 3, 0); } },
    // «Quizá evolucionan en otra cosa»: tall beings on the ridge against the setting sun; they turn their glowing eyes to you
    last2: { set: 'hwy',
      cam: S.cams('hwy', [S.move(AF([-19.2, DECK + 1.3, 4], [-20.2, 14.2, -55], { fov: 15, sy: 0.5 }), AF([-19.6, DECK + 1.2, 4], [-20.2, 14.4, -55], { fov: 12.5, sy: 0.5 }), { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(T.otra - 0.3, T.otra + 0.3, t);
        sunAt('hwy', -24.5, 52, -396, 62, '#ff8a5a', '#ffe0b0');
        beings.forEach((b, i) => { b.visible = true; b.userData.at(t, { ph: i * 1.3, look: lerp((i - 2) * 0.5 + 0.9, 0, sstep(T.otra - 0.35 + i * 0.07, T.otra + 0.25 + i * 0.07, t)), wave: i === 3 ? sstep(T.otra + 0.2, T.otra + 0.6, t) : 0, tilt: i === 1 ? 0.2 * k : 0 });
          b.userData.eyes.forEach((e) => { e.scale.set(1.25, 0.6 * (0.6 + 0.4 * k), 0.4); }); });
        c.focus = W3('hwy', -20, 14, -55); } },
    // «Sea como sea, un día...»: you walk alone along the broken motorway
    last3: { set: 'hwy',
      cam: S.cams('hwy', [S.follow((t) => { const w = walkPath(t, WALK3); return [w.x + 0.7, DECK + 1.4, 1.4]; }, { d: 4.6, yaw: 0.62, pitch: 0.04, sx: SX(0.42), sy: 0.5, fov: 44 })]),
      act(c) { const t = c.t; sunAt('hwy', -150, 22, -420, 48, '#ff8a5a', '#ffe0b0'); beings.forEach((b) => { b.visible = false; });
        const w = walkPath(t, WALK3); guy(you, t, 'hwy', null, null, { walk: w, y: DECK, expr: 'sad', headPitch: 0.15, pose: 'pocket' });
        motes(W3('hwy', w.x + 2, DECK + 1.2, 1.4), t, 14, 10, 2.5, 6, '#ffd0b0', 0.08, 0.4, 'dust', 0.5);
        c.focus = headW(you); } },
    // [whispers] «eres el último como tú»
    last4: { set: 'hwy',
      cam: S.cams('hwy', [S.move(AF([-17.2, DECK + 1.25, 4.4], HD(-20.6, 1.4, DECK), { sx: 0.58, sy: 0.5, fov: 36 }), AF([-17.9, DECK + 1.35, 3.6], HD(-20.6, 1.4, DECK), { sx: 0.6, sy: 0.5, fov: 36 }), { ease: 'io' })]),
      act(c) { const t = c.t; sunAt('hwy', -150, 22, -420, 48, '#ff8a5a', '#ffe0b0'); beings.forEach((b) => { b.visible = false; });
        guy(you, t, 'hwy', -20.6, 1.4, { y: DECK, yaw: 0.95, expr: 'sad', at: [[0, W3('hwy', -12, DECK - 2, -4)], [T.ultimo - 0.2, 'cam']], headPitch: [[0, 0.2], [T.ultimo - 0.2, 0.02, { dur: 0.4 }]], pose: [[0, 'pocket'], [T.ultimo, 'idle', { dur: 0.5 }]] });
        motes(headW(you), t, 16, 4, 2, 3, '#ffd0b0', 0.05, 0.5, 'dust', 0.55);
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Nuevos animales ocupan el planeta»: the valley full of new creatures
    new: { set: 'wildDay',
      cam: S.cams('wildDay', [S.move(AF([-25.5, 2.3, 6.5], [-35, 2.0, -9], { fov: 46, sy: 0.5 }), AF([-22.5, 2.3, 6.5], [-32, 2.0, -9], { fov: 46, sy: 0.5 }), { ease: 'lin' })]),
      act(c) { const t = c.t; wildAnimals(t, 'new'); c.focus = W3('wild', -20, 2, -6); } },
    // «criaturas que nadie ha visto nunca»: a fawn sniffs your hand, a fish waddles past your feet; you laugh
    new2: { set: 'wildDay',
      cam: S.cams('wildDay', [S.move(AF([-10.5, 1.3, 9.6], [-10.75, 1.0, 3.7], { fov: 40, sy: 0.5 }), AF([-10.1, 1.25, 9.0], [-10.6, 1.0, 3.7], { fov: 40, sy: 0.5 }), { ease: 'io' })]),
      act(c) { const t = c.t; wildAnimals(t, 'new2');
        const tn = T.nunca;
        guy(you, t, 'wild', -9.2, 3.8, { yaw: -PI / 2 + 0.55, kneel: 1, expr: [[0, 'shock'], [T.crit + 0.5, 'happy']], at: [[0, fawn.userData.head], [tn - 0.2, 'cam']], pose: [[0, 'idle'], [tn, 'cheer', { dur: 0.3 }]], react: [[tn - 0.1, 'laugh', { dur: 1.0 }]] });
        if (t < tn - 0.1) reach(you, 1, W3('wild', -10.25, 1.0, 3.75));
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- Mars: Phobos spirals in (wide), stretches and breaks (close), then the ring
    mars: { set: 'mars',
      cam: S.cams('mars', [{ t1: MARS_CUT, ...S.move(AF([-6, 9, 74], [5, 0, 0], { fov: 34, sy: 0.47 }), AF([-3, 8, 70], [5, 0, 0], { fov: 34, sy: 0.47 }), { ease: 'io' }) },
        { cut: true, fn: (u, c) => { const p = phobosAt(c.t).p, out = V(p.x, 0, p.z).normalize(); return { pos: p.clone().addScaledVector(out, 7.5).add(V(-1.2, 2.2, 0)).toArray(), look: p.clone().add(V(0, -0.6, 0)).toArray(), fov: 42 }; }, meta: { move: 'follow', size: 'ms' } }]),
      act(c) { const t = c.t; marsScene(t); c.focus = phobosAt(t).p.clone().add(O.space); } },
    mars2: { set: 'mars',
      cam: S.cams('mars', [S.orbit([0, 0, 0], { d: 50, yaw: 0.35, pitch: 0.4, sy: 0.5, fov: 36 }, 0.22, { ease: 'io' })]),
      act(c) { marsScene(c.t); c.focus = W3('space', 0, 0, 0); } },
    // ---------------------------------------------------------------- «Y el suelo que pisas se mueve»: a crack opens at your feet
    plates: { set: 'rift',
      cam: S.cams('rift', [S.move(AF([4.6, 0.62, 0.3], HD(-0.2, 0.9), { sx: 0.44, sy: 0.44, fov: 46 }), AF([3.9, 0.5, 0.25], HD(-0.2, 0.9), { sx: 0.44, sy: 0.45, fov: 46 }), { ease: 'io' })]),
      act(c) { const t = c.t, tm = T.mueve, k = sstep(tm - 0.15, tm + 0.7, t), sh = pulse(t, tm - 0.2, tm + 0.9, 0.1);
        slabs[0].position.z = -1.0 * k; slabs[1].position.z = 0.45 * k;
        const z = 0.9 + 0.45 * k;
        guy(you, t, 'rift', -0.2, z, { yaw: PI / 2 + 0.25, expr: [[0, 'neutral'], [tm - 0.1, 'shock']], at: [[0, 'cam'], [tm, W3('rift', -0.5, 0, 0)]], headPitch: [[0, 0], [tm, 0.35, { dur: 0.2 }]],
          pose: [[0, 'pocket'], [tm - 0.05, 'flail', { dur: 0.15 }]], flail: t > tm ? 1 : 0, lean: [[0, 0], [tm, 0.12, { dur: 0.2 }]], react: [[tm, 'take']] });
        if (t > tm - 0.2) { for (let i = 0; i < 8; i++) { const a = (t - tm - i * 0.07); if (a < 0 || a > 0.8) continue; spr('dust', W3('rift', -3 + i * 0.9, -a * a * 6, crackZ(-3 + i * 0.9) - 0.4 * k), 0.12, { col: '#8a6a4a', rot: a * 5 + i }); }
          dust(W3('rift', -0.4, 0.05, crackZ(-0.4)), t, tm - 0.1, 14, 0.6, '#c8a078'); light(W3('rift', 0, -0.8, 0), '#ff7a2a', 3 * k, 8); }
        c.shake = 0.03 * sh; c.focus = headW(you); } },
    // «los continentes avanzan unos centímetros al año»: the globe with arrows, the plates start to slide
    plates2: { set: 'earth',
      cam: S.cams('earth', [S.orbit(EP.toArray(), { d: 56, yaw: 0.08, pitch: 0.16, sy: 0.47, fov: 34 }, -0.18, { ease: 'io' })]),
      act(c) { const t = c.t; earthScene(t, 'plates2'); c.focus = W3('space', EP.x, 0, 0); } },
    // «más o menos lo que te crecen las uñas»: your hand, the ruler, the nails growing
    plates3: { set: 'rift',
      cam: S.cams('rift', [S.move(AF([HAND[0] + 0.05, 0.36, HAND[1] + 0.45 + 0.27], [HAND[0] + 0.1, 0.0, HAND[1] + 0.45 + 0.03], { fov: 36, sy: 0.45 }), AF([HAND[0] + 0.1, 0.3, HAND[1] + 0.45 + 0.22], [HAND[0] + 0.12, 0.0, HAND[1] + 0.45 + 0.03], { fov: 36, sy: 0.45 }), { ease: 'io' })]),
      act(c) { const t = c.t; slabs[0].position.z = -1.0; slabs[1].position.z = 0.45; hand.visible = true; ruler.visible = true;
        const k = sstep(CT.plates3 + 0.4, T.unas + 0.3, t); hand.userData.grow(k);
        hand.userData.nails.forEach((n, i) => { if (k > 0.05 && k < 0.98) spr('gold', n.tip.getWorldPosition(V()).add(V(0.015 * k, 0.012, 0)), 0.014, { add: true, rot: t * 4 + i }); });
        hand.rotation.y = 0.04 * Math.sin(t * 1.3); hand.position.y = 0.002 * Math.sin(t * 2.1);
        c.focus = W3('rift', HAND[0] + 0.1, 0.02, HAND[1] + 0.45 * 1 + 0.02); } },
    // ---------------------------------------------------------------- «Pero tú tienes tiempo»: lying on your mesa, the clouds racing over you
    pangea: { set: 'wildTL',
      cam: S.cams('wildTL', [S.move(AF([31.7, MT + 0.78, 8.3], [32.0, MT + 0.5, 4.4], { sx: 0.47, sy: 0.6, fov: 44 }), AF([31.9, MT + 0.74, 7.6], [32.1, MT + 0.5, 4.4], { sx: 0.47, sy: 0.6, fov: 44 }), { ease: 'io' })]),
      act(c) { const t = c.t; IK.timelapse(sky, 0.05 + 0.05 * Math.sin(t)); wildClouds.at(t, 0.5);
        sunAt('wild', 120, 160, -260, 24, '#ffd080');
        guy(you, t, 'wild', 31.0, 4.4, { y: MT + 0.28, yaw: -PI / 2, expr: [[0, 'happy'], [CT.pangea + 0.75, 'smirk']], at: null, headYaw: [[0, 0.1], [CT.pangea + 0.7, 0.6, { dur: 0.4 }]], pose: 'armsUp', mouth: pulse(t, CT.pangea + 0.1, CT.pangea + 0.6, 0.1) * 0.35 });
        you.root.rotation.order = 'YXZ'; you.root.rotation.x = -PI / 2;
        for (let i = 0; i < 3; i++) { const u = ((t - CT.pangea) * 0.8 + i / 3) % 1; spr('note', headW(you).add(V(0.3 + 0.3 * u, 0.4 + 0.9 * u, 0.2 * Math.sin(u * 6 + i))), 0.18 * Math.sin(PI * u), { rot: 0.3 * Math.sin(t * 3 + i) }); }
        c.focus = headW(you); } },
    // «dentro de unos 200 o 300 millones de años...»
    pangea2: { set: 'earth',
      cam: S.cams('earth', [S.move(AF([EP.x - 10, 9, 58], EP.toArray(), { sx: 0.64, sy: 0.5, fov: 34 }), AF([EP.x - 6, 7, 54], EP.toArray(), { sx: 0.64, sy: 0.5, fov: 34 }), { ease: 'io' })]),
      act(c) { earthScene(c.t, 'pangea2'); c.focus = W3('space', EP.x, 0, 0); } },
    // «...se juntan en un nuevo supercontinente»
    pangea3: { set: 'earth',
      cam: S.cams('earth', [S.move(AF([EP.x - 2, 6, 56], EP.toArray(), { sx: 0.58, sy: 0.5, fov: 34 }), AF([EP.x + 2, 4, 46], EP.toArray(), { sx: 0.6, sy: 0.5, fov: 34 }), { ease: 'io' })]),
      act(c) { const t = c.t; earthScene(t, 'pangea3'); c.shake = 0.06 * pulse(t, T.sup - 0.5, T.sup + 0.3, 0.1); c.focus = W3('space', EP.x, 0, 0); } },
    // ---------------------------------------------------------------- the Moon drifts away (3,8 cm a year)
    moon: { set: 'earth',
      cam: S.cams('earth', [S.move(AF([EP.x + 16, 8, 62], [EP.x + 16, 0, 0], { fov: 36, sy: 0.48 }), AF([EP.x + 22, 7, 62], [EP.x + 22, 0, 0], { fov: 36, sy: 0.48 }), { ease: 'io' })]),
      act(c) { earthScene(c.t, 'moon'); c.focus = W3('space', EP.x + 16, 0, 0); } },
    // «y los días se van haciendo más largos»: a sunset that never ends; you yawn
    moon2: { set: 'wildSet',
      cam: S.cams('wildSet', [S.move(AF([22.5, MT + 1.2, 5.0], HD(SEAT[0], SEAT[1], MT + 0.47 - 0.62), { sx: 0.62, sy: 0.48, fov: 40 }), AF([22.9, MT + 1.15, 4.5], HD(SEAT[0], SEAT[1], MT + 0.47 - 0.62), { sx: 0.62, sy: 0.48, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, tl0 = T.largos, k = clamp01((t - CT.moon2) / (CT.moon3 - CT.moon2)); IK.timelapse(sky, 0.22 + 0.015 * k); wildClouds.at(t, 0.02, '#ffc8a0'); clock.visible = false;
        sunAt('wildSet', -390, 24 - 6 * k, -150, 34, '#ff9a50', '#fff0c8');
        guy(you, t, 'wild', SEAT[0], SEAT[1], { y: seatY(you, SEAT[2]), sit: 1, yaw: -PI / 2 + 0.25, expr: [[0, 'happy'], [tl0 - 0.4, 'tired'], [tl0 + 0.7, 'bored']], mouth: pulse(t, tl0 - 0.3, tl0 + 0.5, 0.15) * 0.9,
          at: W3('wild', -390, 34, 160), pose: [[0, 'idle'], [tl0 - 0.35, 'armsUp', { dur: 0.35 }], [tl0 + 0.6, 'idle', { dur: 0.4 }]] });
        c.focus = headW(you); } },
    // «dentro de unos 200 millones de años»: the stone clock, its hands spinning
    moon3: { set: 'wildSet',
      cam: S.cams('wildSet', [S.move(AF([CL[0] - 0.9, MT + 2.35, CL[1] + 4.2], [CL[0], MT + 2.55, CL[1]], { fov: 34, sx: 0.64, sy: 0.47 }), AF([CL[0] - 0.5, MT + 2.45, CL[1] + 3.3], [CL[0], MT + 2.55, CL[1]], { fov: 34, sx: 0.64, sy: 0.47 }), { ease: 'io' })]),
      act(c) { const t = c.t; IK.timelapse(sky, 0.23); sunAt('wildSet', -390, 18, -150, 34, '#ff9a50', '#fff0c8'); clockAt(t); c.focus = W3('wild', CL[0], MT + 2.55, CL[1]); } },
    // «un día dura unas 25 horas»: the 25 squeezes in; you point at it, amazed
    moon4: { set: 'wildSet',
      cam: S.cams('wildSet', [S.move(AF([26.7, MT + 1.95, 4.6], [27.5, MT + 2.05, -1.5], { sx: 0.5, sy: 0.47, fov: 40 }), AF([27.1, MT + 1.9, 3.9], [27.55, MT + 2.05, -1.5], { sx: 0.5, sy: 0.47, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, t25 = T.n25; IK.timelapse(sky, 0.23); sunAt('wildSet', -390, 18, -150, 34, '#ff9a50', '#fff0c8'); clockAt(t);
        guy(you, t, 'wild', 26.6, -1.25, { y: MT, yaw: [[0, PI / 2 - 0.1], [t25 + 0.35, 0.95, { dur: 0.5 }]], expr: [[0, 'neutral'], [t25 - 0.1, 'shock'], [t25 + 0.8, 'happy']], at: [[0, clock.userData.face], [t25 + 0.45, 'cam']],
          pose: [[0, 'idle'], [t25 - 0.4, 'point', { dur: 0.25 }], [t25 + 0.9, 'cheer', { dur: 0.3 }]], react: [[t25, 'take']] });
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- the asteroid: you look up at it; (like the dinosaurs': a T-rex looks up at its own)
    rock: { set: (c) => (c.t < ROCK_CUT ? 'impact' : 'dino'),
      cam: S.cams('impact', [
        // the fireball crossing the dusk sky over the desert (the camera tilts with it)
        { t1: ROCK_A, fn: (u, c) => { const C = V(-12 + 1.2 * u, 1.1, 8), dA = AST1(c.t).sub(C).normalize(), hz = V(dA.x, 0, dA.z).normalize(); return { pos: C.toArray(), look: C.clone().addScaledVector(dA.multiplyScalar(0.6).add(hz.multiplyScalar(0.4)).normalize(), 20).toArray(), fov: 48 }; }, meta: { move: 'pan', size: 'ews' } },
        // you, from below, looking up at it (the light grows on your face)
        { cut: true, t1: ROCK_CUT, ...S.move(AF([0.55, 1.05, -2.5], HD(YI[0], YI[1]), { sx: 0.42, sy: 0.47, fov: 44 }), AF([0.45, 1.0, -2.15], HD(YI[0], YI[1]), { sx: 0.42, sy: 0.47, fov: 44 }), { ease: 'io' }) },
        // ...like the one of the dinosaurs
        { set: 'dino', cut: true, ...S.move(AF([5.5, 1.2, 11.5], [0.5, 4.0, 2.0], { sx: 0.4, sy: 0.5, fov: 46 }), AF([5.0, 1.0, 10.5], [0.5, 4.2, 2.0], { sx: 0.4, sy: 0.5, fov: 46 }), { ease: 'io' }) }]),
      act(c) { const t = c.t;
        if (t < ROCK_CUT) { const a = t < ROCK_A ? AST1(t) : AST(t); crater.visible = false; fling.forEach((r) => { r.visible = false; }); astr.visible = true; astr.position.copy(a); astr.rotation.set(t * 0.7, t * 0.4, 0); astr.scale.setScalar(t < ROCK_A ? 2.6 : 1.6);
          fireTrail(W3('impact', a.x, a.y, a.z), t, t < ROCK_A ? 2.6 : 1.4, t < ROCK_A ? V(0.62, -0.52, 0.58) : null);
          guy(you, t, 'impact', YI[0], YI[1], { yaw: PI + 0.12, expr: [[0, 'neutral'], [T.ast, 'shock']], at: W3('impact', a.x, a.y, a.z), pose: [[0, 'idle'], [ROCK_A - 0.1, 'open', { dur: 0.3 }]], react: [[ROCK_A + 0.05, 'take']] });
          const H = headW(you), fl = 0.8 + 0.2 * Math.sin(t * 23) * Math.sin(t * 7.3);
          light(H.clone().add(V(-0.6, 2.4, -2.6)), '#ff8a3a', 3.2 * fl * sstep(ROCK_A - 0.2, ROCK_CUT, t), 9); c.focus = t < ROCK_A ? W3('impact', a.x, a.y, a.z) : H; }
        else { const a = V(lerp(-60, -10, clamp01((t - ROCK_CUT) / 1.6)), lerp(70, 40, clamp01((t - ROCK_CUT) / 1.6)), -80); astr.visible = false;
          const up = sstep(T.dino - 0.15, T.dino + 0.35, t);
          rex.userData.at(t, { up: 0.9 * up, look: -0.45 * up, jaw: 0.1 + 0.55 * up, flap: up }); rex.position.set(0.5, 0, 0.5); rex.rotation.y = 0.35;
          fireTrail(W3('dino', a.x, a.y, a.z), t, 0.8, V(0.86, -0.51, 0));
          if (t > T.dino + 0.3) spr('excl', W3('dino', 1.2, 6.2, 2.2), 0.9 * sstep(T.dino + 0.3, T.dino + 0.45, t), { rot: -0.1 });
          c.focus = W3('dino', 0.5, 4.4, 2); } } },
    // ¡Bum!
    rock2: { set: 'impact2',
      cam: S.cams('impact2', [S.move(AF([38, 5, 54], [0, 8, 0], { fov: 42, sy: 0.55 }), AF([36.5, 5.4, 52], [0, 10, 0], { fov: 42, sy: 0.55 }), { ease: 'lin' })]),
      act(c) { const t = c.t, a = t - TIMP;
        if (a < 0) { astr.visible = true; astr.position.copy(AST(t)); fireTrail(W3('impact', astr.position.x, astr.position.y, astr.position.z), t, 1); crater.visible = false; }
        else { astr.visible = false; crater.visible = a > 0.25; boom(t, a); c.shake = 0.12 * (1 - sstep(0, 0.6, a)); c.flash = 0.45 * (1 - sstep(0, 0.12, a)); }
        c.focus = W3('impact', 0, 6, 0); } },
    // «Tú sales del cráter...»
    rock3: { set: 'impact2', shadow: { at: [0, 9], size: 14 },
      cam: S.cams('impact2', [S.move(AF([1.9, 0.75, 13.6], [0.1, 0.0, 9.2], { sx: 0.45, sy: 0.45, fov: 44 }), AF([1.6, 0.8, 13.1], [0.1, 1.35, 9.8], { sx: 0.45, sy: 0.48, fov: 44 }), { ease: 'io' })]),
      act(c) { const t = c.t, ts = T.sales, k = sstep(ts - 0.1, ts + 0.6, t), st = sstep(ts + 0.6, CT.rock4 - 0.1, t);
        crater.visible = true; astr.visible = false; fling.forEach((r) => { r.visible = false; });
        guy(you, t, 'impact', RIM[0], 8.9 + 1.3 * st, { y: lerp(-1.75, 0, k) + 0.45 * st, yaw: 0.1, expr: [[0, 'dizzy'], [ts + 0.7, 'neutral']], at: [[0, null], [ts + 0.8, 'cam']], pose: [[0, 'armsUp'], [ts + 0.55, 'idle', { dur: 0.35 }]] });
        for (let i = 0; i < 4; i++) { const u = ((t * 0.5 + i / 4) % 1); spr('smoke', headW(you).add(V(0.1 * Math.sin(i + t), 0.5 + 0.8 * u, 0)), 0.3 + 0.4 * u, { op: 0.5 * Math.sin(PI * u), col: '#6a6460', rot: i + t }); }
        motes(W3('impact', 0, 1.5, 6), t, 26, 16, 3, 8, '#7a6a60', 0.9, 0.25, 'smoke', 0.4);
        c.focus = headW(you); } },
    // «...y te sacudes el polvo»
    rock4: { set: 'impact2', shadow: { at: [0, 10], size: 12 },
      cam: S.cams('impact2', [S.orbit(HD(RIM[0], RIM[1], 0.45), { d: 3.6, yaw: 0.35, pitch: 0.06, sx: SX(0.42), sy: 0.48, fov: 40 }, -0.3, { ease: 'io' })]),
      act(c) { const t = c.t, ts = T.sacudes, tp = T.polvo; crater.visible = true; astr.visible = false;
        guy(you, t, 'impact', RIM[0], RIM[1], { y: 0.45, yaw: 0.25, expr: [[0, 'neutral'], [tp - 0.05, 'smirk']], at: [[0, null], [tp - 0.2, 'cam']], pose: [[0, 'idle'], [tp + 0.15, 'hips', { dur: 0.35 }]], headPitch: [[0, 0.3], [tp - 0.2, 0, { dur: 0.3 }]] });
        const pat = pulse(t, ts - 0.1, tp + 0.1, 0.08); if (pat > 0) { const s = Math.sin(t * 20) > 0 ? -1 : 1; reach(you, s, front(you, 0.32, s * -0.18, Math.sin(t * 9) > 0 ? -0.9 : -1.25)); }
        for (let k = 0; k < 5; k++) dust(front(you, 0.3, (hash(k, 3) - 0.5) * 0.4, -0.9 - 0.3 * hash(k, 4)), t, ts - 0.05 + k * 0.17, 6, 0.3, '#8a7a6a', 0.8);
        for (let i = 0; i < 3; i++) { const u = ((t * 0.6 + i / 3) % 1); spr('smoke', headW(you).add(V(0.05, 0.55 + 0.7 * u, 0)), 0.25 + 0.3 * u, { op: 0.4 * Math.sin(PI * u) * (1 - sstep(tp, tp + 0.6, t)), col: '#7a7470', rot: i + t }); }
        motes(W3('impact', 0, 2, 4), t, 18, 14, 3, 6, '#7a6a60', 1.0, 0.2, 'smoke', 0.35);
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Has vivido más que especies enteras»: the fossil field
    end: { set: 'bones',
      cam: S.cams('bones', [S.follow((t) => { const w = walkPath(t, WALKE); return [w.x + 1.2, 1.55, 2.6]; }, { d: 8.5, yaw: 0.05, pitch: 0.06, sx: SX(0.38), sy: 0.5, fov: 42 })]),
      act(c) { const t = c.t, w = walkPath(t, WALKE); bonesSky(t, 0);
        guy(you, t, 'bones', null, null, { walk: w, expr: [[0, 'neutral'], [T.especies, 'smirk']], at: [[0, W3('bones', -7, 2.5, -3.5)], [T.especies + 0.3, 'cam']] });
        c.focus = headW(you); } },
    // «Pero el verdadero problema...»
    end2: { set: 'bones2',
      cam: S.cams('bones2', [S.move(AF([-8.0, 1.6, 7.6], HD(YB[0], YB[1]), { sx: 0.42, sy: 0.48, fov: 40 }), AF([-8.4, 1.62, 6.9], HD(YB[0], YB[1]), { sx: 0.42, sy: 0.48, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, k = clamp01((t - CT.end2) / (CT.end3 - CT.end2)); bonesSky(t, 0.4 + 0.4 * k);
        guy(you, t, 'bones', YB[0], YB[1], { yaw: 0.45, expr: [[0, 'neutral'], [T.problema - 0.2, 'angry']], at: [[0, 'cam'], [T.problema + 0.2, W3('bones', -6, 1.4, 9)], [T.problema + 0.65, 'cam']], pose: [[0, 'idle'], [T.problema - 0.1, 'think', { dur: 0.3 }]] });
        if (t > T.problema) spr('sweat', headW(you).add(V(0.38, 0.32, 0.25)), 0.16 * sstep(T.problema, T.problema + 0.2, t), { rot: 0.4 });
        c.focus = headW(you); } },
    // «...está ahí arriba»: low angle, you shade your eyes and look up
    end3: { set: 'bones2',
      cam: S.cams('bones2', [S.move(AF([-8.7, 0.7, 5.9], HD(YB[0], YB[1]), { sx: 0.42, sy: 0.52, fov: 44 }), AF([-8.9, 0.6, 5.5], HD(YB[0], YB[1]), { sx: 0.42, sy: 0.52, fov: 44 }), { ease: 'io' })]),
      act(c) { const t = c.t; bonesSky(t, 0.85);
        guy(you, t, 'bones', YB[0], YB[1], { yaw: 0.55, expr: [[0, 'angry'], [T.arriba - 0.1, 'tired']], at: SUNB.getWorldPosition(V()), headPitch: [[0, 0], [CT.end3 + 0.2, -0.35, { dur: 0.4 }]], pose: [[0, 'idle'], [CT.end3 + 0.15, 'salute', { dur: 0.3 }]] });
        c.focus = headW(you); } },
    // «el Sol»: tilt from you up to the Sun, huge and threatening
    end4: { set: 'bones2',
      cam: S.cams('bones2', [{ t1: T.sol + 0.35, ...S.move(AF([-8.6, 0.55, 6.6], HD(YB[0], YB[1]), { sx: 0.3, sy: 0.55, fov: 44 }), AF([-8.6, 0.55, 6.6], SUNP.toArray(), { sx: 0.5, sy: 0.45, fov: 38 }), { ease: 'io' }) },
        S.move(AF([-8.6, 0.55, 6.6], SUNP.toArray(), { sx: 0.5, sy: 0.45, fov: 38 }), AF([-8.6, 0.55, 6.6], SUNP.toArray(), { sx: 0.5, sy: 0.47, fov: 31 }), { ease: 'out' })]),
      act(c) { const t = c.t; bonesSky(t, 1);
        guy(you, t, 'bones', YB[0], YB[1], { yaw: 0.55, expr: 'tired', at: SUNB.getWorldPosition(V()), headPitch: -0.35, pose: 'salute' });
        motes(W3('bones', -8, 3, 0), t, 20, 12, 5, 6, '#fff0c0', 0.25, 0.3, 'glow', 0.25);
        c.focus = SUNB.getWorldPosition(V()); } },
  };

  // ---------------------------------------------------------------- animation helpers used by the shots
  const WALK3 = [[CT.last3, -24.6, 1.4], [CT.last4, -21.4, 1.4]];
  const WALKE = [[CT.end, -14.6, 3.0], [CT.end2 + 0.05, YB[0], YB[1]]];
  // the lanes: 'walk' (c5b) / 'end' (c5c: grey and crumble) / 'gone' (c5d: dust piles)
  function laneAnim(t, mode) {
    for (const [k, a] of Object.entries(tlAnim)) { const ln = LANE[k], ad = a.userData;
      if (mode === 'walk') { const x0 = { mam: 1.0, deerG: 3.0, saber: 0.5, rhino: 2.5 }[k], v = { mam: 1.25, deerG: 1.6, saber: 1.8, rhino: 1.15 }[k], x = x0 + v * (t - CT.c5b);
        a.position.set(x, 0, ln.z); a.rotation.y = PI / 2; tint(a, ad.M, 0, 1); ad.at(t, { walk: (x - x0) / (k === 'mam' ? 3.2 : 2.2) * PI * 2, trunkUp: k === 'mam' ? 0.3 * Math.max(0, Math.sin(t * 2)) : 0 }); ash[k].visible = false; }
      else if (mode === 'end') { const tg = GREYT[k], st = Math.min(t, tg), x = ln.L - 2.6 + 0.9 * (st - CT.c5c); a.position.set(x, 0, ln.z); a.rotation.y = PI / 2;
        const g = sstep(tg, tg + 0.3, t), d = sstep(tg + 0.3, tg + 0.75, t); tint(a, ad.M, g, 1 - d); ad.at(t, { walk: (x - ln.L) / 2.2 * PI * 2, moving: 1 - g, nod: 0.35 * g });
        if (d > 0 && d < 1) { const b = new THREE.Box3().setFromObject(a), cc = b.getCenter(V()), sz = b.getSize(V()); for (let i = 0; i < 16; i++) { const u = (d + hash(i, 3) * 0.4) % 1; spr('dust', cc.clone().add(V((hash(i, 1) - 0.5) * sz.x, (hash(i, 2) - 0.5) * sz.y * (1 - u), (hash(i, 4) - 0.5) * sz.z)), 0.7 * (1 - u) + 0.2, { op: 0.8 * (1 - u), col: '#9a9080', rot: i + t }); } }
        ash[k].visible = d > 0.5; ash[k].position.set(ln.L - 2.6 + 0.9 * (tg - CT.c5c), 0, ln.z); }
      else { a.visible = false; ash[k].visible = true; ash[k].position.set(ln.L - 2.6 + 0.9 * (GREYT[k] - CT.c5c), 0, ln.z); } }
  }
  function wildAnimals(t, mode) {
    herd.forEach((d, i) => { const h = HERD(i, t); d.visible = mode === 'new'; d.position.set(h.x, 0, h.z); d.rotation.y = PI / 2 + 0.05 * Math.sin(t + i); d.userData.at(t, { walk: h.walk, look: 0.2 * Math.sin(t * 0.7 + i) }); });
    birds.forEach((b, i) => { const x = -38 + 2.0 * (t - CT.new) + i * 7, z = -27 - i * 6; b.visible = true; b.position.set(mode === 'new' ? x : x + 14, 0, z); b.rotation.y = PI / 2; b.userData.at(t, { walk: (t - CT.new) * 4.2 + i * 1.3, look: 0.3 * Math.sin(t * 0.8 + i) }); });
    fishes.forEach((f, i) => { f.visible = true; if (mode === 'new') { const z = -3.5 - i * 1.7, x = riverX(z) + 3.0 + 0.55 * (t - CT.new) + i * 0.5; f.position.set(x, 0, z); f.rotation.y = PI / 2 + 0.3 * Math.sin(t * 2 + i); f.userData.at(t, { walk: t * 9 + i }); }
      else { const x = -12.2 + 0.5 * (t - CT.new2) - i * 1.4; f.position.set(x, 0, 4.5 + i * 0.6); f.rotation.y = PI / 2; f.userData.at(t, { walk: t * 9 + i }); f.visible = i === 0; } });
    fawn.visible = mode === 'new2'; if (mode === 'new2') { const x = Math.min(-11.5 + 0.5 * (t - CT.new2), -10.95); fawn.position.set(x - 1.2, 0, 3.7); fawn.rotation.y = PI / 2; fawn.userData.at(t, { walk: x * 3, moving: x < -10.96 ? 1 : 0, nod: 0.25 + 0.12 * Math.sin(t * 6), look: 0.1 * Math.sin(t * 3) }); }
    const w = G.wild.userData.wtex; if (w) w.offset.y = -t * 0.3;
  }
  function phobosAt(t) {
    if (t < MARS_CUT) { const u = clamp01((t - CT.mars) / (MARS_CUT - CT.mars)); return { p: orbitP(0.9 - 1.25 * u, lerp(30, 21, u)), stretch: 0 }; }
    const u = clamp01((t - MARS_CUT) / (TBR - MARS_CUT)); return { p: orbitP(-0.55 + 0.5 * u + 0.08 * Math.max(0, t - TBR), 14.2), stretch: sstep(0.35, 1, u) };
  }
  function marsScene(t) {
    mars.visible = true; moon.visible = false; earthG.visible = false; orbitLine.visible = false;
    const ph = phobosAt(t), broken = t > TBR;
    phobos.visible = !broken && t < CT.mars2; phobos.position.copy(ph.p); phobos.rotation.set(t * 0.4, t * 0.3, 0);
    const radial = V(ph.p.x, ph.p.y, ph.p.z).normalize(); phobos.quaternion.setFromUnitVectors(V(1, 0, 0), radial); phobos.scale.set(1.35 * (1 + 0.55 * ph.stretch), 1 / (1 + 0.2 * ph.stretch), 1.05 / (1 + 0.2 * ph.stretch));
    phobos.material.emissiveIntensity = 0.9 * ph.stretch * (0.7 + 0.3 * Math.sin(t * 30));
    lbMars.visible = t > T.marte - 0.05 && t < MARS_CUT; lbPhob.visible = t > T.fobos - 0.05 && t < MARS_CUT;
    if (lbMars.visible) { const k = sstep(T.marte - 0.05, T.marte + 0.15, t); lbMars.position.set(-15.5, 9.5, 3); lbMars.scale.set(14 * k, 4.4 * k, 1); }
    if (lbPhob.visible) { const k = sstep(T.fobos - 0.05, T.fobos + 0.15, t); lbPhob.position.copy(ph.p).add(V(0, 4.2, 0)); lbPhob.scale.set(11 * k, 3.4 * k, 1); }
    const a0 = Math.atan2(ph.p.x, Math.hypot(ph.p.z, ph.p.y) * Math.sign(ph.p.z + 1e-6)), aP = -0.55 + 0.5 + 0.08 * Math.max(0, t - TBR);
    const sp = broken ? Math.min(PI * 2, 0.15 + 2.6 * Math.pow(t - TBR, 1.6)) : 0; void a0;
    chunks.forEach((c, i) => { c.visible = broken && t < CT.mars2 + 0.6; if (!c.visible) return; const da = (hash(i, 1) - 0.5) * sp * 0.5, dr = (hash(i, 2) - 0.5) * 1.6 * Math.min(1, (t - TBR) * 1.5); c.position.copy(orbitP(aP + da, 14.2 + dr, (hash(i, 3) - 0.5) * 0.8 * Math.min(1, t - TBR))); c.rotation.set(t * (1 + hash(i, 4)), t * hash(i, 5) * 2, 0); });
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = V();
    let n = 0; if (broken) for (let j = 0; j < NDEB; j++) { const a = aP + (hash(j, 11) - 0.5) * sp, rr = 14.2 + (hash(j, 12) - 0.5) * (1.0 + 3.6 * Math.min(1, (t - TBR) / 1.6)), y = (hash(j, 13) - 0.5) * 0.6;
      const p = orbitP(a, rr, y); q4.setFromEuler(new THREE.Euler(hash(j, 14) * 6 + t, hash(j, 15) * 6, 0)); const s = 0.4 + 1.6 * Math.pow(hash(j, 16), 3); s4.set(s, s, s); m4.compose(p, q4, s4); deb.setMatrixAt(n++, m4); }
    deb.count = n; debO.count = n; deb.instanceMatrix.needsUpdate = true; deb.visible = n > 0; debO.visible = n > 0;
    ring.material.opacity = 0.85 * sstep(CT.mars2, T.anillo + 0.1, t) * (1 + 0.25 * pulse(t, T.anillo, T.anillo + 0.6, 0.15));
    if (broken && t < TBR + 0.9) { const a = t - TBR; for (let i = 0; i < 14; i++) spr('dust', ph.p.clone().add(O.space).add(V((hash(i, 1) - 0.5) * 3 * (0.3 + a), (hash(i, 2) - 0.5) * 2 * (0.3 + a), (hash(i, 3) - 0.5) * 3 * (0.3 + a))), 1.2 + a * 2, { op: 0.7 * (1 - a / 0.9), col: '#c8a888', rot: i + a });
      spr('glow', ph.p.clone().add(O.space), 6 * (1 - a / 0.9), { add: true, col: '#ff9a5a', op: 0.8 * (1 - a / 0.9) }); }
    if (t > T.anillo && t < T.anillo + 0.7) sparkles(W3('space', 0, 0, 0), t, 10, 16, '#fff0d8', 0.8);
  }
  function earthScene(t, mode) {
    mars.visible = false; phobos.visible = false; chunks.forEach((c) => { c.visible = false; }); deb.visible = false; debO.visible = false; ring.material.opacity = 0; lbMars.visible = false; lbPhob.visible = false;
    earthG.visible = true; kitEarth.userData.body.rotation.y = ROT0; if (kitEarth.userData.clouds) kitEarth.userData.clouds.rotation.y = ROT0 + t * 0.02;
    earthG.rotation.y = 0.04 * (t - CT.plates2);
    let k = 0, fadeK = 1;
    if (mode === 'plates2') k = 0.1 * sstep(CT.plates2 + 0.3, CT.plates3, t);
    else if (mode === 'pangea2') k = lerp(0.1, 0.55, sstep(CT.pangea2, CT.pangea3, t));
    else if (mode === 'pangea3') { k = lerp(0.55, 1, sstep(CT.pangea3, T.sup, t)); fadeK = 1 - sstep(T.sup - 0.05, T.sup + 0.45, t); }
    else fadeK = 0;
    drift(k);
    ocean.visible = fadeK > 0.01; plates.forEach((p) => { p.sh.visible = fadeK > 0.01; p.arrow.visible = mode === 'plates2'; if (p.arrow.visible) p.arrow.scale.setScalar(1 + 0.12 * Math.sin(t * 6)); });
    for (const m of plateMats) { m.opacity = fadeK; m.alphaTest = fadeK < 0.999 ? 0.02 : (m === oceanM ? 0 : 0.4); m.depthWrite = fadeK > 0.99; }
    if (mode === 'pangea3' && t > T.sup - 0.15 && t < T.sup + 0.9) { const a = t - T.sup + 0.15; for (let i = 0; i < 26; i++) { const n0 = LL(-60 + 130 * hash(i, 5), -50 + 110 * hash(i, 6)).applyAxisAngle(V(0, 1, 0), ROT0 + earthG.rotation.y); spr('gold', EP.clone().add(O.space).addScaledVector(n0, ER * 1.05), 1.4 * Math.sin(PI * clamp01(a / 1.05)), { add: true, rot: t * 3 + i }); } }
    moon.visible = mode === 'moon'; orbitLine.visible = mode === 'moon';
    if (mode === 'moon') { const u = clamp01((t - CT.moon) / (CT.moon2 - CT.moon)), d = lerp(30, 40, sstep(0.05, 1, u)), a = -0.05 + 0.12 * u; moon.position.copy(EP).add(V(d * Math.cos(a), 0, -d * Math.sin(a)));
      orbitLine.scale.setScalar(d); orbitLine.material.opacity = 0.7;
      if (t > T.n4 - 0.2) for (let i = 0; i < 6; i++) { const b = moon.position.clone().add(O.space).add(V(-1.0 - 0.9 * i, 0, 0)); spr('glow', b, 0.6, { add: true, col: '#9ac8ff', op: 0.5 * sstep(T.n4 - 0.2, T.n4 + 0.2, t) * (1 - i / 6) }); } }
  }
  function clockAt(t) {
    const t25 = T.n25, n = t < t25 + 0.05 ? 24 : 25; drawDial(n, n === 25);
    const spin = t < CT.moon4 ? (t - CT.moon3) * 9 : (CT.moon4 - CT.moon3) * 9 + (t - CT.moon4) * 9 * (1 - sstep(t25 - 0.6, t25, t)) + 0;
    clock.userData.mh.rotation.z = -spin * 2; clock.userData.hh.rotation.z = -spin * 2 / n;
    const pop = pulse(t, t25, t25 + 0.35, 0.08); clock.userData.face.scale.setScalar(1 + 0.06 * pop);
    if (t > t25 && t < t25 + 0.9) sparkles(W3('wild', CL[0], MT + 3.5, CL[1] + 0.3), t, 9, 0.35, '#ffd43b', 0.16);
  }
  function fireTrail(P0, t, s = 1, dir = null) {
    const d = dir ? dir.clone().normalize() : V(-0.18, 0.47, -0.86).normalize().multiplyScalar(-1);
    const back = d.clone().multiplyScalar(-1);
    spr('glow', P0, 16 * s, { add: true, col: '#ff8a3a', op: 0.9, fog: false }); spr('glow', P0, 9 * s, { add: true, col: '#fff0a0', op: 0.9, fog: false });
    for (let i = 0; i < 18; i++) { const u = i / 18, j = (t * 2 + hash(i, 3)) % 1; spr(i % 3 ? 'glow' : 'smoke', P0.clone().addScaledVector(back, (4 + 40 * u) * s).add(V((hash(i, 1) - 0.5) * 3 * s * u, (hash(i, 2) - 0.5) * 3 * s * u, 0)), (7 - 4 * u) * s * (0.8 + 0.4 * j), { add: i % 3 !== 0, col: i % 3 ? (u < 0.4 ? '#ffb040' : '#ff5a1a') : '#5a4a44', op: (1 - u) * 0.85, rot: t * 2 + i, fog: false }); }
  }
  function boom(t, a) {
    const C0 = W3('impact', 0, 0, 0), u = clamp01(a / 0.8);
    fireball.visible = a < 0.95; const fr = 3 + 15 * sstep(0, 0.4, a); fireball.scale.set(fr, fr * 1.15, fr); fireball.material.color.copy(_fc0).lerp(_fc1, sstep(0.05, 0.6, a)); fireball.material.opacity = 1 - sstep(0.45, 0.95, a);
    shockR.visible = a < 0.85; shockR.scale.setScalar(4 + 95 * Math.pow(a / 0.85, 0.7)); shockR.material.opacity = 0.9 * (1 - a / 0.85);
    spr('glow', C0.clone().add(V(0, 6, 0)), 70 * (0.4 + u) * (1 - 0.4 * u), { add: true, col: '#fff0c0', op: 1 - u * 0.6, fog: false });
    for (let i = 0; i < 30; i++) { const ang = i / 30 * PI * 2, r = 4 + 34 * u * (0.7 + 0.5 * hash(i, 1)), h = 2 + 22 * u * hash(i, 2); spr('smoke', C0.clone().add(V(Math.cos(ang) * r * 0.7, h * (1 - 0.3 * hash(i, 3)), Math.sin(ang) * r * 0.7)), 8 + 14 * u, { op: 0.85 * (1 - 0.4 * u), col: i % 2 ? '#8a5a3a' : '#c8804a', rot: i + a }); }
    for (let i = 0; i < 16; i++) { const ang = i / 16 * PI * 2; spr('dust', C0.clone().add(V(Math.cos(ang) * (6 + 60 * u), 0.8, Math.sin(ang) * (6 + 60 * u))), 6 + 6 * u, { op: 0.9 * (1 - u), col: '#e0a070', rot: i }); }
    fling.forEach((r, i) => { r.visible = true; const ang = i / 12 * PI * 2 + hash(i, 4), v = 18 + 14 * hash(i, 5), vy = 14 + 10 * hash(i, 6); r.position.copy(V(Math.cos(ang) * v * a, Math.max(0.3, vy * a - 9.8 * a * a), Math.sin(ang) * v * a)); r.rotation.set(a * 6 + i, a * 4, 0); });
    spr(fx.word('¡BUM!', { bg: '#ffe08a', fg: '#e8322a' }), C0.clone().add(V(-12, 20, 8)), 13 * sstep(0, 0.1, a) * (1 - sstep(0.7, 0.84, a)), { rot: -0.12, fog: false, depthTest: false, order: 30 });
    light(C0.clone().add(V(0, 6, 8)), '#ffb060', 8 * (1 - u), 120);
  }
  function bonesSky(t, harsh) { const c0 = new THREE.Color('#3a7ad8'), c1 = new THREE.Color('#f8e0b0'); sky.setColors('#' + c0.clone().lerp(new THREE.Color('#e8a860'), harsh * 0.7).getHexString(), '#' + new THREE.Color('#a8ccec').lerp(c1, harsh).getHexString(), '#' + new THREE.Color('#f4ecd8').lerp(new THREE.Color('#fff4e0'), harsh).getHexString());
    SUNB.scale.setScalar(1 + 0.08 * harsh + 0.02 * Math.sin(t * 3)); }

  // ================================================================ sets
  const noSky = (e) => { const { sky: _s, ...r } = e; return r; };
  const WTL = noSky(RIG.golden({ az: 250, el: 24, fog: ['#e8d8c0', 70, 460], exposure: 1.06 }));
  const WDAY = noSky(RIG.day({ az: 25, el: 48, fog: ['#d0e4f0', 70, 460] }));
  const WSET = noSky(RIG.golden({ az: 268, el: 6, fog: ['#f0a878', 60, 460], exposure: 1.1 }));
  const TLE = noSky(RIG.day({ az: 35, el: 38, fog: ['#dfe8ee', 60, 420], warm: 0.9 }));
  const RUI = noSky(RIG.overcast({ fog: ['#9ab09a', 14, 150], exposure: 1.12, sat: 1.05, grade: { contrast: 1.05, split: { shadow: '#2a4a3a', high: '#e8f0c8', amt: 0.16 } } }));
  const HWE = noSky(RIG.golden({ az: 195, el: 7, fog: ['#c88a8a', 50, 460], exposure: 1.12 }));
  const RIF = noSky(RIG.day({ az: 70, el: 45, fog: ['#e8dcc8', 60, 420], warm: 0.8 }));
  const MARS = IK.spaceEnv({ sunDir: SUND.toArray(), bloom: 0.55 });
  const EARTH = IK.spaceEnv({ sunDir: SUND.toArray(), bloom: 0.5 });
  const IMP = noSky(RIG.golden({ az: 120, el: 9, fog: ['#d8906a', 60, 480], exposure: 1.08 }));
  const DIN = noSky(RIG.golden({ az: 30, el: 18, fog: ['#c8904a', 40, 400], exposure: 1.05, grade: { contrast: 1.08, split: { shadow: '#4a3a1a', high: '#ffd890', amt: 0.3 } } }));
  const BON = noSky(RIG.day({ az: 153, el: 40, fog: ['#f4e4c0', 60, 460], exposure: 1.12, warm: 1.2 }));
  const sets = {
    wildTL: { group: G.wild, env: WTL, apply: skyOf('#3a6ac8', '#a8c8e8', '#f0e8d0') },
    wildDay: { group: G.wild, env: WDAY, apply: skyOf('#2f6fc8', '#9cc6ec', '#eaf2f4') },
    wildSet: { group: G.wild, env: WSET, apply: skyOf('#3a3a7a', '#e87a5a', '#ffc070') },
    tl: { group: G.tl, env: TLE, apply: skyOf('#3a78d0', '#a8d0f0', '#f0f0e4') },
    ruins: { group: G.ruins, env: RUI, apply: skyOf('#7a9a8a', '#b8c8b0', '#d8e0c8') },
    hwy: { group: G.hwy, env: HWE, apply: skyOf('#2a2a5a', '#c85a7a', '#ffa070') },
    rift: { group: G.rift, env: RIF, apply: skyOf('#3a7ad8', '#a8cce8', '#f4e8d4') },
    mars: { group: G.space, env: MARS, apply: spaceOn },
    earth: { group: G.space, env: EARTH, apply: spaceOn },
    impact: { group: G.impact, env: IMP, apply: skyOf('#2a1a4a', '#c84a5a', '#ffa060') },
    impact2: { group: G.impact, env: { ...IMP, fog: ['#a87a5a', 30, 300] }, apply: skyOf('#3a2a3a', '#a85a4a', '#d89a6a') },
    dino: { group: G.dino, env: DIN, apply: skyOf('#5a2a3a', '#e86a3a', '#ffb060') },
    bones: { group: G.bones, env: BON, apply: () => { sky.visible = true; space.visible = false; } },
    bones2: { group: G.bones, env: { ...BON, exposure: 1.18, warm: 1.5 }, apply: () => { sky.visible = true; space.visible = false; } },
  };

  // ================================================================ cards (the chapter card in the script plus the facts, cued on their words)
  const CARDS = {
    c5: IK.card.chapter('1.000.000 DE AÑOS', 'CAPÍTULO 5', { size: 'm', hold: true, dur: 2.9 }),
    m12: IK.card.fact('1-2', 'MILLONES DE AÑOS', { size: 'm' }),
    h300: IK.card.count(300000, 'AÑOS', { pill: 'HUMANOS', pillCls: 'red', cdelay: 0.25, cdur: 1.15, x: 0.66 }),
    m23: IK.card.fact('200-300', 'MILLONES DE AÑOS', { size: 'm', x: 0.28 }),
    sup: IK.card.tag('SUPERCONTINENTE', { x: 0.24, top: 150 }),
    cm4: IK.card.fact('3,8 cm', 'CADA AÑO', { size: 'm', pill: 'LA LUNA SE ALEJA', pillCls: 'blue' }),
    d200: IK.card.count(200, 'MILLONES DE AÑOS', { prefix: '+', cdelay: 0.05, cdur: 0.5, size: 'm', x: 0.26 }),
    h25: IK.card.count(25, 'HORAS', { from: 24, cdelay: 0.1, cdur: 0.3, gold: true, x: 0.24 }),
  };
  IK.cue(tl, 'm12', T.uno); IK.cue(tl, 'h300', T.hum); IK.cue(tl, 'm23', T.m200); IK.cue(tl, 'sup', T.sup); IK.cue(tl, 'cm4', T.n4 - 0.1); IK.cue(tl, 'd200', T.d200); IK.cue(tl, 'h25', T.n25);
  tl.cues.sort((a, b) => a.t - b.t);

  return {
    sets, shots, cards: CARDS, css: IK.CSS, dbg: { O, you, T, CT, plates, clock },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      fx.reset();
      you.root.rotation.order = 'XYZ'; you.root.rotation.x = 0; you.root.rotation.z = 0; IK.resetLook(you);
      sunGlow.visible = false; sunCore.visible = false;
      for (const a of Object.values(tlAnim)) a.visible = true;
      herd.forEach((d) => { d.visible = false; }); fawn.visible = false; birds.forEach((b) => { b.visible = false; }); fishes.forEach((f) => { f.visible = false; });
      crows.forEach((b) => { b.visible = false; }); beings.forEach((b) => { b.visible = false; });
      slabs[0].position.z = 0; slabs[1].position.z = 0; hand.visible = false; ruler.visible = false;
      astr.visible = false; astr.scale.setScalar(1); crater.visible = false; fling.forEach((r) => { r.visible = false; }); fireball.visible = false; shockR.visible = false;
      wildClouds.at(t, 0.004); clock.visible = true; drawDial(24, false); clock.userData.mh.rotation.z = -t * 0.3; clock.userData.hh.rotation.z = -t * 0.3 / 24; clock.userData.face.scale.setScalar(1);
      rex.userData.at(t, {});
    },
  };
}
