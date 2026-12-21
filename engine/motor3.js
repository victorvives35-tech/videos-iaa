// Motor 3 (opt-in with "@motor: 3" in the script header; it includes everything motor 2 does). Part A: characters,
// living backgrounds, visual continuity and the hook's title. Everything here is a pure function of t (and of seeds and
// the story's data): frames are rendered in parallel and any frame must come out the same whatever was rendered before.
//
//   - SECONDARY MOTION (character.js, through the temporal window of engine/story.js): a first pass poses the frames
//     t - 13/30 .. t + 7/30 of the camera part and records every character's root (world yaw and position) and head; the
//     window then poses its samples again with, for each one, the follow-through of that history: the arms trail in a
//     turn and swing past when it stops (a damped spring on the yaw, secondaryAt), they swing forward when a walk stops
//     and back when it starts, the torso and the head turn ahead of the body, the head nods on a stop, hair and coats
//     swing with the turn (evaluated in every sample of the window, so the motion blur sees them too), and the eyes go
//     ~0.13 s ahead of the head (finish). The arms are bent in phase 1 only (before people.js reaches and holds), so a
//     prop in a hand never leaves it. Opt-outs: cine.secondary = false, life: { secondary: false } for one character.
//   - LIFE (character.js _life3): breath that follows the phrases (in before them, out along them), hips that sway and
//     settle the weight, a small head drift, a nod and a hand beat (wind-up, strike, settle) on the highlighted words of
//     the voice's speaker (free arms only), blinks less regular (doubles, after phrase ends), the brows lead an
//     expression change and the mouth follows, a little asymmetry per character.
//   - LOOK (applySet): one grade for the whole video. The tone curve (contrast, lift/gamma/gain luma, saturation,
//     vignette) is the same in every set; the colour of a location (temperature, tint, the chroma of lift/gamma/gain, the
//     split-toning) keeps cine.look.colour (0.35) of its own difference to the video's mean. env.look = 'own' keeps a
//     set's whole grade, env.look = 0..1 its share of colour; cine.look = { sat, warm, vig, contrast, lift, gamma, gain,
//     split, colour } fixes the common values; cine.look = false = motor 2 (every set its own grade).
//   - EXPOSURE (renderAt): consecutive shots of one set keep the main face at one brightness: each camera part's face
//     light (its middle frame, with its key cheat) is matched half way (in stops) to the median of the parts of the same
//     set around it (3 each side), within +-6 % of exposure (exposureMatch). Decided once per part
//     (cine.matchExposure = false, def.exposure = false).
//   - AMBIENT (Ambient): a few motes of dust around the camera's subject, world-fixed (real parallax), drifting, seen only
//     where light catches them (the key and the practical lights, forward scattering: they glow against the light),
//     always soft, bigger and softer out of focus, never in the lens. env.ambient / def.ambient / cine.ambient = false |
//     { n, size, color, opacity, speed }. LIVE SET (liveSet): neon signs breathe and a faulty one stutters, small flames
//     flicker, objects tagged userData.sway swing from a pivot and userData.steam steam (env.live / cine.live = false).
//   - STORY HELPERS (c in act): c.sway(obj, amp, hz, axis), c.bob(obj, amp, hz), c.spin(obj, speed, axis),
//     c.flicker(light | material | mesh, amt, hz), c.idle(character | obj) (see addHelpers). Characters on screen that the
//     story never poses in a frame get a rest layer (breathing, head drift) (idleLayer; ch.idle3 = false opts out).
//   - CUTS: across a plain cut or a '~' between two moving shots, both sides bend towards the same camera velocity
//     (carryAt: the old shot's last frames and the new one's first frames meet at the average pan, tilt and zoom rate,
//     then each goes back to its own move within ~0.5 s); the '~' carries the old shot's pan direction.
//   - TITLE (cards.js): the hook's title card is on screen from frame 0, 1.2 s in all, in and out in 0.12 s, moved off the
//     faces of the hook (titleShift).
import * as THREE from 'three';
import { fbm, noise1, hash, clamp, lerp, smooth, wrap, TAU } from './life.js';

export const M3 = {
  // secondary motion
  M: 12,            // frames of history behind each sample (the spring's memory)
  f: 2.4, z: 0.5,   // the follow-through spring (Hz, damping): ~20 % swing-past after a stop
  armYaw: 0.5,      // arm swing (rad) per rad of lag between the body and its spring follower
  armOut: 0.18,     // ... outwards
  armStop: 0.28,    // arm swing (rad) per m/s of velocity change (stop / start)
  torsoLead: 0.3,   // torso turns ahead of the hips (x the lag)
  headLead: 0.09,   // head ahead of the body (s of the turn rate), clamped to headMax
  headMax: 0.3,
  headStop: 0.07,   // head nod (rad) per m/s of deceleration
  torsoStop: 0.05,  // torso lean (rad) per m/s of deceleration
  eyeAhead: 4,      // frames the eyes look ahead of the head
  past: 13,         // frames posed behind t by the first pass (M + 1)
};

