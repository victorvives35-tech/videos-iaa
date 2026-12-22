// BIRDS & BUGS — one parametric Bird rig (songbirds, seagull, goose, hen, chick, rooster, parrot), a honeybee / wasp,
// a mosquito, swarm helpers and their props (perch, hive, hollow, birdhouse, fries, UV daisy, nest). Original designs.
// Same eye language and rig plumbing as animals.js:   const b = new Bird({ kind: 'robin', parent: S.scene });
// each frame:  b.reset(t).idle(t) → set b.p.* / b.express(..) / b.walk(..) → b.apply()          API: docs/api/birds.md
import { THREE, toon, mesh, group, geo, Hose, canvasTex, glow, clamp, lerp, ease, noise1, hash, V3, DEG, bump, track } from './core.js';
import { C } from './palette.js';
import { Rig, makeEye, eyeMats, makeCap, surfZ, Tube, limb } from './animals.js';

const PI = Math.PI, TAU = PI * 2;
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _f = V3(), _g = V3(), _h = V3(), _hip = V3(), _ank = V3();
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _e = new THREE.Euler();
const _m = new THREE.Matrix4(), _t4 = new THREE.Matrix4(), _n3 = new THREE.Matrix3(), _ca = new THREE.Color(), _cb = new THREE.Color();
const XA = V3(1, 0, 0), FWD = V3(0, 0, 1), ONE = V3(1, 1, 1);

// ───────────────────────── shared plumbing ─────────────────────────
// per-shot cache: materials, textures and merged geometries are shared by every creature built in the same shot
let _shot = null;
function once(key, make) {
  if (!_shot) { _shot = new Map(); track({ dispose() { _shot = null; } }); }
  if (!_shot.has(key)) _shot.set(key, make());
  return _shot.get(key);
}
/** matrix from a chain of ['t',x,y,z] ['s',x,y,z] ['x',a] ['y',a] ['z',a] (applied right to left, like nested groups) */
function mat(...ops) {
  const m = new THREE.Matrix4();
  for (const [k, a, b, c] of ops) {
    if (k === 't') _t4.makeTranslation(a, b, c); else if (k === 's') _t4.makeScale(a, b ?? a, c ?? a);
    else if (k === 'x') _t4.makeRotationX(a); else if (k === 'y') _t4.makeRotationY(a); else _t4.makeRotationZ(a);
    m.multiply(_t4);
  }
  return m;
}
/** bakes primitives into ONE vertex-coloured geometry (draw with a `vcol` toon material) */
class Merge {
  constructor() { this.it = []; }
  /** col: hex | (x, y, z, outColor) => void (merged space) · m: Matrix4 · uv: (x, y, z) => [u, v] */
  add(g, col, m = null, uv = null) { this.it.push({ g, col, m: m || new THREE.Matrix4(), uv }); return this; }
  build() {
    let nv = 0, ni = 0;
    for (const it of this.it) { const n = it.g.attributes.position.count; nv += n; ni += it.g.index ? it.g.index.count : n; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3);
    const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let vo = 0, io = 0;
    for (const it of this.it) {
      const g = it.g, P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv ? g.attributes.uv.array : null, n = g.attributes.position.count;
      const e = it.m.elements, ne = _n3.getNormalMatrix(it.m).elements, flip = it.m.determinant() < 0, fn = typeof it.col === 'function';
      if (!fn) _ca.set(it.col);
      for (let i = 0; i < n; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], k = (vo + i) * 3;
        const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
        pos[k] = X; pos[k + 1] = Y; pos[k + 2] = Z;
        const nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
        const a = ne[0] * nx + ne[3] * ny + ne[6] * nz, b = ne[1] * nx + ne[4] * ny + ne[7] * nz, d = ne[2] * nx + ne[5] * ny + ne[8] * nz;
        const l = 1 / Math.max(1e-9, Math.hypot(a, b, d)); nor[k] = a * l; nor[k + 1] = b * l; nor[k + 2] = d * l;
        if (it.uv) { const q = it.uv(X, Y, Z); uv[(vo + i) * 2] = q[0]; uv[(vo + i) * 2 + 1] = q[1]; } else if (U) { uv[(vo + i) * 2] = U[i * 2]; uv[(vo + i) * 2 + 1] = U[i * 2 + 1]; }
        if (fn) it.col(X, Y, Z, _ca);
        col[k] = _ca.r; col[k + 1] = _ca.g; col[k + 2] = _ca.b;
      }
      if (g.index) { const I = g.index.array, m = g.index.count; for (let i = 0; i < m; i += 3) { idx[io++] = vo + I[i]; idx[io++] = vo + I[i + (flip ? 2 : 1)]; idx[io++] = vo + I[i + (flip ? 1 : 2)]; } }
      else for (let i = 0; i < n; i += 3) { idx[io++] = vo + i; idx[io++] = vo + i + (flip ? 2 : 1); idx[io++] = vo + i + (flip ? 1 : 2); }
      vo += n;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    out.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    out.setIndex(new THREE.BufferAttribute(idx, 1)); out.computeBoundingSphere();
    return track(out);
  }
}
const vcMat = (rim = 0.9) => once('vc' + rim, () => toon(0xffffff, { vcol: true, rim }));
const flatVc = () => once('fvc', () => toon(0xffffff, { vcol: true, flat: 1, rim: 0 }));
const solid = (hex, o = {}) => once('m' + hex + JSON.stringify(o), () => toon(hex, o));
/** standard builder options for props: parent, pos, rot, scale */
function place(root, o = {}) {
  if (o.pos) root.position.set(...o.pos); if (o.rot) root.rotation.set(...o.rot);
  if (o.scale !== undefined) { if (Array.isArray(o.scale)) root.scale.set(...o.scale); else root.scale.setScalar(o.scale); }
  if (o.parent) o.parent.add(root);
  root.root = root;        // so both `x` and `x.root` work
  return root;
}
/** named local anchors → obj.anchor(name) gives the world position [x, y, z] */
function withAnchors(root, table) {
  root.anchors = table;
  root.anchor = (name) => { const a = table[name]; if (!a) throw new Error(`unknown anchor "${name}" (have: ${Object.keys(table).join(', ')})`); root.updateWorldMatrix(true, false); const v = root.localToWorld(V3(a[0], a[1], a[2])); return [v.x, v.y, v.z]; };
  return root;
}
/** half of a beak: a rounded bullet along +Z with its flat face on y = 0 (dome toward +Y). Returns { dome, flat }. */
const beakProf = (u) => Math.pow(Math.max(0, 1 - Math.pow(u, 1.7)), 0.62);
function beakHalf(len, w, h, hook = 0, n = 8, segs = 10) {
  const P = [], I = [], F = [], FI = [];
  for (let i = 0; i <= n; i++) {
    const u = Math.sin(i / n * PI / 2), r = beakProf(u), z = len * u, y0 = -hook * Math.pow(u, 2.2);
    for (let j = 0; j <= segs; j++) { const a = j / segs * PI; P.push(w * r * Math.cos(a), y0 + h * r * Math.sin(a), z); }
    F.push(-w * r, y0, z, w * r, y0, z);
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < segs; j++) { const A = i * (segs + 1) + j, B = A + 1, D = A + segs + 1, E = D + 1; I.push(A, B, D, B, E, D); }
    const L = i * 2, R = L + 1, L2 = L + 2, R2 = L + 3; FI.push(L, R, L2, R, R2, L2);
  }
  const mk = (p, ix) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  return { dome: mk(P, I), flat: mk(F, FI) };
}
/** soft translucent "wing blur" texture shared by the flying insects */
const blurTex = () => once('blurTex', () => canvasTex(128, 128, (c, w, h) => {
  c.clearRect(0, 0, w, h);
  const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(0.7, 'rgba(255,255,255,0.62)'); g.addColorStop(0.9, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,0.4)'; for (const a of [-0.5, 0.35]) { c.save(); c.translate(64, 64); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 56, 13, 0, 0, TAU); c.fill(); c.restore(); }
}).tex);

// ═════════════════════════ BIRD ═════════════════════════
// Every kind is designed in "bird units" (standing height = 1) and scaled by K.s metres.
const BIRD_X = { lidU: 0.08, lidD: 0.04, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, browY_R: 0, pupil: 1.1, eyeScale: 1,
  xBeak: 0, xTilt: 0, xPitch: 0, xLookX: 0, xLookY: 0, xFluff: 0, xWing: 0, xTail: 0 };
