// ANIMALS — Biscuit the dog, Duchess the cat, an antelope, a pigeon and a germ. Original designs.
// Same eye language as Mango (hero.js): white eyeballs, glossy black pupils with two highlights, lids that close, thick brows.
// Every animal is a rig:  const d = new Dog({ parent: S.scene });  each frame:  d.reset(t).idle(t) → set d.p.* → d.apply()
import { THREE, toon, mesh, group, geo, Hose, canvasTex, clamp, lerp, ease, noise1, hash, V3, DEG, bump, track } from './core.js';
import { FONT } from './overlay.js';
import { C } from './palette.js';

const PI = Math.PI, TAU = PI * 2;
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _h = V3(), _f = V3(), _g = V3(), _hip = V3(), _ank = V3(), _x = V3(), _y = V3(), _z = V3();
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4();
const UP = V3(0, 1, 0), FWD = V3(0, 0, 1);

// ───────────────────────── shared building blocks ─────────────────────────
/** spherical cap around +Z whose half-angles (x / y) can be changed cheaply: pupils, highlights, fur patches */
function makeCap(R, rings = 6, segs = 22) {
  const nv = 1 + rings * segs, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = [];
  for (let j = 0; j < segs; j++) idx.push(0, 1 + j, 1 + ((j + 1) % segs));
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < segs; j++) {
    const a = 1 + i * segs + j, b = 1 + i * segs + ((j + 1) % segs), c = a + segs, d = b + segs;
    idx.push(a, c, b, b, c, d);
  }
  const g = track(new THREE.BufferGeometry());
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2)); g.setIndex(idx);
  let cx = -1, cy = -1;
  const set = (ax, ay = ax) => {
    if (Math.abs(ax - cx) < 1e-4 && Math.abs(ay - cy) < 1e-4) return; cx = ax; cy = ay;
    pos[0] = 0; pos[1] = 0; pos[2] = R; nor[0] = 0; nor[1] = 0; nor[2] = 1;
    for (let j = 0; j < segs; j++) { const ph = j / segs * TAU, cp = Math.cos(ph), sp = Math.sin(ph), ang = ax * ay / Math.hypot(ay * cp, ax * sp);
      for (let i = 1; i <= rings; i++) { const th = ang * i / rings, st = Math.sin(th), ct = Math.cos(th), k = (1 + (i - 1) * segs + j) * 3;
        const x = st * cp, y = st * sp; pos[k] = x * R; pos[k + 1] = y * R; pos[k + 2] = ct * R; nor[k] = x; nor[k + 1] = y; nor[k + 2] = ct; } }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  };
  return { geometry: g, set };
}
/** oval fur patch hugging an ellipsoid of radii `rad` (centred on the parent's origin), around the surface point nearest `at` */
function patch(parent, rad, at, ax, ay, mat, o = {}) {
  const k = o.lift ?? 1.012, g = group({ parent, scale: [rad[0] * k, rad[1] * k, rad[2] * k] });
  const cap = makeCap(1, o.rings ?? 8, o.segs ?? 30); cap.set(ax, ay);
  const d = _a.set(at[0] / rad[0], at[1] / rad[1], at[2] / rad[2]).normalize();
  const m = mesh(cap.geometry, mat, { parent: g, cast: false });
  m.rotation.set(-Math.asin(clamp(d.y, -1, 1)), Math.atan2(d.x, d.z), o.roll ?? 0, 'YXZ');
  return m;
}
/** z of the surface of an ellipsoid (radii r) at local x,y */
const surfZ = (r, x, y) => r[2] * Math.sqrt(Math.max(1e-4, 1 - (x / r[0]) ** 2 - (y / r[1]) ** 2));
/** lathe profile (around Y) of a rounded bean: half-length L, radius R, n = squareness, fat front (+Y) / rear (−Y) */
function beanPts(L, R, n = 2.4, front = 1, rear = 1, k = 20) {
  const pts = [];
  for (let i = 0; i <= k; i++) { const v = -Math.cos(PI * i / k), a = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), n)), 1 / n);
    pts.push([i === 0 || i === k ? 0 : R * a * lerp(rear, front, (v + 1) / 2), v * L]); }
  return pts;
}
const eyeMats = () => ({ white: toon(0xffffff, { rim: 0.4, shade: 0.55 }), pupil: toon(0x1d1420, { flat: 1, rim: 0 }), hi: toon(0xffffff, { flat: 1, rim: 0 }) });
/**
 * One Mango-style eye. o: { r, pos, sc:[x,y,z], s (+1 left / −1 right), M: eyeMats(), lid: material, line: material }
 * set(lookX, lookY, lidU, lidD, tilt, pupil, blink, scale)
 */
function makeEye(parent, o) {
  const R = o.r, sc = o.sc || [1, 1.1, 0.92], s = o.s, eg = group({ parent, pos: o.pos, scale: sc, rot: o.rot });
  mesh(geo.sphere(R, 28, 20), o.M.white, { parent: eg });
  const pv = group({ parent: eg });
  const cap = makeCap(R * 1.012); mesh(cap.geometry, o.M.pupil, { parent: pv, cast: false });
  const h1 = makeCap(R * 1.03, 3, 14); h1.set(0.19); mesh(h1.geometry, o.M.hi, { parent: group({ parent: pv, rot: [-0.3, 0.27, 0] }), cast: false });
  const h2 = makeCap(R * 1.03, 2, 10); h2.set(0.085); mesh(h2.geometry, o.M.hi, { parent: group({ parent: pv, rot: [0.26, -0.24, 0] }), cast: false });
  const mkLid = (upper) => {
    const tg = group({ parent: eg });
    const lg = track(new THREE.SphereGeometry(R * 1.075, 26, 10, 0, TAU, upper ? 0 : PI / 2, PI / 2));
    const lid = mesh(lg, o.lid, { parent: tg, cast: false });
    if (upper) mesh(geo.torus(R * 1.078, R * 0.057, 6, 36, PI), o.line, { parent: lid, rot: [PI / 2, 0, 0], cast: false });
    return { tg, lid };
  };
  const up = mkLid(true), dn = mkLid(false);
  return { s, eg, pv, cap, up, dn,
    set(lookX, lookY, lidU, lidD, tilt = 0, pupil = 1, blink = 0, scale = 1, px = 1) {
      eg.scale.set(sc[0] * scale, sc[1] * scale, sc[2]);
      pv.rotation.set(-lookY * 0.5, lookX * 0.55 - s * 0.06, 0); pv.scale.set(px, 1, 1);
      cap.set(clamp(0.6 * pupil, 0.12, 1.0));
      const lu = clamp(lerp(clamp(lidU), 1, blink)), ld = clamp(lidD + blink * 0.1);
      up.lid.rotation.x = -lerp(82, -60, lu) * DEG; dn.lid.rotation.x = -lerp(-84, 60, ld) * DEG;
      up.tg.rotation.z = s * tilt * (1 - blink); dn.tg.rotation.z = -s * tilt * 0.3;
    } };
}
/** dynamic tapered tube with a rounded tip along n+1 points given in the parent's space (tails, tongues, necks, horns) */
class Tube {
  constructor(mat, o = {}) {
    const n = this.n = o.segs ?? 12, rad = this.rad = o.radial ?? 10, cr = this.cr = o.cap ?? 3, c0 = this.c0 = o.capStart ? cr : 0;
    const rings = this.rings = n + 1 + cr + c0, nv = rings * (rad + 1);
    this.pos = new Float32Array(nv * 3); this.nor = new Float32Array(nv * 3);
    const idx = [];
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = track(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; if (o.cast !== false) this.mesh.layers.enable(1);
    this.P = []; for (let i = 0; i <= n; i++) this.P.push(V3());
    this.tip = V3(); this.dir = V3(0, 1, 0); this.N = V3(); this.T = V3(); this.Bn = V3();
    if (o.parent) o.parent.add(this.mesh);
  }
  bez(p0, p1, p2) { for (let i = 0; i <= this.n; i++) { const t = i / this.n, u = 1 - t; this.P[i].set(u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y, u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z); } return this; }
  bez3(p0, p1, p2, p3) { for (let i = 0; i <= this.n; i++) { const t = i / this.n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    this.P[i].set(a * p0.x + b * p1.x + c * p2.x + d * p3.x, a * p0.y + b * p1.y + c * p2.y + d * p3.y, a * p0.z + b * p1.z + c * p2.z + d * p3.z); } return this; }
  _ring(ri, cx, cy, cz, r, tilt) {
    const { rad, pos, nor, N, Bn, T } = this, ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let j = 0; j <= rad; j++) { const a = (j / rad) * TAU, c = Math.cos(a), s = Math.sin(a), k = (ri * (rad + 1) + j) * 3;
      const nx = N.x * c + Bn.x * s, ny = N.y * c + Bn.y * s, nz = N.z * c + Bn.z * s;
      pos[k] = cx + nx * r; pos[k + 1] = cy + ny * r; pos[k + 2] = cz + nz * r;
      nor[k] = nx * ct + T.x * st; nor[k + 1] = ny * ct + T.y * st; nor[k + 2] = nz * ct + T.z * st; }
  }
  /** rebuild the mesh from this.P: radius r0 → r1 (or a function of u 0..1) */
  build(r0, r1 = r0) {
    const { n, P, cr, c0, N, T, Bn } = this, rf = typeof r0 === 'function' ? r0 : (u) => lerp(r0, r1, u);
    let ri = 0, first = true;
    for (let i = 0; i <= n; i++) {
      const A = P[Math.max(0, i - 1)], Bp = P[Math.min(n, i + 1)];
      T.subVectors(Bp, A); if (T.lengthSq() < 1e-12) T.set(0, 1, 0); T.normalize();
      if (first) { N.set(1, 0, 0); if (Math.abs(T.x) > 0.9) N.set(0, 0, 1); first = false; }
      N.addScaledVector(T, -N.dot(T)).normalize(); Bn.crossVectors(T, N);
      const r = rf(i / n), p = P[i];
      if (i === 0 && c0) for (let k = 0; k < c0; k++) { const ph = (1 - k / c0) * PI / 2; this._ring(ri++, p.x - T.x * r * Math.sin(ph), p.y - T.y * r * Math.sin(ph), p.z - T.z * r * Math.sin(ph), Math.max(1e-5, r * Math.cos(ph)), -ph); }
      this._ring(ri++, p.x, p.y, p.z, r, 0);
      if (i === n) { for (let k = 1; k <= cr; k++) { const ph = (k / cr) * PI / 2; this._ring(ri++, p.x + T.x * r * Math.sin(ph), p.y + T.y * r * Math.sin(ph), p.z + T.z * r * Math.sin(ph), Math.max(1e-5, r * Math.cos(ph)), ph); }
        this.tip.copy(p); this.dir.copy(T); }
    }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.geometry.attributes.normal.needsUpdate = true;
    return this;
  }
}
/** rubber-hose limb from S to T (parent space) that bends toward `hint` when shorter than its length L */
function limb(hose, S, T, hint, L) {
  const d = _d.subVectors(T, S), len = d.length();
  const h = _h.copy(hint); h.addScaledVector(d, -h.dot(d) / Math.max(1e-6, len * len)); if (h.lengthSq() < 1e-6) h.set(0, 0, -1); h.normalize();
  const sag = 0.433 * Math.sqrt(Math.max(0, L * L - len * len)) + 0.006;
  _c.addVectors(S, T).multiplyScalar(0.5).addScaledVector(h, sag * 2);
  hose.set(S, _c, T);
}