// ------------------------------------------------------------------ secondary motion (window history)
let _W = null;
// weights of the spring follower: the impulse response of a damped spring sampled at the frames behind (normalised)
function lagWeights() {
  if (_W) return _W;
  const w = TAU * M3.f, wd = w * Math.sqrt(1 - M3.z * M3.z), out = [];
  let s = 0;
  for (let j = 0; j <= M3.M; j++) { const x = (j + 0.5) / 30, h = Math.exp(-M3.z * w * x) * Math.sin(wd * x); out.push(h); s += h; }
  return (_W = out.map((h) => h / s));
}
const _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _f = new THREE.Vector3();
const yawOf = (q) => { _f.set(0, 0, 1).applyQuaternion(q); return Math.atan2(_f.x, _f.z); };
const pitchOf = (q) => { _f.set(0, 0, 1).applyQuaternion(q); return Math.asin(clamp(_f.y, -1, 1)); };
// one sample of the shown characters: root yaw and position, head yaw and pitch (world)
export function recordChars(all) {
  const m = new Map();
  for (const ch of all) {
    if (!ch._shown() || ch.idle3 === false) continue;
    ch.head.updateWorldMatrix(true, false);
    ch.root.getWorldQuaternion(_q); const yaw = yawOf(_q);
    ch.root.getWorldPosition(_v); const p = [_v.x, _v.y, _v.z];
    ch.head.getWorldQuaternion(_q);
    m.set(ch, { yaw, p, hy: yawOf(_q), hp: pitchOf(_q) });
  }
  return m;
}
// R: Map k -> recordChars(); returns Map character -> Map k -> { d, dv, lead } for k in ks, and the eye lead of k = 0
export function secondaryAt(R, ks) {
  const W = lagWeights(), out = new Map(), chars = new Set();
  for (const m of R.values()) for (const ch of m.keys()) chars.add(ch);
  for (const ch of chars) {
    if ((ch.life ?? 0) && typeof ch.life === 'object' && ch.life.secondary === false) continue;
    const per = new Map();
    for (const k of ks) {
      const r0 = R.get(k)?.get(ch); if (!r0) continue;
      // the contiguous history behind k (a teleport or a gap ends it), yaw unwrapped from k
      const ys = [r0.yaw], ps = [r0.p];
      for (let j = 1; j <= M3.M + 1; j++) {
        const r = R.get(k - j)?.get(ch); if (!r) break;
        const dy = wrap(r.yaw - ys[j - 1]), dp = Math.hypot(r.p[0] - ps[j - 1][0], r.p[2] - ps[j - 1][2]);
        if (Math.abs(dy) > 1.0 || dp > 0.6) break;
        ys.push(ys[j - 1] + dy); ps.push(r.p);
      }
      const n = ys.length, at = (a, j) => a[Math.min(j, n - 1)];
      // the body's spring follower (yaw) and the follower of the ground velocity
      let lag = 0; for (let j = 0; j <= M3.M; j++) lag += W[j] * at(ys, j);
      const vel = (j) => { const a = at(ps, j), b = at(ps, j + 1); return n > 1 ? [(a[0] - b[0]) * 30, (a[2] - b[2]) * 30] : [0, 0]; };
      let vx = 0, vz = 0; for (let j = 0; j <= M3.M; j++) { const v = vel(j); vx += W[j] * v[0]; vz += W[j] * v[1]; }
      const v0 = vel(0), fx = Math.sin(r0.yaw), fz = Math.cos(r0.yaw);
      const dv = (vx - v0[0]) * fx + (vz - v0[1]) * fz;          // > 0: slowing down (the arms and the head go on)
      // the turn rate over the last 2 frames, lightly smoothed (head lead)
      const om = (j) => (at(ys, j) - at(ys, j + 2)) * 15;
      const omega = 0.5 * om(0) + 0.3 * om(1) + 0.2 * om(2);
      // the root's acceleration along the facing over +-2 frames (as motor 2 measures it for the frame itself), so that
      // hair, ties and coats can swing in every sample of the window, not only in the rendered one
      const ra = R.get(k - 2)?.get(ch), rb = R.get(k + 2)?.get(ch);
      const near = (r) => r && Math.hypot(r.p[0] - r0.p[0], r.p[2] - r0.p[2]) < 1.2;
      const acc = near(ra) && near(rb) ? ((rb.p[0] - 2 * r0.p[0] + ra.p[0]) * fx + (rb.p[2] - 2 * r0.p[2] + ra.p[2]) * fz) / Math.pow(2 / 30, 2) : 0;
      per.set(k, { d: clamp(lag - ys[0], -0.9, 0.9), dv: clamp(dv, -3, 3), lead: clamp(omega * M3.headLead, -M3.headMax, M3.headMax), acc });
    }
    // the eyes go where the head will be eyeAhead frames later (the head's own turn, without the gaze layer)
    const h0 = R.get(0)?.get(ch);
    if (h0 && per.has(0)) {
      let j = M3.eyeAhead; while (j > 0 && !R.get(j)?.get(ch)) j--;
      const h1 = j > 0 ? R.get(j).get(ch) : null;
      per.get(0).eye = h1 ? [clamp(wrap(h1.hy - h0.hy) * M3.eyeAhead / j, -0.5, 0.5), clamp((h1.hp - h0.hp) * M3.eyeAhead / j, -0.3, 0.3)] : [0, 0];
    }
    if (per.size) out.set(ch, per);
  }
  return out;
}

