// Pets that grow with love: a duck, a dog, a cat, a goldfish and a hamster of any size, and the flood that comes for them.
import * as THREE from "three";
import { hash01 } from "../core/rng";
import { makeEye, poseEye } from "./alive";
import { buttonState, makeButton } from "./buttons";
import { Kit } from "./kit";
import { track } from "./moon";
import { house } from "./pieces";

type V3 = [number, number, number];
const SKIN = ["#e8b48a", "#c68a5e", "#8a5a3c", "#f0cfae"], CLOTH = ["#e2483a", "#3a7ad8", "#3aa86a", "#ffb02a", "#8a4ac0", "#ff7ab8", "#2a9a9a", "#f4f4f4"];
/** a small cheering blocky person, h studs tall */
const person = (k: Kit, x: number, y: number, z: number, h: number, i: number) => {
  const u = h / 5.4, c = CLOTH[i % 8], s = SKIN[(i * 3) % 4], up = i % 3 !== 0;
  for (const q of [-1, 1]) { k.box("flat", [x + q * 0.5 * u, y + u, z], [0.95 * u, 2 * u, u], ["#3a4a7a", "#4a4038", "#5a3a6a"][i % 3]); k.box("flat", [x + q * 1.5 * u, y + (up ? 4.6 : 3) * u, z], [0.95 * u, 2 * u, u], c); k.box("flat", [x + q * 0.25 * u, y + 4.75 * u, z + 0.62 * u], [0.16 * u, 0.24 * u, 0.06 * u], "#17141f"); }
  k.box("flat", [x, y + 3 * u, z], [2 * u, 2 * u, u], c); k.soft("flat", [x, y + 4.6 * u, z], [1.2 * u, 1.2 * u, 1.2 * u], s, [0, 0, 0], 0.25 * u); k.soft("flat", [x, y + 5.2 * u, z - 0.08 * u], [1.35 * u, 0.5 * u, 1.35 * u], ["#2a1a14", "#c9803a", "#eceae4", "#e0301e"][i % 4], [0, 0, 0], 0.2 * u);
};
type Part = { g: THREE.Group; base: V3 };

