// Sea library (film 2): Whale, Octopus, Goldfish + fishbowl, underwater / sea-surface sets, research boat, cargo ship.
// Metres, +Y up, creatures face +Z.  Everything is a pure function of time and explicit parameters.  API: docs/api/sea.md
import { THREE, toon, mesh, group, geo, canvasTex, glowTexture, track, clamp, lerp, smooth, ease, hash, noise1, V3, DEG, bump } from './core.js';
import { FONT } from './overlay.js';
import { css } from './palette.js';
import { Rig, makeEye, eyeMats, patch, surfZ, beanPts, Tube } from './animals.js';
import { sky, clouds, tree, hill } from './nature.js';

const PI = Math.PI, TAU = PI * 2;
const _a = V3(), _b = V3(), _c = V3(), _d = V3(), _e = V3(), _f = V3(), _g = V3(), _h = V3(), _T = V3(), _S = V3(), _U = V3(), _N = V3();
const _q = new THREE.Quaternion(), _eu = new THREE.Euler(), _m4 = new THREE.Matrix4(), _m3 = new THREE.Matrix3();
const _k1 = new THREE.Color(), _k2 = new THREE.Color(), _k3 = new THREE.Color(), _sp = [];
const UP = V3(0, 1, 0);

// ───────────────────────── small helpers ─────────────────────────
const mixHex = (a, b, t) => _k1.set(a).lerp(_k2.set(b), t).getHex();
const mulHex = (a, k) => _k1.set(a).multiplyScalar(k).getHex();
function rng(seed = 1) { let i = 0; const s = seed * 17.13 + 3.7, r = () => hash(s + (i++) * 1.618); r.range = (a, b) => a + (b - a) * r(); r.pick = (arr) => arr[Math.min(arr.length - 1, Math.floor(r() * arr.length))]; return r; }
function place(root, o = {}) {
  if (o.pos) root.position.set(...o.pos); if (o.rot) root.rotation.set(...o.rot);
  if (o.scale !== undefined) { if (Array.isArray(o.scale)) root.scale.set(...o.scale); else root.scale.setScalar(o.scale); }
  if (o.parent) o.parent.add(root);
  root.root = root; return root;
}
/** anchors are given in the object's own space; root.anchor(name) → world position */
function withAnchors(root, table) {
  root.anchors = table;
  root.anchor = (name) => { const a = table[name]; if (!a) throw new Error(`unknown anchor "${name}" (have: ${Object.keys(table).join(' ')})`); root.updateWorldMatrix(true, false); return root.localToWorld(V3(...a)); };
  return root;
}
let _shot = null; // per-shot cache (textures are disposed with the shot)
function once(key, make) { if (!_shot) { _shot = new Map(); track({ dispose() { _shot = null; } }); } if (!_shot.has(key)) _shot.set(key, make()); return _shot.get(key); }
function xf(o = {}, sx = 1, sy = 1, sz = 1) {
  const s = o.scale === undefined ? [1, 1, 1] : (Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale]), r = o.rot || [0, 0, 0], p = o.pos || [0, 0, 0];
  _q.setFromEuler(_eu.set(r[0], r[1], r[2], o.order || 'XYZ'));
  return new THREE.Matrix4().compose(_a.set(p[0], p[1], p[2]), _q, _b.set(s[0] * sx, s[1] * sy, s[2] * sz));
}
/** smooth interpolation of rows [x, a, b, ...] at x (Catmull-Rom tangents, clamped ends) → out = [a, b, ...] */
function spline(keys, x, out = []) {
  const n = keys.length; let i = 0; while (i < n - 2 && x > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(n - 1, i + 2)], h = k2[0] - k1[0], t = clamp((x - k1[0]) / h);
  const t2 = t * t, t3 = t2 * t, h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
  for (let c = 1; c < k1.length; c++) {
    const m1 = (k2[c] - k0[c]) / Math.max(1e-6, k2[0] - k0[0]), m2 = (k3[c] - k1[c]) / Math.max(1e-6, k3[0] - k1[0]);
    out[c - 1] = h00 * k1[c] + h10 * h * m1 + h01 * k2[c] + h11 * h * m2;
  }
  return out;
}
function bufGeo(pos, nor, col, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (col) g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  g.setIndex(idx.isBufferAttribute ? idx : idx); return g;
}
/**
 * Static surface from a grid of (nu+1) × (nv+1) points: fn(i, j, outV3); colFn(i, j, outColor). Normals = du × dv (o.flip reverses),
 * o.wrapV closes the surface around j. Repeat a row / column to get a crisp colour edge.
 */
