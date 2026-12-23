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
const paintLive = (ph, t, o) => ph.redraw((c, w, h) => tr.drawLive(c, w, h, { from: 'bird', state: 'listening', t, ...o }));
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
const SHOUTS = [['mine!', [3.6, 4.3, 1.2]], ['hey!', [-5.6, 4.4, 0.6]], ['food!', [1.4, 0.9, 0.6]], ['danger!', [-1.2, 4.4, 0.4]], ['hello?', [4.5, 2.7, 5.3]], ["who's that?", [-3.7, 1.0, 0.8]], ['get off!', [2.6, 3.2, 1.4]], ['morning!', [-0.15, 1.35, 4.4]],
  ['mine!', [-4.7, 3.5, 1.0]], ['hey!', [3.4, 0.9, 4.4]], ['food!', [-3.4, 0.9, 4.4]], ['hello?', [0.5, 3.6, 0.6]], ['danger!', [4.4, 3.6, 1.4]], ['get off!', [-3.0, 4.0, 0.3]], ["who's that?", [1.6, 1.9, 1.0]], ['morning!', [-5.2, 2.1, 1.6]],
  ['mine!', [2.1, 4.6, 0]], ['mine!', [-4.2, 5.0, 0]], ['hey!', [5.2, 1.6, 3]], ['food!', [-2.9, 2.0, 1.2]], ['hello?', [3.2, 2.1, 2.2]], ['danger!', [-4.6, 0.7, 3.4]]];
