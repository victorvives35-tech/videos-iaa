// SECTION 3 (first half) · beats 3.1 – 3.4 — “Your Pets Go First”: the dog's transcript, head of security, the cat update, the performance review
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow, V3, W, H } from '../../engine/core.js';
import { FONT } from '../../engine/overlay.js';
import { at, bs, section } from '../../engine/timeline2.js';
import { cast, extra } from '../../engine/cast.js';
import { Dog, Cat, bone } from '../../engine/animals.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as props from '../../engine/props.js';
import * as K from '../../engine/petkit.js';
import * as city from '../../engine/city.js';
import * as N from '../../engine/nature.js';
import { puff } from '../../engine/fx.js';

const START = section(3).sting.end, END_T = bs('3.5') - 0.3, PI = Math.PI;

// ───────────────────────── shared helpers ─────────────────────────
/** sofa-local → world (rooms.livingRoom puts the sofa at (-1.2, 0, -0.45), turned 0.4 rad). Everything around the sofa is staged in this frame. */
const SY = 0.4, SC = Math.cos(SY), SS = Math.sin(SY);
const SL = (x, y, z) => [-1.2 + x * SC + z * SS, y, -0.45 - x * SS + z * SC];
const camSL = (S, p, q, fov) => S.stage.cam(SL(...p), SL(...q), fov);
const put = (r, x, y, z, yaw = 0) => { const w = SL(x, y, z); r.p.x = w[0]; r.p.y = w[1]; r.p.z = w[2]; r.p.yaw = SY + yaw; };
const seat = (h, x = 0) => rooms.sitAt(h, { pos: SL(x, 0.44, 0.16), yaw: SY });
const top = (r, dy = 0.27) => r.headWorld(0, dy, 0);
const F = (px, w = 900) => `${w} ${px}px ${FONT}`;
const txt = (c, s, x, y, px, col, al = 'left', w = 900) => { c.font = F(px, w); c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const PH = [0.4, PI, 0];

function living(S, o = {}) {
  const R = { set: rooms.livingRoom(S, { time: 'day', pizza: 0 }), mango: cast('mango'), dog: new Dog({ parent: S.scene }) };
  R.set.table.visible = false; S.scene.add(R.mango.root);
  if (o.corn !== false) { R.corn = props.popcorn(); R.mango.attach(R.corn, 'body', { pos: [-0.02, 0.05, 0.37], scale: 1.25 }); }
  if (o.phone !== false) { R.ph = props.phone(); R.mango.attach(R.ph.root, 'handR', { pos: [0, 0.12, 0.05], rot: PH, scale: 1.25 }); }
  return R;
}
/** big phone for inserts: a real slab with a crisp screen. draw(fn, t) */
function bigPhone(S, pos, rot = [0, 0, 0], w = 0.62, h = 1.1) {
  const g = group({ parent: S.scene, pos, rot });
  mesh(geo.rbox(w + 0.07, h + 0.09, 0.05, 0.05), toon(0x2a2438, { spec: 0.4 }), { parent: g, pos: [0, 0, -0.03] });
  const tex = canvasTex(540, Math.round(540 * h / w), null, { dynamic: true });
  mesh(geo.plane(w, h), toon(0xffffff, { map: tex.tex, flat: 1, rim: 0 }), { parent: g, cast: false });
  glow(0x63f5e1, 2.2, 0.25, { parent: g, pos: [0, 0, -0.1] });
  return { root: g, draw: (fn) => tex.redraw((c, a, b) => { c.clearRect(0, 0, a, b); fn(c, a, b); }) };
}

// ───────────────────────── 3.1 ─────────────────────────
const T31a = START, T31b = at('3.1', 'The first thing') - 0.12, T31c = at('3.1', 'He has') - 0.12, T31d = at('3.1', 'Day one') - 0.12, T31e = at('3.1', 'Hey') - 0.32,
  T31f = at('3.1', 'Ball') - 0.14, T31g = at('3.1', 'I love') - 0.14, T31h = at('3.1', 'The word') - 0.12, T31i = at('3.1', 'thousand', 1, 'e') + 0.05, T32a = bs('3.2') - 0.15;
const A1 = { skid: 0.85, stop: 1.15 };
const B1 = { learn: at('3.1', 'learn') - T31b, dog: at('3.1', 'dog') - T31b, say: at('3.1', 'say') - T31b };
const D1 = { listen: at('3.1', 'the entire') - T31d, tr: at('3.1', 'transcript') - T31d };
const E1 = { h1: at('3.1', 'Hey') - T31e, h2: at('3.1', 'Hey', 2) - T31e, food: at('3.1', 'Food') - T31e };
const F1 = { ball: at('3.1', 'Ball') - T31f, who: at('3.1', "Who's") - T31f };
const G1 = { l1: at('3.1', 'I love') - T31g, l2: at('3.1', 'I love', 2) - T31g, food: at('3.1', 'Is that food') - T31g };
const H1 = { hey: at('3.1', 'hey', 3) - T31h, four: at('3.1', 'four') - T31h };
const I1 = { hey: at('3.1', 'times', 1, 'e') - T31i + 0.12 };

/** what Mango was hoping for: Biscuit, by the fire, in a smoking jacket */
function drawWiseDog(c, w, h) {
  const s = w / 600; c.save(); c.beginPath(); c.roundRect(0, 0, w, h, 26); c.clip(); c.scale(s, s); const Hh = h / s;
  const el = (x, y, a, b, col, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
  c.fillStyle = '#5a2f2a'; c.fillRect(0, 0, 600, Hh); c.fillStyle = '#6d3a31'; for (let i = 0; i < 6; i++) c.fillRect(i * 110, 0, 54, Hh);
  c.fillStyle = '#caa27a'; c.fillRect(20, 120, 210, Hh); c.fillRect(4, 100, 242, 32); c.fillStyle = '#2a1414'; c.beginPath(); c.roundRect(58, 180, 134, 300, [66, 66, 0, 0]); c.fill();
  for (const [x, a, b, col] of [[125, 48, 92, '#ff7a2f'], [105, 28, 60, '#ffb03a'], [140, 26, 58, '#ffd866']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - a, Hh); c.quadraticCurveTo(x - a, Hh - b * 0.8, x, Hh - b * 1.6); c.quadraticCurveTo(x + a, Hh - b * 0.8, x + a, Hh); c.fill(); }
  c.fillStyle = '#2f6b52'; c.beginPath(); c.roundRect(270, 60, 270, Hh, 60); c.fill(); c.fillStyle = '#3d8567'; c.beginPath(); c.roundRect(296, 90, 218, Hh, 44); c.fill();
  el(405, 372, 104, 130, '#8d1f3c'); c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(376, 268); c.lineTo(436, 268); c.lineTo(406, 352); c.fill();
  c.strokeStyle = '#e8b64a'; c.lineWidth = 11; c.beginPath(); c.moveTo(366, 262); c.quadraticCurveTo(378, 330, 406, 366); c.quadraticCurveTo(434, 330, 446, 262); c.stroke();
  el(320, 212, 26, 62, '#c9843e', 0.25); el(492, 212, 26, 62, '#c9843e', -0.25); el(406, 195, 92, 82, '#fbe6c0'); el(446, 176, 40, 48, '#c9843e');
  for (const x of [372, 440]) { el(x, 184, 27, 30, '#fff'); el(x - 2, 190, 14, 17, '#2a1c20'); el(x - 7, 183, 5, 6, '#fff'); c.fillStyle = x < 400 ? '#fbe6c0' : '#c9843e'; c.fillRect(x - 30, 150, 60, 24); c.strokeStyle = '#5b3416'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 20, 148); c.lineTo(x + 20, 142); c.stroke(); }
  el(406, 236, 38, 24, '#fffaf0'); el(406, 220, 18, 13, '#35262a'); c.strokeStyle = '#35262a'; c.lineWidth = 5; c.beginPath(); c.arc(406, 238, 14, 0.4, 2.4); c.stroke();
  c.strokeStyle = '#ffd166'; c.lineWidth = 6; c.beginPath(); c.arc(440, 188, 33, 0, 7); c.stroke(); c.beginPath(); c.moveTo(470, 200); c.quadraticCurveTo(500, 270, 462, 320); c.stroke();
  el(300, 372, 26, 20, '#fffaf0'); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(268, 322, 58, 40, [4, 4, 20, 20]); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(264, 340, 12, 0, 7); c.stroke();
  c.fillStyle = '#fff6e6'; c.beginPath(); c.roundRect(26, 24, 246, 78, 34); c.fill(); c.beginPath(); c.moveTo(230, 92); c.lineTo(316, 128); c.lineTo(262, 76); c.fill(); txt(c, '“to be, or not…”', 149, 64, 29, '#5a2f2a', 'center');
  c.restore();
}
/** the zoomies: a closed lap of the room, u = 0..1 */
const LAP = [[0.55, 0, 0.75], [0.35, 0, 0.1], SL(0.72, 0.46, 0.2), SL(0.02, 0.92, 0.42), SL(-0.72, 0.46, 0.25), [-2.25, 0, -0.15], [-3.15, 0, -0.75], [-3.2, 0, -1.45], [-2.35, 0, -1.55], [-2.2, 0, -0.5], [-1.9, 0, 0.75], [-0.7, 0, 1.5]];
function lap(u) {
  const n = LAP.length, f = ((u % 1) + 1) % 1 * n, i = Math.floor(f), k = f - i, P = [-1, 0, 1, 2].map((d) => LAP[(i + d + n) % n]);
  return [0, 1, 2].map((a) => 0.5 * (2 * P[1][a] + (P[2][a] - P[0][a]) * k + (2 * P[0][a] - 5 * P[1][a] + 4 * P[2][a] - P[3][a]) * k * k + (3 * P[1][a] - P[0][a] - 3 * P[2][a] + P[3][a]) * k * k * k));
}
/** dog hair and popcorn all over him */
function mess(R) {
  const hd = group(), bd = group(), cols = [0xfbe6c0, 0xc9843e, 0xe9c58c], corn = toon(0xfff3c4), mats = cols.map((c) => toon(c));
  for (let i = 0; i < 34; i++) {
    const a = (hash(i) - 0.5) * 2.4, b = lerp(-0.7, 1.25, hash(i + 50)), face = Math.abs(a) < 0.85 && b > -0.35 && b < 0.6; if (face) continue;
    mesh(geo.capsule(0.006, 0.055, 3, 6), mats[i % 3], { parent: hd, pos: [Math.sin(a) * Math.cos(b) * 0.41, Math.sin(b) * 0.37, Math.cos(a) * Math.cos(b) * 0.385], rot: [hash(i + 9) * 3, 0, hash(i + 3) * 3], cast: false });
  }
  for (let i = 0; i < 16; i++) mesh(geo.capsule(0.006, 0.055, 3, 6), mats[i % 3], { parent: bd, pos: [(hash(i + 20) - 0.5) * 0.42, 0.04 + hash(i + 30) * 0.24, 0.285 + 0.02 * hash(i)], rot: [0, 0, hash(i + 40) * 3], cast: false });
  for (const [x, y, z] of [[0.12, 0.37, 0.05], [-0.18, 0.335, 0.1], [0.3, 0.24, 0.08]]) mesh(geo.sphere(0.04, 10, 8), corn, { parent: hd, pos: [x, y, z] });
  R.mango.attach(hd, 'head', {}); R.mango.attach(bd, 'body', {});
  for (let i = 0; i < 22; i++) { const sofa = i < 9, x = (hash(i + 70) - 0.5) * (sofa ? 1.5 : 2.6), p = SL(x, sofa ? 0.47 : 0.03, sofa ? 0.3 + hash(i + 5) * 0.08 : 0.65 + hash(i + 80) * 0.7); if (sofa && Math.abs(x) < 0.32) continue; mesh(geo.sphere(0.036, 10, 8), corn, { pos: p, parent: R.set.room.root }); }
}
const TL = ['hey.', 'hey!', 'food?', 'hey.', 'ball!', 'hey hey hey.', 'hey.', "who's that?", 'hey!', 'i love you.', 'hey.', 'hey.', 'food?', 'hey hey.', 'hey!'];
const FEED = Array.from({ length: 90 }, (_, i) => TL[i % TL.length]);

const s31 = [
  { id: '3.1a', start: T31a, build(S) { const R = living(S); R.puff = puff({ parent: S.scene, pos: SL(1.1, 0.08, 0.95), r: 0.35, color: 0xf3dcc0, dur: 0.7 }); return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); camSL(S, [0.85 - 0.15 * push, 1.45, 5.0 - 0.45 * push], [0.45, 0.82, 0], 32);
      const m = R.mango, d = R.dog; m.reset(t).idle(t); seat(m); m.p.y += 0.2 * (1 - tw(t, 0, 0.3, 0, 1, ease.outBounce)); m.p.squash -= 0.06 * bump(t, 0.16, 0.3);
      m.mood([[0, 'happy'], [0.75, 'surprise'], [1.2, 'happy']], t); m.pose([[0, 'holdR']], t); m.p.handL = [0.2, 0.12, 0.42];
      const run = tw(t, 0.05, A1.stop, 0, 1, ease.out), x = lerp(3.4, 0.98, run);
      m.lookAt(SL(x, 0.7, 0.8), 0.9); m.apply();
      d.reset(t).idle(t); d.express('excited'); put(d, x, 0, 0.8, -PI / 2 + tw(t, 0.8, 1.2, 0, 0.75));
      const go = 1 - tw(t, A1.skid - 0.15, A1.skid + 0.1, 0, 1); if (go > 0.02) { d.walk(run * 7, go); d.p.bounce += 0.08 * Math.abs(Math.sin(run * 22)) * go; }
      d.p.bodyPitch = -0.22 * bump(t, A1.skid - 0.1, 0.45); d.p.sit = tw(t, A1.stop, A1.stop + 0.2); d.p.squash += 0.06 * wobble(t, A1.stop, 4, 6); d.apply();
      R.puff.update?.(t - A1.skid);
      ui.lowerThird(S, t, { name: 'day one', role: 'expectations: high', t0: 0.3 });
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.12 });
    },
    sfx: [[0.1, 'footstep', { n: 6, gain: -5, pan: 0.5 }], [A1.skid - 0.05, 'squeak', { gain: -3 }], [A1.skid, 'slide', { gain: -9 }], [0.12, 'pop', { gain: -8 }], [0.3, 'swish', { gain: -7 }], [A1.stop + 0.1, 'pant', { dur: 0.8, gain: -6 }]],
    doc: { visual: 'Morning in the living room. Mango drops onto the sofa with popcorn and the translator phone, as if a great film were about to start; Biscuit gallops in and skids to a stop in front of him. Lower third: “day one”. Pill: “made up (for now)”.', acting: 'Mango bounces into his seat, startled by the skid, then beams; Biscuit sits bolt upright, tongue out, tail thrashing.', camera: 'Wide two-shot from the front of the sofa, slow push-in.', env: 'The terracotta living room with the green sofa, sunny window behind.', audio: 'Galloping paws, a rubbery skid, panting.', transition: 'Cut on “The first thing”.' } },
  { id: '3.1b', start: T31b, build: living,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut); camSL(S, [0.75, 1.3, 4.35 - 0.3 * push], [0.5, 1.12, 0], 32);
      const m = R.mango, d = R.dog; m.reset(t).idle(t); seat(m, -0.1);
      m.mood([[0, 'hopeful'], [B1.learn - 0.2, 'love'], [B1.dog + 0.3, 'hopeful'], [B1.say, 'deadpan']], t); m.gesture('holdR'); m.p.handL = [0.2, 0.12, 0.42];
      const up = tw(t, 0.3, 0.6) * (1 - tw(t, B1.dog - 0.1, B1.dog + 0.15)); m.p.lookX = lerp(0.9, 0.35, up); m.p.lookY = lerp(-0.25, 0.85, up); m.p.headYaw = lerp(0.42, 0.1, up); m.p.headPitch = -0.12 * up; m.apply();
      d.reset(t).idle(t); put(d, 1.12, 0, 0.62, -0.75); d.p.sit = 1; d.express('happy'); d.p.tongue = 0.9; d.p.mouth = 0.6; d.p.lookX = -0.35;
      d.p.headTilt = 0.32 * tw(t, B1.say - 0.05, B1.say + 0.12); d.p.blink = bump(t, B1.dog + 0.35, 0.2); d.apply();
      ui.iconBubble(S, t, { kind: 'thought', at: m.headWorld(0.46, 0.42, 0), t0: 0.35, w: 560, h: 330, draw: drawWiseDog, side: 'right' });
    },
    sfx: [[0.35, 'bubble_pop'], [0.45, 'harp', { gain: -9 }], [B1.dog, 'pant', { dur: 1.6, gain: -4, pan: 0.3 }], [B1.say, 'squeak', { gain: -6, pan: 0.3 }]],
    doc: { visual: 'Mango’s expectation in a thought bubble: Biscuit in a burgundy smoking jacket and monocle, by the fire with a cup of tea, musing “to be, or not…”. The real Biscuit simply stares at him, tongue hanging out.', acting: 'Mango gazes up dreamily, then down at the real dog, and his face goes flat; Biscuit tilts his head.', camera: 'Medium two-shot, gentle push-in, room above for the bubble.', env: 'Living room, sofa.', audio: 'Dreamy harp, bubble pop, panting.', transition: 'The bubble survives the cut – for a moment.' } },
  { id: '3.1c', start: T31c, build(S) { const R = living(S); R.lampY = R.set.lamp.root; return R; },
    update(S, t, R) {
      const u0 = t / 1.75, u = 0.02 + u0; S.stage.cam([0.1 - 0.3 * u0, 2.0, 4.75], [-1.15, 0.8, -0.3], 38);
      const m = R.mango, d = R.dog, p = lap(u), q = lap(u + 0.012); m.reset(t).idle(t); seat(m);
      m.mood([[0, 'surprise'], [0.3, 'shock'], [1.4, 'dizzy']], t); m.gesture('holdR'); m.p.handL = [0.2, 0.12, 0.42]; m.lookAt([p[0], p[1] + 0.6, p[2]]); m.p.tuft = Math.sin(t * 18) * 0.5; const over = bump(t, 0.28, 0.4); m.p.squash -= 0.14 * over; m.p.lean = -0.15 * over; m.apply();
      d.reset(t).idle(t); d.express('excited'); [d.p.x, d.p.y, d.p.z] = p; d.p.yaw = Math.atan2(q[0] - p[0], q[2] - p[2]); d.walk(t * 6.5, 1.25); d.p.bounce += 0.07 * Math.abs(Math.sin(t * 20)); d.p.bodyPitch = clamp((p[1] - q[1]) * 3, -0.5, 0.5); d.p.ears = -0.6; d.p.roll = -0.12; d.apply();
      R.lampY.rotation.z = 0.2 * wobble(t, 1.0, 3, 2.5);
      // trail: hearts and exclamation marks where he has just been
      S.ov.add((c) => { for (let i = 0; i < 26; i++) { const tb = i * 0.075; const age = t - tb; if (age < 0.1 || age > 0.85) continue; const w = lap(0.02 + tb / 1.75), [x, y] = S.stage.project([w[0], w[1] + 0.75 + age * 0.35, w[2]]), s = 112 * pop(age, 0.1, 0.2) * (1 - clamp((age - 0.55) / 0.3)); if (s > 2) ui.drawIcon(c, i % 3 === 1 ? 'exclaim' : 'heart', x, y, s, i % 3 === 1 ? '#ffd166' : '#ff6f8b', {}); } });
      ui.iconBubble(S, t, { kind: 'thought', at: m.headWorld(0.46, 0.42, 0), t0: -1, t1: 0.02, w: 560, h: 330, draw: drawWiseDog, side: 'right' });
      if (t < 0.45) S.ov.add((c) => { const [x, y] = S.stage.project(m.headWorld(1.15, 0.75, 0)), k = clamp((t - 0.05) / 0.38); c.save(); c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = 14 * (1 - k); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(x + Math.cos(a) * (90 + 170 * k), y + Math.sin(a) * (60 + 120 * k)); c.lineTo(x + Math.cos(a) * (130 + 240 * k), y + Math.sin(a) * (90 + 170 * k)); c.stroke(); } c.restore(); });
    },
    sfx: [[0.04, 'cork'], [0.05, 'whoosh', { gain: -4 }], [0.1, 'footstep', { n: 14, gain: -5 }], [0.42, 'boing', { gain: -6 }], [1.0, 'wobble', { gain: -9, pan: -0.5 }], [1.1, 'whoosh', { gain: -5, pan: -0.4 }], [1.4, 'bark', { gain: -8 }]],
    doc: { visual: 'Zoomies. The thought bubble bursts as Biscuit does a full lap of the room – over the sofa, across Mango’s lap, round the floor lamp – trailing hearts and exclamation marks.', acting: 'Biscuit at full gallop, ears flat, tongue flying; Mango presses himself into the sofa and tries to follow with his eyes until he is dizzy.', camera: 'High wide shot, drifting.', env: 'The whole living room as a race track; the lamp sways.', audio: 'A cork pop for the bubble, scrabbling paws, a boing over the sofa, whooshes.', transition: 'Hard cut on “Day one”.' } },
  { id: '3.1d', start: T31d, build: living,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut); camSL(S, [1.75 - 0.2 * push, 1.15, 3.7 - 0.25 * push], [0.55, 0.92, 0.2], 32);
      const m = R.mango, d = R.dog; m.reset(t).idle(t); seat(m, -0.05); m.mood([[0, 'dizzy'], [0.35, 'determined'], [D1.listen + 0.5, 'hopeful'], [D1.tr + 0.3, 'wow']], t);
      m.gesture('holdR'); m.p.handL = [0.2, 0.12, 0.42]; m.p.twist = 0.3; m.p.lean = 0.1 * tw(t, 0.3, 0.7); m.reach('R', SL(0.5, 0.6, 0.74)); m.lookAt(SL(1.1, 0.85, 0.7)); m.apply();
      d.reset(t).idle(t); put(d, 1.15, 0, 0.7, -0.6); d.p.sit = 1; d.express('excited'); d.p.squash += 0.05 * Math.sin(t * 13); d.p.lookX = -0.3; d.p.mouth = lerp(0.85, 0.15, tw(t, D1.tr + 0.3, D1.tr + 0.45)); d.p.tongue = 0.75 * (1 - tw(t, D1.tr + 0.3, D1.tr + 0.45)); d.p.headPitch = -0.12 * tw(t, D1.tr + 0.3, D1.tr + 0.6); d.apply();
      R.ph.redraw((c, w, h) => tr.drawLive(c, w, h, { state: 'listening', t }));
      tr.listen(S, t, { at: d.headWorld(0, -0.02, 0), r: 190, t0: D1.listen });
      tr.chip(S, t, { from: 'dog', at: d.headWorld(0, 0.52, 0), t0: D1.listen + 0.35, state: 'listening', size: 44 });
    },
    sfx: [[0, 'swish', { gain: -5 }], [0.1, 'pant', { dur: 1.9, gain: -8, pan: 0.3 }], [D1.listen, 'tr_listen'], [D1.listen + 0.35, 'pop', { gain: -8 }], [D1.tr + 0.35, 'gulp', { gain: -4, pan: 0.3 }], [0.8, 'tail_thump', { n: 3, gain: -7 }]],
    doc: { visual: 'Mango raises the phone at Biscuit. Mint brackets lock onto the dog’s face: “dog · listening…”.', acting: 'Mango shakes off the dizziness and leans in, breath held; Biscuit vibrates with excitement, then closes his mouth – he is about to speak.', camera: 'Lower three-quarter two-shot, creeping in.', env: 'Sofa corner.', audio: 'Tail thumps, the translator’s listening bloop, one gulp, then a tiny silence.', transition: 'Cut on the breath before “Hey.”' } },
  { id: '3.1e', start: T31e, build: living,
    update(S, t, R) {
      camSL(S, [0.05 * Math.sin(t), 1.25, 4.35 - 0.12 * t], [0, 1.05, 0], 32);
      const m = R.mango, d = R.dog; m.reset(t).idle(t); seat(m);
      const s2 = t > E1.h2 - 0.14, s3 = t > E1.food - 0.16, look = kf(t, [[E1.h1 - 0.02, 0], [E1.h1 + 0.1, 1], [E1.h2 - 0.02, 1], [E1.h2 + 0.12, -1], [E1.food, -1], [E1.food + 0.14, 0.3]]);
      m.mood([[0, 'hopeful'], [E1.h1 + 0.05, 'surprise'], [E1.h2 + 0.03, 'shock'], [E1.food + 0.1, 'worried']], t); m.gesture('holdR'); m.p.handR = [-0.36, 0.02, 0.4]; m.p.handL = [0.2, 0.12, 0.42]; m.p.lookX = 0.9 * look; m.p.headYaw = 0.35 * look; m.p.lookY = -0.7 * tw(t, E1.food, E1.food + 0.15); m.apply();
      d.reset(t).idle(t); d.express('excited');
      if (!s2) { put(d, 0.72, lerp(-0.25, 0.44, pop(t, E1.h1 - 0.14, 0.24)), 0.22, -0.3); d.p.sit = 1; d.p.y += 0.1 * bump(t, E1.h1, 0.25); d.p.headTilt = -0.15; }
      else if (!s3) { put(d, -0.74, lerp(-0.25, 0.44, pop(t, E1.h2 - 0.14, 0.24)), 0.22, 0.3); d.p.sit = 1; d.p.y += 0.16 * bump(t, E1.h2, 0.25); d.p.headTilt = 0.2; }
      else { const g = tw(t, E1.food - 0.16, E1.food, 0, 1, ease.out); put(d, lerp(1.2, 0.68, g), 0, 0.72, -1.25); d.p.headPitch = 0.45 * g + 0.12 * Math.sin(t * 16) * g; d.p.headYaw = -0.1; d.p.mouth = 0.35 + 0.35 * Math.sin(t * 22); d.p.tongue = 0; }
      d.apply();
      const mk = (text, t0, t1, side, seed) => tr.say(S, t, { text, from: 'dog', at: top(d, 0.25), t0: t0 - 0.08, t1, decode: 0, side, seed, size: 60 });
      if (!s2) mk('hey.', E1.h1, 9, 'right', 1); else if (!s3) mk('hey!', E1.h2, 9, 'left', 2); else mk('food?', E1.food, 9, 'right', 3);
    },
    sfx: [[E1.h1 - 0.14, 'pop', { pan: 0.4 }], [E1.h1 - 0.06, 'tr_ding', { gain: -4, pan: 0.3 }], [E1.h2 - 0.14, 'pop', { pan: -0.4, pitch: 3 }], [E1.h2 - 0.06, 'tr_ding', { gain: -5, pan: -0.3 }], [E1.food - 0.06, 'tr_ding', { gain: -6 }], [E1.food, 'sniff', { gain: -4 }], [E1.food + 0.25, 'crunch', { gain: -6 }]],
    doc: { visual: 'The transcript begins. Biscuit pops up at Mango’s left: “hey.” – at his right: “hey!” – then nose first into the popcorn: “food?”', acting: 'Biscuit springs up like a jack-in-the-box, grin wide; Mango’s head whips left, right, down.', camera: 'Frontal medium shot, creeping in.', env: 'Sofa.', audio: 'Pops, a translation ding per word, sniffing, a crunch.', transition: 'Cut on “Ball!”' } },
  { id: '3.1f', start: T31f, build(S) { const R = living(S); R.ball = K.tennisBall({ parent: S.scene, r: 0.085 }); return R; },
    update(S, t, R) {
      camSL(S, [1.5 - 0.08 * t, 1.2, 3.55], [0.5, 0.98, 0.2], 32);
      const m = R.mango, d = R.dog, who = t > F1.who - 0.06, dr = F1.ball + 0.28; m.reset(t).idle(t); seat(m, -0.12); m.mood([[0, 'worried'], [dr + 0.05, 'surprise'], [F1.who + 0.1, 'confused']], t);
      m.gesture('holdR'); m.p.handR = [-0.36, 0.02, 0.4]; m.p.handL = [0.2, 0.12, 0.42]; m.p.lookX = who ? 0.75 : 0.5; m.p.headYaw = who ? 0.5 : 0.25; m.p.lookY = who ? 0.1 : -0.6; m.p.bounce += 0.05 * bump(t, dr + 0.1, 0.2); m.apply();
      const w = tw(t, F1.who - 0.08, F1.who + 0.06, 0, 1, ease.out);
      d.reset(t).idle(t); d.express(who ? 'neutral' : 'excited'); put(d, 0.88, 0.44 * tw(t, 0, 0.12, 0.6, 1), 0.3, lerp(-0.7, -0.35, w)); d.p.y = 0; { const f = SL(0.95, 0, 0.72); d.p.x = f[0]; d.p.z = f[2]; }
      d.p.headYaw = lerp(-0.25, 1.35, w); d.p.headPitch = lerp(0.12 + 0.2 * bump(t, F1.ball + 0.1, 0.35), -0.2, w); d.p.ears = who ? 1 : 0.4; d.p.tail = who ? 0 : 1.7; d.p.squash += who ? 0.08 * bump(t, F1.who, 0.25) : 0.05 * bump(t, F1.ball, 0.2); d.p.mouth = who ? 0.1 : 0.8; d.p.tongue = 0; d.p.lookX = who ? 0.6 : 0; d.apply();
      const mo = d.headWorld(0, -0.12, 0.27), lapP = SL(0.12, 0.62, 0.52), u = clamp((t - dr) / 0.22), land = V3(...lapP);
      R.ball.position.copy(mo.lerp(land, u)); R.ball.position.y += u >= 1 ? 0.07 * Math.abs(wobble(t, dr + 0.22, 2.5, 5)) - 0.03 : 0.1 * Math.sin(u * PI) - 0.05; 
      tr.say(S, t, { text: who ? "who's that?" : 'ball!', from: 'dog', at: top(d, 0.25), t0: (who ? F1.who : F1.ball) - 0.08, decode: 0, side: who ? 'up' : 'right', seed: who ? 5 : 4, size: 60 });
    },
    sfx: [[0, 'boing', { gain: -9 }], [F1.ball - 0.06, 'tr_ding', { gain: -5 }], [F1.ball + 0.48, 'tennis'], [F1.who - 0.08, 'swish'], [F1.who - 0.06, 'tr_ding', { gain: -5 }], [F1.who + 0.25, 'growl', { gain: -14 }]],
    doc: { visual: '“ball!” – a wet tennis ball lands in Mango’s lap. Before he can react, Biscuit’s head snaps toward the street side of the room: “who’s that?”', acting: 'Ecstatic drop, then instant total alert: ears up, tail frozen; Mango follows his stare, puzzled.', camera: 'Closer three-quarter two-shot, drifting.', env: 'Sofa.', audio: 'Ball “pock”, head-whip swish, dings.', transition: 'Cut on “I love you”.' } },
  { id: '3.1g', start: T31g, build: living,
    update(S, t, R) {
      camSL(S, [0.25, 1.2, 3.75 - 0.1 * t], [0, 1.08, 0.1], 32);
      const m = R.mango, d = R.dog, s2 = t > G1.l2 - 0.12, s3 = t > G1.food - 0.12, sd = s2 ? -1 : 1, lick = s3 ? 0 : 0.5 + 0.5 * Math.sin((t - G1.l1) * 15); m.reset(t).idle(t); seat(m);
      m.mood([[0, 'surprise'], [G1.l1 + 0.05, 'laugh'], [G1.food + 0.1, 'deadpan']], t); m.gesture('holdR'); m.p.handR = [-0.36, 0.02, 0.4]; m.p.handL = [0.2, 0.12, 0.42];
      if (!s3) { m.p.headRoll = -sd * (0.14 + 0.07 * lick) * -1; m.p.x -= sd * 0.03; m.p.squash -= 0.03 * lick; m.p.blink = t > G1.l1 ? 0.95 : -1; m.p.headYaw = sd * 0.08; } else { m.p.lookY = t > G1.food + 0.6 ? 0 : -0.7; m.p.lookX = t > G1.food + 0.6 ? 0 : 0.3; }
      m.apply();
      d.reset(t).idle(t); d.express(s3 ? 'excited' : 'happy');
      if (!s3) { const a = pop(t, (s2 ? G1.l2 : G1.l1) - 0.14, 0.2); put(d, sd * lerp(1.05, 0.72, a), 0.44, 0.24, -sd * 1.05); d.p.sit = 1; d.p.tongue = 1; d.p.mouth = 0.5; d.p.headPitch = -0.12 + 0.22 * lick; d.p.headYaw = -sd * 0.25; d.p.blink = 0.8; d.p.tail = 2; }
      else { const g = tw(t, G1.food - 0.12, G1.food + 0.05, 0, 1, ease.out); put(d, lerp(1.2, 0.68, g), 0, 0.72, -1.25); d.p.headPitch = 0.45 * g + 0.12 * Math.sin(t * 16) * g; d.p.mouth = 0.35 + 0.35 * Math.sin(t * 22); d.p.tongue = 0; }
      d.apply();
      if (s3) tr.say(S, t, { text: 'is that food?', from: 'dog', at: top(d, 0.25), t0: G1.food - 0.08, decode: 0, side: 'right', seed: 8, size: 60 });
      else if (s2) tr.say(S, t, { text: 'i love you.', from: 'dog', at: top(d, 0.25), t0: G1.l2 - 0.08, decode: 0, side: 'left', dy: -60, seed: 7, size: 60 });
      else tr.say(S, t, { text: 'i love you.', from: 'dog', at: top(d, 0.25), t0: G1.l1 - 0.08, decode: 0, side: 'right', dy: -60, seed: 6, size: 60 });
    },
    sfx: [[G1.l1 - 0.06, 'tr_ding', { gain: -5, pan: 0.3 }], [G1.l1, 'slurp', { gain: -6, pan: 0.3 }], [G1.l2 - 0.06, 'tr_ding', { gain: -5, pan: -0.3 }], [G1.l2, 'slurp', { gain: -6, pan: -0.3, pitch: 2 }], [G1.food - 0.06, 'tr_ding', { gain: -5 }], [G1.food + 0.05, 'sniff'], [G1.food + 0.4, 'crunch', { gain: -5 }], [G1.food + 0.7, 'crunch', { gain: -7 }]],
    doc: { visual: 'Biscuit licks one cheek – “i love you.” – then the other – “i love you.” – and dives straight back into the popcorn: “is that food?”', acting: 'Mango melts and giggles with his eyes shut, tilting with every lick, then watches the popcorn go and gives us a deadpan look.', camera: 'Close frontal two-shot, creeping in.', env: 'Sofa.', audio: 'Slurps left and right, dings, sniffing and crunching.', transition: 'Cut to the evidence on “The word”.' } },
  { id: '3.1h', start: T31h, build(S) { const R = living(S, { corn: false, phone: false }); R.phone = bigPhone(S, SL(-0.3, 1.13, 2.1), [0, SY, 0.05]); return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); camSL(S, [0.12, 1.15, 4.55 - 0.2 * push], [0.05, 1.12, 0], 32);
      R.phone.root.rotation.z = 0.05 + 0.02 * Math.sin(t * 2);
      const m = R.mango; m.reset(t).idle(t); seat(m, 1.0); m.root.visible = false; m.apply();
      const d = R.dog; d.reset(t).idle(t); put(d, 0.72, 0.25, 0.9, -0.3); d.p.sit = 1; d.express('proud'); d.p.tail = 1.2; d.p.headTilt = 0.12 * Math.sin(t * 5); d.p.lookX = -0.7; d.apply();
      const n = Math.round(4000 * tw(t, 0.15, H1.four + 0.2, 0.02, 1, ease.inOut)), sc = 5200 * tw(t, 0, S.dur, 0, 1, ease.inOut);
      R.phone.draw((c, w, h) => tr.drawTranscript(c, w, h, { title: 'today', lines: FEED, highlight: 'hey', count: n, scroll: sc }));
      const k = pop(t, H1.hey - 0.05, 0.3); if (k > 0) S.ov.add((c) => { c.save(); c.translate(1420, 235); c.rotate(-0.04); c.scale(k * (1 + 0.12 * bump(t, H1.four, 0.35)), k * (1 + 0.12 * bump(t, H1.four, 0.35))); c.shadowColor = 'rgba(20,16,40,.4)'; c.shadowBlur = 26; c.fillStyle = '#ffd166'; c.beginPath(); c.roundRect(-380, -92, 760, 184, 92); c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke(); txt(c, `hey × ${n.toLocaleString('en-US')}`, 0, 6, 112, '#1d1420', 'center'); c.restore(); });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.1, 'type_on', { gain: -5 }], [0.6, 'type_on', { gain: -5, pitch: 2 }], [1.1, 'type_on', { gain: -5, pitch: 4 }], [H1.hey - 0.05, 'pop'], [H1.four, 'cash', { gain: -4 }]],
    doc: { visual: 'Insert: the phone fills the left of the frame, the day’s transcript racing past with every “hey” highlighted. A yellow badge counts up and stops at “hey × 4,000”. The author sits beside it.', acting: 'Biscuit, chest out, tail going, is visibly proud of his work.', camera: 'Phone insert with a slow push-in.', env: 'Sofa, slightly below.', audio: 'Text ticking faster and higher, a cash-register ching at four thousand.', transition: 'Hard cut to the damage.' } },
  { id: '3.1i', start: T31i, build(S) { const R = living(S, { corn: false }); mess(R); R.corn = props.popcorn({ parent: S.scene, pos: SL(-0.55, 0.13, 0.98), rot: [0, SY, PI / 2], scale: 1.25 }); return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); camSL(S, [0.35, 1.25, 4.85 - 0.35 * push], [0.35, 0.92, 0], 32);
      const m = R.mango, d = R.dog; m.reset(t).idle(t, 0.3); seat(m, -0.15); m.p.y -= 0.1; m.p.squash = 0.86; m.p.lean = -0.2; m.p.headRoll = 0.12; m.express('exhausted'); m.gesture('rest'); m.p.handL = [0.42, 0.0, 0.22]; m.p.handR = [-0.42, 0.0, 0.22];
      m.p.lookX = 0.8 * tw(t, I1.hey + 0.15, I1.hey + 0.3); m.p.blink = bump(t, I1.hey - 0.55, 0.35); m.p.tuft = 0.8; m.apply();
      d.reset(t).idle(t); put(d, 0.98, 0, 0.72, -0.5); d.p.sit = 1; d.express('happy'); d.p.tail = 1.6; d.p.squash += 0.08 * bump(t, I1.hey, 0.25); d.p.ears = 0.7 * tw(t, I1.hey - 0.05, I1.hey + 0.1); d.p.lookX = -0.35; d.p.mouth = 0.6 * bump(t, I1.hey, 0.3); d.apply();
      tr.say(S, t, { text: 'hey.', from: 'dog', at: top(d, 0.25), t0: I1.hey - 0.08, decode: 0, side: 'up', size: 66, seed: 9 });
    },
    sfx: [[0.1, 'cricket', { gain: -8 }], [0.1, 'tail_thump', { n: 3, gain: -4, pan: 0.3 }], [I1.hey - 0.06, 'tr_ding']],
    doc: { visual: 'Wide: Mango is flattened into the sofa, covered in dog hair and popcorn, the bucket on the floor. Beside him Biscuit, fresh as a daisy: “hey.”', acting: 'Mango blinks slowly; only his eyes move. Biscuit perks up for “hey” number 4,001.', camera: 'Frontal wide, slow push-in.', env: 'The sofa after the storm.', audio: 'A cricket, tail thumps, one last translation ding.', transition: 'Hard cut to the window.' } },
];

