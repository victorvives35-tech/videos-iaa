// Lighting rigs for story sets: each preset returns a set `env` (see story.js applySet) with key/fill/ambient ratios,
// a camera-relative rim (and fill) so subjects separate from the background from every angle, fog for aerial
// perspective/haze, a per-set grade (lift/gamma/gain, contrast, split-toning), bloom threshold for practicals,
// soft or hard shadows and contact-shadow strength. Pass overrides as the argument; objects (grade, flicker) merge.
//
//   import * as RIG from '../rig.js';
//   sets: { street: { group, env: RIG.golden({ az: -120 }) }, room: { group, env: RIG.interior({ window: room.window, night: true }) } }
//   K.sky(root, RIG.golden().sky)         // matching sky colours
//
// Light directions: az (degrees, 0 = from the +z side, the usual camera side; 90 = from +x; 180 = from behind the set)
// and el (degrees above the horizon). A light entry is [colour, intensity, dir] where dir is a world vector, or
// 'cam' with an optional side (+1 right / -1 left) for a light placed relative to the camera every frame.

export const dir = (az, el, d = 60) => {
  const a = az * Math.PI / 180, e = el * Math.PI / 180;
  return [Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d];
};

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
export function merge(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b || {})) out[k] = isObj(v) && isObj(a[k]) ? merge(a[k], v) : v;
  return out;
}
// remove preset-only parameters before the env reaches story.js
const strip = (e) => { const o = { ...e }; for (const k of ['az', 'el', 'moon', 'practical', 'window', 'night', 'color', 'side', 'warmth']) delete o[k]; return o; };

// bright midday sun, blue sky, hard shadows
export function day(o = {}) {
  const az = o.az ?? 35, el = o.el ?? 52;
  return strip(merge({
    fog: ['#cfe0ee', 22, 210], hemi: ['#d8e8ff', '#7a6a4a', 0.78],
    sun: ['#fff1d8', 2.6, dir(az, el)], fill: ['#dfe8ff', 0.35, 'cam', -1], rim: ['#fff4e0', 0.9, 'cam', 1],
    exposure: 1.05, sat: 1.12, warm: 0.6, vig: 0.26, bloom: 0.3, bloomThreshold: 1.25,
    grade: { contrast: 1.06, lift: [0.0, 0.003, 0.012], gain: [1, 1, 1], split: { shadow: '#2c4a78', high: '#ffd8a0', amt: 0.08 } },
    shadowRadius: 1.5, shadowIntensity: 1, contact: 0.75,
    sky: { top: '#2f6fc8', mid: '#9cc6ec', hor: '#eaf2f4' },
  }, o));
}

// low warm sun from behind-left, long shadows, strong warm backlight rim, cool fill, teal/orange split
export function golden(o = {}) {
  const az = o.az ?? -135, el = o.el ?? 13;
  return strip(merge({
    fog: ['#f2bf8e', 14, 150], hemi: ['#ffd2a8', '#5a3a2a', 0.55],
    sun: ['#ffb066', 3.2, dir(az, el)], fill: ['#8fa8d8', 0.42, 'cam', -1], rim: ['#ffc070', 1.7, 'cam', 1],
    exposure: 1.08, sat: 1.15, warm: 1.35, vig: 0.34, bloom: 0.45, bloomThreshold: 1.1, bloomRadius: 0.6,
    grade: { contrast: 1.08, lift: [0.012, 0.004, 0.02], gamma: [1, 0.99, 0.97], gain: [1.03, 1.0, 0.95], split: { shadow: '#2a5a7a', high: '#ffb070', amt: 0.22 } },
    shadowRadius: 2, shadowIntensity: 0.92, contact: 0.85,
    sky: { top: '#3d5fa8', mid: '#e8a878', hor: '#ffd49a' },
  }, o));
}

// cloudy: soft, almost shadowless light, cooler, lower contrast; contact shadows do the grounding
export function overcast(o = {}) {
  const az = o.az ?? 20, el = o.el ?? 65;
  return strip(merge({
    fog: ['#c4ccd4', 10, 120], hemi: ['#e4ecf4', '#5a5a52', 1.25],
    sun: ['#eef2f6', 0.9, dir(az, el)], fill: ['#e8eef4', 0.25, 'cam', -1], rim: ['#ffffff', 0.5, 'cam', 1],
    exposure: 1.06, sat: 0.95, warm: -0.2, vig: 0.28, bloom: 0.2, bloomThreshold: 1.3,
    grade: { contrast: 1.0, lift: [0.01, 0.012, 0.016], split: { shadow: '#3a4a5a', high: '#e8e0d0', amt: 0.1 } },
    shadowRadius: 5, shadowIntensity: 0.45, contact: 1,
    sky: { top: '#8a96a4', mid: '#b4bcc6', hor: '#d4d8dc' },
  }, o));
}

