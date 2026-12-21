// nature.js — outdoor places away from the city: a small kit (sky, clouds, terrain, trees, props) + 15 location presets.
// Storybook-diorama look: rounded hills, lollipop trees, puffy clouds, one strong colour identity per place.
// Static geometry is baked into a handful of vertex-coloured meshes, so a whole forest costs 2–3 draw calls.
// API reference: docs/api/nature.md
import { THREE, toon, mesh, group, geo, canvasTex, glow, track, clamp, lerp, smooth, ease, hash, noise1, V3, DEG, tw, bump, pop } from './core.js';
import { FONT } from './overlay.js';
import { C, css } from './palette.js';

const PI = Math.PI, TAU = PI * 2;

// ───────────────────────── small helpers ─────────────────────────
const _pos = new THREE.Vector3(), _quat = new THREE.Quaternion(), _scl = new THREE.Vector3(), _eul = new THREE.Euler();
const _n3 = new THREE.Matrix3(), _v = new THREE.Vector3(), _w = new THREE.Vector3();
const _ca = new THREE.Color(), _cb = new THREE.Color(), _cc = new THREE.Color();
const _dummy = new THREE.Object3D();

/** mix two hex colours → hex */
const mixHex = (a, b, t) => _ca.set(a).lerp(_cb.set(b), clamp(t)).getHex();
/** brighten / darken a hex colour */
const mulHex = (a, k) => { _ca.set(a); return _cb.setRGB(clamp(_ca.r * k), clamp(_ca.g * k), clamp(_ca.b * k)).getHex(); };
/** deterministic random stream */
function rng(seed = 1) {
  let i = 0; const f = () => hash(seed * 17.13 + (++i) * 1.6180339);
  f.range = (a, b) => a + (b - a) * f(); f.pick = (arr) => arr[Math.min(arr.length - 1, Math.floor(f() * arr.length))]; f.sign = () => (f() < 0.5 ? -1 : 1);
  return f;
}
/** smooth 2-D value noise 0..1 */
function noise2(x, y, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const h = (i, j) => hash(i * 12.9898 + j * 78.233 + seed * 37.719);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
}
function xf(o = {}) {
  if (o.matrix) return o.matrix.clone();
  const p = o.pos, r = o.rot, s = o.scale;
  _pos.set(p ? p[0] : 0, p ? p[1] : 0, p ? p[2] : 0); _eul.set(r ? r[0] : 0, r ? r[1] : 0, r ? r[2] : 0); _quat.setFromEuler(_eul);
  if (s === undefined) _scl.set(1, 1, 1); else if (Array.isArray(s)) _scl.set(s[0], s[1], s[2]); else _scl.setScalar(s);
  return new THREE.Matrix4().compose(_pos, _quat, _scl);
}
/** apply the standard builder options (parent, pos, rot, scale) to a root */
function place(root, o = {}) {
  if (o.pos) root.position.set(...o.pos);
  if (o.rot) root.rotation.set(...o.rot);
  if (o.scale !== undefined) { if (Array.isArray(o.scale)) root.scale.set(...o.scale); else root.scale.setScalar(o.scale); }
  if (o.s !== undefined) root.scale.multiplyScalar(o.s);
  if (o.parent) o.parent.add(root);
  root.root = root; // so both `x` and `x.root` work
  return root;
}
/** give a kit object named anchors: obj.anchors (local) + obj.anchor(name) → world [x,y,z] */
function withAnchors(root, table) {
  root.anchors = table;
  root.anchor = (name) => { const a = table[name]; if (!a) throw new Error(`unknown anchor "${name}" (have: ${Object.keys(table).join(', ')})`); root.updateWorldMatrix(true, false); const v = root.localToWorld(V3(a[0], a[1], a[2])); return [v.x, v.y, v.z]; };
  return root;
}
const wpos = (obj, p = [0, 0, 0]) => { obj.updateWorldMatrix(true, false); const v = obj.localToWorld(V3(p[0], p[1], p[2])); return [v.x, v.y, v.z]; };

// per-shot cache (materials / textures shared by everything built in the same shot; cleared when the shot is disposed)
let _shot = null;
function once(key, make) {
  if (!_shot) { _shot = new Map(); track({ dispose() { _shot = null; } }); }
  if (!_shot.has(key)) _shot.set(key, make());
  return _shot.get(key);
}
/** give a material its own copy of some shared lighting uniforms (so it can ignore fog / exposure / have its own sun) */
function own(mat, vals) {
  for (const k in vals) { const v = vals[k]; mat.uniforms[k] = { value: v }; }
  return mat;
}
const NOFOG = () => ({ uFogNear: 1e7, uFogFar: 2e7 });
/** unlit "glowing" material that ignores fog and scene exposure (sun, windows, flames, stars) */
function emis(color, o = {}) { return own(toon(color, { flat: 1, rim: 0, ...o }), { ...NOFOG(), uExposure: new THREE.Color(1, 1, 1) }); }

// vertex-colour material classes used by the baker:  key → [material key, casts shadow, renderOrder]
const VM = {
  a: () => toon(0xffffff, { vcol: true }),                                   // lit + rim
  g: () => toon(0xffffff, { vcol: true, rim: 0 }),                           // big flat things / ground
  d: () => toon(0xffffff, { vcol: true, rim: 0, polygonOffset: 2 }),         // decals lying on the ground
  s: () => toon(0xffffff, { vcol: true, spec: 0.45, shin: 30 }),             // shiny
  f: () => toon(0xffffff, { vcol: true, flat: 1, rim: 0 }),                  // unlit
  e: () => emis(0xffffff, { vcol: true }),                                   // glowing (no fog, no exposure)
  c: () => own(toon(0xffffff, { vcol: true, rim: 0 }), NOFOG()),             // clouds / far sky things (lit, no fog)
};
const CLS = { a: ['a', 1, 0], n: ['a', 0, 0], g: ['g', 0, 6], G: ['g', 1, 0], d: ['d', 0, 7], s: ['s', 1, 0], f: ['f', 0, 0], e: ['e', 0, 0], c: ['c', 0, 0], far: ['g', 0, 5] };
const vmat = (k) => once('vm_' + k, VM[k]);

