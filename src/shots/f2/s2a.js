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

/** the lab's wall screens: a calm row of dots instead of a second smiley */
function blank(set) { for (const [q, d] of [[set.screen, PAT.a], [set.screenSide, PAT.b]]) q.draw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) dotRow(c, d, w * 0.15, h * (0.28 + i * 0.22), w * 0.8, h * 0.03, 'rgba(99,245,225,0.35)'); }); }

// ═════════ 2.1 — the microphone ═════════
const T21a = START, T21b = at('2.1', 'It', 2) - 0.14, T21c = at('2.1', 'the') - 0.1, T21d = at('2.1', 'Scientists') - 0.12, T21e = at('2.1', 'and') - 0.12, T22a = bs('2.2') - 0.12;
const A = { h: at('2.1', 'with') - T21a, x: at('2.1', 'dog.') - T21a - 0.16 };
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
      tr.say(S, t, { text: 'h—', from: 'dog', at: [h[0] + 120, h[1] - 20], side: 'right', dy: -90, t0: A.h - 0.05, t1: A.x + 0.34, decode: 0.1, size: 96 });
      ui.crossOut(S, t, { x: 1036, y: 240, w: 330, h: 230, width: 26, t0: A.x, t1: A.x + 0.4, dur: 0.2 });
      const u = (t - A.x - 0.38) / 0.35; if (u > 0 && u < 1) S.ov.add((c) => { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = '#fff'; c.lineWidth = 12; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 70 + 110 * ease.out(u); c.beginPath(); c.moveTo(1036 + Math.cos(a) * r, 240 + Math.sin(a) * r); c.lineTo(1036 + Math.cos(a) * (r + 40), 240 + Math.sin(a) * (r + 40)); c.stroke(); } c.restore(); });
      S.ov.label({ text: 'not yet', x: 1390, y: 560, size: 120, t, t0: A.x + 0.04, rot: -0.05 });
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
      const p = push(S, t); S.stage.cam([2.1 - 0.35 * p, 2.0, 8.1 - 0.7 * p], [1.75, 0.95, 0], 31);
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
      S.ov.label({ text: 'a microphone', x: 1500, y: 985, size: 88, t, t0: B.mic, t1: S.dur + 1, arrowTo: [q[0] + 62, q[1] + 30], arrowFrom: [190, -62], bend: 0.35 });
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
      k.p.x = 0.1; k.p.y = 1.15; k.p.z = 1; k.p.yaw = face; k.idle(t + 1).express('curious'); k.p.lookX = 0.3 * sw; k.p.swim = 0.7; k.p.swimPh = t * 5; k.apply();
      const hits = [...beats1, ...beats2].reduce((m, b) => Math.max(m, bump(t, b + 0.8, 0.9)), 0);
      R.hy.position.set(0.55, 4.6, 1); R.hy.rotation.z = 0.05 * Math.sin(t * 2) + 0.05 * hits * Math.sin(t * 40); R.hy.scale.setScalar(1 + 0.12 * hits);
      const to = [0.55, 4.15, 1], c1 = w1.clickWorld(), c2 = w2.clickWorld();
      clicks(S, t, { from: c1, to, t0: D.b1, pat: PAT.a }); clicks(S, t, { from: c2, to, t0: D.b2, pat: PAT.c, color: SKY }); clicks(S, t, { from: c1, to, t0: D.b3, pat: PAT.b });
      clicks(S, t, { from: c1, to, t0: D.q1, pat: PAT.q, dur: 0.6 }); clicks(S, t, { from: c2, to, t0: D.q2, pat: PAT.q, dur: 0.6, color: SKY });
      tr.raw(S, t, { text: 'click-click  click', at: [430, 400], side: 'right', t0: D.b1 + 0.05, t1: D.b2 + 0.1, size: 56 });
      tr.raw(S, t, { text: 'click-click  click', at: [430, 400], side: 'right', t0: D.q1, t1: S.dur, size: 56, seed: 2 });
      tr.raw(S, t, { text: 'click-click!', at: [1640, 480], side: 'left', t0: D.q2, t1: S.dur, size: 52, seed: 4, color: SKY });
      ui.counter(S, t, { x: 960, y: 985, from: 0, to: 8719, t0: D.num, t1: D.numE, size: 92, prefix: 'calls recorded: ', mono: false, tIn: D.num - 0.1 });
    },
    sfx: [[0, 'underwater', { dur: 5.8 }], [D.b1, 'whale_clicks', { pan: -0.4 }], [D.b2, 'whale_clicks', { pan: 0.4, pitch: 2, seed: 2 }], [D.num, 'type_on', { dur: 1.3, gain: -8 }], [D.b3, 'whale_clicks', { pan: -0.4, seed: 3 }], [D.q1, 'whale_clicks', { pan: -0.4, seed: 4 }], [D.q2, 'whale_clicks', { pan: 0.4, pitch: 2, seed: 5 }]],
    doc: { visual: 'Two whales face each other across the hydrophone. Bursts of clicks leave their heads as fat dots and fly into the microphone, first one whale, then the other. Counter: “calls recorded: 8,719”.', acting: 'Each whale clicks with a small nod of the flipper, the other listens curiously; the calf between them turns from one to the other.', camera: 'Wide two-shot, slow drift and push-in.', env: 'Clear blue deep water.', audio: 'Whale clicks panned left and right, counter ticks, underwater hum.', transition: 'Cut to the lab on “and handed them”.' } },

  { id: '2.1e', start: T21e, end: T22a,
    build(S) {
      const R = { set: stages.lab(S), sci: cast('sciB') }; R.set.bench.visible = false; blank(R.set); S.scene.add(R.sci.root);
      const pc = R.pc = group({ parent: S.scene, pos: [0.62, 0, -0.35], rot: [0, -0.1, 0] });
      mesh(geo.rbox(1.5, 1.3, 0.85, 0.1), 0xf2e6c8, { parent: pc, pos: [0, 0.73, 0] }); mesh(geo.rbox(1.3, 0.12, 0.7, 0.04), 0x9aa0b8, { parent: pc, pos: [0, 0.06, 0] });
      mesh(geo.rbox(1.22, 0.86, 0.06, 0.04), 0x2a2d45, { parent: pc, pos: [0, 0.86, 0.42] });
      mesh(geo.lathe([[0.1, 0], [0.12, 0.12], [0.34, 0.4], [0.37, 0.4], [0.37, 0.44], [0.32, 0.43], [0.08, 0.12]]), toon(0xff8a4a, { side: 2 }), { parent: pc, pos: [-0.38, 1.36, 0] });
      [0xff6b5a, 0xffc531, 0x63d98a].forEach((c, i) => mesh(geo.sphere(0.045, 12, 10), c, { parent: pc, pos: [0.32 + i * 0.14, 0.27, 0.43] })); mesh(geo.rbox(0.5, 0.04, 0.03, 0.01), 0x9a8f74, { parent: pc, pos: [-0.3, 0.27, 0.43] });
      R.card = ui.holo(S, { w: 1.12, h: 0.76, res: 720, parent: pc, pos: [0, 0.86, 0.47], glow: false, draw: () => {} });
      mesh(geo.rbox(0.72, 0.34, 0.6, 0.05), 0x6f8fd6, { parent: S.scene, pos: [-0.86, 0.17, -0.2] });
      const cr = R.crate = group({ parent: S.scene }); for (const s of [-1, 1]) { mesh(geo.rbox(0.03, 0.3, 0.36, 0.01), 0xc98a4a, { parent: cr, pos: [s * 0.25, 0, 0] }); mesh(geo.rbox(0.5, 0.3, 0.03, 0.01), 0xe0a45e, { parent: cr, pos: [0, 0, s * 0.18] }); } mesh(geo.rbox(0.5, 0.03, 0.36, 0.01), 0xb87a3e, { parent: cr, pos: [0, -0.14, 0] });
      panel(cr, 0.4, 0.17, 320, (c, w, h) => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, w, h); txt(c, 'clicks', w / 2, h / 2, 92, INK); }, [0, 0, 0.2]);
      R.balls = Array.from({ length: 22 }, (_, i) => mesh(geo.sphere(0.05, 12, 9), toon(i % 3 ? 0xffd23f : 0xaee6ff), { parent: S.scene })); return R;
    },
    update(S, t, R) {
      const zoom = tw(t, S.dur - 0.32, S.dur, 0, 1, ease.in), p = push(S, t);
      S.stage.cam(mix3([0.25, 1.5, 4.5 - 0.3 * p], [0.66, 0.98, 1.6], zoom), mix3([0.08, 1.12, -0.2], [0.62, 0.87, 0], zoom), 30);
      const tip = tw(t, 0.0, E.tip + 0.15, 0.1, 1, ease.inOut) * (1 - tw(t, E.mach + 0.55, E.mach + 0.9, 0, 1, ease.inOut)), s = R.sci, down = tw(t, E.mach + 0.6, E.mach + 1, 0, 1, ease.inOut), cp = [-0.3 + 0.1 * tip - 0.12 * down, 1.62 + 0.2 * tip - 0.42 * down, 0.02 + 0.12 * down];
      s.reset(t).idle(t, 0.5); s.p.x = -0.92; s.p.y = 0.34; s.p.z = -0.2; s.p.yaw = 0.8;
      s.mood([[0, 'determined'], [E.mach, 'happy'], [E.hunt - 0.1, 'confused'], [E.hunt + 0.4, 'wow']], t); s.p.lean = 0.14 * tip;
      const shake = t > E.tip && tip > 0.5 ? 0.02 * Math.sin(t * 34) : 0;
      R.crate.position.set(cp[0], cp[1] - 0.22 + shake, cp[2] + 0.12); R.crate.rotation.set(0, 0.12, -1.15 * tip);
      s.p.handWorldL = [cp[0] + 0.02, cp[1] - 0.4 + shake, cp[2] + 0.28]; s.p.handWorldR = [cp[0] - 0.28, cp[1] - 0.18 + shake, cp[2] + 0.1];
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
      S.ov.label({ text: 'hunt for patterns', x: 1240, y: 995, size: 92, t, t0: E.hunt - 0.05, t1: S.dur - 0.45 });
    },
    sfx: [[0, 'whoosh', { gain: -7 }], [E.tip, 'kibble'], [E.mach, 'servo', { gain: -7 }], [E.mach + 0.35, 'bot_happy', { gain: -5 }], [E.hunt - 0.05, 'pop', { gain: -4 }], [E.hunt + 0.3, 'tr_think', { dur: 1.1 }], [E.hunt + 1.4, 'swish']],
    doc: { visual: 'In the lab a scientist on a step tips a crate labelled “clicks” into the hopper of a chunky beige computer. On its screen the mint smiley scans rows of dots with a magnifying glass. Label: “hunt for patterns”.', acting: 'She shakes the last dots out, then bends to the screen, puzzled, then amazed.', camera: 'Medium wide; in the last moment it dives into the screen.', env: 'Bright pale-blue laboratory.', audio: 'Rattling dots, machine motor, happy chirp, scanning ticks.', transition: 'Push into the screen, which becomes the full-frame chart.' } },
];

