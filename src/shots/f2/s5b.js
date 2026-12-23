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
  S.stage.look({ lightCol: 0xffe9cf, shadeCol: 0x7a78c0, exposure: 0xffffff });
  S.stage.light([0.4, 0.75, 0.75], [0, 0.5, 0], 4);
  R.bins = [['grey', -1.75, '3'], ['green', 0.55, '7'], ['blue', 1.55, '9'], ['brown', 2.5, '11']].map(([color, x, label], i) => K.wheelieBin({ parent: S.scene, color, label, pos: [x, 0, -0.35], rot: [0, [0.12, 0, -0.1, 0.08][i], 0] }));
  R.ring = K.ringLight({ parent: S.scene, h: 1.2, pos: [-1.55, 0, 0.95], rot: [0, 2.35, 0], scale: 0.85 });
  R.gl = glow(0xfff0c8, 3, 0.25, { parent: S.scene, pos: [-0.4, 0.9, 0.4] });
  props.crate({ parent: S.scene, size: 0.34, pos: [-0.28, 0, 0.12], rot: [0, 0.1, 0] });
  R.rc = new Raccoon({ parent: S.scene, scale: 1.45 });
  R.stick = K.selfieStick({ len: 0.34 }); R.rc.attach(R.stick, 'handR', { rot: [-0.2, 0, 0.5], scale: 0.62 });
  const sg = group({ parent: S.scene, pos: [1.32, 0, -0.95] });
  mesh(geo.cyl(0.035, 0.035, 2.05, 12), toon(0x8a93b0), { parent: sg, pos: [0, 1.02, 0] });
  const st = canvasTex(768, 192, (c, w, h) => { c.fillStyle = '#17804f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28); txt(c, 'elm street', w / 2, h / 2 + 4, 118, '#fff', { align: 'center' }); });
  mesh(geo.rbox(1.16, 0.32, 0.04, 0.02), toon(0x17804f), { parent: sg, pos: [0, 1.98, 0] });
  mesh(geo.plane(1.12, 0.28), toon(0xffffff, { map: st.tex, flat: 0.85, rim: 0 }), { parent: sg, pos: [0, 1.98, 0.022], cast: false });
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
      m.reset(t).idle(t, 0.6); rooms.sitAt(m, sr); m.p.yaw = 0.75;
      m.mood([[0, 'bored'], [A.land, 'surprise'], [A.land + 0.5, 'wow']], t); m.lookAt([1.65, 1, -0.7]);
      m.p.handR = [-0.26, 0.12, 0.42]; m.p.headPitch += 0.05 * bump(t, A.land, 0.3); m.apply();
      const hd = m.handWorld('R'); R.rem.position.set(hd.x, hd.y + 0.04, hd.z + 0.04); R.rem.rotation.set(-0.25 + 0.2 * Math.abs(Math.sin(t / A.land * 4 * PI)) * (t < A.land ? 1 : 0), 0.9, 0);
      d.reset(t).idle(t); d.p.x = sl.pos[0] + 0.12; d.p.y = 0.44; d.p.z = sl.pos[2] + 0.02; d.p.sit = 1; d.p.yaw = 0.95; d.p.headTilt = 0.22 * on(t, A.land + 0.1);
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
      R.mic = stages.micStand({ parent: S.scene, h: 0.72, pos: [-0.62, 0, 0.3], rot: [0, 0.6, 0] });
      R.gr = [-1, 0, 1].map((i) => nature.tufts({ parent: S.scene, n: 26, area: [1.7, 0.16], pos: [i * 1.65, 0, -0.62], color: 0xe6b54c, s: 1.5, seed: i + 9 })); return R; },
    update(S, t, R) {
      softKey(S); R.set.update(t); R.chair.position.set(0.05, 0, 0.1); R.chair.rotation.y = 0.12;
      const push = tw(t, 0, S.dur, 0, 1, ease.out), c = R.cat, u = clamp((t - E.walk) / (S.dur - E.walk));
      S.stage.cam([-0.1, 0.98, 3.55 - 0.2 * push], [0, 0.78, -0.2], 31);
      const x = lerp(-1.75, 1.45, u); c.reset(t).idle(t).walk((x + 2) / Cat.STRIDE / 1.3, 1); c.p.scale = 1.3; c.p.x = x; c.p.z = -0.95; c.p.y = 0.02; c.p.yaw = PI / 2 - 0.35; c.p.headYaw = -0.12; c.p.headPitch = -0.1; c.p.lidU = 0.55; c.apply();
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
      const bp = S.stage.project([0.55, 1.35, -0.1]); stars(S, t, G.five + 0.1, bp[0] - 60, 205, 92);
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

export const shots = [...s55];
shots[shots.length - 1].end = T56a;
export const END = END_T;
