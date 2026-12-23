// SECTION 5 (second half) · beats 5.5 – 5.7 — the confessional · the raccoon reviewer · mosquitoes and wasps · the roommates
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow } from '../../engine/core.js';
import { at, bs, section } from '../../engine/timeline2.js';
import { FONT } from '../../engine/overlay.js';
import { cast } from '../../engine/cast.js';
import { Dog, Cat, Antelope } from '../../engine/animals.js';
import { Raccoon } from '../../engine/wild.js';
import { Cow } from '../../engine/farm.js';
import { Bird, Bee, Mosquito } from '../../engine/birds.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as nature from '../../engine/nature.js';
import * as city from '../../engine/city.js';
import * as stages from '../../engine/stages.js';
import * as props from '../../engine/props.js';
import * as K from '../../engine/petkit.js';

const PI = Math.PI, SKIN = 0xff9a2e, TEAL = 0x18b7a6;
const START = bs('5.5') - 0.3, END_T = section(6).sting.start;
const on = (t, a, d = 0.2) => tw(t, a, a + d, 0, 1, ease.inOut);
const flap = (t, a, b) => (t > a && t < b ? 0.25 + 0.75 * Math.abs(Math.sin((t - a) * 13)) : 0);
const txt = (c, s, x, y, size, color, { align = 'left', weight = 900, max } = {}) => { c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y, max); };

// ───────── 5.5 — entertainment ─────────
const T55a = START, T55b = at('5.5', 'Nature') - 0.12, T55c = at('5.5', 'A gazelle') - 0.12, T55d = at('5.5', "I'm here") - 0.24, T55e = at('5.5', 'The lion') - 0.14;
const T55f = at('5.5', 'And a raccoon') - 0.12, T55g = at('5.5', 'The green') - 0.44, T55h = at('5.5', 'He has') + 0.08, T56a = bs('5.6') - 0.16;
const A = { land: at('5.5', 'changes') - T55a + 0.35, dive: T55b - T55a - 0.5 };
const B = { smash: at('5.5', 'the confessional') - T55b - 0.06 };
const C = { q: at('5.5', "I'm not") - T55c, end: at('5.5', 'friends', 1, 'e') - T55c };
const D = { q: at('5.5', "I'm here") - T55d, not: at('5.5', 'not get') - T55d, end: at('5.5', 'eaten', 1, 'e') - T55d };
const E = { walk: 0.1, decl: at('5.5', 'declined') - T55e };
const F = { pose: at('5.5', 'raccoon') - T55f, rev: at('5.5', 'reviewing') - T55f };
const G = { q1: at('5.5', 'The green') - T55g, five: at('5.5', 'Five') - T55g, lid: at('5.5', 'The lid') - T55g, opens: at('5.5', 'opens') - T55g, itself: at('5.5', 'itself') - T55g };
G.kiss = G.itself + 0.3;
const H = { nine: at('5.5', 'nine') - T55h, fol: at('5.5', 'followers') - T55h };

const CHANNELS = [['#3d5afe', 'news'], ['#ff6b57', 'quiz'], ['#7a4fd0', 'cooking'], ['#1f9e8c', 'weather']];
function paintTV(c, w, h, t) {
  if (t < A.land) {
    const i = Math.floor(Math.max(0, t) / A.land * 4) % 4, u = (Math.max(0, t) / A.land * 4) % 1, [bg, s] = CHANNELS[i];
    c.fillStyle = bg; c.fillRect(0, 0, w, h); txt(c, s, w / 2, h / 2, h * 0.3, '#fff', { align: 'center' });
    if (u < 0.22) for (let k = 0; k < 40; k++) { c.fillStyle = k % 2 ? 'rgba(255,255,255,.7)' : 'rgba(20,20,40,.7)'; c.fillRect(0, hash(k + i * 50) * h, w, h * 0.03); }
    return;
  }
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8a5ac8'); g.addColorStop(0.62, '#ffc060'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#fff0b8'; c.beginPath(); c.arc(w * 0.68, h * 0.5, h * 0.17, 0, 7); c.fill();
  c.fillStyle = '#e0a040'; c.fillRect(0, h * 0.64, w, h);
  c.fillStyle = '#5a3a28'; c.fillRect(w * 0.16, h * 0.3, w * 0.02, h * 0.36); c.beginPath(); c.ellipse(w * 0.17, h * 0.28, w * 0.15, h * 0.08, 0, 0, 7); c.fill();
  [[0.42, 0.7, 0.3], [0.62, 0.76, 0.34], [0.84, 0.7, 0.26]].forEach(([x, y, s], i) => tr.drawSpecies(c, 'deer', w * (x + 0.012 * Math.sin(t * 1.5 + i)), h * y, h * s, '#7a4524'));
}

