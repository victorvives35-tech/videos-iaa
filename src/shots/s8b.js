// SECTION 8 (second half) · beats 8.5 – 8.8 + outro — the good news, the cat, the algorithm, the button
import { THREE, W, H, mesh, geo, toon, group, V3, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, glow, track } from '../engine/core.js';
import { at, bs, be, TL } from '../engine/timeline.js';
import { FONT, drawAIFace } from '../engine/overlay.js';
import { cast } from '../engine/cast.js';
import { Bot, EvilRobot } from '../engine/bot.js';
import { Dog, Cat } from '../engine/animals.js';
import * as city from '../engine/city.js';
import * as rooms from '../engine/rooms.js';
import * as props from '../engine/props.js';
import * as ui from '../engine/ui.js';
import { bedroom, kitchenAfterF, screenFace } from './s1.js';

const PI = Math.PI, MINT = '#63f5e1';
const START = bs('8.5') - 0.3, END_T = TL.total;
const T5a = START, T5b = at('8.5', 'Because') - 0.12, T5c = at('8.5', 'A world', 2) - 0.14, T5d = at('8.5', 'You decide') - 0.14, T5e = at('8.5', 'What to keep') - 0.12, T5f = at('8.5', 'what to check') - 0.12;
const T6a = at('8.6', 'doubt') - 0.15, T6b = at('8.6', 'ask') - 0.15, T6c = at('8.6', 'moved') - 0.1, T6d = at('8.6', 'contributed') - 0.12, T6e = at('8.6', 'serve') - 0.2;
const T7a = at('8.7', 'Oh') - 0.12, T7b = at('8.7', 'Did') - 0.15, T7c = at('8.7', 'did an') - 0.1, T7d = at('8.7', 'On') - 0.12, T7e = at('8.7', 'And that') - 0.12;
const T8a = at('8.8', 'So') - 0.12, T8b = at('8.8', 'Just') - 0.12, T8c = at('8.8', 'The future') - 0.12, T8d = at('8.8', 'It shows') - 0.12, T8e = at('8.8', 'So think') - 0.12, T8f = TL.outro.start;
const loc = (beat, T) => (phrase, n = 1, edge = 's') => at(beat, phrase, n, edge) - T;

