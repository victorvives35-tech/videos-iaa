// Pet-world props, wearables and set pieces (film 2). name(opts) → Group (static) or { root, … } when it moves.
// Every builder accepts parent, pos, rot, scale. Wearables are built in the slot space of the rig they are for,
// so the attach call needs no offsets. See docs/api/petkit.md.
import { THREE, toon, mesh, group, geo, clamp, lerp, smooth, hash, noise1, V3, canvasTex, glow, Hose, track } from './core.js';
import { FONT } from './overlay.js';
import { C, css } from './palette.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { phone } from './props.js';

const PI = Math.PI, TAU = PI * 2, DEG = PI / 180;
const GOLD = C.gold, KRAFT = 0xd2a871, KRAFTD = 0xb88c58, CARD = 0xc99f68, TAPE = 0xf3e6c0, DARK = 0x2a2438, CREAM = 0xfff4dc, STEEL = 0xc3c9d6, INK = '#1d1420';
const DS = { side: THREE.DoubleSide };
const METAL = { spec: 0.7, shin: 30 };
const SHINY = { spec: 0.5, shin: 40 };
const tint = (hex, k) => new THREE.Color(hex).lerp(new THREE.Color(0xffffff), k).getHex();
const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();

// ───────── helpers ─────────
const root = (o = {}) => group({ pos: o.pos, rot: o.rot, scale: o.scale, parent: o.parent });
const mat4 = (pos = [0, 0, 0], rot = [0, 0, 0], scale = 1) => {
  const s = Array.isArray(scale) ? scale : [scale, scale, scale];
  return new THREE.Matrix4().compose(V3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V3(...s));
};
const aimRot = (dir, from = [0, 1, 0]) => {
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(...from), V3(...dir).normalize()));
  return [e.x, e.y, e.z];
};
/** collect static parts and merge them into one mesh per material; at() nests a transform */
function bag() {
  const m = new Map(); let M = null;
  const b = {
    at(pos, rot, scale, fn) { const prev = M, T = mat4(pos, rot, scale); M = prev ? prev.clone().multiply(T) : T; fn(b); M = prev; return b; },
    add(g, color, pos, rot, scale, mo = null) {
      const key = color + JSON.stringify(mo);
      if (!m.has(key)) m.set(key, { color, mo, list: [] });
      const c = g.index ? g.toNonIndexed() : g.clone();
      for (const k of Object.keys(c.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') c.deleteAttribute(k);
      c.clearGroups();
      const T = mat4(pos, rot, scale); if (M) T.premultiply(M);
      c.applyMatrix4(T);
      m.get(key).list.push(c);
      return b;
    },
    box(w, h, d, r, color, pos, rot, mo) { return b.add(r > 0 ? geo.rbox(w, h, d, r, 3) : geo.box(w, h, d), color, pos, rot, 1, mo); },
    cyl(rt, rb, h, color, pos, rot, mo, seg = 20) { return b.add(geo.cyl(rt, rb, h, seg), color, pos, rot, 1, mo); },
    ball(r, color, pos, scale = 1, rot, mo) { return b.add(geo.sphere(r, 18, 12), color, pos, rot, scale, mo); },
    dot(r, color, pos, scale = 1, mo) { return b.add(geo.sphere(r, 8, 6), color, pos, undefined, scale, mo); },
    tor(r, t, color, pos, rot, arc = TAU, mo) { return b.add(geo.torus(r, t, 8, 28, arc), color, pos, rot, 1, mo); },
    cap(r, len, color, pos, rot, scale = 1, mo) { return b.add(geo.capsule(r, len, 5, 12), color, pos, rot, scale, mo); },
    /** tapered cylinder from a (radius r0) to c (radius r1) */
    beam(a, c, r0, r1, color, mo, seg = 10) {
      const A = V3(...a), d = V3(...c).sub(A), L = d.length();
      return b.add(geo.cyl(r1, r0, 1, seg), color, A.addScaledVector(d, 0.5).toArray(), aimRot(d.toArray()), [1, L, 1], mo);
    },
    /** geometry whose local `from` axis (default +Y) is turned to dir */
    aim(g, color, pos, dir, o = {}) { return b.add(g, color, pos, aimRot(dir, o.from), o.scale ?? 1, o.mo); },
    /** round tube through points */
    tube(pts, r, color, mo, o = {}) {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)), !!o.closed);
      b.add(new THREE.TubeGeometry(curve, o.segs ?? pts.length * 4, r, o.radial ?? 8, !!o.closed), color, undefined, undefined, 1, mo);
      if (o.caps) { b.dot(r, color, pts[0], 1, mo); b.dot(r, color, pts[pts.length - 1], 1, mo); }
      return b;
    },
    build(parent, o = {}) {
      const out = [];
      for (const { color, mo, list } of m.values()) {
        const g = list.length > 1 ? mergeGeometries(list) : list[0];
        out.push(mesh(track(g), toon(color, mo || {}), { parent, cast: o.cast }));
      }
      return out;
    },
  };
  return b;
}
function rawGeo(pos, idx, uv) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv && uv.length ? uv : new Array((pos.length / 3) * 2).fill(0), 2));
  if (idx) g.setIndex(idx);
  g.computeVertexNormals();
  return track(g);
}
/** (nu × nv) quad grid from fn(u, v, i, j) → [x, y, z]; faces point along ∂u × ∂v */
function grid(nu, nv, fn, uvFn) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv; pos.push(...fn(u, v, i, j)); uv.push(...(uvFn ? uvFn(u, v, i, j) : [u, v]));
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  return rawGeo(pos, idx, uv);
}
/** rounded-rectangle loft through rings [{ y, w, d, r, x, z }]: rings going up face outward, going back down face inward */
function loft(rings, o = {}) {
  const K = o.k ?? 6, N = K * 4, pos = [], uv = [], idx = [];
  const P = (R, j) => {
    const q = Math.floor(j / K) % 4, a = q * PI / 2 + ((j % K) / (K - 1)) * PI / 2, r = Math.min(R.r ?? 0.05, R.w / 2, R.d / 2);
    return [(R.x ?? 0) + (q === 0 || q === 3 ? 1 : -1) * (R.w / 2 - r) + r * Math.cos(a), R.y, (R.z ?? 0) + (q < 2 ? 1 : -1) * (R.d / 2 - r) + r * Math.sin(a)];
  };
  rings.forEach((R, i) => { for (let j = 0; j <= N; j++) { pos.push(...P(R, j % N)); uv.push(j / N, i / (rings.length - 1)); } });
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < N; j++) {
    const a = i * (N + 1) + j, b = a + N + 1, c = a + 1, d = b + 1;
    idx.push(a, b, c, b, d, c);
  }
  const cap = (i, up) => {
    const R = rings[i], c0 = pos.length / 3; pos.push(R.x ?? 0, R.y, R.z ?? 0); uv.push(0.5, 0.5);
    for (let j = 0; j <= N; j++) { pos.push(...P(R, j % N)); uv.push(0, 0); }
    for (let j = 0; j < N; j++) up ? idx.push(c0, c0 + j + 2, c0 + j + 1) : idx.push(c0, c0 + j + 1, c0 + j + 2);
  };
  if (o.capTop) cap(rings.length - 1, true);
  if (o.capBottom) cap(0, false);
  return rawGeo(pos, idx, uv);
}
/** flat strap of width w and thickness th along a curve through pts; outFn(p) → the side that faces away from the body */
function bandGeo(pts, w, th, outFn, closed) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)), !!closed), n = pts.length * 6, pos = [], idx = [];
  const t = V3(), out = V3(), side = V3();
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = curve.getPoint(u); curve.getTangent(u, t);
    out.set(...outFn(p)); out.addScaledVector(t, -out.dot(t)).normalize(); side.crossVectors(t, out);
    for (const [a, c] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) pos.push(p.x + side.x * a * w / 2 + out.x * c * th / 2, p.y + side.y * a * w / 2 + out.y * c * th / 2, p.z + side.z * a * w / 2 + out.z * c * th / 2);
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4, c = a + 4, d = b + 4; idx.push(a, b, c, b, d, c); }
  return rawGeo(pos, idx);
}
/** wrapped, auto-fitted text */
function fit(c, text, x, y, maxW, maxH, px, color = INK, weight = 900) {
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  const words = String(text).split(' ');
  let lines;
  for (; px > 8; px *= 0.92) {
    c.font = `${weight} ${px}px ${FONT}`; lines = [''];
    for (const w of words) {
      const cur = lines[lines.length - 1], next = cur ? cur + ' ' + w : w;
      if (c.measureText(next).width > maxW && cur) lines.push(w); else lines[lines.length - 1] = next;
    }
    if (lines.length * px * 1.08 <= maxH && lines.every((l) => c.measureText(l).width <= maxW)) break;
  }
  lines.forEach((l, i) => c.fillText(l, x, y + (i - (lines.length - 1) / 2) * px * 1.08));
}
/** flat textured quad */
function decal(w, h, tex, parent, pos, rot, o = {}) {
  return mesh(geo.plane(w, h), toon(0xffffff, { map: tex, flat: o.flat ?? 0.75, rim: 0, shade: 0.5, transparent: o.transparent, side: o.side, polygonOffset: 1 }), { parent, pos, rot, cast: false });
}
function card(w, h, draw, parent, pos, rot, o = {}) {
  const k = 512 / Math.max(w, h);
  const c = canvasTex(Math.round(w * k), Math.round(h * k), (x, W, H) => { x.clearRect(0, 0, W, H); draw(x, W, H); }, { dynamic: !!o.dynamic });
  return { c, mesh: decal(w, h, c.tex, parent, pos, rot, o) };
}
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const pawPic = (c, x, y, s, col) => {
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y + s * 0.18, s * 0.34, s * 0.28, 0, 0, TAU); c.fill();
  for (const [dx, dy] of [[-0.36, -0.12], [-0.13, -0.38], [0.13, -0.38], [0.36, -0.12]]) { c.beginPath(); c.ellipse(x + dx * s, y + dy * s, s * 0.115, s * 0.15, 0, 0, TAU); c.fill(); }
};
const bonePic = (c, x, y, s, col) => {
  c.fillStyle = col; c.fillRect(x - s * 0.5, y - s * 0.12, s, s * 0.24);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { c.beginPath(); c.arc(x + sx * s * 0.5, y + sy * s * 0.14, s * 0.17, 0, TAU); c.fill(); }
};
let _soft = null, _wisp = null;
function softTex() {
  if (_soft) return _soft;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  _soft = new THREE.CanvasTexture(c); _soft.colorSpace = THREE.NoColorSpace;
  return _soft;
}
function wispTex() {
  if (_wisp) return _wisp;
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const x = c.getContext('2d'), im = x.createImageData(256, 64);
  for (let j = 0; j < 64; j++) for (let i = 0; i < 256; i++) {
    const v = (j + 0.5) / 64, u = i / 256, bell = Math.pow(Math.sin(PI * v), 1.6);
    const n = 0.62 + 0.24 * Math.sin(TAU * (u * 2 + 0.25 * Math.sin(TAU * v))) + 0.16 * Math.sin(TAU * (u * 5 + v * 0.7));
    const k = (j * 256 + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = Math.round(255 * clamp(bell * n));
  }
  x.putImageData(im, 0, 0);
  _wisp = new THREE.CanvasTexture(c); _wisp.colorSpace = THREE.NoColorSpace; _wisp.wrapS = THREE.RepeatWrapping;
  return _wisp;
}

// ───────── at home ─────────
/** origin: centre of the base; label faces +Z; 0.36 wide × 0.55 tall × 0.22 deep */
export function kibbleBag(o = {}) {
  const r = root(o), col = o.color ?? C.coral;
  const s = new THREE.Shape();
  s.moveTo(-0.1, 0.03); s.quadraticCurveTo(-0.1, 0, -0.07, 0); s.lineTo(0.07, 0); s.quadraticCurveTo(0.1, 0, 0.1, 0.03);
  s.lineTo(0.1, 0.37); s.quadraticCurveTo(0.1, 0.46, 0.03, 0.5); s.lineTo(-0.03, 0.5); s.quadraticCurveTo(-0.118, 0.44, -0.1, 0.03);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.33, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0.012, -0.165); g.rotateY(-PI / 2);
  mesh(track(g), toon(KRAFT, { rim: 0.3 }), { parent: r });
  const b = bag();
  b.box(0.372, 0.05, 0.075, 0.02, KRAFTD, [0, 0.52, 0.004], [0.1, 0, 0]);
  b.box(0.3, 0.006, 0.004, 0, shade(KRAFTD, 0.8), [0, 0.5, 0.043], [0.1, 0, 0]);
  b.build(r);
  card(0.3, 0.33, (c, W, H) => {
    rr(c, 4, 4, W - 8, H - 8, 26); c.fillStyle = css(col); c.fill();
    c.fillStyle = '#fff6e4'; c.beginPath(); c.arc(W / 2, H * 0.3, W * 0.25, 0, TAU); c.fill();
    pawPic(c, W / 2, H * 0.3, W * 0.3, css(col));
    fit(c, o.label ?? 'dog food', W / 2, H * 0.66, W * 0.86, H * 0.2, H * 0.17, '#ffffff');
    const sub = o.sub ?? 'chunks';
    if (sub) { rr(c, W * 0.2, H * 0.8, W * 0.6, H * 0.115, H * 0.057); c.fillStyle = css(C.yellow); c.fill(); fit(c, sub, W / 2, H * 0.862, W * 0.5, H * 0.09, H * 0.075); }
  }, r, [0, 0.212, 0.1135]);
  return r;
}