// ------------------------------------------------------------------ rest layer for characters the story leaves still
// head drift and breathing on characters shown but not posed by applyPose in this sample: offsets on top of whatever
// the story last wrote (tracked, so they never accumulate)
const track = (o, key, cur, add) => {
  const u = o.userData.__m3 || (o.userData.__m3 = {});
  const st = u[key];
  const base = st && Math.abs(cur - st.last) < 1e-9 ? st.base : cur;
  const v = base + add; u[key] = { base, last: v }; return v;
};
export function idleLayer(ch, t) {
  const S = ch.seed || 1, P = ch.persona || { breathP: 4, ph: 0, tempo: 1 }, tt = t * (P.tempo || 1);
  const bx = TAU * t / (P.breathP || 4) + (P.ph || 0), b = Math.sin(bx + 0.35 * Math.sin(bx));
  const h = ch.head, T = ch.torso;
  if (h) {
    h.rotation.x = track(h, 'rx', h.rotation.x, 0.03 * fbm(tt * 0.3, S + 501) - 0.006 * b);
    h.rotation.y = track(h, 'ry', h.rotation.y, 0.06 * fbm(tt * 0.2, S + 502));
    h.rotation.z = track(h, 'rz', h.rotation.z, 0.025 * fbm(tt * 0.25, S + 503));
  }
  if (T) T.rotation.x = track(T, 'rx', T.rotation.x, -0.01 * b);
}

// ------------------------------------------------------------------ story helpers on c (act)
// c.sway(obj, amp = 0.04 rad, hz = 0.35, axis = 'z'): a slow organic swing (a hanging lamp, a sign, a plant)
// c.bob(obj, amp = 0.012 m, hz = 0.5): a gentle float (a boat, a balloon, a hovering thing)
// c.spin(obj, speed = 0.6 rad/s, axis = 'y'): a constant turn (a fan, a record, a wheel)
// c.flicker(light | material | mesh, amt = 0.12, hz = 7): intensity (lights), emissiveIntensity or opacity (materials)
// c.idle(character | obj): the rest layer above (head drift and breath), or a tiny breathing sway for any object
// All add to what the story set this frame (or to the value the object had when the helper first touched it).
export function addHelpers(c, t) {
  const seed = (o) => (o && o.id != null ? o.id : 1) * 7.13;
  c.sway = (o, amp = 0.04, hz = 0.35, axis = 'z') => { if (!o) return o; o.rotation[axis] = track(o, 'sw' + axis, o.rotation[axis], amp * fbm(t * hz, seed(o) + 11)); return o; };
  c.bob = (o, amp = 0.012, hz = 0.5) => { if (!o) return o; o.position.y = track(o, 'bob', o.position.y, amp * (0.7 * Math.sin(TAU * hz * t + seed(o)) + 0.3 * fbm(t * hz * 1.7, seed(o) + 13))); return o; };
  c.spin = (o, speed = 0.6, axis = 'y') => { if (!o) return o; o.rotation[axis] = track(o, 'sp' + axis, o.rotation[axis], speed * t); return o; };
  c.flicker = (x, amt = 0.12, hz = 7) => {
    if (!x) return x;
    const m = x.isMesh ? (Array.isArray(x.material) ? x.material[0] : x.material) : x;
    const k = 1 + amt * (0.7 * fbm(t * hz, seed(m) + 17) + 0.3 * noise1(t * hz * 3.1, seed(m) + 19));
    if (m.isLight) m.intensity = Math.max(0, track(m, 'fl', m.intensity, 0) * k);
    else if (m.emissive && m.emissiveIntensity != null) m.emissiveIntensity = Math.max(0, track(m, 'fl', m.emissiveIntensity, 0) * k);
    else if (m.opacity != null) { m.transparent = true; m.opacity = clamp(track(m, 'fl', m.opacity, 0) * k, 0, 1); }
    return x;
  };
  c.idle = (o) => { if (!o) return o; if (o.head && o.torso) idleLayer(o, t); else { const x = o.isObject3D ? o : o.root; if (x) { x.rotation.z = track(x, 'iz', x.rotation.z, 0.008 * fbm(t * 0.3, seed(x) + 23)); x.position.y = track(x, 'iy', x.position.y, 0.004 * Math.sin(TAU * t / 4 + seed(x))); } } return o; };
}

