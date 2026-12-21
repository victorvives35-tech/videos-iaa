// Abstract + show-business sets: cyc, void, game show, comedy club, cinema, studios, halls, lab, museum,
// throne room, curtain theatre, server hall. See docs/api/stages.md. Everything is a pure function of time/params.
import { THREE, toon, mesh, group, geo, canvasTex, glow, clamp, lerp, ease, hash, noise1, V3, DEG, track } from './core.js';
import { FONT, drawAIFace } from './overlay.js';
import { C, css } from './palette.js';

const PI = Math.PI;
const FLAT_ROT = [-PI / 2, 0, 0];

// ───────────────────────── small helpers ─────────────────────────
function root(o = {}) {
  const g = group({ parent: o.parent, pos: o.pos, rot: o.rot, scale: o.scale });
  return g;
}
const put = (parent, g, m, pos, o = {}) => mesh(g, m, { parent, pos, ...o });
const flatMat = (color, o = {}) => toon(color, { flat: 1, rim: 0, ...o });
const matte = (color, o = {}) => toon(color, { rim: 0, ...o });
function additive(color, map, opacity) {
  const m = toon(color, { map, flat: 1, rim: 0, transparent: true, opacity, side: THREE.DoubleSide });
  m.blending = THREE.AdditiveBlending;
  return m;
}
function text(c, str, x, y, px, color, maxW) {
  c.font = `900 ${px}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (maxW) { const w = c.measureText(str).width; if (w > maxW) c.font = `900 ${Math.floor(px * maxW / w)}px ${FONT}`; }
  c.fillStyle = color; c.fillText(str, x, y);
}
/** flat plane showing a canvas drawing */
function sign(parent, w, h, draw, pos, o = {}) {
  const res = o.res || 512, cw = w >= h ? res : Math.round(res * w / h), ch = w >= h ? Math.round(res * h / w) : res;
  const ct = canvasTex(cw, ch, draw, { dynamic: !!o.dynamic });
  const m = put(parent, geo.plane(w, h), toon(0xffffff, { map: ct.tex, flat: o.flat ?? 1, rim: 0, transparent: !!o.transparent }), pos, { cast: false, rot: o.rot });
  return { mesh: m, ct, draw: (fn) => ct.redraw(fn) };
}
let _radial = null;
function radialTex() { // white centre → transparent edge
  const ct = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.clearRect(0, 0, 128, 128); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  return ct.tex;
}
function pool(parent, r, color, opacity, pos) {
  return put(parent, geo.plane(r * 2, r * 2), additive(color, radialTex(), opacity), pos, { rot: FLAT_ROT, cast: false });
}
function floor(parent, color, o = {}) {
  return put(parent, geo.plane(o.w || 40, o.d || 40), matte(color, o.mat), [o.x || 0, o.y || 0, o.z || 0], { rot: FLAT_ROT, cast: false });
}
function mixHex(a, b, t) { return new THREE.Color(a).lerp(new THREE.Color(b), t).getHex(); }

// Soft volumetric beam (the one non-toon material: silhouette fades out so cones have no hard edge).
function beamMat(color, opacity) {
  return track(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec2 vUv; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = -mv.xyz; vUv = uv; gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 uColor; uniform float uOpacity; varying vec3 vN; varying vec3 vV; varying vec2 vUv; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = uOpacity * pow(f, 1.6) * (0.15 + 0.85*vUv.y) * smoothstep(0.0, 0.18, vUv.y); gl_FragColor = vec4(uColor, a); }',
  }));
}

/** Translucent beam from `from` to `to` (radius r0 at source, r1 at the end). → {root, set(from,to), material} */
export function lightShaft(o = {}) {
  const { color = 0xfff2c8, from = [0, 3, 0], to = [0, 0, 0], r0 = 0.12, r1 = 0.8, opacity = 0.16 } = o;
  const g = root(o), mat = beamMat(color, opacity);
  const m = put(g, geo.cyl(r0, r1, 1, 32, true), mat, [0, 0, 0], { cast: false });
  const set = (a, b) => {
    const A = V3(...a), B = V3(...b), d = A.clone().sub(B), len = d.length();
    m.position.copy(A).add(B).multiplyScalar(0.5); m.scale.set(1, len, 1);
    m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
  };
  set(from, to);
  return { root: g, set, material: mat, setOpacity: (v) => { mat.uniforms.uOpacity.value = v; } };
}

/** Theatre spotlight: cone from a lamp at `from` plus a soft floor pool; aim(x,z) moves it, setIntensity(0..1). */
export function spotlight(o = {}) {
  const { color = 0xfff2c8, from = [0, 4.6, 0.6], radius = 0.9, opacity = 0.2, poolOpacity = 0.25, lamp = true } = o;
  const g = root(o);
  const shaft = lightShaft({ parent: g, color, from, to: [0, 0, 0], r0: 0.1, r1: radius, opacity });
  const pl = pool(g, radius * 1.25, color, poolOpacity, [0, 0.006, 0]);
  let can = null;
  if (lamp) {
    can = group({ parent: g, pos: from });
    put(can, geo.cyl(0.14, 0.2, 0.34, 20), toon(0x2a2d45), [0, 0.12, 0], { cast: false });
    put(can, geo.circle(0.17, 24), flatMat(color), [0, -0.055, 0], { rot: [PI / 2, 0, 0], cast: false });
    glow(color, 0.9, 0.55, { parent: can, pos: [0, -0.1, 0] });
  }
  const aim = (x, z) => {
    shaft.set(from, [x, 0, z]); pl.position.set(x, 0.006, z);
    if (can) can.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(from[0] - x, from[1], from[2] - z).normalize());
  };
  const setIntensity = (v) => { shaft.setOpacity(opacity * v); pl.material.uniforms.uOpacity.value = poolOpacity * v; };
  aim(0, 0);
  return { root: g, aim, setIntensity };
}

// ───────────────────────── curtain ─────────────────────────
function foldGeo(w, h, folds, depth) {
  const g = track(new THREE.PlaneGeometry(w, h, folds * 10, 6)), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), v = 0.5 - y / h; // 0 top → 1 bottom
    p.setZ(i, Math.sin((x / w + 0.5) * folds * PI * 2) * depth * (0.55 + 0.45 * v));
  }
  g.computeVertexNormals();
  return g;
}
/** Two-part stage curtain, width w, height h, origin on the floor at centre. setOpen(0..1). */
export function curtain(o = {}) {
  const { w = 5, h = 3, color = 0xc92f3c, trim = C.gold, valance = true } = o;
  const g = root(o), mat = toon(color, { rim: 0.25, side: THREE.DoubleSide }), gold = toon(trim, { spec: 0.4 });
  const half = w / 2 + 0.04, halves = [];
  for (const s of [-1, 1]) {
    const hg = group({ parent: g, pos: [s * w / 2, 0, 0] });
    put(hg, foldGeo(half, h, Math.max(3, Math.round(half * 2.4)), 0.09), mat, [-s * half / 2, h / 2, 0]);
    put(hg, geo.box(half, 0.07, 0.02), gold, [-s * half / 2, 0.1, 0.13], { cast: false });
    halves.push(hg);
  }
  if (valance) {
    const n = Math.max(4, Math.round(w / 0.8));
    put(g, geo.rbox(w + 0.5, 0.34, 0.24, 0.08), mat, [0, h + 0.06, 0.12]);
    for (let i = 0; i < n; i++) put(g, geo.sphere(1, 20, 12), mat, [-w / 2 + (i + 0.5) * w / n, h - 0.1, 0.16], { scale: [w / n / 2 + 0.03, 0.24, 0.1] });
    put(g, geo.rbox(w + 0.55, 0.07, 0.28, 0.02), gold, [0, h + 0.25, 0.12]);
  }
  const setOpen = (v) => { const u = ease.inOut(clamp(v)); halves.forEach((hg) => { hg.scale.set(1 - 0.8 * u, 1, 1 + 0.6 * u); }); };
  setOpen(0);
  return { root: g, setOpen, halves };
}

// ───────────────────────── props ─────────────────────────
/** Microphone on a stand, mic head at height h (default 0.86 ≈ Mango's mouth is at ~0.75). */
export function micStand(o = {}) {
  const { h = 0.8 } = o, g = root(o), dark = toon(0x2a2d45, { spec: 0.5 }), chrome = toon(0xc9ced8, { spec: 0.7, shin: 20 });
  put(g, geo.cyl(0.19, 0.22, 0.05, 24), dark, [0, 0.025, 0]);
  put(g, geo.cyl(0.022, 0.022, h, 12), chrome, [0, h / 2, 0]);
  put(g, geo.sphere(0.04, 12, 8), dark, [0, h, 0]);
  const head = group({ parent: g, pos: [0, h + 0.02, 0.02], rot: [0.7, 0, 0] });
  put(head, geo.cyl(0.035, 0.028, 0.13, 14), dark, [0, 0.06, 0]);
  put(head, geo.sphere(0.066, 18, 14), chrome, [0, 0.16, 0]);
  put(head, geo.torus(0.066, 0.01, 6, 24), dark, [0, 0.16, 0], { rot: FLAT_ROT });
  return g;
}
function barStool(o = {}) {
  const g = root(o), w = toon(C.woodL), d = toon(C.woodD);
  put(g, geo.cyl(0.2, 0.2, 0.09, 24), toon(C.red), [0, 0.52, 0]);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; put(g, geo.cyl(0.028, 0.034, 0.52, 10), d, [Math.cos(a) * 0.15, 0.25, Math.sin(a) * 0.15], { rot: [Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14] }); }
  put(g, geo.torus(0.155, 0.018, 8, 28), w, [0, 0.18, 0], { rot: FLAT_ROT });
  return g;
}
/** Chunky red theatre seat facing +Z; seat top at y = 0.3. */
export function cinemaSeat(o = {}) {
  const { color = 0xc8323f } = o, g = root(o), m = toon(color), d = toon(mixHex(color, 0x200818, 0.45)), arm = toon(0x3a3a48);
  put(g, geo.rbox(0.62, 0.16, 0.5, 0.07), m, [0, 0.22, 0.02]);
  put(g, geo.rbox(0.62, 0.72, 0.17, 0.08), m, [0, 0.56, -0.27], { rot: [-0.09, 0, 0] });
  put(g, geo.rbox(0.5, 0.16, 0.4, 0.04), d, [0, 0.08, -0.04]);
  for (const s of [-1, 1]) put(g, geo.rbox(0.11, 0.42, 0.56, 0.04), arm, [s * 0.37, 0.22, -0.02]);
  return g;
}
/** Two or more brass posts with a sagging velvet rope. posts along X, spaced `gap`. */
export function velvetRope(o = {}) {
  const { posts = 2, gap = 1.1, h = 0.62, color = 0xb3203a } = o, g = root(o);
  const brass = toon(C.gold, { spec: 0.6, shin: 20 }), red = toon(color, { rim: 0.4 }), x0 = -(posts - 1) * gap / 2;
  for (let i = 0; i < posts; i++) {
    const x = x0 + i * gap;
    put(g, geo.cyl(0.13, 0.15, 0.05, 24), brass, [x, 0.025, 0]);
    put(g, geo.cyl(0.028, 0.028, h, 12), brass, [x, h / 2, 0]);
    put(g, geo.sphere(0.06, 16, 12), brass, [x, h + 0.03, 0]);
    if (i < posts - 1) {
      const curve = new THREE.QuadraticBezierCurve3(V3(x + 0.02, h - 0.03, 0), V3(x + gap / 2, h - 0.36, 0), V3(x + gap - 0.02, h - 0.03, 0));
      put(g, track(new THREE.TubeGeometry(curve, 24, 0.035, 10)), red, [0, 0, 0]);
    }
  }
  return g;
}
/** Plinth + glass case. caseAnchor is the floor of the glass box (y = plinth height). */
export function displayCase(o = {}) {
  const { w = 0.9, d = 0.7, h = 0.55, glassH = 0.62, color = 0xf4f0e8 } = o, g = root(o), stone = toon(color), trim = toon(C.gold, { spec: 0.5 });
  put(g, geo.rbox(w + 0.08, 0.08, d + 0.08, 0.02), stone, [0, 0.04, 0]);
  put(g, geo.rbox(w - 0.06, h - 0.1, d - 0.06, 0.02), stone, [0, h / 2, 0]);
  put(g, geo.rbox(w + 0.04, 0.07, d + 0.04, 0.02), stone, [0, h - 0.035, 0]);
  put(g, geo.box(w - 0.02, 0.015, d - 0.02), toon(0x8a1f3d), [0, h + 0.008, 0], { cast: false });
  put(g, geo.box(w - 0.02, glassH, d - 0.02), toon(C.glass, { transparent: true, opacity: 0.13, rim: 2.2, spec: 0.8 }), [0, h + glassH / 2, 0], { cast: false, order: 2 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) put(g, geo.box(0.022, glassH, 0.022), trim, [x * (w - 0.02) / 2, h + glassH / 2, z * (d - 0.02) / 2], { cast: false });
  for (const z of [-1, 1]) put(g, geo.box(w, 0.025, 0.025), trim, [0, h + glassH, z * (d - 0.02) / 2], { cast: false });
  for (const x of [-1, 1]) put(g, geo.box(0.025, 0.025, d), trim, [x * (w - 0.02) / 2, h + glassH, 0], { cast: false });
  const anchor = [0, h + 0.016, 0];
  return { root: g, caseAnchor: anchor };
}
/** Big throne facing +Z. seat = local position of the seat surface (y 0.5). */
export function throne(o = {}) {
  const { color = 0xb3203a, frame = C.gold } = o, g = root(o), f = toon(frame, { spec: 0.5, shin: 25 }), v = toon(color, { rim: 0.35 });
  put(g, geo.rbox(1.1, 0.36, 0.8, 0.05), f, [0, 0.2, 0]);
  put(g, geo.rbox(0.82, 0.16, 0.66, 0.07), v, [0, 0.43, 0.05]);
  put(g, geo.rbox(1.0, 1.35, 0.18, 0.08), f, [0, 1.02, -0.36]);
  put(g, geo.rbox(0.72, 1.0, 0.1, 0.05), v, [0, 1.0, -0.26]);
  put(g, geo.cyl(0.5, 0.5, 0.18, 32), f, [0, 1.68, -0.36], { rot: [PI / 2, 0, 0] });
  put(g, geo.sphere(0.12, 18, 14), toon(C.purple, { spec: 0.8 }), [0, 1.82, -0.24]);
  for (const s of [-1, 1]) {
    put(g, geo.rbox(0.18, 0.14, 0.74, 0.06), f, [s * 0.52, 0.68, 0.02]);
    put(g, geo.sphere(0.11, 18, 14), f, [s * 0.52, 0.72, 0.4]);
    put(g, geo.cyl(0.05, 0.05, 0.3, 12), f, [s * 0.52, 0.5, 0.34]);
    put(g, geo.cyl(0.06, 0.06, 1.7, 14), f, [s * 0.52, 0.85, -0.36]);
    put(g, geo.sphere(0.11, 18, 14), f, [s * 0.52, 1.76, -0.36]);
    put(g, geo.sphere(0.1, 14, 10), f, [s * 0.46, 0.06, 0.34]);
  }
  return { root: g, seat: [0, 0.5, 0.08] };
}
function rackFront(seed) {
  return canvasTex(128, 320, (c, w, h) => {
    c.fillStyle = '#1b2347'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) {
      const y = 8 + i * 26; c.fillStyle = '#28325e'; c.fillRect(8, y, 112, 20);
      for (let k = 0; k < 6; k++) { const r = hash(seed * 31 + i * 7 + k); if (r < 0.35) continue; c.fillStyle = r > 0.9 ? '#ffd166' : r > 0.6 ? '#63f5e1' : '#2fbfae'; c.fillRect(16 + k * 12, y + 7, 7, 6); }
      if (hash(seed + i * 3.7) > 0.55) { c.fillStyle = '#63f5e1'; c.fillRect(92, y + 8, 22, 4); }
    }
  }).tex;
}
/** One server rack (0.8 × 2.0 × 0.6), LEDs on +Z. */
export function serverRack(o = {}) {
  const g = root(o);
  put(g, geo.rbox(0.8, 2.0, 0.6, 0.05), toon(0x252d52, { rim: 0.6 }), [0, 1.0, 0]);
  put(g, geo.plane(0.66, 1.82), flatMat(0xffffff, { map: rackFront(o.seed ?? 1) }), [0, 1.02, 0.302], { cast: false });
  put(g, geo.box(0.66, 0.03, 0.02), flatMat(C.mint), [0, 1.97, 0.3], { cast: false });
  return g;
}
/** Winner's podium 2-1-3. tops = {first, second, third} local standing points. */
export function stagePodium(o = {}) {
  const { colors = [C.gold, 0xc9d2e0, 0xd98a52], w = 0.9 } = o, g = root(o);
  const spec = [[0, 0.62, '1', colors[0]], [-w, 0.42, '2', colors[1]], [w, 0.28, '3', colors[2]]];
  const tops = {};
  spec.forEach(([x, h, n, col], i) => {
    put(g, geo.rbox(w - 0.02, h, 0.8, 0.04), toon(col, { spec: 0.3 }), [x, h / 2, 0]);
    sign(g, 0.32, Math.min(0.32, h - 0.04), (c, cw, ch) => text(c, n, cw / 2, ch / 2 + 4, ch * 0.95, '#3a2a18'), [x, h / 2, 0.403], { transparent: true, res: 128 });
    tops[['first', 'second', 'third'][i]] = [x, h, 0];
  });
  return { root: g, tops };
}

// ───────────────────────── 1. cyclorama ─────────────────────────
const TH = (base, hi, edge, o = {}) => ({ base, hi, edge, light: 0xfffbf4, shade: 0xc9bce8, rim: 0xffe6b0, ground: 0xe6dcd6, rimAmt: 0.32, shadeMul: 0.8, ...o });
export const CYC_THEMES = {
  sun: TH(0xffc93f, 0xffe27a, 0xf09a2a, { shade: 0xd9b4c8, rim: 0xfff0b0 }),
  coral: TH(0xf4736b, 0xff9d8a, 0xc9486a, { shade: 0xc7a6e0, rim: 0xffd0a8 }),
  mint: TH(0x97d6a6, 0xc4ecc0, 0x57a98c, { shade: 0xb0bce6, rim: 0xf4ffd0 }),
  sky: TH(0x86cdfa, 0xc2e8ff, 0x4f8fe0, { rim: 0xfff2d0 }),
  lilac: TH(0xb9a7ee, 0xdccdfa, 0x7f6cc4, { rim: 0xffd9f0 }),
  peach: TH(0xffb68f, 0xffd7b4, 0xe8806f, { shade: 0xccaade }),
  pink: TH(0xff8fb8, 0xffbbd2, 0xd4558f, { shade: 0xc4a4e4, rim: 0xffe0e8 }),
  paper: TH(0xf4e7cd, 0xfff7e6, 0xd6bd98, { shade: 0xc8bcdc, shadeMul: 0.75, rimAmt: 0.24 }),
  teal: TH(0x2f9fae, 0x55c4c6, 0x175d7c, { shade: 0x9da6e0, rim: 0xd8fff0 }),
  grass: TH(0x78c85c, 0xa9e07a, 0x3c8a58, { shade: 0xa6b0dc, rim: 0xf6ffb8 }),
  night: TH(0x3b3580, 0x5d53ab, 0x14112f, { light: 0xe8e6ff, shade: 0x8c88d0, rim: 0x9fb4ff, rimAmt: 0.55, ground: 0xb6b0e0, shadeMul: 0.9 }),
  navy: TH(0x1d2650, 0x2e3c74, 0x0b0f24, { light: 0xf0f6ff, shade: 0x8894d0, rim: 0x63f5e1, rimAmt: 0.55, ground: 0xb0bce0, shadeMul: 0.9, grid: 0x63f5e1 }),
};
function themeFrom(color) {
  if (typeof color === 'string' && CYC_THEMES[color]) return CYC_THEMES[color];
  const c = new THREE.Color(color).getHex();
  return TH(c, mixHex(c, 0xffffff, 0.3), mixHex(c, 0x241050, 0.35));
}
function cycGeo(th, o) {
  const R = 3.2, zc = -2.4, front = 16, top = 13, pts = []; // [y, z, ny, nz]
  for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([0, lerp(front, zc, u), 1, 0]); }
  for (let i = 1; i <= 30; i++) { const a = i / 30 * PI / 2; pts.push([R - R * Math.cos(a), zc - R * Math.sin(a), Math.cos(a), Math.sin(a)]); }
  for (let i = 1; i <= 28; i++) pts.push([lerp(R, top, i / 28), zc - R, 0, 1]);
  const nx = 110, W2 = 24, n = pts.length, pos = new Float32Array((nx + 1) * n * 3), nor = new Float32Array((nx + 1) * n * 3), col = new Float32Array((nx + 1) * n * 3), idx = [];
  const base = new THREE.Color(th.base), hi = new THREE.Color(th.hi), edge = new THREE.Color(th.edge), tmp = new THREE.Color();
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  for (let i = 0; i <= nx; i++) for (let j = 0; j < n; j++) {
    const s = i / nx * 2 - 1, x = Math.sign(s) * Math.pow(Math.abs(s), 1.35) * W2, [y, z, ny, nz] = pts[j], k = (i * n + j) * 3;
    pos[k] = x; pos[k + 1] = y; pos[k + 2] = z; nor[k + 1] = ny; nor[k + 2] = nz;
    const floorPool = 1 - sm(0.3, 4.4, Math.hypot(x * 0.8, (z + 0.3) * 1.15) + y * 1.3);
    const wallGlow = (o.backdropGlow ? 1 : 0.4) * (1 - sm(0.4, o.backdropGlow ? 4.2 : 6, Math.hypot(x * 0.75, (y - 1.3) * 1.2))) * sm(0, 0.8, 1 - ny);
    const dark = Math.max(sm(3.0, 13, Math.hypot(x, Math.max(0, z - 1) * 0.7)), sm(2.2, 8.5, y) * 0.85);
    tmp.copy(base).lerp(hi, clamp(floorPool * 0.85 + wallGlow)).lerp(edge, dark);
    col[k] = tmp.r; col[k + 1] = tmp.g; col[k + 2] = tmp.b;
    if (i < nx && j < n - 1) { const a = i * n + j, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  }
  const g = track(new THREE.BufferGeometry());
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}
/**
 * Seamless studio cyclorama. opts: string theme | {color: theme|hex, floor: hex, grid, stageDisc, backdropGlow, spot, haze, shadowSize}
 */
export function cyc(S, opts = {}) {
  const o = typeof opts === 'object' ? opts : { color: opts };
  let th = themeFrom(o.color ?? 'sky');
  if (o.floor !== undefined) th = { ...th, base: o.floor };
  const sc = S.scene, g = group({ parent: sc });
  S.stage.look({ skyTop: th.edge, skyBottom: th.edge, lightCol: th.light, shadeCol: th.shade, rimCol: th.rim, rim: th.rimAmt, groundCol: th.ground, fogNear: 80, fogFar: 200 });
  S.stage.light([0.32, 0.82, 0.5], [0, 0.4, -0.4], o.shadowSize ?? 4.5);
  const back = put(g, cycGeo(th, o), toon(0xffffff, { vcol: true, rim: 0, shade: th.shadeMul, side: THREE.DoubleSide }), [0, 0, 0], { cast: false });
  const R = { root: g, theme: th, backdrop: back };
  const grid = o.grid ?? !!th.grid;
  if (grid) {
    const col = css(th.grid ?? mixHex(th.hi, 0xffffff, 0.6));
    const t = canvasTex(1024, 1024, (c, w, h) => {
      c.clearRect(0, 0, w, h); c.strokeStyle = col; c.lineWidth = 3;
      for (let i = 0; i <= 16; i++) { const p = i * 64; c.beginPath(); c.moveTo(p, 0); c.lineTo(p, h); c.moveTo(0, p); c.lineTo(w, p); c.stroke(); }
      c.globalCompositeOperation = 'destination-in'; const gr = c.createRadialGradient(w / 2, h / 2, w * 0.08, w / 2, h / 2, w * 0.5); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    });
    R.grid = put(g, geo.plane(11.2, 11.2), toon(0xffffff, { map: t.tex, rim: 0, transparent: true, opacity: th.grid ? 0.42 : 0.5 }), [0, 0.004, 3.2], { rot: FLAT_ROT, cast: false });
  }
  if (o.haze ?? o.color === 'night') {
    for (const [x, y, z, s, a] of [[-3.5, 1.2, -4, 5, 0.13], [3.8, 2.2, -4.5, 6, 0.12], [0, 0.4, -3, 6, 0.1]]) glow(mixHex(th.hi, 0xffffff, 0.25), s, a, { parent: g, pos: [x, y, z] });
  }
  let y0 = 0;
  if (o.stageDisc) {
    y0 = 0.16; const dc = o.discColor ?? mixHex(th.hi, 0xffffff, 0.35);
    R.disc = group({ parent: g });
    put(R.disc, geo.cyl(1.3, 1.36, 0.13, 64), toon(mixHex(th.edge, th.base, 0.3), { rim: 0 }), [0, 0.065, 0]);
    put(R.disc, geo.cyl(1.26, 1.26, 0.03, 64), toon(dc, { rim: 0, shade: th.shadeMul }), [0, 0.145, 0]);
  }
  if (o.spot) R.spot = spotlight({ parent: g, from: [0, 5.5, 0.4], radius: 1.1, opacity: 0.14, poolOpacity: 0.12, lamp: false });
  R.anchors = { main: [0, y0, 0], left: [-1.3, 0, 0], right: [1.3, 0, 0], back: [0, 0, -1.6] };
  R.cams = {
    wide: { pos: [0, 1.6, 7.4], target: [0, 0.85, 0], fov: 30 },
    mid: { pos: [0.4, 1.15, 4.2], target: [0, 0.82, 0], fov: 30 },
    close: { pos: [0.2, 1.0, 2.5], target: [0, 0.92, 0], fov: 30 },
    high: { pos: [2.2, 3.6, 5.6], target: [0, 0.5, 0], fov: 30 },
  };
  return R;
}

// ───────────────────────── 2. void stage ─────────────────────────
export function voidStage(S, opts = {}) {
  const { color = 0x14102a, spot = 0xffe9b8 } = opts, sc = S.scene, g = group({ parent: sc });
  const dark = color, lit = mixHex(color, spot, 0.3);
  S.stage.look({ skyTop: mixHex(dark, 0x000000, 0.55), skyBottom: dark, lightCol: 0xfff4dc, shadeCol: 0x6a5ca8, rimCol: 0xaab8ff, rim: 0.7, groundCol: 0x9a8fc0, fogNear: 10, fogFar: 26, fogCol: dark });
  S.stage.light([0.18, 0.92, 0.36], [0, 0.3, 0], 4);
  const t = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = css(dark); c.fillRect(0, 0, w, h);
    const gr = c.createRadialGradient(128, 128, 0, 128, 128, 126); gr.addColorStop(0, css(mixHex(lit, spot, 0.25))); gr.addColorStop(0.45, css(lit)); gr.addColorStop(0.7, css(mixHex(dark, lit, 0.3))); gr.addColorStop(1, css(dark));
    c.fillStyle = gr; c.beginPath(); c.arc(128, 128, 127, 0, 7); c.fill();
  });
  const SIZE = 60, D = 4.2, mat = matte(0xffffff, { map: t.tex, uvScale: [SIZE / D, SIZE / D] });
  put(g, geo.plane(SIZE, SIZE), mat, [0, 0, 0], { rot: FLAT_ROT, cast: false });
  const sl = spotlight({ parent: g, color: spot, from: [0.6, 4.4, 0.4], radius: 1.15, opacity: 0.24, poolOpacity: 0.06 });
  const setSpot = (x = 0, z = 0, k = 1) => {
    sl.aim(x, z); sl.setIntensity(k);
    const rep = SIZE / D; mat.uniforms.uUvOffset.value.set(0.5 - ((x + SIZE / 2) / SIZE) * rep, 0.5 - ((SIZE / 2 - z) / SIZE) * rep);
    mat.uniforms.uColor.value.setScalar(0.45 + 0.55 * clamp(k));
  };
  setSpot(0, 0, 1);
  return { root: g, spot: sl, setSpot, anchors: { main: [0, 0, 0], left: [-1.3, 0, 0.1], right: [1.3, 0, 0.1] },
    cams: { wide: { pos: [0, 1.7, 7], target: [0, 1.05, 0], fov: 32 }, close: { pos: [0.3, 0.95, 2.7], target: [0, 0.9, 0], fov: 30 }, high: { pos: [2.6, 3.8, 4.6], target: [0, 0.4, 0], fov: 32 } } };
}

// ───────────────────────── 3. game show ─────────────────────────
export function gameShow(S, opts = {}) {
  const { doors: n = 3, labels = ['the zoo', 'the goodbye', 'the partnership'], inside = [0xa8cf8a, 0x1d2458, 0xffc75a], colors = [0x3fae6a, 0x5a5fe0, 0xf0932a] } = opts;
  const sc = S.scene, g = group({ parent: sc });
  S.stage.look({ skyTop: 0x2a1458, skyBottom: 0x52248a, lightCol: 0xfff6ea, shadeCol: 0xa894e0, rimCol: 0xff9ad8, rim: 0.45, groundCol: 0xd4c4e8, fogNear: 60, fogFar: 160 });
  S.stage.light([0.25, 0.75, 0.62], [0, 0.6, -0.5], 6);
  // glossy floor
  const ft = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#4b2890'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) { const x = hash(i) * w, gw = 6 + hash(i + 9) * 26, gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(220,180,255,0)'); gr.addColorStop(0.45, `rgba(220,180,255,${0.08 + 0.1 * hash(i + 3)})`); gr.addColorStop(1, 'rgba(220,180,255,0)'); c.fillStyle = gr; c.fillRect(x, 0, gw, h); }
  });
  put(g, geo.plane(30, 20), toon(0xffffff, { map: ft.tex, rim: 0, spec: 0.12, shin: 8, shade: 0.8 }), [0, 0, 2], { rot: FLAT_ROT, cast: false });
  // starburst backdrop
  sign(g, 24, 12, (c, w, h) => {
    c.fillStyle = '#4a1f86'; c.fillRect(0, 0, w, h);
    c.translate(w / 2, h * 0.66);
    for (let i = 0; i < 36; i += 2) { c.fillStyle = '#6a2ea8'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, w, i / 36 * PI * 2, (i + 1) / 36 * PI * 2); c.fill(); }
    const gr = c.createRadialGradient(0, 0, 0, 0, 0, w * 0.55); gr.addColorStop(0, 'rgba(255,190,240,0.55)'); gr.addColorStop(0.45, 'rgba(255,150,230,0.1)'); gr.addColorStop(1, 'rgba(20,6,60,0.8)'); c.fillStyle = gr; c.fillRect(-w, -h, w * 2, h * 2);
    c.setTransform(1, 0, 0, 1, 0, 0);
  }, [0, 4.4, -4.2], { res: 1024 });
  // stage step
  put(g, geo.rbox(n * 2.05 + 0.5, 0.14, 2.1, 0.05), toon(0x7a3fc0, { rim: 0 }), [0, 0.07, -1.55]);
  put(g, geo.rbox(n * 2.05 + 0.56, 0.04, 0.04, 0.015), flatMat(0xffd166), [0, 0.1, -0.49], { cast: false });
  const bulbs = [flatMat(0xffffff), flatMat(0xffffff), flatMat(0xffffff)];
  const doors = [], doorAnchor = [], W0 = 1.3, H0 = 2.0, D0 = 1.1, ZF = -0.85, Y = 0.14;
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 2.05, booth = group({ parent: g, pos: [x, Y, ZF] });
    const col = colors[i % colors.length], inm = toon(inside[i % inside.length], { rim: 0, flat: 0.85 });
    const shell = toon(mixHex(col, 0x200a50, 0.3), { rim: 0 }), gold = toon(C.gold, { spec: 0.5, shin: 25 });
    put(booth, geo.plane(W0, H0), inm, [0, H0 / 2, -D0], { cast: false });
    for (const s of [-1, 1]) {
      put(booth, geo.box(0.07, H0, D0), shell, [s * (W0 / 2 + 0.035), H0 / 2, -D0 / 2], { cast: false });
      put(booth, geo.plane(D0, H0), inm, [s * (W0 / 2 - 0.001), H0 / 2, -D0 / 2], { rot: [0, -s * PI / 2, 0], cast: false });
      put(booth, geo.rbox(0.2, H0 + 0.16, 0.2, 0.05), gold, [s * (W0 / 2 + 0.1), H0 / 2 + 0.06, 0.02]);
    }
    put(booth, geo.box(W0 + 0.14, 0.07, D0), shell, [0, H0 + 0.035, -D0 / 2], { cast: false });
    put(booth, geo.plane(W0, D0), inm, [0, 0.003, -D0 / 2], { rot: FLAT_ROT, cast: false });
    put(booth, geo.rbox(W0 + 0.4, 0.22, 0.2, 0.05), gold, [0, H0 + 0.11, 0.02]);
    // chase lights around the frame
    const path = [];
    for (let k = 0; k <= 8; k++) path.push([-(W0 / 2 + 0.1), 0.12 + k * 0.245]);
    for (let k = 1; k <= 6; k++) path.push([-(W0 / 2 + 0.1) + k * (W0 + 0.2) / 7, H0 + 0.12]);
    for (let k = 8; k >= 0; k--) path.push([W0 / 2 + 0.1, 0.12 + k * 0.245]);
    path.forEach(([px, py], k) => put(booth, geo.sphere(0.052, 10, 8), bulbs[k % 3], [px, py, 0.13], { cast: false }));
    // number medallion
    put(booth, geo.cyl(0.33, 0.33, 0.12, 32), gold, [0, H0 + 0.5, 0.02], { rot: [PI / 2, 0, 0] });
    sign(booth, 0.54, 0.54, (c, w, h) => { c.fillStyle = css(col); c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 7); c.fill(); text(c, String(i + 1), w / 2, h / 2 + 8, w * 0.72, '#ffffff'); }, [0, H0 + 0.5, 0.085], { transparent: true, res: 256 });
    // door leaf (hinged on the left, swings toward the camera)
    const hinge = group({ parent: booth, pos: [-W0 / 2, 0, 0] });
    put(hinge, geo.rbox(W0, H0, 0.08, 0.03), toon(col, { spec: 0.25 }), [W0 / 2, H0 / 2, 0]);
    for (const py of [1.45, 0.55]) put(hinge, geo.rbox(W0 - 0.3, 0.68, 0.04, 0.03), toon(mixHex(col, 0xffffff, 0.2)), [W0 / 2, py, 0.04], { cast: false });
    put(hinge, geo.sphere(0.075, 16, 12), gold, [W0 - 0.16, 1.0, 0.1]);
    sign(hinge, W0 - 0.32, 0.6, (c, w, h) => { const s = String(labels[i] ?? ''), k = s.lastIndexOf(' '), lines = k > 0 && s.length > 8 ? [s.slice(0, k), s.slice(k + 1)] : [s]; lines.forEach((ln, j) => text(c, ln, w / 2, h / 2 + (j - (lines.length - 1) / 2) * h * 0.4 + 3, h * 0.37, '#ffffff', w * 0.96)); }, [W0 / 2, 1.45, 0.065], { transparent: true });
    const light = glow(mixHex(inside[i % inside.length], 0xffffff, 0.5), 2.2, 0, { parent: booth, pos: [0, 1.1, -0.7] });
    const setOpen = (v) => { const u = clamp(v); hinge.rotation.y = -u * 1.85; light.material.opacity = 0.28 * u; };
    setOpen(0);
    doors.push({ root: booth, hinge, setOpen });
    doorAnchor.push([x, Y, ZF - 0.55]);
  }
  const host = spotlight({ parent: g, color: 0xffe6ff, from: [-3.2, 4.6, 1.8], radius: 0.7, opacity: 0.12, poolOpacity: 0.22 });
  host.aim(-2.6, 0.7);
  for (const s of [-1, 1]) { const b = lightShaft({ parent: g, color: 0xff8ad8, from: [s * 6, 5.4, -2.5], to: [s * 3.6, 0, -3], r0: 0.1, r1: 0.9, opacity: 0.2 }); b.root.name = 'beam'; }
  const update = (t) => {
    const k = Math.floor(t * 7) % 3;
    bulbs.forEach((m, i) => m.color.set(i === k ? 0xfffbe0 : i === (k + 2) % 3 ? 0xffc13d : 0xb86a3a));
  };
  update(0);
  const cams = { wide: { pos: [0, 1.75, 7.6], target: [0, 1.3, -0.6], fov: 32 }, host: { pos: [-1.6, 1.2, 4.4], target: [-1.8, 1.0, 0], fov: 32 } };
  doorAnchor.forEach((a, i) => { cams['door' + i] = { pos: [a[0] * 0.9, 1.25, 3.0], target: [a[0], 1.05, ZF - 0.4], fov: 32 }; });
  return { root: g, doors, doorAnchor, host, update, anchors: { main: [0, 0, 0.6], host: [-2.6, 0, 0.7], contestant: [0.6, 0, 0.6], door: doorAnchor }, cams };
}

// ───────────────────────── 4. comedy club ─────────────────────────
export function comedyClub(S, opts = {}) {
  const { name = 'comedy cellar' } = opts, sc = S.scene, g = group({ parent: sc });
  S.stage.look({ skyTop: 0x120a1e, skyBottom: 0x221030, lightCol: 0xffe8c4, shadeCol: 0x8a6ab8, rimCol: 0xff9a6a, rim: 0.55, groundCol: 0xc0a0b0, fogNear: 60, fogFar: 160 });
  S.stage.light([0.2, 0.72, 0.66], [0, 0.5, 0], 5);
  floor(g, 0x3b2038);
  const bt = canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#4a2430'; c.fillRect(0, 0, w, h);
    for (let r = 0; r < 16; r++) for (let i = -1; i < 14; i++) { const x = i * 80 + (r % 2) * 40; c.fillStyle = css(mixHex(0x9c4a3c, 0x6e2f34, hash(r * 17 + i))); c.fillRect(x + 3, r * 32 + 3, 74, 26); }
    const gr = c.createRadialGradient(w / 2, h * 0.7, 60, w / 2, h * 0.7, w * 0.42); gr.addColorStop(0, 'rgba(255,200,130,0.28)'); gr.addColorStop(0.4, 'rgba(60,10,40,0.15)'); gr.addColorStop(1, 'rgba(16,4,28,0.88)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  });
  put(g, geo.plane(13, 6.5), flatMat(0xffffff, { map: bt.tex }), [0, 3.25, -1.7], { cast: false });
  // neon sign
  sign(g, 2.5, 0.62, (c, w, h) => { c.clearRect(0, 0, w, h); c.shadowColor = '#ff4fa0'; c.shadowBlur = 26; c.strokeStyle = '#ff7ac0'; c.lineWidth = 8; c.beginPath(); c.roundRect(14, 14, w - 28, h - 28, 40); c.stroke(); text(c, name, w / 2, h / 2 + 3, h * 0.42, '#fff0f8', w - 90); }, [0, 2.65, -1.66], { transparent: true });
  // wooden stage
  const wt = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#a5683f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(60,24,10,${0.05 + 0.18 * hash(i + 4)})`; c.fillRect(0, i * 32, w, 32); c.fillStyle = 'rgba(50,20,8,0.5)'; c.fillRect(0, i * 32, w, 2); c.fillRect(hash(i) * w, i * 32, 3, 32); } });
  const Y = 0.26;
  put(g, geo.rbox(3.8, Y, 2.0, 0.03), toon(0x5a2e22, { rim: 0 }), [0, Y / 2, -0.55]);
  put(g, geo.plane(3.74, 1.94), toon(0xffffff, { map: wt.tex, rim: 0 }), [0, Y + 0.002, -0.55], { rot: FLAT_ROT, cast: false });
  const mic = micStand({ parent: g, pos: [0, Y, 0.12] });
  const stool = barStool({ parent: g, pos: [-0.95, Y, -0.55] });
  put(g, geo.cyl(0.045, 0.045, 0.2, 14), toon(C.glass, { spec: 0.8 }), [-0.95, Y + 0.67, -0.55]);
  const sl = spotlight({ parent: g, color: 0xffd89a, from: [0.9, 3.6, 1.2], radius: 0.85, opacity: 0.16, poolOpacity: 0.2, lamp: false });
  sl.root.position.y = Y; sl.aim(0, -0.3);
  // tables with candles, foreground
  const flames = [], cloth = toon(0x8a2448, { rim: 0.6 }), dk = toon(0x2a1830, { rim: 0.7 });
  [[-2.0, 1.7], [2.05, 1.5], [-1.05, 3.1], [1.25, 3.0], [-3.3, 0.5], [3.35, 0.4]].forEach(([x, z], i) => {
    const tg = group({ parent: g, pos: [x, 0, z] });
    put(tg, geo.cyl(0.24, 0.28, 0.04, 24), dk, [0, 0.02, 0]); put(tg, geo.cyl(0.04, 0.04, 0.46, 10), dk, [0, 0.25, 0]);
    put(tg, geo.cyl(0.42, 0.45, 0.07, 32), cloth, [0, 0.5, 0]);
    put(tg, geo.cyl(0.04, 0.045, 0.1, 12), toon(0xfff1d0, { emissive: 0x403010 }), [0, 0.59, 0]);
    flames.push(put(tg, geo.sphere(0.03, 10, 8), flatMat(0xffd166), [0, 0.68, 0], { scale: [0.8, 1.5, 0.8], cast: false }));
    const gl = glow(0xffa84a, 0.7, 0.45, { parent: tg, pos: [0, 0.68, 0] }); flames.push(gl);
  });
  const update = (t) => { for (let i = 0; i < flames.length; i += 2) { const k = 1 + 0.18 * noise1(t * 7, i); flames[i].scale.set(0.8, 1.5 * k, 0.8); flames[i + 1].material.opacity = 0.42 * k; } };
  return { root: g, mic, stool, spot: sl, update,
    anchors: { main: [0, Y, -0.32], mic: [0, Y, 0.12], stool: [-0.95, Y + 0.57, -0.55], side: [1.3, Y, -0.5], tables: [[-2.0, 0, 1.0], [2.05, 0, 0.8], [-1.05, 0, 3.7], [1.25, 0, 3.6]] },
    cams: { wide: { pos: [0, 1.75, 6.8], target: [0, 0.95, 0], fov: 32 }, comic: { pos: [0.55, 1.15, 3.1], target: [0, 1.0, -0.2], fov: 30 }, crowd: { pos: [2.2, 1.8, -1.55], target: [-0.6, 0.4, 2.3], fov: 48 } } };
}

