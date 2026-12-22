// SECTION 3 (first half) · beats 3.1 – 3.5 · commute, Gary, work
import { mesh, geo, toon, group, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow, V3 } from '../engine/core.js';
import { drawAIFace, FONT } from '../engine/overlay.js';
import { at, bs, section } from '../engine/timeline.js';
import { cast, extra } from '../engine/cast.js';
import { Bot } from '../engine/bot.js';
import * as city from '../engine/city.js';
import * as rooms from '../engine/rooms.js';
import * as P from '../engine/props.js';
import * as ui from '../engine/ui.js';
import { cyc, museum } from '../engine/stages.js';

const PI = Math.PI, HP = Math.PI / 2, MINT = '#63f5e1';
const START = section(3).sting.end, END_T = bs('3.6') - 0.3;
const flat = (c) => toon(c, { flat: 1, rim: 0 });

// ───────────── shared helpers ─────────────
/** flat card with a canvas painted on it (centre origin, faces +Z) */
function card(parent, w, h, draw, o = {}) {
  const res = o.res ?? 512, tex = canvasTex(res, Math.round(res * h / w), draw, { dynamic: true });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: tex.tex, flat: o.flat ?? 0.85, rim: 0, transparent: !!o.alpha }), { parent, pos: o.pos, rot: o.rot, cast: false });
  return { m, tex };
}
const txt = (c, s, x, y, px, color, maxW) => { c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${px}px ${FONT}`; c.fillText(s, x, y, maxW); };
/** little strokes bursting from a point (honks, impacts, speed) */
function burst(S, x, y, r, a, color = '#fff', n = 5, a0 = -PI * 0.95, a1 = -PI * 0.05) {
  if (a <= 0.01) return;
  S.ov.add((c) => { c.save(); c.globalAlpha = clamp(a); c.lineCap = 'round'; for (const [col, w] of [['rgba(20,12,35,0.7)', 16], [color, 8]]) { c.strokeStyle = col; c.lineWidth = w; for (let i = 0; i < n; i++) { const an = lerp(a0, a1, n > 1 ? i / (n - 1) : 0.5); c.beginPath(); c.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); c.lineTo(x + Math.cos(an) * r * 1.55, y + Math.sin(an) * r * 1.55); c.stroke(); } } c.restore(); });
}
/** road running along Z (toward the camera), with verges, trees and a skyline */
function roadWorld(S, o = {}) {
  city.skyDome(S, { time: o.time ?? 'day', focus: [0, 0, o.fz ?? -3], shadow: o.shadow ?? 11 });
  city.ground({ parent: S.scene, pos: [0, -0.06, 0], color: o.ground ?? 0x8fd474 });
  city.roadPiece({ parent: S.scene, len: 90, lanes: o.lanes ?? 3, rot: [0, HP, 0] });
  city.skylineBackdrop({ parent: S.scene, time: o.time ?? 'day', pos: [0, 0, o.sky ?? -30], w: 70, h: 5, layers: 1 });
}
function seated(h, car, t) { h.reset(t).idle(t); city.sitIn(h, car.seats[0]); return h; }

// ───────────── 3.1 — the commute ─────────────
const T31a = START, T31b = at('3.1', 'Gone') - 0.1, T31c = at('3.1', 'Every') - 0.12, T31d = at('3.1', 'and nobody does') - 0.1,
  T31e = at('3.1', 'Traffic lights') - 0.15, T31f = at('3.1', 'Parking') - 0.12, T31g = at('3.1', 'Your morning') - 0.12, T32a = bs('3.2') - 0.12;
const A = { traffic: at('3.1', 'Traffic') - T31a, jams: at('3.1', 'jams') - T31a };

const LANES = [-3, 0, 3], CARCOL = [0xb5764a, 0x8a93a8, 0x9a9460, 0xa8685e, 0x6f8c80, 0x8f7aa0, 0xc09a58, 0x7c86a8, 0xa06a7c];
const HERO_X = -0.43;
function gridlock(S) {
  roadWorld(S);
  const R = { cars: [], drivers: [], hero: cast('mango', { scale: 0.92 }) };
  const spots = [[HERO_X, 0], [-3.1, -0.9], [3.1, -0.5], [-0.2, -3.5], [-3, -4.2], [3, -3.8], [0.15, -7], [-3.1, -7.6], [3.05, -7.1]];
  spots.forEach(([x, z], i) => R.cars.push(city.oldCar({ parent: S.scene, pos: [x, 0, z], color: CARCOL[i], smoke: i !== 0 })));
  S.scene.add(R.hero.root);
  for (const i of [1, 2, 3, 5]) { const d = extra(i * 7 + 2, { lod: 1, scale: 0.92 }); S.scene.add(d.root); R.drivers.push({ d, car: R.cars[i], i }); }
  return R;
}
const drawBlock = (S, t, R) => {
  R.cars.forEach((c, i) => { c.update(t + i * 0.4, 0); c.body.position.y = 0.012 * Math.abs(Math.sin(t * 17 + i * 2)); });
  R.drivers.forEach(({ d, car, i }, k) => {
    seated(d, car, t); d.express(['angry', 'annoyed', 'angry', 'shock'][k]);
    const shakeFist = Math.sin(t * 11 + i) * 0.08;
    d.gesture(k % 2 ? 'facepalm' : 'holdBoth'); if (k % 2 === 0) { d.p.handR = [-0.42, 0.55 + shakeFist, 0.2]; d.p.gripR = 'fist'; }
    d.p.open = 0.3 + 0.3 * Math.abs(Math.sin(t * 8 + i)); d.p.headRoll = 0.08 * Math.sin(t * 6 + i); d.apply();
  });
};

const shot31a = { id: '3.1a', start: T31a, build: gridlock,
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([1.7 - 0.7 * push, 2.35 - 0.3 * push, 6.6 - 1.4 * push], [-0.1, 1.2, -1.4], 30);
    drawBlock(S, t, R);
    const h = seated(R.hero, R.cars[0], t), slump = tw(t, A.traffic - 0.25, A.traffic + 0.05, 0, 1, ease.in), hit = wobble(t, A.traffic + 0.05, 7, 6);
    h.mood([[0, 'annoyed'], [A.traffic, 'exhausted'], [A.jams + 0.35, 'dizzy']], t);
    h.p.y += 0.25 - 0.1 * slump; h.p.lean = 0.12 + 0.3 * slump; h.p.headRoll = 0.42 * slump; h.p.squash = 1 - 0.09 * slump + 0.05 * hit; h.p.headYaw = -0.1;
    h.p.handL = [0.22, 0.24, 0.32]; h.p.handR = [-0.22, 0.24, 0.32];
    h.apply();
    [[1, 0.15], [2, 0.55], [5, 0.95], [1, 1.35], [3, A.jams + 0.1], [2, A.jams + 0.6]].forEach(([i, t0]) => {
      const q = S.stage.project(R.cars[i].root.position.clone().add(V3(0, 1.95, 1))); burst(S, q[0], q[1], 62, bump(t, t0, 0.45), '#ffd166');
      R.cars[i].body.scale.setScalar(1 + 0.05 * bump(t, t0, 0.2));
    });
    const q = S.stage.project([0.55, 1.55, 0]);
    S.ov.label({ text: 'before', x: 1500, y: 800, size: 104, t, t0: 0.35, arrowTo: [q[0] + 120, q[1] + 100], arrowFrom: [-60, -85], bend: -0.25 });
  },
  sfx: [[0, 'engine', { gain: -9 }], [0.15, 'honk', { pan: -0.5 }], [0.55, 'honk', { pan: 0.5, pitch: 3 }], [0.95, 'honk', { pan: 0.3, pitch: -4 }], [A.traffic + 0.08, 'bonk'], [A.traffic + 0.15, 'honk', { pitch: -2 }], [A.jams + 0.6, 'honk', { pan: 0.4, pitch: 5 }]],
  doc: { visual: 'A three-lane gridlock of dented old cars belching smoke, honk lines flashing over their roofs. Mango, in the front car, slumps over his steering wheel. Label: “before”.', acting: 'Mango goes annoyed → exhausted → dizzy, cheek squashed toward the wheel; other drivers shake fists and facepalm.',
    camera: 'Front three-quarter on the front car, slow push-in.', env: 'Toy-town road, green verges, pastel skyline.', audio: 'Sputtering engine, a pile-up of honks, a bonk as he hits the wheel.', transition: 'White flash on “Gone”.' } };

const shot31b = { id: '3.1b', start: T31b,
  build(S) {
    roadWorld(S);
    const R = { pods: [], hero: cast('mango', { scale: 0.92 }) };
    LANES.forEach((x, l) => { for (let k = 0; k < 4; k++) R.pods.push({ p: city.pod({ parent: S.scene, color: [0x8ed1fc, 0xffd166, 0xff8a80, 0xb8e07a, 0xc9a7f5, 0x7fd8c4][(l * 2 + k) % 6], simple: true }), x: l === 1 && k === 0 ? -0.42 : x, z: -k * 5.2 - (l === 1 ? 0 : 2.6) }); });
    R.mine = R.pods[4]; S.scene.add(R.hero.root);
    return R;
  },
  update(S, t, R) {
    S.stage.cam([1.2, 1.75, 5.8 + 0.3 * tw(t, 0, S.dur, 0, 1)], [-0.15, 1.2, -1.6], 30);
    R.pods.forEach((c, i) => { c.p.root.position.set(c.x, 0, c === R.mine ? c.z - 0.7 + 1.1 * t : c.z + 1.1 * t); c.p.update(t + i * 0.3, 4); });
    const h = seated(R.hero, R.mine.p, t); h.p.y += 0.08; h.express('relieved'); h.gesture('wave'); h.p.headRoll = 0.12; h.apply();
    S.ov.label({ text: 'after', x: 1500, y: 800, size: 104, t, t0: 0.08, arrowTo: [1180, 640], arrowFrom: [-60, -80], bend: -0.25 });
    ui.flash(S, t, 0, 0.3, '#ffffff');
  },
  sfx: [[0, 'chime'], [0.02, 'pop'], [0.05, 'whoosh', { gain: -6 }]],
  doc: { visual: 'Pop: the same road, now a perfect stream of candy-coloured bubble pods gliding in formation. Label: “after”.', acting: 'Mango leans back in his pod and waves, relieved.',
    camera: 'Same framing as before (match cut), gentle drift.', env: 'Same road and skyline, no smoke.', audio: 'Chime and a soft whoosh; the honking vanishes.', transition: 'Cut high above an intersection.' } };

// 3.1c — synchronised swimming
const C = { talk: at('3.1', 'talking') - T31c, brakes: at('3.1', 'brakes') - T31c, honks: at('3.1', 'honks') - T31c };
const SP = 10, L = 40, SPEED = 6;
function crossPos(c, t) {
  const u = ((((SPEED * t + c.k * SP) % L) + L) % L - L / 2) * c.dir;
  return c.axis === 'x' ? [u, c.dir * 2.5, c.dir * HP] : [-c.dir * 2.5, u, c.dir > 0 ? 0 : PI];
}
const heart = (s) => { const a = s * PI * 2; return [0.64 * 16 * Math.sin(a) ** 3, -0.62 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) - 0.4]; };
const angLerp = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const morphK = (t) => tw(t, C.brakes - 0.95, C.brakes + 0.15, 0, 1, ease.inOut) * (1 - tw(t, C.honks + 0.35, C.honks + 1.0, 0, 1, ease.in));
const shot31c = { id: '3.1c', start: T31c,
  build(S) {
    city.skyDome(S, { time: 'day', focus: [0, 0, 0], shadow: 14 });
    city.ground({ parent: S.scene, pos: [0, -0.06, 0], color: 0x8fd474 });
    city.roadPiece({ parent: S.scene, len: 70, lanes: 2, laneW: 5 }); city.roadPiece({ parent: S.scene, len: 70, lanes: 2, laneW: 5, rot: [0, HP, 0], pos: [0, 0.004, 0] });
    mesh(geo.box(10, 0.01, 10), toon(0x5d5f77, { rim: 0 }), { parent: S.scene, pos: [0, 0.012, 0], cast: false });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { for (const [x, z] of [[8, 8], [12.5, 8], [8, 12.5]]) city.tree({ parent: S.scene, pos: [sx * x, 0, sz * z], s: 1, kind: (sx * sz > 0) ? 'round' : 'blossom' }); city.flowerBox({ parent: S.scene, pos: [sx * 11.5, 0, sz * 6], w: 2.6 }); }
    const cars = [];
    [['x', 1], ['x', -1], ['z', 1], ['z', -1]].forEach(([axis, dir]) => { for (let k = 0; k < 4; k++) cars.push({ axis, dir, k, pod: city.pod({ parent: S.scene, color: axis === 'x' ? [0x8ed1fc, 0x7fd8c4][k % 2] : [0xffd166, 0xff8a80][k % 2], simple: true }) }); });
    // give each pod the heart slot nearest to its bearing, so the figure forms without a tangle
    const t0 = C.brakes - 0.3, ang = (x, z) => Math.atan2(x, -z);
    const slots = cars.map((_, i) => { const s = (i + 0.5) / cars.length, [x, z] = heart(s); return { s, a: ang(x, z) }; }).sort((a, b) => a.a - b.a);
    cars.map((c) => { const [x, z] = crossPos(c, t0); return { c, a: ang(x, z) }; }).sort((a, b) => a.a - b.a).forEach((e, i) => { e.c.slot = slots[i].s; });
    return { cars };
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([3 - 3 * push, 29 - 2 * push, 19 - 5 * push], [0, 0, 0.9], 33);
    const k = morphK(t), pos = [];
    R.cars.forEach((c, i) => {
      const [ax, az, ay] = crossPos(c, t), s = c.slot + 0.025 * Math.max(0, t - C.brakes), [hx, hz] = heart(s), [nx, nz] = heart(s + 0.01);
      const x = lerp(ax, hx, k), z = lerp(az, hz, k);
      c.pod.root.position.set(x, 0, z); c.pod.root.rotation.y = angLerp(ay, Math.atan2(nx - hx, nz - hz), clamp(k * 1.3)); c.pod.update(t + i * 0.3, SPEED);
      pos.push([x, z]);
    });
    // chatter between cars: pinned to the pod nearest to a chosen spot at the moment it speaks
    [['after you', [-6, 2.5], C.talk - 0.35, 1.25], ['no, after you', [3.5, -3], C.talk + 0.4, 1.3], ['thx!', [2.5, 6], C.talk + 1.15, 1.0]].forEach(([text, spot, t0, dur]) => {
      let best = 0, bd = 1e9; R.cars.forEach((c, i) => { const [x, z] = crossPos(c, t0 + dur / 2), d = Math.hypot(x - spot[0], z - spot[1]); if (d < bd) { bd = d; best = i; } });
      ui.bubble(S, t, { kind: 'ai', text, at: [pos[best][0], 2.4, pos[best][1]], t0, t1: t0 + dur, size: 58 });
    });
    if (k > 0.97) { const q = S.stage.project([0, 1, 0]); S.ov.add((c) => { c.save(); c.translate(q[0], q[1]); const s = 1 + 0.12 * bump(t, C.brakes + 0.2, 0.3) + 0.12 * bump(t, C.honks, 0.3); c.scale(s * pop(t, C.brakes + 0.05, 0.3), s * pop(t, C.brakes + 0.05, 0.3)); ui.drawIcon(c, 'heart', 0, 0, 170, '#ff6b81', { k: 1, t }); c.restore(); }); }
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [C.talk - 0.35, 'bot_talk', { pan: -0.4 }], [C.talk + 0.4, 'bot_talk', { pan: 0.3, pitch: 4 }], [C.talk + 1.15, 'bot_happy', { gain: -5 }], [C.brakes - 0.95, 'riser', { dur: 1.1, gain: -10 }], [C.brakes + 0.15, 'harp', { gain: -4 }], [C.honks + 0.4, 'swish']],
  doc: { visual: 'High above an intersection with no lights: two streams of pods thread through each other without slowing, chatting in tiny AI bubbles (“after you”, “no, after you”, “thx!”), then swirl into a giant heart, like synchronised swimmers.', acting: 'Pods glide, turn and pulse together; the heart beats once on “honks”.',
    camera: 'High three-quarter, slowly tipping toward top-down.', env: 'Crossroads with blossom trees and flower boxes.', audio: 'Robot chirps, a swelling riser and a harp run as the heart forms.', transition: 'Hard cut to a “before” insert.' } };

// 3.1d — the criminal merge
const D = { merge: at('3.1', 'merge') - T31d, last: at('3.1', 'last') - T31d, snap: at('3.1', 'like') - T31d, crim: at('3.1', 'criminal') - T31d };
const shot31d = { id: '3.1d', start: T31d,
  build(S) {
    roadWorld(S);
    const R = { road: group({ parent: S.scene }), mug: group({ parent: S.scene, pos: [0, 0, 30] }), driver: extra(31, { lod: 0, scale: 0.92 }) };
    R.line = [[-1.5, 2.3], [-1.5, -1.3], [-1.5, -5], [-1.5, -8.6], [1.5, -5.6], [1.5, -9]].map(([x, z], i) => city.oldCar({ parent: R.road, pos: [x, 0, z], color: CARCOL[i + 1], smoke: i % 2 === 0 }));
    R.sneak = city.oldCar({ parent: R.road, color: 0x4a4560, mask: true, smoke: false });
    R.victim = R.line[0];
    R.wd = extra(12, { lod: 1, scale: 0.92 }); S.scene.add(R.wd.root);
    // the mugshot booth
    R.perp = city.oldCar({ parent: R.mug, color: 0x4a4560, mask: true, smoke: false });
    card(R.mug, 9, 5, (c, w, h) => {
      c.fillStyle = '#d8d6cf'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 11; i++) { const y = h - 40 - i * h / 11.5; c.fillStyle = '#3a3a48'; c.fillRect(0, y, w, i % 2 ? 4 : 8); if (i % 2 === 0 && i) for (const x of [0.2, 0.8]) txt(c, `${i / 2}′`, w * x, y - 30, 44, '#3a3a48'); }
    }, { pos: [0, 2.4, -1.9], res: 1024, flat: 0.7 });
    mesh(geo.rbox(1.02, 0.34, 0.05, 0.02), toon(0x2a2d45), { parent: R.mug, pos: [0, 0.4, 1.5] });
    card(R.mug, 0.94, 0.27, (c, w, h) => { c.fillStyle = '#fff6c9'; c.fillRect(0, 0, w, h); txt(c, 'SORRY', w / 2, h * 0.56, h * 0.78, '#2a2d45', w * 0.95); }, { pos: [0, 0.4, 1.53] });
    S.scene.add(R.driver.root);
    return R;
  },
  update(S, t, R) {
    const snapped = t >= D.snap;
    R.road.visible = !snapped; R.mug.visible = snapped; R.wd.root.visible = !snapped;
    const u = tw(t, 0, D.merge, 0, 1, ease.inOut), cut = tw(t, D.merge, D.snap - 0.05, 0, 1, ease.inOut);
    R.sneak.root.position.set(lerp(1.7, -1.3, cut), 0, lerp(-7.5, 0.3, u) + 3.9 * cut);
    R.sneak.root.rotation.y = -0.75 * bump(t, D.merge, D.snap - D.merge - 0.05);
    R.sneak.update(t, t < D.snap ? 3 : 0); R.line.forEach((c, i) => c.update(t + i, 0));
    R.victim.root.position.z = 2.3 - 0.9 * tw(t, D.last, D.last + 0.25, 0, 1, ease.out); R.victim.root.rotation.x = 0.07 * wobble(t, D.last + 0.2, 4, 5);
    seated(R.wd, R.victim, t).express('shock'); R.wd.gesture('cheeks'); R.wd.apply();
    const car = snapped ? R.perp : R.sneak, h = seated(R.driver, car, t);
    h.express(snapped ? 'sheepish' : 'sly'); h.p.handL = [0.22, 0.24, 0.32]; h.p.handR = [-0.22, 0.24, 0.32];
    if (!snapped) h.p.lean = 0.15; else { h.p.sweat = clamp((t - D.crim) / 0.4); h.p.lookX = 0.5 * bump(t, D.crim + 0.3, 0.6); }
    h.apply();
    if (!snapped) {
      const k = tw(t, 0, D.snap, 0, 1);
      S.stage.light([0.45, 0.8, 0.55], [0, 0, -1], 9);
      S.stage.cam([5.6 - 0.2 * k, 3.8 - 0.6 * k, 9.4 + 1.2 * k], [-0.6, 0.8, -1.4 + 3.6 * k], 34);
      const q = S.stage.project(R.sneak.root.position.clone().add(V3(0, 1.9, 0))); burst(S, q[0], q[1], 70, bump(t, D.last + 0.15, 0.5), '#ff6b5e');
    } else {
      const k = tw(t, D.snap, S.dur, 0, 1, ease.out);
      S.stage.light([0.25, 0.6, 0.75], [0, 1, 30], 5);
      S.stage.cam([0, 1.55, 36.9 - 0.35 * k], [0, 1.2, 30], 30);
      S.ov.add((c) => { c.save(); c.strokeStyle = '#17131f'; c.lineWidth = 46; c.strokeRect(23, 23, 1874, 1034); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(52, 52, 1816, 976); c.restore(); });
      ui.stamp(S, t, { text: 'criminal', x: 1430, y: 300, t0: D.crim - 0.08, rot: -0.14, size: 150, color: '#e8453c' });
      ui.flash(S, t, D.snap, 0.3, '#ffffff');
    }
  },
  sfx: [[0, 'engine', { gain: -10 }], [D.merge, 'car_pass', { dur: 1.2, gain: -4 }], [D.last + 0.15, 'honk'], [D.last + 0.2, 'squeak'], [D.snap, 'shutter'], [D.crim + 0.06, 'stamp'], [D.crim + 0.45, 'sad_trombone', { gain: -10, dur: 1 }]],
  doc: { visual: 'Back in the old jam: a car wearing a burglar mask creeps up the shoulder and swerves in at the last second. Freeze into a police mugshot – height lines, plate “SORRY” – and a red stamp: “criminal”.', acting: 'The sneaky driver smirks while the cut-off driver clutches his cheeks; in the mugshot he sweats, sheepish.',
    camera: 'High three-quarter on the shoulder, then a locked, head-on mugshot.', env: 'Gridlock, then a height-chart wall.', audio: 'Engine, a swoop, a honk, camera shutter and stamp thud.', transition: 'Hard cut to sunset.' } };

// 3.1e — the traffic light retires
const E = { dis: at('3.1', 'disappear') - T31e };
function cone(parent, x, z) {
  const g = group({ parent, pos: [x, 0, z] });
  mesh(geo.rbox(0.55, 0.08, 0.55, 0.03), toon(0xe8602c), { parent: g, pos: [0, 0.04, 0] });
  mesh(geo.cone(0.23, 0.85, 20), toon(0xff7a3d), { parent: g, pos: [0, 0.5, 0] });
  mesh(geo.cyl(0.108, 0.145, 0.13, 20), toon(0xffffff), { parent: g, pos: [0, 0.48, 0] });
  for (const s of [-0.065, 0.065]) { mesh(geo.sphere(0.055, 12, 10), flat(0xffffff), { parent: g, pos: [s, 0.66, 0.13] }); mesh(geo.sphere(0.028, 10, 8), flat(0x1d1420), { parent: g, pos: [s + 0.012, 0.66, 0.18] }); }
  return g;
}
const shot31e = { id: '3.1e', start: T31e,
  build(S) {
    roadWorld(S, { time: 'sunset', lanes: 2, sky: -45, ground: 0x8fb866 });
    const R = { light: city.trafficLight({ state: 'green' }), walker: group({ parent: S.scene }) };
    R.walker.add(R.light.root); R.light.root.position.y = 0.34;
    const w = R.walker;
    R.legs = [-0.16, 0.16].map((x) => { const g = group({ parent: w, pos: [x, 0.42, 0] }); mesh(geo.capsule(0.065, 0.26), toon(0x3a3a48), { parent: g, pos: [0, -0.22, 0] }); mesh(geo.rbox(0.18, 0.1, 0.3, 0.05), toon(0x1d1420), { parent: g, pos: [0, -0.39, 0.07] }); return g; });
    const top = 0.34 + 2.82;
    R.hat = group({ parent: w, pos: [0, top, 0] });
    mesh(geo.cyl(0.4, 0.4, 0.05, 24), toon(0x8a5a3a), { parent: R.hat }); mesh(geo.cyl(0.23, 0.26, 0.28, 24), toon(0x8a5a3a), { parent: R.hat, pos: [0, 0.15, 0] }); mesh(geo.cyl(0.262, 0.265, 0.08, 24), toon(0xff6b5e), { parent: R.hat, pos: [0, 0.07, 0] });
    R.arm = group({ parent: w, pos: [0.28, 2.0, 0.05] }); mesh(geo.capsule(0.055, 0.5), toon(0x3a3a48), { parent: R.arm, pos: [0.3, 0, 0], rot: [0, 0, HP] }); mesh(geo.sphere(0.13, 14, 12), toon(0xffffff), { parent: R.arm, pos: [0.66, 0, 0] });
    mesh(geo.capsule(0.055, 0.6), toon(0x3a3a48), { parent: w, pos: [-0.36, 1.5, 0.05], rot: [0, 0, -0.5] });
    const sc = group({ parent: w, pos: [-0.62, 0.86, 0.05] });
    mesh(geo.rbox(0.55, 0.42, 0.2, 0.06), toon(0xb5653a), { parent: sc }); mesh(geo.torus(0.1, 0.025, 8, 16, PI), toon(0x5e2f22), { parent: sc, pos: [0, 0.21, 0] });
    for (const x of [-0.15, 0.15]) mesh(geo.box(0.06, 0.43, 0.215), toon(0x5e2f22), { parent: sc, pos: [x, 0, 0] });
    R.cones = group({ parent: S.scene, pos: [-1.9, 0, 1.3], rot: [0, 0.18, 0] });
    R.c = [cone(R.cones, -0.95, 0), cone(R.cones, 0.95, 0)];
    for (const x of [-0.95, 0.95]) mesh(geo.cyl(0.02, 0.02, 0.75, 8), toon(0x8a5a3a), { parent: R.cones, pos: [x * 0.99, 1.1, 0] });
    R.banner = card(R.cones, 1.9, 0.46, (c, w, h) => { c.fillStyle = '#fbf3df'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ff6b5e'; c.lineWidth = 14; c.strokeRect(9, 9, w - 18, h - 18); txt(c, 'happy retirement', w / 2, h * 0.54, h * 0.52, '#2a2440', w * 0.92); }, { pos: [0, 1.42, 0.03], res: 768 });
    R.sun = glow(0xffd070, 9, 0.9, { parent: S.scene, pos: [7, 1.5, -24] });
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1), w = R.walker, step = t * 3.6 * PI;
    S.stage.cam([0.1 + 0.3 * k, 1.9, 8.3 - 0.4 * k], [0, 1.55, 0], 32);
    S.stage.light([0.6, 0.5, 0.65], [0, 1, 0], 6);
    w.position.set(0.7 + 0.55 * t, 0.04 * Math.abs(Math.sin(step)), 0.3 - 0.55 * t);
    w.rotation.set(0, 0.35, 0.06 * Math.sin(step));
    R.legs.forEach((l, i) => { l.rotation.x = 0.55 * Math.sin(step + i * PI); });
    R.arm.rotation.z = 0.75 + 0.45 * Math.sin(t * 12); R.hat.rotation.z = -0.14 + 0.06 * Math.sin(step + 1);
    R.light.set(t > E.dis ? 'off' : 'green');
    R.c.forEach((c, i) => { c.position.y = 0.07 * Math.abs(Math.sin(t * 6 + i * 1.6)); });
    R.banner.m.position.y = 1.42 + 0.03 * Math.sin(t * 6);
    const q = S.stage.project(w.localToWorld(V3(0.2, 2.6, 0)));
    S.ov.label({ text: 'retired', x: 1640, y: 230, size: 104, t, t0: 0.2, arrowTo: [q[0] + 70, q[1]], arrowFrom: [-90, 55], bend: 0.25 });
  },
  sfx: [[0, 'swish'], [0.15, 'footstep', { n: 4 }], [0.2, 'pop', { pan: 0.4 }], [E.dis, 'click'], [E.dis + 0.1, 'party_horn', { gain: -10, pan: -0.4 }]],
  doc: { visual: 'A traffic light in a sun hat, suitcase in hand, waddles off into the sunset, waving, its lamps going dark. Two googly-eyed cones hold a banner: “happy retirement”. Label: “retired”.', acting: 'The light waddles and waves; the cones bob, sniffly and proud.',
    camera: 'Wide, slow push with the walker.', env: 'Sunset road, long shadows, big orange glow.', audio: 'Little footsteps, a click as it switches off, a sad party horn.', transition: 'Hard cut to a museum.' } };

// 3.1f — extinct
const F = { extinct: at('3.1', 'extinct') - T31f };
const drawFossil = (c, w, h) => {
  c.fillStyle = '#b9a58a'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(90,70,50,${0.15 + 0.2 * hash(i)})`; c.beginPath(); c.arc(hash(i + 1) * w, hash(i + 2) * h, 3 + 12 * hash(i + 3), 0, 7); c.fill(); }
  c.save(); c.translate(w / 2, h / 2); c.rotate(-0.1); c.fillStyle = '#ffdf6b'; c.fillRect(-w * 0.34, -h * 0.37, w * 0.68, h * 0.74);
  txt(c, 'PARKING', 0, -h * 0.22, w * 0.13, '#3a2a1a', w * 0.6); txt(c, 'TICKET', 0, -h * 0.07, w * 0.13, '#3a2a1a', w * 0.6);
  c.fillStyle = '#8a6a3a'; for (let i = 0; i < 3; i++) c.fillRect(-w * 0.26, h * (0.05 + i * 0.09), w * (0.52 - 0.1 * (i % 2)), h * 0.025);
  c.restore(); c.strokeStyle = '#6a543c'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, h * 0.7); c.lineTo(w * 0.3, h * 0.62); c.lineTo(w * 0.36, h * 0.8); c.lineTo(w * 0.62, h); c.stroke();
};
const shot31f = { id: '3.1f', start: T31f,
  build(S) {
    const R = { set: museum(S, { title: 'parking ticket', sub: 'extinct' }), teacher: cast('teacher'), kids: ['kidA', 'kidB', 'kidC'].map((n) => cast(n)) };
    P.fossilSlab({ parent: S.scene, pos: [0, R.set.caseAnchor[1], -0.25], scale: 0.8, draw: drawFossil });
    S.scene.add(R.teacher.root); R.kids.forEach((k) => S.scene.add(k.root));
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.15, 1.5, 5.3 - 0.45 * k], [0.12, 1.15, -0.25], 31);
    const T = R.teacher; T.reset(t).idle(t); T.p.x = -1.15; T.p.z = 0.05; T.p.yaw = 0.7; T.mood([[0, 'proud'], [F.extinct + 0.1, 'thinking']], t);
    T.pointAt([0, 1.0, -0.1], 'L'); T.lookAt([0, 0.95, -0.25], 0.7); T.apply();
    R.kids.forEach((h, i) => {
      h.reset(t).idle(t); h.p.x = [0.92, 1.5, 2.05][i]; h.p.z = [0.28, 0.1, 0.3][i]; h.p.yaw = -0.55 - 0.1 * i;
      h.mood([[0, ['wow', 'confused', 'suspicious'][i]], [F.extinct, i === 0 ? 'confused' : 'wow']], t);
      if (i === 0 && t > F.extinct - 0.2) h.lookAt([T.p.x, 1.2, 0.3], 0.55); else h.lookAt([0, 0.9, -0.25], 0.8);
      if (i === 0) h.pose([[0, 'rest'], [F.extinct - 0.2, 'shrug']], t);
      if (i === 2) h.gesture('chin');
      h.apply();
    });
    ui.bubble(S, t, { text: 'what’s ‘parking’?', at: R.kids[0].headWorld(0, 0.42, 0), t0: F.extinct - 0.2, size: 58 });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'gong', { gain: -14, dur: 1.5 }], [F.extinct - 0.2, 'bubble_pop'], [F.extinct + 0.35, 'cricket', { gain: -6 }]],
  doc: { visual: 'A museum: a parking ticket fossilised in a slab of rock under glass, plaque “parking ticket · extinct”. A teacher and three kids stare. A kid asks: “what’s ‘parking’?”', acting: 'Teacher points proudly, then has to think; kids gawp, frown and stroke chins; one shrugs.',
    camera: 'Symmetrical museum wide, slow push-in.', env: 'Teal gallery wall, velvet rope, spotlight on the case.', audio: 'Soft solemn gong, bubble pop, a cricket.', transition: 'Hard cut inside a gliding pod.' } };