// ═════════ 2.2 — a kind of “phonetic alphabet” ═════════
const T22b = at('2.2', 'Whales') - 0.12, T22c = at('2.2', 'The', 3) - 0.12, T22d = at('2.2', 'Do') - 0.14, T22e = at('2.2', 'But') - 0.12, T23a = bs('2.3') - 0.12;
const F = { rand: at('2.2', "aren't") - T22a };
const G = { rh: at('2.2', 'rhythm') - T22b, te: at('2.2', 'tempo,') - T22b, like: at('2.2', 'like') - T22b, build: at('2.2', 'building') - T22b, blocks: at('2.2', 'blocks.') - T22b };
const H = { pho: at('2.2', '"phonetic') - T22c };
const I = { no: at('2.2', 'No.') - T22d, one: at('2.2', 'Not') - T22d };
const J = { def: at('2.2', 'definitely') - T22e, not: at('2.2', 'not', 2) - T22e };
const CH = { x: 330, y: 190, w: 1100, rows: [PAT.b, PAT.a, PAT.c, PAT.a, PAT.b], t0: -0.45, per: 0.035 };
// where each row of tr.codas starts (same arithmetic as the widget), so that the dots can be re-coloured in place
const MATCH = [[1, 3, SUN, F.rand - 0.12], [0, 4, CORAL, F.rand + 0.18]];

const WOOD = 0xf0c98a;
/** a toy block with a dot pattern on its face; origin = centre */
function block(parent, col, pat, bg) {
  const g = group({ parent }); mesh(geo.rbox(0.32, 0.32, 0.3, 0.035), col, { parent: g });
  panel(g, 0.26, 0.26, 256, (c, w, h) => { c.fillStyle = bg; c.beginPath(); c.roundRect(0, 0, w, h, 34); c.fill(); pat(c, w, h); }, [0, 0, 0.153]); return g;
}
const metronome = (n) => (c, w, h) => { for (let i = 0; i < n; i++) { c.fillStyle = INK; c.fillRect(w * (0.5 + (i - (n - 1) / 2) * (0.62 / Math.max(1, n - 1))) - 9, h * 0.24, 18, h * 0.52); } };
const PATS16 = Array.from({ length: 15 }, (_, i) => { const out = [0]; const n = 3 + (i * 7) % 4; for (let j = 1; j < n; j++) out.push(out[j - 1] + (hash(i * 13 + j) > 0.55 ? 0.3 : 0.14)); const m = out[out.length - 1]; return out.map((x) => x / m); });
const drawBoard = (c, w, h, k) => {
  c.fillStyle = '#fdfdf8'; c.fillRect(0, 0, w, h); txt(c, 'sperm whale “phonetic alphabet”', w / 2, h * 0.12, h * 0.088, INK);
  c.fillStyle = '#ff7a6b'; c.fillRect(w * 0.1, h * 0.195, w * 0.8 * clamp(k * 3), 7);
  PATS16.forEach((p, i) => { const q = clamp(k * 20 - i); if (q <= 0) return; const x = w * (0.045 + (i % 5) * 0.185), y = h * (0.28 + Math.floor(i / 5) * 0.23), bw = w * 0.17, bh = h * 0.19, col = ['#e2574a', '#2f7fd6', '#1f9f78', '#b9810c', '#8a55d0'][i % 5];
    c.save(); c.translate(x + bw / 2, y + bh / 2); c.scale(ease.outBack(q), ease.outBack(q)); c.strokeStyle = '#c9cfdf'; c.lineWidth = 4; c.beginPath(); c.roundRect(-bw / 2, -bh / 2, bw, bh, 16); c.stroke(); p.forEach((u) => dot(c, (u - 0.5) * bw * 0.72, 0, 9.5, col)); c.restore(); });
};
const HEADS = [PAT.a, PAT.b, PAT.c, [0, 0.12, 0.5, 0.62], [0, 0.3, 0.42, 0.54, 0.84], [0, 0.4, 0.8]];
const drawBook = (c, w, h) => { tr.drawDictionary(c, w, h, { title: 'whale – english', entries: HEADS.map(() => ({ word: '', def: '' })), holes: [0, 1, 2, 3, 4, 5] });
  const s = h / 600, W_ = w / s, mid = W_ / 2; c.save(); c.scale(s, s); HEADS.forEach((p, i) => { const pg = i < 3 ? 0 : 1; dotRow(c, p, (pg ? mid + 40 : 38) + 18, 82 + (i % 3) * ((600 - 104) / 3) + 26, 210, 14, '#2f5fae'); }); c.restore(); };

