// Motor 2 (opt-in with "@motor: 2" in the script header): a temporal window that gives the stateless frames a little
// memory. engine/story.js evaluates the scene logic (poseScene) at the neighbouring frames t +- k/30 inside the same
// camera part, keeps the transforms of everything that belongs to a character or an actor, then evaluates t again (last,
// so the frame's state is exactly what it was without the window) and:
//   - smooths POPS: a joint, a root or a held prop that jumps in one frame (a pose ternary, an IK switched on with k = 1,
//     a prop re-placed) gets that step replaced by a gaussian-integrated ramp (sigma ~1.5 frames, ~5 frames long) that
//     LANDS on the frame of the jump (centred 1.5 sigma before it: the anticipation comes first, so a hit timed to a
//     sound is never late); a 2-frame snap is spread the same way unless the story wants it (story.cine.snapOK, shot
//     def.smooth = { fast: false }). A pop within 3 frames of a c.mark() is left alone (the marked event stays a hard
//     hit on its frame). Everything else in the channel is left exactly as the story wrote it (no lag, no damping).
//   - finds EXPRESSION SWITCHES of every character (expression ternaries): the face then morphs over ~0.15 s around the
//     switch with an automatic take (character.js, motor 2), even if the story never used exprAt keys.
//   - measures the velocity of every character root (secondary motion, blink on fast head turns).
// Never across a cut: the window stops at the shot bounds, at shot.js / cam(fn, cuts) internal cuts and at any camera jump.
// Objects opt out with userData.noSmooth = true; sprites, lights, cameras and the engine's helpers (noProbe) are skipped.
// Everything is still a pure function of t: the result does not depend on which frame was rendered before.
import * as THREE from 'three';

// standard normal CDF (Abramowitz-Stegun 7.1.26, |err| < 1.5e-7)
export function Phi(x) {
  const s = x < 0 ? -1 : 1, z = Math.abs(x) / Math.SQRT2, t = 1 / (1 + 0.3275911 * z);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
  return 0.5 * (1 + s * y);
}

export const SMOOTH_DEFAULTS = {
  k: 4,          // frames sampled on each side
  sigma: 1.5,    // frames: width of the ramp that replaces a one-frame step
  sigmaFast: 1.3, // frames: width of the ramp that replaces a two-frame snap
  pos: 0.035,    // m: a one-frame move above this is a pop candidate
  rot: 0.22,     // rad: same for rotations
  ratio: 2.5,    // ... and it must be this many times larger than the frames on both sides
  maxPos: 1.5,   // m: above this it is a teleport (left alone)
  maxRot: 2.9,   // rad
  fast: true,    // also spread two-frame snaps (off with cine.snapOK)
  lead: 1.5,     // sigmas: the ramp is centred this far before the jump, so it is done (~97 %) on the jump's frame
  markGap: 3,    // frames: a pop this close to a c.mark() is left as the story wrote it
  camPos: 0.4,   // m: a camera move above this between two frames is a cut (the window stops)
  camAng: 0.2,   // rad: same for the view direction
};

const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qd = new THREE.Quaternion(), _qi = new THREE.Quaternion();
const qAngle = (a, b) => { const d = Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3])); return 2 * Math.acos(d); };

// the transform channels of the animated objects (character rigs, actor subtrees, placed props)
export function collectAnimated(scene, roots, extra) {
  const set = new Set();
  const add = (o) => o.traverse((x) => { if (!x.isSprite && !x.isLight && !x.isCamera && !(x.userData && x.userData.noProbe)) set.add(x); });
  for (const r of roots) if (r) add(r);
  scene.traverse((o) => { if (o.userData && (o.userData.placed || o.userData.smooth)) set.add(o); });
  if (extra) for (const o of extra) set.add(o);
  return set;
}

export function snapshot(objs) {
  const m = new Map();
  for (const o of objs) {
    if (!o.visible || (o.userData && o.userData.noSmooth)) continue;
    let vis = true; for (let p = o.parent; p; p = p.parent) if (!p.visible) { vis = false; break; }
    if (!vis) continue;
    m.set(o, { parent: o.parent, p: [o.position.x, o.position.y, o.position.z], q: [o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w] });
  }
  return m;
}