// 3.1g — the nap
const G = { nap: at('3.1', 'nap') - T31g, belt: at('3.1', 'seatbelt') - T31g };
const shot31g = { id: '3.1g', start: T31g,
  build(S) {
    city.skyDome(S, { time: 'day', focus: [0, 1, 0], shadow: 5 });
    const sc = S.scene, R = { hero: cast('mango'), far: [] };
    city.ground({ parent: sc, pos: [0, -1.2, 0], color: 0x8fd474 });
    for (let i = 0; i < 12; i++) R.far.push({ o: i % 3 ? city.tree({ parent: sc, s: 1.3, kind: i % 2 ? 'round' : 'blossom' }) : city.building({ parent: sc, w: 2.6, d: 1.5, floors: 2, color: city.CANDY[i % 8], screen: false }), i, b: !(i % 3) });
    // cabin: floor, low wall, window frame, roof
    const body = toon(0x8ed1fc), trim = toon(0xfbf7ef);
    const bx = (mat, w, h, d, x, y, z, r = 0.08) => mesh(geo.rbox(w, h, d, r), mat, { parent: sc, pos: [x, y, z] });
    bx(toon(0x5d6f96), 5.4, 0.2, 2.2, 0, -0.1, 0, 0.05);
    bx(body, 5.4, 0.85, 0.2, 0, 0.42, -0.95); bx(trim, 5.4, 0.1, 0.3, 0, 0.88, -0.93, 0.04);
    bx(body, 5.4, 0.5, 0.25, 0, 2.62, -0.95, 0.2);
    for (const x of [-2.15, 1.3]) bx(body, 0.2, 1.8, 0.22, x, 1.65, -0.95);
    bx(toon(0xff8a80), 1.2, 1.3, 0.28, -0.4, 0.95, -0.55, 0.14); bx(toon(0xff8a80), 1.25, 0.24, 0.8, -0.4, 0.34, -0.15, 0.1);
    bx(body, 1.2, 0.8, 0.7, 1.45, 0.38, -0.2, 0.2); bx(trim, 1.26, 0.09, 0.76, 1.45, 0.8, -0.2, 0.04);
    R.dash = rooms.screen(sc, 0.82, 0.54, { pos: [1.3, 1.14, 0.18], rot: [-0.06, -0.2, 0], frame: 0x2a2d45 });
    const h = R.hero; sc.add(h.root);
    const mask = group(); mesh(geo.sphere(1, 24, 12), toon(0x7a5bd6), { parent: mask, scale: [0.31, 0.105, 0.06] });
    for (const s of [-0.13, 0.13]) mesh(geo.torus(0.06, 0.012, 6, 16, PI), flat(0xfff0c0), { parent: mask, pos: [s, 0.02, 0.062], rot: [0, 0, PI] });
    for (const s of [-1, 1]) mesh(geo.box(0.02, 0.035, 0.3), toon(0x4a3a90), { parent: mask, pos: [s * 0.34, 0, -0.13], rot: [0, s * 0.4, 0] });
    h.attach(mask, 'head', { pos: [0, 0.045, 0.375], rot: [-0.05, 0, 0] });
    h.attach(mesh(geo.torus(0.25, 0.09, 12, 24, PI * 1.55), toon(0xffd166)), 'body', { pos: [0, 0.34, 0.03], rot: [HP, 0, HP + PI * 0.23] });
    const bl = group(); mesh(geo.rbox(0.74, 0.34, 0.2, 0.09), toon(0x63c9b8), { parent: bl });
    for (const y of [-0.07, 0.07]) mesh(geo.box(0.73, 0.03, 0.21), toon(0xfbf7ef), { parent: bl, pos: [0, y, 0] });
    h.attach(bl, 'body', { pos: [0, 0.0, 0.3], rot: [-0.35, 0, 0] });
    const belt = group(); mesh(geo.rbox(0.82, 0.09, 0.05, 0.02), toon(0x2a2d45), { parent: belt }); mesh(geo.rbox(0.14, 0.12, 0.07, 0.02), toon(0xffc83d), { parent: belt, pos: [-0.2, 0, 0.01] });
    h.attach(belt, 'body', { pos: [0, 0.07, 0.45], rot: [-0.35, 0, 0.45] });
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.45 - 0.2 * k, 1.5, 4.9 - 0.55 * k], [0.25, 1.15, -0.3], 30);
    S.stage.light([0.35, 0.7, 0.65], [0, 0.8, 0], 3);
    R.far.forEach(({ o, i, b }) => { const g = o.root ?? o, x = ((((i * 2.6 - 4.2 * t) % 31.2) + 31.2) % 31.2) - 15.6; g.position.set(x, -1.2 + (b ? 0 : 0.0), b ? -12 : -7 - hash(i) * 2); });
    const h = R.hero; h.reset(t).idle(t, 0.3); rooms.sitAt(h, { pos: [-0.4, 0.46, -0.02], yaw: 0.18 });
    const breath = Math.sin(t * 2.6);
    h.express('asleep'); h.p.lean = -0.1; h.p.headRoll = 0.2 + 0.03 * breath; h.p.headPitch = -0.06 + 0.04 * breath; h.p.squash = 1 + 0.015 * breath;
    h.p.open = Math.max(h.p.open, 0.18 + 0.14 * breath);
    h.p.handL = [0.26, 0.1, 0.38]; h.p.handR = [-0.26, 0.1, 0.38];
    h.p.bounce += 0.008 * Math.sin(t * 9);
    h.apply();
    R.dash.draw((c, w, h) => { const sh = t > G.nap - 0.1; drawAIFace(c, sh ? w * 0.3 : w / 2, h / 2, h * (sh ? 0.62 : 0.8), { color: MINT }); if (sh) txt(c, 'shh', w * 0.73, h * 0.52, h * 0.34, MINT, w * 0.46); });
    const hw = S.stage.project(h.headWorld(0.3, 0.3, 0.2));
    S.ov.add((c) => { for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; c.save(); c.globalAlpha = bump(u, 0, 1); c.lineWidth = 10; c.strokeStyle = '#241a3a'; c.fillStyle = '#fff'; c.font = `900 ${40 + 46 * u}px ${FONT}`; const x = hw[0] + 30 + 150 * u, y = hw[1] - 190 * u; c.strokeText('z', x, y); c.fillText('z', x, y); c.restore(); } });
    S.ov.label({ text: 'the commute', x: 1420, y: 225, size: 92, t, t0: 0.5, arrowTo: [hw[0] + 130, hw[1] + 40], arrowFrom: [-80, 70], bend: 0.3 });
  },
  sfx: [[0, 'whoosh', { gain: -6 }], [0.2, 'snore', { gain: -5 }], [0.5, 'pop'], [G.nap - 0.1, 'bot_talk', { gain: -10, pan: 0.4 }], [1.9, 'snore', { gain: -7 }], [G.belt, 'click']],
  doc: { visual: 'Inside a gliding pod: Mango fast asleep with a sleep mask, neck pillow, blanket and a buckled seatbelt, zzz floating up. The dash smiley shushes: “shh”. Trees and houses slide past. Label: “the commute”.', acting: 'Deep sleepy breathing, head lolling, mouth opening and closing.',
    camera: 'Medium shot through the cabin, slow push-in.', env: 'Sky-blue pod cabin, coral seat, scenery scrolling in the window.', audio: 'Snores, soft pop, a whisper chirp, the seatbelt click.', transition: 'Cut to a warning sign.' } };

