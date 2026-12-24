// The big dark: a giant made of hundreds of runaway shadows. Every limb is covered in little shadow people whose eyes look out.
import * as THREE from "three";
import type { Avatar } from "../avatar/build";
import { hash01 } from "../core/rng";
import { Kit } from "./kit";

const TONES = ["#35298a", "#2b2172", "#3f329c", "#231a60"];
export const dressShade = (av: Avatar) => {
  let n = 0; const limbs: THREE.Mesh[] = [];
  av.root.traverse((o: any) => { if (o.isMesh && o.geometry.userData.limb) limbs.push(o); });
  for (const m of limbs) {
    const [w, h, d] = m.geometry.userData.limb as [number, number, number], k = new Kit(9), q = ++n, wide = w > 1.5, cols = wide ? 6 : 3, rows = 6;
    k.at(0, 0, 0);
    const person = (x: number, y: number, z: number, i: number, side: number) => {   // head, shoulders and eyes, poking out of the surface
      const r = (j: number) => hash01(i * 17 + j, q * 31 + side * 7), s = 0.13 + r(1) * 0.06, c = TONES[Math.floor(r(2) * 4)], out = side ? [side, 0] : [0, 1];
      k.soft("flat", [x + out[0] * 0.05, y, z + out[1] * 0.05], [s * 1.5, s * 1.6, s * 1.5], c, [0, 0, (r(3) - 0.5) * 0.7], 0.3);
      k.soft("flat", [x, y - s * 1.35, z], [s * 2.3, s * 1.5, s * 1.3], TONES[Math.floor(r(4) * 4)], [0, 0, (r(5) - 0.5) * 0.5], 0.25);
      for (const e of [-1, 1]) {
        const ex = side ? x + side * (0.05 + s * 0.76) : x + e * s * 0.36, ez = side ? z + e * s * 0.36 : z + 0.05 + s * 0.76;
        k.ball("glow", [ex, y + s * 0.15, ez], s * 0.25, "#f2ecff", 1, side ? [0.4, 1, 1] : [1, 1, 0.4]);
        k.ball("flat", [ex + (side ? side * s * 0.09 : 0), y + s * 0.12, ez + (side ? 0 : s * 0.09)], s * 0.11, "#0c0818", 0);
      }
    };
    for (let i = 0; i < cols * rows; i++) {
      const x = ((i % cols) + 0.5 + (hash01(i, q) - 0.5) * 0.7) / cols * w - w / 2, y = (Math.floor(i / cols) + 0.5 + (hash01(i, q + 50) - 0.5) * 0.7) / rows * h - h / 2;
      person(x, y, d / 2, i, 0);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) person(s * w / 2, (i + 0.5) / 8 * h - h / 2, (hash01(i, q + 90 + s) - 0.5) * d * 0.7, i + 60, s);
    m.add(k.build());
  }
  // wisps of dark standing up from the head and shoulders
  const k = new Kit(9), h = (i: number, j: number) => hash01(i * 13 + j, 5); k.at(0, 0, 0);
  for (let i = 0; i < 26; i++) { const a = h(i, 1) * Math.PI * 2, r = 0.15 + h(i, 2) * 0.4, t = 0.35 + h(i, 3) * 0.5; k.cyl("flat", [Math.cos(a) * r, 5.05 + t / 2 - r * 0.35, Math.sin(a) * r], 0.13, 0.01, t, TONES[i % 4], 7, [Math.sin(a) * r * 0.9, 0, -Math.cos(a) * r * 0.9]); }
  for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, x = s * (0.8 + h(i, 4) * 1.1), t = 0.25 + h(i, 5) * 0.4; k.cyl("flat", [x, 4 + t / 2, (h(i, 6) - 0.5) * 0.8], 0.14, 0.01, t, TONES[i % 4], 7, [0, 0, -s * 0.35]); }
  av.lean.add(k.build());
};
