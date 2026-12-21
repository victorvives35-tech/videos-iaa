// THE CAST — one rig, many characters (Mango + everyone else). Generalised from hero.js:
// `new Hero()` is still exactly Mango. See docs/api/cast.md.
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
  cry: { smile: -0.9, open: 0.4, browRot: -0.45, browY: 0.035, lidU: 0.55, lidD: 0.25, mwidth: 0.85 },
  sob: { open: 0.95, smile: -0.7, browRot: -0.48, browY: 0.075, lidU: 0.9, lidD: 0.3, mwidth: 0.95 },
  love: { smile: 0.9, open: 0.18, lidU: 0.3, lidD: 0.2, browY: 0.045, browRot: -0.14, pupil: 1.45, blush: 1 },
  dizzy: { lidU_L: 0.4, lidU_R: 0.05, pupil: 0.45, open: 0.3, round: 0.3, smile: -0.2, mwidth: 0.7, browY_L: -0.02, browY_R: 0.05, browRot: -0.15 },
  bored: { lidU: 0.55, lidD: 0.02, browY: 0.015, browRot: -0.06, smile: -0.2, mwidth: 0.6, pupil: 0.9 },
  proud: { lidU: 0.86, lidD: 0.3, browY: 0.045, smile: 0.85, mwidth: 0.9, blush: 0.35 },
  scared: { open: 0.5, smile: -0.7, round: 0.25, browRot: -0.45, browY: 0.07, lidU: 0, lidD: 0, pupil: 0.45, mwidth: 0.85, eyeScale: 1.06 },
  wink: { lidU_L: 0.9, smile: 0.85, open: 0.3, teeth: 1, browY_R: 0.035, browY_L: -0.02, blush: 0.4 },
  evil: { smile: 1, open: 0.4, teeth: 1, browRot: 0.55, browY: -0.035, lidU: 0.36, lidTilt: 0.35, pupil: 0.7, mwidth: 1.1 },
  sheepish: { smile: 0.45, open: 0.2, teeth: 1, browRot: -0.3, browY: 0.035, lidU: 0.3, lidD: 0.2, mwidth: 0.75, blush: 0.8 },
  exhausted: { lidU: 0.7, lidD: 0.3, browRot: -0.3, browY: -0.005, smile: -0.35, open: 0.25, round: 0.4, mwidth: 0.75, pupil: 0.8 },
  disgust: { smile: -0.8, open: 0.14, teeth: 1, lidU: 0.45, lidD: 0.4, browY_L: -0.04, browY_R: 0.03, browRot: 0.22, mwidth: 0.7 },
  determined: { smile: 0.2, browRot: 0.42, browY: -0.03, lidU: 0.24, lidD: 0.14, lidTilt: 0.2, mwidth: 0.75 },
  awkward: { smile: 0.15, open: 0.14, teeth: 1, browY_L: 0.05, browRot: -0.18, lidU: 0.1, pupil: 0.7, mwidth: 1.15 },
  thinking: { lidU: 0.3, browY_L: 0.055, browY_R: -0.02, smile: -0.1, mwidth: 0.45, pupil: 0.95 },
  sly: { lidU: 0.55, lidD: 0.3, smile: 0.65, mwidth: 0.95, browY_R: 0.045, browY_L: -0.025, browRot: 0.2 },
  hopeful: { smile: 0.45, open: 0.14, browRot: -0.3, browY: 0.055, lidU: 0.02, pupil: 1.35, mwidth: 0.7 },
  embarrassed: { smile: -0.15, browRot: -0.34, browY: 0.03, lidU: 0.4, lidD: 0.22, mwidth: 0.55, blush: 1, pupil: 0.85 },
  relieved: { smile: 0.6, open: 0.24, lidU: 0.92, lidD: 0.2, browRot: -0.22, browY: 0.035, mwidth: 0.75, blush: 0.3 },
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
  phone: { handR: [-0.1, 0.27, 0.39], elbowR: [-1, -0.7, -0.1], gripR: 'fist' },
  phoneUp: { handR: [-0.45, 0.67, 0.1], elbowR: [-1, -0.7, 0.1], gripR: 'fist' },
  cross: { handL: [-0.19, 0.21, 0.29], handR: [0.19, 0.28, 0.32], elbowL: [1, -0.4, 0.3], elbowR: [-1, -0.4, 0.3], gripL: 'fist', gripR: 'fist' },
  facepalm: { handR: [-0.1, 0.76, 0.48], elbowR: [-1, -0.8, 0.2], gripR: 'flat' },
  cheer: { handL: [0.52, 0.96, 0.12], handR: [-0.52, 0.96, 0.12], elbowL: [1, -0.2, 0], elbowR: [-1, -0.2, 0], gripL: 'fist', gripR: 'fist' },
  clap: { handL: [0.07, 0.35, 0.43], handR: [-0.07, 0.35, 0.43], elbowL: [1, -0.7, 0], elbowR: [-1, -0.7, 0], gripL: 'flat', gripR: 'flat' },
  type: { handL: [0.15, 0.17, 0.42], handR: [-0.15, 0.17, 0.42], elbowL: [1, -0.4, -0.2], elbowR: [-1, -0.4, -0.2], gripL: 'flat', gripR: 'flat' },
  carry: { handL: [0.23, 0.17, 0.4], handR: [-0.23, 0.17, 0.4], elbowL: [1, -0.5, -0.2], elbowR: [-1, -0.5, -0.2], gripL: 'flat', gripR: 'flat' },
  chin: { handR: [-0.07, 0.45, 0.39], elbowR: [-1, -1, 0.2], gripR: 'fist' },
  scratch: { handR: [-0.39, 1.01, 0.1], elbowR: [-1, 0, 0] },
  thumbsUp: { handR: [-0.42, 0.36, 0.32], elbowR: [-1, -0.8, 0], gripR: 'thumb' },
  salute: { handR: [-0.37, 0.95, 0.28], elbowR: [-1, -0.2, 0], gripR: 'flat' },
  shake: { handR: [-0.08, 0.23, 0.54], elbowR: [-1, -0.8, 0], gripR: 'flat' },
  holdL: { handL: [0.2, 0.3, 0.34], elbowL: [1, -0.7, -0.1], gripL: 'fist' },
  drive: { handL: [0.2, 0.3, 0.42], handR: [-0.2, 0.3, 0.42], elbowL: [1, -0.6, -0.1], elbowR: [-1, -0.6, -0.1], gripL: 'fist', gripR: 'fist' },
  coverEyes: { handL: [0.16, 0.77, 0.49], handR: [-0.16, 0.77, 0.49], elbowL: [1, -0.8, 0.2], elbowR: [-1, -0.8, 0.2], gripL: 'flat', gripR: 'flat' },
  plead: { handL: [0.045, 0.39, 0.41], handR: [-0.045, 0.39, 0.41], elbowL: [1, -0.8, 0], elbowR: [-1, -0.8, 0], gripL: 'flat', gripR: 'flat' },
  behind: { handL: [0.1, 0.1, -0.3], handR: [-0.1, 0.1, -0.3], elbowL: [1, 0, -0.4], elbowR: [-1, 0, -0.4], gripL: 'fist', gripR: 'fist' },
  stop: { handR: [-0.26, 0.42, 0.52], elbowR: [-1, -0.8, 0] },
  offer: { handR: [-0.32, 0.24, 0.47], elbowR: [-1, -0.6, -0.2], gripR: 'flat' },
  raiseL: { handL: [0.42, 0.92, 0.08], elbowL: [1, -0.2, 0] },
  raiseR: { handR: [-0.42, 0.92, 0.08], elbowR: [-1, -0.2, 0] },
  armsWide: { handL: [0.72, 0.4, 0.14], handR: [-0.72, 0.4, 0.14], elbowL: [0, -1, 0], elbowR: [0, -1, 0] },
  write: { handR: [-0.05, 0.2, 0.42], elbowR: [-1, -0.5, -0.1], gripR: 'fist', handL: [0.2, 0.17, 0.39], elbowL: [1, -0.5, -0.2], gripL: 'flat' },
  drink: { handR: [-0.1, 0.5, 0.47], elbowR: [-1, -0.8, 0], gripR: 'fist' },
  wipeBrow: { handR: [-0.22, 0.99, 0.37], elbowR: [-1, -0.3, 0.2], gripR: 'flat' },
  fistPump: { handR: [-0.4, 0.55, 0.28], elbowR: [-0.6, -1, -0.2], gripR: 'fist' },
  tapFwd: { handR: [-0.12, 0.3, 0.56], elbowR: [-1, -0.6, 0], gripR: 'point' },
  hugSelf: { handL: [-0.2, 0.31, 0.3], handR: [0.2, 0.23, 0.33], elbowL: [1, -0.2, 0.4], elbowR: [-1, -0.2, 0.4] },
};

// ───────────────────────── cast table ─────────────────────────
const BASE = { seed: 1, skin: PAL.skin, skinD: null, muzzle: PAL.muzzle, earIn: null, hair: PAL.brow, top: PAL.hood, topD: null, legs: null, shoe: PAL.shoe, sole: PAL.sole, pupil: PAL.pupil,
  belly: null, limb: null, scale: 1, fat: 1, headScale: 1, ears: 'round', hairStyle: 'tuft', hairVol: 1, hat: null, hatColor: null, glasses: null,
  moustache: null, beard: null, goatee: null, freckles: false, lashes: false, eyePatches: null, tooth: null, outfit: 'hoodie', tie: null, under: 0xf7f4ee, print: null, stripes: null, acc: [], accColor: {}, lod: 0 };

