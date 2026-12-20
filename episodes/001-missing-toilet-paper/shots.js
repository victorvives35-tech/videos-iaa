// CASE #001 — animation. Each shot: { set, from, to, run(S, t, u, T) }
//   t = seconds since the shot started, u = 0..1 through the shot, T = video time.
// Everything is a pure function of time (no state between frames).
import { clamp, lerp, ease, seg, pulse, wobble, noise } from '../../engine/core.js';
import { ARM, mixArm } from '../../engine/poses.js';
import { client, neighbour } from './cast.js';

const PI = Math.PI;
const CASE = 'CASE #001';

// ------------------------------------------------------------------ shared beats
// The cold open used by every video: no empty frames — Rix, the line, and the
// hook question are on screen from frame 0.  "This is Detective Rix."
function introShot(to, hook) {
  return { set: 'office', from: 0, to, run(S, t) {
    const r = S.chars.rix.place(0, 0, 0, 0).expr('serious');
    const snap = seg(t, 0.0, 0.22, ease.outBack);                       // head snaps up into frame
    const mag = seg(t, 0.8, 1.08, ease.outBack), brow = pulse(t, 1.1, 1.6);
    r.set({ headPitch: lerp(0.3, 0, snap) - brow * 0.05, lean: lerp(0.1, 0, snap) + 0.03 * mag, squash: 1 + wobble(t, 0.2, 20, 7) * 0.05 + wobble(t, 1.05, 22, 8) * 0.04,
      aR: mixArm({ sx: 0.5, sz: 0.3, el: 1.2 }, ARM.hold, mag), aL: mixArm(ARM.rest, ARM.hip, seg(t, 0.3, 0.6, ease.outBack)), headTilt: -0.07 * mag, lid: lerp(0.42, 0.3, brow), blink: t > 0.6 });
    // fast push-in that settles, then keeps creeping + a slow arc
    const k = seg(t, 0, 0.55, ease.out), orbit = (t - 1) * 0.16;
    S.camMix({ p: [0.25, 2.2, 4.3], l: [0, 2.08, 0], f: 30 }, { p: [orbit, 2.16, 6.9 - t * 0.22], l: [0, 1.93, 0], f: 34 }, k);
    S.focusOn(r, 1.3);
    if (t < 0.35) S.shake(0.035 * (1 - t / 0.35));
    S.whip(t, to, 1, 0.7, 0.12); if (t < 0.2) S._whip = 0;              // whip out only
    if (hook) S.ui.hook({ text: hook, at: 0, hold: to - 0.05, y: 0.19 });
  } };
}