/** common rig plumbing: placement, expressions, slots, blinking */
class Rig {
  constructor(o, X0, XT) {
    this.seed = o.seed ?? 1; this.t = 0; this.X0 = X0; this.XT = XT;
    this.root = group({ parent: o.parent }); this.rig = group({ parent: this.root });
    const q = o.pos || [0, 0, 0], r = o.rot || [0, 0, 0];
    this.base = { x: q[0], y: q[1], z: q[2], pitch: r[0], yaw: r[1], roll: r[2], scale: Array.isArray(o.scale) ? o.scale[0] : (o.scale ?? 1) };
    this.slots = {}; this.p = {};
  }
  _reset(t, extra) {
    this.t = t; const p = this.p;
    Object.assign(p, this.base, { squash: 1, lookX: 0, lookY: 0, blink: -1 });
    for (const k in extra) p[k] = Array.isArray(extra[k]) ? extra[k].slice() : extra[k];
    for (const k in this.X0) p[k] = this.X0[k];
    return this;
  }
  /** blend the current face / body language toward a named expression (w = 0..1) */
  express(name, w = 1) {
    const e = this.XT[name]; if (!e) throw new Error(`unknown expression "${name}" (have: ${Object.keys(this.XT).join(' ')})`);
    for (const k in this.X0) this.p[k] = lerp(this.p[k], k in e ? e[k] : this.X0[k], w);
    return this;
  }
  /** keys: [[time,'name'], ...] → cross-fades between expressions with a little squash pop on each change */
  mood(keys, t, fade = 0.18) {
    let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    this.express(keys[Math.max(0, i - 1)][1], 1);
    if (i > 0) { this.express(keys[i][1], ease.outCubic(clamp((t - keys[i][0]) / fade))); this.p.squash += 0.06 * bump(t, keys[i][0], 0.24); }
    return this;
  }
  _slot(name, parent, pos, rot) { return (this.slots[name] = group({ parent, pos, rot })); }
  /** parent a prop to a named slot; o: { pos, rot, scale } relative to the slot */
  attach(obj, slot, o = {}) {
    const g = this.slots[slot]; if (!g) throw new Error(`unknown slot "${slot}" (have: ${Object.keys(this.slots).join(' ')})`);
    const ob = obj.root || obj;
    if (o.pos) ob.position.set(...o.pos); if (o.rot) ob.rotation.set(...o.rot);
    if (o.scale !== undefined) { if (Array.isArray(o.scale)) ob.scale.set(...o.scale); else ob.scale.setScalar(o.scale); }
    g.add(ob); return obj;
  }
  _place() {
    const p = this.p; this.root.position.set(p.x, p.y, p.z); this.root.rotation.set(p.pitch, p.yaw, p.roll, 'YXZ'); this.root.scale.setScalar(p.scale);
    const sq = Math.max(0.05, p.squash), inv = 1 / Math.sqrt(sq); this.rig.scale.set(inv, sq, inv);
  }
  _blink(period = 3.1, len = 0.17) {
    const p = this.p; if (p.blink >= 0) return clamp(p.blink);
    const k = Math.floor(this.t / period), tb = k * period + 0.5 + hash(k + this.seed * 9.1) * (period - 1.1);
    return bump(this.t, tb, len);
  }
  /** world position of a point given in the head's local space (aim labels, place props) */
  headWorld(dx = 0, dy = 0, dz = 0) { this.root.updateWorldMatrix(true, true); return this.headC.localToWorld(V3(dx, dy, dz)); }
}

// ═════════════════════════ DOG — "Biscuit" ═════════════════════════
const DOGC = { cream: 0xfbe6c0, white: 0xfffaf0, caramel: 0xc9843e, line: 0xb98a55, lineC: 0x8a5220, brow: 0x5b3416, nose: 0x35262a, tongue: 0xff7f8e, mouth: 0x5a1020, pad: 0xf5a09a,
  collar: C.red, tag: C.gold, leather: 0x7a4a2a, brass: 0xe0a93a };
const DH = [0.225, 0.2, 0.2];                       // head radii
const DEYE = { r: 0.084, x: 0.098, y: 0.04, z: 0.132, sc: [1, 1.08, 0.92] };
const DOG_X = { lidU: 0.12, lidD: 0.04, lidU_L: 0, lidU_R: 0, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, browY_R: 0, pupil: 1, eyeScale: 1,
  mouth: 0, tongue: 0, ears: 0, earL: 0, earR: 0, tail: 0.3, tailLift: 0, xTilt: 0, xPitch: 0, xLookX: 0, xLookY: 0 };
export const DOG_EXPR = {
  neutral: {},
  happy: { mouth: 0.5, tongue: 0.3, lidD: 0.3, browY: 0.012, ears: 0.1, tail: 1, tailLift: 0.25 },
  confused: { xTilt: 0.42, earL: 0.8, browY_L: 0.03, browY_R: -0.012, lidU: 0.04, tail: 0.05, pupil: 1.05 },
  sad: { browRot: -0.5, browY: 0.01, lidU: 0.3, pupil: 1.18, ears: -0.5, tail: 0, tailLift: -1, xPitch: 0.2, xLookY: 0.4 },
  excited: { mouth: 0.85, tongue: 0.75, lidU: 0, browY: 0.03, ears: 0.5, tail: 1.7, tailLift: 0.45, pupil: 1.12, eyeScale: 1.06 },
  sleepy: { lidU: 0.7, lidD: 0.1, browRot: -0.18, ears: -0.15, tail: 0, tailLift: -0.5, xPitch: 0.12, pupil: 0.95 },
  proud: { lidU: 0.44, lidD: 0.22, browY: 0.028, xPitch: -0.26, ears: 0.18, tail: 0.6, tailLift: 0.8 },
  guilty: { browRot: -0.55, browY: 0.02, lidU: 0.2, xPitch: 0.3, xLookX: 0.8, xLookY: 0.3, ears: -0.7, tail: 0, tailLift: -1, pupil: 0.9 },
};
const DLEG = {
  F: { hip: [0.105, -0.085, 0.165], st: [0.112, 0.19], si: [0.088, 0.215], li: [0.105, 0.42], be: [0.118, -0.3, 0.2], ai: [0.11, -0.31, 0.31], yaw: [0.06, 0.1, 0.05] },
  H: { hip: [0.11, -0.08, -0.185], st: [0.122, -0.195], si: [0.18, 0.1], li: [0.215, -0.07], be: [0.155, -0.28, -0.19], ai: [0.115, -0.3, -0.33], yaw: [0.1, 0.5, 0.6] },
};
const DOFF = V3(0, 0.16, 0.05), ANK = V3(0, 0.058, -0.018);