// ───────────── 3.2 — Gary ─────────────
const T32b = at('3.2', 'still') - 0.12, T32c = at('3.2', 'The other') - 0.1, T33a = bs('3.3') - 0.15;
const Y = { danger: at('3.2', 'danger') - T32a, road: at('3.2', 'road') - T32a, gary: at('3.2', 'Gary') - T32a };
function tongue(h) { h.attach(mesh(geo.sphere(1, 16, 10), toon(0xff6b81), { scale: [0.055, 0.075, 0.035] }), 'head', { pos: [0.075, -0.215, 0.36] }); return h; }
function drive(h, car, t) {
  seated(h, car, t); h.p.y += 0.2; h.p.lean = 0.22; h.p.handL = [0.2, 0.26, 0.36]; h.p.handR = [-0.2, 0.26, 0.36]; h.p.gripL = 'fist'; h.p.gripR = 'fist'; return h;
}
const shot32a = { id: '3.2a', start: T32a,
  build(S) {
    roadWorld(S, { lanes: 2 });
    const R = { car: city.oldCar({ parent: S.scene }), gary: tongue(cast('gary')), trees: [] };
    R.sign = city.roadSign({ parent: S.scene, kind: 'warning', text: 'CAUTION:\nGARY', w: 1.5, pos: [-3.7, 0, 1.0], rot: [0, 0.2, 0] });
    for (let i = 0; i < 6; i++) city.tree({ parent: S.scene, pos: [(i % 2 ? 1 : -1) * 6.3, 0, -3 - i * 3.4], kind: i % 3 ? 'round' : 'pine' });
    S.scene.add(R.gary.root);
    return R;
  },
  update(S, t, R) {
    const rev = tw(t, Y.road - 0.35, Y.road + 0.45, 0, 1, ease.inOut), k = tw(t, 0, S.dur, 0, 1, ease.out);
    const z = lerp(-9, 0, tw(t, 0, S.dur - 0.5, 0, 1, ease.out)), x = 0.5 + 0.35 * Math.sin(t * 4.3);
    R.car.root.position.set(x, 0, z); R.car.root.rotation.y = 0.14 * Math.cos(t * 4.3); R.car.update(t, 5);
    const h = drive(R.gary, R.car, t); h.mood([[0, 'determined'], [Y.gary, 'suspicious'], [Y.gary + 0.55, 'evil']], t);
    h.p.headPitch = 0.05; h.p.lookX = 0.2 * Math.sin(t * 2.6); h.p.open = 0.22; h.apply();
    // start tight on the sign, then swing to the menace
    S.stage.cam([lerp(-3.1, 1.6, rev), lerp(1.55, 1.85, rev), lerp(6.6 - 0.5 * k, 5.7 - 1.0 * tw(t, Y.road, S.dur, 0, 1), rev)], [lerp(-3.7, x * 0.3 - 0.1, rev), lerp(1.7, 1.2, rev), lerp(1.0, 0, rev)], 31);
    S.stage.light([0.4, 0.75, 0.6], [0, 0, -1], 9);
    ui.lowerThird(S, t, { name: 'gary', role: 'drives himself', t0: Y.gary - 0.1 });
    ui.tint(S, '#3a1030', 0.16 * (1 - rev));
  },
  sfx: [[0, 'timpani', { gain: -4 }], [Y.road - 0.3, 'whoosh'], [Y.road, 'engine', { gain: -4 }], [Y.gary - 0.1, 'pop', { pan: -0.4 }], [Y.gary + 0.2, 'honk', { pitch: -6, gain: -5 }]],
  doc: { visual: 'A yellow warning sign: “CAUTION: GARY”. The camera swings to a dented brown car wobbling toward us, belching smoke, Gary hunched over the wheel with his tongue out. Name card: “gary · drives himself”.', acting: 'Intense squint and tongue of concentration, then a slightly unhinged grin.',
    camera: 'Close on the sign, swing to reveal the car, push in.', env: 'Empty road, trees, ominous tint at the start.', audio: 'Timpani, whoosh, sputtering engine, a wheezy horn.', transition: 'Cut in through the windscreen.' } };

