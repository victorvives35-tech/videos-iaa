// FARM — Cow, Sheep, Pig (rigs in the animals.js mould), the farm set and its pieces, a plain box lorry, a few props.
// Original, generic designs. API reference: docs/api/farm.md · catalogue: src/shots/gallery_farm.js
// Rigs:  const c = new Cow({ parent: S.scene });  each frame:  c.reset(t).idle(t) → c.express(..) / set c.p.* → c.apply()
import { THREE, toon, mesh, group, geo, Hose, canvasTex, clamp, lerp, ease, noise1, hash, V3, bump, track } from './core.js';
import { FONT } from './overlay.js';
import { C, css } from './palette.js';
import { Rig, makeEye, eyeMats, patch, surfZ, Tube, limb } from './animals.js';
import * as N from './nature.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI, TAU = PI * 2;
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _f = V3(), _g = V3(), _h = V3(), _hip = V3(), _ank = V3();
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
const _vP = V3(), _vS = V3(), _qQ = new THREE.Quaternion(), _eE = new THREE.Euler(), _cA = new THREE.Color(), _cB = new THREE.Color();
const UP = V3(0, 1, 0), FWD = V3(0, 0, 1);
/** animals.js Tube with its triangles wound outward (as shipped they face inward, so a tube shows its far wall and is lit from behind) */
class TubeO extends Tube {
  constructor(mat, o) { super(mat, o); const ix = this.mesh.geometry.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } this.mesh.geometry.index.needsUpdate = true; }
}
const mul = (hex, k) => { _cA.set(hex); return _cB.setRGB(clamp(_cA.r * k), clamp(_cA.g * k), clamp(_cA.b * k)).getHex(); };
const mix = (a, b, t) => _cA.set(a).lerp(_cB.set(b), clamp(t)).getHex();

