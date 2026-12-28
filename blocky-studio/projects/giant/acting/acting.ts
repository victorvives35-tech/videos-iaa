// Acting: body language with elbows and knees. New clips, blending between them, breathing, looking around and talking with the hands.
import { hash01 } from "../core/rng";
import type { Key } from "../core/ease";
import { clips, evalClip, type Pose } from "./clips";

type P = Record<string, number>;
const CH: Record<string, string> = { Lp: "L.shoulderPitch", Rp: "R.shoulderPitch", Lr: "L.shoulderRoll", Rr: "R.shoulderRoll", Le: "L.elbow", Re: "R.elbow", Lf: "L.flip", Ll: "L.len", Rl: "R.len", Lt: "L.twist", Rt: "R.twist", Lh: "L.hipPitch", Rh: "R.hipPitch", Lk: "L.knee", Rk: "R.knee", tp: "torsoPitch", tr: "torsoRoll", ty: "torsoYaw", hp: "headPitch", hy: "headYaw", hr: "headRoll", y: "rootY", by: "bodyYaw", bp: "bodyPitch", free: "free", sq: "squash" };
/** poses at frames: { 0: {...}, 6: {...} }; p, e, t, r, h, k without a side set both sides */
const act = (name: string, keys: Record<number, P>, period?: number) => {
  const tr: Record<string, Key[]> = {}, all = new Set<string>(), full = Object.entries(keys).map(([f, q]) => { const o: P = {}; for (const [k, v] of Object.entries(q)) if (k.length === 1 && "petrhkl".includes(k)) { o["L" + k] ??= v; o["R" + k] ??= v; } else o[k] = v; for (const k in o) all.add(k); return [Number(f), o] as const; });
  for (const k of all) { let last = 0; const first = full.find(([, o]) => k in o)!; last = first[1][k]; tr[CH[k]] = full.map(([f, o]) => { if (k in o) last = o[k]; return { f, v: last, ease: "sine" }; }); }
  clips.add(name, { ...(period ? { loop: true, period } : {}), tracks: tr });
};
const loop = act;
act("relax", { 0: { p: 0, r: 4, e: 8, t: 10, h: 0, k: 0, tp: 0, tr: 0, hp: 0, hr: 0, y: 0 } });
act("hips", { 0: { p: -12, r: 34, e: 88, t: 62 } }); act("crossed", { 0: { Lp: 50, Rp: 30, r: -15, l: 0.65, Le: 92, Re: 96, Lt: 84, Rt: 84 } });
act("think2", { 0: { Rp: 58, Re: 118, Rt: 30, Rr: 0, Lp: 30, Le: 92, Lt: 80, hr: 7, hp: -4 } }); act("palmface", { 0: { Rp: 40, Re: 60, Rt: 20, hp: 0 }, 6: { Rp: 84, Re: 118, Rt: 34, hp: 20, tp: 6 } });
act("cheeks", { 0: { p: 66, e: 128, t: 8, r: 6, tp: -7, hp: -4 } }); act("shrug2", { 0: { p: 14, r: 26, e: 92, t: -48, hr: 9, y: 0 }, 5: { y: 0.1 }, 10: { y: 0 } });
loop("clap2", { 0: { p: 48, e: 74, t: 20, r: 6 }, 4: { p: 52, e: 74, t: 52, r: 0 }, 8: { p: 48, e: 74, t: 20, r: 6 } }, 8);
loop("jump2", { 0: { p: 150, r: 24, e: 30, h: 38, k: 72, y: 0, sq: 0.9 }, 4: { p: 172, r: 30, e: 6, h: 4, k: 10, y: 1.1, sq: 1.08 }, 8: { p: 168, h: 14, k: 40, y: 1.25, sq: 1.02 }, 14: { p: 150, r: 24, e: 30, h: 38, k: 72, y: 0, sq: 0.9 } }, 14);
loop("lol", { 0: { p: 34, e: 96, t: 74, tp: 14, hp: 8, y: 0 }, 5: { tp: 5, hp: -14, y: 0.06 }, 10: { tp: 14, hp: 8, y: 0 } }, 10); loop("lolPoint", { 0: { Rp: 84, Re: 8, Rt: 0, Lp: 32, Le: 96, Lt: 74, tp: 9, hp: 4 }, 5: { tp: 1, hp: -12, Rp: 90 }, 10: { tp: 9, hp: 4, Rp: 84 } }, 10);
act("point", { 0: { Rp: 40, Re: 80 }, 5: { Rp: 88, Re: 4, tp: 7, Lp: -8, Le: 24 } }); act("pointL", { 0: { Lp: 40, Le: 80 }, 5: { Lp: 30, Lr: 74, Le: 4, Lt: 0 } }); act("pointR", { 0: { Rp: 40, Re: 80 }, 5: { Rp: 30, Rr: 74, Re: 4, Rt: 0 } });
loop("run2", { 0: { Lp: -48, Rp: 52, e: 92, t: 14, Lh: 62, Rh: -34, Lk: 38, Rk: 62, tp: 17, hp: -8, y: 0.12 }, 4: { Lp: 0, Rp: 4, Lh: 16, Rh: 20, Lk: 6, Rk: 96, y: 0 }, 8: { Lp: 52, Rp: -48, Lh: -34, Rh: 62, Lk: 62, Rk: 38, y: 0.12 }, 12: { Lp: 4, Rp: 0, Lh: 20, Rh: 16, Lk: 96, Rk: 6, y: 0 }, 16: { Lp: -48, Rp: 52, Lh: 62, Rh: -34, Lk: 38, Rk: 62, y: 0.12 } }, 16);
loop("panicRun", { 0: { Lp: 172, Rp: 158, Lr: 26, Rr: 8, e: 24, Lh: 62, Rh: -34, Lk: 38, Rk: 62, tp: 8, y: 0.12 }, 4: { Lh: 16, Rh: 20, Lk: 6, Rk: 96, y: 0 }, 8: { Lp: 158, Rp: 172, Lr: 8, Rr: 26, Lh: -34, Rh: 62, Lk: 62, Rk: 38, y: 0.12 }, 12: { Lh: 20, Rh: 16, Lk: 96, Rk: 6, y: 0 }, 16: { Lp: 172, Rp: 158, Lr: 26, Rr: 8, Lh: 62, Rh: -34, Lk: 38, Rk: 62, y: 0.12 } }, 16);
loop("walk2", { 0: { Lp: -26, Rp: 28, Le: 14, Re: 34, r: 4, Lh: 30, Rh: -24, Lk: 4, Rk: 14, tr: 2, tp: 2 }, 6: { Lp: 2, Rp: 2, Lh: 4, Rh: 12, Lk: 4, Rk: 48, tr: 0 }, 12: { Lp: 28, Rp: -26, Le: 34, Re: 14, Lh: -24, Rh: 30, Lk: 14, Rk: 4, tr: -2 }, 18: { Lp: 2, Rp: 2, Lh: 12, Rh: 4, Lk: 48, Rk: 4, tr: 0 }, 24: { Lp: -26, Rp: 28, Le: 14, Re: 34, Lh: 30, Rh: -24, Lk: 4, Rk: 14, tr: 2 } }, 24);
loop("shuffle", { 0: { Lp: 24, Rp: 32, e: 66, t: 34, Lh: 16, Rh: -12, k: 10, tp: 17, hp: -8, tr: 3 }, 9: { Lh: -12, Rh: 16, tr: -3 }, 18: { Lh: 16, Rh: -12, tr: 3 } }, 18);
loop("scratch", { 0: { Rp: 150, Re: 118, Rt: 20, Rr: 16, hr: -8, hp: 6 }, 3: { Re: 132 }, 6: { Re: 118 } }, 6); loop("sobbing", { 0: { p: 74, e: 126, t: 26, hp: 24, tp: 16, y: 0 }, 4: { tp: 20, hp: 28 }, 8: { tp: 16, hp: 24 } }, 8);
act("kneel", { 0: { Lh: 86, Lk: 88, Rh: 4, Rk: 92, tp: 4, p: 18, e: 46 } }); act("kneelBoth", { 0: { h: 2, k: 92, p: 8, e: 20, tp: 10 } }); act("crouch", { 0: { h: 78, k: 118, tp: 24, hp: -16, p: 44, e: 40 } }); act("crouchHug", { 0: { h: 62, k: 104, tp: 26, hp: -8, p: 62, e: 72, t: 62 } });
act("hug", { 0: { p: 66, e: 62, t: 66, tp: 6 } }); act("showWrist", { 0: { Lp: 26, Le: 72, Lt: 58, Lf: 0, hp: 16, hy: 8 } }); act("wristUp", { 0: { Lp: 62, Le: 100, Lt: 14, Lr: 8, Lf: 180, hp: 2 } });
act("pressIt", { 0: { Lp: 26, Le: 72, Lt: 58, Lf: 0, Rp: 66, Re: 72, Rt: 34, hp: 14 }, 5: { Rp: 42, Re: 60, Rt: 52, hp: 20, tp: 4 }, 8: { Rp: 58, Re: 72, Rt: 44, hp: 14, tp: 0 } }); loop("mash", { 0: { Lp: 26, Le: 72, Lt: 58, Lf: 0, Rp: 66, Re: 74, Rt: 40, hp: 22, tp: 14 }, 4: { Rp: 42, Re: 58, Rt: 54, hp: 28, tp: 20 }, 9: { Rp: 66, Re: 74, Rt: 40, hp: 22, tp: 14 } }, 9);
act("carryBox", { 0: { p: 14, e: 62, t: 6, r: 6, tp: -5 } }); act("carryLow", { 0: { p: 10, e: 66, t: 22, tp: -3 } }); act("offer", { 0: { Rp: 30, Re: 80, Rt: 10 }, 7: { Rp: 66, Re: 22, Rt: 6, tp: 8, hp: 6 } }); act("offerLow", { 0: { p: 30, e: 50, t: 30 }, 8: { p: 50, e: 30, t: 34, tp: 24, hp: -4, k: 24, h: 24 } });
loop("wave2", { 0: { Rp: 162, Re: 24, Rr: 16, Rt: 0, hr: -5, tr: -3 }, 5: { Re: 6, Rr: 44 }, 10: { Re: 24, Rr: 16 } }, 10); act("handUp", { 0: { Rp: 120, Re: 60 }, 5: { Rp: 170, Re: 10, Rr: 10, y: 0.05 } }); act("flinch", { 0: { p: 74, e: 118, t: 22, tp: -14, hp: -8, h: 12, k: 26, hr: 8 } });
loop("yell", { 0: { p: 34, r: 26, e: 78, t: -10, tp: 15, hp: -10, h: 10, k: 20, y: 0 }, 3: { p: 40, tp: 19, y: 0.05 }, 6: { p: 34, tp: 15, y: 0 } }, 6); loop("fistShake", { 0: { Rp: 138, Re: 78, Rr: 12, Lp: -6, Lr: 26, Le: 74, Lt: 60, tp: 9, hp: -14 }, 3: { Rp: 150, Re: 60 }, 6: { Rp: 138, Re: 78 } }, 6);
act("sitDown", { 0: { h: 88, k: 88, p: 26, e: 34, t: 20, free: 0 } }); act("sitBack", { 0: { Lh: 92, Rh: 84, Lk: 74, Rk: 60, tp: -12, hp: 6, p: 20, e: 62, t: 24 } }); act("dive", { 0: { p: 168, e: 8, r: 6, h: -14, k: 26, hp: -34, free: 1 } });
loop("tumble", { 0: { Lp: 150, Rp: 40, Lr: 50, Rr: 60, Le: 40, Re: 70, Lh: 70, Rh: -20, Lk: 50, Rk: 30, free: 1 }, 5: { Lp: 40, Rp: 150, Lh: -20, Rh: 70 }, 10: { Lp: 150, Rp: 40, Lh: 70, Rh: -20 } }, 10); act("splat", { 0: { p: 164, r: 40, e: 14, h: 0, Rh: -8, k: 14, free: 1 } });
act("achoo", { 0: { tp: -18, hp: -22 }, 12: { tp: -24, hp: -32 }, 15: { tp: 44, hp: 26, y: 0 }, 24: { tp: 36, hp: 20 } }); act("bow2", { 0: { tp: 0 }, 8: { tp: 42, hp: 16, Rp: 40, Re: 90, Rt: 80 } }); loop("tapFoot", { 0: { p: 38, Le: 92, Re: 100, Lt: 82, Rt: 78, Rh: 10, Rk: 4 }, 4: { Rh: 24 }, 8: { Rh: 10 } }, 8);
loop("pat", { 0: { Rp: 40, Re: 24, tp: 18, hp: 10 }, 6: { Rp: 52, Re: 34 }, 12: { Rp: 40, Re: 24 } }, 12); loop("shiver", { 0: { p: 40, e: 96, t: 80, tr: 0, hr: 0, h: 4, k: 10 }, 1: { tr: 1.6, hr: -2 }, 3: { tr: -1.6, hr: 2 }, 4: { tr: 0, hr: 0 } }, 4); act("knock2", { 0: { Rp: 70, Re: 80 }, 3: { Rp: 84, Re: 56 }, 6: { Rp: 70, Re: 80 }, 9: { Rp: 84, Re: 56 }, 12: { Rp: 70, Re: 80 }, 15: { Rp: 84, Re: 56 }, 20: { Rp: 10, Re: 14 } }); act("doorHold", { 0: { Rp: 66, Rr: 24, Re: 14, tp: 6 } }); loop("sneak", { 0: { p: 58, e: 96, t: 24, Lh: 66, Lk: 84, Rh: 8, Rk: 22, tp: 16 }, 12: { Lh: 8, Lk: 22, Rh: 66, Rk: 84 }, 24: { Lh: 66, Lk: 84, Rh: 8, Rk: 22 } }, 24);
act("nodYes", { 0: { hp: 0 }, 4: { hp: 16 }, 8: { hp: -4 }, 12: { hp: 14 }, 17: { hp: 0 } }); act("shakeNo", { 0: { hy: 0 }, 4: { hy: 24 }, 9: { hy: -24 }, 14: { hy: 20 }, 19: { hy: 0 } }); act("headDown", { 0: { hp: 24, tp: 8 } }); act("headUp", { 0: { hp: -26, tp: -5 } }); act("tilt", { 0: { hr: 13 } }); act("leanIn", { 0: { tp: 20, hp: -10 } }); act("recoil", { 0: { tp: -16, hp: 4 } });