// ───────────────────────── 3.2 ─────────────────────────
const T32b = at('3.2', 'It was') - 0.12, T32c = at('3.2', 'Leaf') - 0.4, T32d = at('3.2', 'A man') - 0.35, T32e = at('3.2', 'He thinks') - 0.12, T32f = at('3.2', 'And to be') - 0.12, T33a = bs('3.3') - 0.12;
const A2 = { bark: at('3.2', 'all') - T32a, win: at('3.2', 'window') - T32a };
const B2 = { sec: at('3.2', 'security') - T32b };
const C2 = { l1: at('3.2', 'Leaf') - T32c, l2: at('3.2', 'Different') - T32c };
const D2 = { man: at('3.2', 'A man') - T32d, far: at('3.2', 'Far') - T32d, still: at('3.2', 'Still') - T32d };
const E2 = { head: at('3.2', 'head') - T32e, sec: at('3.2', 'security', 2) - T32e };
const F2 = { fair: at('3.2', 'fair') - T32f, nobody: at('3.2', 'nobody') - T32f, broken: at('3.2', 'broken') - T32f };

const guard = (parent) => { const d = new Dog({ parent, glasses: 'shades' }); d.attach(K.guardCap(), 'head'); d.attach(K.vest({ text: 'security' }), 'back'); return d; };
const serious = (d) => { d.express('neutral'); d.p.mouth = 0; d.p.tongue = 0; d.p.tail = 0; d.p.tailLift = 0.4; d.p.browRot = 0.35; };
/** the front window with a bench under it (same living room, seen from the other side of the sofa) */
function nook(S) {
  const R = { set: rooms.livingRoom(S, { time: 'day', pizza: 0 }), mango: cast('mango'), dog: new Dog({ parent: S.scene }), guard: guard(S.scene) };
  R.set.table.visible = R.set.sofa.visible = false; R.set.lamp.root.position.x = -3.4; S.scene.add(R.mango.root);
  const b = group({ parent: S.scene, pos: [-0.5, 0, -1.5] }); mesh(geo.rbox(1.15, 0.46, 0.62, 0.04), toon(0xf3e3c8), { parent: b, pos: [0, 0.23, 0] }); for (const x of [-0.28, 0.28]) mesh(geo.rbox(0.48, 0.3, 0.03, 0.02), toon(0xe2cda8), { parent: b, pos: [x, 0.23, 0.31] }); mesh(geo.rbox(1.12, 0.11, 0.6, 0.05), toon(0xffc857), { parent: b, pos: [0, 0.51, 0] });
  R.ph = props.phone(); R.mango.attach(R.ph.root, 'handR', { pos: [0, 0.12, 0.05], rot: PH, scale: 1.25 });
  return R;
}
const ON = [-0.42, 0.56, -1.42];
function leafMesh(parent, col, dk) { const g = group({ parent }); mesh(geo.sphere(1, 14, 10), toon(col), { parent: g, scale: [0.1, 0.014, 0.15] }); for (const s of [-1, 1]) mesh(geo.sphere(1, 12, 8), toon(col), { parent: g, pos: [s * 0.07, 0, 0.02], rot: [0, s * 0.9, 0], scale: [0.055, 0.012, 0.1] }); mesh(geo.capsule(0.008, 0.26, 3, 6), toon(dk), { parent: g, pos: [0, 0.008, -0.05], rot: [PI / 2, 0, 0] }); return g; }
const LOG = [['09:02', 'leaf'], ['09:03', 'different leaf'], ['09:04', 'man (far)'], ['09:05', 'man (still far)']];
const drawLog = (c, w, h, k, stamp) => {
  c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#27335e'; c.fillRect(0, 0, w, 130); txt(c, 'incident log', 44, 70, 66, '#fff');
  c.strokeStyle = '#d8cdb6'; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(36, 232 + i * 104); c.lineTo(w - 36, 232 + i * 104); c.stroke(); }
  LOG.forEach(([a, b], i) => { const n = Math.floor(clamp(k * 4 - i) * (a.length + b.length)); if (n <= 0) return; txt(c, a.slice(0, n), 40, 192 + i * 104, 46, '#8a8fa8'); txt(c, b.slice(0, Math.max(0, n - 5)), 190, 192 + i * 104, 56, '#1d1420'); });
  if (stamp > 0) { c.save(); c.translate(w - 150, h - 130); c.rotate(-0.2); c.scale(stamp, stamp); c.globalAlpha = 0.85; c.strokeStyle = '#d8433f'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 88, 0, 7); c.stroke(); tr.paw(c, 0, 0, 110, '#d8433f', 0); c.restore(); }
};

