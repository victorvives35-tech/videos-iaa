// City, streets and vehicles: a bright toy-town. Everything is a pure function of its arguments.
// Static geometry is merged into vertex-coloured meshes (see bake) so whole sets stay at a few dozen draw calls.
import { THREE, toon, mesh, group, geo, canvasTex, glow, hash, noise1, clamp, lerp, smooth, V3 } from './core.js';
import { drawAIFace, FONT } from './overlay.js';
import { C, css } from './palette.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI, HP = PI / 2, HIP = 0.36;
export const CANDY = [0xff8a80, 0xffd166, 0x8ed1fc, 0xb8e07a, 0xc9a7f5, 0xffb085, 0x7fd8c4, 0xffa3c4];
const pick = (a, n) => a[Math.floor(hash(n) * a.length) % a.length];

// ───────────── core helpers ─────────────
/** new root honouring parent/pos/rot/scale */
const R = (o = {}) => group({ parent: o.parent, pos: o.pos, rot: o.rot, scale: o.scale });
/** bakeable part: P(parent, geometry, hex, x,y,z, {rot, scale, rim, cast}) */
function P(p, g, col, x = 0, y = 0, z = 0, o = {}) {
  const m = mesh(g, toon(col, { rim: o.rim ?? 0.35 }), { parent: p, pos: [x, y, z], rot: o.rot, scale: o.scale, cast: o.cast });
  m.userData.col = col; m.userData.rim = o.rim ?? 0.35; m.userData.cast = o.cast !== false;
  return m;
}
const box = (p, col, w, h, d, x, y, z, o = {}) => P(p, geo.rbox(w, h, d, o.r ?? Math.min(w, h, d) * 0.25, 2), col, x, y, z, o);
const flatBox = (p, col, w, h, d, x, y, z, o = {}) => P(p, geo.box(w, h, d), col, x, y, z, { rim: 0, cast: false, ...o });
const cyl = (p, col, rt, rb, h, x, y, z, o = {}) => P(p, geo.cyl(rt, rb, h, o.seg ?? 14), col, x, y, z, o);
const ball = (p, col, r, x, y, z, o = {}) => P(p, geo.sphere(r, 14, 10), col, x, y, z, o);
const dyn = (o) => { o.userData.dyn = true; return o; };

/** merge every static part below root into (at most a few) vertex-coloured meshes */
export function bake(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), buckets = new Map(), dead = [];
  const walk = (o) => {
    for (const c of o.children) {
      if (c.userData.dyn) continue;
      if (c.isMesh && c.userData.col !== undefined && c.visible) {
        const src = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone();
        for (const k of Object.keys(src.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) src.deleteAttribute(k);
        src.clearGroups();
        src.applyMatrix4(inv.clone().multiply(c.matrixWorld));
        if (!src.attributes.color) {
          const n = src.attributes.position.count, col = new THREE.Color(c.userData.col), a = new Float32Array(n * 3);
          for (let i = 0; i < n; i++) col.toArray(a, i * 3);
          src.setAttribute('color', new THREE.BufferAttribute(a, 3));
        }
        const key = `${c.userData.rim}|${c.userData.cast}`;
        if (!buckets.has(key)) buckets.set(key, { rim: c.userData.rim, cast: c.userData.cast, list: [] });
        buckets.get(key).list.push(src); dead.push(c);
      }
      walk(c);
    }
  };
  walk(root);
  for (const m of dead) m.parent.remove(m);
  for (const b of buckets.values()) {
    const g = mergeGeometries(b.list, false);
    const m = mesh(g, toon(0xffffff, { vcol: true, rim: b.rim }), { parent: root, cast: b.cast });
    m.userData.col = 0xffffff; m.userData.rim = b.rim; m.userData.cast = b.cast;
  }
  return root;
}

// ───────────── canvas screens & signs ─────────────
function fitText(c, text, cx, cy, maxW, size, color) {
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color;
  c.font = `900 ${size}px ${FONT}`;
  const w = c.measureText(text).width; if (w > maxW) c.font = `900 ${size * maxW / w}px ${FONT}`;
  c.fillText(text, cx, cy);
}
/** default AI screen; o = {text, sub, wink, blink, bg, color, face} */
export function drawScreen(c, w, h, o = {}) {
  c.fillStyle = o.bg ?? css(C.navy); c.fillRect(0, 0, w, h);
  const col = o.color ?? '#63f5e1';
  if (!o.text) { drawAIFace(c, w / 2, h / 2, Math.min(w, h) * 0.62, { wink: o.wink, blink: o.blink, color: col }); return; }
  const tall = o.face !== false;
  if (tall) drawAIFace(c, w / 2, h * 0.27, h * 0.33, { wink: o.wink, blink: o.blink, color: col });
  const lines = o.text.split('\n'), y0 = tall ? 0.6 : 0.5 - (lines.length - 1) * 0.12;
  const sz = h * (lines.length > 1 ? 0.15 : 0.19);
  lines.forEach((l, i) => fitText(c, l, w / 2, h * y0 + i * sz * 1.15, w * 0.9, sz, o.textColor ?? '#ffffff'));
  if (o.sub) fitText(c, o.sub, w / 2, h * 0.89, w * 0.9, h * 0.09, col);
}
const ADS = [['#ffd166', 'fresh bread'], ['#ff8a80', 'coffee!'], ['#8ed1fc', 'big sale'], ['#b8e07a', 'go outside']];
const adDraw = (i) => (c, w, h) => {
  const [bg, t] = ADS[i % ADS.length]; c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2, h * 0.36, h * 0.2, 0, PI * 2); c.fill();
  fitText(c, t, w / 2, h * 0.75, w * 0.9, h * 0.2, '#1d1420');
};
/** flat lit panel facing +Z. show(string | {text,sub,wink,...} | drawFn(c,w,h)) */
export function screenPanel(w, h, what, o = {}) {
  const pw = w >= h ? 512 : Math.round(512 * w / h), ph = w >= h ? Math.round(512 * h / w) : 512;
  const ct = canvasTex(o.px ?? pw, o.px ? Math.round(o.px * h / w) : ph, null, { dynamic: false });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: ct.tex, flat: 1, rim: 0 }), { cast: false, parent: o.parent, pos: o.pos, rot: o.rot });
  const api = { mesh: m, canvas: ct,
    show(x) { ct.redraw((c, W, H) => { c.clearRect(0, 0, W, H); if (typeof x === 'function') x(c, W, H); else drawScreen(c, W, H, typeof x === 'string' ? { text: x } : (x || {})); }); return api; },
    face(f) { return api.show(f); } };
  return api.show(what);
}

// ───────────── sky, clouds, ground, light ─────────────
export const TIMES = {
  day: { look: { skyTop: 0x4f9df0, skyBottom: 0xc8ecff, fogCol: 0xc8ecff, fogNear: 55, fogFar: 190, shadeCol: 0xbcb4ea }, dir: [0.55, 0.62, 0.5] },
  dawn: { look: { skyTop: 0x7f9fe0, skyBottom: 0xffd9c9, horizon: 0xffb7a0, horizonAmt: 0.5, fogCol: 0xf6d3d0, fogNear: 50, fogFar: 180, lightCol: 0xffe6d4, shadeCol: 0xaea0dc }, dir: [-0.65, 0.42, 0.5], sun: [-0.45, 0.14, -1, 0xffd0a0] },
  sunset: { look: { skyTop: 0x54479c, skyBottom: 0xffb26b, horizon: 0xff7e6b, horizonAmt: 0.65, fogCol: 0xe98d80, fogNear: 45, fogFar: 200, lightCol: 0xffcf99, shadeCol: 0x9b7cc4, groundCol: 0xd8b0a8, rimCol: 0xffb060, rim: 0.55 }, dir: [-0.75, 0.36, 0.32], sun: [-0.22, 0.09, -1, 0xffc060] },
  night: { look: { skyTop: 0x0d1033, skyBottom: 0x31357a, fogCol: 0x2b2f6c, fogNear: 60, fogFar: 200, lightCol: 0x97a4e4, shadeCol: 0x625caa, skyCol: 0xc0c8ff, groundCol: 0x8a80b0, rimCol: 0x7f9cff, rim: 0.35 }, dir: [-0.4, 0.75, 0.55], sun: [0.42, 0.42, -1, 0xdfe6ff], stars: true },
};
export function skyDome(S, o = {}) {
  const t = TIMES[o.time ?? 'day'] ?? TIMES.day;
  S.stage.look(t.look);
  S.stage.light(o.lightDir ?? t.dir, o.focus ?? [0, 0, -3], o.shadow ?? 14);
  const g = R({ parent: S.scene });
  if (t.sun && o.sun !== false) {
    const d = V3(...(o.sunDir ?? t.sun.slice(0, 3))).normalize().multiplyScalar(150), col = t.sun[3];
    mesh(geo.circle(o.time === 'night' ? 3.5 : 7, 32), toon(col, { flat: 1, rim: 0 }), { parent: g, pos: d.toArray(), cast: false }).lookAt(0, 0, 0);
    // fog-free disc: a bright sprite core plus a soft halo
    const gp = d.clone().multiplyScalar(0.94).toArray(); // in front of the disc so the two never intersect
    glow(col, o.time === 'night' ? 10 : 20, 0.9, { parent: g, pos: gp });
    glow(col, o.time === 'night' ? 22 : 64, 0.4, { parent: g, pos: gp });
  }
  if (t.stars && o.stars !== false) {
    const s = new THREE.InstancedMesh(geo.sphere(1, 6, 4), toon(0xffffff, { flat: 1, rim: 0 }), 160), m = new THREE.Matrix4();
    for (let i = 0; i < 160; i++) {
      const a = (hash(i) - 0.5) * PI * 1.9, e = 0.07 + hash(i + 40) * 0.8, r = 58, k = 0.05 + hash(i + 80) * 0.09;
      m.makeScale(k, k, k).setPosition(Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, -Math.cos(a) * Math.cos(e) * r); s.setMatrixAt(i, m);
    }
    g.add(s);
  }
  return g;
}
export function clouds(o = {}) {
  const n = o.n ?? 7, area = o.area ?? [90, 8, 20], seed = o.seed ?? 1, root = R(o), items = [];
  const col = o.color ?? 0xffffff;
  for (let i = 0; i < n; i++) {
    const g = group({ parent: root }), k = seed * 31 + i * 7;
    for (let j = 0; j < 5; j++) {
      const r = (j === 2 ? 2.1 : 1.1 + hash(k + j) * 0.7);
      mesh(geo.sphere(1, 18, 12), toon(col, { shade: 0.25, rim: 0, emissive: 0x202020 }), { parent: g, pos: [(j - 2) * 1.45, r * 0.3 + (hash(k + j + 9) - 0.5) * 0.3, (hash(k + j + 3) - 0.5)], scale: [r, r * 0.72, r * 0.8], cast: false });
    }
    const base = [((i + hash(k) * 0.6) / n - 0.5) * area[0], (hash(k + 1) - 0.5) * area[1], (hash(k + 2) - 0.5) * area[2]];
    g.scale.setScalar(0.7 + hash(k + 4) * 0.7); g.position.set(...base); items.push({ g, base, v: 0.25 + hash(k + 5) * 0.25 });
  }
  return { root, update(t) { for (const c of items) c.g.position.x = ((c.base[0] + c.v * t + area[0] * 1.5) % area[0]) - area[0] / 2; } };
}
export function ground(o = {}) {
  const s = o.size ?? 200, root = R(o);
  const [w, d] = Array.isArray(s) ? s : [s, s];
  mesh(geo.plane(w, d), toon(o.color ?? 0x8fd680, { rim: 0 }), { parent: root, rot: [-HP, 0, 0], cast: false });
  return root;
}

