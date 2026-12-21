// SECTION 3 (second half) · beats 3.6 – 3.10 · doctor, business, school, routine → reality check
import { THREE, mesh, geo, toon, group, canvasTex, glow, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1 } from '../engine/core.js';
import { at, bs, section } from '../engine/timeline.js';
import { cast } from '../engine/cast.js';
import { Bot, Drone, drawFace } from '../engine/bot.js';
import { drawAIFace, FONT } from '../engine/overlay.js';
import * as ui from '../engine/ui.js';
import * as city from '../engine/city.js';
import * as N from '../engine/nature.js';
import * as P from '../engine/props.js';
import * as rooms from '../engine/rooms.js';
import { cyc, spotlight } from '../engine/stages.js';

const START = bs('3.6') - 0.3, END_T = section(4).sting.start;
const PI = Math.PI, MINT = '#63f5e1', NAVY = '#141a33';

// ───────── helpers ─────────
/** flat canvas card (world text), faces +Z */
function card(parent, w, h, draw, o = {}) {
  const res = o.res ?? 512, ct = canvasTex(res, Math.round(res * h / w), draw, o.dynamic ? { dynamic: true } : {});
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: ct.tex, flat: o.flat ?? 0.85, rim: 0, transparent: true }), { parent, pos: o.pos, rot: o.rot, cast: false });
  m.userData.ct = ct; return m;
}
function words(c, lines, x, y, size, color, lh = 1.15) {
  c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color;
  lines.forEach((s, i) => c.fillText(s, x, y + (i - (lines.length - 1) / 2) * size * lh));
}
function rbg(c, w, h, fill, r = 0.1, line) {
  c.clearRect(0, 0, w, h); c.fillStyle = fill; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, Math.min(w, h) * r); c.fill();
  if (line) { c.strokeStyle = line; c.lineWidth = Math.min(w, h) * 0.04; c.stroke(); }
}
const add = (S, ...hs) => hs.forEach((h) => S.scene.add(h.root));
const proj = (S, v) => S.stage.project(v);

// ═════════ 3.6 · the doctor ═════════
const T36a = START, T36b = at('3.6', 'But') - 0.14, T36c = at('3.6', "She's") - 0.12, T37a = at('3.7', 'Meanwhile') - 0.18;
const A6 = { door: 0.15, arrive: 1.75, hi: at('3.6', 'doctor') - T36a, sees: at('3.6', 'sees') - T36a };
const B6 = { ding: at('3.6', 'diagnosis') - T36b, holo: at('3.6', 'arrived') - T36b, label: at('3.6', 'before') - T36b };
const C6 = { pat: 0.25, tilt: at('3.6', 'mostly') - T36c, say: at('3.6', 'say') - T36c, stick: at('3.6', 'nicely') - T36c };
const STOOL = [-0.55, 0, 0.35];

function blanket(h) {
  const m = toon(0x7fc4f2, { side: THREE.DoubleSide }), g = group({});
  mesh(new THREE.CylinderGeometry(0.23, 0.42, 0.5, 24, 1, true, 0.75, PI * 2 - 1.5), m, { parent: g, pos: [0, 0.14, -0.01] });
  mesh(new THREE.TorusGeometry(0.23, 0.055, 8, 24, PI * 2 - 1.5), m, { parent: g, pos: [0, 0.38, -0.01], rot: [PI / 2, 0, 0.75 + PI / 2] });
  h.attach(g, 'body', {});
}
function doctorSet(S) {
  const R = { set: rooms.doctorOffice(S), doc: cast('doctor'), mango: cast('mango') };
  add(S, R.doc, R.mango);
  const nose = group({}); mesh(geo.sphere(0.075, 18, 14), toon(0xf0353f, { spec: 0.6, shin: 30 }), { parent: nose }); R.mango.attach(nose, 'head', { pos: [0, -0.06, 0.385] });
  blanket(R.mango);
  R.set.stool.position.set(STOOL[0], 0, STOOL[2]);
  R.stool2 = rooms.stool({ parent: S.scene, pos: [-1.6, 0, 0.3], color: 0xe58aa0 });
  // printer + the print-out that is already waiting
  R.printer = group({ parent: S.scene, pos: [0.5, 0.66, -0.3] });
  mesh(geo.rbox(0.5, 0.14, 0.28, 0.04), toon(0x3d4a6a), { parent: R.printer, pos: [0, 0.07, 0] });
  mesh(geo.sphere(0.022), toon(0x63f5e1, { flat: 1 }), { parent: R.printer, pos: [0.18, 0.09, 0.145] });
  R.sheet = group({ parent: S.scene, pos: [0.55, 0.8, -0.16] });
  card(R.sheet, 1.2, 0.74, (c, w, h) => {
    rbg(c, w, h, '#fffdf6', 0.05, '#3d4a6a'); words(c, ['diagnosis:'], w / 2, h * 0.19, h * 0.14, '#7a6f88');
    words(c, ["you'll be fine."], w / 2, h * 0.49, h * 0.21, '#1d1420'); words(c, ['(drink water)'], w / 2, h * 0.8, h * 0.15, '#2f7fd8');
  }, { res: 768, pos: [0, 0.37, 0] });
  R.sheet.visible = false; R.set.doorScreen.g.visible = false;
  R.holo = ui.holo(S, { w: 1.15, h: 0.42, res: 640, pos: [2.35, 2.1, -1.55], draw: (c, w, h) => { c.fillStyle = NAVY; c.fillRect(0, 0, w, h); words(c, ['scanned ✓ 0.2 s'], w / 2, h / 2, h * 0.34, MINT); } });
  R.holo.setPop(0);
  return R;
}
const monitorFace = (R, t, ding = 0) => R.set.monitor.face(t, { size: 0.75, glow: 0.2 + 0.8 * ding });

const s36 = [
  { id: '3.6a', start: T36a, build: doctorSet,
    update(S, t, R) {
      const { set, doc: d, mango: h } = R, push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.35, 1.5, 5.6 - 0.5 * push], [0.15, 0.92, 0], 30);
      set.door.setOpen(tw(t, 0, 0.4, 0, 1, ease.outBack) * (1 - tw(t, 1.2, 1.6, 0, 1)));
      monitorFace(R, t);
      h.reset(t).idle(t, 0.6);
      if (t < 0.85) h.walkBetween(t, 0.05, 0.85, [2.65, -1.35], [1.9, 0.4], { cycles: 1.5, ease: ease.linear });
      else { h.walkBetween(t, 0.85, A6.arrive, [1.9, 0.4], [-0.15, 0.45], { cycles: 2, ease: ease.out }); h.p.yaw = lerp(h.p.yaw, -0.4, tw(t, A6.arrive - 0.35, A6.arrive, 0, 1)); }
      h.gesture('hugSelf'); h.mood([[0, 'exhausted'], [A6.hi + 0.4, 'sad'], [A6.sees, 'worried'], [A6.sees + 0.6, 'happy']], t);
      h.p.headYaw += 0.4;
      h.p.headRoll += 0.08; h.p.headPitch += 0.08;
      const sn = bump(t, 1.95, 0.45); h.p.squash += 0.1 * sn; h.p.headPitch += 0.3 * sn; h.apply();
      d.reset(t).idle(t); d.p.x = -1.55; d.p.z = 0.3; d.p.yaw = 0.75;
      d.lookAt([h.p.x, 0.95, h.p.z]); d.mood([[0, 'pleased'], [A6.hi, 'grin'], [A6.sees, 'happy']], t);
      d.pose([[0, 'rest'], [A6.hi - 0.15, 'wave'], [A6.sees + 0.15, 'offer']], t, 0.25);
      if (t > A6.hi - 0.1 && t < A6.sees) d.p.handR[0] += 0.07 * Math.sin((t - A6.hi) * 13);
      d.talkAuto(t, t > A6.sees && t < A6.sees + 0.7 ? 1 : 0); d.apply();
    },
    sfx: [[0.02, 'door_open'], [0.3, 'footstep', { n: 3 }], [1.0, 'footstep', { n: 2 }], [A6.hi, 'pop', { gain: -6 }], [1.98, 'squeak', { pitch: 5 }], [2.1, 'rustle', { gain: -6 }]],
    doc: { visual: 'A mint-and-pink doctor’s office. Mango shuffles in with a red nose, wrapped in a pale blue blanket; the doctor greets him with a warm wave.', acting: 'Mango droops and sniffs; the doctor beams and offers him the stool, he looks relieved.',
      camera: 'Wide two-shot, slow push-in.', env: 'Posters, desk with smiley monitor, exam bed, open door with daylight.', audio: 'Door, soft footsteps, a sniff; warm, sunny music.', transition: 'Hard cut on “But”.' } },
  { id: '3.6b', start: T36b, build: doctorSet,
    update(S, t, R) {
      const { set, doc: d, mango: h } = R, push = tw(t, 0, S.dur, 0, 1, ease.out), fz = B6.ding + 0.08;
      S.stage.cam([0.45, 1.42, 5.7 - 0.45 * push], [0.45, 1.13, -0.3], 30);
      monitorFace(R, t, bump(t, B6.ding, 0.7));
      const out = tw(t, B6.ding + 0.08, B6.ding + 0.6, 0, 1, ease.out);
      R.sheet.visible = t > B6.ding + 0.06; R.sheet.scale.set(1, Math.max(0.01, out), 1); R.sheet.rotation.z = 0.04 * wobble(t, B6.ding + 0.6, 6, 6);
      R.printer.position.y = 0.66 + 0.03 * Math.abs(Math.sin(t * 40)) * (t > B6.ding && t < B6.ding + 0.6 ? 1 : 0);
      R.holo.setPop(pop(t, B6.holo, 0.3));
      // Mango: lowering himself … frozen
      const tm = Math.min(t, fz), k = tw(tm, 0, fz, 0, 1, ease.inOut);
      h.reset(tm).idle(tm, 0.4); h.p.x = lerp(-0.25, STOOL[0], k); h.p.z = 0.42; h.p.yaw = -0.35;
      h.p.y = -0.02 + 0.33 * k; h.p.footL = [0.16, -0.3 * k, 0.24 * k]; h.p.footR = [-0.16, -0.3 * k, 0.24 * k]; h.p.lean = 0.22 * k;
      h.gesture('balance'); h.mood([[0, 'relieved'], [fz, 'surprise']], t, 0.12);
      h.p.lookX = kf(t, [[0, 0], [fz, 0], [fz + 0.15, 0.9], [B6.holo + 0.05, 0.9], [B6.holo + 0.2, 1], [B6.label + 0.5, 0.2]]);
      h.p.lookY = kf(t, [[0, -0.2], [fz, -0.2], [B6.holo + 0.05, -0.2], [B6.holo + 0.2, 0.7], [B6.label + 0.5, 0]]);
      h.p.x += 0.007 * Math.sin(t * 38) * clamp((t - B6.label - 0.2) / 0.3); h.p.sweat = clamp((t - B6.label) / 0.3); h.apply();
      d.reset(t).idle(t); d.p.x = -1.75; d.p.z = 0.3; d.p.yaw = 0.8; d.lookAt([h.p.x, 0.95, h.p.z]); d.mood([[0, 'pleased'], [B6.ding + 0.3, 'happy']], t); d.gesture('rest'); d.apply();
      const q = proj(S, [2.35, 1.85, -1.55]);
      S.ov.label({ text: '0.2 seconds', x: 1560, y: 570, size: 100, t, t0: B6.label, arrowTo: [q[0], q[1] + 20], arrowFrom: [-10, -65], bend: 0.2 });
    },
    sfx: [[B6.ding, 'ding'], [B6.ding, 'music_stop', { dur: 1.6 }], [B6.ding + 0.1, 'printer', { dur: 0.55, gain: -5 }], [B6.holo, 'blip', { pan: 0.5 }], [B6.label, 'pop', { pan: 0.3 }], [B6.label + 0.35, 'squeak', { gain: -6 }]],
    doc: { visual: 'Halfway onto the stool, Mango is interrupted: the monitor dings and a big print-out rises from the desk: “diagnosis: you’ll be fine. (drink water)”. A holo over the door reads “scanned ✓ 0.2 s”. Label: “0.2 seconds”.',
      acting: 'He freezes mid-sit, hovering in the air; only his eyes move to the paper and the door, then he starts to tremble.', camera: 'Straight-on wide, slow push-in.', env: 'Doctor’s office.', audio: 'Ding, the music stops, printer burst, a blip, a little squeak of effort.', transition: 'Cut closer on “She’s”.' } },
  { id: '3.6c', start: T36c,
    build(S) {
      const R = doctorSet(S);
      R.stool2.position.set(-1.62, 0, 0.35);
      const st = R.sticker = group({ parent: S.scene });
      mesh(geo.cyl(0.165, 0.165, 0.02, 32), toon(0xffc83d), { parent: st, rot: [PI / 2, 0, 0] });
      card(st, 0.31, 0.31, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.47, 0, 7); c.fill(); words(c, ['brave', 'patient'], w / 2, h / 2, w * 0.22, '#7a2030', 1.05); }, { res: 256, pos: [0, 0, 0.012] });
      return R;
    },
    update(S, t, R) {
      const { doc: d, mango: h } = R, push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-1.05 + 0.1 * push, 1.22, 4.25 - 0.4 * push], [-1.04, 0.92, 0.35], 30);
      monitorFace(R, t);
      const meet = [-1.05, 0.63, 0.72], pat = Math.abs(Math.sin((t - C6.pat) * 7.5)) * (t > C6.pat && t < C6.stick - 0.15 ? 1 : 0);
      h.reset(t).idle(t, 0.5); rooms.sitAt(h, { pos: [STOOL[0], 0.42, STOOL[2]], yaw: -0.55 });
      h.mood([[0, 'worried'], [C6.tilt, 'confused'], [C6.say + 0.1, 'relieved'], [C6.stick + 0.2, 'love']], t);
      h.gesture('rest'); h.p.handWorldR = meet; h.p.lookX = -0.5; h.p.headRoll += 0.06; h.apply();
      d.reset(t).idle(t); rooms.sitAt(d, { pos: [-1.62, 0.42, 0.35], yaw: 0.6 });
      d.mood([[0, 'pleased'], [C6.tilt, 'happy'], [C6.stick, 'grin']], t); d.gesture('rest');
      const sk = tw(t, C6.stick - 0.25, C6.stick + 0.05, 0, 1, ease.in);
      d.p.handWorldL = [meet[0] - 0.02, meet[1] + 0.07 + 0.12 * pat, meet[2]];
      const hand = [-1.55, 0.98, 0.75], chest = [-0.46, 0.67, 0.7];
      d.p.handWorldR = t < C6.stick - 0.25 ? null : [lerp(hand[0], -1.2, sk), lerp(hand[1], 0.8, sk), hand[2]];
      d.p.headRoll += 0.2 * tw(t, C6.tilt, C6.tilt + 0.3, 0, 1, ease.outBack); d.p.headYaw += 0.15; d.talkAuto(t, t > C6.say && t < C6.stick ? 1 : 0); d.apply();
      R.sticker.visible = t > C6.stick - 0.25;
      R.sticker.position.set(lerp(hand[0] + 0.15, chest[0], sk), lerp(hand[1], chest[1], sk) + 0.2 * Math.sin(sk * PI), lerp(0.85, chest[2], sk));
      R.sticker.rotation.set(0, -0.3 * sk, sk * PI * 2 - 0.12); R.sticker.scale.setScalar(pop(t, C6.stick - 0.25, 0.2) * (1 + 0.3 * bump(t, C6.stick + 0.05, 0.25)));
      ui.bubble(S, t, { text: "you'll be fine. ♥", at: d.headWorld(0.12, 0.4, 0), t0: C6.say - 0.1, size: 56 });
      S.ov.label({ text: 'here for the hug', x: 560, y: 965, size: 88, t, t0: C6.tilt, arrowTo: proj(S, d.headWorld(-0.3, -0.45, 0.25)), arrowFrom: [-260, -65], bend: 0.3 });
    },
    sfx: [[C6.pat, 'pat'], [C6.pat + 0.42, 'pat', { pitch: 2 }], [C6.tilt, 'pop', { pan: -0.3 }], [C6.say - 0.1, 'bubble_pop'], [C6.stick + 0.05, 'pat'], [C6.stick + 0.1, 'sparkle', { gain: -8 }]],
    doc: { visual: 'Close two-shot on two stools: the doctor pats Mango’s hand, tilts her head, says “you’ll be fine. ♥” and slaps a “brave patient” sticker on his hoodie. Label: “here for the hug”.', acting: 'Mango goes from worried to puzzled to relieved to heart eyes; she is all warmth.',
      camera: 'Close two-shot, gentle push-in.', env: 'Doctor’s office, soft pink.', audio: 'Two pats, bubble pop, sticker slap and sparkle.', transition: 'Hard cut outdoors on “Meanwhile”.' } },
];

