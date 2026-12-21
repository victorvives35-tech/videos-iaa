// SECTION 5 (first half) · beats 5.1 – 5.5 · no jobs, surviving jobs, loungers, makers, unpluggers
import { THREE, mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow, V3 } from '../engine/core.js';
import { at, bs, section } from '../engine/timeline.js';
import { FONT } from '../engine/overlay.js';
import { cast, extra } from '../engine/cast.js';
import { Bot, Drone } from '../engine/bot.js';
import { Pigeon } from '../engine/animals.js';
import * as ui from '../engine/ui.js';
import * as city from '../engine/city.js';
import * as N from '../engine/nature.js';
import * as P from '../engine/props.js';
import * as F from '../engine/fx.js';
import * as rooms from '../engine/rooms.js';
import { cyc, voidStage, comedyClub } from '../engine/stages.js';

const PI = Math.PI, MINT = '#63f5e1';
const START = section(5).sting.end, END_T = bs('5.6') - 0.3;

// ───────── shot starts (absolute) ─────────
const T1a = START, T1b = at('5.1', 'What') - 0.15, T1c = at('5.1', 'Every') - 0.15, T1d = at('5.1', 'For the first') - 0.1, T1e = at('5.1', 'sounds') - 0.05;
const T2a = at('5.2', 'A few') - 0.15, T2b = at('5.2', 'Kindergarten') - 0.2, T2c = at('5.2', 'Comedians') - 0.14, T2d = at('5.2', 'your') - 0.16;
const T3a = at('5.3', 'splits') - 0.22, T3b = at('5.3', 'Group') - 0.12, T3c = at('5.3', 'One guy') - 0.15, T3d = at('5.3', "He's", 1, 'e') + 0.25;
const T4a = at('5.4', 'Group') - 0.14, T4b = at('5.4', 'Suddenly') - 0.15, T4c = at('5.4', 'A lopsided') - 0.12, T4d = at('5.4', 'A slightly') - 0.12, T4e = at('5.4', 'A band') - 0.12, T4f = at('5.4', 'People') - 0.12;
const T5a = at('5.5', 'Group') - 0.15, T5b = at('5.5', 'to live') - 0.14, T5c = at('5.5', 'Then') - 0.12;