// ───────────── street furniture & plants ─────────────
export function tree(o = {}) {
  const kind = o.kind ?? 'round', s = o.s ?? 1, k = o.seed ?? 1, g = R(o), t = group({ parent: g, scale: s });
  const trunk = 0x9a6240;
  if (kind === 'pine') {
    cyl(t, trunk, 0.12, 0.16, 0.6, 0, 0.3, 0);
    [[0.85, 1.0, 0.9], [0.68, 0.9, 1.45], [0.48, 0.8, 1.95]].forEach(([r, h, y]) => P(t, geo.cone(r, h, 16), 0x3fae6a, 0, y, 0));
  } else if (kind === 'palm') {
    for (let i = 0; i < 6; i++) cyl(t, i % 2 ? trunk : 0xab744c, 0.11, 0.14, 0.42, Math.sin(i * 0.28) * 0.14, 0.2 + i * 0.38, 0);
    for (let i = 0; i < 6; i++) { const p = group({ parent: t, pos: [0.14, 2.35, 0], rot: [0, i * PI / 3, 0] }); ball(p, 0x45b86a, 0.5, 0.45, -0.05, 0, { scale: [1.3, 0.22, 0.45], rot: [0, 0, -0.35] }); }
    ball(t, trunk, 0.17, 0.14, 2.28, 0.12);
  } else {
    const c = kind === 'blossom' ? [0xffa3c4, 0xffbdd4, 0xff8fb3] : [0x5cc46a, 0x75d277, 0x45b063];
    cyl(t, trunk, 0.11, 0.17, 1.1, 0, 0.55, 0);
    [[0, 1.65, 0, 0.72, 0], [-0.48, 1.35, 0.08, 0.45, 2], [0.5, 1.45, -0.05, 0.48, 1], [0.08, 2.18, 0, 0.46, 1], [0.1, 1.4, 0.45, 0.4, 0]].forEach(([x, y, z, r, i]) => ball(t, c[i], r, x + (hash(k + r) - 0.5) * 0.1, y, z));
    if (kind === 'blossom') for (let i = 0; i < 14; i++) { const a = hash(i + k) * 6.3, e = hash(i + k + 20) * 2 - 0.6; ball(t, 0xfff0f5, 0.055, Math.cos(a) * Math.cos(e) * 0.73, 1.65 + Math.sin(e) * 0.73, Math.sin(a) * Math.cos(e) * 0.73, { cast: false }); }
  }
  return bake(g);
}
export function bush(o = {}) {
  const g = R(o), s = o.s ?? 1, t = group({ parent: g, scale: s });
  [[0, 0.24, 0, 0.3], [-0.28, 0.17, 0.04, 0.22], [0.28, 0.19, -0.02, 0.24]].forEach(([x, y, z, r], i) => ball(t, o.color ?? (i ? 0x4cb567 : 0x62c870), r, x, y, z));
  return bake(g);
}
export function flowerBox(o = {}) {
  const g = R(o), w = o.w ?? 1;
  box(g, 0xc9754a, w, 0.28, 0.32, 0, 0.14, 0);
  for (let i = 0; i < w * 7; i++) { const x = -w / 2 + 0.09 + i * (w - 0.18) / Math.max(1, Math.floor(w * 7) - 1); ball(g, 0x4cb567, 0.09, x, 0.3, 0); ball(g, pick([0xff8fb3, 0xffd166, 0xffffff, 0xff6f61], i + 3), 0.06, x, 0.39, 0.05 * (hash(i) - 0.5) + 0.03); }
  return bake(g);
}
export function streetLamp(o = {}) {
  const g = R(o), col = o.color ?? 0x3f5a78;
  cyl(g, col, 0.16, 0.2, 0.18, 0, 0.09, 0); cyl(g, col, 0.065, 0.085, 2.7, 0, 1.45, 0);
  P(g, geo.cone(0.3, 0.2, 16), col, 0, 3.12, 0);
  const lamp = dyn(mesh(geo.sphere(0.17, 14, 10), toon(o.on ? 0xffe9a8 : 0xfbf7ef, { flat: o.on ? 1 : 0 }), { parent: g, pos: [0, 2.9, 0], cast: false }));
  if (o.on) { dyn(glow(0xffd27a, 1.6, 0.7, { parent: lamp })); }
  return bake(g);
}
export function bench(o = {}) {
  const g = R(o), w = o.w ?? 1.5, wood = o.color ?? 0xdba56f;
  for (const z of [-0.12, 0.08]) box(g, wood, w, 0.07, 0.18, 0, 0.42, z);
  for (const y of [0.64, 0.84]) box(g, wood, w, 0.15, 0.07, 0, y, -0.27, { rot: [-0.12, 0, 0] });
  for (const s of [-1, 1]) { const x = s * (w / 2 - 0.12); box(g, 0x3f5a78, 0.09, 0.42, 0.46, x, 0.21, -0.02); box(g, 0x3f5a78, 0.09, 0.55, 0.08, x, 0.65, -0.3); }
  return bake(g);
}
export function trashCan(o = {}) {
  const g = R(o), c = o.color ?? 0x3fae6a;
  cyl(g, c, 0.27, 0.23, 0.68, 0, 0.34, 0); cyl(g, 0x2f8c55, 0.3, 0.3, 0.09, 0, 0.72, 0); ball(g, 0x2f8c55, 0.07, 0, 0.79, 0);
  return bake(g);
}
export function mailbox(o = {}) {
  const g = R(o), c = o.color ?? 0x3d7bfd;
  box(g, 0x84512f, 0.1, 0.8, 0.1, 0, 0.4, 0);
  box(g, c, 0.36, 0.24, 0.55, 0, 0.9, 0); cyl(g, c, 0.18, 0.18, 0.55, 0, 1.02, 0, { rot: [HP, 0, 0] });
  box(g, C.cream, 0.27, 0.2, 0.02, 0, 0.93, 0.285); flatBox(g, C.red, 0.03, 0.3, 0.05, 0.21, 1.08, -0.05); flatBox(g, C.red, 0.03, 0.1, 0.16, 0.21, 1.2, 0.01);
  return bake(g);
}
export function hydrant(o = {}) {
  const g = R(o), c = o.color ?? C.red;
  cyl(g, c, 0.16, 0.19, 0.42, 0, 0.21, 0); ball(g, c, 0.16, 0, 0.42, 0); ball(g, C.gold, 0.05, 0, 0.59, 0);
  cyl(g, C.gold, 0.075, 0.075, 0.46, 0, 0.3, 0, { rot: [0, 0, HP] }); cyl(g, c, 0.22, 0.22, 0.06, 0, 0.04, 0);
  return bake(g);
}
export function busStop(o = {}) {
  const g = R(o), c = 0x2fbfae;
  for (const x of [-1, 1]) box(g, 0x3f5a78, 0.09, 2.1, 0.09, x, 1.05, -0.4);
  box(g, c, 2.35, 0.14, 1.0, 0, 2.17, -0.1); flatBox(g, C.glass, 1.9, 1.3, 0.04, 0, 1.2, -0.42);
  g.add(bench({ pos: [0, 0, -0.1], w: 1.5 }));
  box(g, 0x3f5a78, 0.07, 2.3, 0.07, 1.4, 1.15, 0.2);
  box(g, 0x3d7bfd, 0.46, 0.46, 0.08, 1.4, 2.4, 0.2);
  dyn(screenPanel(0.4, 0.4, (cx, w, h) => { cx.fillStyle = '#3d7bfd'; cx.fillRect(0, 0, w, h); fitText(cx, 'bus', w / 2, h / 2, w * 0.85, h * 0.45, '#fff'); }, { parent: g, pos: [1.4, 2.4, 0.245], px: 128 }).mesh);
  return bake(g);
}
export function parkingMeter(o = {}) {
  const g = R(o);
  cyl(g, 0x8d97a8, 0.05, 0.06, 0.95, 0, 0.47, 0); box(g, 0x3f5a78, 0.28, 0.38, 0.2, 0, 1.12, 0, { r: 0.09 });
  dyn(screenPanel(0.2, 0.15, (c, w, h) => { c.fillStyle = '#fbf7ef'; c.fillRect(0, 0, w, h); fitText(c, o.text ?? '0:00', w / 2, h / 2, w * 0.9, h * 0.6, '#e8453c'); }, { parent: g, pos: [0, 1.17, 0.102], px: 128 }).mesh);
  return bake(g);
}
export function fence(o = {}) {
  const g = R(o), len = o.len ?? 3, c = o.color ?? C.cream, n = Math.max(2, Math.round(len / 0.26));
  for (let i = 0; i <= n; i++) { const x = -len / 2 + i * len / n; box(g, c, 0.12, 0.62, 0.06, x, 0.31, 0); }
  for (const y of [0.2, 0.46]) box(g, c, len, 0.08, 0.04, 0, y, -0.04);
  return bake(g);
}
export function powerPylon(o = {}) {
  const g = R(o), h = o.h ?? 6, c = 0x8d97a8;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, c, 0.13, h * 1.012, 0.13, sx * 0.45, h / 2, sz * 0.45, { rot: [sz * -0.3 / h, 0, sx * 0.3 / h] });
  for (let y = 1; y < h; y += 1.2) { const s = 1.14 - y / h * 0.58; for (const z of [-1, 1]) { box(g, c, s, 0.08, 0.08, 0, y, z * s / 2); box(g, c, 0.08, 0.08, s, z * s / 2, y, 0); } }
  for (const [y, w] of [[h - 0.05, 2.4], [h - 0.9, 1.8]]) { box(g, c, w, 0.14, 0.2, 0, y, 0); for (const s of [-1, 1]) cyl(g, 0x63f5e1, 0.07, 0.09, 0.22, s * (w / 2 - 0.08), y - 0.18, 0); }
  bake(g); g.userData.top = [h - 0.32, 1.12];
  return g;
}
/** sagging cables between two [x,y,z] points. pulse(t) slides a mint glow along it (t 0..1, <0 hides) */
export function powerLine(o = {}) {
  const a = V3(...(o.from ?? [-5, 5, 0])), b = V3(...(o.to ?? [5, 5, 0])), sag = o.sag ?? 0.5, root = R(o);
  const at = (u) => a.clone().lerp(b, u).add(V3(0, -4 * sag * u * (1 - u), 0));
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => at(i / 12)));
  mesh(new THREE.TubeGeometry(curve, 32, o.r ?? 0.03, 6), toon(0x3a3a48), { parent: root });
  const dot = glow(0x63f5e1, 0.9, 1, { parent: root }); dot.visible = false;
  return { root, pulse(u) { dot.visible = u >= 0 && u <= 1; if (dot.visible) dot.position.copy(at(u)); } };
}
export function trafficLight(o = {}) {
  const root = R(o), c = 0xffc83d;
  cyl(root, 0x3a3a48, 0.2, 0.24, 0.14, 0, 0.07, 0); cyl(root, 0x3a3a48, 0.07, 0.07, 1.8, 0, 0.95, 0);
  box(root, c, 0.46, 1.12, 0.34, 0, 2.3, 0, { r: 0.14 });
  const cols = { red: [0xff4a3d, 0x5a2a30], amber: [0xffc22e, 0x5a4a28], green: [0x45ee7a, 0x24503a] }, lamps = {};
  Object.keys(cols).forEach((k, i) => {
    const y = 2.63 - i * 0.33;
    const m = dyn(mesh(geo.sphere(0.13, 14, 10), toon(cols[k][1], { flat: 1, rim: 0 }), { parent: root, pos: [0, y, 0.17], scale: [1, 1, 0.45], cast: false }));
    const gl = dyn(glow(cols[k][0], 0.7, 0.55, { parent: root, pos: [0, y, 0.3] }));
    box(root, 0x3a3a48, 0.3, 0.05, 0.18, 0, y + 0.15, 0.22);
    lamps[k] = { m, gl };
  });
  bake(root);
  const api = { root, set(state = 'off') { for (const k in lamps) { const on = k === state || state === 'all'; lamps[k].m.material.color.set(cols[k][on ? 0 : 1]); lamps[k].gl.visible = on; } return api; } };
  return api.set(o.state ?? 'red');
}
export function roadSign(o = {}) {
  const root = R(o); let kind = o.kind ?? 'info';
  cyl(root, 0x8d97a8, 0.055, 0.055, 1.6, 0, 0.8, 0);
  const W = kind === 'info' || kind === 'warning' ? (o.w ?? 1.25) : 0.85, H = kind === 'info' ? 0.62 : 0.85, y = 1.6 + H / 2;
  const ct = canvasTex(384, Math.round(384 * H / W), null);
  mesh(geo.plane(W, H), toon(0xffffff, { map: ct.tex, transparent: true, rim: 0, shade: 0.4 }), { parent: root, pos: [0, y, 0.065], cast: false });
  if (kind === 'warning') { box(root, 0x3a3a48, W * 0.96, H * 0.96, 0.06, 0, y, 0.02); } else if (kind === 'stop') cyl(root, C.red, W / 2, W / 2, 0.06, 0, y, 0.02, { rot: [HP, 0, 0], seg: 8 });
  else box(root, kind === 'parking' ? 0x3d5afe : 0x2f9e68, W, H, 0.07, 0, y, 0.02, { r: 0.03 });
  const api = { root, set(text) {
    ct.redraw((c, w, h) => {
      c.clearRect(0, 0, w, h);
      if (kind === 'stop') { fitText(c, text ?? 'STOP', w / 2, h / 2, w * 0.76, h * 0.34, '#fff'); return; }
      c.fillStyle = kind === 'warning' ? '#ffd166' : kind === 'parking' ? '#3d5afe' : '#2f9e68'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 34); c.fill();
      c.strokeStyle = kind === 'warning' ? '#1d1420' : '#fff'; c.lineWidth = 12; c.beginPath(); c.roundRect(18, 18, w - 36, h - 36, 24); c.stroke();
      const t = text ?? (kind === 'parking' ? 'P' : kind === 'warning' ? '!' : 'info'), lines = t.split('\n');
      const sz = h * (t.length <= 2 ? 0.68 : lines.length > 1 ? 0.3 : 0.4);
      lines.forEach((l, i) => fitText(c, l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * sz * 1.05, w * 0.8, sz, kind === 'warning' ? '#1d1420' : '#fff'));
    }); return api; } };
  bake(root);
  return api.set(o.text);
}
export function billboard(o = {}) {
  const root = R(o), w = o.w ?? 3.2, h = o.h ?? 1.8, legs = o.legs ?? 1.4, c = o.color ?? 0x3f5a78;
  if (legs > 0) for (const s of [-1, 1]) box(root, c, 0.16, legs + 0.2, 0.16, s * w * 0.3, (legs + 0.2) / 2, -0.1);
  box(root, c, w + 0.22, h + 0.22, 0.2, 0, legs + h / 2 + 0.1, -0.11, { r: 0.09 });
  const screen = screenPanel(w, h, o.draw ?? {}, { parent: root, pos: [0, legs + h / 2 + 0.1, 0.002] });
  bake(root);
  return { root, screen };
}
export function fountain(o = {}) {
  const g = R(o), stone = 0xe6e0f0, water = 0x7fd4ff;
  cyl(g, stone, 1.35, 1.45, 0.42, 0, 0.21, 0, { seg: 28 }); P(g, geo.torus(1.3, 0.11, 8, 32), stone, 0, 0.44, 0, { rot: [HP, 0, 0] });
  cyl(g, water, 1.22, 1.22, 0.06, 0, 0.43, 0, { seg: 28, cast: false });
  cyl(g, stone, 0.16, 0.24, 0.9, 0, 0.8, 0); cyl(g, stone, 0.58, 0.3, 0.2, 0, 1.28, 0, { seg: 24 }); cyl(g, water, 0.5, 0.5, 0.04, 0, 1.38, 0); ball(g, stone, 0.13, 0, 1.55, 0);
  const drops = new THREE.InstancedMesh(geo.sphere(0.045, 8, 6), toon(0xd5f3ff, { flat: 0.6 }), 96), m = new THREE.Matrix4(); dyn(drops); g.add(drops);
  bake(g);
  const api = { root: g, update(t) {
    for (let i = 0; i < 96; i++) {
      const a = (i % 12) / 12 * PI * 2, u = (t * 0.9 + Math.floor(i / 12) / 8 + hash(i % 12) * 0.2) % 1, r = 0.1 + u * 0.85;
      m.makeTranslation(Math.cos(a) * r, 1.6 + u * 1.5 - u * u * 2.7, Math.sin(a) * r); drops.setMatrixAt(i, m);
    }
    drops.instanceMatrix.needsUpdate = true;
  } };
  api.update(0); return api;
}
export function pothole(o = {}) {
  const root = R(o), r = o.r ?? 0.6;
  const hole = dyn(group({ parent: root }));
  const blob = (col, rad, y, seed) => { for (let i = 0; i < 6; i++) cyl(hole, col, rad * (0.55 + hash(seed + i) * 0.3), rad * 0.7, 0.008, Math.cos(i * 1.05) * rad * 0.4, y + i * 0.0006, Math.sin(i * 1.05) * rad * 0.28, { cast: false, rim: 0 }); };
  blob(0x6a6f85, r * 1.15, 0.006, 3); blob(0x1d1420, r, 0.016, 9);
  for (let i = 0; i < 7; i++) ball(hole, 0x777d92, 0.04 + hash(i) * 0.05, Math.cos(i * 2.3) * r * 1.1, 0.04, Math.sin(i * 2.3) * r * 0.75);
  bake(hole);
  const crack = dyn(group({ parent: root }));
  for (let i = 0; i < 7; i++) flatBox(crack, 0x1d1420, r * 0.36, 0.006, 0.03, (i - 3) * r * 0.3, 0.012, (hash(i + 2) - 0.5) * 0.12, { rot: [0, (i % 2 ? 0.6 : -0.6), 0] });
  bake(crack);
  const patch = dyn(group({ parent: root })); cyl(patch, 0x33374a, r * 1.05, r * 1.05, 0.012, 0, 0.022, 0, { cast: false, rim: 0, seg: 24, scale: [1, 1, 0.75] }); bake(patch);
  const api = { root,
    setFixed(u) { u = clamp(u); patch.visible = u > 0; patch.scale.set(smooth(u), 1, smooth(u)); hole.visible = u < 1; return api; },
    /** 0 = untouched road, 0..0.5 hairline crack grows, 0.5..1 it opens into a hole */
    setGrow(u) { crack.visible = u > 0 && u < 0.75; crack.scale.x = clamp(u * 2); const k = clamp(u * 2 - 1); hole.scale.set(k, 1, k); hole.visible = k > 0; return api; } };
  api.setFixed(0); crack.visible = false; return api;
}