function gridGeo(nu, nv, fn, colFn, o = {}) {
  const W1 = nv + 1, n = (nu + 1) * W1, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3).fill(1), idx = [], bad = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const k = (i * W1 + j) * 3; fn(i, j, _a); _a.toArray(pos, k); if (colFn) { colFn(i, j, _k3.setRGB(1, 1, 1)); _k3.toArray(col, k); } }
  const sg = o.flip ? -1 : 1;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const i0 = Math.max(0, i - 1), i1 = Math.min(nu, i + 1); let j0 = j - 1, j1 = j + 1;
    if (o.wrapV) { if (j0 < 0) j0 = nv - 1; if (j1 > nv) j1 = 1; } else { j0 = Math.max(0, j0); j1 = Math.min(nv, j1); }
    _a.fromArray(pos, (i1 * W1 + j) * 3).sub(_b.fromArray(pos, (i0 * W1 + j) * 3)); _c.fromArray(pos, (i * W1 + j1) * 3).sub(_b.fromArray(pos, (i * W1 + j0) * 3));
    _a.cross(_c); const l = _a.length();
    if (l < 1e-12) bad.push(i, j); else _a.multiplyScalar(sg / l).toArray(nor, (i * W1 + j) * 3);
  }
  for (let b = 0; b < bad.length; b += 2) { const i = bad[b], j = bad[b + 1], k = (i * W1 + j) * 3; let done = false;
    for (let d = 1; d <= nu && !done; d++) for (const ii of [i + d, i - d]) { if (ii < 0 || ii > nu || done) continue; const kk = (ii * W1 + j) * 3;
      if (nor[kk] || nor[kk + 1] || nor[kk + 2]) { nor[k] = nor[kk]; nor[k + 1] = nor[kk + 1]; nor[k + 2] = nor[kk + 2]; done = true; } } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * W1 + j, b = a + 1, c = a + W1, d = c + 1; if (o.flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
  return bufGeo(pos, nor, col, idx);
}
/** static tube through points ([x,y,z] or V3); r = radius or (u 0..1) => radius; ends are closed with small cones */
function pipeGeo(pts, r, radial = 8) {
  const P = pts.map((p) => (p.isVector3 ? p : V3(p[0], p[1], p[2]))), n = P.length, rf = typeof r === 'function' ? r : () => r;
  const N = V3(1, 0, 0), T = V3(), B = V3(), ctr = V3(); let rad = 0, first = true;
  return gridGeo(n + 1, radial, (i, j, out) => {
    if (j === 0) {
      const k = clamp(i - 1, 0, n - 1); T.subVectors(P[Math.min(n - 1, k + 1)], P[Math.max(0, k - 1)]).normalize();
      if (first) { N.set(1, 0, 0); if (Math.abs(T.x) > 0.9) N.set(0, 0, 1); first = false; }
      N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
      rad = rf(k / Math.max(1, n - 1)); ctr.copy(P[k]);
      if (i === 0) { ctr.addScaledVector(T, -rad * 0.6); rad = 1e-4; } else if (i === n + 1) { ctr.addScaledVector(T, rad * 0.6); rad = 1e-4; }
    }
    const a = j / radial * TAU; out.copy(ctr).addScaledVector(N, Math.cos(a) * rad).addScaledVector(B, Math.sin(a) * rad);
  }, null, { flip: true, wrapV: true });
}

// ───────────────────────── baker: many primitives → one mesh per material class ─────────────────────────
const BAKE_MAT = { a: [{}, true], n: [{}, false], g: [{ rim: 0 }, true], s: [{ spec: 0.5, shin: 30 }, true], f: [{ flat: 1, rim: 0 }, false],
  d: [{ side: THREE.DoubleSide }, true], x: [{ flat: 1, rim: 0, side: THREE.DoubleSide }, false] };
/** colour = hex | [bottomHex, topHex] | (x, y, z, color) => void | null (keep the geometry's own vertex colours). o: { pos, rot, order, scale, k: class } */
class Bake {
  constructor() { this.it = {}; }
  put(g, col, m, k = 'a') { (this.it[k] || (this.it[k] = [])).push({ g, col, m }); return this; }
  add(g, col, o = {}, sx = 1, sy = 1, sz = 1) { return this.put(g, col, xf(o, sx, sy, sz), o.k); }
  box(w, h, d, col, o) { return this.add(geo.box(1, 1, 1), col, o, w, h, d); }
  rbox(w, h, d, r, col, o) { return this.add(geo.rbox(w, h, d, r, 3), col, o); }
  sph(r, col, o = {}) { return this.add(geo.sphere(1, o.ws ?? 14, o.hs ?? 10), col, o, r, r, r); }
  /** cylinder along Y: top radius rt, bottom radius rb (> 0) */
  cyl(rt, rb, h, col, o = {}) { return this.add(geo.cyl(Math.round(rt / rb * 50) / 50, 1, 1, o.rs ?? 16), col, o, rb, h, rb); }
  caps(r, len, col, o) { return this.add(geo.capsule(r, len, 6, 12), col, o); }
  torus(r, t, col, o = {}) { return this.add(geo.torus(r, t, o.rs ?? 8, o.ts ?? 24, o.arc ?? TAU), col, o); }
  lathe(pts, segs, col, o) { return this.add(geo.lathe(pts, segs), col, o); }
  /** tapered stick from p0 (radius r0) to p1 (radius r1) */
  stick(p0, p1, r0, r1, col, o = {}) {
    _c.set(p0[0], p0[1], p0[2]); _d.set(p1[0], p1[1], p1[2]); const len = _c.distanceTo(_d);
    _q.setFromUnitVectors(UP, _e.subVectors(_d, _c).normalize());
    return this.put(geo.cyl(Math.round(clamp(r1 / r0, 0, 4) * 50) / 50, 1, 1, o.rs ?? 10), col, new THREE.Matrix4().compose(_c.add(_d).multiplyScalar(0.5), _q, _e.set(r0, len, r0)), o.k);
  }
  build(o = {}) {
    const root = group();
    for (const k in this.it) {
      const its = this.it[k]; let nv = 0, ni = 0;
      for (const it of its) { nv += it.g.attributes.position.count; ni += it.g.index ? it.g.index.count : it.g.attributes.position.count; }
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
      let v0 = 0, i0 = 0;
      for (const it of its) {
        const P = it.g.attributes.position, N = it.g.attributes.normal, CA = it.g.attributes.color, n = P.count, flip = it.m.determinant() < 0, c = it.col, grad = Array.isArray(c), fn = typeof c === 'function';
        _m3.getNormalMatrix(it.m); let y0 = Infinity, y1 = -Infinity;
        for (let i = 0; i < n; i++) { _a.fromBufferAttribute(P, i).applyMatrix4(it.m).toArray(pos, (v0 + i) * 3); if (_a.y < y0) y0 = _a.y; if (_a.y > y1) y1 = _a.y;
          _b.fromBufferAttribute(N, i).applyMatrix3(_m3).normalize().toArray(nor, (v0 + i) * 3); }
        if (grad) { _k1.set(c[0]); _k2.set(c[1]); } else if (!fn && c != null) _k1.set(c);
        for (let i = 0; i < n; i++) { const k3 = (v0 + i) * 3;
          if (c == null) { if (CA) { col[k3] = CA.getX(i); col[k3 + 1] = CA.getY(i); col[k3 + 2] = CA.getZ(i); } else col[k3] = col[k3 + 1] = col[k3 + 2] = 1; }
          else if (fn) { c(pos[k3], pos[k3 + 1], pos[k3 + 2], _k3.setRGB(1, 1, 1)); _k3.toArray(col, k3); }
          else if (grad) { const u = y1 > y0 ? (pos[k3 + 1] - y0) / (y1 - y0) : 0; col[k3] = lerp(_k1.r, _k2.r, u); col[k3 + 1] = lerp(_k1.g, _k2.g, u); col[k3 + 2] = lerp(_k1.b, _k2.b, u); }
          else { col[k3] = _k1.r; col[k3 + 1] = _k1.g; col[k3 + 2] = _k1.b; } }
        const I = it.g.index ? it.g.index.array : null, m = I ? I.length : n;
        for (let i = 0; i < m; i += 3) { const a = I ? I[i] : i, b = I ? I[i + 1] : i + 1, d = I ? I[i + 2] : i + 2; idx[i0 + i] = v0 + a; idx[i0 + i + 1] = v0 + (flip ? d : b); idx[i0 + i + 2] = v0 + (flip ? b : d); }
        i0 += m; v0 += n;
      }
      const [mo, cast] = BAKE_MAT[k], me = new THREE.Mesh(track(bufGeo(pos, nor, col, new THREE.BufferAttribute(idx, 1))), toon(0xffffff, { vcol: true, ...mo, ...(o.mat || {}) }));
      if (cast && o.cast !== false) me.layers.enable(1); root.add(me); root['m_' + k] = me;
    }
    return place(root, o);
  }
}

/** dynamic lofted skin: R rings × A columns (closed around); static ring-local offsets lx/ly, per-frame ring centre c and frame fS/fU/fT */
class Loft {
  constructor(R, A, mat) {
    this.R = R; this.A = A; const nv = R * A, idx = [];
    this.pos = new Float32Array(nv * 3); this.nor = new Float32Array(nv * 3); this.col = new Float32Array(nv * 3).fill(1);
    this.lx = new Float32Array(nv); this.ly = new Float32Array(nv);
    this.c = new Float32Array(R * 3); this.fS = new Float32Array(R * 3); this.fU = new Float32Array(R * 3); this.fT = new Float32Array(R * 3);
    for (let i = 0; i < R - 1; i++) for (let j = 0; j < A; j++) { const a = i * A + j, b = i * A + (j + 1) % A, c = a + A, d = b + A; idx.push(a, b, c, b, d, c); }
    this.mesh = new THREE.Mesh(track(bufGeo(this.pos, this.nor, this.col, idx)), mat); this.mesh.frustumCulled = false; this.mesh.layers.enable(1);
  }
  update() {
    const { R, A, pos, nor, lx, ly, c, fS, fU, fT } = this;
    for (let i = 0; i < R; i++) { const i3 = i * 3; for (let j = 0; j < A; j++) { const v = i * A + j, k = v * 3, x = lx[v], y = ly[v];
      pos[k] = c[i3] + fS[i3] * x + fU[i3] * y; pos[k + 1] = c[i3 + 1] + fS[i3 + 1] * x + fU[i3 + 1] * y; pos[k + 2] = c[i3 + 2] + fS[i3 + 2] * x + fU[i3 + 2] * y; } }
    for (let i = 0; i < R; i++) { const ia = Math.max(0, i - 1) * A, ib = Math.min(R - 1, i + 1) * A, i3 = i * 3;
      for (let j = 0; j < A; j++) { const k = (i * A + j) * 3, ja = (i * A + (j + A - 1) % A) * 3, jb = (i * A + (j + 1) % A) * 3, ka = (ia + j) * 3, kb = (ib + j) * 3;
        const ux = pos[jb] - pos[ja], uy = pos[jb + 1] - pos[ja + 1], uz = pos[jb + 2] - pos[ja + 2], vx = pos[kb] - pos[ka], vy = pos[kb + 1] - pos[ka + 1], vz = pos[kb + 2] - pos[ka + 2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz);
        if (l < 1e-10) { const s = i < R / 2 ? -1 : 1; nx = fT[i3] * s; ny = fT[i3 + 1] * s; nz = fT[i3 + 2] * s; } else { nx /= l; ny /= l; nz /= l; }
        nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz; } }
    const g = this.mesh.geometry; g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  }
}

// ═════════════════════════ WHALE ═════════════════════════
const WHC = { skin: 0x6c87aa, belly: 0xc6d6e4, jaw: 0xdde8f1, brow: 0x3c5072, line: 0x2f3f5e, scar: 0xa9bfd9, mouth: 0xd9788c, tooth: 0xfffaf0 };
// body profile: [z, top, bottom, half-width, squareness, belly half-angle°]
const WKEYS = [[-2.3, 0.17, -0.15, 0.15, 2.0, 70], [-1.7, 0.32, -0.32, 0.31, 2.0, 68], [-1.0, 0.54, -0.58, 0.54, 2.2, 64], [-0.2, 0.72, -0.75, 0.74, 2.5, 58],
  [0.6, 0.80, -0.75, 0.78, 2.9, 42], [1.4, 0.83, -0.67, 0.73, 3.2, 30], [2.2, 0.80, -0.58, 0.66, 3.4, 26], [2.9, 0.72, -0.46, 0.56, 3.6, 22]];
const WHALE_X = { lidU: 0.2, lidD: 0.05, lidTilt: 0, browY: 0, browRot: 0, pupil: 1, eyeScale: 1, smile: 0.25, xJaw: 0, still: 0 };
export const WHALE_EXPR = {
  calm: {},
  curious: { lidU: 0.02, browY: 0.07, browRot: -0.1, pupil: 1.12, eyeScale: 1.06, smile: 0.4, xJaw: 0.1 },
  annoyed: { lidU: 0.46, lidD: 0.22, lidTilt: 0.34, browY: -0.07, browRot: 0.42, pupil: 0.82, smile: -1 },
  pleased: { lidU: 0.3, lidD: 0.6, browY: 0.05, browRot: -0.14, pupil: 1.08, smile: 1 },
  sleepy: { lidU: 0.74, lidD: 0.12, browY: -0.02, browRot: -0.2, pupil: 0.95, smile: 0 },
  unreadable: { lidU: 0.5, lidD: 0.06, browY: 0, browRot: 0, pupil: 0.9, smile: 0, still: 1 },
};
const W_ER = 1.05;   // how far the eyes are turned out from straight ahead (rad)

export class Whale extends Rig {
  /** o: { parent, pos, rot, scale, seed, calf: false, colors: { skin, belly, jaw, brow, scar, ... } } — origin = centre of the body (it floats), nose toward +Z, 6 m long */
  constructor(o = {}) {
    super({ seed: 5, ...o }, WHALE_X, WHALE_EXPR);
    const col = { ...WHC, ...(o.colors || {}) }, calf = this.calf = !!o.calf, rig = this.rig;
    const zm = this.zm = (z) => (calf && z < 0.6 ? 0.6 + (z - 0.6) * 0.76 : z);
    const keys = this.keys = WKEYS.map((k) => { const r = k.slice(); r[0] = zm(k[0]); if (calf) { r[1] *= 1.04; r[4] = Math.max(2, r[4] - 0.3); } return r; });
    const ZT = this.ZT = keys[0][0], ZN = this.ZN = 2.9, g1 = zm(-0.85), g2 = zm(-1.62);
    this._crest = (z) => 0.15 * Math.exp(-(((z - g1) / 0.3) ** 2)) + 0.06 * Math.exp(-(((z - g2) / 0.17) ** 2));
    const M = this.mat = { body: toon(0xffffff, { vcol: true, rim: 0.7 }), skin: toon(col.skin, { rim: 0.7 }), jaw: toon(col.jaw, { rim: 0.5 }), brow: toon(col.brow, { rim: 0.3 }), line: toon(col.line, { flat: 0.5, rim: 0 }),
      mouth: toon(col.mouth, { rim: 0 }), mark: toon(0xffffff, { vcol: true, rim: 0.3, side: THREE.DoubleSide }), ...eyeMats() };
    const B = this.bodyG = group({ parent: rig });
    // ── skin: rings from the tail stock to the blunt nose
    const zs = this.zs = [], fs = [], LT = 0.2, LC = 0.6, MC = 3, ZM = zm(-0.4), ZC = ZN - LC;
    for (const d of [90, 55, 25]) { zs.push(ZT - LT * Math.sin(d * DEG)); fs.push(d === 90 ? 0 : Math.cos(d * DEG)); }
    for (let i = 0; i < 12; i++) { zs.push(lerp(ZT, ZM, i / 12)); fs.push(1); }
    for (let i = 0; i <= 11; i++) { zs.push(lerp(ZM, ZC, i / 11)); fs.push(1); }
    for (let k = 1; k <= 6; k++) { const a = k / 6 * PI / 2; zs.push(ZC + LC * Math.pow(Math.sin(a), 2 / MC)); fs.push(k === 6 ? 0 : Math.pow(Math.cos(a), 2 / MC)); }
    const R = zs.length, A = 31, L = this.loft = new Loft(R, A, M.body), cs = new THREE.Color(col.skin), cb = new THREE.Color(col.belly), EPS = 0.014; B.add(L.mesh);
    for (let i = 0; i < R; i++) {
      const z = zs[i], f = fs[i], pr = spline(keys, clamp(z, ZT, ZN), []), be = pr[4] * DEG, yc = (pr[0] + pr[1]) / 2;
      for (let j = 0; j < A; j++) {
        const belly = j < 10, th = belly ? -PI / 2 - be + 2 * be * j / 9 : -PI / 2 + be + EPS + (TAU - 2 * be - 2 * EPS) * (j - 10) / 20, v = i * A + j;
        this._sec(z, th, 1, _a); L.lx[v] = _a.x * f; L.ly[v] = yc + (_a.y - yc) * f; (belly ? cb : cs).toArray(L.col, v * 3);
      }
    }
    // ── flukes (follow the end of the tail)
    this.flukes = group({ parent: B });
    mesh(track(gridGeo(22, 10, (i, j, out) => {
      const u = -1 + 2 * i / 22, au = Math.abs(u), a = j / 10 * TAU, zL = 0.10 - 0.55 * Math.pow(au, 1.3), ch = 0.62 * Math.pow(Math.max(0, 1 - Math.pow(au, 2.2)), 0.7) + 0.02;
      const zT = zL - ch + 0.14 * Math.exp(-((u / 0.16) ** 2)), th = 0.07 * Math.sqrt(Math.max(0, 1 - au * au)) + 0.004;
      out.set(1.12 * u, th * Math.sin(a), lerp(zL, zT, 0.5 - 0.5 * Math.cos(a)));
    }, null, { wrapV: true })), M.skin, { parent: this.flukes });
    // ── flippers
    this.flip = {}; const FZ = this.FZ = zm(0.0), FY = -0.5, fx = this._sideX(FZ, FY) - 0.06, fg = geo.lathe(beanPts(0.48, 0.2, 2.2, 1.05, 0.78), 18);
    for (const [side, s] of [['L', 1], ['R', -1]]) { const pv = group({ parent: B, pos: [s * fx, FY, FZ] }); pv.m = mesh(fg, M.skin, { parent: pv, pos: [0, -0.4, 0], scale: [0.3, 1, 1] }); pv.s = s; this.flip[side] = pv; }
    // ── eyes: low on the sides of the head, just above the jaw corner, on soft mounds; thick brow ridges
    const er = this.er = calf ? 0.28 : 0.24, EZ = 0.72, EY = -0.25, ex = this._sideX(EZ, EY) - 0.42 * er;
    this.eyes = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      mesh(geo.sphere(1, 20, 14), M.skin, { parent: B, pos: [s * (ex - 0.45 * er), EY, EZ - 0.03], scale: [er * 1.15, er * 1.32, er * 1.36] });
      const e = makeEye(B, { r: er, pos: [s * ex, EY, EZ], sc: [1, 1.06, 0.9], rot: [0, s * W_ER, 0], s, M, lid: M.skin, line: M.line });
      const bh = group({ parent: B, pos: [s * ex, EY, EZ], rot: [0, s * W_ER, 0] }); e.bg = group({ parent: bh });
      mesh(geo.capsule(er * 0.25, er * 1.2, 6, 12), M.brow, { parent: e.bg, rot: [0, 0, PI / 2], scale: [1, 1, 0.8], cast: false });
      this.eyes[side] = e;
    }
    // ── narrow lower jaw tucked under the head (hinged at the back), teeth, tongue, mouth roof
    const JZ = 0.78, yb = spline(keys, JZ, [])[1], jg = this.jawG = group({ parent: B, pos: [0, yb + 0.03, JZ] });
    mesh(geo.lathe(beanPts(0.8, 0.2, 2.4, 0.72, 1.0), 20), M.jaw, { parent: jg, pos: [0, -0.03, 0.76], rot: [PI / 2, 0, 0], scale: [1, 1, 0.42] });
    mesh(geo.sphere(1, 14, 10), M.mouth, { parent: jg, pos: [0, 0.045, 0.72], scale: [0.11, 0.035, 0.52], cast: false });
    const tb = new Bake();
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const u = i / 6; tb.sph(1, col.tooth, { pos: [s * lerp(0.135, 0.085, u), 0.062, 0.3 + 1.1 * u], scale: [0.03, 0.055, 0.03], ws: 8, hs: 6, k: 'n' }); }
    jg.add(tb.build());
    mesh(geo.sphere(1, 14, 10), M.mouth, { parent: B, pos: [0, spline(keys, 1.5, [])[1] + 0.03, 1.5], rot: [-0.12, 0, 0], scale: [0.15, 0.06, 0.6], cast: false });
    this.corner = { L: new Tube(M.line, { segs: 8, radial: 6, cast: false, parent: B }), R: new Tube(M.line, { segs: 8, radial: 6, cast: false, parent: B }) };
    // ── painted scars / scuffs on the head + blowhole (one mesh)
    const mk = new Bake(), strip = (z0, t0, z1, t1, w, hex) => mk.add(gridGeo(8, 2, (i, j, out) => {
      const u = i / 8, wd = w * Math.pow(Math.sin(PI * u), 0.6) * (j - 1), dz = z1 - z0, da = (t1 - t0) * 0.014, l = Math.hypot(dz, da) || 1;
      this._sec(lerp(z0, z1, u) - da / l * wd, (lerp(t0, t1, u) + dz / l * wd / 0.014) * DEG, 1.006, out);
    }), hex, { k: 'n' });
    for (const [z0, t0, z1, t1, w] of [[2.25, 26, 1.6, 40, 0.036], [2.0, 8, 1.45, 0, 0.03], [1.25, 68, 0.7, 60, 0.036], [2.3, 152, 1.8, 164, 0.036], [1.6, 134, 1.05, 126, 0.03], [-0.5, 48, -1.05, 58, 0.03], [2.55, 100, 2.2, 118, 0.03]]) strip(zm(z0), t0, zm(z1), t1, w, col.scar);
    strip(2.44, 72, 2.2, 68, 0.05, col.line);
    const mm = mk.build({ parent: B }).m_n; mm.material = M.mark;
    // ── slots / anchors
    this.headC = group({ parent: B, pos: [0, 0.08, 1.6] });
    this._slot('head', B, [0, spline(keys, 1.6, [])[0], 1.6]); this._slot('mouth', jg, [0, 0.1, 1.3]); this._slot('back', B, [0, spline(keys, zm(-0.2), [])[0], zm(-0.2)]);
    this.reset(0); this.apply();
  }
  /** rest surface of the body: point of the section at z for polar angle th (0 = +X, 90° = up), scaled by k */
  _sec(z, th, k, out) {
    const pr = spline(this.keys, clamp(z, this.ZT, this.ZN), _sp), n = pr[3], c = Math.cos(th), s = Math.sin(th), r = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n);
    let y = r * s * (s >= 0 ? pr[0] : -pr[1]); if (s > 0) y += this._crest(z) * Math.pow(s, 10);
    return out.set(pr[2] * r * c * k, y * k, z);
  }
  /** half-width of the body at (z, y) */
  _sideX(z, y) { const pr = spline(this.keys, clamp(z, this.ZT, this.ZN), _sp), h = y >= 0 ? pr[0] : -pr[1]; return pr[2] * Math.pow(Math.max(0.001, 1 - Math.pow(Math.abs(y) / h, pr[3])), 1 / pr[3]); }
  reset(t = 0) { return this._reset(t, { swim: 0, swimPh: t * 1.15, bend: 0, tail: 0, fluke: 0, jaw: 0, flipL: 0, flipR: 0, brow: 0, lookZ: 0, drift: 0 }); }
  /** slow hover: bob, tiny fluke and flipper drift, wandering eyes (blinking is automatic unless p.blink is set) */
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 3.1;
    p.y += 0.1 * amt * Math.sin(t * 0.55 + sd); p.pitch += 0.018 * amt * Math.sin(t * 0.43 + sd + 1); p.roll += 0.014 * amt * Math.sin(t * 0.31 + sd * 2);
    p.swim += 0.14 * amt; p.flipL += 0.1 * amt * Math.sin(t * 0.7 + sd); p.flipR += 0.1 * amt * Math.sin(t * 0.7 + sd + 2.2); p.drift = amt;
    return this;
  }
  /** swimming: a wave travels down the body to the flukes. phase in radians (≈ t * 4 for a steady cruise), amt 0..1.5 */
  swim(phase, amt = 1) { this.p.swimPh = phase; this.p.swim = amt; return this; }
  /** world position of an eye ('L' | 'R'): the middle of its front surface */
  eyeWorld(side = 'L') { this.root.updateWorldMatrix(true, true); return this.eyes[side].eg.localToWorld(V3(0, 0, this.er)); }
  /** world position of the front of the head: draw click rings / dots from here */
  clickWorld(d = 0.05) { this.root.updateWorldMatrix(true, true); return this.bodyG.localToWorld(V3(0, 0.15, this.ZN + d)); }
  apply() {
    const p = this.p, t = this.t, sd = this.seed * 5.7, B = this.bodyG, L = this.loft, er = this.er; this._place();
    const sw = p.swim, ph = p.swimPh, Z0 = 0.3, ZE = this.ZT - 0.5, amp = 0.36 * sw, tl = p.tail, bd = p.bend, h = 0.04;
    B.position.set(0, 0.05 * sw * Math.sin(ph + 1.1), 0); B.rotation.set(0.035 * sw * Math.sin(ph + 0.3), 0, 0);
    // spine: travelling wave from behind the head to the flukes
    const oy = (z) => { const s = clamp((Z0 - z) / (Z0 - ZE)); return Math.pow(s, 1.7) * amp * Math.sin(ph - 2.4 * s) + tl * 0.55 * s * s; };
    const ox = (z) => { const s = clamp((Z0 - z) / (Z0 - ZE)); return bd * 0.9 * s * s; };
    const fr = (z) => { _T.set((ox(z + h) - ox(z - h)) / (2 * h), (oy(z + h) - oy(z - h)) / (2 * h), 1).normalize(); _S.set(_T.z, 0, -_T.x).normalize(); _U.crossVectors(_T, _S); };
    const zs = this.zs;
    for (let i = 0; i < zs.length; i++) { const z = zs[i], i3 = i * 3; fr(z); L.c[i3] = ox(z); L.c[i3 + 1] = oy(z); L.c[i3 + 2] = z; _S.toArray(L.fS, i3); _U.toArray(L.fU, i3); _T.toArray(L.fT, i3); }
    L.update();
    const zf = this.ZT - 0.06, sE = clamp((Z0 - zf) / (Z0 - ZE)); fr(zf);
    this.flukes.position.set(ox(zf), oy(zf), zf); this.flukes.quaternion.setFromRotationMatrix(_m4.makeBasis(_S, _U, _T));
    this.flukes.rotateX(-0.5 * sw * Math.cos(ph - 2.4 * sE) + 0.6 * p.fluke - 0.25 * tl);
    // flippers: −1 tucked down / back … 0 rest … 1 raised / forward (palm turns to the front)
    for (const side of ['L', 'R']) { const pv = this.flip[side], f = clamp(side === 'L' ? p.flipL : p.flipR, -1, 1.2), up = Math.max(0, f), dn = Math.max(0, -f);
      pv.rotation.set((24 - 58 * up + 42 * dn) * DEG, 0, pv.s * (40 + 62 * up - 28 * dn) * DEG, 'ZYX'); pv.m.rotation.y = -pv.s * 1.25 * smooth(up); }
    // jaw + mouth corners
    const jaw = clamp(Math.max(p.jaw + p.xJaw, this.slots.mouth.children.length ? 0.3 : 0), 0, 1.2); this.jawG.rotation.x = -0.12 + 0.5 * jaw;
    for (const side of ['L', 'R']) { const tb = this.corner[side], s = side === 'L' ? 1 : -1;
      for (let i = 0; i <= tb.n; i++) { const u = i / tb.n; this._sec(lerp(1.42, 0.92, u), (-55 + 6 * u + p.smile * 17 * u * u) * DEG, 1.004, tb.P[i]); tb.P[i].x *= s; }
      tb.build((u) => 0.011 + 0.012 * Math.sin(PI * Math.min(1, u * 1.1))); }
    // eyes + brow ridges
    const bl = this._blink(5.2, 0.42), wander = (1 - clamp(p.still)) * p.drift, dx = 0.16 * wander * noise1(t * 0.45, sd), dy = 0.1 * wander * noise1(t * 0.37, sd + 3);
    for (const side of ['L', 'R']) { const e = this.eyes[side], s = e.s;
      e.set(p.lookX + dx - s * (0.28 + 0.9 * p.lookZ), p.lookY + dy, p.lidU, p.lidD, p.lidTilt, p.pupil, bl, p.eyeScale);
      const by = er * 0.96 + p.browY + 0.06 * p.brow, bz = er * 0.9 * Math.sqrt(Math.max(0.05, 1.156 - (by / (1.06 * er)) ** 2)) + er * 0.16;
      e.bg.position.set(-s * er * 0.06, by, bz); e.bg.rotation.set(-0.5, s * (W_ER - PI / 2) * 0.75, s * (p.browRot + 0.3 * Math.max(0, -p.brow) - 0.2 * Math.max(0, p.brow)), 'YXZ'); }
    this.root.updateMatrixWorld(true);
  }
}

