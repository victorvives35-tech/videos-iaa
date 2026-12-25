// The button everybody is born with, and the mountain that has one too: a chest button, and a furry giant that looks like a mountain until it wakes.
import * as THREE from "three";
import { hash01 } from "../core/rng";
import { makeEye, poseEye } from "./alive";
import { Kit } from "./kit";
import { track } from "./moon";

/** a round push button facing +z; set(colour, how far it is pressed 0..1, glow) */
export const makeButton = (r: number) => {
  const g = new THREE.Group(), std = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.35 });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, z: number, o: THREE.Object3D = g) => { const q = new THREE.Mesh(geo, m); q.rotation.x = Math.PI / 2; q.position.z = z; q.castShadow = true; o.add(q); return q; };
  add(new THREE.CylinderGeometry(r * 1.32, r * 1.42, r * 0.3, 40), std("#f4f6fa"), r * 0.12); add(new THREE.CylinderGeometry(r * 1.08, r * 1.08, r * 0.06, 40), std("#3a3f4c"), r * 0.27);
  const cap = new THREE.Group(), m = std("#ff2a2a"); g.add(cap); add(new THREE.CylinderGeometry(r * 0.94, r, r * 0.55, 40), m, r * 0.42, cap);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(r * 0.94, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.rotation.x = Math.PI / 2; dome.scale.y = 0.3; dome.position.z = r * 0.69; cap.add(dome);
  const shine = new THREE.Mesh(new THREE.SphereGeometry(r * 0.2, 14, 10), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.75 })); shine.scale.set(1.5, 0.7, 0.2); shine.position.set(-r * 0.35, r * 0.42, r * 0.9); shine.rotation.z = 0.6; cap.add(shine);
  return { g, set: (color: string, press = 0, glow = 0.25) => { m.color.set(color); m.emissive.set(color); m.emissiveIntensity = glow; cap.position.z = -press * r * 0.45; shine.visible = color !== "#8a8e98"; } };
};
/** colour at frame f from [[frame, colour], ...], and the push of the last press */
export const buttonState = (cols: [number, string][], press: number[] | undefined, f: number): [string, number] => {
  let c = cols[0][1]; for (const [a, q] of cols) if (f >= a) c = q; let d = 0; for (const a of press ?? []) { const u = (f - a) / 5; if (u > -1 && u < 1) d = Math.max(d, 1 - Math.abs(u)); } return [c, d];
};
export const buttonProp = (p: Record<string, any>) => {
  const b = makeButton(p.r ?? 1), o = new THREE.Group(); o.add(b.g); b.g.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); b.g.rotation.set(p.pitch ?? 0, ((p.yaw ?? 0) * Math.PI) / 180, 0);
  return { object: o, update: (f: number) => { const [c, d] = buttonState(p.button ?? [[0, "#ff2a2a"]], p.press, f); b.set(c, d, (p.glow ?? 0.3) + (p.pulse ?? 0) * (0.5 + 0.5 * Math.sin(f * 0.35))); } };
};
/** a coloured ring of light that bursts out of a button */
export const flash = (p: Record<string, any>) => {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: p.color ?? "#8ad0ff", transparent: true, side: THREE.DoubleSide, depthWrite: false }), rings = [0, 1, 2].map(() => { const q = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 10, 60), m.clone()); g.add(q); return q; });
  g.position.set(p.x ?? 0, p.y ?? 3, p.z ?? 0);
  const update = (f: number) => rings.forEach((q, i) => { const u = (f - (p.at ?? 0) - i * 3) / (p.dur ?? 18); q.visible = u > 0 && u < 1; q.scale.setScalar(Math.max(0.01, (p.R ?? 6) * (1 - (1 - u) ** 2))); (q.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - u) * 0.85; });
  update(0); return { object: g, update };
};