export const BIRD_EXPR = {
  neutral: {},
  happy: { lidD: 0.42, browY: 0.02, xBeak: 0.3, pupil: 1.2, xTail: 0.5, xPitch: -0.06 },
  angry: { browRot: 0.6, browY: -0.028, lidU: 0.26, lidTilt: 0.32, pupil: 0.82, xBeak: 0.12, xFluff: 0.3, xPitch: 0.1, xWing: 0.08, xTail: 0.4 },
  smug: { lidU: 0.5, lidD: 0.3, lidTilt: 0.12, browY_L: 0.03, browRot: 0.12, pupil: 0.95, xPitch: -0.2, xTilt: 0.1, xLookX: 0.35 },
  alarmed: { lidU: 0, lidD: 0, lidTilt: 0, pupil: 0.55, eyeScale: 1.2, browY: 0.045, browRot: -0.2, xBeak: 0.65, xFluff: 0.45, xWing: 0.2, xPitch: -0.1, xTail: 0.8 },
  sleepy: { lidU: 0.72, lidD: 0.14, browRot: -0.18, browY: -0.01, xPitch: 0.16, xFluff: 0.4, pupil: 0.95, xTail: -0.4 },
  judging: { lidU: 0.5, lidD: 0.28, lidTilt: 0.24, browRot: 0.34, browY: -0.02, pupil: 0.72, xPitch: 0.1, xTilt: 0.13 },
  sad: { browRot: -0.55, browY: 0.012, lidU: 0.3, lidTilt: 0, pupil: 1.22, xPitch: 0.24, xLookY: 0.35, xTail: -0.8, xFluff: 0.12 },
};
const KSONG = {
  s: 0.14, A: 0.15, bob: 0.02, swy: 0.05, hb: 0.05, jerk: 1.1, turn: 0.7, crouch: 0.13,
  body: { y: 0.43, r: [0.33, 0.31, 0.37], pitch: -0.18 },
  head: { at: [0, 0.74, 0.12], r: [0.285, 0.27, 0.275], follow: 1, peck: [0, 0.42, 0.34] },
  eye: { r: 0.112, x: 0.135, y: 0.035, z: 0.185, yaw: 0.2 },
  beak: { y: -0.085, z: 0.232, len: 0.2, w: 0.08, h: 0.06, lowH: 0.04, hook: 0.006, gape: 0.75 },
  brow: { len: 0.1, r: 0.022, dy: 0.128 },
  wing: { at: [0.285, 0.07, 0.05], r: [0.06, 0.17, 0.27], drop: -0.42, span: 1.5 },
  tail: { at: [0, 0.04, -0.3], len: 0.36, w: 0.2, th: 0.055, up: 0.62, f: [[0, 0, 1, 1]] },
  leg: { x: 0.12, hy: -0.2, hz: -0.02, r: 0.03, fz: 0.02 },
  foot: { web: 0, len: 0.12, r: 0.026 },
  x: { pupil: 1.12 },
};
const KGULL = {
  s: 0.4, A: 0.14, bob: 0.015, swy: 0.07, hb: 0.07, jerk: 0.55, turn: 0.5, crouch: 0.18,
  body: { y: 0.4, r: [0.235, 0.215, 0.38], pitch: -0.2 },
  neck: { from: [0, 0.1, 0.22], r0: 0.165, r1: 0.132 },
  head: { at: [0, 0.8, 0.3], low: [0, 0.52, 0.6], fly: [0, 0.5, 0.62], r: [0.185, 0.175, 0.195], follow: 0.5, peck: [0, 0.42, 0.6] },
  eye: { r: 0.078, x: 0.097, y: 0.042, z: 0.118, yaw: 0.3 },
  beak: { y: -0.05, z: 0.165, len: 0.27, w: 0.058, h: 0.06, lowH: 0.042, hook: 0.05, gape: 0.6 },
  brow: { len: 0.115, r: 0.028, dy: 0.098 },
  wing: { at: [0.2, 0.08, 0.12], r: [0.05, 0.13, 0.36], drop: -0.1, span: 1.9 },
  tail: { at: [0, 0.03, -0.34], len: 0.26, w: 0.22, th: 0.05, up: 0.25, f: [[0, 0, 1, 1]] },
  leg: { x: 0.1, hy: -0.15, hz: -0.02, r: 0.03, fz: 0.02 },
  foot: { web: 1, len: 0.15, r: 0.022 },
  x: { lidU: 0.36, lidTilt: 0.14, browRot: 0.2, browY: -0.02, pupil: 0.95 },
};
const KGOOSE = {
  s: 0.8, A: 0.12, bob: 0.012, swy: 0.1, hb: 0.06, jerk: 0.4, turn: 0.45, crouch: 0.15,
  body: { y: 0.34, r: [0.2, 0.185, 0.31], pitch: -0.14 },
  neck: { from: [0, 0.07, 0.2], r0: 0.095, r1: 0.074 },
  head: { at: [0, 0.862, 0.26], low: [0, 0.31, 0.72], fly: [0, 0.42, 0.75], r: [0.138, 0.13, 0.15], follow: 0.3, peck: [0, 0.27, 0.6] },
  eye: { r: 0.061, x: 0.074, y: 0.028, z: 0.087, yaw: 0.34 },
  beak: { y: -0.036, z: 0.122, len: 0.2, w: 0.06, h: 0.05, lowH: 0.036, hook: 0.012, gape: 0.6 },
  brow: { len: 0.07, r: 0.015, dy: 0.064 },
  wing: { at: [0.17, 0.07, 0.1], r: [0.045, 0.125, 0.3], drop: -0.05, span: 1.9 },
  tail: { at: [0, 0.05, -0.28], len: 0.2, w: 0.2, th: 0.05, up: 0.35, f: [[0, 0, 1, 1]] },
  leg: { x: 0.095, hy: -0.13, hz: -0.03, r: 0.03, fz: 0 },
  foot: { web: 1, len: 0.14, r: 0.02 },
  x: { lidU: 0.2, browRot: 0.2, browY: -0.01, pupil: 0.9 },
};
const KHEN = {
  s: 0.4, A: 0.13, bob: 0.02, swy: 0.08, hb: 0.1, jerk: 0.6, turn: 0.6, crouch: 0.17,
  body: { y: 0.4, r: [0.285, 0.265, 0.34], pitch: -0.12 },
  neck: { from: [0, 0.1, 0.17], r0: 0.2, r1: 0.165 },
  head: { at: [0, 0.74, 0.25], low: [0, 0.5, 0.5], fly: [0, 0.62, 0.42], r: [0.2, 0.19, 0.2], follow: 0.5, peck: [0, 0.3, 0.52] },
  eye: { r: 0.08, x: 0.096, y: 0.03, z: 0.128, yaw: 0.25 },
  beak: { y: -0.06, z: 0.168, len: 0.13, w: 0.055, h: 0.048, lowH: 0.032, hook: 0.025, gape: 0.7 },
  brow: { len: 0.09, r: 0.02, dy: 0.097 },
  wing: { at: [0.24, 0.05, 0.02], r: [0.06, 0.15, 0.24], drop: -0.3, span: 1.3 },
  tail: { at: [0, 0.1, -0.27], len: 0.3, w: 0.2, th: 0.07, up: 1.0, f: [[0, 0.25, 1, 1], [0.35, -0.1, 0.8, 0.8], [-0.35, -0.1, 0.8, 0.8]] },
  leg: { x: 0.11, hy: -0.2, hz: 0, r: 0.03, fz: 0.03 },
  foot: { web: 0, len: 0.13, r: 0.026 },
  comb: 1, wattle: 1,
  x: { pupil: 0.86, lidU: 0.05 },
};
const KCHICK = {
  s: 0.1, A: 0.13, bob: 0.03, swy: 0.08, hb: 0.05, jerk: 1.2, turn: 0.7, crouch: 0.1,
  body: { y: 0.4, r: [0.33, 0.31, 0.34], pitch: -0.05 },
  head: { at: [0, 0.7, 0.08], r: [0.3, 0.285, 0.29], follow: 1, peck: [0, 0.36, 0.34] },
  eye: { r: 0.105, x: 0.132, y: 0.02, z: 0.2, yaw: 0.2 },
  beak: { y: -0.09, z: 0.255, len: 0.11, w: 0.055, h: 0.04, lowH: 0.028, hook: 0, gape: 0.7 },
  brow: { len: 0.08, r: 0.018, dy: 0.125 },
  wing: { at: [0.3, 0.02, 0], r: [0.05, 0.1, 0.15], drop: -0.5, span: 1.2 },
  tail: { at: [0, 0, -0.3], len: 0.14, w: 0.14, th: 0.08, up: 0.7, f: [[0, 0, 1, 1]] },
  leg: { x: 0.12, hy: -0.2, hz: 0, r: 0.03, fz: 0.03 },
  foot: { web: 0, len: 0.11, r: 0.026 },
  tuft: 1,
  x: { pupil: 1.25, lidU: 0.04 },
};
const MOUTH = 0x8a2a30;
// patches: [on, direction on the unit sphere, half-angle x, half-angle y, colour key, lift]
const KINDS = {
  robin: { ...KSONG, lid: 'breast',
    col: { body: 0x8f6a4a, breast: 0xf0612c, belly: 0xf7ead6, head: 0x8f6a4a, wing: 0x74533a, wingTip: 0x5a3f2c, tail: 0x6b4c35, beak: 0x4a3a36, legs: 0xc98a6a, brow: 0x4a2f1c, line: 0x4a2f1c, mouth: MOUTH },
    patches: [['body', [0, -1, 0.15], 0.95, 0.9, 'belly', 1.008], ['body', [0, -0.25, 1], 1.0, 1.05, 'breast', 1.016], ['head', [0, -0.3, 1], 1.22, 1.0, 'breast', 1.012]] },
  bluebird: { ...KSONG,
    col: { body: 0x3f8fe8, breast: 0xffb38a, belly: 0xfff3e6, head: 0x3f8fe8, wing: 0x2f72d6, wingTip: 0x2456a8, tail: 0x2f72d6, beak: 0x3a3a48, legs: 0x6a6a7a, brow: 0x1f4f9a, line: 0x1f4f9a, mouth: MOUTH },
    patches: [['body', [0, -1, 0.1], 0.95, 0.85, 'belly', 1.008], ['body', [0, -0.3, 1], 0.95, 0.95, 'breast', 1.016], ['head', [0, -0.9, 0.6], 0.9, 0.55, 'breast', 1.012]] },
  finch: { ...KSONG,
    col: { body: 0xffd23d, belly: 0xfff3c4, head: 0xffd23d, cap: 0x231c28, wing: 0x2a2430, wingTip: 0x1d1820, wingBar: 0xffffff, tail: 0x2a2430, beak: 0xf5a05a, legs: 0xe0926a, brow: 0x231c28, line: 0x8a6a1a, mouth: MOUTH },
    patches: [['body', [0, -1, 0.1], 0.9, 0.8, 'belly', 1.008], ['head', [0, 1, 0.35], 0.8, 0.42, 'cap', 1.012]] },
  sparrow: { ...KSONG,
    col: { body: 0xa8794f, breast: 0xf3e3c9, head: 0x8f5f3a, bib: 0x3a2a22, wing: 0x8a5f3c, wingTip: 0x5f4028, wingBar: 0xf3e3c9, tail: 0x7a5234, beak: 0x4a3a36, legs: 0xc98a6a, brow: 0x4a2f1c, line: 0x4a2f1c, mouth: MOUTH },
    patches: [['body', [0, -0.45, 1], 1.0, 1.1, 'breast', 1.012], ['head', [0, -0.42, 1], 1.25, 0.82, 'breast', 1.012]] },
  parrot: { ...KSONG, s: 0.26, jerk: 0.7,
    beak: { y: -0.07, z: 0.225, len: 0.15, w: 0.075, h: 0.095, lowH: 0.045, hook: 0.1, gape: 0.6 },
    tail: { at: [0, -0.02, -0.3], len: 0.7, w: 0.16, th: 0.05, up: -0.2, f: [[0, 0, 1, 1]] },
    col: { body: 0x3fbf5a, belly: 0xa8e06a, head: 0x3fbf5a, face: 0xffe066, wing: 0x2f9a4a, wingTip: 0x2f72d6, tail: 0x2f72d6, beak: 0xe8453c, legs: 0x8d97a8, brow: 0x1f6a34, line: 0x1f6a34, mouth: 0x5a1a20 },
    patches: [['body', [0, -0.6, 1], 0.9, 0.95, 'belly', 1.01], ['head', [0, -0.75, 0.75], 0.95, 0.5, 'face', 1.012]] },
  seagull: { ...KGULL,
    col: { body: 0xfdfcf7, head: 0xfdfcf7, back: 0xa9b2c6, wing: 0xa9b2c6, wingTip: 0x25242e, tail: 0xfdfcf7, beak: 0xffb21f, beakSpot: 0xe8453c, legs: 0xffc83d, web: 0xffb52e, brow: 0x4a4f63, line: 0x8d97a8, mouth: 0x9a3a36 },
    patches: [['body', [0, 1, -0.25], 1.0, 1.15, 'back', 1.01]] },
  goose: { ...KGOOSE,
    col: { body: 0x957c66, breast: 0xd2c0a6, rear: 0xf7f3ea, head: 0x221f29, neck: 0x221f29, chin: 0xf7f3ea, wing: 0x735d4b, wingTip: 0x4f3f33, tail: 0x26232c, beak: 0x383541, legs: 0x2e2b36, web: 0x3a3742, brow: 0x6b6878, line: 0x0f0d12, mouth: 0xb0505a },
    patches: [['body', [0, -0.1, 1], 0.9, 0.95, 'breast', 1.012], ['body', [0, -0.55, -1], 0.9, 0.75, 'rear', 1.012], ['head', [0, -0.86, 0.5], 1.75, 0.52, 'chin', 1.014]] },
  hen: { ...KHEN,
    col: { body: 0xfff3dc, head: 0xfff3dc, wing: 0xf6e2bf, wingTip: 0xe6cc9f, tail: 0xfff3dc, tailTip: 0xf0dab4, comb: 0xe8453c, beak: 0xffb83d, legs: 0xffb83d, brow: 0xb98a55, line: 0xb98a55, mouth: 0x9a3a36 } },
  rooster: { ...KHEN, s: 0.46, comb: 1.7, wattle: 1.5,
    tail: { at: [0, 0.12, -0.27], len: 0.42, w: 0.15, th: 0.07, up: 0.9, f: [[0, 0.55, 1.1, 1], [0, 0.15, 1.35, 1], [0, -0.3, 1.3, 1], [0, -0.75, 1.05, 1]] },
    col: { body: 0xc9683a, breast: 0x8a4526, head: 0xf0a030, neck: 0xf0a030, wing: 0x8a4526, wingTip: 0x1f4a44, tail: 0x1f4a44, tailTip: 0x16332f, comb: 0xe8453c, beak: 0xffb83d, legs: 0xffb83d, brow: 0x8a4a16, line: 0x8a4a16, mouth: 0x9a3a36 },
    patches: [['body', [0, -0.3, 1], 0.9, 0.9, 'breast', 1.012]], x: { pupil: 0.86, lidU: 0.14, browRot: 0.15 } },
  chick: { ...KCHICK,
    col: { body: 0xffe066, head: 0xffe066, wing: 0xffd23d, wingTip: 0xf5c02e, tail: 0xffd23d, beak: 0xff9a3c, legs: 0xff9a3c, brow: 0xb9892a, line: 0xb9892a, mouth: 0x9a3a36 } },
};
for (const k in KINDS) { const K = KINDS[k]; K.X0 = { ...BIRD_X, ...(K.x || {}) }; K.legL = (K.body.y + K.leg.hy - K.leg.r - 0.012) * 1.1; K.eye.sc = K.eye.sc || [1, 1.1, 0.92]; }
/** z (head space) where a brow sits: on the skull or on the bulge of the eye, whichever is further out */
function browZ(K, bx, by) {
  const E = K.eye, dy = (by - E.y) / (E.r * E.sc[1] * 1.09), zE = Math.abs(dy) < 1 ? E.z + E.r * E.sc[2] * 1.09 * Math.sqrt(1 - dy * dy) : 0;
  return Math.max(surfZ(K.head.r, bx, by), zE) + 0.13 * E.r;
}
function patchM(rad, dir, lift = 1.012) {
  const d = _a.set(dir[0], dir[1], dir[2]).normalize();
  return mat(['s', rad[0] * lift, rad[1] * lift, rad[2] * lift]).multiply(_m.makeRotationFromEuler(_e.set(-Math.asin(clamp(d.y, -1, 1)), Math.atan2(d.x, d.z), 0, 'YXZ')));
}
/** all static geometry of one kind / colour set / level of detail, baked into a handful of vertex-coloured meshes */
function birdGeo(K, col, hi) {
  const c = (k) => col[k] ?? col.body, sp = geo.sphere(1, 30, 22), sp2 = geo.sphere(1, hi ? 16 : 10, hi ? 12 : 7);     // (coarser spheres let the patches poke through)
  const cap = (ax, ay) => { const q = makeCap(1, 8, 30); q.set(ax, ay); return q.geometry; };
  const patches = (mg, on, rad) => { for (const P of K.patches || []) if (P[0] === on) mg.add(cap(P[2], P[3]), c(P[4]), patchM(rad, P[1], P[5])); };
  const G = {}, T = K.tail, Bk = K.beak, HR = K.head.r, E = K.eye;
  // body (+ tail when it is the crowd version)
  const mb = new Merge().add(sp, c('body'), mat(['s', ...K.body.r])); patches(mb, 'body', K.body.r);
  const mt = hi ? new Merge() : mb, tm = hi ? new THREE.Matrix4() : mat(['t', ...T.at], ['x', T.up]);
  for (const [yw, pt, ls, wsc] of T.f) {
    mt.add(sp2, c('tail'), tm.clone().multiply(mat(['y', yw], ['x', pt], ['t', 0, 0, -T.len * ls * 0.45], ['s', T.w / 2 * wsc, T.th / 2, T.len / 2 * ls])));
    if (col.tailTip !== undefined) mt.add(sp2, col.tailTip, tm.clone().multiply(mat(['y', yw], ['x', pt], ['t', 0, T.th * 0.12, -T.len * ls * 0.7], ['s', T.w / 2 * wsc * 0.82, T.th / 2, T.len / 2 * ls * 0.45])));
  }
  G.body = mb.build(); if (hi) G.tail = mt.build();
  // wings: pivot at the shoulder, long axis −Z
  const wing = (sg) => { const [tt, hh, ll] = K.wing.r, mw = new Merge();
    mw.add(sp, c('wing'), mat(['t', sg * tt * 0.3, -hh * 0.25, -ll * 0.8], ['s', tt, hh, ll]));
    mw.add(sp2, c('wingTip'), mat(['t', sg * tt * 0.55, -hh * 0.5, -ll * 1.35], ['x', -0.12], ['s', tt * 0.8, hh * 0.55, ll * 0.62]));
    if (col.wingBar !== undefined) mw.add(sp2, col.wingBar, mat(['t', sg * tt * 0.75, -hh * 0.3, -ll * 0.62], ['x', -0.55], ['s', tt * 0.6, hh * 0.62, ll * 0.13]));
    return mw.build(); };
  G.wingL = wing(1); G.wingR = wing(-1);
  // head: skull, patches, upper beak, throat, comb / wattles / tuft (crowd version: eyeballs and brows too)
  const mh = new Merge().add(sp, c('head'), mat(['s', ...HR])); patches(mh, 'head', HR);
  const bn = hi ? 8 : 5, bs = hi ? 10 : 6, up = beakHalf(Bk.len, Bk.w, Bk.h, Bk.hook, bn, bs), bm = mat(['t', 0, Bk.y, Bk.z]);
  mh.add(up.dome, c('beak'), bm).add(up.flat, col.mouth, bm);
  mh.add(sp2, col.mouth, mat(['t', 0, Bk.y, Bk.z + 0.012], ['s', Bk.w * 0.78, Math.min(Bk.h, Bk.lowH) * 0.85, 0.035]));
  if (K.comb) for (const [z, h2] of [[0.105, 0.075], [0, 0.098], [-0.1, 0.07]]) { const ys = HR[1] * Math.sqrt(1 - (z / HR[2]) ** 2);
    mh.add(sp2, c('comb'), mat(['t', 0, ys + h2 * K.comb * 0.4, z], ['s', 0.038, h2 * K.comb, 0.064])); }
  if (K.wattle) for (const sg of [-1, 1]) mh.add(sp2, c('comb'), mat(['t', sg * 0.034, Bk.y - 0.075 * K.wattle, Bk.z - 0.03], ['s', 0.034, 0.066 * K.wattle, 0.034]));
  if (K.tuft) for (const [x, rz] of [[0, 0], [0.045, -0.55], [-0.045, 0.55]]) mh.add(sp2, c('head'), mat(['t', x, HR[1] + 0.025, -0.02], ['z', rz], ['x', -0.3], ['s', 0.03, 0.085, 0.03]));
  if (!hi) for (const sg of [-1, 1]) {
    mh.add(sp2, 0xffffff, mat(['t', sg * E.x, E.y, E.z], ['y', sg * E.yaw], ['s', E.r * E.sc[0], E.r * E.sc[1], E.r * E.sc[2]]));
    const by = E.y + K.brow.dy + K.X0.browY * E.r / 0.1, bx = sg * (E.x + 0.005);
    mh.add(geo.capsule(K.brow.r, K.brow.len, 3, 8), c('brow'), mat(['t', bx, by, browZ(K, bx, by)], ['x', -0.4], ['z', sg * K.X0.browRot + PI / 2], ['s', 1, 1, 0.7]));
  }
  G.head = mh.build();
  // lower mandible (hinge at the origin)
  const lo = beakHalf(Bk.len * 0.9, Bk.w * 0.95, Bk.lowH, -Bk.hook * 0.8, bn, bs), fm = mat(['t', 0, 0, 0.015], ['s', 1, -1, 1]);
  const mj = new Merge().add(lo.dome, col.beakLow ?? c('beak'), fm).add(lo.flat, col.mouth, fm);
  if (col.beakSpot !== undefined) { const u = 0.69, r = beakProf(u), dep = Bk.lowH * r;
    mj.add(sp2, col.beakSpot, mat(['t', 0, -Bk.hook * 0.8 * Math.pow(u, 2.2) - dep * 0.5, 0.015 + Bk.len * 0.9 * u], ['s', Bk.w * 0.95 * r * 1.16, dep * 0.72, 0.034])); }
  G.jaw = mj.build();
  // foot (crowd version: the whole leg)
  const Ft = K.foot, mf = new Merge(), cp = geo.capsule(Ft.r, Ft.len, 3, 8), lc = c('legs');
  for (const an of [-0.55, 0, 0.55]) mf.add(cp, lc, mat(['y', an], ['t', 0, Ft.r, Ft.len * 0.5], ['x', PI / 2]));
  mf.add(cp, lc, mat(['y', PI], ['t', 0, Ft.r, Ft.len * 0.22], ['x', PI / 2], ['s', 1, 0.45, 1]));
  if (Ft.web) mf.add(sp2, col.web ?? lc, mat(['t', 0, Ft.r * 0.6, Ft.len * 0.52], ['s', Ft.len * 0.62, Ft.r * 0.6, Ft.len * 0.62]));
  mf.add(sp2, lc, mat(['t', 0, K.leg.r + 0.012, -0.012], ['s', K.leg.r * 1.15]));
  if (!hi) { const hgt = K.body.y + K.leg.hy; mf.add(geo.capsule(K.leg.r, hgt, 3, 8), lc, mat(['t', 0, hgt / 2 + K.leg.r, -0.012])); }
  G.foot = mf.build();
  if (!hi) { // compact eye: pupil + highlights in one unlit mesh, lid + lash line in another (the eyeball is part of the head)
    const pc = makeCap(E.r * 1.012, 5, 16); pc.set(clamp(0.6 * K.X0.pupil, 0.12, 1));
    const h1 = makeCap(E.r * 1.03, 3, 12); h1.set(0.19); const h2 = makeCap(E.r * 1.03, 2, 8); h2.set(0.085);
    G.pupil = new Merge().add(pc.geometry, 0x1d1420).add(h1.geometry, 0xffffff, mat(['x', -0.3], ['y', 0.27])).add(h2.geometry, 0xffffff, mat(['x', 0.26], ['y', -0.24])).build();
    G.lid = new Merge().add(new THREE.SphereGeometry(E.r * 1.075, 16, 6, 0, TAU, 0, PI / 2), c(K.lid || 'head')).add(geo.torus(E.r * 1.078, E.r * 0.057, 5, 20, PI), col.line, mat(['x', PI / 2])).build();
  }
  return G;
}