const add = (S, o) => { S.scene.add(o.root); return o; };
const plane = (parent, w, h, tex, o = {}) => mesh(geo.plane(w, h), toon(0xffffff, { map: tex, flat: 1, rim: 0, transparent: !!o.alpha, side: THREE.DoubleSide }), { parent, pos: o.pos, rot: o.rot, cast: false });
/** the opening's sets come with the old hero rig: swap in the full cast rig (same Mango) */
const recast = (S, R) => { R.hero.root.removeFromParent(); R.hero = add(S, cast('mango')); return R; };
const card2d = (w, h, draw) => canvasTex(w, h, draw).tex;
const rr = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const word = (c, s, x, y, size, col, max = 1e9) => { c.font = `900 ${size}px ${FONT}`; const w = c.measureText(s).width; if (w > max) c.font = `900 ${size * max / w}px ${FONT}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };

/** a tiny planet Earth (the world you hand over) */
function globe(parent, r = 0.17) {
  const tex = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#2f8fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#5fd16a';
    [[60, 80, 52, 40], [96, 140, 30, 46], [190, 70, 40, 26], [262, 110, 58, 48], [296, 170, 30, 34], [380, 80, 70, 38], [452, 150, 40, 30], [150, 205, 36, 18], [30, 190, 24, 14]].forEach(([x, y, a, b], i) => { c.beginPath(); c.ellipse(x, y, a, b, 0.5 * (i % 3 - 1), 0, 7); c.fill(); });
    c.fillStyle = '#f4fbff'; c.fillRect(0, 0, w, 16); c.fillRect(0, h - 16, w, 16);
  });
  const g = group({ parent });
  mesh(geo.sphere(r, 32, 22), toon(0xffffff, { map: tex.tex, rim: 0.7, emissive: 0x222222 }), { parent: g });
  return g;
}

// ───────── 8.5a — the best news ─────────
const A = { best: loc('8.5', T5a)('best'), news: loc('8.5', T5a)('news') };
function sunriseBed(S) {
  const R = recast(S, bedroom(S));
  R.sun = glow(0xffc25a, 5, 0.4, { parent: S.scene, pos: [-2.05, 1.85, -1.55] });
  R.sun2 = glow(0xffe9a8, 2.2, 0.5, { parent: S.scene, pos: [-2.05, 1.7, -1.5] });
  return R;
}
function a85(S, t, R) {
  const h = R.hero, push = tw(t, 0, S.dur, 0, 1, ease.out), flood = tw(t, 0.1, 1.9, 0, 1, ease.inOut);
  S.stage.cam([1.05 - 0.3 * push, 1.72 - 0.08 * push, 3.55 - 0.5 * push], [-0.5, 1.14, -0.4], 34);
  S.stage.look({ lightCol: flood > 0.5 ? 0xffe6b8 : 0xf4ddd0, rimCol: 0xffb060, rim: 0.34 + 0.4 * flood, shadeCol: 0xb99ad8 });
  R.sun.material.opacity = 0.2 + 0.3 * flood; R.sun2.material.opacity = 0.12 + 0.25 * flood; R.sun.scale.setScalar(3 + 2 * flood);
  const up = tw(t, 0.35, 1.15, 0, 1, ease.outBack), pitch = lerp(-PI / 2, -0.06, up), hy = lerp(0.71, 0.56, up), hz = lerp(0.14, -0.08, up);
  h.reset(t).idle(t, 0.6); h.p.pitch = pitch; h.p.y = hy - 0.36 * Math.cos(pitch); h.p.z = hz - 0.36 * Math.sin(pitch); h.p.yaw = 0;
  h.showLegs(false);
  h.mood([[0, 'sleepy'], [0.4, 'surprise'], [1.0, 'hopeful'], [A.news + 0.15, 'happy'], [A.news + 1.2, 'grin']], t);
  h.p.lookX = kf(t, [[0, 0], [1.0, 0], [1.2, -0.8], [A.news + 0.7, -0.8], [A.news + 1.0, 0]]); h.p.headYaw = 0.7 * h.p.lookX; h.p.lookY = 0.25 * up;
  h.pose([[0, 'rest'], [A.news + 0.55, 'hugSelf'], [A.news + 1.2, 'cheer']], t, 0.3);
  h.p.headPitch -= 0.08 * up; h.p.tuft = 0.4 * wobble(t, 1.1, 5, 4);
  h.apply();
  R.blanket.position.z = 0.04 * up; R.bump.scale.y = 0.56 * (1 - 0.35 * up);
  screenFace(R.panel, t, { glow: 0.15, wink: bump(t, A.news + 0.9, 0.5) });
  R.setClock?.(7, 0, t, false);
  R.clockFace.redraw((c, w) => { c.fillStyle = '#fff6e2'; c.fillRect(0, 0, w, w); drawAIFace(c, 128, 128, 150, { color: '#3b2a2a' }); });
  S.ov.add((c) => { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(180, 190, 30, 180, 190, 1400); g.addColorStop(0, `rgba(255,190,90,${0.42 * flood})`); g.addColorStop(1, 'rgba(255,160,90,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) { const a = 0.12 + i * 0.17 + 0.015 * Math.sin(t * 1.4 + i); c.fillStyle = `rgba(255,214,140,${0.085 * flood})`; c.beginPath(); c.moveTo(160, 170); c.lineTo(160 + 2400 * Math.cos(a), 170 + 2400 * Math.sin(a)); c.lineTo(160 + 2400 * Math.cos(a + 0.07), 170 + 2400 * Math.sin(a + 0.07)); c.fill(); }
    c.restore(); });
  ui.tag(S, t, { text: 'best news', icon: 'star', x: 1420, y: 250, t0: A.best, size: 78, rot: 0.04 });
}

// ───────── 8.5b — the movie version of losing the world ─────────
const Bm = { take: loc('8.5', T5b)('taken') + 0.05, not: loc('8.5', T5b)('Not') };
function movie(S) {
  S.stage.look({ skyTop: 0x16040a, skyBottom: 0xb9331c, horizon: 0xff8a3a, horizonAmt: 0.55, lightCol: 0xffd0b0, shadeCol: 0x6a3058, skyCol: 0xff6a4a, groundCol: 0x35101a, rimCol: 0xff3a2a, rim: 0.8, fogCol: 0x8a2418, fogNear: 12, fogFar: 55 });
  S.stage.light([-0.35, 0.6, 0.75], [0, 1, 0], 5);
  mesh(geo.plane(140, 140), toon(0x2a1420, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
  city.skylineBackdrop({ time: 'night', w: 90, h: 8, parent: S.scene, pos: [0, 0, -22] });
  const R = { hero: add(S, cast('mango')), bot: new EvilRobot({ parent: S.scene }), globe: globe(S.scene, 0.17) };
  R.hand = group(); R.bot.attach(R.hand, 'handL');
  return R;
}
function b85(S, t, R) {
  const h = R.hero, e = R.bot, tk = Bm.take;
  const reach = tw(t, tk - 0.5, tk - 0.05, 0, 1, ease.inOut), got = tw(t, tk, tk + 0.22, 0, 1, ease.out), leave = tw(t, tk + 0.6, S.dur + 0.3, 0, 1, ease.in);
  const turn = tw(t, tk + 0.45, tk + 0.9, 0, 1, ease.inOut), push = tw(t, 0, S.dur, 0, 1, ease.out);
  S.stage.cam([0.2, 1.05 + 0.03 * bump(t, tk, 0.3), 5.2 - 0.45 * push], [0.15, 1.15, 0], 32);
  e.reset(t).idle(t); e.p.x = 0.95 + 1.6 * leave; e.p.z = -0.1 - 0.4 * leave; e.p.scale = 0.9; e.p.yaw = lerp(-0.75, 1.15, turn); e.p.armL = 0.1 + 0.55 * reach; e.p.armR = 0.15;
  e.p.headPitch = 0.3 * reach * (1 - turn); e.p.eye = 1 + 0.8 * bump(t, tk, 0.5); if (leave > 0) e.stomp(leave * 2.4); e.apply();
  h.reset(t).idle(t, 0.6); h.p.x = -0.7; h.p.z = 0.35; h.p.yaw = 0.25;
  h.mood([[0, 'happy'], [tk - 0.45, 'worried'], [tk + 0.05, 'shock'], [Bm.not - 0.1, 'sad'], [Bm.not + 0.55, 'deadpan']], t);
  h.pose([[0, 'holdBoth'], [tk + 0.15, 'armsWide'], [tk + 0.8, 'rest'], [Bm.not, 'shrug']], t, 0.28);
  if (t > tk && t < Bm.not) h.lookAt([e.p.x, 1.2, e.p.z + 0.9], 0.75); else if (t > Bm.not) { h.p.lookX = 0; h.p.headRoll += 0.14 * tw(t, Bm.not, Bm.not + 0.3, 0, 1); }
  h.apply();
  const l = h.handWorld('L'), r = h.handWorld('R'), mine = V3((l.x + r.x) / 2 + 0.03, (l.y + r.y) / 2 + 0.06, (l.z + r.z) / 2 + 0.08);
  if (t < tk) R.globe.position.copy(V3(-0.42, 0.74, 0.72));
  else { e.root.updateMatrixWorld(true); const q = R.hand.getWorldPosition(V3()); q.y += 0.08; R.globe.position.copy(V3(-0.42, 0.74, 0.72)).lerp(q, got); }
  if (t < tk - 0.2) R.globe.position.copy(mine);
  R.globe.rotation.y = t * 0.8;
  ui.letterbox(S, 1); ui.scanlines(S, 0.08);
  S.ov.label({ text: 'hypothetically', x: 420, y: 230, size: 80, t, t0: 0.25 });
}

// ───────── 8.5c–f — the kitchen: give away · keep · check twice ─────────
const Cc = { hand: loc('8.5', T5c)('hand'), still: loc('8.5', T5c)('still') };
const Dd = { give: loc('8.5', T5d)('give') };
const Ff = { twice: loc('8.5', T5f)('twice') };
Ff.open = Ff.twice + 0.42;
const FX = 2.2;                                                   // the fridge stands a little further right, to clear the table
function kitchenReality(S) {
  const R = recast(S, kitchenAfterF(S));
  R.broc.visible = false; R.toast.visible = false; R.fridge.position.x = FX;
  screenFace(R.cscreen, 0, { size: 0.8, glow: 0.2 });
  return R;
}
const kitchenLive = (R, t) => { screenFace(R.cscreen, t, { size: 0.8, glow: 0.2 }); screenFace(R.fscreen, t, { size: 0.66, glow: 0.25 }); };
function handover(S) { const R = kitchenReality(S); R.bot = new Bot({ parent: S.scene, scale: 1.2 }); R.globe = globe(S.scene, 0.17); return R; }
function c85(S, t, R) {
  const h = R.hero, b = R.bot, push = tw(t, 0, S.dur, 0, 1, ease.out);
  const out = tw(t, Cc.hand - 0.15, Cc.hand + 0.45, 0, 1, ease.inOut) * (1 - tw(t, Cc.still - 0.05, Cc.still + 0.4, 0, 1, ease.inOut));
  S.stage.cam([-0.05, 1.3, 4.45 - 0.45 * push], [-0.22, 0.86, 0.3], 30);
  kitchenLive(R, t);
  b.reset(t).idle(t); b.p.x = 0.4; b.p.z = 0.45; b.p.y = 0.08; b.p.yaw = -0.7; b.p.handL = [0.3, 0.4, 0.26]; b.p.handR = [-0.3, 0.4, 0.26]; b.p.gripL = b.p.gripR = 'open';
  b.lookAt([-0.8, 0.9, 0.45]); b.p.eyes = t > Cc.still + 0.5 ? 'happy' : 'pill'; b.nod(t, Cc.still + 0.6); b.apply();
  h.reset(t).idle(t, 0.5); h.p.x = -0.8; h.p.z = 0.45; h.p.yaw = 0.55;
  h.mood([[0, 'neutral'], [Cc.hand, 'hopeful'], [Cc.still, 'pleased'], [Cc.still + 0.75, 'happy']], t);
  const gx = lerp(-0.6, -0.24, out), gy = lerp(0.58, 0.68, out), gz = lerp(0.83, 0.66, out);
  if (out > 0.3) h.lookAt([b.p.x, 0.8, b.p.z + 0.9], 0.6); else { h.p.lookY = -0.3; h.p.lookX = 0.15; h.p.headPitch += 0.06; }
  h.p.handWorldL = [gx + 0.11, gy - 0.08, gz - 0.09]; h.p.handWorldR = [gx - 0.14, gy - 0.08, gz + 0.04]; h.p.lean = 0.12 * out - 0.05 * bump(t, Cc.still + 0.2, 0.6);
  h.apply();
  R.globe.position.set(gx, gy, gz); R.globe.rotation.y = 0.6 * t; R.globe.scale.setScalar(1 + 0.12 * bump(t, Cc.still + 0.25, 0.4));
  const q = S.stage.project([gx, gy, gz]);
  S.ov.label({ text: 'still yours', x: 1340, y: 250, size: 108, t, t0: Cc.still + 0.06, arrowTo: [q[0] + 135, q[1] - 40], arrowFrom: [-120, 85], bend: 0.25 });
}

const BOXES = [[-1.05, 'give away', '#ff8a6a'], [-0.25, 'keep', '#8fe39a'], [0.55, 'check twice', '#ffd166']], TZ = 0.45, TY = 0.36;
function tag3(parent, text, bg, w, h, fs = 0.6) { return plane(parent, w, h, card2d(384, Math.round(384 * h / w), (c, W_, H_) => { rr(c, 0, 0, W_, H_, 26, bg); word(c, text, W_ / 2, H_ / 2 + 3, H_ * fs, '#1d1430', W_ * 0.9); })); }
function sorting(S) {
  const R = kitchenReality(S), sc = S.scene;
  const wood = toon(0x9a6240), card = toon(0xd9a86a), cardIn = toon(0xb9854d);
  mesh(geo.rbox(2.62, 0.07, 0.72, 0.03), wood, { parent: sc, pos: [-0.25, TY - 0.035, TZ] });
  for (const x of [-1.45, 0.95]) for (const z of [-0.26, 0.26]) mesh(geo.cyl(0.04, 0.035, TY - 0.06, 10), wood, { parent: sc, pos: [x, (TY - 0.06) / 2, TZ + z] });
  for (const [x, text, col] of BOXES) {
    const g = group({ parent: sc, pos: [x, TY, TZ] });
    mesh(geo.box(0.68, 0.02, 0.46), cardIn, { parent: g, pos: [0, 0.01, 0] });
    mesh(geo.box(0.68, 0.22, 0.025), card, { parent: g, pos: [0, 0.11, 0.23] }); mesh(geo.box(0.68, 0.24, 0.025), cardIn, { parent: g, pos: [0, 0.12, -0.23] });
    for (const s of [-1, 1]) mesh(geo.box(0.025, 0.23, 0.46), card, { parent: g, pos: [s * 0.34, 0.115, 0] });
    tag3(g, text, col, 0.64, 0.18, 0.68).position.set(0, 0.11, 0.245);
  }
  R.bot = new Bot({ parent: sc, scale: 1.15 });
  // give away: the tax tower, the gym cancellation, a spam email
  const tax = group({ parent: sc }); props.paperStack({ parent: tax, h: 0.36, w: 0.24, d: 0.2, pos: [0, -0.18, 0] }); tag3(tax, 'taxes', '#fff2b0', 0.27, 0.12, 0.72).position.set(0, 0, 0.13);
  const gym = group({ parent: sc }); props.paper({ parent: gym, w: 0.34, h: 0.3, draw: (c, w, h) => { c.fillStyle = '#fffbf2'; c.fillRect(0, 0, w, h); word(c, 'gym', w / 2, h * 0.3, h * 0.3, '#e8453c', w * 0.9); word(c, 'cancel', w / 2, h * 0.68, h * 0.25, '#1d1430', w * 0.9); } });
  const spam = group({ parent: sc }); props.envelope({ parent: spam, w: 0.36 }); tag3(spam, 'spam!', '#ff5a4d', 0.22, 0.1, 0.78).position.set(0.03, 0.03, 0.03);
  R.junk = [tax, gym, spam];
  // keep: the cello, the charred lasagna, the chess board, Pip's soup, the dog
  R.cello = props.cello({ parent: sc, scale: 0.56 });
  R.lasagna = props.lasagna({ parent: sc, burnt: true, scale: 0.72 });
  R.chess = group({ parent: sc }); props.chessBoard({ parent: R.chess, scale: 0.42 });
  R.soup = props.soupBowl({ parent: sc, container: true, scale: 1.05 });
  R.dog = new Dog({ parent: sc, scale: 0.5 });
  // check twice: the terms, the "how it works" hatch, the fridge padlock
  R.hatch2 = group({ parent: sc, pos: [0.43, TY + 0.28, TZ - 0.12], rot: [1.2, 0, 0.05] }); props.hatch({ parent: R.hatch2, size: 0.34, tag: false });
  props.padlock({ parent: sc, pos: [0.74, TY + 0.2, TZ + 0.06], scale: 0.85 });
  R.roll = group({ parent: sc, pos: [0.58, TY + 0.2, TZ + 0.1] });
  mesh(geo.cyl(0.075, 0.075, 0.36, 18), toon(0xfff6e0), { parent: R.roll, rot: [0, 0, PI / 2] });
  return R;
}
/** the sorting table: items at rest or on their way. te = seconds since 8.5e started (negative: still in 8.5d) */
function keepItems(R, t, te) {
  const put = (o, x, y, z, t0, rz = 0, rx = 0) => { const k = clamp((te - t0) / 0.24); o.visible = te > t0; o.position.set(x, y + 0.9 * (1 - ease.in(k)), z); o.rotation.set(rx, 0, rz); o.scale.y = o.scale.x * (1 - 0.22 * bump(te, t0 + 0.24, 0.16)); };
  put(R.cello.isGroup ? R.cello : R.cello.root, -0.5, TY + 0.02, TZ - 0.1, -0.02, 0.14);
  put(R.chess, -0.04, TY + 0.2, TZ - 0.12, 0.08, -0.06, 1.15);
  put(R.lasagna.root, -0.33, TY + 0.19, TZ + 0.03, 0.16); R.lasagna.update(t);
  put(R.soup.root, 0.14, TY + 0.19, TZ + 0.05, 0.24); R.soup.update(t);
  const u = clamp((te - 0.28) / 0.3), d = R.dog;
  d.reset(t).idle(t); d.root.visible = te > 0.28;
  d.p.x = lerp(-1.0, -0.12, u); d.p.z = lerp(1.35, TZ + 0.02, u); d.p.y = lerp(0, TY + 0.12, u) + 0.55 * Math.sin(u * PI); d.p.yaw = lerp(0.9, 0.05, u);
  d.p.sit = tw(te, 0.58, 0.74, 0, 1); d.p.squash = 1 - 0.2 * bump(te, 0.58, 0.2); d.p.tail = 1.6; d.p.tongue = tw(te, 0.62, 0.76, 0, 1); d.express(u < 1 ? 'excited' : 'happy'); d.apply();
}
/** the three things to give away: tossed to the Bot at times `toss`, then juggled */
function juggle(R, t, tg, toss) {
  const b = R.bot, on = tw(tg, toss[0] - 0.05, toss[0] + 0.3, 0, 1);
  b.reset(t).idle(t); b.p.x = -2.12; b.p.z = 0.55; b.p.y = 0.05; b.p.yaw = 0.3;
  const s = Math.sin(tg * 9.5);
  b.p.handL = [0.32, 0.46 + 0.12 * s * on, 0.2]; b.p.handR = [-0.32, 0.46 - 0.12 * s * on, 0.2]; b.p.eyes = tg > toss[0] ? 'happy' : 'pill';
  b.p.headRoll = 0.1 * Math.sin(tg * 4.7) * on; b.lookAt([-2.1, 1.5, 1.5], 0.6); b.apply();
  R.junk.forEach((o, i) => {
    const u = clamp((tg - toss[i]) / 0.38), ph = tg * 5.2 - i * 2.094, ph1 = (toss[i] + 0.38) * 5.2 - i * 2.094;
    const air = V3(-2.12 + 0.46 * Math.cos(ph), 1.36 + 0.29 * Math.sin(ph), 0.62);
    const rest = V3(-1.25 + i * 0.2, TY + 0.25 + 0.04 * (i === 0 ? 1 : 0), TZ + 0.02 - 0.03 * i);
    if (u <= 0) o.position.copy(rest); else if (u < 1) { o.position.copy(rest).lerp(V3(-2.12 + 0.46 * Math.cos(ph1), 1.36 + 0.29 * Math.sin(ph1), 0.62), ease.inOut(u)); o.position.y += 0.35 * Math.sin(u * PI); } else o.position.copy(air);
    o.rotation.set(0, 0, u < 1 ? u * 0.5 * (i - 1) : 0.25 * Math.sin(ph + i));
  });
}
const TOSS = [Dd.give - 0.45, Dd.give - 0.18, Dd.give + 0.09];
function d85(S, t, R) {
  const h = R.hero, push = tw(t, 0, S.dur, 0, 1, ease.out);
  S.stage.cam([-0.75, 1.7, 5.45 - 0.35 * push], [-0.8, 0.82, 0.3], 31);
  kitchenLive(R, t);
  juggle(R, t, t, TOSS);
  keepItems(R, t, -1);
  h.reset(t).idle(t, 0.5); h.p.x = -0.62; h.p.z = -0.05; h.p.yaw = -0.45;
  h.mood([[0, 'thinking'], [TOSS[0], 'grin'], [TOSS[2] + 0.45, 'wow']], t);
  h.pose([[0, 'holdR'], [TOSS[0] - 0.05, 'raiseR'], [TOSS[1] - 0.08, 'holdR'], [TOSS[1] + 0.05, 'raiseL'], [TOSS[2] - 0.08, 'holdR'], [TOSS[2] + 0.05, 'raiseR'], [TOSS[2] + 0.4, 'cheer']], t, 0.16);
  h.lookAt([-1.85, 1.35, 1.4], 0.8 * clamp(t / 0.2)); h.p.bounce += 0.05 * (bump(t, TOSS[0], 0.2) + bump(t, TOSS[1], 0.2) + bump(t, TOSS[2], 0.2));
  h.apply();
}
function e85(S, t, R) {
  const h = R.hero, push = tw(t, 0, S.dur, 0, 1, ease.out);
  S.stage.cam([-0.05, 1.5, 3.55 - 0.3 * push], [-0.2, 0.83, 0.3], 30);
  kitchenLive(R, t);
  juggle(R, t, t + T5e - T5d, TOSS);
  h.reset(t).idle(t, 0.5); h.p.x = 0.42; h.p.z = -0.15; h.p.yaw = -0.3;
  h.mood([[0, 'pleased'], [0.36, 'surprise'], [0.62, 'grin']], t, 0.12);
  h.pose([[0, 'rest'], [0.6, 'cheer']], t, 0.2); h.lookAt([-0.2, 1.0, 2.5], 0.6);
  h.apply();
  keepItems(R, t, t);
}

/** the line of small print, with the marker strike */
function drawTermsSheet(c, w, h, k) {
  c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8cbb0'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
  word(c, 'terms · page 4,812', w / 2, 46, 36, '#8a8070');
  word(c, '…including', w / 2, 150, 104, '#1d1430', w * 0.92); word(c, 'the fridge.', w / 2, 270, 104, '#1d1430', w * 0.92);
  c.fillStyle = '#c9bfa8'; for (let i = 0; i < 3; i++) c.fillRect(50, 352 + i * 34, (w - 100) * (0.95 - 0.18 * i), 11);
  c.strokeStyle = '#e8322c'; c.lineWidth = 24; c.lineCap = 'round';
  [[150, 0, 0.5], [270, 0.5, 1]].forEach(([y, a, b]) => { const u = clamp((k - a) / (b - a)); if (u > 0) { c.beginPath(); c.moveTo(48, y + 10); c.lineTo(48 + (w - 96) * u, y - 12); c.stroke(); } });
}
const SH = { x: 1.05, y: 0.43, z: 1.2, w: 0.6, h: 0.45 };
function checking(S) {
  const R = sorting(S);
  R.hero.root.visible = false;
  R.reader = add(S, cast('mango', { glasses: 'half' }));
  R.sheet = canvasTex(640, 480, null, { dynamic: true });
  plane(S.scene, SH.w, SH.h, R.sheet.tex, { pos: [SH.x, SH.y, SH.z] });
  // the rest of the mile: down to the floor and away
  const lines = card2d(256, 512, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#b9ae98'; for (let y = 16; y < h; y += 26) c.fillRect(22, y, (w - 44) * (0.55 + 0.45 * hash(y)), 9); });
  plane(S.scene, SH.w, 0.22, lines, { pos: [SH.x, 0.11, SH.z + 0.005] });
  [[SH.x, 1.55, 0, 0.7], [SH.x + 0.45, 1.87, PI / 2, 1.3], [SH.x + 1.05, 2.3, 0.35, 0.95]].forEach(([x, z, ry, len], i) => { const g = group({ parent: S.scene, pos: [x, 0.012 + i * 0.004, z], rot: [0, ry, 0] }); plane(g, SH.w, len, lines, { rot: [-PI / 2, 0, 0] }); });
  R.mag = props.magnifier({ parent: S.scene, scale: 0.8 });
  R.pen = group({ parent: S.scene }); mesh(geo.cyl(0.028, 0.028, 0.2, 12), toon(0xe8322c), { parent: R.pen, pos: [0, 0.14, 0] }); mesh(geo.cone(0.028, 0.07, 12), toon(0x3a1010), { parent: R.pen, pos: [0, 0.005, 0], rot: [PI, 0, 0] });
  // the fridge finally opens
  R.fridge.children.forEach((m) => { if (m.geometry?.type === 'CapsuleGeometry') m.visible = false; });
  const inside = card2d(256, 320, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff6c0'); g.addColorStop(1, '#ffd37a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#c7d6e6'; for (const y of [95, 200]) c.fillRect(0, y, w, 12);
    [['#ff6f61', 30, 50, 34, 45], ['#8fe39a', 100, 60, 50, 35], ['#6fc7e8', 180, 35, 30, 60], ['#ffd166', 60, 160, 60, 40], ['#ff8fb3', 160, 165, 55, 35], ['#9b5de5', 40, 260, 40, 50], ['#fff', 140, 250, 70, 60]].forEach(([col, x, y, a, b]) => rr(c, x, y, a, b, 10, col)); });
  R.inside = plane(R.fridge, 1.02, 1.2, inside, { pos: [0, 0.67, 0.436] });
  R.doorRig = group({ parent: R.fridge, pos: [0.53, 0.67, 0.47] });
  mesh(geo.rbox(1.06, 1.22, 0.07, 0.03), toon(0xeef3f8, { spec: 0.25, shin: 30 }), { parent: R.doorRig, pos: [-0.53, 0, 0] });
  mesh(geo.capsule(0.03, 0.34, 4, 10), toon(0xaab4c4, { spec: 0.6 }), { parent: R.doorRig, pos: [-0.96, 0.25, 0.07] });
  R.glowF = glow(0xffe08a, 2.4, 0, { parent: R.fridge, pos: [0, 0.7, 0.7] });
  R.donut = group({ parent: S.scene }); props.donut({ parent: R.donut, sprinkles: true, pos: [0, -0.04, 0], scale: 1.0 });
  R.hero2 = R.reader;
  return R;
}
function f85(S, t, R) {
  const h = R.reader, b = R.bot, tw1 = Ff.twice, op = Ff.open;
  const k = tw(t, tw1, tw1 + 0.34, 0, 1, ease.inOut), wide = tw(t, op - 0.12, op + 0.2, 0, 1, ease.inOut), push = tw(t, 0, S.dur, 0, 1);
  S.stage.cam([lerp(1.02, 1.12, wide), lerp(1.18, 1.55, wide), lerp(3.85 - 0.12 * push, 5.45, wide)], [lerp(1.0, 1.2, wide), lerp(0.74, 0.86, wide), lerp(0.8, 0.3, wide)], lerp(30, 32, wide));
  screenFace(R.cscreen, t, { size: 0.8, glow: 0.2 }); screenFace(R.fscreen, t, { size: 0.66, wink: bump(t, op + 0.35, 0.5), glow: 0.3 });
  R.sheet.redraw((c, w, hh) => drawTermsSheet(c, w, hh, k));
  keepItems(R, t, 2 + t);
  R.junk.forEach((o) => { o.visible = false; });
  // the lock drops, the door swings, the donut escapes
  const fall = tw(t, op - 0.1, op + 0.16, 0, 1, ease.in), swing = tw(t, op, op + 0.3, 0, 1, ease.outBack);
  R.lock.position.y = 1.05 - 1.0 * fall; R.lock.rotation.z = 0.5 * fall; R.lock.visible = fall < 1;
  R.doorRig.rotation.y = 1.85 * swing; R.inside.visible = R.doorRig.visible = swing > 0.001; R.glowF.material.opacity = 0.35 * swing;
  const u = clamp((t - op - 0.14) / 0.55), from = V3(FX, 0.75, -0.6), to = V3(1.7, 1.3, 1.15);
  R.donut.visible = t > op + 0.14; R.donut.position.copy(from).lerp(to, ease.out(u)); R.donut.position.y += 0.55 * Math.sin(u * PI) + (u >= 1 ? 0.03 * Math.sin(t * 5) : 0);
  R.donut.rotation.set(1.15 + (1 - u) * 6.28, 0, 0.2 * Math.sin(t * 2.5)); R.donut.scale.setScalar(1.7 + 0.35 * bump(t, op + 0.66, 0.3));
  // handshake
  const shake = tw(t, op + 0.42, op + 0.66, 0, 1, ease.out), pump = 0.05 * Math.sin((t - op) * 17) * shake, P = [0.64, 0.56 + pump, 1.22];
  b.reset(t).idle(t); b.p.x = lerp(-0.9, 0.24, ease.out(clamp((t - op + 0.1) / 0.6))); b.p.z = 1.15; b.p.y = 0.04; b.p.yaw = 0.7;
  b.p.eyes = shake > 0.5 ? 'happy' : 'pill'; if (shake > 0) b.p.handWorldL = [lerp(0.35, P[0], shake), P[1], P[2]]; b.apply();
  b.root.visible = t > op - 0.1;
  h.reset(t).idle(t, 0.4); h.p.x = 1.05; h.p.z = 0.75; h.p.yaw = -0.15 * shake;
  h.mood([[0, 'suspicious'], [tw1 - 0.05, 'determined'], [op + 0.12, 'wow'], [op + 0.55, 'grin']], t, 0.14);
  if (t < op) { h.p.lookY = -0.85; h.p.lookX = 0.25 * Math.sin(t * 7) * (1 - k) + (k > 0 ? 0.6 * k - 0.3 : 0); h.p.headPitch += 0.16; }
  else if (t < op + 0.5) h.lookAt([to.x, to.y, to.z]); else h.lookAt([0.3, 0.9, 2.6], 0.7);
  const penTip = V3(SH.x - 0.27 + 0.54 * clamp(k < 0.5 ? k * 2 : (k - 0.5) * 2), SH.y + (k < 0.5 ? 0.09 : -0.03), SH.z + 0.03);
  h.p.handWorldL = [SH.x + 0.33, SH.y + 0.13, SH.z - 0.03]; h.p.handWorldR = k > 0 && k < 1 ? [penTip.x - 0.03, penTip.y + 0.04, penTip.z] : [SH.x - 0.33, SH.y + 0.13, SH.z - 0.03];
  if (shake > 0) { h.p.handWorldR = [lerp(SH.x - 0.33, P[0] + 0.03, shake), lerp(SH.y + 0.13, P[1], shake), lerp(SH.z - 0.03, P[2], shake)]; }
  h.apply();
  R.pen.visible = t < op; R.pen.position.copy(k > 0 && k < 1 ? penTip : V3(SH.x - 0.35, SH.y + 0.1, SH.z + 0.04)); R.pen.rotation.z = -0.5;
  R.mag.visible = t < tw1 - 0.02; const mx = SH.x + 0.08 + 0.12 * Math.sin(t * 5);
  R.mag.position.set(mx + 0.16, SH.y - 0.14, SH.z + 0.14); R.mag.rotation.z = 0.65;
  S.ov.label({ text: 'read it this time', x: 520, y: 190, size: 92, t, t0: op + 0.22 });
}

// ───────── 8.6 — ask a cat ─────────
const E6 = { runs: loc('8.6', T6a)('runs'), house: loc('8.6', T6a)('house') };
function catRoom(S, o = {}) { const R = rooms.livingRoom(S, { time: o.time ?? 'day', pizza: 0 }); R.hero = add(S, cast('mango', o.mango || {})); return R; }
const armPt = (R, lx, y, lz) => { R.sofa.updateMatrixWorld(true); return R.sofa.localToWorld(V3(lx, y, lz)); };
function chores(S) {
  const R = catRoom(S), sc = S.scene;
  R.cat = new Cat({ parent: sc, scale: 0.85 });
  const v = R.vac = group({ parent: sc });
  mesh(geo.rbox(0.42, 0.11, 0.24, 0.05), toon(0xe8453c, { spec: 0.4 }), { parent: v, pos: [0, 0.07, 0] }); mesh(geo.rbox(0.44, 0.035, 0.26, 0.015), toon(0x2a2d45), { parent: v, pos: [0, 0.02, 0] });
  R.pipe = mesh(geo.cyl(0.028, 0.028, 1, 10), toon(0x9aa4b8, { spec: 0.5 }), { parent: sc });
  const bk = R.basket = group({ parent: sc });
  mesh(geo.cyl(0.33, 0.25, 0.27, 20), toon(0xe0a35a), { parent: bk, pos: [0, 0.135, 0] }); for (const y of [0.07, 0.17, 0.27]) mesh(geo.torus(0.26 + 0.25 * y, 0.018, 6, 26), toon(0xc48440), { parent: bk, pos: [0, y, 0], rot: [PI / 2, 0, 0] });
  [[-0.17, 0.3, 0.05, 0x6fc7e8], [0.12, 0.33, 0.06, 0xff8fb3], [0, 0.42, -0.04, 0xfbf7ef], [0.16, 0.29, -0.1, 0xffd166], [-0.08, 0.32, -0.12, 0x9b5de5]].forEach(([x, y, z, c], i) => mesh(geo.sphere(0.15, 14, 10), toon(c), { parent: bk, pos: [x, y, z], scale: [1, 0.65, 0.9], rot: [0, i, 0.3 * (i % 2)] }));
  R.sock = group({ parent: sc }); mesh(geo.rbox(0.09, 0.22, 0.035, 0.02), toon(0xe8453c), { parent: R.sock }); mesh(geo.rbox(0.16, 0.09, 0.036, 0.03), toon(0xe8453c), { parent: R.sock, pos: [0.045, -0.11, 0] }); mesh(geo.rbox(0.1, 0.04, 0.04, 0.012), toon(0xfbf7ef), { parent: R.sock, pos: [0, 0.1, 0] });
  return R;
}
function catSit(R, t) {
  const p = armPt(R, -0.87, 0.6, 0.2), c = R.cat;
  c.reset(t).idle(t); c.p.x = p.x; c.p.y = p.y; c.p.z = p.z; c.p.yaw = 0.4;
  return c;
}
function stick(m, a, b) { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.scale.set(1, L, 1); }
/** the chores at time te (seconds since 8.6a) */
function chorePose(S, te, R) {
  const h = R.hero, x = kf(te, [[0, 1.3], [E6.runs, 0.55, ease.inOut], [E6.runs + 0.7, 0.45]]), stroke = Math.sin(te * 5.4) * (1 - tw(te, E6.runs, E6.runs + 0.2, 0, 1));
  const c = catSit(R, te); c.p.headYaw = -0.1; c.express('smug'); c.apply();
  h.reset(te).idle(te, 0.5); h.p.x = x; h.p.z = 0.7; h.p.yaw = -0.6 + 0.35 * tw(te, E6.house - 0.2, E6.house + 0.2, 0, 1);
  if (te < E6.runs) h.walk(te * 1.6, 0.7);
  h.mood([[0, 'determined'], [1.3, 'exhausted'], [E6.runs + 0.1, 'annoyed'], [E6.house + 0.1, 'deadpan']], te);
  h.p.sweat = clamp((te - 0.8) / 0.4); h.p.lean = 0.1;
  const head = V3(x - 0.36 - 0.12 * stroke, 0.07, 1.12 + 0.08 * stroke);
  h.p.handWorldR = [x - 0.3 - 0.1 * stroke, 0.56, 0.98];
  h.p.handWorldL = [x + 0.46, 1.02, 0.72]; h.p.elbowL = [1, -0.3, 0];
  if (te > E6.house) h.lookAt([-1.9, 0.9, 0.2], clamp((te - E6.house) / 0.25)); else h.p.lookY = -0.15;
  h.apply();
  R.vac.position.set(head.x, 0, head.z); R.vac.rotation.y = -0.6;
  const hr = h.handWorld('R'); stick(R.pipe, V3(head.x, 0.1, head.z), hr);
  const top = h.headWorld(0.06, 0.42, 0); R.basket.position.set(top.x, top.y - 0.04, top.z); R.basket.rotation.z = -0.1 + 0.07 * Math.sin(te * 5.4) + 0.12 * wobble(te, E6.runs, 9, 4);
  const sk = clamp((te - E6.runs - 0.1) / 0.7); R.sock.position.set(top.x + 0.3 + 0.25 * sk, top.y + 0.2 - 1.6 * sk * sk, top.z + 0.1); R.sock.rotation.z = sk * 7; if (sk >= 1) { R.sock.position.y = 0.03; R.sock.rotation.x = -PI / 2; } else R.sock.rotation.x = 0;
}
const camA = (S, te) => S.stage.cam([1.0 - 0.15 * tw(te, 0, 3.7, 0, 1), 1.5, 5.1 - 0.35 * tw(te, 0, 3.7, 0, 1, ease.out)], [0.75, 0.95, 0.4], 31);
function a86(S, t, R) {
  camA(S, t); chorePose(S, t, R);
  S.ov.label({ text: 'runs the house', x: 1400, y: 190, size: 84, t, t0: E6.runs + 0.05 });
}
function b86(S, t, R) {
  const te = t + T6b - T6a, m = tw(t, 0, 0.5, 0, 1, ease.inOut), push = tw(t, 0.4, S.dur, 0, 1, ease.out);
  chorePose(S, te, R);
  const p = armPt(R, -0.87, 0.6, 0.2), c = catSit(R, te); c.p.headYaw = -0.15; c.express('smug'); c.p.lidU = 0.52; c.apply();
  const d = tw(T6a + te, T6b, T6b + 3, 0, 1);
  S.stage.cam([lerp(0.85, p.x + 0.75 - 0.05 * d, m), lerp(1.5, 1.18, m), lerp(4.75, p.z + 2.55 - 0.25 * push, m)], [lerp(0.75, p.x + 0.12, m), lerp(0.95, p.y + 0.27, m), lerp(0.4, p.z, m)], lerp(31, 30, m));
  ui.lowerThird(S, t, { name: 'duchess', role: 'management', t0: 0.35, side: 'left', y: 850 });
}

const C6 = { ten: loc('8.6', T6c)('ten') };
function hut(S) {
  const sc = S.scene, R = {};
  S.stage.look({ skyTop: 0x2a1626, skyBottom: 0x6a3a2a, lightCol: 0xffd7a0, shadeCol: 0x7a4a62, skyCol: 0xc08a6a, groundCol: 0x6a4030, rimCol: 0xff9a40, rim: 0.6, fogNear: 30, fogFar: 80 });
  S.stage.light([0.3, 0.75, 0.6], [0, 0.5, 0], 4);
  mesh(geo.plane(20, 20), toon(0xa9714a, { rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], cast: false });
  for (let i = 0; i < 44; i++) { const x = -5.5 + i * 0.26; if (x > -2.0 && x < -0.75) continue; mesh(geo.cyl(0.14, 0.15, 3.6, 8), toon(i % 3 ? 0x8a5a36 : 0x9c6a42, { rim: 0 }), { parent: sc, pos: [x, 1.6 - 0.15 * hash(i), -1.7 - 0.1 * hash(i + 4)] }); }
  for (let i = 0; i < 26; i++) mesh(geo.cone(0.24, 0.6, 7), toon(i % 2 ? 0xd9a84a : 0xc4923a, { rim: 0 }), { parent: sc, pos: [-5 + i * 0.4, 2.55 + 0.05 * hash(i), -1.45], rot: [PI, 0, 0], cast: false });
  // the doorway: a warm evening outside
  plane(sc, 1.6, 2.2, card2d(128, 192, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6f7fd9'); g.addColorStop(0.55, '#ffb38a'); g.addColorStop(0.75, '#ffd86b'); g.addColorStop(0.76, '#7a9a4a'); g.addColorStop(1, '#5a7a3a'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), { pos: [-1.38, 1.05, -2.0] });
  // fire
  const f = group({ parent: sc, pos: [-0.25, 0, -0.95] });
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; mesh(geo.sphere(0.09, 10, 8), toon(0x8a8290), { parent: f, pos: [Math.cos(a) * 0.3, 0.05, Math.sin(a) * 0.3] }); }
  for (const s of [-1, 1]) mesh(geo.cyl(0.05, 0.05, 0.5, 8), toon(0x5a3420), { parent: f, pos: [0, 0.08, 0], rot: [0, s * 0.8, PI / 2] });
  R.flames = [[0, 0.3, 0.13, 0.4, 0xff7a2a], [-0.1, 0.23, 0.09, 0.28, 0xffa53a], [0.1, 0.24, 0.09, 0.3, 0xff5a2a], [0, 0.22, 0.07, 0.24, 0xffe066]].map(([x, y, r, hh, col], i) => mesh(geo.cone(r, hh, 12), toon(col, { flat: 1, rim: 0 }), { parent: f, pos: [x, y, i === 3 ? 0.08 : 0], cast: false }));
  R.fire = glow(0xff9a3a, 2.6, 0.45, { parent: f, pos: [0, 0.35, 0.1] });
  // wall art: a mammoth, obviously
  plane(sc, 0.95, 0.6, card2d(256, 160, (c) => { c.strokeStyle = '#f6e0c0'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.ellipse(130, 70, 62, 38, 0, 0, 7); c.moveTo(78, 60); c.quadraticCurveTo(30, 50, 40, 125); c.moveTo(90, 100); c.lineTo(85, 140); c.moveTo(125, 108); c.lineTo(125, 142); c.moveTo(165, 100); c.lineTo(170, 140); c.moveTo(70, 90); c.quadraticCurveTo(62, 122, 92, 118); c.stroke(); }), { alpha: true, pos: [0.85, 1.75, -1.45] });
  // the best cushion
  mesh(geo.rbox(0.9, 0.12, 0.7, 0.05), toon(0x8a6a52), { parent: sc, pos: [0.52, 0.06, 0.3] });
  R.cush = props.thronePillow({ parent: sc, pos: [0.52, 0.1, 0.3], color: 0xc0392b });
  R.hero = add(S, cast('caveman'));
  R.bone = group({ parent: sc }); mesh(geo.cyl(0.05, 0.035, 0.4, 10), toon(0x8a5a36), { parent: R.bone, pos: [0, 0.1, 0] }); mesh(geo.sphere(0.1, 12, 10), toon(0x6a4026), { parent: R.bone, pos: [0, 0.33, 0] });
  R.cat = new Cat({ parent: sc, scale: 0.85 });
  return R;
}
function c86(S, t, R) {
  const push = tw(t, 0, S.dur, 0, 1, ease.out);
  S.stage.cam([0.1, 1.35, 4.45 - 0.45 * push], [0.05, 0.75, -0.1], 33);
  R.flames.forEach((m, i) => { m.scale.set(1, 1 + 0.25 * Math.sin(t * 13 + i * 2), 1); m.rotation.z = 0.12 * Math.sin(t * 9 + i); }); R.fire.material.opacity = 0.4 + 0.1 * Math.sin(t * 11);
  const c = R.cat, u = clamp(t / 0.95), hop = clamp((t - 0.95) / 0.28);
  c.reset(t).idle(t);
  if (t < 0.95) { c.p.x = lerp(-1.3, 0.0, u); c.p.z = lerp(-1.3, 0.55, u); c.p.yaw = 0.8; c.walk(t * 3.6, 1); c.p.stand = 1; }
  else { c.p.x = lerp(0.0, 0.52, ease.out(hop)); c.p.z = lerp(0.55, 0.32, hop); c.p.y = 0.25 * hop + 0.3 * Math.sin(hop * PI); c.p.yaw = lerp(0.8, -0.2, hop); c.p.stand = 1 - hop; c.p.squash = 1 - 0.18 * bump(t, 1.22, 0.22); }
  c.express(t > 1.35 ? 'pleased' : 'smug'); if (t > 1.55) c.p.lidU = 0.95; c.apply();
  const h = R.hero; h.reset(t).idle(t, 0.6); h.p.x = 1.55; h.p.z = 0.35; h.p.yaw = -0.45;
  h.mood([[0, 'happy'], [0.35, 'confused'], [0.9, 'shock'], [1.4, 'deadpan']], t);
  h.gesture('holdR'); h.lookAt([c.p.x, c.p.y + 0.35, c.p.z + 0.8], 0.7); h.p.lean = 0.08 * bump(t, 1.0, 0.6); h.apply();
  const q = h.handWorld('R'); R.bone.position.set(q.x, q.y - 0.08, q.z + 0.03); R.bone.rotation.z = 0.35 + 0.3 * tw(t, 1.1, 1.4, 0, 1);
  ui.tag(S, t, { text: 'about 10,000 years ago', icon: 'star', x: 960, y: 170, t0: 0.25, size: 66 });
}

const D6 = { swipe: 0.55, fall: 0.95, crash: 1.28 };
const TTY = 0.62;                                                 // the table Duchess sits on
function mugTable(S) {
  const R = catRoom(S), sc = S.scene;
  R.hero.root.visible = false; R.table.visible = false; R.tvGroup.visible = false;
  const g = group({ parent: sc, pos: [0.75, 0, 1.3] }), wood = toon(0x9a6240);
  mesh(geo.rbox(1.15, 0.08, 0.6, 0.03), toon(0xc48a50), { parent: g, pos: [0, TTY - 0.04, 0] });
  for (const x of [-0.48, 0.48]) for (const z of [-0.22, 0.22]) mesh(geo.cyl(0.035, 0.03, TTY - 0.08, 10), wood, { parent: g, pos: [x, (TTY - 0.08) / 2, z] });
  R.cat = new Cat({ parent: sc, scale: 0.9, pos: [1.0, TTY, 1.22] });
  R.mug = group({ parent: sc }); props.mug({ parent: R.mug, color: 0x3d5afe, steam: false });
  R.shards = [0, 1, 2, 3, 4, 5].map((i) => mesh(geo.rbox(0.07, 0.025, 0.05, 0.01), toon(0x3d5afe), { parent: sc }));
  R.puddle = mesh(geo.cyl(1, 1, 0.006, 24), toon(0x7a4a2a), { parent: sc, cast: false });
  return R;
}
function drawContrib(S, t) {
  const k = pop(t, 0.02, 0.3), r = tw(t, 0.25, 0.55, 0, 1, ease.out);
  S.ov.add((c) => {
    c.save(); c.translate(490, 450); c.scale(k, k); c.translate(-390, -300);
    c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 30; rr(c, 0, 0, 780, 600, 36, '#fff8ec'); c.shadowColor = 'transparent';
    word(c, 'cat contributions', 390, 78, 68, '#1d1430', 700);
    c.strokeStyle = '#3a3448'; c.lineWidth = 7; c.beginPath(); c.moveTo(70, 140); c.lineTo(70, 540); c.lineTo(730, 540); c.stroke();
    for (const y of [220, 300, 380]) { c.fillStyle = 'rgba(29,20,48,0.1)'; c.fillRect(74, y - 2, 656, 4); }
    rr(c, 74, 424, 640 * r, 92, 14, '#9b5de5');
    c.globalAlpha = clamp((t - 0.42) / 0.15);
    word(c, 'knocked a cup off a table', 394, 454, 44, '#fff', 610); word(c, '(× 4 billion)', 394, 496, 40, '#ffe27a');
    c.globalAlpha = 1; c.restore();
  });
}
function d86(S, t, R) {
  const push = tw(t, 0, S.dur, 0, 1, ease.out);
  S.stage.cam([0.3, 1.25, 4.65 - 0.3 * push], [0.15, 0.6, 1.2], 30);
  const c = R.cat; c.reset(t).idle(t); c.p.yaw = -0.12;
  c.p.swipe = tw(t, D6.swipe, D6.swipe + 0.18, 0, 1) * (1 - 0.7 * tw(t, D6.fall + 0.2, D6.fall + 0.5, 0, 1));
  c.express('judging'); c.p.headYaw = 0.12; c.p.lidU = 0.34 + 0.3 * bump(t, D6.crash + 0.22, 0.4); c.p.lookX = 0; c.p.lookY = 0; c.apply();
  // the mug: nudged, nudged, gone
  const slide = tw(t, D6.swipe + 0.08, D6.fall, 0, 1, ease.in), f = clamp((t - D6.fall) / (D6.crash - D6.fall));
  const x = lerp(0.68, 0.34, slide) - 0.2 * f, y = TTY + 0.11 - (TTY + 0.03) * f * f, z = lerp(1.47, 1.56, slide) + 0.1 * f;
  R.mug.visible = t < D6.crash; R.mug.position.set(x, y, z); R.mug.scale.setScalar(1.15); R.mug.rotation.set(0, PI, 0.18 * wobble(t, D6.swipe + 0.1, 12, 3) + 2.6 * f);
  const s = t - D6.crash;
  R.shards.forEach((m, i) => { m.visible = s > 0; const a = i * 1.1, d = 0.34 * ease.out(clamp(s / 0.3)); m.position.set(0.14 + Math.cos(a) * d, 0.03 + 0.3 * Math.sin(clamp(s / 0.3) * PI), 1.66 + Math.sin(a) * d * 0.5); m.rotation.set(a, a * 2, Math.min(s, 0.3) * 9); });
  R.puddle.visible = s > 0; R.puddle.position.set(0.14, 0.006, 1.66); R.puddle.scale.set(0.3 * ease.out(clamp(s / 0.4)) + 0.001, 1, 0.18 * ease.out(clamp(s / 0.4)) + 0.001);
  drawContrib(S, t);
}

const E6e = { din: loc('8.6', T6e)('dinner') };
function court(S) {
  const R = catRoom(S, { mango: { outfit: 'vest', top: 0xfbf7ef, under: 0x8a2c46, acc: ['bowtie'] } }), sc = S.scene;
  R.table.visible = false; R.tvGroup.visible = false;
  props.pedestal({ parent: sc, pos: [0.85, 0, 0.75], h: 0.5, cushion: false });
  props.thronePillow({ parent: sc, pos: [0.85, 0.5, 0.75], color: 0x8a2cb0 });
  R.cat = new Cat({ parent: sc, scale: 0.95, crown: true });
  R.bot = new Bot({ parent: sc, scale: 1.1 });
  const leaf = R.leaf = group({ parent: sc });
  mesh(geo.cyl(0.018, 0.022, 0.5, 8), toon(0x8a6a2a), { parent: leaf, pos: [0, 0.2, 0] });
  for (let i = -4; i <= 4; i++) { const g = group({ parent: leaf, pos: [0, 0.42, 0.002 * i], rot: [0, 0, -i * 0.3] }); mesh(geo.sphere(1, 14, 10), toon(i % 2 ? 0x45b86a : 0x5fd17a), { parent: g, pos: [0, 0.2, 0], scale: [0.065, 0.22, 0.015] }); }
  const silver = toon(0xdfe6f2, { spec: 0.9, shin: 30, rim: 0.7, emissive: 0x222630 });
  const tray = R.tray = group({ parent: sc }); mesh(geo.cyl(0.3, 0.27, 0.035, 30), silver, { parent: tray });
  const fish = R.fish = group({ parent: tray, pos: [0, 0.07, 0] });
  mesh(geo.sphere(1, 20, 14), toon(0xff8a4a, { spec: 0.5 }), { parent: fish, pos: [-0.03, 0.01, 0], scale: [0.17, 0.07, 0.07] });
  mesh(geo.cone(0.075, 0.11, 10), toon(0xffb03a), { parent: fish, pos: [0.17, 0.015, 0], rot: [0, 0, PI / 2], scale: [1, 1, 0.4] });
  mesh(geo.sphere(0.022, 10, 8), toon(0xffffff), { parent: fish, pos: [-0.13, 0.035, 0.06] }); mesh(geo.sphere(0.011, 8, 6), toon(0x1d1420), { parent: fish, pos: [-0.133, 0.037, 0.079] });
  mesh(geo.torus(0.07, 0.022, 8, 16, PI), toon(0xffd94f), { parent: fish, pos: [0.03, -0.015, 0.08], rot: [0, 0, PI] });
  for (const s of [-1, 1]) mesh(geo.sphere(1, 8, 6), toon(0x3fae6a), { parent: fish, pos: [s * 0.1, -0.035, 0.12], scale: [0.07, 0.012, 0.035], rot: [0, s * 0.6, 0] });
  const cl = R.cloche = group({ parent: sc });
  mesh(track(new THREE.SphereGeometry(0.27, 30, 16, 0, PI * 2, 0, PI / 2)), silver, { parent: cl }); mesh(geo.torus(0.27, 0.016, 8, 36), silver, { parent: cl, rot: [PI / 2, 0, 0] }); mesh(geo.sphere(0.045, 12, 10), toon(0xffd94f, { spec: 0.6 }), { parent: cl, pos: [0, 0.29, 0] });
  R.spark = glow(0xfff4c0, 0.9, 0, { parent: sc });
  return R;
}
function courtPose(S, t, R) {
  const lift = tw(t, E6e.din - 0.12, E6e.din + 0.25, 0, 1, ease.outBack), slow = tw(t, E6e.din + 0.5, E6e.din + 0.85, 0, 1, ease.inOut) * (1 - tw(t, E6e.din + 1.15, E6e.din + 1.5, 0, 1, ease.inOut));
  const c = R.cat; c.reset(t).idle(t); c.p.x = 0.85; c.p.y = 0.62; c.p.z = 0.75; c.p.yaw = -0.3; c.express('smug'); c.p.lidU = lerp(0.42, 1, slow); c.p.headPitch = -0.12 - 0.05 * slow; c.p.headYaw = 0.15; c.apply();
  const b = R.bot; b.reset(t).idle(t); b.p.x = 1.65; b.p.z = 0.55; b.p.y = 0.28; b.p.yaw = -0.6;
  const fan = Math.sin(t * 5.2), grip = V3(1.42, 0.98 + 0.03 * fan, 0.75);
  b.p.handWorldR = [grip.x, grip.y, grip.z]; b.p.eyes = 'happy'; b.apply();
  R.leaf.position.set(grip.x, grip.y - 0.05, grip.z); R.leaf.rotation.set(0.25 * fan, 0, 0.62 + 0.22 * fan); R.leaf.scale.setScalar(0.95);
  const h = R.hero; h.reset(t).idle(t, 0.5); h.p.x = -0.62; h.p.z = 0.75; h.p.yaw = 0.35; h.p.lean = 0.12 * tw(t, 0, 0.4, 0, 1);
  h.mood([[0, 'determined'], [E6e.din, 'proud'], [E6e.din + 0.7, 'hopeful'], [E6e.din + 1.3, 'deadpan']], t);
  const tx = -0.12, ty = 0.66, tz = 1.05;
  const cl = V3(lerp(tx, -1.2, lift), lerp(ty + 0.01, 1.02, lift) + 0.2 * Math.sin(lift * PI), lerp(tz, 0.95, lift));
  h.p.handWorldL = [tx - 0.04, ty - 0.07, tz]; h.p.handWorldR = [cl.x + lerp(-0.02, 0.1, lift), cl.y + lerp(0.3, 0.27, lift), cl.z]; h.p.elbowR = [-1, -0.4, 0];
  if (t > E6e.din + 0.4) h.lookAt([c.p.x, 1.1, c.p.z + 1.2], 0.75); else h.lookAt([tx, ty, tz]);
  h.apply();
  R.tray.position.set(tx, ty, tz);
  R.cloche.position.copy(cl); R.cloche.rotation.z = -0.35 * lift; R.cloche.scale.setScalar(1 - 0.12 * lift);
  R.fish.visible = lift > 0.02; R.spark.position.set(tx, ty + 0.12, tz + 0.15); R.spark.material.opacity = 0.55 * bump(t, E6e.din, 0.8);
}
const courtCam = (S, push) => S.stage.cam([0.3, 1.45, 5.25 - 0.3 * push], [0.22, 0.94, 0.75], 30);
function e86(S, t, R) {
  courtCam(S, tw(t, 0, S.dur, 0, 1, ease.out)); courtPose(S, t, R);
  const q = S.stage.project([0.85, 1.38, 0.75]);
  S.ov.label({ text: 'management', x: 1360, y: 170, size: 104, t, t0: E6e.din + 0.4, arrowTo: [q[0] + 55, q[1] - 5], arrowFrom: [-60, 75], bend: 0.3 });
}

// ───────── 8.7 — did you pick this video? ─────────
const P7 = { thing: loc('8.7', T7a)('thing'), video: loc('8.7', T7a)('video') };
const RECS = ['what happens when AI takes over?', 'a cat learns chess', 'soup, but faster', 'robots fold laundry'];
function a87(S, t, R) {
  const te = t + T7a - T6e, k = tw(t, P7.thing - 0.5, P7.video - 0.35, 0, 1, ease.inOut);
  courtCam(S, 1); courtPose(S, te, R);
  if (k <= 0) return;
  S.ov.add((c) => {
    const off = document.createElement('canvas'); off.width = W; off.height = H; off.getContext('2d').drawImage(c.canvas, 0, 0);
    const pg = document.createElement('canvas'); pg.width = W; pg.height = H; const p = pg.getContext('2d');
    ui.drawVideoPlayer(p, W, H, { progress: 0.93 + 0.012 * clamp(t / 3), recommended: RECS, chosen: -1, frame: (x, fx, fy, fw, fh) => x.drawImage(off, fx, fy, fw, fh) });
    thisThumb(p, off, 0);
    const s0 = W / 1254, s = lerp(s0, 1, k), o = lerp(-36 * s0, 0, k);
    c.save(); c.fillStyle = '#f1f0fa'; c.fillRect(0, 0, W, H); c.translate(o, o); c.scale(s, s); c.drawImage(pg, 0, 0); c.restore();
  });
  S.ov.label({ text: 'this one', x: 700, y: 620, size: 96, t, t0: P7.video - 0.35 });
}
/** this video's tile at the top of the sidebar (ribbon 0..1) */
function thisThumb(p, img, ribbon) {
  p.save(); p.beginPath(); p.roundRect(1319, 122, 551, 140, 16); p.clip(); p.drawImage(img, 0, 200, 1920, 488, 1319, 122, 551, 140); p.restore();
}

const P7b = { pick: loc('8.7', T7b)('pick') };
function sofaLap(S) {
  const R = catRoom(S, { time: 'evening' });
  R.lap = props.laptop({ parent: S.scene, scale: 1.05 });
  R.cat = new Cat({ parent: S.scene, scale: 0.8 });
  return R;
}
function sofaPose(S, t, R) {
  const h = R.hero, a = R.anchors.sofaMid, fw = V3(Math.sin(a.yaw), 0, Math.cos(a.yaw));
  h.reset(t).idle(t, 0.5); rooms.sitAt(h, a, { reach: 0.34 });
  const lapP = V3(a.pos[0], 0.55, a.pos[2]).addScaledVector(fw, 0.46);
  R.lap.root.position.copy(lapP); R.lap.root.rotation.y = a.yaw + PI; R.lap.setOpen(1);
  R.lap.redraw((c, w, hh) => ui.drawVideoPlayer(c, w, hh, { recommended: RECS }));
  const c = catSit(R, t); c.express('smug'); c.apply();
  return { h, a, fw, lapP, rt: V3(Math.cos(a.yaw), 0, -Math.sin(a.yaw)) };
}
const sofaCam = (R, S, dist, side, y, ty, fov = 30) => { const a = R.anchors.sofaMid, f = V3(Math.sin(a.yaw + side), 0, Math.cos(a.yaw + side)); S.stage.cam([a.pos[0] + f.x * dist, y, a.pos[2] + f.z * dist], [a.pos[0], ty, a.pos[2]], fov); };
function b87(S, t, R) {
  const push = tw(t, 0, S.dur, 0, 1, ease.out);
  sofaCam(R, S, 3.5 - 0.25 * push, -0.12, 1.9, 1.05);
  const { h, lapP, rt, fw } = sofaPose(S, t, R);
  h.mood([[0, 'confused'], [P7b.pick - 0.05, 'surprise']], t, 0.14);
  const lhand = lapP.clone().addScaledVector(rt, 0.3); h.p.handWorldL = [lhand.x, lhand.y + 0.03, lhand.z];
  const chest = lapP.clone().addScaledVector(fw, -0.16).addScaledVector(rt, -0.16), k = tw(t, 0.02, 0.28, 0, 1, ease.outBack);
  h.p.handWorldR = [lerp(lapP.x - rt.x * 0.3, chest.x, k), lerp(0.58, 0.82, k), lerp(lapP.z - rt.z * 0.3, chest.z, k)]; h.p.gripR = 'point'; h.p.handRollR = 0;
  h.p.headRoll += 0.12 * k; h.apply();
  const head = S.stage.project(h.headWorld(0, 0.42, 0));
  ui.bubble(S, t, { text: 'me?', at: h.headWorld(-0.25, 0.2, 0.2), t0: 0.14, side: 'left', size: 74 });
  ui.cursor(S, t, { path: [[0, 1700, 80], [P7b.pick, head[0] + 250, head[1] + 60], [S.dur, head[0] + 225, head[1] + 82]], clicks: [P7b.pick + 0.18], size: 2.6 });
}
const P7c = { algo: loc('8.7', T7c)('algorithm'), forr: loc('8.7', T7c)('for you') };
function recPanel(S, t) {
  const k = ease.outBack(clamp(t / 0.3)), gl = tw(t, P7c.algo - 0.1, P7c.algo + 0.2, 0, 1), rib = pop(t, P7c.forr - 0.2, 0.35);
  S.ov.add((c) => {
    c.save(); c.translate(1100 + 900 * (1 - k), 90);
    c.shadowColor = `rgba(99,245,225,${0.35 + gl * (0.45 + 0.2 * Math.sin(t * 7))})`; c.shadowBlur = 20 + 50 * gl; rr(c, 0, 0, 730, 900, 40, '#f4f3fc'); c.shadowColor = 'transparent';
    c.strokeStyle = MINT; c.lineWidth = 10 * gl; if (gl > 0.02) { c.beginPath(); c.roundRect(0, 0, 730, 900, 40); c.stroke(); }
    c.fillStyle = '#141a33'; c.beginPath(); c.arc(70, 74, 40, 0, 7); c.fill(); drawAIFace(c, 70, 77, 52, { wink: bump(t, P7c.forr + 0.1, 0.5) });
    word(c, 'recommended for you', 420, 76, 50, '#1d1430', 560);
    const tile = (y, th, main, title, i) => {
      rr(c, 40, y, 650, th, 24, main ? '#141a33' : ['#ef6f6c', '#6f7fd9'][i % 2]);
      if (main) { drawAIFace(c, 160, y + th * 0.5, th * 0.62); word(c, 'what happens when', 465, y + th * 0.36, 42, '#fff', 400); word(c, 'AI takes over?', 465, y + th * 0.64, 42, MINT, 400); }
      else { c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(130, y + th / 2, th * 0.24, 0, 7); c.fill(); word(c, title, 440, y + th / 2, 40, '#fff', 430); }
    };
    tile(150, 260, true); tile(460, 180, false, 'a cat learns chess', 0); tile(670, 180, false, 'soup, but faster', 1);
    if (rib > 0) { c.save(); c.translate(230, 152); c.scale(rib, rib); c.rotate(-0.05); c.fillStyle = '#e8456a'; c.beginPath(); c.moveTo(-226, -42); c.lineTo(226, -42); c.lineTo(198, 0); c.lineTo(226, 42); c.lineTo(-226, 42); c.lineTo(-198, 0); c.closePath(); c.fill(); word(c, 'chosen for you', 0, 3, 48, '#fff'); c.restore(); }
    c.restore();
  });
}
function c87(S, t, R) {
  const a = R.anchors.sofaMid, push = tw(t, 0, S.dur, 0, 1, ease.inOut);
  const f = V3(Math.sin(a.yaw - 0.05), 0, Math.cos(a.yaw - 0.05)), rt = V3(f.z, 0, -f.x), d = 3.15 - 0.3 * push;
  const tgt = V3(a.pos[0], 0.95, a.pos[2]).addScaledVector(rt, 0.52), pos = tgt.clone().addScaledVector(f, d).setY(1.35);
  S.stage.cam(pos.toArray(), tgt.toArray(), 31);
  const { h, lapP, rt: hr } = sofaPose(S, t, R);
  h.mood([[0, 'confused'], [P7c.algo + 0.1, 'suspicious'], [P7c.forr + 0.25, 'awkward'], [P7c.forr + 0.75, 'deadpan']], t);
  const l = lapP.clone().addScaledVector(hr, 0.3), r = lapP.clone().addScaledVector(hr, -0.3); h.p.handWorldL = [l.x, l.y + 0.03, l.z]; h.p.handWorldR = [r.x, r.y + 0.03, r.z];
  const turn = tw(t, P7c.forr - 0.05, P7c.forr + 0.65, 0, 1, ease.inOut), panelP = a.pos.map((v, i) => v + [rt.x * 1.5, 0.75, rt.z * 1.5][i] + [f.x, 0, f.z][i] * 0.6);
  h.lookAt(panelP, 1 - turn); h.lookAt(pos.toArray(), turn);
  h.apply();
  recPanel(S, t);
}

const P7d = { big: loc('8.7', T7d)('biggest'), most: loc('8.7', T7d)('most'), watched: loc('8.7', T7d)('watched') };
const P7e = { fic: loc('8.7', T7e)('fiction'), isnt: loc('8.7', T7e)("isn't") };
function factRoom(S) {
  const R = catRoom(S, { time: 'evening' });
  R.table.visible = false;
  R.board = group({ parent: S.scene });
  R.bt = canvasTex(1024, 660, null, { dynamic: true });
  mesh(geo.rbox(1.46, 0.95, 0.05, 0.04), toon(0x2a2d45), { parent: R.board, pos: [0, 0, -0.03] });
  plane(R.board, 1.4, 0.9, R.bt.tex);
  return R;
}
function drawFact(R, k, row) {
  R.bt.redraw((c, w, h) => {
    c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2fae62'; c.fillRect(0, 0, w, 230);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(150, 115, 72, 0, 7); c.fill(); c.strokeStyle = '#2fae62'; c.lineWidth = 26; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(112, 118); c.lineTo(142, 148); if (k > 0) c.lineTo(lerp(142, 192, k), lerp(148, 84, k)); c.stroke();
    word(c, 'real today', 600, 120, 138, '#fff', 720);
    c.globalAlpha = row; word(c, 'most watching starts', w / 2, 360, 92, '#1d1430', w * 0.92); word(c, 'with a', w / 2, 465, 92, '#1d1430'); word(c, 'recommendation', w / 2, 570, 92, '#1d1430', w * 0.92);
  });
}
function factPose(S, te, R, cam) {
  // te = seconds since 8.7d
  const h = R.hero, land = tw(te, 0.15, 0.6, 0, 1, ease.outBack), fic = T7e - T7d + P7e.isnt;
  h.reset(te).idle(te, 0.5); h.p.x = -0.55; h.p.z = 0.9; h.p.yaw = 0.15;
  h.mood([[0, 'neutral'], [0.55, 'proud'], [P7d.big + 0.2, 'happy'], [P7d.most, 'thinking'], [P7d.watched + 0.1, 'deadpan'], [fic - 0.3, 'determined'], [fic + 0.75, 'smug']], te);
  const by = 1.12 + 1.6 * (1 - land) + 0.02 * Math.sin(te * 2.3), bx = 0.58;
  h.p.handWorldL = [bx - 0.73, lerp(1.5, by - 0.5, land), 1.0]; h.p.elbowL = [0.5, -1, 0];
  const pt = tw(te, fic - 0.05, fic + 0.25, 0, 1, ease.outBack);
  if (pt > 0) { h.p.handWorldR = [lerp(-0.9, -0.68, pt), lerp(0.45, 0.72, pt), lerp(1.0, 1.9, pt)]; h.p.elbowR = [-1, -0.6, 0]; h.p.gripR = 'point'; h.p.lean = 0.1 * pt; }
  if (te < 0.7) h.lookAt([bx, by, 0.95]); else if (te > P7d.most - 0.1 && te < P7d.watched + 0.1) h.lookAt([bx, by, 1.1], 0.75); else h.lookAt(cam, 0.85);
  h.apply();
  R.board.position.set(bx, by, 0.98); R.board.rotation.set(0, -0.08, -0.04 + 0.1 * wobble(te, 0.55, 8, 5));
  drawFact(R, tw(te, 0.6, 0.85, 0, 1), tw(te, 0.55, 0.9, 0, 1));
}
function d87(S, t, R) {
  const push = tw(t, 0, S.dur, 0, 1, ease.inOut), cam = [0.25, 1.35, 5.75 - 0.6 * push];
  S.stage.cam(cam, [0.15, 1.0, 0.9], 30);
  factPose(S, t, R, cam);
  const q = S.stage.project([1.25, 0.66, 0.98]);
  S.ov.label({ text: 'not made up', x: 1470, y: 940, size: 84, t, t0: P7d.most + 0.1, arrowTo: [q[0] - 40, q[1] + 20], arrowFrom: [-300, -20], bend: -0.2 });
}
function e87(S, t, R) {
  const push = tw(t, 0, S.dur, 0, 1, ease.out), cam = [-0.45 + 0.1 * push, 1.2, 5.0 - 0.45 * push];
  S.stage.cam(cam, [0.08, 1.02, 0.95], 30);
  factPose(S, t + T7e - T7d, R, cam);
  S.ov.label({ text: 'yes, you', x: 300, y: 250, size: 96, t, t0: P7e.isnt + 0.25, arrowTo: S.stage.project([-0.82, 0.82, 1.9]).slice(0, 2), arrowFrom: [-10, 80], bend: 0.25 });
  const u = ((t - P7e.isnt - 0.1) % 0.7) / 0.7;
  if (t > P7e.isnt + 0.1) { const q = S.stage.project([-0.68, 0.8, 1.95]); S.ov.add((c) => { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = MINT; c.lineWidth = 9 * (1 - u) + 2; c.beginPath(); c.arc(q[0], q[1], 30 + 80 * ease.out(u), 0, 7); c.stroke(); c.restore(); }); }
}

// ───────── 8.8 — golden hour on the roof ─────────
const A8 = { enjoy: loc('8.8', T8a)('Enjoy'), ride: loc('8.8', T8a)('ride') };
const B8 = { story: loc('8.8', T8b)('story') };
const C8 = { army: loc('8.8', T8c)('army') };
const D8 = { shows: loc('8.8', T8d)('shows'), button: loc('8.8', T8d)('button') };
const E8 = { think: loc('8.8', T8e)('think'), before: loc('8.8', T8e)('before'), you: loc('8.8', T8e)('you'), press: loc('8.8', T8e)('press'), black: loc('8.8', T8e)('it', 2, 'e') };
/** the table's two painted glasses are collapsed: here the drinks are held */
function clearTable(scene) {
  scene.traverse((m) => {
    const p = m.isMesh && m.geometry.attributes.color && m.geometry.attributes.position; if (!p) return;
    m.updateWorldMatrix(true, false); const v = V3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (v.y > 0.552 && v.y < 0.9 && Math.abs(v.z - 0.1) < 0.11 && Math.abs(v.x) < 0.25) p.setXYZ(i, 0, -30, 0); }
    p.needsUpdate = true;
  });
}
function roof(S) {
  const R = { set: city.rooftop(S, { time: 'sunset' }) }, sc = S.scene;
  clearTable(sc);
  R.seat = group({ parent: sc, pos: R.set.anchors.sitA, rot: [0, R.set.yaw.sitA, 0] });
  R.hero = add(S, cast('mango'));
  R.bot = new Bot({ parent: sc, scale: 1.05 });
  R.dog = new Dog({ parent: sc, scale: 0.72 });
  R.cat = new Cat({ parent: sc, scale: 0.95, crown: true, pos: [2.3, 0.59, -2.7] });
  R.lemA = props.lemonade({ parent: sc, scale: 1.1 }); R.lemB = props.lemonade({ parent: sc, scale: 1.1 });
  R.phone = props.phone({ parent: sc });
  R.phGlow = glow(0x9ffff0, 0.9, 0, { parent: sc });
  return R;
}
const phoneScreen = (R, on, k, t) => R.phone.redraw((c, w, h) => {
  if (on <= 0) { c.fillStyle = '#151226'; c.fillRect(0, 0, w, h); return; }
  ui.drawPhoneHome(c, w, h, { time: '7:48', button: false });
  if (k > 0.01) { c.save(); c.translate(w / 2, h - 74); c.scale(k, k); ui.drawAIButton(c, 0, 0, w * 0.9, { glow: 0.7 + 0.3 * Math.sin(t * 7) }); c.restore(); }
  if (on < 1) { c.fillStyle = `rgba(21,18,38,${1 - on})`; c.fillRect(0, 0, w, h); }
});
function roofLife(R, t, o = {}) {
  R.set.update(t + (o.tOff || 0));
  R.set.pods.forEach((p) => { p.root.position.y = -1.75; });
  const d = R.dog; d.reset(t).idle(t); d.p.x = -1.75; d.p.z = 0.45; d.p.yaw = 0.55; d.p.sit = 1; d.p.tail = 1.2; d.p.tongue = 0.7; d.express(o.dog || 'happy'); d.apply();
  const c = R.cat; c.reset(t).idle(t); c.p.x = 2.3; c.p.y = 0.59; c.p.z = -2.7; c.p.yaw = -0.35; c.p.loaf = 0; c.express('smug'); c.apply();
}
function seated(R, t) { const h = R.hero; h.reset(t).idle(t, 0.5); city.sitIn(h, R.seat); h.p.footL = [0.15, 0.04, 0.42]; h.p.footR = [-0.15, 0.04, 0.42]; return h; }
function botSeat(R, t) { const b = R.bot; b.reset(t).idle(t); b.p.x = 0.95; b.p.y = 0.2; b.p.z = -0.22; b.p.yaw = -0.45; b.p.ground = 0.35; b.p.hover = 0.5; return b; }
/** golden-hour wash over the picture */
export function golden(S, a = 1) {
  S.ov.add((c) => { c.save(); c.globalCompositeOperation = 'soft-light'; const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, `rgba(255,170,60,${0.6 * a})`); g.addColorStop(1, `rgba(110,50,170,${0.55 * a})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'multiply'; const v = c.createLinearGradient(0, H * 0.55, 0, H); v.addColorStop(0, '#ffffff'); v.addColorStop(1, '#c9a6d8'); c.fillStyle = v; c.fillRect(0, 0, W, H); c.restore(); });
}
function a88(S, t, R) {
  const k = tw(t, 0, S.dur, 0, 1, ease.inOut), clink = A8.ride, toast = tw(t, clink - 0.55, clink, 0, 1, ease.inOut) * (1 - 0.6 * tw(t, clink + 0.25, clink + 0.7, 0, 1, ease.inOut));
  S.stage.cam([0.65 - 0.55 * k, 2.05 - 0.55 * k, 5.6 - 1.4 * k], [-0.1, 0.93, -0.6], 34);
  roofLife(R, t);
  const P = [0.0, 1.0, 0.25];
  const h = seated(R, t);
  h.mood([[0, 'relieved'], [A8.enjoy, 'happy'], [clink, 'grin']], t); h.p.lean = -0.08;
  h.p.handL = [lerp(0.3, 0.42, toast), lerp(0.2, 0.36, toast), lerp(0.28, 0.36, toast)];
  if (toast > 0.25) h.p.handWorldL = [lerp(-0.45, P[0] - 0.14, toast), lerp(0.72, P[1] - 0.04, toast), lerp(0.2, P[2], toast)];
  h.p.handR = [-0.3, 0.14, 0.24]; h.lookAt([0.9, 0.9, 0.6], 0.3 + 0.5 * toast); h.apply();
  const b = botSeat(R, t);
  b.p.handWorldR = [lerp(0.45, P[0] + 0.14, toast), lerp(0.75, P[1] - 0.02, toast), lerp(0.2, P[2], toast)]; b.p.eyes = t > clink - 0.1 ? 'happy' : 'pill'; b.lookAt([-0.9, 1.0, 0.6]); b.apply();
  const l = h.handWorld('L'), r = b.handWorld('R');
  R.lemA.position.set(l.x + 0.03, l.y + 0.04, l.z + 0.04); R.lemA.rotation.z = -0.3 * toast - 0.1 * bump(t, clink, 0.2);
  R.lemB.position.set(r.x - 0.02, r.y + 0.04, r.z + 0.03); R.lemB.rotation.z = 0.3 * toast + 0.1 * bump(t, clink, 0.2);
  R.phone.root.position.set(0.02, 0.56, 0.16); R.phone.root.rotation.set(-PI / 2, 0, 0.3); phoneScreen(R, 0, 0, t);
  golden(S, 1);
  const q = S.stage.project(P); const u = (t - clink) / 0.5;
  if (u > 0 && u < 1) S.ov.add((c) => { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = '#fff6c0'; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.3, r0 = 30 + 80 * ease.out(u); c.beginPath(); c.moveTo(q[0] + Math.cos(a) * r0, q[1] - 30 + Math.sin(a) * r0); c.lineTo(q[0] + Math.cos(a) * (r0 + 34), q[1] - 30 + Math.sin(a) * (r0 + 34)); c.stroke(); } c.restore(); });
}
const PHONE_T = [-0.14, 0.72, 0.2];
function b88(S, t, R) {
  const push = tw(t, 0, S.dur, 0, 1, ease.inOut), wake = tw(t, B8.story - 0.05, B8.story + 0.25, 0, 1);
  S.stage.cam([0.25 - 0.1 * push, 1.55, 3.55 - 0.45 * push], [-0.55, 0.88, 0], 30);
  roofLife(R, t, { tOff: T8b - T8a });
  const h = seated(R, t);
  h.mood([[0, 'proud'], [0.65, 'neutral'], [B8.story, 'surprise'], [B8.story + 0.6, 'thinking']], t);
  h.p.handL = [0.3, 0.16, 0.26]; h.p.handR = [-0.3, 0.16, 0.26];
  const g = tw(t, 0.7, 1.05, 0, 1, ease.inOut); h.lookAt([0.6, 1.3, 2.5], 0.6 * (1 - g)); h.lookAt(PHONE_T, g); h.apply();
  botSeat(R, t).apply(); R.bot.root.visible = true;
  R.phone.root.position.set(PHONE_T[0], PHONE_T[1], PHONE_T[2]); R.phone.root.rotation.set(-0.4, 0.15, 0.05); R.phone.root.scale.setScalar(1.15);
  phoneScreen(R, wake, 0, t);
  R.phGlow.position.set(PHONE_T[0], PHONE_T[1], PHONE_T[2] + 0.05); R.phGlow.material.opacity = 0.4 * wake + 0.2 * bump(t, B8.story, 0.5);
  R.lemA.position.set(0.22, 0.66, 0.02); R.lemB.position.set(0.22, 0.66, 0.24); R.lemA.rotation.z = R.lemB.rotation.z = 0;
  golden(S, 0.9);
}

