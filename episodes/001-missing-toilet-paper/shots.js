// CASE #001 — animation. Each shot: { set, from, to, run(S, t, u, T) }
//   t = seconds since the shot started, u = 0..1 through the shot, T = video time.
// Everything is a pure function of time (no state between frames).
import { clamp, lerp, ease, seg, pulse, wobble, noise } from '../../engine/core.js';
import { ARM, mixArm } from '../../engine/poses.js';
import { client, neighbour } from './cast.js';

const PI = Math.PI;
const CASE = 'CASE #001';

// ------------------------------------------------------------------ shared beats
// Rix's signature shot, used at the top of every video while he says
// "This is Detective Rix."  `from` > 0 when a cold-open flash comes first.
function introShot(from, to, hook) {
  return { set: 'office', from, to, run(S, t) {
    const r = S.chars.rix.place(0, 0, 0, 0).expr('serious');
    const snap = seg(t, 0.0, 0.2, ease.outBack);                        // head snaps up into frame
    const mag = seg(t, 0.5, 0.78, ease.outBack), brow = pulse(t, 0.8, 1.25);
    r.set({ headPitch: lerp(0.3, 0, snap) - brow * 0.05, lean: lerp(0.1, 0, snap) + 0.03 * mag, squash: 1 + wobble(t, 0.18, 20, 7) * 0.05 + wobble(t, 0.75, 22, 8) * 0.04,
      aR: mixArm({ sx: 0.5, sz: 0.3, el: 1.2 }, ARM.hold, mag), aL: mixArm(ARM.rest, ARM.hip, seg(t, 0.2, 0.5, ease.outBack)), headTilt: -0.07 * mag, lid: lerp(0.42, 0.3, brow), skeptic: 0.6 * mag, blink: t > 0.5 });
    const k = seg(t, 0, 0.5, ease.out);
    S.camMix({ p: [0.25, 2.2, 4.3], l: [0, 2.08, 0], f: 30 }, { p: [(t - 0.7) * 0.2, 2.16, 6.9 - t * 0.25], l: [0, 1.93, 0], f: 34 }, k);
    S.focusOn(r, 1.3);
    if (t < 0.3) S.shake(0.04 * (1 - t / 0.3));
    if (hook) S.ui.hook({ text: hook, at: 0, hold: to - 0.05, y: 0.19 });
  } };
}