// ================================================================== PART 1
const part1 = [
  introShot(2.3, 'WHO STOLE 47 ROLLS\nOF TOILET PAPER?!'),

  // the client bursts in and skids to a stop
  { set: 'office', from: 2.3, to: 3.85, run(S, t) {
    S.set.door(seg(t, 0, 0.12, ease.out) + wobble(t, 0.12, 22, 7) * 0.14);
    const c = S.chars.client; const k = seg(t, 0.05, 1.05, ease.out), skid = seg(t, 0.85, 1.2, ease.out);
    c.place(lerp(2.75, 1.75, k), 0, lerp(-2.6, 2.3, k), lerp(0, -0.25, k)).expr('scared');
    c.set({ walk: 1 - skid, walkPhase: t * 19, aR: { sx: 2.6 + Math.sin(t * 21) * 0.35, sz: 0.6, el: 0.3, lock: true }, aL: { sx: 2.6 + Math.cos(t * 21) * 0.35, sz: 0.6, el: 0.3, lock: true },
      lean: 0.22 * (1 - k) - 0.2 * pulse(t, 0.85, 1.25), squash: 1 + wobble(t, 1.1, 20, 7) * 0.1, headTilt: Math.sin(t * 15) * 0.05 });
    S.camMix({ p: [0.5, 1.7, 5.0], l: [2.6, 1.8, -2.2], f: 42 }, { p: [1.35, 1.95, 7.6], l: [1.75, 1.8, 2.3], f: 32 }, seg(t, 0.1, 1.2, ease.inOut));
    S.focusOn(c, 1.1); S.whip(t, 1.55, -1, 0.7, 0.12); if (t > 0.3) S._whip = 0;   // whip in only
    if (t < 0.45) S.shake(0.08 * (1 - t / 0.45));
  } },

  // "...Someone stole..."
  { set: 'office', from: 3.85, to: 4.7, run(S, t) {
    S.set.door(1);
    const c = S.chars.client.place(1.75 + Math.sin(t * 43) * 0.014, 0, 2.3, -0.1).expr('scared');
    const grab = seg(t, 0.15, 0.4, ease.outBack);
    c.set({ aR: { sx: lerp(0.6, 1.7, grab), sz: 0.05, el: 0.45 }, aL: { sx: lerp(0.6, 1.5, grab), sz: 0.25, el: 0.5 }, lean: 0.16 * grab, headTilt: Math.sin(t * 9) * 0.07, squash: 1 + Math.sin(t * 16) * 0.025 });
    S.camMix({ p: [2.2, 2.0, 7.6], l: [1.75, 1.8, 2.3], f: 30 }, { p: [1.7, 2.05, 6.3], l: [1.75, 1.86, 2.3], f: 28 }, seg(t, 0, 0.85, ease.out));
    S.focusOn(c, 1.4); S.whip(t, 0.85, 1, 0.8, 0.12); if (t < 0.4) S._whip = 0;
  } },

  // flashback: 47 rolls... gone
  { set: 'bathroom', from: 4.7, to: 6.15, run(S, t) {
    const gone = t - 0.85;
    S.set.stash(gone);
    S.camMix({ p: [-0.4, 1.3, 6.2], l: [0.1, 1.05, 0.5], f: 36 }, { p: [0.3, 1.25, 5.4], l: [0.1, 1.0, 0.5], f: 36 }, seg(t, 0, 1.45, ease.out));
    S.focus(5.5, 0.8); S.vignette(1.25);
    if (gone > 0 && gone < 0.3) S.shake(0.05 * (1 - gone / 0.3));
    S.whip(t, 1.45, 1, 0.8, 0.12);
    if (gone < 0) S.ui.label({ text: `${S.set.rollCount} ROLLS`, at: 4.78, hold: 0.77, y: 0.2, size: 120, bg: '#2f7bf5', rot: -4 });
    S.ui.stamp({ text: 'GONE!', at: 5.55, hold: 0.6, y: 0.2, size: 170, out: 0.01 });
  } },

  // "...toilet paper!"
  { set: 'office', from: 6.15, to: 7.0, run(S, t) {
    S.set.door(1);
    const c = S.chars.client.place(1.75, 0, 2.3, -0.1).expr('scared').expr('sad', seg(t, 0.55, 0.8));
    const flop = seg(t, 0.5, 0.8, ease.in);
    c.set({ aR: { sx: 2.9 - flop * 2.2, sz: 0.5, el: 0.2, lock: true }, aL: { sx: 2.9 - flop * 2.2, sz: 0.5, el: 0.2, lock: true }, lean: -0.12 + flop * 0.4, squash: 1.06 - flop * 0.12, headPitch: -0.2 + flop * 0.5 });
    S.camMix({ p: [1.6, 1.7, 6.2], l: [1.75, 1.95, 2.3], f: 30 }, { p: [1.65, 1.75, 5.7], l: [1.75, 1.95, 2.3], f: 30 }, seg(t, 0, 0.85, ease.out));
    S.focusOn(c, 1.4); S.whip(t, 0.85, -1, 0.8, 0.12); if (t > 0.3) S._whip = 0;
  } },

  // "Forty-seven... Monsters."
  { set: 'office', from: 7.0, to: 9.3, run(S, t, u, T) {
    const r = S.chars.rix.place(0, 0, 0, 0).expr('serious');
    const hitT = S.lineAt('monsters') + 1.1, hit = seg(T, hitT, hitT + 0.14, ease.out);
    const think = seg(t, 0.1, 0.45, ease.outBack) * (1 - hit);
    r.expr('angry', hit * 0.85).set({ aR: mixArm(ARM.hold, { sx: 1.5, sz: 0.2, el: 0.15 }, hit), aL: mixArm(ARM.rest, ARM.chin, think), headPitch: 0.1 * hit - 0.04 * think, headTilt: 0.1 * think, lookX: 0.45 * think, lookY: 0.3 * think,
      lean: 0.14 * hit, squash: 1 + wobble(T, hitT, 20, 7) * 0.07 });
    S.camMix({ p: [-0.5, 2.15, 6.4], l: [0, 1.98, 0], f: 32 }, { p: [0, 2.08, 5.3], l: [0, 2.0, 0], f: 29 }, seg(t, 0, 2.3, ease.inOut) * 0.45 + hit * 0.55);
    S.focusOn(r, 1.5);
    if (hit > 0 && T - hitT < 0.4) S.shake(0.04 * (1 - (T - hitT) / 0.4));
    S.ui.bars(hit);
    S.ui.stamp({ sub: CASE, text: 'THE MISSING\nTOILET PAPER', at: 8.55, hold: 0.75, y: 0.24, size: 104, out: 0.01 });
    S.ui.wipe(9.3);
  } },

  // the crime scene
  { set: 'bathroom', from: 9.3, to: 11.7, run(S, t) {
    S.ui.wipe(9.3); S.ui.caseTag(CASE, 9.55);
    const turn = seg(t, 1.0, 1.32, ease.outBack);   // turns to camera for "A professional job."
    const r = S.chars.rix.place(0.6, 0, -0.75, lerp(-2.2, -0.35, turn)).expr('serious');
    const inn = seg(t, 0.1, 0.5, ease.outBack) * (1 - turn);
    r.set({ lean: 0.3 * inn, aR: mixArm(ARM.hold, { sx: 1.45, sz: 0.0, el: 0.2 }, inn), lookY: -0.2 * inn, aL: mixArm(ARM.hip, ARM.rest, turn), headTilt: 0.07 * turn, squash: 1 + wobble(t, 1.25, 20, 8) * 0.05 });
    S.set.spinHolder(-Math.min(t, 2.2) * 6 + Math.min(t, 2.2) ** 2 * 1.35);
    S.camMix({ p: [0.3, 1.5, 5.0], l: [-0.1, 1.45, -1.6], f: 34 }, { p: [-0.55, 1.8, 4.4], l: [0.15, 1.65, -1.6], f: 36 }, seg(t, 0.2, 1.5, ease.inOut));
    S.focus(lerp(5.2, 5.3, turn), 1.0);
    S.ui.label({ text: 'EXHIBIT A: NOTHING', at: 9.6, hold: 1.0, y: 0.25, size: 70, bg: '#1a1208', color: '#ffcb3d' });
    S.whip(t, 2.4, 1, 0.8, 0.12); if (t < 0.4) S._whip = 0;
  } },

  // interrogation
  { set: 'bathroom', from: 11.7, to: 13.75, run(S, t) {
    S.set.mood(seg(t, 0, 0.12)); S.ui.caseTag(CASE);
    const slam = seg(t, 0.22, 0.36, ease.in);
    const r = S.chars.rix.place(0.3, 0, 0.95, -PI / 2).expr('angry');
    r.set({ lean: 0.05 + slam * 0.22 - pulse(t, 0.0, 0.25) * 0.1, aL: { sx: lerp(2.3, 1.45, slam), sz: 0.1, el: 0.1, lock: true }, aR: ARM.hip, headPitch: 0.1 });
    if (t > 0.36 && t < 0.7) S.shake(0.06 * (1 - (t - 0.36) / 0.34));
    S.set.duck.position.y = 0.98 + Math.max(0, wobble(t, 0.36, 24, 9)) * 0.1;
    S.camMix({ p: [0.9, 1.7, 9.4], l: [-0.35, 1.4, 0.95], f: 32 }, { p: [-0.5, 1.55, 8.2], l: [-0.35, 1.42, 0.95], f: 30 }, seg(t, 0, 2.05, ease.out));
    S.focus(8.3, 0.9); S.whip(t, 2.05, -1, 0.8, 0.12); if (t > 0.3) S._whip = 0;
    S.ui.label({ text: 'SUSPECT #1', at: 12.05, hold: 1.6, y: 0.2, size: 96 });
  } },

  // the duck says nothing... (squeak)
  { set: 'bathroom', from: 13.75, to: 15.0, run(S, t) {
    S.set.mood(1);
    const sq = 1 - pulse(t, 0.55, 0.75) * 0.32 + wobble(t, 0.75, 30, 8) * 0.14;
    S.set.duck.scale.set(0.9 / Math.sqrt(sq), 0.9 * sq, 0.9 / Math.sqrt(sq));
    S.camMix({ p: [3.0, 1.56, 1.25], l: [-1.0, 1.42, 0.95], f: 26 }, { p: [1.7, 1.5, 1.1], l: [-1.0, 1.44, 0.95], f: 22 }, seg(t, 0, 1.25, ease.lin));
    S.focus(lerp(4, 2.75, t / 1.25), 1.6);
  } },

  // "He wants a lawyer."
  { set: 'bathroom', from: 15.0, to: 16.6, run(S, t) {
    S.set.mood(1 - seg(t, 1.3, 1.6)); S.ui.caseTag(CASE);
    const turn = seg(t, 0.0, 0.28, ease.outBack);
    const r = S.chars.rix.place(0.3, 0, 0.95, lerp(-PI / 2, 0.15, turn)).expr('serious');
    r.set({ aR: mixArm(ARM.hip, ARM.rest, 0.3), aL: ARM.rest, lean: lerp(0.3, 0, turn), headTilt: 0.06, lid: 0.5, squash: 1 + wobble(t, 0.25, 20, 8) * 0.05 });
    S.camMix({ p: [1.2, 1.95, 7.4], l: [0.25, 1.8, 0.95], f: 30 }, { p: [0.8, 1.95, 6.3], l: [0.25, 1.84, 0.95], f: 29 }, seg(t, 0, 1.6, ease.out));
    S.focusOn(r, 1.4);
  } },

  // "A paper trail."
  { set: 'bathroom', from: 16.6, to: 18.75, run(S, t, u, T) {
    S.ui.caseTag(CASE);
    const see = seg(t, 0.12, 0.24, ease.out), calm = seg(t, 0.6, 0.9);
    const r = S.chars.rix.place(-0.9, 0, 0.9, 0.5).expr('serious').expr('surprised', see * (1 - calm));
    r.set({ lookX: 0.6 * see, lookY: -0.5 * see, headYaw: 0.35 * see, headPitch: 0.2 * see, aR: mixArm(ARM.rest, ARM.low, calm), aL: mixArm(ARM.rest, { sx: 1.3, sz: 0.3, el: 0.1 }, calm), squash: 1 + wobble(t, 0.12, 22, 8) * 0.1, lean: 0.14 * calm });
    S.ui.emote(r, '!!', 16.75, 0.7, 1.15, 0.6);
    const a = { p: [-0.6, 2.0, 7.4], l: [-0.85, 1.8, 0.9], f: 32 }, b = { p: [-1.4, 3.2, 6.6], l: [0.7, 0.3, -0.3], f: 40 }, c = { p: [-0.3, 2.5, 5.4], l: [1.1, 2.6, -1.9], f: 34 };
    const k1 = seg(t, 0.55, 1.15), k2 = seg(t, 1.2, 2.0);
    if (k2 > 0) S.camMix(b, c, k2); else S.camMix(a, b, k1);
    S.focus(lerp(6.5, 7.4, k2), 0.7);
    S.ui.label({ text: 'CLUE: IT LEADS OUTSIDE', at: 17.75, hold: 0.95, y: 0.25, size: 66, bg: '#1a1208', color: '#ffcb3d' });
    S.ui.wipe(18.75, 0.36, -1);
  } },

  // following the trail across the lawn
  { set: 'backyard', from: 18.75, to: 20.7, run(S, t) {
    S.ui.wipe(18.75, 0.36, -1); S.ui.caseTag(CASE, 19);
    const x = lerp(-9.0, -6.2, t / 1.95);
    const r = S.chars.rix.place(x, 0, 4.1 + Math.sin(x * 1.1) * 0.15, PI / 2).expr('serious');
    r.set({ walk: 0.95, walkPhase: t * 10.5, lean: 0.36, aR: { sx: 0.95 + Math.sin(t * 5) * 0.08, sz: 0.15, el: 0.15, lock: true }, aL: { sx: -0.5, sz: 0.3, el: 0.4, lock: true }, lookY: -0.6, headPitch: 0.12, headYaw: Math.sin(t * 5) * 0.12 });
    S.cam([x + 1.9 - t * 0.35, 1.2, 12.6], [x + 0.8, 1.5, 4], 30);
    S.focusOn(r, 1.0);
    S.whip(t, 1.95, 1, 0.6, 0.12); if (t < 0.4) S._whip = 0;
  } },

  // the trail stops. He looks up...
  { set: 'backyard', from: 20.7, to: 22.3, run(S, t) {
    S.ui.caseTag(CASE);
    const up = seg(t, 0.2, 0.55, ease.out), pop = seg(t, 0.6, 0.72, ease.out);
    const r = S.chars.rix.place(-1.6, 0, 4.6, 2.9).expr('serious').expr('surprised', pop);
    r.set({ lean: lerp(0.36, -0.12, up), headPitch: lerp(0.15, -0.5, up), lookY: lerp(-0.5, 0.75, up), aR: mixArm(ARM.low, ARM.rest, up), squash: 1 + wobble(t, 0.6, 22, 7) * 0.1, hatLift: Math.max(0, wobble(t, 0.6, 14, 4.5)) * 0.3, blink: false });
    S.ui.emote(r, '!!', 21.3, 0.9, -0.6, 0.7);
    S.camMix({ p: [-0.9, 0.7, -0.9], l: [-1.6, 1.75, 4.6], f: 38 }, { p: [-1.15, 0.95, 0.9], l: [-1.6, 1.95, 4.6], f: 32 }, seg(t, 0, 1.6, ease.out));
    S.focusOn(r, 1.2); S.whip(t, 1.6, -1, 0.6, 0.12); if (t > 0.3) S._whip = 0;
  } },

  // THE CASTLE
  { set: 'backyard', from: 22.3, to: 25.55, run(S, t) {
    const n = S.chars.neighbour.place(0, S.set.castle.topY, -1.8, 0).expr('happy');
    const flourish = seg(t, 1.05, 1.4, ease.outBack), bow = pulse(t, 2.2, 3.0);
    n.set({ aR: { sx: lerp(1.2, 1.55, flourish), sz: 0.5, el: 0.2, lock: true }, aL: mixArm(ARM.hip, ARM.up, flourish), squash: 1 + wobble(t, 1.2, 18, 6) * 0.07, headPitch: -0.1 + bow * 0.1, lookY: -0.3, tilt: Math.sin(t * 6) * 0.03 * flourish });
    S.chars.rix.place(-1.6, 0, 4.6, 2.9).set({ headPitch: -0.5 });
    const k = seg(t, 0, 1.45, ease.inOut);
    S.camMix({ p: [-1.2, 0.5, 12.5], l: [0, 1.4, -1], f: 44 }, { p: [-0.9, 5.4, 9.2], l: [0, 6.95, -1.8], f: 38 }, k);
    if (k >= 1) { S.camera.position.z -= (t - 1.45) * 0.45; S.camera.position.x += (t - 1.45) * 0.3; S.camera.lookAt(0, 6.95, -1.8); }
    S.focus(lerp(13, 10.8, k), 0.6);
    S.ui.label({ text: 'THE NEIGHBOUR', at: 23.75, hold: 1.7, y: 0.16, size: 84, bg: '#6a3aa6' });
  } },

  // "That's... more than forty-seven."
  { set: 'backyard', from: 25.55, to: 28.25, run(S, t, u, T) {
    S.chars.neighbour.place(0, S.set.castle.topY, -1.8, 0).expr('smug').set({ aR: { sx: 1.3, sz: 0.5, el: 0.2 }, aL: ARM.hip });
    const count = seg(t, 0.1, 1.3), land = seg(T, S.lineAt('more') + 1.45, S.lineAt('more') + 1.6, ease.out);
    const r = S.chars.rix.place(-1.2, 0, 5.2, 2.75).expr('serious').expr('angry', land * 0.5);
    // counts rolls with the magnifier, then slowly turns to the camera
    const turn = seg(t, 1.25, 1.6, ease.outBack);
    r.set({ ry: lerp(2.75, 0.2, turn), headPitch: lerp(-0.45, 0, turn), headYaw: Math.sin(t * 9) * 0.22 * (1 - turn) * count, lookY: 0.6 * (1 - turn), aR: mixArm({ sx: 2.1, sz: 0.2, el: 0.2 }, ARM.hold, turn), aL: ARM.rest, lid: lerp(0.3, 0.55, land), headTilt: 0.07 * land });
    S.camMix({ p: [-2.4, 1.2, 10.6], l: [-0.9, 2.5, 4], f: 36 }, { p: [-1.5, 1.75, 10.9], l: [-1.15, 2.2, 5.2], f: 28 }, seg(t, 0.9, 1.9, ease.inOut));
    S.focusOn(r, 1.2);
    S.ui.counter({ at: 25.65, dur: 1.25, from: 0, to: 847, hold: 2.5, label: 'ROLLS COUNTED', y: 0.2 });
  } },

  // "What do I do? You decide."  + THE VOTE
  { set: 'backyard', from: 28.25, to: 33.8, run(S, t, u, T) {
    S.chars.neighbour.place(0, S.set.castle.topY, -1.8, 0).expr('smug').set({ aR: { sx: 1.3 + Math.sin(T * 3) * 0.1, sz: 0.5, el: 0.2 }, aL: ARM.hip });
    const pt = seg(T, S.lineAt('decide') + 0.85, S.lineAt('decide') + 1.02, ease.outBack), shrug = pulse(T, S.lineAt('decide'), S.lineAt('decide') + 0.8);
    const r = S.chars.rix.place(-0.75, 0, 5.0, 0.1).expr('serious');
    r.set({ aR: mixArm(ARM.hold, { sx: 0.9, sz: 0.7, el: 1.0 }, shrug), aL: mixArm(mixArm(ARM.rest, { sx: 0.9, sz: 0.7, el: 1.0 }, shrug), { sx: 1.55, sz: -0.1, el: 0.05 }, pt), headTilt: 0.05 + 0.08 * shrug, lean: -0.05 * pt, squash: 1 + wobble(T, S.lineAt('decide') + 0.95, 20, 8) * 0.05 });
    S.camMix({ p: [0.5, 1.8, 12.6], l: [-0.6, 2.3, 5], f: 30 }, { p: [-0.3, 1.9, 11.6], l: [-0.65, 2.35, 5], f: 30 }, seg(t, 0, 2.5, ease.out));
    S.focusOn(r, 1.2);
    S.ui.vote({ at: 30.15, ...S.script.vote });
  } },
];

export default { cast: { client, neighbour }, videos: { part1, part2a: [introShot(2.0)], part2b: [introShot(2.0)] } };
