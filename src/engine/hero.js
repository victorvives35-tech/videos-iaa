// MANGO — the narrator. A small orange creature in a teal hoodie with huge eyes,
// thick eyebrows, rubber-hose limbs and a single snaggle tooth. Original design.
import { THREE, toon, mesh, group, geo, Hose, canvasTex, clamp, lerp, ease, noise1, hash, V3, DEG, bump, track } from './core.js';

export const PAL = { skin: 0xff9a3c, skinD: 0xf0832a, muzzle: 0xffd9a6, hood: 0x18b7a6, hoodD: 0x0e9186, brow: 0x4a2508, shoe: 0xfbfbfb, sole: 0xe8453c, white: 0xffffff, pupil: 0x1d1420 };

const HIP_Y = 0.36;
const HEAD_R = [0.40, 0.36, 0.37];
const HEAD_C = [0, 0.30, 0.02];
const EYE_R = 0.150, EYE_X = 0.158, EYE_Y = 0.035, EYE_Z = 0.262, EYE_S = [1.0, 1.1, 0.92];
const ARM_L = 0.47, LEG_L = 0.36;

function headZ(x, y) { // z of head surface relative to head centre
  const k = 1 - (x / HEAD_R[0]) ** 2 - (y / HEAD_R[1]) ** 2;
  return HEAD_R[2] * Math.sqrt(Math.max(0.0001, k));
}

/** spherical cap around +Z whose half-angle can be changed cheaply (pupils) */
function makeCap(R, rings = 6, segs = 22) {
  const nv = 1 + rings * segs, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = [];
  for (let j = 0; j < segs; j++) idx.push(0, 1 + j, 1 + ((j + 1) % segs));
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < segs; j++) {
    const a = 1 + i * segs + j, b = 1 + i * segs + ((j + 1) % segs), c = a + segs, d = b + segs;
    idx.push(a, c, b, b, c, d);
  }
  const g = track(new THREE.BufferGeometry());
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2)); g.setIndex(idx);
  let cur = -1;
  const set = (ang) => {
    if (Math.abs(ang - cur) < 1e-4) return; cur = ang;
    pos[0] = 0; pos[1] = 0; pos[2] = R; nor[0] = 0; nor[1] = 0; nor[2] = 1;
    for (let i = 1; i <= rings; i++) { const th = ang * i / rings, st = Math.sin(th), ct = Math.cos(th);
      for (let j = 0; j < segs; j++) { const ph = j / segs * Math.PI * 2, k = (1 + (i - 1) * segs + j) * 3;
        const x = st * Math.cos(ph), y = st * Math.sin(ph); pos[k] = x * R; pos[k + 1] = y * R; pos[k + 2] = ct * R; nor[k] = x; nor[k + 1] = y; nor[k + 2] = ct; } }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  };
  return { geometry: g, set };
}

// ───────────── expression + gesture presets ─────────────
const EXPR_DEF = { lidU: 0.17, lidD: 0.04, lidTilt: 0, browY: 0, browRot: 0, browY_L: 0, browY_R: 0, browRot_L: 0, browRot_R: 0, lidU_L: 0, lidU_R: 0,
  open: 0, smile: 0.3, mwidth: 1, round: 0, teeth: 0, pupil: 1, blush: 0, eyeScale: 1 };
