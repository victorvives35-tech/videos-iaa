// Hand props and small objects. name(opts) → Group (static) or {root, ...parts, set…/update(t)}.
// Every builder accepts parent, pos, rot, scale. See docs/api/props.md.
import { THREE, toon, mesh, group, geo, clamp, lerp, ease, hash, noise1, V3, canvasTex, glow, Hose, track } from './core.js';
import { FONT, drawAIFace } from './overlay.js';
import { C, css } from './palette.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { smoke, steam as steamFx } from './fx.js';

const PI = Math.PI, TAU = PI * 2;
const GOLD = C.gold, PAPER = 0xfffbf2;

// ───────── helpers ─────────
const root = (o = {}) => group({ pos: o.pos, rot: o.rot, scale: o.scale, parent: o.parent });
/** collect static parts and merge them into one mesh per material */
function bag() {
  const m = new Map();
  const b = {
    add(g, color, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, mo = null) {
      const key = color + JSON.stringify(mo);
      if (!m.has(key)) m.set(key, { color, mo, list: [] });
      let c = g.index ? g.toNonIndexed() : g.clone();
      const s = Array.isArray(scale) ? scale : [scale, scale, scale];
      c.applyMatrix4(new THREE.Matrix4().compose(V3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V3(...s)));
      m.get(key).list.push(c);
      return b;
    },
    box(w, h, d, r, color, pos, rot, mo) { return b.add(r > 0 ? geo.rbox(w, h, d, r, 3) : geo.box(w, h, d), color, pos, rot, 1, mo); },
    cyl(rt, rb, h, color, pos, rot, mo, seg = 24) { return b.add(geo.cyl(rt, rb, h, seg), color, pos, rot, 1, mo); },
    ball(r, color, pos, scale = 1, rot, mo) { return b.add(geo.sphere(r, 18, 12), color, pos, rot, scale, mo); },
    tor(r, t, color, pos, rot, arc = TAU, mo) { return b.add(geo.torus(r, t, 10, 30, arc), color, pos, rot, 1, mo); },
    cap(r, len, color, pos, rot, scale = 1, mo) { return b.add(geo.capsule(r, len, 5, 12), color, pos, rot, scale, mo); },
    /** capsule from point a to point b */
    rod(a, c, r, color, mo) {
      const A = V3(...a), B = V3(...c), d = B.clone().sub(A), L = d.length();
      const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()));
      return b.add(geo.capsule(r, L, 4, 10), color, A.addScaledVector(d, L / 2).toArray(), [e.x, e.y, e.z], 1, mo);
    },
    build(parent, o = {}) {
      for (const { color, mo, list } of m.values()) {
        const g = list.length > 1 ? mergeGeometries(list) : list[0];
        const mat = toon(color, mo || {});
        mesh(track(g), mat, { parent, cast: o.cast });
      }
      return parent;
    },
  };
  return b;
}
const lathe = (pts, segs = 28) => geo.lathe(pts, segs);
const DS = { side: THREE.DoubleSide };
const GLASS = { transparent: true, opacity: 0.32, spec: 0.8 };
const METAL = { spec: 0.7, shin: 30 };
function extrude(shape, depth, bevel = 0.008) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 16 });
  g.translate(0, 0, -depth / 2); return track(g);
}
/** wrapped, auto-fitted text */
function fit(c, text, x, y, maxW, maxH, px, color = '#1d1420', weight = 900) {
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  const words = String(text).split(' ');
  let lines;
  for (; px > 8; px *= 0.92) {
    c.font = `${weight} ${px}px ${FONT}`; lines = [''];
    for (const w of words.flatMap((w) => w.includes('\n') ? w.split('\n').flatMap((s, i) => (i ? ['\n', s] : [s])) : [w])) {
      if (w === '\n') { lines.push(''); continue; }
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
  const m = decal(w, h, c.tex, parent, pos, rot, o);
  return { c, mesh: m };
}
const textLines = (c, W, y0, y1, n, col = '#b9b4c4', seed = 0) => {
  c.fillStyle = col; const dy = (y1 - y0) / n;
  for (let i = 0; i < n; i++) c.fillRect(W * 0.1, y0 + i * dy, W * (0.45 + 0.35 * hash(i + seed)), dy * 0.36);
};

// ───────── tech ─────────
const faceScreen = (c, W, H) => { c.fillStyle = css(C.navy); c.fillRect(0, 0, W, H); drawAIFace(c, W / 2, H * 0.45, Math.min(W, H) * 0.55); };
/** origin: centre of the phone; screen faces +Z; 0.17 × 0.3 m */
export function phone(o = {}) {
  const r = root(o), b = bag();
  b.box(0.17, 0.3, 0.032, 0.014, o.color ?? 0x2a2438, [0, 0, 0]);
  b.box(0.012, 0.05, 0.012, 0.005, 0x6f6884, [0.086, 0.06, 0]);
  b.cyl(0.018, 0.018, 0.008, 0x14101c, [-0.045, 0.11, -0.017], [PI / 2, 0, 0]);
  b.build(r);
  const draw = o.draw || faceScreen;
  const screen = canvasTex(256, 480, draw, { dynamic: true });
  decal(0.148, 0.276, screen.tex, r, [0, 0, 0.0172], [0, 0, 0], { flat: 1 });
  const gl = glow(o.glow ?? C.mint, 0.42, 0.22, { parent: r, pos: [0, 0, 0.05] });
  return { root: r, screen, glow: gl, redraw: (fn) => screen.redraw(fn), setOn(v) { gl.material.opacity = 0.22 * v; } };
}
/** origin: centre of footprint; screen faces +Z; open 0..1 (0 closed) */
export function laptop(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? C.steel;
  b.box(0.56, 0.035, 0.38, 0.016, col, [0, 0.018, 0]);
  b.box(0.48, 0.006, 0.2, 0.002, 0x4a5066, [0, 0.037, -0.05]);
  b.box(0.14, 0.004, 0.09, 0.002, 0x97a1b4, [0, 0.037, 0.115]);
  b.build(r);
  const lid = group({ parent: r, pos: [0, 0.04, -0.185] });
  const l = bag(); l.box(0.56, 0.38, 0.022, 0.01, col, [0, 0.19, 0]); l.ball(0.035, 0xffffff, [0, 0.2, -0.012], [1, 1, 0.15]); l.build(lid);
  const screen = canvasTex(512, 320, o.draw || faceScreen, { dynamic: true });
  decal(0.52, 0.33, screen.tex, lid, [0, 0.19, 0.012], [0, 0, 0], { flat: 1 });
  const gl = glow(C.mint, 0.7, 0.12, { parent: lid, pos: [0, 0.2, 0.08] });
  const setOpen = (v) => { lid.rotation.x = lerp(PI / 2, -0.28, clamp(v, 0, 1.2)); gl.material.opacity = 0.12 * clamp(v); };
  setOpen(o.open ?? 1);
  return { root: r, screen, lid, setOpen, redraw: (fn) => screen.redraw(fn) };
}
/** origin: grip; points +Z (lying flat) */
export function remote(o = {}) {
  const r = root(o), b = bag();
  b.box(0.1, 0.045, 0.28, 0.022, o.color ?? 0x3a3a48, [0, 0, 0.03]);
  b.cyl(0.022, 0.022, 0.016, C.red, [0, 0.024, 0.13]);
  for (let i = 0; i < 6; i++) b.cyl(0.013, 0.013, 0.014, i < 2 ? C.mint : C.grey, [(i % 2 ? 1 : -1) * 0.022, 0.024, 0.08 - Math.floor(i / 2) * 0.045]);
  b.build(r); return r;
}
/** origin: head centre; fits Mango at scale ≈ 2.4 (opts.fit) */
export function headphones(o = {}) {
  const r = root(o), b = bag(), R = o.r ?? 0.17, col = o.color ?? C.coral;
  b.tor(R, R * 0.11, 0x3a3a48, [0, 0, 0], [0, 0, 0], PI);
  for (const s of [-1, 1]) { b.cyl(R * 0.36, R * 0.36, R * 0.3, col, [s * R, -R * 0.04, 0], [0, 0, PI / 2]); b.tor(R * 0.26, R * 0.1, 0x3a3a48, [s * R * 0.84, -R * 0.04, 0], [0, PI / 2, 0]); }
  b.build(r); return r;
}
/** origin: grip; beam points +Z */
export function flashlight(o = {}) {
  const r = root(o), b = bag();
  b.cyl(0.05, 0.05, 0.22, o.color ?? C.yellow, [0, 0, 0], [PI / 2, 0, 0]);
  b.cyl(0.085, 0.055, 0.09, 0x3a3a48, [0, 0, 0.15], [PI / 2, 0, 0]);
  b.box(0.03, 0.025, 0.06, 0.008, C.red, [0, 0.055, -0.02]);
  b.build(r);
  const L = o.length ?? 1.6;
  const map = canvasTex(8, 128, (c) => { c.clearRect(0, 0, 8, 128); const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }).tex;
  const beam = group({ parent: r, pos: [0, 0, 0.19] });
  mesh(geo.cyl(L * 0.28, 0.075, L, 28, true), toon(0xfff3c4, { flat: 1, rim: 0, map, transparent: true, opacity: 0.28, side: THREE.DoubleSide }), { parent: beam, pos: [0, 0, L / 2], rot: [PI / 2, 0, 0] });
  glow(0xfff3c4, 0.26, 0.6, { parent: beam, pos: [0, 0, 0.02] });
  const setOn = (v) => { beam.visible = !!v; };
  setOn(o.on ?? true);
  return { root: r, beam, setOn };
}
/** origin: grip (handle); lens above, facing +Z */
export function magnifier(o = {}) {
  const r = root(o), b = bag();
  b.cyl(0.032, 0.038, 0.18, C.wood, [0, 0, 0]);
  b.cyl(0.04, 0.04, 0.04, GOLD, [0, 0.1, 0], [0, 0, 0], METAL);
  b.tor(0.13, 0.024, GOLD, [0, 0.25, 0], [0, 0, 0], TAU, METAL);
  b.build(r);
  mesh(geo.circle(0.125), toon(C.glass, { flat: 0.6, rim: 0, ...GLASS, side: THREE.DoubleSide }), { parent: r, pos: [0, 0.25, 0] });
  mesh(geo.torus(0.09, 0.008, 6, 20, PI * 0.4), toon(0xffffff, { flat: 1 }), { parent: r, pos: [0, 0.25, 0.005], rot: [0, 0, PI * 0.55], cast: false });
  return r;
}
/** origin: where the cable enters; prongs point +Z */
export function plug(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? 0x3a3a48;
  b.cyl(0.03, 0.045, 0.06, col, [0, 0, 0.03], [PI / 2, 0, 0]);
  b.box(0.13, 0.11, 0.09, 0.035, col, [0, 0, 0.09]);
  for (const s of [-1, 1]) b.cyl(0.014, 0.014, 0.08, C.steel, [s * 0.03, 0, 0.17], [PI / 2, 0, 0], METAL);
  b.build(r); return r;
}
/** sagging hose cable; set(from, to, sag) with points in the parent's space */
export function cable(o = {}) {
  const r = root(o);
  const hose = new Hose(o.r ?? 0.022, toon(o.color ?? 0x3a3a48, { spec: 0.3 }), { segs: 28, radial: 8 });
  r.add(hose.mesh);
  const A = V3(), B = V3(), M = V3(), floor = o.floor ?? 0.025;
  const set = (from, to, sag = o.sag ?? 0.3) => {
    if (from.isVector3) A.copy(from); else A.set(...from);
    if (to.isVector3) B.copy(to); else B.set(...to);
    M.copy(A).add(B).multiplyScalar(0.5); M.y -= sag * 2; M.y = Math.max(M.y, 2 * floor - (A.y + B.y) / 2);
    hose.set(A, M, B);
  };
  set(o.from ?? [-0.6, 0.1, 0], o.to ?? [0.6, 0.1, 0]);
  return { root: r, set, mesh: hose.mesh };
}
/** floor power strip along X; sockets[i] = local [x,y,z] on top (plug prongs point -Y: rot [PI/2,0,0]) */
export function powerStrip(o = {}) {
  const r = root(o), b = bag(), n = o.sockets ?? 6, d = 0.17, L = n * d + 0.2;
  b.box(L, 0.09, 0.2, 0.035, o.color ?? C.cream, [0, 0.045, 0]);
  const sockets = [];
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + 0.07 + d * (i + 0.5);
    b.cyl(0.062, 0.062, 0.012, C.grey, [x, 0.092, 0]);
    for (const s of [-1, 1]) b.cyl(0.012, 0.012, 0.014, 0x3a3a48, [x + s * 0.024, 0.094, 0]);
    sockets.push([x, 0.1, 0]);
  }
  b.box(0.06, 0.05, 0.1, 0.015, C.red, [-L / 2 + 0.05, 0.095, 0], [0, 0, 0.2], { emissive: 0x501010 });
  b.build(r); r.userData.sockets = sockets;
  return { root: r, sockets, length: L };
}
/** wall switch, origin = centre of back plate on the wall, faces +Z, 0.8 × 1.2 m. set(0 = on/up .. 1 = off/down) */
export function bigSwitch(o = {}) {
  const r = root(o), b = bag();
  b.box(0.8, 1.2, 0.1, 0.05, C.yellow, [0, 0, 0.05]);
  for (let i = 0; i < 4; i++) b.cyl(0.028, 0.028, 0.03, C.greyD, [(i % 2 ? 1 : -1) * 0.33, (i < 2 ? 1 : -1) * 0.53, 0.105], [PI / 2, 0, 0]);
  b.box(0.3, 0.62, 0.05, 0.03, 0x3a3a48, [0, 0, 0.11]);
  b.build(r);
  const lbl = (t, y) => card(0.34, 0.17, (c, W, H) => fit(c, t, W / 2, H / 2, W * 0.95, H, H * 0.9), r, [0, y, 0.106], [0, 0, 0], { transparent: true });
  lbl(o.on ?? 'ON', 0.43); lbl(o.off ?? 'OFF', -0.43);
  const lever = group({ parent: r, pos: [0, 0, 0.13] });
  const l = bag();
  l.cyl(0.06, 0.06, 0.34, C.steel, [0, 0, 0], [0, 0, PI / 2], METAL);
  l.box(0.14, 0.09, 0.36, 0.035, C.red, [0, 0, 0.18]);
  l.cap(0.085, 0.24, C.red, [0, 0, 0.4], [0, 0, PI / 2]);
  l.build(lever);
  const set = (v) => { lever.rotation.x = lerp(-0.62, 0.62, v); };
  set(o.value ?? 0);
  return { root: r, lever, set };
}
/** arcade desk button, footprint centre; press(0..1); setLabel(text) */
export function pushButton(o = {}) {
  const r = root(o), R = o.r ?? 0.2, col = o.color ?? C.red, b = bag();
  b.box(R * 2.7, R * 0.5, R * 2.7, R * 0.2, o.base ?? 0x3a3f63, [0, R * 0.25, 0]);
  b.cyl(R * 1.14, R * 1.2, R * 0.18, C.steel, [0, R * 0.57, 0], [0, 0, 0], METAL);
  b.build(r);
  const cap = group({ parent: r });
  mesh(lathe([[0, 0], [R, 0], [R, R * 0.32], [R * 0.93, R * 0.45], [R * 0.6, R * 0.53], [0, R * 0.56]], 36), toon(col, { spec: 0.5 }), { parent: cap, pos: [0, R * 0.55, 0] });
  let label = o.label ?? 'approve';
  const draw = (c, W, H) => {
    c.clearRect(0, 0, W, H); c.fillStyle = o.plate ?? '#fbf7ef'; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, H * 0.28); c.fill();
    fit(c, label, W / 2, H / 2, W * 0.9, H * 0.85, H * 0.6);
  };
  const tex = canvasTex(512, 192, draw, { dynamic: true });
  // label on a slanted plate in front, readable from the usual camera height
  const plate = group({ parent: r, pos: [0, R * 0.34, R * 1.38], rot: [-0.45, 0, 0] });
  mesh(geo.rbox(R * 2.3, R * 0.86, R * 0.12, R * 0.05), col, { parent: plate, pos: [0, 0, -R * 0.02] });
  decal(R * 2.16, R * 0.81, tex.tex, plate, [0, 0, R * 0.045], [0, 0, 0], { flat: 1, transparent: true });
  const press = (v) => { cap.position.y = -R * 0.3 * clamp(v); };
  press(o.pressed ?? 0);
  return { root: r, cap, press, setLabel: (t) => { label = t; tex.redraw(draw); } };
}
/** origin: base of the screw cap */
export function lightBulb(o = {}) {
  const r = root(o), b = bag();
  b.cyl(0.07, 0.055, 0.1, C.steel, [0, 0.05, 0], [0, 0, 0], METAL);
  for (let i = 0; i < 3; i++) b.tor(0.068, 0.009, C.greyD, [0, 0.03 + i * 0.028, 0], [PI / 2, 0, 0]);
  b.build(r);
  const glass = mesh(lathe([[0.06, 0], [0.075, 0.05], [0.13, 0.12], [0.15, 0.19], [0.13, 0.27], [0.08, 0.315], [0, 0.33]]), toon(0xfff3c4, { spec: 0.6 }), { parent: r, pos: [0, 0.1, 0] });
  const gl = glow(0xffe08a, 0.75, 0.4, { parent: r, pos: [0, 0.28, 0.06] });
  const setOn = (v) => { const k = +v; glass.material.color.set(0xdfe4ee).lerp(new THREE.Color(0xffe27a), k); glass.material.emissive.setRGB(0.25 * k, 0.18 * k, 0); gl.material.opacity = 0.4 * k; };
  setOn(o.on ?? true);
  return { root: r, setOn };
}
export function satDish(o = {}) {
  const r = root(o), b = bag();
  b.cyl(0.14, 0.18, 0.05, C.greyD, [0, 0.025, 0]); b.cyl(0.035, 0.035, 0.36, C.steel, [0, 0.22, 0]);
  const tilt = group({ parent: r, pos: [0, 0.48, 0], rot: [-0.5, 0, 0] });
  b.build(r);
  const d = bag();
  d.add(lathe([[0, 0], [0.14, 0.015], [0.25, 0.055], [0.33, 0.12], [0.34, 0.13]]), C.grey, [0, 0, -0.02], [PI / 2, 0, 0], 1, DS);
  d.rod([0, -0.3, 0.1], [0, 0, 0.3], 0.012, C.greyD); d.ball(0.045, C.red, [0, 0, 0.3]);
  d.build(tilt); return r;
}
/** little server box with blinking lights; update(t) */
export function serverBox(o = {}) {
  const r = root(o), b = bag();
  b.box(0.42, 0.6, 0.38, 0.04, o.color ?? 0x2a2d45, [0, 0.31, 0]);
  for (let i = 0; i < 4; i++) b.box(0.34, 0.1, 0.02, 0.008, 0x3a3f63, [0, 0.13 + i * 0.125, 0.19]);
  b.build(r);
  const leds = [];
  for (let i = 0; i < 8; i++) leds.push(mesh(geo.sphere(0.014, 8, 6), toon(C.mint, { flat: 1 }), { parent: r, pos: [0.07 + (i % 2) * 0.06, 0.13 + Math.floor(i / 2) * 0.125, 0.205], cast: false }));
  const update = (t) => leds.forEach((m, i) => m.material.color.set(hash(i * 7 + Math.floor(t * 5 + i * 0.37)) > 0.4 ? C.mint : 0x26524f));
  update(0);
  return { root: r, update };
}