const s32 = [
  { id: '3.2a', start: T32a, build: nook,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([-0.2 - 0.15 * push, 1.4, 3.5 - 0.35 * push], [-0.85, 1.12, -1.4], 32);
      R.guard.root.visible = false; const m = R.mango, d = R.dog, bk = (t0) => bump(t, t0, 0.2), b = Math.max(...[0.12, 0.42, A2.bark + 0.1, A2.bark + 0.4, A2.win, A2.win + 0.3].map(bk));
      d.reset(t).idle(t); d.express('neutral'); [d.p.x, d.p.y, d.p.z] = ON; d.p.yaw = -2.0; d.p.sit = 1; d.p.pawFL = [0, 0.3, 0.16]; d.p.pawFR = [0, 0.32, 0.18]; d.p.headYaw = -0.12; d.p.headPitch = -0.12 - 0.3 * b; d.p.mouth = b; d.p.y += 0.07 * b; d.p.ears = 0.5 + 0.4 * b; d.p.tail = 0.9; d.apply();
      m.reset(t).idle(t); m.walkBetween(t, 0, 1.15, [-3.6, 0.1], [-1.72, -0.75], { cycles: 3 }); if (t > 1.1) m.p.yaw = 0.95; m.mood([[0, 'annoyed'], [1.2, 'confused'], [A2.win, 'suspicious']], t); m.gesture('holdR'); m.lookAt([ON[0], 1.35, ON[2]], 0.8);
      if (t > 1.3) m.reach('R', [-1.1, 1.0, -0.55]); m.apply();
      const mo = d.headWorld(0, -0.07, 0.3);
      tr.raw(S, t, { text: 'woof!', at: mo, t0: 0.12, t1: 1.0, size: 84, seed: 1, side: 'left', dy: -60 }); tr.raw(S, t, { text: 'woof! woof!', at: d.headWorld(0, 0.1, 0.2), t0: A2.bark + 0.1, size: 92, seed: 2, side: 'right', dy: -80 });
    },
    sfx: [[0, 'swish', { gain: -6 }], [0.12, 'bark'], [0.42, 'bark', { pitch: 1 }], [A2.bark + 0.1, 'bark'], [A2.win, 'bark', { pitch: 1 }], [0.1, 'footstep', { n: 4, gain: -8, pan: -0.4 }]],
    doc: { visual: 'Biscuit at the front window, paws on the sill, barking his head off: “woof! woof!”. Mango comes over with the phone.', acting: 'Whole-body barks; Mango arrives annoyed, peers out, sees nothing, raises the phone.', camera: 'Medium-wide on the window, slow push-in.', env: 'The living-room window and its cushioned bench, blue sky outside.', audio: 'Barks in pairs, steps.', transition: 'Cut on “It was a security report”.' } },
  { id: '3.2b', start: T32b, build: nook,
    update(S, t, R) {
      const sw = B2.sec - 0.02, on = t >= sw, push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([-0.2, 1.22 - 0.12 * push, 1.75 - 0.25 * push], [-0.42, 1.18, -1.42], 28);
      R.mango.root.visible = false; R.dog.root.visible = !on; R.guard.root.visible = on; const d = on ? R.guard : R.dog;
      d.reset(t).idle(t, on ? 0.3 : 1); if (on) serious(d); else d.express('happy'); [d.p.x, d.p.y, d.p.z] = ON; d.p.sit = 1; d.p.yaw = lerp(-0.9, 0.3, tw(t, 0.05, 0.4)); d.p.squash += 0.07 * wobble(t, sw, 4, 6);
      d.p.headYaw = on ? kf(t, [[sw, 0], [sw + 0.9, 0], [sw + 1.05, -0.45], [sw + 1.45, -0.45], [sw + 1.6, -0.15]]) : 0; d.p.headPitch = on ? -0.12 : 0; d.apply();
      tr.listen(S, t, { at: d.headWorld(0, 0, 0), r: 215, t0: 0.05, t1: sw + 0.25 }); ui.flash(S, t, sw - 0.04, 0.22, '#dffff9');
      ui.lowerThird(S, t, { name: 'biscuit', role: 'head of security', t0: sw + 0.25 });
    },
    sfx: [[0.05, 'tr_listen'], [B2.sec - 0.02, 'impact', { gain: -6 }], [B2.sec, 'shutter'], [B2.sec + 0.25, 'swish', { gain: -5 }], [B2.sec + 0.95, 'timpani', { gain: -12 }]],
    doc: { visual: 'The phone locks onto him – flash – and we see Biscuit the way he sees himself: peaked cap, dark shades, black “security” vest. Lower third: “biscuit · head of security”.', acting: 'Goofy grin before the flash; after it, jaw set, a slow scan of the perimeter.', camera: 'Low close-up, pushing in like a title card of a cop show.', env: 'Window bench, sky behind.', audio: 'Listening bloop, camera click and a deep boom.', transition: 'Cut outside.' } },
  { id: '3.2c', start: T32c,
    build(S) {
      S.stage.look({ skyTop: 0x4f9fe8, skyBottom: 0xbfe3ff, rim: 0.3 }); S.stage.light([-0.4, 0.75, 0.6], [0, 1.3, 0], 3);
      const w = toon(0xf2d28b, { rim: 0 }), fr = toon(0xfffaf0), g = S.scene, wall = (x, y, a, b) => mesh(geo.box(a, b, 0.2), w, { parent: g, pos: [x, y, 0] });
      wall(-2.95, 1.5, 4, 5); wall(2.95, 1.5, 4, 5); wall(0, 0.05, 2, 1.7); wall(0, 3.25, 2, 1.9);
      for (let i = 0; i < 16; i++) mesh(geo.box(9, 0.02, 0.02), toon(0xd9b86f, { rim: 0 }), { parent: g, pos: [0, -0.6 + i * 0.28, 0.105], cast: false, scale: [i > 4 && i < 11 ? 0.0001 : 1, 1, 1] });
      for (const s of [-1, 1]) { mesh(geo.rbox(0.13, 1.6, 0.3, 0.03), fr, { parent: g, pos: [s * 0.98, 1.6, 0.03] }); mesh(geo.rbox(0.42, 1.55, 0.06, 0.03), toon(0x3f8f8a), { parent: g, pos: [s * 1.32, 1.6, 0.13] }); for (let i = 0; i < 6; i++) mesh(geo.rbox(0.32, 0.05, 0.03, 0.01), toon(0x357a76), { parent: g, pos: [s * 1.32, 1.05 + i * 0.22, 0.17] }); }
      mesh(geo.rbox(2.1, 0.13, 0.3, 0.03), fr, { parent: g, pos: [0, 2.36, 0.03] }); mesh(geo.rbox(2.25, 0.12, 0.5, 0.03), fr, { parent: g, pos: [0, 0.88, 0.1] });
      mesh(geo.plane(5, 5), toon(0xc4664c, { rim: 0 }), { parent: g, pos: [0, 1.5, -1.6], cast: false }); for (const s of [-1, 1]) mesh(geo.rbox(0.3, 1.6, 0.1, 0.05), toon(0x6f9e7a), { parent: g, pos: [s * 0.83, 1.6, -0.2] });
      return { dog: guard(S.scene), leaves: [leafMesh(S.scene, 0xf08a3c, 0xb35a1e), leafMesh(S.scene, 0xe8463c, 0x9c2a22)] };
    },
    update(S, t, R) {
      S.stage.cam([0.12 * t - 0.1, 1.45, 3.7 - 0.12 * t], [0, 1.58, 0], 31);
      const fall = [C2.l1 - 0.35, C2.l2 - 0.3], d = R.dog; let ly = 1.6, lx = 0;
      R.leaves.forEach((l, i) => { const u = (t - fall[i]) / 1.25, x = (i ? 0.68 : -0.62) + 0.17 * Math.sin(u * 7); l.visible = u > 0 && u < 1.25; l.position.set(x, 2.75 - 2.0 * u, 0.55); l.rotation.set(1.15 + 0.3 * Math.cos(u * 7), 0.35 * Math.sin(u * 5), 0.55 * Math.sin(u * 7)); l.scale.setScalar(1.35); if (u > 0) { ly = 2.75 - 2.0 * clamp(u, 0, 1.05); lx = x; } });
      d.reset(t).idle(t, 0.2); serious(d); d.p.sit = 1; d.p.y = 0.8; d.p.z = -0.3; d.p.headYaw = clamp(lx * 0.75, -0.5, 0.5); d.p.headPitch = clamp((1.55 - ly) * 0.35, -0.32, 0.3); d.apply();
      const two = t > C2.l2 - 0.1;
      tr.say(S, t, { text: two ? 'different leaf.' : 'leaf.', from: 'dog', at: d.headWorld(two ? -0.1 : 0.1, 0.3, 0), t0: two ? C2.l2 - 0.08 : 0.02, decode: two ? 0 : 0.28, side: two ? 'left' : 'right', dy: -40, size: 62, seed: two ? 3 : 2 });
    },
    sfx: [[0, 'birds', { dur: 2.3, gain: -10 }], [C2.l1 - 0.05, 'tr_ding'], [C2.l1 + 0.1, 'rustle', { gain: -12 }], [C2.l2 - 0.06, 'tr_ding', { gain: -4 }], [C2.l2 + 0.2, 'rustle', { gain: -12 }]],
    doc: { visual: 'From outside, through the window: one autumn leaf drifts past the glass. “leaf.” A second one. “different leaf.”', acting: 'Biscuit, in cap and shades, tracks each leaf down with his whole head, dead serious.', camera: 'Frontal through the window frame, minimal drift.', env: 'Yellow clapboard house, teal shutters.', audio: 'Birds, faint rustles, two solemn dings.', transition: 'Cut to his binoculars.' } },
  { id: '3.2d', start: T32d,
    build(S) { const R = { set: city.street(S, { time: 'day', traffic: 0, smileys: false, parked: 1 }), man: extra(12, { lod: 1 }) }; S.scene.add(R.man.root); S.stage.light([-0.4, 0.8, 0.5], [16, 0, 0], 10); return R; },
    update(S, t, R) {
      R.set.update(t); const sw = 0.12 * noise1(t * 1.3, 2), sett = 1 - tw(t, 0.05, 0.5, 0, 1, ease.out);
      S.stage.cam([-15.5, 1.55, 0.75], [16, 1.5 + 0.25 * noise1(t, 5), 0.4 + 3.5 * sett + 2 * sw], 22);
      const m = R.man; m.reset(t).idle(t); m.p.x = 27; m.p.z = 0.5; m.p.yaw = -PI / 2; m.walk(t * 1.2, 0.6); m.apply();
      const [px, py] = S.stage.project([27, 0.75, 0.5]);
      S.ov.add((c) => { c.save(); const p = new Path2D(); p.rect(0, 0, W, H); const q = new Path2D(); q.arc(660, 520, 440, 0, 7); const q2 = new Path2D(); q2.arc(1260, 520, 440, 0, 7);
        const k = document.createElement('canvas'); k.width = W / 2; k.height = H / 2; const g = k.getContext('2d'); g.scale(0.5, 0.5); g.fillStyle = '#0a0b14'; g.fill(p); g.globalCompositeOperation = 'destination-out'; g.shadowColor = '#000'; g.shadowBlur = 16; g.fill(q); g.fill(q2); c.drawImage(k, 0, 0, W, H);
        c.strokeStyle = 'rgba(99,245,225,.75)'; c.lineWidth = 4; const a = tw(t, D2.man - 0.1, D2.man + 0.2), s = lerp(170, 58, a); if (a > 0) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(px + sx * s, py + sy * (s - 28)); c.lineTo(px + sx * s, py + sy * s); c.lineTo(px + sx * (s - 28), py + sy * s); c.stroke(); } c.restore(); });
      const say = (text, t0, t1, dec, seed) => tr.say(S, t, { text, from: 'dog', at: [560, 1010], t0, t1, decode: dec, side: 'right', size: 62, seed });
      if (t < D2.far - 0.08) say('a man.', D2.man - 0.35, 9, 0.2, 4); else if (t < D2.still - 0.42) say('far away.', D2.far - 0.08, D2.still - 0.6, 0, 5); else say('still far away.', D2.still - 0.4, 9, 0.28, 6);
    },
    sfx: [[0.02, 'servo', { gain: -9, pitch: 6 }], [D2.man - 0.05, 'tr_ding'], [D2.far - 0.06, 'tr_ding', { gain: -4 }], [D2.far + 0.4, 'wind', { dur: 1.4, gain: -12 }], [D2.still - 0.65, 'cricket', { gain: -6 }], [D2.still, 'tr_ding']],
    doc: { visual: 'Binocular view of the empty street: at the very far end, a tiny figure. “a man.” “far away.” Nothing happens. “still far away.”', acting: 'The figure ambles along without getting any nearer; the binoculars sway with the dog’s breath and re-centre.', camera: 'Long-lens point of view inside a double-circle mask with a mint target bracket.', env: 'Candy-coloured street in daylight.', audio: 'Focus-motor whirr, wind, a cricket in the pause, dings.', transition: 'Cut to the paperwork.' } },
  { id: '3.2e', start: T32e,
    build(S) { const R = nook(S); R.page = group({ parent: S.scene, pos: [-1.12, 1.22, -0.35], rot: [0, 0.12, 0.03] }); mesh(geo.rbox(1.08, 1.3, 0.04, 0.03), toon(0x8a5a36), { parent: R.page, pos: [0, 0, -0.03] }); mesh(geo.rbox(0.36, 0.09, 0.07, 0.02), toon(0xb9c0cf, { spec: 0.5 }), { parent: R.page, pos: [0, 0.63, 0.02] }); R.tex = canvasTex(700, 820, null, { dynamic: true }); mesh(geo.plane(1.0, 1.17), toon(0xffffff, { map: R.tex.tex, flat: 0.9, rim: 0 }), { parent: R.page, pos: [0, -0.02, 0.0], cast: false }); return R; },
    update(S, t, R) {
      S.stage.cam([-0.42, 1.28, 2.55 - 0.1 * t], [-0.5, 1.2, -1], 30); R.mango.root.visible = false; R.dog.root.visible = false;
      R.page.position.y = lerp(-0.4, 1.22, tw(t, -0.12, 0.2, 0, 1, ease.outBack));
      const k = tw(t, 0.12, 1.2, 0, 1, ease.linear), nod = bump(t, 1.42, 0.32); R.tex.redraw((c, w, h) => drawLog(c, w, h, k, t > 1.3 ? 1 + 0.8 * (1 - clamp((t - 1.3) / 0.1)) : 0));
      const d = R.guard; d.reset(t).idle(t, 0.2); serious(d); d.p.x = -0.05; d.p.y = 0.56; d.p.z = -1.3; d.p.sit = 1; d.p.yaw = lerp(-0.55, 0.05, tw(t, 1.2, 1.38)); d.p.headPitch = 0.1 * (1 - tw(t, 1.2, 1.35)) + 0.36 * nod; d.p.headYaw = -0.2 * (1 - tw(t, 1.2, 1.35)); d.apply();
    },
    sfx: [[0, 'paper'], [0.12, 'scribble'], [0.42, 'scribble', { pitch: 1 }], [0.7, 'scribble'], [0.98, 'scribble', { pitch: 2 }], [1.36, 'stamp'], [1.5, 'timpani', { gain: -10 }]],
    doc: { visual: 'The incident log fills in line by line: “09:02 leaf · 09:03 different leaf · 09:04 man (far) · 09:05 man (still far)”. A red paw print approves it.', acting: 'Biscuit supervises the page, then turns front and gives one crisp nod.', camera: 'Medium, clipboard left, officer right.', env: 'Window bench.', audio: 'Pen scratches, stamp thud, one timpani note on the nod.', transition: 'Cut on “And to be fair”.' } },
  { id: '3.2f', start: T32f,
    build(S) {
      const R = { set: rooms.livingRoom(S, { time: 'day', pizza: 0 }), mango: cast('mango'), dog: guard(S.scene) }; S.scene.add(R.mango.root); R.set.tvGroup.visible = false; R.set.table.visible = false;
      const g = group({ parent: S.scene, pos: [2.05, 1.95, -1.87] }), tex = canvasTex(900, 620, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#3fae6a'; c.fillRect(0, 0, w, 190); txt(c, 'days without', w / 2, 62, 76, '#fff', 'center'); txt(c, 'a break-in', w / 2, 138, 76, '#fff', 'center'); txt(c, '2,190', w / 2, 400, 300, '#1d1420', 'center'); });
      mesh(geo.rbox(1.5, 1.08, 0.05, 0.03), toon(0x7a5130), { parent: g }); mesh(geo.plane(1.4, 0.97), toon(0xffffff, { map: tex.tex, flat: 0.9, rim: 0 }), { parent: g, pos: [0, 0, 0.03], cast: false });
      R.treat = bone({ parent: S.scene, scale: 0.8 }); return R;
    },
    update(S, t, R) {
      const give = F2.broken - 0.75, got = give + 0.65, push = tw(t, F2.nobody - 0.2, S.dur, 0, 1, ease.inOut);
      S.stage.cam([1.75, lerp(1.6, 1.25, push), lerp(3.3, 3.0, push)], [1.95, lerp(1.36, 1.08, push), -1.2], lerp(35, 33, push));
      const m = R.mango, d = R.dog; m.reset(t).idle(t); m.p.x = 1.12; m.p.z = -0.75; m.p.yaw = t < give - 0.3 ? 0.75 : 0.95; m.mood([[0, 'suspicious'], [F2.fair, 'thinking'], [F2.nobody + 0.1, 'surprise'], [give - 0.1, 'relieved']], t);
      const down = tw(t, give - 0.35, give - 0.1); if (down < 0.5) { m.p.lookX = 0.3; m.p.lookY = 0.75; m.p.headYaw = 0.25; m.p.headPitch = -0.2; } else m.lookAt([2.55, 0.85, -0.65]);
      m.p.headRoll = 0.25 * tw(t, F2.fair, F2.fair + 0.25) * (1 - down); m.gesture(down < 0.5 ? 'chin' : 'rest'); m.p.lean = 0.12 * down; const rel = tw(t, got + 0.15, got + 0.5); if (t > give - 0.1) m.reach('L', [lerp(1.6, 2.08, tw(t, give - 0.1, got) * (1 - rel)), 0.82, -0.45]); m.nod(t, got + 0.25, 1); m.apply();
      d.reset(t).idle(t, 0.25); serious(d); d.p.x = 2.62; d.p.z = -0.6; d.p.yaw = -0.85; d.p.sit = 1; d.p.headPitch = 0.12 * bump(t, got - 0.05, 0.3) - 0.18 * tw(t, got + 0.25, got + 0.5); d.p.mouth = 0.4 * bump(t, got - 0.2, 0.3); d.p.tail = t > got + 0.45 ? 1.3 : 0; d.apply();
      const has = t > got; if (has) { R.treat.position.copy(d.headWorld(0, -0.125, 0.27)); R.treat.rotation.set(0, d.p.yaw, 0); } else { const h = m.handWorld('L'); R.treat.position.set(h.x + 0.06, h.y + 0.03, h.z + 0.08); R.treat.rotation.set(0, 0.6, 0.2); } R.treat.visible = t > give - 0.2;
      S.ov.label({ text: 'to be fair…', x: 1540, y: 250, size: 104, t, t0: F2.fair - 0.05, t1: 3.6 });
    },
    sfx: [[0, 'swish', { gain: -7 }], [F2.fair - 0.05, 'pop'], [F2.nobody, 'ding', { gain: -5 }], [F2.broken - 0.75, 'rustle', { gain: -6 }], [F2.broken - 0.1, 'crunch', { gain: -5, pan: 0.3 }], [F2.broken + 0.35, 'tail_thump', { n: 3, gain: -4, pan: 0.3 }]],
    doc: { visual: 'On the wall: “days without a break-in: 2,190”. Mango reads it, has to give it to him, and hands over a treat. Label: “to be fair…”.', acting: 'Chin in hand, head tilt, eyebrows up; then a respectful nod. Biscuit accepts the bone with dignity – only the tail betrays him.', camera: 'Medium-wide, tilting down from chart to handover.', env: 'Living-room wall with the green safety chart.', audio: 'Label pop, a little ding on “nobody”, bone crunch, tail thumps.', transition: 'Hard cut on “Then comes the update”.' } },
];