// ───────────────────────── baker: author with primitives → a few merged vertex-coloured meshes ─────────────────────────
function mergeItems(items) {
  let nv = 0, ni = 0;
  for (const it of items) { const n = it.g.attributes.position.count; nv += n; ni += it.g.index ? it.g.index.count : n; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  for (const it of items) {
    const g = it.g, P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv ? g.attributes.uv.array : null, n = g.attributes.position.count;
    const e = it.m.elements, ne = _n3.getNormalMatrix(it.m).elements, ce = it.cm.elements, flip = it.m.determinant() < 0;
    const c = it.col, tint = it.tint; let mode = 0, y0 = 0, yr = 1;
    if (typeof c === 'function') mode = 2;
    else if (Array.isArray(c)) { mode = 1; if (!g.boundingBox) g.computeBoundingBox(); y0 = g.boundingBox.min.y; yr = 1 / Math.max(1e-6, g.boundingBox.max.y - y0); _ca.set(c[0]); _cb.set(c[1]); }
    else _cc.set(c);
    for (let i = 0; i < n; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], k = (vo + i) * 3;
      pos[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[k + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
      let a = ne[0] * nx + ne[3] * ny + ne[6] * nz, b = ne[1] * nx + ne[4] * ny + ne[7] * nz, d = ne[2] * nx + ne[5] * ny + ne[8] * nz;
      const l = 1 / Math.max(1e-9, Math.hypot(a, b, d)); nor[k] = a * l; nor[k + 1] = b * l; nor[k + 2] = d * l;
      if (U) { uv[(vo + i) * 2] = U[i * 2]; uv[(vo + i) * 2 + 1] = U[i * 2 + 1]; }
      if (mode === 1) _cc.copy(_ca).lerp(_cb, clamp((y - y0) * yr));
      else if (mode === 2) c(ce[0] * x + ce[4] * y + ce[8] * z + ce[12], ce[1] * x + ce[5] * y + ce[9] * z + ce[13], ce[2] * x + ce[6] * y + ce[10] * z + ce[14], _cc);
      if (tint) { col[k] = _cc.r * tint.r; col[k + 1] = _cc.g * tint.g; col[k + 2] = _cc.b * tint.b; } else { col[k] = _cc.r; col[k + 1] = _cc.g; col[k + 2] = _cc.b; }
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
const sc3 = (o, x, y, z) => { const s = o && o.scale; const t = s === undefined ? [x, y, z] : Array.isArray(s) ? [x * s[0], y * s[1], z * s[2]] : [x * s, y * s, z * s]; return { ...o, scale: t }; };

class Bake {
  constructor() { this.it = []; this.st = [new THREE.Matrix4()]; }
  get top() { return this.st[this.st.length - 1]; }
  push(o) { this.st.push(this.top.clone().multiply(xf(o))); return this; }
  pop() { this.st.pop(); return this; }
  /** colour: hex | [bottomHex, topHex] (gradient over the piece) | (x, y, z, outColor) => void (object space) ; o.k = material class */
  add(g, col, o = {}) { const m = this.top.clone().multiply(xf(o)); this.it.push({ g, col, m, cm: m, k: o.k || 'a', tint: null }); return this; }
  /** merge another bake into this one (transformed, optionally tinted / forced into another class) */
  use(b, o = {}) {
    const m = this.top.clone().multiply(xf(o)), tint = o.tint !== undefined ? new THREE.Color(o.tint) : null;
    for (const i of b.it) this.it.push({ g: i.g, col: i.col, m: m.clone().multiply(i.m), cm: i.cm, k: o.k ? (typeof o.k === 'function' ? o.k(i.k) : o.k) : i.k, tint: tint ? (i.tint ? i.tint.clone().multiply(tint) : tint) : i.tint });
    return this;
  }
  box(w, h, d, col, o) { return this.add(geo.box(1, 1, 1), col, sc3(o, w, h, d)); }
  rbox(w, h, d, r, col, o) { return this.add(geo.rbox(w, h, d, r, 3), col, o); }
  sph(r, col, o = {}) { return this.add(geo.sphere(1, o.ws || 16, o.hs || 12), col, sc3(o, r, r, r)); }
  cyl(rt, rb, h, col, o = {}) { const k = Math.round(rt / Math.max(1e-6, rb) * 50) / 50; return this.add(geo.cyl(k, 1, 1, o.segs || 14), col, sc3(o, rb, h, rb)); }
  cone(r, h, col, o = {}) { return this.add(geo.cone(1, 1, o.segs || 14), col, sc3(o, r, h, r)); }
  caps(r, len, col, o = {}) { const k = Math.round(len / r * 10) / 10; return this.add(geo.capsule(1, k, 5, o.segs || 10), col, sc3(o, r, r, r)); }
  torus(r, tube, col, o = {}) { return this.add(geo.torus(r, tube, o.rs || 8, o.ts || 24, o.arc || TAU), col, o); }
  plane(w, h, col, o) { return this.add(geo.plane(1, 1), col, sc3(o, w, h, 1)); }
  disc(r, col, o = {}) { return this.add(geo.circle(1, o.segs || 28), col, sc3({ rot: [-PI / 2, 0, 0], ...o }, r, r, 1)); }
  lathe(pts, col, o = {}) { return this.add(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), o.segs || 20, o.phi0 || 0, o.phi || TAU), col, o); }
  tube(pts, rad, col, o = {}) { return this.add(tubeGeo(pts, rad, o.segs || 8, o.closed), col, o); }
  /** → THREE.Group holding one merged mesh per material class */
  build(o = {}) {
    const root = group(), by = {};
    for (const it of this.it) (by[it.k] || (by[it.k] = [])).push(it);
    for (const k in by) {
      const [mk, cast, order] = CLS[k]; const me = new THREE.Mesh(mergeItems(by[k]), o.mat || vmat(mk));
      if (cast && o.cast !== false) me.layers.enable(1); me.renderOrder = order; root.add(me);
    }
    return place(root, o);
  }
}
const B = () => new Bake();

/** tube along a polyline. pts: [[x,y,z]...], rad: number | (u 0..1) => radius */
function tubeGeo(pts, rad, radial = 8, closedEnds = true) {
  const P = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), n = P.length, rf = typeof rad === 'function' ? rad : () => rad;
  const pos = [], idx = [], T = new THREE.Vector3(), N = new THREE.Vector3(1, 0, 0), Bn = new THREE.Vector3();
  T.subVectors(P[1], P[0]).normalize(); if (Math.abs(T.x) > 0.9) N.set(0, 0, 1);
  for (let i = 0; i < n; i++) {
    T.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize();
    N.addScaledVector(T, -N.dot(T)).normalize(); Bn.crossVectors(T, N);
    const r = rf(i / (n - 1));
    for (let j = 0; j < radial; j++) { const a = j / radial * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r; pos.push(P[i].x + N.x * c + Bn.x * s, P[i].y + N.y * c + Bn.y * s, P[i].z + N.z * c + Bn.z * s); }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < radial; j++) { const a = i * radial + j, b = i * radial + (j + 1) % radial, c = a + radial, d = b + radial; idx.push(a, c, b, b, c, d); }
  if (closedEnds) { const a = pos.length / 3; pos.push(P[0].x, P[0].y, P[0].z, P[n - 1].x, P[n - 1].y, P[n - 1].z);
    for (let j = 0; j < radial; j++) { idx.push(a, j, (j + 1) % radial); idx.push(a + 1, (n - 1) * radial + (j + 1) % radial, (n - 1) * radial + j); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  return g;
}
/** flat ribbon through 2-D points [[x,z]...] (Catmull-Rom smoothed). heightAt(x,z) drapes it on terrain. */
function ribbonGeo(pts, w, o = {}) {
  const H = o.heightAt || (() => 0), lift = o.lift ?? 0.02, sub = o.sub ?? 6, closed = !!o.closed, wf = typeof w === 'function' ? w : () => w;
  const cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  const n = pts.length, at = (i) => (closed ? pts[(i % n + n) % n] : pts[clamp(i, 0, n - 1)]), line = [];
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) for (let s = 0; s < sub; s++) { const t = s / sub; line.push([cr(at(i - 1)[0], at(i)[0], at(i + 1)[0], at(i + 2)[0], t), cr(at(i - 1)[1], at(i)[1], at(i + 1)[1], at(i + 2)[1], t)]); }
  if (!closed) line.push(pts[n - 1].slice()); else line.push(line[0].slice());
  const m = line.length, pos = [], nor = [], uv = [], idx = []; let len = 0;
  for (let i = 0; i < m; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(m - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    if (i > 0) len += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    const hw = wf(i / (m - 1)) / 2, r = Math.hypot(line[i][0], line[i][1]);
    for (const s of [-1, 1]) { const x = line[i][0] - tz * hw * s, z = line[i][1] + tx * hw * s; pos.push(x, H(x, z) + lift + (o.liftFar ?? 0.004) * r, z); nor.push(0, 1, 0); uv.push(s * 0.5 + 0.5, len); }
    if (i < m - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.userData.line = line; g.userData.length = len;
  return g;
}
/** extruded 2-D outline [[x,y]...] with depth d (centred on z), optional bevel */
function extrudeGeo(pts, d, bevel = 0) {
  const sh = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(sh, { depth: d - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, steps: 1 });
  g.translate(0, 0, -(d - 2 * bevel) / 2); return g;
}
/** text that shrinks to fit maxW; returns the font size used */
function fitFont(c, text, maxW, px, weight = 900) { c.font = `${weight} ${px}px ${FONT}`; const m = c.measureText(text).width; if (m > maxW) { px = Math.floor(px * maxW / m); c.font = `${weight} ${px}px ${FONT}`; } return px; }
/** lit sign face material (sits in the scene's light but never goes muddy) */
const signMat = (tex, o = {}) => toon(0xffffff, { map: tex, rim: 0, shade: 0.45, ...o });

// ───────────────────────── sky ─────────────────────────
const TIMES = {
  day: { look: { skyTop: 0x3d8bf0, skyBottom: 0xbfe6ff, horizon: 0xeef9ff, horizonAmt: 0.5, lightCol: 0xfff6e4, shadeCol: 0xb7b2ec, skyCol: 0xffffff, groundCol: 0xdfe8cf, rimCol: 0xffe6b0, rim: 0.3, fogNear: 50, fogFar: 300 },
    dir: [0.55, 0.62, 0.56], sun: null, stars: 0, cloud: 0xffffff },
  dawn: { look: { skyTop: 0x6c8fea, skyBottom: 0xffc0a0, horizon: 0xfff0b4, horizonAmt: 0.75, lightCol: 0xffe0bc, shadeCol: 0xa79de6, skyCol: 0xffe9f0, groundCol: 0xd0b8c8, rimCol: 0xffc48a, rim: 0.45, fogNear: 35, fogFar: 240 },
    dir: [0.62, 0.34, -0.3], sun: { az: 0, el: 5, size: 15, color: 0xfff3c2, glow: 0xffc27a }, stars: 0, cloud: 0xffe3d6 },
  sunset: { look: { skyTop: 0x4a3fb4, skyBottom: 0xff9a66, horizon: 0xffd463, horizonAmt: 0.8, lightCol: 0xffc68c, shadeCol: 0x8d7dd8, skyCol: 0xffd6e6, groundCol: 0xc4a2c2, rimCol: 0xffa25c, rim: 0.5, fogNear: 35, fogFar: 240 },
    dir: [-0.66, 0.34, -0.26], sun: { az: 0, el: 6, size: 19, color: 0xffe07a, glow: 0xff9a4a }, stars: 0, cloud: 0xffc9b0 },
  dusk: { look: { skyTop: 0x171a5c, skyBottom: 0x6a4aa6, horizon: 0xff8a66, horizonAmt: 0.7, lightCol: 0xffc08a, shadeCol: 0x6c66c0, skyCol: 0xc6bcf2, groundCol: 0x8a7cc0, rimCol: 0xff9a5a, rim: 0.5, fogNear: 30, fogFar: 220, exposure: 0xf0eaff },
    dir: [0.2, 0.42, 0.9], sun: null, moon: { az: 28, el: 30, size: 9 }, stars: 240, cloud: 0x8f7cc4 },
  night: { look: { skyTop: 0x0b103c, skyBottom: 0x2a3a8e, horizon: 0x4c5cc4, horizonAmt: 0.5, lightCol: 0xbccbff, shadeCol: 0x5c64b6, skyCol: 0xc8d0ff, groundCol: 0x7a82c4, rimCol: 0xa8c4ff, rim: 0.45, fogNear: 35, fogFar: 240 },
    dir: [-0.42, 0.66, 0.5], sun: null, moon: { az: -22, el: 26, size: 12 }, stars: 320, cloud: 0x6f7cc8 },
  overcast: { look: { skyTop: 0x8b98b4, skyBottom: 0xcdd5e2, horizon: 0xe6eaf1, horizonAmt: 0.5, lightCol: 0xeef0f5, shadeCol: 0xb4b8d6, skyCol: 0xffffff, groundCol: 0xd4d8dc, rimCol: 0xffffff, rim: 0.15, fogNear: 25, fogFar: 170 },
    dir: [0.3, 0.85, 0.4], sun: null, stars: 0, cloud: 0xdfe3ec },
};
const skyDir = (az, el, R = 1) => [R * Math.sin(az * DEG) * Math.cos(el * DEG), R * Math.sin(el * DEG), -R * Math.cos(az * DEG) * Math.cos(el * DEG)];

function starBake(n, seed, o = {}) {
  const R = o.R ?? 340, full = !!o.full, r = rng(seed + 50), bs = [B(), B()];
  for (let i = 0; i < n; i++) {
    const u = full ? r.range(-1, 1) : r.range(0.03, 1), a = r() * TAU, s = Math.sqrt(1 - u * u), big = r() < 0.1;
    const size = (big ? r.range(1.0, 1.5) : r.range(0.32, 0.7)) * (o.size ?? 1) * R / 340, colr = r.pick([0xffffff, 0xfff1c0, 0xcfe0ff, 0xffffff]);
    _dummy.position.set(R * s * Math.cos(a), R * u, R * s * Math.sin(a)); _dummy.lookAt(0, 0, 0); _dummy.rotateZ(r() * PI); _dummy.scale.setScalar(size); _dummy.updateMatrix();
    const b = bs[i % 2];
    if (big) { b.add(geo.circle(1, 4), colr, { matrix: _dummy.matrix.clone().scale(_v.set(1.9, 0.3, 1)), k: 'e' }); b.add(geo.circle(1, 4), colr, { matrix: _dummy.matrix.clone().scale(_v.set(0.3, 1.9, 1)), k: 'e' }); b.add(geo.circle(1, 8), colr, { matrix: _dummy.matrix.clone().scale(_v.set(0.6, 0.6, 1)), k: 'e' }); }
    else b.add(geo.circle(1, 6), colr, { matrix: _dummy.matrix, k: 'e' });
  }
  return bs;
}
function moonTex() {
  return once('moonTex', () => canvasTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(128, 128, 124, 0, TAU); c.fill();
    c.fillStyle = 'rgba(214,196,160,0.55)'; for (const [x, y, r] of [[84, 92, 30], [160, 72, 18], [172, 150, 36], [96, 172, 20], [128, 120, 10], [60, 134, 10], [196, 104, 9]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  }));
}
/**
 * Sky + light for a time of day. Sets S.stage.look / S.stage.light and adds the sun / moon / stars.
 * o: { time: 'day'|'dawn'|'sunset'|'dusk'|'night'|'overcast', stars: n|false, sun: false|{az, el, size, color}, moon: false|{az, el, size},
 *      light: [x,y,z] (dir TO light), focus: [x,y,z], size: shadow half-size, look: {overrides for S.stage.look} }
 * az: degrees, 0 = straight behind the set (−Z), + = screen-right. el: degrees above the horizon. size: radius in m at 320 m.
 */
export function sky(S, o = {}) {
  const time = TIMES[o.time] ? o.time : 'day', T = TIMES[time];
  const look = { ...T.look, ...(o.look || {}) };
  if (look.fogCol === undefined) look.fogCol = mixHex(look.skyBottom, look.horizon, look.horizonAmt);
  S.stage.look(look);
  const dir = o.light || T.dir; S.stage.light(dir, o.focus || [0, 0.5, 0], o.size || 9);
  const root = group({ parent: S.scene }), R = 320, out = { root, time, look, lightDir: dir.slice(), sun: null, moon: null, stars: null };
  const sunO = o.sun === false ? null : (o.sun && o.sun !== true ? { ...(T.sun || { az: 20, el: 35, size: 12, color: 0xfff6c8, glow: 0xffe9a0 }), ...o.sun } : (o.sun === true ? (T.sun || { az: 20, el: 35, size: 12, color: 0xfff6c8, glow: 0xffe9a0 }) : T.sun));
  if (sunO) {
    const g = out.sun = group({ parent: root, pos: skyDir(sunO.az, sunO.el, R) }); g.lookAt(0, 0, 0);
    out.sunDisc = mesh(geo.circle(1, 56), emis(sunO.color ?? 0xfff3c2), { parent: g, scale: sunO.size, cast: false });
    out.sunGlow = glow(sunO.glow ?? 0xffc27a, sunO.size * 9, 0.55, { parent: g, pos: [0, 0, 1] });
    glow(sunO.color ?? 0xfff3c2, sunO.size * 3.6, 0.5, { parent: g, pos: [0, 0, 2] });
  }
  const moonO = o.moon === false ? null : (o.moon && o.moon !== true ? { ...(T.moon || { az: -22, el: 26, size: 12 }), ...o.moon } : (o.moon === true ? (T.moon || { az: -22, el: 26, size: 12 }) : T.moon));
  if (moonO) {
    const g = out.moon = group({ parent: root, pos: skyDir(moonO.az, moonO.el, R) }); g.lookAt(0, 0, 0);
    mesh(geo.plane(2, 2), emis(0xffffff, { map: moonTex().tex, transparent: true }), { parent: g, scale: moonO.size, cast: false });
    glow(0xbfd0ff, moonO.size * 7, 0.42, { parent: g, pos: [0, 0, -1] });
  }
  const ns = o.stars === false ? 0 : (typeof o.stars === 'number' ? o.stars : (o.stars === true ? 300 : T.stars));
  if (ns) { const sg = out.stars = group({ parent: root }); out._tw = starBake(ns, o.seed ?? 1, { full: !!o.fullSphere }).map((b, i) => { const m = new THREE.Mesh(mergeItems(b.it), emis(0xffffff, { vcol: true })); m.frustumCulled = false; sg.add(m); return m.material; }); }
  /** gentle star twinkle */
  out.update = (t) => { if (out._tw) out._tw.forEach((m, i) => m.color.setScalar(0.82 + 0.18 * Math.sin(t * (1.7 + i * 0.9) + i * 2))); };
  return out;
}

// ───────────────────────── clouds ─────────────────────────
function cloudBake(seed = 1, color = 0xffffff) {
  const r = rng(seed + 7), b = B(), n = 4 + Math.floor(r() * 3), colf = [mulHex(color, 0.93), color];
  let x = -(n - 1) * 0.5;
  for (let i = 0; i < n; i++) { const k = 1 - Math.abs(i - (n - 1) / 2) / n * 1.3, rad = r.range(0.75, 1.05) * (0.55 + 0.6 * k);
    b.sph(rad, colf, { pos: [x * 1.02, rad * 0.62, r.range(-0.2, 0.2)], scale: [1.1, 0.9, 0.95], k: 'c', ws: 18, hs: 12 }); x += 1; }
  b.sph(1, colf, { pos: [0, 0.18, 0], scale: [n * 0.62, 0.42, 0.85], k: 'c', ws: 18, hs: 10 });
  return b;
}
/** one puffy cloud (≈ 5 × 1.6 m at s = 1; clouds in the sky use s ≈ 4–7) */
export function cloud(o = {}) { return cloudBake(o.seed ?? 1, o.color ?? 0xffffff).build(o); }
/**
 * A sky full of drifting clouds. o: { n: 7, area: [width, depth] 200×90, center: [0, 26, -110], seed, color, s: size (5), speed: m/s (0.5) }
 * → Group with .update(t) and .items
 */
export function clouds(o = {}) {
  const { n = 7, area = [200, 90], center = [0, 26, -110], seed = 1, color = 0xffffff, s = 5, speed = 0.5 } = o;
  const root = group(), r = rng(seed), items = [];
  for (let i = 0; i < n; i++) {
    const sz = s * r.range(0.7, 1.35), x0 = ((i + r.range(0.1, 0.9)) / n - 0.5) * area[0], z = center[2] + r.range(-0.5, 0.5) * area[1], y = center[1] + r.range(-0.35, 0.45) * center[1] * 0.8;
    const c = cloudBake(seed * 31 + i, color).build({ parent: root, pos: [center[0] + x0, y, z], scale: [sz, sz * r.range(0.85, 1.1), sz] });
    items.push({ c, x0, v: r.range(0.6, 1.3) });
  }
  root.items = items.map((i) => i.c);
  root.update = (t) => { for (const i of items) i.c.position.x = center[0] + ((((i.x0 + t * speed * i.v) / area[0] + 0.5) % 1 + 1) % 1 - 0.5) * area[0]; };
  return place(root, o);
}

// ───────────────────────── ground ─────────────────────────
/**
 * Big ground disc: flat inside `flat` metres (characters stand at y = 0), rolling hills beyond.
 * o: { size: 240 (radius), color, color2 (patch colour), hills: 0..2 (1), flat: 14, seed, height: (x,z)=>y, paint: (x,z,y,color)=>void, map, uv: metres per tile }
 * → Group with .heightAt(x, z)
 */
export function terrain(o = {}) {
  const { size = 240, color = C.grass, hills = 1, flat = 14, seed = 1, rings = 64, segs = 96, uv: tile = 4 } = o;
  const color2 = o.color2 ?? mixHex(color, 0x2f9a5a, 0.35), s1 = hash(seed) * 40, s2 = hash(seed + 1) * 40, s3 = hash(seed + 2) * 40;
  const H = o.height || ((x, z) => {
    const r = Math.hypot(x, z), k = smooth((r - flat) / (flat + 18)); if (k <= 0 || !hills) return 0;
    const big = smooth((r - 30) / 90);
    return hills * k * ((0.8 + 2.8 * big) * Math.sin(x * 0.043 + s1) * Math.cos(z * 0.047 + s2) + (0.45 + 1.3 * big) * Math.sin(x * 0.09 + z * 0.06 + s3) + 1.6 * big * (1 + Math.sin(x * 0.021 - z * 0.017 + s2)));
  });
  const nv = 1 + rings * segs, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3), idx = [];
  const put = (i, x, z) => {
    const y = H(x, z), e = 0.6, dx = (H(x + e, z) - H(x - e, z)) / (2 * e), dz = (H(x, z + e) - H(x, z - e)) / (2 * e), l = 1 / Math.hypot(dx, 1, dz);
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; nor[i * 3] = -dx * l; nor[i * 3 + 1] = l; nor[i * 3 + 2] = -dz * l; uv[i * 2] = x / tile; uv[i * 2 + 1] = -z / tile;
    _cc.set(color).lerp(_cb.set(color2), smooth(noise2(x * 0.07 + 9, z * 0.07 + 4, seed) * 1.5 - 0.25) * 0.8); _cc.multiplyScalar(1 + clamp(y * 0.02, -0.08, 0.12));
    if (o.paint) o.paint(x, z, y, _cc);
    col[i * 3] = _cc.r; col[i * 3 + 1] = _cc.g; col[i * 3 + 2] = _cc.b;
  };
  put(0, 0, 0);
  for (let i = 1; i <= rings; i++) { const r = size * Math.pow(i / rings, 1.9); for (let j = 0; j < segs; j++) { const a = j / segs * TAU; put(1 + (i - 1) * segs + j, r * Math.cos(a), r * Math.sin(a)); } }
  for (let j = 0; j < segs; j++) idx.push(0, 1 + (j + 1) % segs, 1 + j);
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < segs; j++) { const a = 1 + i * segs + j, b = 1 + i * segs + (j + 1) % segs, c = a + segs, d = b + segs; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere();
  const root = group(), me = new THREE.Mesh(track(g), o.map ? toon(0xffffff, { vcol: true, rim: 0, map: o.map }) : vmat('g'));
  me.renderOrder = 8; root.add(me); root.ground = me; root.heightAt = H;
  return place(root, o);
}
function hillBake(o = {}) {
  const { r = 20, h = 6, color = C.grass, segs = 32, k = 'far' } = o, top = o.top ?? mulHex(color, 1.1), n = 12, pts = [];
  for (let i = 0; i <= n; i++) { const u = 1 - i / n; pts.push([r * u + (i === n ? 0.0001 : 0), h * Math.pow(0.5 + 0.5 * Math.cos(PI * u), 0.85)]); }
  return B().lathe(pts, [color, top], { segs, k, scale: [1, 1, o.squash ?? 1] });
}
/** rounded storybook hill. o: { r: 20, h: 6, color, top (colour at the summit), squash: z-scale, cast: false } */
export function hill(o = {}) { return hillBake({ ...o, k: o.cast ? 'G' : 'far' }).build(o); }
function mountainBake(o = {}) {
  const { r = 40, h = 46, color = 0x8a8fd0, snow = true, segs = 22, seed = 1 } = o, base = o.base ?? mulHex(color, 0.9), b = B(), n = 10, pts = [];
  const prof = (u) => h * (Math.pow(1 - u, 1.3) * 0.96 + 0.04 * (1 - u * u));
  for (let i = 0; i <= n; i++) { const u = 1 - i / n; pts.push([r * u + (i === n ? 0.0001 : 0), prof(u)]); }
  b.lathe(pts, [base, color], { segs, k: 'far' });
  if (snow) { // zig-zag snow cap hugging the cone
    const u0 = typeof snow === 'number' ? snow : 0.36, rows = 4, pos = [], idx = [], S2 = segs * 2;
    for (let i = 0; i <= rows; i++) for (let j = 0; j < S2; j++) { let u = u0 * (1 - i / rows); if (i === 0) u += (j % 2 ? 0.075 : -0.02) * (0.7 + 0.6 * hash(j * 3.1 + seed)); const a = j / S2 * TAU; pos.push(Math.cos(a) * r * u * 1.035, prof(u) + h * 0.004, Math.sin(a) * r * u * 1.035); }
    for (let i = 0; i < rows; i++) for (let j = 0; j < S2; j++) { const a = i * S2 + j, bb = i * S2 + (j + 1) % S2, c = a + S2, d = bb + S2; idx.push(a, c, bb, bb, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    b.add(g, 0xffffff, { k: 'far' });
  }
  return b;
}
/** distant mountain. o: { r: 40, h: 46, color, snow: true | 0..1 (snow line), seed } */
export function mountain(o = {}) { return mountainBake(o).build(o); }

// ───────────────────────── trees & plants ─────────────────────────
const WOOD_D = 0x7a4a2e, WOOD = C.wood, WOOD_L = C.woodL, PLANK = 0xc98f5a, BARK = 0x8a5a3a, CUT = 0xeac592;
let _frond = null;
function frondGeo() {
  if (_frond) return _frond;
  const g = new THREE.SphereGeometry(1, 12, 7), P = g.attributes.position, L = 1.9, Wd = 0.4;
  for (let i = 0; i < P.count; i++) { const px = P.getX(i), py = P.getY(i), pz = P.getZ(i), u = (py + 1) / 2, Z = px * Wd; P.setXYZ(i, u * L, pz * 0.05 + L * (0.5 * u - 0.82 * u * u) - 0.55 * Math.abs(Z), Z); }
  g.computeVertexNormals(); g.computeBoundingBox(); return (_frond = g);
}
const blobCol = (dark, light, y0, y1) => (x, y, z, c) => { c.set(dark).lerp(_cb.set(light), clamp((y - y0) / (y1 - y0))); };
function treeBake(kind = 'round', seed = 1, o = {}) {
  const b = B(), r = rng(seed * 3 + 11);
  if (kind === 'pine') {
    const dark = o.color2 ?? 0x1b7562, light = o.color ?? 0x38ad7a;
    b.cyl(0.13, 0.2, 1.0, [0x5f3a26, 0x7d4b2e], { pos: [0, 0.5, 0], segs: 8 });
    let y = 0.72; const tiers = 4;
    for (let i = 0; i < tiers; i++) { const k = i / (tiers - 1), rad = lerp(1.28, 0.6, k), hh = lerp(1.7, 1.3, k);
      b.lathe([[0.0001, 0.03], [rad * 0.72, 0], [rad * 0.95, rad * 0.06], [rad, rad * 0.16], [rad * 0.9, rad * 0.3], [rad * 0.5, hh * 0.58], [rad * 0.18, hh * 0.9], [0.0001, hh]], [mixHex(dark, light, k * 0.7), mixHex(dark, light, 0.25 + k * 0.75)], { pos: [0, y, 0], rot: [0, r() * TAU, 0], segs: 14 }); y += hh * 0.5; }
  } else if (kind === 'palm') {
    const h = 3.5 + r.range(-0.3, 0.3), lean = o.lean ?? r.range(0.45, 0.85), tr = [0xb98654, 0xd6a56e], N = 8;
    const cv = (u) => [lean * u * u, h * u, 0];
    for (let i = 0; i < N; i++) { const p0 = cv(i / N), p1 = cv((i + 1) / N), len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), rb = lerp(0.2, 0.115, i / N);
      b.cyl(rb * 1.12, rb * 0.9, len * 1.1, tr, { pos: [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, 0], rot: [0, 0, -Math.atan2(p1[0] - p0[0], p1[1] - p0[1])], segs: 10 }); }
    b.push({ pos: [lean, h, 0] });
    const dark = o.color2 ?? 0x2a9a5c, light = o.color ?? 0x74d06a, fr = frondGeo();
    for (let i = 0; i < 8; i++) b.add(fr, (x, y, z, c) => c.set(dark).lerp(_cb.set(light), clamp(0.25 + Math.hypot(x - lean, z) / 2.2)), { rot: [0, i / 8 * TAU + r.range(-0.2, 0.2), r.range(-0.12, 0.3)], scale: r.range(0.9, 1.12) });
    b.sph(0.2, mixHex(dark, 0x000000, 0.1), { pos: [0, 0.02, 0], ws: 10, hs: 8 });
    for (let i = 0; i < 3; i++) b.sph(0.115, 0x7a4a2e, { pos: [Math.cos(i * 2.1 + 0.4) * 0.17, -0.17, Math.sin(i * 2.1 + 0.4) * 0.17], ws: 10, hs: 8 });
    b.pop();
  } else if (kind === 'birch') {
    const dark = o.color2 ?? 0x8cc85a, light = o.color ?? 0xcfe37c, h = 2.5;
    b.cyl(0.085, 0.13, h, [0xe9e4da, 0xfbf7ef], { pos: [0, h / 2, 0], segs: 10 });
    for (let i = 0; i < 6; i++) { const a = r() * TAU, y = 0.3 + i * 0.36 + r() * 0.1, rr = lerp(0.13, 0.085, y / h); b.sph(1, 0x3a3a48, { pos: [Math.cos(a) * rr * 0.92, y, Math.sin(a) * rr * 0.92], scale: [0.06, 0.028, 0.06], ws: 8, hs: 6 }); }
    const cf = blobCol(dark, light, h - 0.5, h + 1.7);
    [[0, h + 0.55, 0, 0.78], [0.5, h + 0.1, 0.12, 0.55], [-0.48, h + 0.2, -0.1, 0.58], [0.1, h + 1.25, 0.05, 0.52], [-0.12, h - 0.05, 0.42, 0.45], [0.2, h + 0.3, -0.45, 0.5]].forEach(([x, y, z, rr]) => b.sph(rr, cf, { pos: [x + r.range(-0.08, 0.08), y, z], scale: [1, 1.22, 1], ws: 14, hs: 10 }));
  } else if (kind === 'blossom') {
    const dark = o.color2 ?? 0xff7fae, light = o.color ?? 0xffc9dc, tk = [0x5a3526, 0x77452e];
    b.cyl(0.13, 0.22, 1.25, tk, { pos: [0, 0.62, 0], segs: 10 });
    b.caps(0.085, 0.75, tk, { pos: [0.3, 1.55, 0], rot: [0, 0, -0.62] }).caps(0.08, 0.7, tk, { pos: [-0.3, 1.5, 0.05], rot: [0.1, 0, 0.66] }).caps(0.07, 0.5, tk, { pos: [0, 1.6, -0.2], rot: [-0.5, 0, 0] });
    const cf = blobCol(dark, light, 1.5, 3.5);
    [[0.75, 2.2, 0, 0.72], [-0.78, 2.15, 0.1, 0.7], [0, 2.6, -0.1, 0.9], [0.1, 2.05, 0.55, 0.6], [-0.1, 2.2, -0.7, 0.62], [0.45, 2.95, 0.15, 0.55], [-0.5, 2.9, -0.05, 0.5]].forEach(([x, y, z, rr]) => b.sph(rr * r.range(0.92, 1.08), cf, { pos: [x, y, z], ws: 14, hs: 10 }));
    for (let i = 0; i < 7; i++) { const a = r() * TAU, e = r.range(0.2, 1.2); b.sph(0.16, 0xfff0f5, { pos: [Math.cos(a) * 1.25 * Math.cos(e) * 0.9, 2.5 + Math.sin(e) * 0.95, Math.sin(a) * 1.2 * Math.cos(e) * 0.9], ws: 8, hs: 6 }); }
  } else if (kind === 'bamboo') {
    const n = o.n ?? 6, cols = [0x6fbf5a, 0x8fd06a, 0x5aa850];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.8, d = i === 0 ? 0 : r.range(0.16, 0.42), hh = r.range(2.3, 3.3), lx = r.range(-0.09, 0.09), lz = r.range(-0.09, 0.09), sg = Math.round(hh / 0.5), cl = cols[i % 3];
      b.push({ pos: [Math.cos(a) * d, 0, Math.sin(a) * d], rot: [lz, 0, lx] });
      b.cyl(0.04, 0.055, hh, [mulHex(cl, 0.85), cl], { pos: [0, hh / 2, 0], segs: 8 });
      for (let j = 1; j < sg; j++) b.cyl(0.062, 0.062, 0.035, mulHex(cl, 0.78), { pos: [0, j * hh / sg, 0], segs: 8 });
      for (let j = 0; j < 4; j++) { const la = r() * TAU, y = hh * r.range(0.62, 1.0); b.sph(1, mixHex(cl, 0x3fae6a, 0.5), { pos: [Math.cos(la) * 0.2, y, Math.sin(la) * 0.2], rot: [0, -la, r.range(-0.6, -0.1)], scale: [0.26, 0.035, 0.085], ws: 8, hs: 6 }); }
      b.pop(); }
  } else if (kind === 'acacia') {
    const dark = o.color2 ?? 0x5f8f3a, light = o.color ?? 0xa3bf52, tk = [0x5c3d2a, 0x7b5236];
    b.tube([[0, 0, 0], [0.08, 0.8, 0], [0.3, 1.6, 0.05], [0.42, 2.2, 0.05]], (u) => lerp(0.2, 0.11, u), tk, { segs: 10 });
    b.tube([[0.3, 1.55, 0.05], [0.9, 2.2, 0.2], [1.5, 2.55, 0.25]], (u) => lerp(0.11, 0.06, u), tk).tube([[0.2, 1.3, 0], [-0.5, 2.0, -0.15], [-1.25, 2.45, -0.2]], (u) => lerp(0.11, 0.06, u), tk).tube([[0.4, 2.1, 0.05], [0.3, 2.6, -0.5], [0.2, 2.85, -0.9]], (u) => lerp(0.09, 0.05, u), tk);
    const cf = blobCol(dark, light, 2.35, 3.15);
    [[0.3, 2.85, 0, 1.75, 0.36, 1.45], [1.45, 2.72, 0.3, 1.05, 0.28, 0.9], [-1.25, 2.62, -0.25, 1.1, 0.28, 0.95], [0.2, 3.02, -0.85, 1.0, 0.26, 0.8], [0.5, 3.1, 0.2, 1.0, 0.22, 0.8]].forEach(([x, y, z, sx, sy, sz]) => b.sph(1, cf, { pos: [x, y, z], scale: [sx, sy, sz], ws: 18, hs: 10 }));
  } else if (kind === 'cactus') {
    const g1 = o.color2 ?? 0x2f9a5a, g2 = o.color ?? 0x58c070, cl = [g1, g2];
    b.caps(0.2, 1.25, cl, { pos: [0, 0.8, 0] });
    b.caps(0.12, 0.42, cl, { pos: [0.44, 1.05, 0] }).sph(0.125, g1, { pos: [0.3, 0.82, 0], scale: [1.5, 1, 1], ws: 10, hs: 8 });
    b.caps(0.11, 0.3, cl, { pos: [-0.4, 0.82, 0] }).sph(0.115, g1, { pos: [-0.28, 0.66, 0], scale: [1.5, 1, 1], ws: 10, hs: 8 });
    if (o.flower !== false) b.sph(0.09, 0xff8fb3, { pos: [0, 1.66, 0], scale: [1, 0.6, 1], ws: 10, hs: 6 }).sph(0.045, C.yellow, { pos: [0, 1.7, 0], ws: 8, hs: 6 });
  } else { // 'round' lollipop (also 'fruit')
    const dark = o.color2 ?? 0x2c9858, light = o.color ?? 0x7dd66c, cy = 2.4, R = 1.14;
    b.cyl(0.15, 0.25, 1.55, [WOOD_D, WOOD], { pos: [0, 0.77, 0], segs: 10 });
    const cf = blobCol(dark, light, cy - R * 0.9, cy + R * 1.15);
    b.sph(R, cf, { pos: [0, cy, 0], scale: [1, 0.95, 1], ws: 22, hs: 14 });
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + r() * 0.9, d = R * r.range(0.55, 0.72), rr = R * r.range(0.5, 0.64); b.sph(rr, cf, { pos: [Math.cos(a) * d, cy + r.range(-0.4, 0.25), Math.sin(a) * d], ws: 14, hs: 10 }); }
    b.sph(R * 0.56, cf, { pos: [r.range(-0.2, 0.2), cy + R * 0.6, r.range(-0.2, 0.2)], ws: 14, hs: 10 });
    if (kind === 'fruit' || o.fruit) { const fc = o.fruit && o.fruit !== true ? o.fruit : C.red; for (let i = 0; i < 9; i++) { const a = r() * TAU, e = r.range(-0.5, 0.9), rr = R * 1.02; b.sph(0.11, fc, { pos: [Math.cos(a) * Math.cos(e) * rr, cy + Math.sin(e) * rr * 0.95, Math.sin(a) * Math.cos(e) * rr], ws: 8, hs: 6 }); } }
  }
  return b;
}
/**
 * Tree. kind: 'round' | 'pine' | 'palm' | 'birch' | 'blossom' | 'bamboo' | 'acacia' | 'cactus' | 'fruit'. s: size (1 ≈ 3.5–4.6 m tall),
 * seed: shape variation, color / color2: crown light / dark colour, lean (palm), n (bamboo stalks), fruit: colour (round)
 */
export function tree(o = {}) { return treeBake(o.kind, o.seed ?? 1, o).build(o); }

function bushBake(seed = 1, o = {}) {
  const b = B(), r = rng(seed + 31), dark = o.color2 ?? 0x2f9a5a, light = o.color ?? 0x79d46a, cf = blobCol(dark, light, 0, 0.95);
  b.sph(0.5, cf, { pos: [0, 0.38, 0], scale: [1.1, 0.95, 1], ws: 16, hs: 10 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + r() * 1.2; b.sph(r.range(0.28, 0.4), cf, { pos: [Math.cos(a) * 0.42, r.range(0.22, 0.4), Math.sin(a) * 0.36], ws: 12, hs: 8 }); }
  if (o.berries) for (let i = 0; i < 8; i++) { const a = r() * TAU, e = r.range(0.1, 1.2); b.sph(0.05, o.berries === true ? C.red : o.berries, { pos: [Math.cos(a) * Math.cos(e) * 0.56, 0.38 + Math.sin(e) * 0.5, Math.sin(a) * Math.cos(e) * 0.52], ws: 8, hs: 6 }); }
  return b;
}
/** bush (≈ 1.3 m wide, 0.9 m high). o: { seed, color, color2, berries: true|hex } */
export function bush(o = {}) { return bushBake(o.seed ?? 1, o).build(o); }

const FLOWER_COLS = [0xffffff, C.yellow, C.pink, C.coral, C.lilac, 0xff6f91];
function flowersBake(o = {}) {
  const { n = 24, area = [4, 3], seed = 1, colors = FLOWER_COLS, s = 1 } = o, b = B(), r = rng(seed + 77);
  for (let i = 0; i < n; i++) { const x = r.range(-0.5, 0.5) * area[0], z = r.range(-0.5, 0.5) * area[1], h = r.range(0.14, 0.26) * s, hr = r.range(0.055, 0.075) * s, cl = r.pick(colors);
    b.cyl(0.013 * s, 0.016 * s, h, 0x3fae6a, { pos: [x, h / 2, z], segs: 5, k: 'n' });
    b.sph(hr, cl, { pos: [x, h, z], scale: [1, 0.55, 1], ws: 8, hs: 5, k: 'n' }).sph(hr * 0.45, cl === C.yellow ? C.orange : C.gold, { pos: [x, h + hr * 0.3, z], ws: 6, hs: 4, k: 'n' }); }
  return b;
}
/** scatter of chunky flowers. o: { n: 24, area: [w, d], seed, colors: [hex...], s } */
export function flowers(o = {}) { return flowersBake(o).build(o); }
function tuftsBake(o = {}) {
  const { n = 30, area = [8, 6], seed = 1, color = 0x4fb85f, s = 1 } = o, b = B(), r = rng(seed + 5), hole = o.hole ?? 0;
  for (let i = 0; i < n; i++) { const x = r.range(-0.5, 0.5) * area[0], z = r.range(-0.5, 0.5) * area[1]; if (Math.hypot(x, z) < hole) continue;
    for (let j = 0; j < 3; j++) { const h = r.range(0.12, 0.22) * s; b.cone(0.035 * s, h, [mulHex(color, 0.9), mulHex(color, 1.12)], { pos: [x + (j - 1) * 0.045 * s, h / 2, z + r.range(-0.02, 0.02)], rot: [0, 0, (j - 1) * -0.28], segs: 5, k: 'n' }); } }
  return b;
}
/** grass tufts. o: { n: 30, area: [w, d], seed, color, s, hole: radius kept free around the centre } */
export function tufts(o = {}) { return tuftsBake(o).build(o); }

function rockBake(seed = 1, o = {}) {
  const b = B(), r = rng(seed + 100), color = o.color ?? 0x9aa0bc, cl = [mulHex(color, 0.84), mulHex(color, 1.08)];
  b.add(geo.rbox(1, 0.72, 0.82, 0.3, 4), cl, { pos: [0, 0.27, 0], rot: [r.range(-0.12, 0.12), r() * TAU, r.range(-0.16, 0.16)], scale: [r.range(0.9, 1.15), r.range(0.85, 1.1), r.range(0.9, 1.1)] });
  if (o.single !== true) b.add(geo.rbox(0.62, 0.46, 0.56, 0.2, 4), cl, { pos: [r.sign() * r.range(0.45, 0.6), 0.16, r.range(-0.2, 0.25)], rot: [r.range(-0.2, 0.2), r() * TAU, r.range(-0.2, 0.2)] });
  if (o.moss) b.sph(1, 0x6fbf5a, { pos: [0.02, 0.58, 0], scale: [0.36, 0.1, 0.3], ws: 10, hs: 6 });
  return b;
}
/** chunky boulder (≈ 1.1 m wide, 0.65 m high at s = 1). o: { seed, color, single, moss, s } */
export function rock(o = {}) { return rockBake(o.seed ?? 1, o).build(o); }
function logBake(o = {}) {
  const { len = 1.4, r = 0.17 } = o, b = B();
  b.cyl(r, r, len, BARK, { pos: [0, r, 0], rot: [0, 0, PI / 2], segs: 14 });
  for (const s of [-1, 1]) { b.cyl(r * 0.86, r * 0.86, 0.02, CUT, { pos: [s * len / 2, r, 0], rot: [0, 0, PI / 2], segs: 14 }); b.cyl(r * 0.45, r * 0.45, 0.024, 0xd9a86c, { pos: [s * len / 2, r, 0], rot: [0, 0, PI / 2], segs: 12 }); }
  if (o.stub !== false) b.cyl(0.04, 0.05, 0.14, BARK, { pos: [len * 0.18, r * 1.85, 0.03], rot: [0.3, 0, -0.3], segs: 8 });
  return b;
}
/** log lying along X (a seat: top at y = 2r = 0.34). o: { len: 1.4, r: 0.17 } */
export function log(o = {}) { return withAnchors(logBake(o).build(o), { seat: [0, (o.r ?? 0.17) * 2, 0] }); }
function stumpBake(o = {}) {
  const { r = 0.26, h = 0.42 } = o, b = B();
  b.lathe([[r * 1.35, 0], [r * 1.08, h * 0.18], [r, h * 0.45], [r, h * 0.94], [r * 0.93, h], [0.0001, h]], BARK, { segs: 14 });
  b.cyl(r * 0.88, r * 0.88, 0.012, CUT, { pos: [0, h + 0.002, 0], segs: 14 }).cyl(r * 0.5, r * 0.5, 0.012, 0xd9a86c, { pos: [0, h + 0.006, 0], segs: 12 }).cyl(r * 0.4, r * 0.4, 0.012, CUT, { pos: [0, h + 0.009, 0], segs: 12 });
  if (o.axe) { b.push({ pos: [0.03, h, 0], rot: [0, 0.5, -0.5] }); b.rbox(0.05, 0.62, 0.045, 0.02, WOOD_L, { pos: [0, 0.33, 0] }); b.rbox(0.24, 0.17, 0.035, 0.012, 0xb8c2d0, { pos: [0.07, 0.07, 0], k: 's' }); b.rbox(0.07, 0.19, 0.05, 0.02, C.red, { pos: [-0.02, 0.07, 0] }); b.pop(); }
  return b;
}
/** tree stump (seat / chopping block: top at y = h). o: { r: 0.26, h: 0.42, axe: false } */
export function stump(o = {}) { return withAnchors(stumpBake(o).build(o), { seat: [0, o.h ?? 0.42, 0] }); }
function mushroomsBake(o = {}) {
  const { n = 5, area = [1, 0.8], seed = 1, color = C.red, s = 1 } = o, b = B(), r = rng(seed + 3);
  for (let i = 0; i < n; i++) { const x = r.range(-0.5, 0.5) * area[0], z = r.range(-0.5, 0.5) * area[1], k = r.range(0.6, 1.25) * s, h = 0.16 * k;
    b.push({ pos: [x, 0, z], rot: [r.range(-0.12, 0.12), r() * TAU, r.range(-0.12, 0.12)], scale: k });
    b.cyl(0.035, 0.05, 0.17, 0xfff3dc, { pos: [0, 0.085, 0], segs: 8 }).lathe([[0.115, 0], [0.125, 0.02], [0.1, 0.07], [0.05, 0.11], [0.0001, 0.12]], color, { pos: [0, 0.15, 0], segs: 12 }).cyl(0.1, 0.1, 0.012, 0xfff3dc, { pos: [0, 0.15, 0], segs: 12 });
    for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + i, e = j === 0 ? 1.5 : 0.75; b.sph(0.018, 0xffffff, { pos: [Math.cos(a) * Math.cos(e) * 0.105, 0.15 + Math.sin(e) * 0.115, Math.sin(a) * Math.cos(e) * 0.105], scale: [1, 0.5, 1], ws: 6, hs: 4 }); }
    b.pop(); }
  return b;
}
/** cluster of toadstools. o: { n: 5, area: [w, d], seed, color, s } */
export function mushrooms(o = {}) { return mushroomsBake(o).build(o); }


// ───────────────────────── text panels ─────────────────────────
/** flat text panel w × h metres (front +Z). → { mesh, set(text, sub) }. */
export function textPanel(o = {}) {
  const { w = 1, h = 0.4, text = '', sub = '', bg = '#fff6e6', fg = '#2a2440', subFg = fg, flat = false, border = null } = o;
  const k = Math.min(512 / w, 512 / h), cw = Math.round(w * k), ch = Math.round(h * k);
  const draw = (a, s) => (c) => {
    c.clearRect(0, 0, cw, ch); if (bg) { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); }
    if (border) { c.strokeStyle = border; c.lineWidth = ch * 0.07; c.strokeRect(ch * 0.06, ch * 0.06, cw - ch * 0.12, ch - ch * 0.12); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fg;
    const lines = String(a).split('\n'), total = lines.length + (s ? 0.65 : 0), lh = ch * 0.86 / total;
    let y = ch / 2 - lh * total / 2 + lh / 2;
    for (const l of lines) { fitFont(c, l, cw * 0.88, Math.floor(lh * 0.82)); c.fillText(l, cw / 2, y); y += lh; }
    if (s) { c.fillStyle = subFg; fitFont(c, s, cw * 0.86, Math.floor(lh * 0.5), 700); c.fillText(s, cw / 2, y - lh * 0.17); }
  };
  const ct = canvasTex(cw, ch, draw(text, sub));
  const mat = flat ? emis(0xffffff, { map: ct.tex, transparent: !bg }) : signMat(ct.tex, { transparent: !bg });
  const m = mesh(geo.plane(w, h), mat, { pos: o.pos, rot: o.rot, parent: o.parent, cast: false });
  return { mesh: m, root: m, set: (a, s = sub) => ct.redraw(draw(a, s)) };
}
/** wooden sign board on two posts. o: { text, sub, w: 1.5, h: 0.6, y: board centre height (0.95), posts: true } → { root, set(text, sub) } */
export function woodSign(o = {}) {
  const { w = 1.5, h = 0.6, y = 0.95, posts = true } = o, b = B();
  if (posts) for (const s of [-1, 1]) b.cyl(0.05, 0.065, y + h / 2, WOOD_D, { pos: [s * w * 0.4, (y + h / 2) / 2, -0.06], segs: 8 });
  b.rbox(w + 0.12, h + 0.12, 0.09, 0.04, WOOD, { pos: [0, y, -0.02] });
  const root = b.build(o), t = textPanel({ w, h, text: o.text ?? 'sign', sub: o.sub, bg: o.bg ?? '#f4d7a6', fg: o.fg ?? '#4a2a18', pos: [0, y, 0.03], parent: root });
  root.set = t.set; return root;
}
/** wooden arrow signpost. o: { text: ['nowhere → 42 km', '← home'], h: 1.55, w: 1.15 }  (a leading ← points left) → { root, setText(i, str) } */
export function signpost(o = {}) {
  const { text = ['nowhere →'], h = 1.55, w = 1.15 } = o, list = [].concat(text), b = B(), bh = 0.3;
  b.cyl(0.055, 0.08, h, WOOD_D, { pos: [0, h / 2, 0], segs: 8 }).sph(0.085, WOOD, { pos: [0, h, 0] });
  const cols = [0xf4d7a6, 0xffd166, 0xffb4a8, 0xbfe9d8], items = list.map((s, i) => ({ s, y: h - 0.24 - i * (bh + 0.07), dir: s.trim().startsWith('←') ? -1 : 1 }));
  items.forEach((it, i) => { const d = it.dir, hw = w / 2, pts = [[-hw, -bh / 2], [hw - 0.14, -bh / 2], [hw + 0.08, 0], [hw - 0.14, bh / 2], [-hw, bh / 2]].map(([x, y]) => [x * d + d * 0.1, y]); if (d < 0) pts.reverse();
    b.add(extrudeGeo(pts, 0.07, 0.012), cols[i % 4], { pos: [0, it.y, 0.075] }); });
  const root = b.build(o), panels = items.map((it, i) => textPanel({ w: w * 0.88, h: bh * 0.84, text: it.s, bg: css(cols[i % 4]), fg: '#4a2a18', pos: [it.dir * 0.08, it.y, 0.113], parent: root }));
  root.setText = (i, str) => panels[i] && panels[i].set(str);
  return root;
}

// ───────────────────────── water & paths ─────────────────────────
function rippleTex(color) {
  return once('ripple' + color, () => canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = css(color); c.fillRect(0, 0, w, h); c.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const x = hash(i * 3.3) * w, y = (i + 0.5) / 16 * h, l = 12 + hash(i + 9) * 30;
      c.strokeStyle = i % 3 ? 'rgba(255,255,255,0.30)' : 'rgba(255,255,255,0.65)'; c.lineWidth = 4;
      for (const ox of [-w, 0, w]) { c.beginPath(); c.moveTo(x + ox - l / 2, y); c.quadraticCurveTo(x + ox, y - 8, x + ox + l / 2, y); c.stroke(); } }
  }, { repeat: true }));
}
/** animated water. o: { w: 4, d: 3 } rectangle, or { r: 1.5 } disc (scale z via d/w); color; y: 0.03 → { root, update(t) } */
export function water(o = {}) {
  const w = o.r ? o.r * 2 : (o.w ?? 4), d = o.r ? o.r * 2 : (o.d ?? 3), color = o.color ?? 0x45b8ee;
  const mat = toon(0xffffff, { map: rippleTex(color).tex, rim: 0, flat: 0.35, uvScale: [w / 3, d / 3], polygonOffset: 3 });
  const root = group(), m = mesh(o.r ? geo.circle(o.r, 48) : geo.plane(w, d), mat, { parent: root, rot: [-PI / 2, 0, 0], pos: [0, o.y ?? 0.03, 0], cast: false });
  m.renderOrder = 6; root.mesh = m;
  root.update = (t) => mat.uniforms.uUvOffset.value.set((t * 0.035) % 1, Math.sin(t * 0.8) * 0.02);
  return place(root, o);
}
/** round pond with sandy shore, rocks, lily pads, rippling water. o: { r: 1.6, seed } → { root, update(t) } */
export function pond(o = {}) {
  const r = o.r ?? 1.6, rn = rng((o.seed ?? 1) + 4), b = B();
  b.disc(r * 1.16, 0xe8cf9a, { pos: [0, 0.015, 0], k: 'd', segs: 48 });
  for (let i = 0; i < 9; i++) { const a = rn() * TAU, k = rn.range(0.18, 0.34); b.use(rockBake(i + 3, { single: true }), { pos: [Math.cos(a) * r * 1.08, -0.03, Math.sin(a) * r * 1.08], scale: k }); }
  for (let i = 0; i < 4; i++) { const a = rn() * TAU, d = rn.range(0.25, 0.7) * r, x = Math.cos(a) * d, z = Math.sin(a) * d; b.cyl(0.14, 0.14, 0.015, 0x4fb85f, { pos: [x, 0.045, z], segs: 14, k: 'n' }); if (i < 2) b.sph(0.06, C.pink, { pos: [x + 0.03, 0.07, z], scale: [1, 0.7, 1] }); }
  const root = b.build(), wt = water({ r, parent: root });
  root.update = wt.update; return place(root, o);
}
/** flat winding path through [[x,z],...]. o: { pts, w: 1, color, heightAt, edge: colour|false } */
export function path(o = {}) {
  const pts = o.pts || [[0, 3], [0.5, 0], [-0.5, -4]], w = o.w ?? 1, color = o.color ?? 0xf0d6a4, root = group();
  const add = (ww, col, lift, order) => { const m = mesh(ribbonGeo(pts, ww, { heightAt: o.heightAt, lift, sub: 10 }), toon(col, { rim: 0, polygonOffset: order, side: THREE.DoubleSide }), { parent: root, cast: false }); m.renderOrder = 7 - order; track(m.geometry); return m; };
  if (o.edge !== false) add(w + 0.16, o.edge ?? mulHex(color, 0.86), 0.012, 3);
  root.line = add(w, color, 0.022, 5).geometry.userData.line;
  return place(root, o);
}

// ───────────────────────── furniture & props ─────────────────────────
function fenceBake(o = {}) {
  const pts = o.pts || [[-(o.len ?? 3) / 2, 0], [(o.len ?? 3) / 2, 0]], h = o.h ?? 0.6, color = o.color ?? 0xdba56f, b = B();
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.8)), yaw = -Math.atan2(z1 - z0, x1 - x0);
    for (let j = 0; j <= n; j++) b.rbox(0.1, h + 0.08, 0.1, 0.035, color, { pos: [lerp(x0, x1, j / n), (h + 0.08) / 2, lerp(z0, z1, j / n)], rot: [0, yaw, 0] });
    for (const y of [h * 0.45, h * 0.82]) b.rbox(L, 0.075, 0.045, 0.02, mulHex(color, 0.92), { pos: [(x0 + x1) / 2, y, (z0 + z1) / 2], rot: [0, yaw, 0] });
  }
  return b;
}
/** wooden fence along X (len) or through pts [[x,z]...]. o: { len: 3, pts, h: 0.6, color } */
export function fenceWood(o = {}) { return fenceBake(o).build(o); }
/** park bench, seat top y 0.36, 1.5 wide. anchors: sitL (+X), sitR, sit. o: { color } */
export function parkBench(o = {}) {
  const b = B(), col = o.color ?? 0x2f9a78;
  for (const z of [-0.13, 0.02, 0.17]) b.rbox(1.5, 0.05, 0.13, 0.022, col, { pos: [0, 0.335, z] });
  for (const y of [0.55, 0.72]) b.rbox(1.5, 0.13, 0.05, 0.022, col, { pos: [0, y, -0.25 - (y - 0.55) * 0.15], rot: [-0.14, 0, 0] });
  for (const s of [-1, 1]) { b.rbox(0.09, 0.33, 0.44, 0.03, C.charcoal, { pos: [s * 0.68, 0.165, 0] }).rbox(0.08, 0.5, 0.07, 0.025, C.charcoal, { pos: [s * 0.68, 0.55, -0.29], rot: [-0.14, 0, 0] }); }
  return withAnchors(b.build(o), { sit: [0, 0.36, 0], sitL: [0.36, 0.36, 0], sitR: [-0.36, 0.36, 0] });
}
/** picnic table (top y 0.56) with two benches. anchors: sitA (+Z side), sitB, top */
export function picnicTable(o = {}) {
  const b = B();
  for (const z of [-0.22, 0, 0.22]) b.rbox(1.3, 0.06, 0.2, 0.025, PLANK, { pos: [0, 0.53, z] });
  for (const s of [-1, 1]) { b.rbox(1.3, 0.06, 0.22, 0.025, PLANK, { pos: [0, 0.3, s * 0.55] }); for (const x of [-0.45, 0.45]) b.rbox(0.09, 0.6, 0.09, 0.03, WOOD_D, { pos: [x, 0.26, s * 0.3], rot: [-s * 0.38, 0, 0] }).rbox(0.09, 0.07, 1.2, 0.025, WOOD_D, { pos: [x, 0.25, 0] }); }
  return withAnchors(b.build(o), { sitA: [0, 0.33, 0.55], sitB: [0, 0.33, -0.55], top: [0, 0.56, 0] });
}
/** round chess table (top y 0.55) with two stools on ±X. anchors: a (+X stool), b, board. o: { pieces: true } */
export function chessTable(o = {}) {
  const b = B(), top = 0.55;
  b.cyl(0.1, 0.16, top - 0.05, 0xcfd3dc, { pos: [0, (top - 0.05) / 2, 0] }).cyl(0.46, 0.46, 0.06, 0xe4e6ee, { pos: [0, top - 0.03, 0], segs: 28 });
  const q = 0.062;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) b.box(q, 0.008, q, (i + j) % 2 ? 0x5b4a6e : 0xfbf1dc, { pos: [(i - 3.5) * q, top + 0.004, (j - 3.5) * q], k: 'n' });
  if (o.pieces !== false) [[0, 1], [0, 3], [0, 6], [1, 2], [1, 4], [2, 5], [5, 2], [6, 1], [6, 5], [7, 3], [7, 4], [7, 7]].forEach(([i, j], n) => { const col = i < 4 ? 0xfff6e6 : 0x3a3050, x = (i - 3.5) * q, z = (j - 3.5) * q, h = 0.05 + (n % 3) * 0.022; b.cyl(0.012, 0.026, h, col, { pos: [x, top + h / 2, z], segs: 10 }).sph(0.02, col, { pos: [x, top + h + 0.012, z], ws: 8, hs: 6 }); });
  for (const s of [-1, 1]) b.cyl(0.21, 0.21, 0.08, C.coral, { pos: [s * 0.88, 0.3, 0], segs: 20 }).cyl(0.07, 0.12, 0.27, C.charcoal, { pos: [s * 0.88, 0.135, 0] });
  return withAnchors(b.build(o), { a: [0.88, 0.34, 0], b: [-0.88, 0.34, 0], board: [0, top, 0] });
}
/** park lamp post 2.3 m. o: { on: false } → { root } */
export function lampPost(o = {}) {
  const b = B();
  b.cyl(0.045, 0.07, 2.05, 0x3a3f63, { pos: [0, 1.02, 0] }).cyl(0.12, 0.14, 0.12, 0x3a3f63, { pos: [0, 0.06, 0] }).cone(0.22, 0.16, 0x3a3f63, { pos: [0, 2.36, 0] });
  b.sph(0.14, o.on ? 0xffe9a0 : 0xf4f1e6, { pos: [0, 2.17, 0], k: o.on ? 'e' : 'a' });
  const root = b.build(o); if (o.on) glow(0xffd27a, 1.5, 0.55, { parent: root, pos: [0, 2.17, 0] });
  return root;
}
/** campfire with stones; animated flames + warm glow. o: { s } → { root, update(t) } */
export function campfire(o = {}) {
  const b = B();
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.sph(0.09, i % 2 ? 0x9aa0bc : 0x848aa8, { pos: [Math.cos(a) * 0.33, 0.05, Math.sin(a) * 0.33], scale: [1.1, 0.8, 1], ws: 10, hs: 8 }); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; b.cyl(0.045, 0.055, 0.42, BARK, { pos: [Math.cos(a) * 0.11, 0.11, Math.sin(a) * 0.11], rot: [Math.sin(a) * -1.15, 0, Math.cos(a) * 1.15], segs: 8 }); }
  b.disc(0.3, 0xff8a3a, { pos: [0, 0.02, 0], k: 'e' });
  const root = b.build(), prof = [[0.0001, 0], [0.11, 0.05], [0.13, 0.13], [0.085, 0.26], [0.03, 0.38], [0.0001, 0.46]];
  const fl = [[0, 0, 0xff6a2a, 1.25], [0.09, 0.05, 0xff9a3a, 0.9], [-0.09, 0.02, 0xffa63a, 0.85], [0, 0.07, 0xffdc55, 0.8]].map(([x, z, col, k]) => ({ m: mesh(geo.lathe(prof, 12), emis(col), { parent: root, pos: [x, 0.07, z], cast: false }), k }));
  const gl = glow(0xff9a40, 1.9, 0.55, { parent: root, pos: [0, 0.35, 0.05] }), sparks = [0, 1, 2, 3, 4].map(() => mesh(geo.sphere(0.012, 6, 4), emis(0xffd27a), { parent: root, cast: false }));
  root.update = (t) => {
    fl.forEach((f, i) => { const n = noise1(t * 7, i + 3), n2 = noise1(t * 4, i + 9); f.m.scale.set(f.k * (1 - 0.12 * n), f.k * (1 + 0.28 * n), f.k * (1 - 0.12 * n)); f.m.rotation.set(n2 * 0.12, 0, noise1(t * 5, i + 20) * 0.16); });
    gl.material.opacity = 0.48 + 0.14 * noise1(t * 9, 5);
    sparks.forEach((s, i) => { const u = (t * 0.55 + i * 0.2 + hash(i)) % 1; s.position.set(Math.sin(u * 7 + i * 2) * 0.13, 0.3 + u * 0.9, Math.cos(u * 5 + i) * 0.1); s.scale.setScalar(Math.max(0.01, 1 - u)); });
  };
  root.update(0); return place(root, o);
}
/** little lantern (0.3 m) with glow */
export function lantern(o = {}) {
  const b = B(); b.cyl(0.08, 0.09, 0.04, 0x3a3f63, { pos: [0, 0.02, 0] }).cyl(0.062, 0.062, 0.16, 0xffe08a, { pos: [0, 0.12, 0], k: 'e' }).cone(0.1, 0.07, C.red, { pos: [0, 0.235, 0] }).torus(0.055, 0.009, 0x3a3f63, { pos: [0, 0.27, 0] });
  const root = b.build(o); glow(0xffc868, 0.9, 0.6, { parent: root, pos: [0, 0.14, 0] }); return root;
}
/** A-frame tent (1.7 w × 1.15 h × 1.7 d), opening faces +Z. o: { color } */
export function tent(o = {}) {
  const color = o.color ?? C.coral, b = B(), tri = (w, h) => [[-w / 2, 0], [w / 2, 0], [0, h]];
  b.add(extrudeGeo(tri(1.7, 1.15), 1.7, 0.02), color);
  b.add(extrudeGeo(tri(1.0, 0.86), 0.04), 0x3a2440, { pos: [0, 0.01, 0.86], k: 'n' });
  b.cyl(0.025, 0.025, 1.95, C.cream, { pos: [0, 1.17, 0], rot: [PI / 2, 0, 0] });
  return b.build(o);
}
/** log cabin 2.6 w × 2 h (+roof) × 2 d; door faces +Z. anchors: door, smoke. o: { smoke: true, lit: false } → { root, update(t) } */
export function cabin(o = {}) {
  const b = B(), W2 = 1.3, D2 = 1.0;
  for (let i = 0; i < 9; i++) { const y = 0.11 + i * 0.205, c = i % 2 ? 0x9a6240 : 0xac7148;
    for (const z of [-D2, D2]) b.cyl(0.115, 0.115, W2 * 2 + 0.3, c, { pos: [0, y, z], rot: [0, 0, PI / 2], segs: 10 });
    for (const x of [-W2, W2]) b.cyl(0.115, 0.115, D2 * 2 + 0.3, c, { pos: [x, y + 0.1, 0], rot: [PI / 2, 0, 0], segs: 10 }); }
  b.box(W2 * 2, 1.85, D2 * 2 - 0.05, 0x84512f, { pos: [0, 0.92, 0] });
  for (const x of [-W2, W2]) b.add(extrudeGeo([[-D2, 0], [D2, 0], [0, 0.8]], 0.14), 0x9a6240, { pos: [x, 1.9, 0], rot: [0, PI / 2, 0] });
  const ang = Math.atan2(0.85, D2), L = Math.hypot(D2, 0.85) + 0.3;
  for (const s of [-1, 1]) b.rbox(W2 * 2 + 0.6, 0.14, L, 0.06, 0xc4554a, { pos: [0, 2.33, s * (D2 + 0.14) / 2], rot: [s * ang, 0, 0] });
  b.rbox(W2 * 2 + 0.65, 0.14, 0.16, 0.06, 0x9c3f3c, { pos: [0, 2.8, 0] });
  b.rbox(0.62, 1.25, 0.1, 0.04, 0x5a3526, { pos: [-0.35, 0.63, D2 + 0.1] }).sph(0.045, C.gold, { pos: [-0.14, 0.62, D2 + 0.17] });
  b.rbox(0.64, 0.56, 0.08, 0.04, C.cream, { pos: [0.6, 1.0, D2 + 0.1] }).box(0.52, 0.44, 0.02, o.lit ? 0xffd873 : 0x9fdcff, { pos: [0.6, 1.0, D2 + 0.15], k: o.lit ? 'e' : 'f' }).box(0.04, 0.44, 0.02, C.cream, { pos: [0.6, 1.0, D2 + 0.17] }).box(0.52, 0.04, 0.02, C.cream, { pos: [0.6, 1.0, D2 + 0.17] });
  b.rbox(0.34, 0.9, 0.34, 0.06, 0xc9654a, { pos: [0.75, 2.6, -0.3] }).rbox(0.42, 0.12, 0.42, 0.04, 0x9aa0bc, { pos: [0.75, 3.08, -0.3] });
  const root = withAnchors(b.build(), { door: [-0.35, 0, D2 + 0.45], smoke: [0.75, 3.2, -0.3] });
  const puffs = o.smoke === false ? [] : [0, 1, 2, 3].map(() => mesh(geo.sphere(1, 12, 9), toon(0xf1eef8, { rim: 0, transparent: true, opacity: 0.8 }), { parent: root, cast: false }));
  root.update = (t) => puffs.forEach((m, i) => { const u = (t * 0.22 + i / 4) % 1; m.position.set(0.75 + u * 0.55 + Math.sin(u * 5 + i) * 0.08, 3.2 + u * 1.3, -0.3); m.scale.setScalar(0.09 + u * 0.22); m.material.uniforms.uOpacity.value = 0.85 * Math.sin(PI * clamp(u * 0.9 + 0.08)); });
  root.update(0); return place(root, o);
}
/** hammock strung between two palms (at x = ±1.75). anchors: bed. setSwing(angle rad), swinging with anchorWorld(). o: { color, palms: true } → { root, bed, setSwing(a), update(t) } */
export function hammock(o = {}) {
  const root = group(), b = B(), hx = 1.3, hy = 1.0;
  if (o.palms !== false) for (const s of [-1, 1]) b.use(treeBake('palm', 3 + s, { lean: 0.55 }), { pos: [s * 1.75, 0, -0.05], rot: [0, s > 0 ? 0 : PI, 0] });
  for (const s of [-1, 1]) b.tube([[s * 1.78, 1.22, 0], [s * hx, hy, 0]], 0.018, 0xf4e2c0, { segs: 6 });
  b.build({ parent: root });
  const pivot = group({ parent: root, pos: [0, hy, 0] }), sb = B(), col = o.color ?? 0xff8a5c, sag = 0.55, halfW = 0.36, NU = 20, NV = 8, pos = [], idx = [], stripes = [];
  const pt = (u, v) => { const x = (u * 2 - 1) * hx, c = Math.sin(PI * u), w = halfW * (0.18 + 0.82 * Math.pow(c, 0.6)), vv = v * 2 - 1; return [x, -sag * c + 0.16 * vv * vv * c, vv * w]; };
  for (let j = 0; j < NV; j++) { const g = new THREE.BufferGeometry(), P = [], I = [];
    for (let i = 0; i <= NU; i++) { P.push(...pt(i / NU, j / NV), ...pt(i / NU, (j + 1) / NV)); if (i < NU) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); sb.add(g, j % 2 ? C.cream : col); }
  for (const v of [0, 1]) sb.tube(Array.from({ length: NU + 1 }, (_, i) => pt(i / NU, v)), 0.022, mulHex(col, 0.85), { segs: 6 });
  sb.build({ parent: pivot, mat: toon(0xffffff, { vcol: true, side: THREE.DoubleSide, rim: 0.2 }) });
  const bed = group({ parent: pivot, pos: [0, -sag + 0.04, 0] });
  root.pivot = pivot; root.bed = bed; root.setSwing = (a) => { pivot.rotation.x = a; }; root.update = (t) => root.setSwing(0.09 * Math.sin(t * 1.7));
  root.anchorWorld = () => wpos(bed);
  withAnchors(root, { bed: [0, hy - sag + 0.04, 0] });
  return place(root, o);
}
/** beach umbrella (2.0 m, canopy r 0.95). o: { color, color2, tilt: 0.15 } */
export function beachUmbrella(o = {}) {
  const b = B(), c1 = o.color ?? C.red, c2 = o.color2 ?? C.cream;
  b.push({ rot: [0, 0, o.tilt ?? 0.15] }); b.cyl(0.028, 0.028, 1.9, 0xf4f1e6, { pos: [0, 0.95, 0] });
  for (let i = 0; i < 8; i++) b.lathe([[0.95, 0], [0.82, 0.14], [0.55, 0.3], [0.25, 0.4], [0.0001, 0.43]], i % 2 ? c2 : c1, { pos: [0, 1.55, 0], segs: 3, phi0: i / 8 * TAU, phi: TAU / 8 });
  b.sph(0.06, c1, { pos: [0, 2.0, 0] }); b.pop();
  return b.build({ ...o, mat: toon(0xffffff, { vcol: true, side: THREE.DoubleSide, rim: 0.2 }) });
}
/** sun lounger, head at −X… reclined back at −Z. anchors: sit (seat top y 0.3). o: { color } */
export function sunLounger(o = {}) {
  const b = B(), col = o.color ?? 0x3d9df0;
  b.rbox(0.66, 0.08, 1.0, 0.03, WOOD_L, { pos: [0, 0.22, 0.12] }).rbox(0.58, 0.07, 0.96, 0.03, col, { pos: [0, 0.29, 0.13] });
  b.rbox(0.66, 0.08, 0.66, 0.03, WOOD_L, { pos: [0, 0.45, -0.61], rot: [0.75, 0, 0] }).rbox(0.58, 0.07, 0.64, 0.03, col, { pos: [0, 0.5, -0.57], rot: [0.75, 0, 0] });
  for (const x of [-0.28, 0.28]) for (const z of [-0.35, 0.52]) b.rbox(0.07, 0.22, 0.07, 0.025, WOOD, { pos: [x, 0.11, z] });
  return withAnchors(b.build(o), { sit: [0, 0.32, -0.05] });
}
/** wooden crate (0.4 m) with a tropical drink on top. o: { drink: true } */
export function drinkCrate(o = {}) {
  const b = B(); b.rbox(0.42, 0.36, 0.42, 0.035, 0xc98f5a, { pos: [0, 0.18, 0] });
  for (const y of [0.07, 0.29]) b.rbox(0.45, 0.06, 0.45, 0.02, WOOD, { pos: [0, y, 0] });
  if (o.drink !== false) b.cyl(0.07, 0.05, 0.14, 0xffb347, { pos: [0, 0.43, 0], k: 's' }).cyl(0.008, 0.008, 0.18, C.red, { pos: [0.03, 0.54, 0], rot: [0, 0, -0.3] }).cone(0.09, 0.05, C.pink, { pos: [-0.04, 0.55, 0], rot: [0, 0, 0.35] }).sph(0.045, C.yellow, { pos: [-0.07, 0.5, 0.02], scale: [1, 1, 0.4] });
  return b.build(o);
}
/** market stall (1.8 w, counter top y 0.62, awning at 1.65). anchors: counter, vendor (behind), buyer. o: { color, sign, sub, goods: true } → { root, setSign(text) } */
export function stall(o = {}) {
  const color = o.color ?? C.coral, b = B();
  b.rbox(1.8, 0.56, 0.5, 0.04, o.base ?? 0xc98f5a, { pos: [0, 0.28, 0] }).rbox(1.92, 0.07, 0.62, 0.03, WOOD_L, { pos: [0, 0.59, 0] });
  for (const x of [-0.86, 0.86]) for (const z of [-0.24, 0.24]) b.cyl(0.032, 0.032, 1.75, WOOD, { pos: [x, 0.87, z] });
  for (let i = 0; i < 8; i++) { const x = -0.875 + i * 0.25, c = i % 2 ? C.cream : color; b.rbox(0.25, 0.05, 0.84, 0.015, c, { pos: [x, 1.76, 0.04], rot: [0.22, 0, 0] }).cyl(0.125, 0.125, 0.045, c, { pos: [x, 1.64, 0.45], rot: [PI / 2, 0, 0], segs: 14 }); }
  if (o.goods !== false) [[-0.6, C.teal], [-0.3, C.yellow], [0.55, C.purple]].forEach(([x, c], i) => b.lathe([[0.0001, 0], [0.08, 0], [0.1 + 0.02 * i, 0.09], [0.06, 0.17], [0.07, 0.2], [0.0001, 0.2]], c, { pos: [x, 0.625, 0.04], rot: [0, 0, (i - 1) * 0.12], segs: 14 }));
  const root = withAnchors(b.build(), { counter: [0, 0.625, 0.08], vendor: [0, 0, -0.62], buyer: [0, 0, 0.9] });
  const s = textPanel({ w: 1.3, h: 0.34, text: o.sign ?? 'handmade', sub: o.sub, bg: '#fff6e6', fg: '#4a2a18', pos: [0, 0.3, 0.262], parent: root });
  root.setSign = s.set; return place(root, o);
}
/** kid's lemonade stand: hand-painted sign + pitcher + cups. Same anchors as stall. o: { sign: 'lemonade 50¢' } */
export function lemonadeStand(o = {}) {
  const root = stall({ color: C.yellow, sign: o.sign ?? 'lemonade 50¢', goods: false }), b = B();
  b.cyl(0.11, 0.095, 0.26, 0xfff08a, { pos: [-0.5, 0.755, 0.05], k: 's' }).torus(0.07, 0.016, 0xbfe9ff, { pos: [-0.62, 0.77, 0.05] }).cyl(0.115, 0.115, 0.03, 0xbfe9ff, { pos: [-0.5, 0.9, 0.05] });
  for (let i = 0; i < 3; i++) b.cyl(0.05, 0.038, 0.11, 0xfff3b0, { pos: [0.3 + i * 0.16, 0.68, 0.14], k: 's' });
  b.sph(0.07, C.yellow, { pos: [0.72, 0.69, -0.02], scale: [1.2, 1, 1] }).sph(0.07, C.yellow, { pos: [0.62, 0.69, -0.1], scale: [1.2, 1, 1] });
  b.build({ parent: root }); return place(root, o);
}
/** big tree with a wooden HQ house (4.6 m). anchors: balcony (stand here, y 1.62), ladder, dish. → { root, update(t) (monitors flicker) } */
export function treehouse(o = {}) {
  const b = B(), y = 1.55;
  b.cyl(0.36, 0.56, 3.0, [WOOD_D, WOOD], { pos: [0, 1.5, -0.55], segs: 12 });
  const cf = blobCol(0x2c9858, 0x7dd66c, 2.8, 5.0);
  [[0, 4.1, -1.0, 1.35], [-1.5, 3.4, -0.9, 0.95], [1.5, 3.5, -1.0, 1.0], [-0.8, 4.3, -0.6, 0.9], [0.9, 4.4, -0.7, 0.85], [0, 3.2, -1.6, 1.1]].forEach(([x, yy, z, r]) => b.sph(r, cf, { pos: [x, yy, z] }));
  b.rbox(2.8, 0.14, 1.7, 0.05, PLANK, { pos: [0, y, 0.1] });
  for (const x of [-1.1, 1.1]) b.cyl(0.07, 0.08, 1.45, WOOD_D, { pos: [x * 0.55, 1.1, -0.1], rot: [0, 0, -x * 0.62] });
  b.rbox(1.5, 1.2, 0.8, 0.08, 0xf0a860, { pos: [-0.45, y + 0.67, -0.35] });
  for (const s of [-1, 1]) b.rbox(1.05, 0.12, 1.12, 0.05, C.red, { pos: [-0.45 + s * 0.42, y + 1.5, -0.35], rot: [0, 0, -s * 0.56] });
  b.add(extrudeGeo([[-0.75, 0], [0.75, 0], [0, 0.45]], 0.78), 0xf0a860, { pos: [-0.45, y + 1.26, -0.35] });
  b.rbox(0.4, 0.72, 0.06, 0.03, 0x84512f, { pos: [-0.85, y + 0.43, 0.06] }).sph(0.17, 0xbfe9ff, { pos: [-0.2, y + 0.82, 0.04], scale: [1, 1, 0.25], k: 'f' }).torus(0.17, 0.035, C.cream, { pos: [-0.2, y + 0.82, 0.07] });
  b.use(fenceBake({ pts: [[-1.35, -0.6], [-1.35, 0.9], [1.35, 0.9], [1.35, -0.6]], h: 0.36 }), { pos: [0, y + 0.07, 0] });
  for (const x of [1.45, 1.8]) b.tube([[x, y, 0.55], [x + 0.06, 0, 0.9]], 0.022, 0xe8c98a);
  for (let i = 1; i < 7; i++) { const u = i / 7; b.cyl(0.025, 0.025, 0.4, WOOD, { pos: [1.625 + 0.06 * u, y * (1 - u), 0.55 + 0.35 * u], rot: [0, 0, PI / 2] }); }
  b.cyl(0.02, 0.02, 0.5, C.steel, { pos: [0.1, y + 1.9, -0.35] }).lathe([[0.0001, 0], [0.16, 0.03], [0.3, 0.12]], 0xf4f6fb, { pos: [0.12, y + 2.12, -0.3], rot: [0.9, 0, -0.4] }).sph(0.04, C.red, { pos: [0.24, y + 2.32, -0.14] });
  const root = withAnchors(b.build({ mat: undefined }), { balcony: [0.55, y + 0.07, 0.45], ladder: [1.65, 0, 1.0], dish: [0.12, y + 2.15, -0.3] });
  const mons = [0, 1].map((i) => { const g = group({ parent: root, pos: [0.62 + i * 0.5, y + 0.82 + i * 0.06, -0.35], rot: [0, -0.15 - i * 0.2, 0] }); mesh(geo.rbox(0.46, 0.32, 0.06, 0.02), toon(0x2a2d45), { parent: g });
    const ct = canvasTex(256, 168, (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); c.fillStyle = '#2fbfae'; for (const [x, yy, rx, ry] of [[60, 60, 34, 26], [78, 112, 18, 30], [140, 56, 30, 22], [146, 104, 22, 32], [196, 66, 40, 24], [212, 124, 20, 14]]) { c.beginPath(); c.ellipse(x, yy, rx, ry, 0.3, 0, TAU); c.fill(); } c.fillStyle = '#ffd166'; for (let k = 0; k < 9; k++) { c.beginPath(); c.ellipse(30 + hash(k + i * 20) * 200, 40 + hash(k * 3 + i) * 100, 9, 6, 0.4, 0, TAU); c.fill(); } });
    return mesh(geo.plane(0.41, 0.27), emis(0xffffff, { map: ct.tex }), { parent: g, pos: [0, 0, 0.032], cast: false }); });
  root.update = (t) => mons.forEach((m, i) => m.material.color.setScalar(0.92 + 0.08 * Math.sin(t * 6 + i * 3)));
  return place(root, o);
}
/** race arch. o: { text: 'finish', sub, w: 3.2, color } → { root, setText(text, sub) } */
export function finishArch(o = {}) {
  const w = o.w ?? 3.2, color = o.color ?? C.red, b = B();
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) b.cyl(0.11, 0.11, 0.3, i % 2 ? C.cream : color, { pos: [s * w / 2, 0.15 + i * 0.3, 0] });
  for (const s of [-1, 1]) b.sph(0.15, C.gold, { pos: [s * w / 2, 2.2, 0] });
  b.rbox(w + 0.1, 0.56, 0.1, 0.05, color, { pos: [0, 1.82, 0] });
  const root = b.build(), p = textPanel({ w: w - 0.3, h: 0.44, text: o.text ?? 'finish', sub: o.sub, bg: '#fff6e6', fg: '#c22e2a', pos: [0, 1.82, 0.056], parent: root });
  root.setText = p.set; return place(root, o);
}
function netGrid(w, h, step, color) {
  const b = B();
  for (let x = 0; x <= w + 1e-4; x += step) b.box(0.008, h, 0.008, color, { pos: [x - w / 2, h / 2, 0], k: 'n' });
  for (let y = 0; y <= h + 1e-4; y += step) b.box(w, 0.008, 0.008, color, { pos: [0, y, 0], k: 'n' });
  return b;
}
/** football goal, mouth faces +Z. o: { w: 1.9, h: 1.1 } */
export function goal(o = {}) {
  const w = o.w ?? 1.9, h = o.h ?? 1.1, b = B();
  for (const s of [-1, 1]) b.caps(0.045, h, 0xfbf7ef, { pos: [s * w / 2, h / 2, 0] }).tube([[s * w / 2, h, 0], [s * w / 2, 0, -0.65]], 0.02, 0xc9ced8);
  b.caps(0.045, w, 0xfbf7ef, { pos: [0, h, 0], rot: [0, 0, PI / 2] });
  b.use(netGrid(w, Math.hypot(h, 0.65), 0.16, 0xe8ecf4), { pos: [0, 0, -0.65], rot: [Math.atan2(0.65, h), 0, 0] });
  return b.build(o);
}
/** tennis net spanning X. o: { w: 4.6, h: 0.55 } */
export function tennisNet(o = {}) {
  const w = o.w ?? 4.6, h = o.h ?? 0.55, b = netGrid(w, h, 0.11, 0x3a3f63);
  b.box(w, 0.07, 0.03, 0xfbf7ef, { pos: [0, h, 0] });
  for (const s of [-1, 1]) b.cyl(0.04, 0.05, h + 0.12, 0x2a2d45, { pos: [s * (w / 2 + 0.04), (h + 0.12) / 2, 0] });
  return b.build(o);
}
/** dynamic scoreboard on posts (1.6 × 0.9 board, centre y 1.6). o: { draw(ctx, w, h, t) } → { root, redraw(t), set(rows) , update(t) } */
export function scoreboard(o = {}) {
  const b = B();
  for (const s of [-1, 1]) b.cyl(0.06, 0.06, 1.3, C.steel, { pos: [s * 0.6, 0.65, -0.05] });
  b.rbox(1.74, 1.04, 0.14, 0.05, 0x2a2d45, { pos: [0, 1.6, -0.05] });
  let rows = o.rows || [['bot a', '40'], ['bot b', '40']];
  const def = (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); c.textBaseline = 'middle'; rows.forEach(([n, v], i) => { const y = h * (i + 0.5) / rows.length; c.textAlign = 'left'; c.fillStyle = '#fff'; fitFont(c, n, w * 0.6, h * 0.28); c.fillText(n, w * 0.06, y); c.textAlign = 'right'; c.fillStyle = '#63f5e1'; fitFont(c, v, w * 0.34, h * 0.32); c.fillText(v, w * 0.94, y); }); };
  const root = b.build(), ct = canvasTex(512, 288, null, { dynamic: true }), draw = o.draw || def;
  mesh(geo.plane(1.6, 0.9), emis(0xffffff, { map: ct.tex }), { parent: root, pos: [0, 1.6, 0.025], cast: false });
  root.redraw = (t = 0) => ct.redraw((c, w, h) => draw(c, w, h, t));
  root.set = (r) => { rows = r; root.redraw(0); }; root.update = (t) => { if (o.draw) root.redraw(t); };
  root.redraw(0); return place(root, o);
}
/** stepped bleachers facing +Z. anchors seat0..N (row-major, front row first); root.seats = [[x,y,z]]. o: { rows: 3, w: 3, per: 4 } */
export function bleachers(o = {}) {
  const { rows = 3, w = 3 } = o, per = o.per ?? Math.round(w / 0.75), b = B(), anchors = {}, seats = [];
  for (let i = 0; i < rows; i++) { const y = 0.34 + i * 0.3, z = -i * 0.55;
    b.rbox(w, 0.08, 0.34, 0.025, i % 2 ? 0x3d9df0 : C.red, { pos: [0, y - 0.04, z] }).box(w - 0.1, y - 0.08, 0.1, 0x8d97a8, { pos: [0, (y - 0.08) / 2, z - 0.16] });
    for (let j = 0; j < per; j++) { const p = [(j + 0.5) / per * w - w / 2, y, z]; anchors['seat' + seats.length] = p; seats.push(p); } }
  const root = withAnchors(b.build(o), anchors); root.seats = seats; return root;
}
/** tennis umpire chair (seat y 1.2). anchors: sit */
export function umpireChair(o = {}) {
  const b = B();
  for (const x of [-0.3, 0.3]) for (const z of [-0.3, 0.3]) b.tube([[x * 1.4, 0, z * 1.4], [x * 0.85, 1.16, z * 0.85]], 0.035, 0xfbf7ef);
  b.rbox(0.66, 0.08, 0.6, 0.03, 0x2f9a78, { pos: [0, 1.18, 0] }).rbox(0.66, 0.5, 0.07, 0.03, 0x2f9a78, { pos: [0, 1.47, -0.28] });
  for (const y of [0.35, 0.7]) b.rbox(0.62, 0.05, 0.08, 0.02, 0xfbf7ef, { pos: [0, y, 0.4 - y * 0.12] });
  return withAnchors(b.build(o), { sit: [0, 1.22, 0] });
}
/** zoo glass panel with frame, centred, facing +Z. o: { w: 1.5, h: 1.7 } */
export function glassPanel(o = {}) {
  const w = o.w ?? 1.5, h = o.h ?? 1.7, b = B(), col = o.color ?? 0x2f7a62;
  for (const s of [-1, 1]) b.rbox(0.07, h + 0.1, 0.1, 0.025, col, { pos: [s * w / 2, (h + 0.1) / 2, 0] });
  b.rbox(w, 0.09, 0.1, 0.025, col, { pos: [0, h + 0.06, 0] }).rbox(w, 0.16, 0.12, 0.03, col, { pos: [0, 0.08, 0] });
  const root = b.build(), m = mesh(geo.plane(w - 0.06, h - 0.1), toon(0xcfefff, { transparent: true, opacity: 0.1, flat: 1, rim: 0 }), { parent: root, pos: [0, h / 2 + 0.08, 0], cast: false });
  const gl = canvasTex(128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineCap = 'round'; c.lineWidth = 4; c.beginPath(); c.moveTo(16, 52); c.lineTo(46, 16); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(20, 68); c.lineTo(60, 20); c.stroke(); });
  mesh(geo.plane(w - 0.1, h - 0.15), toon(0xffffff, { map: gl.tex, transparent: true, flat: 1, rim: 0 }), { parent: root, pos: [0, h / 2 + 0.08, 0.005], cast: false }); m.renderOrder = 20;
  return place(root, o);
}
/** chunky rock ledge you can sit on (top y 0.42, 1.6 wide). anchors: sit, sitL, sitR */
export function rockLedge(o = {}) {
  const b = B(), c = o.color ?? 0xb9a58e;
  b.rbox(1.6, 0.42, 0.62, 0.16, [mulHex(c, 0.82), c], { pos: [0, 0.21, 0] }).rbox(1.5, 0.55, 0.3, 0.13, [mulHex(c, 0.8), mulHex(c, 0.95)], { pos: [0, 0.5, -0.36], rot: [-0.14, 0, 0] }).rbox(0.4, 0.3, 0.5, 0.12, mulHex(c, 0.9), { pos: [0.92, 0.14, 0.05], rot: [0, 0.4, 0] });
  return withAnchors(b.build(o), { sit: [0, 0.42, 0.05], sitL: [0.4, 0.42, 0.05], sitR: [-0.4, 0.42, 0.05] });
}
/** tyre swing on a wooden frame. → { root, setSwing(a), update(t) } */
export function tyreSwing(o = {}) {
  const b = B(); for (const s of [-1, 1]) b.cyl(0.06, 0.08, 1.7, WOOD_D, { pos: [s * 0.6, 0.85, 0] }); b.cyl(0.07, 0.07, 1.4, WOOD, { pos: [0, 1.68, 0], rot: [0, 0, PI / 2] });
  const root = b.build(), pv = group({ parent: root, pos: [0, 1.66, 0] });
  B().cyl(0.016, 0.016, 0.9, 0xe8c98a, { pos: [0, -0.45, 0] }).torus(0.24, 0.085, 0x3a3a48, { pos: [0, -1.12, 0] }).build({ parent: pv });
  root.setSwing = (a) => { pv.rotation.z = a; }; root.update = (t) => root.setSwing(0.22 * Math.sin(t * 2.1)); return place(root, o);
}
/** wedding arch wrapped in leaves and flowers (2.2 w × 2.3 h) */
export function weddingArch(o = {}) {
  const b = B(), r = rng(9), R = 1.05, H = 1.25, pts = [[-R, 0, 0], [-R, H, 0]];
  for (let i = 1; i < 12; i++) { const a = PI - i / 12 * PI; pts.push([Math.cos(a) * R, H + Math.sin(a) * R, 0]); }
  pts.push([R, H, 0], [R, 0, 0]); b.tube(pts, 0.06, 0xfbf7ef);
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 7; j++) { const u = r(), x = lerp(pts[i][0], pts[i + 1][0], u), y = lerp(pts[i][1], pts[i + 1][1], u);
    if (y < 0.5 && j > 1) continue;
    b.sph(r.range(0.07, 0.12), r.pick([0x3fae6a, 0x5cc47a, 0x2f9a5a]), { pos: [x + r.range(-0.08, 0.08), y + r.range(-0.08, 0.08), r.range(-0.09, 0.09)], ws: 8, hs: 6 });
    if (j % 2 === 0) b.sph(r.range(0.05, 0.085), r.pick([0xffffff, C.pink, 0xffc9dc, C.coral]), { pos: [x + r.range(-0.1, 0.1), y + r.range(-0.1, 0.1), r.range(0.07, 0.15)], ws: 8, hs: 6 }); }
  return b.build(o);
}
/** white garden chair (seat y 0.34), faces +Z. anchors: sit */
export function gardenChair(o = {}) {
  const b = B(), c = 0xfbf7ef;
  b.rbox(0.42, 0.05, 0.4, 0.02, c, { pos: [0, 0.315, 0] }).rbox(0.42, 0.26, 0.04, 0.018, c, { pos: [0, 0.62, -0.19] });
  for (const x of [-0.18, 0.18]) { b.cyl(0.022, 0.022, 0.3, c, { pos: [x, 0.15, 0.16] }); b.cyl(0.022, 0.022, 0.72, c, { pos: [x, 0.36, -0.19] }); }
  return withAnchors(b.build(o), { sit: [0, 0.34, 0] });
}
function buntingBake(o = {}) {
  const p0 = o.from || [-2, 2.3, 0], p1 = o.to || [2, 2.3, 0], sag = o.sag ?? 0.3, n = o.n ?? 14, b = B(), cols = o.colors || [C.coral, C.yellow, 0x3d9df0, C.cream, C.pink];
  const at = (u) => [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) - sag * 4 * u * (1 - u), lerp(p0[2], p1[2], u)];
  b.tube(Array.from({ length: n + 1 }, (_, i) => at(i / n)), 0.008, C.cream, { segs: 5 });
  for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n); b.add(extrudeGeo([[-0.08, 0], [0, -0.17], [0.08, 0]], 0.012), cols[i % cols.length], { pos: p, k: 'n' }); }
  return b;
}
/** string of pennants. o: { from: [x,y,z], to, sag, n, colors } */
export function bunting(o = {}) { return buntingBake(o).build(o); }
/** village well */
export function well(o = {}) {
  const b = B();
  b.lathe([[0.42, 0], [0.45, 0.45], [0.48, 0.5], [0.34, 0.52], [0.32, 0.3], [0.0001, 0.3]], 0xa7a3b8, { segs: 16 }).disc(0.32, 0x3d8fd0, { pos: [0, 0.36, 0] });
  for (const s of [-1, 1]) b.cyl(0.04, 0.04, 1.2, WOOD_D, { pos: [s * 0.42, 0.9, 0] });
  b.cyl(0.035, 0.035, 0.9, WOOD, { pos: [0, 1.15, 0], rot: [0, 0, PI / 2] }).cyl(0.11, 0.09, 0.16, WOOD_L, { pos: [0.05, 0.82, 0] }).cyl(0.008, 0.008, 0.25, 0xe8c98a, { pos: [0.05, 1.02, 0] });
  for (const s of [-1, 1]) b.rbox(1.15, 0.08, 0.5, 0.03, C.red, { pos: [0, 1.62, s * 0.19], rot: [s * 0.65, 0, 0] });
  return b.build(o);
}
/** seat a Hero on a seat anchor [x,y,z] (call between reset() and apply()). o: { yaw: 0, feet: floor height under the seat (0) } */
export function sitAt(h, a, o = {}) {
  const yaw = o.yaw ?? 0, p = h.p, k = p.scale || 1;
  p.x = a[0]; p.y = a[1] - 0.3 * k; p.z = a[2]; p.yaw = yaw;
  const fy = Math.max(-0.02, ((o.feet ?? 0) - p.y) / k + 0.02);
  p.footL = [0.14, fy, 0.3]; p.footR = [-0.14, fy, 0.3];
  return h;
}