// ───────────────────────── small helpers ─────────────────────────
/** standard builder options (parent, pos, rot, scale); both `x` and `x.root` work afterwards */
function place(root, o = {}) {
  if (o.pos) root.position.set(...o.pos);
  if (o.rot) root.rotation.set(...o.rot);
  if (o.scale !== undefined) { if (Array.isArray(o.scale)) root.scale.set(...o.scale); else root.scale.setScalar(o.scale); }
  if (o.parent) o.parent.add(root);
  root.root = root;
  return root;
}
/** named anchors: obj.anchors (local) + obj.anchor(name) → world [x,y,z] */
function anchored(root, table) {
  root.anchors = table;
  root.anchor = (name) => { const a = table[name]; if (!a) throw new Error(`unknown anchor "${name}" (have: ${Object.keys(table).join(', ')})`); root.updateWorldMatrix(true, false); const v = root.localToWorld(V3(a[0], a[1], a[2])); return [v.x, v.y, v.z]; };
  return root;
}
// per-shot cache of the shared vertex-colour materials (dropped when the shot is disposed)
let _shot = null;
function once(key, make) {
  if (!_shot) { _shot = new Map(); track({ dispose() { _shot = null; } }); }
  if (!_shot.has(key)) _shot.set(key, make());
  return _shot.get(key);
}
const VM = {
  a: () => toon(0xffffff, { vcol: true }),                             // lit + rim
  g: () => toon(0xffffff, { vcol: true, rim: 0 }),                     // big flat surfaces
  d: () => toon(0xffffff, { vcol: true, rim: 0, polygonOffset: 2 }),   // decals lying on the ground
  s: () => toon(0xffffff, { vcol: true, spec: 0.45, shin: 30 }),       // shiny
};
// class → [material, casts a shadow, renderOrder]
const CLS = { a: ['a', 1, 0], n: ['a', 0, 0], g: ['g', 1, 0], w: ['g', 0, 0], d: ['d', 0, 7], s: ['s', 1, 0] };
function xf(o = {}) {
  const p = o.pos, r = o.rot, s = o.scale;
  _vP.set(p ? p[0] : 0, p ? p[1] : 0, p ? p[2] : 0);
  if (o.q) _qQ.copy(o.q); else _qQ.setFromEuler(_eE.set(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0));
  if (s === undefined) _vS.set(1, 1, 1); else if (Array.isArray(s)) _vS.set(s[0], s[1], s[2]); else _vS.setScalar(s);
  return new THREE.Matrix4().compose(_vP, _qQ, _vS);
}
/** baker: author with primitives → one merged vertex-coloured mesh per material class (a whole barn is 2–3 draw calls) */
class Bake {
  constructor() { this.by = {}; this.st = [new THREE.Matrix4()]; }
  get top() { return this.st[this.st.length - 1]; }
  push(o) { this.st.push(this.top.clone().multiply(xf(o))); return this; }
  pop() { this.st.pop(); return this; }
  /** col: hex | [bottomHex, topHex] (gradient over the piece's own height). o: { pos, rot | q, scale, k: class } */
  add(g, col, o = {}) {
    const src = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(src.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') src.deleteAttribute(k);
    const P = src.attributes.position, n = P.count, a = new Float32Array(n * 3);
    if (!src.attributes.uv) src.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    if (!src.attributes.normal) src.computeVertexNormals();
    if (Array.isArray(col)) {
      src.computeBoundingBox(); const y0 = src.boundingBox.min.y, yr = 1 / Math.max(1e-6, src.boundingBox.max.y - y0); _cA.set(col[0]); _cB.set(col[1]);
      for (let i = 0; i < n; i++) { const u = clamp((P.getY(i) - y0) * yr); a[i * 3] = lerp(_cA.r, _cB.r, u); a[i * 3 + 1] = lerp(_cA.g, _cB.g, u); a[i * 3 + 2] = lerp(_cA.b, _cB.b, u); }
    } else { _cA.set(col); for (let i = 0; i < n; i++) { a[i * 3] = _cA.r; a[i * 3 + 1] = _cA.g; a[i * 3 + 2] = _cA.b; } }
    src.setAttribute('color', new THREE.BufferAttribute(a, 3));
    src.applyMatrix4(this.top.clone().multiply(xf(o)));
    const k = o.k || 'a'; (this.by[k] || (this.by[k] = [])).push(src);
    return this;
  }
  box(w, h, d, col, o = {}) { return this.add(geo.box(1, 1, 1), col, { ...o, scale: [w, h, d] }); }
  rbox(w, h, d, r, col, o) { return this.add(geo.rbox(w, h, d, r, 3), col, o); }
  cyl(rt, rb, h, col, o = {}) { return this.add(geo.cyl(rt, rb, h, o.segs || 16), col, o); }
  sph(r, col, o = {}) { const s = o.scale; return this.add(geo.sphere(1, o.ws || 16, o.hs || 12), col, { ...o, scale: s === undefined ? r : Array.isArray(s) ? [s[0] * r, s[1] * r, s[2] * r] : s * r }); }
  cone(r, h, col, o = {}) { return this.add(geo.cone(r, h, o.segs || 14), col, o); }
  caps(r, len, col, o = {}) { return this.add(geo.capsule(r, len, 5, o.segs || 10), col, o); }
  torus(r, tube, col, o = {}) { return this.add(geo.torus(r, tube, o.rs || 8, o.ts || 24, o.arc || TAU), col, o); }
  /** → Group with one mesh per class. o: { parent, pos, rot, scale, mat: one material for everything, cast: false } */
  build(o = {}) {
    const root = group();
    for (const k in this.by) {
      const [mk, cast, order] = CLS[k], me = new THREE.Mesh(track(mergeGeometries(this.by[k], false)), o.mat || once('vm_' + mk, VM[mk]));
      if (cast && o.cast !== false) me.layers.enable(1);
      me.renderOrder = order; root.add(me);
    }
    return place(root, o);
  }
}
/** text that shrinks to fit maxW */
function fitText(c, text, maxW, px, weight = 900) { c.font = `${weight} ${px}px ${FONT}`; const m = c.measureText(text).width; if (m > maxW) c.font = `${weight} ${Math.floor(px * maxW / m)}px ${FONT}`; }

// ───────────────────────── shared gait ─────────────────────────
const SWING = 0.36;
/** one foot of a walk: u = cycle fraction. Adds travel to v[2] and lift to v[1]; the stance is linear, so at STRIDE metres per cycle feet do not slide */
function step(v, u, A, lift, amt) {
  u -= Math.floor(u);
  if (u < SWING) { const s = u / SWING; v[2] += lerp(-A, A, s * s * (3 - 2 * s)) * amt; v[1] += lift * Math.sin(PI * s) * amt; }
  else v[2] += lerp(A, -A, (u - SWING) / (1 - SWING)) * amt;
}

// ═════════════════════════ COW ═════════════════════════
const COWC = { white: 0xfffaf2, patch: 0x302b38, muzzle: 0xf9aeb6, nostril: 0xbd6079, lip: 0x8f3f5c, horn: 0xf4e4bc, hoof: 0x4c434c, inner: 0xf7b3bb, udder: 0xf9b4bc, brow: 0x2a2430, line: 0x3a3340,
  tag: 0xffd23f, tagInk: '#4a3208', mouth: 0x5a1020, strap: 0x9a5a34, bell: 0xffc83d };
const HR = [0.265, 0.25, 0.25];                                 // skull radii
const MZ = [0, -0.15, 0.17], MR = [0.2, 0.14, 0.175];           // muzzle centre / radii (head space)
const CE = { r: 0.1, x: 0.14, y: 0.045, z: 0.192, sc: [1, 1.1, 0.9] };
const HOFF = V3(0, 0.04, 0.2);                                  // the head turns about the point −HOFF (back of the skull)
const LIPY = -0.226;
const mzZ = (x, y) => MZ[2] + MR[2] * Math.sqrt(Math.max(0.03, 1 - (x / MR[0]) ** 2 - ((y - MZ[1]) / MR[1]) ** 2)) + 0.004;
// proportions: adult (1.35 m at the shoulder, 2.1 m long) and calf (0.87 m at the shoulder)
const COW_G = { k: 1, by: 0.92, BR: [0.48, 0.46, 0.74], head: [0, 1.36, 1.08], graze: [0, 0.66, 1.26], hs: 1.12, hipF: [0.23, -0.2, 0.4], hipH: [0.24, -0.18, -0.42], footF: [0.24, 0.42], footH: [0.25, -0.46],
  legR: [0.125, 0.105], hoof: [0.112, 0.132, 0.14], legL: 0.6, neck0: [0, 0.16, 0.46], neckR: [0.31, 0.24], A: 0.224, lift: 0.11 };
const CALF_G = { k: 0.6, by: 0.6, BR: [0.27, 0.27, 0.42], head: [0, 0.96, 0.66], graze: [0, 0.48, 0.78], hs: 0.8, hipF: [0.13, -0.12, 0.23], hipH: [0.14, -0.1, -0.24], footF: [0.135, 0.24], footH: [0.145, -0.26],
  legR: [0.078, 0.066], hoof: [0.07, 0.084, 0.09], legL: 0.4, neck0: [0, 0.1, 0.26], neckR: [0.19, 0.16], A: 0.14, lift: 0.08 };
// patch layouts on the body ellipsoid: [dir x, y, z, half-angle x, y, roll]
const COW_SPOTS = [
  [[0.35, 0.8, -0.3, 0.95, 0.6, 0.4], [-0.8, 0.3, 0.5, 0.6, 0.45, -0.3], [0.9, -0.05, 0.45, 0.42, 0.34, 0.6], [-0.6, 0.35, -0.75, 0.52, 0.4, 0.2], [0.8, 0.05, -0.62, 0.33, 0.3, 0]],
  [[-0.5, 0.75, 0.25, 0.8, 0.55, -0.5], [0.75, 0.4, -0.5, 0.7, 0.5, 0.3], [-0.85, -0.05, -0.4, 0.45, 0.36, 0.4], [0.9, 0.1, 0.42, 0.36, 0.42, 0.9], [0, 0.6, -0.85, 0.4, 0.3, 0]],
  [[0.1, 0.9, 0.0, 0.7, 0.95, 0.2], [-0.9, 0.1, 0.1, 0.5, 0.4, 0.5], [0.85, 0.2, 0.55, 0.5, 0.36, -0.4], [0.7, 0.3, -0.7, 0.55, 0.42, 0.3], [-0.55, 0.4, -0.8, 0.36, 0.3, 0.1]],
];
// expression fields (reset to these = "calm"); pose fields of the same meaning (ears, mouth, chew, tail) are separate, so express() never eats them
const COW_X = { lidU: 0.4, lidD: 0.06, lidTilt: -0.06, browY: 0, browRot: -0.06, browY_L: 0, browY_R: 0, pupil: 1, eyeScale: 1, smile: 0.12, xChew: 0.55, xEars: 0, xTilt: 0, xPitch: 0, xLookX: 0, xLookY: 0, xTail: 1 };
export const COW_EXPR = {
  calm: {},
  deadpan: { lidU: 0.34, lidD: 0.2, lidTilt: 0, browY: -0.016, browRot: 0, pupil: 0.92, smile: -0.05, xChew: 0, xEars: -0.12, xTail: 0.3 },
  curious: { lidU: 0.03, lidD: 0, lidTilt: 0, browY: 0.03, browY_L: 0.018, browRot: -0.08, pupil: 1.12, eyeScale: 1.05, smile: 0.15, xChew: 0, xEars: 0.9, xTilt: 0.2, xPitch: -0.07 },
  sad: { lidU: 0.3, lidD: 0.04, lidTilt: -0.3, browY: 0.02, browRot: -0.55, pupil: 1.18, smile: -0.6, xChew: 0, xEars: -0.9, xPitch: 0.2, xLookY: 0.12, xTail: 0.15 },
  worried: { lidU: 0, lidD: 0, lidTilt: -0.16, browY: 0.036, browRot: -0.36, pupil: 0.76, eyeScale: 1.07, smile: -0.4, xChew: 0, xEars: -0.55, xPitch: 0.04, xTail: 0.5 },
  content: { lidU: 0.74, lidD: 0.36, lidTilt: -0.04, browY: 0.012, browRot: -0.12, smile: 0.9, xChew: 0.3, xEars: 0.12, xPitch: -0.06, xLookY: -0.3 },
};

export class Cow extends Rig {
  /** o: { parent, pos, rot, scale, seed (patch layout), colors: Cow.BROWN | {patch, white, ...}, tag: '27' | false, tagSide: 'R' | 'L', bell: false, calf: false } */
  constructor(o = {}) {
    super({ seed: 1, ...o }, COW_X, COW_EXPR);
    const calf = !!o.calf, G = this.G = calf ? CALF_G : COW_G, col = { ...COWC, ...(o.colors || {}) }, rig = this.rig, sd = this.seed, BR = G.BR;
    const M = this.mat = { white: toon(col.white, { rim: 0.8 }), v: toon(0xffffff, { vcol: true, rim: 0.8 }), patch: toon(col.patch, { rim: 0.5 }), muzzle: toon(col.muzzle, { rim: 0.5 }), udder: toon(col.udder, { rim: 0.4 }),
      nostril: toon(col.nostril, { rim: 0 }), lip: toon(col.lip, { flat: 0.4, rim: 0 }), hoof: toon(col.hoof, { rim: 0.3 }), brow: toon(col.brow, { rim: 0.2 }), line: toon(col.line, { flat: 0.5, rim: 0 }), mouth: toon(col.mouth, { rim: 0 }), ...eyeMats() };
    /** metres per walk cycle of this animal (Cow.STRIDE for adults) */
    this.stride = 2 * G.A / (1 - SWING);
    // body: one fat ellipsoid with fur patches, a discreet udder, tail
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.sphere(1, 44, 30), M.white, { parent: B, scale: BR });
    const lay = COW_SPOTS[Math.floor(Math.abs(sd)) % COW_SPOTS.length], mir = hash(sd * 3.7 + 1) > 0.5 ? -1 : 1;
    lay.forEach(([x, y, z, ax, ay, roll], i) => { const j = (n) => hash(sd * 9.1 + i * 5.3 + n) - 0.5, kk = 1 + 0.3 * j(4);
      patch(B, BR, [(x * mir + 0.3 * j(1)) * BR[0], (y + 0.2 * j(2)) * BR[1], (z + 0.3 * j(3)) * BR[2]], ax * kk, ay * kk, M.patch, { roll: roll * mir + j(5) }); });
    if (!calf) { const ub = new Bake(); ub.sph(1, 0, { pos: [0, -BR[1] * 0.9, -BR[2] * 0.42], scale: [0.17, 0.12, 0.2], ws: 20, hs: 14 });
      for (const s of [-1, 1]) ub.sph(1, 0, { pos: [s * 0.07, -BR[1] * 0.9 - 0.105, -BR[2] * 0.42 + 0.05], scale: [0.024, 0.034, 0.024], ws: 10, hs: 8 });
      ub.build({ parent: B, mat: M.udder }); }
    this.tail = new TubeO(M.white, { segs: 10, radial: 10, parent: B });
    this.tuft = mesh(geo.sphere(1, 14, 10), M.patch, { parent: B });
    this._slot('back', B, [0, BR[1], 0]);
    this.neck = new TubeO(M.white, { segs: 8, radial: 14, parent: rig });
    // head: skull, forelock, muzzle and horns are one mesh
    const hc = this.headC = group({ parent: rig, scale: G.hs }), hb = new Bake();
    hb.sph(1, col.white, { scale: HR, ws: 40, hs: 28 });
    hb.sph(1, col.muzzle, { pos: MZ, scale: MR, ws: 32, hs: 22 });
    for (const [x, y, z, r] of [[0, 0.232, 0.07, 0.078], [-0.058, 0.226, 0.03, 0.058], [0.06, 0.23, 0.035, 0.054]]) hb.sph(r, col.white, { pos: [x, y, z], ws: 14, hs: 10 });
    for (const s of [-1, 1]) {
      if (calf) hb.sph(0.04, col.horn, { pos: [s * 0.115, 0.215, -0.04], ws: 10, hs: 8 });
      else { const h = new TubeO(M.white, { segs: 7, radial: 9 }); h.bez(V3(s * 0.115, 0.19, -0.045), V3(s * 0.25, 0.24, -0.05), V3(s * 0.245, 0.385, -0.03)).build(0.052, 0.024); hb.add(h.mesh.geometry, col.horn); }
    }
    hb.build({ parent: hc, mat: M.v });
    patch(hc, HR, [-mir * 0.8 * HR[0], 0.5 * HR[1], -0.35 * HR[2]], 0.75, 0.6, M.patch, { roll: 0.3 * mir });
    const mg = group({ parent: hc, pos: MZ });
    for (const s of [-1, 1]) patch(mg, MR, [s * 0.34 * MR[0], 0.42 * MR[1], 0.84 * MR[2]], 0.21, 0.15, M.nostril, { roll: s * 0.5, segs: 20, rings: 4, lift: 1.008 });
    this.mouthIn = mesh(geo.sphere(1, 16, 10), M.mouth, { parent: hc, pos: [0, -0.236, 0.17], scale: [0.125, 0.05, 0.11], cast: false });
    const jg = this.jawG = group({ parent: hc, pos: [0, -0.2, 0.02] });
    mesh(geo.sphere(1, 24, 16), M.muzzle, { parent: jg, pos: [0, -0.056, 0.105], scale: [0.14, 0.06, 0.13] });
    this.lip = new TubeO(M.lip, { segs: 10, radial: 8, cap: 2, capStart: true, cast: false, parent: hc });
    // ears: big soft leaves, pink inside
    this.ears = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const eg = group({ parent: hc, pos: [s * 0.225, 0.105, -0.06] }), eb = new Bake();
      eb.sph(1, col.patch, { pos: [s * 0.17, 0, 0], scale: [0.185, 0.095, 0.04], ws: 20, hs: 14 });
      eb.sph(1, col.inner, { pos: [s * 0.175, -0.004, 0.022], scale: [0.14, 0.066, 0.028], ws: 16, hs: 10 });
      eb.build({ parent: eg, mat: M.v });
      this.ears[side] = eg;
    }
    if (o.tag !== false && !calf) {                                                           // yellow ear tag with a number
      this.tagS = o.tagSide === 'L' ? 1 : -1; const tg = this.tagG = group({ parent: hc }), txt = String(o.tag ?? '27');
      mesh(geo.rbox(0.08, 0.094, 0.014, 0.012), toon(col.tag, { rim: 0.3 }), { parent: tg, pos: [0, -0.05, 0] });
      const ct = canvasTex(96, 112, (c, w, h) => { c.fillStyle = css(col.tag); c.fillRect(0, 0, w, h); c.fillStyle = col.tagInk; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, txt, w * 0.84, 70); c.fillText(txt, w / 2, h * 0.54); });
      const tm = toon(0xffffff, { map: ct.tex, rim: 0, shade: 0.5 });
      for (const z of [1, -1]) mesh(geo.plane(0.068, 0.079), tm, { parent: tg, pos: [0, -0.052, z * 0.0078], rot: [0, z > 0 ? 0 : PI, 0], cast: false });
    }
    // eyes: Mango's eye language + lashes on the upper lids, thick brows
    this.eyes = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const e = makeEye(hc, { r: CE.r, pos: [s * CE.x, CE.y, CE.z], sc: CE.sc, rot: [0, s * 0.5, 0], s, M, lid: M.white, line: M.line });
      const lb = new Bake(), R1 = CE.r * 1.07;
      for (const [ph, len, up] of [[0.72, 0.04, 0.75], [1.02, 0.05, 0.55], [1.32, 0.042, 0.3]]) { const d = _a.set(s * Math.sin(ph), up, Math.cos(ph)).normalize();
        lb.caps(0.0095, len, 0, { pos: [R1 * s * Math.sin(ph) + d.x * (len / 2 - 0.004), d.y * (len / 2 - 0.004), R1 * Math.cos(ph) + d.z * (len / 2 - 0.004)], q: new THREE.Quaternion().setFromUnitVectors(UP, d), segs: 8 }); }
      lb.build({ parent: e.up.lid, mat: M.line, cast: false });
      e.bg = group({ parent: hc });
      mesh(geo.capsule(0.021, 0.082, 6, 12), M.brow, { parent: e.bg, rot: [0, 0, PI / 2], scale: [1, 1, 0.7], cast: false });
      this.eyes[side] = e;
    }
    this._slot('head', hc, [0, HR[1] - 0.005, -0.02]); this._slot('mouth', hc, [0, -0.25, 0.33]); this._slot('neck', rig, [0, 0, 0]);
    if (o.bell) {
      this.strap = mesh(geo.torus(1, 0.085, 8, 28), toon(col.strap, { rim: 0.3 }), { parent: rig });
      const bb = new Bake();
      bb.add(geo.lathe([[0.0001, -0.165], [0.098, -0.165], [0.085, -0.15], [0.068, -0.1], [0.056, -0.05], [0.034, -0.024], [0.0001, -0.02]], 18), col.bell, { k: 's' });
      bb.torus(0.022, 0.009, col.bell, { pos: [0, -0.008, 0], rot: [0, PI / 2, 0], k: 's', ts: 12, rs: 6 }).sph(0.03, mul(col.bell, 0.72), { pos: [0, -0.175, 0], k: 's' });
      this.attach(bb.build({ scale: G.k }), 'neck');
    }
    // legs: thick hoses + hooves
    this.legs = [['FL', 1, 1], ['FR', -1, 1], ['HL', 1, 0], ['HR', -1, 0]].map(([k, s, f]) => {
      const hose = new Hose(G.legR[0], M.white, { endRadius: G.legR[1], segs: 8, radial: 12 }); rig.add(hose.mesh);
      return { k, s, f, hose, hoof: mesh(geo.cyl(G.hoof[0], G.hoof[1], G.hoof[2], 16), M.hoof, { parent: rig }) };
    });
    this.reset(0);
  }
  reset(t = 0) {
    return this._reset(t, { headYaw: 0, headPitch: 0, headTilt: 0, graze: 0, chew: -1, mouth: 0, earL: 0, earR: 0, tail: 1, brace: 0, braceSide: -1, shiver: 0, bounce: 0, sway: 0, bodyPitch: 0,
      hoofFL: [0, 0, 0], hoofFR: [0, 0, 0], hoofHL: [0, 0, 0], hoofHR: [0, 0, 0], _fl: [0, 0], _wk: 0, _ph: 0 });
  }
  /** slow life: breathing, small head sway, eye darts, an ear flick every few seconds (ears, tail and chewing also run by themselves in apply) */
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 13.7;
    p.squash += 0.007 * Math.sin(t * 1.5 + sd) * amt;
    p.headTilt += 0.02 * noise1(t * 0.3, sd) * amt; p.headYaw += 0.035 * noise1(t * 0.23, sd + 3) * amt; p.headPitch += 0.015 * noise1(t * 0.27, sd + 5) * amt;
    p.lookX += 0.06 * noise1(t * 0.6, sd + 7) * amt; p.lookY += 0.03 * noise1(t * 0.5, sd + 9) * amt;
    for (let i = 0; i < 2; i++) { const per = 3.3 + i * 1.3, n = Math.floor(t / per), tb = n * per + 0.3 + hash(n * 3.1 + sd + i * 40) * (per - 0.9); p._fl[i] = amt * (bump(t, tb, 0.26) + 0.6 * bump(t, tb + 0.3, 0.2)); }
    return this;
  }
  /** slow four-beat walk; phase in cycles, one cycle covers `stride` metres (Cow.STRIDE = 0.7 for adults). Move p.x / p.z yourself. */
  walk(phase, amt = 1) {
    const p = this.p, G = this.G, a = phase * TAU;
    step(p.hoofHL, phase, G.A, G.lift, amt); step(p.hoofFL, phase - 0.25, G.A, G.lift, amt); step(p.hoofHR, phase - 0.5, G.A, G.lift, amt); step(p.hoofFR, phase - 0.75, G.A, G.lift, amt);
    p.bounce += 0.012 * G.k * Math.sin(a * 2 + 0.6) * amt; p.sway += 0.022 * Math.sin(a + 0.4) * amt; p.bodyPitch += 0.012 * Math.sin(a * 2) * amt;
    p.headPitch += 0.045 * Math.sin(a * 2 + 1.2) * amt; p.headYaw += 0.03 * Math.sin(a) * amt;
    p._wk = Math.max(p._wk, amt); p._ph = phase;
    return this;
  }
  apply() {
    const p = this.p, t = this.t, G = this.G, k = G.k, hs = G.hs, BR = G.BR, sd = this.seed * 7.3; this._place();
    const gz = ease.inOut(clamp(p.graze)), br = clamp(p.brace), sh = clamp(p.shiver), bs = p.braceSide < 0 ? -1 : 1;
    const j1 = sh * Math.sin(t * 53 + sd), j2 = sh * Math.sin(t * 47 + 1.3 + sd);
    const chew = p.chew < 0 ? clamp(p.xChew) : clamp(p.chew), ca = t * 6.1 + sd, cx = Math.sin(ca), cy = Math.cos(ca);
    // body
    const B = this.bodyG;
    B.position.set(0.007 * j1 * k, G.by + p.bounce - (0.04 * br + 0.012 * sh) * k, -0.17 * br * k);
    B.rotation.set(p.bodyPitch - 0.1 * br + 0.03 * gz, 0, p.sway + 0.012 * j2, 'YXZ');
    B.updateMatrix();
    // head: turns about the back of the skull; graze lowers it to the grass, brace pulls it low and away
    const H = this.headC, pitch = p.headPitch + p.xPitch + 0.05 + 1.08 * gz + 0.3 * br + 0.14 * sh, yaw = p.headYaw + bs * 0.62 * br;
    const tilt = p.headTilt + p.xTilt + bs * 0.1 * br + 0.012 * chew * cx + 0.012 * j2;
    _a.set(G.head[0], G.head[1], G.head[2]).lerp(_b.set(G.graze[0], G.graze[1], G.graze[2]), gz);
    _a.x += 0.006 * j2 * k; _a.y += p.bounce * 0.7 - (0.2 * br + 0.06 * sh) * k; _a.z -= 0.27 * br * k;
    _q.setFromEuler(_e.set(pitch, yaw, tilt, 'YXZ'));
    _b.copy(HOFF).applyQuaternion(_q).sub(HOFF).multiplyScalar(hs); H.position.copy(_a).add(_b); H.quaternion.copy(_q);
    // neck: from the shoulders to the back of the skull
    const n0 = _f.set(G.neck0[0], G.neck0[1], G.neck0[2]).applyMatrix4(B.matrix);
    const n2 = _g.set(0, -0.03, -0.13).multiplyScalar(hs).applyQuaternion(_q).add(H.position);
    const n1 = _h.addVectors(n0, n2).multiplyScalar(0.5); n1.y += (0.06 - 0.03 * gz) * k; n1.z += 0.05 * gz * k;
    this.neck.bez(n0, n1, n2).build(G.neckR[0], G.neckR[1]);
    const P = this.neck.P, nr = lerp(G.neckR[0], G.neckR[1], 3 / 8) + 0.02 * k;       // collar round the base of the neck; the bell hangs from its lowest point, kept in front of the chest
    _c.subVectors(P[4], P[2]).normalize(); _d.copy(UP).addScaledVector(_c, -_c.y).normalize();
    if (this.strap) { this.strap.position.copy(P[3]); this.strap.quaternion.setFromUnitVectors(FWD, _c); this.strap.scale.setScalar(nr); }
    const ns = this.slots.neck, sw2 = Math.sin(p._ph * TAU * 2) * p._wk, np = ns.position.copy(P[3]).addScaledVector(_d, -nr), dyb = clamp((np.y - B.position.y) / BR[1], -0.98, 0.98);
    np.z = Math.max(np.z, B.position.z + BR[2] * Math.sqrt(1 - dyb * dyb) + 0.04 * k);
    ns.rotation.set(0.14 * sw2, 0, 0.16 * Math.cos(p._ph * TAU * 2) * p._wk + 0.04 * j1);
    // ears: −1 drooping .. 1 pricked, plus the idle flick
    for (const side of ['L', 'R']) { const eg = this.ears[side], s = side === 'L' ? 1 : -1, f = p._fl[s > 0 ? 0 : 1];
      const e = clamp(p.xEars + p['ear' + side] - 0.6 * br - 0.45 * sh, -1, 1), up = Math.max(0, e), dn = Math.max(0, -e);
      eg.rotation.set(0.5 * f, -s * (0.22 + 0.3 * up - 0.3 * dn - 0.35 * f), s * (-0.2 + 0.7 * up - 0.95 * dn - 0.3 * f + 0.05 * j1)); }
    if (this.tagG) { const s = this.tagS, eg = this.ears[s > 0 ? 'L' : 'R'];
      this.tagG.position.set(s * 0.16, -0.05, 0.062).applyEuler(eg.rotation).add(eg.position); this.tagG.rotation.set(0.05, s * 0.3, eg.rotation.z * 0.2); }
    // eyes + brows
    const blink = this._blink(4.3, 0.24);
    for (const side of ['L', 'R']) { const e = this.eyes[side], s = e.s;
      e.set(p.lookX + p.xLookX - s * 0.42, p.lookY + p.xLookY, p.lidU, p.lidD, p.lidTilt, p.pupil, blink, p.eyeScale);
      const by = CE.y + 0.148 + p.browY + p['browY_' + side], bx = s * (CE.x + 0.008), dy = (by - CE.y) / (CE.r * CE.sc[1] * 1.09);
      const zE = CE.z + CE.r * CE.sc[2] * 1.09 * Math.sqrt(Math.max(0, 1 - dy * dy)) - Math.max(0, dy - 1) * 0.25;
      e.bg.position.set(bx, by, Math.max(surfZ(HR, bx, by), zE) + 0.013); e.bg.rotation.set(-0.42, 0, s * p.browRot); }
    // jaw: opens, and chews in a sideways circle; the lip line carries the smile
    const open = clamp(Math.max(p.mouth, this.slots.mouth.children.length ? 0.25 : 0));
    this.jawG.rotation.x = open * 0.5 + chew * 0.09 * (0.5 - 0.5 * cy); this.jawG.position.x = 0.036 * chew * cx;
    this.mouthIn.visible = open > 0.03;
    const sm = clamp(p.smile, -1, 1), lx = 0.128, jx = 0.008 * chew * cx, yc = LIPY + 0.04 * sm, ym = LIPY - 0.014 * sm;
    _f.set(-lx, yc, mzZ(lx, yc)); _h.set(lx, yc, mzZ(lx, yc)); _g.set(jx * 4, 2 * ym - yc, 2 * mzZ(0, ym) - mzZ(lx, yc));
    this.lip.bez(_f, _g, _h).build((u) => 0.008 + 0.007 * Math.sin(PI * u));
    // legs
    for (const L of this.legs) {
      const s = L.s, f = L.f, off = p['hoof' + L.k], hp = f ? G.hipF : G.hipH, ft = f ? G.footF : G.footH;
      const hip = _hip.set(s * hp[0], hp[1], hp[2]).applyMatrix4(B.matrix);
      const fx = s * ft[0] + off[0], fy = Math.max(0, off[1]), fz = ft[1] + off[2] + (f ? 0.27 : 0.1) * br * k;
      _ank.set(fx, fy + G.hoof[2] * 0.9, fz); _h.set(0, 0, f ? 1 : -1);
      limb(L.hose, hip, _ank, _h, G.legL);
      L.hoof.position.set(fx, fy + G.hoof[2] / 2, fz); L.hoof.rotation.x = fy / G.lift * (f ? 0.5 : 0.35);
    }
    // tail: slow pendulum with a flick now and then
    const tw = clamp(p.tail, 0, 2) * p.xTail * (1 - 0.7 * br), wt = t * 2.2 + sd, fl = bump((t + sd * 0.37) % 6.1, 4.4, 0.55) * Math.min(1, tw);
    const sw = (0.14 * Math.sin(wt) + 0.08 * Math.sin(wt * 2.6 + 1)) * tw + 0.5 * fl + 0.02 * j1;
    _f.set(0, 0.565 * BR[1], -0.8 * BR[2]); _g.set(sw * 0.25 * k, 0.3 * BR[1], -(1.2 + 0.12 * fl) * BR[2]); _h.set(sw * 0.5 * k, (-0.8 + 0.45 * fl) * BR[1], -(1.02 + 0.1 * fl - 0.1 * sh) * BR[2]);
    this.tail.bez(_f, _g, _h).build(0.042 * k, 0.03 * k);
    this.tuft.position.copy(this.tail.tip).addScaledVector(this.tail.dir, 0.07 * k); this.tuft.quaternion.setFromUnitVectors(UP, this.tail.dir); this.tuft.scale.set(0.058 * k, 0.115 * k, 0.058 * k);
    this.root.updateMatrixWorld(true);
    return this;
  }
}
Cow.STRIDE = 2 * COW_G.A / (1 - SWING);
/** brown-and-white colourway: new Cow({ colors: Cow.BROWN }) */
Cow.BROWN = { patch: 0xb5683a, brow: 0x4a2a16, line: 0x5a3520, hoof: 0x5a4438 };

