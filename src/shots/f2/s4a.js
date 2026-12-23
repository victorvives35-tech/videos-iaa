// SECTION 4 (first half) · beats 4.1 – 4.4 · the world was never quiet, the dawn chorus, squirrel & seagull, prairie dogs
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow } from '../../engine/core.js';
import { at, bs, be, section } from '../../engine/timeline2.js';
import { cast, extra } from '../../engine/cast.js';
import { Cat, Pigeon } from '../../engine/animals.js';
import { Bird, birdBranch, fry, fries } from '../../engine/birds.js';
import { Squirrel, PrairieDog, acorn, acornPile, burrow } from '../../engine/wild.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as city from '../../engine/city.js';
import * as N from '../../engine/nature.js';
import * as props from '../../engine/props.js';
import * as petkit from '../../engine/petkit.js';
import * as stages from '../../engine/stages.js';

const PI = Math.PI, INK = '#141a33', FONT = 'Inter, sans-serif';
const START = section(4).sting.end, END_T = bs('4.5') - 0.3;

// ───────── small helpers ─────────
/** a hand-held phone: raise k 0 (hip) … 1 (up toward the birds) */
const HAND_LO = [-0.34, 0.1, 0.3], HAND_HI = [-0.5, 0.62, 0.22];
const phoneHand = (h, k) => { h.p.handR = HAND_LO.map((v, i) => lerp(v, HAND_HI[i], k)); h.p.elbowR = [-1, -0.7, 0]; h.p.gripR = 'fist'; };
const givePhone = (h) => { const ph = props.phone({ color: 0xf4f6ff }); h.attach(ph.root, 'handR', { pos: [0, 0.1, 0.05], rot: [-0.12, 0.35, 0.12], scale: 1.35 }); return ph; };
const paintLive = (ph, t, o) => ph.redraw((c, w, h) => tr.drawLive(c, w, h, { from: 'bird', state: 'listening', t: Math.max(0, t), ...o }));
/** one swarm of sounds: words while the phone is up, plain notes while it is down. items: [text, anchor, t0] */
const NOTES = ['♪', '♫', '♪ ♪', '♬', '♩'], NCOL = ['#ffd75e', '#ffffff', '#ff9ecb', '#8fd0ff'];
const words = (S, t, items, t0, t1, o = {}) => items.forEach(([text, a, d = 0], i) => { const s = Math.max(t0, d) + (o.stagger || 0) * i; if (t >= s && t < t1 + 0.2) tr.say(S, t, { text, from: 'bird', at: a, t0: s, t1, size: 38, decode: 0, chip: false, seed: i + 1, ...o.say }); });
const notes = (S, t, items, t0, t1) => items.forEach(([, a], i) => { if (t >= t0 && t < t1 + 0.2) tr.raw(S, t, { text: NOTES[i % 5], at: a, t0, t1, size: 66, color: NCOL[i % 4], seed: i + 1 }); });
/** notes drifting up from world points, endlessly */
const drift = (S, t, pts, { shake = 0, per = 1.9, size = 58, t1 = 1e9 } = {}) => pts.forEach((p, i) => {
  const off = hash(i * 3.1) * per, k = Math.floor((t + off) / per), u = t + off - k * per; if (t > t1) return;
  const j = shake * 0.09;
  tr.raw(S, u, { text: NOTES[(i + k) % 5], at: [p[0] + 0.12 * Math.sin(u * 2 + i) + j * Math.sin(t * 47 + i * 2), p[1] + 0.2 + u * 0.42 + j * Math.cos(t * 53 + i), p[2] + 0.15], t0: 0, t1: per - 0.25, size, color: NCOL[(i + k) % 4], seed: i + 1 });
});

// ───────── 4.1 — “Because the app keeps updating… you just didn't speak the language.” ─────────
const T41a = START, T41b = at('4.1', 'Then') - 0.14, T41c = at('4.1', 'and you') - 0.12, T41d = at('4.1', 'You just') - 0.12;
const A = { birds: at('4.1', 'Birds') - T41a, sq: at('4.1', 'Squirrels') - T41a, pig: at('4.1', 'Pigeons') - T41a };
const B = { out: at('4.1', 'step') - T41b, on: at('4.1', 'switched') - T41b };
const C = { up: 0.12, first: 0.3, real: at('4.1', 'realize') - T41c, close: at('4.1', 'never') - T41c - 0.1, quiet: at('4.1', 'quiet') - T41c };
const D = [0.42, 1.0, 1.55, 2.05];                                   // down, up, down, up

const SLIPPERS = { shoe: 0xff8fb8, sole: 0xffe3ee };
function street(S) {
  const R = { set: city.mangoStreet(S, { time: 'day' }), m: cast('mango', SLIPPERS), mug: props.mug({ color: 0xffd75e }) };
  S.scene.add(R.m.root); R.ph = givePhone(R.m); R.set.house.setOpen(1);
  R.set.screens.forEach((s) => s.show({ blink: 1 }));
  R.birds = [['bluebird', 3.1, 0.02, 3.9], ['robin', -2.7, 0.0, 4.4], ['finch', 1.6, 0, 4.4], ['sparrow', -0.15, 1.02, 4.4]].map(([kind, x, y, z], i) => new Bird({ kind, lod: 1, seed: i + 3, parent: S.scene, pos: [x, y || 0.72, z], scale: 2 }));
  R.drops = [...Array(9)].map(() => mesh(geo.sphere(0.028, 8, 6), toon(0x6b3f28), { parent: S.scene, cast: false }));
  return R;
}
const holdMug = (R, t, tilt = 0) => { R.m.p.handL = [0.33, 0.2, 0.34]; R.m.p.elbowL = [1, -0.7, 0]; R.m.p.gripL = 'fist'; R.m.attach(R.mug.root, 'handL', { pos: [0.02, 0.05, 0.08], rot: [0, 0, -tilt], scale: 1.35 }); R.mug.update(t); };
/** the forgotten coffee runs out of the tilted mug */
const pour = (R, t, k) => { const p = R.m.handWorld('L'); R.drops.forEach((d, i) => { const u = ((t * 1.7 + i / 9) % 1); d.visible = k > 0.35; d.position.set(p.x + 0.16 + 0.05 * u, p.y + 0.02 - 0.75 * u * u, p.z + 0.08); d.scale.set(1, 1 + 1.4 * u, 1); }); };
const flock = (R, t) => R.birds.forEach((b, i) => { b.reset(t).idle(t); b.p.sing = clamp(Math.sin(t * 4 + i * 1.7) * 2); b.p.hop = 0.05 * Math.max(0, Math.sin(t * 9 + i)); b.apply(); });
const SHOUTS = [['mine!', [3.4, 3.1, 1.2]], ['hey!', [-5.6, 4.4, 0.6]], ['food!', [1.4, 0.9, 0.6]], ['danger!', [-1.2, 4.4, 0.4]], ['hello?', [3.1, 1.6, 5.3]], ["who's that?", [-3.7, 1.0, 0.8]], ['get off!', [2.3, 2.5, 1.4]], ['morning!', [-0.15, 1.35, 4.4]],
  ['mine!', [-4.7, 3.5, 1.0]], ['hey!', [3.4, 0.9, 4.4]], ['food!', [-3.4, 0.9, 4.4]], ['hello?', [0.5, 3.6, 0.6]], ['danger!', [4.0, 2.4, 1.4]], ['get off!', [-3.0, 4.0, 0.3]], ["who's that?", [1.6, 1.9, 1.0]], ['morning!', [-5.2, 2.1, 1.6]],
  ['mine!', [1.0, 4.2, 0]], ['mine!', [-4.2, 5.0, 0]], ['hey!', [4.0, 1.5, 3]], ['food!', [-2.9, 2.0, 1.2]], ['hello?', [3.2, 2.1, 2.2]], ['danger!', [-4.6, 0.7, 3.4]]];
const NEAR = [['mine!', [330, 330]], ["who's that?", [1530, 380]], ['food!', [300, 640]], ['danger!', [1560, 680]], ['get off!', [560, 250]], ['hey!', [1240, 235]], ['hello?', [430, 900]], ['morning!', [1480, 930]]];

