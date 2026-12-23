// SECTION 2 (first part) · beats 2.1 – 2.3 — the real science: whale clicks, elephant names, arguing bats
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, V3 } from '../../engine/core.js';
import { FONT, drawAIFace } from '../../engine/overlay.js';
import { at, bs, section } from '../../engine/timeline2.js';
import { cast } from '../../engine/cast.js';
import { Dog } from '../../engine/animals.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as sea from '../../engine/sea.js';
import * as stages from '../../engine/stages.js';
import * as nature from '../../engine/nature.js';
import * as wild from '../../engine/wild.js';
import * as props from '../../engine/props.js';

const START = section(2).sting.end, END_T = bs('2.4') - 0.3;
const PI = Math.PI, TAU = PI * 2, MINT = '#63f5e1', SUN = '#ffd23f', SKY = '#aee6ff', CORAL = '#ff7a6b', INK = '#2a2d45';
const { Whale } = sea, { Elephant, Bat } = wild;

// ───────── shared helpers ─────────
/** three click patterns (seconds) */
const PAT = { a: [0, 0.3, 0.6, 0.72, 0.84], b: [0, 0.2, 0.4, 0.6, 0.8], c: [0, 0.14, 0.28, 0.7], q: [0, 0.1, 0.42, 0.52] };
const push = (S, t, e = ease.out) => tw(t, 0, S.dur, 0, 1, e);
const v = (p) => (Array.isArray(p) ? p : [p.x, p.y, p.z]);
const mix3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
/** a pattern as a row of dots inside any canvas; `w` = width of one second */
function dotRow(c, pat, x, y, w, r, col) { pat.forEach((p) => dot(c, x + p * w, y, r, col)); }
/** a burst of clicks: fat dots fly from one world point to another */
function clicks(S, t, { from, to, t0, pat, dur = 0.8, color = SUN, r = 19 }) {
  const a = S.stage.project(v(from)), b = S.stage.project(v(to));
  pat.forEach((p) => {
    const u = (t - t0 - p) / dur; if (u <= 0 || u >= 1.25) return;
    const k = clamp(u), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k) - 46 * Math.sin(k * PI), out = clamp((u - 1) / 0.25);
    S.ov.add((c) => {
      c.save(); const near = clamp(1 - u * 3);
      if (near > 0) { c.globalAlpha = near; c.strokeStyle = color; c.lineWidth = 7 * near + 1; c.beginPath(); c.arc(a[0], a[1], 22 + 70 * (1 - near), 0, TAU); c.stroke(); }
      if (out > 0) { c.globalAlpha = 1 - out; c.strokeStyle = color; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r + 34 * out, 0, TAU); c.stroke(); }
      else { c.globalAlpha = 0.28; dot(c, x, y, r * 1.9, color); c.globalAlpha = 1; dot(c, x, y, r * ease.outBack(clamp(u * 7)), color); dot(c, x - r * 0.3, y - r * 0.32, r * 0.27, '#ffffff'); }
      c.restore();
    });
  });
}
function panel(parent, w, h, px, draw, pos, rot, dynamic) {
  const tex = canvasTex(px, Math.round(px * h / w), draw, { dynamic: !!dynamic });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: tex.tex, flat: 1, rim: 0, side: 2 }), { parent, pos, rot: rot || [0, 0, 0], cast: false });
  return { m, redraw: tex.redraw };
}
const txt = (c, s, x, y, size, col, w = 900, align = 'center') => { c.font = `${w} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
/** the smiley with its magnifying glass */
function detective(c, x, y, s, a) {
  drawAIFace(c, x, y, s, { color: MINT });
  const mx = x + s * 0.62, my = y + s * 0.42 + a * s * 0.08;
  c.save(); c.lineCap = 'round'; c.strokeStyle = SUN; c.lineWidth = s * 0.1; c.beginPath(); c.moveTo(mx + s * 0.2, my + s * 0.2); c.lineTo(mx + s * 0.44, my + s * 0.44); c.stroke();
  c.fillStyle = 'rgba(190,240,255,0.35)'; c.strokeStyle = '#ffffff'; c.lineWidth = s * 0.07; c.beginPath(); c.arc(mx, my, s * 0.26, 0, TAU); c.fill(); c.stroke(); c.restore();
}
/** speed lines of a whip pan */
function streaks(S, k, col) { if (k <= 0.01) return; S.ov.add((c) => { c.save(); for (let i = 0; i < 44; i++) { c.globalAlpha = k * (0.2 + 0.5 * hash(i)); c.fillStyle = col[i % col.length]; c.fillRect(-300 + 1500 * hash(i * 3.1), 1080 * hash(i * 1.7), 500 + 1300 * hash(i * 5.3), 6 + 34 * hash(i * 7.9)); } c.restore(); }); }

// ═════════ 2.1 — the microphone ═════════
const T21a = START, T21b = at('2.1', 'It', 2) - 0.14, T21c = at('2.1', 'the') - 0.1, T21d = at('2.1', 'Scientists') - 0.12, T21e = at('2.1', 'and') - 0.12, T22a = bs('2.2') - 0.12;
const A = { h: at('2.1', 'talking') - T21a - 0.2, x: at('2.1', 'dog.') - T21a + 0.12 };
const B = { mic: at('2.1', 'a', 2) - T21b, low: at('2.1', 'lowered') - T21b };
B.splash = B.low + 0.12;
const D = { b1: 0.15, b2: at('2.1', 'recorded') - T21d, num: at('2.1', 'almost') - T21d, numE: at('2.1', 'thousand', 1, 'e') - T21d, b3: at('2.1', 'sperm') - T21d - 0.1, q1: at('2.1', 'quick') - T21d - 0.1, q2: at('2.1', 'of') - T21d };
const E = { tip: at('2.1', 'handed') - T21e, mach: at('2.1', 'machine') - T21e, hunt: at('2.1', 'hunt') - T21e };

function hydroOnCable(S, scale = 1) { const g = group({ parent: S.scene }); sea.hydrophone({ parent: g, scale }); mesh(geo.cyl(0.02, 0.02, 14, 8), toon(0x16233c, { rim: 0 }), { parent: g, pos: [0, 7, 0], cast: false }); return g; }

const s21 = [
  { id: '2.1a', start: T21a,
    build(S) { const R = { set: stages.cyc(S, 'coral'), dog: new Dog({ parent: S.scene }) }; return R; },
    update(S, t, R) {
      const p = push(S, t), d = R.dog;
      S.stage.cam([0.1, 1.0, 3.5 - 0.35 * p], [0.28, 0.72, 0], 28);
      d.reset(t).idle(t); d.p.x = -0.25; d.p.yaw = 0.28; d.p.sit = 1;
      d.mood([[0, 'happy'], [A.h - 0.5, 'proud'], [A.h, 'excited'], [A.x + 0.1, 'confused']], t);
      const inh = tw(t, A.h - 0.55, A.h - 0.1, 0, 1, ease.inOut) * (1 - tw(t, A.h - 0.1, A.h, 0, 1));
      d.p.headPitch = -0.28 * inh; d.p.squash = 1 + 0.07 * inh - 0.08 * bump(t, A.x, 0.3); d.p.mouth = t > A.h - 0.05 && t < A.x + 0.06 ? 0.85 : 0; d.p.ears = t < A.x ? 0.7 * inh + 0.4 : -0.3;
      if (t > A.x) { d.p.lookX = 0.9; d.p.lookY = 0.5; } d.apply();
      const h = S.stage.project(d.headWorld(0, 0.1, 0.1)), bx = 1330, by = 330;
      tr.say(S, t, { text: 'h—', from: 'dog', at: [h[0] + 175, h[1] - 60], side: 'right', dy: -90, t0: A.h - 0.05, t1: A.x + 0.34, decode: 0.1, size: 96 });
      ui.crossOut(S, t, { x: 1235, y: 325, w: 300, h: 210, width: 26, t0: A.x, t1: A.x + 0.4, dur: 0.2 });
      const u = (t - A.x - 0.38) / 0.35; if (u > 0 && u < 1) S.ov.add((c) => { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = '#fff'; c.lineWidth = 12; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 70 + 110 * ease.out(u); c.beginPath(); c.moveTo(1235 + Math.cos(a) * r, 325 + Math.sin(a) * r); c.lineTo(1235 + Math.cos(a) * (r + 40), 325 + Math.sin(a) * (r + 40)); c.stroke(); } c.restore(); });
      S.ov.label({ text: 'not yet', x: 1390, y: 560, size: 120, t, t0: A.x + 0.12, rot: -0.05 });
    },
    sfx: [[A.h - 0.45, 'sniff', { gain: -6 }], [A.h + 0.05, 'pop', { gain: -4 }], [A.x, 'scribble'], [A.x + 0.38, 'cork'], [A.x + 0.7, 'whine', { gain: -9 }]],
    doc: { visual: 'Biscuit sits on a plain coral studio floor and is about to speak: a translator bubble starts with “h—”, a hand-drawn X strikes it out and it pops. Label: “not yet”.', acting: 'A deep proud breath, ears up, mouth open – then a baffled head tilt at the empty air.', camera: 'Medium close-up, quick push-in.', env: 'Seamless coral studio.', audio: 'Sniff, pop, marker stroke, a cork, a tiny whine.', transition: 'Hard cut to the open sea on “It starts”.' } },

  { id: '2.1b', start: T21b,
    build(S) {
      const R = { sea: sea.seaSurface(S, { time: 'day' }), boat: sea.researchBoat({ parent: S.scene, rot: [0, -0.9, 0] }), sci: cast('sciA') };
      R.boat.deck.add(R.sci.root);
      R.d0 = R.boat.anchors.davit[1] - 1.68; R.crank = group({ parent: R.boat.bobG, pos: [-0.04, R.d0 + 0.32, -1.7] });
      mesh(geo.cyl(0.025, 0.025, 0.26, 8), 0xffc531, { parent: R.crank, pos: [0, 0.13, 0] }); mesh(geo.sphere(0.055, 12, 10), 0xff6b5a, { parent: R.crank, pos: [-0.04, 0.26, 0] });
      R.drops = Array.from({ length: 14 }, () => mesh(geo.sphere(0.06, 8, 6), toon(0xe8fbff), { parent: S.scene, cast: false }));
      return R;
    },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([2.1 - 0.35 * p, 2.0, 8.1 - 0.7 * p], [1.35, 1.3, 0], 30);
      R.sea.update(t); R.boat.update(t); R.sea.bob(R.boat, t, { amp: 1.1 });
      const k = kf(t, [[0, 0], [0.25, 0], [B.splash, 0.185], [B.splash + 1.2, 0.42]]); R.boat.lower(k);
      const an = -t * 8; R.crank.rotation.x = an;
      R.boat.updateWorldMatrix(true, true);
      const hand = R.crank.localToWorld(V3(-0.04, 0.26, 0)), s = R.sci, local = R.boat.deck.worldToLocal(hand.clone());
      s.reset(t).idle(t, 0.5); s.p.x = -0.18; s.p.z = -0.35; s.p.yaw = 1.75;
      s.mood([[0, 'determined'], [B.mic + 0.3, 'hopeful'], [B.splash, 'wow'], [B.splash + 0.45, 'happy']], t);
      s.p.bounce += 0.03 * Math.sin(an); s.p.lean = 0.12 + 0.05 * Math.sin(an); s.reach('R', [local.x, local.y, local.z]);
      if (t > B.mic) { s.p.headYaw = -0.35; s.p.lookX = -0.5; s.p.lookY = -0.3; } s.apply();
      const hy = R.boat.anchor('hydrophone'), u = (t - B.splash) / 0.75;
      R.drops.forEach((m, i) => { const a = hash(i) * TAU, sp = 0.35 + 0.6 * hash(i * 3.3); m.visible = u > 0 && u < 1; m.position.set(hy.x + Math.cos(a) * sp * u, 0.05 + (1.1 + hash(i * 7)) * 1.6 * u * (1 - u), hy.z + Math.sin(a) * sp * u); });
      const q = S.stage.project(hy.y > 0.3 ? hy : [hy.x, 0.3, hy.z]);
      S.ov.label({ text: 'a microphone', x: 1370, y: 960, size: 92, t, t0: B.mic, t1: S.dur + 1, arrowTo: [q[0] + 62, q[1] + 30], arrowFrom: [150, -65], bend: 0.3 });
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: 0.1 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0, 'waves', { dur: 2.4 }], [0.25, 'servo', { gain: -8, dur: 1.5 }], [B.mic, 'pop', { gain: -4 }], [B.splash, 'splash', { pan: 0.3 }]],
    doc: { visual: 'A little research boat rocks on a turquoise sea. A scientist cranks the winch and a hydrophone in an orange cage goes over the side. Label: “a microphone”; pill: “real today”.', acting: 'The scientist cranks with her whole body, determined, then wide-eyed at the splash.', camera: 'Wide three-quarter on the working deck, push-in.', env: 'Caribbean sea by day, palm island far off.', audio: 'Surf, winch motor, splash.', transition: 'Cut below the surface, following the hydrophone down.' } },

  { id: '2.1c', start: T21c,
    build(S) {
      const R = { set: sea.underwater(S, { depth: 'mid', surface: true, shafts: 6 }), hy: hydroOnCable(S, 1.5), w: [] };
      [[-3.4, 0, 1.1, 1], [0.1, 1, -0.7, 0.92], [2.4, 2, 0.8, 0.5]].forEach(([x, i, , sc]) => R.w.push(new Whale({ parent: S.scene, scale: sc, calf: i === 2, seed: i + 3 })));
      return R;
    },
    update(S, t, R) {
      const p = push(S, t, ease.inOut); S.stage.cam([0.4, 6.4 - 0.9 * p, 8], [0.2, 5.1 - 1.7 * p, -4], 38);
      R.set.update(t); R.hy.position.set(1.9, 9.2 - 3.6 * tw(t, 0, S.dur, 0, 1, ease.out), 1.5); R.hy.rotation.z = 0.05 * Math.sin(t * 3);
      R.w.forEach((w, i) => { w.reset(t); w.p.x = [-3.6, -0.2, 2.0][i]; w.p.y = [0.9, 0.2, 0.4][i]; w.p.z = [-7, -8.5, -6][i]; w.p.yaw = [0.9, -0.5, -0.9][i]; w.idle(t, 0.3).express('sleepy'); w.p.pitch = -1.45; w.apply(); });
    },
    sfx: [[0, 'underwater', { dur: 1.9 }], [0.05, 'bubbles', { pan: 0.2 }], [0.9, 'sonar', { gain: -8 }]],
    doc: { visual: 'Under the surface the hydrophone sinks through shafts of light. Far below, two sperm whales and a calf hang upright and motionless in the blue.', acting: 'The whales doze, barely drifting.', camera: 'Crane down with the hydrophone, tilting to reveal the whales.', env: 'Open blue water with light shafts and drifting particles.', audio: 'Muffled deep-water ambience, bubbles, one sonar ping.', transition: 'Cut closer on “Scientists”.' } },

  { id: '2.1d', start: T21d,
    build(S) {
      const R = { set: sea.underwater(S, { depth: 'mid', shafts: 5, look: { shadeCol: 0x5a8fd8 } }), hy: hydroOnCable(S, 1.35) };
      R.w1 = new Whale({ parent: S.scene, seed: 3 }); R.w2 = new Whale({ parent: S.scene, scale: 0.92, seed: 4 }); R.kid = new Whale({ parent: S.scene, calf: true, scale: 0.42, seed: 5 }); return R;
    },
    update(S, t, R) {
      const p = push(S, t, ease.inOut); S.stage.cam([-0.5 + 0.9 * p, 2.6, 13.2 - 1.3 * p], [0.1, 2.55, 0], 32);
      R.set.update(t);
      const beats1 = [D.b1, D.b3, D.q1], beats2 = [D.b2, D.q2], a1 = Math.max(...beats1.map((b) => bump(t, b, 1.1))), a2 = Math.max(...beats2.map((b) => bump(t, b, 1.1)));
      const w1 = R.w1.reset(t); w1.p.x = -3.7; w1.p.y = 2.7; w1.p.z = 0; w1.p.yaw = 1.05; w1.idle(t); w1.mood([[0, 'sleepy'], [0.1, 'calm'], [D.b2 + 0.3, 'curious'], [D.b3, 'calm'], [D.q1, 'pleased']], t); w1.p.jaw = 0.3 * a1; w1.p.flipR = 0.7 * a1; w1.apply();
      const w2 = R.w2.reset(t); w2.p.x = 4.1; w2.p.y = 1.7; w2.p.z = -2.2; w2.p.yaw = -1.05; w2.idle(t + 2); w2.mood([[0, 'curious'], [D.b2, 'calm'], [D.b3 + 0.3, 'curious'], [D.q2, 'pleased']], t); w2.p.jaw = 0.3 * a2; w2.p.flipL = 0.7 * a2; w2.apply();
      const k = R.kid.reset(t), sw = t > D.b2 && t < D.b3 ? 1 : -1, face = kf(t, [[0, -0.9], [D.b2, -0.9], [D.b2 + 0.5, 0.9], [D.b3, 0.9], [D.b3 + 0.5, -0.9], [D.q2, -0.9], [D.q2 + 0.5, 0.9]]);
      k.p.x = 0.1; k.p.y = 0.6; k.p.z = 1; k.p.yaw = face; k.idle(t + 1).express('curious'); k.p.lookX = 0.3 * sw; k.p.swim = 0.7; k.p.swimPh = t * 5; k.apply();
      const hits = [...beats1, ...beats2].reduce((m, b) => Math.max(m, bump(t, b + 0.8, 0.9)), 0);
      R.hy.position.set(0.55, 4.6, 1); R.hy.rotation.z = 0.05 * Math.sin(t * 2) + 0.05 * hits * Math.sin(t * 40); R.hy.scale.setScalar(1 + 0.12 * hits);
      const to = [0.55, 4.15, 1], c1 = w1.clickWorld(), c2 = w2.clickWorld();
      clicks(S, t, { from: c1, to, t0: D.b1, pat: PAT.a }); clicks(S, t, { from: c2, to, t0: D.b2, pat: PAT.c, color: SKY }); clicks(S, t, { from: c1, to, t0: D.b3, pat: PAT.b });
      clicks(S, t, { from: c1, to, t0: D.q1, pat: PAT.q, dur: 0.6 }); clicks(S, t, { from: c2, to, t0: D.q2, pat: PAT.q, dur: 0.6, color: SKY });
      tr.raw(S, t, { text: 'click-click  click', at: [430, 400], side: 'right', t0: D.b1 + 0.05, t1: D.b2 + 0.1, size: 56 });
      tr.raw(S, t, { text: 'click-click  click', at: [430, 400], side: 'right', t0: D.q1, t1: S.dur, size: 56, seed: 2 });
      tr.raw(S, t, { text: 'click-click!', at: [1640, 480], side: 'left', t0: D.q2, t1: S.dur, size: 52, seed: 4, color: SKY });
      ui.counter(S, t, { x: 960, y: 960, from: 0, to: 8719, t0: D.num, t1: D.numE, size: 92, prefix: 'calls recorded: ', mono: false, tIn: D.num - 0.1 });
    },
    sfx: [[0, 'underwater', { dur: 5.8 }], [D.b1, 'whale_clicks', { pan: -0.4 }], [D.b2, 'whale_clicks', { pan: 0.4, pitch: 2, seed: 2 }], [D.num, 'type_on', { dur: 1.3, gain: -8 }], [D.b3, 'whale_clicks', { pan: -0.4, seed: 3 }], [D.q1, 'whale_clicks', { pan: -0.4, seed: 4 }], [D.q2, 'whale_clicks', { pan: 0.4, pitch: 2, seed: 5 }]],
    doc: { visual: 'Two whales face each other across the hydrophone. Bursts of clicks leave their heads as fat dots and fly into the microphone, first one whale, then the other. Counter: “calls recorded: 8,719”.', acting: 'Each whale clicks with a small nod of the flipper, the other listens curiously; the calf between them turns from one to the other.', camera: 'Wide two-shot, slow drift and push-in.', env: 'Clear blue deep water.', audio: 'Whale clicks panned left and right, counter ticks, underwater hum.', transition: 'Cut to the lab on “and handed them”.' } },

  { id: '2.1e', start: T21e, end: T22a,
    build(S) {
      const R = { set: stages.lab(S), sci: cast('sciB') }; R.set.bench.visible = false; S.scene.add(R.sci.root);
      const pc = R.pc = group({ parent: S.scene, pos: [0.62, 0, -0.35], rot: [0, -0.1, 0] });
      mesh(geo.rbox(1.5, 1.3, 0.85, 0.1), 0xf2e6c8, { parent: pc, pos: [0, 0.73, 0] }); mesh(geo.rbox(1.3, 0.12, 0.7, 0.04), 0x9aa0b8, { parent: pc, pos: [0, 0.06, 0] });
      mesh(geo.rbox(1.22, 0.86, 0.06, 0.04), 0x2a2d45, { parent: pc, pos: [0, 0.86, 0.42] });
      mesh(geo.lathe([[0.1, 0], [0.12, 0.12], [0.34, 0.4], [0.37, 0.4], [0.37, 0.44], [0.32, 0.43], [0.08, 0.12]]), toon(0xff8a4a, { side: 2 }), { parent: pc, pos: [-0.38, 1.36, 0] });
      [0xff6b5a, 0xffc531, 0x63d98a].forEach((c, i) => mesh(geo.sphere(0.045, 12, 10), c, { parent: pc, pos: [0.32 + i * 0.14, 0.27, 0.43] })); mesh(geo.rbox(0.5, 0.04, 0.03, 0.01), 0x9a8f74, { parent: pc, pos: [-0.3, 0.27, 0.43] });
      R.card = ui.holo(S, { w: 1.12, h: 0.76, res: 720, parent: pc, pos: [0, 0.86, 0.47], glow: false, draw: () => {} });
      mesh(geo.rbox(0.72, 0.34, 0.6, 0.05), 0x6f8fd6, { parent: S.scene, pos: [-0.72, 0.17, -0.15] });
      const cr = R.crate = group({ parent: S.scene }); for (const s of [-1, 1]) { mesh(geo.rbox(0.03, 0.3, 0.36, 0.01), 0xc98a4a, { parent: cr, pos: [s * 0.25, 0, 0] }); mesh(geo.rbox(0.5, 0.3, 0.03, 0.01), 0xe0a45e, { parent: cr, pos: [0, 0, s * 0.18] }); } mesh(geo.rbox(0.5, 0.03, 0.36, 0.01), 0xb87a3e, { parent: cr, pos: [0, -0.14, 0] });
      panel(cr, 0.4, 0.17, 320, (c, w, h) => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, w, h); txt(c, 'clicks', w / 2, h / 2, 92, INK); }, [0, 0, 0.2]);
      R.balls = Array.from({ length: 22 }, (_, i) => mesh(geo.sphere(0.05, 12, 9), toon(i % 3 ? 0xffd23f : 0xaee6ff), { parent: S.scene })); return R;
    },
    update(S, t, R) {
      const zoom = tw(t, S.dur - 0.32, S.dur, 0, 1, ease.in), p = push(S, t);
      S.stage.cam(mix3([0.25, 1.5, 4.5 - 0.3 * p], [0.66, 0.98, 1.6], zoom), mix3([0.08, 1.12, -0.2], [0.62, 0.87, 0], zoom), 30);
      const tip = tw(t, 0.0, E.tip + 0.15, 0.1, 1, ease.inOut) * (1 - tw(t, E.mach + 0.55, E.mach + 0.9, 0, 1, ease.inOut)), s = R.sci, cp = [-0.42 + 0.06 * tip, 1.72 + 0.12 * tip, 0.02];
      s.reset(t).idle(t, 0.5); s.p.x = -0.78; s.p.y = 0.34; s.p.z = -0.15; s.p.yaw = 0.75;
      s.mood([[0, 'determined'], [E.mach, 'happy'], [E.hunt - 0.1, 'confused'], [E.hunt + 0.4, 'wow']], t); s.p.lean = 0.14 * tip;
      const shake = t > E.tip && tip > 0.5 ? 0.02 * Math.sin(t * 34) : 0;
      R.crate.position.set(cp[0], cp[1] - 0.22 + shake, cp[2] + 0.12); R.crate.rotation.set(0, 0.12, -1.15 * tip);
      s.p.handWorldL = [cp[0] + 0.02, cp[1] - 0.26 + shake, cp[2] + 0.32]; s.p.handWorldR = [cp[0] - 0.28, cp[1] - 0.18 + shake, cp[2] + 0.1];
      if (t > E.hunt - 0.2) s.lookAt([0.6, 0.9, 0.2], clamp((t - E.hunt + 0.2) / 0.2)); s.apply();
      const mouth = [0.24, 1.72, -0.31];
      R.balls.forEach((b, i) => { const t0 = E.tip - 0.1 + i * 0.05, u = clamp((t - t0) / 0.42); b.visible = u < 1; const o = [(hash(i) - 0.5) * 0.34, (hash(i * 3) - 0.1) * 0.12, (hash(i * 5) - 0.5) * 0.22];
        if (u <= 0) { R.crate.updateWorldMatrix(true, false); b.position.copy(R.crate.localToWorld(V3(o[0], 0.04 + o[1], o[2]))); } else { const a = [cp[0] + 0.2, cp[1] - 0.1 + o[1], cp[2] + 0.1 + o[2]]; b.position.set(lerp(a[0], mouth[0] + o[0] * 0.5, u), lerp(a[1], mouth[1], u) + 0.22 * Math.sin(u * PI), lerp(a[2], mouth[2], u)); } });
      R.pc.rotation.z = 0.012 * Math.sin(t * 46) * bump(t, E.mach - 0.2, 1.1); R.pc.scale.y = 1 + 0.02 * wobble(t, E.mach, 6, 5);
      R.card.draw((c, w, h) => {
        c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); const on = t > E.mach - 0.15, sc = clamp((t - E.mach) / 1.6), rows = [PAT.a, PAT.b, PAT.c, PAT.a];
        if (on) rows.forEach((r, i) => { const y = h * (0.17 + i * 0.22), hot = Math.abs(sc * 4 - i - 0.5) < 0.6; if (sc * 4.6 > i) { c.fillStyle = hot ? '#2f3a6b' : '#202850'; c.beginPath(); c.roundRect(w * 0.06, y - h * 0.08, w * 0.5, h * 0.16, 18); c.fill(); dotRow(c, r, w * 0.12, y, w * 0.42, 13, hot ? SUN : MINT); } });
        if (on) detective(c, w * 0.74 + 12 * Math.sin(t * 5), h * (0.3 + 0.28 * sc), h * 0.4, Math.sin(t * 6)); else drawAIFace(c, w / 2, h / 2, h * 0.6, { color: MINT });
      }, t);
      S.ov.label({ text: 'hunt for patterns', x: 1270, y: 965, size: 96, t, t0: E.hunt - 0.05, t1: S.dur - 0.45 });
    },
    sfx: [[0, 'whoosh', { gain: -7 }], [E.tip, 'kibble'], [E.mach, 'servo', { gain: -7 }], [E.mach + 0.35, 'bot_happy', { gain: -5 }], [E.hunt - 0.05, 'pop', { gain: -4 }], [E.hunt + 0.3, 'tr_think', { dur: 1.1 }], [E.hunt + 1.4, 'swish']],
    doc: { visual: 'In the lab a scientist on a step tips a crate labelled “clicks” into the hopper of a chunky beige computer. On its screen the mint smiley scans rows of dots with a magnifying glass. Label: “hunt for patterns”.', acting: 'She shakes the last dots out, then bends to the screen, puzzled, then amazed.', camera: 'Medium wide; in the last moment it dives into the screen.', env: 'Bright pale-blue laboratory.', audio: 'Rattling dots, machine motor, happy chirp, scanning ticks.', transition: 'Push into the screen, which becomes the full-frame chart.' } },
];
export const shots = [...s21]; export const END = T22a;