// moonlight: a cool key from above, warm practical fill from the camera side, cool rim, blue lift, glowing practicals
export function night(o = {}) {
  const az = o.az ?? 140, el = o.el ?? 38, moon = o.moon ?? true, prac = o.practical ?? '#ffb060';
  return strip(merge({
    fog: ['#0b1224', 8, 70], bg: '#0b1224', hemi: ['#3a4a7a', '#0a0a14', 0.38],
    sun: ['#9ab8ff', moon ? 0.85 : 0.15, dir(az, el)], fill: [prac, 0.45, 'cam', -1], rim: ['#a8c8ff', 1.35, 'cam', 1],
    exposure: 1.12, sat: 0.96, warm: -0.8, vig: 0.48, bloom: 0.75, bloomThreshold: 0.95, bloomRadius: 0.55,
    grade: { contrast: 1.1, lift: [0.0, 0.01, 0.035], gamma: [1.0, 1.0, 1.04], gain: [0.96, 0.98, 1.04], split: { shadow: '#1e3a70', high: '#ffb070', amt: 0.3 } },
    shadowRadius: 2, shadowIntensity: 0.8, contact: 0.9,
    sky: { top: '#070b1e', mid: '#14204a', hor: '#2a3460' },
  }, o));
}

// interior: key through the window (real shadows: build the room with K.room, which casts from walls and ceiling),
// warm practicals, haze (close fog), cam-relative fill and rim. o.window = room.window ({ sunDir }) aims the key.
// o.night = true: moonlight through the window and the practicals carry the scene.
export function interior(o = {}) {
  const n = !!o.night, w = o.window || {};
  const key = w.sunDir || dir(o.az ?? -70, o.el ?? 32);
  return strip(merge({
    fog: n ? ['#1a1626', 6, 34] : ['#d8c4a8', 7, 40], bg: n ? '#120e1a' : '#3a2e26',
    hemi: n ? ['#5a5a8a', '#1a1414', 0.42] : ['#ffeedd', '#5a4434', 0.6],
    sun: n ? ['#a8c0ff', 1.5, key] : ['#fff0d8', 2.6, key],
    fill: [o.practical || '#ffc080', n ? 0.55 : 0.32, 'cam', -1], rim: n ? ['#9ab8ff', 1.0, 'cam', 1] : ['#ffe8c8', 0.8, 'cam', 1],
    exposure: n ? 1.14 : 1.08, sat: 1.08, warm: n ? -0.35 : 0.65, vig: n ? 0.5 : 0.38, bloom: n ? 0.7 : 0.5, bloomThreshold: n ? 0.95 : 1.1,
    grade: n ? { contrast: 1.1, lift: [0.004, 0.008, 0.03], gain: [1.0, 0.98, 1.02], split: { shadow: '#24386a', high: '#ffb878', amt: 0.28 } }
      : { contrast: 1.08, lift: [0.012, 0.006, 0.0], gain: [1.02, 1.0, 0.97], split: { shadow: '#3a4a6a', high: '#ffcc90', amt: 0.14 } },
    shadowRadius: 2.5, shadowIntensity: n ? 0.85 : 0.9, shadowSize: 10, contact: 0.95,
  }, o));
}

// tension: low key, hard light, desaturated, high contrast, cold shadows, heavy vignette
export function tension(o = {}) {
  const az = o.az ?? 80, el = o.el ?? 24;
  return strip(merge({
    fog: ['#1c2228', 8, 60], bg: '#141a20', hemi: ['#6a7a8a', '#141414', 0.35],
    sun: ['#f0e8d8', 2.4, dir(az, el)], fill: ['#8a9aaa', 0.12, 'cam', -1], rim: ['#cfe0ff', 1.3, 'cam', 1],
    exposure: 1.05, sat: 0.82, warm: -0.25, vig: 0.58, bloom: 0.25, bloomThreshold: 1.2,
    grade: { contrast: 1.18, lift: [0.0, 0.006, 0.014], gamma: [1.0, 1.0, 1.02], split: { shadow: '#1a3a4a', high: '#e0c090', amt: 0.2 } },
    shadowRadius: 1, shadowIntensity: 1, contact: 1,
  }, o));
}

// screen glow (cinema, TV, monitors): the key comes from the screen side of the camera and flickers; warm rim
// from the projector or a lamp behind; dark room, strong bloom on the screen. o.color = screen colour, o.side = which
// side of the camera the screen is on (+1 right / -1 left).
export function screenGlow(o = {}) {
  const col = o.color || '#9ac8ff', side = o.side ?? 1;
  return strip(merge({
    fog: ['#0e0c16', 6, 40], bg: '#0e0c16', hemi: ['#4a4a6a', '#100c10', 0.3],
    sun: [col, 1.3, 'cam', side, 'key'], fill: ['#6a7aa8', 0.2, 'cam', -side], rim: ['#ffc890', 1.2, 'cam', -side],
    exposure: 1.14, sat: 1.05, warm: -0.4, vig: 0.5, bloom: 0.85, bloomThreshold: 0.9, bloomRadius: 0.6,
    grade: { contrast: 1.12, lift: [0.0, 0.008, 0.03], split: { shadow: '#1a2a5a', high: '#ffd0a0', amt: 0.25 } },
    flicker: { sun: { amt: 0.22, hz: 7, seed: 3 } },
    shadows: false, contact: 0.9,
  }, o));
}

export const presets = { day, golden, overcast, night, interior, tension, screenGlow };
export const rig = (name, o) => (presets[name] || day)(o);