/** a reality-show corner in the middle of the savanna */
function confessional(S, name) {
  const R = { set: nature.savanna(S) }, g = R.show = group({ parent: S.scene });
  const tex = canvasTex(512, 384, (c, w, h) => { const q = c.createRadialGradient(w / 2, h * 0.52, 20, w / 2, h * 0.52, w * 0.56); q.addColorStop(0, '#4fb0bd'); q.addColorStop(1, '#1d5570'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
  mesh(geo.plane(4.0, 2.5), toon(0xffffff, { map: tex.tex, rim: 0, flat: 0.75 }), { parent: g, pos: [0, 1.32, -1.72], cast: false });
  mesh(geo.cyl(0.06, 0.06, 4.3, 12), toon(0x2a2d45), { parent: g, pos: [0, 2.6, -1.72], rot: [0, 0, PI / 2] });
  for (const s of [-1, 1]) mesh(geo.cyl(0.035, 0.045, 2.7, 10), toon(0x2a2d45), { parent: g, pos: [s * 2.12, 1.35, -1.74] });
  R.chair = K.directorChair({ parent: g, name, pos: [0, 0, -0.85] });
  return R;
}
/** antelopes have no mouth in the library: a small one that can talk */
function speaker(a) { a.mouthM = mesh(geo.sphere(1, 16, 10), toon(0x5a2430, { rim: 0 }), { parent: a.headC, pos: [0, -0.09, 0.213], scale: [0.034, 0.004, 0.018], cast: false }); return a; }
const talk = (a, k) => a.mouthM.scale.set(0.036 - 0.008 * k, 0.005 + 0.024 * k, 0.02);
const softKey = (S) => S.stage.light([0.35, 0.6, 0.85], [0, 0.8, -0.3], 3.2);

function binStreet(S) {
  const R = { set: city.street(S, { time: 'night', traffic: 0, crossX: 14 }) };
  S.stage.look({ lightCol: 0xffe9cf, shadeCol: 0x6a68b4, exposure: 0xf4f0ff }); R.set.parked.forEach((p) => { (p.root || p).visible = false; });
  mesh(geo.plane(40, 20), toon(0x141a48, { rim: 0, flat: 1, transparent: true, opacity: 0.5 }), { parent: S.scene, pos: [0, 6, -1.5], cast: false });
  S.stage.light([0.4, 0.75, 0.75], [0, 0.5, 0], 4);
  R.bins = [['grey', -1.75, '3'], ['green', 0.55, '7'], ['blue', 1.55, '9'], ['brown', 2.5, '11']].map(([color, x, label], i) => K.wheelieBin({ parent: S.scene, color, label, pos: [x, 0, -0.35], rot: [0, [0.12, 0, -0.1, 0.08][i], 0] }));
  R.ring = K.ringLight({ parent: S.scene, h: 1.2, pos: [-1.55, 0, 0.95], rot: [0, 2.35, 0], scale: 0.85 });
  R.gl = glow(0xfff0c8, 3, 0.25, { parent: S.scene, pos: [-0.4, 0.9, 0.4] });
  props.crate({ parent: S.scene, size: 0.34, pos: [-0.28, 0, 0.12], rot: [0, 0.1, 0] });
  R.rc = new Raccoon({ parent: S.scene, scale: 1.45 });
  R.stick = K.selfieStick({ len: 0.34 }); R.rc.attach(R.stick, 'handR', { rot: [-0.2, 0, 0.5], scale: 0.62 });
  const sg = group({ parent: S.scene, pos: [1.52, 0, -0.95] });
  mesh(geo.cyl(0.035, 0.035, 2.05, 12), toon(0x8a93b0), { parent: sg, pos: [0, 1.02, 0] });
  const st = canvasTex(768, 192, (c, w, h) => { c.fillStyle = '#17804f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28); txt(c, 'elm street', w / 2, h / 2 + 4, 118, '#fff', { align: 'center' }); });
  mesh(geo.rbox(1.16, 0.32, 0.04, 0.02), toon(0x17804f), { parent: sg, pos: [0, 1.98, 0.05] });
  mesh(geo.plane(1.12, 0.28), toon(0xffffff, { map: st.tex, flat: 0.85, rim: 0 }), { parent: sg, pos: [0, 1.98, 0.074], cast: false });
  return R;
}
const stars = (S, t, t0, x, y, size, step = 0.13) => { for (let i = 0; i < 5; i++) { const k = pop(t, t0 + i * step, 0.3); if (k > 0) S.ov.add((c) => { ui.drawIcon(c, 'star', x + i * size * 1.12, y - 14 * bump(t, t0 + i * step, 0.3), size * k * 1.18, '#1d1420'); ui.drawIcon(c, 'star', x + i * size * 1.12, y - 14 * bump(t, t0 + i * step, 0.3), size * k, '#ffc83d'); }); } };

const s55 = [
  { id: '5.5a', start: T55a,
    build(S) { const R = { set: rooms.livingRoom(S, { time: 'evening', pizza: 0 }), m: cast('mango'), d: new Dog({ parent: S.scene }) }; S.scene.add(R.m.root); R.rem = props.remote({ parent: S.scene, scale: 1.2 }); return R; },
    update(S, t, R) {
      const push = tw(t, 0, A.dive, 0, 1, ease.out), dive = tw(t, A.dive, S.dur, 0, 1, ease.in);
      const p0 = [0.15, 1.5 - 0.05 * push, 5.3 - 0.35 * push], q0 = [0.1, 0.86, -0.3], p1 = [0.95, 1.05, 0.4], q1 = [1.62, 0.95, -0.72];
      S.stage.cam(p0.map((v, i) => lerp(v, p1[i], dive)), q0.map((v, i) => lerp(v, q1[i], dive)), 31);
      R.set.tv.draw((c, w, h) => paintTV(c, w, h, t));
      const m = R.m, d = R.d, sl = R.set.anchors.sofaL, sr = R.set.anchors.sofaR;
      m.reset(t).idle(t, 0.6); rooms.sitAt(m, sr); m.p.yaw = 0.38;
      m.mood([[0, 'bored'], [A.land, 'surprise'], [A.land + 0.5, 'wow']], t); m.lookAt([1.9, 1, 1.5]);
      m.p.handR = [-0.26, 0.12, 0.42]; m.p.headPitch += 0.05 * bump(t, A.land, 0.3); m.apply();
      const hd = m.handWorld('R'); R.rem.position.set(hd.x, hd.y + 0.04, hd.z + 0.04); R.rem.rotation.set(-0.25 + 0.2 * Math.abs(Math.sin(t / A.land * 4 * PI)) * (t < A.land ? 1 : 0), 0.9, 0);
      d.reset(t).idle(t); d.p.x = sl.pos[0] + 0.12; d.p.y = 0.44; d.p.z = sl.pos[2] + 0.02; d.p.sit = 1; d.p.yaw = 0.7; d.p.headTilt = 0.22 * on(t, A.land + 0.1);
      d.express(t < A.land ? 'neutral' : 'excited'); d.p.tail = t > A.land ? 1.6 : 0.3; d.apply();
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.1, t1: S.dur - 0.12 });
    },
    sfx: [0, 1, 2, 3].map((i) => [A.land * i / 4 + 0.02, 'click', { gain: -2 }]).concat([[A.land, 'click'], [A.land + 0.05, 'birds', { dur: 1.4, gain: -10, pan: 0.4 }], [A.land + 0.25, 'tail_thump', { gain: -6, n: 2 }], [A.dive, 'whoosh', { gain: -5 }]]),
    doc: { visual: 'Mango flips through TV channels beside Biscuit on the sofa and lands on a golden wildlife programme. Pill: “made up (for now)”.', acting: 'Mango goes from bored to wide-eyed; Biscuit sits up, tilts his head and wags hard.', camera: 'Wide two-shot of sofa and TV, slow push-in, then a fast dive into the screen.', env: 'Mango’s terracotta living room in the evening.', audio: 'Remote clicks, tail thumps, soft birdsong from the TV, whoosh.', transition: 'The camera dives through the TV into the savanna.' } },
  { id: '5.5b', start: T55b,
    build(S) { const R = confessional(S, 'gazelle'); R.h = [[-1.9, -2.4, 1.1], [0.15, -3.3, -1.4], [2.0, -2.0, -1.2], [-3.4, -4.6, 1.5], [3.9, -5.0, -0.9]].map(([x, z, yaw], i) => { const a = new Antelope({ parent: S.scene, seed: i + 3 }); a.o = [x, z, yaw]; return a; });
      R.ring = K.ringLight({ parent: R.show, pos: [1.65, 0, 0.35], rot: [0, -2.4, 0] }); stages.micStand({ parent: R.show, h: 0.85, pos: [-0.75, 0, -0.35] });
      R.slate = group({ parent: R.show }); return R; },
    update(S, t, R) {
      const show = t >= B.smash, u = t - B.smash; R.set.update(t); R.show.visible = show;
      if (!show) { const k = t / B.smash; S.stage.cam([-0.9 + 1.1 * k, 1.05, 4.2 - 0.3 * k], [-0.2 + 0.3 * k, 0.95, -2.5], 32); }
      else { softKey(S); const k = tw(u, 0, S.dur - B.smash, 0, 1, ease.out); S.stage.cam([0.75 - 0.1 * k, 1.35, 5.0 - 0.4 * k], [0.05, 1.08, -0.9], 32); }
      R.h.forEach((a, i) => { const [x, z, yaw] = a.o; a.root.visible = !show || i > 2; a.reset(t).idle(t); a.p.x = x + (show ? (i > 3 ? 0.2 : 0) : 0); a.p.z = z; a.p.yaw = yaw; const gr = 0.5 + 0.5 * Math.sin(t * 1.1 + i * 2.1); a.p.headPitch = 0.55 * gr; a.p.headYaw += 0.3 * noise1(t * 0.6, i); if (i === 1) a.p.lookBack = bump(t, 0.7, 1.3); a.apply(); });
      if (!show) ui.letterbox(S, 1); else ui.flash(S, u, 0, 0.16);
      ui.lowerThird(S, t, { name: 'the confessional', t0: B.smash + 0.12, y: 900 });
    },
    sfx: [[0, 'birds', { dur: 2.2, gain: -7 }], [0.1, 'wind', { dur: 2.2, gain: -14 }], [B.smash - 0.02, 'record_scratch', { gain: -3 }], [B.smash + 0.05, 'shutter'], [B.smash + 0.2, 'pop']],
    doc: { visual: 'A noble golden-hour documentary: antelopes graze under acacias. Smash cut: the same savanna with a teal studio backdrop, ring light, microphone and a director’s chair. Lower third: “the confessional”.', acting: 'The herd dips and lifts its heads, one looks round; then an empty chair waits for its star.', camera: 'Slow lateral drift, then a hard cut to a frontal wide with a slow push.', env: 'Savanna at sunset, reality-TV corner planted in the grass.', audio: 'Birds and wind, cut off by a record scratch and a camera click.', transition: 'White flash inside the shot; hard cut to the interview.' } },
  { id: '5.5c', start: T55c,
    build(S) { const R = confessional(S, 'gazelle'); R.a = speaker(new Antelope({ parent: S.scene })); return R; },
    update(S, t, R) {
      softKey(S); R.set.update(t); R.chair.position.x = -0.75;
      const push = tw(t, 0, S.dur, 0, 1, ease.out), a = R.a, sp = t > C.q && t < C.end;
      S.stage.cam([0, 1.12, 3.15 - 0.3 * push], [-0.02, 1.02, 0], 29);
      a.reset(t).idle(t, 0.4); a.p.x = 0.42; a.p.z = -0.35; a.p.yaw = -0.12;
      a.p.headYaw = kf(t, [[0, 0.5], [0.45, 0.5], [0.75, 0.02], [C.end + 0.1, 0.02]]); a.p.headPitch = -0.06 + 0.12 * bump(t, C.q + 0.5, 0.35) + 0.14 * bump(t, C.end - 0.5, 0.4) + 0.05 * bump(t, 0.9, 0.5);
      a.p.bounce = 0.012 * (sp ? Math.sin(t * 13) : 0); a.p.lookX = kf(t, [[0, 0.7], [0.5, 0], [C.q, 0]]); a.express(t > 0.8 ? 'unbothered' : 'neutral'); talk(a, flap(t, C.q, C.end)); a.apply();
      ui.lowerThird(S, t, { name: 'gazelle', role: 'season 1', t0: 0.2, y: 880 });
      tr.say(S, t, { text: "i'm not here to make friends.", from: 'gazelle', at: a.headWorld(-0.12, 0.06, 0), side: 'left', t0: C.q - 0.4, maxWidth: 560, size: 58 });
    },
    sfx: [[0, 'swish', { gain: -6 }], [0.25, 'pop'], [0.7, 'snort', { gain: -8 }], [C.q, 'tr_ding']],
    doc: { visual: 'A gazelle framed like a reality-show interview against the teal backdrop. Lower third: “gazelle · season 1”. Bubble: “i’m not here to make friends.”', acting: 'She turns from off-camera to the lens, lowers her eyelids and delivers the line with small, firm nods.', camera: 'Interview medium close-up, slow push-in.', env: 'Studio backdrop and soft key light in the savanna.', audio: 'A snort, translator ding.', transition: 'Jump cut closer on the second sentence.' } },
  { id: '5.5d', start: T55d,
    build(S) { const R = confessional(S, 'gazelle'); R.a = speaker(new Antelope({ parent: S.scene })); R.g = nature.tufts({ parent: S.scene, n: 9, area: [0.7, 0.2], pos: [1.75, 0, -1.2], color: 0xd9a63e, s: 2.2, seed: 5 }); return R; },
    update(S, t, R) {
      softKey(S); R.set.update(t); R.chair.visible = false;
      const push = tw(t, 0, S.dur, 0, 1, ease.out), a = R.a, lb = bump(t, D.end - 0.42, 0.72);
      S.stage.cam([-0.12, 1.12, 1.98 - 0.14 * push], [0.14, 1.1, 0], 30);
      a.reset(t).idle(t, 0.3); a.p.x = -0.2; a.p.z = -0.35; a.p.yaw = 0.08;
      a.p.headPitch = 0.12 * bump(t, D.not, 0.35); a.p.lookBack = 0.62 * on(t, D.end - 0.38, 0.14) * (1 - on(t, D.end + 0.3, 0.14)); a.p.bounce = -0.02 * lb;
      a.p.lookX = kf(t, [[0, 0], [D.not + 0.25, 0], [D.not + 0.35, 0.8], [D.not + 0.55, 0.8]]); a.express(t > D.not + 0.3 ? 'alarmed' : 'unbothered'); talk(a, flap(t, D.q, D.end - 0.3)); a.apply();
      R.g.rotation.z = 0.12 * wobble(t, D.end - 0.55, 5, 3);
      tr.say(S, t, { text: "i'm here to not get eaten.", from: 'gazelle', at: a.headWorld(0.16, 0.02, 0), side: 'right', t0: 0, decode: 0.05, maxWidth: 520, size: 62 });
    },
    sfx: [[0, 'swish', { gain: -7 }], [0.1, 'tr_ding', { gain: -4 }], [D.end - 0.55, 'rustle'], [D.end - 0.3, 'gulp', { gain: -2 }]],
    doc: { visual: 'Much tighter on the gazelle: “i’m here to not get eaten.” Something rustles behind her.', acting: 'Cool for half a line, then her eyes slide sideways, open wide, and she snatches a look over her shoulder.', camera: 'Tight jump-cut close-up, slight push.', env: 'Teal backdrop, a tuft of grass that moves on its own.', audio: 'Ding, grass rustle, a gulp.', transition: 'Hard cut to the empty chair.' } },
  { id: '5.5e', start: T55e,
    build(S) { const R = confessional(S, 'lion'); R.cat = new Cat({ parent: S.scene }); R.cat.attach(K.cardboardMane({ seed: 3 }), 'head');
      R.mic = stages.micStand({ parent: S.scene, h: 0.72, pos: [-1.32, 0, 0.3], rot: [0, 0.6, 0] });
      R.gr = [-1, 0, 1].map((i) => nature.tufts({ parent: S.scene, n: 26, area: [1.7, 0.16], pos: [i * 1.65, 0, -0.62], color: 0xe6b54c, s: 1.5, seed: i + 9 })); return R; },
    update(S, t, R) {
      softKey(S); R.set.update(t); R.chair.position.set(-0.72, 0, 0.0); R.chair.rotation.y = 0.2;
      const push = tw(t, 0, S.dur, 0, 1, ease.out), c = R.cat, u = clamp((t - E.walk) / (S.dur - E.walk));
      S.stage.cam([-0.1, 0.98, 3.55 - 0.2 * push], [0, 0.78, -0.2], 31);
      const x = lerp(-1.1, 1.35, u); c.reset(t).idle(t).walk((x + 2) / Cat.STRIDE / 1.55, 1); c.p.scale = 1.55; c.p.x = x; c.p.z = -0.95; c.p.y = 0.02; c.p.yaw = PI / 2 - 0.5; c.p.headYaw = -0.4; c.p.lookX = 0.7; c.p.headPitch = -0.1; c.p.lidU = 0.55; c.apply();
      R.gr.forEach((g, i) => { g.rotation.z = 0.05 * Math.sin(t * 5 + i) * bump(clamp(1 - Math.abs((i - 1) * 1.65 - x)), 0, 2); });
      ui.lowerThird(S, t, { name: 'the lion declined to comment.', t0: E.decl - 0.3, y: 930 });
    },
    sfx: [[0, 'cricket', { gain: -3 }], [0.25, 'rustle', { gain: -6, pan: -0.4 }], [E.decl - 0.3, 'pop'], [E.decl + 0.2, 'rustle', { gain: -8, pan: 0.2 }], [1.35, 'cricket', { gain: -6 }]],
    doc: { visual: 'An empty director’s chair marked “lion” and a lonely microphone. Behind it Duchess strolls past in a cardboard mane. Caption: “the lion declined to comment.”', acting: 'Duchess walks through the long grass, chin up, half-lidded, never glancing at the camera.', camera: 'Locked-off medium wide with a barely visible push.', env: 'The confessional set, golden grass in front of the backdrop.', audio: 'Crickets and grass.', transition: 'Hard cut to night.' } },
  { id: '5.5f', start: T55f, build: binStreet,
    update(S, t, R) {
      R.set.update(t); const push = tw(t, 0, S.dur, 0, 1, ease.out), rc = R.rc, k = ease.outBack(clamp((t - F.pose) / 0.3));
      S.stage.cam([0.95 - 0.3 * push, 0.95, 4.5 - 0.45 * push], [0.1, 0.98, -0.2], 31);
      R.ring.setOn(t > 0.15 ? 1 : 0); R.gl.material.opacity = 0.05 + 0.2 * on(t, 0.15, 0.08);
      R.bins.forEach((b) => b.lid(0));
      rc.reset(t).idle(t); rc.p.x = -0.28; rc.p.y = 0.34 + 0.12 * bump(t, F.pose - 0.05, 0.3); rc.p.z = 0.12; rc.p.yaw = lerp(1.9, 0.02, clamp(k)); rc.p.squash = 1 - 0.08 * bump(t, F.pose + 0.2, 0.25);
      rc.p.handR = [-0.17, lerp(0.24, 0.42, k), 0.1]; rc.p.gripR = 'fist'; rc.p.handL = [lerp(0.09, 0.24, k), lerp(0.2, 0.34 + 0.05 * Math.sin(t * 9) * (t > F.rev ? 1 : 0), k), 0.05]; rc.p.gripL = 'open';
      rc.p.headTilt = 0.16 * k; rc.p.headPitch = -0.08 * k; rc.p.mouth = 0.5 * k; rc.p.tail = 0.8 * Math.sin(t * 5); rc.mood([[0, 'sneaky'], [F.pose, 'delighted'], [F.rev + 0.4, 'smug']], t); rc.apply();
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.15, 'click'], [F.pose, 'raccoon'], [F.pose + 0.22, 'thud', { gain: -9 }], [F.rev, 'shutter', { gain: -5 }]],
    doc: { visual: 'A night street with a row of wheelie bins and an “elm street” sign. The ring light snaps on: a raccoon on a crate with a selfie stick hits its opening pose.', acting: 'Sneaky look sideways, then a hop round to the lens, arms out, huge grin, a wave.', camera: 'Low three-quarter medium wide, push-in.', env: 'Toy-town street at night, warm ring-light pool.', audio: 'Light click, raccoon chitter, phone shutter.', transition: 'Whoosh cut from day to night.' } },
  { id: '5.5g', start: T55g, build: binStreet,
    update(S, t, R) {
      R.set.update(t); const push = tw(t, 0, S.dur, 0, 1, ease.inOut), rc = R.rc, k = on(t, G.lid - 0.1, 0.3), lift = tw(t, G.opens - 0.1, G.opens + 0.35, 0, 1, ease.outBack), ks = on(t, G.kiss - 0.2, 0.16), throwK = on(t, G.kiss + 0.1, 0.14);
      S.stage.cam([0.15 + 0.05 * push, 1.12, 3.45 - 0.25 * push], [0.18, 1.08, -0.2], 31);
      R.ring.setOn(1); R.bins.forEach((b, i) => b.lid(i === 1 ? 0.95 * lift : 0)); R.bins[1].root.rotation.z = 0.025 * wobble(t, G.q1 + 0.62, 9, 6);
      rc.reset(t).idle(t); rc.p.x = -0.28 + 0.03 * k; rc.p.y = 0.34; rc.p.z = 0.12; rc.p.yaw = kf(t, [[0, 0.15], [G.q1 + 0.3, 0.45], [G.five - 0.1, 0.45], [G.five + 0.1, 0], [G.lid - 0.1, 0], [G.lid + 0.2, 0.55], [G.kiss - 0.2, 0.55], [G.kiss, 0.05]]);
      rc.p.handR = [-0.17, 0.4, 0.1]; rc.p.gripR = 'fist'; R.stick.root.visible = true;
      const pat = 0.05 * Math.abs(Math.sin((t - G.q1) * 9)) * (t > G.q1 + 0.3 && t < G.five - 0.2 ? 1 : 0);
      let hl = kf(t, [[0, [0.2, 0.32, 0.08]], [G.q1 + 0.25, [0.27, 0.34, 0.02]], [G.five - 0.1, [0.27, 0.34, 0.02]], [G.five + 0.1, [0.16, 0.46, 0.1]], [G.lid - 0.1, [0.16, 0.46, 0.1]], [G.lid + 0.25, [0.27, 0.36, 0.04]], [G.opens, [0.27, 0.36, 0.04]], [G.opens + 0.3, [0.23, 0.5, 0.0]], [G.kiss - 0.2, [0.23, 0.5, 0.0]], [G.kiss, [0.05, 0.36, 0.2]], [G.kiss + 0.12, [0.05, 0.36, 0.2]], [G.kiss + 0.26, [0.24, 0.45, 0.12]]]);
      rc.p.handL = [hl[0], hl[1] + pat, hl[2]]; rc.p.gripL = ks > 0.5 && throwK < 0.5 ? 'pinch' : 'open';
      rc.p.mouth = Math.max(flap(t, G.q1, G.five - 0.35), flap(t, G.five, G.five + 0.65), flap(t, G.lid, G.itself + 0.35)) * 0.8; rc.p.headTilt = 0.2 * Math.sin(t * 2.2); rc.p.headPitch = -0.12 * throwK;
      rc.mood([[0, 'smug'], [G.five, 'serious'], [G.lid, 'smug'], [G.opens, 'delighted'], [G.kiss - 0.1, 'smug'], [G.kiss + 0.12, 'delighted']], t); rc.p.tail = Math.sin(t * 4); if (ks > 0.5 && throwK < 0.5) rc.p.blink = 1; rc.apply();
      const h = rc.headWorld(-0.03, 0.1, 0), say = (o) => tr.say(S, t, { from: 'raccoon', at: h, side: 'left', maxWidth: 440, size: 52, ...o });
      say({ text: 'the green bin on elm street.', t0: G.q1 - 0.4, t1: G.five - 0.42 });
      say({ text: 'five stars.', t0: G.five - 0.38, t1: G.lid - 0.42 });
      say({ text: 'the lid practically opens itself.', t0: G.lid - 0.38 });
      stars(S, t, G.five + 0.1, 820, 175, 88);
    },
    sfx: [[G.q1, 'tr_ding', { gain: -4 }], [G.q1 + 0.5, 'pat', { n: 3 }], [G.five, 'tr_ding', { gain: -5 }], ...[0, 1, 2, 3, 4].map((i) => [G.five + 0.1 + i * 0.13, 'ding', { gain: -9, pitch: i * 2 }]), [G.lid, 'tr_ding', { gain: -5 }], [G.opens - 0.1, 'creak'], [G.kiss + 0.14, 'pop', { pitch: 4 }]],
    doc: { visual: 'The raccoon reviews the green bin: pats it, awards five stars that pop up in a row, then lifts the lid with a fingertip. Three bubbles, one per sentence.', acting: 'Proud presenter’s hand, a grave critic’s verdict, delight at the lid, and a chef’s kiss flung at the lens.', camera: 'Medium close two-shot of raccoon and bin, slow push.', env: 'Elm Street at night in ring light.', audio: 'Dings, pats, five rising star pings, a creaking lid.', transition: 'Straight cut on the pose.' } },
  { id: '5.5h', start: T55h, build: binStreet,
    update(S, t, R) {
      R.set.update(t); const push = tw(t, 0, S.dur, 0, 1, ease.out), rc = R.rc;
      S.stage.cam([0.38, 1.0, 2.75 - 0.15 * push], [0.36, 0.93, 0], 30); R.ring.setOn(1); R.bins.forEach((b, i) => b.lid(i === 1 ? 0.95 : 0));
      rc.reset(t).idle(t); rc.p.x = -0.28; rc.p.y = 0.34; rc.p.z = 0.12; rc.p.yaw = 0.35; rc.p.handR = [-0.17, 0.4, 0.1]; rc.p.gripR = 'fist'; rc.p.handL = [0.08, 0.3, 0.13]; rc.p.headTilt = 0.12 * Math.sin(t * 2); rc.p.lookX = 0.5;
      rc.mood([[0, 'neutral'], [H.nine + 0.25, 'shocked'], [H.fol, 'smug']], t); rc.p.bounce = 0.03 * bump(t, H.nine + 0.25, 0.3); rc.p.tail = Math.sin(t * 5); rc.apply();
      const k = pop(t, 0.02, 0.34); if (k <= 0) return;
      const n = 9 * ease.out(clamp((t - H.nine + 0.1) / 0.7)), cm = [['bandit', 'first!'], ['trashpanda_64', 'lid tips pls'], ['mrs. whiskers', 'elm st never misses']];
      S.ov.add((c) => {
        c.save(); c.translate(1330, 540); c.scale(k, k); c.rotate(0.025); const W = 760, X = -W / 2;
        c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; c.fillStyle = '#15182c'; c.beginPath(); c.roundRect(X - 22, -492, W + 44, 984, 74); c.fill(); c.shadowBlur = 0;
        c.fillStyle = '#fbfaf6'; c.beginPath(); c.roundRect(X, -470, W, 940, 56); c.fill(); c.save(); c.clip();
        c.fillStyle = '#2f9c5c'; c.fillRect(X, -470, W, 150); for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(X + 30 + i * 108, -440, 74, 130); } c.restore();
        c.fillStyle = '#fbfaf6'; c.beginPath(); c.arc(X + 130, -300, 94, 0, 7); c.fill(); c.fillStyle = '#ffc83d'; c.beginPath(); c.arc(X + 130, -300, 82, 0, 7); c.fill();
        // the raccoon avatar
        c.fillStyle = '#7d8299'; for (const s of [-1, 1]) { c.beginPath(); c.arc(X + 130 + s * 38, -342, 18, 0, 7); c.fill(); } c.beginPath(); c.ellipse(X + 130, -298, 58, 50, 0, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(X + 130, -278, 30, 24, 0, 0, 7); c.fill(); c.fillStyle = '#2b2d42'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(X + 130 + s * 26, -304, 22, 15, s * 0.35, 0, 7); c.fill(); } c.beginPath(); c.arc(X + 130, -286, 8, 0, 7); c.fill();
        c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(X + 130 + s * 24, -306, 7, 0, 7); c.fill(); }
        txt(c, 'bin there, ate that', X + 250, -262, 50, '#1d1420', { max: 480 });
        const b = 1 + 0.12 * bump(t, H.nine + 0.6, 0.35); c.save(); c.translate(X + 44, -132); c.scale(b, b); txt(c, `${n.toFixed(1)}M`, 0, 0, 118, '#1d1420'); const nw = c.measureText('9.0M').width; txt(c, 'followers', nw + 22, 18, 54, '#6c6f88'); c.restore();
        cm.forEach(([who, s], i) => { const q = pop(t, H.nine + 0.75 + i * 0.36, 0.26); if (q <= 0) return; const y = 20 + i * 146; c.save(); c.translate(X + 40, y); c.scale(q, q); c.fillStyle = '#e9ecf5'; c.beginPath(); c.roundRect(0, -58, W - 80, 126, 34); c.fill();
          c.fillStyle = ['#ff8f6b', '#7a9cff', '#b58be0'][i]; c.beginPath(); c.arc(64, 4, 40, 0, 7); c.fill(); tr.paw(c, 64, 4, 50, '#fff'); txt(c, who, 126, -24, 30, '#7a7f98', { weight: 700 }); txt(c, s, 126, 24, 48, '#1d1420'); c.restore(); });
        c.restore();
      });
    },
    sfx: [[0, 'swish'], [H.nine - 0.05, 'typing', { gain: -8, dur: 0.6 }], [H.nine + 0.62, 'success', { gain: -4 }], ...[0, 1, 2].map((i) => [H.nine + 0.75 + i * 0.36, 'notify', { gain: -8, pitch: i * 2 }])],
    doc: { visual: 'The raccoon’s channel fills a phone: “bin there, ate that”, the counter races to 9.0M followers and three fellow raccoons comment: “first!”, “lid tips pls”, “elm st never misses”.', acting: 'The raccoon watches the number, gapes, then settles into total smugness.', camera: 'Close on the raccoon at left, phone card at right, small push.', env: 'Elm Street, the green bin still open.', audio: 'Ticking counter, success arpeggio, three notifications.', transition: 'Hard cut to the campsite.' } },
];