export const pet = (p: Record<string, any>, seed: number) => {
  const kind: string = p.kind ?? "duck", root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const part = (at: V3, fn: (k: Kit) => void, to: THREE.Object3D = body): Part => { const k = new Kit(); k.at(0, 0, 0); fn(k); const g = k.build(); g.position.set(...at); to.add(g); return { g, base: at }; };
  const legs: Part[] = [], wings: Part[] = []; let tail: Part | null = null, jaw: Part | null = null, jawMax = 0.5, col: string = p.color, eyeAt: [number, number, number, number][] = []; const head = new THREE.Group(); body.add(head); let btn: ReturnType<typeof makeButton> | null = null;
  const mouths: THREE.Mesh[] = [];
  const smile = (at: V3, r: number) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.2, 8, 24, Math.PI), new THREE.MeshStandardMaterial({ color: "#2a1a20" })); m.rotation.z = Math.PI; m.position.set(...at); head.add(m); if (kind === "cat") mouths.push(m); };
  if (kind === "duck") {
    col ??= "#ffd440"; const dk = "#f4bc28", O = "#ff8a1e"; head.position.set(0, 7.6, 1.8);
    part([0, 0, 0], (k) => { k.ball("plaster", [0, 4, -0.5], 3.6, col, 4, [1, 0.85, 1.22]); k.ball("plaster", [0, 4.4, 1.6], 2.5, col, 4); k.cyl("plaster", [0, 6, 1.8], 1.75, 1.4, 2.2, col, 28); for (const [a, b] of [[0, 1.3], [-0.9, 0.95], [0.9, 0.95]]) k.cyl("plaster", [a, 5.4, -4.9], b * 0.62, 0.08, 2.5, dk, 14, [-0.9, 0, -a * 0.35]); });
    part([0, 0, 0], (k) => { k.ball("plaster", [0, 0.5, 0], 2.05, col, 4); k.soft("flat", [0, 0.1, 2.35], [2.2, 0.5, 1.9], O, [0.08, 0, 0], 0.24); k.ball("flat", [-0.4, 0.36, 3.0], 0.1, "#a84a10", 1); k.ball("flat", [0.4, 0.36, 3.0], 0.1, "#a84a10", 1); for (const [a, h] of [[-0.28, 1.3], [0.1, 1.75], [0.42, 1.0]]) k.cyl("plaster", [a, 2.6 + h * 0.3, -0.1], 0.16, 0.03, h, dk, 8, [-0.2, 0, -a * 1.4]); for (const s of [-1, 1]) k.ball("flat", [s * 1.5, 0.05, 1.35], 0.36, "#ff9a5a", 3, [0.8, 0.7, 0.5]); }, head);
    jaw = part([0, -0.2, 1.5], (k) => { k.soft("flat", [0, -0.1, 0.75], [1.9, 0.34, 1.6], "#e8701a", [0, 0, 0], 0.16); k.soft("flat", [0, 0.09, 0.7], [1.3, 0.1, 1.2], "#ff6a7a", [0, 0, 0], 0.04); }, head); jawMax = 0.6;
    for (const s of [-1, 1]) { wings.push(part([s * 3.3, 5.2, 0.4], (k) => { k.ball("plaster", [s * 0.25, -1.2, -1.0], 1.9, dk, 3, [0.32, 0.85, 1.35]); k.ball("plaster", [s * 0.3, -1.5, -2.6], 1.1, dk, 3, [0.3, 0.7, 1.4]); })); legs.push(part([s * 1.5, 1.9, 0.1], (k) => { k.cyl("flat", [0, -0.9, 0], 0.3, 0.34, 1.8, O, 14); k.soft("flat", [0, -1.7, 0.7], [1.5, 0.35, 2.1], O, [0, 0, 0], 0.16); for (const q of [-1, 0, 1]) k.soft("flat", [q * 0.52, -1.7, 1.75], [0.46, 0.34, 0.6], O, [0, 0, 0], 0.15); }, root)); }
    eyeAt = [[-0.95, 1.15, 1.55, p.ugly ? 0.85 : 0.72], [0.95, 1.15 + (p.ugly ? 0.16 : 0), 1.55, p.ugly ? 0.6 : 0.72]];
  } else if (kind === "chicken") {
    col ??= "#ffffff"; const dk = p.dark ?? "#e6e6ee", O = "#ffb01e", RD = "#f0342e"; head.position.set(0, 5.3, 1.2);
    part([0, 0, 0], (k) => { k.ball("plaster", [0, 3.0, -0.1], 2.25, col, 4, [0.95, 0.95, 1.15]); k.ball("plaster", [0, 3.9, 1.0], 1.45, col, 4); for (const [a, h] of [[-0.7, 2.0], [-0.25, 2.6], [0.25, 2.6], [0.7, 2.0]]) k.ball("plaster", [a, 4.0 + h * 0.35, -2.5], 0.75, dk, 3, [0.45, 1.5, 0.7]); if (p.shirt) k.cyl("plaster", [0, 2.9, -0.1], 2.05, 2.22, 1.7, p.shirt, 30, [0, 0, 0]); });
    part([0, 0, 0], (k) => { k.ball("plaster", [0, 0, 0], 1.35, col, 4); for (const [z, r] of [[0.75, 0.42], [0.2, 0.52], [-0.4, 0.44]]) k.ball("flat", [0, 1.45, z], r, RD, 3, [0.45, 1, 0.9]); k.cyl("flat", [0, -0.02, 1.62], 0.5, 0.05, 1.0, O, 4, [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) k.ball("flat", [s * 0.2, -0.85, 1.25], 0.3, RD, 3, [0.7, 1.3, 0.6]); if (p.hair) for (const [a, h] of [[-0.75, 0.9], [-0.42, 1.25], [0.42, 1.25], [0.75, 0.9]]) k.cyl("plaster", [a, 1.15 + h * 0.3, 0.15], 0.34, 0.03, h, p.hair, 8, [0.15, 0, -a * 0.7]); }, head);
    jaw = part([0, -0.22, 1.2], (k) => k.cyl("flat", [0, -0.05, 0.4], 0.36, 0.05, 0.75, "#e8901a", 4, [Math.PI / 2, 0, 0]), head); jawMax = 0.75;
    for (const s of [-1, 1]) { wings.push(part([s * 2.0, 3.7, 0.2], (k) => { k.ball("plaster", [s * 0.15, -0.8, -0.4], 1.25, dk, 3, [0.3, 0.85, 1.2]); k.ball("plaster", [s * 0.18, -1.1, -1.4], 0.75, dk, 3, [0.3, 0.7, 1.2]); })); legs.push(part([s * 0.85, 1.1, 0.1], (k) => { k.cyl("flat", [0, -0.5, 0], 0.15, 0.15, 1.1, O, 10); for (const q of [-0.45, 0, 0.45]) k.soft("flat", [q * 0.8, -1.0, 0.45], [0.22, 0.2, 1.0], O, [0, q, 0], 0.09); k.soft("flat", [0, -1.0, -0.3], [0.22, 0.2, 0.5], O, [0, 0, 0], 0.09); }, root)); }
    eyeAt = [[-0.62, 0.42, 0.98, 0.5], [0.62, 0.42, 0.98, 0.5]];
    if (p.button) { btn = makeButton(0.5); btn.g.position.set(0, 2.75, 2.42); btn.g.rotation.x = 0.1; body.add(btn.g); }
  } else if (kind === "fish") {
    col ??= "#ff8a2a"; head.position.set(0, 2.4, 0);
    part([0, 0, 0], (k) => { k.ball("plaster", [0, 2.4, 0], 2.4, col, 4, [0.85, 1, 1.25]); k.ball("plaster", [0, 1.7, 0.5], 1.9, "#ffe0b0", 3, [0.85, 0.9, 1.25]); k.cyl("plaster", [0, 4.9, -0.3], 1.1, 0.2, 1.3, "#ff6a1a", 12, [-0.4, 0, 0]); });
    tail = part([0, 2.5, -2.6], (k) => { for (const s of [-1, 1]) k.ball("plaster", [0, s * 1.0, -1.1], 1.3, "#ff6a1a", 3, [0.25, 0.9, 1.1]); });
    for (const s of [-1, 1]) wings.push(part([s * 2, 2, 0.4], (k) => k.ball("plaster", [s * 0.5, -0.5, -0.4], 0.9, "#ff6a1a", 3, [0.35, 0.8, 1.1])));
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.17, 10, 24), new THREE.MeshStandardMaterial({ color: "#e85a2a" })); m.position.set(0, -0.35, 3.0); head.add(m); eyeAt = [[-1.0, 0.75, 2.2, 0.7], [1.0, 0.75, 2.2, 0.7]];
  } else if (kind === "hamster") {
    col ??= "#e8a860"; head.position.set(0, 2.6, 0); const W = "#fff4e4";
    part([0, 0, 0], (k) => { k.ball("plaster", [0, 2.3, 0], 2.4, col, 4, [1, 0.96, 0.95]); k.ball("plaster", [0, 1.9, 0.75], 1.9, W, 4, [0.95, 0.92, 0.92]); for (const s of [-1, 1]) { k.ball("plaster", [s * 1.5, 4.3, -0.2], 0.62, col, 3, [1, 1, 0.5]); k.ball("flat", [s * 1.5, 4.3, 0.08], 0.36, "#ff9aa8", 3, [1, 1, 0.4]); k.soft("flat", [s * 1.0, 0.15, 1.3], [0.8, 0.35, 1.2], "#ff9aa8", [0, 0, 0], 0.16); } });
    for (const s of [-1, 1]) { wings.push(part([s * 1.25, 2.35, 2.0], (k) => k.ball("plaster", [0, 0, 0], 0.98, W, 3, [1, 0.85, 0.75]))); }
    part([0, 0, 0], (k) => { k.ball("flat", [0, 0.35, 2.62], 0.24, "#ff7a8a", 2); for (const s of [-1, 1]) k.soft("flat", [s * 0.17, -0.5, 2.75], [0.3, 0.5, 0.12], "#ffffff", [0, 0, 0], 0.05); }, head); eyeAt = [[-0.95, 0.85, 1.95, 0.55], [0.95, 0.85, 1.95, 0.55]];
  } else {
    const cat = kind === "cat"; col ??= cat ? "#8a8a9c" : "#d8925a"; const W = cat ? "#ffffff" : "#fff0d8", dk: string = p.dark ?? (cat ? "#5a5a6c" : "#7a4a2a"); head.position.set(0, 3.9, 1.7);
    part([0, 0, 0], (k) => { k.soft("plaster", [0, 2.5, -0.4], [2.3, 2.0, 4.2], col, [0, 0, 0], 0.7); k.soft("plaster", [0, 2.2, 1.3], [1.5, 1.6, 1.1], W, [0, 0, 0], 0.4); k.soft("flat", [0, 3.3, 1.2], [1.8, 0.4, 1.6], cat ? "#ffb02a" : "#e2382e", [0.3, 0, 0], 0.14); if (cat) for (const z of [-1.6, -0.7, 0.2]) k.soft("plaster", [0, 3.44, z], [1.6, 0.16, 0.4], dk, [0, 0, 0], 0.06); });
    part([0, 0, 0], (k) => { k.soft("plaster", [0, 0.4, 0], [2.5, 2.2, 2.1], col, [0, 0, 0], 0.6); k.soft("plaster", [0, -0.1, 1.25], [1.25, 0.95, cat ? 0.6 : 1.3], W, [0, 0, 0], 0.3); k.soft("flat", [0, 0.32, cat ? 1.58 : 1.95], cat ? [0.34, 0.24, 0.2] : [0.62, 0.42, 0.34], cat ? "#ff8aa0" : "#22202a", [0, 0, 0], 0.1); for (const s of [-1, 1]) { if (cat) { k.cyl("plaster", [s * 0.8, 1.75, 0], 0.55, 0.05, 1.0, col, 4, [0, 0.78, -s * 0.15]); for (const q of [-1, 1]) k.box("flat", [s * 1.1, -0.05 + q * 0.14, 1.5], [1.1, 0.05, 0.05], "#ffffff", [0, 0, s * q * 0.14]); } else k.soft("plaster", [s * 1.45, 0.35, -0.1], [0.5, 2.0, 1.1], dk, [0, 0, s * 0.14], 0.22); } }, head);
    if (cat) part([0, 0, 0], (k) => { for (const [a, l] of [[-0.42, 0.7], [0, 0.95], [0.42, 0.7]]) k.soft("plaster", [a, 1.42, 0.55 - l * 0.1], [0.2, 0.3, l], dk, [0.12, 0, 0], 0.08); for (const s of [-1, 1]) k.cyl("flat", [s * 0.8, 1.68, 0.12], 0.32, 0.03, 0.7, "#ff9aa8", 4, [0.1, 0.78, -s * 0.15]); if (p.tongue) k.soft("flat", [0, -0.62, 1.62], [0.42, 0.6, 0.14], "#ff6a8a", [-0.2, 0, 0], 0.07); }, head);
    smile([0, -0.36, cat ? 1.58 : 1.92], 0.24); tail = part([0, 3, -2.4], (k) => k.soft("plaster", [0, 0.8, -0.3], [0.5, cat ? 2.6 : 2.0, 0.5], col, [-0.4, 0, 0], 0.22));
    for (const z of [1, -1.6]) for (const s of [-1, 1]) legs.push(part([s * 0.75, 1.9, z], (k) => { k.soft("plaster", [0, -0.8, 0], [0.75, 1.9, 0.8], col, [0, 0, 0], 0.25); k.soft("plaster", [0, -1.65, 0.12], [0.86, 0.5, 1.05], W, [0, 0, 0], 0.2); })); eyeAt = [[-0.62, 0.85, 1.02, 0.46], [0.62, 0.85, 1.02, 0.46]];
  }
  if (p.roof) part([0, 2.5, 0], (k) => { const R = "#e2553d"; for (const s of [-1, 1]) k.box("shingle", [s * 1.7, 0.75, 0], [4.4, 0.36, 5.2], R, [0, 0, -s * 0.7]); k.gable("plaster", [0, -0.75, 2.2], 5.6, 2.4, 0.3, "#ffe2a8"); k.gable("plaster", [0, -0.75, -2.2], 5.6, 2.4, 0.3, "#ffe2a8"); k.box("wood", [0, 2.15, 0], [0.5, 0.3, 5.4], "#7a5236"); k.box("brick", [1.6, 1.9, -0.8], [0.8, 1.7, 0.8], "#fff4ee"); k.box("block", [1.6, 2.8, -0.8], [1.05, 0.25, 1.05], "#d5dae2"); }, head).g.rotation.z = -0.12;
  if (p.riders) part([0, 0, 0], (k) => { const h = p.rider ?? 1.6; for (let i = 0; i < p.riders; i++) { const x = (hash01(i, 1) * 2 - 1) * 2.4, z = -4 + hash01(i, 2) * 4.4, q = 1 - (x / 3.6) ** 2 - ((z + 0.5) / 4.4) ** 2; if (q < 0.1) continue; person(k, x, 4 + 3.06 * Math.sqrt(q) - 0.12, z, h, i); } });
  if (p.town) { const t = new THREE.Group(), k = new Kit(), Z = 0.115; t.position.set(0, 6.95, -1.5); t.scale.setScalar(Z); k.at(0, 0, 0); k.cyl("leaf", [0, -1.5, 0], 23, 25, 3, "#6cc24a", 40); const C = ["#ffd98a", "#ffc9b2", "#cfe6f5", "#fff1d6", "#f7c0cc", "#cfeccb", "#b8e0f8"], RF = ["#e2553d", "#4f7fb8", "#d9663a", "#3f8f86", "#c8483a"];
    [[-13, 8], [-14, -6], [0, -13], [13, -7], [13, 8], [0, 3]].forEach(([x, z], i) => house(k, { x, z, w: 10, d: 8, floors: 2 + (i % 2), seed: 30 + i, style: ["plaster", "siding", "timber"][i % 3], color: C[i], roof: RF[i % 5], lit: 0, awning: null, balcony: false } as any)); k.at(0, 0, 0); for (const [x, z] of [[-6, 14], [7, 14], [-6, -4], [6, -3], [-20, 1], [20, 1]]) { k.cyl("wood", [x, 2, z], 0.6, 0.5, 4, "#8a5a34", 8); k.ball("leaf", [x, 6, z], 2.8, "#4fae3e", 3); } for (let i = 0; i < 9; i++) person(k, -8 + i * 2.1, 0, 15 + (i % 3) * 2, 5, i); t.add(k.build()); body.add(t); }
  const E = eyeAt.map(([x, y, z, r]) => { const e = makeEye(1, col); e.brow.material = new THREE.MeshStandardMaterial({ color: "#7a5228" }); e.g.scale.setScalar(r); e.g.position.set(x, y, z); e.g.rotation.y = Math.sign(x) * 0.28; head.add(e.g); return e; });
  const update = (f: number) => {
    const [x, y, z] = track(p.path, f, [p.x ?? 0, p.y ?? 0, p.z ?? 0]), [s] = track(p.scales, f, [p.s ?? 1]), [yaw] = track(p.yaws, f, [p.yaw ?? 0]), [open] = track(p.flap, f, [0]), [duckY] = track(p.nod, f, [0]);
    const W = p.march ? (f / p.march) * Math.PI * 2 : 0, go = p.march && f >= (p.from ?? 0) && f < (p.until ?? 1e9) ? 1 : 0, hop = p.hop ? Math.abs(Math.sin((f / p.hop) * Math.PI)) * (p.hopH ?? 0.8) : 0, sh = p.shake ? p.shake * Math.sin(f * 2.3) : 0;
    root.position.set(x + sh * s, y + hop * s, z); root.scale.setScalar(Math.max(1e-3, s)); root.rotation.y = (yaw * Math.PI) / 180; const br = 1 + 0.014 * Math.sin(f * 0.12 + seed);
    body.scale.set(1 / br, br, 1 / br); body.position.y = go * Math.abs(Math.sin(W)) * 0.3; body.rotation.z = go * Math.sin(W) * (kind === "duck" ? 0.13 : 0.05) + (p.sway ?? 0) * Math.sin(f * 0.06); body.rotation.x = (p.sway ?? 0) * 0.6 * Math.sin(f * 0.043);
    legs.forEach((l, i) => { l.g.visible = !p.swim; const d = kind === "duck" || kind === "chicken" ? (i ? 1 : -1) : i % 3 ? 1 : -1; l.g.rotation.x = go * Math.sin(W) * d * 0.6; l.g.position.y = l.base[1] + go * Math.max(0, Math.cos(W) * d) * 0.35; });
    if (p.paw) { const [a] = track(p.paw, f, [0]), [b] = track(p.pawSide, f, [0]); legs[1].g.rotation.x = -a * Math.PI / 180; legs[1].g.rotation.z = b * Math.PI / 180; legs[1].g.position.y = legs[1].base[1] + Math.min(1, a / 60) * 0.5; legs[1].g.position.z = legs[1].base[2] + Math.min(1, a / 60) * 0.5; }
    if (tail) tail.g.rotation[kind === "fish" ? "y" : "z"] = Math.sin(f * (kind === "cat" ? 0.12 : 0.55)) * 0.45;
    wings.forEach((w, i) => { const d = i ? 1 : -1; if (kind === "hamster") { const c = 1 + (p.chew ? 0.16 + 0.16 * Math.sin(f * 0.6 + i) : 0); w.g.scale.setScalar(c); } else w.g.rotation.z = d * (open * 1.5 + (p.flutter ? Math.abs(Math.sin(f * 0.7)) * p.flutter : 0) + (kind === "fish" ? 0.3 * Math.sin(f * 0.4) : 0.03 * Math.sin(f * 0.1))); });
    head.rotation.set((duckY * Math.PI) / 180 + (p.headX ?? 0), p.headY ?? 0, (p.headZ ?? 0) + 0.03 * Math.sin(f * 0.08 + seed));
    let q = 0; for (const a of p.quacks ?? []) { const u = (f - a) / 9; if (u >= 0 && u < 1) q = Math.sin(u * Math.PI); } if (jaw) jaw.g.rotation.x = q * jawMax + (p.beak ?? 0);
    if (btn) { const [c, d] = buttonState(p.button, p.press, f); btn.set(c, d, c === "#8a8e98" ? 0 : 0.3); }
    let mood: any[] = [0, "open", 0, 0]; for (const m of p.moods ?? []) if (f >= m[0]) mood = m;
    const per = 85 + Math.floor(hash01(seed, 3) * 40), blink = (Math.ceil(f) + Math.floor(hash01(seed, 5) * per)) % per < 4;
    for (const m of mouths) { const low = ["angry", "sad", "scared"].includes(mood[1]); m.rotation.z = low ? 0 : Math.PI; m.position.y = low ? -0.62 : -0.36; }
    E.forEach((e, i) => { poseEye(e, i ? 1 : -1, mood[1], mood[2] ?? 0, mood[3] ?? 0, blink, f, p.tears); const joy = !e.ball.visible; e.back.visible = false; e.g.children[1].visible = !joy; e.arc.scale.setScalar(joy ? 1.1 : 1); if (joy) e.arc.position.z = 0.3; });
  };
  update(0); return { object: root, update };
};