export const EXPR = {
  neutral: {},
  happy: { smile: 0.85, lidD: 0.3, browY: 0.02, blush: 0.5 },
  grin: { smile: 1, open: 0.5, teeth: 1, lidD: 0.38, browY: 0.035, blush: 0.6 },
  laugh: { smile: 1, open: 0.85, teeth: 1, lidU: 0.9, lidD: 0.3, browY: 0.04, blush: 0.7 },
  sad: { smile: -0.75, browRot: -0.38, browY: 0.02, lidU: 0.36, pupil: 1.1 },
  angry: { smile: -0.55, browRot: 0.5, browY: -0.045, lidU: 0.3, lidTilt: 0.35, teeth: 0 },
  shock: { open: 0.9, round: 0.85, lidU: 0, lidD: 0, browY: 0.085, pupil: 0.5, mwidth: 0.75, smile: 0, eyeScale: 1.08 },
  surprise: { open: 0.4, round: 0.7, lidU: 0, lidD: 0, browY: 0.065, pupil: 0.75, mwidth: 0.7, smile: 0 },
  suspicious: { lidU: 0.5, lidD: 0.34, browY: -0.035, browRot: 0.18, smile: -0.2, mwidth: 0.7 },
  sleepy: { lidU: 0.66, lidD: 0.08, browY: -0.012, browRot: -0.12, smile: 0.05, mwidth: 0.8 },
  asleep: { lidU: 1, lidD: 0.02, browY: -0.005, browRot: -0.1, smile: 0.35, mwidth: 0.7 },
  deadpan: { lidU: 0.47, lidD: 0.06, browY: -0.028, smile: -0.06, mwidth: 0.9, pupil: 0.85 },
  smug: { lidU: 0.44, lidD: 0.2, smile: 0.7, browY_L: 0.05, browRot: 0.1, mwidth: 0.85 },
  worried: { browRot: -0.32, browY: 0.035, smile: -0.45, open: 0.16, lidU: 0.08, mwidth: 0.8, pupil: 0.8 },
  confused: { browY_L: 0.065, browY_R: -0.02, browRot_R: 0.22, smile: -0.25, mwidth: 0.62, lidU_R: 0.2 },
  wow: { open: 0.65, smile: 0.7, lidU: 0, browY: 0.07, pupil: 1.25, teeth: 1, blush: 0.4 },
  pleased: { smile: 0.7, lidU: 0.3, lidD: 0.25, browY: 0.03, mwidth: 0.85, blush: 0.4 },
  ooh: { open: 0.35, round: 1, lidU: 0.05, browY: 0.05, mwidth: 0.6, smile: 0, pupil: 1.15 },
  annoyed: { lidU: 0.42, lidD: 0.15, browRot: 0.3, browY: -0.03, smile: -0.4, mwidth: 0.8 },
};
const ARM_DEF = { handL: [0.37, 0.02, 0.06], handR: [-0.37, 0.02, 0.06], elbowL: [0.6, -0.2, -0.6], elbowR: [-0.6, -0.2, -0.6], gripL: 'open', gripR: 'open' };
export const GEST = {
  rest: {},
  hips: { handL: [0.27, 0.1, 0.08], handR: [-0.27, 0.1, 0.08], elbowL: [1, 0, -0.5], elbowR: [-1, 0, -0.5], gripL: 'fist', gripR: 'fist' },
  shrug: { handL: [0.5, 0.36, 0.12], handR: [-0.5, 0.36, 0.12], elbowL: [0.4, -1, 0], elbowR: [-0.4, -1, 0] },
  up: { handL: [0.36, 0.86, 0.05], handR: [-0.36, 0.86, 0.05], elbowL: [1, -0.2, 0], elbowR: [-1, -0.2, 0] },
  balance: { handL: [0.6, 0.42, 0.0], handR: [-0.6, 0.42, 0.0], elbowL: [0.2, -1, 0], elbowR: [-0.2, -1, 0] },
  pointL: { handL: [0.62, 0.42, 0.18], elbowL: [0.3, -1, 0], gripL: 'point' },
  pointR: { handR: [-0.62, 0.42, 0.18], elbowR: [-0.3, -1, 0], gripR: 'point' },
  pointFwd: { handR: [-0.16, 0.4, 0.5], elbowR: [-1, -0.6, 0], gripR: 'point' },
  wave: { handL: [0.46, 0.82, 0.1], elbowL: [1, -0.3, 0] },
  think: { handR: [-0.1, 0.5, 0.3], elbowR: [-1, -0.8, 0.2], gripR: 'fist', handL: [0.2, 0.16, 0.2], elbowL: [1, -0.2, -0.2] },
  holdR: { handR: [-0.2, 0.3, 0.34], elbowR: [-1, -0.7, -0.1], gripR: 'fist' },
  holdBoth: { handL: [0.13, 0.22, 0.36], handR: [-0.13, 0.22, 0.36], elbowL: [1, -0.7, -0.1], elbowR: [-1, -0.7, -0.1] },
  cheeks: { handL: [0.3, 0.62, 0.25], handR: [-0.3, 0.62, 0.25], elbowL: [1, -0.8, 0.2], elbowR: [-1, -0.8, 0.2] },
  reachUpR: { handR: [-0.2, 0.75, 0.42], elbowR: [-1, -0.4, -0.2] },
};

