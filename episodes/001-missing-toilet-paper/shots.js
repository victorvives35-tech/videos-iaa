// CASE #001 — animation. Each shot: { set, from, to, run(S, t, u, T) }
//   t = seconds since the shot started, u = 0..1 through the shot, T = video time.
// Everything is a pure function of time (no state between frames).
import { clamp, lerp, ease, seg, pulse, wobble, noise } from '../../engine/core.js';
import { ARM, mixArm } from '../../engine/poses.js';
import { client, neighbour } from './cast.js';

const PI = Math.PI;
const CASE = 'CASE #001';

// ------------------------------------------------------------------ shared beats
// The cold open used by every video: Rix in his office, "This is Detective Rix."
function introShot(to) {
  return { set: 'office', from: 0, to, run(S, t) {
    const r = S.chars.rix.place(0, 0, 0, 0);
    const up = seg(t, 0.12, 0.34, ease.outBack);
    r.set({ headPitch: lerp(0.75, 0, up), lean: lerp(0.12, 0, up) }).expr('serious', up);
    const mag = seg(t, 1.2, 1.55, ease.outBack);
    r.set({ aR: mixArm(ARM.rest, ARM.hold, mag), headTilt: -0.06 * mag, lookX: 0 });
    S.camMix({ p: [0.6, 2.9, 11], l: [0, 1.9, 0], f: 38 }, { p: [0, 2.15, 6.7], l: [0, 1.95, 0], f: 34 }, seg(t, 0, 0.5, ease.out));
    S.camera.position.z -= t * 0.12;
    if (t < 0.5) S.shake(0.03 * (1 - t / 0.5));
    S.ui.flash(0, 0.3, '#fff');
    S.ui.seriesTitle({ at: 1.55, hold: to - 1.55, y: 0.2 });
  } };
}