// ═════════════════════════ SHEEP ═════════════════════════
const SHC = { wool: 0xfff6e4, woolD: 0xf0dcc2, skin: 0xf6e2d0, face: 0x4b4050, faceL: 0x8a7c90, nose: 0x2c2430, hoof: 0x2a242e, brow: 0xfff1d8, line: 0x241c28, mouth: 0x8a2a44 };
const SR = [0.17, 0.16, 0.26], SWR = [0.24, 0.235, 0.33];       // shorn body / wool radii
const SF = [0.1, 0.115, 0.11], SMZ = [0, -0.055, 0.07], SMR = [0.07, 0.065, 0.075];   // face radii, muzzle centre / radii
const SE = { r: 0.045, x: 0.047, y: 0.022, z: 0.062, sc: [1, 1.08, 0.9] };
const SBY = 0.42, SHEAD = [0, 0.51, 0.37], SGRAZE = [0, 0.285, 0.485], SOFF = V3(0, 0, 0.1), SA = 0.072, SHS = 1.22;   // SHS: head scale
const smz = (x, y) => SMZ[2] + SMR[2] * Math.sqrt(Math.max(0.03, 1 - (x / SMR[0]) ** 2 - ((y - SMZ[1]) / SMR[1]) ** 2)) + 0.002;
const SH_X = { lidU: 0.2, lidD: 0.05, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, browY_R: 0, pupil: 1, eyeScale: 1, smile: 0.15, xMouth: 0, xEars: 0, xTilt: 0, xPitch: 0, xLookX: 0, xLookY: 0 };
export const SHEEP_EXPR = {
  neutral: {},
  alarmed: { lidU: 0, lidD: 0, browY: 0.016, browRot: -0.25, pupil: 0.6, eyeScale: 1.18, smile: -0.3, xMouth: 0.75, xEars: 1, xPitch: -0.14 },
  blissful: { lidU: 0.78, lidD: 0.3, browY: 0.008, browRot: -0.25, smile: 1, xEars: -0.6, xPitch: -0.16, xTilt: 0.08 },
  suspicious: { lidU: 0.5, lidD: 0.42, lidTilt: 0.14, browY: -0.008, browY_L: 0.014, browRot: 0.3, pupil: 0.8, smile: -0.4, xEars: 0.25, xLookX: 0.7, xTilt: -0.1, xPitch: 0.04 },
};
function woolBake(b, n, sd, cols, fine) {
  b.sph(1, cols, { scale: SWR, ws: fine ? 22 : 14, hs: fine ? 14 : 9 });
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996 + sd, rr = (0.095 + 0.03 * hash(i * 7.7 + sd)) * (y < -0.5 ? 0.8 : 1);
    b.sph(rr, cols, { pos: [r * Math.cos(a) * SWR[0] * 0.86, y * SWR[1] * 0.86, r * Math.sin(a) * SWR[2] * 0.88], ws: fine ? 14 : 9, hs: fine ? 10 : 6 }); }
  b.sph(0.07, cols, { pos: [0, 0.05, -SWR[2] - 0.045], ws: 10, hs: 8 });                // tiny tail
}
const SCAP = [[0, 0.112, -0.02, 0.085], [-0.058, 0.09, -0.04, 0.06], [0.058, 0.09, -0.04, 0.06], [0, 0.128, 0.032, 0.046]];

