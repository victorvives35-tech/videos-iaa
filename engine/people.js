// People helpers shared by the stories (opt-in; old stories keep their own copies of guy/reach/... and never import this).
//
//   import { people } from '../people.js';
//   const P = people(ctx, { O, W3 });          // O: set origins { name: Vector3 }, W3(set, x, y, z) -> world Vector3
//   const { guy, reach, walkPath, poseAt, exprAt, react, crowd, front, headW } = P;
//
// guy(c, t, set, x, z, o) takes the same options as the guy() copied in every story (pose, from, k, talk, walk, run,
// flail, headPitch, headYaw, headRoll, lean, sit, flat, kneel, roll, tilt, y, face, yaw, size, expr, mouth, blink,
// look) and turns on the life layer of engine/character.js for that character (breathing, weight shift, blinks,
// saccades, gaze, gesture beats). On top of that:
//   pose: 'talk' | poseAt(...) | keys [[t, 'idle'], [t1, 'talk', { f, z, ant, dur }]]   (springs, no pops)
//   expr: 'happy' | exprAt(...) | keys [[t, 'neutral'], [t1, 'shock']]                  (a blink and a brow pop on the cut)
//   any number (talk, headPitch, lean, y, yaw, sit...) may be keys [[t, v], [t1, v1, opts]] (life.js K)
//   mouth: number | 'voice' (lip sync to the narration, C3) | 'babble' (chatter that never syncs)
//   at: 'cam' | Vector3 | [x, y, z] | Character | Object3D | keys [[t, target], [t1, null]] (null = free gaze)
//   walk: walkPath(...) result (distance-driven gait; x/z may then be null to take the path position and heading)
//   react: [t0, 'take' | 'laugh' | 'cheer' | 'wince' | 'slump' | 'nod' | 'shake' | 'point' | 'fist' | 'clap' | 'flinch' | 'fall', opts]
//          or a list of them;  jump: [t0, { h, dur }]
//   life: false (old behaviour for this character) | { listen, weight, beats, gaze, look, sacc, blink, dangle, drift: false }
// Every value is a pure function of t (frames are rendered in parallel).
import * as THREE from 'three';
import { Character, LIFE_POSES, POSES } from './character.js';
import { K, keyAt, val, spring, dip, pulse, wobble, hash, onset, babble, smooth, sstep, clamp, lerp, wrap, TAU, fbm } from './life.js';

export { K, keyAt, val, spring, pulse, wobble, onset, babble, hash, sstep, smooth } from './life.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const LP = (n) => (n && typeof n === 'object' && n.R ? n : LIFE_POSES[n] || POSES.idle);
const copyPose = (p) => ({ R: p.R.slice(), L: p.L.slice() });
const blendPose = (A, B, k) => ({ R: A.R.map((v, i) => v + (B.R[i] - v) * k), L: A.L.map((v, i) => v + (B.L[i] - v) * k) });
export const yawTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

// the old per-story blink metronome (used only with the life layer off, to match the old look)
function blinkOld(t) {
  const period = 3.1, ph = (t + 0.4) % period, j = Math.floor((t + 0.4) / period);
  const x = ph - (period - 0.6 - ((j * 7919) % 100) / 100 * 1.2);
  return x > 0 && x < 0.14 ? Math.sin((x / 0.14) * Math.PI) : 0;
}

// ------------------------------------------------------------------ keyed poses and expressions
// poseAt(t, [[t0, 'idle'], [t1, 'talk', { f, z, ant, dur }], ...]) -> { from, pose, k, mix }
// mix is the blended arm pose (all keys summed as spring steps, so a key that lands before the last one settled
// never pops); ant (default 0.15) moves the arms the other way first (anticipation); k overshoots a little.
export function poseAt(t, keys, o = {}) {
  const mix = copyPose(LP(keys[0][1]));
  let dom = keys[0][1], from = keys[0][1], domK = 1;
  for (let i = 1; i < keys.length; i++) {
    const [ti, name, ko = {}] = keys[i];
    const u = t - ti, ad = ko.antDur ?? o.antDur ?? 0.12, ant = ko.ant ?? o.ant ?? 0.15;
    if (u <= -ad) continue;
    const dur = ko.dur ?? o.dur;
    const k = dur ? smooth(u / dur) : spring(u, ko.f ?? o.f ?? 2.6, ko.z ?? o.z ?? 0.6);
    const kk = k + ant * dip(u, ad), A = LP(keys[i - 1][1]), B = LP(name);
    for (const s of ['R', 'L']) for (let j = 0; j < 3; j++) mix[s][j] += (B[s][j] - A[s][j]) * kk;
    if (u >= 0) { from = keys[i - 1][1]; dom = name; domK = k; }
  }
  return { from, pose: dom, k: clamp(domK, 0, 1.2), mix };
}
// exprAt(t, [[t0, 'neutral'], [t1, 'shock']]) -> { expr, since, next, prev } (since = Infinity on the first key)
export function exprAt(t, keys) {
  const a = keyAt(t, keys);
  return { expr: a.key[1], prev: a.i ? keys[a.i - 1][1] : a.key[1], since: a.i || t < keys[0][0] ? a.since : Infinity, next: a.next };
}