/** origin: centre of the base; the name faces +Z and −Z; 0.37 across, 0.095 high → { root, setFood(0..1) } */
export function petBowl(o = {}) {
  const r = root(o), col = o.color ?? C.red, R0 = 0.185, R1 = 0.152, Hh = 0.092, name = o.name ?? 'biscuit';
  mesh(geo.lathe([[R1 + 0.006, Hh - 0.004], [R1 + 0.002, Hh + 0.003], [R1 - 0.01, Hh + 0.003], [R1 - 0.018, Hh - 0.006], [R1 - 0.03, 0.03], [R1 - 0.05, 0.022], [0, 0.022]], 40), toon(col, { spec: 0.35, shin: 30 }), { parent: r });
  const band = canvasTex(1024, 96, (c, W, H) => {
    c.fillStyle = css(col); c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(0, H * 0.8, W, H * 0.09);
    if (name) for (const x of [W / 2, 0, W]) fit(c, name, x, H * 0.43, 250, 64, 56, '#fff6e4');
    for (const x of [W * 0.25, W * 0.75]) bonePic(c, x, H * 0.43, 64, 'rgba(255,246,228,0.85)');
  });
  mesh(track(new THREE.CylinderGeometry(R1 + 0.007, R0, Hh - 0.002, 48, 1, true)), toon(0xffffff, { map: band.tex, spec: 0.35, shin: 30 }), { parent: r, pos: [0, (Hh - 0.002) / 2, 0], rot: [0, PI, 0] });
  const food = group({ parent: r }), f = bag();
  f.ball(0.118, 0x9a5a2c, [0, 0, 0], [1, 0.36, 1]);
  for (let i = 0; i < 26; i++) {
    const a = hash(i * 3.1) * TAU, d = Math.sqrt(hash(i * 7.7)) * 0.1, y = 0.118 * 0.36 * Math.sqrt(Math.max(0, 1 - (d / 0.118) ** 2));
    f.dot(0.017, i % 3 ? 0xb06a34 : 0x7c4420, [Math.cos(a) * d, y, Math.sin(a) * d], [1, 0.8, 1]);
  }
  f.build(food, { cast: false });
  const setFood = (k) => { k = clamp(k); food.visible = k > 0.02; food.position.y = lerp(0.02, 0.066, k); const s = lerp(0.86, 1.02, k); food.scale.set(s, 1, s); };
  setFood(o.food ?? 1);
  return { root: r, setFood };
}

const TOYCOL = { bone: 0x4f9cf0, duck: 0xffd23f, ball: C.coral };
const halfBone = (b, col) => {   // knob end at −X, torn (or joined) end at x = 0
  b.cap(0.03, 0.06, col, [-0.045, 0.045, 0], [0, 0, PI / 2]);
  for (const s of [-1, 1]) b.ball(0.044, col, [-0.09, 0.045, s * 0.032]);
};
const duckBody = (b, col) => {
  b.ball(0.07, col, [0, 0.056, 0], [0.95, 0.8, 1.2]); b.ball(0.03, col, [0, 0.088, -0.074], [0.8, 0.8, 1.2]);
  for (const s of [-1, 1]) b.ball(0.035, tint(col, 0.25), [s * 0.063, 0.062, -0.005], [0.35, 0.6, 1]);
};
const duckHead = (b, col) => {   // origin: centre of the head, beak toward +Z
  b.ball(0.05, col, [0, 0, 0]); b.ball(0.024, C.orange, [0, -0.01, 0.052], [1.1, 0.5, 1.3]);
  for (const s of [-1, 1]) b.dot(0.009, 0x1d1420, [s * 0.022, 0.013, 0.041]);
};
const fluffer = (b, sd) => (x, y, z, s = 1, k = 0) => {
  for (let i = 0; i < 4; i++) b.dot(0.027 * s * (0.75 + 0.5 * hash(k + i * 1.7 + sd)), 0xfffdf4, [x + (hash(k + i * 2.3 + sd) - 0.5) * 0.055 * s, y + hash(k + i * 4.1) * 0.022 * s, z + (hash(k + i * 5.9 + sd) - 0.5) * 0.055 * s]);
};
/** origin: on the floor under the toy; kind 'bone' | 'duck' | 'ball'; about 0.2 m */
export function squeakyToy(o = {}) {
  const r = root(o), kind = o.kind ?? 'bone', col = o.color ?? TOYCOL[kind] ?? TOYCOL.bone, b = bag();
  if (kind === 'duck') { duckBody(b, col); b.at([0, 0.135, 0.045], [0, 0, 0], 1, () => duckHead(b, col)); }
  else if (kind === 'ball') {
    b.ball(0.06, col, [0, 0.06, 0]);
    for (let i = 0; i < 16; i++) { const y = 1 - (i + 0.5) / 8, rad = Math.sqrt(1 - y * y), a = i * 2.39996; b.dot(0.014, tint(col, 0.35), [Math.cos(a) * rad * 0.06, 0.06 + y * 0.06, Math.sin(a) * rad * 0.06]); }
  } else {
    halfBone(b, col); b.at([0, 0, 0], [0, PI, 0], 1, () => halfBone(b, col));
    b.tor(0.031, 0.007, tint(col, 0.35), [0, 0.045, 0], [0, PI / 2, 0]);
  }
  b.build(r);
  return r;
}
/** the same toy torn open, stuffing everywhere; origin: floor, centre of the mess (about 0.5 m across) */
export function toyRemains(o = {}) {
  const r = root(o), kind = o.kind ?? 'bone', col = o.color ?? TOYCOL[kind] ?? TOYCOL.bone, sd = o.seed ?? 1, b = bag(), fluff = fluffer(b, sd);
  if (kind === 'duck') {
    b.at([-0.07, 0, -0.02], [0, 0.4, 0], 1, () => { duckBody(b, col); b.cyl(0.03, 0.03, 0.004, 0x3a2a30, [0, 0.106, 0.04], [0.5, 0, 0]); fluff(0, 0.12, 0.045, 1.1, 3); });
    b.at([0.14, 0.05, 0.07], [0.3, -0.9, 1.35], 1, () => { duckHead(b, col); fluff(0, -0.05, -0.005, 0.8, 5); });
  } else if (kind === 'ball') {
    const sh = new THREE.SphereGeometry(0.06, 18, 9, 0, TAU, 0, PI * 0.55);
    b.add(sh, col, [-0.09, 0.06, 0], [PI, 0, 0.25], 1, DS); b.add(sh, col, [0.11, 0.014, 0.05], [0.25, 0, -0.3], 1, DS);
    fluff(-0.09, 0.05, 0, 1.1, 3);
  } else {
    b.at([-0.03, 0, 0.03], [0, 0.45, 0], 1, () => { halfBone(b, col); fluff(0.03, 0.04, 0, 1, 3); });
    b.at([0.1, 0, -0.05], [0, PI - 0.7, 0], 1, () => { halfBone(b, col); fluff(0.03, 0.04, 0, 0.9, 5); });
  }
  for (let i = 0; i < 7; i++) { const a = hash(i * 2.7 + sd) * TAU, d = 0.1 + hash(i * 6.1 + sd) * 0.17; fluff(Math.cos(a) * d, 0.012, Math.sin(a) * d, 0.55 + 0.45 * hash(i + sd), i * 11); }
  b.cyl(0.02, 0.02, 0.012, 0xbfc5d2, [0.03, 0.006, 0.13]); b.cyl(0.009, 0.009, 0.014, 0x6b7284, [0.03, 0.006, 0.13]);   // the squeaker
  b.build(r);
  return r;
}

/** origin: on the floor under the ball; r 0.055 (toy-sized); userData.core = the ball itself (spin it) */
export function tennisBall(o = {}) {
  const r = root(o), R = o.r ?? 0.055, core = group({ parent: r, pos: [0, R, 0] }), b = bag(), c25 = Math.cos(25 * DEG), s25 = Math.sin(25 * DEG);
  b.add(geo.sphere(R, 24, 16), o.color ?? 0xd9ee3f);
  const seam = new THREE.TorusGeometry(0.661 * R, R * 0.06, 6, 28);
  for (const s of [-1, 1]) {
    b.add(seam, 0xfbfff0, [s * 0.75 * R * c25, 0, 0.75 * R * s25], [0, s * 65 * DEG, 0]);
    b.add(seam, 0xfbfff0, [0, s * 0.75 * R * c25, -0.75 * R * s25], [-s * 115 * DEG, 0, 0]);
  }
  b.build(core); r.userData.core = core;
  return r;
}

/** one limp sock lying on the floor, about 0.3 m; origin: floor under the heel */
export function sock(o = {}) {
  const r = root(o), col = o.color ?? 0xf4f1ea, acc = o.accent ?? (o.color !== undefined ? CREAM : C.red), b = bag();
  const P = [[-0.17, 0, -0.035], [-0.09, 0, -0.012], [-0.02, 0, 0], [0.035, 0, 0.03], [0.07, 0, 0.085], [0.085, 0, 0.15]], d = V3(0.08, 0, 0.023).normalize().toArray();
  const along = (s) => [P[0][0] + d[0] * s, 0, P[0][2] + d[2] * s];
  b.at([0, 0.019, 0], [0, 0, 0], [1, 0.44, 1], () => {
    b.tube(P, 0.043, col, null, { segs: 28, radial: 10 });
    b.ball(0.0445, acc, [0.086, 0, 0.158]); b.ball(0.047, acc, [0.012, 0, -0.012]);
    b.aim(geo.cyl(0.047, 0.047, 0.055, 16), col, along(0.0275), d);
    if (o.stripes !== false) for (const s of [0.075, 0.105]) b.aim(geo.torus(0.0438, 0.007, 6, 20), acc, along(s), d, { from: [0, 0, 1] });
    b.aim(geo.circle(0.042, 16), 0x3a3340, along(-0.001), [-d[0], 0, -d[2]], { from: [0, 0, 1] });
  });
  b.build(r);
  return r;
}

/** bolster bed, 1.13 × 0.93 m, opening toward +Z; userData.lie = where the Dog's origin goes when it lies in it */
export function dogBed(o = {}) {
  const r = root(o), col = o.color ?? 0x4a86e0, b = bag(), R = 0.36, T = 0.105, a0 = -52 * DEG, arc = 284 * DEG;
  b.add(geo.cyl(0.43, 0.45, 0.07, 32), shade(col, 0.72), [0, 0.035, 0], [0, 0, 0], [1.22, 1, 1]);
  b.at([0, 0.1, 0], [-PI / 2, 0, 0], [1.22, 1, 0.8], () => {
    b.add(geo.torus(R, T, 12, 40, arc), col, [0, 0, 0], [0, 0, a0]);
    for (const a of [a0, a0 + arc]) b.ball(T, col, [R * Math.cos(a), R * Math.sin(a), 0]);
  });
  b.ball(0.33, o.cushion ?? CREAM, [0, 0.075, 0.02], [1.2, 0.2, 1]);
  b.build(r); r.userData.lie = [0, 0.1, 0.03];
  return r;
}