// ───────── small helpers ─────────
const hero = (S, h) => { S.scene.add(h.root); return h; };
const ex = (S, i, o) => hero(S, extra(i, o));
/** camera with a slow drift from a to b */
const move = (S, t, a, b, fov = 30, e = ease.inOut) => { const k = tw(t, 0, S.dur, 0, 1, e); S.stage.cam([lerp(a[0][0], b[0][0], k), lerp(a[0][1], b[0][1], k), lerp(a[0][2], b[0][2], k)], [lerp(a[1][0], b[1][0], k), lerp(a[1][1], b[1][1], k), lerp(a[1][2], b[1][2], k)], fov); };
const proj = (S, v) => S.stage.project(v);
const card2d = (S, fn) => S.ov.add((c) => { c.save(); fn(c); c.restore(); });
const txt = (c, s, x, y, size, color, weight = 900) => { c.font = `${weight} ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y); };
const outlined = (c, s, x, y, size, color = '#fff') => { c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * 0.2; c.strokeStyle = '#1c1838'; c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y); };
function textSign(parent, w, h, text, o = {}) { return N.textPanel({ parent, w, h, text, sub: o.sub, bg: o.bg ?? '#fff6e6', fg: o.fg ?? '#4a2a18', pos: o.pos, rot: o.rot, flat: o.flat }); }
function stick(parent, color, r = 0.012) { const m = mesh(geo.cyl(1, 1, 1, 8), toon(color), { parent, cast: false }); m.userData.r = r; return m; }
function span(m, a, b) { const d = V3(b.x - a.x, b.y - a.y, b.z - a.z), L = d.length() || 1e-3; m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.scale.set(m.userData.r, L, m.userData.r); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.multiplyScalar(1 / L)); }

// ═════════ 5.1 ═════════
const A = { run: at('5.1', 'running') - T1a };
const B = { humans: at('5.1', 'humans') - T1b, not: at('5.1', 'not') - T1b };
const C = { month: at('5.1', 'month') - T1c, pay: at('5.1', 'payment') - T1c, appears: at('5.1', 'appears') - T1c, share: at('5.1', 'share') - T1c, every: at('5.1', 'everything') - T1c };
const D = { time: at('5.1', 'time') - T1d, ans: at('5.1', 'answer') - T1d, so: at('5.1', 'So') - T1d, what: at('5.1', 'Whatever') - T1d, end: at('5.1', 'want', 1, 'e') - T1d };
const E = { d1: 0, d8: at('5.1', 'for about') - 0.55 - T1e, d21: at('5.1', 'three') - 0.2 - T1e, weeks: at('5.1', 'weeks') - T1e };

const BOTS = [[-6.5, 0.7, 1], [-4.2, 1.4, -1], [-2.8, 0.8, 1], [3.4, 0.9, -1], [6.0, 0.3, 1], [-1.6, -8.4, 1], [6.8, -8.5, -1]];
const s51 = [
  { id: '5.1a', start: T1a,
    build(S) {
      const R = { set: city.street(S, { time: 'day' }) };
      R.printer = city.constructionPrinter({ parent: S.scene, pos: [-0.6, 0, -0.9], scale: 0.75, w: 2.8, d: 1.8, floors: 2 });
      R.bots = BOTS.map(([x, z], i) => { const b = new Bot({ parent: S.scene, pos: [x, 0, z], res: 256, scale: 1.2, shellTint: ['white', 'sky', 'lilac'][i % 3], seed: i }); b.attach(P.envelope({ w: 0.3 }), 'front', { pos: [0, 0.02, 0.1] }); return b; });
      R.drones = [0, 1, 2, 3, 4].map((i) => { const d = new Drone({ parent: S.scene, scale: 1.3, seed: i }); d.attach(P.giftBox({ size: 0.3, color: [0xef6f6c, 0xffc83d, 0x9b5de5][i % 3] }).root ?? P.giftBox({ size: 0.3 }), 'cargo'); return d; });
      return R;
    },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([-2.8 + 2.2 * k, 4.8 - 1.0 * k, 9.6 - 1.4 * k], [0, 1.5, -3.2], 36);
      R.set.update(t * 4);
      R.printer.setProgress(0.25 + 0.7 * t / S.dur);
      R.set.screens.forEach((s, i) => s.show({ wink: bump(t, A.run + 0.12 * i, 0.4) }));
      R.bots.forEach((b, i) => { const [x, z, dir] = BOTS[i]; b.reset(t).idle(t); b.p.x = x + dir * (1.6 * t + 0.2 * Math.sin(t * 3 + i)); b.p.z = z; b.p.y = 0.12 + 0.08 * Math.abs(Math.sin(t * 6 + i)); b.p.yaw = dir * 1.1; b.p.eyes = i % 2 ? 'happy' : 'pill'; b.apply(); });
      R.drones.forEach((d, i) => { d.reset(t); const dir = i % 2 ? -1 : 1; d.p.x = dir * (-9 + i * 1.7 + (3.2 + i * 0.4) * t); d.p.y = 3.2 + 0.55 * (i % 3) + 0.12 * Math.sin(t * 5 + i); d.p.z = [-1, -4, 1, -6.5, -2.5][i]; d.p.yaw = dir * PI / 2; d.p.tilt = 0.15; d.apply(); });
    },
    sfx: [[0, 'hum', { dur: 2.6, gain: -6 }], [0.1, 'drone', { dur: 2.5, gain: -10, pan: -0.3 }], [0.25, 'servo', { dur: 2, gain: -10, pan: 0.3 }], [A.run, 'bot_happy', { gain: -8 }]],
    doc: { visual: 'A high wide view of a candy-coloured city where nothing stops: Bots hurry along the pavements with post, drones cross with parcels, pods stream past and a building printer grows a new house layer by layer.', acting: 'The Bots bob along cheerfully; every street screen winks in a wave.',
      camera: 'High crane shot drifting forward and down.', env: 'Sunny toy-town street with the construction printer mid-block.', audio: 'Busy electric hum, drone buzz, printer servo and a happy robot chirp.', transition: 'Cut to the sky over the park, then tilt down.' } },

  { id: '5.1b', start: T1b,
    build(S) {
      const R = { set: N.park(S, { chess: false, bench: false }) };
      // the office door, shut for good
      const g = group({ parent: S.scene, pos: [2.1, 0, -1.25], rot: [0, -0.22, 0] });
      mesh(geo.rbox(1.55, 2.0, 0.3, 0.05), toon(0xc9604a), { parent: g, pos: [0, 1.0, -0.2] });
      mesh(geo.rbox(0.82, 1.6, 0.06, 0.03), toon(0x5a6f9e), { parent: g, pos: [0, 0.82, -0.02] });
      mesh(geo.sphere(0.04, 12, 8), toon(0xf2c94c, { spec: 0.8 }), { parent: g, pos: [0.28, 0.62, 0.04] });
      mesh(geo.rbox(1.7, 0.18, 0.4, 0.04), toon(0x8c3a30), { parent: g, pos: [0, 2.06, -0.2] });
      textSign(g, 1.3, 0.52, 'closed forever\n(in a good way)', { pos: [0, 1.22, 0.035] });
      R.brad = hero(S, cast('brad', { tie: null }));
      R.pals = [ex(S, 3, { lod: 0 }), ex(S, 11)];
      R.kid = hero(S, cast('kidA'));
      const br = P.briefcase({ parent: S.scene, rot: [PI / 2, 0, PI / 2], pos: [-1.45, 0.09, 0.98], scale: 1.25 }); R.br = br;
      // kite: red diamond with Brad's tie for a tail
      R.kite = group({ parent: S.scene });
      const dia = mesh(geo.box(0.34, 0.34, 0.03), toon(0xffc83d), { parent: R.kite, rot: [0, 0, PI / 4], scale: [0.85, 1.15, 1] });
      mesh(geo.box(0.025, 0.52, 0.035), toon(0xef6f6c), { parent: R.kite, pos: [0, 0, 0.02] }); mesh(geo.box(0.4, 0.025, 0.035), toon(0xef6f6c), { parent: R.kite, pos: [0, 0, 0.02] }); void dia;
      R.tie = group({ parent: R.kite, pos: [0, -0.4, 0] });
      const sh = new THREE.Shape(); [[-0.045, 0], [0.045, 0], [0.03, -0.09], [0.11, -0.52], [0, -0.66], [-0.11, -0.52], [-0.03, -0.09]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
      mesh(new THREE.ShapeGeometry(sh), toon(0xe0303c, { side: THREE.DoubleSide }), { parent: R.tie, cast: false });
      R.string = stick(S.scene, 0xfbf7ef, 0.007);
      return R;
    },
    update(S, t, R) {
      const down = tw(t, 0.05, Math.max(0.9, B.humans + 0.55), 0, 1, ease.inOut), push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.1, 2.75 - 0.2 * push, 5.9 - 0.5 * push], [0.15, lerp(3.6, 0.45, down), -0.2], 34);
      R.set.update(t);
      const br = R.brad; br.reset(t).idle(t, 0.4); br.p.x = -0.35; br.p.z = 1.3; br.p.yaw = PI / 2 - 0.25; br.lie(0.06); br.p.pitch += 0.28; br.p.headYaw = -0.6;
      br.express('pleased'); br.p.handL = [0.2, 0.3, 0.22]; br.p.handR = [-0.2, 0.3, 0.22]; br.p.footL = [0.1, 0.1, 0.12]; br.apply();
      const a = R.pals[0]; a.reset(t).idle(t, 0.4); a.p.x = 0.8; a.p.z = 1.35; a.p.yaw = -PI / 2; a.lie(0); a.p.headYaw = 0.55; a.express('asleep'); a.p.handL = [0.5, 0.35, 0.02]; a.p.handR = [-0.5, 0.35, 0.02]; a.p.footR = [-0.3, 0.02, 0.02]; a.apply();
      const b = R.pals[1]; b.reset(t).idle(t, 0.4); b.p.x = 0.55; b.p.z = -1.25; b.p.yaw = PI / 2 - 0.1; b.lie(0); b.p.pitch += 0.2; b.p.headYaw = -0.7; b.express('happy'); b.p.handL = [0.16, 0.56, 0.12]; b.p.handR = [-0.16, 0.56, 0.12]; b.apply();
      const k = R.kid; k.reset(t).idle(t); k.p.x = -2.75; k.p.z = -1.4; k.p.yaw = 0.55; k.mood([[0, 'happy'], [B.not, 'laugh']], t); k.p.handR = [-0.3, 0.62, 0.2]; k.lookAt([-0.9, 2.3, -0.8]); k.apply();
      R.kite.position.set(-1.3 + 0.22 * Math.sin(t * 1.3), 2.15 + 0.12 * Math.sin(t * 2.1), -0.8);
      R.kite.rotation.z = -0.25 + 0.12 * Math.sin(t * 1.7); R.tie.rotation.z = 0.35 * Math.sin(t * 5); R.tie.rotation.y = 0.4 * Math.sin(t * 3);
      span(R.string, k.handWorld('R'), R.kite.position);
      F.zzz({ parent: S.scene, pos: [2.2, 0.65, 1.35], size: 0.2 }).update(t);
      if (t > B.not - 0.05) { const h = proj(S, br.headWorld(0, 0.25, 0)); S.ov.label({ text: 'day off', x: 830, y: 560, size: 92, t, t0: B.not, arrowTo: [h[0] + 80, h[1]], arrowFrom: [-150, -10], bend: 0.3 }); }
    },
    sfx: [[0, 'swish'], [0, 'birds', { dur: 4, gain: -7 }], [0.3, 'wind', { dur: 3.5, gain: -16 }], [1.0, 'snore', { gain: -9, pan: 0.4 }], [B.not, 'pop', { pan: -0.4 }]],
    doc: { visual: 'The camera drops from the sky to the park: people lie flat on the grass, Brad uses his briefcase as a pillow, his red tie flaps as the tail of a kite, and an office door wears a sign “closed forever (in a good way)”. Label: “day off”.', acting: 'Brad beams with his hands on his tummy, a neighbour snores, a kid flies the kite and laughs.',
      camera: 'Tilt down from the sky, then a gentle push-in.', env: 'Green park with pond, trees and skyline.', audio: 'Birdsong, breeze, a snore, a pop for the label.', transition: 'Hard cut to Mango’s phone on “Every month”.' } },

  { id: '5.1c', start: T1c,
    build(S) {
      const R = cyc(S, 'sky');
      R.h = hero(S, cast('mango'));
      R.phone = P.phone({ parent: S.scene, scale: 1.35 });
      R.coins = F.coinBurst({ parent: S.scene, n: 44, spread: 0.8, up: 3.4, size: 0.9, pos: [-0.75, 0.95, 0.35], floor: -0.95 });
      return R;
    },
    update(S, t, R) {
      move(S, t, [[0.2, 1.25, 5.0], [0.12, 1.0, 0]], [[0.15, 1.2, 4.55], [0.1, 1.0, 0]], 30, ease.out);
      const h = R.h; h.reset(t).idle(t, 0.6); h.p.x = -1.0; h.p.yaw = 0.35;
      h.mood([[0, 'neutral'], [C.pay, 'surprise'], [C.appears, 'wow'], [C.share + 0.2, 'happy'], [C.every + 0.9, 'grin']], t);
      h.p.elbowR = [-1, -0.5, 0];
      h.p.handR = [-0.22, 0.17, 0.42];
      h.jump(t, C.appears + 0.05, 0.16, 0.42);
      if (t < C.share) { h.p.lookY = -0.5; h.p.headPitch += 0.16; } else h.lookAt([1.3, 1.1, 1.5], 0.8);
      h.apply();
      const hw = h.handWorld('R');
      R.phone.root.position.copy(hw).add(V3(0.02, 0.14, 0.06)); R.phone.root.rotation.set(-0.15, 0.2, 0.08 * wobble(t, C.pay, 9, 4));
      R.phone.redraw((c, w, hh) => ui.drawPhoneHome(c, w, hh, { notify: t > C.pay ? 'payment ✓' : undefined, button: false, time: '9:00' }));
      R.coins.update(t - C.appears);
      ui.tag(S, t, { text: 'monthly payment — your share', icon: 'check', x: 960, y: 170, size: 58, t0: C.pay });
      // the pie
      const k = pop(t, C.share - 0.05, 0.4);
      if (k > 0.001) card2d(S, (c) => {
        const x = 1390, y = 600, r = 270, out = 46 * tw(t, C.every, C.every + 0.35, 0, 1, ease.outBack);
        c.translate(x, y); c.scale(k, k);
        const a0 = -PI / 2 - 1.05, a1 = -PI / 2 - 0.15;
        c.lineWidth = 12; c.strokeStyle = '#1c1838';
        c.fillStyle = '#7d6bd6'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, a1, a0 + 2 * PI); c.closePath(); c.fill(); c.stroke();
        [0.6, 2.0, 3.5].forEach((a) => { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.lineWidth = 5; c.stroke(); });
        const m = (a0 + a1) / 2; c.translate(Math.cos(m) * out, Math.sin(m) * out);
        c.lineWidth = 12; c.fillStyle = '#ffd23e'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, a0, a1); c.closePath(); c.fill(); c.stroke();
        txt(c, 'yours', Math.cos(m) * r * 0.74, Math.sin(m) * r * 0.74, 42, '#1c1838');
      });
      if (t > C.every) card2d(S, (c) => { c.globalAlpha = clamp((t - C.every) / 0.2); outlined(c, 'everything the machines make', 1390, 930, 56); });
      S.ov.label({ text: 'your share', x: 890, y: 400, size: 84, t, t0: C.every + 0.55, arrowTo: [1195, 370], arrowFrom: [150, -10], bend: -0.3 });
    },
    sfx: [[C.pay, 'notify'], [C.pay + 0.05, 'ding', { pan: -0.3 }], [C.appears, 'cash', { pan: -0.3 }], [C.appears + 0.15, 'coin', { n: 3, pan: -0.3 }], [C.share - 0.05, 'pop', { pan: 0.4 }], [C.every, 'swish', { pan: 0.4 }], [C.every + 0.55, 'pop']],
    doc: { visual: 'Mango’s phone dings, a card “monthly payment — your share ✓” drops in and gold coins burst out of the screen. A pie chart “everything the machines make” pops up and a slice marked “yours” slides out. Label: “your share”.', acting: 'Mildly curious → startled → jaw-drop and a hop → grinning at the pie.',
      camera: 'Medium shot, slow push-in, Mango on the left third.', env: 'Plain sky-blue studio.', audio: 'Notification, ding, cha-ching and coins, pops for the chart.', transition: 'Hard cut to a party.' } },

  { id: '5.1d', start: T1d,
    build(S) {
      const R = cyc(S, 'lilac');
      R.h = hero(S, cast('mango', { glasses: 'shades' }));
      R.g = hero(S, cast('date'));
      R.bg = [ex(S, 5, { lod: 1 }), ex(S, 8, { lod: 1 }), ex(S, 14, { lod: 1 }), ex(S, 21, { lod: 1 })];
      R.drink = P.cocktail({ parent: S.scene, scale: 1.1 }); R.drink2 = P.lemonade({ parent: S.scene });
      P.bunting({ parent: S.scene, from: [-4, 2.75, -1.6], to: [0, 2.75, -1.6], sag: 0.4 }); P.bunting({ parent: S.scene, from: [0, 2.75, -1.6], to: [4, 2.75, -1.6], sag: 0.4 });
      [[-2.7, 0xef6f6c], [-2.3, 0xffc83d], [2.45, 0x63d2c6], [2.85, 0xff8fc0]].forEach(([x, c], i) => (R.balloons ??= []).push(P.balloon({ parent: S.scene, pos: [x, 0.6 + 0.2 * (i % 2), -1.7], color: c, len: 1.1 })));
      return R;
    },
    update(S, t, R) {
      const freeze = D.end - 0.08, tt = Math.min(t, freeze), snap = pop(t, freeze, 0.25);
      const k = tw(tt, 0, freeze, 0, 1, ease.inOut);
      S.stage.cam([lerp(0.1, 0.28, k) + 0.12 * snap, lerp(1.35, 1.22, k), lerp(5.6, 4.6, k) - 0.55 * snap], [0.1 + 0.18 * snap, 1.05, 0], 30);
      R.balloons.forEach((b, i) => b.update?.(tt + i));
      const h = R.h; h.reset(tt).idle(tt, 0.6); h.p.x = 0.62; h.p.yaw = -0.6;
      h.mood([[0, 'pleased'], [D.so + 0.8, 'deadpan'], [D.what - 0.05, 'smug']], tt);
      const sip = bump(tt, D.time - 0.4, 0.9);
      h.p.handL = [lerp(0.33, 0.12, sip), lerp(0.2, 0.46, sip), 0.3]; h.p.headRoll += -0.1 * tw(tt, D.what, D.what + 0.3, 0, 1);
      h.talkAuto(tt, tt > D.what && tt < D.end ? 1 : 0); h.apply();
      const g = R.g; g.reset(tt).idle(tt); g.walkBetween(tt, 0.2, D.ans - 0.3, [-2.3, 0.1], [-0.62, 0.05], { cycles: 2 }); if (tt > D.ans - 0.35) g.p.yaw = 0.75;
      g.mood([[0, 'happy'], [D.what + 0.5, 'surprise']], tt); g.p.handR = [-0.25, 0.22, 0.3]; if (tt > D.so) g.p.handL = [0.34, 0.3 + 0.04 * Math.sin(tt * 8) * (tt < D.what ? 1 : 0), 0.24];
      g.talkAuto(tt, tt > D.so && tt < D.so + 1.2 ? 1 : 0); g.apply();
      R.drink.position.copy(h.handWorld('L')).add(V3(0, 0.08, 0.07)); R.drink2.position.copy(g.handWorld('R')).add(V3(0, 0.05, 0.07));
      R.bg.forEach((e, i) => { e.reset(tt).idle(tt); e.p.x = [-3.0, -1.7, 1.75, 3.1][i]; e.p.z = [-1.3, -2.0, -2.0, -1.2][i]; e.p.yaw = [0.6, -0.5, 0.5, -0.7][i]; e.express(i % 2 ? 'happy' : 'laugh'); e.p.handR = [-0.22, 0.24 + 0.06 * Math.max(0, Math.sin(tt * 2 + i * 2)), 0.28]; e.p.bounce += 0.02 * Math.sin(tt * 6 + i); e.apply(); });
      ui.bubble(S, t, { text: 'so, what do you do?', at: g.headWorld(0, 0.35, 0), t0: D.so, t1: D.what + 0.6, side: 'up', size: 54, dy: -10 });
      ui.bubble(S, t, { text: 'whatever i want.', at: h.headWorld(0, 0.4, 0), t0: D.what, side: 'up', size: 66 });
      if (snap > 0.01) {
        const e = proj(S, h.headWorld(0.16, 0.02, 0.4));
        ui.flash(S, t, freeze, 0.22, '#fff');
        card2d(S, (c) => { ui.drawIcon(c, 'sparkle', e[0] + 8, e[1] - 6, 120 * snap, '#fff'); ui.drawIcon(c, 'sparkle', e[0] + 300, e[1] - 120, 80 * snap, '#ffd23e'); ui.drawIcon(c, 'sparkle', e[0] - 130, e[1] + 170, 60 * snap, '#ffd23e'); });
      }
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.05, 'crowd_cheer', { dur: 2, gain: -18 }], [D.time - 0.1, 'slurp', { gain: -8, pan: 0.3 }], [D.so, 'bubble_pop', { pan: -0.3 }], [D.what, 'bubble_pop', { pan: 0.3 }], [D.end - 0.08, 'sparkle', { pan: 0.3 }], [D.end - 0.08, 'ding', { pan: 0.3 }]],
    doc: { visual: 'A party with bunting and balloons. A guest wanders up and asks “so, what do you do?”; Mango, in shades with a drink, answers “whatever i want.” and the frame freezes on a smug sparkle.', acting: 'Mango sips → deadpan → insufferably smug head tilt; the guest is polite, then taken aback.',
      camera: 'Two-shot with a slow push-in, snapping closer on the freeze.', env: 'Lilac party backdrop with four chatting guests.', audio: 'Party murmur, slurp, two bubble pops, a sparkle and ding on the freeze.', transition: 'Hard cut to the sofa, “day 1”.' } },

  { id: '5.1e', start: T1e,
    build(S) {
      const R = rooms.livingRoom(S, { time: 'day', pizza: 0 });
      R.h = hero(S, cast('mango'));
      R.pad = group({ parent: S.scene }); mesh(geo.rbox(0.26, 0.11, 0.08, 0.04), toon(0x39406a), { parent: R.pad }); mesh(geo.sphere(0.022, 8, 8), toon(0xef6f6c), { parent: R.pad, pos: [0.07, 0.01, 0.045] }); mesh(geo.sphere(0.022, 8, 8), toon(0x63f5e1), { parent: R.pad, pos: [-0.07, 0.01, 0.045] });
      R.box = P.pizzaBox({ parent: S.scene, open: true, pos: [-0.3, 0.34, 0.8], rot: [0, 0.4, 0] });
      R.tower = P.pizzaBoxStack({ parent: S.scene, n: 19, pos: [-0.05, 0, 0.1], rot: [0, 0.3, 0] });
      R.fly = group({ parent: S.scene }); mesh(geo.sphere(0.028, 10, 8), toon(0x1c1822), { parent: R.fly }); R.wings = [-1, 1].map((s) => mesh(geo.sphere(0.022, 8, 6), toon(0xdff2ff, { flat: 1 }), { parent: R.fly, pos: [s * 0.03, 0.025, 0], scale: [1.3, 0.3, 0.8], cast: false }));
      R.notes = F.musicNotes({ parent: S.scene, pos: [-1.2, 1.55, 0], size: 0.22 });
      return R;
    },
    update(S, t, R) {
      const day = t < E.d8 ? 1 : t < E.d21 ? 8 : 21, push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.25, 1.4 - 0.05 * push, 4.75 - 0.3 * push], [-0.55, 0.92, -0.2], 31);
      const h = R.h, sofa = R.anchors.sofaMid.pos, yaw = 0.4;
      h.reset(t).idle(t, day === 21 ? 0.3 : 0.8);
      R.pad.visible = day === 8; R.box.root ? (R.box.root.visible = day === 8) : (R.box.visible = day === 8);
      R.tower.root ? (R.tower.root.visible = day === 21) : (R.tower.visible = day === 21);
      R.fly.visible = day === 21; R.notes.root.visible = day === 1; R.table.visible = day !== 21;
      if (day === 1) {
        const beat = t * 2.6, hop = Math.abs(Math.sin(beat * PI)), side = Math.sin(beat * PI);
        h.p.x = sofa[0]; h.p.z = sofa[2] + 0.05; h.p.y = 0.44 + 0.3 * hop; h.p.yaw = 0.2 + 0.35 * side; h.p.squash = 1 + 0.1 * hop - 0.05;
        h.express('laugh'); h.p.handL = [0.45, 0.55 + 0.2 * side, 0.15]; h.p.handR = [-0.45, 0.55 - 0.2 * side, 0.15]; h.p.rollZ = 0.12 * side; h.p.footL = [0.16, 0.05 + 0.14 * Math.max(0, side), 0.05]; h.p.footR = [-0.16, 0.05 + 0.14 * Math.max(0, -side), 0.05];
        R.notes.update(t + 0.6);
        R.tv.draw((c, w, hh) => { c.fillStyle = '#ff7ac0'; c.fillRect(0, 0, w, hh); ui.drawIcon(c, 'music', w / 2, hh / 2, hh * 0.6, '#fff'); });
      } else if (day === 8) {
        h.p.x = sofa[0]; h.p.z = sofa[2]; h.p.yaw = yaw + 0.15; h.sit(0.44); h.p.lean = 0.12;
        const mash = Math.sin(t * 22) * 0.015; h.p.handL = [0.13, 0.22 + mash, 0.34]; h.p.handR = [-0.13, 0.22 - mash, 0.34];
        h.mood([[E.d8, 'determined'], [E.d8 + 0.55, 'grin']], t); h.p.lookX = 0.5; h.p.headYaw += 0.15;
        R.tv.draw((c, w, hh) => { c.fillStyle = '#1b2140'; c.fillRect(0, 0, w, hh); c.fillStyle = '#4fd06a'; c.fillRect(0, hh * 0.75, w, hh); c.fillStyle = '#ffd23e'; c.fillRect(w * (0.15 + 0.5 * ((t * 0.7) % 1)), hh * (0.55 - 0.2 * Math.abs(Math.sin(t * 6))), hh * 0.18, hh * 0.18); });
      } else {
        // upside down: hips up on the seat, head hanging off the front, legs over the back
        h.p.x = sofa[0] + 0.12; h.p.z = sofa[2] + 0.3; h.p.y = 1.11; h.p.yaw = 0.15; h.p.rollZ = PI; h.p.pitch = -0.75; h.p.headPitch -= 0.45;
        h.express('deadpan'); h.p.lookX = 0.3 * Math.sin(t * 0.7); h.p.blink = bump(t, E.d21 + 0.5, 0.3) > 0.02 ? bump(t, E.d21 + 0.5, 0.3) : -1;
        h.p.handL = [0.5, 0.42, 0.05]; h.p.handR = [-0.5, 0.42, 0.05]; h.p.footL = [0.22, -0.02, -0.32]; h.p.footR = [-0.22, -0.12, -0.28];
        R.tv.draw((c, w, hh) => { c.fillStyle = '#2a3158'; c.fillRect(0, 0, w, hh); c.fillStyle = '#9aa3c7'; c.font = `900 ${hh * 0.13}px ${FONT}`; c.textAlign = 'center'; c.fillText('still there?', w * 0.36, hh * 0.55); });
      }
      h.apply();
      if (day === 8) { const a = h.handWorld('L'), b = h.handWorld('R'); R.pad.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.01, (a.z + b.z) / 2 + 0.03); R.pad.rotation.y = 0.55; }
      if (day === 21) {
        const c = h.headWorld(0, 0, 0), a = t * 5.2;
        R.fly.position.set(c.x + 0.55 * Math.cos(a), c.y + 0.28 + 0.12 * Math.sin(a * 1.7), c.z + 0.4 * Math.sin(a) + 0.15);
        R.wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * (0.3 + 0.6 * Math.abs(Math.sin(t * 60)))));
      }
      // title card
      const t0 = day === 1 ? E.d1 : day === 8 ? E.d8 : E.d21, k = day === 1 ? 1 : 0.7 + 0.3 * pop(t, t0, 0.25);
      card2d(S, (c) => { c.translate(300, 170); c.scale(k, k); c.rotate(-0.04); c.fillStyle = '#1c1838'; c.beginPath(); c.roundRect(-180, -74, 360, 148, 30); c.fill(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke(); txt(c, `day ${day}`, 0, 4, 92, '#fff'); });
      if (day === 21) { const p = proj(S, h.headWorld(0, 0, 0)); S.ov.label({ text: 'week 3', x: 1420, y: 210, size: 108, t, t0: E.weeks - 0.1, arrowTo: [p[0] + 210, p[1] - 130], arrowFrom: [-60, 70], bend: 0.25 }); }
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'boing', { gain: -6 }], [0.5, 'boing', { gain: -8, pitch: 3 }], [E.d8, 'stamp', { gain: -4 }], [E.d8 + 0.1, 'blip', { n: 5, pitch: 7 }], [E.d21, 'stamp', { gain: -4 }], [E.d21 + 0.15, 'slide', { pitch: -7, gain: -6 }], [E.weeks - 0.1, 'pop'], [E.weeks + 0.2, 'cricket', { dur: 0.8, gain: -6 }]],
    doc: { visual: 'The same framing three times with title cards. “day 1”: Mango dances on the sofa. “day 8”: video game and an open pizza box. “day 21”: upside down on the sofa, staring at nothing beside a tower of pizza boxes while a fly circles. Label: “week 3”.', acting: 'Ecstatic bouncing → focused button mashing → utterly empty, one slow blink.',
      camera: 'Locked framing with a barely-there push-in.', env: 'Bright living room; the TV shows music, a game, then “still there?”.', audio: 'Boings, game blips, card thumps, a slide whistle down and crickets.', transition: 'Hard cut to the jobs board.' } },
];

// ═════════ 5.2 ═════════
const J = { few: at('5.2', 'few') - T2a, mostly: at('5.2', 'Mostly') - T2a, entire: at('5.2', 'entire') - T2a, human: at('5.2', 'human') - T2a };
const JOBS = [['cashier', 0], ['driver', 1], ['kindergarten\nteacher', -1], ['translator', 2], ['accountant', 3], ['comedian', -2], ['analyst', 4], ['dispatcher', 5], ['baby\ncomplimenter', -3], ['copywriter', 6], ['bookkeeper', 7], ['scheduler', 8]];
const stampT = (n) => J.few + 0.05 + 0.23 * n;
const JW = 3.5, JH = 1.95, JY = 1.28;
const jobPos = (i) => [-JW / 2 + (i % 4 + 0.5) * JW / 4, JY + JH / 2 - (Math.floor(i / 4) + 0.5) * JH / 3];
const K = { teach: at('5.2', 'Kindergarten') - T2b };
const L = { comed: at('5.2', 'Comedians') - T2c, bot: 0.66 };
const M = { baby: at('5.2', 'baby') - T2d, beau: at('5.2', 'beautiful') - T2d };
M.bot = M.beau + 0.65; M.drop = M.bot + 0.7;

function jobsDraw(c, W, H, t) {
  c.fillStyle = '#c98f5a'; c.fillRect(0, 0, W, H);
  JOBS.forEach(([name, n], i) => {
    const x = (i % 4) * W / 4 + 14, y = Math.floor(i / 4) * H / 3 + 12, w = W / 4 - 28, h = H / 3 - 24, human = n < 0, lit = human ? tw(t, J.mostly + 0.18 * (-n - 1), J.mostly + 0.18 * (-n - 1) + 0.3, 0, 1) : 0, done = !human && t > stampT(n) + 0.1;
    c.save();
    if (lit > 0) { c.shadowColor = '#ffe04a'; c.shadowBlur = 40 * lit; }
    c.fillStyle = done ? '#b9bdc8' : lit > 0.5 ? '#fff3a8' : '#fbf7ef'; c.beginPath(); c.roundRect(x, y, w, h, 16); c.fill(); c.shadowBlur = 0;
    if (lit > 0) { c.strokeStyle = '#f2a516'; c.lineWidth = 9 * lit; c.stroke(); }
    const lines = name.split('\n'); lines.forEach((l, j) => txt(c, l, x + w / 2, y + h / 2 + (j - (lines.length - 1) / 2) * 38, l.length > 11 ? 29 : 37, done ? '#70758a' : '#2a2440'));
    if (done) { c.translate(x + w / 2, y + h / 2); c.rotate(-0.2); c.globalAlpha = 0.95; c.strokeStyle = c.fillStyle = '#d8323c'; c.lineWidth = 7; c.beginPath(); c.roundRect(-w * 0.45, -32, w * 0.9, 64, 10); c.stroke(); txt(c, 'automated', 0, 3, 40, '#d8323c'); }
    c.restore();
  });
}

const s52 = [
  { id: '5.2a', start: T2a,
    build(S) {
      const R = cyc(S, 'mint');
      mesh(geo.rbox(JW + 0.16, JH + 0.16, 0.1, 0.05), toon(0x84512f), { parent: S.scene, pos: [0, JY, -0.6] });
      for (const x of [-1.6, 1.6]) mesh(geo.cyl(0.05, 0.06, 0.4, 10), toon(0x84512f), { parent: S.scene, pos: [x, 0.18, -0.6] });
      R.tex = canvasTex(1024, 570, null, { dynamic: true });
      mesh(geo.plane(JW, JH), toon(0xffffff, { map: R.tex.tex, flat: 0.75, rim: 0 }), { parent: S.scene, pos: [0, JY, -0.545], cast: false });
      R.bot = new Bot({ parent: S.scene, scale: 0.85 });
      R.stamp = P.stampTool({ scale: 1.1 }); S.scene.add(R.stamp);
      R.ros = P.rosette({ parent: S.scene, text: '★', color: 0xf2b526, scale: 1.5, pos: [0, 2.55, -0.4] });
      R.h = hero(S, cast('mango'));
      return R;
    },
    update(S, t, R) {
      const k = tw(t, J.mostly, S.dur - 0.5, 0, 1, ease.inOut);
      S.stage.cam([0.2 - 0.15 * k, 1.5, 5.8 - 0.45 * k], [-0.25, 1.46, -0.5], 32);
      R.tex.redraw((c, w, h) => jobsDraw(c, w, h, t));
      // the Bot zips from card to card
      const ids = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => jobPos(JOBS.findIndex((j) => j[1] === n)));
      const keys = [[0, [ids[0][0], ids[0][1], 0]], ...ids.map((p, n) => [stampT(n), [p[0], p[1], 0], ease.inOut]), [stampT(8) + 0.55, [2.2, 1.0, 0], ease.inOut]];
      const bp = kf(t, keys), dab = ids.reduce((a, _, n) => a + bump(t, stampT(n) - 0.07, 0.18), 0);
      const b = R.bot; b.reset(t).idle(t); b.p.x = bp[0] + 0.28; b.p.y = bp[1] - 0.55; b.p.z = 0.0 - 0.28 * dab; b.p.yaw = -0.5;
      b.p.handWorldR = [bp[0], bp[1] + 0.02, -0.28 - 0.2 * dab + 0.1]; if (t > stampT(8) + 0.3) { b.p.handWorldR = null; b.p.eyes = 'happy'; b.p.yaw = -0.7; }
      b.apply();
      const hw = b.handWorld('R'); R.stamp.position.set(hw.x, hw.y, hw.z - 0.06); R.stamp.rotation.x = -PI / 2;
      const rk = pop(t, J.human - 0.25, 0.4); R.ros.visible = rk > 0.001; R.ros.scale.setScalar(1.5 * Math.max(0.001, rk)); R.ros.position.y = 2.52;
      const h = R.h; h.reset(t).idle(t); h.p.x = -2.15; h.p.z = 0.35; h.p.yaw = 0.75;
      h.mood([[0, 'worried'], [stampT(3), 'shock'], [stampT(7), 'sad'], [J.mostly + 0.1, 'surprise'], [J.entire, 'hopeful'], [J.human, 'happy']], t);
      h.lookAt([bp[0], bp[1], -0.3], 0.8); if (t > J.human) h.pose([[J.human, 'fistPump']], t); h.apply();
      if (t > J.human - 0.25) { const p = proj(S, [0, 2.52, -0.4]); card2d(S, (c) => { c.translate(p[0], p[1] - 96); const s = pop(t, J.human - 0.15, 0.3); c.scale(s, s); c.fillStyle = '#f2b526'; c.beginPath(); c.roundRect(-230, -48, 460, 96, 24); c.fill(); c.lineWidth = 8; c.strokeStyle = '#1c1838'; c.stroke(); txt(c, 'humans only', 0, 4, 60, '#1c1838'); }); }
    },
    sfx: [[0, 'whoosh', { gain: -5 }], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => [stampT(n), 'stamp', { gain: -5, pitch: n % 3, pan: -0.3 + 0.07 * n }]), [J.mostly, 'chime'], [J.mostly + 0.36, 'sparkle', { gain: -6 }], [J.human - 0.2, 'success']],
    doc: { visual: 'A big cork board of job cards. A Bot zips along stamping them “automated” one by one; three stay blank, start glowing, and a gold rosette “humans only” pops above them: kindergarten teacher, comedian, baby complimenter.', acting: 'Mango winces at each stamp, sags, then perks up into a fist pump; the Bot stamps cheerfully.',
      camera: 'Frontal wide on the board, slow push-in.', env: 'Mint studio.', audio: 'A drum-roll of stamps, chimes as the three cards glow, a little success jingle.', transition: 'Hard cut to a chaotic classroom.' } },

  { id: '5.2b', start: T2b,
    build(S) {
      const R = rooms.classroom(S, { desks: 'none', text: ' ' });
      R.tea = hero(S, cast('teacher'));
      R.kids = [hero(S, cast('kidA')), hero(S, cast('kidB'))];
      R.drum = hero(S, cast('kidC'));
      R.bot = new Bot({ parent: S.scene });
      R.sticks = [0, 1].map(() => { const g = group({ parent: S.scene }); mesh(geo.cyl(0.018, 0.018, 0.3, 8), toon(0xc98f5a), { parent: g, pos: [0, 0.12, 0] }); mesh(geo.sphere(0.045, 10, 8), toon(0xef6f6c), { parent: g, pos: [0, 0.28, 0] }); return g; });
      const cols = [0xe8453c, 0x3d5afe, 0xffd23e, 0x3fae6a, 0x9b5de5];
      const blob = (h, where, pos, i, r = 0.06) => { const g = group(); mesh(geo.sphere(r, 10, 8), toon(cols[i % 5]), { parent: g, scale: [1, 0.85, 0.3], cast: false }); for (let j = 0; j < 4; j++) mesh(geo.sphere(r * 0.38, 8, 6), toon(cols[i % 5]), { parent: g, pos: [Math.cos(j * 1.7 + i) * r * 1.15, Math.sin(j * 1.7 + i) * r * 1.15, 0], scale: [1, 1, 0.3], cast: false }); h.attach(g, where, { pos }); };
      blob(R.tea, 'body', [0.1, 0.22, 0.29], 0, 0.085); blob(R.tea, 'body', [-0.12, 0.1, 0.29], 1, 0.07); blob(R.tea, 'body', [0.02, 0.02, 0.3], 2, 0.05);
      const cheek = (x, y, i) => blob(R.tea, 'head', [x, y, 0.37 * Math.sqrt(Math.max(0.05, 1 - (x / 0.4) ** 2 - (y / 0.36) ** 2)) + 0.01], i, 0.055);
      cheek(0.25, -0.1, 3); cheek(-0.22, 0.2, 4);
      for (const [dx, dz, c] of [[-1.3, 1.1, 0], [1.0, 1.25, 1], [0.3, 1.6, 2], [-0.4, 1.4, 3]]) mesh(geo.circle(0.19, 18), toon(cols[c], { rim: 0 }), { parent: S.scene, pos: [dx, 0.012 + c * 0.001, dz], rot: [-PI / 2, 0, 0], scale: [1.3, 0.8, 1], cast: false });
      return R;
    },
    update(S, t, R) {
      move(S, t, [[0.15, 1.45, 5.1], [0.1, 0.92, 0]], [[0.05, 1.35, 4.65], [0.1, 0.92, 0]], 32, ease.out);
      const h = R.tea, sway = Math.sin(t * 5);
      h.reset(t).idle(t); h.p.x = -0.35; h.p.z = 0; h.p.rollZ = 0.06 * sway; h.p.squash = 1 - 0.04 * Math.abs(sway);
      h.p.handL = [0.64, 0.56 - 0.05 * sway, 0.05]; h.p.handR = [-0.64, 0.56 + 0.05 * sway, 0.05];
      h.mood([[0, 'exhausted'], [0.8, 'happy']], t); h.p.headRoll += -0.08 * sway; h.p.sweat = 1; h.apply();
      [['L', 1], ['R', -1]].forEach(([side, s], i) => {
        const k = R.kids[i], hw = h.handWorld(side), sw = Math.sin(t * 6 + i * 2);
        k.reset(t).idle(t); k.p.scale = 0.74; k.p.x = hw.x + s * 0.14 + 0.05 * sw; k.p.y = hw.y - 0.66 * 0.74 * k.scale; k.p.z = hw.z + 0.08; k.p.rollZ = 0.18 * sw; k.p.yaw = -s * 0.2;
        k.express(i ? 'grin' : 'laugh'); k.p.handL = [0.13, 0.68, 0.02]; k.p.handR = [-0.13, 0.68, 0.02]; k.p.footL = [0.12, -0.02, 0.12 * sw]; k.p.footR = [-0.12, -0.02, -0.12 * sw]; k.apply();
      });
      const hit = (p) => Math.abs(Math.sin(t * 11 + p));
      const b = R.bot; b.reset(t).idle(t); b.p.x = 1.55; b.p.z = -0.15; b.p.yaw = -0.45; b.p.roll = 0.09 * Math.sin(t * 11); b.p.eyes = 'happy'; b.p.hover = 0.2; b.apply();
      const d = R.drum; d.reset(t).idle(t); d.p.scale = 0.85; d.p.x = 2.3; d.p.z = 0.15; d.p.yaw = -1.0; d.express('determined'); d.p.handL = [0.25, 0.32 + 0.22 * hit(0), 0.3]; d.p.handR = [-0.25, 0.32 + 0.22 * hit(1.6), 0.3]; d.p.bounce += 0.04 * hit(0); d.apply();
      R.sticks.forEach((s, i) => { s.position.copy(d.handWorld(i ? 'R' : 'L')); s.rotation.set(0.2, 0, 0.9 + 0.55 * (1 - hit(i * 1.6))); });
      const p = proj(S, h.headWorld(0, 0.35, 0));
      S.ov.label({ text: 'irreplaceable', x: 620, y: 165, size: 100, t, t0: 0.3, arrowTo: [p[0] - 30, p[1] - 20], arrowFrom: [20, 62], bend: 0.2 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.05, 'crowd_cheer', { dur: 1.5, gain: -14 }], [0.15, 'bonk', { pan: 0.4, gain: -5 }], [0.45, 'bonk', { pan: 0.4, gain: -6, pitch: 4 }], [0.75, 'bonk', { pan: 0.4, gain: -5 }], [0.3, 'pop', { pan: -0.3 }], [1.05, 'squeak']],
    doc: { visual: 'A classroom in chaos: the teacher, splattered in finger paint, has a small kid swinging from each arm while a third drums on a smiling Bot with two wooden spoons. Label: “irreplaceable”.', acting: 'The teacher sways, sweating, from exhausted to fond; the kids swing and shriek; the Bot enjoys being a drum.',
      camera: 'Medium wide, quick push-in.', env: 'Yellow classroom, chalkboard, paint puddles.', audio: 'Kids cheering, hollow bonks, a squeak and a label pop.', transition: 'Hard cut to the comedy club.' } },

  { id: '5.2c', start: T2c,
    build(S) {
      const R = comedyClub(S, {});
      R.com = hero(S, cast('comedian'));
      R.bot = new Bot({ parent: S.scene, scale: 1.05, bowtie: true });
      R.aud = [0, 1, 2, 3].map((i) => ex(S, i + 30, { lod: 1, skin: 0x2e1c40, muzzle: 0x3a2650, hair: 0x1c1030, top: 0x241838, legs: 0x1c1030, shoe: 0x1c1030, tie: null, glasses: null }));
      R.weed = P.tumbleweed({ parent: S.scene, r: 0.22, speed: 0 });
      return R;
    },
    update(S, t, R) {
      R.update(t);
      const bot = t >= L.bot, u = bot ? (t - L.bot) / (S.dur - L.bot) : t / L.bot;
      if (!bot) S.stage.cam([0.15, 1.65, 5.5 - 0.35 * u], [0, 1.2, 0], 32);
      else S.stage.cam([0.2, 1.4, 4.0 - 0.35 * ease.out(u)], [0.02, 1.12, -0.2], 31);
      const c = R.com; c.root.visible = !bot; c.reset(t).idle(t); c.p.y = 0.26; c.p.z = -0.2; c.express('laugh'); c.p.handL = [0.5, 0.45, 0.2]; c.p.handR = [-0.18, 0.4, 0.36]; c.p.lean = -0.14 * bump(t, 0.05, 0.5); c.p.bounce += 0.08 * Math.abs(Math.sin(t * 10)); c.apply();
      R.bot.root.visible = bot;
      const b = R.bot; b.reset(t).idle(t); b.p.y = 0.34; b.p.ground = 0.26; b.p.x = 0; b.p.z = -0.2; b.p.eyes = 'happy'; b.p.talk = t < L.bot + 1.0 ? 0.8 : 0; b.p.handR = [-0.14, 0.36, 0.3]; b.p.headRoll = 0.14 * tw(t, L.bot + 1.2, L.bot + 1.5, 0, 1); b.apply();
      R.aud.forEach((e, i) => { e.reset(t).idle(t, bot ? 0.15 : 1); e.p.x = [-2.1, -1.35, 1.4, 2.15][i]; e.p.z = [1.45, 1.9, 1.85, 1.35][i]; e.p.yaw = PI + [0.3, 0.1, -0.1, -0.3][i]; e.p.y = -0.3 + (bot ? 0 : 0.09 * Math.abs(Math.sin(t * 13 + i))); e.apply(); });
      const w = R.weed.root ?? R.weed; w.visible = bot; const q = tw(t, L.bot + 0.75, S.dur + 0.1, 0, 1); w.position.set(-1.9 + 3.4 * q, 0.26 + 0.14 * Math.abs(Math.sin(q * 9)), 0.3); w.rotation.z = -q * 11;
      if (!bot) card2d(S, (cx) => { [[520, 640, 0], [1390, 590, 0.12], [700, 430, 0.24], [1230, 380, 0.32]].forEach(([x, y, d], i) => { if (t > d) { cx.globalAlpha = 1; outlined(cx, 'ha ha', x, y - 90 * (t - d), 66 + 10 * (i % 2), '#ffe04a'); } }); });
      else {
        ui.bubble(S, t, { text: 'why did the chicken cross the road?', at: b.headWorld(-0.15, -0.1, 0), t0: L.bot + 0.04, side: 'left', maxWidth: 520, size: 52 });
        ui.bubble(S, t, { text: 'to optimise its route.', at: b.headWorld(0.2, -0.1, 0), t0: L.bot + 0.62, side: 'right', maxWidth: 420, size: 52 });
        if (t > L.bot + 1.15) card2d(S, (cx) => { cx.globalAlpha = 0.9; outlined(cx, '*cough*', 330, 800, 54, '#d8ccf0'); });
        S.ov.label({ text: 'tough crowd', x: 1500, y: 860, size: 92, t, t0: L.bot + 1.1, arrowTo: [1260, 920], arrowFrom: [-130, 30], bend: -0.2 });
      }
    },
    sfx: [[0, 'rimshot', { gain: -5 }], [0.05, 'crowd_cheer', { dur: 0.6, gain: -8 }], [L.bot, 'record_scratch'], [L.bot, 'music_stop', { dur: 1.9 }], [L.bot + 0.1, 'bot_talk'], [L.bot + 1.0, 'cricket', { dur: 0.95, pan: -0.4 }], [L.bot + 1.15, 'bonk', { gain: -14, pitch: -7, pan: -0.5 }], [L.bot + 1.2, 'wind', { dur: 0.8, gain: -10 }]],
    doc: { visual: 'Comedy club: the human comedian lands a joke and “ha ha” floats over a bouncing audience. Smash cut to a Bot at the mic: “why did the chicken cross the road?” “to optimise its route.” Silence, a cough, a tumbleweed. Label: “tough crowd”.', acting: 'The comic rocks with laughter; the Bot keeps smiling and tilts its head, waiting.',
      camera: 'Frontal stage shot, smash-cut slightly closer on the Bot.', env: 'Brick wall, neon sign, candle tables, audience in silhouette.', audio: 'Rimshot and laughter, record scratch, music cuts to crickets and a cough.', transition: 'Hard cut to a proud family.' } },

  { id: '5.2d', start: T2d,
    build(S) {
      const R = cyc(S, 'peach');
      R.mom = hero(S, cast('mom'));
      R.dad = hero(S, cast('dave'));
      R.baby = hero(S, cast('baby', { acc: [], scale: 0.52 }));
      const curl = group(); mesh(geo.torus(0.13, 0.05, 10, 24, PI * 1.65), toon(0xa0561e), { parent: curl, pos: [0.03, 0.13, 0], rot: [0, 0, -0.9] }); R.baby.attach(curl, 'headTop', { pos: [0, 0.02, 0] });
      R.fan = hero(S, cast('aunt'));
      const ros = P.rosette({ text: '★', color: 0x3d8ee8, scale: 0.8 }); R.fan.attach(ros.root ?? ros, 'body', { pos: [0.13, 0.25, 0.36] });
      R.bot = new Bot({ parent: S.scene });
      R.blanket = group({ parent: S.scene });
      const prof = [[0.56, 0], [0.47, 0.18], [0.43, 0.45], [0.38, 0.68], [0.24, 0.84], [0.001, 0.9]];
      mesh(geo.lathe(prof), toon(0x5a8ee8, { side: THREE.DoubleSide }), { parent: R.blanket });
      for (const [y, r] of [[0.14, 0.49], [0.42, 0.44], [0.66, 0.39]]) mesh(geo.torus(r, 0.022, 8, 40), toon(0xfff0c8), { parent: R.blanket, pos: [0, y, 0], rot: [PI / 2, 0, 0], cast: false });
      return R;
    },
    update(S, t, R) {
      move(S, t, [[0.2, 1.35, 4.9], [0.05, 1.08, 0]], [[0.2, 1.28, 4.5], [0.05, 1.05, 0]], 31, ease.out);
      const dropped = tw(t, M.drop - 0.25, M.drop, 0, 1, ease.in);
      const m = R.mom; m.reset(t).idle(t); m.p.x = -1.0; m.p.yaw = 0.45; m.mood([[0, 'happy'], [M.beau + 0.2, 'love'], [M.drop, 'surprise']], t); m.p.handL = [0.34, 0.36, 0.34]; m.p.handR = [0.02, 0.34, 0.38]; m.apply();
      const d = R.dad; d.reset(t).idle(t); d.p.x = -1.85; d.p.z = -0.2; d.p.yaw = 0.5; d.mood([[0, 'grin'], [M.beau + 0.3, 'proud'], [M.drop + 0.1, 'confused']], t); d.p.handL = [0.3, 0.25, 0.3]; d.apply();
      const l = m.handWorld('L'), r = m.handWorld('R');
      const b = R.baby; b.reset(t).idle(t, 0.5); b.p.x = (l.x + r.x) / 2 + 0.03; b.p.y = (l.y + r.y) / 2 - 0.17 + 0.03 * Math.sin(t * 3); b.p.z = (l.z + r.z) / 2 + 0.06; b.p.yaw = 0.15;
      b.mood([[0, 'annoyed'], [M.beau + 0.1, 'angry'], [M.drop + 0.2, 'deadpan']], t); b.p.handL = [0.3, 0.2, 0.2]; b.p.handR = [-0.3, 0.2, 0.2]; b.apply();
      const f = R.fan; f.reset(t).idle(t); f.p.x = 0.45; f.p.z = 0.05; f.p.yaw = -0.55;
      f.mood([[0, 'wow'], [M.beau - 0.1, 'love'], [M.bot + 0.15, 'awkward'], [M.drop - 0.1, 'determined']], t);
      f.gesture('plead'); if (t > M.drop - 0.4 && t < M.drop + 0.35) { f.p.handL = [0.55, 0.62, 0.2]; f.p.yaw = 0.1; } f.talkAuto(t, t > M.beau - 0.2 && t < M.beau + 0.7 ? 1 : 0); f.apply();
      const bt = R.bot; bt.reset(t).idle(t); bt.p.x = 1.55; bt.p.z = 0.05; bt.p.yaw = -0.5; bt.p.talk = t > M.bot && t < M.drop ? 0.8 : 0; if (t > M.bot - 0.2) bt.lookAt([0, 0.9, 0.3], 0.5); bt.apply();
      bt.root.visible = t < M.drop + 0.02;
      R.blanket.visible = t > M.drop - 0.25; R.blanket.position.set(1.55, lerp(2.4, 0.08, dropped) + 0.05 * Math.abs(wobble(t, M.drop + 0.1, 3, 5)), 0.05);
      R.blanket.scale.set(1 + 0.18 * bump(t, M.drop, 0.25), 1 - 0.2 * bump(t, M.drop, 0.25), 1); R.blanket.rotation.z = 0.08 * wobble(t, M.drop + 0.3, 4, 3);
      ui.bubble(S, t, { text: 'what a BEAUTIFUL baby.', at: f.headWorld(0, 0.45, 0), t0: M.beau - 0.2, t1: M.bot + 0.15, side: 'up', size: 58, maxWidth: 600 });
      ui.bubble(S, t, { text: 'statistically, this baby is avera—', kind: 'ai', at: bt.headWorld(0, 0.2, 0), t0: M.bot, t1: M.drop - 0.02, side: 'up', size: 46, maxWidth: 520 });
      ui.tag(S, t, { text: 'certified baby complimenter', icon: 'star', x: 1000, y: 965, size: 46, t0: 0.35 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.3, 'squeak', { gain: -5, pan: -0.3 }], [M.beau - 0.2, 'sparkle', { gain: -6 }], [M.bot, 'bot_talk', { pan: 0.4 }], [M.drop - 0.25, 'swish', { pan: 0.4 }], [M.drop, 'thud', { gain: -4, pan: 0.4 }], [M.drop + 0.25, 'blip', { pitch: -10, pan: 0.4, gain: -8 }]],
    doc: { visual: 'Proud parents hold up a very grumpy baby with one giant curl. A certified baby complimenter, rosette and all, clasps her hands: “what a BEAUTIFUL baby.” A Bot starts “statistically, this baby is avera—” and a blanket drops over it.', acting: 'Parents melt with pride; the baby scowls; the complimenter swoons, cringes at the Bot and flings the blanket.',
      camera: 'Medium wide family line-up, slow push-in.', env: 'Peach studio.', audio: 'Sparkle for the compliment, robot chirps cut off by a swish and soft thud.', transition: 'Hard cut to the three lanes.' } },
];

// ═════════ 5.3 ═════════
const Q = { three: at('5.3', 'three') - T3a, groups: at('5.3', 'groups') - T3a };
const V = { vac: at('5.3', 'vacation') - T3b, since: at('5.3', 'since') - T3b };
const W3 = { left: at('5.3', 'left') - T3c, since: at('5.3', 'since March') - T3c, march: at('5.3', 'March') - T3c };
const R3 = { flip: at('5.3', 'rotated') - T3d };
const LANES = [['1 · loungers', 0xffb03a, -2.05], ['2 · makers', 0x35c2a4, 0], ['3 · unpluggers', 0x6ab04c, 2.05]];
const CROWD = 12;

function beachSet(S, o) { const R = N.beach(S, { sign: false, ...o }); return R; }
/** the man of the hammock: body with tan lines from the netting */
function hammockGuy(S) {
  const h = hero(S, cast('lounger', { glasses: null, hat: null }));
  const line = toon(0xffd6c4, { rim: 0 });
  const rings = (slot, rx, ry, rz, list) => list.forEach(([off, tilt]) => { const g = group(); const m = mesh(new THREE.TorusGeometry(1, 0.022, 4, 44), line, { parent: g, cast: false }); const s = Math.sqrt(1 - off * off); m.rotation.y = PI / 2; m.scale.set(s, s, 0.6); const w = group(); w.add(m); w.scale.set(rx, ry, rz); m.position.x = off; g.add(w); g.rotation.z = tilt; h.attach(g, slot, { pos: slot === 'body' ? [0, 0.2, 0] : [0, 0, 0] }); });
  rings('head', 0.404, 0.366, 0.376, [[-0.62, 0.5], [0.62, 0.5], [-0.62, -0.5], [0.62, -0.5], [-0.85, 0], [0.85, 0]]);
  return h;
}
function hammockPose(h, R, t, o = {}) {
  const a = R.anchors.hammock;
  h.reset(t).idle(t, 0.4); h.p.x = a[0] + 0.55; h.p.y = a[1] + 0.24 + (o.up ?? 0); h.p.z = a[2] + 0.02; h.p.yaw = PI / 2; h.p.pitch = -1.3;
  h.express('asleep'); h.p.headYaw = -0.75; h.p.headPitch = 0.1; h.p.handL = [0.3, 0.2, 0.2]; h.p.handR = [-0.12, 0.22, 0.28]; h.p.footL = [0.14, 0.06, 0.08]; h.p.footR = [-0.14, 0.05, 0.05];
  h.p.squash = 1 + 0.025 * Math.sin(t * 2.4);
}

const s53 = [
  { id: '5.3a', start: T3a,
    build(S) {
      const R = cyc(S, { color: 'sky', shadowSize: 6 });
      LANES.forEach(([name, col, x]) => {
        mesh(geo.plane(1.85, 4.6), toon(col, { rim: 0 }), { parent: S.scene, pos: [x, 0.006, 0.2], rot: [-PI / 2, 0, 0], cast: false });
        const tex = canvasTex(512, 184, (c, w, h) => { c.clearRect(0, 0, w, h); txt(c, name, w / 2, h / 2, name.length > 12 ? 66 : 80, '#fff'); });
        mesh(geo.plane(1.9, 0.68), toon(0xffffff, { map: tex.tex, transparent: true, flat: 1, rim: 0 }), { parent: S.scene, pos: [x, 0.012, 2.05], rot: [-PI / 2, 0, 0], cast: false });
      });
      R.crowd = Array.from({ length: CROWD }, (_, i) => ex(S, 50 + i * 3, { lod: 1 }));
      return R;
    },
    update(S, t, R) {
      move(S, t, [[0, 5.3, 7.6], [0, 0.45, 0.25]], [[0, 4.7, 7.1], [0, 0.45, 0.25]], 34, ease.out);
      R.crowd.forEach((e, i) => {
        const lane = i % 3, row = Math.floor(i / 3);
        const from = [-2.4 + 4.8 * hash(i + 2), -1.4 + 2.4 * hash(i + 9)], to = [LANES[lane][2] + (row % 2 ? 0.38 : -0.38), -1.6 + row * 0.82];
        const t0 = Q.three - 0.55 + 0.04 * i;
        e.reset(t).idle(t); e.walkBetween(t, t0, t0 + 0.95, from, to, { cycles: 2 }); e.p.scale = 0.85;
        const there = t > t0 + 0.95; if (there) e.p.yaw = 0.15 * (lane - 1) * -1; else if (t < t0) e.p.yaw = (hash(i + 4) - 0.5) * 2;
        e.express(!there ? (i % 2 ? 'confused' : 'neutral') : lane === 0 ? 'happy' : lane === 1 ? 'determined' : 'pleased');
        if (there && lane === 0) e.gesture('behind'); if (there && lane === 1 && i % 2) e.gesture('fistPump'); if (there && lane === 2 && i % 2) e.gesture('hips');
        e.apply();
      });
      ui.bigTitle(S, t, { lines: ['three groups'], t0: Q.three, y: 100, size: 112 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [Q.three - 0.5, 'footstep', { n: 6 }], [Q.three, 'pop'], [Q.groups + 0.55, 'ding']],
    doc: { visual: 'A milling crowd sorts itself into three painted lanes: “1 · loungers”, “2 · makers”, “3 · unpluggers”, under the title “three groups”.', acting: 'Confused shuffling, then each lane strikes its attitude: hands behind head, fist pumps, hands on hips.',
      camera: 'High angle, gentle crane down.', env: 'Sky-blue studio with coloured floor lanes.', audio: 'Scurrying footsteps, a pop for the title, a ding.', transition: 'Hard cut to the beach.' } },

  { id: '5.3b', start: T3b,
    build(S) {
      const R = beachSet(S, { hammock: false, loungers: 3 });
      N.woodSign({ parent: S.scene, text: 'vacation: day 1,147', w: 2.3, h: 0.52, y: 2.0, pos: [0.35, 0, -2.3] });
      R.people = [cast('lounger'), extra(71, { glasses: 'shades', hat: 'straw', outfit: 'hawaiian', top: 0xe8567a, print: 0xffe27a }), extra(77, { glasses: 'shades', outfit: 'tee', top: 0x8b5cf0, tie: null })].map((h) => hero(S, h));
      R.cups = R.people.map(() => P.lemonade({ parent: S.scene }));
      R.drones = [0, 1].map((i) => { const d = new Drone({ parent: S.scene, seed: i, scale: 1.15 }); const nut = group(); mesh(geo.sphere(0.13, 14, 10), toon(0x7a4a2e), { parent: nut }); mesh(geo.circle(0.07, 14), toon(0xfff3e0), { parent: nut, pos: [0, 0.128, 0], rot: [-PI / 2, 0, 0], cast: false }); mesh(geo.cyl(0.012, 0.012, 0.2, 8), toon(0xef6f6c), { parent: nut, pos: [0.04, 0.17, 0], rot: [0, 0, -0.4] }); d.attach(nut, 'cargo'); d.nut = nut; return d; });
      return R;
    },
    update(S, t, R) {
      R.update(t);
      const lp = R.loungers.map((l, i) => { const root = l.root ?? l; root.position.set([-1.75, 0.05, 1.85][i], 0, [-0.25, 0.15, -0.3][i]); root.rotation.y = [0.55, 0.4, 0.25][i]; return root; });
      move(S, t, [[-1.1, 2.0, 6.0], [-0.15, 0.85, -0.8]], [[0.7, 1.8, 5.4], [0.05, 0.85, -0.8]], 33);
      R.people.forEach((h, i) => {
        const g = lp[i], yaw = g.rotation.y, sip = bump(t, 1.2 + i * 1.3, 1.1);
        h.reset(t).idle(t, 0.6); h.p.x = g.position.x + Math.sin(yaw) * 0.02; h.p.z = g.position.z + Math.cos(yaw) * 0.02; h.p.yaw = yaw; h.sit(0.36); h.p.pitch = -0.5; h.p.y -= 0.02;
        h.p.footL = [0.16, 0.07, 0.62]; h.p.footR = [-0.16, 0.07, 0.62];
        h.express(i === 1 ? 'pleased' : 'happy'); h.p.headPitch += 0.22;
        h.p.handL = i === 2 ? [0.2, 0.55, -0.12] : [0.36, 0.12, 0.2]; h.p.handR = [lerp(-0.34, -0.1, sip), lerp(0.2, 0.46, sip), 0.34]; h.p.bounce += 0.015 * Math.sin(t * 5 + i);
        h.apply();
        R.cups[i].position.copy(h.handWorld('R')).add(V3(0, 0.05, 0.08));
      });
      R.drones.forEach((d, i) => {
        const inT = tw(t, 0.5 + i * 1.5, 1.8 + i * 1.5, 0, 1, ease.out), tx = [0.75, -1.0][i];
        d.reset(t); d.p.x = lerp(tx + (i ? -3 : 3), tx, inT); d.p.y = lerp(3.2, 1.35, inT) + 0.06 * Math.sin(t * 4 + i); d.p.z = [0.25, 0.1][i]; d.p.tilt = 0.3 * (1 - inT) * (i ? -1 : 1); d.apply();
      });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0, 'wind', { dur: 5.5, gain: -14 }], [0.1, 'birds', { dur: 5, gain: -14 }], [0.5, 'drone', { dur: 2.4, gain: -9, pan: 0.5 }], [2.0, 'drone', { dur: 2.4, gain: -9, pan: -0.5 }], [1.5, 'slurp', { gain: -9 }], [1.8, 'ding', { gain: -8, pan: 0.3 }]],
    doc: { visual: 'A tropical beach with three loungers flat out on sunbeds with drinks, a sign “vacation: day 1,147”, and delivery drones gliding in with fresh coconuts.', acting: 'Lazy sips, contented wiggles, not a single attempt to get up.',
      camera: 'Wide, slow lateral drift and push.', env: 'Sea, palms, umbrella, shells.', audio: 'Surf-like breeze, drone buzz, a long slurp.', transition: 'Hard cut to the hammock.' } },

  { id: '5.3c', start: T3c,
    build(S) {
      const R = beachSet(S, { hammock: true, loungers: 0 });
      const a = R.anchors.hammock;
      R.h = hammockGuy(S);
      // pile of coconut shells
      for (let i = 0; i < 14; i++) { const lv = i < 8 ? 0 : i < 12 ? 1 : 2, x = a[0] + 0.15 + (lv === 0 ? (i % 4) * 0.2 : lv === 1 ? 0.1 + (i - 8) * 0.14 : 0.24 + (i - 12) * 0.14) - 0.1, z = a[2] + 0.5 + (lv === 0 && i >= 4 ? 0.2 : 0.08 * lv); const g = group({ parent: S.scene, pos: [x, 0.09 + lv * 0.14, z], rot: [hash(i) - 0.5, hash(i + 3) * 6, hash(i + 5) * 1.6 - 0.8] }); mesh(new THREE.SphereGeometry(0.11, 14, 8, 0, 2 * PI, PI / 2, PI / 2), toon(0x7a4a2e, { side: THREE.DoubleSide }), { parent: g }); mesh(geo.circle(0.108, 16), toon(0xfff0da), { parent: g, rot: [-PI / 2, 0, 0], pos: [0, -0.012, 0], cast: false }); }
      // the calendar, stuck on march
      const cal = group({ parent: S.scene, pos: [a[0] + 1.3, 0, a[2] + 0.45], rot: [0, -0.2, 0] });
      mesh(geo.cyl(0.035, 0.045, 1.1, 8), toon(0x84512f), { parent: cal, pos: [0, 0.55, -0.04] });
      mesh(geo.rbox(0.62, 0.66, 0.05, 0.03), toon(0xfbf7ef), { parent: cal, pos: [0, 1.0, 0] });
      const tex = canvasTex(320, 340, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8453c'; c.fillRect(0, 0, w, 100); txt(c, 'march', w / 2, 54, 72, '#fff'); c.fillStyle = '#c9c2b4'; for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) c.fillRect(20 + k * 48, 125 + r * 50, 34, 34); });
      mesh(geo.plane(0.56, 0.6), toon(0xffffff, { map: tex.tex, flat: 0.7, rim: 0 }), { parent: cal, pos: [0, 1.0, 0.03], cast: false });
      R.web = P.cobweb({ parent: cal, size: 0.42, pos: [-0.33, 1.36, 0.06] });
      R.bird = new Pigeon({ parent: S.scene, scale: 0.9 });
      R.nest = group({ parent: S.scene }); for (let i = 0; i < 3; i++) mesh(geo.torus(0.11 - i * 0.012, 0.028, 8, 20), toon(i % 2 ? 0xb98a4a : 0x9a6c34), { parent: R.nest, pos: [0, i * 0.022, 0], rot: [PI / 2 + 0.1 * (i - 1), 0, i] });
      R.cam = a;
      return R;
    },
    update(S, t, R) {
      R.update(t); R.hammock.setSwing(0.025 * Math.sin(t * 1.6));
      const a = R.cam;
      move(S, t, [[a[0] + 0.6, 2.05, a[2] + 4.3], [a[0] + 0.12, 0.72, a[2]]], [[a[0] + 0.35, 1.9, a[2] + 3.85], [a[0] + 0.12, 0.72, a[2]]], 32, ease.out);
      const h = R.h; hammockPose(h, R, t); h.apply();
      const foot = h.root.localToWorld(V3(0, 0, 0)); h.root.updateMatrixWorld(true);
      const fx = a[0] + 0.68, fy = a[1] + 0.42, fz = a[2] + 0.12; void foot;
      R.nest.position.set(fx, fy, fz);
      const b = R.bird; b.reset(t).idle(t); b.p.x = fx; b.p.y = fy + 0.02; b.p.z = fz; b.p.yaw = -0.6; b.p.peck = bump(t, W3.left, 0.4); b.apply();
      F.zzz({ parent: S.scene, pos: [a[0] - 0.75, 1.25, a[2] + 0.3], size: 0.22 }).update(t + 0.5);
      const p = proj(S, h.headWorld(0, 0.2, 0));
      S.ov.label({ text: 'since march', x: 1150, y: 200, size: 104, t, t0: W3.since - 0.45, arrowTo: [p[0] + 120, p[1] - 30], arrowFrom: [-80, 66], bend: 0.22 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'snore', { pan: -0.2 }], [W3.left, 'squeak', { pan: 0.4, gain: -5, pitch: 7 }], [W3.since - 0.45, 'pop'], [W3.march, 'creak', { gain: -8 }], [1.6, 'snore', { pan: -0.2, gain: -4 }]],
    doc: { visual: 'One man asleep in a hammock: pale net stripes across his tan, a pile of coconut shells below, a calendar stuck on “march” with a cobweb, and a bird nesting on his foot. Label: “since march”.', acting: 'Slow snoring breaths; the bird pecks once.',
      camera: 'Medium shot slightly from above, creeping in.', env: 'Beach, palms and sea.', audio: 'Snores, a tiny chirp, a rope creak, label pop.', transition: 'Stays on the hammock and cuts wider on “He’s being rotated”.' } },

  { id: '5.3d', start: T3d,
    build(S) {
      const R = beachSet(S, { hammock: true, loungers: 0 });
      R.pivot = group({ parent: S.scene });
      R.thumb = group({ parent: S.scene });
      mesh(geo.sphere(0.1, 14, 10), toon(0xee8c74), { parent: R.thumb, scale: [1, 0.95, 0.9] });
      mesh(geo.capsule(0.043, 0.11), toon(0xee8c74), { parent: R.thumb, pos: [0, 0.13, 0] });
      R.h = hammockGuy(S); R.pivot.add(R.h.root);
      R.drone = new Drone({ parent: S.scene, scale: 1.6 });
      R.arms = [0, 1, 2, 3].map(() => stick(S.scene, 0x8d93b6, 0.018));
      R.grips = [0, 1].map(() => mesh(geo.torus(0.1, 0.03, 8, 20, PI * 1.5), toon(0xf2b526), { parent: S.scene }));
      R.timer = group({ parent: S.scene });
      mesh(geo.sphere(0.17, 20, 14), toon(0xef4a42, { spec: 0.5 }), { parent: R.timer, scale: [1, 0.92, 1] });
      const tex = canvasTex(128, 128, (c, w) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(w / 2, w / 2, 60, 0, 7); c.fill(); c.strokeStyle = '#2a2440'; c.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; c.beginPath(); c.moveTo(64 + 46 * Math.cos(a), 64 + 46 * Math.sin(a)); c.lineTo(64 + 57 * Math.cos(a), 64 + 57 * Math.sin(a)); c.stroke(); } c.lineWidth = 10; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 22); c.stroke(); });
      mesh(geo.circle(0.12, 24), toon(0xffffff, { map: tex.tex, flat: 0.8 }), { parent: R.timer, pos: [0, 0, 0.172], cast: false });
      R.timer.position.set(R.anchors.hammock[0] + 1.25, 0.56, R.anchors.hammock[2] + 0.55);
      mesh(geo.cyl(0.2, 0.22, 0.38, 14), toon(0xc98f5a), { parent: S.scene, pos: [R.timer.position.x, 0.19, R.timer.position.z] });
      return R;
    },
    update(S, t, R) {
      R.update(t); R.hammock.setSwing(0.03 * wobble(t, R3.flip + 0.65, 2.4, 2.5));
      const a = R.anchors.hammock;
      move(S, t, [[a[0] + 0.1, 2.05, a[2] + 5.1], [a[0] + 0.1, 1.22, a[2]]], [[a[0] + 0.1, 1.9, a[2] + 4.7], [a[0] + 0.1, 1.18, a[2]]], 33, ease.out);
      const lift = tw(t, R3.flip - 0.45, R3.flip - 0.05, 0, 1, ease.out) * (1 - tw(t, R3.flip + 0.4, R3.flip + 0.68, 0, 1, ease.in));
      const flip = tw(t, R3.flip - 0.1, R3.flip + 0.35, 0, 1, ease.inOut);
      const h = R.h; hammockPose(h, R, t);
      if (flip > 0.5) { h.p.headYaw = 0.9; }
      const thumb = tw(t, R3.flip + 0.75, R3.flip + 0.98, 0, 1, ease.outBack);
      const cy = a[1] + 0.24, cz = a[2] + 0.02;
      R.pivot.position.set(a[0], cy + 0.55 * lift + 0.08 * flip, cz); R.pivot.rotation.x = PI * flip;
      h.p.x -= a[0]; h.p.y -= cy; h.p.z -= cz;
      if (thumb > 0.01) { h.p.handR = [-0.3 - 0.25 * thumb, 0.3 + 0.3 * thumb, 0.28 - 1.15 * thumb]; h.p.elbowR = [-1, 0, -0.5]; h.p.gripR = 'thumb'; }
      h.apply(); R.pivot.updateMatrixWorld(true);
      R.thumb.visible = thumb > 0.5; if (R.thumb.visible) { R.thumb.position.copy(h.handWorld('R')); R.thumb.scale.setScalar(1 + 0.4 * bump(t, R3.flip + 0.95, 0.3)); }
      // the drone grips him like a pancake spatula
      const come = tw(t, 0, R3.flip - 0.45, 0, 1, ease.out), leave = tw(t, R3.flip + 0.75, R3.flip + 1.35, 0, 1, ease.in);
      const dy = lerp(3.4, cy + 1.15, come) + 0.5 * lift + 1.6 * leave, dx = a[0] + 2.2 * leave;
      const d = R.drone; d.reset(t); d.p.x = dx; d.p.y = dy; d.p.z = cz - 0.1; d.apply();
      const gripY = lerp(dy - 0.5, cy + 0.55 * lift + 0.08 * flip, come * (1 - leave));
      R.grips.forEach((g, i) => { const s = i ? 1 : -1, x = dx + s * 0.55; g.position.set(x, gripY, cz); g.rotation.set(0, PI / 2, PI * 0.75 + PI * flip); span(R.arms[i * 2], V3(dx + s * 0.18, dy, cz - 0.1), V3(dx + s * 0.62, dy - 0.25, cz - 0.15)); span(R.arms[i * 2 + 1], V3(dx + s * 0.62, dy - 0.25, cz - 0.15), V3(x, gripY, cz)); });
      const ding = R3.flip + 0.55;
      R.timer.rotation.z = 0.35 * wobble(t, ding, 14, 4); R.timer.scale.setScalar(1 + 0.25 * bump(t, ding, 0.3));
      const tp = proj(S, R.timer.position);
      if (t > ding && t < ding + 0.8) card2d(S, (c) => { c.translate(tp[0] + 120, tp[1] - 110 - 40 * (t - ding)); c.rotate(0.12); outlined(c, 'ding!', 0, 0, 76, '#ffe04a'); });
      const p = proj(S, [a[0], 0.95, cz]);
      S.ov.label({ text: 'rotated every 4 hours', x: 960, y: 965, size: 84, t, t0: R3.flip + 0.25, arrowTo: [p[0] + 30, p[1] + 90], arrowFrom: [40, -68], bend: -0.2 });
    },
    sfx: [[0, 'drone', { dur: 1.2, gain: -6 }], [R3.flip - 0.45, 'servo', { dur: 0.5 }], [R3.flip - 0.08, 'whoosh'], [R3.flip + 0.55, 'ding'], [R3.flip + 0.66, 'thud', { gain: -6 }], [R3.flip + 0.8, 'pop', { pitch: 4 }], [R3.flip + 0.95, 'snore', { gain: -5 }]],
    doc: { visual: 'A big drone clamps the sleeper, lifts him and flips him over like a pancake for an even tan; a kitchen timer goes “ding!”, he raises a thumbs-up without waking. Label: “rotated every 4 hours”.', acting: 'Dead asleep throughout; one blind thumbs-up.',
      camera: 'Wider on the hammock, slow push-in.', env: 'Same beach, timer on a crate.', audio: 'Drone and servo, a flip whoosh, timer ding, a soft landing and a snore.', transition: 'Hard cut to a factory line of mugs.' } },
];

// ═════════ 5.4 ═════════
const U = { makers: at('5.4', 'Makers') - T4a, since: at('5.4', 'Since') - T4a, every: at('5.4', 'everything') - T4a, perf: at('5.4', 'perfect') - T4a, bore: at('5.4', 'boring') - T4a };
const G = { label: at('5.4', 'label') - T4b, one: at('5.4', 'one') - T4b, human: at('5.4', 'human-made') - T4b };
const H1 = { mug: at('5.4', 'mug') - T4c };
const H2 = { burnt: at('5.4', 'burnt') - T4d, croi: at('5.4', 'croissant') - T4d };
const H3 = { band: at('5.4', 'band') - T4e, out: at('5.4', 'out') - T4e };
const H4 = { pay: at('5.4', 'pay') - T4f, extra: at('5.4', 'extra') - T4f, mist: at('5.4', 'mistakes') - T4f };

function wonky(parent, o = {}) { const m = P.wonkyMug({ parent, color: o.color ?? 0x3d9df0, ...o }); if (m.tag) { const t = m.tag.root ?? m.tag.mesh; if (t) t.visible = false; else m.tag.visible = false; } return m; }
const oo = (S, t, list) => list.forEach(([x, y, t0, s = 'ooh']) => { if (t > t0) card2d(S, (c) => { c.translate(x, y - 50 * (t - t0)); const k = pop(t, t0, 0.22); c.scale(k, k); outlined(c, s, 0, 0, 70, '#ffe9a8'); }); });
/** a stall with a maker behind it */
function makerStall(S, sign) {
  const R = cyc(S, 'sun');
  R.stall = N.stall({ parent: S.scene, sign, goods: false, color: 0x35c2a4 });
  R.mk = hero(S, cast('maker'));
  P.bunting({ parent: S.scene, from: [-3.5, 2.7, -1.5], to: [3.5, 2.7, -1.5], sag: 0.45 });
  return R;
}

const s54 = [
  { id: '5.4a', start: T4a,
    build(S) {
      const R = cyc(S, { color: 'paper', shadowSize: 6 });
      mesh(geo.rbox(14, 0.12, 0.6, 0.03), toon(0x4a5478), { parent: S.scene, pos: [0, 0.56, 0.45] });
      mesh(geo.rbox(14, 0.04, 0.5, 0.01), toon(0x2c3050, { rim: 0 }), { parent: S.scene, pos: [0, 0.63, 0.45] });
      for (let x = -6; x <= 6; x += 1.5) mesh(geo.rbox(0.14, 0.52, 0.4, 0.03), toon(0x6a749a), { parent: S.scene, pos: [x, 0.26, 0.45] });
      R.mugs = Array.from({ length: 20 }, () => P.mug({ parent: S.scene, color: 0xf8f8ff, steam: false, scale: 1.25 }));
      R.shop = [ex(S, 41, { lod: 0 }), ex(S, 44, { lod: 0 }), ex(S, 48, { lod: 0 }), ex(S, 53, { lod: 0 })];
      R.bot = new Bot({ parent: S.scene });
      return R;
    },
    update(S, t, R) {
      const cut = t >= U.since - 0.1;
      if (!cut) S.stage.cam([-1.7 + 0.3 * t / U.since, 1.5, 3.5 - 0.3 * t / U.since], [-1.5, 0.82, 0.3], 30);
      else { const k = tw(t, U.since, S.dur, 0, 1, ease.inOut); S.stage.cam([-0.55 + 0.9 * k, 1.75 - 0.15 * k, 5.5 - 0.55 * k], [-0.05 + 0.15 * k, 0.95, 0], 32); }
      R.mugs.forEach((m, i) => { const x = ((i * 0.5 + t * 0.55) % 10) - 5; m.root.position.set(x, 0.79, 0.48); });
      const b = R.bot; b.reset(t).idle(t); b.p.x = -2.25; b.p.z = -0.15; b.p.y = 0.45; b.p.yaw = 0.45; b.p.eyes = 'happy'; b.p.handR = [-0.3, 0.3 + 0.08 * Math.sin(t * 7), 0.3]; b.p.handL = [0.3, 0.3 - 0.08 * Math.sin(t * 7), 0.3]; b.apply();
      R.shop.forEach((h, i) => {
        h.reset(t).idle(t, 0.5); h.p.x = [-1.2, -0.15, 0.95, 2.0][i]; h.p.z = -0.35; h.p.yaw = [0.15, -0.1, 0.1, -0.2][i];
        const yawn = i === 2 ? 0 : bump(t, [U.since + 0.35, U.every + 0.6, 0, U.perf + 0.3][i], 1.5);
        const asleep = i === 2 && t > U.every + 0.2;
        h.express(asleep ? 'asleep' : 'bored');
        if (yawn > 0.05) { h.p.open = Math.max(h.p.open, yawn); h.p.smile *= 1 - yawn; h.p.blink = yawn > 0.4 ? 1 : -1; h.p.headPitch -= 0.25 * yawn; h.p.handR = [lerp(-0.3, -0.06, yawn), lerp(0.05, 0.42, yawn), lerp(0.1, 0.42, yawn)]; }
        if (asleep) { const s = tw(t, U.every + 0.2, U.every + 1.0, 0, 1, ease.inOut); h.p.rollZ = 0.14 * s + 0.03 * Math.sin(t * 2.2); h.p.headRoll = 0.28 * s; h.p.headPitch += 0.2 * s; }
        h.apply();
      });
      if (t > U.every + 0.7) F.zzz({ parent: S.scene, pos: [1.2, 1.5, -0.1], size: 0.22 }).update(t - U.every - 0.7);
      ui.tag(S, t, { text: 'group two: the makers', x: 960, y: 120, size: 56, t0: U.makers - 0.3, t1: U.since + 0.8 });
      S.ov.label({ text: 'perfect. again.', x: 700, y: 180, size: 104, t, t0: U.perf, arrowTo: [760, 690], arrowFrom: [10, 72], bend: 0.3 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0, 'hum', { dur: 6.6, gain: -12 }], [0.2, 'clink', { n: 4, gain: -8 }], [U.since + 0.35, 'slide', { pitch: -9, gain: -10 }], [U.every + 0.9, 'snore', { pan: 0.3 }], [U.perf, 'pop'], [U.bore + 0.2, 'snore', { pan: 0.3, gain: -6 }]],
    doc: { visual: 'An endless conveyor of identical flawless white mugs. Shoppers behind it yawn in turn; one has fallen asleep on his feet. Tag “group two: the makers”, then label “perfect. again.”', acting: 'Glazed boredom, huge yawns, a slow sideways lean into sleep.',
      camera: 'Close on the mugs and the Bot, then cut wider and drift across the shoppers.', env: 'Bright, bland studio factory line.', audio: 'Machine hum, clinks, a yawn slide, snoring.', transition: 'Hard cut to a velvet display.' } },

  { id: '5.4b', start: T4b,
    build(S) {
      const R = voidStage(S, { color: 0x3a1650, spot: true });
      mesh(geo.cyl(0.95, 1.05, 0.4, 40), toon(0x8a1f48, { rim: 0.7 }), { parent: S.scene, pos: [0, 0.2, 0] });
      mesh(geo.cyl(0.78, 0.86, 0.14, 40), toon(0xb02a5c, { rim: 0.7 }), { parent: S.scene, pos: [0, 0.47, 0] });
      R.tex = canvasTex(768, 384, null, { dynamic: true });
      R.tag = group({ parent: S.scene, pos: [0, 1.15, 0.05] });
      mesh(geo.rbox(1.62, 0.84, 0.08, 0.04), toon(0xd9a21c, { spec: 0.9, shin: 20 }), { parent: R.tag });
      mesh(geo.plane(1.52, 0.76), toon(0xffffff, { map: R.tex.tex, flat: 0.75, rim: 0 }), { parent: R.tag, pos: [0, 0, 0.042], cast: false });
      mesh(geo.torus(0.07, 0.018, 8, 20), toon(0xfbf0d0), { parent: R.tag, pos: [-0.7, 0.3, 0.06] });
      R.press = group({ parent: S.scene });
      mesh(geo.rbox(0.95, 0.16, 0.14, 0.05), toon(0x84512f), { parent: R.press });
      mesh(geo.cyl(0.07, 0.07, 0.4, 14), toon(0xc98f5a), { parent: R.press, pos: [0, 0.26, 0] }); mesh(geo.sphere(0.14, 18, 12), toon(0xc98f5a), { parent: R.press, pos: [0, 0.5, 0] });
      R.glow = glow(0xffd860, 3.4, 0.3, { parent: S.scene, pos: [0, 1.15, -0.3] });
      R.sp = F.sparkles({ parent: S.scene, pos: [0, 1.15, 0.2], r: 1.05, n: 14, size: 0.16 });
      return R;
    },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out);
      R.update?.(t);
      S.stage.cam([0.5 - 0.5 * k, 1.6, 5.0 - 1.0 * k], [0, 1.18, 0], 30);
      const hit = G.one + 0.05, down = tw(t, hit - 0.22, hit, 0, 1, ease.in), up = tw(t, hit + 0.18, hit + 0.55, 0, 1, ease.inOut), shown = t >= hit;
      R.press.position.set(0.02 + 1.6 * up, lerp(lerp(1.95, 1.8, tw(t, 0.2, hit - 0.22, 0, 1)), 1.2, down) + 1.3 * up, 0.2); R.press.rotation.z = -0.5 * up;
      R.tag.scale.setScalar(1 + 0.12 * bump(t, hit, 0.3)); R.tag.rotation.y = 0.14 * Math.sin(t * 1.1) * (shown ? 0.5 : 1); R.tag.rotation.z = 0.05 * wobble(t, hit, 5, 4);
      R.tex.redraw((c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ffe58a'); gr.addColorStop(0.5, '#ffc93c'); gr.addColorStop(1, '#ffe07a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.setLineDash([22, 14]); c.strokeStyle = '#8a5a10'; c.lineWidth = 7; c.strokeRect(24, 24, w - 48, h - 48); c.setLineDash([]);
        if (shown) { txt(c, '100%', w / 2, h * 0.36, 150, '#4a2408'); txt(c, 'human-made', w / 2, h * 0.73, 98, '#4a2408'); } });
      R.glow.material.opacity = 0.22 + (shown ? 0.2 : 0) + 0.3 * bump(t, hit, 0.4);
      R.sp.root.visible = shown; R.sp.update(t - hit);
      ui.flash(S, t, hit, 0.18, '#fff3c0');
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'harp', { gain: -8 }], [G.one - 0.9, 'riser', { dur: 0.9, gain: -8 }], [G.one + 0.05, 'stamp', { gain: 2 }], [G.one + 0.08, 'sparkle'], [G.human + 0.3, 'crowd_gasp', { gain: -6 }]],
    doc: { visual: 'A golden tag floats over a velvet plinth under spotlight; a big rubber stamp slams down and leaves “100% human-made”, with a flash and sparkles.', acting: 'The tag bounces and sways, glowing.',
      camera: 'Slow dramatic push-in.', env: 'Dark purple showroom.', audio: 'Harp, riser, heavy stamp, sparkle and a gasp.', transition: 'Hard cut to a craft stall.' } },

  { id: '5.4c', start: T4c,
    build(S) {
      const R = makerStall(S, 'handmade');
      R.mug = wonky(S.scene, { scale: 1.5, pos: [0, 0.625, 0.08] });
      R.dome = mesh(new THREE.SphereGeometry(0.3, 24, 14, 0, 2 * PI, 0, PI / 2), toon(0xcfefff, { transparent: true, opacity: 0.25, spec: 0.9, side: THREE.DoubleSide }), { parent: S.scene, scale: [1, 1.5, 1], cast: false });
      R.knob = mesh(geo.sphere(0.045, 12, 8), toon(0xf2b526, { spec: 0.8 }), { parent: S.scene });
      R.price = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#fff6d8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a2a18'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); txt(c, '$400', w / 2, h / 2 + 4, 76, '#c0262c'); });
      mesh(geo.plane(0.42, 0.21), toon(0xffffff, { map: R.price.tex, flat: 0.8 }), { parent: S.scene, pos: [0.52, 0.76, 0.34], rot: [0, -0.15, 0.06], cast: false });
      R.crowd = [ex(S, 61, { lod: 0 }), ex(S, 64, { lod: 0 }), ex(S, 67, { lod: 0 })];
      return R;
    },
    update(S, t, R) {
      move(S, t, [[0.25, 1.4, 4.3], [0.02, 0.98, 0]], [[0.12, 1.3, 3.85], [0.02, 0.98, 0]], 30, ease.out);
      const lift = tw(t, 0.05, 0.45, 0, 1, ease.outBack);
      R.dome.position.set(0, 0.63 + 1.9 * lift, 0.1); R.knob.position.set(0, 1.1 + 1.9 * lift, 0.1);
      const m = R.mk; m.reset(t).idle(t); m.p.x = -0.3; m.p.z = -0.55; m.p.yaw = 0.2; m.mood([[0, 'proud'], [H1.mug, 'grin']], t); m.p.handR = [-0.4, 0.3, 0.2]; m.p.handL = [0.34, 0.38 + 0.35 * bump(t, 0.05, 0.8), 0.42]; m.apply();
      R.crowd.forEach((h, i) => { h.reset(t).idle(t); h.p.x = [-1.55, 1.4, 2.05][i]; h.p.z = [0.1, -0.05, 0.4][i]; h.p.yaw = [0.75, -0.7, -0.85][i]; h.p.lean = 0.14 * tw(t, 0.2, 0.6, 0, 1); h.mood([[0, 'surprise'], [0.3 + 0.1 * i, i === 1 ? 'love' : 'wow']], t); h.lookAt([0, 0.8, 0.3], 0.7); if (i !== 2) h.gesture('cheeks', tw(t, 0.3, 0.55, 0, 1)); h.apply(); });
      oo(S, t, [[420, 300, 0.32], [1480, 330, 0.5], [1720, 560, 0.68]]);
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.05, 'clink', { pitch: 4 }], [0.3, 'crowd_gasp', { gain: -3 }], [0.5, 'sparkle', { gain: -8 }]],
    doc: { visual: 'At a craft stall the maker lifts a glass dome off a badly lopsided mug priced “$400”; shoppers lean in and coo “ooh”.', acting: 'The maker glows with pride; the crowd clutches its cheeks.',
      camera: 'Close on the counter, quick push-in.', env: 'Sunny market stall with bunting.', audio: 'Glass clink, a collective gasp, sparkle.', transition: 'Hard cut to an auction.' } },

  { id: '5.4d', start: T4d,
    build(S) {
      const R = cyc(S, 'night');
      mesh(geo.cyl(0.24, 0.3, 0.72, 24), toon(0xe8dcc0), { parent: S.scene, pos: [0, 0.36, 0] });
      mesh(geo.rbox(0.68, 0.16, 0.56, 0.08), toon(0xb02a5c, { rim: 0.8 }), { parent: S.scene, pos: [0, 0.8, 0] });
      R.cr = P.croissant({ parent: S.scene, burnt: false, pos: [0, 0.89, 0.04], rot: [0.6, 0, 0], scale: 2.3 });
      // scorched tips and one black patch: slightly burnt, still obviously a croissant
      for (const [x, y, z, rr] of [[-0.24, 0.99, 0.23, 0.06], [0.25, 0.99, 0.23, 0.065], [0.05, 1.07, 0.19, 0.05]]) mesh(geo.sphere(rr, 12, 8), toon(0x2e1a12), { parent: S.scene, pos: [x, y, z], scale: [1.2, 0.7, 1], cast: false });
      R.smoke = F.smoke({ parent: S.scene, pos: [0.05, 1.12, 0], size: 0.16, color: 0xd8d0e0, rise: 0.6 });
      glow(0xffd89a, 2.2, 0.3, { parent: S.scene, pos: [0, 1.0, -0.35] });
      R.au = hero(S, cast('waiter'));
      R.gavel = P.gavel({ parent: S.scene, block: false, scale: 1.3 });
      mesh(geo.rbox(0.62, 0.8, 0.45, 0.04), toon(0x84512f), { parent: S.scene, pos: [1.05, 0.4, -0.1] });
      R.bid = [ex(S, 81, { lod: 0 }), ex(S, 85, { lod: 0 }), ex(S, 88, { lod: 0 })];
      R.pads = R.bid.map((_, i) => { const g = group({ parent: S.scene }); mesh(geo.cyl(0.18, 0.18, 0.03, 24), toon(0xfbf7ef), { parent: g, rot: [PI / 2, 0, 0], pos: [0, 0.27, 0] }); mesh(geo.cyl(0.022, 0.022, 0.24, 10), toon(0x84512f), { parent: g, pos: [0, 0.05, 0] }); textSign(g, 0.24, 0.2, String([27, 8, 54][i]), { pos: [0, 0.27, 0.02], bg: '#fbf7ef' }); return g; });
      return R;
    },
    update(S, t, R) {
      move(S, t, [[-0.2, 2.1, 4.2], [0.05, 1.0, 0]], [[0, 1.95, 3.7], [0.05, 0.98, 0]], 31, ease.out);
      R.cr.update?.(t + 1); R.smoke.update(t + 1.5);
      const hit = H2.croi + 0.22;
      const a = R.au; a.reset(t).idle(t); a.p.x = 1.08; a.p.z = -0.6; a.p.yaw = -0.35; a.mood([[0, 'determined'], [H2.burnt, 'surprise'], [hit, 'grin']], t);
      const swing = tw(t, hit - 0.28, hit - 0.08, 0, 1) * (1 - tw(t, hit - 0.08, hit, 0, 1, ease.in));
      a.p.handR = [-0.2, 0.35 + 0.4 * swing, 0.5]; a.p.handL = [0.34, 0.2, 0.25]; a.apply();
      const hw = a.handWorld('R'); R.gavel.position.set(hw.x, hw.y + 0.03, hw.z + 0.08); R.gavel.rotation.set(0, 0, 0.3 + 0.9 * swing);
      R.bid.forEach((h, i) => {
        const x = [-1.35, -0.72, 1.75][i], z = [-0.45, 0.45, 0.35][i], u = tw(t, 0.12 + 0.2 * i, 0.34 + 0.2 * i, 0, 1, ease.outBack);
        h.reset(t).idle(t); h.p.x = x - (i === 1 ? 0.35 : 0); h.p.z = z; h.p.yaw = [0.5, 0.55, -0.6][i]; h.p.scale = 0.9; h.express(i === 2 ? 'determined' : 'wow'); h.p.handR = [-0.42, lerp(0.05, 0.72, u), 0.18]; h.p.bounce += 0.07 * bump(t, 0.2 + 0.2 * i, 0.3); h.apply();
        R.pads[i].position.copy(h.handWorld('R')).add(V3(0, 0.02, 0.06)); R.pads[i].rotation.z = 0.12 * wobble(t, 0.34 + 0.2 * i, 6, 5);
      });
      ui.stamp(S, t, { text: 'sold — $1,200', x: 960, y: 900, t0: hit - 0.1, color: '#ff5a50', size: 120 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.14, 'swish', { pan: -0.4 }], [0.34, 'swish', { pan: 0.0 }], [0.54, 'swish', { pan: 0.4 }], [H2.croi + 0.22, 'clunk'], [H2.croi + 0.26, 'stamp'], [H2.croi + 0.4, 'cash', { gain: -5 }]],
    doc: { visual: 'An auction: a smoking burnt croissant on a velvet cushion, numbered paddles shooting up, the gavel falls and a stamp reads “sold — $1,200”.', acting: 'Bidders gape and jostle; the auctioneer whacks the gavel and beams.',
      camera: 'Medium shot, push-in.', env: 'Night-blue auction room.', audio: 'Paddle swishes, gavel clunk, stamp, cha-ching.', transition: 'Hard cut to the band.' } },

  { id: '5.4e', start: T4e,
    build(S) {
      const R = cyc(S, { color: 'coral', shadowSize: 6 });
      R.band = [hero(S, cast('friend')), hero(S, cast('grandpa')), hero(S, cast('kidB', { scale: 0.85 }))];
      R.cello = P.cello({ parent: S.scene, pos: [-1.05, 0, 0.25], rot: [0, 0.3, -0.12], scale: 0.85 }); R.bow = P.bow({ parent: S.scene });
      R.drum = P.drum({ parent: S.scene, pos: [-0.3, 0, 0.55] });
      R.horn = group({ parent: S.scene }); mesh(geo.cyl(0.03, 0.03, 0.45, 12), toon(0xf2b526, { spec: 0.9 }), { parent: R.horn, rot: [PI / 2, 0, 0], pos: [0, 0, 0.2] }); mesh(geo.cyl(0.17, 0.035, 0.24, 20), toon(0xf2b526, { spec: 0.9, side: THREE.DoubleSide }), { parent: R.horn, rot: [PI / 2, 0, 0], pos: [0, 0, 0.53] });
      R.aud = [ex(S, 91, { lod: 0 }), ex(S, 95, { lod: 0 }), ex(S, 99, { lod: 0 })];
      R.notes = [-1.55, -0.45].map((x, i) => F.musicNotes({ parent: S.scene, pos: [x, 1.5, 0], sour: true, size: 0.3, n: 6, seed: i }));
      return R;
    },
    update(S, t, R) {
      move(S, t, [[-0.3, 1.55, 6.0], [0, 1.15, 0]], [[0.2, 1.45, 5.5], [0, 1.15, 0]], 31, ease.out);
      const [c, g, k] = R.band;
      c.reset(t).idle(t); c.p.x = -1.3; c.p.z = -0.05; c.p.yaw = 0.55; c.express('determined'); c.p.handL = [0.18, 0.45, 0.33]; c.p.handR = [-0.25 + 0.24 * Math.sin(t * 8), 0.22, 0.42]; c.apply();
      const h = c.handWorld('R'); (R.bow.root ?? R.bow).position.copy(h);
      g.reset(t).idle(t); g.p.x = -2.35; g.p.z = 0.15; g.p.yaw = 0.7; g.express('pleased'); g.p.handL = [0.08, 0.34, 0.4]; g.p.handR = [-0.08, 0.34, 0.3]; g.p.open = 0.3; g.p.squash = 1 + 0.06 * Math.sin(t * 7); g.apply();
      const gh = g.headWorld(0.12, -0.14, 0.4); R.horn.position.copy(gh); R.horn.rotation.set(-0.3 - 0.15 * Math.sin(t * 7), 1.35, 0, 'YXZ');
      k.reset(t).idle(t); k.p.x = -0.35; k.p.z = -0.05; k.p.yaw = 0.3; k.express('grin'); k.p.handL = [0.22, 0.2 + 0.2 * Math.abs(Math.sin(t * 9)), 0.4]; k.p.handR = [-0.22, 0.2 + 0.2 * Math.abs(Math.cos(t * 7.3)), 0.4]; k.apply();
      R.aud.forEach((a, i) => { a.reset(t).idle(t, 0.5); a.p.x = [0.95, 1.7, 2.4][i]; a.p.z = [0.35, -0.1, 0.45][i]; a.p.yaw = -0.45; const cry = t > H3.out - 0.5 + 0.12 * i; a.express(t > 0.25 + 0.15 * i ? (i === 1 ? 'sob' : 'cry') : 'wow'); a.p.tears = cry || i === 1 ? 1 : 0.6; a.gesture(i === 1 ? 'cheeks' : 'plead'); a.p.rollZ = 0.06 * Math.sin(t * 3 + i); a.apply(); });
      R.notes.forEach((n, i) => n.update(t + 0.7 + i * 0.3));
      card2d(S, (cx) => { const s = pop(t, H3.band - 0.1, 0.35); cx.translate(960, 130); cx.rotate(-0.02); cx.scale(s, s); cx.fillStyle = '#fff6e6'; cx.beginPath(); cx.roundRect(-520, -66, 1040, 132, 18); cx.fill(); cx.lineWidth = 9; cx.strokeStyle = '#1c1838'; cx.stroke(); txt(cx, 'the wrong notes — live', 0, 4, 76, '#8a1f48'); });
    },
    sfx: [[0, 'band_sour'], [0.5, 'sour_note', { pan: -0.4 }], [H3.out, 'band_sour', { pitch: -2 }], [1.6, 'sour_note', { pitch: 4, pan: -0.4 }], [1.7, 'applause', { dur: 0.6, gain: -14, pan: 0.4 }]],
    doc: { visual: 'A three-piece band (cello, horn, drum) honks out wobbly sickly notes under a banner “the wrong notes — live”; the audience weeps with joy.', acting: 'The players are gravely committed; the listeners sob, hands clasped.',
      camera: 'Wide, slow push-in.', env: 'Coral studio gig.', audio: 'Sour chords and a badly bowed cello.', transition: 'Hard cut back to the stall.' } },

  { id: '5.4f', start: T4f,
    build(S) {
      const R = makerStall(S, 'now with flaws');
      R.good = P.mug({ parent: S.scene, color: 0x3d9df0, steam: false, scale: 1.6 });
      R.bad = wonky(S.scene, { scale: 1.6, pos: [0.05, 0.625, 0.14] });
      return R;
    },
    update(S, t, R) {
      move(S, t, [[0.3, 1.4, 4.3], [0.2, 1.02, 0]], [[0.25, 1.3, 3.75], [0.2, 1.0, 0]], 30, ease.out);
      const dent = H4.mist - 0.05, done = t >= dent;
      R.good.root.visible = !done; R.good.root.position.set(0.05, 0.755, 0.14);
      const bad = R.bad.root ?? R.bad; bad.visible = done; bad.scale.set(1.6 * (1 + 0.3 * wobble(t, dent, 7, 6)), 1.6 * (1 - 0.3 * wobble(t, dent, 7, 6)), 1.6);
      const m = R.mk; m.reset(t).idle(t); m.p.x = -0.42; m.p.z = -0.45; m.p.yaw = 0.35;
      m.mood([[0, 'thinking'], [H4.extra, 'sly'], [dent - 0.15, 'determined'], [dent + 0.25, 'grin'], [dent + 0.8, 'smug']], t);
      const press = tw(t, H4.extra, dent, 0, 1, ease.in) * (1 - tw(t, dent + 0.15, dent + 0.45, 0, 1));
      m.p.handWorldL = [lerp(0.5, 0.16, press), lerp(1.12, 0.9, press), lerp(0.1, 0.16, press)]; m.p.gripL = 'thumb'; m.p.handR = [-0.36, 0.2, 0.3]; if (t < dent + 0.4) m.lookAt([0.05, 0.75, 0.3], 0.8); m.p.lean = 0.1 * press; m.apply();
      F.puff({ parent: S.scene, pos: [0.15, 0.85, 0.3], r: 0.22, color: 0xfff0d0 }).update(t - dent);
      // receipt
      const k = pop(t, 0.12, 0.3);
      card2d(S, (c) => {
        const price = Math.round(lerp(40, 400, tw(t, dent, dent + 0.45, 0, 1, ease.out)));
        c.translate(1500, 420); c.scale(k, k); c.rotate(0.035);
        c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(-300, -270); c.lineTo(300, -270); c.lineTo(300, 250); for (let x = 300; x > -300; x -= 50) { c.lineTo(x - 25, 282); c.lineTo(x - 50, 250); } c.closePath(); c.fill(); c.lineWidth = 8; c.strokeStyle = '#1c1838'; c.stroke();
        txt(c, 'receipt', 0, -205, 56, '#7a7590');
        const row = (name, v, y, col) => { txt(c, name, -120, y, 60, col); txt(c, v, 175, y, 60, col); };
        row('mug', '$40', -100, '#2a2440'); if (t > dent) row('mistakes', '+$360', -10, '#c0262c');
        c.fillStyle = '#2a2440'; c.fillRect(-250, 55, 500, 7);
        const bm = 1 + 0.2 * bump(t, dent + 0.4, 0.3); c.translate(0, 160); c.scale(bm, bm); txt(c, `$${price}`, 0, 0, 140, t > dent ? '#c0262c' : '#2a2440');
      });
      S.ov.label({ text: 'premium flaws', x: 800, y: 190, size: 100, t, t0: dent + 0.45, arrowTo: [930, 650], arrowFrom: [10, 70], bend: -0.2 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.12, 'paper'], [H4.mist - 0.05, 'squeak', { gain: 2 }], [H4.mist - 0.02, 'clunk', { gain: -8, pitch: 7 }], [H4.mist, 'blip', { n: 6, pitch: 5 }], [H4.mist + 0.45, 'cash'], [H4.mist + 0.4, 'pop', { pan: -0.3 }]],
    doc: { visual: 'The maker thumbs a dent into a perfectly good mug; on the receipt “mistakes +$360” appears and the total rockets from $40 to $400. Label: “premium flaws”.', acting: 'Thoughtful → sly → one firm thumb-squish → very smug.',
      camera: 'Close on the counter, push-in.', env: 'The craft stall, sign now “now with flaws”.', audio: 'Paper, a squeaky dent, counter blips, cha-ching.', transition: 'Hard cut to the forest.' } },
];

// ═════════ 5.5 ═════════
const W5 = { unpl: at('5.5', 'Unpluggers') - T5a, move: at('5.5', 'move') - T5a, woods: at('5.5', 'woods') - T5a };
const X5 = { simple: at('5.5', 'simple') - T5b, auth: at('5.5', 'authentic') - T5b, far: at('5.5', 'far') - T5b, tech: at('5.5', 'technology') - T5b };
const Y5 = { ask: at('5.5', 'ask') - T5c, ai: at('5.5', 'AI') - T5c, deliv: at('5.5', 'deliver') - T5c, wood: at('5.5', 'firewood') - T5c };

const s55 = [
  { id: '5.5a', start: T5a,
    build(S) {
      const R = N.forest(S, { sign: false, bin: 'no tech\nbeyond\nthis point' });
      const bin = R.bin.root ?? R.bin; bin.position.set(-0.55, 0, 0.1); bin.scale.setScalar(1.35);
      N.woodSign({ parent: S.scene, text: 'unplugged zone', w: 1.7, h: 0.48, y: 1.5, pos: [-1.55, 0, -0.9], rot: [0, 0.2, 0] });
      R.u = hero(S, cast('unplugger'));
      const bp = P.backpack({ scale: 1.25 }); R.u.attach(bp.root ?? bp, 'back', { pos: [0, -0.3, -0.16], rot: [0, PI, 0] });
      R.phone = P.phone({ parent: S.scene, scale: 1.1, draw: (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); ui.drawIcon(c, 'face', w / 2, h / 2, w * 0.7, MINT); } });
      return R;
    },
    update(S, t, R) {
      R.update(t);
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([0.5 - 0.4 * k, 1.75 - 0.15 * k, 6.3 - 1.5 * k], [-0.25 - 0.1 * k, 0.95, -0.3], 33);
      const drop = W5.move + 0.15;
      const u = R.u; u.reset(t).idle(t); u.walkBetween(t, -0.3, W5.move - 0.35, [3.1, 0.35], [0.3, 0.2], { cycles: 4 });
      if (t > W5.move - 0.35) u.p.yaw = lerp(-1.62, -0.15, tw(t, W5.move - 0.35, W5.move - 0.1, 0, 1));
      u.mood([[0, 'determined'], [W5.move - 0.3, 'hopeful'], [drop + 0.15, 'relieved'], [drop + 0.5, 'proud']], t);
      const reach = tw(t, W5.move - 0.3, drop, 0, 1, ease.inOut), back = tw(t, drop + 0.15, drop + 0.45, 0, 1, ease.inOut);
      const rest = u.p.handR.slice();
      if (t < drop) { u.p.handR = [-0.2 - 0.45 * reach, 0.3 + 0.2 * Math.sin(PI * reach), 0.34 - 0.1 * reach]; }
      else u.p.handR = [lerp(-0.65, rest[0], back), lerp(0.3, rest[1], back), lerp(0.24, rest[2], back)];
      if (t > W5.move - 0.3 && t < drop + 0.2) u.lookAt([-0.55, 0.7, 0.9], 0.55);
      u.apply();
      const hw = u.handWorld('R'), fall = tw(t, drop, drop + 0.28, 0, 1, ease.in), ph = R.phone.root;
      ph.position.set(lerp(hw.x, -0.55, fall), lerp(hw.y + 0.12, 0.55, fall), lerp(hw.z + 0.08, 0.12, fall)); ph.rotation.set(0, 0.2, fall * 2.6); ph.visible = fall < 0.99;
      F.puff({ parent: S.scene, pos: [-0.55, 0.82, 0.15], r: 0.25, color: 0xdccfb0 }).update(t - drop - 0.28);
      ui.tag(S, t, { text: 'group three: the unpluggers', x: 960, y: 115, size: 54, t0: W5.unpl - 0.1, t1: W5.move + 0.3 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0, 'birds', { dur: 4, gain: -6 }], [0.15, 'footstep', { n: 7, pan: 0.4 }], [W5.move + 0.15, 'slide', { gain: -8 }], [W5.move + 0.43, 'thud', { gain: -4, pan: -0.2 }], [W5.move + 0.5, 'clink', { gain: -6, pan: -0.2 }]],
    doc: { visual: 'A bearded man in beanie and flannel marches into a forest clearing with a backpack and drops his glowing phone into a bin marked “no tech beyond this point”, beside a wooden sign “unplugged zone”.', acting: 'Purposeful stride → a solemn look at the phone → relief and pride.',
      camera: 'Wide, slow push-in toward the bin.', env: 'Sunny pine forest with a log cabin.', audio: 'Birdsong, footsteps, a falling whistle and a thud.', transition: 'Hard cut to cabin life.' } },

  { id: '5.5b', start: T5b,
    build(S) {
      const R = N.forest(S, { sign: false, bin: false });
      R.u = hero(S, cast('unplugger'));
      R.spoon = group({ parent: S.scene }); mesh(geo.cyl(0.028, 0.022, 0.3, 10), toon(0xe0b074), { parent: R.spoon }); mesh(geo.sphere(0.07, 14, 10), toon(0xe0b074), { parent: R.spoon, pos: [0, 0.2, 0], scale: [1, 1.3, 0.5] });
      R.knife = group({ parent: S.scene }); mesh(geo.box(0.035, 0.18, 0.012), toon(0xd8dde8, { spec: 0.9 }), { parent: R.knife, pos: [0, 0.09, 0] }); mesh(geo.cyl(0.024, 0.024, 0.11, 8), toon(0x5a3a28), { parent: R.knife, pos: [0, -0.04, 0] });
      R.chips = F.confetti({ parent: S.scene, pos: [0, 0.85, 0.6], n: 26, area: 0.15, up: 1.0, fall: 1.2, colors: [0xe0b074, 0xf2d2a0] });
      // the tree that gets hugged
      R.tree = group({ parent: S.scene, pos: [1.35, 0, 0.3] });
      mesh(geo.cyl(0.24, 0.31, 2.6, 18), toon(0x9a6c44), { parent: R.tree, pos: [0, 1.3, 0] });
      for (const [x, y, z, r] of [[0, 3.0, -0.1, 0.8], [-0.55, 2.7, -0.2, 0.5], [0.6, 2.75, -0.15, 0.52]]) mesh(geo.sphere(r, 18, 14), toon(0x4f9f50), { parent: R.tree, pos: [x, y, z] });
      R.hearts = F.hearts({ parent: S.scene, pos: [0.85, 1.6, 0.6], n: 6, size: 0.17 });
      return R;
    },
    update(S, t, R) {
      R.update(t);
      const hug = t >= X5.far - 0.15, u = R.u; u.reset(t).idle(t);
      R.tree.visible = hug; R.spoon.visible = R.knife.visible = !hug; R.chips.root.visible = !hug; R.hearts.root.visible = hug;
      if (!hug) {
        const k = tw(t, 0, X5.far, 0, 1, ease.out), breath = tw(t, X5.auth + 0.2, X5.auth + 0.9, 0, 1, ease.inOut) * (1 - tw(t, X5.far - 0.55, X5.far - 0.2, 0, 1));
        S.stage.cam([0.25 - 0.15 * k, 1.4, 4.4 - 0.6 * k], [-0.1, 1.0, 0], 31);
        u.p.x = -0.1; u.p.z = 0.2; u.p.yaw = 0.2;
        const cut = Math.max(0, Math.sin(t * 9));
        u.mood([[0, 'determined'], [X5.simple, 'pleased'], [X5.auth + 0.25, 'relieved']], t);
        u.p.handL = [0.16, 0.3, 0.42]; u.p.handR = [-0.14 + 0.1 * cut * (1 - breath), 0.3 + 0.07 * cut * (1 - breath), 0.45];
        u.p.squash = 1 + 0.1 * breath; u.p.headPitch -= 0.3 * breath; if (breath > 0.4) u.p.blink = 1; else { u.p.lookY = -0.4; u.p.headPitch += 0.12; }
        u.apply();
        const a = u.handWorld('L'), b = u.handWorld('R');
        R.spoon.position.copy(a).add(V3(0, 0.07, 0.07)); R.spoon.rotation.set(0.1, 0, -0.75); R.knife.position.copy(b).add(V3(0, 0.04, 0.09)); R.knife.rotation.set(0, 0, 0.9);
        R.chips.update((t % 0.7));
      } else {
        const t0 = X5.far - 0.15, k = tw(t, t0, S.dur, 0, 1, ease.out), squeeze = bump(t, X5.tech, 0.6);
        S.stage.cam([0.7 + 0.15 * k, 1.35, 4.3 - 0.45 * k], [1.0, 1.12, 0.2], 31);
        u.p.x = 0.9; u.p.z = 0.52; u.p.yaw = 0.5; u.p.rollZ = -0.12 - 0.04 * squeeze; u.p.headRoll = -0.22 - 0.06 * squeeze; u.p.headYaw = -0.35;
        u.mood([[t0, 'pleased'], [X5.tech, 'love']], t);
        u.p.handWorldL = [1.62, 0.95, 0.52]; u.p.handWorldR = [1.14, 0.7, 0.8]; u.p.squash = 1 - 0.05 * squeeze; u.apply();
        R.hearts.update(t - t0);
        const p = proj(S, u.headWorld(0, 0.3, 0));
        S.ov.label({ text: 'authentic', x: 500, y: 250, size: 108, t, t0: t0 + 0.2, arrowTo: [p[0] - 130, p[1] + 20], arrowFrom: [60, 60], bend: -0.25 });
      }
    },
    sfx: [[0, 'birds', { dur: 4.9, gain: -5 }], [0.2, 'scrape', { gain: -9 }], [0.9, 'scrape', { gain: -9, pitch: 3 }], [X5.auth + 0.25, 'wind', { dur: 1.2, gain: -12 }], [X5.far - 0.15, 'swish'], [X5.far + 0.05, 'pop'], [X5.tech, 'creak', { gain: -6 }]],
    doc: { visual: 'Cabin idyll: he whittles a spoon with flying shavings, draws an enormous breath, then hugs a tree while little hearts rise. Label: “authentic”.', acting: 'Concentration → serene eyes-closed inhale → blissful cheek-on-bark squeeze.',
      camera: 'Medium on the whittling, cut to the tree hug with a slow push.', env: 'Forest clearing, cabin and light shafts.', audio: 'Birdsong, whittling scrapes, a deep breath of wind, a happy creak.', transition: 'Hard cut to a shifty close shot.' } },

  { id: '5.5c', start: T5c, end: END_T,
    build(S) {
      const R = N.forest(S, { sign: false, bin: false });
      R.u = hero(S, cast('unplugger'));
      R.v = hero(S, cast('unplugger', { skin: 0xf39db4, muzzle: 0xffcbd8, hair: 0x2a1c30, hatColor: 0xe8423a, top: 0x8a3450, beard: null, lashes: true, scale: 0.98, seed: 9 }));
      R.phone = P.phone({ parent: S.scene, scale: 1.1 });
      R.drone = new Drone({ parent: S.scene, scale: 1.35 });
      const fw = P.firewood({ bow: true }); R.drone.attach(fw, 'cargo');
      R.wood = P.firewood({ bow: true, parent: S.scene });
      R.shaft = mesh(geo.cyl(0.25, 0.75, 4.5, 24), toon(0xfff1b0, { transparent: true, opacity: 0.12, flat: 1, rim: 0 }), { parent: S.scene, pos: [0.85, 2.2, 0], cast: false });
      return R;
    },
    update(S, t, R) {
      R.update(t);
      const wide = tw(t, Y5.ai - 0.15, Y5.ai + 0.45, 0, 1, ease.inOut), pan = tw(t, Y5.wood + 0.45, Y5.wood + 0.95, 0, 1, ease.inOut);
      S.stage.cam([lerp(0.05, 0.35, wide) - 0.15 * pan, lerp(1.4, 1.55, wide), lerp(3.3, 5.0, wide) - 0.1 * t / S.dur], [lerp(0.0, 0.25, wide) - 0.2 * pan, lerp(1.08, 1.12, wide), 0], 31);
      const arrive = tw(t, Y5.ai, Y5.wood, 0, 1, ease.out), hide = tw(t, Y5.wood + 0.65, Y5.wood + 0.95, 0, 1, ease.inOut);
      const u = R.u; u.reset(t).idle(t); u.p.x = -0.05; u.p.z = 0.25; u.p.yaw = 0.15;
      u.mood([[0, 'suspicious'], [Y5.ask, 'sly'], [Y5.ai + 0.5, 'happy'], [Y5.wood + 0.55, 'shock'], [Y5.wood + 0.9, 'sheepish']], t);
      const out = tw(t, Y5.ask - 0.3, Y5.ask, 0, 1, ease.outBack);
      // glance left, right; then the phone comes out of the beard
      u.p.lookX = t < Y5.ask - 0.1 ? kf(t, [[0, 0], [0.08, -1], [0.22, 1], [0.34, 0]]) : 0; u.p.headYaw = 0.3 * u.p.lookX;
      if (t < Y5.ai + 0.5) { u.p.handR = [lerp(-0.05, -0.24, out), lerp(0.42, 0.2, out), lerp(0.22, 0.48, out)]; u.p.handL = [lerp(0.33, 0.02, out), lerp(0.02, 0.15 + 0.06 * Math.abs(Math.sin(t * 14)) * (t > Y5.ask && t < Y5.ai + 0.2 ? 1 : 0), out), lerp(0.05, 0.5, out)]; u.p.gripL = 'point'; if (out > 0.5) { u.p.lookY = -0.55; u.p.headPitch += 0.14; } }
      else if (hide <= 0) { const sign = Math.sin(t * 24) * 0.04 * (t < Y5.wood + 0.5 ? 1 : 0); u.p.handR = [-0.26, 0.2, 0.42]; u.p.handL = [0.45 + sign, 0.45 + sign, 0.34]; u.p.gripL = 'point'; u.lookAt([0.9, 1.3, 0.2], 0.8); }
      else { u.p.handL = [lerp(0.45, 0.12, hide), lerp(0.45, 0.1, hide), lerp(0.34, -0.3, hide)]; u.p.handR = [lerp(-0.22, -0.12, hide), lerp(0.3, 0.1, hide), lerp(0.38, -0.3, hide)]; u.p.yaw = 0.15 - 0.55 * hide; u.p.headYaw = -0.15 * hide; u.p.lookX = -0.6 * hide; u.p.sweat = 1; }
      u.apply();
      const hw = u.handWorld('R'), beard = u.headWorld(0, -0.3, 0.38), ph = R.phone.root;
      ph.position.set(lerp(beard.x, hw.x, out), lerp(beard.y, hw.y + 0.12, out), lerp(beard.z - 0.1, hw.z + 0.06, out)); ph.rotation.set(-0.2, PI + 0.2, 0); ph.visible = t > Y5.ask - 0.3 && t < Y5.wood + 0.6;
      R.phone.redraw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); ui.drawIcon(c, 'face', w / 2, h / 2, w * 0.7, MINT); });
      // the delivery, then hidden behind his back
      const d = R.drone; d.reset(t);
      d.p.x = lerp(lerp(1.9, 0.85, arrive), 0.36, hide); d.p.y = lerp(lerp(4.6, 1.5, arrive), 0.93, hide) + 0.03 * Math.sin(t * 9); d.p.z = lerp(lerp(-0.4, 0.3, arrive), -0.42, hide); d.p.tilt = 0.2 * (1 - arrive) - 0.3 * bump(t, Y5.wood + 0.65, 0.3); d.apply();
      R.wood.visible = false;
      R.shaft.visible = t > Y5.ai - 0.1; R.shaft.material.uniforms.uOpacity.value = 0.14 * tw(t, Y5.ai - 0.1, Y5.ai + 0.3, 0, 1) * (1 - hide);
      const v = R.v; v.reset(t).idle(t); v.walkBetween(t, Y5.wood + 0.35, Y5.wood + 1.65, [-3.0, 0.1], [-1.25, 0.1], { cycles: 2.5 }); v.root.visible = t > Y5.wood + 0.35; v.express(t > Y5.wood + 1.35 ? 'suspicious' : 'happy'); if (t > Y5.wood + 1.2) v.lookAt([0, 1.1, 0.3], 0.9); v.apply();
      ui.bubble(S, t, { text: 'enjoy your authenticity!', kind: 'ai', at: d.headWorld?.(0, 0.2, 0) ?? [d.p.x, d.p.y + 0.2, d.p.z], t0: Y5.wood - 0.05, t1: Y5.wood + 0.8, side: 'up', size: 54, maxWidth: 660 });
      S.ov.label({ text: '2-minute delivery', x: 1360, y: 960, size: 86, t, t0: Y5.wood - 0.1, t1: Y5.wood + 1.3, arrowTo: [1140, 800], arrowFrom: [-10, -70], bend: -0.3 });
    },
    sfx: [[0.05, 'music_stop', { dur: 1.0 }], [Y5.ask - 0.3, 'rustle'], [Y5.ask, 'tap'], [Y5.ask + 0.18, 'tap', { pitch: 3 }], [Y5.ask + 0.36, 'button', { gain: -6 }], [Y5.ai, 'drone', { dur: 2.2, gain: -5, pan: 0.3 }], [Y5.wood, 'chime', { pan: 0.3 }], [Y5.wood + 0.2, 'scribble', { pan: 0.2 }], [Y5.wood + 0.65, 'swish'], [Y5.wood + 0.95, 'squeak', { gain: -5 }]],
    doc: { visual: 'He checks left and right, pulls a phone out of his beard and taps. A drone drops through a shaft of light with a bow-tied bundle of firewood; he signs; a bubble chirps “enjoy your authenticity!”. When another unplugger strolls up, he whisks the drone behind his back. Label: “2-minute delivery”.', acting: 'Furtive glances → sly tapping → delight → panic → sweaty innocent grin.',
      camera: 'Tight on the beard, pulling wider as the drone descends.', env: 'The same forest clearing.', audio: 'Music drops out for the taps, drone buzz, delivery chime, swish as he hides it.', transition: 'Holds on his guilty face into the next beat.' } },
];

export const shots = [...s51, ...s52, ...s53, ...s54, ...s55];
export const END = END_T;
