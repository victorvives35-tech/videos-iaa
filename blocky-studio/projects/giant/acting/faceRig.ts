// A face that moves: every expression is a set of numbers (lids, brows, pupils, mouth), so one expression can melt into
// the next, eyes can dart, and the mouth can follow the words. Drawn on the same head texture as the older decals.
import * as THREE from "three";

export type Face = {
  open: number; lo: number; pup: number; by: number; ba: number; bd: number;       // lids, lower lid, pupil size, brow height, brow angle (+ worried, - angry), one brow up
  mw: number; mo: number; mc: number; sk: number; teeth: number; wav: number; ton: number; my: number; // mouth: width, opening, curve, skew, teeth, trembling line, tongue, height
  lx: number; ly: number; blush: number; tears: number; sweat: number;
  sp: "" | "heart" | "star" | "spiral" | "x" | "dot";
};
const Z: Face = { open: 0.9, lo: 0, pup: 1, by: 0, ba: 0, bd: 0, mw: 0.2, mo: 0, mc: 0.3, sk: 0, teeth: 0.7, wav: 0, ton: 0.6, my: 0, lx: 0, ly: 0, blush: 0.25, tears: 0, sweat: 0, sp: "" };
const f = (o: Partial<Face>): Face => ({ ...Z, ...o });
export const FACES: Record<string, Face> = {
  calm: f({}), smile: f({ mc: 0.9, mw: 0.26, lo: 0.2 }), grin: f({ mc: 1, mw: 0.36, mo: 0.32, lo: 0.45, by: 0.3, blush: 0.5, teeth: 1 }), joy: f({ open: 0, lo: 1, mc: 1, mw: 0.4, mo: 0.75, by: 0.6, blush: 0.6 }), laughing: f({ open: 0, lo: 1, mc: 1, mw: 0.44, mo: 1, by: 0.4, ba: 0.35, blush: 0.7, tears: 0.25 }),
  excited: f({ open: 1.2, pup: 1.25, by: 0.9, mc: 1, mw: 0.4, mo: 0.8, blush: 0.6 }), starry: f({ open: 1.2, sp: "star", by: 0.9, mc: 1, mw: 0.36, mo: 0.7, blush: 0.7 }), love: f({ sp: "heart", open: 1.1, by: 0.6, mc: 1, mw: 0.3, mo: 0.35, blush: 1 }),
  proud: f({ open: 0, lo: 0, mc: 0.9, mw: 0.28, by: 0.7, blush: 0.4 }), sly: f({ open: 0.5, bd: 1, mc: 0.7, mw: 0.26, sk: 0.7 }), suspicious: f({ open: 0.42, lo: 0.3, ba: -0.5, by: -0.4, bd: 0.8, mc: -0.3, mw: 0.16, sk: 0.5 }), think: f({ open: 0.75, bd: 0.8, mc: -0.15, mw: 0.12, sk: 0.8, lx: 0.5, ly: -0.7 }),
  flat: f({ open: 0.55, mc: 0, mw: 0.18, by: -0.1 }), bored: f({ open: 0.35, mc: -0.3, mw: 0.16, by: -0.1 }), stern: f({ open: 0.6, ba: -0.75, by: -0.5, mc: -0.7, mw: 0.24 }), angry: f({ open: 0.72, lo: 0.25, ba: -1, by: -0.6, mc: -0.9, mw: 0.28, pup: 0.8 }), furious: f({ open: 0.85, lo: 0.2, ba: -1.25, by: -0.5, mc: -0.7, mw: 0.42, mo: 0.95, teeth: 1, pup: 0.6, blush: 1 }),
  grit: f({ open: 0.6, lo: 0.4, ba: -0.8, by: -0.4, mc: -0.2, mw: 0.34, mo: 0.28, teeth: 2 }), worried: f({ open: 1, ba: 0.9, by: 0.4, mc: -0.6, mw: 0.2, pup: 0.85 }), nervous: f({ open: 1.05, ba: 0.8, by: 0.5, mw: 0.28, wav: 1, pup: 0.7, sweat: 1 }), cringe: f({ open: 0.5, lo: 0.5, ba: 0.8, mw: 0.36, mo: 0.26, teeth: 2, mc: -0.1, blush: 0.9, sweat: 1 }),
  gasp: f({ open: 1.3, pup: 0.6, by: 1.2, ba: 0.3, mw: 0.15, mo: 0.8, mc: 0, teeth: 0 }), shock: f({ open: 1.42, pup: 0.36, by: 1.3, ba: 0.4, mw: 0.26, mo: 1.1, mc: -0.5, teeth: 0.6 }), horror: f({ open: 1.42, pup: 0.3, by: 1.1, ba: 0.9, mw: 0.4, mo: 1.3, mc: -0.6, teeth: 1, sweat: 1 }), dread: f({ open: 1.3, pup: 0.35, by: 0.9, ba: 0.9, mw: 0.16, mc: -0.5, wav: 0.6 }),
  sad: f({ open: 0.7, ba: 1.1, by: 0.2, mc: -0.8, mw: 0.2, ly: 0.4 }), sob: f({ open: 0.12, ba: 1.2, by: 0.2, mc: -1, mw: 0.38, mo: 0.7, tears: 1, blush: 0.9 }), teary: f({ open: 0.95, ba: 1, by: 0.4, mc: -0.3, mw: 0.2, wav: 0.45, tears: 0.55, pup: 1.35, blush: 0.6 }), moved: f({ open: 0.9, ba: 0.9, by: 0.5, mc: 0.7, mw: 0.24, tears: 0.6, pup: 1.35, blush: 0.6 }), happyCry: f({ open: 0, lo: 1, ba: 0.9, by: 0.5, mc: 1, mw: 0.36, mo: 0.5, tears: 1, blush: 0.8 }),
  asleep: f({ open: 0, mc: 0.1, mw: 0.1 }), dizzy: f({ sp: "spiral", open: 1.1, mw: 0.26, wav: 1, ba: 0.5 }), ouch: f({ sp: "x", ba: 0.6, mw: 0.3, mo: 0.5, teeth: 2, mc: -0.3 }), presneeze: f({ open: 0.1, ba: 0.8, by: 1, mw: 0.16, mo: 0.6, mc: 0, teeth: 0 }), sneeze: f({ sp: "x", ba: -0.2, mw: 0.46, mo: 1, teeth: 1, blush: 1 }), wonder: f({ open: 1.15, pup: 1.35, by: 0.8, ba: 0.25, mw: 0.12, mo: 0.35, mc: 0.2, teeth: 0 }), wink: f({ open: 0.95, bd: 0.6, mc: 1, mw: 0.3, sk: 0.4, blush: 0.5 }), soft: f({ open: 0.72, lo: 0.25, ba: 0.4, by: 0.2, mc: 0.6, mw: 0.22, blush: 0.4 }),
};
export const mixFace = (a: Face, b: Face, u: number): Face => { const o: any = {}; for (const k in a) o[k] = k === "sp" ? (u < 0.5 ? a.sp : b.sp) : (a as any)[k] + ((b as any)[k] - (a as any)[k]) * u; return o; };
export const quant = (q: Face) => Object.values(q).map((v) => (typeof v === "number" ? Math.round(v * 40) : v)).join(",");