export class Bird extends Rig {
  /** o: { parent, pos, rot, scale, seed, kind: 'robin' | … (Bird.KINDS), colors: { body, breast, wing, … }, lod: 0 | 1 (crowd) } */
  constructor(o = {}) {
    const kind = o.kind || 'robin', K = KINDS[kind];
    if (!K) throw new Error(`unknown bird kind "${kind}" (have: ${Object.keys(KINDS).join(' ')})`);
    super({ seed: 7, ...o }, K.X0, BIRD_EXPR);
    this.kind = kind; this.K = K; this.lod = o.lod ? 1 : 0; this.height = K.s;
    const col = { ...K.col, ...(o.colors || {}) }, hi = !this.lod, inv = 1 / K.s, E = K.eye, vc = vcMat();
    const G = once(`bird|${kind}|${this.lod}|${o.colors ? JSON.stringify(o.colors) : ''}`, () => birdGeo(K, col, hi));
    const U = this.unit = group({ parent: this.rig, scale: K.s });
    const B = this.bodyG = group({ parent: U }), BS = this.bodyS = group({ parent: B });
    mesh(G.body, vc, { parent: BS });
    if (hi) { this.tailG = group({ parent: BS, pos: K.tail.at }); mesh(G.tail, vc, { parent: this.tailG }); }
    this.wings = [['L', 1], ['R', -1]].map(([side, sg]) => { const g = group({ parent: BS, pos: [sg * K.wing.at[0], K.wing.at[1], K.wing.at[2]] }); mesh(sg > 0 ? G.wingL : G.wingR, vc, { parent: g }); return { side, s: sg, g }; });
    if (K.neck) this.neck = new Tube(solid(col.neck ?? col.head, { rim: 0.9 }), { segs: hi ? 8 : 5, radial: hi ? 12 : 8, cap: 1, capStart: true, parent: U });
    const hc = this.headC = group({ parent: U });
    mesh(G.head, vc, { parent: hc });
    this.jawG = group({ parent: hc, pos: [0, K.beak.y, K.beak.z - 0.015] }); mesh(G.jaw, vc, { parent: this.jawG });
    const lidHex = col[K.lid || 'head'];
    this.eyes = [1, -1].map((sg) => {
      if (hi) {
        const e = makeEye(hc, { r: E.r, pos: [sg * E.x, E.y, E.z], rot: [0, sg * E.yaw, 0], sc: E.sc, s: sg, M: once('eyeM', eyeMats), lid: solid(lidHex, { rim: 0.9 }), line: solid(col.line, { flat: 0.5, rim: 0 }) });
        e.bg = group({ parent: hc });
        mesh(geo.capsule(K.brow.r, K.brow.len, 4, 10), solid(col.brow, { rim: 0.3 }), { parent: e.bg, rot: [0, 0, PI / 2], scale: [1, 1, 0.7], cast: false });
        return e;
      }
      const eg = group({ parent: hc, pos: [sg * E.x, E.y, E.z], rot: [0, sg * E.yaw, 0], scale: E.sc });
      const pv = mesh(G.pupil, flatVc(), { parent: eg, cast: false }), lid = mesh(G.lid, vc, { parent: eg, cast: false });
      return { s: sg, set(lx, ly, lidU, lidD, tilt, pupil, blink) { pv.rotation.set(-ly * 0.5, lx * 0.55 - sg * 0.06, 0); const lu = clamp(lerp(clamp(lidU), 1, blink)); lid.rotation.set(-lerp(82, -60, lu) * DEG, 0, sg * tilt * (1 - blink), 'ZXY'); } };
    });
    this.legs = [1, -1].map((sg) => {
      const fg = group({ parent: U }); mesh(G.foot, vc, { parent: fg });
      if (!hi) return { s: sg, fg };
      const hose = new Hose(K.leg.r, solid(col.legs, { rim: 0.5 }), { endRadius: K.leg.r * 0.92, segs: 6, radial: 8 }); U.add(hose.mesh);
      return { s: sg, fg, hose };
    });
    const slot = (name, parent, pos) => { this._slot(name, parent, pos).scale.setScalar(inv); };
    slot('beak', hc, [0, K.beak.y - 0.004, K.beak.z + K.beak.len * 0.55]); slot('head', hc, [0, K.head.r[1] + (K.comb ? 0.09 * K.comb : 0), 0]);
    slot('back', B, [0, K.body.r[1], -0.05]); slot('wingR', U, [0, 0, 0]);
    this.reset(0);
  }
  reset(t = 0) {
    return this._reset(t, { headYaw: 0, headPitch: 0, headTilt: 0, neck: 1, beak: 0, sing: 0, fluff: 0, wingL: 0, wingR: 0, crouch: 0, peck: 0, tail: 0, fly: 0,
      hop: 0, bounce: 0, sway: 0, lean: 0, walk: 0, walkPh: 0, flapPh: 0, flapAmt: 0 });
  }
  /** bird life: breathing, sudden little head turns, eye darts, tail flicks */
  idle(t, amt = 1) {
    const p = this.p, K = this.K, sd = this.seed * 13.7, x = t * K.jerk + sd, k = Math.floor(x), u = ease.outCubic(clamp((x - k) * 5));
    const hy = (i) => hash(i * 1.37 + sd) - 0.5, ht = (i) => hash(i * 2.11 + sd + 40) - 0.5;
    p.squash += 0.012 * Math.sin(t * 2.6 + sd) * amt;
    p.headYaw += lerp(hy(k - 1), hy(k), u) * K.turn * amt; p.headTilt += lerp(ht(k - 1), ht(k), u) * 0.3 * amt;
    p.lookX += 0.1 * noise1(t * 0.8, sd + 7) * amt; p.lookY += 0.05 * noise1(t * 0.6, sd + 9) * amt;
    const kk = Math.floor(t / 2.3 + sd); p.tail += 0.6 * bump(t, (kk - sd) * 2.3 + 0.3 + hash(kk + sd) * 1.5, 0.24) * amt;
    return this;
  }
  /** walk cycle with the head bob; phase in cycles – one cycle covers Bird.STRIDE[kind] metres (move p.x / p.z yourself) */
  walk(phase, amt = 1) {
    const p = this.p, K = this.K, a = phase * TAU; p.walk = clamp(amt); p.walkPh = phase;
    p.bounce += Math.abs(Math.sin(a)) * K.bob * amt; p.sway += Math.sin(a) * K.swy * amt;
    return this;
  }
  /** one hop: u = 0..1 (crouch → airborne → landing squash), h = apex height in metres */
  hop(u, h = this.K.s * 0.5) {
    if (u <= 0 || u >= 1) return this;
    const p = this.p, a = clamp((u - 0.2) / 0.62), arc = 4 * a * (1 - a);
    p.hop += h * arc; p.squash += -0.16 * bump(u, 0, 0.24) + 0.1 * arc - 0.14 * bump(u, 0.8, 0.2); p.lean += -0.14 * Math.sin(a * TAU); p.xWing += 0.14 * arc;
    return this;
  }
  /** wing beats; phase in cycles, amt 0..1 spreads the wings. For flight also set p.fly = 1 and lift p.y yourself. */
  flap(phase, amt = 1) {
    const p = this.p; p.flapPh = phase; p.flapAmt = amt; p.wingL = Math.max(p.wingL, amt); p.wingR = Math.max(p.wingR, amt);
    return this;
  }