// ───────────── roads ─────────────
const ROAD = 0x596079;
/** road running along X, centred; lanes 3 m wide */
export function roadPiece(o = {}) {
  const len = o.len ?? 20, lanes = o.lanes ?? 2, lw = o.laneW ?? 3, W = lanes * lw, g = R(o);
  flatBox(g, ROAD, len, 0.02, W, 0, 0, 0);
  for (const s of [-1, 1]) flatBox(g, 0xf4f2ea, len, 0.004, 0.1, 0, 0.012, s * (W / 2 - 0.16));
  for (let i = 1; i < lanes; i++) {
    const z = -W / 2 + i * lw, centre = i * 2 === lanes;
    if (o.dashed === false || centre && lanes > 2) flatBox(g, centre ? C.gold : 0xf4f2ea, len, 0.004, 0.12, 0, 0.012, z);
    else for (let x = -len / 2 + 0.6; x < len / 2 - 0.5; x += 2.2) flatBox(g, lanes === 2 ? C.gold : 0xf4f2ea, 1.1, 0.004, 0.12, x + 0.4, 0.012, z);
  }
  return bake(g);
}
export function sidewalk(o = {}) {
  const len = o.len ?? 20, d = o.d ?? 3, g = R(o);
  box(g, o.color ?? 0xd9d4de, len, 0.12, d, 0, -0.04, 0, { r: 0.04, rim: 0 });
  for (let x = -len / 2 + 1; x < len / 2; x += 1.2) flatBox(g, 0xc3bdcd, 0.025, 0.004, d - 0.1, x, 0.022, 0);
  return bake(g);
}
/** zebra stripes crossing a road that runs along X; d = road width */
export function crosswalk(o = {}) {
  const g = R(o), d = o.d ?? 6, w = o.w ?? 2.4;
  for (let z = -d / 2 + 0.45; z < d / 2 - 0.2; z += 0.75) flatBox(g, 0xffffff, w, 0.004, 0.42, 0, 0.018, z);
  return bake(g);
}

// ───────────── buildings ─────────────
function windowGrid(root, cols, rows, ww, wh, place, o) {
  const geos = [], positions = [];
  for (let iy = 0; iy < rows; iy++) for (let ix = 0; ix < cols; ix++) {
    const p = place(ix, iy); positions.push(p);
    const g = new THREE.PlaneGeometry(ww, wh).translate(...p), col = new Float32Array(12);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); geos.push(g);
  }
  const g = mergeGeometries(geos, false), m = dyn(mesh(g, toon(0xffffff, { vcol: true, flat: 1, rim: 0 }), { parent: root, cast: false }));
  const off = new THREE.Color(o.off), on = new THREE.Color(o.on), tmp = new THREE.Color(), shine = new THREE.Color(0xffffff);
  const api = { mesh: m, cols, rows, w: ww, h: wh,
    /** world position of window (ix, iy); iy = 0 is the bottom row */
    pos(ix, iy) { m.updateWorldMatrix(true, false); return V3(...positions[iy * cols + ix]).applyMatrix4(m.matrixWorld); },
    setLit(fn) {
      const a = g.attributes.color.array;
      for (let iy = 0; iy < rows; iy++) for (let ix = 0; ix < cols; ix++) {
        let v = fn ? fn(ix, iy) : 0, c = on;
        if (Array.isArray(v)) { c = tmp.clone().set(v[1]); v = v[0]; }
        const k = (iy * cols + ix) * 12;
        tmp.copy(off).lerp(c, clamp(Number(v))).toArray(a, k); tmp.toArray(a, k + 3);
        // lower edge a touch lighter: a glassy gradient
        if (v < 0.5) tmp.lerp(shine, 0.18);
        tmp.toArray(a, k + 6); tmp.toArray(a, k + 9);
      }
      g.attributes.color.needsUpdate = true; return api;
    } };
  return api.setLit(o.lit);
}
function awningPart(g, w, col, x, y, z) {
  const n = Math.max(4, Math.round(w / 0.34));
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? C.cream : col, px = x - w / 2 + (i + 0.5) * w / n;
    flatBox(g, c, w / n + 0.002, 0.06, 0.62, px, y, z + 0.26, { rot: [0.42, 0, 0], cast: true });
    flatBox(g, c, w / n + 0.002, 0.14, 0.04, px, y - 0.19, z + 0.55, { cast: true });
  }
}
function signBoard(root, text, w, h, x, y, z, bg = '#fbf7ef', fg = '#1d1420') {
  box(root, 0x3a3a48, w + 0.1, h + 0.1, 0.1, x, y, z);
  const s = screenPanel(w, h, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); fitText(c, text, W / 2, H * 0.53, W * 0.9, H * 0.66, fg); }, { parent: root, pos: [x, y, z + 0.056], px: 384 });
  dyn(s.mesh); return s;
}
export function shopFront(o = {}) {
  const g = R(o), w = o.w ?? 3, col = o.awning ?? C.coral;
  box(g, 0xfbf7ef, w, 2.15, 0.12, 0, 1.075, -0.06, { r: 0.03 });
  flatBox(g, 0x9fdcff, w * 0.56, 1.15, 0.02, -w * 0.15, 0.95, 0.01); flatBox(g, 0xd8f2ff, 0.14, 1.0, 0.004, -w * 0.3, 0.95, 0.024, { rot: [0, 0, -0.5] });
  for (let i = 0; i < 3; i++) ball(g, pick(CANDY, i + w), 0.14, -w * 0.31 + i * w * 0.16, 0.52, 0.03, { scale: [1, 1, 0.3], cast: false });
  box(g, col, w * 0.6, 0.12, 0.14, -w * 0.15, 0.32, 0.03);
  box(g, 0x84512f, w * 0.24, 1.72, 0.07, w * 0.31, 0.86, 0.02); flatBox(g, 0x9fdcff, w * 0.15, 0.75, 0.01, w * 0.31, 1.15, 0.062); ball(g, C.gold, 0.05, w * 0.23, 0.82, 0.08);
  awningPart(g, w, col, 0, 1.88, 0);
  if (o.sign !== false) signBoard(g, o.sign ?? 'shop', w * 0.7, 0.4, 0, 2.4, 0.05);
  return bake(g);
}
export function building(o = {}) {
  const w = o.w ?? 3.6, d = o.d ?? 2.6, floors = o.floors ?? 3, col = o.color ?? CANDY[2], roof = o.roof ?? 'flat', FH = 2.2;
  const root = R(o), H = floors * FH + (o.shop ? 0.5 : 0.25), trim = o.trim ?? 0xfbf7ef;
  box(root, col, w, H, d, 0, H / 2, -d / 2, { r: Math.min(0.28, w * 0.08), rim: 0.15 });
  box(root, trim, w + 0.1, 0.2, d + 0.1, 0, 0.1, -d / 2, { r: 0.05 });
  if (roof === 'pitched') {
    const tri = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.18, 0), new THREE.Vector2(w / 2 + 0.18, 0), new THREE.Vector2(0, w * 0.34)]);
    P(root, new THREE.ExtrudeGeometry(tri, { depth: d + 0.3, bevelEnabled: false }), o.roofColor ?? C.terracotta, 0, H - 0.04, -d - 0.15, { rim: 0 });
    box(root, 0xc9654a, 0.34, 0.8, 0.34, w * 0.26, H + w * 0.2, -d / 2);
  } else {
    box(root, trim, w + 0.18, 0.24, d + 0.18, 0, H, -d / 2, { r: 0.08 });
    if (roof === 'garden') { for (let i = 0; i < 4; i++) root.add(bush({ pos: [-w / 2 + 0.55 + i * (w - 1.1) / 3, H + 0.1, -0.4 - hash(i + w) * 0.5], s: 1.1 })); root.add(tree({ pos: [w * 0.2, H + 0.1, -d * 0.65], s: 0.7 })); }
    else if (!o.screen) { box(root, 0xc9ced8, 0.8, 0.45, 0.7, -w * 0.22, H + 0.34, -d * 0.6); cyl(root, 0x8d97a8, 0.09, 0.09, 0.5, w * 0.25, H + 0.37, -d * 0.4); }
  }
  const cols = o.cols ?? Math.max(2, Math.round(w / 1.15)), y0 = o.shop ? 2.7 : 0.35;
  const rows = o.rows ?? Math.max(1, floors - (o.shop ? 1 : 0)), ww = Math.min(0.72, w / cols * 0.62), wh = 1.05, cw = (w - 0.3) / cols;
  const place = (ix, iy) => [-(w - 0.3) / 2 + (ix + 0.5) * cw, y0 + iy * FH + 0.5 + wh / 2 - 0.1, 0.035];
  const doorCol = o.shop || o.door === false ? -1 : Math.floor(cols / 2);
  for (let iy = 0; iy < rows; iy++) for (let ix = 0; ix < cols; ix++) {
    const [x, y] = place(ix, iy);
    box(root, trim, ww + 0.16, wh + 0.16, 0.07, x, y, -0.005, { r: 0.03, cast: false });
    box(root, trim, ww + 0.24, 0.09, 0.18, x, y - wh / 2 - 0.1, 0.05);
    flatBox(root, trim, 0.045, wh, 0.01, x, y, 0.045);
    if (o.boxes !== false && hash(ix * 7 + iy * 13 + w) > 0.8 && !o.screen) root.add(flowerBox({ pos: [x, y - wh / 2 - 0.36, 0.14], w: ww + 0.14, scale: [1, 0.7, 0.7] }));
  }
  if (doorCol >= 0 && y0 > 0.3 && o.door) { box(root, 0x84512f, 0.9, 1.75, 0.1, 0, 0.88, 0.04); }
  const windows = windowGrid(root, cols, rows, ww, wh, place, { off: o.off ?? 0x7fb6e8, on: o.on ?? 0xffe39a, lit: o.lit });
  if (o.shop) root.add(shopFront({ pos: [0, 0, 0.07], w: Math.min(w - 0.3, 3.6), sign: o.sign ?? 'shop', awning: o.awning ?? pick([C.coral, 0x2fbfae, 0x6f7fd9, C.orange], w * floors) }));
  else if (o.sign) signBoard(root, o.sign, w * 0.7, 0.42, 0, H - 0.4, 0.06);
  let screen = null;
  if (o.screen) {
    const sw = w * 0.84, sh = o.screen === 'wall' ? Math.min(sw * 0.62, 2.4) : sw * 0.56;
    const y = o.screen === 'wall' ? H - sh / 2 - 0.3 : H + sh / 2 + (roof === 'pitched' ? w * 0.34 : 0.42), z = o.screen === 'wall' ? 0.13 : -0.35;
    if (o.screen !== 'wall') for (const s of [-1, 1]) box(root, 0x3f5a78, 0.12, y - H, 0.12, s * sw * 0.3, H + (y - H) / 2, z - 0.1);
    box(root, 0x3f5a78, sw + 0.18, sh + 0.18, 0.12, 0, y, z - 0.07);
    screen = screenPanel(sw, sh, typeof o.screen === 'function' ? o.screen : {}, { parent: root, pos: [0, y, z] }); dyn(screen.mesh);
  }
  bake(root);
  return { root, windows, setLit: (fn) => windows.setLit(fn), screen, height: H, w, d };
}
/** Mango's small house: front at z = 0, porch and two steps toward +Z, door hinge on the left */
export function house(o = {}) {
  const root = R(o), col = o.color ?? 0xffd98a, w = o.w ?? 3.8, d = 2.8, H = 2.6;
  box(root, col, w, H, d, 0, H / 2, -d / 2, { r: 0.12, rim: 0.15 });
  const tri = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.25, 0), new THREE.Vector2(w / 2 + 0.25, 0), new THREE.Vector2(0, 1.35)]);
  P(root, new THREE.ExtrudeGeometry(tri, { depth: d + 0.4, bevelEnabled: false }), o.roof ?? 0xe8604c, 0, H - 0.05, -d - 0.15, { rim: 0 });
  box(root, C.cream, w + 0.3, 0.12, 0.2, 0, H, 0.12); cyl(root, C.cream, 0.28, 0.28, 0.08, 0, H + 0.55, 0.27, { rot: [HP, 0, 0] }); cyl(root, 0x9fdcff, 0.2, 0.2, 0.02, 0, H + 0.55, 0.32, { rot: [HP, 0, 0] });
  box(root, 0xc9654a, 0.4, 1.0, 0.4, w * 0.3, H + 1.0, -d * 0.6);
  // porch: deck top y = 0.24, door sill on it
  box(root, 0xdba56f, 2.3, 0.24, 1.1, 0, 0.12, 0.55); box(root, 0xc9ced8, 1.3, 0.12, 0.4, 0, 0.06, 1.28);
  const dx = 0, dw = 0.98, dh = 1.82, y0 = 0.24;
  box(root, C.cream, dw + 0.22, dh + 0.14, 0.09, dx, y0 + dh / 2 + 0.03, -0.01);
  flatBox(root, 0x6a4560, dw, dh, 0.012, dx, y0 + dh / 2, 0.04); flatBox(root, 0xffc98a, dw * 0.8, 0.05, 0.02, dx, y0 + 0.04, 0.04);
  const door = dyn(group({ parent: root, pos: [dx - dw / 2, y0, 0.085] })), dc = o.door ?? 0x18806f;
  box(door, dc, dw, dh, 0.08, dw / 2, dh / 2, 0, { r: 0.02 });
  for (const y of [0.45, 1.05]) box(door, 0x22957f, dw * 0.66, 0.42, 0.03, dw / 2, y, 0.045);
  cyl(door, C.cream, 0.14, 0.14, 0.03, dw / 2, 1.53, 0.05, { rot: [HP, 0, 0] }); ball(door, C.gold, 0.055, dw - 0.13, 0.85, 0.08);
  bake(door);
  for (const s of [-1, 1]) {
    const x = s * w * 0.32;
    box(root, C.cream, 0.82, 0.9, 0.08, x, 1.4, 0); flatBox(root, 0x9fdcff, 0.66, 0.74, 0.02, x, 1.4, 0.045);
    flatBox(root, C.cream, 0.05, 0.74, 0.01, x, 1.4, 0.06); flatBox(root, C.cream, 0.66, 0.05, 0.01, x, 1.4, 0.06);
    root.add(flowerBox({ pos: [x, 0.66, 0.16], w: 0.85 }));
  }
  awningPart(root, 1.5, o.roof ?? 0xe8604c, dx, 2.34, 0);
  bake(root);
  const api = { root, door, setOpen(u) { door.rotation.y = -clamp(u, 0, 1) * 1.9; return api; }, porch: [0, 0.24, 0.6], doorway: [0, 0.24, 0.2] };
  return api;
}
export function constructionPrinter(o = {}) {
  const root = R(o), w = o.w ?? 3.4, d = o.d ?? 2.4, floors = o.floors ?? 3, col = o.color ?? CANDY[6];
  const LH = 0.22, H = floors * 1.65, n = Math.ceil(H / LH), top = H + 0.9;
  for (const x of [-1, 1]) for (const z of [-1, 1]) { box(root, C.gold, 0.22, top, 0.22, x * (w / 2 + 0.55), top / 2, z * (d / 2 + 0.35)); box(root, 0x3a3a48, 0.5, 0.2, 0.5, x * (w / 2 + 0.55), 0.1, z * (d / 2 + 0.35)); }
  for (const x of [-1, 1]) box(root, C.gold, 0.16, 0.16, d + 0.9, x * (w / 2 + 0.55), top, 0);
  box(root, 0xc9ced8, w + 0.3, 0.12, d + 0.3, 0, 0.06, 0);
  const layers = [];
  for (let i = 0; i < n; i++) {
    const g = dyn(group({ parent: root, pos: [0, 0.12 + i * LH, 0] }));
    box(g, i % 2 ? col : 0x99e3d4, w, LH + 0.02, d, 0, LH / 2, 0, { r: 0.09 });
    const y = i * LH % 1.65;
    if (y > 0.5 && y < 1.2 && i * LH < H - 0.3) for (let k = 0; k < 3; k++) flatBox(g, 0x34508a, 0.55, LH + 0.012, 0.03, (k - 1) * w * 0.3, LH / 2, d / 2 + 0.006);
    bake(g); layers.push(g);
  }
  const bar = dyn(group({ parent: root })), head = group({ parent: bar });
  box(bar, C.orange, w + 1.4, 0.2, 0.24, 0, 0, 0);
  box(head, 0x2a2d45, 0.55, 0.45, 0.45, 0, -0.1, 0.02); cyl(head, C.gold, 0.11, 0.04, 0.35, 0, -0.48, 0.02);
  const s = screenPanel(0.42, 0.28, {}, { parent: head, pos: [0, -0.08, 0.25], px: 128 });
  const spark = glow(0xffd9a0, 0.6, 0.9, { parent: head, pos: [0, -0.66, 0] });
  bake(root); bake(bar);
  const api = { root, screen: s, height: H,
    /** 0..1; layers appear bottom-up while the nozzle sweeps */
    setProgress(p) {
      p = clamp(p); const f = p * n, k = Math.floor(f);
      layers.forEach((l, i) => { l.visible = i < f; l.scale.x = i === k ? Math.max(0.02, f - k) : 1; l.position.x = i === k ? -w / 2 * (1 - (f - k)) : 0; });
      bar.position.set(0, 0.12 + Math.min(k, n - 1) * LH + 0.9, p < 1 ? Math.sin(f * PI * 2) * d * 0.3 : -d / 2);
      head.position.x = p < 1 ? -w / 2 + (f - k) * w : w / 2; spark.visible = p > 0 && p < 1; return api;
    } };
  return api.setProgress(o.progress ?? 1);
}

