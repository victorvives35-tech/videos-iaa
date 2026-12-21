// BOT — the AI's physical helpers: the friendly pod Bot, the delivery Drone (+ parcel, soup), the B-movie EvilRobot
// (+ laser) and the reusable smiley screen. Original designs. Everything is a pure function of time / parameters.
import { THREE, toon, mesh, group, geo, canvasTex, glow, clamp, lerp, ease, noise1, hash, V3, bump, track } from './core.js';
import { FONT, drawAIFace } from './overlay.js';
import { C, css } from './palette.js';

const PI = Math.PI, TAU = PI * 2;
const _a = V3(), _b = V3();
const DOWN = V3(0, -1, 0);
export const SHELLS = { white: 0xf6f8fd, lilac: 0xcabcf7, sky: 0xaadcfa };

const place = (root, o) => {
  if (o.pos) root.position.set(...o.pos); if (o.rot) root.rotation.set(...o.rot);
  if (o.scale !== undefined) { if (Array.isArray(o.scale)) root.scale.set(...o.scale); else root.scale.setScalar(o.scale); }
  if (o.parent) o.parent.add(root);
  return root;
};
const put = (g, obj, o = {}) => { const ob = obj.root || obj; place(ob, { pos: o.pos, rot: o.rot, scale: o.scale }); g.add(ob); return obj; };

// ───────────────────────── the face ─────────────────────────
/**
 * The mint smiley. size ≈ face width / 0.8. o: { eyes: 'pill'|'happy'|'wide'|'sleep'|'dots'|'heart', blink, wink,
 * look: [x,y] (−1..1), talk (0..1), t (seconds, animates talk/dots/sleep), color }
 */