// ── the clouds that look, for a heartbeat, like an army
const BOT_PUFFS = [[0, 3.5, 1.25], [-0.55, 3.6, 0.85], [0.55, 3.6, 0.85], [0, 5.0, 0.38], [-0.75, 1.7, 1.15], [0.75, 1.7, 1.15], [0, 1.0, 1.2], [-2.05, 2.0, 0.65], [2.05, 2.0, 0.65], [-2.45, 0.85, 0.6], [2.45, 0.85, 0.6], [-0.75, -0.5, 0.7], [0.75, -0.5, 0.7], [-0.85, -1.6, 0.75], [0.85, -1.6, 0.75]];
const SQUAD = [[-17, 8.0, -46, 1.15], [-8.6, 8.7, -42, 1.3], [0.4, 9.2, -38, 1.45], [9.6, 8.7, -42, 1.3], [18.5, 8.0, -46, 1.15]];
const BOXY = [0, 1, 2, 4, 5, 6, 11, 12, 13, 14];
function sky(S) {
  const R = roof(S);
  R.set.clouds.root.visible = false;
  R.army = SQUAD.map(([x, y, z, s], j) => {
    const g = group({ parent: S.scene, pos: [x, y, z], scale: s });
    const mat = toon(0x8a4a86, { shade: 0.3, rim: 0.6, emissive: 0x140a18 });
    const puffs = BOT_PUFFS.map((_, i) => mesh(geo.sphere(1, 18, 12), mat, { parent: g, cast: false }));
    const boxes = BOXY.map(() => mesh(geo.rbox(2, 2, 2, 0.4), mat, { parent: g, cast: false }));
    const eyes = [-0.52, 0.52].map((ex) => glow(0xffd23a, 1.7, 0, { parent: g, pos: [ex, 3.6, 2.0] }));
    return { g, puffs, boxes, mat, eyes, x, y };
  });
  R.far = [[-22, 14, -55], [13, 15, -52], [25, 9, -58]].map(([x, y, z], j) => { const g = group({ parent: S.scene, pos: [x, y, z] }); const m = toon(0xffb09a, { shade: 0.25, rim: 0, emissive: 0x302020 }); [-2.4, -1, 0.5, 2].forEach((dx, i) => mesh(geo.sphere(1, 16, 10), m, { parent: g, pos: [dx, (i % 2) * 0.5, 0], scale: [1.8, 1.2 + (i % 2) * 0.6, 1.2], cast: false })); return g; });
  return R;
}
function c88(S, t, R) {
  const push = tw(t, 0, S.dur, 0, 1, ease.inOut), m = tw(t, C8.army + 0.02, C8.army + 0.62, 0, 1, ease.inOut);
  S.stage.cam([0.1, 1.35, 5.4 - 0.4 * push], [0, 4.7, -10], 42);
  roofLife(R, t, { tOff: T8c - T8a, dog: 'confused' });
  const h = seated(R, t); h.express('neutral'); h.apply(); const b = botSeat(R, t); b.apply();
  R.lemA.position.set(0.22, 0.66, 0.02); R.lemB.position.set(0.22, 0.66, 0.24); R.phone.root.position.set(PHONE_T[0], 0.56, 0.16); R.phone.root.rotation.set(-PI / 2, 0, 0.3); phoneScreen(R, 0, 0, t);
  R.army.forEach((a, j) => {
    const step = Math.abs(Math.sin(t * 6.5 + (j % 2) * PI / 2)) * (1 - m);
    a.g.position.set(a.x - 0.9 * t * (1 - m) + (j - 2) * 1.1 * m + 0.5 * m * t, a.y + 0.55 * step + [1.4, -0.4, 2.6, -0.2, 1.0][j] * m, a.g.position.z);
    a.puffs.forEach((p, i) => {
      const [x, y, r] = BOT_PUFFS[i], legS = i >= 11 ? (x < 0 ? 1 : -1) * Math.sin(t * 6.5 + j) * 0.3 * (1 - m) : 0;
      const col = i % 5, fx = (i - 7) * 0.42 + 0.3 * hash(i + j * 7), fy = 1.5 + (col === 0 ? 0.55 : col === 2 ? 0.3 : -0.1) * (1 - Math.abs(i - 7) / 9), fr = 1.35 - Math.abs(i - 7) * 0.09;
      p.position.set(lerp(x + legS, fx, m), lerp(y, fy, m), lerp(0, (hash(i) - 0.5), m));
      const b = BOXY.indexOf(i), ball = b < 0 ? 1 : ease.inOut(clamp(m * 1.6));
      p.scale.set(lerp(r, fr, m) * ball + 0.001, lerp(r, fr * 0.72, m) * ball + 0.001, lerp(r, fr * 0.8, m) * ball + 0.001);
      if (b >= 0) { const q = a.boxes[b]; q.position.copy(p.position); q.scale.setScalar(r * 0.92 * (1 - ball) + 0.001); if (i === 0) q.scale.x *= 1.2; q.visible = ball < 0.99; }
    });
    a.mat.color.set(mixHex(0x7a3f7c, 0xffb6a0, m)); a.mat.emissive.set(mixHex(0x100814, 0x302020, m));
    a.eyes.forEach((e) => { e.material.opacity = 0.95 * tw(t, 0.25, 0.6, 0, 1) * (1 - clamp(m * 3)); });
  });
  R.far.forEach((g, i) => { g.position.x += 0; g.position.y = [14, 15, 9][i] + 0.15 * Math.sin(t + i); });
  golden(S, 0.8);
}
const mixHex = (a, b, k) => (Math.round(lerp(a >> 16, b >> 16, k)) << 16) | (Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, k)) << 8) | Math.round(lerp(a & 255, b & 255, k));

