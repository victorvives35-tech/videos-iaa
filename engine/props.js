// Reusable props. Add new ones here as cases need them.
import * as THREE from 'three';
import { mat, box, sph, cyl, cone, torus, lathe, rbox, group, canvasTex, rng } from './core.js';

export const PAPER = 0xf6f3ea;
const paperMat = () => mat(0xffffff, { roughness: 0.95, vertexColors: true });

// toilet paper roll geometry (white paper, brown cardboard core), axis = Y
export function rollGeometry(R = 0.25, h = 0.4, r = 0.09) {
  const pts = [[r, -h / 2], [r + 0.02, -h / 2], [R - 0.02, -h / 2], [R, -h / 2 + 0.02], [R, h / 2 - 0.02], [R - 0.02, h / 2], [r + 0.02, h / 2], [r, h / 2], [r, -h / 2]];
  const g = new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 28);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  const white = new THREE.Color(PAPER), brown = new THREE.Color(0x8a6238);
  for (let i = 0; i < pos.count; i++) { const rad = Math.hypot(pos.getX(i), pos.getZ(i)); (rad < r + 0.01 ? brown : white).toArray(col, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
export function tpRoll(R = 0.25, h = 0.4) { const m = new THREE.Mesh(rollGeometry(R, h), paperMat()); m.castShadow = m.receiveShadow = true; return m; }
export function cardboardTube() { const m = cyl(null, 0.09, 0.09, 0.42, mat(0x9a7044, { roughness: 0.9, side: THREE.DoubleSide }), 0, 0, 0, 20, true); return m; }
export { paperMat };

// a strip of toilet paper lying along a path of [x,y,z] points
export function paperStrip(points, width = 0.3, up = [0, 1, 0]) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.4);
  const n = Math.max(8, Math.floor(curve.getLength() / 0.08)); const pos = [], uv = [], idx = [];
  const upV = new THREE.Vector3(...up);
  for (let i = 0; i <= n; i++) {
    const k = i / n, p = curve.getPoint(k), tan = curve.getTangent(k);
    let side = new THREE.Vector3().crossVectors(tan, upV); if (side.lengthSq() < 0.01) side = new THREE.Vector3(1, 0, 0); side.normalize().multiplyScalar(width / 2);
    const wav = Math.sin(i * 0.9) * 0.012;
    pos.push(p.x - side.x, p.y - side.y + wav, p.z - side.z, p.x + side.x, p.y + side.y + wav, p.z + side.z);
    uv.push(0, k * curve.getLength() / 0.36, 1, k * curve.getLength() / 0.36);
    if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const tex = canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#f6f3ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#cfc9b8'; for (let x = 2; x < w; x += 8) c.fillRect(x, 0, 4, 3); c.fillStyle = 'rgba(0,0,0,.03)'; for (let i = 0; i < 40; i++) c.fillRect((i * 37) % w, (i * 53) % h, 3, 3); });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide }));
  m.receiveShadow = true; m.castShadow = true; return m;
}

export function plunger() {
  const g = new THREE.Group();
  cyl(g, 0.035, 0.035, 0.9, mat(0xb98a4e, { roughness: 0.6 }), 0, 0.45, 0, 12);
  lathe(g, [[0.035, 0.88], [0.1, 0.9], [0.19, 0.97], [0.25, 1.07], [0.27, 1.15], [0.285, 1.16]], mat(0xc22a22, { roughness: 0.4, side: THREE.DoubleSide }), 0, 0, 0, 24);
  return g;
}

export function rubberDuck() {
  const g = new THREE.Group(); const y = mat(0xffd21f, { roughness: 0.3 });
  const b = sph(g, 0.3, y, 0, 0.24, 0); b.scale.set(0.95, 0.8, 1.25);
  const tail = cone(g, 0.12, 0.25, y, 0, 0.36, -0.33, 12); tail.rotation.x = -0.9;
  const head = group(g, 0, 0.58, 0.16);
  sph(head, 0.21, y);
  const beak = sph(head, 0.1, mat(0xff7a1a, { roughness: 0.4 }), 0, -0.03, 0.2, 16, 12); beak.scale.set(1.1, 0.45, 1);
  for (const s of [-1, 1]) { sph(head, 0.045, mat(0x0a0a0c, { roughness: 0.1 }), s * 0.09, 0.06, 0.17, 12, 8); sph(head, 0.014, mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.5 }), s * 0.09 - 0.012, 0.08, 0.208, 6, 4); }
  for (const s of [-1, 1]) { const w = sph(g, 0.14, y, s * 0.27, 0.26, -0.02, 12, 8); w.scale.set(0.35, 0.7, 1.1); }
  g.userData.head = head; return g;
}

// crown made of a toilet roll with golden spikes (the neighbour's)
export function rollCrown() {
  const g = new THREE.Group(); const gold = mat(0xe2b03c, { metalness: 0.85, roughness: 0.3 });
  const r = tpRoll(0.3, 0.3); g.add(r); r.position.y = 0.15;
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; cone(g, 0.07, 0.22, gold, Math.cos(a) * 0.26, 0.4, Math.sin(a) * 0.26, 4); sph(g, 0.035, mat(i % 2 ? 0xe3262d : 0x2f7bf5, { roughness: 0.2 }), Math.cos(a) * 0.26, 0.53, Math.sin(a) * 0.26, 8, 6); }
  torus(g, 0.3, 0.03, gold, 0, 0.02, 0).rotation.x = Math.PI / 2; torus(g, 0.3, 0.03, gold, 0, 0.29, 0).rotation.x = Math.PI / 2;
  return g;
}