const s41 = [
  { id: '4.1a', start: T41a,
    build(S) {
      const R = { room: rooms.livingRoom(S, { time: 'day', pizza: 0 }), m: cast('mango', SLIPPERS), cat: new Cat() }; S.scene.add(R.m.root, R.cat.root); R.ph = givePhone(R.m);
      const st = R.room.anchors.stand; R.o = st.pos || st;
      R.card = ui.screenCard(S, { px: 520, py: 545, pw: 520, ph: 880, dist: 2.6, bob: 5, res: 520, draw: () => {} });
      return R;
    },
    update(S, t, R) {
      const [x, y, z] = R.o, push = tw(t, 0, S.dur, 0, 1, ease.out), hit = [A.birds, A.sq, A.pig];
      S.stage.cam([x + 0.1, 1.25, z + 4.9 - 0.35 * push], [x - 0.35, 0.98, z], 30);
      R.room.update?.(t);
      const m = R.m; m.reset(t).idle(t); m.p.x = x + 0.35; m.p.y = y || 0; m.p.z = z; m.p.yaw = -0.35;
      m.mood([[0, 'bored'], [0.9, 'confused'], [A.birds, 'happy'], [A.sq, 'surprise'], [A.pig, 'confused'], [A.pig + 0.55, 'wow']], t);
      m.p.handR = [-0.24, 0.16, 0.44]; m.p.elbowR = [-1, -0.7, 0]; m.p.gripR = 'fist'; m.p.lookX = -0.35; m.p.lookY = -0.25; m.p.headPitch += 0.08;
      hit.forEach((h) => { m.p.bounce += 0.035 * bump(t, h, 0.3); m.p.headRoll += 0.05 * wobble(t, h, 4, 5); }); m.apply();
      const c = R.cat; c.reset(t).idle(t); c.p.x = x + 1.12; c.p.z = z + 0.25; c.p.yaw = -0.35;
      c.express(t > A.birds && t < A.pig + 0.5 ? 'judging' : 'smug'); c.p.headYaw = kf(t, [[0, 0.2], [A.birds + 0.25, 0.2], [A.birds + 0.6, -0.45], [A.pig + 0.3, -0.45], [A.pig + 0.75, 0.3]]); c.p.lidU = 0.4 - 0.3 * tw(t, A.birds + 0.2, A.birds + 0.4) + 0.55 * bump(t, A.pig + 0.8, 0.6); c.apply();
      R.card.update(t, pop(t, 0.12, 0.35) * (1 + 0.02 * hit.reduce((a, h) => a + bump(t, h, 0.25), 0)), (g, w, h) => {
        if (t < A.birds - 0.1) return tr.drawUpdate(g, w, h, { title: 'now speaks: birds', pct: clamp(t / (A.birds - 0.25)), note: 'and that was just tuesday' });
        const items = [['birds', A.birds], ['squirrels', A.sq], ['pigeons', A.pig]].filter(([, k]) => t > k - 0.3).map(([name, k]) => ({ name, state: t < k + 0.12 ? 'loading' : 'ok' }));
        tr.drawLangs(g, w, h, { items: ['dogs', 'cats', ...items], t, title: 'languages' });
      });
      paintLive(R.ph, t);
    },
    sfx: [[0.1, 'pop'], [0.35, 'tr_think', { dur: 1.8, gain: -4 }], [A.birds + 0.12, 'blip'], [A.birds + 0.14, 'tweet', { gain: -6 }], [A.sq + 0.12, 'blip', { pitch: 2 }], [A.sq + 0.16, 'squirrel', { gain: -6 }], [A.pig + 0.12, 'blip', { pitch: 4 }], [A.pig + 0.16, 'pigeon', { gain: -5 }]],
    doc: { visual: 'A giant phone screen fills up: an update bar, then the language list grows – birds, squirrels, pigeons – each ticking in with a pictogram and a check. Mango scrolls beside it, Duchess sits next to him.', acting: 'Mango goes from bored to wow, a little bounce per tick; Duchess turns to the phone at “birds”, very interested, then turns away at “pigeons”.', camera: 'Medium two-shot with the screen on the left, slow push-in.', env: 'Mango’s living room by day.', audio: 'Decoding ticks, three rising blips with a tweet, a chatter and a coo.', transition: 'Hard cut outside on “Then”.' } },
  { id: '4.1b', start: T41b, build: street,
    update(S, t, R) {
      const c = R.set.cams.door, push = tw(t, 0, S.dur, 0, 1, ease.out), m = R.m;
      S.stage.cam([-0.1 - 0.2 * push, 1.35, 4.15 - 0.35 * push], [-0.85, 1.22, 0.4], 38);
      R.set.update(t); R.set.house.setOpen(tw(t, 0.05, 0.6, 0, 1, ease.outBack));
      m.reset(t).idle(t); m.p.y = 0.24; m.walkBetween(t, 0.45, 1.45, [-1.2, -0.35], [-1.2, 0.7], { cycles: 1.5 }); m.p.yaw = 0.15;
      m.mood([[0, 'sleepy'], [B.out + 0.4, 'pleased'], [B.on, 'happy']], t); phoneHand(m, 0.05); holdMug(R, t);
      m.p.headRoll += 0.1 * Math.sin(t * 1.6); if (t > B.on - 0.1) { m.p.lookX = -0.5; m.p.lookY = -0.6; m.p.headPitch += 0.12; m.p.headYaw -= 0.2; }
      m.apply(); pour(R, t, 0); flock(R, t); paintLive(R.ph, t, { state: 'listening' });
      drift(S, t, [[3.0, 1.5, 1.2], [1.4, 0.9, 1.0], [-3.2, 1.5, 0.8], [2.2, 2.4, 0.6]], { per: 2.3 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.05, 'door_open'], [0.1, 'birds', { dur: 3 }], [0.65, 'footstep', { gain: -4 }], [1.1, 'footstep', { gain: -4 }], [B.on, 'tr_listen', { gain: -4 }]],
    doc: { visual: 'The front door swings open; Mango in pink slippers steps onto the porch with a mug and his phone. Plain notes drift out of the trees.', acting: 'Sleepy shuffle, a contented sway, then he glances down at the phone as it switches on.', camera: 'Medium shot of the porch from the side, slow push-in.', env: 'Candy-coloured street, morning.', audio: 'Door, slippers, distant birdsong, the app’s listening bloop.', transition: 'Cut on “and” to the wide.' } },
  { id: '4.1c', start: T41c, build: street,
    update(S, t, R) {
      const m = R.m, close = t >= C.close, u = tw(t, 0, C.close, 0, 1, ease.out), tilt = tw(t, C.real - 0.1, C.real + 0.5, 0, 1.25, ease.inOut);
      if (!close) S.stage.cam([-0.5, 2.0, 9.3 - 0.5 * u], [-0.55, 1.95, 0.5], 38); else S.stage.cam([-1.05, 1.3, 6.9 - 0.18 * (t - C.close)], [-1.15, 0.92, 2.8], 27);
      R.set.update(t + 3); m.reset(t).idle(t); m.p.x = -1.15; m.p.y = 0.02; m.p.z = 2.8;
      m.p.yaw = close ? 0.12 * Math.sin(t * 9) : tw(t, 0.45, C.close - 0.05, 0.3, 0.3 - PI * 2, ease.inOut);
      m.mood([[0, 'happy'], [C.first + 0.15, 'confused'], [C.real, 'surprise'], [C.close, 'shock']], t, 0.12);
      phoneHand(m, tw(t, 0.02, 0.3, 0, 1, ease.outBack)); holdMug(R, t, tilt); m.p.lookY = 0.5; m.p.tuft = 0.5 * wobble(t, C.first, 5, 2);
      if (!close) m.walk(t * 2.4, 0.5); else { m.p.lookX = Math.sin(t * 11); m.p.headYaw += 0.25 * Math.sin(t * 7); m.p.squash = 0.98 + 0.02 * Math.sin(t * 30); }
      m.apply(); pour(R, t, tilt); flock(R, t); paintLive(R.ph, t, { state: 'result', text: '!!!' });
      // one after the other, faster and faster
      if (!close) SHOUTS.forEach(([text, a], i) => tr.say(S, t, { text, from: 'bird', at: a, t0: C.first + (C.close - C.first - 0.15) * Math.pow(i / 22, 0.55), size: 40 + 8 * hash(i), decode: 0, chip: false, seed: i }));
      else words(S, t, NEAR, C.close - 0.3, 1e9, { stagger: 0.05 });
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.15 });
    },
    sfx: [[0, 'chorus', { dur: 2.9, gain: 2 }], [0.05, 'swish', { gain: -6 }], ...[0, 1, 2, 4, 6, 9, 12, 16].map((i) => [C.first + (C.close - C.first - 0.15) * Math.pow(i / 22, 0.55), 'tr_ding', { gain: -9, pan: (i % 3 - 1) * 0.5, seed: i }]), [C.real + 0.35, 'splash', { gain: -9 }], [C.close, 'impact', { gain: -9 }]],
    doc: { visual: 'He raises the phone and the frame fills with translated bubbles from every tree, roof, hedge and lamp post: “mine!”, “hey!”, “danger!”, “who’s that?”…', acting: 'Mango turns a full circle on the spot, happy → confused → shocked; his forgotten coffee tilts and pours out.', camera: 'High wide, creeping in; on “never” a cut to a close shot with bubbles crowding his head.', env: 'The street, birds singing on the fence and mailbox.', audio: 'Dawn chorus swells, flurry of soft translation dings, coffee splash.', transition: 'Cut on “You” to a closer shot.' } },
  { id: '4.1d', start: T41d, build: street,
    update(S, t, R) {
      const m = R.m, push = tw(t, 0, S.dur, 0, 1), k = kf(t, [[0, 1], [D[0] - 0.12, 1], [D[0] + 0.1, 0], [D[1] - 0.14, 0], [D[1] + 0.08, 1], [D[2] - 0.12, 1], [D[2] + 0.1, 0], [D[3] - 0.14, 0], [D[3] + 0.08, 1]]);
      S.stage.cam([-1.4, 1.2, 6.55 - 0.25 * push], [-1.15, 0.98, 2.8], 27);
      R.set.update(t + 6); m.reset(t).idle(t); m.p.x = -1.15; m.p.y = 0.02; m.p.z = 2.8; m.p.yaw = -0.1;
      m.mood([[0, 'shock'], [D[0] + 0.05, 'confused'], [D[1] + 0.03, 'surprise'], [D[2] + 0.05, 'suspicious'], [D[3] + 0.03, 'worried'], [D[3] + 0.4, 'deadpan']], t, 0.1);
      phoneHand(m, k); holdMug(R, t, 1.9); m.p.lookX = -0.6 * (1 - tw(t, D[3] + 0.3, D[3] + 0.42)); m.p.lookY = lerp(-0.3, 0.3, k); m.p.headRoll += 0.07 * (k - 0.5); m.apply(); pour(R, t, 0); flock(R, t);
      paintLive(R.ph, t, { state: k > 0.5 ? 'result' : 'nothing', text: '!!!' });
      words(S, t, NEAR, -0.5, D[0]); notes(S, t, NEAR, D[0], D[1] - 0.05); words(S, t, NEAR, D[1], D[2]); notes(S, t, NEAR, D[2], D[3] - 0.05); words(S, t, NEAR, D[3], 1e9);
      S.ov.label({ text: 'never quiet', x: 960, y: 985, size: 92, t, t0: D[3] + 0.1 });
    },
    sfx: [[0, 'chorus', { dur: 2.9 }], [D[0], 'tr_none'], [D[1], 'tr_ding', { gain: -4 }], [D[2], 'tr_none'], [D[3], 'tr_ding', { gain: -4 }], [D[3] + 0.1, 'pop', { gain: -4 }]],
    doc: { visual: 'Close on Mango: phone down, every bubble snaps back into a plain note; phone up, words again. Down. Up. Label: “never quiet”.', acting: 'Tests it like a light switch: confused, surprised, suspicious, then a deadpan look to the lens; the mug hangs empty.', camera: 'Close shot, slow push-in.', env: 'Same street, soft focus on him.', audio: 'Chorus continues; hollow blip for down, translation ding for up.', transition: 'Cut to sunrise.' } },
];

// ───────── 4.2 — the dawn chorus ─────────
const T42a = bs('4.2') - 0.14, T42b = at('4.2', 'Scientists') - 0.12, T42c = at('4.2', 'So') - 0.14, T42d = at('4.2', 'This is') - 0.14, T42e = at('4.2', 'TREE', 2) + 0.42, T43a = at('4.3', 'squirrel') - 0.1;
const F = { terr: at('4.2', 'guarding') - T42b, mate: at('4.2', 'finding') - T42b - 0.12 };
const G = { lift: at('4.2', 'translated') - T42c, lock: at('4.2', 'most') - T42c, scream: at('4.2', 'few') - T42c };
const H = { my: at('4.2', 'MY tree') - T42d, single: at('4.2', "I'm single") - T42d - 0.06, wide: at('4.2', 'This is', 2) - T42d - 0.06, tree2: at('4.2', 'TREE', 2) - T42d };