export class Sheep extends Rig {
  /** o: { parent, pos, rot, scale, seed, lod: 0 | 1 (flock animal: 7 meshes, no face acting), colors: {wool, woolD, face, ...} } */
  constructor(o = {}) {
    super({ seed: 4, ...o }, SH_X, SHEEP_EXPR);
    const col = { ...SHC, ...(o.colors || {}) }, rig = this.rig, lod = this.lod = o.lod ? 1 : 0, sd = this.seed, wc = [col.woolD, col.wool];
    const M = this.mat = { skin: toon(col.skin, { rim: 0.6 }), face: toon(col.face, { rim: 0.6 }), v: toon(0xffffff, { vcol: true, rim: 0.7 }), hoof: toon(col.hoof, { rim: 0.2 }) };
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.sphere(1, lod ? 14 : 26, lod ? 9 : 18), M.skin, { parent: B, scale: SR });
    const wb = new Bake(); woolBake(wb, lod ? 12 : 18, sd, wc, !lod);
    this.woolG = wb.build({ parent: B, mat: M.v });
    this._slot('back', B, [0, SWR[1] + 0.07, 0]);
    const hc = this.headC = group({ parent: rig, scale: SHS }), hb = new Bake();
    hb.sph(1, col.face, { scale: SF, ws: lod ? 14 : 30, hs: lod ? 10 : 22 });
    hb.sph(1, col.faceL, { pos: SMZ, scale: SMR, ws: lod ? 10 : 22, hs: lod ? 8 : 16 });
    hb.sph(1, col.nose, { pos: [0, -0.03, 0.137], scale: [0.026, 0.017, 0.014], ws: 10, hs: 8 });
    this._slot('head', hc, [0, 0.19, -0.01]);
    if (lod) {                                                                          // flock animal: head with painted eyes, capsule legs
      for (const s of [-1, 1]) { hb.sph(1, col.face, { pos: [s * 0.15, -0.005, -0.02], rot: [0, 0, -s * 0.45], scale: [0.075, 0.035, 0.045], ws: 10, hs: 8 });
        hb.sph(0.04, 0xffffff, { pos: [s * SE.x, SE.y, SE.z + 0.012], ws: 10, hs: 8 }); hb.sph(0.021, 0x1d1420, { pos: [s * SE.x, SE.y, SE.z + 0.036], ws: 8, hs: 6 }); }
      for (const [x, y, z, r] of SCAP) hb.sph(r, wc, { pos: [x, y, z], ws: 9, hs: 6 });
      hb.build({ parent: hc, mat: M.v });
      this.legs = [['FL', 1, 1], ['FR', -1, 1], ['HL', 1, 0], ['HR', -1, 0]].map(([k, s, f]) => ({ k, s, f, m: mesh(geo.capsule(0.045, 0.19, 3, 8), M.face, { parent: rig }) }));
      this.reset(0); return;
    }
    Object.assign(M, { faceL: toon(col.faceL, { rim: 0.5 }), brow: toon(col.brow, { rim: 0.2 }), line: toon(col.line, { flat: 0.5, rim: 0 }), lidl: toon(col.brow, { flat: 0.5, rim: 0 }), mouth: toon(col.mouth, { rim: 0 }), ...eyeMats() });
    hb.build({ parent: hc, mat: M.v });
    const cb = new Bake(); for (const [x, y, z, r] of SCAP) cb.sph(r, wc, { pos: [x, y - 0.07, z], ws: 12, hs: 9 });
    this.capG = cb.build({ parent: hc, pos: [0, 0.07, 0], mat: M.v });                   // wool top-knot (shrinks when shorn)
    this.neck = new TubeO(M.face, { segs: 6, radial: 10, parent: rig });
    this.mouthIn = mesh(geo.sphere(1, 12, 8), M.mouth, { parent: hc, pos: [0, -0.098, 0.085], scale: [0.04, 0.02, 0.04], cast: false });
    const jg = this.jawG = group({ parent: hc, pos: [0, -0.08, 0.01] });
    mesh(geo.sphere(1, 16, 12), M.faceL, { parent: jg, pos: [0, -0.026, 0.07], scale: [0.052, 0.028, 0.058] });
    this.lip = new TubeO(M.line, { segs: 8, radial: 6, cap: 2, capStart: true, cast: false, parent: hc });
    this.ears = {}; this.eyes = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const eg = this.ears[side] = group({ parent: hc, pos: [s * 0.085, 0.03, -0.02] });
      mesh(geo.sphere(1, 16, 12), M.face, { parent: eg, pos: [s * 0.07, -0.008, 0], scale: [0.078, 0.036, 0.046] });
      const e = this.eyes[side] = makeEye(hc, { r: SE.r, pos: [s * SE.x, SE.y, SE.z], sc: SE.sc, rot: [0, s * 0.12, 0], s, M, lid: M.face, line: M.lidl });
      e.bg = group({ parent: hc });
      mesh(geo.capsule(0.0085, 0.034, 5, 10), M.brow, { parent: e.bg, rot: [0, 0, PI / 2], scale: [1, 1, 0.7], cast: false });
    }
    this.legs = [['FL', 1, 1], ['FR', -1, 1], ['HL', 1, 0], ['HR', -1, 0]].map(([k, s, f]) => {
      const hose = new Hose(0.05, M.face, { endRadius: 0.043, segs: 6, radial: 10 }); rig.add(hose.mesh);
      return { k, s, f, hose, hoof: mesh(geo.cyl(0.046, 0.055, 0.055, 12), M.hoof, { parent: rig }) };
    });
    this.reset(0);
  }
  reset(t = 0) {
    return this._reset(t, { headYaw: 0, headPitch: 0, headTilt: 0, graze: 0, mouth: 0, shorn: 0, earL: 0, earR: 0, bounce: 0, sway: 0, bodyPitch: 0,
      hoofFL: [0, 0, 0], hoofFR: [0, 0, 0], hoofHL: [0, 0, 0], hoofHR: [0, 0, 0], _fl: [0, 0] });
  }
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 11.9;
    p.squash += 0.01 * Math.sin(t * 2.1 + sd) * amt;
    p.headTilt += 0.03 * noise1(t * 0.4, sd) * amt; p.headYaw += 0.06 * noise1(t * 0.31, sd + 3) * amt;
    p.lookX += 0.08 * noise1(t * 0.7, sd + 7) * amt; p.lookY += 0.04 * noise1(t * 0.5, sd + 9) * amt;
    for (let i = 0; i < 2; i++) { const per = 2.9 + i * 1.1, n = Math.floor(t / per), tb = n * per + 0.3 + hash(n * 3.1 + sd + i * 40) * (per - 0.8); p._fl[i] = amt * bump(t, tb, 0.22); }
    return this;
  }
  /** walk; phase in cycles, one cycle covers Sheep.STRIDE metres */
  walk(phase, amt = 1) {
    const p = this.p, a = phase * TAU;
    step(p.hoofHL, phase, SA, 0.04, amt); step(p.hoofFL, phase - 0.25, SA, 0.04, amt); step(p.hoofHR, phase - 0.5, SA, 0.04, amt); step(p.hoofFR, phase - 0.75, SA, 0.04, amt);
    p.bounce += 0.012 * Math.abs(Math.sin(a * 2)) * amt; p.sway += 0.035 * Math.sin(a) * amt; p.headPitch += 0.04 * Math.sin(a * 2 + 1) * amt;
    return this;
  }
  apply() {
    const p = this.p; this._place();
    const gz = ease.inOut(clamp(p.graze)), shn = clamp(p.shorn), B = this.bodyG;
    B.position.set(0, SBY + p.bounce, 0); B.rotation.set(p.bodyPitch + 0.04 * gz, 0, p.sway, 'YXZ'); B.updateMatrix();
    this.woolG.scale.set(lerp(1, 0.6, shn), lerp(1, 0.6, shn), lerp(1, 0.715, shn));
    const H = this.headC, yaw = p.headYaw;
    _a.set(SHEAD[0], SHEAD[1], SHEAD[2]).lerp(_b.set(SGRAZE[0], SGRAZE[1], SGRAZE[2]), gz); _a.y += p.bounce * 0.8; _a.z -= 0.04 * shn * (1 - gz);
    _q.setFromEuler(_e.set(p.headPitch + p.xPitch + 0.06 + gz, yaw, p.headTilt + p.xTilt, 'YXZ'));
    _b.copy(SOFF).applyQuaternion(_q).sub(SOFF).multiplyScalar(SHS); H.position.copy(_a).add(_b); H.quaternion.copy(_q);
    for (const L of this.legs) {
      const s = L.s, f = L.f, off = p['hoof' + L.k], hip = _hip.set(s * 0.09, -0.14, f ? 0.15 : -0.16).applyMatrix4(B.matrix);
      const fx = s * 0.1 + off[0], fy = Math.max(0, off[1]), fz = (f ? 0.16 : -0.17) + off[2];
      if (this.lod) { _ank.set(fx, fy + 0.02, fz); _d.subVectors(hip, _ank); const len = _d.length(); L.m.position.copy(hip).add(_ank).multiplyScalar(0.5); L.m.quaternion.setFromUnitVectors(UP, _d.normalize()); L.m.scale.set(1, len / 0.25, 1); continue; }
      _ank.set(fx, fy + 0.045, fz); _h.set(0, 0, f ? 1 : -1); limb(L.hose, hip, _ank, _h, 0.24);
      L.hoof.position.set(fx, fy + 0.025, fz); L.hoof.rotation.x = fy / 0.04 * 0.5;
    }
    if (this.lod) { this.root.updateMatrixWorld(true); return this; }
    this.capG.scale.setScalar(lerp(1, 0.5, shn));
    _f.set(0, 0.02, 0.2).applyMatrix4(B.matrix); _g.set(0, -0.02, -0.05).multiplyScalar(SHS).applyQuaternion(_q).add(H.position); _h.addVectors(_f, _g).multiplyScalar(0.5);
    this.neck.bez(_f, _h, _g).build(0.09, 0.08);
    for (const side of ['L', 'R']) { const eg = this.ears[side], e = this.eyes[side], s = e.s, fl = p._fl[s > 0 ? 0 : 1];
      const ea = clamp(p.xEars + p['ear' + side], -1, 1);
      eg.rotation.set(0.4 * fl, -s * 0.15, s * (-0.45 + 0.75 * Math.max(0, ea) - 0.5 * Math.max(0, -ea) - 0.3 * fl));
      e.set(p.lookX + p.xLookX, p.lookY + p.xLookY, p.lidU, p.lidD, p.lidTilt, p.pupil, this._blink(3.3, 0.16), p.eyeScale);
      const by = SE.y + 0.066 + p.browY + p['browY_' + side], bx = s * (SE.x + 0.004), dy = (by - SE.y) / (SE.r * SE.sc[1] * 1.09);
      const zE = SE.z + SE.r * SE.sc[2] * 1.09 * Math.sqrt(Math.max(0, 1 - dy * dy)) - Math.max(0, dy - 1) * 0.2;
      e.bg.position.set(bx, by, Math.max(surfZ(SF, bx, by), zE) + 0.007); e.bg.rotation.set(-0.5, 0, s * p.browRot); }
    const open = clamp(Math.max(p.mouth, p.xMouth));
    this.jawG.rotation.x = open * 0.55; this.mouthIn.visible = open > 0.03;
    const sm = clamp(p.smile, -1, 1), lx = 0.042, yc = -0.088 + 0.018 * sm, ym = -0.093 - 0.006 * sm;
    _f.set(-lx, yc, smz(lx, yc)); _h.set(lx, yc, smz(lx, yc)); _g.set(0, 2 * ym - yc, 2 * smz(0, ym) - smz(lx, yc));
    this.lip.bez(_f, _g, _h).build((u) => 0.003 + 0.003 * Math.sin(PI * u));
    this.root.updateMatrixWorld(true);
    return this;
  }
}
Sheep.STRIDE = 2 * SA / (1 - SWING);

// ═════════════════════════ PIG ═════════════════════════
const PGC = { pink: 0xffb3c1, snout: 0xf78fa7, nostril: 0xb9506c, inner: 0xf58aa2, hoof: 0xcf7088, brow: 0x8a3f58, line: 0xb05a74, mouth: 0x6a1428, blush: 0xff7f9f };
const PR = [0.235, 0.215, 0.31], PH = [0.2, 0.185, 0.18], PE = { r: 0.064, x: 0.085, y: 0.05, z: 0.112, sc: [1, 1.08, 0.9] };
const POFF = V3(0, 0.02, 0.12), PA = 0.064;
const PG_X = { lidU: 0.14, lidD: 0.05, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, browY_R: 0, pupil: 1, eyeScale: 1, smile: 0.3, blush: 0.5, curl: 1, xMouth: 0, xEars: 0, xTilt: 0, xPitch: 0, xLookX: 0, xLookY: 0, xTail: 0.25 };
export const PIG_EXPR = {
  neutral: {},
  happy: { lidU: 0.08, lidD: 0.74, browY: 0.022, browRot: -0.12, smile: 1, blush: 1, curl: 1.15, xMouth: 0.3, xEars: 0.9, xPitch: -0.1, xTail: 1 },
  unhappy: { lidU: 0.44, lidD: 0.06, lidTilt: 0.1, browY: -0.018, browRot: 0.36, pupil: 0.95, smile: -1, blush: 0, curl: 0.2, xEars: -1, xPitch: 0.17, xLookY: -0.2, xTail: 0 },
  surprised: { lidU: 0, lidD: 0, browY: 0.04, pupil: 0.66, eyeScale: 1.16, smile: 0, blush: 0.3, curl: 1.3, xMouth: 0.75, xEars: 1, xPitch: -0.06, xTail: 0 },
};

