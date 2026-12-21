// SECTION 7 (second half) · beats 7.7 – 7.10 · the two conditions, it's decided now, nobody knows, the confession
import { mesh, geo, toon, group, canvasTex, glow, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash } from '../engine/core.js';
import { at, bs, section } from '../engine/timeline.js';
import { cast } from '../engine/cast.js';
import { Bot } from '../engine/bot.js';
import { Dog } from '../engine/animals.js';
import { drawAIFace, FONT } from '../engine/overlay.js';
import * as ui from '../engine/ui.js';
import * as P from '../engine/props.js';
import * as rooms from '../engine/rooms.js';
import { cyc, gameShow, lab, voidStage } from '../engine/stages.js';

const START = bs('7.7') - 0.3, END_T = section(8).sting.start;
const PI = Math.PI, MINT = '#63f5e1', NAVY = '#141a33', INK = '#2a2440', RED = '#e8453c';

// ───────── helpers ─────────
const add = (S, ...hs) => hs.forEach((h) => S.scene.add(h.root));
/** flat canvas card in the world, faces +Z */
function card(parent, w, h, draw, o = {}) {
  const res = o.res ?? 512, ct = canvasTex(res, Math.round(res * h / w), draw, o.dynamic ? { dynamic: true } : {});
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: ct.tex, flat: o.flat ?? 0.85, rim: 0, transparent: true }), { parent, pos: o.pos, rot: o.rot, cast: false });
  m.userData.ct = ct; return m;
}
function rbg(c, w, h, fill, r = 0.1, line, lw = 0.04) {
  c.clearRect(0, 0, w, h); c.fillStyle = fill; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, Math.min(w, h) * r); c.fill();
  if (line) { c.strokeStyle = line; c.lineWidth = Math.min(w, h) * lw; c.stroke(); }
}
function words(c, lines, x, y, size, color, lh = 1.15) {
  c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color;
  lines.forEach((s, i) => c.fillText(s, x, y + (i - (lines.length - 1) / 2) * size * lh));
}
/** the two conditions that hang on door 3: k1 / k2 = 0..1 tick progress (0 = empty box, text still blank) */
function drawConds(c, w, h, k1 = 0, k2 = 0) {
  rbg(c, w, h, '#fff6df', 0.09, '#8a5a14');
  words(c, ['only if:'], w / 2, h * 0.17, h * 0.15, '#8a5a14');
  [[k1, 'wants what’s good for us'], [k2, 'we keep asking']].forEach(([k, txt], i) => {
    const y = h * (0.47 + 0.31 * i), s = h * 0.2, x = w * 0.06;
    c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = h * 0.022; c.beginPath(); c.roundRect(x, y - s / 2, s, s, s * 0.18); c.fill(); c.stroke();
    const tx = x + s + w * 0.035, tw_ = w - tx - w * 0.04;
    if (k <= 0) { c.strokeStyle = '#c9b48a'; c.lineWidth = h * 0.035; c.lineCap = 'round'; c.setLineDash([h * 0.02, h * 0.07]); c.beginPath(); c.moveTo(tx + 10, y + h * 0.02); c.lineTo(tx + tw_ - 10, y + h * 0.02); c.stroke(); c.setLineDash([]); return; }
    let fs = h * 0.135; c.font = `900 ${fs}px ${FONT}`; const m = c.measureText(txt).width; if (m > tw_) fs *= tw_ / m;
    c.font = `900 ${fs}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = INK; c.globalAlpha = clamp(k * 1.6); c.fillText(txt, tx, y); c.globalAlpha = 1;
    const a = [x + s * 0.18, y], b = [x + s * 0.42, y + s * 0.28], d = [x + s * 1.02, y - s * 0.55], u = clamp(k * 2), v = clamp(k * 2 - 1);
    c.strokeStyle = '#1fae5a'; c.lineWidth = h * 0.06; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(lerp(a[0], b[0], u), lerp(a[1], b[1], u)); if (v > 0) c.lineTo(lerp(b[0], d[0], v), lerp(b[1], d[1], v)); c.stroke();
  });
}
/** the same board as an overlay card in the corner; a tick draws at t = at1 / at2 */
function condCard(S, t, o) {
  const k = pop(t, o.t0 ?? 0, 0.35); if (k <= 0.01) return;
  const w = 640, h = 300, x = o.x, y = o.y, k1 = o.at1 == null ? (o.done1 ? 1 : 0) : clamp((t - o.at1) / 0.35), k2 = o.at2 == null ? 0 : clamp((t - o.at2) / 0.35);
  const hit = 1 + 0.07 * (bump(t, o.at1 ?? -9, 0.35) + bump(t, o.at2 ?? -9, 0.35));
  S.ov.add((c) => { c.save(); c.translate(x, y); c.rotate(-0.025); c.scale(k * hit, k * hit); c.translate(-w / 2, -h / 2); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = '#fff6df'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 26); c.fill(); c.shadowColor = 'transparent'; drawConds(c, w, h, k1, k2); c.restore(); });
}
/** cartoon sweat drops / relief puffs in screen space */
function drops(S, t, x, y, n = 3) {
  S.ov.add((c) => { for (let i = 0; i < n; i++) { const u = (t * 1.4 + i / n) % 1, sx = x + (i % 2 ? 1 : -1) * (60 + 22 * i) + (i % 2 ? 30 : -30) * u, sy = y - 40 + 80 * u + 12 * i; c.save(); c.globalAlpha = bump(u, 0, 1); c.translate(sx, sy); c.fillStyle = '#9fe0ff'; c.strokeStyle = '#2a6a9a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(17, 4, 0, 14); c.quadraticCurveTo(-17, 4, 0, -24); c.fill(); c.stroke(); c.restore(); } });
}
function puffs(S, t, t0, x, y, o = {}) {
  const u = (t - t0) / (o.dur ?? 0.7); if (u <= 0 || u >= 1) return;
  S.ov.add((c) => { c.save(); c.globalAlpha = 0.85 * (1 - u); c.fillStyle = o.color ?? '#e8e2f4'; for (let i = 0; i < (o.n ?? 12); i++) { const a = o.a != null ? o.a + (hash(i) - 0.5) * 1.1 : hash(i) * PI * 2, d = (o.r ?? 150) * ease.out(u) * (0.4 + 0.6 * hash(i + 7)); c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, (10 + 24 * hash(i + 3)) * (0.5 + u), 0, 7); c.fill(); } c.restore(); });
}

// ═════════ 7.7a · door three and its two boxes ═════════
const T7a = START, T7b = at('7.7', 'The machines') - 0.14, T7c = at('7.7', 'not') - 0.1, T7d = at('7.7', 'And we') - 0.14, T8a = bs('7.8') - 0.16;
const A7 = { third: at('7.7', 'third') - T7a, two: at('7.7', 'two') - T7a, things: at('7.7', 'things') - T7a, true_: at('7.7', 'true') - T7a };
function doorsSet(S) {
  const R = { set: gameShow(S, { colors: [0x3fae6a, 0x5a5fe0, 0xf2a21c] }), h: cast('mango') }; add(S, R.h);
  const b = R.board = group({ parent: S.scene, pos: [2.05, 1.95, -0.6] });
  for (const s of [-1, 1]) mesh(geo.cyl(0.008, 0.008, 0.5, 6), toon(0x6a4a1a), { parent: b, pos: [s * 0.42, -0.06, 0], rot: [0, 0, s * 0.25], cast: false });
  mesh(geo.rbox(1.3, 0.62, 0.05, 0.03), toon(0xb07a24), { parent: b, pos: [0, -0.6, -0.03] });
  card(b, 1.26, 0.59, (c, w, h) => drawConds(c, w, h), { res: 640, pos: [0, -0.6, 0.002] });
  R.gold = glow(0xffd166, 4.5, 0.3, { parent: S.scene, pos: [2.05, 1.2, -0.7] });
  return R;
}
const shot77a = { id: '7.7a', start: T7a, build: doorsSet,
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out), h = R.h;
    S.stage.cam([1.9 + 0.2 * push, 1.5, 5.6 - 0.9 * push], [2.45, 1.45, -0.6], 31);
    R.set.update(t); R.set.doors[2].setOpen(0.07 + 0.02 * Math.sin(t * 3));
    const drop = tw(t, A7.two - 0.45, A7.two, 0, 1, ease.outBack);
    R.board.visible = t > A7.two - 0.45; R.board.position.y = 3.9 - 1.9 * drop; R.board.scale.setScalar(1.12); R.board.rotation.z = 0.07 * wobble(t, A7.two, 7, 3) + 0.03 * wobble(t, A7.things, 8, 4);
    R.gold.material.opacity = 0.28 + 0.12 * bump(t, A7.third, 0.8);
    h.reset(t).idle(t); h.p.x = 3.3; h.p.z = 0.25; h.p.yaw = -0.45;
    h.mood([[0, 'pleased'], [A7.two - 0.05, 'surprise'], [A7.things + 0.1, 'thinking'], [A7.true_, 'worried']], t);
    h.gesture(t > A7.things ? 'chin' : 'rest');
    h.lookAt(t < A7.true_ + 0.1 ? [2.05, 1.5, -0.5] : [2.6, 1.1, 5], t < A7.true_ + 0.1 ? 0.8 : 0.7); h.apply();
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [A7.third, 'ding', { gain: -5 }], [A7.two - 0.4, 'slide', { gain: -8, dur: 0.4 }], [A7.two, 'clunk', { gain: -5 }], [A7.things + 0.05, 'blip']],
  doc: { visual: 'Game-show stage: the golden third door glows, slightly ajar. A wooden checklist board (“only if:”) drops down on two strings in front of it, both boxes empty.', acting: 'Mango admires the door, jumps as the board drops, strokes his chin, then shoots the lens a doubtful look.', camera: 'Slow push-in toward door three.', env: 'Purple game-show stage with chase lights.', audio: 'Ding, a short slide whistle and a clunk as the board lands.', transition: 'Cut to a clean studio for condition one.' } };

// ═════════ 7.7b/c · “i want a hot dog” ═════════
const B7 = { type0: 0.12, type1: at('7.7', 'want') - T7b + 0.15, think: at('7.7', 'what') - T7b, glance: at('7.7', 'actually') - T7b, good: at('7.7', 'good') - T7b };
const C7 = { give: at('7.7', 'just') - T7c, got: at('7.7', 'whatever') - T7c, tag: at('7.7', 'literally') - T7c - 0.1, tick: at('7.7', 'typed') - T7c - 0.45 };
function hotdogSet(S) {
  const R = { set: cyc(S, { color: 'lilac', shadowSize: 6 }), h: cast('mango') }; add(S, R.h);
  R.phone = P.phone({ parent: S.scene, scale: 1.15 });
  R.bot = new Bot({ parent: S.scene });
  R.dog = new Dog({ parent: S.scene, scale: 1.05 });
  // the giant bun and heat lamp from the last time somebody asked for a hot dog
  const g = group({ parent: S.scene, pos: [1.85, 0, -0.55], rot: [0, -0.2, 0] });
  mesh(geo.cyl(0.55, 0.62, 0.12, 28), toon(0xfbf7ef), { parent: g, pos: [0, 0.06, 0] });
  for (const z of [-0.24, 0.24]) mesh(geo.capsule(0.17, 0.66, 8, 16), toon(0xe8a55a), { parent: g, pos: [0, 0.27, z], rot: [0, 0, PI / 2] });
  mesh(geo.cyl(0.025, 0.025, 1.7, 8), toon(0x2a2d45), { parent: g, pos: [0.68, 0.85, -0.2] });
  mesh(geo.box(0.7, 0.04, 0.04), toon(0x2a2d45), { parent: g, pos: [0.34, 1.7, -0.2] });
  mesh(geo.cyl(0.11, 0.28, 0.22, 24), toon(0xc9ced8, { spec: 0.6 }), { parent: g, pos: [0, 1.6, -0.2] });
  R.heat = glow(0xff7a2a, 1.7, 0.5, { parent: g, pos: [0, 1.4, -0.1] });
  R.food = group({ parent: S.scene });
  P.plate({ parent: R.food, r: 0.2 }); P.hotDog({ parent: R.food, pos: [0, 0.03, 0], rot: [0.3, 0.1, 0], scale: 1.35 });
  return R;
}
/** everyone in the hot-dog studio; tb = seconds since 7.7b, tc = seconds since 7.7c (negative before it) */
function hotdogPose(S, tb, tc, R) {
  const { h, bot: b, dog: d } = R;
  R.heat.material.opacity = 0.45 + 0.1 * Math.sin(tb * 9);
  const got = tc > C7.got, relief = tw(tc, C7.give + 0.1, C7.give + 0.55, 0, 1, ease.inOut);
  h.reset(tb).idle(tb); h.p.x = -1.05; h.p.z = 0.25; h.p.yaw = 0.55;
  if (tc < 0) {
    h.mood([[0, 'pleased'], [B7.type1, 'hopeful'], [B7.glance + 0.1, 'confused']], tb);
    h.gesture('phone');
    if (tb < B7.type1) { h.p.handR = [-0.1 + 0.025 * Math.sin(tb * 26), 0.2 + 0.015 * Math.sin(tb * 31), 0.34]; h.p.lookY = -0.6; h.p.headPitch += 0.12; }
    else h.lookAt([0.25, 0.9, 0.2], 0.9);
  } else {
    h.mood([[0, 'confused'], [C7.give, 'surprise'], [C7.got, 'love'], [C7.tick + 0.15, 'grin']], tc);
    h.gesture(tc < C7.give ? 'phone' : 'holdBoth'); h.lookAt(got ? [-0.5, 0.45, 1.2] : [0.25, 0.9, 0.2], 0.8);
    h.p.bounce += 0.06 * bump(tc, C7.got, 0.3);
  }
  h.apply();
  const hl = h.handWorld('L'); R.phone.root.visible = tc < C7.give; R.phone.root.position.set(hl.x - 0.02, hl.y + 0.08, hl.z + 0.05); R.phone.root.rotation.set(-0.3, PI + 0.5, 0);
  // the dog: nervous, then limp with relief
  d.reset(tb).idle(tb, 1); d.p.x = 0.95; d.p.z = 0.45; d.p.yaw = -0.45; d.p.sit = 1 - relief; d.p.lie = relief;
  d.express(relief > 0.5 ? 'happy' : 'confused'); d.p.headTilt = relief > 0.5 ? 0.1 : 0;
  d.p.ears = relief > 0.5 ? 0.1 : -0.8 * tw(tb, B7.think, B7.glance, 0, 1); d.p.tail = relief > 0.5 ? 1.2 : 0; d.p.mouth = relief > 0.5 ? 0.5 : 0; d.p.tongue = relief > 0.5 ? 1 : 0;
  d.p.headDrop = 0.35 * relief * (1 - tw(tc, C7.got + 0.4, C7.got + 0.7, 0, 1));
  d.p.x += tb > B7.glance && relief < 0.3 ? 0.008 * Math.sin(tb * 55) : 0;
  d.p.lookX = relief < 0.5 ? -0.7 : 0; d.apply();
  // the Bot: thinks, glances at Biscuit, serves food
  const look = tw(tb, B7.glance - 0.1, B7.glance + 0.15, 0, 1) * (tc > -0.0 ? 1 - tw(tc, 0.15, 0.5, 0, 1) : 1);
  const give = tw(tc, C7.give - 0.15, C7.got, 0, 1, ease.inOut);
  b.reset(tb).idle(tb); b.p.x = 0.02; b.p.z = 0.1; b.p.y = 0.3; b.p.scale = 1.05;
  b.p.yaw = lerp(lerp(-0.6, 0.75, look), -0.7, give);
  b.p.eyes = tc > C7.give ? 'happy' : tb > B7.think - 0.1 && tb < B7.glance ? 'dots' : tb > B7.glance ? 'wide' : 'pill';
  b.p.headRoll = 0.14 * bump(tb, B7.think, 0.9);
  if (look > 0.5 && tc < 0.2) { b.p.lookX = 0.6; b.p.lookY = -0.35; }
  if (give > 0) { b.p.handL = [0.13, 0.28, 0.24 + 0.16 * give]; b.p.handR = [-0.13, 0.28, 0.24 + 0.16 * give]; }
  b.apply();
  // the plate: from the Bot's hands into Mango's
  R.food.visible = tc > C7.give - 0.15;
  if (R.food.visible) {
    const bl = b.handWorld('L'), br = b.handWorld('R'), ml = h.handWorld('L'), mr = h.handWorld('R'), k = tw(tc, C7.give + 0.05, C7.got + 0.1, 0, 1, ease.inOut);
    const from = [(bl.x + br.x) / 2, (bl.y + br.y) / 2 + 0.02, (bl.z + br.z) / 2 + 0.02], to = [(ml.x + mr.x) / 2 + 0.02, (ml.y + mr.y) / 2 + 0.02, (ml.z + mr.z) / 2 + 0.05];
    R.food.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k) + 0.08 * Math.sin(k * PI), lerp(from[2], to[2], k));
    R.food.scale.setScalar(Math.max(0.01, pop(tc, C7.give - 0.15, 0.3))); R.food.rotation.y = 0.35;
  }
  return { relief };
}
const shot77b = { id: '7.7b', start: T7b, build: hotdogSet,
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([0.15 + 0.2 * push, 1.4, 5.4 - 0.5 * push], [0.15, 1.07, 0], 31);
    hotdogPose(S, t, -1, R);
    // what he typed
    const msg = 'i want a hot dog', n = Math.floor(clamp((t - B7.type0) / (B7.type1 - B7.type0)) * msg.length), k = pop(t, 0.02, 0.3);
    S.ov.add((c) => { c.save(); c.translate(490, 235); c.scale(k, k); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 22; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-340, -65, 680, 130, 64); c.fill(); c.shadowColor = 'transparent';
      c.font = `900 62px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = INK; const s = msg.slice(0, n), x0 = -c.measureText(msg).width / 2; c.fillText(s, x0, 3);
      if (n < msg.length || Math.floor(t * 3) % 2 === 0) { c.fillStyle = '#3d8bff'; c.fillRect(x0 + c.measureText(s).width + 6, -34, 7, 68); } c.restore(); });
    if (t > B7.think - 0.05 && t < B7.glance + 0.05) ui.iconBubble(S, t, { name: 'dots', at: R.bot.headWorld(0, 0.2, 0), kind: 'thought', w: 220, h: 140, t0: B7.think - 0.05 });
    const q = S.stage.project(R.dog.headWorld(0, 0, 0));
    if (t > B7.glance + 0.15) drops(S, t, q[0], q[1] - 30, 4);
    S.ov.label({ text: 'biscuit, worried', x: 1530, y: 250, size: 72, t, t0: B7.good, arrowTo: [q[0] + 30, q[1] - 120], arrowFrom: [-60, 60], bend: 0.2 });
  },
  sfx: [[0.02, 'pop'], [B7.type0, 'typing', { dur: B7.type1 - B7.type0 }], [B7.think, 'bot_talk'], [B7.glance, 'squeak'], [B7.glance + 0.2, 'heartbeat', { gain: -6 }]],
  doc: { visual: 'Lilac studio. Mango types on his phone and a big message card spells out “i want a hot dog”. The Bot shows thinking dots, then turns to look at Biscuit, who sits beside the giant bun and heat lamp from last time, sweating.', acting: 'Mango taps away, then looks up hopefully; Biscuit flattens his ears and trembles.', camera: 'Wide three-shot, slow push-in.', env: 'Studio with the leftover giant bun and heat lamp.', audio: 'Typing, a robot chirp, a squeak and a heartbeat.', transition: 'Cut closer on “not”.' } };