/** shipping box; origin: centre of the base; open: true | false | 0..1; userData.inner = { w, d, y } */
export function cardboardBox(o = {}) {
  const r = root(o), w = o.w ?? 0.5, h = o.h ?? 0.32, d = o.d ?? 0.4, th = 0.012, b = bag(), col = o.color ?? CARD;
  const open = o.open === undefined || o.open === true ? 1 : o.open === false ? 0 : clamp(o.open), fl = Math.min(w, d) / 2 - 0.004, shut = open < 0.05;
  b.box(w, th, d, 0, col, [0, th / 2, 0]);
  b.box(w - 2 * th, 0.002, d - 2 * th, 0, shade(col, 0.8), [0, th + 0.001, 0]);
  for (const s of [-1, 1]) {
    b.box(w, h, th, 0, col, [0, h / 2, s * (d / 2 - th / 2)]); b.box(th, h, d - 2 * th, 0, col, [s * (w / 2 - th / 2), h / 2, 0]);
    b.box(0.003, 0.07, 0.055, 0, TAPE, [s * (w / 2 + 0.001), 0.035, 0]);
  }
  // flaps hinge on the top edges: 0 = standing straight up, + = tipped outward, −90° = folded shut
  const A = [1.95, 0.45, 1.0, 1.15].map((a, i) => lerp(-PI / 2, a + (hash(i * 3.7 + (o.seed ?? 1)) - 0.5) * 0.25, open));
  b.at([0, h, d / 2 - th / 2], [A[0], 0, 0], 1, () => b.box(w - 0.004, fl, th, 0, col, [0, fl / 2, 0]));
  b.at([0, h, -d / 2 + th / 2], [-A[1], 0, 0], 1, () => b.box(w - 0.004, fl, th, 0, col, [0, fl / 2, 0]));
  b.at([w / 2 - th / 2, h - (shut ? th : 0), 0], [0, 0, -A[2]], 1, () => b.box(th, fl, d - 0.004, 0, col, [0, fl / 2, 0]));
  b.at([-w / 2 + th / 2, h - (shut ? th : 0), 0], [0, 0, A[3]], 1, () => b.box(th, fl, d - 0.004, 0, col, [0, fl / 2, 0]));
  if (shut) { b.box(w + 0.004, 0.003, 0.055, 0, TAPE, [0, h + th / 2 + 0.002, 0]); for (const s of [-1, 1]) b.box(0.003, 0.07, 0.055, 0, TAPE, [s * (w / 2 + 0.002), h - 0.03, 0]); }
  b.build(r);
  const cw = w * 0.86, ch = h * 0.62, ink = 'rgba(84,56,28,0.85)';
  const c = card(cw, ch, (x, W, H) => {
    x.fillStyle = ink;
    for (const ax of [W * 0.1, W * 0.24]) { x.beginPath(); x.moveTo(ax, H * 0.1); x.lineTo(ax - H * 0.11, H * 0.28); x.lineTo(ax + H * 0.11, H * 0.28); x.closePath(); x.fill(); x.fillRect(ax - H * 0.04, H * 0.27, H * 0.08, H * 0.22); }
    x.fillRect(W * 0.04, H * 0.55, W * 0.27, H * 0.04);
    if (o.label) fit(x, o.label, W * 0.68, H * 0.3, W * 0.56, H * 0.5, H * 0.34, ink);
    x.fillStyle = '#fbf6ea'; rr(x, W * 0.56, H * 0.62, W * 0.38, H * 0.32, 8); x.fill();
    x.fillStyle = '#2b2430'; for (let i = 0; i < 16; i++) x.fillRect(W * 0.59 + i * W * 0.02, H * 0.67, W * 0.006 * (1 + (hash(i) > 0.5 ? 1 : 0)), H * 0.14);
    x.fillRect(W * 0.59, H * 0.85, W * 0.2, H * 0.03);
  }, r, [0, h * 0.44, d / 2 + 0.0015], [0, 0, 0], { transparent: true });
  decal(cw, ch, c.c.tex, r, [0, h * 0.44, -d / 2 - 0.0015], [0, PI, 0], { transparent: true });
  r.userData.inner = { w: w - 2 * th, d: d - 2 * th, y: th };
  return r;
}

const BTN = [C.red, C.yellow, 0x4f9cf0, C.green, C.purple, C.orange, C.pink, C.sky];
/** talking-button floor mat; origin: centre on the floor, labels read from +Z → { root, press(i, k), spots, spot(i), n } */
export function soundboard(o = {}) {
  const r = root(o), words = o.words ?? ['outside', 'play', 'food', 'walk', 'love you', 'later'], cols = o.cols ?? 3, n = words.length, rows = Math.ceil(n / cols);
  const PX = 0.27, PZ = 0.3, TILT = 50 * DEG, b = bag(), spots = [], btn = [], lg = [];
  b.box(cols * PX + 0.07, 0.024, rows * PZ + 0.07, 0.012, o.color ?? 0x5a6699, [0, 0.012, 0]);
  const capG = geo.lathe([[0.086, 0], [0.086, 0.02], [0.08, 0.034], [0.062, 0.045], [0.034, 0.051], [0, 0.053]], 28), ringG = geo.cyl(0.108, 0.114, 0.03, 28);
  const lab = canvasTex(256 * n, 96, (c, W, H) => { words.forEach((wd, i) => { c.fillStyle = '#fff6e4'; c.fillRect(i * 256, 0, 256, H); fit(c, wd, i * 256 + 128, H / 2 + 2, 232, 84, 62); }); });
  words.forEach((wd, i) => {
    const x = (i % cols - (cols - 1) / 2) * PX, z = (Math.floor(i / cols) - (rows - 1) / 2) * PZ - 0.03, colr = (o.colors ?? BTN)[i % BTN.length];
    const ringM = toon(shade(colr, 0.5), { rim: 0.2 });
    mesh(ringG, ringM, { parent: r, pos: [x, 0.039, z] });
    const cap = mesh(capG, toon(colr, { spec: 0.35, shin: 30 }), { parent: r, pos: [x, 0.05, z] });
    const gl = glow(colr, 0.42, 0, { parent: r, pos: [x, 0.09, z] });
    btn.push({ cap, ringM, gl, col: new THREE.Color(colr) }); spots.push([x, 0.103, z]);
    b.at([x, 0.026, z + 0.158], [-TILT, 0, 0], 1, () => b.box(0.2, 0.074, 0.01, 0.004, CREAM, [0, 0.037, 0]));
    const g = new THREE.PlaneGeometry(0.19, 0.066), uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / n);
    g.applyMatrix4(mat4([x, 0.026, z + 0.158], [-TILT, 0, 0]).multiply(mat4([0, 0.037, 0.0058])));
    lg.push(g);
  });
  b.build(r);
  mesh(track(mergeGeometries(lg)), toon(0xffffff, { map: lab.tex, flat: 0.75, rim: 0, shade: 0.5 }), { parent: r, cast: false });
  const press = (i, k = 1) => { const B = btn[i]; if (!B) return; k = clamp(k); B.cap.position.y = 0.05 - 0.022 * k; B.ringM.emissive.copy(B.col).multiplyScalar(0.85 * k); B.gl.material.opacity = 0.55 * k; };
  return { root: r, press, spots, n, spot(i) { r.updateWorldMatrix(true, false); return r.localToWorld(V3(...spots[i])).toArray(); } };
}

const snapClip = (b, p, d) => {   // gold snap hook at the end of a lead: p = rope end, d = unit direction
  const at = (s) => [p[0] + d[0] * s, p[1] + d[1] * s, p[2] + d[2] * s];
  b.aim(geo.cyl(0.016, 0.016, 0.03, 12), GOLD, at(0.012), d, { mo: METAL });
  b.aim(geo.torus(0.022, 0.007, 6, 18), GOLD, at(0.05), d, { scale: [0.8, 1.35, 1], mo: METAL });
};
/** coiled on the floor (origin: centre of the coil) or, with hang: true, hanging from its own wall hook (origin: the hook, wall behind at −Z) */
export function leash(o = {}) {
  const r = root(o), len = o.len ?? 1.2, col = o.color ?? C.red, R = 0.014, b = bag();
  if (o.hang) {
    const L = Math.max(0.2, len - 0.36), z = 0.05, pts = [];
    b.box(0.09, 0.12, 0.014, 0.006, C.woodL, [0, 0, 0.007]);
    b.beam([0, 0, 0.01], [0, 0.012, 0.085], 0.013, 0.013, STEEL, METAL); b.ball(0.02, STEEL, [0, 0.014, 0.088], 1, undefined, METAL);
    b.add(geo.torus(0.062, R, 8, 28), col, [0, -0.05, z], [0, 0.25, 0]);
    b.cyl(0.02, 0.02, 0.05, shade(col, 0.7), [0, -0.125, z]);
    for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([Math.sin(u * 5) * 0.014 * u, -0.14 - u * L, z - 0.012 * u]); }
    b.tube(pts, R, col, null, { segs: 24 });
    snapClip(b, pts[8], [0, -1, 0]);
  } else {
    const p = 0.034, r0 = 0.05, L = Math.max(0.3, len - 0.34), T = (-TAU * r0 + Math.sqrt((TAU * r0) ** 2 + 4 * p * PI * L)) / (2 * p * PI), n = Math.ceil(T * 14), pts = [];
    for (let i = 0; i <= n; i++) { const a = (i / n) * T * TAU, rad = r0 + p * a / TAU; pts.push([Math.cos(a) * rad, R, Math.sin(a) * rad]); }
    const aT = T * TAU, e = pts[n], tx = -Math.sin(aT), tz = Math.cos(aT);
    pts.push([e[0] + tx * 0.05, R, e[2] + tz * 0.05], [e[0] + tx * 0.1, R, e[2] + tz * 0.1]);
    b.tube(pts, R, col, null, { segs: n * 3 });
    snapClip(b, pts[pts.length - 1], [tx, 0, tz]);
    b.add(geo.torus(0.068, R, 8, 28), col, [0.01, 0.052, -0.012], [PI / 2 - 0.38, 0, 0.2]);
    b.cyl(0.02, 0.02, 0.05, shade(col, 0.7), [0.06, 0.03, 0.03], [0.5, 0, 0.9]);
  }
  b.build(r);
  return r;
}

// ───────── wearables: Dog ─────────
/** cone of shame, built in the Dog's `head` slot space: dog.attach(vetCone(), 'head') */
export function vetCone(o = {}) {
  const r = root(o), g = group({ parent: r, pos: [0, -0.292, -0.131], rot: [55 * DEG, 0, 0] }), L = o.len ?? 0.4, r0 = 0.17, r1 = o.r ?? 0.4, trim = o.trim ?? C.skyD, b = bag();
  mesh(track(new THREE.CylinderGeometry(r1, r0, L, 40, 1, true)), toon(o.color ?? 0xeef6ff, { transparent: true, opacity: o.opacity ?? 0.46, side: THREE.DoubleSide, spec: 0.5, shin: 30, rim: 0.8 }), { parent: g, pos: [0, L / 2, 0], cast: false });
  b.add(new THREE.TorusGeometry(r1, 0.012, 6, 44), trim, [0, L, 0], [PI / 2, 0, 0]);
  b.add(new THREE.TorusGeometry(r0, 0.02, 8, 32), trim, [0, 0, 0], [PI / 2, 0, 0]);
  b.beam([0, 0, -r0 - 0.003], [0, L, -r1 - 0.003], 0.012, 0.012, trim);
  for (let i = 0; i < 3; i++) { const u = 0.25 + i * 0.25; b.dot(0.015, 0xffffff, [0, u * L, -lerp(r0, r1, u) - 0.012]); }
  b.build(g);
  return r;
}