// ───────────────────────── 3.3 ─────────────────────────
const T33b = at('3.3', "And here's") - 0.12, T33c = at('3.3', 'The meow') - 0.12, T33d = at('3.3', 'Your cat') - 0.3, T33e = at('3.3', 'to you') - 0.12, T33f = at('3.3', 'specifically') - 0.1, T33g = at('3.3', 'for years') - 0.1, T33h = at('3.3', 'Now you') - 0.12, T34a = bs('3.4') - 0.35;
const A3 = { up: at('3.3', 'update') - T33a, cat: at('3.3', 'Cat') - T33a };
const B3 = { fact: at('3.3', 'real fact') - T33b, never: at('3.3', 'never') - T33b, each: at('3.3', 'each other') - T33b };
const C3 = { meow: at('3.3', 'meow', 2) - T33c, use: at('3.3', 'use') - T33c, us: at('3.3', 'us.') - T33c };
const G3 = { years: at('3.3', 'years') - T33g };
const H3 = { hear: at('3.3', 'hear') - T33h };

/** the cat's chair, where the TV usually is out of the way */
function salon(S, o = {}) {
  const R = { set: rooms.livingRoom(S, { time: 'day', pizza: 0 }), cat: new Cat({ parent: S.scene }) }; R.set.table.visible = false; R.set.tvGroup.visible = false;
  R.chair = rooms.armchair({ parent: S.scene, pos: [1.35, 0, -0.45], rot: [0, -0.25, 0], color: 0x8a5bc4 });
  if (o.mango !== false) { R.mango = cast('mango'); S.scene.add(R.mango.root); R.ph = props.phone(); R.mango.attach(R.ph.root, 'handR', { pos: [0, 0.12, 0.05], rot: PH, scale: 1.25 }); }
  return R;
}
const CHAIR = [1.32, 0.445, -0.32];
const kitchen = (S) => { const R = { set: rooms.kitchen(S, { time: 'morning' }), mango: cast('mango'), cat: new Cat({ parent: S.scene }) }; R.set.laptop.visible = false; R.set.mug.visible = false; S.scene.add(R.mango.root); return R; };
const place = (r, x, y, z, yaw = 0) => { r.p.x = x; r.p.y = y; r.p.z = z; r.p.yaw = yaw; };
function tin(parent) { const g = group({ parent }), tex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#ff7b6b'; c.fillRect(0, 0, w, h); for (const x of [128, 384]) { txt(c, 'cat', x - 34, h / 2 + 4, 62, '#fff', 'center'); tr.paw(c, x + 58, h / 2, 60, '#ffe3b0', 0); } }); mesh(geo.cyl(0.1, 0.1, 0.12, 24), toon(0xffffff, { map: tex.tex }), { parent: g }); for (const y of [-0.06, 0.06]) mesh(geo.cyl(0.104, 0.104, 0.014, 24), toon(0xc9d0dc, { spec: 0.6 }), { parent: g, pos: [0, y, 0] }); const lid = group({ parent: g, pos: [0, 0.07, -0.1] }); mesh(geo.cyl(0.095, 0.095, 0.008, 24), toon(0xe3e8f0, { spec: 0.7 }), { parent: lid, pos: [0, 0, 0.1] }); g.lid = lid; return g; }
/** meow → human → food → meow … drawn by hand, k 0..3 */
function loopArt(S, t, t0, cx, cy) {
  const words = [['meow', -PI / 2], ['human', PI / 6], ['food', PI * 5 / 6]], r = 165;
  S.ov.add((c) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 3; i++) { const a0 = words[i][1] + [0.62, 0.42, 0.42][i], a1 = words[i][1] + PI * 2 / 3 - [0.42, 0.42, 0.62][i], k = tw(t, t0 + 0.22 + i * 0.36, t0 + 0.5 + i * 0.36, 0, 1, ease.out); if (k <= 0) continue; const e = lerp(a0, a1, k), X = cx + r * 1.12 * Math.cos(e), Y = cy + r * Math.sin(e), d = e + PI / 2;
      for (const [col, lw] of [['rgba(20,16,40,.6)', 24], ['#ffffff', 13]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.ellipse(cx, cy, r * 1.12, r, 0, a0, e); c.stroke(); c.beginPath(); c.moveTo(X - 40 * Math.cos(d - 0.6), Y - 40 * Math.sin(d - 0.6)); c.lineTo(X, Y); c.lineTo(X - 40 * Math.cos(d + 0.6), Y - 40 * Math.sin(d + 0.6)); c.stroke(); } }
    c.restore(); });
  words.forEach(([w, a], i) => S.ov.label({ text: w, x: cx + r * 1.12 * Math.cos(a), y: cy + r * Math.sin(a), size: 78, t, t0: t0 + i * 0.36, color: '#ffffff' }));
}
const drawUnread = (c, w, h, n, k) => { c.fillStyle = '#eef0fb'; c.fillRect(0, 0, w, h); c.fillStyle = '#141a33'; c.fillRect(0, 0, w, 150); txt(c, 'inbox', 36, 80, 74, '#fff'); tr.drawSpecies(c, 'cat', w / 2, 270, 190, '#7c6a9f'); txt(c, 'from: duchess', w / 2, 412, 62, '#1d1420', 'center');
  c.save(); c.translate(w / 2, 560); c.scale(1 + 0.16 * k, 1 + 0.16 * k); c.fillStyle = '#ef6f6c'; c.beginPath(); c.roundRect(-225, -78, 450, 156, 78); c.fill(); txt(c, n, 0, 6, 112, '#fff', 'center'); c.restore(); txt(c, 'unread', w / 2, 678, 56, '#5b607c', 'center');
  for (let i = 0; i < 3; i++) { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(24, 730 + i * 84, w - 48, 72, 18); c.fill(); txt(c, ['meow.', 'meow.', 're: meow.'][i], 50, 768 + i * 84, 42, '#1d1420'); } };