/** the held phone for 8.8d/e: screen toward the lens */
function holdPhone(R, pos, cam, scale) { R.phone.root.position.set(...pos); R.phone.root.scale.setScalar(scale); R.phone.root.lookAt(...cam); R.phone.root.rotateZ(-0.05); }
function d88(S, t, R) {
  const push = tw(t, 0, S.dur, 0, 1, ease.inOut), tb = D8.button - 0.06;
  const pos = [-0.08, 0.89, 0.66], cam = [0.32 - 0.12 * push, 1.34 - 0.06 * push, 3.2 - 0.45 * push];
  S.stage.cam(cam, [-0.44, 0.82, 0.2], 30);
  roofLife(R, t, { tOff: T8d - T8a, dog: 'confused' });
  const h = seated(R, t);
  h.mood([[0, 'thinking'], [tb + 0.08, 'surprise'], [tb + 0.6, 'suspicious']], t);
  h.p.handWorldL = [pos[0] - 0.16, pos[1] - 0.17, pos[2] - 0.08]; h.p.handR = [-0.3, 0.14, 0.24];
  h.lookAt(pos); h.p.lookY = -0.7; h.apply();
  botSeat(R, t).apply();
  holdPhone(R, [pos[0], pos[1] + 0.02 * bump(t, tb, 0.3), pos[2] + 0.04], cam, 1.6);
  phoneScreen(R, 1, pop(t, tb, 0.34), t);
  R.phGlow.position.set(pos[0], pos[1] - 0.12, pos[2] + 0.1); R.phGlow.material.opacity = 0.1 + 0.4 * bump(t, tb, 0.7);
  R.lemA.position.set(0.22, 0.66, 0.02); R.lemB.position.set(0.22, 0.66, 0.24);
  golden(S, 0.9);
  ui.aiButton(S, t, { x: 960, y: 985, w: 640, t0: tb + 0.04 });
}
function e88(S, t, R) {
  if (t >= E8.black) { S.stage.cam([0, 1.2, 4], [0, 1, 0], 30); S.ov.fade = 1; return; }
  const push = tw(t, 0, E8.black, 0, 1, ease.inOut), turn = tw(t, E8.before - 0.12, E8.before + 0.33, 0, 1, ease.inOut), sly = tw(t, E8.you - 0.05, E8.you + 0.2, 0, 1, ease.outBack);
  const pos = [-0.48, 0.66, 0.52], cam = [-0.6 + 0.02 * push, 1.1, 3.4 - 0.7 * push];
  S.stage.cam(cam, [-0.76, 0.875, 0], 28);
  roofLife(R, t, { tOff: T8e - T8a });
  botSeat(R, t).apply();
  const h = seated(R, t);
  h.p.handWorldL = [pos[0] + 0.1, pos[1] - 0.15, pos[2] - 0.04];
  // the finger comes closer… and stops
  const near = tw(t, 0.05, E8.think + 0.35, 0, 1, ease.out), hov = 0.008 * Math.sin(t * 9) * (1 - turn);
  h.p.handWorldR = [pos[0] - lerp(0.34, 0.14, near), pos[1] + lerp(0.14, 0.01, near) + hov, pos[2] + lerp(0.14, 0.1, near)]; h.p.gripR = 'point'; h.p.elbowR = [-1, -0.7, 0];
  h.mood([[0, 'thinking'], [E8.think + 0.1, 'suspicious'], [E8.before - 0.05, 'neutral'], [E8.you - 0.05, 'pleased']], t, 0.22);
  h.lookAt(pos, 1 - turn); h.lookAt(cam, turn);
  if (turn < 0.5) h.p.lookY = -0.7;
  h.p.lookX *= 1 - turn; h.p.lookY *= 1 - turn; h.p.headRoll += -0.07 * sly;
  h.p.browY_L += 0.125 * sly; h.p.browY_R -= 0.032 * sly; h.p.browRot_L -= 0.2 * sly; h.p.browRot_R += 0.08 * sly; h.p.smile = lerp(h.p.smile, 0.75, sly); h.p.lidU_R += 0.08 * sly; h.p.mwidth = lerp(h.p.mwidth, 0.82, sly);
  if (turn > 0.5) h.p.blink = 0;
  h.apply();
  holdPhone(R, pos, cam, 1.12);
  phoneScreen(R, 1, 1, t);
  R.phGlow.position.set(pos[0], pos[1] - 0.1, pos[2] + 0.08); R.phGlow.material.opacity = 0.22 + 0.08 * Math.sin(t * 4);
  R.lemA.position.set(0.22, 0.66, 0.02); R.lemB.position.set(0.22, 0.66, 0.24);
  golden(S, 0.9);
  ui.aiButton(S, t, { x: 960, y: 990, w: 560, t0: -1 });
}
const f88 = (S, t) => {
  S.stage.cam([0, 1, 5], [0, 1, 0], 30);
  ui.endCard(S, t, { t0: 0.05, headline: 'installing the future… 100%' });
  if (t < 0.05) S.ov.fade = 1;
  if (S.T >= END_T - 0.07 || t >= S.dur - 0.07) S.ov.fade = 1;
};
const blank = (S) => { S.stage.look({ skyTop: 0x000000, skyBottom: 0x000000, horizon: 0x000000 }); return {}; };