// ------------------------------------------------------------------ the common look
const v3 = (x, d) => (Array.isArray(x) ? x.slice(0, 3) : x == null ? [d, d, d] : [x, x, x]);
const lum3 = (v) => (v[0] + v[1] + v[2]) / 3;
export function gradeOf(env) {
  const g = env.grade || null, tint = new THREE.Color(env.tint || '#ffffff');
  return {
    sat: env.sat ?? 1.1, warm: env.warm ?? 1, vig: env.vig ?? 0.3, tint: [tint.r, tint.g, tint.b], on: !!g,
    contrast: g?.contrast ?? 1.05, lift: v3(g?.lift, 0), gamma: v3(g?.gamma, 1), gain: v3(g?.gain, 1),
    sh: new THREE.Color(g?.split?.shadow || '#808080').toArray(), hi: new THREE.Color(g?.split?.high || '#808080').toArray(),
    amt: g?.split?.amt ?? 0, bal: g?.split?.balance ?? 0.5,
  };
}
// the screen-time weighted mean of the sets' grades (+ cine.look overrides)
export function commonLook(list, over = {}) {
  const tot = list.reduce((s, x) => s + x.w, 0) || 1, G = list.map((x) => ({ g: gradeOf(x.env), w: x.w / tot }));
  const mean = (f) => G.reduce((s, x) => s + f(x.g) * x.w, 0);
  const meanV = (f) => [0, 1, 2].map((i) => mean((g) => f(g)[i]));
  const amtW = G.reduce((s, x) => s + x.g.amt * x.w, 0) || 1e-6;
  const meanS = (f) => [0, 1, 2].map((i) => G.reduce((s, x) => s + f(x.g)[i] * x.g.amt * x.w, 0) / amtW);
  const L = {
    sat: mean((g) => g.sat), warm: mean((g) => g.warm), vig: mean((g) => g.vig), tint: meanV((g) => g.tint), contrast: mean((g) => g.contrast),
    lift: meanV((g) => g.lift), gamma: meanV((g) => g.gamma), gain: meanV((g) => g.gain), sh: meanS((g) => g.sh), hi: meanS((g) => g.hi),
    amt: mean((g) => g.amt), bal: mean((g) => g.bal), on: G.some((x) => x.g.on), colour: 0.35,
  };
  for (const k of ['sat', 'warm', 'vig', 'contrast', 'colour']) if (typeof over[k] === 'number') L[k] = over[k];
  for (const k of ['lift', 'gamma', 'gain']) if (over[k] != null) L[k] = v3(over[k], k === 'lift' ? 0 : 1);
  if (over.tint) { const c = new THREE.Color(over.tint); L.tint = [c.r, c.g, c.b]; }
  if (over.split) { if (over.split.shadow) L.sh = new THREE.Color(over.split.shadow).toArray(); if (over.split.high) L.hi = new THREE.Color(over.split.high).toArray(); if (over.split.amt != null) L.amt = over.split.amt; if (over.split.balance != null) L.bal = over.split.balance; }
  if (over.lift || over.gamma || over.gain || over.split || over.contrast) L.on = true;
  return L;
}
// the grade one set gets: the common curve, its own colour scaled by r (env.look: 'own' = all its own, a number = r)
export function lookFor(env, L) {
  const own = gradeOf(env), all = env.look === 'own', r = all ? 1 : typeof env.look === 'number' ? clamp(env.look, 0, 1) : L.colour, rc = all ? 1 : 0;
  const mix = (a, b, k) => a + (b - a) * k;
  // a vector = its mean (curve) + its chroma (colour)
  const vec = (a, b) => { const la = lum3(a), lb = lum3(b), l = mix(la, lb, rc); return [0, 1, 2].map((i) => l + mix(a[i] - la, b[i] - lb, r)); };
  return {
    sat: mix(L.sat, own.sat, rc), vig: mix(L.vig, own.vig, rc), contrast: mix(L.contrast, own.contrast, rc), warm: mix(L.warm, own.warm, r),
    tint: [0, 1, 2].map((i) => mix(L.tint[i], own.tint[i], r)), lift: vec(L.lift, own.lift), gamma: vec(L.gamma, own.gamma), gain: vec(L.gain, own.gain),
    sh: [0, 1, 2].map((i) => mix(L.sh[i], own.sh[i], r)), hi: [0, 1, 2].map((i) => mix(L.hi[i], own.hi[i], r)), amt: mix(L.amt, own.amt, r), bal: mix(L.bal, own.bal, r),
    on: all ? own.on : L.on || own.on,
  };
}
export function applyLook(U, e) {
  U.uSat.value = e.sat; U.uWarm.value = e.warm; U.uVig.value = e.vig; U.uTint.value.setRGB(e.tint[0], e.tint[1], e.tint[2]);
  U.uContrast.value = e.contrast; U.uGradeOn.value = e.on ? 1 : 0;
  U.uLift.value.set(...e.lift); U.uGamma.value.set(...e.gamma); U.uGain.value.set(...e.gain);
  U.uSplitShadow.value.setRGB(e.sh[0], e.sh[1], e.sh[2]); U.uSplitHigh.value.setRGB(e.hi[0], e.hi[1], e.hi[2]); U.uSplitAmt.value = e.amt; U.uSplitBal.value = e.bal;
}