// the frames the window must look ahead: the ramp of a jump starts lead + 2 sigmas before it, so it has to be seen that
// early (at most ~1.5 % of the move is left to appear when it enters the window)
export const lookahead = (o) => o.k + Math.ceil((o.lead ?? 0) * Math.max(o.sigma, o.fast ? o.sigmaFast : 0));

// Replace the one-frame steps (and, with o.fast, the two-frame snaps) of every channel around frame 0 by gaussian ramps.
// S: Map k -> snapshot (k = -K..KF, missing keys = outside the camera part). Modifies the objects of the frame-0 snapshot.
// o.marks: the c.mark() times around frame 0, in frames from it (a pop within o.markGap frames of one is left alone).
export function smoothPops(S, K, o, KF = K) {
  const S0 = S.get(0); if (!S0) return 0;
  let fixed = 0;
  const P = new Array(K + KF + 1), Q = new Array(K + KF + 1), lead = o.lead ?? 0, gap = o.markGap ?? 3;
  const marked = (e) => { if (!o.marks || !o.marks.length) return false; const fe = (e.a + e.b) / 2 + 0.5; return o.marks.some((m) => Math.abs(m - fe) <= gap + 1e-6); };
  for (const [obj, r0] of S0) {
    // the contiguous run of samples around 0 with the same parent
    let lo = 0, hi = 0;
    while (lo > -K) { const r = S.get(lo - 1)?.get(obj); if (!r || r.parent !== r0.parent) break; lo--; }
    while (hi < KF) { const r = S.get(hi + 1)?.get(obj); if (!r || r.parent !== r0.parent) break; hi++; }
    if (hi - lo < 3) continue;
    let moving = false;
    for (let k = lo; k <= hi; k++) {
      const r = S.get(k).get(obj); P[k + K] = r.p; Q[k + K] = r.q;
      if (!moving && k !== 0) for (let i = 0; i < 3; i++) if (Math.abs(r.p[i] - r0.p[i]) > 1e-7 || Math.abs(r.q[i] - r0.q[i]) > 1e-7) { moving = true; break; }
    }
    if (!moving) continue;
    const dp = (j) => Math.hypot(P[j + 1 + K][0] - P[j + K][0], P[j + 1 + K][1] - P[j + K][1], P[j + 1 + K][2] - P[j + K][2]);
    const da = (j) => qAngle(Q[j + K], Q[j + 1 + K]);
    for (const kind of ['p', 'q']) {
      const d = kind === 'p' ? dp : da, T = kind === 'p' ? o.pos : o.rot, MAX = kind === 'p' ? o.maxPos : o.maxRot;
      const D = []; for (let j = lo; j < hi; j++) D[j - lo] = d(j);
      const at = (j) => (j >= lo && j < hi ? D[j - lo] : null);
      const events = []; // { a, b (sample indices: the move goes from sample a to b), p (centre, frames), sigma }
      for (let j = lo + 1; j <= hi - 2; j++) {
        const x = at(j), l = at(j - 1), r = at(j + 1);
        if (x > T && x < MAX && x > o.ratio * Math.max(l, r, 1e-9)) events.push({ a: j, b: j + 1, p: j + 0.5, s: o.sigma });
      }
      if (o.fast) for (let j = lo + 1; j <= hi - 3; j++) {
        const x = at(j), y = at(j + 1), l = at(j - 1), r = at(j + 2), c = j + 1;
        if (c < -2 || events.some((e) => e.a === j || e.a === j + 1)) continue;
        const tot = kind === 'p' ? Math.hypot(P[j + 2 + K][0] - P[j + K][0], P[j + 2 + K][1] - P[j + K][1], P[j + 2 + K][2] - P[j + K][2]) : qAngle(Q[j + K], Q[j + 2 + K]);
        if (tot > 1.6 * T && tot < MAX && Math.min(x, y) > 0.25 * tot && Math.max(l, r) < 0.2 * Math.min(x, y)) events.push({ a: j, b: j + 2, p: c, s: o.sigmaFast });
      }
      for (const e of events) {
        if (marked(e)) continue;
        const f = Phi(lead - e.p / e.s);               // the part of the move the ramp (centre p - lead sigma) has done at frame 0
        const done = e.b <= 0 ? 1 : e.a >= 0 ? 0 : -1; // the raw move: 1 = done, 0 = not started, -1 = halfway (frame 0 inside)
        fixed++;
        if (o.debug) o.debug.push({ obj, kind, p: e.p, fast: e.b - e.a === 2, size: kind === 'p' ? dp(e.a) : qAngle(Q[e.a + K], Q[e.b + K]) });
        if (kind === 'p') {
          const A = P[e.a + K], B = P[e.b + K], cur = P[K];
          for (let i = 0; i < 3; i++) {
            const raw = done === -1 ? cur[i] - A[i] : done * (B[i] - A[i]);
            obj.position.setComponent(i, obj.position.getComponent(i) + f * (B[i] - A[i]) - raw);
          }
        } else {
          _qa.fromArray(Q[e.a + K]); _qb.fromArray(Q[e.b + K]);
          _qd.copy(_qb).multiply(_qa.clone().invert());            // the whole move, applied on the left (parent space)
          if (done === -1) {
            // frame 0 is inside the move: rebuild it from the start pose
            const rest = new THREE.Quaternion().fromArray(Q[K]).multiply(_qa.clone().invert()); // what the raw move did so far
            obj.quaternion.premultiply(rest.invert()).premultiply(_qi.identity().slerp(_qd, f));
          } else if (done === 1) obj.quaternion.premultiply(_qi.identity().slerp(_qd.clone().invert(), 1 - f));
          else obj.quaternion.premultiply(_qi.identity().slerp(_qd, f));
        }
      }
    }
  }
  return fixed;
}