// ------------------------------------------------------------------ reactions
// Closed-form envelopes of a = t - t0: anticipation (a small opposite move), a spring main action, a damped settle.
// Each returns offsets { headPitch, headRoll, headYaw, lean, side, y, crouch, pose, k, browLift, expr, mouth, ik }.
const R0 = () => ({ headPitch: 0, headRoll: 0, headYaw: 0, lean: 0, side: 0, y: 0, crouch: 0, tilt: 0, pose: null, k: 0, browLift: 0, expr: null, mouth: null, ik: null, ikA: 0 });
const REACT = {
  // the cartoon shock-take: squash down, pop up and back with the arms flung open, settle into a held shock
  take(a, o) {
    const d = o.dur ?? 1.4, an = -dip(a, 0.12), e = spring(a, 3.0, 0.42) * (1 - 0.55 * sstep(0.5, d, a));
    return { crouch: 0.35 * an + 0.25 * pulse(a - 0.2, 0.06), y: a > 0 && a < 0.22 ? 0.06 * Math.sin(Math.PI * a / 0.22) : 0,
      headPitch: 0.12 * an - 0.22 * e, lean: 0.06 * an - 0.16 * e, pose: o.pose || 'open', k: clamp(e * 1.05, 0, 1.15), browLift: 14 * e, expr: 'shock', mouth: 0.1 * e };
  },
  // a belly laugh: head back, shoulders bouncing, hands to the belly (or the hips)
  laugh(a, o) {
    const d = o.dur ?? 1.6, env = sstep(0, 0.15, a) * (1 - sstep(d - 0.4, d, a)), hz = o.hz ?? 3.7, s = Math.abs(Math.sin(TAU * hz * a));
    return { headPitch: (-0.2 + 0.06 * s) * env, lean: (-0.08 + 0.05 * s) * env, y: 0.012 * s * env, crouch: 0.06 * s * env, headRoll: 0.06 * Math.sin(TAU * hz * 0.5 * a) * env,
      pose: o.pose || 'belly', k: 0.85 * env, expr: env > 0.2 ? 'happy' : null, mouth: (0.45 + 0.35 * s) * env };
  },
  // a hop with both arms up (o.pose: 'fist' for one fist)
  cheer(a, o) {
    const d = o.dur ?? 1.2, an = -dip(a, 0.12), hop = (x, h) => (x > 0 && x < 0.34 ? h * Math.sin(Math.PI * x / 0.34) : 0), e = spring(a, 2.6, 0.5) * (1 - sstep(d - 0.3, d, a));
    return { crouch: 0.3 * an + 0.2 * pulse(a - 0.36, 0.05), y: hop(a, 0.12) + hop(a - 0.5, 0.06), headPitch: -0.15 * e, lean: -0.05 * e,
      pose: o.pose || 'cheer', k: clamp(e, 0, 1.1), expr: 'happy', mouth: 0.6 * e, browLift: 8 * e };
  },
  // a one-arm fist pump
  fist(a, o) { const r = REACT.cheer(a, { ...o, pose: 'fist' }); r.y *= 0.4; r.headPitch += 0.06 * Math.sin(TAU * 3 * a) * r.k; return r; },
  // recoil from something unpleasant: head down and aside, shoulders up, a little crouch
  wince(a, o) {
    const d = o.dur ?? 0.9, e = spring(a, 4, 0.5) * (1 - sstep(d - 0.3, d, a)), sd = o.side ?? 1;
    return { headPitch: 0.16 * e, headRoll: 0.14 * e * sd, headYaw: -0.15 * e * sd, lean: 0.1 * e, crouch: 0.12 * e, pose: 'cower', k: 0.55 * e, browLift: -4 * e };
  },
  // a slow slump of disappointment (held until o.dur)
  slump(a, o) {
    const d = o.dur ?? 99, e = smooth(a / 0.7) * (1 - sstep(d - 0.5, d, a));
    return { lean: 0.22 * e, headPitch: 0.28 * e, crouch: 0.08 * e, pose: 'stiff', k: 0.6 * e, expr: e > 0.4 ? 'sad' : null };
  },
  // two nods / a head shake
  nod(a) { return { headPitch: a > 0 && a < 0.9 ? 0.16 * Math.max(0, Math.sin(TAU * 2.4 * a)) * Math.exp(-a / 0.55) : 0 }; },
  shake(a) { return { headYaw: a > 0 && a < 1.3 ? 0.3 * Math.sin(TAU * 2.8 * a) * Math.exp(-a / 0.6) : 0 }; },
  // point at something: the arm swings back first, then out with a small overshoot (held until o.dur)
  point(a, o) {
    const d = o.dur ?? 1.6, e = (spring(a, 3, 0.55) + 0.25 * dip(a, 0.12)) * (1 - sstep(d - 0.3, d, a));
    return { pose: 'point', k: clamp(e, -0.3, 1.15), lean: 0.05 * e, headPitch: -0.03 * e };
  },
  // a startled flinch (quick, small)
  flinch(a) { const e = pulse(a, 0.07) * (a < 0.8 ? 1 : 0); return { crouch: 0.2 * e, headPitch: 0.1 * e, lean: -0.08 * e, pose: 'cower', k: 0.4 * e, browLift: 10 * e }; },
  // clapping (IK, see clap())
  // a fall (o.dir -1 backwards, 1 forwards): the knees buckle and the arms fly up, then the body tips over rigidly,
  // accelerating, lands at 0.6 s with a small bounce and stays down (until o.dur, then it gets back up over 0.8 s)
  fall(a, o) {
    const d = o.dur ?? 99, dir = o.dir ?? -1, up = 1 - smooth((a - d) / 0.8);
    const buckle = smooth(a / 0.15) * (1 - smooth((a - 0.15) / 0.3)), x = clamp((a - 0.12) / 0.48, 0, 1);
    const hit = a - 0.6, bounce = hit > 0 ? 0.16 * Math.exp(-hit / 0.12) * Math.abs(Math.sin(TAU * 2.6 * hit)) : 0;
    const tip = (1.42 * x * x - bounce) * up;
    return { crouch: 0.45 * buckle, tilt: dir * tip, y: 0.2 * Math.sin(Math.abs(tip)), headPitch: dir * -0.25 * x * up, pose: 'open', k: (0.9 * smooth(a / 0.12) - 0.4 * smooth(hit / 0.3)) * up,
      expr: 'shock', browLift: 12 * smooth(a / 0.1) * up, mouth: 0.15 * up };
  },
  clap(a, o) { const d = o.dur ?? 1.6, e = sstep(0, 0.15, a) * (1 - sstep(d - 0.3, d, a)); return { ik: 'clap', ikA: e, expr: 'happy', mouth: 0.35 * e, headPitch: -0.05 * e }; },
};
export const REACTIONS = Object.keys(REACT);

