// Interior sets for homes and workplaces + the furniture kit they are made of. API: docs/api/rooms.md
import { THREE, mesh, geo, toon, group, canvasTex, glow, hash, clamp, bump, V3 } from './core.js';
import { drawAIFace, FONT } from './overlay.js';
import { C, css } from './palette.js';

const PI = Math.PI;
const HIP = 0.36; // hero.js hip height (for sitAt)

// ───────────────────────── internal helpers ─────────────────────────
/** apply parent/pos/rot/scale */
function place(g, o = {}) {
  if (o.pos) g.position.set(...o.pos);
  if (o.rot) g.rotation.set(...o.rot);
  if (o.scale !== undefined) { if (Array.isArray(o.scale)) g.scale.set(...o.scale); else g.scale.setScalar(o.scale); }
  if (o.parent) o.parent.add(g);
  return g;
}
/** per-builder material cache */
function kit() {
  const m = new Map();
  return (col, o) => { const k = col + (o ? JSON.stringify(o) : ''); if (!m.has(k)) m.set(k, toon(col, o)); return m.get(k); };
}
const rb = (g, mat, w, h, d, x, y, z, r = 0.03, o = {}) => mesh(geo.rbox(w, h, d, r), mat, { parent: g, pos: [x, y, z], ...o });
const cy = (g, mat, rt, rbot, h, x, y, z, o = {}) => mesh(geo.cyl(rt, rbot, h, 20), mat, { parent: g, pos: [x, y, z], ...o });
const sp = (g, mat, r, x, y, z, o = {}) => mesh(geo.sphere(r, 16, 12), mat, { parent: g, pos: [x, y, z], ...o });
/** flat textured plane (sign, decal, screen) */
function card(g, w, h, draw, o = {}) {
  const res = o.res || 320;
  const cw = w >= h ? res : Math.round(res * w / h), ch = w >= h ? Math.round(res * h / w) : res;
  const ct = canvasTex(cw, ch, draw, { dynamic: o.dynamic, repeat: o.repeat });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: ct.tex, flat: o.flat ?? 0, shade: o.shade ?? 0.5, rim: 0, transparent: o.transparent, uvScale: o.uvScale }), { parent: g, pos: o.pos, rot: o.rot, cast: false });
  return { ct, m };
}
function text(c, str, x, y, size, color, maxW) {
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle';
  const lines = String(str).split('\n');
  let fs = size; c.font = `900 ${fs}px ${FONT}`;
  if (maxW) { const wid = Math.max(...lines.map((l) => c.measureText(l).width)); if (wid > maxW) { fs *= maxW / wid; c.font = `900 ${fs}px ${FONT}`; } }
  lines.forEach((l, i) => c.fillText(l, x, y + (i - (lines.length - 1) / 2) * fs * 1.12));
}

/** Put a Hero on a seat anchor ({pos:[x,seatY,z], yaw} or [x,seatY,z]). Call before hero.apply(). */
export function sitAt(hero, seat, o = {}) {
  const a = seat.pos || seat, p = hero.p;
  p.x = a[0]; p.z = a[2]; p.y = a[1] - HIP + 0.03; p.yaw = o.yaw ?? seat.yaw ?? 0;
  const fy = Math.max(-p.y, -0.2);
  p.footL = [0.13, fy, o.reach ?? 0.3]; p.footR = [-0.13, fy, o.reach ?? 0.3];
  return hero;
}

const _merged = new Map();
/** merge cached geometries into one (fewer draw calls). parts() → [[geometry, pos, rot?]] */
function merged(key, parts) {
  if (!_merged.has(key)) {
    const P = [], N = [], U = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (const [src, pos, rot] of parts()) {
      const g = src.index ? src.toNonIndexed() : src.clone();
      g.applyMatrix4(m.compose(V3(...pos), q.setFromEuler(e.set(...(rot || [0, 0, 0]))), V3(1, 1, 1)));
      P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); out.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    _merged.set(key, out);
  }
  return _merged.get(key);
}

// ───────────────────────── screens ─────────────────────────
/**
 * Dynamic screen, front face at local z=0. → {g, m, gl, tex, cw, ch, draw(fn), face(t, opts)}
 * draw(fn(ctx,w,h)) clears to navy first; face(t,{text,color,size,glow,wink}) = the mint smiley.
 */
export function screen(parent, w, h, o = {}) {
  const res = o.res || 320, cw = res, ch = Math.max(16, Math.round(res * h / w));
  const ct = canvasTex(cw, ch, null, { dynamic: true });
  const g = group({ parent, pos: o.pos, rot: o.rot });
  if (o.bezel !== false) mesh(geo.rbox(w + (o.pad ?? 0.05), h + (o.pad ?? 0.05), 0.04, 0.02), toon(o.frame ?? C.panel), { parent: g, pos: [0, 0, -0.022], cast: o.cast });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: ct.tex, flat: 1, rim: 0 }), { parent: g, cast: false });
  const gl = glow(C.mint, Math.max(w, h) * 2.2, 0, { parent: g, pos: [0, 0, 0.05] });
  const api = { g, m, gl, tex: ct.tex, cw, ch };
  api.draw = (fn) => ct.redraw((c, W2, H2) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, W2, H2); if (fn) fn(c, W2, H2); });
  api.face = (t = 0, f = {}) => {
    api.draw((c, W2, H2) => {
      const s = Math.min(H2, W2 * 0.8) * (f.size || (f.text ? 0.5 : 0.62)), k = Math.floor(t / 2.6), tb = k * 2.6 + 0.9 + hash(k) * 1.2;
      drawAIFace(c, f.text ? W2 * 0.25 : W2 / 2, H2 / 2, s, { blink: bump(t, tb, 0.16), wink: f.wink || 0, color: f.color });
      if (f.text) { c.shadowColor = 'transparent'; const x = W2 * 0.72; text(c, f.text, x, H2 / 2, H2 * 0.22, f.color || css(C.mint), W2 * 0.48); }
    });
    gl.material.opacity = f.glow ?? 0.18;
  };
  api.face(0, { glow: o.glow ?? 0.12 });
  return api;
}

// ───────────────────────── furniture kit ─────────────────────────
export function sofa(o = {}) {
  const w = o.w ?? 1.9, col = o.color ?? 0xd9663f, M = kit(), g = group();
  const dark = new THREE.Color(col).multiplyScalar(0.84).getHex();
  rb(g, M(dark), w, 0.24, 0.86, 0, 0.2, 0, 0.07);
  rb(g, M(dark), w, 0.62, 0.22, 0, 0.62, -0.34, 0.1);
  const n = Math.max(1, Math.round((w - 0.36) / 0.72)), cw = (w - 0.4) / n;
  for (let i = 0; i < n; i++) {
    const x = -(w - 0.4) / 2 + cw * (i + 0.5);
    rb(g, M(col), cw - 0.02, 0.16, 0.66, x, 0.36, 0.08, 0.07);
    rb(g, M(col), cw - 0.04, 0.42, 0.16, x, 0.66, -0.2, 0.08, { rot: [-0.12, 0, 0] });
  }
  for (const s of [-1, 1]) {
    rb(g, M(col), 0.24, 0.44, 0.9, s * (w / 2 - 0.08), 0.39, 0, 0.11);
    for (const z of [-0.33, 0.33]) cy(g, M(C.woodD), 0.04, 0.03, 0.1, s * (w / 2 - 0.14), 0.05, z);
  }
  if (o.cushions !== false) rb(g, M(o.accent ?? C.yellow), 0.34, 0.32, 0.12, -w / 2 + 0.34, 0.6, -0.08, 0.06, { rot: [-0.2, 0.2, 0.18] });
  place(g, o);
  const k = w > 1.5 ? 2 : 1;
  g.seats = Array.from({ length: k }, (_, i) => [(i - (k - 1) / 2) * (w - 0.4) / k, 0.44, 0.12]);
  return g;
}
export function armchair(o = {}) { return sofa({ w: 1.05, color: C.green, cushions: false, ...o }); }

export function bed(o = {}) {
  const M = kit(), g = group(), col = o.color ?? 0x4a5fe0;
  rb(g, M(C.wood), 1.5, 0.26, 2.16, 0, 0.27, 0, 0.05);
  for (const x of [-0.66, 0.66]) for (const z of [-0.98, 0.98]) cy(g, M(C.woodD), 0.06, 0.05, 0.16, x, 0.08, z);
  rb(g, M(C.woodD), 1.56, 1.0, 0.13, 0, 0.78, -1.1, 0.06);
  rb(g, M(0xf6f1e7), 1.36, 0.2, 2.0, 0, 0.4, 0, 0.07);
  rb(g, M(C.white), 0.95, 0.17, 0.52, 0, 0.57, -0.68, 0.08);
  rb(g, M(col), 1.42, 0.09, 1.28, 0, 0.53, 0.36, 0.04);
  rb(g, M(0xfff4dc), 1.44, 0.11, 0.2, 0, 0.535, -0.24, 0.04);
  return place(g, o);
}

export function diningTable(o = {}) {
  const w = o.w ?? 1.8, d = o.d ?? 0.95, h = o.h ?? 0.66, M = kit(), g = group(), col = o.color ?? C.wood;
  rb(g, M(col), w, 0.08, d, 0, h - 0.04, 0, 0.035);
  for (const x of [-1, 1]) for (const z of [-1, 1]) cy(g, M(o.legColor ?? C.woodD), 0.06, 0.045, h - 0.08, x * (w / 2 - 0.14), (h - 0.08) / 2, z * (d / 2 - 0.14));
  g.topY = h;
  return place(g, o);
}
export function roundTable(o = {}) {
  const r = o.r ?? 0.5, h = o.h ?? 0.66, M = kit(), g = group();
  cy(g, M(o.color ?? C.cream), r, r, 0.06, 0, h - 0.03, 0);
  cy(g, M(o.legColor ?? C.charcoal), 0.045, 0.06, h - 0.06, 0, (h - 0.06) / 2, 0);
  cy(g, M(o.legColor ?? C.charcoal), 0.24, 0.3, 0.05, 0, 0.025, 0);
  g.topY = h;
  return place(g, o);
}
export function chair(o = {}) {
  const M = kit(), g = group(), col = M(o.color ?? C.coral), leg = M(o.legColor ?? C.woodD);
  mesh(merged('chairSeat', () => [[geo.rbox(0.48, 0.09, 0.46, 0.04), [0, 0.375, 0]], [geo.rbox(0.48, 0.26, 0.07, 0.035), [0, 0.77, -0.21]]]), col, { parent: g });
  mesh(merged('chairLegs', () => [-0.18, 0.18].flatMap((x) => [[geo.cyl(0.035, 0.028, 0.34, 10), [x, 0.17, -0.17]], [geo.cyl(0.035, 0.028, 0.34, 10), [x, 0.17, 0.17]], [geo.cyl(0.03, 0.03, 0.42, 10), [x, 0.6, -0.2]]])), leg, { parent: g });
  g.seatY = 0.42;
  return place(g, o);
}
export function stool(o = {}) {
  const M = kit(), g = group(), h = o.h ?? 0.42;
  cy(g, M(o.color ?? C.teal), 0.22, 0.22, 0.09, 0, h - 0.045, 0);
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; cy(g, M(C.steel), 0.028, 0.028, h - 0.06, Math.sin(a) * 0.15, (h - 0.08) / 2, Math.cos(a) * 0.15, { rot: [-Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14] }); }
  g.seatY = h;
  return place(g, o);
}
export function officeChair(o = {}) {
  const M = kit(), root = group(), top = group({ parent: root }), col = M(o.color ?? C.panelL), met = M(C.charcoal);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; rb(root, met, 0.06, 0.05, 0.28, Math.sin(a) * 0.13, 0.09, Math.cos(a) * 0.13, 0.02, { rot: [0, a, 0] }); sp(root, met, 0.04, Math.sin(a) * 0.26, 0.04, Math.cos(a) * 0.26); }
  cy(root, M(C.steel), 0.04, 0.04, 0.28, 0, 0.22, 0);
  rb(top, col, 0.52, 0.11, 0.5, 0, 0.37, 0, 0.05);
  rb(top, met, 0.08, 0.34, 0.05, 0, 0.55, -0.26, 0.02);
  rb(top, col, 0.48, 0.44, 0.11, 0, 0.8, -0.26, 0.05);
  place(root, o);
  return { root, top, seatY: 0.42, setSwivel(a) { top.rotation.y = a; } };
}
export function desk(o = {}) {
  const w = o.w ?? 1.4, d = o.d ?? 0.7, h = 0.66, M = kit(), g = group();
  rb(g, M(o.color ?? C.woodL), w, 0.07, d, 0, h - 0.035, 0, 0.025);
  for (const s of [-1, 1]) rb(g, M(o.legColor ?? C.panelL), 0.07, h - 0.07, d - 0.08, s * (w / 2 - 0.08), (h - 0.07) / 2, 0, 0.025);
  if (o.panel !== false) rb(g, M(o.legColor ?? C.panelL), w - 0.2, 0.34, 0.035, 0, 0.4, (o.panelZ ?? 1) * (d / 2 - 0.08), 0.012);
  g.topY = h;
  return place(g, o);
}
/** desk monitor; origin at the bottom of its foot */
export function monitor(o = {}) {
  const w = o.w ?? 0.62, h = o.h ?? 0.4, M = kit(), root = group();
  cy(root, M(C.charcoal), 0.13, 0.15, 0.025, 0, 0.012, -0.05);
  rb(root, M(C.charcoal), 0.07, 0.16, 0.04, 0, 0.09, -0.07, 0.015);
  const s = screen(root, w, h, { pos: [0, 0.13 + h / 2, -0.02] });
  if (o.draw) s.draw(o.draw);
  place(root, o);
  return { root, screen: s };
}
/** wall / stand TV; origin at the CENTRE of the screen (pass stand:true for a floor stand, origin on the floor) */
export function tv(o = {}) {
  const w = o.w ?? 1.7, h = o.h ?? 0.96, M = kit(), root = group(), cyv = o.stand ? 0.52 + h / 2 : 0;
  if (o.stand) {
    rb(root, M(o.standColor ?? C.woodD), w * 0.95, 0.3, 0.42, 0, 0.22, 0, 0.04);
    for (const s of [-1, 1]) { rb(root, M(C.woodL), w * 0.4, 0.19, 0.02, s * w * 0.22, 0.22, 0.215, 0.01); cy(root, M(C.charcoal), 0.03, 0.02, 0.08, s * w * 0.4, 0.04, 0); }
    rb(root, M(C.charcoal), 0.3, 0.18, 0.08, 0, 0.44, -0.04, 0.02);
  }
  const s = screen(root, w, h, { pos: [0, cyv, 0.05], res: 512, pad: 0.08, frame: C.ink });
  if (o.draw) s.draw(o.draw);
  place(root, o);
  return { root, screen: s };
}
export function shelf(o = {}) {
  const w = o.w ?? 1.1, n = o.levels ?? 3, M = kit(), g = group(), H = 0.44 * n + 0.08;
  const wood = M(o.color ?? C.wood);
  for (const s of [-1, 1]) rb(g, wood, 0.07, H, 0.32, s * (w / 2), H / 2, 0, 0.02);
  rb(g, M(C.woodD), w, H, 0.03, 0, H / 2, -0.15, 0.01);
  for (let k = 0; k <= n; k++) rb(g, wood, w, 0.06, 0.32, 0, 0.04 + k * 0.44, 0, 0.02);
  const cols = [C.red, C.yellow, C.teal, C.cream, C.purple, C.skyD];
  if (o.books !== false) for (let k = 0; k < n; k++) {
    let x = -w / 2 + 0.1, i = 0;
    const end = w / 2 - 0.1 - (k % 2 ? 0.3 : 0.05);
    while (x < end) { const bw = 0.07 + 0.05 * hash(k * 31 + i), bh = 0.22 + 0.12 * hash(k * 17 + i * 3); rb(g, M(cols[(k * 2 + i) % 6]), bw, bh, 0.2, x + bw / 2, 0.07 + k * 0.44 + bh / 2, 0.02, 0.01); x += bw + 0.012; i++; }
  }
  return place(g, o);
}
export function sideTable(o = {}) {
  const M = kit(), g = group(), w = o.w ?? 0.6, h = o.h ?? 0.5;
  rb(g, M(o.color ?? C.wood), w, h - 0.08, 0.48, 0, (h - 0.08) / 2 + 0.08, 0, 0.04);
  rb(g, M(C.woodD), w - 0.12, 0.16, 0.03, 0, h - 0.17, 0.245, 0.015);
  sp(g, M(C.yellow), 0.03, 0, h - 0.17, 0.27);
  for (const x of [-1, 1]) for (const z of [-1, 1]) cy(g, M(C.woodD), 0.035, 0.025, 0.08, x * (w / 2 - 0.08), 0.04, z * 0.17);
  g.topY = h;
  return place(g, o);
}
function lampParts(root, M, o, stemH, shadeR, y0) {
  const base = M(o.color ?? C.indigo), shade = toon(o.shade ?? C.yellow);
  cy(root, base, shadeR * 0.6, shadeR * 0.7, 0.05, 0, y0 + 0.025, 0);
  cy(root, base, 0.022, 0.022, stemH, 0, y0 + stemH / 2, 0);
  cy(root, shade, shadeR * 0.62, shadeR, shadeR * 1.25, 0, y0 + stemH + shadeR * 0.35, 0);
  const gl = glow(0xffc46a, shadeR * 9, 0, { parent: root, pos: [0, y0 + stemH + shadeR * 0.2, 0.1] });
  const setOn = (v = 1) => { const k = +v; gl.material.opacity = 0.42 * k; shade.emissive.setRGB(0.3 * k, 0.2 * k, 0.04 * k); };
  setOn(o.on ?? 0);
  return { root, glow: gl, setOn };
}
export function lamp(o = {}) { const root = group(), api = lampParts(root, kit(), o, 0.3, 0.17, 0); place(root, o); return api; }
export function floorLamp(o = {}) { const root = group(), api = lampParts(root, kit(), { color: C.charcoal, ...o }, 1.35, 0.26, 0); place(root, o); return api; }