const KINDS = ['robin', 'finch', 'bluebird', 'sparrow'];
const TREE = [-1.75, 0, -1.2];
/** a sunrise park with one big singing tree; n = small birds in it */
function dawn(S, { n = 16, mango = true } = {}) {
  const R = { set: N.park(S, { time: 'dawn', chess: false, skyline: false }), birds: [], spots: [] };
  S.stage.look({ skyTop: 0x5f8fe0, skyBottom: 0xffd3a0, horizon: 0xffe9b0, horizonAmt: 0.8, lightCol: 0xffe2a8, rimCol: 0xffcf6a, rim: 1.0 });
  S.stage.light([0.75, 0.55, 0.6], [-0.3, 1.4, -0.4], 5);
  N.tree({ kind: 'round', s: 1.35, seed: 4, parent: S.scene, pos: TREE });
  R.br = [[-1.1, 1.75, 0.35, 2.0, false], [-2.75, 2.35, 0.25, 1.9, true], [-1.0, 2.75, 0.35, 1.9, false], [-2.5, 3.35, 0.3, 1.8, true]].map(([x, y, z, len, flip], i) => birdBranch({ parent: S.scene, pos: [x, y, z], len, flip, seed: i + 2 }));
  for (let i = 0; i < n; i++) { const b = R.br[i % 4], s = b.spot(Math.floor(i / 4) * 2 + (i % 2)); R.spots.push(s); R.birds.push(new Bird({ kind: KINDS[(i * 3 + Math.floor(i / 4)) % 4], lod: i < 2 ? 0 : 1, seed: i + 2, parent: S.scene, pos: s, scale: 2.1 })); }
  if (mango) { R.m = cast('mango', SLIPPERS); S.scene.add(R.m.root); R.mug = props.mug({ color: 0xffd75e }); R.ph = givePhone(R.m); R.ph.root.visible = false; }
  return R;
}
const choir = (R, t, amt = 1, mad = 0) => R.birds.forEach((b, i) => { b.reset(t).idle(t); b.express(mad ? 'angry' : 'happy'); b.p.yaw = 0.35 * Math.sin(i * 2.3); b.p.sing = amt * clamp(Math.sin(t * 3.1 + i * 1.9) * 2 + 0.6); if (mad) { b.p.sing = 0; b.p.beak = 0.5 + 0.5 * Math.sin(t * 22 + i); b.p.fluff = 0.7; b.p.wingL = b.p.wingR = 0.35 + 0.25 * Math.sin(t * 17 + i * 2); b.p.hop = 0.05 * Math.abs(Math.sin(t * 11 + i)); } b.apply(); });
const onBench = (R, t) => { const m = R.m; m.reset(t).idle(t); N.sitAt(m, R.set.anchors.sit, { yaw: -0.25 }); return m; };
const branchBird = (S, kind, pos, seed, o = {}) => new Bird({ kind, parent: S.scene, pos, seed, scale: 2.1, ...o });
function flagIcon(c, x, y, k) {                                      // a little flag on a fence, drawn on
  c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = c.lineJoin = 'round';
  const path = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const i of [-1, 0, 1]) { c.moveTo(i * 62, 90); c.lineTo(i * 62, 16); } c.moveTo(-100, 40); c.lineTo(100, 44); c.moveTo(-100, 70); c.lineTo(100, 68); c.moveTo(0, 16); c.lineTo(0, -96); c.stroke(); };
  path(30, INK); c.beginPath(); c.moveTo(0, -96); c.quadraticCurveTo(50, -116, 96, -76); c.quadraticCurveTo(50, -60, 0, -34); c.closePath(); c.strokeStyle = INK; c.lineWidth = 26; c.stroke(); path(13, '#ffffff'); c.fillStyle = '#ff5a4e'; c.fill();
  c.beginPath(); c.moveTo(0, -96); c.quadraticCurveTo(50, -116, 96, -76); c.quadraticCurveTo(50, -60, 0, -34); c.closePath(); c.fill(); c.restore();
}