// Expression switches around frame 0: E = Map k -> Map character -> expr (k = -K .. as far ahead as sampled). Returns
// Map character -> { from, to, p, k, take } (k 0..1 = how far the face has morphed, over 2 * halfFrames centred `lead`
// frames before the switch: the face is ~85 % there on the switch's frame, the word it is keyed to, never after it).
export function exprSwitches(E, K, halfFrames = 2.4, lead = 1.2) {
  const out = new Map(), E0 = E.get(0); if (!E0) return out;
  let KA = 0; while (E.has(KA + 1)) KA++;
  for (const [ch, e0] of E0) {
    let best = null;
    // past switch: between k and k+1 with k+1 <= 0
    for (let k = -1; k >= -K; k--) { const a = E.get(k)?.get(ch); if (a == null) break; const b = E.get(k + 1).get(ch); if (a !== b) { best = { p: k + 0.5, from: a, to: b }; break; } }
    // future switch: between k and k+1 with k >= 0
    for (let k = 0; k < KA; k++) {
      const a = E.get(k)?.get(ch), b = E.get(k + 1)?.get(ch); if (a == null || b == null) break;
      if (a !== b) { if (!best || k + 0.5 - lead < lead - best.p) best = { p: k + 0.5, from: a, to: b }; break; }
    }
    if (!best) continue;
    const u = Math.max(0, Math.min(1, (-best.p + halfFrames + lead) / (2 * halfFrames)));
    // p: frames from this frame to the switch (+ ahead, - behind); take: a 0..1..0 bump centred with the morph that is
    // zero W frames from its centre, inside the frames the window sees on both sides (KA - 0.5 ahead, K - 0.5 behind),
    // so the brow flash and the head take never jump when the switch enters or leaves the window
    const W = Math.min(K - 0.5, KA - 0.5 - lead);
    const e = W > 0 ? Math.max(0, 1 - Math.abs(best.p - lead) / W) : 0;
    out.set(ch, { from: best.from, to: best.to, p: best.p, k: u * u * (3 - 2 * u), take: e * e * (3 - 2 * e), u });   // u: the linear ramp (motor 3 staggers the features on it)
  }
  return out;
}