export class Pig extends Rig {
  /** o: { parent, pos, rot, scale, seed, colors: {pink, snout, ...} } */
  constructor(o = {}) {
    super({ seed: 6, ...o }, PG_X, PIG_EXPR);
    const col = { ...PGC, ...(o.colors || {}) }, rig = this.rig;
    const M = this.mat = { pink: toon(col.pink, { rim: 0.9 }), v: toon(0xffffff, { vcol: true, rim: 0.9 }), hoof: toon(col.hoof, { rim: 0.3 }), brow: toon(col.brow, { rim: 0.2 }), line: toon(col.line, { flat: 0.5, rim: 0 }),
      lip: toon(col.brow, { flat: 0.4, rim: 0 }), mouth: toon(col.mouth, { rim: 0 }), blush: toon(col.blush, { flat: 0.45, rim: 0 }), ...eyeMats() };
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.sphere(1, 40, 28), M.pink, { parent: B, scale: PR });
    this.tail = new TubeO(M.pink, { segs: 18, radial: 8, parent: B });
    this._slot('back', B, [0, PR[1], 0]);
    // head: skull, snout disc and nostrils are one mesh
    const hc = this.headC = group({ parent: rig }), hb = new Bake();
    hb.sph(1, col.pink, { scale: PH, ws: 36, hs: 26 });
    hb.add(geo.lathe([[0.0001, -0.05], [0.074, -0.05], [0.078, 0], [0.075, 0.038], [0.064, 0.05], [0.0001, 0.05]], 24), col.snout, { pos: [0, -0.055, 0.2], rot: [PI / 2, 0, 0] });
    for (const s of [-1, 1]) hb.sph(1, col.nostril, { pos: [s * 0.028, -0.052, 0.2505], scale: [0.015, 0.022, 0.006], ws: 10, hs: 8 });
    hb.build({ parent: hc, mat: M.v });
    this.mouthM = mesh(geo.sphere(1, 14, 10), M.mouth, { parent: hc, cast: false });
    this.lip = new TubeO(M.lip, { segs: 12, radial: 8, cap: 2, capStart: true, cast: false, parent: hc });
    this.blush = [1, -1].map((s) => mesh(geo.sphere(1, 12, 8), M.blush, { parent: hc, pos: [s * 0.152, -0.04, 0.108], rot: [0, s * 0.8, 0], cast: false }));
    this.ears = {}; this.eyes = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const eg = this.ears[side] = group({ parent: hc, pos: [s * 0.125, 0.132, -0.015] }), eb = new Bake();      // floppy triangles
      eb.cone(0.075, 0.15, col.pink, { pos: [0, 0.062, 0], scale: [1, 1, 0.42], segs: 14 }).cone(0.05, 0.105, col.inner, { pos: [0, 0.05, 0.02], scale: [1, 1, 0.3], segs: 12 });
      eb.build({ parent: eg, mat: M.v });
      const e = this.eyes[side] = makeEye(hc, { r: PE.r, pos: [s * PE.x, PE.y, PE.z], sc: PE.sc, s, M, lid: M.pink, line: M.line });
      mesh(geo.torus(PE.r * 1.078, PE.r * 0.057, 6, 36, PI), M.line, { parent: e.dn.lid, rot: [PI / 2, 0, 0], cast: false });   // lower lids get a line too: happy eyes become arcs
      e.bg = group({ parent: hc });
      mesh(geo.capsule(0.013, 0.05, 6, 10), M.brow, { parent: e.bg, rot: [0, 0, PI / 2], scale: [1, 1, 0.7], cast: false });
    }
    this._slot('head', hc, [0, PH[1], 0]);
    this.legs = [['FL', 1, 1], ['FR', -1, 1], ['HL', 1, 0], ['HR', -1, 0]].map(([k, s, f]) => {
      const hose = new Hose(0.062, M.pink, { endRadius: 0.054, segs: 6, radial: 10 }); rig.add(hose.mesh);
      return { k, s, f, hose, hoof: mesh(geo.cyl(0.056, 0.066, 0.07, 14), M.hoof, { parent: rig }) };
    });
    this.reset(0);
  }
  reset(t = 0) {
    return this._reset(t, { headYaw: 0, headPitch: 0, headTilt: 0, sit: 0, mouth: 0, wiggle: 0, earL: 0, earR: 0, tail: 1, bounce: 0, sway: 0, bodyPitch: 0, bodyYaw: 0,
      hoofFL: [0, 0, 0], hoofFR: [0, 0, 0], hoofHL: [0, 0, 0], hoofHR: [0, 0, 0], _fl: [0, 0] });
  }
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 12.3;
    p.squash += 0.012 * Math.sin(t * 2.5 + sd) * amt;
    p.headTilt += 0.03 * noise1(t * 0.45, sd) * amt; p.headYaw += 0.05 * noise1(t * 0.35, sd + 3) * amt;
    p.lookX += 0.08 * noise1(t * 0.8, sd + 7) * amt; p.lookY += 0.04 * noise1(t * 0.6, sd + 9) * amt;
    for (let i = 0; i < 2; i++) { const per = 2.6 + i * 0.9, n = Math.floor(t / per), tb = n * per + 0.3 + hash(n * 3.1 + sd + i * 40) * (per - 0.8); p._fl[i] = amt * bump(t, tb, 0.2); }
    return this;
  }
  /** busy little trot; phase in cycles, one cycle covers Pig.STRIDE metres */
  walk(phase, amt = 1) {
    const p = this.p, a = phase * TAU;
    step(p.hoofFL, phase, PA, 0.035, amt); step(p.hoofHR, phase - 0.06, PA, 0.035, amt); step(p.hoofFR, phase - 0.5, PA, 0.035, amt); step(p.hoofHL, phase - 0.56, PA, 0.035, amt);
    p.bounce += 0.014 * Math.abs(Math.sin(a + 0.5)) * amt; p.sway += 0.04 * Math.sin(a) * amt; p.bodyYaw += 0.05 * Math.sin(a + 0.8) * amt; p.headPitch += 0.03 * Math.sin(a * 2) * amt;
    return this;
  }
  /** a grunt at local time t0: the mouth pops open and the body gives a little squash. Chain several. */
  grunt(t0, d = 0.3) { const b = bump(this.t, t0, d), p = this.p; p.mouth = Math.max(p.mouth, 0.85 * b); p.squash += 0.05 * b; p.headPitch -= 0.1 * b; return this; }
  apply() {
    const p = this.p, t = this.t, sd = this.seed * 5.1; this._place();
    const sit = ease.inOut(clamp(p.sit)), wg = clamp(p.wiggle), wa = t * 13 + sd, B = this.bodyG;
    B.position.set(0, lerp(0.33, 0.252, sit) + p.bounce + 0.016 * wg * Math.abs(Math.sin(wa)), lerp(-0.02, -0.05, sit));
    B.rotation.set(p.bodyPitch - 0.42 * sit, p.bodyYaw + 0.15 * wg * Math.sin(wa), p.sway + 0.07 * wg * Math.sin(wa + 1.1), 'YXZ');
    B.updateMatrix();
    // the head rides on the front of the body and stays more upright than it
    const H = this.headC;
    _a.set(0, 0.07, 0.29).applyMatrix4(B.matrix);
    _q.setFromEuler(_e.set(p.headPitch + p.xPitch + 0.04 - 0.1 * sit, p.headYaw - 0.1 * wg * Math.sin(wa - 0.7), p.headTilt + p.xTilt + 0.09 * wg * Math.sin(wa + 0.4), 'YXZ'));
    _b.copy(POFF).applyQuaternion(_q).sub(POFF); H.position.copy(_a).add(_b); H.quaternion.copy(_q);
    const blink = this._blink(3.4, 0.16);
    for (const side of ['L', 'R']) { const eg = this.ears[side], e = this.eyes[side], s = e.s, fl = p._fl[s > 0 ? 0 : 1];
      const ea = clamp(p.xEars + p['ear' + side], -1, 1), up = Math.max(0, ea), dn = Math.max(0, -ea);
      eg.rotation.set(0.8 - 0.7 * up + 0.75 * dn - 0.35 * fl + 0.1 * wg * Math.sin(wa + s), 0, -s * (0.5 - 0.15 * up + 0.4 * dn));
      e.set(p.lookX + p.xLookX, p.lookY + p.xLookY, p.lidU, p.lidD, p.lidTilt, p.pupil, blink, p.eyeScale);
      const by = PE.y + 0.096 + p.browY + p['browY_' + side], bx = s * (PE.x + 0.004), dy = (by - PE.y) / (PE.r * PE.sc[1] * 1.09);
      const zE = PE.z + PE.r * PE.sc[2] * 1.09 * Math.sqrt(Math.max(0, 1 - dy * dy)) - Math.max(0, dy - 1) * 0.2;
      e.bg.position.set(bx, by, Math.max(surfZ(PH, bx, by), zE) + 0.009); e.bg.rotation.set(-0.5, 0, s * p.browRot); }
    // mouth: a wide line whose corners show beside the snout; opening it grows a dark shape under the line
    const open = clamp(Math.max(p.mouth, p.xMouth)), sm = clamp(p.smile, -1, 1), up = Math.max(0, sm), dn = Math.max(0, -sm);
    const lx = 0.112 + 0.026 * dn, yc = -0.105 + 0.042 * up - 0.022 * dn, ym = -0.142 - 0.012 * up + 0.097 * dn, LP = this.lip.P, ln = this.lip.n, zm = surfZ(PH, 0, ym) + 0.005;
    for (let i = 0; i <= ln; i++) { const u = i / ln, x = lerp(-lx, lx, u), y = yc + (ym - yc) * 4 * u * (1 - u); LP[i].set(x, y, surfZ(PH, x, y) + 0.004); }
    this.lip.build((u) => (0.0055 + 0.0055 * Math.sin(PI * u)) * (1 + 0.9 * dn));
    this.mouthM.visible = open > 0.03; this.mouthM.position.set(0, ym - 0.022 * open, zm - 0.012); this.mouthM.scale.set(0.045 + 0.02 * open, 0.004 + 0.04 * open, 0.022);
    const bl = clamp(p.blush); for (const m of this.blush) { m.visible = bl > 0.05; m.scale.set(0.04 * bl, 0.026 * bl, 0.01); }
    // legs; sitting folds the hind legs forward and lays the trotters down
    for (const L of this.legs) {
      const s = L.s, f = L.f, off = p['hoof' + L.k], hip = _hip.set(s * (f ? 0.12 : 0.13), -0.1, f ? 0.18 : -0.2).applyMatrix4(B.matrix);
      const fx = s * lerp(f ? 0.12 : 0.135, f ? 0.105 : 0.2, sit) + off[0], fy = Math.max(0, off[1]), fz = lerp(f ? 0.17 : -0.21, f ? 0.2 : 0.01, sit) + off[2];
      _ank.set(fx, fy + 0.062, fz); _h.set(f ? 0 : s * sit, 0.3 * sit, f ? 1 : sit - 1);
      limb(L.hose, hip, _ank, _h, 0.17);
      const lay = f ? 0 : sit; _d.copy(L.hose.endDir).negate();
      L.hoof.quaternion.setFromUnitVectors(UP, _d).slerp(_q.set(fy * (f ? 4 : 3), 0, 0, 1).normalize(), 1 - lay);
      L.hoof.position.set(fx, fy + 0.035, fz).lerp(_c.copy(_ank).addScaledVector(_d, -0.03), lay);
    }
    // curly tail: a little helix that twirls when it wags and goes limp when the pig is glum
    const curl = clamp(p.curl, 0, 1.4), c1 = clamp(curl), wag = Math.sin(t * 14 + sd) * clamp(p.tail, 0, 2) * clamp(p.xTail + wg), n = this.tail.n;
    const ay = lerp(-0.55, 0.45, c1), al = Math.hypot(ay, 0.85), len = 0.1 + 0.07 * (1 - c1), rad = 0.04 * clamp(curl, 0.15, 1.2), turns = 1.6 * curl;
    for (let i = 0; i <= n; i++) { const u = i / n, an = u * turns * TAU + 0.6 * wag, rr = rad * Math.min(1, u * 3);
      this.tail.P[i].set(Math.cos(an) * rr + 0.05 * wag * u, 0.12 + (ay / al) * len * u - Math.sin(an) * rr * 0.85 / al, -0.255 - (0.85 / al) * len * u - Math.sin(an) * rr * ay / al); }
    this.tail.build(0.024, 0.018);
    this.root.updateMatrixWorld(true);
    return this;
  }
}
Pig.STRIDE = 2 * PA / (1 - SWING);