// ───────── 5.6 — mosquitoes and wasps ─────────
const T56b = at('5.6', 'People') - 0.12, T56c = at('5.6', 'What') - 0.12, T56d = at('5.6', 'wasps') + 0.08, T57a = bs('5.7') - 0.12;
const J = { land: at('5.6', 'adorable') - T56a + 0.1, aim: at('5.6', 'Mosquitoes') - T56a, tr: at('5.6', 'translated') - T56a };
const Q = { apo: at('5.6', 'apology') - T56b };
const N = { q1: at('5.6', 'Nothing') - T56c, q2: at('5.6', "You're") - T56c, end: at('5.6', 'delicious') + 0.5 - T56c };
N.slap = N.end + 0.02; N.up = N.slap + 0.15;
const V = { turn: at('5.6', 'turn') - T56d, say: at('5.6', 'exactly') - T56d - 0.35, stamp: at('5.6', 'thought') - T56d };

function camp(S) {
  const R = { set: nature.campsite(S, { time: 'dusk', banner: false }), m: cast('mango') }; S.scene.add(R.m.root);
  S.stage.look({ skyTop: 0x4b4796, skyBottom: 0xe79a8c, horizon: 0xffc48c, horizonAmt: 0.7, exposure: 0xffffff, lightCol: 0xffe2c0, shadeCol: 0x8a7cc4 }); S.stage.light([0.4, 0.7, 0.8], [0, 0.6, 1.4], 4);
  R.chair = K.directorChair({ parent: S.scene, name: 'mango', color: 0xd94f45, pos: [-0.15, 0, 1.45], rot: [0, 0.1, 0] });
  R.ph = props.phone({ parent: S.scene, draw: (c, w, h) => tr.drawLive(c, w, h, { from: 'mosquito', state: 'listening' }), scale: 1.25 });
  return R;
}
const inChair = (m) => { m.p.x = -0.15; m.p.z = 1.56; m.p.yaw = 0.1; m.sit(0.45); };