const dogR = (z) => 0.172 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z / 0.3), 2.5)), 0.4) * lerp(0.95, 1.04, (z / 0.3 + 1) / 2);
const VEST = { guide: [0x2f6fd8, '#fff6e4'], security: [0x23263c, '#ffd23f'], union: [0xd8342c, '#fff6e4'] };
/** harness vest with the text on both flanks, built in the Dog's `back` slot space: dog.attach(vest({ text }), 'back') */
export function vest(o = {}) {
  const r = root(o), text = o.text ?? 'guide dog', key = Object.keys(VEST).find((k) => text.includes(k)) ?? 'guide';
  const col = o.color ?? VEST[key][0], panel = o.panel ?? VEST[key][1], z0 = -0.09, z1 = 0.2, FL = 0.07, GAP = 0.014, YO = -0.166;
  const arcL = PI * (0.165 + GAP) * 0.98, S = 2 * FL + arcL;
  // cross-section: left flap bottom → over the back → right flap bottom (u = 0..1 by length)
  const sec = (u, z, out = 0) => {
    const R = dogR(z) + GAP + out, s = u * S;
    if (s <= FL) return [R, s - FL + YO, z];
    if (s >= FL + arcL) return [-R, FL + arcL - s + YO, z];
    const th = (s - FL) / arcL * PI;
    return [R * Math.cos(th), 0.96 * R * Math.sin(th) + YO, z];
  };
  const cv = canvasTex(768, 360, (c, W, H) => {
    c.fillStyle = css(col); c.fillRect(0, 0, W, H);
    c.fillStyle = css(shade(col, 0.78)); c.fillRect(W / 2 - 50, 0, 100, H);
    c.fillStyle = key === 'security' ? '#ffd23f' : '#e9eef3'; for (const x of [246, 500]) c.fillRect(x, 0, 22, H);
    const px = (FL + 0.02) / S * W;
    for (const [x, a] of [[px, PI / 2], [W - px, -PI / 2]]) {
      c.save(); c.translate(x, H / 2); c.rotate(a);
      rr(c, -H / 2 + 16, -78, H - 32, 156, 22); c.fillStyle = panel; c.fill();
      fit(c, text, 0, 4, H - 60, 140, 118, INK);
      c.restore();
    }
  });
  mesh(grid(46, 12, (u, v) => sec(u, lerp(z0, z1, v))), toon(0xffffff, { map: cv.tex, side: THREE.DoubleSide, rim: 0.3 }), { parent: r });
  const b = bag(), dk = shade(col, 0.6);
  for (const z of [z0, z1]) b.tube(Array.from({ length: 17 }, (_, i) => sec(i / 16, z, 0.002)), 0.009, dk, null, { segs: 48, radial: 6, caps: true });
  for (const u of [0, 1]) b.tube([0, 0.5, 1].map((v) => sec(u, lerp(z0, z1, v), 0.002)), 0.009, dk, null, { segs: 6, radial: 6 });
  const zb = 0.05, Rb = dogR(zb) + 0.012, a0 = Math.asin(FL / (0.96 * Rb)), bp = [];
  for (let i = 0; i <= 10; i++) { const th = -a0 - (PI - 2 * a0) * i / 10; bp.push([Rb * Math.cos(th), 0.96 * Rb * Math.sin(th) + YO, zb]); }
  b.tube([[Rb + 0.004, YO - FL + 0.025, zb], ...bp, [-Rb - 0.004, YO - FL + 0.025, zb]], 0.014, DARK, null, { segs: 30, radial: 6 });
  const yc = YO - 0.03, half = [z1 - 0.02, 0.225, 0.258, 0.282, 0.296].map((z) => [dogR(z) + 0.014, yc, z]);
  b.tube([...half, [0, yc, 0.313], ...half.slice().reverse().map(([x, y, z]) => [-x, y, z])], 0.015, DARK, null, { segs: 30, radial: 6 });
  const yt = (dogR(0.05) + GAP) * 0.96 + YO;
  b.tube([[0, yt, -0.02], [0, yt + 0.04, 0], [0, yt + 0.052, 0.05], [0, yt + 0.04, 0.1], [0, yt, 0.12]], 0.011, DARK, null, { segs: 14, radial: 6 });
  b.build(r);
  return r;
}

/** small peaked security cap, built in the Dog's `head` slot space: dog.attach(guardCap(), 'head') */
export function guardCap(o = {}) {
  const r = root(o), col = o.color ?? 0x2b3350, b = bag(), BL = 0x15131d;
  b.add(geo.lathe([[0.107, -0.05], [0.107, 0.012], [0.118, 0.03], [0.143, 0.068], [0.14, 0.082], [0.09, 0.093], [0, 0.096]], 28), col);
  b.cyl(0.1095, 0.1095, 0.046, BL, [0, -0.022, 0], [0, 0, 0], SHINY, 28);
  b.tor(0.11, 0.006, GOLD, [0, 0.006, 0], [PI / 2, 0, 0], TAU, METAL);
  b.add(new THREE.CylinderGeometry(0.135, 0.135, 0.012, 24, 1, false, -PI / 2, PI), BL, [0, -0.02, 0.04], [0.2, 0, 0], [1, 1, 1.08], SHINY);
  b.cyl(0.028, 0.028, 0.012, GOLD, [0, 0.046, 0.129], [PI / 2 + 0.57, 0, 0], METAL, 6);
  b.build(r);
  return r;
}

// ───────── wearables: people (cast rig) and the Cat ─────────
const TORSO = [[-0.035, 0], [-0.03, 0.13], [0.02, 0.225], [0.12, 0.275], [0.24, 0.268], [0.35, 0.225], [0.43, 0.165], [0.475, 0.09], [0.485, 0]];
const torsoR = (y) => {
  for (let i = 1; i < TORSO.length; i++) if (y <= TORSO[i][0]) return lerp(TORSO[i - 1][1], TORSO[i][1], clamp((y - TORSO[i - 1][0]) / (TORSO[i][0] - TORSO[i - 1][0])));
  return 0;
};
/** postal shoulder bag full of letters, built in the cast `body` slot space: h.attach(mailBag(), 'body'). worn: false = standing on the floor */
export function mailBag(o = {}) {
  const r = root(o), col = o.color ?? 0x3d6fd8, dk = shade(col, 0.66), worn = o.worn !== false, fat = o.fat ?? 1, fz = 1 + (fat - 1) * 0.8, az = 35 * DEG, b = bag();
  const G = worn ? group({ parent: r, pos: [Math.sin(az) * 0.352 * fat, -0.02, Math.cos(az) * 0.352 * fz], rot: [0, az, -0.05] }) : group({ parent: r, pos: [0, 0.115, 0] });
  b.box(0.3, 0.23, 0.13, 0.035, col, [0, 0, 0]);
  b.box(0.31, 0.11, 0.02, 0.008, dk, [0, 0.06, -0.066]);
  b.box(0.2, 0.1, 0.03, 0.012, dk, [0, -0.045, 0.062]);
  b.box(0.255, 0.012, 0.09, 0, 0x1c1a2a, [0, 0.1105, 0.002]);
  b.box(0.036, 0.03, 0.012, 0.004, GOLD, [0, 0, 0.08], undefined, METAL);
  [0xffffff, 0xfff0c9, 0xffffff, 0xd9ecff, 0xffffff].forEach((c, i) => {
    b.at([(i - 2) * 0.045, 0.115, 0.004 + (i % 2 - 0.5) * 0.034], [0.06 * (i - 2), 0, (hash(i * 3.3) - 0.5) * 0.5], 1, () => {
      b.box(0.15, 0.1, 0.005, 0, c, [0, 0.02, 0]); b.box(0.024, 0.028, 0.006, 0, i % 2 ? C.red : C.teal, [0.05, 0.045, 0.0006]); b.box(0.06, 0.007, 0.0056, 0, 0x8a8fa3, [-0.03, 0.02, 0.0004]);
    });
  });
  b.build(G);
  card(0.11, 0.065, (c, W, H) => {
    c.fillStyle = '#ffffff'; rr(c, 8, 8, W - 16, H - 16, 14); c.fill();
    c.strokeStyle = css(dk); c.lineWidth = H * 0.06; c.lineJoin = 'round'; c.beginPath(); c.moveTo(14, 16); c.lineTo(W / 2, H * 0.58); c.lineTo(W - 14, 16); c.stroke();
  }, G, [0, -0.052, 0.0785], [0, 0, 0], { transparent: true });
  if (worn) {
    const pts = [[35, 0.1], [0, 0.2], [-40, 0.325], [-90, 0.42], [-140, 0.36], [180, 0.28], [130, 0.19], [85, 0.12]].map(([a, y]) => { const rho = torsoR(y) + 0.02; return [Math.sin(a * DEG) * rho * fat, y, Math.cos(a * DEG) * rho * fz]; });
    mesh(bandGeo(pts, 0.045, 0.012, (p) => [p.x, p.y > 0.36 ? (p.y - 0.36) * 1.6 : 0, p.z], true), toon(dk, DS), { parent: r });
  } else {
    mesh(bandGeo([[-0.15, 0.08, 0], [-0.17, 0.2, -0.03], [-0.07, 0.3, -0.07], [0.07, 0.3, -0.07], [0.17, 0.2, -0.03], [0.15, 0.08, 0]], 0.045, 0.012, () => [0, 1, -0.4], false), toon(dk, DS), { parent: G });
  }
  return r;
}

/** home-made lion mane: ring of crayoned cardboard triangles, built in the Cat's `head` slot space: cat.attach(cardboardMane(), 'head') */
export function cardboardMane(o = {}) {
  const r = root(o), sd = o.seed ?? 1, n = o.n ?? 13, g = group({ parent: r, pos: [0, -0.163, -0.07], rot: [-0.06, 0, 0] }), IN = [0.158, 0.133], OUT = [0.24, 0.212];
  const scrib = (hex, k) => canvasTex(256, 256, (c, W, H) => {
    c.fillStyle = css(CARD); c.fillRect(0, 0, W, H);
    c.strokeStyle = css(hex); c.lineCap = 'round';
    for (let i = 0; i < 170; i++) {
      const x = hash(i * 1.3 + k) * W, y = hash(i * 2.9 + k) * H, a = -0.9 + (hash(i * 4.1 + k) - 0.5) * 0.9, L = 30 + hash(i * 5.3 + k) * 50;
      c.globalAlpha = 0.55 + hash(i * 7.7) * 0.4; c.lineWidth = 9 + hash(i * 6.1 + k) * 9;
      c.beginPath(); c.moveTo(x - Math.cos(a) * L, y - Math.sin(a) * L); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke();
    }
    c.globalAlpha = 1;
  }, { repeat: true });
  const tri = [{ pos: [], uv: [] }, { pos: [], uv: [] }];
  const put = (T, ...v) => { for (const p of v) { T.pos.push(p[0], p[1], p[2]); T.uv.push(p[0] * 2.2 + 0.5, p[1] * 2.2 + 0.5); } };
  const E = (R, a) => [R[0] * Math.cos(a), R[1] * Math.sin(a), 0];
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, c = (i + 1) / 48 * TAU; put(tri[0], E(IN, a), E(OUT, a), E(OUT, c)); put(tri[0], E(IN, a), E(OUT, c), E(IN, c)); }
  const A0 = -35 * DEG, dA = 250 * DEG / n, b = bag();
  for (let i = 0; i < n; i++) {
    const a = A0 + (i + 0.5) * dA, up = clamp((Math.sin(a) + 0.6) / 1.3), len = (0.085 + 0.04 * hash(i * 3.3 + sd)) * lerp(0.6, 1.1, up);
    const ap = E(OUT, a + (hash(i * 5.1 + sd) - 0.5) * 0.12), k = 1 + len / Math.hypot(ap[0], ap[1]);
    ap[0] *= k; ap[1] *= k; ap[2] = (i % 2 ? -1 : 1) * 0.03;
    put(tri[i % 2], E(OUT, a - dA / 2), ap, E(OUT, a + dA / 2));
    if (i % 3 === 1) { const m = E(OUT, a - dA / 2); b.at([m[0] * 0.96, m[1] * 0.96, 0.003], [0, 0, a - dA / 2 - PI / 2 + 0.3], 1, () => b.box(0.028, 0.075, 0.002, 0, TAPE, [0, 0, 0], undefined, { spec: 0.4, shin: 20 })); }
  }
  tri.forEach((T, i) => mesh(rawGeo(T.pos, null, T.uv), toon(0xffffff, { map: scrib(i ? 0xffcc33 : 0xff8a1f, i * 7 + sd).tex, side: THREE.DoubleSide, rim: 0.2 }), { parent: g }));
  b.build(g, { cast: false });
  return r;
}

/** headband with floppy dog ears, built in the cast `head` slot space: h.attach(dogEars(), 'head') */
export function dogEars(o = {}) {
  const r = root(o), col = o.color ?? 0xc9843e, band = o.band ?? C.red, b = bag(), z = 0.06, pts = [];
  for (let i = 0; i <= 16; i++) { const a = (10 + i * 10) * DEG; pts.push([0.412 * Math.cos(a), 0.374 * Math.sin(a), z]); }
  b.tube(pts, 0.017, band, null, { segs: 48, radial: 8, caps: true });
  for (const s of [-1, 1]) b.at([s * 0.375, 0.17, z + 0.03], [0, s * 0.45, s * 0.4], 1, () => {
    b.ball(1, col, [0, 0, 0], [0.1, 0.175, 0.036]);
    b.ball(1, o.inner ?? 0xe8b77a, [0, -0.02, 0.026], [0.06, 0.12, 0.014]);
  });
  b.build(r);
  return r;
}

/** fake clip-on dog tail: h.attach(tail.root, 'body', { pos: [0, 0.04, -0.262] }) → { root, set(sway −1..1, lift −1..1) } */
export function clipTail(o = {}) {
  const r = root(o), b = bag();
  b.box(0.075, 0.05, 0.03, 0.01, o.clip ?? C.red, [0, 0, 0.002]); b.box(0.05, 0.018, 0.036, 0.006, STEEL, [0, 0.03, 0.002], undefined, METAL);
  b.build(r);
  const hose = new Hose(0.05, toon(o.color ?? 0xf3dfb8, { rim: 0.8 }), { endRadius: 0.034, segs: 12, radial: 10 }); r.add(hose.mesh);
  const tip = mesh(geo.sphere(0.042, 14, 10), o.tip ?? 0xc9843e, { parent: r });
  const p0 = V3(0, 0, -0.01), p1 = V3(), p2 = V3();
  const set = (sway = 0, lift = 0) => { p1.set(sway * 0.1, 0.03 + lift * 0.1, -0.2); p2.set(sway * 0.24, 0.2 + lift * 0.1, -0.29 + Math.abs(sway) * 0.04); hose.set(p0, p1, p2); tip.position.copy(p2); };
  set(0, 0);
  return { root: r, set };
}