export const CAST = {
  mango: { tooth: true },
  brad: { skin: 0xf6cd52, muzzle: 0xffe9a8, hair: 0x6b3a18, hairStyle: 'side', glasses: 'square', outfit: 'shirt', top: 0xf6f4ff, tie: 0xe0303c, legs: 0x8d93a6, shoe: 0x6a4028, sole: 0x3c2416 },
  gary: { skin: 0xc8864e, muzzle: 0xe2ac78, hair: 0xb9bac4, hairStyle: 'balding', hat: 'flatcap', hatColor: 0x4c8c46, moustache: 'big', outfit: 'flannel', top: 0xd2382e, legs: 0x4a5270, shoe: 0x5a3824, sole: 0x2e1c12, fat: 1.08 },
  dave: { skin: 0xb79cee, muzzle: 0xddcdfa, hair: 0x35203a, hairStyle: 'curly', outfit: 'tee', top: 0xf9c62c, legs: 0x4f5f9a, shoe: 0x8b5cf0, sole: 0xf4f0ff, fat: 1.3 },
  boss: { skin: 0x8c9cc4, muzzle: 0xb4c0de, hair: 0x221b2a, hairStyle: 'none', moustache: 'big', outfit: 'suit', top: 0x26346e, tie: 0xf2b526, legs: 0x1f2a58, shoe: 0x241c2c, sole: 0x100c16, scale: 1.12, fat: 1.18 },
  doctor: { skin: 0xf39db4, muzzle: 0xffcbd8, hair: 0x3c1e30, hairStyle: 'bun', glasses: 'round', lashes: true, outfit: 'labcoat', top: 0xf8f8fc, under: 0x4a7fe0, legs: 0x5a4a78, shoe: 0x4a7fe0, acc: ['stethoscope'] },
  teacher: { skin: 0x9a603c, muzzle: 0xc08a60, hair: 0xc4c0d0, hairStyle: 'bob', ears: 'none', glasses: 'half', lashes: true, outfit: 'cardigan', top: 0xd89c16, under: 0xfbf0d8, legs: 0x6a3a54, shoe: 0x7a2f48, sole: 0x3e1826 },
  aunt: { skin: 0xf8ae8c, muzzle: 0xffd2ba, hair: 0x8e78ae, hairStyle: 'curly', hairVol: 1.45, glasses: 'round', lashes: true, outfit: 'dress', top: 0x7b469c, print: 0xff9ec4, shoe: 0xe0487a, sole: 0x8a2448, acc: ['pearls'], fat: 1.16 },
  grandpa: { skin: 0xf1dcb2, muzzle: 0xfcedd0, hair: 0xfbfaf6, hairStyle: 'balding', moustache: 'big', glasses: 'half', outfit: 'cardigan', top: 0x4b8a58, under: 0xe8dcc0, legs: 0x8a7458, shoe: 0x7a4a2a, sole: 0x3c2414, scale: 0.96 },
  mom: { skin: 0xffb26c, muzzle: 0xffdcb4, hair: 0x7a3414, hairStyle: 'bun', lashes: true, outfit: 'dress', top: 0xf25a5c, print: 0xffc2b0, shoe: 0xfbf0e0, sole: 0xb83c44 },
  kidA: { skin: 0x72c2f4, muzzle: 0xbce3fb, hair: 0x243468, hairStyle: 'puffs', ears: 'none', lashes: true, outfit: 'tee', top: 0xff74ae, legs: 0x5a48a0, shoe: 0xffe04a, scale: 0.72, headScale: 1.05 },
  kidB: { skin: 0x86cc54, muzzle: 0xc0e89c, hair: 0x23521f, hairStyle: 'spiky', outfit: 'tee', top: 0x3668d8, stripes: 0xf4f6ff, legs: 0x3a3f66, shoe: 0xff8a3c, scale: 0.72, headScale: 1.05 },
  kidC: { skin: 0x88522f, muzzle: 0xb47c54, hair: 0x1e120c, hairStyle: 'curly', hairVol: 0.7, hat: 'capBack', hatColor: 0x2f66d8, outfit: 'tee', top: 0xe63a34, legs: 0x39405c, shoe: 0xf6f6f6, sole: 0x2f66d8, scale: 0.75, headScale: 1.04 },
  lemonKid: { skin: 0xeee466, muzzle: 0xf9f4ae, hair: 0x8a5212, hairStyle: 'side', hat: 'visor', hatColor: 0xffc800, freckles: true, outfit: 'tee', top: 0xf8f8ff, tie: 0x2b3a8c, legs: 0x2b3a8c, shoe: 0x241c2c, sole: 0x100c16, scale: 0.74, headScale: 1.05 },
  baby: { skin: 0xffc6a2, muzzle: 0xffe2cc, hair: 0xa0561e, hairStyle: 'curl', outfit: 'onesie', top: 0x9fd2ff, acc: ['pacifier'], scale: 0.46, headScale: 1.18, fat: 1.08 },
  sciA: { skin: 0xe69ad8, muzzle: 0xf6c6ec, hair: 0xfbfaff, hairStyle: 'wild', glasses: 'round', outfit: 'labcoat', top: 0xf4f6fa, under: 0x8a4a9a, legs: 0x54486a, shoe: 0x3a2c48, sole: 0x1c1424 },
  sciB: { skin: 0x74452f, muzzle: 0xa26e52, hair: 0x140e16, hairStyle: 'side', glasses: 'square', outfit: 'labcoat', top: 0xdfeaf6, under: 0xe8564a, tie: 0x2a2440, legs: 0x2e3450, shoe: 0x221a22, sole: 0x0e0a10, scale: 1.04 },
  dealer: { skin: 0x9cb07c, muzzle: 0xc4d2a8, hair: 0x2c2a20, hairStyle: 'side', hat: 'fedora', hatColor: 0x3c2c42, glasses: 'shades', outfit: 'trench', top: 0xb8905a, legs: 0x3a3040, shoe: 0x2a2028, sole: 0x120c12 },
  unplugger: { skin: 0xd8956a, muzzle: 0xedba94, hair: 0x6e3614, hairStyle: 'long', ears: 'none', hat: 'beanie', hatColor: 0x3c5a86, beard: 'bushy', outfit: 'flannel', top: 0x2f7c48, legs: 0x5a4636, shoe: 0x7a4c28, sole: 0x2e1c10, fat: 1.14, scale: 1.06 },
  lounger: { skin: 0xee8c74, muzzle: 0xfcbcaa, hair: 0x5a2410, hairStyle: 'side', hat: 'straw', glasses: 'shades', goatee: true, outfit: 'hawaiian', top: 0x2767cc, print: 0xffd83c, legs: 0xf2e2bc, shoe: 0xe8453c, sole: 0x7a1e1a, fat: 1.14 },
  maker: { skin: 0xb6744e, muzzle: 0xd89c74, hair: 0x2a1418, hairStyle: 'bun', hat: 'headband', hatColor: 0xee4a3c, lashes: true, outfit: 'apron', top: 0xf3e6c8, under: 0x35619c, legs: 0x4a4060, shoe: 0x8a5230, sole: 0x3c2414 },
  comedian: { skin: 0xffd39c, muzzle: 0xffe8c6, hair: 0x221838, hairStyle: 'pompadour', outfit: 'suit', top: 0x9238b4, tie: null, legs: 0x2c2040, shoe: 0xf4f0f8, sole: 0x2c2040, acc: ['bowtie'], accColor: { bowtie: 0xffd02c } },
  optimist: { skin: 0xf8968e, muzzle: 0xfec6be, hair: 0xc24a10, hairStyle: 'spiky', glasses: 'shades', outfit: 'tee', top: 0xffe21c, legs: 0x3e78d8, shoe: 0xffffff, sole: 0xff8a1c },
  doomsayer: { skin: 0xb6b0c8, muzzle: 0xd4d0e0, hair: 0xdedae8, hairStyle: 'none', ears: 'none', beard: 'long', outfit: 'robe', top: 0x322648, legs: 0x241a36, shoe: 0x4a3626, sole: 0x221810, scale: 1.04 },
  mayor: { skin: 0xf2b470, muzzle: 0xffd8a8, hair: 0x4a2410, hairStyle: 'balding', hat: 'tophat', hatColor: 0x231e2e, moustache: 'curl', outfit: 'suit', top: 0x6c2440, tie: 0xf4eee0, legs: 0x39303e, shoe: 0x1e1822, sole: 0x0c080e, acc: ['sash'], accColor: { sash: 0xffc92c }, fat: 1.24 },
  friend: { skin: 0x68b0ee, muzzle: 0xb4dbfa, hair: 0x14345c, hairStyle: 'side', hat: 'beanie', hatColor: 0xe8423a, outfit: 'hoodie', top: 0xffc52a, legs: 0x3c4a78, shoe: 0xe8423a, sole: 0xffffff },
  date: { skin: 0xffa2c2, muzzle: 0xffcede, hair: 0x5e1e48, hairStyle: 'bob', ears: 'none', lashes: true, outfit: 'cardigan', top: 0xb596f2, under: 0xfff4fa, legs: 0x7a4a90, shoe: 0xd83c78, sole: 0x7a1c42, acc: ['bow'], accColor: { bow: 0xff4f7c } },
  waiter: { skin: 0xd09064, muzzle: 0xe8b890, hair: 0x160e12, hairStyle: 'side', moustache: 'thin', outfit: 'vest', top: 0xfbfbff, under: 0x8c1f34, legs: 0x1e1824, shoe: 0x17121c, sole: 0x08060a, acc: ['bowtie'], accColor: { bowtie: 0x1c1622 } },
  caveman: { tooth: true, hairStyle: 'messy', outfit: 'fur', top: 0xc99a5c, shoe: PAL.skin, sole: 0xc96a1e },
  panda: { skin: 0xf7f4ee, muzzle: null, earIn: 0x4a4250, earColor: 0x231d28, hair: 0x231d28, hairStyle: 'none', ears: 'bear', eyePatches: 0x231d28, outfit: 'none', limb: 0x231d28, belly: 0xffffff, shoe: 0x231d28, sole: 0x3a3240, fat: 1.3 },
};

const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(r * a.length))];
/** a pleasant random person, deterministic from seed. opts override anything. */
export function extra(seed = 0, opts = {}) {
  const r = (k) => hash(seed * 7.31 + k * 13.77 + 0.5);
  const [skin, muzzle] = pick([[0xf6cd52, 0xffe9a8], [0xf8ae8c, 0xffd2ba], [0xf39db4, 0xffcbd8], [0xb79cee, 0xddcdfa], [0x72c2f4, 0xbce3fb], [0x86cc54, 0xc0e89c], [0xc8864e, 0xe2ac78], [0x88522f, 0xb47c54], [0x8c9cc4, 0xb4c0de], [0xf1dcb2, 0xfcedd0]], r(1));
  const outfit = pick(['shirt', 'suit', 'cardigan', 'tee', 'shirt', 'cardigan', 'hoodie', 'dress'], r(2));
  const top = outfit === 'shirt' ? pick([0xf6f4ff, 0xbcd4ff, 0xffd0dc, 0xfff0b8], r(3)) : pick([0x35457e, 0x8a3450, 0x56607a, 0x4b8a58, 0xd89c16, 0xd9534a, 0x7b469c, 0x3668d8], r(3));
  const style = pick(['side', 'bob', 'bun', 'curly', 'spiky', 'pony', 'balding', 'none', 'long', 'pompadour'], r(4));
  const fem = ['bob', 'bun', 'pony', 'long'].includes(style) && r(5) < 0.8;
  return new Hero({
    seed: seed + 2, skin, muzzle, hair: pick([0x3a1e14, 0x6b3a18, 0x1c1420, 0x8e78ae, 0xb9bac4, 0xa8481a], r(6)), hairStyle: style,
    ears: ['bob', 'long'].includes(style) ? 'none' : 'round', outfit: outfit === 'dress' && !fem ? 'suit' : outfit, top, tie: outfit === 'shirt' || outfit === 'suit' ? pick([0xe0303c, 0x2b3a8c, 0xf2b526, 0x7b469c], r(7)) : null,
    print: outfit === 'dress' ? 0xffd0dc : null, glasses: r(8) < 0.3 ? pick(['round', 'square', 'half'], r(9)) : null, moustache: !fem && r(10) < 0.18 ? 'big' : null, lashes: fem,
    legs: pick([0x4a5270, 0x39303e, 0x8d93a6, 0x6a4a3a], r(11)), shoe: pick([0x3c2a24, 0x241c2c, 0x7a4028], r(12)), sole: 0x1c1418,
    fat: 0.9 + r(13) * 0.3, scale: 0.92 + r(14) * 0.16, ...opts,
  });
}
/** cast('brad', { hat: 'party' }) → Hero */
export function cast(name, overrides = {}) { return new Hero({ ...resolve(name), ...overrides }); }
function resolve(o) {
  if (typeof o === 'string') { if (!CAST[o]) throw new Error('unknown cast preset: ' + o); return { seed: Object.keys(CAST).indexOf(o) + 1, ...CAST[o] }; }
  if (o.preset) { const { preset, ...rest } = o; return { ...resolve(preset), ...rest }; }
  return o;
}
const darken = (c, k) => { const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255; return (Math.round(r * k) << 16) | (Math.round(g * k) << 8) | Math.round(b * k); };
const css = (c) => '#' + c.toString(16).padStart(6, '0');

