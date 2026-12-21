// SECTION 5 (second half) · beats 5.6 – 5.9 · status, sugar, identity, the roommate
import { mesh, geo, toon, group, canvasTex, glow, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, V3 } from '../engine/core.js';
import { drawAIFace, FONT } from '../engine/overlay.js';
import { at, bs, section } from '../engine/timeline.js';
import { cast, extra } from '../engine/cast.js';
import { Bot, Drone } from '../engine/bot.js';
import { Dog } from '../engine/animals.js';
import { cyc, stagePodium } from '../engine/stages.js';
import * as rooms from '../engine/rooms.js';
import * as city from '../engine/city.js';
import * as N from '../engine/nature.js';
import * as P from '../engine/props.js';
import * as F from '../engine/fx.js';
import * as ui from '../engine/ui.js';

const PI = Math.PI, MINT = '#63f5e1';
const START = bs('5.6') - 0.3, END_T = section(6).sting.start;

// ───────── shot starts ─────────
const T6a = START, T6b = at('5.6', 'Being') - 0.12, T6c = at('5.6', 'Now') - 0.12, T6d = at('5.6', 'People') - 0.12,
  T6e = at('5.6', 'They learn') - 0.12, T6f = at('5.6', 'They play') - 0.08, T6g = at('5.6', 'Turns') - 0.15;
const T7a = bs('5.7') - 0.15, T7b = at('5.7', 'The AI') - 0.15, T7c = at('5.7', 'Which') - 0.15, T7d = at('5.7', 'Twenty') - 0.12, T7e = at('5.7', 'No questions') - 0.12;
const T8a = at('5.8', 'jokes') - 0.1, T8b = at('5.8', 'For') - 0.2, T8c = at('5.8', 'Baker') - 0.2, T8d = at('5.8', 'So who') - 0.2,
  T8e = at('5.8', 'Some') - 0.15, T8f = at('5.8', 'Others') - 0.2;
const T9a = at('5.9', 'of') - 0.05, T9b = at('5.9', "You've") - 0.15, T9c = at('5.9', 'Maybe') - 0.24, T9d = at('5.9', "That's") - 0.12,
  T9e = at('5.9', 'living') - 0.1, T9f = at('5.9', 'And it') - 0.1;