export function plant(o = {}) {
  const M = kit(), g = group(), kind = o.kind ?? 'bush', pot = M(o.pot ?? C.terracotta), rim = M(C.orange), lf = M(o.color ?? C.green);
  cy(g, pot, 0.2, 0.15, 0.3, 0, 0.15, 0); cy(g, rim, 0.22, 0.22, 0.05, 0, 0.3, 0);
  if (kind === 'cactus') {
    mesh(geo.capsule(0.12, 0.42, 6, 14), lf, { parent: g, pos: [0, 0.6, 0] });
    for (const s of [-1, 1]) { const y = 0.56 + 0.1 * s; mesh(geo.capsule(0.06, 0.1, 4, 10), lf, { parent: g, pos: [s * 0.16, y, 0], rot: [0, 0, PI / 2] }); mesh(geo.capsule(0.06, 0.14, 4, 10), lf, { parent: g, pos: [s * 0.22, y + 0.1, 0] }); }
    sp(g, M(C.pink), 0.055, 0, 0.94, 0);
  } else if (kind === 'tall') {
    cy(g, M(C.woodD), 0.03, 0.04, 0.8, 0, 0.68, 0);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 0.62 + i * 0.1; mesh(geo.sphere(1, 14, 10), lf, { parent: g, pos: [Math.sin(a) * 0.17, y, Math.cos(a) * 0.17], scale: [0.19, 0.07, 0.11], rot: [0, a - PI / 2, 0.35] }); }
    sp(g, lf, 0.14, 0, 1.52, 0);
  } else {
    [[0, 0.62, 0, 0.26], [0.17, 0.5, 0.05, 0.18], [-0.16, 0.52, -0.04, 0.19], [0.03, 0.86, 0.02, 0.17], [-0.05, 0.45, 0.15, 0.15]].forEach(([x, y, z, r]) => sp(g, lf, r, x, y, z, { scale: [1, 1.15, 1] }));
  }
  return place(g, o);
}
export function rug(o = {}) {
  const M = kit(), g = group(), w = o.w ?? 2.6, d = o.d ?? 1.7, c1 = o.color ?? C.coral, c2 = o.color2 ?? C.salmon;
  if (o.round ?? true) {
    cy(g, M(c1, { rim: 0 }), 1, 1, 0.02, 0, 0.01, 0, { scale: [w / 2, 1, d / 2], cast: false });
    cy(g, M(c2, { rim: 0 }), 1, 1, 0.026, 0, 0.012, 0, { scale: [w * 0.39, 1, d * 0.37], cast: false });
  } else {
    rb(g, M(c1, { rim: 0 }), w, 0.02, d, 0, 0.01, 0, 0.008, { cast: false });
    rb(g, M(c2, { rim: 0 }), w - 0.3, 0.026, d - 0.3, 0, 0.012, 0, 0.008, { cast: false });
  }
  return place(g, o);
}

// ── window views ──
const VIEWS = { day: ['#5aa2f5', '#cfeaff'], sunrise: ['#6a8dff', '#ffd86b'], sunset: ['#7a4fb5', '#ff9a5c'], night: ['#0d1238', '#2b3a78'], city: ['#6fb1f7', '#dff0ff'], cityNight: ['#10143c', '#4a3f86'], rain: ['#3c4a6e', '#7585a8'] };
function drawView(view) {
  return (c, w, h) => {
    const [a, b] = VIEWS[view] || VIEWS.day, gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, a); gr.addColorStop(1, b); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const disc = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    if (view === 'night' || view === 'cityNight') {
      for (let i = 0; i < 26; i++) disc(hash(i) * w, hash(i + 40) * h * 0.7, 1 + 1.8 * hash(i + 80), '#fff');
      disc(w * 0.72, h * 0.24, h * 0.1, '#fff3c4'); disc(w * 0.72 - h * 0.045, h * 0.22, h * 0.082, a);
    } else if (view === 'sunrise' || view === 'sunset') disc(w * 0.5, h * 0.9, h * 0.22, '#fff6c9');
    else if (view === 'day') { disc(w * 0.78, h * 0.22, h * 0.09, '#fff3b0'); for (const [x, y] of [[0.28, 0.35], [0.66, 0.58]]) for (let i = 0; i < 4; i++) disc(w * x + i * h * 0.09, h * y - (i % 3) * h * 0.03, h * 0.07, '#fff'); }
    if (view === 'day' || view === 'sunrise' || view === 'sunset') { disc(w * 0.2, h * 1.18, h * 0.34, view === 'day' ? '#5fb86a' : '#4a3f86'); disc(w * 0.85, h * 1.22, h * 0.36, view === 'day' ? '#4ea65c' : '#3d3a8c'); }
    if (view === 'city' || view === 'cityNight') {
      const night = view === 'cityNight';
      for (let row = 0; row < 2; row++) for (let i = 0, x = -10; x < w; i++) {
        const bw = w * (0.08 + 0.07 * hash(i + row * 50)), bh = h * (row ? 0.18 + 0.22 * hash(i + 7) : 0.32 + 0.34 * hash(i + 3));
        c.fillStyle = night ? (row ? '#1d2050' : '#2c2f6b') : (row ? '#6c86c4' : '#9db6e4'); c.fillRect(x, h - bh, bw, bh);
        c.fillStyle = night ? '#ffd166' : '#e8f4ff';
        for (let y = h - bh + 8; y < h - 6; y += 16) for (let u = x + 6; u < x + bw - 8; u += 14) if (hash(u * 3 + y) > (night ? 0.55 : 0.4)) c.fillRect(u, y, 6, 8);
        x += bw + 3;
      }
    }
    if (view === 'rain') { c.strokeStyle = 'rgba(210,230,255,0.6)'; c.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = hash(i) * w, y = hash(i + 9) * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 18); c.stroke(); } }
  };
}
/** wall window; origin at the window centre, back on the wall plane (z=0) */
export function windowWall(o = {}) {
  const w = o.w ?? 1.25, h = o.h ?? 1.25, view = o.view ?? 'day', M = kit(), g = group(), fr = M(o.frame ?? C.cream);
  const v = card(g, w, h, drawView(view), { flat: 1, res: Math.min(512, Math.round(Math.max(w, h) * 200)), pos: [0, 0, 0.012] });
  for (const s of [-1, 1]) {
    rb(g, fr, w + 0.2, 0.1, 0.09, 0, s * (h / 2 + 0.03), 0.05, 0.02);
    rb(g, fr, 0.1, h + 0.16, 0.09, s * (w / 2 + 0.03), 0, 0.05, 0.02);
  }
  const n = Math.max(1, Math.round(w / 0.75));
  for (let i = 1; i < n + (n === 1 ? 1 : 0); i++) rb(g, fr, 0.05, h, 0.05, n === 1 ? 0 : -w / 2 + i * w / n, 0, 0.04, 0.012);
  if (n <= 2) rb(g, fr, w, 0.05, 0.05, 0, 0, 0.04, 0.012);
  if (o.curtains ?? true) {
    const cur = M(o.curtainColor ?? 0xf5b83d);
    for (const s of [-1, 1]) rb(g, cur, 0.34, h + 0.5, 0.12, s * (w / 2 + 0.3), -0.05, 0.11, 0.06);
    cy(g, M(C.woodD), 0.03, 0.03, w + 1.2, 0, h / 2 + 0.23, 0.11, { rot: [0, 0, PI / 2] });
  }
  place(g, o);
  g.view = v.ct; g.setView = (name) => v.ct.redraw(drawView(name));
  return g;
}