export class Dog extends Rig {
  /** o: { parent, pos, rot, scale, seed, goggles: false, labcoat: false, colors: {cream, caramel, collar, ...} } */
  constructor(o = {}) {
    super({ seed: 3, ...o }, DOG_X, DOG_EXPR);
    const col = { ...DOGC, ...(o.colors || {}) }, rig = this.rig;
    const M = this.mat = { cream: toon(col.cream, { rim: 1.0 }), white: toon(col.white, { rim: 0.8 }), car: toon(col.caramel, { rim: 0.8 }), line: toon(col.line, { flat: 0.5, rim: 0 }), lineC: toon(col.lineC, { flat: 0.5, rim: 0 }),
      brow: toon(col.brow, { rim: 0.3 }), nose: toon(col.nose, { spec: 0.5, shin: 30, rim: 0.3 }), tongue: toon(col.tongue, { rim: 0.3 }), mouth: toon(col.mouth, { rim: 0 }), pad: toon(col.pad, { rim: 0 }),
      collar: toon(col.collar), gold: toon(col.tag, { spec: 0.5, shin: 30 }), ...eyeMats() };
    // body
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.lathe(beanPts(0.3, 0.172, 2.5, 1.04, 0.95), 30), M.cream, { parent: B, rot: [PI / 2, 0, 0], scale: [1, 1, 0.96] });
    for (const s of [-1, 1]) mesh(geo.sphere(0.1, 20, 14), M.cream, { parent: B, pos: [s * 0.092, -0.04, -0.165], scale: [0.9, 1.05, 1.12] }); // haunches
    this.tail = new Tube(M.cream, { segs: 10, radial: 10, parent: B });
    this.tailTip = mesh(geo.sphere(0.036, 14, 10), M.car, { parent: B });
    this._slot('back', B, [0, 0.166, 0]);
    if (o.labcoat) this._coat(B, col);
    // collar + tag
    this.collar = group({ parent: rig });
    mesh(geo.torus(0.112, 0.03, 10, 30), M.collar, { parent: this.collar, rot: [PI / 2, 0, 0] });
    this.tag = group({ parent: rig });
    mesh(geo.cyl(0.036, 0.036, 0.014, 20), M.gold, { parent: this.tag, pos: [0, -0.04, 0], rot: [PI / 2, 0, 0] });
    mesh(geo.torus(0.013, 0.006, 6, 12), M.gold, { parent: this.tag, pos: [0, -0.004, 0], rot: [0, PI / 2, 0], cast: false });
    // head
    const hc = this.headC = group({ parent: rig });
    mesh(geo.sphere(1, 40, 28), M.cream, { parent: hc, scale: DH });
    patch(hc, DH, [DEYE.x + 0.012, DEYE.y + 0.03, DEYE.z - 0.01], 0.62, 0.78, M.car, { roll: -0.3 });
    for (const s of [-1, 1]) mesh(geo.sphere(0.07, 22, 16), M.white, { parent: hc, pos: [s * 0.046, -0.08, 0.176], scale: [1.1, 0.86, 1.04] }); // cheek puffs
    mesh(geo.sphere(1, 20, 14), M.nose, { parent: hc, pos: [0, -0.03, 0.244], scale: [0.054, 0.04, 0.036] });
    mesh(geo.sphere(1, 10, 8), M.hi, { parent: hc, pos: [0.014, -0.012, 0.271], scale: [0.015, 0.008, 0.006], cast: false });
    mesh(geo.sphere(1, 16, 12), M.mouth, { parent: hc, pos: [0, -0.1, 0.16], scale: [0.07, 0.05, 0.06], cast: false });
    const jg = this.jawG = group({ parent: hc, pos: [0, -0.1, 0.095] });
    mesh(geo.sphere(1, 20, 14), M.cream, { parent: jg, pos: [0, -0.022, 0.078], scale: [0.08, 0.04, 0.086] });
    mesh(geo.sphere(1, 16, 10), M.mouth, { parent: jg, pos: [0, -0.004, 0.076], scale: [0.066, 0.03, 0.072], cast: false });
    this.tongue = new Tube(M.tongue, { segs: 10, radial: 10, cast: false, parent: group({ parent: jg, scale: [2.6, 1, 1] }) });
    this.ears = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const eg = group({ parent: hc, pos: [s * 0.168, 0.128, -0.012] });
      mesh(geo.sphere(1, 20, 16), M.car, { parent: eg, pos: [s * 0.016, -0.12, 0], scale: [0.04, 0.145, 0.094] });
      this.ears[side] = eg;
    }
    this.eyes = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const e = makeEye(hc, { r: DEYE.r, pos: [s * DEYE.x, DEYE.y, DEYE.z], sc: DEYE.sc, s, M, lid: side === 'L' ? M.car : M.cream, line: side === 'L' ? M.lineC : M.line });
      e.bg = group({ parent: hc });
      mesh(geo.capsule(0.019, 0.062, 6, 12), M.brow, { parent: e.bg, rot: [0, 0, PI / 2], scale: [1, 1, 0.7], cast: false });
      this.eyes[side] = e;
    }
    if (o.goggles) this._goggles(hc, col);
    if (o.glasses) this._glasses(hc, o.glasses);
    this._slot('head', hc, [0, DH[1], 0]); this._slot('mouth', hc, [0, -0.118, 0.262]);
    // legs + paws
    this.legs = {};
    for (const [key, s, front] of [['FL', 1, 1], ['FR', -1, 1], ['HL', 1, 0], ['HR', -1, 0]]) {
      const hose = new Hose(0.06, M.cream, { endRadius: 0.055, segs: 8, radial: 10 }); rig.add(hose.mesh);
      const pg = group({ parent: rig });
      mesh(geo.sphere(1, 18, 14), M.white, { parent: pg, pos: [0, 0.052, 0.026], scale: [0.078, 0.055, 0.1] });
      mesh(geo.sphere(1, 12, 8), M.pad, { parent: pg, pos: [0, 0.006, 0.03], scale: [0.046, 0.014, 0.058], cast: false });
      this.legs[key] = { s, d: front ? DLEG.F : DLEG.H, front, hose, pg };
    }
    this.reset(0);
  }
  _glasses(hc, kind) {
    const g = this.specs = group({ parent: hc }), shades = kind === 'shades', fr = toon(shades ? 0x1d1420 : 0xe8453c, { rim: 0.4 });
    const lens = shades ? toon(0x2a2d45, { spec: 0.9, shin: 20 }) : toon(0xcfeeff, { transparent: true, opacity: 0.25, spec: 0.8, shin: 20 });
    for (const s of [-1, 1]) {
      const lg = group({ parent: g, pos: [s * 0.098, shades ? 0.038 : -0.012, 0.236], rot: [0, s * 0.2, 0] });
      mesh(geo.torus(0.074, 0.014, 8, 28), fr, { parent: lg, scale: [1.08, shades ? 0.82 : 0.66, 1] });
      mesh(geo.circle(0.074, 28), lens, { parent: lg, scale: [1.08, shades ? 0.82 : 0.66, 1], cast: false });
      if (shades) mesh(geo.capsule(0.007, 0.035, 4, 8), this.mat.hi, { parent: lg, pos: [-0.028, 0.018, 0.006], rot: [0, 0, -0.9], cast: false });
      mesh(geo.capsule(0.009, 0.2, 4, 8), fr, { parent: g, pos: [s * 0.198, shades ? 0.045 : -0.005, 0.13], rot: [PI / 2, 0, -s * 0.3], cast: false });
    }
    mesh(geo.capsule(0.01, 0.045, 4, 8), fr, { parent: g, pos: [0, shades ? 0.05 : -0.002, 0.262], rot: [0, 0, PI / 2], cast: false });
  }
  _coat(B, col) {
    const wh = toon(0xffffff, { rim: 0.5 }), pts = [];
    for (let i = 0; i <= 12; i++) { const v = lerp(-0.32, 0.8, i / 12), a = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), 2.5)), 1 / 2.5); pts.push([0.172 * a * lerp(0.95, 1.04, (v + 1) / 2) * 1.075 + 0.004, v * 0.3]); }
    mesh(geo.lathe(pts, 30), wh, { parent: B, rot: [PI / 2, 0, 0], scale: [1, 1, 0.96] });
    mesh(geo.torus(0.186, 0.012, 8, 30), wh, { parent: B, pos: [0, 0, -0.096], scale: [1, 0.96, 1] });           // hem
    for (const s of [-1, 1]) mesh(geo.rbox(0.07, 0.012, 0.13, 0.006), wh, { parent: B, pos: [s * 0.062, 0.148, 0.185], rot: [0.5, s * 0.5, s * 0.2] }); // lapels
    mesh(geo.rbox(0.008, 0.07, 0.075, 0.004), toon(0xe9edf5), { parent: B, pos: [0.186, 0.03, 0.06], rot: [0, 0, -0.1] });  // pocket
    mesh(geo.capsule(0.009, 0.05, 4, 8), toon(C.mint), { parent: B, pos: [0.193, 0.075, 0.075], rot: [0, 0, -0.1] });      // pen
  }
  _goggles(hc, col) {
    const g = this.gog = group({ parent: hc }), lea = toon(col.leather, { rim: 0.4 }), brass = toon(col.brass, { spec: 0.6, shin: 30 });
    const glass = toon(0x9fdcff, { transparent: true, opacity: 0.42, spec: 0.9, shin: 20, rim: 1.5 });
    for (const s of [-1, 1]) {
      const lg = group({ parent: g, pos: [s * (DEYE.x + 0.004), DEYE.y, 0.212], rot: [0, s * 0.22, 0] });
      mesh(geo.torus(0.088, 0.024, 10, 30), lea, { parent: lg });
      mesh(geo.torus(0.086, 0.01, 8, 30), brass, { parent: lg, pos: [0, 0, 0.02], cast: false });
      mesh(geo.circle(0.086, 28), glass, { parent: lg, pos: [0, 0, 0.012], cast: false });
      mesh(geo.capsule(0.009, 0.04, 4, 8), this.mat.hi, { parent: lg, pos: [-0.03, 0.03, 0.016], rot: [0, 0, -0.7], cast: false });
    }
    mesh(geo.capsule(0.016, 0.03, 4, 8), lea, { parent: g, pos: [0, DEYE.y + 0.01, 0.235], rot: [0, 0, PI / 2] });
    mesh(geo.torus(0.209, 0.02, 8, 40), lea, { parent: g, pos: [0, DEYE.y, 0.005], rot: [PI / 2, 0, 0], scale: [1.075, 0.985, 1.6] });
  }

  reset(t = 0) {
    return this._reset(t, { headYaw: 0, headPitch: 0, headTilt: 0, headDrop: 0, sit: 0, lie: 0, belly: 0, hop: 0, bounce: 0, sway: 0, bodyPitch: 0, goggles: 0, wagSpeed: 1,
      pawFL: [0, 0, 0], pawFR: [0, 0, 0], pawHL: [0, 0, 0], pawHR: [0, 0, 0] });
  }
  /** gentle life: breathing, head micro-sway, eye darts, ear twitches */
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 13.7;
    p.squash += 0.01 * Math.sin(t * 2.3 + sd) * amt;
    p.headTilt += 0.025 * noise1(t * 0.5, sd) * amt; p.headYaw += 0.04 * noise1(t * 0.37, sd + 3) * amt;
    p.lookX += 0.07 * noise1(t * 0.8, sd + 7) * amt; p.lookY += 0.04 * noise1(t * 0.6, sd + 9) * amt;
    p.earL += 0.25 * Math.max(0, noise1(t * 1.3, sd + 11) - 0.72) * amt; p.earR += 0.25 * Math.max(0, noise1(t * 1.3, sd + 17) - 0.72) * amt;
    return this;
  }
  /** trot cycle; phase in cycles – one cycle covers Dog.STRIDE metres */
  walk(phase, amt = 1) {
    const p = this.p, a = phase * TAU;
    const step = (v, ph) => { v[2] += Math.sin(ph) * 0.085 * amt; v[1] += Math.max(0, Math.cos(ph)) * 0.075 * amt; };
    step(p.pawFL, a); step(p.pawHR, a + 0.5); step(p.pawFR, a + PI); step(p.pawHL, a + PI + 0.5);
    p.bounce += (Math.abs(Math.sin(a + 0.4)) * 0.03 - 0.01) * amt; p.sway += Math.sin(a) * 0.035 * amt; p.bodyPitch += Math.sin(a * 2 + 0.8) * 0.02 * amt;
    p.headPitch += Math.sin(a * 2 + 1.6) * 0.035 * amt; p.headTilt += Math.sin(a) * 0.03 * amt;
    p.earL += 0.16 * amt * (0.5 + 0.5 * Math.sin(a * 2 + 2.6)); p.earR += 0.16 * amt * (0.5 + 0.5 * Math.sin(a * 2 + 2.6));
    return this;
  }
  /** one hop: u = 0..1 (crouch → airborne → landing squash), h = apex height in metres */
  hop(u, h = 0.22) {
    if (u <= 0 || u >= 1) return this;
    const p = this.p, a = clamp((u - 0.2) / 0.62), arc = 4 * a * (1 - a);
    p.hop += h * arc; p.squash += -0.16 * bump(u, 0, 0.24) + 0.1 * arc - 0.14 * bump(u, 0.8, 0.2); p.bodyPitch += -0.16 * Math.sin(a * TAU);
    return this;
  }

  apply() {
    const p = this.p, t = this.t, sd = this.seed * 7.3; this._place();
    const sit = clamp(p.sit), lie = clamp(p.lie), bel = clamp(p.belly), air = clamp(p.hop / 0.08), free = Math.max(bel, air);
    const tong = clamp(p.tongue), pant = clamp(tong * 2), po = Math.sin(t * 20.5 + sd), wagT = t * 19 * p.wagSpeed + sd, wag = clamp(p.tail, 0, 2);
    const roll = PI * ease.inOut(bel);
    // body
    const B = this.bodyG;
    B.position.set(0, lerp(lerp(lerp(0.385, 0.278, sit), 0.166, lie), 0.172, bel) + p.bounce + p.hop, lerp(0, -0.015, sit) * (1 - Math.max(lie, bel)));
    B.rotation.set(-0.87 * sit * (1 - lie) * (1 - bel) + p.bodyPitch, clamp(wag - 0.8, 0, 1) * 0.07 * Math.sin(wagT + 1.3), roll + p.sway, 'YXZ');
    const br = pant * 0.018 * po; B.scale.set(1 + 0.04 * lie + br, 1 - 0.04 * lie + br, 1);
    B.updateMatrix();
    // head: placed per pose, rotates about the neck; does not inherit the body pitch, does inherit the belly roll
    const H = this.headC;
    _a.set(0, lerp(0.692, 0.715, sit), lerp(0.32, 0.235, sit)); _b.set(0, 0.43, 0.4); _a.lerp(_b, lie); _b.set(0, 0.208, 0.4); _a.lerp(_b, bel);
    _a.y += p.bounce * 0.8 + p.hop - p.headDrop * lerp(0.13, 0.2, lie) * (1 - bel); _a.z += p.headDrop * 0.04;
    _q.setFromAxisAngle(FWD, roll); _q2.setFromEuler(_e.set(p.headPitch + p.xPitch, p.headYaw, p.headTilt + p.xTilt, 'YXZ'));
    _b.copy(DOFF).applyQuaternion(_q2).sub(DOFF).applyQuaternion(_q); H.position.copy(_a).add(_b); H.quaternion.copy(_q).multiply(_q2);
    // collar hugs the groove between chest and head, the tag hangs from its front
    const cc = _c.set(0, 0, 0.13).applyMatrix4(B.matrix), dir = _d.subVectors(_a, cc).normalize();
    this.collar.position.copy(cc).addScaledVector(dir, 0.168); this.collar.quaternion.setFromUnitVectors(UP, dir); this.collar.rotateY(p.headYaw * 0.4);
    this.tag.position.set(0, -0.012, 0.138).applyQuaternion(this.collar.quaternion).add(this.collar.position);
    this.tag.rotation.set(0.12 + 0.1 * pant * po, p.headYaw * 0.4, 0.5 * (p.headTilt + p.xTilt) * 0.3 + p.sway);
    // tail (body space)
    const lift = clamp(p.tailLift, -1, 1), el = lerp(0.9 + (lift >= 0 ? lift * 0.5 : lift * 1.9), -0.4, bel), amp = 0.6 * wag;
    const w1 = amp * Math.sin(wagT), w2 = amp * 0.45 * Math.sin(wagT - 0.9);
    _f.set(0, 0.07, -0.262);
    _g.set(Math.sin(w2) * Math.cos(el * 0.6), Math.sin(el * 0.6), -Math.cos(w2) * Math.cos(el * 0.6)).multiplyScalar(0.13).add(_f);
    _h.set(Math.sin(w1) * Math.cos(el), Math.sin(el), -Math.cos(w1) * Math.cos(el)).multiplyScalar(0.25).add(_f);
    this.tail.bez(_f, _g, _h).build(0.043, 0.031); this.tailTip.position.copy(this.tail.tip);
    // jaw, tongue (jaw space)
    const open = clamp(Math.max(p.mouth, tong * 0.5, this.slots.mouth.children.length ? 0.28 : 0) + pant * 0.07 * (0.5 + 0.5 * po), 0, 1.2);
    this.jawG.rotation.x = open * 0.62;
    this.tongue.mesh.visible = tong > 0.02;
    if (tong > 0.02) { const ca = Math.cos(open * 0.62), sa = Math.sin(open * 0.62), drop = 0.03 + 0.085 * tong + 0.008 * pant * po;
      _f.set(0, 0.004, 0.03); _g.set(0, 0.03, 0.15); _h.set(0, 0.022 - drop * ca, 0.166 + drop * sa * 0.5 + 0.012 * tong);
      this.tongue.bez(_f, _g, _h).build(0.016, 0.0175); }
    // ears: hang with gravity when the head tilts, lift when alert, pin back when sad
    const rho = clamp(p.headTilt + p.xTilt + p.sway * 0.5, -1.2, 1.2);
    for (const side of ['L', 'R']) { const eg = this.ears[side], s = side === 'L' ? 1 : -1, e = p.ears + p['ear' + side], back = clamp(-e);
      const phi = Math.max(0.1 - back * 0.06, 0.2 + Math.max(0, e) * 1.15 - s * rho * 0.95 + bel * 1.2 + air * 0.9);
      eg.rotation.set(back * 0.75 + 0.1 * pant * po * 0.3, -s * back * 0.25, s * phi); }
    // eyes + brows
    const blink = this._blink();
    for (const side of ['L', 'R']) { const e = this.eyes[side], s = e.s;
      e.set(p.lookX + p.xLookX, p.lookY + p.xLookY, p.lidU + p['lidU_' + side], p.lidD, p.lidTilt, p.pupil, blink, p.eyeScale);
      const by = DEYE.y + 0.124 + p.browY + p['browY_' + side], bx = s * (DEYE.x + 0.006), dy = (by - DEYE.y) / (DEYE.r * DEYE.sc[1] * 1.09);
      const zE = Math.abs(dy) < 1 ? DEYE.z + DEYE.r * DEYE.sc[2] * 1.09 * Math.sqrt(1 - dy * dy) : 0;
      e.bg.position.set(bx, by, Math.max(surfZ(DH, bx, by), zE) + 0.011); e.bg.rotation.set(-0.4, 0, s * p.browRot); }
    if (this.gog) { const g = clamp(p.goggles); this.gog.rotation.x = -(1 - g) * 0.98; this.gog.position.set(0, (1 - g) * -0.012, (1 - g) * -0.05); }
    // legs
    const hF = _x.set(0, -0.2, -1), fwdB = _z.set(0, 0, 1).applyQuaternion(B.quaternion);
    for (const k of ['FL', 'FR', 'HL', 'HR']) {
      const L = this.legs[k], s = L.s, d = L.d, off = p['paw' + k];
      const hip = _hip.set(s * d.hip[0], d.hip[1], d.hip[2]).applyMatrix4(B.matrix);
      const sx = lerp(lerp(d.st[0], d.si[0], sit), d.li[0], lie), sz = lerp(lerp(d.st[1], d.si[1], sit), d.li[1], lie);
      const yaw = s * lerp(lerp(d.yaw[0], d.yaw[1], sit), d.yaw[2], lie);
      const qF = _q.setFromEuler(_e.set(Math.max(0, off[1]) * 4.5, yaw, 0, 'YXZ'));
      _a.set(s * sx + off[0], Math.max(0, off[1]), sz + off[2]);                                    // sole on the floor
      const ank = _ank.copy(ANK).applyQuaternion(qF).add(_a);
      if (free > 0) { _b.set(s * lerp(d.ai[0], d.be[0], bel) + off[0], lerp(d.ai[1], d.be[1], bel) - off[1], lerp(d.ai[2], d.be[2], bel) + off[2]).applyMatrix4(B.matrix); ank.lerp(_b, free); }
      if (L.front) _h.set(s * 0.3 * lie, 0.4 * lie, -1 + lie); else _h.set(s * (0.2 + 0.8 * Math.max(sit, lie)), Math.max(sit, lie * 0.7), -1 + sit + lie);
      if (free > 0) { _b.set(s * 0.5, 0, L.front ? 1 : -1).applyQuaternion(B.quaternion); _h.lerp(_b, free); }
      limb(L.hose, hip, ank, _h, 0.25);
      if (free > 0) { // limp paw continues the leg, toes toward the head, wrists droop
        _y.copy(L.hose.endDir).negate(); _b.copy(fwdB).addScaledVector(_y, -fwdB.dot(_y)); if (_b.lengthSq() < 1e-6) _b.set(1, 0, 0); _b.normalize(); _f.crossVectors(_y, _b);
        _q2.setFromRotationMatrix(_m.makeBasis(_f, _y, _b)); _q3.setFromAxisAngle(_g.set(1, 0, 0), (L.front ? 0.95 : -0.5) * bel + 0.5 * air * (1 - bel)); _q2.multiply(_q3);
        qF.slerp(_q2, free);
      }
      L.pg.quaternion.copy(qF); L.pg.position.copy(ANK).applyQuaternion(qF).negate().add(ank);
    }
    this.root.updateMatrixWorld(true);
    return this;
  }
}
Dog.STRIDE = 0.34;