// ------------------------------------------------------------------ exposure: the light on the main face
// E = what reaches the side of a head the camera sees: the sky/ground light by the normal's height, plus each directional
// light by N.L (N = from the head to the camera). The reference turns N 40 degrees off the key in azimuth (a 3/4 light).
const lumC = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
export function faceLight(N, hemi, lights) {
  let E = hemi.intensity * lerp(lumC(hemi.groundColor), lumC(hemi.color), 0.5 + 0.5 * N.y);
  for (const L of lights) if (L.intensity > 0) E += L.intensity * lumC(L.color) * Math.max(0, N.dot(L.dir));
  return E;
}
// the exposure that brings a face lit E to the median of its neighbours' (same set): half way in stops (a gentle match,
// the author's light still reads), eased into +-6 % (a soft knee, no hard stop: tanh in stops); lim = Infinity: the
// whole match (what the part would want: qa.py warns when that is past the limit, the light of the shot needs a hand)
export function exposureMatch(E, list, lim = 0.06) {
  const v = list.filter((x) => x > 1e-4).sort((x, y) => x - y); if (!(E > 1e-4) || !v.length) return 1;
  const med = v.length % 2 ? v[v.length >> 1] : 0.5 * (v[v.length / 2 - 1] + v[v.length / 2]);
  const x = 0.5 * Math.log(med / E); if (!Number.isFinite(lim)) return Math.exp(x);
  const L = Math.log(1 + lim);
  return Math.exp(L * Math.tanh(x / L));
}

// ------------------------------------------------------------------ ambient motes: dust in the light
// Few motes in frame (about 18: spec.n), world-fixed around the camera's subject (real parallax), drifting. They are
// only seen where light catches them, as dust is: each one is lit by the set's key (a directional light) and by the practical lights near it
// (point and spot lights: lamps, street lamps, film lights), through a forward-scattering phase function, so they glow
// looking into a light (backlight, a lamp in frame) and almost vanish front-lit or in the dark. Always soft (a gaussian
// spot, never a crisp dot), bigger, softer and dimmer out of focus, never in the lens.
const MOTE_VS = `
  attribute float aSize; attribute float aAlpha; varying float vA; varying float vS;
  uniform float uScale, uFocus, uPx;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0); float z = max(0.05, -mv.z);
    float coc = abs(1.0 / z - 1.0 / max(0.1, uFocus)) * 1.4;     // out of focus: bigger, softer, dimmer
    float s = clamp(aSize * uScale / z, 3.4 * uPx, 7.0 * uPx) * (1.0 + 1.8 * coc);
    gl_PointSize = min(s, 16.0 * uPx);
    vS = clamp(coc * 1.5, 0.0, 1.0);
    vA = aAlpha * (0.5 + 0.5 * vS) / (1.0 + 1.1 * coc * coc);   // in focus: less contrast (never a dead pixel)
    gl_Position = projectionMatrix * mv;
  }`;
const MOTE_FS = `
  uniform vec3 uCol; varying float vA; varying float vS;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float a = exp(-r * r * mix(3.6, 2.4, vS)) * (1.0 - smoothstep(0.8, 1.0, r));   // gaussian, a flatter disc out of focus
    if (a * vA < 0.003) discard;
    gl_FragColor = vec4(uCol * a * vA, 1.0);
  }`;