// ───────── small helpers ─────────
function face(parent, w, h, o = {}) {
  const g = group({ parent, pos: o.pos, rot: o.rot });
  const tex = canvasTex(256, Math.round(256 * h / w), (c, cw, ch) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, cw, ch); drawAIFace(c, cw / 2, ch / 2, Math.min(cw, ch) * 0.82, { color: MINT }); });
  mesh(geo.rbox(w + 0.03, h + 0.03, 0.04, 0.02), toon(0x2a2d45), { parent: g });
  mesh(geo.plane(w, h), toon(0xffffff, { map: tex.tex, flat: 1, rim: 0 }), { parent: g, pos: [0, 0, 0.022], cast: false });
  return g;
}
const textPlane = (parent, w, h, draw, o = {}) => {
  const tex = canvasTex(512, Math.round(512 * h / w), draw, { dynamic: !!o.dynamic });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: tex.tex, flat: o.flat ?? 0.7, rim: 0, transparent: !!o.transparent }), { parent, pos: o.pos, rot: o.rot, cast: false });
  m.tx = tex; return m;
};
const words = (c, s, x, y, size, col = '#2a2d45', w = 900) => { c.fillStyle = col; c.font = `${w} ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const add = (S, h) => { S.scene.add(h.root); return h; };
const head = (h, x = 0, y = 0.45) => h.headWorld(x, y, 0);
const lookAtCam = (S) => S.stage.camera.position.toArray();

// ═════════ 5.6 — status flips ═════════
const A = { flip: at('5.6', 'flips') - T6a, down: at('5.6', 'down') - T6a };
const B = { busy: at('5.6', 'busy') - T6b, show: at('5.6', 'showed') - T6b };
const C = { doing: at('5.6', 'doing') - T6c, hard: at('5.6', 'hard') - T6c, purpose: at('5.6', 'purpose') - T6c };
const D = { mara: at('5.6', 'marathons') - T6d, nobody: at('5.6', 'nobody') - T6d, asked: at('5.6', 'asked') - T6d };
const E = { cello: at('5.6', 'cello') - T6e, badly: at('5.6', 'Badly') - T6e };
const Fc = { chess: at('5.6', 'chess') - T6f, fact: at('5.6', 'real') - T6f, comp: at('5.6', 'computers') - T6f, since: at('5.6', 'since') - T6f, year: at('5.6', 'nineteen') - T6f };
const G = { never: at('5.6', 'never') - T6g, best: at('5.6', 'best', 2) - T6g, we: at('5.6', 'We played') - T6g, ours: at('5.6', 'ours') - T6g };

function runner(S, h, num) {
  add(S, h);
  const g = group({});
  textPlane(g, 0.3, 0.2, (c, w, hh) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, hh); c.strokeStyle = '#e8453c'; c.lineWidth = 26; c.strokeRect(0, 0, w, hh); words(c, num, w / 2, hh / 2 + 8, hh * 0.62); });
  h.attach(g, 'body', { pos: [0, 0.14, 0.34] });
  return h;
}
function computer(parent, pos) {
  const g = group({ parent, pos }), beige = toon(0xd9ccab), dark = toon(0x9a8f78);
  mesh(geo.rbox(0.62, 0.62, 0.55, 0.05), toon(0x8a7bb8), { parent: g, pos: [0, 0.31, 0] });
  mesh(geo.rbox(0.74, 0.08, 0.66, 0.03), toon(0xffd166), { parent: g, pos: [0, 0.65, 0] });
  mesh(geo.rbox(0.62, 0.15, 0.46, 0.03), beige, { parent: g, pos: [0, 0.77, -0.02] });
  mesh(geo.rbox(0.64, 0.52, 0.42, 0.06), beige, { parent: g, pos: [0, 1.11, -0.04] });
  textPlane(g, 0.48, 0.34, (c, w, h) => { c.fillStyle = '#10261c'; c.fillRect(0, 0, w, h); words(c, '1. e4 _', w / 2, h / 2, h * 0.24, '#7dffa0', 700); }, { pos: [0, 1.13, 0.172], flat: 1 });
  mesh(geo.rbox(0.5, 0.04, 0.2, 0.012), dark, { parent: g, pos: [0, 0.71, 0.3] });
  // champion's sash
  const s = group({ parent: g, pos: [0, 0.8, 0.345], rot: [0, 0, 0.16] });
  textPlane(s, 0.94, 0.23, (c, w, h) => { c.fillStyle = '#e8453c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd166'; c.fillRect(0, 0, w, 9); c.fillRect(0, h - 9, w, 9); words(c, 'champion since 1997', w / 2, h / 2 + 3, h * 0.37, '#fff'); }, { flat: 0.6 });
  return g;
}
function chessSet(S, time) {
  const R = { set: N.park(S, { time, bench: false }) };
  R.grandpa = add(S, cast('grandpa')); R.mango = add(S, cast('mango'));
  R.pc = computer(S.scene, [0.3, 0, -0.55]);
  R.queen = P.chessPiece('q', 'white', { parent: S.scene, scale: 1.6 });
  return R;
}
const players = (S, t, R) => {
  const a = R.set.anchors;
  R.set.update(t);
  R.grandpa.reset(t).idle(t); N.sitAt(R.grandpa, a.chessB, { yaw: 0.85 });
  R.mango.reset(t).idle(t); N.sitAt(R.mango, a.chessA, { yaw: -0.85 });
};

const s56 = [
  { id: '5.6a', start: T6a,
    build(S) {
      const R = { set: cyc(S, 'sun'), pod: stagePodium({ parent: S.scene }), boss: add(S, cast('boss')) };
      R.cup = P.trophy({ parent: S.scene, scale: 1.3 });
      R.cups = [-1.7, -1.25, 1.3, 1.8].map((x, i) => P.trophy({ parent: S.scene, pos: [x, 0, 0.1 - 0.2 * (i % 2)], scale: 1.2 + 0.3 * (i % 2) }));
      return R;
    },
    update(S, t, R) {
      const flip = tw(t, A.flip - 0.1, A.flip + 0.5, 0, 1, ease.inOut), push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0, 1.25, 6.4 - 0.6 * push], [0, 1.15, 0], 30, PI * flip);
      const h = R.boss, top = R.pod.tops.first, fall = Math.max(0, t - A.down), u = fall * fall;
      h.reset(t).idle(t); h.p.x = top[0] + 0.5 * u; h.p.y = top[1] + 2.6 * u; h.p.z = 0.1 + 0.4 * fall; h.p.rollZ = -0.9 * u - 0.12 * bump(t, A.down - 0.3, 0.6);
      h.mood([[0, 'proud'], [A.flip + 0.05, 'surprise'], [A.flip + 0.55, 'shock']], t);
      h.pose([[0, 'hips'], [A.flip + 0.1, 'balance'], [A.down, 'up']], t, 0.18);
      h.apply();
      const hw = h.handWorld('L');
      if (fall <= 0 && t < A.flip + 0.1) { R.cup.visible = true; R.cup.position.set(hw.x, hw.y - 0.05, hw.z + 0.08); }
      else { const v = Math.max(0, t - A.flip - 0.3); R.cup.position.set(0.55 + 0.3 * v, 1.3 + 3 * v * v, 0.4); R.cup.rotation.z = 4 * v; }
      R.cups.forEach((c, i) => { const v = Math.max(0, t - A.flip - 0.35 - 0.13 * i); c.position.y = 2.8 * v * v; c.rotation.z = (i % 2 ? 3 : -3) * v; });
      S.ov.label({ text: 'on top', x: 520, y: 330, size: 92, t, t0: 0.1, t1: A.flip - 0.05, arrowTo: S.stage.project(head(h, -0.35, 0.1)), arrowFrom: [150, 30] });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.15, 'pop'], [A.flip - 0.08, 'swish', { gain: 2 }], [A.down, 'slide'], [A.down + 0.15, 'clink', { pan: -0.3 }]],
    doc: { visual: 'A winners’ podium piled with trophies, the boss proudly on first place. The whole frame rolls upside down and he and the trophies drop off it.', acting: 'Smug hands-on-hips → surprise → flailing shock as he slips away.', camera: 'Frontal medium-wide that rolls a full 180 degrees on “flips”.', env: 'Sunny yellow studio.', audio: 'Swish on the roll, slide whistle as he drops.', transition: 'Cut to the “before” office on “Being”.' } },

  { id: '5.6b', start: T6b,
    build(S) {
      const rm = rooms.room(S, { w: 11, wallZ: -1.4, wall: 0x8c9ad0, wall2: 0x7b89c0, floor: 'carpet', look: { lightCol: 0xfff4e4, shadeCol: 0xa8a4d8 }, light: { focus: [0, 0.8, 0], size: 4 } });
      textPlane(S.scene, 4.4, 2.3, (c, w, h) => {
        c.fillStyle = '#fdfaf3'; c.fillRect(0, 0, w, h);
        const cols = ['#ff7b6b', '#ffd166', '#18b7a6', '#9b5de5', '#4aa8ff', '#ff9ec0'];
        for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { c.fillStyle = cols[Math.floor(hash(i * 7 + j) * 6)]; const y = 34 + j * 33 + hash(i + j * 11) * 6; c.fillRect(i * w / 9 + 4, y, w / 9 - 8, 26 + hash(i * 3 + j * 5) * 12); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(i * w / 9 + 10, y + 8, 20 + hash(i * j) * 22, 5); }
        c.fillStyle = '#2a2d45'; c.fillRect(0, 0, w, 30); words(c, 'mon   tue   wed   thu   fri   sat   sun', w / 2, 16, 20, '#fff');
      }, { pos: [0, 1.4, -1.37] });
      const R = { boss: add(S, cast('boss', { acc: ['headphones'] })) };
      R.ph = [0, 1, 2].map((i) => P.phone({ parent: S.scene, color: [0xe8453c, 0x2a2d45, 0x18b7a6][i], scale: 1.15 }));
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), h = R.boss;
      S.stage.cam([0.5 - 0.2 * push, 1.3, 4.6 - 0.45 * push], [0, 1.13, 0], 30);
      const sw = Math.sin(t * 7);
      h.reset(t).idle(t); h.p.yaw = 0.18 * Math.sin(t * 3.5);
      h.mood([[0, 'grin'], [B.busy - 0.05, 'proud'], [B.show + 0.2, 'smug']], t);
      h.p.handL = [0.46, 0.34 + 0.07 * sw, 0.24]; h.p.handR = [-0.46, 0.34 - 0.07 * sw, 0.24]; h.p.gripL = h.p.gripR = 'fist';
      h.p.headRoll = 0.14; h.p.bounce += 0.02 * Math.abs(sw);
      h.apply();
      ['L', 'R'].forEach((s, i) => { const p = h.handWorld(s); R.ph[i].root.position.set(p.x, p.y + 0.12, p.z + 0.08); R.ph[i].root.rotation.z = (i ? -0.2 : 0.2) + 0.12 * Math.sin(t * 40 + i * 2) * bump((t * 1.4 + i * 0.5) % 1, 0, 0.45); });
      const hp = h.headWorld(0.43, -0.2, 0.2); R.ph[2].root.position.copy(hp); R.ph[2].root.rotation.z = -0.7;
      ui.tag(S, t, { text: 'before', x: 300, y: 190, t0: 0.15, size: 64, bg: '#8a86a8' });
      ui.bubble(S, t, { text: 'i’m SO busy.', at: h.headWorld(-0.25, 0.15, 0.2), t0: B.busy - 0.08, side: 'left', size: 58 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.1, 'notify'], [0.55, 'notify', { pitch: 4, pan: 0.4 }], [B.busy - 0.08, 'bubble_pop'], [1.5, 'notify', { pitch: -3, pan: -0.4 }]],
    doc: { visual: 'Tag “before”. The boss, in a headset, juggles three ringing phones in front of a calendar wall with no free slot. Bubble: “i’m SO busy.”', acting: 'Proud grin, weighing the phones in turn, delighted with himself.', camera: 'Medium, push-in.', env: 'Office with a crammed week planner.', audio: 'Overlapping phone alerts, bubble pop.', transition: 'Cut to “now”.' } },

  { id: '5.6c', start: T6c,
    build(S) {
      const R = { set: N.park(S, { time: 'day', bench: false, chess: false }), m: add(S, cast('maker')) };
      for (const x of [-1.2, 1.2]) city.fence({ parent: S.scene, pos: [x, 0, 0.3], len: 2.4 });
      R.on = [[-1.6, 0.75, 1.25, 4], [1.6, 0.75, -1.25, 9], [-2.35, 0.3, 1.0, 13]].map(([x, z, yaw, seed]) => ({ h: add(S, extra(seed)), x, z, yaw }));
      const g = R.tray = group({ parent: S.scene });
      mesh(geo.rbox(0.5, 0.13, 0.34, 0.06), toon(0xb0305a), { parent: g });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(geo.sphere(0.035, 8, 6), toon(0xffd166), { parent: g, pos: [sx * 0.24, 0, sz * 0.16] });
      mesh(geo.rbox(0.2, 0.1, 0.13, 0.02), toon(0xffe680, { emissive: 0x554400 }), { parent: g, pos: [0, 0.115, 0] });
      R.gl = glow(0xffe28a, 0.8, 0.5, { parent: g, pos: [0, 0.14, 0.05] });
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      R.set.update(t);
      S.stage.cam([0.2, 1.5, 5.5 - 0.6 * push], [0, 0.98, 0], 32);
      const m = R.m, lift = tw(t, C.doing - 0.2, C.doing + 0.2, 0, 1, ease.outBack);
      m.reset(t).idle(t); m.p.z = -0.15;
      m.mood([[0, 'proud'], [C.hard, 'smug'], [C.purpose + 0.7, 'proud']], t); m.gesture('carry'); m.p.headPitch -= 0.08; m.apply();
      R.tray.position.set(0, 0.64 + 0.16 * lift, 0.28); R.gl.material.opacity = 0.35 + 0.2 * Math.sin(t * 6);
      R.on.forEach((o, i) => { const h = o.h; h.reset(t).idle(t); h.p.x = o.x; h.p.z = o.z; h.p.yaw = o.yaw; h.lookAt([0, 0.9, 0.2]);
        h.mood([[0, 'neutral'], [C.doing + 0.12 * i, 'wow'], [C.purpose + 0.1 * i, i === 1 ? 'love' : 'happy']], t);
        h.pose([[0, 'rest'], [C.purpose + 0.1 * i, i === 2 ? 'cheeks' : 'clap']], t, 0.2);
        if (i < 2 && t > C.purpose) { const k = 0.05 * Math.abs(Math.sin(t * 11)); h.p.handL = [0.06 + k, 0.24, 0.34]; h.p.handR = [-0.06 - k, 0.24, 0.34]; }
        h.apply(); });
      ui.tag(S, t, { text: 'now', x: 280, y: 190, t0: 0.15, size: 64, bg: '#1fa88f' });
      ui.bubble(S, t, { text: 'churned it myself. nine hours.', at: head(m, 0.1, 0.25), t0: C.doing - 0.05, size: 50, maxWidth: 560 });
    },
    sfx: [[0, 'birds', { dur: 3, gain: -10 }], [0.15, 'pop'], [C.doing - 0.05, 'bubble_pop'], [C.doing, 'sparkle', { gain: -6 }], [C.purpose + 0.1, 'applause', { gain: -7 }]],
    doc: { visual: 'Tag “now”. Over a garden fence a neighbour presents one tiny pat of butter on a velvet cushion: “churned it myself. nine hours.” Neighbours marvel and clap.', acting: 'Regal pride; onlookers go neutral → wow → applause.', camera: 'Medium-wide, push-in toward the butter.', env: 'Sunny park garden with a picket fence.', audio: 'Birdsong, sparkle on the butter, small applause.', transition: 'Cut to the road.' } },

  { id: '5.6d', start: T6d,
    build(S) {
      const sk = N.sky(S, { time: 'day' });
      mesh(geo.plane(80, 80), toon(0x7ed05e, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
      mesh(geo.plane(60, 1.9), toon(0xf2d39c, { rim: 0 }), { parent: S.scene, pos: [0, 0.01, 0.15], rot: [-PI / 2, 0, 0], cast: false });
      for (let i = 0; i < 9; i++) N.tree({ parent: S.scene, pos: [-12 + i * 3.6 + hash(i), 0, -7 - 3 * hash(i + 4)], kind: i % 3 ? 'round' : 'pine', s: 0.9, seed: i });
      for (let i = 0; i < 4; i++) N.hill({ parent: S.scene, pos: [-30 + i * 20, -1, -34], r: 12, h: 5 });
      N.signpost({ parent: S.scene, text: ['nowhere → 42 km'], w: 1.5, pos: [-1.9, 0, -1.55], rot: [0, 0.15, 0] });
      N.finishArch({ parent: S.scene, text: 'finish', sub: '(of what?)', w: 2.2, pos: [3.15, 0, -0.1], rot: [0, -0.95, 0] });
      const R = { sk, run: [runner(S, cast('teacher'), '7'), runner(S, cast('gary'), '31'), runner(S, cast('friend'), '404')], pod: city.pod({ color: 0x8fd4ff, parent: S.scene, scale: 0.62 }) };
      return R;
    },
    update(S, t, R) {
      R.sk.update?.(t);
      const move = 0.75 * t, no = D.asked - 0.05;
      S.stage.cam([0.7 + 0.25 * t, 1.4, 6.3], [0.45 + 0.2 * t, 1.05, -0.2], 34);
      R.run.forEach((h, i) => { h.reset(t).idle(t); h.p.x = -1.55 + i * 0.95 + move; h.p.z = [0.55, 0.2, 0.6][i]; h.p.yaw = 0.8;
        const ph = t * 2.6 + i * 0.37; h.walk(ph, 1.25); h.p.bounce += 0.07 * Math.abs(Math.sin(ph * 2 * PI)); h.p.lean = 0.1;
        const sw = Math.sin(ph * 2 * PI) * 0.16; h.p.handL = [0.34, 0.18 + sw, 0.2 - sw]; h.p.handR = [-0.34, 0.18 - sw, 0.2 + sw]; h.p.gripL = h.p.gripR = 'fist';
        h.mood([[0, 'determined'], [D.nobody + 0.1 * i, 'surprise'], [no + 0.08 * i, 'proud']], t);
        if (t > D.nobody - 0.1 && t < no) h.lookAt([h.p.x + 0.3, 1.5, -1.5], 0.6);
        if (t > no) { h.p.headPitch -= 0.3 * tw(t, no, no + 0.2); h.p.headYaw = 0.22 * Math.sin((t - no) * 14) * (1 - tw(t, no + 0.4, no + 0.7)); h.p.blink = t < no + 0.9 ? 0.7 : -1; }
        h.apply(); });
      const px = -3.6 + tw(t, 0, D.nobody, 0, 3.6, ease.out) + move;
      R.pod.root.position.set(px, 0.02 * Math.sin(t * 9), -1.0); R.pod.root.rotation.y = PI / 2 - 0.35; R.pod.update(t, 3);
      ui.bubble(S, t, { kind: 'ai', text: 'need a lift?', at: [px + 0.2, 1.45, -0.9], t0: D.nobody - 0.15, size: 52 });
    },
    sfx: [[0, 'footstep', { n: 8 }], [0.05, 'crowd_cheer', { dur: 2.4, gain: -16 }], [0.3, 'servo', { gain: -8, pan: -0.5 }], [D.nobody - 0.15, 'bot_talk'], [D.asked - 0.05, 'swish'], [D.asked + 0.2, 'blip', { pitch: -4 }]],
    doc: { visual: 'Three runners with race bibs pound along a country road toward an arch reading “finish (of what?)”, past a signpost “nowhere → 42 km”. A little pod pulls alongside: “need a lift?” They refuse, noses in the air.', acting: 'Grim determination → a glance → haughty head shakes, chins up, eyes half shut.', camera: 'Tracking side three-quarter.', env: 'Green countryside.', audio: 'Pattering feet, a faint cheer, robot chirp.', transition: 'Cut indoors to the cello.' } },

  { id: '5.6e', start: T6e,
    build(S) {
      const rm = rooms.room(S, { w: 10, wallZ: -1.5, wall: 0xd9795a, wall2: 0xc4664c, floor: 'wood', light: { focus: [0, 0.6, 0], size: 4 } });
      rm.addToWall(rooms.windowWall({ view: 'day', w: 1.0, h: 1.05, curtains: false }), 1.15, 1.45);
      rm.addToWall(rooms.poster({ text: 'lesson 1', bg: 0x6f9e7a, w: 0.55, h: 0.65 }), -1.45, 1.65);
      const R = { m: add(S, cast('mango')), dog: new Dog({ parent: S.scene }) };
      rooms.stool({ parent: S.scene, pos: [0, 0, -0.14], h: 0.4 });
      R.cello = P.cello({ parent: S.scene, scale: 0.8 }); R.bow = P.bow({ parent: S.scene });
      R.notes = F.musicNotes({ parent: S.scene, pos: [0.6, 0.75, 0.5], sour: true, n: 9, rise: 0.8, spread: 0.9, size: 0.2 });
      // wilting plant
      const pl = group({ parent: S.scene, pos: [1.25, 0, 0.2] });
      mesh(geo.cyl(0.2, 0.15, 0.34, 16), toon(0xe06a50), { parent: pl, pos: [0, 0.17, 0] });
      R.stem = []; let par = pl, y = 0.32;
      for (let i = 0; i < 4; i++) { const j = group({ parent: par, pos: [0, y, 0] }); mesh(geo.capsule(0.022, 0.15), toon(0x4f9a4a), { parent: j, pos: [0, 0.085, 0] }); mesh(geo.sphere(0.09, 10, 8), toon(0x63b453), { parent: j, pos: [i % 2 ? 0.09 : -0.09, 0.1, 0], scale: [1, 0.35, 0.6], rot: [0, 0, i % 2 ? 0.5 : -0.5] }); R.stem.push(j); par = j; y = 0.17; }
      R.bloom = group({ parent: par, pos: [0, 0.2, 0] });
      for (let i = 0; i < 6; i++) mesh(geo.sphere(0.07, 10, 8), toon(0xff7fb0), { parent: R.bloom, pos: [Math.cos(i * PI / 3) * 0.09, Math.sin(i * PI / 3) * 0.09, 0] });
      mesh(geo.sphere(0.065, 12, 8), toon(0xffd166), { parent: R.bloom, pos: [0, 0, 0.03] });
      // crack in the window
      const pts = [[1.45, 1.93], [1.3, 1.72], [1.38, 1.6], [1.12, 1.45], [1.2, 1.32], [0.95, 1.15], [1.0, 1.02]];
      const br = [[[1.3, 1.72], [1.02, 1.77]], [[1.12, 1.45], [0.82, 1.55]], [[1.2, 1.32], [1.52, 1.18]]];
      R.crack = [...pts.slice(1).map((p, i) => [pts[i], p]), ...br].map(([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1]; return mesh(geo.box(Math.hypot(dx, dy), 0.018, 0.005), toon(0xffffff, { flat: 1, rim: 0 }), { parent: S.scene, pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -1.4], rot: [0, 0, Math.atan2(dy, dx)], cast: false }); });
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.15, 1.2, 4.5 - 0.4 * push], [0, 0.9, 0], 32);
      const m = R.m, done = E.badly + 0.3, saw = t < done ? Math.sin(t * 11) : 0;
      m.reset(t).idle(t); m.p.z = -0.1; m.sit(0.4);
      m.mood([[0, 'determined'], [E.badly, 'determined'], [done, 'grin']], t);
      m.p.handWorldL = [0.3, 0.8, 0.22]; m.p.handWorldR = [-0.34 + 0.13 * saw, 0.46, 0.55]; m.p.gripL = m.p.gripR = 'fist';
      if (t < done) { m.p.headRoll = 0.09 * saw; m.p.lookY = -0.35; } else { m.p.lookY = 0; m.p.headPitch -= 0.08; }
      m.apply();
      R.cello.position.set(0.1, 0.02, 0.36); R.cello.rotation.set(-0.1, -0.1, -0.24);
      const hw = m.handWorld('R'); R.bow.position.set(hw.x, hw.y, hw.z + 0.04); R.bow.rotation.set(0, -0.05, 0.02);
      R.notes.update(t);
      const d = R.dog; d.reset(t).idle(t); d.p.x = -1.2; d.p.z = 0.35; d.p.yaw = 0.55; d.p.sit = 1; d.express('sad');
      d.p.ears = -1; d.p.headTilt = 0.2 + 0.1 * Math.sin(t * 5.5); d.p.blink = 1;
      const up = tw(t, 0.1, 0.4, 0, 1, ease.outBack); d.p.pawFL = [0.07 * up, 0.5 * up, 0.04]; d.p.pawFR = [-0.07 * up, 0.5 * up, 0.04]; d.apply();
      const w = tw(t, E.cello - 0.3, E.badly + 0.2, 0, 1, ease.inOut);
      R.stem.forEach((j, i) => { j.rotation.z = -(0.04 + 0.62 * w * (i ? 1 : 0.3)) - 0.02 * saw; });
      const n = Math.floor(tw(t, E.badly - 0.05, E.badly + 0.3) * R.crack.length + 0.001);
      R.crack.forEach((c, i) => { c.visible = i < n; });
    },
    sfx: [[0, 'sour_note'], [E.cello, 'sour_note', { pitch: 3 }], [E.badly - 0.03, 'glitch', { gain: -5 }], [E.badly, 'crunch', { gain: 2, pitch: 5, pan: 0.4 }], [E.badly + 0.35, 'ding', { gain: -6 }]],
    doc: { visual: 'Mango saws at a cello. The dog presses its paws over its ears, a flower droops to the floor and on “Badly” a crack runs across the window. He beams.', acting: 'Fierce concentration → radiant grin; the dog winces.', camera: 'Frontal medium, slow push-in.', env: 'Warm living room.', audio: 'Sour bowing, glass crack, a proud ding.', transition: 'Cut to the park chess table.' } },

  { id: '5.6f', start: T6f,
    build: (S) => chessSet(S, 'day'),
    update(S, t, R) {
      players(S, t, R);
      const g = R.grandpa, m = R.mango, k = tw(t, Fc.comp - 0.15, Fc.comp + 0.45, 0, 1, ease.inOut), push = tw(t, Fc.comp + 0.5, S.dur, 0, 1, ease.out), in0 = tw(t, 0, Fc.comp, 0, 1);
      S.stage.cam([lerp(-1.3, 0.0, k), lerp(1.55, 1.38, k), lerp(5.3 - 0.25 * in0, 3.8 - 0.25 * push, k)], [lerp(-1.25, 0.05, k), lerp(0.9, 0.98, k), lerp(0, -0.4, k)], 32);
      g.mood([[0, 'thinking'], [Fc.fact, 'sly'], [Fc.comp + 0.2, 'thinking']], t); g.gesture('chin'); g.p.lookY = -0.4; g.apply();
      m.mood([[0, 'thinking'], [Fc.chess + 0.25, 'sly'], [Fc.fact, 'confused'], [Fc.since, 'deadpan']], t);
      m.pose([[0, 'think'], [Fc.chess - 0.15, 'rest'], [Fc.fact, 'think']], t, 0.3);
      const move = bump(t, Fc.chess - 0.1, 0.8);
      if (move > 0) m.p.handWorldR = [lerp(-1.0, -1.65, move), 0.62 + 0.22 * move, 0.3];
      if (t > Fc.comp) m.lookAt([0.3, 1.1, -0.5], tw(t, Fc.comp, Fc.comp + 0.3)); else m.p.lookY = -0.4;
      m.apply();
      R.queen.visible = false;
      R.pc.rotation.y = -0.12; R.pc.scale.setScalar(1 + 0.06 * bump(t, Fc.year, 0.35));
      ui.tag(S, t, { text: 'real fact', icon: 'check', x: k < 0.5 ? 960 : 440, y: 190, t0: Fc.fact - 0.05, size: 72 });
      S.ov.label({ text: 'still smug', x: 1520, y: 270, size: 90, t, t0: Fc.year + 0.1, arrowTo: S.stage.project([0.62, 1.2, -0.5]), arrowFrom: [20, 80] });
    },
    sfx: [[0, 'birds', { dur: 6.8, gain: -11 }], [Fc.chess + 0.3, 'tap'], [Fc.fact, 'success', { gain: -5 }], [Fc.comp - 0.15, 'whoosh', { gain: -4 }], [Fc.since, 'beep', { pan: 0.3, pitch: -6 }], [Fc.year, 'ding'], [Fc.year + 0.1, 'pop']],
    doc: { visual: 'Mango and grandpa play at a park chess table. The camera slides to a dusty beige computer on a pedestal, wearing a sash “champion since 1997”. Tag “real fact” with a check.', acting: 'Chin-stroking; Mango moves, looks over at the old champion, deadpan.', camera: 'Two-shot, then a glide to the computer.', env: 'Sunny park.', audio: 'Piece tap, success chime on the fact, one old-fashioned beep.', transition: 'Cut back to the board in golden light.' } },

  { id: '5.6g', start: T6g,
    build(S) {
      const R = chessSet(S, 'sunset');
      R.kids = [['kidA', -2.45, -0.9, -5.0], ['kidB', -1.75, -0.75, -1.75], ['kidC', -0.95, -0.95, 2.4]].map(([n, x, z, from]) => ({ h: add(S, cast(n)), x, z, from }));
      S.stage.look({ lightCol: 0xffd9a0, shadeCol: 0xb888c0, groundCol: 0xf0c890, rimCol: 0xffc060, rim: 0.8, exposure: 0xfff6ee });
      return R;
    },
    update(S, t, R) {
      players(S, t, R);
      const g = R.grandpa, m = R.mango, push = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([-1.75, 2.1 - 0.15 * push, 5.1 - 0.75 * push], [-1.68, 0.88, -0.2], 32);
      const plop = G.best - 0.05, laugh = G.we - 0.05;
      g.mood([[0, 'proud'], [G.never, 'determined'], [plop + 0.2, 'smug'], [laugh, 'laugh']], t);
      const lift = kf(t, [[0, 0], [0.2, 0], [G.never + 0.3, 1, ease.inOut], [plop - 0.25, 1.1], [plop, 0, ease.in]]);
      g.gesture('rest'); const qx = lerp(-1.95, -1.6, tw(t, plop - 0.25, plop)), qy = 0.6 + 0.75 * lift;
      if (t < laugh) { g.p.handWorldL = [qx - 0.08, qy + 0.1, 0.24]; g.p.lookY = 0.25 * lift - 0.3; } else { g.p.bounce += 0.05 * Math.abs(Math.sin(t * 13)); g.p.headPitch -= 0.22; }
      g.apply();
      R.queen.visible = true;
      if (t < plop + 0.1) { const hw = g.handWorld('L'); R.queen.position.set(hw.x + 0.04, hw.y - 0.02, hw.z + 0.06); } else R.queen.position.set(-1.6, 0.55, 0.28);
      R.queen.rotation.z = 0.25 * wobble(t, plop + 0.1, 7, 5);
      m.mood([[0, 'neutral'], [G.never + 0.3, 'wow'], [plop + 0.15, 'surprise'], [laugh, 'laugh']], t);
      if (t < laugh) m.lookAt([qx, qy, 0.2]); else { m.p.bounce += 0.05 * Math.abs(Math.sin(t * 12 + 1)); m.p.headRoll = 0.12 * Math.sin(t * 6); m.gesture('cheeks'); }
      m.apply();
      R.kids.forEach((k, i) => { const h = k.h, t0 = G.never - 0.2 + 0.18 * i; h.reset(t).idle(t); h.p.x = lerp(k.from, k.x, tw(t, t0, t0 + 1.0, 0, 1, ease.out)); h.p.z = k.z;
        const moving = t > t0 && t < t0 + 1.0; if (moving) h.walk(t * 3, 1); h.p.yaw = (i === 0 ? 0.3 : i === 2 ? -0.3 : 0);
        h.p.y = 0.2; h.lookAt([-1.7, 0.8, 0.2]); h.mood([[0, 'happy'], [plop + 0.2 + 0.1 * i, 'surprise'], [laugh + 0.15 + 0.1 * i, 'laugh']], t); h.apply(); });
      R.pc.rotation.y = -0.3; R.pc.position.set(0.55, 0, -1.6);
      ui.tint(S, '#ffc86a', 0.13);
      S.ov.label({ text: 'ours', x: 1430, y: 330, size: 110, t, t0: G.ours - 0.08, arrowTo: S.stage.project([-1.5, 0.75, 0.2]), arrowFrom: [-70, 90], bend: 0.3 });
    },
    sfx: [[0, 'birds', { dur: 5.7, gain: -12 }], [G.never, 'harp', { gain: -10 }], [G.best - 0.05, 'tap', { gain: 3 }], [G.we, 'sparkle', { gain: -9 }], [G.ours - 0.08, 'chime', { gain: -5 }]],
    doc: { visual: 'Golden hour. Grandpa raises his queen with enormous ceremony and plonks down a terrible move; he and Mango crack up as three children crowd round. The old computer sits ignored behind. Label: “ours”.', acting: 'Solemn pride → Mango’s disbelief → both helpless with laughter.', camera: 'Warm wide two-shot, slow push-in.', env: 'Park at sunset.', audio: 'Soft harp, a single tap, gentle chime. Music turns warm.', transition: 'The sunlight gives way to a shadowy alley.' } },
];

// ═════════ 5.7 — sugar ═════════
const H7 = { not: at('5.7', 'Not') - T7a, whole: at('5.7', 'wholesome') - T7a };
const J = { health: at('5.7', 'public') - T7b, sugar: at('5.7', 'sugar') - T7b, disc: at('5.7', 'discouraged') - T7b };
const K = { guy: at('5.7', 'guy') - T7c, coat: at('5.7', 'trench') - T7c, gym: at('5.7', 'gym') - T7c, sell: at('5.7', 'selling') - T7c, donuts: at('5.7', 'donuts') - T7c };
const L = { bucks: at('5.7', 'bucks') - T7d };
const M = { noq: at('5.7', 'No questions') - T7e, nos: at('5.7', 'No sprinkles') - T7e, spr: at('5.7', 'sprinkles') - T7e };

function flaps(h) {
  const R = [];
  for (const sd of [1, -1]) {
    const hinge = group({});
    mesh(geo.rbox(0.44, 0.86, 0.035, 0.015), toon(0x8a7048), { parent: hinge, pos: [sd * 0.22, 0, -0.012] });
    mesh(geo.rbox(0.39, 0.81, 0.012, 0.006), toon(0x7a2440, { emissive: 0x200810 }), { parent: hinge, pos: [sd * 0.22, 0, 0.012], cast: false });
    const inner = group({ parent: hinge, pos: [sd * 0.22, 0, 0.05] });
    for (let i = 0; i < 6; i++) { const x = (i % 2 - 0.5) * 0.19, y = 0.25 - Math.floor(i / 2) * 0.25;
      P.donut({ parent: inner, pos: [x, y, 0], rot: [PI / 2, 0, 0], scale: 0.7, glaze: [0xff7fb0, 0xf2a93b, 0xfff1d8][(i + (sd > 0 ? 0 : 1)) % 3], sprinkles: false });
      mesh(geo.sphere(0.014, 6, 4), toon(0xffd166), { parent: inner, pos: [x, y + 0.11, -0.01] }); }
    h.attach(hinge, 'body', { pos: [sd * 0.2, 0.07, 0.31] });
    R.push({ hinge, inner, sd });
  }
  return R;
}
/** open 0..1 */
function coat(f, open) { f.forEach(({ hinge, inner, sd }) => { hinge.rotation.y = sd * -PI * (1 - open) * 0.999; hinge.visible = open > 0.02; inner.visible = open > 0.45; }); }
function alleySet(S) {
  const R = { set: city.alley(S) };
  R.d = add(S, cast('dealer')); R.m = add(S, cast('mango', { acc: ['hoodUp'], glasses: 'shades' }));
  R.flaps = flaps(R.d);
  S.stage.look({ lightCol: 0xe4dcff, shadeCol: 0x6a60aa, rim: 0.6 });
  return R;
}

const s57 = [
  { id: '5.7a', start: T7a,
    build(S) {
      const R = { set: N.park(S, { time: 'day', bench: false, chess: false, skyline: false }), bird: add(S, cast('kidB')) };
      const bt = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a2c48'; c.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { c.fillStyle = hash(i + j * 9) > 0.5 ? '#7a4660' : '#6c3c58'; c.fillRect(i * 64 + (j % 2) * 32 + 3, j * 32 + 3, 58, 26); } }, { repeat: true });
      const brick = (w, h) => toon(0xffffff, { map: bt.tex, uvScale: [w / 1.2, h / 1.2], rim: 0 });
      const g = group({ parent: S.scene, pos: [5.2, 0, -0.6] });
      mesh(geo.box(1.7, 4.2, 1.6), brick(1.7, 4.2), { parent: g, pos: [-1.6, 2.1, 0] });
      mesh(geo.box(3, 4.2, 1.6), brick(3, 4.2), { parent: g, pos: [2.15, 2.1, 0] });
      mesh(geo.box(1.45, 4.2, 0.1), toon(0x120c20, { flat: 1, rim: 0 }), { parent: g, pos: [0, 2.1, -0.7], cast: false });
      mesh(geo.sphere(0.07, 10, 8), toon(0xffe0a0, { flat: 1 }), { parent: g, pos: [0.1, 2.0, -0.5], cast: false });
      glow(0xffc866, 1.5, 0.75, { parent: g, pos: [0.1, 1.95, -0.4] });
      R.lurk = add(S, cast('dealer'));
      R.eyes = [-1, 1].map((s) => mesh(geo.sphere(0.05, 8, 6), toon(0xfff6b0, { flat: 1, rim: 0 }), { parent: S.scene, pos: [5.2 + s * 0.14, 0.98, -0.62], cast: false }));
      return R;
    },
    update(S, t, R) {
      const k = tw(t, 0.15, S.dur - 0.15, 0, 1, ease.inOut);
      R.set.update(t);
      S.stage.cam([lerp(0, 4.8, k), 1.45, lerp(6.6, 5.6, k)], [lerp(0, 5.15, k), lerp(1.1, 1.2, k), -0.8], 34);
      const h = R.bird; h.reset(t).idle(t); h.p.x = 0.2; h.p.z = 0.4; h.p.bounce += 0.1 * Math.abs(Math.sin(t * 7)); h.mood([[0, 'laugh']], t); h.gesture('cheer'); h.apply();
      const d = R.lurk; d.reset(t).idle(t); d.p.x = 5.2; d.p.z = -0.9; d.lookAt([0.2, 1, 0.4], 0.5); d.mood([[0, 'suspicious']], t); d.apply();
      R.eyes.forEach((e) => { e.visible = t > H7.whole && !(t > H7.whole + 0.5 && t < H7.whole + 0.6); });
      ui.tint(S, '#1a1038', 0.25 * k);
      S.ov.add((c) => { const g = c.createRadialGradient(960, 540, 300, 960, 540, 1100); g.addColorStop(0, 'rgba(8,5,20,0)'); g.addColorStop(1, `rgba(8,5,20,${0.72 * k})`); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
    },
    sfx: [[0, 'birds', { dur: 1, gain: -10 }], [0.15, 'whoosh', { gain: -4, dur: 1.2 }], [H7.whole, 'timpani', { gain: -6 }], [H7.whole + 0.25, 'creak', { gain: -6, pan: 0.3 }]],
    doc: { visual: 'The camera slides from a cheerful child on a sunny lawn to a dark brick alley mouth with one weak lamp – and a pair of eyes blinking inside.', acting: 'The child bounces; the eyes blink.', camera: 'Lateral slide into shadow with a closing vignette.', env: 'Park edge, brick alley.', audio: 'Birdsong dies, low drum and a creak; noir bass.', transition: 'Cut to the health billboard.' } },

  { id: '5.7b', start: T7b,
    build(S) {
      const sk = N.sky(S, { time: 'day' });
      mesh(geo.plane(60, 60), toon(0xe9cfae, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
      city.skylineBackdrop({ time: 'day', w: 60, h: 5, parent: S.scene, pos: [0, 0, -14] });
      for (const [x, z] of [[-4, -2.5], [4.3, -2]]) city.tree({ parent: S.scene, pos: [x, 0, z], kind: 'round', s: 0.9 });
      const R = { sk, bb: city.billboard({ w: 3.5, h: 2.0, legs: 1.2, parent: S.scene, pos: [0.95, 0, -0.9], rot: [0, -0.08, 0], draw: (c, w, h) => {
        c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); drawAIFace(c, w / 2, h * 0.25, h * 0.4, { color: MINT });
        words(c, 'sugar: discouraged :)', w / 2, h * 0.62, w * 0.078, '#fff'); words(c, 'have you considered celery?', w / 2, h * 0.84, w * 0.052, '#b9f57a', 700); } }) };
      R.kid = add(S, cast('kidC')); R.drone = new Drone({ parent: S.scene });
      const lol = R.lol = group({ parent: S.scene });
      mesh(geo.cyl(0.014, 0.014, 0.24, 8), toon(0xffffff), { parent: lol, pos: [0, 0.1, 0] });
      textPlane(lol, 0.24, 0.24, (c, w, h) => { c.clearRect(0, 0, w, h); c.translate(w / 2, h / 2); c.fillStyle = '#ff5a8a'; c.beginPath(); c.arc(0, 0, w / 2 - 4, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 36; c.beginPath(); for (let a = 0; a < 17; a += 0.1) c.lineTo(Math.cos(a) * a * 14, Math.sin(a) * a * 14); c.stroke(); }, { pos: [0, 0.31, 0.02], transparent: true });
      const car = R.car = group({ parent: S.scene });
      mesh(geo.cone(0.075, 0.34, 14), toon(0xff8a2a), { parent: car, pos: [0, 0.12, 0], rot: [PI, 0, 0] });
      for (const s of [-1, 0, 1]) mesh(geo.capsule(0.018, 0.1), toon(0x4fb04a), { parent: car, pos: [s * 0.04, 0.35, 0], rot: [0, 0, -s * 0.5] });
      return R;
    },
    update(S, t, R) {
      R.sk.update?.(t);
      const push = tw(t, 0, S.dur, 0, 1, ease.out), zoom = tw(t, J.disc - 0.7, J.disc, 0, 1, ease.inOut);
      S.stage.cam([lerp(0, -0.35, zoom), lerp(1.5, 1.4, zoom), 7.3 - 0.4 * push - 1.1 * zoom], [lerp(0.05, -0.2, zoom), lerp(1.75, 1.36, zoom), 0], 32);
      const h = R.kid, swap = J.disc - 0.2;
      h.reset(t).idle(t); h.p.x = -1.5; h.p.z = 0.7; h.p.yaw = 0.2;
      h.mood([[0, 'happy'], [J.sugar - 0.4, 'love'], [swap - 0.2, 'surprise'], [swap + 0.15, 'deadpan']], t, 0.2);
      h.p.handL = [0.36, 0.3, 0.26]; h.p.gripL = 'fist';
      if (t < swap - 0.4) h.p.headRoll = 0.1 * Math.sin(t * 4);
      h.apply();
      const hw = h.handWorld('L');
      const dx = kf(t, [[0, 2.6], [J.sugar - 0.2, 2.2], [swap, hw.x + 0.16, ease.inOut], [swap + 0.25, hw.x + 0.1], [swap + 1.2, 1.4, ease.in]]);
      const dy = kf(t, [[0, 3.4], [J.sugar - 0.2, 3.0], [swap, hw.y + 0.62, ease.inOut], [swap + 0.25, hw.y + 0.6], [swap + 1.2, 2.6, ease.in]]);
      const d = R.drone; d.reset(t); d.p.x = dx; d.p.y = dy + 0.04 * Math.sin(t * 7); d.p.z = 0.9; d.apply();
      const got = t >= swap;
      R.lol.position.set(got ? dx - 0.1 : hw.x, got ? dy - 0.42 : hw.y, got ? 1.0 : hw.z + 0.05); R.lol.scale.setScalar(1.25);
      R.car.position.set(got ? hw.x : dx - 0.06, got ? hw.y - 0.1 : dy - 0.5, got ? hw.z + 0.05 : 0.95); R.car.scale.setScalar(1.2); R.car.rotation.z = 0.2 * wobble(t, swap, 6, 5);
      S.ov.label({ text: 'healthier!', x: 260, y: 400, size: 88, t, t0: swap + 0.3, arrowTo: S.stage.project([hw.x - 0.05, hw.y + 0.25, hw.z]), arrowFrom: [60, 80] });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [J.sugar, 'chime'], [J.disc, 'bot_talk'], [J.sugar - 0.2, 'drone', { dur: 2.4, gain: -8 }], [J.disc - 0.2, 'pop'], [J.disc + 0.2, 'sad_trombone', { gain: -8 }]],
    doc: { visual: 'A billboard with the smiley: “sugar: discouraged :)” and “have you considered celery?”. Below, a drone delicately exchanges a child’s lollipop for a carrot. Label: “healthier!”.', acting: 'Lollipop bliss → surprise → dead stare holding the carrot.', camera: 'Wide, then a gentle move toward the child.', env: 'Sunny plaza.', audio: 'Chime, drone buzz, swap pop, small sad trombone.', transition: 'Cut to the alley.' } },

  { id: '5.7c', start: T7c, build: alleySet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut), open = tw(t, K.coat - 0.05, K.coat + 0.3, 0, 1, ease.outBack);
      S.stage.cam([lerp(-0.5, 0.1, push), 1.35 - 0.1 * push, lerp(5.4, 4.2, push)], [lerp(-0.1, 0.0, push), lerp(1.2, 1.05, push), -0.4], 34);
      const d = R.d, m = R.m;
      d.reset(t).idle(t); d.p.x = 0.55; d.p.z = -0.35; d.p.yaw = -0.18;
      d.mood([[0, 'suspicious'], [K.gym, 'sly'], [K.donuts, 'grin']], t);
      d.p.headYaw = 0.45 * Math.sin(t * 4) * (1 - tw(t, K.coat - 0.2, K.coat));
      d.p.handL = [lerp(0.1, 0.62, open), lerp(0.2, 0.3, open), 0.36]; d.p.handR = [lerp(-0.1, -0.62, open), lerp(0.2, 0.3, open), 0.36]; d.p.gripL = d.p.gripR = 'fist';
      d.apply(); coat(R.flaps, open);
      m.reset(t).idle(t); m.p.x = -0.85; m.p.z = 0.3; m.p.yaw = 0.15;
      const tw1 = Math.floor(t * 2.6), side = [-0.45, 0.4, -0.15, 0.45][tw1 % 4];
      m.mood([[0, 'worried'], [K.coat + 0.15, 'wow'], [K.donuts + 0.3, 'pleased']], t);
      if (t < K.coat) { m.p.headYaw = side; m.p.bounce += 0.02 * bump(t * 2.6 % 1, 0, 0.3); m.gesture('hugSelf'); } else { m.lookAt([0.5, 0.85, -0.2], 0.45); m.p.lookX = 0.8; m.pose([[K.coat, 'hugSelf'], [K.sell, 'think']], t, 0.3); }
      m.apply();
      ui.lowerThird(S, t, { name: 'the donut guy', role: 'behind the gym', t0: K.sell, color: '#ff7fb0' });
    },
    sfx: [[0, 'hum', { dur: 4.7, gain: -16 }], [0.3, 'heartbeat', { n: 2, gain: -8 }], [K.coat - 0.05, 'swish', { gain: 3 }], [K.coat + 0.15, 'sparkle'], [K.coat + 0.15, 'harp', { gain: -10 }], [K.sell, 'pop', { pitch: -5 }]],
    doc: { visual: 'Behind the door marked GYM a dealer in trench coat, fedora and shades throws his coat open: rows of glazed donuts hang in the lining like watches. Mango, hood up and shades on, lurks. Lower third: “the donut guy”.', acting: 'Both glance about; Mango twitches, then gapes and strokes his chin.', camera: 'Push from a wide of the alley into a two-shot.', env: 'Night alley, one lamp, dumpster.', audio: 'Heartbeat, coat flap, angelic sparkle.', transition: 'Cut to the hands.' } },

  { id: '5.7d', start: T7d,
    build(S) { const R = alleySet(S); R.cash = P.cashStack({ n: 3, parent: S.scene, scale: 0.75 }); R.don = P.donut({ parent: S.scene, scale: 1.0, glaze: 0xff7fb0, sprinkles: false }); return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), x = tw(t, 0.08, 0.6, 0, 1, ease.inOut);
      S.stage.cam([0.1, 1.2, 4.2 - 0.25 * push], [-0.07, 0.96, 0], 30);
      const d = R.d, m = R.m;
      d.reset(t).idle(t); d.p.x = 0.55; d.p.z = 0; d.p.yaw = -0.45; d.mood([[0, 'sly']], t); d.p.handWorldR = [lerp(0.15, -0.2, x), 0.82, lerp(0.35, 0.22, x)]; d.apply(); coat(R.flaps, 0);
      m.reset(t).idle(t); m.p.x = -0.72; m.p.z = 0; m.p.yaw = 0.4; m.mood([[0, 'worried'], [0.6, 'grin']], t); m.p.handWorldL = [lerp(-0.32, 0.05, x), 0.62, lerp(0.35, 0.55, x)]; m.apply();
      const mh = m.handWorld('L'), dh = d.handWorld('R'), sw = x > 0.6;
      const hold = (o, p, dy) => o.position.set(p.x, p.y + dy, p.z + 0.08);
      hold(R.cash, sw ? dh : mh, sw ? 0.0 : -0.02); hold(R.don, sw ? mh : dh, 0.1); R.don.rotation.set(1.25, 0, 0.15 * wobble(t, 0.6, 7, 5));
      ui.counter(S, t, { x: 960, y: 170, value: 20, prefix: '$', size: 170, tIn: 0.1, card: true });
    },
    sfx: [[0, 'rustle'], [0.1, 'cash'], [0.6, 'pat']],
    doc: { visual: 'The hand-off: a wad of cash crosses one way, a pink glazed donut the other. A big “$20” counter.', acting: 'Dealer sly; Mango nervous then delighted.', camera: 'Close on the exchange.', env: 'Alley.', audio: 'Rustle, cash register, soft pat.', transition: 'Cut back out as he speaks.' } },

  { id: '5.7e', start: T7e,
    build(S) {
      const R = alleySet(S); R.don = P.donut({ parent: S.scene, scale: 1.0, glaze: 0xff7fb0, sprinkles: false }); R.drone = new Drone({ parent: S.scene, scale: 1.3 });
      R.cheeks = [-1, 1].map((s) => { const g = group({}); mesh(geo.sphere(0.15, 16, 12), toon(0xf28c3a), { parent: g }); R.m.attach(g, 'head', { pos: [s * 0.25, -0.17, 0.22] }); return g; });
      R.notes = F.musicNotes({ parent: S.scene, pos: [-0.75, 1.35, -0.6], n: 6, rise: 0.5, spread: 0.6, size: 0.17 });
      const tex = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 60, 128, 128, 127); g.addColorStop(0, 'rgba(220,255,250,0.75)'); g.addColorStop(0.85, 'rgba(200,250,255,0.6)'); g.addColorStop(1, 'rgba(200,250,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
      R.spot = mesh(geo.plane(1.9, 1.9), toon(0xffffff, { map: tex.tex, transparent: true, flat: 1, rim: 0 }), { parent: S.scene, pos: [0, 1.2, -1.42], cast: false });
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), sweep = M.nos + 0.5, flat = tw(t, sweep + 0.05, sweep + 0.3, 0, 1, ease.outBack);
      S.stage.cam([-0.05, 1.25, 4.5 - 0.45 * push], [-0.05, 1.0, -0.4], 32);
      const d = R.d, m = R.m, stuff = sweep + 0.45;
      d.reset(t).idle(t); d.p.x = lerp(0.6, 0.22, flat); d.p.z = lerp(-0.1, -1.18, flat); d.p.yaw = lerp(-0.55, 0, flat);
      d.mood([[0, 'sly'], [M.noq + 0.4, 'suspicious'], [M.nos - 0.05, 'deadpan'], [sweep, 'shock'], [sweep + 1, 'worried']], t);
      d.pose([[0, 'rest'], [M.nos - 0.15, 'stop'], [sweep, 'rest']], t, 0.15);
      if (t > M.nos - 0.15 && t < sweep) { d.p.handWorldR = [0.2, 1.08, 0.35]; d.p.gripR = 'point'; d.p.headYaw += 0.12 * Math.sin((t - M.nos) * 13); }
      if (flat > 0.5) { d.p.handL = [0.42, 0.14, -0.05]; d.p.handR = [-0.42, 0.14, -0.05]; }
      d.apply(); coat(R.flaps, 0);
      m.reset(t).idle(t); m.p.x = lerp(-0.72, -0.82, flat); m.p.z = lerp(0.2, -1.15, flat); m.p.yaw = lerp(0.3, 0, flat);
      m.mood([[0, 'hopeful'], [M.nos, 'sad'], [sweep, 'shock'], [stuff + 0.2, 'ooh']], t);
      if (t < sweep) { m.lookAt(d.headWorld(0, 0, 0).toArray(), 0.4); m.p.lookX = 0.8; m.p.handWorldL = [-0.35, 0.72, 0.5]; }
      else { m.p.handL = [0.34, 0.12, -0.02]; m.p.handR = [-0.34, 0.12, -0.02]; const k = bump(t, sweep + 0.2, 0.5); if (k > 0) m.p.handL = [lerp(0.34, 0.08, k), lerp(0.12, 0.42, k), lerp(-0.02, 0.45, k)]; }
      if (t > stuff + 0.15) { m.p.lookX = 0.7 * Math.sin(t * 2.6); m.p.lookY = 0.5; m.p.headPitch -= 0.14; m.p.headRoll = 0.13; }
      m.apply();
      const full = pop(t, stuff, 0.25);
      R.cheeks.forEach((c) => { c.visible = t > stuff; c.scale.setScalar(Math.max(0.01, full * (1 + 0.05 * Math.sin(t * 9)))); });
      const mh = m.handWorld('L'), mouth = m.headWorld(0, -0.2, 0.42);
      R.don.visible = t < stuff;
      const e = tw(t, stuff - 0.2, stuff, 0, 1);
      R.don.position.set(lerp(mh.x, mouth.x, e), lerp(mh.y + 0.1, mouth.y, e), lerp(mh.z + 0.08, mouth.z, e)); R.don.rotation.set(1.25, 0, 0);
      const sx = kf(t, [[0, -5], [sweep - 0.35, -3.2], [sweep + 0.35, 0.1, ease.out], [sweep + 1.0, 0.4], [sweep + 1.7, 4, ease.in]]);
      R.spot.position.x = sx; R.spot.visible = t > sweep - 0.35;
      const dr = R.drone; dr.reset(t); dr.p.x = sx + 0.15; dr.p.y = 2.35; dr.p.z = -0.6; dr.p.beam = 1; dr.p.tilt = 0.1; dr.apply(); dr.root.visible = t > sweep - 0.35;
      R.notes.root.visible = t > stuff + 0.35; R.notes.update(t - stuff - 0.35);
      ui.bubble(S, t, { text: 'do you have spr—', at: head(m, 0.1, 0.25), t0: M.noq - 0.05, t1: M.nos - 0.05, size: 52 });
      ui.bubble(S, t, { text: 'no sprinkles.', at: head(d, 0, 0.3), t0: M.nos, t1: sweep + 0.1, size: 58 });
      S.ov.label({ text: 'no sprinkles', x: 1500, y: 240, size: 100, t, t0: stuff + 0.4, arrowTo: S.stage.project(m.headWorld(0.42, 0, 0.3)), arrowFrom: [-240, 40] });
    },
    sfx: [[M.noq - 0.05, 'bubble_pop'], [M.nos, 'buzz', { gain: -5 }], [M.nos + 0.5, 'music_stop', { dur: 1.6 }], [M.nos + 0.2, 'drone', { dur: 2, gain: -4 }], [M.nos + 0.6, 'swish'], [M.nos + 0.95, 'gulp'], [M.nos + 1.35, 'squeak', { pitch: 8 }], [M.nos + 1.6, 'squeak', { pitch: 5 }]],
    doc: { visual: 'Mango asks “do you have spr—”; the dealer raises a finger: “no sprinkles.” A drone searchlight sweeps the wall; both flatten against the bricks, Mango crams the whole donut in and whistles with bulging cheeks. Label: “no sprinkles”.', acting: 'Hopeful → crushed → panic → elaborate innocence.', camera: 'Two-shot, slow push-in.', env: 'Alley wall under a sweeping searchlight.', audio: 'Buzz, drone, gulp, little whistled squeaks; music cuts.', transition: 'Cut to a quiet dusk hill as the narrator turns serious.' } },
];

// ═════════ 5.8 — who am i ═════════
const Q = { quiet: at('5.8', 'quieter') - T8a };
const R8 = { years: at('5.8', 'years') - T8b, who: at('5.8', 'who') - T8b, what: at('5.8', 'what') - T8b, do: at('5.8', 'do') - T8b };
const S8 = { baker: at('5.8', 'Baker') - T8c, miller: at('5.8', 'Miller') - T8c, smith: at('5.8', 'Smith') - T8c, those: at('5.8', 'Those') - T8c, lit: at('5.8', 'literally') - T8c };
const U = { who: at('5.8', 'who', 2) - T8d, nobody: at('5.8', 'nobody') - T8d, needs: at('5.8', 'needs') - T8d };
const V = { disc: at('5.8', 'discover') - T8e, best: at('5.8', 'best') - T8e, hap: at('5.8', 'happened') - T8e };
const W8 = { stare: at('5.8', 'stare') - T8f, ceil: at('5.8', 'ceiling') - T8f, lot: at('5.8', 'lot') - T8f };

const BAKER = { hat: 'chef', outfit: 'apron', moustache: 'curl', skin: 0xf0b27a, skinD: 0xd9935c, muzzle: 0xffe2c4, earIn: 0xf09a8a, hair: 0x6a3a22, top: 0xe8694a };
const mrBaker = (o = {}) => extra(11, { ...BAKER, ...o });
function villageSet(S) {
  const R = { set: N.village(S, { time: 'day' }) };
  R.w = [add(S, extra(21, { hat: 'chef', outfit: 'apron' })), add(S, extra(34, { hat: 'flatcap', outfit: 'vest' })), add(S, extra(47, { hat: 'headband', outfit: 'apron', top: 0x555a70, beard: 'bushy' }))];
  R.set.well.visible = false;
  R.sg = ['baker', 'miller', 'smith'].map((n, i) => {
    const m = textPlane(S.scene, 1.2, 0.48, () => {}, { dynamic: true, pos: [[-2.35, 0.25, 2.85][i], 1.45, -1.04], flat: 0.85 });
    m.paint = (lit) => m.tx.redraw((c, w, h) => { c.fillStyle = '#6a3f2a'; c.fillRect(0, 0, w, h); c.fillStyle = lit ? '#ffd84a' : '#f4d7a6'; c.fillRect(14, 14, w - 28, h - 28); words(c, n, w / 2, h / 2 + 4, h * 0.6, '#4a2a18'); });
    return m;
  });
  R.loaf = group({ parent: S.scene });
  for (const s of [-1, 1]) mesh(geo.capsule(0.07, 0.17), toon(0xd99a4a), { parent: R.loaf, pos: [0, s * 0.06, 0], rot: [0, 0, PI / 2] });
  R.sack = group({ parent: S.scene });
  mesh(geo.sphere(0.2, 16, 12), toon(0xe4d2a8), { parent: R.sack, scale: [1, 1.15, 0.85] }); mesh(geo.cone(0.09, 0.14, 12), toon(0xe4d2a8), { parent: R.sack, pos: [0, 0.27, 0], rot: [PI, 0, 0] });
  const an = R.anvil = group({ parent: S.scene, pos: [2.28, 0, 0.35] });
  mesh(geo.cyl(0.16, 0.19, 0.3, 14), toon(0x7a4c30), { parent: an, pos: [0, 0.15, 0] }); mesh(geo.rbox(0.42, 0.13, 0.2, 0.03), toon(0x6a708c, { spec: 0.4 }), { parent: an, pos: [0, 0.37, 0] });
  const hm = R.hammer = group({ parent: S.scene });
  mesh(geo.cyl(0.02, 0.02, 0.3, 8), toon(0x9a6240), { parent: hm, pos: [0, 0.12, 0] }); mesh(geo.rbox(0.18, 0.1, 0.1, 0.02), toon(0x5a5f78, { spec: 0.4 }), { parent: hm, pos: [0, 0.27, 0] });
  R.sparks = Array.from({ length: 9 }, () => mesh(geo.sphere(0.022, 6, 4), toon(0xffd166, { flat: 1, rim: 0 }), { parent: S.scene, cast: false }));
  return R;
}
/** the three workers; act(i) 0..1 = their little flourish */
function work(t, R, hits) {
  R.set.update(t);
  R.sg.forEach((m, i) => { m.paint(t >= hits[i] - 0.05); m.scale.setScalar(1 + 0.22 * bump(t, hits[i] - 0.05, 0.45)); });
  const X = [-2.55, -0.05, 2.75];
  R.w.forEach((h, i) => {
    h.reset(t).idle(t); h.p.x = X[i]; h.p.z = 0.1; h.p.yaw = [0.3, 0, -0.55][i]; h.p.scale = 0.85;
    const ph = (t * 1.6 + 0.2) % 1, up = i === 2 ? (ph < 0.75 ? ease.out(ph / 0.75) : 1 - ease.in((ph - 0.75) / 0.25)) : 0;
    h.mood([[0, ['happy', 'neutral', 'determined'][i]], [hits[i], ['grin', 'proud', 'determined'][i]]], t);
    if (i === 0) h.gesture('carry');
    if (i === 1) { h.p.handL = [0.3, 0.25, 0.3]; h.p.handR = [-0.3, 0.25, 0.3]; h.p.lean = 0.08 + 0.05 * Math.sin(t * 3); }
    if (i === 2) { h.p.handWorldR = [2.32, 0.6 + 0.55 * up, 0.42]; h.p.gripR = 'fist'; h.p.lookY = -0.4; }
    h.p.bounce += 0.08 * bump(t, hits[i], 0.4);
    h.apply();
  });
  const b = R.w[0].handWorld('L'), b2 = R.w[0].handWorld('R');
  R.loaf.position.set((b.x + b2.x) / 2, (b.y + b2.y) / 2 + 0.03 + 0.12 * bump(t, hits[0], 0.4), Math.max(b.z, b2.z) + 0.06);
  const m1 = R.w[1].handWorld('L'), m2 = R.w[1].handWorld('R');
  R.sack.position.set((m1.x + m2.x) / 2, (m1.y + m2.y) / 2 + 0.04 + 0.12 * bump(t, hits[1], 0.4), Math.max(m1.z, m2.z) + 0.1);
  const hh = R.w[2].handWorld('R'); R.hammer.position.copy(hh); R.hammer.rotation.set(0.5, 0, clamp((hh.y - 0.6) / 0.55) * -0.3 + 1.2 * (1 - clamp((hh.y - 0.6) / 0.55)));
  const k = ((t * 1.6 + 0.2) % 1) * 0.625;
  R.sparks.forEach((s, i) => { const a = i / 9 * PI + 0.1, v = 1.2 + hash(i) * 1.2; s.visible = k < 0.25; s.position.set(2.2 + Math.cos(a) * v * k, 0.46 + Math.sin(a) * v * k - 2.5 * k * k, 0.45); });
}

const s58 = [
  { id: '5.8a', start: T8a,
    build(S) { const R = { set: N.hilltop(S, { time: 'sunset', bench: true }), m: add(S, cast('mango')) }; S.stage.look({ shadeCol: 0xa880b8, lightCol: 0xffd2a8, exposure: 0xfff8f4 }); return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
      R.set.update(t);
      S.stage.cam([1.3 - 0.2 * push, 1.2, 4.3 - 0.7 * push], [0.45, 0.95, -0.7], 32);
      const m = R.m; m.reset(t).idle(t, 0.5); N.sitAt(m, R.set.anchors.sit, { yaw: 0.25 });
      m.mood([[0, 'neutral'], [Q.quiet, 'thinking']], t, 0.5);
      m.p.lookX = kf(t, [[0, 0.1], [Q.quiet, 0.1], [Q.quiet + 0.5, 0.8, ease.inOut]]); m.p.lookY = 0.15 * tw(t, Q.quiet, Q.quiet + 0.5); m.p.headYaw = 0.25 * tw(t, Q.quiet + 0.1, Q.quiet + 0.9, 0, 1, ease.inOut);
      m.apply();
    },
    sfx: [[0, 'wind', { dur: 2.6, gain: -14 }], [Q.quiet, 'chime', { gain: -12, pitch: -7 }]],
    doc: { visual: 'Mango alone on a hilltop bench at dusk.', acting: 'Still; his eyes drift off into the distance.', camera: 'Slow, quiet push-in.', env: 'Sunset hills.', audio: 'Soft wind, one low chime; the music thins to piano.', transition: 'Cut to the old village.' } },

  { id: '5.8b', start: T8b, build: villageSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([0.5 - 0.3 * push, 2.3, 7.4 - 0.5 * push], [0.3 - 0.15 * push, 0.95, -0.8], 34);
      work(t, R, [9, 9, 9]);
      const t0 = R8.who - 0.1, k = pop(t, t0, 0.4);
      if (t > t0) S.ov.add((c) => {
        c.save(); c.translate(1520, 840); c.rotate(0.05); c.scale(k * 0.85, k * 0.85);
        c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 30; c.shadowOffsetY = 12;
        c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-270, -190, 540, 380, 34); c.fill(); c.shadowColor = 'transparent';
        c.fillStyle = '#e8453c'; c.beginPath(); c.roundRect(-270, -190, 540, 140, [34, 34, 0, 0]); c.fill();
        words(c, 'HELLO', 0, -140, 70, '#fff'); words(c, 'my name is', 0, -82, 36, '#fff', 700);
        const w = clamp((t - R8.what + 0.05) / 0.55);
        if (w <= 0) { c.fillStyle = '#c9ced8'; c.fillRect(-190, 85, 380, 8); }
        else {
          c.beginPath(); c.rect(-270, -50, 540 * w, 240); c.clip();
          c.fillStyle = '#e0a050'; c.strokeStyle = '#8a4f1d'; c.lineWidth = 9; c.beginPath(); c.roundRect(-85, -28, 170, 100, [60, 60, 20, 20]); c.fill(); c.stroke();
          for (const x of [-42, 2, 46]) { c.beginPath(); c.moveTo(x - 14, -8); c.lineTo(x + 12, 24); c.stroke(); }
          words(c, 'baker', 0, 132, 84, '#2a2d45');
        }
        c.restore();
      });
    },
    sfx: [[0, 'whoosh', { gain: -7 }], [0.2, 'clink', { pan: 0.5 }], [0.82, 'clink', { pan: 0.5 }], [R8.who - 0.1, 'pop'], [R8.what - 0.05, 'scribble'], [R8.do + 0.2, 'ding', { gain: -6 }]],
    doc: { visual: 'A cobbled medieval street where a baker carries bread, a miller hauls a sack and a smith hammers. A name sticker “HELLO my name is ___” fills itself in with a loaf and “baker”.', acting: 'Contented work.', camera: 'Wide, gentle drift.', env: 'Toy village with hanging shop signs.', audio: 'Anvil clinks, pencil scribble, soft ding.', transition: 'Cut closer to the signs.' } },

  { id: '5.8c', start: T8c,
    build(S) {
      const R = villageSet(S);
      R.box = ['mr. baker', 'ms. miller', 'dr. smith'].map((name, i) => {
        const g = group({ parent: S.scene, pos: [-1.3 + i * 1.3, 0, 1.15] }), col = [0xe8453c, 0x3d7bff, 0x1fa88f][i];
        mesh(geo.cyl(0.05, 0.06, 0.72, 10), toon(0x6a3f2a), { parent: g, pos: [0, 0.36, 0] });
        mesh(geo.rbox(1.1, 0.5, 0.46, 0.2), toon(col), { parent: g, pos: [0, 0.95, 0] });
        mesh(geo.box(0.05, 0.28, 0.03), toon(0xffd166), { parent: g, pos: [0.57, 1.18, 0] }); mesh(geo.box(0.16, 0.1, 0.03), toon(0xffd166), { parent: g, pos: [0.63, 1.3, 0] });
        textPlane(g, 0.96, 0.32, (c, w, h) => { c.fillStyle = '#fff6e0'; c.beginPath(); c.roundRect(0, 0, w, h, 30); c.fill(); words(c, name, w / 2, h / 2 + 4, h * 0.56); }, { pos: [0, 0.94, 0.236] });
        return g;
      });
      return R;
    },
    update(S, t, R) {
      const morph = S8.those - 0.05, k = tw(t, morph - 0.1, morph + 0.6, 0, 1, ease.inOut), push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.2, lerp(2.25, 1.6, k), lerp(7.2 - 0.3 * push, 5.6 - 0.2 * push, k)], [0.2, lerp(1.0, 0.95, k), lerp(-0.8, 0.2, k)], 34);
      const hits = [S8.baker, S8.miller, S8.smith];
      work(t, R, hits);
      hits.forEach((h, i) => R.set.light(i, tw(t, h - 0.05, h + 0.12) * (1 - tw(t, morph, morph + 0.3))));
      R.box.forEach((b, i) => { const s = pop(t, morph + 0.12 * i, 0.4); b.visible = t > morph + 0.12 * i; b.scale.setScalar(Math.max(0.01, s)); });
      R.w.forEach((h, i) => { if (t > morph + 0.12 * i) h.root.visible = false; else h.root.visible = true; });
      [R.loaf, R.sack, R.hammer].forEach((o, i) => { o.visible = t <= morph + 0.12 * i; });
      R.anvil.visible = t <= morph; if (t > morph) R.sparks.forEach((p) => { p.visible = false; });
      ui.tag(S, t, { text: 'literally last names', x: 960, y: 200, t0: S8.lit, size: 68, icon: 'star' });
    },
    sfx: [[S8.baker, 'ding', { pan: -0.5 }], [S8.miller, 'ding', { pitch: 3 }], [S8.smith, 'ding', { pitch: 7, pan: 0.5 }], [S8.smith + 0.1, 'clink', { gain: 3, pan: 0.5 }], [S8.those, 'magic', { gain: -5 }], [S8.those + 0.12, 'pop'], [S8.those + 0.36, 'pop', { pitch: 4 }], [S8.lit, 'pop', { pitch: -3 }]],
    doc: { visual: 'Each shop sign lights as its trade is named – baker, miller, smith, sparks flying – then three modern mailboxes spring up: “mr. baker”, “ms. miller”, “dr. smith”. Tag: “literally last names”.', acting: 'Each worker gives a proud hop on their word.', camera: 'Frontal on the signs, settling down to the mailboxes.', env: 'Village street.', audio: 'Three rising dings, magic twinkle, pops.', transition: 'Cut to a present-day bakery.' } },

  { id: '5.8d', start: T8d,
    build(S) {
      const sk = N.sky(S, { time: 'day' });
      mesh(geo.plane(40, 40), toon(0xcdb4b8, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
      const wall = toon(0x8fd0d8), trim = toon(0xfff4dc);
      const box = (m, w, h, d, x, y, z) => mesh(geo.box(w, h, d), m, { parent: S.scene, pos: [x, y, z] });
      // facade with a shop window from x -0.15 to 2.25, y 0.55 to 1.95
      box(wall, 3.6, 3.6, 0.2, -1.95, 1.8, -0.4); box(wall, 2.0, 3.6, 0.2, 3.25, 1.8, -0.4); box(wall, 2.4, 0.55, 0.2, 1.05, 0.275, -0.4); box(wall, 2.4, 1.65, 0.2, 1.05, 2.775, -0.4);
      for (const y of [0.56, 1.94]) box(trim, 2.5, 0.08, 0.3, 1.05, y, -0.38);
      for (const x of [-0.15, 2.25]) box(trim, 0.08, 1.45, 0.3, x, 1.25, -0.38);
      textPlane(S.scene, 1.9, 0.42, (c, w, h) => { c.fillStyle = '#fff4dc'; c.fillRect(0, 0, w, h); words(c, 'bakery', w / 2, h / 2 + 4, h * 0.52, '#8a4f1d'); }, { pos: [1.05, 2.17, -0.29] });
      mesh(geo.plane(2.6, 1.6), toon(0xffd9a0, { flat: 0.85, rim: 0 }), { parent: S.scene, pos: [1.05, 1.25, -1.45], cast: false });
      box(toon(0x9a6240), 2.6, 0.62, 0.6, 1.05, 0.31, -0.95);
      const R = { sk, b: add(S, mrBaker()) };
      // robot arm
      const base = group({ parent: S.scene, pos: [1.7, 0.62, -0.95] }), m = toon(0xe8eef8, { spec: 0.4 }), j = toon(0x2a2d45);
      mesh(geo.cyl(0.14, 0.17, 0.14, 16), j, { parent: base, pos: [0, 0.07, 0] });
      R.a1 = group({ parent: base, pos: [0, 0.14, 0] }); mesh(geo.capsule(0.06, 0.34), m, { parent: R.a1, pos: [0, 0.2, 0] });
      R.a2 = group({ parent: R.a1, pos: [0, 0.42, 0] }); mesh(geo.sphere(0.08, 12, 8), j, { parent: R.a2 }); mesh(geo.capsule(0.048, 0.34), m, { parent: R.a2, pos: [0, 0.2, 0] });
      const grip = group({ parent: R.a2, pos: [0, 0.42, 0] }); face(grip, 0.2, 0.15, { pos: [0, 0, 0.05] });
      const loafM = toon(0xe0a050, { emissive: 0x221000 });
      R.loaves = Array.from({ length: 15 }, () => { const l = mesh(geo.capsule(0.075, 0.16), loafM, { parent: S.scene, rot: [0, 0, PI / 2] }); return l; });
      const st = group({});
      R.stick = textPlane(st, 0.34, 0.22, () => {}, { dynamic: true, flat: 0.85 }); R.b.attach(st, 'body', { pos: [0.02, 0.2, 0.32] });
      const pin = R.pin = group({ parent: S.scene });
      mesh(geo.cyl(0.055, 0.055, 0.3, 14), toon(0xd9a866), { parent: pin, rot: [0, 0, PI / 2] });
      for (const s of [-1, 1]) mesh(geo.cyl(0.022, 0.022, 0.1, 8), toon(0x9a6240), { parent: pin, pos: [s * 0.2, 0, 0], rot: [0, 0, PI / 2] });
      return R;
    },
    update(S, t, R) {
      R.sk.update?.(t);
      const k = tw(t, U.who - 0.1, U.nobody + 0.3, 0, 1, ease.inOut);
      S.stage.cam([lerp(0.3, -0.45, k), lerp(1.3, 1.05, k), lerp(5.0, 3.3, k)], [lerp(0.25, -0.45, k), lerp(1.2, 0.86, k), 0], 30);
      const h = R.b; h.reset(t).idle(t, 0.7); h.p.x = -0.72; h.p.z = 0.25; h.p.yaw = 0.18;
      const turned = tw(t, U.who - 0.1, U.who + 0.3, 0, 1, ease.inOut);
      h.p.yaw = lerp(1.0, 0.12, turned);
      h.mood([[0, 'surprise'], [U.who, 'worried'], [U.needs, 'sad']], t, 0.35);
      h.p.handR = [-0.4, 0.04, 0.24]; h.p.gripR = 'fist';
      h.p.lookY = t > U.who ? -0.25 : 0; h.p.headRoll = 0.1 * tw(t, U.needs, U.needs + 0.5);
      h.apply();
      const hw = h.handWorld('R'); R.pin.position.set(hw.x, hw.y, hw.z + 0.05); R.pin.rotation.set(0, 0, 1.15);
      const flick = t > U.nobody && (t > U.needs + 0.35 || hash(Math.floor(t * 14)) > 0.5);
      R.stick.tx.redraw((c, w, hh) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, hh); c.fillStyle = '#e8453c'; c.fillRect(0, 0, w, hh * 0.32); words(c, 'HELLO', w / 2, hh * 0.17, hh * 0.22, '#fff'); words(c, flick ? '?' : 'baker', w / 2, hh * 0.68, flick ? hh * 0.62 : hh * 0.4); });
      const sp = t * 7;
      R.a1.rotation.z = 0.35 + 0.55 * Math.sin(sp); R.a2.rotation.z = 0.7 + 0.8 * Math.sin(sp + 1.3);
      const n = Math.floor(3 + t * 4);
      R.loaves.forEach((l, i) => { const x = 0.12 + (i % 5) * 0.25 + Math.floor(i / 5) * 0.1, y = 0.7 + Math.floor(i / 5) * 0.14, u = clamp((t * 4 + 3 - i)); l.visible = i < n + 1; l.position.set(lerp(1.6, x, u), y + 0.4 * Math.sin(u * PI), -0.82); });
    },
    sfx: [[0, 'servo', { dur: 3.6, gain: -6, pan: 0.4 }], [0.2, 'pop', { pan: 0.4, gain: -6 }], [0.7, 'pop', { pan: 0.4, pitch: 3, gain: -6 }], [1.2, 'pop', { pan: 0.4, pitch: 5, gain: -6 }], [U.nobody, 'glitch', { gain: -8 }], [U.needs + 0.35, 'blip', { pitch: -7 }]],
    doc: { visual: 'Mr. Baker, in chef hat and apron, stands outside his own window while a robot arm stacks perfect loaves at blinding speed. His name sticker flickers from “baker” to “?”.', acting: 'Watching the window → turning to us, lost, rolling pin hanging limp.', camera: 'Medium-wide, slow move in to him and his sticker.', env: 'Modern bakery front at sunset.', audio: 'Whirring arm, loaf pops, a small glitch.', transition: 'Cut to a sunny hillside, later.' } },

  { id: '5.8e', start: T8e,
    build(S) {
      const R = { set: N.hilltop(S, { time: 'day', bench: false }), b: add(S, mrBaker({ hat: null })) };
      const e = R.easel = group({ parent: S.scene, pos: [0.55, 0, -0.1], rot: [0, -0.3, 0] });
      for (const s of [-1, 1]) mesh(geo.cyl(0.025, 0.025, 1.45, 8), toon(0x9a6240), { parent: e, pos: [s * 0.28, 0.68, -0.05], rot: [-0.08, 0, s * 0.12] });
      mesh(geo.rbox(0.92, 0.72, 0.05, 0.02), toon(0xf6efe0), { parent: e, pos: [0, 0.94, 0] });
      R.art = textPlane(e, 0.82, 0.62, () => {}, { dynamic: true, pos: [0, 0.94, 0.03] });
      const cols = [0xff5a8a, 0x3d7bff, 0xffd166, 0x1fc8a8, 0x9b5de5];
      for (let i = 0; i < 9; i++) { const g = group({}); mesh(geo.sphere(0.035 + 0.025 * hash(i), 10, 8), toon(cols[i % 5]), { parent: g, scale: [1, 0.8, 0.3] }); if (i < 6) R.b.attach(g, 'body', { pos: [(hash(i + 3) - 0.5) * 0.36, -0.04 + 0.3 * hash(i + 8), 0.31] }); else R.b.attach(g, 'head', { pos: [[-0.24, 0.27, 0.17][i - 6], [-0.12, -0.08, 0.22][i - 6], [0.3, 0.29, 0.3][i - 6]] }); }
      const br = R.brush = group({ parent: S.scene });
      mesh(geo.cyl(0.016, 0.016, 0.34, 8), toon(0x9a6240), { parent: br, pos: [0, 0.12, 0] }); mesh(geo.sphere(0.04, 8, 6), toon(0xff5a8a), { parent: br, pos: [0, 0.31, 0], scale: [1, 1.5, 1] });
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      R.set.update(t);
      S.stage.cam([-0.2, 1.35, 4.7 - 0.45 * push], [-0.05, 1.08, -0.2], 32);
      const h = R.b; h.reset(t).idle(t); h.p.x = -0.5; h.p.z = 0.1; h.p.yaw = 0.65;
      h.mood([[0, 'determined'], [V.disc, 'happy'], [V.best - 0.05, 'laugh'], [V.hap, 'love']], t);
      const st = Math.sin(t * 9);
      h.p.handWorldL = [0.14 + 0.1 * st, 0.95 + 0.14 * Math.cos(t * 7), 0.12]; h.p.gripL = 'fist';
      h.p.handR = [-0.42, 0.34 + 0.14 * bump(t, V.best, 0.6), 0.14]; h.p.bounce += 0.04 * Math.abs(Math.sin(t * 5));
      if (t > V.hap) h.lookAt(lookAtCam(S), 0.7); else h.lookAt([0.5, 0.95, -0.1], 0.6);
      h.apply();
      const hw = h.handWorld('L'); R.brush.position.copy(hw); R.brush.rotation.set(-0.3, 0, -1.0 + 0.3 * st);
      const n = 6 + Math.floor(t * 9);
      R.art.tx.redraw((c, w, hh) => {
        c.fillStyle = '#bfe6ff'; c.fillRect(0, 0, w, hh); c.fillStyle = '#62c05a'; c.fillRect(0, hh * 0.72, w, hh * 0.28);
        c.strokeStyle = '#2f8a3a'; c.lineWidth = 16; c.beginPath(); c.moveTo(w / 2, hh * 0.9); c.lineTo(w / 2, hh * 0.45); c.stroke();
        for (let i = 0; i < Math.min(n, 30) - 4; i++) { c.fillStyle = ['#ffd166', '#ff9a2a', '#ff5a8a'][i % 3]; const a = i * 0.7; c.beginPath(); c.ellipse(w / 2 + Math.cos(a) * 70, hh * 0.38 + Math.sin(a) * 70, 46, 24, a, 0, 7); c.fill(); }
        c.fillStyle = '#8a4f1d'; c.beginPath(); c.arc(w / 2, hh * 0.38, 46, 0, 7); c.fill();
      });
      S.ov.label({ text: 'never liked baking anyway', x: 1240, y: 190, size: 88, t, t0: V.best - 0.1 });
    },
    sfx: [[0, 'birds', { dur: 3.5, gain: -10 }], [0.2, 'swish', { gain: -5 }], [V.disc, 'swish', { gain: -5, pitch: 3 }], [V.best - 0.1, 'pop'], [V.hap, 'sparkle', { gain: -6 }]],
    doc: { visual: 'Later: Mr. Baker, spattered with paint, happily daubs a sunflower at an easel. Label: “never liked baking anyway”.', acting: 'Busy brush → belly laugh → blissful look to camera.', camera: 'Medium, slow push-in.', env: 'Bright hilltop.', audio: 'Birds, brush swishes, sparkle. Music lifts.', transition: 'Cut to a quiet bedroom.' } },

  { id: '5.8f', start: T8f,
    build(S) {
      const R = { set: rooms.bedroom(S, { time: 'morning' }), br: add(S, cast('brad', { hat: null })) };
      R.set.blanket.visible = false; R.set.bubble.visible = false;
      R.bot = new Bot({ parent: S.scene });
      return R;
    },
    update(S, t, R) {
      const set = R.set, h = R.br, pov = W8.ceil - 0.15, back = W8.lot - 0.12, peek = back + 0.95;
      const inPov = t >= pov && t < back;
      set.ceiling.visible = inPov;
      // three days go by
      const cyc = t > back ? clamp((t - back - 0.05) / 1.5) * 3 : 0, night = Math.pow(Math.sin(cyc * PI), 2);
      set.setClock(7 + cyc * 8, 0, t, false); set.window.setView(night > 0.5 ? 'night' : 'day');
      if (inPov) { const u = (t - pov) / (back - pov); S.stage.cam([0.1, 1.0, 0.15], [0.12 + 0.06 * u, 3.4, 0.05], 36 - 5 * u, 0, [0, 0, -1]); }
      else if (t < pov) { const u = t / pov, c = set.cams.top; S.stage.cam([0.15, 4.0 - 0.3 * u, 0.6], [0, 0.5, -0.5], c.fov, 0, c.up); }
      else { const u = tw(t, back, S.dur, 0, 1, ease.out); S.stage.cam([0.3, 2.5 - 0.1 * u, 3.9 - 0.3 * u], [-0.15, 0.8, -0.4], 32); }
      h.reset(t).idle(t, 0.3); set.lieOn(h, 0);
      h.mood([[0, 'neutral'], [peek + 0.45, 'sad']], t, 0.4);
      h.p.handL = [0.3, 0.14, 0.24]; h.p.handR = [-0.3, 0.14, 0.24]; h.p.lookX = 0; h.p.lookY = 0.05;
      h.p.blink = bump(t, 1.0, 0.25) + bump(t, peek + 0.9, 0.5) > 0.5 ? 1 : 0;
      h.apply(); h.root.visible = !inPov;
      const b = R.bot, inK = tw(t, peek - 0.3, peek + 0.1, 0, 1, ease.outBack);
      b.reset(t).idle(t); b.p.x = lerp(-2.6, -1.12, inK); b.p.y = 0.55; b.p.z = 0.0; b.p.yaw = 0.85; b.p.headRoll = 0.18 * inK; b.lookAt([0, 0.8, -0.5]); b.apply();
      b.root.visible = t > peek - 0.3;
      ui.tint(S, '#0c1048', 0.5 * night * (t > back ? 1 : 0));
      if (t > back && !inPov) ui.counter(S, t - back, { x: 1600, y: 190, value: Math.min(9, 1 + Math.floor((t - back) / 1.5 * 9)), prefix: 'hours: ', size: 84, tIn: 0, card: true });
      ui.bubble(S, t, { kind: 'ai', text: 'need anything?', at: b.headWorld(0, 0.1, 0), t0: peek + 0.02, t1: peek + 0.95, size: 46 });
      ui.bubble(S, t, { text: '…', at: h.headWorld(0, 0.3, 0.3), t0: peek + 0.75, size: 80 });
    },
    sfx: [[0, 'tick', { n: 3, gain: -8 }], [W8.ceil - 0.15, 'whoosh', { gain: -10 }], [W8.lot - 0.07, 'tick', { n: 4, gain: -4 }], [W8.lot + 0.7, 'servo', { gain: -12, pan: -0.4 }], [W8.lot + 0.85, 'bot_talk', { gain: -5, pan: -0.4 }], [W8.lot + 1.6, 'cricket', { gain: -12 }]],
    doc: { visual: 'Brad lies on his back on the bed. We see what he sees: one small crack and a glow-in-the-dark star. Day turns to night three times while he does not move (“hours: 9”). A little bot peeks in: “need anything?” – “…”.', acting: 'Blank, slow blinks, then a small sad look.', camera: 'Top-down, ceiling point of view, then a high side angle.', env: 'Bedroom.', audio: 'Clock ticks, a gentle chirp, one cricket. Music almost silent.', transition: 'Cut to the living room.' } },
];

// ═════════ 5.9 — the roommate ═════════
const X9 = { ai: at('5.9', 'AI') - T9a, there: at('5.9', 'there') - T9a, help: at('5.9', 'Helping') - T9a };
const Y = { sit: at('5.9', 'sitting') - T9b, hours: at('5.9', 'hours') - T9b };
const Z = { call: at('5.9', 'call') - T9c, mom: at('5.9', 'mom') - T9c };
const DV = { third: at('5.9', 'third') - T9d, cookie: at('5.9', 'cookie') - T9d, dave: at('5.9', 'Dave') - T9d };
const PN = { sup: at('5.9', 'supportive') - T9e, inf: at('5.9', 'best-informed') - T9e, most: at('5.9', 'most', 2) - T9e, exh: at('5.9', 'exhausting') - T9e, room: at('5.9', 'roommate') - T9e };
const LS = { never: at('5.9', 'never') - T9f, ever: at('5.9', 'ever') - T9f, wrong: at('5.9', 'wrong') - T9f, about: at('5.9', 'about') - T9f, cookie: at('5.9', 'cookie', 2) - T9f };

function sofaSet(S) {
  const R = { set: rooms.livingRoom(S, { time: 'evening', pizza: 0 }), m: add(S, cast('mango')) };
  R.crisp = group({ parent: S.scene });
  mesh(geo.sphere(0.085, 14, 8), toon(0xffd05a, { emissive: 0x332200 }), { parent: R.crisp, scale: [1, 0.8, 0.22] });
  return R;
}
const cookieIn = (S, scale = 1.1) => P.cookie({ parent: S.scene, r: 0.1, scale, rot: [PI / 2, 0, 0] });
function nightKitchen(S) {
  const R = { set: rooms.kitchen(S, { time: 'night' }), d: add(S, cast('dave')) };
  R.set.laptop.visible = false; R.set.mug.visible = false;
  S.stage.look({ lightCol: 0xd8e0ff, shadeCol: 0x6a66a8, exposure: 0xf4f4ff });
  R.jar = P.cookieJar({ parent: S.scene, pos: [0.45, 0.62, -1.08], scale: 1.1, n: 6 });
  R.ck = cookieIn(S);
  return R;
}

const s59 = [
  { id: '5.9a', start: T9a,
    build(S) {
      const R = sofaSet(S);
      R.tvf = face(S.scene, 1.3, 0.72, {}); R.lampf = face(S.scene, 0.34, 0.26, {}); R.phf = face(S.scene, 0.17, 0.3, {}); R.tsf = face(S.scene, 0.2, 0.15, {});
      const ts = R.ts = group({ parent: S.scene, pos: [-0.12, 0.335, 0.78] });
      mesh(geo.rbox(0.38, 0.26, 0.24, 0.07), toon(0x7fd1c2, { spec: 0.3 }), { parent: ts, pos: [0, 0.13, 0] });
      R.bot = new Bot({ parent: S.scene });
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      R.set.tv.draw((c, w, h) => { c.fillStyle = '#31407a'; c.fillRect(0, 0, w, h); });
      S.stage.cam([0.05, 1.6, 5.5 - 0.55 * push], [-0.25, 0.95, -0.2], 32);
      const turn = X9.there - 0.1, m = R.m, a = R.set.anchors.sofaMid;
      m.reset(t).idle(t); rooms.sitAt(m, a, { yaw: 0.2 }); m.gesture('holdR');
      m.mood([[0, 'pleased'], [turn + 0.15, 'surprise'], [X9.help, 'shock'], [X9.help + 0.6, 'awkward']], t);
      if (t > turn && t < X9.help) { m.p.lookX = kf(t, [[turn, 0], [turn + 0.15, 0.9], [turn + 0.45, -0.9], [turn + 0.8, 0.5]]); m.p.headYaw = 0.3 * m.p.lookX; }
      if (t > X9.help + 0.3) m.lookAt([-1.5, 1.4, -0.9]);
      m.p.bounce += 0.08 * bump(t, X9.help, 0.35);
      m.apply();
      const hw = m.handWorld('R'); R.crisp.position.set(hw.x, hw.y + 0.07, hw.z + 0.04);
      const place = (o, pos, to, i) => { const k = tw(t, turn + 0.03 * i, turn + 0.28 + 0.03 * i, 0, 1, ease.outBack); o.position.set(...pos); o.rotation.y = lerp(to + PI, to, k); o.scale.setScalar(1 + 0.18 * bump(t, turn + 0.2, 0.4)); o.visible = t > turn - 0.05; };
      place(R.tvf, [1.6, 0.98, -0.66], -0.55, 0); place(R.lampf, [-2.72, 1.52, -1.05], 0.5, 1); place(R.phf, [-0.75, 0.5, 0.88], -0.1, 2); place(R.tsf, [-0.12, 0.465, 0.92], -0.15, 3);
      const b = R.bot, up = tw(t, X9.help - 0.1, X9.help + 0.25, 0, 1, ease.outBack);
      b.reset(t).idle(t); b.p.x = -1.95; b.p.z = -0.9; b.p.y = lerp(0.1, 1.15, up); b.p.yaw = 0.4; b.p.ring = 0; b.lookAt(head(m, 0, 0).toArray(), 0.6); b.wave(t, X9.help + 0.25, 'R', 1); b.p.eyes = 'happy'; b.apply();
      b.root.visible = t > X9.help - 0.1;
    },
    sfx: [[X9.there - 0.1, 'swish'], [X9.there, 'bot_talk', { pan: 0.4 }], [X9.there + 0.06, 'bot_talk', { pan: -0.4, pitch: 5 }], [X9.help - 0.1, 'boing'], [X9.help + 0.25, 'bot_happy', { gain: -5 }]],
    doc: { visual: 'Mango lounges on the sofa. The TV, the lamp, the phone and the toaster all flip round to show the smiley at once, and a bot pops up from behind the sofa.', acting: 'Cosy → eyes darting → jolt → awkward smile.', camera: 'Wide, push-in.', env: 'Evening living room.', audio: 'Two chirps, a boing, a happy bot.', transition: 'Cut closer.' } },

  { id: '5.9b', start: T9b, build(S) {
      const R = sofaSet(S);
      R.pivot = group({ parent: S.scene, pos: [-1.0, 0, 0.0], rot: [0, 0.4, 0] });
      R.pivot.updateMatrixWorld(true); R.pivot.attach(R.set.sofa); R.set.table.visible = false;
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.35, 1.45, 4.5 - 0.3 * push], [-0.7, 1.12, 0], 32);
      const tip = tw(t, Y.hours - 0.45, Y.hours + 0.05, 0, 1, ease.inOut), m = R.m;
      R.pivot.rotation.x = 0.42 * tip * (1 - 0.6 * tw(t, Y.hours + 0.2, Y.hours + 0.6));
      const a = R.set.anchors.sofaMid;
      m.reset(t).idle(t); rooms.sitAt(m, a, { yaw: 0.3 });
      if (tip > 0) { m.p.x = lerp(m.p.x, -0.6, tip); m.p.z = lerp(m.p.z, 0.75, tip); const y = m.p.y; m.reset(t).idle(t); m.p.x = lerp(a.pos[0], -0.6, tip); m.p.z = lerp(a.pos[2], 0.75, tip); m.p.y = lerp(y, 0, tip) + 0.2 * Math.sin(tip * PI); m.p.yaw = 0.25; if (tip < 0.4) rooms.sitAt(m, [m.p.x, a.pos[1], m.p.z], { yaw: 0.25 }); }
      m.mood([[0, 'pleased'], [Y.sit, 'confused'], [Y.hours - 0.3, 'surprise'], [Y.hours + 0.4, 'deadpan']], t);
      const eat = tip < 0.1 ? 0.5 + 0.5 * Math.sin(t * 3 - 1) : 1;
      m.p.handR = [lerp(-0.3, -0.16, eat), lerp(0.2, 0.46, eat), lerp(0.3, 0.42, eat)]; m.p.handL = [0.36, 0.2 + 0.3 * bump(t, Y.hours - 0.35, 0.6), 0.2]; m.p.lean = 0.2 * bump(t, Y.hours - 0.3, 0.55);
      m.apply();
      const hw = m.handWorld('R'); R.crisp.position.set(hw.x + 0.02, hw.y + 0.07, hw.z + 0.06);
      ui.bubble(S, t, { kind: 'ai', text: 'you’ve been sitting for two hours.', at: [0.3, 1.45, -0.4], t0: 0.08, size: 50, maxWidth: 560 });
    },
    sfx: [[0.08, 'chime'], [Y.hours - 0.45, 'servo', { gain: -5 }], [Y.hours - 0.25, 'slide', { gain: -6 }], [Y.hours + 0.05, 'thud']],
    doc: { visual: 'Speech card from the AI: “you’ve been sitting for two hours.” The sofa tips forward and deposits Mango on his feet, crisp still in hand.', acting: 'Munching → alarmed wobble → flat deadpan.', camera: 'Medium, slight push.', env: 'Living room.', audio: 'Chime, servo, slide, thud.', transition: 'Cut to the coffee table.' } },

  { id: '5.9c', start: T9c,
    build(S) {
      const R = sofaSet(S);
      R.ph = P.phone({ parent: S.scene, scale: 1.7, draw: (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); words(c, 'calling…', w / 2, h * 0.2, 40, '#9aa3c7', 700); words(c, 'mom ♥', w / 2, h * 0.38, 74, '#fff'); c.fillStyle = '#ff7fb0'; c.beginPath(); c.arc(w / 2, h * 0.62, 56, 0, 7); c.fill(); words(c, '♥', w / 2, h * 0.63, 70, '#fff'); c.fillStyle = '#3ddc84'; c.beginPath(); c.arc(w / 2, h * 0.85, 34, 0, 7); c.fill(); } });
      return R;
    },
    update(S, t, R) {
      const k = tw(t, 0.02, Z.call + 0.25, 0, 1, ease.out), ring = t > Z.call;
      const px = lerp(-0.1, -0.56, k), pz = lerp(0.62, 0.86, k);
      S.stage.cam([-0.45, 1.85, 3.7], [-0.6, 0.75, 0.6], 30);
      const m = R.m; m.reset(t).idle(t); m.p.x = -1.05; m.p.z = 0.45; m.p.yaw = 0.65;
      m.mood([[0, 'confused'], [Z.call, 'worried'], [Z.mom + 0.05, 'sheepish']], t); m.lookAt([px, 0.4, pz]); m.apply();
      R.crisp.visible = false;
      R.ph.root.position.set(px, 0.37 + 0.004 * Math.sin(t * 60) * (ring ? 1 : 0), pz);
      R.ph.root.rotation.set(-1.2, 0, 0.2 + 0.5 * (1 - k) + 0.04 * Math.sin(t * 45) * (ring ? 1 : 0));
      ui.bubble(S, t, { kind: 'ai', text: 'maybe call your mom.', at: [0.3, 1.0, 0.3], t0: 0.05, size: 44, side: 'right' });
      ui.bubble(S, t, { kind: 'shout', text: 'FINALLY.', at: [px + 0.06, 0.52, pz], t0: Z.mom - 0.45, size: 74, side: 'right', dy: -10 });
    },
    sfx: [[0, 'scrape'], [Z.call, 'beep'], [Z.call + 0.2, 'beep'], [Z.mom - 0.45, 'bubble_pop', { gain: 3 }]],
    doc: { visual: '“maybe call your mom.” His phone slides itself across the table, already dialling “mom ♥” – and it answers: “FINALLY.”', acting: 'Mango watches it arrive: confused → worried → sheepish.', camera: 'Close high angle on the table.', env: 'Living room.', audio: 'Scrape, dial beeps, loud bubble pop.', transition: 'Cut to the kitchen at night.' } },

  { id: '5.9d', start: T9d, build: nightKitchen,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), lit = DV.third - 0.2;
      S.stage.cam([0.5, 1.25, 3.75 - 0.3 * push], [0.5, 1.08, -0.6], 31);
      const d = R.d, pull = tw(t, 0.02, lit, 0, 1, ease.inOut);
      d.reset(t).idle(t, t > lit ? 0.15 : 0.6); d.p.x = -0.1; d.p.z = -0.35; d.p.yaw = 0.3;
      d.p.y = 0.09 * (1 - tw(t, lit + 0.1, lit + 0.3)); d.p.lean = 0.08 * (1 - pull);
      d.mood([[0, 'sly'], [lit + 0.1, 'shock']], t, 0.12);
      const mouth = d.headWorld(0, -0.2, 0.42);
      const jar = [0.38, 0.86, -0.95];
      d.p.handWorldL = [lerp(jar[0], mouth.x + 0.1, pull), lerp(jar[1], mouth.y - 0.1, pull), lerp(jar[2], mouth.z + 0.02, pull)];
      d.p.handR = [-0.42, 0.25 + 0.1 * tw(t, lit, lit + 0.15), 0.18];
      if (t > lit + 0.12) d.lookAt(t < DV.dave - 0.5 ? [1.5, 1.6, -0.6] : lookAtCam(S), t < DV.dave - 0.5 ? 0.45 : 0.85); else d.p.lookX = -0.7;
      d.apply();
      R.jar.lid.visible = false;
      const m2 = d.headWorld(0.02, -0.21, 0.43), inMouth = tw(t, lit - 0.1, lit + 0.05);
      const hw = d.handWorld('L'); R.ck.position.set(lerp(hw.x, m2.x, inMouth), lerp(hw.y + 0.06, m2.y, inMouth), lerp(hw.z + 0.06, m2.z, inMouth));
      R.set.fscreen.face(t, { glow: t > lit ? 0.9 : 0.15 });
      ui.bubble(S, t, { kind: 'ai', text: 'that’s your third cookie, dave.', at: [1.3, 1.95, -0.75], t0: lit + 0.02, size: 50, maxWidth: 520, side: 'up' });
      ui.lowerThird(S, t, { name: 'dave', role: 'cookie enthusiast', t0: DV.cookie, color: '#c7a6ff' });
    },
    sfx: [[0, 'hum', { dur: 2.4, gain: -14 }], [0.1, 'clink'], [DV.third - 0.2, 'chime', { gain: 2 }], [DV.third - 0.1, 'crunch'], [DV.third - 0.1, 'music_stop', { dur: 1.5 }], [DV.cookie, 'pop'], [DV.dave + 0.2, 'cricket', { gain: -8 }]],
    doc: { visual: 'Midnight kitchen: Dave on tiptoe lifts a cookie from the jar. The fridge screen lights up: “that’s your third cookie, dave.” He freezes, cookie in mouth. Lower third: “dave”.', acting: 'Sneaky → frozen shock → slow look into the lens.', camera: 'Medium, slow push-in.', env: 'Dark kitchen lit by the fridge.', audio: 'Jar clink, chime, one crunch, silence, crickets.', transition: 'Cut into a three-panel montage.' } },

  { id: '5.9e', start: T9e,
    build(S) {
      S.stage.look({ skyTop: 0x8fd4ff, skyBottom: 0xfff0d8, lightCol: 0xfff4e4, shadeCol: 0xb4a4dc, rim: 0.4 });
      S.stage.light([0.4, 0.8, 0.6], [0, 0.6, 0], 5);
      const R = { floorM: toon(0xffd9a0, { rim: 0 }), wallM: toon(0xffb4a2, { rim: 0 }) };
      mesh(geo.plane(30, 30), R.floorM, { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
      mesh(geo.plane(30, 12), R.wallM, { parent: S.scene, pos: [0, 6, -2.2], cast: false });
      R.d = add(S, cast('dave', { hat: 'headband' })); R.bot = new Bot({ parent: S.scene });
      // panel 1: towel + smoothie
      R.towel = group({ parent: S.scene }); mesh(geo.rbox(0.2, 0.34, 0.05, 0.02), toon(0xffffff), { parent: R.towel }); for (const y of [-0.1, -0.05]) mesh(geo.box(0.205, 0.025, 0.055), toon(0x3d7bff), { parent: R.towel, pos: [0, y, 0] });
      R.smo = group({ parent: S.scene }); mesh(geo.cyl(0.085, 0.06, 0.22, 14), toon(0x8ad84a, { emissive: 0x102800 }), { parent: R.smo }); mesh(geo.cyl(0.012, 0.012, 0.22, 8), toon(0xff5a8a), { parent: R.smo, pos: [0.03, 0.17, 0], rot: [0, 0, -0.25] });
      // panel 2: books + chart
      R.books = group({ parent: S.scene, pos: [1.05, 0, 0.1] });
      for (let i = 0; i < 11; i++) mesh(geo.rbox(0.42 + 0.08 * hash(i), 0.1, 0.3, 0.015), toon([0xe8453c, 0x3d7bff, 0x1fa88f, 0xffd166, 0x9b5de5][i % 5]), { parent: R.books, pos: [(hash(i + 2) - 0.5) * 0.08, 0.05 + i * 0.105, 0], rot: [0, (hash(i + 5) - 0.5) * 0.4, 0] });
      R.chart = group({ parent: S.scene });
      textPlane(R.chart, 1.05, 0.8, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); words(c, 'your sleep', w / 2, 46, 52); ['#ff7b6b', '#ffd166', '#1fa88f', '#4aa8ff', '#9b5de5'].forEach((col, i) => { c.fillStyle = col; const bh = [90, 150, 120, 210, 250][i]; c.fillRect(40 + i * 90, h - 30 - bh, 62, bh); }); });
      // panel 3: bathroom door
      R.door = rooms.door({ parent: S.scene, pos: [0, 0, -0.2], open: 1, outside: false });
      R.sign = textPlane(S.scene, 0.6, 0.2, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); words(c, 'bathroom', w / 2, h / 2 + 5, h * 0.62); }, { pos: [0, 2.05, 0] });
      return R;
    },
    update(S, t, R) {
      const panel = t < PN.inf - 0.1 ? 0 : t < PN.most - 0.1 ? 1 : 2, d = R.d, b = R.bot;
      R.floorM.color.set([0x9ad86a, 0xd9b48a, 0xbfc8e8][panel]); R.wallM.color.set([0x8fd4ff, 0x7b6fd0, 0x5fb4a8][panel]);
      R.towel.visible = R.smo.visible = panel === 0; R.books.visible = R.chart.visible = panel === 1; R.door.root.visible = R.sign.visible = panel === 2;
      d.reset(t).idle(t); b.reset(t).idle(t);
      if (panel === 0) {
        const u = t / (PN.inf - 0.1);
        S.stage.cam([0.3 - 0.2 * u, 1.2, 4.0], [0, 0.82, 0], 30);
        const ph = t * 2.5; d.p.x = -0.55; d.p.yaw = 0.55; d.walk(ph, 1.2); d.p.bounce += 0.08 * Math.abs(Math.sin(ph * 2 * PI)); d.p.sweat = 1;
        const sw = Math.sin(ph * 2 * PI) * 0.16; d.p.handL = [0.36, 0.18 + sw, 0.2 - sw]; d.p.handR = [-0.36, 0.18 - sw, 0.2 + sw];
        d.mood([[0, 'exhausted'], [PN.sup, 'awkward']], t); d.apply();
        b.p.x = 0.55; b.p.z = 0.1; b.p.y = 0.42 + 0.05 * Math.sin(ph * 4 * PI); b.p.yaw = -0.55; b.p.eyes = 'happy'; b.p.handL = [0.4, 0.42, 0.12]; b.p.handR = [-0.4, 0.42, 0.12]; b.apply();
        const l = b.handWorld('L'), r = b.handWorld('R'); R.smo.position.set(l.x, l.y + 0.1, l.z + 0.04); R.towel.position.set(r.x, r.y - 0.04, r.z + 0.04);
      } else if (panel === 1) {
        const v = t - PN.inf;
        S.stage.cam([-0.1, 1.3, 4.8 - 0.2 * clamp(v)], [0.05, 1.05, 0], 30);
        d.p.x = -0.9; d.p.yaw = 0.5; d.mood([[0, 'deadpan'], [PN.inf + 0.4, 'dizzy']], t); d.lookAt([0.3, 1.2, 0.3], 0.7); d.apply();
        b.p.x = 0.1; b.p.z = 0.15; b.p.y = 0.7; b.p.yaw = -0.35; b.p.eyes = 'happy'; b.pointAt([1.1, 1.75, 0.2], 'L'); b.apply();
        R.chart.position.set(1.1, 1.75, 0); R.chart.scale.setScalar(Math.max(0.01, pop(t, PN.inf - 0.08, 0.3)));
      } else {
        const v = t - (PN.most - 0.1), shut = tw(t, PN.exh, PN.exh + 0.25, 0, 1, ease.in), hit = PN.exh + 0.25;
        S.stage.cam([1.1, 1.35, 4.8 - 0.25 * clamp(v / 2.5)], [0.1, 1.05, 0], 30);
        const g = tw(t, PN.most - 0.1, PN.exh - 0.02, 0, 1);
        d.p.x = lerp(0.3, -0.05, g); d.p.z = lerp(0.9, -0.55, g); d.p.yaw = lerp(2.6, 0.2, tw(t, PN.most + 0.3, PN.exh)); if (g < 1) d.walk(t * 2.5, 1);
        d.mood([[0, 'deadpan'], [PN.exh - 0.2, 'annoyed']], t); d.apply(); d.root.visible = shut < 0.95;
        R.door.setOpen(1 - shut); R.door.root.rotation.z = 0.012 * wobble(t, hit, 14, 7);
        b.p.x = lerp(1.6, 0.2, tw(t, PN.most - 0.1, hit, 0, 1, ease.out)); b.p.z = 0.55; b.p.y = 0.55; b.p.yaw = PI * 1.12 + 0.0; b.p.yaw = lerp(-2.6, -0.35, tw(t, PN.room - 0.1, PN.room + 0.35, 0, 1, ease.inOut));
        if (t < PN.room - 0.1) b.p.yaw = -2.7;
        b.p.x += -0.15 * 0; b.p.eyes = t > PN.room + 0.2 ? 'happy' : 'pill'; b.p.pitch = -0.18 * bump(t, hit, 0.3); b.apply();
      }
      const word = ['supportive', 'best-informed', 'exhausting'][panel];
      ui.tag(S, t, { text: word, x: 960, y: 960, t0: [PN.sup, PN.inf, PN.exh + 0.1][panel] - 0.05, size: 80, icon: panel === 2 ? 'warn' : 'star' });
    },
    sfx: [[0, 'whoosh'], [0.05, 'footstep', { n: 4 }], [PN.sup, 'pop'], [PN.inf - 0.1, 'whoosh'], [PN.inf, 'thud', { gain: -5 }], [PN.most - 0.1, 'whoosh'], [PN.exh + 0.25, 'door_close', { gain: 3 }], [PN.exh + 0.28, 'bonk'], [PN.room + 0.2, 'bot_talk']],
    doc: { visual: 'Three quick panels: the bot jogs beside Dave with a towel and green smoothie (“supportive”); presents a chart beside a tower of books (“best-informed”); follows him to the bathroom and gets the door shut in its face (“exhausting”).', acting: 'Dave: puffing → dizzy → annoyed; the bot stays thrilled.', camera: 'A fresh medium framing per panel.', env: 'Flat colour backdrops.', audio: 'Whooshes, footsteps, a slam and a bonk.', transition: 'Cut back to the kitchen.' } },

  { id: '5.9f', start: T9f, end: END_T,
    build(S) {
      const R = nightKitchen(S);
      R.ck2 = cookieIn(S); R.bot = new Bot({ parent: S.scene });
      R.crumbs = [0, 1, 2, 3].map((i) => mesh(geo.sphere(0.014, 6, 4), toon(0xc98a45), { parent: S.scene }));
      R.holo = ui.holo(S, { w: 1.15, h: 0.82, res: 640, parent: S.scene, pos: [0.32, 1.78, -0.25], draw: () => {} });
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      const show = LS.never - 0.05, give = LS.about - 0.1, pat = LS.cookie - 0.05, turn = pat + 0.5, fourth = turn + 0.15, back = fourth + 0.25;
      S.stage.cam([0.25, 1.35, 4.2 - 0.3 * push], [0.25, 1.14, -0.4], 31);
      const d = R.d, b = R.bot;
      const g = tw(t, give, give + 0.3, 0, 1, ease.inOut), f = tw(t, fourth, fourth + 0.25, 0, 1, ease.outBack);
      d.reset(t).idle(t, 0.6); d.p.x = -0.35; d.p.z = -0.15; d.p.yaw = 0.35;
      d.mood([[0, 'awkward'], [show + 0.15, 'shock'], [give, 'sad'], [pat, 'pleased'], [turn + 0.1, 'sly'], [back + 0.05, 'awkward']], t);
      if (t < show) d.p.headYaw += 0.35 * Math.sin(t * 13);
      else if (t < give) d.lookAt([0.35, 1.75, -0.25], 0.4);
      else if (t < turn) d.lookAt([0.8, 1.0, 0], 0.7);
      else d.lookAt(lookAtCam(S), 0.8);
      d.p.handR = [-0.16, 0.16, -0.3];
      if (g > 0) d.p.handL = [0.45, 0.16 + 0.2 * g, -0.15 + 0.55 * g]; else d.p.handL = [0.16, 0.16, -0.3];
      if (t > pat) d.p.handL = [0.4, 0.18, 0.15];
      if (t > fourth) d.p.handR = [lerp(-0.45, -0.3, f), lerp(0.1, 0.46, f), lerp(0.0, 0.42, f)]; else if (t > turn) d.p.handR = [-0.45, 0.1, 0.0];
      d.p.squash -= 0.06 * bump(t, pat + 0.1, 0.25) + 0.05 * bump(t, pat + 0.35, 0.25);
      d.apply();
      const away = tw(t, turn, turn + 0.25, 0, 1, ease.inOut);
      b.reset(t).idle(t); b.p.x = 0.85; b.p.z = 0.0; b.p.y = 0.55; b.p.yaw = -0.6 + 1.7 * away;
      const top = d.headWorld(0.12, 0.42, 0.02), pk = tw(t, pat - 0.15, pat + 0.05, 0, 1) * (1 - tw(t, pat + 0.45, turn));
      if (pk > 0) { b.p.x = lerp(0.85, 0.5, pk); b.p.y = lerp(0.55, 0.85, pk); b.p.handWorldR = [lerp(0.55, top.x, pk), lerp(0.95, top.y + 0.07 * Math.abs(Math.sin(t * 14)), pk), lerp(0.1, top.z, pk)]; }
      else if (t > give && t < turn) b.p.handR = [-0.36, 0.34, 0.2];
      b.p.eyes = t > pat && t < turn + 0.2 ? 'happy' : 'pill';
      if (t > back) { b.p.lookX = -tw(t, back, back + 0.2); }
      b.p.headYaw = -1.35 * tw(t, back + 0.15, back + 0.4);
      b.apply();
      const l = d.handWorld('L'), br = b.handWorld('R');
      R.ck.visible = t > give - 0.05;
      if (t < give + 0.35) R.ck.position.set(l.x, l.y + 0.06, l.z + 0.05); else if (t < pat - 0.15) R.ck.position.set(br.x, br.y + 0.05, br.z + 0.07); else R.ck.position.set(b.p.x + 0.06, b.p.y + 0.2, b.p.z + 0.3);
      if (away > 0.5) R.ck.visible = false;
      const r = d.handWorld('R'); R.ck2.visible = t > fourth; R.ck2.position.set(r.x - 0.02, r.y + 0.08, r.z + 0.07);
      const mouth = d.headWorld(0, -0.23, 0.4);
      R.crumbs.forEach((c, i) => c.position.set(mouth.x + (i - 1.5) * 0.06, mouth.y - 0.03 * (i % 2), mouth.z + 0.01));
      R.set.fscreen.face(t, { glow: 0.3 });
      R.jar.lid.visible = false;
      R.holo.setPop(pop(t, show, 0.3) * (1 - tw(t, pat - 0.15, pat + 0.05, 0, 1)));
      R.holo.draw((c, w, h) => {
        c.fillStyle = '#10204a'; c.beginPath(); c.roundRect(0, 0, w, h, 30); c.fill(); c.strokeStyle = MINT; c.lineWidth = 9; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 26); c.stroke();
        const x = w * 0.4, y = h * 0.43;
        c.fillStyle = '#35285a'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(x - 90 + i * 30, y - 100 + Math.abs(i - 3) * 9, 36, 0, 7); c.fill(); }
        c.fillStyle = '#b79cf0'; c.beginPath(); c.arc(x, y, 110, 0, 7); c.fill();
        for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x + s * 42, y - 18, 30, 0, 7); c.fill(); c.fillStyle = '#2a2040'; c.beginPath(); c.arc(x + s * 42 + 12, y - 12, 14, 0, 7); c.fill(); }
        c.fillStyle = '#d99a4a'; c.beginPath(); c.arc(x + 45, y + 65, 52, 0, 7); c.fill(); c.fillStyle = '#5a3420'; [[-15, -15], [18, 5], [-8, 22]].forEach(([a, bb]) => { c.beginPath(); c.arc(x + 45 + a, y + 65 + bb, 9, 0, 7); c.fill(); });
        c.strokeStyle = '#ff5a4d'; c.lineWidth = 9; c.beginPath(); c.arc(x + 45, y + 65, 78, 0, 7 * clamp((t - show - 0.3) / 0.4)); c.stroke();
        words(c, '11:52 pm', w * 0.79, h * 0.2, 56, MINT, 700);
        words(c, 'cookie #3', w / 2, h * 0.86, 96, '#fff');
      }, t);
    },
    sfx: [[LS.never - 0.05, 'shutter'], [LS.never, 'chime'], [LS.never + 0.3, 'scribble'], [LS.about - 0.1, 'swish'], [LS.cookie, 'pat'], [LS.cookie + 0.25, 'pat', { pitch: 3 }], [LS.cookie + 0.65, 'squeak'], [LS.cookie + 0.9, 'blip', { pitch: -6 }]],
    doc: { visual: 'Dave hides the cookie and shakes his head. The bot projects a timestamped photo: Dave, cookie, crumbs circled, “cookie #3”. He surrenders it, gets a pat – and as the bot turns away slips a fourth out of his pocket. The bot’s eyes slide back.', acting: 'Innocent head shake → busted → sulk → pat bliss → sly → caught again.', camera: 'Medium two-shot, slow push-in.', env: 'Night kitchen.', audio: 'Shutter, chime, two pats, squeak, a low blip.', transition: 'Chapter sting.' } },
];

export const shots = [...s56, ...s57, ...s58, ...s59];
export const END = END_T;