const s56 = [
  { id: '5.6a', start: T56a,
    build(S) { const R = camp(S); R.mo = new Mosquito({ parent: S.scene, scale: 2.1 }); return R; },
    update(S, t, R) {
      R.set.update(t); const near = tw(t, J.aim - 0.2, J.aim + 0.9, 0, 1, ease.inOut), m = R.m, mo = R.mo, slow = tw(t, 0, S.dur);
      S.stage.cam([lerp(0.5, 0.42, near), lerp(1.35, 1.2, near) - 0.05 * slow, lerp(6.2, 4.95, near) - 0.12 * slow], [lerp(0.1, 0.2, near), lerp(0.85, 0.9, near), 1.4], 30);
      const arm = on(t, J.land - 0.3, 0.3), aim = on(t, J.aim, 0.3);
      m.reset(t).idle(t, 0.6); inChair(m);
      m.p.handL = [0.5, lerp(0.06, 0.1, arm), 0.3]; m.p.elbowL = [1, -0.6, 0]; m.p.handR = [lerp(-0.3, -0.1, aim), lerp(0.05, 0.1, aim), lerp(0.3, 0.46, aim)]; m.p.elbowR = [-1, -0.4, 0];
      m.mood([[0, 'relieved'], [J.land - 0.25, 'suspicious'], [J.land + 0.15, 'annoyed'], [J.aim + 0.2, 'determined'], [J.tr + 0.5, 'deadpan']], t); m.apply();
      const h = m.handWorld('L'), fly = clamp(t / J.land), e = 1 - ease.inOut(fly), land = on(t, J.land - 0.12, 0.15), P = [h.x + 0.15 * e + 0.75 * e * Math.cos(fly * 7), h.y + 0.085 + 0.85 * e + 0.12 * Math.sin(fly * 14) * e, h.z + 0.01 + 0.35 * e];
      m.lookAt([P[0] + 0.25, P[1] + 0.15, P[2] + 0.6], 0.8); m.apply();
      mo.reset(t).idle(t); [mo.p.x, mo.p.y, mo.p.z] = P; mo.p.yaw = lerp(-0.9, -0.55, land); mo.p.land = land; mo.p.wings = 1 - land; mo.p.drink = tw(t, J.land + 0.3, S.dur, 0, 0.45); mo.express(t > J.land ? 'delighted' : 'smug'); mo.apply();
      const hr = m.handWorld('R'); R.ph.root.position.set(hr.x + 0.02, hr.y + 0.08, hr.z + 0.06); R.ph.root.rotation.set(0.25, PI + 0.9, 0);
      tr.listen(S, t, { at: mo.headWorld(0, -0.1, -0.1), r: 105, t0: J.tr - 0.35 });
      tr.chip(S, t, { from: 'mosquito', x: 1440, y: 330, size: 40, state: 'listening', t0: J.tr });
    },
    sfx: [[0, 'fire', { dur: 4.3, gain: -12 }], [0.05, 'mosquito', { dur: J.land - 0.05, gain: 2, pan: 0.3 }], [J.land, 'tap', { gain: -4, pan: 0.2 }], [J.aim + 0.1, 'swish', { gain: -6 }], [J.tr - 0.35, 'tr_listen']],
    doc: { visual: 'A campsite at dusk. A mosquito spirals in and lands on Mango’s hand; he aims his phone at it and the translator locks on.', acting: 'Mango relaxes, hears the whine, tracks it with his eyes, then goes stern and determined.', camera: 'Wide that pushes in to a medium shot as he raises the phone.', env: 'Tent, campfire, purple dusk, red camp chair.', audio: 'Crackling fire, a thin mosquito whine that stops, translator listening tone.', transition: 'Hard cut to his daydream on “people”.' } },
  { id: '5.6b', start: T56b,
    build(S) {
      const R = camp(S), g = R.cl = group({ parent: S.scene, pos: [1.12, 1.27, 1.0] }), w = toon(0xffffff, { flat: 1, rim: 0 });
      [[0, 0, 0.62], [-0.55, -0.08, 0.42], [0.55, -0.05, 0.45], [-0.3, 0.32, 0.42], [0.32, 0.3, 0.44], [-0.25, -0.35, 0.38], [0.3, -0.34, 0.38]].forEach(([x, y, r], i) => mesh(geo.circle(r, 40), w, { parent: g, pos: [x, y, -0.5 + i * 0.001], cast: false }));
      R.dots = [[-0.98, -0.42, 0.1], [-1.17, -0.56, 0.065]].map(([x, y, r]) => mesh(geo.circle(r, 24), w, { parent: g, pos: [x, y, -0.45], cast: false }));
      mesh(geo.circle(0.52, 40), toon(0xffd3dc, { flat: 1, rim: 0 }), { parent: g, pos: [0, -0.1, -0.48], scale: [1.35, 0.95, 1], cast: false });
      R.mo = new Mosquito({ parent: g, scale: 5.2, rot: [0, 0.5, 0] });
      const b = R.bq = group({ parent: g, pos: [0.36, -0.2, 0.14], rot: [0, 0, -0.35] }); mesh(geo.cone(0.1, 0.26, 16), toon(0xfff2d0), { parent: b, rot: [PI, 0, 0] });
      [0xff5a6e, 0xffc83d, 0xb58be0, 0xff8fb0, 0xff5a6e].forEach((c, i) => mesh(geo.sphere(0.052, 14, 10), toon(c), { parent: b, pos: [(i - 2) * 0.05, 0.16 + 0.03 * (i % 2), 0.02 * (i % 3)] }));
      R.card = nature.textPanel({ w: 0.46, h: 0.27, text: 'sorry', bg: '#fffdf5', fg: '#d6455a', border: '#ff9fb0', flat: true }); const cm = R.card.mesh || R.card; g.add(cm); cm.position.set(-0.48, -0.28, 0.2); cm.rotation.z = 0.12; R.cm = cm;
      return R;
    },
    update(S, t, R) {
      R.set.update(t); const push = tw(t, 0, S.dur, 0, 1, ease.out), m = R.m, k = pop(t, 0.05, 0.35);
      S.stage.cam([0.45, 1.3, 4.95 - 0.2 * push], [0.45, 1.06, 1.2], 30);
      m.reset(t).idle(t, 0.7); inChair(m); m.p.yaw = 0.35; m.mood([[0, 'hopeful'], [Q.apo + 0.1, 'love']], t); m.p.handR = [-0.12, 0.18, 0.36]; m.p.handL = [0.12, 0.18, 0.36]; m.lookAt([1.3, 1.7, 2.2]); m.p.headTilt = 0.12; m.apply(); R.ph.root.visible = false;
      R.cl.scale.setScalar(Math.max(0.001, 0.93 * k)); R.cl.position.y = 1.27 + 0.02 * Math.sin(t * 2.4);
      const mo = R.mo; mo.reset(t).idle(t, 0.3); mo.p.x = 0.02; mo.p.y = -0.42 - 0.04 * on(t, 0.4); mo.p.z = 0; mo.p.land = 1; mo.p.wings = 0; mo.p.yaw = 0.45; mo.p.pitch = 0.22 * on(t, 0.35, 0.3); mo.p.headPitch = 0.05 - 0.2 * on(t, 0.7); mo.p.headTilt = 0.18; mo.express('neutral'); mo.p.lookY = 0.5; mo.apply();
      R.bq.scale.setScalar(Math.max(0.001, 1.25 * pop(t, 0.4, 0.3))); R.bq.rotation.z = -0.35 + 0.08 * Math.sin(t * 6); R.cm.scale.setScalar(Math.max(0.001, pop(t, Q.apo - 0.3, 0.3)));
    },
    sfx: [[0.05, 'harp', { gain: -5 }], [0.42, 'pop'], [Q.apo - 0.28, 'sparkle', { gain: -4 }]],
    doc: { visual: 'Mango’s daydream: in a pink-and-white thought cloud a big-eyed mosquito kneels with a tiny bouquet and a card that says “sorry”.', acting: 'Mango clasps his hands, hopeful, then melts; the imaginary mosquito bows and tilts its head.', camera: 'Medium two-subject frame, soft push-in.', env: 'Same campsite, with the thought cloud over the fire.', audio: 'Harp gliss, pop, sparkle.', transition: 'Hard cut back to reality on “what they got”.' } },
  { id: '5.6c', start: T56c,
    build(S) {
      const R = camp(S); R.m.root.visible = false; R.chair.visible = false; R.ph.root.visible = false; S.stage.light([0.4, 0.8, 0.7], [0, 1.2, 3], 1.6);
      const g = group({ parent: S.scene, pos: [0, 0.98, 3.0] }), sk = toon(SKIN, { rim: 0.5 }); R.g = g;
      mesh(geo.capsule(0.3, 2.4, 10, 28), sk, { parent: g, rot: [0, 0, PI / 2 + 0.03], pos: [0.5, -0.3, 0] });
      mesh(geo.cyl(0.36, 0.38, 1.0, 32), toon(TEAL), { parent: g, rot: [0, 0, PI / 2 + 0.03], pos: [-1.35, -0.34, 0] }); mesh(geo.torus(0.35, 0.05, 12, 32), toon(0x0e9186), { parent: g, rot: [0, PI / 2, 0], pos: [-0.86, -0.33, 0] });
      R.bump = mesh(geo.sphere(0.12, 24, 16), toon(0xff6f86, { spec: 0.5 }), { parent: g, pos: [0.02, -0.01, -0.02] }); R.halo = mesh(geo.sphere(0.21, 24, 16), toon(0xff8a58), { parent: g, pos: [0.02, -0.04, -0.03] });
      R.mo = new Mosquito({ parent: g, scale: 4.6 });
      const h = R.hand = group({ parent: g }); mesh(geo.sphere(0.3, 28, 20), sk, { parent: h, scale: [1, 0.42, 1.05] });
      for (let i = 0; i < 4; i++) mesh(geo.capsule(0.078, 0.3, 8, 16), sk, { parent: h, pos: [-0.36, -0.015, -0.2 + i * 0.145], rot: [0, (i - 1.5) * -0.12, PI / 2] });
      mesh(geo.capsule(0.08, 0.2, 8, 16), sk, { parent: h, pos: [-0.05, 0, 0.33], rot: [0, 0.6, PI / 2] });
      mesh(geo.capsule(0.17, 0.9, 8, 20), sk, { parent: h, pos: [0.62, 0.1, 0], rot: [0, 0, PI / 2 + 0.25] }); mesh(geo.cyl(0.25, 0.28, 0.7, 28), toon(TEAL), { parent: h, pos: [1.25, 0.27, 0], rot: [0, 0, PI / 2 + 0.25] });
      return R;
    },
    update(S, t, R) {
      R.set.update(t); const push = tw(t, 0, N.slap, 0, 1, ease.out), sh = 0.03 * wobble(t, N.slap + 0.05, 14, 10), mo = R.mo, gone = tw(t, N.slap - 0.17, N.slap + 0.45, 0, 1, ease.out);
      S.stage.cam([0.1, 1.42 + sh, 5.35 - 0.2 * push], [0.02, 1.16 + sh, 3], 28);
      const up = kf(t, [[0, 0], [N.q1 - 0.35, 0], [N.q1 - 0.12, 1], [N.q1 + 0.85, 1], [N.q1 + 0.97, 0], [N.q2 - 0.12, 0.05], [N.q2, 1], [N.end - 0.22, 1], [N.end - 0.05, 0]]), fly = clamp((t - (N.slap - 0.1)) / 0.12);
      mo.reset(t).idle(t); mo.p.x = -0.02 - 1.7 * gone; mo.p.y = -0.005 + 0.42 * Math.sin(gone * 2.4) + 0.08 * fly; mo.p.z = 0.05 + 0.95 * gone; mo.p.yaw = lerp(0.62, -1.2, gone); mo.p.land = 1 - fly; mo.p.wings = fly; mo.p.drink = clamp(1 - up) * (0.55 + 0.35 * clamp(t / 2)) + 0.25 * up; mo.p.headPitch = 0.28 * (1 - up); mo.p.headYaw = -0.5 * up; mo.p.squash = 1 + 0.03 * Math.sin(t * 11) * (1 - up);
      mo.mood([[0, 'delighted'], [N.q1 - 0.3, 'unbothered'], [N.q2, 'smug'], [N.end - 0.1, 'delighted']], t); mo.apply();
      const dn = tw(t, N.slap - 0.2, N.slap, 0, 1, ease.in), lift = tw(t, N.up, N.up + 0.3, 0, 1, ease.inOut), y = lerp(1.5, 0.08, dn) + 1.3 * lift; R.hand.visible = t > N.slap - 0.22; R.hand.position.set(0.05 + 0.5 * (1 - dn) + 0.5 * lift, y, 0.08); R.hand.rotation.z = 0.35 * (1 - dn) + 0.4 * lift;
      const b = pop(t, N.up + 0.06, 0.3); R.bump.visible = R.halo.visible = b > 0; R.bump.scale.setScalar(Math.max(0.001, b)); R.halo.scale.set(Math.max(0.001, b), Math.max(0.001, 0.45 * b), Math.max(0.001, b));
      const h = mo.headWorld(0.1, 0.12, 0);
      if (t < N.slap - 0.1) { tr.say(S, t, { text: 'nothing personal.', from: 'mosquito', at: h, side: 'right', t0: N.q1 - 0.4, t1: N.q2 - 0.2, size: 58 });
        tr.say(S, t, { text: "you're delicious.", from: 'mosquito', at: h, side: 'right', t0: N.q2 - 0.08, decode: 0, size: 58 }); }
    },
    sfx: [[0.05, 'slurp', { gain: -6 }], [N.q1, 'tr_ding'], [N.q1 + 0.95, 'slurp', { gain: -10, pitch: 4 }], [N.q2 - 0.08, 'tr_ding', { gain: -4 }], [N.slap, 'pat', { gain: 6 }], [N.slap, 'thud', { gain: -8 }], [N.slap + 0.05, 'mosquito', { dur: 0.9, gain: 3, pan: -0.8 }], [N.up + 0.12, 'boing', { gain: -8, pitch: 5 }]],
    doc: { visual: 'Macro: the mosquito, mid-drink on a huge orange forearm, looks up. “nothing personal.” A sip. “you’re delicious.” Mango’s other hand slaps down on nothing, and a pink bump rises.', acting: 'The mosquito is utterly unbothered, sips between sentences and leaves a blink before the slap.', camera: 'Macro close-up with a slow push; the slap shakes the frame.', env: 'Soft campsite dusk behind the arm.', audio: 'Slurps, dings, a slap, the whine escaping to the left.', transition: 'Hard cut to the picnic on “wasps”.' } },
  { id: '5.6d', start: T56d,
    build(S) {
      const R = { set: nature.park(S, { time: 'day', bench: false }), m: cast('mango'), d: new Dog({ parent: S.scene }) }; S.scene.add(R.m.root); S.stage.light([0.45, 0.8, 0.6], [0, 0.6, 1.4], 3.4);
      nature.picnicTable({ parent: S.scene, pos: [-0.35, 0, 2.2], rot: [0, 0.12, 0] }); props.plate({ parent: S.scene, r: 0.3, pos: [-0.42, 0.565, 2.38] });
      R.sw = props.sandwich({ parent: S.scene, scale: 1.75, pos: [-0.42, 0.6, 2.36], rot: [0, 0.3, 0] }); mesh(geo.sphere(0.1, 18, 12), toon(0xd8294a, { spec: 0.8 }), { parent: S.scene, pos: [-0.38, 0.825, 2.36], scale: [1.35, 0.22, 1.0] });
      props.lemonade({ parent: S.scene, pos: [0.06, 0.68, 2.12] }); R.w = new Bee({ kind: 'wasp', parent: S.scene, scale: 4 }); return R;
    },
    update(S, t, R) {
      R.set.update(t); const push = tw(t, 0, S.dur, 0, 1, ease.out), w = R.w, m = R.m, d = R.d, turn = tw(t, V.turn - 0.05, V.turn + 0.28, 0, 1, ease.outBack), back = tw(t, V.say + 0.55, S.dur + 0.4, 0, 1, ease.inOut);
      S.stage.cam([0.12, 1.2, 4.75 - 0.3 * push], [0.14, 0.98, 1.6], 29);
      w.reset(t).idle(t); w.p.x = -0.4; w.p.y = 0.845; w.p.z = 2.38; w.p.land = 1; w.p.wings = 0.9 * bump(t, V.turn, 0.35); w.p.yaw = lerp(2.2, 0.12, turn); w.p.headPitch = 0.12 * bump(t, V.say + 0.9, 0.4); w.p.headTilt = 0.14 * on(t, V.say + 0.8); w.express('angry'); w.p.bounce = 0; w.apply();
      m.reset(t).idle(t); m.p.x = 0.62 + 0.25 * back; m.p.z = 0.95 - 1.1 * back; m.p.yaw = -0.2; m.walk(-t * 1.3 * (back > 0 ? 1 : 0), back > 0 ? 0.6 : 0); m.lookAt([-0.4, 0.95, 2.4]);
      m.mood([[0, 'happy'], [V.turn + 0.2, 'worried'], [V.say + 0.55, 'scared']], t); m.p.lean = -0.12 * on(t, V.turn + 0.2); m.p.handL = [0.3, 0.22, 0.34]; m.p.handR = [-0.3, 0.22, 0.34]; m.p.gripL = m.p.gripR = 'open'; m.apply();
      d.reset(t).idle(t); d.p.x = 1.42 + 0.2 * back; d.p.z = 1.25 - 1.1 * back; d.p.yaw = -0.5; if (back > 0) d.walk(-t * 1.6, 0.7); d.p.ears = -0.8 * on(t, V.turn + 0.2); d.express(t > V.turn + 0.2 ? 'guilty' : 'happy'); d.p.tail = t > V.turn + 0.2 ? 0 : 1; d.apply();
      tr.say(S, t, { text: 'what are YOU looking at.', from: 'wasp', at: w.headWorld(-0.3, 0.2, 0), side: 'up', t0: V.say, maxWidth: 480, size: 56 });
      ui.stamp(S, t, { text: 'confirmed', x: 1130, y: 925, t0: V.stamp, size: 125 });
    },
    sfx: [[0, 'birds', { dur: 1, gain: -10 }], [0, 'wasp', { dur: V.turn + 0.3, gain: 2 }], [V.turn, 'record_scratch', { gain: -9 }], [V.say + 0.4, 'tr_ding'], [V.stamp + 0.14, 'stamp'], [V.say + 0.7, 'footstep', { n: 4, gain: -8 }]],
    doc: { visual: 'A sunny picnic: a wasp sits on the jam sandwich and swivels to the lens. “what are YOU looking at.” Stamp: “confirmed”.', acting: 'The wasp glares and tilts its head; Mango raises both palms and he and Biscuit back away, ears down.', camera: 'Low table-height frame, wasp large in front, slow push.', env: 'Park lawn, picnic table, lemonade.', audio: 'Angry buzz, scratch, ding, rubber stamp, careful footsteps.', transition: 'Hard cut to a vast quiet hall.' } },
];