const s42 = [
  { id: '4.2a', start: T42a, build: (S) => dawn(S),
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([0.1 + 0.25 * push, 1.45, 8.1 - 0.7 * push], [-0.25, 1.95 - 0.1 * push, -0.6], 34);
      R.set.update(t); choir(R, t);
      const m = onBench(R, t); m.mood([[0, 'pleased']], t); m.p.blink = 1; m.p.headRoll += 0.12 * Math.sin(t * 1.5); m.p.headPitch -= 0.12; m.p.handL = [0.12, 0.2, 0.36]; m.p.handR = [-0.12, 0.2, 0.36]; m.p.gripL = m.p.gripR = 'fist'; m.attach(R.mug.root, 'body', { pos: [0, 0.27, 0.42], scale: 1.35 }); R.mug.update(t); m.apply();
      drift(S, t, R.spots.filter((_, i) => i % 2 === 0), { per: 2.4 });
      ui.lowerThird(S, t, { name: 'the dawn chorus', role: 'sunrise, one tree', t0: 0.75, side: 'left', y: 865 });
    },
    sfx: [[0, 'chorus', { dur: 5.4 }], [0.1, 'harp', { gain: -8 }], [0.75, 'swish', { gain: -5 }], [2.1, 'tweet'], [3.4, 'tweet', { pan: -0.4, seed: 4 }]],
    doc: { visual: 'Nature-documentary sunrise: one big tree crowded with singing songbirds, golden light, notes floating up; Mango on a bench with a fresh mug. Lower third “the dawn chorus”.', acting: 'Birds tip their heads back and sing in waves; Mango sways, eyes closed, blissful.', camera: 'Low stately wide, slow push-in.', env: 'Park at sunrise, golden rim light.', audio: 'Rich dawn chorus, harp, noble documentary music.', transition: 'Cut on “Scientists” to a branch.' } },
  { id: '4.2b', start: T42b,
    build(S) {
      const R = dawn(S, { n: 0, mango: false });
      R.set.bench.visible = false; R.br.forEach((b) => { b.root.visible = false; }); R.b = birdBranch({ parent: S.scene, pos: [-1.6, 1.9, 1.0], len: 2.6, seed: 5 });
      const sp = [1, 4, 7, 10].map((i) => R.b.spot(i)); R.sp = sp;
      R.r1 = branchBird(S, 'robin', sp[0], 3); R.r2 = branchBird(S, 'robin', sp[1], 9); R.b1 = branchBird(S, 'bluebird', sp[2], 5); R.b2 = branchBird(S, 'bluebird', sp[3], 6, { colors: { body: 0x9db9d8, head: 0x9db9d8, wing: 0x7fa3cc } });
      return R;
    },
    update(S, t, R) {
      const pan = kf(t, [[0, 0], [F.terr - 0.2, -0.06], [F.mate - 0.35, -0.06], [F.mate + 0.05, 0.06], [S.dur, 0.09]]), push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-1.6 + pan, 2.1, 4.7 - 0.2 * push], [-1.6 + pan, 2.36, 1.0], 27); S.stage.light([0.6, 0.6, 0.7], [-1.6, 2, 1], 2);
      R.set.update(t);
      const { r1, r2, b1, b2 } = R, pf = tw(t, F.terr - 0.05, F.terr + 0.3, 0, 1, ease.outBack), step = tw(t, F.terr + 0.5, F.terr + 0.8, 0, 1, ease.out);
      r1.reset(t).idle(t); r1.p.yaw = 0.95; r1.mood([[0, 'neutral'], [F.terr, 'angry']], t); r1.p.fluff = 1.3 * pf; r1.p.wingL = r1.p.wingR = 0.3 * pf; r1.p.beak = pf * clamp(Math.sin(t * 16)); r1.p.x += 0.1 * step; r1.p.sing = (1 - pf) * clamp(Math.sin(t * 3)); r1.apply();
      r2.reset(t).idle(t); r2.p.yaw = -0.95; r2.mood([[0, 'happy'], [F.terr + 0.1, 'alarmed'], [F.terr + 1.0, 'judging']], t); r2.p.lean = -0.22 * pf; r2.p.crouch = 0.4 * step; r2.apply();
      const pz = tw(t, F.mate - 0.05, F.mate + 0.3, 0, 1, ease.outBack);
      b1.reset(t).idle(t); b1.p.yaw = 0.85 - 0.5 * pz; b1.mood([[0, 'neutral'], [F.mate, 'smug']], t); b1.p.wingL = pz * (0.55 + 0.2 * Math.sin(t * 7)); b1.p.wingR = pz * 0.35; b1.p.fluff = 0.8 * pz; b1.p.tail = 0.9 * pz; b1.p.headTilt = 0.28 * pz * Math.sin(t * 4); b1.p.sing = 0.6 * pz; b1.p.hop = 0.06 * pz * Math.abs(Math.sin(t * 5)); b1.apply();
      b2.reset(t).idle(t); b2.p.yaw = -0.8; b2.mood([[0, 'neutral'], [F.mate + 0.35, 'judging'], [F.mate + 1.0, 'happy']], t); b2.p.headTilt = 0.3 * tw(t, F.mate + 0.4, F.mate + 0.7); b2.apply();
      const mid = (a, b) => S.stage.project([(a[0] + b[0]) / 2, a[1], a[2]])[0], xl = mid(R.sp[0], R.sp[1]), xr = mid(R.sp[2], R.sp[3]);
      S.ov.add((c) => { const k = pop(t, F.terr, 0.32) * 1.15; if (k > 0) flagIcon(c, xl, 300, k); const q = pop(t, F.mate, 0.32) * (1 + 0.08 * bump((t - F.mate) % 0.8, 0, 0.3)); if (q > 0) { c.save(); c.translate(xr, 325); c.scale(q, q); c.rotate(-0.08); ui.drawIcon(c, 'heart', 0, 0, 232, INK); ui.drawIcon(c, 'heart', 0, 0, 190, '#ff6f91'); c.restore(); } });
      S.ov.label({ text: 'territory', x: xl, y: 480, size: 84, t, t0: F.terr + 0.25 }); S.ov.label({ text: 'a mate', x: xr, y: 480, size: 84, t, t0: F.mate + 0.25 });
      tr.fact(S, t, { kind: 'real', text: 'real today: scientists think', corner: 'tr', t0: 0.3 });
    },
    sfx: [[0, 'birds', { dur: 6, gain: -5 }], [0.3, 'pop', { gain: -4 }], [F.terr, 'scribble'], [F.terr + 0.15, 'tweet', { pitch: -3 }], [F.mate, 'scribble'], [F.mate + 0.2, 'tweet', { pitch: 4 }], [F.mate + 0.5, 'sparkle', { gain: -9 }]],
    doc: { visual: 'One branch, two little scenes: a robin puffs up at its neighbour under a hand-drawn flag on a fence (“territory”); a bluebird fans a wing for another under a heart (“a mate”). Pill “real today: scientists think”.', acting: 'Furious puff and a sidestep, the neighbour leans away; the bluebird poses and hops, the other tilts her head, judges, then warms up.', camera: 'Close on the branch, gliding from the left pair to the right pair.', env: 'Sunrise tree behind the branch.', audio: 'Birdsong, marker strokes, a low and a high tweet.', transition: 'Cut on “So” back to the bench.' } },
  { id: '4.2c', start: T42c, build: (S) => { const R = dawn(S); R.ph.root.visible = true; return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut), k = tw(t, G.lift, G.lift + 0.7, 0, 1, ease.inOut), sh = tw(t, G.scream - 0.2, S.dur, 0, 1);
      S.stage.cam([1.0 - 0.2 * push, 1.2, 6.3 - 0.5 * push], [-0.2, 1.88, -0.6], 34);
      R.set.update(t); choir(R, t, 1);
      const m = onBench(R, t); m.mood([[0, 'pleased'], [G.lift, 'happy'], [G.scream, 'pleased']], t); m.p.blink = t < G.lift + 0.2 ? 1 : t > G.lock + 0.5 ? 1 : 0; phoneHand(m, k); m.p.handR[0] -= 0.12 * k; m.p.headYaw -= 0.35 * k; m.p.lookX = -0.6 * k; m.p.lookY = 0.4 * k; m.p.headRoll += 0.08 * Math.sin(t * 1.5);
      m.p.handL = [0.3, 0.12, 0.34]; m.p.gripL = 'fist'; m.attach(R.mug.root, 'handL', { pos: [0, 0.05, 0.08], scale: 1.35 }); R.mug.update(t); m.apply(); paintLive(R.ph, t);
      drift(S, t, R.spots.filter((_, i) => i % 2 === 0), { per: 2.4, shake: sh });
      if (t > G.lock - 0.1) tr.listen(S, t, { at: [-1.7, 2.42, 0.3], r: 270, t0: G.lock });
    },
    sfx: [[0, 'chorus', { dur: 5.6 }], [G.lift, 'swish', { gain: -5 }], [G.lock, 'tr_listen'], [G.scream - 0.1, 'riser', { gain: -4, dur: 1.6 }], [G.scream + 0.2, 'wobble', { gain: -10 }]],
    doc: { visual: 'Mango, still blissful, lifts the phone toward the singing tree; mint brackets lock onto the crown. The floating notes begin to tremble.', acting: 'A lazy, happy arm; one peek, then his eyes close again – he expects poetry.', camera: 'Lower angle past the bench, drifting toward the tree.', env: 'Sunrise park.', audio: 'Chorus, listening bloop, a riser under “screaming”.', transition: 'Smash cut on “This”.' } },
  { id: '4.2d', start: T42d,
    build(S) {
      const R = dawn(S, { n: 14 }); R.ph.root.visible = true; S.scene.add(R.mug.root); R.b = birdBranch({ parent: S.scene, pos: [-1.6, 1.9, 2.4], len: 1.8, seed: 3 });
      R.r = branchBird(S, 'robin', R.b.spot(2), 3); R.f = branchBird(S, 'finch', R.b.spot(5), 8); return R;
    },
    update(S, t, R) {
      const w = t >= H.wide, one = t < H.single; R.set.update(t);
      R.b.root.visible = !w; R.r.root.visible = one; R.f.root.visible = !one && !w; R.m.root.visible = w; R.birds.forEach((b) => { b.root.visible = w; });
      if (one) {
        const r = R.r, hit = bump(t, H.my, 0.35); const s = R.b.spot(2); S.stage.cam([s[0] + 0.12, s[1] + 0.13, s[2] + 1.75 - 0.12 * t], [s[0] + 0.22, s[1] + 0.33, s[2]], 30); S.stage.light([0.6, 0.6, 0.7], s, 1.5);
        r.reset(t).idle(t).express('angry'); r.p.yaw = 0.2; r.p.fluff = 1.2 + 0.3 * hit; r.p.wingL = r.p.wingR = 0.45 + 0.55 * hit; r.p.beak = 0.35 + 0.65 * Math.abs(Math.sin(t * 13)); r.p.hop = 0.035 * hit; r.p.lean = 0.25; r.apply();
        tr.say(S, t, { text: 'THIS IS MY TREE!', from: 'robin', at: r.headWorld(0, 0.42, 0), t0: 0.06, decode: 0, mood: 'shout', size: 76, maxWidth: 1000 });
      } else if (!w) {
        const f = R.f, u = t - H.single, s = R.b.spot(5), st = Math.sin(clamp(u / 0.75) * PI); S.stage.cam([s[0] - 0.12, s[1] + 0.13, s[2] + 1.7 - 0.1 * u], [s[0] - 0.24, s[1] + 0.31, s[2]], 30); S.stage.light([0.6, 0.6, 0.7], s, 1.5);
        f.reset(t).idle(t).express('smug'); f.p.yaw = -0.2; f.p.wingR = 1.0 * st + 0.15 * Math.sin(t * 20) * st; f.p.headTilt = -0.3 * st + 0.18 * tw(u, 0.65, 0.8); f.p.fluff = 0.5; f.p.beak = 0.7 * bump(u, 0.05, 0.7); f.p.tail = 0.8; f.apply();
        tr.say(S, t, { text: "I'M SINGLE!", from: 'finch', at: f.headWorld(0, 0.42, 0), t0: H.single + 0.02, decode: 0, mood: 'shout', size: 76 });
      } else {
        const u = t - H.wide, q = 0.025 * Math.sin(t * 60) * Math.exp(-u * 1.2); S.stage.cam([0.25 + q, 1.45, 6.9 + 0.35 * u], [-0.2, 1.95 + q, -0.6], 34);
        choir(R, t, 0, 1);
        const m = onBench(R, t); m.express('shock'); phoneHand(m, 0.9); m.p.handR = [-0.6, 0.42, 0.2]; m.p.lean = -0.2; m.p.headRoll += 0.2 + 0.03 * Math.sin(t * 40); m.p.headYaw = -0.3; m.p.tuft = 1.4 + 0.3 * Math.sin(t * 33); m.p.lookX = -0.7; m.p.handL = [0.45, 0.3, 0.1]; m.p.gripL = 'open'; m.apply();
        R.mug.root.position.set(2.18 + 0.012 * Math.sin(t * 70), 0.47 + 0.014 * Math.abs(Math.sin(t * 52)), -0.42); R.mug.root.rotation.set(0, 0.3, 0.12 * Math.sin(t * 61)); R.mug.root.scale.setScalar(1.35); R.mug.update(t);
        const wall = [[230, 250, 'MY TREE!'], [560, 230, "I'M SINGLE!"], [200, 470, "I'M SINGLE!"], [900, 270, 'MY TREE!'], [560, 440, 'MY TREE!'], [980, 470, "I'M SINGLE!"], [1210, 330, 'MY TREE!']];
        wall.forEach(([x, y, text], i) => tr.say(S, t, { text, at: [x, y], t0: H.wide - 0.12 + 0.035 * i, decode: 0, mood: 'shout', size: 36, chip: false, seed: i }));
        tr.say(S, t, { text: 'THIS IS MY TREE!', from: '300 birds', at: [600, 620], side: 'down', t0: H.wide + 0.06, decode: 0, mood: 'shout', size: 76, maxWidth: 1100, seed: 5 });
      }
    },
    sfx: [[0, 'music_stop', { dur: 5 }], [0.06, 'tr_ding'], [0.1, 'tweet', { pitch: -5, gain: 3 }], [H.my, 'impact', { gain: -8 }], [H.single, 'tr_ding'], [H.single + 0.08, 'tweet', { pitch: 3, gain: 2 }], [H.wide, 'tr_ding', { gain: 2 }], [H.wide, 'chorus', { dur: 1.3, gain: 6 }], [H.wide + 0.1, 'clink', { n: 4 }], [H.tree2, 'impact', { gain: -5 }]],
    doc: { visual: 'The song, translated. A furious robin: “THIS IS MY TREE!” A finch smoothing its head: “I’M SINGLE!” Then the whole tree at once, a wall of shouting bubbles.', acting: 'The robin puffs and screams at the lens, the finch slicks back its feathers with a wing; Mango is blown sideways, hair flat, mug rattling on the bench.', camera: 'Close, close, wide with a shake – one cut per sentence.', env: 'Sunrise tree and bench.', audio: 'Music stops dead; dings, angry tweets, impact, rattling china.', transition: 'Cut to silence.' } },
  { id: '4.2e', start: T42e,
    build(S) { const R = dawn(S, { n: 0, mango: false }); R.b = birdBranch({ parent: S.scene, pos: [-0.9, 1.9, 2.4], len: 1.8, seed: 7 }); R.s = branchBird(S, 'sparrow', R.b.spot(7), 4); return R; },
    update(S, t, R) {
      const s = R.b.spot(7); S.stage.cam([s[0] + 0.35, s[1] + 0.2, s[2] + 2.5 - 0.08 * t], [s[0] + 0.3, s[1] + 0.32, s[2]], 30); S.stage.light([0.6, 0.6, 0.7], s, 1.5);
      R.set.update(t); const b = R.s; b.reset(t).idle(t, 0.4).express('sad', 0.5); b.p.yaw = 0.35; b.p.headTilt = 0.22 * tw(t, 0.1, 0.5); b.p.crouch = 0.25; b.p.lookY = 0.3; b.p.beak = 0.3 * bump(t, 0.12, 0.3); b.p.headYaw += 0.4 * bump(t, 0.75, 0.6); b.apply();
      tr.say(S, t, { text: '…i also like the tree.', from: 'sparrow', at: b.headWorld(0, 0.4, 0), t0: 0.02, decode: 0, mood: 'quiet', size: 72, side: 'right' });
    },
    sfx: [[0.02, 'tr_ding', { gain: -6 }], [0.15, 'tweet', { gain: -8, pitch: 5 }]],
    doc: { visual: 'One small sparrow alone at the end of a branch, a small grey bubble: “…i also like the tree.”', acting: 'Head tilt, shy sideways glance.', camera: 'Quiet medium close-up, lots of empty sky.', env: 'Golden sunrise.', audio: 'Near silence, one tiny tweet.', transition: 'Hard cut to the park on “squirrel”.' } },
];