// ───────────────────────── 5. cinema ─────────────────────────
export function cinema(S, opts = {}) {
  const { rows = 4, cols = 6 } = opts, sc = S.scene, g = group({ parent: sc });
  S.stage.look({ skyTop: 0x0b0a1c, skyBottom: 0x141030, lightCol: 0xd4e6ff, shadeCol: 0x5a4a9a, rimCol: 0x8fc8ff, rim: 0.6, groundCol: 0x8878b0, fogNear: 60, fogFar: 160 });
  S.stage.light([0.12, 0.55, -0.82], [0, 0.6, 1.2], 6); // key light comes FROM the screen
  floor(g, 0x3a2450);
  const ZS = -3.4;
  put(g, geo.plane(16, 8), matte(0x1d1638, { shade: 0.3 }), [0, 4, ZS - 0.12], { cast: false });
  put(g, geo.rbox(5.3, 2.75, 0.1, 0.04), toon(0x0c0a18), [0, 1.95, ZS - 0.06], { cast: false });
  const screen = sign(g, 5.0, 2.5, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5b8cff'); gr.addColorStop(1, '#ffd9a0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff3c0'; c.beginPath(); c.arc(w * 0.68, h * 0.48, h * 0.17, 0, 7); c.fill(); c.fillStyle = '#3d3a8c'; c.beginPath(); c.moveTo(0, h); c.lineTo(w * 0.28, h * 0.45); c.lineTo(w * 0.52, h * 0.8); c.lineTo(w * 0.72, h * 0.55); c.lineTo(w, h * 0.85); c.lineTo(w, h); c.fill();
  }, [0, 1.95, ZS], { dynamic: true });
  const halo = glow(0x8fb8ff, 8.5, 0.22, { parent: g, pos: [0, 1.95, ZS + 0.25] });
  for (const s of [-1, 1]) curtain({ parent: g, w: 1.0, h: 3.5, color: 0x8a1f3d, valance: false, pos: [s * 3.25, 0, ZS + 0.1] });
  // seats: audience faces -Z (toward the screen); back rows step up
  const seats = [], step = 0.22;
  const proto = cinemaSeat();
  for (let r = 0; r < rows; r++) {
    const z = r * 1.05, y = r * step;
    if (r) put(g, geo.box(cols * 0.78 + 1.6, y, 1.05), matte(0x2e1c48), [0, y / 2, z + 0.02], { cast: false });
    for (let i = 0; i < cols; i++) {
      const x = (i - (cols - 1) / 2) * 0.78;
      const s = proto.clone(); s.position.set(x, y, z); s.rotation.y = PI; g.add(s);
      seats.push({ row: r, col: i, pos: [x, y, z - 0.03], yaw: PI, seatY: y + 0.3 });
    }
    for (const s of [-1, 1]) { const x = s * (cols * 0.39 + 0.45); put(g, geo.sphere(0.04, 10, 8), flatMat(0xffc35a), [x, y + 0.05, z - 0.3], { cast: false }); glow(0xffa43a, 0.55, 0.55, { parent: g, pos: [x, y + 0.08, z - 0.3] }); }
  }
  for (const s of [-1, 1]) put(g, geo.plane(12, 7), matte(0x241a40, { shade: 0.3 }), [s * (cols * 0.39 + 1.5), 3.5, 2], { rot: [0, -s * PI / 2, 0], cast: false });
  // projector + beam from the back
  const PZ = rows * 1.05 + 1.3, PY = rows * step + 2.1;
  const beam = lightShaft({ parent: g, color: 0xbcd4ff, from: [0, PY, PZ], to: [0, 1.95, ZS + 0.2], r0: 0.08, r1: 1.7, opacity: 0.09 });
  const tint = (hex) => { halo.material.color.set(hex); };
  const flicker = (t) => { halo.material.opacity = 0.22 + 0.025 * noise1(t * 9, 3); beam.setOpacity(0.09 + 0.015 * noise1(t * 11, 5)); };
  const midR = Math.min(1, rows - 1);
  return { root: g, screen: { mesh: screen.mesh, draw: screen.draw, w: screen.ct.w, h: screen.ct.h }, halo, beam, tint, update: flicker,
    anchors: { seats, screen: [0, 1.95, ZS], front: [0, 0, -1.6] },
    cams: { audience: { pos: [0, 1.7, -3.2], target: [0, 0.75, 1.4], fov: 46 }, behind: { pos: [0.9, rows * step + 1.75, rows * 1.05 + 1.9], target: [0, 1.45, -2], fov: 40 }, screen: { pos: [0, 1.9, 2.2], target: [0, 1.85, ZS], fov: 38 }, close: { pos: [-0.6, midR * step + 1.3, midR * 1.05 - 3.1], target: [-0.39, midR * step + 0.72, midR * 1.05], fov: 34 } } };
}

