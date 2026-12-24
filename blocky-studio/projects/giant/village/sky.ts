// The neighbour who holds up the sky: cloud beard and hair, patched dungarees, a bird's nest on his head. Also loose clouds and the moon.
import * as THREE from "three";
import type { Avatar } from "../avatar/build";
import { hash01 } from "../core/rng";
import { Kit } from "./kit";

const PUFF = ["#ffffff", "#f3f8ff", "#e6f0fc"], DENIM = "#4a7ac8", PATCH = ["#ffd23a", "#ff7a5a", "#6fd08a", "#ff9ac0"];
export const dressSky = (av: Avatar) => {
  const PI = Math.PI, limbs: THREE.Mesh[] = []; let n = 0;
  av.root.traverse((o: any) => { if (o.isMesh && o.geometry.userData.limb) limbs.push(o); });
  for (const m of limbs) {
    const [w, h, d] = m.geometry.userData.limb as [number, number, number], k = new Kit(9), q = ++n, r = (i: number) => hash01(i, q * 7); k.at(0, 0, 0);
    if (w > 1.5) {
      k.soft("plaster", [0, -0.3, d / 2 + 0.03], [1.36, 1.36, 0.1], DENIM, [0, 0, 0], 0.05); k.soft("plaster", [0, -0.92, 0], [w + 0.1, 0.24, d + 0.1], "#3a62a8", [0, 0, 0], 0.04);
      k.soft("plaster", [0, -0.24, d / 2 + 0.1], [0.8, 0.5, 0.06], "#5e8edc", [0, 0, 0], 0.03); k.soft("plaster", [0.42, -0.72, d / 2 + 0.1], [0.36, 0.3, 0.05], PATCH[0], [0, 0, 0.15], 0.02);
      for (const s of [-1, 1]) { k.soft("plaster", [s * 0.56, 0.64, d / 2 + 0.04], [0.24, 0.8, 0.09], DENIM, [0, 0, s * 0.12], 0.03); k.soft("plaster", [s * 0.62, h / 2 + 0.03, 0], [0.24, 0.08, d + 0.12], DENIM, [0, 0, 0], 0.03); k.cyl("flat", [s * 0.52, 0.28, d / 2 + 0.12], 0.1, 0.1, 0.06, "#ffd23a", 16, [PI / 2, 0, 0]); }
      for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1; k.ball("flat", [s * (0.72 + r(i) * 0.3), h / 2 + 0.04 + r(i + 20) * 0.12, (r(i + 40) - 0.5) * d], 0.14 + r(i + 60) * 0.12, PUFF[i % 3], 2, [1, 0.8, 1]); }
    } else {
      // knees and elbows: stitched patches; a turned-up cuff
      const c = PATCH[q % 4]; k.soft("plaster", [0, 0.05, d / 2 + 0.03], [0.5, 0.46, 0.07], c, [0, 0, 0.12], 0.03); for (let i = 0; i < 4; i++) k.box("flat", [-0.18 + i * 0.12, 0.33, d / 2 + 0.05], [0.03, 0.12, 0.03], "#ffffff", [0, 0, 0.12]);
      k.soft("plaster", [0, -h / 2 + 0.44, 0], [w + 0.08, 0.18, d + 0.08], "#ffffff", [0, 0, 0], 0.05);
    }
    m.add(k.build());
  }
  const k = new Kit(9), r = (i: number, j: number) => hash01(i * 13 + j, 5); k.at(0, 0, 0);
  for (let i = 0; i < 26; i++) { const a = -1.75 + (i / 25) * 3.5, e = Math.abs(a) / 1.75; k.ball("flat", [Math.sin(a) * 0.66, -0.17 + e * e * 0.78, Math.cos(a) * 0.6], 0.16 + r(i, 1) * 0.05, PUFF[i % 3], 2); }
  for (let i = 0; i < 26; i++) { const u = r(i, 2), a = (r(i, 3) - 0.5) * 1.5 * (1 - u * 0.6); k.ball("flat", [Math.sin(a) * 0.62, -0.3 - u * 0.5, 0.5 + Math.cos(a) * 0.14], 0.21 - u * 0.08, PUFF[i % 3], 2); }
  for (let i = 0; i < 60; i++) { const a = r(i, 4) * PI * 2, e = Math.sqrt(r(i, 5)), front = Math.cos(a) * e > 0.5; k.ball("flat", [Math.sin(a) * e * 0.66, 1.22 - e * e * (front ? 0.02 : 0.2), Math.cos(a) * e * 0.62 - 0.04], 0.19 + r(i, 6) * 0.08, PUFF[i % 3], 2); }
  for (let i = 0; i < 30; i++) { const a = PI * (0.42 + 1.16 * r(i, 7)); k.ball("flat", [Math.sin(a) * 0.66, 0.25 + r(i, 8) * 0.9, Math.cos(a) * 0.62], 0.2, PUFF[i % 3], 2); }
  for (const s of [-1, 1]) k.ball("flat", [s * 0.72, 0.62, 0.05], 0.17, "#ffbf94", 3, [0.6, 1.2, 1]);
  // the nest: twigs, three eggs' worth of birds
  for (let i = 0; i < 34; i++) { const a = (i / 34) * PI * 2; k.cyl("flat", [0.15 + Math.cos(a) * 0.27, 1.5 + r(i, 9) * 0.12, Math.sin(a) * 0.27], 0.02, 0.02, 0.36, i % 2 ? "#9a6a3a" : "#7a4e2a", 5, [PI / 2, 0, a + (r(i, 10) - 0.5)]); }
  for (const [x, z, c] of [[0.05, 0.05, "#ff6a5a"], [0.27, 0.08, "#ffd23a"], [0.16, -0.1, "#5ac0ff"]] as [number, number, string][]) { k.ball("flat", [x, 1.62, z], 0.11, c, 2, [1, 1.2, 1]); k.cyl("flat", [x, 1.64, z + 0.12], 0.005, 0.035, 0.08, "#ff9a1e", 5, [PI / 2, 0, 0]); for (const s of [-1, 1]) k.ball("flat", [x + s * 0.045, 1.68, z + 0.09], 0.02, "#14121a", 1); }
  const head = k.build(); av.head.children.slice(1).forEach((c) => av.head.remove(c)); av.head.add(head);
};

/** a puffy cloud, flat underneath, s studs across */
export const cloud = (k: Kit, x: number, y: number, z: number, s: number, seed: number) => {
  for (let i = 0; i < 22; i++) { const a = hash01(i, seed) * Math.PI * 2, e = Math.sqrt(hash01(i + 40, seed)), R = s * (0.24 - e * 0.1) * (0.8 + hash01(i + 80, seed) * 0.4); k.ball("flat", [x + Math.cos(a) * e * s * 0.42, y + R * 0.55 + (1 - e) * s * 0.1, z + Math.sin(a) * e * s * 0.24], R, PUFF[i % 3], 3, [1.1, 0.85, 1]); }
};