// ═════════════════════════ GOLDFISH + BOWL ═════════════════════════
const GFC = { body: 0xff8a1f, belly: 0xffc866, fin: 0xffab3d, brow: 0x9a3d0c, line: 0xa8440e, mouth: 0x5a1020, lip: 0xff6a4a };
const GR = [0.027, 0.034, 0.037], GEYE = { r: 0.0135, x: 0.0165, y: 0.009, z: 0.021, rot: 0.55 };
const GOLD_X = { lidU: 0.1, lidD: 0.03, lidTilt: 0, browY: 0, browRot: 0, pupil: 1, eyeScale: 1, smile: 0.3, xMouth: 0, xPitch: 0 };
export const GOLD_EXPR = {
  neutral: {},
  judging: { lidU: 0.5, lidD: 0.16, browY: -0.0034, browRot: 0.06, pupil: 0.8, smile: -0.55 },
  sad: { lidU: 0.3, lidTilt: -0.3, browY: 0.001, browRot: -0.5, pupil: 1.15, smile: -1, xPitch: 0.2 },
  shocked: { lidU: 0, lidD: 0, pupil: 0.55, eyeScale: 1.2, browY: 0.006, browRot: -0.15, xMouth: 0.9, smile: 0 },
  smug: { lidU: 0.45, lidD: 0.3, lidTilt: 0.12, browRot: 0.15, smile: 1, xPitch: -0.12 },
};
export class Goldfish extends Rig {
  /** o: { parent, pos, rot, scale, seed, colors: { body, belly, fin, ... } } — origin = centre of the body, 0.11 m long, faces +Z */
  constructor(o = {}) {
    super({ seed: 2, ...o }, GOLD_X, GOLD_EXPR);
    const col = { ...GFC, ...(o.colors || {}) }, rig = this.rig, E = GEYE;
    const M = this.mat = { body: toon(col.body, { rim: 0.9, spec: 0.25, shin: 24 }), belly: toon(col.belly, { rim: 0.6 }), fin: toon(col.fin, { rim: 0.7 }), brow: toon(col.brow, { rim: 0.3 }), line: toon(col.line, { flat: 0.5, rim: 0 }),
      mouth: toon(col.mouth, { rim: 0 }), lip: toon(col.lip, { rim: 0.3 }), ...eyeMats() };
    const B = this.bodyG = this.headC = group({ parent: rig });
    mesh(geo.sphere(1, 32, 22), M.body, { parent: B, scale: GR });
    patch(B, GR, [0, -1, 0.22], 0.72, 1.1, M.belly);
    this.eyes = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const e = makeEye(B, { r: E.r, pos: [s * E.x, E.y, E.z], sc: [1, 1.06, 0.92], rot: [0, s * E.rot, 0], s, M, lid: M.body, line: M.line });
      const bh = group({ parent: B, pos: [s * E.x, E.y, E.z], rot: [0, s * E.rot, 0] }); e.bg = group({ parent: bh });
      mesh(geo.capsule(0.0031, 0.0105, 5, 10), M.brow, { parent: e.bg, rot: [0, 0, PI / 2], scale: [1, 1, 0.75], cast: false });
      this.eyes[side] = e;
    }
    // mouth: a line that smiles / frowns, and a lip ring that opens for a "bloop"
    this.smileT = new Tube(M.line, { segs: 8, radial: 6, cast: false, parent: B });
    const my = -0.0125, lg = this.lipG = group({ parent: B, pos: [0, my, surfZ(GR, 0, my) - 0.0004], rot: [0.34, 0, 0] });
    mesh(geo.torus(1, 0.34, 8, 20), M.lip, { parent: lg, cast: false }); mesh(geo.sphere(1, 12, 8), M.mouth, { parent: lg, scale: [0.95, 0.95, 0.4], cast: false });
    // fins
    mesh(geo.sphere(1, 14, 10), M.fin, { parent: B, pos: [0, 0.035, -0.007], rot: [-0.55, 0, 0], scale: [0.0035, 0.017, 0.021] });
    mesh(geo.sphere(1, 12, 8), M.fin, { parent: B, pos: [0, -0.033, -0.012], rot: [0.6, 0, 0], scale: [0.003, 0.011, 0.012] });
    this.fins = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) { const f = group({ parent: B, pos: [s * 0.0225, -0.012, 0.003] }); mesh(geo.sphere(1, 12, 8), M.fin, { parent: f, pos: [0, -0.0105, 0], scale: [0.0026, 0.0125, 0.0085] }); f.s = s; this.fins[side] = f; }
    const tg = group({ parent: B, pos: [0, 0, -0.032], scale: [0.3, 1, 1] });
    this.tail = [new Tube(M.fin, { segs: 6, radial: 8, parent: tg }), new Tube(M.fin, { segs: 6, radial: 8, parent: tg })];
    this._slot('head', B, [0, GR[1], 0]); this._slot('mouth', B, [0, my, 0.038]);
    this.reset(0); this.apply();
  }
  reset(t = 0) { return this._reset(t, { swim: 0, swimPh: t * 7, mouth: 0, finL: 0, finR: 0 }); }
  /** hovering in place: tail and fins ripple, a "bloop" now and then */
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 2.7;
    p.y += 0.004 * amt * Math.sin(t * 1.3 + sd); p.yaw += 0.06 * amt * Math.sin(t * 0.7 + sd); p.swim += 0.35 * amt;
    p.finL += 0.5 * amt * Math.sin(t * 6 + sd); p.finR += 0.5 * amt * Math.sin(t * 6 + sd + 1.4);
    p.mouth += 0.55 * amt * bump(((t + sd) % 2.4 + 2.4) % 2.4, 1.2, 0.45);
    return this;
  }
  /** tail wag. phase in radians (≈ t * 9), amt 0..1.5 */
  swim(phase, amt = 1) { this.p.swimPh = phase; this.p.swim = amt; return this; }
  apply() {
    const p = this.p, B = this.bodyG, E = GEYE, sw = p.swim, ph = p.swimPh; this._place();
    B.rotation.set(p.xPitch, -0.14 * sw * Math.sin(ph), 0);
    for (let k = 0; k < 2; k++) { const tb = this.tail[k], dir = k ? -1 : 1;
      for (let i = 0; i <= tb.n; i++) { const u = i / tb.n; tb.P[i].set((0.02 * sw + 0.003) * u * Math.sin(ph - 1.5 * u - 0.5 + k * 0.35) / 0.3, dir * 0.03 * Math.pow(u, 0.85), -0.046 * u); }
      tb.build((u) => 0.0045 + 0.0125 * Math.pow(Math.sin(PI * Math.min(1, u * 1.12)), 0.8)); }
    for (const side of ['L', 'R']) { const f = this.fins[side], v = clamp(side === 'L' ? p.finL : p.finR, -1, 1); f.rotation.set(0.55 - 0.3 * v, 0, f.s * (0.75 + 0.5 * v), 'ZYX'); }
    const open = clamp(p.mouth + p.xMouth), tb = this.smileT, w = 0.0095 * (1 - 0.6 * open), sm = p.smile;
    this.lipG.visible = open > 0.04; this.lipG.scale.setScalar(lerp(0.0012, 0.0078, open));
    for (let i = 0; i <= tb.n; i++) { const u = i / tb.n * 2 - 1, x = u * w, y = -0.0125 + sm * 0.0048 * (u * u - 0.4); tb.P[i].set(x, y, surfZ(GR, x, y) + 0.0003); }
    tb.build((u) => (0.00115 * Math.pow(Math.sin(PI * u), 0.5) + 0.0003) * (1 - open));
    const bl = this._blink(3.4, 0.16);
    for (const side of ['L', 'R']) { const e = this.eyes[side], s = e.s;
      e.set(p.lookX, p.lookY, p.lidU, p.lidD, p.lidTilt, p.pupil, bl, p.eyeScale);
      const by = E.r * 1.0 + p.browY, bz = E.r * 0.92 * Math.sqrt(Math.max(0.05, 1.156 - (by / (1.06 * E.r)) ** 2)) + 0.0022;
      e.bg.position.set(0, by, bz); e.bg.rotation.set(-0.55, 0, s * p.browRot); }
    this.root.updateMatrixWorld(true);
  }
}