/** a dog bone to carry (origin at its middle). o: { parent, pos, rot, scale, length = 0.34 } */
export function bone(o = {}) {
  const g = group(o), m = toon(0xf0d9a4, { rim: 0.6 }), L = o.length ?? 0.34;
  mesh(geo.capsule(0.022, L - 0.07, 4, 10), m, { parent: g, rot: [0, 0, PI / 2] });
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) mesh(geo.sphere(0.034, 12, 10), m, { parent: g, pos: [sx * (L / 2 - 0.03), sy * 0.024, 0] });
  return g;
}

// ═════════════════════════ CAT — "Duchess" ═════════════════════════
const CATC = { fur: 0x7c6a9f, dark: 0x5d4d7e, cream: 0xf6ead8, pink: 0xff9db0, line: 0x3d2f58, nose: 0xf07f98 };
const CH = [0.19, 0.158, 0.158];
const CEYE = { r: 0.067, x: 0.078, y: 0.018, z: 0.11 };
const CAT_X = { lidU: 0.43, lidD: 0.08, lidTilt: 0.1, pupil: 1, eyeScale: 1, browY: 0, earBack: 0, earOut: 0, mouth: 0, xPitch: -0.04, xTilt: 0, xLookX: 0, tail: 1, puff: 0 };
export const CAT_EXPR = {
  smug: {}, neutral: { lidU: 0.25, lidTilt: 0 },
  bored: { lidU: 0.6, lidTilt: -0.04, earOut: 0.4, xPitch: 0.1, tail: 0.3, xLookX: 0.5 },
  judging: { lidU: 0.52, lidD: 0.3, lidTilt: 0.2, xPitch: 0.08, xTilt: 0.14, pupil: 0.7, tail: 1.5 },
  pleased: { lidU: 0.92, lidD: 0.55, lidTilt: -0.1, xPitch: -0.18, mouth: 0, tail: 0.8 },
  alarmed: { lidU: 0, lidD: 0, lidTilt: 0, pupil: 0.55, eyeScale: 1.22, earBack: 0.5, mouth: 0.8, xPitch: -0.08, puff: 1, tail: 0.2 },
};
const _p0 = V3(), _p1 = V3(), _p2 = V3(), _p3 = V3();
/** blend the three cat body poses: a = sit, b = stand, c = loaf */
const mix3 = (out, a, b, c, wb, wc) => out.set(a[0], a[1], a[2]).lerp(_b.set(b[0], b[1], b[2]), wb).lerp(_b.set(c[0], c[1], c[2]), wc);

