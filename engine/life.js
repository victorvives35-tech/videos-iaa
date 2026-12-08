// Pure, deterministic animation helpers for the "life" layer (opt-in).
// Frames are rendered in parallel by several browsers, so every value here is a function of time t
// (and of seeds/ids): no state is carried between frames and nothing uses Math.random().
//
//   hash(a, b, c)            -> 0..1, stable for integer-ish inputs
//   ev(t, seed, P, jit, salt) -> { i, t0, t1, a, u }: the jittered event grid (blinks, saccades, beats, weight shifts)
//   spring(u, f, z)          -> damped-spring step response (0 -> 1 with overshoot), u = time since the step (s)
//   K(t, keys, o)            -> a value keyed over time [[t0, v0], [t1, v1, {f, z, ant, dur}], ...] that springs between keys
//   noise1 / fbm             -> smooth value noise in -1..1
//   pulse(x, tau)            -> (x/tau) e^(1 - x/tau): a quick rise to 1 at x = tau and an exponential decay
//   beatEnv(x, tau)          -> a gesture beat: small anticipation before x = 0, then pulse(x, tau)
//   babble(t, seed, k)       -> a chatter mouth 0..1 with syllables, real closures and phrase pauses
//   persona(seed)            -> per-character tempo, breath, blink, saccade, gesture amplitude, stance, handedness

export const TAU = Math.PI * 2;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const sstep = (a, b, x) => smooth((x - a) / (b - a));
// wrap an angle difference to -PI..PI
export const wrap = (a) => a - TAU * Math.floor((a + Math.PI) / TAU);

const toInt = (x) => (Number.isInteger(x) ? x : Math.floor(x * 4096)) | 0;
export function hash(a, b = 0, c = 0) {
  let h = Math.imul(toInt(a) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(toInt(b) + 0x632be5ab, 0xc2b2ae35) ^ Math.imul(toInt(c) + 0x27d4eb2f, 0x165667b1);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

// Jittered event grid: event j happens at (j + 0.5 + jit*(hash-0.5)) * P, so with jit <= 1 the events stay in order
// and the last one before t is found in O(1). Returns the index i of the last event, its time t0, the next one t1,
// the age a = t - t0 and u = a / (t1 - t0).
export function evT(j, seed, P, jit = 0.8, salt = 0) { return (j + 0.5 + jit * (hash(seed, j, salt) - 0.5)) * P; }
export function ev(t, seed, P, jit = 0.8, salt = 0) {
  const j0 = Math.floor(t / P);
  const i = evT(j0, seed, P, jit, salt) <= t ? j0 : j0 - 1;
  const t0 = evT(i, seed, P, jit, salt), t1 = evT(i + 1, seed, P, jit, salt);
  return { i, t0, t1, a: t - t0, u: (t - t0) / (t1 - t0) };
}

// Step response of a damped spring (natural frequency f Hz, damping z). z ~0.6 gives ~8% overshoot; settles in ~4/(z*2*PI*f) s.
export function spring(u, f = 2.8, z = 0.62) {
  if (u <= 0) return 0;
  const w = TAU * f;
  if (z >= 1) return 1 - Math.exp(-w * u) * (1 + w * u);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * u) * (Math.cos(wd * u) + (z * w / wd) * Math.sin(wd * u));
}
// an anticipation dip: 0 -> -1 -> 0 over the d seconds before the step (u in -d..0), zero slope at both ends
export const dip = (u, d = 0.12) => (u > -d && u < 0 ? -0.5 * (1 - Math.cos(TAU * (u + d) / d)) : 0);

// Keyed value: keys = [[t0, v0], [t1, v1, opts?], ...] (sorted). Before t0 the value is v0; each later key adds its change
// with a spring step (opts.f, opts.z), an optional anticipation (opts.ant = fraction of the change moved the other way first,
// opts.antDur seconds) or a plain ease (opts.dur seconds, smoothstep, no overshoot). Values may be numbers or arrays.
export function K(t, keys, o = {}) {
  if (!keys || !keys.length) return 0;
  const arr = Array.isArray(keys[0][1]);
  let v = arr ? keys[0][1].slice() : keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [ti, vi, ko = {}] = keys[i];
    const u = t - ti;
    const ant = ko.ant ?? o.ant ?? 0, ad = ko.antDur ?? o.antDur ?? 0.12;
    if (u <= -ad || (u <= 0 && !ant)) continue;
    const dur = ko.dur ?? o.dur;
    const k = (dur ? smooth(u / dur) : spring(u, ko.f ?? o.f ?? 2.8, ko.z ?? o.z ?? 0.62)) + ant * dip(u, ad);
    if (arr) { const p = keys[i - 1][1]; for (let c = 0; c < v.length; c++) v[c] += (vi[c] - p[c]) * k; }
    else v += (vi - keys[i - 1][1]) * k;
  }
  return v;
}
// the latest key at or before t: { i, key, since, next (time to the next key or Infinity) }
export function keyAt(t, keys) {
  let i = 0;
  for (let j = 0; j < keys.length; j++) if (keys[j][0] <= t) i = j; else break;
  const next = keys[i + 1] ? keys[i + 1][0] - t : Infinity;
  return { i, key: keys[i], since: t - keys[i][0], next };
}
// a value that may be a number or keys (K) -> number
export const val = (x, t, d = 0) => (x == null ? d : Array.isArray(x) && Array.isArray(x[0]) ? K(t, x) : x);