// ───────── 4.3 — the squirrel and the seagull ─────────
const T43b = at('4.3', 'Somebody') - 0.42, T43c = at('4.3', 'It was') - 0.12, T43d = at('4.3', 'seagull') - 0.1, T43e = at('4.3', 'They were') - 0.42, T44a = bs('4.4') - 0.14;
const Q = { jab: at('4.3', 'turns') - T43a, cons: at('4.3', 'conspiracy') - T43a };
const W = { some: at('4.3', 'Somebody') - T43b, nuts: at('4.3', 'nuts') - T43b, wake: at('4.3', 'Wake') - T43b, up: at('4.3', 'up', 1) - T43b };
const X = { two: at('4.3', 'He hid') - T43c - 0.08, three: at('4.3', 'He forgot') - T43c - 0.08, board: at('4.3', 'forgot') - T43c + 0.1 };
const Y = { stole: at('4.3', 'stole') - T43d + 0.1, land: at('4.3', 'feels') - T43d, no: at('4.3', 'no guilt') - T43d, none: at('4.3', 'None') - T43d };
const V = { law: at('4.3', "That's") - T43e, gulp: at('4.3', 'law', 1, 'e') - T43e + 0.12 };

const SQ = [-0.62, 0, 0.1];
function lawn(S) {
  const R = { set: N.park(S, { time: 'day', chess: false, bench: false }) };
  R.board = petkit.corkBoard({ w: 1.7, h: 1.05, base: 0.16, parent: S.scene, pos: [0.22, 0, -0.45], rot: [0, -0.05, 0] });
  R.sq = new Squirrel({ parent: S.scene, scale: 2.3, seed: 3 }); R.pg = new Pigeon({ parent: S.scene, scale: 1.25, seed: 2 });
  S.stage.light([0.45, 0.8, 0.65], [0, 0.4, 0], 2.6); return R;
}
const crazed = (R, t) => { const q = R.sq; q.reset(t).idle(t); q.p.x = SQ[0]; q.p.z = SQ[2]; q.express('paranoid'); return q; };
const boredPigeon = (R, t) => { const g = R.pg; g.reset(t).idle(t, 0.5); g.p.x = 1.0; g.p.z = 0.55; g.p.yaw = -0.75; g.p.blink = 0.45 + 0.55 * bump(t % 2.3, 1.2, 0.5); return g; };
function cctv(S, t, n) {
  ui.tint(S, '#c8792a', 0.13); ui.scanlines(S, 0.3);
  S.ov.add((c) => { c.save(); c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 9; c.fillStyle = '#fff'; c.font = `900 60px ${FONT}`; c.strokeText('last autumn', 110, 130); c.fillText('last autumn', 110, 130);
    c.font = `800 40px ${FONT}`; const s = `lawn cam ${n}   ${['16:02', '16:09', '16:10'][n - 1]}`; c.strokeText(s, 110, 196); c.fillText(s, 110, 196); if (t % 0.8 < 0.5) { c.fillStyle = '#ff4338'; c.beginPath(); c.arc(1790, 130, 24, 0, 7); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 7; for (const [x, y, a, b] of [[60, 60, 1, 1], [1860, 60, -1, 1], [60, 1020, 1, -1], [1860, 1020, -1, -1]]) { c.beginPath(); c.moveTo(x + 80 * a, y); c.lineTo(x, y); c.lineTo(x, y + 80 * b); c.stroke(); } c.restore(); });
}
/** the promenade: deck and railing in front of the sea */
function promenade(S) {
  const R = { set: N.beach(S, { hammock: false, loungers: 0, sign: false }), m: cast('mango'), g: new Bird({ kind: 'seagull', parent: S.scene, scale: 1.35, seed: 5 }), fry: fry({ scale: 1.7 }), cone: fries() };
  const dr = R.set.drink; if (dr) (dr.root || dr).visible = false;
  S.scene.add(R.m.root); R.m.attach(R.cone.root || R.cone, 'handL', { pos: [0, 0.1, 0.04], scale: 1.5 }); R.g.attach(R.fry, 'beak', { rot: [0, 0.25, 0.1] });
  const wood = [0xd9a66b, 0xcf9a5e], w = toon(0xffffff, { rim: 0.2 });
  for (let i = 0; i < 8; i++) mesh(geo.box(14, 0.06, 0.36), toon(wood[i % 2], { rim: 0 }), { parent: S.scene, pos: [0, -0.02, -0.55 + i * 0.38] });
  for (let i = -5; i <= 5; i++) mesh(geo.rbox(0.09, 0.95, 0.09, 0.02), w, { parent: S.scene, pos: [i * 1.25 + 0.2, 0.47, -0.42] });
  mesh(geo.rbox(14, 0.08, 0.14, 0.03), w, { parent: S.scene, pos: [0, 0.94, -0.42] }); mesh(geo.rbox(14, 0.06, 0.06, 0.02), w, { parent: S.scene, pos: [0, 0.52, -0.42] });
  S.stage.light([0.5, 0.8, 0.6], [0, 0.7, 0], 3); return R;
}
const RAIL = [0.55, 0.98, -0.42];
const holdCone = (m, up = 0) => { m.p.handL = [0.4, 0.14 + 0.08 * up, 0.38]; m.p.elbowL = [1, -0.7, 0]; m.p.gripL = 'fist'; };

const s43 = [
  { id: '4.3a', start: T43a, build: lawn,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.3 - 0.2 * push, 0.85, 4.35 - 0.45 * push], [0.12, 0.66, -0.1], 28);
      R.set.update(t); const q = crazed(R, t), jab = Math.max(0, Math.sin((t - Q.jab) * 9)) * (t > Q.jab ? 1 : 0), side = Math.sin(t * 2.1);
      q.p.yaw = 0.35 + 0.15 * side; q.p.armL = [0.1 + 0.03 * jab, 0.19 + 0.06 * jab, 0.04]; q.p.armR = [-0.09, 0.2 + 0.03 * Math.sin(t * 8), 0.07]; q.p.mouth = 0.5 + 0.5 * Math.sin(t * 17); q.p.headYaw = t < Q.cons ? 0.45 + 0.1 * jab : -0.35 + 0.5 * tw(t, Q.cons + 0.7, Q.cons + 0.85); q.p.bounce = 0.012 * jab; q.p.tail = 0.6 * jab; q.apply();
      const g = boredPigeon(R, t); g.p.headYaw = kf(t, [[0, 0], [1.6, 0], [1.75, 0.9], [2.9, 0.9], [3.05, 0]]); g.p.headTilt = 0.12; g.apply();
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'birds', { dur: 4, gain: -8 }], [Q.jab, 'squirrel'], [Q.jab + 0.1, 'tap', { n: 4 }], [Q.cons, 'squirrel', { pitch: 2 }], [Q.cons + 0.9, 'pigeon', { gain: -5 }]],
    doc: { visual: 'A squirrel lectures in front of a pin-board covered in photos and red string; his whole audience is one pigeon.', acting: 'Wild-eyed jabbing at the board, chattering, checking over his shoulder; the pigeon looks away, half asleep.', camera: 'Low medium-wide, slow push-in.', env: 'Sunny park.', audio: 'Chattering, paw taps on cork, a bored coo.', transition: 'Cut in close for his theory.' } },
  { id: '4.3b', start: T43b, build: lawn,
    update(S, t, R) {
      const z = tw(t, W.wake - 0.1, W.wake + 0.08, 0, 1, ease.out), pu = tw(t, 0, W.wake, 0, 1); S.stage.cam([-0.42 + 0.02 * z, 0.62, 2.5 - 0.15 * pu - 0.42 * z], [-0.47 - 0.13 * z, 0.66 - 0.07 * z, 0.1], 28);
      R.set.update(t + 4); const q = crazed(R, t + 4); q.p.yaw = 0.4 - 0.4 * z; q.p.headYaw = 0.25 * (1 - z) + 0.4 * bump(t, W.nuts - 0.2, 0.3) * (1 - z); if (z > 0) { q.p.lookX = 0; q.p.lookY = 0; }
      q.p.armR = z > 0.5 ? [-0.05, 0.19, 0.12] : [-0.09, 0.24, 0.05]; q.p.armL = z > 0.5 ? [0.05, 0.19, 0.12] : null; q.p.mouth = t < W.wake ? (t > W.some && t < W.nuts + 0.4 ? 0.5 + 0.4 * Math.sin(t * 19) : 0.1) : 0.9 * bump(t, W.wake, 0.55); q.p.bodyPitch = 0.1 * z; q.p.headTilt = 0.1 * z; q.apply();
      boredPigeon(R, t).apply();
      const a = q.headWorld(0, 0.14, 0);
      tr.say(S, t, { text: 'somebody is hiding the nuts.', from: 'squirrel', at: a, t0: 0.03, t1: W.wake - 0.12, size: 58, side: 'up' });
      tr.say(S, t, { text: 'wake up.', from: 'squirrel', at: a, t0: W.wake - 0.08, decode: 0, size: 82, side: 'up', seed: 2 });
    },
    sfx: [[0, 'squirrel', { gain: -5 }], [0.43, 'tr_ding'], [W.wake - 0.1, 'swish'], [W.wake - 0.06, 'tr_ding'], [W.wake + 0.05, 'timpani', { gain: -6 }]],
    doc: { visual: 'Close on the squirrel: “somebody is hiding the nuts.” Then he turns to the lens: “wake up.”', acting: 'A whisper behind his paw, eyes darting; then a dead-straight stare, paws together.', camera: 'Close-up, snap push-in on “wake”.', env: 'Park, the board blurred with red string behind him.', audio: 'Two translation dings, a timpani hit.', transition: 'Smash cut to security footage.' } },
  { id: '4.3c', start: T43c,
    build(S) {
      const R = lawn(S); R.ac = acorn({ parent: S.scene, scale: 2.4 });
      R.aut = group({ parent: S.scene });
      N.tree({ kind: 'round', color: 0xffb13d, color2: 0xd9601f, seed: 3, s: 0.8, parent: R.aut, pos: [-2.1, 0, -1.6] }); N.tree({ kind: 'round', color: 0xff8f3d, color2: 0xb8401f, seed: 6, s: 0.8, parent: R.aut, pos: [2.3, 0, -1.9] });
      const lf = [0xe8702a, 0xffb52e, 0xc9481f].map((c) => toon(c, { rim: 0, side: 2 }));
      for (let i = 0; i < 46; i++) mesh(geo.circle(0.06, 6), lf[i % 3], { parent: R.aut, pos: [(hash(i) - 0.5) * 5, 0.015, -1.2 + hash(i + 80) * 3.4], rot: [-PI / 2, 0, hash(i + 9) * 6], scale: [1, 0.7, 1], cast: false });
      R.mounds = [[0.42, 0.55], [-0.75, 0.75], [0.95, -0.1], [-0.55, -0.35], [0.1, 1.25], [-1.35, 0.2], [1.25, 0.95]].map(([x, z]) => mesh(geo.sphere(0.15, 12, 8), toon(0x8a5a36, { rim: 0.2 }), { parent: R.aut, pos: [x, 0, z], scale: [1, 0.45, 0.85] }));
      R.dirt = [...Array(6)].map(() => mesh(geo.sphere(0.03, 6, 5), toon(0x7a4c2c), { parent: R.aut, cast: false }));
      return R;
    },
    update(S, t, R) {
      const n = t < X.two ? 1 : t < X.three ? 2 : t < X.board ? 3 : 0, cam = n > 0; R.set.update(cam ? 20 : t);
      R.board.visible = !cam; R.pg.root.visible = !cam; R.aut.visible = cam;
      const q = R.sq;
      if (cam) {
        const u = t - [0, 0, X.two, X.three][n], drift = 0.05 * u;
        if (n === 1) S.stage.cam([0.5 - drift, 1.75, 3.7], [0.05, 0.25, 0.1], 30); else if (n === 2) S.stage.cam([-1.5 + drift, 1.6, 3.4], [-0.3, 0.27, 0.2], 28); else S.stage.cam([0.15 - drift, 2.5, 4.2], [0, 0.3, 0.25], 28);
        R.mounds.forEach((m, i) => { m.visible = n === 3 || i < n; if (i === n - 1 && n < 3) m.scale.y = 0.15 + 0.3 * clamp(u / 0.8); else m.scale.y = 0.45; });
        q.reset(t).idle(t);
        if (n < 3) {
          const [hx, hz] = n === 1 ? [0.42, 0.55] : [-0.75, 0.75], sg = n === 1 ? 1 : -1, glance = bump(u, 0.28, 0.42);
          q.p.x = hx - 0.32 * sg; q.p.z = hz - 0.14; q.p.yaw = sg * 1.05; q.p.up = 0.25 + 0.6 * glance; q.express(n === 1 ? 'paranoid' : 'smug'); const dg = Math.sin(t * 26);
          q.p.armL = [0.04, 0.05 + 0.03 * dg, 0.13]; q.p.armR = [-0.04, 0.05 - 0.03 * dg, 0.13]; q.p.headYaw = -sg * 1.1 * glance; q.p.bodyPitch = 0.15 * (1 - glance); q.p.cheeks = n === 2 ? 0.6 : 0; q.p.tail = 0.4 * Math.abs(dg); q.apply();
          R.ac.position.set(hx + 0.02, 0.17 - 0.12 * clamp((u - 0.35) / 0.4), hz + 0.02);
          R.dirt.forEach((d, i) => { const k = (t * 2.6 + i / 6) % 1; d.visible = true; d.position.set(hx - sg * (0.1 + 0.4 * k) , 0.08 + 1.3 * k * (1 - k), hz + (hash(i) - 0.5) * 0.4); });
        } else {
          q.p.x = 0; q.p.z = 0.35; q.p.yaw = 0.5 * Math.sin(u * 5); q.express('thinking'); q.p.armR = [-0.075, 0.262 + 0.012 * Math.sin(t * 28), 0.03]; q.p.headTilt = 0.22; q.p.headYaw = 0.5 * Math.sin(u * 7); q.apply(); R.ac.position.set(0, -1, 0); R.dirt.forEach((d) => { d.visible = false; });
        }
        cctv(S, t, n); ui.stamp(S, t, { text: 'it was him', x: 1480, y: 870, t0: 0.16, t1: X.board, size: 118 });
      } else {
        const u = t - X.board; S.stage.cam([-0.35, 0.6, 2.75 - 0.1 * u], [-0.5, 0.42, 0.1], 28);
        crazed(R, t); q.mood([[X.board - 1, 'paranoid'], [X.board + 0.2, 'shocked'], [X.board + 0.42, 'guilty']], t); q.p.yaw = 0.1; const dn = tw(u, 0.02, 0.14) * (1 - tw(u, 0.4, 0.5)); q.p.headPitch = 0.45 * dn; q.p.lookY = -0.8 * dn; q.p.x += 0.06 * tw(u, 0.12, 0.25, 0, -1); q.p.headYaw = 0.25 * dn; q.p.blink = 0; q.apply();
        R.ac.position.set(-0.42, 0.075, 0.42); R.ac.rotation.set(0.2, 0, 0.9 + 0.3 * wobble(u, 0, 5, 5)); boredPigeon(R, t).apply();
      }
    },
    sfx: [[0, 'glitch', { gain: -5 }], [0.3, 'stamp'], [0.35, 'rustle', { n: 3 }], [X.two, 'beep', { gain: -8 }], [X.two + 0.25, 'rustle', { n: 3 }], [X.three, 'beep', { gain: -8 }], [X.three + 0.1, 'cricket', { gain: -4 }], [X.board, 'swish'], [X.board + 0.12, 'boing', { gain: -5 }], [X.board + 0.45, 'gulp']],
    doc: { visual: 'Security footage, “last autumn”: the same squirrel burying an acorn, burying another, then standing among his own little mounds scratching his head. Stamp: “it was him”. Back at the board he finds an acorn at his own foot.', acting: 'Shifty glances while digging, smug second dig, total blank; then shock and guilt.', camera: 'Three high security-camera angles, then back to a low close shot.', env: 'The park in autumn colours with scan lines; the park today.', audio: 'Glitch, stamp, digging rustle, crickets, a gulp.', transition: 'Hard cut to the sea on “seagull”.' } },
  { id: '4.3d', start: T43d, build: promenade,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.3, 1.25, 5.0 - 0.3 * push], [0.36, 1.06, 0], 30);
      R.set.update(t); const m = R.m, g = R.g, got = t >= Y.stole, a = clamp(t / Y.stole), b = clamp((t - Y.stole) / (Y.land - Y.stole));
      m.reset(t).idle(t); m.p.x = -0.75; m.p.yaw = 0.45; m.mood([[0, 'pleased'], [Y.stole - 0.15, 'surprise'], [Y.stole + 0.25, 'shock'], [Y.land + 0.3, 'angry'], [Y.no + 0.3, 'annoyed'], [Y.none + 0.1, 'confused']], t, 0.12);
      holdCone(m); m.p.handR = t < Y.stole + 0.2 ? [-0.02, 0.42 + 0.08 * a, 0.46] : [-0.3, 0.1, 0.25]; m.p.gripR = 'point'; m.p.lean = -0.18 * bump(t, Y.stole, 0.45); m.p.tuft = 0.8 * wobble(t, Y.stole, 5, 4);
      if (t < Y.stole - 0.15) { m.p.lookY = -0.4; } else { m.p.yaw = 0.2; m.p.lookX = 0.9; m.p.lookY = 0.1; m.p.headYaw = 0.42; } m.p.squash -= 0.03 * bump(t, Y.stole, 0.2); m.apply();
      const h = m.handWorld('L'), hit = [h.x + 0.3, h.y + 0.12, h.z + 0.12];
      g.reset(t).idle(t); const fl = b < 1 ? 1 : 0, ea = ease.inOut(a), eb = ease.inOut(b);
      if (!got) { g.p.x = lerp(3.4, hit[0], ea); g.p.y = lerp(3.0, hit[1] - 0.25, ea); g.p.z = hit[2]; } else { g.p.x = lerp(hit[0], RAIL[0], eb) + 0.35 * Math.sin(b * PI); g.p.y = lerp(hit[1] - 0.25, RAIL[1], eb) + 0.45 * Math.sin(b * PI); g.p.z = lerp(hit[2], RAIL[2], eb); }
      g.p.yaw = -1.2 + 0.35 * eb; g.p.fly = fl * (1 - tw(b, 0.7, 1)); if (fl) g.flap(t * 3.6); g.express(b < 1 ? 'neutral' : 'smug'); if (b >= 1) { g.p.headYaw = -0.1; g.p.squash = 1 - 0.1 * bump(t, Y.land, 0.25); g.p.headTilt = 0.15 * tw(t, Y.no, Y.no + 0.3); } g.apply(); R.fry.visible = got;
      ui.dial(S, t, { x: 1555, y: 480, r: 185, value: 0, zones: ['none', 'lots'], colors: [ui.UI.sunny, ui.UI.coral], label: 'guilt: 0%', readout: false, t0: Y.land + 0.15 });
      if (t > Y.none) S.ov.label({ text: 'not a twitch', x: 1535, y: 860, size: 80, t, t0: Y.none + 0.05 });
    },
    sfx: [[0, 'waves', { dur: 3.7 }], [0, 'seagull', { pan: 0.5 }], [0.15, 'flap', { n: 3, pan: 0.4 }], [Y.stole, 'swish'], [Y.stole + 0.04, 'pop'], [Y.stole + 0.15, 'flap', { n: 3 }], [Y.land, 'pat'], [Y.land + 0.15, 'pop', { gain: -4 }], [Y.none + 0.05, 'tick', { gain: -2 }]],
    doc: { visual: 'Beach promenade: a seagull swoops in, takes a fry right out of Mango’s cone, lands on the railing an arm’s length away and stares at him with the fry in its beak. A dial marked “guilt” reads 0%.', acting: 'Mango: happy, shocked, outraged; the gull does not blink.', camera: 'Medium two-shot, slow push-in.', env: 'Wooden promenade, white railing, turquoise sea, palms.', audio: 'Surf, gull cry, wing flaps, a pop as the fry leaves, one lonely tick on “none”.', transition: 'Cut closer for the statement.' } },
  { id: '4.3e', start: T43e, build: promenade,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1); S.stage.cam([0.2, 1.3, 3.75 - 0.2 * push], [0.02, 1.2, -0.2], 27);
      R.set.update(t + 4); const m = R.m, g = R.g, tip = bump(t, V.gulp - 0.1, 0.55);
      m.reset(t).idle(t); m.p.x = -0.72; m.p.yaw = 0.4; m.mood([[0, 'annoyed'], [0.9, 'confused'], [V.law - 0.05, 'shock'], [V.gulp + 0.12, 'deadpan']], t, 0.12); holdCone(m, tw(t, 0.8, 1.1, 0, 1, ease.outBack)); m.p.handR = t > 1.0 && t < V.law + 0.3 ? [0.08, 0.3, 0.48] : [-0.3, 0.05, 0.25]; m.p.gripR = 'point';
      const cone = t > 0.75 && t < 1.45; m.p.lookX = cone ? 0.3 : 0.9; m.p.lookY = cone ? -0.8 : 0.1; m.p.headYaw = cone ? 0.1 : 0.35; if (t > V.gulp + 0.2) { m.p.lookX = -0.25; m.p.lookY = 0; m.p.headYaw = -0.3; } m.apply();
      g.reset(t).idle(t, 0.5).express('smug'); g.p.x = RAIL[0] + 0.08; g.p.y = RAIL[1]; g.p.z = RAIL[2]; g.p.yaw = -0.75; g.p.headYaw = t > V.law ? 0.45 * tw(t, V.law, V.law + 0.2) : 0; g.p.wingR = 0.3 * bump(t, 0.7, 0.8); g.p.wingL = g.p.wingR; g.p.beak = 0.25 * clamp(Math.sin(t * 15)) * (t < V.law + 1 ? 1 : 0) + 0.8 * tip; g.p.headPitch = -0.7 * tip; g.p.squash = 1 + 0.08 * tip - 0.1 * bump(t, V.gulp + 0.3, 0.25); g.p.fluff = 0.5 * bump(t, V.gulp + 0.28, 0.4); g.apply();
      R.fry.visible = t < V.gulp + 0.16; const a = g.headWorld(0, 0.3, 0);
      tr.say(S, t, { text: 'they were unattended.', from: 'seagull', at: a, t0: 0.03, t1: V.law - 0.12, size: 58 }); tr.say(S, t, { text: "that's the law.", from: 'seagull', at: a, t0: V.law - 0.08, decode: 0, size: 64, seed: 2 });
    },
    sfx: [[0, 'waves', { dur: 3.8 }], [0.43, 'tr_ding'], [0.85, 'rustle', { gain: -4 }], [V.law - 0.08, 'tr_ding'], [V.gulp + 0.14, 'gulp'], [V.gulp + 0.3, 'rimshot', { gain: -10 }]],
    doc: { visual: 'Close two-shot. The gull: “they were unattended.” Mango looks at the cone he is very much holding. “that’s the law.” The gull swallows the fry whole.', acting: 'Smug half-lidded gull, tiny shrug of the wings, head back, gulp; Mango points at the cone, gapes, then turns a deadpan face to us.', camera: 'Tight two-shot, slow push-in.', env: 'Promenade railing, sea behind.', audio: 'Two dings, paper rustle, a gulp.', transition: 'Hard cut to the prairie.' } },
];