// ───────────────────────── clothing texture (painted on the lathe body) ─────────────────────────
const PROF = [[0, -0.035], [0.13, -0.03], [0.225, 0.02], [0.275, 0.12], [0.268, 0.24], [0.225, 0.35], [0.165, 0.43], [0.09, 0.475], [0, 0.485]];
function profAt(y) {
  for (let i = 1; i < PROF.length; i++) { const [r0, y0] = PROF[i - 1], [r1, y1] = PROF[i]; if (y <= y1) { const u = clamp((y - y0) / (y1 - y0)); return [lerp(r0, r1, u), (i - 1 + u) / (PROF.length - 1)]; } }
  return [0.05, 1];
}
/** painter working in body metres: (x, y) on the front of the torso */
function painter(c, W, H) {
  const px = (x, y) => { const [r, v] = profAt(y); const a = Math.asin(clamp(x / Math.max(r, 0.06), -1, 1)); return [(0.5 + a / (Math.PI * 2)) * W, (1 - v) * H]; };
  const path = (pts) => { c.beginPath(); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; for (let k = 0; k < 8; k++) { const [X, Y] = px(lerp(p[0], q[0], k / 8), lerp(p[1], q[1], k / 8)); if (i === 0 && k === 0) c.moveTo(X, Y); else c.lineTo(X, Y); } }); c.closePath(); };
  return {
    poly(col, pts) { path(pts); c.fillStyle = css(col); c.fill(); },
    line(col, w, pts) { c.strokeStyle = css(col); c.lineWidth = w * H; c.lineJoin = c.lineCap = 'round'; c.beginPath(); pts.forEach(([x, y], i) => { const [X, Y] = px(x, y); if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.stroke(); },
    dot(col, x, y, r) { const [X, Y] = px(x, y); c.fillStyle = css(col); c.beginPath(); c.ellipse(X, Y, r * W * 0.62, r * H * 1.7, 0, 0, 7); c.fill(); },
  };
}
function paintTorso(c, W, H, o, acc) {
  const P = painter(c, W, H), T = o.top, D = o.topD, f = o.outfit;
  c.fillStyle = css(f === 'fur' ? o.skin : f === 'none' ? o.skin : f === 'apron' ? T : T); c.fillRect(0, 0, W, H);
  const V = (col, w, y0) => P.poly(col, [[-w, 0.5], [w, 0.5], [0, y0]]);
  const buttons = (col, ys, x = 0) => ys.forEach((y) => P.dot(col, x, y, 0.017));
  const tie = (y0, y1) => { if (o.tie === null) return; P.poly(o.tie, [[-0.03, y0], [0.03, y0], [0.052, y1 + 0.06], [0, y1], [-0.052, y1 + 0.06]]); P.poly(darken(o.tie, 0.75), [[-0.035, y0 + 0.035], [0.035, y0 + 0.035], [0.022, y0 - 0.012], [-0.022, y0 - 0.012]]); };
  const collar = (col) => { for (const s of [-1, 1]) { P.poly(col, [[s * 0.012, 0.425], [s * 0.1, 0.485], [s * 0.135, 0.4], [s * 0.065, 0.36]]); P.line(darken(col, 0.72), 0.008, [[s * 0.012, 0.425], [s * 0.065, 0.36], [s * 0.135, 0.4]]); } };
  if (o.stripes !== null) { c.fillStyle = css(o.stripes); for (const v of [0.2, 0.36, 0.52, 0.68]) c.fillRect(0, v * H, W, H * 0.065); }
  if (f === 'shirt') { tie(0.41, 0.09); collar(T); P.line(darken(T, 0.82), 0.008, [[0, 0.09], [0, 0.0]]); if (o.tie === null) buttons(darken(T, 0.6), [0.34, 0.24, 0.14]); }
  if (f === 'tee') { if (o.tie !== null) tie(0.43, 0.2); }
  if (f === 'suit' || f === 'labcoat' || f === 'trench') {
    const inner = f === 'trench' ? darken(T, 0.55) : o.under;
    V(inner, 0.13, f === 'labcoat' ? 0.17 : 0.18); if (f !== 'trench') { tie(0.42, 0.19); if (f === 'suit') collar(o.under); }
    const lap = f === 'labcoat' ? darken(T, 0.86) : D;
    for (const s of [-1, 1]) P.poly(lap, [[s * 0.13, 0.5], [s * 0.19, 0.36], [s * 0.14, 0.34], [s * 0.165, 0.31], [s * 0.004, f === 'labcoat' ? 0.165 : 0.175], [s * 0.07, 0.32]]);
    P.line(darken(T, 0.6), 0.008, [[0, 0.18], [0, -0.02]]); buttons(f === 'suit' ? darken(T, 0.45) : darken(T, 0.55), f === 'suit' ? [0.13] : [0.13, 0.06], 0.035);
    if (f === 'trench') buttons(darken(T, 0.45), [0.3, 0.22], -0.09), buttons(darken(T, 0.45), [0.3, 0.22], 0.09);
    if (f === 'labcoat') { for (const s of [-1, 1]) P.line(darken(T, 0.72), 0.01, [[s * 0.07, 0.09], [s * 0.19, 0.09]]); P.line(0x3060d0, 0.016, [[0.13, 0.27], [0.13, 0.32]]); }
  }
  if (f === 'cardigan') { V(o.under, 0.12, 0.14); P.poly(o.under, [[-0.035, 0.2], [0.035, 0.2], [0.035, -0.04], [-0.035, -0.04]]); for (const s of [-1, 1]) P.line(D, 0.026, [[s * 0.125, 0.5], [s * 0.04, 0.2], [s * 0.04, -0.03]]); buttons(darken(T, 0.45), [0.17, 0.1, 0.03], 0.043); }
  if (f === 'vest') { collar(T); for (const s of [-1, 1]) P.poly(o.under, [[s * 0.11, 0.45], [s * 0.3, 0.38], [s * 0.3, -0.04], [s * 0.004, -0.04], [s * 0.004, 0.17]]); buttons(0xf2c94c, [0.13, 0.07, 0.01], 0.03); }
  if (f === 'flannel') { c.globalAlpha = 0.42; c.fillStyle = css(darken(T, 0.35)); for (let i = 0; i < 16; i++) c.fillRect(i * W / 16, 0, W / 36, H); for (let i = 0; i < 9; i++) c.fillRect(0, i * H / 9, W, H / 20); c.globalAlpha = 0.5; c.fillStyle = '#ffd9a0'; for (let i = 0; i < 16; i++) c.fillRect(i * W / 16 + W / 24, 0, W / 180, H); c.globalAlpha = 1; collar(T); P.line(D, 0.024, [[0, 0.42], [0, -0.03]]); buttons(0xf4ead8, [0.33, 0.23, 0.13, 0.04]); }
  if (f === 'dress' || f === 'hawaiian') {
    const col = o.print ?? 0xffffff;
    for (let i = 0; i < 40; i++) { const x = (i % 8 + (Math.floor(i / 8) % 2) * 0.5 + 0.2) * W / 8, y = (Math.floor(i / 8) + 0.5) * H / 5 + (hash(i) - 0.5) * 24;
      c.fillStyle = css(f === 'hawaiian' && i % 3 === 0 ? 0xff6f8e : col); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + i; c.beginPath(); c.arc(x + Math.cos(a) * W * 0.018, y + Math.sin(a) * W * 0.018, W * 0.015, 0, 7); c.fill(); }
      c.fillStyle = f === 'hawaiian' ? '#fff' : '#ffe27a'; c.beginPath(); c.arc(x, y, W * 0.011, 0, 7); c.fill(); }
    if (f === 'hawaiian') { V(o.skin, 0.09, 0.32); collar(T); P.line(D, 0.02, [[0, 0.32], [0, -0.03]]); buttons(0xfff4d8, [0.25, 0.15, 0.05]); }
  }
  if (f === 'apron') { for (const s of [-1, 1]) P.line(o.under, 0.028, [[s * 0.12, 0.34], [s * 0.09, 0.49]]); P.poly(o.under, [[-0.15, 0.34], [0.15, 0.34], [0.19, 0.17], [0.27, 0.16], [0.27, -0.05], [-0.27, -0.05], [-0.27, 0.16], [-0.19, 0.17]]); P.line(darken(o.under, 0.7), 0.012, [[-0.09, 0.14], [-0.09, 0.06], [0.09, 0.06], [0.09, 0.14]]); }
  if (f === 'fur') { P.poly(T, [[0.07, 0.5], [0.2, 0.47], [0.3, 0.2], [0.3, -0.05], [-0.3, -0.05], [-0.3, 0.19], [-0.2, 0.2], [-0.15, 0.25], [-0.08, 0.24], [-0.06, 0.31], [0.03, 0.34], [0.02, 0.41]]);
    for (const [x, y, r] of [[-0.14, 0.11, 0.035], [0.08, 0.16, 0.04], [0.12, 0.33, 0.028], [-0.02, 0.04, 0.025], [0.17, 0.05, 0.028], [-0.19, 0.02, 0.022]]) P.dot(0x6a3c18, x, y, r); }
  if (f === 'none') P.dot(o.belly ?? o.muzzle ?? o.skin, 0, 0.17, 0.125);
  if (f === 'onesie') { P.line(D, 0.012, [[0, 0.42], [0, -0.03]]); buttons(0xffffff, [0.32, 0.23, 0.14]); P.dot(0xffffff, 0.11, 0.3, 0.032); }
  if (acc.includes('sash')) { const col = o.accColor.sash ?? 0xffc92c; P.poly(col, [[0.06, 0.5], [0.17, 0.45], [-0.14, -0.02], [-0.27, 0.05]]); P.dot(0xe0303c, -0.14, 0.07, 0.04); P.dot(0xfff2b0, -0.14, 0.07, 0.018); }
  if (acc.includes('lanyard')) { const col = o.accColor.lanyard ?? 0x2b6fd8; P.line(col, 0.016, [[-0.11, 0.47], [0, 0.19], [0.11, 0.47]]); P.poly(0xffffff, [[-0.05, 0.2], [0.05, 0.2], [0.05, 0.08], [-0.05, 0.08]]); P.line(col, 0.02, [[-0.035, 0.15], [0.035, 0.15]]); }
}

/** point on the head ellipsoid (head space), az/el in degrees, k = radial factor */
function surf(az, el, k = 1) { const a = az * DEG, e = el * DEG; return [HEAD_R[0] * k * Math.cos(e) * Math.sin(a), HEAD_R[1] * k * Math.sin(e), HEAD_R[2] * k * Math.cos(e) * Math.cos(a)]; }
/** shell over the head: polar angle th (deg), tipped back by tilt (deg) → front hairline y = 0.36·cos(th − tilt) */
function shell(hc, mat, th, tilt, k, lod) {
  const g = track(new THREE.SphereGeometry(1, lod ? 18 : 40, lod ? 8 : 16, 0, Math.PI * 2, 0, th * DEG)); g.rotateX(-tilt * DEG);
  return mesh(g, mat, { parent: hc, scale: [HEAD_R[0] * k, HEAD_R[1] * k, HEAD_R[2] * k], cast: !lod });
}
/** ring following a shell edge (hat rims, bands) */
function ring(hc, mat, th, tilt, k, tube, lod) {
  const g = track(new THREE.TorusGeometry(Math.sin(th * DEG), tube, lod ? 6 : 10, lod ? 20 : 40)); g.rotateX(Math.PI / 2); g.translate(0, Math.cos(th * DEG), 0); g.rotateX(-tilt * DEG);
  return mesh(g, mat, { parent: hc, scale: [HEAD_R[0] * k, HEAD_R[1] * k, HEAD_R[2] * k], cast: false });
}
const ball = (parent, mat, p, sc, lod, extraO = {}) => mesh(lod ? geo.sphere(1, 10, 8) : geo.sphere(1, 18, 14), mat, { parent, pos: p, scale: sc, ...extraO });
/** tapered spike from base point along dir */
function spike(parent, mat, base, dir, len, r, lod) {
  const g = group({ parent, pos: base }); g.quaternion.setFromUnitVectors(_up, V3(...dir).normalize());
  mesh(geo.cone(r, len, lod ? 6 : 10), mat, { parent: g, pos: [0, len / 2 - 0.015, 0] }); return g;
}