const shot32b = { id: '3.2b', start: T32b,
  build(S) {
    roadWorld(S, { lanes: 2 });
    const R = { car: city.oldCar({ parent: S.scene, smoke: false }), gary: tongue(cast('gary')), trees: [], mug: P.coffeeCup({ parent: S.scene }), food: P.sandwich({ parent: S.scene }) };
    for (let i = 0; i < 14; i++) R.trees.push(city.tree({ parent: S.scene, kind: i % 3 ? 'round' : 'pine' }));
    S.scene.add(R.gary.root);
    return R;
  },
  update(S, t, R) {
    const sw = Math.sin(t * 5.2), k = tw(t, 0, S.dur, 0, 1, ease.out);
    R.car.update(t, 4); R.car.root.rotation.y = 0.11 * sw; R.car.root.position.x = 0.16 * sw; R.car.body.rotation.z = -0.045 * Math.cos(t * 5.2);
    R.trees.forEach((g, i) => { const u = (((i * 2.6 + 8 * t) % 36.4) + 36.4) % 36.4; g.position.set((i % 2 ? 1 : -1) * 5.2 - 1.4 * sw, 0, 2 - u); });
    const h = seated(R.gary, R.car, t);
    h.p.y += 0.15; h.p.lean = 0.12; h.p.handL = [0.45, 0.5 + 0.03 * sw, 0.34]; h.p.handR = [-0.43, 0.42 - 0.03 * sw, 0.36]; h.p.elbowL = [1, -0.6, 0]; h.p.elbowR = [-1, -0.6, 0];
    h.p.footR = [-0.05, 0.62, 0.44 + 0.02 * sw];
    h.mood([[0, 'determined'], [0.9, 'pleased']], t); h.p.open = 0.3 + 0.2 * bump(t, 0.9, 0.3);
    h.p.headRoll = -0.14 * sw; h.p.lookX = -0.3 * sw;
    h.apply();
    R.mug.position.copy(h.handWorld('L')).add(V3(0.02, 0.09, 0.08)); R.mug.scale.setScalar(1.35); R.mug.rotation.z = 0.35 * sw;
    R.food.position.copy(h.handWorld('R')).add(V3(-0.02, 0.0, 0.1)); R.food.scale.setScalar(1.25); R.food.rotation.set(0.5, 0, -0.2 - 0.25 * sw);
    S.stage.cam([0.62 - 0.1 * k, 1.66, 4.3 - 0.35 * k], [0.3, 1.14, 0], 29);
    S.stage.light([0.3, 0.55, 0.8], [0, 1, 0], 4);
    ui.lowerThird(S, t, { name: 'gary', role: 'drives himself', t0: -1 });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0, 'engine', { gain: -8 }], [0.35, 'squeak'], [0.9, 'slurp', { gain: -6 }], [1.05, 'squeak', { pitch: 3 }]],
  doc: { visual: 'Through the windscreen: coffee in one hand, sandwich in the other, a knee up on the wheel. The car swerves and the world sways with it.', acting: 'Grim focus → blissful slurp while veering.',
    camera: 'Front-on through the windscreen, slight push.', env: 'Trees whipping past.', audio: 'Engine, tyre squeaks, a long slurp.', transition: 'Cut to a top-down view.' } };

const Q = { give: at('3.2', 'give') - T32c, lot: at('3.2', 'a lot') - T32c, room: at('3.2', 'room') - T32c };
const shot32c = { id: '3.2c', start: T32c,
  build(S) {
    const R = { set: city.highway(S, { n: 28, lanes: 4, speed: 5 }), car: city.oldCar({ parent: S.scene }) };
    return R;
  },
  update(S, t, R) {
    const gx = -1.2 + 0.5 * t + 0.6 * Math.sin(t * 2.1), gz = 1.7 * Math.sin(t * 3.4), r = 4.2 + 2.0 * tw(t, 0.1, Q.give + 0.3, 0, 1, ease.outBack);
    R.car.root.position.set(gx, 0, gz); R.car.root.rotation.y = HP - 0.55 * Math.cos(t * 3.4); R.car.root.scale.setScalar(1.1); R.car.update(t, 6);
    R.set.update(t, { gap: { x: gx, z: gz, r } });
    const k = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([0, 33 - 3 * k, 12 - 2 * k], [0, 0, 0.8], 36);
    const q = S.stage.project([gx, 0.8, gz]);
    ui.circleMark(S, t, { x: q[0], y: q[1], rx: 290, ry: 235, t0: Q.lot - 0.15, dur: 0.5, color: '#fff', width: 12 });
    // the pod just outside the bubble, upper left, says what everyone is thinking
    let best = null, bd = 1e9; for (const c of R.set.flow.cars) { const p = c.root.position, d = Math.hypot(p.x - (gx - 6.5), p.z - (gz - 2.5)); if (d < bd) { bd = d; best = p; } }
    ui.bubble(S, t, { kind: 'ai', text: 'nope.', at: [best.x, 2.2, best.z], t0: Q.give, size: 56 });
    S.ov.label({ text: 'a lot of room', x: 1390, y: 180, size: 100, t, t0: Q.lot, arrowTo: [q[0] + 150, q[1] - 130], arrowFrom: [-40, 70], bend: 0.3 });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0, 'engine', { gain: -9 }], [0.15, 'slide', { gain: -8 }], [Q.give, 'bot_talk'], [Q.lot - 0.1, 'scribble'], [Q.lot, 'pop'], [Q.room + 0.3, 'honk', { pitch: -6, gain: -6 }]],
  doc: { visual: 'Top-down: the perfect pod flow bulges into a huge empty circle around Gary’s weaving car. A pod says “nope.” A hand-drawn ring and the label “a lot of room”.', acting: 'Pods lean away as they swerve round; Gary zigzags obliviously.',
    camera: 'Straight down-ish, slow descent.', env: 'Four-lane highway with trees.', audio: 'Engine, slide whistle as the gap opens, a chirp, marker scribble.', transition: 'Hard cut to the office.' } };

// ───────────── 3.3 — the job gets thinner ─────────────
const T33b = at('3.3', 'It gets') - 0.15, T33c = at('3.3', 'First') - 0.12, T33d = at('3.3', 'Then it writes') - 0.12, T33e = at('3.3', 'Then it reads') - 0.12,
  T33f = at('3.3', 'Because') - 0.12, T34a = bs('3.4') - 0.15;

const drawReport = (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); txt(c, 'report', w / 2, h * 0.14, w * 0.24, '#2a2d45'); c.fillStyle = '#b8bdd0'; for (let i = 0; i < 6; i++) c.fillRect(w * 0.12, h * (0.3 + i * 0.1), w * (0.76 - 0.2 * (i % 3 === 2)), h * 0.035); };
const drawDoc = (k) => (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); txt(c, 'report', w * 0.24, h * 0.14, h * 0.13, '#2a2d45'); c.fillStyle = '#8a92b4'; for (let i = 0; i < Math.floor(k); i++) c.fillRect(w * 0.08, h * (0.28 + (i % 8) * 0.085), w * (0.5 + 0.34 * hash(i)), h * 0.04); };
function drawPie(c, w, h, share) {
  c.fillStyle = '#1b2140'; c.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, r = h * 0.43, a0 = -PI / 2, a1 = a0 + share * PI * 2;
  c.fillStyle = '#63f5e1'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  c.fillStyle = '#ff9a3d'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, a0, a1); c.closePath(); c.fill();
  c.strokeStyle = '#1b2140'; c.lineWidth = 6; c.beginPath(); c.moveTo(cx, cy - r); c.lineTo(cx, cy); c.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r); c.stroke();
  if (share > 0.2) txt(c, 'you', cx + Math.cos((a0 + a1) / 2) * r * 0.55, cy + Math.sin((a0 + a1) / 2) * r * 0.55, h * 0.14, '#2a1a10');
  drawAIFace(c, cx - r * 0.38, cy + r * 0.22, h * 0.24 * clamp((0.8 - share) * 2), { color: '#141a33' });
}
const DESK_Y = 0.66;
function officeRoom(S, o = {}) {
  const rm = rooms.room(S, { w: 13, d: 9, h: 5, wallZ: -2.4, wall: 0xaebbd4, wall2: 0x9aa9c6, floor: 'carpet', look: { lightCol: 0xfff8ee, shadeCol: 0xb0b4e4, rimCol: 0xfff0c0 }, light: { focus: [0, 0.6, -0.3], size: 5 } });
  for (const x of [-2.6, 2.6]) rm.addToWall(rooms.windowWall({ view: 'city', w: 1.9, h: 1.4, curtains: false }), x, 1.75);
  if (o.poster !== false) { const ps = rooms.poster({ text: 'teamwork!', bg: 0xffc83d, color: 0x2a2d45, w: 1.7, h: 0.4, res: 512 }); ps.name = 'poster'; rm.addToWall(ps, 0, 2.55); }
  rooms.plant({ parent: S.scene, pos: [-4.2, 0, -1.7], kind: 'tall', scale: 1.1 }); rooms.waterCooler({ parent: S.scene, pos: [4.1, 0, -1.8] });
  return rm;
}
/** Mango's desk: seat on the left turned to the monitor on the right, in-tray at the far left corner */
function myDesk(S) {
  const R = {};
  rooms.desk({ parent: S.scene, pos: [0, 0, 0.1], w: 2.3, d: 0.8, panel: false });
  R.chair = rooms.officeChair({ parent: S.scene, pos: [-0.3, 0, -0.55], color: 0xffc83d });
  R.mon = rooms.monitor({ parent: S.scene, pos: [0.55, DESK_Y, 0.05], rot: [0, -0.62, 0], w: 0.72, h: 0.48 });
  R.kb = mesh(geo.rbox(0.46, 0.03, 0.18, 0.012), toon(0x3a3f63), { parent: S.scene, pos: [-0.08, DESK_Y + 0.015, 0.12], rot: [0, 0.3, 0] });
  mesh(geo.rbox(0.42, 0.06, 0.36, 0.02), toon(0x5d6f96), { parent: S.scene, pos: [-0.9, DESK_Y + 0.03, 0.02] });
  R.stack = P.paperStack({ parent: S.scene, pos: [-0.9, DESK_Y + 0.06, 0.02], h: 1.25, w: 0.3, d: 0.26 });
  return R;
}
const setStack = (R, h, t) => { R.stack.setH(Math.max(0.012, h)); R.stack.root.rotation.z = 0.018 * Math.sin(t * 2.2) * clamp(h); };
function atDesk(h, t) { h.reset(t).idle(t); rooms.sitAt(h, { pos: [-0.3, 0.46, -0.42], yaw: 0.42 }); return h; }
const typing = (h, t, amp = 1) => { h.p.handL = [0.16, 0.2 + amp * 0.045 * Math.abs(Math.sin(t * 17)), 0.36]; h.p.handR = [-0.16, 0.2 + amp * 0.045 * Math.abs(Math.sin(t * 17 + 1.6)), 0.36]; };

const J = { job: at('3.3', 'job') - T33a, vanish: at('3.3', 'vanish') - T33a, thin: at('3.3', 'thinner') - T33b, helps: at('3.3', 'helps') - T33c, writes: at('3.3', 'writes') - T33d, reads: at('3.3', 'reads') - T33e };
const shot33a = { id: '3.3a', start: T33a,
  build(S) { officeRoom(S); const R = { ...myDesk(S), hero: cast('mango') }; S.scene.add(R.hero.root); return R; },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([-0.35 + 0.6 * k, 1.75, 4.7 - 0.55 * k], [-0.15, 1.25, -0.2], 31);
    setStack(R, 1.25 + 0.04 * pop(t, J.job, 0.2), t);
    const sheet = R.sheet ??= P.paper({ parent: S.scene, draw: drawReport });
    const u = clamp((t - J.job + 0.35) / 0.35); sheet.position.set(-0.9, lerp(3.1, 2.0, ease.in(u)), 0.02); sheet.rotation.set(-HP + 0.5 * (1 - u), 0, 0.2);
    R.mon.screen.draw(drawDoc(2 + t * 2.4));
    const h = atDesk(R.hero, t); h.mood([[0, 'determined'], [J.job, 'worried'], [J.vanish, 'neutral'], [J.vanish + 0.8, 'determined']], t);
    typing(h, t, t > J.job && t < J.vanish ? 0 : 1);
    if (t > J.job - 0.05 && t < J.vanish + 0.2) h.lookAt([-0.9, 2.1, 0.05]); else h.lookAt([0.55, 1.0, 0.1], 0.7);
    h.apply();
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'typing', { dur: 1, gain: -5 }], [J.job, 'thud', { pan: -0.4, gain: -5 }], [J.job + 0.05, 'paper', { pan: -0.4 }], [J.vanish + 0.4, 'typing', { dur: 1.4, gain: -5 }]],
  doc: { visual: 'Office. Mango types beside an in-tray stacked into a teetering tower; one more report lands on top.', acting: 'Busy typing → worried glance up at the tower → back to work.',
    camera: 'Medium wide, slow push and drift.', env: 'Periwinkle office, city windows, “teamwork!” poster.', audio: 'Keyboard clatter, paper thud.', transition: 'Cut in on his monitor.' } };

