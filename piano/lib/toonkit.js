// Small shared kit for hand-built casts and sets (taken from v/duplica): geometry shortcuts, batch(), paint() a canvas on a clothes role, cartoon hands, scream mouth, skinTo().
import {THREE, M, RB, lerp, clamp} from '/lib/lib.js';
import {loadPerson} from '/lib/people.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
export const grp = (parent = null) => { const g = new THREE.Group(); if (parent) parent.add(g); return g; };
export const mk = (geo, m, x = 0, y = 0, z = 0, parent = null, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; if (parent) parent.add(o); return o; };
export const cyl = (a, b, h, n = 18, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
export const cap = (r, l, n = 12) => new THREE.CapsuleGeometry(r, l, 5, n);
export const tube = (pts, r, n = 30, s = 9) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => a.isVector3 ? a : V(...a))), n, r, s);
export const sph = (r, m, x, y, z, parent, sx = 1, sy = 1, sz = 1, n = 16) => { const o = mk(new THREE.SphereGeometry(r, n, Math.max(8, Math.round(n * 0.7))), m, x, y, z, parent); o.scale.set(sx, sy, sz); return o; };
export const D2 = (c, o = {}) => { const m = M(c, o); m.side = THREE.DoubleSide; return m; };
export const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const TM = (map, o = {}) => new THREE.MeshStandardMaterial({map, roughness: 1, ...o});
export function batch(parent) {   // merge static geometry per material
  const by = new Map(), o = new THREE.Object3D();
  const add = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = 1) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.morphAttributes = {}; o.position.set(...p); o.rotation.set(...r); typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); o.updateMatrix(); g.applyMatrix4(o.matrix); if (!by.has(mat)) by.set(mat, []); by.get(mat).push(g); };
  add.done = (sh = true) => { by.forEach((l, m) => { const x = new THREE.Mesh(mergeGeometries(l), m); x.castShadow = sh; x.receiveShadow = true; parent.add(x); }); by.clear(); }; return add;
}
// canvas «sewing pattern» in bind pose (model units, y up) projected on one role of the mesh
export function paint(p, role, [x0, x1, y0, y1], draw, {res = 900, back = null} = {}) {
  const m = p.mats[role]; if (!m) return; const tex = fn => { const c = document.createElement('canvas'); c.width = Math.min(2048, Math.round(res * (x1 - x0) / (y1 - y0))); c.height = res; const g = c.getContext('2d'); g.setTransform(c.width / (x1 - x0), 0, 0, -c.height / (y1 - y0), -x0 * c.width / (x1 - x0), y1 * c.height / (y1 - y0)); fn(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const A = tex(draw), B = back ? tex(back) : A;
  m.onBeforeCompile = sh => { sh.uniforms.uA = {value: A}; sh.uniforms.uB = {value: B}; sh.uniforms.uBox = {value: new THREE.Vector4(x0, y0, 1 / (x1 - x0), 1 / (y1 - y0))};
    sh.vertexShader = 'varying vec3 vBindP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBindP = position;');
    sh.fragmentShader = 'uniform sampler2D uA, uB; uniform vec4 uBox; varying vec3 vBindP;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { vec2 q = (vBindP.xy - uBox.xy) * uBox.zw; if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) { vec4 pc = vBindP.z < 0.0 ? texture2D(uB, q) : texture2D(uA, q); diffuseColor.rgb = mix(diffuseColor.rgb, pc.rgb, pc.a); } }'); };
  m.customProgramCacheKey = () => 'paintT'; m.needsUpdate = true;
}
export const order = p => { p.root.rotation.order = 'YXZ'; return p; };
// chubby cartoon hand over the rig's (origin = palm, +y fingers, +z out of the palm)
export function fleshHand(s, sd, col, col2) {
  const g = grp(), m = M(col), n = M(col2), k = sd === 'R' ? 1 : -1, F = []; sph(1, m, 0, -0.012, 0, g, 0.047, 0.05, 0.026, 20); sph(1, m, 0, -0.05, 0, g, 0.032, 0.036, 0.024, 14);
  [[-0.032, 0.86, 0.0116], [-0.011, 1.02, 0.0126], [0.0105, 1.04, 0.0126], [0.032, 0.94, 0.012]].forEach(([x, l, rr], i) => { const a = grp(g); a.position.set(x * k, 0.024, 0); a.rotation.z = -x * k * 3.2; mk(cap(rr, 0.026 * l), m, 0, 0.018 * l, 0, a); const b = grp(a); b.position.y = 0.036 * l; mk(cap(rr * 0.95, 0.024 * l), m, 0, 0.014 * l, 0, b); sph(1, n, 0, 0.026 * l, -rr * 0.72, b, rr * 0.62, rr * 0.75, 0.003, 8); F.push([a, b, i]); });
  const th = grp(g); th.position.set(k * 0.036, -0.026, 0.004); th.rotation.z = -k * 0.95; mk(cap(0.0135, 0.026), m, 0, 0.018, 0, th); const t2 = grp(th); t2.position.y = 0.038; mk(cap(0.0128, 0.018), m, 0, 0.01, 0, t2);
  g.curl = (c, point = 0) => { F.forEach(([a, b, i]) => { const q = c * (i === 3 ? 1 - point : 1); a.rotation.x = 1.25 * q; b.rotation.x = 1.5 * q; }); th.rotation.x = 0.55 * c; th.rotation.z = -k * (0.95 - 0.45 * c); t2.rotation.x = 0.7 * c; }; g.curl(0.25); g.scale.setScalar(s); return g;
}
export function hands(p, col, hs, nails) { ['L', 'R'].forEach(sd => { const h = fleshHand(hs, sd, col, nails); p.attach(h, 'hand' + sd, {pos: [0, 0.052, -0.012]}); h.scale.setScalar(hs); p['h' + sd] = h; }); const ik = p.armIK; p.armIK = (sd, h, pole, w, palm, curl, point = 0) => { ik(sd, h, pole, w, palm, curl); if (curl !== undefined) p['h' + sd].curl(curl, point); return p; }; }
// the scream mouth: cavity, teeth (one is gold), tongue and a uvula that swings. maw(k, t)
export function maw(p, lipC, gold = true) { const mw = grp(), lip = M(lipC), cav = new THREE.MeshBasicMaterial({color: '#4a0a1c'}), th = M('#ffffff', {e: '#ffffff', ei: 0.3}), gd = M('#ffc928', {e: '#ff9a00', ei: 0.35}), tg = M('#ff6a80', {e: '#c02040', ei: 0.25}); const ring = (w, h) => { const c = []; for (let i = 0; i < 44; i++) { const a = i / 44 * 6.2832, s = Math.sin(a); c.push(V(Math.cos(a) * w * (1 - 0.2 * Math.max(0, s)), s * h, 0)); } return c; }; const W0 = 0.07, H0 = 0.074;
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring(W0, H0), true), 70, 0.0085, 8, true), lip, 0, 0, 0, mw); mk(new THREE.ShapeGeometry(new THREE.Shape(ring(W0, H0).map(q => new THREE.Vector2(q.x, q.y)))), cav, 0, 0, 0.0015, mw, false);
  for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5; if (i !== 4) mk(RB(0.0165, 0.022, 0.008, 0.004, 2), i === 1 && gold ? gd : th, u * 0.041, 0.054 - 0.01 * u * u, 0.0045, mw, false); if (i !== 2) mk(RB(0.0145, 0.014, 0.008, 0.004, 2), th, u * 0.037, -0.054 + 0.01 * u * u, 0.0045, mw, false); }
  const tn = grp(mw); sph(1, tg, 0, -0.03, 0.002, tn, 0.042, 0.026, 0.006, 20); mk(RB(0.0022, 0.034, 0.002, 0.001), M('#d94560'), 0, -0.026, 0.0085, tn, false); const uv = grp(mw); uv.position.set(0, 0.046, 0.003); sph(1, tg, 0, -0.014, 0, uv, 0.0062, 0.016, 0.004, 12); sph(0.0095, tg, 0, -0.03, 0.001, uv, 1, 1, 0.5, 12); p.attach(mw, 'mouth', {pos: [0, -0.02, 0.014], rot: [0.12, 0, 0]});
  p.maw = (k, t, wide = 1) => { mw.visible = k > 0.03; if (!mw.visible) return; const j = 1 + 0.045 * Math.sin(t * 57) * k; mw.scale.set((0.55 + 0.6 * k) * wide * j, Math.max(0.05, k * 1.12) * j, 1); mw.position.y = 0.008 - 0.05 * k; uv.rotation.z = 0.65 * Math.sin(t * 43); tn.position.y = 0.006 * Math.sin(t * 49); }; p.maw(0, 0); }
export const GOLD = () => M('#ffc62e', {e: '#ff9a00', ei: 0.22});
export const skinLids = (p, SK) => { const l = []; p.face.g.traverse(o => { if (o.isMesh && o.material.color && '#' + o.material.color.getHexString() === '#' + new THREE.Color(SK).getHexString() && !l.includes(o.material)) l.push(o.material); }); const c0 = new THREE.Color(SK); p.skinTo = (c, k) => { const c1 = new THREE.Color(c); p.mats.skin.color.copy(c0).lerp(c1, k); l.forEach(m => m.color.copy(c0).lerp(c1, k)); }; };
export const merged = (parent, fn) => { const g = grp(parent), a = batch(g); fn(a); a.done(); return g; };