const OUT = { day: ['#8fd0ff', '#fffbe0'], night: ['#0d1238', '#2b3a78'], rain: ['#3c4a6e', '#7585a8'] };
function drawOutside(kind) {
  return (c, w, h) => {
    const [a, b] = OUT[kind] || OUT.day, gr = c.createLinearGradient(0, 0, 0, h * 0.75); gr.addColorStop(0, a); gr.addColorStop(1, b); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const disc = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const tree = kind === 'day' || !OUT[kind] ? '#63bf6b' : '#1f3550';
    for (let i = 0; i < 6; i++) disc(i * w / 5, h * (0.7 + 0.04 * hash(i)), w * 0.17, tree);
    c.fillStyle = kind === 'day' || !OUT[kind] ? '#e9d7b8' : '#2a3358'; c.fillRect(0, h * 0.76, w, h * 0.24);
    if (kind === 'night') for (let i = 0; i < 20; i++) disc(hash(i) * w, hash(i + 30) * h * 0.5, 1.6, '#fff');
    if (kind === 'rain') { c.strokeStyle = 'rgba(210,230,255,0.65)'; c.lineWidth = 2.5; for (let i = 0; i < 80; i++) { const x = hash(i) * w, y = hash(i + 9) * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y + 26); c.stroke(); } }
  };
}
/** hinged door with frame; hinge on the left (−X), swings toward +Z. Opening 0.92 × 1.75. */
export function door(o = {}) {
  const M = kit(), root = group(), fr = M(o.frame ?? C.cream), col = M(o.color ?? C.red);
  const W = 0.92, H = 1.75;
  if (o.outside !== false) card(root, W, H, drawOutside(o.outside || 'day'), { flat: 1, res: 256, pos: [0, H / 2, 0.008] });
  for (const s of [-1, 1]) rb(root, fr, 0.11, H + 0.08, 0.14, s * (W / 2 + 0.05), (H + 0.08) / 2, 0.04, 0.025);
  rb(root, fr, W + 0.32, 0.12, 0.16, 0, H + 0.08, 0.04, 0.03);
  const leaf = group({ parent: root, pos: [-W / 2, 0, 0.075] });
  rb(leaf, col, W - 0.01, H - 0.01, 0.07, W / 2, H / 2, 0, 0.02);
  for (const y of [0.52, 1.25]) rb(leaf, col, W - 0.26, y > 1 ? 0.66 : 0.6, 0.03, W / 2, y, 0.043, 0.015);
  for (const s of [-1, 1]) sp(leaf, M(C.gold, { spec: 0.5 }), 0.05, W - 0.11, 0.84, s * 0.085);
  const spill = glow(0xfff2c0, 3.4, 0, { parent: root, pos: [0, 0.95, 0.25] });
  const bright = o.outside === 'night' || o.outside === 'rain' ? 0.1 : (o.spill ?? 0.55);
  const setOpen = (v) => { const k = clamp(v); leaf.rotation.y = -k * 1.9; spill.material.opacity = bright * k; };
  setOpen(o.open ?? 0);
  place(root, o);
  return { root, leaf, spill, setOpen };
}
/** framed wall poster; origin at its centre. text (with bg colour) or draw(ctx,w,h) */
export function poster(o = {}) {
  const w = o.w ?? 0.72, h = o.h ?? 0.9, g = group();
  if (o.frame !== false) mesh(geo.rbox(w + 0.1, h + 0.1, 0.04, 0.015), toon(o.frame ?? C.cream), { parent: g, pos: [0, 0, 0.02] });
  card(g, w, h, o.draw || ((c, W2, H2) => { c.fillStyle = css(o.bg ?? C.coral); c.fillRect(0, 0, W2, H2); text(c, o.text ?? 'do\nnothing.', W2 / 2, H2 / 2, H2 * (String(o.text ?? 'do\nnothing.').includes('\n') ? 0.2 : 0.55), css(o.color ?? C.white), W2 * 0.86); }), { pos: [0, 0, 0.042], res: o.res ?? 384 });
  return place(g, o);
}
export function wallClock(o = {}) {
  const r = o.r ?? 0.22, root = group();
  cy(root, toon(o.color ?? C.red), r, r, 0.07, 0, 0, 0.035, { rot: [PI / 2, 0, 0] });
  const ct = canvasTex(192, 192, null, { dynamic: true });
  mesh(geo.circle(r * 0.86, 32), toon(0xffffff, { map: ct.tex, shade: 0.4, rim: 0 }), { parent: root, pos: [0, 0, 0.072], cast: false });
  const setTime = (h, m = 0) => ct.redraw((c) => {
    c.fillStyle = '#fff6e2'; c.fillRect(0, 0, 192, 192); c.fillStyle = '#8d97a8';
    for (let i = 0; i < 12; i++) { const a = i / 6 * PI; c.beginPath(); c.arc(96 + Math.sin(a) * 74, 96 - Math.cos(a) * 74, i % 3 ? 3 : 6, 0, 7); c.fill(); }
    const hand = (a, len, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.moveTo(96, 96); c.lineTo(96 + Math.sin(a) * len, 96 - Math.cos(a) * len); c.stroke(); };
    hand((h % 12 + m / 60) / 6 * PI, 42, 11, '#3b2a2a'); hand(m / 30 * PI, 66, 7, '#e8453c');
  });
  setTime(...(o.time ?? [10, 10]));
  place(root, o);
  return { root, setTime };
}
function board(o, bg, draw0, frameCol, chalk) {
  const w = o.w ?? 1.8, h = o.h ?? 1.0, root = group(), M = kit();
  rb(root, M(frameCol), w + 0.12, h + 0.12, 0.05, 0, 0, 0.025, 0.02);
  const ct = canvasTex(512, Math.round(512 * h / w), null, { dynamic: true });
  mesh(geo.plane(w, h), toon(0xffffff, { map: ct.tex, shade: 0.35, rim: 0 }), { parent: root, pos: [0, 0, 0.052], cast: false });
  const draw = (fn) => ct.redraw((c, W2, H2) => {
    c.fillStyle = bg; c.fillRect(0, 0, W2, H2);
    if (chalk) { c.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 40; i++) c.fillRect(hash(i) * W2, hash(i + 5) * H2, 30 + 60 * hash(i + 9), 5); }
    (fn || draw0)(c, W2, H2);
  });
  draw(o.draw);
  rb(root, M(frameCol), w * 0.8, 0.045, 0.1, 0, -h / 2 - 0.06, 0.07, 0.015);
  rb(root, M(chalk ? C.white : C.red), 0.14, 0.035, 0.04, -w * 0.2, -h / 2 - 0.022, 0.085, 0.012);
  place(root, o);
  return { root, screen: { draw, tex: ct.tex, cw: ct.w, ch: ct.h } };
}
export function whiteboard(o = {}) {
  return board(o, '#f7fafd', (c, w, h) => {
    c.strokeStyle = '#3d5afe'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.1, h * 0.75); c.lineTo(w * 0.35, h * 0.55); c.lineTo(w * 0.5, h * 0.65); c.lineTo(w * 0.85, h * 0.25); c.stroke();
    text(c, o.text ?? 'plan', w * 0.3, h * 0.22, h * 0.17, '#1d1420', w * 0.5);
  }, C.steel, false);
}
export function blackboard(o = {}) {
  return board(o, '#2f6b52', (c, w, h) => text(c, o.text ?? '1/2 + 1/4 = ?', w / 2, h / 2, h * 0.22, '#f4f7ee', w * 0.86), C.woodL, true);
}
export function counter(o = {}) {
  const w = o.w ?? 2.0, M = kit(), g = group(), col = o.color ?? 0xf6c544;
  const dark = new THREE.Color(col).multiplyScalar(0.9).getHex();
  rb(g, M(col), w, 0.56, 0.62, 0, 0.28, 0, 0.03);
  rb(g, M(o.top ?? C.cream), w + 0.08, 0.06, 0.7, 0, 0.59, 0.02, 0.025);
  const n = Math.max(1, Math.round(w / 0.8)), cw = w / n;
  for (let i = 0; i < n; i++) { const x = -w / 2 + cw * (i + 0.5); rb(g, M(dark), cw - 0.1, 0.42, 0.03, x, 0.28, 0.315, 0.02); sp(g, M(C.cream), 0.03, x + cw * 0.3, 0.4, 0.34); }
  g.topY = 0.62;
  return place(g, o);
}
/** the smart fridge from the opening: 1.12 × 2.02 × 0.86. */
export function fridge(o = {}) {
  const root = group();
  const fw = toon(o.color ?? 0xeef3f8, { spec: 0.25, shin: 30 }), chrome = toon(0xaab4c4, { spec: 0.6, shin: 30 }), inside = toon(0xcfeaf5);
  rb(root, fw, 1.12, 2.02, 0.74, 0, 1.01, -0.06, 0.09);
  // interior (hidden inside the door volume while closed)
  rb(root, inside, 0.98, 1.86, 0.02, 0, 1.01, 0.315, 0.008, { cast: false });
  for (const y of [0.45, 0.9, 1.35]) rb(root, chrome, 0.94, 0.03, 0.08, 0, y, 0.35, 0.01, { cast: false });
  [[C.red, -0.28, 1.47], [C.lime, 0.05, 1.45], [C.yellow, 0.3, 1.02], [C.skyD, -0.25, 1.04], [C.pink, 0, 0.57]].forEach(([c, x, y]) => cy(root, toon(c), 0.08, 0.08, 0.2, x, y, 0.345, { scale: [1, 1, 0.35], cast: false }));
  const hinge = group({ parent: root, pos: [0.56, 0, 0.33] });
  const d = group({ parent: hinge, pos: [-0.56, 0, -0.33] }); // same local coords as the fridge
  rb(d, fw, 1.12, 2.02, 0.12, 0, 1.01, 0.37, 0.05);
  mesh(geo.box(1.06, 0.014, 0.02), toon(C.steel), { parent: d, pos: [0, 1.3, 0.431] });
  for (const y of [1.64, 0.92]) mesh(geo.capsule(0.03, 0.34, 4, 10), chrome, { parent: d, pos: [-0.43, y, 0.47] });
  const scr = screen(d, 0.52, 0.36, { pos: [0.1, 1.68, 0.44], res: 384 });
  rb(d, toon(C.panel), 0.36, 0.26, 0.03, 0.1, 0.5, 0.425, 0.02);
  const hatch = rb(d, toon(0xd5dde8), 0.32, 0.22, 0.02, 0.1, 0.5, 0.445, 0.015);
  const lock = group({ parent: d, pos: [0, 1.05, 0.47] });
  const steel = toon(C.greyD, { spec: 0.6, shin: 25 });
  mesh(merged('fridgeChain', () => [-1, 1].flatMap((s) => Array.from({ length: 17 }, (_, k) => { const i = k - 8, y = i * 0.082, az = s * 1.02; return [geo.torus(0.05, 0.016, 6, 14), [-Math.sin(az) * y, Math.cos(az) * y, 0], [0, (i % 2) * PI / 2, az]]; }))), steel, { parent: lock });
  mesh(geo.rbox(0.3, 0.24, 0.1, 0.05), toon(C.gold, { spec: 0.4 }), { parent: lock, pos: [0, -0.06, 0.07] });
  mesh(geo.torus(0.09, 0.028, 8, 20, PI), steel, { parent: lock, pos: [0, 0.06, 0.07] });
  const key = toon(0x4a3420, { flat: 1 });
  mesh(geo.circle(0.03, 12), key, { parent: lock, pos: [0, -0.04, 0.122], cast: false });
  mesh(geo.box(0.022, 0.07, 0.004), key, { parent: lock, pos: [0, -0.08, 0.122], cast: false });
  const setLock = (v) => { lock.visible = v > 0; lock.scale.setScalar(Math.max(0.001, +v)); };
  const setOpen = (v) => { hinge.rotation.y = clamp(v) * 1.9; };
  setLock(o.lock ? 1 : 0); setOpen(o.open ?? 0);
  place(root, o);
  return { root, screen: scr, door: hinge, hatch, lock, setLock, setOpen };
}
export function stove(o = {}) {
  const M = kit(), g = group(), body = M(o.color ?? C.cream), dk = M(C.charcoal);
  rb(g, body, 0.7, 0.6, 0.64, 0, 0.3, 0, 0.04);
  rb(g, dk, 0.72, 0.03, 0.66, 0, 0.61, 0, 0.012);
  for (const x of [-0.17, 0.17]) for (const z of [-0.14, 0.16]) mesh(geo.torus(0.09, 0.018, 6, 20), M(C.greyD), { parent: g, pos: [x, 0.63, z], rot: [PI / 2, 0, 0] });
  rb(g, dk, 0.5, 0.26, 0.03, 0, 0.24, 0.32, 0.015);
  rb(g, M(C.steel), 0.44, 0.035, 0.04, 0, 0.41, 0.35, 0.012);
  for (let i = 0; i < 4; i++) sp(g, M(C.red), 0.032, -0.21 + i * 0.14, 0.52, 0.33);
  return place(g, o);
}
export function sink(o = {}) {
  const M = kit(), g = counter({ w: o.w ?? 1.0, color: o.color }), ch = M(C.steel, { spec: 0.6 });
  rb(g, M(C.greyD), 0.6, 0.012, 0.4, 0, 0.622, 0.04, 0.005, { cast: false });
  cy(g, ch, 0.035, 0.04, 0.28, 0, 0.76, -0.22);
  mesh(geo.torus(0.1, 0.03, 8, 18, PI), ch, { parent: g, pos: [0, 0.9, -0.12], rot: [0, -PI / 2, 0] });
  for (const s of [-1, 1]) sp(g, ch, 0.04, s * 0.14, 0.66, -0.22);
  return place(g, o);
}
export function coffeeMachine(o = {}) {
  const root = group(), red = toon(o.color ?? C.red, { spec: 0.3 });
  rb(root, red, 0.42, 0.14, 0.5, 0, 0.07, 0.02, 0.04);
  rb(root, red, 0.42, 0.62, 0.2, 0, 0.38, -0.13, 0.05);
  rb(root, red, 0.44, 0.2, 0.5, 0, 0.66, 0.02, 0.06);
  cy(root, toon(C.charcoal), 0.035, 0.028, 0.07, 0, 0.54, 0.14);
  const scr = screen(root, 0.3, 0.13, { pos: [0, 0.66, 0.275], res: 256 });
  place(root, o);
  return { root, screen: scr };
}
export function waterCooler(o = {}) {
  const M = kit(), g = group();
  rb(g, M(C.cream), 0.38, 0.8, 0.38, 0, 0.4, 0, 0.05);
  rb(g, M(C.panelL), 0.26, 0.2, 0.03, 0, 0.56, 0.19, 0.012);
  for (const [s, c] of [[-1, C.skyD], [1, C.red]]) rb(g, M(c), 0.06, 0.05, 0.07, s * 0.07, 0.62, 0.22, 0.015);
  cy(g, M(0x8fd8ff, { spec: 0.7 }), 0.17, 0.17, 0.42, 0, 1.06, 0);
  sp(g, M(0x8fd8ff, { spec: 0.7 }), 0.17, 0, 1.26, 0, { scale: [1, 0.45, 1] });
  cy(g, M(C.skyD), 0.07, 0.07, 0.07, 0, 0.83, 0);
  return place(g, o);
}
export function filingCabinet(o = {}) {
  const M = kit(), g = group(), n = o.drawers ?? 3, H = n * 0.34 + 0.06;
  rb(g, M(o.color ?? C.steel), 0.56, H, 0.5, 0, H / 2, 0, 0.03);
  for (let i = 0; i < n; i++) { const y = 0.21 + i * 0.34; rb(g, M(C.grey), 0.48, 0.29, 0.03, 0, y, 0.255, 0.015); rb(g, M(C.charcoal), 0.16, 0.035, 0.04, 0, y + 0.06, 0.28, 0.012); }
  return place(g, o);
}
export function trashBin(o = {}) {
  const M = kit(), g = group(), col = o.color ?? C.greyD;
  cy(g, M(col), 0.19, 0.15, 0.4, 0, 0.2, 0);
  mesh(geo.torus(0.19, 0.022, 8, 24), M(C.charcoal), { parent: g, pos: [0, 0.4, 0], rot: [PI / 2, 0, 0] });
  cy(g, M(C.charcoal), 0.17, 0.17, 0.01, 0, 0.398, 0, { cast: false });
  sp(g, M(C.paper), 0.08, 0.04, 0.42, 0.02); sp(g, M(C.paper), 0.06, -0.08, 0.41, -0.03);
  return place(g, o);
}
export function coatRack(o = {}) {
  const M = kit(), g = group(), wood = M(o.color ?? C.wood);
  cy(g, wood, 0.22, 0.26, 0.06, 0, 0.03, 0); cy(g, wood, 0.04, 0.045, 1.5, 0, 0.78, 0); sp(g, wood, 0.07, 0, 1.55, 0);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.5; mesh(geo.capsule(0.025, 0.14, 4, 8), wood, { parent: g, pos: [Math.sin(a) * 0.09, 1.38, Math.cos(a) * 0.09], rot: [Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9] }); }
  if (o.coat !== false) {
    mesh(geo.capsule(0.13, 0.38, 6, 14), M(C.yellow), { parent: g, pos: [0.14, 1.04, 0.06], scale: [1, 1, 0.6], rot: [0, 0, 0.1] });
    sp(g, M(C.purple), 0.13, -0.12, 1.45, 0.05, { scale: [1.2, 0.55, 1.2] });
  }
  return place(g, o);
}
export function examBed(o = {}) {
  const M = kit(), g = group(), pad = M(o.color ?? C.salmon);
  for (const x of [-0.72, 0.72]) for (const z of [-0.24, 0.24]) cy(g, M(C.steel), 0.035, 0.035, 0.42, x, 0.21, z);
  rb(g, M(C.cream), 1.7, 0.12, 0.66, 0, 0.45, 0, 0.04);
  rb(g, pad, 1.2, 0.12, 0.62, 0.22, 0.55, 0, 0.055);
  rb(g, pad, 0.56, 0.12, 0.62, -0.62, 0.68, 0, 0.055, { rot: [0, 0, -0.5] });
  rb(g, M(C.white), 0.6, 0.012, 0.56, 0.3, 0.616, 0, 0.004, { cast: false });
  g.seatY = 0.62;
  return place(g, o);
}
export function podium(o = {}) {
  const M = kit(), g = group(), col = M(o.color ?? C.wood);
  rb(g, M(C.woodD), 0.8, 0.1, 0.6, 0, 0.05, 0, 0.03);
  rb(g, col, 0.62, 0.8, 0.44, 0, 0.5, 0, 0.04);
  rb(g, col, 0.78, 0.08, 0.56, 0, 0.93, 0, 0.03, { rot: [0.18, 0, 0] });
  cy(g, M(C.gold, { spec: 0.4 }), 0.15, 0.15, 0.03, 0, 0.56, 0.23, { rot: [PI / 2, 0, 0] });
  g.topY = 0.95;
  return place(g, o);
}
export function receptionDesk(o = {}) {
  const M = kit(), g = group(), col = M(o.color ?? C.teal);
  rb(g, col, 2.0, 0.78, 0.5, 0, 0.39, 0.1, 0.08);
  rb(g, M(C.woodL), 2.14, 0.08, 0.66, 0, 0.82, 0.08, 0.035);
  rb(g, M(C.cream), 1.7, 0.1, 0.03, 0, 0.52, 0.36, 0.012);
  if (o.sign !== '') card(g, 1.0, 0.24, (c, w, h) => { c.fillStyle = css(o.color ?? C.teal); c.fillRect(0, 0, w, h); text(c, o.sign ?? 'hello', w / 2, h / 2, h * 0.75, '#ffffff', w * 0.9); }, { pos: [0, 0.3, 0.353] });
  g.topY = 0.86;
  return place(g, o);
}
/** big push button on a desk (≈0.34 wide); press(v 0..1) */
export function bigButton(o = {}) {
  const M = kit(), root = group();
  rb(root, M(C.charcoal), 0.4, 0.1, 0.34, 0, 0.05, 0, 0.035);
  const cap = group({ parent: root, pos: [0, 0.1, -0.02] });
  cy(cap, M(o.color ?? C.red, { spec: 0.5 }), 0.11, 0.12, 0.08, 0, 0.03, 0);
  sp(cap, M(o.color ?? C.red, { spec: 0.5 }), 0.11, 0, 0.07, 0, { scale: [1, 0.4, 1] });
  if (o.label !== '') card(root, 0.36, 0.085, (c, w, h) => { c.fillStyle = '#fbf7ef'; c.fillRect(0, 0, w, h); text(c, o.label ?? 'approve', w / 2, h / 2, h * 0.8, '#1d1420', w * 0.92); }, { pos: [0, 0.05, 0.172] });
  place(root, o);
  return { root, cap, press(v) { cap.position.y = 0.1 - 0.05 * clamp(v); } };
}
export function pendantLamp(o = {}) {
  const root = group(), len = o.len ?? 1.6, M = kit();
  cy(root, M(C.charcoal), 0.012, 0.012, len, 0, len / 2 + 0.2, 0, { cast: false });
  cy(root, M(o.color ?? C.gold), 0.07, 0.26, 0.22, 0, 0.11, 0, { cast: false });
  const bulb = toon(0xfff2c0, { flat: 1 });
  sp(root, bulb, 0.075, 0, 0.01, 0, { cast: false });
  const gl = glow(0xffc46a, 1.5, 0.5, { parent: root, pos: [0, -0.02, 0.05] });
  place(root, o);
  return { root, setOn(v = 1) { gl.material.opacity = 0.5 * v; bulb.color.set(v > 0.3 ? 0xfff2c0 : 0x8d97a8); } };
}
export function pizzaBoxes(o = {}) {
  const M = kit(), g = group(), n = o.n ?? 5;
  for (let i = 0; i < n; i++) {
    const b = group({ parent: g, pos: [(hash(i) - 0.5) * 0.09, 0.035 + i * 0.066, (hash(i + 3) - 0.5) * 0.09], rot: [0, (hash(i + 7) - 0.5) * 0.7, 0] });
    rb(b, M(0xd9a86c), 0.46, 0.062, 0.46, 0, 0, 0, 0.012); cy(b, M(C.red), 0.11, 0.11, 0.004, 0, 0.033, 0, { cast: false });
  }
  return place(g, o);
}