const selfieScreen = (c, W, H) => {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd0ff'); g.addColorStop(0.7, '#d8f0ff'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#7ccf6a'; c.fillRect(0, H * 0.7, W, H * 0.3);
  c.strokeStyle = '#ffffff'; c.lineWidth = 6; const m = 22, L = 40;
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m - 80, 1, -1], [W - m, H - m - 80, -1, -1]]) { c.beginPath(); c.moveTo(x + sx * L, y); c.lineTo(x, y); c.lineTo(x, y + sy * L); c.stroke(); }
  c.fillStyle = 'rgba(20,16,28,0.6)'; c.fillRect(0, H - 80, W, 80);
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(W / 2, H - 40, 26, 0, TAU); c.fill();
  c.fillStyle = '#ff4d4d'; c.beginPath(); c.arc(W - 40, 40, 10, 0, TAU); c.fill();
};
/** origin: grip; stick along +Y; the phone screen looks back down the stick at the holder → { root, phone, screen, redraw, head } */
export function selfieStick(o = {}) {
  const r = root(o), len = o.len ?? 0.5, tilt = o.tilt ?? 0.83, b = bag();
  b.cap(0.021, 0.1, DARK, [0, 0, 0]); b.cyl(0.0235, 0.0235, 0.014, C.red, [0, -0.045, 0]);
  b.cyl(0.009, 0.011, len - 0.04, STEEL, [0, 0.04 + (len - 0.04) / 2, 0], [0, 0, 0], METAL, 10);
  b.build(r);
  const head = group({ parent: r, pos: [0, len + 0.02, 0], rot: [-tilt, PI, 0] }), h = bag();
  h.ball(0.024, DARK, [0, 0, -0.012]);
  h.box(0.07, 0.17, 0.018, 0.008, DARK, [0, 0.09, -0.036]);
  for (const s of [-1, 1]) h.box(0.022, 0.06, 0.05, 0.008, DARK, [s * 0.094, 0.15, -0.016]);
  h.build(head);
  const ph = phone({ parent: head, pos: [0, 0.178, -0.01], draw: o.draw ?? selfieScreen, glow: 0xdfeaff, color: o.color });
  ph.setOn(0.5);
  return { root: r, phone: ph, screen: ph.screen, redraw: ph.redraw, head };
}

// ───────── set pieces ─────────
/** folding director's chair, name on both faces of the canvas back; seat 0.44 high; userData.seat = seat centre */
export function directorChair(o = {}) {
  const r = root(o), col = o.color ?? 0x2f3463, wood = o.wood ?? C.woodL, b = bag(), SX = 0.31, SZ = 0.2, SH = 0.44;
  for (const s of [-1, 1]) {
    b.box(0.045, 0.04, 0.5, 0.012, wood, [s * SX, 0.02, 0]);
    b.box(0.045, 0.04, 0.48, 0.012, wood, [s * SX, SH - 0.02, 0]);
    b.beam([s * SX, SH, SZ], [s * SX, 0.67, SZ], 0.02, 0.02, wood);
    b.beam([s * SX, SH, -SZ], [s * SX, 1.03, -SZ - 0.07], 0.021, 0.021, wood);
    b.box(0.07, 0.028, 0.52, 0.012, wood, [s * SX, 0.68, -0.01]);
    for (const z of [SZ, -SZ]) b.beam([s * SX, 0.035, z + s * 0.012], [-s * SX, SH - 0.03, z + s * 0.012], 0.019, 0.019, wood);
  }
  for (const z of [SZ, -SZ]) b.cyl(0.012, 0.012, 0.05, STEEL, [0, 0.235, z], [PI / 2, 0, 0], METAL, 10);
  b.box(2 * SX + 0.02, 0.014, 0.4, 0.006, col, [0, SH - 0.004, 0]);
  b.at([0, 0.9, -0.243], [-0.118, 0, 0], 1, () => b.box(2 * SX + 0.05, 0.2, 0.012, 0.005, col, [0, 0, 0]));
  b.build(r);
  const bk = group({ parent: r, pos: [0, 0.9, -0.243], rot: [-0.118, 0, 0] });
  const c = card(0.5, 0.16, (x, W, H) => fit(x, o.name ?? 'lion', W / 2, H / 2 + 4, W * 0.9, H * 0.9, H * 0.8, o.ink ?? '#fff6e4'), bk, [0, 0, 0.0075], [0, 0, 0], { transparent: true });
  decal(0.5, 0.16, c.c.tex, bk, [0, 0, -0.0075], [0, PI, 0], { transparent: true });
  r.userData.seat = [0, SH + 0.004, 0.02];
  return r;
}

const BIN = { green: 0x3f9d5a, grey: 0x6f7688, blue: 0x3d6fd8, black: 0x35323f, brown: 0x8a5a3a };
/** 0.63 × 0.73 × 0.95 m wheelie bin, front faces +Z; color 'green' | 'grey' | 'blue' | hex → { root, lid(0..1) }; userData.inside = floor of the cavity */
export function wheelieBin(o = {}) {
  const r = root(o), col = typeof o.color === 'string' ? (BIN[o.color] ?? BIN.green) : (o.color ?? BIN.green), dk = shade(col, 0.72), b = bag();
  mesh(loft([
    { y: 0, w: 0.4, d: 0.46, r: 0.05 }, { y: 0.03, w: 0.43, d: 0.49, r: 0.06 }, { y: 0.8, w: 0.58, d: 0.68, r: 0.075 }, { y: 0.8, w: 0.58, d: 0.68, r: 0.075 },
    { y: 0.815, w: 0.63, d: 0.73, r: 0.08 }, { y: 0.815, w: 0.63, d: 0.73, r: 0.08 }, { y: 0.9, w: 0.63, d: 0.73, r: 0.08 }, { y: 0.9, w: 0.63, d: 0.73, r: 0.08 },
    { y: 0.9, w: 0.57, d: 0.67, r: 0.07 }, { y: 0.9, w: 0.57, d: 0.67, r: 0.07 }, { y: 0.5, w: 0.5, d: 0.6, r: 0.06 },
  ], { capBottom: true }), toon(col, DS), { parent: r });
  b.box(0.5, 0.01, 0.6, 0, 0x26222e, [0, 0.5, 0]);
  if (o.bags !== false) { b.ball(0.2, 0x35313f, [-0.08, 0.6, 0.03], [1, 0.75, 1.1]); b.ball(0.17, 0x413c4d, [0.12, 0.62, -0.09], [1, 0.8, 1]); b.dot(0.04, 0x35313f, [-0.08, 0.76, 0.03], [1, 1.3, 1]); }
  for (const s of [-1, 1]) {
    b.cyl(0.1, 0.1, 0.055, 0x26222e, [s * 0.27, 0.1, -0.25], [0, 0, PI / 2]); b.cyl(0.04, 0.04, 0.062, 0x9aa1b2, [s * 0.27, 0.1, -0.25], [0, 0, PI / 2], null, 12);
    b.box(0.03, 0.03, 0.08, 0, dk, [s * 0.2, 0.87, -0.39]);
  }
  b.beam([-0.27, 0.1, -0.25], [0.27, 0.1, -0.25], 0.015, 0.015, 0x9aa1b2);
  b.beam([-0.25, 0.87, -0.42], [0.25, 0.87, -0.42], 0.017, 0.017, dk);
  b.build(r);
  const piv = group({ parent: r, pos: [0, 0.905, -0.355] }), l = bag();
  l.box(0.66, 0.045, 0.77, 0.02, col, [0, 0.022, 0.375]); l.box(0.5, 0.03, 0.58, 0.014, tint(col, 0.14), [0, 0.05, 0.37]); l.box(0.3, 0.03, 0.035, 0.012, dk, [0, 0.022, 0.765]);
  l.build(piv);
  const label = o.label ?? '7';
  if (label) card(0.2, 0.17, (c, W, H) => fit(c, label, W / 2, H / 2, W * 0.9, H * 0.9, H * 0.85, '#ffffff'), r, [0, 0.52, 0.3085], [0.123, 0, 0], { transparent: true });
  const lid = (k) => { piv.rotation.x = -clamp(k, 0, 1.3) * 1.9; };
  lid(o.lid ?? 0); r.userData.inside = [0, 0.505, 0];
  return { root: r, lid };
}

/**
 * fake standing mirror, pane faces +Z. Whatever stands at `behind` (local, 0.6 m behind the pane, facing +Z) reads as the reflection;
 * a dark box open toward the pane hides it from the sides. `reflection` (scale z −1): parent a twin rig there and give it the
 * same local pose as the real character for an exact mirror image. → { root, glass, behind, reflection }
 */
export function standingMirror(o = {}) {
  const r = root(o), w = o.w ?? 0.9, h = o.h ?? 1.7, fr = 0.07, col = o.color ?? C.woodL, D = o.depth ?? 1.3, y0 = 0.05, b = bag();
  for (const s of [-1, 1]) { b.box(fr, h - y0, 0.06, 0.02, col, [s * (w - fr) / 2, y0 + (h - y0) / 2, 0]); b.box(0.075, 0.05, 0.42, 0.02, col, [s * (w - fr) / 2, 0.025, 0.11]); }
  b.box(w, fr, 0.06, 0.02, col, [0, h - fr / 2, 0]); b.box(w, fr, 0.06, 0.02, col, [0, y0 + fr / 2, 0]);
  b.build(r);
  const pw = w - 2 * fr + 0.02, ph = h - y0 - 2 * fr + 0.02;
  const gt = canvasTex(128, 256, (c, W, H) => {
    c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(214,236,255,0.24)'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.34)'; c.beginPath(); c.moveTo(W * 0.08, H * 0.36); c.lineTo(W * 0.6, H * 0.06); c.lineTo(W * 0.84, H * 0.06); c.lineTo(W * 0.08, H * 0.5); c.fill();
    c.beginPath(); c.moveTo(W * 0.08, H * 0.56); c.lineTo(W * 0.94, H * 0.07); c.lineTo(W * 0.94, H * 0.11); c.lineTo(W * 0.08, H * 0.6); c.fill();
  });
  const glass = mesh(geo.plane(pw, ph), toon(0xffffff, { map: gt.tex, transparent: true, flat: 0.85, rim: 0 }), { parent: r, pos: [0, y0 + (h - y0) / 2, 0], cast: false });
  const k = bag(), dc = o.dark ?? 0x363c66, WM = { flat: 0.92, rim: 0 }, bx = w - 0.03, by = h - 0.02, zc = -0.035 - D / 2;
  for (const s of [-1, 1]) k.box(0.012, by, D, 0, dc, [s * (bx / 2 - 0.006), by / 2, zc], undefined, WM);
  k.box(bx, 0.012, D, 0, dc, [0, by - 0.006, zc], undefined, WM);
  k.box(bx, by, 0.012, 0, tint(dc, 0.08), [0, by / 2, -0.035 - D], undefined, WM);
  k.box(bx - 0.02, 0.006, D, 0, tint(dc, 0.16), [0, 0.003, zc], undefined, { flat: 0.7, rim: 0 });
  k.build(r, { cast: false });
  const reflection = group({ parent: r, scale: [1, 1, -1] });
  return { root: r, glass, behind: [0, 0, -0.6], reflection };
}

/** white ceiling alarm; origin: on the ceiling, hangs down 0.065; r 0.12 → { root, update(t, alarm = 0) } (alarm 0..1: flashing, shaking, rings) */
export function smokeAlarm(o = {}) {
  const r = root(o), g = group({ parent: r }), b = bag(), on = o.on !== false;
  b.add(geo.lathe([[0, -0.064], [0.06, -0.062], [0.104, -0.05], [0.118, -0.022], [0.116, 0]], 32), 0xffffff);
  b.cyl(0.024, 0.024, 0.008, 0xd5d9e2, [0, -0.066, 0], [0, 0, 0], null, 16);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.box(0.008, 0.012, 0.03, 0.003, 0x8a90a0, [Math.cos(a) * 0.088, -0.054, Math.sin(a) * 0.088], [0, PI / 2 - a, 0]); }
  b.build(g);
  const ledM = toon(0x7a1c1c, { rim: 0 }); mesh(geo.sphere(0.011, 10, 8), ledM, { parent: g, pos: [0.045, -0.064, 0.03], cast: false });
  const gl = glow(0xff3b30, 0.16, 0, { parent: g, pos: [0.045, -0.074, 0.03] });
  const rings = [0, 1, 2].map(() => mesh(geo.torus(0.13, 0.007, 6, 36), toon(0xff3b30, { transparent: true, opacity: 0, flat: 1, rim: 0 }), { parent: r, pos: [0, -0.04, 0], rot: [PI / 2, 0, 0], cast: false }));
  const update = (t, alarm = 0) => {
    const k = !on ? 0 : alarm > 0 ? (Math.sin(t * TAU * 4) > 0 ? 1 : 0.15) : (t % 2 < 0.14 ? 1 : 0.06);
    ledM.emissive.setRGB(k, 0.16 * k, 0.12 * k); gl.material.opacity = 0.8 * k; gl.scale.setScalar(alarm > 0 ? 0.36 : 0.16);
    g.position.x = alarm > 0 ? Math.sin(t * 61) * 0.004 * alarm : 0; g.rotation.z = alarm > 0 ? Math.sin(t * 47) * 0.03 * alarm : 0;
    rings.forEach((m, i) => { const u = (t * 1.6 + i / 3) % 1; m.visible = alarm > 0; m.scale.setScalar(1 + u * 2.4); m.material.uniforms.uOpacity.value = 0.6 * (1 - u) * alarm; });
  };
  update(0);
  return { root: r, update };
}

