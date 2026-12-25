// Cardboard boxes of any size that fall from the sky (parachute, opening lids), and "rig": a group of props that moves, tips over and gets squashed.
import * as THREE from "three";
import { Kit } from "./kit";
import { track } from "./moon";
import { buildProps } from "./props";

const D2 = Math.PI / 180;
export const carton = (p: Record<string, any>) => {
  const w: number = p.w ?? 3, h: number = p.h ?? 2.6, d: number = p.d ?? 3, t = Math.min(w, h, d) * 0.045, C = "#d49a5a", CI = "#b87e44", TP = "#f0dcb0", u = Math.min(w, h), root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const make = (fn: (k: Kit) => void) => { const k = new Kit(); k.at(0, 0, 0); fn(k); return k.build(); };
  body.add(make((k) => {
    k.box("plaster", [0, t / 2, 0], [w, t, d], CI); k.box("plaster", [0, h / 2, -d / 2 + t / 2], [w, h, t], C); for (const s of [-1, 1]) k.box("plaster", [s * (w / 2 - t / 2), h / 2, 0], [t, h, d], s > 0 ? C : "#c88e50");
    if (p.front !== false) {
      const z = d / 2, L = (x: number, y: number, a: number, b: number, c = "#8a5226") => k.box("flat", [x, y, z + 0.012 * u], [a, b, 0.02 * u], c); k.box("plaster", [0, h / 2, z - t / 2], [w, h, t], C); L(0, h * 0.86, u * 0.2, h * 0.28, TP);
      for (const s of [-1, 1]) { const x = w / 2 - u * 0.24 + s * u * 0.075; L(x, h * 0.25, u * 0.03, u * 0.15); for (const q of [-1, 1]) k.box("flat", [x + q * u * 0.024, h * 0.25 + u * 0.062, z + 0.012 * u], [u * 0.028, u * 0.075, 0.02 * u], "#8a5226", [0, 0, q * 0.75]); } L(w / 2 - u * 0.24, h * 0.25 - u * 0.11, u * 0.26, u * 0.025);
      L(-w / 2 + u * 0.27, h * 0.27, u * 0.38, u * 0.26, "#fffaf0"); for (let i = 0; i < 3; i++) L(-w / 2 + u * 0.27, h * 0.27 + u * (0.07 - i * 0.065), u * (0.28 - i * 0.05), u * 0.022, "#5a5a6a");
    }
  }));
  const lids = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([sx, sz]) => { const g = new THREE.Group(), full = sz ? d / 2 : w / 2, len = p.fold ? Math.min(full, h * 0.38) : full, wide = sz ? w : d * 0.98; g.position.set(sx * w / 2, h + (sz ? 0 : t), sz * d / 2); g.add(make((k) => { k.box("plaster", [-sx * len / 2, 0, -sz * len / 2], sz ? [wide, t, len] : [len, t, wide], sz ? CI : C); if (sx) k.box("flat", [-sx * len * 0.94, t * 0.6, 0], [len * 0.12, t * 0.2, d * 0.98], TP); })); body.add(g); return { g, sx, sz }; });
  let chute: THREE.Group | null = null;
  if (p.chute) { chute = make((k) => { const R = u * 1.15, y = h + u * 1.7, col = p.chute === true ? "#ff5a4a" : p.chute; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; k.ball("flat", [Math.sin(a) * R * 0.52, y, Math.cos(a) * R * 0.52], R * 0.52, i % 2 ? "#ffffff" : col, 3, [1, 0.8, 1]); } k.ball("flat", [0, y + R * 0.16, 0], R * 0.62, col, 3, [1, 0.62, 1]); for (const x of [-1, 1]) for (const z of [-1, 1]) { const A = new THREE.Vector3(x * w * 0.46, h, z * d * 0.46), B = new THREE.Vector3(x * R * 0.6, y, z * R * 0.6), m = A.clone().add(B).multiplyScalar(0.5), v = B.clone().sub(A), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize())); k.cyl("flat", [m.x, m.y, m.z], u * 0.012, u * 0.012, v.length(), "#f4f4f4", 6, [e.x, e.y, e.z]); } }); body.add(chute); }
  const update = (f: number) => {
    const [x, y, z] = track(p.path, f, [p.x ?? 0, p.y ?? 0, p.z ?? 0]), [o] = track(p.open, f, [0]), [s] = track(p.scales, f, [1]), [sq] = track(p.squash, f, [1]);
    root.position.set(x, y, z); root.rotation.set(0, (p.yaw ?? 0) * D2, (p.sway ?? 0) * Math.sin(f * 0.11)); root.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq)); body.position.x = p.shake ? Math.sin(f * 2.7) * p.shake : 0;
    for (const l of lids) { const a = o * (p.fold ? 3.85 : l.sz ? 2.25 : 2.5); l.g.rotation.set(l.sz ? l.sz * a : 0, 0, l.sx ? -l.sx * a : 0); } if (chute) chute.visible = p.cut === undefined || f < p.cut;
  };
  update(0); return { object: root, update };
};
/** props around the origin; path, tilts (roll) and pitches in degrees, spins, scales, squash (height) are keyed by frame */
export const rig = (p: Record<string, any>) => {
  const g = new THREE.Group(); g.add(buildProps((p.items ?? []) as any[]));
  const update = (f: number) => { const [x, y, z] = track(p.path, f, [p.x ?? 0, p.y ?? 0, p.z ?? 0]), [r] = track(p.tilts, f, [p.tilt ?? 0]), [q] = track(p.pitches, f, [p.pitch ?? 0]), [w] = track(p.spins, f, [p.yaw ?? 0]), [s] = track(p.scales, f, [p.s ?? 1]), [sq] = track(p.squash, f, [1]); const b = p.bounce ? Math.abs(Math.sin((f / p.bounce) * Math.PI)) * (p.bounceH ?? 8) : 0; g.position.set(x, y + b, z); g.rotation.set(q * D2, w * D2, r * D2, "YXZ"); g.scale.set(s, s * sq, s); };
  update(0); return { object: g, update };
};