// ───────────── vehicles (face +Z) ─────────────
function wheelSet(root, xs, zs, r, simple) {
  const wheels = [];
  for (const x of xs) for (const z of zs) {
    const g = group({ parent: root, pos: [x, r, z] });
    cyl(g, 0x2b2b38, r, r, 0.22, 0, 0, 0, { rot: [0, 0, HP], seg: 18 });
    cyl(g, 0xfbf7ef, r * 0.52, r * 0.52, 0.245, 0, 0, 0, { rot: [0, 0, HP] });
    flatBox(g, 0x8d97a8, 0.255, r * 0.8, r * 0.16, 0, 0, 0);
    if (!simple) { dyn(g); bake(g); }
    wheels.push(g);
  }
  return wheels;
}
function seat(root, x, y, z) { const a = group({ parent: root, pos: [x, y, z] }); a.name = 'seat'; return a; }
function vehicle(root, body, wheels, r, extra = {}) {
  return { root, body, wheels, ...extra,
    /** speed in m/s (spins wheels, bounces the body) */
    update(t, speed = 0) {
      for (const w of wheels) if (w.userData.dyn) w.rotation.x = t * speed / r;
      body.position.y = speed ? Math.sin(t * 11) * 0.008 + Math.abs(noise1(t * 3, 5)) * 0.018 : Math.sin(t * 2) * 0.003;
      body.rotation.x = speed ? noise1(t * 2.3, 9) * 0.006 : 0;
      extra.tick?.(t, speed);
    } };
}
/** place a Hero in a seat: parents it to the anchor and tucks the legs. Call every frame after h.reset(), before h.apply() */
export function sitIn(h, anchor) {
  if (h.root.parent !== anchor) anchor.add(h.root);
  h.p.x = 0; h.p.z = 0; h.p.y = -HIP * h.p.scale;
  h.p.footL = [0.13, 0.27, 0.26]; h.p.footR = [-0.13, 0.27, 0.26];
  return h;
}
const glassMat = () => toon(0xcdefff, { transparent: true, opacity: 0.2, rim: 1, flat: 0.5, side: THREE.DoubleSide });
function pane(p, mat, w, h, x, y, z, ry = 0, rx = 0) { return dyn(mesh(geo.plane(w, h), mat, { parent: p, pos: [x, y, z], rot: [rx, ry, 0], cast: false, order: 5 })); }

export function pod(o = {}) {
  const col = o.color ?? 0x8ed1fc, root = R(o), body = dyn(group({ parent: root })), taxi = !!o.taxi;
  // tub
  box(body, col, 1.86, 0.62, 2.6, 0, 0.55, 0, { r: 0.3 });
  box(body, 0xfbf7ef, 1.9, 0.14, 2.3, 0, 0.45, 0, { r: 0.07 });
  // canopy: roof + posts
  box(body, col, 1.76, 0.2, 1.76, 0, 1.87, -0.08, { r: 0.1 });
  P(body, geo.sphere(1, 24, 12), col, 0, 1.92, -0.08, { scale: [0.84, 0.3, 0.84] });
  P(body, geo.sphere(1, 24, 12), col, 0, 0.62, 0.95, { scale: [0.88, 0.34, 0.46] });
  P(body, geo.sphere(1, 24, 12), col, 0, 0.62, -0.95, { scale: [0.88, 0.34, 0.46] });
  for (const x of [-0.82, 0.82]) { box(body, col, 0.09, 1.04, 0.09, x, 1.33, 0.82, { rot: [-0.2, 0, 0] }); box(body, col, 0.11, 1.04, 0.14, x, 1.33, -0.92, { rot: [0.14, 0, 0] }); }
  for (const x of [-0.42, 0.42]) box(body, 0x3a3f63, 0.6, 0.5, 0.16, x, 0.93, -0.62, { r: 0.08 });
  box(body, 0x2a2d45, 1.55, 0.14, 0.28, 0, 0.85, 0.8);
  for (const x of [-0.66, 0.66]) { ball(body, 0xfff3c0, 0.11, x, 0.64, 1.27, { scale: [1, 1, 0.5] }); ball(body, C.red, 0.09, x, 0.64, -1.28, { scale: [1, 1, 0.4] }); }
  for (const x of [-0.93, 0.93]) for (const z of [-0.82, 0.82]) cyl(body, col, 0.41, 0.41, 0.12, x * 0.985, 0.36, z, { rot: [0, 0, HP], seg: 18, scale: [1, 1, 1] });
  const face = screenPanel(0.62, 0.34, {}, { parent: body, pos: [0, 0.62, 1.41], px: 192 }); dyn(face.mesh);
  face.mesh.position.z = 1.415; box(body, 0x2a2d45, 0.7, 0.42, 0.12, 0, 0.62, 1.345, { r: 0.05 });
  if (taxi) { box(body, C.gold, 0.7, 0.24, 0.34, 0, 2.3, -0.08); for (const s of [1, -1]) dyn(screenPanel(0.56, 0.18, (c, w, h) => { c.fillStyle = '#ffd166'; c.fillRect(0, 0, w, h); fitText(c, 'taxi', w / 2, h * 0.55, w * 0.9, h * 0.9, '#1d1420'); }, { parent: body, pos: [0, 2.3, -0.08 + s * 0.172], rot: [0, s > 0 ? 0 : PI, 0], px: 128 }).mesh); }
  else ball(body, 0x63f5e1, 0.09, 0, 2.23, -0.08);
  if (!o.noGlass) {
    const gm = glassMat();
    if (!o.open) for (const s of [-1, 1]) pane(body, gm, 1.68, 0.94, s * 0.845, 1.33, -0.05, s * HP);
    pane(body, gm, 1.58, 1.0, 0, 1.33, 0.85, 0, -0.2); pane(body, gm, 1.58, 1.0, 0, 1.33, -0.93, 0, 0.14);
    if (!o.simple) for (const s of [-1, 1]) dyn(mesh(geo.plane(0.07, 0.7), toon(0xffffff, { transparent: true, opacity: 0.45, flat: 1 }), { parent: body, pos: [s * 0.62 - 0.05, 1.38, 0.87], rot: [-0.2, 0, -0.5], cast: false, order: 6 }));
  }
  const wheels = wheelSet(root, [-0.87, 0.87], [-0.82, 0.82], 0.32, o.simple);
  if (o.simple) for (const w of wheels) body.add(w);
  const seats = [seat(body, 0.42, 0.66, -0.15), seat(body, -0.42, 0.66, -0.15)];
  bake(body);
  return vehicle(root, body, wheels, 0.32, { seats, screen: face });
}
export const taxiPod = (o = {}) => pod({ color: C.gold, ...o, taxi: true });

