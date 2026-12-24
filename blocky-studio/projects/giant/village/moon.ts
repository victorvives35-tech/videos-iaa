// The hungry moon: a ball that thins to a real crescent, with eyes, a mouth, tears, and food to throw into it.
import * as THREE from "three";
import { hash01 } from "../core/rng";
import { makeEye, poseEye } from "./alive";
import { Kit } from "./kit";

type V3 = [number, number, number];
export const track = (l: number[][] | undefined, f: number, d: number[]) => {   // [frame, ...values] keys, eased between
  if (!l?.length) return d; if (f <= l[0][0]) return l[0].slice(1);
  for (let i = 1; i < l.length; i++) if (f < l[i][0]) { const u = THREE.MathUtils.smoothstep(f, l[i - 1][0], l[i][0]); return l[i].slice(1).map((v, j) => l[i - 1][j + 1] + (v - l[i - 1][j + 1]) * u); }
  return l[l.length - 1].slice(1);
};
const N = 40, M = 56;
const CRATERS = [[0.55, 0.5, 0.2], [-0.62, 0.42, 0.15], [-0.3, 0.78, 0.13], [0.7, -0.2, 0.13], [-0.72, -0.3, 0.19], [0.36, -0.76, 0.16], [-0.12, -0.82, 0.1], [0.2, 0.86, 0.08], [0.9, 0.18, 0.1]];
let glowTex: THREE.Texture | null = null;
const glow = () => {
  if (glowTex) return glowTex; const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, r = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  r.addColorStop(0, "rgba(255,255,255,.9)"); r.addColorStop(0.45, "rgba(255,255,255,.34)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return (glowTex = new THREE.CanvasTexture(c));
};

export const moonFace = (p: Record<string, any>, seed: number) => {
  const R: number = p.R ?? 10, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * (M + 1) * 3), col = new Float32Array(pos.length), idx: number[] = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const t = (i / N - 0.5) * Math.PI, a = (j / M) * Math.PI * 2, x = Math.cos(t) * Math.cos(a), y = Math.sin(t); let v = 0.97 + 0.05 * Math.sin(x * 5 + seed) * Math.cos(y * 4); for (const [cx, cy, r] of CRATERS) { const d = Math.hypot(x - cx, y - cy) / r; if (d < 1.15) v *= d < 0.92 ? 0.77 : 1.05; } const q = (i * (M + 1) + j) * 3; col[q] = v; col[q + 1] = v; col[q + 2] = v * (v < 0.9 ? 0.92 : 1); }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
  const base = new THREE.Color(p.color ?? "#ffe08c"), hot = new THREE.Color(p.hotColor ?? "#ff3a1e"), mat = new THREE.MeshStandardMaterial({ color: base, vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, emissive: base, emissiveIntensity: p.gain ?? 0.36, fog: false });
  const ball = new THREE.Mesh(geo, mat); ball.frustumCulled = false; body.add(ball);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), color: "#ffe9a8", transparent: true, opacity: p.halo ?? 0.4, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); halo.position.z = -R * 1.1; halo.scale.setScalar(R * 4.4); root.add(halo);
  const face = new THREE.Group(); body.add(face); const lid = "#f0c86a", eyes = [-1, 1].map(() => { const e = makeEye(1, lid); e.brow.material = new THREE.MeshStandardMaterial({ color: "#a8783a" }); face.add(e.g); return e; });
  const lids: THREE.MeshStandardMaterial[] = []; eyes.forEach((e) => e.g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m?.color && m.color.getHexString() === "f0c86a") lids.push(m); }));
  const dark = new THREE.MeshStandardMaterial({ color: "#5a1626", roughness: 0.7 }), line = new THREE.MeshStandardMaterial({ color: "#6a3a1e", roughness: 0.7 });
  const mouth = new THREE.Group(); face.add(mouth);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.075, 10, 30, Math.PI), line), hole = new THREE.Group(), cave = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), dark), tongue = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 14), new THREE.MeshStandardMaterial({ color: "#ff7a8a", roughness: 0.6 }));
  cave.scale.z = 0.3; tongue.scale.set(1, 0.55, 0.35); tongue.position.set(0, -0.26, 0.09); const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.14), new THREE.MeshStandardMaterial({ color: "#ffffff" })); teeth.position.set(0, 0.36, 0.1); hole.add(cave, tongue, teeth); mouth.add(arc, hole);
  const cheeks = [-1, 1].map(() => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), new THREE.MeshStandardMaterial({ color: "#ff9a86", roughness: 0.8, emissive: "#ff9a86", emissiveIntensity: 0.25 })); c.scale.set(1, 0.7, 0.25); face.add(c); return c; });
  const k = new Kit(); k.at(0, 0, 0);
  if (p.pacifier) { k.cyl("flat", [0, 0, 0.12], 0.3, 0.34, 0.12, "#6ac8ff", 28, [Math.PI / 2, 0, 0]); k.ball("flat", [0, 0, 0.24], 0.13, "#ffffff", 2); for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; k.ball("flat", [Math.cos(a) * 0.24, -0.2 + Math.sin(a) * 0.24, 0.32], 0.05, "#ff8ac0", 1); } }
  if (p.sauce) { for (const [x, y, r] of [[-0.5, 0.05, 0.13], [0.55, -0.02, 0.15], [-0.34, -0.2, 0.1], [0.3, -0.24, 0.12], [0.02, -0.28, 0.09], [-0.7, 0.3, 0.08], [0.74, 0.3, 0.07]]) k.ball("flat", [x, y, 0.02 - Math.abs(x) * 0.12], r, "#e2382e", 2, [1.2, 0.8, 0.4]); k.at(0, 0, 0); k.ball("flat", [0.6, 0.34, 0.05], 0.12, "#ffd04a", 2, [1.6, 0.5, 0.4]); }
  const extras = k.build(); mouth.add(extras);
  const curl = new Kit(); curl.at(0, 0, 0); if (p.curl) for (let i = 0; i < 12; i++) curl.ball("flat", [Math.sin(i * 0.5) * 0.12 * R, R * (0.98 + i * 0.026), 0], R * 0.05, "#f0b83a", 1); body.add(curl.build());
  let last = 99; const shape = (kk: number) => {
    if (Math.abs(kk - last) < 1e-4) return; last = kk;
    for (let i = 0; i <= N; i++) { const t = (i / N - 0.5) * Math.PI, c = Math.cos(t) * R, y = Math.sin(t) * R, xl = -kk * c, cx = (c + xl) / 2, hw = (c - xl) / 2; for (let j = 0; j <= M; j++) { const a = (j / M) * Math.PI * 2, q = (i * (M + 1) + j) * 3; pos[q] = cx + hw * Math.cos(a); pos[q + 1] = y; pos[q + 2] = hw * Math.sin(a); } }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  const tint = new THREE.Color(), lidC = new THREE.Color(lid);
  const update = (f: number) => {
    const [x, y, z] = track(p.path, f, [p.x ?? 0, p.y ?? 40, p.z ?? -70]), [kk] = track(p.phases, f, [p.k ?? 1]), [yaw] = track(p.yaws, f, [p.yaw ?? 0]), [sc] = track(p.scales, f, [1]), [heat] = track(p.heat, f, [0]);
    const sh = p.shake && f >= (p.shakeFrom ?? 0) ? p.shake * Math.sin(f * 2.3) : 0;
    root.position.set(x + sh, y + (p.bob ?? 0.03) * R * Math.sin(f * 0.07 + seed), z); root.scale.setScalar(sc); body.rotation.set(0, (yaw * Math.PI) / 180, ((p.roll ?? 0) * Math.PI) / 180 + sh * 0.03); shape(kk);
    mat.color.copy(base).lerp(hot, heat); mat.emissive.copy(mat.color); (halo.material as THREE.SpriteMaterial).color.set("#ffe9a8").lerp(hot, heat); tint.copy(lidC).lerp(hot, heat * 0.8); lids.forEach((m) => m.color.copy(tint));
    halo.position.x = (R * (1 - kk)) / 4; halo.scale.setScalar(R * (3.4 + 0.5 * (1 + kk)));
    const hw = (R * (1 + kk)) / 2, cx = (R * (1 - kk)) / 2, u = Math.max(hw * 0.86, R * 0.2);
    const at = (dx: number, yy: number): V3 => { const c = Math.sqrt(Math.max(0, 1 - (yy / R) ** 2)), h = hw * c; return [cx * c + dx, yy, h * Math.sqrt(Math.max(0.05, 1 - (dx / Math.max(h, 1e-3)) ** 2))]; };
    let mood: any[] = [0, "open", 0, 0], mo: any[] = [0, "smile"]; for (const m of p.moods ?? []) if (f >= m[0]) mood = m; for (const m of p.mouths ?? []) if (f >= m[0]) mo = m;
    const per = 85 + Math.floor(hash01(seed, 3) * 40), blink = (Math.ceil(f) + Math.floor(hash01(seed, 5) * per)) % per < 4;
    eyes.forEach((e, i) => { const s = i ? 1 : -1, dx = s * u * 0.43, v = at(dx, u * 0.2); e.g.position.set(...v); e.g.scale.setScalar(u * 0.3); e.g.rotation.y = Math.asin(Math.max(-1, Math.min(1, dx / hw))) * 0.6; poseEye(e, s, mood[1], mood[2] ?? 0, mood[3] ?? 0, blink, f, p.tears); if (mood[4]) poseEye(e, s, i ? "happy" : "open", 0, 0, false, f, undefined); const joy = !e.ball.visible; e.back.visible = false; e.g.children[1].visible = !joy; e.arc.scale.setScalar(joy ? 1.15 : 1); if (joy) e.arc.position.z = 0.16; });
    const mode: string = mo[1], my = -u * 0.45, mv = at(0, my); mouth.position.set(mv[0], mv[1], mv[2] + u * 0.02); mouth.scale.setScalar(u); mouth.rotation.x = 0.2;
    const chew = mode === "chew", eat = mode === "eat", op = mode === "open" ? 1 : mode === "o" ? 0.42 : mode === "wide" ? 1.35 : eat ? 0.25 + 0.95 * Math.abs(Math.sin(f * 0.3)) : 0;
    arc.visible = op === 0 && mode !== "none"; hole.visible = op > 0; arc.rotation.z = mode === "sad" ? 0 : Math.PI; arc.position.set(chew ? Math.sin(f * 0.5) * 0.12 : 0, mode === "sad" ? -0.2 : 0.16, 0); arc.scale.set(mode === "sad" || chew ? 0.62 : 1, chew ? 0.45 + 0.25 * Math.sin(f * 0.5) : mode === "sad" ? 0.7 : 0.8, 1); hole.scale.set(mode === "o" ? 0.42 : 1.15 - op * 0.1, op, 1);
    cheeks.forEach((c, i) => { const s = i ? 1 : -1, v = at(s * u * 0.78, -u * 0.26); c.visible = kk > -0.2; c.position.set(v[0], v[1], v[2]); c.rotation.y = s * 0.6; c.scale.set(u, u * 0.7, u * 0.25).multiplyScalar(chew ? 1.35 + 0.2 * Math.sin(f * 0.5 + i) : 1); });
  };
  update(0); return { object: root, update };
};