type G = CanvasRenderingContext2D;
export type Skin = { skin: string; brow: string; iris: string; lash?: boolean; freckles?: boolean; bushy?: number; old?: boolean };
const shade = (hex: string, k: number) => "#" + new THREE.Color(hex).multiplyScalar(k).getHexString();
/** draws the face on the front square (side S) of the head */
export const drawRig = (g: G, S: number, p: Face, s: Skin) => {
  const X = (u: number) => u * S, INK = "#1a1014"; g.lineCap = g.lineJoin = "round";
  for (const c of [0.17, 0.83]) { const b = g.createRadialGradient(X(c), X(0.68), 0, X(c), X(0.68), X(0.14)); b.addColorStop(0, `rgba(240,80,80,${0.2 + p.blush * 0.4})`); b.addColorStop(1, "rgba(240,80,80,0)"); g.fillStyle = b; g.fillRect(X(c - 0.15), X(0.53), X(0.3), X(0.3)); }
  if (s.freckles) { g.fillStyle = shade(s.skin, 0.6); for (const [x, y] of [[0.2, 0.64], [0.25, 0.68], [0.3, 0.645], [0.7, 0.645], [0.75, 0.68], [0.8, 0.64]]) { g.beginPath(); g.arc(X(x), X(y), X(0.0095), 0, 7); g.fill(); } }
  if (s.old) { g.strokeStyle = shade(s.skin, 0.55); g.lineWidth = X(0.012); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(X(0.5 + q * 0.13), X(0.68)); g.quadraticCurveTo(X(0.5 + q * 0.21), X(0.74), X(0.5 + q * 0.22), X(0.83)); g.stroke(); g.beginPath(); g.moveTo(X(0.5 + q * 0.08), X(0.585)); g.quadraticCurveTo(X(0.5 + q * 0.17), X(0.635), X(0.5 + q * 0.25), X(0.6)); g.stroke(); } for (const y of [0.115, 0.155]) { g.beginPath(); g.moveTo(X(0.36), X(y)); g.quadraticCurveTo(X(0.5), X(y - 0.02), X(0.64), X(y)); g.stroke(); } }
  const ey = 0.44, rx = 0.125, op = Math.max(0, p.open);
  [0.325, 0.675].forEach((cx, i) => {
    const q = i ? 1 : -1, ry = 0.142 * (op > 1 ? 1 + (op - 1) * 0.42 : 1);
    if (p.sp === "x") { g.strokeStyle = INK; g.lineWidth = X(0.036); g.beginPath(); g.moveTo(X(cx + q * 0.09), X(ey - 0.075)); g.lineTo(X(cx - q * 0.075), X(ey)); g.lineTo(X(cx + q * 0.09), X(ey + 0.075)); g.stroke(); }
    else if (op < 0.14) {   // shut: a smile upwards or a lash line downwards
      g.strokeStyle = INK; g.lineWidth = X(0.034); const h = p.lo > 0.5 ? -0.1 : 0.055, y = ey + (p.lo > 0.5 ? 0.04 : 0.02); g.beginPath(); g.moveTo(X(cx - 0.105), X(y)); g.quadraticCurveTo(X(cx), X(y + h * 1.5), X(cx + 0.105), X(y)); g.stroke();
      if (s.lash) { g.lineWidth = X(0.02); for (const a of [0.6, 1]) { g.beginPath(); g.moveTo(X(cx + q * 0.105 * a), X(y + (1 - a) * h)); g.lineTo(X(cx + q * (0.105 * a + 0.04)), X(y + (1 - a) * h - 0.02)); g.stroke(); } }
    } else {
      const top = ey - ry, lid = op >= 1 ? top - 0.02 : ey - ry + (1 - op) * ry * 2 * 0.86, low = ey + ry - p.lo * ry * 0.75;
      g.save(); g.beginPath(); g.ellipse(X(cx), X(ey), X(rx), X(ry), 0, 0, 7); g.clip(); g.fillStyle = "#ffffff"; g.fillRect(0, 0, S, S); const sh = g.createLinearGradient(0, X(Math.max(top, lid)), 0, X(Math.max(top, lid) + 0.09)); sh.addColorStop(0, "rgba(90,70,120,.45)"); sh.addColorStop(1, "rgba(90,70,120,0)");
      const px = cx + p.lx * 0.052, py = ey + p.ly * 0.055 + (op < 0.7 ? 0.018 : 0), pr = 0.074 * p.pup;
      if (p.sp === "heart" || p.sp === "star" || p.sp === "spiral") {
        g.save(); g.translate(X(cx), X(ey)); if (p.sp === "heart") { g.fillStyle = "#ff2e5a"; g.beginPath(); const w = X(0.092); g.moveTo(0, w); g.bezierCurveTo(-w * 1.7, -w * 0.3, -w * 0.7, -w * 1.4, 0, -w * 0.45); g.bezierCurveTo(w * 0.7, -w * 1.4, w * 1.7, -w * 0.3, 0, w); g.fill(); g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.arc(-w * 0.45, -w * 0.4, w * 0.18, 0, 7); g.fill(); }
        else if (p.sp === "star") { g.fillStyle = "#1a1014"; g.beginPath(); g.arc(0, 0, X(0.1), 0, 7); g.fill(); g.fillStyle = "#ffd23a"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * 0.6283 - 1.5708, r = X(k % 2 ? 0.038 : 0.086); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
        else { g.strokeStyle = INK; g.lineWidth = X(0.02); g.beginPath(); for (let a = 0; a < 17; a += 0.3) { const r = X(a * 0.0064); g.lineTo(Math.cos(a * q + p.lx * 9) * r, Math.sin(a * q + p.lx * 9) * r); } g.stroke(); } g.restore();
      } else {
        g.fillStyle = INK; g.beginPath(); g.arc(X(px), X(py), X(pr * 1.12), 0, 7); g.fill(); g.fillStyle = s.iris; g.beginPath(); g.arc(X(px), X(py), X(pr * 0.95), 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.arc(X(px), X(py + pr * 0.42), X(pr * 0.55), 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(X(px), X(py), X(pr * 0.6), 0, 7); g.fill();
        g.fillStyle = "#fff"; g.beginPath(); g.arc(X(px - pr * 0.36), X(py - pr * 0.42), X(pr * 0.33), 0, 7); g.fill(); g.beginPath(); g.arc(X(px + pr * 0.4), X(py + pr * 0.38), X(pr * 0.17), 0, 7); g.fill();
        if (p.tears > 0.05) { g.fillStyle = `rgba(130,205,255,${Math.min(0.8, p.tears)})`; g.beginPath(); g.ellipse(X(cx), X(ey + ry), X(rx), X(ry * 0.42 * Math.min(1, p.tears * 1.4)), 0, 0, 7); g.fill(); }
      }
      g.fillStyle = sh; g.fillRect(0, 0, S, S); const L = shade(s.skin, 0.82);
      if (op < 1) { g.fillStyle = L; g.beginPath(); g.moveTo(X(cx - rx - 0.02), 0); g.lineTo(X(cx + rx + 0.02), 0); const t = p.ba * 0.03 * q; g.lineTo(X(cx + rx + 0.02), X(lid + t)); g.quadraticCurveTo(X(cx), X(lid - 0.03), X(cx - rx - 0.02), X(lid - t)); g.fill(); g.strokeStyle = INK; g.lineWidth = X(0.03); g.beginPath(); g.moveTo(X(cx + rx + 0.02), X(lid + t)); g.quadraticCurveTo(X(cx), X(lid - 0.03), X(cx - rx - 0.02), X(lid - t)); g.stroke(); }
      if (p.lo > 0.08) { g.fillStyle = L; g.beginPath(); g.moveTo(X(cx - rx - 0.02), S); g.lineTo(X(cx + rx + 0.02), S); g.lineTo(X(cx + rx + 0.02), X(low + 0.03)); g.quadraticCurveTo(X(cx), X(low - 0.03), X(cx - rx - 0.02), X(low + 0.03)); g.fill(); }
      g.restore(); g.strokeStyle = INK; g.lineWidth = X(0.022); g.beginPath(); g.ellipse(X(cx), X(ey), X(rx), X(ry), 0, 0, 7); g.stroke();
      if (s.lash) { g.lineWidth = X(0.022); for (const a of [-0.35, -0.7]) { g.beginPath(); const c = Math.cos(a), n = Math.sin(a); g.moveTo(X(cx + q * rx * c), X(ey + ry * n)); g.lineTo(X(cx + q * (rx + 0.045) * c), X(ey + (ry + 0.045) * n)); g.stroke(); } }
    }
    const up = p.by * 0.05 + (i ? Math.max(0, p.bd) * 0.06 : -Math.max(0, p.bd) * 0.025), y = ey - 0.215 - up, a = p.ba * 0.05, bw = (s.bushy ?? 1) * 0.042; g.strokeStyle = s.brow; g.lineWidth = X(bw);
    g.beginPath(); g.moveTo(X(cx + q * 0.115), X(y + a + 0.012)); g.quadraticCurveTo(X(cx + q * 0.02), X(y - 0.028 - Math.max(0, p.by) * 0.012), X(cx - q * 0.095), X(y - a * 1.1 + 0.004)); g.stroke();
    if ((s.bushy ?? 1) > 1.4) { g.lineWidth = X(0.014); for (let k = 0; k < 6; k++) { const x = cx + q * (0.12 - k * 0.042); g.beginPath(); g.moveTo(X(x), X(y + a * (1 - k * 0.4))); g.lineTo(X(x + q * 0.03), X(y + a * (1 - k * 0.4) - 0.045)); g.stroke(); } }
    if (p.tears > 0.4) { const v = (p as any).drip ?? 0.5; g.fillStyle = "#7ccfff"; g.strokeStyle = "#e4f6ff"; g.lineWidth = X(0.008); g.beginPath(); g.roundRect(X(cx + q * 0.03 - 0.022), X(ey + 0.12), X(0.044), X(0.12 + 0.2 * v), X(0.022)); g.fill(); g.stroke(); g.beginPath(); g.arc(X(cx + q * 0.03), X(ey + 0.25 + 0.2 * v), X(0.034), 0, 7); g.fill(); g.stroke(); }
  });
  if (!s.old) { g.strokeStyle = "rgba(90,45,30,.5)"; g.lineWidth = X(0.02); g.beginPath(); g.moveTo(X(0.472), X(0.63)); g.quadraticCurveTo(X(0.5), X(0.66), X(0.528), X(0.63)); g.stroke(); }
  if (p.sweat > 0.3) { g.fillStyle = "#8ad8ff"; g.strokeStyle = "#ffffff"; g.lineWidth = X(0.008); g.beginPath(); const x = X(0.9), y = X(0.24); g.moveTo(x, y); g.quadraticCurveTo(x + X(0.045), y + X(0.085), x, y + X(0.1)); g.quadraticCurveTo(x - X(0.045), y + X(0.085), x, y); g.fill(); g.stroke(); }
  // mouth
  const my = 0.79 + p.my * 0.05, w = p.mw / 2, cy = p.mc * 0.042, l = [0.5 - w, my - cy + p.sk * 0.028], r = [0.5 + w, my - cy - p.sk * 0.038], up = my + cy * 0.8 - p.mo * 0.04, dn = my + cy * 1.2 + p.mo * 0.19; g.strokeStyle = INK; g.lineWidth = X(0.03);
  if (p.wav > 0.3 && p.mo < 0.1) { g.beginPath(); for (let k = 0; k <= 24; k++) { const u = k / 24; g.lineTo(X(l[0] + (r[0] - l[0]) * u), X(my + Math.sin(u * 15.7) * 0.017 * p.wav - p.mc * 0.05 * (4 * (u - 0.5) ** 2 - 0.5))); } g.stroke(); return; }
  if (p.mo < 0.06) { g.beginPath(); g.moveTo(X(l[0]), X(l[1])); g.quadraticCurveTo(X(0.5), X(my + cy * 1.7), X(r[0]), X(r[1])); g.stroke(); return; }
  g.beginPath(); g.moveTo(X(l[0]), X(l[1])); g.bezierCurveTo(X(0.5 - w * 0.5), X(up), X(0.5 + w * 0.5), X(up), X(r[0]), X(r[1])); g.bezierCurveTo(X(r[0] + 0.012), X(dn), X(0.5 + w * 0.55), X(dn + 0.02), X(0.5), X(dn + 0.02)); g.bezierCurveTo(X(0.5 - w * 0.55), X(dn + 0.02), X(l[0] - 0.012), X(dn), X(l[0]), X(l[1])); g.closePath();
  g.fillStyle = "#5c1220"; g.fill(); g.save(); g.clip(); if (p.teeth > 1.5) { g.fillStyle = "#fff"; g.fillRect(0, 0, S, S); g.lineWidth = X(0.01); g.strokeStyle = "rgba(40,20,40,.55)"; for (let k = -5; k <= 5; k++) { g.beginPath(); g.moveTo(X(0.5 + k * 0.045), 0); g.lineTo(X(0.5 + k * 0.045), S); g.stroke(); } g.beginPath(); g.moveTo(0, X((up + dn) / 2 + 0.02)); g.lineTo(S, X((up + dn) / 2 + 0.02)); g.stroke(); }
  else { g.fillStyle = "#f47a92"; g.beginPath(); g.ellipse(X(0.5), X(dn + 0.035), X(w * 0.68), X(0.03 + p.mo * 0.055), 0, 0, 7); g.fill(); if (p.teeth > 0.1) { g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(X(0.5), X(up - 0.012), X(w * 1.05), X(0.022 + 0.034 * p.teeth), 0, 0, 7); g.fill(); } }
  g.restore(); g.strokeStyle = INK; g.lineWidth = X(0.026); g.stroke();
};
/** paints the whole head texture (1024 x 512): skin with depth, and the face wrapped around the front */
const FC = 384; let tmp: HTMLCanvasElement | null = null;
export const paintHead = (c: HTMLCanvasElement, p: Face, s: Skin) => {
  const g = c.getContext("2d")!; tmp ??= Object.assign(document.createElement("canvas"), { width: FC, height: FC }); const t = tmp.getContext("2d")!; t.clearRect(0, 0, FC, FC); drawRig(t, FC, p, s);
  g.fillStyle = s.skin; g.fillRect(0, 0, 1024, 512);
  for (let x = 0; x < 1024; x += 8) { const a = Math.abs((x / 1024 - 0.5) * Math.PI * 2), k = Math.min(1, Math.max(0, (a - 0.75) / 1.3)); if (k) { g.fillStyle = `rgba(70,30,22,${(0.3 * k * k).toFixed(3)})`; g.fillRect(x, 0, 8, 512); } }
  const a = g.createLinearGradient(0, 0, 0, 130); a.addColorStop(0, "rgba(60,25,18,.3)"); a.addColorStop(1, "rgba(60,25,18,0)"); g.fillStyle = a; g.fillRect(0, 0, 1024, 130); const b = g.createLinearGradient(0, 440, 0, 512); b.addColorStop(0, "rgba(60,25,18,0)"); b.addColorStop(1, "rgba(60,25,18,.34)"); g.fillStyle = b; g.fillRect(0, 440, 1024, 72);
  for (let x = 284; x < 740; x += 2) { const q = (x / 1024 - 0.5) * Math.PI * 2; if (Math.abs(q) < 1.4) g.drawImage(tmp, (0.5 + Math.sin(q) / 2) * FC, 0, 2, FC, x, 0, 2, 512); }
};