const FULLHATS = ['cap', 'capBack', 'beanie', 'chef', 'tophat', 'crown', 'flatcap', 'fedora', 'hardhat', 'straw', 'gradcap', 'party', 'hood'];
function buildHair(h, o, M, hat) {
  const hc = h.headC, lod = o.lod, m = M.brow, st = o.hairStyle, v = o.hairVol, covered = FULLHATS.includes(hat);
  if (st === 'none') return;
  if (st === 'tuft' || st === 'messy') {
    if (covered) return;
    const list = [[0.02, 0.19, 0.55], [-0.03, 0.15, -0.35], [0.0, 0.12, -1.0]];
    if (st === 'messy') list.push([0.08, 0.17, -0.75], [-0.09, 0.16, 0.95], [0.11, 0.1, -1.4], [-0.12, 0.11, 1.45], [0.0, 0.2, 0.12]);
    list.forEach(([x, len, rz], i) => {
      const g = group({ parent: h.tuft, pos: [x, 0, 0], rot: [0.15 - (i % 3) * 0.1, 0, rz] });
      mesh(geo.cone(st === 'messy' ? 0.046 : 0.034, len, lod ? 6 : 10), m, { parent: g, pos: [0, len / 2 - 0.01, 0] });
    });
    return;
  }
  if (st === 'curl') { const hs = new Hose(0.028, m, { endRadius: 0.012, segs: 10, radial: 8 }); hs.set(V3(0, 0, 0.02), V3(-0.08, 0.17, 0.02), V3(0.06, 0.11, 0.05)); h.tuft.add(hs.mesh); const hs2 = new Hose(0.012, m, { endRadius: 0.008, segs: 6, radial: 8 }); hs2.set(V3(0.06, 0.11, 0.05), V3(0.09, 0.08, 0.06), V3(0.04, 0.065, 0.06)); h.tuft.add(hs2.mesh); return; }
  if (st === 'balding') { for (const s of [-1, 1]) { [[80, 16, 0.085], [100, -2, 0.1], [130, 4, 0.11]].forEach(([az, el, r]) => ball(hc, m, surf(s * az, el, 1.0), [r, r, r], lod)); } ball(hc, m, surf(180, 6, 0.97), [0.2, 0.12, 0.1], lod); return; }
  if (st === 'curly') {
    const n = lod ? 14 : 46, r = (lod ? 0.12 : 0.082) * v;
    for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 1.45, rad = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      if (z > 0.2 && y < 0.8) continue; if (covered && y > 0.25) continue;
      const k = 1.0 + 0.09 * v; ball(hc, m, [x * HEAD_R[0] * k, y * HEAD_R[1] * k, z * HEAD_R[2] * k], [r, r, r], lod); }
    if (!covered) { shell(hc, m, 72, 40, 1.03, lod); for (const az of [-48, -16, 16, 48]) ball(hc, m, surf(az, 58 - Math.abs(az) * 0.1, 1.04), [r * 0.95, r * 0.85, r * 0.85], lod); }
    return;
  }
  // styles built on a skull cap (front hairline sits above the brows)
  if (covered) shell(hc, m, 82, 52, 1.028, lod); else shell(hc, m, st === 'mohawk' ? 40 : 78, 41, 1.034, lod);
  if (st === 'side' && !covered) { ball(hc, m, [-0.08, 0.318, 0.13], [0.22, 0.075, 0.15], lod, { rot: [0.35, 0, 0.16] }); ball(hc, m, [0.17, 0.3, 0.12], [0.11, 0.06, 0.13], lod, { rot: [0.35, 0, -0.45] }); }
  if (st === 'bob' || st === 'long') {
    const long = st === 'long';
    for (const s of [-1, 1]) ball(hc, m, [s * 0.345, long ? -0.14 : -0.04, -0.045], [0.115, long ? 0.36 : 0.26, 0.19], lod, { rot: [0, 0, s * (long ? 0.08 : -0.08)] });
    ball(hc, m, [0, long ? -0.14 : -0.04, -0.17], [0.38, long ? 0.42 : 0.31, 0.23], lod);
  }
  if (st === 'bun') ball(hc, m, covered ? [0, 0.08, -0.38] : [0, 0.39, -0.13], [0.15, 0.13, 0.14], lod);
  if (st === 'pony') { [[-0.27, 0.25, -0.24, 0.12], [-0.41, 0.14, -0.23, 0.11], [-0.47, -0.02, -0.21, 0.085], [-0.47, -0.14, -0.19, 0.055]].forEach(([x, y, z, r]) => ball(hc, m, [x, y, z], [r, r, r], lod)); }
  if (st === 'puffs') for (const s of [-1, 1]) { ball(hc, m, [s * 0.39, 0.28, -0.05], [0.17, 0.165, 0.15], lod); mesh(geo.torus(0.07, 0.022, 6, 16), toon(o.hatColor ?? 0xffd03c), { parent: hc, pos: [s * 0.3, 0.23, -0.04], rot: [0, Math.PI / 2, 0], cast: false }); }
  if (covered) return;
  if (st === 'spiky') { const L = [[0, 62, 0.17], [-32, 58, 0.15], [32, 58, 0.15], [-64, 44, 0.14], [64, 44, 0.14], [0, 90, 0.2], [-105, 55, 0.16], [105, 55, 0.16], [180, 60, 0.17], [-150, 35, 0.15], [150, 35, 0.15], [0, 76, 0.2]];
    L.forEach(([az, el, len]) => spike(hc, m, surf(az, el, 0.99), surf(az, el + 12, 1), len, 0.072, lod)); }
  if (st === 'mohawk') for (let i = 0; i < 8; i++) { const el = 56 + i * 16, az = el > 90 ? 180 : 0, e = el > 90 ? 180 - el : el; spike(hc, m, surf(az, e, 0.98), surf(az, e, 1), 0.2, 0.075, lod); }
  if (st === 'pompadour') { ball(hc, m, [0, 0.39, 0.12], [0.22, 0.15, 0.19], lod, { rot: [-0.3, 0, 0] }); ball(hc, m, [0.03, 0.47, 0.17], [0.15, 0.09, 0.13], lod, { rot: [-0.5, 0, -0.2] }); }
  if (st === 'wild') { const L = [[-95, 8], [95, 8], [-100, 34], [100, 34], [-75, 52], [75, 52], [-135, 20], [135, 20], [-40, 66], [30, 70], [180, 35], [-120, 60], [120, 60], [0, 82]];
    L.forEach(([az, el], i) => spike(hc, m, surf(az, el, 0.96), surf(az + (hash(i) - 0.5) * 30, el + (hash(i + 9) - 0.3) * 30, 1), 0.17 + 0.1 * hash(i + 3), 0.082, lod));
    for (const s of [-1, 1]) ball(hc, m, surf(s * 92, 14, 1.02), [0.11, 0.12, 0.12], lod); }
}

function buildHat(h, o, hat) {
  const hc = h.headC, lod = o.lod, col = o.hatColor;
  const mat = (def) => toon(col ?? def), seg = lod ? 14 : 32;
  const disc = (m, r, y, z, rx, sc = [1, 1, 1], t = 0.028) => mesh(geo.cyl(r, r, t, seg), m, { parent: hc, pos: [0, y, z], rot: [rx, 0, 0], scale: sc });
  if (hat === 'cap' || hat === 'capBack') { const m = mat(0x2f66d8), back = hat === 'capBack'; shell(hc, m, 68, 31, 1.085, lod);
    disc(m, 0.2, back ? 0.13 : 0.335, back ? -0.38 : 0.29, back ? -0.45 : -0.2, [1, 1, 0.8]); ball(hc, m, [0, 0.39, -0.08], [0.035, 0.025, 0.035], lod);
    if (back) ring(hc, m, 68, 31, 1.09, 0.035, lod); }
  if (hat === 'beanie') { const m = mat(0xe8423a); shell(hc, m, 72, 26, 1.09, lod); ring(hc, toon(darken(col ?? 0xe8423a, 0.78)), 72, 26, 1.095, 0.085, lod); ball(hc, mat(0xe8423a), [0, 0.43, -0.13], [0.085, 0.085, 0.085], lod); }
  if (hat === 'chef') { const m = toon(col ?? 0xfbfbff); mesh(geo.cyl(0.23, 0.22, 0.2, seg), m, { parent: hc, pos: [0, 0.38, -0.02] }); [[0, 0.55, -0.02, 0.21], [-0.17, 0.5, 0, 0.14], [0.17, 0.5, 0, 0.14], [0, 0.5, 0.13, 0.13], [0, 0.5, -0.18, 0.13]].forEach(([x, y, z, r]) => ball(hc, m, [x, y, z], [r, r * 0.85, r], lod)); }
  if (hat === 'tophat') { const m = mat(0x231e2e); disc(m, 0.33, 0.325, -0.02, -0.12); mesh(geo.cyl(0.235, 0.215, 0.36, seg), m, { parent: hc, pos: [0, 0.5, -0.045], rot: [-0.12, 0, 0] }); mesh(geo.cyl(0.227, 0.222, 0.075, seg), toon(0xe0303c), { parent: hc, pos: [0, 0.385, -0.03], rot: [-0.12, 0, 0] }); }
  if (hat === 'fedora') { const m = mat(0x4a3a50); disc(m, 0.4, 0.315, -0.02, -0.15, [1, 1, 0.95]); mesh(geo.cyl(0.19, 0.255, 0.22, seg), m, { parent: hc, pos: [0, 0.42, -0.04], rot: [-0.15, 0, 0] }); ball(hc, m, [0, 0.52, -0.05], [0.18, 0.05, 0.18], lod); mesh(geo.cyl(0.242, 0.258, 0.06, seg), toon(0x18121c), { parent: hc, pos: [0, 0.36, -0.035], rot: [-0.15, 0, 0] }); }
  if (hat === 'straw') { const m = mat(0xf0c95c); disc(m, 0.5, 0.31, -0.02, -0.16, [1, 1, 0.95]); mesh(geo.cyl(0.215, 0.26, 0.17, seg), m, { parent: hc, pos: [0, 0.39, -0.035], rot: [-0.16, 0, 0] }); ball(hc, m, [0, 0.47, -0.05], [0.215, 0.08, 0.215], lod); mesh(geo.cyl(0.249, 0.264, 0.055, seg), toon(0xd8443c), { parent: hc, pos: [0, 0.358, -0.03], rot: [-0.16, 0, 0] }); }
  if (hat === 'flatcap') { const m = mat(0x4c8c46); shell(hc, m, 66, 24, 1.075, lod); ball(hc, m, [0, 0.335, 0.015], [0.35, 0.11, 0.33], lod, { rot: [0.12, 0, 0] }); disc(m, 0.17, 0.3, 0.285, -0.05, [1.15, 1, 0.75], 0.035); }
  if (hat === 'hardhat') { const m = toon(col ?? 0xffc61a, { spec: 0.35 }); shell(hc, m, 66, 28, 1.13, lod); ring(hc, m, 66, 28, 1.16, 0.065, lod); disc(m, 0.19, 0.335, 0.3, -0.22, [1.25, 1, 0.7], 0.035); mesh(geo.capsule(0.04, 0.34, 4, 10), m, { parent: hc, pos: [0, 0.403, 0.0], rot: [Math.PI / 2 - 0.15, 0, 0] }); }
  if (hat === 'visor') { const m = mat(0xffc800); ring(hc, m, 55, 8, 1.07, 0.06, lod); disc(m, 0.2, 0.3, 0.3, -0.18, [1.1, 1, 0.8]); }
  if (hat === 'headband') { ring(hc, mat(0xee4a3c), 58, 26, 1.06, 0.065, lod); }
  if (hat === 'party') { const m = mat(0xff5a9a), g = group({ parent: hc, pos: [0.08, 0.33, -0.02], rot: [-0.08, 0, -0.22] }); mesh(geo.cone(0.14, 0.36, seg), m, { parent: g, pos: [0, 0.18, 0] }); ball(g, toon(0xffe04a), [0, 0.37, 0], [0.05, 0.05, 0.05], lod); mesh(geo.torus(0.135, 0.02, 6, 24), toon(0xffe04a), { parent: g, pos: [0, 0.015, 0], rot: [Math.PI / 2, 0, 0] }); }
  if (hat === 'crown') { const m = toon(col ?? 0xffc62c, { spec: 0.5 }); mesh(geo.cyl(0.21, 0.19, 0.11, seg, true), toon(col ?? 0xffc62c, { spec: 0.5, side: THREE.DoubleSide }), { parent: hc, pos: [0, 0.37, -0.01] });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, x = Math.sin(a) * 0.205, z = Math.cos(a) * 0.205 - 0.01; mesh(geo.cone(0.05, 0.13, 8), m, { parent: hc, pos: [x, 0.48, z] }); ball(hc, m, [x, 0.55, z], [0.025, 0.025, 0.025], lod); }
    ball(hc, toon(0xe8405c, { spec: 0.6 }), [0, 0.37, 0.205], [0.035, 0.045, 0.025], lod); }
  if (hat === 'gradcap') { const m = mat(0x241e32); shell(hc, m, 54, 18, 1.07, lod); mesh(geo.rbox(0.62, 0.035, 0.62, 0.012), m, { parent: hc, pos: [0, 0.42, -0.02], rot: [-0.08, 0.0, 0] }); const gold = toon(0xffc62c); ball(hc, gold, [0, 0.445, -0.02], [0.035, 0.02, 0.035], lod); mesh(geo.cyl(0.01, 0.01, 0.2, 6), gold, { parent: hc, pos: [0.29, 0.34, 0.12] }); ball(hc, gold, [0.29, 0.23, 0.12], [0.03, 0.055, 0.03], lod); }
  if (hat === 'hood') { const m = toon(o.top, { side: THREE.DoubleSide });
    const g = track(new THREE.SphereGeometry(1, lod ? 18 : 36, lod ? 10 : 20, 130 * DEG, 280 * DEG, 0, 140 * DEG)); mesh(g, m, { parent: hc, pos: [0, 0.02, -0.035], scale: [0.465, 0.45, 0.44] });
    shell(hc, m, 62, 34, 1.14, lod); ball(hc, m, [0, 0.33, -0.3], [0.13, 0.13, 0.16], lod); }
}