  apply() {
    const p = this.p, K = this.K, t = this.t, sd = this.seed * 5.7; this._place();
    this.root.position.y += p.hop;
    const sing = clamp(p.sing), pk = clamp(p.peck), cr = clamp(p.crouch), fly = clamp(p.fly), nk = K.head.low ? clamp(p.neck) : 1, fl = clamp(p.fluff + p.xFluff, 0, 1.6);
    const w = clamp(p.walk), a = p.walkPh * TAU, fo = K.head.follow, HR = K.head.r;
    const tr = sing * (0.5 + 0.5 * Math.sin(t * 16 + sd)) * (0.65 + 0.35 * Math.sin(t * 5.1 + sd * 2));   // the trill
    // body: pitches back to sing, forward to peck / hiss / fly; the fluff scale only touches the feathers
    const B = this.bodyG, dP = -0.3 * sing + 0.5 * pk + 0.14 * (1 - nk) + (0.08 - K.body.pitch) * fly + p.lean + 0.06 * cr;
    B.position.set(0, K.body.y - cr * K.crouch - pk * 0.07 - (1 - nk) * 0.03 + p.bounce - Math.sin(p.flapPh * TAU) * 0.03 * p.flapAmt, 0);
    B.rotation.set(K.body.pitch + dP, 0, p.sway, 'YXZ'); B.updateMatrix();
    const f = 1 + 0.2 * fl; this.bodyS.scale.set(f + 0.03 * tr, f * 1.02 + 0.03 * tr, 1 + 0.1 * fl + 0.06 * sing);
    // head
    const H = this.headC;
    _a.set(K.head.at[0], K.head.at[1], K.head.at[2]);
    if (K.head.low) _a.lerp(_b.set(K.head.low[0], K.head.low[1], K.head.low[2]), 1 - nk);
    if (K.head.fly) _a.lerp(_b.set(K.head.fly[0], K.head.fly[1], K.head.fly[2]), fly);
    _a.y -= K.body.y; _a.applyAxisAngle(XA, dP * fo).applyAxisAngle(FWD, p.sway).add(B.position);
    _a.y -= 0.05 * fl * fo;                                           // a puffed-up ball swallows the head a little
    if (pk > 0) _a.lerp(_b.set(K.head.peck[0], K.head.peck[1], K.head.peck[2]), pk);
    const hu = (((p.walkPh * 2) % 1) + 1) % 1; _a.z += w * ((hu < 0.35 ? ease.out(hu / 0.35) : 1 - (hu - 0.35) / 0.65) - 0.5) * K.hb;
    H.position.copy(_a);
    H.rotation.set(p.headPitch + p.xPitch + lerp(dP * fo, 1.1, pk) - 0.3 * sing - 0.2 * fly * fo, p.headYaw, p.headTilt + p.xTilt + p.sway * 0.5, 'YXZ');
    if (this.neck) { const N = K.neck;
      _f.set(N.from[0], N.from[1], N.from[2]).applyMatrix4(B.matrix);
      _g.set(0, -HR[1] * 0.35, -HR[2] * 0.3).applyQuaternion(H.quaternion).add(H.position);
      const L = _f.distanceTo(_g), up = nk * (1 - pk) * (1 - fly);
      _c.copy(_f).lerp(_g, 0.35); _c.y += L * 0.12 * up; _c.z -= L * 0.1 * up;
      _d.copy(_f).lerp(_g, 0.7); _d.z -= L * 0.14 * up;
      const flare = Math.min(0.45, 0.86 * K.body.r[0] / N.r0 - 1);              // the base widens into the body, but never pokes out of it
      this.neck.bez3(_f, _c, _d, _g).build((v) => lerp(N.r0, N.r1, v) * (1 + flare * (1 - v) ** 3) * (1 + 0.12 * fl));
    }
    // wings: folded → spread (outer face up), beats about the body axis
    const fa = Math.sin(p.flapPh * TAU) * 0.95 * p.flapAmt;
    for (const W of this.wings) { const sg = W.s, ww = clamp(p['wing' + W.side] + p.xWing, 0, 1.15), e = ease.inOut(clamp(ww));
      _q.setFromEuler(_e.set(K.wing.drop, 0, 0, 'XYZ'));
      _q2.setFromRotationMatrix(_m.makeBasis(_a.set(0, sg, 0), _b.set(0, 0, -1), _c.set(-sg, 0, 0)));
      _q.slerp(_q2, ww);
      if (fa) _q.premultiply(_q3.setFromAxisAngle(FWD, sg * fa * e));
      W.g.quaternion.copy(_q); W.g.scale.set(1, lerp(1, 0.85, e), lerp(1, K.wing.span, e));
    }
    if (this.tailG) { this.tailG.rotation.x = lerp(K.tail.up + (p.tail + p.xTail) * 0.5 - 0.3 * sing + 0.35 * pk, 0.12, fly); this.tailG.scale.x = 1 + 0.35 * fly; }
    // beak
    const hold = this.slots.beak.children.length ? 0.2 : 0;
    this.jawG.rotation.x = clamp(Math.max(p.beak + p.xBeak, hold) + sing * (0.2 + 0.6 * tr), 0, 1.1) * K.beak.gape;
    // eyes (pupils compensate for the outward turn of the eyeballs, so "look at camera" works) + brows
    const blink = this._blink(2.7, 0.15), E = K.eye, bk = E.r / 0.1;
    for (const e of this.eyes) { const sg = e.s;
      e.set(p.lookX + p.xLookX - sg * E.yaw / 0.55, p.lookY + p.xLookY, p.lidU, p.lidD, p.lidTilt, p.pupil, blink, p.eyeScale);
      if (e.bg) { const by = E.y + K.brow.dy + (p.browY + p['browY_' + (sg > 0 ? 'L' : 'R')]) * bk, bx = sg * (E.x + 0.005);
        e.bg.position.set(bx, by, browZ(K, bx, by)); e.bg.rotation.set(-0.4, 0, sg * p.browRot); }
    }
    // legs: feet stay on the floor, tuck up in flight
    const lg = K.leg;
    for (const L of this.legs) { const sg = L.s, ph = a + (sg > 0 ? 0 : PI), lift = Math.max(0, Math.cos(ph)) * w;
      _hip.set(sg * lg.x, lg.hy, lg.hz).applyMatrix4(B.matrix);
      _ank.set(sg * (lg.x + 0.015), lift * K.A * 0.5, lg.fz + Math.sin(ph) * K.A * w);
      let tilt = lift * 0.5;
      if (fly > 0) { _b.set(sg * lg.x * 0.8, lg.hy - 0.1, lg.hz - 0.14).applyMatrix4(B.matrix); _ank.lerp(_b, fly); tilt = lerp(tilt, 1.3, fly); }
      L.fg.position.copy(_ank); L.fg.rotation.set(tilt, sg * 0.14, 0); L.fg.visible = cr < 0.9;
      if (L.hose) { _a.set(_ank.x, _ank.y + lg.r + 0.012, _ank.z - 0.012); limb(L.hose, _hip, _a, _h.set(0, 0.15, -1), K.legL); L.hose.mesh.visible = cr < 0.9; }
    }
    // the tip of the right wing carries small things
    const WR = this.wings[1], wr = K.wing.r;
    _a.set(-wr[0] * 0.3, -wr[1] * 0.25, -wr[2] * 1.5).multiply(WR.g.scale).applyQuaternion(WR.g.quaternion).add(WR.g.position).multiply(this.bodyS.scale).applyMatrix4(B.matrix);
    this.slots.wingR.position.copy(_a);
    this.root.updateMatrixWorld(true);
    return this;
  }
}
Bird.KINDS = Object.keys(KINDS);
/** metres covered by one walk cycle, per kind */
Bird.STRIDE = Object.fromEntries(Object.entries(KINDS).map(([k, K]) => [k, +(4 * K.A * K.s).toFixed(3)]));
/** standing height in metres, per kind */
Bird.HEIGHT = Object.fromEntries(Object.entries(KINDS).map(([k, K]) => [k, K.s]));
/** colour set for a russet hen: new Bird({ kind: 'hen', colors: Bird.RUSSET }) */
Bird.RUSSET = { body: 0xc9683a, head: 0xd0703e, wing: 0xa8502a, wingTip: 0x7a3a20, tail: 0x8a4526, tailTip: 0x4a2a1c, brow: 0x6b3216, line: 0x6b3216 };