const s22 = [
  { id: '2.2a', start: T22a,
    build(S) { return { set: stages.cyc(S, 'navy') }; },
    update(S, t) {
      S.stage.cam([0, 1.5 + 0.1 * push(S, t), 6], [0, 1.2, 0], 32);
      tr.codas(S, t, { ...CH, title: 'sperm whale codas', color: '#8fa6e8' });
      const RH = 96, y0 = CH.y + 92, xa = CH.x + 70, xb = CH.x + CH.w - 70, tmax = Math.max(...CH.rows.flat());
      MATCH.forEach(([a, b, col, t0]) => { const k = clamp((t - t0) / 0.28); if (k <= 0) return;
        S.ov.add((c) => { c.save(); const pu = 1 + 0.25 * bump(t, t0, 0.45);
          for (const r of [a, b]) { const y = y0 + (r + 0.5) * RH, xe = lerp(xa, xb, Math.max(...CH.rows[r]) / tmax); c.globalAlpha = 0.24 * k; c.fillStyle = col; c.beginPath(); c.roundRect(xa - 42, y - 39, (xe - xa + 84) * k, 78, 39); c.fill(); c.globalAlpha = k; c.strokeStyle = col; c.lineWidth = 6; c.stroke(); CH.rows[r].forEach((p) => { const x = lerp(xa, xb, p / tmax); dot(c, x, y, 20 * pu, col); dot(c, x - 6, y - 6, 5, 'rgba(255,255,255,0.7)'); }); }
          const ya = y0 + (a + 0.5) * RH, yb = y0 + (b + 0.5) * RH, x = col === SUN ? CH.x + CH.w + 24 : CH.x - 24, d = col === SUN ? 60 : -60, u = ease.out(clamp((t - t0 - 0.1) / 0.35)); // a bracket ties the twins together
          c.globalAlpha = 1; c.strokeStyle = col; c.lineWidth = 11; c.lineCap = 'round'; c.setLineDash([700 * u, 2000]); c.beginPath(); c.moveTo(x, ya); c.bezierCurveTo(x + d * 1.4, ya, x + d * 1.4, yb, x, yb); c.stroke(); c.restore(); }); });
      const gy = kf(t, [[0, 330], [F.rand - 0.2, 700], [F.rand + 0.2, 560, ease.outBack]]);
      S.ov.add((c) => { c.save(); if (t > F.rand) { c.translate(0, -26 * Math.abs(Math.sin((t - F.rand) * 7)) * clamp(1.6 - (t - F.rand))); } detective(c, 1690, gy, 150, Math.sin(t * 7)); c.restore(); });
      S.ov.label({ text: 'not random', x: 880, y: 930, size: 100, t, t0: F.rand + 0.22 });
    },
    sfx: [[0, 'type_on', { dur: 2, gain: -4 }], [F.rand - 0.12, 'ding'], [F.rand + 0.18, 'ding', { pitch: 4 }], [F.rand + 0.24, 'pop', { gain: -5 }]],
    doc: { visual: 'A full-frame chart, “sperm whale codas”: rows of dots appear click by click; then identical rhythms in different rows light up in the same colour and brackets tie the twins together. Label: “not random”.', acting: 'The mint smiley patrols the rows with its magnifying glass and hops when the match lands.', camera: 'Static graphic frame with a gentle background drift.', env: 'Navy studio.', audio: 'Quick ticks, two rising bells.', transition: 'Cut to the toy blocks on “Whales”.' } },

  { id: '2.2b', start: T22b,
    build(S) {
      const R = { set: stages.lab(S), sci: cast('sciB') }; S.scene.add(R.sci.root); blank(R.set); R.set.bench.children.slice(6).forEach((m) => { m.visible = false; });
      R.r1 = block(S.scene, 0xff7a6b, (c, w, h) => [0.18, 0.34, 0.66, 0.82].forEach((x) => dot(c, w * x, h / 2, 20, INK)), '#fff3e8');
      R.t1 = block(S.scene, 0x4f9df0, metronome(3), '#eaf4ff'); R.t2 = block(S.scene, 0x4cc38a, metronome(6), '#e9fbf0'); return R;
    },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([0.12 - 0.12 * p, 1.42, 3.5 - 0.3 * p], [0, 0.93, -0.2], 30);
      const snap1 = G.te + 0.42, snap2 = G.blocks + 0.02, y = 0.755, z = 0.12;
      const rx = kf(t, [[0, -0.62], [G.rh - 0.15, -0.46], [snap1 - 0.2, -0.46], [snap1, -0.165, ease.in]]), ry = y + 0.16 * bump(t, G.rh - 0.2, 0.6);
      const t1x = kf(t, [[0, 0.62], [G.te - 0.2, 0.46], [snap1 - 0.2, 0.46], [snap1, 0.165, ease.in], [G.like + 0.12, 0.165], [G.like + 0.42, 0.78, ease.inOut]]), t1y = y + 0.16 * bump(t, G.te - 0.2, 0.55), t1z = z - 0.28 * tw(t, G.like + 0.2, G.like + 0.45);
      const t2x = kf(t, [[0, 0.86], [G.like + 0.55, 0.86], [snap2 - 0.16, 0.44, ease.inOut], [snap2, 0.165, ease.in]]), t2y = y + 0.1 * bump(t, G.like + 0.55, 0.45);
      const sh = 0.016 * (wobble(t, snap1, 14, 9) + wobble(t, snap2, 14, 9));
      R.r1.position.set(rx + sh, ry, z); R.t1.position.set(t1x + (t < G.like ? sh : 0), t1y, t1z); R.t2.position.set(t2x + sh, t2y, z + (t < G.like + 0.6 ? 0.1 : 0.1 * (1 - tw(t, G.like + 0.6, snap2 - 0.1))));
      const s = R.sci; s.reset(t).idle(t, 0.4); s.p.z = -0.52; s.p.x = 0.05;
      s.mood([[0, 'determined'], [G.rh, 'happy'], [G.te, 'thinking'], [snap1, 'wow'], [G.like + 0.2, 'sly'], [snap2, 'laugh']], t);
      const right = t < G.like + 0.5 ? [t1x + 0.17, t1y, t1z] : mix3([t1x + 0.17, t1y, t1z], [t2x + 0.17, t2y, z], tw(t, G.like + 0.45, G.like + 0.6));
      s.p.handWorldR = [rx - 0.18, ry + 0.01, z - 0.02]; s.p.handWorldL = [right[0], right[1] + 0.01, right[2] - 0.02]; s.p.elbowL = [1, -0.4, -0.2]; s.p.elbowR = [-1, -0.4, -0.2];
      const fx = t < G.te - 0.2 ? rx : t < snap1 ? t1x : t < G.like ? 0 : t < G.like + 0.45 ? t1x : t2x; s.p.lookX = clamp(fx * 1.6, -1, 1); s.p.lookY = -0.5; s.p.headYaw = 0.3 * clamp(fx * 1.6, -1, 1); s.p.headPitch += 0.1; s.p.bounce += 0.05 * (bump(t, snap1, 0.25) + bump(t, snap2, 0.3)); s.apply();
      // the call each pair makes: a row of dots that plays itself on the table's edge
      const play = (t0, pat, col, t1) => pat.forEach((q, i) => { const u = (t - t0 - q * 0.7) / 0.16; if (u <= 0 || t > t1) return; S.ov.add((c) => { c.save(); const x = 960 + (q - pat[pat.length - 1] / 2) * 620, yy = 985; c.globalAlpha = 0.3; dot(c, x, yy, 52 * clamp(u), col); c.globalAlpha = 1; dot(c, x, yy, 32 * ease.outBack(clamp(u)), col); c.restore(); }); });
      play(snap1, [0, 0.2, 0.62, 0.82], SUN, G.like + 0.35); play(snap2, [0, 0.1, 0.3, 0.4], CORAL, 99);
      const a = S.stage.project([rx, ry + 0.17, z]), b = S.stage.project([t < G.like + 0.5 ? t1x : t2x, y + 0.17, z]);
      S.ov.label({ text: 'rhythm', x: 330, y: 400, size: 100, t, t0: G.rh - 0.05, arrowTo: [a[0] - 60, a[1] - 14], arrowFrom: [40, 70], bend: 0.2 });
      S.ov.label({ text: 'tempo', x: 1590, y: 400, size: 100, t, t0: G.te - 0.05, arrowTo: [b[0] + 60, b[1] - 14], arrowFrom: [-40, 70], bend: -0.2 });
    },
    sfx: [[0, 'swish', { gain: -7 }], [G.rh - 0.05, 'pop', { pan: -0.4, gain: -4 }], [G.te - 0.05, 'pop', { pan: 0.4, gain: -4 }], [G.te + 0.42, 'clunk', { gain: -4 }], [G.te + 0.5, 'whale_clicks', { gain: -5 }], [G.like + 0.15, 'scrape', { gain: -8, pan: 0.4 }], [G.blocks + 0.02, 'clunk', { gain: -4, pitch: 3 }]],
    doc: { visual: 'Chunky toy blocks printed with dots and beats: the scientist snaps a “rhythm” block onto a “tempo” block and a call plays as a row of dots; she swaps the tempo block and gets a different call.', acting: 'She plays like a kid with bricks: concentration, a wow at the first click, a sly look, then a laugh.', camera: 'Medium shot over the table, push-in.', env: 'Laboratory workbench.', audio: 'Wooden clunks, whale clicks, block scraping.', transition: 'Cut to the whiteboard on “The researchers”.' } },

  { id: '2.2c', start: T22c,
    build(S) {
      const R = { set: stages.lab(S), a: cast('sciA'), b: cast('sciB') }; R.set.bench.visible = false; blank(R.set); S.scene.add(R.a.root, R.b.root);
      const bd = group({ parent: S.scene, pos: [0, 1.32, -1.25] }); mesh(geo.rbox(2.72, 1.72, 0.07, 0.04), 0x9aa7b4, { parent: bd, pos: [0, 0, -0.045] }); mesh(geo.rbox(2.2, 0.05, 0.12, 0.02), 0x7a8796, { parent: bd, pos: [0, -0.88, 0.04] });
      for (const s of [-1, 1]) mesh(geo.cyl(0.035, 0.035, 0.6, 10), 0x7a8796, { parent: bd, pos: [s * 1.15, -1.1, -0.05] });
      R.board = panel(bd, 2.6, 1.6, 1024, (c, w, h) => drawBoard(c, w, h, 0), [0, 0, 0.0], null, true); return R;
    },
    update(S, t, R) {
      const p = push(S, t, ease.inOut); S.stage.cam([0.35 - 0.35 * p, 1.35, 5.15 - 0.4 * p], [0, 1.18, -0.9], 32);
      R.board.redraw((c, w, h) => drawBoard(c, w, h, 0.18 + t * 0.75));
      const { a, b } = R; a.reset(t).idle(t); a.p.x = -1.95; a.p.z = -0.55; a.p.yaw = 0.35; b.reset(t).idle(t + 1); b.p.x = 1.92; b.p.z = -0.55; b.p.yaw = -0.35;
      a.mood([[0, 'proud'], [H.pho, 'grin'], [H.pho + 0.9, 'proud']], t); b.mood([[0, 'happy'], [H.pho + 0.2, 'proud'], [H.pho + 1, 'grin']], t);
      a.pose([[0, 'hips'], [0.5, 'offer'], [H.pho, 'armsWide']], t, 0.22); b.pose([[0, 'armsWide'], [H.pho, 'clap']], t, 0.22);
      if (t > H.pho + 0.2) { const q = 0.05 * Math.sin(t * 22); b.p.handL = [0.09 + q, 0.3, 0.4]; b.p.handR = [-0.09 - q, 0.3, 0.4]; b.lookAt([-1.7, 1, -0.4], 0.7); } else b.lookAt([0, 1.4, -1], 0.5);
      a.p.bounce += 0.05 * bump(t, H.pho, 0.35); a.apply(); b.apply();
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: 0.25 });
    },
    sfx: [[0, 'type_on', { gain: -8 }], [0.25, 'pop', { gain: -5 }], [H.pho, 'ding', { gain: -8 }], [H.pho + 0.3, 'applause', { gain: -14, dur: 1 }]],
    doc: { visual: 'A lab whiteboard headed “sperm whale ‘phonetic alphabet’” fills with a neat grid of click patterns. Pill: “real today”.', acting: 'Two scientists flank it like proud parents: one spreads her arms, the other claps.', camera: 'Symmetrical medium wide, slow push-in.', env: 'Laboratory.', audio: 'Marker squeaks, small applause.', transition: 'Cut to the empty dictionary on “Do we know”.' } },

  { id: '2.2d', start: T22d,
    build(S) {
      const R = { set: stages.lab(S), a: cast('sciA') }; R.set.bench.visible = false; blank(R.set); S.scene.add(R.a.root);
      const lc = group({ parent: S.scene, pos: [-0.5, 0, 0.5] }); mesh(geo.cyl(0.07, 0.09, 0.62, 14), 0xa8693a, { parent: lc, pos: [0, 0.33, -0.1] }); mesh(geo.rbox(0.62, 0.07, 0.46, 0.03), 0x8a5230, { parent: lc, pos: [0, 0.04, -0.1] });
      const bk = R.bk = group({ parent: lc, pos: [0, 0.96, 0], rot: [-0.42, 0.1, 0] }); mesh(geo.rbox(1.56, 0.96, 0.05, 0.03), 0x9c5f38, { parent: bk, pos: [0, 0, -0.1] }); mesh(geo.rbox(1.5, 0.06, 0.13, 0.02), 0x8a5230, { parent: bk, pos: [0, -0.5, -0.03] });
      mesh(geo.rbox(1.46, 0.9, 0.05, 0.02), 0x3d5fa8, { parent: bk, pos: [0, 0, -0.05] }); mesh(geo.rbox(1.38, 0.84, 0.04, 0.015), 0xf3e7cb, { parent: bk, pos: [0, 0, -0.02] });
      panel(bk, 1.36, 0.82, 1024, drawBook, [0, 0, 0.002]);
      const pg = (c, w, h) => { c.fillStyle = '#f7ecd4'; c.fillRect(0, 0, w, h); HEADS.slice(0, 3).forEach((p, i) => { dotRow(c, p, 60, h * (0.2 + i * 0.28), w * 0.6, 11, '#2f5fae'); c.fillStyle = '#3b2a1e'; c.beginPath(); c.ellipse(w * 0.36, h * (0.32 + i * 0.28), w * 0.26, h * 0.055, 0.04, 0, TAU); c.fill(); }); };
      R.pages = [0, 1, 2].map(() => { const h = group({ parent: bk, pos: [0, 0, 0.012] }); panel(h, 0.67, 0.8, 420, pg, [0.335, 0, 0]); return h; }); return R;
    },
    update(S, t, R) {
      const p = push(S, t), hush = tw(t, I.no - 0.1, I.no + 0.25, 0, 1, ease.inOut);
      S.stage.cam([0.16, 1.75 - 0.1 * p, 4.05 - 0.35 * p], [0.18, 1.08 + 0.02 * hush, 0], 30);
      // faster and faster: flip n ends at FL[n]
      const FL = [0.55, 0.95, 1.25, 1.48, 1.66, 1.82, 1.97]; let tip = null;
      R.pages.forEach((m, i) => { m.visible = false; });
      FL.forEach((e, i) => { const d = Math.max(0.2, 0.42 - i * 0.04), u = (t - e + d) / d; if (u <= 0 || u >= 1) return; const m = R.pages[i % 3], an = -PI * ease.inOut(u); m.visible = true; m.rotation.y = an; if (!tip) { R.bk.updateWorldMatrix(true, true); tip = m.localToWorld(V3(0.62, -0.1, 0.03)); } });
      const a = R.a; a.reset(t).idle(t, 0.6); a.p.x = 0.88; a.p.z = 0.12; a.p.yaw = -0.42;
      a.mood([[0, 'hopeful'], [0.9, 'confused'], [1.5, 'worried'], [I.no - 0.05, 'shock'], [I.one, 'awkward'], [I.one + 1.0, 'sheepish']], t);
      const shr = tw(t, I.one - 0.1, I.one + 0.18, 0, 1, ease.outBack);
      if (t < I.one - 0.1) { a.lookAt([-0.4, 0.9, 0.7]); const r = tip ? [Math.max(0.08, tip.x), tip.y, Math.max(0.78, tip.z + 0.12)] : [0.2, 0.9, 0.8]; a.p.handWorldR = r; a.p.elbowR = [-0.6, -0.8, 0]; if (t > I.no) a.gesture('cheeks', clamp((t - I.no) / 0.15)); }
      else { a.gesture('shrug'); a.p.yaw = lerp(-0.42, -0.08, clamp(shr)); a.p.bounce += 0.07 * bump(t, I.one, 0.35); a.p.headRoll = 0.2 * shr; a.p.handL = [0.5, 0.36 + 0.16 * shr, 0.14]; a.p.handR = [-0.5, 0.36 + 0.16 * shr, 0.14]; }
      if (t > I.no && t < I.one) a.shake(t, I.no + 0.05, 2); a.p.squash += 0.05 * bump(t, I.no, 0.25); a.apply();
      S.ov.label({ text: 'not one word', x: 960, y: 170, size: 128, t, t0: I.one + 0.05, rot: -0.03 });
    },
    sfx: [[0.3, 'paper'], [0.7, 'paper', { gain: -2 }], [1.05, 'paper'], [1.3, 'paper'], [1.5, 'paper'], [1.75, 'paper'], [I.one + 0.05, 'pop', { gain: -3 }], [I.one + 0.45, 'cricket']],
    doc: { visual: 'An open “whale – english” dictionary on a lectern: the headwords are dot patterns and every definition is a torn hole. Label: “not one word”.', acting: 'The scientist flips pages faster and faster, freezes in shock on “No”, then gives an enormous shrug.', camera: 'Medium shot, push-in.', env: 'Laboratory.', audio: 'Accelerating page flips, silence, a lone cricket.', transition: 'Soft cut under water on “But”.' } },

  { id: '2.2e', start: T22e, end: T23a,
    build(S) { const R = { set: sea.underwater(S, { depth: 'mid', surface: true, shafts: 7, look: { lightCol: 0xfff2de, shadeCol: 0x6f9ae6, rimCol: 0xffd9a0 } }) }; R.mum = new Whale({ parent: S.scene, seed: 3 }); R.kid = new Whale({ parent: S.scene, calf: true, scale: 0.5, seed: 5 }); return R; },
    update(S, t, R) {
      const p = push(S, t, ease.inOut), near = tw(t, 1.55, 2.55, 0, 1, ease.inOut); S.stage.cam([0.5, 2.7, 9.6 - 1.5 * p], [0.45, 3.0, 0], 30);
      R.set.update(t); const m = R.mum.reset(t), k = R.kid.reset(t), c1 = 0.12, c2 = 0.95;
      m.p.x = -2.1; m.p.y = 3.1; m.p.yaw = 1.12; m.idle(t, 0.7); m.mood([[0, 'curious'], [c2, 'calm'], [1.9, 'pleased']], t); m.p.jaw = 0.25 * bump(t, c2, 0.9); m.p.flipL = 0.5 * bump(t, c2, 1); m.p.pitch += 0.05 * near; m.p.x += 0.16 * near; if (near > 0.9) m.p.blink = clamp((t - 2.55) / 0.3); m.apply();
      k.p.x = lerp(3.55, 2.05, near); k.p.y = lerp(2.6, 2.98, near); k.p.z = lerp(0.6, 0.85, near); k.p.yaw = -1.05; k.idle(t + 1, 0.7); k.mood([[0, 'curious'], [c2 + 0.3, 'pleased']], t); k.p.swim = 0.35 + 0.8 * bump(t, 1.5, 1.2); k.p.swimPh = t * 6; k.p.jaw = 0.3 * bump(t, c1, 0.8); k.p.pitch -= 0.1 * near; if (near > 0.9) k.p.blink = clamp((t - 2.6) / 0.3); k.apply();
      clicks(S, t, { from: k.clickWorld(), to: m.eyeWorld('L'), t0: c1, pat: [0, 0.12, 0.36], dur: 0.6, color: SKY, r: 17 });
      clicks(S, t, { from: m.clickWorld(), to: k.eyeWorld('R'), t0: c2, pat: [0, 0.12, 0.36], dur: 0.6, r: 24 });
      S.ov.label({ text: 'not nothing', x: 960, y: 930, size: 112, t, t0: J.not });
    },
    sfx: [[0, 'underwater', { dur: 3.4 }], [0.12, 'whale_clicks', { pan: 0.4, pitch: 6, seed: 7, gain: -3 }], [0.95, 'whale_clicks', { pan: -0.3, seed: 7 }], [1.9, 'whale_song', { gain: -9 }]],
    doc: { visual: 'In warm, sunlit blue a calf clicks three dots at its mother; she answers with the same pattern, and they touch heads. Label: “not nothing”.', acting: 'Curious calf, a calm mother; both close their eyes as their foreheads meet.', camera: 'Medium two-shot, long gentle push-in.', env: 'Open water with golden light shafts.', audio: 'A high coda, the same coda lower, a distant whale song.', transition: 'Cut to a lone whale, then a whip-pan.' } },
];