// ================================================================== PART 1
const part1 = [
  introShot(3.0),

  // the client bursts in
  { set: 'office', from: 3.0, to: 5.35, run(S, t) {
    S.set.door(seg(t, 0, 0.14, ease.out) + wobble(t, 0.14, 22, 7) * 0.12);
    const c = S.chars.client; const k = seg(t, 0.05, 1.5, ease.out);
    c.place(lerp(2.75, 1.75, k), 0, lerp(-2.6, 2.3, k), lerp(0, -0.25, k)).expr('scared');
    c.set({ walk: 1 - seg(t, 1.3, 1.6), walkPhase: t * 17, aR: { sx: 2.6 + Math.sin(t * 19) * 0.3, sz: 0.6, el: 0.3 }, aL: { sx: 2.6 + Math.cos(t * 19) * 0.3, sz: 0.6, el: 0.3 }, lean: 0.15 * (1 - k), squash: 1 + wobble(t, 1.5, 20, 7) * 0.08 });
    S.camMix({ p: [0.6, 1.9, 5.2], l: [2.5, 1.8, -2], f: 40 }, { p: [1.2, 1.95, 6.2], l: [1.8, 1.8, 2.3], f: 34 }, seg(t, 0.3, 1.6));
    if (t < 0.5) S.shake(0.07 * (1 - t / 0.5));
  } },

  // "...forty-seven rolls of toilet paper!"
  { set: 'office', from: 5.35, to: 7.5, run(S, t) {
    S.set.door(1);
    const c = S.chars.client.place(1.75 + Math.sin(t * 40) * 0.012, 0, 2.3, -0.1).expr('scared');
    const shove = seg(t, 0.15, 0.4, ease.outBack);
    c.set({ aR: { sx: lerp(1.0, 1.75, shove), sz: 0.1, el: 0.35 }, aL: { sx: 2.5 + Math.sin(t * 22) * 0.25, sz: 0.7, el: 0.4 }, headTilt: Math.sin(t * 9) * 0.06, lean: 0.1, squash: 1 + Math.sin(t * 13) * 0.02 });
    S.camMix({ p: [2.0, 2.05, 8.0], l: [1.75, 1.75, 2.3], f: 30 }, { p: [1.95, 2.05, 7.2], l: [1.75, 1.8, 2.3], f: 30 }, seg(t, 0, 2.2, ease.out));
    S.ui.emote(c, 'sweat', 0, 0);
  } },

  // "Forty-seven... Monsters."
  { set: 'office', from: 7.5, to: 9.9, run(S, t, u, T) {
    const r = S.chars.rix.place(0, 0, 0, 0).expr('serious');
    const hit = seg(T, S.lineAt('monsters') + 1.1, S.lineAt('monsters') + 1.25, ease.out);
    r.expr('angry', hit * 0.8).set({ aR: ARM.hold, headPitch: 0.08 * hit, lookX: lerp(0.5, 0, seg(t, 0.5, 0.75)), headYaw: lerp(0.3, 0, seg(t, 0.5, 0.8)) });
    S.camMix({ p: [0, 2.12, 6.6], l: [0, 1.98, 0], f: 32 }, { p: [0, 2.1, 4.7], l: [0, 2.05, 0], f: 30 }, seg(t, 0, 2.4, ease.inOut) * 0.6 + hit * 0.4);
    S.ui.bars(hit);
    S.ui.stamp({ sub: CASE, text: 'THE MISSING\nTOILET PAPER', at: 9.0 - 0.0, hold: 1.2, y: 0.25, size: 104, out: 0.01 });
    S.ui.wipe(9.9);
  } },

  // the crime scene
  { set: 'bathroom', from: 9.9, to: 12.45, run(S, t) {
    S.ui.wipe(9.9); S.ui.caseTag(CASE, 10.2);
    const turn = seg(t, 1.05, 1.4, ease.outBack);   // turns to camera for "A professional job."
    const r = S.chars.rix.place(0.6, 0, -0.75, lerp(-2.2, -0.35, turn)).expr('serious');
    const inn = seg(t, 0.1, 0.55, ease.outBack) * (1 - turn);
    r.set({ lean: 0.28 * inn, aR: mixArm(ARM.hold, { sx: 1.45, sz: 0.0, el: 0.2 }, inn), lookY: -0.2 * inn, aL: ARM.hip, headTilt: 0.06 * turn });
    S.set.spinHolder(-Math.min(t, 2) * 5 + t * t);
    S.camMix({ p: [-1.1, 1.75, 4.6], l: [0.0, 1.5, -1.6], f: 36 }, { p: [-0.9, 1.75, 3.9], l: [0.05, 1.6, -1.6], f: 36 }, seg(t, 0, 2.5, ease.out));
  } },

  // interrogation
  { set: 'bathroom', from: 12.45, to: 14.65, run(S, t) {
    S.set.mood(1); S.ui.caseTag(CASE);
    const slam = seg(t, 0.12, 0.3, ease.in);
    const r = S.chars.rix.place(0.3, 0, 0.95, -PI / 2).expr('angry');
    r.set({ lean: 0.12 + slam * 0.16, aL: { sx: 1.45, sz: 0.1, el: 0.1 }, aR: ARM.hip, prop: true, headPitch: 0.1 });
    if (t > 0.3 && t < 0.6) S.shake(0.05 * (1 - (t - 0.3) / 0.3));
    S.set.duck.position.y = 0.98 + Math.max(0, wobble(t, 0.3, 24, 9)) * 0.08;
    S.camMix({ p: [-0.3, 1.6, 9.6], l: [-0.35, 1.4, 0.95], f: 32 }, { p: [-0.35, 1.6, 8.8], l: [-0.35, 1.4, 0.95], f: 32 }, seg(t, 0, 2.2, ease.out));
    S.ui.label({ text: 'SUSPECT #1', at: 12.6, hold: 1.9, y: 0.2, size: 96 });
  } },

  // the duck says nothing (squeak)
  { set: 'bathroom', from: 14.65, to: 15.65, run(S, t) {
    S.set.mood(1);
        const sq = 1 - pulse(t, 0.3, 0.5) * 0.3 + wobble(t, 0.5, 30, 8) * 0.12;
    S.set.duck.scale.set(0.9 / Math.sqrt(sq), 0.9 * sq, 0.9 / Math.sqrt(sq));
    S.camMix({ p: [2.9, 1.55, 1.2], l: [-1.0, 1.42, 0.95], f: 24 }, { p: [2.2, 1.52, 1.15], l: [-1.0, 1.42, 0.95], f: 24 }, seg(t, 0, 1, ease.out));
  } },

  // "He wants a lawyer."
  { set: 'bathroom', from: 15.65, to: 17.55, run(S, t) {
    S.set.mood(1); S.ui.caseTag(CASE);
    const turn = seg(t, 0.0, 0.3, ease.outBack);
    const r = S.chars.rix.place(0.3, 0, 0.95, lerp(-PI / 2, 0.15, turn)).expr('serious');
    r.set({ aR: ARM.hip, aL: ARM.rest, lean: lerp(0.3, 0, turn), headTilt: 0.05 });
    S.camMix({ p: [1.0, 1.95, 7.2], l: [0.25, 1.8, 0.95], f: 30 }, { p: [0.95, 1.95, 6.6], l: [0.25, 1.82, 0.95], f: 30 }, seg(t, 0, 1.9, ease.out));
  } },

  // "A paper trail."
  { set: 'bathroom', from: 17.55, to: 19.75, run(S, t, u, T) {
    S.ui.caseTag(CASE);
    const see = seg(t, 0.2, 0.32, ease.out), calm = seg(t, 0.75, 1.1);
    const r = S.chars.rix.place(-0.9, 0, 0.9, 0.5).expr('serious').expr('surprised', see * (1 - calm));
    r.set({ lookX: 0.6 * see, lookY: -0.5 * see, headYaw: 0.35 * see, headPitch: 0.2 * see, aR: mixArm(ARM.rest, ARM.low, calm), aL: mixArm(ARM.rest, { sx: 1.3, sz: 0.3, el: 0.1 }, calm), squash: 1 + wobble(t, 0.2, 22, 8) * 0.1, lean: 0.12 * calm });
    S.ui.emote(r, '!!', 17.75, 0.8, 1.15, 0.6);
    const a = { p: [-0.6, 2.0, 7.4], l: [-0.85, 1.8, 0.9], f: 32 }, b = { p: [-1.4, 3.2, 6.6], l: [0.7, 0.3, -0.3], f: 40 }, c = { p: [-0.6, 2.4, 6.2], l: [1.1, 2.5, -1.9], f: 36 };
    const k1 = seg(t, 0.75, 1.3), k2 = seg(t, 1.35, 2.1);
    if (k2 > 0) S.camMix(b, c, k2); else S.camMix(a, b, k1);
    S.ui.wipe(19.75, 0.36, -1);
  } },

  // following the trail across the lawn
  { set: 'backyard', from: 19.75, to: 22.3, run(S, t) {
    S.ui.wipe(19.75, 0.36, -1); S.ui.caseTag(CASE, 20);
    const x = lerp(-9.2, -5.9, t / 2.55);
    const r = S.chars.rix.place(x, 0, 4.1 + Math.sin(x * 1.1) * 0.15, PI / 2).expr('serious');
    r.set({ walk: 0.9, walkPhase: t * 9.5, lean: 0.36, aR: { sx: 0.95, sz: 0.15, el: 0.15, lock: true }, aL: { sx: -0.5, sz: 0.3, el: 0.4, lock: true }, lookY: -0.6, headPitch: 0.12 });
    S.cam([x + 1.3, 1.3, 13.2], [x + 0.75, 1.5, 4], 30);
  } },

  // he looks up...
  { set: 'backyard', from: 22.3, to: 23.9, run(S, t) {
    S.ui.caseTag(CASE);
    const up = seg(t, 0.15, 0.5, ease.out), pop = seg(t, 0.55, 0.68, ease.out);
    const r = S.chars.rix.place(-1.6, 0, 4.6, 2.9).expr('serious').expr('surprised', pop);
    r.set({ lean: lerp(0.36, -0.1, up), headPitch: lerp(0.15, -0.5, up), lookY: lerp(-0.5, 0.75, up), aR: mixArm(ARM.low, ARM.rest, up), squash: 1 + wobble(t, 0.55, 22, 7) * 0.1, hatLift: 0.16 * pop + Math.max(0, wobble(t, 0.55, 16, 5)) * 0.2 });
    S.ui.emote(r, '!!', 22.85, 0.9, -0.6, 0.7);
    S.camMix({ p: [-1.0, 0.8, -0.6], l: [-1.6, 1.8, 4.6], f: 36 }, { p: [-1.1, 0.9, 0.2], l: [-1.6, 1.9, 4.6], f: 34 }, seg(t, 0, 1.6, ease.out));
  } },

  // THE CASTLE
  { set: 'backyard', from: 23.9, to: 26.95, run(S, t) {
    const n = S.chars.neighbour.place(0, S.set.castle.topY, -1.8, 0).expr('happy');
    const flourish = seg(t, 0.9, 1.25, ease.outBack);
    n.set({ aR: { sx: lerp(1.2, 1.5, flourish), sz: 0.5, el: 0.2 }, aL: mixArm(ARM.hip, ARM.up, flourish), squash: 1 + wobble(t, 1.1, 18, 6) * 0.06, headPitch: -0.08, lookY: -0.3 });
    S.chars.rix.place(-1.6, 0, 4.6, 2.9).set({ headPitch: -0.5 });
    const k = seg(t, 0, 1.5, ease.inOut);
    S.camMix({ p: [-1.2, 0.6, 12.5], l: [0, 1.6, -1], f: 44 }, { p: [-0.7, 5.2, 9.0], l: [0, 6.9, -1.8], f: 40 }, k);
    if (k >= 1) S.camera.position.z -= (t - 1.5) * 0.25;
    S.ui.flash(23.9, 0.2);
    S.ui.label({ text: 'THE NEIGHBOUR', at: 25.3, hold: 1.5, y: 0.16, size: 84, bg: '#6a3aa6' });
  } },

  // "What do I do? You decide."  + THE VOTE
  { set: 'backyard', from: 26.95, to: 32.5, run(S, t, u, T) {
    S.chars.neighbour.place(0, S.set.castle.topY, -1.8, 0).expr('smug').set({ aR: { sx: 1.3, sz: 0.5, el: 0.2 }, aL: ARM.hip });
    const turn = seg(t, 0.0, 0.3, ease.outBack), pt = seg(T, S.lineAt('decide') + 0.95, S.lineAt('decide') + 1.15, ease.outBack);
    const r = S.chars.rix.place(-0.75, 0, 5.0, lerp(2.6, 0.1, turn)).expr('serious');
    r.set({ aR: ARM.hold, aL: mixArm(ARM.rest, { sx: 1.55, sz: -0.1, el: 0.05 }, pt), headTilt: 0.05, lean: -0.04 * pt });
    S.camMix({ p: [-0.2, 1.9, 13.2], l: [-0.6, 2.3, 5], f: 30 }, { p: [-0.3, 1.9, 12.4], l: [-0.65, 2.35, 5], f: 30 }, seg(t, 0, 3, ease.out));
    S.ui.vote({ at: 28.75, ...S.script.vote });
  } },
];

export default { cast: { client, neighbour }, videos: { part1, part2a: [introShot(2.0)], part2b: [introShot(2.0)] } };