// ───────── 5.7 — the roommates ─────────
const T57b = at('5.7', 'For all') - 0.14, T57c = at('5.7', 'We made') - 0.14, T57d = at('5.7', 'Now') - 0.14, T57e = at('5.7', 'out') - 0.1, T57f = at('5.7', 'when') - 0.12;
const U = { bigger: at('5.7', 'bigger') - T57a, shift: at('5.7', 'shifting') - T57a };
const W = { only: at('5.7', 'only') - T57b, ones: at('5.7', 'ones') - T57b, say: at('5.7', 'say') - T57b, end: at('5.7', 'wanted', 1, 'e') - T57b };
W.b = [at('5.7', 'humans') - T57b - 0.1, W.ones, W.say];
const X = { st: [at('5.7', 'every') - T57c, at('5.7', 'because') - T57c - 0.25, at('5.7', 'else') - T57c], obj: at('5.7', 'object') - T57c };
const Y = { some: at('5.7', 'somebody') - T57d, can: at('5.7', 'can') - T57d };
const Z = { share: at('5.7', 'sharing') - T57e, lot: at('5.7', 'a lot') - T57e };
const RM = { when: at('5.7', 'when') - T57f, room: at('5.7', 'roommates') - T57f, talk: at('5.7', 'talk') - T57f, back: at('5.7', 'back') - T57f };