// ───────────────────────── 6. news / weather studio ─────────────────────────
export function newsStudio(S, opts = {}) {
  const { kind = 'news' } = opts, weather = kind === 'weather', sc = S.scene, g = group({ parent: sc });
  S.stage.look({ skyTop: 0x161a46, skyBottom: 0x2b2f6c, lightCol: 0xfff8ee, shadeCol: 0xa6a0e0, rimCol: 0x9fd0ff, rim: 0.4, groundCol: 0xd4cce8, fogNear: 60, fogFar: 160 });
  S.stage.light([0.3, 0.75, 0.6], [0, 0.6, 0], 5);
  floor(g, 0x39408a);
  put(g, geo.cyl(3.2, 3.2, 0.02, 64), toon(0x4c55ac, { rim: 0 }), [0, 0.01, 0], { cast: false });
  put(g, geo.torus(3.2, 0.025, 6, 96), flatMat(0x7fd8ff), [0, 0.025, 0], { rot: FLAT_ROT, cast: false });
  put(g, geo.plane(18, 8), matte(0x232760), [0, 4, -2.3], { cast: false });
  for (let i = -5; i <= 5; i++) if (Math.abs(i) > 2) { put(g, geo.rbox(0.22, 3.6, 0.16, 0.06), toon(0x343a86), [i * 0.85, 1.8, -2.2]); put(g, geo.box(0.04, 3.4, 0.02), flatMat(i % 2 ? 0x7fd8ff : 0xb78cff), [i * 0.85, 1.8, -2.11], { cast: false }); }
  const SW = weather ? 3.9 : 3.6, SH = 2.0, sx = weather ? 0.55 : 0, sy = weather ? 1.45 : 1.75;
  put(g, geo.rbox(SW + 0.16, SH + 0.16, 0.1, 0.05), toon(0x11142c, { rim: 0.8 }), [sx, sy, -2.14]);
  const screen = sign(g, SW, SH, weather ? (c, w, h) => {
    c.fillStyle = '#bfe4ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b3170'; c.fillRect(0, 0, w, h * 0.2); text(c, 'discovery forecast', w / 2, h * 0.107, h * 0.11, '#ffffff', w * 0.9);
    const days = [['mon', 'better\nbatteries'], ['tue', 'new\nantibiotic'], ['wed', 'cure\n(afternoon)'], ['thu', 'scattered\nbreakthroughs'], ['fri', 'more of\nthe same']], cw = w / 5;
    days.forEach(([d, s], i) => {
      const x = cw * (i + 0.5); c.fillStyle = i % 2 ? '#ffffff' : '#eaf6ff'; c.beginPath(); c.roundRect(x - cw * 0.45, h * 0.25, cw * 0.9, h * 0.68, 16); c.fill();
      text(c, d, x, h * 0.34, h * 0.1, '#2b3170');
      c.fillStyle = '#ffc83d'; c.beginPath(); c.arc(x, h * 0.53, h * 0.1, 0, 7); c.fill();
      if (i === 1 || i === 3) { c.fillStyle = '#9aa8d0'; for (const [dx, dy, r] of [[-0.4, 0.5, 0.6], [0.3, 0.3, 0.8], [0.9, 0.6, 0.55]]) { c.beginPath(); c.arc(x + dx * h * 0.08, h * 0.54 + dy * h * 0.08, r * h * 0.08, 0, 7); c.fill(); } }
      s.split('\n').forEach((ln, k) => text(c, ln, x, h * (0.72 + k * 0.1), h * 0.072, '#2b3170', cw * 0.82));
    });
  } : (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2a4ac0'); gr.addColorStop(1, '#6a3fb0'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(160,220,255,0.35)'; c.lineWidth = 3; for (let i = 1; i < 6; i++) { c.beginPath(); c.ellipse(w / 2, h * 0.45, h * 0.35 * Math.abs(Math.cos(i)), h * 0.35, 0, 0, 7); c.stroke(); } c.beginPath(); c.arc(w / 2, h * 0.45, h * 0.35, 0, 7); c.stroke();
    c.fillStyle = '#e8453c'; c.fillRect(0, h * 0.04, w, h * 0.17); text(c, 'the evening news', w / 2, h * 0.13, h * 0.115, '#ffffff', w * 0.92);
  }, [sx, sy, -2.08], { dynamic: true });
  let desk = null;
  if (!weather) {
    desk = group({ parent: g, pos: [0, 0, 0.35] });
    put(desk, geo.rbox(2.2, 0.56, 0.6, 0.16), toon(0xe9edf8), [0, 0.28, 0]);
    put(desk, geo.rbox(2.36, 0.08, 0.72, 0.035), toon(0x3d5afe, { spec: 0.4 }), [0, 0.6, 0]);
    put(desk, geo.box(1.7, 0.05, 0.02), flatMat(0x7fd8ff), [0, 0.3, 0.305], { cast: false });
    put(desk, geo.rbox(0.34, 0.02, 0.26, 0.008), toon(C.paper), [-0.6, 0.65, 0.05], { rot: [0, 0.2, 0] });
    put(desk, geo.cyl(0.06, 0.05, 0.13, 16), toon(C.red), [0.75, 0.705, 0.02]);
  }
  for (const s of [-1, 1]) {
    spotlight({ parent: g, color: s < 0 ? 0xbfe0ff : 0xe0c8ff, from: [s * 2.8, 3.4, 0.2], radius: 0.8, opacity: 0.08, poolOpacity: 0.14 }).aim(s * 1.2, -0.2);
  }
  const anchors = weather ? { main: [-2.0, 0, -1.1], presenter: [-2.0, 0, -1.1], screen: [sx, sy, -2.08], guest: [2.9, 0, -0.8] } : { main: [0, 0, -0.18], presenter: [0, 0, -0.18], deskTop: [0, 0.64, 0.35], screen: [sx, sy, -2.08], side: [2.1, 0, -0.2] };
  return { root: g, desk, screen: { mesh: screen.mesh, draw: screen.draw, w: screen.ct.w, h: screen.ct.h }, anchors,
    cams: weather ? { wide: { pos: [0, 1.5, 5.4], target: [-0.1, 1.2, -1.6], fov: 34 }, presenter: { pos: [-0.5, 1.2, 3.1], target: [-0.55, 1.2, -1.6], fov: 37 }, screen: { pos: [sx, 1.45, 2.4], target: [sx, sy, -2.1], fov: 32 } }
      : { wide: { pos: [0, 1.6, 6], target: [0, 1.15, -0.5], fov: 32 }, anchor: { pos: [0.3, 1.2, 3.4], target: [0, 1.05, -0.3], fov: 30 } } };
}

