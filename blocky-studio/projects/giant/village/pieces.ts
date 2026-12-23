// Pieces of the village: houses with shutters, awnings and flower boxes, trees, lamps, stalls, fences.
import { rng } from "../core/rng";
import { Kit, type Tex } from "./kit";

export type HouseOpts = {
  x: number; z: number; ry?: number; seed?: number; scale?: number;
  w?: number; d?: number; floors?: number; style?: "plaster" | "siding" | "brick" | "timber" | "stone" | "barn" | "hut";
  color?: string; roof?: string; shutter?: string; door?: string; awning?: string | null; balcony?: boolean; lit?: number; jump?: number; plain?: boolean;
};
const WALLS = ["#ffe3b0", "#ffd0b8", "#cfe6f5", "#fff1d6", "#f7c6cf", "#d5efcf", "#ffd98a", "#dcd2f2"];
const ROOFS = ["#e2553d", "#d9663a", "#4f7fb8", "#c8483a", "#7a5a9a", "#3f8f86"];
const SHUT = ["#2f86d6", "#2fa36b", "#e0603c", "#f0b429", "#7b58c4", "#1f9aa0"];
const DOORS = ["#c8432f", "#2c6fb8", "#2f8f5a", "#8a5230", "#e0a020"];
const FLOWERS = ["#ff5a8a", "#ffd23a", "#ffffff", "#ff7a3a", "#c86af0"];

const flowerBox = (k: Kit, r: () => number, x: number, y: number, z: number, w: number) => {
  k.box("wood", [x, y, z + 0.35], [w, 0.6, 0.7], "#a9683a");
  const n = Math.round(w / 0.42);
  for (let i = 0; i < n; i++) { const px = x - w / 2 + (i + 0.5) * (w / n), py = y + 0.42 + r() * 0.2; k.ball("leaf", [px, py, z + 0.4 + (r() - 0.5) * 0.3], 0.34, "#4fc43c", 1); k.ball("flat", [px + (r() - 0.5) * 0.3, py + 0.26, z + 0.62 + (r() - 0.5) * 0.2], 0.18, FLOWERS[Math.floor(r() * 5)], 1); }
};
const windowAt = (k: Kit, r: () => number, x: number, y: number, z: number, w: number, h: number, shutter: string | null, lit: boolean, box: boolean) => {
  k.box("flat", [x, y, z + 0.08], [w + 0.5, h + 0.5, 0.3], "#ffffff");
  if (lit) k.box("glow", [x, y, z + 0.2], [w, h, 0.14], "#ffcf6a", [0, 0, 0], 1.15);
  else { k.box("glass", [x, y, z + 0.2], [w, h, 0.14], "#2f8fe0"); k.box("glow", [x - w * 0.2, y + h * 0.12, z + 0.275], [w * 0.16, h * 0.62, 0.01], "#9fdcff", [0, 0, -0.5]); }
  k.box("flat", [x, y, z + 0.32], [0.16, h, 0.12], "#ffffff"); k.box("flat", [x, y + h * 0.08, z + 0.32], [w, 0.16, 0.12], "#ffffff");
  k.box("flat", [x, y - h / 2 - 0.32, z + 0.32], [w + 0.9, 0.26, 0.7], "#ffffff");
  if (shutter) for (const s of [-1, 1]) {
    const sx = x + s * (w / 2 + 0.25 + w * 0.27); k.soft("wood", [sx, y, z + 0.2], [w * 0.52, h + 0.5, 0.24], shutter, [0, s * -0.12, 0], 0.05);
    for (let i = 0; i < 5; i++) k.box("flat", [sx, y - h * 0.38 + i * h * 0.19, z + 0.36], [w * 0.36, h * 0.07, 0.08], shutter, [0.5, s * -0.12, 0], 0.72);
  }
  if (box) flowerBox(k, r, x, y - h / 2 - 0.55, z + 0.3, w + 0.8);
};
export const awning = (k: Kit, x: number, y: number, z: number, w: number, depth: number, color: string) => {
  const n = Math.max(4, Math.round(w / 1.15)), sw = w / n, a = 0.5, L = depth / Math.cos(a);
  for (let i = 0; i < n; i++) { const c = i % 2 ? "#fffaf0" : color, px = x - w / 2 + (i + 0.5) * sw; k.box("flat", [px, y - (Math.sin(a) * L) / 2, z + depth / 2], [sw, 0.14, L], c, [a, 0, 0]); k.box("flat", [px, y - Math.sin(a) * L - 0.32, z + depth], [sw, 0.7, 0.12], c); k.cyl("flat", [px, y - Math.sin(a) * L - 0.66, z + depth], sw / 2, sw / 2, 0.12, c, 12, [Math.PI / 2, 0, 0]); }
};
export const lantern = (k: Kit, x: number, y: number, z: number, lit: boolean, s = 1) => {
  k.box("flat", [x, y + 0.62 * s, z], [0.9 * s, 0.16 * s, 0.9 * s], "#2c2f3a"); k.cyl("flat", [x, y + 0.85 * s, z], 0.4 * s, 0.05 * s, 0.4 * s, "#2c2f3a", 4, [0, 0.78, 0]);
  k.box("glow", [x, y, z], [0.62 * s, 1.05 * s, 0.62 * s], lit ? "#ffd87a" : "#fff2c8", [0, 0, 0], lit ? 1.5 : 0.95); k.box("flat", [x, y - 0.6 * s, z], [0.78 * s, 0.14 * s, 0.78 * s], "#2c2f3a");
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.box("flat", [x + a * 0.34 * s, y, z + b * 0.34 * s], [0.09 * s, 1.1 * s, 0.09 * s], "#2c2f3a");
};