function buildGlasses(h, o, M) {
  const hc = h.headC, lod = o.lod, z = 0.437, x = 0.162;
  const frame = toon(o.accColor.glasses ?? (o.glasses === 'square' ? 0x2a2230 : o.glasses === 'shades' ? 0x17121c : 0x6a3a50));
  const rr = (s, w, hh, r) => { s.moveTo(-w + r, -hh); s.lineTo(w - r, -hh); s.quadraticCurveTo(w, -hh, w, -hh + r); s.lineTo(w, hh - r); s.quadraticCurveTo(w, hh, w - r, hh); s.lineTo(-w + r, hh); s.quadraticCurveTo(-w, hh, -w, hh - r); s.lineTo(-w, -hh + r); s.quadraticCurveTo(-w, -hh, -w + r, -hh); return s; };
  const ext = (shape) => track(new THREE.ExtrudeGeometry(shape, { depth: 0.016, bevelEnabled: false, curveSegments: lod ? 3 : 8 }));
  for (const s of [-1, 1]) {
    const c = [s * x, EYE_Y, z];
    if (o.glasses === 'round') mesh(geo.torus(0.148, 0.014, 6, lod ? 18 : 36), frame, { parent: hc, pos: c, cast: false });
    else if (o.glasses === 'square') { const sh = rr(new THREE.Shape(), 0.152, 0.128, 0.04); sh.holes.push(rr(new THREE.Path(), 0.128, 0.104, 0.028)); mesh(ext(sh), frame, { parent: hc, pos: c, cast: false }); }
    else if (o.glasses === 'half') { const p = [s * x, EYE_Y - 0.072, z + 0.012]; mesh(geo.torus(0.125, 0.015, 6, lod ? 14 : 28, Math.PI), frame, { parent: hc, pos: p, rot: [0, 0, Math.PI], scale: [1, 0.85, 1], cast: false }); mesh(geo.capsule(0.015, 0.25, 3, 8), frame, { parent: hc, pos: p, rot: [0, 0, Math.PI / 2], cast: false }); }
    else { const sh = rr(new THREE.Shape(), 0.152, 0.104, 0.075); mesh(ext(sh), toon(0x1c1830, { spec: 0.7, shin: 25, rim: 1.2 }), { parent: hc, pos: [c[0], EYE_Y + 0.008, z], cast: false });
      mesh(geo.capsule(0.012, 0.075, 3, 8), M.hi, { parent: hc, pos: [c[0] - 0.05, EYE_Y + 0.035, z + 0.022], rot: [0, 0, -0.75], cast: false }); }
    const y = o.glasses === 'half' ? EYE_Y - 0.072 : EYE_Y + 0.02, x0 = x + 0.145, hose = new Hose(0.012, frame, { segs: 8, radial: 6 });
    hose.set(V3(s * x0, y, z), V3(s * 0.47, y + 0.03, 0.33), V3(s * 0.385, 0.14, 0.02)); hc.add(hose.mesh); hose.mesh.layers.disable(1);
  }
  if (o.glasses !== 'half') mesh(geo.capsule(0.013, 0.035, 3, 8), frame, { parent: hc, pos: [0, EYE_Y + 0.045, z + 0.005], rot: [0, 0, Math.PI / 2], cast: false });
}

function buildFace(h, o, M) {
  const hc = h.headC, lod = o.lod, m = M.brow;
  if (o.moustache) {
    const big = o.moustache === 'big', thin = o.moustache === 'thin';
    for (const s of [-1, 1]) {
      ball(hc, m, [s * (big ? 0.082 : 0.062), -0.142, 0.357], big ? [0.108, 0.047, 0.045] : thin ? [0.068, 0.018, 0.022] : [0.085, 0.03, 0.035], lod, { rot: [-0.3, s * 0.25, -s * (o.moustache === 'curl' ? -0.1 : 0.3)] });
      if (o.moustache === 'curl') mesh(geo.torus(0.035, 0.015, 6, 14, 4.2), m, { parent: hc, pos: [s * 0.16, -0.118, 0.335], rot: [0, s * 0.45, s > 0 ? -2.0 : 0.9], cast: false });
    }
  }
  if (o.beard) {
    const L = [[0, -68, 0.115], [-30, -63, 0.11], [30, -63, 0.11], [-52, -48, 0.1], [52, -48, 0.1], [-64, -32, 0.08], [64, -32, 0.08], [-72, -16, 0.055], [72, -16, 0.055]];
    L.forEach(([az, el, r]) => ball(hc, m, surf(az, el, 0.99), [r, r * 0.95, r * 0.8], lod));
    ball(hc, m, [0, -0.345, 0.2], [0.2, 0.11, 0.13], lod);
    if (o.beard === 'long') [[0, -0.43, 0.25, 0.155, 0.13], [0, -0.55, 0.27, 0.11, 0.12], [0.015, -0.66, 0.27, 0.07, 0.1]].forEach(([x, y, z, rx, ry]) => ball(hc, m, [x, y, z], [rx, ry, 0.09], lod));
    for (const s of [-1, 1]) ball(hc, m, [s * 0.065, -0.14, 0.355], [0.09, 0.033, 0.038], lod, { rot: [-0.3, s * 0.25, -s * 0.3] });
  }
  if (o.goatee) ball(hc, m, surf(0, -61, 1.0), [0.07, 0.065, 0.05], lod);
  if (o.freckles) { const f = toon(darken(o.skin, 0.66), { rim: 0 }); for (const s of [-1, 1]) for (const [az, el] of [[46, -17], [55, -15], [51, -23]]) mesh(geo.sphere(0.013, 8, 6), f, { parent: hc, pos: surf(s * az, el, 1.0), cast: false }); }
  if (o.eyePatches !== null) {
    const tex = canvasTex(64, 64, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(32, 32, 30, 31, 0, 0, 7); c.fill(); });
    const pm = toon(o.eyePatches, { map: tex.tex, transparent: true, rim: 0 });
    for (const [a0, a1] of [[1, 54], [-54, -1]]) { const g = track(new THREE.SphereGeometry(1.008, 20, 14, (90 + a0) * DEG, (a1 - a0) * DEG, 56 * DEG, 72 * DEG)); mesh(g, pm, { parent: hc, scale: HEAD_R, cast: false, order: 1 }); }
  }
}

function buildOutfit(h, o, M) {
  const torso = h.torso, lod = o.lod, f = o.outfit, acc = o.acc, T = o.top, D = o.topD;
  const plain = (f === 'hoodie' || f === 'tee' || f === 'robe') && o.stripes === null && !(f === 'tee' && o.tie !== null) && !acc.includes('sash') && !acc.includes('lanyard');
  let cloth = M.hood;
  if (!plain) { const n = lod ? 256 : 512; const tx = canvasTex(n, n, (c, w, h2) => paintTorso(c, w, h2, o, acc)); cloth = toon(0xffffff, { map: tx.tex, rim: 0.8 }); }
  mesh(geo.lathe(PROF, lod ? 16 : 30), cloth, { parent: torso, rot: plain ? [0, 0, 0] : [0, Math.PI, 0] });
  const skirt = (rt, rb, hgt, y, m = cloth) => { const g = track(new THREE.CylinderGeometry(rt, rb, hgt, lod ? 16 : 30, 1, true)); m.side = THREE.DoubleSide; mesh(g, m, { parent: torso, pos: [0, y, 0], rot: m.uniforms.uUseMap.value ? [0, Math.PI, 0] : [0, 0, 0] }); };
  const neck = (col, r = 0.128, t = 0.026) => mesh(geo.torus(r, t, 8, lod ? 16 : 26), toon(col), { parent: torso, pos: [0, 0.452, 0], rot: [Math.PI / 2, 0, 0] });
  if (f === 'hoodie') {
    if (!acc.includes('hoodUp')) mesh(geo.torus(0.165, 0.062, lod ? 6 : 10, lod ? 14 : 26), M.hoodD, { parent: torso, pos: [0, 0.445, -0.045], rot: [1.25, 0, 0], scale: [1.12, 1.15, 1] }); // hood roll
    if (!lod) {
      mesh(geo.rbox(0.25, 0.1, 0.06, 0.03), M.hoodD, { parent: torso, pos: [0, 0.1, 0.245], rot: [-0.12, 0, 0] }); // pocket
      for (const s of [-1, 1]) { // drawstrings
        mesh(geo.capsule(0.011, 0.09, 4, 8), M.white, { parent: torso, pos: [s * 0.055, 0.345, 0.215], rot: [0.35, 0, s * -0.1] });
        mesh(geo.sphere(0.02, 10, 8), M.white, { parent: torso, pos: [s * 0.062, 0.29, 0.243] });
      }
    }
  }
  if (lod) { if (f === 'dress') skirt(0.24, 0.34, 0.17, 0.02); if (f === 'robe') skirt(0.24, 0.35, 0.36, -0.1); return; }
  if (f === 'tee') neck(o.stripes ?? D);
  if (f === 'dress') skirt(0.245, 0.345, 0.17, 0.02);
  if (f === 'labcoat') skirt(0.245, 0.29, 0.16, 0.0);
  if (f === 'fur') { const fm = toon(T), g = track(new THREE.CylinderGeometry(0.262, 0.31, 0.11, 26, 1, true)); fm.side = THREE.DoubleSide; mesh(g, fm, { parent: torso, pos: [0, 0.035, 0] });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(geo.cone(0.07, 0.11, 6), fm, { parent: torso, pos: [Math.sin(a) * 0.285, -0.055, Math.cos(a) * 0.285], rot: [Math.PI, 0, 0] }); } }
  if (f === 'robe') { skirt(0.245, 0.36, 0.34, -0.09); mesh(geo.torus(0.262, 0.028, 8, 30), toon(0xb08a58), { parent: torso, pos: [0, 0.11, 0], rot: [Math.PI / 2, 0, 0], scale: [1.02, 1.02, 1] }); }
  if (f === 'trench') { skirt(0.255, 0.31, 0.2, -0.01); mesh(geo.torus(0.274, 0.03, 8, 30), toon(darken(T, 0.62)), { parent: torso, pos: [0, 0.11, 0], rot: [Math.PI / 2, 0, 0] });
    mesh(geo.rbox(0.07, 0.07, 0.03, 0.012), toon(0xf2c94c), { parent: torso, pos: [0, 0.11, 0.3] });
    for (const s of [-1, 1]) mesh(geo.rbox(0.05, 0.19, 0.2, 0.02), toon(D), { parent: torso, pos: [s * 0.215, 0.46, 0.07], rot: [0.2, s * 0.75, s * -0.55] }); }
  if (f === 'apron') mesh(geo.rbox(0.34, 0.18, 0.04, 0.018), toon(o.under), { parent: torso, pos: [0, 0.035, 0.258], rot: [-0.22, 0, 0] });
}