// ───────────────────────── 7. grand hall ─────────────────────────
function instances(parent, geometry, material, list, cast = true) {
  const im = new THREE.InstancedMesh(geometry, material, list.length), d = new THREE.Object3D();
  list.forEach(([pos, rot], i) => { d.position.set(...pos); d.rotation.set(...(rot || [0, 0, 0])); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
  im.frustumCulled = false; if (cast) im.layers.enable(1); parent.add(im); track(im);
  return im;
}
export function grandHall(S, opts = {}) {
  const { banner = 'the assembly of humanity' } = opts, sc = S.scene, g = group({ parent: sc });
  S.stage.look({ skyTop: 0x6a6090, skyBottom: 0x9a8cb0, lightCol: 0xfff0d8, shadeCol: 0xa294d0, rimCol: 0xffd9a0, rim: 0.3, groundCol: 0xe0d0c8, fogCol: 0x8c80a8, fogNear: 14, fogFar: 48 });
  S.stage.light([-0.55, 0.7, 0.45], [0, 0.5, -2], 10);
  const mt = canvasTex(256, 256, (c) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#c9b8a8' : '#ddcfbb'; c.fillRect(i * 128, j * 128, 128, 128); } }, { repeat: true });
  put(g, geo.plane(30, 40), matte(0xffffff, { map: mt.tex, uvScale: [15, 20] }), [0, 0, 0], { rot: FLAT_ROT, cast: false });
  put(g, geo.plane(2.2, 20), matte(0xa63048), [0, 0.006, 1], { rot: FLAT_ROT, cast: false });
  const wall = matte(0xb7a2b4), stone = toon(0xe6dac8, { rim: 0.2 }), ZB = -10;
  put(g, geo.plane(30, 16), wall, [0, 8, ZB], { cast: false });
  for (const s of [-1, 1]) put(g, geo.plane(30, 16), wall, [s * 10.5, 8, 4], { rot: [0, -s * PI / 2, 0], cast: false });
  // tall windows + shafts
  const win = canvasTex(128, 384, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.beginPath(); c.moveTo(4, h); c.lineTo(4, 64); c.arc(64, 64, 60, PI, 0); c.lineTo(w - 4, h); c.closePath();
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#bfe0ff'); gr.addColorStop(1, '#fff1c4'); c.fillStyle = gr; c.fill(); c.strokeStyle = '#8a7490'; c.lineWidth = 8; c.stroke();
    c.lineWidth = 5; for (let y = 64; y < h; y += 64) { c.beginPath(); c.moveTo(4, y); c.lineTo(w - 4, y); c.stroke(); } c.beginPath(); c.moveTo(64, 4); c.lineTo(64, h); c.stroke();
  });
  const wm = flatMat(0xffffff, { map: win.tex, transparent: true });
  for (const x of [-7.2, -3.9, 3.9, 7.2]) {
    put(g, geo.plane(1.5, 4.6), wm, [x, 4.1, ZB + 0.02], { cast: false });
    lightShaft({ parent: g, color: 0xffedc0, from: [x, 5.2, ZB + 0.1], to: [x + 2.2, 0, ZB + 6.5], r0: 0.6, r1: 1.2, opacity: 0.17 });
    pool(g, 1.4, 0xffe6a8, 0.2, [x + 2.2, 0.01, ZB + 6.5]);
  }
  // columns
  for (const x of [-9.2, -5.55, -2.35, 2.35, 5.55, 9.2]) {
    put(g, geo.cyl(0.34, 0.4, 9, 24), stone, [x, 4.5, ZB + 0.45]);
    put(g, geo.rbox(1.05, 0.4, 1.0, 0.08), stone, [x, 0.2, ZB + 0.45]);
    put(g, geo.rbox(1.0, 0.3, 0.9, 0.08), stone, [x, 6.9, ZB + 0.45]);
  }
  // banners
  const bannerTex = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#35306e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffc83d'; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); text(c, banner, w / 2, h / 2 + 4, 66, '#ffe9a8', w - 70); });
  put(g, geo.plane(6.0, 0.75), flatMat(0xffffff, { map: bannerTex.tex }), [0, 3.55, ZB + 0.9], { cast: false });
  for (const x of [-3.45, 3.45]) {
    put(g, geo.rbox(0.62, 2.3, 0.05, 0.02), toon(0xa63048), [x, 4.0, ZB + 0.86]);
    put(g, geo.circle(0.2, 24), toon(C.gold), [x, 4.6, ZB + 0.9], { cast: false });
  }
  // dais + podium + mic
  const wood = toon(C.wood), woodD = toon(C.woodD), gold = toon(C.gold, { spec: 0.5 });
  put(g, geo.rbox(6.4, 0.2, 2.6, 0.04), stone, [0, 0.1, -6.6]);
  put(g, geo.rbox(5.2, 0.2, 2.0, 0.04), stone, [0, 0.3, -6.9]);
  const podium = group({ parent: g, pos: [0, 0.4, -6.4] });
  put(podium, geo.rbox(0.95, 0.72, 0.55, 0.05), wood, [0, 0.36, 0]);
  put(podium, geo.rbox(1.1, 0.09, 0.68, 0.035), woodD, [0, 0.76, 0]);
  put(podium, geo.circle(0.2, 32), gold, [0, 0.4, 0.281], { cast: false });
  put(podium, geo.torus(0.13, 0.022, 8, 32), woodD, [0, 0.4, 0.29], { cast: false });
  micStand({ parent: podium, pos: [0.3, 0.8, 0], h: 0.14, scale: 0.8 });
  // rows of empty chairs
  const list = [];
  for (let r = 0; r < 8; r++) for (let i = 0; i < 7; i++) for (const s of [-1, 1]) list.push([s * (1.65 + i * 0.78), -4.1 + r * 1.15]);
  const seatM = toon(0x8a2c48), legM = toon(C.woodD);
  instances(g, geo.rbox(0.5, 0.09, 0.46, 0.035), seatM, list.map(([x, z]) => [[x, 0.36, z]]));
  instances(g, geo.rbox(0.5, 0.46, 0.08, 0.035), seatM, list.map(([x, z]) => [[x, 0.72, z + 0.22]]));
  for (const [dx, dz, h] of [[-0.2, -0.18, 0.34], [0.2, -0.18, 0.34], [-0.2, 0.22, 0.66], [0.2, 0.22, 0.66]]) instances(g, geo.cyl(0.028, 0.028, h, 8), legM, list.map(([x, z]) => [[x + dx, h / 2, z + dz]]));
  return { root: g, podium,
    anchors: { main: [0, 0, 0], podium: [0, 0.4, -6.85], podiumTop: [0, 1.2, -6.4], aisle: [0, 0, 2], dais: [1.6, 0.4, -6.4], chair: [-1.65, 0.405, -0.65] },
    cams: { wide: { pos: [0, 3.3, 10], target: [0, 1.7, -4], fov: 40 }, high: { pos: [6.5, 6, 8], target: [-0.5, 0.6, -3], fov: 40 }, low: { pos: [0.5, 0.8, 4.6], target: [0, 1.5, -5], fov: 36 }, podium: { pos: [1.3, 1.7, -2.6], target: [0, 1.15, -6.5], fov: 34 } } };
}
export const lectureHall = grandHall;

// ───────────────────────── 8. lab ─────────────────────────
export function lab(S, opts = {}) {
  const sc = S.scene, g = group({ parent: sc });
  S.stage.look({ skyTop: 0xbfe4f4, skyBottom: 0xe8f6fb, lightCol: 0xfffaf2, shadeCol: 0xb4bce8, rimCol: 0xbfefff, rim: 0.3, groundCol: 0xdce0ea, fogNear: 80, fogFar: 200 });
  S.stage.light([-0.35, 0.82, 0.48], [0, 0.4, -0.3], 5);
  const ft = canvasTex(256, 256, (c) => { c.fillStyle = '#d6dfee'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#bac6de'; c.lineWidth = 5; c.strokeRect(0, 0, 256, 256); }, { repeat: true });
  put(g, geo.plane(20, 20), matte(0xffffff, { map: ft.tex, uvScale: [20, 20] }), [0, 0, 0], { rot: FLAT_ROT, cast: false });
  const ZB = -2.3;
  put(g, geo.plane(14, 6), matte(0x9fd0e0), [0, 3, ZB], { cast: false });
  put(g, geo.plane(14, 0.9), matte(0x6fa9c6), [0, 0.45, ZB + 0.005], { cast: false });
  for (const s of [-1, 1]) put(g, geo.plane(14, 6), matte(0x8fc2d6), [s * 5, 3, 4.6], { rot: [0, -s * PI / 2, 0], cast: false });
  const white = toon(0xf4f6fb), top = toon(0x5a6484, { spec: 0.3 }), steel = toon(C.steel, { spec: 0.5 });
  // side benches against the wall
  for (const s of [-1, 1]) {
    const b = group({ parent: g, pos: [s * 2.9, 0, ZB + 0.42] });
    put(b, geo.rbox(2.1, 0.56, 0.66, 0.04), white, [0, 0.28, 0]);
    put(b, geo.rbox(2.2, 0.06, 0.74, 0.025), top, [0, 0.59, 0]);
    for (let i = -1; i <= 1; i++) { put(b, geo.rbox(0.6, 0.38, 0.03, 0.015), toon(0xdbe2f0), [i * 0.67, 0.28, 0.33], { cast: false }); put(b, geo.rbox(0.2, 0.035, 0.035, 0.012), steel, [i * 0.67, 0.4, 0.355], { cast: false }); }
  }
  // shelves with flasks
  const flask = (x, y, z, col, kind, s = 1) => {
    const f = group({ parent: g, pos: [x, y, z], scale: s }), liq = toon(col, { spec: 0.6, emissive: mixHex(0x000000, col, 0.2) }), glass = toon(0xe8fbff, { spec: 0.8 });
    if (kind === 0) { put(f, geo.cyl(0.035, 0.13, 0.18, 20), liq, [0, 0.09, 0]); put(f, geo.cyl(0.035, 0.035, 0.11, 14), glass, [0, 0.23, 0]); }
    else if (kind === 1) { put(f, geo.sphere(0.12, 20, 14), liq, [0, 0.11, 0]); put(f, geo.cyl(0.035, 0.035, 0.13, 14), glass, [0, 0.27, 0]); }
    else { put(f, geo.cyl(0.075, 0.075, 0.18, 18), liq, [0, 0.09, 0]); put(f, geo.cyl(0.08, 0.08, 0.07, 18), glass, [0, 0.215, 0]); }
  };
  const cols = [0xff6f91, 0xffd166, 0x63d98a, 0x6fb8ff, 0xb98bff];
  for (const y of [1.42, 1.94]) {
    put(g, geo.rbox(1.9, 0.06, 0.3, 0.02), white, [-2.9, y, ZB + 0.17]);
    for (let i = 0; i < 5; i++) flask(-3.66 + i * 0.38, y + 0.03, ZB + 0.18, cols[(i * 2 + (y > 1.5 ? 1 : 0)) % 5], (i + (y > 1.5 ? 2 : 0)) % 3);
  }
  flask(-3.4, 0.62, ZB + 0.45, 0x63d98a, 1, 1.4); flask(-2.95, 0.62, ZB + 0.55, 0xff6f91, 0, 1.2);
  // microscope + computer on the right bench
  const mg = group({ parent: g, pos: [3.3, 0.62, ZB + 0.45] }), dk = toon(0x2a2d45, { spec: 0.4 });
  put(mg, geo.rbox(0.26, 0.05, 0.34, 0.02), dk, [0, 0.025, 0]); put(mg, geo.rbox(0.09, 0.42, 0.09, 0.03), white, [0, 0.22, -0.11]); put(mg, geo.cyl(0.05, 0.05, 0.28, 16), dk, [0, 0.36, 0.02], { rot: [0.5, 0, 0] }); put(mg, geo.rbox(0.2, 0.03, 0.18, 0.01), dk, [0, 0.17, 0.04]);
  // big screens
  const mk = (w, h, pos, draw) => { put(g, geo.rbox(w + 0.12, h + 0.12, 0.08, 0.04), toon(0x2a2d45), [pos[0], pos[1], pos[2] - 0.05]); const s = sign(g, w, h, draw, pos, { dynamic: true }); glow(0x63f5e1, w * 1.6, 0.1, { parent: g, pos: [pos[0], pos[1], pos[2] + 0.1] }); return { mesh: s.mesh, draw: s.draw, w: s.ct.w, h: s.ct.h }; };
  const screenMain = mk(2.3, 1.25, [0, 1.75, ZB + 0.1], (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); drawAIFace(c, w / 2, h / 2, h * 0.62); });
  const screenSide = mk(1.3, 0.9, [2.55, 1.65, ZB + 0.1], (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); c.strokeStyle = '#63f5e1'; c.lineWidth = 8; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(40 + i * (w - 80) / 8, h - 60 - (i / 8) * (h - 140) - 30 * hash(i)); c.stroke(); text(c, 'learning', w / 2, 46, 44, '#ffffff'); });
  // central workbench
  const bench = group({ parent: g, pos: [0, 0, 0.1] });
  put(bench, geo.rbox(2.1, 0.09, 0.95, 0.035), toon(C.woodL), [0, 0.54, 0]);
  put(bench, geo.rbox(2.0, 0.05, 0.85, 0.02), white, [0, 0.16, 0]);
  for (const x of [-0.95, 0.95]) for (const z of [-0.38, 0.38]) put(bench, geo.rbox(0.1, 0.5, 0.1, 0.03), steel, [x, 0.25, z]);
  put(bench, geo.rbox(0.34, 0.16, 0.22, 0.04), toon(C.red), [-0.75, 0.665, -0.15]);
  put(bench, geo.torus(0.07, 0.018, 8, 18, PI), dk, [-0.75, 0.745, -0.15]);
  put(bench, geo.torus(0.09, 0.032, 10, 24), toon(C.gold), [0.72, 0.62, 0.1], { rot: FLAT_ROT });
  put(bench, geo.cyl(0.025, 0.025, 0.36, 10), steel, [0.66, 0.61, -0.22], { rot: [0, 0.6, PI / 2] });
  return { root: g, bench, screen: screenMain, screenSide,
    anchors: { main: [-1.45, 0, 0.35], left: [-1.45, 0, 0.35], right: [1.45, 0, 0.35], behindBench: [0, 0, -0.75], benchTop: [0, 0.59, 0.1], screen: [0, 1.75, ZB + 0.1] },
    cams: { wide: { pos: [0, 1.7, 6], target: [0, 0.95, -0.6], fov: 32 }, bench: { pos: [0.3, 1.4, 3.5], target: [0, 0.8, -0.1], fov: 32 }, side: { pos: [3.2, 1.6, 3.4], target: [-0.3, 0.8, -0.4], fov: 32 } } };
}

// ───────────────────────── 9. museum ─────────────────────────
export function museum(S, opts = {}) {
  const { title = 'parking ticket', sub = 'extinct' } = opts, sc = S.scene, g = group({ parent: sc });
  S.stage.look({ skyTop: 0x2c3a4c, skyBottom: 0x3d4f64, lightCol: 0xfff2da, shadeCol: 0xa89cd0, rimCol: 0xffd9a0, rim: 0.34, groundCol: 0xdccabc, fogNear: 60, fogFar: 160 });
  S.stage.light([0.25, 0.82, 0.5], [0, 0.5, 0], 4.5);
  const ft = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#a9744c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = -1; j < 4; j++) { c.fillStyle = `rgba(60,24,8,${0.22 * hash(i * 9 + j)})`; const x = j * 170 + hash(i) * 170; c.fillRect(x, i * 64, 168, 62); } }, { repeat: true });
  put(g, geo.plane(20, 20), matte(0xffffff, { map: ft.tex, uvScale: [8, 8] }), [0, 0, 0], { rot: FLAT_ROT, cast: false });
  const ZB = -2.0, gold = toon(C.gold, { spec: 0.4 });
  put(g, geo.plane(16, 6), matte(0x3f7a78), [0, 3, ZB], { cast: false });
  put(g, geo.box(16, 0.2, 0.08), toon(0xf1e9dc), [0, 0.1, ZB + 0.02], { cast: false });
  put(g, geo.box(16, 0.07, 0.06), toon(0xf1e9dc), [0, 0.72, ZB + 0.02], { cast: false });
  const painting = (x, y, w, h, seed) => {
    put(g, geo.rbox(w + 0.16, h + 0.16, 0.09, 0.03), gold, [x, y, ZB + 0.05]);
    sign(g, w, h, (c, cw, ch) => {
      const pal = [['#ffb38a', '#3d3a8c', '#ffd166'], ['#9fdcff', '#3fae6a', '#fff6c9'], ['#c9c0f2', '#e8453c', '#ffffff']][seed % 3];
      c.fillStyle = pal[0]; c.fillRect(0, 0, cw, ch); c.fillStyle = pal[2]; c.beginPath(); c.arc(cw * 0.65, ch * 0.35, ch * 0.16, 0, 7); c.fill();
      c.fillStyle = pal[1]; c.beginPath(); c.moveTo(0, ch); c.quadraticCurveTo(cw * 0.3, ch * 0.35, cw * 0.6, ch * 0.75); c.quadraticCurveTo(cw * 0.8, ch * 0.55, cw, ch * 0.7); c.lineTo(cw, ch); c.fill();
    }, [x, y, ZB + 0.1], { flat: 0.5, res: 256 });
  };
  painting(-2.55, 1.75, 1.1, 0.8, 0); painting(2.55, 1.85, 0.8, 1.05, 1); painting(-4.6, 1.8, 0.7, 0.9, 2); painting(4.5, 1.7, 1.2, 0.8, 2);
  const dc = displayCase({ parent: g, pos: [0, 0, -0.25] });
  const caseAnchor = [0, dc.caseAnchor[1], -0.25];
  velvetRope({ parent: g, pos: [0, 0, 0.6], posts: 3, gap: 1.1, h: 0.42 });
  // wall plaque
  put(g, geo.rbox(1.62, 0.66, 0.06, 0.03), gold, [0, 1.85, ZB + 0.05]);
  let T = title, Su = sub;
  const drawP = (c, w, h) => { c.fillStyle = '#fbf3df'; c.fillRect(0, 0, w, h); text(c, T, w / 2, h * 0.34, h * 0.3, '#2a2440', w * 0.92); text(c, Su, w / 2, h * 0.72, h * 0.27, '#b3203a', w * 0.9); };
  const pl = sign(g, 1.5, 0.54, drawP, [0, 1.85, ZB + 0.085], { dynamic: true });
  const setPlaque = (a, b = '') => { T = a; Su = b; pl.draw(drawP); };
  lightShaft({ parent: g, color: 0xfff0c8, from: [0, 3.6, 0.3], to: [0, 0.55, -0.25], r0: 0.12, r1: 0.75, opacity: 0.16 });
  pool(g, 1.5, 0xffe6b0, 0.16, [0, 0.008, -0.2]);
  return { root: g, caseAnchor, setPlaque, plaque: pl.mesh,
    anchors: { main: [-1.25, 0, 0.1], case: caseAnchor, left: [-1.25, 0, 0.1], right: [1.25, 0, 0.1], front: [0.6, 0, 1.3] },
    cams: { wide: { pos: [0, 1.6, 5.8], target: [0, 1.0, -0.4], fov: 32 }, exhibit: { pos: [0.5, 1.45, 2.8], target: [0, 1.2, -0.8], fov: 34 }, case: { pos: [0.35, 1.4, 1.8], target: [0, 0.8, -0.25], fov: 30 } } };
}

// ───────────────────────── 10. throne room ─────────────────────────
export function throneRoom(S, opts = {}) {
  const { color = 0xb3203a } = opts, sc = S.scene, g = group({ parent: sc });
  S.stage.look({ skyTop: 0x1c1834, skyBottom: 0x342c54, lightCol: 0xffecd0, shadeCol: 0x8c7ec0, rimCol: 0xffa85a, rim: 0.45, groundCol: 0xc8b4bc, fogNear: 60, fogFar: 160 });
  S.stage.light([0.3, 0.75, 0.6], [0, 0.8, -0.6], 5.5);
  const st = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#4f4868'; c.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let i = -1; i < 5; i++) { c.fillStyle = css(mixHex(0x8b82a6, 0x6c648c, hash(r * 13 + i))); c.beginPath(); c.roundRect(i * 128 + (r % 2) * 64 + 3, r * 64 + 3, 122, 58, 8); c.fill(); } }, { repeat: true });
  put(g, geo.plane(18, 9), matte(0xffffff, { map: st.tex, uvScale: [5, 2.5] }), [0, 4.5, -2.6], { cast: false });
  put(g, geo.plane(20, 20), matte(0xffffff, { map: st.tex, uvScale: [5, 5] }), [0, 0, 0], { rot: FLAT_ROT, cast: false });
  const stone = toon(0xa79cbc, { rim: 0.2 }), red = toon(color, { rim: 0 }), gold = toon(C.gold, { rim: 0 });
  // steps + carpet
  const steps = [[3.6, 0.16, 2.2], [2.9, 0.32, 1.6], [2.2, 0.48, 1.05]];
  steps.forEach(([w, h, d]) => {
    put(g, geo.rbox(w, h, d, 0.03), stone, [0, h / 2, -2.6 + d / 2]);
    put(g, geo.box(1.15, 0.012, 0.3), red, [0, h + 0.006, -2.6 + d - 0.15], { cast: false });
    put(g, geo.box(1.15, 0.155, 0.012), red, [0, h - 0.08, -2.6 + d + 0.004], { cast: false });
  });
  put(g, geo.box(1.15, 0.012, 7), red, [0, 0.008, 3.1], { cast: false });
  for (const s of [-1, 1]) put(g, geo.box(0.07, 0.014, 7), gold, [s * 0.5, 0.01, 3.1], { cast: false });
  const th = throne({ parent: g, pos: [0, 0.48, -2.05], color });
  const throneSeat = [0, 0.48 + th.seat[1], -2.05 + th.seat[2]];
  // columns, banners, torches
  const flames = [];
  for (const s of [-1, 1]) {
    for (const [x, z] of [[3.3, -2.2], [4.3, 0.4]]) { put(g, geo.cyl(0.3, 0.34, 6, 20), stone, [s * x, 3, z]); put(g, geo.rbox(0.86, 0.3, 0.86, 0.06), stone, [s * x, 0.15, z]); }
    const b = group({ parent: g, pos: [s * 2.05, 2.15, -2.52] });
    put(b, geo.rbox(0.86, 1.9, 0.05, 0.02), toon(color), [0, 0, 0]);
    put(b, geo.cone(0.43, 0.36, 4), toon(color), [0, -1.1, 0], { rot: [PI, PI / 4, 0], scale: [1.4, 1, 0.06] });
    put(b, geo.circle(0.24, 32), gold, [0, 0.25, 0.031], { cast: false });
    put(b, geo.cyl(0.035, 0.035, 1.05, 10), gold, [0, 0.99, 0.03], { rot: [0, 0, PI / 2] });
    const t = group({ parent: g, pos: [s * 1.3, 1.6, -2.45] });
    put(t, geo.cyl(0.06, 0.035, 0.3, 10), toon(C.woodD), [0, 0, 0]);
    put(t, geo.cyl(0.11, 0.07, 0.09, 14), toon(0x3a3a48), [0, 0.18, 0]);
    const f1 = put(t, geo.sphere(0.09, 14, 12), flatMat(0xff8a2a), [0, 0.3, 0], { scale: [0.85, 1.4, 0.85], cast: false });
    const f2 = put(t, geo.sphere(0.05, 12, 10), flatMat(0xffe070), [0, 0.28, 0.07], { scale: [0.8, 1.4, 0.8], cast: false });
    const gl = glow(0xff9a3a, 1.8, 0.45, { parent: t, pos: [0, 0.32, 0.12] });
    flames.push([f1, f2, gl]);
  }
  const sl = spotlight({ parent: g, color: 0xfff0c8, from: [0, 4.8, -0.2], radius: 0.95, opacity: 0.1, poolOpacity: 0.12, lamp: false });
  sl.root.position.y = 0.48; sl.aim(0, -1.95);
  const update = (t) => flames.forEach(([a, b, gl], i) => { const k = noise1(t * 8, i + 1), k2 = noise1(t * 11, i + 7); a.scale.set(0.85, 1.4 + 0.3 * k, 0.85); a.rotation.z = 0.15 * k2; b.scale.y = 1.4 + 0.3 * k2; gl.material.opacity = 0.42 + 0.08 * k; });
  return { root: g, throne: th.root, throneSeat, spot: sl, update,
    anchors: { main: [0, 0, 0.8], throneSeat, throne: [0, 0.48, -2.05], left: [-1.6, 0, 0], right: [1.6, 0, 0], step: [0, 0.16, -0.55] },
    cams: { wide: { pos: [0, 1.8, 6.4], target: [0, 1.3, -1.6], fov: 32 }, throne: { pos: [0.5, 1.5, 1.8], target: [0, 1.25, -2], fov: 34 }, low: { pos: [-2.0, 0.6, 3.8], target: [0, 1.35, -2], fov: 34 } } };
}

// ───────────────────────── 11. curtain theatre ─────────────────────────
export function curtainStage(S, opts = {}) {
  const { label = 'THE DATA', color = 0xc92f3c } = opts, sc = S.scene, g = group({ parent: sc });
  S.stage.look({ skyTop: 0x140c28, skyBottom: 0x22143c, lightCol: 0xfff0d8, shadeCol: 0x9c80c8, rimCol: 0xffb070, rim: 0.45, groundCol: 0xd0b8c0, fogNear: 60, fogFar: 160 });
  S.stage.light([0.22, 0.72, 0.66], [0, 0.6, 0], 5);
  const wt = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#b4764a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { const x = i * w / 12; c.fillStyle = `rgba(70,28,10,${0.2 * hash(i)})`; c.fillRect(x, 0, w / 12, h); c.fillStyle = 'rgba(60,22,8,0.5)'; c.fillRect(x, 0, 2, h); c.fillRect(x, hash(i + 5) * h, w / 12, 2); } });
  put(g, geo.plane(8, 4.6), matte(0xffffff, { map: wt.tex }), [0, 0, -0.9], { rot: FLAT_ROT, cast: false });
  put(g, geo.box(8, 0.5, 0.1), toon(0x5a2430, { rim: 0 }), [0, -0.25, 1.45], { cast: false });
  floor(g, 0x241430, { y: -0.5 });
  put(g, geo.plane(14, 8), matte(0x1a0f30), [0, 3.5, -3.2], { cast: false });
  // glow backdrop behind the curtain (the reveal)
  sign(g, 6, 3.4, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h * 0.65, 0, w / 2, h * 0.65, w * 0.55); gr.addColorStop(0, '#fff0b8'); gr.addColorStop(0.35, '#d98ac0'); gr.addColorStop(1, '#2c1a5c'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.translate(w / 2, h * 0.65); c.fillStyle = 'rgba(255,240,200,0.14)'; for (let i = 0; i < 24; i += 2) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, w, i / 24 * PI * 2, (i + 1) / 24 * PI * 2); c.fill(); } }, [0, 1.7, -2.4]);
  const curt = curtain({ parent: g, w: 3.6, h: 2.75, color, pos: [0, 0, -0.95] });
  for (const s of [-1, 1]) curtain({ parent: g, w: 1.3, h: 3.6, color: 0x8a1f3d, valance: false, pos: [s * 2.65, 0, -0.75] });
  put(g, geo.rbox(7, 0.5, 0.3, 0.1), toon(0x8a1f3d), [0, 3.35, -0.7]);
  for (let i = -5; i <= 5; i++) { const x = i * 0.52; put(g, geo.sphere(0.09, 14, 10), toon(0x3a2a20), [x, 0.02, 1.3], { scale: [1, 0.8, 1] }); put(g, geo.sphere(0.045, 10, 8), flatMat(0xffe6a0), [x, 0.08, 1.27], { cast: false }); glow(0xffc86a, 0.4, 0.4, { parent: g, pos: [x, 0.1, 1.27] }); }
  // easel with title card
  const easel = group({ parent: g, pos: [-2.05, 0, 0.25], rot: [0, 0.22, 0] }), wm = toon(C.woodL);
  for (const s of [-1, 1]) put(easel, geo.rbox(0.07, 1.25, 0.07, 0.025), wm, [s * 0.36, 0.6, 0], { rot: [0, 0, s * 0.1] });
  put(easel, geo.rbox(0.07, 1.2, 0.07, 0.025), wm, [0, 0.57, -0.27], { rot: [0.32, 0, 0] });
  put(easel, geo.rbox(1.0, 0.06, 0.14, 0.02), wm, [0, 0.55, 0.07]);
  put(easel, geo.rbox(1.02, 0.72, 0.05, 0.02), toon(C.gold), [0, 0.95, 0.07]);
  let L = label;
  const drawL = (c, w, h) => { c.fillStyle = '#fbf3df'; c.fillRect(0, 0, w, h); const ws = L.split(' '), two = ws.length > 1 && L.length > 7, lines = two ? [ws.slice(0, Math.ceil(ws.length / 2)).join(' '), ws.slice(Math.ceil(ws.length / 2)).join(' ')] : [L]; lines.forEach((ln, i) => text(c, ln, w / 2, h / 2 + (i - (lines.length - 1) / 2) * h * 0.36 + 4, h * 0.34, '#2a2440', w * 0.88)); };
  const card = sign(easel, 0.92, 0.62, drawL, [0, 0.95, 0.098], { dynamic: true });
  const setLabel = (s) => { L = s; card.draw(drawL); };
  const sl = spotlight({ parent: g, color: 0xffe0b0, from: [1.6, 3.8, 1.8], radius: 0.9, opacity: 0.1, poolOpacity: 0.14, lamp: false });
  sl.aim(0, 0);
  return { root: g, curtain: curt, setOpen: curt.setOpen, easel, setLabel, spot: sl,
    anchors: { main: [1.3, 0, 0.4], reveal: [0, 0, -1.6], easel: [-2.05, 0, 0.25], center: [0, 0, 0.2], presenter: [1.3, 0, 0.4] },
    cams: { wide: { pos: [0, 1.55, 7], target: [0, 1.25, -0.6], fov: 33 }, reveal: { pos: [0, 1.15, 3.0], target: [0, 1.05, -1.4], fov: 33 }, easel: { pos: [-1.3, 1.15, 3.1], target: [-1.9, 0.9, 0.2], fov: 32 } } };
}
export const courtTheatre = curtainStage;