// ═════════ 3.7 · business ═════════
const T37b = at('3.7', 'A twelve-year-old') - 0.12, T37c = at('3.7', 'and ten') - 0.1, T37d = at('3.7', 'can run') - 0.05, T37e = at('3.7', 'Prices') - 0.4,
  T37f = at('3.7', 'Deliveries') - 0.14, T37g = at('3.7', 'Customer') - 0.12, T38a = bs('3.8') - 0.19;
const A7 = { tap: at('3.7', 'company') - T37a, easy: at('3.7', 'easy') - T37a };
const B7 = { age: at('3.7', 'twelve-year-old') - T37b + 0.15, stand: at('3.7', 'lemonade') - T37b };
const C7 = { ten: at('3.7', 'ten') - T37c, end: at('3.7', 'workers') - T37c };
const D7 = { global: at('3.7', 'global') - T37d, from: at('3.7', 'from') - T37d, tree: at('3.7', 'treehouse') - T37d };
const E7 = { p: at('3.7', 'Prices') - T37e, drop: at('3.7', 'drop') - T37e };
const F7 = { nine: at('3.7', 'nine') - T37f };
F7.hit = F7.nine - 0.2;
const G7 = { sorry: 0.25, refund: at('3.7', 'becomes') - T37g, hug: at('3.7', 'pleasant') - T37g, which: at('3.7', 'Which') - T37g, un: at('3.7', 'unsettling') - T37g };