export class Cat extends Rig {
  /** o: { parent, pos, rot, scale, seed, crown: false, fat: 0..1, colors: {fur, cream, ...} } */
  constructor(o = {}) {
    super({ seed: 5, ...o }, CAT_X, CAT_EXPR);
    const col = { ...CATC, ...(o.colors || {}) }, rig = this.rig; this.fat = o.fat ?? 0;
    const M = this.mat = { fur: toon(col.fur, { rim: 1 }), dark: toon(col.dark, { rim: 0.6 }), cream: toon(col.cream, { rim: 0.7 }), pink: toon(col.pink, { rim: 0.3 }), nose: toon(col.nose, { spec: 0.4, shin: 30 }),
      line: toon(col.line, { flat: 0.6, rim: 0 }), mouth: toon(0x5a1020, { rim: 0 }), whisk: toon(0xfff6ea, { flat: 0.6, rim: 0 }), ...eyeMats() };
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.lathe(beanPts(0.2, 0.135, 2.2, 0.8, 1.12), 30), M.fur, { parent: B });
    this.bib = mesh(geo.sphere(1, 24, 18), M.cream, { parent: rig, scale: [0.088, 0.13, 0.06] });
    this.haunch = [-1, 1].map((s) => ({ s, m: mesh(geo.sphere(1, 22, 16), M.fur, { parent: rig }) }));
    this.tail = new Tube(M.fur, { segs: 22, radial: 10, parent: rig });
    this.tailTip = mesh(geo.sphere(0.041, 14, 10), M.dark, { parent: rig });
    this._slot('back', B, [0, 0, -0.14]);
    const hc = this.headC = group({ parent: rig });
    mesh(geo.sphere(1, 36, 26), M.fur, { parent: hc, scale: CH });
    for (const s of [-1, 1]) {
      mesh(geo.cone(0.062, 0.09, 14), M.fur, { parent: hc, pos: [s * 0.17, -0.055, 0.015], rot: [0, 0, -s * 1.95], scale: [1, 1, 0.55] });   // cheek tufts
      mesh(geo.sphere(0.047, 18, 14), M.cream, { parent: hc, pos: [s * 0.034, -0.068, 0.134], scale: [1.1, 0.8, 0.8] });
      for (const k of [0, 1]) mesh(geo.capsule(0.0032, 0.11, 2, 5), M.whisk, { parent: hc, pos: [s * 0.155, -0.058 - k * 0.028, 0.135], rot: [0, s * 0.4, PI / 2 + s * (0.1 - k * 0.22)], cast: false });
      mesh(geo.torus(0.021, 0.0055, 6, 16, PI), M.line, { parent: hc, pos: [s * 0.02, -0.078, 0.176], rot: [0.35, 0, PI], cast: false });   // smug mouth
    }
    mesh(geo.sphere(1, 14, 10), M.nose, { parent: hc, pos: [0, -0.045, 0.171], scale: [0.022, 0.015, 0.013] });
    this.mouthM = mesh(geo.sphere(1, 14, 10), M.mouth, { parent: hc, pos: [0, -0.103, 0.14], cast: false });
    this.tongueM = mesh(geo.sphere(1, 14, 10), M.pink, { parent: hc, pos: [0, -0.1, 0.165], scale: [0.02, 0.028, 0.012], cast: false });
    this.ears = [-1, 1].map((s) => {
      const g = group({ parent: hc, pos: [s * 0.105, 0.105, -0.01] });
      mesh(geo.cone(0.078, 0.15, 18), M.fur, { parent: g, pos: [0, 0.06, 0], scale: [1, 1, 0.55] });
      mesh(geo.cone(0.046, 0.098, 14), M.pink, { parent: g, pos: [0, 0.047, 0.03], scale: [1, 1, 0.35], cast: false });
      return { s, g };
    });
    this.eyes = [['L', 1], ['R', -1]].map(([, s]) => {
      const e = makeEye(hc, { r: CEYE.r, pos: [s * CEYE.x, CEYE.y, CEYE.z], sc: [1.05, 1, 0.9], s, M, lid: M.fur, line: M.line });
      e.bg = group({ parent: hc });
      mesh(geo.capsule(0.009, 0.045, 4, 8), M.line, { parent: e.bg, rot: [0, 0, PI / 2], cast: false });
      return e;
    });
    this._slot('head', hc, [0, CH[1], 0]); this._slot('mouth', hc, [0, -0.09, 0.175]);
    if (o.crown) {
      const cr = group({ parent: hc, pos: [0, 0.158, -0.005], rot: [-0.12, 0, 0.14] }), gold = toon(C.gold, { spec: 0.7, shin: 30, side: THREE.DoubleSide });
      mesh(geo.cyl(0.078, 0.066, 0.045, 24, true), gold, { parent: cr, pos: [0, 0.01, 0] });
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mesh(geo.cone(0.026, 0.06, 10), gold, { parent: cr, pos: [Math.sin(a) * 0.072, 0.06, Math.cos(a) * 0.072] }); mesh(geo.sphere(0.012, 8, 6), gold, { parent: cr, pos: [Math.sin(a) * 0.072, 0.094, Math.cos(a) * 0.072], cast: false }); }
      mesh(geo.sphere(0.017, 10, 8), toon(C.red, { spec: 0.8, shin: 20 }), { parent: cr, pos: [0, 0.012, 0.075], cast: false });
    }
    this.legs = [['FL', 1, 1], ['FR', -1, 1], ['HL', 1, 0], ['HR', -1, 0]].map(([k, s, front]) => {
      const hose = new Hose(0.043, M.fur, { endRadius: 0.038, segs: 8, radial: 10 }); rig.add(hose.mesh);
      const paw = mesh(geo.sphere(1, 16, 12), M.cream, { parent: rig });
      return { k, s, front, hose, paw };
    });
    this.reset(0);
  }
  reset(t = 0) { return this._reset(t, { headYaw: 0, headPitch: 0, headTilt: 0, stand: 0, loaf: 0, lick: 0, swipe: 0, bounce: 0, sway: 0, paw: [0, 0, 0], step: [0, 0, 0, 0, 0, 0, 0, 0] }); }
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 11.3;
    p.squash += 0.008 * Math.sin(t * 1.8 + sd) * amt;
    p.headTilt += 0.02 * noise1(t * 0.3, sd) * amt; p.headYaw += 0.03 * noise1(t * 0.25, sd + 3) * amt;
    p.lookX += 0.12 * noise1(t * 0.45, sd + 7) * amt;
    return this;
  }
  /** walk cycle, phase in cycles (one cycle ≈ Cat.STRIDE metres). amt < 1 blends from the sit */
  walk(phase, amt = 1) {
    const p = this.p, a = phase * TAU; p.stand = Math.max(p.stand, clamp(amt));
    [0, PI, PI * 1.5, PI * 0.5].forEach((o, i) => { p.step[i * 2] = Math.sin(a + o) * 0.07 * amt; p.step[i * 2 + 1] = Math.max(0, Math.cos(a + o)) * 0.05 * amt; });
    p.bounce += Math.abs(Math.sin(a)) * 0.012 * amt; p.sway += Math.sin(a) * 0.03 * amt; p.headPitch += Math.sin(a * 2) * 0.025 * amt;
    return this;
  }
  apply() {
    const p = this.p, t = this.t, sd = this.seed * 3.1; this._place();
    const st = clamp(p.stand), lo = clamp(p.loaf) * (1 - st), sit = (1 - st) * (1 - lo), lick = clamp(p.lick) * sit, sw = clamp(p.swipe) * sit;
    const fat = this.fat, fx = 1 + 0.55 * fat + 0.1 * p.puff, B = this.bodyG;
    mix3(B.position, [0, 0.19, -0.02], [0, 0.27, -0.02], [0, 0.135, -0.03], st, lo); B.position.y += p.bounce + 0.02 * fat;
    B.rotation.set(lerp(lerp(-0.16, PI / 2 - 0.06, st), PI / 2, lo), 0, p.sway, 'YXZ');
    B.scale.set(fx * lerp(1, 1.12, lo), lerp(1, 1.04, lo), (1 + 0.45 * fat + 0.1 * p.puff) * lerp(1, 0.96, lo));
    mix3(this.bib.position, [0, 0.215, 0.062], [0, 0.235, 0.12], [0, 0.125, 0.135], st, lo); this.bib.position.z += 0.05 * fat; this.bib.position.y += p.bounce;
    this.bib.scale.set(0.088 * fx, lerp(0.14, 0.1, st + lo), lerp(0.065, 0.08, st + lo));
    for (const h of this.haunch) {
      mix3(h.m.position, [h.s * 0.085, 0.1, -0.055], [h.s * 0.07, 0.25, -0.13], [h.s * 0.085, 0.1, -0.12], st, lo); h.m.position.x *= 1 + 0.4 * fat;
      h.m.scale.set(lerp(0.078, 0.06, st) * (1 + 0.4 * fat), 0.098 * (1 + 0.2 * fat) * lerp(1, 0.8, st), lerp(0.115, 0.09, st));
    }
    // head
    const H = this.headC;
    mix3(H.position, [0, 0.455, 0.035], [0, 0.43, 0.215], [0, 0.32, 0.15], st, lo);
    H.position.y += p.bounce - 0.05 * lick; H.position.z += 0.025 * lick + 0.03 * fat;
    const lk = Math.sin(t * 9 + sd);
    H.rotation.set(p.headPitch + p.xPitch + lick * (0.42 + 0.07 * lk), p.headYaw - 0.28 * lick, p.headTilt + p.xTilt + 0.18 * lick, 'YXZ');
    // legs: feet positions for sit / stand / loaf
    for (let i = 0; i < 4; i++) {
      const L = this.legs[i], s = L.s, f = L.front, ft = _ank;
      mix3(ft, f ? [s * 0.058, 0, 0.14] : [s * 0.145, 0, 0.055], f ? [s * 0.072, 0, 0.15] : [s * 0.085, 0, -0.17], f ? [s * 0.065, 0, 0.165] : [s * 0.09, 0, -0.09], st, lo);
      ft.x += s * 0.03 * fat; ft.z += 0.04 * fat * (f ? 1 : 0);
      ft.z += p.step[i * 2]; ft.y += p.step[i * 2 + 1];
      if (L.k === 'FR') {
        if (lick > 0) ft.lerp(_b.set(-0.035, 0.335 + 0.015 * lk, 0.215), lick);
        if (sw > 0) ft.lerp(_b.set(-0.12, 0.19, 0.34), sw);
        ft.x += p.paw[0]; ft.y += p.paw[1]; ft.z += p.paw[2];
      }
      const hip = f ? _hip.set(s * lerp(0.062, 0.075, st), lerp(0.25, 0.25, st) - 0.13 * lo, lerp(0.055, 0.13, st)) : _hip.set(s * 0.085, lerp(0.1, 0.25, st) - 0.02 * lo, lerp(-0.04, -0.14, st));
      hip.y += p.bounce;
      const paw = L.paw; paw.position.set(ft.x, ft.y + 0.028, ft.z + 0.018); paw.scale.set(0.047, 0.033, f ? 0.062 : 0.07);
      const up = L.k === 'FR' ? Math.max(lick, sw) : 0; paw.rotation.set(-1.1 * up * lick - 0.3 * sw, 0, 0);
      _a.set(ft.x, ft.y + 0.045, ft.z - 0.005);
      _h.set(s * 0.2, 0, f ? -1 : 1);
      limb(L.hose, hip, _a, _h, lerp(0.21, 0.24, st));
    }
    // tail
    const sw1 = Math.sin(t * 1.7 + sd) * p.tail, sw2 = Math.sin(t * 2.6 + sd + 1) * p.tail, g = 1 + 0.45 * fat;
    mix3(_p0, [0, 0.07, -0.13 * g], [0, 0.3, -0.2], [0, 0.07, -0.21 * g], st, lo);
    mix3(_p1, [-0.27 * g, 0.04, -0.2], [0, 0.34, -0.42], [-0.3 * g, 0.04, -0.22], st, lo);
    mix3(_p2, [-0.33 * g, 0.045, 0.17], [sw1 * 0.08, 0.66, -0.34], [-0.3 * g, 0.045, 0.2], st, lo);
    mix3(_p3, [-0.11 + 0.03 * sw2, 0.055 + Math.max(0, sw1) * 0.07, 0.235 * g], [sw1 * 0.13, 0.58 + 0.03 * sw2, -0.18], [-0.06 + 0.02 * sw2, 0.045 + Math.max(0, sw1) * 0.04, 0.245 * g], st, lo);
    const tr = 0.036 * (1 + 0.6 * p.puff);
    this.tail.bez3(_p0, _p1, _p2, _p3).build(tr, tr * 0.95); this.tailTip.position.copy(this.tail.tip); this.tailTip.scale.setScalar(1 + 0.6 * p.puff);
    // face
    const open = clamp(p.mouth), tong = lick * clamp(lk * 2 + 0.6);
    this.mouthM.visible = open > 0.05; this.mouthM.scale.set(0.03 * open, 0.033 * open, 0.02);
    this.tongueM.visible = tong > 0.05; this.tongueM.position.y = -0.095 - 0.014 * tong;
    for (const e of this.ears) e.g.rotation.set(-0.5 * p.earBack, 0, -e.s * (0.3 + 0.75 * p.earOut + 0.55 * p.earBack));
    const blink = lick > 0.5 ? 1 : this._blink(4.3, 0.42);
    for (const e of this.eyes) {
      e.set(p.lookX + p.xLookX, p.lookY, p.lidU, p.lidD, p.lidTilt, p.pupil, blink, p.eyeScale, lerp(0.72, 1, clamp(p.eyeScale - 1) * 5));
      e.bg.position.set(e.s * 0.085, CEYE.y + 0.085 + p.browY, surfZ(CH, 0.085, CEYE.y + 0.085) + 0.012); e.bg.rotation.set(-0.5, e.s * 0.4, e.s * p.lidTilt * 1.2);
    }
    this.root.updateMatrixWorld(true);
    return this;
  }
}
Cat.STRIDE = 0.28;