const shot33b = { id: '3.3b', start: T33b,
  build(S) { officeRoom(S); const R = { ...myDesk(S), hero: cast('mango') }; S.scene.add(R.hero.root);
    R.mon.root.position.set(0.3, DESK_Y, 0.2); R.mon.root.rotation.y = 0; R.mon.root.scale.setScalar(1.35); R.kb.visible = false; R.chair.root.visible = false;
    return R; },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([-0.1, 1.5, 3.55 - 0.3 * k], [-0.22, 1.3, 0.1], 30);
    const share = lerp(0.62, 0.035, tw(t, 0.25, J.thin + 0.15, 0, 1, ease.inOut));
    R.mon.screen.draw((c, w, h) => drawPie(c, w, h, share));
    // the tower sheds paper in step with the slice
    const H = t < 0.55 ? 1.25 : t < J.thin ? lerp(0.42, 0.14, tw(t, 0.55, J.thin, 0, 1)) : 0.012;
    setStack(R, H, t);
    const h = R.hero; h.reset(t).idle(t); h.p.x = 1.28; h.p.z = -0.35; h.p.yaw = -0.45; h.p.y = -0.02;
    h.mood([[0, 'neutral'], [J.thin - 0.3, 'worried'], [J.thin + 0.25, 'sheepish']], t); h.lookAt([0.3, 1.2, 0.4], 0.75); h.apply();
    S.ov.label({ text: 'your job', x: 1520, y: 250, size: 100, t, t0: J.thin - 0.35, arrowTo: [1335, 420], arrowFrom: [-60, 70], bend: 0.25 });
  },
  sfx: [[0.25, 'slide', { gain: -6 }], [0.55, 'rustle', { pan: -0.4 }], [J.thin, 'rustle', { pan: -0.4, pitch: 4 }], [J.thin - 0.35, 'pop', { pan: 0.4 }], [J.thin + 0.2, 'squeak']],
  doc: { visual: 'His monitor shows a pie chart of “your job”: the orange “you” slice narrows to a sliver as mint fills the rest, while the in-tray drops from tower to a few sheets to one. Label: “your job” pointing at the sliver.', acting: 'Mango peers in from the side: neutral → worried → sheepish.',
    camera: 'Close on the screen and tray, slow push-in.', env: 'Same desk.', audio: 'Slide whistle, paper rustles, pop.', transition: 'Cut back to the desk.' } };

function helperScene(S) {
  officeRoom(S);
  const R = { ...myDesk(S), hero: cast('mango'), bot: new Bot({ parent: S.scene }) };
  S.scene.add(R.hero.root); return R;
}
const stepCard = (S, t, text, color, x = 330) => ui.tag(S, t, { text, x, y: 160, t0: 0.12, size: 64, icon: null, bg: color });
const shot33c = { id: '3.3c', start: T33c, build: helperScene,
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.45 - 0.2 * k, 1.65, 4.1 - 0.4 * k], [0.02, 1.2, -0.2], 30);
    setStack(R, 0.012, t); R.mon.screen.draw(drawDoc(5 + t));
    const arrive = tw(t, 0, 0.55, 0, 1, ease.outBack), b = R.bot;
    b.reset(t).idle(t); b.p.x = lerp(-2.6, -0.92, arrive); b.p.z = -0.35; b.p.y = 0.95; b.p.yaw = 0.55; b.p.roll = -0.16 * arrive;
    b.lookAt([0.55, 1.0, 0.1], 0.6); if (t > J.helps - 0.2) b.p.handWorldL = [0.16, 1.22 + 0.02 * Math.sin(t * 9), 0.2];
    b.p.gripL = 'point'; b.p.talk = t > J.helps && t < J.helps + 0.8 ? 1 : 0; b.apply();
    const h = atDesk(R.hero, t); h.mood([[0, 'determined'], [J.helps - 0.1, 'surprise'], [J.helps + 0.6, 'happy']], t);
    typing(h, t, t < J.helps - 0.1 ? 1 : 0.15);
    if (t < J.helps) h.lookAt([0.55, 1.0, 0.1], 0.6); else h.lookAt([b.p.x, 1.5, 0.3], 0.55);
    if (t > J.helps + 0.6) h.nod(t, J.helps + 0.6, 2);
    h.apply();
    ui.bubble(S, t, { kind: 'ai', text: 'maybe a comma?', at: b.headWorld(0, 0.12, 0), t0: J.helps - 0.05, size: 50 });
    stepCard(S, t, '1 · helps', '#3ec48a', 1540);
  },
  sfx: [[0, 'whoosh', { gain: -6 }], [0.05, 'servo', { gain: -10, pan: -0.4 }], [0.12, 'pop', { pan: -0.5 }], [J.helps - 0.05, 'bot_talk', { pan: -0.3 }], [J.helps + 0.6, 'blip']],
  doc: { visual: 'A small helper bot floats over Mango’s shoulder and politely points at the screen: “maybe a comma?”. Step card: “1 · helps”.', acting: 'Mango starts, then nods gratefully; the bot tilts and points.',
    camera: 'Medium, gentle push.', env: 'Same desk, one lonely sheet.', audio: 'Servo, chirp, pops.', transition: 'Hard cut: the bot has taken the chair.' } };

const coffeeCupFor = (R, h) => { R.cup.position.copy(h.handWorld('R')).add(V3(0.0, 0.05, 0.09)); };
const shot33d = { id: '3.3d', start: T33d,
  build(S) { const R = helperScene(S); R.cup = P.coffeeCup({ parent: S.scene }); R.cup.scale.setScalar(1.3); return R; },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([1.0 - 0.3 * k, 1.8, 4.2 - 0.35 * k], [-0.15, 1.22, -0.25], 30);
    setStack(R, 0.012 + 0.1 * tw(t, J.writes, S.dur, 0, 1), t); R.mon.screen.draw(drawDoc(t * 30));
    const b = R.bot, fast = t > J.writes - 0.2 ? 1 : 0.2;
    b.reset(t).idle(t); b.p.x = -0.28; b.p.z = -0.38; b.p.y = 0.5 + 0.012 * Math.sin(t * 40) * fast; b.p.yaw = 0.4; b.lookAt([0.55, 1.0, 0.1], 0.6);
    b.p.handWorldL = [0.02 + 0.09 * Math.sin(t * 47) * fast, 0.74 + 0.07 * Math.abs(Math.sin(t * 38)) * fast, 0.1];
    b.p.handWorldR = [-0.24 + 0.09 * Math.sin(t * 41 + 2) * fast, 0.74 + 0.07 * Math.abs(Math.cos(t * 44)) * fast, 0.05];
    b.apply();
    const h = R.hero; h.reset(t).idle(t); h.p.x = -1.15; h.p.z = -0.95; h.p.yaw = 0.55;
    h.mood([[0, 'surprise'], [J.writes + 0.15, 'wow'], [J.writes + 0.85, 'pleased']], t);
    h.gesture('holdR'); h.lookAt([0.2, 0.9, 0], 0.75); h.apply(); coffeeCupFor(R, h);
    const q = S.stage.project([-0.1, 0.78, 0.15]);
    burst(S, q[0] + 10, q[1] + 20, 90, t > J.writes - 0.2 ? 0.55 + 0.45 * Math.sin(t * 30) : 0, '#fff', 4, PI * 0.2, PI * 0.8);
    stepCard(S, t, '2 · writes', '#ffb02e');
  },
  sfx: [[0, 'whoosh', { gain: -6 }], [0.1, 'typing', { dur: 2, pitch: 6 }], [0.12, 'pop', { pan: -0.5 }], [J.writes, 'printer', { gain: -12, dur: 1.2 }], [J.writes + 0.9, 'slurp', { gain: -8 }]],
  doc: { visual: 'The bot is now in the chair, hands a blur, pages filling the screen. Mango stands behind holding a coffee, watching. Step card: “2 · writes”.', acting: 'Mango: surprised → wowed → quietly pleased.',
    camera: 'Three-quarter from the right, slight push.', env: 'Same desk, a new pile growing.', audio: 'Hyper-speed typing, printer buzz, a slurp.', transition: 'Cut to the desk next door.' } };

function twoDesks(S) {
  officeRoom(S, { poster: false });
  const R = { bots: [new Bot({ parent: S.scene }), new Bot({ parent: S.scene, shellTint: 'lilac' })], hero: cast('mango'), cup: P.coffeeCup({ parent: S.scene }) };
  for (const s of [-1, 1]) {
    rooms.desk({ parent: S.scene, pos: [s * 1.45, 0, 0.15], w: 1.15, d: 0.75, panel: false });
    rooms.monitor({ parent: S.scene, pos: [s * 1.85, DESK_Y, 0.0], rot: [0, -s * 0.9, 0], w: 0.5, h: 0.36 }).screen.face(0, {});
    mesh(geo.rbox(0.36, 0.03, 0.16, 0.012), toon(0x3a3f63), { parent: S.scene, pos: [s * 1.2, DESK_Y + 0.015, 0.25], rot: [0, -s * 0.6, 0] });
  }
  R.paper = P.paper({ parent: S.scene, draw: drawReport }); R.cup.scale.setScalar(1.3);
  S.scene.add(R.hero.root);
  return R;
}
function deskBot(b, s, t) { b.reset(t).idle(t); b.p.x = s * 1.45; b.p.z = -0.22; b.p.y = 0.66; b.p.yaw = -s * 0.75; return b; }
const shot33e = { id: '3.3e', start: T33e,
  build(S) { const R = twoDesks(S); R.stamp = P.stampTool({ parent: S.scene, scale: 1.2 });
    R.mark = card(R.paper, 0.22, 0.09, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e8453c'; c.lineWidth = 16; c.strokeRect(10, 10, w - 20, h - 20); txt(c, 'READ', w / 2, h * 0.54, h * 0.66, '#e8453c', w * 0.85); }, { pos: [0, -0.09, 0.012], res: 256 }).m;
    return R; },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.4 + 0.2 * k, 1.6, 4.5 - 0.45 * k], [0.7, 1.12, -0.2], 31);
    const catchT = J.reads - 0.12, stampT = J.reads + 0.45, u = tw(t, catchT - 0.45, catchT, 0, 1);
    const b0 = deskBot(R.bots[0], -1, t); b0.p.handWorldL = [-1.05, 1.1 + 0.3 * bump(t, catchT - 0.55, 0.3), 0.2]; b0.lookAt([1.45, 1.1, 0]); b0.apply();
    const b = deskBot(R.bots[1], 1, t), held = [1.02, 0.96, 0.4];
    const scan = t > catchT && t < stampT;
    b.p.eyes = t > stampT + 0.15 ? 'happy' : scan ? 'wide' : 'pill';
    if (t < catchT) b.lookAt([-1.4, 1.3, 0]); b.p.lookX = scan ? Math.sin((t - catchT) * 34) : b.p.lookX; b.p.lookY = scan ? -0.3 + (t - catchT) : b.p.lookY;
    b.p.handWorldR = [held[0] - 0.14, held[1] - 0.05, held[2] + 0.02];
    const hit = bump(t, stampT - 0.14, 0.34), sp = [lerp(1.42, held[0], hit), held[1] - 0.09, lerp(0.75, held[2] + 0.05, hit)];
    b.p.handWorldL = [sp[0] + 0.02, sp[1], sp[2] + 0.2]; b.apply(); R.mark.visible = t > stampT + 0.02;
    R.paper.position.set(lerp(-1.05, held[0], u), lerp(1.2, held[1], u) + 0.75 * Math.sin(u * PI), lerp(0.2, held[2], u)); R.paper.rotation.set(-0.15, -0.3 * u, (1 - u) * 7); R.paper.scale.setScalar(1.15);
    R.stamp.position.set(...sp); R.stamp.rotation.set(HP, 0, 0);
    const h = R.hero; h.reset(t).idle(t); h.p.x = 0.1; h.p.z = -1.7; h.p.yaw = 0.3; h.mood([[0, 'neutral'], [J.reads + 0.2, 'confused']], t);
    h.gesture('holdR'); h.lookAt([R.paper.position.x, R.paper.position.y, R.paper.position.z], 0.8); h.apply(); coffeeCupFor(R, h);
    if (t > stampT + 0.14) { const q = S.stage.project(R.paper.position); ui.tag(S, t, { text: 'read in 0.2 s', icon: 'check', x: q[0] + 90, y: q[1] - 320, t0: stampT + 0.14, size: 48 }); }
    stepCard(S, t, '3 · reads', '#8b6cf0');
  },
  sfx: [[0, 'whoosh', { gain: -6 }], [J.reads - 0.57, 'swish'], [J.reads - 0.12, 'paper', { pan: 0.4 }], [J.reads - 0.05, 'type_on', { dur: 0.45, pan: 0.4 }], [J.reads + 0.55, 'stamp', { pan: 0.4 }], [J.reads + 0.6, 'ding', { pan: 0.4, gain: -5 }]],
  doc: { visual: 'A second bot at the next desk catches the flying report, scans it in a flash and stamps it: “read in 0.2 s”. Mango is a small figure in the background. Step card: “3 · reads”.', acting: 'The bot’s eyes dart line by line, then turn happy; Mango frowns, confused.',
    camera: 'Wider, favouring the new desk.', env: 'Two desks.', audio: 'Swish, paper snap, rapid ticks, stamp, ding.', transition: 'Cut to a symmetrical two-desk wide.' } };

const V = { because: at('3.3', 'Because') - T33f, report: at('3.3', 'report') - T33f, always: at('3.3', 'always') - T33f, another: at('3.3', 'another') - T33f };
const HIT = 0.72, HIT0 = 0.15;
const shot33f = { id: '3.3f', start: T33f, build: twoDesks,
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([0, 1.65, 5.6 - 0.75 * k], [0, 1.2, -0.2], 31);
    const n = Math.floor((t - HIT0) / HIT), u = t < HIT0 ? 0 : (t - HIT0) / HIT - n, dir = (((n % 2) + 2) % 2) ? -1 : 1;
    const x = t < HIT0 ? -1.05 : dir * lerp(-1.05, 1.05, u), y = 1.2 + 0.68 * Math.sin(u * PI);
    R.paper.position.set(x, y, 0.2); R.paper.rotation.set(0, 0, -dir * u * PI * 2); R.paper.scale.setScalar(1.15);
    R.bots.forEach((b, i) => {
      const s = i ? 1 : -1, bb = deskBot(b, s, t);
      let swing = 0; for (let j = i; j < 8; j += 2) swing = Math.max(swing, bump(t, HIT0 + j * HIT - 0.12, 0.3));
      bb.lookAt([x, y, 0.2], 0.8); bb.p.roll = -s * 0.25 * swing; bb.p.y += 0.08 * swing; bb.p.eyes = 'happy';
      bb.p.handWorldL = i ? [1.05 - 0.15 * swing, 1.15 + 0.2 * swing, 0.22] : [-1.2, 1.0, 0.45];
      bb.p.handWorldR = i ? [1.2, 1.0, 0.45] : [-1.05 + 0.15 * swing, 1.15 + 0.2 * swing, 0.22];
      bb.apply();
    });
    const h = R.hero; h.reset(t).idle(t, 0.5); h.p.x = 0; h.p.z = -0.45; h.p.yaw = 0;
    h.mood([[0, 'neutral'], [V.always, 'confused'], [V.another + 0.2, 'deadpan']], t, 0.2);
    h.gesture('holdR');
    const follow = 1 - tw(t, V.another + 0.55, V.another + 0.75, 0, 1);
    h.p.headYaw = 0.55 * clamp(x / 1.05, -1, 1) * follow; h.p.lookX = 0.9 * clamp(x / 1.05, -1, 1) * follow; h.p.lookY = 0.2 * Math.sin(u * PI) * follow;
    const sip = bump(t, V.always - 0.35, 0.9);
    if (sip > 0) h.p.handR = [lerp(-0.3, -0.06, sip), lerp(0.22, 0.45, sip), lerp(0.28, 0.42, sip)];
    h.apply(); coffeeCupFor(R, h);
    const q = S.stage.project([x, y, 0.2]);
    S.ov.label({ text: 'the report', x: 1400, y: 180, size: 100, t, t0: V.report - 0.15, arrowTo: [q[0] + 50, q[1] - 65], arrowFrom: [-230, 0], bend: 0.2 });
  },
  sfx: [0, 1, 2, 3, 4, 5].map((i) => [HIT0 + i * HIT, 'tennis', { pan: i % 2 ? 0.5 : -0.5, pitch: i % 2 ? -2 : 0, gain: 2 }]).concat([[V.always - 0.1, 'slurp', { gain: -10 }]]),
  doc: { visual: 'The two bots rally the report back and forth like tennis, pock… pock…, while Mango sits it out in the middle with his coffee. Label: “the report”.', acting: 'Mango’s head swings left-right like a spectator; a sip, then a deadpan stare into the lens.',
    camera: 'Symmetrical wide, slow push-in.', env: 'Two identical desks facing off in the bright office.', audio: 'Tennis pocks on every hit, a slurp.', transition: 'Hard cut to the meeting room.' } };