// ───────────────────────── 12. server hall (inside the AI) ─────────────────────────
export function server(S, opts = {}) {
  const sc = S.scene, g = group({ parent: sc });
  S.stage.look({ skyTop: 0x080c20, skyBottom: 0x141c44, lightCol: 0xeef4ff, shadeCol: 0x7c8cd0, rimCol: 0x63f5e1, rim: 0.7, groundCol: 0xa0b0e0, fogCol: 0x16285a, fogNear: 7, fogFar: 30 });
  S.stage.light([0.3, 0.8, 0.52], [0, 0.4, 0], 4.5);
  floor(g, 0x141c40, { w: 40, d: 60, z: -10 });
  pool(g, 2.4, 0x2fbfae, 0.22, [0, 0.008, 0]);
  const strip = flatMat(C.mint), dim = flatMat(0x2a6a80);
  put(g, geo.plane(0.05, 40), strip, [-1.72, 0.01, -12], { rot: FLAT_ROT, cast: false });
  put(g, geo.plane(0.05, 40), strip, [1.72, 0.01, -12], { rot: FLAT_ROT, cast: false });
  pool(g, 1, 0x63f5e1, 0.22, [-1.9, 0.012, -4]).scale.set(1, 12, 1);
  pool(g, 1, 0x63f5e1, 0.22, [1.9, 0.012, -4]).scale.set(1, 12, 1);
  for (let i = 1; i < 16; i++) put(g, geo.plane(3.4, 0.02), dim, [0, 0.009, 4 - i * 1.6], { rot: FLAT_ROT, cast: false });
  // racks: two aisle walls + outer rows, receding into haze (instanced)
  const lists = [[], [], []], bodies = [];
  for (let row = 0; row < 2; row++) for (const s of [-1, 1]) for (let i = 0; i < 18; i++) {
    const x = s * (2.35 + row * 2.3), z = 1.2 - i * 1.15, ry = -s * (PI / 2 - 0.5);
    bodies.push([[x, 1.0 + row * 0.25, z], [0, ry, 0]]);
    lists[(i * 2 + row + (s > 0 ? 1 : 0)) % 3].push([[x + Math.sin(ry) * 0.303, 1.02 + row * 0.25, z + Math.cos(ry) * 0.303], [0, ry, 0]]);
  }
  instances(g, geo.rbox(0.8, 2.0, 0.6, 0.05), toon(0x252d52, { rim: 0.8 }), bodies);
  const fronts = lists.map((l, k) => { const m = flatMat(0xffffff, { map: rackFront(k + 2) }); instances(g, geo.plane(0.66, 1.82), m, l, false); return m; });
  for (let i = 0; i < 18; i += 3) for (const s of [-1, 1]) glow(0x63f5e1, 1.1, 0.2, { parent: g, pos: [s * 2.1, 2.05, 1.2 - i * 1.15] });
  glow(0x4fd0ff, 9, 0.28, { parent: g, pos: [0, 1.4, -17] });
  // data streaks flowing toward the camera along the floor lines
  const streaks = [];
  for (let i = 0; i < 14; i++) streaks.push(put(g, geo.rbox(0.035, 0.015, 0.7, 0.007), flatMat(0xd8fff8), [(i % 2 ? 1 : -1) * 1.72, 0.02, 0], { cast: false }));
  const update = (t, speed = 1) => {
    streaks.forEach((m, i) => { const u = (hash(i) + t * speed * (0.16 + 0.1 * hash(i + 4))) % 1; m.position.z = -18 + u * 23; });
    fronts.forEach((m, k) => m.color.setScalar(0.82 + 0.3 * Math.sin(t * speed * 4 + k * 2.1)));
  };
  update(0);
  return { root: g, update,
    anchors: { main: [0, 0, 0], left: [-0.9, 0, 0], right: [0.9, 0, 0], counter: [0, 2.2, -1.5], far: [0, 0, -5] },
    cams: { wide: { pos: [0, 1.7, 6.4], target: [0, 1.0, -2], fov: 34 }, mid: { pos: [0.5, 1.1, 3.4], target: [0, 0.9, -0.5], fov: 34 }, high: { pos: [0, 4.2, 6], target: [0, 0.4, -3], fov: 36 } } };
}