const TB_C = T7c - T7b;
const shot77c = { id: '7.7c', start: T7c, build: hotdogSet,
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([-0.3 + 0.1 * push, 1.3, 5.15 - 0.35 * push], [0.0, 0.93, 0.2], 31);
    hotdogPose(S, t + TB_C, t, R);
    const q = S.stage.project(R.dog.headWorld(0, 0.1, 0));
    puffs(S, t, C7.give + 0.3, q[0] - 60, q[1] + 40, { a: PI * 0.95, r: 140, n: 7 });
    ui.tag(S, t, { text: 'what you meant', icon: 'check', x: 430, y: 170, t0: C7.tag, size: 62 });
    condCard(S, t, { x: 1480, y: 250, t0: C7.tick - 0.4, at1: C7.tick });
  },
  sfx: [[C7.give - 0.15, 'pop'], [C7.give + 0.3, 'balloon', { gain: -10, dur: 0.6 }], [C7.got, 'success', { gain: -6 }], [C7.tag, 'pop', { pitch: 3 }], [C7.tick, 'scribble'], [C7.tick + 0.25, 'ding']],
  doc: { visual: 'The Bot hands Mango an actual hot dog on a plate. Biscuit collapses with a huge sigh of relief and pants happily. Tag “what you meant”, and the checklist card ticks box one: “wants what’s good for us”.', acting: 'Mango goes confused → surprised → heart eyes; Biscuit melts into a lying sprawl; the Bot smiles.', camera: 'Medium, gentle push-in.', env: 'Same lilac studio.', audio: 'Pop, a deflating sigh, success jingle, marker scribble and ding.', transition: 'Cut down to the floor hatch.' } };