// ═════════════════════════ BEE / WASP ═════════════════════════
// Designed in "bee units" (body length ≈ 1) and scaled by K.s; the body axis is +Z, origin at the body centre (thorax).
const BEE_X = { lidU: 0.06, lidD: 0.05, lidTilt: 0, browY: 0, browRot: 0, pupil: 1.12, eyeScale: 1, smile: 1, xTilt: 0, xPitch: 0, xAnt: 0, xLookX: 0, xLookY: 0 };
export const BEE_EXPR = {
  neutral: {},
  happy: { lidD: 0.45, browY: 0.02, smile: 1.5, pupil: 1.2, xAnt: 0.4 },
  determined: { browRot: 0.42, browY: -0.02, lidU: 0.2, lidTilt: 0.2, smile: 0.4, pupil: 0.95, xPitch: 0.08, xAnt: 0.5 },
  annoyed: { browRot: 0.3, browY: -0.025, lidU: 0.42, lidD: 0.15, lidTilt: 0.1, smile: -0.8, pupil: 0.85, xAnt: -0.5, xTilt: 0.08 },
  proud: { lidU: 0.45, lidD: 0.3, browY: 0.03, smile: 1.2, xPitch: -0.2, xAnt: 0.3 },
  angry: { browRot: 0.65, browY: -0.03, lidU: 0.28, lidTilt: 0.3, smile: -1, pupil: 0.75, xAnt: 0.2, xPitch: 0.08 },
};
const fullExpr = (X, T) => Object.fromEntries(Object.entries(T).map(([k, v]) => [k, { ...X, ...v }]));
const BEEK = {
  bee: { s: 0.112, head: [0.25, 0.23, 0.22], th: 0.2, fuzz: 1, abd: [0.21, 0.2, 0.27], abz: -0.2, sting: 0.07, wing: 1, stand: 0.285, flyPitch: 0.35, armL: 0.27, browLen: 0.09, browR: 0.021,
    col: { head: 0xffc94a, fuzz: 0xe8a13a, fuzz2: 0xf5b950, amber: 0xffb52e, dark: 0x4a2c1c, limb: 0x4a2c1c, brow: 0x4a2c1c, blush: 0xff8f7a, sting: 0x2e1a10 }, X0: BEE_X, XT: BEE_EXPR },
  wasp: { s: 0.098, head: [0.215, 0.2, 0.19], th: 0.165, fuzz: 0, abd: [0.15, 0.145, 0.33], abz: -0.4, sting: 0.14, wing: 1.3, stand: 0.285, flyPitch: 0.3, armL: 0.27, browLen: 0.115, browR: 0.027,
    col: { head: 0xffd92e, cap: 0x1d1a22, fuzz: 0x1d1a22, fuzz2: 0x1d1a22, amber: 0xffd92e, dark: 0x1d1a22, limb: 0x1d1a22, brow: 0x1d1a22, blush: 0xffb52e, sting: 0x1d1a22 },
    X0: { ...BEE_X, ...BEE_EXPR.angry }, XT: fullExpr(BEE_X, BEE_EXPR) },
};
const stripeBands = (mg, bands, rings, m, c0, c1) => { for (let i = 0; i + 1 < bands.length; i++) mg.add(new THREE.SphereGeometry(1, rings, 3, 0, TAU, bands[i], bands[i + 1] - bands[i]), i % 2 ? c1 : c0, m); };
function beeGeo(K) {
  const c = K.col, sp = geo.sphere(1, 28, 20), sp2 = geo.sphere(1, 12, 9), G = {}, A = K.abd;
  const cap = (ax, ay) => { const q = makeCap(1, 6, 24); q.set(ax, ay); return q.geometry; };
  const mh = new Merge().add(sp, c.head, mat(['s', ...K.head]));
  if (c.cap !== undefined) mh.add(cap(1.35, 1.0), c.cap, patchM(K.head, [0, 1, -0.45]));
  for (const sg of [-1, 1]) mh.add(cap(0.2, 0.15), c.blush, patchM(K.head, [sg * 0.66, -0.36, 0.66], 1.014));
  G.head = mh.build();
  const mt = new Merge().add(sp, c.fuzz, mat(['s', K.th * 0.96]));
  if (K.fuzz) for (let i = 0; i < 16; i++) { const y = 1 - (i + 0.5) / 8, r = Math.sqrt(Math.max(0, 1 - y * y)) * K.th * 0.72, a = i * 2.39996;
    mt.add(sp2, i % 2 ? c.fuzz2 : c.fuzz, mat(['t', Math.cos(a) * r, y * K.th * 0.72, Math.sin(a) * r], ['s', K.th * 0.42])); }
  G.thorax = mt.build();
  // abdomen (pivot = waist): amber / dark bands, stinger nub
  const ma = new Merge();
  stripeBands(ma, [0, 0.62, 1.1, 1.58, 2.04, 2.5, PI], 24, mat(['t', 0, -0.01, K.abz], ['x', PI / 2], ['s', A[0], A[2], A[1]]), c.amber, c.dark);
  ma.add(geo.cone(K.sting * 0.45, K.sting, 10), c.sting, mat(['t', 0, -0.01, K.abz - A[2] - K.sting * 0.3], ['x', -PI / 2]));
  if (!K.fuzz) ma.add(sp2, c.dark, mat(['t', 0, 0, -0.04], ['s', 0.06, 0.06, 0.1]));
  G.abd = ma.build();
  const lr = 0.034, ll = 0.15;
  G.leg = new Merge().add(geo.capsule(lr, ll, 3, 8), c.limb, mat(['t', 0, -ll / 2, 0])).add(sp2, c.limb, mat(['t', 0, -ll - 0.01, 0.012], ['s', 0.05, 0.04, 0.06])).build();
  const tb = new Tube(undefined, { segs: 6, radial: 8, cap: 2 }); tb.bez(V3(0, 0, 0), V3(0, 0.15, 0), V3(0, 0.21, 0.11)).build(0.024, 0.021);
  G.ant = new Merge().add(tb.mesh.geometry, c.limb).add(sp2, c.limb, mat(['t', 0, 0.215, 0.12], ['s', 0.043])).build();
  return G;
}