const lumOf = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
// forward scattering (Henyey-Greenstein, g 0.6) relative to looking straight into the light, with a small isotropic floor:
// dust shows against the light (a window, a lamp, a film light ahead), front-lit it is all but gone
const HG = 0.6, HG1 = (1 + HG) / ((1 - HG) * (1 - HG));
const phase = (c) => 0.08 + 0.92 * (1 - HG * HG) / Math.pow(1 + HG * HG - 2 * HG * c, 1.5) / HG1;
const _m = new THREE.Vector3(), _vd = new THREE.Vector3(), _ld = new THREE.Vector3(), _lp = new THREE.Vector3();
export class Ambient {
  constructor(scene, quality = 1, H = 1920) {
    this.n = 400;   // pool: the tiling cell holds many more motes than the frame shows (the view is a thin wedge of it)
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(this.n * 3); this.size = new Float32Array(this.n); this.alpha = new Float32Array(this.n);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1)); g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1));
    this.mat = new THREE.ShaderMaterial({ vertexShader: MOTE_VS, fragmentShader: MOTE_FS, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, fog: false,
      uniforms: { uScale: { value: H * quality / 2 }, uFocus: { value: 3 }, uPx: { value: quality }, uCol: { value: new THREE.Color() } } });
    this.pts = new THREE.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 3; this.pts.visible = false;
    this.pts.userData.noProbe = true; this.pts.userData.noVel = true; this.pts.userData.noSmooth = true;
    this.B = Array.from({ length: this.n }, (_, i) => [hash(i, 1, 801), hash(i, 2, 801), hash(i, 3, 801), hash(i, 4, 801) * TAU, 0.6 + 0.8 * hash(i, 5, 801), hash(i, 6, 801)]);
    scene.add(this.pts);
  }
  // spec: { n, size (box, m), color, opacity, speed, scale } | null (hidden). lights: { sun, hemi, practical: [lights] }
  update(t, camera, spec, lights, focus) {
    if (!spec) { this.pts.visible = false; return; }
    const S = spec.size ?? 5, sp = spec.speed ?? 1, op = spec.opacity ?? 0.9, sz = spec.scale ?? 0.016;
    camera.getWorldDirection(_f);
    const cd = Math.min(S * 0.45, Math.max(1, focus * 0.8)), C = camera.position.clone().addScaledVector(_f, cd);
    // spec.n = motes inside the frame (about): the cell holds n / (the share of the cell the view's wedge takes)
    const th = Math.tan(camera.fov * Math.PI / 360), d0 = Math.max(0.45, cd - S / 2), d1 = cd + S / 2;
    const wedge = (4 / 3) * th * th * camera.aspect * (d1 * d1 * d1 - d0 * d0 * d0) / (S * S * S);
    const nf = Math.min(this.n - 1, (spec.n ?? 18) / clamp(wedge, 0.02, 1)), n = Math.ceil(nf);   // the last one fades in/out with nf
    const wrap01 = (x) => x - Math.floor(x);
    // the lights: the key (directional: its direction and strength) and the practicals within reach of the box
    const sun = lights.sun, sd = sun.userData && sun.userData.dir, kS = sd ? clamp(sun.intensity * lumOf(sun.color) / 3, 0, 1.2) : 0;
    const P = [];
    for (const L of lights.practical || []) {
      if (!(L.intensity > 0)) continue;
      L.getWorldPosition(_lp); const range = L.distance > 0 ? L.distance : 8;
      if (_lp.distanceTo(C) > range + S) continue;
      P.push({ p: _lp.clone(), I: L.intensity * lumOf(L.color), range, col: L.color });
    }
    const col = new THREE.Color(0, 0, 0); let wsum = 0;
    for (let i = 0; i < this.n; i++) {
      const k = i * 3;
      if (i >= n) { this.alpha[i] = 0; this.pos[k] = this.pos[k + 1] = this.pos[k + 2] = 0; continue; }
      const [a, b, c, ph, s, g] = this.B[i];
      // world-fixed motes in a tiling of the box around C: a slow drift, a lazy swirl and a little fall
      const x = a * S + sp * (0.03 * s * t + 0.05 * Math.sin(0.23 * t * s + ph)), y = b * S + sp * (-0.012 * t + 0.04 * Math.sin(0.31 * t + ph * 1.7)), z = c * S + sp * 0.04 * Math.cos(0.19 * t * s + ph);
      const ux = wrap01((x - C.x) / S + 0.5), uy = wrap01((y - C.y) / S + 0.5), uz = wrap01((z - C.z) / S + 0.5);
      const px = C.x + (ux - 0.5) * S, py = C.y + (uy - 0.5) * S, pz = C.z + (uz - 0.5) * S;
      this.pos[k] = px; this.pos[k + 1] = py; this.pos[k + 2] = pz;
      const edge = Math.min(1, Math.min(ux, 1 - ux, uy, 1 - uy, uz, 1 - uz) * 6);
      _m.set(px, py, pz); _vd.copy(camera.position).sub(_m); const dc = _vd.length(); _vd.divideScalar(dc || 1);
      // the light it catches
      let lit = 0;
      if (kS > 0) { const w = 0.9 * kS * phase(-sd.x * _vd.x - sd.y * _vd.y - sd.z * _vd.z); lit += w; col.r += sun.color.r * w; col.g += sun.color.g * w; col.b += sun.color.b * w; wsum += w; }
      for (const L of P) {
        _ld.copy(_m).sub(L.p); const d = _ld.length(); if (d > L.range) continue; _ld.divideScalar(d || 1);
        const w = 0.5 * L.I / (1 + (d / 0.8) * (d / 0.8)) * (1 - smooth(d / L.range)) * phase(_ld.dot(_vd));
        lit += w; col.r += L.col.r * w; col.g += L.col.g * w; col.b += L.col.b * w; wsum += w;
      }
      // they catch the light now and then (a glint), never right in the lens
      const glint = 0.55 + 0.45 * Math.pow(Math.max(0, Math.sin(t * (0.5 + 0.9 * g) + ph * 3)), 6);
      this.alpha[i] = op * edge * glint * Math.min(1.1, lit) * smooth((dc - 0.45) / 0.6) * clamp(nf - i, 0, 1);
      this.size[i] = sz * (0.7 + 0.6 * s);
    }
    const geo = this.pts.geometry; geo.attributes.position.needsUpdate = true; geo.attributes.aSize.needsUpdate = true; geo.attributes.aAlpha.needsUpdate = true;
    // the colour of the light they float in, as bright as the light's own hue allows
    const u = this.mat.uniforms.uCol.value;
    if (spec.color) u.set(spec.color);
    else if (wsum > 1e-6) { u.setRGB(col.r / wsum, col.g / wsum, col.b / wsum); const m = Math.max(u.r, u.g, u.b); if (m > 1e-4) u.multiplyScalar(0.85 / m); }
    else u.setRGB(0, 0, 0);
    this.mat.uniforms.uFocus.value = focus;
    this.pts.visible = true;
  }
}

