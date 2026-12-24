// Living houses: a village house (or the crooked old one, or a lighthouse) on two legs with sneakers, with eyes that look, blink, cry and sleep.
import * as THREE from "three";
import { hash01 } from "../core/rng";
import { cloud } from "./sky";
import { Kit } from "./kit";
import { house } from "./pieces";

type Mood = "open" | "happy" | "sad" | "scared" | "sleep" | "sleepy" | "angry" | "cool";
type Look = [number, Mood, number?, number?];
const std = (color: string, roughness = 0.6) => new THREE.MeshStandardMaterial({ color, roughness });

/** the house nobody wants: crooked walls, a patched roof, one round window for an eye, a door for a mouth */
const oldHouse = (k: Kit, scarf: boolean, fixed: boolean) => {
  const W = "#9cc0b4", R = "#8a62a8", T = "#7a5236"; k.at(0, 0, 0);
  k.box("block", [0, 0.5, 0], [9.6, 1, 8.6], "#b0b4be");
  for (const s of [-1, 1]) k.box("siding", [s * 3.2, 3.5, 0], [2.6, 5.4, 8], W, [0, 0, 0.02]); k.box("siding", [0, 3.5, -2.6], [9, 5.4, 2.8], W);
  k.box("siding", [0.25, 8.6, 0.1], [9.6, 5.4, 8.5], W, [0, 0, -0.045]); k.box("wood", [0.1, 6.05, 0.1], [10.3, 0.5, 9.1], T, [0, 0, 0.03]);
  for (const [x, y, w, h, c, a] of [[-3.4, 9.9, 1.8, 1.1, "#d8b06a", 0.2], [3.7, 7.5, 1.7, 1.3, "#e08a6a", -0.15], [-3.5, 3.2, 1.5, 1.2, "#c8a0d8", 0.1], [3.4, 2.6, 1.4, 1.5, "#d8b06a", -0.1]] as [number, number, number, number, string, number][]) { k.soft("wood", [x, y, y > 6 ? 4.45 : 4.1], [w, h, 0.2], c, [0, 0, a]); for (const q of [-1, 1]) k.cyl("flat", [x + q * w * 0.36, y, y > 6 ? 4.6 : 4.24], 0.09, 0.09, 0.1, "#4a4a55", 8, [Math.PI / 2, 0, 0]); }
  k.gable("siding", [0.6, 11.1, 4.1], 9.8, 5.2, 0.6, W); k.gable("siding", [0.6, 11.1, -3.8], 9.8, 5.2, 0.6, W);
  for (const s of [-1, 1]) { const a = 0.82 + s * 0.05; k.box("shingle", [0.6 + s * 2.95, 13.7 - (s > 0 ? 0.15 : 0), 0.1], [8.2, 0.6, 10.4], R, [0, 0, -s * a]); for (let i = 0; i < 4; i++) k.soft("shingle", [0.6 + s * (1.6 + i * 0.95), 15.35 - i * 1.02, 1.4 - i * 1.3 + s], [1.5, 0.24, 1.6], ["#e8a05a", "#6a9ad8", "#8ac86a", "#e8708a"][i], [0, 0, -s * a], 0.05); }
  k.box("wood", [0.6, 16.55, 0.1], [0.9, 0.5, 10.8], T, [0, 0, 0.1]);
  k.box("brick", [3.6, 16, -1], [1.7, 4.4, 1.7], "#fff4ee", [0, 0, -0.14]); k.box("block", [3.95, 18.3, -1], [2.2, 0.5, 2.2], "#d5dae2", [0, 0, -0.14]);
  k.cyl("flat", [0.35, 9, 4.42], 2.35, 2.35, 0.4, "#f4e6c4", 32, [Math.PI / 2, 0, 0]); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; k.cyl("flat", [0.35 + Math.cos(a) * 2.1, 9 + Math.sin(a) * 2.1, 4.66], 0.1, 0.1, 0.1, "#b08a4a", 8, [Math.PI / 2, 0, 0]); }
  k.box("wood", [0, 6, 4.12], [4.4, 0.5, 0.5], T); for (const s of [-1, 1]) k.box("wood", [s * 1.95, 3.4, 4.12], [0.45, 5.2, 0.5], T);
  k.box("glow", [0, 3.4, -1.1], [3.6, 5.2, 0.2], "#ffca6a", [0, 0, 0], 1.25); k.box("floor", [0, 1.02, 1.6], [3.6, 0.1, 5], "#d8a060"); k.box("block", [0, 0.35, 4.9], [4.4, 0.7, 1.5], "#c8ccd4");
  if (scarf) { k.soft("plaster", [0.1, 6.35, 0.1], [11, 1.5, 9.8], "#e2483a", [0, 0, 0.03], 0.6); for (let i = 0; i < 5; i++) k.box("flat", [-4.4 + i * 2.2, 6.3 + (i - 2) * 0.06, 5.02], [0.7, 1.46, 0.06], "#fff0d8", [0, 0, 0.12]); k.soft("plaster", [4, 4, 5.1], [1.9, 4.6, 0.7], "#e2483a", [0, 0, 0.08], 0.3); for (const y of [2.6, 4]) k.box("flat", [4, y, 5.48], [1.92, 0.5, 0.06], "#fff0d8", [0, 0, 0.08]); }
  void fixed;
};
const lighthouse = (k: Kit) => {
  k.at(0, 0, 0); k.cyl("block", [0, 0.6, 0], 5.2, 4.9, 1.2, "#c8ccd4", 40);
  for (let i = 0; i < 6; i++) k.cyl("plaster", [0, 2.9 + i * 3.4, 0], 4.5 - i * 0.32, 4.18 - i * 0.32, 3.4, i % 2 ? "#ffffff" : "#e8483a", 48);
  k.cyl("flat", [0, 21.9, 0], 3.7, 3.7, 0.5, "#3a4a6a", 40); k.cyl("glow", [0, 23.6, 0], 1.9, 1.9, 3, "#ffe27a", 24, [0, 0, 0], 1.3); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.cyl("flat", [Math.cos(a) * 2.2, 23.6, Math.sin(a) * 2.2], 0.12, 0.12, 3.2, "#3a4a6a", 8); }
  k.cyl("flat", [0, 26.2, 0], 2.9, 0.2, 2.2, "#e8483a", 40); k.ball("flat", [0, 27.5, 0], 0.4, "#ffd23a");
  k.box("wood", [0, 3.2, 4.2], [2.6, 4.6, 0.6], "#7a4e2e"); k.ball("flat", [0.8, 3.1, 4.6], 0.2, "#ffd23a", 2);
};