// ═════════ 2.3 — elephants with something like names, bats with opinions ═════════
const T23b = at('2.3', 'In') - 0.58, T23c = at('2.3', 'call') - 0.12, T23d = at('2.3', 'In', 2) - 0.12, T23e = at('2.3', 'and', 2) - 0.12;
const T23f = at('2.3', 'About') - 0.12, T23g = at('2.3', 'About', 2) - 0.12, T23h = at('2.3', 'About', 3) - 0.12;
const K = { whip: at('2.3', 'whales.') - T23a + 0.02 };
const L = { kenya: at('2.3', 'Kenya,') - T23b - 0.05, rum: at('2.3', 'AI') - T23b - 0.2 }; L.hear = L.rum + 1.15;
const M = { tag: at('2.3', 'something') - T23c - 0.1, names: at('2.3', 'like') - T23c };
const N = { sort: at('2.3', 'computer') - T23d, num: at('2.3', 'sorted') - T23d, numE: at('2.3', 'thousand', 1, 'e') - T23d };
const O = { flip: at('2.3', 'it') - T23e - 0.1, st: at('2.3', 'the') - T23e + 0.1 };
const Q = { food: at('2.3', 'food.') - T23f, spot: at('2.3', 'sleeping') - T23g, off: at('2.3', 'spots.') - T23g, way: at('2.3', 'way') - T23h, too: at('2.3', 'too') - T23h, close: at('2.3', 'close.') - T23h };

