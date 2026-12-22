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
const COWC = { white: 0xfffaf2, patch: 0x302b38, muzzle: 0xf9aeb6, nostril: 0xbd6079, lip: 0xa2506a, horn: 0xf4e4bc, hoof: 0x4c434c, inner: 0xf7b3bb, udder: 0xf9b4bc, brow: 0x2a2430, line: 0x3a3340,
  tag: 0xffd23f, tagInk: '#4a3208', mouth: 0x5a1020, strap: 0x9a5a34, bell: 0xffc83d };
const HR = [0.265, 0.25, 0.25];                                 // skull radii
const MZ = [0, -0.15, 0.17], MR = [0.2, 0.14, 0.175];           // muzzle centre / radii (head space)
const CE = { r: 0.1, x: 0.122, y: 0.045, z: 0.166, sc: [1, 1.1, 0.9] };
const HOFF = V3(0, 0.04, 0.2);                                  // the head turns about the point −HOFF (back of the skull)
const LIPY = -0.226;
const mzZ = (x, y) => MZ[2] + MR[2] * Math.sqrt(Math.max(0.03, 1 - (x / MR[0]) ** 2 - ((y - MZ[1]) / MR[1]) ** 2)) + 0.004;
// proportions: adult (1.35 m at the shoulder, 2.1 m long) and calf (0.87 m at the shoulder)
const COW_G = { k: 1, by: 0.92, BR: [0.48, 0.46, 0.78], head: [0, 1.34, 1.0], graze: [0, 0.6, 1.2], hs: 1, hipF: [0.23, -0.2, 0.42], hipH: [0.24, -0.18, -0.44], footF: [0.24, 0.44], footH: [0.25, -0.48],
  legR: [0.11, 0.092], hoof: [0.098, 0.118, 0.13], legL: 0.6, neck0: [0, 0.14, 0.52], neckR: [0.3, 0.215], A: 0.224, lift: 0.11 };