/**
 * Round glass bowl with an open rim. o: { r: 0.2, water: true, gravel: true, plant: true, seed, gravelColor, parent, pos, rot, scale }
 * → Group { root, r, anchors: { fish, top, rim } (bowl space), anchor(name) → world }. Stands on y = 0; 1.71 r tall.
 */
export function fishbowl(o = {}) {
  const r = o.r ?? 0.2, root = group(), TOP = 0.62, BOT = PI - Math.acos(0.9), c = group({ parent: root, pos: [0, 0.9 * r, 0], scale: r });
  const shell = track(new THREE.SphereGeometry(1, 40, 22, 0, TAU, TOP, BOT - TOP));
  mesh(shell, toon(0xcdeaff, { transparent: true, opacity: 0.2, side: THREE.BackSide, rim: 0 }), { parent: c, order: 1 });
  if (o.water !== false) {
    const lv = 0.42, t0 = Math.acos(lv / 0.97), t1 = PI - Math.acos(0.9 / 0.97), wr = 0.97 * Math.sin(t0);
    mesh(track(new THREE.SphereGeometry(0.97, 36, 16, 0, TAU, t0, t1 - t0)), toon(0x58c4ee, { transparent: true, opacity: 0.25, rim: 0.2 }), { parent: c, order: 2 });
    mesh(geo.circle(1, 40), toon(0xbfeaff, { transparent: true, opacity: 0.42, side: THREE.DoubleSide, flat: 0.4, rim: 0 }), { parent: c, pos: [0, lv, 0], rot: [-PI / 2, 0, 0], scale: wr, order: 3 });
    mesh(geo.torus(1, 0.016, 6, 40), toon(0xffffff, { transparent: true, opacity: 0.6, flat: 0.7, rim: 0 }), { parent: c, pos: [0, lv, 0], rot: [PI / 2, 0, 0], scale: wr, order: 3 });
  }
  mesh(shell, toon(0xe2f5ff, { transparent: true, opacity: 0.13, spec: 0.9, shin: 70, rim: 1 }), { parent: c, order: 4 });
  mesh(geo.torus(Math.sin(TOP), 0.036, 8, 40), toon(0xdff3ff, { spec: 0.6, shin: 40, rim: 1 }), { parent: c, pos: [0, Math.cos(TOP), 0], rot: [PI / 2, 0, 0] });
  mesh(geo.cyl(0.45, 0.47, 0.06, 32), toon(0xcfe9fa, { spec: 0.4, rim: 0.8 }), { parent: c, pos: [0, -0.87, 0] });
  const hi = toon(0xffffff, { transparent: true, opacity: 0.62, flat: 1, rim: 0 });
  patch(c, [1, 1, 1], [-0.56, 0.42, 0.7], 0.075, 0.3, hi, { roll: -0.55, lift: 1.004 }).renderOrder = 5;
  patch(c, [1, 1, 1], [-0.33, 0.74, 0.58], 0.06, 0.07, hi, { lift: 1.004 }).renderOrder = 5;
  if (o.gravel !== false || o.plant !== false) {
    const b = new Bake(), rr = rng(o.seed ?? 3), top = (d) => 0.19 - 0.18 * d * d;
    if (o.gravel !== false) {
      const pr = [[0.001, 0.006], [0.42, 0.006], [0.53, 0.06]]; for (const d of [0.615, 0.5, 0.35, 0.2, 0.001]) pr.push([d, top(d)]);
      b.lathe(pr.map(([x, y]) => [x * r, y * r]), 28, o.gravelColor ?? 0xffb9a6, { k: 'g' });
      const cand = [0xff7eb6, 0x63d6c8, 0xffd75e, 0xffffff, 0x7aa8ff, 0xff9a62];
      for (let i = 0; i < 46; i++) { const a = rr() * TAU, d = Math.sqrt(rr()) * 0.57, s = 0.036 * rr.range(0.7, 1.3) * r;
        b.sph(1, rr.pick(cand), { pos: [Math.cos(a) * d * r, top(d) * r + s * 0.2, Math.sin(a) * d * r], rot: [0, rr() * TAU, 0], scale: [s * 1.25, s * 0.7, s], ws: 8, hs: 6, k: 'g' }); }
    }
    if (o.plant !== false) {
      const px = -0.3 * r, pz = -0.24 * r, py = top(0.38) * r;
      for (let i = 0; i < 6; i++) { const yaw = i * 1.25 + rr() * 0.5, lean = 0.16 + 0.3 * rr(), hh = r * rr.range(0.42, 0.72) * (i ? 1 : 1.12), sl = Math.sin(lean) * hh / 2;
        b.sph(1, [0x1f9d6b, 0x6fe08b], { pos: [px + Math.sin(yaw) * sl, py + Math.cos(lean) * hh / 2 - 0.02 * r, pz + Math.cos(yaw) * sl], rot: [lean, yaw, 0], order: 'YXZ', scale: [0.052 * r, hh / 2, 0.016 * r], ws: 10, hs: 8 }); }
    }
    b.build({ parent: root });
  }
  root.r = r;
  return place(withAnchors(root, { fish: [0, 0.78 * r, 0.2 * r], top: [0, 1.714 * r, 0], rim: [0.58 * r, 1.714 * r, 0] }), o);
}
/** small shaker tub of fish food (0.09 m tall, stands on y = 0, label toward +Z). o: { color, lid, parent, pos, rot, scale } */
export function fishFood(o = {}) {
  const root = group(), lab = once('fishFoodTex', () => canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#fff6dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff8a1f';
    c.beginPath(); c.ellipse(118, 44, 40, 25, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(150, 44); c.lineTo(188, 20); c.lineTo(188, 68); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(98, 38, 9, 0, TAU); c.fill(); c.fillStyle = '#1d1420'; c.beginPath(); c.arc(96, 38, 4.5, 0, TAU); c.fill();
    c.fillStyle = '#1b5fa8'; c.font = `800 40px ${FONT}`; c.textAlign = 'center'; c.fillText('fish food', w / 2, 114);
  }));
  mesh(geo.cyl(0.03, 0.028, 0.074, 24), toon(o.color ?? 0xffd23f, { rim: 0.6 }), { parent: root, pos: [0, 0.037, 0] });
  mesh(track(new THREE.CylinderGeometry(0.0304, 0.0291, 0.046, 20, 1, true, -1.05, 2.1)), toon(0xffffff, { map: lab.tex, flat: 0.25, rim: 0 }), { parent: root, pos: [0, 0.038, 0], cast: false });
  mesh(geo.cyl(0.0325, 0.0325, 0.016, 24), toon(o.lid ?? 0xe8433a, { rim: 0.6, spec: 0.3 }), { parent: root, pos: [0, 0.082, 0] });
  const dots = new Bake(); for (let i = 0; i < 5; i++) dots.cyl(0.0035, 0.0035, 0.002, 0x7a1d18, { pos: [Math.cos(i * TAU / 5) * 0.014, 0.0905, Math.sin(i * TAU / 5) * 0.014], rs: 8, k: 'f' });
  dots.build({ parent: root });
  return place(root, o);
}

