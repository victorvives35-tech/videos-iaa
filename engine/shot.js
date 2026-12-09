import * as THREE from 'three';

// Shot grammar for story videos: the framing helpers that older stories copy-paste (aim, mv, P, cams), plus shot sizes,
// angles, camera moves, cut-in-motion eases and smooth multi-key paths. New stories import it; old stories keep their copies.
//
//   import { makeCamera } from '../shot.js';
//   const S = makeCamera(ctx, W3);                    // W3(set, x, y, z) -> world Vector3 (set-local coords)
//   shots: {
//     a: { set: 'room', cam: S.cams('room', [{ t1: 'lámpara', ...S.push(S.ms(HERO), {}, 0.8) }, S.orbit(HERO, S.cu(HERO), 0.5)]) },
//     b: { set: 'room', cam: S.shot('room', S.truck(HERO, S.low(S.mcu(HERO, { yaw: 0.4 })), 1.2)) },
//   }
//
// A framing (aim) is { pos, look, fov, roll?, meta } in set-local coords. A part is a framing or a move
// ({ pos, to, look, lookTo, fov, fovTo, roll, rollTo, ease } or { fn(u, c) -> framing }) plus an optional end time t1.
// cams(set, parts) / shot(set, part) turn parts into a cam function (c) => { pos, look, fov, roll } in world coords.
//
// Part end times t1: a number (timeline seconds), '+1.5' (seconds after the shot starts), '60%' (of the shot),
// 'word' (start of the spoken word inside this shot; 'word#2' = its third occurrence), '>word' (end of the word),
// or a function (c) => seconds. A part without t1 runs to the end of the shot. { cut: true } on a part records that the
// jump into it is a cut (story.js lists these internal cuts for QA).

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// Eases: 0..1 -> 0..1. cutIn starts already moving (so a cut lands in motion) and settles at the end with a tiny overshoot;
// cutOut starts still and leaves moving (into the next cut); drift is constant speed (keeps moving through both cuts).
const hermite = (v0, v1) => (u) => { const u2 = u * u, u3 = u2 * u; return v0 * u + (3 - 2 * v0 - v1) * u2 + (v0 + v1 - 2) * u3; };
const cutInBase = hermite(1.5, 0);
export const EASE = {
  linear: (x) => x, lin: (x) => x, drift: (x) => x,
  io: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x), smooth,
  out: (x) => 1 - (1 - x) * (1 - x), out3: (x) => 1 - Math.pow(1 - x, 3), in: (x) => x * x, in3: (x) => x * x * x,
  cutIn: (x) => cutInBase(x) + 2.5 * x * x * x * (1 - x) * (1 - x),
  settle: (x) => cutInBase(x) + 2.5 * x * x * x * (1 - x) * (1 - x),
  cutOut: (x) => 1 - cutInBase(1 - x),
  glide: hermite(0.6, 0.6), // moving at both ends, a little faster in the middle
  expo: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2),
};
export const ease = (name) => (typeof name === 'function' ? name : EASE[name] || smooth);

// Shot sizes as the head radius on screen in px (1080x1920 frame, head radius R = 0.42 m: the Character head). In a vertical
// frame with big heads, 'fs' already shows the whole body and 'cu' is a head that fills ~85% of the width.
export const SIZES = { ews: 45, ws: 90, fs: 170, ms: 260, mcu: 360, cu: 470, ecu: 650 };
// default screen height of the target for each size (0 top .. 1 bottom), chosen to keep heads out of the caption band (~0.62-0.78)
export const SY = { ews: 0.56, ws: 0.52, fs: 0.44, ms: 0.4, mcu: 0.38, cu: 0.36, ecu: 0.31 };
export const ANGLES = { worm: -0.55, low: -0.3, eye: 0.04, high: 0.42, top: 1.25 };
export const HAND = { locked: 0, calm: 0.006, operator: 0.012, run: 0.03 };
export function sizeOf(r) {
  if (r == null) return null;
  let best = 'ews', bd = Infinity;
  for (const [k, v] of Object.entries(SIZES)) { const d = Math.abs(Math.log(r / v)); if (d < bd) { bd = d; best = k; } }
  return best;
}
const angleOf = (pitch) => (pitch <= -0.42 ? 'worm' : pitch <= -0.12 ? 'low' : pitch < 0.25 ? 'eye' : pitch < 0.9 ? 'high' : 'top');