// ───────────────────────── room shell ─────────────────────────
function floorMat(kind, size) {
  const uv = (n) => [size / n, size / n];
  if (kind === 'wood' || kind === undefined) {
    const t = canvasTex(512, 512, (c, w) => {
      c.fillStyle = '#dba56f'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(128,72,30,0.33)'; c.lineWidth = 3;
      for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(255,220,170,${0.05 + 0.1 * hash(i)})`; c.fillRect(0, i * 64, w, 64); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); for (let j = 0; j < 2; j++) { const x = (i * 197 + j * 263) % 512; c.beginPath(); c.moveTo(x, i * 64); c.lineTo(x, i * 64 + 64); c.stroke(); } }
    }, { repeat: true });
    return toon(0xffffff, { map: t.tex, uvScale: uv(4), rim: 0 });
  }
  if (kind === 'tile') {
    const t = canvasTex(256, 256, (c) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#f4f1ea' : '#d9e3ea'; c.fillRect(i * 64, j * 64, 64, 64); } }, { repeat: true });
    return toon(0xffffff, { map: t.tex, uvScale: uv(2.4), rim: 0 });
  }
  if (kind === 'carpet' || kind === 'concrete') {
    const t = canvasTex(256, 256, (c) => { c.fillStyle = kind === 'carpet' ? '#8795bd' : '#cfd3dc'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { c.fillStyle = hash(i) > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(20,20,60,0.08)'; c.fillRect(hash(i + 1) * 254, hash(i + 2) * 254, 4, 4); } }, { repeat: true });
    return toon(0xffffff, { map: t.tex, uvScale: uv(2), rim: 0 });
  }
  return toon(kind, { rim: 0 });
}
const WARM = { lightCol: 0xfff0dc, shadeCol: 0xb9a9e6, rimCol: 0xffc98f, rim: 0.3, groundCol: 0xe6d3c8, fogNear: 80, fogFar: 200 };
const NIGHT = { skyTop: 0x0d1238, skyBottom: 0x2b3a78, lightCol: 0xc6ccf4, shadeCol: 0x6a62b0, rimCol: 0x9fc0ff, rim: 0.4, groundCol: 0x8a86b8, skyCol: 0xb8c4ff, exposure: 0xf0f0fc, fogNear: 80, fogFar: 200 };
const EVENING = { lightCol: 0xffd3a0, shadeCol: 0x9a82d0, rimCol: 0xffb070, rim: 0.36, groundCol: 0xdcc0c0, exposure: 0xf4ece8, fogNear: 80, fogFar: 200 };
const LOOKS = { day: WARM, morning: WARM, evening: EVENING, night: NIGHT };

/**
 * Floor + back wall + side walls (front open to the camera). Back wall plane at z = wallZ.
 * hole: {x, w, h} cuts a doorway in the back wall.
 */
export function room(S, o = {}) {
  const w = o.w ?? 11, d = o.d ?? 9, h = o.h ?? 5.2, wz = o.wallZ ?? -2;
  const root = group({ parent: S.scene });
  S.stage.look({ ...WARM, ...(o.look || {}) });
  const l = o.light || {};
  S.stage.light(l.dir ?? [-0.4, 0.8, 0.55], l.focus ?? [0, 0.6, 0], l.size ?? 5.5);
  mesh(geo.plane(24, 24), floorMat(o.floor, 24), { parent: root, rot: [-PI / 2, 0, 0], cast: false });
  const open = o.open ?? ['front'];
  const wm = toon(o.wall ?? 0x6f7fd9, { rim: 0 }), wm2 = toon(o.wall2 ?? o.wall ?? 0x6474cf, { rim: 0 }), bm = toon(o.baseboard ?? 0xf3efe6);
  const seg = (x0, x1, y0, y1) => mesh(geo.plane(x1 - x0, y1 - y0), wm, { parent: root, pos: [(x0 + x1) / 2, (y0 + y1) / 2, wz], cast: false });
  const base = (x0, x1) => mesh(geo.box(x1 - x0, 0.14, 0.05), bm, { parent: root, pos: [(x0 + x1) / 2, 0.07, wz + 0.028], cast: false });
  if (!open.includes('back')) {
    const hl = o.hole;
    if (hl) { const a = hl.x - hl.w / 2, b = hl.x + hl.w / 2; seg(-w / 2, a, 0, h); seg(b, w / 2, 0, h); seg(a, b, hl.h, h); base(-w / 2, a); base(b, w / 2); }
    else { seg(-w / 2, w / 2, 0, h); base(-w / 2, w / 2); }
  }
  for (const [name, s] of [['left', -1], ['right', 1]]) if (!open.includes(name)) mesh(geo.plane(d, h), wm2, { parent: root, pos: [s * w / 2, h / 2, wz + d / 2], rot: [0, -s * PI / 2, 0], cast: false });
  const addToWall = (obj, x = 0, y = 1.6) => { const n = obj.root || obj; n.position.set(x, y, wz + 0.005); root.add(n); return obj; };
  return { root, w, d, h, wallZ: wz, addToWall };
}

// ───────────────────────── shared preset bits ─────────────────────────
const seatA = (x, z, yaw = 0, y = 0.42) => ({ pos: [x, y, z], yaw });
const C3 = (pos, target, fov) => ({ pos, target, fov });
/** chair at a seat anchor */
function chairAt(parent, a, o = {}) { return chair({ parent, pos: [a.pos[0], 0, a.pos[2]], rot: [0, a.yaw, 0], ...o }); }

// ───────────────────────── bedroom ─────────────────────────
/** time: 'morning' | 'night'. Same handles as the opening shot (without the hero). */
export function bedroom(S, o = {}) {
  const sc = S.scene, R = {}, night = o.time === 'night';
  const rm = room(S, {
    w: 7.2, d: 9, h: 5, wallZ: -1.8, wall: 0x6f7fd9, wall2: 0x6474cf, floor: 'wood',
    look: night ? { ...NIGHT, lightCol: 0xb8c2f4 } : { lightCol: 0xfff0dc, shadeCol: 0xb9a9e6, rimCol: 0xffc98f, rim: 0.34 },
    light: { dir: night ? [-0.55, 0.7, 0.45] : [-0.42, 0.8, 0.52], focus: [0, 0.5, 0.2], size: 5.2 },
  });
  R.room = rm;
  // window
  R.window = windowWall({ view: night ? 'night' : 'sunrise', parent: sc, pos: [-2.05, 1.85, -1.79], curtainColor: night ? 0xd99a3a : 0xf5b83d });
  const wglow = glow(night ? 0x7f9cff : 0xffc27a, 4.2, night ? 0.28 : 0.5, { parent: sc, pos: [-2.05, 1.75, -1.3] });
  R.windowGlow = wglow;
  // poster + shelf
  poster({ parent: sc, pos: [2.05, 2.0, -1.79], draw: (c, w, h) => { c.fillStyle = '#ff7b6b'; c.fillRect(0, 0, w, h); const k = w / 256; c.scale(k, h / 320); c.fillStyle = '#ffd166'; c.beginPath(); c.arc(128, 130, 62, 0, 7); c.fill(); c.fillStyle = '#3d3a8c'; c.beginPath(); c.moveTo(0, 320); c.lineTo(70, 190); c.lineTo(140, 260); c.lineTo(200, 170); c.lineTo(256, 240); c.lineTo(256, 320); c.fill(); text(c, 'do nothing.', 128, 42, 34, '#fff'); c.setTransform(1, 0, 0, 1, 0, 0); } });
  rb(sc, toon(C.wood), 1.5, 0.06, 0.26, 0.1, 2.32, -1.66, 0.02);
  [0xe8453c, 0xffd166, 0x18b7a6, 0xf5f0e6, 0x9b5de5].forEach((cl, i) => rb(sc, toon(cl), 0.09, 0.3 + 0.05 * (i % 3), 0.2, -0.42 + i * 0.105, 2.5 + 0.025 * (i % 3), -1.66, 0.01, { rot: [0, 0, i === 4 ? -0.22 : 0] }));
  plant({ parent: sc, pos: [0.62, 2.35, -1.66], scale: 0.42 });
  plant({ parent: sc, pos: [-3.0, 0, -1.2], scale: 1.25 });
  R.rug = rug({ parent: sc, pos: [0.1, 0, 1.55], w: 4.2, d: 2.5 });
  // bed
  const wood = toon(C.wood), woodD = toon(C.woodD);
  rb(sc, wood, 1.5, 0.26, 2.16, 0, 0.27, 0, 0.05);
  for (const [x, z] of [[-0.66, -0.98], [0.66, -0.98], [-0.66, 0.98], [0.66, 0.98]]) cy(sc, woodD, 0.06, 0.05, 0.16, x, 0.08, z);
  rb(sc, woodD, 1.56, 1.0, 0.13, 0, 0.78, -1.1, 0.06);
  R.panel = screen(sc, 0.42, 0.2, { pos: [0, 0.27, 1.105], res: 256, glow: 0 });
  if (!night) R.panel.face(0, { color: '#2c6f78', glow: 0 });
  const hinge = R.hinge = group({ parent: sc, pos: [0, 0.4, 1.0] });
  rb(hinge, toon(0xf6f1e7), 1.36, 0.2, 2.0, 0, 0, -1.0, 0.07);
  R.pillow = rb(hinge, toon(C.white), 0.95, 0.17, 0.52, 0, 0.17, -1.68, 0.08);
  const bl = R.blanket = group({ parent: hinge });
  const dots = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a5fe0'; c.fillRect(0, 0, w, h); c.fillStyle = '#7d8eff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(i * 64 + (j % 2 ? 48 : 16), j * 64 + 32, 11, 0, 7); c.fill(); } }, { repeat: true });
  const blue = toon(0xffffff, { map: dots.tex, uvScale: [3, 3], rim: 0.2 }), blueB = toon(0xffffff, { map: dots.tex, uvScale: [5, 3], rim: 0.2 }), cream = toon(0xfff4dc);
  rb(bl, blue, 1.42, 0.07, 1.28, 0, 0.135, -0.66, 0.03);
  rb(bl, cream, 1.44, 0.085, 0.2, 0, 0.14, -1.26, 0.035);
  R.bump = group({ parent: bl, pos: [0, 0.1, -0.76], scale: [0.64, 0.56, 0.62] }); mesh(geo.sphere(1, 28, 18), blueB, { parent: R.bump, rot: [0, 0, PI / 2] });
  const heap = R.heap = group({ parent: sc, pos: [-0.2, 0, 1.75] }); heap.visible = false;
  [[0, 0.1, 0, 0.55, 0.13, 0.4], [0.3, 0.14, 0.1, 0.3, 0.16, 0.28], [-0.32, 0.12, -0.08, 0.3, 0.14, 0.3]].forEach(([x, y, z, a, b, cc]) => mesh(geo.sphere(1, 18, 12), blue, { parent: heap, pos: [x, y, z], scale: [a, b, cc] }));
  mesh(geo.sphere(1, 14, 10), cream, { parent: heap, pos: [0.42, 0.1, -0.2], scale: [0.22, 0.09, 0.14] });
  // nightstand, lamp, clock
  const ns = group({ parent: sc, pos: [1.16, 0, -1.3] });
  rb(ns, wood, 0.66, 0.5, 0.52, 0, 0.25, 0, 0.04);
  rb(ns, woodD, 0.54, 0.17, 0.03, 0, 0.33, 0.265, 0.02);
  sp(ns, toon(C.yellow), 0.03, 0, 0.33, 0.29);
  R.lamp = lamp({ parent: ns, pos: [0.19, 0.5, -0.1], scale: 1, on: night ? 1 : 0 });
  const clock = R.clock = group({ parent: ns, pos: [-0.14, 0.5, 0.06] });
  const red = toon(C.red), gold = toon(C.gold);
  cy(clock, red, 0.15, 0.15, 0.1, 0, 0.19, 0, { rot: [PI / 2, 0, 0] });
  R.clockFace = canvasTex(256, 256, null, { dynamic: true });
  mesh(geo.circle(0.128, 30), toon(0xffffff, { map: R.clockFace.tex, shade: 0.4, rim: 0, flat: night ? 0.45 : 0 }), { parent: clock, pos: [0, 0.19, 0.052], cast: false });
  for (const s of [-1, 1]) { sp(clock, gold, 0.055, s * 0.09, 0.345, 0, { scale: [1, 0.75, 1] }); cy(clock, red, 0.02, 0.012, 0.07, s * 0.08, 0.035, 0, { rot: [0, 0, s * 0.3] }); }
  cy(clock, gold, 0.01, 0.01, 0.06, 0, 0.37, 0); sp(clock, gold, 0.022, 0, 0.4, 0);
  R.bubble = mesh(geo.sphere(1, 16, 12), toon(C.glass, { transparent: true, opacity: 0.6, spec: 0.8, rim: 2 }), { parent: clock, pos: [0.05, 0.16, 0.08], scale: 0.001, cast: false });
  /** redraw the alarm clock: hour, minute, t (snore), sleepy face on/off */
  R.setClock = (hr = 7, mn = 0, t = 0, sleepy = true) => R.clockFace.redraw((c, w, h) => {
    c.fillStyle = '#fff6e2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c9b8a0'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.beginPath(); c.arc(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104, i % 3 ? 4 : 7, 0, 7); c.fill(); }
    c.lineCap = 'round'; c.strokeStyle = '#3b2a2a'; c.fillStyle = '#3b2a2a';
    if (sleepy) { c.lineWidth = 9; for (const s of [-1, 1]) { c.beginPath(); c.arc(128 + s * 44, 104, 20, 0.15 * PI, 0.85 * PI); c.stroke(); } c.beginPath(); c.ellipse(128, 172, 12, 7 + 5 * Math.sin(t * 3.9), 0, 0, 7); c.fill(); }
    const hand = (a, len, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len); c.stroke(); };
    hand(mn / 30 * PI, 80, 7, '#e8453c'); hand((hr % 12 + mn / 60) / 6 * PI, 54, 10, '#3b2a2a');
    c.beginPath(); c.arc(128, 128, 8, 0, 7); c.fill();
  });
  R.setClock(night ? 3 : 7, 0, 0, !night);
  // slippers
  for (const s of [0, 1]) { const g = group({ parent: sc, pos: [-0.98 - s * 0.24, 0, 0.42 + s * 0.05], rot: [0, 0.2 - s * 0.5, 0] }); mesh(geo.sphere(1, 14, 10), toon(C.red), { parent: g, pos: [0, 0.04, 0], scale: [0.09, 0.05, 0.17] }); mesh(geo.sphere(1, 14, 10), toon(0xff8a7a), { parent: g, pos: [0, 0.07, 0.06], scale: [0.085, 0.05, 0.1] }); }
  // ceiling (hidden) for look-up POV shots
  const ceil = R.ceiling = group({ parent: sc, pos: [0, 3.4, 0] }); ceil.visible = false;
  card(ceil, 9, 7, (c, w, h) => { c.fillStyle = night ? '#4a519a' : '#cdd2f4'; c.fillRect(0, 0, w, h);
    c.strokeStyle = night ? '#222757' : '#7f86b8'; c.lineWidth = 2; c.beginPath(); c.moveTo(w * 0.55, h * 0.42); c.lineTo(w * 0.575, h * 0.47); c.lineTo(w * 0.565, h * 0.5); c.lineTo(w * 0.595, h * 0.55); c.stroke();
    c.fillStyle = '#eaffb0'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 5 * PI, r = i % 2 ? 4 : 10; c.lineTo(w * 0.44 + Math.sin(a) * r, h * 0.5 - Math.cos(a) * r); } c.fill(); }, { res: 768, flat: 1, rot: [PI / 2, 0, 0] });
  if (night) { glow(0x63f5e1, 1.3, 0.22, { parent: sc, pos: [0, 0.3, 1.25] }); glow(0xffb45a, 3.2, 0.2, { parent: sc, pos: [1.3, 0.9, -1.1] }); }
  R.lieOn = (hero, theta = 0) => { const y = 0.31, z = -0.5, c = Math.cos(theta), s = Math.sin(theta); hero.p.x = 0; hero.p.y = 0.4 + y * c - z * s; hero.p.z = 1.0 + y * s + z * c; hero.p.pitch = theta - PI / 2; return hero; };
  R.anchors = { bedside: [-1.25, 0, 0.5], foot: [0, 0, 1.75], window: [-2.0, 0, -0.9], pillow: [0, 0.68, -0.68], bedEdge: seatA(0.55, 0.3, PI / 2, 0.55), clock: [1.02, 0.7, -1.24] };
  R.cams = {
    wide: C3([0.3, 1.6, 5.6], [-0.1, 0.95, 0], 31), bed: C3([0, 1.5, 5.4], [0, 0.8, 0], 31),
    top: { pos: [0.22, 3.0, 0.9], target: [0, 0.5, -0.32], fov: 33, up: [0, 0, -1] }, clock: C3([1.05, 0.8, 0.5], [1.05, 0.7, -1.3], 27),
  };
  return R;
}

// ───────────────────────── kitchen ─────────────────────────
/** time: 'morning' | 'evening' | 'night'. Same handles as the opening shot (without the hero). */
export function kitchen(S, o = {}) {
  const sc = S.scene, R = {}, time = o.time || 'morning';
  S.stage.look(time === 'night' ? { ...NIGHT, exposure: 0xe4e6f8 } : time === 'evening' ? EVENING : { lightCol: 0xfff6e6, shadeCol: 0xc4b6ea, rimCol: 0xffd9a0, rim: 0.3, groundCol: 0xf0ddd0, fogNear: 80, fogFar: 200 });
  S.stage.light([-0.35, 0.8, 0.6], [0.2, 0.6, -0.4], 4.6);
  const floorT = canvasTex(256, 256, (c) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#f6e3cc' : '#e8936f'; c.fillRect(i * 64, j * 64, 64, 64); } }, { repeat: true });
  mesh(geo.plane(16, 16), toon(0xffffff, { map: floorT.tex, uvScale: [7, 7], rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], cast: false });
  const wallM = toon(0xc9c0f2, { rim: 0 });
  mesh(geo.plane(16, 6), wallM, { parent: sc, pos: [0, 3, -1.62], cast: false });
  for (const s of [-1, 1]) mesh(geo.plane(9, 6), wallM, { parent: sc, pos: [s * 6, 3, 2.88], rot: [0, -s * PI / 2, 0], cast: false });
  const tileT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fdfaf3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9d2e6'; c.lineWidth = 6; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }, { repeat: true });
  mesh(geo.plane(6.2, 0.75), toon(0xffffff, { map: tileT.tex, uvScale: [10, 1.2] }), { parent: sc, pos: [-2.2, 0.98, -1.61], cast: false });
  const cab = toon(0xf6c544), cabD = toon(0xe3ae2c), top = toon(C.cream), knob = toon(C.cream);
  rb(sc, cab, 6.2, 0.56, 0.72, -2.2, 0.28, -1.26, 0.03);
  rb(sc, top, 6.3, 0.06, 0.8, -2.2, 0.59, -1.24, 0.025);
  for (let i = 0; i < 6; i++) { const x = -4.8 + i * 1.04; rb(sc, cabD, 0.92, 0.42, 0.03, x, 0.28, -0.895, 0.02); sp(sc, knob, 0.03, x + 0.32, 0.4, -0.87); }
  rb(sc, cab, 3.0, 0.62, 0.42, -0.9, 1.78, -1.4, 0.03);
  for (let i = 0; i < 3; i++) { rb(sc, cabD, 0.9, 0.5, 0.03, -1.9 + i, 1.78, -1.185, 0.02); sp(sc, knob, 0.03, -1.6 + i, 1.62, -1.165); }
  R.window = windowWall({ view: time === 'night' ? 'night' : time === 'evening' ? 'sunset' : 'day', w: 1.1, h: 0.9, curtains: false, parent: sc, pos: [-3.3, 1.75, -1.6] });
  const fr = fridge({ parent: sc, pos: [1.42, 0, -1.2] });
  R.fridge = fr.root; R.fscreen = fr.screen; R.hatch = fr.hatch; R.lock = fr.lock; R.fridgeOpen = fr.setOpen; R.setLock = fr.setLock; R.fridgeDoor = fr.door;
  const cm = coffeeMachine({ parent: sc, pos: [-0.95, 0.62, -1.25] });
  R.coffee = cm.root; R.cscreen = cm.screen;
  const mug = R.mug = group({ parent: sc, pos: [-0.95, 0.76, -1.11], scale: 1.3 });
  cy(mug, toon(C.blue, { spec: 0.3 }), 0.075, 0.065, 0.15, 0, 0.075, 0);
  cy(mug, toon(0x5a3420, { flat: 0.4 }), 0.062, 0.062, 0.01, 0, 0.148, 0, { cast: false });
  mesh(geo.torus(0.045, 0.014, 6, 14), toon(C.blue), { parent: mug, pos: [-0.085, 0.075, 0] });
  R.steam = [0, 1, 2].map(() => mesh(geo.sphere(1, 12, 8), toon(C.white, { transparent: true, opacity: 0.5, flat: 0.8, rim: 0 }), { parent: mug, cast: false, scale: 0.001 }));
  R.setSteam = (t, on = 1) => R.steam.forEach((m, i) => { const ph = (t * 0.7 + i / 3) % 1; m.position.set(Math.sin(ph * 6 + i) * 0.02, 0.17 + ph * 0.28, 0); m.scale.setScalar(0.025 + ph * 0.035); m.material.uniforms.uOpacity.value = Math.sin(ph * PI) * 0.5 * on; });
  R.setSteam(0.4);
  // laptop + inbox canvas
  const lp = R.laptop = group({ parent: sc, pos: [0.42, 0.62, -1.26], rot: [0, -0.22, 0], scale: 1.85 });
  rb(lp, toon(C.grey, { spec: 0.3 }), 0.62, 0.03, 0.42, 0, 0.015, 0.05, 0.012);
  const lid = group({ parent: lp, pos: [0, 0.03, -0.16], rot: [-0.22, 0, 0] });
  rb(lid, toon(C.grey, { spec: 0.3 }), 0.62, 0.42, 0.025, 0, 0.21, 0, 0.012);
  R.inbox = canvasTex(800, 520, (c, w, h) => { c.fillStyle = '#eef4ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#3d5afe'; c.fillRect(0, 0, w, 100); text(c, 'inbox', 120, 52, 56, '#fff'); for (let i = 0; i < 4; i++) { c.fillStyle = '#fff'; c.fillRect(30, 124 + i * 96, w - 60, 80); c.fillStyle = ['#ff7b6b', '#ffd166', '#18b7a6', '#9b5de5'][i]; c.beginPath(); c.arc(76, 164 + i * 96, 26, 0, 7); c.fill(); c.fillStyle = '#c9ced8'; c.fillRect(124, 148 + i * 96, 340 + 60 * (i % 3), 30); text(c, 'sent ✓', w - 120, 166 + i * 96, 34, '#2fbfae'); } }, { dynamic: true });
  mesh(geo.plane(0.57, 0.37), toon(C.white, { map: R.inbox.tex, flat: 1, rim: 0 }), { parent: lid, pos: [0, 0.21, 0.014], cast: false });
  R.lapGlow = glow(C.glass, 1.6, 0.22, { parent: lid, pos: [0, 0.2, 0.2] });
  const ts = group({ parent: sc, pos: [-2.25, 0.62, -1.25] });
  rb(ts, toon(0x7fd1c2, { spec: 0.3 }), 0.42, 0.26, 0.24, 0, 0.13, 0, 0.07);
  for (const s of [-1, 1]) rb(ts, toon(C.panel), 0.3, 0.02, 0.05, 0, 0.262, s * 0.05, 0.008);
  R.toaster = ts;
  const bowl = group({ parent: sc, pos: [-3.4, 0.62, -1.2] });
  sp(bowl, toon(C.periwinkle), 0.2, 0, 0.1, 0, { scale: [1, 0.5, 1] });
  [[0xff5a4d, -0.07, 0.17, 0.02], [0xffc83d, 0.07, 0.17, -0.02], [0xff8a3d, 0, 0.23, 0.03]].forEach(([c, x, y, z]) => sp(bowl, toon(c), 0.075, x, y, z));
  plant({ parent: sc, pos: [3.2, 0, -0.9], scale: 1.3 });
  const ph = R.phone = group({ parent: sc }); ph.visible = false;
  rb(ph, toon(C.panel, { spec: 0.4 }), 0.2, 0.36, 0.035, 0, 0, 0, 0.03);
  mesh(geo.plane(0.165, 0.31), toon(0xdff3ff, { flat: 1, rim: 0 }), { parent: ph, pos: [0, 0, 0.019], cast: false });
  R.phoneGlow = glow(C.glass, 0.9, 0.3, { parent: ph, pos: [0, 0, 0.08] });
  const pn = R.holo = group({ parent: sc }); pn.visible = false;
  rb(pn, toon(C.panel, { flat: 0.6, rim: 0 }), 1.66, 1.1, 0.04, 0, 0, -0.03, 0.06, { cast: false });
  mesh(geo.plane(1.56, 1.014), toon(C.white, { map: R.inbox.tex, flat: 1, rim: 0 }), { parent: pn, cast: false });
  R.panelGlow = glow(C.sky, 4.2, 0, { parent: pn, pos: [0, 0, -0.12] });
  R.dots = [0, 1, 2].map(() => mesh(geo.sphere(1, 14, 10), toon(C.panel, { flat: 0.6, rim: 0 }), { parent: sc, cast: false, scale: 0.001 }));
  R.broc = group({ parent: sc }); R.broc.visible = false;
  cy(R.broc, toon(C.lime), 0.035, 0.05, 0.15, 0, 0, 0);
  [[0, 0.13, 0, 0.09], [0.07, 0.1, 0.02, 0.07], [-0.07, 0.1, 0.01, 0.07], [0.02, 0.1, 0.07, 0.065], [-0.02, 0.11, -0.06, 0.065]].forEach(([x, y, z, r]) => sp(R.broc, toon(0x3f9d4b), r, x, y, z));
  if (o.lock) R.setLock(1); else R.setLock(0);
  if (time === 'night') { glow(C.mint, 2.2, 0.22, { parent: sc, pos: [1.5, 1.68, -0.6] }); R.fscreen.face(0, { glow: 0.45 }); }
  R.anchors = { center: [0.25, 0, -0.2], fridge: [0.75, 0, -0.35], coffee: [-0.95, 0, -0.55], counter: [-2.2, 0, -0.55], front: [0.3, 0, 0.7], counterTop: [-1.6, 0.62, -1.15] };
  R.cams = {
    wide: C3([0.3, 1.25, 5.0], [0.2, 0.95, -0.6], 31), coffee: C3([-0.35, 1.0, 2.35], [-0.28, 0.86, -1.0], 30),
    email: C3([-0.02, 1.06, 3.4], [-0.08, 0.98, -0.6], 30), fridge: C3([0.4, 1.02, 3.65], [0.86, 0.98, -0.5], 30),
  };
  return R;
}

// ───────────────────────── living room ─────────────────────────
/** time: 'day' | 'evening' | 'night'. Sofa (left) and TV on a stand (right) angle toward each other. */
export function livingRoom(S, o = {}) {
  const sc = S.scene, time = o.time || 'day', night = time === 'night';
  const rm = room(S, { w: 11, wallZ: -1.9, wall: 0xd9795a, wall2: 0xc4664c, floor: 'wood', look: LOOKS[time], light: { focus: [0, 0.6, 0.2], size: 5.2 } });
  const R = { room: rm };
  R.window = rm.addToWall(windowWall({ view: night ? 'night' : time === 'evening' ? 'sunset' : 'day', w: 1.6, h: 1.15, curtainColor: 0x6f9e7a }), -0.45, 1.85);
  rm.addToWall(poster({ text: 'relax', bg: 0x6f9e7a, w: 0.6, h: 0.72 }), -2.6, 2.05);
  rm.addToWall(wallClock({ time: time === 'day' ? [2, 0] : [9, 30], color: C.teal }), 1.0, 2.35);
  R.rug = rug({ parent: sc, pos: [-0.1, 0, 0.45], w: 3.8, d: 2.2, color: 0x7ba884, color2: 0xa9caa0 });
  R.sofa = sofa({ parent: sc, pos: [-1.2, 0, -0.45], rot: [0, 0.4, 0], w: 1.95, color: 0x5e8f6c, accent: C.yellow });
  const t = tv({ parent: sc, pos: [1.65, 0, -0.75], rot: [0, -0.55, 0], w: 1.55, h: 0.9, stand: true });
  R.tv = t.screen; R.tvGroup = t.root;
  const table = group({ parent: sc, pos: [-0.5, 0, 0.75], rot: [0, 0.4, 0] });
  rb(table, toon(C.woodL), 0.95, 0.07, 0.5, 0, 0.3, 0, 0.03);
  for (const x of [-0.4, 0.4]) for (const z of [-0.18, 0.18]) cy(table, toon(C.woodD), 0.035, 0.028, 0.27, x, 0.135, z);
  R.table = table;
  R.pizza = pizzaBoxes({ parent: table, pos: [0.2, 0.335, 0], n: o.pizza || 1, scale: 0.85 });
  if (o.pizza === 0) R.pizza.visible = false;
  R.lamp = floorLamp({ parent: sc, pos: [-2.75, 0, -1.3], on: time === 'day' ? 0 : 1 });
  plant({ parent: sc, pos: [0.3, 0, -1.55], kind: 'tall', scale: 1.0 });
  shelf({ parent: sc, pos: [3.2, 0, -1.7], w: 0.9, levels: 3 });
  plant({ parent: sc, pos: [3.2, 1.4, -1.7], kind: 'cactus', scale: 0.45 });
  if (night) R.tvLight = glow(0x7fd8ff, 3.6, 0.2, { parent: sc, pos: [1.2, 1.1, 0] });
  const sw = (lx, lz) => { R.sofa.updateMatrixWorld(true); const v = R.sofa.localToWorld(V3(lx, 0.44, lz)); return { pos: [v.x, v.y, v.z], yaw: 0.4 }; };
  R.anchors = { sofaL: sw(0.38, 0.14), sofaR: sw(-0.38, 0.14), sofaMid: sw(0, 0.14), stand: [0.35, 0, 0.55], tvFront: [1.0, 0, 0.3], window: [-0.45, 0, -1.3], floor: [0.7, 0, 1.1], tableTop: [-0.7, 0.34, 0.83] };
  R.cams = {
    wide: C3([0.1, 1.55, 5.7], [0, 0.85, -0.3], 32), sofa: C3([-0.5, 1.25, 3.6], [-1.1, 0.85, -0.4], 30),
    tv: C3([0.3, 1.35, 3.0], [1.6, 0.95, -0.75], 30), overShoulder: C3([-2.9, 2.1, 2.6], [0.6, 0.85, -0.6], 36),
  };
  return R;
}

// ───────────────────────── office ─────────────────────────
function workstation(sc, x, z, o = {}) {
  const g = group({ parent: sc, pos: [x, 0, z], rot: [0, o.yaw ?? 0, 0] });
  desk({ parent: g, pos: [0, 0, 0.3], w: o.w ?? 1.35, legColor: 0x5d6f96, color: 0xe9eef6 });
  const ch = officeChair({ parent: g, pos: [0, 0, -0.3], color: o.chair ?? 0xffc83d });
  const mon = monitor({ parent: g, pos: [0.43, 0.66, 0.3], rot: [0, o.monYaw ?? PI + 0.75, 0], w: 0.56, h: 0.38 });
  rb(g, toon(C.panelL), 0.34, 0.025, 0.13, 0.02, 0.672, 0.14, 0.01, { cast: false });
  return { g, chair: ch, monitor: mon };
}
export function office(S, o = {}) {
  const sc = S.scene, night = o.time === 'night';
  const rm = room(S, { w: 12, wallZ: -3.2, wall: 0xaebbd4, wall2: 0x9aa9c6, floor: 'carpet', look: night ? NIGHT : { lightCol: 0xfff8ee, shadeCol: 0xb0b4e4, rimCol: 0xfff0c0 }, light: { focus: [0, 0.6, -0.5], size: 6 } });
  const R = { room: rm };
  R.windows = [-2.7, 0, 2.7].map((x) => rm.addToWall(windowWall({ view: night ? 'cityNight' : 'city', w: 2.1, h: 1.45, curtains: false }), x, 1.55));
  rm.addToWall(poster({ text: o.sign ?? 'teamwork!', bg: 0xffc83d, color: 0x2a2d45, w: 2.0, h: 0.42, res: 512 }), 0, 2.7);
  const approveOn = o.approve !== false;
  const hero = workstation(sc, 0, 0.3, { w: 1.6, monYaw: -0.75 });
  R.monitor = hero.monitor.screen; R.chair = hero.chair;
  hero.monitor.root.position.set(0.55, 0.66, 0.34);
  if (approveOn) R.button = bigButton({ parent: hero.g, pos: [-0.38, 0.66, 0.36], label: o.buttonLabel ?? 'approve' });
  R.desks = [[-2.3, -0.7, 0.25], [2.3, -0.7, -0.25], [-1.15, -2.1, 0.1], [1.15, -2.1, -0.1]].slice(0, o.desks ?? 4).map(([x, z, yaw], i) => {
    const w = workstation(sc, x, z, { yaw, chair: i % 2 ? 0x5d6f96 : 0xffc83d, monYaw: x > 0 ? -0.7 : 0.7 });
    w.monitor.root.position.x = x > 0 ? 0.43 : -0.43;
    return w;
  });
  R.cooler = waterCooler({ parent: sc, pos: [-3.6, 0, -2.4] });
  filingCabinet({ parent: sc, pos: [3.55, 0, -2.7] });
  plant({ parent: sc, pos: [3.55, 1.08, -2.7], scale: 0.45 });
  plant({ parent: sc, pos: [-4.4, 0, -2.2], kind: 'tall', scale: 1.1 });
  trashBin({ parent: sc, pos: [1.15, 0, 0.5] });
  R.anchors = { deskSeat: seatA(0, 0.02), deskSide: [-1.25, 0, 0.6], front: [0.5, 0, 1.6], cooler: [-3.0, 0, -1.9], deskTop: [0.1, 0.66, 0.65],
    seats: [seatA(0, 0.02), ...R.desks.map((w) => { const v = V3(0, 0.42, -0.28).applyEuler(w.g.rotation).add(w.g.position); return { pos: [v.x, v.y, v.z], yaw: w.g.rotation.y }; })] };
  R.cams = { wide: C3([0.6, 2.2, 6.2], [0, 0.85, -0.8], 34), desk: C3([0, 1.3, 3.5], [0, 0.95, 0.2], 30), side: C3([-3.0, 1.6, 3.6], [0, 0.8, -0.3], 32), button: C3([-0.55, 1.35, 2.1], [-0.3, 0.78, 0.6], 30) };
  return R;
}

// ───────────────────────── long-table helper ─────────────────────────
/** seats around a table along X: two ends, far side faces the camera, a few on the near side */
function tableSeats(n, z0, halfD, sp = 0.82) {
  const rest = n - 2, far = Math.min(rest, 7), near = rest - far, len = Math.max(far, near, 2) * sp + 0.1;
  const seats = [];
  for (let i = 0; i < far; i++) seats.push({ ...seatA((i - (far - 1) / 2) * sp, z0 - halfD - 0.22), place: [(i - (far - 1) / 2) * sp, 0.66, z0 - halfD + 0.24], side: 'far' });
  for (const s of [-1, 1]) seats.push({ ...seatA(s * (len / 2 + 0.26), z0, -s * PI / 2), place: [s * (len / 2 - 0.22), 0.66, z0], side: s < 0 ? 'left' : 'right' });
  const nsp = near > 1 ? Math.min(1.8, (len - 1) / (near - 1)) : 0;
  for (let i = 0; i < near; i++) { const x = (i - (near - 1) / 2) * nsp; seats.push({ ...seatA(x, z0 + halfD + 0.22, PI), place: [x, 0.66, z0 + halfD - 0.24], side: 'near' }); }
  return { seats, len };
}

// ───────────────────────── meeting room ─────────────────────────
export function meetingRoom(S, o = {}) {
  const sc = S.scene, n = clamp(o.seats ?? 8, 6, 12);
  const rm = room(S, { w: 12, wallZ: -2.9, wall: 0x3f8f97, wall2: 0x347a84, floor: 'carpet', baseboard: 0x2a5f68, look: { lightCol: 0xfff6ea, shadeCol: 0xa9b0e0, rimCol: 0xd8fbff }, light: { focus: [0, 0.6, -0.6], size: 6 } });
  const R = { room: rm };
  const scr = screen(rm.root, 2.3, 1.15, { pos: [0, 2.0, -2.84], res: 512, pad: 0.1, frame: C.ink });
  R.screen = scr;
  // glass wall panels
  for (const s of [-1, 1]) {
    rm.addToWall(windowWall({ view: 'city', w: 1.3, h: 1.6, curtains: false, frame: C.steel }), s * 2.5, 1.6);
  }
  const d = door({ parent: sc, pos: [4.35, 0, -2.9], color: 0x8fd4d8, frame: C.steel, outside: 'day' });
  R.door = d;
  const { seats, len } = tableSeats(n, -0.45, 0.55);
  diningTable({ parent: sc, pos: [0, 0, -0.45], w: len, d: 1.1, color: 0xe7c9a0, legColor: 0x2a5f68 });
  R.chairs = seats.map((a) => chairAt(sc, a, { color: 0xef8a62, legColor: C.charcoal }));
  plant({ parent: sc, pos: [-4.3, 0, -2.2], kind: 'tall', scale: 1.15 });
  R.cooler = waterCooler({ parent: sc, pos: [-3.6, 0, -2.5] });
  R.anchors = { seats, head: [0, 0, -2.3], front: [0, 0, 1.4], door: [4.35, 0, -2.3], tableTop: [0, 0.66, -0.45] };
  const k = Math.max(1, len / 5);
  R.cams = { wide: C3([0, 2.5, 5.6 * k], [0, 0.85, -0.7], 33), side: C3([-4.6 * k, 2.3, 3.6 * k], [0, 0.75, -0.6], 34), screen: C3([0, 1.5, 3.4], [0, 1.6, -2.6], 32), close: C3([0.9, 1.45, 3.2], [0, 0.9, -1], 30) };
  return R;
}

// ───────────────────────── boss office ─────────────────────────
export function bossOffice(S, o = {}) {
  const sc = S.scene, night = o.time === 'night';
  const rm = room(S, { w: 10, wallZ: -2.3, wall: 0x6b4a86, wall2: 0x5a3d74, floor: 0x8a4a5a, baseboard: 0xd9b25a, look: night ? NIGHT : EVENING, light: { focus: [0, 0.6, -0.4], size: 5.2 } });
  const R = { room: rm };
  R.window = rm.addToWall(windowWall({ view: night ? 'cityNight' : 'city', w: 3.0, h: 1.7, curtains: false, frame: 0xd9b25a }), 0, 1.7);
  rug({ parent: sc, pos: [0, 0, 0.1], w: 4, d: 2.6, round: false, color: 0xd9b25a, color2: 0xa8394a });
  const d = desk({ parent: sc, pos: [0, 0, 0.05], w: 2.1, d: 0.85, color: 0x7a3f2a, legColor: 0x5e2f22 });
  rb(d, toon(0x5e2f22), 1.9, 0.5, 0.05, 0, 0.34, 0.38, 0.015);
  cy(d, toon(C.gold, { spec: 0.5 }), 0.13, 0.13, 0.03, 0, 0.36, 0.42, { rot: [PI / 2, 0, 0] });
  const ch = officeChair({ parent: sc, pos: [0, 0, -0.65], color: 0xa8394a });
  rb(ch.top, toon(0xa8394a), 0.62, 0.5, 0.13, 0, 1.02, -0.28, 0.07);
  R.chair = ch;
  R.button = bigButton({ parent: sc, pos: [-0.45, 0.66, 0.2], label: o.buttonLabel ?? 'let AI handle it', scale: 1.2 });
  const mon = monitor({ parent: sc, pos: [0.7, 0.66, 0.0], rot: [0, -0.7, 0] });
  R.monitor = mon.screen;
  // trophy shelf
  const sh = R.trophies = group({ parent: sc, pos: [-2.75, 0, -2.0] });
  shelf({ parent: sh, w: 1.3, levels: 3, books: false, color: 0x7a3f2a });
  const gold = toon(C.gold, { spec: 0.6 });
  for (let k = 0; k < 3; k++) for (let i = 0; i < 3 - (k % 2); i++) {
    const s = 0.8 + 0.3 * hash(k * 5 + i), t = group({ parent: sh, pos: [(i - (2 - (k % 2)) / 2) * 0.36, 0.07 + k * 0.44, 0.02], scale: s });
    rb(t, toon(C.charcoal), 0.14, 0.06, 0.12, 0, 0.03, 0, 0.012); cy(t, gold, 0.02, 0.03, 0.1, 0, 0.11, 0); cy(t, gold, 0.09, 0.035, 0.13, 0, 0.21, 0);
  }
  plant({ parent: sc, pos: [3.7, 0, -1.7], kind: 'tall', scale: 1.2 });
  rm.addToWall(poster({ text: '#1\nboss', bg: 0x2a2d45, color: 0xffc83d, frame: 0xd9b25a, w: 0.7, h: 0.82 }), 2.75, 2.05);
  R.anchors = { deskSeat: seatA(0, -0.62), deskSide: [-1.5, 0, 0.2], visitor: [1.45, 0, 0.9], window: [1.2, 0, -1.7], deskTop: [0.2, 0.66, 0.15], button: [-0.45, 0.8, 0.2] };
  R.cams = { wide: C3([0.3, 1.7, 5.6], [-0.1, 0.95, -0.5], 33), desk: C3([0, 1.35, 3.3], [0, 0.95, -0.2], 30), button: C3([-0.9, 1.3, 1.9], [-0.4, 0.82, 0.1], 30), low: C3([-1.2, 0.75, 3.6], [0.1, 1.1, -0.5], 34) };
  return R;
}

// ───────────────────────── doctor ─────────────────────────
export function doctorOffice(S, o = {}) {
  const sc = S.scene;
  const rm = room(S, { w: 10, wallZ: -2.0, wall: 0xdcebdc, wall2: 0xf0b9c4, floor: 'tile', baseboard: 0xe58aa0, look: { lightCol: 0xfff6ee, shadeCol: 0xc6b4e2, rimCol: 0xffd6dc, exposure: 0xf6f4f4 }, light: { focus: [0, 0.6, -0.4], size: 5.2 } });
  const R = { room: rm };
  // wainscot
  mesh(geo.box(10, 0.75, 0.02), toon(0xf2a9b8, { rim: 0 }), { parent: rm.root, pos: [0, 0.37, -1.99], cast: false });
  R.bed = examBed({ parent: sc, pos: [-1.55, 0, -1.4], color: 0x6fb8e8 });
  rm.addToWall(poster({ w: 0.65, h: 0.82, draw: (c, w, h) => { c.fillStyle = '#fff3e0'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff6f7d'; const x = w / 2, y = h * 0.45, s = w * 0.2; c.beginPath(); c.arc(x - s * 0.8, y - s * 0.5, s, 0, 7); c.arc(x + s * 0.8, y - s * 0.5, s, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - s * 1.72, y - s * 0.12); c.lineTo(x, y + s * 1.7); c.lineTo(x + s * 1.72, y - s * 0.12); c.fill(); c.fillStyle = '#3b2a2a'; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * s * 0.6, y - s * 0.3, s * 0.13, 0, 7); c.fill(); } c.strokeStyle = '#3b2a2a'; c.lineWidth = w * 0.02; c.beginPath(); c.arc(x, y, s * 0.35, 0.5, 2.64); c.stroke(); text(c, 'be kind to\nyour heart', x, h * 0.84, h * 0.085, '#3b2a2a', w * 0.9); } }), -2.35, 1.8);
  rm.addToWall(poster({ text: 'drink\nwater', bg: 0x5aa8e8, w: 0.6, h: 0.72 }), -1.4, 1.85);
  R.door = door({ parent: sc, pos: [2.85, 0, -2.0], color: 0xf2a9b8, outside: 'day' });
  R.doorScreen = screen(rm.root, 0.8, 0.26, { pos: [2.85, 2.15, -1.94], res: 384 });
  R.doorScreen.draw((c, w, h) => text(c, 'come in', w / 2, h / 2, h * 0.55, css(C.mint), w * 0.9));
  desk({ parent: sc, pos: [0.85, 0, -0.55], rot: [0, -0.3, 0], w: 1.25, color: 0xfbf7ef, legColor: 0xe58aa0, panel: false });
  const mon = monitor({ parent: sc, pos: [1.05, 0.66, -0.62], rot: [0, -0.45, 0], w: 0.6, h: 0.4 });
  R.monitor = mon.screen;
  rb(sc, toon(C.cream), 0.3, 0.1, 0.22, 0.45, 0.71, -0.4, 0.03);
  R.paper = rb(sc, toon(C.white), 0.2, 0.008, 0.26, 0.45, 0.768, -0.34, 0.003, { rot: [0, -0.3, 0] });
  R.chair = officeChair({ parent: sc, pos: [0.65, 0, -1.2], color: 0x5aa8e8 });
  R.stool = stool({ parent: sc, pos: [-0.35, 0, 0.2], color: 0xe58aa0 });
  plant({ parent: sc, pos: [-3.3, 0, -1.4], kind: 'cactus', scale: 1.1 });
  filingCabinet({ parent: sc, pos: [1.9, 0, -1.7], color: 0xf2a9b8, drawers: 2 });
  R.anchors = { doctorSeat: seatA(0.65, -1.18, 0), patientSeat: seatA(-0.35, 0.2, 0.6), bedSit: seatA(-1.45, -1.2, 0, 0.62), door: [2.85, 0, -1.4], stand: [-0.9, 0, 0.6], deskTop: [0.6, 0.66, -0.5] };
  R.cams = { wide: C3([0.2, 1.6, 5.5], [0, 0.9, -0.6], 33), desk: C3([0.1, 1.35, 3.0], [0.6, 0.9, -0.7], 32), patient: C3([-1.2, 1.25, 3.2], [-0.6, 0.85, -0.3], 32), door: C3([1.6, 1.4, 3.2], [2.3, 1.1, -1.6], 34) };
  return R;
}

// ───────────────────────── classroom ─────────────────────────
function kidDesk(sc, a, i) {
  const g = group({ parent: sc, pos: [a.pos[0], 0, a.pos[2]], rot: [0, a.yaw, 0] });
  chair({ parent: g, color: [0xef6f6c, 0x3d8ee8, 0x3fae6a][i % 3], legColor: C.steel });
  desk({ parent: g, pos: [0, 0, 0.45], w: 0.8, d: 0.46, color: 0xf0c98a, legColor: 0x8d97a8, panel: false });
  return g;
}
/** desks: 'camera' (pupils face us) | 'board' | 'none'. variant: 'future' = beanbags, tree, plants. */
export function classroom(S, o = {}) {
  const sc = S.scene, fut = o.variant === 'future';
  const rm = room(S, { w: 11, wallZ: -2.9, wall: fut ? 0xf7dc96 : 0xffcf5c, wall2: 0xf2b944, floor: fut ? 0x8ec98a : 'wood', baseboard: 0x9a6240, look: { lightCol: 0xfff6e4, shadeCol: 0xc0aee6, rimCol: 0xffe0a0 }, light: { focus: [0, 0.6, -0.6], size: 6 } });
  const R = { room: rm };
  const bb = rm.addToWall(blackboard({ w: 2.7, h: 1.25, text: o.text }), 0, 1.5);
  R.board = bb.screen;
  // alphabet banner
  const banner = group({ parent: rm.root, pos: [0, 2.55, -2.87] });
  card(banner, 6.4, 0.3, (c, w, h) => { const cols = ['#e8453c', '#3d5afe', '#3fae6a', '#9b5de5']; for (let i = 0; i < 13; i++) { const x = i * w / 13; c.fillStyle = '#fbf7ef'; c.fillRect(x + 4, 2, w / 13 - 8, h - 4); text(c, 'Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm'.split(' ')[i], x + w / 26, h / 2, h * 0.55, cols[i % 4]); } }, { res: 1024 });
  R.window = rm.addToWall(windowWall({ view: 'day', w: 1.1, h: 1.2, curtainColor: 0x3fae6a }), -3.0, 1.55);
  rm.addToWall(wallClock({ time: [10, 5] }), 2.1, 2.0);
  rm.addToWall(poster({ text: 'you can\ndo it!', bg: 0x3d8ee8, w: 0.8, h: 0.8 }), 3.0, 1.5);
  R.teacherDesk = desk({ parent: sc, pos: [2.45, 0, -1.7], rot: [0, -0.35, 0], w: 1.2, color: 0x9a6240, legColor: 0x84512f });
  sp(sc, toon(C.red, { spec: 0.4 }), 0.09, 2.2, 0.75, -1.65, { scale: [1, 0.92, 1] });
  [C.skyD, C.green, C.coral].forEach((c, i) => rb(sc, toon(c), 0.3, 0.06, 0.22, 2.7, 0.69 + i * 0.062, -1.75, 0.01, { rot: [0, hash(i) * 0.5, 0] }));
  const mode = o.desks ?? (fut ? 'none' : 'camera'), seats = [];
  if (mode !== 'none') {
    const yaw = mode === 'board' ? PI : 0, back = mode === 'board' ? -1 : 1;
    for (const [z, xs] of [[-1.15, [-1.35, 0, 1.35]], [0.45, [-2.0, -0.68, 0.68, 2.0]]]) for (const x of xs) seats.push({ ...seatA(x, z, yaw), place: [x, 0.66, z + back * 0.45] });
    R.desks = seats.map((a, i) => kidDesk(sc, a, i));
  }
  if (fut) {
    const bag = [0xef6f6c, 0x9b5de5, 0x3d8ee8, 0xf08a52];
    [[-1.7, -0.3], [-0.6, 0.7], [0.8, 0.5], [1.8, -0.4]].forEach(([x, z], i) => { const m = toon(bag[i]); sp(sc, m, 0.42, x, 0.2, z, { scale: [1, 0.55, 1] }); sp(sc, m, 0.28, x, 0.42, z - 0.22, { scale: [1.1, 1, 0.6] }); seats.push({ ...seatA(x, z + 0.06, 0, 0.42), place: [x, 0.42, z + 0.4] }); });
    const tree = group({ parent: sc, pos: [-1.9, 0, -1.6] });
    cy(tree, toon(C.wood), 0.14, 0.22, 1.6, 0, 0.8, 0);
    [[0, 2.0, 0, 0.62], [-0.5, 1.75, 0.1, 0.4], [0.52, 1.78, -0.05, 0.42], [0.1, 2.45, 0, 0.36]].forEach(([x, y, z, r]) => sp(tree, toon(C.grass), r, x, y, z));
    for (const [x, k] of [[-3.6, 'tall'], [-2.7, 'bush'], [3.5, 'tall'], [-4.2, 'cactus']]) plant({ parent: sc, pos: [x, 0, -2.3], kind: k, scale: 1.1 });
  }
  R.anchors = { seats, teacher: [1.55, 0, -1.9], board: [-0.4, 0, -2.2], front: [0, 0, 1.6], teacherSeat: seatA(2.55, -2.1, -0.35) };
  R.cams = { wide: C3([0.3, 2.3, 6.4], [0, 0.9, -0.9], 34), board: C3([0, 1.35, 2.6], [0, 1.3, -2.8], 34), kids: C3([-2.4, 1.7, 3.8], [0, 0.75, -0.4], 32), desk: C3([0.68, 1.4, 3.4], [0.68, 0.8, 0.5], 30) };
  return R;
}

// ───────────────────────── restaurant ─────────────────────────
export function restaurant(S, o = {}) {
  const sc = S.scene, n = clamp(o.seats ?? 11, 4, 11);
  const rm = room(S, { w: 13, wallZ: -2.8, wall: 0x9e2f3c, wall2: 0x84242f, floor: 'wood', baseboard: 0x5e2f22, look: { ...EVENING, lightCol: 0xffe0b4, exposure: 0xfaf2ea }, light: { dir: [-0.3, 0.85, 0.5], focus: [0, 0.6, -0.5], size: 6 } });
  const R = { room: rm };
  mesh(geo.box(13, 0.9, 0.04), toon(0x6e3a26, { rim: 0 }), { parent: rm.root, pos: [0, 0.45, -2.78], cast: false });
  mesh(geo.box(13, 0.07, 0.08), toon(0xd9a86c), { parent: rm.root, pos: [0, 0.93, -2.76], cast: false });
  for (const x of [-3.2, 3.2]) rm.addToWall(windowWall({ view: 'cityNight', w: 1.1, h: 1.1, curtainColor: 0xd9a03a }), x, 1.85);
  rm.addToWall(poster({ text: 'bon\nappétit', bg: 0xf3e2c0, color: 0x7a2030, frame: 0xd9a03a, w: 1.1, h: 0.8 }), 0, 2.0);
  const { seats, len } = tableSeats(n, -0.4, 0.55);
  diningTable({ parent: sc, pos: [0, 0, -0.4], w: len, d: 1.1, color: 0xf6ecd8, legColor: 0x5e2f22 });
  rb(sc, toon(0xc9394a), len * 0.96, 0.008, 0.32, 0, 0.664, -0.4, 0.003, { cast: false });
  const plate = toon(C.white), rimm = toon(0x3d8ee8), glassM = toon(C.glass, { spec: 0.7 }), steel = toon(C.steel);
  R.plates = seats.map((a) => {
    const g = group({ parent: sc, pos: a.place, rot: [0, a.yaw, 0] });
    cy(g, rimm, 0.15, 0.13, 0.014, 0, 0.007, 0, { cast: false }); cy(g, plate, 0.115, 0.115, 0.018, 0, 0.01, 0, { cast: false });
    rb(g, steel, 0.028, 0.01, 0.2, -0.19, 0.006, 0, 0.004, { cast: false }); cy(g, glassM, 0.045, 0.033, 0.11, 0.2, 0.055, 0.1);
    return g;
  });
  R.chairs = seats.map((a) => chairAt(sc, a, { color: 0x7a4a2a, legColor: 0x5e2f22 }));
  R.lamps = [-1.6, 1.6].map((x) => pendantLamp({ parent: sc, pos: [x, 1.9, -0.55], color: 0xd9a03a }));
  for (const x of [-1.7, 0, 1.3]) { cy(sc, toon(C.cream), 0.028, 0.028, 0.16, x + 0.42, 0.74, -0.4); glow(0xffb45a, 0.3, 0.8, { parent: sc, pos: [x + 0.42, 0.86, -0.38] }); }
  plant({ parent: sc, pos: [-4.6, 0, -2.2], kind: 'tall', scale: 1.2 }); plant({ parent: sc, pos: [4.6, 0, -2.2], kind: 'tall', scale: 1.2 });
  R.anchors = { seats, waiter: [len / 2 + 1.1, 0, 0.4], front: [0, 0, 1.4], tableTop: [0, 0.67, -0.4] };
  R.cams = { wide: C3([0, 2.5, 6.2], [0, 0.9, -0.6], 34), along: C3([-5.4, 2.2, 3.0], [0, 0.75, -0.6], 34), top: C3([0, 5.0, 4.0], [0, 0.4, -0.5], 36), close: C3([-0.8, 1.5, 3.2], [-0.4, 0.85, -0.9], 32) };
  return R;
}

// ───────────────────────── café ─────────────────────────
export function cafe(S, o = {}) {
  const sc = S.scene, time = o.time || 'day';
  const rm = room(S, { w: 10, wallZ: -2.6, wall: 0xf3e3c2, wall2: 0x8f9a58, floor: 'tile', baseboard: 0x6e7a3e, look: LOOKS[time], light: { focus: [0, 0.6, -0.4], size: 5.2 } });
  const R = { room: rm };
  mesh(geo.box(10, 0.95, 0.04), toon(0x8f9a58, { rim: 0 }), { parent: rm.root, pos: [0, 0.47, -2.58], cast: false });
  R.window = rm.addToWall(windowWall({ view: time === 'night' ? 'cityNight' : time === 'evening' ? 'sunset' : 'city', w: 2.0, h: 1.45, curtainColor: 0x8f9a58 }), -1.5, 1.65);
  R.menu = rm.addToWall(blackboard({ w: 1.2, h: 0.75, text: 'coffee  3\ncake  4' }), 1.95, 2.0).screen;
  const ct = counter({ parent: sc, pos: [2.1, 0, -2.0], w: 1.9, color: 0x6e7a3e });
  R.machine = coffeeMachine({ parent: ct, pos: [0.45, 0.62, -0.05] }).screen;
  for (const [x, c] of [[-0.6, C.coral], [-0.25, C.yellow]]) { cy(ct, toon(C.cream), 0.15, 0.16, 0.03, x, 0.635, 0, {}); sp(ct, toon(c), 0.12, x, 0.67, 0, { scale: [1, 0.7, 1] }); }
  R.table = roundTable({ parent: sc, pos: [0, 0, 0.1], r: 0.44, color: C.cream });
  const seats = [{ ...seatA(-0.72, 0.1, PI / 2 - 0.45), place: [-0.22, 0.66, 0.12] }, { ...seatA(0.72, 0.1, -PI / 2 + 0.45), place: [0.22, 0.66, 0.12] }];
  R.chairs = seats.map((a) => chairAt(sc, a, { color: 0xc9654a }));
  R.cups = seats.map((a) => { const g = group({ parent: sc, pos: a.place }); cy(g, toon(C.white), 0.085, 0.085, 0.012, 0, 0.006, 0, { cast: false }); cy(g, toon(C.coral), 0.055, 0.045, 0.09, 0, 0.055, 0); cy(g, toon(0x5a3420), 0.045, 0.045, 0.008, 0, 0.1, 0, { cast: false }); return g; });
  if (o.candle) { cy(sc, toon(C.cream), 0.03, 0.03, 0.2, 0, 0.76, 0.05); R.candle = glow(0xffb45a, 0.55, 0.9, { parent: sc, pos: [0, 0.9, 0.07] }); }
  else { cy(sc, toon(C.skyD), 0.035, 0.05, 0.13, 0, 0.725, -0.05); sp(sc, toon(C.pink), 0.05, 0, 0.84, -0.05); }
  R.lamp = pendantLamp({ parent: sc, pos: [0, 1.95, 0], color: 0x6e7a3e });
  plant({ parent: sc, pos: [-3.3, 0, -1.9], kind: 'tall', scale: 1.15 }); plant({ parent: sc, pos: [3.6, 0, -1.4], scale: 1.0 });
  R.anchors = { seats, seatA: seats[0], seatB: seats[1], waiter: [1.25, 0, -0.6], counter: [1.3, 0, -1.45], window: [-1.5, 0, -1.9] };
  R.cams = { wide: C3([0.1, 1.6, 5.4], [0, 0.95, -0.6], 32), two: C3([0, 1.3, 3.6], [0, 0.88, 0.1], 29), a: C3([0.9, 1.2, 2.3], [-0.55, 0.88, 0.05], 30), b: C3([-0.9, 1.2, 2.3], [0.55, 0.88, 0.05], 30) };
  return R;
}

// ───────────────────────── hallway / front door ─────────────────────────
/** Inside Mango's house looking at the front door. time: 'day' | 'night' | 'rain'. */
export function hallway(S, o = {}) {
  const sc = S.scene, time = o.time || 'day', dark = time !== 'day';
  const WZ = -1.6, DX = 0.1;
  const rm = room(S, { w: 8, wallZ: WZ, wall: 0x4f9a8c, wall2: 0xe9a35f, floor: 'wood', hole: { x: DX, w: 0.92, h: 1.76 }, look: dark ? EVENING : WARM, light: { dir: [-0.3, 0.75, 0.6], focus: [0, 0.6, 0], size: 4.5 } });
  const R = { room: rm };
  // outside: porch, hedge, sky
  const out = group({ parent: sc, pos: [DX, 0, WZ] });
  card(out, 3.4, 2.8, drawOutside(time), { flat: 1, res: 512, pos: [0, 1.2, -1.0] });
  rb(out, toon(dark ? 0x6b6f93 : 0xd9b98a), 1.8, 0.02, 1.0, 0, 0.005, -0.5, 0.008, { cast: false });
  const d = door({ parent: sc, pos: [DX, 0, WZ], outside: false, color: 0xe8453c });
  d.spill.material.opacity = 0;
  const floorGlow = glow(0xfff2c0, 2.4, 0, { parent: sc, pos: [DX, 0.35, WZ + 0.5] });
  const skyGlow = glow(0xfff6d0, 2.6, 0, { parent: sc, pos: [DX, 1.1, WZ - 0.25] });
  R.door = d;
  R.setOpen = (v) => { const k = clamp(v); d.leaf.rotation.y = -k * 1.9; const b = dark ? 0.08 : 0.5; floorGlow.material.opacity = b * k; skyGlow.material.opacity = b * 0.7 * k; d.spill.material.opacity = b * 0.35 * k; };
  R.setOpen(o.open ?? 0);
  // doormat
  const mat = group({ parent: sc, pos: [DX, 0, WZ + 0.55] });
  rb(mat, toon(0x8a5a34), 1.0, 0.03, 0.52, 0, 0.015, 0, 0.012, { cast: false });
  card(mat, 0.82, 0.38, (c, w, h) => { c.fillStyle = '#b98550'; c.fillRect(0, 0, w, h); text(c, 'hello', w / 2, h / 2, h * 0.55, '#4a2a14', w * 0.8); }, { pos: [0, 0.032, 0], rot: [-PI / 2, 0, 0] });
  R.coatRack = coatRack({ parent: sc, pos: [-1.35, 0, WZ + 0.4] });
  const bench = sideTable({ parent: sc, pos: [1.45, 0, WZ + 0.35], w: 0.75 });
  R.lamp = lamp({ parent: bench, pos: [0.17, 0.5, 0], on: dark ? 1 : 0, color: C.cream, shade: C.coral });
  sp(bench, toon(C.gold), 0.06, -0.17, 0.53, 0.05, { scale: [1.4, 0.4, 1] });
  rm.addToWall(poster({ text: 'home', bg: 0xf3c969, color: 0x2a5f55, w: 0.7, h: 0.55 }), 1.45, 1.6);
  plant({ parent: sc, pos: [2.4, 0, WZ + 0.45], scale: 0.95 });
  for (const s of [0, 1]) mesh(geo.sphere(1, 14, 10), toon(C.red), { parent: sc, pos: [-0.8 - s * 0.2, 0.05, WZ + 0.55 + s * 0.04], scale: [0.085, 0.055, 0.16], rot: [0, 0.15 - 0.3 * s, 0] });
  R.anchors = { inside: [DX, 0, WZ + 0.95], insideSide: [-0.75, 0, WZ + 1.0], doorway: [DX, 0, WZ - 0.05], porch: [DX, 0, WZ - 0.5], coatRack: [-1.35, 0, WZ + 0.9] };
  R.cams = { wide: C3([0.3, 1.5, 4.8], [0.1, 0.95, -1.2], 32), door: C3([0.1, 1.2, 2.6], [0.1, 1.0, -1.6], 33), side: C3([2.6, 1.4, 2.6], [-0.1, 0.9, -1.2], 32), pov: C3([DX, 1.05, 1.1], [DX, 0.95, -1.8], 38) };
  return R;
}
export const frontDoor = hallway;