const TC = [0, -1.0];                                                 // centre of the round table
const seat = (deg, r = 2.72) => { const a = deg * PI / 180; return { x: TC[0] + r * Math.sin(a), z: TC[1] - r * Math.cos(a), yaw: -a }; };
/** the hall with a great round table and twelve chairs (0° = far side, facing the camera); hide = angles without a chair */
function hall(S, hide = [], noBanner = false) {
  const R = { set: stages.grandHall(S) }; R.set.root.traverse((o) => { if (o.isInstancedMesh || (noBanner && Math.abs(o.position.y - 3.55) < 0.001)) o.visible = false; });
  S.stage.light([-0.45, 0.75, 0.6], [0, 0.5, -1.2], 5);
  const tex = canvasTex(1024, 1024, (c, w) => { const q = w / 2; c.fillStyle = '#9c5f38'; c.fillRect(0, 0, w, w); c.fillStyle = '#2f6b66'; c.beginPath(); c.arc(q, q, 400, 0, 7); c.fill(); c.strokeStyle = '#ffd27a'; c.lineWidth = 10; c.beginPath(); c.arc(q, q, 400, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(q + 120 * Math.sin(i * PI / 6), q + 120 * Math.cos(i * PI / 6), 16, 0, 7); c.fill(); } });
  mesh(geo.cyl(2.1, 2.1, 0.1, 64), toon(0x7a4526), { parent: S.scene, pos: [TC[0], 0.61, TC[1]] }); mesh(geo.circle(2.09, 64), toon(0xffffff, { map: tex.tex, rim: 0 }), { parent: S.scene, pos: [TC[0], 0.663, TC[1]], rot: [-PI / 2, 0, 0], cast: false });
  mesh(geo.cyl(0.45, 0.85, 0.58, 32), toon(0x693a20), { parent: S.scene, pos: [TC[0], 0.29, TC[1]] });
  R.chairs = []; for (let i = 0; i < 12; i++) { if (hide.includes(i * 30)) continue; const q = seat(i * 30); R.chairs.push(rooms.chair({ parent: S.scene, color: 0xb8405a, pos: [q.x, 0, q.z], rot: [0, q.yaw, 0], scale: 1.12 })); }
  R.m = cast('mango'); S.scene.add(R.m.root); return R;
}
const atTable = (m, d = 2.6) => { const q = seat(0, d); m.p.x = q.x; m.p.z = q.z; m.p.yaw = 0; m.sit(0.47); };
/** after apply(): lifts the spread right wing (the library only spreads it sideways) */
const raiseWing = (b, a) => { const g = b.wings[1].g, q = g.quaternion.clone(); q.setFromAxisAngle({ x: 0, y: 0, z: 1 }, -a); g.quaternion.premultiply(q); };
const COW = (o) => new Cow({ tag: '27', ...o });

function rulebook(S) {
  const R = stages.cyc(S, 'peach'); R.set = R; S.stage.light([-0.4, 0.8, 0.5], [0, 0.6, 0], 2.6);
  mesh(geo.rbox(5, 0.12, 2.6, 0.04), toon(0x9c5f38, { rim: 0.1 }), { parent: S.scene, pos: [0, 0.54, 0] });
  const b = R.book = group({ parent: S.scene, pos: [-0.42, 0.6, 0.12], rot: [0, 0.04, 0] });
  mesh(geo.rbox(1.96, 0.05, 1.24, 0.025), toon(0x8a2c48), { parent: b, pos: [0, 0.025, 0] });
  for (const s of [-1, 1]) mesh(geo.rbox(0.93, 0.15, 1.16, 0.03), toon(0xf2e6cc), { parent: b, pos: [s * 0.47, 0.12, 0] });
  const left = canvasTex(720, 900, (c, w, h) => { c.fillStyle = '#fff8e8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a2c48'; c.lineWidth = 10; c.strokeRect(40, 40, w - 80, h - 80); txt(c, 'the rules', w / 2, h * 0.4, 132, '#5a1c30', { align: 'center' }); txt(c, '(by us)', w / 2, h * 0.58, 104, '#8a2c48', { align: 'center' }); });
  const page = (parent, x, tex) => mesh(geo.plane(0.9, 1.125), toon(0xffffff, { map: tex, flat: 0.55, rim: 0, side: 2 }), { parent, pos: [x, 0, 0], rot: [-PI / 2, 0, 0], cast: false });
  const L = group({ parent: b, pos: [0, 0.199, 0] }); page(L, -0.47, left.tex);
  R.rule = canvasTex(720, 900, () => {}, { dynamic: true }); const Rr = group({ parent: b, pos: [0, 0.2, 0] }); page(Rr, 0.47, R.rule.tex);
  const blank = canvasTex(64, 80, (c) => { c.fillStyle = '#fff8e8'; c.fillRect(0, 0, 64, 80); }); R.flip = group({ parent: b, pos: [0, 0.206, 0] }); page(R.flip, 0.47, blank.tex);
  R.hand = group({ parent: S.scene }); const sk = toon(SKIN, { rim: 0.5 }); R.tool = props.stampTool({ parent: R.hand, scale: 1.9, color: 0x3d9e5c });
  mesh(geo.sphere(0.15, 24, 16), sk, { parent: R.hand, pos: [0.02, 0.47, 0.02], scale: [1, 0.72, 1] }); for (let i = 0; i < 4; i++) mesh(geo.capsule(0.042, 0.12, 6, 12), sk, { parent: R.hand, pos: [-0.1 + i * 0.07, 0.4, 0.13], rot: [0.25, 0, 0] });
  mesh(geo.capsule(0.085, 0.5, 8, 16), sk, { parent: R.hand, pos: [0.27, 0.66, -0.12], rot: [0.35, 0, -0.95] }); mesh(geo.cyl(0.17, 0.14, 0.8, 24), toon(TEAL), { parent: R.hand, pos: [0.72, 0.96, -0.3], rot: [0.35, 0, -0.95] });
  const x = R.box = group({ parent: S.scene, pos: [1.22, 0.6, -0.12], rot: [0, -0.3, 0] }); mesh(geo.rbox(0.74, 0.62, 0.5, 0.04), toon(0x5f7fc0), { parent: x, pos: [0, 0.31, 0] }); mesh(geo.rbox(0.8, 0.07, 0.56, 0.03), toon(0x4a66a4), { parent: x, pos: [0, 0.64, 0] });
  mesh(geo.rbox(0.44, 0.05, 0.02, 0.01), toon(0x141a33), { parent: x, pos: [0, 0.5, 0.246], cast: false });
  const lb = canvasTex(640, 200, (c, w, h) => { c.fillStyle = '#fff8e8'; c.fillRect(0, 0, w, h); txt(c, 'objections', w / 2, h / 2 + 4, 112, '#2a2440', { align: 'center' }); }); mesh(geo.plane(0.62, 0.194), toon(0xffffff, { map: lb.tex, flat: 0.7, rim: 0 }), { parent: x, pos: [0, 0.24, 0.254], cast: false });
  R.web = [props.cobweb({ parent: x, size: 0.3, spider: true, pos: [-0.24, 0.59, 0.262] }), props.cobweb({ parent: x, size: 0.24, spider: false, pos: [0.36, 0.67, 0.262], rot: [0, 0, -PI / 2] })];
  return R;
}
const RULES = ['the river is ours', 'so is the forest', 'and the sky, mostly'];

function choreRoom(S) {
  const R = { room: rooms.room(S, { w: 11, d: 9, h: 5, wallZ: -1.6, wall: 0x7fb3a4, wall2: 0x6da392, floor: 'wood', light: { dir: [-0.35, 0.75, 0.65], focus: [0, 0.8, -0.4], size: 4 } }), m: cast('mango') }; S.scene.add(R.m.root);
  R.wb = rooms.whiteboard({ w: 3.0, h: 1.72, draw: () => {} }); R.room.addToWall(R.wb.root, 0.1, 1.62);
  R.chart = canvasTex(1024, 588, () => {}, { dynamic: true }); mesh(geo.plane(2.9, 1.63), toon(0xffffff, { map: R.chart.tex, flat: 0.75, rim: 0 }), { parent: S.scene, pos: [0.1, 1.62, -1.5], cast: false });
  R.goose = new Bird({ kind: 'goose', parent: S.scene, scale: 1.15 }); R.cat = new Cat({ parent: S.scene, scale: 1.1 }); return R;
}
const CHORES = [['bees:', 'pollination ✓✓✓', '#2f9c5c'], ['whales:', '(ask them)', '#3d5afe'], ['cows:', '—', '#1d1420'], ['humans:', 'bins — overdue', '#e0413a']];