// ───────────── 3.4 — meetings and Brad ─────────────
const T34b = at('3.4', 'Brad') - 0.12, T34c = at('3.4', 'Four') - 0.15, T34d = at('3.4', 'Brad is') - 0.12, T35a = bs('3.5') - 0.15;
const M = { laptops: at('3.4', 'laptops') - T34a, humans: at('3.4', 'humans') - T34a, coffee: at('3.4', 'coffee') - T34a };
const drawLap = (seed) => (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); drawAIFace(c, w / 2, h / 2, h * 0.7, { color: MINT, blink: 0 }); };
const shot34a = { id: '3.4a', start: T34a,
  build(S) {
    const rm = rooms.room(S, { w: 13, d: 9, h: 5, wallZ: -2.4, wall: 0x3f8f97, wall2: 0x347a84, floor: 'carpet', baseboard: 0x2a5f68, look: { lightCol: 0xfff6ea, shadeCol: 0xa9b0e0, rimCol: 0xd8fbff }, light: { focus: [0, 0.6, -0.4], size: 6 } });
    for (const x of [-3.5, 3.3]) rm.addToWall(rooms.windowWall({ view: 'city', w: 1.3, h: 1.6, curtains: false }), x, 1.6);
    const R = { screen: rooms.screen(rm.root, 2.3, 1.15, { pos: [-1.5, 1.95, -2.34], res: 512, pad: 0.1, frame: 0x2a2d45 }) };
    rooms.plant({ parent: S.scene, pos: [-4.0, 0, -1.6], kind: 'tall', scale: 1.1 });
    rooms.diningTable({ parent: S.scene, pos: [-1.55, 0, 0], w: 2.9, d: 1.1, color: 0xe7c9a0, legColor: 0x2a5f68 });
    R.laps = [[-2.6, -0.05], [-1.95, 0.18], [-1.15, 0.18], [-0.5, -0.05]].map(([x, z], i) => P.laptop({ parent: S.scene, pos: [x, 0.66, z], rot: [0, i % 2 ? -0.85 : 0.85, 0], draw: drawLap(i) }));
    R.dots = Array.from({ length: 12 }, (_, i) => { const m = mesh(geo.sphere(0.055, 10, 8), flat(0x63f5e1), { parent: S.scene, cast: false }); return m; });
    R.people = [cast('mango'), cast('boss'), extra(4), extra(9), extra(17)];
    R.cups = R.people.map((h, i) => { S.scene.add(h.root); const m = P.coffeeCup({ parent: S.scene }); m.scale.setScalar(1.25); return m; });
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.inOut), over = tw(t, M.humans - 0.5, M.humans + 0.4, 0, 1, ease.inOut);
    S.stage.cam([-0.4 + 1.0 * over, 2.15, 7.4 - 0.5 * k], [0.0 + 0.7 * over, 1.0, -0.3], 33);
    R.screen.draw((c, w, h) => {
      c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); c.strokeStyle = MINT; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath();
      for (let i = 0; i <= 14; i++) { const v = (i / 14) ** 2 * 0.7 + 0.12 * noise1(i * 0.9 + t * 7, 3); const x = 30 + i * (w - 60) / 14, y = h - 35 - v * (h - 70) * (0.55 + 0.45 * clamp(t / 4)); i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke(); for (let i = 0; i < 10; i++) { c.fillStyle = '#8b6cf0'; c.fillRect(34 + i * (w - 68) / 10, h - 30, (w - 68) / 14, -(20 + 50 * Math.abs(noise1(t * 6 + i, i)))); }
    });
    R.dots.forEach((d, i) => {
      const pair = i % 2, u = (t * 1.5 + i / 12 * 3) % 1, fwd = (i % 4) < 2, a = pair ? -1.15 : -2.6, b = pair ? -0.5 : -1.95, x = fwd ? lerp(a, b, u) : lerp(b, a, u);
      d.position.set(x, 1.0 + 0.42 * Math.sin(u * PI), 0.08); d.scale.setScalar(0.6 + 0.5 * Math.sin(u * PI));
    });
    R.people.forEach((h, i) => {
      h.reset(t).idle(t); h.p.x = [0.5, 1.2, 3.45, 2.1, 2.8][i]; h.p.z = [-0.05, -1.15, -0.1, 0.15, -1.15][i]; h.p.yaw = [-0.25, -0.1, -0.45, 0.05, -0.25][i];
      h.mood([[0, ['neutral', 'neutral', 'sleepy', 'awkward', 'neutral'][i]], ...(i === 3 ? [[M.coffee - 0.1, 'happy'], [M.coffee + 0.85, 'awkward']] : [[M.coffee + 0.45, ['deadpan', 'annoyed', 'sleepy', 'neutral', 'awkward'][i]]])], t);
      h.gesture('holdR'); h.p.handR = [-0.26, 0.24, 0.3];
      const sip = bump(t, [2.2, 3.9, 1.2, 9, 0.6][i], 0.9); h.p.handR = [-0.26 + 0.2 * sip, 0.24 + 0.2 * sip, 0.3 + 0.1 * sip];
      if (i === 3) { h.p.lookX = 0.5 * bump(t, M.coffee - 0.1, 1.3); h.p.headYaw = 0.3 * bump(t, M.coffee - 0.1, 1.3); }
      else if (t < M.coffee) h.lookAt([-1.2, 0.9, 0], 0.6); else h.lookAt([R.people[3].p.x, 1.2, 0.6], 0.7);
      h.apply(); R.cups[i].position.copy(h.handWorld('R')).add(V3(0, 0.05, 0.1));
    });
    ui.bubble(S, t, { text: 'so… weather.', at: R.people[3].headWorld(0, 0.42, 0), t0: M.coffee - 0.05, size: 50 });
    S.ov.label({ text: 'the meeting', x: 420, y: 190, size: 92, t, t0: M.laptops - 0.1, t1: M.coffee - 0.1, arrowTo: S.stage.project([-2.3, 1.05, 0]).slice(0, 2), arrowFrom: [-40, 90], bend: 0.3 });
    S.ov.label({ text: 'the humans', x: 640, y: 930, size: 92, t, t0: M.humans - 0.05, arrowTo: S.stage.project([R.people[0].p.x - 0.2, 0.15, 0.2]).slice(0, 2), arrowFrom: [150, -40], bend: -0.2 });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.3, 'bot_talk', { pan: -0.4 }], [M.laptops - 0.1, 'pop'], [1.8, 'bot_talk', { pan: 0.4, pitch: 4 }], [M.humans - 0.05, 'pop', { pitch: 3 }], [M.coffee - 0.05, 'bubble_pop'], [M.coffee + 0.55, 'cricket']],
  doc: { visual: 'Meeting room: four laptops with smiley screens face each other, mint data dots flying between them while the wall chart races. The humans line the wall holding coffee. One tries: “so… weather.” Labels: “the meeting”, “the humans”.', acting: 'Sips, glances; the hopeful small-talker wilts into awkwardness as the others stare.',
    camera: 'Wide, slow push and recentre.', env: 'Teal meeting room with glass walls.', audio: 'Robot chirps, pops, a cricket after the weather.', transition: 'Cut to an empty desk with one button.' } };

// Brad
const W4 = { brad: at('3.4', 'Brad') - T34b, exact: at('3.4', 'exactly') - T34b, clicks: at('3.4', 'clicks') - T34b, approve: at('3.4', 'approve') - T34b };
const W5 = { hundred: at('3.4', 'hundred') - T34c, day: at('3.4', 'day') - T34c };
const W6 = { ex: at('3.4', 'exhausted') - T34d };
const BTN = [-0.56, DESK_Y, 0.22];
const drawApproved = (n) => (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); if (!n) { drawAIFace(c, w / 2, h * 0.42, h * 0.55, { color: MINT }); txt(c, 'ready?', w / 2, h * 0.82, h * 0.18, '#fff'); return; } txt(c, 'approved ✓', w / 2, h * 0.27, h * 0.2, MINT, w * 0.92); txt(c, String(n), w / 2, h * 0.68, h * 0.44, '#fff'); };
function bradDesk(S) {
  const rm = rooms.room(S, { w: 11, d: 8, h: 4.5, wallZ: -2.0, wall: 0x7f9fd0, wall2: 0x7391c2, floor: 'carpet', look: { lightCol: 0xfff8ee, shadeCol: 0xb0b4e4, rimCol: 0xfff0c0 }, light: { focus: [0, 0.6, -0.2], size: 4 } });
  const R = { win: rm.addToWall(rooms.windowWall({ view: 'day', w: 1.7, h: 1.25, curtains: false }), -1.75, 1.75) };
  R.clock = rooms.wallClock({ time: [9, 0], r: 0.3 }); rm.addToWall(R.clock.root ?? R.clock, 1.75, 2.15);
  rooms.desk({ parent: S.scene, pos: [0, 0, 0.1], w: 2.2, d: 0.8, panel: false });
  rooms.officeChair({ parent: S.scene, pos: [-0.05, 0, -0.6], color: 0x5d6f96 });
  R.btn = P.pushButton({ parent: S.scene, pos: BTN, label: 'approve', color: 0x3ec46a, r: 0.23 });
  R.mon = rooms.monitor({ parent: S.scene, pos: [0.72, DESK_Y, 0.05], rot: [0, -0.34, 0], w: 0.74, h: 0.52 });
  return R;
}
function bradAt(h, t) { h.reset(t).idle(t); rooms.sitAt(h, { pos: [-0.05, 0.47, -0.38], yaw: 0 }); return h; }
const pressHand = (h, down) => { h.p.handWorldR = [BTN[0] + 0.05, DESK_Y + 0.21 + 0.1 * (1 - down), BTN[2] - 0.02]; h.p.gripR = 'point'; h.p.elbowR = [-1, -0.2, 0]; };
const shot34b = { id: '3.4b', start: T34b,
  build(S) { const R = bradDesk(S); R.brad = cast('brad'); S.scene.add(R.brad.root); return R; },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out), zoom = tw(t, W4.exact - 0.2, W4.clicks, 0, 1, ease.inOut);
    S.stage.cam([0.35 - 0.1 * zoom, 1.85 - 0.1 * zoom, 4.9 - 0.4 * k - 0.55 * zoom], [0.14, 1.08, 0], 31);
    const pr = bump(t, W4.approve - 0.14, 0.34), done = t >= W4.approve;
    R.btn.press(pr); R.mon.screen.draw(drawApproved(done ? 1 : 0));
    const h = bradAt(R.brad, t);
    h.mood([[0, 'neutral'], [W4.exact - 0.2, 'determined'], [W4.clicks - 0.3, 'suspicious'], [W4.approve + 0.15, 'pleased']], t);
    h.p.handL = [0.26, 0.2, 0.34];
    const lift = tw(t, W4.exact - 0.1, W4.clicks - 0.1, 0, 1, ease.inOut);
    if (lift > 0) { pressHand(h, pr); h.p.handWorldR[1] += 0.14 * lift * (1 - tw(t, W4.approve - 0.28, W4.approve - 0.08, 0, 1, ease.in)); }
    if (t < W4.approve + 0.15) h.lookAt([BTN[0], 0.85, BTN[2]], 0.7); else h.lookAt([0.72, 1.0, 0.4], 0.55);
    h.apply();
    ui.lowerThird(S, t, { name: 'brad', role: 'accounting', t0: 0.25, t1: W4.approve - 0.15 });
    if (done) { const q = S.stage.project([BTN[0], DESK_Y + 0.15, BTN[2]]); burst(S, q[0], q[1], 110, bump(t, W4.approve, 0.45), MINT, 6, -PI * 1.1, PI * 0.1); }
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.25, 'pop', { pan: -0.4 }], [W4.exact, 'riser', { dur: 1.6, gain: -14 }], [W4.approve - 0.05, 'click', { gain: 4 }], [W4.approve, 'success', { gain: -4 }]],
  doc: { visual: 'An empty desk with one enormous green button marked “approve”. Brad from accounting raises a finger, pauses, and presses: the screen reads “approved ✓ 1”. Name card: “brad · accounting”.', acting: 'Calm → solemn concentration → squint → enormous pride.',
    camera: 'Straight-on, slow push-in that tightens before the press.', env: 'Bare office, window, wall clock.', audio: 'A tiny riser, a loud click, a success jingle.', transition: 'Time-lapse cut.' } };

