// The stone statue: carved limbs with moss in the joints, a crown, a cape and a star on the chest. Also the rock from the sky.
import * as THREE from "three";
import type { Avatar } from "../avatar/build";
import { hash01 } from "../core/rng";
import { boulder } from "./giant";
import { Kit, kitMaterial } from "./kit";
import { fbm3 } from "./noise";

const PALE = "#d8d4ca", MID = "#b4b0a8", DARK = "#8e8b88", GOLD = "#e8b83a";
export const dressStatue = (av: Avatar, gear: string[]) => {
  const mat = kitMaterial("rock"), PI = Math.PI; let n = 0;
  av.root.traverse((o: any) => { if (!o.isMesh || !o.geometry.userData.limb) return; const [w, h, d] = o.geometry.userData.limb; o.geometry = boulder(w, h, d, ++n + 20, w < 1, true); o.material = mat; });
  const h = (i: number, q: number) => hash01(i * 13 + q, 4);
  // crown: a band with pointed merlons
  let k = new Kit(9); k.cyl("rock", [0, 1.17, 0], 0.66, 0.7, 0.24, MID, 28);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; k.cyl("rock", [Math.sin(a) * 0.61, 1.4, Math.cos(a) * 0.61], 0.13, 0.03, 0.34, PALE, 4, [0, a, 0]); }
  for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * PI * 2; k.ball("flat", [Math.sin(a) * 0.69, 1.17, Math.cos(a) * 0.69], 0.055, GOLD, 1); }
  for (let i = 0; i < 9; i++) { const a = h(i, 1) * 7; k.ball("leaf", [Math.sin(a) * 0.62, 1.29, Math.cos(a) * 0.62], 0.05 + h(i, 2) * 0.06, i % 2 ? "#5fc73a" : "#46ad3c", 1, [1, 0.6, 1]); }
  if (gear.includes("hat")) {
    k.cyl("flat", [0, 2.05, 0], 0.52, 0.02, 1.3, "#ff4f8a", 28); k.ball("flat", [0, 2.72, 0], 0.16, "#ffd23a", 2);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, u = 0.08 + (i / 26) * 0.75, r = 0.52 * (1 - u); k.ball("flat", [Math.sin(a) * r, 1.4 + u * 1.3, Math.cos(a) * r], 0.06, ["#ffffff", "#3ac8ff", "#ffd23a"][i % 3], 1); }
  }
  const crown = k.build(); av.head.children.slice(1).forEach((c) => av.head.remove(c)); av.head.add(crown);
  // chest star, belt, shoulder plates, a heavy cape down the back
  k = new Kit(9);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; k.cyl("flat", [Math.sin(a) * 0.17, 3.15 + Math.cos(a) * 0.17, 0.55], 0.12, 0.0, 0.36, GOLD, 4, [0, 0, -a]); }
  k.cyl("rock", [0, 3.15, 0.53], 0.5, 0.5, 0.08, MID, 24, [PI / 2, 0, 0]); k.ball("flat", [0, 3.15, 0.57], 0.13, GOLD, 1, [1, 1, 0.5]);
  k.soft("rock", [0, 2.14, 0], [2.16, 0.26, 1.18], DARK, [0, 0, 0], 0.05); k.soft("rock", [0, 2.14, 0.6], [0.42, 0.36, 0.1], PALE, [0, 0, 0], 0.04);
  for (const s of [-1, 1]) k.soft("rock", [s * 0.72, 4.02, 0], [0.66, 0.16, 1.2], MID, [0, 0, -s * 0.1], 0.05);
  k.soft("rock", [0, 2.3, -0.66], [2.0, 3.4, 0.16], MID, [0.06, 0, 0], 0.05); for (let i = 0; i < 5; i++) k.soft("rock", [-0.8 + i * 0.4, 2.25, -0.75], [0.12, 3.3, 0.1], DARK, [0.06, 0, 0], 0.04);
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; k.ball("leaf", [s * (0.35 + h(i, 5) * 0.65), 4.08, (h(i, 6) - 0.5) * 0.95], 0.05 + h(i, 7) * 0.08, i % 3 ? "#5fc73a" : "#7bdc4c", 1, [1, 0.6, 1]); }
  const twist = (p: [number, number, number][], r: number, c: string) => { for (let i = 1; i < p.length; i++) { const a = new THREE.Vector3(...p[i - 1]), b = new THREE.Vector3(...p[i]), m = Math.max(1, Math.round(a.distanceTo(b) / (r * 1.1))); for (let j = 0; j < m; j++) { const q = a.clone().lerp(b, j / m); k.ball("wood", [q.x, q.y, q.z], r, j % 2 ? c : "#c8944e", 1); } } };
  const ring = (y: number, w: number, d: number, tilt = 0) => twist([[-w, y - tilt, d], [w, y + tilt, d], [w, y + tilt, -d], [-w, y - tilt, -d], [-w, y - tilt, d]], 0.075, "#ecc27a");
  if (gear.includes("ropes")) { ring(3.55, 2.06, 0.62, 0.15); ring(2.7, 2.08, 0.62, -0.12); ring(1.3, 1.08, 0.62, 0.1); ring(0.6, 1.08, 0.62, -0.1); }
  if (gear.includes("scarf")) { for (let r = 0; r < 3; r++) ring(4.02 + r * 0.12, 0.72 + (r % 2) * 0.06, 0.68); twist([[0.35, 4.05, 0.72], [0.42, 3.4, 0.78], [0.36, 2.5, 0.74]], 0.1, "#ecc27a"); twist([[0.52, 4.05, 0.74], [0.66, 3.5, 0.76], [0.62, 2.9, 0.72]], 0.1, "#ecc27a"); for (const [x, y] of [[0.36, 2.36], [0.62, 2.76]]) k.ball("wood", [x, y, 0.74], 0.17, "#ecc27a", 1); }
  av.lean.add(k.build());
  const hm = av.headMat, rk = kitMaterial("rock"); hm.normalMap = rk.normalMap!.clone(); hm.normalMap.repeat.set(3, 1); hm.normalScale.set(0.6, 0.6); hm.roughness = 0.9;
};