// ───────── paper / office ─────────
const pageTex = (text, o = {}) => (c, W, H) => {
  c.fillStyle = o.bg ?? '#fffbf2'; c.fillRect(0, 0, W, H);
  if (text) fit(c, text, W / 2, H * 0.22, W * 0.86, H * 0.3, W * 0.15);
  textLines(c, W, text ? H * 0.44 : H * 0.1, H * 0.92, text ? 8 : 12);
};
/** upright sheet, origin = centre, faces +Z */
export function paper(o = {}) {
  const r = root(o), w = o.w ?? 0.26, h = o.h ?? 0.34;
  mesh(geo.box(w, h, 0.006), PAPER, { parent: r });
  card(w, h, o.draw || pageTex(o.text), r, [0, 0, 0.0035]);
  return r;
}
/** stack of paper, footprint centre; h = height in m (0.05 .. 3); setH(h) */
export function paperStack(o = {}) {
  const r = root(o), w = o.w ?? 0.42, d = o.d ?? 0.56;
  const tex = canvasTex(64, 64, (c) => { c.fillStyle = '#fffbf2'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#c3bdd0'; for (let i = 0; i < 8; i++) c.fillRect(0, i * 8 + 5, 64, 2); }, { repeat: true });
  const slabs = [];
  for (let i = 0; i < 12; i++) slabs.push(mesh(geo.box(1, 1, 1), toon(0xffffff, { map: tex.tex, rim: 0 }), { parent: r }));
  const top = card(w * 0.96, d * 0.96, pageTex(o.text ?? ''), r, [0, 0, 0], [-PI / 2, 0, 0]);
  const setH = (h) => {
    const n = clamp(Math.ceil(h / 0.25), 1, 12), dy = h / n;
    slabs.forEach((m, i) => {
      m.visible = i < n; if (i >= n) return;
      m.scale.set(w, dy, d); m.position.set((hash(i + 3) - 0.5) * 0.04, dy * (i + 0.5), (hash(i + 9) - 0.5) * 0.04); m.rotation.y = (hash(i + 17) - 0.5) * 0.14;
      m.material.uniforms.uUvScale.value.set(1, Math.max(0.15, dy / 0.12));
      if (i === n - 1) { top.mesh.position.set(m.position.x, h + 0.002, m.position.z); top.mesh.rotation.z = m.rotation.y; }
    });
  };
  setH(o.h ?? 0.3);
  return { root: r, setH };
}
/**
 * Continuous paper ribbon: leaves the origin at height `from`, drops to the floor and runs toward +Z. setLen(m).
 */
export function printout(o = {}) {
  const r = root(o), w = o.w ?? 0.34, from = o.from ?? 0.6, N = 64, maxLen = o.max ?? 14;
  const tex = canvasTex(256, 512, o.draw || ((c, W, H) => {
    c.fillStyle = '#fffbf2'; c.fillRect(0, 0, W, H); textLines(c, W, 20, H, 16, '#8e88a0');
    c.fillStyle = '#d9d3e2'; for (let y = 12; y < H; y += 32) { c.beginPath(); c.arc(10, y, 5, 0, TAU); c.arc(W - 10, y, 5, 0, TAU); c.fill(); }
  }), { repeat: true });
  const g = track(new THREE.BufferGeometry());
  const pos = new Float32Array((N + 1) * 6), nor = new Float32Array((N + 1) * 6), uv = new Float32Array((N + 1) * 4), idx = [];
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const rib = mesh(g, toon(0xffffff, { map: tex.tex, rim: 0, shade: 0.4, side: THREE.DoubleSide }), { parent: r }); rib.frustumCulled = false;
  const roll = mesh(geo.cyl(0.05, 0.05, w + 0.01, 18), PAPER, { parent: r, rot: [0, 0, PI / 2] });
  const bend = from * 1.2;
  const at = (s) => (s < bend ? [from * Math.pow(1 - s / bend, 2) + 0.006, from * 0.75 * Math.sin(s / bend * PI / 2)] : [0.006 + 0.004 * Math.sin(s * 9), from * 0.75 + (s - bend)]);
  const setLen = (len) => {
    len = clamp(len, 0.01, maxLen);
    for (let i = 0; i <= N; i++) {
      const s = len * i / N, [y, z] = at(s), [y2, z2] = at(s + 0.01), dy = y2 - y, dz = z2 - z, l = Math.hypot(dy, dz) || 1;
      const x = Math.sin(z * 1.3) * 0.05 * clamp(z - from);
      for (let j = 0; j < 2; j++) {
        const k = (i * 2 + j) * 3;
        pos[k] = x + (j - 0.5) * w; pos[k + 1] = y; pos[k + 2] = z;
        nor[k] = 0; nor[k + 1] = dz / l; nor[k + 2] = -dy / l;
        uv[(i * 2 + j) * 2] = j; uv[(i * 2 + j) * 2 + 1] = (len - s) / (w * 2);
      }
      if (i === N) roll.position.set(x, y + 0.04, z);
    }
    for (const n of ['position', 'normal', 'uv']) g.attributes[n].needsUpdate = true;
  };
  setLen(o.len ?? 1.5);
  return { root: r, setLen };
}
export const scroll = printout;
/** very long bill */
export const receipt = (o = {}) => printout({
  w: 0.24, from: 0.5, ...o,
  draw: (c, W, H) => {
    c.fillStyle = '#fffbf2'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) { const y = 18 + i * 36; c.fillStyle = '#8e88a0'; c.fillRect(20, y, 60 + 90 * hash(i), 10); c.fillStyle = '#1d1420'; c.font = `900 22px ${FONT}`; c.textAlign = 'right'; c.fillText('$' + (3 + Math.floor(hash(i + 4) * 60)), W - 18, y + 12); }
  },
});
/** absurdly long terms-and-conditions */
export const contract = (o = {}) => printout({
  w: 0.44, from: 0.8, ...o,
  draw: (c, W, H) => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, W, H); fit(c, o.title ?? 'terms & conditions', W / 2, 40, W * 0.9, 60, 30); for (let y = 90; y < H - 10; y += 14) { c.fillStyle = '#9b95ab'; c.fillRect(22, y, (W - 44) * (0.75 + 0.25 * hash(y)), 5); } },
});
/** origin: grip at centre; faces +Z */
export function clipboard(o = {}) {
  const r = root(o), b = bag();
  b.box(0.3, 0.4, 0.022, 0.01, C.woodL, [0, 0, 0]);
  b.box(0.13, 0.05, 0.035, 0.012, C.steel, [0, 0.195, 0.012], [0, 0, 0], METAL);
  b.build(r);
  const screen = card(0.26, 0.34, o.draw || ((c, W, H) => { c.fillStyle = '#fffbf2'; c.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { const y = H * (0.18 + i * 0.2); c.strokeStyle = '#3fae6a'; c.lineWidth = 14; c.beginPath(); c.moveTo(40, y); c.lineTo(62, y + 22); c.lineTo(100, y - 24); c.stroke(); c.fillStyle = '#8e88a0'; c.fillRect(130, y - 8, 180, 20); } }), r, [0, -0.015, 0.013], [0, 0, 0], { dynamic: true }).c;
  return r;
}
export function folder(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? 0xf2b85c;
  b.box(0.36, 0.27, 0.012, 0.005, col, [0, 0, -0.012]); b.box(0.13, 0.05, 0.012, 0.005, col, [-0.09, 0.145, -0.012]);
  b.box(0.33, 0.25, 0.008, 0, PAPER, [0.005, 0.012, 0]); b.box(0.36, 0.24, 0.012, 0.005, col, [0, -0.015, 0.012]);
  b.build(r);
  if (o.label) card(0.24, 0.08, (c, W, H) => { c.fillStyle = '#fffbf2'; c.fillRect(0, 0, W, H); fit(c, o.label, W / 2, H / 2, W * 0.9, H, H * 0.7); }, r, [0, -0.02, 0.019]);
  return r;
}
/** lying flat, footprint centre; title on the top cover */
export function book(o = {}) {
  const r = root(o), b = bag(), w = o.w ?? 0.3, d = o.d ?? 0.4, h = o.h ?? 0.08, col = o.color ?? C.periwinkle;
  b.box(w, 0.018, d, 0.006, col, [0, 0.009, 0]); b.box(w, 0.018, d, 0.006, col, [0, h - 0.009, 0]);
  b.cyl(h / 2, h / 2, d, col, [-w / 2 + 0.01, h / 2, 0], [PI / 2, 0, 0]);
  b.box(w - 0.03, h - 0.03, d - 0.03, 0, PAPER, [0.005, h / 2, 0]);
  b.build(r);
  if (o.title) card(w * 0.82, d * 0.8, (c, W, H) => fit(c, o.title, W / 2, H / 2, W * 0.94, H * 0.8, W * 0.22, '#ffffff'), r, [0, h + 0.002, 0], [-PI / 2, 0, 0], { transparent: true });
  return r;
}
export function bookStack(o = {}) {
  const r = root(o), n = o.n ?? 4, b = bag(); let y = 0;
  const cols = [C.coral, C.periwinkle, C.green, C.yellow, C.purple];
  for (let i = 0; i < n; i++) {
    const h = 0.06 + 0.04 * hash(i + 2), w = 0.3 + 0.08 * hash(i + 5), ry = (hash(i + 8) - 0.5) * 0.5, col = cols[i % 5];
    b.box(w, h, 0.38, 0.012, col, [0, y + h / 2, 0], [0, ry, 0]);
    b.box(w - 0.02, h - 0.028, 0.02, 0, PAPER, [Math.sin(ry) * 0.183, y + h / 2, Math.cos(ry) * 0.183], [0, ry, 0]);
    y += h;
  }
  b.build(r); return r;
}
/** upright, origin = centre, faces +Z. setHeadline(text, sub) */
export function newspaper(o = {}) {
  const r = root(o), w = o.w ?? 0.72, h = o.h ?? 0.96;
  mesh(geo.box(w, h, 0.012), 0xf1ece0, { parent: r });
  let head = o.headline ?? 'LOCAL CAT STILL FAT', sub = o.sub ?? 'experts "not surprised"';
  const draw = (c, W, H) => {
    c.fillStyle = '#f7f2e6'; c.fillRect(0, 0, W, H); fit(c, o.masthead ?? 'the daily blip', W / 2, H * 0.06, W * 0.9, H * 0.07, H * 0.06);
    c.fillStyle = '#1d1420'; c.fillRect(W * 0.04, H * 0.11, W * 0.92, 5);
    fit(c, head, W / 2, H * 0.27, W * 0.92, H * 0.26, H * 0.13);
    fit(c, sub, W / 2, H * 0.44, W * 0.9, H * 0.06, H * 0.038, '#5a5468', 700);
    c.save(); c.translate(W * 0.06, H * 0.49);
    const pw = W * 0.56, ph = H * 0.45; c.fillStyle = '#bcd7ea'; c.fillRect(0, 0, pw, ph);
    if (o.photo) o.photo(c, pw, ph);
    else { // a very round cat
      const x = pw / 2, y = ph * 0.6, R = ph * 0.34; c.fillStyle = '#8d8496';
      c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.beginPath(); for (const s of [-1, 1]) { c.moveTo(x + s * R * 0.75, y - R * 0.66); c.lineTo(x + s * R * 0.62, y - R * 1.35); c.lineTo(x + s * R * 0.15, y - R * 0.98); } c.fill();
      c.strokeStyle = '#1d1420'; c.lineWidth = 5; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(x + s * R * 0.2, y - R * 0.3); c.lineTo(x + s * R * 0.5, y - R * 0.3); for (const k of [-1, 1]) { c.moveTo(x + s * R * 0.3, y); c.lineTo(x + s * R * 1.05, y + k * R * 0.14); } } c.moveTo(x - 10, y - 4); c.quadraticCurveTo(x, y + 14, x + 10, y - 4); c.stroke();
    }
    c.restore();
    c.fillStyle = '#b4aec0'; for (let i = 0; i < 15; i++) c.fillRect(W * 0.66, H * (0.5 + i * 0.029), W * (0.22 + 0.06 * hash(i)), H * 0.012);
  };
  const { c } = card(w * 0.96, h * 0.97, draw, r, [0, 0, 0.0075], [0, 0, 0], { dynamic: true });
  return { root: r, setHeadline: (a, b2 = sub) => { head = a; sub = b2; c.redraw(); } };
}
/** upright, faces +Z, origin centre */
export function envelope(o = {}) {
  const r = root(o), w = o.w ?? 0.34, h = w * 0.62;
  mesh(geo.rbox(w, h, 0.02, 0.008), o.color ?? PAPER, { parent: r });
  card(w * 0.97, h * 0.95, (c, W, H) => { c.strokeStyle = '#b4a890'; c.lineWidth = 7; c.beginPath(); c.moveTo(4, 4); c.lineTo(W / 2, H * 0.56); c.lineTo(W - 4, 4); c.moveTo(4, H - 4); c.lineTo(W * 0.38, H * 0.45); c.moveTo(W - 4, H - 4); c.lineTo(W * 0.62, H * 0.45); c.stroke(); c.fillStyle = '#e8453c'; c.beginPath(); c.arc(W / 2, H * 0.56, H * 0.13, 0, TAU); c.fill(); }, r, [0, 0, 0.011], [0, 0, 0], { transparent: true });
  return r;
}
/** card hinged on its left edge; origin = centre of the closed card; setOpen(0..1) */
export function greetingCard(o = {}) {
  const r = root(o), w = 0.26, h = 0.34, col = o.color ?? C.pink;
  const back = group({ parent: r });
  mesh(geo.box(w, h, 0.008), col, { parent: back, pos: [0, 0, -0.005] });
  card(w * 0.94, h * 0.95, o.inside || ((c, W, H) => { c.fillStyle = '#fffbf2'; c.fillRect(0, 0, W, H); fit(c, o.text ?? 'you make every day brighter ♥', W / 2, H / 2, W * 0.84, H * 0.8, W * 0.16, '#c0436a'); }), back, [0, 0, 0]);
  const hinge = group({ parent: r, pos: [-w / 2, 0, 0.006] });
  const leaf = group({ parent: hinge, pos: [w / 2, 0, 0] });
  mesh(geo.box(w, h, 0.008), col, { parent: leaf });
  card(w * 0.94, h * 0.95, o.front || ((c, W, H) => { c.fillStyle = css(col); c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; fit(c, '♥', W / 2, H * 0.4, W, H, W * 0.7, '#fff'); fit(c, 'for you', W / 2, H * 0.78, W * 0.9, H * 0.2, W * 0.2, '#fff'); }), leaf, [0, 0, 0.0045]);
  card(w * 0.94, h * 0.95, (c, W, H) => { c.fillStyle = '#fbf3e8'; c.fillRect(0, 0, W, H); }, leaf, [0, 0, -0.0045], [0, PI, 0]);
  const setOpen = (v) => { hinge.rotation.y = -v * 2.6; };
  setOpen(o.open ?? 0);
  return { root: r, setOpen };
}
/** origin = centre, faces +Z (stick on walls/screens) */
export function stickyNote(o = {}) {
  const r = root(o), s = o.size ?? 0.2;
  card(s, s, (c, W, H) => { c.fillStyle = css(o.color ?? 0xffe36e); c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, 0, W, H * 0.14); fit(c, o.text ?? 'call mum', W / 2, H * 0.55, W * 0.86, H * 0.76, W * 0.24); }, r, [0, 0, 0.004], [0, 0, 0], { side: THREE.DoubleSide });
  return r;
}
/** tear-off wall calendar; origin = centre of back, faces +Z, 0.6 × 0.72 m. setPage(title,big), setStrike(0..1), setTear(0..1) */
export function calendarPage(o = {}) {
  const r = root(o), b = bag(), w = 0.6, h = 0.72;
  b.box(w + 0.04, h + 0.04, 0.035, 0.012, C.cream, [0, 0, 0.018]);
  b.box(w + 0.06, 0.09, 0.07, 0.025, C.red, [0, h / 2, 0.035]);
  for (const s of [-1, 1]) b.tor(0.035, 0.011, C.steel, [s * 0.17, h / 2 + 0.04, 0.045], [0, PI / 2, 0]);
  b.build(r);
  let title = o.title ?? 'march', big = o.big ?? 'MON', strike = o.strike ?? 0, circle = o.circle ?? false;
  const draw = (c, W, H) => {
    c.fillStyle = '#fffbf2'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8453c'; c.fillRect(0, 0, W, H * 0.22);
    fit(c, title, W / 2, H * 0.115, W * 0.9, H * 0.18, H * 0.13, '#fff'); fit(c, big, W / 2, H * 0.6, W * 0.9, H * 0.7, H * 0.4);
    if (circle) { c.strokeStyle = '#e8453c'; c.lineWidth = 12; c.beginPath(); c.ellipse(W / 2, H * 0.6, W * 0.44, H * 0.26, -0.1, 0, TAU); c.stroke(); }
    if (strike > 0) { c.strokeStyle = '#e8453c'; c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.moveTo(W * 0.08, H * 0.7); c.lineTo(W * 0.08 + W * 0.84 * strike, H * 0.7 - H * 0.22 * strike); c.stroke(); }
  };
  const { c } = card(w, h - 0.06, draw, r, [0, -0.02, 0.039], [0, 0, 0], { dynamic: true });
  const tear = group({ parent: r, pos: [0, h / 2 - 0.06, 0.05] });
  card(w, h - 0.06, draw, tear, [0, -(h - 0.06) / 2, 0], [0, 0, 0], { side: THREE.DoubleSide });
  tear.visible = false;
  return {
    root: r,
    setStrike(v) { strike = clamp(v); c.redraw(); },
    setPage(a, b2) { title = a; big = b2; c.redraw(); },
    setTear(v) { tear.visible = v > 0 && v < 1; tear.position.set(0.25 * v, h / 2 - 0.06 - 0.9 * v * v, 0.05 + 0.35 * v); tear.rotation.set(-v * 1.2, 0, -v * 0.8); },
  };
}
/** rubber stamp; origin = bottom face; grip knob at y 0.24 */
export function stampTool(o = {}) {
  const r = root(o), b = bag();
  b.box(0.24, 0.05, 0.14, 0.012, o.color ?? C.red, [0, 0.025, 0]);
  b.box(0.27, 0.07, 0.17, 0.02, C.wood, [0, 0.085, 0]);
  b.cyl(0.035, 0.05, 0.1, C.woodD, [0, 0.16, 0]); b.ball(0.07, C.wood, [0, 0.235, 0], [1, 0.8, 1]);
  b.build(r); return r;
}
/** origin = handle grip */
export function briefcase(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? C.woodD;
  b.tor(0.075, 0.018, 0x3a3a48, [0, -0.03, 0], [0, 0, 0], PI);
  b.box(0.5, 0.33, 0.13, 0.04, col, [0, -0.2, 0]);
  b.box(0.51, 0.025, 0.14, 0.008, 0x5c3820, [0, -0.11, 0]);
  for (const s of [-1, 1]) b.box(0.055, 0.07, 0.02, 0.008, GOLD, [s * 0.13, -0.11, 0.07], [0, 0, 0], METAL);
  b.build(r); return r;
}
/** to-go cup, origin = centre of cup (grip) */
export function coffeeCup(o = {}) {
  const r = root(o), b = bag();
  b.cyl(0.075, 0.058, 0.19, C.cream, [0, 0, 0]);
  b.cyl(0.074, 0.066, 0.075, o.color ?? C.terracotta, [0, -0.005, 0]);
  b.cyl(0.08, 0.08, 0.025, 0x3a3a48, [0, 0.105, 0]); b.cyl(0.055, 0.068, 0.025, 0x3a3a48, [0, 0.128, 0]);
  b.build(r); return r;
}
/** origin = centre of mug body; handle toward +X. update(t) animates steam */
export function mug(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? C.coral;
  b.add(lathe([[0, -0.08], [0.07, -0.08], [0.085, -0.06], [0.085, 0.08], [0.07, 0.08], [0.07, -0.055], [0, -0.055]]), col, [0, 0, 0], [0, 0, 0], 1, DS);
  b.tor(0.048, 0.017, col, [0.085, 0, 0], [0, 0, -PI / 2], PI);
  b.cyl(0.07, 0.07, 0.01, 0x6b3f28, [0, 0.055, 0]);
  if (o.heart !== false) b.ball(0.022, C.cream, [0, 0, 0.082], [1, 1, 0.25]);
  b.build(r);
  const st = steamFx({ parent: r, pos: [0, 0.1, 0] });
  let on = o.steam ?? true;
  const update = (t) => { st.update(on ? t + 2 : -1); };
  update(0);
  return { root: r, update, setSteam: (v) => { on = v; } };
}
export function pointerStick(o = {}) {
  const r = root(o), b = bag(), L = o.len ?? 0.7;
  b.rod([0, -0.06, 0], [0, L, 0], 0.014, C.wood); b.rod([0, -0.07, 0], [0, 0.07, 0], 0.024, 0x3a3a48); b.ball(0.028, C.red, [0, L + 0.01, 0]);
  b.build(r); return r;
}
/** hand sign; origin = grip on the stick, board above, faces +Z. setText(text) */
export function signStick(o = {}) {
  const r = root(o), b = bag(), w = o.w ?? 0.6, h = o.h ?? 0.38, len = o.len ?? 0.3;
  b.rod([0, -0.12, 0], [0, len, 0], 0.022, C.woodL);
  b.box(w, h, 0.035, 0.015, C.woodL, [0, len + h / 2, 0.01]);
  b.build(r);
  let text = o.text ?? 'hello!';
  const draw = (c, W, H) => { c.fillStyle = css(o.color ?? 0xfbf7ef); c.fillRect(0, 0, W, H); fit(c, text, W / 2, H / 2, W * 0.88, H * 0.84, H * 0.5, o.ink ?? '#1d1420'); };
  const { c } = card(w - 0.04, h - 0.04, draw, r, [0, len + h / 2, 0.029], [0, 0, 0], { dynamic: true, flat: 1 });
  return { root: r, setText: (t) => { text = t; c.redraw(); } };
}
/** desk nameplate, footprint centre */
export function nameplate(o = {}) {
  const r = root(o), w = o.w ?? 0.5;
  mesh(geo.rbox(w, 0.04, 0.12, 0.012), C.woodD, { parent: r, pos: [0, 0.02, 0] });
  const p = group({ parent: r, pos: [0, 0.095, 0], rot: [-0.22, 0, 0] });
  mesh(geo.rbox(w * 0.94, 0.13, 0.035, 0.012), toon(GOLD, METAL), { parent: p });
  card(w * 0.88, 0.1, (c, W, H) => fit(c, o.text ?? 'SORRY', W / 2, H / 2, W * 0.94, H, H * 0.8), p, [0, 0, 0.019], [0, 0, 0], { transparent: true });
  return r;
}
export function ballotBox(o = {}) {
  const r = root(o), b = bag();
  b.box(0.5, 0.4, 0.4, 0.035, o.color ?? C.periwinkle, [0, 0.2, 0]); b.box(0.54, 0.05, 0.44, 0.02, C.cream, [0, 0.42, 0]); b.box(0.26, 0.01, 0.04, 0, 0x1d1420, [0, 0.447, 0]);
  b.box(0.2, 0.2, 0.006, 0, PAPER, [0.03, 0.5, 0], [0, 0, 0.18]);
  b.build(r);
  card(0.36, 0.14, (c, W, H) => fit(c, o.label ?? 'VOTE', W / 2, H / 2, W * 0.9, H, H * 0.85, '#fff'), r, [0, 0.22, 0.202], [0, 0, 0], { transparent: true });
  return r;
}
/** origin = handle grip; head up +Y. With block: opts.block */
export function gavel(o = {}) {
  const r = root(o), b = bag();
  b.rod([0, -0.09, 0], [0, 0.22, 0], 0.024, C.wood);
  b.cyl(0.065, 0.065, 0.2, C.woodD, [0, 0.25, 0], [0, 0, PI / 2]);
  for (const s of [-1, 1]) b.cyl(0.07, 0.07, 0.035, GOLD, [s * 0.075, 0.25, 0], [0, 0, PI / 2], METAL);
  if (o.block) b.cyl(0.11, 0.12, 0.05, C.woodD, [0.3, -0.09, 0]);
  b.build(r); return r;
}
export function trophy(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? GOLD;
  b.box(0.2, 0.09, 0.2, 0.015, C.woodD, [0, 0.045, 0]);
  b.add(lathe([[0, 0], [0.08, 0], [0.03, 0.03], [0.025, 0.09], [0.07, 0.12], [0.13, 0.2], [0.14, 0.33], [0.12, 0.33], [0.1, 0.22], [0, 0.17]]), col, [0, 0.09, 0], [0, 0, 0], 1, { ...METAL, side: THREE.DoubleSide });
  for (const s of [-1, 1]) b.tor(0.065, 0.018, col, [s * 0.14, 0.36, 0], [0, 0, s > 0 ? -PI / 2 : PI / 2], PI, METAL);
  b.build(r); return r;
}
/** origin = centre, faces +Z */
export function rosette(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? C.blue, R = o.r ?? 0.14;
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.ball(R * 0.3, col, [Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8, -0.01], [1, 1, 0.35]); }
  for (const s of [-1, 1]) b.box(R * 0.5, R * 1.5, 0.012, 0.004, col, [s * R * 0.35, -R * 1.25, -0.03], [0, 0, s * 0.25]);
  b.cyl(R * 0.82, R * 0.82, 0.035, GOLD, [0, 0, 0], [PI / 2, 0, 0], METAL);
  b.build(r);
  card(R * 1.4, R * 1.4, (c, W, H) => fit(c, o.text ?? '1st', W / 2, H / 2, W * 0.85, H * 0.8, H * 0.5), r, [0, 0, 0.02], [0, 0, 0], { transparent: true });
  return r;
}
/** hanging tag; origin = string end, tag hangs below, faces +Z. setText */
export function priceTag(o = {}) {
  const r = root(o), b = bag();
  b.rod([0, 0, 0], [0.02, -0.08, 0], 0.005, C.greyD);
  b.build(r);
  let text = o.text ?? '$400';
  const draw = (c, W, H) => { c.beginPath(); c.moveTo(W * 0.5, 4); c.lineTo(W - 6, H * 0.3); c.lineTo(W - 6, H - 6); c.lineTo(6, H - 6); c.lineTo(6, H * 0.3); c.closePath(); c.fillStyle = css(o.color ?? 0xffe36e); c.fill(); c.strokeStyle = '#1d1420'; c.lineWidth = 9; c.stroke(); c.beginPath(); c.arc(W / 2, H * 0.17, 14, 0, TAU); c.fillStyle = '#1d1420'; c.fill(); fit(c, text, W / 2, H * 0.62, W * 0.84, H * 0.6, H * 0.34); };
  const { c } = card(o.w ?? 0.2, (o.w ?? 0.2) * 1.05, draw, r, [0.02, -0.07 - (o.w ?? 0.2) * 0.42, 0], [0, 0, -0.08], { transparent: true, dynamic: true, side: THREE.DoubleSide });
  return { root: r, setText: (t) => { text = t; c.redraw(); } };
}