const graze = (e, t, ph) => { const s = 0.5 + 0.5 * Math.sin(t * 1.5 + ph); e.p.headPitch = 0.36; e.p.trunkTip = [0.12 + 0.14 * Math.sin(t * 1.1 + ph), 0.14 + 0.5 * s * s * s, 2.15 - 0.2 * s]; e.p.lookY = -0.7; };
/** the slow visible rumble: a fat wavy line whose window travels from a to b */
function rumbleLine(S, t, a, b, t0, dur, col = SUN) {
  const u = (t - t0) / dur; if (u <= 0 || u >= 1.35) return;
  const A_ = S.stage.project(v(a)), B_ = S.stage.project(v(b)), head = ease.inOut(clamp(u)), tail = ease.inOut(clamp(u - 0.38)), n = 70, dx = B_[0] - A_[0], dy = B_[1] - A_[1], len = Math.hypot(dx, dy);
  if (head - tail < 0.01) return;
  S.ov.add((c) => { c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [w, st] of [[26, 'rgba(60,30,50,0.4)'], [14, col]]) { c.beginPath(); for (let i = 0; i <= n; i++) { const k = lerp(tail, head, i / n), env = Math.sin(PI * clamp(i / n)), o = 34 * env * Math.sin(k * len / 26 - t * 7), x = lerp(A_[0], B_[0], k) - dy / len * o, y = lerp(A_[1], B_[1], k) + dx / len * o - 90 * Math.sin(k * PI); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.lineWidth = w; c.strokeStyle = st; c.stroke(); }
    c.restore(); });
}
function nameTag(S, t, x, y, t0) {
  const k = pop(t, t0, 0.32); if (k < 0.01) return;
  S.ov.add((c) => { c.save(); c.translate(x, y); c.rotate(-0.07 + 0.12 * wobble(t, t0, 5, 5)); c.scale(k, k);
    c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 22; c.shadowOffsetY = 8; c.fillStyle = '#e2574a'; c.beginPath(); c.roundRect(-215, -135, 430, 270, 34); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = '#fffdf5'; c.beginPath(); c.roundRect(-199, -42, 398, 146, 14); c.fill(); txt(c, 'hello, my name is', 0, -86, 43, '#ffffff');
    const q = clamp((t - t0 - 0.2) / 0.55); c.strokeStyle = INK; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 90 * q; i++) { const u = i / 90, yy = 31 + 36 * Math.sin(u * 34) * (0.35 + 0.65 * Math.abs(Math.sin(u * 7.3 + 0.6))); if (i) c.lineTo(-160 + 320 * u, yy); else c.moveTo(-160 + 320 * u, yy); } c.stroke(); c.restore(); });
}