function maskDecal(parent, w, y, z) {
  const ct = canvasTex(512, 150, (c, W, H) => {
    c.fillStyle = '#17131f'; c.beginPath(); c.moveTo(6, 30); c.quadraticCurveTo(W / 2, -10, W - 6, 30); c.quadraticCurveTo(W - 30, H + 10, W * 0.62, H - 30); c.quadraticCurveTo(W / 2, H * 0.55, W * 0.38, H - 30); c.quadraticCurveTo(30, H + 10, 6, 30); c.fill();
    for (const x of [0.27, 0.73]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(W * x, H * 0.48, 62, 34, 0, 0, PI * 2); c.fill(); c.fillStyle = '#17131f'; c.beginPath(); c.arc(W * x + (x < 0.5 ? 22 : -22), H * 0.52, 19, 0, PI * 2); c.fill(); }
  });
  return dyn(mesh(geo.plane(w, w * 150 / 512), toon(0xffffff, { map: ct.tex, transparent: true, rim: 0, shade: 0.4 }), { parent, pos: [0, y, z], cast: false, order: 4 }));
}
export function oldCar(o = {}) {
  const col = o.color ?? 0xb5764a, root = R(o), body = dyn(group({ parent: root }));
  box(body, col, 1.82, 0.54, 2.7, 0, 0.6, 0, { r: 0.08 });
  box(body, 0x8d97a8, 1.9, 0.14, 0.14, 0, 0.42, 1.39); box(body, 0x8d97a8, 1.9, 0.14, 0.14, 0, 0.42, -1.39, { rot: [0, 0, 0.05] });
  box(body, col, 1.66, 0.14, 1.6, 0, 1.87, -0.3, { r: 0.05 });
  for (const x of [-0.78, 0.78]) for (const [z, a] of [[0.5, -0.32], [-1.04, 0.1], [-0.3, 0]]) box(body, col, 0.1, 1.0, 0.1, x, 1.36, z, { rot: [a, 0, 0] });
  flatBox(body, 0x3a3a48, 1.0, 0.22, 0.03, 0, 0.66, 1.355);
  for (let i = -3; i <= 3; i++) flatBox(body, 0xc9ced8, 0.04, 0.2, 0.01, i * 0.13, 0.66, 1.375);
  for (const x of [-0.68, 0.68]) { box(body, 0xfff3c0, 0.28, 0.2, 0.05, x, 0.66, 1.35); box(body, C.red, 0.3, 0.16, 0.05, x, 0.7, -1.35); }
  for (const x of [-0.43, 0.43]) box(body, 0x6e4a5a, 0.62, 0.55, 0.16, x, 0.95, -0.72, { r: 0.08 });
  box(body, 0x3a3a48, 1.6, 0.14, 0.26, 0, 0.9, 0.5);
  P(body, geo.torus(0.22, 0.035, 8, 24), 0x1d1420, 0.42, 1.04, 0.32, { rot: [-0.35, 0, 0] }); box(body, 0x1d1420, 0.42, 0.045, 0.04, 0.42, 1.04, 0.32);
  // dents, scratch, mismatched door
  box(body, 0x8a93a8, 0.02, 0.38, 0.75, -0.912, 0.6, -0.15);
  for (const [z, y, s] of [[0.75, 0.66, 0.2], [-0.95, 0.56, 0.15]]) for (const x of [-1, 1]) ball(body, 0x7c4c34, s, x * 0.9, y, z * x, { scale: [0.12, 0.8, 1], cast: false });
  cyl(body, 0x3a3a48, 0.07, 0.07, 0.4, -0.55, 0.36, -1.45, { rot: [HP, 0, 0] });
  const exhaust = group({ parent: body, pos: [-0.55, 0.36, -1.68] });
  if (o.mask) maskDecal(body, 1.7, 0.72, 1.392);
  const gm = glassMat(); pane(body, gm, 1.55, 0.95, 0, 1.36, 0.49, 0, -0.32);
  const puffs = [];
  if (o.smoke !== false) for (let i = 0; i < 6; i++) puffs.push(dyn(mesh(geo.sphere(1, 12, 10), toon(0x9a94a8, { transparent: true, opacity: 0.5, rim: 0 }), { parent: root, cast: false })));
  const wheels = wheelSet(root, [-0.84, 0.84], [-0.85, 0.85], 0.32);
  const seats = [seat(body, 0.43, 0.68, -0.28), seat(body, -0.43, 0.68, -0.28)];
  bake(body);
  const v = vehicle(root, body, wheels, 0.32, { seats, exhaust, tick(t) {
    puffs.forEach((p, i) => { const u = (t * 0.9 + i / 6) % 1; p.position.set(-0.55 + noise1(u * 3, i) * 0.15, 0.36 + u * u * 0.9, -1.7 - u * 1.6); p.scale.setScalar(0.08 + u * 0.3); p.material.uniforms.uOpacity.value = 0.6 * (1 - u); });
  } });
  v.update(0, 0); return v;
}
function cabVehicle(o, len, paint) {
  const root = R(o), body = dyn(group({ parent: root })), col = o.color;
  box(body, 0x3a3a48, 1.8, 0.2, len, 0, 0.5, 0);
  const zf = len / 2;
  box(body, col, 1.9, 0.6, 1.2, 0, 0.82, zf - 0.6, { r: 0.18 }); box(body, col, 1.82, 0.18, 1.1, 0, 2.05, zf - 0.65, { r: 0.09 });
  for (const x of [-0.85, 0.85]) for (const z of [zf - 0.1, zf - 1.15]) box(body, col, 0.11, 1.0, 0.11, x, 1.58, z);
  for (const x of [-0.65, 0.65]) ball(body, 0xfff3c0, 0.12, x, 0.8, zf + 0.0, { scale: [1, 1, 0.4] });
  box(body, 0xfbf7ef, 1.94, 0.18, 0.18, 0, 0.5, zf);
  const gm = glassMat(); pane(body, gm, 1.65, 0.95, 0, 1.56, zf - 0.09); for (const s of [-1, 1]) pane(body, gm, 1.0, 0.95, s * 0.88, 1.56, zf - 0.62, s * HP);
  const seats = [seat(body, 0.42, 0.92, zf - 0.72), seat(body, -0.42, 0.92, zf - 0.72)];
  const extra = paint(body, -0.6, zf) || {};
  const wheels = wheelSet(root, [-0.88, 0.88], [zf - 0.65, -zf + 0.65], 0.38);
  bake(body);
  return vehicle(root, body, wheels, 0.38, { seats, ...extra });
}
function sideScreens(body, what, w, h, y, z, x) {
  return [1, -1].map((s) => { const p = screenPanel(w, h, what, { parent: body, pos: [s * x, y, z], rot: [0, s * HP, 0] }); dyn(p.mesh); return p; });
}
/** setBin(u): the side arm lifts a wheelie bin and tips it into the hopper */
export function garbageTruck(o = {}) {
  let arm, bin;
  const v = cabVehicle({ color: 0x3fae6a, ...o }, 3.8, (body) => {
    box(body, o.color ?? 0x3fae6a, 1.96, 1.5, 2.3, 0, 1.4, -0.7, { r: 0.35 });
    box(body, 0x2f8c55, 2.0, 0.14, 2.32, 0, 1.02, -0.7);
    const screens = sideScreens(body, {}, 1.2, 0.8, 1.65, -0.75, 0.99);
    arm = dyn(group({ parent: body, pos: [0.98, 0.8, -0.1] })); box(arm, C.gold, 0.16, 0.16, 0.4, 0.05, 0, 0);
    bin = group({ parent: arm, pos: [0.42, -0.25, 0] }); box(bin, 0x3d5afe, 0.52, 0.7, 0.52, 0, 0, 0); box(bin, 0x2a3fc0, 0.58, 0.1, 0.58, 0, 0.4, 0); box(arm, C.gold, 0.35, 0.1, 0.1, 0.2, -0.05, 0);
    bake(arm);
    return { screens };
  });
  v.setBin = (u) => { u = clamp(u); arm.position.y = 0.8 + smooth(u) * 1.6; arm.rotation.z = smooth(clamp(u * 2 - 1)) * 2.2; return v; };
  return v;
}
export function deliveryVan(o = {}) {
  return cabVehicle({ color: 0xfbf7ef, ...o }, 3.4, (body) => {
    box(body, o.color ?? 0xfbf7ef, 1.96, 1.65, 2.05, 0, 1.47, -0.65, { r: 0.22 });
    box(body, 0x63f5e1, 1.98, 0.14, 2.07, 0, 0.85, -0.65);
    return { screens: sideScreens(body, o.logo ?? {}, 1.3, 0.85, 1.6, -0.65, 0.99) };
  });
}
export function bus(o = {}) {
  return cabVehicle({ color: C.orange, ...o }, 4.6, (body) => {
    const c = o.color ?? C.orange;
    box(body, c, 1.9, 0.7, 3.4, 0, 0.9, -0.6, { r: 0.18 }); box(body, c, 1.9, 0.3, 3.4, 0, 2.1, -0.6, { r: 0.14 });
    for (let z = -2.25; z <= 1.1; z += 0.82) for (const x of [-0.9, 0.9]) box(body, c, 0.09, 0.75, 0.13, x, 1.6, z);
    const gm = glassMat(); for (const s of [-1, 1]) pane(body, gm, 3.35, 0.72, s * 0.93, 1.6, -0.6, s * HP);
  });
}

// ───────────── traffic flow ─────────────
const PODCOLS = [0x8ed1fc, 0xffd166, 0xff8a80, 0xb8e07a, 0xc9a7f5, 0xfbf7ef, 0x7fd8c4];
function faceAway(v, x, z, gap) {
  // push a car radially out of the bubble {x, z, r}
  const dx = x - gap.x, dz = z - gap.z, d = Math.hypot(dx, dz), far = gap.r * 1.8;
  if (d >= far) return [x, z, 0, 0];
  const nd = gap.r + d * (far - gap.r) / far, ux = d > 1e-4 ? dx / d : 0, uz = d > 1e-4 ? dz / d : 1;
  return [gap.x + ux * nd, gap.z + uz * nd, (nd - d) / gap.r, uz];
}
/** pods in perfectly even spacing along X. Lanes with z < 0 drive toward -X, z > 0 toward +X (oneWay: all +X) */
export function trafficFlow(o = {}) {
  const n = o.n ?? 16, lanes = o.lanes ?? 4, speed = o.speed ?? 6, seed = o.seed ?? 1, lw = o.laneW ?? 3, len = o.len ?? 44;
  const root = R(o), cars = [], per = Math.ceil(n / lanes);
  for (let i = 0; i < n; i++) {
    const lane = i % lanes, k = Math.floor(i / lanes), z = (lane - (lanes - 1) / 2) * lw, dir = o.oneWay || z >= 0 ? 1 : -1;
    const p = pod({ parent: root, color: pick(PODCOLS, seed * 17 + i), simple: true });
    cars.push({ pod: p, root: p.root, lane, z, dir, phase: k * len / per + (lane % 2) * len / per / 2 });
  }
  let gap = o.gap ?? null;
  const api = { root, cars,
    gapAround(x, z, r) { gap = r > 0 ? { x, z, r } : null; return api; },
    update(t, opts = {}) {
      const g = opts.gap !== undefined ? opts.gap : gap;
      cars.forEach((c, i) => {
        const raw = c.phase + speed * t * c.dir;
        let x = ((raw % len) + len) % len - len / 2, z = c.z, push = 0, side = 0;
        if (g) [x, z, push, side] = faceAway(c, x, z, g);
        c.root.position.set(x, 0, z); c.root.rotation.set(0, c.dir * HP, 0);
        c.pod.update(t + i * 0.37, speed);
        c.pod.body.rotation.z = -push * side * c.dir * 0.22;
      });
      return api;
    } };
  return api.update(0);
}

// ───────────── presets ─────────────
const SHOPS = ['bakery', 'café', 'books', 'toys', 'flowers', 'donuts'];
function row(parent, list, x0, z, o = {}) {
  let x = x0; const out = [];
  for (const b of list) { out.push(building({ parent, ...b, pos: [x + b.w / 2, 0, z + (b.dz ?? 0)] })); x += b.w + (o.gap ?? 0.18); }
  return out;
}
/** cheap layered skyline, centred on x = 0, front layer at z = 0 going back to -Z */
export function skylineBackdrop(o = {}) {
  const time = o.time ?? 'day', w = o.w ?? 70, seed = o.seed ?? 3, root = R(o), night = time === 'night', dusk = time === 'sunset';
  const pal = night ? [0x4a4a92, 0x3a3a7a, 0x55509a] : dusk ? [0xc9708e, 0x9b639f, 0xd98a80, 0x7f5a9c] : CANDY;
  const lit = night || dusk;
  const winCol = night ? 0x63f5e1 : dusk ? 0xffd88a : 0xf4fbff;
  const g = group({ parent: root });
  const win = [];
  for (let layer = 0; layer < (o.layers ?? 2); layer++) {
    let x = -w / 2;
    for (let i = 0; x < w / 2; i++) {
      const k = seed * 100 + layer * 37 + i, bw = 2.2 + hash(k) * 2.6, h = (o.h ?? 5) * (0.55 + hash(k + 1) * 0.9) + layer * 2.4, z = -layer * 5 - hash(k + 2);
      const c = pick(pal, k + 3);
      box(g, c, bw, h, 2, x + bw / 2, h / 2, z - 1, { r: 0.18, rim: 0, cast: false });
      if (hash(k + 4) > 0.6) P(g, geo.sphere(1, 16, 8), c, x + bw / 2, h, z - 1, { scale: [bw * 0.3, bw * 0.22, 0.8], cast: false, rim: 0 });
      else if (hash(k + 5) > 0.5) cyl(g, c, 0.07, 0.07, 1.2, x + bw * 0.7, h + 0.5, z - 1, { cast: false });
      for (let wy = 0.9; wy < h - 0.6; wy += 0.95) for (let wx = 0.45; wx < bw - 0.4; wx += 0.75)
        if (!lit || hash(k * 9 + wx * 31 + wy * 17) > 0.62) win.push([x + wx + 0.05, wy, z + 0.02]);
      x += bw + 0.25;
    }
  }
  bake(g);
  if (win.length) {
    const im = new THREE.InstancedMesh(geo.plane(0.36, 0.48), toon(winCol, { flat: lit ? 1 : 0.5, rim: 0 }), win.length), m = new THREE.Matrix4();
    win.forEach((p, i) => im.setMatrixAt(i, m.makeTranslation(...p))); root.add(im);
  }
  return root;
}
/** main street along X. near sidewalk z 1.5..-1.5, road -1.5..(-1.5-3*lanes), far sidewalk, buildings */
export function street(S, o = {}) {
  const time = o.time ?? 'day', smileys = o.smileys ?? true, future = clamp(o.future ?? 0), lanes = o.lanes ?? 2, L = o.length ?? 44;
  const sc = S.scene, rw = lanes * 3, roadZ = -1.5 - rw / 2, farZ = -1.5 - rw - 1.1, bz = farZ - 1.1, night = time === 'night';
  skyDome(S, { time, focus: [0, 0, roadZ], shadow: 15 });
  const sky = clouds({ parent: sc, n: 8, pos: [0, 17, -55], seed: 4, color: night ? 0x4a4f8c : time === 'sunset' ? 0xffc0a8 : 0xffffff });
  ground({ parent: sc, pos: [0, -0.05, 0], color: future > 0.5 ? 0x7fd070 : 0xa7d98a });
  const st = group({ parent: sc });
  roadPiece({ parent: st, len: L + 20, lanes, pos: [0, 0, roadZ] });
  sidewalk({ parent: st, len: L + 20, d: 3.4, pos: [0, 0, 0.2] });
  sidewalk({ parent: st, len: L + 20, d: 2.2, pos: [0, 0, farZ] });
  const cx = o.crossX ?? 4.5;
  crosswalk({ parent: st, pos: [cx, 0, roadZ], d: rw });
  const W = 0xfbf7ef, list = [
    { w: 3.6, floors: 3, color: CANDY[4], shop: true, sign: SHOPS[2] },
    { w: 4.2, floors: 2, color: CANDY[1], shop: true, sign: SHOPS[0], screen: true },
    { w: 3.4, floors: 4, color: CANDY[2], roof: future > 0.4 ? 'garden' : 'flat' },
    { w: 4.6, floors: 3, color: CANDY[0], shop: true, sign: SHOPS[1], screen: 'wall', rows: 1 },
    { w: 3.2, floors: 2, color: CANDY[6], roof: future > 0.4 ? 'garden' : 'pitched' },
    { w: 4.4, floors: 3, color: CANDY[5], screen: true },
    { w: 3.6, floors: 4, color: CANDY[3], shop: true, sign: SHOPS[4], trim: W, roof: future > 0.4 ? 'garden' : 'flat' },
    { w: 4.0, floors: 2, color: CANDY[7], roof: 'pitched', shop: true, sign: SHOPS[3] },
  ];
  const total = list.reduce((a, b) => a + b.w + 0.18, 0);
  const buildings = row(sc, list.map((b) => ({ ...b, on: night ? (smileys ? 0x63f5e1 : 0xffe39a) : 0xffe39a, off: night ? 0x39427a : 0x7fb6e8, lit: night ? (ix, iy) => hash(ix * 5 + iy * 11 + b.w * 3) > 0.55 ? 1 : 0 : undefined })), -total / 2, bz);
  const screens = buildings.map((b) => b.screen).filter(Boolean);
  if (!smileys) screens.forEach((s, i) => s.show(adDraw(i)));
  skylineBackdrop({ parent: sc, time, pos: [0, 0, bz - 12], w: 90, h: 7, layers: 1 });
  // far sidewalk furniture
  for (const x of [-13.5, -7, 0, 7.5, 13.5]) streetLamp({ parent: st, pos: [x, 0, farZ + 0.75], on: night || time === 'sunset' });
  for (const [x, k] of [[-10.2, 'round'], [-3.6, 'blossom'], [10.6, 'round']]) tree({ parent: st, kind: k, pos: [x, 0, farZ + 0.35], s: 0.9 });
  hydrant({ parent: st, pos: [2, 0, farZ + 0.6] }); mailbox({ parent: st, pos: [-1.8, 0, farZ + 0.5] });
  // near sidewalk furniture, kept off the walking line and the hero cameras
  for (const x of [-12, -4.5, 9, 16]) tree({ parent: st, pos: [x, 0, -1.0], s: 0.85, seed: x, kind: future > 0.5 && x % 2 ? 'blossom' : 'round' });
  bench({ parent: st, pos: [-7.6, 0, -0.95] }); trashCan({ parent: st, pos: [-6.4, 0, -1.0] }); streetLamp({ parent: st, pos: [2.2, 0, -1.15], on: night || time === 'sunset' });
  if (future > 0) {
    const nf = Math.round(future * 12);
    for (let i = 0; i < nf; i++) flowerBox({ parent: st, pos: [-15 + i * 2.7 + 0.8, 0, i % 2 ? -1.3 : farZ + 0.9], w: 1.4 });
    for (let i = 0; i < Math.round(future * 7); i++) tree({ parent: st, pos: [-15 + i * 5 + 1.6, 0, farZ - 0.2], kind: i % 2 ? 'blossom' : 'round', s: 0.8 });
  }
  bake(st);
  // traffic: parked cars thin out as future grows
  const parked = [], nPark = o.parked ?? Math.round(3 * (1 - future));
  for (let i = 0; i < nPark; i++) parked.push(pod({ parent: sc, color: PODCOLS[(i + 1) % PODCOLS.length], pos: [[-8.5, 10, -2.5][i], 0, -1.5 - rw + 0.95], rot: [0, HP, 0], simple: true }));
  const movers = [];
  for (let i = 0; i < (o.traffic ?? 3); i++) {
    const dir = i % 2 ? -1 : 1, p = pod({ parent: sc, color: PODCOLS[(i * 2 + 3) % PODCOLS.length] });
    p.root.rotation.y = dir * HP; movers.push({ p, dir, z: dir > 0 ? -3 : -1.5 - rw + 1.5, x0: -12 + i * 11 });
  }
  const update = (t) => {
    sky.update(t);
    for (const m of movers) { m.p.root.position.set(((m.x0 + m.dir * 4 * t + 2200) % 44) - 22, 0, m.z); m.p.update(t, 4); }
    return api;
  };
  const api = { buildings, screens, pods: movers.map((m) => m.p), parked, clouds: sky, update,
    anchors: { sidewalk: [-2.5, 0.02, 0.3], sidewalk2: [0, 0.02, 0.3], sidewalk3: [2.5, 0.02, 0.3], doorway: [buildings[3].root.position.x + 1.4, 0.02, bz + 0.7], crossing: [cx, 0.02, 0.2], road: [0, 0.01, -3], farSidewalk: [0, 0.02, farZ] },
    cams: { wide: { pos: [-1, 2.6, 11.5], target: [0, 2.6, bz], fov: 40 }, low: { pos: [-5.6, 1.05, 1.9], target: [3.5, 1.7, -4.5], fov: 40 }, high: { pos: [-14, 10, 11], target: [0, 1.0, -6], fov: 36 }, hero: { pos: [-2.5, 1.0, 4.8], target: [-2.3, 1.0, -1], fov: 34 } } };
  return update(0);
}

