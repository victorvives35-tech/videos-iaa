// lib/flow.js — pro editing helpers (since video 148, user's «calidad profesional» request of 20-dic-2026).
//
//   import {ease, prog, spring, wob, camPath, cuts} from '/lib/flow.js';
//
//   ease.*            easing curves (outCubic, inOutCubic, outExpo, inExpo, outQuint, inOutSine…)
//   prog(t, a, b, e)  eased 0→1 progress between a and b (default inOutCubic)
//   spring(t, t0, o)  damped spring 0→1 with overshoot + settle: landings, pops, stops (o = {f, z, dur})
//   wob(t, seed, f)   smooth organic noise −1..1: idle sway, breathing, fidgets, so no one is ever frozen
//   camPath(keys, t)  multi-key camera move, C1-continuous (Catmull-Rom), eased in/out at the ends:
//                     keys = [{t, p:[x,y,z], l:[x,y,z], fov}] → {p, l, fov}; feed it to cam()/setCam()
//   cuts([...])       register the video's transitions ONCE (module level); driver() then applies them
//                     every frame after draw(): camera offsets, camera.zoom, motion blur (lib/hq.js) and
//                     fx overlays. Each entry {t, type, dir, dur, amt, col}:
//       'whip'   horizontal whip-pan across the cut at t (dir +1 = pan right, -1 = left), with motion blur
//       'whipV'  vertical whip (dir +1 = tilt up)
//       'spin'   roll whip around the lens axis (dir ±1)
//       'zoom'   zoom-through: punch into shot A, land wide in shot B, radial blur
//       'punch'  impact push-in + shake + tiny radial blur at t (no cut needed): hits, landings, stamps
//       'flash'  2-3 frame white flash at t (col to tint)
//       'dip'    quick dip to a colour across the cut (col, dur)
//   Put the cut time exactly on a word onset (ws(i)) so picture, caption and voice change together.
import {clamp, lerp} from '/lib/lib.js';

export const ease = {
  linear: x => x,
  inCubic: x => x * x * x,
  outCubic: x => 1 - Math.pow(1 - x, 3),
  inOutCubic: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  inExpo: x => x <= 0 ? 0 : Math.pow(2, 10 * x - 10),
  outExpo: x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x),
  outQuint: x => 1 - Math.pow(1 - x, 5),
  inOutSine: x => -(Math.cos(Math.PI * x) - 1) / 2,
};
export const prog = (t, a, b, e = ease.inOutCubic) => e(clamp((t - a) / (b - a)));

export function spring(t, t0, {f = 2.4, z = 0.32, dur = 1} = {}) {
  const x = (t - t0) / dur; if (x <= 0) return 0; const w = 2 * Math.PI * f;
  return 1 - Math.exp(-z * w * x) * Math.cos(w * Math.sqrt(1 - z * z) * x);
}

export function wob(t, seed = 0, freq = 1) {
  const a = t * freq + seed * 13.7;
  return Math.sin(a * 1.7 + seed) * 0.5 + Math.sin(a * 2.9 + seed * 2.1) * 0.3 + Math.sin(a * 5.3 + seed * 0.7) * 0.2;
}

const cr = (a, b, c, d, u) => { const u2 = u * u, u3 = u2 * u; return 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3); };
const crv = (A, B, C, D, u) => A.map((_, i) => cr(A[i], B[i], C[i], D[i], u));
export function camPath(keys, t) {
  const n = keys.length; if (n === 1 || t <= keys[0].t) return {p: keys[0].p, l: keys[0].l, fov: keys[0].fov};
  if (t >= keys[n - 1].t) { const k = keys[n - 1]; return {p: k.p, l: k.l, fov: k.fov}; }
  let i = 0; while (i < n - 2 && t > keys[i + 1].t) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(n - 1, i + 2)];
  let u = clamp((t - k1.t) / (k2.t - k1.t));
  u = n === 2 ? ease.inOutSine(u) : i === 0 ? ease.inOutSine(u * 0.5) * 2 : i === n - 2 ? 1 - (1 - ease.inOutSine(0.5 + u * 0.5)) * 2 : u;
  const fov = k1.fov !== undefined && k2.fov !== undefined ? lerp(k1.fov, k2.fov, ease.inOutSine(clamp((t - k1.t) / (k2.t - k1.t)))) : k1.fov;
  return {p: crv(k0.p, k1.p, k2.p, k3.p, u), l: crv(k0.l || k1.l, k1.l, k2.l, (k3.l || k2.l), u), fov};
}