export const countAt = (t) => Math.max(1, Math.round(lerp(1, 400, tw(t, 0.05, W5.day - 0.05, 0, 1, ease.in))));
function messyBrad(S, o = {}) { const b = cast('brad', { hairStyle: 'messy', ...o }); S.scene.add(b.root); const knot = group(); mesh(geo.box(0.09, 0.3, 0.03), toon(0xd8383f), { parent: knot }); mesh(geo.cone(0.065, 0.1, 4), toon(0xd8383f), { parent: knot, pos: [0, -0.18, 0], rot: [PI, 0, 0] }); b.attach(knot, 'body', { pos: [0.07, 0.08, 0.31], rot: [-0.1, 0, 0.5] }); return b; }
const CUPS = [[0.22, 0.3], [-0.95, 0.12], [0.36, 0.14], [-0.98, 0.36], [0.18, 0.46], [-0.9, -0.14], [0.44, 0.38], [1.02, 0.3]];
const shot34c = { id: '3.4c', start: T34c,
  build(S) { const R = bradDesk(S); R.brad = cast('brad'); S.scene.add(R.brad.root); R.messy = messyBrad(S);
    R.cups = CUPS.map(([x, z]) => { const m = P.coffeeCup({ parent: S.scene, pos: [x, DESK_Y + 0.1, z] }); return m; }); return R; },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1), eve = tw(t, 0.2, W5.day, 0, 1), n = countAt(t), tired = t > W5.hundred + 0.35;
    S.stage.cam([-0.25 + 0.3 * k, 2.0, 4.35 - 0.3 * k], [-0.05, 1.1, 0], 32);
    R.win.setView(eve < 0.4 ? 'day' : eve < 0.75 ? 'sunrise' : 'sunset');
    S.stage.look({ lightCol: eve < 0.4 ? 0xfff8ee : eve < 0.75 ? 0xffe6c0 : 0xffc098, shadeCol: eve < 0.75 ? 0xb0b4e4 : 0x8a6ab0 });
    R.clock.setTime?.(9 + 9 * eve, (eve * 9 * 60) % 60);
    R.brad.root.visible = !tired; R.messy.root.visible = tired;
    const beat = Math.sin(t * 46), pr = Math.max(0, beat);
    R.btn.press(pr); R.mon.screen.draw(drawApproved(n));
    const h = bradAt(tired ? R.messy : R.brad, t);
    h.mood([[0, 'determined'], [W5.hundred, 'worried'], [W5.hundred + 0.6, 'exhausted']], t);
    pressHand(h, pr); h.p.handL = [0.26, 0.2, 0.34]; h.p.lean = 0.05 + 0.18 * eve; h.p.headRoll = 0.2 * eve; h.p.sweat = eve; h.lookAt([BTN[0], 0.85, BTN[2]], 0.6 - 0.3 * eve);
    h.apply();
    for (let j = 1; j <= 3; j++) { const q = S.stage.project([BTN[0] - 0.2 - 0.05 * j, DESK_Y + 0.22 + 0.09 * j, BTN[2]]); burst(S, q[0], q[1], 26 + j * 8, 0.5 * Math.abs(Math.sin(t * 29 + j)), '#fff', 3, -PI * 1.1, -PI * 0.6); }
    R.cups.forEach((c, i) => { const t0 = 0.12 + i * 0.17, s = pop(t, t0, 0.22); c.visible = t > t0; c.scale.setScalar(1.3 * Math.max(0.01, s)); });
    ui.counter(S, t, { x: 1440, y: 230, value: n, size: 170, prefix: '✓ ', card: true, color: n >= 400 ? '#ffd166' : '#fff' });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.05, 'typing', { dur: 1.5, pitch: -6 }], ...[0, 1, 2, 3].map((i) => [0.15 + i * 0.3, 'blip', { pitch: i * 3, gain: -5 }]), [W5.day, 'ding']],
  doc: { visual: 'Time-lapse: his finger hammers the button as a counter races to 400, the window sweeps from noon to sunset, coffee cups multiply, his tie comes loose and his hair collapses.', acting: 'Determined → worried → completely exhausted, sweating.',
    camera: 'Slightly high, slow drift.', env: 'Light turning orange, clock spinning.', audio: 'Frantic clicking and rising blips, a ding at 400.', transition: 'Cut: face down.' } };

const shot34d = { id: '3.4d', start: T34d,
  build(S) {
    const R = bradDesk(S); R.messy = messyBrad(S, { glasses: null });
    R.cups = CUPS.filter(([x]) => x > -0.5).map(([x, z]) => P.coffeeCup({ parent: S.scene, pos: [x, DESK_Y + 0.1, z], scale: 1.3 }));
    P.glasses({ parent: S.scene, pos: [-0.98, DESK_Y + 0.07, 0.3], rot: [0, 0.4, 0.15], scale: 1.4 });
    R.award = group({ parent: S.scene, pos: [0.82, 0.42, 0.6] });
    card(R.award, 0.66, 0.54, (c, w, h) => {
      c.fillStyle = '#ffc83d'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff6da'; c.fillRect(20, 20, w - 40, h - 40);
      ui.drawIcon(c, 'star', w / 2, h * 0.22, h * 0.24, '#e8453c', { k: 1, t: 0 });
      txt(c, 'employee', w / 2, h * 0.53, h * 0.19, '#2a2440', w * 0.86); txt(c, 'of the month', w / 2, h * 0.77, h * 0.16, '#2a2440', w * 0.86);
    });
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([-0.1, 1.55, 4.0 - 0.5 * k], [0.05, 0.95, 0], 31);
    R.win.setView('sunset'); S.stage.look({ lightCol: 0xffc8a0, shadeCol: 0x9a80c0 }); R.clock.setTime?.(18, 0);
    const n = 401 + Math.floor(t * 4);
    R.btn.press(0.75 + 0.25 * Math.max(0, Math.sin(t * 8 * PI))); R.mon.screen.draw(drawApproved(n));
    const h = bradAt(R.messy, t);
    h.express('exhausted'); h.p.x = BTN[0] + 0.2; h.p.lean = 0.62; h.p.headRoll = 0.9; h.p.headPitch = -0.3; h.p.headYaw = 0.05; h.p.z += 0.08; h.p.y += 0.12; h.p.squash = 0.97 + 0.015 * Math.sin(t * 4);
    h.p.handL = [0.46, 0.2, 0.38]; h.p.handR = [-0.46, 0.18, 0.38]; h.p.sweat = 1; h.p.open = 0.35; h.apply();
    R.award.scale.setScalar(pop(t, W6.ex + 0.35, 0.3) || 0.001); R.award.rotation.z = -0.08 + 0.05 * wobble(t, W6.ex + 0.4, 6, 4); R.award.visible = t > W6.ex + 0.35;
    ui.counter(S, t, { x: 1500, y: 215, value: n, size: 140, prefix: '✓ ', card: true, color: '#ffd166', tIn: -1 });
    const q = S.stage.project(h.headWorld(0, 0, 0));
    S.ov.label({ text: 'exhausted', x: 330, y: 270, size: 104, t, t0: W6.ex - 0.05, arrowTo: [q[0] - 230, q[1] - 20], arrowFrom: [60, 70], bend: -0.3 });
  },
  sfx: [[0, 'thud'], [0.02, 'click'], [0.02, 'music_stop', { dur: 0.6 }], [0.27, 'click', { gain: -4 }], [W6.ex - 0.05, 'pop', { pan: -0.4 }], [W6.ex + 0.35, 'fanfare', { gain: -10, dur: 1.2 }], [1.6, 'snore', { gain: -8 }]],
  doc: { visual: 'Brad is face-down on the button, which keeps counting: 401, 402… A gold “employee of the month” card pops up on the desk. Label: “exhausted”.', acting: 'Cheek planted on the button, eyes shut, mouth open, sweat beading.',
    camera: 'Medium, slow push-in.', env: 'Sunset office, a forest of coffee cups.', audio: 'Thud, relentless little clicks, a feeble fanfare, a snore.', transition: 'Hard cut to a bright studio.' } };

// ───────────── 3.5 — new job titles ─────────────
const T35b = at('3.5', 'Like') - 0.12, T35c = at('3.5', 'work') - 0.5, T35d = at('3.5', 'thoughtfully') - 0.2, T35e = at('3.5', 'It pays') - 0.12;
const N = { titles: at('3.5', 'titles') - T35a, appear: at('3.5', 'appear') - T35a };
function plate(parent, text, w, gold, pos) {
  const g = group({ parent, pos });
  mesh(geo.rbox(w + 0.14, 0.5, 0.16, 0.05), toon(gold ? 0xf2a81d : 0x2a2d45, { spec: gold ? 0.6 : 0.1 }), { parent: g, pos: [0, 0.3, 0] });
  mesh(geo.rbox(w + 0.3, 0.09, 0.34, 0.03), toon(gold ? 0xd9901a : 0x1d1f33), { parent: g, pos: [0, 0.04, 0] });
  card(g, w, 0.38, (c, cw, ch) => { c.fillStyle = gold ? '#ffe08a' : '#fbf7ef'; c.fillRect(0, 0, cw, ch); txt(c, text, cw / 2, ch * 0.53, ch * 0.56, '#2a2440', cw * 0.92); }, { pos: [0, 0.3, 0.085], res: 768 });
  return g;
}
const shot35a = { id: '3.5a', start: T35a,
  build(S) {
    const R = { set: cyc(S, 'lilac') };
    const spec = [['prompt whisperer', 1.45, false, [-1.55, 0.8, -0.75]], ['vibe manager', 1.15, false, [0.02, 0.8, -0.75]], ['chief button officer', 1.55, false, [1.6, 0.8, -0.75]], ['AI supervisor', 1.75, true, [0, 0, 0.4]]];
    for (const [x, w] of [[-1.55, 1.45], [0.02, 1.15], [1.6, 1.55]]) mesh(geo.rbox(w * 0.8, 0.8, 0.4, 0.06), toon(0xfbf7ef), { parent: S.scene, pos: [x, 0.4, -0.75] });
    R.plates = spec.map(([text, w, gold, pos]) => ({ g: plate(S.scene, text, w, gold, pos), pos }));
    R.glow = glow(0xffe08a, 2.6, 0, { parent: S.scene, pos: [0, 0.4, 0.2] });
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.inOut), lit = tw(t, N.appear - 0.05, N.appear + 0.25, 0, 1);
    S.stage.cam([0, 1.75 - 0.15 * k, 6.1 - 0.7 * k], [0, 0.8 - 0.1 * k, 0], 31);
    const t0s = [0.06, N.titles - 0.05, N.titles + 0.3, N.appear - 0.05];
    R.plates.forEach(({ g, pos }, i) => {
      const s = pop(t, t0s[i], 0.3); g.visible = t > t0s[i]; g.scale.setScalar(Math.max(0.01, s) * (i === 3 ? 1.05 + 0.1 * lit : 1)); g.rotation.z = 0.06 * wobble(t, t0s[i] + 0.15, 6, 5);
      g.position.y = pos[1] + (i === 3 ? 0.08 * bump(t, N.appear + 0.2, 0.35) : 0);
    });
    R.glow.material.opacity = 0.55 * lit + 0.1 * lit * Math.sin(t * 9);
    const q = S.stage.project([0, 0.35, 0.5]);
    for (let i = 0; i < 8; i++) { const a = i * PI / 4 + 0.2, r = 390 + 30 * Math.sin(t * 7 + i); S.ov.add((c) => { c.save(); c.globalAlpha = lit * (0.6 + 0.4 * Math.sin(t * 8 + i * 2)); ui.drawIcon(c, 'sparkle', q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r * 0.4, 50, '#fff', { k: 1, t }); c.restore(); }); }
  },
  sfx: [[0.06, 'pop'], [N.titles - 0.05, 'pop', { pitch: 3 }], [N.titles + 0.3, 'pop', { pitch: 5 }], [N.appear - 0.05, 'pop', { pitch: 8 }], [N.appear + 0.05, 'sparkle']],
  doc: { visual: 'Nameplates pop up on a bright studio floor: “prompt whisperer”, “vibe manager”, “chief button officer” – and a big golden one, “AI supervisor”, lights up.', acting: 'Each plate bounces in; the gold one hops and sparkles.',
    camera: 'Front-on, slow push toward the gold plate.', env: 'Seamless lilac studio.', audio: 'Four rising pops and a sparkle.', transition: 'Cut to the new job in action.' } };