// ───────── 4.4 — prairie dogs (real), then the review (ours) ─────────
const T44b = at('4.4', 'Prairie') - 0.12, T44c = at('4.4', 'the call') - 0.14, T44d = at('4.4', 'So some') - 0.12, T44e = at('4.4', 'You just') - 0.12;
const J = { pill: 0.3, real: at('4.4', 'real') - T44a, made: at('4.4', 'made') - T44a };
const K = { yip: at('4.4', 'alarm') - T44b, yip2: at('4.4', 'specific') - T44b };
const L = { yip: at('4.4', 'changed') - T44c - 0.25, turn: at('4.4', 'color') - T44c, yip2: at('4.4', 'shirt') - T44c - 0.1, line: at('4.4', 'person') - T44c };
const M = { say: at('4.4', 'may already') - T44d - 0.4, desc: at('4.4', 'describing') - T44d };
const O = { card: at('4.4', 'never') - T44e, rev: at('4.4', 'review') - T44e };
const BLUE = 0x3d8bff, YELLOW = 0xffce2e, GREEN = 0x35c46a, css = (n) => '#' + n.toString(16).padStart(6, '0');
const TOWN = [[-0.35, 0.6], [1.6, 0.85], [0.75, -1.9], [-1.9, -1.9], [3.0, -1.5]];
function prairie(S, { shirts = [], sci = false, mango = false } = {}) {
  const R = { set: N.desert(S, { time: 'day' }) };
  const gr = mesh(geo.circle(15, 48), toon(0xd3c763, { rim: 0, polygonOffset: 2 }), { parent: S.scene, rot: [-PI / 2, 0, 0], pos: [0, 0.01, -3], cast: false }); gr.renderOrder = -1;
  N.tufts({ n: 60, area: [13, 9], color: 0xa9a83e, seed: 4, parent: S.scene, pos: [0, 0, -2.5] });
  TOWN.forEach(([x, z]) => burrow({ parent: S.scene, pos: [x, 0, z], scale: 1.7 }));
  R.pd = TOWN.map(([x, z], i) => new PrairieDog({ parent: S.scene, pos: [x, 0.02, z], scale: 1.7, seed: i + 2 }));
  if (sci) { R.sci = cast('sciA'); S.scene.add(R.sci.root); R.sci.attach(props.clipboard(), 'handL', { pos: [0, 0.08, 0.06], rot: [-0.5, PI, 0], scale: 1.2 }); stages.micStand({ parent: S.scene, pos: [-1.15, 0, 0.75], h: 0.5 }); }
  R.w = shirts.map((c) => { const h = extra(12, { outfit: 'tee', top: c, topD: undefined, hat: undefined, acc: [] }); S.scene.add(h.root); return h; });
  if (mango) { R.m = cast('mango'); S.scene.add(R.m.root); }
  S.stage.light([-0.45, 0.8, 0.6], [0, 0.6, 0], 4); return R;
}
const sentinels = (R, t, f) => R.pd.forEach((p, i) => { p.reset(t).idle(t); f && f(p, i); p.apply(); });
const yipAt = (t, ...ts) => ts.reduce((a, k) => a + bump(t, k, 0.32), 0);
const scientist = (R, t, busy) => { const s = R.sci; s.reset(t).idle(t); s.p.x = -2.1; s.p.z = 0.35; s.p.yaw = 0.75; s.mood([[0, 'happy'], [busy, 'surprise'], [busy + 0.5, 'proud']], t); s.p.handL = [0.16, 0.2, 0.4]; s.p.gripL = 'fist'; const w = t > busy + 0.2 ? 1 : 0; s.p.handR = [-0.02 + 0.05 * w * Math.sin(t * 19), 0.24 + 0.03 * w * Math.sin(t * 13), 0.45]; s.p.lookX = w ? 0.1 : 0.7; s.p.lookY = w ? -0.6 : -0.2; s.p.headPitch += 0.12 * w; s.apply(); };
/** three visibly different calls (drawings, not data) */
const CALL = [(u) => Math.sin(u * PI * 6) * (0.35 + 0.65 * Math.sin(u * PI)), (u) => (Math.abs(((u * 9) % 1) * 2 - 1) * 2 - 1) * (u < 0.55 ? 0.95 : 0.4), (u) => Math.sin(u * u * PI * 11) * (1 - 0.55 * u) + 0.25 * Math.sin(u * 5)];
function recCard(S, t, i, x, y, t0, k) {
  const col = css([BLUE, YELLOW, GREEN][i]), p = pop(t, t0, 0.3); if (p <= 0) return;
  S.ov.add((c) => { c.save(); c.translate(x, y); c.rotate([-0.025, 0.012, 0.025][i]); c.scale(p, p); c.shadowColor = 'rgba(10,14,40,0.45)'; c.shadowBlur = 26; c.shadowOffsetY = 10; c.fillStyle = '#1b2140'; c.beginPath(); c.roundRect(-245, -120, 490, 240, 34); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = col; c.lineWidth = 8; c.stroke();
    c.lineCap = c.lineJoin = 'round'; c.lineWidth = 11; c.beginPath(); for (let j = 0; j <= 110 * k; j++) { const u = j / 110; c[j ? 'lineTo' : 'moveTo'](-205 + 410 * u, -32 - 52 * CALL[i](u)); } c.stroke();
    if (k > 0 && k < 1) { c.fillStyle = '#fff'; c.beginPath(); c.arc(-205 + 410 * k, -32 - 52 * CALL[i](k), 12, 0, 7); c.fill(); }
    c.fillStyle = '#fff'; c.font = `900 50px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['blue shirt', 'yellow shirt', 'green shirt'][i], 0, 76); c.restore(); });
}
const CX = [365, 960, 1555], CY = 285;
const stroll = (h, t, x, dir, z = -0.55) => { h.reset(t).idle(t); h.p.x = x; h.p.z = z; h.p.yaw = dir * 0.85; h.walk(t * 1.7, 0.9); h.mood([[0, 'happy']], t); };

const s44 = [
  { id: '4.4a', start: T44a, build: (S) => prairie(S),
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([-1.2 + 0.4 * push, 0.72, 4.6 - 0.3 * push], [0.35, 0.72, -0.4], 32); R.set.update(t);
      sentinels(R, t, (p, i) => { p.p.duck = 1 - tw(t, 0.05 + 0.1 * i, 0.3 + 0.1 * i, 0, 1, ease.outBack); p.p.headYaw += 0.3 * Math.sin(t * 2 + i * 2); if (i === 1 && t > J.made) p.express('judging'); });
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: J.pill, size: 56, rot: -0.02 + 0.1 * wobble(t, J.pill, 3, 3) });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0, 'wind', { dur: 2.4, gain: -10 }], [0.1, 'pop', { gain: -8 }], [0.3, 'pop', { gain: -8, pitch: 3 }], [J.pill, 'ding'], [J.made, 'prairie', { gain: -8 }]],
    doc: { visual: 'Open prairie, a town of dirt mounds; prairie dogs pop up and stand sentinel. The green pill “real today” bounces in.', acting: 'Heads snap left and right like lookouts; one judges us.', camera: 'Low, ground-level, drifting sideways.', env: 'Golden prairie grass, distant hills, big sky.', audio: 'Light wind, pops, a ding for the pill, one distant yip.', transition: 'Cut on “Prairie dogs”.' } },
  { id: '4.4b', start: T44b, build: (S) => prairie(S, { shirts: [BLUE], sci: true }),
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.1, 1.4, 6.6 - 0.3 * push], [0.05, 1.34, 0], 32); R.set.update(t + 3);
      const w = R.w[0]; stroll(w, t, lerp(3.7, 0.55, clamp(t / S.dur)), -1); w.apply(); scientist(R, t, K.yip + 0.1);
      sentinels(R, t, (p, i) => { if (i === 0) { p.express('alarmed'); p.p.headYaw = 0.5; p.p.yaw = 0.25; p.p.alarm = yipAt(t, K.yip, K.yip + 0.36, K.yip2, K.yip2 + 0.36); } else { p.p.yaw = 0.2; p.p.headYaw = i === 1 ? -0.4 : 0.3; p.p.duck = i === 1 ? tw(t, K.yip + 0.35, K.yip + 0.6) : 0; } });
      const a = R.pd[0].headWorld(0, 0.05, 0); for (const [i, k] of [K.yip, K.yip2].entries()) tr.raw(S, t, { text: 'yip!', at: a, t0: k, t1: k + 0.75, color: css(BLUE), size: 74, seed: 4 + i, side: 'right' });
      recCard(S, t, 0, CX[0], CY, K.yip + 0.1, clamp((t - K.yip - 0.2) / 1.6));
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: -1 });
    },
    sfx: [[0, 'footstep', { n: 7, gain: -7 }], [K.yip, 'prairie', { n: 2 }], [K.yip + 0.1, 'pop', { gain: -4 }], [K.yip + 0.25, 'scribble', { gain: -4 }], [K.yip2, 'prairie', { n: 2 }]],
    doc: { visual: 'A researcher with a clipboard and a microphone; a walker in a blue shirt crosses the colony. The nearest sentinel does the jump-yip and the call is drawn as a blue squiggle on a recorder card, “blue shirt”.', acting: 'The prairie dog throws its arms up and yips, a neighbour dives; the researcher perks up and scribbles.', camera: 'Medium-wide with room above for the cards.', env: 'Prairie dog town by day.', audio: 'Steps, yips, pen strokes.', transition: 'Cut on “the call”.' } },
  { id: '4.4c', start: T44c, build: (S) => prairie(S, { shirts: [YELLOW, GREEN], sci: true }),
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([0.25 - 0.1 * push, 1.36, 6.15 - 0.2 * push], [0.12, 1.36, 0], 32); R.set.update(t + 8);
      const g = t >= L.turn, [y, gr] = R.w; y.root.visible = !g; gr.root.visible = g; const spin = 1 - 2 * tw(t, L.turn - 0.18, L.turn + 0.18, 0, 1);
      const x = t < L.turn ? lerp(2.9, 0.65, t / L.turn) : lerp(0.65, 2.5, (t - L.turn) / (S.dur - L.turn)); const w = g ? gr : y; stroll(w, t, x, -spin); w.p.squash = 1 - 0.08 * bump(t, L.turn, 0.25); w.apply(); scientist(R, t, L.yip + 0.05);
      sentinels(R, t, (p, i) => { if (i === 0) { p.express('alarmed'); p.p.yaw = 0.25; p.p.headYaw = 0.4; p.p.alarm = yipAt(t, L.yip, L.yip + 0.36, L.yip2, L.yip2 + 0.36, L.yip2 + 0.72); } else { p.p.yaw = 0.2; p.p.duck = i === 1 ? 1 - tw(t, 0.4, 0.7) : 0; } });
      const a = R.pd[0].headWorld(0, 0.05, 0); tr.raw(S, t, { text: 'yip!', at: a, t0: L.yip, t1: L.yip + 0.75, color: css(YELLOW), size: 74, seed: 4, side: 'right' }); tr.raw(S, t, { text: 'yip!', at: a, t0: L.yip2, t1: L.yip2 + 0.9, color: css(GREEN), size: 74, seed: 5, side: 'right' });
      recCard(S, t, 0, CX[0], CY, -1, 1); recCard(S, t, 1, CX[1], CY, L.yip + 0.05, clamp((t - L.yip - 0.12) / 0.7)); recCard(S, t, 2, CX[2], CY, L.yip2 + 0.05, clamp((t - L.yip2 - 0.12) / 0.7));
      const f = clamp(1 - Math.abs(t - L.turn) / 0.12); if (f > 0) ui.tint(S, '#ffffff', 0.35 * f);
      S.ov.label({ text: 'in one experiment', x: 960, y: 985, size: 84, t, t0: 0.3 });
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: -1 });
    },
    sfx: [[0.3, 'pop', { gain: -6 }], [L.yip, 'prairie', { n: 2, pitch: 3 }], [L.yip + 0.15, 'scribble', { gain: -4 }], [L.turn - 0.05, 'shutter'], [L.yip2, 'prairie', { n: 3, pitch: -3 }], [L.yip2 + 0.15, 'scribble', { gain: -4 }]],
    doc: { visual: 'The same walker comes through in yellow – a visibly different squiggle – then turns round in green, a third one. Three cards side by side: “blue shirt”, “yellow shirt”, “green shirt”. Label: “in one experiment”.', acting: 'The sentinel yips at each pass; the researcher writes faster and faster.', camera: 'Same set, a little closer, slow push-in.', env: 'Prairie dog town.', audio: 'Yips at two different pitches, camera click on the shirt change.', transition: 'Cut on “So”.' } },
  { id: '4.4d', start: T44d, build: (S) => prairie(S, { mango: true }),
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.5, 1.0, 5.6 - 0.25 * push], [0.2, 0.98, 0], 32); R.set.update(t + 12);
      const m = R.m, x = lerp(-2.9, -1.05, ease.out(clamp(t / 2.3))), wk = 1 - tw(t, 2.0, 2.35); m.reset(t).idle(t); m.p.x = x; m.p.z = -0.75; m.p.yaw = 0.95 * wk + 0.25; m.walk(t * 1.5, wk); m.p.bounce += 0.07 * wk * Math.abs(Math.sin(t * 9.4)); m.p.rollZ = 0.1 * wk * Math.sin(t * 9.4); m.p.twist = 0.25 * wk * Math.sin(t * 9.4);
      m.mood([[0, 'happy'], [M.say + 0.5, 'surprise'], [M.desc + 0.2, 'confused']], t); if (t > M.say + 0.3) { m.p.lookX = 0.8; m.p.lookY = -0.3; } if (t > M.desc + 0.45) { m.p.lookY = -0.8; m.p.headPitch += 0.15; m.p.lookX = 0; } m.apply();
      sentinels(R, t, (p, i) => { const k = 0.1 + 0.13 * [3, 1, 2, 0, 4][i]; p.p.duck = 1 - tw(t, k, k + 0.22, 0, 1, ease.outBack); const dx = x - TOWN[i][0], dz = -0.75 - TOWN[i][1]; p.p.yaw = clamp(Math.atan2(dx, dz), -0.9, 0.9) * (dz < 0 ? 0.6 : 1); p.express(i === 1 ? 'judging' : 'neutral'); p.p.headYaw = i === 1 ? -0.35 : clamp(dx, -0.6, 0.6); if (i === 1) p.p.mouth = t > M.say + 0.4 && t < S.dur - 0.4 ? 0.4 + 0.4 * Math.sin(t * 16) : 0; });
      tr.say(S, t, { text: 'tall one. teal hoodie. walks funny.', from: 'prairie dog', at: R.pd[1].headWorld(0, 0.12, 0), t0: M.say, size: 56, maxWidth: 680 });
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: -1, t1: 0.35 }); tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.5 });
    },
    sfx: [[0, 'footstep', { n: 7, gain: -6 }], [0.1, 'pop', { gain: -7 }], [0.23, 'pop', { gain: -7, pitch: 2 }], [0.36, 'pop', { gain: -7, pitch: 4 }], [0.5, 'blip'], [M.say, 'prairie', { gain: -5 }], [M.say + 0.4, 'tr_ding']],
    doc: { visual: 'Mango strolls through in his teal hoodie; a head pops out of every mound. One bubble: “tall one. teal hoodie. walks funny.” The pill flips to “made up (for now)”.', acting: 'Bouncy, slightly silly walk; he slows, hears it, looks down at his own hoodie.', camera: 'Low medium-wide, slow push-in.', env: 'Prairie dog town.', audio: 'Steps, a run of pops, a yip and a translation ding.', transition: 'Cut on “You”.' } },
  { id: '4.4e', start: T44e, end: END_T,
    build(S) { const R = prairie(S, { mango: true }); R.pd.forEach((p, i) => { p.root.visible = i === 0 || i === 2; }); R.card = ui.screenCard(S, { px: 905, py: 400, pw: 470, ph: 560, dist: 1.7, bob: 4, res: 560, draw: (c, w, h) => ui.drawReview(c, w, h, { stars: 2, title: 'human', text: 'loud. slow. no snacks.', by: 'a prairie dog' }) }); return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.32, 0.9, 3.3 - 0.12 * push], [0.32, 0.82, 0], 30); R.set.update(t + 16);
      const p = R.pd[0]; p.reset(t).idle(t, 0.3).express('judging'); p.p.yaw = 0.35; p.p.headYaw = kf(t, [[0, 0.35], [O.rev, 0.35], [O.rev + 0.15, -0.3]]); p.p.headTilt = 0.1; p.p.blink = 0; p.apply(); const q = R.pd[2]; q.reset(t).idle(t).express('bored'); q.apply();
      // three walks: normal, a proud strut, tiptoe – then he gives up
      const s1 = O.card + 0.1, s2 = O.rev + 0.25, s3 = s2 + 0.85, m = R.m, go = 1 - tw(t, s3 - 0.05, s3 + 0.1); m.reset(t).idle(t); m.p.z = -1.35; m.p.x = kf(t, [[0, 1.55], [s1, 1.6], [s2, 1.95], [s3, 1.55]]); 
      if (t < s1) { m.p.yaw = -0.3; m.express('worried'); m.p.lookX = -0.8; } else if (t < s2) { m.p.yaw = 0.6; m.express('determined'); m.walk(t * 1.6, 1); m.p.lean = -0.18; m.p.bounce += 0.06 * Math.abs(Math.sin(t * 10)); m.p.handL = [0.34, 0.12, 0.3 * Math.sin(t * 10)]; m.p.handR = [-0.34, 0.12, -0.3 * Math.sin(t * 10)]; }
      else if (t < s3) { m.p.yaw = -0.6; m.express('sheepish'); m.walk(t * 2.6, 0.6 * go); m.p.handL = [0.26, 0.36, 0.26]; m.p.handR = [-0.26, 0.36, 0.26]; m.p.lean = 0.14; m.p.bounce += 0.05; }
      else { m.p.yaw = -0.15; m.express('awkward'); m.gesture('shrug', bump(t, s3 + 0.02, 1.6)); }
      m.apply();
      R.card.update(t, pop(t, O.card - 0.35, 0.32)); tr.fact(S, t, { kind: 'made', corner: 'tr', t0: -1 });
    },
    sfx: [[O.card - 0.35, 'pop'], [O.card - 0.2, 'notify', { gain: -5 }], [O.card + 0.1, 'footstep', { n: 3 }], [O.rev + 0.25, 'squeak', { n: 3 }], [O.rev + 0.65, 'rimshot', { gain: -8 }]],
    doc: { visual: 'The review: “human – two stars – loud. slow. no snacks.” A prairie dog with a judging face; behind the card Mango tries out a different walk.', acting: 'Mango: worried, a proud strut, a tiptoe, then an awkward shrug at us; the prairie dog turns its stare to the lens.', camera: 'Low two-layer shot: prairie dog close in front, Mango behind; tiny push-in.', env: 'Prairie dog town.', audio: 'Pop, notification bell, steps, squeaky tiptoe, small rimshot.', transition: 'Hold, then the assembler takes over.' } },
];

export const shots = [...s41, ...s42, ...s43, ...s44];
export const END = END_T;