export function mangoStreet(S, o = {}) {
  const time = o.time ?? 'day', sc = S.scene, night = time === 'night';
  skyDome(S, { time, focus: [0, 0, 2], shadow: 11 });
  const sky = clouds({ parent: sc, n: 7, pos: [0, 16, -55], seed: 9, color: night ? 0x4a4f8c : time === 'sunset' || time === 'dawn' ? 0xffd0bc : 0xffffff });
  ground({ parent: sc, pos: [0, -0.02, 0], color: 0x8fd474 });
  const h = house({ parent: sc, pos: [-1.2, 0, 0] });
  const st = group({ parent: sc });
  for (let z = 1.8; z < 4.6; z += 0.7) box(st, 0xe6e0f0, 1.1, 0.06, 0.5, -1.2, 0.01, z, { rim: 0 });
  sidewalk({ parent: st, len: 40, d: 1.6, pos: [0, 0, 5.5] }); roadPiece({ parent: st, len: 40, lanes: 2, pos: [0, 0, 9.4] }); sidewalk({ parent: st, len: 40, d: 1.6, pos: [0, 0, 13.3] });
  fence({ parent: st, pos: [-4.1, 0, 4.4], len: 4.2 }); fence({ parent: st, pos: [2.3, 0, 4.4], len: 5.2 });
  mailbox({ parent: st, pos: [-0.15, 0, 4.4] });
  tree({ parent: st, pos: [3.6, 0, 1.2], s: 1.15, kind: 'blossom' }); tree({ parent: st, pos: [-5.6, 0, 0.6], s: 1.2 });
  for (const [x, z] of [[-3.6, 0.6], [1.3, 0.55], [2.0, 0.9], [-4.3, 1.1]]) bush({ parent: st, pos: [x, 0, z] });
  flowerBox({ parent: st, pos: [1.6, 0, 2.4], w: 1.3 }); flowerBox({ parent: st, pos: [-4.2, 0, 2.6], w: 1.3 });
  streetLamp({ parent: st, pos: [4.5, 0, 5.3], on: night });
  bake(st);
  // neighbours, then the city with its screens: behind the house and across the road
  const win = { on: night ? 0x63f5e1 : 0xffe39a, off: night ? 0x39427a : 0x7fb6e8, lit: night ? (ix, iy) => hash(ix * 3 + iy * 7) > 0.5 ? 1 : 0 : undefined };
  const behind = row(sc, [{ w: 3.6, floors: 2, color: CANDY[2], roof: 'pitched', ...win }, { w: 4.4, floors: 4, color: CANDY[4], screen: true, ...win }, { w: 3.2, floors: 2, color: CANDY[3], roof: 'pitched', ...win }, { w: 4.2, floors: 3, color: CANDY[0], screen: true, ...win }, { w: 3.4, floors: 2, color: CANDY[1], roof: 'pitched', ...win }], -12.5, -8, { gap: 1 });
  const across = group({ parent: sc, rot: [0, PI, 0] });
  const front = row(across, [{ w: 3.6, floors: 2, color: CANDY[7], roof: 'pitched', ...win }, { w: 4.4, floors: 2, color: CANDY[6], screen: true, ...win }, { w: 3.4, floors: 2, color: CANDY[5], roof: 'pitched', ...win }, { w: 4.2, floors: 3, color: CANDY[2], screen: true, ...win }, { w: 3.6, floors: 2, color: CANDY[4], roof: 'pitched', ...win }], -12, -15.5, { gap: 1 });
  skylineBackdrop({ parent: sc, time, pos: [0, 0, -20], w: 80, h: 8 });
  skylineBackdrop({ parent: sc, time, pos: [0, 0, 26], rot: [0, PI, 0], w: 80, h: 7, seed: 8, layers: 1 });
  const p = pod({ parent: sc, color: 0xff8a80 }); p.root.rotation.y = HP;
  const screens = [...behind, ...front].map((b) => b.screen).filter(Boolean);
  const update = (t) => { sky.update(t); p.root.position.set(((t * 3.5 + 25) % 36) - 18, 0, 10.9); p.update(t, 3.5); return api; };
  const api = { house: h, screens, pod: p, update,
    anchors: { porch: [-1.2, 0.24, 0.65], doorway: [-1.2, 0.24, 0.2], path: [-1.2, 0.02, 2.8], mailbox: [-0.15, 0, 4.4], sidewalk: [0.8, 0.02, 5.5] },
    cams: { wide: { pos: [1.6, 2.3, 10.5], target: [-0.6, 2.0, 0], fov: 38 }, door: { pos: [-0.3, 1.3, 4.6], target: [-1.2, 1.15, 0], fov: 34 }, out: { pos: [-0.72, 1.85, 0.25], target: [-0.5, 1.7, 9], fov: 48 }, reveal: { pos: [-4.2, 1.7, 3.6], target: [1.5, 2.0, -5], fov: 40 } } };
  return update(0);
}

export function highway(S, o = {}) {
  const lanes = o.lanes ?? 4, sc = S.scene, W = lanes * 3;
  skyDome(S, { time: o.time ?? 'day', focus: [0, 0, 0], shadow: 17 });
  ground({ parent: sc, pos: [0, -0.05, 0], color: 0x8fd474 });
  const st = group({ parent: sc });
  roadPiece({ parent: st, len: 80, lanes });
  box(st, 0xfbf7ef, 80, 0.3, 0.3, 0, 0.15, W / 2 + 0.3);
  for (const [w, x] of [[37, -21.5], [34, 23]]) box(st, 0xfbf7ef, w, 0.3, 0.3, x, 0.15, -W / 2 - 0.3); // gap where the ramp joins
  // on-ramp joining from the far side
  const a = 0.3, rl = 22, z0 = -W / 2 - 0.3;
  flatBox(st, ROAD, rl, 0.016, 3.4, -8, 0.001, z0 - Math.sin(a) * rl / 2 + 1.0, { rot: [0, -a, 0] });
  for (let i = 0; i < 46; i++) { const x = -34 + i * 1.5, far = i % 2 ? 1 : -1; tree({ parent: st, pos: [x + hash(i) * 0.8, 0, far * (W / 2 + 2.5 + hash(i + 5) * 3) - (far < 0 && x > -20 && x < 4 ? 6 : 0)], kind: hash(i + 2) > 0.5 ? 'pine' : 'round', s: 0.8 + hash(i + 3) * 0.4 }); }
  bake(st);
  skylineBackdrop({ parent: sc, pos: [0, 0, -W / 2 - 16], w: 90, h: 6 });
  const flow = trafficFlow({ parent: sc, n: o.n ?? 16, lanes, speed: o.speed ?? 6, len: 48 });
  return { flow, update: (t, opts) => flow.update(t, opts),
    anchors: { centre: [0, 0, 0], ramp: [-12, 0, z0 - 2.5], shoulder: [0, 0, W / 2 + 1.5] },
    cams: { wide: { pos: [-12, 13, 18], target: [0, 0, -0.5], fov: 38 }, top: { pos: [0, 34, 8], target: [0, 0, 0], fov: 36 }, low: { pos: [-15, 3.2, 8], target: [0, 0.8, -1], fov: 38 } } };
}

export function intersection(S, o = {}) {
  const sc = S.scene, SP = 10, OFF = 2.5, L = 50;  // OFF = SP/4 makes crossing pods pass half a spacing apart
  skyDome(S, { time: o.time ?? 'day', focus: [0, 0, 0], shadow: 18 });
  ground({ parent: sc, pos: [0, -0.05, 0], color: 0x8fd474 });
  const st = group({ parent: sc });
  roadPiece({ parent: st, len: 70, lanes: 2, laneW: 5 }); roadPiece({ parent: st, len: 70, lanes: 2, laneW: 5, rot: [0, HP, 0], pos: [0, 0.002, 0] });
  flatBox(st, ROAD, 10, 0.01, 10, 0, 0.012, 0);
  for (const x of [-6.2, 6.2]) { crosswalk({ parent: st, pos: [x, 0, 0], d: 10, w: 1.8 }); crosswalk({ parent: st, pos: [0, 0.002, x], rot: [0, HP, 0], d: 10, w: 1.8 }); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    for (const [w, d, x, z] of [[14, 1.8, 12, 5.9], [1.8, 12.2, 5.9, 12.9]]) box(st, 0xd9d4de, w, 0.12, d, sx * x, 0.0, sz * z, { rim: 0 });
    building({ parent: st, w: 4, d: 3, floors: sz < 0 ? 3 : 1, color: CANDY[(sx + 1) + (sz + 1) / 2 + 1], pos: [sx * 10.5, 0, sz < 0 ? -8 : 11.5], shop: sz < 0, sign: SHOPS[sx + 1] });
    tree({ parent: st, pos: [sx * 7.8, 0, sz * 7.6], s: 0.8 });
  }
  bake(st);
  skylineBackdrop({ parent: sc, pos: [0, 0, -20], w: 80, h: 6 });
  const lights = [];
  if (o.lights !== false) for (const [x, z] of [[-5.6, -5.6], [5.6, -5.6], [5.6, 5.6], [-5.6, 5.6]]) lights.push(trafficLight({ parent: sc, pos: [x, 0, z], scale: 0.9, state: 'off' }));
  const cars = [];
  const lanesDef = [['x', 1], ['x', -1], ['z', 1], ['z', -1]];
  lanesDef.forEach(([axis, dir], l) => {
    for (let k = 0; k < L / SP; k++) {
      const p = pod({ parent: sc, color: axis === 'x' ? [0x8ed1fc, 0x7fd8c4][k % 2] : [0xffd166, 0xff8a80][k % 2], simple: true });
      cars.push({ pod: p, axis, dir, k });
    }
  });
  const speed = o.speed ?? 5;
  const update = (t) => {
    cars.forEach((c, i) => {
      // equal phase on all four lanes: crossing cars are always half a spacing apart
      const u = ((((speed * t + c.k * SP) % L) + L) % L - L / 2) * c.dir;
      if (c.axis === 'x') { c.pod.root.position.set(u, 0, c.dir * OFF); c.pod.root.rotation.y = c.dir * HP; }
      else { c.pod.root.position.set(-c.dir * OFF, 0, u); c.pod.root.rotation.y = c.dir > 0 ? 0 : PI; }
      c.pod.update(t + i * 0.3, speed);
    });
  };
  update(0);
  return { cars, lights, update, anchors: { centre: [0, 0, 0], corner: [6, 0.06, 5.9], nearSidewalk: [-8, 0.06, 5.9] },
    cams: { wide: { pos: [15, 19, 21], target: [0, 0, 0], fov: 37 }, top: { pos: [0, 42, 5], target: [0, 0, 0], fov: 34 }, low: { pos: [10, 2.6, 13], target: [0, 0.8, -1], fov: 40 } } };
}

