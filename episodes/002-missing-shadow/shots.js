// CASE #002 — THE MISSING SHADOW. Each shot: { set, from, to, run(S, t, u, T) }
//   t = seconds since the shot started, u = 0..1 through the shot, T = video time.
// Everything is a pure function of time (no state between frames).
import * as THREE from 'three';
import { clamp, lerp, ease, seg, pulse, wobble, box, canvasTex, mat } from '../../engine/core.js';
import { ARM, mixArm } from '../../engine/poses.js';
import { RIX } from '../../engine/character.js';
import { makeShade, mirror, castsShadow } from '../../engine/shadow.js';
import { coatRack } from '../../engine/props.js';
import { client, shade, bassist, lady } from './cast.js';

const PI = Math.PI;
const CASE = 'CASE #002';
const BEAT = 10.9;                      // rad/s of the music's pulse (104 bpm)
const HOOK = 'HIS SHADOW JUST\nWALKED OUT ON HIM';

// ------------------------------------------------------------------ one-time setup
function setup(S) {
  const x = (S.x = {});
  castsShadow(S.chars.client, false);                       // the whole case: this man has no shadow
  for (const n of ['shade', 'rixShade', 'bassist', 'lady']) makeShade(S, S.chars[n]).wall(S.sets.alley ? S.sets.alley.WALL_Z + 0.04 : 0);
  x.sax = S.chars.shade.torso.userData.sax;
  const of = S.sets.office;
  if (of) {
    // fourth wall with a rainy window (reverse shots), a coat rack, and the desk lamp turned into a searchlight
    const g = of.group;
    box(g, 14, 6, 0.2, mat(0x1d3a40, { roughness: 0.9 }), 0.65, 3, 8.4);
    const city = canvasTex(256, 320, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16224a'); gr.addColorStop(1, '#3a2a55'); c.fillStyle = gr; c.fillRect(0, 0, w, h); let s = 7; const q = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 60; i++) { c.fillStyle = ['rgba(255,200,120,.55)', 'rgba(255,80,150,.5)', 'rgba(90,200,255,.5)'][i % 3]; c.beginPath(); c.arc(q() * w, h * 0.35 + q() * h * 0.65, 4 + q() * 12, 0, 7); c.fill(); } c.strokeStyle = 'rgba(200,220,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 70; i++) { const px = q() * w, py = q() * h; c.beginPath(); c.moveTo(px, py); c.lineTo(px - 4, py + 26); c.stroke(); } });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.9), new THREE.MeshBasicMaterial({ map: city })); win.position.set(2.3, 2.55, 8.28); win.rotation.y = PI; g.add(win);
    for (let i = 0; i < 12; i++) box(g, 2.4, 0.035, 0.14, mat(0xcbbd98, { roughness: 0.6 }), 2.3, 1.2 + i * 0.245, 8.18).rotation.x = 0.5;
    for (const s of [-1, 1]) box(g, 0.1, 3.1, 0.12, mat(0x3a2416), 2.3 + s * 1.2, 2.55, 8.25);
    const glow = new THREE.PointLight(0x6f8cff, 6, 7, 1.6); glow.position.set(2.3, 2.6, 7.4); g.add(glow);
    x.rack = coatRack(); x.rack.position.set(3.95, 0, 3.75); g.add(x.rack);
    x.spot = new THREE.SpotLight(0xffe6b8, 0, 12, 0.42, 0.35, 1.2); x.spot.position.set(-1.0, 1.65, 1.3); x.spot.target.position.set(4.5, 1.55, 3.0); g.add(x.spot, x.spot.target);
    x.spot.castShadow = true; x.spot.shadow.mapSize.set(2048, 2048); x.spot.shadow.bias = -0.0008; x.spot.shadow.radius = 2;
    const r0 = of.reset.bind(of); of.reset = (t) => { r0(t); of.night(1); x.rack.visible = false; x.spot.intensity = 0; };
  }
  // the resignation letter
  const tex = canvasTex(512, 640, (c, w, h) => { c.fillStyle = '#efe6d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#17131a'; c.textAlign = 'center'; c.font = 'italic bold 150px Georgia'; c.fillText('I QUIT.', w / 2, 200);
    c.font = 'italic 44px Georgia'; ['34 years of following', 'you around.', 'You never go anywhere.'].forEach((l, i) => c.fillText(l, w / 2, 300 + i * 58)); c.font = 'italic bold 50px Georgia'; c.fillText('— Your Shadow', w / 2 + 40, 540); });
  x.letter = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.25), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.08 }));
  x.letter.castShadow = true; x.letter.visible = false; S.scene.add(x.letter);
}

