// The night visitor: a huge shaggy beast. Every limb wears rows of overlapping fur locks; big ears, small horns, a pale belly, bare toes.
import * as THREE from "three";
import type { Avatar } from "../avatar/build";
import { hash01 } from "../core/rng";
import { Kit } from "./kit";

const FUR = ["#7a55d8", "#8a66e6", "#6a48c4", "#9a78f0"], TIP = "#4fd0d8", PALE = "#ead8ff", HORN = "#ffe2a0";
export const dressBeast = (av: Avatar) => {
  const PI = Math.PI; let n = 0; const limbs: THREE.Mesh[] = [];
  av.root.traverse((o: any) => { if (o.isMesh && o.geometry.userData.limb) limbs.push(o); });
  for (const m of limbs) {
    const [w, h, d] = m.geometry.userData.limb as [number, number, number], k = new Kit(9), q = ++n, body = w > 1.5, r = (i: number, j: number) => hash01(i * 13 + j, q * 7);
    k.at(0, 0, 0); let i = 0; const rows = Math.round(h / 0.2), len = 0.42;
    for (let y = 0; y < rows; y++) for (const [ax, sg] of [[2, 1], [2, -1], [0, 1], [0, -1]] as const) {
      const W = ax === 2 ? w : d, cols = Math.round(W / 0.2);
      for (let x = 0; x < cols; x++) {
        i++; const u = ((x + 0.5 + (y % 2) * 0.5 + (r(i, 1) - 0.5) * 0.5) / cols - 0.5) * W, v = h / 2 - ((y + r(i, 2) * 0.6) / rows) * h * 0.94 - 0.08, off = 0.02 + r(i, 3) * 0.03;
        const belly = body && ax === 2 && sg > 0 && Math.hypot(u / 0.62, (v + 0.1) / 0.8) < 1, c = belly ? PALE : y > rows - 3 && !body ? TIP : FUR[Math.floor(r(i, 4) * 4)];
        const tilt = 0.32 + r(i, 5) * 0.25, tw = (r(i, 6) - 0.5) * 0.5, L = len * (0.8 + r(i, 7) * 0.5);
        const p: [number, number, number] = ax === 2 ? [u, v - L * 0.3, sg * (d / 2 + off)] : [sg * (w / 2 + off), v - L * 0.3, u];
        k.cyl("flat", p, 0.012, 0.11, L, c, 5, ax === 2 ? [-sg * tilt, 0, tw] : [tw, 0, sg * tilt]);
      }
    }
    if (body) for (let t = 0; t < 70; t++) { const a = r(t, 8) * PI * 2, e = Math.sqrt(r(t, 9)); k.cyl("flat", [Math.cos(a) * e * w * 0.48, h / 2 + 0.06, Math.sin(a) * e * d * 0.46], 0.11, 0.012, 0.36, FUR[t % 4], 5, [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]); }
    if (!body) for (let t = 0; t < 26; t++) { const a = r(t, 8) * PI * 2, e = Math.sqrt(r(t, 9)) * 0.45; k.cyl("flat", [Math.cos(a) * e * w, h / 2 + 0.05, Math.sin(a) * e * d], 0.1, 0.012, 0.3, FUR[t % 4], 5, [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9]); }
    m.add(k.build());
  }
  // head: a mane round the face, a tuft on top, two huge ears for listening, two horns
  const k = new Kit(9), h = (i: number, j: number) => hash01(i * 13 + j, 5);
  for (let i = 0; i < 90; i++) { const a = PI * (0.18 + 1.64 * h(i, 1)), y = 0.02 + h(i, 2) * 1.12, R = 0.6; k.cyl("flat", [Math.sin(a) * R, y, Math.cos(a) * R], 0.012, 0.12, 0.42, FUR[i % 4], 5, [-Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4]); }
  for (let i = 0; i < 60; i++) { const a = h(i, 3) * PI * 2, e = Math.sqrt(h(i, 4)) * 0.55, t = 0.34 + h(i, 5) * 0.3; k.cyl("flat", [Math.cos(a) * e, 1.24 + t * 0.3 - e * 0.1, Math.sin(a) * e], 0.12, 0.012, t, i % 9 ? FUR[i % 4] : TIP, 5, [Math.sin(a) * e * 1.6, 0, -Math.cos(a) * e * 1.6]); }
  for (const s of [-1, 1]) {
    k.ball("flat", [s * 0.92, 0.95, -0.05], 0.4, FUR[0], 3, [0.95, 1.25, 0.35]); k.ball("flat", [s * 0.93, 0.93, 0.05], 0.29, "#ff9ac0", 3, [0.9, 1.25, 0.32]);
    for (let i = 0; i < 9; i++) { const a = -0.6 + (i / 8) * 2.6; k.cyl("flat", [s * (0.92 + Math.cos(a) * 0.36), 0.95 + Math.sin(a) * 0.48, -0.06], 0.08, 0.01, 0.24, FUR[i % 4], 5, [0, 0, s * (a - PI / 2)]); }
    k.cyl("flat", [s * 0.36, 1.48, 0.12], 0.13, 0.08, 0.26, HORN, 12, [0, 0, -s * 0.25]); k.cyl("flat", [s * 0.43, 1.7, 0.12], 0.08, 0.015, 0.26, "#fff4d0", 12, [0, 0, -s * 0.1]);
  }
  const head = k.build(); av.head.children.slice(1).forEach((c) => av.head.remove(c)); av.head.add(head);
};