function buildAcc(h, o, M) {
  const torso = h.torso, hc = h.headC, lod = o.lod;
  const col = (k, d) => toon(o.accColor[k] ?? d);
  for (const a of o.acc) {
    if (a === 'bowtie') { const m = col(a, 0xd8303c); for (const s of [-1, 1]) mesh(geo.cone(0.056, 0.1, 12), m, { parent: torso, pos: [s * 0.055, 0.405, 0.226], rot: [0, 0, s * Math.PI / 2], scale: [1, 1, 0.55] }); ball(torso, m, [0, 0.405, 0.234], [0.027, 0.03, 0.024], lod); }
    if (a === 'pearls') { const m = toon(0xfffaf2, { spec: 0.6, rim: 0.8 }); for (let i = 0; i < 22; i++) { const t = i / 22 * Math.PI * 2, c = Math.max(0, Math.cos(t)) ** 2; const y = 0.43 - 0.075 * c, r = profAt(y)[0] + 0.018; mesh(geo.sphere(0.026, 10, 8), m, { parent: torso, pos: [Math.sin(t) * r, y, Math.cos(t) * r], cast: false }); } }
    if (a === 'scarf') { const m = col(a, 0xe8453c); mesh(geo.torus(0.17, 0.062, 10, 28), m, { parent: torso, pos: [0, 0.43, 0], rot: [Math.PI / 2 + 0.1, 0, 0] }); mesh(geo.rbox(0.1, 0.25, 0.055, 0.025), m, { parent: torso, pos: [0.09, 0.3, 0.262], rot: [-0.22, 0, 0.12] }); }
    if (a === 'stethoscope') { const m = col(a, 0x2c3450), hose = (p0, p1, p2) => { const hs = new Hose(0.014, m, { segs: 10, radial: 6 }); hs.set(V3(...p0), V3(...p1), V3(...p2)); torso.add(hs.mesh); };
      hose([-0.11, 0.45, 0.12], [-0.13, 0.19, 0.39], [0, 0.22, 0.29]); hose([0.11, 0.45, 0.12], [0.14, 0.21, 0.38], [0.1, 0.17, 0.29]); mesh(geo.cyl(0.042, 0.042, 0.03, 16), toon(0xd8dce8, { spec: 0.7 }), { parent: torso, pos: [0.1, 0.16, 0.29], rot: [Math.PI / 2, 0, 0] }); }
    if (a === 'cape') { const m = col(a, 0xd4283c); m.side = THREE.DoubleSide; const g = track(new THREE.CylinderGeometry(0.2, 0.46, 0.64, 26, 4, true, 95 * DEG, 170 * DEG)); mesh(g, m, { parent: torso, pos: [0, 0.14, -0.05] }); for (const s of [-1, 1]) ball(torso, toon(0xffc62c), [s * 0.15, 0.425, 0.11], [0.035, 0.035, 0.025], lod); }
    if (a === 'pacifier') { const m = col(a, 0xff7a9c); mesh(geo.cyl(0.07, 0.07, 0.025, 18), m, { parent: hc, pos: [0, -0.2, 0.365], rot: [Math.PI / 2 + 0.45, 0, 0], scale: [1.2, 1, 0.85] }); mesh(geo.torus(0.045, 0.012, 8, 18), toon(0xffe04a), { parent: hc, pos: [0, -0.215, 0.405], rot: [0.3, 0, 0] }); ball(hc, m, [0, -0.2, 0.385], [0.025, 0.025, 0.025], lod); }
    if (a === 'bow') { const m = col(a, 0xff4f7c), g = group({ parent: hc, pos: [-0.23, 0.33, 0.13], rot: [-0.2, -0.35, 0.45] }); for (const s of [-1, 1]) mesh(geo.cone(0.075, 0.13, 14), m, { parent: g, pos: [s * 0.075, 0, 0], rot: [0, 0, s * Math.PI / 2], scale: [1, 1, 0.55] }); ball(g, m, [0, 0, 0.005], [0.038, 0.042, 0.038], lod); }
    if (a === 'headphones') { const m = col(a, 0x2c2a44); mesh(geo.torus(0.43, 0.028, 8, 36, Math.PI), m, { parent: hc, pos: [0, 0.03, -0.02], scale: [1, 1.04, 1] }); for (const s of [-1, 1]) { mesh(geo.cyl(0.11, 0.11, 0.09, 22), m, { parent: hc, pos: [s * 0.415, 0.02, -0.01], rot: [0, 0, Math.PI / 2] }); mesh(geo.torus(0.085, 0.024, 8, 22), toon(0xff5a6e), { parent: hc, pos: [s * 0.462, 0.02, -0.01], rot: [0, Math.PI / 2, 0] }); } }
    if (a === 'goggles') { const m = col(a, 0x39a0e0); for (const s of [-1, 1]) mesh(geo.torus(0.15, 0.03, 8, 30), m, { parent: hc, pos: [s * 0.163, EYE_Y, 0.432] }); mesh(geo.capsule(0.025, 0.03, 3, 8), m, { parent: hc, pos: [0, EYE_Y, 0.437], rot: [0, 0, Math.PI / 2] }); for (const s of [-1, 1]) { const hs = new Hose(0.022, toon(0x3a3248), { segs: 8, radial: 6 }); hs.set(V3(s * 0.31, EYE_Y, 0.42), V3(s * 0.48, 0.08, 0.26), V3(s * 0.39, 0.08, -0.05)); hc.add(hs.mesh); } }
  }
}