// ═════════════════════════ FARM PIECES ═════════════════════════
const FC = { red: 0xd8493f, trim: 0xfff6e8, roof: 0x5d6184, stone: 0xb9b4c6, dark: 0x3b2c38, wood: 0xc98f5a, woodL: 0xdba56f, woodD: 0x9a6240, hay: 0xf2c655, twine: 0xb9853e, steel: 0xb4bed2, water: 0x8fd6ff, dirt: 0xecd0a0, pane: 0x4c5680 };
/** outline [[x, y]...] extruded along z (centred) */
function prism(pts, depth) {
  const sh = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, steps: 1 }); g.translate(0, 0, -depth / 2);
  return g;
}
/** roof slab lying on the profile segment (x0,y0) → (x1,y1) of the +X side; s = −1 mirrors it. o: { over0, over1: overhang past each end, lift, z, k } */
function slab(b, s, x0, y0, x1, y1, depth, th, col, o = {}) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, a0 = o.over0 || 0, a1 = o.over1 || 0, lift = o.lift ?? th / 2;
  let nx = -uy, ny = ux; if (ny < 0) { nx = -nx; ny = -ny; }
  b.box(L + a0 + a1, th, depth, col, { pos: [s * ((x0 + x1) / 2 + ux * (a1 - a0) / 2 + nx * lift), (y0 + y1) / 2 + uy * (a1 - a0) / 2 + ny * lift, o.z || 0], rot: [0, 0, s * Math.atan2(dy, dx)], k: o.k });
}

/** big red barn with white trim, doors face +Z (8.4 w × 7.1 h (+ cupola) × 9.6 d). o: { w, d, color, trim, roof } → Group with .door(k) (0 shut .. 1 wide open), .leaves, .anchors { door, inside, loft, side, roof } */
export function barn(o = {}) {
  const W = o.w ?? 8.4, D = o.d ?? 9.6, hw = W / 2, f = D / 2, e = 3.7, kx = hw * 0.64, ky = 6.0, r = 7.1, DW = 3.4, DH = 3.2;
  const red = o.color ?? FC.red, trim = o.trim ?? FC.trim, roof = o.roof ?? FC.roof, root = group(), b = new Bake(), K = { k: 'g' }, at = (pos, rot) => ({ pos, rot, k: 'g' });
  b.add(prism([[-hw, 0], [hw, 0], [hw, e], [kx, ky], [0, r], [-kx, ky], [-hw, e]], D), [mul(red, 0.84), red], K);
  b.box(W + 0.24, 0.4, D + 0.24, FC.stone, at([0, 0.2, 0]));
  for (const s of [-1, 1]) {
    slab(b, s, hw, e, kx, ky, D + 0.9, 0.18, roof, { over0: 0.55, over1: 0.05, k: 'g' });
    slab(b, s, kx, ky, 0, r, D + 0.9, 0.18, mul(roof, 1.1), { over0: 0.05, over1: 0.02, k: 'g' });
    for (const z of [f + 0.45, -f - 0.45]) {                                                       // white fascia on both gables
      slab(b, s, hw, e, kx, ky, 0.1, 0.34, trim, { over0: 0.55, over1: 0.05, lift: 0.03, z, k: 'g' });
      slab(b, s, kx, ky, 0, r, 0.1, 0.34, trim, { over0: 0.05, over1: 0.02, lift: 0.03, z, k: 'g' });
      b.box(0.3, e, 0.3, trim, at([s * hw, e / 2, z < 0 ? -f : f]));                                // corner boards
    }
    b.box(0.3, DH, 0.16, trim, at([s * (DW / 2 + 0.15), DH / 2, f + 0.06]));                        // door jambs
    for (const z of [-2.5, 2.5]) {                                                                 // side windows
      b.box(0.12, 1.2, 1.1, trim, at([s * hw, 2.3, z])).box(0.16, 0.92, 0.82, FC.pane, at([s * hw, 2.3, z]));
      b.box(0.2, 0.08, 0.82, trim, at([s * hw, 2.3, z])).box(0.2, 0.92, 0.08, trim, at([s * hw, 2.3, z]));
    }
  }
  b.box(W + 0.3, 0.24, 0.12, trim, at([0, e, f + 0.03]));                                           // belt under the gable
  b.box(DW, DH, 0.06, FC.dark, at([0, DH / 2, f + 0.02])).box(DW + 0.6, 0.3, 0.16, trim, at([0, DH + 0.15, f + 0.06]));
  const ly = 4.95, la = Math.atan2(1.34, 1.44);                                                    // hayloft hatch + hoist beam
  b.box(1.8, 1.7, 0.1, trim, at([0, ly, f + 0.03])).box(1.44, 1.34, 0.1, mul(red, 0.9), at([0, ly, f + 0.05]));
  for (const q of [-1, 1]) b.box(1.85, 0.14, 0.06, trim, at([0, ly, f + 0.09], [0, 0, q * la]));
  b.box(0.24, 0.24, 1.1, FC.woodD, at([0, 6.3, f + 0.4]));
  b.box(1.1, 0.9, 1.1, trim, at([0, r + 0.4, 0])).box(1.14, 0.42, 0.7, roof, at([0, r + 0.45, 0])).box(0.7, 0.42, 1.14, roof, at([0, r + 0.45, 0]));   // cupola
  b.cone(0.95, 0.7, roof, { pos: [0, r + 1.2, 0], rot: [0, PI / 4, 0], segs: 4, k: 'g' }).sph(0.14, 0xffc83d, at([0, r + 1.62, 0]));
  b.build({ parent: root });
  // two door leaves with white borders and a big X each
  const lw = DW / 2 - 0.03, lh = DH - 0.06, bw = 0.2, xa = Math.atan2(lh - 2 * bw, lw - 2 * bw), xl = Math.hypot(lw - 2 * bw, lh - 2 * bw);
  root.leaves = [1, -1].map((s) => {
    const lb = new Bake(), cx = -s * lw / 2;
    lb.box(lw, lh, 0.08, [mul(red, 0.9), mul(red, 1.04)], { pos: [cx, lh / 2, 0] });
    for (const y of [bw / 2, lh - bw / 2]) lb.box(lw, bw, 0.05, trim, { pos: [cx, y, 0.06] });
    for (const x of [-lw / 2 + bw / 2, lw / 2 - bw / 2]) lb.box(bw, lh, 0.05, trim, { pos: [cx + x, lh / 2, 0.06] });
    for (const q of [-1, 1]) lb.box(xl, bw * 0.85, 0.045, trim, { pos: [cx, lh / 2, 0.055], rot: [0, 0, q * xa] });
    return lb.build({ parent: root, pos: [s * DW / 2, 0.03, f + 0.12] });
  });
  root.door = (k) => { root.leaves.forEach((l, i) => { l.rotation.y = (i ? -1 : 1) * clamp(k) * 1.95; }); return root; };
  return anchored(place(root, o), { door: [0, 0, f + 1.6], inside: [0, 0, f - 2.2], loft: [0, 4.3, f + 0.2], side: [hw + 1.6, 0, 0], roof: [0, r + 0.1, 0] });
}
/** grain silo with a dome. o: { r: 1.5, h: 8.2, color, cap } → Group; anchors { base, top } */
export function silo(o = {}) {
  const r = o.r ?? 1.5, h = o.h ?? 8.2, col = o.color ?? 0xe6e9f2, cap = o.cap ?? 0x8793b8, b = new Bake(), nb = Math.max(2, Math.round(h / 1.5));
  b.cyl(r, r, h, [mul(col, 0.84), col], { pos: [0, h / 2, 0], segs: 28, k: 'g' }).cyl(r + 0.1, r + 0.1, 0.3, FC.stone, { pos: [0, 0.15, 0], segs: 28, k: 'g' });
  for (let i = 1; i <= nb; i++) b.cyl(r + 0.035, r + 0.035, 0.12, mul(col, 0.8), { pos: [0, i * h / (nb + 0.35), 0], segs: 28, k: 'g' });
  b.sph(1, [cap, mul(cap, 1.14)], { pos: [0, h, 0], scale: [r + 0.07, r * 0.62, r + 0.07], ws: 28, hs: 14, k: 'g' }).sph(0.17, cap, { pos: [0, h + r * 0.62, 0], k: 'g' });
  b.rbox(0.56, h * 0.84, 0.36, 0.12, mul(col, 0.9), { pos: [0, h * 0.5, r + 0.06], k: 'g' });         // filler chute up the front
  return anchored(b.build(o), { base: [0, 0, r + 1.2], top: [0, h + r * 0.62, 0] });
}
/** chicken coop on legs with a ramp; door faces +Z (1.9 w × 2.1 h × 1.7 d, floor at y 0.42). o: { color, roof } → Group; anchors { door, ramp (foot of the ramp), front, roof, nest } */
export function chickenCoop(o = {}) {
  const W = 1.9, D = 1.7, hw = W / 2, f = D / 2, fl = 0.42, e = 0.95, rg = 1.55, wood = o.color ?? FC.woodL, roof = o.roof ?? FC.red, trim = FC.trim, b = new Bake(), face = [PI / 2, 0, 0];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.rbox(0.17, fl + 0.06, 0.17, 0.04, FC.woodD, { pos: [sx * (hw - 0.15), (fl + 0.06) / 2, sz * (f - 0.15)] });
  b.push({ pos: [0, fl, 0] });
  b.add(prism([[-hw, 0], [hw, 0], [hw, e], [0, rg], [-hw, e]], D), [mul(wood, 0.86), wood]).box(W + 0.14, 0.1, D + 0.14, FC.woodD, { pos: [0, 0, 0] });
  for (const s of [-1, 1]) { slab(b, s, hw, e, 0, rg, D + 0.5, 0.13, s > 0 ? roof : mul(roof, 0.93), { over0: 0.28, over1: 0.02 }); b.box(0.11, e, 0.11, trim, { pos: [s * hw, e / 2, f] }); }
  b.rbox(0.18, 0.12, D + 0.54, 0.04, mul(roof, 0.84), { pos: [0, rg + 0.15, 0] });
  b.box(0.6, 0.42, 0.05, trim, { pos: [0, 0.26, f + 0.005] }).cyl(0.3, 0.3, 0.05, trim, { pos: [0, 0.47, f + 0.005], rot: face, segs: 20 });            // doorway: dark arch in a white frame
  b.box(0.44, 0.4, 0.05, FC.dark, { pos: [0, 0.25, f + 0.02] }).cyl(0.22, 0.22, 0.05, FC.dark, { pos: [0, 0.45, f + 0.02], rot: face, segs: 20 });
  b.cyl(0.19, 0.19, 0.05, trim, { pos: [0, 1.17, f + 0.005], rot: face, segs: 20 }).cyl(0.125, 0.125, 0.05, FC.pane, { pos: [0, 1.17, f + 0.02], rot: face, segs: 16 });   // round window
  b.box(0.5, 0.42, 1.0, mul(wood, 0.94), { pos: [hw + 0.25, 0.3, 0] }).box(0.64, 0.07, 1.12, roof, { pos: [hw + 0.27, 0.56, 0], rot: [0, 0, -0.28] });   // nest box
  b.pop();
  const rl = Math.hypot(1.5, fl);                                                                  // ramp with cleats
  b.push({ pos: [0, fl / 2 + 0.02, f + 0.78], rot: [Math.atan2(fl, 1.5), 0, 0] });
  b.box(0.5, 0.05, rl, FC.wood); for (let i = 0; i < 5; i++) b.box(0.5, 0.04, 0.06, FC.woodD, { pos: [0, 0.04, (i - 2) * 0.28] });
  b.pop();
  return anchored(b.build(o), { door: [0, fl, f + 0.15], ramp: [0, 0, f + 1.7], front: [0, 0, f + 2.6], roof: [0, fl + rg + 0.2, 0], nest: [hw + 0.9, 0, 0] });
}
/** hay bale: a block 1.1 × 0.7 × 0.72 (stackable, top at y 0.7), or round: true → a roll r 0.72, 1.25 long, axis along X. o: { round: false, color } → Group; anchors { top } */
export function hayBale(o = {}) {
  const col = o.color ?? FC.hay, b = new Bake(), side = [0, 0, PI / 2];
  if (o.round) {
    const r = 0.72, L = 1.25;
    b.cyl(r, r, L, col, { pos: [0, r, 0], rot: side, segs: 26 });
    for (const s of [-1, 1]) for (const [k, c, d] of [[0.74, 0.9, 0.012], [0.46, 1.06, 0.024], [0.2, 0.9, 0.036]]) b.cyl(r * k, r * k, 0.02, mul(col, c), { pos: [s * (L / 2 + d - 0.01), r, 0], rot: side, segs: 22 });
    for (const x of [-0.32, 0.32]) b.cyl(r + 0.012, r + 0.012, 0.05, FC.twine, { pos: [x, r, 0], rot: side, segs: 26 });
  } else {
    b.rbox(1.1, 0.7, 0.72, 0.09, [mul(col, 0.88), col], { pos: [0, 0.35, 0] });
    for (const y of [0.2, 0.36, 0.52]) b.box(1.105, 0.014, 0.725, mul(col, 0.84), { pos: [0, y, 0] });
    for (const x of [-0.27, 0.27]) b.rbox(0.055, 0.725, 0.745, 0.02, FC.twine, { pos: [x, 0.35, 0] });
  }
  return anchored(b.build(o), { top: [0, o.round ? 1.44 : 0.7, 0] });
}
/** water trough, 1.7 long (X) × 0.7 × 0.42 high. o: { len, color, water: true } → Group; anchors { drinkA (+Z side), drinkB, water } */
export function trough(o = {}) {
  const L = o.len ?? 1.7, W = 0.7, h = 0.42, col = o.color ?? FC.steel, b = new Bake(), S1 = { k: 's' };
  for (const x of [-L * 0.3, L * 0.3]) b.rbox(0.16, 0.1, W + 0.12, 0.03, FC.woodD, { pos: [x, 0.05, 0], k: 's' });
  b.rbox(L, h - 0.15, W, 0.08, [mul(col, 0.82), col], { pos: [0, 0.08 + (h - 0.15) / 2, 0], k: 's' });
  for (const s of [-1, 1]) b.rbox(L + 0.06, 0.07, 0.08, 0.03, mul(col, 1.1), { pos: [0, h - 0.035, s * (W / 2 - 0.01)], k: 's' }).rbox(0.08, 0.07, W + 0.06, 0.03, mul(col, 1.1), { pos: [s * (L / 2 - 0.01), h - 0.035, 0], k: 's' });
  if (o.water !== false) b.box(L - 0.08, 0.02, W - 0.08, FC.water, { pos: [0, h - 0.055, 0], ...S1 });
  return anchored(b.build(o), { drinkA: [0, 0, W / 2 + 0.8], drinkB: [0, 0, -W / 2 - 0.8], water: [0, h - 0.04, 0] });
}
/** white field gate between two posts, 2.8 wide (X), hinged at −X. o: { w: 2.8, h: 1.15, color, posts: true } → Group with .open(k) (k 0..1 swings it toward −Z, negative toward +Z), .leaf; anchors { mid, front, back } */
export function gate(o = {}) {
  const w = o.w ?? 2.8, h = o.h ?? 1.15, col = o.color ?? FC.trim, root = group(), lb = new Bake(), lw = w - 0.32, bh = h - 0.3;
  if (o.posts !== false) { const b = new Bake(); for (const s of [-1, 1]) b.rbox(0.22, h + 0.3, 0.22, 0.05, [mul(FC.wood, 0.84), FC.wood], { pos: [s * w / 2, (h + 0.3) / 2, 0] }).sph(0.14, FC.wood, { pos: [s * w / 2, h + 0.3, 0], scale: [1, 0.7, 1] }); b.build({ parent: root }); }
  for (let i = 0; i < 4; i++) lb.rbox(lw, 0.1, 0.05, 0.02, col, { pos: [lw / 2, 0.22 + i * bh / 3, 0] });
  for (const x of [0.05, lw - 0.05]) lb.rbox(0.1, h - 0.08, 0.06, 0.02, col, { pos: [x, 0.13 + (h - 0.08) / 2, 0] });
  lb.rbox(Math.hypot(lw - 0.2, bh), 0.09, 0.045, 0.02, col, { pos: [lw / 2, 0.22 + bh / 2, 0.012], rot: [0, 0, Math.atan2(bh, lw - 0.2)] });
  const leaf = root.leaf = lb.build({ parent: root, pos: [-w / 2 + 0.16, 0, 0] });
  root.open = (k) => { leaf.rotation.y = clamp(k, -1, 1) * 1.7; return root; };
  return anchored(place(root, o), { mid: [0, 0, 0], front: [0, 0, 1.5], back: [0, 0, -1.5] });
}
function fenceInto(b, pts, o = {}) {
  const h = o.h ?? 1.2, span = o.span ?? 2, col = o.color ?? FC.wood, rail = mul(col, 1.1);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / span)), yaw = -Math.atan2(z1 - z0, x1 - x0);
    for (let j = i ? 1 : 0; j <= n; j++) b.rbox(0.17, h, 0.17, 0.05, [mul(col, 0.82), col], { pos: [lerp(x0, x1, j / n), h / 2, lerp(z0, z1, j / n)], rot: [0, yaw, 0] });
    for (const y of [h * 0.42, h * 0.78]) b.rbox(L + 0.1, 0.13, 0.055, 0.025, rail, { pos: [(x0 + x1) / 2, y, (z0 + z1) / 2], rot: [0, yaw, 0] });
  }
  return b;
}
/** chunky post-and-rail paddock fence (the one the farm uses): through pts [[x,z]...] or `len` metres along X. o: { pts | len, h: 1.2, span: 2 (post spacing), color } → Group (one mesh) */
export function railFence(o = {}) { return fenceInto(new Bake(), o.pts || [[-(o.len ?? 6) / 2, 0], [(o.len ?? 6) / 2, 0]], o).build(o); }