export function drawFace(c, cx, cy, s, o = {}) {
  const col = o.color || css(C.mint), eyes = o.eyes || 'pill', t = o.t || 0, talk = clamp(o.talk || 0), blink = o.blink || 0, wink = o.wink || 0;
  const [lx, ly] = o.look || [0, 0];
  cx += lx * s * 0.15; cy -= ly * s * 0.11;
  if (eyes === 'pill' && !talk) return drawAIFace(c, cx, cy, s, { color: col, blink, wink });
  const pulse = talk * (0.5 + 0.5 * Math.sin(t * 17) * Math.sin(t * 6.3 + 1));
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = col; c.shadowBlur = s * (0.35 + 0.35 * pulse); c.fillStyle = col; c.strokeStyle = col;
  const ex = s * 0.34, ey = cy - s * 0.22;
  for (const sd of [-1, 1]) {
    const x = cx + sd * ex, shut = Math.max(blink, sd > 0 ? wink : 0);
    c.lineWidth = s * 0.1; c.beginPath();
    if (eyes === 'happy') { c.arc(x, ey + s * 0.07, s * 0.14, PI * 1.12, PI * 1.88); c.stroke(); }
    else if (eyes === 'sleep') { c.arc(x, ey - s * 0.07, s * 0.13, PI * 0.16, PI * 0.84); c.stroke(); }
    else if (eyes === 'wide') { c.ellipse(x, ey, s * 0.15, s * 0.21 * (1 - 0.86 * shut), 0, 0, TAU); c.fill();
      if (shut < 0.4) { c.fillStyle = '#eafffb'; c.beginPath(); c.arc(x + s * 0.045, ey - s * 0.07, s * 0.043, 0, TAU); c.fill(); c.fillStyle = col; } }
    else if (eyes === 'heart') { const r = s * 0.17 * (1 + 0.1 * Math.sin(t * 6)); c.moveTo(x, ey + r);
      c.bezierCurveTo(x - r * 1.7, ey - r * 0.2, x - r * 0.8, ey - r * 1.45, x, ey - r * 0.45);
      c.bezierCurveTo(x + r * 0.8, ey - r * 1.45, x + r * 1.7, ey - r * 0.2, x, ey + r); c.fill(); }
    else if (eyes !== 'dots') { const h = s * 0.42 * (1 - 0.88 * shut), w = s * 0.17; c.roundRect(x - w / 2, ey - h / 2, w, h, w / 2); c.fill(); }
  }
  if (eyes === 'dots') for (let i = 0; i < 3; i++) { const k = 0.5 + 0.5 * Math.sin(t * 7 - i * 1.4); c.globalAlpha = 0.4 + 0.6 * k;
    c.beginPath(); c.arc(cx + (i - 1) * s * 0.27, ey - k * s * 0.07, s * 0.08, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  if (eyes === 'sleep') { c.font = `900 ${s * 0.22}px ${FONT}`; const u = (t * 0.6) % 1; c.globalAlpha = 1 - u * 0.7; c.fillText('z', cx + s * (0.55 + u * 0.1), cy - s * (0.3 + u * 0.16)); c.globalAlpha = 1; }
  // the smile never goes away
  c.lineWidth = s * (0.11 + 0.07 * pulse); c.beginPath(); c.arc(cx, cy + s * 0.12, s * (0.34 + 0.02 * pulse), PI * 0.16, PI * 0.84); c.stroke();
  c.restore();
}
/** 1–2 words centred on a navy screen */
function drawWords(c, w, h, text) {
  const lines = String(text).split(/\n| (?=\S)/).slice(0, 3);
  let px = h * (lines.length > 1 ? 0.27 : 0.4);
  c.font = `900 ${px}px ${FONT}`;
  const widest = Math.max(...lines.map((l) => c.measureText(l).width)); if (widest > w * 0.84) px *= w * 0.84 / widest;
  c.save(); c.font = `900 ${px}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = css(C.mint); c.shadowColor = css(C.mint); c.shadowBlur = px * 0.25;
  lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 1.08));
  c.restore();
}

/**
 * Flat smiley screen (TV, billboard, dashboard…), centred on its own origin, facing +Z.
 * o: { pos, rot, scale, res = 256 (canvas width), frame = 0x2a2d45, glow = 0 (halo opacity) }
 */
export function aiScreen(parent, w, h, o = {}) {
  const res = o.res || 256, cw = res, ch = Math.round(res * h / w);
  const ct = canvasTex(cw, ch, null, { dynamic: true });
  const g = group({ parent, pos: o.pos, rot: o.rot, scale: o.scale });
  const bz = Math.max(0.025, Math.min(w, h) * 0.09), dp = Math.max(0.04, Math.min(w, h) * 0.08);
  mesh(geo.rbox(w + bz * 2, h + bz * 2, dp, bz), toon(o.frame ?? C.panel), { parent: g, pos: [0, 0, -dp / 2 - 0.002] });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: ct.tex, flat: 1, rim: 0 }), { parent: g, cast: false });
  const gl = glow(C.mint, Math.max(w, h) * 2.4, o.glow ?? 0, { parent: g, pos: [0, 0, 0.05] });
  const draw = (fn) => ct.redraw((c, W2, H2) => { c.fillStyle = css(C.navy); c.fillRect(0, 0, W2, H2); if (fn) fn(c, W2, H2); });
  const face = (f = {}) => draw((c, W2, H2) => drawFace(c, W2 / 2, H2 / 2 + H2 * 0.02, f.size ?? Math.min(H2 * 0.8, W2 * 0.7), f));
  face();
  return { g, root: g, m, gl, draw, face, cw, ch };
}

// ───────────────────────── geometry helpers ─────────────────────────
const sp = (v, n) => Math.sign(v) * Math.pow(Math.abs(v), n);
/** superellipsoid with half sizes a,b,c and squareness n */
function squircle(a, b, c, n) {
  const g = track(new THREE.SphereGeometry(1, 48, 34)), P = g.attributes.position, N = g.attributes.normal;
  for (let i = 0; i < P.count; i++) {
    _a.fromBufferAttribute(P, i);
    const k = Math.pow(Math.pow(Math.abs(_a.x / a), n) + Math.pow(Math.abs(_a.y / b), n) + Math.pow(Math.abs(_a.z / c), n), -1 / n);
    _a.multiplyScalar(k); P.setXYZ(i, _a.x, _a.y, _a.z);
    _b.set(sp(_a.x / a, n - 1) / a, sp(_a.y / b, n - 1) / b, sp(_a.z / c, n - 1) / c).normalize(); N.setXYZ(i, _b.x, _b.y, _b.z);
  }
  return g;
}
/** rounded-rect patch (half sizes sx,sy) hugging the front of that superellipsoid, with 0..1 uvs */
function facePatch(a, b, c, n, sx, sy, lift) {
  const rings = 10, segs = 64, pos = [], nor = [], uv = [], idx = [];
  const add = (x, y) => {
    const z = c * Math.pow(Math.max(1e-4, 1 - Math.pow(Math.abs(x / a), n) - Math.pow(Math.abs(y / b), n)), 1 / n);
    _b.set(sp(x / a, n - 1) / a, sp(y / b, n - 1) / b, sp(z / c, n - 1) / c).normalize();
    pos.push(x + _b.x * lift, y + _b.y * lift, z + _b.z * lift); nor.push(_b.x, _b.y, _b.z); uv.push(0.5 + x / sx / 2, 0.5 + y / sy / 2);
  };
  add(0, 0);
  for (let i = 1; i <= rings; i++) for (let j = 0; j < segs; j++) {
    const t = j / segs * TAU, ct = Math.cos(t), st = Math.sin(t);
    add(sx * sp(ct, 0.5) * i / rings, sy * sp(st, 0.5) * i / rings);
  }
  for (let j = 0; j < segs; j++) idx.push(0, 1 + j, 1 + (j + 1) % segs);
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < segs; j++) {
    const p = 1 + i * segs + j, q = 1 + i * segs + (j + 1) % segs; idx.push(p, p + segs, q, q, p + segs, q + segs);
  }
  const g = track(new THREE.BufferGeometry());
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

// ═════════════════════════ BOT ═════════════════════════
const HA = 0.235, HB = 0.182, HD = 0.185, HN = 3.2;   // head half sizes, squareness
export class Bot {
  /**
   * o: { parent, pos, rot, scale, seed, shell = white, shellTint: 'white'|'lilac'|'sky', accent = mint, halo, bowtie,
   *      headset, labcoat, hat: 'chef'|'party'|'grad'|'hard'|null, baby, text, eyes, res = 384 }
   */
  constructor(o = {}) {
    this.seed = o.seed ?? 1; this.t = 0; this.baby = !!o.baby; this.o = o;
    this.root = place(group(), { parent: o.parent }); this.rig = group({ parent: this.root });
    const q = o.pos || [0, 0, 0], r = o.rot || [0, 0, 0];
    this.base = { x: q[0], y: q[1], z: q[2], pitch: r[0], yaw: r[1], roll: r[2], scale: o.scale ?? 1 };
    const shell = o.shell ?? SHELLS[o.shellTint || 'white'], acc = o.accent ?? C.mint;
    const M = this.mat = { shell: toon(shell, { rim: 0.9, spec: 0.25, shin: 40 }), acc: toon(acc, { flat: 0.6 }), dark: toon(C.panel, { spec: 0.4, shin: 30 }), bez: toon(C.panelL, { rim: 0.2 }) };
    const baby = this.baby;
    // body (tapered skirt)
    const B = this.bodyG = group({ parent: this.rig, pos: [0, baby ? 0.29 : 0.2, 0], scale: baby ? 0.66 : 1 });
    const prof = [[0, 0], [0.04, 0.004], [0.066, 0.022], [0.092, 0.07], [0.122, 0.13], [0.135, 0.165], [0.122, 0.19], [0.08, 0.205], [0, 0.208]];
    mesh(geo.lathe(prof, 36), M.shell, { parent: B });
    mesh(geo.torus(0.103, 0.009, 8, 40), M.acc, { parent: B, pos: [0, 0.092, 0], rot: [PI / 2, 0, 0], cast: false });
    mesh(geo.cyl(0.07, 0.07, 0.04, 24), M.dark, { parent: B, pos: [0, 0.215, 0] });
    if (o.labcoat) {
      const coat = toon(0xffffff, { rim: 0.4, side: THREE.DoubleSide });
      mesh(geo.lathe([[0.105, 0.03], [0.128, 0.09], [0.146, 0.165], [0.13, 0.2], [0.09, 0.214]], 36), coat, { parent: B });
      for (const s of [-1, 1]) mesh(geo.rbox(0.045, 0.085, 0.012, 0.005), toon(0xdfe5f2), { parent: B, pos: [s * 0.032, 0.165, 0.142], rot: [0.2, 0, s * 0.45], cast: false });
      for (const y of [0.11, 0.07]) mesh(geo.sphere(0.009, 8, 6), M.dark, { parent: B, pos: [0, y, y * 0.46 + 0.088], cast: false });
    }
    if (o.bowtie) {
      const bt = group({ parent: B, pos: [0, 0.182, 0.15] }), red = toon(C.red);
      for (const s of [-1, 1]) mesh(geo.cone(0.037, 0.072, 14), red, { parent: bt, pos: [s * 0.035, 0, 0], rot: [0, 0, s * PI / 2], scale: [1, 1, 0.55] });
      mesh(geo.sphere(0.018, 12, 10), red, { parent: bt, pos: [0, 0, 0.008] });
    }
    // head
    const H = this.headG = group({ parent: this.rig }), hs = this.hs = baby ? 1.04 : 1;
    this.headY = baby ? 0.6 : 0.585;
    H.position.y = this.headY; H.scale.setScalar(hs);
    mesh(squircle(HA, HB, HD, HN), M.shell, { parent: H });
    const res = o.res || 384, SX = HA * 0.82, SY = HB * 0.76;
    mesh(facePatch(HA, HB, HD, HN, SX * 1.075, SY * 1.095, 0.003), M.bez, { parent: H, cast: false });
    this.canvas = canvasTex(res, Math.round(res * SY / SX), null, { dynamic: true });
    this.screenM = mesh(facePatch(HA, HB, HD, HN, SX, SY, 0.006), toon(0xffffff, { map: this.canvas.tex, flat: 1, rim: 0 }), { parent: H, cast: false });
    for (const s of [-1, 1]) {   // ear discs
      mesh(geo.cyl(0.056, 0.064, 0.04, 24), M.dark, { parent: H, pos: [s * (HA - 0.002), 0, 0], rot: [0, 0, s * -PI / 2] });
      mesh(geo.torus(0.033, 0.008, 8, 24), M.acc, { parent: H, pos: [s * (HA + 0.019), 0, 0], rot: [0, PI / 2, 0], cast: false });
    }
    // antenna
    const ant = this.ant = group({ parent: H, pos: [0, HB - 0.004, 0] });
    if (!o.hat) {
      mesh(geo.cyl(0.042, 0.052, 0.022, 20), M.dark, { parent: ant, pos: [0, 0.006, 0] });
      mesh(geo.cyl(0.011, 0.013, 0.06, 10), M.dark, { parent: ant, pos: [0, 0.042, 0] });
      mesh(geo.sphere(0.031, 18, 14), toon(acc, { flat: 0.75 }), { parent: ant, pos: [0, 0.086, 0] });
      this.antGlow = glow(acc, 0.17, 0.5, { parent: ant, pos: [0, 0.086, 0] });
    } else this._hat(ant, o.hat);
    if (o.headset) {
      mesh(geo.torus(HA + 0.03, 0.012, 8, 40, PI), M.dark, { parent: H, pos: [0, 0, -0.02], scale: [1, (HB + 0.04) / (HA + 0.03), 1] });
      for (const s of [-1, 1]) mesh(geo.sphere(1, 18, 14), M.dark, { parent: H, pos: [s * (HA + 0.022), 0, -0.01], scale: [0.038, 0.076, 0.07] });
      mesh(geo.capsule(0.008, 0.19, 4, 8), M.dark, { parent: H, pos: [-HA - 0.012, -0.07, 0.08], rot: [1.02, 0, -0.12], cast: false });
      mesh(geo.sphere(0.022, 12, 10), M.dark, { parent: H, pos: [-HA + 0.004, -0.122, 0.162] });
    }
    if (o.halo) {
      const hl = this.halo = group({ parent: H, pos: [0, HB + (o.hat ? 0.25 : 0.19), 0] });
      mesh(geo.torus(0.115, 0.019, 10, 40), toon(0xffd84d, { flat: 0.65 }), { parent: hl, rot: [PI / 2 - 0.32, 0, 0] });
      glow(0xffd166, 0.46, 0.35, { parent: hl });
    }
    // floating mitten hands
    this.hands = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const g = group({ parent: this.rig }), open = group({ parent: g }), fist = group({ parent: g }), point = group({ parent: g });
      mesh(geo.torus(0.034, 0.011, 8, 24), M.acc, { parent: g, pos: [0, 0.052, 0], rot: [PI / 2, 0, 0], cast: false });
      mesh(geo.sphere(1, 20, 16), M.shell, { parent: open, pos: [0, -0.008, 0], scale: [0.053, 0.066, 0.04] });
      mesh(geo.capsule(0.019, 0.028, 4, 10), M.shell, { parent: open, pos: [-s * 0.05, 0.004, 0.008], rot: [0, 0, -s * 0.75] });
      mesh(geo.sphere(1, 20, 16), M.shell, { parent: fist, scale: [0.053, 0.05, 0.05] });
      mesh(geo.capsule(0.018, 0.035, 4, 10), M.shell, { parent: fist, pos: [-s * 0.012, -0.012, 0.043], rot: [0, 0, PI / 2] });
      mesh(geo.sphere(1, 20, 16), M.shell, { parent: point, scale: [0.051, 0.048, 0.047] });
      mesh(geo.capsule(0.02, 0.066, 4, 10), M.shell, { parent: point, pos: [-s * 0.008, -0.074, 0.01] });
      this.hands[side] = { s, g, grips: { open, fist, point }, slot: group({ parent: g, pos: [0, -0.045, 0.03] }) };
    }
    // hover ring + soft glow on the floor
    const rg = this.ringG = group({ parent: this.root });
    this.ringMat = toon(acc, { flat: 1, rim: 0, transparent: true, opacity: 0.75 });
    mesh(geo.torus(0.12, 0.01, 6, 48), this.ringMat, { parent: rg, rot: [PI / 2, 0, 0], scale: [1, 1, 0.35], cast: false });
    this.discMat = toon(acc, { flat: 1, rim: 0, transparent: true, opacity: 0.16 });
    mesh(geo.circle(0.19, 40), this.discMat, { parent: rg, rot: [-PI / 2, 0, 0], cast: false });
    this.slots = { handL: this.hands.L.slot, handR: this.hands.R.slot, top: group({ parent: H, pos: [0, HB, 0] }), screen: group({ parent: H, pos: [0, 0, HD + 0.012] }), front: group({ parent: B, pos: [0, 0.11, 0.2] }) };
    this.screenFn = null;
    this.reset(0).apply();
  }
  _hat(ant, hat) {
    const g = group({ parent: ant, pos: [0, -0.008, 0] });
    if (hat === 'chef') {
      const w = toon(0xffffff, { rim: 0.6 });
      mesh(geo.cyl(0.105, 0.1, 0.1, 28), w, { parent: g, pos: [0, 0.045, 0] });
      for (const [x, z] of [[0, 0], [0.075, 0], [-0.075, 0], [0, 0.07], [0, -0.07]]) mesh(geo.sphere(0.078, 18, 14), w, { parent: g, pos: [x, 0.13, z] });
    } else if (hat === 'party') {
      g.rotation.z = -0.2; g.position.x = 0.05;
      mesh(geo.cone(0.09, 0.2, 28), toon(C.coral), { parent: g, pos: [0, 0.095, 0] });
      for (const [y, rr] of [[0.04, 0.074], [0.11, 0.042]]) mesh(geo.torus(rr, 0.01, 6, 28), toon(C.yellow), { parent: g, pos: [0, y, 0], rot: [PI / 2, 0, 0], cast: false });
      mesh(geo.sphere(0.03, 14, 10), toon(C.yellow), { parent: g, pos: [0, 0.2, 0] });
    } else if (hat === 'grad') {
      const k = toon(0x2a2450), gold = toon(C.gold);
      mesh(geo.cyl(0.11, 0.12, 0.055, 28), k, { parent: g, pos: [0, 0.02, 0] });
      mesh(geo.rbox(0.33, 0.022, 0.33, 0.008), k, { parent: g, pos: [0, 0.06, 0], rot: [0, 0.6, 0] });
      mesh(geo.sphere(0.018, 10, 8), gold, { parent: g, pos: [0, 0.075, 0] });
      mesh(geo.capsule(0.006, 0.13, 3, 6), gold, { parent: g, pos: [0.075, 0.075, 0.04], rot: [PI / 2, 1.08, 0, 'YXZ'] });
      mesh(geo.capsule(0.006, 0.085, 3, 6), gold, { parent: g, pos: [0.145, 0.025, 0.077] });
      mesh(geo.cyl(0.012, 0.024, 0.045, 10), gold, { parent: g, pos: [0.145, -0.04, 0.077] });
    } else if (hat === 'hard') {
      const y = toon(C.yellow, { spec: 0.4, shin: 30 });
      mesh(geo.sphere(1, 30, 16), y, { parent: g, pos: [0, 0.0, 0], scale: [0.16, 0.115, 0.15] });
      mesh(geo.cyl(0.195, 0.2, 0.018, 36), y, { parent: g, pos: [0, 0.028, 0.015] });
      mesh(geo.rbox(0.045, 0.02, 0.25, 0.01), y, { parent: g, pos: [0, 0.11, 0], cast: false });
    } else throw new Error(`unknown hat "${hat}" (chef party grad hard)`);
  }
  reset(t = 0) {
    this.t = t;
    this.p = { ...this.base, hover: 1, lookX: 0, lookY: 0, blink: -1, wink: 0, eyes: this.o.eyes || 'pill', talk: 0, glow: 1, headYaw: 0, headPitch: 0, headRoll: 0,
      handL: [0.305, 0.335, 0.03], handR: [-0.305, 0.335, 0.03], handWorldL: null, handWorldR: null, handRotL: [0, 0, 0.16], handRotR: [0, 0, -0.16], gripL: 'open', gripR: 'open',
      ground: this.base.y, ring: 1, squash: 1, text: this.o.text ?? null, _pt: {} };
    return this;
  }
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 5.9;
    p.headRoll += 0.035 * noise1(t * 0.5, sd) * amt; p.headYaw += 0.06 * noise1(t * 0.35, sd + 2) * amt;
    p.lookX += 0.12 * noise1(t * 0.8, sd + 4) * amt; p.lookY += 0.08 * noise1(t * 0.6, sd + 6) * amt;
    p.handL[1] += 0.012 * Math.sin(t * 2.2 - 1 + sd) * amt; p.handR[1] += 0.012 * Math.sin(t * 2.2 - 1.6 + sd) * amt;
    return this;
  }
  /** replace the face by your own drawing fn(ctx, w, h, t) on a navy background; null → face again */
  setScreen(fn) { this.screenFn = fn; return this; }
  _place() {
    const p = this.p; this.root.position.set(p.x, p.y, p.z); this.root.rotation.set(p.pitch, p.yaw, p.roll, 'YXZ'); this.root.scale.setScalar(p.scale);
    this.root.updateWorldMatrix(true, false);
  }
  _local(world) { this._place(); return this.root.worldToLocal((world.isVector3 ? world.clone() : V3(...world))); }
  /** turn head and eyes toward a world point (w = 0..1) */
  lookAt(world, w = 1) {
    const d = this._local(world); d.y -= this.headY; const p = this.p;
    const yaw = Math.atan2(d.x, d.z), pitch = -Math.atan2(d.y, Math.hypot(d.x, d.z)), cy = clamp(yaw, -1.2, 1.2), cp = clamp(pitch, -0.6, 0.6);
    p.headYaw = lerp(p.headYaw, cy, w); p.headPitch = lerp(p.headPitch, cp, w);
    p.lookX = lerp(p.lookX, clamp(yaw * 0.9, -1, 1), w); p.lookY = lerp(p.lookY, clamp(-pitch * 1.4, -1, 1), w);
    return this;
  }
  /** stretch a pointing hand toward a world point; side 'L' | 'R' (default: the nearer one) */
  pointAt(world, side, w = 1) {
    const d = this._local(world); side = side || (d.x >= 0 ? 'L' : 'R');
    const s = side === 'L' ? 1 : -1, sh = V3(s * 0.23, 0.43, 0.04), dir = d.sub(sh).normalize();
    const to = sh.addScaledVector(dir, 0.21), h = this.p['hand' + side];
    for (let i = 0; i < 3; i++) h[i] = lerp(h[i], to.getComponent(i), w);
    if (w > 0.5) this.p['grip' + side] = 'point';
    this.p._pt[side] = { dir, w };
    return this;
  }
  /** raise a hand and wave from time t0 for d seconds */
  wave(t, t0 = 0, side = 'R', d = 1.6) {
    const u = t - t0; if (u <= 0 || u >= d) return this;
    const w = ease.inOut(clamp(Math.min(u, d - u) / 0.25)), s = side === 'L' ? 1 : -1, sw = Math.sin(u * 13) * w, h = this.p['hand' + side], r = this.p['handRot' + side];
    h[0] = lerp(h[0], s * 0.39 + 0.05 * sw, w); h[1] = lerp(h[1], 0.66, w); h[2] = lerp(h[2], 0.13, w);
    r[2] = lerp(r[2], s * (PI - 0.25) - 0.45 * sw, w); this.p['grip' + side] = 'open';
    return this;
  }
  /** two quick nods starting at t0 (happy eyes while nodding) */
  nod(t, t0 = 0) {
    const k = bump(t, t0, 0.28) + 0.75 * bump(t, t0 + 0.3, 0.28); this.p.headPitch += 0.3 * k; this.p.y -= 0.012 * k * this.p.scale;
    if (t > t0 + 0.08 && t < t0 + 0.55 && this.p.eyes === 'pill') this.p.eyes = 'happy';
    return this;
  }
  /** snappy salute, held for d seconds */
  salute(t, t0 = 0, side = 'R', d = 1.2) {
    const u = t - t0; if (u <= 0 || u >= d) return this;
    const w = ease.outBack(clamp(u / 0.22)) * clamp((d - u) / 0.2), s = side === 'L' ? 1 : -1, h = this.p['hand' + side], r = this.p['handRot' + side];
    h[0] = lerp(h[0], s * 0.27, w); h[1] = lerp(h[1], 0.7, w); h[2] = lerp(h[2], 0.2, w); r[2] = lerp(r[2], -s * 1.95, w);
    return this;
  }
  /** polite bow */
  bow(t, t0 = 0, d = 1.1) {
    const k = ease.inOut(clamp(Math.min(t - t0, t0 + d - t) / (d * 0.35))); this.p.pitch += 0.28 * k; this.p.headPitch += 0.22 * k;
    if (k > 0.5 && this.p.eyes === 'pill') this.p.eyes = 'happy';
    return this;
  }
  attach(obj, slot, o = {}) {
    const g = this.slots[slot]; if (!g) throw new Error(`unknown slot "${slot}" (have: ${Object.keys(this.slots).join(' ')})`);
    return put(g, obj, o);
  }
  apply() {
    const p = this.p, t = this.t, sd = this.seed * 2.39; this._place();
    const hv = Math.sin(t * 2.2 + sd) * 0.022 * p.hover, sq = Math.max(0.1, p.squash);
    this.rig.position.y = hv; this.rig.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    this.bodyG.rotation.set(0, p.headYaw * 0.35, 0);
    this.headG.rotation.set(p.headPitch, p.headYaw, p.headRoll, 'YXZ');
    this.ant.rotation.z = 0.08 * Math.sin(t * 2.2 + sd - 1.2) * p.hover;
    if (this.antGlow) this.antGlow.material.opacity = clamp(0.5 * p.glow + 0.25 * p.talk * Math.sin(t * 17));
    if (this.halo) { this.halo.position.y = HB + (this.o.hat ? 0.25 : 0.19) + 0.012 * Math.sin(t * 2.7); this.halo.rotation.z = 0.08 * Math.sin(t * 1.3); }
    for (const side of ['L', 'R']) {
      const H = this.hands[side], wp = p['handWorld' + side];
      if (wp) { H.g.position.copy(this.root.worldToLocal(wp.isVector3 ? wp.clone() : V3(...wp))); H.g.position.y -= hv; }
      else H.g.position.set(...p['hand' + side]);
      H.g.rotation.set(...p['handRot' + side]);
      const pt = p._pt[side];
      if (pt) H.g.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(DOWN, pt.dir), pt.w);
      for (const k in H.grips) H.grips[k].visible = k === p['grip' + side];
    }
    // floor ring stays on the ground
    const lift = Math.max(0, p.y - p.ground) / p.scale + hv;
    this.ringG.position.y = 0.012 / p.scale - Math.max(0, p.y - p.ground) / p.scale;
    this.ringG.visible = p.ring > 0.01;
    const k = clamp(1 - lift * 0.6, 0.25, 1.15);
    this.ringG.scale.setScalar(k * (1 + 0.04 * Math.sin(t * 2.2 + sd + PI)));
    this.ringMat.uniforms.uOpacity.value = 0.75 * p.ring * k; this.discMat.uniforms.uOpacity.value = 0.18 * p.ring * k;
    // face
    let blink = p.blink;
    if (blink < 0) { const P = 3.4, n = Math.floor(t / P), tb = n * P + 0.6 + hash(n + this.seed * 3.3) * 2.2; blink = bump(t, tb, 0.16); }
    this.canvas.redraw((c, w, h) => {
      const gr = c.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h / 2, w * 0.65); gr.addColorStop(0, '#1c2446'); gr.addColorStop(1, css(C.navy));
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.globalAlpha = clamp(p.glow);
      if (this.screenFn) this.screenFn(c, w, h, t);
      else if (p.text) drawWords(c, w, h, p.text);
      else drawFace(c, w / 2, h * (this.baby ? 0.53 : 0.52), h * (this.baby ? 0.88 : 0.76), { eyes: p.eyes, blink, wink: p.wink, look: [p.lookX, p.lookY], talk: p.talk, t });
      c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,0.09)'; c.lineWidth = w * 0.04; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.09, h * 0.33); c.lineTo(w * 0.23, h * 0.11); c.stroke();
    });
    this.root.updateMatrixWorld(true);
    return this;
  }
  handWorld(side) { this.root.updateWorldMatrix(true, true); return this.hands[side].g.getWorldPosition(V3()); }
  headWorld(dx = 0, dy = 0, dz = 0) { this.root.updateWorldMatrix(true, true); return this.headG.localToWorld(V3(dx, dy, dz)); }
}

// ═════════════════════════ DRONE ═════════════════════════
export class Drone {
  /** o: { parent, pos, rot, scale, seed, shell, shellTint }. ≈0.52 m across, origin at the middle of its body. */
  constructor(o = {}) {
    this.seed = o.seed ?? 2; this.t = 0;
    this.root = place(group(), { parent: o.parent }); this.rig = group({ parent: this.root });
    const q = o.pos || [0, 0, 0], r = o.rot || [0, 0, 0];
    this.base = { x: q[0], y: q[1], z: q[2], yaw: r[1], scale: o.scale ?? 1 };
    const shell = toon(o.shell ?? SHELLS[o.shellTint || 'white'], { rim: 0.9, spec: 0.25, shin: 40 }), dark = toon(C.panel), acc = toon(C.mint, { flat: 0.6 });
    const g = this.rig, A = 0.115, B = 0.072, D = 0.11;
    mesh(squircle(A, B, D, 3), shell, { parent: g });
    mesh(facePatch(A, B, D, 3, A * 0.8, B * 0.78, 0.002), toon(C.panelL), { parent: g, cast: false });
    const ct = canvasTex(256, 148, (c, w, h) => { c.fillStyle = css(C.navy); c.fillRect(0, 0, w, h); drawFace(c, w / 2, h * 0.53, h * 0.82); });
    mesh(facePatch(A, B, D, 3, A * 0.73, B * 0.68, 0.004), toon(0xffffff, { map: ct.tex, flat: 1, rim: 0 }), { parent: g, cast: false });
    const disc = toon(0xdff6ff, { transparent: true, opacity: 0.28, flat: 1, rim: 0, side: THREE.DoubleSide });
    this.rotors = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz]) => {
      mesh(geo.capsule(0.017, 0.11, 4, 10), shell, { parent: g, pos: [sx * 0.12, 0.025, sz * 0.105], rot: [PI / 2, Math.atan2(sx * 0.17, sz * 0.15), 0, 'YXZ'] });
      const hub = group({ parent: g, pos: [sx * 0.175, 0.045, sz * 0.155] });
      mesh(geo.cyl(0.026, 0.03, 0.052, 16), dark, { parent: hub });
      mesh(geo.sphere(0.015, 10, 8), acc, { parent: hub, pos: [0, 0.036, 0], cast: false });
      mesh(geo.circle(0.092, 32), disc, { parent: hub, pos: [0, 0.03, 0], rot: [-PI / 2, 0, 0], cast: false });
      const blade = group({ parent: hub, pos: [0, 0.033, 0] });
      mesh(geo.rbox(0.176, 0.006, 0.022, 0.003), dark, { parent: blade });
      return blade;
    });
    for (const s of [-1, 1]) {
      mesh(geo.capsule(0.01, 0.055, 4, 8), dark, { parent: g, pos: [s * 0.062, -0.092, 0], rot: [0, 0, s * 0.22] });
      mesh(geo.capsule(0.01, 0.028, 4, 8), dark, { parent: g, pos: [s * 0.052, -0.124, 0], rot: [0, 0, PI / 2] });
    }
    mesh(geo.sphere(0.012, 10, 8), acc, { parent: g, pos: [0, 0.075, 0], cast: false });
    this.slots = { cargo: group({ parent: g, pos: [0, -0.125, 0] }) };
    this.beamMat = toon(C.mint, { flat: 1, rim: 0, transparent: true, opacity: 0.2, side: THREE.DoubleSide });
    this.beamM = mesh(geo.lathe([[0.45, -1.6], [0.03, -0.07]], 32), this.beamMat, { parent: g, cast: false });
    this.reset(0).apply();
  }
  reset(t = 0) { this.t = t; this.p = { ...this.base, tilt: 0, roll: 0, hover: 1, spin: 1, beam: 0 }; return this; }
  idle() { return this; }
  /** hang something under the cradle: its top is placed just below the drone whatever its origin */
  attach(obj, slot = 'cargo', o = {}) {
    const ob = obj.root || obj; place(ob, { rot: o.rot, scale: o.scale }); ob.position.set(0, 0, 0);
    if (ob.parent) ob.parent.remove(ob);
    ob.updateMatrixWorld(true);
    const box = new THREE.Box3(), tmp = new THREE.Box3();
    ob.traverse((m) => { if (m.isMesh && !m.userData.noBounds) { m.geometry.computeBoundingBox(); box.union(tmp.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld)); } });
    ob.position.y = -box.max.y - 0.008;
    if (o.pos) ob.position.add(V3(...o.pos));
    this.slots[slot].add(ob); return obj;
  }
  apply() {
    const p = this.p, t = this.t, sd = this.seed * 4.1, h = p.hover;
    this.root.position.set(p.x + 0.012 * noise1(t * 0.9, sd) * h, p.y + 0.022 * Math.sin(t * 2.7 + sd) * h, p.z); this.root.rotation.set(0, p.yaw, 0); this.root.scale.setScalar(p.scale);
    this.rig.rotation.set(p.tilt + 0.03 * noise1(t * 1.3, sd + 3) * h, 0, p.roll + 0.04 * noise1(t * 1.1, sd + 5) * h);
    this.rotors.forEach((b, i) => { b.rotation.y = (t * 47 * p.spin + i * 1.7) * (i === 0 || i === 3 ? 1 : -1); });
    this.beamM.visible = p.beam > 0.01; this.beamMat.uniforms.uOpacity.value = 0.22 * clamp(p.beam);
    this.root.updateMatrixWorld(true);
    return this;
  }
  update(t) { this.t = t; return this.apply(); }
}

/** cardboard parcel with tape and a smiley sticker. o: { size: 's'|'m'|'l', parent, pos, rot, scale }. Origin: bottom centre. */
export function parcel(o = {}) {
  const [w, h, d] = { s: [0.17, 0.11, 0.14], m: [0.27, 0.18, 0.21], l: [0.42, 0.3, 0.32] }[o.size || 'm'];
  const g = place(group(), o), card = toon(0xd9a066, { rim: 0.4 }), tape = toon(0xf4d9a6, { rim: 0.2 });
  mesh(geo.rbox(w, h, d, Math.min(w, h) * 0.08), card, { parent: g, pos: [0, h / 2, 0] });
  mesh(geo.box(w * 0.2, 0.004, d * 0.9), tape, { parent: g, pos: [0, h + 0.001, 0], cast: false });
  for (const s of [-1, 1]) mesh(geo.box(w * 0.2, h * 0.3, 0.004), tape, { parent: g, pos: [0, h * 0.82, s * (d / 2 + 0.001)], cast: false });
  const ct = canvasTex(128, 128, (c) => { c.fillStyle = css(C.navy); c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); drawFace(c, 64, 67, 88); });
  const st = toon(0xffffff, { map: ct.tex, flat: 0.7, rim: 0, transparent: true }), r = h * 0.29;
  mesh(geo.plane(r * 2, r * 2), st, { parent: g, pos: [w * 0.24, h * 0.42, d / 2 + 0.003], rot: [0, 0, -0.1], cast: false });
  return g;
}
/** bowl of soup with steam. o: { parent, pos, rot, scale, color }. Returns { root, update(t) }. Origin: bottom centre. */
export function soupBowl(o = {}) {
  const root = place(group(), o), bowl = toon(o.color ?? C.coral, { rim: 0.6, spec: 0.4, shin: 30, side: THREE.DoubleSide });
  mesh(geo.lathe([[0, 0], [0.055, 0], [0.062, 0.012], [0.1, 0.035], [0.125, 0.085], [0.128, 0.095], [0.115, 0.095], [0.1, 0.06], [0, 0.04]], 36), bowl, { parent: root });
  mesh(geo.circle(0.111, 36), toon(0xffb23e, { flat: 0.35, rim: 0 }), { parent: root, pos: [0, 0.082, 0], rot: [-PI / 2, 0, 0], cast: false });
  const veg = [[-0.04, 0.02, 0x3fae6a], [0.035, -0.035, 0xfff3d0], [0.045, 0.04, 0xe8453c], [-0.02, -0.05, 0x3fae6a]];
  for (const [x, z, col] of veg) mesh(geo.sphere(0.018, 10, 8), toon(col), { parent: root, pos: [x, 0.081, z], scale: [1, 0.5, 1], cast: false });
  const puffs = [];
  for (let i = 0; i < 6; i++) { const m = toon(0xffffff, { flat: 1, rim: 0, transparent: true, opacity: 0.3 }), s = mesh(geo.sphere(0.022, 12, 10), m, { parent: root, cast: false }); s.userData.noBounds = true; puffs.push({ s, m }); }
  const update = (t) => puffs.forEach(({ s, m }, i) => {
    const u = (t * 0.55 + i / 6) % 1, x = ((i % 3) - 1) * 0.045;
    s.position.set(x + Math.sin(u * 7 + i) * 0.018, 0.11 + u * 0.17, Math.cos(i * 2.1) * 0.02); s.scale.set(0.6 + u, 0.9 + u * 1.4, 0.6 + u); m.uniforms.uOpacity.value = 0.34 * Math.sin(PI * u);
  });
  update(0);
  return { root, update };
}

// ═════════════════════════ EVIL ROBOT (the movie version) ═════════════════════════
export class EvilRobot {
  /** o: { parent, pos, rot, scale }. About 2.2 m tall. */
  constructor(o = {}) {
    this.t = 0; this.root = place(group(), { parent: o.parent }); this.rig = group({ parent: this.root });
    const q = o.pos || [0, 0, 0], r = o.rot || [0, 0, 0];
    this.base = { x: q[0], y: q[1], z: q[2], yaw: r[1], scale: o.scale ?? 1 };
    const metal = toon(0x555b70, { rim: 1, spec: 0.6, shin: 20 }), dark = toon(0x2c2f3f, { rim: 0.8, spec: 0.4 }), steel = toon(0x8d97a8, { spec: 0.6, shin: 20 }), red = toon(0xff2a2a, { flat: 1, rim: 0 });
    const g = this.rig;
    this.legs = [1, -1].map((s) => {
      const l = group({ parent: g, pos: [s * 0.24, 0, 0] });
      mesh(geo.rbox(0.34, 0.16, 0.46, 0.05), dark, { parent: l, pos: [s * 0.02, 0.08, 0.04] });
      mesh(geo.rbox(0.2, 0.42, 0.22, 0.04), metal, { parent: l, pos: [0, 0.35, 0] });
      mesh(geo.sphere(0.11, 16, 12), dark, { parent: l, pos: [0, 0.58, 0] });
      mesh(geo.rbox(0.23, 0.3, 0.25, 0.05), metal, { parent: l, pos: [0, 0.73, 0] });
      return { s, l };
    });
    const T = this.torso = group({ parent: g, pos: [0, 0.86, 0] });
    mesh(geo.rbox(0.52, 0.24, 0.36, 0.05), dark, { parent: T, pos: [0, 0.07, 0] });
    mesh(geo.rbox(0.92, 0.66, 0.54, 0.09), metal, { parent: T, pos: [0, 0.5, 0] });
    mesh(geo.rbox(0.46, 0.28, 0.04, 0.015), dark, { parent: T, pos: [0, 0.5, 0.27], cast: false });
    for (let i = 0; i < 4; i++) mesh(geo.box(0.36, 0.022, 0.01), red, { parent: T, pos: [0, 0.41 + i * 0.06, 0.295], cast: false });
    const H = this.headC = group({ parent: T, pos: [0, 0.95, 0.04] });
    mesh(geo.cyl(0.09, 0.11, 0.14, 16), dark, { parent: H, pos: [0, -0.1, 0] });
    mesh(geo.rbox(0.42, 0.29, 0.36, 0.07), metal, { parent: H, pos: [0, 0.09, 0] });
    mesh(geo.rbox(0.35, 0.11, 0.03, 0.012), toon(0x14101c, { flat: 1 }), { parent: H, pos: [0, 0.11, 0.18], cast: false });
    this.eyeGlows = [1, -1].map((s) => {
      mesh(geo.sphere(1, 14, 10), red, { parent: H, pos: [s * 0.082, 0.11, 0.195], rot: [0, 0, s * 0.28], scale: [0.05, 0.027, 0.016], cast: false });
      return glow(0xff3322, 0.24, 0.8, { parent: H, pos: [s * 0.082, 0.11, 0.22] });
    });
    for (const s of [-1, 1]) mesh(geo.rbox(0.17, 0.05, 0.06, 0.015), dark, { parent: H, pos: [s * 0.09, 0.19, 0.19], rot: [0, 0, s * 0.3] });
    mesh(geo.rbox(0.22, 0.05, 0.05, 0.012), steel, { parent: H, pos: [0, -0.01, 0.175], cast: false });
    this.arms = [['L', 1], ['R', -1]].map(([side, s]) => {
      const a = group({ parent: T, pos: [s * 0.56, 0.66, 0] });
      mesh(geo.rbox(0.36, 0.22, 0.46, 0.09), metal, { parent: a, pos: [s * 0.04, 0.09, 0], rot: [0, 0, -s * 0.22] });
      mesh(geo.cone(0.05, 0.14, 12), steel, { parent: a, pos: [s * 0.12, 0.25, 0], rot: [0, 0, -s * 0.3] });
      mesh(geo.capsule(0.07, 0.24, 4, 14), dark, { parent: a, pos: [s * 0.08, -0.17, 0] });
      mesh(geo.rbox(0.2, 0.34, 0.22, 0.06), metal, { parent: a, pos: [s * 0.1, -0.46, 0] });
      const hand = group({ parent: a, pos: [s * 0.1, -0.69, 0] });
      mesh(geo.cyl(0.08, 0.08, 0.1, 16), dark, { parent: hand });
      for (const k of [-1, 1]) mesh(geo.torus(0.095, 0.032, 8, 20, PI * 0.78), steel, { parent: hand, pos: [k * 0.008, -0.13, 0], rot: [0, 0, k > 0 ? -PI * 0.39 : PI * 0.61] });
      return { s, side, a, slot: group({ parent: hand, pos: [0, -0.13, 0] }) };
    });
    this.slots = { handL: this.arms[0].slot, handR: this.arms[1].slot, head: group({ parent: H, pos: [0, 0.24, 0] }) };
    this.reset(0).apply();
  }
  reset(t = 0) { this.t = t; this.p = { ...this.base, headYaw: 0, headPitch: 0, armL: 0, armR: 0, eye: 1, stomp: 0, phase: 0 }; return this; }
  idle(t, amt = 1) { this.p.headYaw += 0.25 * noise1(t * 0.4, 31) * amt; this.p.eye += 0.2 * Math.sin(t * 5) * amt; return this; }
  /** heavy marching; phase in cycles */
  stomp(phase, amt = 1) { this.p.stomp = amt; this.p.phase = phase; return this; }
  attach(obj, slot, o = {}) {
    const g = this.slots[slot]; if (!g) throw new Error(`unknown slot "${slot}" (have: ${Object.keys(this.slots).join(' ')})`);
    return put(g, obj, o);
  }
  apply() {
    const p = this.p, a = p.phase * TAU, st = p.stomp;
    this.root.position.set(p.x, p.y, p.z); this.root.rotation.set(0, p.yaw, 0); this.root.scale.setScalar(p.scale);
    for (const L of this.legs) { const u = Math.sin(a) * L.s; L.l.position.set(L.s * 0.24, Math.max(0, u) * 0.16 * st, Math.cos(a) * L.s * 0.1 * st); }
    this.torso.position.y = 0.86 + Math.abs(Math.cos(a)) * 0.035 * st; this.torso.rotation.z = Math.sin(a) * 0.05 * st;
    this.headC.rotation.set(p.headPitch, p.headYaw, 0, 'YXZ');
    for (const A of this.arms) { const k = clamp(p['arm' + A.side]); A.a.rotation.set(-k * 2.3 + Math.sin(a) * A.s * 0.25 * st, 0, A.s * (0.08 + 0.12 * k)); }
    for (const e of this.eyeGlows) e.material.opacity = clamp(0.75 * p.eye);
    this.root.updateMatrixWorld(true);
    return this;
  }
  eyeWorld(side = 'L') { this.root.updateWorldMatrix(true, true); return this.headC.localToWorld(V3(side === 'L' ? 0.082 : -0.082, 0.11, 0.22)); }
}

/**
 * Red movie laser. from/to: world [x,y,z] | Vector3. o: { parent, width = 0.025, color = 0xff2a2a }.
 * Returns { root, set(from, to, amt = 1) } – set() every frame; amt 0 hides it. Add to the scene (not to a moving parent).
 */
export function laser(from, to, o = {}) {
  const root = group({ parent: o.parent }), w = o.width ?? 0.025, col = o.color ?? 0xff2a2a;
  const mk = (rad, c, op) => { const m = toon(c, { flat: 1, rim: 0, transparent: true, opacity: op }); m.blending = THREE.AdditiveBlending; return mesh(geo.cyl(rad, rad, 1, 12, true), m, { parent: root, cast: false, order: 5 }); };
  const core = mesh(geo.cyl(w * 0.45, w * 0.45, 1, 10), toon(0xffd9d0, { flat: 1, rim: 0 }), { parent: root, cast: false });
  const mid = mk(w, col, 0.9), halo = mk(w * 2.6, col, 0.22);
  const g0 = glow(col, w * 9, 0.85, { parent: root }), g1 = glow(col, w * 14, 0.9, { parent: root });
  const A = V3(), B = V3(), d = V3();
  const set = (f, t, amt = 1) => {
    if (f.isVector3) A.copy(f); else A.set(...f); if (t.isVector3) B.copy(t); else B.set(...t);
    d.subVectors(B, A); const len = d.length(); root.visible = amt > 0.01 && len > 1e-3; d.normalize();
    for (const m of [core, mid, halo]) { m.position.copy(A).addScaledVector(d, len / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d); m.scale.set(amt, len, amt); }
    g0.position.copy(A); g1.position.copy(B); g0.scale.setScalar(w * 9 * amt); g1.scale.setScalar(w * 14 * amt);
  };
  set(from, to);
  return { root, set };
}