export class Bee extends Rig {
  /** o: { parent, pos, rot, scale, seed, kind: 'bee' | 'wasp' }. 0.12 m long at scale 1 (wasp 0.13 m). Origin: body centre; feet with p.land = 1. */
  constructor(o = {}) {
    const kind = o.kind || 'bee', K = BEEK[kind];
    if (!K) throw new Error(`unknown bee kind "${kind}" (have: ${Object.keys(BEEK).join(' ')})`);
    super({ seed: 21, ...o }, K.X0, K.XT);
    this.kind = kind; this.K = K; this.length = kind === 'bee' ? 0.12 : 0.13;
    const c = K.col, inv = 1 / K.s, vc = vcMat(), G = once('bee|' + kind, () => beeGeo(K)), HD = K.head, hk = HD[0] / 0.25;
    const U = this.unit = group({ parent: this.rig, scale: K.s }), B = this.bodyG = group({ parent: U });
    mesh(G.thorax, vc, { parent: B, pos: [0, 0, 0.04] });
    this.abdG = group({ parent: B, pos: [0, 0, -0.1] }); mesh(G.abd, vc, { parent: this.abdG });
    const hc = this.headC = group({ parent: B, pos: [0, 0.05, 0.3] });
    mesh(G.head, vc, { parent: hc });
    const E = this.E = { r: 0.1 * hk, x: 0.108 * hk, y: 0.035, z: 0.14 * hk, yaw: 0.22, sc: [1, 1.1, 0.92] };
    this.eyes = [1, -1].map((sg) => {
      const e = makeEye(hc, { r: E.r, pos: [sg * E.x, E.y, E.z], rot: [0, sg * E.yaw, 0], sc: E.sc, s: sg, M: once('eyeM', eyeMats), lid: solid(c.head, { rim: 0.9 }), line: solid(c.brow, { flat: 0.5, rim: 0 }) });
      e.bg = group({ parent: hc });
      mesh(geo.capsule(K.browR, K.browLen, 4, 10), solid(c.brow, { rim: 0.3 }), { parent: e.bg, rot: [0, 0, PI / 2], scale: [1, 1, 0.7], cast: false });
      return e;
    });
    const mr = 0.042 * hk, my = -0.13 * hk;
    this.mouth = mesh(geo.torus(mr, 0.012, 6, 20, PI), solid(c.brow, { rim: 0 }), { parent: hc, pos: [0, my + mr, surfZ(HD, mr, my + mr) + 0.005], rot: [0.4, 0, PI], cast: false });
    this.ants = [['L', 1], ['R', -1]].map(([side, sg]) => { const g = group({ parent: hc, pos: [sg * 0.075, HD[1] * 0.86, 0.03] }); mesh(G.ant, vc, { parent: g }); return { side, s: sg, g }; });
    // four wings: folded along the back, or two soft blur discs when they beat
    this.wingM = toon(0xdff3ff, { transparent: true, opacity: 0.6, rim: 1.6, spec: 0.5, shin: 20 });
    this.discM = toon(0xffffff, { map: blurTex(), flat: 1, rim: 0, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
    const wk = K.wing, wgeo = geo.sphere(1, 16, 10), wy = Math.max(K.th, K.abd[1]) + 0.03;
    this.wingsG = [1, -1].map((sg) => { const g = group({ parent: B, pos: [sg * 0.07, wy, 0.02] });
      mesh(wgeo, this.wingM, { parent: group({ parent: g, rot: [-0.05, -sg * 0.52, -sg * 0.2] }), pos: [0, 0, -0.2 * wk], scale: [0.085, 0.01, 0.2 * wk] });
      mesh(wgeo, this.wingM, { parent: group({ parent: g, rot: [-0.05, -sg * 0.2, -sg * 0.18], pos: [0, 0.014, 0] }), pos: [0, 0, -0.3 * wk], scale: [0.115, 0.012, 0.3 * wk] });
      return g; });
    this.discs = [1, -1].map((sg) => ({ s: sg, m: mesh(geo.circle(1, 28), this.discM, { parent: B, pos: [sg * (0.07 + 0.29 * wk), wy + 0.13, 0], scale: [0.36 * wk, 0.27, 1], cast: false }) }));
    // legs: two walking pairs + the front pair as arms
    this.legs = [[1, 0.03, 0.05, 0.7], [-1, 0.03, 0.05, 0.7], [1, -0.1, 0.45, 0.55], [-1, -0.1, 0.45, 0.55]].map(([sg, z, lx, lz]) => { const g = group({ parent: B, pos: [sg * 0.12, -0.13, z] }); mesh(G.leg, vc, { parent: g }); return { s: sg, g, lx, lz }; });
    const limbM = solid(c.limb, { rim: 0.5 });
    this.arms = [['L', 1], ['R', -1]].map(([side, sg]) => {
      const hose = new Hose(0.032, limbM, { endRadius: 0.03, segs: 7, radial: 8 }); B.add(hose.mesh);
      const hand = mesh(geo.sphere(0.052, 12, 9), limbM, { parent: B }), sl = this._slot('arm' + side, B, [0, 0, 0]); sl.scale.setScalar(inv);
      return { side, s: sg, hose, hand, slot: sl };
    });
    this._slot('head', hc, [0, HD[1], 0]).scale.setScalar(inv);
    this.reset(0);
  }
  reset(t = 0) {
    const s = this.K.s;
    return this._reset(t, { wings: 1, land: 0, waggle: 0, headYaw: 0, headPitch: 0, headTilt: 0, antL: 0, antR: 0, hover: 0, armL: [0.19 * s, -0.26 * s, 0.2 * s], armR: [-0.19 * s, -0.26 * s, 0.2 * s] });
  }
  /** hover wobble when flying (fades out with p.land), antenna twitches, small looks */
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 7.7; p.hover += amt;
    p.headTilt += 0.04 * noise1(t * 0.6, sd) * amt; p.lookX += 0.08 * noise1(t * 0.8, sd + 4) * amt;
    p.antL += 0.3 * noise1(t * 1.7, sd + 8) * amt; p.antR += 0.3 * noise1(t * 1.7, sd + 12) * amt;
    return this;
  }
  apply() {
    const p = this.p, K = this.K, t = this.t, sd = this.seed * 9.3, inv = 1 / K.s, E = this.E; this._place();
    const land = clamp(p.land), wg = clamp(p.wings), wag = clamp(p.waggle), hov = p.hover * (1 - land), ws = Math.sin(t * TAU * 12.3 + sd);
    this.root.position.y += hov * 0.012 * p.scale * Math.sin(t * 3.3 + sd); this.root.position.x += hov * 0.006 * p.scale * noise1(t * 1.1, sd);
    const B = this.bodyG, fp = K.flyPitch * (1 - land);
    B.position.set(wag * 0.03 * ws, land * K.stand, 0);
    B.rotation.set(-fp + hov * 0.05 * Math.sin(t * 2.1 + sd), -wag * 0.14 * ws, hov * 0.06 * Math.sin(t * 2.7 + sd * 2), 'YXZ');
    this.abdG.rotation.set(-0.18 * (1 - land), wag * 0.6 * ws, 0);
    this.headC.rotation.set(p.headPitch + p.xPitch + fp * 0.85, p.headYaw, p.headTilt + p.xTilt, 'YXZ');
    for (const A of this.ants) A.g.rotation.set((p['ant' + A.side] + p.xAnt) * 0.5, 0, -A.s * 0.38);
    // wings
    const fr = Math.floor(t * 30 + 0.01), fk = hash(fr * 3.1 + sd);
    this.wingM.uniforms.uOpacity.value = 0.62 * (1 - wg); for (const g of this.wingsG) g.visible = wg < 0.98;
    this.discM.uniforms.uOpacity.value = wg * (0.45 + 0.2 * fk);
    for (const D of this.discs) { D.m.visible = wg > 0.02; D.m.rotation.set(-0.6 + 0.2 * (fk - 0.5), 0, D.s * (0.42 + 0.3 * (hash(fr * 1.7 + sd + D.s) - 0.5)), 'ZXY'); }
    for (const L of this.legs) L.g.rotation.set(lerp(0.45, L.lx, land), 0, L.s * lerp(0.25, L.lz, land));
    // arms reach for their targets (body space, metres at scale 1)
    for (const A of this.arms) { const tg = p['arm' + A.side]; _a.set(tg[0] * inv, tg[1] * inv, tg[2] * inv); _hip.set(A.s * 0.13, -0.1, 0.14);
      _d.subVectors(_a, _hip); const len = _d.length(), mx = K.armL * 0.98; if (len > mx) _a.copy(_hip).addScaledVector(_d, mx / len);
      limb(A.hose, _hip, _a, _h.set(A.s * 0.7, -0.6, -0.2), K.armL); A.hand.position.copy(_a); A.slot.position.copy(_a); }
    // face
    const sm = clamp(p.smile, -1.5, 1.6); this.mouth.scale.set(1, Math.abs(sm) < 0.1 ? 0.1 : sm, 1);
    const blink = this._blink(3.3, 0.16), bk = E.r / 0.1;
    for (const e of this.eyes) { const sg = e.s, by = E.y + (0.118 + p.browY) * bk, bx = sg * (E.x + 0.004), dy = (by - E.y) / (E.r * E.sc[1] * 1.09);
      e.set(p.lookX + p.xLookX - sg * E.yaw / 0.55, p.lookY + p.xLookY, p.lidU, p.lidD, p.lidTilt, p.pupil, blink, p.eyeScale);
      const zE = Math.abs(dy) < 1 ? E.z + E.r * E.sc[2] * 1.09 * Math.sqrt(1 - dy * dy) : 0;
      e.bg.position.set(bx, by, Math.max(surfZ(K.head, bx, by), zE) + 0.013); e.bg.rotation.set(-0.4, 0, sg * p.browRot); }
    this.root.updateMatrixWorld(true);
    return this;
  }
}

/**
 * The waggle dance as a path: u = phase in circuits (one circuit = a straight waggling run, then a return loop; the loop
 * alternates right / left). → { x, z, yaw, waggle } in metres around the dance centre. o: { len: 0.5, turn: 1, dir: 0 (heading of the run) }
 */
export function waggleRun(u, o = {}) {
  const len = o.len ?? 0.5, turn = o.turn ?? 1, dir = o.dir ?? 0, k = Math.floor(u), f = u - k, side = (((k % 2) + 2) % 2) ? -1 : 1;
  const RUN = 0.42, L2 = len / 2, W = 0.42 * len * turn, c1 = 0.55 * W, c2 = 0.5 * len;
  let x, z, dx, dz, wag = 0;
  if (f < RUN) { const v = f / RUN; x = 0; z = lerp(-L2, L2, v); dx = 0; dz = 1; wag = clamp(v * 8) * clamp((1 - v) * 8); }
  else { // two cubic Béziers: end of the run → widest point of the loop → start of the run (the heading never jumps)
    const v = (f - RUN) / (1 - RUN) * 2, second = v >= 1, q = second ? v - 1 : v, r = 1 - q;
    const P = second ? [[W, 0], [W, -c2], [0, -L2 - c1], [0, -L2]] : [[0, L2], [0, L2 + c1], [W, c2], [W, 0]];
    const bz = (i) => r * r * r * P[0][i] + 3 * r * r * q * P[1][i] + 3 * r * q * q * P[2][i] + q * q * q * P[3][i];
    const db = (i) => 3 * r * r * (P[1][i] - P[0][i]) + 6 * r * q * (P[2][i] - P[1][i]) + 3 * q * q * (P[3][i] - P[2][i]);
    x = bz(0) * side; z = bz(1); dx = db(0) * side; dz = db(1);
  }
  const cs = Math.cos(dir), sn = Math.sin(dir);
  return { x: x * cs + z * sn, z: -x * sn + z * cs, yaw: Math.atan2(dx, dz) + dir, waggle: wag };
}

/** simple striped bee for the swarms (length 1, belly at y ≈ −0.2); one geometry → instanced */
function miniBee(wings) {
  const sp = geo.sphere(1, 10, 7), m = new Merge();
  stripeBands(m, [0, 0.6, 1.1, 1.6, 2.1, 2.55, PI], 10, mat(['t', 0, 0, -0.14], ['x', PI / 2], ['s', 0.24, 0.36, 0.22]), 0xffb52e, 0x4a2c1c);
  m.add(sp, 0xe8a13a, mat(['t', 0, 0.02, 0.16], ['s', 0.21])).add(sp, 0x4a2c1c, mat(['t', 0, 0, 0.38], ['s', 0.17, 0.16, 0.15]));
  if (wings) for (const sg of [-1, 1]) m.add(sp, 0xe6f4ff, mat(['t', sg * 0.07, 0.2, 0.1], ['y', -sg * 0.3], ['x', -0.12], ['t', 0, 0, -0.26], ['s', 0.1, 0.02, 0.28]));
  return m.build();
}
function miniWings() {
  const m = new Merge(), ci = geo.circle(1, 14);
  for (const sg of [-1, 1]) m.add(ci, 0xffffff, mat(['t', sg * 0.4, 0.36, 0.05], ['z', sg * 0.42], ['x', -0.6], ['s', 0.42, 0.3, 1]));
  return m.build();
}
const instanced = (g, m, n, root, cast) => { const im = new THREE.InstancedMesh(g, m, n); im.frustumCulled = false; if (cast) im.layers.enable(1); track(im); root.add(im); return im; };

/**
 * A swarm cluster: a dense, slowly crawling beard of bees hanging from its origin (2 draw calls).
 * o: { parent, pos, rot, scale, n: 60, r: 0.3 (widest radius), size: 0.1 (length of one bee), seed } → { root, update(t), height, bottom }
 */
export function swarmCluster(o = {}) {
  const n = o.n ?? 60, r = o.r ?? 0.3, size = o.size ?? 0.1, seed = o.seed ?? 1, H = r * 2.3, root = place(group(), o);
  const rho = (v) => r * (v < 0.35 ? 0.78 + 0.22 * Math.sin(PI / 2 * v / 0.35) : Math.sqrt(Math.max(0, 1 - ((v - 0.35) / 0.65) ** 2)));
  const pts = [[0.0001, -H * 0.97]]; for (let i = 19; i >= 0; i--) pts.push([Math.max(0.0001, rho(i / 20) * 0.9 - size * 0.12), -H * (i / 20) * 0.97]); pts.push([0.0001, 0]);
  mesh(geo.lathe(pts, 20), solid(0x6b421c, { rim: 0.3 }), { parent: root });
  const im = instanced(once('miniBeeW', () => miniBee(true)), vcMat(0.6), n, root, true);
  // spread the bees evenly over the surface (area ∝ radius), golden-angle around
  const cdf = [0]; for (let j = 0; j < 64; j++) cdf.push(cdf[j] + rho((j + 0.5) / 64));
  const base = []; for (let i = 0, j = 0; i < n; i++) { const tg = (i + 0.5) / n * cdf[64]; while (j < 63 && cdf[j + 1] < tg) j++;
    base.push({ v: (j + (tg - cdf[j]) / (cdf[j + 1] - cdf[j])) / 64, a: i * 2.39996 + seed, h: hash(i * 5.3 + seed) * TAU, s: 0.88 + 0.24 * hash(i * 2.9 + seed) }); }
  const update = (t) => {
    for (let i = 0; i < n; i++) { const b = base[i];
      const v = clamp(b.v + 0.045 * noise1(t * 0.13 + i * 3.1, seed + i), 0.03, 0.985), rr = rho(v), a = b.a + 0.3 * noise1(t * 0.11 + i * 1.7, seed + i + 50) * r / Math.max(rr, 0.35 * r);
      const dr = (rho(v + 0.01) - rho(v - 0.01)) / 0.02, ca = Math.cos(a), sa = Math.sin(a), psi = b.h + 1.4 * noise1(t * 0.09 + i, seed + i + 99);
      _g.set(ca * H, dr, sa * H).normalize(); _c.set(-sa, 0, ca); _d.crossVectors(_g, _c).normalize();      // outward normal, around, along
      _f.copy(_c).multiplyScalar(Math.cos(psi)).addScaledVector(_d, Math.sin(psi)).normalize(); _h.crossVectors(_g, _f);
      _q.setFromRotationMatrix(_m.makeBasis(_h, _g, _f));
      _a.set(ca * rr, -H * v, sa * rr).addScaledVector(_g, size * 0.14);
      im.setMatrixAt(i, _m.compose(_a, _q, _b.setScalar(size * b.s)));
    }
    im.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { root, update, n, height: H, bottom: [0, -H, 0] };
}

/**
 * A loose flying cloud of bees (2 draw calls). o: { parent, pos, rot, scale, n: 40, r: 1 (radius), size: 0.1, speed: 1, seed } → { root, update(t) }
 */
export function swarmCloud(o = {}) {
  const n = o.n ?? 40, r = o.r ?? 1, size = o.size ?? 0.1, seed = o.seed ?? 1, speed = o.speed ?? 1, root = place(group(), o);
  const wm = toon(0xffffff, { map: blurTex(), flat: 1, rim: 0, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
  const body = instanced(once('miniBee', () => miniBee(false)), vcMat(0.6), n, root, true), wing = instanced(once('miniWings', miniWings), wm, n, root, false);
  const B = []; for (let i = 0; i < n; i++) { const h = (k) => hash(i * 7.31 + k * 13.7 + seed * 3.3), y = 1 - 2 * h(1), rr = Math.sqrt(1 - y * y), a = h(2) * TAU, d = r * 0.55 * Math.cbrt(h(3));
    B.push({ c: [Math.cos(a) * rr * d, y * d * 0.8, Math.sin(a) * rr * d], amp: [r * (0.2 + 0.3 * h(4)), r * (0.1 + 0.2 * h(5)), r * (0.2 + 0.3 * h(6))],
      w: [0.8 + 1.4 * h(7), 1.1 + 1.6 * h(8), 0.8 + 1.4 * h(9)], ph: [h(10) * TAU, h(11) * TAU, h(12) * TAU], s: 0.85 + 0.3 * h(13) }); }
  const update = (t) => {
    const T = t * speed;
    for (let i = 0; i < n; i++) { const b = B[i], a0 = b.w[0] * T + b.ph[0], a1 = b.w[1] * T + b.ph[1], a2 = b.w[2] * T + b.ph[2];
      _a.set(b.c[0] + b.amp[0] * Math.sin(a0), b.c[1] + b.amp[1] * Math.sin(a1), b.c[2] + b.amp[2] * Math.cos(a2));
      const vx = b.amp[0] * b.w[0] * Math.cos(a0), vy = b.amp[1] * b.w[1] * Math.cos(a1), vz = -b.amp[2] * b.w[2] * Math.sin(a2);
      _q.setFromEuler(_e.set(-0.3 - clamp(vy / r, -0.4, 0.4), Math.atan2(vx, vz), 0, 'YXZ'));
      _m.compose(_a, _q, _b.setScalar(size * b.s)); body.setMatrixAt(i, _m); wing.setMatrixAt(i, _m);
    }
    body.instanceMatrix.needsUpdate = true; wing.instanceMatrix.needsUpdate = true;
    wm.uniforms.uOpacity.value = 0.42 + 0.2 * hash(Math.floor(t * 30 + 0.01) * 1.3 + seed);
  };
  update(0);
  return { root, update, n };
}

// ═════════════════════════ MOSQUITO ═════════════════════════
const MOZ_X = { lidU: 0.1, lidD: 0.05, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, pupil: 1.1, eyeScale: 1, xTilt: 0, xLookX: 0, xLookY: 0 };
export const MOSQUITO_EXPR = {
  neutral: {},
  smug: { lidU: 0.5, lidD: 0.28, lidTilt: 0.12, browRot: 0.14, browY_L: 0.03, xTilt: 0.14, xLookX: 0.3, pupil: 0.95 },
  delighted: { lidU: 0, lidD: 0.5, browY: 0.04, browRot: -0.14, pupil: 1.3, eyeScale: 1.08 },
  unbothered: { lidU: 0.58, lidD: 0.1, browY: -0.012, xLookX: -0.4, pupil: 0.9 },
};
const MOZ = { s: 0.1, stand: 0.43, head: [0.19, 0.18, 0.17], col: { body: 0x8d8494, head: 0x9a90a2, dark: 0x5f5768, straw: 0xe0bd94, strawTip: 0x9a6a4a, abd: 0xa79cae, blood: 0xe8453c, brow: 0x3a3340, blush: 0xd98aa0 } };
function mozGeo() {
  const c = MOZ.col, sp = geo.sphere(1, 24, 16), sp2 = geo.sphere(1, 12, 9), G = {}, HD = MOZ.head;
  const cap = (ax, ay) => { const q = makeCap(1, 5, 20); q.set(ax, ay); return q.geometry; };
  const mh = new Merge().add(sp, c.head, mat(['s', ...HD]));
  for (const sg of [-1, 1]) { mh.add(cap(0.2, 0.15), c.blush, patchM(HD, [sg * 0.7, -0.4, 0.6], 1.014));
    mh.add(geo.capsule(0.016, 0.1, 3, 6), c.dark, mat(['t', sg * 0.06, HD[1] * 0.8, 0.07], ['z', -sg * 0.5], ['x', 0.5], ['t', 0, 0.06, 0]));
    mh.add(sp2, c.dark, mat(['t', sg * 0.06, HD[1] * 0.8, 0.07], ['z', -sg * 0.5], ['x', 0.5], ['t', 0, 0.13, 0], ['s', 0.032])); }
  G.head = mh.build();
  G.thorax = new Merge().add(sp, c.body, mat(['t', 0, 0.02, 0.08], ['s', 0.17, 0.18, 0.2])).build();
  const ma = new Merge(); stripeBands(ma, [0, 0.7, 1.15, 1.6, 2.05, 2.5, PI], 20, mat(['t', 0, -0.02, -0.22], ['x', PI / 2], ['s', 0.11, 0.24, 0.105]), 0xffffff, 0xd2cad8);
  G.abd = ma.build();
  // straw (pivot at its root, pointing +Z) and one bent leg (hip at the origin, knee up and out along +X)
  G.straw = new Merge().add(geo.capsule(0.028, 0.4, 4, 10), c.straw, mat(['t', 0, 0, 0.2], ['x', PI / 2])).add(geo.capsule(0.03, 0.05, 4, 10), c.strawTip, mat(['t', 0, 0, 0.41], ['x', PI / 2])).build();
  const seg = (mg, a, b, r) => { _a.set(a[0], a[1], 0); _b.set(b[0], b[1], 0); const d = _c.subVectors(_b, _a), L = d.length();
    mg.add(geo.capsule(r, L, 3, 8), c.dark, new THREE.Matrix4().compose(_a.clone().lerp(_b, 0.5), new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()), ONE)); };
  const ml = new Merge(), knee = [0.21, 0.17], foot = [0.36, -0.3]; seg(ml, [0, 0], knee, 0.026); seg(ml, knee, foot, 0.023);
  ml.add(sp2, c.dark, mat(['t', knee[0], knee[1], 0], ['s', 0.034])).add(sp2, c.dark, mat(['t', foot[0] + 0.012, foot[1], 0], ['s', 0.042, 0.03, 0.036]));
  G.leg = ml.build();
  return G;
}

export class Mosquito extends Rig {
  /** o: { parent, pos, rot, scale, seed }. 0.1 m long at scale 1 (straw not counted). Origin: body centre; feet with p.land = 1. */
  constructor(o = {}) {
    super({ seed: 31, ...o }, MOZ_X, MOSQUITO_EXPR);
    const K = this.K = MOZ, c = K.col, inv = 1 / K.s, vc = vcMat(), G = once('mosquito', mozGeo), HD = K.head;
    const U = this.unit = group({ parent: this.rig, scale: K.s }), B = this.bodyG = group({ parent: U });
    mesh(G.thorax, vc, { parent: B });
    this.abdM = toon(c.abd, { vcol: true, rim: 0.9, spec: 0.25, shin: 30 });
    this.abdG = group({ parent: B, pos: [0, 0, -0.08] }); mesh(G.abd, this.abdM, { parent: this.abdG });
    const hc = this.headC = group({ parent: B, pos: [0, 0.06, 0.32] });
    mesh(G.head, vc, { parent: hc });
    const E = this.E = { r: 0.092, x: 0.098, y: 0.03, z: 0.1, yaw: 0.25, sc: [1, 1.1, 0.92] };
    this.eyes = [1, -1].map((sg) => {
      const e = makeEye(hc, { r: E.r, pos: [sg * E.x, E.y, E.z], rot: [0, sg * E.yaw, 0], sc: E.sc, s: sg, M: once('eyeM', eyeMats), lid: solid(c.head, { rim: 0.9 }), line: solid(c.brow, { flat: 0.5, rim: 0 }) });
      e.bg = group({ parent: hc });
      mesh(geo.capsule(0.017, 0.062, 4, 10), solid(c.brow, { rim: 0.3 }), { parent: e.bg, rot: [0, 0, PI / 2], scale: [1, 1, 0.7], cast: false });
      return e;
    });
    this.strawG = group({ parent: hc, pos: [0, -0.085, 0.12] }); mesh(G.straw, vc, { parent: this.strawG });
    this.wingM = toon(0xdff3ff, { transparent: true, opacity: 0.6, rim: 1.6, spec: 0.5, shin: 20 });
    this.discM = toon(0xffffff, { map: blurTex(), flat: 1, rim: 0, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
    const wgeo = geo.sphere(1, 16, 10);
    this.wingsG = [1, -1].map((sg) => { const g = group({ parent: B, pos: [sg * 0.05, 0.215, 0.04], rot: [-0.08, -sg * 0.2, -sg * 0.15] });
      mesh(wgeo, this.wingM, { parent: g, pos: [0, 0, -0.3], scale: [0.075, 0.009, 0.3] }); return g; });
    this.discs = [1, -1].map((sg) => ({ s: sg, m: mesh(geo.circle(1, 28), this.discM, { parent: B, pos: [sg * 0.36, 0.33, 0.02], scale: [0.36, 0.2, 1], cast: false }) }));
    // six bent legs: [side, hip z, yaw when landed (+ = forward), roll in flight, yaw in flight]
    this.legs = [[1, 0.18, 0.6, -0.4, 0.5], [-1, 0.18, 0.6, -0.4, 0.5], [1, 0.08, 0, -0.45, -0.1], [-1, 0.08, 0, -0.45, -0.1], [1, -0.02, -0.7, 0.6, -1.1], [-1, -0.02, -0.7, 0.6, -1.1]].map(([sg, z, yl, rf, yf]) => {
      const g = group({ parent: B, pos: [sg * 0.1, -0.1, z] }); mesh(G.leg, vc, { parent: g }); return { s: sg, g, yl, rf, yf }; });
    this._slot('head', hc, [0, HD[1], 0]).scale.setScalar(inv);
    this.reset(0);
  }
  reset(t = 0) { return this._reset(t, { wings: 1, land: 0, drink: 0, headYaw: 0, headPitch: 0, headTilt: 0, hover: 0 }); }
  /** nervous hover when flying (fades out with p.land), small looks */
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 6.1; p.hover += amt;
    p.headTilt += 0.05 * noise1(t * 0.7, sd) * amt; p.lookX += 0.1 * noise1(t * 0.9, sd + 4) * amt;
    return this;
  }
  apply() {
    const p = this.p, K = this.K, t = this.t, sd = this.seed * 4.9, E = this.E; this._place();
    const land = clamp(p.land), wg = clamp(p.wings), dk = clamp(p.drink), hov = p.hover * (1 - land);
    this.root.position.y += hov * 0.009 * p.scale * Math.sin(t * 5.3 + sd); this.root.position.x += hov * 0.007 * p.scale * noise1(t * 2.3, sd);
    const B = this.bodyG, fp = 0.3 * (1 - land);
    B.position.set(0, land * K.stand, 0);
    B.rotation.set(-fp, 0, hov * 0.08 * Math.sin(t * 3.7 + sd), 'YXZ');
    this.headC.rotation.set(p.headPitch + fp * 0.8 + 0.1 * dk, p.headYaw, p.headTilt + p.xTilt, 'YXZ');
    this.strawG.rotation.x = lerp(0.5, 1.1, dk);                       // the straw tips down (its tip ends just under the feet plane)
    // the abdomen fills up (with a little pumping) and turns red
    const fill = ease.inOut(dk), pump = 0.03 * dk * (1 - 0.6 * dk) * Math.sin(t * 11 + sd);
    this.abdG.scale.set(1 + 0.85 * fill + pump, 1 + 0.95 * fill + pump, 1 + 0.22 * fill); this.abdG.rotation.x = -0.12 - 0.22 * fill;
    this.abdM.color.set(K.col.abd).lerp(_cb.set(K.col.blood), fill); this.abdM.uniforms.uSpec.value = 0.25 + 0.5 * fill;
    const fr = Math.floor(t * 30 + 0.01), fk = hash(fr * 3.1 + sd);
    this.wingM.uniforms.uOpacity.value = 0.62 * (1 - wg); for (const g of this.wingsG) g.visible = wg < 0.98;
    this.discM.uniforms.uOpacity.value = wg * (0.45 + 0.2 * fk);
    for (const D of this.discs) { D.m.visible = wg > 0.02; D.m.rotation.set(-0.6 + 0.2 * (fk - 0.5), 0, D.s * (0.42 + 0.3 * (hash(fr * 1.7 + sd + D.s) - 0.5)), 'ZXY'); }
    for (const L of this.legs) { const yw = lerp(L.yf, L.yl, land); L.g.rotation.set(0, L.s > 0 ? -yw : PI + yw, lerp(L.rf, 0, land)); }
    const blink = this._blink(3.6, 0.16);
    for (const e of this.eyes) { const sg = e.s, by = E.y + 0.108 + p.browY + (sg > 0 ? p.browY_L : 0), bx = sg * (E.x + 0.004), dy = (by - E.y) / (E.r * E.sc[1] * 1.09);
      e.set(p.lookX + p.xLookX - sg * E.yaw / 0.55, p.lookY + p.xLookY, p.lidU, p.lidD, p.lidTilt, p.pupil, blink, p.eyeScale);
      const zE = Math.abs(dy) < 1 ? E.z + E.r * E.sc[2] * 1.09 * Math.sqrt(1 - dy * dy) : 0;
      e.bg.position.set(bx, by, Math.max(surfZ(K.head, bx, by), zE) + 0.012); e.bg.rotation.set(-0.4, 0, sg * p.browRot); }
    this.root.updateMatrixWorld(true);
    return this;
  }
}

// ═════════════════════════ PROPS ═════════════════════════
const BARK = 0x8a5a3a, BARK_D = 0x6e4630, BARK_L = 0xa87248, CUT = 0xeac592, LEAF = 0x4fb85f, LEAF_L = 0x7dd66c, WOOD = 0xdba56f, WOOD_D = 0x9a6240;
const FRY = 0xffe08a, FRY_D = 0xf6c65a, UPV = V3(0, 1, 0);
/** adds a round stick from a to b (radius r) to a Merge */
function stick(mg, a, b, r, col) {
  const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
  mg.add(geo.capsule(1, 4, 3, 8), col, new THREE.Matrix4().compose(V3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new THREE.Quaternion().setFromUnitVectors(UPV, d.normalize()), V3(r, (L + 2 * r) / 6, r)));
}

/**
 * A leafy perch along X (thick end at −X), origin at its middle (on the branch axis). o: { parent, pos, rot, scale, len: 1.6, leaves: true, flip: false, seed }
 * → { root, spots: local [x, y, z] on top of the branch every 0.21 m, spot(i) → world [x, y, z], len }.  Twigs and leaves grow to the back (−Z).
 */
export function birdBranch(o = {}) {
  const len = o.len ?? 1.6, seed = o.seed ?? 1, root = place(group(), o), h = (k) => hash(seed * 9.7 + k * 3.31), N = 14;
  const yAt = (x) => 0.06 * len * Math.sin((x / len + 0.5) * PI * 0.85), zAt = (x) => 0.025 * len * Math.sin((x / len + 0.5) * 4.2 + seed), rAt = (x) => lerp(0.055, 0.032, x / len + 0.5);
  const tb = new Tube(undefined, { segs: N, radial: 10, cap: 3, capStart: true });
  for (let i = 0; i <= N; i++) { const x = lerp(-len / 2, len / 2, i / N); tb.P[i].set(x, yAt(x), zAt(x)); }
  tb.build((u) => lerp(0.055, 0.032, u));
  const mg = new Merge().add(tb.mesh.geometry, (x, y, z, c) => c.set(BARK_D).lerp(_cb.set(BARK), clamp(0.5 + (y - yAt(x)) / 0.08)));
  const leaf = geo.sphere(1, 10, 7), leafAt = (p, yaw, pitch, s, k) => mg.add(leaf, k % 2 ? LEAF : LEAF_L, mat(['t', p[0], p[1], p[2]], ['y', yaw], ['x', pitch], ['t', 0, 0, 0.085 * s], ['s', 0.05 * s, 0.014 * s, 0.1 * s]));
  const nt = Math.max(2, Math.round(len / 0.45));
  for (let i = 0; i < nt; i++) {
    const x = lerp(-len / 2 + 0.2, len / 2 - 0.1, (i + 0.5) / nt) + (h(i) - 0.5) * 0.1, a = [x, yAt(x), zAt(x)], up = i % 2 ? 1 : -0.35, tl = 0.16 + 0.1 * h(i + 20);
    const b = [x + (h(i + 40) - 0.3) * 0.12, a[1] + up * tl * 0.8, a[2] - tl * (0.7 + 0.3 * h(i + 60))];
    stick(mg, a, b, 0.016, BARK);
    if (o.leaves !== false) for (let j = 0; j < 3; j++) leafAt(b, PI + (j - 1) * 0.9 + (h(i * 7 + j) - 0.5) * 0.5, -0.35 * up + (h(i * 5 + j + 3) - 0.5) * 0.5, 1 + 0.3 * h(i + j * 11), i + j);
  }
  if (o.leaves !== false) { const x = len / 2, e = [x, yAt(x), zAt(x)]; for (let j = 0; j < 4; j++) leafAt(e, PI / 2 + (j - 1.5) * 0.55, -0.2 + 0.25 * (j % 2), 1.15, j); }
  const sx = o.flip ? -1 : 1; mesh(mg.build(), vcMat(0.5), { parent: root, scale: [sx, 1, 1] });      // flip: thin end toward −X
  const spots = []; for (let x = -len / 2 + 0.16; x <= len / 2 - 0.12; x += 0.21) spots.push([sx * x, yAt(x) + rAt(x) * 0.96, zAt(x)]);
  const spot = (i) => { root.updateWorldMatrix(true, false); const s = spots[((i % spots.length) + spots.length) % spots.length], v = root.localToWorld(V3(s[0], s[1], s[2])); return [v.x, v.y, v.z]; };
  return { root, spots, spot, len };
}

/** White wooden beehive box on a stand with a landing board (0.56 × 0.77 × 0.56 m, front = +Z). Anchors: entrance, board, top. o: { parent, pos, rot, scale, color } */
export function hiveBox(o = {}) {
  const root = place(group(), o), mg = new Merge(), rb = geo.rbox;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mg.add(rb(0.07, 0.14, 0.07, 0.015), WOOD_D, mat(['t', sx * 0.2, 0.07, sz * 0.19]));     // stand
  mg.add(rb(0.54, 0.045, 0.52, 0.012), WOOD, mat(['t', 0, 0.16, 0]));                                                    // bottom board
  mg.add(rb(0.44, 0.03, 0.2, 0.01), WOOD, mat(['t', 0, 0.148, 0.33], ['x', 0.28]));                                       // landing board
  mg.add(rb(0.5, 0.27, 0.5, 0.02), o.color ?? 0xfffaf0, mat(['t', 0, 0.315, 0])).add(rb(0.5, 0.25, 0.5, 0.02), 0xf1e9da, mat(['t', 0, 0.578, 0]));
  mg.add(rb(0.3, 0.035, 0.03, 0.01), 0x2a1d18, mat(['t', 0, 0.2, 0.245]));                                                // entrance slot
  for (const y of [0.34, 0.6]) mg.add(rb(0.14, 0.035, 0.02, 0.01), 0xd6cbb6, mat(['t', 0, y, 0.246]));                     // hand holds
  mg.add(rb(0.56, 0.07, 0.56, 0.02), 0xb8c2d0, mat(['t', 0, 0.735, 0]));                                                  // metal cover
  mesh(mg.build(), vcMat(0.5), { parent: root });
  return withAnchors(root, { entrance: [0, 0.2, 0.27], board: [0, 0.175, 0.36], top: [0, 0.77, 0] });
}

/** A chunk of trunk (r 0.36, 1.5 m) with a dark knothole facing +Z — a candidate home. Anchors: hole, top. o: { parent, pos, rot, scale, h: 1.5 } */
export function treeHollow(o = {}) {
  const root = place(group(), o), mg = new Merge(), R = 0.36, Ht = o.h ?? 1.5, hy = Math.min(0.86, Ht - 0.4);
  const prof = [[0.0001, 0], [R * 1.28, 0], [R * 1.1, 0.12], [R, 0.32], [R * 0.97, 0.8], [R, 1.1], [R * 0.95, Ht - 0.03], [R * 0.9, Ht]].map((p) => new THREE.Vector2(p[0], p[1]));
  mg.add(new THREE.LatheGeometry(prof, 22), (x, y, z, c) => c.set(BARK_D).lerp(_cb.set(BARK), clamp(y / 0.5)));
  mg.add(geo.circle(R * 0.9, 22), CUT, mat(['t', 0, Ht, 0], ['x', -PI / 2]));
  for (const k of [0.3, 0.58]) mg.add(geo.torus(R * k, 0.012, 5, 22), 0xcfa26a, mat(['t', 0, Ht, 0], ['x', PI / 2]));
  mg.add(geo.sphere(1, 16, 10), 0x24160f, mat(['t', 0, hy, R * 0.93], ['s', 0.15, 0.19, 0.03]));                          // the hole
  mg.add(geo.torus(0.165, 0.045, 8, 22), BARK_L, mat(['t', 0, hy, R * 0.96], ['s', 1, 1.26, 0.8]));                       // its rim
  stick(mg, [R * 0.8, Ht * 0.7, 0.05], [R * 0.8 + 0.2, Ht * 0.7 + 0.14, 0.1], 0.06, BARK);                               // broken stub
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.6; mg.add(geo.sphere(1, 10, 7), BARK_D, mat(['t', Math.cos(a) * R * 1.15, 0.04, Math.sin(a) * R * 1.15], ['y', -a], ['s', 0.2, 0.08, 0.11])); }
  mesh(mg.build(), vcMat(0.4), { parent: root });
  return withAnchors(root, { hole: [0, hy, R + 0.02], top: [0, Ht, 0] });
}

/** A birdhouse on a post (1.69 m; the house alone with post: false). Anchors: hole, perch, roof. o: { parent, pos, rot, scale, color, roof, post: true } */
export function birdhouse(o = {}) {
  const root = place(group(), o), mg = new Merge(), post = o.post !== false, y0 = post ? 1.15 : 0, rr = 0.215;
  if (post) mg.add(geo.cyl(0.035, 0.045, 1.15, 10), WOOD_D, mat(['t', 0, 0.575, 0]));
  mg.add(geo.rbox(0.36, 0.03, 0.34, 0.01), WOOD, mat(['t', 0, y0 + 0.015, 0.02]));
  mg.add(geo.rbox(0.3, 0.3, 0.26, 0.02), o.color ?? 0x7ec8e3, mat(['t', 0, y0 + 0.18, 0]));
  mg.add(geo.cyl(rr, rr, 0.36, 3), o.roof ?? C.red, mat(['t', 0, y0 + 0.31 + 0.35 * rr, 0], ['s', 1, 0.7, 1], ['x', -PI / 2]));   // solid gable roof
  mg.add(geo.sphere(1, 14, 8), 0x24160f, mat(['t', 0, y0 + 0.2, 0.126], ['s', 0.058, 0.058, 0.012]));
  mg.add(geo.torus(0.062, 0.014, 6, 20), 0xfffaf0, mat(['t', 0, y0 + 0.2, 0.131]));
  stick(mg, [0, y0 + 0.1, 0.12], [0, y0 + 0.1, 0.22], 0.014, WOOD);
  mesh(mg.build(), vcMat(0.5), { parent: root });
  return withAnchors(root, { hole: [0, y0 + 0.2, 0.15], perch: [0, y0 + 0.114, 0.2], roof: [0, y0 + 0.31 + 1.05 * rr, 0] });
}

/** One fry (0.11 m, long axis X, origin at its middle): attach it to a beak, or put it in a hand. o: { parent, pos, rot, scale } */
export function fry(o = {}) {
  const g = place(group(), o); mesh(geo.rbox(0.11, 0.018, 0.018, 0.006), solid(FRY, { rim: 0.6 }), { parent: g, rot: [0.3, 0, 0] });
  return g;
}
/** A striped paper cone of fries (0.27 m tall, origin at the grip in the middle of the cone). o: { parent, pos, rot, scale, n: 9, color } */
export function fries(o = {}) {
  const n = o.n ?? 9, root = place(group(), o), mg = new Merge(), prof = [[0.012, -0.12], [0.075, 0.08], [0.066, 0.08], [0.006, -0.112]].map((p) => new THREE.Vector2(p[0], p[1]));
  for (let i = 0; i < 12; i++) mg.add(new THREE.LatheGeometry(prof, 2, i / 12 * TAU, TAU / 12), i % 2 ? (o.color ?? C.red) : 0xfffaf0);
  const fg = geo.rbox(0.017, 0.15, 0.017, 0.006);
  for (let i = 0; i < n; i++) { const a = i * 2.39996, rr = 0.045 * Math.sqrt((i + 0.5) / n), hgt = 0.03 + 0.05 * hash(i * 3.7 + 1);
    mg.add(fg, i % 3 ? FRY : FRY_D, mat(['t', Math.cos(a) * rr, hgt, Math.sin(a) * rr], ['y', -a], ['z', -0.07 - 0.3 * rr / 0.045], ['y', hash(i) * 3])); }
  mesh(mg.build(), vcMat(0.5), { parent: root });
  return withAnchors(root, { top: [0, 0.14, 0] });
}

/**
 * A big daisy (0.5 m across on a 0.62 m stem, origin at the foot of the stem, facing +Z and up). Its petals hide a bullseye that
 * only a bee can see: setUV(k) fades the magenta-violet pattern in (k = 0..1).
 * o: { parent, pos, rot, scale, color (petals), centre, uv: 0, petals: 13, h: 0.62, tilt: 0.95 } → { root, head, setUV(k), anchor('centre') }
 */
export function flower(o = {}) {
  const root = place(group(), o), col = o.color ?? 0xfffdf5, n = o.petals ?? 13, Hh = o.h ?? 0.62, R = 0.25, tilt = o.tilt ?? 0.95;
  const tb = new Tube(undefined, { segs: 8, radial: 8, cap: 1 }); tb.bez(V3(0, 0, 0), V3(0, Hh * 0.6, -0.06), V3(0, Hh, 0.06)).build(0.026, 0.02);
  const ms = new Merge().add(tb.mesh.geometry, 0x3fae6a);
  for (const sg of [-1, 1]) ms.add(geo.sphere(1, 10, 7), sg > 0 ? LEAF : 0x45a85a, mat(['t', 0, Hh * (0.3 + 0.12 * sg), -0.03], ['y', sg * 1.3], ['x', -0.5], ['t', 0, 0, 0.11], ['s', 0.055, 0.012, 0.12]));
  mesh(ms.build(), vcMat(0.5), { parent: root });
  const head = group({ parent: root, pos: [0, Hh, 0.06], rot: [tilt, 0, 0] });
  // petals lie in the head's XZ plane; u = distance from the centre (drives the hidden pattern)
  const mp = new Merge(), uvf = (x, y, z) => [clamp(Math.hypot(x, z) / R), 0.5];
  for (let i = 0; i < n; i++) { const k = i % 2; mp.add(geo.sphere(1, 12, 8), 0xffffff, mat(['y', i / n * TAU], ['x', -0.14 - 0.06 * k], ['t', 0, 0.004 * k, 0.045 + R * 0.41], ['s', 0.056, 0.012, R * 0.41]), uvf); }
  const pg = mp.build(), pm = toon(col, { vcol: true, rim: 0.7 }); mesh(pg, pm, { parent: head });
  const tex = once('uvDaisy', () => canvasTex(256, 4, (c, w, hh) => { c.clearRect(0, 0, w, hh); const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#3a0f6a'); g.addColorStop(0.3, '#5a1a9a'); g.addColorStop(0.36, '#c2188f'); g.addColorStop(0.54, '#e23fb6'); g.addColorStop(0.62, 'rgba(214,170,255,0.5)'); g.addColorStop(1, 'rgba(226,205,255,0.4)');
    c.fillStyle = g; c.fillRect(0, 0, w, hh); }).tex);
  const uvM = toon(0xffffff, { map: tex, flat: 0.6, rim: 0, transparent: true, opacity: 0, polygonOffset: 2 }), uvMesh = mesh(pg, uvM, { parent: head, cast: false });
  const cm = toon(o.centre ?? 0xffb52e, { rim: 0.5 }); mesh(geo.sphere(1, 18, 12), cm, { parent: head, pos: [0, 0.012, 0], scale: [0.078, 0.042, 0.078] });
  const gl = glow(0xd040ff, 0.95, 0, { parent: head, pos: [0, 0.05, 0] });
  const cA = new THREE.Color(col), cB = new THREE.Color(0xe9dcff), yA = new THREE.Color(o.centre ?? 0xffb52e), yB = new THREE.Color(0x3a0f6a);
  withAnchors(root, { centre: [0, Hh + 0.05 * Math.cos(tilt), 0.06 + 0.05 * Math.sin(tilt)] });
  const api = { root, head, anchor: root.anchor, setUV(k) {
    k = clamp(k); uvM.uniforms.uOpacity.value = k; uvMesh.visible = k > 0.003; pm.color.copy(cA).lerp(cB, 0.6 * k);
    cm.color.copy(yA).lerp(yB, k); cm.emissive.setRGB(0.1 * k, 0, 0.18 * k); uvM.emissive.setRGB(0.16 * k, 0.02 * k, 0.2 * k);
    gl.material.opacity = 0.4 * k; gl.visible = k > 0.003; return api; } };
  return api.setUV(o.uv ?? 0);
}

/** A twig nest with eggs (0.3 m across at r = 0.11). Anchor: sit. o: { parent, pos, rot, scale, eggs: 3, r: 0.11, eggColor } */
export function nest(o = {}) {
  const root = place(group(), o), mg = new Merge(), n = o.eggs ?? 3, R = o.r ?? 0.11, tw = [BARK, BARK_L, BARK_D, 0xc49a6c];
  mg.add(geo.torus(R, R * 0.36, 8, 20), tw[0], mat(['t', 0, R * 0.34, 0], ['x', PI / 2]));
  mg.add(geo.sphere(1, 14, 8), tw[2], mat(['t', 0, R * 0.2, 0], ['s', R * 0.95, R * 0.2, R * 0.95]));
  for (let i = 0; i < 16; i++) { const a = i * 2.39996, b = a + 1.1 + hash(i) * 0.8, y = R * (0.2 + 0.45 * hash(i * 3.1)), r1 = R * (0.95 + 0.3 * hash(i * 1.7));
    stick(mg, [Math.cos(a) * r1, y, Math.sin(a) * r1], [Math.cos(b) * r1, y + R * 0.2 * (hash(i * 9.1) - 0.3), Math.sin(b) * r1], R * 0.07, tw[1 + i % 3]); }
  for (let i = 0; i < n; i++) { const a = i / Math.max(1, n) * TAU + 0.5, d = n > 1 ? R * 0.36 : 0;
    mg.add(geo.sphere(1, 12, 9), o.eggColor ?? 0xbfe9ff, mat(['t', Math.cos(a) * d, R * 0.52, Math.sin(a) * d], ['z', 0.3 * Math.cos(a)], ['s', R * 0.3, R * 0.4, R * 0.3])); }
  mesh(mg.build(), vcMat(0.5), { parent: root });
  return withAnchors(root, { sit: [0, R * 0.55, 0] });
}