// ───────────────────────── the rig ─────────────────────────
export class Hero {
  constructor(opts = {}) {
    const o = this.opts = { ...BASE, ...resolve(opts) };
    o.acc = o.acc || []; o.accColor = o.accColor || {};
    const def = (k, v) => { if (o[k] === null || o[k] === undefined) o[k] = v; };
    if (o.outfit === 'none') def('limb', o.skin);
    def('tooth', o.skin === PAL.skin);
    def('skinD', o.skin === PAL.skin ? PAL.skinD : darken(o.skin, 0.88));
    def('earIn', o.muzzle ?? darken(o.skin, 0.8)); if (o.skin === PAL.skin && o.muzzle === PAL.muzzle && o.earIn === PAL.muzzle) o.earIn = 0xffc078;
    def('topD', o.top === PAL.hood ? PAL.hoodD : darken(o.top, 0.72));
    def('legs', o.outfit === 'onesie' ? o.top : o.outfit === 'none' ? o.limb : o.skin);
    if (o.outfit === 'onesie') { o.shoe = o.top; o.sole = o.topD; }
    this.seed = o.seed ?? 1; this.scale = o.scale; this.fat = o.fat; this.fz = 1 + (o.fat - 1) * 0.8; this.lod = o.lod;
    const lod = o.lod, mango = o.skin === PAL.skin;
    const M = this.mat = {
      skin: toon(o.skin, { rim: 1.2 }), skinD: toon(o.skinD), hood: toon(o.top, { rim: 1.1 }), hoodD: toon(o.topD),
      white: toon(0xffffff, { spec: 0.0, rim: 0.4, shade: 0.55 }), pupil: toon(o.pupil, { flat: 1, rim: 0 }), hi: toon(0xffffff, { flat: 1, rim: 0 }),
      brow: toon(o.hair, { rim: 0.3 }), shoe: toon(o.shoe), sole: toon(o.sole), line: toon(mango ? 0x5a2c0a : darken(o.skin, 0.36), { flat: 0.6, rim: 0 }), earIn: toon(o.earIn),
    };
    this.lineCss = mango ? '#4a1d08' : css(darken(o.skin, 0.28));
    this.root = group(); this.rig = group({ parent: this.root });
    this.bodyG = group({ parent: this.rig, pos: [0, HIP_Y, 0] });
    this.torso = group({ parent: this.bodyG, scale: [this.fat, 1, this.fz] });
    buildOutfit(this, o, M);
    // head
    this.headG = group({ parent: this.bodyG, pos: [0, 0.46, 0], scale: o.headScale });
    const hc = this.headC = group({ parent: this.headG, pos: HEAD_C });
    mesh(lod ? geo.sphere(1, 22, 16) : geo.sphere(1, 44, 30), M.skin, { parent: hc, scale: HEAD_R });
    let hat = o.hat; if (o.outfit === 'robe' || o.acc.includes('hoodUp')) hat = hat || 'hood';
    if (o.ears !== 'none' && hat !== 'hood') {
      const em = o.earColor !== undefined ? toon(o.earColor) : M.skin;
      for (const s of [-1, 1]) {
        if (o.ears === 'round') { mesh(geo.sphere(0.09, lod ? 10 : 18, lod ? 8 : 14), em, { parent: hc, pos: [s * 0.335, 0.255, -0.03], scale: [1, 1, 0.62], rot: [0, s * 0.3, 0] });
          if (!lod) mesh(geo.sphere(0.055, 22, 16), M.earIn, { parent: hc, pos: [s * 0.34, 0.255, 0.0], scale: [1, 1, 0.5], rot: [0, s * 0.3, 0] }); }
        else if (o.ears === 'bear') { ball(hc, em, [s * 0.3, 0.31, -0.02], [0.125, 0.125, 0.085], lod); if (!lod) ball(hc, M.earIn, [s * 0.3, 0.31, 0.045], [0.065, 0.065, 0.035], lod); }
        else if (o.ears === 'pointy') { spike(hc, em, [s * 0.27, 0.24, -0.03], [s * 0.55, 0.8, 0], 0.25, 0.11, lod); if (!lod) spike(hc, M.earIn, [s * 0.285, 0.265, 0.015], [s * 0.55, 0.8, 0], 0.17, 0.06, lod); }
        else if (o.ears === 'floppy') ball(hc, em, [s * 0.42, 0.04, -0.03], [0.085, 0.24, 0.12], lod, { rot: [0, 0, s * 0.32] });
      }
    }
    this.tuft = group({ parent: hc, pos: [0, 0.345, 0.03] }); // hair tuft
    buildHair(this, o, M, hat);
    if (hat) buildHat(this, o, hat);
    // muzzle + blush + mouth decals (sphere patches hugging the head)
    const patch = (rad, az0, az1, el0, el1, mat, order) => {
      const g = track(new THREE.SphereGeometry(rad, lod ? 10 : 20, lod ? 8 : 12, (90 + az0) * DEG, (az1 - az0) * DEG, (90 - el1) * DEG, (el1 - el0) * DEG));
      const m = mesh(g, mat, { parent: hc, scale: HEAD_R, cast: false, order }); return m;
    };
    if (o.muzzle !== null) {
      const muz = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 8, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.72, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
      patch(1.006, -44, 44, -72, -4, toon(o.muzzle, { map: muz.tex, transparent: true, rim: 0 }), 1);
    }
    const bl = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    this.blushMat = toon(0xff5a6e, { map: bl.tex, transparent: true, rim: 0, opacity: 0 });
    if (!lod) { patch(1.009, 44, 74, -34, -8, this.blushMat, 2); patch(1.009, -74, -44, -34, -8, this.blushMat, 2); }
    this.mouthTex = lod ? canvasTex(128, 80, null, { dynamic: true }) : canvasTex(256, 160, null, { dynamic: true });
    this.mouthMat = toon(0xffffff, { map: this.mouthTex.tex, transparent: true, rim: 0, shade: 0.5 });
    patch(1.014, -40, 40, -62, -14, this.mouthMat, 3);
    this._mouthKey = '';
    buildFace(this, o, M);
    // eyes
    this.eyes = {};
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const eg = group({ parent: hc, pos: [s * EYE_X, EYE_Y, EYE_Z], scale: EYE_S });
      mesh(lod ? geo.sphere(EYE_R, 14, 10) : geo.sphere(EYE_R, 30, 22), M.white, { parent: eg, cast: !lod });
      const pv = group({ parent: eg });
      const cap = lod ? makeCap(EYE_R * 1.012, 3, 12) : makeCap(EYE_R * 1.012); mesh(cap.geometry, M.pupil, { parent: pv, cast: false });
      const hv = group({ parent: pv, rot: [-0.3, 0.27, 0] }); const hcap = makeCap(EYE_R * 1.03, lod ? 2 : 3, lod ? 8 : 14); hcap.set(0.19); mesh(hcap.geometry, M.hi, { parent: hv, cast: false });
      if (!lod) { const hv2 = group({ parent: pv, rot: [0.26, -0.24, 0] }); const hcap2 = makeCap(EYE_R * 1.03, 2, 10); hcap2.set(0.085); mesh(hcap2.geometry, M.hi, { parent: hv2, cast: false }); }
      const mkLid = (upper) => {
        const tg = group({ parent: eg });
        const lg = track(new THREE.SphereGeometry(EYE_R * 1.075, lod ? 12 : 26, lod ? 5 : 10, 0, Math.PI * 2, upper ? 0 : Math.PI / 2, Math.PI / 2));
        const lid = mesh(lg, M.skin, { parent: tg, cast: false });
        if (upper && !lod) mesh(geo.torus(EYE_R * 1.078, 0.0085, 6, 40, Math.PI), M.line, { parent: lid, rot: [Math.PI / 2, 0, 0], cast: false });
        if (upper && o.lashes && !lod) for (const [a, len] of [[48, 0.05], [62, 0.062], [76, 0.055]]) { const r = EYE_R * 1.08, x = s * Math.sin(a * DEG), z = Math.cos(a * DEG); spike(lid, M.pupil, [x * r, 0.002, z * r], [x, 0.55, z * 0.8], len, 0.012); }
        return { tg, lid };
      };
      const up = mkLid(true), dn = lod ? null : mkLid(false);
      const bg = group({ parent: hc });
      mesh(lod ? geo.capsule(0.031, 0.125, 2, 6) : geo.capsule(0.031, 0.125, 6, 12), M.brow, { parent: bg, rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.7], cast: false });
      this.eyes[side] = { s, eg, pv, cap, up, dn, bg };
    }
    if (o.glasses) buildGlasses(this, o, M);
    buildAcc(this, o, M);
    // arms
    this.arms = {};
    const short = ['tee', 'dress', 'hawaiian', 'apron', 'fur'].includes(o.outfit);
    const limb = o.outfit === 'none' ? toon(o.limb) : null;
    const handM = limb || M.skin;
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const armM = limb || (short ? M.skin : M.hood);
      const hose = new Hose(0.066 * (limb ? 1.15 : 1), armM, { endRadius: 0.058, segs: lod ? 6 : 12, radial: lod ? 6 : 10 }); this.bodyG.add(hose.mesh);
      const hg = group({ parent: this.bodyG });
      if (!lod && !short && !limb) mesh(geo.sphere(0.066, 14, 10), M.hoodD, { parent: hg, pos: [0, -0.035, 0], scale: [1, 0.55, 1] }); // cuff
      mesh(geo.sphere(0.08, lod ? 10 : 18, lod ? 8 : 14), handM, { parent: hg, pos: [0, 0.035, 0], scale: lod ? [1.1, 1.25, 0.8] : [1, 1, 0.78] }); // palm
      const fingers = []; let thumb = null;
      if (!lod) {
        for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.5; const fg = group({ parent: hg, pos: [Math.sin(a) * 0.05, 0.035 + Math.cos(a) * 0.062, 0], rot: [0, 0, -a] });
          mesh(geo.capsule(0.027, 0.05, 5, 10), handM, { parent: fg, pos: [0, 0.02, 0] }); fingers.push(fg); }
        thumb = group({ parent: hg, pos: [s * 0.07, 0.035, 0.012], rot: [0, 0, -s * 1.0] });
        mesh(geo.capsule(0.027, 0.035, 5, 10), handM, { parent: thumb, pos: [0, 0.015, 0] });
        if (short && !limb && o.outfit !== 'fur') { const sl = ball(this.bodyG, M.hood, [s * 0.232 * this.fat, 0.318, 0], [0.092, 0.092, 0.092], lod); sl.name = 'sleeve'; }
      }
      this.arms[side] = { s, hose, hg, fingers, thumb, shoulder: V3(s * 0.222 * this.fat, 0.33, 0) };
    }
    // legs + shoes
    this.legs = {};
    const legM = o.legs === o.skin ? M.skin : toon(o.legs), trousers = o.legs !== o.skin;
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const hose = new Hose(trousers ? 0.072 : 0.06, legM, { endRadius: trousers ? 0.062 : 0.052, segs: lod ? 5 : 8, radial: lod ? 6 : 10 }); this.rig.add(hose.mesh);
      const fg = group({ parent: this.rig });
      mesh(geo.sphere(1, lod ? 10 : 18, lod ? 8 : 14), M.shoe, { parent: fg, pos: [0, 0.07, 0.04], scale: [0.105, 0.078, 0.165] });
      if (!lod) { mesh(geo.sphere(1, 18, 10), M.sole, { parent: fg, pos: [0, 0.03, 0.04], scale: [0.112, 0.036, 0.175] });
        mesh(geo.sphere(0.07, 12, 10), M.shoe, { parent: fg, pos: [0, 0.1, -0.02], scale: [1, 0.9, 1] }); }
      this.legs[side] = { s, hose, fg };
    }
    if (lod) this._mergeHead();
    this.slots = {}; this._fx = {};
    this.p = {}; this.reset(0);
  }

  /** lod 1: bake the static head meshes (ears, hair, hat, glasses…) into one mesh per material */
  _mergeHead() {
    const hc = this.headC, skip = new Set(Object.values(this.eyes).flatMap((e) => [e.eg, e.bg])), by = new Map();
    hc.updateWorldMatrix(true, true); const inv = hc.matrixWorld.clone().invert();
    const visit = (o) => { if (skip.has(o)) return; if (o.isMesh && !o.material.transparent) { if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); } o.children.forEach(visit); };
    hc.children.forEach(visit);
    for (const [mat, list] of by) {
      if (list.length < 2) continue;
      const parts = list.map((m) => (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(inv.clone().multiply(m.matrixWorld)));
      const g = track(new THREE.BufferGeometry());
      for (const [name, n] of [['position', 3], ['normal', 3], ['uv', 2]]) {
        const a = new Float32Array(parts.reduce((t, q) => t + q.attributes.position.count * n, 0)); let k = 0;
        for (const q of parts) { if (q.attributes[name]) a.set(q.attributes[name].array, k); k += q.attributes.position.count * n; }
        g.setAttribute(name, new THREE.BufferAttribute(a, n));
      }
      parts.forEach((q) => q.dispose()); list.forEach((m) => m.removeFromParent());
      mesh(g, mat, { parent: hc });
    }
  }

  // ───────────── pose API ─────────────
  reset(t = 0) {
    this.t = t;
    Object.assign(this.p, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, rollZ: 0, scale: 1, bounce: 0, lean: 0, tilt: 0, twist: 0, squash: 1,
      headYaw: 0, headPitch: 0, headRoll: 0, lookX: 0, lookY: 0, tuft: 0, blink: -1,
      handWorldL: null, handWorldR: null, handRollL: 0, handRollR: 0,
      footL: [0.12, 0, 0.02], footR: [-0.12, 0, 0.02], footYawL: 0.16, footYawR: -0.16, footPitchL: 0, footPitchR: 0,
      tears: 0, sweat: 0, sit: 0, handRawL: false, handRawR: false });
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
    if (w > 0.5) { if (g.handL) p.handRawL = false; if (g.handR) p.handRawR = false; }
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
      c.lineCap = 'round'; c.lineJoin = 'round'; const LINE = this.lineCss;
      if (op < 0.05) {
        c.strokeStyle = LINE; c.lineWidth = H * 0.075;
        c.beginPath(); c.moveTo(cx - w, cornerY); c.quadraticCurveTo(cx, 2 * midY - cornerY, cx + w, cornerY); c.stroke();
        if (sm > 0.35 && this.opts.tooth) { // snaggle tooth peeking out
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
        else if (this.opts.tooth) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(cx + w * 0.2, Math.min(yU, cornerY) - H * 0.02, W * 0.065, H * 0.14, [0, 0, 8, 8]); c.fill(); }
        c.restore();
        path(); c.strokeStyle = LINE; c.lineWidth = H * 0.06; c.stroke();
      }
    });
  }

  apply() {
    const p = this.p, t = this.t;
    this.root.position.set(p.x, p.y, p.z); this.root.rotation.set(p.pitch, p.yaw, p.rollZ, 'YXZ'); this.root.scale.setScalar(p.scale * this.scale);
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
      e.up.lid.rotation.x = -lerp(82, -60, lu) * DEG; if (e.dn) e.dn.lid.rotation.x = -lerp(-84, 60, ld) * DEG;
      e.up.tg.rotation.z = s * p.lidTilt * (1 - blink); if (e.dn) e.dn.tg.rotation.z = -s * p.lidTilt * 0.3;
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
      else if (!p['handRaw' + side] && this.fat !== 1) { T.x *= 1 + (this.fat - 1) * 0.8; if (T.z > 0.1) T.z += (this.fz - 1) * 0.27; }
      const d = _d.subVectors(T, S), len = d.length();
      const h = _h.set(...p['elbow' + side]); h.addScaledVector(d, -h.dot(d) / Math.max(1e-6, len * len)); if (h.lengthSq() < 1e-6) h.set(0, 0, -1); h.normalize();
      const sag = 0.433 * Math.sqrt(Math.max(0, ARM_L * ARM_L - len * len)) + 0.015;
      _c.addVectors(S, T).multiplyScalar(0.5).addScaledVector(h, sag * 2);
      a.hose.set(S, _c, T);
      a.hg.position.copy(T); a.hg.quaternion.setFromUnitVectors(_up, a.hose.endDir);
      if (p['handRoll' + side]) a.hg.rotateY(p['handRoll' + side]);
      const grip = p['grip' + side];
      a.fingers.forEach((f, i) => { const ext = grip === 'open' ? 1 : grip === 'point' ? (i === 1 ? 1.5 : 0.25) : grip === 'flat' ? 1.15 : 0.25; f.scale.set(1, ext, 1);
        f.rotation.z = -(i - 1) * (grip === 'flat' ? 0.08 : 0.5); f.position.x = grip === 'flat' ? (i - 1) * 0.042 : Math.sin((i - 1) * 0.5) * 0.05; });
      const th = a.thumb; if (th) {
        if (grip === 'thumb') { _q.copy(a.hg.quaternion).invert(); th.quaternion.copy(_q); th.position.set(0, 0.085, 0).applyQuaternion(_q); th.position.y += 0.035; th.scale.set(1.15, 1.7, 1.15); }
        else { th.rotation.set(0, 0, -a.s * (grip === 'flat' ? 0.45 : 1.0)); th.position.set(a.s * 0.07, 0.035, 0.012); th.scale.set(1, grip === 'open' || grip === 'flat' ? 1 : 0.6, 1); }
      }
    }
    // legs
    for (const side of ['L', 'R']) {
      const l = this.legs[side], s = l.s, f = p['foot' + side];
      const hip = _t.set(s * 0.11 * (1 + (this.fat - 1) * 0.6), HIP_Y + p.bounce - 0.01, 0), ank = _d.set(f[0], f[1] + 0.1, f[2] - 0.02);
      const len = hip.distanceTo(ank), sag = 0.433 * Math.sqrt(Math.max(0, LEG_L * LEG_L - len * len));
      _c.addVectors(hip, ank).multiplyScalar(0.5); _c.z += sag * 2; _c.x += s * sag * 0.6;
      if (p.sit > 0) { _c.x = lerp(_c.x, ank.x, p.sit); _c.y = lerp(_c.y, hip.y + 0.04, p.sit); _c.z = lerp(_c.z, ank.z + 0.04, p.sit); }
      l.hose.set(hip, _c, ank);
      l.fg.position.set(f[0], f[1], f[2]); l.fg.rotation.set(p['footPitch' + side], p['footYaw' + side], 0, 'YXZ');
    }
    this._applySlots(); this._applyFx();
    this.root.updateMatrixWorld(true);
    return this;
  }

  // ───────────── attachments + tears / sweat ─────────────
  _slot(where) {
    if (this.slots[where]) return this.slots[where];
    const P = { handL: [this.bodyG], handR: [this.bodyG], head: [this.headC], headTop: [this.headC, [0, HEAD_R[1], 0]], body: [this.bodyG], back: [this.bodyG, [0, 0.25, -0.275 * this.fz]] }[where];
    if (!P) throw new Error('unknown slot: ' + where);
    return (this.slots[where] = group({ parent: P[0], pos: P[1] }));
  }
  /** parent obj to a body part. Hand slots sit in the palm and keep BODY axes (+Y up, +Z forward) unless {align:'hand'} */
  attach(obj, where, o = {}) {
    const slot = this._slot(where); slot.userData.align = o.align === 'hand'; slot.add(obj);
    obj.position.set(...(o.pos ?? [0, 0, 0])); obj.rotation.set(...(o.rot ?? [0, 0, 0]));
    if (o.scale !== undefined) { if (Array.isArray(o.scale)) obj.scale.set(...o.scale); else obj.scale.setScalar(o.scale); }
    return this;
  }
  _applySlots() {
    for (const side of ['L', 'R']) {
      const sl = this.slots['hand' + side]; if (!sl) continue; const hg = this.arms[side].hg;
      sl.position.set(0, 0.05, 0).applyQuaternion(hg.quaternion).add(hg.position);
      if (sl.userData.align) sl.quaternion.copy(hg.quaternion); else sl.quaternion.identity();
    }
  }
  _applyFx() {
    const p = this.p, t = this.t, F = this._fx, hc = this.headC;
    if (p.tears > 0.001 && !F.tears) {
      const m = toon(0x8fdcff, { spec: 0.8, rim: 1.2, shade: 0.4, emissive: 0x0c3048 }); F.tears = [];
      for (const s of [-1, 1]) {
        const stream = new Hose(0.017, m, { endRadius: 0.028, segs: 10, radial: 8 }); hc.add(stream.mesh); stream.mesh.layers.disable(1);
        const drops = [0, 1].map(() => mesh(geo.sphere(0.028, 10, 8), m, { parent: hc, cast: false }));
        F.tears.push({ s, stream, drops });
      }
    }
    if (F.tears) for (const { s, stream, drops } of F.tears) {
      const k = clamp(p.tears);
      _a.set(s * 0.2, -0.085, 0.385); _b.set(s * 0.3, -0.13, 0.315); _e.set(s * 0.275, -0.13 - 0.13 * k, headZ(0.275, -0.13 - 0.13 * k) + 0.018);
      stream.set(_a, _b, _e); stream.mesh.visible = k > 0.001;
      drops.forEach((d, i) => { const u = (t * 1.3 + i * 0.5 + (s > 0 ? 0.23 : 0)) % 1; d.visible = k > 0.001;
        d.position.set(s * (0.28 + 0.12 * u), -0.14 - 0.13 * k - 0.3 * u * u, 0.29 + 0.03 * u); d.scale.set(1, 1.35, 1).multiplyScalar(k * (1 - 0.4 * u)); });
    }
    if (p.sweat > 0.001 && !F.sweat) {
      const m = toon(0xa8e4ff, { spec: 0.9, rim: 1.4, shade: 0.4, emissive: 0x0c3048 });
      F.sweat = [[-38, 33], [52, 24], [-58, 10]].map(([az, el]) => { const g = group({ parent: hc }); mesh(geo.sphere(0.032, 12, 10), m, { parent: g, cast: false }); mesh(geo.cone(0.029, 0.055, 12), m, { parent: g, pos: [0, 0.04, 0], cast: false }); return { g, az, el }; });
    }
    if (F.sweat) F.sweat.forEach((d, i) => { const u = (t * 0.55 + i * 0.37) % 1, k = clamp(p.sweat * 3 - i), pos = surf(d.az, d.el - 16 * u, 1.085);
      d.g.visible = k > 0.001; d.g.position.set(...pos); d.g.scale.setScalar(k * clamp(Math.min(u * 6, (1 - u) * 5))); d.g.rotation.z = d.az > 0 ? 0.25 : -0.25; });
  }

  // ───────────── helpers (call between reset() and apply()) ─────────────
  _toBody(w) {
    const p = this.p;
    this.root.position.set(p.x, p.y, p.z); this.root.rotation.set(p.pitch, p.yaw, p.rollZ, 'YXZ'); this.root.scale.setScalar(p.scale * this.scale);
    this.rig.scale.set(1, p.squash, 1); this.bodyG.position.set(0, HIP_Y + p.bounce, 0); this.bodyG.rotation.set(p.lean, p.twist, p.tilt, 'YXZ');
    this.root.updateWorldMatrix(true, false); this.root.updateMatrixWorld(true);
    return this.bodyG.worldToLocal(w.isVector3 ? w.clone() : V3(...w));
  }
  lookAt(point, amount = 1) {
    const p = this.p, v = this._toBody(point); v.y -= 0.46 + 0.34 * this.opts.headScale;
    const yaw = Math.atan2(v.x, v.z), pit = Math.atan2(v.y, Math.hypot(v.x, v.z));
    const hy = clamp(yaw * 0.65, -0.95, 0.95), hp = clamp(-pit * 0.65, -0.45, 0.45);
    p.headYaw = lerp(p.headYaw, hy, amount); p.headPitch = lerp(p.headPitch, hp, amount);
    p.lookX = lerp(p.lookX, clamp((yaw - hy) / 0.45, -1, 1), amount); p.lookY = lerp(p.lookY, clamp((pit + hp) / 0.4, -1, 1), amount);
    return this;
  }
  _arm(side, v, grip, len) {
    const p = this.p, s = side === 'L' ? 1 : -1, S = this.arms[side].shoulder, d = v.sub(S), L = d.length();
    d.multiplyScalar(len(L) / Math.max(L, 1e-4)).add(S);
    p['hand' + side] = [d.x, d.y, d.z]; p['handRaw' + side] = true; p['handWorld' + side] = null; p['elbow' + side] = [s * 0.6, -1, -0.1]; if (grip) p['grip' + side] = grip;
    return this;
  }
  pointAt(point, side = 'R') { return this._arm(side, this._toBody(point), 'point', () => 0.52); }
  reach(side, point) { return this._arm(side, this._toBody(point), null, (L) => Math.min(L - 0.04, 0.6)); }
  /** hips on a seat whose top is seatHeight above y=0 */
  sit(seatHeight = 0.42) {
    const p = this.p, s = p.scale * this.scale;
    p.y = seatHeight - 0.33 * s;
    const fy = Math.max(-p.y / s, 0.07);
    for (const [k, x] of [['L', 1], ['R', -1]]) { p['foot' + k] = [x * 0.15, fy, 0.36]; p['footYaw' + k] = x * 0.14; p['footPitch' + k] = fy > 0 ? 0.25 : 0; p['hand' + k] = [x * 0.27, 0.07, 0.24]; p['grip' + k] = 'open'; }
    p.sit = 1;
    return this;
  }
  /** flat on the back, head toward -Z (before yaw). height = top of the bed */
  lie(height = 0) {
    const p = this.p, s = p.scale * this.scale;
    p.pitch = -Math.PI / 2; p.y = height + Math.max(0.33 * this.opts.headScale, 0.28 * this.fz) * s;
    p.handL = [0.36, 0.06, 0.02]; p.handR = [-0.36, 0.06, 0.02]; p.footL = [0.13, 0.02, 0.02]; p.footR = [-0.13, 0.02, 0.02];
    return this;
  }
  walkBetween(t, t0, t1, from, to, o = {}) {
    const p = this.p, dx = to[0] - from[0], dz = to[1] - from[1], dist = Math.hypot(dx, dz);
    const raw = clamp((t - t0) / (t1 - t0)), u = (o.ease || ease.linear)(raw);
    p.x = from[0] + dx * u; p.z = from[1] + dz * u; if (dist > 1e-4) p.yaw = Math.atan2(dx, dz);
    const cycles = o.cycles ?? o.speed ?? Math.max(1, Math.round(dist / (0.6 * this.scale)));
    const amt = clamp(Math.min(t - t0, t1 - t) / 0.18);
    if (amt > 0) this.walk(u * cycles, amt);
    return this;
  }
  jump(t, t0, height = 0.35, dur = 0.5) {
    const p = this.p, u = (t - t0) / dur;
    p.squash *= 1 - 0.18 * bump(t, t0 - 0.16, 0.18) - 0.16 * bump(t, t0 + dur - 0.02, 0.2);
    if (u > 0 && u < 1) { const a = 4 * u * (1 - u); p.y += height * a; p.squash *= 1 + 0.13 * Math.sin(Math.PI * clamp(u * 1.6)) * (1 - u); p.footL[1] += 0.07 * a; p.footR[1] += 0.07 * a; p.handL[1] += 0.2 * a; p.handR[1] += 0.2 * a; }
    return this;
  }
  nod(t, t0, n = 2) { const u = (t - t0) / 0.34; if (u > 0 && u < n) this.p.headPitch += 0.2 * Math.sin((u % 1) * Math.PI); return this; }
  shake(t, t0, n = 2) { const u = (t - t0) / 0.4; if (u > 0 && u < n) this.p.headYaw += 0.3 * Math.sin(u * Math.PI * 2) * Math.min(1, (n - u) * 2); return this; }
  talkAuto(t, on = 1) {
    const sd = this.seed * 3.1;
    const syl = Math.abs(Math.sin(t * 11 + 1.8 * noise1(t * 2.7, sd))), phrase = clamp(noise1(t * 1.6, sd + 4) * 3 + 1.4);
    return this.talk(clamp(syl * (0.6 + 0.4 * noise1(t * 5, sd + 8)) * phrase * 1.2) * on);
  }
  bob(t, bpm = 110) {
    const p = this.p, ph = t * bpm / 60 * Math.PI, a = Math.abs(Math.sin(ph));
    p.bounce += 0.045 * a - 0.025; p.squash += 0.035 * (a - 0.5); p.headRoll += 0.09 * Math.sin(ph); p.tilt += 0.04 * Math.sin(ph); p.handL[1] += 0.05 * a; p.handR[1] += 0.05 * a;
    return this;
  }
  /** world position of a point relative to the head centre */
  headWorld(dx = 0, dy = 0, dz = 0) { return this.headC.localToWorld(V3(dx, dy, dz)); }
  handWorld(side) { return this.arms[side].hg.localToWorld(V3(0, 0.04, 0)); }
}
const _t = V3(), _d = V3(), _h = V3(), _c = V3(), _up = V3(0, 1, 0), _a = V3(), _b = V3(), _e = V3(), _q = new THREE.Quaternion();
