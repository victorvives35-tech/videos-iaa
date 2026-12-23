// #166 NEANDERTAL — small helpers shared by chars.js, sets.js and scene.html
import {THREE, M, RB} from '/lib/lib.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
export const mk = (geo, m, x = 0, y = 0, z = 0, parent = null, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; if (parent) parent.add(o); return o; };
export const sph = (r, m, x, y, z, parent, sx = 1, sy = 1, sz = 1, n = 16) => { const o = mk(new THREE.SphereGeometry(r, n, Math.max(8, Math.round(n * 0.7))), m, x, y, z, parent); o.scale.set(sx, sy, sz); return o; };
export const grp = (parent = null, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; };
export const D2 = (c, o = {}) => new THREE.MeshStandardMaterial({color: c, roughness: 1, side: THREE.DoubleSide, ...o});
export const TM = (t, o = {}) => new THREE.MeshStandardMaterial({map: t, roughness: 1, ...o});
export const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const rep = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, n = 14) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7)), cap = (r, l, n = 10) => new THREE.CapsuleGeometry(r, l, 4, n), cone = (r, h, n = 12) => new THREE.ConeGeometry(r, h, n);
// static geometry merged per material
export function batch(parent) {
  const by = new Map(), o = new THREE.Object3D();
  const add = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = 1) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.morphAttributes = {}; o.position.set(...p); o.rotation.set(...r); typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); o.updateMatrix(); g.applyMatrix4(o.matrix); if (!by.has(mat)) by.set(mat, []); by.get(mat).push(g); };
  add.done = (sh = true) => { by.forEach((l, m) => { const x = new THREE.Mesh(mergeGeometries(l), m); x.castShadow = sh; x.receiveShadow = true; parent.add(x); }); by.clear(); }; return add;
}
// lumpy boulder: sphere with smooth low-frequency bumps (seeded)
export function rockGeo(r = 1, seed = 1, amp = 0.16, n = 22) {
  const g = new THREE.SphereGeometry(r, n, Math.round(n * 0.7)), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, k = 1 + amp * (Math.sin(x * 2.7 + seed) * Math.cos(y * 3.1 + seed * 1.7) + 0.6 * Math.sin(z * 4.1 + seed * 2.3 + x * 1.6) + 0.35 * Math.sin(y * 6.3 + seed * 0.7 + z * 3)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; }
// bent tapered tooth / tusk along a circular arc: base at the origin going +y, bending towards +z
export function tuskGeo(len, r0, r1, bend, n = 14, m = 10) {
  const g = new THREE.CylinderGeometry(1, 1, 1, m, n, false), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) + 0.5, r = r0 + (r1 - r0) * Math.pow(u, 0.9), a = bend * u, R = bend ? len / bend : 0, x = p.getX(i) * r, z = p.getZ(i) * r; const cy = bend ? Math.sin(a) * R : u * len, cz = bend ? (1 - Math.cos(a)) * R : 0; p.setXYZ(i, x, cy - z * Math.sin(a), cz + z * Math.cos(a)); } g.computeVertexNormals(); return g; }
// canvas «sewing pattern» in bind pose (model units, y up) projected on one role of a people.js mesh. Also adds the cut plane (uCut) of the brain shot.
export function paint(p, role, box4 = null, draw = null, {res = 900} = {}) {
  const m = p.mats[role]; if (!m) return; let t = null, [x0, x1, y0, y1] = box4 || [0, 1, 0, 1];
  if (draw) { const c = document.createElement('canvas'); c.width = Math.min(2048, Math.round(res * (x1 - x0) / (y1 - y0))); c.height = res; const g = c.getContext('2d'); g.setTransform(c.width / (x1 - x0), 0, 0, -c.height / (y1 - y0), -x0 * c.width / (x1 - x0), y1 * c.height / (y1 - y0)); draw(g); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
  const cut = m.userData.cut = {value: 99};
  m.onBeforeCompile = sh => { sh.uniforms.uCut = cut; if (t) { sh.uniforms.uPaint = {value: t}; sh.uniforms.uBox = {value: new THREE.Vector4(x0, y0, 1 / (x1 - x0), 1 / (y1 - y0))}; }
    sh.vertexShader = 'varying vec3 vBindP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBindP = position;');
    sh.fragmentShader = `uniform float uCut; ${t ? 'uniform sampler2D uPaint; uniform vec4 uBox;' : ''} varying vec3 vBindP;\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n if (vBindP.y > uCut) discard;\n ${t ? '{ vec2 q = (vBindP.xy - uBox.xy) * uBox.zw; if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) { vec4 pc = texture2D(uPaint, q); diffuseColor.rgb = mix(diffuseColor.rgb, pc.rgb, pc.a); } }' : ''}`); };
  m.customProgramCacheKey = () => 'neaP' + (t ? 1 : 0); m.needsUpdate = true; return t;
}
// fur strokes for paint(): base colour + short brushed hairs
export function fur(g, x0, y0, w, h, cols, n, {len = 0.13, lw = 0.028, seed = 1, base = null} = {}) { if (base) { g.fillStyle = base; g.fillRect(x0, y0, w, h); } g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = x0 + rnd(i + seed) * w, y = y0 + rnd(i + seed + 500) * h, a = -1.57 + (rnd(i + seed + 900) - 0.5) * 0.8, l = len * (0.6 + rnd(i + 77) * 0.8); g.strokeStyle = cols[i % cols.length]; g.lineWidth = lw * (0.6 + rnd(i + 31) * 0.8); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 0.015, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
// one fur tuft: soft teardrop hanging down (root at y = 0, tip at y = -1, unit size)
export const TUFT = (() => { const pts = []; for (let i = 0; i <= 9; i++) { const u = i / 9; pts.push(new THREE.Vector2(Math.max(0.0001, 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 0.8) * (1 - 0.25 * u)), -1 + u)); } return new THREE.LatheGeometry(pts, 9); })();
// ring of hanging fur tufts, materials alternated
export function tufts(b, mats, {n = 22, r = 0.2, r2 = null, y = 0, h = 0.09, w = 0.05, out = 0.35, a0 = 0, a1 = 6.2832, seed = 1} = {}) { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / n, hh = h * (0.8 + rnd(i + seed) * 0.5); b(TUFT, mats[Math.floor(rnd(i + seed + 40) * mats.length) % mats.length], [Math.sin(a) * r, y + hh * 0.12, Math.cos(a) * (r2 ?? r)], [-out * Math.cos(a), 0, out * Math.sin(a)], [w * (0.85 + rnd(i) * 0.4), hh, w * 0.75]); } }