/** one piece of food, about 3 studs wide, drawn facing the camera when it is flat */
export const food = (k: Kit, kind: string) => {
  const F: V3 = [Math.PI / 2, 0, 0], bowl = (c: string, liquid: string) => { k.cyl("flat", [0, -0.1, 0], 0.8, 1.5, 1.3, c, 28); k.cyl("flat", [0, 0.5, 0], 1.6, 1.6, 0.2, c, 28); k.cyl("flat", [0, 0.57, 0], 1.36, 1.36, 0.12, liquid, 28); };
  if (kind === "pizza") { k.cyl("plaster", [0, 0, 0], 1.6, 1.6, 0.34, "#d8923e", 32, F); k.cyl("flat", [0, 0, 0.14], 1.36, 1.36, 0.16, "#ffcf4a", 32, F); for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, r = i ? 0.92 : 0.1; k.cyl("flat", [Math.cos(a) * r, Math.sin(a) * r, 0.24], 0.25, 0.25, 0.1, "#d83a2e", 16, F); } for (let i = 0; i < 5; i++) k.soft("leaf", [Math.cos(i * 1.3) * 0.55, Math.sin(i * 1.3) * 0.55, 0.26], [0.26, 0.14, 0.06], "#4aa83a", [0, 0, i], 0.03); }
  else if (kind === "pancakes") { for (let i = 0; i < 6; i++) k.cyl("plaster", [Math.sin(i * 2) * 0.1, -0.9 + i * 0.36, 0], 1.45, 1.45, 0.3, i % 2 ? "#e0a050" : "#f0bc6a", 28); k.cyl("flat", [0, 1.12, 0], 1.0, 0.9, 0.1, "#a85a1e", 24); for (let i = 0; i < 5; i++) k.soft("flat", [Math.cos(i * 1.25) * 1.42, 0.75 - (i % 3) * 0.2, Math.sin(i * 1.25) * 1.42], [0.34, 1.0 + (i % 3) * 0.4, 0.2], "#a85a1e", [0, -i * 1.25 + Math.PI / 2, 0], 0.1); k.soft("flat", [0.1, 1.3, 0.1], [0.6, 0.3, 0.6], "#ffe87a", [0, 0.4, 0], 0.08); }
  else if (kind === "soup") { bowl("#ff7a4a", "#ffc24a"); for (let i = 0; i < 4; i++) k.soft("flat", [Math.cos(i * 1.6) * 0.7, 0.66, Math.sin(i * 1.6) * 0.7], [0.3, 0.16, 0.3], ["#ff7a2e", "#5ab83e"][i % 2], [0, i, 0], 0.05); }
  else if (kind === "chili") { bowl("#3a3a48", "#d8261a"); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.ball("flat", [s * (0.5 + i * 0.14), 0.7 + i * 0.22, 0.2 * s], 0.24 - i * 0.035, "#ff2a1a", 2); for (const s of [-1, 1]) k.soft("flat", [s * 1.75, 0.3, 0], [0.4, 0.24, 0.8], "#22222c", [0, 0, 0], 0.08); }
  else if (kind === "cake" || kind === "halfcake") { const half = kind === "halfcake"; for (const [r, y, h, c] of [[1.9, -1.4, 1.2, "#ffffff"], [1.4, -0.3, 1.1, "#ffe0ea"], [0.9, 0.7, 1.0, "#ffffff"]] as [number, number, number, string][]) { if (half) { k.box("flat", [-r / 2, y, 0], [r, h, r * 1.7], c); k.box("flat", [0.03, y, 0], [0.06, h * 0.94, r * 1.62], "#e8a85a"); k.box("flat", [0.06, y, 0], [0.06, 0.16, r * 1.62], "#e2486a"); } else k.cyl("flat", [0, y, 0], r, r, h, c, 32); const n = 12; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * r * 0.98; if (half && x > 0) continue; k.ball("flat", [half ? Math.max(x, -r) : x, y + h / 2, Math.sin(a) * r * (half ? 0.85 : 0.98)], 0.17, "#ff8ab0", 2); } } const cx = half ? -0.4 : 0; for (const s of half ? [-1] : [-1, 1]) { k.soft("flat", [cx + s * 0.25, 1.6, 0], [0.36, 0.7, 0.3], s < 0 ? "#22242c" : "#ffffff", [0, 0, 0], 0.06); k.ball("flat", [cx + s * 0.25, 2.1, 0], 0.2, "#e8b48a", 2); } }
  else if (kind === "broccoli") { k.cyl("flat", [0, -0.7, 0], 0.34, 0.46, 1.5, "#9ad86a", 14); for (const s of [-1, 1]) k.cyl("flat", [s * 0.42, -0.1, 0], 0.2, 0.28, 0.9, "#9ad86a", 10, [0, 0, -s * 0.7]); for (const [x, y, z, r] of [[0, 0.7, 0, 0.75], [-0.75, 0.35, 0, 0.58], [0.75, 0.35, 0, 0.58], [0, 0.35, 0.6, 0.55], [0, 0.35, -0.6, 0.55], [-0.4, 0.85, 0.3, 0.45], [0.45, 0.85, 0.25, 0.45]]) k.ball("leaf", [x, y, z], r, "#3a9a34", 3); }
  else if (kind === "carrot") { k.cyl("flat", [0, 0, 0], 0.08, 0.42, 2.2, "#ff8a2a", 16); for (const s of [-1, 0, 1]) k.soft("leaf", [s * 0.2, 1.45, 0], [0.16, 0.9, 0.12], "#4ab83a", [0, 0, -s * 0.3], 0.05); }
  else if (kind === "bread") { k.soft("plaster", [0, 0, 0], [2.6, 1.2, 1.3], "#d89040", [0, 0, 0], 0.5); for (const q of [-0.7, 0, 0.7]) k.soft("flat", [q, 0.6, 0], [0.18, 0.12, 0.9], "#f4d49a", [0, 0.4, 0], 0.05); }
  else if (kind === "sandwich") { for (const [y, h, c, w] of [[-0.55, 0.45, "#e8b060", 2.6], [-0.22, 0.18, "#5ab83e", 2.9], [-0.02, 0.2, "#e2483a", 2.6], [0.16, 0.14, "#ffd04a", 2.8], [0.45, 0.45, "#e8b060", 2.6]] as [number, number, string, number][]) k.soft("flat", [0, y, 0], [w, h, w * 0.7], c, [0, 0, 0], Math.min(h, 0.4) * 0.45); }
  else if (kind === "potato") { k.ball("plaster", [0, 0, 0], 1.2, "#c8925a", 3, [1.35, 0.85, 0.9]); for (const [x, y] of [[-0.7, 0.3], [0.3, -0.2], [0.8, 0.35], [-0.2, 0.55]]) k.ball("flat", [x, y, 0.92 - Math.abs(x) * 0.25], 0.1, "#8a5a30", 2); }
  else if (kind === "peanut") { k.ball("plaster", [-0.62, 0, 0], 0.78, "#d8a55e", 3); k.ball("plaster", [0.62, 0, 0], 0.84, "#d8a55e", 3); k.ball("plaster", [0, 0, 0], 0.62, "#c8924a", 3); for (let i = 0; i < 5; i++) k.box("flat", [-1.1 + i * 0.55, 0.1 * (i % 2), 0.76], [0.1, 0.9, 0.06], "#b07a38", [0, 0, 0.1]); }
  else if (kind === "spoon") { k.ball("flat", [0, 0, 0], 1.15, "#c8d0dc", 3, [1.15, 0.45, 0.9]); k.ball("flat", [0, 0.16, 0], 1.0, "#ffb03a", 3, [1.1, 0.42, 0.85]); k.cyl("flat", [-4.2, 0.3, 0], 0.17, 0.24, 6.6, "#c8d0dc", 12, [0, 0, Math.PI / 2 - 0.05]); }
};
const deg = (a?: number[]) => (a ?? [0, 0, 0]).map((v) => (v * Math.PI) / 180) as V3;
export const foodProp = (p: Record<string, any>) => {
  const root = new THREE.Group(), g = new THREE.Group(), k = new Kit(); k.at(0, 0, 0); food(k, p.kind); g.add(k.build()); g.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0); g.scale.setScalar(p.s ?? 1); root.add(g); const r = deg(p.rot);
  const update = (f: number) => { const [x, y, z] = track(p.path, f, [p.x ?? 0, p.y ?? 0, p.z ?? 0]); g.position.set(x, y + (p.bob ?? 0) * Math.sin(f * 0.15), z); g.rotation.set(r[0], r[1] + ((p.spin ?? 0) * f * Math.PI) / 180, r[2]); };
  update(0); return { object: root, update };
};
/** n pieces flying one after another from one place to another (into a mouth, or raining down when they stay) */
export const foodStream = (p: Record<string, any>, seed: number) => {
  const root = new THREE.Group(), n = p.n ?? 1, kinds: string[] = Array.isArray(p.kind) ? p.kind : [p.kind], sf: V3 = p.sf ?? [0, 0, 0], st: V3 = p.st ?? [0, 0, 0], protos = kinds.map((q) => { const k = new Kit(); k.at(0, 0, 0); food(k, q); return k.build(); });
  const H = (i: number, j: number) => hash01(seed + i * 7, j) * 2 - 1, r = deg(p.rot);
  const items = Array.from({ length: n }, (_, i) => { const g = protos[i % protos.length].clone(); root.add(g); return { g, a: [0, 1, 2].map((j) => p.from[j] + H(i, j) * sf[j]), b: [0, 1, 2].map((j) => p.to[j] + H(i, j + 4) * st[j]), f: (p.f0 ?? 0) + i * (p.every ?? 6), w: H(i, 9) }; });
  const update = (f: number) => items.forEach(({ g, a, b, f: f0, w }) => {
    const u = (f - f0) / (p.dur ?? 16); g.visible = u >= 0 && (u < 1 || !!p.stay); if (!g.visible) return; const q = Math.min(1, u), e = p.stay ? q * q : q;
    g.position.set(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * e + Math.sin(q * Math.PI) * (p.arc ?? 0), a[2] + (b[2] - a[2]) * q); g.scale.setScalar((p.s ?? 1) * (p.stay ? 1 : 1 - 0.55 * Math.max(0, q - 0.6) * 2.5)); const tw = (p.twist ?? 1) * q; g.rotation.set(r[0] + w * tw, r[1] + w * 2 * tw, r[2] + w * 3 * tw);
  });
  update(0); return { object: root, update };
};