// react(t, t0, kind, opts) -> offsets (zero outside the reaction), to merge into guy() options by hand if you like
export function react(t, t0, kind, o = {}) {
  const f = REACT[kind], a = t - t0, r = R0();
  if (!f || a < -0.2 || a > (o.dur ?? 99) + 1) return r;
  return Object.assign(r, f(a, o));
}
function reactSum(t, spec) {
  const out = R0(); out.t0s = [];
  if (!spec) return out;
  const list = Array.isArray(spec[0]) ? spec : [spec];
  let bestK = 0, lastT = -Infinity;
  for (const [t0, kind, o = {}] of list) {
    if (t0 == null) continue;
    const r = react(t, t0, kind, o);
    if (t >= t0 - 0.2) out.t0s.push(t0);
    for (const k of ['headPitch', 'headRoll', 'headYaw', 'lean', 'side', 'y', 'crouch', 'tilt', 'browLift']) out[k] += r[k] || 0;
    if (r.pose && Math.abs(r.k) > bestK) { bestK = Math.abs(r.k); out.pose = r.pose; out.k = r.k; }
    if (r.ik) { out.ik = r.ik; out.ikA = Math.max(out.ikA, r.ikA); out.ikT0 = t0; }
    if (t >= t0 && t0 >= lastT) { lastT = t0; if (r.expr) out.expr = r.expr; if (r.mouth != null) out.mouth = r.mouth; }
  }
  return out;
}
// a jump: [t0, { h: 0.35, dur: 0.55 }] -> { y, crouch, air } (crouch before take-off, parabola, landing squash)
export function jumpAt(t, spec) {
  const [t0, o = {}] = spec, h = o.h ?? 0.35, d = o.dur ?? 0.55, a = t - t0;
  const pre = sstep(-0.22, -0.05, a) * (1 - sstep(-0.03, 0.04, a));
  const x = a / d, y = a > 0 && a < d ? 4 * h * x * (1 - x) : 0;
  const land = a >= d ? Math.max(0, Math.exp(-(a - d) / 0.12) * Math.cos(TAU * 2.2 * (a - d))) : 0;
  const tuck = a > 0 && a < d ? 0.25 * Math.sin(Math.PI * x) : 0;
  return { y: y + tuck * 0.22, crouch: 0.55 * pre + 0.5 * land + tuck, air: a > 0 && a < d ? 1 : 0, pose: o.arms === false ? null : 'armsUp', k: (o.arms === false ? 0 : 1) * Math.max(sstep(-0.05, 0.12, a) * (1 - sstep(d * 0.6, d + 0.25, a)), 0) };
}