const TX = [-0.63, -0.21, 0.21, 0.63], TNAMES = ['about food', 'about sleep', 'about space', 'other'], TCOL = [0xff8a6b, 0x7fa8ff, 0xffc84a, 0x9aa7b4], TY = 1.18, TZ = 0.98;
/** the cave with bats on the roost and the sorting laptop on a flat rock */
function batCave(S, ids) {
  const R = { cv: wild.cave(S, { look: { lightCol: 0xffd6a6, shadeCol: 0x8a78c4 } }) };
  R.bats = ids.map((i, k) => { const b = new Bat({ parent: S.scene, pos: R.cv.spots[i], seed: k + 1 }); return b; });
  mesh(geo.cyl(1.02, 1.25, TY, 11), toon(0x6d5872, { flat: 0 }), { parent: S.scene, pos: [0, TY / 2, 0.72], scale: [1, 1, 0.55] });
  R.lap = props.laptop({ parent: S.scene, pos: [0, TY, 0.6], open: 0.75 });
  R.trays = TX.map((x, i) => {
    const g = group({ parent: S.scene, pos: [x, TY, TZ] }), col = TCOL[i]; mesh(geo.rbox(0.36, 0.02, 0.22, 0.008), col, { parent: g, pos: [0, 0.01, 0] }); mesh(geo.rbox(0.36, 0.1, 0.018, 0.008), col, { parent: g, pos: [0, 0.05, 0.11] }); mesh(geo.rbox(0.36, 0.06, 0.018, 0.008), col, { parent: g, pos: [0, 0.03, -0.11] });
    for (const s of [-1, 1]) mesh(geo.rbox(0.018, 0.08, 0.22, 0.008), col, { parent: g, pos: [s * 0.18, 0.04, 0] });
    const lab = group({ parent: g, pos: [0, 0.05, -0.115] }); mesh(geo.rbox(0.38, 0.13, 0.014, 0.006), 0xfff6e0, { parent: lab, pos: [0, 0.085, -0.009] });
    panel(lab, 0.37, 0.12, 370, (c, w, h) => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, w, h); txt(c, TNAMES[i], w / 2, h / 2 + 3, 60, INK); }, [0, 0.085, 0]);
    const pile = group({ parent: g }); return { g, lab, pile };
  });
  const card = canvasTex(160, 110, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); tr.drawWave(c, 12, 20, w - 24, h - 40, { kind: 'speech', color: '#6a4fd0', seed: 3 }); });
  const cm = toon(0xffffff, { map: card.tex, flat: 1, rim: 0, side: 2 });
  R.cards = Array.from({ length: 30 }, () => mesh(geo.plane(0.13, 0.09), cm, { parent: S.scene, cast: false })); return R;
}
/** cards jump from the screen into the trays; te = seconds since the sorting began */
function sorting(te, R, per = 0.17) {
  R.cards.forEach((m, i) => { const u = clamp((te - i * per) / 0.55), k = [0, 1, 0, 2, 1, 3, 0, 2, 1, 2][i % 10], n = Math.floor(i / 4); m.visible = u > 0; if (!m.visible) return;
    m.position.set(lerp(0, TX[k] + 0.05 * (hash(i) - 0.5), ease.inOut(u)), lerp(TY + 0.34, TY + 0.035 + 0.008 * n, u) + 0.3 * Math.sin(u * PI), lerp(0.46, TZ, u)); m.rotation.set(-1.35 * u, 0.5 * (hash(i * 3) - 0.5) * u, (1 - u) * u * 4 * (hash(i * 7) - 0.5)); });
}
function lapScreen(t, R, busy) { R.lap.redraw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); tr.drawWave(c, 24, h * 0.62, w - 48, h * 0.28, { kind: 'noise', color: SUN, seed: 2, phase: t * 260 * busy }); drawAIFace(c, w / 2, h * 0.33, h * 0.42, { color: MINT }); }); }
const squeak = (S, t, b, text, t0, t1, seed, side, size = 46, color = SUN) => tr.raw(S, t, { text, at: b.headWorld(0, 0.06, 0.08), t0, t1, seed, side, size, color });
const chatter = (t, ph) => Math.max(0, Math.sin(t * 15 + ph)) * (Math.sin(t * 2.3 + ph * 2) > -0.2 ? 0.9 : 0);
const closeCam = (S, x, p, d = 1.45, y = 0) => S.stage.cam([x + 0.03 - 0.03 * p, 2.0 + y, d - 0.1 * p], [x, 1.99 + y, 0], 30);