// ───────── money / valuables ─────────
const coinParts = (b, R, p, rot = [0, 0, 0]) => {
  b.add(geo.cyl(R, R, R * 0.26, 28), GOLD, p, rot, 1, METAL);
  b.add(geo.cyl(R * 0.76, R * 0.76, R * 0.3, 28), 0xf0ad2a, p, rot, 1, METAL);
};
/** standing coin facing +Z, origin = centre */
export function coin(o = {}) {
  const r = root(o), b = bag(), R = o.r ?? 0.1;
  coinParts(b, R, [0, 0, 0], [PI / 2, 0, 0]);
  b.build(r);
  for (const s of [1, -1]) card(R * 1.4, R * 1.4, (c, W, H) => fit(c, o.text ?? '$', W / 2, H / 2 + 6, W, H, H * 0.82, '#ffeea8'), r, [0, 0, s * R * 0.16], [0, s < 0 ? PI : 0, 0], { transparent: true });
  return r;
}
export function coinStack(o = {}) {
  const r = root(o), b = bag(), R = o.r ?? 0.09, n = o.n ?? 8;
  for (let i = 0; i < n; i++) coinParts(b, R, [(hash(i) - 0.5) * R * 0.3, R * 0.14 + i * R * 0.3, (hash(i + 30) - 0.5) * R * 0.3]);
  b.build(r); return r;
}
export function cashStack(o = {}) {
  const r = root(o), b = bag(), n = o.n ?? 3;
  for (let i = 0; i < n; i++) {
    const ry = (hash(i + 4) - 0.5) * 0.3, y = 0.03 + i * 0.062;
    b.box(0.32, 0.058, 0.17, 0.008, 0x86cf8c, [0, y, 0], [0, ry, 0]);
    b.box(0.07, 0.062, 0.176, 0.006, C.cream, [0, y, 0], [0, ry, 0]);
  }
  b.build(r);
  card(0.09, 0.09, (c, W, H) => fit(c, '$', W / 2, H / 2, W, H, H * 0.85, '#2c7a45'), r, [0.09, n * 0.062 + 0.001, 0], [-PI / 2, 0, (hash(n + 3) - 0.5) * 0.3], { transparent: true });
  return r;
}
/** big ornate key, lying in the XY plane (bow left, bit right), origin = centre; ≈0.6 m */
export function goldKey(o = {}) {
  const r = root(o), b = bag(), m = { ...METAL, emissive: 0x2a1c00 };
  b.tor(0.095, 0.028, GOLD, [-0.2, 0, 0], [0, 0, 0], TAU, m);
  for (const [dx, dy] of [[-0.12, 0], [0, 0.12], [0, -0.12]]) { b.tor(0.04, 0.018, GOLD, [-0.2 + dx, dy, 0], [0, 0, 0], TAU, m); }
  b.ball(0.03, C.red, [-0.2, 0, 0], 1, [0, 0, 0], { spec: 1 });
  b.cyl(0.03, 0.03, 0.4, GOLD, [0.08, 0, 0], [0, 0, PI / 2], m);
  for (const x of [-0.08, -0.04, 0.27]) b.tor(0.036, 0.014, GOLD, [x, 0, 0], [0, PI / 2, 0], TAU, m);
  b.box(0.045, 0.13, 0.04, 0.01, GOLD, [0.18, -0.07, 0], [0, 0, 0], m); b.box(0.05, 0.095, 0.04, 0.01, GOLD, [0.25, -0.055, 0], [0, 0, 0], m);
  b.build(r); return r;
}
/** origin = centre of body; setOpen(0..1) */
export function padlock(o = {}) {
  const r = root(o), b = bag();
  b.box(0.3, 0.24, 0.12, 0.05, o.color ?? GOLD, [0, 0, 0], [0, 0, 0], METAL);
  b.cyl(0.035, 0.035, 0.02, 0x3a2a10, [0, 0.01, 0.062], [PI / 2, 0, 0]); b.box(0.028, 0.075, 0.02, 0.006, 0x3a2a10, [0, -0.04, 0.062]);
  b.build(r);
  const shackle = group({ parent: r, pos: [-0.085, 0.11, 0] }), s = bag();
  s.tor(0.085, 0.028, C.steel, [0.085, 0.09, 0], [0, 0, 0], PI, METAL);
  s.cyl(0.028, 0.028, 0.12, C.steel, [0, 0.035, 0], [0, 0, 0], METAL); s.cyl(0.028, 0.028, 0.1, C.steel, [0.17, 0.045, 0], [0, 0, 0], METAL);
  s.build(shackle);
  const setOpen = (v) => { shackle.position.y = 0.11 + 0.08 * clamp(v * 2); shackle.rotation.y = -clamp(v * 2 - 1) * 2.2; };
  setOpen(+(o.open ?? 0));
  return { root: r, shackle, setOpen };
}
/** chain of chunky links; set(from, to, sag) */
export function chain(o = {}) {
  const r = root(o), R = o.r ?? 0.05, n = o.n ?? 40;
  const links = new THREE.InstancedMesh(geo.torus(R, R * 0.3, 8, 16), toon(o.color ?? C.steel, METAL), n);
  links.frustumCulled = false; links.layers.enable(1); r.add(links); track(links);
  const A = V3(), B = V3(), P = V3(), Q = V3(), dir = V3(), mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), tw = new THREE.Quaternion(), X = V3(1, 0, 0), ONE = V3(1.35, 1, 1), S1 = V3();
  const at = (v, u, sag) => v.copy(A).lerp(B, u).setY(lerp(A.y, B.y, u) - sag * 4 * u * (1 - u));
  const set = (from, to, sag = o.sag ?? 0.2) => {
    if (from.isVector3) A.copy(from); else A.set(...from);
    if (to.isVector3) B.copy(to); else B.set(...to);
    let len = 0; at(P, 0, sag); for (let i = 1; i <= 20; i++) { at(Q, i / 20, sag); len += P.distanceTo(Q); P.copy(Q); }
    const step = R * 1.9, count = Math.min(n, Math.max(2, Math.round(len / step)));
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / count;
      at(P, u, sag); at(Q, u + 0.01, sag); dir.copy(Q).sub(P).normalize();
      q.setFromUnitVectors(X, dir); tw.setFromAxisAngle(X, i % 2 ? PI / 2 : 0); q.multiply(tw);
      S1.copy(ONE).multiplyScalar(i < count ? Math.max(1, len / count / step) : 0);
      links.setMatrixAt(i, mtx.compose(P, q, S1));
    }
    links.instanceMatrix.needsUpdate = true;
  };
  set(o.from ?? [-0.6, 0.6, 0], o.to ?? [0.6, 0.6, 0]);
  return { root: r, set };
}
/** bank vault door, footprint centre at floor, faces +Z, 2.3 m. setOpen(0..1) swings it, setSpin(rad) */
export function vaultDoor(o = {}) {
  const r = root(o), b = bag(), R = o.r ?? 0.95, cy = R + 0.18;
  b.box(R * 2.45, R * 2.45, 0.1, 0.04, o.wall ?? 0x565b78, [0, cy, -0.16]);
  b.cyl(R * 1.02, R * 1.02, 0.02, 0x141422, [0, cy, -0.1], [PI / 2, 0, 0], { flat: 1 }, 48);
  b.tor(R * 1.08, 0.11, C.greyD, [0, cy, -0.06], [0, 0, 0], TAU, METAL);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.ball(0.05, C.steel, [Math.cos(a) * R * 1.08, cy + Math.sin(a) * R * 1.08, 0.05], 1, [0, 0, 0], METAL); }
  for (const s of [-1, 1]) b.cyl(0.07, 0.07, 0.28, 0x6b7386, [-R * 1.08, cy + s * R * 0.45, 0.03]);
  b.build(r);
  const door = group({ parent: r, pos: [-R * 1.04, cy, 0.04] }), inner = group({ parent: door, pos: [R * 1.04, 0, 0] });
  const d = bag();
  d.cyl(R, R, 0.2, C.steel, [0, 0, 0], [PI / 2, 0, 0], METAL, 48);
  d.tor(R * 0.86, 0.035, C.greyD, [0, 0, 0.11]);
  for (const s of [-1, 1]) d.box(R * 0.5, 0.12, 0.08, 0.03, 0x6b7386, [-R * 0.8, s * R * 0.45, 0.11]);
  d.build(inner);
  const wheel = group({ parent: inner, pos: [0, -R * 0.14, 0.24] }), w = bag(), wr = R * 0.34;
  w.tor(wr, 0.04, GOLD, [0, 0, 0], [0, 0, 0], TAU, METAL); w.cyl(0.09, 0.11, 0.16, GOLD, [0, 0, -0.03], [PI / 2, 0, 0], METAL);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; w.rod([0, 0, 0], [Math.cos(a) * wr * 1.28, Math.sin(a) * wr * 1.28, 0], 0.028, GOLD, METAL); w.ball(0.05, GOLD, [Math.cos(a) * wr * 1.3, Math.sin(a) * wr * 1.3, 0], 1, [0, 0, 0], METAL); }
  w.build(wheel);
  if (o.label !== '') card(R * 1.35, R * 0.42, (c, W, H) => { c.fillStyle = '#fbf7ef'; c.beginPath(); c.roundRect(0, 0, W, H, 30); c.fill(); fit(c, o.label ?? 'GYM\ncancellations dept.', W / 2, H / 2, W * 0.92, H * 0.9, H * 0.42); }, inner, [0, R * 0.5, 0.125], [0, 0, 0], { transparent: true });
  const setSpin = (a) => { wheel.rotation.z = a; };
  const setOpen = (v) => { door.rotation.y = -v * 1.9; wheel.rotation.z = -clamp(v * 3) * 3.5; };
  setOpen(o.open ?? 0);
  return { root: r, wheel, door, setOpen, setSpin };
}
export const safeDoor = vaultDoor;
/** origin = base of the crown */
export function crown(o = {}) {
  const r = root(o), b = bag(), R = o.r ?? 0.17;
  b.add(geo.cyl(R * 1.04, R, R * 0.55, 30), GOLD, [0, R * 0.28, 0], [0, 0, 0], 1, METAL);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.sin(a) * R * 0.95, z = Math.cos(a) * R * 0.95; b.add(geo.cone(R * 0.28, R * 0.6, 12), GOLD, [x, R * 0.82, z], [0, 0, 0], 1, METAL); b.ball(R * 0.1, GOLD, [x, R * 1.16, z], 1, [0, 0, 0], METAL); b.ball(R * 0.12, i % 2 ? C.mint : C.red, [x * 1.08, R * 0.3, z * 1.08], 1, [0, 0, 0], { spec: 1 }); }
  b.build(r); return r;
}
/** floating gold ring; origin = ring centre (put ≈0.12 above a head) */
export function halo(o = {}) {
  const r = root(o), R = o.r ?? 0.24;
  mesh(geo.torus(R, R * 0.13, 12, 40), toon(0xffe27a, { flat: 0.7, emissive: 0x3a2a00 }), { parent: r, rot: [PI / 2 - 0.12, 0, 0], cast: false });
  glow(0xffd166, R * 3, 0.2, { parent: r });
  return r;
}
/** origin = between the eyes, faces +Z; width ≈0.46 */
export function burglarMask(o = {}) {
  const r = root(o), s = new THREE.Shape();
  s.moveTo(-0.23, 0.03); s.quadraticCurveTo(-0.2, 0.11, -0.08, 0.08); s.quadraticCurveTo(0, 0.05, 0.08, 0.08); s.quadraticCurveTo(0.2, 0.11, 0.23, 0.03); s.quadraticCurveTo(0.2, -0.1, 0.08, -0.07); s.quadraticCurveTo(0, -0.01, -0.08, -0.07); s.quadraticCurveTo(-0.2, -0.1, -0.23, 0.03);
  for (const x of [-0.1, 0.1]) { const h = new THREE.Path(); h.absellipse(x, 0.008, 0.055, 0.045, 0, TAU, true); s.holes.push(h); }
  mesh(extrude(s, 0.015, 0.006), 0x2a2438, { parent: r });
  return r;
}
/** origin = neck; hangs down and back. update(t) flutters */
export function cape(o = {}) {
  const r = root(o), W = o.w ?? 0.6, H = o.h ?? 0.75;
  const g = track(new THREE.PlaneGeometry(1, 1, 8, 8)), p = g.attributes.position, base = p.array.slice();
  const m = mesh(g, toon(o.color ?? C.red, DS), { parent: r }); m.frustumCulled = false;
  const update = (t, wind = o.wind ?? 0.3) => {
    for (let i = 0; i < p.count; i++) {
      const u = base[i * 3], v = 0.5 - base[i * 3 + 1];
      p.setXYZ(i, u * W * (0.55 + 0.45 * v), -v * H * (1 - 0.25 * wind * v), -v * H * (0.2 + wind * 0.7) + Math.sin(v * 6 - t * 7 + u * 3) * 0.06 * v * (0.4 + wind) + u * u * 0.25);
    }
    p.needsUpdate = true; g.computeVertexNormals();
  };
  update(0);
  { const b = bag(); b.ball(0.035, GOLD, [-W * 0.24, 0, 0.02]); b.ball(0.035, GOLD, [W * 0.24, 0, 0.02]); b.build(r); }
  return { root: r, update };
}