// soft dust puffs: call update(k) with k = seconds since the puff started
export function dustCloud(count = 26, seed = 3, spread = 4, size = 1.6, color = 0xf3efe6) {
  const g = new THREE.Group(); const r = rng(seed); const puffs = [];
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1, transparent: true, opacity: 0.9, depthWrite: false });
  for (let i = 0; i < count; i++) { const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), m.clone()); g.add(mesh); const a = r() * Math.PI * 2; puffs.push({ mesh, dx: Math.cos(a) * (0.3 + r()) * spread, dz: Math.sin(a) * (0.3 + r()) * spread * 0.6, h: 0.3 + r() * 1.6, s: (0.6 + r() * 0.8) * size, d: r() * 0.5 }); }
  g.userData.update = (k, life = 2.6) => {
    g.visible = k > 0 && k < life + 0.6;
    for (const p of puffs) { const t = Math.max(0, k - p.d), u = Math.min(1, t / life); const e = 1 - Math.pow(1 - u, 3); p.mesh.position.set(p.dx * e, p.h * (0.4 + e) , p.dz * e); p.mesh.scale.setScalar(p.s * (0.25 + e * 0.9) * (t > 0 ? 1 : 0.001)); p.mesh.material.opacity = 0.85 * (1 - u) * (1 - u); }
  };
  g.userData.update(-1); return g;
}

// text painted on a plane (signs, labels, name plates)
export function sign(text, { w = 1, h = 0.3, bg = '#1a1208', fg = '#ffcb3d', font = 'bold 90px Georgia', px = 512 } = {}) {
  const tex = canvasTex(px, Math.round(px * h / w), (c, cw, ch) => { c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.fillStyle = fg; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; const lines = text.split('\n'); lines.forEach((l, i) => c.fillText(l, cw / 2, ch / 2 + (i - (lines.length - 1) / 2) * parseInt(font.match(/(\d+)px/)[1]) * 1.05, cw * 0.92)); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })); m.receiveShadow = true; return m;
}

// ---- case #002 props
export function briefcase() {
  const g = new THREE.Group(); const leather = mat(0x3b2a1e, { roughness: 0.55 }), brass = mat(0xc9a44a, { metalness: 0.9, roughness: 0.3 });
  rbox(g, 0.62, 0.42, 0.14, 0.04, leather, 0, -0.3, 0);
  const h = torus(g, 0.09, 0.018, leather, 0, -0.07, 0, 8, 16, Math.PI); for (const x of [-0.16, 0.16]) box(g, 0.07, 0.05, 0.15, brass, x, -0.15, 0);
  return g;
}
// tenor saxophone, built along -y from the mouthpiece (origin), bell pointing +z
export function saxophone() {
  const g = new THREE.Group(); const brass = mat(0xd7a93b, { metalness: 0.95, roughness: 0.25 });
  const neck = torus(g, 0.16, 0.022, brass, 0, -0.16, 0, 8, 14, Math.PI / 2); neck.rotation.y = -Math.PI / 2;          // curved neck
  cyl(g, 0.03, 0.062, 0.82, brass, 0, -0.57, 0.16, 12);                                                               // body
  const bow = torus(g, 0.13, 0.066, brass, 0, -0.98, 0.29, 10, 16, Math.PI); bow.rotation.y = -Math.PI / 2; bow.rotation.z = 0; bow.rotation.x = Math.PI;   // U bend
  const bell = cyl(g, 0.17, 0.07, 0.42, brass, 0, -0.8, 0.45, 16, true); bell.material.side = THREE.DoubleSide; bell.rotation.x = 0.35;
  for (let i = 0; i < 5; i++) sph(g, 0.03, brass, 0.05, -0.3 - i * 0.11, 0.2, 8, 6);
  return g;
}
export function doubleBass() {
  const g = new THREE.Group(); const wood = mat(0x7a4420, { roughness: 0.4 });
  const lo = sph(g, 0.52, wood, 0, 0.62, 0); lo.scale.set(1, 1.05, 0.35); const up = sph(g, 0.4, wood, 0, 1.3, 0); up.scale.set(1, 1, 0.35);
  box(g, 0.1, 1.25, 0.07, mat(0x1a1210), 0, 2.2, 0.06); const scroll = sph(g, 0.1, wood, 0, 2.86, 0.04, 10, 8); cyl(g, 0.02, 0.02, 0.3, mat(0x555555, { metalness: 0.8 }), 0, 0.05, 0, 6);
  for (const s of [-1, 1]) box(g, 0.2, 0.04, 0.04, mat(0x1a1210), s * 0.1, 2.62, 0.04);
  return g;
}
export function coatRack() {
  const g = new THREE.Group(); const wood = mat(0x3a2416, { roughness: 0.5 });
  cyl(g, 0.04, 0.05, 2.5, wood, 0, 1.25, 0, 10); cyl(g, 0.34, 0.38, 0.06, wood, 0, 0.03, 0, 16);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; const h = cyl(g, 0.02, 0.02, 0.34, wood, Math.cos(a) * 0.13, 2.38, Math.sin(a) * 0.13, 6); h.rotation.z = -Math.cos(a) * 0.9; h.rotation.x = Math.sin(a) * 0.9; }
  // a spare hat and a scarf, so the rack throws a "person-shaped" shadow
  const felt2 = mat(0x2b2f3a, { roughness: 0.9 }); lathe(g, [[0.0, 0.3], [0.2, 0.28], [0.27, 0.12], [0.28, 0.0], [0.46, -0.02], [0.47, 0.0], [0.28, 0.03]], felt2, 0, 2.52, 0, 24);
  const coat = lathe(g, [[0.05, 0], [0.34, 0.05], [0.4, 0.9], [0.3, 1.15], [0.08, 1.25]], mat(0x5a4a3a, { roughness: 0.9, side: THREE.DoubleSide }), 0, 1.1, 0, 20); coat.scale.set(1, 1, 0.5);
  return g;
}