function outdoors(S, o = {}) {
  const sk = N.sky(S, { time: 'day', focus: o.focus || [0, 0.6, 0], size: o.size || 6 });
  S.stage.look({ fogNear: 30, fogFar: o.far ?? 110 });
  mesh(geo.plane(500, 500), toon(o.ground ?? 0x8fd673, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
  const cl = N.clouds({ n: 6, area: [60, 3, 10], center: [0, 11, -40], seed: 4, parent: S.scene });
  return { sk, cl };
}
function bouncyTower(S, pos) {
  const g = group({ parent: S.scene, pos }), cols = [0xef6f6c, 0xffc83d, 0x3d8ee8, 0x9b5de5];
  mesh(geo.rbox(1.9, 0.26, 1.4, 0.12), toon(0x2fbfae), { parent: g, pos: [0, 0.13, 0] });
  cols.forEach((c, i) => {
    const y = 0.52 + i * 0.52, w = 1.55 - i * 0.1;
    mesh(geo.rbox(w, 0.55, 1.05, 0.22), toon(c, { spec: 0.25 }), { parent: g, pos: [0, y, 0] });
    if (i < 3) for (const x of [-0.42, 0, 0.42]) mesh(geo.rbox(0.22, 0.24, 0.06, 0.07), toon(0xdff6ff, { flat: 0.6 }), { parent: g, pos: [x * (w / 1.55), y, 0.53] });
  });
  for (const x of [-0.82, 0.82]) { mesh(geo.capsule(0.19, 1.7), toon(0xfbf7ef, { spec: 0.25 }), { parent: g, pos: [x, 1.05, 0.35] }); mesh(geo.cone(0.27, 0.46), toon(0xef6f6c), { parent: g, pos: [x, 2.36, 0.35] }); }
  card(g, 0.92, 0.46, (c, w, h) => { rbg(c, w, h, '#fffdf6', 0.25, '#1d1420'); words(c, ['inc.'], w / 2, h * 0.5, h * 0.66, '#1d1420'); }, { pos: [0, 2.08, 0.56] });
  return g;
}
function towerSet(S) {
  const R = outdoors(S); R.h = cast('mango'); add(S, R.h); R.tower = bouncyTower(S, [0.85, 0, -0.5]);
  city.skylineBackdrop({ time: 'day', w: 80, h: 5, parent: S.scene, pos: [0, 0, -30] });
  for (const [x, z, s] of [[-3.6, -3, 0.9], [3.8, -2.6, 1.1], [-5.5, -6, 1.2], [6, -6, 1]]) city.tree({ kind: 'round', s, parent: S.scene, pos: [x, 0, z] });
  R.phone = P.phone({ parent: S.scene, color: 0x2a2d45, draw: (c, w, h) => { c.fillStyle = NAVY; c.fillRect(0, 0, w, h); drawAIFace(c, w / 2, h * 0.4, w * 0.6); } });
  R.card = ui.holo(S, { w: 1.02, h: 0.64, res: 640, pos: [-1.6, 1.88, 0.3], draw: () => {} });
  return R;
}
function standSet(S, far) {
  const R = outdoors(S, { far });
  R.stand = N.lemonadeStand({ parent: S.scene });
  mesh(geo.rbox(0.6, 0.3, 0.45, 0.04), toon(0xc98f5a), { parent: S.scene, pos: [0, 0.15, -0.55] });
  R.kid = cast('lemonKid'); add(S, R.kid);
  S.stage.light([0.1, 0.22, 0.97], [0, 0.6, 0], 6);
  return R;
}
function kidAtStand(R, t, moods) {
  const k = R.kid; k.reset(t).idle(t); k.p.y = 0.3; k.p.z = -0.55; k.p.yaw = 0.05; k.p.scale = 1.12;
  k.gesture('cross'); k.mood(moods, t); return k;
}
/** 10,000 tiny workers at tiny desks (instanced) */
function workers(S) {
  const cols = 46, rows = 62, n = cols * rows;
  const face = canvasTex(128, 96, (c, w, h) => { rbg(c, w, h, NAVY, 0.4); drawFace(c, w / 2, h / 2, w * 0.95, {}); });
  const mk = (g, m) => { const im = new THREE.InstancedMesh(g, m, n); im.frustumCulled = false; S.scene.add(im); return im; };
  const desk = mk(geo.rbox(0.6, 0.26, 0.3, 0.04, 1), toon(0xf0b35c)), body = mk(geo.sphere(0.23, 12, 9), toon(0xfbfaff)), scr = mk(geo.plane(0.3, 0.22), toon(0xffffff, { map: face.tex, flat: 1, rim: 0, transparent: true }));
  const pos = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) pos.push([(i - (cols - 1) / 2) * 0.86, -1.7 - j * 1.02]);
  const M = new THREE.Matrix4(), set = (im, i, x, y, z) => { M.makeTranslation(x, y, z); im.setMatrixAt(i, M); };
  pos.forEach(([x, z], i) => set(desk, i, x, 0.13, z + 0.26));
  return (t, k) => {
    pos.forEach(([x, z], i) => { const y = 0.47 + 0.035 * Math.sin(t * 7 + hash(i) * 20), on = (-z - 1.7) / 64 < k ? 1 : 0; set(body, i, x, on ? y : -3, z); set(scr, i, x, on ? y + 0.01 : -3, z + 0.232); set(desk, i, x, on ? 0.13 : -3, z + 0.3); });
    for (const m of [desk, body, scr]) m.instanceMatrix.needsUpdate = true;
  };
}
function hqSet(S) {
  const R = outdoors(S, { size: 6, focus: [0.3, 1.6, 0] });
  R.tree = N.treehouse({ parent: S.scene });
  for (const [x, z, s] of [[-5.5, -5, 1], [5.8, -6, 1.15], [-9, -9, 1.3], [9, -10, 1]]) N.tree({ kind: 'round', s, parent: S.scene, pos: [x, 0, z] });
  R.kid = cast('lemonKid', { acc: ['headphones'] }); add(S, R.kid);
  const bag = group({ parent: S.scene, pos: [0.05, 1.62, 0.3] }); mesh(geo.sphere(0.3), toon(0x9b5de5), { parent: bag, pos: [0, 0.1, 0], scale: [1, 0.6, 1] });
  // big world-map monitor
  const mon = R.mon = group({ parent: S.scene, pos: [1.02, 2.3, 0.3], rot: [0, -0.22, 0] });
  mesh(geo.rbox(0.96, 0.62, 0.06, 0.03), toon(0x2a2d45), { parent: mon });
  mesh(geo.cyl(0.025, 0.025, 0.4, 8), toon(0x2a2d45), { parent: mon, pos: [0, -0.48, -0.03] });
  R.map = card(mon, 0.9, 0.56, null, { res: 512, dynamic: true, flat: 1, pos: [0, 0, 0.035] });
  R.juice = group({ parent: S.scene });
  mesh(geo.rbox(0.11, 0.17, 0.08, 0.015), toon(0xffe14d), { parent: R.juice });
  mesh(geo.cyl(0.008, 0.008, 0.12, 6), toon(0xef6f6c), { parent: R.juice, pos: [0.02, 0.13, 0], rot: [0, 0, -0.3] });
  R.drones = [0, 1, 2, 3].map((i) => { const d = new Drone({ parent: S.scene, scale: 0.85 }); d.attach(P.lemonade({ scale: 1.5 }), 'cargo'); return d; });
  return R;
}
const LEMONS = [[0.18, 0.3], [0.27, 0.62], [0.47, 0.27], [0.53, 0.55], [0.68, 0.33], [0.77, 0.45], [0.84, 0.72], [0.12, 0.45], [0.36, 0.72], [0.6, 0.76], [0.91, 0.3], [0.45, 0.43]];
function drawMap(c, w, h, n) {
  c.fillStyle = NAVY; c.fillRect(0, 0, w, h); c.fillStyle = '#2fbfae';
  for (const [x, y, rx, ry] of [[0.18, 0.34, 0.12, 0.17], [0.28, 0.68, 0.06, 0.2], [0.5, 0.3, 0.09, 0.11], [0.54, 0.6, 0.08, 0.19], [0.73, 0.36, 0.17, 0.18], [0.84, 0.72, 0.08, 0.09]]) { c.beginPath(); c.ellipse(x * w, y * h, rx * w, ry * h, 0.3, 0, 7); c.fill(); }
  LEMONS.slice(0, n).forEach(([x, y]) => { c.fillStyle = '#ffe14d'; c.strokeStyle = '#a87a00'; c.lineWidth = 4; c.beginPath(); c.ellipse(x * w, y * h, 22, 16, -0.4, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#3fae6a'; c.beginPath(); c.ellipse(x * w + 16, y * h - 15, 9, 5, -0.6, 0, 7); c.fill(); });
}
function tagSet(S) {
  const R = { set: cyc(S, 'sun') };
  const rig = R.rig = group({ parent: S.scene, pos: [0, 2.12, 0] });
  mesh(geo.sphere(0.06), toon(0x5a6480), { parent: S.scene, pos: [0, 2.12, 0] });
  R.string = mesh(geo.cyl(0.012, 0.012, 0.5, 6), toon(0x6b4a2a), { parent: rig, pos: [0, -0.25, 0] });
  const tag = R.tag = group({ parent: S.scene });
  const sh = new THREE.Shape(); sh.moveTo(-0.72, -0.82); sh.lineTo(0.72, -0.82); sh.lineTo(0.72, 0.1); sh.lineTo(0, 0.55); sh.lineTo(-0.72, 0.1); sh.closePath();
  mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.02 }), toon(0xfffaf0), { parent: tag, pos: [0, -0.55, -0.04] });
  mesh(geo.torus(0.07, 0.025, 8, 20), toon(0x9a6240), { parent: tag, pos: [0, -0.21, 0.08] });
  R.price = card(tag, 1.34, 0.6, null, { res: 640, dynamic: true, pos: [0, -0.89, 0.08] });
  R.lemon = P.lemonade({ parent: S.scene, pos: [-1.25, 0.3, 0], scale: 3 });
  return R;
}
/** odometer: rolls from $3.00 to $0.30 to $0.03 */
function drawPrice(c, w, h, t) {
  c.clearRect(0, 0, w, h); c.font = `900 ${h * 0.72}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const seq = ['$3.00', '$0.30', '$0.03'], u = kf(t, [[0, 0], [E7.p, 0], [E7.p + 0.22, 1, ease.out], [E7.p + 0.34, 1], [E7.p + 0.56, 2, ease.out]]);
  const cw = w * 0.17, xs = [-1.75, -0.8, -0.05, 0.7, 1.7].map((k) => w / 2 + k * cw);
  for (let i = 0; i < 5; i++) {
    const a = Math.min(2, Math.floor(u)), f = u - a, cur = seq[a][i], nx = seq[Math.min(2, a + 1)][i];
    c.fillStyle = u >= 2 ? '#2f9e54' : '#1d1420';
    if (cur === nx || f === 0) c.fillText(cur, xs[i], h / 2); else { c.fillText(cur, xs[i], h / 2 + f * h); c.fillText(nx, xs[i], h / 2 - (1 - f) * h); }
  }
}
function porch(S) {
  const R = { set: city.mangoStreet(S, { time: 'day' }), h: cast('mango'), drone: new Drone({ parent: S.scene }) }; add(S, R.h);
  R.drone.attach(P.lemonade({ scale: 1.7 }), 'cargo');
  R.phone = P.phone({ parent: S.scene, color: 0x2a2d45, draw: (c, w, h) => { c.fillStyle = NAVY; c.fillRect(0, 0, w, h); drawAIFace(c, w / 2, h * 0.4, w * 0.6); } });
  return R;
}
function supportSet(S) {
  const R = { set: cyc(S, { color: 'sky', grid: true }), h: cast('mango'), bot: new Bot({ parent: S.scene, headset: true, scale: 1.45 }) }; add(S, R.h);
  for (const x of [-3.3, 3.3]) rooms.plant({ parent: S.scene, pos: [x, 0, -1.8], kind: 'tall', scale: 1.2 });
  rooms.plant({ parent: S.scene, pos: [1.9, 0, -2.2], kind: 'bush', scale: 1.1 });
  card(S.scene, 1.5, 0.36, (c, w, h) => { rbg(c, w, h, NAVY, 0.4, MINT); words(c, ['support ♥'], w / 2, h / 2, h * 0.56, MINT); }, { pos: [0.1, 2.15, -1.5], flat: 1 });
  R.coin = group({ parent: S.scene });
  card(R.coin, 0.4, 0.22, (c, w, h) => { rbg(c, w, h, '#7ddc8a', 0.15, '#1f6b35'); words(c, ['refund'], w / 2, h / 2, h * 0.46, '#14461f'); }, { res: 256 });
  return R;
}

const s37 = [
  { id: '3.7a', start: T37a, build: towerSet,
    update(S, t, R) {
      const { h } = R, up = tw(t, A7.tap + 0.1, A7.tap + 1.0, 0, 1, ease.inOut), push = tw(t, 0, S.dur, 0, 1, ease.out);
      R.cl.update(t);
      S.stage.cam([0, 1.35 + 0.15 * up, 5.6 + 0.9 * up - 0.4 * push], [-0.25, 1.05 + 0.3 * up, 0], 32);
      const g = tw(t, A7.tap + 0.1, A7.tap + 0.95, 0, 1, ease.outElastic), wob = 0.07 * wobble(t, A7.tap + 0.6, 9, 2.5);
      R.tower.visible = t > A7.tap + 0.08; R.tower.scale.set(lerp(1.5, 1, clamp(g)) - wob, Math.max(0.03, g) + wob, 1); R.tower.rotation.z = 0.035 * wobble(t, A7.tap + 0.9, 6, 2);
      h.reset(t).idle(t); h.p.x = -1.1; h.p.z = -0.15; h.p.yaw = 0.45;
      h.gesture('phone'); h.mood([[0, 'neutral'], [A7.tap - 0.35, 'sly'], [A7.tap + 0.22, 'shock'], [A7.easy + 0.05, 'wow'], [A7.easy + 0.5, 'grin']], t);
      if (t > A7.tap + 0.15) { h.lookAt([0.9, 1.7, 1.3]); h.pose([[0, 'phone'], [A7.easy + 0.1, 'up']], t, 0.2); }
      h.jump(t, A7.tap + 0.2, 0.42, 0.55);
      h.apply();
      const hl = h.handWorld('L'), hr = h.handWorld('R');
      R.phone.root.visible = t < A7.easy + 0.1; R.phone.root.position.set((hl.x + hr.x) / 2 + 0.02, hr.y + 0.09, (hl.z + hr.z) / 2 + 0.07); R.phone.root.rotation.set(-0.3, 0.45, 0);
      const press = bump(t, A7.tap, 0.25);
      R.card.setPop(pop(t, 0.2, 0.3) * (1 - tw(t, A7.tap + 0.35, A7.tap + 0.5, 0, 1)));
      R.card.draw((c, w, hh) => { c.fillStyle = NAVY; c.fillRect(0, 0, w, hh); words(c, ['new company?'], w / 2, hh * 0.28, hh * 0.16, '#fff'); c.fillStyle = press > 0.4 ? '#eafffb' : MINT; const k = 1 - 0.08 * press; c.beginPath(); c.roundRect(w / 2 - w * 0.3 * k, hh * 0.68 - hh * 0.17 * k, w * 0.6 * k, hh * 0.34 * k, hh * 0.17); c.fill(); words(c, ['create'], w / 2, hh * 0.69, hh * 0.19, NAVY); }, t);
      if (t > 0.35 && t < A7.tap + 0.3) { const q = proj(S, [-1.6, 1.74, 0.32]), a = tw(t, 0.45, A7.tap, 0, 1, ease.inOut); ui.cursor(S, t, { path: [[0, q[0] - 230, q[1] + 180], [0.45, q[0] - 230, q[1] + 180], [A7.tap, q[0] + 40, q[1] + 5 * a]], clicks: [A7.tap], size: 1.1 }); }
    },
    sfx: [[0.2, 'pop'], [A7.tap, 'click'], [A7.tap + 0.02, 'button'], [A7.tap + 0.12, 'boing'], [A7.tap + 0.2, 'riser', { dur: 0.7, gain: -12 }], [A7.tap + 0.75, 'thud', { gain: -6 }], [A7.tap + 0.9, 'boing', { pitch: 5, gain: -8 }]],
    doc: { visual: 'On a sunny lawn Mango taps “new company? [create]”. A candy-coloured office tower with a sign “inc.” inflates out of the ground like a bouncy castle.', acting: 'Sly tap → he jumps in shock → arms up, delighted.',
      camera: 'Wide, pulls back and tilts up as the tower grows.', env: 'Lawn, round trees, skyline, clouds.', audio: 'Click, button bloop, a big boing and wobbles.', transition: 'Hard cut to the lemonade stand.' } },
  { id: '3.7b', start: T37b, build: (S) => standSet(S),
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      R.cl.update(t);
      S.stage.cam([0.05 - 0.15 * push, 1.15, 4.4 - 0.45 * push], [-0.55, 0.93, 0], 30);
      const k = kidAtStand(R, t, [[0, 'deadpan'], [B7.age, 'smug']]); k.p.headRoll -= 0.1 * tw(t, B7.age, B7.age + 0.25, 0, 1, ease.outBack); k.nod(t, B7.stand, 1); k.apply();
      ui.lowerThird(S, t, { name: 'ceo · age 12', role: 'lemonade, incorporated', t0: B7.age, y: 930 });
    },
    sfx: [[0, 'swish', { gain: -5 }], [0.05, 'birds', { dur: 2, gain: -10 }], [B7.age, 'pop'], [B7.age + 0.2, 'ding', { gain: -5 }]],
    doc: { visual: 'A hand-painted stand, “lemonade 50¢”; behind it a twelve-year-old with a yellow visor and a tiny tie. Lower third: “ceo · age 12”.', acting: 'Arms crossed, a slow smug head tilt and a nod.',
      camera: 'Medium shot, slow push-in.', env: 'Sunny lawn.', audio: 'Birdsong, a pop and a ding.', transition: 'The camera cranes up (match cut).' } },
  { id: '3.7c', start: T37c,
    build(S) { const R = standSet(S, 80); R.work = workers(S); return R; },
    update(S, t, R) {
      const c = tw(t, 0.0, S.dur - 0.45, 0, 1, ease.inOut);
      R.cl.update(t);
      S.stage.cam([0, lerp(1.25, 6.4, c), lerp(3.9, 7.8, c)], [0, lerp(0.95, 0.2, c), lerp(-0.2, -7.5, c)], 34);
      const k = kidAtStand(R, t, [[0, 'smug']]); k.apply();
      R.work(t, 0.12 + 1.0 * tw(t, 0, C7.ten + 0.7, 0, 1));
      ui.counter(S, t, { x: 960, y: 165, from: 0, to: 10000, t0: C7.ten, t1: C7.ten + 0.85, prefix: 'workers: ', size: 110, card: true });
    },
    sfx: [[0, 'riser', { dur: 1.2, gain: -8 }], [C7.ten, 'type_on'], [C7.ten + 0.3, 'bot_talk', { pitch: 4 }], [C7.ten + 0.55, 'bot_talk', { pitch: 7, pan: -0.4 }], [C7.ten + 0.85, 'ding']],
    doc: { visual: 'The camera cranes up behind the little stand to reveal an endless grid of tiny smiley bots at tiny desks, to the horizon. Counter: “workers: 10,000”.', acting: 'The kid does not move a muscle; the workers bob busily.',
      camera: 'Crane up and tilt.', env: 'Lawn to the horizon.', audio: 'Riser, ticking count, chirps, ding.', transition: 'Cut to the treehouse.' } },
  { id: '3.7d', start: T37d, build: hqSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      R.cl.update(t); R.tree.update(t);
      S.stage.cam([0.9 - 0.3 * push, 2.45, 6.4 - 0.7 * push], [0.45, 2.22, 0], 30);
      const k = R.kid; k.reset(t).idle(t); k.sit(0.3); k.p.y += 1.62; k.p.x = 0.05; k.p.z = 0.35; k.p.yaw = 0.25; k.p.scale = 1.08;
      k.p.lean = -0.18; k.p.footL = [0.14, 0.2, 0.44]; k.p.footR = [-0.12, 0.26, 0.44];
      k.gesture('rest'); k.p.handR = [-0.14, 0.24, 0.3];
      k.mood([[0, 'smug'], [D7.global, 'pleased'], [D7.tree, 'smug']], t); k.talkAuto(t, t > 0.2 && t < 1.1 ? 1 : 0);
      if (t > D7.global && t < D7.from) k.lookAt([1.0, 2.3, 1.2], 0.6);
      k.apply();
      const j = k.handWorld('R'); R.juice.position.set(j.x, j.y + 0.05, j.z + 0.05);
      const n = Math.floor(clamp((t - 0.25) / (D7.tree - 0.25)) * LEMONS.length);
      R.map.userData.ct.redraw((c, w, h) => drawMap(c, w, h, n));
      R.drones.forEach((d, i) => { const u = clamp((t - 0.15 - i * 0.5) / 2.2), dir = [-1, 1, -1, 1][i]; d.reset(t); d.p.x = [-0.4, 1.4, -0.7, 1.2][i] + dir * 2.9 * ease.in(u); d.p.y = [3.4, 1.25, 1.35, 3.25][i] + 0.5 * u + 0.06 * Math.sin(t * 5 + i); d.p.z = 0.9; d.p.tilt = 0.3 * u; d.apply(); });
      S.ov.label({ text: 'global hq', x: 380, y: 200, size: 100, t, t0: D7.global, arrowTo: proj(S, [-0.75, 2.65, 0.15]), arrowFrom: [20, 70], bend: 0.25 });
    },
    sfx: [[0, 'whoosh'], [0.15, 'drone', { dur: 2.6, gain: -9 }], [0.6, 'blip'], [1.1, 'blip', { pitch: 3 }], [1.6, 'blip', { pitch: 6 }], [D7.global, 'pop'], [D7.tree + 0.1, 'slurp', { gain: -5 }]],
    doc: { visual: 'The global headquarters is a treehouse: the kid lounges on the balcony in a headset with a juice box, feet up; a monitor’s world map fills with lemons; drones carry lemonade off in every direction. Label: “global hq”.',
      acting: 'Relaxed boss: a few words into the headset, a glance at the map, a smug sip.', camera: 'Medium-wide, slow push-in.', env: 'Big tree, lawn, blue sky.', audio: 'Drones, map blips, a slurp.', transition: 'Cut to a price tag.' } },
  { id: '3.7e', start: T37e, build: tagSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), fall = clamp((t - E7.drop) / 0.34), y = 2.12 - 0.5 - (2.12 - 0.5 - 1.47) * fall * fall;
      S.stage.cam([0.35 - 0.2 * push, 1.05, 4.9 - 0.4 * push], [0, 1.0, 0], 30);
      const sw = 0.09 * Math.sin(t * 4.2) * (1 - fall);
      R.rig.rotation.z = sw + 0.8 * wobble(t, E7.drop, 9, 4); R.string.scale.y = t < E7.drop ? 1 : 0.55; R.string.position.y = -0.25 * R.string.scale.y;
      R.tag.position.set(Math.sin(sw) * 0.5, y + 0.13 * bump(t, E7.drop + 0.34, 0.28), 0); R.tag.rotation.z = sw + 0.16 * fall - 0.1 * wobble(t, E7.drop + 0.34, 7, 5);
      R.price.userData.ct.redraw((c, w, h) => drawPrice(c, w, h, t));
    },
    sfx: [[E7.p, 'tick', { n: 3 }], [E7.p + 0.22, 'coin'], [E7.p + 0.56, 'coin', { pitch: 4 }], [E7.drop, 'snip'], [E7.drop + 0.05, 'slide', { dur: 0.3 }], [E7.drop + 0.34, 'thud']],
    doc: { visual: 'A giant price tag on a string: $3.00 rolls to $0.30, then $0.03 – and the tag itself snaps off and drops to the floor.', acting: 'The tag swings, the digits spin, it bounces on landing.',
      camera: 'Insert, slow push-in.', env: 'Sunny yellow studio, one glass of lemonade.', audio: 'Ticks, coins, a snip, slide whistle and thud.', transition: 'Cut to the porch.' } },
  { id: '3.7f', start: T37f, build: porch,
    update(S, t, R) {
      const { set, h, drone: d } = R, push = tw(t, 0, S.dur, 0, 1, ease.out), X = -1.2, Z = 0.65;
      set.update(t); set.house.setOpen(1);
      S.stage.cam([0.5 - 0.1 * push, 1.6, 5.6 - 0.35 * push], [-0.82, 1.62, 0.7], 30);
      h.reset(t).idle(t, 0.6); h.p.x = X; h.p.y = 0.24; h.p.z = Z; h.p.yaw = 0.3;
      h.gesture('phone'); h.mood([[0, 'pleased'], [F7.hit, 'shock'], [F7.hit + 0.55, 'deadpan']], t);
      const bonk = bump(t, F7.hit, 0.22) + bump(t, F7.hit + 0.3, 0.2);
      h.p.squash -= 0.09 * bonk; h.p.headPitch += 0.08 * bonk;
      if (t > F7.hit + 0.12) h.lookAt([X + 0.15, 2.3, Z + 1.2], 0.7);
      h.apply();
      const hr = h.handWorld('R'), hl = h.handWorld('L');
      R.phone.root.position.set((hr.x + hl.x) / 2, hr.y + 0.09, (hr.z + hl.z) / 2 + 0.07); R.phone.root.rotation.set(-0.3, 0.3, 0);
      const top = h.headWorld(0, 0.38, 0), come = tw(t, F7.hit - 0.3, F7.hit, 0, 1, ease.in);
      d.reset(t); d.p.x = lerp(1.6, top.x + 0.04, come); d.p.y = lerp(3.3, top.y + 0.44, come) + 0.16 * (bump(t, F7.hit + 0.02, 0.28) + bump(t, F7.hit + 0.32, 0.24)) + 0.02; d.p.z = lerp(1.6, top.z, come); d.p.tilt = 0.3 * (1 - come); d.apply();
      // the delivery timer
      S.ov.add((c) => { const a = clamp(t / 0.15); c.save(); c.globalAlpha = a; c.fillStyle = NAVY; c.beginPath(); c.roundRect(230, 160, 420, 180, 36); c.fill(); c.strokeStyle = MINT; c.lineWidth = 8; c.stroke(); words(c, [t < F7.hit ? '9:00' : '8:59'], 440, 255, 130, t < F7.hit ? '#ffffff' : MINT); c.restore(); });
      ui.bubble(S, t, { kind: 'ai', text: 'sorry for the wait.', at: [d.p.x + 0.3, d.p.y, d.p.z], t0: F7.hit + 0.18, side: 'right', maxWidth: 560, size: 48 });
      S.ov.label({ text: '9 minutes', x: 440, y: 450, size: 96, t, t0: F7.nine + 0.15, arrowTo: [440, 355], arrowFrom: [0, -60], bend: 0.05 });
    },
    sfx: [[0, 'tap'], [F7.hit - 0.3, 'drone', { dur: 1.6, gain: -7 }], [F7.hit, 'bonk'], [F7.hit + 0.3, 'bonk', { pitch: 3, gain: -4 }], [F7.hit + 0.18, 'chime'], [F7.nine + 0.15, 'pop']],
    doc: { visual: 'On his doorstep Mango orders; a timer says 9:00 – and a drone is already bonking his head with the lemonade at 8:59. It says “sorry for the wait.” Label: “9 minutes”.', acting: 'Content tap → two bonks, shock → flat deadpan up at the drone.',
      camera: 'Medium shot on the porch, slight push-in.', env: 'Toy-town house front.', audio: 'Tap, drone, two bonks, the assistant’s chime.', transition: 'Cut to customer support.' } },
  { id: '3.7g', start: T37g, build: supportSet,
    update(S, t, R) {
      const { h, bot: b } = R, dz = tw(t, G7.which, G7.un + 0.9, 0, 1, ease.inOut), back = tw(t, G7.which - 0.2, G7.un + 1.2, 0, 1, ease.inOut), push = tw(t, 0, G7.which, 0, 1, ease.out);
      // dolly zoom: the camera closes in while the lens widens
      const fov = lerp(30, 52, dz), d0 = 5.3 - 0.35 * push, dist = d0 * Math.tan(15 * PI / 180) / Math.tan(fov * PI / 360);
      const tx = lerp(0, -0.12, dz);
      S.stage.cam([tx + 0.1, 1.05 + 0.1 * (1 - dz), dist], [tx, 1.02, 0], fov);
      if (dz > 0) { const mixc = (a, c) => new THREE.Color(a).lerp(new THREE.Color(c), dz).getHex(); S.stage.look({ lightCol: mixc(0xfff2dc, 0x9fc4ff), shadeCol: mixc(0xb9a6dd, 0x2a3566), skyTop: mixc(0x7fc4ff, 0x0d1838), skyBottom: mixc(0xcfeaff, 0x3a5a90), rimCol: mixc(0xffe0c0, 0x63f5e1), rim: 0.4 + 0.5 * dz }); R.set.root.traverse?.((o) => { if (o.material?.uniforms?.uColor) { o.userData.c0 ??= o.material.color.getHex(); o.material.color.setHex(mixc(o.userData.c0, 0x35508a)); } }); }
      b.reset(t).idle(t); b.p.x = lerp(0.8, 0.62, dz); b.p.z = lerp(0, 0.25, dz); b.p.y = 0.12; b.p.yaw = -0.5 + 0.2 * dz;
      b.lookAt([h.p.x, 1, 0.6], 0.7); b.p.eyes = t > G7.hug - 0.05 ? 'happy' : 'pill'; b.p.talk = t > G7.sorry && t < G7.which ? 0.5 + 0.5 * Math.sin(t * 17) : 0;
      const refund = tw(t, G7.refund, G7.refund + 0.3, 0, 1, ease.outBack), hug = tw(t, G7.hug, G7.hug + 0.35, 0, 1, ease.outBack);
      if (refund > 0 && hug <= 0) b.p.handR = [-0.3, 0.36 + 0.1 * refund, 0.3 * refund];
      if (hug > 0) { b.p.handL = [0.3 + 0.2 * hug, 0.4 + 0.14 * hug, 0.18]; b.p.handR = [-0.3 - 0.2 * hug, 0.4 + 0.14 * hug, 0.18]; b.p.gripL = b.p.gripR = 'open'; }
      b.apply();
      const rh = b.handWorld('R'); R.coin.visible = refund > 0.05 && hug < 0.5; R.coin.position.set(rh.x - 0.08 * hug, rh.y + 0.14, rh.z + 0.08); R.coin.scale.setScalar(refund); R.coin.rotation.z = 0.1 * Math.sin(t * 5);
      h.reset(t).idle(t, 0.7); h.p.x = lerp(-0.8, -1.05, back); h.p.z = lerp(0.1, 0.55, back); h.p.yaw = lerp(0.7, 0.3, back);
      h.mood([[0, 'annoyed'], [G7.sorry + 0.5, 'confused'], [G7.hug + 0.15, 'suspicious'], [G7.which, 'worried'], [G7.un, 'scared']], t);
      h.pose([[0, 'hips'], [G7.sorry + 0.5, 'rest'], [G7.which, 'hugSelf'], [G7.un + 0.2, 'stop']], t, 0.3);
      if (back > 0 && back < 1) h.walk(t * 1.5, 0.5);
      h.p.lean = -0.2 * back; h.p.sweat = clamp((t - G7.un) / 0.4);
      h.p.lookX = kf(t, [[0, 0.7], [G7.which, 0.7], [G7.un + 0.8, 0.7], [G7.un + 1.0, 0], [G7.un + 1.5, 0], [G7.un + 1.65, 0.8]]);
      h.apply();
      if (t < G7.hug - 0.05) ui.bubble(S, t, { kind: 'ai', text: t < G7.refund ? "i'm so sorry." : "here's a refund.", at: b.headWorld(0, 0.15, 0), t0: t < G7.refund ? G7.sorry : G7.refund, size: 52 });
      else ui.bubble(S, t, { kind: 'ai', text: 'and a hug.', at: b.headWorld(0, 0.15, 0), t0: G7.hug, t1: G7.which + 0.6, size: 52 });
      if (dz > 0) S.ov.add((c) => { const g = c.createRadialGradient(960, 540, 380, 960, 540, 1100); g.addColorStop(0, 'rgba(6,10,40,0)'); g.addColorStop(1, `rgba(6,10,40,${0.75 * dz})`); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
      S.ov.label({ text: 'too nice', x: 1520, y: 230, size: 110, t, t0: G7.un, arrowTo: proj(S, b.headWorld(0.05, 0.3, 0)), arrowFrom: [-60, 75], bend: 0.25 });
    },
    sfx: [[G7.sorry, 'bot_talk', { pan: 0.4 }], [G7.refund, 'coin', { pan: 0.4 }], [G7.hug, 'bot_happy', { pan: 0.4 }], [G7.which, 'riser', { dur: 2.0, gain: -10 }], [G7.which + 0.2, 'footstep', { n: 4, gain: -8, pan: -0.4 }], [G7.un, 'sour_note'], [G7.un + 0.05, 'heartbeat', { n: 3 }]],
    doc: { visual: 'A support bot with a headset: “i’m so sorry.” “here’s a refund.” “and a hug.” Mango backs away while the light turns cold and the bot keeps smiling with open arms. Label: “too nice”.', acting: 'Annoyed → confused → suspicious → truly unsettled, edging backwards, sweating.',
      camera: 'Friendly two-shot that becomes a horror-film dolly zoom.', env: 'Sky-blue support studio turning midnight blue with a heavy vignette.', audio: 'Cheerful chirps, then a riser, a sour cello note and a heartbeat.', transition: 'Hard cut to a bright classroom.' } },
];

// ═════════ 3.8 · school ═════════
const T38b = at('3.8', 'one that') - 0.14, T38c = at('3.8', 'The catch') - 0.12, T38d = at('3.8', 'So teachers') - 0.13,
  T38e = at('3.8', 'Kids') - 0.14, T38f = at('3.8', 'Scientists') - 0.13, T39a = at('3.9', 'And') - 0.15;
const A8 = { why: 0.35, patience: at('3.8', 'patience') - T38a, tutor: at('3.8', 'tutor') - T38a };
const B8 = { pizza: at('3.8', 'fractions') - T38b - 0.1, bulb: at('3.8', 'cry') - T38b - 0.15 };
const C8 = { slide: 0.55, done: at('3.8', 'do all') - T38c, label: at('3.8', 'catch') - T38c };
C8.back = C8.done + 0.5;
const D8 = { grade: at('3.8', 'grading') - T38d, cant: at('3.8', "can't") - T38d, stand: at('3.8', 'standing') - T38d - 0.15, up: at('3.8', 'up') - T38d, expl: at('3.8', 'explaining') - T38d - 0.1, mouth: at('3.8', 'mouth') - T38d };
const E8 = { cruel: at('3.8', 'cruel') - T38e };
const F8 = { learn: at('3.8', 'learning') - T38f };

function pupil(S, who, x, z, o = {}) {
  const k = cast(who, o); add(S, { root: k.root });
  rooms.chair({ parent: S.scene, pos: [x, 0, z], color: o.chair ?? 0x3d8ee8 });
  rooms.desk({ parent: S.scene, pos: [x, 0, z + 0.45], w: 0.8, d: 0.4, color: 0xf0c98a, legColor: 0x8d97a8, panel: false });
  return { k, x, z };
}
const seatK = (p, t, yaw = 0) => { p.k.reset(t).idle(t); rooms.sitAt(p.k, { pos: [p.x, 0.42, p.z], yaw }, { reach: 0.22 }); return p.k; };
function classA(S) {
  const R = { set: rooms.classroom(S, { desks: 'none', text: 'fractions\n1/2 + 1/3' }) };
  R.pairs = [['kidA', 0, 0.45, 0.6], ['kidB', -1.9, 0.1, 0.62], ['kidC', 1.9, 0.1, -0.62], ['kidB', -0.95, -1.3, 0.55, { skin: 0xf0b48a, top: 0xffc83d }]].map(([who, x, z, side, o], i) => {
    const p = pupil(S, who, x, z, { lod: i ? 1 : 0, ...(o || {}) });
    p.bot = new Bot({ parent: S.scene, scale: 0.88, seed: i, res: 256, hat: 'grad' }); p.bx = x + side * 1.08; p.side = side; return p;
  });
  return R;
}
const fracCard = (c, w, h, t) => {
  c.fillStyle = NAVY; c.fillRect(0, 0, w, h);
  const pie = (cx, cy, r, a0, a1, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, a0, a1); c.closePath(); c.fill(); c.strokeStyle = '#b5651d'; c.lineWidth = 9; c.stroke(); };
  const U = -PI / 2;
  if (t < B8.pizza) words(c, ['1/2 + 1/3 = ?'], w / 2, h / 2, h * 0.2, '#fff');
  else if (t < B8.bulb) {
    const k = ease.outBack(clamp((t - B8.pizza) / 0.35)), m = ease.inOut(clamp((t - B8.pizza - 0.55) / 0.4)), r = h * 0.27 * k;
    if (m < 1) { pie(lerp(w * 0.27, w * 0.5, m), h * 0.46, r, U, U + PI, '#ffc247'); pie(lerp(w * 0.73, w * 0.5, m), h * 0.46, r, U + PI * m, U + PI * m + PI * 2 / 3, '#ff8a4f'); }
    else { pie(w / 2, h * 0.46, r, U, U + PI, '#ffc247'); pie(w / 2, h * 0.46, r, U + PI, U + PI * 5 / 3, '#ff8a4f'); }
    words(c, [m < 1 ? '1/2  +  1/3' : '= 5/6'], w / 2, h * 0.85, h * 0.14, MINT);
  } else {
    const k = pop(t, B8.bulb, 0.35), cx = w / 2, cy = h * 0.4;
    c.save(); c.translate(cx, cy); c.scale(k, k);
    c.strokeStyle = '#ffd166'; c.lineWidth = 14; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * PI / 4 + t; c.beginPath(); c.moveTo(Math.cos(a) * h * 0.25, Math.sin(a) * h * 0.25); c.lineTo(Math.cos(a) * h * 0.33, Math.sin(a) * h * 0.33); c.stroke(); }
    c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(0, 0, h * 0.18, 0, 7); c.fill(); c.fillStyle = '#9aa3c7'; c.fillRect(-h * 0.08, h * 0.16, h * 0.16, h * 0.12); c.restore();
    words(c, ['= 5/6'], w / 2, h * 0.85, h * 0.14, MINT);
  }
};
function classB(S) {
  const R = { set: rooms.classroom(S, { desks: 'none', text: 'fractions' }) };
  R.p = pupil(S, 'kidB', -0.55, 0.3);
  R.bot = new Bot({ parent: S.scene, scale: 0.85, hat: 'grad' });
  R.card = ui.holo(S, { w: 1.14, h: 0.82, res: 640, pos: [0.62, 1.22, 0.4], rot: [0, -0.15, 0], draw: () => {} });
  R.paper = card(S.scene, 0.3, 0.2, (c, w, h) => { rbg(c, w, h, '#fffdf6', 0.05); words(c, ['?'], w / 2, h / 2, h * 0.7, '#e8453c'); }, { pos: [-0.55, 0.668, 0.75], rot: [-PI / 2, 0, 0] });
  return R;
}
function classC(S) {
  const R = { set: rooms.classroom(S, { desks: 'none', text: ' ' }) };
  R.p = pupil(S, 'kidC', -0.25, 0.25);
  R.cool = cast('kidC', { glasses: 'shades' }); add(S, R.cool);
  R.bot = new Bot({ parent: S.scene, scale: 0.72, hat: 'grad' });
  R.hw = group({ parent: S.scene });
  const paint = (mark) => (c, w, h) => { rbg(c, w, h, '#fffdf6', 0.05, '#3d4a6a'); words(c, ['homework'], w / 2, h * 0.17, h * 0.13, '#1d1420'); c.fillStyle = '#9aa3c7'; for (let i = 0; i < 4; i++) c.fillRect(w * 0.14, h * (0.34 + i * 0.13), w * 0.72, h * 0.035); if (mark) words(c, ['A+'], w / 2, h * 0.6, h * 0.46, '#e8453c'); };
  R.blank = card(R.hw, 0.42, 0.52, paint(false), { res: 320 });
  R.done = card(R.hw, 0.42, 0.52, paint(true), { res: 320 });
  return R;
}
function classD(S) {
  const R = { set: rooms.classroom(S, { desks: 'none', text: 'explain fractions.\nout loud.' }) };
  R.kid = cast('kidC'); R.teacher = cast('teacher'); add(S, R.kid, R.teacher);
  R.clip = P.clipboard({ parent: S.scene });
  const box = group({ parent: S.scene, pos: [1.42, 0, -0.9], rot: [0, -0.2, 0] }), wood = toon(0xd9a05a);
  for (const z of [-0.33, 0.33]) mesh(geo.rbox(1.35, 0.42, 0.07, 0.025), wood, { parent: box, pos: [0, 0.21, z] });
  for (const x of [-0.68, 0.68]) mesh(geo.rbox(0.07, 0.42, 0.66, 0.025), wood, { parent: box, pos: [x, 0.21, 0] });
  card(box, 1.2, 0.3, (c, w, h) => { rbg(c, w, h, '#2f5fd0', 0.2, '#fff'); words(c, ['bot parking'], w / 2, h / 2, h * 0.58, '#fff'); }, { res: 640, pos: [0, 0.22, 0.372] });
  R.bots = [-0.43, 0, 0.43].map((x, i) => { const b = new Bot({ parent: box, scale: 0.55, seed: i + 2, res: 256, pos: [x, 0, 0] }); return { b, x }; });
  R.spot = spotlight({ parent: S.scene, color: 0xfff3c8, from: [0, 3.4, 0.9], radius: 0.55, opacity: 0.2, poolOpacity: 0.4 });
  return R;
}
function protestSign(S, text, w) {
  const root = group({ parent: S.scene });
  mesh(geo.cyl(0.022, 0.022, 0.7, 8), toon(0xc98f5a), { parent: root, pos: [0, 0.22, 0] });
  mesh(geo.rbox(w, 0.46, 0.04, 0.015), toon(0xc98f5a), { parent: root, pos: [0, 0.77, 0] });
  card(root, w - 0.05, 0.41, (c, W, H) => { rbg(c, W, H, '#fffaf0', 0.05); const L = text.split('\n'); words(c, L, W / 2, H / 2, Math.min(H * (L.length > 1 ? 0.36 : 0.48), W * 0.19), '#c22e2a'); }, { res: 512, pos: [0, 0.77, 0.024] });
  return { root };
}
function classE(S) {
  const R = { set: rooms.classroom(S, { desks: 'none', text: 'today:\nout loud' }) };
  R.set.teacherDesk.visible = true;
  R.kids = [['kidA', -1.35, 'unfair!!', 0.75], ['kidB', 0, 'this is\ncruel', 0.92], ['kidC', 1.35, 'why?!', 0.7]].map(([who, x, text, w]) => {
    const k = cast(who); add(S, k); const s = protestSign(S, text, w); return { k, x, s };
  });
  // the desk the scientists hide behind
  mesh(geo.rbox(3.6, 0.7, 0.4, 0.05), toon(0x9a6240), { parent: S.scene, pos: [0, 0.35, -0.75] });
  R.sci = [['sciA', -0.68], ['sciB', 0.68]].map(([who, x]) => { const k = cast(who); add(S, k); return { k, x }; });
  R.learn = group({ parent: S.scene, pos: [0, 0, -0.55] });
  card(R.learn, 1.2, 0.42, (c, w, h) => { rbg(c, w, h, '#fffdf6', 0.18, '#3fae6a'); words(c, ['“learning”'], w / 2, h / 2, h * 0.52, '#14461f'); }, { res: 640 });
  return R;
}
function protest(R, t, sciUp, drop = 0) {
  R.kids.forEach(({ k, x, s }, i) => {
    const pump = Math.abs(Math.sin(t * 6 + i * 1.9));
    k.reset(t).idle(t); k.p.x = x; k.p.z = 0.35; k.p.yaw = -x * 0.08; k.p.scale = 1.05;
    k.gesture('holdR'); k.mood([[0, i === 1 ? 'angry' : 'annoyed'], [E8.cruel - 0.1 + i * 0.08, i === 2 ? 'sob' : 'angry']], t);
    k.p.handR = [-0.24, 0.3 + 0.12 * pump, 0.24]; k.p.handL = [0.3, 0.45 + 0.14 * (1 - pump), 0.1]; k.p.gripL = 'fist';
    k.p.bounce += 0.06 * pump; k.talkAuto(t, 1); if (i === 2) k.p.tears = 1; k.apply();
    const h = k.handWorld('R'); s.root.position.set(h.x + 0.04, h.y - 0.05 - 0.22 * drop, h.z + 0.06); s.root.rotation.z = 0.1 * Math.sin(t * 6 + i * 1.9) - (i - 1) * 0.06;
  });
  R.sci.forEach(({ k, x }, i) => {
    const u = sciUp(i);
    k.reset(t).idle(t); k.p.x = x; k.p.z = -1.12; k.p.y = lerp(-0.9, 0.34, u); k.p.scale = 1.05; k.p.yaw = -x * 0.1;
    k.gesture(i ? 'thumbsUp' : 'holdL'); k.mood([[0, 'pleased'], [F8.learn + i * 0.1, 'grin']], t);
    if (i === 0) k.p.handR = [-0.34, 0.45, 0.25], k.p.gripR = 'thumb';
    k.nod(t, F8.learn + 0.25, 2); k.apply(); k.root.visible = u > 0.01;
  });
}

const s38 = [
  { id: '3.8a', start: T38a, build: classA,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.5 - 0.4 * push, 2.0 - 0.25 * push, 6.6 - 1.2 * push], [0, 0.93, -0.2], 32);
      const n = 44 + [A8.why, A8.why + 1.3, A8.patience - 0.4, A8.patience + 0.3].filter((w) => t >= w).length - 1;
      R.pairs.forEach((p, i) => {
        const k = seatK(p, t);
        if (i === 0) { k.mood([[0, 'confused'], [A8.patience, 'sly'], [A8.patience + 0.6, 'confused']], t); k.pose([[0, 'rest'], [A8.why - 0.2, 'raiseR']], t, 0.2); k.talkAuto(t, [A8.why, A8.why + 1.3, A8.patience - 0.4, A8.patience + 0.3].some((w) => t > w && t < w + 0.45) ? 1 : 0); k.p.bounce += 0.05 * bump(t, A8.patience + 0.3, 0.3); }
          else { k.mood([[0, ['', 'thinking', 'happy', 'neutral'][i]], [1.6 + i * 0.5, ['', 'happy', 'thinking', 'wow'][i]]], t); k.gesture(i === 1 ? 'chin' : 'rest'); k.nod(t, 0.8 + i * 0.9, 2); }
        k.lookAt([p.bx, 0.95, p.z + 0.2], 0.75); k.apply();
        const b = p.bot; b.reset(t).idle(t); b.p.x = p.bx; b.p.z = p.z + 0.2; b.p.y = 0.44; b.p.yaw = -p.side * 0.8; b.lookAt([p.x, 0.9, p.z + 0.2], 0.8);
        b.p.eyes = i === 0 && t > A8.patience - 0.1 ? 'happy' : 'pill'; b.p.talk = 0.4 * (0.5 + 0.5 * Math.sin(t * 13 + i * 2)) * (hash(i + Math.floor(t * 1.3)) > 0.4 ? 1 : 0); if (i === 0) b.nod(t, A8.why + 0.5); b.apply();
      });
      const q = proj(S, R.pairs[0].k.headWorld(0, 0.45, 0));
      ui.bubble(S, t, { text: 'why?', at: R.pairs[0].k.headWorld(-0.1, 0.35, 0), t0: A8.why, size: 54 });
      S.ov.label({ text: `why? ×${n}`, x: 1360, y: 185, size: 100, t, t0: A8.tutor, arrowTo: [q[0] + 90, q[1] - 40], arrowFrom: [-190, 50], bend: 0.2 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [A8.why, 'bubble_pop'], [A8.why + 0.55, 'bot_talk'], [A8.tutor, 'pop'], [A8.why + 1.3, 'blip'], [A8.patience - 0.4, 'blip', { pitch: 2 }], [A8.patience + 0.3, 'blip', { pitch: 4 }]],
    doc: { visual: 'A sunny classroom: a small graduation-capped bot hovers at every desk. A girl asks “why?” again and again (“why? ×47”); her bot just keeps smiling.', acting: 'Hand up, asking, a sly test-the-limits look; the bot nods with happy eyes.',
      camera: 'Wide, slow push-in.', env: 'Yellow classroom, blackboard, alphabet banner.', audio: 'Bubble pop, chirps and rising blips for the count.', transition: 'Cut close on “one that knows”.' } },
  { id: '3.8b', start: T38b, build: classB,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.05, 1.3, 4.0 - 0.45 * push], [0.05, 1.02, 0.35], 30);
      const k = seatK(R.p, t, 0.3);
      k.mood([[0, 'cry'], [B8.pizza + 0.15, 'confused'], [B8.pizza + 0.75, 'thinking'], [B8.bulb + 0.12, 'wow']], t);
      k.p.tears = 1 - tw(t, B8.pizza, B8.pizza + 0.5, 0, 1);
      k.pose([[0, 'cheeks'], [B8.pizza + 0.2, 'rest'], [B8.bulb + 0.15, 'up']], t, 0.2);
      if (t > B8.pizza) k.lookAt([0.62, 1.22, 0.9], 0.8); else k.p.headPitch += 0.15;
      k.p.bounce += 0.02 * Math.sin(t * 22) * (t < B8.pizza ? 1 : 0); k.jump(t, B8.bulb + 0.15, 0.08, 0.35); k.apply();
      const b = R.bot; b.reset(t).idle(t); b.p.x = 1.42; b.p.z = 0.2; b.p.y = 0.45; b.p.yaw = -0.6; b.lookAt([-0.55, 0.9, 0.5], 0.6); b.p.eyes = t > B8.bulb ? 'happy' : 'pill'; b.pointAt([0.9, 1.0, 0.45], 'R'); b.apply();
      R.card.setPop(1 + 0.06 * bump(t, B8.pizza, 0.3) + 0.06 * bump(t, B8.bulb, 0.3));
      R.card.draw((c, w, h) => fracCard(c, w, h, t), t);
      S.ov.label({ text: 'wow', x: 330, y: 330, size: 110, t, t0: B8.bulb + 0.25, arrowTo: proj(S, k.headWorld(-0.33, 0.18, 0)), arrowFrom: [60, 75], bend: 0.25 });
    },
    sfx: [[0, 'squeak', { gain: -6 }], [0.5, 'squeak', { gain: -8, pitch: -3 }], [B8.pizza, 'pop'], [B8.pizza + 0.55, 'slide', { gain: -10 }], [B8.bulb, 'ding'], [B8.bulb + 0.15, 'sparkle', { gain: -6 }]],
    doc: { visual: 'Close on a boy crying over “1/2 + 1/3 = ?”. The bot’s card turns it into pizza pieces that slide together into 5/6, then a lightbulb.', acting: 'Sobbing with his cheeks in his hands → puzzled → thinking → arms up, “wow”.',
      camera: 'Close two-shot, gentle push-in.', env: 'Classroom.', audio: 'Sniffles, pop, slide, a ding.', transition: 'Cut to another desk on “The catch”.' } },
  { id: '3.8c', start: T38c, build: classC,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), cool = t > C8.back + 0.32;
      S.stage.cam([0.35 - 0.1 * push, 1.1 + 0.1 * push, 4.2 - 0.45 * push], [0.22, 0.77, 0.3], 30);
      const lean = tw(t, C8.back + 0.3, C8.back + 0.65, 0, 1, ease.outBack);
      const k = cool ? R.cool : R.p.k; R.cool.root.visible = cool; R.p.k.root.visible = !cool;
      seatK({ k, x: R.p.x, z: R.p.z }, t, 0.15);
      k.mood([[0, 'sly'], [C8.done, 'suspicious'], [C8.back, 'grin'], [C8.back + 0.4, 'smug']], t);
      const u = tw(t, C8.slide - 0.3, C8.slide + 0.25, 0, 1, ease.inOut), v = tw(t, C8.back, C8.back + 0.3, 0, 1, ease.inOut);
      k.gesture('rest');
      const slideHand = [0.14 + 0.2 * u, 0.5, 0.55];
      if (t < C8.done) k.p.handWorldL = slideHand;
      k.p.lookX = kf(t, [[0, -0.6], [C8.slide - 0.1, 0.8], [C8.done, -0.7], [C8.done + 0.3, 0.8], [C8.back + 0.3, 0]]);
      if (cool) { k.pose([[0, 'rest'], [C8.back + 0.32, 'cross']], t, 0.2); k.p.lean = -0.25 * lean; k.p.headRoll += 0.08 * lean; }
      k.apply();
      const b = R.bot; b.reset(t).idle(t); b.p.x = 1.12; b.p.z = 0.45; b.p.y = -0.05; b.p.yaw = -0.6; b.lookAt([0.4, 0.5, 0.8], 0.8);
      const work = t > C8.done && t < C8.back;
      b.p.eyes = work ? 'wide' : t >= C8.back ? 'happy' : 'pill';
      if (work) { b.p.handR = [-0.26 + 0.07 * Math.sin(t * 60), 0.34, 0.26]; b.p.handL = [0.26 + 0.07 * Math.cos(t * 55), 0.34, 0.26]; }
      b.apply();
      // the paper: under the desk → bot → proudly on top
      const A = [-0.02, 0.45, 0.66], B = [0.6, 0.42, 0.76], C = [0.66, 0.98, 0.85];
      const p = v > 0 ? [lerp(B[0], C[0], v), lerp(B[1], C[1], v), lerp(B[2], C[2], v)] : [lerp(A[0], B[0], u), A[1] + 0.02 * Math.sin(t * 50) * (work ? 1 : 0), lerp(A[2], B[2], u)];
      R.hw.position.set(...p); R.hw.rotation.set(-0.25 * (1 - v), 0, lerp(0.12, -0.08, v)); R.hw.scale.setScalar(lerp(0.75, 1.15, v));
      R.blank.visible = t < C8.back; R.done.visible = t >= C8.back;
      if (work) for (let i = 0; i < 5; i++) { const q = proj(S, [p[0] + 0.22 * Math.sin(t * 23 + i * 1.7), p[1] + 0.2 * Math.cos(t * 31 + i * 2.3), p[2]]); S.ov.add((c) => ui.drawIcon(c, 'sparkle', q[0], q[1], 46, '#ffd166', { t })); }
      S.ov.label({ text: 'the catch', x: 1000, y: 170, size: 100, t, t0: Math.max(0.15, C8.label), arrowTo: proj(S, [p[0] - 0.14, p[1] + 0.22 * R.hw.scale.x, p[2]]), arrowFrom: [210, 55], bend: 0.25 });
    },
    sfx: [[C8.slide - 0.3, 'paper'], [C8.done, 'scribble'], [C8.done + 0.2, 'scribble', { pitch: 4 }], [C8.back, 'success'], [C8.label, 'pop'], [C8.back + 0.32, 'swish'], [C8.back + 0.5, 'ding', { pitch: 5 }]],
    doc: { visual: 'Another kid sneaks his homework under the desk to the bot. Half a second of scribbling later it rises with a huge red “A+”; the kid leans back in sunglasses. Label: “the catch”.', acting: 'Shifty eyes → a check left and right → grin → smug, arms crossed, shades on.',
      camera: 'Low medium shot so the hand-off under the desk is visible.', env: 'Classroom.', audio: 'Paper, frantic scribbling, a success arpeggio.', transition: 'Cut to the front of the class.' } },
  { id: '3.8d', start: T38d, build: classD,
    update(S, t, R) {
      const { kid: k, teacher: tc } = R, two = t >= D8.stand, three = t >= D8.expl;
      if (!two) { const p = tw(t, 0, D8.stand, 0, 1, ease.out); S.stage.cam([0.2, 1.75 - 0.1 * p, 6.3 - 0.6 * p], [0.05, 0.98, -1.2], 32); }
      else if (!three) { const p = tw(t, D8.stand, D8.expl, 0, 1, ease.out); S.stage.cam([0.4, 1.35, 3.9 - 0.45 * p], [0.35, 0.92, -1.6], 32); }
      else { const p = tw(t, D8.expl, S.dur, 0, 1, ease.out); S.stage.cam([-0.1, 1.2, 1.35 - 0.3 * p], [-0.25, 1.0, -1.8], 27); }
      const stage = two ? 1 : 0;
      k.reset(t).idle(t); k.p.scale = 1.12;
      if (t < D8.cant) k.walkBetween(t, 0.1, D8.cant - 0.15, [-1.6, -0.3], [-0.3, -1.8], { cycles: 3 }); else { k.p.x = -0.3; k.p.z = -1.8; }
      const shake = two ? 1 : 0;
      k.p.yaw = t < D8.cant - 0.15 ? k.p.yaw : 0.05;
      if (shake) { const s = Math.sin(t * 34); k.p.footL = [0.11 - 0.035 * s, 0, 0]; k.p.footR = [-0.11 + 0.035 * s, 0, 0]; k.p.x += 0.008 * s; k.p.bounce -= 0.025 * Math.abs(s); }
      k.mood([[0, 'worried'], [D8.cant, 'awkward'], [D8.stand, 'scared'], [D8.up + 0.7, 'awkward'], [D8.expl, 'worried'], [D8.mouth, 'sheepish']], t);
      k.pose([[0, 'rest'], [D8.cant, 'hugSelf'], [D8.expl + 0.5, 'scratch']], t, 0.3);
      k.p.sweat = two ? 1 : 0; k.talkAuto(t, t > D8.expl + 0.45 && t < D8.mouth + 0.4 ? 0.7 : 0);
      if (two && !three) k.p.lookX = 0.7 * Math.sin((t - D8.stand) * 3.2);
      k.apply();
      tc.reset(t).idle(t); tc.p.x = -2.05; tc.p.z = -1.2; tc.p.yaw = 0.95; tc.gesture('write'); tc.lookAt([-0.3, 0.8, -1.8], 0.7); tc.mood([[0, 'neutral'], [D8.grade, 'thinking'], [D8.up, 'pleased']], t);
      tc.p.handR[0] += 0.03 * Math.sin(t * 14) * bump(t, D8.grade, 0.9); tc.apply();
      const h = tc.handWorld('L'); R.clip.position.set(h.x, h.y + 0.1, h.z + 0.04); R.clip.rotation.set(-0.3, 0.95, 0);
      R.bots.forEach(({ b, x }, i) => { b.reset(t).idle(t); b.p.x = x; b.p.z = 0; b.p.y = 0.06 + 0.03 * Math.sin(t * 2 + i); b.p.yaw = -0.45; b.p.ring = 0; b.lookAt([-0.3, 0.8, -1.8], 0.6); if (i === 0) { b.wave(t, D8.stand + 0.2, 'R', 9); b.p.eyes = 'happy'; } b.apply(); });
      R.spot.root.visible = stage === 1; R.spot.aim(-0.3, -1.8); R.spot.setIntensity(tw(t, D8.stand, D8.stand + 0.15, 0, 1));
      if (two) { const q = proj(S, k.headWorld(0, -0.15, 0)); ui.spotMask(S, { cx: q[0], cy: q[1], r: three ? 560 : 430, alpha: three ? 0.55 : 0.32 }); }
      if (two && !three) { const q = proj(S, [1.42, 0.68, -0.9]); S.ov.label({ text: 'no robots', x: 1480, y: 250, size: 104, t, t0: D8.up, arrowTo: [q[0] + 30, q[1] - 60], arrowFrom: [20, 80], bend: 0.2 }); }
      if (three) ui.bubble(S, t, { text: 'so… a fraction is… uh…', at: k.headWorld(-0.2, 0.3, 0), t0: D8.expl + 0.45, size: 54, type: 18 });
    },
    sfx: [[0, 'footstep', { n: 4 }], [D8.grade, 'scribble', { gain: -6 }], [D8.stand, 'clunk'], [D8.stand + 0.1, 'wobble', { gain: -10 }], [D8.up, 'pop', { pan: 0.4 }], [D8.expl, 'whoosh', { gain: -6 }], [D8.expl + 0.4, 'gulp'], [D8.mouth + 0.5, 'cricket']],
    doc: { visual: 'One kid alone at a blackboard that says “explain fractions. out loud.” A spotlight snaps on; his knees knock. The tutor bots wait in a box marked “bot parking”, one waving. Label: “no robots”. Then a close-up as he tries to talk.',
      acting: 'Reluctant walk → terrified, eyes darting → sweating, scratching his head, “so… a fraction is… uh…”.', camera: 'Wide, then a cut to a medium under the spotlight, then a close-up.', env: 'Classroom, teacher with clipboard at the side.', audio: 'Footsteps, pencil, spotlight clunk, gulp and a cricket.', transition: 'Hard cut to a protest.' } },
  { id: '3.8e', start: T38e, build: classE,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.5 + 0.2 * push, 1.15, 5.3 - 0.35 * push], [0, 0.95, 0], 32);
      R.learn.visible = false; protest(R, t, () => 0);
    },
    sfx: [[0, 'whoosh'], [0.05, 'crowd_gasp', { gain: -8, pitch: 7 }], [E8.cruel, 'impact', { gain: -10 }], [E8.cruel + 0.4, 'squeak']],
    doc: { visual: 'Three kids march on the spot with hand-made signs: “unfair!!”, “this is cruel”, “why?!”.', acting: 'Fists pumping, shouting; one in floods of tears.', camera: 'Low front shot, slow push-in.', env: 'Classroom.', audio: 'Little uproar and a thump on “cruel”.', transition: 'The camera pulls up and back.' } },
  { id: '3.8f', start: T38f, build: classE,
    update(S, t, R) {
      const r = tw(t, 0, 0.6, 0, 1, ease.inOut), push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.3 + 0.3 * r, 1.15 + 0.6 * r, 4.95 + 1.05 * r - 0.3 * push], [0, 0.95 + 0.34 * r, -0.2], 32);
      const up = (i) => tw(t, 0.12 + i * 0.12, 0.55 + i * 0.12, 0, 1, ease.outBack);
      protest(R, S.T - T38e, up, r);
      R.learn.visible = t > 0.35; R.learn.position.y = lerp(0.5, 2.42, tw(t, 0.4, F8.learn, 0, 1, ease.outBack)); R.learn.rotation.z = 0.04 * wobble(t, F8.learn, 6, 4);
      R.sci.forEach(({ k }, i) => { k.reset(t).idle(t); });
      R.sci.forEach(({ k, x }, i) => { const u = up(i); k.p.x = x * 1.02; k.p.z = -1.12; k.p.y = lerp(-0.9, 0.7, u); k.p.scale = 1.05; k.p.yaw = -x * 0.12; k.mood([[0, 'pleased'], [F8.learn + i * 0.1, 'grin']], t); k.gesture('rest'); if (i === 0) { k.p.handR = [-0.38, 0.5, 0.22]; k.p.gripR = 'thumb'; k.p.handL = [0.3, 0.72, 0.3]; } else { k.p.handL = [0.38, 0.5, 0.22]; k.p.gripL = 'thumb'; k.p.handR = [-0.3, 0.72, 0.3]; } k.nod(t, F8.learn + 0.2, 2); k.apply(); });
    },
    sfx: [[0.12, 'boing', { gain: -6, pan: -0.4 }], [0.24, 'boing', { gain: -6, pan: 0.4, pitch: 3 }], [F8.learn, 'ding'], [F8.learn + 0.15, 'rimshot', { gain: -4 }]],
    doc: { visual: 'Two scientists pop up behind the protest, holding up a tidy sign “learning” and giving thumbs up.', acting: 'Beaming, nodding; the kids keep fuming.', camera: 'Pull up and back to fit them in.', env: 'Classroom.', audio: 'Two boings, ding, rimshot.', transition: 'Cut on “And your daily routine”.' } },
];

// ═════════ 3.9 · routine ═════════
const T39b = at('3.9', 'Your', 2) - 0.12, T39c = at('3.9', 'Dinner') - 0.14, T39d = at('3.9', 'Your assistant') - 0.09, T39e = at('3.9', 'and has') - 0.12, T310a = at('3.10', 'To') - 0.15;
const A9 = { brush: 0.35, toast: 0.85, shoes: at('3.9', 'routine') - T39a, door: at('3.9', 'routine') - T39a + 0.45, stamp: at('3.9', 'Optimized') - T39a };
const B9 = { tet: at('3.9', 'Tetris') - T39b };
const C9 = { there: at('3.9', 'up') - T39c, grr: at('3.9', 'were') - T39c };
const D9 = { eat: at('3.9', 'pizza') - T39d - 0.12, thu: at('3.9', 'Thursday') - T39d };
const E9 = { nine: 0.25, salad: at('3.9', 'scheduled') - T39e, regret: at('3.9', 'regret') - T39e };

function beltSet(S) {
  const R = { set: cyc(S, { color: 'mint', shadowSize: 6 }), h: cast('mango', { shoe: 0xffffff }) }; add(S, R.h);
  mesh(geo.rbox(7, 0.2, 0.9, 0.08), toon(0x3a3f55), { parent: S.scene, pos: [0, 0.1, 0] });
  for (const z of [-0.47, 0.47]) mesh(geo.rbox(7.1, 0.12, 0.08, 0.03), toon(0xffc83d), { parent: S.scene, pos: [0, 0.16, z] });
  R.treads = Array.from({ length: 16 }, (_, i) => mesh(geo.box(0.07, 0.012, 0.86), toon(0x59607e), { parent: S.scene, pos: [0, 0.205, 0], cast: false }));
  R.brush = group({ parent: S.scene });
  mesh(geo.rbox(0.44, 0.06, 0.06, 0.025), toon(0x3d8ee8), { parent: R.brush, pos: [-0.16, 0, 0] });
  mesh(geo.rbox(0.13, 0.09, 0.07, 0.02), toon(0xffffff), { parent: R.brush, pos: [0.04, -0.05, 0] });
  R.arm = mesh(geo.cyl(0.035, 0.035, 2.4, 8), toon(0x9aa3c7), { parent: S.scene });
  R.toaster = group({ parent: S.scene, pos: [-0.05, 0.62, -0.85] });
  mesh(geo.rbox(0.42, 1.25, 0.34, 0.06), toon(0xfbf7ef), { parent: R.toaster, pos: [0, -0.02, 0] });
  mesh(geo.rbox(0.44, 0.3, 0.36, 0.08), toon(0xef6f6c, { spec: 0.4 }), { parent: R.toaster, pos: [0, 0.7, 0] });
  for (const x of [-0.09, 0.09]) mesh(geo.rbox(0.05, 0.02, 0.26, 0.008), toon(0x2a2438), { parent: R.toaster, pos: [x, 0.855, 0] });
  card(R.toaster, 0.24, 0.18, (c, w, hh) => { rbg(c, w, hh, NAVY, 0.3); drawFace(c, w / 2, hh / 2, w * 0.9, {}); }, { res: 128, pos: [0, 0.7, 0.19], flat: 1 });
  R.toast = group({ parent: S.scene });
  mesh(geo.rbox(0.23, 0.23, 0.05, 0.05), toon(0xc98a42), { parent: R.toast }); mesh(geo.rbox(0.18, 0.18, 0.056, 0.04), toon(0xf6d59a), { parent: R.toast });
  R.shoes = [-1, 1].map(() => { const g = group({ parent: S.scene }); mesh(geo.rbox(0.2, 0.13, 0.32, 0.06), toon(0xe8453c, { spec: 0.3 }), { parent: g, pos: [0, 0.065, 0] }); mesh(geo.rbox(0.21, 0.045, 0.33, 0.02), toon(0xffffff), { parent: g, pos: [0, 0.02, 0] }); return g; });
  const fr = group({ parent: S.scene, pos: [1.95, 0, -0.55] });
  for (const x of [-0.55, 0.55]) mesh(geo.rbox(0.12, 2.0, 0.14, 0.03), toon(0x9a6240), { parent: fr, pos: [x, 1.0, 0] });
  mesh(geo.rbox(1.22, 0.12, 0.14, 0.03), toon(0x9a6240), { parent: fr, pos: [0, 2.0, 0] });
  mesh(geo.plane(0.98, 1.92), toon(0xffe9a0, { flat: 1, rim: 0 }), { parent: fr, pos: [0, 0.97, -0.05], cast: false });
  R.leaf = group({ parent: fr, pos: [-0.49, 0, 0.02] });
  mesh(geo.rbox(0.98, 1.9, 0.07, 0.02), toon(0x3d8ee8), { parent: R.leaf, pos: [0.49, 0.96, 0] });
  mesh(geo.sphere(0.05), toon(0xffc83d, { spec: 0.5 }), { parent: R.leaf, pos: [0.84, 0.95, 0.07] });
  return R;
}
/** the home used by 3.9c-e */
function home(S, o = {}) {
  const rm = rooms.room(S, { w: 11, wallZ: -1.8, wall: o.wall ?? 0xf0a878, wall2: 0xe09468, floor: 'wood', baseboard: 0x7a4a2a, light: { focus: [0, 0.6, 0], size: 4.5 } });
  const R = { rm, h: cast('mango') }; add(S, R.h);
  rm.addToWall(rooms.windowWall({ view: o.view ?? 'sunset', w: 1.1, h: 1.1 }), 0.9, 1.65);
  R.fridge = rooms.fridge({ parent: S.scene, pos: [-1.95, 0, -1.3] });
  rooms.plant({ parent: S.scene, pos: [2.5, 0, -1.3], kind: 'tall', scale: 1.1 });
  rooms.rug({ parent: S.scene, pos: [0, 0.005, 0.3], w: 3, d: 2, color: 0x6f7fd9, color2: 0x8f9fe9 });
  return R;
}
function dinnerSet(S) {
  const R = home(S); R.drone = new Drone({ parent: S.scene });
  R.plate = group({ parent: S.scene });
  P.plate({ parent: R.plate, r: 0.24 }); P.burger({ parent: R.plate, pos: [0, 0.02, 0], scale: 1.5 });
  R.wires = [-1, 1].map(() => mesh(geo.cyl(0.006, 0.006, 1, 5), toon(0x5a6480), { parent: S.scene, cast: false }));
  return R;
}
function pizzaSet(S) {
  const R = home(S);
  const g = R.slice = group({ parent: S.scene });
  const tri = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, h / 2); s.lineTo(w / 2, h / 2); s.lineTo(0, -h / 2); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }); };
  mesh(tri(0.66, 0.9, 0.04), toon(0xffc84a), { parent: g });
  mesh(geo.capsule(0.065, 0.64), toon(0xd98f3e), { parent: g, pos: [0, 0.47, 0.03], rot: [0, 0, PI / 2] });
  for (const [x, y, r] of [[-0.12, 0.24, 0.07], [0.14, 0.18, 0.065], [0, -0.02, 0.07], [-0.03, -0.24, 0.04]]) mesh(geo.cyl(r, r, 0.02, 20), toon(0xd0392e), { parent: g, pos: [x, y, 0.065], rot: [PI / 2, 0, 0] });
  return R;
}
function regretSet(S) {
  const R = home(S, { view: 'day', wall: 0x9fc7d8 });
  R.fridge.root.position.set(-1.35, 0, -1.3);
  return R;
}
/** falling-block week: plain one-column rectangles */
const COLS = ['mon', 'tue', 'wed', 'thu', 'fri'], BK = [
  // col, row (0 = bottom), rows, label, colour, land time (fraction of tetris time)
  [0, 0, 1, 'gym', '#ef6f6c', -1], [1, 0, 2, 'work', '#6f7fd9', -1], [3, 0, 1, 'walk', '#3fae6a', -1], [4, 0, 2, 'focus', '#9b5de5', -1],
  [0, 1, 2, 'work', '#2fbfae', 0.22], [3, 1, 1, 'lunch', '#f08a52', 0.42], [4, 2, 1, 'dinner', '#ef6f6c', 0.74], [1, 2, 1, 'call mom', '#3fae6a', 0.82], [3, 2, 1, 'read', '#6f7fd9', 0.9],
  [2, 0, 3, 'nap', '#ffb52e', 1.0],
];
function drawBlocks(c, t) {
  const x0 = 640, y0 = 90, W2 = 1190, H2 = 900, cw = (W2 - 40) / 5, rh = 245, base = y0 + H2 - 20;
  c.save(); c.fillStyle = NAVY; c.beginPath(); c.roundRect(x0, y0, W2, H2, 40); c.fill(); c.strokeStyle = MINT; c.lineWidth = 8; c.stroke();
  COLS.forEach((d, i) => { words(c, [d], x0 + 20 + cw * (i + 0.5), y0 + 55, 50, MINT); c.strokeStyle = 'rgba(99,245,225,0.14)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 20 + cw * i, y0 + 100); c.lineTo(x0 + 20 + cw * i, base); c.stroke(); });
  const last = B9.tet, clear = last + 0.3, sh = ease.inOut(clamp((t - clear) / 0.22));
  for (const [col, row, n, label, color, land] of BK) {
    const tl = land < 0 ? -1 : land * last, u = land < 0 ? 1 : clamp((t - (tl - 0.3)) / 0.3);
    if (u <= 0) continue;
    let r0 = row, len = n;
    if (t >= clear && row === 0) { if (n === 1) continue; len = n - 1; r0 = 0; }   // the bottom row goes
    else if (t >= clear) r0 = row - sh;
    const x = x0 + 20 + col * cw, yb = base - r0 * rh, fall = (1 - ease.in(u)) * (base - y0 - 110), sq = land < 0 ? 0 : bump(t, tl, 0.16) * 8;
    c.fillStyle = color; c.beginPath(); c.roundRect(x + 5 - sq / 2, yb - len * rh + 5 - fall + sq, cw - 10 + sq, len * rh - 10 - sq, 18); c.fill();
    words(c, [label], x + cw / 2, yb - len * rh / 2 - fall, 40, '#fff');
  }
  const fl = bump(t, last + 0.04, 0.34);
  if (fl > 0) { c.globalAlpha = Math.min(1, fl * 1.3); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x0 + 16, base - rh, W2 - 32, rh, 20); c.fill(); c.globalAlpha = 1; }
  c.restore();
}
function weekTag(c, x, y, k, when, what, color) {
  if (k <= 0.01) return; c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = color; c.beginPath(); c.roundRect(-330, -68, 660, 136, 34); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 7; c.stroke(); words(c, [`${when} — ${what}`], 0, 4, 62, '#fff'); c.restore();
}

const s39 = [
  { id: '3.9a', start: T39a, build: beltSet,
    update(S, t, R) {
      const h = R.h, u = tw(t, 0, S.dur, 0, 1), x = lerp(-1.35, 1.0, u);
      S.stage.cam([x * 0.45 + 0.35, 1.35, 4.5], [x * 0.45 + 0.15, 1.0, 0], 32);
      R.treads.forEach((m, i) => { m.position.x = -3.3 + ((i * 0.42 + t * 0.76) % 6.6); });
      h.reset(t).idle(t); h.p.x = x; h.p.y = 0.2; h.p.yaw = 0.15;
      h.mood([[0, 'sleepy'], [A9.brush + 0.05, 'surprise'], [A9.brush + 0.3, 'grin'], [A9.toast + 0.1, 'wow'], [A9.shoes + 0.1, 'surprise'], [A9.door, 'pleased'], [A9.stamp + 0.3, 'deadpan']], t);
      h.gesture('rest');
      const hold = tw(t, A9.toast - 0.2, A9.toast, 0, 1);
      if (hold > 0) { h.p.handL = [0.34, lerp(0.05, 0.3, hold), 0.24]; h.p.gripL = 'fist'; }
      h.p.squash += 0.05 * (bump(t, A9.toast, 0.2) + bump(t, A9.shoes, 0.25)); h.p.bounce += 0.1 * bump(t, A9.shoes - 0.05, 0.25);
      h.apply();
      const mouth = h.headWorld(0, -0.17, 0.4), bi = tw(t, A9.brush - 0.25, A9.brush, 0, 1, ease.out), bo = tw(t, A9.brush + 0.3, A9.brush + 0.55, 0, 1, ease.in);
      R.brush.position.set(mouth.x - 0.02 + 0.05 * Math.sin(t * 50) * (t > A9.brush && t < A9.brush + 0.3 ? 1 : 0), mouth.y + 1.4 * (1 - bi) + 1.4 * bo, mouth.z + 0.05);
      R.arm.position.set(R.brush.position.x - 0.36, R.brush.position.y + 1.2, R.brush.position.z);
      const hl = h.handWorld('L'), tu = tw(t, A9.toast - 0.28, A9.toast, 0, 1);
      R.toast.visible = t > A9.toast - 0.28; R.toast.position.set(lerp(-0.05, hl.x, tu), lerp(1.4, hl.y + 0.12, tu) + 0.6 * Math.sin(tu * PI), lerp(-0.85, hl.z + 0.05, tu)); R.toast.rotation.z = (1 - tu) * 5;
      R.toaster.position.y = 0.62 - 0.06 * bump(t, A9.toast - 0.3, 0.2);
      R.shoes.forEach((g, i) => { const sx = i ? 0.13 : -0.13, v = tw(t, A9.shoes - 0.3 + i * 0.07, A9.shoes + i * 0.07, 0, 1, ease.out); g.position.set(x + sx * Math.cos(0.15) + (i ? 1 : -1) * 1.5 * (1 - v), 0.2, 0.07 + 0.35 * (1 - v)); g.rotation.y = 0.15; g.visible = t > A9.shoes - 0.3; });
      R.leaf.rotation.y = -1.9 * tw(t, A9.door, A9.door + 0.35, 0, 1, ease.outBack);
      [[A9.brush, 480], [A9.toast, 660], [A9.shoes, 840], [A9.door, 1020]].forEach(([t0, px]) => { const k = pop(t, t0 + 0.08, 0.25); if (k > 0.01) S.ov.add((c) => { c.save(); c.translate(px, 150); c.scale(k, k); c.fillStyle = '#2fa85a'; c.beginPath(); c.arc(0, 0, 58, 0, 7); c.fill(); ui.drawIcon(c, 'check', 0, 0, 84, '#fff'); c.restore(); }); });
      ui.stamp(S, t, { text: 'optimized', x: 500, y: 390, t0: A9.stamp, rot: -0.09, size: 120 });
    },
    sfx: [[A9.brush, 'tick'], [A9.brush + 0.05, 'servo', { gain: -8 }], [A9.toast, 'tick'], [A9.toast - 0.26, 'boing', { gain: -8 }], [A9.shoes, 'tick'], [A9.shoes, 'pat'], [A9.door, 'door_open'], [A9.stamp + 0.14, 'stamp']],
    doc: { visual: 'Mango’s morning is a conveyor belt: a toothbrush swoops down, toast flies into his hand, red shoes slide onto his feet, the front door swings open – tick, tick, tick, tick. Stamp: “optimized”.', acting: 'Sleepy → startled at each delivery → pleased → flat deadpan.',
      camera: 'Lateral track with the belt.', env: 'Mint studio, belt, toaster post, door.', audio: 'Metronomic ticks, a boing, a door, stamp thud.', transition: 'Cut to the calendar.' } },
  { id: '3.9b', start: T39b,
    build(S) { const R = { set: cyc(S, 'lilac'), h: cast('mango') }; add(S, R.h); return R; },
    update(S, t, R) {
      const h = R.h, push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0, 1.15, 4.7 - 0.3 * push], [0, 0.98, 0], 30);
      const q = S.stage.screenToWorld(320, 900, 4.3);
      h.reset(t).idle(t); h.p.x = q.x; h.p.z = q.z; h.p.yaw = 0.5;
      h.mood([[0, 'thinking'], [B9.tet * 0.45, 'wow'], [B9.tet + 0.05, 'shock'], [B9.tet + 0.45, 'love']], t);
      h.pose([[0, 'chin'], [B9.tet + 0.1, 'cheer']], t, 0.2); h.lookAt([1.2, 1.3, 1], 0.7); h.jump(t, B9.tet + 0.1, 0.2, 0.45); h.apply();
      S.ov.add((c) => drawBlocks(c, t));
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [B9.tet * 0.22, 'clunk', { gain: -10, pitch: 6 }], [B9.tet * 0.42, 'clunk', { gain: -10, pitch: 7 }], [B9.tet * 0.6, 'clunk', { gain: -10, pitch: 8 }], [B9.tet * 0.82, 'clunk', { gain: -10, pitch: 9 }], [B9.tet, 'clunk', { gain: -8 }], [B9.tet + 0.04, 'ding'], [B9.tet + 0.3, 'success', { gain: -5 }]],
    doc: { visual: 'A huge week calendar: plain coloured blocks (“gym”, “lunch”, “nap”, “call mom”) drop and slot together without a single gap; the full bottom row flashes and clears.', acting: 'Mango watches, chin in hand → wide-eyed → cheers and hops → in love.',
      camera: 'Straight on, slight push-in.', env: 'Lilac studio.', audio: 'Soft clunks, a ding, a rising arpeggio.', transition: 'Cut home on “Dinner”.' } },
  { id: '3.9c', start: T39c, build: dinnerSet,
    update(S, t, R) {
      const { h, drone: d } = R, push = tw(t, 0, S.dur, 0, 1, ease.out), down = tw(t, 0.05, C9.there + 0.1, 0, 1, ease.out);
      S.stage.cam([0.55 - 0.15 * push, 1.2, 4.25 - 0.35 * push], [0.1, 0.93, 0.2], 30);
      R.fridge.screen.face(t, { size: 0.7, glow: 0.2 });
      const py = lerp(2.5, 0.82, down) + 0.015 * Math.sin(t * 7), px = 0.36, pz = 0.82;
      R.plate.position.set(px, py, pz);
      d.reset(t); d.p.x = px; d.p.y = py + 0.9; d.p.z = pz; d.p.scale = 0.85; d.apply();
      R.wires.forEach((w, i) => { w.position.set(px + (i ? 0.17 : -0.17), py + 0.42, pz); w.scale.y = 0.85; w.rotation.z = (i ? 1 : -1) * 0.14; });
      h.reset(t).idle(t); h.p.x = -0.28; h.p.z = 0.3; h.p.yaw = 0.4;
      h.mood([[0, 'neutral'], [C9.there, 'surprise'], [C9.grr + 0.05, 'shock'], [C9.grr + 0.4, 'confused']], t);
      h.gesture('rest');
      if (t < C9.grr + 0.05) h.lookAt([px, py + 0.1, pz]);
      else if (t < C9.grr + 0.35) { h.p.headPitch += 0.3; h.p.lookY = -1; h.pose([[0, 'hugSelf']], t); }
      else { h.lookAt([px, py, pz]); h.pose([[0, 'hugSelf'], [C9.grr + 0.4, 'shrug']], t, 0.18); }
      const gr = t > C9.grr && t < C9.grr + 0.4 ? Math.sin(t * 60) : 0; h.p.x += 0.01 * gr; h.apply();
      const belly = proj(S, [h.p.x, 0.45, h.p.z + 0.25]);
      S.ov.label({ text: 'grrr', x: 420 + 6 * gr, y: 850, size: 110, t, t0: C9.grr, rot: -0.08 + 0.02 * gr, arrowTo: [belly[0] - 40, belly[1] + 20], arrowFrom: [130, -20], bend: -0.2 });
      ui.bubble(S, t, { text: 'how—', at: h.headWorld(-0.1, 0.35, 0), t0: C9.grr + 0.35, size: 60 });
    },
    sfx: [[0, 'drone', { dur: 2.5, gain: -9 }], [C9.there + 0.1, 'clink'], [C9.grr, 'wobble', { pitch: -12 }], [C9.grr, 'pop'], [C9.grr + 0.35, 'bubble_pop']],
    doc: { visual: 'At home a drone lowers a plate with a burger right in front of Mango’s nose. Only then does his stomach growl (“grrr”). “how—”.', acting: 'Surprise → looks down at his belly → back at the food, baffled shrug.',
      camera: 'Medium, gentle push-in.', env: 'Warm living space, sunset window, fridge.', audio: 'Drone, plate clink, a late stomach rumble.', transition: 'Cut to the calendar on “Your assistant”.' } },
  { id: '3.9d', start: T39d, build: pizzaSet,
    update(S, t, R) {
      const h = R.h, eat = t >= D9.eat, push = tw(t, D9.eat, S.dur, 0, 1, ease.out);
      S.stage.cam([0.1, 1.15, eat ? 3.6 - 0.35 * push : 3.9], [0.02, 1.02, 0.2], 30);
      R.fridge.screen.face(t, { size: 0.7, glow: 0.2 });
      const chomp = eat ? Math.abs(Math.sin((t - D9.eat) * 8)) : 0;
      h.reset(t).idle(t); h.p.x = -0.15; h.p.z = 0.25; h.p.yaw = 0.2;
      h.mood([[0, 'neutral'], [D9.eat, 'wow'], [D9.eat + 0.35, 'love'], [D9.thu + 0.35, 'happy']], t);
      h.gesture('rest');
      const sx = 0.27, sy = 0.62 + 0.04 * chomp, sz = 0.8;
      h.p.handWorldL = [sx + 0.18, sy + 0.12, sz - 0.08]; h.p.handWorldR = [sx - 0.2, sy - 0.1, sz - 0.12];
      h.p.headRoll += 0.1 * Math.sin(t * 3); h.p.headPitch += 0.1 * chomp;
      h.p.open = Math.max(h.p.open ?? 0, eat ? 0.6 * chomp : 0); h.apply();
      R.slice.visible = eat; R.slice.position.set(sx, sy, sz); R.slice.rotation.set(-0.15, -0.15, -0.6 - 0.05 * chomp); R.slice.scale.setScalar(pop(t, D9.eat, 0.3));
      if (!eat) {
        const k = pop(t, 0.05, 0.3), z = 1 + 0.25 * tw(t, 0.4, D9.eat, 0, 1, ease.inOut);
        ui.tint(S, NAVY, 0.55);
        S.ov.add((c) => { c.save(); c.translate(960, 540); c.scale(k * z, k * z); c.fillStyle = '#fbf7ef'; c.beginPath(); c.roundRect(-460, -270, 920, 540, 44); c.fill(); c.fillStyle = '#ef6f6c'; c.beginPath(); c.roundRect(-460, -270, 920, 140, [44, 44, 0, 0]); c.fill(); words(c, ['thu'], 0, -198, 100, '#fff'); words(c, ['thu — pizza'], 0, 20, 118, '#1d1420'); words(c, ["(you'll want it)"], 0, 165, 70, '#7a6f88'); c.restore(); });
      } else S.ov.add((c) => weekTag(c, 1380, 180, pop(t, D9.eat + 0.1, 0.3), 'thu', 'pizza ✓', '#2fa85a'));
    },
    sfx: [[0.05, 'notify'], [D9.eat, 'whoosh', { gain: -6 }], [D9.eat + 0.2, 'crunch'], [D9.eat + 0.6, 'crunch', { pitch: -2 }], [D9.eat + 1.0, 'crunch', { gain: -5 }], [D9.thu, 'sparkle', { gain: -8 }]],
    doc: { visual: 'A calendar page fills the screen: “thu — pizza (you’ll want it)”. Then Mango, blissful, devouring a slice bigger than his head.', acting: 'Wide-eyed → heart eyes, chewing → happy.',
      camera: 'Insert zoom, then medium with a push-in.', env: 'Home.', audio: 'Notification, then crunches.', transition: 'Hard cut to Friday.' } },
  { id: '3.9e', start: T39e, build: regretSet,
    update(S, t, R) {
      const h = R.h, push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.25, 3.0 - 0.15 * push, 4.3 - 0.35 * push], [-0.2, 0.6, -0.2], 34);
      const off = t > E9.salad;
      R.fridge.screen.draw((c, w, hh) => { if (!off) { drawFace(c, w / 2, hh / 2, w * 0.8, { t }); return; } words(c, ['salad?'], w / 2, hh * 0.24, w * 0.24, MINT); c.fillStyle = '#5fd17a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w * 0.5 + (i - 4) * w * 0.07, hh * 0.6 - (i % 2) * w * 0.08, w * 0.11, 0, 7); c.fill(); } c.fillStyle = '#fbf7ef'; c.beginPath(); c.arc(w / 2, hh * 0.62, w * 0.36, 0, PI); c.fill(); c.fillStyle = '#ef6f6c'; c.beginPath(); c.arc(w * 0.42, hh * 0.55, w * 0.06, 0, 7); c.fill(); });
      h.reset(t).idle(t, 0.5); h.lie(0); h.p.x = 0.55; h.p.z = 0.65; h.p.yaw = 0.8; h.p.y += 0.04;
      h.mood([[0, 'exhausted'], [E9.salad, 'disgust'], [E9.regret + 0.5, 'exhausted'], [E9.regret + 1.2, 'sad']], t);
      const rub = Math.sin(t * 3.5);
      h.p.handL = [0.1, 0.1 + 0.04 * rub, 0.36]; h.p.handR = [-0.1, 0.13 - 0.04 * rub, 0.36];
      h.p.squash += 0.02 * Math.sin(t * 3); h.p.headYaw = -0.2; h.p.headPitch += 0.6; h.p.lookX = t > E9.salad && t < E9.regret + 0.6 ? -0.8 : 0; h.apply();
      S.ov.add((c) => { weekTag(c, 1400, 160, pop(t, E9.nine, 0.3), 'fri 9:00', 'regret', '#8b5cd6'); weekTag(c, 1400, 315, pop(t, E9.salad, 0.3), '9:15', 'salad', '#2fa85a'); });
      S.ov.label({ text: 'scheduled regret', x: 900, y: 960, size: 100, t, t0: E9.regret, arrowTo: proj(S, [0.25, 0.45, 0.5]), arrowFrom: [200, -70], bend: -0.25 });
    },
    sfx: [[E9.nine, 'notify'], [0.5, 'wobble', { pitch: -12, gain: -8 }], [E9.salad, 'pop'], [E9.salad + 0.15, 'bot_talk', { pan: -0.4 }], [E9.regret, 'sad_trombone', { gain: -5 }]],
    doc: { visual: 'Friday: Mango flat on the floor, holding his belly. Calendar blocks “fri 9:00 — regret”, “9:15 — salad”; the fridge screen cheerfully offers a salad. Label: “scheduled regret”.', acting: 'Groaning, rubbing his tummy; a disgusted look at the salad.',
      camera: 'High angle looking down, slow push-in.', env: 'Home, morning.', audio: 'Notification, tummy wobble, sad trombone.', transition: 'Cut to the reality-check studio.' } },
];

// ═════════ 3.10 · reality check → the hatch ═════════
const T310b = at('3.10', 'Driverless') - 0.14, T310c = at('3.10', 'and AI') - 0.12, T310d = at('3.10', 'A whole') - 0.14, T310e = at('3.10', 'But') - 0.14, T310f = at('3.10', "And that's") - 0.14;
const RC = { t0: T310a + 0.05, t1: T310e, x: 790, y: 60, w: 1040, rows: [
  { text: 'driverless taxis (in a few cities)', kind: 'real', at: at('3.10', 'Driverless') },
  { text: 'AI tutors (being tested)', kind: 'real', at: at('3.10', 'AI') },
  { text: 'a whole world on autopilot', kind: 'made', at: at('3.10', 'autopilot') - 0.2 },
] };
const ehh = at('3.10', 'Still') - T310d;
const E10 = { every: at('3.10', 'everything') - T310e, flaw: at('3.10', 'Flawlessly') - T310e };
const F10 = { prob: at('3.10', 'problem') - T310f, because: at('3.10', 'Because') - T310f, stop: at('3.10', 'stop') - T310f, how: at('3.10', 'how') - T310f };

function rcSet(S) {
  const R = { set: cyc(S, { color: 'peach', shadowSize: 6 }), h: cast('mango') }; add(S, R.h);
  R.ptr = P.pointerStick({ parent: S.scene, len: 0.75 });
  const tt = R.table = group({ parent: S.scene, pos: [0.55, 0, 0.9] });
  mesh(geo.cyl(0.46, 0.5, 0.1, 36), toon(0x9b5de5), { parent: tt, pos: [0, 0.05, 0] });
  R.disc = group({ parent: tt, pos: [0, 0.1, 0] });
  mesh(geo.cyl(0.42, 0.42, 0.035, 36), toon(0xfbf7ef), { parent: R.disc, pos: [0, 0.018, 0] });
  R.taxi = city.taxiPod({ parent: S.scene, scale: 0.28 });
  R.tutor = new Bot({ parent: S.scene, scale: 0.6, hat: 'grad' });
  return R;
}
function reality(S, t, R, shot) {
  const { h } = R, T = S.T, push = tw(t, 0, S.dur, 0, 1, ease.out);
  const cams = { a: [[1.15, 1.4, 5.2 - 0.25 * push], [1.15, 0.86, 0]], b: [[0.95, 1.3, 4.95 - 0.2 * push], [1.08, 0.82, 0]], c: [[1.35, 1.45, 5.0 - 0.2 * push], [1.12, 0.82, 0]], d: [[1.0, 1.25, 4.65 - 0.3 * push], [1.0, 0.86, 0]] }[shot];
  S.stage.cam(cams[0], cams[1], 30);
  h.reset(t).idle(t); h.p.x = -0.2; h.p.yaw = 0.45;
  if (shot === 'a') { h.mood([[0, 'surprise'], [0.6, 'pleased'], [1.8, 'determined']], t); h.pose([[0, 'rest'], [0.5, 'pointL']], t, 0.3); h.lookAt([2, 2, 0.5], 0.7); }
  if (shot === 'b') { h.mood([[0, 'pleased'], [1.5, 'happy']], t); h.gesture('pointL'); if (t > 0.8 && t < 2.4) h.lookAt([0.8, 0.4, 0.8]); }
  if (shot === 'c') { h.mood([[0, 'happy'], [1.4, 'grin']], t); h.gesture('pointL'); if (t > 0.6 && t < 2.6) h.lookAt([0.8, 0.5, 0.8]); else h.lookAt([2, 1.8, 0.5], 0.7); }
  if (shot === 'd') {
    h.mood([[0, 'thinking'], [ehh, 'awkward'], [ehh + 1.0, 'sheepish']], t);
    h.pose([[0, 'pointL'], [ehh - 0.3, 'offer']], t, 0.25);
    const w = t > ehh - 0.1 ? Math.sin((t - ehh) * 11) * Math.exp(-Math.max(0, t - ehh - 0.6) * 1.5) : 0;
    if (t > ehh - 0.2) { h.p.handL = [0.42, 0.48 + 0.08 * w, 0.34]; h.p.handRollL = 0.7 * w; h.p.gripL = 'open'; h.p.headRoll += 0.14 * w; h.p.yaw = 0.15; h.p.handR = [-0.3, 0.1, 0.1]; }
  }
  h.apply();
  const hl = h.handWorld('L'), aim = new THREE.Vector3(1.2, 2.0, 0.2).sub(hl).normalize();
  R.ptr.visible = shot !== 'd' || t < ehh - 0.2; R.ptr.position.copy(hl); R.ptr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), aim);
  // turntable guests
  R.table.visible = shot === 'b' || shot === 'c';
  R.disc.rotation.y = T * 0.9;
  const taxiOn = shot === 'b', inn = tw(t, 0.05, 0.9, 0, 1, ease.out);
  R.taxi.root.visible = taxiOn; R.taxi.root.position.set(lerp(3.3, 0.55, inn), 0.135 * (inn > 0.85 ? 1 : 0), 0.9); R.taxi.root.rotation.y = -PI / 2 + tw(t, 0.9, S.dur, 0, 1.7, ease.inOut); R.taxi.update(t, 1);
  const tu = R.tutor; tu.root.visible = shot === 'c';
  if (shot === 'c') { tu.reset(t).idle(t); tu.p.x = 0.55; tu.p.z = 0.9; tu.p.y = 0.04; tu.p.ground = 0.135; tu.p.scale = pop(t, 0.1, 0.35); tu.p.yaw = 0; tu.p.eyes = 'happy'; tu.wave(t, 0.5, 'R', 2.5); tu.apply(); }
  ui.realityCheck(S, T, RC);
}

/** system panels: all green */
const SYS = ['water', 'power', 'trains', 'traffic', 'mail', 'food', 'heating', 'bins', 'internet', 'buses', 'lifts', 'clocks'];
function wallSet(S) {
  S.stage.look({ skyTop: 0x1b2450, skyBottom: 0x2d3a72, lightCol: 0xfff0dc, shadeCol: 0x5a4a8a, rimCol: 0x8fe8ff, rim: 0.5, fogNear: 30, fogFar: 80 });
  S.stage.light([0.35, 0.8, 0.6], [0, 0.6, 0.6], 4.5);
  mesh(geo.plane(30, 30), toon(0x39436e, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
  mesh(geo.plane(30, 14), toon(0x252e5c, { rim: 0 }), { parent: S.scene, pos: [0, 7, -1.6], cast: false });
  const R = { h: cast('mango') }; add(S, R.h);
  R.panels = SYS.map((name, i) => {
    const x = (i % 4 - 1.5) * 1.06, y = 2.2 - Math.floor(i / 4) * 0.66;
    mesh(geo.rbox(0.98, 0.58, 0.08, 0.05), toon(0x5a6480), { parent: S.scene, pos: [x, y, -1.53] });
    const paint = (ok) => (c, w, h) => { rbg(c, w, h, NAVY, 0.08); words(c, [name], w / 2, h * 0.73, h * 0.24, '#fff'); c.fillStyle = ok ? '#35c96b' : '#3a4270'; c.beginPath(); c.arc(w / 2, h * 0.32, h * 0.2, 0, 7); c.fill(); if (ok) ui.drawIcon(c, 'check', w / 2, h * 0.32, h * 0.32, '#fff'); };
    const off = card(S.scene, 0.92, 0.52, paint(false), { res: 256, pos: [x, y, -1.485], flat: 1 }), on = card(S.scene, 0.92, 0.52, paint(true), { res: 256, pos: [x, y, -1.484], flat: 1 });
    return { off, on };
  });
  const lamp = group({ parent: S.scene, pos: [1.05, 0, -0.35] });
  mesh(geo.cyl(0.24, 0.32, 0.5, 24), toon(0x8a93b8), { parent: lamp, pos: [0, 0.25, 0] });
  mesh(geo.cyl(0.36, 0.36, 0.07, 28), toon(0xffc83d, { spec: 0.4 }), { parent: lamp, pos: [0, 0.53, 0] });
  mesh(geo.sphere(0.3, 28, 20), toon(0x4cf08a, { flat: 0.55, spec: 0.9, shin: 30 }), { parent: lamp, pos: [0, 0.66, 0], scale: [1, 1.1, 1] });
  R.glow = glow(0x4cf08a, 1.5, 0.5, { parent: lamp, pos: [0, 0.75, 0.1] });
  card(lamp, 0.78, 0.2, (c, w, h) => { rbg(c, w, h, '#fffdf6', 0.25, '#2fa85a'); words(c, ['100% working'], w / 2, h / 2, h * 0.48, '#14461f'); }, { res: 512, pos: [0, 0.3, 0.33] });
  R.cloth = mesh(geo.rbox(0.19, 0.16, 0.06, 0.03), toon(0xfbf7ef), { parent: S.scene });
  R.hatch = P.hatch({ parent: S.scene, pos: [-0.15, 0, 1.55], size: 1.05, label: 'how it works', tag: false });
  const tag = group({ parent: S.scene, pos: [0.55, 0.19, 2.02], rot: [-0.55, -0.12, -0.07] });
  card(tag, 0.6, 0.26, (c, w, h) => { rbg(c, w, h, '#fffaf0', 0.12, '#6b4a2a'); words(c, ['last opened:', 'never'], w / 2, h / 2, h * 0.3, '#1d1420'); }, { res: 512 });
  R.webs = [[-0.66, 0.135, 1.04, 0.62, 0], [0.36, 0.14, 1.04, 0.46, -PI / 2], [-0.66, 0.145, 2.06, 0.4, PI / 2]].map(([x, y, z, s, rz], i) => P.cobweb({ parent: S.scene, pos: [x, y, z], rot: [-PI / 2, 0, rz], size: s, spider: i === 2 }));
  return R;
}
function panelsOn(R, t, t0) { R.panels.forEach((p, i) => { const on = t >= t0 + i * 0.055; p.on.visible = on; p.off.visible = !on; p.on.scale.setScalar(1 + 0.08 * bump(t, t0 + i * 0.055, 0.2)); }); }

const s310 = [
  { id: '3.10a', start: T310a, build: rcSet, update: (S, t, R) => reality(S, t, R, 'a'),
    sfx: [[0.05, 'whoosh'], [0.55, 'thud', { gain: -8 }], [0.75, 'rustle'], [1.9, 'tap']],
    doc: { visual: 'The “reality check” chart drops in on two strings. Mango stands beside it with a pointer.', acting: 'Startled by the drop, then professorial.', camera: 'Frontal, slow push-in.', env: 'Peach studio.', audio: 'Whoosh, paper settle.', transition: 'Continuous chart; cut on “Driverless”.' } },
  { id: '3.10b', start: T310b, build: rcSet, update: (S, t, R) => reality(S, t, R, 'b'),
    sfx: [[0.1, 'servo', { gain: -6 }], [0.14, 'blip'], [0.56, 'success', { gain: -6 }], [0.95, 'beep', { pitch: 4, gain: -8 }]],
    doc: { visual: 'Row one writes: “driverless taxis (in a few cities)” – real today. A tiny taxi pod trundles in and turns on a turntable.', acting: 'Mango points, then watches the little taxi.', camera: 'Slight angle change.', env: 'Peach studio.', audio: 'Servo hum, tick, little beep.', transition: 'Cut on “and AI tutors”.' } },
  { id: '3.10c', start: T310c, build: rcSet, update: (S, t, R) => reality(S, t, R, 'c'),
    sfx: [[0.1, 'pop'], [0.14, 'blip', { pitch: 2 }], [0.5, 'bot_happy'], [0.75, 'success', { gain: -8 }]],
    doc: { visual: 'Row two: “AI tutors (being tested)” – real today. A tiny bot in a graduation cap pops onto the turntable and waves.', acting: 'Mango grins at the tutor.', camera: 'Slight angle change.', env: 'Peach studio.', audio: 'Pop and happy chirps.', transition: 'Cut on “A whole world”.' } },
  { id: '3.10d', start: T310d, build: rcSet, update: (S, t, R) => reality(S, t, R, 'd'),
    sfx: [[0.4, 'blip', { pitch: -3 }], [ehh, 'wobble', { gain: -6 }], [ehh + 0.3, 'pop', { pitch: -3 }]],
    doc: { visual: 'Row three: “a whole world on autopilot” – made up (for now).', acting: 'Mango waggles a flat hand: “ehh”.', camera: 'A touch closer.', env: 'Peach studio.', audio: 'A wobbly tone.', transition: 'The chart rolls up into the next scene.' } },
  { id: '3.10e', start: T310e, build: wallSet,
    update(S, t, R) {
      const h = R.h, push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.1, 1.45, 6.3 - 0.6 * push], [0.05, 1.2, -0.4], 32);
      panelsOn(R, t, E10.every - 0.15);
      const a = t * 9, pol = [1.05 - 0.21 + 0.11 * Math.cos(a), 0.74 + 0.1 * Math.sin(a), -0.04];
      h.reset(t).idle(t); h.p.x = 0.28; h.p.z = -0.18; h.p.yaw = 0.35;
      h.mood([[0, 'determined'], [E10.every, 'happy'], [E10.flaw, 'pleased'], [E10.flaw + 0.45, 'smug']], t);
      const proud = tw(t, E10.flaw, E10.flaw + 0.25, 0, 1);
      h.gesture('rest'); h.p.handWorldL = pol; h.lookAt([1.05, 0.75, -0.3], 0.3 * (1 - proud)); h.p.headYaw -= 0.25 + 0.15 * proud; h.p.bounce += 0.02 * Math.sin(a); h.apply();
      const c = h.handWorld('L'); R.cloth.position.set(c.x + 0.04, c.y, c.z + 0.06); R.cloth.rotation.z = Math.sin(a) * 0.3;
      R.glow.material.opacity = 0.45 + 0.1 * Math.sin(t * 4) + 0.4 * bump(t, E10.flaw, 0.6);
      R.hatch.setOpen(0);
      if (t > E10.flaw) { const q = proj(S, [1.2, 0.95, -0.2]); S.ov.add((cx) => { for (let i = 0; i < 3; i++) { const k = bump(t, E10.flaw + i * 0.18, 0.55); if (k > 0.01) ui.drawIcon(cx, 'sparkle', q[0] + [20, 110, -40][i], q[1] + [-30, 50, -90][i], 90 * k, '#ffffff'); } }); }
      ui.realityCheck(S, S.T, RC);
    },
    sfx: [[0, 'paper'], [E10.every - 0.1, 'blip'], [E10.every + 0.1, 'blip', { pitch: 2 }], [E10.every + 0.3, 'blip', { pitch: 4 }], [E10.every + 0.5, 'ding'], [E10.every - 0.5, 'squeak', { gain: -10 }], [E10.flaw, 'sparkle']],
    doc: { visual: 'The chart rolls away to a wall of city-system panels; green ticks light up one after another. In front, a big green lamp: “100% working”. Mango polishes it.', acting: 'Contented circular polishing, a proud smirk.', camera: 'Wide, slow push-in.', env: 'Deep blue control wall.', audio: 'Rising blips, ding, sparkle.', transition: 'The camera drifts down to the floor.' } },
  { id: '3.10f', start: T310f, end: END_T, build: wallSet,
    update(S, t, R) {
      const h = R.h, down = tw(t, 0.1, 2.2, 0, 1, ease.inOut), in2 = tw(t, F10.stop - 0.35, F10.how + 0.6, 0, 1, ease.inOut), creep = tw(t, 0, S.dur, 0, 1);
      const p = [lerp(0.1, -0.05, down), lerp(1.45, 2.45, down), lerp(5.7, 5.55, down) - 0.15 * creep], q = [lerp(0.05, -0.1, down), lerp(1.2, 0.48, down), lerp(-0.4, 1.0, down)];
      S.stage.cam([lerp(p[0], -0.1, in2), lerp(p[1], 1.95, in2), lerp(p[2], 4.45, in2)], [lerp(q[0], -0.1, in2), lerp(q[1], 0.22, in2), lerp(q[2], 1.55, in2)], 32);
      panelsOn(R, t, -9);
      // Mango strolls past, whistling, not a glance
      const s0 = F10.prob - 0.7, s1 = F10.stop - 0.2;
      h.reset(t).idle(t); h.p.z = 0.15;
      h.walkBetween(t, s0, s1, [2.9, 0.15], [-3.3, 0.15], { cycles: 6, ease: ease.linear });
      h.p.yaw = -1.15; h.mood([[0, 'pleased'], [F10.because, 'happy']], t); h.gesture('behind');
      h.p.headYaw = 0.65; h.p.headPitch -= 0.18; h.p.lookY = 0.7; h.p.open = 0.22; h.p.mwidth = 0.35; h.p.smile = 0; h.apply();
      h.root.visible = t > s0 - 0.05 && t < s1;
      R.cloth.visible = false; R.glow.material.opacity = 0.45 + 0.1 * Math.sin(t * 4);
      R.webs.forEach((w) => w.update(t));
      const cr = F10.how - 0.15, j = t > cr ? Math.abs(Math.sin((t - cr) * 13)) * Math.exp(-(t - cr) * 2.6) : 0;
      R.hatch.setOpen(0.05 * j);
      if (h.root.visible && t > s0 + 0.4) { const hw = h.headWorld(-0.45, 0.3, 0); const m = proj(S, hw); S.ov.add((c) => { for (let i = 0; i < 3; i++) { const u = ((t - s0) * 0.9 + i / 3) % 1; c.save(); c.globalAlpha = bump(u, 0, 1); ui.drawIcon(c, 'music', m[0] - 40 - 120 * u, m[1] - 20 - 90 * u + 15 * Math.sin(u * 9 + i), 56, '#ffffff'); c.restore(); } }); }
      const dark = tw(t, F10.stop - 0.2, F10.how + 0.5, 0, 1);
      if (dark > 0) { const c0 = proj(S, [-0.1, 0.2, 1.55]); S.ov.add((c) => { const g = c.createRadialGradient(c0[0], c0[1], 330, c0[0], c0[1], 1250); g.addColorStop(0, `rgba(5,6,22,${0.08 * dark})`); g.addColorStop(1, `rgba(5,6,22,${0.82 * dark})`); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); }); }
      const lab = proj(S, [-0.45, 0.15, 1.3]);
      S.ov.label({ text: 'how it works', x: 470, y: 200, size: 110, t, t0: F10.stop + 0.15, arrowTo: [lab[0] - 40, lab[1] - 50], arrowFrom: [20, 90], bend: 0.2 });
    },
    sfx: [[0.1, 'wind', { dur: 5, gain: -18 }], [F10.prob - 0.5, 'footstep', { n: 4, gain: -9, pan: 0.4 }], [F10.because, 'footstep', { n: 4, gain: -11, pan: -0.4 }], [F10.stop - 0.2, 'music_stop', { dur: 2.6 }], [F10.stop + 0.15, 'pop'], [F10.how - 0.15, 'creak'], [F10.how + 0.45, 'timpani', { gain: -8 }]],
    doc: { visual: 'The camera drifts from the green wall down to a floor hatch stencilled “how it works”, draped in cobwebs, tagged “last opened: never”. Mango strolls past whistling without a glance. The hatch creaks; the frame darkens. Label: “how it works”.', acting: 'Mango, nose in the air, hands behind his back, never looks down; a spider dangles.',
      camera: 'Slow crane down, then a push-in on the hatch and a hold.', env: 'The control wall and its floor.', audio: 'Footsteps fade, the music drops out, a long creak and a low drum.', transition: 'Into the chapter sting.' } },
];

export const shots = [...s36, ...s37, ...s38, ...s39, ...s310];
export const END = END_T;