const NEAR = [['mine!', [330, 330]], ["who's that?", [1530, 380]], ['food!', [300, 640]], ['danger!', [1560, 680]], ['get off!', [560, 250]], ['hey!', [1330, 230]], ['hello?', [430, 900]], ['morning!', [1480, 930]]];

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
      m.p.handR = [-0.2, 0.36, 0.42]; m.p.elbowR = [-1, -0.7, 0]; m.p.gripR = 'fist'; m.p.lookX = -0.35; m.p.lookY = -0.25; m.p.headPitch += 0.08;
      hit.forEach((h) => { m.p.bounce += 0.035 * bump(t, h, 0.3); m.p.headRoll += 0.05 * wobble(t, h, 4, 5); }); m.apply();
      const c = R.cat; c.reset(t).idle(t); c.p.x = x + 1.12; c.p.z = z + 0.25; c.p.yaw = -0.35;
      c.express(t > A.birds && t < A.pig + 0.5 ? 'judging' : 'smug'); c.p.headYaw = kf(t, [[0, 0.2], [A.birds + 0.25, 0.2], [A.birds + 0.6, -0.45], [A.pig + 0.3, -0.45], [A.pig + 0.75, 0.3]]); c.p.lidU = 0.4 - 0.3 * tw(t, A.birds + 0.2, A.birds + 0.4) + 0.55 * bump(t, A.pig + 0.8, 0.6); c.apply();
      R.card.update(t, pop(t, 0.12, 0.35) * (1 + 0.02 * hit.reduce((a, h) => a + bump(t, h, 0.25), 0)), (g, w, h) => {
        if (t < A.birds - 0.1) return tr.drawUpdate(g, w, h, { title: 'now speaks: birds?', pct: clamp(t / (A.birds - 0.25)), note: 'and that was just tuesday' });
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
      S.stage.cam([0.75 - 0.2 * push, 1.35, 5.9 - 0.5 * push], [-0.75, 1.35, 0.4], 32);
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
      if (!close) S.stage.cam([-0.5, 2.0, 9.9 - 0.5 * u], [-0.5, 2.05, 0.5], 38); else S.stage.cam([-1.05, 1.3, 6.9 - 0.18 * (t - C.close)], [-1.15, 0.92, 2.8], 27);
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
const F = { terr: at('4.2', 'guarding') - T42b, mate: at('4.2', 'finding') - T42b };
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
      ui.lowerThird(S, t, { name: 'the dawn chorus', role: 'sunrise, one tree', t0: 0.75, side: 'left', y: 930 });
    },
    sfx: [[0, 'chorus', { dur: 5.4 }], [0.1, 'harp', { gain: -8 }], [0.75, 'swish', { gain: -5 }], [2.1, 'tweet'], [3.4, 'tweet', { pan: -0.4, seed: 4 }]],
    doc: { visual: 'Nature-documentary sunrise: one big tree crowded with singing songbirds, golden light, notes floating up; Mango on a bench with a fresh mug. Lower third “the dawn chorus”.', acting: 'Birds tip their heads back and sing in waves; Mango sways, eyes closed, blissful.', camera: 'Low stately wide, slow push-in.', env: 'Park at sunrise, golden rim light.', audio: 'Rich dawn chorus, harp, noble documentary music.', transition: 'Cut on “Scientists” to a branch.' } },
  { id: '4.2b', start: T42b,
    build(S) {
      const R = dawn(S, { n: 0, mango: false });
      R.set.bench.visible = false; R.b = birdBranch({ parent: S.scene, pos: [-1.6, 1.9, 1.0], len: 2.6, seed: 5 });
      const sp = [1, 4, 7, 10].map((i) => R.b.spot(i)); R.sp = sp;
      R.r1 = branchBird(S, 'robin', sp[0], 3); R.r2 = branchBird(S, 'robin', sp[1], 9); R.b1 = branchBird(S, 'bluebird', sp[2], 5); R.b2 = branchBird(S, 'bluebird', sp[3], 6, { colors: { body: 0x9db9d8, head: 0x9db9d8, wing: 0x7fa3cc } });
      return R;
    },
    update(S, t, R) {
      const pan = kf(t, [[0, 0], [F.terr - 0.2, -0.06], [F.mate - 0.35, -0.06], [F.mate + 0.05, 0.06], [S.dur, 0.09]]), push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-1.6 + pan, 2.1, 5.15 - 0.25 * push], [-1.6 + pan, 2.3, 1.0], 27); S.stage.light([0.6, 0.6, 0.7], [-1.6, 2, 1], 2);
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
      S.stage.cam([1.0 - 0.2 * push, 1.2, 6.3 - 0.5 * push], [-0.15, 1.62, -0.6], 34);
      R.set.update(t); choir(R, t, 1);
      const m = onBench(R, t); m.mood([[0, 'pleased'], [G.lift, 'happy'], [G.scream, 'pleased']], t); m.p.blink = t < G.lift + 0.2 ? 1 : t > G.lock + 0.5 ? 1 : 0; phoneHand(m, k); m.p.handR[0] -= 0.12 * k; m.p.headYaw -= 0.35 * k; m.p.lookX = -0.6 * k; m.p.lookY = 0.4 * k; m.p.headRoll += 0.08 * Math.sin(t * 1.5);
      m.p.handL = [0.3, 0.12, 0.34]; m.p.gripL = 'fist'; m.attach(R.mug.root, 'handL', { pos: [0, 0.05, 0.08], scale: 1.35 }); R.mug.update(t); m.apply(); paintLive(R.ph, t);
      drift(S, t, R.spots.filter((_, i) => i % 2 === 0), { per: 2.4, shake: sh });
      if (t > G.lock - 0.1) tr.listen(S, t, { at: [-1.75, 2.6, 0.3], r: 300, t0: G.lock });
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
        r.reset(t).idle(t).express('angry'); r.p.yaw = 0.2; r.p.fluff = 1.2 + 0.3 * hit; r.p.wingL = r.p.wingR = 0.45 + 0.55 * hit; r.p.beak = 0.35 + 0.65 * Math.abs(Math.sin(t * 13)); r.p.hop = 0.07 * hit; r.p.lean = 0.25; r.apply();
        tr.say(S, t, { text: 'THIS IS MY TREE!', from: 'robin', at: r.headWorld(0, 0.42, 0), t0: 0.06, decode: 0, mood: 'shout', size: 76, maxWidth: 1000 });
      } else if (!w) {
        const f = R.f, u = t - H.single, s = R.b.spot(5), st = Math.sin(clamp(u / 0.75) * PI); S.stage.cam([s[0] - 0.12, s[1] + 0.13, s[2] + 1.7 - 0.1 * u], [s[0] - 0.24, s[1] + 0.31, s[2]], 30); S.stage.light([0.6, 0.6, 0.7], s, 1.5);
        f.reset(t).idle(t).express('smug'); f.p.yaw = -0.2; f.p.wingR = 1.0 * st + 0.15 * Math.sin(t * 20) * st; f.p.headTilt = -0.3 * st + 0.18 * tw(u, 0.65, 0.8); f.p.fluff = 0.5; f.p.beak = 0.7 * bump(u, 0.05, 0.7); f.p.tail = 0.8; f.apply();
        tr.say(S, t, { text: "I'M SINGLE!", from: 'finch', at: f.headWorld(0, 0.42, 0), t0: H.single + 0.02, decode: 0, mood: 'shout', size: 76 });
      } else {
        const u = t - H.wide, q = 0.025 * Math.sin(t * 60) * Math.exp(-u * 1.2); S.stage.cam([0.25 + q, 1.45, 6.9 + 0.35 * u], [-0.2, 1.72 + q, -0.6], 34);
        choir(R, t, 0, 1);
        const m = onBench(R, t); m.express('shock'); phoneHand(m, 0.9); m.p.lean = -0.2; m.p.headRoll += 0.2 + 0.03 * Math.sin(t * 40); m.p.headYaw = -0.3; m.p.tuft = 1.4 + 0.3 * Math.sin(t * 33); m.p.lookX = -0.7; m.p.handL = [0.45, 0.3, 0.1]; m.p.gripL = 'open'; m.apply();
        R.mug.root.position.set(2.18 + 0.012 * Math.sin(t * 70), 0.47 + 0.014 * Math.abs(Math.sin(t * 52)), -0.42); R.mug.root.rotation.set(0, 0.3, 0.12 * Math.sin(t * 61)); R.mug.root.scale.setScalar(1.35); R.mug.update(t);
        const wall = [[250, 330, 'MY TREE!'], [900, 300, "I'M SINGLE!"], [210, 560, "I'M SINGLE!"], [960, 500, 'MY TREE!'], [330, 780, 'MY TREE!'], [860, 700, "I'M SINGLE!"], [600, 850, 'MY TREE!'], [1180, 260, 'MY TREE!']];
        wall.forEach(([x, y, text], i) => tr.say(S, t, { text, at: [x, y], t0: H.wide - 0.12 + 0.035 * i, decode: 0, mood: 'shout', size: 36, chip: false, seed: i }));
        tr.say(S, t, { text: 'THIS IS MY TREE!', from: '300 birds', at: [640, 640], t0: H.wide + 0.06, decode: 0, mood: 'shout', size: 92, maxWidth: 1100, seed: 5 });
      }
    },
    sfx: [[0, 'music_stop', { dur: 5 }], [0.06, 'tr_ding'], [0.1, 'tweet', { pitch: -5, gain: 3 }], [H.my, 'impact', { gain: -8 }], [H.single, 'tr_ding'], [H.single + 0.08, 'tweet', { pitch: 3, gain: 2 }], [H.wide, 'tr_ding', { gain: 2 }], [H.wide, 'chorus', { dur: 1.3, gain: 6 }], [H.wide + 0.1, 'clink', { n: 4 }], [H.tree2, 'impact', { gain: -5 }]],
    doc: { visual: 'The song, translated. A furious robin: “THIS IS MY TREE!” A finch smoothing its head: “I’M SINGLE!” Then the whole tree at once, a wall of shouting bubbles.', acting: 'The robin puffs and screams at the lens, the finch slicks back its feathers with a wing; Mango is blown sideways, hair flat, mug rattling on the bench.', camera: 'Close, close, wide with a shake – one cut per sentence.', env: 'Sunrise tree and bench.', audio: 'Music stops dead; dings, angry tweets, impact, rattling china.', transition: 'Cut to silence.' } },
  { id: '4.2e', start: T42e, end: T43a,
    build(S) { const R = dawn(S, { n: 0, mango: false }); R.b = birdBranch({ parent: S.scene, pos: [-0.9, 1.9, 2.4], len: 1.8, seed: 7 }); R.s = branchBird(S, 'sparrow', R.b.spot(7), 4); return R; },
    update(S, t, R) {
      const s = R.b.spot(7); S.stage.cam([s[0] + 0.35, s[1] + 0.2, s[2] + 2.5 - 0.08 * t], [s[0] + 0.3, s[1] + 0.32, s[2]], 30); S.stage.light([0.6, 0.6, 0.7], s, 1.5);
      R.set.update(t); const b = R.s; b.reset(t).idle(t, 0.4).express('sad', 0.5); b.p.yaw = 0.35; b.p.headTilt = 0.22 * tw(t, 0.1, 0.5); b.p.crouch = 0.25; b.p.lookY = 0.3; b.p.beak = 0.3 * bump(t, 0.12, 0.3); b.p.headYaw += 0.4 * bump(t, 0.75, 0.6); b.apply();
      tr.say(S, t, { text: '…i also like the tree.', from: 'sparrow', at: b.headWorld(0, 0.4, 0), t0: 0.02, decode: 0, mood: 'quiet', size: 62, side: 'right' });
    },
    sfx: [[0.02, 'tr_ding', { gain: -6 }], [0.15, 'tweet', { gain: -8, pitch: 5 }]],
    doc: { visual: 'One small sparrow alone at the end of a branch, a small grey bubble: “…i also like the tree.”', acting: 'Head tilt, shy sideways glance.', camera: 'Quiet medium close-up, lots of empty sky.', env: 'Golden sunrise.', audio: 'Near silence, one tiny tweet.', transition: 'Hard cut to the park on “squirrel”.' } },
];

//@@PART2
export const shots = [...s41, ...s42];
export const END = END_T;