export class Hero {
  constructor(o = {}) {
    this.seed = o.seed ?? 1;
    const M = this.mat = {
      skin: toon(PAL.skin, { rim: 1.2 }), skinD: toon(PAL.skinD), hood: toon(PAL.hood, { rim: 1.1 }), hoodD: toon(PAL.hoodD),
      white: toon(0xffffff, { spec: 0.0, rim: 0.4, shade: 0.55 }), pupil: toon(PAL.pupil, { flat: 1, rim: 0 }), hi: toon(0xffffff, { flat: 1, rim: 0 }),
      brow: toon(PAL.brow, { rim: 0.3 }), shoe: toon(PAL.shoe), sole: toon(PAL.sole), line: toon(0x5a2c0a, { flat: 0.6, rim: 0 }), earIn: toon(0xffc078),
    };
    this.root = group(); this.rig = group({ parent: this.root });
    this.bodyG = group({ parent: this.rig, pos: [0, HIP_Y, 0] });
    // body (hoodie)
    const prof = [[0, -0.035], [0.13, -0.03], [0.225, 0.02], [0.275, 0.12], [0.268, 0.24], [0.225, 0.35], [0.165, 0.43], [0.09, 0.475], [0, 0.485]];
    mesh(geo.lathe(prof, 30), M.hood, { parent: this.bodyG });
    mesh(geo.torus(0.165, 0.062, 10, 26), M.hoodD, { parent: this.bodyG, pos: [0, 0.445, -0.045], rot: [1.25, 0, 0], scale: [1.12, 1.15, 1] }); // hood roll
    mesh(geo.rbox(0.25, 0.1, 0.06, 0.03), M.hoodD, { parent: this.bodyG, pos: [0, 0.1, 0.245], rot: [-0.12, 0, 0] }); // pocket
    for (const s of [-1, 1]) { // drawstrings
      mesh(geo.capsule(0.011, 0.09, 4, 8), M.white, { parent: this.bodyG, pos: [s * 0.055, 0.345, 0.215], rot: [0.35, 0, s * -0.1] });
      mesh(geo.sphere(0.02, 10, 8), M.white, { parent: this.bodyG, pos: [s * 0.062, 0.29, 0.243] });
    }
    // head
    this.headG = group({ parent: this.bodyG, pos: [0, 0.46, 0] });
    const hc = this.headC = group({ parent: this.headG, pos: HEAD_C });
    mesh(geo.sphere(1, 44, 30), M.skin, { parent: hc, scale: HEAD_R });
    for (const s of [-1, 1]) { // ears
      mesh(geo.sphere(0.09, 18, 14), M.skin, { parent: hc, pos: [s * 0.335, 0.255, -0.03], scale: [1, 1, 0.62], rot: [0, s * 0.3, 0] });
      mesh(geo.sphere(0.055, 22, 16), M.earIn, { parent: hc, pos: [s * 0.34, 0.255, 0.0], scale: [1, 1, 0.5], rot: [0, s * 0.3, 0] });
    }
    this.tuft = group({ parent: hc, pos: [0, 0.345, 0.03] }); // hair tuft
    [[0.02, 0.19, 0.55], [-0.03, 0.15, -0.35], [0.0, 0.12, -1.0]].forEach(([x, len, rz], i) => {
      const g = group({ parent: this.tuft, pos: [x, 0, 0], rot: [0.15 - i * 0.1, 0, rz] });
      mesh(geo.cone(0.034, len, 10), M.brow, { parent: g, pos: [0, len / 2 - 0.01, 0] });
    });
    // muzzle + blush + mouth decals (sphere patches hugging the head)
    const patch = (rad, az0, az1, el0, el1, mat, order) => {
      const g = track(new THREE.SphereGeometry(rad, 20, 12, (90 + az0) * DEG, (az1 - az0) * DEG, (90 - el1) * DEG, (el1 - el0) * DEG));
      const m = mesh(g, mat, { parent: hc, scale: HEAD_R, cast: false, order }); return m;
    };
    const muz = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 8, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.72, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    patch(1.006, -44, 44, -72, -4, toon(PAL.muzzle, { map: muz.tex, transparent: true, rim: 0 }), 1);
    const bl = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    this.blushMat = toon(0xff5a6e, { map: bl.tex, transparent: true, rim: 0, opacity: 0 });
    patch(1.009, 44, 74, -34, -8, this.blushMat, 2); patch(1.009, -74, -44, -34, -8, this.blushMat, 2);
    this.mouthTex = canvasTex(256, 160, null, { dynamic: true });
    this.mouthMat = toon(0xffffff, { map: this.mouthTex.tex, transparent: true, rim: 0, shade: 0.5 });
    patch(1.014, -40, 40, -62, -14, this.mouthMat, 3);
    this._mouthKey = '';
    // eyes
    this.eyes = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const eg = group({ parent: hc, pos: [s * EYE_X, EYE_Y, EYE_Z], scale: EYE_S });
      mesh(geo.sphere(EYE_R, 30, 22), M.white, { parent: eg });
      const pv = group({ parent: eg });
      const cap = makeCap(EYE_R * 1.012); const pm = mesh(cap.geometry, M.pupil, { parent: pv, cast: false });
      const hv = group({ parent: pv, rot: [-0.3, 0.27, 0] }); const hcap = makeCap(EYE_R * 1.03, 3, 14); hcap.set(0.19); mesh(hcap.geometry, M.hi, { parent: hv, cast: false });
      const hv2 = group({ parent: pv, rot: [0.26, -0.24, 0] }); const hcap2 = makeCap(EYE_R * 1.03, 2, 10); hcap2.set(0.085); mesh(hcap2.geometry, M.hi, { parent: hv2, cast: false });
      const mkLid = (upper) => {
        const tg = group({ parent: eg });
        const lg = track(new THREE.SphereGeometry(EYE_R * 1.075, 26, 10, 0, Math.PI * 2, upper ? 0 : Math.PI / 2, Math.PI / 2));
        const lid = mesh(lg, M.skin, { parent: tg, cast: false });
        if (upper) mesh(geo.torus(EYE_R * 1.078, 0.0085, 6, 40, Math.PI), M.line, { parent: lid, rot: [Math.PI / 2, 0, 0], cast: false });
        return { tg, lid };
      };
      const up = mkLid(true), dn = mkLid(false);
      const bg = group({ parent: hc });
      mesh(geo.capsule(0.031, 0.125, 6, 12), M.brow, { parent: bg, rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.7], cast: false });
      this.eyes[side] = { s, eg, pv, cap, up, dn, bg };
    }
    // arms
    this.arms = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const hose = new Hose(0.066, M.hood, { endRadius: 0.058, segs: 12, radial: 10 }); this.bodyG.add(hose.mesh);
      const hg = group({ parent: this.bodyG });
      mesh(geo.sphere(0.066, 14, 10), M.hoodD, { parent: hg, pos: [0, -0.035, 0], scale: [1, 0.55, 1] }); // cuff
      mesh(geo.sphere(0.08, 18, 14), M.skin, { parent: hg, pos: [0, 0.035, 0], scale: [1, 1, 0.78] }); // palm
      const fingers = [];
      for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.5; const fg = group({ parent: hg, pos: [Math.sin(a) * 0.05, 0.035 + Math.cos(a) * 0.062, 0], rot: [0, 0, -a] });
        mesh(geo.capsule(0.027, 0.05, 5, 10), M.skin, { parent: fg, pos: [0, 0.02, 0] }); fingers.push(fg); }
      const thumb = group({ parent: hg, pos: [s * 0.07, 0.035, 0.012], rot: [0, 0, -s * 1.0] });
      mesh(geo.capsule(0.027, 0.035, 5, 10), M.skin, { parent: thumb, pos: [0, 0.015, 0] });
      this.arms[side] = { s, hose, hg, fingers, thumb, shoulder: V3(s * 0.222, 0.33, 0) };
    }
    // legs + shoes
    this.legs = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const hose = new Hose(0.06, M.skin, { endRadius: 0.052, segs: 8, radial: 10 }); this.rig.add(hose.mesh);
      const fg = group({ parent: this.rig });
      mesh(geo.sphere(1, 18, 14), M.shoe, { parent: fg, pos: [0, 0.07, 0.04], scale: [0.105, 0.078, 0.165] });
      mesh(geo.sphere(1, 18, 10), M.sole, { parent: fg, pos: [0, 0.03, 0.04], scale: [0.112, 0.036, 0.175] });
      mesh(geo.sphere(0.07, 12, 10), M.shoe, { parent: fg, pos: [0, 0.1, -0.02], scale: [1, 0.9, 1] });
      this.legs[side] = { s, hose, fg };
    }
    this.p = {}; this.reset(0);
  }

  // ───────────── pose API ─────────────
  reset(t = 0) {
    this.t = t;
    Object.assign(this.p, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, rollZ: 0, scale: 1, bounce: 0, lean: 0, tilt: 0, twist: 0, squash: 1,
      headYaw: 0, headPitch: 0, headRoll: 0, lookX: 0, lookY: 0, tuft: 0, blink: -1,
      handWorldL: null, handWorldR: null, handRollL: 0, handRollR: 0,
      footL: [0.12, 0, 0.02], footR: [-0.12, 0, 0.02], footYawL: 0.16, footYawR: -0.16, footPitchL: 0, footPitchR: 0 });
    for (const k in EXPR_DEF) this.p[k] = EXPR_DEF[k];
    for (const k in ARM_DEF) this.p[k] = Array.isArray(ARM_DEF[k]) ? ARM_DEF[k].slice() : ARM_DEF[k];
    return this;
  }
  /** gentle life: breathing, micro head sway, eye darts */
  idle(t, amt = 1) {
    const p = this.p, sd = this.seed * 13.7;
    p.squash += 0.012 * Math.sin(t * 2.1 + sd) * amt;
    p.headRoll += 0.02 * noise1(t * 0.5, sd) * amt; p.headYaw += 0.03 * noise1(t * 0.37, sd + 3) * amt;
    p.lookX += 0.06 * noise1(t * 0.8, sd + 7) * amt; p.lookY += 0.04 * noise1(t * 0.6, sd + 9) * amt;
    return this;
  }
  /** blend current face toward a named expression */
  express(name, w = 1) {
    const e = EXPR[name] || {}, p = this.p;
    for (const k in EXPR_DEF) p[k] = lerp(p[k], (k in e) ? e[k] : EXPR_DEF[k], w);
    return this;
  }
  /** keys: [[time,'name'], ...] → crossfades between expressions with a little squash pop on each change */
  mood(keys, t, fade = 0.16) {
    let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    if (i > 0) this.express(keys[i - 1][1], 1); else this.express(keys[0][1], 1);
    if (i > 0) { const u = ease.outCubic(clamp((t - keys[i][0]) / fade)); this.express(keys[i][1], u);
      const b = bump(t, keys[i][0], 0.24); this.p.squash += 0.07 * b; this.p.headPitch -= 0.05 * b; }
    return this;
  }
  gesture(name, w = 1) {
    const g = GEST[name] || {}, p = this.p;
    for (const k in ARM_DEF) { const v = (k in g) ? g[k] : ARM_DEF[k];
      if (Array.isArray(v)) { for (let i = 0; i < 3; i++) p[k][i] = lerp(p[k][i], v[i], w); } else if (w > 0.5) p[k] = v; }
    return this;
  }
  pose(keys, t, fade = 0.3) {
    let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    this.gesture(keys[Math.max(0, i - 1)][1], 1);
    if (i > 0) this.gesture(keys[i][1], ease.outBack(clamp((t - keys[i][0]) / fade)));
    return this;
  }
  /** walking cycle; phase in cycles (1 = two steps) */
  walk(phase, amt = 1) {
    const p = this.p, TAU = Math.PI * 2;
    const a = phase * TAU, b = a + Math.PI;
    p.footL[2] += Math.sin(a) * 0.15 * amt; p.footL[1] += Math.max(0, Math.cos(a)) * 0.1 * amt; p.footPitchL = -Math.max(0, Math.cos(a)) * 0.5 * amt + Math.max(0, -Math.cos(a)) * 0.12 * amt;
    p.footR[2] += Math.sin(b) * 0.15 * amt; p.footR[1] += Math.max(0, Math.cos(b)) * 0.1 * amt; p.footPitchR = -Math.max(0, Math.cos(b)) * 0.5 * amt + Math.max(0, -Math.cos(b)) * 0.12 * amt;
    p.bounce += Math.abs(Math.sin(a)) * 0.035 * amt - 0.012 * amt; p.tilt += Math.sin(a) * 0.035 * amt; p.twist += Math.sin(a) * 0.08 * amt;
    p.handL[2] += -Math.sin(a) * 0.14 * amt; p.handR[2] += -Math.sin(b) * 0.14 * amt; p.handL[1] += 0.03 * amt; p.handR[1] += 0.03 * amt;
    p.headRoll += -Math.sin(a) * 0.02 * amt;
    return this;
  }
  /** hide/show legs + shoes (e.g. tucked under a blanket) */
  showLegs(v) { for (const k of ['L', 'R']) { this.legs[k].hose.mesh.visible = v; this.legs[k].fg.visible = v; } return this; }
  /** lip flap for on-camera talking (amp 0..1) */
  talk(amp) { const p = this.p; p.open = Math.max(p.open, amp * 0.7); p.round = Math.max(p.round, 0.25 * amp); return this; }

  _drawMouth() {
    const p = this.p, key = [p.open, p.smile, p.mwidth, p.round, p.teeth].map((v) => v.toFixed(3)).join(',');
    if (key === this._mouthKey) return; this._mouthKey = key;
    this.mouthTex.redraw((c, W, H) => {
      c.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H * 0.44, rd = clamp(p.round), op = clamp(p.open), sm = clamp(p.smile, -1, 1);
      const w = W * 0.30 * p.mwidth * (1 - 0.5 * rd);
      const cornerY = cy - sm * H * 0.15 * (1 - rd);
      const midY = cy + sm * H * 0.11 * (1 - rd);
      c.lineCap = 'round'; c.lineJoin = 'round'; const LINE = '#4a1d08';
      if (op < 0.05) {
        c.strokeStyle = LINE; c.lineWidth = H * 0.075;
        c.beginPath(); c.moveTo(cx - w, cornerY); c.quadraticCurveTo(cx, 2 * midY - cornerY, cx + w, cornerY); c.stroke();
        if (sm > 0.35) { // snaggle tooth peeking out
          c.fillStyle = '#fff'; c.strokeStyle = LINE; c.lineWidth = H * 0.03; const tx = cx + w * 0.38, ty = lerp(cornerY, midY, 0.62);
          c.beginPath(); c.roundRect(tx - W * 0.03, ty - H * 0.01, W * 0.06, H * 0.12, [0, 0, 8, 8]); c.fill(); c.stroke();
        }
      } else {
        const yU = lerp(midY - op * H * 0.09, cy - op * H * 0.25, rd), yL = lerp(midY + op * H * 0.40, cy + op * H * 0.27, rd);
        const path = () => { c.beginPath(); c.moveTo(cx - w, cornerY); c.quadraticCurveTo(cx, 2 * yU - cornerY, cx + w, cornerY); c.quadraticCurveTo(cx, 2 * yL - cornerY, cx - w, cornerY); c.closePath(); };
        path(); c.fillStyle = '#5a1020'; c.fill();
        c.save(); path(); c.clip();
        c.fillStyle = '#ff7f8e'; c.beginPath(); c.ellipse(cx, yL + H * 0.03, w * 0.62, H * 0.17, 0, 0, Math.PI * 2); c.fill();
        if (p.teeth > 0.3) { c.fillStyle = '#fff'; c.fillRect(cx - w, Math.min(yU, cornerY) - H * 0.1, w * 2, H * 0.1 + H * 0.085); }
        else { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(cx + w * 0.2, Math.min(yU, cornerY) - H * 0.02, W * 0.065, H * 0.14, [0, 0, 8, 8]); c.fill(); }
        c.restore();
        path(); c.strokeStyle = LINE; c.lineWidth = H * 0.06; c.stroke();
      }
    });
  }

  apply() {
    const p = this.p, t = this.t;
    this.root.position.set(p.x, p.y, p.z); this.root.rotation.set(p.pitch, p.yaw, p.rollZ, 'YXZ'); this.root.scale.setScalar(p.scale);
    const sq = p.squash, inv = 1 / Math.sqrt(sq); this.rig.scale.set(inv, sq, inv);
    this.bodyG.position.set(0, HIP_Y + p.bounce, 0); this.bodyG.rotation.set(p.lean, p.twist, p.tilt, 'YXZ');
    this.headG.rotation.set(p.headPitch, p.headYaw, p.headRoll, 'YXZ');
    this.tuft.rotation.set(p.tuft * 0.6, 0, p.tuft);
    // blink
    let blink = p.blink;
    if (blink < 0) { const slot = 3.1, k = Math.floor(t / slot), tb = k * slot + 0.5 + hash(k + this.seed * 9.1) * 2.0; blink = bump(t, tb, 0.17); }
    for (const side of ['L', 'R']) {
      const e = this.eyes[side], s = e.s;
      e.eg.scale.set(EYE_S[0] * p.eyeScale, EYE_S[1] * p.eyeScale, EYE_S[2]);
      e.pv.rotation.set(-p.lookY * 0.5, p.lookX * 0.55 - s * 0.06, 0);
      e.cap.set(clamp(0.6 * p.pupil, 0.12, 1.0));
      const lu = clamp(lerp(clamp(p.lidU + p['lidU_' + side]), 1, blink)), ld = clamp(p.lidD + (blink > 0 ? blink * 0.1 : 0));
      e.up.lid.rotation.x = -lerp(82, -60, lu) * DEG; e.dn.lid.rotation.x = -lerp(-84, 60, ld) * DEG;
      e.up.tg.rotation.z = s * p.lidTilt * (1 - blink); e.dn.tg.rotation.z = -s * p.lidTilt * 0.3;
      const by = EYE_Y + 0.212 + p.browY + p['browY_' + side], bx = s * (EYE_X + 0.012);
      const dy = (by - EYE_Y) / (EYE_R * EYE_S[1] * 1.09);
      const zEye = Math.abs(dy) < 1 ? EYE_Z + EYE_R * EYE_S[2] * 1.09 * Math.sqrt(1 - dy * dy) : 0;
      e.bg.position.set(bx, by, Math.max(headZ(bx, by), zEye) + 0.018);
      e.bg.rotation.set(-0.35, 0, s * (p.browRot + p['browRot_' + side]));
    }
    this.blushMat.uniforms.uOpacity.value = clamp(p.blush) * 0.75;
    this._drawMouth();
    // arms
    const par = this.root.parent; if (par) par.updateWorldMatrix(true, false);
    this.root.updateMatrixWorld(true);
    for (const side of ['L', 'R']) {
      const a = this.arms[side], S = a.shoulder, T = _t.set(...p['hand' + side]);
      const wv = p['handWorld' + side]; if (wv) { T.set(wv[0], wv[1], wv[2]); this.bodyG.worldToLocal(T); }
      const d = _d.subVectors(T, S), len = d.length();
      const h = _h.set(...p['elbow' + side]); h.addScaledVector(d, -h.dot(d) / Math.max(1e-6, len * len)); if (h.lengthSq() < 1e-6) h.set(0, 0, -1); h.normalize();
      const sag = 0.433 * Math.sqrt(Math.max(0, ARM_L * ARM_L - len * len)) + 0.015;
      _c.addVectors(S, T).multiplyScalar(0.5).addScaledVector(h, sag * 2);
      a.hose.set(S, _c, T);
      a.hg.position.copy(T); a.hg.quaternion.setFromUnitVectors(_up, a.hose.endDir);
      if (p['handRoll' + side]) a.hg.rotateY(p['handRoll' + side]);
      const grip = p['grip' + side];
      a.fingers.forEach((f, i) => { const ext = grip === 'open' ? 1 : grip === 'point' ? (i === 1 ? 1.5 : 0.25) : 0.25; f.scale.set(1, ext, 1); });
      a.thumb.scale.set(1, grip === 'open' ? 1 : 0.6, 1);
    }
    // legs
    for (const side of ['L', 'R']) {
      const l = this.legs[side], s = l.s, f = p['foot' + side];
      const hip = _t.set(s * 0.11, HIP_Y + p.bounce - 0.01, 0), ank = _d.set(f[0], f[1] + 0.1, f[2] - 0.02);
      const len = hip.distanceTo(ank), sag = 0.433 * Math.sqrt(Math.max(0, LEG_L * LEG_L - len * len));
      _c.addVectors(hip, ank).multiplyScalar(0.5); _c.z += sag * 2; _c.x += s * sag * 0.6;
      l.hose.set(hip, _c, ank);
      l.fg.position.set(f[0], f[1], f[2]); l.fg.rotation.set(p['footPitch' + side], p['footYaw' + side], 0, 'YXZ');
    }
    this.root.updateMatrixWorld(true);
    return this;
  }
  /** world position of a point relative to the head centre */
  headWorld(dx = 0, dy = 0, dz = 0) { return this.headC.localToWorld(V3(dx, dy, dz)); }
  handWorld(side) { return this.arms[side].hg.localToWorld(V3(0, 0.04, 0)); }
}
const _t = V3(), _d = V3(), _h = V3(), _c = V3(), _up = V3(0, 1, 0);