// ═════════════════════════ FARM SET ═════════════════════════
const CAM = (pos, target, fov, focus, size) => ({ pos, target, fov, focus, size });
const HAY = [[-0.3, 0, -14.7, 0.15], [0.95, 0, -15.0, -0.1], [0.3, 0.7, -14.85, 0.5], [3.3, 0, -15.2, 0.5, 1], [-10.9, 0, -14.5, 0.35], [-10.9, 0, -13.1, 1.25, 1]];
const TREES = [[-13.8, -17.5, 1.5, 'round'], [-19, -25, 1.3, 'round'], [6.4, -22.5, 1.45, 'round'], [22, -14, 1.3, 'round'], [19.8, -8.4, 1.05, 'fruit'], [28, -5, 1.2, 'round'], [-15.5, 2.5, 1.3, 'round'], [-17.5, -9, 1.1, 'birch'], [-26, -15, 1.4, 'round'], [14, -27, 1.25, 'pine']];
const SKY = { day: [7, 0xffffff, 5], dusk: [6, 0x8f7cc4, 5], overcast: [13, 0xdfe3ec, 8] };
/**
 * The farm: red barn + silo at the back, two identical paddocks split by a fence that runs away from the camera (x = 0), gates, shared trough,
 * dirt track coming in from the right behind the paddocks up to the barn, chicken coop + open hen field on the right, hills and trees.
 * o: { time: 'day' | 'dusk' | 'overcast', coop: true, hay: 3 (0..6 bales by the barn), seed, trees: true, clouds: n, look: {S.stage.look overrides} }
 * → { root, barn (.door(k)), silo, coop, gate / gates (.open(k)), trough, bales, track, sky, ground, anchors, yaw (facing hints for anchors), cams,
 *     view(name) (camera + tight shadows for that cam), trackAt(u) → { pos, yaw } along the track (0 = far right, 1 = by the barn), trackLen (m), update(t) }
 */