const s57 = [
  { id: '5.7a', start: T57a, build: (S) => hall(S),
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut), m = R.m; S.stage.cam([0.5 - 0.5 * k, 5.6 - 1.25 * k, 6.6 - 1.7 * k], [0, 0.55 + 0.1 * k, -1.75], 35);
      m.reset(t).idle(t, 0.6); atTable(m); m.p.handL = [0.2, 0.16, 0.44]; m.p.handR = [-0.2, 0.16 + 0.03 * Math.abs(Math.sin(t * 7)) * (t < U.bigger ? 1 : 0), 0.44];
      m.mood([[0, 'pleased'], [U.bigger - 0.1, 'thinking'], [U.shift + 0.15, 'awkward']], t); m.p.headYaw = kf(t, [[0, 0], [U.bigger - 0.2, 0], [U.bigger + 0.15, 0.6], [U.shift - 0.1, 0.6], [U.shift + 0.25, -0.6], [S.dur, -0.5]]); m.p.lookX = m.p.headYaw; m.p.headPitch = -0.08; m.apply();
    },
    sfx: [[0, 'timpani', { gain: -4 }], [0.1, 'wind', { dur: 3.4, gain: -18 }], [U.shift + 0.1, 'creak', { gain: -12 }]],
    doc: { visual: 'A vast assembly hall. A great round table with twelve chairs; one is taken, by Mango. Eleven are empty.', acting: 'Mango drums his fingers, pleased with himself, then looks left and right along the empty chairs.', camera: 'High wide, slow descending push-in.', env: 'Stone hall, tall windows with light shafts, a banner.', audio: 'One timpani stroke, room air, a distant creak.', transition: 'Hard cut from the picnic; the pace slows.' } },
  { id: '5.7b', start: T57b,
    build(S) { const R = hall(S, [150, 180, 210], true); R.cow = COW({ parent: S.scene, scale: 0.82 }); R.d = new Dog({ parent: S.scene, scale: 1.15 }); R.g = new Bird({ kind: 'goose', parent: S.scene, scale: 1.3 }); R.h = new Bird({ kind: 'hen', parent: S.scene, scale: 1.5 }); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut), m = R.m; S.stage.cam([0, 3.0 - 0.1 * k, 3.7 - 0.5 * k], [0, 1.62, -3.5], 32);
      m.reset(t).idle(t); atTable(m); m.mood([[0, 'pleased'], [W.b[0], 'proud'], [W.b[1], 'determined'], [W.b[2], 'smug']], t); m.pose([[0, 'rest'], [W.b[0], 'raiseR'], [W.b[1], 'pointFwd'], [W.b[2], 'hugSelf']], t, 0.25); m.talkAuto(t, W.b.some((b) => t > b && t < b + 0.6) ? 1 : 0); m.apply();
      const look = (i) => on(t, W.b[i], 0.3), put = (r, x, z, yaw) => { r.reset(t).idle(t); r.p.x = x; r.p.z = z; r.p.yaw = yaw; };
      put(R.cow, -3.25, -4.75, 0.55); R.cow.express(t > W.end - 0.3 ? 'sad' : 'calm'); R.cow.p.headYaw += 0.25 * look(1); R.cow.p.earL = R.cow.p.earR = -0.5 * look(2); R.cow.apply();
      put(R.d, -1.0, -4.3, 0.2); R.d.p.sit = 1; R.d.express(t > W.b[2] ? 'sad' : 'neutral'); R.d.p.headTilt = 0.25 * look(0) - 0.25 * look(2); R.d.apply();
      put(R.g, 1.02, -4.35, -0.25); R.g.express(t > W.b[1] ? 'judging' : 'neutral'); R.g.p.headTilt += 0.15 * look(1); R.g.p.beak = 0.5 * bump(t, W.b[0] + 0.9, 0.4); R.g.apply();
      put(R.h, 2.75, -4.35, -0.45); R.h.express(t > W.b[2] ? 'sad' : 'neutral'); R.h.p.headYaw += 0.4 * look(0) - 0.6 * look(2); R.h.apply();
      ['we want this.', 'build it here.', 'ours.'].forEach((text, i) => ui.bubble(S, t, { text, at: m.headWorld(0, 0.44, 0), t0: W.b[i], dy: -i * 116, tail: i === 0, size: 52, seed: i + 1 }));
    },
    sfx: W.b.map((b, i) => [b, 'bubble_pop', { pitch: i * 2 }]).concat([[W.b[0] + 0.95, 'goose', { gain: -14 }], [W.end - 0.1, 'snort', { gain: -12, pan: -0.5 }]]),
    doc: { visual: 'Mango’s speech bubbles pile up over the table: “we want this.” “build it here.” “ours.” Along the wall a cow, a dog, a goose and a hen stand and wait with nothing over their heads.', acting: 'Mango grows grander with each line; the goose opens its beak and closes it, ears and heads droop.', camera: 'Frontal, low, slow push over the table.', env: 'The hall, animals on both sides of him in the shade of the columns.', audio: 'Three bubble pops, a small ignored honk, a soft snort.', transition: 'Straight cut to an insert.' } },
  { id: '5.7c', start: T57c, build: rulebook,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.02 + 0.12 * k, 3.05 - 0.1 * k, 2.35 - 0.1 * k], [0.04 + 0.06 * k, 0.72, 0.0], 36);
      const st = X.st, n = st.filter((s) => t > s + 0.42).length, idx = Math.min(2, n), hit = t > st[idx] || n > 2, flipT = idx > 0 ? (t - st[idx - 1] - 0.24) / 0.3 : -1, shown = Math.min(2, st.filter((s, i) => i < 2 && t > s + 0.26).length);
      R.rule.redraw((c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); txt(c, `rule ${shown + 1}`, 60, 100, 92, '#8a2c48'); txt(c, RULES[shown], 60, 220, 66, '#2a2440', { max: w - 110 }); c.fillStyle = '#d8ccb4'; [330, 390, 700, 760, 820].forEach((y, i) => c.fillRect(60, y, w - 120 - (i % 3) * 90, 16));
        if (t > st[shown]) { c.save(); c.translate(w / 2, 545); c.rotate(-0.09); c.strokeStyle = c.fillStyle = '#239150'; c.lineWidth = 14; c.beginPath(); c.roundRect(-310, -112, 620, 224, 24); c.stroke(); txt(c, 'approved', 0, -38, 112, '#239150', { align: 'center' }); txt(c, 'no objections', 0, 58, 74, '#239150', { align: 'center' }); c.restore(); } });
      R.flip.visible = flipT > 0 && flipT < 1; R.flip.rotation.z = PI * ease.inOut(clamp(flipT));
      const near = Math.max(...st.map((s) => t < s ? 1 - clamp((s - t) / 0.2) : 1 - clamp((t - s - 0.05) / 0.2))), aside = clamp((t - st[2] - 0.2) / 0.45); const e = ease.inOut(clamp(near));
      R.hand.position.set(-0.42 + 0.47 + 0.22 * (1 - e) + 0.12 * aside, 0.81 + 0.24 * (1 - e) + 0.05 * aside, 0.2 - 0.3 * (1 - e) - 0.12 * aside); R.hand.rotation.z = -0.22 * (1 - e); R.book.position.y = 0.6 - 0.012 * st.reduce((a, s) => a + bump(t, s, 0.14), 0);
      R.web.forEach((q) => q.update && q.update(t));
    },
    sfx: X.st.map((s) => [s, 'stamp']).concat(X.st.slice(0, 2).map((s) => [s + 0.26, 'paper', { gain: -3 }]), [[X.obj, 'cricket', { gain: -6, pan: 0.4 }]]),
    doc: { visual: 'Insert: a fat book, “the rules (by us)”. A human hand stamps page after page “approved — no objections”. Beside it a suggestion box marked “objections” with a cobweb over the slot.', acting: 'The hand stamps three times in rhythm, pages flipping in between, without a pause for thought.', camera: 'High insert, drifting toward the cobwebbed box.', env: 'Wooden desk, peach studio light.', audio: 'Three stamps, page flips, a cricket on “object”.', transition: 'Hard cut back to the hall on “now”.' } },
  { id: '5.7d', start: T57d,
    build(S) { const R = hall(S, [150, 180, 210, 300, 60]); R.cow = COW({ parent: S.scene, scale: 0.86 }); R.d = new Dog({ parent: S.scene }); R.g = new Bird({ kind: 'goose', parent: S.scene, scale: 1.2 }); R.h = new Bird({ kind: 'hen', parent: S.scene, scale: 1.35 }); R.b = new Bee({ parent: S.scene, scale: 2.2 });
      const q = seat(60); props.bookStack({ parent: S.scene, n: 4, pos: [q.x, 0.45, q.z] }); rooms.chair({ parent: S.scene, color: 0xb8405a, pos: [q.x, 0, q.z], rot: [0, q.yaw, 0], scale: 1.12 });
      const pc = canvasTex(384, 192, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); txt(c, 'bee', w / 2, h / 2 + 4, 120, '#2a2440', { align: 'center' }); }); const cd = group({ parent: S.scene, pos: [0.6, 0.67, -1.6], rot: [-0.25, -0.1, 0] }); mesh(geo.rbox(0.42, 0.22, 0.02, 0.01), toon(0xfffaf0), { parent: cd, pos: [0, 0.11, 0] }); mesh(geo.plane(0.4, 0.2), toon(0xffffff, { map: pc.tex, flat: 0.8, rim: 0 }), { parent: cd, pos: [0, 0.11, 0.012], cast: false }); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out), m = R.m; S.stage.cam([-0.05 - 0.12 * k, 1.85, 3.0 - 0.4 * k], [-0.1 - 0.08 * k, 1.14, -3.0], 37);
      m.reset(t).idle(t); atTable(m); m.mood([[0, 'pleased'], [Y.some + 0.12, 'surprise'], [Y.some + 0.7, 'awkward']], t); m.p.handL = [0.2, 0.16, 0.44]; m.p.handR = [-0.2, 0.16, 0.44]; if (t > Y.some) m.lookAt([-1.6, 1.3, -2.2], on(t, Y.some, 0.15)); m.apply();
      const q = seat(-30), g = R.g, w = ease.outBack(clamp((t - Y.some + 0.35) / 0.3)); g.reset(t).idle(t); g.p.x = q.x; g.p.z = q.z + 0.12; g.p.y = 0.47; g.p.yaw = 0.28; g.express(t > Y.some - 0.3 ? 'judging' : 'neutral'); g.p.wingR = 1.1 * w; g.p.beak = 0.7 * flap(t, Y.some, Y.some + 0.6); g.p.lean = 0.05 * w; g.apply(); raiseWing(g, 0.72 * w);
      const s = seat(30), d = R.d; d.reset(t).idle(t); d.p.x = s.x; d.p.z = s.z + 0.05; d.p.y = 0.47; d.p.yaw = -0.3; d.p.sit = 1; d.express(t > Y.some + 0.2 ? 'excited' : 'happy'); d.p.headYaw = -0.5 * on(t, Y.some + 0.1); d.apply();
      const u = seat(60), h = R.h; h.reset(t).idle(t); h.p.x = u.x; h.p.z = u.z + 0.1; h.p.y = 0.74; h.p.yaw = -0.6; h.express('neutral'); h.p.headYaw = -0.5 * on(t, Y.some + 0.15); h.apply();
      const c = R.cow; c.reset(t).idle(t); c.p.x = -2.95; c.p.z = -3.75; c.p.yaw = 0.42; c.express(t > Y.some ? 'curious' : 'content'); c.p.headYaw += 0.35 * on(t, Y.some + 0.1); c.apply();
      const b = R.b; b.reset(t).idle(t); b.p.x = 0.61; b.p.y = 1.03; b.p.z = -1.62; b.p.yaw = -0.2; b.express('determined'); b.apply();
      tr.say(S, t, { text: 'objection.', from: 'goose', at: g.headWorld(0.05, 0.2, 0), side: 'up', dy: 20, t0: Y.some - 0.32, decode: 0.18, size: 70 });
    },
    sfx: [[Y.some - 0.38, 'music_stop', { dur: 1.5 }], [Y.some - 0.32, 'flap', { gain: -3, n: 1 }], [Y.some, 'tr_ding', { gain: 1 }], [Y.some + 0.05, 'goose'], [0, 'bee', { dur: 0.7, gain: -8, pan: 0.3 }], [Y.can, 'gulp', { gain: -4 }]],
    doc: { visual: 'The same table, now filling up: the cow, the goose, Mango, Biscuit, a hen on a stack of books and a bee over its own place card. A wing goes up: “objection.”', acting: 'The goose raises its wing with total composure; every head turns, Mango’s smile collapses.', camera: 'Frontal group shot at table height, slow push toward the goose.', env: 'The hall, warmer and fuller.', audio: 'Music stops. One wing, one ding, one honk, one gulp.', transition: 'Hard cut to the consequences.' } },
  { id: '5.7e', start: T57e, build: choreRoom,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out), m = R.m, tR = [0.05, 0.35, Z.share + 0.15, Z.lot - 0.15]; S.stage.cam([0.0, 1.5, 5.25 - 0.3 * k], [0.0, 1.2, -1], 31);
      R.chart.redraw((c, w, h) => { c.fillStyle = '#f9fbfd'; c.fillRect(0, 0, w, h); txt(c, 'planet — chores', w / 2, 66, 78, '#1d1420', { align: 'center' }); c.fillStyle = '#1d1420'; c.fillRect(230, 112, w - 460, 7);
        CHORES.forEach(([a, b, col], i) => { const u = clamp((t - tR[i] + 0.25) / 0.35); if (u <= 0) return; const y = 184 + i * 108; c.save(); c.beginPath(); c.rect(0, y - 54, 60 + (w - 60) * u, 108); c.clip(); if (i === 3) { c.fillStyle = 'rgba(224,65,58,.14)'; c.fillRect(40, y - 50, w - 80, 100); } txt(c, a, 70, y, 66, '#1d1420'); txt(c, b, 372, y, 66, col, { max: w - 420 }); c.restore(); }); });
      const od = Z.lot + 0.15; m.reset(t).idle(t); m.p.x = -1.95; m.p.z = -0.15; m.p.yaw = 0.42; m.mood([[0, 'neutral'], [Z.share, 'worried'], [od, 'embarrassed']], t); m.pose([[0, 'chin'], [od, 'scratch']], t, 0.25); if (t < od) m.lookAt([0.2, 1.9, -0.2], 0.8); else m.p.lookX = -0.6; m.apply();
      const g = R.goose; g.reset(t).idle(t); g.p.x = 1.95; g.p.z = -0.25; g.p.yaw = -0.55 - 0.25 * on(t, od); g.express('judging'); g.p.wingR = 0.95 * on(t, Z.lot - 0.2, 0.2); g.p.beak = 0.4 * bump(t, od, 0.35); g.apply(); raiseWing(g, 0.75 * on(t, Z.lot - 0.2, 0.2));
      const c = R.cat; c.reset(t).idle(t); c.p.x = 0.95; c.p.z = 0.1; c.p.yaw = -0.35; c.express('judging'); c.p.headYaw = -0.5 * on(t, od, 0.4); c.apply();
    },
    sfx: [[0, 'swish', { gain: -5 }], [0.1, 'scribble', { gain: -5 }], [0.35, 'scribble', { gain: -5 }], [Z.share + 0.1, 'scribble', { gain: -5 }], [Z.lot - 0.2, 'scribble', { gain: -2 }], [Z.lot + 0.2, 'goose', { gain: -9 }]],
    doc: { visual: 'A flat-share whiteboard titled “planet — chores”: bees “pollination ✓✓✓”, whales “(ask them)”, cows “—”, humans “bins — overdue”.', acting: 'Mango studies the list, finds his own line and scratches his head; the goose points a wing at it, Duchess turns her head slowly to him.', camera: 'Frontal medium wide, slow push.', env: 'A shared-flat wall in soft green.', audio: 'Marker strokes, a small accusing honk.', transition: 'Hard cut to the kitchen on “when”.' } },
  { id: '5.7f', start: T57f,
    build(S) { const R = { set: rooms.kitchen(S, { time: 'evening' }), m: cast('mango') }; S.scene.add(R.m.root); R.set.laptop.visible = false; R.set.mug.visible = false; R.set.toaster.visible = false; S.stage.light([-0.3, 0.75, 0.75], [-2.1, 0.8, -0.3], 3.6);
      rooms.sink({ parent: S.scene, w: 2.6, pos: [-1.5, 0, 0.45], color: 0x6fae9f }); R.cow = COW({ parent: S.scene, scale: 0.78 }); R.g = new Bird({ kind: 'goose', parent: S.scene, scale: 1.05 }); R.c = new Cat({ parent: S.scene });
      const suds = toon(0xffffff, { rim: 0.4 }); R.suds = Array.from({ length: 22 }, (_, i) => mesh(geo.sphere(0.05 + 0.05 * hash(i), 14, 10), suds, { parent: S.scene, pos: [-1.72 + 0.62 * (hash(i + 40) - 0.5), 0.62 + 0.06 * hash(i + 9), 0.5 + 0.3 * (hash(i + 80) - 0.5)] }));
      R.bub = Array.from({ length: 6 }, (_, i) => mesh(geo.sphere(0.03 + 0.02 * hash(i + 3), 12, 8), toon(0xe6f7ff, { transparent: true, opacity: 0.6, spec: 1 }), { parent: S.scene, cast: false }));
      R.plate = props.plate({ parent: S.scene, r: 0.19 }); R.stack = [0, 1, 2, 3].map((i) => props.plate({ parent: S.scene, r: 0.17, pos: [-1.02, 0.63 + i * 0.03, 0.5] })); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out), m = R.m, sigh = tw(t, RM.back + 0.1, RM.back + 0.5, 0, 1, ease.inOut); S.stage.cam([-1.8, 1.5, 4.5 - 0.3 * k], [-1.8, 1.2, -0.4], 32);
      const sc = Math.sin(t * 9) * (1 - sigh); m.reset(t).idle(t); m.p.x = -1.95; m.p.z = -0.12; m.p.yaw = 0; m.p.handL = [0.26 + 0.03 * sc, 0.2, 0.42]; m.p.handR = [0.02 - 0.04 * sc, 0.24 + 0.03 * sc, 0.44];
      m.mood([[0, 'neutral'], [RM.room - 0.1, 'annoyed'], [RM.talk, 'exhausted'], [RM.back + 0.3, 'deadpan']], t); m.p.lookX = kf(t, [[0, 0], [0.1, 0.8], [RM.room - 0.1, 0.8], [RM.room, 0.6], [RM.talk - 0.05, 0.6], [RM.talk + 0.05, -0.8], [RM.back, -0.8], [RM.back + 0.15, 0]]); m.p.headYaw = 0.45 * m.p.lookX; m.p.headPitch = 0.14 * sigh; m.p.squash = 1 - 0.05 * sigh; m.apply();
      const h = m.handWorld('L'); R.plate.position.set(h.x - 0.06, h.y + 0.03, h.z + 0.08); R.plate.rotation.set(1.15, 0, 0.2 * sc);
      R.bub.forEach((b, i) => { const u = (t * 0.45 + i / 6) % 1; b.position.set(-1.72 + (i % 2 ? 0.42 : -0.62) + 0.06 * Math.sin(t * 3 + i), 0.75 + 0.9 * u, 0.65); b.scale.setScalar(u > 0.94 ? 0.001 : 1); });
      const c = R.cow; c.reset(t).idle(t); c.p.x = -3.28; c.p.y = 0.62; c.p.z = -2.2; c.p.yaw = 0.16; c.express(t > RM.talk ? 'worried' : 'curious'); c.p.mouth = 0.6 * flap(t, RM.talk, RM.talk + 0.75); c.p.headTilt = 0.1 * on(t, RM.talk); c.apply();
      const g = R.g; g.reset(t).idle(t); g.p.x = -0.6; g.p.y = 0.62; g.p.z = 0.42; g.p.yaw = -0.6; g.express('angry'); g.p.beak = 0.7 * flap(t, 0.05, 0.95); g.p.wingL = g.p.wingR = 0.3; g.p.bounce = 0.02 * Math.sin(t * 10) * (t < 1 ? 1 : 0); g.apply();
      const q = R.c; q.reset(t).idle(t); q.p.x = -2.52; q.p.y = 0.62; q.p.z = 0.42; q.p.yaw = 0.45; q.express('judging'); q.p.mouth = 0.5 * flap(t, RM.room, RM.room + 0.4); q.apply();
      tr.say(S, t, { text: 'you left the lights on.', from: 'goose', at: g.headWorld(0, 0.2, 0), side: 'up', t0: -0.05, decode: 0.05, size: 46, maxWidth: 420 });
      tr.say(S, t, { text: 'the bins.', from: 'cat', at: q.headWorld(-0.12, 0.05, 0), side: 'left', t0: RM.room - 0.05, decode: 0, size: 46 });
      tr.say(S, t, { text: 'about the river…', from: 'cow', at: c.headWorld(0, 0.35, 0), side: 'up', t0: RM.talk - 0.05, decode: 0, size: 46 });
      S.ov.label({ text: 'roommates', x: 960, y: 985, size: 100, t, t0: RM.back - 0.1 });
    },
    sfx: [[0, 'splash', { gain: -10 }], [0.05, 'tr_ding', { gain: -5 }], [0.1, 'goose', { gain: -8, pan: 0.4 }], [RM.room - 0.05, 'tr_ding', { gain: -6 }], [RM.room + 0.05, 'meow', { gain: -12, pan: -0.2 }], [RM.talk - 0.05, 'tr_ding', { gain: -6 }], [RM.talk, 'moo', { gain: -11, pan: -0.5 }], [RM.back - 0.1, 'pop'], [RM.back + 0.25, 'balloon', { gain: -13 }]],
    doc: { visual: 'A shared kitchen. Mango washes up while the goose (“you left the lights on.”), Duchess (“the bins.”) and the cow, her head in through the window (“about the river…”), all talk at him. Label: “roommates”.', acting: 'His eyes jump from one to the next, scrubbing slows, he sighs into the suds and gives the lens a deadpan look.', camera: 'Frontal medium wide, slow push.', env: 'Yellow kitchen in evening light, sink full of foam, soap bubbles drifting.', audio: 'Water, three dings, honk, meow and moo overlapping, a deflating sigh.', transition: 'Holds for the chapter wipe added by the film.' } },
];

export const shots = [...s55, ...s56, ...s57];
shots[shots.length - 1].end = END_T;
export const END = END_T;
