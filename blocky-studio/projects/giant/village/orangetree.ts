// A big old orange tree that can sway to a beat. {x, z, s, danceAt: frame of beat 0, amp, petals}
import * as THREE from "three";
import { Kit } from "./kit";
import { hash01 } from "../core/rng";
import { BEAT } from "../anim/orange";
export const orangeTree = (p: Record<string, any>) => {
  const root = new THREE.Group(), parts: { g: THREE.Group; y: number; s: number }[] = [], s = p.s ?? 1;
  const add = (y: number, seed: number, fn: (k: Kit) => void) => { const k = new Kit(); k.at(0, 0, 0); fn(k); const g = k.build(); parts.push({ g, y, s: seed }); root.add(g); };
  add(0, 0, (k) => { k.cyl("wood", [0, 2.6, 0], 1.0, 0.72, 5.2, "#8a5a34", 12); for (let i = 0; i < 5; i++) k.cyl("wood", [Math.sin(i * 1.26) * 0.9, 0.35, Math.cos(i * 1.26) * 0.9], 0.42, 0.2, 1.1, "#8a5a34", 8, [Math.cos(i * 1.26) * 0.8, 0, -Math.sin(i * 1.26) * 0.8]); for (const [a, l] of [[0.75, 4], [-0.8, 4], [0.1, 4.4]] as const) k.cyl("wood", [Math.sin(a) * l * 0.45, 5 + Math.cos(a) * l * 0.4, a * 0.6], 0.5, 0.3, l, "#8a5a34", 9, [0, 0, -a]); });
  const lobes = [[0, 9.6, 0, 3.3], [2.9, 8.2, 0.5, 2.6], [-2.9, 8.3, 0.3, 2.7], [0.5, 7.7, 2.3, 2.5], [-0.4, 8, -2.4, 2.5], [1.5, 11.4, -0.3, 2.2], [-1.5, 11.2, 0.6, 2.2]];
  lobes.forEach(([x, y, z, r], i) => add(5, i + 1, (k) => { k.ball("leaf", [x, y, z], r, i % 3 ? "#4fae3a" : "#6ac84a", 3, [1, 0.9, 1]); for (let j = 0; j < 13; j++) { const a = hash01(i * 17 + j, 3) * 6.28, b = hash01(i * 17 + j, 4) * 1.7 - 0.75, q = Math.cos(b); k.ball("flat", [x + Math.sin(a) * q * r * 0.98, y + Math.sin(b) * r * 0.88, z + Math.cos(a) * q * r * 0.98], 0.36, j % 4 ? "#ff8a1e" : "#ffa53a", 2); } }));
  const n = p.petals ?? 0, pm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, side: THREE.DoubleSide }), pet = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.16, 6), pm); root.add(m); return m; });
  root.position.set(p.x ?? 12, 0, p.z ?? -21); root.scale.setScalar(s); root.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  return { object: root, update: (f: number) => {
    const on = p.danceAt !== undefined && f >= p.danceAt, b = on ? (f - p.danceAt) / BEAT : 0, amp = p.amp ?? 1, side = on ? Math.sin((b * Math.PI) / 1) * amp : 0, hit = on ? Math.exp(-(b % 1) * 4) * amp : 0;
    parts.forEach(({ g, y, s: q }) => { const w = Math.sin(f * 0.04 + q * 1.7) * 0.012; g.rotation.z = w + side * 0.075 * (q ? 1 : 0.55); g.position.y = q ? hit * -0.28 + (q % 2 ? hit : 0) * 0.12 : 0; g.rotation.y = on ? Math.sin((b * Math.PI) / 2) * 0.09 * amp * (q ? 1 : 0) : 0; g.scale.set(1 + hit * 0.02, 1 - hit * 0.03, 1 + hit * 0.02); void y; });
    pet.forEach((m, i) => { const t = (f * 0.0042 + hash01(i, 8)) % 1; m.position.set((hash01(i, 5) - 0.5) * 13 + Math.sin(f * 0.05 + i) * 0.7, 10 * (1 - t), (hash01(i, 6) - 0.5) * 11 + 2); m.rotation.set(f * 0.07 + i, f * 0.05 + i * 2, i); });
  } };
};