// smooth value noise -1..1 (smoothstep between hashed lattice values) and a 3-octave sum
export function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10);
  return lerp(hash(seed, i, 7) * 2 - 1, hash(seed, i + 1, 7) * 2 - 1, u);
}
export function fbm(x, seed = 0, oct = 3) {
  let a = 0, amp = 1, f = 1, n = 0;
  for (let k = 0; k < oct; k++) { a += amp * noise1(x * f + k * 17.31, seed * 31 + k * 101); n += amp; amp *= 0.5; f *= 2.13; }
  return a / n;
}

export const pulse = (x, tau = 0.15) => (x > 0 ? (x / tau) * Math.exp(1 - x / tau) : 0);
// a gesture beat: a small opposite move in the 0.1 s before the beat, then a pulse peaking tau after it
export const beatEnv = (x, tau = 0.16) => (x < -0.1 ? 0 : x < 0 ? -0.3 * Math.sin(Math.PI * (x + 0.1) / 0.1) : pulse(x, tau));
// a decaying wobble (hz) after x = 0: for shakes, laughs and dangling things
export const wobble = (x, hz = 3, decay = 0.3) => (x > 0 ? Math.exp(-x / decay) * Math.sin(TAU * hz * x) : 0);

// onset for crowd member i: t0 plus a stable 0.05-0.4 s delay (so people never react on the same frame)
export const onset = (i, t0, lo = 0.05, hi = 0.4, salt = 5) => t0 + lo + (hi - lo) * hash(i, salt, 77);

// Chatter mouth (0..1): phrases of 1.4-2.6 s separated by 0.25-0.6 s pauses, ~5 syllables/s with jitter, per-syllable
// amplitude 0.35-1 and a real closure (mouth < 0.08) at the end of each syllable. Two seeds never sync.
export function babble(t, seed = 1, k = 1) {
  if (k <= 0) return 0;
  const P = ev(t, seed, 2.3, 0.7, 11);
  const pause = 0.25 + 0.35 * hash(seed, P.i, 12);
  const end = P.t1 - pause;
  if (t >= end) return 0;
  const S = ev(t, seed + 7, 0.2, 0.7, 13);
  const x = (t - S.t0) / (S.t1 - S.t0);
  const amp = 0.35 + 0.65 * hash(seed, S.i, 14);
  const open = x < 0.72 ? Math.sin(Math.PI * x / 0.72) : 0;
  return k * amp * open * sstep(0, 0.05, t - P.t0) * sstep(0, 0.05, end - t);
}

// Per-character personality from its seed: all motion rates and amplitudes come from here, so two characters never move alike.
export function persona(seed) {
  const h = (k) => hash(seed, k, 9001);
  return {
    tempo: lerp(0.8, 1.25, h(1)),      // idle motion speed
    breathP: lerp(3.4, 4.6, h(2)),     // breath period (s)
    blinkP: lerp(2.6, 4.2, h(3)),      // mean blink interval (s)
    saccP: lerp(0.7, 1.6, h(4)),       // mean saccade interval (s)
    gest: lerp(0.7, 1.3, h(5)),        // gesture amplitude
    beatP: lerp(0.6, 1.1, h(6)),       // chatter beat period (s)
    tilt: (h(7) - 0.5) * 0.1,          // head-tilt bias (rad)
    stance: (h(8) - 0.5) * 0.07,       // leg splay (rad, about +-2 cm at the feet)
    hand: h(9) < 0.8 ? -1 : 1,         // favourite hand (-1 = right)
    shiftP: lerp(4.0, 8.0, h(10)),     // weight shift period (s)
    lookP: lerp(4.5, 7.5, h(11)),      // idle look-around period (s)
    ph: h(12) * TAU,                   // phase offset
    gaze: [(h(13) - 0.5) * 0.12, (h(14) - 0.5) * 0.08], // how far off-centre they look at someone
  };
}