// ═════════════════════════ ANTELOPE ═════════════════════════
export class Antelope extends Rig {
  /** o: { parent, pos, rot, scale, seed }. About 0.75 m at the shoulder, 1.45 m to the horn tips. */
  constructor(o = {}) {
    super({ seed: 8, ...o }, { lidU: 0.14 }, { neutral: {}, unbothered: { lidU: 0.45 }, alarmed: { lidU: 0 } });
    const rig = this.rig;
    const M = this.mat = { sand: toon(0xe3a055, { rim: 0.8 }), cream: toon(0xfff0d8, { rim: 0.6 }), dark: toon(0x5a3a28), horn: toon(0x6b4a3a, { spec: 0.3 }), pink: toon(0xf2a492), ...eyeMats() };
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.lathe(beanPts(0.38, 0.185, 2.4, 1.05, 0.92), 30), M.sand, { parent: B, rot: [PI / 2, 0, 0] });
    mesh(geo.lathe(beanPts(0.33, 0.16, 2.4), 24), M.cream, { parent: B, pos: [0, -0.042, 0], rot: [PI / 2, 0, 0] });
    mesh(geo.sphere(1, 16, 12), M.cream, { parent: B, pos: [0, 0.02, -0.34], scale: [0.11, 0.12, 0.06] });
    this.tailM = mesh(geo.capsule(0.032, 0.09, 4, 8), M.dark, { parent: B, pos: [0, 0.11, -0.39] });
    this.neck = new Tube(M.sand, { segs: 8, radial: 12, parent: rig });
    const hc = this.headC = group({ parent: rig });
    mesh(geo.sphere(1, 30, 22), M.sand, { parent: hc, scale: [0.135, 0.135, 0.14] });
    mesh(geo.sphere(1, 24, 18), M.cream, { parent: hc, pos: [0, -0.055, 0.12], scale: [0.078, 0.07, 0.12] });
    mesh(geo.sphere(1, 14, 10), M.dark, { parent: hc, pos: [0, -0.028, 0.232], scale: [0.038, 0.028, 0.022] });
    for (const s of [-1, 1]) {
      const h = new Tube(M.horn, { segs: 10, radial: 8, parent: hc });
      h.bez3(V3(s * 0.05, 0.1, 0), V3(s * 0.1, 0.28, 0.01), V3(s * 0.17, 0.34, -0.14), V3(s * 0.1, 0.45, -0.1)).build(0.028, 0.008);
      for (let k = 1; k < 5; k++) mesh(geo.torus(0.028 - k * 0.0032, 0.006, 6, 14), M.horn, { parent: hc, pos: h.P[k].toArray(), rot: [PI / 2 - 0.3 - k * 0.04, 0, 0], cast: false });
      const ear = group({ parent: hc, pos: [s * 0.115, 0.07, -0.03], rot: [0, 0, -s * 1.15] });
      mesh(geo.sphere(1, 14, 10), M.sand, { parent: ear, pos: [0, 0.09, 0], scale: [0.042, 0.11, 0.022] });
      mesh(geo.sphere(1, 12, 8), M.pink, { parent: ear, pos: [0, 0.09, 0.014], scale: [0.024, 0.078, 0.012], cast: false });
    }
    this.eyes = [1, -1].map((s) => makeEye(hc, { r: 0.058, pos: [s * 0.083, 0.028, 0.086], rot: [0, s * 0.35, 0], s, M, lid: M.sand, line: M.dark }));
    this._slot('head', hc, [0, 0.14, 0]); this._slot('back', B, [0, 0.19, 0]);
    this.legs = [[1, 1], [-1, 1], [1, 0], [-1, 0]].map(([s, f]) => {
      const hose = new Hose(0.047, M.sand, { endRadius: 0.028, segs: 10, radial: 10 }); rig.add(hose.mesh);
      return { s, f, hose, hoof: mesh(geo.cyl(0.03, 0.045, 0.06, 12), M.dark, { parent: rig }) };
    });
    this.reset(0);
  }
  reset(t = 0) { return this._reset(t, { lookBack: 0, headPitch: 0, headYaw: 0, bounce: 0, bodyPitch: 0, run: 0, phase: 0 }); }
  idle(t, amt = 1) { this.p.squash += 0.008 * Math.sin(t * 2.6) * amt; this.p.headYaw += 0.06 * noise1(t * 0.4, this.seed) * amt; return this; }
  /** bounding leap cycle; phase in cycles (one cycle ≈ Antelope.STRIDE metres) */
  run(phase, amt = 1) {
    const p = this.p, a = phase * TAU; p.run = clamp(amt); p.phase = phase;
    p.bounce += (Math.max(0, Math.sin(a)) * 0.2 - 0.01) * amt; p.bodyPitch += -Math.cos(a) * 0.17 * amt;
    return this;
  }
  apply() {
    const p = this.p; this._place();
    const lb = clamp(p.lookBack, -1, 1), B = this.bodyG, a = p.phase * TAU, run = p.run;
    B.position.set(0, 0.66 + p.bounce, 0); B.rotation.set(p.bodyPitch, 0, 0); B.updateMatrix();
    const base = _p0.set(0, 0.05, 0.27).applyMatrix4(B.matrix), H = this.headC;
    H.position.set(lb * 0.12, 1.05 + p.bounce - 0.04 * run, 0.47 - 0.08 * Math.abs(lb));
    H.rotation.set(p.headPitch + 0.08, p.headYaw + lb * 2.55, lb * 0.12, 'YXZ');
    _p1.set(lb * 0.03, H.position.y - 0.1, base.z + 0.11); _p2.set(0, -0.03, -0.03).applyQuaternion(H.quaternion).add(H.position);
    this.neck.bez(base, _p1, _p2).build(0.12, 0.078);
    for (const L of this.legs) {
      const hip = _hip.set(L.s * 0.105, -0.06, L.f ? 0.23 : -0.23).applyMatrix4(B.matrix);
      const lag = L.s * 0.3, ph = a + lag, ft = _ank.set(L.s * 0.11, 0, L.f ? 0.27 : -0.27);
      // front legs reach forward while airborne, hind legs trail then tuck under
      const air = Math.max(0, Math.sin(ph));
      ft.z += (L.f ? Math.cos(ph - 1.2) * 0.3 : -Math.cos(ph - 0.3) * 0.32) * run;
      ft.y += (air * (L.f ? 0.26 : 0.3) + p.bounce * 0.3) * run;
      _a.set(ft.x, ft.y + 0.055, ft.z);
      _h.set(0, 0, L.f ? 1 : -1);
      limb(L.hose, hip, _a, _h, 0.6);
      L.hoof.position.set(ft.x, ft.y + 0.03, ft.z); L.hoof.rotation.x = (L.f ? 1 : -0.6) * air * run;
    }
    this.tailM.rotation.x = -0.7 - 0.5 * run * Math.max(0, Math.sin(a));
    const blink = this._blink();
    for (const e of this.eyes) e.set(p.lookX - lb * e.s * 0, p.lookY, p.lidU, 0.05, 0, 1, blink);
    this.root.updateMatrixWorld(true);
    return this;
  }
}
Antelope.STRIDE = 1.3;