/** 0.26 m carrot lying along X (tip +X, leaves −X); origin: on its axis, at the middle (on a table: y = 0.037) */
export function carrot(o = {}) {
  const r = root(o), b = bag();
  b.at([0, 0, 0], [0, 0, -PI / 2], 1, () => {
    b.add(geo.lathe([[0, -0.1], [0.028, -0.097], [0.037, -0.08], [0.037, -0.04], [0.03, 0.02], [0.017, 0.075], [0.007, 0.1], [0, 0.105]], 16), o.color ?? 0xff8a2a);
    for (const [y, rad] of [[-0.05, 0.0365], [0, 0.0325], [0.045, 0.0245]]) b.add(geo.torus(rad, 0.003, 4, 16, PI * 0.7), 0xe0681a, [0, y, 0], [PI / 2, 0, y * 30]);
    if (o.leaves !== false) {
      b.cyl(0.012, 0.016, 0.012, C.green, [0, -0.103, 0]);
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4, s = 0.35 + 0.15 * (i % 2); b.cap(0.011, 0.05, i % 2 ? C.green : C.lime, [Math.cos(a) * 0.016, -0.128 - 0.01 * (i % 2), Math.sin(a) * 0.016], [-Math.sin(a) * s, 0, Math.cos(a) * s], [1, 1, 0.6]); }
    }
  });
  b.build(r);
  return r;
}