// ───────── food ─────────
const CRUST = 0xe0a050, CHEESE = 0xffd257, PEPP = 0xd8412f;
/** wedge lying flat, tip toward +Z, origin = centre */
export function pizzaSlice(o = {}) {
  const r = root(o), s = new THREE.Shape(); s.moveTo(0, -0.18); s.lineTo(0.13, 0.13); s.quadraticCurveTo(0, 0.19, -0.13, 0.13); s.closePath();
  const b = bag();
  b.add(extrude(s, 0.02, 0.006), CHEESE, [0, 0.018, 0], [-PI / 2, 0, PI]);
  b.cap(0.026, 0.23, CRUST, [0, 0.03, -0.145], [0, 0, PI / 2]);
  for (const [x, z] of [[0.04, -0.07], [-0.045, -0.04], [0.005, 0.05]]) b.cyl(0.03, 0.03, 0.012, PEPP, [x, 0.033, z]);
  b.build(r); return r;
}
function pizzaBoxParts(b, y, ry = 0) {
  b.box(0.52, 0.065, 0.52, 0.008, 0xd9a86c, [0, y + 0.033, 0], [0, ry, 0]);
  b.box(0.3, 0.002, 0.3, 0, C.red, [0, y + 0.0665, 0], [0, ry, 0]);
  b.cyl(0.11, 0.11, 0.003, C.cream, [0, y + 0.068, 0], [0, ry, 0]);
}
/** footprint centre; setOpen(0..1) */
export function pizzaBox(o = {}) {
  const r = root(o), b = bag(), col = 0xd9a86c;
  b.box(0.52, 0.015, 0.52, 0.004, col, [0, 0.008, 0]);
  for (const [w, d, x, z] of [[0.52, 0.015, 0, 0.253], [0.52, 0.015, 0, -0.253], [0.015, 0.52, 0.253, 0], [0.015, 0.52, -0.253, 0]]) b.box(w, 0.055, d, 0.004, col, [x, 0.038, z]);
  b.cyl(0.21, 0.21, 0.018, CRUST, [0, 0.026, 0]); b.cyl(0.175, 0.175, 0.02, CHEESE, [0, 0.03, 0]);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, R = i ? 0.11 : 0; b.cyl(0.032, 0.032, 0.01, PEPP, [Math.cos(a) * R, 0.043, Math.sin(a) * R]); }
  b.build(r);
  const lid = group({ parent: r, pos: [0, 0.07, -0.255] }), l = bag();
  l.box(0.53, 0.018, 0.53, 0.006, col, [0, 0, 0.262]); l.cyl(0.13, 0.13, 0.004, C.red, [0, 0.011, 0.262]); l.cyl(0.08, 0.08, 0.005, C.cream, [0, 0.012, 0.262]);
  l.build(lid);
  const setOpen = (v) => { lid.rotation.x = -v * 1.85; };
  setOpen(o.open ?? 0);
  return { root: r, setOpen };
}
export function pizzaBoxStack(o = {}) {
  const r = root(o), b = bag(), n = o.n ?? 7;
  for (let i = 0; i < n; i++) pizzaBoxParts(b, i * 0.07, (hash(i + 1) - 0.5) * 0.45);
  b.build(r); return r;
}
function donutParts(b, p, glaze, sprinkles, seed = 0) {
  const [x, y, z] = p;
  b.tor(0.075, 0.042, 0xd9994f, [x, y, z], [PI / 2, 0, 0]);
  b.add(geo.torus(0.075, 0.039, 10, 30), glaze, [x, y + 0.016, z], [PI / 2, 0, 0], [1.02, 1.02, 0.8], { spec: 0.4 });
  if (sprinkles) for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + hash(i + seed), R = 0.055 + hash(i * 3 + seed) * 0.04; b.box(0.022, 0.007, 0.007, 0, [C.white, C.mint, C.yellow, C.periwinkle][i % 4], [x + Math.cos(a) * R, y + 0.047 - Math.abs(R - 0.075) * 0.5, z + Math.sin(a) * R], [0, hash(i) * 6, 0]); }
}
/** flat on the table, footprint centre, ⌀0.24 */
export function donut(o = {}) { const r = root(o), b = bag(); donutParts(b, [0, 0.042, 0], o.glaze ?? C.pink, o.sprinkles ?? false); b.build(r); return r; }
export function donutBox(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? C.pink;
  b.box(0.78, 0.02, 0.52, 0.008, col, [0, 0.01, 0]);
  for (const s of [-1, 1]) { b.box(0.78, 0.07, 0.015, 0.004, col, [0, 0.045, s * 0.255]); b.box(0.015, 0.07, 0.52, 0.004, col, [s * 0.383, 0.045, 0]); }
  b.box(0.78, 0.5, 0.015, 0.006, col, [0, 0.31, -0.3], [-0.2, 0, 0]);
  [0x6b3f28, C.pink, C.cream, C.cream, 0x6b3f28, C.pink].forEach((g, i) => donutParts(b, [(i % 3 - 1) * 0.245, 0.062, (i < 3 ? -1 : 1) * 0.12], g === C.pink ? 0xff6fa0 : g, o.sprinkles ?? false, i));
  b.build(r); return r;
}
function cookieParts(b, p, R = 0.085, seed = 0, rot = [0, 0, 0]) {
  const g = group({ pos: p, rot }); g.updateMatrix();
  const put = (geom, col, lp, s) => { const c = geom.index ? geom.toNonIndexed() : geom.clone(); c.scale(...s); c.translate(...lp); c.applyMatrix4(g.matrix); b.add(track(c), col); };
  put(geo.sphere(R, 18, 12), 0xd99a52, [0, 0, 0], [1, 0.3, 1]);
  for (let i = 0; i < 6; i++) { const a = i * 2.4 + seed, d = R * (0.2 + 0.55 * hash(i + seed)); put(geo.sphere(R * 0.14, 8, 6), 0x5a3220, [Math.cos(a) * d, R * 0.28, Math.sin(a) * d], [1, 0.7, 1]); }
}
export function cookie(o = {}) { const r = root(o), b = bag(); cookieParts(b, [0, (o.r ?? 0.085) * 0.3, 0], o.r ?? 0.085, o.seed ?? 1); b.build(r); return r; }
/** footprint centre; lid = separate group (setOpen) */
export function cookieJar(o = {}) {
  const r = root(o), b = bag(), n = o.n ?? 9;
  for (let i = 0; i < n; i++) cookieParts(b, [(hash(i) - 0.5) * 0.08, 0.04 + i * 0.028, (hash(i + 5) - 0.5) * 0.08], 0.1, i, [(hash(i + 2) - 0.5) * 0.6, 0, (hash(i + 7) - 0.5) * 0.6]);
  b.build(r);
  mesh(lathe([[0, 0.005], [0.15, 0.005], [0.18, 0.05], [0.18, 0.28], [0.13, 0.32], [0.13, 0.35]]), toon(C.glass, { ...GLASS, side: THREE.DoubleSide }), { parent: r });
  const lid = group({ parent: r, pos: [0, 0.35, 0] }), l = bag();
  l.cyl(0.155, 0.155, 0.05, o.color ?? C.red, [0, 0.02, 0]); l.ball(0.045, C.cream, [0, 0.07, 0]); l.build(lid);
  card(0.17, 0.08, (c, W, H) => { c.fillStyle = '#fbf7ef'; c.beginPath(); c.roundRect(0, 0, W, H, 40); c.fill(); fit(c, o.label ?? 'cookies', W / 2, H / 2, W * 0.9, H, H * 0.62); }, r, [0, 0.17, 0.183], [0, 0, 0], { transparent: true });
  const setOpen = (v) => { lid.position.set(0.22 * v, 0.35 + 0.12 * Math.sin(v * PI / 2), 0); lid.rotation.z = -0.7 * v; };
  return { root: r, lid, setOpen };
}
/** footprint centre, ≈0.3 wide. {burnt} → charred & smoking; update(t) */
export function croissant(o = {}) {
  const r = root(o), b = bag(), burnt = o.burnt ?? false;
  for (let i = -3; i <= 3; i++) {
    const k = i / 3, rr = 0.072 * (1 - 0.6 * k * k);
    b.ball(rr, burnt ? (i % 2 ? 0x2a1c1a : 0x4a2f24) : (i % 2 ? 0xd9903a : 0xf0b055), [k * 0.15, rr * 0.85, k * k * 0.09], [0.8, 0.9, 1.15], [0, k * 0.8, 0], { spec: burnt ? 0.05 : 0.35 });
  }
  b.build(r);
  const sm = burnt ? smoke({ parent: r, pos: [0, 0.1, 0], size: 0.09, rise: 0.25, color: 0x6c6874 }) : null;
  const update = (t) => sm && sm.update(t + 3);
  update(0);
  return { root: r, update };
}
export function broccoli(o = {}) {
  const r = root(o), b = bag();
  b.cyl(0.035, 0.05, 0.12, 0xa8d672, [0, 0.06, 0]);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? 0.075 : 0; b.ball(0.058, i % 2 ? 0x3fae6a : 0x57c47c, [Math.cos(a) * d, 0.17 - d * 0.35, Math.sin(a) * d]); }
  b.build(r); return r;
}
const bowlProfile = (R, h) => [[0, 0], [R * 0.45, 0], [R * 0.82, h * 0.3], [R, h], [R * 0.9, h], [R * 0.75, h * 0.42], [0, h * 0.22]];
export function saladBowl(o = {}) {
  const r = root(o), b = bag(), R = o.r ?? 0.17;
  b.add(lathe(bowlProfile(R, R * 0.6)), o.color ?? C.cream, [0, 0, 0], [0, 0, 0], 1, DS);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, d = R * 0.72 * Math.sqrt(i / 16); b.ball(R * 0.2, [0x57c47c, 0xa8d672, 0x3fae6a][i % 3], [Math.cos(a) * d, R * 0.55 + (R * 0.72 - d) * 0.2, Math.sin(a) * d], [1.3, 0.45, 1], [hash(i) - 0.5, a, hash(i + 3) - 0.5]); }
  for (let i = 0; i < 4; i++) { const a = i * 1.7; b.ball(R * 0.13, C.red, [Math.cos(a) * R * 0.45, R * 0.7, Math.sin(a) * R * 0.45]); }
  b.build(r); return r;
}
/** bowl of soup; {steam}; update(t). {container:true} → lidded take-away tub */
export function soupBowl(o = {}) {
  const r = root(o), b = bag(), R = o.r ?? 0.16, soup = o.soup ?? 0xf0a03c;
  if (o.container) {
    b.cyl(R * 0.85, R * 0.7, R * 1.1, 0xf4f1e8, [0, R * 0.55, 0]); b.cyl(R * 0.9, R * 0.9, R * 0.16, o.color ?? C.periwinkle, [0, R * 1.16, 0]);
  } else {
    b.add(lathe(bowlProfile(R, R * 0.65)), o.color ?? C.periwinkle, [0, 0, 0], [0, 0, 0], 1, DS);
    b.cyl(R * 0.85, R * 0.8, 0.01, soup, [0, R * 0.52, 0]);
    for (let i = 0; i < 6; i++) { const a = i * 2.3; b.ball(R * 0.11, i % 2 ? 0xf08a52 : 0x57c47c, [Math.cos(a) * R * 0.45 * hash(i + 1), R * 0.53, Math.sin(a) * R * 0.45], [1, 0.5, 1]); }
    b.rod([R * 0.3, R * 0.55, R * 0.1], [R * 1.25, R * 0.95, R * 0.2], R * 0.07, C.steel, METAL);
  }
  b.build(r);
  const st = (o.steam ?? !o.container) ? steamFx({ parent: r, pos: [0, R * 0.7, 0], size: R * 0.55 }) : null;
  const update = (t) => st && st.update(t + 2);
  update(0);
  return { root: r, update };
}
/** glass with straw & lemon slice; origin = centre of glass (grip) */
export function lemonade(o = {}) {
  const r = root(o), b = bag();
  b.cyl(0.066, 0.055, 0.15, 0xffe25c, [0, -0.017, 0], [0, 0, 0], { flat: 0.3, emissive: 0x141000 });
  b.box(0.04, 0.04, 0.04, 0.008, 0xfffbe0, [-0.02, 0.065, 0.015], [0.4, 0.6, 0.2]);
  b.rod([0.01, -0.06, 0], [0.065, 0.19, 0], 0.011, C.coral);
  b.cyl(0.055, 0.055, 0.014, 0xffd21f, [-0.072, 0.105, 0.02], [PI / 2, 0, 0]); b.cyl(0.044, 0.044, 0.018, 0xfff3a0, [-0.072, 0.105, 0.02], [PI / 2, 0, 0]);
  b.build(r);
  mesh(lathe([[0, -0.105], [0.062, -0.105], [0.064, -0.095], [0.08, 0.1]]), toon(C.glass, { ...GLASS, side: THREE.DoubleSide }), { parent: r });
  mesh(geo.torus(0.08, 0.006, 6, 30), 0xffffff, { parent: r, pos: [0, 0.1, 0], rot: [PI / 2, 0, 0], cast: false });
  return r;
}
export function cocktail(o = {}) {
  const r = root(o), b = bag();
  b.cyl(0.06, 0.065, 0.012, C.steel, [0, -0.11, 0]); b.cyl(0.01, 0.01, 0.13, C.steel, [0, -0.045, 0]);
  b.cyl(0.085, 0.008, 0.075, o.color ?? 0xff6f9c, [0, 0.055, 0]);
  b.rod([0.02, 0.05, 0], [0.075, 0.18, 0], 0.005, C.woodL); b.ball(0.022, 0x8ac24a, [0.045, 0.11, 0]);
  b.build(r);
  mesh(geo.cyl(0.11, 0.008, 0.11, 24, true), toon(C.glass, { ...GLASS, side: THREE.DoubleSide }), { parent: r, pos: [0, 0.075, 0] });
  return r;
}
export function cake(o = {}) {
  const r = root(o), b = bag(), n = o.candles ?? 5, col = o.color ?? C.pink;
  b.cyl(0.25, 0.25, 0.02, C.cream, [0, 0.01, 0]); b.cyl(0.2, 0.2, 0.16, 0xf3c98a, [0, 0.1, 0]); b.cyl(0.208, 0.208, 0.05, col, [0, 0.19, 0]);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.ball(0.028, col, [Math.cos(a) * 0.2, 0.165 - hash(i) * 0.03, Math.sin(a) * 0.2], [1, 1.5, 1]); }
  for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.cos(a) * 0.11, z = Math.sin(a) * 0.11; b.cyl(0.012, 0.012, 0.09, i % 2 ? C.mint : C.periwinkle, [x, 0.26, z]); b.ball(0.018, 0xffc02e, [x, 0.33, z], [1, 1.6, 1], [0, 0, 0], { flat: 1 }); }
  b.build(r); return r;
}
export function hotDog(o = {}) {
  const r = root(o), b = bag();
  for (const s of [-1, 1]) b.cap(0.045, 0.18, 0xe8b061, [0, 0.048, s * 0.036], [0, 0, PI / 2]);
  b.cap(0.033, 0.25, 0xc9583a, [0, 0.085, 0], [0, 0, PI / 2]);
  for (let i = 0; i < 6; i++) b.rod([-0.11 + i * 0.037, 0.12, i % 2 ? 0.016 : -0.016], [-0.073 + i * 0.037, 0.12, i % 2 ? -0.016 : 0.016], 0.008, C.yellow);
  b.build(r); return r;
}
export function burger(o = {}) {
  const r = root(o), b = bag();
  b.cyl(0.11, 0.1, 0.045, 0xe0a050, [0, 0.023, 0]); b.cyl(0.115, 0.115, 0.04, 0x6b3a26, [0, 0.064, 0]); b.box(0.2, 0.012, 0.2, 0.004, CHEESE, [0, 0.09, 0], [0, 0.5, 0]); b.cyl(0.12, 0.12, 0.018, 0x6fcf6a, [0, 0.102, 0]);
  b.add(geo.sphere(0.115, 20, 14), 0xe8a84e, [0, 0.12, 0], [0, 0, 0], [1, 0.65, 1]);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 0.02 + 0.06 * hash(i); b.ball(0.008, C.cream, [Math.cos(a) * d, 0.12 + 0.073 * Math.sqrt(1 - (d / 0.115) ** 2), Math.sin(a) * d]); }
  b.build(r); return r;
}
export function sandwich(o = {}) {
  const r = root(o), s = new THREE.Shape(); s.moveTo(-0.14, -0.08); s.lineTo(0.14, -0.08); s.lineTo(0, 0.12); s.closePath();
  const b = bag(), g = extrude(s, 0.02, 0.01);
  [[0xf0c47e, 0.02], [0x6fcf6a, 0.055], [C.red, 0.07], [CHEESE, 0.085], [0xf0c47e, 0.115]].forEach(([c, y], i) => b.add(g, c, [0, y, 0], [-PI / 2, 0, i === 1 ? 0.12 : 0], i && i < 4 ? [1.05, 1.05, 0.4] : 1));
  b.build(r); return r;
}
export function plate(o = {}) { const r = root(o), b = bag(), R = o.r ?? 0.17; b.add(lathe([[0, 0], [R * 0.7, 0], [R, R * 0.14], [R * 0.95, R * 0.16], [R * 0.68, R * 0.07], [0, R * 0.07]], 36), o.color ?? C.cream, [0, 0, 0], [0, 0, 0], 1, DS); b.tor(R * 0.83, R * 0.02, o.accent ?? C.periwinkle, [0, R * 0.12, 0], [PI / 2, 0, 0]); b.build(r); return r; }
export function cutlery(o = {}) {
  const r = root(o), b = bag();
  b.rod([-0.1, 0.012, -0.1], [-0.1, 0.012, 0.08], 0.012, C.steel, METAL); b.box(0.055, 0.012, 0.03, 0.005, C.steel, [-0.1, 0.012, -0.11], [0, 0, 0], METAL);
  for (const x of [-0.02, 0, 0.02]) b.rod([-0.1 + x, 0.012, -0.12], [-0.1 + x, 0.012, -0.17], 0.006, C.steel, METAL);
  b.rod([0.1, 0.012, -0.02], [0.1, 0.012, 0.08], 0.012, C.steel, METAL); b.box(0.035, 0.01, 0.15, 0.005, C.steel, [0.105, 0.012, -0.095], [0, 0, 0], METAL);
  b.build(r); return r;
}
/** charred lasagna in a dish with oven-glove red rim; {burnt: true}; update(t) smoke */
export function lasagna(o = {}) {
  const r = root(o), b = bag(), burnt = o.burnt ?? true;
  b.box(0.5, 0.03, 0.34, 0.012, C.coral, [0, 0.015, 0]);
  for (const s of [-1, 1]) { b.box(0.52, 0.11, 0.03, 0.012, C.coral, [0, 0.06, s * 0.17]); b.box(0.03, 0.11, 0.34, 0.012, C.coral, [s * 0.25, 0.06, 0]); b.box(0.08, 0.03, 0.14, 0.012, C.coral, [s * 0.295, 0.095, 0]); }
  b.box(0.47, 0.05, 0.31, 0.008, burnt ? 0x6b3424 : 0xd8502f, [0, 0.06, 0]); b.box(0.47, 0.025, 0.31, 0.008, burnt ? 0x3a241c : 0xffd98a, [0, 0.095, 0]);
  for (let i = 0; i < 20; i++) { const x = (i % 5 - 2) * 0.088 + (hash(i) - 0.5) * 0.03, z = (Math.floor(i / 5) - 1.5) * 0.072; b.ball(0.047, burnt ? [0x1c1416, 0x2e1e1a, 0x140f12, 0x5a3020][i % 4] : [0xffc94a, 0xf0a03c, 0xd8502f, 0xffd257][i % 4], [x, 0.11, z], [1.1, 0.45 + 0.35 * hash(i + 2), 0.9], [0, hash(i) * 3, 0]); }
  b.build(r);
  const sm = burnt ? [-0.11, 0.1].map((x, i) => smoke({ parent: r, pos: [x, 0.15, 0], size: 0.11, rise: 0.3, rate: 5, color: 0x57525e, seed: i })) : [];
  const update = (t) => sm.forEach((s, i) => s.update(t + 2.5 + i * 0.37));
  update(0);
  return { root: r, update };
}
export function popcorn(o = {}) {
  const r = root(o), b = bag();
  b.add(geo.cyl(0.13, 0.095, 0.24, 18), C.cream, [0, 0.12, 0]);
  for (let i = 0; i < 9; i += 2) b.add(track(new THREE.CylinderGeometry(0.132, 0.097, 0.241, 2, 1, true, i / 9 * TAU, TAU / 9)), C.red);
  for (let i = 0; i < 30; i++) { const a = i * 2.4, d = 0.11 * Math.sqrt(i / 30); b.ball(0.033, i % 3 ? 0xfff3c4 : 0xffe08a, [Math.cos(a) * d, 0.24 + (0.11 - d) * 0.6 + hash(i) * 0.02, Math.sin(a) * d]); }
  b.build(r); return r;
}
/** origin = grip; stalk along +Y */
export function bamboo(o = {}) {
  const r = root(o), b = bag(), L = o.len ?? 0.7;
  b.cyl(0.028, 0.032, L, 0x8fce5a, [0, L / 2 - 0.15, 0]);
  for (let i = 0; i < 4; i++) b.tor(0.031, 0.008, 0x5da043, [0, -0.1 + i * L / 3.6, 0], [PI / 2, 0, 0]);
  for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1; b.ball(0.07, 0x57b84a, [s * 0.075, L - 0.2 - i * 0.07, 0], [1.3, 0.3, 0.45], [0, 0, s * 0.6]); }
  b.build(r); return r;
}