/** the risen water: a slow swell with foam rings where something floats */
export const flood = (p: Record<string, any>) => {
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(520, 420, 90, 80); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position as THREE.BufferAttribute, n = pos.count, col = new Float32Array(n * 3); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const lo = new THREE.Color("#1e7ad8"), hi = new THREE.Color("#7ad4ff"), c = new THREE.Color(), m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, transparent: true, opacity: 0.93, flatShading: true })); g.add(m); m.position.z = -130;
  const rings = ((p.rings ?? []) as number[][]).map(([x, z, r]) => { const k = new Kit(); k.at(0, 0, 0); const q = Math.round(r * 5); for (let i = 0; i < q; i++) { const a = (i / q) * Math.PI * 2; k.ball("flat", [Math.cos(a) * r * (0.97 + 0.06 * hash01(i, 1)), 0, Math.sin(a) * r * 1.2], r * (0.05 + 0.05 * hash01(i, 2)), "#ffffff", 2, [1, 0.5, 1]); } const o = k.build(); o.position.set(x, 0.1, z); g.add(o); return o; });
  const A = p.amp ?? 0.7;
  const update = (f: number) => { const [y] = track(p.levels, f, [p.y ?? 8]); g.position.y = y; for (let i = 0; i < n; i++) { const x = pos.getX(i), z = pos.getZ(i), h = Math.sin(x * 0.13 + f * 0.05) * 0.5 + Math.sin(z * 0.17 - f * 0.06 + x * 0.05) * 0.5 + 0.4 * Math.sin((x + z) * 0.31 + f * 0.09); pos.setY(i, h * A); c.copy(lo).lerp(hi, THREE.MathUtils.clamp(0.35 + h * 0.42, 0, 1)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; } pos.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); rings.forEach((r, i) => r.scale.setScalar(1 + 0.05 * Math.sin(f * 0.1 + i))); };
  update(0); return { object: g, update };
};
/** the wall of water: a curling wave as wide as the valley, H studs high, that faces the camera */
export const wave = (p: Record<string, any>, seed: number) => {
  const g = new THREE.Group(), H: number = p.H ?? 60, Wd: number = p.w ?? 320, prof = [[-0.9, 0], [-0.7, 0.4], [-0.4, 0.74], [-0.1, 0.94], [0.16, 1], [0.36, 0.95], [0.42, 0.86], [0.27, 0.84], [0.1, 0.72], [0.02, 0.5], [0.06, 0.26], [0.2, 0.08], [0.42, 0]], nx = 64, v: number[] = [], c: number[] = [], idx: number[] = [], C = new THREE.Color(), lo = new THREE.Color("#0f5ab8"), hi = new THREE.Color("#5ac8ff");
  const hx = (x: number) => 1 + 0.07 * Math.sin(x * 0.05 + seed) + 0.04 * Math.sin(x * 0.13);
  for (let i = 0; i <= nx; i++) { const x = (i / nx - 0.5) * Wd, h = hx(x) * H; prof.forEach(([z, y], j) => { v.push(x, y * h, z * H + 1.6 * Math.sin(x * 0.11 + j)); C.copy(lo).lerp(hi, THREE.MathUtils.clamp(y * 0.8 + 0.14 * Math.sin(x * 0.4 + j * 0.8), 0, 1)); c.push(C.r, C.g, C.b); }); }
  const m = prof.length; for (let i = 0; i < nx; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); geo.setIndex(idx); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, side: THREE.DoubleSide, emissive: "#0a4a9a", emissiveIntensity: 0.35 })));
  const foam = (n: number, fn: (i: number) => [number, number, number, number]) => { const k = new Kit(); k.at(0, 0, 0); for (let i = 0; i < n; i++) { const [x, y, z, r] = fn(i); k.ball("flat", [x, y, z], r, "#ffffff", 2, [1.2, 0.85, 1]); } const o = k.build(); g.add(o); return o; };
  const r1 = (i: number, j: number) => hash01(seed + i, j), crest = foam(120, (i) => { const x = (i / 120 - 0.5) * Wd; return [x, hx(x) * H * (0.93 + 0.07 * r1(i, 1)), H * (0.3 + 0.12 * r1(i, 2)), H * (0.035 + 0.04 * r1(i, 3))]; }), foot = foam(120, (i) => [(i / 120 - 0.5) * Wd, H * 0.03 * r1(i, 4), H * (0.36 + 0.16 * r1(i, 5)), H * (0.04 + 0.06 * r1(i, 6))]);
  const update = (f: number) => { const [x, y, z] = track(p.path, f, [p.x ?? 0, p.y ?? 0, p.z ?? -200]); g.position.set(x, y, z); crest.position.y = Math.sin(f * 0.4) * H * 0.012; foot.position.set(0, Math.abs(Math.sin(f * 0.3)) * H * 0.02, Math.sin(f * 0.25) * H * 0.02); g.rotation.x = 0.02 * Math.sin(f * 0.15); };
  update(0); return { object: g, update };
};