const CUTS = []; let last = null;
export function cuts(list) { CUTS.length = 0; CUTS.push(...list); window.__flow = applyFlow; }

function applyFlow(t, camera, fx) {
  if (last && camera.quaternion.equals(last.after)) camera.quaternion.copy(last.before);   // the scene did not re-aim: undo our last offset
  last = null;
  let yaw = 0, pitch = 0, roll = 0, zoom = 1, mdx = 0, mdy = 0, mz = 0, over = null;
  for (const c of CUTS) {
    const d = t - c.t, D = c.dur ?? (c.type === 'zoom' ? 0.2 : c.type === 'dip' ? 0.24 : 0.15), s = c.dir ?? 1;
    if (d < -D - 0.05 || d > D + 0.9) continue;
    const b = Math.exp(-Math.pow(d / (D * 0.5), 2));   // bell centred on the cut
    const before = ease.inCubic(clamp(1 + d / D)), after = 1 - ease.outCubic(clamp(d / D));
    switch (c.type) {
      case 'whip': yaw += d < 0 ? -s * 0.6 * before : s * 0.6 * after; mdx += s * (c.amt ?? 0.2) * b; break;
      case 'whipV': pitch += d < 0 ? s * 0.5 * before : -s * 0.5 * after; mdy += s * (c.amt ?? 0.2) * b; break;
      case 'spin': roll += d < 0 ? s * 0.8 * before : -s * 0.8 * after; mz += 0.08 * b; mdx += 0.05 * b; break;
      case 'zoom': zoom *= d < 0 ? 1 + 1.4 * ease.inExpo(clamp(1 + d / D)) : 1 - 0.3 * after; mz += (c.amt ?? 0.16) * b; break;
      case 'punch': if (d >= 0) { const a = c.amt ?? 0.1, e = Math.exp(-d * 6);
        zoom *= 1 + a * e * Math.cos(d * 16); roll += a * 0.3 * Math.exp(-d * 10) * Math.sin(d * 70); mz += a * 0.5 * Math.exp(-d * 18); } break;
      case 'flash': if (Math.abs(d) < 0.12) over = {col: c.col || '#ffffff', a: Math.max(over?.a || 0, 0.85 * Math.exp(-Math.pow(d / 0.045, 2)))}; break;
      case 'dip': if (Math.abs(d) < D) over = {col: c.col || '#10131c', a: Math.max(over?.a || 0, 1 - Math.abs(d) / D)}; break;
    }
  }
  if (yaw || pitch || roll) { const before = camera.quaternion.clone(); if (yaw) camera.rotateY(yaw); if (pitch) camera.rotateX(pitch); if (roll) camera.rotateZ(roll);
    camera.updateMatrixWorld(true); last = {before, after: camera.quaternion.clone()}; }
  if (zoom !== 1 || camera.userData.flowZoom) { camera.zoom = zoom; camera.userData.flowZoom = zoom !== 1; camera.updateProjectionMatrix(); }
  if (mdx || mdy || mz) camera.userData.motion = {dx: mdx, dy: mdy, zoom: mz};
  if (over && over.a > 0.01) { fx.save(); fx.globalAlpha = over.a; fx.fillStyle = over.col; fx.fillRect(0, 0, fx.canvas.width, fx.canvas.height); fx.restore(); }
}