const D = (visual, acting, camera, env, audio, transition) => ({ visual, acting, camera, env, audio, transition });
const shot = (id, start, build, update, sfx, doc) => ({ id, start, build, update, sfx, doc });
export const shots = [
  shot('8.5a', T5a, sunriseBed, a85, [[0, 'birds', { dur: 3.7, gain: -7 }], [0.2, 'harp', { gain: -8 }], [0.45, 'rustle'], [A.best, 'pop'], [A.best + 0.1, 'sparkle', { gain: -6 }]],
    D('Sunrise pours into Mango’s bedroom and he sits up in bed as the tag “best news” pops in.', 'Sleepy, then surprised, hopeful and finally a two-armed cheer.', 'Three-quarter view from the foot of the bed with a slow push-in.', 'The bedroom of the opening, flooded with golden light and sun rays.', 'Birdsong, a harp swell, a pop and sparkle on the tag.', 'Hard cut to a blood-red movie sky.')),
  shot('8.5b', T5b, movie, b85, [[0, 'impact', { gain: -5 }], [Bm.take, 'swish'], [Bm.take + 0.05, 'pat'], [Bm.take + 0.9, 'thud'], [Bm.take + 1.45, 'thud', { gain: -3 }], [Bm.take + 2.0, 'thud', { gain: -6 }], [Bm.not + 0.1, 'sad_trombone', { gain: -12 }]],
    D('Letterboxed “hypothetically”: a towering red-eyed robot plucks a little globe from Mango’s hands and stomps off with it.', 'Happy, worried, shocked, sad, then a helpless shrug.', 'Low wide two-shot with a slow push-in.', 'Red sky and a burning city silhouette.', 'Boom, a swipe, heavy footfalls and a small sad trombone.', 'Hard cut to the sunny kitchen.')),
  shot('8.5c', T5c, handover, c85, [[0, 'whoosh', { gain: -6 }], [Cc.hand, 'swish', { gain: -7 }], [Cc.still + 0.06, 'pop', { pan: -0.3 }], [Cc.still + 0.15, 'chime'], [Cc.still + 0.7, 'bot_happy', { gain: -8 }]],
    D('Mango holds the little globe toward the helper Bot’s open hands, then draws it back to his chest; label “still yours”.', 'Hopeful, then warmly pleased; the Bot nods with happy eyes.', 'Medium two-shot, gentle push-in.', 'The bright kitchen with the padlocked fridge.', 'Soft swish, pop, chime and a happy chirp.', 'Cut to a table with three boxes.')),
  shot('8.5d', T5d, sorting, d85, [...TOSS.map((x, i) => [x, 'swish', { pitch: 2 * i, gain: -5 }]), ...TOSS.map((x, i) => [x + 0.38, 'pop', { pitch: 3 * i, pan: -0.4 }]), [TOSS[2] + 0.5, 'bot_happy', { gain: -8, pan: -0.4 }]],
    D('Three boxes read “give away”, “keep” and “check twice”; Mango tosses the taxes, the gym cancellation and a spam email to the Bot, who juggles them.', 'Thinking, grinning with each toss, then amazed; the Bot sways happily.', 'Framed on the give-away box and the Bot, slow push-in.', 'The same kitchen.', 'Three swishes and pops and a delighted chirp.', 'Cut across to the keep box.')),
  shot('8.5e', T5e, sorting, e85, [[0.24, 'thud', { gain: -6 }], [0.32, 'clunk', { gain: -10 }], [0.42, 'pat'], [0.5, 'pat', { pitch: 3 }], [0.58, 'bark'], [0.6, 'boing', { gain: -8 }]],
    D('The cello, the charred lasagna, the chess board and Pip’s soup drop into “keep” – and Biscuit jumps in by himself.', 'Mango goes from pleased to surprised to laughing, hands to cheeks.', 'Closer on the middle box.', 'The same table; the Bot keeps juggling at the edge.', 'Quick thuds, a bark and a boing.', 'Cut closer on the third box.')),
  shot('8.5f', T5f, checking, f85, [[0.1, 'paper', { gain: -5 }], [Ff.twice, 'scribble'], [Ff.open - 0.05, 'chain'], [Ff.open, 'door_open'], [Ff.open + 0.14, 'cork'], [Ff.open + 0.4, 'sparkle', { gain: -5 }], [Ff.open + 0.62, 'success', { gain: -5 }]],
    D('In reading glasses Mango studies the endless terms with a magnifier and strikes out “…including the fridge”: the padlock drops, the fridge swings open and a donut with sprinkles flies out; he shakes the Bot’s hand. Label: “read it this time”.', 'Suspicious, determined, amazed, then a big grin.', 'Close on the small print, then pulls wide to the fridge.', 'Kitchen; the “how it works” hatch and padlock sit in the third box, the scroll runs across the floor.', 'Paper, marker stroke, chain, door, cork pop and a success jingle.', 'Cut to the living room.')),
  shot('8.6a', T6a, chores, a86, [[0, 'hum', { dur: E6.runs, gain: -5 }], [0.2, 'footstep', { n: 4, gain: -6 }], [E6.runs + 0.05, 'pop'], [E6.runs + 0.75, 'pat', { gain: -5 }]],
    D('Mango vacuums with a full laundry basket balanced on his head while the cat lounges; label “runs the house”.', 'Determined, exhausted and sweating, then a long look toward the sofa.', 'Medium-wide, slow drift.', 'Sunny living room.', 'Vacuum hum, shuffling steps, a sock flopping off.', 'The camera pans to the sofa.')),
  shot('8.6b', T6b, chores, b86, [[0, 'swish', { gain: -6 }], [0.35, 'pop'], [0.5, 'meow', { gain: -5 }]],
    D('The camera finds Duchess on the sofa arm; lower third “duchess · management”.', 'Eyes half closed, utterly unbothered.', 'A pan that settles into a close-up.', 'The living-room sofa.', 'Swish, pop and one lazy meow.', 'Cut back in time.')),
  shot('8.6c', T6c, hut, c86, [[0, 'whoosh', { gain: -6 }], [0, 'fire', { dur: 2, gain: -9 }], [0.25, 'pop'], [1.22, 'pat'], [1.4, 'meow', { gain: -8, pitch: -2 }]],
    D('In an ancient hut a cat strolls in uninvited and settles on the best cushion; tag “about 10,000 years ago”.', 'Caveman Mango goes from cheerful to puzzled, shocked and deadpan.', 'Wide, slow push-in.', 'Wooden stakes, thatch, a fire and a mammoth drawing.', 'Crackling fire, a soft landing and a meow.', 'Cut to a chart.')),
  shot('8.6d', T6d, mugTable, d86, [[0.02, 'pop'], [0.3, 'blip'], [D6.swipe + 0.08, 'scrape', { pan: 0.2 }], [D6.crash, 'clink', { gain: 4 }], [D6.crash + 0.02, 'crunch'], [D6.crash + 0.05, 'music_stop', { dur: 0.7 }]],
    D('A chart “cat contributions” holds one single entry, “knocked a cup off a table (× 4 billion)”, while Duchess pushes a mug off a table and it smashes.', 'She never breaks eye contact with the lens.', 'Flat frontal framing, slow push-in.', 'Living room.', 'Ceramic scrape, smash, a beat of silence.', 'Cut to dinner service.')),
  shot('8.6e', T6e, court, e86, [[0, 'music_duck', { dur: 0.5 }], [E6e.din - 0.1, 'clink'], [E6e.din, 'ding'], [E6e.din + 0.1, 'sparkle', { gain: -6 }], [E6e.din + 0.4, 'pop'], [E6e.din + 0.6, 'swish', { gain: -9 }]],
    D('Crowned Duchess sits on a throne cushion; Mango in a waiter’s waistcoat lifts a silver cloche to reveal a fancy fish while the Bot fans her with a palm leaf. Label: “management”.', 'Mango is proud, then hopeful, then deadpan; Duchess gives a slow blink.', 'Symmetrical medium-wide, slow push-in.', 'Living room turned royal court.', 'Cloche clink, ding, sparkle.', 'The picture itself starts to shrink.')),
  shot('8.7a', T7a, court, a87, [[P7.thing - 0.5, 'whoosh'], [P7.video - 0.35, 'click'], [P7.video - 0.3, 'pop']],
    D('The camera pulls out of the cat scene into the player window of a generic video site titled “what happens when AI takes over the world?”, its progress bar nearly full; label “this one”.', 'The scene keeps playing inside the player.', 'A continuous zoom out.', 'An invented, unbranded video page.', 'Whoosh, a click and a pop.', 'Cut to the viewer on the sofa.')),
  shot('8.7b', T7b, sofaLap, b87, [[0.14, 'bubble_pop'], [P7b.pick + 0.18, 'click', { gain: 3 }]],
    D('Mango sits on the sofa with a laptop as a huge cursor swoops in over him; he points at himself: “me?”', 'Puzzled, then startled.', 'Front three-quarter medium shot.', 'Evening living room.', 'Bubble pop and a loud click.', 'Cut to the recommendations.')),
  shot('8.7c', T7c, sofaLap, c87, [[0, 'swish', { gain: -5 }], [P7c.algo, 'chime'], [P7c.forr - 0.2, 'pop', { pitch: 3 }], [P7c.forr + 0.1, 'bot_talk', { gain: -6 }]],
    D('A glowing “recommended for you” panel with a winking smiley ties a “chosen for you” ribbon on this very video.', 'Mango goes suspicious and awkward, then slowly turns a deadpan look to us.', 'Mango on the left third, the panel on the right.', 'Evening living room.', 'Chime, pop and a robot chirp.', 'Cut to the fact card.')),
  shot('8.7d', T7d, factRoom, d87, [[0.15, 'whoosh', { gain: -5 }], [0.55, 'thud', { gain: -4 }], [0.65, 'ding'], [P7d.most + 0.1, 'pop']],
    D('A big card lands in Mango’s hand: “real today ✓ – most watching starts with a recommendation”. Label: “not made up”.', 'He holds it up proudly, reads it, then levels a deadpan look at us.', 'Medium-wide, slow push-in.', 'Evening living room.', 'Whoosh, thud, ding and pop.', 'Cut closer.')),
  shot('8.7e', T7e, factRoom, e87, [[P7e.isnt, 'swish'], [P7e.isnt + 0.25, 'pop']],
    D('Still holding the card, Mango points straight at the viewer. Label: “yes, you”.', 'Determined, ending in a knowing smirk.', 'Closer, pushing in.', 'Evening living room.', 'Swish and pop.', 'Cut to the rooftop at golden hour.')),
  shot('8.8a', T8a, roof, a88, [[0, 'wind', { dur: 2.7, gain: -16 }], [0.1, 'birds', { dur: 2.6, gain: -12 }], [A8.ride, 'clink', { gain: 3 }], [A8.ride + 0.08, 'sparkle', { gain: -8 }], [A8.ride + 0.3, 'slurp', { gain: -10 }]],
    D('Golden hour on a rooftop: Mango and the Bot clink lemonades in deck chairs, Biscuit at his side, Duchess on the wall, pods gliding past the glowing city.', 'Relief turns into a wide grin; the Bot’s eyes smile.', 'A slow, sweeping crane-in from high wide to two-shot.', 'Sunset sky, string lights and the city.', 'Soft wind, birds, a bright clink and a sparkle.', 'Cut closer on Mango.')),
  shot('8.8b', T8b, roof, b88, [[B8.story, 'notify', { gain: -4 }]],
    D('Mango glances at the phone on the little table as its screen wakes.', 'Contented eyes open, drop to the phone, widen, grow thoughtful.', 'Medium shot, slow push-in.', 'Rooftop at sunset.', 'One soft notification.', 'Cut to the sky.')),
  shot('8.8c', T8c, sky, c88, [[0.1, 'timpani', { gain: -5 }], [0.55, 'thud', { gain: -8, pitch: -5 }], [1.05, 'thud', { gain: -8, pitch: -5 }], [C8.army + 0.05, 'wind', { dur: 1, gain: -8 }], [C8.army + 0.4, 'harp', { gain: -10 }]],
    D('For a heartbeat the sunset clouds are a marching robot army with glowing eyes – then they drift apart into ordinary fluffy clouds.', 'The cloud robots stomp in step and dissolve.', 'Tilted up over the rooftop, slow push-in.', 'Huge warm sky.', 'A drum and distant stomps, then a gust and a harp.', 'Cut to the phone.')),
  shot('8.8d', T8d, roof, d88, [[D8.button - 0.06, 'button', { gain: 3 }], [D8.button + 0.04, 'whoosh', { gain: -8 }]],
    D('The mint pill button “let AI handle it?” springs up on the phone in his hands and also along the bottom of the whole frame, pulsing softly.', 'Thoughtful, surprised, then suspicious.', 'Over the phone, pushing in.', 'Rooftop at sunset.', 'The signature button bloop.', 'Cut to his face.')),
  shot('8.8e', T8e, roof, e88, [[0.1, 'heartbeat', { n: 2, gain: -10 }], [E8.before, 'music_duck', { dur: 1.4 }], [E8.you, 'ding', { gain: -12, pitch: -5 }], [E8.black, 'music_stop', { dur: T8f - T8e - E8.black }]],
    D('His finger hovers over the button; he stops, turns and looks straight into the lens. The screen cuts to black before we learn what he does.', 'Hesitation, then a small knowing smile and one raised eyebrow.', 'Close, very slow push-in.', 'Rooftop glow, the button still pulsing below.', 'Heartbeat, a tiny ding, then silence.', 'Hard cut to black on the last word.')),
  { ...shot('8.8f', T8f, blank, f88, [[1.65, 'tick'], [2.65, 'tick'], [2.75, 'swish', { gain: -8 }], [3.65, 'tick'], [3.7, 'ding', { gain: -6 }]],
    D('After a breath of black, the end card: “installing the future… 100%”, an “up next: chosen for you” tile counting 3-2-1, a cancel button dodging the cursor and “this was a thought experiment. the button is real.”', 'The smiley winks on “1”.', 'Flat full-frame card.', 'Navy screen with a faint moving grid.', 'Countdown ticks and a ding on the wink.', 'Cuts to black on the final frame.')), end: END_T },
];
export const END = END_T;
