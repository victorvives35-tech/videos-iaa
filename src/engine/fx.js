// Effects. Every effect is a pure function of time: fx = name(opts); scene.add(fx.root) (or opts.parent); fx.update(t)
// with t = seconds since the effect's own start. t < 0 → nothing visible. See docs/api/fx.md.
import { THREE, W, H, toon, mesh, group, geo, clamp, lerp, ease, hash, noise1, V3, canvasTex, glow, Hose, track } from './core.js';
import { FONT } from './overlay.js';
import { C, css } from './palette.js';

const PI = Math.PI, TAU = PI * 2;
const rnd = (i, k = 0, seed = 0) => hash(i * 13.13 + k * 7.77 + seed * 101.3 + 1);
const rr = (i, k, seed, a, b) => lerp(a, b, rnd(i, k, seed));

function make(o, update) {
  const root = group({ pos: o.pos, rot: o.rot, scale: o.scale, parent: o.parent });
  const fx = { root, update: null };
  const fn = update(root, fx);
  fx.update = (t) => { root.visible = t >= 0; if (t >= 0) fn(t); return fx; };
  fx.update(-1);
  return fx;
}

// ───────── instanced particles ─────────
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V3(), _s = V3();
function inst(g, color, n, parent, o = {}) {
  const me = new THREE.InstancedMesh(g, toon(color, { rim: 0.2, side: THREE.DoubleSide, ...o.mat }), Math.max(1, n));
  me.frustumCulled = false; if (o.cast) me.layers.enable(1); parent.add(me); track(me);
  return {
    mesh: me,
    set(i, x, y, z, s = 1, rx = 0, ry = 0, rz = 0) {
      if (Array.isArray(s)) _s.set(...s); else _s.setScalar(Math.max(1e-5, s));
      me.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s));
    },
    done() { me.instanceMatrix.needsUpdate = true; },
  };
}