// ═════════ 7.7d · the hatch, opened ═════════
const D7 = { blow: at('7.7', 'stay') - T7d, curious: at('7.7', 'curious') - T7d, keep: at('7.7', 'keep') - T7d, open: at('7.7', 'asking') - T7d, tick: at('7.7', "they're") - T7d, up: at('7.7', 'up to') - T7d };
function hatchSet(S) {
  S.stage.look({ skyTop: 0x1b2450, skyBottom: 0x2d3a72, lightCol: 0xfff0dc, shadeCol: 0x5a4a8a, rimCol: 0x8fe8ff, rim: 0.5, fogNear: 30, fogFar: 80 });
  S.stage.light([0.35, 0.8, 0.6], [0, 0.6, 0.3], 4);
  mesh(geo.plane(30, 30), toon(0x39436e, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
  mesh(geo.plane(30, 14), toon(0x252e5c, { rim: 0 }), { parent: S.scene, pos: [0, 7, -2.2], cast: false });
  const R = { h: cast('mango', { hat: 'hardhat', ears: 'none' }), bot: new Bot({ parent: S.scene, hat: 'hard' }) }; add(S, R.h);
  R.hatch = P.hatch({ parent: S.scene, size: 1.05, label: 'how it works', tag: false });
  R.ladder = P.ladder({ parent: S.scene, h: 0.95, pos: [0.16, 0.02, -0.28], rot: [-0.12, 0, 0] });
  R.flash = P.flashlight({ parent: S.scene, length: 0.9, scale: 1.2 });
  const tag = group({ parent: S.scene, pos: [0.34, 0.2, 0.86], rot: [-0.45, -0.06, -0.05] });
  const paint = (txt, col) => (c, w, h) => { rbg(c, w, h, '#fffaf0', 0.12, '#6b4a2a'); words(c, ['last opened:'], w / 2, h * 0.3, h * 0.25, '#1d1420'); words(c, [txt], w / 2, h * 0.68, h * 0.36, col); };
  R.never = card(tag, 0.8, 0.36, paint('never', '#1d1420'), { res: 512 });
  R.now = card(tag, 0.8, 0.36, paint('just now', '#178a48'), { res: 512 });
  R.tag = tag;
  R.webs = [[-0.6, 0.14, -0.52, 0.55, 0], [0.56, 0.145, -0.52, 0.42, -PI / 2], [-0.6, 0.15, 0.52, 0.38, PI / 2]].map(([x, y, z, s, rz], i) => P.cobweb({ parent: S.scene, pos: [x, y, z], rot: [-PI / 2, 0, rz], size: s, spider: i === 0 }));
  R.dust = group({ parent: S.scene });
  for (let i = 0; i < 26; i++) mesh(geo.sphere(1, 8, 6), toon(0xd8cfe0, { flat: 0.7, rim: 0 }), { parent: R.dust, pos: [(hash(i) - 0.5) * 0.85, 0.125, (hash(i + 40) - 0.5) * 0.8], scale: [0.05 + 0.04 * hash(i + 2), 0.012, 0.04 + 0.03 * hash(i + 5)], cast: false });
  R.shaft = glow(0xfff1b8, 2.4, 0, { parent: S.scene, pos: [0, 0.7, 0] });
  return R;
}
const shot77d = { id: '7.7d', start: T7d, end: T8a, build: hatchSet,
  update(S, t, R) {
    const { h, bot: b } = R, push = tw(t, 0, S.dur, 0, 1, ease.inOut);
    const open = tw(t, D7.open - 0.1, D7.open + 0.4, 0, 1, ease.outBack), lean = tw(t, D7.open + 0.55, D7.open + 1.05, 0, 1, ease.inOut);
    S.stage.cam([0.05 + 0.15 * push, 1.75 - 0.1 * push, 4.6 - 0.45 * push], [-0.12, 0.66, 0], 31);
    R.hatch.setOpen(open * 0.92);
    R.ladder.visible = open > 0.3;
    R.webs.forEach((w) => { w.update(t); w.visible = t < D7.open - 0.05; });
    const gone = tw(t, D7.blow + 0.15, D7.blow + 0.5, 0, 1, ease.out);
    R.dust.visible = gone < 1; R.dust.children.forEach((m, i) => { m.position.x = (hash(i) - 0.5) * 0.85 + gone * (0.7 + hash(i + 8)); m.position.y = 0.125 + gone * 0.5 * hash(i + 11); });
    // Mango kneels at the left edge: blow, heave, peer in
    h.reset(t).idle(t); h.p.x = -1.12; h.p.z = 0.15; h.p.yaw = 0.62;
    const blow = bump(t, D7.blow - 0.05, 0.65);
    h.p.lean = 0.2 * blow + 0.26 * lean; h.p.y = -0.08 * blow - 0.08 * lean; h.p.x += 0.14 * lean; h.p.headPitch -= 0.22;
    h.mood([[0, 'determined'], [D7.blow, 'determined'], [D7.curious + 0.2, 'sly'], [D7.open, 'surprise'], [D7.open + 0.45, 'wow'], [D7.up + 0.2, 'happy']], t);
    h.lookAt([0, 0.15, 0.6], 0.45); h.p.lookY = -0.45; h.p.lookX = 0.45;
    h.p.handWorldL = [lerp(-0.52, -0.6, lean), lerp(0.45 + 0.45 * open, 0.5, lean), 0.48];
    h.p.handR = [-0.3, 0.16, 0.12];
    if (blow > 0) { h.p.open = Math.max(h.p.open, 0.35 * blow); h.p.mwidth = lerp(h.p.mwidth, 0.35, blow); }
    h.apply();
    const hw = h.handWorld('L'); R.flash.root.position.set(hw.x + 0.05, hw.y + 0.03, hw.z + 0.03); R.flash.root.lookAt(0.05, 0.05 - 0.2 * lean, 0.05);
    b.reset(t).idle(t); b.p.x = 0.95; b.p.z = -0.05; b.p.y = 0.26; b.p.yaw = -0.85; b.p.eyes = t > D7.open + 0.2 ? 'happy' : 'pill';
    const hold = tw(t, D7.open + 0.1, D7.open + 0.5, 0, 1);
    if (hold > 0) { b.p.handWorldL = [lerp(1.0, 0.37, hold), lerp(0.55, 0.76, hold), lerp(0.25, -0.34, hold)]; b.p.handWorldR = [lerp(0.75, 0.37, hold), lerp(0.45, 0.52, hold), lerp(0.3, -0.3, hold)]; }
    b.lookAt([0, 0.3, 0.1], 0.6); b.apply();
    R.shaft.material.opacity = 0.16 * clamp(open) * (1 + 0.1 * Math.sin(t * 7));
    const just = t > D7.up - 0.05;
    R.never.visible = !just; R.now.visible = just; R.tag.scale.setScalar(1 + 0.3 * bump(t, D7.up - 0.05, 0.4));
    const m = S.stage.project(h.headWorld(0.1, -0.2, 0.35));
    puffs(S, t, D7.blow + 0.05, m[0] + 90, m[1] + 50, { a: 0.35, r: 330, n: 16 });
    condCard(S, t, { x: 1500, y: 210, t0: D7.tick - 0.35, done1: true, at2: D7.tick + 0.15 });
    S.ov.label({ text: 'curious', x: 360, y: 150, size: 96, t, t0: D7.curious, t1: D7.tick - 0.4 });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [D7.blow + 0.05, 'wind', { dur: 0.6, gain: -6 }], [D7.open - 0.15, 'creak'], [D7.open + 0.15, 'magic', { gain: -5 }], [D7.tick + 0.15, 'scribble'], [D7.up - 0.05, 'pop'], [D7.up + 0.2, 'ding']],
  doc: { visual: 'The cobwebbed floor hatch “how it works” from earlier. Mango, in a hard hat with a flashlight, blows the dust off and heaves it open; warm light pours out past a ladder which the Bot steadies. The tag flips to “last opened: just now” and box two ticks: “we keep asking”.', acting: 'Determined puff → sly → wide-eyed wonder as he leans over the hole; the Bot holds the ladder, smiling.', camera: 'High medium, slow push-in.', env: 'Deep blue maintenance floor.', audio: 'A puff of wind, long creak, twinkle of light, scribble and ding.', transition: 'Cut to the bedroom at 3 a.m.' } };

// ═════════ 7.8a · 3:00 ═════════
const T8b = at('7.8', 'Which') - 0.12, T8c = at('7.8', 'It depends') - 0.14, T8d = at('7.8', 'And that') - 0.12, T8e = at('7.8', "It's decided") - 0.12, T8f = at('7.8', 'By') - 0.18, T8g = at('7.8', 'Roughly') - 0.1, T9a = bs('7.9') - 0.15;
const A8 = { should: at('7.8', 'should') - T8a, up: at('7.8', 'up') - T8a };
const shot78a = { id: '7.8a', start: T8a,
  build(S) {
    const R = { set: rooms.bedroom(S, { time: 'night' }), h: cast('mango') }; add(S, R.h);
    R.cover = group({ parent: S.scene });
    mesh(geo.rbox(1.34, 0.4, 1.3, 0.14), toon(0x4a5fe0), { parent: R.cover, pos: [0, -0.2, 0.73] });
    mesh(geo.rbox(1.38, 0.2, 0.17, 0.07), toon(0xfff4dc), { parent: R.cover, pos: [0, -0.07, 0.07] });
    for (let i = 0; i < 14; i++) mesh(geo.sphere(0.05, 12, 8), toon(0x7d8eff), { parent: R.cover, pos: [-0.52 + (i % 4) * 0.33 + (Math.floor(i / 4) % 2) * 0.1, -0.005, 0.32 + Math.floor(i / 4) * 0.28], scale: [1, 0.25, 1], cast: false });
    R.face = glow(0xa8c0ff, 1.6, 0.12, { parent: S.scene, pos: [0, 1.4, 0] });
    return R;
  },
  update(S, t, R) {
    const { set, h } = R, push = tw(t, 0, S.dur, 0, 1, ease.out);
    set.hinge.rotation.x = 0; set.blanket.visible = false;
    set.setClock(3, 0, T8a + t, false); set.lamp.setOn(0); set.bubble.visible = false;
    h.reset(t).idle(t, 0.4); set.lieOn(h, 0); h.p.y += 0.04; h.showLegs(false);
    h.mood([[0, 'worried'], [A8.should, 'shock'], [A8.up + 0.35, 'worried']], t);
    h.p.lookX = kf(t, [[0, 0], [A8.should - 0.25, 0], [A8.should - 0.1, 0.9], [A8.up, 0.9], [A8.up + 0.14, -0.7], [A8.up + 0.55, -0.7], [A8.up + 0.7, 0]]);
    h.p.blink = bump(t, A8.up + 0.8, 0.14);
    h.apply();
    const m = h.headWorld(0, -0.17, 0.43), lift = 0.03 * bump(t, A8.should, 0.4);
    h.p.handWorldL = [m.x + 0.36, m.y + 0.02, m.z + 0.06 - lift]; h.p.handWorldR = [m.x - 0.36, m.y + 0.02, m.z + 0.06 - lift]; h.apply();
    R.cover.position.set(m.x, m.y - 0.02, m.z - lift);
    const hc = h.headWorld(0, 0, 0), k = 1 - 0.14 * push;
    S.stage.cam([hc.x + 0.34, hc.y + 3.3 * k, hc.z + 1.55 * k], [hc.x + 0.34, hc.y, hc.z + 0.05], 30);
    R.face.position.set(hc.x, hc.y + 0.6, hc.z + 0.2);
    const q = S.stage.project([1.02, 0.7, -1.24]);
    S.ov.label({ text: '3:00 a.m.', x: q[0] - 40, y: q[1] + 330, size: 96, t, t0: A8.should, arrowTo: [q[0], q[1] + 100], arrowFrom: [20, -60], bend: 0.15 });
  },
  sfx: [[0, 'tick', { n: 6, gain: -3 }], [A8.should, 'swish'], [A8.up + 0.3, 'cricket', { gain: -8 }]],
  doc: { visual: 'Night bedroom: Mango lies awake with the blanket pulled up to his nose; the alarm clock says 3:00.', acting: 'Huge eyes dart left and right, then stare at us; fingers clutch the blanket.', camera: 'Close from the foot of the bed with the clock beside him, slow push-in.', env: 'Moonlit bedroom.', audio: 'Ticking clock and a lone cricket.', transition: 'Cut to the three doors.' } };

// ═════════ 7.8b/c · two dials ═════════
const B8 = { future: at('7.8', 'future') - T8b, nothing: at('7.8', 'nothing') - T8b, how: at('7.8', 'how') - T8b, smart: at('7.8', 'smart') - T8b, become: at('7.8', 'become') - T8b };
const C8 = { nudge: at('7.8', 'what') - T8c + 0.05, care: at('7.8', 'care') - T8c };
const shot78b = { id: '7.8b', start: T8b,
  build(S) { const R = { set: gameShow(S, { colors: [0x3fae6a, 0x5a5fe0, 0xf2a21c] }), h: cast('mango') }; add(S, R.h); return R; },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out), h = R.h;
    S.stage.cam([0, 1.55, 9.2 - 0.5 * push], [0, 0.55, -0.6], 31);
    R.set.update(0);                                            // the chase lights stay frozen: nothing reacts
    const v = kf(t, [[0, 0.08], [B8.nothing - 0.2, 0.12], [B8.how, 0.45, ease.inOut], [B8.smart + 0.35, 1, ease.in]]), max = v > 0.99;
    h.reset(t).idle(t); h.p.x = -2.05; h.p.z = 0.9; h.p.yaw = 0.45;
    h.mood([[0, 'thinking'], [B8.how, 'determined'], [B8.become - 0.15, 'confused'], [B8.become + 0.4, 'deadpan']], t);
    h.pose([[0, 'rest'], [B8.how - 0.2, 'pointL'], [B8.become - 0.1, 'rest']], t, 0.25);
    h.lookAt(t < B8.become + 0.4 ? (t < B8.smart + 0.4 ? [0, 0, 3] : [0, 1.5, -0.8]) : [-1.5, 1.2, 8], 0.8); h.apply();
    const sh = max ? 5 * Math.sin(t * 60) * Math.exp(-(t - B8.smart - 0.35) * 2) : 0;
    ui.dial(S, t, { x: 960 + sh, y: 835, r: 190, value: v, label: 'how smart', zones: ['a bit', 'max'], t0: 0.15, readout: false });
    ui.crossOut(S, t, { x: 960, y: 1000, w: 320, h: 46, t0: B8.become, color: RED, width: 20 });
    S.ov.label({ text: '…nothing', x: 1500, y: 860, size: 92, t, t0: B8.become + 0.25 });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.15, 'pop'], [B8.how, 'riser', { dur: B8.smart + 0.35 - B8.how, gain: -6 }], [B8.smart + 0.35, 'beep', { pitch: 7 }], [B8.smart + 0.6, 'cricket'], [B8.become, 'scribble'], [B8.become + 0.2, 'scribble', { pitch: -3 }]],
  doc: { visual: 'All three doors in a row and a big dial “how smart”. The needle is cranked to max; the doors and their lights do not react at all. Marker strokes cross out the label: “…nothing”.', acting: 'Mango points the needle upward with effort, waits, goes confused, then deadpans at the lens.', camera: 'Frontal wide, slow push-in.', env: 'Game-show stage, lights frozen.', audio: 'A rising swell, a beep at max, then crickets and two marker scratches.', transition: 'Cut back to the doors for the other dial.' } };