export const house = (k: Kit, o: HouseOpts) => {
  const r = rng((o.seed ?? 1) * 977 + 5), pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const style = o.style ?? pick(["plaster", "timber", "siding", "brick", "stone", "timber", "plaster"] as const), w = o.w ?? 12 + r() * 4, d = o.d ?? 11, floors = o.floors ?? (r() < 0.6 ? 2 : 3), lit = o.lit ?? 0;
  const wall = o.color ?? pick(WALLS), roof = o.roof ?? pick(ROOFS), shutter = o.shutter ?? pick(SHUT), door = o.door ?? pick(DOORS), jump = o.jump ?? 0, beam = "#7a4526";
  const tex: Tex = style === "siding" || style === "barn" ? "siding" : style === "brick" ? "brick" : style === "stone" ? "block" : style === "hut" ? "wood" : "plaster", tint = style === "brick" ? "#fff4ee" : style === "stone" ? "#d8dce6" : wall;
  k.at(o.x, 0, o.z, o.ry ?? 0, o.scale ?? 1);
  const H0 = 7, H1 = 5.6, f = d / 2;
  k.box("block", [0, 0.6, 0], [w + 0.7, 1.2, d + 0.7], "#b9c0cc");
  let y = 0;
  for (let i = 0; i < floors; i++) {
    const h = i ? H1 : H0, over = i && style === "timber" ? 0.6 : 0, ww = w + over, zf = f + over / 2;
    k.box(i ? tex : style === "timber" ? "block" : tex, [0, y + h / 2, 0], [ww, h, d + over], i || style !== "timber" ? tint : "#dfe3ea");
    if (i) k.box(style === "timber" ? "wood" : "flat", [0, y + 0.1, 0], [ww + 0.35, 0.5, d + over + 0.35], style === "timber" ? beam : "#ffffff");
    if (style === "timber" && i) {
      for (const s of [-1, 1]) { k.box("wood", [s * (ww / 2 - 0.2), y + h / 2, zf], [0.55, h, 0.3], beam); k.box("wood", [s * ww * 0.36, y + h / 2, zf + 0.02], [0.4, h * 1.05, 0.26], beam, [0, 0, s * 0.5]); }
      k.box("wood", [0, y + h / 2, zf], [0.45, h, 0.3], beam); k.box("wood", [0, y + h - 0.2, zf], [ww, 0.45, 0.3], beam);
      for (const j of [-0.4, -0.13, 0.13, 0.4]) k.box("wood", [ww * j, y - 0.25, zf - 0.1], [0.4, 0.5, 0.8], beam);
    } else if (style !== "hut") for (const s of [-1, 1]) for (const zz of [1, -1]) k.box(style === "barn" ? "flat" : style === "siding" ? "flat" : "block", [s * (ww / 2 - 0.1), y + h / 2, zz * (f - 0.1)], [0.75, h, 0.75], style === "siding" || style === "barn" ? "#ffffff" : "#eceff4");
    const n = Math.max(2, Math.floor(ww / 5.4)), wy = y + h * (i ? 0.52 : 0.56);
    if (style === "barn") { if (!i) { k.box("flat", [0, 3.4, f + 0.1], [6.6, 6.8, 0.3], "#ffffff"); k.box("wood", [0, 3.3, f + 0.22], [5.9, 6.4, 0.3], "#c23a2a"); for (const s of [-1, 1]) k.box("flat", [0, 3.3, f + 0.42], [0.45, 8.4, 0.14], "#ffffff", [0, 0, s * 0.74]); } }
    else if (!i) {
      const side = r() < 0.5 ? 1 : -1, dx = side * w * 0.27;
      k.box("flat", [dx, 2.9 + 0.5, f + 0.1], [3.5, 5.6, 0.35], "#ffffff"); k.box("wood", [dx, 3.2, f + 0.26], [2.7, 5, 0.3], door); k.ball("flat", [dx + 0.95, 3.1, f + 0.5], 0.17, "#ffd23a", 1);
      if (lit > 0) k.box("glow", [dx, 4.9, f + 0.42], [1.5, 0.7, 0.05], "#ffd87a", [0, 0, 0], 1.2); else k.box("glass", [dx, 4.9, f + 0.42], [1.5, 0.7, 0.05], "#8fd0ff");
      k.box("block", [dx, 0.35, f + 1], [3.9, 0.7, 1.6], "#d5dae2"); if (!o.plain) lantern(k, dx + side * -2.35, 5.4, f + 0.7, lit > 0, 0.62);
      const sx = -side * w * 0.2, shop = !o.plain && o.awning !== null && (o.awning !== undefined || r() < 0.65);
      if (shop) {
        k.box("wood", [sx, 3.5, f + 0.12], [w * 0.5, 4.6, 0.4], beam); if (lit > 0) k.box("glow", [sx, 3.7, f + 0.3], [w * 0.43, 3.4, 0.2], "#ffcf6a", [0, 0, 0], 1.05); else k.box("glass", [sx, 3.7, f + 0.3], [w * 0.43, 3.4, 0.2], "#2f8fe0");
        for (const q of [-0.07, 0.07]) k.box("wood", [sx + w * q, 3.7, f + 0.42], [0.18, 3.4, 0.12], beam);
        for (let q = 0; q < 6; q++) k.soft("flat", [sx - w * 0.18 + q * w * 0.072, 2.35, f + 0.55], [0.55, 0.45 + r() * 0.4, 0.4], ["#e8a04a", "#ffd23a", "#d8603a", "#f4e0b0"][q % 4]);
        awning(k, sx, H0 + 0.1, f + 0.1, w * 0.56, 3, o.awning ?? pick(["#e8402f", "#f4b320", "#2fa35c", "#2f86d6", "#e85a9a"]));
      } else windowAt(k, r, sx, wy, f, 2.3, 2.9, shutter, r() < lit, r() < 0.6);
    } else {
      const bal = !o.plain && i === 1 && (o.balcony ?? r() < 0.3);
      for (let a = 0; a < n; a++) windowAt(k, r, (a - (n - 1) / 2) * (ww / n), wy, zf, 2, 2.8, shutter, r() < lit, !bal && r() < 0.55);
      if (bal) { k.box("wood", [0, y + 0.5, zf + 1.1], [ww * 0.8, 0.35, 2.4], beam); k.box("wood", [0, y + 2.5, zf + 2.2], [ww * 0.8, 0.25, 0.25], beam); for (let q = 0; q < 12; q++) k.box("wood", [ww * 0.8 * (q / 11 - 0.5), y + 1.5, zf + 2.2], [0.2, 2, 0.2], beam); flowerBox(k, r, 0, y + 2.6, zf + 2.2, ww * 0.7); }
    }
    for (const s of [-1, 1]) if (i || style === "hut") { k.box("flat", [s * (ww / 2 + 0.05), wy, 0], [0.2, 3, 2.4], "#ffffff"); k.box(r() < lit ? "glow" : "glass", [s * (ww / 2 + 0.12), wy, 0], [0.2, 2.5, 1.9], lit ? "#ffcf6a" : "#2f8fe0"); }
    y += h;
  }
  const front = o.plain ? true : r() < 0.55, rw = front ? w : d, rl = front ? d : w, rh = rw * (0.36 + r() * 0.12), a = Math.atan2(rh, rw / 2), L = Math.hypot(rh, rw / 2) + 1.5, ry = front ? 0 : Math.PI / 2, Y = y + jump;
  for (const s of [-1, 1]) k.gable(style === "brick" ? "brick" : tex, front ? [0, Y, s * (d / 2 - 0.3)] : [s * (w / 2 - 0.3), Y, 0], rw + (style === "timber" ? 0.5 : 0), rh, 0.6, tint, ry);
  for (const s of [-1, 1]) {
    const cx = (s * rw) / 4 + s * 0.35, cy = Y + rh / 2 - 0.15, slab = (off: number, t: number, th: number, len: number, wid: number, col: string, gain = 1) => {
      const ux = cx + Math.sin(a) * off * s, uy = cy + Math.cos(a) * off;
      if (front) k.box(th > 0.4 ? "shingle" : "flat", [ux, uy, t], [wid, th, len], col, [0, 0, -s * a], gain); else k.box(th > 0.4 ? "shingle" : "flat", [t, uy, ux], [len, th, wid], col, [s * a, 0, 0], gain);
    };
    slab(0.25, 0, 0.55, rl + 1.8, L, roof); for (const e of [-1, 1]) slab(0.1, e * (rl / 2 + 0.95), 0.39, 0.3, L, style === "timber" ? beam : "#ffffff");
  }
  k.box("flat", [0, Y + rh + 0.32, 0], front ? [0.7, 0.4, rl + 2] : [rl + 2, 0.4, 0.7], roof, [0, 0, 0], 0.8);
  if (front && rh > 3.5) { k.cyl("flat", [0, Y + rh * 0.42, d / 2 + 0.1], 1, 1, 0.3, "#ffffff", 20, [Math.PI / 2, 0, 0]); if (lit > 0.3) k.cyl("glow", [0, Y + rh * 0.42, d / 2 + 0.25], 0.72, 0.72, 0.12, "#ffcf6a", 20, [Math.PI / 2, 0, 0]); else k.cyl("glass", [0, Y + rh * 0.42, d / 2 + 0.25], 0.72, 0.72, 0.12, "#2f8fe0", 20, [Math.PI / 2, 0, 0]); }
  if (style !== "barn") { k.box("brick", [w * 0.26, Y + rh * 0.9, -d * 0.16], [1.6, 4, 1.6], "#fff4ee"); k.box("block", [w * 0.26, Y + rh * 0.9 + 2, -d * 0.16], [2, 0.4, 2], "#d5dae2"); }
};