// ------------------------------------------------------------------ shared beats
const noir = (S) => { S.look(0.9, [0.96, 1.0, 1.08]); S.vignette(1.1); S.x.letter.visible = false; for (const n of ['shade', 'rixShade']) S.chars[n].eyesOn(0); };

// the house band of THE UMBRA, grooving on the wall. `sax` = how much Walter's shadow is playing (0 = stopped)
function band(S, T, { sax = 1, front = 0, crowd = true } = {}) {
  const b = T * BEAT, sw = Math.sin(b / 2), bob = Math.abs(Math.sin(b / 2));
  const s = S.chars.shade.place(3.4, 0, 0, lerp(-PI / 2 + 0.12 * sw * sax, 0, front));
  S.x.sax.visible = true;
  s.set({ scale: 1.3, prop: false, lean: lerp(-0.2 - 0.1 * sw * sax, 0, front), squash: 1 + 0.03 * bob * sax, headPitch: -0.12 * sax, lid: 0.15, blink: false,
    aR: { sx: 1.05 + 0.08 * Math.sin(b * 2) * sax, sz: 0.1, el: 1.25, lock: true }, aL: { sx: 0.7, sz: 0.1, el: 1.55 + 0.1 * Math.sin(b * 2 + 1) * sax, lock: true }, walk: 0.25 * sax, walkPhase: b / 2 });
  S.chars.bassist.place(5.45, 0, 0, -PI / 2 + 0.25).set({ scale: 1.2, lean: 0.1 + 0.03 * sw, squash: 1 + 0.02 * bob, headPitch: 0.1 + 0.08 * Math.sin(b), aR: { sx: 1.0 + 0.25 * Math.sin(b * 2), sz: 0.2, el: 0.9, lock: true }, aL: { sx: 2.0, sz: 0.15, el: 1.3, lock: true } });
  if (!crowd) return;
  S.chars.lady.place(1.45 + 0.12 * sw, 0, 0, 0.5 * Math.sin(b / 4)).set({ scale: 1.12, tilt: 0.12 * sw, squash: 1 + 0.03 * bob, aR: { sx: 2.5 + 0.3 * sw, sz: 0.6, el: 0.5, lock: true }, aL: { sx: 1.0 - 0.3 * sw, sz: 0.7, el: 1.0, lock: true }, walk: 0.5, walkPhase: b / 2, headTilt: -0.15 * sw });
}

function introShot(from, to) {
  return { set: 'office', from, to, run(S, t) {
    noir(S);
    const r = S.chars.rix.place(0, 0, 0, 0).expr('serious');
    const snap = seg(t, 0.0, 0.22, ease.out), mag = seg(t, 0.5, 0.8, ease.out), brow = pulse(t, 0.8, 1.3);
    r.set({ headPitch: lerp(0.3, 0, snap) - brow * 0.04, lean: lerp(0.08, 0, snap) + 0.03 * mag, aR: mixArm({ sx: 0.5, sz: 0.3, el: 1.2 }, ARM.hold, mag), aL: mixArm(ARM.rest, ARM.hip, seg(t, 0.2, 0.55, ease.out)), headTilt: -0.06 * mag, lid: lerp(0.45, 0.32, brow), skeptic: 0.6 * mag, blink: t > 0.5 });
    S.camMix({ p: [0.25, 2.2, 4.6], l: [0, 2.08, 0], f: 30 }, { p: [(t - 0.7) * 0.15, 2.16, 6.9 - t * 0.22], l: [0, 1.93, 0], f: 34 }, seg(t, 0, 0.6, ease.out));
    S.focusOn(r, 1.3);
    S.exposure(1 + 1.6 * (1 - seg(t, 0, 0.3, ease.out)));                 // lightning through the blinds
    S.ui.hook({ text: HOOK, at: 0, hold: to - 0.05, y: 0.19 });
  } };
}

