// The five places of the village: street, square, meadow, beach and the two interiors (cottage room, barn).
import * as THREE from "three";
import { rng } from "../core/rng";
import { groundPlane, Kit } from "./kit";
import { barrel, bench, bush, cord, house, lampPost, lantern, picket, pine, stall, tree } from "./pieces";

const flowersOnGrass = (k: Kit, r: () => number, n: number, x: () => number, z: () => number) => {
  k.at(0, 0, 0); const c = ["#ff6a9a", "#ffd23a", "#ffffff", "#b98af5", "#ff8a4a"];
  for (let i = 0; i < n; i++) { const a = x(), b = z(); k.cyl("flat", [a, 0.3, b], 0.05, 0.05, 0.6, "#4fae38", 4); k.ball("flat", [a, 0.65, b], 0.2, c[i % 5], 0, [1, 0.6, 1]); if (i % 2) for (let q = 0; q < 3; q++) k.cyl("flat", [a + 0.5 + q * 0.13, 0.28, b + 0.2], 0.09, 0.01, 0.6 + r() * 0.3, "#63bf3c", 3, [0.2 * (q - 1), q, 0.25 * (q - 1)]); }
};
const hills = (k: Kit, lit: boolean, z = -330) => { k.at(0, 0, 0); const c = lit ? ["#4c8a52", "#3f7a50", "#5a9a58"] : ["#78c94e", "#62b84a", "#8fd85e"]; for (let i = 0; i < 9; i++) k.ball("leaf", [-240 + i * 60 + ((i * 37) % 23), -14, z - ((i * 53) % 50)], 60 + ((i * 29) % 26), c[i % 3], 3, [1.25, 0.62, 0.8]); };
const clockTower = (k: Kit, x: number, z: number, lit: boolean, s = 1) => {
  k.at(x, 0, z, 0, s); k.box("block", [0, 15, 0], [11, 30, 11], "#e6e2da"); k.box("block", [0, 1.4, 0], [13, 2.8, 13], "#b9c0cc"); for (const y of [12, 22, 30]) k.box("flat", [0, y, 0], [12.2, 0.9, 12.2], "#ffffff");
  k.box("wood", [0, 4.6, 5.6], [4, 6.5, 0.4], "#a8552e"); k.cyl("flat", [0, 26, 5.6], 3.4, 3.4, 0.5, "#e8b030", 28, [Math.PI / 2, 0, 0]); k.cyl(lit ? "glow" : "flat", [0, 26, 5.75], 2.9, 2.9, 0.5, lit ? "#ffe6a0" : "#fffdf2", 28, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 12; i++) k.box("flat", [Math.sin(i * 0.5236) * 2.4, 26 + Math.cos(i * 0.5236) * 2.4, 6.05], [0.22, 0.5, 0.1], "#2a2a34", [0, 0, -i * 0.5236]); k.box("flat", [0, 26.9, 6.1], [0.26, 1.9, 0.1], "#2a2a34"); k.box("flat", lit ? [0, 26.6, 6.12] : [0.6, 26, 6.1], lit ? [0.4, 1.2, 0.1] : [1.4, 0.26, 0.1], "#2a2a34");   // midnight / three o'clock
  k.box("glass", [0, 17, 5.55], [2.2, 4.4, 0.2], "#2f8fe0"); k.cyl("shingle", [0, 36, 0], 9, 0.1, 12, "#4f7fb8", 4, [0, Math.PI / 4, 0]); k.ball("flat", [0, 42.4, 0], 0.7, "#ffd23a", 2);
};
const fountain = (k: Kit, x: number, z: number) => {
  k.at(x, 0, z); k.cyl("block", [0, 0.9, 0], 6.2, 6, 1.8, "#dfe3ea", 20); k.cyl("flat", [0, 1.9, 0], 6.4, 6.4, 0.3, "#ffffff", 20); k.cyl("glass", [0, 1.95, 0], 5.5, 5.5, 0.3, "#4ab4f0", 20); k.cyl("block", [0, 3.4, 0], 0.9, 0.7, 3.6, "#dfe3ea", 10); k.cyl("block", [0, 5.2, 0], 1, 2.9, 0.9, "#eef0f4", 16); k.cyl("glass", [0, 5.6, 0], 2.6, 2.6, 0.2, "#6ac6f6", 16); k.cyl("flat", [0, 6.4, 0], 0.4, 0.3, 1.6, "#ffffff", 8); k.ball("flat", [0, 7.4, 0], 0.6, "#ffd23a", 2);
  for (let i = 0; i < 10; i++) { const a = i * 0.628; for (let q = 0; q < 5; q++) k.ball("glow", [Math.cos(a) * (2.7 + q * 0.28), 5.4 - q * q * 0.2, Math.sin(a) * (2.7 + q * 0.28)], 0.13, "#d8f2ff", 0); }
};