export const tree = (k: Kit, x: number, z: number, s = 1, seed = 1, tint = "#5fc73a") => {
  const r = rng(seed * 31 + 7); k.at(x, 0, z, r() * 6, s);
  k.cyl("wood", [0, 2.2, 0], 0.62, 0.42, 4.4, "#9a6238", 9); for (const q of [-1, 1]) k.cyl("wood", [q * 0.7, 4.4, 0], 0.26, 0.18, 2.2, "#9a6238", 7, [0, 0, -q * 0.7]);
  const lobes: [number, number, number, number][] = [[0, 7.2, 0, 2.5], [1.7, 6.1, 0.5, 1.9], [-1.7, 6.2, 0.3, 1.95], [0.3, 5.9, 1.6, 1.8], [-0.2, 6.1, -1.6, 1.8], [0.9, 8.4, -0.3, 1.6], [-0.9, 8.3, 0.5, 1.5]];
  lobes.forEach(([a, b, c, q], i) => k.ball("leaf", [a, b, c], q, i % 3 ? tint : "#7bdc4c", 2, [1, 0.9, 1]));
};
export const pine = (k: Kit, x: number, z: number, s = 1) => { k.at(x, 0, z, x, s); k.cyl("wood", [0, 1, 0], 0.4, 0.35, 2, "#8a5630", 8); [[2.7, 3.4, 3], [2.1, 3, 5], [1.45, 2.8, 6.9]].forEach(([a, h, y], i) => k.cyl("leaf", [0, y, 0], a, 0.1, h, ["#3a9a44", "#45ab4a", "#55bd52"][i], 11)); };
export const bush = (k: Kit, x: number, z: number, s = 1, seed = 1, flowers = true) => { const r = rng(seed * 17 + 3); k.at(x, 0, z, r() * 6, s); for (let i = 0; i < 4; i++) k.ball("leaf", [(r() - 0.5) * 1.8, 0.7 + r() * 0.4, (r() - 0.5) * 1.2], 0.85 + r() * 0.3, i % 2 ? "#58bf3a" : "#6fd048", 2); if (flowers) for (let i = 0; i < 7; i++) { const a = r() * 6.3; k.ball("flat", [Math.cos(a) * 1.3, 0.8 + r() * 0.9, Math.sin(a) * 1.1], 0.17, FLOWERS[Math.floor(r() * 5)], 1); } };
export const lampPost = (k: Kit, x: number, z: number, lit: boolean) => { k.at(x, 0, z); k.cyl("flat", [0, 0.5, 0], 0.55, 0.42, 1, "#2f3443", 8); k.cyl("flat", [0, 4.6, 0], 0.19, 0.15, 8, "#2f3443", 8); k.box("flat", [0, 8.2, 0], [1.6, 0.16, 0.16], "#2f3443"); lantern(k, 0, 9.4, 0, lit, 1.15); k.ball("leaf", [-0.7, 7.5, 0], 0.5, "#58bf3a", 1); k.ball("leaf", [0.7, 7.5, 0], 0.5, "#58bf3a", 1); k.ball("flat", [-0.7, 7.7, 0.42], 0.2, "#ff5a8a", 1); k.ball("flat", [0.8, 7.55, 0.45], 0.2, "#ffd23a", 1); };
export const stall = (k: Kit, x: number, z: number, color: string, ry = 0, seed = 1) => {
  const r = rng(seed * 7 + 1); k.at(x, 0, z, ry); k.box("wood", [0, 1.3, 0], [5, 2.6, 2.2], "#c88a4e"); k.box("wood", [0, 2.75, 0.1], [5.4, 0.3, 2.7], "#e2aa6a"); for (const s of [-1, 1]) for (const q of [-1, 1.3]) k.box("wood", [s * 2.4, 3.6, q], [0.28, 7.2, 0.28], "#a9683a"); awning(k, 0, 8.2, -1.4, 6, 3.4, color);
  for (let c = 0; c < 3; c++) { k.box("wood", [-1.65 + c * 1.65, 3.15, 0.35], [1.4, 0.5, 1.5], "#a9683a"); for (let i = 0; i < 9; i++) k.ball("flat", [-1.65 + c * 1.65 + (r() - 0.5) * 1.05, 3.5 + r() * 0.2, 0.35 + (r() - 0.5) * 1.1], 0.27, [["#e8402f", "#ff6a4a"], ["#ffb020", "#ffd23a"], ["#6cc93a", "#9be05a"]][c][i % 2], 1); }
};
export const picket = (k: Kit, x0: number, z0: number, n: number, ry = 0) => { k.at(x0, 0, z0, ry); for (let i = 0; i < n; i++) { k.box("flat", [i * 0.95, 1.15, 0], [0.55, 2.3, 0.2], "#ffffff"); k.cyl("flat", [i * 0.95, 2.45, 0], 0.39, 0.02, 0.4, "#ffffff", 4, [0, 0.785, 0]); } for (const y of [0.75, 1.65]) k.box("flat", [(n - 1) * 0.475, y, -0.16], [n * 0.95, 0.22, 0.16], "#f0f0f0"); };
export const bench = (k: Kit, x: number, z: number, ry = 0) => { k.at(x, 0, z, ry); for (let i = 0; i < 3; i++) { k.box("wood", [0, 1.5, -0.4 + i * 0.42], [4.4, 0.16, 0.36], "#d08a4a"); k.box("wood", [0, 2.2 + i * 0.42, -0.75], [4.4, 0.34, 0.14], "#d08a4a"); } for (const s of [-1, 1]) { k.box("flat", [s * 1.8, 0.75, 0], [0.24, 1.5, 1.2], "#2f3443"); k.box("flat", [s * 1.8, 2.2, -0.86], [0.24, 1.9, 0.16], "#2f3443"); } };
export const barrel = (k: Kit, x: number, z: number, s = 1) => { k.at(x, 0, z, 0, s); k.cyl("wood", [0, 0.6, 0], 0.72, 0.92, 1.2, "#c07a42", 14); k.cyl("wood", [0, 1.8, 0], 0.92, 0.72, 1.2, "#c07a42", 14); for (const y of [0.35, 1.2, 2.05]) k.cyl("flat", [0, y, 0], y === 1.2 ? 0.96 : 0.84, y === 1.2 ? 0.96 : 0.84, 0.2, "#4a5163", 14); };
/** a sagging cord between two points with bulbs or flags on it */
export const cord = (k: Kit, a: [number, number, number], b: [number, number, number], kind: "bulbs" | "flags", lit: boolean, sag = 2.2) => {
  k.at(0, 0, 0); const n = kind === "bulbs" ? 11 : 13, pt = (u: number): [number, number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
  for (let i = 0; i < n; i++) { const p = pt(i / n), q = pt((i + 1) / n), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy, q[2] - p[2]); k.box("flat", [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [L, 0.1, 0.1], "#2a2a34", [0, 0, Math.atan2(dy, dx)]);
    if (!i) continue; if (kind === "bulbs") k.ball("glow", [p[0], p[1] - 0.4, p[2]], 0.34, "#ffe08a", 1, [1, 1.2, 1], lit ? 1.6 : 1.05); else k.box("flat", [p[0], p[1] - 0.75, p[2]], [1.15, 1.3, 0.06], ["#ff5a4a", "#ffd23a", "#4ac06a", "#4a9af0", "#ff8ac0"][i % 5]); }
};