// ================================================================== PART 1
const HOOK = 'WHO STOLE 47 ROLLS\nOF TOILET PAPER?!';
const part1 = [
  // COLD OPEN: the crime itself, in under a second
  { set: 'bathroom', from: 0, to: 0.9, run(S, t) {
    S.set.heist(t);
    S.camMix({ p: [-1.5, 1.5, 6.6], l: [0.45, 1.75, -0.6], f: 50 }, { p: [-1.1, 1.7, 5.6], l: [0.6, 2.0, -0.8], f: 50 }, seg(t, 0, 0.9, ease.lin));
    S.focus(6, 0.5); S.vignette(1.3); S.shake(0.012, 30);
    S.ui.hook({ text: HOOK, at: 0, hold: 2.2, y: 0.19 });
  } },
  introShot(0.9, 2.25, HOOK),

  // the victim bursts in and skids to a stop
  { set: 'office', from: 2.25, to: 3.3, run(S, t) {
    S.set.door(seg(t, 0, 0.12, ease.out) + wobble(t, 0.12, 22, 7) * 0.14);
    const c = S.chars.client; const k = seg(t, 0.03, 0.85, ease.out), skid = seg(t, 0.65, 0.95, ease.out);
    c.place(lerp(2.75, 1.75, k), 0, lerp(-2.6, 2.3, k), lerp(0, -0.25, k)).expr('scared');
    c.set({ walk: 1 - skid, walkPhase: t * 20, aR: { sx: 2.6 + Math.sin(t * 21) * 0.35, sz: 0.6, el: 0.3, lock: true }, aL: { sx: 2.6 + Math.cos(t * 21) * 0.35, sz: 0.6, el: 0.3, lock: true },
      lean: 0.22 * (1 - k) - 0.2 * pulse(t, 0.65, 1.0), squash: 1 + wobble(t, 0.85, 20, 7) * 0.1, headTilt: Math.sin(t * 15) * 0.05 });
    S.camMix({ p: [0.5, 1.7, 5.0], l: [2.6, 1.8, -2.2], f: 42 }, { p: [1.4, 1.95, 7.6], l: [1.75, 1.8, 2.3], f: 32 }, seg(t, 0.05, 0.95, ease.inOut));
    S.focusOn(c, 1.1);
    if (t < 0.4) S.shake(0.08 * (1 - t / 0.4));
    S.ui.card({ text: 'MR. PIPPS', sub: 'THE VICTIM', at: 2.6, hold: 2.2, y: 0.27, color: '#6fd3ff' });
  } },

  // "Someone stole forty-seven rolls..."
  { set: 'office', from: 3.3, to: 4.95, run(S, t, u, T) {
    S.set.door(1);
    const c = S.chars.client.place(1.75 + Math.sin(t * 43) * 0.012, 0, 2.3, -0.1).expr('scared');
    const show = seg(T, 4.0, 4.2, ease.outBack);   // shoves the empty tube at the camera on "forty-seven"
    c.set({ aR: { sx: lerp(0.9, 1.75, show), sz: 0.0, el: lerp(1.3, 0.25, show), lock: true }, aL: { sx: 2.3 + Math.sin(t * 14) * 0.25, sz: 0.6, el: 0.5 }, lean: 0.08 + 0.1 * show, headTilt: Math.sin(t * 8) * 0.07, squash: 1 + Math.sin(t * 16) * 0.02 });
    S.camMix({ p: [1.45, 1.95, 7.6], l: [1.75, 1.8, 2.3], f: 31 }, { p: [1.95, 2.0, 6.5], l: [1.75, 1.85, 2.3], f: 29 }, seg(t, 0, 1.65, ease.out));
    S.focusOn(c, 1.4);
    S.ui.card({ text: 'MR. PIPPS', sub: 'THE VICTIM', at: 2.6, hold: 2.2, y: 0.27, color: '#6fd3ff' });
    S.ui.label({ text: '47 ROLLS!', at: 4.05, hold: 0.9, y: 0.17, size: 120, bg: '#2f7bf5', rot: -5 });
  } },

  // "...of toilet paper!"  (he crumbles)
  { set: 'office', from: 4.95, to: 6.15, run(S, t) {
    S.set.door(1);
    const flop = seg(t, 0.65, 0.95, ease.in);
    const c = S.chars.client.place(1.75, 0, 2.3, -0.1).expr('scared').expr('sad', flop);
    c.set({ aR: { sx: 2.9 - flop * 2.3, sz: 0.5, el: 0.2, lock: true }, aL: { sx: 2.9 - flop * 2.3, sz: 0.5, el: 0.2, lock: true }, lean: -0.14 + flop * 0.42, squash: 1.07 - flop * 0.13 + wobble(t, 0.95, 18, 8) * 0.05, headPitch: -0.22 + flop * 0.5, headTilt: Math.sin(t * 12) * 0.05 * (1 - flop) });
    S.camMix({ p: [1.3, 1.45, 6.3], l: [1.75, 1.95, 2.3], f: 30 }, { p: [1.5, 1.6, 5.7], l: [1.75, 1.9, 2.3], f: 30 }, seg(t, 0, 1.2, ease.out));
    S.focusOn(c, 1.4);
  } },

  // "Forty-seven... Monsters."
  { set: 'office', from: 6.15, to: 8.95, run(S, t, u, T) {
    const r = S.chars.rix.place(0, 0, 0, 0).expr('serious');
    const hitT = S.lineAt('monsters') + 1.1, hit = seg(T, hitT, hitT + 0.14, ease.out);
    const think = seg(t, 0.12, 0.45, ease.outBack) * (1 - seg(T, hitT - 0.2, hitT, ease.in));
    r.expr('angry', hit * 0.85).set({ aR: mixArm(ARM.hold, { sx: 1.5, sz: 0.2, el: 0.15 }, hit), aL: mixArm(ARM.rest, ARM.chin, think), headPitch: 0.1 * hit - 0.04 * think, headTilt: 0.1 * think, lookX: 0.45 * think, lookY: 0.3 * think, skeptic: 0.7 * think,
      lean: 0.14 * hit, squash: 1 + wobble(T, hitT, 20, 7) * 0.07 });
    S.camMix({ p: [-0.5, 2.15, 6.4], l: [0, 1.98, 0], f: 32 }, { p: [0, 2.08, 5.3], l: [0, 2.0, 0], f: 29 }, seg(t, 0, 2.3, ease.inOut) * 0.45 + hit * 0.55);
    S.focusOn(r, 1.5);
    if (hit > 0 && T - hitT < 0.4) S.shake(0.04 * (1 - (T - hitT) / 0.4));
    S.ui.bars(hit * (1 - seg(T, 8.25, 8.35)));
    S.ui.stamp({ sub: CASE, text: 'THE MISSING\nTOILET PAPER', at: 8.3, hold: 0.66, y: 0.24, size: 104, out: 0.01 });
    S.ui.wipe(8.95);
  } },

  // the crime scene (Mr. Pipps shows him the empty holder)
  { set: 'bathroom', from: 8.95, to: 11.15, run(S, t) {
    S.ui.wipe(8.95); S.ui.caseTag(CASE, 9.2);
    const turn = seg(t, 0.85, 1.15, ease.outBack);   // turns to camera for "A professional job."
    const r = S.chars.rix.place(0.45, 0, -0.75, lerp(-2.2, -0.35, turn)).expr('serious');
    const inn = seg(t, 0.08, 0.4, ease.outBack) * (1 - turn);
    r.set({ lean: 0.3 * inn, aR: mixArm(ARM.hold, { sx: 1.45, sz: 0.0, el: 0.2 }, inn), lookY: -0.2 * inn, aL: mixArm(ARM.hip, ARM.rest, turn), headTilt: 0.07 * turn, skeptic: 0.5 * turn, squash: 1 + wobble(t, 1.1, 20, 8) * 0.05 });
    const c = S.chars.client.place(1.75, 0, -0.1, -0.9).expr('sad');
    c.set({ aR: { sx: 1.4 + Math.sin(t * 7) * 0.06, sz: 0.5, el: 0.1, lock: true }, aL: { sx: 0.9, sz: -0.3, el: 1.9 }, headYaw: -0.3, squash: 1 + Math.sin(t * 9) * 0.015 });
    S.set.spinHolder(-Math.min(t, 2.0) * 6 + Math.min(t, 2.0) ** 2 * 1.5);
    S.camMix({ p: [0.5, 1.5, 5.6], l: [0.2, 1.45, -1.6], f: 36 }, { p: [-0.3, 1.8, 5.0], l: [0.45, 1.6, -1.6], f: 37 }, seg(t, 0.15, 1.3, ease.inOut));
    S.focus(5.8, 0.9);
    S.ui.card({ text: 'THE CRIME SCENE', sub: "MR. PIPPS' BATHROOM", at: 9.15, hold: 1.7 });
  } },

  // interrogation (the only witness)
  { set: 'bathroom', from: 11.15, to: 13.0, run(S, t) {
    S.set.mood(seg(t, 0, 0.12)); S.ui.caseTag(CASE);
    const slam = seg(t, 0.2, 0.33, ease.in);
    const r = S.chars.rix.place(0.3, 0, 0.95, -PI / 2).expr('angry');
    r.set({ lean: 0.05 + slam * 0.22 - pulse(t, 0.0, 0.22) * 0.1, aL: { sx: lerp(2.3, 1.45, slam), sz: 0.1, el: 0.1, lock: true }, aR: ARM.hip, headPitch: 0.1 });
    S.chars.client.place(1.35, 0, -0.55, -0.5).expr('scared').set({ aR: { sx: 1.0, sz: -0.3, el: 2.0 }, aL: { sx: 1.0, sz: -0.3, el: 2.0 }, squash: 1 + Math.sin(t * 20) * 0.012 });
    if (t > 0.33 && t < 0.65) S.shake(0.06 * (1 - (t - 0.33) / 0.32));
    S.set.duck.position.y = 0.98 + Math.max(0, wobble(t, 0.33, 24, 9)) * 0.1;
    S.camMix({ p: [0.9, 1.7, 9.4], l: [-0.2, 1.4, 0.95], f: 32 }, { p: [-0.3, 1.55, 8.3], l: [-0.25, 1.42, 0.95], f: 30 }, seg(t, 0, 1.85, ease.out));
    S.focus(8.3, 0.8);
    S.ui.label({ text: 'SUSPECT #1', at: 11.55, hold: 1.4, y: 0.2, size: 96 });
  } },

  // the duck says nothing... (squeak)
  { set: 'bathroom', from: 13.0, to: 14.1, run(S, t) {
    S.set.mood(1);
    const sq = 1 - pulse(t, 0.5, 0.68) * 0.32 + wobble(t, 0.68, 30, 8) * 0.14;
    S.set.duck.scale.set(0.9 / Math.sqrt(sq), 0.9 * sq, 0.9 / Math.sqrt(sq));
    S.camMix({ p: [3.0, 1.56, 1.25], l: [-1.0, 1.42, 0.95], f: 26 }, { p: [1.7, 1.5, 1.1], l: [-1.0, 1.44, 0.95], f: 22 }, seg(t, 0, 1.1, ease.lin));
    S.focus(lerp(4, 2.75, t / 1.1), 1.6);
  } },

  // "He wants a lawyer."
  { set: 'bathroom', from: 14.1, to: 15.6, run(S, t) {
    S.set.mood(1 - seg(t, 1.2, 1.5)); S.ui.caseTag(CASE);
    const turn = seg(t, 0.0, 0.26, ease.outBack);
    const r = S.chars.rix.place(0.3, 0, 0.95, lerp(-PI / 2, 0.15, turn)).expr('serious');
    r.set({ aR: mixArm(ARM.hip, ARM.rest, 0.3), aL: ARM.rest, lean: lerp(0.3, 0, turn), headTilt: 0.06, lid: 0.42, skeptic: 0.5, squash: 1 + wobble(t, 0.22, 20, 8) * 0.05 });
    S.chars.client.place(1.35, 0, -0.55, -0.2).expr('sad').set({ headTilt: 0.1 });
    S.camMix({ p: [1.2, 1.95, 7.4], l: [0.3, 1.8, 0.95], f: 30 }, { p: [0.8, 1.95, 6.3], l: [0.3, 1.84, 0.95], f: 29 }, seg(t, 0, 1.5, ease.out));
    S.focusOn(r, 1.4);
  } },

  // "A paper trail."  -> the camera follows it out of the window
  { set: 'bathroom', from: 15.6, to: 17.5, run(S, t, u, T) {
    S.ui.caseTag(CASE);
    const see = seg(t, 0.08, 0.2, ease.out), calm = seg(t, 0.45, 0.75);
    const r = S.chars.rix.place(-0.9, 0, 0.9, 0.5).expr('serious').expr('surprised', see * (1 - calm));
    r.set({ lookX: 0.6 * see, lookY: -0.5 * see, headYaw: 0.35 * see, headPitch: 0.2 * see, aR: mixArm(ARM.rest, ARM.low, calm), aL: mixArm(ARM.rest, { sx: 1.3, sz: 0.3, el: 0.1 }, calm), squash: 1 + wobble(t, 0.08, 22, 8) * 0.1, lean: 0.14 * calm });
    S.ui.emote(r, '!!', 15.68, 0.6, 1.15, 0.6);
    const a = { p: [-0.6, 2.0, 7.4], l: [-0.85, 1.8, 0.9], f: 32 }, b = { p: [-1.4, 3.2, 6.6], l: [0.7, 0.3, -0.3], f: 40 }, c = { p: [-0.3, 2.5, 5.4], l: [1.1, 2.7, -1.9], f: 34 }, d = { p: [0.9, 3.1, 0.6], l: [1.1, 3.25, -1.9], f: 30 };
    const k1 = seg(t, 0.4, 0.9), k2 = seg(t, 0.9, 1.5), k3 = seg(t, 1.5, 1.9, ease.in);
    if (k3 > 0) S.camMix(c, d, k3); else if (k2 > 0) S.camMix(b, c, k2); else S.camMix(a, b, k1);
    S.focus(6.5, 0.6);
    S.ui.label({ text: 'CLUE: IT LEADS OUTSIDE', at: 16.75, hold: 0.7, y: 0.25, size: 66, bg: '#1a1208', color: '#ffcb3d' });
    S.ui.dip(17.5, 0.5);
  } },

  // ...and lands on the lawn next door, where Rix follows the trail
  { set: 'backyard', from: 17.5, to: 19.5, run(S, t) {
    S.ui.dip(17.5, 0.5); S.ui.caseTag(CASE);
    const x = lerp(-9.3, -6.3, t / 2.0);
    const r = S.chars.rix.place(x, 0, 4.1 + Math.sin(x * 1.1) * 0.15, PI / 2).expr('serious');
    r.set({ walk: 0.95, walkPhase: t * 10.5, lean: 0.36, aR: { sx: 0.95 + Math.sin(t * 5) * 0.08, sz: 0.15, el: 0.15, lock: true }, aL: { sx: -0.5, sz: 0.3, el: 0.4, lock: true }, lookY: -0.6, headPitch: 0.12, headYaw: Math.sin(t * 5) * 0.12 });
    S.camMix({ p: [x - 2.5, 0.5, 6.0], l: [x + 1.2, 0.6, 4.1], f: 40 }, { p: [x + 1.6, 1.2, 12.4], l: [x + 0.8, 1.5, 4], f: 30 }, seg(t, 0, 0.9, ease.out));
    S.focusOn(r, 1.0);
    S.ui.card({ text: 'NEXT DOOR', sub: 'FOLLOWING THE TRAIL', at: 17.75, hold: 1.6 });
  } },

  // the trail stops. A shadow falls over him. He looks up...
  { set: 'backyard', from: 19.5, to: 20.8, run(S, t) {
    S.ui.caseTag(CASE);
    const up = seg(t, 0.15, 0.5, ease.out), pop = seg(t, 0.6, 0.72, ease.out);
    const r = S.chars.rix.place(-1.6, 0, 4.6, 2.9).expr('serious').expr('surprised', pop);
    r.set({ lean: lerp(0.36, -0.12, up), headPitch: lerp(0.15, -0.5, up), lookY: lerp(-0.5, 0.75, up), aR: mixArm(ARM.low, ARM.rest, up), squash: 1 + wobble(t, 0.6, 22, 7) * 0.1, hatLift: Math.max(0, wobble(t, 0.6, 14, 4.5)) * 0.3, blink: false });
    S.ui.emote(r, '!!', 20.1, 0.7, -0.6, 0.7);
    S.camMix({ p: [-0.9, 0.7, -0.9], l: [-1.6, 1.75, 4.6], f: 38 }, { p: [-1.15, 0.95, 1.1], l: [-1.6, 1.95, 4.6], f: 31 }, seg(t, 0, 1.3, ease.out));
    S.focusOn(r, 1.2); S.exposure(1 - 0.25 * seg(t, 0.0, 0.5));
  } },

  // THE CASTLE
  { set: 'backyard', from: 20.8, to: 23.95, run(S, t) {
    const n = S.chars.neighbour.place(0, S.set.castle.topY, -1.8, 0).expr('happy');
    const flourish = seg(t, 1.0, 1.35, ease.outBack), bow = pulse(t, 2.1, 2.9);
    n.set({ aR: { sx: lerp(1.2, 1.55, flourish), sz: 0.5, el: 0.2, lock: true }, aL: mixArm(ARM.hip, ARM.up, flourish), squash: 1 + wobble(t, 1.15, 18, 6) * 0.07, headPitch: -0.1 + bow * 0.1, lookY: -0.3, tilt: Math.sin(t * 6) * 0.03 * flourish });
    S.chars.rix.place(-1.6, 0, 4.6, 2.9).set({ headPitch: -0.5 });
    const k = seg(t, 0, 1.4, ease.inOut);
    S.camMix({ p: [-1.2, 0.5, 12.5], l: [0, 1.4, -1], f: 44 }, { p: [-0.9, 5.4, 9.2], l: [0, 6.95, -1.8], f: 38 }, k);
    if (k >= 1) { S.camera.position.z -= (t - 1.4) * 0.45; S.camera.position.x += (t - 1.4) * 0.3; S.camera.lookAt(0, 6.95, -1.8); }
    S.focus(lerp(13, 10.8, k), 0.6);
    S.ui.card({ text: 'BARON VON FLUSH', sub: 'THE NEIGHBOUR', at: 22.2, hold: 1.7, y: 0.14, color: '#c79bff' });
  } },

  // "That's... more than forty-seven."
  { set: 'backyard', from: 23.95, to: 26.55, run(S, t, u, T) {
    S.chars.neighbour.place(0, S.set.castle.topY, -1.8, 0).expr('smug').set({ aR: { sx: 1.3, sz: 0.5, el: 0.2 }, aL: ARM.hip });
    const count = seg(t, 0.1, 1.0), land = seg(T, S.lineAt('more') + 1.45, S.lineAt('more') + 1.6, ease.out);
    const turn = seg(t, 1.0, 1.3, ease.outBack);
    const r = S.chars.rix.place(-1.2, 0, 5.2, lerp(2.75, 0.2, turn)).expr('serious').expr('angry', land * 0.4);
    r.set({ headPitch: lerp(-0.45, 0, turn), headYaw: Math.sin(t * 11) * 0.22 * (1 - turn) * count, lookY: 0.6 * (1 - turn), aR: mixArm({ sx: 2.1 + Math.sin(t * 11) * 0.15, sz: 0.2, el: 0.2, lock: true }, ARM.hold, turn), aL: ARM.rest, lid: lerp(0.3, 0.55, land), headTilt: 0.07 * land, skeptic: 0.8 * land });
    S.camMix({ p: [-2.4, 1.2, 10.6], l: [-0.9, 2.5, 4], f: 36 }, { p: [-1.5, 1.75, 10.9], l: [-1.15, 2.2, 5.2], f: 28 }, seg(t, 0.7, 1.6, ease.inOut));
    S.focusOn(r, 1.2);
    S.ui.counter({ at: 24.2, dur: 0.95, from: 0, to: 847, hold: 2.3, label: 'ROLLS COUNTED', y: 0.2 });
  } },

  // "Join me, detective! I'll make you a knight!"
  { set: 'backyard', from: 26.55, to: 28.95, run(S, t, u, T) {
    const hop = Math.abs(Math.sin(t * 7)) * 0.12 * (1 - seg(t, 1.0, 1.2));
    const tap = seg(T, S.lineAt('join') + 1.05, S.lineAt('join') + 1.3, ease.inOut);   // "knights" the air with the plunger
    const n = S.chars.neighbour.place(0, S.set.castle.topY + hop, -1.6, 0).expr('happy');
    n.set({ lean: 0.32, headPitch: 0.3, lookY: -0.5, aL: mixArm({ sx: 1.5, sz: 0.6, el: 0.2 }, ARM.hip, tap), aR: { sx: 1.9 - tap * 0.8 + Math.sin(t * 9) * 0.12 * tap, sz: 0.2, el: 0.15, lock: true }, squash: 1 + Math.sin(t * 14) * 0.02 });
    S.camMix({ p: [-0.9, 1.3, 6.4], l: [0, 6.2, -1.6], f: 40 }, { p: [-0.5, 2.4, 5.2], l: [0, 6.9, -1.6], f: 34 }, seg(t, 0, 2.4, ease.out));
    S.focusOn(n, 0.8);
  } },

  // "Arrest him... or join him? Comment A or B."  ...then the punchline
  { set: 'backyard', from: 28.95, to: 35.5, run(S, t, u, T) {
    const L = S.lineAt('choice'), bonkT = 33.0;
    S.chars.neighbour.place(0, S.set.castle.topY, -1.8, 0).expr('smug').set({ aR: { sx: 1.3 + Math.sin(T * 3) * 0.1, sz: 0.5, el: 0.2 }, aL: ARM.hip });
    const turn = seg(t, 0, 0.25, ease.outBack);
    const a1 = pulse(T, L, L + 0.75), b1 = pulse(T, L + 1.0, L + 1.65), cta = seg(T, L + 1.78, L + 2.0, ease.outBack) * (1 - seg(T, L + 3.1, L + 3.4));
    const hit = T - bonkT, lean = seg(T, S.lineAt('leaning'), S.lineAt('leaning') + 0.2, ease.outBack);
    const r = S.chars.rix.place(-0.75, 0, 5.0, lerp(1.2, 0.05, turn)).expr('serious');
    r.set({
      // weighs option A (right hand), option B (left hand), then points at the viewer
      aR: mixArm(ARM.hold, { sx: 1.1, sz: 0.75, el: 0.9 }, a1), aL: mixArm(mixArm(mixArm(ARM.rest, { sx: 1.1, sz: 0.75, el: 0.9 }, b1), { sx: 1.55, sz: -0.1, el: 0.05 }, cta), { sx: 1.2, sz: 0.5, el: 0.6 }, lean),
      headTilt: -0.1 * a1 + 0.1 * b1 + 0.06 * lean, headYaw: -0.15 * a1 + 0.15 * b1, lean: -0.04 * cta,
      // the bonk: hat squashes, he does not flinch. One slow blink.
      squash: 1 + (hit > 0 ? wobble(T, bonkT, 26, 7) * 0.09 : 0), hatLift: hit > 0 ? -0.1 * Math.exp(-hit * 9) + Math.max(0, wobble(T, bonkT + 0.05, 16, 6)) * 0.12 : 0, hatTilt: hit > 0 ? wobble(T, bonkT, 14, 4) * 0.12 : 0,
      lookY: hit > 0 ? 0.7 * pulse(hit, 0.12, 0.55) : 0, lid: Math.max(0.3, pulse(hit, 0.3, 0.6) * 1.0), blink: hit < 0 || hit > 0.7, skeptic: 0.9 * lean });
    // a roll falls off the castle and lands on his hat. It stays there.
    const roll = S.set.pulled; const fall = (T - 32.35) / (bonkT - 32.35);
    if (fall > 0) { roll.visible = true; const top = 3.16;
      if (hit < 0) { roll.position.set(-0.75, lerp(11, top, fall * fall), 5.0); roll.rotation.set(T * 9, T * 4, 0.5); }
      else { roll.position.set(-0.75 + wobble(T, bonkT, 14, 4) * 0.06, top - 0.1 * Math.exp(-hit * 9) + Math.max(0, wobble(T, bonkT, 18, 5)) * 0.25, 5.0); roll.rotation.set(0, 0.4, wobble(T, bonkT, 14, 4) * 0.35); } }
    if (hit > 0 && hit < 0.3) S.shake(0.05 * (1 - hit / 0.3));
    S.camMix({ p: [0.5, 1.6, 15.0], l: [-0.65, 1.22, 5], f: 30 }, { p: [-0.35, 1.6, 14.4], l: [-0.7, 1.22, 5], f: 30 }, seg(t, 0, 3, ease.out));
    S.focusOn(r, 1.1);
    S.ui.vote({ atA: L + 0.05, atB: L + 1.08, atCta: L + 1.8, ...S.script.vote, wiggleA: S.lineAt('leaning') + 0.56 });
  } },
];

export default { cast: { client, neighbour }, videos: { part1, part2a: [introShot(0, 2.0)], part2b: [introShot(0, 2.0)] } };