// ================================================================== PART 1
const part1 = [
  // COLD OPEN: the crime itself — a man walks on, his shadow walks off
  { set: 'alley', from: 0, to: 1.45, run(S, t) {
    noir(S); S.set.neon(0); S.set.stage(0);
    const stop = seg(t, 0.3, 0.6, ease.out), turn = seg(t, 0.55, 0.9, ease.inOut);
    const c = S.chars.client.place(lerp(-5.0, -3.9, seg(t, 0, 0.6, ease.out)), 0, 0.9, lerp(PI / 2, -0.75, turn)).expr('surprised', turn);
    c.set({ walk: 1 - stop, walkPhase: t * 9, aL: mixArm(ARM.rest, { sx: 1.3, sz: 0.5, el: 0.3 }, turn), headYaw: -0.3 * turn, squash: 1 + wobble(t, 0.85, 18, 7) * 0.04 });
    const sx = lerp(-4.7, -7.0, t / 1.45), tip = pulse(t, 0.25, 0.75);
    S.x.sax.visible = false;
    S.chars.shade.place(sx, 0, 0, -PI / 2).set({ scale: 1.3, walk: 1, walkPhase: t * 10.5, lean: -0.08, hatLift: 0.25 * tip, aL: mixArm(ARM.rest, { sx: 2.4, sz: 0.2, el: 1.6 }, tip), blink: false, lid: 0.1 });
    S.camMix({ p: [-4.3, 1.7, 12.0], l: [-4.6, 2.3, -2], f: 34 }, { p: [-4.6, 1.8, 12.6], l: [-4.9, 2.35, -2], f: 34 }, seg(t, 0, 1.45, ease.out));
    S.focus(12.5, 0.5);
    S.ui.hook({ text: HOOK, at: 0, hold: 3.1, y: 0.19 });
  } },
  introShot(1.45, 3.15),

  // the client is already in the doorway. Nobody runs in this town.
  { set: 'office', from: 3.15, to: 4.2, run(S, t) {
    noir(S); S.set.door(1);
    const c = S.chars.client.place(2.75, 0, -1.85, -0.2).expr('sad');
    c.set({ headPitch: 0.06, squash: 1 - pulse(t, 0.0, 0.5) * 0.015 });
    S.camMix({ p: [1.1, 1.8, 4.9], l: [2.65, 1.8, -1.85], f: 31 }, { p: [1.2, 1.8, 4.3], l: [2.68, 1.82, -1.85], f: 31 }, seg(t, 0, 1.05, ease.out));
    S.focusOn(c, 1.2);
    S.exposure(1 + 1.2 * pulse(t, 0.02, 0.2));
    S.ui.card({ text: 'WALTER DIMM', sub: 'ACCOUNTANT', at: 3.3, hold: 2.2, y: 0.27, color: '#6fd3ff' });
  } },
  // "My shadow left me."
  { set: 'office', from: 4.2, to: 5.65, run(S, t, u, T) {
    noir(S); S.set.door(1);
    const down = seg(T, S.lineAt('left') + 1.6, S.lineAt('left') + 1.95);
    const c = S.chars.client.place(1.75, 0, 2.3, -0.1).expr('sad');
    c.set({ lookY: -0.6 * down, lookX: 0.5 * down, headPitch: 0.16 * down, headYaw: 0.25 * down, headTilt: 0.05 });
    S.camMix({ p: [1.5, 2.0, 7.0], l: [1.75, 1.9, 2.3], f: 30 }, { p: [1.62, 2.0, 6.3], l: [1.75, 1.92, 2.3], f: 29 }, seg(t, 0, 1.45, ease.out));
    S.focusOn(c, 1.4);
    S.ui.card({ text: 'WALTER DIMM', sub: 'ACCOUNTANT', at: 3.3, hold: 2.2, y: 0.27, color: '#6fd3ff' });
  } },
  // "Prove it."  (he reaches for the lamp)
  { set: 'office', from: 5.65, to: 6.5, run(S, t) {
    noir(S);
    const reach = seg(t, 0.4, 0.72, ease.inOut);
    const r = S.chars.rix.place(0, 0, 0, 0).expr('serious');
    r.set({ skeptic: 0.8, headTilt: 0.06, aR: mixArm(ARM.hold, { sx: 1.25, sz: 0.95, el: 0.1 }, reach), aL: ARM.rest, twist: 0.12 * reach, lean: 0.06 * reach });
    S.camMix({ p: [-0.5, 2.12, 5.9], l: [0, 2.0, 0], f: 30 }, { p: [-0.35, 2.1, 5.5], l: [0, 2.0, 0], f: 30 }, seg(t, 0, 0.85, ease.out));
    S.focusOn(r, 1.4);
    if (t > 0.74) { S.x.spot.intensity = 36; }
  } },
  // the lamp test: the coat rack has a shadow. Walter does not.
  { set: 'office', from: 6.5, to: 7.95, run(S, t) {
    noir(S); S.x.rack.visible = true; S.x.spot.intensity = 36; S.set.lampLight.intensity = 2;
    const wave = seg(t, 0.35, 0.6, ease.out) * (1 - seg(t, 1.1, 1.35)), back = seg(t, 0.75, 1.05);
    const c = S.chars.client.place(3.45, 0, 2.65, -PI / 2 + 0.25).expr('sad');
    c.set({ lid: 0.5, squint: 0.4, aL: mixArm(ARM.rest, { sx: 2.5 + Math.sin(t * 13) * 0.3, sz: 0.5, el: 0.3, lock: true }, wave), headYaw: -1.1 * back, lookX: -0.5 * back });
    S.camMix({ p: [-2.6, 1.8, 3.3], l: [4.5, 1.85, 3.05], f: 50 }, { p: [-2.2, 1.8, 3.25], l: [4.5, 1.87, 3.05], f: 48 }, seg(t, 0, 1.45, ease.out));
    S.focus(6.0, 0.5);
    if (t < 0.3) S.shake(0.03 * (1 - t / 0.3));
    S.ui.label({ text: 'SHADOW: NONE', at: 6.85, hold: 1.05, x: 0.5, y: 0.2, size: 92 });
  } },
  // "When did you last see it?"
  { set: 'office', from: 7.95, to: 9.5, run(S, t) {
    noir(S);
    const r = S.chars.rix.place(0, 0, 0, 0.12).expr('serious');
    const inn = seg(t, 0.0, 0.4, ease.out);
    r.set({ lean: 0.1 * inn, aL: mixArm(ARM.rest, ARM.chin, inn), aR: ARM.hold, headTilt: 0.07 * inn, skeptic: 0.5, lookX: 0.25 });
    S.camMix({ p: [1.0, 2.08, 6.3], l: [0, 1.96, 0], f: 31 }, { p: [0.8, 2.06, 5.7], l: [0, 1.98, 0], f: 30 }, seg(t, 0, 1.55, ease.out));
    S.focusOn(r, 1.4);
  } },
  // "Tuesday. It was right behind me."   (reverse angle: the window, the rain, and nothing behind him)
  { set: 'office', from: 9.5, to: 12.0, run(S, t, u, T) {
    noir(S);
    const L = S.lineAt('tuesday'), back = seg(T, L + 1.5, L + 1.85, ease.inOut) * (1 - seg(T, L + 2.25, L + 2.45));
    const c = S.chars.client.place(2.2, 0, 3.6, -2.65).expr('sad');
    c.set({ headYaw: 1.25 * back, lookX: 0.6 * back, aL: mixArm(ARM.rest, { sx: -0.5, sz: 0.5, el: 0.3 }, back), headPitch: 0.04, squash: 1 - 0.02 * seg(T, L + 2.3, L + 2.5) });
    S.camMix({ p: [-0.75, 2.1, -1.75], l: [2.2, 1.95, 3.6], f: 31 }, { p: [-0.55, 2.08, -1.45], l: [2.2, 1.95, 3.6], f: 30 }, seg(t, 0, 2.5, ease.out));
    S.focusOn(c, 1.5);
  } },
  // "They always are."
  { set: 'office', from: 12.0, to: 13.95, run(S, t, u, T) {
    noir(S);
    const r = S.chars.rix.place(0, 0, 0, 0).expr('serious');
    r.set({ lid: 0.5, aR: ARM.hold, headPitch: 0.05, skeptic: 0.3 * pulse(t, 0.3, 1.2) });
    S.camMix({ p: [0.35, 2.14, 5.6], l: [0, 2.02, 0], f: 28 }, { p: [0.1, 2.14, 4.7], l: [0, 2.04, 0], f: 28 }, seg(t, 0, 1.3, ease.out));
    S.focusOn(r, 1.6);
    S.ui.bars(seg(t, 0, 0.25) * (1 - seg(T, 13.15, 13.25)));
    S.ui.stamp({ sub: CASE, text: 'THE MISSING\nSHADOW', at: 13.2, hold: 0.75, y: 0.25, size: 108, out: 0.01 });
    S.ui.dip(13.95, 0.36, '#000');
  } },

  // downtown. Rix has a shadow on the wall. Walter doesn't.
  { set: 'alley', from: 13.95, to: 17.3, run(S, t, u, T) {
    noir(S); S.set.neon(0); S.set.stage(0);
    S.ui.dip(13.95, 0.36, '#000'); S.ui.caseTag(CASE, 14.15);
    const x = lerp(-5.5, -2.9, t / 3.35), L = S.lineAt('dark'), point = seg(T, L + 1.75, L + 2.05, ease.out);
    const r = S.chars.rix.place(x, 0, 0.9, PI / 2).expr('serious');
    r.set({ walk: 0.8, walkPhase: t * 7.6, lean: 0.1, aR: mixArm({ sx: 1.0, sz: 0.15, el: 0.4, lock: true }, { sx: 1.5, sz: 0.05, el: 0.05, lock: true }, point), aL: { sx: 0.1, sz: 0.2, el: 0.3 }, headYaw: -0.35 * (1 - point), lookX: -0.4 * (1 - point) });
    mirror(r, S.chars.rixShade, { dx: 0.95, scale: 1.3 });
    const c = S.chars.client.place(x - 1.4, 0, 1.35, PI / 2).expr('sad');
    c.set({ walk: 0.7, walkPhase: t * 7.6 + 1.3, lean: 0.12, headPitch: 0.12, lookY: -0.3 });
    S.cam([x + 0.1, 1.3, 13.6], [x - 0.1, 2.3, 0], 37);
    S.focus(12.8, 0.6);
    S.ui.card({ text: 'DOWNTOWN', sub: '11:47 PM', at: 14.15, hold: 1.7 });
  } },

  // a saxophone. A neon sign. A wall full of shadows with nobody attached.
  { set: 'alley', from: 17.3, to: 19.3, run(S, t, u, T) {
    noir(S); S.ui.caseTag(CASE);
    const on = t < 0.25 ? 0 : t < 0.33 ? 0.8 : t < 0.42 ? 0.1 : t < 0.52 ? 0.9 : t < 0.58 ? 0.3 : 1;
    S.set.neon(on); S.set.stage(seg(t, 0.55, 1.0, ease.out));
    band(S, T);
    const look = seg(t, 0.1, 0.5, ease.out);
    S.chars.rix.place(0.95, 0, 3.6, PI - 0.3).expr('serious').set({ headPitch: -0.2 * look, aR: ARM.hold });
    S.chars.client.place(5.3, 0, 3.8, PI + 0.3).expr('surprised', seg(t, 1.0, 1.3)).set({ headPitch: -0.22 * look });
    S.camMix({ p: [3.1, 1.8, 13.4], l: [3.1, 2.6, -2], f: 37 }, { p: [3.1, 2.0, 12.4], l: [3.1, 3.3, -2], f: 37 }, seg(t, 0.2, 1.9, ease.inOut));
    S.focus(14.5, 0.4);
    S.ui.card({ text: 'THE UMBRA', sub: 'A BAR FOR SHADOWS', at: 18.2, hold: 2.0, y: 0.1, color: '#ff5fa8' });
  } },
  // "That's him!"
  { set: 'alley', from: 19.3, to: 20.45, run(S, t) {
    noir(S); S.ui.caseTag(CASE);
    const pt = seg(t, 0.0, 0.22, ease.out);
    const c = S.chars.client.place(3.9, 0, 2.5, PI - 0.95).expr('surprised');
    S.chars.rix.place(1.9, 0, 2.0, PI - 0.6).expr('serious').set({ aR: ARM.hold, headPitch: -0.15 });
    c.set({ headYaw: 0.5 * (1 - seg(t, 0.5, 0.75)), aR: mixArm(ARM.rest, { sx: 1.6, sz: 0.5, el: 0.0, lock: true }, pt), lean: 0.1 * pt, squash: 1 + wobble(t, 0.2, 18, 7) * 0.04, lookY: 0.2 });
    S.camMix({ p: [10.6, 2.0, 0.1], l: [3.9, 2.0, 2.5], f: 30 }, { p: [10.0, 2.0, 0.2], l: [3.9, 2.02, 2.5], f: 30 }, seg(t, 0, 1.15, ease.out));
    S.focusOn(c, 1.4);
    S.ui.card({ text: 'THE UMBRA', sub: 'A BAR FOR SHADOWS', at: 18.2, hold: 2.0, y: 0.1, color: '#ff5fa8' });
  } },
  // "He plays saxophone?"  ...the shadow notices, stops, and sends a letter
  { set: 'alley', from: 20.45, to: 22.25, run(S, t, u, T) {
    noir(S); S.ui.caseTag(CASE);
    const stop = seg(t, 0.95, 1.15), fl = seg(t, 1.3, 1.45, ease.out), fly = seg(t, 1.42, 1.8, ease.in);
    band(S, T, { sax: 1 - stop, front: stop });
    S.chars.shade.set({ aL: mixArm({ sx: 0.7, sz: 0.1, el: 1.55 }, { sx: 1.4, sz: 0.9, el: 0.1 }, fl), lid: lerp(0.15, 0.45, stop), headTilt: 0.1 * stop });
    S.chars.shade.eyesOn(seg(t, 1.05, 1.2));
    S.camMix({ p: [3.2, 2.1, 10.6], l: [3.6, 2.3, -2], f: 30 }, { p: [3.4, 2.2, 9.4], l: [3.6, 2.35, -2], f: 30 }, seg(t, 0, 1.8, ease.out));
    S.focus(lerp(12.4, 11.4, u), 0.5);
    if (fly > 0) { const l = S.x.letter; l.visible = true; l.position.set(lerp(4.3, 3.22, fly), lerp(2.6, 2.32, fly), lerp(-1.85, 8.0, fly)); l.rotation.set(0.3 * (1 - fly), 0, (1 - fly) * 5); l.scale.setScalar(lerp(0.25, 1, fly)); }
    S.ui.label({ text: 'WALTER\'S SHADOW', at: 20.7, hold: 1.0, x: 0.5, y: 0.2, size: 70, bg: '#0b0a0e', color: '#f1c45a' });
    S.ui.dip(22.25, 0.3, '#efe6d0');
  } },
  // "It says: I quit."
  { set: 'alley', from: 22.25, to: 23.45, run(S, t) {
    noir(S); S.ui.dip(22.25, 0.3, '#efe6d0'); S.ui.captionY = 0.905;
    const r = S.chars.rix.place(2.3, 0, 2.0, 0).expr('serious');
    r.set({ prop: false, lookY: -0.75, lookX: Math.sin(t * 5) * 0.35, headPitch: 0.1, lid: 0.45, aR: { sx: 1.15, sz: 0.5, el: 0.35, lock: true }, aL: { sx: 1.15, sz: 0.5, el: 0.35, lock: true } });
    const l = S.x.letter; l.visible = true; l.scale.setScalar(1); l.position.set(2.3, 1.27 + wobble(t, 0, 16, 6) * 0.04, 2.72); l.rotation.set(-0.12, 0, 0.02);
    band(S, S.t);
    S.camMix({ p: [2.35, 1.7, 7.0], l: [2.3, 1.62, 2.7], f: 30 }, { p: [2.3, 1.7, 6.5], l: [2.3, 1.62, 2.7], f: 30 }, seg(t, 0, 1.2, ease.out));
    S.focus(4.0, 0.9);
  } },
  // "You never go anywhere."
  { set: 'alley', from: 23.45, to: 24.9, run(S, t, u, T) {
    noir(S); S.ui.caseTag(CASE);
    band(S, T);
    const r = S.chars.rix.place(2.2, 0, 2.0, PI / 2 - 0.35).expr('serious');
    r.set({ aR: ARM.hold, aL: ARM.rest, headTilt: 0.06, skeptic: 0.4, lid: 0.45 });
    const sink = seg(t, 0.5, 1.2);
    S.chars.client.place(3.95, 0, 2.0, -PI / 2 + 0.35).expr('sad').set({ squash: 1 - 0.04 * sink, headPitch: 0.2 * sink, lookY: -0.4 * sink });
    S.camMix({ p: [3.1, 1.75, 13.6], l: [3.08, 2.0, 1.5], f: 33 }, { p: [3.1, 1.75, 12.8], l: [3.08, 2.02, 1.5], f: 33 }, seg(t, 0, 1.45, ease.out));
    S.focus(11.2, 0.6);
  } },
  // "I go places! I go to work."
  { set: 'alley', from: 24.9, to: 27.1, run(S, t, u, T) {
    noir(S); S.ui.caseTag(CASE);
    band(S, T);
    const L = S.lineAt('work'), drop = seg(T, L + 0.85, L + 1.15);
    const c = S.chars.client.place(3.95, 0, 2.0, 0.3).expr('angry', (1 - drop) * 0.6).expr('sad', drop);
    c.set({ aL: mixArm({ sx: 2.2, sz: 0.3, el: 0.9, lock: true }, ARM.rest, drop), lean: lerp(-0.05, 0.1, drop), squash: 1 - 0.05 * drop, headPitch: 0.14 * drop, lookY: -0.3 * drop, headTilt: 0.06 * drop });
    S.camMix({ p: [5.7, 1.95, 9.4], l: [3.95, 1.95, 2.0], f: 30 }, { p: [5.5, 1.95, 8.7], l: [3.95, 1.95, 2.0], f: 30 }, seg(t, 0, 2.2, ease.out));
    S.focusOn(c, 1.4);
  } },

  // THE VOTE ... and then Rix's own shadow hears the music
  { set: 'alley', from: 27.1, to: 35.8, run(S, t, u, T) {
    noir(S);
    const L = S.lineAt('choice'), G = 31.15, W0 = 32.35, N = S.lineAt('notyou');
    const r = S.chars.rix.place(2.6, 0, 1.2, 0).expr('serious');
    const optA = pulse(T, L, L + 0.9), optB = pulse(T, L + 1.2, L + 2.0);
    const notice = seg(T, G + 0.55, G + 0.8), walk = clamp((T - W0) / 2.1), sxPos = lerp(0.75, 5.6, ease.inOut(walk));
    const follow = seg(T, W0 + 0.5, W0 + 1.5, ease.inOut), backToCam = seg(T, N + 1.0, N + 1.25);
    r.set({ aR: ARM.hold, aL: mixArm(ARM.rest, { sx: 1.1, sz: 0.5, el: 0.9 }, optB), headTilt: -0.05 * optA + 0.05 * optB, skeptic: 0.4,
      lookX: lerp(-0.75 * notice, 0.8, follow) * (1 - backToCam), headYaw: lerp(-0.25 * notice, 0.75, follow) * (1 - backToCam), lid: lerp(0.42, 0.56, backToCam) });
    const sh = S.chars.rixShade;
    if (T < G) mirror(r, sh, { dx: -1.85, scale: 1.15 });
    else {
      const b = T * BEAT, groove = seg(T, G, G + 0.3) * (1 - seg(T, W0 - 0.15, W0 + 0.1)), prof = seg(T, W0 - 0.2, W0 + 0.15, ease.inOut), tip = pulse(T, W0 + 1.1, W0 + 1.8);
      sh.place(sxPos, 0, 0, prof * PI / 2).expr('serious');
      sh.set({ scale: 1.15, squash: 1 + 0.05 * Math.abs(Math.sin(b / 2)) * groove, tilt: 0.1 * Math.sin(b / 2) * groove, headTilt: 0.12 * Math.sin(b / 2) * groove,
        aR: mixArm(ARM.hold, { sx: 0.5, sz: 0.2, el: 0.6 }, prof), aL: mixArm(mixArm(ARM.rest, { sx: 1.0 + 0.3 * Math.sin(b), sz: 0.75, el: 1.3, lock: true }, groove), { sx: 2.4, sz: 0.2, el: 1.6, lock: true }, tip),
        hatLift: 0.22 * tip, walk: prof * (walk < 1 ? 1 : 0), walkPhase: (T - W0) * 8.5, lean: 0.08 * prof, blink: false });
    }
    band(S, T, { crowd: false });
    S.cam([2.25 + (T - 27.1) * 0.02, 1.5, 14.2 - (T - 27.1) * 0.05], [2.25, 0.75, 1.2], 30);
    S.focus(13.0, 0.4);
    S.ui.vote({ atA: L, atB: L + 1.24, atCta: L + 2.35, a: S.script.vote.a, b: S.script.vote.b });
  } },
];

export default { cast: { client, shade, rixShade: RIX, bassist, lady }, setup, videos: { part1 } };