export type VillageParams = { kind: "street" | "plaza" | "field" | "beach" | "room" | "barn"; lit?: number; seed?: number };

const street = (scene: THREE.Scene, k: Kit, lit: number, seed: number) => {
  const r = rng(seed), night = lit > 0;
  scene.add(groundPlane("lawn", 0, -60, 260, 320, -0.06, 16), groundPlane("cobble", 1, -70, 23, 220, 0, 10));
  for (const [side, x0] of [[1, -11.6], [-1, 13.6]] as const) {
    let z = 24, i = 0;
    while (z > -128) {
      const w = 12 + r() * 4.5, d = 11;
      house(k, { x: x0 - side * d / 2, z: z - w / 2, ry: side * Math.PI / 2, w, d, floors: r() < 0.45 ? 3 : 2, seed: seed * 50 + i * 2 + (side > 0 ? 0 : 1), lit, color: ["#ffd98a", "#ffc9b2", "#cfe6f5", "#fff1d6", "#f7c0cc", "#cfeccb"][(i * 2 + (side > 0 ? 0 : 3)) % 6], roof: ["#e2553d", "#4f7fb8", "#d9663a", "#3f8f86", "#c8483a"][(i + (side > 0 ? 0 : 2)) % 5], style: (["timber", "plaster", "brick", "timber", "siding", "stone"] as const)[(i + (side > 0 ? 0 : 3)) % 6], awning: i % 3 === 2 ? null : ["#f4b320", "#e8402f", "#2fa35c", "#2f86d6"][(i + (side > 0 ? 0 : 1)) % 4], balcony: i % 3 === 1 });
      if (i % 2) bush(k, x0 + side * 0.9, z - 1.4, 0.8, i + 3); else barrel(k, x0 + side * 1.1, z - 1.2, 0.85);
      if (r() < 0.6) { k.at(x0 + side * 1, 0, z - w * 0.9); k.cyl("flat", [0, 0.6, 0], 0.5, 0.72, 1.2, "#d8683a", 10); for (let q = 0; q < 5; q++) k.ball("leaf", [Math.cos(q * 1.3) * 0.45, 1.5, Math.sin(q * 1.3) * 0.45], 0.45, "#5fc73a", 1); k.ball("flat", [0, 2, 0.1], 0.3, "#ff5a8a", 1); k.ball("flat", [side * 0.4, 1.8, 0.4], 0.26, "#ffd23a", 1); }
      z -= w + 0.6 + (r() < 0.25 ? 3 : 0); i++;
    }
  }
  for (const z of [-15, -39, -63, -90]) { lampPost(k, -8.9, z, night); lampPost(k, 11, z - 11, night); }
  stall(k, 9.6, -31, "#e8402f", -1.2, 3); stall(k, -7.6, -47, "#2f86d6", 1.2, 5); bench(k, -8.6, -24, Math.PI / 2);
  for (let i = 0; i < 6; i++) cord(k, [-11.6, 15.2, -11 - i * 19], [13.6, 16.4, -14 - i * 19], i % 2 ? "flags" : "bulbs", night, i % 2 ? 1.4 : 1.8);
  clockTower(k, 1, -146, night, 1.25); hills(k, night);
};
const plaza = (scene: THREE.Scene, k: Kit, lit: number) => {
  const night = lit > 0; scene.add(groundPlane("lawn", 0, -60, 300, 320, -0.06, 16), groundPlane("cobble", 0, -8, 62, 76, 0, 10));
  const st = ["timber", "plaster", "brick", "siding", "timber", "stone"] as const;
  for (let i = 0; i < 5; i++) house(k, { x: -31 + i * 15.4, z: -47 - (i === 2 ? 6 : 0), w: 13.8, d: 11, floors: 2 + (i % 2), seed: 71 + i, lit, style: st[i], roof: ["#e2553d", "#4f7fb8", "#d9663a", "#3f8f86", "#c8483a"][i], color: ["#ffd98a", "#f7c0cc", "#fff1d6", "#cfe6f5", "#cfeccb"][i] });
  for (let i = 0; i < 4; i++) for (const s of [1, -1]) house(k, { x: -s * 32, z: -32 + i * 15, ry: s * Math.PI / 2, w: 13.5, d: 11, floors: 2, seed: 90 + i * 2 + (s > 0 ? 1 : 0), lit });
  clockTower(k, 6, -74, night, 1.1); fountain(k, -1, -27);
  stall(k, -13, -19, "#e8402f", 0.35, 2); stall(k, 14, -21, "#2fa35c", -0.35, 4); stall(k, 20, -10, "#f4b320", -0.9, 6); bench(k, -16, -9, 0.9);
  for (const [x, z] of [[-9.5, -31], [10, -33], [-20, -14], [21, -20]]) lampPost(k, x, z, night);
  tree(k, -20, -30, 1.15, 3); tree(k, 21, -32, 1.2, 4, "#6fd048"); for (let i = 0; i < 6; i++) bush(k, -24 + i * 9.6, -39.4, 0.95, i + 1); barrel(k, -17.5, -18); barrel(k, 17.8, -19.5, 0.9);
  cord(k, [-25, 15, -30], [0, 17, -40], "flags", night, 1.5); cord(k, [0, 17, -40], [25, 15, -30], "flags", night, 1.5); cord(k, [-26, 14, -16], [26, 14, -18], "bulbs", night, 1.6); hills(k, night);
};
const field = (scene: THREE.Scene, k: Kit, lit: number, seed: number) => {
  const r = rng(seed), night = lit > 0; scene.add(groundPlane("lawn", 0, -120, 900, 700, 0, 18));
  for (let i = 0; i < 26; i++) { k.at(0, 0, 0); const z = 12 - i * 3.3, x = 9 + Math.sin(i * 0.23) * 4 - i * 0.12; k.cyl("block", [x, 0.05, z], 1.5, 1.4, 0.24, "#efe2c6", 7, [0, i, 0]); k.cyl("block", [x + 2.3, 0.04, z + 1.4], 1.1, 1, 0.2, "#dccfb4", 6, [0, i * 2, 0]); }
  flowersOnGrass(k, r, 190, () => (r() - 0.5) * 80, () => 6 - r() * 60);
  tree(k, -13.5, -23, 1.1, 1); tree(k, 17, -24, 1.25, 2, "#6fd048"); tree(k, -22, -37, 1.4, 3); tree(k, 29, -30, 1.4, 5); pine(k, -29, -28, 1.3); pine(k, 23, -44, 1.5); pine(k, -36, -44, 1.6);
  for (let i = 0; i < 9; i++) bush(k, -34 + i * 8.6, -31 - ((i * 7) % 5), 0.9 + r() * 0.4, i + 11);
  picket(k, -30, -33.5, 19); picket(k, 14, -33.5, 20);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) house(k, { x: s * (47 + ((i * 13) % 17)), z: -46 - i * 25, ry: -s * 0.5, seed: 200 + i * 2 + (s > 0 ? 1 : 0), lit, floors: 2, scale: 1, plain: false });
  for (let i = 0; i < 13; i++) house(k, { x: -118 + i * 19.6, z: -236 - ((i * 17) % 20), seed: 300 + i, lit: lit ? 0.9 : 0, floors: 2 + (i % 2), scale: 1.25, plain: true });
  clockTower(k, -24, -262, night, 1.7); for (let i = 0; i < 14; i++) (i % 2 ? pine : (a: Kit, x: number, z: number, s: number) => tree(a, x, z, s, i))(k, -150 + i * 23, -214 - ((i * 11) % 9), 2.1);
  hills(k, night, -390);
};
const palm = (k: Kit, x: number, z: number, s = 1, ry = 0) => { k.at(x, 0, z, ry, s); for (let i = 0; i < 9; i++) k.cyl("wood", [i * i * 0.045, 0.7 + i * 1.3, 0], 0.62 - i * 0.03, 0.5 - i * 0.03, 1.45, i % 2 ? "#c08a52" : "#a8733f", 8, [0, 0, -i * 0.045]); for (let q = 0; q < 9; q++) { const a = q * 0.698, P = (u: number) => [u * 6, 12.4 + u * 2.6 - u * u * 5.4], n = 7; for (let j = 0; j < n; j++) { const [r0, y0] = P(j / n), [r1, y1] = P((j + 1) / n), rm = (r0 + r1) / 2, len = Math.hypot(r1 - r0, y1 - y0) + 0.16, tl = Math.atan2(y1 - y0, r1 - r0), wd = [0.7, 1.5, 1.9, 1.9, 1.6, 1.1, 0.5][j]; for (const e of [-1, 1]) k.box("leaf", [3.6 + Math.cos(a) * rm - Math.sin(a) * e * wd * 0.24, (y0 + y1) / 2 - 0.1, Math.sin(a) * rm + Math.cos(a) * e * wd * 0.24], [len, 0.1, wd * 0.52], q % 2 ? "#6fd048" : "#4fb842", [e * 0.4, -a, tl]); } } for (const q of [0, 2, 4]) k.ball("wood", [3.6 + Math.cos(q) * 0.6, 11.7, Math.sin(q) * 0.6], 0.45, "#8a5630", 1); };
const beach = (scene: THREE.Scene, k: Kit) => {
  scene.add(groundPlane("sand", 0, 0, 500, 120, 0, 20)); palm(k, -13, -17, 1.1, 0.2); palm(k, 15, -21, 1.25, 2.6); palm(k, -21, -26, 1.35, 1); const r = rng(5);
  k.at(0, 0, 0); for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 44, z = 4 - r() * 26; if (i % 3) k.ball("flat", [x, 0.08, z], 0.2 + r() * 0.12, ["#ffffff", "#ffb8a0", "#ffd98a"][i % 3], 1, [1, 0.5, 1]); else k.ball("rock", [x, 0.06, z], 0.35 + r() * 0.4, "#c8c2b8", 1, [1, 0.55, 1]); }
  k.at(-9.5, 0, -9, 0.3); k.box("hay", [0, 0.8, 0], [3, 1.6, 3], "#fff0c8"); for (const [a, b] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) { k.cyl("hay", [a, 1.2, b], 0.7, 0.62, 2.4, "#fff0c8", 9); k.cyl("hay", [a, 2.8, b], 0.75, 0.05, 0.9, "#fff0c8", 9); } k.box("flat", [0, 2.6, 0], [0.08, 2.4, 0.08], "#7a4526"); k.box("flat", [0.5, 3.4, 0], [1, 0.7, 0.06], "#e8402f");
  k.at(0, 0, 0); for (let i = 0; i < 5; i++) k.ball("leaf", [-150 + i * 74, -5, -300], 34 + (i % 3) * 10, "#62b84a", 2, [1.3, 0.6, 0.7]);
  k.at(-3, 0, -66, 0.4); k.box("wood", [0, 1.4, 0], [9, 2, 3.4], "#e2553d"); k.box("flat", [0, 2.5, 0], [9.6, 0.3, 3.9], "#ffffff"); k.cyl("wood", [0, 7, 0], 0.2, 0.16, 10, "#a9683a", 8); k.gable("flat", [1.8, 3.4, 0], 6, 8, 0.12, "#ffffff");
};
const room = (scene: THREE.Scene, k: Kit, lit: number, barn: boolean) => {
  const W = 30, D = 24, H = barn ? 15 : 12.5, zb = -11.5, beam = barn ? "#8a5230" : "#a9683a", night = lit > 0;
  const f = new Kit(); f.at(0, 0, 0); f.box("floor", [0, -0.3, 6], [60, 0.6, 60], barn ? "#d8a668" : "#e6ac6c"); f.box(barn ? "wood" : "paper", [0, H / 2, zb - 0.3], [W, H, 0.6], barn ? "#c8824c" : "#b4e2ff"); for (const s of [-1, 1]) f.box(barn ? "wood" : "paper", [s * (W / 2 + 0.3), H / 2, 2], [0.6, H, D * 1.3], barn ? "#b87444" : "#b4e2ff"); f.box("wood", [0, H + 0.3, 2], [W + 2, 0.6, D * 1.4], barn ? "#a8683c" : "#fff4e2");
  if (!barn) for (let i = 0; i < 4; i++) f.box("wood", [-11 + i * 7.4, H - 0.35, 1], [0.8, 0.7, D], beam);
  else for (const x of [-14.4, -7, 0.4, 7.8, 14.4]) f.box("wood", [x, H - 0.8, 1], [0.8, 0.8, D], beam);
  scene.add(f.build(false)); k.at(0, 0, 0);
  if (!barn) {
    k.box("flat", [0, 1.7, zb + 0.12], [W, 3.4, 0.25], "#ffffff"); for (let i = 0; i < 15; i++) k.box("flat", [-14 + i * 2, 1.9, zb + 0.27], [1.5, 2, 0.08], "#eef2f6"); k.box("flat", [0, 3.5, zb + 0.25], [W, 0.3, 0.5], "#ffffff"); k.box("flat", [0, 0.35, zb + 0.3], [W, 0.7, 0.4], "#ffffff"); k.box("flat", [0, H - 0.3, zb + 0.3], [W, 0.6, 0.6], "#ffffff");
    for (const s of [-1, 1]) { k.box("flat", [s * (W / 2 - 0.12), 1.7, 2], [0.25, 3.4, D * 1.2], "#ffffff"); k.box("flat", [s * (W / 2 - 0.25), 3.5, 2], [0.5, 0.3, D * 1.2], "#ffffff"); }
    k.box("flat", [-4.6, 7.6, zb + 0.15], [5.4, 5, 0.35], "#ffffff"); k.box("glow", [-4.6, 7.6, zb + 0.32], [4.6, 4.2, 0.1], night ? "#1d3170" : "#9ad8ff"); if (night) { k.ball("glow", [-3.5, 8.6, zb + 0.4], 0.55, "#fff6c8", 2, [1, 1, 0.1]); for (let i = 0; i < 7; i++) k.box("glow", [-6.5 + i * 0.6, 7 + ((i * 7) % 5) * 0.5, zb + 0.4], [0.1, 0.1, 0.05], "#ffffff"); } else { k.ball("glow", [-5.5, 8.3, zb + 0.36], 0.6, "#ffffff", 2, [1.5, 0.6, 0.1]); k.ball("glow", [-4.6, 6, zb + 0.36], 1.6, "#7bdc4c", 2, [1.4, 0.5, 0.05]); }
    k.box("flat", [-4.6, 7.6, zb + 0.45], [0.2, 4.2, 0.15], "#ffffff"); k.box("flat", [-4.6, 7.9, zb + 0.45], [4.6, 0.2, 0.15], "#ffffff"); k.box("wood", [-4.6, 10.6, zb + 0.7], [7.6, 0.25, 0.25], beam);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.soft("flat", [-4.6 + s * (2.4 + i * 0.4), 7.6, zb + 0.75 + (i % 2) * 0.15], [0.46, 6, 0.4], i % 2 ? "#f0584a" : "#d8402f", [0, 0, 0], 0.15);
    k.box("flat", [6.6, 1.6, zb + 1.5], [11, 3.2, 2.4], "#3f9fb0"); k.box("block", [6.6, 3.35, zb + 1.55], [11.4, 0.35, 2.8], "#fff6e8"); for (let i = 0; i < 4; i++) { k.box("flat", [2.6 + i * 2.7, 1.6, zb + 2.75], [2.2, 2.5, 0.14], "#57b9c8"); k.ball("flat", [3.4 + i * 2.7, 2.2, zb + 2.95], 0.14, "#ffd23a", 1); }
    k.box("tiles", [6.6, 4.9, zb + 0.2], [11.2, 2.8, 0.2], "#ffffff"); k.box("wood", [6.6, 8, zb + 0.8], [10, 0.3, 1.3], beam); for (let i = 0; i < 9; i++) { const c = ["#ff6a4a", "#ffd23a", "#4ac06a", "#ffffff", "#4a9af0"][i % 5]; if (i % 3 === 2) { k.cyl("flat", [2.4 + i * 1.05, 8.5, zb + 0.8], 0.36, 0.36, 0.75, "#ffffff", 12); k.ball("leaf", [2.4 + i * 1.05, 9.2, zb + 0.8], 0.55, "#5fc73a", 1); } else k.cyl("flat", [2.4 + i * 1.05, 8.6, zb + 0.8], 0.33, 0.4, 0.95, c, 12); }
    k.cyl("flat", [4, 4, zb + 1.6], 0.62, 0.7, 0.9, "#e2553d", 14); k.cyl("flat", [4, 4.5, zb + 1.6], 0.74, 0.74, 0.12, "#ffffff", 14); k.box("wood", [7.6, 3.6, zb + 1.6], [1.6, 0.14, 1.1], "#d8a060"); k.soft("flat", [7.6, 3.95, zb + 1.6], [1.2, 0.6, 0.7], "#d88a3a", [0, 0, 0], 0.25); for (let i = 0; i < 4; i++) k.ball("flat", [10 + (i % 2) * 0.5, 3.8 + (i > 1 ? 0.25 : 0), zb + 1.5 + (i > 1 ? 0.2 : 0)], 0.3, i % 2 ? "#ff5a3a" : "#8fd84a", 2);
    k.box("wood", [-11.6, 4.6, zb + 1.1], [4.8, 9.2, 1.8], "#c07a42"); for (let y = 0; y < 4; y++) { k.box("flat", [-11.6, 1.4 + y * 2.2, zb + 1.72], [4.1, 1.8, 0.7], "#6a3c20"); for (let i = 0; i < 8; i++) k.box("flat", [-13.3 + i * 0.47, 1.25 + y * 2.2 - (i % 3) * 0.08, zb + 1.95], [0.38, 1.45 - (i % 3) * 0.16, 0.6], ["#e8402f", "#ffd23a", "#2f86d6", "#4ac06a", "#ff8ac0"][(i + y) % 5]); }
    for (const [x, y, w, h, c] of [[1.4, 10, 1.7, 1.7, "#ffd98a"], [-14.6, 0, 0, 0, ""]] as [number, number, number, number, string][]) if (w) { k.box("wood", [x - 2, y - 1.6, zb + 0.2], [w + 0.5, h + 0.5, 0.25], beam); k.box("flat", [x - 2, y - 1.6, zb + 0.36], [w, h, 0.06], c); k.ball("flat", [x - 2, y - 1.7, zb + 0.42], 0.5, "#ff8a5a", 1, [1, 1, 0.1]); }
    k.soft("flat", [-1, 0.05, -4], [13, 0.12, 8.4], "#e85a4a", [0, 0, 0], 0.05); k.soft("flat", [-1, 0.09, -4], [11.8, 0.12, 7.2], "#ffe9c4", [0, 0, 0], 0.05); k.soft("flat", [-1, 0.13, -4], [10.4, 0.12, 5.8], "#3f9fb0", [0, 0, 0], 0.05); for (let i = 0; i < 7; i++) k.box("flat", [-5.3 + i * 1.45, 0.17, -4], [0.6, 0.1, 0.6], "#ffd23a", [0, 0.785, 0]);
    k.cyl("flat", [-1, H - 1, -5], 0.05, 0.05, 2, "#2a2a34", 6); k.cyl("flat", [-1, H - 2.3, -5], 1.2, 0.35, 0.9, "#ffd23a", 18); k.ball("glow", [-1, H - 2.8, -5], 0.42, "#fff0b8", 2, [1, 1, 1], 1.2);
    k.cyl("flat", [13, 0.9, -8], 0.8, 1.05, 1.8, "#d8683a", 14); for (let i = 0; i < 8; i++) k.ball("leaf", [13 + Math.cos(i) * 0.9, 2.5 + (i % 4) * 0.8, -8 + Math.sin(i * 1.3) * 0.8], 0.85, i % 2 ? "#5fc73a" : "#46ad3c", 2);
  } else {
    for (const x of [-14.4, -7, 0.4, 7.8, 14.4]) { k.box("wood", [x, H / 2, zb + 0.35], [0.9, H, 0.7], beam); if (Math.abs(x) < 14) { k.box("wood", [x + 1.5, H - 2.6, zb + 0.5], [0.5, 4.4, 0.5], beam, [0, 0, -0.785]); k.box("wood", [x - 1.5, H - 2.6, zb + 0.5], [0.5, 4.4, 0.5], beam, [0, 0, 0.785]); } } k.box("wood", [0, 8.6, zb + 0.35], [W, 0.8, 0.6], beam);
    const bale = (x: number, y: number, z: number, ry: number) => { k.at(x, y, z, ry); k.soft("hay", [0, 1.05, 0], [3.6, 2.1, 2.3], "#ffffff", [0, 0, 0], 0.22); for (const q of [-0.9, 0.9]) k.box("flat", [q, 1.05, 0], [0.14, 2.14, 2.34], "#a8683c"); };
    for (const [x, y, z, a] of [[-11.8, 0, -9, 0.1], [-8, 0, -9.3, -0.1], [-10, 2.1, -9.2, 0.05], [-12.6, 0, -5.6, 1.4], [9.6, 0, -9.2, 0.1], [13, 0, -8.6, -0.3], [11.2, 2.1, -9, 0], [13, 0, -4.6, 1.5]]) bale(x, y, z, a);
    k.at(0, 0, 0); k.box("wood", [4, 5.8, zb + 0.3], [3.8, 3.8, 0.3], "#fff0dc"); k.box("glow", [4, 5.8, zb + 0.5], [3.1, 3.1, 0.1], night ? "#1d3170" : "#9ad8ff"); if (night) k.ball("glow", [4.6, 6.5, zb + 0.56], 0.45, "#fff6c8", 2, [1, 1, 0.1]); k.box("wood", [4, 5.8, zb + 0.62], [0.24, 3.2, 0.14], "#fff0dc"); k.box("wood", [4, 5.8, zb + 0.62], [3.2, 0.24, 0.14], "#fff0dc");
    for (const x of [-5.2, -3.4]) k.box("wood", [x, 4.6, zb + 1.5], [0.3, 9.6, 0.3], "#e2aa6a", [-0.12, 0, 0]); for (let i = 0; i < 8; i++) k.box("wood", [-4.3, 0.8 + i * 1.1, zb + 1.95 - i * 0.13], [1.8, 0.24, 0.24], "#e2aa6a");
    lantern(k, 0.4, 9.6, zb + 1.8, true, 1); lantern(k, -9.4, 9.4, zb + 1.8, true, 1); k.box("flat", [0.4, 10.6, zb + 1.2], [0.14, 0.14, 1.6], "#2f3443"); k.box("flat", [-9.4, 10.4, zb + 1.2], [0.14, 0.14, 1.6], "#2f3443");
    k.cyl("wood", [6.8, 3, zb + 1.1], 0.12, 0.12, 6, "#d89a5a", 7, [-0.1, 0, 0.12]); for (const q of [-0.5, 0, 0.5]) k.cyl("flat", [6.4 + q, 6.7, zb + 0.9], 0.07, 0.05, 1.7, "#aab2c0", 6); k.box("flat", [6.4, 5.9, zb + 0.9], [1.2, 0.14, 0.14], "#aab2c0"); k.cyl("flat", [-6.6, 6.2, zb + 0.7], 0.9, 0.9, 0.16, "#8a93a4", 18, [Math.PI / 2, 0, 0]);
    barrel(k, 6.9, -8.6, 1.1); const r = rng(3); k.at(0, 0, 0); for (let i = 0; i < 150; i++) k.box("flat", [(r() - 0.5) * 26, 0.05, -9 + r() * 12], [0.9 + r(), 0.05, 0.1], ["#ffd66a", "#e0a83a", "#f4c85a"][i % 3], [0, r() * 6, 0]);
  }
};

export const buildVillage = (scene: THREE.Scene, p: VillageParams) => {
  const k = new Kit(), lit = p.lit ?? 0, seed = p.seed ?? 4;
  if (p.kind === "street") street(scene, k, lit, seed); else if (p.kind === "plaza") plaza(scene, k, lit); else if (p.kind === "field") field(scene, k, lit, seed); else if (p.kind === "beach") beach(scene, k); else room(scene, k, lit, p.kind === "barn");
  scene.add(k.build());
};