const s33 = [
  { id: '3.3a', start: T33a, build(S) { const R = salon(S, { mango: false }); R.phone = bigPhone(S, [0.6, 0.98, 1.05], [0, 0.12, 0.04], 0.41, 0.72); return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([1.02 + 0.06 * push, 1.1, 2.85 - 0.18 * push], [0.98 + 0.05 * push, 0.9, -0.4], 30);
      const open = tw(t, A3.cat - 0.05, A3.cat + 0.2), done = t > A3.cat - 0.32, c = R.cat; c.reset(t).idle(t, 0.5); place(c, ...CHAIR, -0.22); c.p.loaf = 1; c.p.lidU = 1; c.p.lidD = 0.2; c.p.blink = 0; c.p.headPitch = 0.12 - 0.1 * open; c.p.headTilt = 0.1 * open; c.apply();
      c.eyes[0].set(-0.35 * open, 0, lerp(1, 0.2, open), lerp(0.3, 0.05, open), 0.1, 1, 0, 1, 0.72);
      R.phone.draw((g, w, h) => tr.drawUpdate(g, w, h, { title: 'now speaks: cat', pct: done ? 1 : 0.02 + 0.93 * tw(t, 0.25, A3.cat - 0.4, 0, 1, ease.inOut) })); R.phone.root.position.y = 0.98 + 0.6 * -(1 - tw(t, -0.1, 0.3, 0, 1, ease.outBack)); R.phone.root.scale.setScalar(1 + 0.05 * bump(t, A3.cat - 0.32, 0.3));
      if (t > 0.4 && t < A3.cat - 0.3) tr.raw(S, t, { text: 'zzz', at: c.headWorld(0.1, 0.2, 0.1), t0: 0.45, t1: A3.cat - 0.55, size: 62, color: '#c9b8ff', side: 'right', seed: 4 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.3, 'purr', { dur: 2.4, gain: -5, pan: 0.4 }], [0.3, 'tr_think', { dur: 2.3, gain: -6 }], [A3.cat - 0.32, 'success'], [A3.cat + 0.02, 'bell_small', { pan: 0.4 }]],
    doc: { visual: 'The phone in the foreground: “now speaks: cat”, the bar creeping to done. Behind it, on a purple armchair, Duchess is asleep in a perfect loaf – and on “Cat”, opens exactly one eye.', acting: 'No movement at all except one eyelid and a millimetre of head tilt.', camera: 'Over-the-phone medium shot, slow push-in.', env: 'Living room, purple armchair.', audio: 'Purring, decoding ticks, the success arpeggio, one tiny bell.', transition: 'Cut to a quiet evening on “And here’s a real fact”.' } },
  { id: '3.3b', start: T33b,
    build(S) {
      const R = { set: N.hilltop(S, { time: 'sunset', tree: false }), a: new Cat({ parent: S.scene }), b: new Cat({ parent: S.scene, seed: 9, colors: { fur: 0x9aa3ad, dark: 0x6d7682, cream: 0xf4f1ea, line: 0x39414c } }) };
      const g = group({ parent: S.scene, pos: [0, 0, 0.1] }); for (let i = 0; i < 17; i++) mesh(geo.rbox(0.34, 0.86, 0.06, 0.03), toon([0xb9794a, 0xc98855, 0xad6e42][i % 3]), { parent: g, pos: [(i - 8) * 0.36, 0.43, 0.14] }); mesh(geo.rbox(6.3, 0.09, 0.5, 0.03), toon(0xd99b63), { parent: g, pos: [0, 0.89, 0] });
      S.stage.look({ exposure: 0xffffff, rim: 0.7 }); S.stage.light([-0.45, 0.55, 0.7], [0, 1, 0], 3); return R; },
    update(S, t, R) {
      R.set.update?.(t); const push = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([0.25 - 0.25 * push, 1.35, 4.5 - 1.15 * push], [0, 1.27 - 0.02 * push, 0], 30);
      const a = R.a, b = R.b, sb = (t0) => Math.max(0, bump(t, t0, 0.9)); a.reset(t).idle(t, 0.5); b.reset(t).idle(t, 0.5); place(a, -0.42, 0.935, 0.08, 0.16); place(b, 0.5, 0.935, 0.08, -0.16);
      const lookB = tw(t, 1.7, 2.0) * (1 - tw(t, 3.5, 3.9)), lookA = tw(t, 2.4, 2.75) * (1 - tw(t, 3.9, 4.3));
      a.p.headYaw = 0.75 * lookA; a.p.lookX = 0.5 * lookA; b.p.headYaw = -0.75 * lookB; b.p.lookX = -0.5 * lookB; a.p.blink = -1; a.p.lidU = lerp(0.43, 1, Math.max(sb(0.7), sb(2.8), sb(4.7))); b.p.lidU = lerp(0.3, 1, sb(3.0)); b.p.lidTilt = 0; a.p.tail = 1 + 2.5 * bump(t, 4.2, 0.6); b.p.tail = 1 + 3 * bump(t, 1.2, 0.6); a.apply(); b.apply();
      tr.fact(S, t, { kind: 'real', text: 'real today', corner: 'tr', t0: B3.fact }); S.ov.label({ text: '(silence)', x: 960, y: 215, size: 100, t, t0: B3.never - 0.05, t1: S.dur - 0.25 });
    },
    sfx: [[0, 'cricket', { gain: -4 }], [B3.fact, 'pop', { gain: -6 }], [1.6, 'cricket', { gain: -8 }], [3.1, 'cricket', { gain: -6, pitch: 1 }], [B3.never - 0.05, 'pop', { gain: -9 }], [4.9, 'cricket', { gain: -5 }]],
    doc: { visual: 'Sunset. Duchess and a grey neighbour cat sit side by side on a garden fence in complete silence. Pill “real today”. Label: “(silence)”.', acting: 'A tail flick. One glance, one glance back, a slow blink each, and both look away again. Not a sound.', camera: 'Very slow push-in on a symmetrical two-shot.', env: 'Garden fence, layered hills, evening sky.', audio: 'Only crickets.', transition: 'Cut to the kitchen on “The meow”.' } },
  { id: '3.3c', start: T33c, build(S) { const R = kitchen(S); R.tin = tin(S.scene); R.fork = null; return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([-0.3, 1.1, 4.25 - 0.2 * push], [-0.3, 0.84, 0], 30);
      const c = R.cat, m = R.mango, w = tw(t, 0, 0.42, 0, 1, ease.out), open = C3.meow + 0.42; c.reset(t).idle(t, 0.5); place(c, lerp(-1.3, -0.3, w), 0, 0.45, lerp(1.3, 0.95, tw(t, 0.35, 0.5))); if (w < 0.99) c.walk(w * 3, 1 - tw(t, 0.32, 0.45)); c.p.headPitch = -0.34 * tw(t, 0.35, 0.55); c.p.headYaw = 0.1; c.p.mouth = bump(t, C3.meow, 0.4); c.p.lidU = lerp(0.3, 0.92, tw(t, C3.us, C3.us + 0.3)); c.apply();
      m.reset(t).idle(t); place(m, 0.62, 0, 0.1, -0.55); m.mood([[0, 'neutral'], [C3.meow + 0.08, 'surprise'], [open, 'pleased'], [C3.us + 0.1, 'proud']], t); if (t < open + 0.3) m.lookAt([-0.3, 0.55, 0.45]); else { m.p.lookY = -0.5; m.p.lookX = -0.3; } m.gesture('holdBoth'); const up = tw(t, C3.meow + 0.1, open - 0.08, 0, 1, ease.outBack); m.p.handL = [0.2, lerp(-0.05, 0.2, up), lerp(0.1, 0.42, up)]; m.p.handR = [-0.2, lerp(-0.05, 0.16, up), lerp(0.1, 0.42, up)]; m.p.squash -= 0.05 * bump(t, open, 0.25); m.apply();
      const l = m.handWorld('L'), r = m.handWorld('R'); R.tin.position.set((l.x + r.x) / 2, (l.y + r.y) / 2 + 0.06, (l.z + r.z) / 2 + 0.05); R.tin.visible = up > 0.1; R.tin.scale.setScalar(1.5); R.tin.lid.rotation.x = -2.6 * pop(t, open, 0.2);
      tr.raw(S, t, { text: 'meow.', at: c.headWorld(0, -0.05, 0.18), t0: C3.meow, t1: C3.meow + 1.0, size: 84, side: 'left', seed: 3, dy: -50 });
      loopArt(S, t, C3.meow + 0.55, 430, 395); tr.fact(S, t, { kind: 'real', text: 'real today', corner: 'tr', t0: -1 }); S.ov.label({ text: 'works every time', x: 500, y: 850, size: 84, t, t0: C3.us - 0.05 });
    },
    sfx: [[0, 'bell_small', { gain: -4 }], [C3.meow, 'meow'], [C3.meow + 0.42, 'cork'], [C3.meow + 0.55, 'scribble', { gain: -6 }], [C3.meow + 0.95, 'scribble', { gain: -6, pitch: 2 }], [C3.us - 0.05, 'pop']],
    doc: { visual: 'Kitchen. Duchess walks up to Mango, stares upward and delivers one precise “meow.” – he instantly opens a tin. A hand-drawn loop appears: “meow → human → food”. Label: “works every time”. The “real today” pill stays.', acting: 'She closes her eyes in quiet satisfaction; he presents the tin like a trained seal and is proud of it.', camera: 'Medium two-shot, slight push-in, room on the left for the loop.', env: 'The yellow kitchen in the morning.', audio: 'Collar bell, one meow, a tin popping open, marker strokes.', transition: 'Cut to 5 a.m.' } },
  { id: '3.3d', start: T33d, build(S) { const R = { set: rooms.bedroom(S, { time: 'night' }), mango: cast('mango'), cat: new Cat({ parent: S.scene }) }; S.scene.add(R.mango.root); R.set.bump.visible = false; S.stage.look({ exposure: 0xffffff }); return R; },
    update(S, t, R) {
      S.stage.cam([2.55 - 0.05 * t, 1.95, 0.85 - 0.08 * t], [0.25, 0.98, -0.6], 34); R.set.setClock(5, 2, t, false);
      const m = R.mango, c = R.cat; m.reset(t).idle(t, 0.3); R.set.lieOn(m, 0); m.mood([[0, 'asleep'], [0.42, 'shock'], [0.95, 'exhausted']], t); m.gesture('rest'); m.apply();
      c.reset(t).idle(t, 0.3); place(c, 0.02, 0.93, -0.12, PI - 0.75); c.p.headPitch = 0.12; c.p.mouth = bump(t, 0.36, 0.45); c.p.lidU = 0.25; c.p.headYaw = 0.05; c.apply();
      tr.raw(S, t, { text: 'meow.', at: c.headWorld(0, 0, 0.16), t0: 0.36, size: 92, side: 'right', seed: 5, dy: -70 }); ui.tag(S, t, { text: '05:02', icon: null, bg: '#2a2d45', color: '#ff8f6b', x: 1600, y: 250, t0: 0.05, size: 76 });
    },
    sfx: [[0, 'snore', { gain: -9 }], [0.36, 'meow'], [0.05, 'tick', { n: 2, gain: -6 }]],
    doc: { visual: '05:02 in the morning. Duchess sits on the sleeping Mango’s chest, nose to nose: “meow.”', acting: 'His eyes fly open; hers do not change.', camera: 'High three-quarter over the bed.', env: 'Moonlit bedroom, alarm clock on the nightstand.', audio: 'Half a snore, clock ticks, a meow.', transition: 'Fast cut.' } },
  { id: '3.3e', start: T33e,
    build(S) { const rm = rooms.room(S, { w: 8, wallZ: -1.2, wall: 0x4aa3a0, wall2: 0x3d8b89, floor: 'wood', light: { focus: [0, 0.6, 0], size: 3 } }), R = { cat: new Cat({ parent: S.scene }) }; R.door = rooms.door({ parent: S.scene, pos: [-0.1, 0, -1.19], color: 0xfff2dc, frame: 0xffffff, outside: false, open: 0 });
      const tex = canvasTex(512, 200, (c, w, h) => { c.fillStyle = '#e8453c'; c.fillRect(0, 0, w, h); txt(c, 'occupied', w / 2, h / 2 + 4, 104, '#fff', 'center'); }); R.sign = group({ parent: S.scene, pos: [-0.1, 1.28, -0.97] }); mesh(geo.rbox(0.6, 0.26, 0.03, 0.02), toon(0xffffff), { parent: R.sign }); mesh(geo.plane(0.55, 0.215), toon(0xffffff, { map: tex.tex, flat: 0.8, rim: 0 }), { parent: R.sign, pos: [0, 0, 0.02], cast: false });
      glow(0xfff0b0, 0.9, 0.3, { parent: S.scene, pos: [-0.1, 0.04, -1.0] }); rooms.plant({ parent: S.scene, pos: [1.25, 0, -0.85], kind: 'bush' }); rooms.rug({ parent: S.scene, pos: [-0.1, 0, -0.2], w: 1.7, d: 0.9, color: 0xffc857, color2: 0xffe3a0 }); return R; },
    update(S, t, R) {
      S.stage.cam([0.75, 0.8, 3.1 - 0.12 * t], [0.12, 0.8, -0.8], 32); const c = R.cat; c.reset(t).idle(t, 0.3); place(c, 0.32, 0, -0.35, -1.4); c.p.headPitch = -0.3; c.p.headYaw = 0.15; c.p.mouth = bump(t, 0.2, 0.4); c.p.lidU = 0.25; c.apply(); R.sign.rotation.z = 0.12 * wobble(t, 0.45, 4, 4);
      tr.raw(S, t, { text: 'meow.', at: c.headWorld(0, 0, 0.16), t0: 0.2, size: 92, side: 'left', seed: 7, dy: -20 });
    },
    sfx: [[0.2, 'meow', { pitch: -1 }], [0.45, 'splash', { gain: -14 }], [0.45, 'bonk', { gain: -12 }]],
    doc: { visual: 'A closed bathroom door with an “occupied” sign, light under the gap. Duchess in front of it: “meow.”', acting: 'She addresses the door as if it were staff; the sign jumps.', camera: 'Low, frontal.', env: 'Teal hallway.', audio: 'A slightly firmer meow, a startled splash behind the door.', transition: 'Fast cut.' } },
  { id: '3.3f', start: T33f, build(S) { const R = kitchen(S); R.bowl = K.petBowl({ parent: S.scene, pos: [-0.3, 0, 0.95], name: 'duchess', color: 0x7a5bd0, food: 1, scale: 1.35 }); return R; },
    update(S, t, R) {
      S.stage.cam([-0.1, 0.5, 4.3 - 0.15 * t], [-0.05, 0.74, 0], 30); const c = R.cat, m = R.mango; R.bowl.setFood(1); c.reset(t).idle(t, 0.3); place(c, -0.75, 0, 0.6, 0.85); c.p.headPitch = -0.3; c.p.mouth = bump(t, 0.1, 0.4); c.p.lidU = 0.25; c.apply();
      m.reset(t).idle(t); place(m, 0.68, 0, 0.2, -0.45); m.mood([[0, 'confused'], [0.4, 'worried']], t); m.lookAt([-0.75, 0.6, 0.6]); m.pointAt([-0.3, 0.1, 0.95], 'R'); m.apply();
      tr.raw(S, t, { text: 'meow.', at: c.headWorld(0, 0, 0.16), t0: 0.08, size: 92, side: 'left', seed: 9, dy: -70 });
    },
    sfx: [[0.08, 'meow', { pitch: 1 }], [0.35, 'squeak', { gain: -8 }]],
    doc: { visual: 'The kitchen floor: a bowl marked “duchess”, already heaped with food. She sits beside it: “meow.”', acting: 'Mango points at the full bowl with both eyebrows; she does not look at it.', camera: 'Floor-level, wide.', env: 'Kitchen.', audio: 'Third meow, rising.', transition: 'Fast cut to the phone.' } },
  { id: '3.3g', start: T33g, build(S) { const R = salon(S); R.set.tvGroup.visible = false; R.phone = bigPhone(S, [-0.72, 1.12, 1.6], [0, 0.1, 0.03], 0.55, 1.0); return R; },
    update(S, t, R) {
      S.stage.cam([-0.1, 1.15, 4.0 - 0.1 * t], [-0.1, 1.05, 0], 30); R.cat.root.visible = false; R.chair.visible = false; const m = R.mango, n = t < G3.years ? Math.floor(lerp(7300, 9999, t / G3.years)).toLocaleString('en-US') : '9,999+';
      R.phone.draw((c, w, h) => drawUnread(c, w, h, n, bump(t, G3.years, 0.3))); R.ph.root.visible = false;
      m.reset(t).idle(t); place(m, 0.62, 0, 0.35, -0.4); m.mood([[0, 'confused'], [G3.years + 0.02, 'shock'], [G3.years + 0.65, 'sheepish']], t); m.lookAt([-0.5, 1.15, 1.6]); if (t > G3.years) m.gesture('cheeks'); m.p.squash -= 0.05 * bump(t, G3.years, 0.25); m.apply();
    },
    sfx: [[0, 'swish', { gain: -5 }], [0.02, 'type_on', { gain: -6 }], [G3.years, 'notify'], [G3.years + 0.04, 'pop', { pitch: 4 }]],
    doc: { visual: 'A phone inbox: “from: duchess – unread: 9,999+”.', acting: 'Beside it, Mango works out what that means and grabs his cheeks.', camera: 'Phone in the foreground, Mango on the right.', env: 'Living room.', audio: 'Rolling counter, notification bell.', transition: 'Cut on “Now”.' } },
  { id: '3.3h', start: T33h, build: (S) => salon(S),
    update(S, t, R) {
      const k = tw(t, 0.95, 1.6, 0, 1, ease.inOut); S.stage.cam([lerp(0.15, 1.1, k), lerp(1.3, 1.08, k), lerp(4.5, 2.25, k) - 0.03 * t], [lerp(0.05, 1.25, k), lerp(0.88, 0.94, k), -0.3], 31);
      const m = R.mango, c = R.cat; m.reset(t).idle(t); seat(m, 0.35); m.p.yaw = SY + 0.45 * tw(t, 0.1, 0.4); m.p.y += 0.12 * (1 - tw(t, 0, 0.2, 0, 1, ease.outBounce)); m.mood([[0, 'worried'], [0.5, 'determined']], t); m.lookAt([CHAIR[0], 0.95, CHAIR[2]]); const br = bump(t, 0.25, 0.5); m.p.squash += 0.06 * br; m.gesture('holdR'); if (t > 0.6) m.reach('R', [0.1, lerp(0.6, 0.98, tw(t, 0.6, 0.9, 0, 1, ease.outBack)), 0.3]); m.apply();
      const nar = tw(t, 1.75, 2.0); c.reset(t).idle(t, 0.4); place(c, ...CHAIR, lerp(-0.7, -0.15, k)); c.p.blink = 0; c.p.lidU = lerp(0.36, 0.6, nar); c.p.lidD = lerp(0.08, 0.34, nar); c.p.lidTilt = lerp(0.1, 0.24, nar); c.p.headPitch = 0.08 * nar; c.apply();
      R.ph.redraw((g, w, h) => tr.drawLive(g, w, h, { from: 'cat', state: 'listening', t }));
      tr.listen(S, t, { at: c.headWorld(0, 0.02, 0), r: lerp(95, 215, k), t0: 0.85 }); tr.chip(S, t, { from: 'cat', at: c.headWorld(0, 0.5, 0), t0: 1.45, state: 'listening', size: 46 });
    },
    sfx: [[0.02, 'pat', { gain: -3 }], [0.25, 'gulp', { gain: -4 }], [0.85, 'tr_listen'], [1.45, 'pop', { gain: -8 }], [1.5, 'heartbeat', { gain: -4 }]],
    doc: { visual: 'Mango sits down opposite Duchess, braces himself and raises the phone. The brackets lock on: “cat · listening…”.', acting: 'He takes a big breath; she narrows her eyes.', camera: 'Two-shot that glides past him into a close-up of the cat.', env: 'Living room; sofa versus armchair.', audio: 'Gulp, listening bloop, one heartbeat.', transition: 'Cut to her first words.' } },
];

// ───────────────────────── 3.4 ─────────────────────────
const T34b = at('3.4', 'I knocked') - 0.3, T34c = at('3.4', 'to see') - 0.06, T34d = at('3.4', "I'm not") - 0.2, T34e = at('3.4', 'You wanted') - 0.12, T34f = at('3.4', 'Nobody') - 0.12, T34g = at('3.4', 'it was a') - 0.08;
const A4 = { the: at('3.4', 'The service') - T34a, slow: at('3.4', 'slow') - T34a };
const B4 = { i: at('3.4', 'I knocked') - T34b, off: at('3.4', 'off the') - T34b }; B4.fall = B4.off + 0.05;
const C4 = { face: at('3.4', 'face') - T34c };
const D4 = { im: at('3.4', "I'm not") - T34d, stuck: at('3.4', 'stuck') - T34d, live: at('3.4', 'I live') - T34d, box: at('3.4', 'box') - T34d };
const E4 = { think: at('3.4', 'thinking') - T34e };
const G4 = { perf: at('3.4', 'performance') - T34g, rev: at('3.4', 'review') - T34g };
const specs = (cat) => cat.attach(props.glasses(), 'head', { pos: [0, -0.15, 0.17], scale: 0.86 });
const FORM = [['dinner punctuality', 'poor'], ['lap availability', 'inconsistent'], ['overall', '2 / 5 (may stay)']];
const drawReview = (c, w, h, t, ts) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a5bd0'; c.fillRect(0, 0, w, 176); txt(c, 'annual review:', 40, 58, 58, '#e6dcff'); txt(c, 'human', 40, 126, 78, '#fff');
  FORM.forEach(([a, b], i) => { const y = 206 + i * 214, on = t > ts[i], k = clamp((t - ts[i]) / 0.12); c.fillStyle = i === 2 ? '#fff0c4' : '#f3ecdf'; c.beginPath(); c.roundRect(26, y, w - 52, 194, 26); c.fill(); txt(c, a, 54, y + 54, 50, '#5b607c'); if (on) { c.save(); c.globalAlpha = k; txt(c, b, 54, y + 132, i === 2 ? 66 : 74, i === 2 ? '#1d1420' : '#d8433f'); c.restore(); tr.paw(c, w - 88, y + (i === 2 ? 56 : 128), 84 * (1 + 0.9 * (1 - k)), '#7a5bd0', -0.2); } }); };