const s23 = [
  { id: '2.3a', start: T23a,
    build(S) { const R = { set: sea.underwater(S, { depth: 'mid', surface: true, shafts: 6 }) }; R.w = new Whale({ parent: S.scene, seed: 3 }); return R; },
    update(S, t, R) {
      const k = tw(t, K.whip - 0.28, S.dur, 0, 1, ease.in); S.stage.cam([0.4, 2.6, 9.4 - 0.3 * t], [0.4 + 26 * k, 2.8, 0], 32); R.set.update(t);
      const w = R.w.reset(t); w.p.x = -1.2 + 0.6 * t; w.p.y = 2.9; w.p.yaw = 1.0; w.idle(t).swim(t * 4, 0.9); w.mood([[0, 'pleased'], [0.45, 'curious'], [0.85, 'annoyed']], t); w.p.lookZ = 0.3; w.apply();
      streaks(S, clamp(k * 1.3 - 0.15), ['#2b8fe0', '#0f4fa0', '#7fd0ff']);
    },
    sfx: [[0, 'underwater', { dur: 1.2, gain: -3 }], [K.whip - 0.2, 'whoosh', { gain: 1 }]],
    doc: { visual: 'A sperm whale cruises by – and the camera suddenly leaves it.', acting: 'The whale notices it is losing the spotlight: pleased, curious, mildly annoyed.', camera: 'Tracking shot that ends in a whip-pan to the right.', env: 'Blue water.', audio: 'Underwater hum cut off by a big whoosh.', transition: 'Whip-pan into the savanna.' } },

  { id: '2.3b', start: T23b,
    build(S) {
      const R = { set: nature.savanna(S) }, E_ = (o) => new Elephant({ parent: S.scene, ...o }); S.stage.light([-0.35, 0.62, 0.7], [0, 1, -2], 11);
      R.call = E_({ seed: 1 }); R.far = E_({ seed: 2 }); R.mid = E_({ seed: 5 }); R.calf = E_({ calf: true, scale: 0.45, seed: 9 }); return R;
    },
    update(S, t, R) {
      const k = tw(t, 0, 0.42, 1, 0, ease.out), p = push(S, t, ease.inOut); S.stage.cam([0.4 - 0.4 * p, 2.3, 14.4 - 1.2 * p], [0.3 - 20 * k, 2.2, -1], 32); R.set.update(t);
      const c = R.call, f = R.far, m = R.mid, b = R.calf, on = tw(t, L.rum, L.rum + 0.2) * (1 - tw(t, L.rum + 1.3, L.rum + 1.6)), up = tw(t, L.hear, L.hear + 0.4, 0, 1, ease.inOut);
      c.reset(t).idle(t); c.p.x = -4.0; c.p.z = 1.2; c.p.yaw = 0.75; c.mood([[0, 'calm'], [L.rum + 1.3, 'happy']], t); c.p.rumble = on; c.p.headPitch = -0.14 * on; c.p.mouth = 0.4 * on; c.p.headYaw = 0.12; c.apply();
      f.reset(t).idle(t); f.p.x = 3.3; f.p.z = -11; f.p.yaw = 1.75; if (up < 1) graze(f, t, 1); f.p.headPitch = lerp(0.36, -0.08, up); if (up > 0) { const g = f.p.trunkTip; f.p.trunkTip = up < 1 ? [lerp(g[0], 0.05, up), lerp(g[1], 0.35, up), lerp(g[2], 1.75, up)] : null; }
      f.mood([[0, 'calm'], [L.hear + 0.05, 'surprised'], [L.hear + 0.8, 'listening']], t); f.p.headYaw = -1.05 * up; f.p.earL = up; f.p.earR = up; f.p.lookY = lerp(-0.7, 0, up); f.p.bounce = 0.12 * bump(t, L.hear, 0.35); f.p.yaw = 1.75 - 0.55 * up; f.apply();
      m.reset(t).idle(t + 2); m.p.x = -1.0; m.p.z = -4.4; m.p.yaw = 0.95; graze(m, t, 3); m.apply(); b.reset(t).idle(t + 1); b.p.x = 3.6; b.p.z = 2.4; b.p.yaw = -0.6; graze(b, t, 5); b.apply();
      rumbleLine(S, t, c.headWorld(0.3, 0.2, 0.6), f.headWorld(-0.4, 0.2, 0.3), L.rum + 0.1, 1.15);
      ui.lowerThird(S, t, { name: 'kenya', t0: L.kenya, t1: S.dur - 0.5, y: 900 }); tr.fact(S, t, { kind: 'real', corner: 'tr', t0: 0.4 }); streaks(S, k * k * 1.2, ['#f0b650', '#ffd870', '#c47a58']);
    },
    sfx: [[0, 'wind', { dur: 3.4, gain: -10 }], [L.kenya, 'pop', { gain: -6 }], [L.rum, 'rumble', { pan: -0.4, gain: 2 }], [L.hear, 'swish', { pan: 0.4 }], [L.hear + 0.15, 'snort', { pan: 0.4, gain: -9 }]],
    doc: { visual: 'Golden savanna, elephants grazing between acacias. One rumbles; a slow wavy line crosses the plain – and exactly one elephant, far away, lifts its head. Lower third “kenya”, pill “real today”.', acting: 'The caller shivers with the rumble; the one called snaps up, ears out; the others keep eating.', camera: 'Whip-pan settles into a wide shot, slow push-in.', env: 'Savanna at low sun.', audio: 'Wind, a deep rumble, ears flapping.', transition: 'Cut closer on “call each other”.' } },

  { id: '2.3c', start: T23c,
    build(S) { const R = { set: nature.savanna(S) }, E_ = (o) => new Elephant({ parent: S.scene, ...o }); S.stage.light([-0.3, 0.62, 0.75], [0, 1.2, 0], 7); R.call = E_({ seed: 1 }); R.far = E_({ seed: 2 }); R.calf = E_({ calf: true, scale: 0.45, seed: 9 }); return R; },
    update(S, t, R) {
      const p = push(S, t, ease.inOut); S.stage.cam([0.3 - 0.3 * p, 2.0, 11 - 0.9 * p], [0.1, 1.95, 0], 30); R.set.update(t); const c = R.call, f = R.far, b = R.calf, on = bump(t, 0.05, 0.9);
      c.reset(t).idle(t); c.p.x = -3.1; c.p.z = -0.4; c.p.yaw = 0.72; c.mood([[0, 'calm'], [0.7, 'happy']], t); c.p.rumble = on; c.p.mouth = 0.4 * on; c.p.headYaw = 0.1; c.apply();
      f.reset(t).idle(t); f.p.x = 3.2; f.p.z = -0.4; f.p.yaw = -0.72; f.mood([[0, 'listening'], [0.75, 'surprised'], [M.tag, 'happy']], t); f.p.earL = f.p.earR = 0.8 * tw(t, 0.6, 0.8); f.p.headPitch = 0.14 * bump(t, M.tag + 0.35, 0.45) + 0.1 * bump(t, M.tag + 0.85, 0.4); f.p.trunk = -1 + 0.55 * tw(t, M.tag, M.tag + 0.4, 0, 1, ease.outBack); f.p.trunkSway = 0.3; f.apply();
      const lk = kf(t, [[0, -0.8], [0.6, -0.8], [0.85, 0.8], [1.6, 0.8], [1.85, -0.7]]); b.reset(t).idle(t); b.p.x = -0.1; b.p.z = 1.3; b.p.yaw = 0.35 * lk; b.p.headYaw = 0.6 * lk; b.p.lookX = 0.8 * lk; b.mood([[0, 'listening'], [0.85, 'surprised'], [1.85, 'happy']], t); b.apply();
      rumbleLine(S, t, c.headWorld(0.4, 0.2, 0.6), f.headWorld(-0.4, 0.2, 0.6), 0.05, 0.75);
      nameTag(S, t, 1560, 720, M.tag); S.ov.label({ text: 'something like names', x: 960, y: 985, size: 96, t, t0: M.names });
    },
    sfx: [[0.05, 'rumble', { pan: -0.4 }], [M.tag, 'pop'], [M.tag + 0.22, 'scribble', { gain: -4 }], [M.tag + 0.75, 'elephant', { gain: -13, pan: 0.4 }]],
    doc: { visual: 'Closer: caller and called face each other. A hand-drawn sticker pops onto the one who answered: “hello, my name is ~~~~”, the name being a squiggle of waveform. Label: “something like names”.', acting: 'She nods happily and lifts her trunk; the calf looks from one to the other.', camera: 'Two-shot, slow push-in.', env: 'Savanna, low sun.', audio: 'Rumble, pop, pen squiggle, a tiny trumpet.', transition: 'Hard cut to the dark cave on “In another study”.' } },

  { id: '2.3d', start: T23d,
    build: (S) => batCave(S, [2, 3, 4, 5, 6, 7, 8]),
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([0.25 - 0.25 * p, 1.95, 4.15 - 0.4 * p], [0, 1.62, 0.2], 28.5);
      R.bats.forEach((b, i) => { b.reset(t).idle(t); b.express(['angry', 'annoyed', 'angry', 'smug', 'angry', 'annoyed', 'shocked'][i]); const s = i % 2 ? -1 : 1; b.p.headYaw = 0.45 * s; b.p.lookX = 0.7 * s; b.p.mouth = chatter(t, i * 2.1); b.p.lean = 0.25 * s * Math.sin(t * 3 + i); if (i === 1 || i === 4) b.p[s > 0 ? 'wingL' : 'wingR'] = 0.75; b.apply(); });
      for (let i = 0; i < 15; i++) { const t0 = 0.1 + i * 0.3, b = R.bats[(i * 3) % 7]; squeak(S, t, b, ['eek!', 'eek!', 'eek eek!', 'eek!'][i % 4], t0, t0 + 0.55, i + 1, i % 2 ? 'left' : 'right', 40 + 8 * (i % 3), [SUN, '#ffb39e', '#d6b8ff'][i % 3]); }
      R.trays.forEach((q) => { q.lab.rotation.x = 1.5; }); sorting(t - N.sort + 0.35, R); lapScreen(t, R, 1);
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: 0.3 }); ui.counter(S, t, { x: 960, y: 1000, from: 0, to: 15000, t0: N.num, t1: N.numE, size: 92, prefix: 'bat calls: ', mono: false, tIn: N.num - 0.1 });
    },
    sfx: [[0, 'whoosh', { gain: -7 }], [0.1, 'bat', { n: 4, pan: -0.3 }], [1.3, 'bat', { n: 4, pan: 0.3, seed: 2 }], [N.sort - 0.3, 'bot_talk', { gain: -8 }], [N.num, 'type_on', { dur: 1.6, gain: -7 }], [N.sort + 0.4, 'paper', { gain: -9 }], [2.7, 'bat', { n: 5, seed: 3 }], [N.numE, 'ding', { gain: -6 }]],
    doc: { visual: 'A dark cave: a row of bats squeaks all at once (“eek!”). Below, a laptop on a rock deals little waveform cards into four trays. Counter: “bat calls: 15,000”. Pill: “real today”.', acting: 'Every bat is having a row with its neighbour; the smiley on the laptop keeps sorting.', camera: 'Wide, push-in.', env: 'Purple cave with warm side light.', audio: 'A storm of squeaks, cards, counter ticks.', transition: 'Cut in to the trays on “and it turned out”.' } },

  { id: '2.3e', start: T23e,
    build: (S) => batCave(S, [3, 4, 5, 6, 7]),
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([0.05, 1.86, 2.95 - 0.15 * p], [0, 1.44, 0.8], 34);
      R.bats.forEach((b, i) => { b.reset(t).idle(t); b.express(i % 2 ? 'annoyed' : 'angry'); const s = i % 2 ? -1 : 1; b.p.headYaw = 0.45 * s; b.p.mouth = chatter(t, i * 1.7); b.p.lean = 0.25 * s * Math.sin(t * 3 + i); if (t > O.st + 0.7) { b.p.lookY = -0.8; b.p.mouth = 0; b.p.headYaw = 0; b.express('shocked'); } b.apply(); });
      sorting(99, R); lapScreen(t, R, 0.4);
      R.trays.forEach((q, i) => { const t0 = O.flip + i * 0.19; q.lab.rotation.x = 1.5 * (1 - tw(t, t0, t0 + 0.24, 0, 1, ease.outBack)); const hit = O.st + i * 0.27 + 0.14; q.g.position.y = TY + (i < 3 ? 0.02 * wobble(t, hit, 7, 7) : 0);
        if (i < 3) { const s = S.stage.project([TX[i], TY + 0.045, TZ + 0.12]); ui.stamp(S, t, { text: 'argument', x: s[0], y: s[1] + 26, t0: O.st + i * 0.27, size: 50, rot: [-0.12, 0.07, -0.08][i] }); } });
      S.ov.label({ text: 'mostly arguing', x: 960, y: 965, size: 112, t, t0: O.st + 0.88 });
    },
    sfx: [...[0, 1, 2, 3].map((i) => [O.flip + i * 0.19, 'blip', { pitch: i * 2, pan: -0.5 + i * 0.33 }]), ...[0, 1, 2].map((i) => [O.st + i * 0.27 + 0.14, 'stamp', { pan: -0.4 + i * 0.3 }]), [O.st + 0.88, 'pop', { gain: -4 }]],
    doc: { visual: 'The trays’ labels flip up one by one: “about food”, “about sleep”, “about space”, “other”; a rubber stamp hits the first three: “argument”. Label: “mostly arguing”.', acting: 'The bickering bats above fall silent and stare down, caught.', camera: 'High close shot on the trays, small push-in.', env: 'The rock in the cave.', audio: 'Rising blips, three stamp hits.', transition: 'Fast cuts to the arguments on “About food”.' } },

  { id: '2.3f', start: T23f,
    build(S) { const R = batCave(S, [5, 6]); R.fig = wild.fig({ parent: S.scene, scale: 1.7 }); return R; },
    update(S, t, R) {
      closeCam(S, 0.18, push(S, t)); const [a, b] = R.bats, pull = Math.sin(t * 9) * (0.6 + 0.4 * Math.sin(t * 3.3)), y0 = R.cv.spots[5][1];
      a.reset(t).idle(t, 0.3); a.express('angry'); a.p.lean = 0.12 + 0.24 * pull; a.p.headYaw = 0.75; a.p.lookX = 0.9; a.p.wingL = 0.7; a.p.mouth = 0.35; a.apply();
      b.reset(t).idle(t, 0.3); b.express('angry'); b.p.lean = -0.12 + 0.24 * pull; b.p.headYaw = -0.75; b.p.lookX = -0.9; b.p.wingR = 0.7; b.p.mouth = 0.35; b.apply();
      const ha = a.headWorld(0.08, -0.04, 0.1), hb = b.headWorld(-0.08, -0.04, 0.1); R.fig.position.set((ha.x + hb.x) / 2, (ha.y + hb.y) / 2 + 0.01, (ha.z + hb.z) / 2 + 0.03); R.fig.rotation.set(0, 0, 1.5 + 0.3 * pull); R.fig.scale.set(1.7, 2.1 + 0.35 * Math.abs(pull), 1.7);
      squeak(S, t, a, 'eek!!', 0.15, 0.7, 2, 'left', 64); squeak(S, t, b, 'EEK!!', 0.6, 1.2, 3, 'right', 72, '#ffb39e'); S.ov.label({ text: 'food', x: 960, y: 940, size: 116, t, t0: 0.12 });
    },
    sfx: [[0.05, 'bat', { n: 3 }], [0.12, 'pop', { gain: -5 }], [0.6, 'squeak', { n: 3 }], [0.7, 'bat', { n: 2, pitch: -3, seed: 4 }]],
    doc: { visual: 'Vignette one: two bats play tug-of-war over a fig. Label: “food”.', acting: 'Both yank with furious faces, neither lets go.', camera: 'Close two-shot.', env: 'The roost in the cave.', audio: 'Angry squeaks, rubbery stretching.', transition: 'Cut on “About sleeping spots”.' } },

  { id: '2.3g', start: T23g,
    build: (S) => batCave(S, [4, 5]),
    update(S, t, R) {
      const [a, b] = R.bats, sh = tw(t, Q.spot - 0.1, Q.spot + 0.12, 0, 1, ease.outBack), sh2 = tw(t, Q.off - 0.1, Q.off + 0.08, 0, 1, ease.out), fall = clamp((t - Q.off) / 0.6); closeCam(S, -0.12, push(S, t), 1.62, -0.02);
      a.reset(t).idle(t, 0.4); a.p.x += 0.1 * sh + 0.2 * tw(t, Q.off + 0.1, Q.off + 0.4, 0, 1, ease.inOut); a.mood([[0, 'annoyed'], [Q.spot - 0.1, 'angry'], [Q.off + 0.25, 'smug']], t); a.p.lean = 0.3 * sh * (1 - fall) + 0.55 * bump(t, Q.off - 0.12, 0.35); a.p.headYaw = lerp(0.6, 0, tw(t, Q.off + 0.3, Q.off + 0.5)); a.p.lookX = t < Q.off + 0.3 ? 0.8 : 0; a.apply();
      b.reset(t).idle(t, 0.4); b.mood([[0, 'sleepy'], [Q.spot, 'annoyed'], [Q.off, 'shocked']], t); b.p.lean = 0.35 * sh + 0.4 * sh2; b.p.headYaw = -0.5 * sh; b.p.lookX = -0.7 * sh;
      if (fall > 0) { b.p.hang = 1 - tw(t, Q.off + 0.02, Q.off + 0.25); b.p.wrap = 0; b.flap(t * 6); b.p.x += 0.2 * fall + 0.25 * fall * fall; b.p.y -= 0.18 + 0.75 * fall * fall; b.p.mouth = 0.9; } b.apply();
      squeak(S, t, a, 'eek.', Q.spot - 0.05, Q.spot + 0.55, 2, 'left', 60); squeak(S, t, b, 'eeeeek!', Q.off + 0.02, Q.off + 0.7, 5, 'right', 72, '#ffb39e'); S.ov.label({ text: 'sleeping spot', x: 560, y: 940, size: 112, t, t0: Q.spot });
    },
    sfx: [[Q.spot - 0.1, 'swish'], [Q.spot, 'pop', { gain: -5 }], [Q.spot + 0.05, 'bat', { pitch: -4 }], [Q.off - 0.05, 'pat'], [Q.off, 'bat', { n: 2, pitch: 3 }], [Q.off + 0.05, 'flap', { n: 3, pan: 0.4 }]],
    doc: { visual: 'Vignette two: one bat shoulders its dozing neighbour right off the roost and takes the place. Label: “sleeping spot”.', acting: 'Annoyed shove, second shove, then a smug wrap of the wings; the other flaps away in shock.', camera: 'Close two-shot, slightly wider.', env: 'The roost.', audio: 'Shove, squeaks, flapping.', transition: 'Cut on “About who”.' } },

  { id: '2.3h', start: T23h, end: END_T,
    build: (S) => batCave(S, [5, 6]),
    update(S, t, R) {
      const [a, b] = R.bats, hops = [at('2.3', 'sitting') - T23h, Q.way, Q.too, Q.close + 0.1], x = hops.reduce((s, h) => s + tw(t, h, h + 0.16, 0, 1, ease.out), 0), hop = hops.reduce((m, h) => Math.max(m, bump(t, h, 0.18)), 0), touch = Q.close + 0.24;
      closeCam(S, 0.1 - 0.03 * x, push(S, t, ease.inOut), 1.5 - 0.06 * x);
      a.reset(t).idle(t, 0.3); a.mood([[0, 'neutral'], [hops[0], 'annoyed'], [Q.too, 'angry'], [touch, 'shocked'], [touch + 0.55, 'annoyed']], t); a.p.lean = -0.13 * x - 0.12 * bump(t, touch, 0.3); a.p.wingL = t > hops[0] - 0.05 ? 0.66 + 0.06 * Math.sin(t * 9) : 0; if (t > touch) a.p.wingL = 0;
      a.p.headYaw = kf(t, [[0, 0.1], [hops[0], 0.55], [touch + 0.5, 0.55], [touch + 0.7, 0]]); a.p.lookX = kf(t, [[0, 0], [hops[0], 0.9], [touch + 0.5, 0.9], [touch + 0.62, 0]]); a.p.ears = -0.6 * clamp(x / 2); a.p.mouth = bump(t, Q.way - 0.1, 0.35) + bump(t, touch, 0.3); a.apply();
      b.reset(t).idle(t, 0.3); b.p.x += 0.16 - 0.095 * x; b.p.y += 0.012 * hop; b.p.sway = 0.35 * hop; b.p.lean = 0; b.mood([[0, 'sleepy'], [hops[0], 'neutral'], [Q.too, 'smug'], [touch + 0.3, 'sleepy']], t); b.p.headYaw = lerp(-0.4, 0.05, clamp(x / 3)); b.p.lookX = -0.3; if (t > touch) { b.p.headTilt = 0.22 * tw(t, touch + 0.1, touch + 0.5); b.p.lean = -0.12; } b.apply();
      squeak(S, t, a, 'eek!', Q.way - 0.1, Q.way + 0.45, 2, 'left', 60); squeak(S, t, a, 'EEK!!', touch, touch + 0.55, 4, 'left', 78, '#ffb39e'); S.ov.label({ text: 'too close', x: 960, y: 940, size: 116, t, t0: Q.too - 0.05 });
    },
    sfx: [[at('2.3', 'sitting') - T23h, 'squeak', { pan: 0.2 }], [Q.way, 'squeak', { pan: 0.15, pitch: 2 }], [Q.way + 0.02, 'bat', { gain: -4 }], [Q.too, 'squeak', { pitch: 4 }], [Q.too, 'pop', { gain: -6 }], [Q.close + 0.1, 'squeak', { pitch: 6 }], [Q.close + 0.24, 'music_stop', { dur: 1 }], [Q.close + 0.26, 'bat', { n: 2, pitch: -3 }]],
    doc: { visual: 'Vignette three: a bat leans away with one wing held out like a barrier while its neighbour shuffles closer, and closer, and snuggles up. Label: “too close”.', acting: 'Side-eye turns to outrage to a deadpan look; the intruder dozes off, perfectly content.', camera: 'Close two-shot that creeps in with every hop.', env: 'The roost.', audio: 'Tiny squeaky shuffles, an outraged squeak, silence.', transition: 'Hard cut to the next beat.' } },
];
export const shots = [...s21, ...s22, ...s23];
export const END = END_T;