/** conspiracy pin-board on two legs (board w × h, bottom edge at `base` 0.7); origin: floor, centre; faces +Z */
export function corkBoard(o = {}) {
  const r = root(o), w = o.w ?? 1.6, h = o.h ?? 1.1, sd = o.seed ?? 1, y0 = o.base ?? 0.7, cy = y0 + h / 2, b = bag(), wood = o.wood ?? C.wood, fw = w - 0.06, fh = h - 0.06;
  const J = (i) => hash(i * 12.9898 + sd * 7.31), RED = '#e02a2a';
  const PIN = [[0.17, 0.16], [0.47, 0.125], [0.8, 0.145], [0.3, 0.675], [0.62, 0.665], [0.11, 0.645], [0.91, 0.705]], STR = [[0, 1], [1, 2], [2, 4], [4, 3], [3, 0], [1, 4], [5, 3], [2, 6]];
  b.box(w, h, 0.03, 0.008, 0xb98a55, [0, cy, 0]);
  for (const s of [-1, 1]) {
    b.box(0.055, h + 0.05, 0.055, 0.012, wood, [s * w / 2, cy, 0.004]); b.box(w + 0.055, 0.055, 0.055, 0.012, wood, [0, cy + s * h / 2, 0.004]);
    b.beam([s * (w / 2 - 0.2), 0.03, -0.045], [s * (w / 2 - 0.2), y0 + h * 0.6, -0.045], 0.03, 0.03, wood, null, 8);
    b.box(0.07, 0.05, 0.6, 0.015, wood, [s * (w / 2 - 0.2), 0.025, -0.045]);
  }
  const tex = canvasTex(1024, Math.round(1024 * fh / fw), (c, W, H) => {
    c.fillStyle = '#c99562'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 700; i++) { c.fillStyle = J(i) > 0.5 ? 'rgba(120,78,40,0.22)' : 'rgba(255,228,186,0.2)'; c.beginPath(); c.arc(J(i + 0.31) * W, J(i + 0.73) * H, 1.5 + J(i + 0.17) * 3.5, 0, TAU); c.fill(); }
    const paper = (x, y, pw, ph, i, col, fn) => {
      c.save(); c.translate(x * W, y * H); c.rotate((J(i + 40) - 0.5) * 0.24);
      c.fillStyle = 'rgba(60,35,15,0.25)'; c.fillRect(-pw / 2 + 5, -ph / 2 + 7, pw, ph); c.fillStyle = col; c.fillRect(-pw / 2, -ph / 2, pw, ph);
      c.lineCap = c.lineJoin = 'round'; fn(); c.restore();
    };
    paper(0.17, 0.32, 210, 250, 1, '#fffdf6', () => {
      c.fillStyle = '#d9a25a'; c.beginPath(); c.ellipse(0, 22, 52, 66, 0, 0, TAU); c.fill();
      c.fillStyle = '#7a4a22'; c.beginPath(); c.ellipse(0, -28, 62, 36, 0, PI, TAU); c.fill(); c.fillRect(-6, -84, 12, 26);
      c.strokeStyle = '#5a3416'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 22, 52, 66, 0, 0.1, PI - 0.1); c.stroke();
      c.strokeStyle = RED; c.lineWidth = 8; c.beginPath(); c.ellipse(2, 0, 92, 110, 0.1, 0, TAU); c.stroke();
    });
    paper(0.47, 0.3, 240, 270, 2, '#fffdf6', () => {
      c.fillStyle = '#8a5a2e'; c.fillRect(-20, 10, 40, 110);
      c.fillStyle = '#58b04a'; for (const [x, y, rad] of [[-48, -30, 56], [46, -34, 58], [0, -72, 60], [0, -10, 50]]) { c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fill(); }
      c.fillStyle = '#2b2430'; c.beginPath(); c.ellipse(0, 52, 11, 15, 0, 0, TAU); c.fill();
      c.strokeStyle = RED; c.lineWidth = 7; c.beginPath(); c.moveTo(92, 104); c.lineTo(26, 60); c.lineTo(54, 62); c.moveTo(26, 60); c.lineTo(34, 86); c.stroke();
    });
    paper(0.8, 0.31, 220, 256, 3, '#ffffff', () => {
      const g = c.createLinearGradient(0, -110, 0, 70); g.addColorStop(0, '#5a6a8c'); g.addColorStop(1, '#2c3350'); c.fillStyle = g; c.fillRect(-95, -112, 190, 172);
      for (const [x, y, s] of [[-40, -10, 1], [34, 4, 0.82], [0, -44, 0.6]]) {
        const g1 = c.createRadialGradient(x, y, 4, x, y, 56 * s); g1.addColorStop(0, 'rgba(12,10,22,0.95)'); g1.addColorStop(0.55, 'rgba(12,10,22,0.7)'); g1.addColorStop(1, 'rgba(12,10,22,0)');
        c.fillStyle = g1; c.fillRect(x - 56 * s, y - 56 * s, 112 * s, 112 * s);
        for (const e of [-1, 1]) { const ex = x + e * 11 * s, ey = y - 8 * s, g2 = c.createRadialGradient(ex, ey, 0, ex, ey, 8 * s); g2.addColorStop(0, 'rgba(255,240,170,0.95)'); g2.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g2; c.fillRect(ex - 9 * s, ey - 9 * s, 18 * s, 18 * s); }
      }
      fit(c, 'them', 0, 92, 180, 50, 44);
    });
    paper(0.11, 0.79, 180, 200, 4, '#ffffff', () => {
      c.fillStyle = '#7fbf62'; c.fillRect(-76, -86, 152, 128);
      c.setLineDash([10, 9]); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -20, 46, 36, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      fit(c, '?', 0, -18, 60, 60, 54, '#ffffff'); fit(c, 'gone', 0, 70, 150, 40, 36);
    });
    [[0.3, 0.77, '#ffe66b', 'why?'], [0.62, 0.76, '#ff9ec4', 'nuts'], [0.91, 0.8, '#a6e07a', 'who'], [0.46, 0.84, '#ffe66b', 'tuesday']].forEach(([x, y, col, t], i) => paper(x, y, 132, 132, 10 + i, col, () => fit(c, t, 0, 4, 116, 100, 46)));
    for (const [x, y, s, a] of [[0.635, 0.36, 150, -0.15], [0.345, 0.47, 110, 0.2], [0.77, 0.86, 90, 0.1]]) { c.save(); c.translate(x * W, y * H); c.rotate(a); c.font = `900 ${s}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = RED; c.fillText('?', 0, 0); c.restore(); }
    c.lineCap = 'round';
    for (const [a, e] of STR) {
      const A = PIN[a], B = PIN[e], mx = (A[0] + B[0]) / 2 * W, my = (A[1] + B[1]) / 2 * H + 26;
      for (const [dx, dy, col, lw] of [[3, 5, 'rgba(60,20,10,0.28)', 6], [0, 0, '#d21f2b', 5]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(A[0] * W + dx, A[1] * H + dy); c.quadraticCurveTo(mx + dx, my + dy, B[0] * W + dx, B[1] * H + dy); c.stroke(); }
    }
    for (const [u, v] of PIN) { c.fillStyle = 'rgba(50,25,10,0.35)'; c.beginPath(); c.arc(u * W + 5, v * H + 7, 11, 0, TAU); c.fill(); }
  });
  mesh(geo.plane(fw, fh), toon(0xffffff, { map: tex.tex, rim: 0, flat: 0.35 }), { parent: r, pos: [0, cy, 0.0165], cast: false });
  PIN.forEach(([u, v], i) => b.dot(0.02, [C.red, C.yellow, 0xffffff, 0x4f9cf0][i % 4], [(u - 0.5) * fw, cy + (0.5 - v) * fh, 0.03], 1, SHINY));
  b.build(r);
  return r;
}

const CASES = [C.red, 0x4f9cf0, C.yellow, C.purple, 0x3fae6a, C.orange, C.pink, 0x8a5a3a];
/**
 * airport baggage belt along X (bags travel +X), a hood with a rubber-strip curtain at each end; origin: floor, centre.
 * → { root, update(t), bags[] (Groups riding the belt, origin on the belt top), len, top, x(i) }
 */
export function suitcaseBelt(o = {}) {
  const r = root(o), len = o.len ?? 4, n = o.n ?? 5, speed = o.speed ?? 0.45, TOP = 0.45, BW = 0.8, HD = 1.15, HH = 0.62, LS = 0.6, NS = 7, b = bag();
  const ST = 0xaab2c4, PAN = 0xe3e7f0, L = len + 2 * HD;
  b.box(L, TOP - 0.06, BW + 0.16, 0.02, ST, [0, (TOP - 0.06) / 2, 0]);
  b.box(L, 0.05, BW + 0.2, 0.02, DARK, [0, 0.025, 0]);
  for (const s of [-1, 1]) {
    b.box(L, 0.07, 0.06, 0.02, 0xd9dee8, [0, TOP + 0.005, s * (BW / 2 + 0.05)], undefined, METAL);
    const xa = s * len / 2, xm = s * (len / 2 + HD / 2);
    for (const q of [-1, 1]) b.box(HD, 1.5, 0.14, 0.02, PAN, [xm, 0.75, q * (BW / 2 + 0.2)]);
    b.box(HD, 0.14, BW + 0.54, 0.02, PAN, [xm, 1.5, 0]);
    b.box(0.12, 1.5 - TOP - HH, BW + 0.3, 0, PAN, [xa + s * 0.06, (1.5 + TOP + HH) / 2, 0]);
    b.box(0.1, 1.5, BW + 0.3, 0, PAN, [s * (len / 2 + HD - 0.05), 0.75, 0]);
    b.box(0.03, HH + 0.05, BW + 0.26, 0, 0x1d1a26, [xa + s * 0.4, TOP + HH / 2, 0], undefined, { flat: 1, rim: 0 });
    b.box(0.13, 0.08, BW + 0.3, 0.02, C.yellow, [xa + s * 0.06, TOP + HH + 0.07, 0]);
  }
  b.build(r);
  const bt = canvasTex(128, 64, (c, W, H) => { c.fillStyle = '#34313f'; c.fillRect(0, 0, W, H); c.fillStyle = '#4a4759'; c.fillRect(0, 0, 7, H); c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 6; i++) c.fillRect(22 + i * 18, 0, 2, H); }, { repeat: true });
  const beltM = toon(0xffffff, { map: bt.tex, uvScale: [L / 0.5, 1], rim: 0 });
  mesh(geo.plane(1, 1), beltM, { parent: r, pos: [0, TOP - 0.012, 0], rot: [-PI / 2, 0, 0], scale: [L, BW, 1], cast: false });
  const sg = new THREE.BoxGeometry(0.012, LS, BW / NS - 0.012); sg.translate(0, -LS / 2, 0);
  const strips = new THREE.InstancedMesh(track(sg), toon(0x3b3747, { rim: 0.25 }), NS * 2); strips.frustumCulled = false; r.add(strips);
  const bags = [], info = [], KIND = ['flat', 'edge', 'flat', 'duffel', 'edge'];
  for (let i = 0; i < n; i++) {
    const g = group({ parent: r }), c = bag(), col = (o.colors ?? CASES)[i % CASES.length], kind = (o.kinds ?? KIND)[i % 5], dk = shade(col, 0.62);
    let hl = 0.3, hb = 0.26, hd = 0.15;
    if (kind === 'duffel') {
      c.cap(0.13, 0.36, col, [0, 0.13, 0], [0, 0, PI / 2]);
      for (const s of [-1, 1]) c.tor(0.132, 0.012, dk, [s * 0.1, 0.13, 0], [0, PI / 2, 0]);
      c.tube([[-0.1, 0.25, 0.02], [-0.04, 0.31, 0.03], [0.04, 0.31, 0.03], [0.1, 0.25, 0.02]], 0.012, DARK, null, { segs: 10, radial: 6 });
    } else {
      const flat = kind === 'flat', sx = 0.56 + 0.1 * hash(i * 3.1), sy = flat ? 0.22 : 0.4, sz = flat ? 0.4 : 0.22; hl = sx / 2; hb = sy; hd = sz / 2;
      c.box(sx, sy, sz, 0.04, col, [0, sy / 2, 0]);
      for (const s of [-1, 1]) c.box(0.035, sy + 0.008, sz + 0.008, 0.01, dk, [s * sx * 0.27, sy / 2, 0]);
      const hp = flat ? [[-0.07, sy / 2, sz / 2], [-0.05, sy / 2, sz / 2 + 0.035], [0.05, sy / 2, sz / 2 + 0.035], [0.07, sy / 2, sz / 2]] : [[-0.07, sy, 0], [-0.05, sy + 0.035, 0], [0.05, sy + 0.035, 0], [0.07, sy, 0]];
      c.tube(hp, 0.01, DARK, null, { segs: 10, radial: 6 });
      c.box(0.05, 0.004, 0.075, 0, 0xffffff, flat ? [0.11, sy + 0.003, sz / 2 - 0.06] : [0.11, sy * 0.72, sz / 2 + 0.003], flat ? [0, 0.4, 0] : [PI / 2, 0, 0.3]);
    }
    g.rotation.y = (hash(i * 9.1) - 0.5) * 0.5; c.build(g); bags.push(g); info.push({ hl, hb, hd });
  }
  const Lp = len + 1.8, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V3(), ONE = V3(1, 1, 1), xs = new Array(n).fill(0);
  const update = (t) => {
    beltM.uniforms.uUvOffset.value.x = -(((t * speed) / 0.5) % 1);
    for (let i = 0; i < n; i++) {
      const x = ((((t * speed + i * Lp / n) % Lp) + Lp) % Lp) - Lp / 2; xs[i] = x;
      bags[i].position.set(x, TOP, (hash(i * 5.7) - 0.5) * 0.12); bags[i].visible = Math.abs(x) < len / 2 + 0.72;
    }
    for (let e = 0; e < 2; e++) for (let k = 0; k < NS; k++) {
      const xh = (e ? 1 : -1) * (len / 2 + 0.02), z = (k - (NS - 1) / 2) * (BW / NS);
      let a = 0.025 * Math.sin(t * 1.3 + k * 1.7 + e);
      for (let i = 0; i < n; i++) {
        const I = info[i], d = xs[i] - xh + (hash(k * 3.3 + e) - 0.5) * 0.05, hit = Math.abs(z - bags[i].position.z) < I.hd + 0.05 ? 1 : 0.18;
        const amax = Math.acos(clamp((HH - I.hb - 0.02) / LS, -0.2, 1)) * hit;
        let p = 0;
        if (d > -I.hl - 0.02 && d <= I.hl) p = smooth((d + I.hl + 0.02) / 0.14);
        else if (d > I.hl) { const q = d - I.hl; p = q < 0.12 ? 1 - smooth(q / 0.12) * 0.75 : 0.25 * Math.exp(-(q - 0.12) / speed * 2.6) * Math.cos((q - 0.12) / speed * 8); }
        a += p * amax;
      }
      E.set(0, 0, a); Q.setFromEuler(E); M4.compose(P.set(xh, TOP + HH, z), Q, ONE); strips.setMatrixAt(e * NS + k, M4);
    }
    strips.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { root: r, update, bags, len, top: TOP, x: (i) => xs[i] };
}

/**
 * green wildlife overpass. The deck runs along local Z and crosses a road that runs along X (two arches, one per carriageway);
 * earth ramps fall to the ground at both ends. Origin: on the road centre line under the middle of the deck.
 * → { root, anchors: { a, b, top } (local), path(u) → [x, y, z] local along the sandy track, height(z), H }
 */
export function wildlifeBridge(o = {}) {
  const r = root(o), span = o.span ?? 16, width = o.width ?? 9, ramp = o.ramp ?? 14, HT = o.height ?? 4.6, hs = span / 2, hw = width / 2, b = bag();
  const CON = C.concrete, CONL = tint(C.concrete, 0.3), GR = o.grass ?? 0x6fbf5a, GD = 0x4c9a48, GL = 0x93d65c, TR = 0x7a5230, ROCK = 0xa9adb8, FW = C.woodL;
  const pier = 0.35, edge = hs - 0.9, zc = (pier + edge) / 2, ah = (edge - pier) / 2, spring = 2.4, rise = 1.3, ctop = HT - 0.35, SL = 1.2, flare = 3, ZT = hs + ramp;
  // concrete block: one outline with the two arches cut in
  const sh = new THREE.Shape();
  sh.moveTo(-hs, 0); sh.lineTo(-hs, ctop); sh.lineTo(hs, ctop); sh.lineTo(hs, 0); sh.lineTo(edge, 0); sh.lineTo(edge, spring); sh.absellipse(zc, spring, ah, rise, 0, PI, false);
  sh.lineTo(pier, 0); sh.lineTo(-pier, 0); sh.lineTo(-pier, spring); sh.absellipse(-zc, spring, ah, rise, 0, PI, false); sh.lineTo(-edge, 0); sh.closePath();
  const cg = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: false, curveSegments: 20 }); cg.translate(0, 0, -hw); cg.rotateY(-PI / 2);
  b.add(cg, CON);
  for (const s of [-1, 1]) {
    const rs = new THREE.Shape(), t0 = 0.32, t1 = 0.04, c0 = s * zc;
    rs.moveTo(c0 + ah + t0, 0); rs.lineTo(c0 + ah + t0, spring); rs.absellipse(c0, spring, ah + t0, rise + t0, 0, PI, false); rs.lineTo(c0 - ah - t0, 0);
    rs.lineTo(c0 - ah + t1, 0); rs.lineTo(c0 - ah + t1, spring); rs.absellipse(c0, spring, ah - t1, rise - t1, PI, 0, true); rs.lineTo(c0 + ah - t1, 0); rs.closePath();
    const rg = new THREE.ExtrudeGeometry(rs, { depth: width + 0.3, bevelEnabled: false, curveSegments: 20 }); rg.translate(0, 0, -hw - 0.15); rg.rotateY(-PI / 2);
    b.add(rg, CONL);
  }
  b.box(width + 0.36, 0.22, span + 0.1, 0, CONL, [0, ctop - 0.06, 0]);
  b.box(width + 0.2, HT - ctop, span + 0.02, 0, GR, [0, (HT + ctop) / 2, 0]);
  // earth ramps
  const H = (z) => HT * (0.5 + 0.5 * Math.cos(PI * clamp((Math.abs(z) - hs) / ramp)));
  const topW = (z) => hw + flare * smooth(clamp((Math.abs(z) - hs) / ramp));
  const hAt = (x, z) => { const h = H(z); return h * clamp(1 - (Math.abs(x) - topW(z)) / (SL * h + 0.01)); };
  for (const s of [-1, 1]) b.add(grid(24, 8, (u, v) => {
    const z = s * (hs + u * ramp), h = H(z), T = topW(z), Sd = SL * h;
    const st = [-(T + Sd + 0.6), -(T + Sd), -(T + Sd * 0.5), -T, 0, T, T + Sd * 0.5, T + Sd, T + Sd + 0.6], hh = [-0.08, -0.02, h * 0.5, h, h, h, h * 0.5, -0.02, -0.08];
    const k = Math.min(7, Math.floor(v * 8)), f = v * 8 - k;
    return [lerp(st[k], st[k + 1], f) * s, lerp(hh[k], hh[k + 1], f) - (u === 1 ? 0.04 : 0), z];
  }), GR);
  const S0 = SL * HT;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const ws = new THREE.Shape(); ws.moveTo(sx * (hw - 0.1), 0); ws.lineTo(sx * (hw + S0 + 0.4), 0); ws.lineTo(sx * (hw + S0 + 0.4), 0.4); ws.lineTo(sx * (hw - 0.1), HT + 0.12); ws.closePath();
    const wg = new THREE.ExtrudeGeometry(ws, { depth: 0.5, bevelEnabled: false }); wg.translate(0, 0, sz > 0 ? hs - 0.5 : -hs);
    b.add(wg, CON);
  }
  // sandy track
  const xp = (z) => 1.2 * Math.sin(z * 0.23) * clamp(1.6 - Math.abs(z) / ZT * 1.6);
  b.add(grid(72, 2, (u, v) => { const z = lerp(-ZT + 0.4, ZT - 0.4, u), x = xp(z) + (v - 0.5) * 1.7; return [x, hAt(x, z) + 0.035, z]; }), o.sand ?? 0xe6cf9a);
  // timber fences
  const zf = hs + ramp * 0.72, nP = Math.round(zf);
  for (const sd of [-1, 1]) {
    let prev = null;
    for (let i = 0; i <= nP; i++) {
      const z = lerp(-zf, zf, i / nP), x = sd * (topW(z) - 0.35), y = H(z);
      b.box(0.14, 1.05, 0.14, 0, FW, [x, y + 0.45, z]);
      if (prev) for (const hh of [0.42, 0.8]) b.beam([prev[0], prev[1] + hh, prev[2]], [x, y + hh, z], 0.05, 0.05, FW, null, 6);
      prev = [x, y, z];
    }
  }
  // bushes, young trees, rocks, logs
  const N = Math.round((span + 1.6 * ramp) / 1.5);
  for (let i = 0; i < N; i++) {
    const z = lerp(-(hs + ramp * 0.8), hs + ramp * 0.8, (i + 0.5) / N) + (hash(i * 2.3) - 0.5) * 0.8, sd = i % 2 ? 1 : -1, k = hash(i * 5.7);
    const x = sd * (topW(z) - 1.0 - hash(i * 3.1) * 1.3), y = hAt(x, z);
    if (k < 0.42) { b.ball(0.5, GD, [x, y + 0.3, z], [1.25, 0.85, 1]); b.ball(0.38, GL, [x + 0.35, y + 0.28, z + 0.2]); b.ball(0.3, GL, [x - 0.32, y + 0.2, z - 0.25]); }
    else if (k < 0.8) { const th = 1.3 + hash(i * 7.1) * 0.8; b.beam([x, y - 0.1, z], [x, y + th, z], 0.08, 0.05, TR, null, 6); b.ball(0.62 + 0.2 * hash(i), GL, [x, y + th + 0.35, z], [1, 1.1, 1]); b.ball(0.42, GD, [x + 0.3, y + th + 0.1, z + 0.2]); }
    else if (k < 0.9) { b.ball(0.35, ROCK, [x, y + 0.1, z], [1.3, 0.7, 1]); b.ball(0.2, ROCK, [x + 0.4, y + 0.05, z + 0.15], [1, 0.7, 1.2]); }
    else b.beam([x - 0.6, y + 0.15, z - 0.2], [x + 0.6, y + 0.15, z + 0.25], 0.15, 0.13, TR, null, 8);
  }
  b.build(r);
  const path = (u) => { const z = lerp(-ZT, ZT, clamp(u)); return [xp(z), H(z), z]; };
  return { root: r, anchors: { a: [0, 0, -ZT], b: [0, 0, ZT], top: [0, HT, 0] }, path, height: H, H: HT };
}

// ───────── scent ─────────
/** two crossed strips (flat + upright) along N + 1 samples; fill pos, then flag needsUpdate */
function ribbon(N, mat, parent) {
  const pos = new Float32Array((N + 1) * 12), nor = new Float32Array((N + 1) * 12), uv = new Float32Array((N + 1) * 8), idx = [];
  for (let i = 0; i < (N + 1) * 4; i++) nor[i * 3 + 1] = 1;
  for (let i = 0; i < N; i++) for (const k of [0, 2]) { const a = i * 4 + k; idx.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(track(g), mat); m.frustumCulled = false; parent.add(m);
  return { mesh: m, pos, uv, g };
}
const softSprite = (col, parent) => { const s = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: softTex(), color: col, transparent: true, opacity: 0, depthWrite: false }))); parent.add(s); return s; };
/**
 * soft translucent ribbon through ground points [[x, y, z], …], floating `lift` (0.4) above them and drifting.
 * → { root, update(t, k = 1) } — k 0..1 = how much of the trail is drawn (grows from the first point)
 */
export function scentTrail(o = {}) {
  const r = root(o), lift = o.lift ?? 0.4, col = o.color ?? 0xffd166, w = o.w ?? 0.12, sd = o.seed ?? 1, op = o.opacity ?? 0.8;
  const curve = new THREE.CatmullRomCurve3((o.points ?? [[-2, 0, 0], [0, 0, 0.6], [2, 0, 0]]).map((p) => V3(p[0], p[1] + lift, p[2]))), L = curve.getLength(), N = Math.round(clamp(L / 0.12, 12, 180));
  const mat = toon(col, { map: wispTex(), transparent: true, opacity: op, flat: 1, rim: 0, side: THREE.DoubleSide });
  const rb = ribbon(N, mat, r), base = [], tan = [], K = o.puffs ?? Math.max(3, Math.round(L / 1.4)), sm = [];
  for (let i = 0; i <= N; i++) { base.push(curve.getPointAt(i / N)); tan.push(curve.getTangentAt(i / N)); for (const k of [0, 2, 4, 6]) rb.uv[i * 8 + k] = (i / N) * L / 1.1; rb.uv[i * 8 + 3] = rb.uv[i * 8 + 7] = 1; }
  for (let i = 0; i < K; i++) sm.push(softSprite(col, r));
  const P = V3(), S = V3();
  const update = (t, k = 1) => {
    k = clamp(k);
    for (let i = 0; i <= N; i++) {
      const u = i / N, B = base[i], T = tan[i], q = i * 12, p = rb.pos;
      const dy = noise1(u * L * 0.9 + t * 0.35, sd) * 0.08 + Math.sin(u * L * 2.2 - t * 1.1 + sd) * 0.035, dl = noise1(u * L * 0.7 - t * 0.3, sd + 9) * 0.11;
      S.set(T.z, 0, -T.x).normalize(); P.set(B.x + S.x * dl, B.y + dy, B.z + S.z * dl);
      const ww = w * (1 + 0.45 * noise1(u * L * 1.7 + t * 0.2, sd + 4)) * Math.min(1, u * N / 5, (1 - u) * N / 5) * clamp((k * N - i) / 4);
      p[q] = P.x - S.x * ww / 2; p[q + 1] = P.y; p[q + 2] = P.z - S.z * ww / 2; p[q + 3] = P.x + S.x * ww / 2; p[q + 4] = P.y; p[q + 5] = P.z + S.z * ww / 2;
      p[q + 6] = P.x; p[q + 7] = P.y - ww * 0.45; p[q + 8] = P.z; p[q + 9] = P.x; p[q + 10] = P.y + ww * 0.45; p[q + 11] = P.z;
    }
    rb.g.attributes.position.needsUpdate = true;
    mat.uniforms.uUvOffset.value.x = -((t * 0.12) % 1);
    sm.forEach((s, i) => {
      const u = (((t * 0.06 + i / K + hash(i * 1.7 + sd) * 0.4) % 1) + 1) % 1, f = u * N, i0 = Math.min(N - 1, Math.floor(f)), fr = f - i0, A = base[i0], B = base[i0 + 1];
      s.position.set(lerp(A.x, B.x, fr), lerp(A.y, B.y, fr) + 0.04 + 0.05 * Math.sin(t * 0.9 + i), lerp(A.z, B.z, fr));
      s.scale.setScalar(w * (2.6 + 1.4 * hash(i + sd)));
      s.material.opacity = (u <= k ? 1 : 0) * 0.4 * op * Math.pow(Math.sin(PI * u), 0.8);
    });
  };
  update(0);
  return { root: r, update };
}
/** little cloud of the same stuff rising from a spot; origin: the spot; about 0.9 m tall × size → { root, update(t) } */
export function scentPuff(o = {}) {
  const r = root(o), col = o.color ?? 0xffd166, size = o.size ?? 1, sd = o.seed ?? 1, K = 7, N = 16, sp = [];
  for (let i = 0; i < K; i++) sp.push(softSprite(col, r));
  const mat = toon(col, { map: wispTex(), transparent: true, opacity: o.opacity ?? 0.75, flat: 1, rim: 0, side: THREE.DoubleSide });
  const rbs = [ribbon(N, mat, r), ribbon(N, mat, r)];
  rbs.forEach((rb) => { for (let i = 0; i <= N; i++) { for (const k of [0, 2, 4, 6]) rb.uv[i * 8 + k] = i / N * 0.8; rb.uv[i * 8 + 3] = rb.uv[i * 8 + 7] = 1; } });
  const update = (t) => {
    sp.forEach((s, i) => {
      const u = (((t * 0.32 + i / K + hash(i + sd) * 0.2) % 1) + 1) % 1, a = hash(i * 3.3 + sd) * TAU + t * 0.6;
      s.position.set(Math.cos(a) * 0.1 * u * size, (0.08 + u * 0.75) * size, Math.sin(a) * 0.1 * u * size);
      s.scale.setScalar((0.16 + u * 0.3) * size); s.material.opacity = 0.5 * Math.pow(Math.sin(PI * u), 1.2);
    });
    rbs.forEach((rb, j) => {
      const ph = j * 2.1 + sd, x0 = (j ? 0.09 : -0.07) * size, p = rb.pos;
      for (let i = 0; i <= N; i++) {
        const u = i / N, y = (0.05 + u * 0.85) * size, x = x0 + Math.sin(u * 5.5 - t * 2.2 + ph) * 0.07 * size * (0.3 + u), z = Math.cos(u * 4.1 - t * 1.7 + ph) * 0.04 * size * u;
        const ww = 0.1 * size * Math.pow(Math.sin(PI * u), 0.7), q = i * 12;
        p[q] = x - ww / 2; p[q + 1] = y; p[q + 2] = z; p[q + 3] = x + ww / 2; p[q + 4] = y; p[q + 5] = z;
        p[q + 6] = x; p[q + 7] = y; p[q + 8] = z - ww / 2; p[q + 9] = x; p[q + 10] = y; p[q + 11] = z + ww / 2;
      }
      rb.g.attributes.position.needsUpdate = true;
    });
    mat.uniforms.uUvOffset.value.x = -((t * 0.25) % 1);
  };
  update(0);
  return { root: r, update };
}

// ───────── extras ─────────
/** ring light on a tripod; origin: floor under the stand; the ring faces +Z, centre at height h (1.45) → { root, setOn(0..1) } */
export function ringLight(o = {}) {
  const r = root(o), h = o.h ?? 1.45, b = bag();
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + PI / 6; b.beam([0, 0.42, 0], [Math.cos(a) * 0.34, 0.012, Math.sin(a) * 0.34], 0.016, 0.014, DARK); }
  b.beam([0, 0.38, 0], [0, h - 0.24, 0], 0.016, 0.013, DARK); b.ball(0.03, DARK, [0, h - 0.235, 0]);
  b.add(geo.torus(0.22, 0.036, 10, 36), DARK, [0, h, -0.012]);
  b.build(r);
  const m = toon(0xfffbef, { rim: 0 }); mesh(geo.torus(0.22, 0.03, 10, 36), m, { parent: r, pos: [0, h, 0.004], cast: false });
  const gl = glow(0xfff1d0, 1.3, 0, { parent: r, pos: [0, h, 0.05] });
  const setOn = (k = 1) => { m.emissive.setRGB(0.5 * k, 0.48 * k, 0.4 * k); gl.material.opacity = 0.5 * k; };
  setOn(o.on === false ? 0 : 1);
  return { root: r, setOn };
}
/** ticket dispenser on a post with a "now serving" sign, 1.9 m tall; origin: floor; faces +Z → { root, set(serving, next) } */
export function takeANumber(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? C.red;
  let sv = o.serving ?? 3, nx = o.next ?? 47;
  b.cyl(0.17, 0.2, 0.04, DARK, [0, 0.02, 0]); b.beam([0, 0.03, 0], [0, 1, 0], 0.028, 0.028, STEEL, METAL);
  b.box(0.26, 0.3, 0.2, 0.05, col, [0, 1.12, 0]); b.box(0.15, 0.02, 0.03, 0.006, DARK, [0, 1.03, 0.095]);
  b.beam([0, 1.26, -0.05], [0, 1.62, -0.05], 0.016, 0.016, STEEL, METAL); b.box(0.52, 0.3, 0.05, 0.02, DARK, [0, 1.76, -0.05]);
  b.build(r);
  card(0.2, 0.09, (c, W, H) => fit(c, 'take a number', W / 2, H / 2, W * 0.96, H * 0.9, H * 0.42, '#fff6e4'), r, [0, 1.17, 0.1015], [0, 0, 0], { transparent: true });
  const tk = card(0.1, 0.14, (c, W, H) => { c.fillStyle = '#fffdf4'; c.fillRect(0, 0, W, H); fit(c, String(nx), W / 2, H * 0.55, W * 0.84, H * 0.5, H * 0.42); }, r, [0, 0.97, 0.115], [-0.3, 0, 0], { dynamic: true, side: THREE.DoubleSide });
  const sg = card(0.48, 0.26, (c, W, H) => { c.fillStyle = '#1b1830'; c.fillRect(0, 0, W, H); fit(c, 'now serving', W / 2, H * 0.2, W * 0.9, H * 0.22, H * 0.19, '#fff6e4'); fit(c, String(sv), W / 2, H * 0.63, W * 0.8, H * 0.6, H * 0.56, '#ffd23f'); }, r, [0, 1.76, -0.0235], [0, 0, 0], { dynamic: true, flat: 1 });
  const set = (serving, next) => { if (serving !== undefined) { sv = serving; sg.c.redraw(); } if (next !== undefined) { nx = next; tk.c.redraw(); } };
  return { root: r, set };
}
/** small protest sign for the Dog's mouth: dog.attach(picketSign({ text }), 'mouth', { rot: [0, 0, 0.5] }); origin: the grip on the stick */
export function picketSign(o = {}) {
  const r = root(o), b = bag(), w = o.w ?? 0.42, h = o.h ?? 0.3, y = 0.36 + h / 2;
  b.beam([0, -0.1, 0], [0, 0.42, 0], 0.014, 0.014, C.woodL, null, 8);
  b.box(w, h, 0.016, 0.006, o.color ?? 0xfffbf2, [0, y, 0.014]);
  b.build(r);
  const c = card(w * 0.94, h * 0.9, (x, W, H) => fit(x, o.text ?? 'more walks', W / 2, H / 2, W * 0.9, H * 0.86, H * 0.42, o.ink ?? INK), r, [0, y, 0.0225], [0, 0, 0], { transparent: true });
  decal(w * 0.94, h * 0.9, c.c.tex, r, [0, y, 0.0055], [0, PI, 0], { transparent: true });
  return r;
}
/** big shears; origin: between the handles, blades toward +Y, 0.33 m → { root, set(open 0..1) } */
export function woolScissors(o = {}) {
  const r = root(o), parts = [], col = o.color ?? C.red;
  for (const s of [-1, 1]) {
    const g = group({ parent: r, pos: [0, 0.05, 0] }), b = bag();
    b.add(geo.cyl(0.003, 0.026, 0.22, 4), STEEL, [s * 0.006, 0.11, s * 0.003], [0, 0, 0], [1, 1, 0.22], METAL);
    b.beam([0, 0, s * 0.003], [-s * 0.045, -0.085, s * 0.003], 0.011, 0.011, col, null, 8);
    b.tor(0.034, 0.01, col, [-s * 0.055, -0.118, s * 0.003], [0, 0, 0]);
    b.build(g); parts.push(g);
  }
  mesh(geo.cyl(0.012, 0.012, 0.016, 12), toon(STEEL, METAL), { parent: r, pos: [0, 0.05, 0], rot: [PI / 2, 0, 0] });
  const set = (k = 0.4) => { parts[0].rotation.z = k * 0.35; parts[1].rotation.z = -k * 0.35; };
  set(o.open ?? 0.4);
  return { root: r, set };
}