const group = (c: string) => (c.startsWith("L.s") || c === "L.elbow" || c === "L.twist" || c === "L.flip" || c === "L.len" ? "la" : c.startsWith("R.s") || c === "R.elbow" || c === "R.twist" || c === "R.len" ? "ra" : c.includes("hip") || c.includes("knee") || c === "rootY" || c === "free" || c === "squash" ? "legs" : c.startsWith("torso") || c.startsWith("body") ? "body" : "head");
const BASE: Pose = { "L.shoulderRoll": 4, "R.shoulderRoll": 4, "L.elbow": 10, "R.elbow": 10, "L.twist": 12, "L.flip": 0, "R.twist": 12, squash: 1, squash_: 0 };
const out = (t: number) => (t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);
const wob = (f: number, s: number) => Math.sin(f * 0.043 + s) * 0.6 + Math.sin(f * 0.091 + s * 2.3) * 0.4;
const STRIDE: Record<string, number> = { walk2: 4.4, run2: 6.4, panicRun: 5.6, shuffle: 2.6, sneak: 3.4 };
type Act = { clips?: { clip: string; at: number }[]; talk?: [number, number][]; gaze?: number[][]; faces?: { f: number; v: string }[]; still?: boolean; scale?: number };
export const actPose = (a: Act, f: number, seed: number, dist: number, moving: boolean): Pose => {
  let cur: Pose = { ...BASE }; let arms = false;
  for (const c of [...(a.clips ?? [])].sort((p, q) => p.at - q.at)) if (f >= c.at) {
    const st = STRIDE[c.clip], t = st && moving ? (dist / (st * (a.scale ?? 1))) * clips.get(c.clip).period! : f - c.at, n = evalClip(c.clip, t), u = c.at <= -20 ? 1 : out(Math.min(1, (f - c.at + 1) / 8)), gs = new Set(Object.keys(n).map(group)), next = { ...cur };
    for (const k of new Set([...Object.keys(cur), ...Object.keys(n)])) if (gs.has(group(k))) next[k] = (cur[k] ?? 0) + ((n[k] ?? BASE[k] ?? 0) - (cur[k] ?? 0)) * u;
    cur = next; arms = c.clip !== "relax" && (gs.has("la") || gs.has("ra")) ? true : c.clip === "relax" ? false : arms;
  }
  const add = (k: string, v: number) => { cur[k] = (cur[k] ?? 0) + v; }, q = a.still ? 0.25 : 1;
  const br = Math.sin(f * 0.105 + seed); add("torsoPitch", br * 0.9 * q); add("L.shoulderRoll", (1 + br) * 1.1 * q); add("R.shoulderRoll", (1 + br) * 1.1 * q); add("torsoRoll", wob(f, seed) * 1.5 * q); add("headYaw", wob(f * 1.1, seed + 4) * 5 * q); add("headRoll", wob(f * 0.9, seed + 9) * 3 * q); add("headPitch", wob(f, seed + 7) * 1.6 * q);
  if (a.gaze?.length) { let y = a.gaze[0][1], p = a.gaze[0][2] ?? 0; for (const [g, yy, pp] of a.gaze.slice(1)) if (f >= g) { const u = out(Math.min(1, (f - g + 1) / 7)); y += (yy - y) * u; p += ((pp ?? 0) - p) * u; } add("headYaw", y); add("headPitch", p); }
  (a.talk ?? []).forEach(([f0], i) => {   // a nod on every word; the hands join in when they have nothing else to do
    const t = f - f0; if (t < 0 || t > 16) return; const e = Math.sin((Math.min(t, 16) / 16) * Math.PI) * Math.exp(-t * 0.06); add("headPitch", e * 5 * (hash01(i, seed) - 0.25)); add("torsoPitch", e * 1.6);
    if (!arms && hash01(i * 3, seed) > 0.35) { const s = Math.floor(i / 3) % 3, L = s !== 1, R = s !== 0; if (L) { add("L.shoulderPitch", e * 30); add("L.elbow", e * 74); add("L.twist", -e * 26); } if (R) { add("R.shoulderPitch", e * 32); add("R.elbow", e * 78); add("R.twist", -e * 26); } }
  });
  for (const k of a.faces ?? []) if (k.f > 0) { const t = f - k.f; if (t >= 0 && t < 14) { const e = Math.exp(-t * 0.26) * Math.sin(t * 0.85); add("headPitch", -e * 6); add("squash_", e * 0.05); } }
  cur.squash = Math.max(0.6, cur.squash) + cur.squash_; return cur;
};