// ═════════════════════════ PRESETS ═════════════════════════
const C_ = (pos, target, fov) => ({ pos, target, fov });
/** sky + clouds + ground + bookkeeping shared by the presets */
function set_(S, o) {
  const sk = sky(S, { time: o.time, size: o.size ?? 7, focus: o.focus ?? [0, 0.5, -1], look: o.look, sun: o.sun, moon: o.moon, stars: o.stars, light: o.light });
  const R = { sky: sk, anims: [(t) => sk.update(t)], anchors: {}, cams: {} };
  if (o.ground !== false) R.ground = terrain({ parent: S.scene, color: o.color ?? C.grass, color2: o.color2, hills: o.hills ?? 1, flat: o.flat ?? 14, seed: o.seed ?? 1, paint: o.paint, height: o.height, map: o.map, uv: o.uv });
  if (o.clouds !== 0) { const c = clouds({ n: o.clouds ?? 7, color: sk.time === 'day' ? 0xffffff : TIMES[sk.time].cloud, seed: o.seed ?? 2, center: o.cloudAt, s: o.cloudS, parent: S.scene }); R.clouds = c; R.anims.push(c.update); }
  R.add = (obj) => { if (obj.update) R.anims.push(obj.update); return obj; };
  R.update = (t) => { for (const f of R.anims) f(t); };
  R.update(0);
  return R;
}
const H0 = (R) => (R.ground ? R.ground.heightAt : () => 0);
/** bake trees along a list of [x, z, scale, kind?] */
function grove(S, R, list, kind = 'round', o = {}) {
  const b = B(), H = H0(R);
  list.forEach(([x, z, s = 1, k], i) => b.use(treeBake(k || kind, i + 3, o), { pos: [x, H(x, z) - 0.05, z], rot: [0, hash(i * 7.7) * TAU * (k === 'palm' ? 0 : 1), 0], scale: s }));
  return b.build({ parent: S.scene });
}
/** random belt of trees: n items between z0..z1, |x| < w, keeping |x| > gap */
function belt(n, z0, z1, w, seed, o = {}) {
  const r = rng(seed + 40), out = [];
  for (let i = 0; i < n; i++) { let x = ((i + r()) / n * 2 - 1) * w; if (o.gap && Math.abs(x) < o.gap) x = (x < 0 ? -1 : 1) * (o.gap + r() * 3); out.push([x, r.range(z0, z1), r.range(o.min ?? 0.85, o.max ?? 1.3), o.kinds ? r.pick(o.kinds) : undefined]); }
  return out;
}
function hills_(S, list) { const b = B(); for (const [x, z, r, h, color, squash] of list) b.use(hillBake({ r, h, color, squash }), { pos: [x, -0.3, z] }); return b.build({ parent: S.scene }); }
function skyline(S, z = -85, color = 0x93b4e6) {
  const b = B(), r = rng(17);
  for (let x = -60; x < 60;) { const w = r.range(4, 8), h = r.range(9, 24); b.box(w, h, 3, mulHex(color, r.range(0.92, 1.08)), { pos: [x + w / 2, h / 2, z + r.range(-4, 4)], k: 'far' }); if (r() < 0.4) b.box(w * 0.5, 2.5, 3, color, { pos: [x + w / 2, h + 1, z], k: 'far' }); x += w + r.range(0.4, 2.5); }
  return b.build({ parent: S.scene });
}
/** soft radial light patch on the ground (additive) */
function lightPool(parent, color, r, opacity = 0.5, y = 0.03) {
  const ct = once('pool', () => canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 63); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.clearRect(0, 0, 128, 128); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
  const m = mesh(geo.plane(r * 2, r * 2), emis(color, { map: ct.tex, transparent: true, opacity }), { parent, pos: [0, y, 0], rot: [-PI / 2, 0, 0], cast: false });
  m.material.blending = THREE.AdditiveBlending; return m;
}