const CALF_G = { k: 0.6, by: 0.6, BR: [0.27, 0.27, 0.42], head: [0, 0.95, 0.6], graze: [0, 0.465, 0.74], hs: 0.76, hipF: [0.13, -0.12, 0.23], hipH: [0.14, -0.1, -0.24], footF: [0.135, 0.24], footH: [0.145, -0.26],
  legR: [0.07, 0.06], hoof: [0.064, 0.077, 0.09], legL: 0.4, neck0: [0, 0.09, 0.28], neckR: [0.18, 0.15], A: 0.14, lift: 0.08 };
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
      for (const s of [-1, 1]) ub.sph(1, 0, { pos: [s * 0.07, -BR[1] * 0.9 - 0.105, -BR[2] * 0.42 + 0.05], scale: [0.03, 0.045, 0.03], ws: 10, hs: 8 });
      ub.build({ parent: B, mat: M.udder }); }
    this.tail = new Tube(M.white, { segs: 10, radial: 10, parent: B });
    this.tuft = mesh(geo.sphere(1, 14, 10), M.patch, { parent: B });
    this._slot('back', B, [0, BR[1], 0]);
    this.neck = new Tube(M.white, { segs: 8, radial: 14, parent: rig });
    // head: skull, forelock, muzzle and horns are one mesh
    const hc = this.headC = group({ parent: rig, scale: G.hs }), hb = new Bake();
    hb.sph(1, col.white, { scale: HR, ws: 40, hs: 28 });
    hb.sph(1, col.muzzle, { pos: MZ, scale: MR, ws: 32, hs: 22 });
    for (const [x, y, z, r] of [[0, 0.232, 0.07, 0.078], [-0.058, 0.226, 0.03, 0.058], [0.06, 0.23, 0.035, 0.054]]) hb.sph(r, col.white, { pos: [x, y, z], ws: 14, hs: 10 });
    for (const s of [-1, 1]) {
      if (calf) hb.sph(0.04, col.horn, { pos: [s * 0.115, 0.215, -0.04], ws: 10, hs: 8 });
      else { const h = new Tube(M.white, { segs: 7, radial: 9 }); h.bez(V3(s * 0.115, 0.19, -0.045), V3(s * 0.25, 0.24, -0.05), V3(s * 0.245, 0.385, -0.03)).build(0.052, 0.024); hb.add(h.mesh.geometry, col.horn); }
    }
    hb.build({ parent: hc, mat: M.v });
    patch(hc, HR, [-mir * 0.8 * HR[0], 0.5 * HR[1], -0.35 * HR[2]], 0.75, 0.6, M.patch, { roll: 0.3 * mir });
    const mg = group({ parent: hc, pos: MZ });
    for (const s of [-1, 1]) patch(mg, MR, [s * 0.34 * MR[0], 0.42 * MR[1], 0.84 * MR[2]], 0.21, 0.15, M.nostril, { roll: s * 0.5, segs: 20, rings: 4, lift: 1.008 });
    this.mouthIn = mesh(geo.sphere(1, 16, 10), M.mouth, { parent: hc, pos: [0, -0.236, 0.17], scale: [0.125, 0.05, 0.11], cast: false });
    const jg = this.jawG = group({ parent: hc, pos: [0, -0.2, 0.02] });
    mesh(geo.sphere(1, 24, 16), M.muzzle, { parent: jg, pos: [0, -0.068, 0.145], scale: [0.155, 0.075, 0.15] });
    this.lip = new Tube(M.lip, { segs: 10, radial: 8, cap: 2, capStart: true, cast: false, parent: hc });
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
      const e = makeEye(hc, { r: CE.r, pos: [s * CE.x, CE.y, CE.z], sc: CE.sc, rot: [0, s * 0.16, 0], s, M, lid: M.white, line: M.line });
      const lb = new Bake(), R1 = CE.r * 1.07;
      for (const [ph, len] of [[0.75, 0.05], [1.05, 0.06], [1.35, 0.05]]) { const d = _a.set(s * Math.sin(ph), 0.5, Math.cos(ph)).normalize();
        lb.caps(0.0115, len, 0, { pos: [R1 * s * Math.sin(ph) + d.x * (len / 2 - 0.004), d.y * (len / 2 - 0.004), R1 * Math.cos(ph) + d.z * (len / 2 - 0.004)], q: new THREE.Quaternion().setFromUnitVectors(UP, d), segs: 8 }); }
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
    const P = this.neck.P, nr = lerp(G.neckR[0], G.neckR[1], 5 / 8) + 0.012 * k;      // collar / bell position on the neck
    _c.subVectors(P[6], P[4]).normalize(); _d.copy(UP).addScaledVector(_c, -_c.y).normalize();
    if (this.strap) { this.strap.position.copy(P[5]); this.strap.quaternion.setFromUnitVectors(FWD, _c); this.strap.scale.setScalar(nr); }
    const ns = this.slots.neck, sw2 = Math.sin(p._ph * TAU * 2) * p._wk;
    ns.position.copy(P[5]).addScaledVector(_d, -nr - 0.015 * k); ns.rotation.set(0.14 * sw2 + 0.1 * gz, yaw * 0.4, 0.16 * Math.cos(p._ph * TAU * 2) * p._wk + tilt * 0.3);
    // ears: −1 drooping .. 1 pricked, plus the idle flick
    for (const side of ['L', 'R']) { const eg = this.ears[side], s = side === 'L' ? 1 : -1, f = p._fl[s > 0 ? 0 : 1];
      const e = clamp(p.xEars + p['ear' + side] - 0.6 * br - 0.45 * sh, -1, 1), up = Math.max(0, e), dn = Math.max(0, -e);
      eg.rotation.set(0.5 * f, -s * (0.22 + 0.3 * up - 0.3 * dn - 0.35 * f), s * (-0.2 + 0.7 * up - 0.95 * dn - 0.3 * f + 0.05 * j1)); }
    if (this.tagG) { const s = this.tagS, eg = this.ears[s > 0 ? 'L' : 'R'];
      this.tagG.position.set(s * 0.15, -0.078, 0.014).applyEuler(eg.rotation).add(eg.position); this.tagG.rotation.set(0.05, s * 0.3, eg.rotation.z * 0.2); }
    // eyes + brows
    const blink = this._blink(4.3, 0.24);
    for (const side of ['L', 'R']) { const e = this.eyes[side], s = e.s;
      e.set(p.lookX + p.xLookX, p.lookY + p.xLookY, p.lidU, p.lidD, p.lidTilt, p.pupil, blink, p.eyeScale);
      const by = CE.y + 0.148 + p.browY + p['browY_' + side], bx = s * (CE.x + 0.008), dy = (by - CE.y) / (CE.r * CE.sc[1] * 1.09);
      const zE = CE.z + CE.r * CE.sc[2] * 1.09 * Math.sqrt(Math.max(0, 1 - dy * dy)) - Math.max(0, dy - 1) * 0.25;
      e.bg.position.set(bx, by, Math.max(surfZ(HR, bx, by), zE) + 0.013); e.bg.rotation.set(-0.42, 0, s * p.browRot); }
    // jaw: opens, and chews in a sideways circle; the lip line carries the smile
    const open = clamp(Math.max(p.mouth, this.slots.mouth.children.length ? 0.25 : 0));
    this.jawG.rotation.x = open * 0.5 + chew * 0.07 * (0.5 - 0.5 * cy); this.jawG.position.x = 0.026 * chew * cx;
    this.mouthIn.visible = open > 0.03;
    const sm = clamp(p.smile, -1, 1), lx = 0.128, jx = 0.008 * chew * cx, yc = LIPY + 0.04 * sm, ym = LIPY - 0.014 * sm;
    _f.set(-lx, yc, mzZ(lx, yc)); _h.set(lx, yc, mzZ(lx, yc)); _g.set(jx * 4, 2 * ym - yc, 2 * mzZ(0, ym) - mzZ(lx, yc));
    this.lip.bez(_f, _g, _h).build((u) => 0.006 + 0.006 * Math.sin(PI * u));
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
const SHC = { wool: 0xfff6e4, woolD: 0xf0dcc2, skin: 0xf6e2d0, face: 0x4b4050, faceL: 0x685b6e, nose: 0x2c2430, hoof: 0x2a242e, brow: 0xfff1d8, line: 0x241c28, mouth: 0x8a2a44 };
const SR = [0.17, 0.16, 0.26], SWR = [0.24, 0.235, 0.33];       // shorn body / wool radii
const SF = [0.1, 0.115, 0.11], SMZ = [0, -0.055, 0.07], SMR = [0.07, 0.065, 0.075];   // face radii, muzzle centre / radii
const SE = { r: 0.045, x: 0.047, y: 0.022, z: 0.062, sc: [1, 1.08, 0.9] };
const SBY = 0.42, SHEAD = [0, 0.5, 0.35], SGRAZE = [0, 0.254, 0.466], SOFF = V3(0, 0, 0.1), SA = 0.072;
const smz = (x, y) => SMZ[2] + SMR[2] * Math.sqrt(Math.max(0.03, 1 - (x / SMR[0]) ** 2 - ((y - SMZ[1]) / SMR[1]) ** 2)) + 0.002;
const SH_X = { lidU: 0.2, lidD: 0.05, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, browY_R: 0, pupil: 1, eyeScale: 1, smile: 0.15, xMouth: 0, xEars: 0, xTilt: 0, xPitch: 0, xLookX: 0, xLookY: 0 };
export const SHEEP_EXPR = {
  neutral: {},
  alarmed: { lidU: 0, lidD: 0, browY: 0.016, browRot: -0.25, pupil: 0.6, eyeScale: 1.18, smile: -0.3, xMouth: 0.75, xEars: 1, xPitch: -0.14 },
  blissful: { lidU: 0.95, lidD: 0.5, browY: 0.008, browRot: -0.25, smile: 1, xEars: -0.6, xPitch: -0.16, xTilt: 0.08 },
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
    const hc = this.headC = group({ parent: rig }), hb = new Bake();
    hb.sph(1, col.face, { scale: SF, ws: lod ? 14 : 30, hs: lod ? 10 : 22 });
    hb.sph(1, col.faceL, { pos: SMZ, scale: SMR, ws: lod ? 10 : 22, hs: lod ? 8 : 16 });
    hb.sph(1, col.nose, { pos: [0, -0.03, 0.137], scale: [0.026, 0.017, 0.014], ws: 10, hs: 8 });
    this._slot('head', hc, [0, 0.19, -0.01]);
    if (lod) {                                                                          // flock animal: head with painted eyes, capsule legs
      for (const s of [-1, 1]) { hb.sph(1, col.face, { pos: [s * 0.15, -0.005, -0.02], rot: [0, 0, -s * 0.45], scale: [0.075, 0.035, 0.045], ws: 10, hs: 8 });
        hb.sph(0.04, 0xffffff, { pos: [s * SE.x, SE.y, SE.z + 0.012], ws: 10, hs: 8 }); hb.sph(0.021, 0x1d1420, { pos: [s * SE.x, SE.y, SE.z + 0.036], ws: 8, hs: 6 }); }
      for (const [x, y, z, r] of SCAP) hb.sph(r, wc, { pos: [x, y, z], ws: 9, hs: 6 });
      hb.build({ parent: hc, mat: M.v });
      this.legs = [['FL', 1, 1], ['FR', -1, 1], ['HL', 1, 0], ['HR', -1, 0]].map(([k, s, f]) => ({ k, s, f, m: mesh(geo.capsule(0.036, 0.19, 3, 8), M.face, { parent: rig }) }));
      this.reset(0); return;
    }
    Object.assign(M, { faceL: toon(col.faceL, { rim: 0.5 }), brow: toon(col.brow, { rim: 0.2 }), line: toon(col.line, { flat: 0.5, rim: 0 }), mouth: toon(col.mouth, { rim: 0 }), ...eyeMats() });
    hb.build({ parent: hc, mat: M.v });
    const cb = new Bake(); for (const [x, y, z, r] of SCAP) cb.sph(r, wc, { pos: [x, y - 0.07, z], ws: 12, hs: 9 });
    this.capG = cb.build({ parent: hc, pos: [0, 0.07, 0], mat: M.v });                   // wool top-knot (shrinks when shorn)
    this.neck = new Tube(M.face, { segs: 6, radial: 10, parent: rig });
    this.mouthIn = mesh(geo.sphere(1, 12, 8), M.mouth, { parent: hc, pos: [0, -0.098, 0.085], scale: [0.04, 0.02, 0.04], cast: false });
    const jg = this.jawG = group({ parent: hc, pos: [0, -0.08, 0.01] });
    mesh(geo.sphere(1, 16, 12), M.faceL, { parent: jg, pos: [0, -0.026, 0.07], scale: [0.052, 0.028, 0.058] });
    this.lip = new Tube(M.line, { segs: 8, radial: 6, cap: 2, capStart: true, cast: false, parent: hc });
    this.ears = {}; this.eyes = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const eg = this.ears[side] = group({ parent: hc, pos: [s * 0.085, 0.03, -0.02] });
      mesh(geo.sphere(1, 16, 12), M.face, { parent: eg, pos: [s * 0.07, -0.008, 0], scale: [0.078, 0.036, 0.046] });
      const e = this.eyes[side] = makeEye(hc, { r: SE.r, pos: [s * SE.x, SE.y, SE.z], sc: SE.sc, rot: [0, s * 0.12, 0], s, M, lid: M.face, line: M.line });
      e.bg = group({ parent: hc });
      mesh(geo.capsule(0.0085, 0.034, 5, 10), M.brow, { parent: e.bg, rot: [0, 0, PI / 2], scale: [1, 1, 0.7], cast: false });
    }
    this.legs = [['FL', 1, 1], ['FR', -1, 1], ['HL', 1, 0], ['HR', -1, 0]].map(([k, s, f]) => {
      const hose = new Hose(0.04, M.face, { endRadius: 0.034, segs: 6, radial: 10 }); rig.add(hose.mesh);
      return { k, s, f, hose, hoof: mesh(geo.cyl(0.036, 0.044, 0.05, 12), M.hoof, { parent: rig }) };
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
    _b.copy(SOFF).applyQuaternion(_q).sub(SOFF); H.position.copy(_a).add(_b); H.quaternion.copy(_q);
    for (const L of this.legs) {
      const s = L.s, f = L.f, off = p['hoof' + L.k], hip = _hip.set(s * 0.09, -0.14, f ? 0.15 : -0.16).applyMatrix4(B.matrix);
      const fx = s * 0.1 + off[0], fy = Math.max(0, off[1]), fz = (f ? 0.16 : -0.17) + off[2];
      if (this.lod) { _ank.set(fx, fy + 0.02, fz); _d.subVectors(hip, _ank); const len = _d.length(); L.m.position.copy(hip).add(_ank).multiplyScalar(0.5); L.m.quaternion.setFromUnitVectors(UP, _d.normalize()); L.m.scale.set(1, len / 0.25, 1); continue; }
      _ank.set(fx, fy + 0.045, fz); _h.set(0, 0, f ? 1 : -1); limb(L.hose, hip, _ank, _h, 0.24);
      L.hoof.position.set(fx, fy + 0.025, fz); L.hoof.rotation.x = fy / 0.04 * 0.5;
    }
    if (this.lod) { this.root.updateMatrixWorld(true); return this; }
    this.capG.scale.setScalar(lerp(1, 0.5, shn));
    _f.set(0, 0.02, 0.2).applyMatrix4(B.matrix); _g.set(0, -0.02, -0.05).applyQuaternion(_q).add(H.position); _h.addVectors(_f, _g).multiplyScalar(0.5);
    this.neck.bez(_f, _h, _g).build(0.08, 0.068);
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
  unhappy: { lidU: 0.36, lidD: 0.08, lidTilt: 0.22, browY: -0.02, browRot: 0.46, pupil: 0.92, smile: -1, blush: 0, curl: 0.2, xEars: -1, xPitch: 0.15, xLookY: -0.15, xTail: 0 },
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
    this.tail = new Tube(M.pink, { segs: 18, radial: 8, parent: B });
    this._slot('back', B, [0, PR[1], 0]);
    // head: skull, snout disc and nostrils are one mesh
    const hc = this.headC = group({ parent: rig }), hb = new Bake();
    hb.sph(1, col.pink, { scale: PH, ws: 36, hs: 26 });
    hb.add(geo.lathe([[0.0001, -0.05], [0.074, -0.05], [0.078, 0], [0.075, 0.038], [0.064, 0.05], [0.0001, 0.05]], 24), col.snout, { pos: [0, -0.055, 0.2], rot: [PI / 2, 0, 0] });
    for (const s of [-1, 1]) hb.sph(1, col.nostril, { pos: [s * 0.028, -0.052, 0.2505], scale: [0.015, 0.022, 0.006], ws: 10, hs: 8 });
    hb.build({ parent: hc, mat: M.v });
    this.mouthM = mesh(geo.sphere(1, 14, 10), M.mouth, { parent: hc, cast: false });
    this.lip = new Tube(M.lip, { segs: 12, radial: 8, cap: 2, capStart: true, cast: false, parent: hc });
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
    const open = clamp(Math.max(p.mouth, p.xMouth)), sm = clamp(p.smile, -1, 1), lx = 0.112, yc = -0.105 + 0.042 * sm, ym = -0.142 - 0.012 * sm;
    const zc = surfZ(PH, lx, yc) + 0.005, zm = surfZ(PH, 0, ym) + 0.005;
    _f.set(-lx, yc, zc); _h.set(lx, yc, zc); _g.set(0, 2 * ym - yc, 2 * zm - zc);
    this.lip.bez(_f, _g, _h).build((u) => 0.0055 + 0.0055 * Math.sin(PI * u));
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

// @@NEXT@@