// ═════════════════════════ PIGEON ═════════════════════════
export class Pigeon extends Rig {
  /** o: { parent, pos, rot, scale, seed }. About 0.36 m tall. */
  constructor(o = {}) {
    super({ seed: 11, ...o }, { lidU: 0.16 }, { neutral: {}, unbothered: { lidU: 0.45 }, alarmed: { lidU: 0 } });
    const rig = this.rig;
    const M = this.mat = { body: toon(0x9aa3bd, { rim: 0.9 }), dark: toon(0x5f6784), head: toon(0x7c85a6, { rim: 0.8 }), sheen: toon(0x3fae8a, { spec: 0.6, shin: 20 }), sheen2: toon(0x8a5fc4, { spec: 0.6, shin: 20 }),
      beak: toon(0x4a4050), cere: toon(0xfff6ea), feet: toon(0xef6f6c), ...eyeMats() };
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.sphere(1, 30, 22), M.body, { parent: B, scale: [0.12, 0.118, 0.15] });
    mesh(geo.sphere(1, 18, 12), M.dark, { parent: B, pos: [0, 0.01, -0.165], rot: [0.25, 0, 0], scale: [0.068, 0.02, 0.1] });
    mesh(geo.sphere(1, 24, 18), M.sheen2, { parent: B, pos: [0, 0.05, 0.075], scale: [0.084, 0.085, 0.076] });
    mesh(geo.sphere(1, 24, 18), M.sheen, { parent: B, pos: [0, 0.088, 0.082], scale: [0.072, 0.07, 0.065] });
    this.wings = [1, -1].map((s) => {
      const g = group({ parent: B, pos: [s * 0.098, 0.038, 0.035] }), v = group({ parent: g });
      mesh(geo.sphere(1, 20, 14), M.body, { parent: v, pos: [s * 0.012, -0.015, -0.07], scale: [0.033, 0.065, 0.12] });
      for (const z of [-0.075, -0.125]) mesh(geo.sphere(1, 10, 8), M.dark, { parent: v, pos: [s * 0.033, -0.025, z], scale: [0.016, 0.05, 0.017], rot: [-0.6, 0, 0], cast: false });
      return { s, g };
    });
    const hc = this.headC = group({ parent: rig });
    mesh(geo.sphere(0.076, 26, 20), M.head, { parent: hc });
    mesh(geo.cone(0.025, 0.066, 12), M.beak, { parent: hc, pos: [0, -0.012, 0.096], rot: [PI / 2 + 0.12, 0, 0] });
    mesh(geo.sphere(1, 10, 8), M.cere, { parent: hc, pos: [0, 0.004, 0.074], scale: [0.022, 0.012, 0.018], cast: false });
    this.eyes = [1, -1].map((s) => makeEye(hc, { r: 0.031, pos: [s * 0.042, 0.018, 0.048], rot: [0, s * 0.5, 0], s, M, lid: M.head, line: M.beak }));
    this.feet = [1, -1].map((s) => {
      const g = group({ parent: rig });
      mesh(geo.capsule(0.011, 0.07, 4, 8), M.feet, { parent: g, pos: [0, 0.05, 0] });
      for (const a of [-0.55, 0, 0.55]) mesh(geo.capsule(0.01, 0.045, 3, 6), M.feet, { parent: g, pos: [Math.sin(a) * 0.028, 0.01, Math.cos(a) * 0.028], rot: [PI / 2, 0, -a], cast: false });
      return { s, g };
    });
    this._slot('head', hc, [0, 0.076, 0]); this._slot('mouth', hc, [0, -0.02, 0.125]); this._slot('feet', B, [0, -0.13, 0]);
    this.reset(0);
  }
  reset(t = 0) { return this._reset(t, { headYaw: 0, headPitch: 0, headTilt: 0, walk: 0, walkPh: 0, fly: 0, flapPh: 0, peck: 0 }); }
  idle(t, amt = 1) { const k = Math.floor(t * 1.6); this.p.headYaw += (hash(k + this.seed) - 0.5) * 0.7 * amt; this.p.headTilt += (hash(k + this.seed + 40) - 0.5) * 0.3 * amt; return this; }
  walk(phase, amt = 1) { this.p.walk = clamp(amt); this.p.walkPh = phase; return this; }
  /** wing beats; phase in cycles. Lift p.y yourself. */
  flap(phase, amt = 1) { this.p.fly = clamp(amt); this.p.flapPh = phase; return this; }
  apply() {
    const p = this.p; this._place();
    const w = p.walk, a = p.walkPh * TAU, fly = p.fly, pk = clamp(p.peck), flap = Math.sin(p.flapPh * TAU);
    const B = this.bodyG; B.position.set(0, 0.165 + Math.abs(Math.sin(a)) * 0.012 * w - flap * 0.025 * fly, 0);
    B.rotation.set(lerp(-0.26, 0.08, fly) + 0.55 * pk, 0, Math.sin(a) * 0.08 * w);
    // the classic pigeon head: it holds still, then jumps forward twice per cycle
    const u = (p.walkPh * 2) % 1, bob = w * ((u < 0.35 ? ease.out(u / 0.35) : 1 - (u - 0.35) / 0.65) - 0.5) * 0.065;
    this.headC.position.set(0, lerp(lerp(0.308, 0.285, fly), 0.09, pk), lerp(0.105, 0.155, fly) + bob + 0.085 * pk);
    this.headC.rotation.set(p.headPitch + 0.85 * pk, p.headYaw, p.headTilt, 'YXZ');
    for (const W2 of this.wings) { W2.g.rotation.set(0, W2.s * fly * 1.25, W2.s * fly * (0.25 + flap * 0.95)); W2.g.scale.set(1, lerp(1, 0.5, fly), lerp(1, 1.45, fly)); }
    for (const F of this.feet) {
      const ph = a + (F.s > 0 ? 0 : PI);
      F.g.position.set(F.s * 0.05, Math.max(0, Math.cos(ph)) * 0.035 * w + 0.07 * fly, Math.sin(ph) * 0.05 * w - 0.06 * fly); F.g.rotation.x = 1.1 * fly;
    }
    const blink = this._blink(2.3, 0.14);
    for (const e of this.eyes) e.set(p.lookX, p.lookY, p.lidU, 0.04, 0, 1, blink);
    this.root.updateMatrixWorld(true);
    return this;
  }
}

