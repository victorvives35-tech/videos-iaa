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
//   - AMBIENT (Ambient): sparse motes floating in the light around the camera's subject, world-fixed (real parallax),
//     drifting, catching the light now and then, bigger and softer out of focus, never in the lens. env.ambient /
//     def.ambient / cine.ambient = false | { n, size, color, opacity, speed }.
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
// the author's light still reads), within +-6 %
export function exposureMatch(E, list) {
  const v = list.filter((x) => x > 1e-4).sort((x, y) => x - y); if (!(E > 1e-4) || !v.length) return 1;
  const med = v.length % 2 ? v[v.length >> 1] : 0.5 * (v[v.length / 2 - 1] + v[v.length / 2]);
  return clamp(Math.pow(med / E, 0.5), 0.94, 1.06);
}

// ------------------------------------------------------------------ ambient motes
const MOTE_VS = `
  attribute float aSize; attribute float aAlpha; varying float vA;
  uniform float uScale, uFocus, uPx;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0); float z = max(0.05, -mv.z);
    float coc = abs(1.0 / z - 1.0 / max(0.1, uFocus)) * 1.4;     // out of focus: bigger, softer, dimmer
    float s = clamp(aSize * uScale / z, 1.6 * uPx, 6.0 * uPx) * (1.0 + 1.6 * coc);
    gl_PointSize = min(s, 14.0 * uPx);
    vA = aAlpha / (1.0 + 1.2 * coc * coc);
    gl_Position = projectionMatrix * mv;
  }`;
const MOTE_FS = `
  uniform vec3 uCol; varying float vA;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float a = (1.0 - smoothstep(0.55, 1.0, r)) * (0.65 + 0.35 * (1.0 - smoothstep(0.0, 0.5, r)));
    if (a * vA < 0.004) discard;
    gl_FragColor = vec4(uCol * a * vA, 1.0);
  }`;
export class Ambient {
  constructor(scene, quality = 1, H = 1920) {
    this.n = 160;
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
  // spec: { n, size (box, m), color, opacity, speed, scale } | null (hidden). env: the set's env (light colours).
  update(t, camera, spec, lights, focus) {
    if (!spec) { this.pts.visible = false; return; }
    const S = spec.size ?? 5, n = Math.min(this.n, spec.n ?? 90), sp = spec.speed ?? 1, op = spec.opacity ?? 0.85, sz = spec.scale ?? 0.014;
    camera.getWorldDirection(_f);
    const C = camera.position.clone().addScaledVector(_f, Math.min(S * 0.45, Math.max(1, focus * 0.8)));
    const wrap01 = (x) => x - Math.floor(x);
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
      const dc = Math.hypot(px - camera.position.x, py - camera.position.y, pz - camera.position.z);
      // they catch the light now and then (a glint), never right in the lens
      const glint = 0.45 + 0.55 * Math.pow(Math.max(0, Math.sin(t * (0.5 + 0.9 * g) + ph * 3)), 6);
      this.alpha[i] = op * edge * glint * smooth((dc - 0.45) / 0.6);
      this.size[i] = sz * (0.7 + 0.6 * s);
    }
    const geo = this.pts.geometry; geo.attributes.position.needsUpdate = true; geo.attributes.aSize.needsUpdate = true; geo.attributes.aAlpha.needsUpdate = true;
    // the colour of the light they float in (the key and the sky), a little dimmer in dark sets
    const col = this.mat.uniforms.uCol.value;
    if (spec.color) col.set(spec.color); else {
      col.copy(lights.sun.color).multiplyScalar(Math.min(1.2, lights.sun.intensity * 0.35)).add(lights.hemi.color.clone().multiplyScalar(lights.hemi.intensity * 0.25));
      const m = Math.max(col.r, col.g, col.b); if (m > 1e-4) col.multiplyScalar(Math.min(1, 0.55 + 0.25 * m) / m);
    }
    this.mat.uniforms.uFocus.value = focus;
    this.pts.visible = true;
  }
}

// ------------------------------------------------------------------ motion across cuts
// cam: { pos, look, fov } -> view yaw, pitch and the log of the framing scale (zoom + dolly)
export function camState(c) {
  const d = c.look.clone().sub(c.pos), L = d.length() || 1e-6;
  return { yaw: Math.atan2(d.x, d.z), pitch: Math.asin(clamp(d.y / L, -1, 1)), zoom: Math.log(Math.tan((c.fov || 40) * Math.PI / 360) * L) };
}
// the camera velocity (yaw, pitch, zoom per second) from two states dt apart
export function camVel(a, b, dt) { return { yaw: wrap(b.yaw - a.yaw) / dt, pitch: (b.pitch - a.pitch) / dt, zoom: (b.zoom - a.zoom) / dt }; }
const moving = (v) => Math.abs(v.yaw) + Math.abs(v.pitch) > 0.06 || Math.abs(v.zoom) > 0.05;
// the meeting of two moves at a cut: off = (vB - vA) / 2 on the old side, (vA - vB) / 2 on the new, in rad/s (zoom: /s)
export function carryPlan(vA, vB) {
  if (!vA || !vB || !moving(vA) || !moving(vB)) return null;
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