export const makeEye = (r: number, lid: string) => {
  const g = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 24), std("#ffffff", 0.35)); ball.scale.z = 0.5; g.add(ball);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.09, 10, 48), std("#2a2430")); g.add(rim);
  const pupil = new THREE.Group(), dark = new THREE.Mesh(new THREE.SphereGeometry(r * 0.46, 24, 16), std("#15121c", 0.25)), shine = new THREE.Mesh(new THREE.SphereGeometry(r * 0.15, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
  dark.scale.z = 0.35; shine.position.set(r * 0.16, r * 0.18, r * 0.16); shine.scale.z = 0.4; pupil.add(dark, shine); g.add(pupil);
  const lidG = new THREE.Group(), dome = new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: lid, roughness: 0.8, side: THREE.DoubleSide })), squash = new THREE.Group(); lidG.add(dome); squash.add(lidG); squash.scale.z = 0.56; g.add(squash);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, r * 0.13, 10, 30, Math.PI), std("#15121c")); arc.position.set(0, -r * 0.25, r * 0.35); g.add(arc);
  const back = new THREE.Mesh(new THREE.CircleGeometry(r, 36), std(lid, 0.8)); back.position.z = r * 0.1; g.add(back);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(r * 1.7, r * 0.26, r * 0.3), std("#3a2a30")); brow.position.set(0, r * 1.32, r * 0.35); g.add(brow);
  const tears = [0, 1, 2].map(() => { const t = new THREE.Mesh(new THREE.SphereGeometry(r * 0.2, 14, 10), new THREE.MeshStandardMaterial({ color: "#6ac8ff", roughness: 0.15, transparent: true, opacity: 0.9 })); t.scale.y = 1.4; g.add(t); return t; });
  return { g, ball, pupil, squash, lidG, arc, back, brow, tears, r };
};