const U = { sup: at('3.5', 'Supervisor') - T35b, watch: at('3.5', 'watching') - T35b };
const drawWork = (seed, t) => (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { const y = ((i * 34 - t * 420 - seed * 17) % 408 + 408) % 408 - 30; c.fillStyle = ['#63f5e1', '#8b6cf0', '#ffd166', '#fff'][(i + seed) % 4]; c.fillRect(20 + 30 * (i % 3), y, w * (0.25 + 0.55 * hash(i + seed * 13)), 14); } };
const supervisor = () => cast('mango', { hat: 'hardhat', ears: 'none' });
const drawCat = (k) => (c, w, h) => {
  c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9d4ea'; c.lineWidth = 3; for (let y = 90; y < h; y += 50) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.strokeStyle = '#2a2440'; c.lineWidth = w * 0.02; c.lineCap = 'round'; c.lineJoin = 'round';
  const cx = w / 2, cy = h * 0.5, r = w * 0.27;
  c.beginPath(); c.moveTo(cx - r * 0.85, cy - r * 0.5); c.lineTo(cx - r * 0.9, cy - r * 1.35); c.lineTo(cx - r * 0.3, cy - r * 0.93); c.quadraticCurveTo(cx, cy - r * 1.02, cx + r * 0.3, cy - r * 0.93); c.lineTo(cx + r * 0.9, cy - r * 1.35); c.lineTo(cx + r * 0.85, cy - r * 0.5); c.arc(cx, cy, r, -0.53, PI + 0.53); c.closePath(); c.stroke();
  for (const s of [-1, 1]) { c.beginPath(); c.arc(cx + s * r * 0.38, cy - r * 0.15, r * 0.12, 0, 7); c.fillStyle = '#2a2440'; c.fill(); }
  c.beginPath(); c.moveTo(cx - r * 0.25, cy + r * 0.2); c.quadraticCurveTo(cx - r * 0.1, cy + r * 0.45, cx, cy + r * 0.2); c.quadraticCurveTo(cx + r * 0.1, cy + r * 0.45, cx + r * 0.25, cy + r * 0.2); c.stroke();
  const wh = [[-1, 0.05], [1, 0.05], [-1, 0.3], [1, 0.3], [-1, -0.2], [1, -0.2]];
  wh.forEach(([s, dy], i) => { const u = clamp(k - i + 3); if (u <= 0) return; c.beginPath(); c.moveTo(cx + s * r * 0.62, cy + r * dy); c.lineTo(cx + s * r * (0.62 + 0.75 * u), cy + r * (dy * 1.5)); c.stroke(); });
};
function supRoom(S) {
  const rm = rooms.room(S, { w: 12, d: 9, h: 4.6, wallZ: -2.4, wall: 0x5fa8a0, wall2: 0x549a93, floor: 'wood', look: { lightCol: 0xfff8ee, shadeCol: 0xa8a8dc, rimCol: 0xd8fbff }, light: { focus: [0, 0.6, -0.3], size: 5 } });
  rm.addToWall(rooms.windowWall({ view: 'city', w: 1.7, h: 1.3, curtains: false }), -2.6, 1.75);
  rooms.plant({ parent: S.scene, pos: [-3.6, 0, -1.7], kind: 'tall' });
  const R = { hero: supervisor(), bot: new Bot({ parent: S.scene }), board: P.clipboard({ parent: S.scene, draw: drawCat(0) }) };
  R.chair = rooms.officeChair({ parent: S.scene, pos: [-0.95, 0, 0.15], color: 0xff8a80 });
  rooms.desk({ parent: S.scene, pos: [1.35, 0, -0.55], w: 1.9, d: 0.7, panel: false, rot: [0, -0.3, 0] });
  R.mons = [[0.7, DESK_Y, -0.72, 0.05], [1.45, DESK_Y, -0.6, -0.4], [1.9, DESK_Y, -0.05, -0.95]].map(([x, y, z, yaw]) => rooms.monitor({ parent: S.scene, pos: [x, y, z], rot: [0, yaw, 0], w: 0.6, h: 0.46 }));
  mesh(geo.rbox(0.5, 0.04, 0.2, 0.012), toon(0x3a3f63), { parent: S.scene, pos: [1.05, DESK_Y + 0.02, -0.3], rot: [0, -0.5, 0] });
  S.scene.add(R.hero.root);
  return R;
}
/** pose the supervisor + the working bot; returns the hero (already applied) */
function supPose(R, t, o) {
  R.mons.forEach((m, i) => m.screen.draw(drawWork(i, t)));
  const b = R.bot; b.reset(t).idle(t); b.p.x = 0.62; b.p.z = -0.2; b.p.y = 0.62 + 0.02 * Math.sin(t * 31); b.p.yaw = 1.25; b.p.pitch = 0.08;
  b.p.handWorldL = [1.0 + 0.08 * Math.sin(t * 43), 0.76 + 0.11 * Math.abs(Math.sin(t * 29)), -0.42];
  b.p.handWorldR = [1.0 + 0.08 * Math.sin(t * 37 + 2), 0.76 + 0.11 * Math.abs(Math.cos(t * 33)), -0.17];
  b.apply();
  const h = R.hero; h.reset(t).idle(t); rooms.sitAt(h, { pos: [-0.95, 0.46, 0.17], yaw: o.yaw ?? 0.6 });
  h.mood(o.mood, t); h.p.handL = [0.24, 0.14, 0.36]; h.p.handR = [-0.22, 0.2, 0.34];
  o.act?.(h); h.apply();
  R.chair.setSwivel?.(h.p.yaw);
  const hl = h.handWorld('L'); R.board.position.set(hl.x - 0.02, hl.y + 0.1, hl.z + 0.09); R.board.rotation.set(-0.45, o.yaw ?? 0.6, 0); R.board.scale.setScalar(1.05);
  return h;
}
const shot35b = { id: '3.5b', start: T35b, build: supRoom,
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([-0.1 + 0.2 * k, 1.75, 4.8 - 0.65 * k], [0.2, 1.12, -0.3], 31);
    const sw = 0.6 + 0.5 * (1 - tw(t, 0.05, U.sup, 0, 1, ease.outBack));
    supPose(R, t, { yaw: sw, mood: [[0, 'happy'], [U.watch - 0.3, 'thinking'], [U.watch + 0.6, 'wow'], [U.watch + 1.3, 'thinking']],
      act: (h) => { h.lookAt([1.3, 1.0, -0.5], tw(t, U.watch - 0.4, U.watch - 0.1, 0.15, 1)); h.p.lean = 0.1 * tw(t, U.watch + 0.4, U.watch + 0.8, 0, 1); } });
    const q = S.stage.project([1.05, 0.85, -0.3]);
    burst(S, q[0], q[1], 75, 0.3 + 0.35 * Math.abs(Math.sin(t * 25)), '#fff', 3, -PI * 0.75, -PI * 0.45);
    const hq = S.stage.project(R.hero.headWorld(0, 0.6, 0));
    ui.tag(S, t, { text: 'AI supervisor', icon: 'star', x: hq[0], y: Math.max(150, hq[1] - 40), t0: U.sup - 0.1, size: 52 });
  },
  sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'creak', { gain: -6 }], [U.sup - 0.1, 'pop'], [0.3, 'typing', { dur: 2.2, pitch: 5, pan: 0.4 }], [2.4, 'typing', { dur: 2, pitch: 7, pan: 0.4 }], [U.watch + 0.6, 'bot_talk', { pan: 0.4, gain: -8 }]],
  doc: { visual: 'Mango, in a hard hat with a clipboard, swivels round in a chair to watch a bot hammering away at three monitors. Tag: “AI supervisor”.', acting: 'Cheery swivel → studious → impressed → studious again.',
    camera: 'Wide, slow push-in.', env: 'Teal studio office, code scrolling on all screens.', audio: 'Chair creak, pop, furious typing.', transition: 'Cut to a close-up of the supervising.' } };

const O = { nod: at('3.5', 'nodding') - T35c };
const shot35c = { id: '3.5c', start: T35c, build: supRoom,
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.05 - 0.1 * k, 1.5, 3.35 - 0.35 * k], [-0.6, 1.28, 0.1], 29);
    const nodY = Math.max(0, Math.sin((t - 0.35) * 6.5)) * clamp((t - 0.35) / 0.2);
    const h = supPose(R, t, { yaw: 0.35, mood: [[0, 'thinking'], [O.nod - 0.1, 'pleased'], [O.nod + 0.55, 'thinking']],
      act: (h) => { h.lookAt([1.3, 1.0, -0.5], 0.45); h.p.headPitch += 0.2 * nodY; h.p.handR = [-0.05 + 0.02 * Math.sin(t * 6), 0.4, 0.42]; h.p.gripR = 'point'; h.p.elbowR = [-1, -1, 0]; } });
    ui.bubble(S, t, { kind: 'thought', text: 'hmm. yes.', at: h.headWorld(0.2, 0.45, 0), t0: 0.25, size: 56, side: 'right' });
  },
  sfx: [[0, 'swish', { gain: -6 }], [0.25, 'bubble_pop'], [0.1, 'typing', { dur: 2, pitch: 5, gain: -12, pan: 0.5 }], [O.nod, 'blip', { gain: -6 }]],
  doc: { visual: 'Close on the supervisor nodding slowly and stroking his chin. Thought bubble: “hmm. yes.”', acting: 'Deep, slow nods; chin stroke; a satisfied half-smile.',
    camera: 'Close-up, slow push-in.', env: 'Monitors flickering behind.', audio: 'Bubble pop, distant typing.', transition: 'Cut to the clipboard.' } };

const shot35d = { id: '3.5d', start: T35d,
  build(S) {
    const R = { set: cyc(S, 'teal') };
    R.g = group({ parent: S.scene, pos: [0, 1.0, 0] });
    mesh(geo.rbox(1.0, 1.28, 0.06, 0.03), toon(0xb5764a), { parent: R.g });
    mesh(geo.rbox(0.36, 0.12, 0.09, 0.03), toon(0xc9ced8, { spec: 0.5 }), { parent: R.g, pos: [0, 0.62, 0.02] });
    R.page = card(R.g, 0.88, 1.12, drawCat(0), { pos: [0, -0.02, 0.034], res: 512 });
    const skin = 0xff9a3d;
    mesh(geo.sphere(0.15, 20, 14), toon(skin), { parent: R.g, pos: [-0.55, -0.3, 0.02] });
    for (let i = 0; i < 3; i++) mesh(geo.capsule(0.045, 0.1), toon(skin), { parent: R.g, pos: [-0.43, -0.22 - i * 0.095, 0.08], rot: [0, 0, HP] });
    mesh(geo.capsule(0.14, 0.7), toon(0x18b7a6), { parent: R.g, pos: [-0.82, -0.62, -0.02], rot: [0, 0, -0.72] });
    R.pen = group({ parent: R.g });
    mesh(geo.cyl(0.028, 0.028, 0.45, 10), toon(0x3d5afe), { parent: R.pen, pos: [0.14, 0.17, 0.1], rot: [0.35, 0, -0.7] }); mesh(geo.cone(0.028, 0.08, 10), toon(0x1d1420), { parent: R.pen, pos: [-0.015, -0.015, 0.02], rot: [-2.79, 0, 0.7] });
    mesh(geo.sphere(0.13, 20, 14), toon(skin), { parent: R.pen, pos: [0.25, 0.27, 0.14] });
    mesh(geo.capsule(0.05, 0.1), toon(skin), { parent: R.pen, pos: [0.14, 0.23, 0.17], rot: [0, 0, 1.0] });
    mesh(geo.capsule(0.12, 0.9), toon(0x18b7a6), { parent: R.pen, pos: [0.66, 0.02, 0.08], rot: [0, 0, 0.95] });
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.08, 1.12, 3.0 - 0.25 * k], [0, 1.0, 0], 30);
    S.stage.light([0.35, 0.6, 0.75], [0, 1, 0], 3);
    R.g.rotation.z = -0.06 + 0.02 * Math.sin(t * 2);
    const u = clamp(t / 0.5);
    R.page.tex.redraw(drawCat(5 + u));
    R.pen.position.set(0.19 + 0.2 * u + 0.012 * Math.sin(t * 30) * (1 - u), -0.02 + 0.05 * u + 0.25 * bump(t, 0.55, 0.6), 0);
  },
  sfx: [[0, 'scribble'], [0.55, 'pop', { gain: -6 }], [0.6, 'meow', { gain: -8 }]],
  doc: { visual: 'Insert: the official clipboard. He has been drawing a cat. One last whisker.', acting: 'The pen finishes the whisker and lifts, pleased.',
    camera: 'Tight insert, slow push-in.', env: 'Soft teal backdrop.', audio: 'Scribble and a tiny meow.', transition: 'Cut back: money.' } };

const Z = { pays: at('3.5', 'pays') - T35e, surp: at('3.5', 'surprisingly') - T35e };
const shot35e = { id: '3.5e', start: T35e, end: END_T,
  build(S) {
    const R = supRoom(S);
    R.coins = Array.from({ length: 34 }, () => P.coin({ parent: S.scene, r: 0.085, text: '$' }));
    const bill = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#7fd88a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f8c55'; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20); txt(c, '$', w / 2, h * 0.54, h * 0.66, '#1f6b3f'); });
    const bm = toon(0xffffff, { map: bill.tex, flat: 0.5, rim: 0, side: 2 });
    R.bills = Array.from({ length: 22 }, () => mesh(geo.plane(0.34, 0.17), bm, { parent: S.scene, cast: false }));
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([-0.1, 1.6, 4.3 - 0.45 * k], [-0.4, 1.22, 0], 31);
    const start = Z.pays - 0.2;
    const h = supPose(R, t, { yaw: 0.3, mood: [[0, 'thinking'], [start + 0.45, 'pleased'], [Z.surp + 0.55, 'thinking']],
      act: (h) => { const nod = Math.max(0, Math.sin(t * 7)); h.p.headPitch += 0.2 * nod; h.lookAt([1.3, 1.0, -0.5], 0.3); h.p.handR = [-0.05 + 0.02 * Math.sin(t * 6), 0.4, 0.42]; h.p.gripR = 'point'; h.p.elbowR = [-1, -1, 0]; } });
    const head = h.headWorld(0, 0, 0);
    const drop = (m, i, n, seed) => {
      const t0 = start + (i / n) * 1.5 + 0.15 * hash(i + seed), age = t - t0;
      m.visible = age > 0;
      const x = -0.95 + (hash(i * 3 + seed) - 0.5) * 2.1;
      const z = Math.abs(x - head.x) < 0.55 ? head.z - 0.55 - 0.4 * hash(i * 5 + seed) : 0.25 + (hash(i * 5 + seed) - 0.3) * 0.9;
      let y = 3.1 - 2.2 * age - 0.5 * age * age;
      const onHead = Math.hypot(x - head.x, z - head.z) < 0.4, floor = onHead ? head.y + 0.5 : 0.03 + 0.1 * hash(i + 9);
      y = Math.max(floor, y);
      const falling = y > floor;
      m.position.set(x + (falling ? 0.08 * Math.sin(age * 7 + i) : 0), onHead && !falling ? -5 : y, z);
      return { falling, age };
    };
    R.coins.forEach((c, i) => { const { falling } = drop(c, i, R.coins.length, 3); c.rotation.set(falling ? 0.3 * Math.sin(t * 8 + i) : -HP, falling ? t * 7 + i : 0, 0); });
    R.bills.forEach((b, i) => { const { falling } = drop(b, i, R.bills.length, 41); b.rotation.set(falling ? 0.7 * Math.sin(t * 5 + i) : -HP, falling ? 0.6 * Math.sin(t * 3 + i * 2) : hash(i) * 6, falling ? 0.5 * Math.sin(t * 4 + i) : hash(i) * 3); });
    const q = S.stage.project(h.headWorld(0.35, 0.1, 0));
    S.ov.label({ text: 'surprisingly well', x: 1330, y: 240, size: 96, t, t0: Z.surp - 0.05, arrowTo: [q[0] + 60, q[1]], arrowFrom: [-10, 90], bend: 0.3 });
  },
  sfx: [[Z.pays - 0.15, 'cash'], [Z.pays + 0.2, 'coin', { pan: -0.3 }], [Z.pays + 0.45, 'coin', { pitch: 3 }], [Z.surp - 0.05, 'pop', { pan: 0.4 }], [Z.surp + 0.2, 'coin', { pitch: 5, pan: 0.2 }], [Z.surp + 0.55, 'cash', { gain: -6 }]],
  doc: { visual: 'Coins and banknotes pour down on the supervisor and pile up around his chair. He does not stop nodding. Label: “surprisingly well”.', acting: 'Steady thoughtful nodding with a growing contented smile.',
    camera: 'Medium, slow push-in.', env: 'Same office under a money shower.', audio: 'Cha-ching and coin chimes.', transition: 'Cut on to the doctor.' } };

export const shots = [shot31a, shot31b, shot31c, shot31d, shot31e, shot31f, shot31g, shot32a, shot32b, shot32c,
  shot33a, shot33b, shot33c, shot33d, shot33e, shot33f, shot34a, shot34b, shot34c, shot34d, shot35a, shot35b, shot35c, shot35d, shot35e];
export const END = END_T;