/** a town-sized rock: lumps, craters, and (hot) glowing cracks on the underside */
export const meteor = (x: number, y: number, z: number, s: number, hot: number, moon = false) => {
  const g = new THREE.IcosahedronGeometry(1, 34), pos = g.getAttribute("position"), uv = g.getAttribute("uv"), col = new Float32Array(pos.count * 3), v = new THREE.Vector3(), c = new THREE.Color();
  const pits = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, q = 1 - (2 * (i + 0.5)) / 26, r = Math.sqrt(1 - q * q); return { p: new THREE.Vector3(Math.cos(a) * r, q, Math.sin(a) * r), r: 0.13 + hash01(i, 3) * 0.17 }; });
  const lo = new THREE.Color(moon ? "#d8b860" : "#6d5f64"), hi = new THREE.Color(moon ? "#fffbe4" : "#c4b0a4"), fire = new THREE.Color("#ff7a1e").multiplyScalar(3);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize(); const f = fbm3(v.x * 2 + 5, v.y * 2, v.z * 2), e = fbm3(v.x * 7, v.y * 7 + 3, v.z * 7); let pit = 0;
    for (const q of pits) { const t = v.distanceTo(q.p) / q.r; if (t < 1.35) pit += t < 1 ? -0.075 * (1 - t * t) * (q.r / 0.2) : 0.03 * (1 - Math.abs(t - 1.12) / 0.24); }
    c.copy(lo).lerp(hi, THREE.MathUtils.clamp(e * 1.6 - 0.25 + pit * 6, 0, 1));
    const crack = THREE.MathUtils.smoothstep(1 - Math.abs(f - 0.5) * 26, 0.2, 1) * THREE.MathUtils.smoothstep(-v.y, -0.35, 0.5); c.lerp(fire, crack * hot);
    col.set([c.r, c.g, c.b], i * 3); const ax = Math.abs(v.x), ay = Math.abs(v.y), az = Math.abs(v.z), m = s / 16;
    if (ay > ax && ay > az) uv.setXY(i, v.x * m, v.z * m); else if (ax > az) uv.setXY(i, v.z * m, v.y * m); else uv.setXY(i, v.x * m, v.y * m);
    v.multiplyScalar(s * (0.86 + f * 0.3 + e * 0.05 + pit)); pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  // smooth normals over the shared corners of the unindexed sphere
  const nor = g.getAttribute("normal"), sum = new Map<string, THREE.Vector3>(), key = (i: number) => `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
  for (let i = 0; i < pos.count; i++) { const q = key(i); (sum.get(q) ?? sum.set(q, new THREE.Vector3()).get(q)!).add(v.fromBufferAttribute(nor, i)); }
  for (let i = 0; i < pos.count; i++) { v.copy(sum.get(key(i))!).normalize(); nor.setXYZ(i, v.x, v.y, v.z); }
  const m = new THREE.Mesh(g, kitMaterial(moon ? "plaster" : "rock")); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
};