// ------------------------------------------------------------------ the people helpers bound to a story
export function people(ctx, opts = {}) {
  const { scene, tl } = ctx;
  const show = ctx.show || ((o) => { o.visible = true; return o; });
  const O = opts.O || {};
  const ZERO = V();
  const orig = (s) => O[s] || ZERO;
  const W3 = opts.W3 || ((s, x, y, z) => V(x, y, z).add(orig(s)));
  const LIFE = opts.life ?? (tl && tl.settings && tl.settings.life === 'off' ? false : true);
  Character.tl = tl || Character.tl;
  if (scene) Character.install(scene, ctx.camera);

  // ---- voice helpers (the narrated speaker): speaking activity, word beats and brow lifts from tl.words
  let act = null, beatList = null, hlList = null;
  const voiceAct = (t) => {
    if (!tl) return 0;
    if (!act) {
      const n = Math.ceil((tl.duration + 1) * 100), sp = new Float32Array(n);
      for (const w of tl.words) for (let i = Math.max(0, Math.floor((w.start - 0.05) * 100)); i <= Math.min(n - 1, Math.ceil((w.end + 0.1) * 100)); i++) sp[i] = 1;
      act = new Float32Array(n + 1); for (let i = 0; i < n; i++) act[i + 1] = act[i] + sp[i];
    }
    const i0 = clamp(Math.round((t - 0.25) * 100), 0, act.length - 1), i1 = clamp(Math.round((t + 0.25) * 100), 0, act.length - 1);
    return i1 > i0 ? smooth((act[i1] - act[i0]) / (i1 - i0) * 1.6) : 0;
  };
  const wordBeats = () => {
    if (beatList) return beatList;
    beatList = []; let last = -9, prevEnd = -9;
    for (const w of (tl ? tl.words : [])) {
      const letters = (w.text.match(/[\p{L}\p{N}]/gu) || []).length;
      if ((w.hl || letters >= 6 || w.start - prevEnd > 0.25 || w.start - last > 0.9) && w.start - last > 0.28) { beatList.push(w.start); last = w.start; }
      prevEnd = w.end;
    }
    return beatList;
  };
  const hlBrow = (t) => {
    if (!hlList) hlList = (tl ? tl.words : []).filter((w) => w.hl).map((w) => w.start);
    let b = 0; for (const s of hlList) if (s > t - 0.7 && s < t + 0.1) b += 9 * pulse(t - s, 0.12);
    return b;
  };

  // ---- placement helpers (as in the stories)
  const fwd = (o) => V(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y));
  const rightOf = (o) => { const f = fwd(o); return V(-f.z, 0, f.x); };
  const headW = (c) => { c.root.updateMatrixWorld(true); return c.head.getWorldPosition(V()); };
  const handOf = (c, side) => { c.root.updateMatrixWorld(true); return c.arms.find((a) => a.side === side).grip.getWorldPosition(V()); };
  const place = (p, pos, yaw = 0, o = {}) => { p.visible = true; p.position.copy(pos); p.rotation.set(o.rx || 0, yaw + (o.ry || 0), o.rz || 0); p.scale.setScalar((o.s ?? 1) * (p.userData.s0 || 1)); return p; };
  // a point in front of someone: f forward, r to their right, dy below the head centre (all scaled with the character)
  const front = (c, f, r = 0, dy = -0.62) => { const sc = c.root.scale.x; return headW(c).addScaledVector(fwd(c.root), f * sc).addScaledVector(rightOf(c.root), r * sc).add(V(0, dy * sc, 0)); };
  const seatY = (c, top, o = {}) => top - 0.6 * (o.size || c.root.userData.s0 || 1) + 0.14;
  function sitDown(c, k, flatLegs = false) { c.root.position.y -= 0.14 * k; for (const L of c.legs) { L.pivot.rotation.x = -(flatLegs ? 1.45 : 1.5) * k; L.knee.rotation.x = (flatLegs ? 0.12 : 1.5) * k; if (L.boot) L.boot.rotation.set(0, 0, 0); } }
  function kneel(c, k) { c.root.position.y -= 0.3 * k * c.root.scale.x; for (const L of c.legs) { L.pivot.rotation.x = -0.1 * k; L.knee.rotation.x = 1.5 * k; if (L.boot) L.boot.rotation.set(0, 0, 0); } }
  // a held prop never freezes: a persona micro-sway (5-8 mm, ~0.3 Hz) shared by the prop and the hand
  const sway = (c, amt = 1) => { const t = c._lt ?? 0, s = c.seed, sc = c.root.scale.x * amt; return V(0.006 * fbm(t * 0.3, s + 41), 0.005 * fbm(t * 0.34, s + 42), 0.004 * fbm(t * 0.29, s + 43)).multiplyScalar(sc); };

  // Arm IK (side -1 = right): the analytic two-bone solve plus a shoulder twist so the elbow points to a pole (default:
  // down, out and a little back), the target kept within 97% of the arm and out of the head sphere (o.toFace allows a
  // hand on the face: eating, drinking, hand to the chin). o.pole: a direction in the character's frame [x, y, z].
  const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
  function reach(c, side, target, o = {}) {
    const a = c.arms.find((x) => x.side === side);
    c.root.updateMatrixWorld(true);
    const T = a.sh.parent.worldToLocal(target.clone());
    const Hc = c.head.position, minR = o.toFace ? 0.45 : 0.53, dh = T.clone().sub(Hc);
    if (dh.length() < minR) { if (dh.lengthSq() < 1e-8) dh.set(0, -1, 1); T.copy(Hc).addScaledVector(dh.normalize(), minR); }
    const d = T.sub(a.sh.position), A = 0.3, B = 0.33;
    const len = d.length(), dir = len > 1e-6 ? d.divideScalar(len) : V(0, -1, 0);
    const D = clamp(len, 0.06, (A + B) * 0.97);
    const bend = Math.PI - Math.acos(clamp((A * A + B * B - D * D) / (2 * A * B), -1, 1));
    const h = V(0, -A - B * Math.cos(bend), B * Math.sin(bend)).normalize();
    _q.setFromUnitVectors(h, dir);
    const pole = (o.pole ? V(...o.pole) : V(side * 0.6, -1, -0.35)).normalize();
    const e0 = V(0, -A, 0).applyQuaternion(_q);
    const ep = e0.addScaledVector(dir, -e0.dot(dir)), pp = pole.addScaledVector(dir, -pole.dot(dir));
    if (ep.lengthSq() > 1e-8 && pp.lengthSq() > 1e-8) {
      ep.normalize(); pp.normalize();
      _q.premultiply(_q2.setFromAxisAngle(dir, Math.atan2(ep.clone().cross(pp).dot(dir), ep.dot(pp))));
    }
    a.sh.quaternion.copy(_q);
    a.el.rotation.set(-bend, 0, 0);
    return a;
  }
  // hold a prop in one hand in front of the chest (o.f forward, o.r out, o.dy below the head); kept below the chin unless o.toFace
  function holdIn(c, p, side = -1, o = {}) {
    let dy = o.dy ?? -0.62; const f = o.f ?? 0.42;
    if (!o.toFace && dy > -0.48 && f < 0.6) dy = -0.48;
    const q = front(c, f, (side < 0 ? 1 : -1) * (o.r ?? 0.3), dy).add(sway(c));
    place(p, q, c.root.rotation.y + (o.yaw || 0), { rx: o.rx || 0, rz: o.rz || 0, s: o.s ?? 1 }); reach(c, side, q, o); return q;
  }
  // hold something in both hands, in front
  function holdBoth(c, p, o = {}) {
    let dy = o.dy ?? -0.6; const f = o.f ?? 0.45;
    if (!o.toFace && dy > -0.5 && f < 0.6) dy = -0.5;
    const q = front(c, f, 0, dy).add(sway(c)), r = rightOf(c.root);
    place(p, q, c.root.rotation.y + (o.yaw || 0), { rx: o.rx || 0, rz: o.rz || 0, s: o.s ?? 1 });
    const w = (o.w ?? 0.22) * (o.s ?? 1), gy = o.gy ?? 0;
    reach(c, -1, q.clone().addScaledVector(r, w).add(V(0, gy, 0)), o); reach(c, 1, q.clone().addScaledVector(r, -w).add(V(0, gy, 0)), o); return q;
  }
  // gesture library (IK; call after guy): k 0..1 blends from the current arms (use K() keys or a react envelope for k)
  const blendIK = (c, side, T, k, o) => { if (k <= 0) return; const a = c.arms.find((x) => x.side === side), q0 = a.sh.quaternion.clone(), e0 = a.el.rotation.x;
    reach(c, side, T, o); if (k < 1) { a.sh.quaternion.copy(q0.slerp(a.sh.quaternion.clone(), k)); a.el.rotation.x = lerp(e0, a.el.rotation.x, k); } };
  function clap(c, t, k = 1, o = {}) {
    if (k <= 0) return;
    const hz = o.hz ?? 3.2, a = t - (o.t0 ?? 0), sep = 0.035 + 0.12 * (0.5 + 0.5 * Math.cos(TAU * hz * a)), C = front(c, 0.36, 0, o.dy ?? -0.58), r = rightOf(c.root), sc = c.root.scale.x;
    blendIK(c, -1, C.clone().addScaledVector(r, sep * sc), k, { pole: [-0.8, -1, -0.2] }); blendIK(c, 1, C.clone().addScaledVector(r, -sep * sc), k, { pole: [0.8, -1, -0.2] });
  }
  const handsToFace = (c, k = 1) => { for (const s of [-1, 1]) blendIK(c, s, front(c, 0.3, (s < 0 ? 1 : -1) * 0.24, -0.12), k, { toFace: true, pole: [s * 0.9, -1, 0] }); };
  const crossArms = (c, k = 1) => { blendIK(c, -1, front(c, 0.27, -0.15, -0.76), k, { pole: [-1, -0.4, 0.2] }); blendIK(c, 1, front(c, 0.31, 0.15, -0.7), k, { pole: [1, -0.4, 0.2] }); };
  const chin = (c, k = 1, side = -1) => blendIK(c, side, front(c, 0.4, (side < 0 ? 1 : -1) * 0.02, -0.4), k, { toFace: true, pole: [side * 0.3, -1, 0.3] });
  const scratchHead = (c, t, k = 1, side = -1) => blendIK(c, side, front(c, 0.02 + 0.02 * Math.sin(t * 14), (side < 0 ? 1 : -1) * 0.4, 0.2), k, { toFace: true, pole: [side, 0.2, 0] });

  // ---- guy: place and pose a character for this frame (old options + life options, see the top of the file)
  function guy(c, t, set, x, z, o = {}) {
    show(c.root);
    if (o.life !== undefined) c.life = o.life; else if (c.life === undefined) c.life = LIFE;
    const life = !!(c.life ?? Character.life);
    const path = o.walk && typeof o.walk === 'object' ? o.walk : null;
    const px = x ?? (path ? path.x : 0), pz = z ?? (path ? path.z : 0);
    const R = life ? reactSum(t, o.react) : reactSum(0, null);
    const J = life && o.jump ? jumpAt(t, o.jump) : null;
    const sc = o.size || c.root.userData.s0 || 1;
    const P0 = orig(set);
    c.root.position.set(P0.x + px, val(o.y, t) + P0.y + (R.y + (J ? J.y : 0)) * sc, P0.z + pz);
    // a fall tips the body about its own right axis (Y then X); otherwise the old order
    if (life) c.root.rotation.order = R.tilt ? 'YXZ' : 'XYZ';
    c.root.rotation.set(0, o.face ? yawTo(px, pz, o.face[0], o.face[1]) : o.yaw != null ? val(o.yaw, t) : path ? path.yaw : 0, 0);
    c.root.scale.setScalar(sc);
    // pose
    let ps = o.pose || 'idle', from = o.from, k = o.k ?? 1, mix = null, point, pointK = 1;
    const pa = Array.isArray(o.pose) ? poseAt(t, o.pose) : o.pose && typeof o.pose === 'object' && o.pose.mix ? o.pose : null;
    if (pa) { ps = pa.pose; from = pa.from; k = pa.k; }
    const talk0 = val(o.talk, t);
    let talk = talk0, talkW = talk0, beats = o.beats, mouth = o.mouth;
    if (life) {
      if (pa) { mix = copyPose(pa.mix); point = pa.pose; pointK = pa.k; }
      else if (from && from !== ps) mix = blendPose(LP(from), LP(ps), k);
      if (path && !o.pose && path.run) mix = blendPose(mix || LP(ps), LP('run'), smooth(path.vn * 2));
      const jk = J && J.pose ? J.k : 0;
      if (R.pose && R.k) { mix = blendPose(mix || LP(ps), LP(R.pose), R.k); if (R.k > 0.5) { point = R.pose; pointK = R.k; } }
      if (jk > 0) mix = blendPose(mix || LP(ps), LP(J.pose), jk);
      if (mouth === 'voice') { const a = voiceAct(t); talkW = Math.max(talkW, a); if (o.talk == null) talk = 0.85 * a; if (beats == null) beats = wordBeats(); }
      else if (mouth === 'babble' && o.talk == null) { talk = 0.7; talkW = 0.7; }
      if (beats === 'voice') beats = wordBeats();
    }
    const gw = path ? smooth(path.vn * 2.5) : 0, sitK = val(o.sit, t), kneelK = val(o.kneel, t);
    const walkN = path ? (life ? 0 : (path.moving ? 1 : 0)) : val(o.walk, t), runN = path ? 0 : val(o.run, t);
    if (life) c.applyPose(from || ps, ps, k, t, { talk, walk: walkN, run: runN, flail: val(o.flail, t), mix, point, pointK, beats, talkW, weight: sitK || kneelK ? 0 : clamp(1 - gw - (J ? J.air : 0), 0, 1) });
    else c.applyPose(from || ps, ps, k, t, { talk, walk: walkN, run: runN, flail: val(o.flail, t) });
    if (life && path) c.gait(t, path);
    if (ps === 'wave' && !mix) c.arms[0].el.rotation.z = Math.sin(t * 11) * 0.45;
    const hp = val(o.headPitch, t) + R.headPitch, hy = val(o.headYaw, t) + R.headYaw, hr = val(o.headRoll, t) + R.headRoll, ln = val(o.lean, t) + R.lean;
    if (hp) c.head.rotation.x += hp;
    if (hy) c.head.rotation.y += hy;
    if (hr) c.head.rotation.z += hr;
    if (ln) c.torso.rotation.x += ln;
    if (R.side) c.torso.rotation.z += R.side;
    if (sitK) { sitDown(c, sitK, o.flat); if (Array.isArray(o.sit) && sitK < 1) c.torso.rotation.x += 0.35 * Math.sin(Math.PI * sitK); }
    if (kneelK) kneel(c, kneelK);
    const crouch = R.crouch + (J ? J.crouch : 0);
    if (life && crouch > 0 && !sitK && !kneelK) c.crouch(Math.min(1, crouch));
    if (o.roll) c.root.rotation.z = val(o.roll, t);
    if (o.tilt || R.tilt) c.root.rotation.x = val(o.tilt, t) + R.tilt;
    if (life && R.ik === 'clap') clap(c, t, R.ikA, { t0: R.ikT0 });
    // face
    let expr = o.expr, exprSince = null, exprNext = null;
    if (Array.isArray(expr)) { const e = exprAt(t, expr); expr = e.expr; exprSince = e.since; exprNext = e.next; }
    else if (expr && typeof expr === 'object') { exprSince = expr.since; exprNext = expr.next; expr = expr.expr; }
    if (!o.expr && R.expr) expr = R.expr;
    if (typeof mouth !== 'string') mouth = val(mouth, t);
    if (R.mouth != null && typeof mouth === 'number') mouth = Math.max(mouth, R.mouth);
    if (life) {
      const free = o.at == null && (o.look || o.headYaw != null) ? false : o.free;
      c._req = { expr: expr || 'neutral', mouth: mouth ?? 0, look: o.look, blink: o.blink, blinkFixed: o.blink != null, at: o.at, free, headFollow: o.headFollow, fixate: o.fixate,
        exprSince, exprNext, exprTake: o.take, round: o.round, talk, reacts: R.t0s, soot: o.soot, brows: o.brows,
        browLift: (o.browLift || 0) + R.browLift + (o.mouth === 'voice' ? hlBrow(t) : 0) };
    } else {
      const blink = expr === 'happy' ? 0 : (o.blink ?? blinkOld(t + c.seed * 1.7));
      let m = typeof mouth === 'number' ? mouth : mouth === 'voice' && tl ? tl.mouth(t) : mouth === 'babble' ? babble(t, c.seed * 13 + 1, talk || 1) : 0;
      const look = o.look || [0, 0]; m = expr === 'shock' ? Math.min(0.12, m) : m;
      const key = `${expr}|${m.toFixed(2)}|${blink.toFixed(2)}|${look[0].toFixed(2)},${look[1].toFixed(2)}`;
      if (c._fk !== key) { c.drawFace({ expr: expr || 'neutral', mouth: m, blink, look }); c._fk = key; }
    }
    return c;
  }

  // ---- locomotion: walkPath(t, [[t0, x, z], [t1, x, z], ...], o) in set-local units
  // A key repeated at the same place is a wait. Each run between waits gets a trapezoid speed profile (ramps of o.ramp s,
  // centred on the key times), rounded corners (o.round m), a heading from the path tangent, a turn on the spot (with
  // little steps) before it starts and, with o.face (a yaw or [x, z]), after the last key. The step length is chosen per
  // run so a whole number of steps fits: the feet start and stop side by side. o.run: true for a run; o.scale: character size.
  // Returns { x, z, yaw, s, v, vn, p, L, lift, run, moving, turning } for guy(c, t, set, null, null, { walk: W }).
  const pathCache = new Map();
  function pathData(keys, o) {
    const key = JSON.stringify([keys, o.run ? 1 : 0, o.ramp, o.round, o.scale, o.step]);
    if (pathCache.has(key)) return pathCache.get(key);
    const run = o.run ? 1 : 0, w = Math.max(0.05, o.ramp ?? (run ? 0.3 : 0.45)), sc = o.scale ?? 1;
    const n = keys.length, T = keys.map((k) => k[0]), X = keys.map((k) => k[1]), Z = keys.map((k) => k[2]), S = [0];
    for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]));
    const runs = [];
    for (let i = 0; i < n - 1; i++) {
      if (S[i + 1] - S[i] < 1e-6) continue;
      const r = runs.length && runs[runs.length - 1].i1 === i ? runs[runs.length - 1] : null;
      if (r) r.i1 = i + 1; else runs.push({ i0: i, i1: i + 1 });
    }
    for (const r of runs) {
      r.s0 = S[r.i0]; r.s1 = S[r.i1]; r.tA = T[r.i0] - w / 2; r.tB = T[r.i1] + w / 2;
      r.vc = (r.s1 - r.s0) / Math.max(0.05, T[r.i1] - T[r.i0]);
      const vr = r.vc / sc, Ld = sc * (o.step ?? (run ? 0.5 + 0.12 * vr : Math.min(0.48, 0.24 + 0.1 * vr)));
      r.m = Math.max(1, Math.round((r.s1 - r.s0) / Ld)); r.L = (r.s1 - r.s0) / r.m;
    }
    const d = { run, w, sc, n, T, X, Z, S, runs, R: o.round ?? 0.35 };
    pathCache.set(key, d);
    return d;
  }
  function walkPath(t, keys, o = {}) {
    const d = pathData(keys, o), { w, n, T, X, Z, S, runs } = d;
    const sl = (x) => { if (x <= T[0]) return 0; if (x >= T[n - 1]) return S[n - 1]; for (let i = 0; i < n - 1; i++) if (x < T[i + 1]) return S[i] + (S[i + 1] - S[i]) * (x - T[i]) / Math.max(1e-9, T[i + 1] - T[i]); return S[n - 1]; };
    const I = (x) => { if (x <= T[0]) return 0; let acc = 0;
      for (let i = 0; i < n - 1; i++) { const a = T[i], b = T[i + 1]; if (x <= a) break; const e = Math.min(x, b), dd = e - a, sl2 = (S[i + 1] - S[i]) / Math.max(1e-9, b - a); acc += S[i] * dd + 0.5 * sl2 * dd * dd; if (x <= b) return acc; }
      return acc + S[n - 1] * (x - T[n - 1]); };
    const s = (I(t + w / 2) - I(t - w / 2)) / w, v = (sl(t + w / 2) - sl(t - w / 2)) / w;
    const poly = (ss) => { ss = clamp(ss, 0, S[n - 1]); for (let i = 0; i < n - 1; i++) if (ss <= S[i + 1] && S[i + 1] > S[i]) { const u = (ss - S[i]) / (S[i + 1] - S[i]); return [lerp(X[i], X[i + 1], u), lerp(Z[i], Z[i + 1], u)]; } return [X[n - 1], Z[n - 1]]; };
    const smoothP = (ss, r) => { const rr = Math.max(0, Math.min(d.R, ss - r.s0, r.s1 - ss)); if (rr < 1e-4) return poly(ss); let ax = 0, az = 0; for (let k = -2; k <= 2; k++) { const q = poly(ss + rr * k / 2); ax += q[0]; az += q[1]; } return [ax / 5, az / 5]; };
    // the heading is the chord of the polyline across the rounding window (the derivative of its box-filtered average): it
    // turns smoothly through a corner instead of in steps
    const heading = (ss, r) => { const rr = Math.max(0.04, Math.min(d.R, ss - r.s0, r.s1 - ss)), a = poly(Math.max(r.s0, ss - rr)), b = poly(Math.min(r.s1, ss + rr)); return Math.atan2(b[0] - a[0], b[1] - a[1]); };
    const hs = (r) => heading(r.s0 + 0.03, r), he = (r) => heading(r.s1 - 0.03, r);
    const faceYaw = (P) => (o.face == null ? null : Array.isArray(o.face) ? Math.atan2(o.face[0] - P[0], o.face[1] - P[1]) : o.face);
    const yaw0 = o.yaw0 ?? (runs.length ? hs(runs[0]) : (faceYaw([X[0], Z[0]]) ?? 0));
    // the turn while standing between runs (and the final facing), with little steps
    const dwell = (tt) => {
      let prev = null, next = null;
      for (const r of runs) { if (r.tB <= tt) prev = r; else if (r.tA >= tt && !next) next = r; }
      const from = prev ? he(prev) : yaw0;
      const pos = prev ? [X[prev.i1], Z[prev.i1]] : [X[0], Z[0]];
      const fy = faceYaw(pos);
      const target = next ? hs(next) : (fy ?? from);
      // a bigger turn takes longer (0.35 s for a glance over the shoulder, 0.95 s to turn right round) and starts earlier
      const dl = wrap(target - from), ad = Math.abs(dl), Td = 0.35 + 0.6 * ad / Math.PI, f = 4 / (0.85 * Td * TAU), lead = 0.6 * Td;
      const tT = next ? next.tA - lead : (prev ? prev.tB : -1e9) + 0.05, sp = (x) => spring(x, f, 0.85);
      const k = sp(tt - tT), kd = (sp(tt - tT + 0.01) - sp(tt - tT - 0.01)) / 0.02;
      const arc = ad * 0.13 * d.sc;
      return { yaw: from + dl * k, arc, k, vt: arc * kd };
    };
    let cur = null;
    for (const r of runs) if (t > r.tA && t < r.tB) { cur = r; break; }
    const out = { s, v, run: d.run, L: 0.37 * d.sc, p: 0.3, vn: 0, lift: 0, moving: false, turning: false };
    if (cur && s > cur.s0 + 1e-5 && s < cur.s1 - 1e-5) {
      const P = smoothP(s, cur), dw = dwell(cur.tA);
      out.x = P[0]; out.z = P[1];
      const yp = heading(s, cur), kin = smooth((t - cur.tA) / 0.25);
      out.yaw = dw.yaw + wrap(yp - dw.yaw) * kin;
      out.p = 0.3 + (s - cur.s0) / (2 * cur.L); out.L = cur.L; out.vn = clamp(v / Math.max(0.05, cur.vc), 0, 1); out.lift = out.vn; out.moving = v > 0.02;
    } else {
      const P = poly(s), dw = dwell(t);
      out.x = P[0]; out.z = P[1]; out.yaw = dw.yaw;
      if (dw.arc > 0.01 && dw.k > 0 && dw.k < 0.999) { out.turning = true; out.L = 0.14 * d.sc; out.p = 0.3 + dw.arc * dw.k / (2 * out.L); out.lift = clamp(dw.vt / 0.35, 0, 1); }
    }
    return out;
  }

  // ---- crowds: members = [[c, x, z, extraOpts?], ...] in o.set
  // o.mood: 'watch' | 'cheer' | 'shock' | 'laugh' | 'clap' | 'talk'; from o.t0 each member reacts at its own onset
  // (0.05-0.4 s), with a variant of the mood (cheer: arms up / fist / clap; shock: take / hands to face / lean back;
  // laugh: belly / point / head back); o.target: where they look (each with its own offset), o.face: [x, z] they face.
  function crowd(t, members, o = {}) {
    members.forEach((m, i) => {
      const [c, x, z, ex = {}] = m, id = c.seed, v = Math.floor(hash(id, 17, 3) * 3);
      const t0 = o.t0 != null ? onset(id, o.t0, 0.05, o.spread ?? 0.4) : null;
      const mood = t0 != null && t >= t0 - 0.2 ? o.mood : (o.before || 'watch');
      let at = o.target;
      if (at && at.isVector3) at = at.clone().add(V((hash(id, 18) - 0.5) * 0.5, (hash(id, 19) - 0.5) * 0.3, (hash(id, 20) - 0.5) * 0.5));
      const g = { face: o.face, at, ...ex };
      if (mood === 'cheer') g.react = [t0, ['cheer', 'fist', 'clap'][v], { dur: o.dur ?? 99 }];
      else if (mood === 'shock') { g.react = [t0, 'take', { dur: o.dur ?? 99, pose: v === 1 ? 'cower' : v === 2 ? 'shrug' : 'open' }]; if (v === 1) g.expr = 'shock'; }
      else if (mood === 'laugh') g.react = [t0, 'laugh', { dur: o.dur ?? 3, pose: ['belly', 'point', 'hips'][v] }];
      else if (mood === 'clap') g.react = [t0, 'clap', { dur: o.dur ?? 99 }];
      else if (mood === 'talk' || (mood === 'watch' && hash(id, 21) < (o.chatter ?? 0.25))) { g.mouth = 'babble'; g.pose = g.pose || (hash(id, 22) < 0.5 ? 'talk' : 'idle'); }
      guy(c, t, o.set, x, z, g);
      if (mood === 'shock' && v === 1) handsToFace(c, clamp((t - t0) / 0.25, 0, 1));
    });
  }

  // name characters for the probe/QA (C2): cast({ ford, spiel }) sets c.name and root.name
  function cast(map) { for (const [k, c] of Object.entries(map)) { c.name = k; c.root.name = k; } return map; }

  return {
    guy, reach, sitDown, kneel, front, headW, handOf, place, holdIn, holdBoth, seatY, fwd, rightOf, yawTo,
    walkPath, poseAt, exprAt, react, jumpAt, crowd, babble, onset, K, val, cast,
    clap, handsToFace, crossArms, chin, scratchHead, sway, W3,
  };
}