// option transformers: S.cu(T, S.low({ yaw: 0.4 }))
export const low = (o = {}) => ({ ...o, angle: 'low' });
export const high = (o = {}) => ({ ...o, angle: 'high' });
export const worm = (o = {}) => ({ ...o, angle: 'worm' });
export const top = (o = {}) => ({ ...o, angle: 'top' });
export const dutch = (o = {}, roll = 0.12) => ({ ...o, roll });

const hn = (t, s) => Math.sin(t * 1.3 + s) * 0.6 + Math.sin(t * 2.9 + s * 2.1) * 0.3 + Math.sin(t * 6.1 + s * 0.7) * 0.1;
const rough = (t, s) => hn(t, s) * 0.7 + Math.sin(t * 11.3 + s * 1.7) * 0.2 + Math.sin(t * 17.9 + s * 2.9) * 0.1;

export function makeCamera(ctx, W3, opts = {}) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const W = W3 || ((s, x, y, z) => V(x, y, z));
  const defEase = opts.legacy ? 'smooth' : (opts.ease || 'cutIn');
  // the copied cams() treated every unknown ease (including 'io') as smoothstep; legacy mode keeps that
  const easeFor = (name) => (opts.legacy && !['lin', 'out', 'in'].includes(name) ? smooth : ease(name));
  const toV = (a) => (a.isVector3 ? a.clone() : V(...a));

  // a camera that frames T (local) from direction yaw (0: from +z) and pitch, at distance d or so that a head of radius R
  // (default 0.42) is r px, with T at screen (sx, sy) (0..1 from the top left). o.angle / o.size fill pitch / r / sy.
  function aim(T, o = {}) {
    const size = o.size && SIZES[o.size] ? o.size : null;
    const fov = o.fov ?? 40, th = Math.tan(fov * Math.PI / 360);
    const r = o.r ?? (size ? SIZES[size] : 220);
    const d = o.d ?? (960 * (o.R ?? 0.42) / (r * th));
    const yaw = o.yaw ?? 0, pit = o.pitch ?? (o.angle ? ANGLES[o.angle] ?? 0.08 : 0.08), X = toV(T);
    const sy = o.sy ?? (size ? SY[size] + (o.angle === 'low' || o.angle === 'worm' ? -0.04 : 0) : 0.42), sx = o.sx ?? 0.5;
    const cam = X.clone().add(V(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)).multiplyScalar(d));
    let f = X.clone().sub(cam).normalize(); const right = f.clone().cross(V(0, 1, 0)).normalize();
    const phi = Math.atan((sx - 0.5) * 2 * th * 0.5625); f = f.multiplyScalar(Math.cos(phi)).addScaledVector(right, -Math.sin(phi)).normalize();
    const up = right.clone().cross(f).normalize(), theta = Math.atan((0.5 - sy) * 2 * th); f = f.multiplyScalar(Math.cos(theta)).addScaledVector(up, -Math.sin(theta)).normalize();
    const rpx = 960 * (o.R ?? 0.42) / (d * th);
    const out = { pos: cam.toArray(), look: cam.clone().addScaledVector(f, d).toArray(), fov,
      meta: { r: rpx, size: sizeOf(rpx), angle: angleOf(pit), pitch: pit, yaw, d, sx, sy, T: X.toArray() } };
    if (o.roll) out.roll = o.roll;
    return out;
  }
  // a framing of T from a fixed camera position P (pans, tilts, cranes): same screen placement rules as aim
  function aimFrom(P, T, o = {}) {
    const p = toV(P), X = toV(T), dv = p.clone().sub(X), d = dv.length();
    return aim(X, { ...o, d, r: undefined, yaw: Math.atan2(dv.x, dv.z), pitch: Math.asin(clamp(dv.y / d, -1, 1)) });
  }
  const sized = (name) => (T, o = {}) => aim(T, { size: name, ...o });
  const ews = sized('ews'), ws = sized('ws'), fs = sized('fs'), ms = sized('ms'), mcu = sized('mcu'), cu = sized('cu'), ecu = sized('ecu');

  const classify = (a, b) => {
    const A = a.meta || {}, B = b.meta || {};
    const pa = toV(a.pos), pb = toV(b.pos), la = toV(a.look), lb = toV(b.look);
    const dp = pa.distanceTo(pb), dl = la.distanceTo(lb), da = pa.distanceTo(la), db = pb.distanceTo(lb);
    if (dp < 0.03 && dl < 0.03 && Math.abs((a.fov ?? 40) - (b.fov ?? 40)) < 0.5) return 'static';
    if (dp < 0.05) return 'pan';
    if (A.yaw != null && B.yaw != null && Math.abs(A.yaw - B.yaw) > 0.2 && Math.abs(da - db) < 0.25 * da) return 'orbit';
    if (Math.abs(pb.y - pa.y) > 0.5 * Math.hypot(pb.x - pa.x, pb.z - pa.z) && Math.abs(pb.y - pa.y) > 0.3) return 'crane';
    if (db < da * 0.92) return 'push';
    if (db > da * 1.08) return 'pull';
    return 'truck';
  };
  // a move from one framing to another (both from aim)
  const mv = (T0, o0, T1 = T0, o1 = o0, x = {}) => {
    const a = aim(T0, o0), b = aim(T1, { ...o0, ...o1 });
    return { pos: a.pos, to: b.pos, look: a.look, lookTo: b.look, fov: a.fov, fovTo: b.fov,
      ...(a.roll || b.roll ? { roll: a.roll || 0, rollTo: b.roll || 0 } : {}), ...x, meta: { ...a.meta, move: classify(a, b), to: b.meta } };
  };
  // a part from framing A to framing B that ends at t1
  const P = (t1, A, B, ease = 'io', x = {}) => ({ t1, pos: A.pos, to: B.pos, look: A.look, lookTo: B.look, fov: A.fov, fovTo: B.fov, ease,
    ...(A.roll || B.roll ? { roll: A.roll || 0, rollTo: B.roll || 0 } : {}), ...x, meta: { ...(A.meta || {}), move: classify(A, B), to: B.meta } });
  const move = (A, B, x = {}) => ({ pos: A.pos, to: B.pos, look: A.look, lookTo: B.look, fov: A.fov, fovTo: B.fov,
    ...(A.roll || B.roll ? { roll: A.roll || 0, rollTo: B.roll || 0 } : {}), ...x, meta: { ...(A.meta || {}), move: classify(A, B), to: B.meta } });
  const hold = (A, x = {}) => ({ pos: A.pos, look: A.look, fov: A.fov, ...(A.roll ? { roll: A.roll } : {}), ...x, meta: { ...(A.meta || {}), move: 'static' } });

  // ---------------------------------------------------------------- moves (parts)
  const fA = (T, o) => (o && o.pos && o.look ? o : aim(T, o || {}));
  // push in / pull out: the camera travels along its axis; k scales the distance (0.8 = 20% closer)
  // (T may be null when o is already a framing: S.push(null, S.cu(HERO)))
  function push(T, o = {}, k = 0.8, x = {}) { const a = fA(T, o), m = a.meta;
    const b = aim(m.T, { yaw: m.yaw, pitch: m.pitch, sx: m.sx, sy: m.sy, fov: a.fov, d: m.d * k, roll: a.roll });
    return move(a, b, x); }
  const pull = (T, o = {}, k = 1.3, x = {}) => push(T, o, k, x);
  // truck: camera and look slide together sideways (parallax); dist in metres, + = to the camera's right
  function truck(T, o = {}, dist = 1, x = {}) { const a = fA(T, o), y = a.meta.yaw, R = V(Math.cos(y), 0, -Math.sin(y)).multiplyScalar(dist / 2);
    const s = (arr, k) => toV(arr).addScaledVector(R, k).toArray();
    return { pos: s(a.pos, -1), to: s(a.pos, 1), look: s(a.look, -1), lookTo: s(a.look, 1), fov: a.fov, ...x, meta: { ...a.meta, move: 'truck' } }; }
  // pedestal: camera and look rise (dy > 0) or sink together
  function pedestal(T, o = {}, dy = 0.8, x = {}) { const a = fA(T, o), s = (arr, k) => toV(arr).add(V(0, dy / 2 * k, 0)).toArray();
    return { pos: s(a.pos, -1), to: s(a.pos, 1), look: s(a.look, -1), lookTo: s(a.look, 1), fov: a.fov, ...x, meta: { ...a.meta, move: 'crane' } }; }
  // crane: the camera rises by dy (or sinks, dy < 0) while keeping T framed at the same screen spot
  function crane(T, o = {}, dy = 1.5, x = {}) { const a = fA(T, o), p2 = toV(a.pos).add(V(0, dy, 0));
    const b = aimFrom(p2, a.meta.T, { fov: a.fov, sx: a.meta.sx, sy: a.meta.sy });
    return { ...move(a, b, x), meta: { ...a.meta, move: 'crane', to: b.meta } }; }
  // pan/tilt from a fixed position: from framing T0 to T1
  function pan(T0, o = {}, T1, o1 = {}, x = {}) { const a = fA(T0, o); const b = aimFrom(a.pos, T1, { fov: a.fov, sx: a.meta.sx, sy: a.meta.sy, ...o1 });
    return { ...move(a, b, x), meta: { ...a.meta, move: 'pan', to: b.meta } }; }
  // orbit / arc: constant distance around T, yaw from o.yaw to o.yaw + dyaw (an arc, not a chord)
  function orbit(T, o = {}, dyaw = 0.8, x = {}) { const a = fA(T, o), m = a.meta, e = easeFor(x.ease || defEase);
    return { ...x, fn: (u) => aim(m.T, { d: m.d, fov: a.fov, pitch: m.pitch + (x.dpitch || 0) * e(u), sx: m.sx, sy: m.sy, yaw: m.yaw + dyaw * e(u), roll: a.roll }),
      meta: { ...m, move: 'orbit' } }; }
  const arc = (T, o = {}, dyaw = 0.35, x = {}) => orbit(T, o, dyaw, x);
  // dolly zoom: the distance changes by k while the fov compensates so T keeps its size (the background stretches)
  function vertigo(T, o = {}, k = 0.55, x = {}) { const a = fA(T, o), m = a.meta, e = easeFor(x.ease || 'io'), th0 = Math.tan(a.fov * Math.PI / 360);
    return { ...x, fn: (u) => { const d = m.d * lerp(1, k, e(u)), th = th0 * m.d / d; return aim(m.T, { d, fov: 2 * Math.atan(th) * 180 / Math.PI, yaw: m.yaw, pitch: m.pitch, sx: m.sx, sy: m.sy }); },
      meta: { ...m, move: 'vertigo' } }; }
  // follow a moving target: fn(t, c) -> local [x, y, z]; o = aim options (the camera keeps that offset)
  function follow(target, o = {}, x = {}) { return { ...x, fn: (u, c) => aim(target(c.t, c), o), meta: { ...aim([0, 0, 0], o).meta, move: x.move || 'follow' } }; }
  // over the shoulder: camera behind A's shoulder (A = local head centre) looking at B, B at sx (0.62) and A soft at the edge
  // The big heads need distance: by default the camera sits on the far side of A at the distance that gives B the shot
  // size (o.size 'ms' or o.r px), shifted sideways (o.side +1 = A on the left of the frame) until A's head centre lands at
  // screen x o.sxA (0.1: half of it out of frame). o.back / o.shoulder (metres behind A / sideways) override the solve.
  function ots(A, B, o = {}) { const a = toV(A), b = toV(B), f = b.clone().sub(a).setY(0).normalize(), side = o.side ?? 1;
    const R = V(-f.z, 0, f.x).multiplyScalar(side), fov = o.fov ?? 38, th = Math.tan(fov * Math.PI / 360), hr = o.R ?? 0.42;
    const sxB = o.sx ?? (0.5 + 0.12 * side), sxA = o.sxA ?? (0.5 - 0.4 * side), sy = o.sy ?? 0.4, lift = o.lift ?? 0.1;
    const dAB = Math.hypot(b.x - a.x, b.z - a.z);
    const back = o.back ?? Math.max(1.2 * hr, 960 * hr / ((o.r ?? SIZES[o.size || 'ms']) * th) - dAB);
    const at = (s) => a.clone().addScaledVector(f, -back).addScaledVector(R, s).add(V(0, lift, 0));
    const sxOf = (fr, P) => { const p = toV(fr.pos), l = toV(fr.look), fw = l.sub(p).normalize(), rt = fw.clone().cross(V(0, 1, 0)).normalize(), q = toV(P).sub(p);
      return 0.5 + 0.5 * (q.dot(rt) / Math.max(1e-3, q.dot(fw))) / (th * 0.5625); };
    let s = o.shoulder;
    if (s == null) { // bisection: a larger sideways offset pushes A further towards its frame edge
      let lo = 0.2 * hr, hi = 4 * hr + back;
      for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, x = sxOf(aimFrom(at(m), b, { fov, sx: sxB, sy }), a); if ((x - sxA) * side > 0) lo = m; else hi = m; }
      s = (lo + hi) / 2;
    }
    const r = aimFrom(at(s), b, { fov, sx: sxB, sy, roll: o.roll });
    r.meta = { ...r.meta, move: 'static', ots: true }; return r; }
  // two-shot: frames A and B together (local points), centred between them, with margin m (fraction of the width)
  function two(A, B, o = {}) { const a = toV(A), b = toV(B), C = a.clone().lerp(b, 0.5), span = a.distanceTo(b) + 2 * (o.R ?? 0.42);
    const fov = o.fov ?? 40, th = Math.tan(fov * Math.PI / 360), d = o.d ?? span / (2 * th * 0.5625 * (1 - (o.m ?? 0.12) * 2));
    // camera on the side from which A is on the left of B
    return aim(C, { ...o, d, yaw: o.yaw ?? Math.atan2(-(b.z - a.z), b.x - a.x), r: undefined, size: undefined }); }
  // hand-held operator on top of any part: amp in metres (or HAND preset), seed varies the curve
  function handheld(part, amp = 'operator', seed = 7) { const A = typeof amp === 'string' ? HAND[amp] ?? 0.012 : amp;
    const base = { ...part }; delete base.meta; delete base.t1; delete base.cut;
    return { t1: part.t1, cut: part.cut, meta: { ...(part.meta || {}), hand: A },
      fn: (u, c, set) => { const r = evalPart(base, u, c, set, true);
        const k = A * 2.2, t = c.t;
        r.pos[0] += rough(t, seed) * k; r.pos[1] += rough(t, seed + 3.1) * k * 0.8; r.pos[2] += rough(t, seed + 5.3) * k * 0.6;
        r.look[0] += rough(t, seed + 7.7) * k * 0.7; r.look[1] += rough(t, seed + 9.1) * k * 0.7;
        r.roll = (r.roll || 0) + rough(t, seed + 11.3) * A * 1.2; return r; } }; }
  // an in-shot whip pan between framings A and B (keep it short, ~0.25-0.35 s); smears the frame while it moves fast
  const whip = (A, B, x = {}) => ({ ...move(A, B, { ease: 'expo', ...x }), whip: x.blur ?? 0.06 });

  // evaluate one part at u (0..1); returns LOCAL arrays when local=true
  function evalPart(p, u, c, set, local = false) {
    let r;
    if (p.fn) { const q = p.fn(u, c, set); r = { pos: [...(q.pos.isVector3 ? q.pos.toArray() : q.pos)], look: [...(q.look.isVector3 ? q.look.toArray() : q.look)], fov: q.fov ?? 40, roll: q.roll || 0 }; }
    else {
      const k = easeFor(p.ease ?? defEase)(u);
      const pos = toV(p.pos), look = toV(p.look); if (p.to) pos.lerp(toV(p.to), k); if (p.lookTo) look.lerp(toV(p.lookTo), k);
      r = { pos: pos.toArray(), look: look.toArray(), fov: lerp(p.fov ?? 40, p.fovTo ?? p.fov ?? 40, k), roll: lerp(p.roll || 0, p.rollTo ?? p.roll ?? 0, k) };
    }
    if (local) return r;
    const S = p.set || set;
    return { pos: W(S, ...r.pos), look: W(S, ...r.look), fov: r.fov, roll: r.roll };
  }

  // time of a part end: number | '+s' | 'p%' | 'word' | 'word#n' | '>word' | fn(c)
  function when(x, c, t0, dflt) {
    if (x == null) return dflt;
    if (typeof x === 'number') return x;
    if (typeof x === 'function') return x(c);
    const s = String(x).trim();
    if (s[0] === '+') return t0 + parseFloat(s.slice(1));
    if (s.endsWith('%')) return t0 + c.dur * parseFloat(s) / 100;
    const end = s[0] === '>', body = end ? s.slice(1) : s, m = body.match(/^(.*)#(\d+)$/);
    const w = m ? m[1] : body, n = m ? +m[2] : 0;
    if (c.word) return end ? c.wordEnd(w, n) : c.word(w, n);
    return dflt;
  }

  // a cam function from parts; each runs until its t1 (the last one until the end of the shot)
  function cams(set, parts) {
    parts = Array.isArray(parts) ? parts : [parts];
    const ends = (c) => { const t0 = c.t - c.s; return parts.map((p, i) => when(p.t1, c, t0, t0 + c.dur)); };
    const fn = (c) => {
      const t0 = c.t - c.s, T1 = ends(c);
      let i = T1.findIndex((x) => c.t < x); if (i < 0) i = parts.length - 1;
      const p = parts[i], a = i ? T1[i - 1] : t0, b = T1[i];
      const u = clamp((c.t - a) / Math.max(0.01, b - a), 0, 1);
      const r = evalPart(p, u, c, set);
      if (p.whip) { const e = Math.sin(Math.PI * clamp((u - 0.25) / 0.5, 0, 1)); c.blur = (c.blur || 0) + p.whip * e * e; }
      return r;
    };
    fn.meta = { parts: parts.map((p) => p.meta || null), set };
    const m0 = parts[0].meta || {};
    fn.meta.size = m0.size || null; fn.meta.angle = m0.angle || null;
    fn.meta.move = parts.length > 1 ? (parts.every((p) => (p.meta || {}).move === m0.move) ? m0.move : 'multi') : (m0.move || null);
    fn.meta.offCentre = parts.some((p) => p.meta && Math.abs((p.meta.sx ?? 0.5) - 0.5) > 0.05);
    fn.meta.moves = parts.map((p) => (p.meta || {}).move || null);
    // internal cuts (absolute times) for QA: parts flagged cut: true start at the previous part's end
    fn.cutTimes = (c) => { const T1 = ends(c); return parts.map((p, i) => (p.cut && i > 0 ? T1[i - 1] : null)).filter((x) => x != null); };
    return fn;
  }
  const shot = (set, part) => cams(set, [part]);

  // smooth multi-key path: keys [{ t, pos, look, fov, roll } | { t, ...aim(...) }], times as for t1 (first key defaults to the
  // shot start, last to its end). Hermite with tangents from the neighbours (in units per second), so the velocity is
  // continuous through every key: no stop-and-go. o.start: 'move' (default, the shot starts moving) | 'still';
  // o.end: 'settle' (default, comes to rest) | 'move'.
  function path(set, keys, o = {}) {
    const ch = (k) => [...toV(k.pos).toArray(), ...toV(k.look).toArray(), k.fov ?? 40, k.roll || 0];
    const vals = keys.map(ch);
    const fn = (c) => {
      const t0 = c.t - c.s, n = keys.length;
      const ts = keys.map((k, i) => when(k.t, c, t0, i === 0 ? t0 : i === n - 1 ? t0 + c.dur : t0 + c.dur * i / (n - 1)));
      const t = clamp(c.t, ts[0], ts[n - 1]);
      let i = 0; while (i < n - 2 && t > ts[i + 1]) i++;
      const h = Math.max(1e-3, ts[i + 1] - ts[i]), u = clamp((t - ts[i]) / h, 0, 1);
      const tan = (j) => {
        if (j === 0) return o.start === 'still' ? vals[0].map(() => 0) : vals[1].map((v, q) => (v - vals[0][q]) / Math.max(1e-3, ts[1] - ts[0]));
        if (j === n - 1) return o.end === 'move' ? vals[j].map((v, q) => (v - vals[j - 1][q]) / Math.max(1e-3, ts[j] - ts[j - 1])) : vals[j].map(() => 0);
        return vals[j + 1].map((v, q) => (v - vals[j - 1][q]) / Math.max(1e-3, ts[j + 1] - ts[j - 1]));
      };
      const m0 = tan(i), m1 = tan(i + 1), u2 = u * u, u3 = u2 * u;
      const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
      const r = vals[i].map((v, q) => h00 * v + h10 * h * m0[q] + h01 * vals[i + 1][q] + h11 * h * m1[q]);
      return { pos: W(set, r[0], r[1], r[2]), look: W(set, r[3], r[4], r[5]), fov: r[6], roll: r[7] };
    };
    const m0 = keys[0].meta || {};
    fn.meta = { parts: keys.map((k) => k.meta || null), set, size: m0.size || null, angle: m0.angle || null, move: 'path',
      offCentre: keys.some((k) => k.meta && Math.abs((k.meta.sx ?? 0.5) - 0.5) > 0.05), moves: ['path'] };
    fn.cutTimes = () => [];
    return fn;
  }

  return { aim, aimFrom, mv, P, cams, shot, path, move, hold, ews, ws, fs, ms, mcu, cu, ecu, low, high, worm, top, dutch,
    push, pull, truck, pedestal, crane, pan, orbit, arc, vertigo, follow, ots, two, handheld, whip, EASE, SIZES, HAND, sizeOf };
}