// ═════════════════════════ GERM — a cartoon "disease" ═════════════════════════
const GERM_X = { lidU: 0.28, lidTilt: 0.34, browY: 0, browRot: 0.42, pupil: 0.85, mouth: 0.65, shake: 0, shrink: 0, plush: 0, arms: 0.8, eyeScale: 1 };
export const GERM_EXPR = {
  menacing: {},
  scared: { lidU: 0, lidTilt: -0.1, browY: 0.045, browRot: -0.42, pupil: 0.55, mouth: 1, shake: 1, arms: -0.5, eyeScale: 1.15 },
  shrinking: { lidU: 0.1, lidTilt: -0.15, browY: 0.02, browRot: -0.5, pupil: 1.2, mouth: 0.25, shake: 0.5, shrink: 1, arms: -0.8 },
  plush: { lidU: 0.04, lidTilt: 0, browY: 0.05, browRot: -0.08, pupil: 1.35, mouth: 0.2, arms: 0, plush: 1, shrink: 0.45 },
};
export class Germ extends Rig {
  /** o: { parent, pos, rot, scale, seed }. About 0.62 m tall (scale it up for the big scary one). Origin on the floor. */
  constructor(o = {}) {
    super({ seed: 13, ...o }, GERM_X, GERM_EXPR);
    const rig = this.rig;
    const M = this.mat = { body: toon(0x9b5de5, { rim: 0.9 }), spot: toon(0x8fd14f, { rim: 0.4 }), spike: toon(0x6fbf4a, { rim: 0.6 }), brow: toon(0x3b1f66), mouth: toon(0x2a0a38, { rim: 0 }), tooth: toon(0xfffaf0), blush: toon(0xff8fb3, { flat: 0.4 }), ...eyeMats() };
    const b = this.bodyG = group({ parent: rig }), R = 0.24;
    mesh(geo.sphere(R, 36, 28), M.body, { parent: b });
    for (const [x, y, z, a] of [[-0.8, 0.45, 0.45, 0.24], [0.85, -0.35, 0.4, 0.17], [0.55, 0.75, -0.1, 0.2], [-0.6, -0.55, 0.55, 0.13], [-0.4, 0.2, -0.9, 0.3], [0.7, 0.1, -0.7, 0.22]]) patch(b, [R, R, R], [x, y, z], a, a, M.spot);
    this.spikes = [[0, 1, 0], [-0.95, 0.42, -0.1], [0.95, 0.42, -0.1]].map((d) => {
      const g = group({ parent: b }), n = V3(...d).normalize(); g.position.copy(n).multiplyScalar(R * 0.92); g.quaternion.setFromUnitVectors(UP, n);
      mesh(geo.cyl(0.028, 0.055, 0.11, 14), M.spike, { parent: g, pos: [0, 0.05, 0] }); mesh(geo.sphere(0.045, 14, 10), M.spike, { parent: g, pos: [0, 0.11, 0] });
      return g;
    });
    this.eyes = [1, -1].map((s) => {
      const e = makeEye(b, { r: 0.072, pos: [s * 0.078, 0.052, 0.184], s, M, lid: M.body, line: M.brow });
      e.bg = group({ parent: b }); mesh(geo.capsule(0.019, 0.085, 4, 10), M.brow, { parent: e.bg, rot: [0, 0, PI / 2], cast: false });
      return e;
    });
    this.mouthG = group({ parent: b, pos: [0, -0.09, 0.212], rot: [0.38, 0, 0] });
    mesh(geo.sphere(1, 24, 16), M.mouth, { parent: this.mouthG, scale: [0.09, 0.055, 0.03], cast: false });
    this.teeth = [-1, 1].map((s) => mesh(geo.cone(0.017, 0.038, 8), M.tooth, { parent: this.mouthG, pos: [s * 0.045, 0.02, 0.025], rot: [PI, 0, 0], cast: false }));
    this.smile = mesh(geo.torus(0.055, 0.011, 6, 24, PI), M.brow, { parent: b, pos: [0, -0.055, 0.232], rot: [0.25, 0, PI], cast: false });
    this.blush = [-1, 1].map((s) => mesh(geo.sphere(1, 12, 8), M.blush, { parent: b, pos: [s * 0.15, -0.035, 0.18], rot: [0, s * 0.7, 0], scale: [0.033, 0.02, 0.012], cast: false }));
    this.arms = [1, -1].map((s) => {
      const g = group({ parent: b, pos: [s * 0.21, -0.055, 0.04] });
      mesh(geo.capsule(0.027, 0.075, 4, 10), M.body, { parent: g, pos: [s * 0.055, 0, 0], rot: [0, 0, PI / 2] });
      mesh(geo.sphere(0.04, 14, 10), M.spike, { parent: g, pos: [s * 0.12, 0, 0] });
      return { s, g };
    });
    this.legsM = [1, -1].map((s) => mesh(geo.sphere(1, 16, 12), M.spike, { parent: rig, pos: [s * 0.1, 0.035, 0.03], scale: [0.065, 0.038, 0.09] }));
    this._slot('head', b, [0, R, 0]); this._slot('front', b, [0, 0, R + 0.02]);
    this.reset(0);
  }
  reset(t = 0) { return this._reset(t, { headYaw: 0, headPitch: 0, headTilt: 0 }); }
  idle(t, amt = 1) { this.p.squash += 0.025 * Math.sin(t * 3.4) * amt; this.p.headTilt += 0.05 * Math.sin(t * 1.7) * amt; return this; }
  apply() {
    const p = this.p, t = this.t; this._place();
    const sm = 1 - 0.55 * clamp(p.shrink); this.root.scale.setScalar(p.scale * sm);
    const b = this.bodyG, sh = p.shake;
    b.position.set(sh * 0.012 * Math.sin(t * 47), 0.29, 0); b.rotation.set(p.headPitch, p.headYaw, p.headTilt + sh * 0.04 * Math.sin(t * 39), 'YXZ');
    const pl = clamp(p.plush);
    this.spikes.forEach((g, i) => { g.scale.set(1 + 0.3 * pl, 1 - 0.45 * pl + 0.04 * Math.sin(t * 5 + i), 1 + 0.3 * pl); });
    this.mouthG.visible = pl < 0.5; this.smile.visible = pl >= 0.5; for (const m of this.blush) m.visible = pl >= 0.5;
    const o = clamp(p.mouth); this.mouthG.scale.set(lerp(1.05, 0.7, sh), 0.25 + o * 0.85, 1); for (const m of this.teeth) m.visible = p.browRot > 0.15;
    for (const A of this.arms) A.g.rotation.set(0, -A.s * 0.35, A.s * (p.arms * 0.75 + 0.08 * Math.sin(t * 6 + A.s) * (1 - pl) - 0.5 * pl));
    const blink = this._blink();
    for (const e of this.eyes) {
      e.set(p.lookX, p.lookY, p.lidU, 0.05, p.lidTilt, p.pupil, blink, p.eyeScale);
      e.bg.position.set(e.s * 0.083, 0.135 + p.browY, 0.222 - p.browY * 0.5); e.bg.rotation.set(-0.5, e.s * 0.25, e.s * p.browRot);
    }
    this.root.updateMatrixWorld(true);
    return this;
  }
}

// shared building blocks for other creature modules (same eye language, same rig plumbing)
export { makeCap, patch, surfZ, beanPts, eyeMats, makeEye, Tube, limb, Rig };