const s34 = [
  { id: '3.4a', start: T34a,
    build(S) { const R = kitchen(S); R.bowl = K.petBowl({ parent: S.scene, pos: [1.22, 0, 0.62], name: 'duchess', color: 0x7a5bd0, scale: 1.3 }); R.bag = K.kibbleBag({ label: 'cat food', color: 0x3d8bd6, sub: '' }); R.mango.attach(R.bag, 'body', { pos: [0, 0.1, 0.46], scale: 1 }); rooms.wallClock({ time: [6, 1], r: 0.36, color: 0xe8453c, parent: S.scene, pos: [2.62, 2.0, -1.58] });
      R.bits = Array.from({ length: 12 }, () => mesh(geo.sphere(0.03, 8, 6), toon(0xa8683a), { parent: S.scene })); return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([1.45, 1.2, 4.85 - 0.25 * push], [1.45, 0.97, -0.3], 31);
      const c = R.cat, m = R.mango, clock = tw(t, 0.02, 0.2) * (1 - tw(t, 0.62, 0.8)), pour = A4.slow + 0.02; c.reset(t).idle(t, 0.4); place(c, 1.95, 0, 0.4, -0.35); c.p.headYaw = lerp(-0.55, 0.95, clock); c.p.headPitch = -0.3 * clock - 0.18 * (1 - clock); c.p.lookX = lerp(-0.4, 0.4, clock); c.p.mouth = 0.35 * Math.abs(Math.sin(t * 9)) * (t > A4.the && t < A4.slow + 0.4 ? 1 : 0); c.p.lidU = 0.5; c.apply();
      const run = tw(t, 0.45, pour - 0.12, 0, 1, ease.inOut); m.reset(t).idle(t); place(m, lerp(-1.7, 0.5, run), 0, 0.35, lerp(0.4, 0.95, tw(t, 0.4, 0.6))); if (run > 0 && run < 1) m.walk(run * 3, 1); m.mood([[0, 'surprise'], [0.6, 'scared'], [pour + 0.45, 'sheepish']], t); m.gesture('carry'); m.p.sweat = 1; m.lookAt(t > pour ? [1.22, 0.2, 0.62] : [1.95, 0.7, 0.4]); const tip = tw(t, pour - 0.1, pour + 0.1); m.p.lean = 0.16 * tip; m.attach(R.bag, 'body', { pos: [0, 0.1 + 0.32 * tip, 0.46 - 0.02 * tip], rot: [2.05 * tip, 0, 0], scale: 1 }); m.apply();
      R.bowl.setFood(0.9 * tw(t, pour + 0.15, pour + 0.8)); R.bits.forEach((b, i) => { const u = (t - pour - 0.06 - i * 0.05) / 0.22; b.visible = u > 0 && u < 1; b.position.set(1.17 + (hash(i) - 0.5) * 0.12, lerp(0.62, 0.1, u * u), 0.62 + (hash(i + 9) - 0.5) * 0.12); });
      tr.say(S, t, { text: 'the service here is slow.', from: 'cat', at: top(c, 0.27), t0: A4.the - 0.4, side: 'up', dy: -30, maxWidth: 520 });
    },
    sfx: [[A4.the, 'tr_ding'], [0.05, 'tick', { n: 2, gain: -3, pan: 0.4 }], [0.5, 'footstep', { n: 4, gain: -5 }], [A4.slow + 0.05, 'kibble', { gain: -2 }]],
    doc: { visual: 'Duchess beside her empty bowl. The wall clock says one minute past six. “the service here is slow.” Mango scrambles in with the kibble and pours.', acting: 'She looks at the clock, then at him – nothing else moves. He runs, sweating, bowing over the bag.', camera: 'Medium-wide, slow push-in.', env: 'Kitchen with a big red wall clock.', audio: 'Clock ticks, translation ding, panicked steps, kibble pouring.', transition: 'Cut on the breath.' } },
  { id: '3.4b', start: T34b,
    build(S) { const R = kitchen(S); rooms.diningTable({ parent: S.scene, pos: [0, 0, 0.1], w: 1.8, d: 0.95, h: 0.66 }); const g = R.glass = group({ parent: S.scene }); mesh(geo.cyl(0.085, 0.068, 0.24, 24), toon(0xbfe9ff, { transparent: true, opacity: 0.55, spec: 0.8, shin: 40, rim: 0.8 }), { parent: g, pos: [0, 0.12, 0] }); mesh(geo.cyl(0.076, 0.066, 0.15, 24), toon(0x5fb8f0, { transparent: true, opacity: 0.8 }), { parent: g, pos: [0, 0.085, 0] }); return R; },
    update(S, t, R) {
      S.stage.cam([0.72, 1.22, 3.85 - 0.12 * t], [0.72, 0.98, 0], 31); const c = R.cat, m = R.mango, f = B4.fall, ph = kf(t, [[0.12, 0], [0.42, 0.35, ease.inOut], [0.6, 0.35], [f, 1, ease.inOut]]);
      c.reset(t).idle(t, 0.2); place(c, 0.12, 0.665, 0.1, 1.12); const back = tw(t, f + 0.12, f + 0.35); c.p.swipe = tw(t, 0, 0.12, 0.6, 1) * (1 - back); c.p.paw = [0, -0.1 * (1 - back), 0.24 * ph * (1 - back)]; c.p.lidU = 0.46; c.p.blink = 0; c.p.headYaw = 0.28; c.p.lookX = 0.35; c.p.headPitch = -0.05; c.apply();
      const gx = 0.62 + 0.27 * ph, u = Math.max(0, t - f); R.glass.position.set(gx + 0.55 * u, 0.665 - 4.9 * u * u, 0.27); R.glass.rotation.z = -3.2 * u - 0.05 * bump(t, f - 0.15, 0.2); R.glass.visible = u < 0.36;
      m.reset(t).idle(t); place(m, 1.62, 0, 0.0, -0.75); m.mood([[0, 'suspicious'], [0.35, 'worried'], [f - 0.2, 'scared'], [f + 0.05, 'shock']], t); m.lookAt(t > f - 0.25 ? [0.95, 0.5 - 0.3 * clamp(u * 3), 0.3] : [0.5, 0.95, 0.3]); if (t > f - 0.35) m.reach('R', [1.12, 0.72, 0.28]); m.apply();
      tr.say(S, t, { text: 'i knocked the glass off the table to see what your face would do.', from: 'cat', at: top(c, 0.27), t0: B4.i - 0.3, decode: 0.2, side: 'up', dy: 10, size: 46, maxWidth: 760 });
    },
    sfx: [[0.1, 'scrape', { gain: -7 }], [B4.i, 'tr_ding'], [B4.fall - 0.35, 'scrape', { gain: -4, pitch: 2 }], [B4.fall + 0.02, 'clink'], [B4.fall + 0.36, 'impact', { gain: -14 }], [B4.fall + 0.36, 'clink', { pitch: 5, gain: 2 }], [B4.fall + 0.42, 'clink', { pitch: 9 }], [B4.fall + 0.36, 'music_stop', { dur: 1.5 }]],
    doc: { visual: 'Duchess on the table next to a glass of water. Holding eye contact, she pushes it – slowly, with one paw – over the edge. “i knocked the glass off the table to see what your face would do.”', acting: 'Half-lidded, unhurried; the paw pauses once. Mango reaches too late.', camera: 'Locked-off medium two-shot, barely creeping.', env: 'Kitchen table.', audio: 'Glass scraping on wood, a clink, a crash – and the music stops.', transition: 'Cut to the face.' } },
  { id: '3.4c', start: T34c, build(S) { const R = kitchen(S); return R; },
    update(S, t, R) {
      R.cat.root.visible = false; const m = R.mango, push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.3, 1.02, 3.5 - 0.35 * push], [0.05, 1.0, 0], 24);
      m.reset(t).idle(t, 0.3); place(m, 0.42, 0, 0, -0.22); m.mood([[0, 'shock'], [C4.face + 0.45, 'sad']], t); m.p.handL = [0.34, 0.3, 0.34]; m.p.handR = [-0.34, 0.3, 0.34]; m.p.gripL = m.p.gripR = 'open'; m.p.squash -= 0.05 * bump(t, 0, 0.25); m.p.lookX = -0.35; m.p.lookY = t < C4.face ? -0.6 : 0; m.p.headRoll = 0.03 * Math.sin(t * 24) * tw(t, C4.face, C4.face + 0.3); m.apply();
      ui.flash(S, t, C4.face - 0.03, 0.25, '#ffffff');
      const k = tw(t, C4.face - 0.03, C4.face + 0.1); if (k > 0) S.ov.add((c) => { const [x, y] = S.stage.project(m.headWorld(0, 0, 0.2)), s = lerp(560, 430, k); c.save(); c.strokeStyle = '#fff'; c.lineWidth = 12; c.lineCap = 'round'; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(x + a * s, y + b * (s * 0.86 - 90)); c.lineTo(x + a * s, y + b * s * 0.86); c.lineTo(x + a * (s - 90), y + b * s * 0.86); c.stroke(); } c.restore(); });
      tr.say(S, t, { text: 'i knocked the glass off the table to see what your face would do.', from: 'cat', at: [70, 760], t0: -1, decode: 0, side: 'up', size: 50, maxWidth: 440 });
    },
    sfx: [[0.02, 'crowd_gasp', { gain: -12 }], [C4.face - 0.02, 'shutter'], [C4.face + 0.35, 'whine', { gain: -10 }]],
    doc: { visual: 'Insert: Mango’s face – exactly the face she wanted, framed and snapped like a photo.', acting: 'Open-mouthed shock that crumples into a trembling lip.', camera: 'Tight close-up, pushing in; white photo corners snap around him on “face”.', env: 'Kitchen, soft.', audio: 'Silence, a camera click, the smallest whimper.', transition: 'Cut to the box.' } },
  { id: '3.4d', start: T34d,
    build(S) { const R = salon(S); R.chair.visible = false; R.ph.root.visible = false; R.box = K.cardboardBox({ parent: S.scene, pos: [0.75, 0, 0.7], rot: [0, -0.12, 0], w: 0.38, h: 0.27, d: 0.34, label: '' }); const p = R.paw = group({ parent: S.scene, pos: [0.86, 0.2, 0.86], rot: [1.15, 0, -0.25] }); mesh(geo.capsule(0.042, 0.13, 6, 14), toon(0x7c6a9f, { rim: 1 }), { parent: p, pos: [0, 0.05, 0] }); mesh(geo.sphere(1, 16, 12), toon(0xf6ead8, { rim: 0.7 }), { parent: p, pos: [0, 0.15, 0], scale: [0.052, 0.065, 0.045] }); return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([0.45 + 0.05 * push, 1.0, 4.25 - 0.35 * push], [0.36 + 0.06 * push, 0.76, 0.5], 31); const c = R.cat, m = R.mango;
      c.reset(t).idle(t, 0.3); place(c, 0.75, 0.03, 0.67, -0.12); c.p.squash = 0.96; c.p.blink = 0; c.p.lidU = lerp(0.42, 0.95, bump(t, D4.box + 0.35, 0.7)); c.p.headYaw = -0.5 * tw(t, 0.1, 0.3) * (1 - tw(t, D4.live - 0.1, D4.live + 0.15)); c.p.headPitch = -0.12; const sp = (a, b) => (t > a && t < b ? 0.3 * Math.abs(Math.sin(t * 9)) : 0); c.p.mouth = sp(D4.im, D4.stuck + 0.3) + sp(D4.live, D4.box + 0.5); c.apply(); c.tail.mesh.visible = false; c.tailTip.visible = false; c.legs.forEach((l) => { l.paw.visible = false; });
      R.paw.rotation.z = -0.25 + 0.1 * Math.sin(t * 2); const sh = 0.03 * wobble(t, 0.05, 9, 4); R.box.rotation.z = sh;
      m.reset(t).idle(t); place(m, -0.28, 0, 0.45, 0.7); const h = 1 - tw(t, D4.stuck, D4.stuck + 0.25); m.mood([[0, 'worried'], [D4.stuck, 'confused'], [D4.box, 'deadpan']], t); m.p.lean = 0.2 * h; m.lookAt([0.75, 0.55, 0.7]); if (h > 0.4) { m.reach('L', [0.42, 0.45, 0.75]); m.reach('R', [0.3, 0.45, 0.8]); } else if (t > D4.box - 0.1) m.gesture('shrug'); m.apply();
      const two = t > D4.live - 0.4; tr.say(S, t, { text: two ? 'i live in this box now.' : "i'm not stuck.", from: 'cat', at: top(c, 0.27), t0: two ? D4.live - 0.4 : D4.im - 0.2, decode: two ? 0.28 : 0.15, side: 'right', dy: -30, maxWidth: 560, seed: two ? 2 : 1 });
    },
    sfx: [[0.02, 'rustle'], [D4.im + 0.12, 'tr_ding'], [D4.stuck, 'swish', { gain: -9 }], [D4.live, 'tr_ding'], [D4.box + 0.3, 'purr', { dur: 0.8, gain: -4 }]],
    doc: { visual: 'Duchess is wedged into a cardboard box far too small for her, one paw sticking out over the edge. “i’m not stuck.” → “i live in this box now.”', acting: 'Total dignity; she lifts her chin and closes her eyes. Mango reaches in to help, freezes, withdraws and shrugs.', camera: 'Low, slow push-in toward the box.', env: 'Living-room rug.', audio: 'Cardboard creak, two dings, a purr.', transition: 'Cut on “You wanted to know”.' } },
  { id: '3.4e', start: T34e, build: (S) => living(S, { corn: false }),
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut); camSL(S, [0.35, 1.1, 4.5 - 0.5 * push], [0.25, 0.84, 0], 30); const m = R.mango, d = R.dog, pw = tw(t, 0.55, 0.85, 0, 1, ease.outBack);
      m.reset(t).idle(t, 0.4); seat(m, -0.1); m.express('exhausted'); m.p.lidU = 0.1; m.mood([[0, 'awkward'], [E4.think, 'deadpan']], t); m.gesture('rest'); m.p.handR = [-0.3, 0.02, 0.32]; m.p.handL = [0.3, 0.05, 0.2]; m.p.lean = -0.05; m.p.blink = bump(t, 1.25, 0.3); m.p.y -= 0.02 * bump(t, 0.8, 0.25); m.apply();
      d.reset(t).idle(t); put(d, 0.62, 0, 0.72, -0.95); d.p.sit = 1; d.express('sad'); d.p.pawFR = [0, 0.5 * pw, 0.3 * pw]; d.p.headPitch = -0.12; d.p.headTilt = 0.16 * pw; d.p.tail = 0.4; d.p.lookX = -0.3; d.p.lookY = 0.2; d.apply();
    },
    sfx: [[0.05, 'wind', { dur: 1.9, gain: -12 }], [0.8, 'pat', { gain: 0 }], [1.1, 'whine', { gain: -9 }]],
    doc: { visual: 'Mango on the sofa, phone lowered, staring a thousand yards into the distance. Biscuit lays a consoling paw on his knee.', acting: 'One slow blink from Mango; Biscuit’s brows and ears say everything. No translation needed.', camera: 'Slow push-in on the two of them.', env: 'Sofa, afternoon.', audio: 'A hollow breeze, a soft pat, a tiny whine.', transition: 'Hard cut to the meeting.' } },
  { id: '3.4f', start: T34f,
    build(S) { const R = kitchen(S); rooms.diningTable({ parent: S.scene, pos: [-0.15, 0, 0], w: 1.7, d: 0.9, h: 0.66 }); rooms.stool({ parent: S.scene, pos: [1.2, 0, 0.1], h: 0.24 }); specs(R.cat); R.clip = props.clipboard({ parent: S.scene, pos: [0.12, 0.88, 0.16], rot: [0.25, -1.9, 0], scale: 1.15 }); R.mugc = props.mug({ parent: S.scene, pos: [-0.7, 0.76, 0.25], color: 0x7a5bd0 }); return R; },
    update(S, t, R) {
      S.stage.cam([0.4, 1.3, 4.3 - 0.2 * t], [0.38, 0.86, 0], 30); const c = R.cat, m = R.mango; c.reset(t).idle(t, 0.3); place(c, -0.32, 0.665, 0.02, 1.0); c.p.headPitch = 0.1 - 0.12 * tw(t, 0.4, 0.6); c.p.lidU = 0.5; c.p.lidD = 0.15; c.apply();
      m.reset(t).idle(t); rooms.sitAt(m, { pos: [1.2, 0.24, 0.12], yaw: -0.8 }); m.mood([[0, 'awkward'], [0.5, 'worried']], t); m.p.handL = [0.1, 0.06, 0.32]; m.p.handR = [-0.1, 0.06, 0.32]; m.p.sweat = 1; m.lookAt([-0.32, 1.2, 0.02]); m.p.squash = 0.95; m.apply();
    },
    sfx: [[0, 'paper', { gain: -3 }], [0.15, 'tick', { n: 2, gain: -4 }], [0.45, 'gulp', { gain: -3, pan: 0.3 }]],
    doc: { visual: 'The kitchen table as an HR meeting: Duchess, in reading glasses, behind a clipboard; Mango on a very low stool opposite.', acting: 'She looks up over the glasses; he sits small, hands in his lap, sweating.', camera: 'Classic interview two-shot.', env: 'Kitchen table, one mug.', audio: 'Paper, clock, gulp.', transition: 'Cut to the form on “it was a performance review”.' } },
  { id: '3.4g', start: T34g, end: END_T,
    build(S) { const R = kitchen(S); rooms.diningTable({ parent: S.scene, pos: [0.35, 0, -0.1], w: 1.5, d: 0.9, h: 0.66 }); rooms.stool({ parent: S.scene, pos: [1.5, 0, 0.1], h: 0.24 }); specs(R.cat); R.tex = canvasTex(740, 860, null, { dynamic: true }); const g = R.page = group({ parent: S.scene, pos: [-0.58, 1.06, 0.95], scale: 0.86, rot: [0, 0.1, 0.03] }); mesh(geo.rbox(1.06, 1.26, 0.04, 0.03), toon(0x8a5a36), { parent: g, pos: [0, 0, -0.03] }); mesh(geo.plane(0.98, 1.139), toon(0xffffff, { map: R.tex.tex, flat: 0.9, rim: 0 }), { parent: g, pos: [0, -0.03, 0], cast: false }); mesh(geo.rbox(0.34, 0.08, 0.07, 0.02), toon(0xb9c0cf, { spec: 0.5 }), { parent: g, pos: [0, 0.6, 0.02] }); return R; },
    update(S, t, R) {
      const ts = [G4.perf, G4.rev - 0.05, G4.rev + 0.55], push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.2, 1.14, 3.95 - 0.15 * push], [0.2, 1.02, 0], 30);
      R.page.position.y = 1.06 - 1.2 * (1 - tw(t, -0.08, 0.22, 0, 1, ease.outBack)); R.tex.redraw((c, w, h) => drawReview(c, w, h, t, ts)); const hit = Math.max(...ts.map((q) => bump(t, q, 0.2))); R.page.rotation.x = -0.03 * hit;
      const c = R.cat, m = R.mango; c.reset(t).idle(t, 0.3); place(c, 0.52, 0.665, 0.05, lerp(-0.35, 0.35, tw(t, ts[2] + 0.2, ts[2] + 0.45))); c.p.swipe = 0.6 * hit; c.p.headPitch = 0.1; c.p.headYaw = -0.15; c.p.lidU = lerp(0.5, 1, bump(t, ts[2] + 0.55, 0.6)); c.p.blink = 0; c.p.lidD = 0.15; c.apply();
      m.reset(t).idle(t); rooms.sitAt(m, { pos: [1.5, 0.24, 0.12], yaw: -0.7 }); m.mood([[0, 'worried'], [ts[0], 'shock'], [ts[1], 'sad'], [ts[2] + 0.12, 'hopeful'], [ts[2] + 0.5, 'relieved']], t); m.p.handL = [0.1, 0.06, 0.32]; m.p.handR = [-0.1, 0.06, 0.32]; m.lookAt([-0.5, 1.1, 0.95]); m.p.squash = 0.95 - 0.05 * hit; m.apply();
    },
    sfx: [[0, 'paper'], [G4.perf, 'stamp'], [G4.rev - 0.05, 'stamp', { pitch: 1 }], [G4.rev + 0.55, 'stamp', { pitch: 3 }], [G4.rev + 0.75, 'rimshot', { gain: -6 }]],
    doc: { visual: 'The form: “annual review: human”. Paw-print ticks land row by row: “dinner punctuality – poor”, “lap availability – inconsistent”, “overall – 2 / 5 (may stay)”.', acting: 'Mango flinches at every stamp, then clings to “may stay” with enormous relief; Duchess grants him one slow blink.', camera: 'Form in the foreground, the meeting behind it, slow push-in.', env: 'Kitchen table.', audio: 'Three stamps and a quiet rimshot.', transition: 'Clean cut on the pause before 3.5.' } },
];

export const END = END_T;
export const shots = [...s31, ...s32, ...s33, ...s34];