/** city park. o: { time: 'day'|'sunset'|'dawn'|'night'|'overcast', chess: true, bench: true, skyline: true } */
export function park(S, o = {}) {
  const R = set_(S, { time: o.time ?? 'day', color: 0x74cf68 });
  R.path = path({ parent: S.scene, pts: [[-16, -0.6], [-7, -2.4], [-1, -2.0], [4, -2.6], [9, -4.4], [16, -4]], w: 1.25, heightAt: H0(R) });
  R.pond = R.add(pond({ parent: S.scene, r: 1.7, pos: [-3.4, 0, -5.4], scale: [1.35, 1, 1] }));
  if (o.bench !== false) { R.bench = parkBench({ parent: S.scene, pos: [1.6, 0, -0.55], rot: [0, -0.12, 0] }); R.anchors.sit = R.bench.anchor('sit'); R.anchors.sitL = R.bench.anchor('sitL'); R.anchors.sitR = R.bench.anchor('sitR'); }
  if (o.chess !== false) { R.chess = chessTable({ parent: S.scene, pos: [-1.75, 0, 0.1] }); R.anchors.chessA = R.chess.anchor('a'); R.anchors.chessB = R.chess.anchor('b'); R.anchors.board = R.chess.anchor('board'); }
  R.lamp = lampPost({ parent: S.scene, pos: [3.3, 0, -1.3], on: R.sky.time === 'night' });
  grove(S, R, [[-6.2, -4.2, 1.15], [3.6, -5.0, 1.0, 'blossom'], [6.6, -3.0, 1.1], [-8.5, -8, 1.3], [0.6, -8.5, 1.05, 'birch'], [-5.8, 0.4, 0.95, 'blossom'], ...belt(16, -18, -11, 22, 2, { kinds: ['round', 'round', 'birch', 'blossom'] }), ...belt(14, -30, -22, 34, 5, { max: 1.6 })]);
  const b = B();
  [[-4.6, -2.9], [3.0, -1.6], [5.0, -5.5], [-1.3, -6.8]].forEach(([x, z], i) => b.use(bushBake(i + 2, { berries: i % 2 === 0 }), { pos: [x, 0, z] }));
  b.use(flowersBake({ n: 34, area: [3.4, 1.4], seed: 4 }), { pos: [3.9, 0, 0.3] }).use(flowersBake({ n: 30, area: [3, 1.6], seed: 9 }), { pos: [-4.2, 0, 0.6] }).use(tuftsBake({ n: 70, area: [16, 10], seed: 3, hole: 2.6 }), { pos: [0, 0, -1] });
  b.build({ parent: S.scene });
  if (o.skyline !== false) skyline(S, -90);
  Object.assign(R.anchors, { center: [0, 0, 0.3], lawn: [0, 0, 1.0], pathL: [-5, 0, -2.3], path: [0, 0, -2.0], pathR: [5, 0, -2.9] });
  R.cams = { wide: C_([0, 1.9, 6.6], [0, 0.85, -0.8], 34), bench: C_([1.4, 1.15, 3.4], [1.6, 0.72, -0.5], 32), chess: C_([-1.55, 1.75, 4.8], [-1.55, 0.7, 0], 32), path: C_([-1, 1.3, 4.2], [0.3, 0.8, -2], 36) };
  return R;
}
/** pine-forest clearing with log cabin. o: { time, sign: 'unplugged zone', bin: 'no tech beyond this point'|false, rays: true } */
export function forest(S, o = {}) {
  const R = set_(S, { time: o.time ?? 'day', color: 0x58a866, color2: 0x8a9a55, hills: 0.7, clouds: 5, size: 8, look: (o.time ?? 'day') === 'day' ? { skyTop: 0x4aa0e8, skyBottom: 0xd2f0e8, horizon: 0xfff6d0, fogNear: 16, fogFar: 90, fogCol: 0xb4dccc } : undefined });
  R.cabin = R.add(cabin({ parent: S.scene, pos: [-2.6, 0, -3.6], rot: [0, 0.35, 0], lit: R.sky.time !== 'day' }));
  R.stump = stump({ parent: S.scene, pos: [1.35, 0, -0.5], axe: true });
  const b = B();
  for (let i = 0; i < 6; i++) b.use(logBake({ len: 0.8, r: 0.11, stub: false }), { pos: [2.55 + (i % 3) * 0.02, [0, 0, 0, 0.19, 0.19, 0.38][i], [-1.9, -1.66, -1.42, -1.78, -1.54, -1.66][i]] });
  b.use(mushroomsBake({ n: 6, seed: 2 }), { pos: [-1.6, 0, 0.3] }).use(mushroomsBake({ n: 4, seed: 6, s: 1.3 }), { pos: [3.0, 0, -0.2] }).use(tuftsBake({ n: 80, area: [14, 10], seed: 2, color: 0x3f9a55, hole: 2 }), { pos: [0, 0, -1] })
    .use(rockBake(4, { moss: true }), { pos: [-4.2, 0, -0.8] }).use(rockBake(7, { moss: true }), { pos: [4.1, 0, -2.6], scale: 1.4 }).use(bushBake(3, {}), { pos: [-4.8, 0, -2.6] }).use(bushBake(5, { berries: true }), { pos: [0.6, 0, -5.2] }).use(logBake({ len: 1.6 }), { pos: [-3.3, 0, 0.5], rot: [0, 0.7, 0] });
  b.build({ parent: S.scene });
  grove(S, R, [[-5.8, -3.8, 1.2], [-6.6, -0.6, 1.0], [5.2, -3.4, 1.15], [6.2, -0.8, 0.95], [3.3, -6.6, 1.05], [-4.8, -7.2, 1.2], ...belt(22, -14, -9, 19, 3, { gap: 1.5 }), ...belt(26, -26, -17, 36, 8, { max: 1.7 }), ...belt(24, -46, -32, 52, 12, { min: 1.3, max: 2.2 })], 'pine');
  hills_(S, [[-45, -90, 50, 16, 0x3f8f70], [40, -100, 55, 20, 0x4a9a80]]);
  if (o.sign !== false) R.sign = woodSign({ parent: S.scene, text: o.sign ?? 'unplugged zone', w: 1.2, h: 0.34, y: 0.75, pos: [2.0, 0, -2.6], rot: [0, -0.2, 0] });
  if (o.bin !== false) { const bb = B(); bb.cyl(0.27, 0.23, 0.56, WOOD, { pos: [0, 0.28, 0] }).torus(0.265, 0.025, C.charcoal, { pos: [0, 0.48, 0], rot: [PI / 2, 0, 0] }).disc(0.23, 0x2a1c18, { pos: [0, 0.562, 0] });
    R.bin = bb.build({ parent: S.scene, pos: [-0.9, 0, -1.0] }); textPanel({ parent: R.bin, w: 0.5, h: 0.26, text: (o.bin || 'no tech beyond\nthis point'), pos: [0, 0.27, 0.285] }); R.anchors.bin = [-0.9, 0.56, -1.0]; }
  R.rays = [];
  if (o.rays !== false && R.sky.time !== 'night') { const ct = canvasTex(64, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.4, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.clearRect(0, 0, 64, 256); for (let x = 0; x < 64; x += 2) { c.globalAlpha = Math.pow(Math.sin(PI * (x + 1) / 64), 2); c.fillStyle = g; c.fillRect(x, 0, 2, 256); } });
    [[-0.2, -4.6, 0.9], [1.6, -5.4, 0.55], [3.4, -4.2, 0.75]].forEach(([x, z, w], i) => { const m = mesh(geo.plane(1, 7), emis(0xfff1b0, { map: ct.tex, transparent: true, opacity: 0.22 }), { parent: S.scene, pos: [x, 2.6, z], rot: [0, 0, -0.45], scale: [w, 1, 1], cast: false }); m.material.blending = THREE.AdditiveBlending; R.rays.push(m); R.anims.push((t) => { m.material.uniforms.uOpacity.value = 0.2 + 0.07 * Math.sin(t * 0.8 + i * 2); }); }); }
  Object.assign(R.anchors, { center: [0, 0, 0], door: R.cabin.anchor('door'), smoke: R.cabin.anchor('smoke'), stump: R.stump.anchor('seat'), enter: [4.5, 0, 0.5] });
  R.cams = { wide: C_([0, 1.9, 7.0], [-0.2, 1.3, -1.6], 36), cabin: C_([-0.6, 1.3, 3.0], [-2.2, 1.2, -3], 34), chop: C_([1.2, 1.2, 3.4], [1.0, 0.7, -0.5], 32), sky: C_([0, 1.0, 6.5], [0, 2.4, -2], 40) };
  return R;
}
/** tropical beach. o: { time, sign: 'vacation: day 1,147'|false, hammock: true, loungers: 1 } */
export function beach(S, o = {}) {
  const R = set_(S, { time: o.time ?? 'day', color: 0xf7d998, color2: 0xf2c985, hills: 0, clouds: 6, size: 6, look: (o.time ?? 'day') === 'day' ? { skyTop: 0x2f97ee, skyBottom: 0xb8ecff, groundCol: 0xf0dcc0, fogNear: 60, fogFar: 320, fogCol: 0xc4ecfa } : undefined });
  const sea = water({ parent: S.scene, w: 420, d: 240, color: 0x23c4cc, pos: [0, 0, -125.2], y: 0.045 }); R.add(sea);
  const shallow = mesh(geo.plane(420, 2.4), toon(0x8eead8, { rim: 0, flat: 0.3, polygonOffset: 6 }), { parent: S.scene, pos: [0, 0.05, -6.2], rot: [-PI / 2, 0, 0], cast: false }); shallow.renderOrder = 4;
  const foam = [0, 1].map((k) => { const pts = []; for (let x = -40; x <= 40; x += 1.6) pts.push([x, Math.sin(x * 0.55 + k * 2) * 0.18 + Math.sin(x * 0.21 + k) * 0.25]); const m = mesh(ribbonGeo(pts, k ? 0.1 : 0.36, { lift: 0, liftFar: 0, sub: 4 }), toon(0xffffff, { rim: 0, flat: 0.5, side: THREE.DoubleSide, polygonOffset: 8 }), { parent: S.scene, cast: false }); track(m.geometry); m.renderOrder = 3; return m; });
  R.anims.push((t) => { const a = Math.sin(t * 1.1) * 0.22; foam[0].position.set(0, 0.06, -5.0 + a); foam[1].position.set(0.7, 0.065, -5.75 + a * 0.5); });
  if (o.hammock !== false) { R.hammock = R.add(hammock({ parent: S.scene, pos: [-1.35, 0, -1.3] })); R.anchors.hammock = R.hammock.anchorWorld(); }
  else grove(S, R, [[-3.2, -1.5, 1, 'palm'], [-4.4, -2.8, 1.15, 'palm']]);
  R.umbrella = beachUmbrella({ parent: S.scene, pos: [3.1, 0, -1.5] });
  R.loungers = []; for (let i = 0; i < (o.loungers ?? 1); i++) { const l = sunLounger({ parent: S.scene, pos: [2.2 + i * 1.15, 0, -0.8 - i * 0.25], rot: [0, -0.35, 0], color: [0x3d9df0, C.coral, C.teal][i % 3] }); R.loungers.push(l); R.anchors['lounger' + i] = l.anchor('sit'); }
  R.drink = drinkCrate({ parent: S.scene, pos: [0.8, 0, -0.2], rot: [0, 0.3, 0] });
  if (o.sign !== false) R.sign = woodSign({ parent: S.scene, text: o.sign ?? 'vacation: day 1,147', w: 1.7, h: 0.4, y: 0.8, pos: [1.2, 0, -3.1], rot: [0, -0.1, 0] });
  const b = B(), r = rng(12);
  for (let i = 0; i < 26; i++) b.sph(r.range(0.025, 0.06), r.pick([0xfff3e6, 0xffb4a8, 0xf2a65a]), { pos: [r.range(-6, 6), 0.01, r.range(-4, 2.2)], scale: [1, 0.5, 1.2], ws: 8, hs: 6, k: 'n' });
  for (let i = 0; i < 3; i++) b.sph(0.13, 0x7a4a2e, { pos: [-3.3 + i * 0.27, 0.11, 0.0 + (i % 2) * 0.2], ws: 12, hs: 8 });
  b.build({ parent: S.scene });
  grove(S, R, [[-6.5, -2.6, 1.15, 'palm'], [6.0, -2.4, 1.0, 'palm'], [7.6, -3.6, 1.2, 'palm']]);
  hills_(S, [[-55, -130, 22, 8, 0x4fae74], [-36, -135, 14, 5, 0x5cbc80], [70, -160, 30, 9, 0x4a9f80]]);
  Object.assign(R.anchors, { center: [0, 0, 0], drink: [0.8, 0.36, -0.2], shore: [0, 0, -4.4] });
  R.cams = { wide: C_([0, 1.9, 6.6], [0, 0.85, -1.4], 36), hammock: C_([-1.35, 1.35, 3.0], [-1.35, 0.75, -1.3], 32), lounger: C_([1.6, 1.4, 3.2], [2.3, 0.6, -0.9], 32) };
  return R;
}
/** evening campsite: tent, fire, three log seats. o: { time: 'dusk'|'night', banner: 'camp think-a-lot'|false, sub: 'no devices' } */
export function campsite(S, o = {}) {
  const R = set_(S, { time: o.time ?? 'dusk', color: 0x4f8a68, color2: 0x3f7058, hills: 1, clouds: 4, size: 6 });
  R.fire = R.add(campfire({ parent: S.scene }));
  const pool = lightPool(S.scene, 0xff8a38, 2.6, 0.34); R.anims.push((t) => { pool.material.uniforms.uOpacity.value = 0.3 + 0.07 * noise1(t * 8, 4); });
  R.seats = [[-1.1, 0, 0.0, PI / 2], [1.1, 0, 0.0, -PI / 2], [0, 0, -1.05, 0]].map(([x, y, z, yaw], i) => { log({ parent: S.scene, len: i === 2 ? 1.25 : 1.0, pos: [x, y, z], rot: [0, yaw, 0], stub: false }); const a = [x, 0.34, z]; R.anchors[['seatL', 'seatR', 'seatBack'][i]] = a; return { pos: a, yaw: [1.0, -1.0, 0][i] }; });
  R.tent = tent({ parent: S.scene, pos: [-2.9, 0, -2.4], rot: [0, 0.5, 0] });
  R.lantern = lantern({ parent: S.scene, pos: [1.9, 0, 0.3] });
  if (o.banner !== false) R.banner = woodSign({ parent: S.scene, text: o.banner ?? 'camp think-a-lot', sub: o.sub ?? 'no devices', w: 1.7, h: 0.62, y: 1.2, pos: [2.4, 0, -2.6], rot: [0, -0.3, 0] });
  const b = B(); b.use(bushBake(2, { color: 0x3f9a6a, color2: 0x23604a }), { pos: [3.4, 0, -0.8] }).use(bushBake(6, { color: 0x3f9a6a, color2: 0x23604a }), { pos: [-4.4, 0, -0.6], scale: 1.2 }).use(rockBake(3), { pos: [3.0, 0, 0.8], scale: 0.7 }).use(tuftsBake({ n: 60, area: [12, 9], seed: 7, color: 0x3a8058, hole: 2 }), {}); b.build({ parent: S.scene });
  grove(S, R, [[-5.4, -4.4, 1.2], [4.8, -4.2, 1.15], [6.2, -2.0, 0.9], ...belt(20, -13, -8, 18, 4, { gap: 2 }), ...belt(26, -30, -18, 38, 9, { max: 1.7 })], 'pine', { color: 0x2c7a6a, color2: 0x17504e });
  hills_(S, [[-40, -90, 48, 17, 0x3b4a86], [38, -100, 52, 22, 0x45548f]]);
  Object.assign(R.anchors, { fire: [0, 0, 0], bushes: [3.4, 0.4, -0.8] });
  R.cams = { wide: C_([0, 1.8, 6.0], [0, 0.85, -0.9], 35), fire: C_([0, 1.15, 3.9], [0, 0.6, -0.2], 32), sky: C_([0, 0.9, 5.2], [0, 1.9, -2], 40) };
  return R;
}
/** desert that turns into gardens. o: { time, garden: 0..1 } → { setGarden(g) } (pure; animate g) */
export function desert(S, o = {}) {
  const dune = (x, z) => { const r = Math.hypot(x, z + 3), k = smooth((r - 12) / 16); return k * (1.6 + 1.6 * Math.sin(x * 0.09 + 1.3 * Math.sin(z * 0.05)) + 0.7 * Math.sin(z * 0.11 + x * 0.04)); };
  const R = set_(S, { time: o.time ?? 'day', color: 0xf5bd6a, color2: 0xeda85a, height: dune, clouds: 3, size: 8, look: (o.time ?? 'day') === 'day' ? { skyTop: 0x2f86e0, skyBottom: 0xffe3ae, horizon: 0xfff0c4, horizonAmt: 0.75, lightCol: 0xfff0d0, groundCol: 0xf2d4a8, fogNear: 45, fogFar: 260, fogCol: 0xffdfae } : undefined, sun: { az: 24, el: 17, size: 11, color: 0xfff3b0, glow: 0xffc860 } });
  const duneMat = toon(0xe9a35a, { rim: 0 }), r = rng(3);
  [[-45, -75, 34, 11], [30, -90, 45, 15], [70, -60, 30, 9], [-85, -50, 34, 10]].forEach(([x, z, rr, h]) => hillBake({ r: rr, h, color: 0xffffff, top: 0xffffff, squash: 0.6 }).build({ parent: S.scene, pos: [x, -0.4, z], mat: duneMat, cast: false }));
  const lawn = mesh(geo.circle(15, 48), toon(0x7ccc5e, { rim: 0, transparent: true, opacity: 0, polygonOffset: 2 }), { parent: S.scene, rot: [-PI / 2, 0, 0], pos: [0, 0.012, -3], cast: false }); lawn.renderOrder = -1;
  const rows = [], sprays = [];
  [-1.3, -2.6, -3.9, -5.2, -6.5].forEach((z, i) => { const g = group({ parent: S.scene, pos: [0, 0, z] }), b = B(); b.rbox(9, 0.09, 0.62, 0.04, 0x8a5636, { pos: [0, 0.02, 0] }); b.build({ parent: g });
    const crops = [];
    for (let j = 0; j < 14; j++) { const c = B(), x = -4.15 + j * 0.64; if (i % 3 === 0) { c.use(bushBake(j + 1, { berries: true }), { scale: 0.42 }); } else if (i % 3 === 1) { for (let k = 0; k < 5; k++) c.sph(0.11, k % 2 ? 0x58c070 : 0x3fae6a, { pos: [Math.cos(k * 1.3) * 0.09, 0.13 + (k % 3) * 0.04, Math.sin(k * 1.3) * 0.09], scale: [0.75, 1.3, 0.75] }); c.sph(0.08, C.orange, { pos: [0.02, 0.07, 0.12] }); } else { c.cyl(0.018, 0.024, 0.5, 0x4fae5a, { pos: [0, 0.27, 0] }).sph(0.13, C.yellow, { pos: [0, 0.55, 0.03], scale: [1, 1, 0.45] }).sph(0.055, 0x7a4a2e, { pos: [0, 0.55, 0.09] }); }
      crops.push(c.build({ parent: g, pos: [x + r.range(-0.05, 0.05), 0.05, 0] })); }
    rows.push({ g, crops }); });
  const orchard = [[-7.5, -5, 1], [-6, -8.5, 1.1], [-2.5, -9.2, 0.9], [1.5, -9.5, 1.05], [5.8, -8.2, 0.95], [7.6, -4.6, 1.1]].map(([x, z, s], i) => ({ s, t: treeBake('fruit', i + 2, { fruit: i % 2 ? C.orange : C.red }).build({ parent: S.scene, pos: [x, -0.05, z] }) }));
  [[-2.2, -1.95], [2.4, -3.25], [-0.4, -5.85]].forEach(([x, z], i) => { const g = group({ parent: S.scene, pos: [x, 0, z] }); B().cyl(0.03, 0.045, 0.45, C.steel, { pos: [0, 0.22, 0] }).sph(0.07, C.red, { pos: [0, 0.47, 0] }).build({ parent: g });
    const drops = []; for (let k = 0; k < 20; k++) drops.push(mesh(geo.sphere(0.022, 6, 4), emis(0xdff6ff), { parent: g, cast: false }));
    sprays.push({ g, drops, i }); });
  const sb = B(), H = H0(R); [[-4.6, 0.2, 1], [5.2, -1.6, 0.8], [-9, -9, 1.3], [10, -10, 1.1], [4.2, 0.9, 0.45]].forEach(([x, z, s], i) => sb.use(treeBake('cactus', i + 1, {}), { pos: [x, H(x, z), z], scale: s })); for (let i = 0; i < 40; i++) { const x = r.range(-9, 9), z = r.range(-9, 4); if (Math.abs(x) < 5 && z < 0) continue; if (i % 2) sb.use(tuftsBake({ n: 2, area: [0.2, 0.2], seed: i, color: 0xb8924a }), { pos: [x, 0, z] }); else sb.sph(r.range(0.04, 0.1), 0xd89a58, { pos: [x, 0.01, z], scale: [1.3, 0.6, 1] }); }
  sb.use(rockBake(2, { color: 0xc98a5a }), { pos: [3.8, 0, -0.2] }).use(rockBake(8, { color: 0xc98a5a }), { pos: [-6, 0, -2], scale: 1.6 }); sb.build({ parent: S.scene });
  let g = clamp(o.garden ?? 0);
  R.setGarden = (v) => { g = clamp(v); lawn.material.uniforms.uOpacity.value = smooth(g * 1.25); lawn.visible = g > 0.001; duneMat.color.set(mixHex(0xe9a35a, 0x6cbc60, smooth((g - 0.3) / 0.7)));
    rows.forEach((row, i) => { const a = clamp((g - i * 0.09) / 0.25); row.g.visible = a > 0; row.g.scale.x = Math.max(0.001, ease.outCubic(a)); row.crops.forEach((c, j) => { const u = clamp((g - 0.12 - i * 0.09 - j * 0.008) / 0.3); c.visible = u > 0; c.scale.setScalar(Math.max(0.001, ease.outBack(u))); }); });
    orchard.forEach((q, i) => { const u = clamp((g - 0.4 - i * 0.05) / 0.3); q.t.visible = u > 0; q.t.scale.setScalar(Math.max(0.001, ease.outBack(u) * q.s)); });
    sprays.forEach((q) => { q.g.visible = g > 0.45 + q.i * 0.08; }); };
  R.anims.push((t) => sprays.forEach((q) => q.drops.forEach((d, k) => { const u = (t * 0.9 + k / 20) % 1, a = k % 2 * PI + t * 1.4 + q.i, rr = u * 0.95; d.position.set(Math.cos(a - u * 0.6) * rr, 0.47 + 1.7 * u * (1 - u) - 0.3 * u, Math.sin(a - u * 0.6) * rr); })));
  R.setGarden(g); R.update(0);
  Object.assign(R.anchors, { gardener: [0, 0, 0], cactus: [4.2, 0.6, 0.9] });
  R.cams = { wide: C_([0, 2.6, 6.8], [0, 0.5, -2.6], 36), low: C_([0.6, 1.1, 4.2], [0, 0.7, -2], 34), top: C_([0, 6.5, 6.5], [0, 0, -3.5], 36) };
  return R;
}
/** golden prehistoric savanna, big setting sun. Run lane along X at z = 0. */
export function savanna(S, o = {}) {
  const R = set_(S, { time: 'sunset', color: 0xf0b650, color2: 0xd99a3c, hills: 0.35, flat: 20, clouds: 3, cloudAt: [-30, 44, -140], size: 8, look: { skyTop: 0x8a5ac8, skyBottom: 0xffa850, horizon: 0xffd870, horizonAmt: 0.85, lightCol: 0xffd498, shadeCol: 0xa076c0, groundCol: 0xe0a880, fogNear: 45, fogFar: 260, fogCol: 0xffbc68 }, sun: { az: 7, el: 5, size: 30, color: 0xffe68a, glow: 0xff8a3a }, light: [0.6, 0.45, 0.45] });
  grove(S, R, [[-6.2, -5, 1.25], [7.4, -7.5, 1.1], [-13, -17, 1.4], [3, -26, 1.2], [16, -20, 1.5], [-28, -40, 1.8], [30, -45, 1.7]], 'acacia');
  const b = B(), r = rng(8);
  for (let i = 0; i < 110; i++) { const x = r.range(-13, 13), z = r.range(-12, 4); if (Math.abs(z) < 0.9 || (z > 1.5 && Math.abs(x) < 2)) continue; b.use(tuftsBake({ n: 3, area: [0.3, 0.3], seed: i, color: 0xd9a63e, s: r.range(1, 2) }), { pos: [x, 0, z] }); }
  [[-4.4, -2.6, 1.5], [-3.6, -2.2, 0.8], [5.6, -3.4, 2.2], [9, 0, 1.2], [-11, -8, 3]].forEach(([x, z, s], i) => b.use(rockBake(i + 2, { color: 0xc4885a }), { pos: [x, 0, z], scale: s })); b.build({ parent: S.scene });
  hills_(S, [[-60, -130, 40, 9, 0xb46a58], [65, -140, 34, 14, 0xa45c58, 0.5], [20, -170, 60, 8, 0xc47a58]]);
  Object.assign(R.anchors, { runStart: [-4.5, 0, 0], center: [0, 0, 0], runEnd: [4.5, 0, 0] });
  R.cams = { wide: C_([0, 1.5, 6.8], [0, 1.15, -1], 36), run: C_([0, 0.9, 4.6], [0, 0.75, 0], 34) };
  return R;
}
/** road winding over green hills, fork + signpost. o: { time: 'day'|'sunset'|..., signs: [...], finish: 'finish'|false, sub } → { pointAt(u) → [x,y,z] } */
export function countryRoad(S, o = {}) {
  const R = set_(S, { time: o.time ?? 'day', color: 0x7ed05e, color2: 0xa6d85c, hills: 1.5, flat: 11, clouds: 8 });
  const H = H0(R), pts = [[0.2, 10], [0, 4], [0.1, 0], [0.6, -4], [-0.6, -9], [-3.4, -15], [-2, -23], [3, -31], [2, -42], [-1, -60]];
  R.road = path({ parent: S.scene, pts, w: 1.9, heightAt: H, color: 0xf2d39c });
  path({ parent: S.scene, pts: [[0.7, -4.6], [2.6, -7.4], [6, -10], [12, -11.5], [22, -12]], w: 1.2, heightAt: H, color: 0xe6c690 });
  const line = R.road.line, i0 = line.findIndex((p) => p[1] <= 3);
  R.pointAt = (u) => { const k = i0 + clamp(u) * (line.length - 1 - i0), i = Math.min(line.length - 2, Math.floor(k)), f = k - i, x = lerp(line[i][0], line[i + 1][0], f), z = lerp(line[i][1], line[i + 1][1], f); return [x, H(x, z) + 0.025, z]; };
  R.sign = signpost({ parent: S.scene, text: o.signs ?? ['← nowhere · 42 km', 'somewhere →'], w: 1.45, pos: [1.9, 0, -3.3], rot: [0, -0.15, 0] });
  if (o.finish) { R.arch = finishArch({ parent: S.scene, text: o.finish === true ? 'finish' : o.finish, sub: o.sub, w: 2.8, pos: [0.3, H(0.3, -6.5), -6.8], rot: [0, -0.05, 0] }); R.anchors.arch = [0.3, 0, -6.8]; }
  const b = B(); b.use(fenceBake({ pts: [[-2.0, 4], [-1.8, 0], [-1.4, -4], [-2.6, -8.5]] }), {}).use(flowersBake({ n: 40, area: [2, 6], seed: 3 }), { pos: [-3.2, 0, -1] }).use(flowersBake({ n: 30, area: [2.4, 4], seed: 8 }), { pos: [3.6, 0, -0.5] }).use(tuftsBake({ n: 90, area: [18, 14], seed: 4, hole: 2.4 }), { pos: [0, 0, -3] }).use(bushBake(4, {}), { pos: [-3.6, 0, -4.4] }).use(rockBake(5), { pos: [3.4, 0, -4.6] }); b.build({ parent: S.scene });
  grove(S, R, [[-6, -6, 1.1], [6.5, -5, 1.2], [8, -15, 1.0], [-10, -17, 1.3], [5, -23, 1.1], [-8, -31, 1.4], [11, -34, 1.2], [-15, -10, 1], [14, -18, 1.3], ...belt(18, -52, -36, 45, 21, { gap: 6 })]);
  hills_(S, [[-48, -90, 42, 13, 0x66bc66], [42, -100, 50, 17, 0x52a874], [0, -150, 60, 12, 0x5a9a9a]]);
  mountain({ parent: S.scene, pos: [-55, -1, -180], r: 45, h: 36, color: 0x8a9ad8 }); mountain({ parent: S.scene, pos: [48, -1, -200], r: 55, h: 44, color: 0x8a94d0, seed: 4 });
  for (let i = 0; i < 6; i++) R.anchors['road' + i] = R.pointAt(i / 8);
  R.anchors.fork = [0.7, 0, -4.4]; R.anchors.sign = [1.9, 0, -3.3];
  R.cams = { wide: C_([0, 2.0, 6.4], [0, 1.0, -4], 38), fork: C_([0.2, 1.4, 2.6], [1.1, 1.0, -3.4], 36), low: C_([0.4, 0.8, 4.4], [0, 1.0, -4], 36), high: C_([0, 5, 9], [0, 0, -9], 38) };
  return R;
}
function cobbleTex() {
  return once('cobble', () => canvasTex(512, 512, (c) => { c.fillStyle = '#a89886'; c.fillRect(0, 0, 512, 512); for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) { const x = i * 64 + (j % 2) * 32 - 32, y = j * 64; c.fillStyle = ['#d8c8ac', '#cdbb9e', '#e0d2b8', '#c6b498'][Math.floor(hash(i * 7 + j * 13) * 4)]; for (const ox of [0, i === 0 ? 512 : -9999]) { c.beginPath(); c.roundRect(x + ox + 4, y + 4, 57, 56, 18); c.fill(); } } }, { repeat: true }));
}
function houseBake(o) {
  const { w = 2.25, h = 2.5, wall, roof, seed = 1 } = o, b = B(), d = 1.5, T = 0x6a3f2a, f = d / 2 + 0.02;
  b.rbox(w, h, d, 0.05, wall, { pos: [0, h / 2, 0] }).rbox(w + 0.06, 0.22, d + 0.06, 0.04, 0x9a93ac, { pos: [0, 0.11, 0] });
  for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) b.rbox(0.11, h, 0.08, 0.025, T, { pos: [x, h / 2, f] });
  for (const y of [1.42, h - 0.05]) b.rbox(w, 0.11, 0.09, 0.025, T, { pos: [0, y, f] });
  for (const s of [-1, 1]) b.rbox(0.08, 1.15, 0.05, 0.02, T, { pos: [s * w * 0.36, 1.98, f], rot: [0, 0, s * 0.6] });
  b.add(extrudeGeo([[-w / 2, 0], [w / 2, 0], [0, 1.0]], d), wall, { pos: [0, h, 0] });
  const ang = Math.atan2(1.0, w / 2), L = Math.hypot(1.0, w / 2) + 0.22;
  for (const s of [-1, 1]) b.rbox(L, 0.15, d + 0.3, 0.05, roof, { pos: [s * (w / 4 + 0.06), h + 0.54, 0], rot: [0, 0, -s * ang] });
  b.rbox(0.3, 0.8, 0.3, 0.05, 0xa4584a, { pos: [w * 0.27, h + 0.8, -0.2] });
  b.rbox(0.66, 1.18, 0.08, 0.04, T, { pos: [-w * 0.22, 0.6, f] }).rbox(0.52, 1.06, 0.05, 0.03, 0x9a6240, { pos: [-w * 0.22, 0.56, f + 0.04] }).sph(0.04, C.gold, { pos: [-w * 0.22 + 0.17, 0.58, f + 0.09] });
  for (const [x, y, ww, hh] of [[w * 0.22, 0.82, 0.72, 0.56], [0, 1.98, 0.6, 0.6]]) b.rbox(ww + 0.12, hh + 0.12, 0.06, 0.03, T, { pos: [x, y, f] }).box(ww, hh, 0.02, 0xffdf8c, { pos: [x, y, f + 0.035], k: 'f' }).box(0.035, hh, 0.02, T, { pos: [x, y, f + 0.05] }).box(ww, 0.035, 0.02, T, { pos: [x, y, f + 0.05] });
  b.use(flowersBake({ n: 8, area: [0.6, 0.08], seed, s: 0.7 }), { pos: [w * 0.22, 0.46, f + 0.1] }).rbox(0.78, 0.1, 0.15, 0.03, 0x9a6240, { pos: [w * 0.22, 0.47, f + 0.08] });
  return b;
}
/** medieval village street, 3 shops with hanging signs. o: { signs: ['baker','miller','smith'] } → { setSigns(list), light(i, amount 0..1) } */
export function village(S, o = {}) {
  const tex = cobbleTex().tex;
  const R = set_(S, { time: o.time ?? 'day', color: 0xffffff, color2: 0xf4ece4, map: tex, uv: 1.8, hills: 0, clouds: 5, size: 7 });
  const names = o.signs ?? ['baker', 'miller', 'smith'], walls = [0xffe2b0, 0xf4f0e2, 0xd8e4f4], roofs = [0xc4554a, 0x5a7ab8, 0x6a8a5a], signs = [], glows = [];
  [-2.6, 0, 2.6].forEach((x, i) => { houseBake({ wall: walls[i], roof: roofs[i], h: [2.5, 2.75, 2.45][i], seed: i + 1 }).build({ parent: S.scene, pos: [x, 0, -2.3] });
    const g = group({ parent: S.scene, pos: [x + 0.25, 1.78, -1.12] }); B().cyl(0.022, 0.022, 0.95, C.charcoal, { pos: [0, 0, -0.04], rot: [0, 0, PI / 2] }).cyl(0.02, 0.02, 0.4, C.charcoal, { pos: [-0.45, 0, -0.22], rot: [PI / 2, 0, 0] }).cyl(0.012, 0.012, 0.14, C.charcoal, { pos: [-0.3, -0.07, -0.04] }).cyl(0.012, 0.012, 0.14, C.charcoal, { pos: [0.3, -0.07, -0.04] }).rbox(0.96, 0.46, 0.07, 0.035, 0x6a3f2a, { pos: [0, -0.35, -0.045] }).build({ parent: g });
    signs.push(textPanel({ parent: g, w: 0.88, h: 0.38, text: names[i], bg: '#f4d7a6', fg: '#4a2a18', pos: [0, -0.35, 0.0] }));
    glows.push(glow(0xffd166, 1.9, 0, { parent: g, pos: [0, -0.35, 0.15] }));
    R.anchors['shop' + i] = [x, 0, -0.9]; R.anchors['sign' + i] = [x + 0.25, 1.43, -1.1]; });
  R.setSigns = (list) => list.forEach((s, i) => signs[i] && signs[i].set(s));
  R.light = (i, a) => { glows[i].material.opacity = 0.6 * clamp(a); };
  R.well = well({ parent: S.scene, pos: [3.3, 0, 0.1] });
  const b = B(); houseBake({ wall: 0xf4d0c0, roof: 0x8a5a8a, h: 2.3 }).it.forEach((i) => b.it.push(i));
  b.build({ parent: S.scene, pos: [-5.4, 0, -1.4], rot: [0, 0.65, 0] }); houseBake({ wall: 0xe0ecd0, roof: 0xb8704a, h: 2.6, seed: 5 }).build({ parent: S.scene, pos: [5.5, 0, -1.6], rot: [0, -0.65, 0] });
  const p = B(); for (const [x, z, s] of [[-3.9, -0.9, 1], [1.2, -1.3, 0.8]]) p.lathe([[0.0001, 0], [0.2, 0], [0.26, 0.22], [0.2, 0.44], [0.0001, 0.44]], WOOD, { pos: [x, 0, z], scale: s }).torus(0.235, 0.02, C.charcoal, { pos: [x, 0.12 * s, z], rot: [PI / 2, 0, 0], scale: s });
  for (const [x, y, k] of [[-0.82, 0, 1], [-0.42, 0, 0.85]]) p.lathe([[0.0001, 0], [0.17, 0], [0.2, 0.14], [0.15, 0.3], [0.05, 0.37], [0.09, 0.45], [0.0001, 0.44]], 0xd8b98a, { pos: [x, y, -1.3], scale: k }).torus(0.055, 0.016, 0x8a5a3a, { pos: [x, y + 0.37 * k, -1.3], rot: [PI / 2, 0, 0], scale: k });
  p.build({ parent: S.scene });
  grove(S, R, belt(14, -16, -8, 22, 6));
  hills_(S, [[-40, -80, 45, 15, 0x66bc66], [35, -90, 50, 19, 0x52a874]]);
  Object.assign(R.anchors, { center: [0, 0, 0.2], well: [3.3, 0, 0.1] });
  R.cams = { wide: C_([0, 1.9, 6.2], [0, 1.35, -1.6], 36), signs: C_([0, 1.55, 4.3], [0.2, 1.5, -1.4], 34), street: C_([-3.6, 1.5, 3.6], [0.3, 1.1, -1.4], 36) };
  return R;
}
const flatRect = (b, w, d, col, x, z, y = 0.015, yaw = 0) => b.box(w, 0.004, d, col, { pos: [x, y, z], rot: [0, yaw, 0], k: 'd' });
/** tennis court (net across the middle, players at x = ±3). o: { time, rows: [['bot a','40'],['bot b','40']], bleachers: true } → { scoreboard, seats } */
export function tennisCourt(S, o = {}) {
  const R = set_(S, { time: o.time ?? 'day', color: 0x5fbf6a, hills: 1, flat: 18, clouds: 6, size: 7 });
  const b = B(); flatRect(b, 9.6, 5.4, 0x2f8f78, 0, 0, 0.008); flatRect(b, 8, 4, 0xe0764e, 0, 0, 0.014);
  for (const z of [-2, -1.55, 1.55, 2]) flatRect(b, 8, 0.05, 0xfbf7ef, 0, z, 0.02); for (const x of [-4, -1.9, 1.9, 4]) flatRect(b, 0.05, Math.abs(x) > 3 ? 4 : 3.1, 0xfbf7ef, x, 0, 0.02); flatRect(b, 3.8, 0.05, 0xfbf7ef, 0, 0, 0.02);
  b.build({ parent: S.scene });
  R.net = tennisNet({ parent: S.scene, w: 4.5, rot: [0, PI / 2, 0] });
  R.umpire = umpireChair({ parent: S.scene, pos: [0, 0, -2.95] }); R.anchors.umpire = R.umpire.anchor('sit');
  R.scoreboard = scoreboard({ parent: S.scene, pos: [-2.7, 0, -3.5], rows: o.rows, draw: o.draw, rot: [0, 0.12, 0] }); R.add(R.scoreboard);
  if (o.bleachers !== false) { R.bleachers = bleachers({ parent: S.scene, pos: [2.9, 0, -3.4], w: 3, rows: 3 }); R.seats = R.bleachers.seats.map((_, i) => R.bleachers.anchor('seat' + i)); }
  const f = B(); f.use(fenceBake({ pts: [[-10, -5.6], [10, -5.6]], h: 0.9, color: 0x2f7a62 }), {}); for (let i = 0; i < 9; i++) f.use(bushBake(i, {}), { pos: [-9 + i * 2.25, 0, -6.4], scale: 1.3 }); f.build({ parent: S.scene });
  grove(S, R, belt(20, -16, -9, 26, 14));
  hills_(S, [[-40, -85, 45, 14, 0x66bc66], [42, -95, 50, 18, 0x52a874]]);
  Object.assign(R.anchors, { playerL: [-3.2, 0, 0], playerR: [3.2, 0, 0], net: [0, 0.55, 0] });
  R.cams = { wide: C_([0, 3.0, 8.4], [0, 0.6, -1], 36), side: C_([0, 1.2, 7.0], [0, 0.85, 0], 34), stands: C_([1.4, 1.5, 1.8], [2.9, 0.9, -3.6], 36) };
  return R;
}
/** scruffy kids' football pitch, goals at x = ±3.6. o: { time } → { ball, anchors } */
export function footballPitch(S, o = {}) {
  const paint = (x, z, y, c) => { const n = noise2(x * 0.5, z * 0.5, 9); if (n > 0.62 && Math.hypot(x * 0.7, z) < 6) c.lerp(_cb.set(0xc4a066), clamp((n - 0.62) * 4)); };
  const R = set_(S, { time: o.time ?? 'day', color: 0x72c85c, color2: 0x8ccc58, hills: 1, flat: 12, paint, clouds: 7, size: 7 });
  const wob = (a, b, seed) => { const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([lerp(a[0], b[0], u) + noise1(i * 0.8, seed) * 0.11, lerp(a[1], b[1], u) + noise1(i * 0.8, seed + 7) * 0.11]); } return pts; };
  const circ = Array.from({ length: 18 }, (_, i) => [Math.cos(i / 18 * TAU) * (0.95 + noise1(i, 3) * 0.08), Math.sin(i / 18 * TAU) * (0.95 + noise1(i, 4) * 0.08)]);
  [wob([-3.8, -2.6], [3.8, -2.4], 1), wob([-3.8, 2.4], [3.8, 2.6], 2), wob([-3.8, -2.6], [-3.8, 2.4], 3), wob([3.8, -2.4], [3.8, 2.6], 4), wob([0, -2.5], [0.1, 2.5], 5), [...circ, circ[0]]].forEach((pts) => path({ parent: S.scene, pts, w: 0.07, color: 0xf6f4e4, edge: false }));
  R.goals = [-1, 1].map((s) => goal({ parent: S.scene, pos: [s * 3.85, 0, 0], rot: [0, -s * PI / 2, 0] }));
  R.ball = group({ parent: S.scene, pos: [0.4, 0.13, 0.3] }); const bl = B(); bl.sph(0.13, 0xfbf7ef, { ws: 20, hs: 14 }); for (const [x, y, z] of [[0, 1, 0], [0, -1, 0], [0.89, 0.45, 0], [-0.89, 0.45, 0], [0.28, 0.45, 0.85], [-0.72, -0.45, 0.53], [0.72, -0.45, 0.53], [0.28, 0.45, -0.85], [-0.28, -0.45, -0.85]]) bl.sph(0.045, 0x2a2d45, { pos: [x * 0.105, y * 0.105, z * 0.105], ws: 8, hs: 6 }); bl.build({ parent: R.ball });
  const b = B(); b.use(flowersBake({ n: 26, area: [1.8, 1], seed: 6 }), { pos: [-2.6, 0, 3.0] }).use(tuftsBake({ n: 100, area: [16, 11], seed: 9, hole: 4.2 }), {}).use(fenceBake({ pts: [[-7, -4.2], [-2, -4.6], [3, -4.3], [7.5, -4.8]], h: 0.55 }), {}).use(bushBake(3, {}), { pos: [-5.4, 0, -3.2] }).use(logBake({}), { pos: [2.2, 0, -3.3], rot: [0, 0.2, 0] });
  b.build({ parent: S.scene });
  grove(S, R, [[-7, -6, 1.2], [6.8, -5.8, 1.0], ...belt(10, -16, -9, 24, 18)]);
  hills_(S, [[-8, -44, 22, 10, 0x6cc25e], [22, -60, 30, 12, 0x58ac6c], [-45, -80, 45, 16, 0x52a874]]);
  grove(S, R, [[-10, -34, 1.8], [-5, -36, 1.4]]);
  Object.assign(R.anchors, { center: [0, 0, 0], ball: [0.4, 0.13, 0.3], goalL: [-3.5, 0, 0], goalR: [3.5, 0, 0], sideline: [1.5, 0, -3.0], flowers: [-2.6, 0, 3.0] });
  R.cams = { wide: C_([0, 3.1, 8.0], [0, 0.45, -0.8], 36), low: C_([1.2, 1.1, 5.6], [0, 0.7, 0], 34), goal: C_([-1, 1.3, 4], [-3.5, 0.6, 0], 34) };
  return R;
}
/** zoo enclosure from the visitor side. o: { habitat: 'human'|'panda', title, sub } → { setPlaque(title, sub), tyre } */
export function zoo(S, o = {}) {
  const panda = o.habitat === 'panda';
  const R = set_(S, { time: o.time ?? 'day', color: 0xdcc79c, color2: 0xcfb688, hills: 0, clouds: 5, size: 6 });
  const b = B(), r = rng(5);
  b.disc(3.2, panda ? 0x74c866 : 0x9ccc6a, { pos: [0, 0.012, -1.7], k: 'd', scale: [3.2 * 1.05, 3.2 * 0.68, 1] });
  for (let i = 0; i < 11; i++) { const x = -4 + i * 0.8, hh = r.range(1.3, 2.3) * (Math.abs(x) > 2.5 ? 1.15 : 1); b.rbox(1.25, hh, 0.9, 0.38, [0x9c8878, 0xc4ae94], { pos: [x, hh / 2 - 0.1, -3.9 + r.range(-0.25, 0.25) + x * x * 0.03], rot: [r.range(-0.08, 0.08), r.range(-0.4, 0.4), r.range(-0.1, 0.1)] }); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.rbox(0.6, r.range(0.8, 1.3), 0.95, 0.24, [0x9c8878, 0xc4ae94], { pos: [s * 3.95, 0.45, -3.0 + i * 0.85], rot: [0, r.range(-0.3, 0.3), 0] });
  b.use(tuftsBake({ n: 40, area: [6, 2.6], seed: 2 }), { pos: [0, 0, -1.9] }); b.build({ parent: S.scene });
  R.pool = water({ parent: S.scene, r: 0.75, pos: [1.9, 0, -0.9], y: 0.035, scale: [1.2, 1, 0.8] }); R.add(R.pool);
  R.tyre = R.add(tyreSwing({ parent: S.scene, pos: [2.5, 0, -2.6], rot: [0, -0.2, 0] }));
  R.ledge = rockLedge({ parent: S.scene, pos: [-1.2, 0, -1.6], rot: [0, 0.2, 0] }); R.anchors.sit = R.ledge.anchor('sit');
  if (panda) grove(S, R, [[-3.0, -2.6, 0.9], [-2.6, -3.0, 1.0], [0.5, -2.9, 0.8], [3.3, -1.6, 0.75]], 'bamboo');
  else { const t = B(); t.rbox(1.05, 0.66, 0.2, 0.09, [0x7a6c68, 0x9a8c84], { pos: [0, 0.72, 0] }).rbox(0.86, 0.5, 0.02, 0.01, 0x3a3a48, { pos: [0, 0.72, 0.11] }).rbox(0.7, 0.4, 0.4, 0.14, 0xb9a58e, { pos: [0, 0.2, 0] }); R.tvRock = t.build({ parent: S.scene, pos: [0.65, 0, -2.3], rot: [0, -0.3, 0] }); R.anchors.tv = [0.65, 0.72, -2.2]; grove(S, R, [[-3.0, -2.7, 0.62], [3.4, -1.4, 0.5]], 'palm'); }
  R.glass = [-2.25, -0.75, 0.75, 2.25].map((x) => glassPanel({ parent: S.scene, pos: [x, 0, 0.3] }));
  for (const s of [-1, 1]) glassPanel({ parent: S.scene, w: 1.2, pos: [s * 3.55, 0, -0.02], rot: [0, -s * 0.55, 0] });
  const v = B(); for (let i = 0; i <= 6; i++) v.cyl(0.035, 0.045, 0.5, 0x2f7a62, { pos: [-3.3 + i * 1.1, 0.25, 1.0] }).sph(0.055, C.gold, { pos: [-3.3 + i * 1.1, 0.52, 1.0] }); v.cyl(0.028, 0.028, 6.6, 0x2f7a62, { pos: [0, 0.44, 1.0], rot: [0, 0, PI / 2] }); v.build({ parent: S.scene });
  const st = group({ parent: S.scene, pos: [2.3, 0, 1.35], rot: [0, -0.22, 0] }); B().cyl(0.04, 0.05, 0.55, C.charcoal, { pos: [0, 0.27, -0.03] }).rbox(1.08, 0.5, 0.06, 0.025, 0x2f7a62, { pos: [0, 0.7, -0.035], rot: [-0.18, 0, 0] }).build({ parent: st });
  const title = o.title ?? (panda ? 'giant panda' : 'human\n(homo sofa-iens)'), sub = o.sub ?? (panda ? 'diet: bamboo · opinions: not asked' : 'diet: snacks · status: comfortable');
  const pl = textPanel({ parent: st, w: 1.0, h: 0.43, text: title, sub, bg: '#fff6e6', fg: '#234a3a', pos: [0, 0.701, 0.002], rot: [-0.18, 0, 0] }); R.setPlaque = (a, s) => pl.set(a, s ?? sub);
  grove(S, R, [[-6.5, -4.5, 1.1], [6.5, -4.2, 1.2], ...belt(16, -13, -7, 20, 23)]);
  hills_(S, [[-40, -80, 45, 14, 0x66bc66], [35, -90, 50, 18, 0x52a874]]);
  Object.assign(R.anchors, { inside: [0, 0, -1.0], insideR: [1.2, 0, -1.4], visitorL: [-1.8, 0, 1.8], visitorC: [0, 0, 1.9], visitorR: [1.3, 0, 1.8], plaque: [2.3, 0.7, 1.35], pool: [1.9, 0, -0.9] });
  R.cams = { wide: C_([0, 2.1, 6.8], [0, 0.7, -0.9], 36), inside: C_([-0.3, 1.35, 3.2], [-0.5, 0.65, -1.6], 34), plaque: C_([1.7, 1.2, 3.8], [1.6, 0.7, 0], 32) };
  return R;
}
/** grassy hilltop over a valley. o: { time: 'dawn'|'day'|'sunset'|'night'|..., bench: false, tree: true } */
export function hilltop(S, o = {}) {
  const time = o.time ?? 'dawn', night = time === 'night' || time === 'dusk';
  const top = (x, z) => { const k = smooth((Math.hypot(x * 0.55, z + 0.3) - 2.6) / 7); return -7 * k + smooth((-z - 40) / 40) * 1.5 * (1 + Math.sin(x * 0.07)); };
  const R = set_(S, { time, color: 0x74c862, color2: 0x9cd05e, height: top, size: 6, clouds: night ? 3 : 6, cloudAt: [0, 14, -120], sun: time === 'dawn' || time === 'sunset' ? { az: 9, el: 2.5, size: 18 } : undefined, moon: night ? { az: 16, el: 10, size: 20 } : undefined });
  const dk = (c) => (night ? mixHex(c, 0x27306a, 0.5) : time === 'day' ? c : mixHex(c, 0x8a6aa8, 0.3));
  const b = B(), r = rng(31);
  [[-22, -34, 16, 6], [18, -42, 20, 8], [-6, -60, 24, 9], [40, -70, 30, 14], [-48, -75, 34, 17], [8, -100, 40, 10]].forEach(([x, z, rr, h], i) => b.use(hillBake({ r: rr, h, color: dk([0x6cc25e, 0x58ac6c, 0x52a080][i % 3]) }), { pos: [x, -7.5, z] }));
  for (let i = 0; i < 70; i++) { const x = r.range(-35, 35), z = r.range(-45, -13); b.use(treeBake(i % 3 ? 'round' : 'pine', i, night ? { color: 0x35607a, color2: 0x1c3458 } : {}), { pos: [x, top(x, z) - 0.2, z], scale: r.range(0.5, 0.9), k: 'far' }); }
  if (night) for (let i = 0; i < 26; i++) b.sph(0.16, 0xffd873, { pos: [r.range(-16, 16), -6.4, r.range(-38, -18)], k: 'e', ws: 6, hs: 4 });
  b.build({ parent: S.scene });
  mountain({ parent: S.scene, pos: [-60, -10, -170], r: 55, h: 40, color: dk(0x8a94d8) }); mountain({ parent: S.scene, pos: [62, -10, -190], r: 60, h: 48, color: dk(0x8088c8), seed: 5 });
  const n = B(); n.use(flowersBake({ n: 24, area: [2.4, 1.2], seed: 14, s: 0.9 }), { pos: [2.2, 0, 0.1] }).use(tuftsBake({ n: 50, area: [5, 3.4], seed: 12, hole: 1 }), {}).use(rockBake(6), { pos: [2.1, 0, -1.0] });
  if (o.tree !== false) n.use(treeBake('round', 5, {}), { pos: [-2.9, -0.1, -0.9], scale: 0.85 });
  n.build({ parent: S.scene });
  if (o.bench) { R.bench = parkBench({ parent: S.scene, pos: [0, 0, -0.7] }); R.anchors.sit = R.bench.anchor('sit'); } else R.anchors.sit = [0, 0.3, -0.6];
  Object.assign(R.anchors, { stand: [0, 0, -0.3], standL: [-0.6, 0, -0.3], standR: [0.6, 0, -0.3] });
  R.cams = { wide: C_([0, 1.5, 5.6], [0, 1.05, -1], 36), back: C_([0.6, 1.5, 3.2], [-0.1, 0.9, -2], 36), front: C_([0, 0.7, 3.4], [0, 1.15, -0.6], 38) };
  return R;
}
/** alias: hilltop at sunrise */
export const cliffSunrise = (S, o = {}) => hilltop(S, { time: 'dawn', tree: false, ...o });
/** garden wedding: flower arch, aisle, white chairs, bunting. o: { time } → anchors bride, groom, officiant, seat0..11 */
export function wedding(S, o = {}) {
  const R = set_(S, { time: o.time ?? 'day', color: 0x7ccf68, clouds: 6, size: 6, hills: 1 });
  R.arch = weddingArch({ parent: S.scene, pos: [0, 0, -1.6] });
  const b = B(), r = rng(19); flatRect(b, 0.95, 4.6, 0xfbf1e4, 0, 0.9, 0.012);
  for (let i = 0; i < 70; i++) b.sph(0.03, r.pick([C.pink, 0xffffff, 0xffc9dc]), { pos: [r.range(-0.55, 0.55), 0.025, r.range(-1.2, 3)], scale: [1, 0.3, 1], ws: 6, hs: 4, k: 'n' });
  for (const s of [-1, 1]) { b.use(bushBake(s + 3, {}), { pos: [s * 1.75, 0, -1.7] }).use(flowersBake({ n: 24, area: [1.2, 0.7], seed: s + 8, colors: [0xffffff, C.pink, C.coral] }), { pos: [s * 1.6, 0, -1.2] }); for (const x of [s * 3.2]) b.cyl(0.035, 0.045, 2.5, 0xfbf7ef, { pos: [x, 1.25, -1.9] }); b.use(buntingBake({ from: [s * 1.05, 2.2, -1.65], to: [s * 3.2, 2.45, -1.9], n: 9 }), {}); }
  b.build({ parent: S.scene });
  R.chairs = []; let k = 0;
  for (const z of [0.3, 1.25, 2.2]) for (const x of [-1.75, -1.05, 1.05, 1.75]) { const c = gardenChair({ parent: S.scene, pos: [x, 0, z], rot: [0, PI, 0] }); R.chairs.push(c); R.anchors['seat' + k++] = [x, 0.34, z]; }
  grove(S, R, [[-4.6, -2.6, 1.1, 'blossom'], [4.6, -2.8, 1.15, 'blossom'], [-6.5, -6, 1.2], [6.4, -6.5, 1.3], ...belt(16, -16, -9, 24, 27, { kinds: ['round', 'blossom', 'round'] })]);
  hills_(S, [[-40, -80, 45, 14, 0x66bc66], [35, -90, 50, 18, 0x52a874]]);
  Object.assign(R.anchors, { bride: [-0.55, 0, -1.25], groom: [0.55, 0, -1.25], officiant: [0, 0, -2.0], aisle: [0, 0, 1.2] });
  R.cams = { wide: C_([0.0, 2.3, 6.6], [0, 0.95, -0.9], 36), couple: C_([0, 1.25, 2.6], [0, 0.95, -1.4], 34), guests: C_([1.4, 1.5, -3.4], [0, 0.55, 1.2], 38) };
  return R;
}

// ───────────────────────── space ─────────────────────────
// stylised original continents as [lon, lat] outlines
const LAND = [
  [[-166, 66], [-135, 71], [-95, 73], [-78, 66], [-95, 60], [-80, 55], [-60, 58], [-55, 49], [-72, 42], [-80, 31], [-82, 25], [-90, 30], [-98, 26], [-95, 18], [-87, 16], [-82, 9], [-94, 16], [-106, 22], [-117, 32], [-125, 43], [-133, 56], [-152, 59]],
  [[-79, 9], [-62, 11], [-50, 1], [-35, -6], [-40, -22], [-52, -34], [-65, -42], [-70, -55], [-75, -45], [-71, -20], [-81, -6]],
  [[-52, 82], [-22, 81], [-22, 70], [-42, 60], [-52, 68], [-68, 78]],
  [[-17, 15], [-13, 27], [-6, 35], [10, 37], [20, 31], [32, 31], [37, 20], [43, 12], [51, 11], [40, -3], [41, -16], [33, -27], [27, -34], [18, -34], [12, -17], [14, -5], [9, 4], [-8, 5]],
  [[-9, 37], [-9, 43], [-1, 46], [-4, 49], [8, 55], [5, 61], [16, 69], [30, 71], [45, 67], [70, 73], [105, 77], [140, 73], [178, 68], [178, 63], [160, 59], [156, 51], [142, 54], [131, 42], [122, 39], [122, 28], [108, 19], [109, 11], [103, 2], [98, 9], [94, 17], [87, 22], [80, 9], [72, 20], [66, 25], [57, 25], [59, 22], [52, 16], [43, 13], [34, 28], [35, 36], [27, 37], [23, 37], [19, 42], [13, 45], [16, 38], [8, 44], [0, 39], [-5, 36]],
  [[114, -22], [122, -17], [131, -12], [137, -16], [142, -11], [146, -19], [153, -27], [149, -37], [140, -38], [131, -32], [115, -34]],
  [[44, -13], [50, -16], [47, -25], [43, -22]], [[131, 33], [141, 36], [142, 44], [137, 37]], [[-6, 50], [1, 51], [-2, 56], [-5, 58]], [[96, 5], [118, 2], [116, -4], [106, -7]], [[132, -2], [150, -7], [141, -9]],
];
function earthTex() {
  return once('earthTex', () => canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#2f7fe0'; c.fillRect(0, 0, w, h);
    const px = (lon) => (lon / 360 + 0.25) * w, py = (lat) => (0.5 - lat / 180) * h;
    const poly = (p, ox) => { const P = p.map(([a, b]) => [px(a) + ox, py(b)]), n = P.length, mid = (i) => [(P[i][0] + P[(i + 1) % n][0]) / 2, (P[i][1] + P[(i + 1) % n][1]) / 2]; c.beginPath(); c.moveTo(...mid(n - 1)); for (let i = 0; i < n; i++) c.quadraticCurveTo(P[i][0], P[i][1], ...mid(i)); c.closePath(); };
    c.lineJoin = 'round';
    for (const ox of [-w, 0, w]) for (const p of LAND) { poly(p, ox); c.strokeStyle = '#6fc4f4'; c.lineWidth = 14; c.stroke(); c.fillStyle = '#62c862'; c.fill(); }
    c.fillStyle = '#c9cc6c'; for (const [lon, lat, rx, ry] of [[10, 22, 24, 8], [45, 23, 9, 7], [95, 42, 17, 6], [134, -24, 13, 8], [-108, 33, 7, 6]]) { c.beginPath(); c.ellipse(px(lon), py(lat), rx * w / 360, ry * h / 180, 0, 0, TAU); c.fill(); }
    c.fillStyle = '#f4f8ff'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 32) c.lineTo(x, py(-70) + Math.sin(x * 0.0245) * 7 + Math.sin(x * 0.0736) * 4); c.lineTo(w, h); c.fill(); c.fillRect(0, 0, w, py(83));
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const x = hash(i * 5.1) * w, y = py(-55 + hash(i * 3.7) * 110), l = 30 + hash(i) * 60; c.lineWidth = 7 + hash(i * 9) * 9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * 0.5, y - 14, x + l, y + 2); c.stroke(); }
  }, { repeat: true }));
}
let _cities = null;
function cityPoints() {
  if (_cities) return _cities;
  const c = document.createElement('canvas'); c.width = 360; c.height = 180; const x = c.getContext('2d');
  x.fillStyle = '#fff';
  for (const p of LAND) { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a + 180, 90 - b) : x.moveTo(a + 180, 90 - b))); x.fill(); }
  const d = x.getImageData(0, 0, 360, 180).data, out = [];
  for (let i = 0; i < 9000; i++) { const lon = hash(i * 1.37) * 360 - 180, lat = Math.asin(hash(i * 2.91) * 1.85 - 0.9) / DEG; if (d[(Math.floor(90 - lat) * 360 + Math.floor(lon + 180)) * 4 + 3] < 128) continue; const k = noise2(lon * 0.09, lat * 0.09, 4); if (k > 0.45) out.push([lat, lon, 0.7 + (k - 0.45) * 3]); }
  return (_cities = out);
}
/** value 0/1: is this lat/lon inside a smiley drawn face-on over longitude lon0? */
function smileyMask(lat, lon, lon0 = 0, lat0 = 12) {
  const a = lat * DEG, o = (lon - lon0) * DEG, c = lat0 * DEG;
  const x = Math.cos(a) * Math.sin(o), y = Math.cos(c) * Math.sin(a) - Math.sin(c) * Math.cos(a) * Math.cos(o), z = Math.sin(c) * Math.sin(a) + Math.cos(c) * Math.cos(a) * Math.cos(o);
  if (z <= 0) return 0;
  if (Math.hypot((Math.abs(x) - 0.27) / 0.095, (y - 0.26) / 0.2) < 1) return 1;
  const d = Math.hypot(x, y - 0.1); return d > 0.45 && d < 0.6 && y < -0.13 ? 1 : 0;
}
/**
 * Toon Earth, radius r (2). → { root, setSpin(rad), setNight(0..1), setLights(fn(lat,lon)→0..1, {color, cities}), setSmiley(p 0..1, {lon, lat}), smileyPoints, point(lat, lon, alt) → world }
 * lon 0 faces +Z at spin 0; the longitude facing +Z is −spin.
 */