const shot78c = { id: '7.8c', start: T8c,
  build(S) {
    const R = { set: gameShow(S, { colors: [0x3fae6a, 0x5a5fe0, 0xf2a21c] }), h: cast('mango') }; add(S, R.h);
    const n = R.needle = group({ parent: S.scene, pos: [0, 4.25, -0.35] });
    mesh(geo.rbox(0.13, 1.9, 0.09, 0.04), toon(0xff4d6a), { parent: n, pos: [0, -0.95, 0] });
    mesh(geo.cone(0.27, 0.5), toon(0xff4d6a), { parent: n, pos: [0, -2.1, 0], rot: [PI, 0, 0] });
    mesh(geo.sphere(0.2, 20, 14), toon(0xffd166, { spec: 0.6 }), { parent: n, pos: [0, 0, 0.05] });
    const st = group({ parent: S.scene, pos: [0.4, 0, 3.0] });
    mesh(geo.cyl(0.09, 0.16, 0.6, 16), toon(0xfbf7ef), { parent: st, pos: [0, 0.3, 0] });
    R.knob = group({ parent: st, pos: [0, 0.9, 0] });
    mesh(geo.cyl(0.39, 0.39, 0.1, 36), toon(0xffd166, { spec: 0.5 }), { parent: R.knob, rot: [PI / 2, 0, 0] });
    card(R.knob, 0.66, 0.66, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fff6df'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 4, 0, 7); c.fill(); ui.drawIcon(c, 'heart', w / 2, h * 0.56, w * 0.56, '#ff4d6a'); c.fillStyle = INK; c.fillRect(w / 2 - 14, 8, 28, h * 0.2); }, { res: 256, pos: [0, 0, 0.056] });
    R.spark = glow(0xff6f91, 1.6, 0, { parent: st, pos: [0, 0.9, 0.2] });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out), h = R.h;
    S.stage.cam([0.1, 1.9, 9.6 - 0.6 * push], [0, 1.75, -0.4], 31);
    R.set.update(t);
    const n0 = C8.nudge;
    // zoo ← goodbye → partnership: one tiny nudge swings the whole future
    const a = kf(t, [[0, 0], [n0, 0], [n0 + 0.28, -0.98, ease.inOut], [n0 + 0.55, 0, ease.inOut], [n0 + 0.82, 0.98, ease.inOut]]);
    R.needle.rotation.z = a + 0.07 * wobble(t, n0 + 0.82, 7, 4);
    R.set.doors.forEach((d, i) => d.setOpen(0.18 * clamp(1 - Math.abs(a - (i - 1) * 0.98) / 0.4) * (t > n0 ? 1 : 0)));
    R.knob.rotation.z = -0.22 * tw(t, n0 - 0.02, n0 + 0.1, 0, 1); R.spark.material.opacity = 0.2 + 0.4 * bump(t, n0, 0.5);
    const gulp = n0 + 0.85;
    h.reset(t).idle(t); h.p.x = -0.5; h.p.z = 3.0; h.p.yaw = 0.3;
    h.mood([[0, 'sly'], [n0 + 0.2, 'shock'], [gulp, 'awkward']], t);
    const touch = tw(t, n0 - 0.3, n0, 0, 1) * (1 - tw(t, n0 + 0.15, n0 + 0.4, 0, 1));
    if (touch > 0.01) { h.p.handWorldL = [lerp(-0.15, 0.13, touch), lerp(0.55, 1.08, touch), 3.15]; h.p.gripL = 'point'; }
    h.lookAt(t < n0 ? [0.4, 0.9, 3.1] : t < gulp ? [a * 2, 2.6, -0.4] : [-0.2, 1.2, 9], 0.85);
    h.p.squash -= 0.06 * bump(t, gulp + 0.1, 0.3); h.p.sweat = clamp((t - gulp) / 0.3); h.apply();
    const q = S.stage.project([0.4, 0.9, 3.05]);
    S.ov.label({ text: 'this one', x: q[0] + 500, y: q[1] - 10, size: 100, t, t0: n0 + 0.1, arrowTo: [q[0] + 140, q[1]], arrowFrom: [-240, 0], bend: 0.2 });
    ui.tag(S, t, { text: 'what it cares about', icon: null, bg: '#ff4d6a', color: '#ffffff', x: q[0] + 480, y: q[1] + 150, t0: 0.15, size: 52 });
  },
  sfx: [[0, 'pop'], [C8.nudge, 'click'], [C8.nudge + 0.02, 'whoosh'], [C8.nudge + 0.3, 'whoosh', { pitch: 3 }], [C8.nudge + 0.57, 'whoosh', { pitch: 5 }], [C8.nudge + 0.82, 'gong', { gain: -7 }], [C8.nudge + 0.95, 'gulp']],
  doc: { visual: 'The same doors with a little heart dial on a post (“what it cares about”) and a giant pointer hanging above. Mango gives the dial the tiniest nudge and the pointer swings across zoo, goodbye and partnership, cracking each door open. Label “this one”.', acting: 'Sly fingertip → shock as the pointer flies → a sweaty gulp at the lens.', camera: 'Frontal wide, slow push-in.', env: 'Game-show stage.', audio: 'A click, three big swooshes, a gong and a gulp.', transition: 'Cut to a distant horizon.' } };

// ═════════ 7.8d · the distant shiny future ═════════
const D8 = { isnt: at('7.8', "isn't") - T8d, some: at('7.8', 'some') - T8d, shiny: at('7.8', 'shiny') - T8d, fut: at('7.8', 'future') - T8d };
const shot78d = { id: '7.8d', start: T8d,
  build(S) {
    S.stage.look({ skyTop: 0x4a62c8, skyBottom: 0xffc0a0, horizon: 0xffe0b0, horizonAmt: 0.6, lightCol: 0xfff0dc, shadeCol: 0x8a70b8, rimCol: 0xffd9a0, rim: 0.5, fogCol: 0xf0b8b0, fogNear: 14, fogFar: 75 });
    S.stage.light([-0.4, 0.7, 0.6], [-1.5, 0.5, 1], 4);
    mesh(geo.plane(200, 200), toon(0x8a6aa8, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
    const R = { h: cast('mango') }; add(S, R.h);
    const city = group({ parent: S.scene, pos: [1.2, 0, -24], scale: 1.15 });
    const chrome = [0xe8f6ff, 0x6fb0f0, 0xb090ff, 0x5ad8d8].map((c) => toon(c, { spec: 0.9, shin: 30, rim: 1 }));
    for (let i = 0; i < 19; i++) {
      const x = (i - 9) * 0.85 + (hash(i) - 0.5) * 0.5, hh = 1.2 + 4.2 * hash(i + 4) * (1 - Math.abs(i - 9) / 14), r = 0.22 + 0.22 * hash(i + 9), z = (hash(i + 2) - 0.5) * 3, m = chrome[i % 4];
      mesh(geo.cyl(r * 0.85, r, hh, 14), m, { parent: city, pos: [x, hh / 2, z], cast: false });
      mesh(i % 3 ? geo.sphere(r * 0.9, 14, 10) : geo.cone(r, r * 3), m, { parent: city, pos: [x, hh + (i % 3 ? 0 : r * 1.5), z], cast: false });
      if (i % 4 === 1) mesh(geo.torus(r * 1.9, 0.05, 8, 28), chrome[3], { parent: city, pos: [x, hh * 0.75, z], rot: [PI / 2.2, 0, 0], cast: false });
    }
    R.sparks = [0, 1, 2, 3].map((i) => glow(0xffffff, 1.6, 0, { parent: city, pos: [(i - 1.5) * 3.4, 2.5 + 2 * hash(i), 1.8] }));
    const s = R.sign = group({ parent: S.scene, pos: [1.2, 0, -5] });
    for (const x of [-1.5, 1.5]) mesh(geo.cyl(0.07, 0.07, 3, 10), toon(0x6a4a3a), { parent: s, pos: [x, 1.5, -0.05] });
    mesh(geo.rbox(4.3, 1.25, 0.1, 0.08), toon(0x3d4a8a), { parent: s, pos: [0, 3.25, -0.06] });
    card(s, 4.15, 1.12, (c, w, h) => { rbg(c, w, h, '#fffaf0', 0.14); words(c, ['the future (later)'], w / 2, h * 0.52, h * 0.38, INK); }, { res: 1024, pos: [0, 3.25, 0] });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out), h = R.h;
    S.stage.cam([0, 1.3, 6.2 - 0.7 * push], [0.05, 1.75 + 0.1 * push, -4], 34);
    R.sparks.forEach((g, i) => { g.material.opacity = 0.9 * bump((t * 0.9 + i * 0.27) % 1, 0.3, 0.4); });
    h.reset(t).idle(t); h.p.x = -1.55; h.p.z = 0.3; h.p.yaw = 0.85;
    h.mood([[0, 'wow'], [D8.shiny + 0.25, 'surprise'], [D8.fut + 0.1, 'deadpan']], t);
    const shade = 1 - tw(t, D8.shiny + 0.2, D8.shiny + 0.5, 0, 1);
    h.lookAt([1.2, 3, -8], 0.5); h.apply();
    if (shade > 0.01) { const v = h.headWorld(0.12, 0.27, 0.4); h.p.handWorldL = [v.x, v.y, v.z]; h.apply(); }
    else { h.gesture('rest'); h.lookAt([-1.2, 1.2, 6], 0.9); h.apply(); }
    const q = S.stage.project([1.2, 3.25, -5]), e = S.stage.project([3.275, 3.25, -5]), hw = e[0] - q[0];
    ui.crossOut(S, t, { x: q[0], y: q[1], w: hw * 2.0, h: hw * 0.5, t0: D8.shiny + 0.15, color: RED, width: 28 });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [D8.some, 'sparkle'], [D8.shiny + 0.15, 'scribble'], [D8.shiny + 0.35, 'scribble', { pitch: -3 }], [D8.shiny + 0.45, 'record_scratch', { gain: -8 }]],
  doc: { visual: 'A chrome city glitters far on the horizon under a huge sign, “the future (later)”. A red marker crosses the sign out.', acting: 'Mango shades his eyes and gazes in wonder, then drops his hand and gives us a flat look.', camera: 'Wide, slow push-in.', env: 'Pink hazy plain and distant gleaming towers.', audio: 'Sparkle, marker strokes, a little scratch.', transition: 'Cut into the lab.' } };

// ═════════ 7.8e/f/g · the lab ═════════
const E8 = { share: at('7.8', 'decided', 2) - T8e, honest: at('7.8', 'While') - T8e, fridge: at('7.8', 'still') - T8e, wave: at('7.8', 'built') - T8e - 0.1 };
const flashCard = (parent, lines) => { const g = group({ parent }); mesh(geo.rbox(0.66, 0.46, 0.025, 0.02), toon(0x5a5fe0), { parent: g }); card(g, 0.62, 0.42, (c, w, h) => { rbg(c, w, h, '#fffaf0', 0.08); words(c, lines, w / 2, h / 2, lines.length > 1 ? h * 0.23 : h * 0.27, INK); }, { res: 512, pos: [0, 0, 0.015] }); return g; };
function labSet(S) {
  const R = { set: lab(S), a: cast('sciA'), b: cast('sciB') }; add(S, R.a, R.b);
  R.baby = new Bot({ parent: S.scene, baby: true });
  // loose parts: it is not finished yet
  const parts = group({ parent: S.scene, pos: [0, 0.59, 0.1] });
  mesh(geo.sphere(0.075, 14, 10), toon(0xf4f6fb), { parent: parts, pos: [0.5, 0.07, 0.28] });
  mesh(geo.torus(0.1, 0.03, 8, 20), toon(0xf4f6fb), { parent: parts, pos: [-0.45, 0.04, 0.3], rot: [PI / 2, 0, 0] });
  for (let i = 0; i < 7; i++) mesh(geo.cyl(0.022, 0.022, 0.035, 10), toon(i % 2 ? 0xffd166 : 0x9aa3b8), { parent: parts, pos: [-0.2 + i * 0.075, 0.02, 0.4 - 0.05 * hash(i)] });
  // loose wires at the open side panel
  [0xff6f91, 0xffd166, 0x63d98a].forEach((col, i) => mesh(geo.torus(0.07 + 0.015 * i, 0.012, 8, 20, PI * 1.3), toon(col), { parent: parts, pos: [-0.21 - 0.012 * i, 0.13 + 0.05 * i, 0.12 + 0.03 * i], rot: [0, 0.3 * i, 1.3 + 0.3 * i] }));
  R.cards = [['sharing'], ['honesty'], ['don’t lock', 'the fridge']].map((l) => flashCard(S.scene, l));
  return R;
}
const shot78e = { id: '7.8e', start: T8e, build: labSet,
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut), { a, b, baby } = R;
    S.stage.cam([0.25 - 0.2 * push, 1.6, 5.3 - 0.45 * push], [0, 1.0, 0], 31);
    R.set.screen.draw((c, w, h) => { c.fillStyle = NAVY; c.fillRect(0, 0, w, h); words(c, ['build 62%'], w / 2, h * 0.36, h * 0.17, '#fff'); c.fillStyle = '#2a3260'; c.fillRect(w * 0.15, h * 0.58, w * 0.7, h * 0.14); c.fillStyle = MINT; c.fillRect(w * 0.15, h * 0.58, w * 0.7 * (0.62 + 0.02 * t), h * 0.14); });
    const wave = t > E8.wave;
    a.reset(t).idle(t); a.p.x = -1.42; a.p.z = -0.05; a.p.yaw = 0.7;
    a.mood([[0, 'happy'], [E8.fridge, 'determined'], [E8.wave + 0.35, 'love']], t);
    b.reset(t).idle(t); b.p.x = 1.42; b.p.z = -0.05; b.p.yaw = -0.7;
    b.mood([[0, 'pleased'], [E8.honest, 'hopeful'], [E8.fridge + 0.4, 'awkward'], [E8.wave + 0.3, 'grin']], t);
    // whoever holds the current card shows it; the other waves in the end
    const idx = t < E8.honest - 0.1 ? 0 : t < E8.fridge - 0.1 ? 1 : 2, who = idx === 1 ? b : a;
    a.lookAt([0, 1.0, 0.1], 0.8); b.lookAt([0, 1.0, 0.1], 0.8);
    if (idx !== 1) a.p.handWorldL = [-0.92, 1.12, 0.35];
    if (idx === 1) b.p.handWorldR = [0.92, 1.12, 0.35];
    if (t > E8.wave - 0.45) { b.p.handWorldL = [1.68 + 0.1 * Math.sin((t - E8.wave) * 12), 1.3, 0.4]; b.p.gripL = 'open'; }
    a.apply(); b.apply();
    R.cards.forEach((c, i) => {
      c.visible = i === idx && t > 0.02 && (i > 0 || t > E8.share - 0.45);
      if (!c.visible) return;
      const hw = who.handWorld(who === a ? 'L' : 'R'), t0 = i === 0 ? E8.share - 0.45 : i === 1 ? E8.honest - 0.1 : E8.fridge - 0.1;
      c.position.set(hw.x + (who === a ? 0.27 : -0.27), hw.y + 0.02, hw.z + 0.14); c.scale.setScalar(Math.max(0.05, pop(t, t0, 0.28))); c.rotation.set(0, who === a ? 0.15 : -0.15, who === a ? 0.04 : -0.04);
    });
    baby.reset(t).idle(t); baby.p.x = 0; baby.p.z = 0.15; baby.p.y = 0.47; baby.p.ground = 0.6; baby.p.scale = 1.15; baby.p.hover = 0; baby.p.ring = 0;
    baby.p.eyes = wave && t > E8.wave + 0.5 ? 'happy' : 'wide';
    baby.p.yaw = kf(t, [[0, -0.45], [E8.honest - 0.15, -0.45], [E8.honest + 0.1, 0.45], [E8.fridge - 0.15, 0.45], [E8.fridge + 0.1, -0.45], [E8.wave - 0.3, -0.45], [E8.wave, 0.2]]);
    baby.p.headRoll = 0.18 * bump(t, E8.share, 0.8) - 0.18 * bump(t, E8.honest + 0.1, 0.8) + 0.2 * bump(t, E8.fridge + 0.2, 0.8);
    baby.p.handWorldR = [-0.55, 0.64, 0.42];          // one hand is still waiting to be fitted
    if (t > E8.wave) { const k = tw(t, E8.wave, E8.wave + 0.2, 0, 1); baby.p.handL = [0.34 + 0.07 * Math.sin((t - E8.wave) * 13), lerp(0.3, 0.62, k), 0.08]; }
    baby.apply();
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'hum', { dur: 3.4, gain: -14 }], [E8.share - 0.45, 'paper'], [E8.honest - 0.1, 'paper'], [E8.fridge - 0.1, 'paper'], [E8.fridge + 0.2, 'blip'], [E8.wave, 'bot_happy']],
  doc: { visual: 'In the lab a half-built baby Bot sits on the workbench among loose parts, huge curious eyes. Two engineers flash cards: “sharing”, “honesty”, “don’t lock the fridge”. An engineer waves and the baby copies it.', acting: 'The baby tilts its head at each card and waves back; the engineers go hopeful, sheepish, then melt.', camera: 'Medium on the bench, slow push-in.', env: 'Bright lab, build progress on the screen.', audio: 'Card flicks, a happy robot chirp.', transition: 'Cut to a pan along the team.' } };