// ───────── sprite textures (drawn, no emoji font) ─────────
const _tex = new Map();
function sprTex(key, draw, s = 128) {
  // canvasTex textures are disposed per shot but re-upload themselves if reused, so caching is safe
  if (!_tex.has(key)) _tex.set(key, canvasTex(s, s, (c) => { c.clearRect(0, 0, s, s); c.lineJoin = c.lineCap = 'round'; draw(c, s); }).tex);
  return _tex.get(key);
}
function sprite(map, size, parent, o = {}) {
  const m = track(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, color: o.color ?? 0xffffff, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, depthTest: o.depthTest ?? true }));
  const sp = new THREE.Sprite(m); sp.scale.setScalar(size); parent.add(sp); return sp;
}
function put(sp, x, y, z, size, alpha = 1, rot = 0) {
  sp.position.set(x, y, z); sp.scale.setScalar(Math.max(1e-4, size)); sp.material.opacity = clamp(alpha); sp.material.rotation = rot; sp.visible = alpha > 0.003 && size > 1e-3;
}
const OUT = 'rgba(29,20,32,0.85)';
function outlined(c, s, fill, lw = 0.07) { c.strokeStyle = OUT; c.lineWidth = s * lw; c.stroke(); c.fillStyle = fill; c.fill(); }
function heartPath(c, s) {
  c.beginPath(); c.moveTo(s * 0.5, s * 0.86);
  c.bezierCurveTo(s * 0.05, s * 0.55, s * 0.04, s * 0.14, s * 0.3, s * 0.14); c.bezierCurveTo(s * 0.43, s * 0.14, s * 0.5, s * 0.25, s * 0.5, s * 0.31);
  c.bezierCurveTo(s * 0.5, s * 0.25, s * 0.57, s * 0.14, s * 0.7, s * 0.14); c.bezierCurveTo(s * 0.96, s * 0.14, s * 0.95, s * 0.55, s * 0.5, s * 0.86); c.closePath();
}
function starPath(c, s, n, r0, r1) {
  c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * PI / n - PI / 2, r = s * (i % 2 ? r1 : r0); c[i ? 'lineTo' : 'moveTo'](s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r); } c.closePath();
}
function dropPath(c, s) { c.beginPath(); c.moveTo(s * 0.5, s * 0.08); c.bezierCurveTo(s * 0.62, s * 0.36, s * 0.8, s * 0.48, s * 0.8, s * 0.65); c.arc(s * 0.5, s * 0.65, s * 0.3, 0, PI); c.bezierCurveTo(s * 0.2, s * 0.48, s * 0.38, s * 0.36, s * 0.5, s * 0.08); c.closePath(); }
const textSpr = (txt, col, px = 0.78) => sprTex(`t${txt}${col}`, (c, s) => {
  c.font = `900 ${s * px / Math.max(1, txt.length * 0.62)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.strokeStyle = OUT; c.lineWidth = s * 0.13; c.strokeText(txt, s / 2, s * 0.54); c.fillStyle = col; c.fillText(txt, s / 2, s * 0.54);
}, 256);
const softTex = () => sprTex('soft', (c, s) => { const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.6, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, s, s); });

// ───────── bursts ─────────
/** shared ballistic burst with drag, settles on floor */
function ballistic(i, t, o, seed) {
  const k = o.drag, a = rnd(i, 1, seed) * TAU, r = o.spread * Math.sqrt(rnd(i, 2, seed));
  const vx = Math.cos(a) * r, vz = Math.sin(a) * r * 0.7, vy = o.up * (0.45 + 0.55 * rnd(i, 3, seed));
  const vf = o.fall * (0.7 + 0.6 * rnd(i, 4, seed));
  const yAt = (u) => { const d = (1 - Math.exp(-k * u)) / k; return vy * d - vf * (u - d); };
  let u = t;
  if (yAt(t) < o.floor && t > 0.2) { let a0 = 0.2, b = t; for (let j = 0; j < 14; j++) { const m = (a0 + b) / 2; if (yAt(m) < o.floor) b = m; else a0 = m; } u = b; }
  const d = (1 - Math.exp(-k * u)) / k;
  return [vx * d, Math.max(o.floor, yAt(u)), vz * d, u, u < t];
}
function burst(o, geom, colors, mat, size) {
  const n = o.n, seed = o.seed ?? 0;
  return make(o, (root) => {
    const sets = colors.map((c) => inst(geom, c, Math.ceil(n / colors.length), root, { mat }));
    return (t) => {
      for (let i = 0; i < n; i++) {
        const s = sets[i % colors.length], j = Math.floor(i / colors.length);
        const [x, y, z, u, landed] = ballistic(i, t, o, seed);
        const sway = landed ? 0 : Math.min(1, u) * 0.07;
        const spin = u * (4 + 6 * rnd(i, 5, seed));
        s.set(j, x + Math.sin(u * 5 + i) * sway, y + 0.004 + rnd(i, 9) * 0.004, z + Math.cos(u * 4 + i) * sway, size * (0.8 + 0.4 * rnd(i, 8)),
          landed ? -PI / 2 : spin + i, landed ? 0 : spin * 0.6, landed ? rnd(i, 6) * TAU : i);
      }
      sets.forEach((s) => s.done());
    };
  });
}
export function confetti(o = {}) {
  o = { n: 120, area: 1.2, up: 3.5, fall: 0.8, drag: 2.2, colors: [C.coral, C.yellow, C.mint, C.periwinkle, C.pink], ...o };
  o.spread = o.area * 2.2; o.floor = o.floor ?? -(o.pos?.[1] ?? 0);
  return burst(o, geo.plane(0.06, 0.035), o.colors, { rim: 0, shade: 0.4 }, 1);
}
export function paperFlurry(o = {}) {
  o = { n: 30, area: 1, up: 3, fall: 0.6, drag: 2.4, ...o };
  o.spread = o.area * 2.2; o.floor = o.floor ?? -(o.pos?.[1] ?? 0);
  return burst(o, geo.plane(0.17, 0.23), [C.white, C.paper, 0xdfe8ff], { rim: 0, shade: 0.6 }, 1);
}
export function coinBurst(o = {}) {
  o = { n: 30, spread: 1.6, up: 4.5, fall: 3, drag: 1.2, size: 1, ...o };
  o.floor = o.floor ?? -(o.pos?.[1] ?? 0);
  return burst(o, geo.cyl(0.07, 0.07, 0.018, 14), [C.gold, C.yellow], { spec: 0.6 }, o.size);
}

/** cartoon dust / smoke poof: expands fast and shrinks away (≈0.8 s) */
export function puff(o = {}) {
  o = { n: 12, color: 0xf4efe8, r: 0.5, dur: 0.8, ...o };
  return make(o, (root) => {
    const s = inst(geo.sphere(1, 12, 9), o.color, o.n, root, { mat: { rim: 0.1, shade: 0.45 } });
    return (t) => {
      const u = clamp(t / o.dur); root.visible = u < 1;
      for (let i = 0; i < o.n; i++) {
        const a = i / o.n * TAU + rnd(i, 1) * 0.5, d = o.r * ease.outCubic(u) * (0.75 + 0.5 * rnd(i, 2));
        s.set(i, Math.cos(a) * d, o.r * 0.1 + Math.abs(Math.sin(a * 2 + i)) * d * 0.45, Math.sin(a) * d * 0.7,
          o.r * 0.34 * (0.7 + 0.6 * rnd(i, 3)) * ease.outBack(clamp(u * 5)) * (1 - ease.inCubic(u)));
      }
      s.done();
    };
  });
}

/** continuous rising puffs (loop). dur limits emission time */
export function smoke(o = {}) {
  o = { rate: 7, color: 0xa9a5b5, life: 1.8, rise: 0.5, size: 0.18, opacity: 0.85, drift: 0.1, dur: 1e9, ...o };
  const n = Math.min(50, Math.ceil(o.rate * o.life) + 1);
  return make(o, (root) => {
    const sp = Array.from({ length: n }, () => sprite(softTex(), 0.1, root, { color: o.color }));
    return (t) => {
      const last = Math.floor(Math.min(t, o.dur) * o.rate);
      sp.forEach((s, k) => {
        const id = last - k, age = t - id / o.rate, u = age / o.life;
        if (id < 0 || u >= 1) { s.visible = false; return; }
        put(s, noise1(age * 1.6 + id * 3.1, 2) * o.drift * u * 2 + (rnd(id, 1) - 0.5) * o.size * 0.4, age * o.rise, (rnd(id, 2) - 0.5) * o.size * 0.4,
          o.size * (0.5 + 1.6 * u), o.opacity * clamp(u * 6) * (1 - u));
      });
    };
  });
}
export const steam = (o = {}) => smoke({ rate: 5, color: 0xffffff, life: 1.4, rise: 0.22, size: 0.08, opacity: 0.55, drift: 0.05, ...o });

export function fire(o = {}) {
  o = { size: 0.4, ...o };
  return make(o, (root) => {
    const flame = geo.lathe([[0, 0], [0.34, 0.08], [0.42, 0.28], [0.3, 0.55], [0.12, 0.8], [0, 1]], 14);
    const L = [[0xe8453c, 1, 0], [C.orange, 0.78, 0.1], [C.yellow, 0.5, 0.2]];
    const F = [];
    for (let i = 0; i < 7; i++) {
      const [col, sc, fwd] = L[i < 3 ? 0 : i < 5 ? 1 : 2];
      F.push({ m: mesh(flame, toon(col, { flat: 1, rim: 0 }), { parent: root, cast: false }), x: (i < 3 ? i - 1 : (i % 2 ? -0.3 : 0.3) * (i > 5 ? 0.3 : 1)) * 0.38, z: fwd * 2, sc: sc * (i === 1 ? 1.2 : 1), i });
    }
    const g = glow(C.orange, o.size * 4, 0.45, { parent: root, pos: [0, o.size * 0.5, 0.1] });
    return (t) => {
      const grow = clamp(t / 0.3), s = o.size * grow;
      for (const f of F) {
        const h = 1 + 0.28 * noise1(t * 7 + f.i * 5, 3);
        f.m.position.set(f.x * s, 0, f.z * s); f.m.scale.set(s * f.sc * 0.9, s * f.sc * h * 1.2, s * f.sc * 0.7); f.m.rotation.z = noise1(t * 5 + f.i, 9) * 0.18 - f.x * 0.5;
      }
      g.material.opacity = 0.4 * grow * (1 + 0.15 * noise1(t * 9, 1));
    };
  });
}

// ───────── weather ─────────
export function rain(o = {}) {
  o = { area: [4, 3], n: 220, height: 3.2, speed: 6, color: 0xbfe3ff, ...o };
  const [w, d] = Array.isArray(o.area) ? o.area : [o.area, o.area];
  return make(o, (root) => {
    const drops = inst(geo.box(0.008, 0.16, 0.008), o.color, o.n, root, { mat: { flat: 1, opacity: 0.7, transparent: true } });
    const ns = Math.min(60, Math.ceil(o.n / 4));
    const spl = inst(geo.torus(1, 0.1, 4, 14), 0xe6f4ff, ns, root, { mat: { flat: 1, opacity: 0.7, transparent: true } });
    const T = o.height / o.speed;
    return (t) => {
      for (let i = 0; i < o.n; i++) {
        const u = (t / T + rnd(i, 1)) % 1;
        drops.set(i, (rnd(i, 2) - 0.5) * w, o.height * (1 - u), (rnd(i, 3) - 0.5) * d, rnd(i, 1) * o.height <= t * o.speed + 0.01 ? 1 : 0);
      }
      for (let i = 0; i < ns; i++) {
        const v = t * 3 + rnd(i, 4), c = Math.floor(v), u = v - c, id = i + c * 61;
        spl.set(i, (rnd(id, 5) - 0.5) * w, 0.006, (rnd(id, 6) - 0.5) * d, t < T ? 0 : 0.07 * u * (1 - u * u), PI / 2);
      }
      drops.done(); spl.done();
    };
  });
}
export function snow(o = {}) {
  o = { area: [4, 3], n: 180, height: 3, speed: 0.45, color: 0xffffff, ...o };
  const [w, d] = Array.isArray(o.area) ? o.area : [o.area, o.area];
  return make(o, (root) => {
    const s = inst(geo.sphere(1, 7, 5), o.color, o.n, root, { mat: { flat: 0.8 } });
    return (t) => {
      for (let i = 0; i < o.n; i++) {
        const u = (t * o.speed / o.height + rnd(i, 1)) % 1;
        s.set(i, (rnd(i, 2) - 0.5) * w + noise1(t * 0.7 + i, 4) * 0.12, o.height * (1 - u), (rnd(i, 3) - 0.5) * d, 0.012 + 0.014 * rnd(i, 4));
      }
      s.done();
    };
  });
}
export function dustMotes(o = {}) {
  o = { n: 40, area: [2, 1.6, 1.2], color: 0xffe9b0, ...o };
  return make(o, (root) => {
    const sp = Array.from({ length: o.n }, () => sprite(softTex(), 0.02, root, { color: o.color, add: true }));
    return (t) => sp.forEach((s, i) => put(s, (rnd(i, 1) - 0.5) * o.area[0] + noise1(t * 0.25 + i, 1) * 0.2, (rnd(i, 2) - 0.5) * o.area[1] + noise1(t * 0.2 + i, 2) * 0.2,
      (rnd(i, 3) - 0.5) * o.area[2], 0.015 + 0.025 * rnd(i, 4), clamp(t * 2) * (0.45 + 0.35 * Math.sin(t * 1.7 + i * 2))));
  });
}

// ───────── symbol particles ─────────
export function sparkles(o = {}) {
  o = { n: 10, r: 0.5, color: 0xfff1a8, size: 0.14, dur: 1e9, ...o };
  return make(o, (root) => {
    const tex = sprTex('spark', (c, s) => { c.beginPath(); c.moveTo(s / 2, 2); for (const [x, y] of [[s - 2, s / 2], [s / 2, s - 2], [2, s / 2], [s / 2, 2]]) c.quadraticCurveTo(s / 2, s / 2, x, y); c.fillStyle = '#fff'; c.fill(); });
    const sp = Array.from({ length: o.n }, () => sprite(tex, 0.1, root, { color: o.color }));
    return (t) => {
      root.visible = t < o.dur;
      sp.forEach((s, i) => {
        const v = t * 1.1 + rnd(i, 1), c = Math.floor(v), u = v - c, id = i + c * 37;
        const a = rnd(id, 2) * TAU, r = o.r * (0.45 + 0.55 * rnd(id, 3));
        put(s, Math.cos(a) * r, Math.sin(a) * r, (rnd(id, 4) - 0.5) * o.r * 0.6, o.size * (0.5 + rnd(id, 5)) * Math.sin(PI * u), 1, u * 0.8);
      });
    };
  });
}
export function hearts(o = {}) {
  o = { n: 8, color: '#ff5f8f', size: 0.18, rise: 0.45, spread: 0.3, dur: 1e9, ...o };
  return make(o, (root) => {
    const tex = sprTex('heart' + o.color, (c, s) => { heartPath(c, s); outlined(c, s, o.color); });
    const sp = Array.from({ length: o.n }, () => sprite(tex, 0.1, root));
    const life = 1.6;
    return (t) => sp.forEach((s, i) => {
      const age = t - i * life / o.n, c = Math.floor(age / life), u = age / life - c;
      if (age < 0 || c * life + i * life / o.n > o.dur) { s.visible = false; return; }
      put(s, (rnd(i + c * 17, 1) - 0.5) * o.spread * 2 + Math.sin(age * 4 + i) * 0.04, u * life * o.rise, rnd(i, 2) * 0.05, o.size * ease.outBack(clamp(u * 5)) * (0.7 + 0.5 * rnd(i + c, 3)), (1 - u) * 3, Math.sin(age * 3 + i) * 0.2);
    });
  });
}
export function musicNotes(o = {}) {
  o = { n: 7, sour: false, size: 0.2, rise: 0.35, spread: 0.5, dur: 1e9, ...o };
  return make(o, (root) => {
    const cols = o.sour ? ['#a9c24a', '#b5722f', '#8f6bb0'] : ['#63f5e1', '#ffd166', '#ff8fb3'];
    const texs = cols.map((col, k) => sprTex(`note${col}${k}`, (c, s) => {
      const two = k === 1; c.strokeStyle = OUT; c.fillStyle = col;
      const path = (lw, style) => { c.strokeStyle = style; c.lineWidth = lw; c.beginPath(); if (two) { c.moveTo(s * 0.36, s * 0.72); c.lineTo(s * 0.36, s * 0.22); c.lineTo(s * 0.78, s * 0.14); c.lineTo(s * 0.78, s * 0.64); } else { c.moveTo(s * 0.55, s * 0.72); c.lineTo(s * 0.55, s * 0.14); c.quadraticCurveTo(s * 0.62, s * 0.34, s * 0.82, s * 0.44); } c.stroke(); };
      const head = (x, y, grow) => { c.beginPath(); c.ellipse(s * x, s * y, s * (0.14 + grow), s * (0.11 + grow), -0.4, 0, TAU); c.fill(); };
      const heads = two ? [[0.25, 0.73], [0.67, 0.65]] : [[0.44, 0.73]];
      path(s * 0.17, OUT); c.fillStyle = OUT; heads.forEach((h) => head(h[0], h[1], 0.045)); path(s * 0.08, col); c.fillStyle = col; heads.forEach((h) => head(h[0], h[1], 0));
    }));
    const sp = Array.from({ length: o.n }, (_, i) => sprite(texs[i % 3], 0.1, root));
    const life = 2;
    return (t) => sp.forEach((s, i) => {
      const age = t - i * life / o.n, c = Math.floor(age / life), u = age / life - c;
      if (age < 0 || c * life + i * life / o.n > o.dur) { s.visible = false; return; }
      const wob = o.sour ? Math.sin(age * 11 + i) : Math.sin(age * 3 + i) * 0.4;
      put(s, (i % 2 ? 1 : -1) * (0.08 + u * o.spread * (0.5 + rnd(i + c, 1))) + wob * 0.05, u * life * o.rise + (o.sour ? -u * u * 0.35 : 0), rnd(i, 2) * 0.06,
        o.size * ease.outBack(clamp(u * 6)), (1 - u) * 3, wob * (o.sour ? 0.6 : 0.3));
    });
  });
}
export function zzz(o = {}) {
  o = { n: 3, size: 0.26, color: '#ffffff', dur: 1e9, ...o };
  return make(o, (root) => {
    const sp = Array.from({ length: o.n }, () => sprite(textSpr('z', o.color, 0.6), 0.1, root));
    return (t) => sp.forEach((s, i) => {
      const age = t - i * 0.6, u = (age / (o.n * 0.6)) % 1;
      if (age < 0 || t > o.dur) { s.visible = false; return; }
      put(s, u * 0.45 + Math.sin(u * 7) * 0.04, u * 0.6, 0, o.size * (0.45 + u * 0.8), Math.min(u * 6, (1 - u) * 3), -0.2);
    });
  });
}
/** dizzy stars orbiting a head; place at the top of the head, r ≈ head radius */
export function stars(o = {}) {
  o = { n: 5, r: 0.38, size: 0.14, speed: 0.7, color: '#ffd166', dur: 1e9, ...o };
  return make(o, (root) => {
    const tex = sprTex('star' + o.color, (c, s) => { starPath(c, s, 5, 0.47, 0.22); outlined(c, s, o.color); });
    const sp = Array.from({ length: o.n }, () => sprite(tex, 0.1, root));
    return (t) => { root.visible = t < o.dur; sp.forEach((s, i) => { const a = i / o.n * TAU + t * o.speed * TAU; put(s, Math.cos(a) * o.r, Math.sin(a) * o.r * 0.22, Math.sin(a) * o.r, o.size * (1 + 0.15 * Math.sin(a)) * ease.outBack(clamp(t * 4)), 1, a); }); };
  });
}
const DROP = () => sprTex('drop', (c, s) => { dropPath(c, s); outlined(c, s, '#9fdcff', 0.06); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(s * 0.38, s * 0.62, s * 0.06, s * 0.1, 0.4, 0, TAU); c.fill(); });
/** nervous sweat drops flying off both sides of a head. Place at head centre */
export function sweat(o = {}) {
  o = { n: 6, r: 0.42, size: 0.13, dur: 1e9, ...o };
  return make(o, (root) => {
    const sp = Array.from({ length: o.n }, () => sprite(DROP(), 0.1, root));
    return (t) => sp.forEach((s, i) => {
      const age = t - i * 0.7 / o.n, c = Math.floor(age / 0.7), u = age / 0.7 - c;
      if (age < 0 || t > o.dur) { s.visible = false; return; }
      const sd = i % 2 ? 1 : -1, a = 0.25 + rnd(i + c * 9, 1) * 0.8, d = o.r + u * 0.28;
      put(s, sd * Math.cos(a) * d, Math.sin(a) * d - u * u * 0.22, 0.2, o.size * ease.outBack(clamp(u * 5)), (1 - u) * 3, sd * (PI / 2 - a) * -1 + sd * u);
    });
  });
}
/** cartoon crying fountains. Place between the eyes; eyes = half distance */
export function tears(o = {}) {
  o = { n: 28, eyes: 0.17, size: 0.085, power: 1.1, dur: 1e9, ...o };
  return make(o, (root) => {
    const sp = Array.from({ length: o.n }, () => sprite(DROP(), 0.05, root));
    const life = 0.8;
    return (t) => sp.forEach((s, i) => {
      const sd = i % 2 ? 1 : -1, age = t - Math.floor(i / 2) * life / (o.n / 2), u = (age % life) / life, a = u * life;
      if (age < 0 || age - a > o.dur) { s.visible = false; return; }
      const vx = o.power * 0.7, vy = o.power * 1.2, g = 4.2;
      put(s, sd * (o.eyes + vx * a), vy * a - g * a * a, 0.06, o.size * (0.8 + 0.3 * rnd(i, 1)), (1 - u) * 4, Math.atan2(vy - 2 * g * a, sd * vx) + PI / 2);
    });
  });
}
/** big pop-up mark above a head */
export function exclaim(o = {}) {
  o = { text: '!', size: 0.45, color: '#ffd166', dur: 1e9, ...o };
  return make(o, (root) => {
    const s = sprite(textSpr(o.text, o.color, 0.92), 0.1, root);
    return (t) => put(s, 0, 0.06 * ease.outBack(clamp(t / 0.3)) + Math.sin(t * 5) * 0.008, 0, o.size * ease.outBack(clamp(t / 0.3)) * (1 - clamp((t - o.dur) / 0.15)), 1, Math.sin(t * 22) * 0.22 * Math.exp(-t * 4));
  });
}
export function bubbles(o = {}) {
  o = { n: 22, area: 0.5, rise: 0.4, size: 0.1, height: 1.2, ...o };
  return make(o, (root) => {
    const tex = sprTex('bubble', (c, s) => { c.beginPath(); c.arc(s / 2, s / 2, s * 0.44, 0, TAU); c.fillStyle = 'rgba(190,235,255,0.28)'; c.fill(); c.lineWidth = s * 0.05; c.strokeStyle = 'rgba(255,255,255,0.95)'; c.stroke(); c.beginPath(); c.arc(s / 2, s / 2, s * 0.3, PI * 1.05, PI * 1.45); c.lineWidth = s * 0.08; c.stroke(); });
    const sp = Array.from({ length: o.n }, () => sprite(tex, 0.1, root));
    return (t) => sp.forEach((s, i) => {
      const life = o.height / o.rise, age = t - rnd(i, 1) * life, u = (age / life) % 1;
      if (age < 0) { s.visible = false; return; }
      put(s, (rnd(i, 2) - 0.5) * o.area * 2 + Math.sin(t * 2 + i) * 0.04, u * o.height, (rnd(i, 3) - 0.5) * o.area, o.size * (0.4 + rnd(i, 4)), Math.min(u * 8, (1 - u) * 6));
    });
  });
}

// ───────── light / energy ─────────
/** expanding shockwave ring on the floor */
export function ring(o = {}) {
  o = { color: C.mint, r: 1.5, dur: 0.7, repeat: false, ...o };
  return make(o, (root) => {
    const m = mesh(geo.torus(1, 0.05, 6, 64), toon(o.color, { flat: 1, rim: 0, transparent: true }), { parent: root, rot: [PI / 2, 0, 0] });
    return (t) => {
      const u = o.repeat ? (t / o.dur) % 1 : clamp(t / o.dur); m.visible = u < 1;
      const r = 0.05 + o.r * ease.outCubic(u); m.scale.set(r, r, (1 - u) * r ** -1 * 0.9 + 0.05); m.material.uniforms.uOpacity.value = 1 - u * u;
    };
  });
}
/** slowly turning god-ray fan; place just behind the hero object */
export function lightRays(o = {}) {
  o = { color: 0xfff1b8, size: 3, rays: 14, opacity: 0.55, speed: 0.12, ...o };
  return make(o, (root) => {
    const tex = sprTex('rays' + o.rays, (c, s) => {
      const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; for (let i = 0; i < o.rays; i++) { const a = i / o.rays * TAU, w = PI / o.rays * (i % 2 ? 0.45 : 0.75); c.beginPath(); c.moveTo(s / 2, s / 2); c.arc(s / 2, s / 2, s / 2, a - w, a + w); c.fill(); }
    }, 512);
    const s = sprite(tex, 1, root, { color: o.color, add: true });
    const core = sprite(softTex(), 1, root, { color: o.color, add: true });
    return (t) => { const a = clamp(t / 0.5); put(s, 0, 0, 0, o.size * (0.6 + 0.4 * ease.outBack(a)), o.opacity * a, t * o.speed); put(core, 0, 0, 0, o.size * 0.45, o.opacity * a * 0.8); };
  });
}
/** visible volumetric spotlight cone from `height` down to the root (floor) */
export function spotCone(o = {}) {
  o = { color: 0xfff3c4, height: 3, r: 0.8, opacity: 0.2, ...o };
  return make(o, (root) => {
    const map = canvasTex(8, 128, (c) => { c.clearRect(0, 0, 8, 128); const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0.15)'); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }).tex;
    const mat = toon(o.color, { flat: 1, rim: 0, map, transparent: true, opacity: o.opacity, side: THREE.DoubleSide });
    mesh(geo.cyl(o.r * 0.18, o.r, o.height, 32, true), mat, { parent: root, pos: [0, o.height / 2, 0] });
    const d = mesh(geo.circle(o.r), toon(o.color, { flat: 1, rim: 0, transparent: true, opacity: o.opacity * 1.4 }), { parent: root, pos: [0, 0.008, 0], rot: [-PI / 2, 0, 0] });
    return (t) => { const a = clamp(t / 0.15); mat.uniforms.uOpacity.value = o.opacity * a; d.material.uniforms.uOpacity.value = o.opacity * 1.4 * a; };
  });
}
export function glowPulse(o = {}) {
  o = { color: C.mint, size: 1, opacity: 0.6, freq: 1, ...o };
  return make(o, (root) => {
    const s = glow(o.color, o.size, o.opacity, { parent: root });
    return (t) => { const k = 0.5 - 0.5 * Math.cos(t * o.freq * TAU); s.scale.setScalar(o.size * (0.85 + 0.3 * k)); s.material.opacity = o.opacity * (0.55 + 0.45 * k) * clamp(t / 0.2); };
  });
}
function arcPoint(out, a, b, arc, u) { return out.set(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + arc * 4 * u * (1 - u), lerp(a.z, b.z, u)); }
const asV = (p, v) => (p.isVector3 ? v.copy(p) : v.set(...p));
/** laser / data link with travelling pulses; points are in the parent's space. set(from,to) each frame if they move */
export function beam(o = {}) {
  o = { from: [-1, 1, 0], to: [1, 1, 0], color: C.mint, r: 0.012, arc: 0, pulses: 4, speed: 1.2, ...o };
  const A = asV(o.from, V3()), B = asV(o.to, V3()), M = V3(), head = V3();
  return make(o, (root, fx) => {
    const core = new Hose(o.r, toon(o.color, { flat: 1, rim: 0 }), { segs: 24, radial: 8 });
    const halo = new Hose(o.r * 3, toon(o.color, { flat: 1, rim: 0, transparent: true, opacity: 0.25 }), { segs: 24, radial: 8 });
    for (const h of [core, halo]) { h.mesh.layers.disable(1); root.add(h.mesh); }
    const dots = Array.from({ length: o.pulses }, () => glow(o.color, o.r * 16, 0.95, { parent: root }));
    fx.set = (from, to) => { asV(from, A); asV(to, B); return fx; };
    return (t) => {
      const grow = ease.out(clamp(t / 0.25));
      head.copy(A).lerp(B, grow); M.copy(A).add(head).multiplyScalar(0.5); M.y += o.arc * 2 * grow;
      core.set(A, M, head); halo.set(A, M, head);
      dots.forEach((d, i) => { const u = (t * o.speed + i / o.pulses) % 1; arcPoint(d.position, A, B, o.arc, u); d.visible = u < grow; });
    };
  });
}
/** little mint messages flying along an arc from → to ("my ai is emailing your ai") */
export function dataStream(o = {}) {
  o = { from: [-1.5, 1, 0], to: [1.5, 1, 0], n: 12, arc: 0.8, speed: 0.55, size: 0.14, color: '#63f5e1', dur: 1e9, ...o };
  const A = asV(o.from, V3()), B = asV(o.to, V3());
  return make(o, (root, fx) => {
    const env = sprTex('env' + o.color, (c, s) => { c.beginPath(); c.roundRect(s * 0.06, s * 0.2, s * 0.88, s * 0.6, s * 0.1); outlined(c, s, o.color, 0.06); c.beginPath(); c.moveTo(s * 0.12, s * 0.27); c.lineTo(s / 2, s * 0.55); c.lineTo(s * 0.88, s * 0.27); c.strokeStyle = '#141a33'; c.lineWidth = s * 0.07; c.stroke(); });
    const sq = sprTex('sq' + o.color, (c, s) => { c.beginPath(); c.roundRect(s * 0.2, s * 0.2, s * 0.6, s * 0.6, s * 0.14); outlined(c, s, o.color, 0.06); });
    const sp = Array.from({ length: o.n }, (_, i) => sprite(i % 2 ? sq : env, 0.1, root));
    fx.set = (from, to) => { asV(from, A); asV(to, B); return fx; };
    return (t) => sp.forEach((s, i) => {
      const age = t * o.speed - i / o.n, u = age % 1;
      if (age < 0 || (age - u) / o.speed > o.dur) { s.visible = false; return; }
      arcPoint(s.position, A, B, o.arc, u);
      put(s, s.position.x, s.position.y + Math.sin(u * 20 + i) * 0.025, s.position.z, o.size * (i % 2 ? 0.6 : 1) * clamp(Math.min(u, 1 - u) * 8), 1, Math.sin(t * 6 + i) * 0.2);
    });
  });
}
/** concentric arcs pulsing upward/outward from a device (faces +Z) */
export function wifiWaves(o = {}) {
  o = { color: C.mint, r: 0.5, n: 3, speed: 1, ...o };
  return make(o, (root) => {
    const arcs = Array.from({ length: o.n }, () => mesh(geo.torus(1, 0.07, 6, 30, PI * 0.5), toon(o.color, { flat: 1, rim: 0, transparent: true }), { parent: root, rot: [0, 0, PI * 0.25] }));
    return (t) => arcs.forEach((m, i) => { const v = t * o.speed - i / o.n, u = v % 1; m.visible = v > 0; m.scale.setScalar(o.r * (0.2 + 0.8 * u)); m.material.uniforms.uOpacity.value = Math.min(1, (1 - u) * 2); });
  });
}
/** electric crackle at a plug socket */
export function plugSpark(o = {}) {
  o = { size: 0.3, dur: 0.6, color: 0xfff1a8, ...o };
  return make(o, (root) => {
    const tex = sprTex('zap', (c, s) => { starPath(c, s, 8, 0.48, 0.14); c.fillStyle = '#fff'; c.fill(); });
    const sp = sprite(tex, 0.1, root, { color: o.color, add: true });
    const bits = inst(geo.box(0.05, 0.008, 0.008), o.color, 10, root, { mat: { flat: 1 } });
    return (t) => {
      const u = clamp(t / o.dur), f = Math.floor(t * 24); root.visible = u < 1;
      put(sp, 0, 0, 0, o.size * (0.5 + rnd(f, 1)), 1 - u, rnd(f, 2) * TAU);
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + rnd(i, 3), d = o.size * (0.2 + 1.2 * ease.out(u)) * (0.6 + rnd(i, 4)); bits.set(i, Math.cos(a) * d, Math.sin(a) * d - u * u * 0.3, 0.02, 1 - u, 0, 0, a); }
      bits.done();
    };
  });
}

// ───────── 2-D overlay ─────────
/** pure camera shake offset [dx, dy] (in the units of amp) */
export function shake(t, t0, amp = 0.05, dur = 0.4) {
  const u = (t - t0) / dur;
  if (u < 0 || u >= 1) return [0, 0];
  const k = amp * (1 - u) * (1 - u);
  return [noise1((t - t0) * 30, 5) * k, noise1((t - t0) * 30, 11) * k];
}
/** anime focus lines around (cx, cy); amount 0..1 */
export function speedLines(S, t, o = {}) {
  const { cx = W / 2, cy = H / 2, amount = 1, color = '#ffffff', inner = 0.55, n = 90 } = o;
  if (amount <= 0) return;
  S.ov.add((c) => {
    c.save(); c.fillStyle = color; c.globalAlpha = 0.85 * clamp(amount);
    const f = Math.floor(t * 15), R = 1500;
    for (let i = 0; i < n; i++) {
      const a = (i + rnd(i, f) * 0.8) / n * TAU, r = H * (inner + 0.3 * rnd(i, f + 3)), w = 0.006 + 0.012 * rnd(i, f + 7);
      c.beginPath(); c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      c.lineTo(cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R); c.lineTo(cx + Math.cos(a + w) * R, cy + Math.sin(a + w) * R); c.fill();
    }
    c.restore();
  });
}
/** comic "pow" burst, optional word */
export function impactStar(S, t, o = {}) {
  const { x = W / 2, y = H / 2, t0 = 0, size = 220, color = '#ffd166', text = '', dur = 0.7 } = o;
  const u = (t - t0) / dur; if (u < 0 || u >= 1) return;
  S.ov.add((c) => {
    c.save(); c.translate(x, y); c.globalAlpha = clamp((1 - u) * 4);
    const s = ease.outBack(clamp(u * 4)) * (1 + u * 0.15); c.scale(s, s); c.lineJoin = 'round';
    for (const [k, col] of [[1, color], [0.62, '#ffffff']]) {
      c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = size / 2 * k * (i % 2 ? 0.62 : 0.9 + 0.3 * rnd(i, 1)); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      c.closePath(); c.strokeStyle = '#1d1420'; c.lineWidth = size * 0.04 * k; c.stroke(); c.fillStyle = col; c.fill();
    }
    if (text) { c.rotate(-0.1); c.font = `900 ${size * 0.26}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1d1420'; c.fillText(text, 0, 0); }
    c.restore();
  });
}
export function screenFlash(S, t, o = {}) {
  const { t0 = 0, dur = 0.35, color = '#ffffff', peak = 0.9 } = o;
  const u = (t - t0) / dur; if (u < 0 || u >= 1) return;
  S.ov.add((c) => { c.save(); c.globalAlpha = peak * (1 - u) * (1 - u); c.fillStyle = color; c.fillRect(0, 0, W, H); c.restore(); });
}
/** drawn emote bubble-less mark: '!' '?' '…' '♪' '♥' '💢' */
export function emote(S, t, o = {}) {
  const { x = W / 2, y = H / 3, t0 = 0, kind = '!', size = 130, dur = 1.5 } = o;
  const a = t - t0; if (a < 0 || a > dur) return;
  S.ov.add((c) => {
    c.save(); c.translate(x, y - Math.sin(a * 5) * 4); const s = ease.outBack(clamp(a / 0.28)) * clamp((dur - a) / 0.15); c.scale(s, s);
    c.rotate(Math.sin(a * 22) * 0.2 * Math.exp(-a * 4)); c.lineJoin = c.lineCap = 'round'; c.translate(-size / 2, -size / 2);
    if (kind === '♥') { heartPath(c, size); outlined(c, size, '#ff5f8f', 0.1); }
    else if (kind === '♪') {
      for (const [lw, col] of [[0.2, '#1d1420'], [0.09, '#63f5e1']]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = size * lw; c.beginPath(); c.moveTo(size * 0.6, size * 0.72); c.lineTo(size * 0.6, size * 0.12); c.quadraticCurveTo(size * 0.66, size * 0.34, size * 0.88, size * 0.42); c.stroke(); c.beginPath(); c.ellipse(size * 0.46, size * 0.74, size * (0.11 + lw / 2), size * (0.08 + lw / 2), -0.4, 0, TAU); c.fill(); }
    } else if (kind === '💢') {
      for (const [lw, col] of [[0.2, '#1d1420'], [0.1, '#ff4d45']]) { c.strokeStyle = col; c.lineWidth = size * lw; for (let i = 0; i < 4; i++) { c.save(); c.translate(size / 2, size / 2); c.rotate(i * PI / 2); c.beginPath(); c.moveTo(size * 0.12, size * 0.42); c.quadraticCurveTo(size * 0.12, size * 0.12, size * 0.42, size * 0.12); c.stroke(); c.restore(); } }
    } else if (kind === '…') {
      for (let i = 0; i < 3; i++) { if (a < i * 0.2) break; c.beginPath(); c.arc(size * (0.1 + i * 0.4), size * 0.6, size * 0.15, 0, TAU); outlined(c, size, '#fff', 0.09); }
    } else {
      c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = '#1d1420'; c.lineWidth = size * 0.18; c.strokeText(kind, size / 2, size / 2); c.fillStyle = '#ffd166'; c.fillText(kind, size / 2, size / 2);
    }
    c.restore();
  });
}
/** "+1", "$", "✓" rising and fading */
export function floatText(S, t, o = {}) {
  const { text = '+1', x = W / 2, y = H / 2, t0 = 0, rise = 120, dur = 1.2, size = 72, color = '#ffffff' } = o;
  const u = (t - t0) / dur; if (u < 0 || u >= 1) return;
  S.ov.add((c) => {
    c.save(); c.translate(x, y - rise * ease.out(u)); const s = ease.outBack(clamp(u * 5)); c.scale(s, s); c.globalAlpha = clamp((1 - u) * 3);
    c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(20,16,40,0.7)'; c.lineWidth = size * 0.14; c.strokeText(text, 0, 0); c.fillStyle = color; c.fillText(text, 0, 0);
    c.restore();
  });
}
/** rain streaks across the frame; amount 0..1 */
export function rainOverlay(S, t, o = {}) {
  const { amount = 1, color = '#cfe6ff', slant = 0.18 } = o;
  if (amount <= 0) return;
  S.ov.add((c) => {
    c.save(); c.strokeStyle = color; c.lineCap = 'round'; c.lineWidth = 3; c.globalAlpha = 0.35;
    c.beginPath();
    for (let i = 0; i < 220 * amount; i++) {
      const y = ((t * (1500 + 500 * rnd(i, 1)) + rnd(i, 2) * 1300) % 1300) - 100, x = rnd(i, 3) * (W + 300) - y * slant, l = 40 + 50 * rnd(i, 4);
      c.moveTo(x, y); c.lineTo(x - l * slant, y + l);
    }
    c.stroke(); c.restore();
  });
}
