// The giant: a hill that got up. Rough boulders for limbs, moss and grass on every upper side, trees, flowers and a rope belt.
import * as THREE from "three";
import { hash01 } from "../core/rng";
import { fbm3 } from "./noise";
import type { Avatar } from "../avatar/build";
import { Kit, kitMaterial } from "./kit";

const rock = new THREE.Color("#b3b8a0"), rockD = new THREE.Color("#7f8874"), moss = new THREE.Color("#6cc03e"), mossD = new THREE.Color("#3f9434");
const stone = new THREE.Color("#d3cfc6"), stoneD = new THREE.Color("#8f8c88");
const limbs = new Map<string, THREE.BufferGeometry>();
export const boulder = (w: number, h: number, d: number, seed: number, leg: boolean, carved = false) => {   // carved: smoother, paler, moss only in patches
  const key = [w, h, d, seed, carved].join(); let g = limbs.get(key); if (g) return g;
  const n = 16; g = new THREE.BoxGeometry(w, h, d, Math.round(n * w), Math.round(n * h), Math.round(n * d));
  const pos = g.getAttribute("position"), uv = g.getAttribute("uv"), nor = g.getAttribute("normal"), col = new Float32Array(pos.count * 3), c = new THREE.Color(), v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i); const nx = nor.getX(i), ny = nor.getY(i), ax = Math.abs(nx) > 0.5;
    uv.setXY(i, ((ax ? v.z : v.x) * 14) / 16 + seed * 0.13, (Math.abs(ny) > 0.5 ? v.z * 14 : v.y * 14) / 16);
    const r = 0.13, q = new THREE.Vector3(THREE.MathUtils.clamp(v.x, -w / 2 + r, w / 2 - r), THREE.MathUtils.clamp(v.y, -h / 2 + r, h / 2 - r), THREE.MathUtils.clamp(v.z, -d / 2 + r, d / 2 - r)), o = v.clone().sub(q).normalize();
    const f = fbm3(v.x * 2.6 + seed * 9, v.y * 2.6, v.z * 2.6), fine = fbm3(v.x * 7 + seed, v.y * 7, v.z * 7);
    const t = v.clone(); v.copy(q).addScaledVector(o, r + (f - 0.5) * (carved ? 0.035 : 0.13) + (fine - 0.5) * (carved ? 0.02 : 0.045)); pos.setXYZ(i, v.x, v.y, v.z);
    const up = THREE.MathUtils.smoothstep(t.y / h + 0.5, leg ? 0.7 : 0.55, 1.05) * 0.5 + Math.max(0, ny) * 0.5 + Math.max(0, nx) * 0.16, m = THREE.MathUtils.smoothstep(f + up * (carved ? 0.42 : 0.75), 0.66, 0.78);
    c.copy(carved ? stoneD : rockD).lerp(carved ? stone : rock, THREE.MathUtils.clamp(fine * 1.7 - 0.3, 0, 1)).lerp(mossD.clone().lerp(moss, THREE.MathUtils.clamp(fine * 2 - 0.4, 0, 1)), m); col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); limbs.set(key, g); return g;
};

export const dressGiant = (av: Avatar, seed: number, trees: boolean) => {
  const mat = kitMaterial("rock"); let n = 0;
  av.root.traverse((o: any) => { if (!o.isMesh || !o.geometry.userData.limb) return; const [w, hh, d] = o.geometry.userData.limb; o.geometry = boulder(w, hh, d, ++n, w < 1); o.material = mat; });
  const k = new Kit(9), h = (i: number, q: number) => hash01(i * 13 + q, seed), PI = Math.PI;
  // a mop of bushes for hair, bushy brows of moss
  for (let i = 0; i < 30; i++) { const a = i * 2.4, u = (i + 0.5) / 30, q = 0.56 * Math.sqrt(u); const z = Math.sin(a) * q; k.ball("leaf", [Math.cos(a) * q * 1.12, 1.24 - u * 0.2 + (z < -0.1 ? -0.2 : 0.02), z - 0.03], 0.17 + h(i, 5) * 0.07, ["#5fc73a", "#46ad3c", "#7bdc4c"][i % 3], 2); }
  for (let i = 0; i < 12; i++) k.ball("leaf", [Math.cos(i * 0.52 + PI) * 0.6, 0.62 + (i % 3) * 0.16, -0.12 - Math.abs(Math.sin(i * 0.52)) * 0.45], 0.19, "#46ad3c", 2);
  for (const [x, y, c] of [[0.42, 1.2, "#ff6a9a"], [-0.3, 1.3, "#ffd23a"], [0.05, 1.27, "#ffffff"], [-0.52, 1.14, "#ff8a4a"]] as const) k.ball("flat", [x, y, 0.5], 0.055, c, 1);
  const hair = k.build(); av.head.children.slice(1).forEach((c) => av.head.remove(c)); av.head.add(hair);
  // belt of rope, a wooden buckle, scattered flowers and grass
  for (let i = 0; i < 22; i++) { const x = -1.02 + i * 0.097; k.cyl("wood", [x, 2.12, 0.53], 0.06, 0.06, 0.15, i % 2 ? "#e0b070" : "#c8944e", 7, [0, 0, 0.7]); k.cyl("wood", [x, 2.12, -0.53], 0.06, 0.06, 0.15, "#c8944e", 7, [0, 0, 0.7]); } for (const s of [-1, 1]) k.box("wood", [s * 1.03, 2.12, 0], [0.1, 0.12, 1.08], "#d8a460"); k.box("wood", [0, 2.12, 0.6], [0.36, 0.3, 0.1], "#a9683a"); k.box("flat", [0, 2.12, 0.655], [0.16, 0.12, 0.03], "#ffd23a");
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, x = s * (1.05 + h(i, 1) * 0.85), z = (h(i, 2) - 0.5) * 0.85; k.ball("leaf", [x, 4.02, z], 0.07 + h(i, 3) * 0.09, i % 3 ? "#5fc73a" : "#7bdc4c", 1, [1, 0.7, 1]); if (i % 4 === 0) k.ball("flat", [x, 4.13, z + 0.04], 0.03, ["#ff6a9a", "#ffd23a", "#ffffff"][i % 3], 0); }
  if (trees) for (let i = 0; i < 34; i++) {
    const y = 0.1 + h(i, 1) * 3.7, X = y < 2 ? 1 : 2, z = (h(i, 2) - 0.5) * 0.8, s = 0.7 + h(i, 3) * 0.7, R: [number, number, number] = [0, 0, -PI / 2];
    k.cyl("wood", [X + 0.07 * s, y, z], 0.03 * s, 0.022 * s, 0.18 * s, "#9a6238", 6, R);
    if (i % 2) for (let q = 0; q < 3; q++) k.cyl("leaf", [X + (0.18 + q * 0.1) * s, y, z], (0.13 - q * 0.03) * s, 0.005, 0.15 * s, ["#3a9a44", "#45ab4a", "#55bd52"][q], 8, R); else { k.ball("leaf", [X + 0.27 * s, y, z], 0.13 * s, "#5fc73a", 1); k.ball("leaf", [X + 0.2 * s, y + 0.08 * s, z + 0.03], 0.09 * s, "#7bdc4c", 1); k.ball("leaf", [X + 0.21 * s, y - 0.08 * s, z - 0.02], 0.09 * s, "#46ad3c", 1); }
  }
  av.lean.add(k.build());
  const hm = av.headMat, rk = kitMaterial("rock"); hm.normalMap = rk.normalMap!.clone(); hm.normalMap.repeat.set(3, 1); hm.normalScale.set(0.9, 0.9); hm.roughness = 0.9;
};