/** poses one eye: mood, look direction, blink, tears; s is -1 for the left eye, 1 for the right one, 0 for a single eye */
export const poseEye = (e: ReturnType<typeof makeEye>, s: number, mood: string, lx: number, ly: number, blink: boolean, f: number, tears: number | undefined) => {
  const happy = mood === "happy", closed = mood === "sleep" || (blink && !happy);
  e.arc.visible = happy; e.back.visible = happy; e.ball.visible = e.pupil.visible = e.squash.visible = !happy; if (closed) e.pupil.visible = false; if (closed) e.arc.visible = true; e.arc.rotation.z = closed ? Math.PI : 0; e.arc.position.set(0, e.r * (closed ? 0.1 : -0.25), e.r * (closed ? 0.42 : 0.35));
  e.lidG.rotation.set(closed ? 1.5 : mood === "sad" ? 0.25 : mood === "sleepy" ? 0.75 : mood === "angry" ? 0.35 : mood === "scared" ? -1.2 : -0.75, 0, 0); e.squash.rotation.z = mood === "sad" ? (s || 0.6) * -0.32 : mood === "angry" ? (s || 0.6) * 0.32 : 0;
  const ps = mood === "scared" ? 0.55 : 1; e.pupil.scale.setScalar(ps); e.pupil.position.set(lx * e.r * 0.42, ly * e.r * 0.42 - (mood === "sad" ? e.r * 0.12 : 0), e.r * 0.42 + (1 - Math.min(1, Math.hypot(lx, ly) * 0.5)) * e.r * 0.05);
  e.brow.visible = mood !== "cool"; e.brow.position.y = e.r * (mood === "scared" ? 1.6 : mood === "angry" ? 1.12 : 1.36); e.brow.rotation.z = mood === "angry" ? (s || 0.5) * 0.35 : mood === "sad" || mood === "scared" ? (s || 0.5) * -0.35 : 0;
  e.tears.forEach((t, j) => { const u = ((f / 30 + j / 3) % 1 + 1) % 1; t.visible = !!tears && f >= tears; t.position.set((j - 1) * e.r * 0.45, -e.r * (0.7 + u * u * 3), e.r * 0.5); });
};