const FUR = ["#6c6fd0", "#5c5fbc", "#7e82e2", "#5254a8"], SNOW = ["#ffffff", "#eef4ff", "#dfe9fb"], PALE = "#e6e0ff";
const PROF: [number, number][] = [[0, 5.0], [1.5, 5.3], [3, 5.1], [4.5, 4.55], [6, 3.8], [7.5, 2.85], [8.8, 1.75], [9.6, 0.9], [10.1, 0.05]];
const rad = (y: number) => { for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][0]) { const [a, r] = PROF[i - 1], [b, q] = PROF[i]; return r + ((q - r) * (y - a)) / (b - a); } return 0.05; };
const FLAT = 0.82;
/** ten units tall before scaling. "wake": frame the face appears (none: it stays a mountain); "mouth": [[f, 0..1]]; "part": [[f, 0..1]] opens the belly fur */
export const monster = (p: Record<string, any>, seed: number) => {
  const root = new THREE.Group(), body = new THREE.Group(), face = new THREE.Group(); root.add(body); body.add(face);
  const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler();
  const lock = (k: Kit, x: number, y: number, z: number, a: number, tilt: number, L: number, w: number, c: string) => { q.setFromAxisAngle(Y, a).multiply(q2.setFromAxisAngle(X, -tilt)); e.setFromQuaternion(q); k.cyl("flat", [x, y, z], 0.02, w, L, c, 6, [e.x, e.y, e.z]); };
  const core = new Kit(), k = new Kit(9), sides = [new Kit(9), new Kit(9)]; core.at(0, 0, 0); k.at(0, 0, 0); sides.forEach((s) => s.at(0, 0, 0));
  for (let i = 1; i < PROF.length; i++) { const [a, r] = PROF[i - 1], [b, s] = PROF[i]; core.cyl("plaster", [0, (a + b) / 2, 0], r * 0.86, s * 0.86, b - a + 0.02, i > 6 ? "#f4f8ff" : FUR[1], 26); }
  let n = 0;
  for (let y = 0.35; y < 9.9; y += 0.42) {
    const R = rad(y), cols = Math.max(4, Math.round((R * 6.28) / 0.52)), slope = Math.atan2(rad(y - 0.2) - rad(y + 0.2), 0.4);
    for (let i = 0; i < cols; i++) {
      n++; const h = (j: number) => hash01(n * 3 + j, 77), a = ((i + (n % 2) * 0.5 + (h(1) - 0.5) * 0.5) / cols) * Math.PI * 2, x = Math.sin(a) * R * 0.95, z = Math.cos(a) * R * 0.95 * FLAT, front = Math.cos(a) > 0;
      if (front && Math.hypot(x / 1.35, (y - 5.35) / 0.9) < 1) continue;                                    // the mouth
      if (front && Math.hypot((Math.abs(x) - 1.15) / 0.85, (y - 7.2) / 0.75) < 1) continue;                   // the eyes
      const belly = front && Math.hypot(x / 1.9, (y - 3.0) / 1.55) < 1, snow = y > 7.9 + 0.5 * Math.sin(a * 5 + 1) + (h(2) - 0.5) * 0.5 && !(front && y < 8.1), L = 1.05 + h(3) * 0.5;
      lock(belly ? sides[x < 0 ? 0 : 1] : k, x, y, z, a, slope * 0.9 + 0.18 + h(4) * 0.3, L, 0.27 + h(5) * 0.1, snow ? SNOW[n % 3] : FUR[Math.floor(h(6) * 4)]);
    }
  }
  for (const [x, y, z, s] of [[-4.6, 2.9, 1.2, 0.5], [4.5, 3.4, 0.6, 0.6], [-3.5, 5.6, -0.4, 0.45], [3.3, 6.2, 0.2, 0.42], [-4.9, 1.7, -0.6, 0.55], [2.6, 7.4, -0.4, 0.32]]) { k.cyl("wood", [x, y + 0.5 * s, z], 0.16 * s, 0.14 * s, 1.4 * s, "#7a5236", 8); for (let i = 0; i < 3; i++) k.cyl("leaf", [x, y + (1.4 + i * 0.8) * s, z], (1.0 - i * 0.24) * s, 0.02, 1.3 * s, i === 2 ? "#5ab070" : "#3a8a52", 12); }
  body.add(k.build()); const cg = core.build(); cg.scale.z = FLAT; body.add(cg); const flaps = sides.map((s) => { const g = s.build(); body.add(g); return g; });
  const bk = new Kit(); bk.at(0, 0, 0); bk.ball("plaster", [0, 3.0, 5.1 * FLAT * 0.62], 1.75, PALE, 4, [1, 0.92, 0.7]); const belly = bk.build(); body.add(belly);
  const btn = makeButton(0.62); btn.g.position.set(0, 3.0, 5.1 * FLAT * 0.62 + 1.22); body.add(btn.g);
  // mouth
  const mz = rad(5.35) * FLAT, mouth = new THREE.Group(); mouth.position.set(0, 5.35, mz - 0.55); face.add(mouth); const hole = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24), new THREE.MeshStandardMaterial({ color: "#3a0f2a", roughness: 0.9 })); mouth.add(hole);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshStandardMaterial({ color: "#ff6a8a", roughness: 0.4 })); mouth.add(tongue);
  const row = (up: number) => { const t = new Kit(); t.at(0, 0, 0); for (let i = -3; i <= 3; i++) { const L = 0.36 + 0.14 * hash01(i + 5, up + 3), x = i * 0.44; t.cyl("flat", [x, -up * L * 0.5, 0.62 - Math.abs(i) ** 2 * 0.05], up > 0 ? 0.03 : 0.22, up > 0 ? 0.22 : 0.03, L, "#fffbe8", 12); } const g = t.build(); mouth.add(g); return g; };
  const top = row(1), bot = row(-1);
  const lids = [-1, 1].map((s) => { const E = makeEye(0.72, "#6c6fd0"); E.g.position.set(s * 1.15, 7.2, rad(7.2) * FLAT + 0.02); E.g.rotation.set(-0.42, s * 0.3, 0); E.brow.material = new THREE.MeshStandardMaterial({ color: "#3a3c80" }); face.add(E.g); return E; });
  const cover = new Kit(9); cover.at(0, 0, 0); for (let i = 0; i < 90; i++) { const x = (hash01(i, 1) - 0.5) * 5, y = 4.3 + hash01(i, 2) * 4, R = rad(y), a = Math.asin(Math.max(-0.9, Math.min(0.9, x / R))); lock(cover, Math.sin(a) * R * 0.95, y, Math.cos(a) * R * 0.95 * FLAT, a, 0.9, 1.3, 0.33, FUR[i % 4]); } const mask = cover.build(); body.add(mask);
  const arms = [-1, 1].map((s) => { const g = new THREE.Group(), t = new Kit(9); g.position.set(s * 4.2, 5.2, 0.6); t.at(0, 0, 0); for (let i = 0; i < 7; i++) t.ball("plaster", [s * i * 0.12, -i * 0.5, 0.05 * i], 0.85 - i * 0.03, FUR[1], 2); for (let i = 0; i < 70; i++) { const a = hash01(i, 3) * 6.28, y = -hash01(i, 4) * 3.1; lock(t, s * -y * 0.24 + Math.sin(a) * 0.75, y, Math.cos(a) * 0.75, a, 0.35, 0.9, 0.24, FUR[i % 4]); } for (const c of [-1, 0, 1]) t.cyl("flat", [s * 0.85 + c * 0.42, -3.9, 0.55], 0.03, 0.2, 0.7, "#fff4d0", 10, [-0.3, 0, 0]); g.add(t.build()); body.add(g); return g; });
  const feet = new Kit(9); feet.at(0, 0, 0); for (const s of [-1, 1]) { feet.ball("plaster", [s * 2.3, 0.5, 3.9], 1.1, FUR[0], 3, [1.2, 0.7, 1.2]); for (const c of [-1, 0, 1]) feet.cyl("flat", [s * 2.3 + c * 0.6, 0.35, 5.2], 0.22, 0.03, 0.7, "#fff4d0", 10, [1.4, 0, 0]); } const ft = feet.build(); body.add(ft);
  const update = (f: number) => {
    const [x, y, z] = track(p.path, f, [p.x ?? 0, p.y ?? 0, p.z ?? 0]), [s] = track(p.scales, f, [p.s ?? 1]), [yaw] = track(p.yaws, f, [p.yaw ?? 0]), [m] = track(p.mouth, f, [0.1]), [part] = track(p.part, f, [0]), [arm] = track(p.arms, f, [0.1]), [lean] = track(p.lean, f, [0]), awake = p.wake !== undefined && f >= p.wake;
    const sh = p.shake && f >= (p.shakeFrom ?? 0) ? p.shake : 0; root.position.set(x + sh * s * Math.sin(f * 2.6), y, z); root.scale.setScalar(Math.max(1e-3, s)); root.rotation.y = (yaw * Math.PI) / 180;
    const br = 1 + (awake ? 0.014 : 0.008) * Math.sin(f * 0.1 + seed); body.scale.set(1 / br, br, 1 / br); body.rotation.set((lean * Math.PI) / 180, 0, (p.sway ?? 0) * Math.sin(f * 0.16));
    face.visible = awake; mask.visible = !awake; ft.visible = awake; arms.forEach((a, i) => { a.visible = awake; const d = i ? 1 : -1; a.rotation.set(-arm * 0.35, 0, d * (arm * 1.9 + 0.05 * Math.sin(f * 0.12 + i))); });
    const o = m + (p.chew ? 0.22 * (0.5 + 0.5 * Math.sin(f * 0.7)) : 0), h = 0.12 + o * 1.15; hole.scale.set(1.55, h, 0.75); tongue.scale.set(0.85, h * 0.4, 0.5); tongue.position.set(0, -h * 0.55, 0.32 + o * 0.15); tongue.visible = o > 0.25; top.position.y = h * 0.86 + 0.02; bot.position.y = -h * 0.86 - 0.02;
    flaps.forEach((g, i) => { const d = i ? 1 : -1; g.position.set(d * part * 1.35, part * 0.1, -part * 0.75); g.rotation.y = d * part * 0.22; }); btn.g.visible = part > 0.02; const [c, d] = buttonState(p.button ?? [[0, "#ff2a2a"]], p.press, f); btn.set(c, d, 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(f * 0.3)));
    let mood: any[] = [0, "angry", 0, -0.4]; for (const q of p.moods ?? []) if (f >= q[0]) mood = q; const blink = (Math.ceil(f) + seed) % 97 < 4;
    lids.forEach((E, i) => { poseEye(E, i ? 1 : -1, mood[1], mood[2] ?? 0, mood[3] ?? 0, blink, f, p.tears); const joy = !E.ball.visible; E.back.visible = false; E.g.children[1].visible = !joy; if (joy) E.arc.position.z = 0.3; });
  };
  update(0); return { object: root, update };
};