const SMILEY = ['...........', '...##.##...', '...##.##...', '...##.##...', '...........', '.#.......#.', '.##.....##.', '..#######..', '...........']; // top row first
/** true for windows that belong to a giant smiley on a cols x rows facade (designed for 11 x 9) */
export function smileyLit(ix, iy, cols = 11, rows = 9) {
  const x = Math.round(ix / (cols - 1) * 10), y = Math.round(iy / (rows - 1) * 8);
  return SMILEY[8 - y][x] === '#';
}
export function cityNight(S, o = {}) {
  const sc = S.scene, cols = o.cols ?? 11, rows = o.rows ?? 9, w = cols * 1.0 + 0.6, cw = (w - 0.3) / cols, FH = 1.0, H = rows * FH + 1.2;
  skyDome(S, { time: 'night', focus: [0, 4, 0], shadow: 12, sunDir: [0.6, 0.35, -1] });
  ground({ parent: sc, color: 0x3a3c6c });
  const st = group({ parent: sc });
  box(st, o.color ?? 0x7b6fb8, w + 0.7, H, 2.4, 0, H / 2, -1.2, { r: 0.3, rim: 0.2 });
  box(st, 0xa79ad8, w + 0.95, 0.26, 2.65, 0, H, -1.2); box(st, 0xa79ad8, w + 0.9, 0.3, 2.6, 0, 0.55, -1.2);
  const ww = 0.66, wh = 0.7, place = (ix, iy) => [-(w - 0.3) / 2 + (ix + 0.5) * cw, 1.15 + iy * FH, 0.035];
  for (let iy = 0; iy < rows; iy++) for (let ix = 0; ix < cols; ix++) { const [x, y] = place(ix, iy); box(st, 0xa79ad8, ww + 0.1, wh + 0.1, 0.06, x, y, -0.005, { cast: false }); box(st, 0xa79ad8, ww + 0.16, 0.07, 0.14, x, y - wh / 2 - 0.07, 0.04); }
  cyl(st, 0x5a5296, 0.6, 0.6, 1.1, -w * 0.3, H + 0.7, -1.4); P(st, geo.cone(0.68, 0.45, 16), 0x5a5296, -w * 0.3, H + 1.47, -1.4);
  sidewalk({ parent: st, len: 40, d: 3, pos: [0, 0, 2], color: 0x8f88b8 });
  for (const s of [-1, 1]) { streetLamp({ parent: st, pos: [s * (w / 2 + 1.1), 0, 1], on: true }); tree({ parent: st, pos: [s * (w / 2 + 2.4), 0, 0], s: 1.1 }); }
  const windows = windowGrid(st, cols, rows, ww, wh, place, { off: 0x252a55, on: 0x63f5e1, lit: o.lit });
  bake(st);
  skylineBackdrop({ parent: sc, time: 'night', pos: [0, 0, -9], w: 70, h: 5 });
  /** smiley windows in a shuffled, stable order: progress(u) lights the first u share */
  const order = [];
  for (let iy = 0; iy < rows; iy++) for (let ix = 0; ix < cols; ix++) if (smileyLit(ix, iy, cols, rows)) order.push([ix, iy, hash(ix * 13 + iy * 57)]);
  order.sort((a, b) => a[2] - b[2]);
  const rank = new Map(order.map(([ix, iy], i) => [iy * cols + ix, i]));
  return { windows, cols, rows, setLit: (fn) => windows.setLit(fn), order: order.map(([ix, iy]) => [ix, iy]),
    smiley(u) { const n = clamp(u) * order.length; windows.setLit((ix, iy) => rank.has(iy * cols + ix) ? clamp(n - rank.get(iy * cols + ix)) : 0); },
    anchors: { sidewalk: [0, 0.02, 2.4], roof: [0, H + 0.13, -0.5], centre: [0, 1.15 + (rows - 1) * FH / 2, 0.1] },
    cams: { wide: { pos: [0, 5.2, 19], target: [0, 4.6, 0], fov: 34 }, low: { pos: [-6, 1.2, 12], target: [0, 4.8, 0], fov: 46 }, close: { pos: [-2, 4.2, 5], target: [-2, 4.2, 0], fov: 32 } } };
}

export function parkingLot(S, o = {}) {
  const sc = S.scene, time = o.time ?? 'day';
  skyDome(S, { time, focus: [0, 0, 0], shadow: 12 });
  const sky = clouds({ parent: sc, n: 6, pos: [0, 16, -55], seed: 2 });
  ground({ parent: sc, pos: [0, -0.06, 0], color: 0xbcb8c8 });
  const asphalt = mesh(geo.plane(18, 12), toon(0x6c7088, { rim: 0 }), { parent: sc, rot: [-HP, 0, 0], pos: [0, -0.02, 0], cast: false });
  const st = group({ parent: sc });
  for (const [w, d, x, z] of [[18.6, 0.3, 0, -6.1], [18.6, 0.3, 0, 6.1], [0.3, 12, -9.15, 0], [0.3, 12, 9.15, 0]]) box(st, 0xfbf7ef, w, 0.16, d, x, 0.03, z, { rim: 0 });
  bake(st);
  skylineBackdrop({ parent: sc, pos: [0, 0, -13], w: 70, h: 5 });
  const lines = group({ parent: sc });
  for (const z of [-3.6, 3.6]) for (let x = -7.5; x <= 7.5; x += 2.5) flatBox(lines, 0xffffff, 0.12, 0.004, 3.4, x, 0.001, z);
  bake(lines);
  const cars = [];
  [[-6.25, -3.6], [-1.25, -3.6], [3.75, -3.6], [6.25, -3.6], [-3.75, 3.6], [6.25, 3.6], [1.25, 3.6]].forEach(([x, z], i) => {
    const c = oldCar({ parent: sc, pos: [x, 0, z], rot: [0, z < 0 ? 0 : PI, 0], color: [0x9aa0b0, 0xb5764a, 0x7a86a0, 0xa8a080][i % 4], smoke: false }); cars.push(c);
  });
  const paths = group({ parent: sc });
  for (let i = 0; i < 26; i++) { const x = -8.5 + i * 0.68; cyl(paths, 0xf0dcb0, 0.75, 0.75, 0.012, x, 0.002 + i * 0.0002, Math.sin(x * 0.55) * 1.2, { cast: false, rim: 0 }); }
  bake(paths);
  const rise = [];
  const up = (make, x, z, d) => { const g = group({ parent: sc, pos: [x, 0, z] }); make(g); rise.push({ g, d }); };
  [[-7, -3.8, 'round'], [-3.5, -4.4, 'blossom'], [0.5, -3.6, 'round'], [4.4, -4.2, 'pine'], [7.4, -2.8, 'round'], [-7.2, 3.4, 'blossom'], [7.3, 3.6, 'round']].forEach(([x, z, k], i) => up((g) => tree({ parent: g, kind: k, s: 1.15 }), x, z, i * 0.05));
  up((g) => bench({ parent: g }), -2, -2, 0.2); up((g) => bench({ parent: g }), 3.2, -2.2, 0.3);
  up((g) => fountain({ parent: g, scale: 0.8 }), 2.4, 3, 0.25);
  for (let i = 0; i < 16; i++) up((g) => (i % 2 ? bush({ parent: g }) : flowerBox({ parent: g })), -8 + hash(i) * 16, (i % 4 < 2 ? -1 : 1) * (2.4 + hash(i + 8) * 3), hash(i + 3) * 0.35);
  const sign = roadSign({ parent: sc, pos: [-5, 0, 2], kind: 'parking', scale: 1.15 });
  const wide = roadSign({ parent: sc, pos: [-5, 0, 2], kind: 'info', text: 'PARK', scale: 1.15 });
  const grass = new THREE.Color(0x7ed068), grey = new THREE.Color(0x6c7088);
  const api = { sign, cars, clouds: sky,
    /** 0 = grey car park, 1 = green park */
    setPark(p) {
      p = clamp(p);
      asphalt.material.color.copy(grey).lerp(grass, smooth(p * 1.3));
      lines.scale.set(1, 1, 1); lines.visible = p < 0.35;
      cars.forEach((c, i) => { const k = 1 - smooth((p - i * 0.04) * 3.5); c.root.scale.setScalar(Math.max(0.001, k)); c.root.position.y = (1 - k) * 1.5; c.root.visible = k > 0.01; });
      paths.visible = p > 0.3; paths.position.y = -0.03 * (1 - smooth((p - 0.3) * 4));
      for (const r of rise) { const k = clamp((p - 0.3 - r.d) / 0.35), e = k <= 0 ? 0 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; r.g.visible = k > 0; r.g.scale.setScalar(Math.max(0.001, e)); }
      sign.root.visible = p < 0.6; wide.root.visible = p >= 0.6;
      return api;
    },
    update(t) { sky.update(t); return api; },
    anchors: { sign: [-5, 0, 2], centre: [0, 0, 0.5], bench: [-2, 0, -2], kid: [0, 0, 1.5] },
    cams: { wide: { pos: [-3, 8, 15], target: [0, 0.6, -1], fov: 38 }, sign: { pos: [-4, 1.6, 7.5], target: [-4.2, 1.6, 0], fov: 34 }, top: { pos: [0, 24, 9], target: [0, 0, 0], fov: 36 } } };
  return api.setPark(o.park ?? 0);
}