export const livingHouse = (p: Record<string, any>, seed: number) => {
  const kind: string = p.kind ?? "house", root = new THREE.Group(), body = new THREE.Group(), k = new Kit(), o = p.house ?? {}; root.add(body);
  const floors = o.floors ?? 2, w = o.w ?? 11.7, d = o.d ?? 8.8, LEG = p.leg ?? 3.2;
  if (kind === "old") oldHouse(k, !!p.scarf, !!p.fixed); else if (kind === "lighthouse") lighthouse(k); else house(k, { floors, w, d, seed: 1, awning: null, balcony: false, ...o, x: 0, z: 0 });
  if (p.sign) { k.at(0, 0, 0); k.box("wood", [0, 7.1, d / 2 + 0.7], [9.4, 2, 0.4], "#2f7a58"); for (let i = 0; i < 6; i++) k.box("flat", [-3.1 + i * 1.24, 7.1, d / 2 + 0.95], [0.66, 0.9, 0.1], "#ffffff"); }
  body.add(k.build());
  const lid = p.lid ?? (kind === "old" ? "#7fa89a" : kind === "lighthouse" ? "#f8c0b0" : o.color ?? "#ffd98a");
  const eyes = kind === "old" ? [[0.35, 9, 4.75, 1.85]] : kind === "lighthouse" ? [[-1.45, 14.2, 3.25, 1.25], [1.45, 14.2, 3.25, 1.25]] : [-1, 1].map((s) => [s * w * 0.25, 7 + 5.6 * (floors - 1.48), d / 2 + 0.75, p.eye ?? 1.75]);
  const E = eyes.map(([x, y, z, r]) => { const e = makeEye(r, lid); e.g.position.set(x, y, z); body.add(e.g); return e; });
  const extra = new Kit(); extra.at(0, 0, 0); const [ex, ey, ez, er] = eyes[eyes.length - 1];
  if (p.monocle) { for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; extra.ball("flat", [ex + Math.cos(a) * er * 1.3, ey + Math.sin(a) * er * 1.3, ez + 0.5], 0.2, "#ffc83a", 2); } for (let i = 0; i < 14; i++) extra.ball("flat", [ex + er * 1.3 + Math.sin(i * 0.25) * 0.5, ey - i * 0.42, ez + 0.5], 0.13, "#ffc83a", 1); }
  if (p.shades) { for (const [x, y, z, r] of eyes) extra.soft("flat", [x, y - r * 0.1, z + r * 0.62], [r * 2.4, r * 2.1, 0.4], "#17141f", [0, 0, 0], 0.3); extra.box("flat", [0, ey + er * 0.4, ez + er * 0.75], [w * 0.9, 0.4, 0.3], "#17141f"); for (const [x, y, z, r] of eyes) extra.box("flat", [x - r * 0.4, y + r * 0.2, z + r * 0.62 + 0.22], [r * 0.7, 0.2, 0.04], "#ffffff", [0, 0, 0.6]); }
  if (p.bow) { const [bx, by, bz] = p.bow as number[]; for (const s of [-1, 1]) extra.cyl("flat", [bx + s * 1.2, by, bz], 1.1, 0.25, 1.7, p.bowColor ?? "#e2483a", 20, [0, 0, s * Math.PI / 2]); extra.ball("flat", [bx, by, bz], 0.5, "#ffd23a", 2); }
  body.add(extra.build());
  // the old house's door swings on its left post
  let hinge: THREE.Group | null = null;
  if (kind === "old") { hinge = new THREE.Group(); hinge.position.set(-1.72, 0.9, 4.15); const q = new Kit(); q.at(0, 0, 0); q.box("wood", [1.72, 2.55, 0], [3.44, 5, 0.3], p.fixed ? "#e8a03a" : "#8a6a4a"); for (const y of [1, 4]) q.box("wood", [1.72, y, 0.2], [3.3, 0.45, 0.14], "#6a4a30"); if (!p.fixed) q.box("wood", [1.72, 2.5, 0.24], [3.9, 0.45, 0.14], "#c8a878", [0, 0, 0.5]); q.ball("flat", [2.95, 2.5, 0.35], 0.22, "#ffd23a", 2); hinge.add(q.build()); body.add(hinge); }
  const legW = kind === "old" ? 2.6 : w * 0.24, legs = kind === "lighthouse" ? [] : [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * legW, LEG + 0.2, 0.4); const q = new Kit(); q.at(0, 0, 0); const col = p.legs ?? (kind === "old" ? "#8a62a8" : "#5a4a6a");
    q.cyl("plaster", [0, -LEG * 0.4, 0], 0.72, 0.85, LEG * 0.95, col, 18); q.cyl("flat", [0, -LEG * 0.68, 0], 0.86, 0.86, 0.6, "#ffffff", 18); q.soft("plaster", [0, -LEG + 0.3, 0.7], [1.9, 1.2, 3.3], p.shoes ?? "#ff5a4a", [0, 0, 0], 0.45); q.soft("flat", [0, -LEG - 0.02, 0.7], [2.05, 0.4, 3.5], "#ffffff", [0, 0, 0], 0.18); for (let i = 0; i < 3; i++) q.box("flat", [0, -LEG + 0.86 - i * 0.03, 0.5 + i * 0.5], [1.1, 0.12, 0.16], "#ffffff", [0.1, 0, 0]);
    g.add(q.build()); root.add(g); return g;
  });
  const smoke = p.smoke ? Array.from({ length: 5 }, (_, i) => { const q = new Kit(); cloud(q, 0, 0, 0, 3, i + 2); const g = q.build(); body.add(g); return g; }) : [];
  const path: { f: number; x: number; z: number }[] = p.path ?? [{ f: 0, x: p.x ?? 0, z: p.z ?? 0 }], moods: Look[] = p.moods ?? [[0, "open"]];
  const S = p.scale ?? 1; root.scale.setScalar(S);
  const update = (f: number) => {
    let x = path[0].x, z = path[0].z, dist = 0, yaw = ((p.yaw ?? 0) * Math.PI) / 180, moving = false;
    for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], u = THREE.MathUtils.clamp((f - a.f) / Math.max(1, b.f - a.f), 0, 1), dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz); if (u <= 0) break; x = a.x + dx * u; z = a.z + dz * u; dist += L * u; moving = u < 1 && L > 0.1; if (moving && p.face !== false) yaw = Math.atan2(dx, dz); else if (p.face !== false && p.yaw === undefined) yaw = Math.atan2(dx, dz); }
    const march = p.march ? f / p.march : 0, ph = p.march ? march * Math.PI * 2 : (dist / ((p.stride ?? 9) * S)) * Math.PI * 2, go = moving || p.march ? 1 : 0;
    const rise = p.sit ? THREE.MathUtils.smoothstep(f, p.sit[0], p.sit[1]) : p.down ? 0 : 1, hop = p.hop ? Math.abs(Math.sin((f / p.hop) * Math.PI)) * (p.hopH ?? 1) : 0, sh = p.shake ? p.shake * Math.sin(f * 2.4) : 0;
    root.position.set(x + sh, 0, z); root.rotation.set(0, yaw, 0);
    body.position.y = LEG * rise + go * Math.abs(Math.sin(ph)) * 0.7 + hop + 0.06 * Math.sin(f * 0.09 + seed); body.rotation.set(go * (p.leanF ?? 0.05) + (p.lean ?? 0), 0, go * Math.sin(ph) * 0.07 + (p.tilt ?? 0) + sh * 0.12); const br = 1 + 0.012 * Math.sin(f * 0.12 + seed); body.scale.set(1 / br, br, 1);
    legs.forEach((g, i) => { const s = i ? 1 : -1, a = go * Math.sin(ph) * s; g.visible = rise > 0.05; g.position.y = LEG * rise + 0.2 + hop + go * Math.max(0, Math.cos(ph) * s) * 1.1; g.rotation.x = -a * 0.75; });
    if (hinge) { const u = p.open ? THREE.MathUtils.smoothstep(f, p.open[0], p.open[1]) : 0; hinge.rotation.y = -u * 1.95; }
    smoke.forEach((g, i) => { const t = (((f - (p.smoke as number)) / 26 - i * 0.2) % 1 + 1) % 1, on = f >= (p.smoke as number) + i * 5; g.visible = on; g.position.set(3.9 + t * 2, 18.8 + t * 7, -1); g.scale.setScalar(0.35 + t * 0.9); });
    let cur = moods[0]; for (const m of moods) if (f >= m[0]) cur = m;
    const [, mood, lx = 0, ly = 0] = cur, K = Math.ceil(f), per = 80 + Math.floor(hash01(seed, 3) * 40), blink = (K + Math.floor(hash01(seed, 5) * per)) % per < 4;
    E.forEach((e, i) => poseEye(e, E.length < 2 ? 0 : i ? 1 : -1, mood, lx, ly, blink, f, p.tears));
  };
  update(0); return { object: root, update };
};