// ------------------------------------------------------------------ the set's own life (automatic)
// what the sets already have, made to live without the story asking: neon signs (glowing additive planes) breathe and a
// faulty one buzzes and stutters now and then; small warm glows (candle and match flames) flicker and dance. Every
// change is relative to what the story set this frame (tracked), a pure function of t and the object; per set
// env.live = false, per story cine.live = false.
const _kind = new WeakMap();
function kindOf(o) {
  if (_kind.has(o)) return _kind.get(o);
  let k = null;
  const m = o.material;
  if (m && !Array.isArray(m) && m.blending === THREE.AdditiveBlending && !o.userData.noLive) {
    if (o.isSprite && m.color) { const c = m.color, sc = Math.max(o.scale.x, o.scale.y); if (sc < 0.25 && c.r > 0.8 && c.g > 0.4 && c.g < 0.85 && c.b < 0.55) k = 'flame'; }
    else if (o.isMesh && m.isMeshBasicMaterial && m.toneMapped === false && m.map) k = 'neon';
  }
  _kind.set(o, k);
  return k;
}
// Tagged objects (userData, read only here: motors 1 and 2 ignore the tags): sway = amp (rad) | { amp, pivot } swings
// a hanging thing (a pendant lamp, a sign, a plant, a cable) about a point pivot metres above its origin; steam = true |
// { size, op } puts a few soft wisps rising from its top (a hot cup, a pot, a chimney: size = the object's width).
const _sb = new THREE.Box3(), _sv = new THREE.Vector3();
let STEAM_TEX = null;
function steamTex() {
  if (STEAM_TEX || typeof document === 'undefined') return STEAM_TEX;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); STEAM_TEX = new THREE.CanvasTexture(cv); STEAM_TEX.colorSpace = THREE.SRGBColorSpace;
  return STEAM_TEX;
}
const STEAM_N = 7, STEAM_T = 2.8;
function steamOf(o) {
  let S = o.userData._steam3; if (S) return S;
  const spec = typeof o.userData.steam === 'object' ? o.userData.steam : {};
  o.updateWorldMatrix(true, true); _sb.setFromObject(o); if (_sb.isEmpty()) return null;
  const ws = o.getWorldScale(new THREE.Vector3()).x || 1, w = (spec.size ?? Math.max(_sb.max.x - _sb.min.x, _sb.max.z - _sb.min.z)) / ws;
  const top = o.worldToLocal(_sv.set((_sb.min.x + _sb.max.x) / 2, _sb.max.y, (_sb.min.z + _sb.max.z) / 2).clone());
  const g = new THREE.Group(); g.position.copy(top); o.add(g);
  const tex = steamTex(); if (!tex) return null;
  const puffs = [];
  for (let i = 0; i < STEAM_N; i++) {
    const m = new THREE.SpriteMaterial({ map: tex, color: '#ffffff', transparent: true, depthWrite: false, opacity: 0 });
    const sp = new THREE.Sprite(m); sp.userData.noProbe = true; sp.userData.noVel = true; sp.userData.noSmooth = true; sp.userData.noLive = true; sp.renderOrder = 4;
    g.add(sp); puffs.push(sp);
  }
  S = { g, puffs, w: Math.max(0.03, w), op: spec.op ?? 0.32, seed: o.id * 2.17 };
  o.userData._steam3 = S; return S;
}
function steamAt(S, t) {
  const w = S.w, H = 3.2 * w;
  S.puffs.forEach((sp, i) => {
    const u = ((t / STEAM_T + i / STEAM_N + 0.13 * hash(i, 3, 820)) % 1 + 1) % 1;
    const curl = fbm(t * 0.6 + i * 1.7, S.seed + i), side = 0.35 * w * u * (0.6 * Math.sin(TAU * (0.45 * t + i / STEAM_N)) + curl);
    sp.position.set(side, H * u, 0.25 * w * u * fbm(t * 0.5 + i, S.seed + 40));
    sp.scale.setScalar(w * (0.35 + 1.1 * u));
    sp.material.opacity = S.op * Math.pow(Math.sin(Math.PI * u), 1.3) * (1 - 0.55 * u) * (0.8 + 0.2 * fbm(t * 2 + i, S.seed + 9));
    sp.material.rotation = 0.8 * curl;
  });
}
export function liveSet(scene, t) {
  scene.traverseVisible((o) => {
    const ud = o.userData;
    if (ud.sway) {
      const a = typeof ud.sway === 'number' ? ud.sway : ud.sway.amp ?? 0.025, pv = typeof ud.sway === 'object' ? ud.sway.pivot ?? 0 : 0, sd = o.id * 5.3;
      const az = a * fbm(t * 0.24, sd), ax = 0.7 * a * fbm(t * 0.19, sd + 5);
      o.rotation.z = track(o, 'lsz', o.rotation.z, az); o.rotation.x = track(o, 'lsx', o.rotation.x, ax);
      if (pv) { o.position.x = track(o, 'lspx', o.position.x, pv * Math.sin(az)); o.position.z = track(o, 'lspz', o.position.z, -pv * Math.sin(ax)); }
    }
    if (ud.steam) { const S = steamOf(o); if (S) steamAt(S, t); }
    const k = (o.isMesh || o.isSprite) ? kindOf(o) : null; if (!k) return;
    const m = o.material, sd = (m.id || 1) * 3.71;
    if (k === 'neon') {
      let f = 1 + 0.05 * fbm(t * 0.9, sd + 1);
      if (hash(m.id, 7, 811) < 0.45) {   // a faulty tube: every few seconds a short stutter (two or three dips)
        const E = ev3(t, sd, 4.2), a = E.a;
        if (hash(m.id, E.i, 812) < 0.5 && a < 0.32) f *= 1 - 0.6 * Math.max(0, Math.sin(a * 60)) * (1 - a / 0.32);
      }
      m.opacity = clamp(track(m, 'lv', m.opacity, 0) * f, 0, 1);
    } else if (k === 'flame') {
      const f = 1 + 0.16 * fbm(t * 7, sd + 2) + 0.07 * noise1(t * 15, sd + 3);
      m.opacity = clamp(track(m, 'lv', m.opacity, 0) * f, 0, 1);
      const sc = 1 + 0.12 * fbm(t * 5, sd + 4);
      o.scale.y = track(o, 'lvy', o.scale.y, 0) * sc; o.scale.x = track(o, 'lvx', o.scale.x, 0) * (1 + 0.5 * (sc - 1));
    }
  });
}
// a jittered event grid (as life.js ev) local to this module
function ev3(t, seed, P) { const j0 = Math.floor(t / P), T = (j) => (j + 0.5 + 0.8 * (hash(seed, j, 813) - 0.5)) * P; const i = T(j0) <= t ? j0 : j0 - 1; return { i, a: t - T(i) }; }