export function farm(S, o = {}) {
  const time = o.time ?? 'day', seed = o.seed ?? 1, root = group({ parent: S.scene }), anims = [];
  const sk = N.sky(S, { time, size: 14, focus: [0, 0.5, -1], look: o.look, sun: o.sun, light: o.light });
  anims.push((t) => sk.update(t));
  const ground = N.terrain({ parent: root, color: 0x74d068, hills: 1.3, flat: 50, seed }), H = ground.heightAt;
  const [cn, cc, cs] = SKY[time] || SKY.day, cl = N.clouds({ parent: root, n: o.clouds ?? cn, color: cc, s: cs, seed: seed + 1 }); anims.push(cl.update);
  const X = 10, Z0 = 14, Z1 = -8, GX = 5, GW = 2.8, ES = [-3.3, 0, -1.7];
  // dirt track + yard; the lorry drives on it
  const tr = N.path({ parent: root, pts: [[96, 12], [70, 4], [52, -2], [40, -5.4], [30, -8.2], [20, -9.9], [10, -10.6], [3, -10.8], [-3.4, -10.8]], w: 3.4, color: FC.dirt, heightAt: H });
  const line = tr.line, i0 = Math.max(0, line.findIndex((p) => p[0] <= 38)), cum = [0];
  for (let i = i0 + 1; i < line.length; i++) cum.push(cum[cum.length - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const TL = cum[cum.length - 1];
  const tp = (d) => { d = clamp(d, 0, TL); let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const a = line[i0 + i - 1], b = line[i0 + i], f = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; };
  const trackAt = (u) => { const d = clamp(u) * TL, [x, z] = tp(d), a = tp(d - 1.6), b = tp(d + 1.6); return { pos: [x, H(x, z) + 0.022 + 0.004 * Math.hypot(x, z), z], yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }; };
  // buildings
  const bn = barn({ parent: root, pos: [-5.5, 0, -18.2] }), sl = silo({ parent: root, pos: [0.9, 0, -19.4] });
  const cp = o.coop !== false ? chickenCoop({ parent: root, pos: [15.6, 0, -4.6], rot: [0, -0.45, 0] }) : null;
  const tro = trough({ parent: root, pos: [0, 0, -5], rot: [0, PI / 2, 0] });
  const bales = HAY.slice(0, clamp(o.hay ?? 3, 0, HAY.length)).map(([x, y, z, ry, round]) => hayBale({ parent: root, pos: [x, y, z], rot: [0, ry, 0], round: !!round }));
  // fences: one mesh. Posts every 2 m; on the dividing fence they stand at even z
  const fb = new Bake(); fenceInto(fb, [[0, Z0], [0, Z1]]);
  for (const s of [-1, 1]) { fenceInto(fb, [[s * X, Z0], [s * X, Z1]]); fenceInto(fb, [[s * X, Z1], [s * (GX + GW / 2), Z1]]); fenceInto(fb, [[s * (GX - GW / 2), Z1], [0, Z1]]); }
  fb.build({ parent: root });
  const gates = [-1, 1].map((s) => gate({ parent: root, pos: [s * GX, 0, Z1], w: GW }));
  // ground decals: the two paddocks are the same green, the same size, with the same tufts and flowers
  const d = new Bake(), lay = (g, col, x, z, sx, sz, y, rz = 0) => d.add(g, col, { pos: [x, y, z], rot: [-PI / 2, 0, rz], scale: [sx, sz, 1], k: 'd' }), disc = geo.circle(1, 40), fr = cp ? cp.anchor('ramp') : [0, 0, 0];
  for (const s of [-1, 1]) { lay(geo.plane(1, 1), 0x88dd6c, s * X / 2, (Z0 + Z1) / 2, X - 0.5, Z0 - Z1 - 0.5, 0.012); lay(disc, mul(FC.dirt, 0.97), s * GX, Z1 - 0.2, 1.8, 1.15, 0.021); }
  lay(disc, FC.dirt, -5.5, -12.3, 5.4, 2.8, 0.01); lay(disc, mul(FC.dirt, 0.95), 0, -5, 1.5, 1.9, 0.021); lay(disc, 0x7ad062, ES[0], ES[2], 1.05, 0.68, 0.022, 0.3);
  if (cp) lay(disc, mul(FC.dirt, 0.97), fr[0], fr[2], 1.5, 1.1, 0.015, 0.45);
  d.build({ parent: root });
  for (const s of [-1, 1]) { N.tufts({ parent: root, n: 60, area: [8.6, 20.5], seed: 5, pos: [s * X / 2, 0, 3] }); N.flowers({ parent: root, n: 16, area: [8.2, 19.5], seed: 9, pos: [s * X / 2, 0, 3], colors: [0xffffff, 0xffe45c] }); }
  N.tufts({ parent: root, n: 40, area: [13, 15], seed: 12, pos: [16, 0, 3], hole: 4.5 }); N.tufts({ parent: root, n: 60, area: [46, 7], seed: 14, pos: [4, 0, -25] });
  if (o.trees !== false) TREES.forEach(([x, z, s, kind], i) => N.tree({ parent: root, kind, s, seed: seed * 3 + i, pos: [x, H(x, z) - 0.05, z], rot: [0, hash(i * 7.7 + seed) * TAU, 0] }));
  for (const [x, z, r, h, c] of [[-46, -84, 46, 13, 0x68be66], [36, -92, 52, 16, 0x58b070], [-6, -135, 70, 15, 0x5aa58e], [-96, -44, 42, 11, 0x62b86a], [92, -40, 46, 12, 0x5cb46c]]) N.hill({ parent: root, r, h, color: c, pos: [x, -0.3, z] });
  const t0 = trackAt(0), t1 = trackAt(1);
  const anchors = { cowFence: [-1.45, 0, 1], cowField: [-5.2, 0, -1.2], emptySpot: ES, otherField: [4.6, 0, 0.8], gate: [-GX, 0, Z1 + 1.6], trough: [-1.05, 0, -5], barnDoor: [-5.5, 0, -11.9],
    trackStart: t0.pos, trackEnd: t1.pos, crowd: [15.5, 0, 3], visitor: [11.4, 0, 3.2], coopFront: cp ? cp.anchor('front') : [14.5, 0, -2.3] };
  const yaw = { cowFence: PI / 2, cowField: 0.3, otherField: -PI / 2, gate: PI, trough: PI / 2, barnDoor: 0, trackStart: t0.yaw, trackEnd: t1.yaw, visitor: 1.3, coopFront: 2.6 };
  const cams = {
    wide: CAM([7, 7.5, 27], [0.5, 1.2, -6], 36, [1, 0, -4], 32),
    fence: CAM([0.9, 3.0, 9.6], [-0.15, 0.95, -1], 26, [-0.5, 0, 1], 9),
    cow: CAM([2.3, 1.5, 3.4], [-0.36, 1.32, 1.0], 22, [-1, 0, 1], 4.5),
    field: CAM([-2.6, 1.6, 5.4], [-4.4, 1.0, -1.5], 30, [-4.4, 0, -1.4], 6),
    coop: CAM([12.4, 1.5, 3.4], [15.3, 0.9, -4.2], 32, [15, 0, -2], 8),
    crowd: CAM([15.5, 7, 14.5], [15.5, 0.3, 2.5], 30, [15.5, 0, 2.5], 10),
    track: CAM([-3.7, 1.8, 5.3], [-1.8, 1.3, -6.5], 34, [-3, 0, -4], 14),
    gate: CAM([-3.6, 1.6, -1.8], [-5, 0.9, -8], 36, [-5, 0, -7], 7),
    barn: CAM([-3.4, 1.7, -2.5], [-5.4, 2.7, -13.4], 42, [-5.5, 0, -12], 12),
  };
  const R = { root, sky: sk, ground, clouds: cl, barn: bn, silo: sl, coop: cp, trough: tro, gate: gates[0], gates, bales, track: tr, anchors, yaw, cams, trackAt, trackLen: TL,
    /** camera of a named cam (or any { pos, target, fov, focus, size }) + the shadow box that suits it */
    view(c) { c = typeof c === 'string' ? cams[c] : c; S.stage.cam(c.pos, c.target, c.fov); S.stage.light(sk.lightDir, c.focus || c.target, c.size || 10); return c; },
    update(t) { for (const f of anims) f(t); return R; } };
  R.update(0);
  return R;
}

// ═════════════════════════ LORRY ═════════════════════════
/**
 * Plain box lorry with slatted wooden sides (nothing to see inside), cab in one flat colour, six chunky wheels. Faces +Z; 6.1 long × 2.5 wide × 3.1 high,
 * origin on the ground under its middle. o: { color: cab colour, wood, parent, pos, rot, scale }
 * → { root, body, wheels, tail, update(t, speed m/s, shake = 1), roll(distance m), ramp(k 0..1: the tailgate folds down into a loading ramp), anchors, anchor(name) }
 */
export function lorry(o = {}) {
  const cab = o.color ?? 0x5f97cf, wood = o.wood ?? FC.wood, root = group(), body = group({ parent: root }), b = new Bake();
  const fl = 1.08, z0 = -3.0, z1 = 0.95, CL = z1 - z0, cz = (z0 + z1) / 2, CH = 1.85, cw = 1.1, steel = 0x50546c, cream = 0xfff3d6, glass = 0xcdeaff, WR = 0.5;
  b.box(1.5, 0.26, 5.6, steel, { pos: [0, 0.82, -0.1] });                                                    // chassis
  b.box(2 * cw - 0.1, CH - 0.06, CL - 0.1, 0x47394a, { pos: [0, fl + CH / 2, cz], k: 'w' });                 // dark core: all you see between the slats
  b.box(2 * cw + 0.1, 0.14, CL + 0.1, mul(wood, 0.78), { pos: [0, fl, cz] });                               // bed
  const ns = 6, sh = (CH - 0.12) / ns, slat = (i) => mul(wood, 0.95 + 0.1 * hash(i * 3.3 + 1));
  for (let i = 0; i < ns; i++) { const y = fl + 0.1 + sh * (i + 0.5);
    for (const s of [-1, 1]) b.rbox(0.07, sh * 0.74, CL, 0.02, slat(i), { pos: [s * cw, y, cz] });
    b.rbox(2 * cw, sh * 0.74, 0.07, 0.02, slat(i), { pos: [0, y, z1] }); }
  for (const s of [-1, 1]) for (const z of [z0 + 0.07, cz, z1 - 0.07]) b.rbox(0.14, CH + 0.06, 0.14, 0.035, mul(wood, 0.76), { pos: [s * (cw + 0.035), fl + CH / 2 + 0.04, z] });
  b.rbox(2 * cw + 0.24, 0.11, CL + 0.24, 0.04, mul(wood, 0.84), { pos: [0, fl + CH + 0.1, cz] });             // roof
  const kz = 2.08, kh = 1.72, ky = 0.88 + kh / 2;                                                           // cab: z 1.1 .. 3.06, y 0.88 .. 2.6
  b.rbox(2.24, kh, 1.96, 0.24, cab, { pos: [0, ky, kz] });
  b.rbox(1.86, 0.7, 0.1, 0.045, glass, { pos: [0, 2.08, kz + 0.945], k: 's' });                             // windscreen (opaque)
  b.rbox(0.9, 0.3, 0.08, 0.035, mul(cab, 0.8), { pos: [0, 1.24, kz + 0.955] });                             // grille
  b.rbox(2.36, 0.3, 0.3, 0.1, cream, { pos: [0, 0.84, kz + 0.93] });                                         // bumper
  for (const s of [-1, 1]) {
    b.rbox(0.1, 0.62, 0.9, 0.045, glass, { pos: [s * 1.085, 2.08, kz + 0.25], k: 's' });                    // side windows
    b.rbox(0.12, 0.36, 0.22, 0.05, mul(cab, 0.8), { pos: [s * 1.2, 2.05, kz + 0.86] });                      // mirrors
    b.cyl(0.17, 0.17, 0.1, 0xffe9a6, { pos: [s * 0.8, 1.24, kz + 0.97], rot: [PI / 2, 0, 0], segs: 18 });     // headlights
    b.torus(WR + 0.1, 0.085, mul(cab, 0.8), { pos: [s * 1.08, WR, 2.1], rot: [0, PI / 2, 0], scale: [1, 1, 2], arc: PI, ts: 16 });   // front mudguards
    for (const q of [-1, 1]) b.sph(0.085, mul(cab, 0.8), { pos: [s * 1.08, WR, 2.1 + q * (WR + 0.1)], scale: [2, 1, 1], ws: 10, hs: 8 });
  }
  b.build({ parent: body });
  // tailgate: slats on a frame, hinged at the bed
  const tb = new Bake(), gh = CH - 0.02, hy = fl + 0.06;
  for (let i = 0; i < ns; i++) tb.rbox(2 * cw, sh * 0.74, 0.07, 0.02, slat(i), { pos: [0, 0.04 + sh * (i + 0.5), 0] });
  for (const s of [-1, 0, 1]) tb.rbox(0.13, gh, 0.05, 0.02, mul(wood, 0.76), { pos: [s * (cw - 0.1), gh / 2 + 0.02, -0.055] });
  const tail = tb.build({ parent: body, pos: [0, hy, z0] });
  // wheels: one geometry, six meshes
  const wb = new Bake(), side = [0, 0, PI / 2];
  wb.cyl(WR, WR, 0.34, 0x2b2b38, { rot: side, segs: 22 }).cyl(0.27, 0.27, 0.37, cream, { rot: side, segs: 16 }).box(0.39, 0.11, 0.42, 0x9aa0b4).cyl(0.085, 0.085, 0.41, 0x6a7088, { rot: side, segs: 10 });
  const w0 = wb.build().children[0], wheels = [];
  for (const z of [2.1, -1.05, -2.15]) for (const s of [-1, 1]) { const w = new THREE.Mesh(w0.geometry, w0.material); w.layers.enable(1); w.position.set(s * 1.06, WR, z); root.add(w); wheels.push(w); }
  anchored(place(root, o), { cab: [0, 2.7, kz], front: [0, 0, 4.4], back: [0, 0, -5.4], bed: [0, fl + 0.07, cz], rampTop: [0, hy, z0], side: [2.4, 0, 0], roof: [0, fl + CH + 0.16, cz] });
  const R = { root, body, wheels, tail, anchors: root.anchors, anchor: root.anchor,
    /** distance travelled in metres → wheel rotation (use this instead of update's speed when the lorry accelerates or brakes) */
    roll(dist) { for (const w of wheels) w.rotation.x = dist / WR; return R; },
    /** wheels turn for a constant `speed` (m/s, forward = +Z) and the body shakes a little with the engine; shake 0 = engine off */
    update(t, speed = 0, shake = 1) {
      R.roll(t * speed); const m = shake * (1 + 0.5 * clamp(Math.abs(speed) / 6));
      body.position.y = m * (0.009 * Math.sin(t * 31) + 0.005 * Math.sin(t * 47 + 1.3)); body.rotation.z = m * 0.0035 * Math.sin(t * 23 + 0.5); body.rotation.x = m * 0.002 * Math.sin(t * 19);
      return R; },
    ramp(k) { tail.rotation.x = -ease.inOut(clamp(k)) * (PI / 2 + Math.asin(Math.min(1, hy / (gh + 0.06)))); return R; } };
  return R;
}

// ═════════════════════════ SMALL PROPS ═════════════════════════
/** milk churn, 0.66 m tall. o: { color } → Group; anchors { top } */
export function milkCan(o = {}) {
  const b = new Bake(), c = o.color ?? 0xcfd6e4;
  b.add(geo.lathe([[0.0001, 0], [0.165, 0], [0.175, 0.03], [0.175, 0.4], [0.105, 0.52], [0.105, 0.6], [0.135, 0.615], [0.135, 0.655], [0.0001, 0.66]], 20), [mul(c, 0.84), c], { k: 's' });
  for (const s of [-1, 1]) b.torus(0.05, 0.017, mul(c, 0.8), { pos: [s * 0.15, 0.47, 0], rot: [0, 0, s * 0.5], k: 's', ts: 12, rs: 6 });
  return anchored(b.build(o), { top: [0, 0.66, 0] });
}
/** feed sack standing up, 0.5 × 0.72 × 0.26, label on the front (+Z). o: { label: 'feed' | false, color } → Group; anchors { top } */
export function feedSack(o = {}) {
  const b = new Bake(), c = o.color ?? 0xe9d3a4, root = group();
  b.rbox(0.5, 0.7, 0.26, 0.12, [mul(c, 0.86), c], { pos: [0, 0.35, 0] });
  for (const s of [-1, 1]) b.sph(0.055, mul(c, 0.9), { pos: [s * 0.2, 0.69, 0], scale: [1.2, 1, 0.8], ws: 10, hs: 8 });
  b.build({ parent: root });
  if (o.label !== false) N.textPanel({ parent: root, w: 0.32, h: 0.2, text: o.label ?? 'feed', bg: '#fff6e8', fg: '#b5483a', pos: [0, 0.37, 0.132] });
  return anchored(place(root, o), { top: [0, 0.72, 0] });
}
/** wool bale in sacking with wool bursting out of the top, 0.9 × 0.75 × 0.7, label on the front. o: { label: 'wool' | false, color } → Group; anchors { top } */
export function woolBale(o = {}) {
  const b = new Bake(), c = o.color ?? 0xefe2c8, root = group();
  b.rbox(0.9, 0.7, 0.7, 0.15, [mul(c, 0.86), c], { pos: [0, 0.35, 0] });
  for (const x of [-0.3, 0.3]) b.rbox(0.07, 0.715, 0.715, 0.03, 0x6f8fd0, { pos: [x, 0.35, 0] });
  for (const [x, z, r] of [[-0.04, 0.02, 0.2], [0.13, -0.08, 0.15], [-0.15, -0.1, 0.13]]) b.sph(r, SHC.wool, { pos: [x, 0.69, z], scale: [1, 0.6, 1], ws: 12, hs: 9 });
  b.build({ parent: root });
  if (o.label !== false) N.textPanel({ parent: root, w: 0.36, h: 0.22, text: o.label ?? 'wool', bg: '#fff6e8', fg: '#3a4a8a', pos: [0, 0.36, 0.353] });
  return anchored(place(root, o), { top: [0, 0.78, 0] });
}
/** farm sign: a board hanging in a wooden frame, 2.3 m tall, 2.3 wide, readable from both sides. o: { text: 'farm', sub } → { root, set(text, sub) } */
export function farmSign(o = {}) {
  const b = new Bake(), root = group(), P = { w: 1.5, h: 0.6, text: o.text ?? 'farm', sub: o.sub ?? '', bg: '#fff6e8', fg: '#b5483a', parent: root };
  for (const s of [-1, 1]) b.rbox(0.17, 2.3, 0.17, 0.05, [mul(FC.wood, 0.84), FC.wood], { pos: [s * 0.98, 1.15, 0] }).box(0.06, 0.22, 0.06, 0x6a5a58, { pos: [s * 0.6, 2.03, 0] });
  b.rbox(2.4, 0.17, 0.17, 0.05, FC.woodD, { pos: [0, 2.2, 0] }).rbox(1.66, 0.76, 0.07, 0.03, FC.red, { pos: [0, 1.6, 0] });
  b.build({ parent: root });
  const faces = [N.textPanel({ ...P, pos: [0, 1.6, 0.038] }), N.textPanel({ ...P, pos: [0, 1.6, -0.038], rot: [0, PI, 0] })];
  const R = { root, set(text, sub) { for (const f of faces) f.set(text, sub); return R; } };
  place(root, o);
  return R;
}