const shot78f = { id: '7.8f', start: T8f,
  build(S) {
    const R = { set: lab(S), e: [cast('sciB', { accColor: {} }), cast('brad', { outfit: 'hoodie', top: 0x6a70a8 }), cast('maker'), cast('sciA')] }; add(S, ...R.e);
    P.pizzaBox({ parent: S.scene, pos: [-0.22, 0.59, 0.24], rot: [0, 0.2, 0], scale: 1.1 });
    const board = rooms.whiteboard({ parent: S.scene, w: 2.2, h: 1.05, pos: [0, 1.85, -2.1], draw: (c, w, h) => {
      c.fillStyle = '#fdfdf8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3d5ae0'; c.lineWidth = 5;
      for (let i = 0; i < 14; i++) { c.beginPath(); const x = w * (0.04 + 0.9 * hash(i)), y = h * (0.45 + 0.45 * hash(i + 20)); c.moveTo(x, y); c.quadraticCurveTo(x + 60 * hash(i + 3), y - 50, x + 90, y + 30 * hash(i + 5) - 15); c.stroke(); }
      words(c, ['be nice??'], w * 0.3, h * 0.22, h * 0.17, '#e8453c'); words(c, ['ask why ✓'], w * 0.74, h * 0.2, h * 0.14, '#1a8a4a'); } });
    R.board = board;
    R.mugs = [0, 1, 2].map((i) => P.mug({ parent: S.scene, color: [0xfbf7ef, 0xe8453c, 0x18b7a6][i], scale: i ? 0.9 : 1.6 }));
    card(R.mugs[0].root, 0.2, 0.17, (c, w, h) => { rbg(c, w, h, '#ffffff', 0.1); words(c, ['world’s', 'okayest', 'engineer'], w / 2, h / 2, h * 0.24, INK, 1.1); }, { res: 256, pos: [0, 0, 0.1], flat: 1 });
    return R;
  },
  update(S, t, R) {
    const pan = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([-0.45 + 0.75 * pan, 1.5, 4.7], [-0.25 + 0.45 * pan, 1.02, 0], 31);
    const xs = [-1.45, -0.5, 0.55, 1.5], moods = ['exhausted', 'sleepy', 'pleased', 'exhausted'];
    R.e.forEach((h, i) => {
      h.reset(t).idle(t); h.p.x = xs[i]; h.p.z = i === 1 || i === 2 ? -0.55 : 0.2; h.p.yaw = [0.35, 0.1, -0.15, -0.4][i];
      h.express(moods[i]);
      if (i === 0) { h.p.handWorldL = [-0.98, 0.93, 0.66]; h.p.headRoll += 0.06 * Math.sin(t * 2); }
      if (i === 1) { h.gesture('scratch'); }
      if (i === 2) h.gesture('drink', 0.6 + 0.4 * bump(t, 0.3, 0.8));
      if (i === 3) { h.gesture('wipeBrow'); }
      h.apply();
    });
    const m0 = R.e[0].handWorld('L'), m2 = R.e[2].handWorld('R');
    R.mugs[0].root.position.set(m0.x + 0.02, m0.y + 0.07, m0.z + 0.08); R.mugs[1].root.position.set(m2.x, m2.y + 0.02, m2.z + 0.06); R.mugs[2].root.position.set(0.55, 0.69, 0.3);
    R.mugs.forEach((m) => m.update(t));
    S.ov.label({ text: 'people', x: 960, y: 950, size: 140, t, t0: at('7.8', 'people') - T8f - 0.1 });
  },
  sfx: [[0, 'swish'], [at('7.8', 'people') - T8f - 0.1, 'pop'], [0.5, 'slurp', { gain: -10 }]],
  doc: { visual: 'A pan along four ordinary, tired engineers with coffee mugs (one reads “world’s okayest engineer”), a pizza box and a scribbled whiteboard. Label “people”.', acting: 'Droopy eyes, a head scratch, a slow sip, a wiped brow.', camera: 'Short sideways pan.', env: 'The same lab.', audio: 'A swish, a sip and a pop.', transition: 'Cut to the wall calendar.' } };
const G8 = { rough: at('7.8', 'Roughly') - T8g, now: at('7.8', 'now') - T8g };
const shot78g = { id: '7.8g', start: T8g, end: T9a,
  build(S) {
    const R = { h: cast('mango') };
    S.stage.look({ skyTop: 0xbfe4f4, skyBottom: 0xe8f6fb, lightCol: 0xfffaf2, shadeCol: 0xb4bce8, rimCol: 0xbfefff, rim: 0.3, groundCol: 0xdce0ea, fogNear: 80, fogFar: 200 });
    S.stage.light([-0.35, 0.82, 0.55], [0, 0.6, 0], 4);
    mesh(geo.plane(20, 20), toon(0xd6dfee, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
    mesh(geo.plane(20, 9), toon(0x9fd0e0, { rim: 0 }), { parent: S.scene, pos: [0, 4.5, -0.75], cast: false });
    add(S, R.h);
    R.cal = card(S.scene, 1.55, 1.6, null, { res: 768, pos: [0.62, 1.38, -0.7], dynamic: true, flat: 0.9 });
    mesh(geo.rbox(1.63, 1.68, 0.05, 0.03), toon(0x2a2d45), { parent: S.scene, pos: [0.62, 1.38, -0.735] });
    R.clock = rooms.wallClock({ parent: S.scene, pos: [-1.2, 2.05, -0.72], r: 0.27, time: [11, 58] });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out), h = R.h;
    S.stage.cam([0, 1.38, 4.45 - 0.35 * push], [-0.05, 1.2, -0.3], 31);
    const ring = clamp((t - G8.rough + 0.05) / 0.45), here = pop(t, G8.rough + 0.35, 0.3);
    R.cal.userData.ct.redraw((c, w, hh) => {
      c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, hh); c.fillStyle = RED; c.fillRect(0, 0, w, hh * 0.17); words(c, ['this month'], w / 2, hh * 0.09, hh * 0.08, '#fff');
      const cw = w / 7, ch = hh * 0.125; for (let d = 0; d < 30; d++) { const x = cw * ((d + 2) % 7 + 0.5), y = hh * 0.25 + ch * Math.floor((d + 2) / 7); words(c, [String(d + 1)], x, y, ch * 0.42, d < 28 ? '#b0a8c0' : INK); }
      const x = cw * 2.5, y = hh * 0.25 + ch * 4;
      c.strokeStyle = RED; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.ellipse(x, y, cw * 0.55, ch * 0.55, -0.1, -0.6, -0.6 + ring * PI * 2.15); c.stroke();
      if (here > 0.01) { c.save(); c.translate(w * 0.5, hh * 0.885); c.scale(here, here); words(c, ['you are here'], w * 0.08, 0, hh * 0.095, RED); c.restore(); c.beginPath(); c.moveTo(w * 0.2, hh * 0.87); c.quadraticCurveTo(w * 0.08, hh * 0.79, x - cw * 0.66, y + 6); c.stroke(); c.beginPath(); c.moveTo(x - cw * 0.96, y + 4); c.lineTo(x - cw * 0.64, y + 4); c.lineTo(x - cw * 0.74, y + 34); c.stroke(); }
    });
    R.clock.setTime(11, 58 + Math.floor(t * 2) * 0.25);
    const tap = G8.rough + 0.25;
    h.reset(t).idle(t); h.p.x = -0.78; h.p.z = 0.15; h.p.yaw = 0.4;
    h.mood([[0, 'thinking'], [tap, 'worried'], [G8.now, 'deadpan']], t);
    const k = tw(t, tap - 0.3, tap, 0, 1, ease.out);
    if (k > 0) { h.p.handL = [lerp(0.4, 0.17, k), lerp(0.05, 0.26, k), lerp(0.05, 0.36, k)]; h.p.handR = [lerp(-0.4, 0.04, k), lerp(0.05, 0.32 + 0.07 * Math.abs(Math.sin((t - tap) * 9)) * (t > tap ? 1 : 0), k), lerp(0.05, 0.42, k)]; h.p.gripR = 'point'; }
    h.lookAt(t < G8.now - 0.1 ? [0.9, 1.4, -0.7] : [-0.4, 1.3, 5], 0.8); h.apply();
    const wr = h.handWorld('L'); R.watch ??= mesh(geo.cyl(0.085, 0.085, 0.05, 20), toon(0x2a2d45, { spec: 0.6 }), { parent: S.scene });
    R.watch.position.set(wr.x - 0.02, wr.y + 0.045, wr.z + 0.02);
    ui.bigTitle(S, t, { lines: ['now-ish'], t0: G8.now - 0.05, y: 975, size: 140 });
  },
  sfx: [[0, 'tick', { n: 5 }], [G8.rough, 'scribble'], [G8.rough + 0.3, 'pat'], [G8.rough + 0.55, 'pat'], [G8.now - 0.05, 'impact', { gain: -8 }]],
  doc: { visual: 'The lab’s wall calendar: a red marker rings today and writes “you are here”; a wall clock ticks. Mango taps his wrist. Title: “now-ish”.', acting: 'Pondering → worried wrist taps → a deadpan look into the lens.', camera: 'Medium, slow push-in.', env: 'Lab wall with calendar and clock.', audio: 'Ticking, marker, two taps, a soft boom on the title.', transition: 'Cut to a crystal ball.' } };