export function rooftop(S, o = {}) {
  const sc = S.scene, time = o.time ?? 'sunset', night = time === 'night';
  skyDome(S, { time, focus: [0, 0, 0], shadow: 7, sunDir: time === 'sunset' ? [-0.28, 0.045, -1] : undefined, lightDir: time === 'sunset' ? [-0.72, 0.42, 0.42] : undefined });
  const sky = clouds({ parent: sc, n: 8, pos: [0, 9, -70], area: [110, 9, 14], seed: 6, color: night ? 0x454a86 : 0xff9e8a });
  const BY = -13;
  ground({ parent: sc, pos: [0, BY, 0], color: night ? 0x33366a : 0x9a6a92 });
  const st = group({ parent: sc });
  // the roof we stand on: top at y = 0
  box(st, 0xc9758a, 9.4, 13, 6.4, 0, -6.55, 0.4, { r: 0.2, rim: 0 });
  box(st, 0xd9a07a, 9.2, 0.1, 6.2, 0, -0.05, 0.4, { rim: 0, r: 0.02 });
  for (let x = -4.2; x < 4.4; x += 0.7) flatBox(st, 0xc48a68, 0.035, 0.004, 6.1, x, 0.002, 0.4);
  box(st, 0xf2c1a8, 9.5, 0.5, 0.32, 0, 0.25, -2.7); box(st, 0xfbe0c8, 9.7, 0.1, 0.46, 0, 0.54, -2.7);
  for (const s of [-1, 1]) { box(st, 0xf2c1a8, 0.32, 0.5, 6.2, s * 4.6, 0.25, 0.4); box(st, 0xfbe0c8, 0.46, 0.1, 6.3, s * 4.6, 0.54, 0.4); }
  const chairs = [], cols = [0xff8a6a, 0x6fc7e8];
  [-1, 1].forEach((s, i) => {
    const c = group({ parent: st, pos: [s * 0.95, 0, -0.3], rot: [0, -s * 0.22, 0] }), col = cols[i];
    box(c, col, 0.86, 0.07, 0.72, 0, 0.3, 0.02); box(c, col, 0.82, 0.95, 0.07, 0, 0.72, -0.48, { rot: [-0.42, 0, 0] });
    for (const x of [-0.45, 0.45]) { box(c, 0xdba56f, 0.09, 0.08, 1.0, x, 0.52, -0.05); box(c, 0xdba56f, 0.08, 0.52, 0.08, x, 0.26, 0.38); box(c, 0xdba56f, 0.08, 0.75, 0.08, x, 0.36, -0.35, { rot: [-0.42, 0, 0] }); }
    chairs.push(c);
  });
  cyl(st, 0xfbf7ef, 0.32, 0.32, 0.05, 0, 0.52, 0.1, { seg: 24 }); cyl(st, 0x84512f, 0.05, 0.05, 0.5, 0, 0.26, 0.1); cyl(st, 0x84512f, 0.22, 0.24, 0.05, 0, 0.03, 0.1);
  for (const x of [-0.12, 0.13]) { cyl(st, 0xffd94f, 0.085, 0.07, 0.19, x, 0.645, 0.1); cyl(st, 0xff6f61, 0.012, 0.012, 0.2, x + 0.03, 0.76, 0.1, { rot: [0, 0, -0.3] }); }
  for (const [x, z, s] of [[-3.8, -1.9, 1.2], [3.9, -1.8, 1.0], [-3.9, 1.6, 0.9]]) { cyl(st, 0xc9654a, 0.32 * s, 0.24 * s, 0.45 * s, x, 0.22 * s, z); bush({ parent: st, pos: [x, 0.42 * s, z], s: s * 0.95 }); }
  for (const s of [-1, 1]) cyl(st, 0x6a4a5a, 0.05, 0.06, 2.5, s * 4.0, 1.25, -2.45);
  // string lights: two swags
  const bulbs = [];
  for (let k = 0; k < 2; k++) {
    const x0 = -4 + k * 4, pts = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(V3(x0 + u * 4, 2.45 - 1.6 * u * (1 - u), -2.45)); }
    P(st, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 5), 0x4a3a50, 0, 0, 0, { cast: false });
    for (let i = 1; i < 12; i += 1.5) { const u = i / 12; bulbs.push([x0 + u * 4, 2.37 - 1.6 * u * (1 - u), -2.45]); }
  }
  bake(st);
  const bulbMat = toon(0xfff0b8, { flat: 1, rim: 0 });
  const glows = bulbs.map((p) => { mesh(geo.sphere(0.07, 10, 8), bulbMat, { parent: sc, pos: p, cast: false }); return glow(0xffb84a, 0.55, 0.65, { parent: sc, pos: p }); });
  // the city below
  const city = group({ parent: sc }), winPos = [];
  const pal = night ? [0x4a4a92, 0x3f3f80] : [0xe58a86, 0xc97aa4, 0xf0a878, 0x9d74ae, 0xe9b98a];
  for (let i = 0; i < 70; i++) {
    const rowI = i % 4, x = -34 + (Math.floor(i / 4) * 4.2) + (rowI % 2) * 2 + hash(i) * 1.2, z = -9 - rowI * 6 - hash(i + 3) * 2, w = 2 + hash(i + 1) * 1.8, h = 6 + hash(i + 2) * 6 + rowI * 0.5;
    if (rowI === 1 && i % 8 === 1) continue; // street gap
    const c = pick(pal, i + 7);
    box(city, c, w, h, 2.2, x, BY + h / 2, z, { r: 0.2, rim: 0, cast: false });
    box(city, 0xf6cdb0, w + 0.1, 0.16, 2.3, x, BY + h, z, { rim: 0, cast: false });
    for (let wy = h - 0.8; wy > 1; wy -= 0.95) for (let wx = -w / 2 + 0.4; wx < w / 2 - 0.25; wx += 0.6) if (hash(i * 11 + wx * 29 + wy * 7) > 0.45) winPos.push([x + wx, BY + wy, z + 1.12]);
  }
  bake(city);
  const im = new THREE.InstancedMesh(geo.plane(0.3, 0.45), toon(night ? 0x63f5e1 : 0xffe08a, { flat: 1, rim: 0 }), winPos.length), m = new THREE.Matrix4();
  winPos.forEach((p, i) => im.setMatrixAt(i, m.makeTranslation(...p))); sc.add(im);
  skylineBackdrop({ parent: sc, time: night ? 'night' : 'sunset', pos: [0, BY, -38], w: 110, h: 9, layers: 2 });
  const tower = billboard({ parent: sc, pos: [7.5, -3.6, -13], w: 3, h: 1.9, legs: 0 });
  box(city, 0xc97aa4, 3.6, 9.4, 1.6, 7.5, BY + 4.7, -14, { rim: 0, cast: false }); bake(city);
  const pods = [];
  for (let i = 0; i < 7; i++) pods.push(pod({ parent: sc, color: PODCOLS[i % 7], simple: true, scale: 0.9 }));
  const update = (t) => {
    sky.update(t);
    pods.forEach((p, i) => { const dir = i % 2 ? -1 : 1; p.root.position.set(((i * 6.5 + dir * 2.4 * t + 440) % 44) - 22, BY + 6.6 + (dir > 0 ? 0 : 0.01), dir > 0 ? -11.6 : -13.4 - 8); p.root.rotation.y = dir * HP; p.update(t, 2.4); });
    glows.forEach((g, i) => { g.material.opacity = 0.6 + 0.12 * noise1(t * 1.5, i); });
    return api;
  };
  // an elevated skyway so the gliding pods read clearly
  for (const [y, z] of [[6.45, -11.6], [6.45, -21.4]]) { const sw = group({ parent: sc }); box(sw, 0xfbd8c0, 60, 0.22, 2.2, 0, BY + y, z, { rim: 0, cast: false }); bake(sw); }
  const api = { chairs, pods, billboard: tower, clouds: sky, update,
    anchors: { sitA: [-0.95, 0.33, -0.32], sitB: [0.95, 0.33, -0.32], table: [0, 0.55, 0.1], wall: [2.6, 0.59, -2.7], floor: [0.2, 0, 1.0] },
    yaw: { sitA: 0.22, sitB: -0.22 },
    cams: { wide: { pos: [0, 1.75, 6.4], target: [0, 0.75, -2], fov: 40 }, two: { pos: [0.5, 1.25, 4.2], target: [0, 0.85, -0.5], fov: 36 }, back: { pos: [2.4, 2.7, 4.6], target: [-1.2, -0.4, -6], fov: 42 }, reveal: { pos: [-3.4, 1.6, 4.0], target: [1.0, 0.6, -3], fov: 42 } } };
  return update(0);
}

function brickTex(base = '#b25a4a') {
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#7a4550'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { c.fillStyle = hash(y * 9 + x) > 0.7 ? '#c06a54' : base; c.beginPath(); c.roundRect(x * 64 + (y % 2) * 32 + 3, y * 32 + 3, 58, 26, 5); c.fill(); }
  }, { repeat: true });
}
export function alley(S) {
  const sc = S.scene;
  S.stage.look({ skyTop: 0x0e0f2a, skyBottom: 0x2c2a5c, fogCol: 0x23224a, fogNear: 14, fogFar: 40, lightCol: 0xb9b4ee, shadeCol: 0x554c96, skyCol: 0xb0b4ff, groundCol: 0x6a5c90, rimCol: 0xffc070, rim: 0.45 });
  S.stage.light([0.35, 0.8, 0.5], [0, 0.5, 0], 6);
  const bt = brickTex();
  const wall = (w, h, x, y, z, ry, tint) => mesh(geo.plane(w, h), toon(tint, { map: bt.tex, uvScale: [w / 2, h / 2], rim: 0 }), { parent: sc, pos: [x, y, z], rot: [0, ry, 0], cast: false });
  wall(8, 7, 0, 3.5, -1.6, 0, 0xc8b8d8); wall(8, 7, -3.4, 3.5, 2.4, HP, 0x9d90bc); wall(8, 7, 3.4, 3.5, 2.4, -HP, 0x9d90bc);
  mesh(geo.plane(8, 12), toon(0x55506f, { rim: 0 }), { parent: sc, rot: [-HP, 0, 0], cast: false });
  const st = group({ parent: sc });
  // back door
  box(st, 0x3a3a48, 1.3, 2.2, 0.1, -0.9, 1.1, -1.57); box(st, 0x4f7a78, 1.06, 2.0, 0.08, -0.9, 1.02, -1.52, { r: 0.02 });
  box(st, 0xc9ced8, 0.3, 0.06, 0.08, -0.56, 1.0, -1.45); box(st, 0x8d97a8, 1.4, 0.12, 0.4, -0.9, 0.06, -1.4);
  signBoard(st, 'GYM', 0.95, 0.42, -0.9, 2.55, -1.52, '#ffd166', '#1d1420');
  // dumpster
  box(st, 0x3f8a64, 1.7, 0.95, 0.95, 1.6, 0.62, -0.95); box(st, 0x2f6e50, 1.8, 0.12, 1.05, 1.6, 1.16, -0.95, { rot: [-0.06, 0, 0] });
  for (const x of [0.95, 2.25]) cyl(st, 0x1d1420, 0.13, 0.13, 0.12, x, 0.13, -0.55, { rot: [0, 0, HP] });
  for (const x of [1.2, 2.0]) box(st, 0x2f6e50, 0.5, 0.06, 0.03, x, 0.75, -0.46);
  trashCan({ parent: st, pos: [-2.6, 0, -0.9], color: 0x77809a });
  ball(st, 0x2f2c48, 0.3, 2.9, 0.26, -0.3); ball(st, 0x2f2c48, 0.24, 2.7, 0.2, 0.3); box(st, 0xb08860, 0.55, 0.45, 0.5, -2.7, 0.22, 0.1, { rot: [0, 0.4, 0] });
  cyl(st, 0x3a3a48, 0.07, 0.07, 6, -2.9, 3, -1.45); cyl(st, 0x3a3a48, 0.07, 0.07, 6, 3.0, 3, -1.45);
  // lamp over the door
  box(st, 0x2a2d45, 0.08, 0.08, 0.55, 0.2, 3.05, -1.35); P(st, geo.cone(0.3, 0.24, 18), 0x2a2d45, 0.2, 3.0, -1.05);
  bake(st);
  mesh(geo.sphere(0.11, 14, 10), toon(0xfff0c0, { flat: 1 }), { parent: sc, pos: [0.2, 2.86, -1.05], cast: false });
  glow(0xffc866, 1.4, 0.8, { parent: sc, pos: [0.2, 2.82, -0.95] });
  const pool = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 20, 128, 128, 126); g.addColorStop(0, 'rgba(255,214,130,0.55)'); g.addColorStop(0.75, 'rgba(255,196,110,0.3)'); g.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const pm = () => toon(0xffffff, { map: pool.tex, transparent: true, flat: 1, rim: 0 });
  mesh(geo.plane(3.4, 2.8), pm(), { parent: sc, rot: [-HP, 0, 0], pos: [0.2, 0.012, -0.2] });
  mesh(geo.plane(2.6, 3.4), pm(), { parent: sc, pos: [0.2, 1.6, -1.585] });
  return { anchors: { dealer: [0.5, 0, -0.4], buyer: [-0.65, 0, 0.35], door: [-0.9, 0.12, -1.25], dumpster: [1.6, 1.22, -0.95] },
    cams: { wide: { pos: [0, 1.5, 5.6], target: [0, 1.3, -0.8], fov: 38 }, two: { pos: [-0.2, 1.2, 4.5], target: [0, 0.95, -0.4], fov: 34 }, peek: { pos: [-2.4, 1.3, 3.8], target: [0.5, 1.0, -0.8], fov: 36 } } };
}

export function townSquare(S, o = {}) {
  const sc = S.scene, time = o.time ?? 'day', banner = o.banner ?? 'bye monday!';
  skyDome(S, { time, focus: [0, 0, -1], shadow: 10 });
  const sky = clouds({ parent: sc, n: 7, pos: [0, 16, -55], seed: 12 });
  ground({ parent: sc, pos: [0, -0.04, 0], color: 0xe9cfae });
  const st = group({ parent: sc });
  for (let r = 2; r < 9; r += 1.2) P(st, geo.torus(r, 0.04, 4, 72), 0xd4b491, 0, -0.025, -2, { rot: [HP, 0, 0], cast: false, rim: 0 });
  for (const s of [-1, 1]) { tree({ parent: st, pos: [s * 6.2, 0, -2], kind: 'blossom', s: 1.1 }); bench({ parent: st, pos: [s * 4.6, 0, -2.6], rot: [0, -s * 0.5, 0] }); streetLamp({ parent: st, pos: [s * 4.2, 0, -4.4] }); }
  // bunting
  const tri = new THREE.ConeGeometry(0.17, 0.36, 3);
  for (const [y, z, sag, k] of [[3.9, -4.4, 0.7, 0], [4.5, -1.5, 0.9, 3]]) {
    const pts = [];
    for (let i = 0; i <= 28; i++) { const u = i / 28, p = V3(-6 + 12 * u, y - 4 * sag * u * (1 - u), z); pts.push(p); if (i > 0 && i < 28) P(st, tri, CANDY[(i + k) % 8], p.x, p.y - 0.2, z, { rot: [PI, 0, 0], scale: [1, 1, 0.3] }); }
    P(st, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.015, 5), 0x6a5a70, 0, 0, 0, { cast: false });
  }
  for (const s of [-1, 1]) cyl(st, 0x84512f, 0.08, 0.1, 4.6, s * 6, 2.3, -1.5);
  signBoard(st, banner, 3.6, 0.75, 0, 3.0, -4.3, '#ff6f61', '#ffffff');
  for (const s of [-1, 1]) cyl(st, 0x84512f, 0.06, 0.06, 3.3, s * 1.95, 1.65, -4.36);
  bake(st);
  const f = fountain({ parent: sc, pos: [0, 0, -2.6] });
  row(sc, [{ w: 3.8, floors: 3, color: CANDY[2], shop: true, sign: 'café' }, { w: 3.2, floors: 2, color: CANDY[1], roof: 'pitched' }, { w: 4.4, floors: 3, color: CANDY[4], screen: true }, { w: 3.4, floors: 2, color: CANDY[0], roof: 'pitched', shop: true, sign: 'bakery' }, { w: 3.8, floors: 3, color: CANDY[6] }], -9.8, -7.5);
  skylineBackdrop({ parent: sc, time, pos: [0, 0, -17], w: 70, h: 7, layers: 1 });
  const colors = [0xff6f61, 0xffd166, 0x63f5e1, 0x9b5de5, 0xffffff];
  const bit = geo.box(0.07, 0.1, 0.012), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = V3(1, 1, 1);
  const confs = colors.map((c, k) => { const im = new THREE.InstancedMesh(bit, toon(c, { flat: 0.6 }), 44); im.visible = o.confetti !== false; sc.add(im); return im; });
  const update = (t) => {
    sky.update(t); f.update(t);
    confs.forEach((im, k) => {
      for (let i = 0; i < 44; i++) {
        const n = k * 44 + i, y = 4.8 - ((t * (0.5 + hash(n) * 0.4) + hash(n + 1) * 4.8) % 4.8);
        q.setFromEuler(e.set(t * 3 + n, t * 2 + n * 2, n));
        im.setMatrixAt(i, m.compose(V3(-5.5 + hash(n + 2) * 11 + Math.sin(t * 2 + n) * 0.15, y, -4 + hash(n + 3) * 6), q, one));
      }
      im.instanceMatrix.needsUpdate = true;
    });
    return api;
  };
  const crowd = [[-3.0, -0.6], [-2.0, 0.4], [-1.1, -0.5], [-0.35, 0.7], [0.55, -0.45], [1.3, 0.5], [2.2, -0.6], [3.1, 0.3]].map(([x, z]) => [x, 0, z]);
  const api = { fountain: f, update, anchors: { crowd, hero: [-0.35, 0, 0.7], fountain: [0, 0.45, -2.6], banner: [0, 3.0, -4.3] },
    cams: { wide: { pos: [0, 2.8, 10], target: [0, 1.6, -2.5], fov: 40 }, high: { pos: [-7, 6.5, 8], target: [0, 0.8, -2], fov: 38 }, low: { pos: [2.5, 0.9, 5], target: [-0.4, 1.6, -2], fov: 40 } } };
  return update(0);
}