// ───────── leisure / craft ─────────
/** hand-made lopsided mug (≈0.2 m), footprint centre; {tag:'$400'} hangs a price tag */
export function wonkyMug(o = {}) {
  const r = root(o), col = o.color ?? 0x57a8c9, b = bag();
  const g = track(new THREE.LatheGeometry([[0, 0], [0.075, 0], [0.11, 0.05], [0.09, 0.13], [0.105, 0.2], [0.088, 0.2], [0.074, 0.13], [0.085, 0.06], [0, 0.03]].map((p) => new THREE.Vector2(...p)), 30));
  const warp = (p) => { for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x); const k = 1 + 0.09 * Math.sin(a * 3 + y * 30) + 0.05 * Math.sin(a * 2); p.setXYZ(i, x * k + y * y * 1.1, y * (1 + 0.13 * Math.cos(a + 1) * (y > 0.1 ? 1 : 0)), z * k); } };
  warp(g.attributes.position); g.computeVertexNormals();
  mesh(g, toon(col, { side: THREE.DoubleSide, spec: 0.5 }), { parent: r });
  b.tor(0.055, 0.024, col, [0.125, 0.1, 0], [0, 0, -PI / 2 - 0.35], PI * 1.1, { spec: 0.5 });
  for (const [a, y, s] of [[1.2, 0.07, 0.024], [2.1, 0.13, 0.016], [1.7, 0.16, 0.011]]) b.ball(s, C.cream, [Math.cos(a) * 0.1 + y * y * 1.1, y, Math.sin(a) * 0.1], [1, 1, 0.5]);
  b.build(r);
  const tag = o.tag ? priceTag({ parent: r, pos: [0.14, 0.2, 0.08], text: o.tag, w: 0.12 }) : null;
  return { root: r, tag };
}
/** cello standing on its endpin, footprint centre, faces +Z, ≈1.05 m */
export function cello(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? 0xb5622c;
  const s = new THREE.Shape(); s.moveTo(0, 0);
  s.bezierCurveTo(0.2, 0, 0.27, 0.08, 0.25, 0.2); s.bezierCurveTo(0.24, 0.27, 0.13, 0.27, 0.13, 0.34); s.bezierCurveTo(0.13, 0.41, 0.21, 0.4, 0.2, 0.49); s.bezierCurveTo(0.19, 0.57, 0.09, 0.6, 0, 0.6);
  s.bezierCurveTo(-0.09, 0.6, -0.19, 0.57, -0.2, 0.49); s.bezierCurveTo(-0.21, 0.4, -0.13, 0.41, -0.13, 0.34); s.bezierCurveTo(-0.13, 0.27, -0.24, 0.27, -0.25, 0.2); s.bezierCurveTo(-0.27, 0.08, -0.2, 0, 0, 0);
  b.add(extrude(s, 0.1, 0.028), col, [0, 0.14, 0], [0, 0, 0], 1, { spec: 0.4 });
  for (const sd of [-1, 1]) { b.tor(0.035, 0.008, 0x2a160e, [sd * 0.095, 0.47, 0.08], [0, 0, sd > 0 ? PI / 2 : -PI / 2], PI); b.rod([sd * 0.095, 0.435, 0.08], [sd * 0.08, 0.39, 0.08], 0.008, 0x2a160e); }
  b.box(0.055, 0.5, 0.025, 0.008, 0x2a2028, [0, 0.66, 0.1]); b.box(0.055, 0.13, 0.015, 0.006, 0x2a2028, [0, 0.27, 0.095]); b.box(0.11, 0.035, 0.035, 0.01, 0xf3d9a8, [0, 0.38, 0.095]);
  b.box(0.05, 0.22, 0.045, 0.015, col, [0, 0.92, 0.06]); b.tor(0.035, 0.022, col, [0, 1.055, 0.065], [0, PI / 2, 0]);
  for (const sd of [-1, 1]) for (const y of [0.97, 1.02]) b.rod([0, y, 0.06], [sd * 0.065, y, 0.06], 0.012, 0x2a2028);
  for (let i = -1.5; i <= 1.5; i++) b.rod([i * 0.012, 0.33, 0.125], [i * 0.011, 0.93, 0.118], 0.0028, C.cream);
  b.cyl(0.011, 0.011, 0.16, C.steel, [0, 0.07, 0], [0, 0, 0], METAL);
  b.build(r); return r;
}
/** origin = grip (frog); stick along +X, ≈0.7 m */
export function bow(o = {}) {
  const r = root(o), b = bag();
  b.rod([-0.02, 0.022, 0], [0.66, 0.03, 0], 0.011, C.woodD); b.box(0.06, 0.04, 0.025, 0.008, 0x2a2028, [0.02, 0, 0]); b.rod([0.04, -0.012, 0], [0.66, -0.008, 0], 0.005, C.cream); b.rod([0.66, -0.008, 0], [0.665, 0.03, 0], 0.009, C.woodD);
  b.build(r); return r;
}
export function drum(o = {}) {
  const r = root(o), b = bag(), R = o.r ?? 0.22;
  b.cyl(R, R, 0.26, o.color ?? C.red, [0, 0.15, 0]); b.cyl(R * 0.95, R * 0.95, 0.012, C.cream, [0, 0.286, 0]);
  for (const y of [0.025, 0.275]) b.tor(R, 0.02, C.steel, [0, y, 0], [PI / 2, 0, 0], TAU, METAL);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, a2 = (i + 0.5) / 10 * TAU; b.rod([Math.cos(a) * R * 1.02, 0.04, Math.sin(a) * R * 1.02], [Math.cos(a2) * R * 1.02, 0.26, Math.sin(a2) * R * 1.02], 0.007, C.cream); }
  for (const s of [-1, 1]) { b.rod([s * 0.19, 0.31, 0.1], [-s * 0.04, 0.33, -0.08], 0.01, C.woodL); b.ball(0.025, C.woodL, [-s * 0.04, 0.33, -0.08]); }
  b.build(r); return r;
}
const BACK = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
function pieceParts(b, kind, col, x, z) {
  const L = (pts) => b.add(lathe(pts, 16), col, [x, 0, z], [0, 0, 0], 1, { spec: 0.4 });
  const ball = (rr, y, s = 1) => b.ball(rr, col, [x, y, z], s, [0, 0, 0], { spec: 0.4 });
  const H = { p: 0.055, r: 0.075, n: 0.065, b: 0.09, q: 0.115, k: 0.125 }[kind];
  L([[0, 0], [0.033, 0], [0.033, 0.012], [0.022, 0.022], [0.015, H * 0.75], [0.024, H * 0.85], [0.02, H], [0, H]]);
  if (kind === 'p') ball(0.023, H + 0.014);
  if (kind === 'b') { ball(0.022, H + 0.018, [1, 1.45, 1]); ball(0.007, H + 0.052); }
  if (kind === 'q') { b.add(geo.cyl(0.03, 0.017, 0.03, 8), col, [x, H + 0.012, z]); ball(0.011, H + 0.036); }
  if (kind === 'k') { b.box(0.012, 0.045, 0.012, 0.003, col, [x, H + 0.022, z]); b.box(0.034, 0.012, 0.012, 0.003, col, [x, H + 0.028, z]); }
  if (kind === 'r') { b.cyl(0.028, 0.026, 0.028, col, [x, H + 0.012, z]); for (let i = 0; i < 4; i++) b.box(0.014, 0.016, 0.014, 0.003, col, [x + Math.cos(i * PI / 2) * 0.02, H + 0.033, z + Math.sin(i * PI / 2) * 0.02]); }
  if (kind === 'n') { const dir = col === 0x3a3a48 ? 1 : -1; b.box(0.034, 0.06, 0.038, 0.012, col, [x, H + 0.018, z], [0.25 * dir, 0, 0]); b.box(0.03, 0.028, 0.055, 0.01, col, [x, H + 0.038, z + 0.022 * dir], [0.3 * dir, 0, 0]); for (const s of [-1, 1]) b.add(geo.cone(0.008, 0.022, 8), col, [x + s * 0.01, H + 0.062, z - 0.006 * dir]); }
}
/** kind: p r n b q k; origin = base; {color:'white'|'black'} */
export function chessPiece(kind = 'p', color = 'white', o = {}) {
  const r = root(o), b = bag(); pieceParts(b, kind, color === 'black' ? 0x3a3a48 : C.cream, 0, 0); b.build(r); return r;
}
const MIDGAME = ['r....rk.', 'pp.q.ppp', '..n.pn..', '...p....', '..bP....', '..N..N..', 'PP..QPPP', 'R.B..RK.'];
/** 0.76 m board, footprint centre, top at y 0.05. square(file 0..7, rank 0..7) → local [x,y,z]; pieces = individual groups */
export function chessBoard(o = {}) {
  const r = root(o), s = 0.085, b = bag();
  b.box(s * 8 + 0.08, 0.048, s * 8 + 0.08, 0.012, C.woodD, [0, 0.024, 0]); b.build(r);
  card(s * 8, s * 8, (c, W) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#a5673c' : '#f3d9a8'; c.fillRect(i * W / 8, j * W / 8, W / 8, W / 8); } }, r, [0, 0.0495, 0], [-PI / 2, 0, 0]);
  const square = (f, rk) => [(f - 3.5) * s, 0.05, (3.5 - rk) * s];
  const pieces = [];
  const layout = o.layout ?? MIDGAME; // rows from black's side; upper case = white
  layout.forEach((row, i) => [...row].forEach((ch, f) => {
    if (ch === '.') return;
    const white = ch === ch.toUpperCase(), g = group({ parent: r, pos: square(f, 7 - i) });
    const pb = bag(); pieceParts(pb, ch.toLowerCase(), white ? C.cream : 0x3a3a48, 0, 0); pb.build(g);
    pieces.push({ root: g, kind: ch.toLowerCase(), color: white ? 'white' : 'black', file: f, rank: 7 - i });
  }));
  return { root: r, pieces, square };
}
export function football(o = {}) {
  const r = root(o), b = bag(), R = o.r ?? 0.13;
  b.ball(R, C.cream, [0, R, 0]);
  const t = (1 + Math.sqrt(5)) / 2;
  for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) for (const p of [[0, s1, s2 * t], [s1, s2 * t, 0], [s1 * t, 0, s2]]) { const v = V3(...p).normalize(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), v)); b.add(geo.circle(R * 0.3, 5), 0x3a3a48, [v.x * R * 1.008, R + v.y * R * 1.008, v.z * R * 1.008], [e.x, e.y, e.z]); }
  b.build(r); return r;
}
/** footprint centre, canvas faces +Z, ≈1.3 m */
export function easel(o = {}) {
  const r = root(o), b = bag();
  for (const s of [-1, 1]) b.rod([s * 0.34, 0, 0.14], [s * 0.04, 1.3, -0.04], 0.022, C.woodL);
  b.rod([0, 0, -0.42], [0, 1.25, -0.06], 0.022, C.woodL); b.box(0.66, 0.045, 0.1, 0.015, C.wood, [0, 0.55, 0.09]);
  b.box(0.6, 0.55, 0.035, 0.012, C.cream, [0, 0.85, 0.07], [-0.14, 0, 0]);
  b.build(r);
  const { c } = card(0.55, 0.5, o.draw || ((x, W, H) => { x.fillStyle = '#9fdcff'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffd166'; x.beginPath(); x.arc(W * 0.72, H * 0.28, 55, 0, TAU); x.fill(); x.fillStyle = '#3fae6a'; x.beginPath(); x.moveTo(0, H); x.lineTo(W * 0.35, H * 0.4); x.lineTo(W * 0.75, H); x.fill(); x.fillStyle = '#6fcf6a'; x.beginPath(); x.moveTo(W * 0.3, H); x.lineTo(W * 0.72, H * 0.55); x.lineTo(W, H); x.fill(); }), r, [0, 0.853, 0.09], [-0.14, 0, 0], { dynamic: true });
  return { root: r, redraw: (fn) => c.redraw(fn) };
}
/** folded paper map held in both hands; origin = centre, faces +Z */
export function map(o = {}) {
  const r = root(o), w = o.w ?? 0.62, h = o.h ?? 0.42;
  const tex = canvasTex(512, 348, (c, W, H) => {
    c.fillStyle = '#f6e7bf'; c.fillRect(0, 0, W, H); c.fillStyle = '#9fdcff'; c.beginPath(); c.moveTo(0, H * 0.7); c.bezierCurveTo(W * 0.3, H * 0.5, W * 0.4, H, W * 0.7, H); c.lineTo(0, H); c.fill();
    c.fillStyle = '#a8d672'; for (const [x, y, rr] of [[90, 80, 55], [400, 110, 70], [430, 270, 45]]) { c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }
    c.strokeStyle = '#fff'; c.lineWidth = 16; c.beginPath(); c.moveTo(0, 150); c.lineTo(230, 180); c.lineTo(512, 70); c.moveTo(230, 180); c.lineTo(330, 348); c.stroke();
    c.strokeStyle = '#e8453c'; c.lineWidth = 9; c.setLineDash([20, 14]); c.beginPath(); c.moveTo(70, 250); c.quadraticCurveTo(160, 100, 260, 180); c.quadraticCurveTo(330, 230, 390, 120); c.stroke(); c.setLineDash([]);
    c.lineWidth = 14; c.beginPath(); c.moveTo(372, 90); c.lineTo(412, 130); c.moveTo(412, 90); c.lineTo(372, 130); c.stroke();
    c.fillStyle = '#1d1420'; c.font = `900 40px ${FONT}`; c.fillText('N ↑', 24, 46);
  });
  for (let i = 0; i < 3; i++) {
    const g = track(new THREE.PlaneGeometry(w / 3, h)), uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setX(k, (uv.getX(k) + i) / 3);
    const a = (i % 2 ? -1 : 1) * 0.32;
    mesh(g, toon(0xffffff, { map: tex.tex, rim: 0, shade: 0.6, side: THREE.DoubleSide }), { parent: r, pos: [(i - 1) * w / 3 * Math.cos(a), 0, i % 2 ? 0 : 0], rot: [0, a, 0] });
  }
  return r;
}
/** origin = handle grip */
export function suitcase(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? C.purple;
  b.tor(0.08, 0.02, 0x3a3a48, [0, -0.03, 0], [0, 0, 0], PI);
  b.box(0.56, 0.42, 0.2, 0.06, col, [0, -0.25, 0]);
  for (const s of [-1, 1]) { b.box(0.05, 0.44, 0.215, 0.012, C.yellow, [s * 0.15, -0.25, 0]); b.cyl(0.04, 0.04, 0.06, 0x3a3a48, [s * 0.2, -0.48, 0], [PI / 2, 0, 0]); }
  b.build(r); return r;
}
/** footprint centre, straps at the back (-Z) */
export function backpack(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? C.green;
  b.box(0.36, 0.44, 0.2, 0.09, col, [0, 0.23, 0]); b.box(0.28, 0.18, 0.07, 0.03, 0x2f8a52, [0, 0.16, 0.12]); b.box(0.3, 0.022, 0.012, 0.004, C.yellow, [0, 0.34, 0.104]);
  b.tor(0.06, 0.018, 0x3a3a48, [0, 0.45, 0], [0, 0, 0], PI);
  for (const s of [-1, 1]) b.tor(0.15, 0.022, 0x3a3a48, [s * 0.1, 0.23, -0.08], [0, PI / 2, PI / 2], PI);
  b.build(r); return r;
}
/** origin = handle grip; shaft +Y. setOpen(0..1) */
export function umbrella(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? C.red;
  b.rod([0, -0.02, 0], [0, 0.72, 0], 0.014, C.steel, METAL); b.tor(0.04, 0.018, C.wood, [-0.04, -0.03, 0], [PI, 0, 0], PI);
  b.build(r);
  const canopy = group({ parent: r, pos: [0, 0.72, 0] });
  const c = bag();
  for (let i = 0; i < 8; i++) c.add(track(new THREE.SphereGeometry(0.5, 4, 6, i / 8 * TAU, TAU / 8, 0, 1.05)), i % 2 ? col : C.cream, [0, -0.46, 0], [0, 0, 0], [1, 1, 1], DS);
  c.ball(0.025, C.wood, [0, 0.05, 0]); c.build(canopy);
  const setOpen = (v) => { const k = clamp(v); canopy.scale.set(lerp(0.13, 1, k), lerp(2.2, 1, k), lerp(0.13, 1, k)); };
  setOpen(+(o.open ?? 1));
  return { root: r, setOpen };
}
/** strapped bundle with a bow, footprint centre */
export function firewood(o = {}) {
  const r = root(o), b = bag();
  [[-0.17, 0.085], [0, 0.085], [0.17, 0.085], [-0.085, 0.22], [0.085, 0.22], [0, 0.355]].forEach(([x, y], i) => {
    const dz = (hash(i + 1) - 0.5) * 0.08;
    b.cyl(0.085, 0.085, 0.56, i % 2 ? 0x7a4a2c : 0x8a5834, [x, y, dz], [PI / 2, 0, 0], null, 12);
    for (const s of [-1, 1]) { b.cyl(0.07, 0.07, 0.012, 0xf0c88a, [x, y, dz + s * 0.281], [PI / 2, 0, 0]); b.tor(0.035, 0.007, 0xc48c52, [x, y, dz + s * 0.288]); }
  });
  const strap = [[-0.262, 0.07], [-0.19, 0.19], [-0.09, 0.33], [0, 0.45], [0.09, 0.33], [0.19, 0.19], [0.262, 0.07], [0.17, -0.0], [-0.17, -0.0], [-0.262, 0.07]];
  for (const z of [-0.14, 0.14]) for (let i = 0; i < strap.length - 1; i++) b.rod([strap[i][0], strap[i][1] + 0.01, z], [strap[i + 1][0], strap[i + 1][1] + 0.01, z], 0.02, C.red);
  if (o.bow !== false) { for (const s of [-1, 1]) b.tor(0.06, 0.024, C.red, [s * 0.065, 0.49, 0.14], [0, 0, s * 0.5]); b.ball(0.035, C.red, [0, 0.47, 0.14]); }
  b.build(r); return r;
}
/** wooden crate, footprint centre */
export function crate(o = {}) {
  const r = root(o), b = bag(), s = o.size ?? 0.5;
  b.box(s * 0.94, s * 0.94, s * 0.94, 0.008, 0xc28c54, [0, s / 2, 0]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(s * 0.13, s, s * 0.13, 0.012, C.wood, [x * s * 0.44, s / 2, z * s * 0.44]);
  for (const y of [0.065, 0.935]) for (const k of [-1, 1]) { b.box(s, s * 0.13, s * 0.13, 0.012, C.wood, [0, s * y, k * s * 0.44]); b.box(s * 0.13, s * 0.13, s, 0.012, C.wood, [k * s * 0.44, s * y, 0]); }
  b.rod([-s * 0.36, s * 0.14, s * 0.48], [s * 0.36, s * 0.86, s * 0.48], s * 0.045, C.wood);
  b.build(r); return r;
}
export function ladder(o = {}) {
  const r = root(o), b = bag(), h = o.h ?? 1.6, col = o.color ?? C.woodL;
  for (const s of [-1, 1]) b.rod([s * 0.24, 0.03, 0], [s * 0.2, h, 0], 0.032, col);
  for (let y = 0.28; y < h - 0.08; y += 0.27) b.box(0.45, 0.05, 0.09, 0.018, C.wood, [0, y, 0]);
  b.build(r); return r;
}

// ───────── gags ─────────
/** corner web: corner at origin, spreads toward +X and -Y (rot z to fit other corners). update(t) bobs the spider */
export function cobweb(o = {}) {
  const r = root(o), s = o.size ?? 0.5;
  const tex = canvasTex(512, 512, (c, W) => {
    c.clearRect(0, 0, W, W); c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineCap = 'round';
    const A = [0, 0.27, 0.55, 0.84, 1.14, 1.57];
    c.lineWidth = 7; for (const a of A) { c.beginPath(); c.moveTo(2, 2); c.lineTo(Math.cos(a) * W * 0.98 + 2, Math.sin(a) * W * 0.98 + 2); c.stroke(); }
    c.lineWidth = 5; for (const R of [0.2, 0.37, 0.55, 0.74, 0.93]) { c.beginPath(); for (let i = 0; i < A.length; i++) { const x = Math.cos(A[i]) * W * R, y = Math.sin(A[i]) * W * R; if (!i) c.moveTo(x, y); else { const m = (A[i] + A[i - 1]) / 2; c.quadraticCurveTo(Math.cos(m) * W * R * 0.82, Math.sin(m) * W * R * 0.82, x, y); } } c.stroke(); }
  });
  mesh(geo.plane(s, s), toon(o.color ?? 0xf2f4ff, { map: tex.tex, flat: 0.8, rim: 0, transparent: true, side: THREE.DoubleSide }), { parent: r, pos: [s / 2, -s / 2, 0] });
  let spider = null;
  if (o.spider !== false) {
    spider = group({ parent: r, pos: [s * 0.55, -s * 0.55, 0.02] });
    const u = s / 0.5, b = bag();
    b.ball(0.035 * u, 0x2a2438, [0, 0, 0]);
    for (const sd of [-1, 1]) { b.ball(0.012 * u, 0xffffff, [sd * 0.013 * u, 0.006 * u, 0.031 * u], 1, [0, 0, 0], { flat: 1 }); b.ball(0.006 * u, 0x14101c, [sd * 0.013 * u, 0.005 * u, 0.042 * u]); for (let i = 0; i < 3; i++) b.rod([sd * 0.025 * u, -0.01 * i * u, 0], [sd * 0.072 * u, (0.025 - i * 0.03) * u, 0], 0.0045 * u, 0x2a2438); }
    b.build(spider, { cast: false });
    mesh(geo.cyl(0.0025, 0.0025, s * 0.25, 5), toon(0xffffff, { flat: 1 }), { parent: spider, pos: [0, s * 0.125 + 0.03 * u, 0], cast: false });
  }
  const update = (t) => { if (spider) spider.position.y = -s * 0.55 + Math.sin(t * 1.7) * s * 0.035; };
  return { root: r, spider, update };
}
/** footprint centre; update(t) rolls along +X (speed m/s) */
export function tumbleweed(o = {}) {
  const r = root(o), ball = group({ parent: r }), b = bag(), R = o.r ?? 0.22;
  for (let i = 0; i < 26; i++) b.add(geo.torus(R * (0.6 + 0.4 * hash(i)), R * 0.028, 5, 22, PI * (1 + hash(i + 3))), i % 2 ? 0xb8894e : 0x9c6f3c, [0, 0, 0], [hash(i + 5) * 6, hash(i + 9) * 6, hash(i + 13) * 6]);
  b.build(ball);
  const update = (t, speed = o.speed ?? 1) => { const x = t * speed; ball.position.set(x, R + Math.abs(Math.sin(t * 4)) * R * 0.5 * Math.min(1, Math.abs(speed)), 0); ball.rotation.z = -x / R; };
  update(0);
  return { root: r, update };
}
/** rock slab with a fossilised ticket; footprint centre, faces +Z */
export function fossilSlab(o = {}) {
  const r = root(o), b = bag();
  b.box(0.62, 0.72, 0.14, 0.09, 0xa79a8a, [0, 0.36, 0]);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.ball(0.07 + 0.03 * hash(i), 0x968878, [Math.cos(a) * 0.29, 0.36 + Math.sin(a) * 0.33, -0.02], [1, 1, 0.8]); }
  b.build(r);
  card(0.42, 0.52, o.draw || ((c, W, H) => { c.fillStyle = '#c9bca6'; c.beginPath(); c.roundRect(10, 10, W - 20, H - 20, 30); c.fill(); fit(c, 'PARKING TICKET', W / 2, H * 0.17, W * 0.86, H * 0.2, H * 0.1, '#6a5c4c'); textLines(c, W, H * 0.34, H * 0.66, 5, '#8c7c66'); fit(c, '$30', W / 2, H * 0.8, W * 0.8, H * 0.2, H * 0.14, '#6a5c4c'); c.strokeStyle = '#8c7c66'; c.lineWidth = 6; c.beginPath(); c.arc(W * 0.2, H * 0.83, 30, 0, 5); c.arc(W * 0.2, H * 0.83, 13, 5, 0.5, true); c.stroke(); }), r, [0, 0.36, 0.072], [0, 0, 0], { transparent: true });
  return r;
}
/** origin = grip; bell points +Z */
export function megaphone(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? C.red;
  b.add(geo.cyl(0.15, 0.05, 0.28, 26), C.cream, [0, 0.08, 0.08], [PI / 2, 0, 0]);
  b.tor(0.15, 0.022, col, [0, 0.08, 0.22]); b.cyl(0.055, 0.055, 0.08, col, [0, 0.08, -0.09], [PI / 2, 0, 0]); b.rod([0, -0.07, -0.02], [0, 0.05, -0.02], 0.028, 0x3a3a48);
  b.build(r); return r;
}
/** hand mic, origin = grip */
export function microphone(o = {}) {
  const r = root(o), b = bag();
  b.cyl(0.038, 0.028, 0.19, 0x3a3a48, [0, 0, 0]); b.tor(0.042, 0.011, o.color ?? C.mint, [0, 0.1, 0], [PI / 2, 0, 0]); b.ball(0.065, C.steel, [0, 0.155, 0], 1, [0, 0, 0], { spec: 0.9, shin: 12 });
  b.tor(0.064, 0.006, C.greyD, [0, 0.155, 0], [PI / 2, 0, 0]);
  b.build(r); return r;
}
export function giftBox(o = {}) {
  const r = root(o), b = bag(), s = o.size ?? 0.3, col = o.color ?? C.periwinkle, rib = o.ribbon ?? C.yellow;
  b.box(s, s * 0.8, s, s * 0.07, col, [0, s * 0.4, 0]); b.box(s * 1.08, s * 0.2, s * 1.08, s * 0.05, col, [0, s * 0.86, 0]);
  b.box(s * 0.17, s * 1.0, s * 1.1, 0.004, rib, [0, s * 0.48, 0]); b.box(s * 1.1, s * 1.0, s * 0.17, 0.004, rib, [0, s * 0.48, 0]);
  for (const k of [-1, 1]) b.tor(s * 0.15, s * 0.055, rib, [k * s * 0.15, s * 1.07, 0], [0, 0, k * 0.6]);
  b.build(r); return r;
}
/** origin = bottom of the string; update(t) sways */
export function balloon(o = {}) {
  const r = root(o), sway = group({ parent: r }), b = bag(), col = o.color ?? C.coral, L = o.len ?? 0.7;
  b.rod([0, 0, 0], [0, L, 0], 0.004, C.cream);
  b.ball(0.2, col, [0, L + 0.24, 0], [1, 1.2, 1], [0, 0, 0], { spec: 0.7 }); b.add(geo.cone(0.035, 0.05, 10), col, [0, L + 0.005, 0]);
  b.build(sway);
  const update = (t) => { sway.rotation.z = Math.sin(t * 1.4 + (o.seed ?? 0)) * 0.08; };
  return { root: r, update };
}
/** origin = mouthpiece, unrolls toward +Z: set(0..1) */
export function partyHorn(o = {}) {
  const r = root(o), b = bag();
  b.cyl(0.022, 0.016, 0.09, C.yellow, [0, 0, 0.045], [PI / 2, 0, 0]); b.build(r);
  const tube = group({ parent: r, pos: [0, 0, 0.09] });
  mesh(geo.cyl(0.035, 0.022, 0.3, 14), o.color ?? C.purple, { parent: tube, pos: [0, 0, 0.15], rot: [PI / 2, 0, 0] });
  const curl = mesh(geo.torus(0.045, 0.03, 8, 20), o.color ?? C.purple, { parent: r, rot: [0, PI / 2, 0] });
  const set = (v) => { const k = clamp(v, 0.02, 1.15); tube.scale.z = k; curl.position.set(0, -0.02, 0.1 + 0.3 * k); curl.scale.setScalar(1.1 - 0.6 * clamp(v)); };
  set(o.value ?? 1);
  return { root: r, set };
}
export function bunting(o = {}) {
  const r = root(o), b = bag(), A = V3(...(o.from ?? [-1.2, 1.6, 0])), B = V3(...(o.to ?? [1.2, 1.6, 0])), sag = o.sag ?? 0.2;
  const n = Math.max(4, Math.round(A.distanceTo(B) / 0.2)), at = (u) => A.clone().lerp(B, u).add(V3(0, -sag * 4 * u * (1 - u), 0));
  const tri = new THREE.Shape(); tri.moveTo(-0.075, 0); tri.lineTo(0.075, 0); tri.lineTo(0, -0.17); tri.closePath();
  const g = extrude(tri, 0.006, 0.002), cols = [C.coral, C.yellow, C.mint, C.periwinkle];
  for (let i = 0; i < n; i++) { b.rod(at(i / n).toArray(), at((i + 1) / n).toArray(), 0.008, C.cream); const p = at((i + 0.5) / n); b.add(g, cols[i % 4], p.toArray(), [0, Math.atan2(-(B.z - A.z), B.x - A.x), 0]); }
  b.build(r); return r;
}
export function pedestal(o = {}) {
  const r = root(o), b = bag(), h = o.h ?? 0.8, col = o.color ?? C.cream;
  b.box(0.52, 0.09, 0.52, 0.025, col, [0, 0.045, 0]); b.cyl(0.17, 0.2, h - 0.17, col, [0, h / 2, 0]); b.box(0.5, 0.08, 0.5, 0.025, col, [0, h - 0.04, 0]);
  if (o.cushion) b.box(0.4, 0.11, 0.4, 0.055, o.cushion === true ? C.red : o.cushion, [0, h + 0.05, 0]);
  b.build(r); r.userData.top = h + (o.cushion ? 0.1 : 0); return r;
}
/** velvet cushion with tassels, footprint centre; top at y 0.14 */
export function thronePillow(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? C.red;
  b.add(geo.sphere(0.3, 28, 18), col, [0, 0.08, 0], [0, 0, 0], [1, 0.3, 0.8], { rim: 0.8 });
  b.box(0.5, 0.09, 0.4, 0.045, col, [0, 0.07, 0]); b.box(0.52, 0.025, 0.42, 0.012, GOLD, [0, 0.06, 0]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { b.ball(0.035, GOLD, [x * 0.26, 0.06, z * 0.21]); b.add(geo.cone(0.03, 0.06, 10), GOLD, [x * 0.28, 0.025, z * 0.23]); }
  b.build(r); return r;
}
/** loose ship/car wheel, origin = centre, faces +Z */
export function steeringWheel(o = {}) {
  const r = root(o), b = bag(), R = o.r ?? 0.25, col = o.color ?? 0x3a3a48;
  b.tor(R, R * 0.13, col, [0, 0, 0]);
  for (const a of [0, PI, -PI / 2]) b.rod([0, 0, 0], [Math.cos(a) * R, Math.sin(a) * R, 0], R * 0.07, C.steel, METAL);
  b.cyl(R * 0.28, R * 0.28, R * 0.2, col, [0, 0, 0], [PI / 2, 0, 0]); b.ball(R * 0.12, C.red, [0, 0, R * 0.12], [1, 1, 0.5]);
  b.build(r); return r;
}
/** floor maintenance hatch, 1 × 1 m, footprint centre, lid hinged at the back. setOpen(0..1), setTag(text) */
export function hatch(o = {}) {
  const r = root(o), b = bag(), s = o.size ?? 1;
  for (const k of [-1, 1]) { b.box(s * 1.16, 0.07, s * 0.1, 0.02, C.greyD, [0, 0.035, k * s * 0.53]); b.box(s * 0.1, 0.07, s * 0.98, 0.02, C.greyD, [k * s * 0.53, 0.035, 0]); }
  b.box(s * 0.97, 0.01, s * 0.97, 0, 0x14101c, [0, 0.008, 0], [0, 0, 0], { flat: 1 });
  for (const k of [-1, 1]) b.cyl(0.035, 0.035, 0.18, 0x6b7386, [k * s * 0.3, 0.09, -s * 0.5], [0, 0, PI / 2]);
  b.build(r);
  const lid = group({ parent: r, pos: [0, 0.08, -s * 0.48] }), l = bag();
  l.box(s * 0.96, 0.06, s * 0.96, 0.02, o.color ?? 0x7d88a6, [0, 0, s * 0.48]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) l.cyl(0.028, 0.028, 0.02, C.steel, [x * s * 0.42, 0.035, s * (0.48 + z * 0.42)]);
  l.tor(s * 0.09, 0.022, 0x3a3a48, [0, 0.04, s * 0.83], [PI / 2, 0, 0], TAU);
  l.build(lid);
  card(s * 0.84, s * 0.55, (c, W, H) => {
    c.fillStyle = '#ffd166'; c.fillRect(0, 0, W, H); c.fillStyle = '#3a3a48'; for (let x = -40; x < W; x += 56) for (const y of [0, H - 34]) { c.beginPath(); c.moveTo(x, y + 34); c.lineTo(x + 28, y + 34); c.lineTo(x + 56, y); c.lineTo(x + 28, y); c.fill(); }
    fit(c, o.label ?? 'how it works', W / 2, H / 2, W * 0.88, H * 0.62, H * 0.3);
  }, lid, [0, 0.0315, s * 0.45], [-PI / 2, 0, 0]);
  const tag = o.tag === false ? null : priceTag({ parent: r, pos: [s * 0.42, 0.45, s * 0.58], text: o.tag ?? 'last opened: never', w: 0.34, color: 0xfbf7ef });
  const gl = glow(0xfff1b8, s * 2.6, 0, { parent: r, pos: [0, 0.2, 0] });
  const setOpen = (v) => { lid.rotation.x = -v * 1.9; gl.material.opacity = 0.75 * clamp(v); };
  setOpen(o.open ?? 0);
  return { root: r, lid, setOpen, setTag: (t) => tag && tag.setText(t) };
}
/** reading glasses, origin = bridge, faces +Z; fits Mango at scale ≈1.6 */
export function glasses(o = {}) {
  const r = root(o), b = bag(), col = o.color ?? 0x2a2438;
  for (const s of [-1, 1]) { b.tor(0.065, 0.01, col, [s * 0.09, 0, 0]); b.rod([s * 0.155, 0.005, 0], [s * 0.18, 0.01, -0.17], 0.009, col); }
  b.tor(0.028, 0.008, col, [0, 0.008, 0], [0, 0, 0], PI);
  b.build(r); return r;
}