// ═════════════════════════ OCTOPUS ═════════════════════════
const OCC = { skin: 0xf26f4a, skin2: 0x8d5bd0, under: 0xffcbb0, spot: 0xd94f2c, brow: 0x9a3820, mouth: 0x4a1020, line: 0x7a2a18, sucker: 0xffe9dc };
const OH = [0.2, 0.225, 0.205], OHY = 0.4, OEYE = { r: 0.07, x: 0.085, y: -0.03 }, O_SG = 16, O_RG = O_SG + 3, O_RD = 10;
const OCTO_X = { lidU: 0.12, lidD: 0.04, lidTilt: 0, lidU_L: 0, lidU_R: 0, browY: 0, browY_L: 0, browY_R: 0, browRot: 0, pupil: 0.95, eyeScale: 1, px: 1.45, smile: 0.55, skew: 0, mouth: 0, xTilt: 0, xPitch: 0, xArm: 0 };
export const OCTO_EXPR = {
  calm: {},
  curious: { lidU: 0, browY: 0.022, pupil: 1.08, eyeScale: 1.07, smile: 0.35, xTilt: 0.2, xPitch: 0.06 },
  sceptical: { lidU: 0.42, lidD: 0.2, lidU_L: -0.2, browY_L: 0.04, browY_R: -0.014, browRot: 0.12, pupil: 0.85, smile: -0.35, skew: 0.3, xTilt: -0.12 },
  amused: { lidU: 0.28, lidD: 0.55, browY: 0.018, browRot: -0.1, smile: 1, pupil: 1.02, xPitch: -0.06 },
  alarmed: { lidU: 0, lidD: 0, pupil: 0.55, eyeScale: 1.2, px: 1.15, browY: 0.045, browRot: -0.32, mouth: 1, smile: 0, xArm: 0.45 },
};
const _o1 = V3(), _o2 = V3(), _o3 = V3(), _o4 = V3(), _o5 = V3(), _o6 = V3(), _o7 = V3();
export class Octopus extends Rig {
  /** o: { parent, pos, rot, scale, seed, colors: { skin, skin2, under, spot } } — sits on y = 0, 0.62 m tall, arms reach ≈ 0.5 m around it */
  constructor(o = {}) {
    super({ seed: 4, ...o }, OCTO_X, OCTO_EXPR);
    const col = this.col = { ...OCC, ...(o.colors || {}) }, rig = this.rig, E = OEYE, sd = this.seed;
    if (o.colors && o.colors.skin && !o.colors.spot) col.spot = mulHex(col.skin, 0.82);
    const M = this.mat = { skin: toon(col.skin, { rim: 1.0 }), under: toon(col.under, { rim: 0.5 }), spot: toon(col.spot, { rim: 0.6 }), brow: toon(col.brow, { rim: 0.3 }), line: toon(col.line, { flat: 0.5, rim: 0 }),
      mouth: toon(col.mouth, { rim: 0 }), sucker: toon(col.sucker, { rim: 0.3 }), ...eyeMats() };
    const C3 = (h) => new THREE.Color(h);
    this._tc = { skin: [C3(col.skin), C3(col.skin2)], spot: [C3(col.spot), C3(mulHex(col.skin2, 0.76))], under: [C3(col.under), C3(mixHex(col.skin2, 0xffffff, 0.62))] };
    // ── web + eight arms in one mesh (top = skin, underside = pale), suckers as instances
    const B = this.bodyG = group({ parent: rig });
    mesh(geo.sphere(1, 24, 16), M.skin, { parent: B, pos: [0, 0.15, 0], scale: [0.17, 0.11, 0.17] });
    const nv = 8 * O_RG * O_RD, iS = [], iU = [];
    this._ap = new Float32Array(nv * 3); this._an = new Float32Array(nv * 3); this._ab = new Float32Array(8 * (O_SG + 1) * 3);
    for (let a = 0; a < 8; a++) for (let i = 0; i < O_RG - 1; i++) for (let j = 0; j < O_RD; j++) {
      const v = (a * O_RG + i) * O_RD, A0 = v + j, B0 = v + (j + 1) % O_RD, C0 = A0 + O_RD, D0 = B0 + O_RD; (j >= 6 && j <= 8 ? iU : iS).push(A0, B0, C0, B0, D0, C0); }
    const ag = track(bufGeo(this._ap, this._an, null, iS.concat(iU))); ag.addGroup(0, iS.length, 0); ag.addGroup(iS.length, iU.length, 1);
    this.armMesh = new THREE.Mesh(ag, [M.skin, M.under]); this.armMesh.frustumCulled = false; this.armMesh.layers.enable(1); B.add(this.armMesh);
    this.suck = new THREE.InstancedMesh(geo.sphere(1, 8, 6), M.sucker, 40); this.suck.frustumCulled = false; B.add(this.suck);
    this.arms = [];
    for (let a = 0; a < 8; a++) { const ph = (a + 0.5) / 8 * TAU, er = V3(Math.sin(ph), 0, Math.cos(ph)), et = V3(Math.cos(ph), 0, -Math.sin(ph)), tau = 0.35 + 0.55 * hash(a * 7.7 + sd), cd = a % 2 ? 1 : -1;
      this.arms.push({ er, et, ax: et.clone().multiplyScalar(-Math.cos(tau)).addScaledVector(UP, Math.sin(tau) * cd).normalize(), k: 0.88 + 0.24 * hash(a * 3.1 + sd), bend: (hash(a * 5.3 + sd * 2) - 0.5) * 0.3,
        P: Array.from({ length: O_SG + 1 }, () => V3()) }); }
    // ── head / mantle
    const hc = this.headC = group({ parent: rig });
    mesh(geo.sphere(1, 40, 28), M.skin, { parent: hc, scale: OH });
    for (const [at, ax, ay, roll] of [[[0.5, 0.8, -0.3], 0.3, 0.25, 0.4], [[-0.62, 0.62, 0.12], 0.2, 0.25, 0], [[-0.15, 0.9, -0.5], 0.25, 0.2, 0.8], [[0.8, 0.25, -0.5], 0.16, 0.19, 0], [[0.12, 1, 0.25], 0.13, 0.11, 0]]) patch(hc, OH, at, ax, ay, M.spot, { roll });
    this.ez = surfZ(OH, E.x, E.y) - 0.5 * E.r; this.eyes = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const e = makeEye(hc, { r: E.r, pos: [s * E.x, E.y, this.ez], s, M, lid: M.skin, line: M.line });
      e.bg = group({ parent: hc }); mesh(geo.capsule(0.015, 0.052, 6, 12), M.brow, { parent: e.bg, rot: [0, 0, PI / 2], scale: [1, 1, 0.7], cast: false });
      this.eyes[side] = e;
    }
    this.smileT = new Tube(M.line, { segs: 10, radial: 6, cast: false, parent: hc });
    this.mouthO = mesh(geo.sphere(1, 16, 12), M.mouth, { parent: hc, cast: false });
    this._slot('head', hc, [0, OH[1], 0]); this._slot('armL', B, [0, 0, 0]); this._slot('armR', B, [0, 0, 0]);
    this.reset(0); this.apply();
  }
  reset(t = 0) { return this._reset(t, { headTilt: 0, headYaw: 0, headPitch: 0, curl: 0.45, reachL: null, reachR: null, gripL: 0, gripR: 0, armUp: 0, tint: 0, life: 1, bounce: 0 }); }
  /** breathing, little head movements (the arms always move slowly with t; p.life scales that) */
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 1.9;
    p.squash += 0.022 * amt * Math.sin(t * 1.8 + sd); p.headTilt += 0.05 * amt * noise1(t * 0.5, sd); p.headYaw += 0.07 * amt * noise1(t * 0.4, sd + 5); p.headPitch += 0.03 * amt * Math.sin(t * 0.9 + sd);
    return this;
  }
  _ring(ri, c, r, tilt) {
    const pos = this._ap, nor = this._an, ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let j = 0; j < O_RD; j++) { const a = j / O_RD * TAU, ca = Math.cos(a), sa = Math.sin(a), k = (ri * O_RD + j) * 3, nx = _S.x * ca + _U.x * sa, ny = _S.y * ca + _U.y * sa, nz = _S.z * ca + _U.z * sa;
      pos[k] = c.x + nx * r; pos[k + 1] = c.y + ny * r; pos[k + 2] = c.z + nz * r; nor[k] = nx * ct + _T.x * st; nor[k + 1] = ny * ct + _T.y * st; nor[k + 2] = nz * ct + _T.z * st; }
  }
  apply() {
    const p = this.p, t = this.t, sd = this.seed * 4.3, M = this.mat, E = OEYE; this._place();
    const tn = clamp(p.tint); for (const k in this._tc) M[k].color.copy(this._tc[k][0]).lerp(this._tc[k][1], tn);
    // head tilts about its base
    const H = this.headC; _q.setFromEuler(_eu.set(p.headPitch + p.xPitch, p.headYaw, p.headTilt + p.xTilt, 'YXZ'));
    _a.set(0, 0.2, 0).applyQuaternion(_q); H.position.set(_a.x, OHY - 0.2 + _a.y + p.bounce, _a.z); H.quaternion.copy(_q);
    // arms
    const up = clamp(p.armUp + p.xArm), curl = clamp(p.curl), rf = (u) => lerp(0.054, 0.015, Math.pow(u, 0.8)), RHO = 0.04;
    for (let a = 0; a < 8; a++) {
      const A = this.arms[a], P = A.P, er = A.er, et = A.et, w1 = Math.sin(t * 0.6 + a * 2.1 + sd) * p.life, w2 = Math.sin(t * 0.41 + a * 1.37 + sd * 1.7) * p.life, k = A.k;
      const q1y = 0.2 + 0.1 * up, q1l = 0.02 * w1, q2r = 0.29 * k, q2y = 0.34 * up, q2l = A.bend * 0.5 + 0.03 * w2, q3r = (0.47 - 0.12 * up) * k, q3y = 0.03 + 0.5 * up, q3l = A.bend + 0.05 * w1;
      const tg = a === 0 ? p.reachL : a === 7 ? p.reachR : null, rw = tg ? clamp(tg[3] ?? 1) : 0, cT = lerp(0.5, 5.2, curl) * (1 + 0.12 * w2) * (1 - rw);
      const slot = a === 0 ? this.slots.armL : a === 7 ? this.slots.armR : null, grip = slot ? clamp(Math.max(a === 0 ? p.gripL : p.gripR, slot.children.length ? 1 : 0)) : 0;
      if (rw > 0) {   // shoulder _o1, target _o2 (clamped to the arm's reach), outward direction _o3, side the arm passes _o4
        _o1.copy(er).multiplyScalar(0.1); _o1.y = 0.19; _o2.set(tg[0], tg[1], tg[2]); _o5.subVectors(_o2, _o1); const dl = _o5.length(); if (dl > 0.62) _o2.copy(_o1).addScaledVector(_o5, 0.62 / dl);
        _o3.set(_o2.x, 0, _o2.z); if (_o3.lengthSq() < 1e-6) _o3.copy(er); _o3.normalize(); const hd = a === 0 ? 1 : -1; _o4.set(-_o3.z * hd, 0, _o3.x * hd);
      }
      for (let i = 0; i <= O_SG; i++) {
        const u = i / O_SG, v = 1 - u, b0 = v * v * v, b1 = 3 * v * v * u, b2 = 3 * v * u * u, b3 = u * u * u;
        const rho = b0 * 0.1 + b1 * 0.25 + b2 * q2r + b3 * q3r, y = b0 * 0.19 + b1 * q1y + b2 * q2y + b3 * q3y, l = b1 * q1l + b2 * q2l + b3 * q3l;
        _a.set(er.x * rho + et.x * l, Math.max(y, rf(u) * 0.9), er.z * rho + et.z * l);
        if (i > 9) { const f = (i - 9) / 7; _d.subVectors(_a, _b).applyAxisAngle(A.ax, cT * Math.pow(f, 1.3)).multiplyScalar(1 - 0.35 * f); _b.copy(_a); P[i].copy(P[i - 1]).add(_d); } else { _b.copy(_a); P[i].copy(_a); }
        if (rw > 0) {
          // pointing: one curve ending at the target; gripping: the curve arrives beside the target and the tip wraps around it
          const bz = (uu, end, out) => { const vv = 1 - uu, c0 = vv * vv * vv, c1 = 3 * vv * vv * uu, c2 = 3 * vv * uu * uu, c3 = uu * uu * uu;
            _o5.copy(_o1).addScaledVector(er, 0.13).addScaledVector(UP, 0.07); _o6.copy(end).addScaledVector(_o3, -0.15).addScaledVector(UP, 0.06);
            return out.set(c0 * _o1.x + c1 * _o5.x + c2 * _o6.x + c3 * end.x, c0 * _o1.y + c1 * _o5.y + c2 * _o6.y + c3 * end.y, c0 * _o1.z + c1 * _o5.z + c2 * _o6.z + c3 * end.z); };
          bz(u, _o2, _e);
          if (grip > 0) {
            if (i <= 12) { _o7.copy(_o2).addScaledVector(_o4, RHO); bz(i / 12, _o7, _f); }
            else { const ps = (i - 12) * 1.18; _f.copy(_o2).addScaledVector(_o4, RHO * Math.cos(ps)).addScaledVector(_o3, RHO * Math.sin(ps)).addScaledVector(UP, 0.008 * (i - 12)); }
            _e.lerp(_f, grip);
          }
          P[i].lerp(_e, rw);
        }
      }
      // skin the arm: the reference "up" is carried along, so curled tips show their pale underside
      let ring = a * O_RG; _U.set(0, 1, 0);
      for (let i = 0; i <= O_SG; i++) {
        _T.subVectors(P[Math.min(O_SG, i + 1)], P[Math.max(0, i - 1)]).normalize(); _U.addScaledVector(_T, -_U.dot(_T)); if (_U.lengthSq() < 1e-8) _U.copy(er); _U.normalize(); _S.crossVectors(_U, _T);
        const r = rf(i / O_SG); this._ring(ring++, P[i], r, 0); _U.toArray(this._ab, (a * (O_SG + 1) + i) * 3);
        if (i === O_SG) { this._ring(ring++, _a.copy(P[i]).addScaledVector(_T, r * 0.62), r * 0.76, 0.7); this._ring(ring++, _a.copy(P[i]).addScaledVector(_T, r * 0.98), r * 0.14, 1.45); }
      }
      for (let j = 0; j < 5; j++) { const i = 8 + j * 2, r = rf(i / O_SG), s = r * 0.4; _b.fromArray(this._ab, (a * (O_SG + 1) + i) * 3); _a.copy(P[i]).addScaledVector(_b, -r * 0.8);
        this.suck.setMatrixAt(a * 5 + j, _m4.makeScale(s, s, s).setPosition(_a)); }
      if (slot) { slot.position.copy(P[O_SG]); if (rw > 0) slot.position.lerp(_o2, rw * Math.max(grip, 0.0)); }
    }
    this.armMesh.geometry.attributes.position.needsUpdate = true; this.armMesh.geometry.attributes.normal.needsUpdate = true; this.suck.instanceMatrix.needsUpdate = true;
    // face
    const bl = this._blink(3.6, 0.18), open = clamp(p.mouth), tb = this.smileT, my = -0.128, w = 0.052 * (1 - 0.5 * open);
    for (const side of ['L', 'R']) { const e = this.eyes[side], s = e.s, L = side === 'L';
      e.set(p.lookX, p.lookY, p.lidU + (L ? p.lidU_L : p.lidU_R), p.lidD, p.lidTilt, p.pupil, bl, p.eyeScale, p.px);
      const bx = s * E.x, by = E.y + E.r * 1.02 + p.browY + (L ? p.browY_L : p.browY_R), dy = by - E.y;
      e.bg.position.set(bx, by, Math.max(surfZ(OH, bx, by), this.ez + E.r * 0.92 * Math.sqrt(Math.max(0.02, 1.156 - (dy / (1.1 * E.r)) ** 2))) + 0.012); e.bg.rotation.set(-0.4, 0, s * p.browRot); }
    for (let i = 0; i <= tb.n; i++) { const u = i / tb.n * 2 - 1, x = u * w, y = my + p.smile * 0.024 * (u * u - 0.35) + p.skew * 0.014 * u; tb.P[i].set(x, y, surfZ(OH, x, y) + 0.002); }
    tb.build((u) => (0.0062 * Math.pow(Math.sin(PI * u), 0.5) + 0.0015) * (1 - open));
    const mo = this.mouthO; mo.visible = open > 0.04; mo.position.set(0, my - 0.006, surfZ(OH, 0, my - 0.006) - 0.004); mo.scale.set(0.03 * open, 0.038 * open, 0.012);
    this.root.updateMatrixWorld(true);
  }
}

// ───── PART 2 ─────