export function earth(o = {}) {
  const r = o.r ?? 2, root = group(), tilt = group({ parent: root, rot: [o.tilt ?? 0.22, 0, 0] }), spin = group({ parent: tilt });
  const day = own(toon(0xffffff, { map: earthTex().tex, rim: 0.9, shade: 0.9 }), { ...NOFOG(), uRimCol: new THREE.Color(0x9fe4ff), uRimAmt: 0.7 });
  mesh(geo.sphere(r, 72, 48), day, { parent: spin, cast: false });
  const lc = canvasTex(1024, 512, null, { dynamic: true, repeat: true }), lm = emis(0xffffff, { map: lc.tex, transparent: true, opacity: 0 });
  const lights = mesh(geo.sphere(r * 1.004, 72, 48), lm, { parent: spin, cast: false }); lights.renderOrder = 2;
  const halo = once('halo', () => canvasTex(512, 512, (c) => { c.clearRect(0, 0, 512, 512); const g = c.createRadialGradient(256, 256, 170, 256, 256, 255); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.08, 'rgba(255,255,255,0.95)'); g.addColorStop(0.3, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 512, 512); }));
  const hm = track(new THREE.SpriteMaterial({ map: halo.tex, color: 0x4fb8ff, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
  const sp = new THREE.Sprite(hm); sp.scale.setScalar(r * 2 * 256 / 179); root.add(sp);
  let fn = null, fnCol = '#63f5e1', cities = 1, key = '';
  const draw = (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const dot = (lat, lon, rad, col) => { const x = ((lon / 360 + 0.25) % 1 + 1) % 1 * w, y = (0.5 - lat / 180) * h, sx = 1 / Math.max(0.2, Math.cos(lat * DEG)); c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rad * sx, rad, 0, 0, TAU); c.fill(); };
    if (cities > 0) { c.globalAlpha = cities; for (const [a, b, k] of cityPoints()) { dot(a, b, 3.4 * k, 'rgba(255,190,90,0.3)'); dot(a, b, 1.5 * k, '#ffe6a0'); } c.globalAlpha = 1; }
    if (fn) for (let i = 0; i < 64; i++) { const lat = -78 + i * 2.5, n = Math.max(1, Math.round(144 * Math.cos(lat * DEG))); for (let j = 0; j < n; j++) { const lon = (j + (i % 2) * 0.5) / n * 360 - 180, v = clamp(fn(lat, lon)); if (v <= 0.01) continue; c.globalAlpha = v; dot(lat, lon, 5.2, fnCol); dot(lat, lon, 1.8, '#ffffff'); } c.globalAlpha = 1; }
  };
  const redraw = (k) => { if (k !== null && k === key) return; key = k; lc.redraw(draw); };
  const api = { root, r, spin };
  api.setSpin = (a) => { spin.rotation.y = a; };
  api.setTilt = (a) => { tilt.rotation.x = a; };
  api.setNight = (n) => { n = clamp(n); day.color.set(mixHex(0xffffff, 0x34447e, n)); day.uniforms.uRimMul.value = 0.9 - 0.45 * n; lm.uniforms.uOpacity.value = n; lights.visible = n > 0.01; };
  api.setLights = (f, q = {}) => { fn = f; fnCol = css(q.color ?? C.mint); cities = q.cities ?? (f ? 0.3 : 1); redraw(null); };
  api.setSmiley = (p, q = {}) => { p = clamp(p); const lon0 = q.lon ?? 0, k = `s${p.toFixed(3)}_${lon0}`; if (k === key) return; fn = (a, b) => (smileyMask(a, b, lon0, q.lat ?? 12) && hash(a * 3.1 + b * 0.77) < p ? 1 : 0); fnCol = css(q.color ?? C.mint); cities = 0.45; redraw(k); };
  api.point = (lat, lon, alt = 0) => { const ph = (lon / 360 + 0.25) * TAU, k = r + alt; return wpos(spin, [-k * Math.cos(ph) * Math.cos(lat * DEG), k * Math.sin(lat * DEG), k * Math.sin(ph) * Math.cos(lat * DEG)]); };
  redraw('init'); api.setNight(o.night ?? 0);
  place(root, o); root.root = root;
  return api;
}
/** deep space. o: { earth: true, moon: false, night: 0, horizon: false (tilt so the 'horizon' cam sees continents, not the ice cap) } → { earth, moon, update(t) } */
export function space(S, o = {}) {
  S.stage.look({ skyTop: 0x05071c, skyBottom: 0x111848, horizon: 0x1b1f5a, horizonAmt: 0.35, lightCol: 0xfff8ee, shadeCol: 0x44489a, skyCol: 0xc8d0ff, groundCol: 0x9098d0, rim: 0.3, rimCol: 0x8fd8ff, fogNear: 1000, fogFar: 2000, shadows: false });
  S.stage.light(o.light ?? [-0.65, 0.35, 0.65], [0, 0, 0], 5);
  const R = { anchors: {}, cams: {} }, layers = [[520, 1, 310, 0.8], [110, 2, 220, 1.3]].map(([n, seed, rad, size]) => { const g = group({ parent: S.scene }); for (const b of starBake(n, seed, { R: rad, full: true, size })) { const m = new THREE.Mesh(mergeItems(b.it), emis(0xffffff, { vcol: true })); m.frustumCulled = false; g.add(m); } return g; });
  if (o.earth !== false) { R.earth = earth({ night: o.night ?? 0, tilt: o.horizon ? -0.9 : undefined }); S.scene.add(R.earth.root); }
  if (o.moon) { const b = B(), r = rng(4); b.sph(0.5, 0xc9c9da, { ws: 32, hs: 24 }); for (let i = 0; i < 12; i++) { const u = r.range(-0.8, 0.8), a = r.range(-1.3, 1.3), s = Math.sqrt(1 - u * u), rr = r.range(0.05, 0.11); b.sph(rr, 0xa4a4bc, { pos: [s * Math.sin(a) * (0.5 - rr * 0.2), u * (0.5 - rr * 0.2), s * Math.cos(a) * (0.5 - rr * 0.2)], scale: [1, 1, 0.35], rot: [-Math.asin(u), a, 0] }); } R.moon = b.build({ parent: S.scene, pos: o.moonPos ?? [3.6, 1.4, -1] }); R.anchors.moon = o.moonPos ?? [3.6, 1.4, -1]; }
  R.update = (t) => { layers[0].rotation.y = t * 0.004; layers[1].rotation.y = t * 0.012; };
  R.anchors.earth = [0, 0, 0];
  R.cams = { full: C_([0, 0, 10], [0, 0, 0], 32), side: C_([0, 0, 10], [-1.7, 0, 0], 32), horizon: C_([0, 2.35, 2.0], [0, 2.22, 0], 40) };
  return R;
}
/** lunar surface with a kitschy hotel. o: { sign: 'hotel luna', sub: 'vacancy' } → { setSign(a, b), earth, pool } */
export function moonBase(S, o = {}) {
  const craters = [[-6.5, -1.5, 1.7], [5.8, 1.2, 1.1], [7.5, -7, 2.8], [-9, -10, 3.5], [1.5, 3.8, 0.8], [-3, -16, 3], [14, -18, 5], [-20, -22, 7]];
  const H = (x, z) => { let y = 0; for (const [cx, cz, r] of craters) { const d = Math.hypot(x - cx, z - cz) / r; if (d < 1.6) y += r * 0.13 * (d < 1 ? d * d * d * 2 - 1 : Math.pow((1.6 - d) / 0.6, 2)); } return y + smooth((Math.hypot(x, z) - 30) / 40) * 3 * (0.5 + 0.5 * Math.sin(x * 0.06) * Math.cos(z * 0.05)); };
  const paint = (x, z, y, c) => { for (const [cx, cz, r] of craters) { const d = Math.hypot(x - cx, z - cz) / r; if (d < 0.9) c.multiplyScalar(0.8); else if (d < 1.2) c.multiplyScalar(1.09); } };
  const sk = sky(S, { time: 'night', moon: false, stars: 420, size: 8, light: [-0.55, 0.55, 0.62], look: { skyTop: 0x03040f, skyBottom: 0x10143a, horizonAmt: 0, lightCol: 0xfff8ee, shadeCol: 0x6a68a0, skyCol: 0xe0e0ff, groundCol: 0x9a98bc, rimCol: 0xc8d8ff, rim: 0.3, fogNear: 500, fogFar: 900 } });
  const R = { sky: sk, anchors: {}, cams: {} };
  R.ground = terrain({ parent: S.scene, color: 0xbcbbcc, color2: 0x9c9ab4, height: H, paint, rings: 80, segs: 128 });
  const hz = -5.4, b = B();
  b.lathe([[2.05, 0], [2.0, 0.55], [1.7, 1.15], [1.15, 1.6], [0.0001, 1.85]], 0xf4f1fb, { pos: [-1.6, 0, hz], segs: 28 }).cyl(2.12, 2.18, 0.22, C.coral, { pos: [-1.6, 0.11, hz], segs: 28 });
  for (let i = -2; i <= 2; i++) { const a = i * 0.34; b.rbox(0.42, 0.5, 0.12, 0.05, 0xffd873, { pos: [-1.6 + Math.sin(a) * 1.95, 0.68, hz + Math.cos(a) * 1.95], rot: [-0.18, a, 0], k: 'e' }); }
  b.rbox(0.7, 0.8, 0.5, 0.2, C.coral, { pos: [-1.6, 0.4, hz + 2.05] }).rbox(0.45, 0.62, 0.06, 0.03, 0x2a2d45, { pos: [-1.6, 0.33, hz + 2.31] });
  b.cyl(0.62, 0.75, 3.6, 0xf4f1fb, { pos: [1.25, 1.8, hz - 0.6], segs: 18 }).sph(0.85, C.teal, { pos: [1.25, 3.85, hz - 0.6], scale: [1, 0.62, 1], k: 's' }).cyl(0.03, 0.03, 0.8, C.steel, { pos: [1.25, 4.6, hz - 0.6] }).sph(0.1, C.red, { pos: [1.25, 5.05, hz - 0.6], k: 'e' });
  for (let j = 0; j < 4; j++) for (const a of [-0.55, 0, 0.55]) { const rr = 0.74 - j * 0.028; b.sph(0.13, 0xffd873, { pos: [1.25 + Math.sin(a) * rr, 0.75 + j * 0.7, hz - 0.6 + Math.cos(a) * rr], scale: [1, 1, 0.4], rot: [0, a, 0], k: 'e' }); }
  b.rbox(2.3, 0.2, 1.5, 0.09, 0xf4f1fb, { pos: [2.5, 0.08, -2.0] });
  for (const s of [-1, 1]) b.cyl(0.04, 0.04, 0.75, C.steel, { pos: [-1.6 + s * 1.15, 2.05, hz + 1.3] });
  b.cyl(0.025, 0.025, 1.5, C.steel, { pos: [-3.2, 0.75, -0.9] }).rbox(0.72, 0.44, 0.025, 0.01, C.mint, { pos: [-2.83, 1.27, -0.9] }).sph(0.05, C.gold, { pos: [-3.2, 1.52, -0.9] });
  for (let i = 0; i < 10; i++) { const x = -0.4 - i * 0.26 + (i % 2) * 0.05, z = 1.3 - i * 0.2 + (i % 2) * 0.18; b.sph(0.075, 0x8a88a6, { pos: [x, 0.004, z], scale: [0.8, 0.12, 1.4], rot: [0, 0.9, 0], k: 'n' }); }
  b.use(rockBake(3, { color: 0xa9a8bc }), { pos: [-4.6, 0, -2.2] }).use(rockBake(9, { color: 0xa9a8bc }), { pos: [4.6, 0, -0.4], scale: 0.7 }).use(rockBake(5, { color: 0xa9a8bc }), { pos: [-6, 0, -7], scale: 2 });
  b.build({ parent: S.scene });
  R.pool = water({ parent: S.scene, w: 2.0, d: 1.2, color: 0x35d0e0, pos: [2.5, 0, -2.0], y: 0.19 });
  R.lounger = sunLounger({ parent: S.scene, pos: [3.4, 0, -0.6], rot: [0, -0.7, 0], color: C.pink }); R.anchors.lounger = R.lounger.anchor('sit');
  const sg = textPanel({ parent: S.scene, w: 2.7, h: 0.85, text: o.sign ?? 'hotel luna', sub: o.sub ?? '— vacancy —', bg: '#1c1440', fg: '#ff8fd0', subFg: '#63f5e1', flat: true, pos: [-1.6, 2.65, hz + 1.34] });
  const frame = mesh(geo.rbox(2.86, 1.0, 0.1, 0.05), toon(C.purple), { parent: S.scene, pos: [-1.6, 2.65, hz + 1.28] });
  glow(0xff6fc0, 3.4, 0.22, { parent: S.scene, pos: [-1.6, 2.65, hz + 1.5] });
  R.setSign = sg.set;
  R.earth = earth({ r: 1.25, pos: [6.0, 5.6, -16] }); R.earth.setSpin(0.3); S.scene.add(R.earth.root);
  R.update = (t) => { sk.update(t); R.pool.update(t); R.earth.setSpin(0.3 + t * 0.03); };
  R.update(0);
  Object.assign(R.anchors, { center: [0, 0, 0], door: [-1.6, 0, hz + 2.8], pool: [2.5, 0.2, -2.0], flag: [-3.2, 0, -0.9], earth: [6.0, 5.6, -16] });
  R.cams = { wide: C_([0, 1.7, 7.2], [0, 1.7, -3], 40), pool: C_([2.0, 1.5, 3.2], [2.7, 0.6, -1.6], 34), sign: C_([-0.8, 1.6, 3.6], [-1.4, 2.0, -4], 36) };
  return R;
}