// ═════════ 7.9a · ask again later ═════════
const T9b = at('7.9', 'Not') - 0.12, T9c = at('7.9', 'Not', 2) - 0.12, T9d = at('7.9', 'And') - 0.12, T10a = bs('7.10') - 0.15;
const A9 = { knows: at('7.9', 'knows') - T9a, turns: at('7.9', 'turns') - T9a };
const shot79a = { id: '7.9a', start: T9a,
  build(S) {
    const R = { set: voidStage(S, {}) };
    mesh(geo.cyl(0.85, 0.95, 0.5, 32), toon(0x6a2a8a), { parent: S.scene, pos: [0, 0.25, 0] });
    mesh(geo.cyl(0.9, 0.9, 0.06, 32), toon(0x9b4ab8), { parent: S.scene, pos: [0, 0.52, 0] });
    mesh(geo.cyl(0.27, 0.36, 0.17, 24), toon(0xffc83d, { spec: 0.5 }), { parent: S.scene, pos: [0, 0.63, 0] });
    mesh(geo.sphere(0.52, 36, 26), toon(0x9a78e8, { spec: 0.9, shin: 40, rim: 1 }), { parent: S.scene, pos: [0, 1.16, 0] });
    R.face = card(S.scene, 0.9, 0.9, null, { res: 512, pos: [0, 1.16, 0.55], dynamic: true, flat: 1 });
    R.glow = glow(0xd9b3ff, 2.6, 0.4, { parent: S.scene, pos: [0, 1.16, -0.2] });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out);
    S.set; R.set.setSpot(0, 0, 1);
    S.stage.cam([0.25 - 0.2 * push, 1.35, 4.0 - 0.6 * push], [0, 1.07, 0], 30);
    const fog = clamp(t / (A9.turns)), say = clamp((t - A9.turns + 0.1) / 0.3);
    R.face.userData.ct.redraw((c, w, h) => {
      c.clearRect(0, 0, w, h); c.save(); c.beginPath(); c.arc(w / 2, h / 2, w * 0.49, 0, 7); c.clip();
      for (let i = 0; i < 22; i++) { const a = hash(i) * 7 + t * (0.8 + hash(i + 2)) * (i % 2 ? 1 : -1), d = w * 0.33 * hash(i + 5), x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d * 0.8, r = w * (0.09 + 0.1 * hash(i + 9)), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(235,228,255,${0.75 * fog})`); g.addColorStop(1, 'rgba(235,228,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
      if (say > 0) { c.globalAlpha = say; c.fillStyle = 'rgba(30,18,70,0.82)'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.4, 0, 7); c.fill(); words(c, ['ask', 'again', 'later'], w / 2, h / 2, w * 0.17 * (0.85 + 0.15 * ease.outBack(say)), '#ffffff', 1.05); }
      c.restore();
    });
    R.glow.material.opacity = 0.3 + 0.15 * Math.sin(t * 6) + 0.2 * bump(t, A9.turns, 0.5);
  },
  sfx: [[0, 'magic', { gain: -6 }], [A9.turns, 'wobble'], [A9.turns + 0.25, 'buzz', { gain: -10 }]],
  doc: { visual: 'A fortune-teller’s crystal ball swirls, clouds over and displays “ask again later”.', acting: 'Mist churns inside the ball.', camera: 'Close on the ball, slow push-in.', env: 'Dark stage with one spotlight.', audio: 'Twinkle, a wavering tone and a small buzz.', transition: 'Cut to the optimist.' } };

// ═════════ 7.9b/c · optimist and doomsayer ═════════
const OPT = [0.43, 0, 0], DOOM = [-0.43, 0, 0];
function rainbow(parent, pos, s) { const g = group({ parent, pos, scale: s }); [0xff5a5a, 0xff9f43, 0xffd93d, 0x5fd17a, 0x4aa8ff, 0x9b6de5].forEach((c, i) => mesh(geo.torus(1.3 - i * 0.11, 0.058, 8, 48, PI), toon(c, { flat: 0.6 }), { parent: g, cast: false })); return g; }
function prophets(S) {
  const R = { set: cyc(S, { color: 'sky', shadowSize: 6 }), o: cast('optimist'), d: cast('doomsayer') }; add(S, R.o, R.d);
  R.signO = P.signStick({ parent: S.scene, text: 'it’ll be\nGREAT!', color: 0xfff1a8, ink: '#2a2440', w: 0.82, h: 0.5, len: 0.5 });
  R.signD = P.signStick({ parent: S.scene, text: 'the end is\nnigh-ish', color: 0xd8cbb4, ink: '#2a2440', w: 0.82, h: 0.5, len: 0.5 });
  R.bows = [rainbow(S.scene, [1.25, 0.1, -2], 1.25), rainbow(S.scene, [2.6, 0, -2.3], 0.8)];
  const cl = R.cloud = group({ parent: S.scene, pos: [-1.55, 2.35, -1.4] });
  for (const [x, y, r] of [[0, 0, 0.34], [0.33, -0.05, 0.25], [-0.33, -0.06, 0.26], [0.1, 0.17, 0.24]]) mesh(geo.sphere(r, 16, 12), toon(0x7a7898), { parent: cl, pos: [x, y, 0], cast: false });
  return R;
}
function prophetPose(S, t, R, which, t0) {
  const { o, d } = R, shrugO = which === 'b' ? tw(t, t0, t0 + 0.2, 0, 1, ease.outBack) : 1, shrugD = tw(t, t0, t0 + 0.2, 0, 1, ease.outBack);
  o.reset(t).idle(t); o.p.x = OPT[0]; o.p.yaw = which === 'c' ? 0.75 : 0.6;
  o.mood(which === 'b' ? [[0, 'grin'], [t0, 'awkward']] : [[0, 'sheepish']], t);
  o.p.handL = [0.44, lerp(0.22, 0.34, shrugO), 0.24]; o.p.handR = [-0.4, lerp(0.05, 0.3, shrugO), 0.2]; o.p.gripR = 'open';
  o.p.headRoll += 0.16 * shrugO * (which === 'b' ? 1 : 0.7); o.p.bounce += 0.04 * shrugO; o.apply();
  d.reset(t).idle(t); d.p.x = DOOM[0]; d.p.yaw = -0.72; d.root.visible = which === 'c';
  d.mood([[0, 'sad'], [t0, 'awkward']], t);
  d.p.handR = [-0.44, lerp(0.22, 0.34, shrugD), 0.24]; d.p.handL = [0.4, lerp(0.05, 0.3, shrugD), 0.2]; d.p.gripL = 'open'; d.p.headRoll -= 0.16 * shrugD; d.apply();
  const place = (sign, h, side, yaw) => { const p = h.handWorld(side); sign.root.position.set(p.x + (side === 'L' ? 0.14 : -0.2), p.y + 0.16, p.z + 0.12); sign.root.rotation.set(0, yaw, (side === 'L' ? -0.08 : 0.08)); };
  place(R.signO, o, 'L', 0.05); place(R.signD, d, 'R', -0.05); R.signD.root.visible = which === 'c';
}
const B9 = { shrug: at('7.9', 'optimists') - T9b + 0.2 }, C9 = { shrug: at('7.9', 'doomsayers') - T9c };
const shot79b = { id: '7.9b', start: T9b, build: prophets,
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([1.0, 1.25, 4.3 - 0.35 * push], [0.85, 1.12, 0], 31);
    R.cloud.visible = false; R.bows.forEach((b, i) => b.scale.setScalar((i ? 0.8 : 1.25) * (0.6 + 0.4 * pop(t, 0.02 + i * 0.12, 0.4))));
    prophetPose(S, t, R, 'b', B9.shrug);
  },
  sfx: [[0, 'harp', { gain: -8, dur: 1 }], [B9.shrug, 'squeak']],
  doc: { visual: 'The optimist, shades and sunny tee, holds “it’ll be GREAT!” in front of two rainbows – and shrugs.', acting: 'Huge grin → awkward head-tilt shrug.', camera: 'Medium, push-in.', env: 'Sky-blue studio with rainbows.', audio: 'Harp glissando and a squeak.', transition: 'Cut wider to reveal the other one.' } };
const shot79c = { id: '7.9c', start: T9c, build: prophets,
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([-0.05, 1.3, 5.3 - 0.35 * push], [-0.02, 1.15, 0], 31);
    R.cloud.position.y = 2.35 + 0.03 * Math.sin(t * 3);
    prophetPose(S, t, R, 'c', C9.shrug);
  },
  sfx: [[0, 'timpani', { gain: -10 }], [C9.shrug, 'squeak', { pitch: -5 }], [C9.shrug + 0.25, 'slide', { gain: -12, dur: 0.4 }]],
  doc: { visual: 'Wider: the doomsayer in his robe and long beard, holding “the end is nigh-ish” under a little grey cloud, stands back to back with the optimist. Both shrug.', acting: 'Gloom → the same helpless shrug.', camera: 'Symmetrical two-shot, push-in.', env: 'Rainbow on one side, grey cloud on the other.', audio: 'A low drum and a descending squeak.', transition: 'Cut to a recording booth.' } };

// ═════════ the recording booth (7.9d, 7.10) ═════════
function drawSheet(c, w, h, title) {
  c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a7a9a'; c.lineWidth = 10; c.strokeRect(0, 0, w, h);
  if (title) words(c, title, w / 2, h * 0.27, h * 0.15, RED, 1.1);
  c.strokeStyle = '#b4aac4'; c.lineWidth = 12; c.lineCap = 'round'; for (let i = title ? 5 : 1; i < 9; i++) { c.beginPath(); c.moveTo(w * 0.12, h * (0.09 * i + 0.1)); c.lineTo(w * (0.65 + 0.23 * hash(i)), h * (0.09 * i + 0.1)); c.stroke(); }
}
function booth(S) {
  S.stage.look({ skyTop: 0x1a1430, skyBottom: 0x2e2450, lightCol: 0xfff0e0, shadeCol: 0x6a5098, rimCol: 0xff9a7a, rim: 0.55, groundCol: 0xb0a0c0, fogNear: 60, fogFar: 160 });
  S.stage.light([-0.25, 0.7, 0.66], [0, 0.6, 0], 4);
  const R = { h: cast('mango') }; add(S, R.h);
  mesh(geo.plane(20, 20), toon(0x4a3658, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
  mesh(geo.plane(14, 8), toon(0x342a52, { rim: 0 }), { parent: S.scene, pos: [0, 4, -1.45], cast: false });
  const foam = [toon(0x4a3c70), toon(0x564680)];
  for (let i = -5; i <= 5; i++) for (let j = 0; j < 6; j++) mesh(geo.cone(0.27, 0.2), foam[(i + j + 10) % 2], { parent: S.scene, pos: [i * 0.46, 0.25 + j * 0.46, -1.4], rot: [PI / 2, PI / 4, 0], cast: false });
  R.onAir = group({ parent: S.scene, pos: [1.2, 2.2, -1.15] });
  mesh(geo.rbox(0.8, 0.34, 0.1, 0.06), toon(0x2a2d45), { parent: R.onAir });
  card(R.onAir, 0.72, 0.27, (c, w, h) => { rbg(c, w, h, '#ff4a4a', 0.2); words(c, ['on air'], w / 2, h * 0.53, h * 0.6, '#fff'); }, { res: 256, pos: [0, 0, 0.056], flat: 1 });
  R.red = glow(0xff4a4a, 1.3, 0.35, { parent: R.onAir, pos: [0, 0, 0.15] });
  // mic on a boom from screen-right
  const mic = group({ parent: S.scene, pos: [0.78, 0, 0.45] });
  mesh(geo.cyl(0.16, 0.19, 0.05, 20), toon(0x2a2d45), { parent: mic, pos: [0, 0.03, 0] });
  mesh(geo.cyl(0.022, 0.022, 0.86, 10), toon(0x9aa3b8, { spec: 0.6 }), { parent: mic, pos: [0, 0.46, 0] });
  mesh(geo.cyl(0.018, 0.018, 0.38, 10), toon(0x9aa3b8, { spec: 0.6 }), { parent: mic, pos: [-0.16, 0.9, 0], rot: [0, 0, PI / 2] });
  mesh(geo.capsule(0.085, 0.1, 8, 16), toon(0x3a3e58, { spec: 0.8, shin: 30 }), { parent: mic, pos: [-0.36, 0.9, 0], rot: [0, 0, PI / 2 - 0.2] });
  mesh(geo.torus(0.088, 0.014, 8, 20), toon(0xffc83d, { spec: 0.6 }), { parent: mic, pos: [-0.36, 0.9, 0], rot: [0, PI / 2, 0] });
  const tb = R.table = group({ parent: S.scene, pos: [-1.12, 0, 0.2] });
  mesh(geo.cyl(0.34, 0.34, 0.05, 24), toon(0x9a6a48), { parent: tb, pos: [0, 0.46, 0] });
  mesh(geo.cyl(0.045, 0.06, 0.45, 12), toon(0x2a2d45), { parent: tb, pos: [0, 0.23, 0] });
  mesh(geo.cyl(0.2, 0.22, 0.04, 20), toon(0x2a2d45), { parent: tb, pos: [0, 0.02, 0] });
  tb.visible = false;
  R.phones = P.headphones({ parent: S.scene, r: 0.19, color: 0x18b7a6, scale: 2.35 });
  R.pages = group({ parent: S.scene });
  for (let i = 3; i > 0; i--) card(R.pages, 0.46, 0.56, (c, w, h) => drawSheet(c, w, h), { res: 256, pos: [0.02 * i, 0.012 * i, -0.012 * i], rot: [0, 0, -0.05 * i] });
  card(R.pages, 0.46, 0.56, (c, w, h) => drawSheet(c, w, h), { res: 256, pos: [0, 0, 0.002] });
  R.title = card(R.pages, 0.46, 0.56, (c, w, h) => drawSheet(c, w, h, ['stuff i', 'made up']), { res: 512, pos: [0, 0, 0.005] });
  R.loose = [0, 1, 2].map((i) => card(S.scene, 0.24, 0.3, (c, w, h) => drawSheet(c, w, h), { res: 128 }));
  return R;
}
/** headphones sit on his head */
function phonesOn(R) { const h = R.h, p = h.headWorld(0, 0.03, 0); R.phones.position.copy(p); R.phones.rotation.set(h.p.headPitch * 0.7, h.p.yaw + h.p.headYaw, h.p.headRoll); }
const D9 = { sus: at('7.9', 'suspiciously') - T9d, conf: at('7.9', 'confident') - T9d, narr: at('7.9', 'narrator') - T9d, video: at('7.9', 'this video') - T9d };
D9.freeze = D9.sus + 0.05; D9.hide = D9.video - 0.1;
const shot79d = { id: '7.9d', start: T9d, build: booth,
  update(S, t, R) {
    const h = R.h, rev = tw(t, D9.freeze - 0.55, D9.freeze + 0.15, 0, 1, ease.inOut), push = tw(t, D9.freeze + 0.2, S.dur, 0, 1, ease.inOut);
    S.stage.cam([lerp(-0.55, 0.1, rev), lerp(1.15, 1.38, rev), lerp(2.7, 4.5, rev) - 0.35 * push], [lerp(-0.2, 0.05, rev), lerp(1.02, 1.05, rev), 0], 31);
    const hide = tw(t, D9.hide, D9.hide + 0.35, 0, 1, ease.outBack), froze = t >= D9.freeze, ft = froze ? D9.freeze : t;
    h.reset(t).idle(t, froze ? 0.35 : 1); h.p.x = -0.18; h.p.z = 0.05; h.p.yaw = 0.2;
    if (!froze) {   // mid-flourish: eyes shut, arm sweeping
      h.express('grin'); h.p.blink = 1; h.p.headYaw = 0.25 * Math.sin(ft * 3.2); h.p.headPitch -= 0.16; h.p.lean = -0.08; h.talkAuto(t, 1);
      h.p.handR = [-0.55 - 0.06 * Math.sin(ft * 5), 0.55 + 0.16 * Math.sin(ft * 3.6), 0.2]; h.p.gripR = 'open'; h.p.handL = [0.3, 0.3, 0.35];
    } else {
      h.mood([[0, 'shock'], [D9.narr + 0.25, 'awkward'], [D9.hide + 0.4, 'sheepish']], t);
      h.lookAt([0.3, 1.2, 4.5], 0.9); h.p.sweat = clamp((t - D9.freeze - 0.3) / 0.4);
      const jerk = tw(t, D9.freeze, D9.freeze + 0.1, 0, 1);
      h.p.handR = [-0.57, lerp(0.55, 0.62, jerk), 0.2]; h.p.gripR = 'open';
      h.p.handL = [lerp(0.3, 0.3, hide), lerp(0.3, 0.02, hide), lerp(0.35, -0.22, hide)];
      if (hide > 0) h.p.handR = [lerp(-0.57, -0.28, hide), lerp(0.62, 0.05, hide), lerp(0.2, -0.22, hide)];
    }
    h.apply(); phonesOn(R);
    // the script: brandished, then “hidden” - the top sheet sticks out, facing us
    const hw = h.handWorld('L'), k = clamp(hide);
    R.pages.position.set(lerp(hw.x + 0.08, -0.92, k), lerp(hw.y + 0.18, 0.56, k), lerp(hw.z + 0.08, 0.2, k));
    R.pages.rotation.set(0, lerp(-0.2, 0.12, k), lerp(-0.12, 0.14, k)); R.pages.scale.setScalar(1 + 0.12 * k); R.title.visible = hide > 0.35;
    R.loose.forEach((m, i) => { const u = t - 0.1 - i * 0.22; m.visible = u > 0 && u < 1.7; const uu = froze ? Math.min(u, D9.freeze - 0.1 - i * 0.22 + 0.15) : u; m.position.set(-0.75 - 0.25 * i - 0.2 * uu, 1.55 + 0.1 * i + 0.5 * uu - 0.5 * uu * uu, 0.1); m.rotation.set(0.3, 0.4 * Math.sin(uu * 5 + i), uu * 2 + i); if (froze && t > D9.freeze + 0.25) m.position.y -= (t - D9.freeze - 0.25) * 1.4; });
    R.red.material.opacity = 0.3 + 0.1 * Math.sin(t * 5);
    const hd = S.stage.project(h.headWorld(0.3, 0.1, 0.2));
    S.ov.label({ text: 'the narrator', x: 1520, y: 470, size: 92, t, t0: D9.narr, arrowTo: [hd[0] + 75, hd[1] + 10], arrowFrom: [-190, -5], bend: 0.2 });
    ui.tag(S, t, { text: 'suspiciously confident', icon: 'warn', x: 1460, y: 660, t0: D9.narr + 0.45, size: 46 });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'paper'], [0.5, 'paper', { pitch: 3 }], [D9.freeze, 'record_scratch'], [D9.freeze, 'music_stop', { dur: 1.8 }], [D9.narr, 'pop'], [D9.narr + 0.45, 'pop', { pitch: 3 }], [D9.hide, 'swish']],
  doc: { visual: 'A little recording booth: Mango in headphones performs into a microphone, pages flying. He freezes as the camera pulls back on him. Labels “the narrator” and “suspiciously confident”. He whips the script behind his back, where the top sheet still reads “stuff i made up”.', acting: 'Eyes-shut theatrical flourish → frozen shock → sweat drop → sheepish grin.', camera: 'Starts close, pulls back to reveal the booth, then creeps in.', env: 'Foam-panelled booth with a red “on air” sign.', audio: 'Paper flutter, record scratch, silence, two pops.', transition: 'Cut closer on “But before”.' } };
const A10 = { off: at('7.10', 'before') - T10a, set: at('7.10', 'I have') - T10a - 0.15, conf: at('7.10', 'confession') - T10a };
function spot(S, x, y, k) { S.ov.add((c) => { const g = c.createRadialGradient(x, y, 230, x, y, 900); g.addColorStop(0, 'rgba(6,4,18,0)'); g.addColorStop(0.55, `rgba(6,4,18,${0.72 * k})`); g.addColorStop(1, `rgba(6,4,18,${0.95 * k})`); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); }); }
/** Mango leaning in to confess (shared by 7.10a and the rewind); tc = seconds since 7.10a */
function confess(S, tc, R) {
  const h = R.h, off = tw(tc, A10.off, A10.off + 0.55, 0, 1, ease.inOut), down = tw(tc, A10.off + 0.65, A10.off + 1.0, 0, 1, ease.inOut), lean = tw(tc, A10.set, A10.conf + 0.3, 0, 1, ease.inOut);
  h.reset(tc).idle(tc, 0.6); h.p.x = -0.18; h.p.z = 0.05 + 0.12 * lean; h.p.yaw = 0.12; h.p.lean = 0.22 * lean; h.p.headPitch += -0.04 * lean;
  h.mood([[0, 'sheepish'], [A10.off, 'neutral'], [A10.set, 'worried'], [A10.conf, 'embarrassed']], tc);
  h.lookAt([0, 1.15, 5], 0.8);
  R.pages.visible = false; R.table.visible = true; R.loose.forEach((m) => { m.visible = false; });
  h.apply(); phonesOn(R);
  const home = R.phones.position.clone(), lift = clamp(off * 2);
  if (off > 0) {
    const px = lerp(home.x, -1.12, down), py = lerp(home.y + 0.3 * lift, 0.55, down), pz = lerp(home.z + 0.05, 0.2, down);
    R.phones.position.set(px, py, pz); R.phones.scale.setScalar(2.35 - 0.7 * down); R.phones.rotation.z = -0.3 * down; R.phones.rotation.x = lerp(R.phones.rotation.x, -PI / 2, down);
    const hold = 1 - tw(tc, A10.off + 1.1, A10.off + 1.4, 0, 1);
    if (hold > 0.01) {
      h.p.handWorldR = [lerp(px - 0.44, px - 0.2, down), lerp(py - 0.05, py + 0.1, down), pz];
      if (down < 0.3) h.p.handWorldL = [px + 0.44, py - 0.05, pz];
      h.apply();
    }
  }
  return { lean };
}
const shot710a = { id: '7.10a', start: T10a, build: booth,
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([0.15 - 0.1 * push, 1.3, 4.0 - 0.95 * push], [-0.15, 1.06, 0.1], 31);
    confess(S, t, R);
    const dark = tw(t, A10.conf - 0.1, A10.conf + 0.1, 0, 1);
    R.onAir.visible = dark < 0.5;
    const hc = S.stage.project(R.h.headWorld(0, -0.15, 0));
    spot(S, hc[0], hc[1], dark);
  },
  sfx: [[A10.off, 'rustle'], [A10.off + 0.9, 'clunk', { gain: -12 }], [A10.conf - 0.1, 'clunk'], [A10.conf, 'hum', { dur: 2, gain: -14 }]],
  doc: { visual: 'Same booth: Mango takes off his headphones, sets them aside and leans toward us; the lights cut to a single spot.', acting: 'Sheepish → serious → embarrassed, leaning in to confide.', camera: 'Slow push-in to a close-up.', env: 'Booth falling into darkness.', audio: 'Headphone rustle, a lamp clunk, low hum.', transition: 'Cut to the storybook.' } };

// ═════════ 7.10b · page one ═════════
const T10b = at('7.10', 'This story') - 0.12, T10c = at('7.10', 'And') - 0.12;
const B10 = { got: at('7.10', 'got') - T10b, wrong: at('7.10', 'wrong') - T10b };
const shot710b = { id: '7.10b', start: T10b,
  build(S) {
    const R = { set: voidStage(S, {}) };
    const book = R.book = group({ parent: S.scene, pos: [0, 1.0, 0], rot: [-0.18, 0, 0] });
    mesh(geo.rbox(2.3, 1.42, 0.1, 0.04), toon(0x9a3a4a), { parent: book, pos: [0, 0, -0.08] });
    for (const s of [-1, 1]) mesh(geo.rbox(1.08, 1.3, 0.05, 0.02), toon(0xf3e6c8), { parent: book, pos: [s * 0.545, 0, -0.01] });
    card(book, 1.02, 1.24, (c, w, h) => {
      c.fillStyle = '#fff8e8'; c.fillRect(0, 0, w, h); words(c, ['once upon', 'a morning…'], w / 2, h * 0.14, h * 0.065, '#8a5a3a', 1.2);
      c.fillStyle = '#ffd9a0'; c.beginPath(); c.roundRect(w * 0.12, h * 0.28, w * 0.76, h * 0.56, 30); c.fill(); c.fillStyle = '#ff9f43'; c.beginPath(); c.arc(w * 0.68, h * 0.42, h * 0.07, 0, 7); c.fill();
      c.fillStyle = '#4a5fe0'; c.beginPath(); c.roundRect(w * 0.2, h * 0.62, w * 0.6, h * 0.16, 20); c.fill(); c.fillStyle = '#f2913d'; c.beginPath(); c.arc(w * 0.34, h * 0.6, h * 0.09, 0, 7); c.fill(); c.fillStyle = '#2a2440'; for (const x of [0.315, 0.365]) { c.beginPath(); c.arc(w * x, h * 0.59, h * 0.012, 0, 7); c.fill(); }
      words(c, ['1'], w * 0.1, h * 0.94, h * 0.05, '#8a5a3a');
    }, { res: 512, pos: [-0.545, 0, 0.02] });
    card(book, 1.02, 1.24, (c, w, h) => {
      c.fillStyle = '#fff8e8'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8ccb0';
      for (const y of [0.12, 0.19, 0.26, 0.76, 0.83]) { c.beginPath(); c.roundRect(w * 0.14, h * y, w * (0.55 + 0.2 * hash(y * 100)), h * 0.022, 8); c.fill(); }
      words(c, ['“you didn’t', 'ask for any', 'of this.”'], w / 2, h * 0.51, h * 0.095, '#2a2440', 1.28);
    }, { res: 640, pos: [0.545, 0, 0.02] });
    R.glow = glow(0xffe0a0, 3.2, 0.16, { parent: S.scene, pos: [0, 1.0, -0.4] });
    R.h = [-1, 1].map((s) => mesh(geo.sphere(0.11, 16, 12), toon(0xf2913d), { parent: book, pos: [s * 1.14, -0.45, 0.03], scale: [0.85, 1.15, 0.8] }));
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut), open = tw(t, 0, 0.3, 0, 1, ease.outBack);
    R.set.setSpot(0, 0, 0.8);
    S.stage.cam([0.1 + 0.15 * push, 1.3, 3.9 - 0.7 * push], [0.12 * push, 1.0, 0], 31);
    R.book.scale.setScalar(0.85 + 0.15 * open); R.book.position.y = 1.0 + 0.012 * Math.sin(t * 2.5);
    R.book.updateMatrixWorld(true);
    const c0 = R.book.localToWorld(new R.book.position.constructor(0.545, -0.01, 0.03)), e = R.book.localToWorld(new R.book.position.constructor(1.06, -0.01, 0.03));
    const q = S.stage.project(c0), hw = S.stage.project(e)[0] - q[0];
    ui.circleMark(S, t, { x: q[0], y: q[1], rx: hw * 1.06, ry: hw * 0.62, t0: B10.got, dur: B10.wrong - B10.got + 0.15, color: RED, width: 18 });
    S.ov.label({ text: 'page one', x: 230, y: 160, size: 90, t, t0: 0.15, t1: B10.wrong + 0.1 });
  },
  sfx: [[0, 'paper'], [0.15, 'pop', { gain: -6 }], [B10.got, 'scribble'], [B10.got + 0.3, 'scribble', { pitch: -2 }], [B10.wrong + 0.15, 'timpani']],
  doc: { visual: 'Mango’s hands hold the storybook open at page one; a red marker rings the line “you didn’t ask for any of this.”', acting: 'The hands steady the book as the ring is drawn.', camera: 'Slow push-in on the right page.', env: 'Darkness and one warm spot.', audio: 'Page rustle, marker scrawl, a low drum.', transition: 'Cut back to the booth for the rewind.' } };

// ═════════ 7.10c · rewind to minute one ═════════
const C10 = { it: at('7.10', 'And') - T10c, minute: at('7.10', 'minute') - T10c };
const DUR_C = END_T - T10c, ZERO = DUR_C - 0.65;
const TOTAL = T10c, FILM = section(8).end;      // the playhead starts where the film is now
/** little memories of earlier scenes, painted flat */
const THUMBS = [
  (c) => { c.fillStyle = '#6f7fd9'; c.fillRect(0, 0, 320, 180); c.fillStyle = '#4a5fe0'; c.fillRect(50, 105, 230, 55); c.fillStyle = '#fff'; c.fillRect(60, 85, 60, 30); face(c, 110, 90, 34); },
  (c) => { c.fillStyle = '#c9c0f2'; c.fillRect(0, 0, 320, 180); c.fillStyle = '#eef4fa'; c.fillRect(110, 15, 100, 165); c.strokeStyle = '#555f78'; c.lineWidth = 12; c.beginPath(); c.moveTo(105, 60); c.lineTo(215, 130); c.moveTo(215, 60); c.lineTo(105, 130); c.stroke(); c.fillStyle = '#ffc83d'; c.fillRect(140, 82, 40, 34); },
  (c) => { c.fillStyle = '#2a0c14'; c.fillRect(0, 0, 320, 180); c.fillStyle = '#8a93a8'; c.fillRect(105, 40, 110, 140); c.fillStyle = '#ff3a2a'; c.fillRect(125, 70, 25, 16); c.fillRect(170, 70, 25, 16); },
  (c) => { c.fillStyle = '#8fd0ff'; c.fillRect(0, 0, 320, 180); c.fillStyle = '#6fcf6a'; c.fillRect(0, 125, 320, 55); c.fillStyle = '#e8453c'; c.beginPath(); c.roundRect(70, 85, 170, 55, 24); c.fill(); c.fillStyle = '#2a2440'; for (const x of [105, 205]) { c.beginPath(); c.arc(x, 142, 20, 0, 7); c.fill(); } },
  (c) => { c.fillStyle = '#4a1f86'; c.fillRect(0, 0, 320, 180); ['#3fae6a', '#5a5fe0', '#f2a21c'].forEach((col, i) => { c.fillStyle = col; c.fillRect(40 + i * 90, 45, 65, 110); words(c, [String(i + 1)], 72 + i * 90, 30, 30, '#ffd166'); }); },
  (c) => { c.fillStyle = '#a8cf8a'; c.fillRect(0, 0, 320, 180); c.fillStyle = '#fbf7ef'; c.beginPath(); c.arc(160, 100, 60, 0, 7); c.fill(); c.fillStyle = '#2a2440'; for (const [x, y, r] of [[110, 55, 22], [210, 55, 22], [138, 92, 15], [182, 92, 15], [160, 118, 9]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } },
  (c) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, 320, 180); drawAIFace(c, 160, 90, 110); },
];
function face(c, x, y, r) { c.fillStyle = '#f2913d'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.38, y - r * 0.12, r * 0.28, 0, 7); c.fill(); } c.fillStyle = '#2a2440'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 0.38, y - r * 0.12, r * 0.13, 0, 7); c.fill(); } }
const shot710c = { id: '7.10c', start: T10c, end: END_T, build: booth,
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([-0.45 + 0.2 * push, 1.38, 3.6 - 0.2 * push], [-0.17, 1.02, 0.1], 31);
    confess(S, T10c - T10a + Math.min(t, C10.it + 1.2), R);
    R.onAir.visible = false;
    const hc = S.stage.project(R.h.headWorld(0, -0.15, 0));
    const t0 = C10.it + 0.55, u = clamp((t - t0) / (ZERO - t0)), k = u * u * (1.6 - 0.6 * u);   // faster and faster
    spot(S, hc[0], hc[1], 1 - 0.55 * clamp(u * 3));
    // thumbnails of earlier scenes flicker past
    if (u > 0.04 && u < 1) {
      const phase = k * 26, i0 = Math.floor(phase), f = phase - i0;
      S.ov.add((c) => {
        c.save(); c.beginPath(); c.rect(0, 140, 1920, 640); c.clip();
        for (const side of [0, 1]) for (let j = -1; j <= 3; j++) {             // two film strips, either side of him
          const idx = ((i0 - j + side * 3) % THUMBS.length + THUMBS.length) % THUMBS.length, x = side ? 1500 : 100, y = 140 + (j + f) * 230;
          c.save(); c.globalAlpha = 0.92 * clamp(u * 8) * (0.8 + 0.2 * Math.sin(t * 37 + j + side)); c.translate(x, y); c.fillStyle = '#fff'; c.fillRect(-8, -8, 336, 196); c.beginPath(); c.rect(0, 0, 320, 180); c.clip(); THUMBS[idx](c); c.restore();
        }
        c.restore();
      });
    }
    // the video's own progress bar
    const secs = TOTAL * (1 - k), x0 = 170, w = 1580, y = 915, px = x0 + w * (secs / FILM), bar = tw(t, 0.05, 0.4, 0, 1, ease.outBack);
    const stamp = `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`;
    S.ov.add((c) => {
      c.save(); c.translate(0, (1 - bar) * 220);
      c.fillStyle = 'rgba(10,10,24,0.78)'; c.beginPath(); c.roundRect(x0 - 70, y - 110, w + 140, 172, 34); c.fill();
      c.fillStyle = '#4a4e6c'; c.beginPath(); c.roundRect(x0, y - 10, w, 20, 10); c.fill(); c.fillStyle = '#ff4a5a'; c.beginPath(); c.roundRect(x0, y - 10, Math.max(20, px - x0), 20, 10); c.fill();
      c.fillStyle = '#fff'; for (let n = 1; n <= 8; n++) c.fillRect(x0 + w * (section(n).start / FILM) - 3, y - 17, 6, 34);
      c.beginPath(); c.arc(px, y, 27 + 5 * bump(t, ZERO, 0.4), 0, 7); c.fill();
      c.font = `900 50px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(stamp, clamp(px, x0 + 40, x0 + w - 40), y - 62);
      c.restore();
    });
    if (u > 0) ui.vhs(S, t, { amount: clamp(u * 4) * (u < 1 ? 1 : 0.5), label: '◀◀ rew', timecode: '' });
  },
  sfx: [[0.05, 'pop'], [C10.it + 0.55, 'rewind', { dur: ZERO - C10.it - 0.55 }], [C10.it + 0.55, 'music_duck', { dur: 2 }], [C10.it + 1.3, 'blip', { pitch: 2 }], [C10.it + 1.9, 'blip', { pitch: 5 }], [ZERO, 'clunk']],
  doc: { visual: 'A video progress bar with chapter ticks slides in under the confessing Mango; the playhead scrubs backwards, faster and faster, to 0:00 while thumbnails of earlier scenes flicker past and the picture turns into a VHS rewind.', acting: 'Mango stays leaned in, worried, holding our gaze.', camera: 'Close-up, slow creep.', env: 'The dark booth under VHS noise.', audio: 'Tape rewind chatter, accelerating blips, a clunk at 0:00.', transition: 'Straight into the chapter card “rewinding to minute one…”.' } };

export const shots = [shot77a, shot77b, shot77c, shot77d, shot78a, shot78b, shot78c, shot78d, shot78e, shot78f, shot78g, shot79a, shot79b, shot79c, shot79d, shot710a, shot710b, shot710c];
export const END = END_T;