// ------------------------------------------------------------------ motion across cuts
// cam: { pos, look, fov } -> view yaw, pitch and the log of the framing scale (zoom + dolly)
export function camState(c) {
  const d = c.look.clone().sub(c.pos), L = d.length() || 1e-6;
  return { yaw: Math.atan2(d.x, d.z), pitch: Math.asin(clamp(d.y / L, -1, 1)), zoom: Math.log(Math.tan((c.fov || 40) * Math.PI / 360) * L) };
}
// the camera velocity (yaw, pitch, zoom per second) from two states dt apart
export function camVel(a, b, dt) { return { yaw: wrap(b.yaw - a.yaw) / dt, pitch: (b.pitch - a.pitch) / dt, zoom: (b.zoom - a.zoom) / dt }; }
const moving = (v) => Math.abs(v.yaw) + Math.abs(v.pitch) > 0.02 || Math.abs(v.zoom) > 0.015;
// the meeting of two moves at a cut: off = (vB - vA) / 2 on the old side, (vA - vB) / 2 on the new, in rad/s (zoom: /s).
// Slow moves count too (0.02 rad/s, 0.015/s), and one moving side is enough: a still shot cut against a moving one picks
// up half its motion at the cut and settles (the eye carries the movement across), the moving one eases to meet it.
export function carryPlan(vA, vB) {
  if (!vA || !vB || (!moving(vA) && !moving(vB))) return null;
  const lim = (x, m) => clamp(x, -m, m);
  return { yaw: lim((vB.yaw - vA.yaw) / 2, 0.8), pitch: lim((vB.pitch - vA.pitch) / 2, 0.5), zoom: lim((vB.zoom - vA.zoom) / 2, 0.6) };
}
// the offsets at s = t - cut (s < 0: the old shot, its velocity bent by +k; s >= 0: the new one, by -k), back to 0
// within ~0.5 s: s e^(-|s| / tau) has slope 1 at the cut and no lasting displacement
export function carryAt(plan, s, tau = 0.16) {
  const e = s * Math.exp(-Math.abs(s) / tau), sg = s < 0 ? 1 : -1;
  return { yaw: sg * plan.yaw * e, pitch: sg * plan.pitch * e, zoom: sg * plan.zoom * e };
}

// ------------------------------------------------------------------ title card: off the faces of the hook
// box: [x0, y0, x1, y1] normalised (y down); heads: [{ x, y, r }] normalised (r: radius in frame heights); limits of the
// band the card may move in. Returns the vertical shift (normalised) that clears every head, the smallest one, or 0.
export function titleShift(box, heads, aspect, lo = 0.015, hi = 0.6) {
  const hit = (dy) => heads.some((h) => {
    const rx = h.r * 1.25 / aspect, ry = h.r * 1.25;   // a little margin around the head
    return box[0] < h.x + rx && box[2] > h.x - rx && box[1] + dy < h.y + ry && box[3] + dy > h.y - ry;
  });
  if (!hit(0)) return 0;
  let best = null;
  for (let s = 0.01; s < 0.7; s += 0.01) {
  for (const dy of [-s, s]) {
    if (box[1] + dy < lo || box[3] + dy > hi) continue;
    if (!hit(dy)) { best = dy; break; }
  }
  if (best != null) break;
  }
  return best ?? 0;
}
