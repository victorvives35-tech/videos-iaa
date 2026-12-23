// SECTION 3 (second half) · beats 3.5 – 3.8 — the goldfish remembers · the vet · honest feedback · the real soundboard dogs
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow } from '../../engine/core.js';
import { FONT } from '../../engine/overlay.js';
import { at, bs, be, section } from '../../engine/timeline2.js';
import { cast, extra } from '../../engine/cast.js';
import { Dog, Cat, Pigeon } from '../../engine/animals.js';
import { Goldfish, fishbowl, fishFood, tank } from '../../engine/sea.js';
import { Bird } from '../../engine/birds.js';
import { Squirrel, Raccoon } from '../../engine/wild.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as stages from '../../engine/stages.js';
import * as props from '../../engine/props.js';
import * as K from '../../engine/petkit.js';
import * as F from '../../engine/fx.js';

const PI = Math.PI, START = bs('3.5') - 0.3, END_T = section(4).sting.start;
const push = (S, t, e = ease.out) => tw(t, 0, S.dur, 0, 1, e);
const rb = (parent, col, w, h, d, x, y, z, r = 0.03, o = {}) => mesh(geo.rbox(w, h, d, r), typeof col === 'number' ? toon(col) : col, { parent, pos: [x, y, z], ...o });
const txt = (c, s, x, y, size, col, o = {}) => { c.fillStyle = col; c.font = `${o.w || 900} ${size}px ${FONT}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };

// ───────── 3.5 — the goldfish remembers ─────────
const T35a = START, T35b = at('3.5', 'Forget') - 0.12, T35c = at('3.5', 'In real') - 0.12, T35d = at('3.5', 'Which') - 0.12, T35e = at('3.5', 'Including') - 0.12, T35f = at('3.5', 'feed') - 0.1;
const T36a = bs('3.6') - 0.12, T36b = at('3.6', 'For the') - 0.15, T36c = at('3.6', 'And get') - 0.1, T36d = at('3.6', 'Out of') - 0.1, T36e = at('3.6', 'Even') - 0.12, T36f = at('3.6', 'sock') + 0.5;
const T37a = bs('3.7') - 0.15, T37b = at('3.7', 'Dog food') - 0.12, T37c = at('3.7', 'One') - 0.12, T37d = at('3.7', 'squeaky') - 0.1, T37e = at('3.7', 'The point was') - 0.12, T37f = at('3.7', 'And the most') - 0.12;
const T38a = bs('3.8') - 0.15, T38b = at('3.8', 'Some') - 0.12, T38c = at('3.8', 'And in') - 0.12, T38d = at('3.8', 'A real') - 0.12, T38e = at('3.8', 'But') - 0.12, T38f = at('3.8', 'And pets') - 0.12, T38g = at('3.8', 'The trouble') - 0.12;

const SB = [-0.5, 0, 1.25], TOP = 0.56, BR = 0.34;                    // the sideboard, its top, the bowl radius
function sideboard(parent, pos) {
  const g = group({ parent, pos });
  rb(g, 0xe9b872, 1.5, 0.06, 0.62, 0, TOP - 0.03, 0); rb(g, 0xc98a4b, 1.4, 0.4, 0.54, 0, 0.31, 0);
  for (const s of [-1, 1]) { rb(g, 0xf0d3a2, 0.62, 0.32, 0.03, s * 0.34, 0.31, 0.275, 0.02); mesh(geo.sphere(0.03), 0xffd45e, { parent: g, pos: [s * 0.08, 0.32, 0.31] }); for (const z of [-0.2, 0.2]) rb(g, 0x8a5a32, 0.07, 0.12, 0.07, s * 0.6, 0.06, z, 0.02); }
  return g;
}
/** the living room with the sideboard and the fishbowl on it */
function aquarium(S, sb = SB) {
  const R = { set: rooms.livingRoom(S, { time: 'day', pizza: 0 }), sb };
  R.set.table.visible = false; R.set.tv.draw((c, w, h) => { c.fillStyle = '#1d2138'; c.fillRect(0, 0, w, h); });
  sideboard(S.scene, sb); R.bowl = fishbowl({ parent: S.scene, pos: [sb[0], TOP, sb[2]], r: BR });
  R.fish = new Goldfish({ parent: S.scene, scale: 2.5, colors: GOLD }); R.mango = cast('mango'); S.scene.add(R.mango.root);
  R.c = [sb[0], TOP + 0.88 * BR, sb[2]];
  return R;
}
const GOLD = { body: 0xff9d2e, belly: 0xffdc8f, fin: 0xffc24a };
const lapFish = (R, t, a, r = 0.1) => { const f = R.fish; f.reset(t); f.p.x = R.c[0] + r * Math.cos(a); f.p.z = R.c[2] - r * Math.sin(a) + 0.02; f.p.y = R.c[1]; f.p.yaw = a + PI; f.idle(t); f.swim(t * 9, 0.9); return f; };
const paperCard = (S, x, y, w, h, rot, k, draw) => { if (k <= 0.01) return; S.ov.add((c) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.shadowColor = 'rgba(20,10,40,0.4)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = '#fff8e8'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 26); c.fill(); c.shadowColor = 'transparent'; draw(c, w, h); c.restore(); }); };

const B5 = { mem: at('3.5', 'three-second') - T35b, myth: at('3.5', 'myth') - T35b };
const C5 = { gold: at('3.5', 'goldfish', 2) - T35c, rem: at('3.5', 'remember') - T35c, months: at('3.5', 'months') - T35c };
const D5 = { rem: at('3.5', 'remembers') - T35d, every: at('3.5', 'everything') - T35d };
const F5 = { say: 0.04, sprinkle: 0.78 };

const s35 = [
  { id: '3.5a', start: T35a, build: (S) => aquarium(S),
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([-0.15 - 0.05 * k, 1.2, 5.1 - 0.35 * k], [-0.2, 0.92, 1.0], 28);
      lapFish(R, t, 0.6 + t * 3.6).express('neutral'); R.fish.apply();
      const m = R.mango; m.reset(t).idle(t, 0.4); m.walkBetween(t, -0.5, 2.1, [-2.5, 0.35], [2.0, 0.35], { cycles: 5 });
      m.express('happy'); m.p.headYaw = 0.25; m.p.lookX = 0.7; m.p.lookY = 0.5; m.p.headPitch = -0.12; m.p.mwidth = 0.35; m.p.open = 0.22; m.p.bounce += 0.02 * Math.abs(Math.sin(t * 9)); m.apply();
      tr.raw(S, t, { text: '♪ ♫', at: m.headWorld(0.2, 0.25, 0.2), t0: 0.1, size: 84, color: '#ffd45e', side: 'left' });
    },
    sfx: [[0, 'whoosh', { gain: -7 }], [0.05, 'footstep', { n: 5, gain: -6 }], [0.1, 'tweet', { gain: -8 }], [0.55, 'bloop'], [1.1, 'bloop', { pitch: 3, gain: -4 }]],
    doc: { visual: 'A goldfish swims a lap in a big round bowl on a sideboard while Mango strolls past behind it, whistling.', acting: 'The fish does its rounds; Mango ambles by with his eyes on the ceiling, never once looking at the bowl.', camera: 'Medium shot at bowl height, gentle push-in.', env: 'Mango’s living room by day: terracotta wall, green sofa, window.', audio: 'Bubbles, soft steps, a whistled phrase.', transition: 'Cut on “forget”.' } },
  { id: '3.5b', start: T35b, build: (S) => aquarium(S),
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([0.02, 1.0, 4.15 - 0.2 * k], [0.08, 0.93, 1.2], 28);
      const f = R.fish; f.reset(t); [f.p.x, f.p.y, f.p.z] = R.c; f.p.z += 0.06; f.p.yaw = kf(t, [[0, 0.2], [B5.mem - 0.1, 0.2], [B5.mem + 0.25, 0.85]]); f.idle(t);
      f.mood([[0, 'neutral'], [B5.mem + 0.15, 'judging'], [B5.myth + 0.15, 'smug']], t); f.p.lookX = 0.7 * tw(t, B5.mem, B5.mem + 0.15, 0, 1); f.p.squash = 1 + 0.12 * bump(t, B5.myth + 0.14, 0.3); f.apply();
      R.mango.root.visible = false;
      const sl = tw(t, B5.mem - 0.25, B5.mem + 0.15, 0, 1, ease.outBack), hit = 10 * wobble(t, B5.myth + 0.14, 9, 7);
      paperCard(S, lerp(2400, 1335, sl) + hit, 470, 760, 420, 0.03 + 0.004 * hit, 1, (c) => {
        ui.drawIcon(c, 'clock', 0, -100, 120, '#e8902f'); txt(c, '3-second', 0, 40, 124, '#2a2d45'); txt(c, 'memory', 0, 142, 84, '#8a6f58'); });
      ui.crossOut(S, t, { x: 1335, y: 505, w: 700, h: 190, width: 20, t0: B5.myth - 0.75, color: '#e8453c' });
      ui.stamp(S, t, { text: 'myth', x: 1400, y: 800, t0: B5.myth - 0.1, size: 190, rot: -0.12, color: '#e8453c' });
    },
    sfx: [[0, 'swish', { gain: -8 }], [B5.mem - 0.25, 'whoosh', { pan: 0.4, gain: -4 }], [B5.myth - 0.75, 'scribble'], [B5.myth - 0.5, 'scribble', { pitch: 2 }], [B5.myth + 0.04, 'stamp'], [B5.myth + 0.3, 'bloop']],
    doc: { visual: 'A paper card reading “3-second memory” slides in beside the bowl, is crossed out by hand and stamped “myth”.', acting: 'The goldfish turns to read the card, narrows its eyes at it, then looks smug.', camera: 'Close on the bowl at left, slow push-in.', env: 'Living-room sideboard, sofa behind.', audio: 'Card whoosh, marker strokes, stamp thud, one bubble.', transition: 'Cut to the lab.' } },
  { id: '3.5c', start: T35c,
    build(S) {
      const R = { set: stages.lab(S), sci: cast('sciB'), board: props.clipboard(), cals: [] }; R.set.bench.visible = false; S.scene.add(R.sci.root);
      R.set.screen.draw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); tr.drawSpecies(c, 'goldfish', w * 0.62, h * 0.5, h * 0.7, '#ffb347'); });
      R.tank = tank({ parent: S.scene, pos: [0, 0, 0.1], w: 2.1 });
      R.fish = new Goldfish({ parent: S.scene, scale: 2.7, colors: GOLD });
      R.ring = mesh(geo.torus(0.17, 0.035, 10, 28), toon(0xe8352c, { emissive: 0x3a0505 }), { parent: S.scene, pos: [-0.62, 1.38, 0.28], rot: [PI / 2, 0, 0] });
      R.flakes = [0, 1, 2, 3, 4].map((i) => rb(S.scene, 0xffc83d, 0.035, 0.012, 0.03, -0.62 + 0.16 * (hash(i) - 0.5), 1.36, 0.28 + 0.14 * (hash(i + 9) - 0.5), 0.004));
      ['january', 'february', 'march', 'april'].forEach((m, i) => R.cals.push(props.calendarPage({ parent: S.scene, pos: [-1.55, 2.0, -2.05], scale: 1.45, title: m, big: String([2, 9, 17, 28][i]) })));
      R.sci.attach(R.board.root || R.board, 'handL', { pos: [0, 0.08, 0.08], rot: [-0.5, -0.2, 0] });
      return R;
    },
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([0.25 + 0.1 * k, 1.5, 5.15 - 0.3 * k], [0.24, 1.22, 0], 30);
      const m0 = C5.rem - 0.35, months = [m0, m0 + 0.32, m0 + 0.64];
      const mi = months.filter((x) => t >= x + 0.12).length;
      R.cals.forEach((c, i) => { const flip = i < 3 ? tw(t, months[i], months[i] + 0.2, 0, 1, ease.in) : 0; (c.root || c).visible = i === mi || i === mi + 1; (c.root || c).position.z = -2.05 + (i === mi ? 0.06 : 0); (c.root || c).position.y = 2.0 - (i === mi ? 0.5 * flip : 0); (c.root || c).rotation.z = (i === mi ? -0.5 * flip : 0); });
      const again = C5.months - 0.55, x = kf(t, [[0, 0.62], [0.2, 0.62], [1.05, -0.45, ease.inOut], [m0 - 0.05, -0.45], [m0 + 0.75, 0.62, ease.inOut], [again, 0.62], [again + 0.7, -0.45, ease.inOut]]);
      const vx = (kf(t + 0.03, [[0, 0.62], [0.2, 0.62], [1.05, -0.45, ease.inOut], [m0 - 0.05, -0.45], [m0 + 0.75, 0.62, ease.inOut], [again, 0.62], [again + 0.7, -0.45, ease.inOut]]) - x), near = clamp((-0.05 - x) / 0.4);
      const f = R.fish; f.reset(t); f.p.x = x; f.p.z = 0.28; f.p.y = 0.98 + 0.2 * near; f.p.yaw = -PI / 2 + 0.35 + kf(t, [[0, 0], [m0 - 0.05, 0], [m0 + 0.15, 2.4], [again - 0.2, 2.4], [again, 0]]); f.p.pitch = -0.4 * near; f.idle(t); f.swim(t * 9, 0.5 + 25 * Math.abs(vx)); f.express(near > 0.8 ? 'smug' : 'neutral'); f.p.mouth = near > 0.9 ? 0.5 + 0.5 * Math.sin(t * 16) : 0; f.apply();
      R.ring.position.y = 1.38 + 0.012 * Math.sin(t * 3) - 0.03 * (bump(t, 1.05, 0.3) + bump(t, again + 0.7, 0.3));
      const ate = [1.1, 1.25]; R.flakes.forEach((q, i) => { q.visible = t < ate[i % 2] || (t > again - 0.2 && t < again + 0.7 + 0.1 * (i % 3)); });
      const s = R.sci; s.reset(t).idle(t); s.p.x = 1.78; s.p.z = 0.62; s.p.yaw = -0.45;
      s.mood([[0, 'neutral'], [1.05, 'surprise'], [m0, 'thinking'], [again + 0.65, 'wow']], t); s.gesture('holdL');
      if (t < 1.4 || t > again) s.lookAt([x, 1.1, 0.28]); else s.p.lookY = -0.6;
      const wr = Math.max(bump(t, 1.2, 0.35), bump(t, again + 0.72, 0.35)); s.p.handR = [-0.02 + 0.05 * wr * Math.sin(t * 40), 0.22 + 0.06 * wr, 0.42]; s.p.gripR = 'fist'; s.apply();
      for (const [i, a] of [1.3, again + 0.75].entries()) { const q = S.stage.project(s.headWorld(-0.55, 0.32 + 0.16 * i, 0.1)); const e = pop(t, a, 0.25); if (t > a) S.ov.add((c) => ui.drawIcon(c, 'check', q[0], q[1] - 0, 84 * e, '#39c86a')); }
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: 0.25 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.25, 'ding', { gain: -5 }], [0.4, 'bubbles', { gain: -6 }], [1.05, 'bloop'], [1.3, 'scribble', { gain: -4 }], [C5.rem - 0.35, 'paper'], [C5.rem - 0.03, 'paper', { pitch: 1 }], [C5.rem + 0.29, 'paper', { pitch: 2 }], [C5.months + 0.15, 'bloop', { pitch: 3 }], [C5.months + 0.2, 'scribble', { gain: -4 }]],
    doc: { visual: 'Lab tank: a goldfish swims straight to a red feeding ring. The wall calendar flips from january to april – and it swims to the very same ring. Pill: “real today”.', acting: 'The scientist watches, ticks the clipboard, looks up amazed when it works again months later.', camera: 'Medium-wide, slow push-in.', env: 'Bright blue lab with an aquarium in the middle.', audio: 'Bubbles, pen ticks, three calendar pages, a bloop at the ring.', transition: 'Cut to an extreme close-up.' } },
  { id: '3.5d', start: T35d, build: (S) => aquarium(S),
    update(S, t, R) {
      const k = push(S, t, ease.inOut); S.stage.cam([SB[0] + 0.06, 0.94, SB[2] + 1.72 - 0.22 * k], [SB[0] + 0.05, 0.95, SB[2]], 27);
      const u = tw(t, 0.25, S.dur - 0.5, 0, 1, ease.linear), tx = lerp(-1.9, 1.0, u), look = clamp((tx - SB[0]) / 0.8, -1, 1);
      const f = R.fish; f.reset(t); [f.p.x, f.p.y, f.p.z] = R.c; f.p.z += 0.12; f.p.scale = 3.3; f.p.yaw = 0.35 * look; f.idle(t, 0.5); f.express('judging'); f.p.lookX = look; f.p.lookY = 0.15; f.p.blink = bump(t, D5.every + 0.35, 0.3); f.apply();
      const m = R.mango; m.reset(t).idle(t, 0.4); m.walkBetween(t, 0.25, S.dur - 0.5, [-1.9, 0.0], [1.0, 0.0], { cycles: 5, ease: ease.linear }); m.mood([[0, 'happy'], [D5.every - 0.1, 'suspicious'], [D5.every + 0.35, 'worried']], t); if (t > D5.every - 0.1) m.lookAt([SB[0], 1.0, SB[2]]); m.apply();
    },
    sfx: [[0, 'underwater', { dur: 2.6, gain: -2 }], [0.3, 'footstep', { n: 5, gain: -10 }], [D5.rem, 'bloop'], [D5.every, 'timpani', { gain: -7 }], [D5.every + 0.35, 'bloop', { pitch: -4 }]],
    doc: { visual: 'Extreme close-up through the glass: the goldfish hovers dead still, judging, its eyes following Mango as he crosses the room behind the bowl.', acting: 'Only the eyes move, then one slow blink. Mango feels it and glances over, uneasy.', camera: 'Extreme close-up, creeping closer.', env: 'Water and glass, the living room beyond.', audio: 'Muffled water, distant steps, a low timpani.', transition: 'Cut into a faded flashback.' } },
  { id: '3.5e', start: T35e,
    build(S) { const R = aquarium(S, [-1.35, 0, 1.25]); R.set.tvGroup.visible = false; S.stage.look({ lightCol: 0xf3ead2, shadeCol: 0xb3a68f, rimCol: 0xe8dcc0 });
      rooms.sideTable({ parent: S.scene, pos: [1.35, 0, 1.0], w: 0.6, h: 0.5 }); fishFood({ parent: S.scene, pos: [1.35, 0.52, 1.0], scale: 3.6 });
      R.case = props.suitcase({ color: 0xe8604c }); R.mango.attach(R.case, 'handR', { pos: [0, 0, 0] }); return R; },
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([0 + 0.1 * k, 1.35, 5.6 - 0.3 * k], [0, 1.02, 0.8], 31);
      const f = R.fish; f.reset(t); [f.p.x, f.p.y, f.p.z] = R.c; f.p.x += 0.04; f.p.yaw = 1.15; f.idle(t, 0.5); f.mood([[0, 'shocked'], [0.7, 'sad']], t); f.p.lookX = 0.6; f.apply();
      const m = R.mango; m.reset(t).idle(t, 0.4); m.walkBetween(t, -0.4, 1.5, [-0.7, 0.2], [2.7, 0.2], { cycles: 4 }); m.express('grin'); m.p.handL = [0.5, 0.75 + 0.1 * Math.sin(t * 14), 0.1]; m.p.gripL = 'open'; m.p.handR = [-0.34, 0.02, 0.08]; m.p.gripR = 'fist'; m.apply();
      ui.tint(S, '#c9a56a', 0.24); S.ov.add((c) => { const g = c.createRadialGradient(960, 540, 420, 960, 540, 1100); g.addColorStop(0, 'rgba(255,244,214,0)'); g.addColorStop(1, 'rgba(255,240,206,0.6)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
      paperCard(S, 960, 205, 1160, 190, -0.01, pop(t, 0.02, 0.2), (c) => { ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].forEach((d, i) => { const x = (i - 3) * 158; txt(c, d, x, 0, 62, '#6b5a48', { w: 800 }); if (i) { c.strokeStyle = '#e2d3b4'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 79, -70); c.lineTo(x - 79, 70); c.stroke(); }
        const a = clamp((t - 0.2 - i * 0.13) / 0.12); if (a > 0) { c.strokeStyle = '#e8453c'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 56, -56); c.lineTo(x - 56 + 112 * clamp(a * 2), -56 + 112 * clamp(a * 2)); c.stroke(); if (a > 0.5) { c.beginPath(); c.moveTo(x + 56, -56); c.lineTo(x + 56 - 112 * (a * 2 - 1), -56 + 112 * (a * 2 - 1)); c.stroke(); } } }); });
      ui.flash(S, t, 0, 0.18, '#fff6df');
    },
    sfx: [[0, 'harp', { gain: -8 }], ...[0, 1, 2, 3, 4, 5, 6].map((i) => [0.2 + i * 0.13, 'scribble', { gain: -9, pitch: i }]), [0.2, 'footstep', { n: 4, gain: -8 }], [1.0, 'door_close', { pan: 0.6, gain: -4 }]],
    doc: { visual: 'Faded flashback: the days of a week are crossed out one by one, Mango marches off waving with a suitcase, and the fish stares across the room at the tub of food it cannot reach.', acting: 'Mango cheerful and oblivious; the fish goes from shock to quiet sadness.', camera: 'Wide shot, light push-in, sepia edges.', env: 'The living room, washed out like an old photo.', audio: 'Dream harp, seven pen strokes, a door shutting.', transition: 'Hard cut back to the present.' } },
  { id: '3.5f', start: T35f,
    build(S) { const R = aquarium(S); R.food = fishFood({ parent: S.scene, scale: 2.1 }); R.fl = Array.from({ length: 22 }, (_, i) => rb(S.scene, [0xffc83d, 0xff7a3d, 0xe8453c][i % 3], 0.03, 0.01, 0.026, 0, 0, 0, 0.004)); return R; },
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([-0.3, 1.2, 4.7 - 0.2 * k], [-0.36, 1.02, 1.0], 29);
      const f = R.fish; f.reset(t); [f.p.x, f.p.y, f.p.z] = R.c; f.p.z += 0.06; f.p.yaw = 0.55; f.idle(t, 0.4); f.express('judging'); f.p.lookX = 0.6; f.p.lookY = 0.7; f.p.mouth = 0.7 * bump(t, 0.35, 0.3) + 0.6 * bump(t, 0.6, 0.3); f.apply();
      const go = tw(t, F5.sprinkle - 0.32, F5.sprinkle, 0, 1, ease.outBack), sh = t > F5.sprinkle ? Math.sin((t - F5.sprinkle) * 34) : 0;
      const m = R.mango; m.reset(t).idle(t, 0.4); m.p.x = SB[0] + 0.72; m.p.z = 0.72; m.p.yaw = -0.5; m.mood([[0, 'shock'], [F5.sprinkle - 0.2, 'sheepish']], t); m.p.sweat = tw(t, 0.4, 0.7, 0, 1); m.lookAt([R.c[0], R.c[1], R.c[2]]); m.p.squash += 0.05 * bump(t, 0.05, 0.3);
      m.p.handWorldR = [lerp(SB[0] + 0.42, SB[0] + 0.16, go), lerp(0.72, 1.4, go) + 0.05 * sh, 1.18]; m.p.gripR = 'fist'; m.apply();
      const h = m.handWorld('R'); R.food.position.set(h.x - 0.03, h.y - 0.02, h.z + 0.06); R.food.rotation.z = 2.3 * go + 0.15 * sh;
      R.fl.forEach((q, i) => { const u = (t - F5.sprinkle - i * 0.03) / 0.35; q.visible = u > 0; const a = clamp(u); q.position.set(SB[0] + 0.04 + 0.24 * (hash(i) - 0.5), lerp(1.36, TOP + 1.32 * BR + 0.012, a * a), SB[2] + 0.02 + 0.2 * (hash(i + 40) - 0.5)); q.rotation.set(a * 5, i, a * 3 * (a < 1 ? 1 : 0)); });
      tr.say(S, t, { text: 'i remember.', from: 'goldfish', at: f.headWorld(0, 0.07, 0), t0: F5.say, decode: 0.16, side: 'left', size: 58, mood: 'quiet' });
    },
    sfx: [[F5.say + 0.2, 'tr_ding'], [0.05, 'bloop'], [0.12, 'music_stop', { dur: 0.9 }], [0.5, 'gulp', { gain: -3 }], [F5.sprinkle, 'kibble', { gain: -5 }], [F5.sprinkle + 0.35, 'kibble', { gain: -5, pitch: 2 }]],
    doc: { visual: 'Back to now: one small bubble from the bowl, “i remember.” Mango, caught, shakes a guilty double helping into the water.', acting: 'Mango freezes, sweats, then sprinkles far too fast with a sheepish smile. The fish does not blink.', camera: 'Medium two-shot, bowl in front, slight push-in.', env: 'Living-room sideboard in daylight.', audio: 'Translator ding into a beat of silence, a gulp, flakes pattering.', transition: 'Hard cut to the vet.' } },
];

// ───────── 3.6 — the vet (sincere) ─────────
const VT = [-0.35, 0, 0.9], VH = 0.4, VX = 0.84;
const pawArt = (bg, col) => (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); tr.paw(c, w / 2, h / 2, w * 0.72, col, -0.15); };
function surgery(S) {
  const R = { set: rooms.doctorOffice(S), dog: new Dog({ parent: S.scene }), mango: cast('mango'), vet: cast('doctor') };
  S.scene.add(R.mango.root, R.vet.root); R.set.bed.visible = false; R.set.stool.visible = false; R.set.paper.visible = false;
  const art = [[-2.3, 0xfff3e0, '#fff3e0', '#ff8a5c'], [-1.4, 0, '#5aa8e8', '#ffffff']];
  art.forEach(([x, , bg, col]) => { const p = rooms.poster({ w: 0.72, h: 0.88, draw: pawArt(bg, col) }); (p.root || p).position.set(x, 1.86, -1.93); S.scene.add(p.root || p); });
  R.set.monitor.draw((c, w, h) => tr.paw(c, w / 2, h / 2, h * 0.7, '#63f5e1', 0));
  const g = group({ parent: S.scene, pos: VT }); rb(g, toon(0xdfe7f2, { spec: 0.5 }), 1.3, 0.06, 0.72, 0, VH - 0.03, 0, 0.03); rb(g, 0x6fc3b8, 1.22, 0.035, 0.64, 0, VH + 0.002, 0, 0.015); rb(g, 0xaab6cc, 0.2, VH - 0.08, 0.2, 0, (VH - 0.08) / 2 + 0.03, 0, 0.03); rb(g, 0x8794b0, 0.8, 0.06, 0.5, 0, 0.03, 0, 0.025);
  R.phone = props.phone({ parent: S.scene, scale: 1.15, draw: (c, w, h) => tr.drawLive(c, w, h, { from: 'dog', state: 'listening', t: 0 }) });
  return R;
}
const phoneAt = (R, p, ry = -0.25, rx = -0.22) => { R.phone.root.position.set(...p); R.phone.root.rotation.set(rx, ry, 0); };
const PH = [-0.02, VH + 0.19, 1.16];
/** Biscuit on the table; tremble 0..1 */
const patient = (R, t, tremble, yaw = 0.35) => { const d = R.dog; d.reset(t).idle(t, 0.6); d.p.sit = 1; d.p.x = VT[0] + 0.007 * tremble * Math.sin(t * 52); d.p.y = VH + 0.02; d.p.z = VT[2] - 0.06; d.p.yaw = yaw; d.p.ears = -0.6 * tremble; d.p.tail = 0.1; return d; };
const owner = (R, t) => { const m = R.mango; m.reset(t).idle(t, 0.6); m.p.x = VT[0] - 0.74; m.p.z = VT[2] - 0.2; m.p.yaw = 0.55; return m; };
const petting = (m, t, k = 1) => m.reach('L', [VT[0] - 0.17, VH + 0.42 + 0.04 * k * Math.sin(t * 4), VT[2] - 0.08]);
const vetAt = (R, t) => { const v = R.vet; v.reset(t).idle(t, 0.6); v.p.x = VX; v.p.z = VT[2] - 0.05; v.p.yaw = -0.8; return v; };
const warm = (S) => S.stage.look({ lightCol: 0xffecd2, shadeCol: 0xd8b8c8, rimCol: 0xffe0b8 });

const A6 = { matters: at('3.6', 'matters') - T36a, the: at('3.6', 'The vet') - T36a, vet: at('3.6', 'vet') - T36a };
const B6 = { doctor: at('3.6', 'doctor') - T36b, look: at('3.6', 'look') - T36b, patient: at('3.6', 'patient') - T36b, where: at('3.6', 'Where') - T36b };
const C6 = { ans: at('3.6', 'answer') - T36c };
const D6 = { that: at('3.6', "that's") - T36d, want: at('3.6', 'want') - T36d };
const E6 = { usually: at('3.6', 'usually') - T36e, i: at('3.6', 'I ate') - T36e, sock: at('3.6', 'sock') - T36e };

const CARRIER = [0.78, 0.44, -0.6];
function carrier(parent) {
  const g = group({ parent, pos: CARRIER }), c = 0xf08a5d, w = 0.66, h = 0.6, d = 0.62;
  rb(g, 0xfdf3e2, w, 0.06, d, 0, 0.03, 0); rb(g, c, w, 0.05, d, 0, h, 0); rb(g, c, w, h, 0.04, 0, h / 2, -d / 2 + 0.02); for (const s of [-1, 1]) rb(g, c, 0.04, h, d, s * (w / 2 - 0.02), h / 2, 0);
  for (const s of [-1, 1]) rb(g, 0xfdf3e2, 0.05, h, 0.04, s * (w / 2 - 0.02), h / 2, d / 2, 0.015); rb(g, 0xfdf3e2, w, 0.05, 0.04, 0, h, d / 2, 0.015); rb(g, 0xfdf3e2, w, 0.09, 0.04, 0, 0.045, d / 2, 0.015);
  mesh(geo.torus(0.1, 0.022, 8, 18, PI), 0x3a3f5c, { parent: g, pos: [0, h + 0.02, 0] }); return g;
}
function sockJar() {
  const g = group({}); const M = toon(0xd8f2ff, { transparent: true, opacity: 0.28, spec: 0.8, rim: 0.6 });
  const cols = [[0xfff6e8, 0xe8453c], [0x5aa8e8, 0xffffff], [0xffc83d, 0x8a4fd6], [0x57c98a, 0xffffff], [0xff8ab0, 0x5b3f8f], [0x7d6bf0, 0xffd45e]];
  for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.11 + 0.05 * hash(i), [color, accent] = cols[i % 6]; K.sock({ parent: g, color, accent, scale: 0.85, pos: [r * Math.cos(a), 0.07 + 0.033 * i, r * Math.sin(a) + 0.03], rot: [1.2 + 0.5 * hash(i + 3), a, 0.8 * (hash(i + 7) - 0.5)] }); }
  mesh(geo.cyl(0.29, 0.29, 0.62, 30), M, { parent: g, pos: [0, 0.31, 0], cast: false }); mesh(geo.cyl(0.27, 0.27, 0.07, 30), 0xe8604c, { parent: g, pos: [0, 0.65, 0] }); mesh(geo.torus(0.28, 0.02, 8, 30), 0xeafaff, { parent: g, pos: [0, 0.02, 0], rot: [PI / 2, 0, 0] });
  const lab = canvasTex(512, 200, (c, w, h) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(0, 0, w, h, 30); c.fill(); c.strokeStyle = '#e8604c'; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28); txt(c, 'this month', w / 2, h / 2 + 4, 88, '#2a2d45'); });
  mesh(geo.plane(0.5, 0.195), toon(0xffffff, { map: lab.tex, flat: 0.6, rim: 0 }), { parent: g, pos: [0, 0.27, 0.305], cast: false });
  return g;
}
function lightBox(S, pos, w, h) {
  const g = group({ parent: S.scene, pos }); rb(g, 0x47506e, w + 0.14, h + 0.14, 0.08, 0, 0, 0, 0.04);
  const film = canvasTex(900, 600, (c, W, H) => tr.drawXray(c, W, H, { thing: 'sock' }));
  const on = mesh(geo.plane(w, h), toon(0xffffff, { map: film.tex, flat: 1, rim: 0 }), { parent: g, pos: [0, 0, 0.045], cast: false }), off = mesh(geo.plane(w, h), toon(0x2a3350, { flat: 1, rim: 0 }), { parent: g, pos: [0, 0, 0.05], cast: false }), gl = glow(0x9fe0ff, w * 1.8, 0, { parent: g, pos: [0, 0, 0.12] });
  return (k) => { off.visible = k < 0.5; on.visible = k >= 0.5; gl.material.opacity = 0.22 * k; };
}

const s36 = [
  { id: '3.6a', start: T36a, build: (S) => { const R = surgery(S); R.phone.root.visible = false; return R; },
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([0.35 - 0.1 * k, 1.4, 5.9 - 0.45 * k], [0.35 - 0.1 * k, 0.95, 0], 31);
      const w0 = A6.the - 0.85, w1 = A6.vet + 0.35;
      R.set.door.setOpen(tw(t, w0 - 0.2, w0 + 0.2, 0, 1, ease.out));
      const v = R.vet; v.reset(t).idle(t, 0.6); v.walkBetween(t, w0, w1, [2.85, -1.9], [VX + 0.2, VT[2] - 0.05], { cycles: 5 }); if (t > w1) v.p.yaw = lerp(v.p.yaw, -0.6, tw(t, w1, w1 + 0.3)); v.root.visible = t > w0 - 0.25; v.express('happy'); if (t > w0) v.lookAt([VT[0], 1.0, VT[2]]); v.apply();
      const d = patient(R, t, lerp(1, 0.4, tw(t, w1, w1 + 0.4)), kf(t, [[0, 0.1], [w0 + 0.1, 0.1], [w0 + 0.4, 0.5]])); d.mood([[0, 'sad'], [A6.vet + 0.1, 'neutral']], t); d.p.headYaw = kf(t, [[0, -0.3], [w0, -0.3], [w0 + 0.25, 0.45]]); d.p.headDrop = 0.15; d.apply();
      const m = owner(R, t); m.mood([[0, 'worried'], [A6.vet, 'hopeful']], t); petting(m, t); if (t < w0 + 0.1) m.lookAt([VT[0], 1.05, VT[2]]); else m.lookAt([v.p.x, 1, v.p.z]); m.apply();
    },
    sfx: [[0, 'whine', { gain: -5 }], [0.9, 'pat', { gain: -5 }], [1.4, 'pat', { gain: -6 }], [A6.the - 1.05, 'door_open', { pan: 0.5, gain: -4 }], [A6.the - 0.7, 'footstep', { n: 4, pan: 0.4, gain: -5 }]],
    doc: { visual: 'A vet’s surgery with paw-print posters. Biscuit sits on the exam table, trembling; Mango keeps a hand on his back. The vet comes in through the door.', acting: 'Ears flat, the dog leans a little into Mango; both look up when the vet enters with a kind smile.', camera: 'Wide shot, slow push-in.', env: 'Soft pink and pale-green surgery, table in the middle.', audio: 'A small whine, gentle pats, door and calm steps.', transition: 'Cut closer on “for the first time ever”.' } },
  { id: '3.6b', start: T36b, build: surgery,
    update(S, t, R) {
      const k = push(S, t, ease.inOut); S.stage.cam([0.3 - 0.05 * k, 1.12, 4.95 - 0.4 * k], [0.14, 1.02, 0.7], 29);
      const put = tw(t, 0.35, 0.95, 0, 1, ease.inOut), lean = tw(t, B6.look - 0.1, B6.patient + 0.1, 0, 1, ease.inOut);
      const v = vetAt(R, t); v.p.yaw = -0.62; v.p.lean = 0.2 * lean; v.p.y = -0.05 * lean; v.mood([[0, 'happy'], [B6.look, 'pleased'], [B6.where + 0.1, 'hopeful']], t);
      if (t < 1.4) { v.reach('R', [lerp(0.4, PH[0] + 0.06, put), lerp(0.8, PH[1] + 0.02, put), lerp(1.2, PH[2] - 0.02, put)]); } else if (t > B6.look - 0.2) { v.reach('R', [VT[0] + 0.34, VH + 0.46, VT[2] + 0.24]); v.p.gripR = 'open'; }
      v.lookAt(t < 1.1 ? PH : [VT[0], 1.02, VT[2] + 0.2], 0.45); v.talkAuto(t, clamp((t - B6.where) / 0.1) * (1 - clamp((t - B6.where - 0.8) / 0.1))); v.apply();
      if (t < 0.95) { const h = v.handWorld('R'); phoneAt(R, [lerp(h.x - 0.05, PH[0], put), lerp(h.y + 0.1, PH[1], put), lerp(h.z + 0.08, PH[2], put)]); } else phoneAt(R, PH);
      if (t > 0.6) R.phone.redraw((c, w, h) => tr.drawLive(c, w, h, { from: 'dog', state: 'listening', t, level: 0.4 }));
      const sn = bump(t, B6.look + 0.15, 1.0), d = patient(R, t, 0.4 * (1 - tw(t, B6.look, B6.patient))); d.mood([[0, 'neutral'], [B6.where + 0.35, 'confused']], t); d.p.headYaw = 0.25; d.p.headPitch = 0.3 * sn; d.p.headDrop = 0.25 * sn; d.apply();
      const m = owner(R, t); m.mood([[0, 'hopeful'], [B6.where, 'worried']], t); petting(m, t, 0.6); m.lookAt(t < B6.look ? [v.p.x, 1, v.p.z] : [VT[0], 1.05, VT[2]], 0.55); m.apply();
      tr.listen(S, t, { at: d.headWorld(0, 0, 0.1), r: 165, t0: B6.doctor, t1: B6.where - 0.25 });
      ui.bubble(S, t, { text: 'where does it hurt?', at: v.headWorld(-0.05, 0.5, 0.1), t0: B6.where - 0.12, size: 56, side: 'up' });
    },
    sfx: [[0.35, 'swish', { gain: -10 }], [0.95, 'tap'], [B6.doctor, 'tr_listen'], [B6.look + 0.25, 'sniff', { gain: -4 }], [B6.where - 0.12, 'bubble_pop', { gain: -6 }]],
    doc: { visual: 'The vet props a phone on the exam table, leans down to the dog’s eye level and lets him sniff her hand. The translator locks on. She asks: “where does it hurt?”', acting: 'She is unhurried and warm; the trembling stops, the dog tilts his head at a question nobody ever asked him.', camera: 'Medium three-shot at the dog’s eye level, slow push-in.', env: 'The same surgery; phone standing on the table.', audio: 'Phone tap, soft listening tone, sniffing.', transition: 'Cut in on “and get an answer”.' } },
  { id: '3.6c', start: T36c, build: surgery,
    update(S, t, R) {
      warm(S); const k = push(S, t); S.stage.cam([0.12, 1.1, 4.5 - 0.25 * k], [0.06, 0.97, 0.8], 28); phoneAt(R, PH);
      const h0 = C6.ans + 0.12, up = tw(t, 0.05, 0.4, 0, 1, ease.inOut), hand = tw(t, h0, h0 + 0.35, 0, 1, ease.inOut);
      const d = patient(R, t, 0, 0.25); d.express(t < h0 + 0.4 ? 'sad' : 'neutral'); d.p.pawFR = [0.03, 0.2 * up, 0.07 * up]; d.p.headPitch = 0.55 * up - 0.45 * tw(t, h0 + 0.25, h0 + 0.55); d.p.headYaw = 0.5 * tw(t, h0 + 0.25, h0 + 0.55); d.p.lookY = -0.7 * up; d.p.mouth = 0.35 * bump(t, C6.ans, 0.35); d.apply();
      const v = vetAt(R, t); v.p.x -= 0.02; v.p.yaw = -0.6; v.p.lean = 0.18; v.express('pleased'); v.lookAt([VT[0], 0.95, VT[2] + 0.2], 0.4); v.nod(t, C6.ans + 0.05, 2); v.reach('R', [lerp(VT[0] + 0.42, VT[0] + 0.15, hand), VH + 0.28, VT[2] + 0.2]); v.apply();
      const m = owner(R, t); m.mood([[0, 'worried'], [h0 + 0.3, 'relieved']], t); petting(m, t, 0.5); m.lookAt([VT[0], 0.9, VT[2] + 0.1], 0.5); m.p.squash += 0.04 * bump(t, h0 + 0.2, 0.3) - 0.03 * tw(t, h0 + 0.35, h0 + 0.7); m.apply();
      tr.say(S, t, { text: 'here.', from: 'dog', at: d.headWorld(0, 0.27, 0), t0: C6.ans - 0.45, mood: 'quiet', size: 66 });
    },
    sfx: [[C6.ans - 0.05, 'tr_ding', { gain: -3 }], [C6.ans + 0.45, 'pat', { gain: -8 }], [0, 'music_duck', { dur: 1.6 }]],
    doc: { visual: 'Biscuit lifts one paw and looks down at his own tummy. A quiet bubble: “here.” The vet nods and lays her hand exactly there.', acting: 'The dog is completely serious; the vet simply believes him; Mango finally breathes out.', camera: 'Close three-shot, barely moving.', env: 'Surgery in warmer light.', audio: 'Music dips; one soft translator chime.', transition: 'Soft cut to the waiting room.' } },
  { id: '3.6d', start: T36d,
    build(S) {
      const rm = rooms.room(S, { w: 10, d: 9, h: 5, wallZ: -1.7, wall: 0xf6d6a8, wall2: 0xf0b9a0, floor: 'wood', look: { lightCol: 0xffe9c8, shadeCol: 0xd9ae9e, rimCol: 0xffe2b0 }, light: { focus: [0, 0.6, -0.4], size: 5 } });
      rm.addToWall(rooms.windowWall({ view: 'sunset', w: 1.5, h: 1.05, curtainColor: 0xe8906a }), 0.25, 2.0); rm.addToWall(rooms.poster({ w: 0.66, h: 0.8, draw: pawArt('#6fc3b8', '#fff8e8') }), 2.2, 1.95);
      rooms.door({ parent: S.scene, pos: [-2.35, 0, -1.7], color: 0xf2a9b8, open: 1, outside: false }); rooms.plant({ parent: S.scene, pos: [2.95, 0, -1.2], kind: 'tall' }); rooms.rug({ parent: S.scene, pos: [0.3, 0, 0], w: 4.4, d: 2, color: 0xd98a6a, color2: 0xf0bd94 });
      for (const [x, col] of [[-0.3, 0x6fb3a8], [0.78, 0x6fb3a8], [1.9, 0x6fb3a8]]) rooms.chair({ parent: S.scene, pos: [x, 0, -0.65], color: col });
      carrier(S.scene);
      const R = { vet: cast('doctor'), gp: cast('grandpa'), aunt: cast('aunt'), dog: new Dog({ parent: S.scene, seed: 5, colors: { cream: 0xeceef2, caramel: 0x9aa0ae, collar: 0x3f6fb0 } }), cat: new Cat({ parent: S.scene, scale: 0.78, seed: 9, colors: { fur: 0xf2a65a, dark: 0xc9722e, cream: 0xfff0da } }), hen: new Bird({ kind: 'hen', parent: S.scene, scale: 1.05 }) };
      S.scene.add(R.vet.root, R.gp.root, R.aunt.root); return R;
    },
    update(S, t, R) {
      const k = push(S, t, ease.linear); S.stage.cam([-0.3 + 0.2 * k, 1.35, 5.75 - 0.25 * k], [-0.2 + 0.1 * k, 1.0, -0.5], 31);
      const t1 = 0.3, t2 = 1.0, t3 = D6.that, act = (x) => bump(t, x + 0.35, 0.4);
      const d = R.dog; d.reset(t).idle(t, 0.5); d.p.x = -1.12; d.p.z = -0.3; d.p.yaw = 0.15; d.p.sit = 1; d.express('sad'); d.p.headTilt = 0.2 * tw(t, t1, t1 + 0.4); d.p.mouth = 0.4 * act(t1); d.p.tail = 0.5 * tw(t, D6.want - 0.5, D6.want); d.apply();
      const c = R.cat; c.reset(t).idle(t, 0.5); c.p.x = CARRIER[0]; c.p.y = CARRIER[1] + 0.05; c.p.z = CARRIER[2] + 0.02; c.p.loaf = 1; c.express('bored'); c.p.mouth = 0.4 * act(t2); c.p.headTilt = -0.12 * tw(t, t2, t2 + 0.4); c.apply(); c.tail.mesh.visible = false; c.tailTip.visible = false;
      const seat = (h, x) => { h.reset(t).idle(t, 0.6); h.p.x = x; h.p.z = -0.55; h.sit(0.44); return h; };
      const g = seat(R.gp, -0.3); g.express('hopeful'); g.lookAt([-1.12, 0.8, -0.2]); g.reach('R', [-0.86, 0.6, -0.25]); g.apply();
      const a = seat(R.aunt, 1.9); a.express('pleased'); a.gesture('carry'); a.p.handL = [0.24, 0.12, 0.34]; a.p.handR = [-0.24, 0.12, 0.34]; a.p.headPitch = 0.12; a.p.lookY = -0.4; a.apply();
      const h = R.hen; h.reset(t); h.p.x = 1.9; h.p.y = 0.56; h.p.z = -0.12; h.p.yaw = -0.35; h.idle(t, 0.6); h.express('sad'); h.p.beak = 0.6 * act(t3); h.p.headTilt = 0.15; h.apply();
      const v = R.vet; v.reset(t).idle(t, 0.6); v.p.x = -2.47; v.p.z = -0.85; v.p.yaw = 0.7; v.mood([[0, 'happy'], [t3 + 0.3, 'pleased']], t); v.gesture('holdBoth'); v.p.handL = [0.1, 0.22, 0.3]; v.p.handR = [-0.08, 0.2, 0.32]; v.lookAt(kf(t, [[0, [-1.1, 0.8, -0.3]], [t2, [-1.1, 0.8, -0.3]], [t2 + 0.3, [0.78, 0.8, -0.4]], [t3 + 0.1, [0.78, 0.8, -0.4]], [t3 + 0.4, [1.9, 0.9, -0.1]]])); v.p.headRoll += 0.08; v.apply();
      const say = (text, from, p, t0, side = 'up') => tr.say(S, t, { text, from, at: p, t0, mood: 'quiet', size: 52, side });
      say('my tooth.', 'dog', d.headWorld(0, 0.28, 0), t1); say('my hip.', 'cat', [CARRIER[0], 1.13, CARRIER[2]], t2); say('my wing.', 'hen', [1.9, 0.6, 0.02], t3, 'down');
      if (t > t3 + 0.1) { /* the hen lifts the sore wing a little */ h.root.rotation.z = 0.05 * Math.sin((t - t3) * 3); }
    },
    sfx: [[0.7, 'tr_ding', { gain: -5, pan: -0.3 }], [1.4, 'tr_ding', { gain: -5, pan: 0.1, seed: 2 }], [D6.that + 0.4, 'tr_ding', { gain: -5, pan: 0.4, seed: 3 }], [D6.that + 0.9, 'cluck', { gain: -12, pan: 0.4 }]],
    doc: { visual: 'The waiting room in late sun: an old grey dog, a cat in a carrier, a hen on a lap. Each has one small bubble: “my tooth.” “my hip.” “my wing.” The vet stands in the doorway and smiles at them.', acting: 'Nobody performs; each animal just says it. The vet’s eyes go from one to the next.', camera: 'Wide shot, a very slow drift, held long.', env: 'Warm waiting room, sunset window, row of chairs.', audio: 'Three soft chimes, a single cluck, room for the music.', transition: 'Cut back to the table.' } },
  { id: '3.6e', start: T36e, build(S) { const R = surgery(S); R.xray = lightBox(S, [0.42, 1.98, -1.85], 1.75, 1.12); return R; },
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([0.15 + 0.05 * k, 1.25, 4.9 - 0.25 * k], [0.06, 1.16, 0], 31); phoneAt(R, PH);
      const on = E6.sock - 0.3; R.xray(t > on ? 1 : t > on - 0.16 && t < on - 0.08 ? 1 : 0);
      const d = patient(R, t, 0, 0.12); d.mood([[0, 'neutral'], [E6.usually, 'guilty']], t); d.p.lookX = kf(t, [[0, 0], [E6.usually, 0], [E6.usually + 0.15, -0.9], [E6.i - 0.1, -0.9], [E6.i + 0.05, 0.3]]); d.p.headPitch = 0.12; d.p.headTilt = 0.18 * tw(t, E6.usually, E6.usually + 0.3); d.p.mouth = 0.4 * bump(t, E6.i, 0.5); d.p.tail = 0.5 * tw(t, E6.sock, E6.sock + 0.2); d.apply();
      const v = vetAt(R, t), turn = tw(t, on - 0.25, on + 0.05, 0, 1, ease.inOut); v.p.x += 0.42 * turn; v.p.yaw = lerp(-0.7, -0.1, turn); v.mood([[0, 'pleased'], [E6.i + 0.1, 'deadpan']], t); if (t > on) v.p.blink = 0; if (turn > 0.5) { v.pointAt([0.6, 1.7, -0.6], 'R'); v.p.headYaw = -0.15; } else v.lookAt([VT[0], 1, VT[2] + 0.2]); v.apply();
      const m = owner(R, t); m.mood([[0, 'relieved'], [E6.i + 0.05, 'confused'], [E6.sock + 0.1, 'embarrassed']], t); petting(m, t, 0.4); m.lookAt(t < on ? [VT[0], 1.05, VT[2]] : [0.7, 1.9, -1.8]); m.apply();
      tr.say(S, t, { text: 'i ate a sock.', from: 'dog', at: d.headWorld(0, 0.27, 0), t0: E6.i - 0.4, side: 'up', size: 56 });
    },
    sfx: [[E6.usually, 'whine', { gain: -8 }], [E6.i, 'tr_ding'], [E6.sock - 0.3, 'click'], [E6.sock - 0.28, 'hum', { dur: 0.7, gain: -4 }]],
    doc: { visual: 'Back on the table, a sheepish Biscuit: “i ate a sock.” The vet’s light box flickers on: an X-ray of a dog with one unmistakable sock.', acting: 'Eyes slide away, head tilts, small guilty wag; the vet goes deadpan, Mango cringes.', camera: 'Medium-wide three-shot, slow push-in.', env: 'Surgery with a glowing light box on the wall.', audio: 'Tiny whine, translator chime, switch click and hum.', transition: 'Quick cut to the jar.' } },
  { id: '3.6f', start: T36f, build(S) { const R = surgery(S); R.xray = lightBox(S, [1.55, 1.93, -1.85], 1.6, 1.05); R.jar = sockJar(); S.scene.add(R.jar); R.phone.root.visible = false; R.mango.root.visible = false; return R; },
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([0.26, 1.1, 4.75 - 0.25 * k], [0.2, 0.93, 0.7], 27); R.xray(1);
      const dn = tw(t, 0, 0.22, 0, 1, ease.in), hit = bump(t, 0.22, 0.22);
      R.jar.position.set(0.02, VH + 0.02 + 0.34 * (1 - dn), VT[2] + 0.12); R.jar.rotation.z = 0.05 * wobble(t, 0.22, 7, 7); R.jar.scale.set(1 + 0.04 * hit, 1 - 0.05 * hit, 1 + 0.04 * hit);
      const v = vetAt(R, t); v.p.x = 0.96; v.p.yaw = -0.35; v.express('deadpan'); v.reach('R', [0.36, VH + 0.6 + 0.3 * (1 - dn), VT[2] + 0.16]); v.p.lookX = kf(t, [[0, -0.4], [0.5, -0.4], [0.62, 0]]); v.p.blink = bump(t, 0.85, 0.2); v.apply();
      const d = patient(R, t, 0, 0.45); d.p.x = -0.72; d.mood([[0, 'neutral'], [0.35, 'happy']], t); d.p.headYaw = 0.4; d.p.tail = t > 0.35 ? 1.3 : 0.2; d.p.bounce = 0.03 * hit; d.apply();
    },
    sfx: [[0.2, 'thud'], [0.22, 'clink'], [0.4, 'tail_thump', { n: 3, gain: -3 }]],
    doc: { visual: 'The vet sets a big jar on the table. It is already full of socks, and labelled “this month”.', acting: 'She looks at us, utterly deadpan. Biscuit admires the collection and wags.', camera: 'Close two-shot with the jar in the centre.', env: 'Surgery, the sock X-ray glowing behind.', audio: 'Glass thud, clink, tail thumping on steel.', transition: 'Hard cut to a boardroom.' } },
];

// ───────── 3.7 — honest feedback ─────────
const SPOT = { cream: 0xf6f6f8, caramel: 0x3f4354, collar: 0x8a4fd6 }, COCOA = { cream: 0xb98058, caramel: 0x6b4128, collar: 0x2f9e8f };
const A7 = { get: at('3.7', 'get their') - T37a, honest: at('3.7', 'honest') - T37a, fb: at('3.7', 'feedback') - T37a };
const B7 = { rev: at('3.7', 'reviewed') - T37b, cust: at('3.7', 'customers') - T37b, eat: at('3.7', 'eat it') - T37b };
const C7 = { one: at('3.7', 'One') - T37c, star: at('3.7', 'star') - T37c, tastes: at('3.7', 'Tastes') - T37c, bag: at('3.7', 'bag') - T37c };
const D7 = { learns: at('3.7', 'learns') - T37d, squeak: at('3.7', 'squeak was') - T37d, never: at('3.7', 'never') - T37d };
const E7 = { rev: at('3.7', 'revenge') - T37e };
const F7 = { app: at('3.7', 'whole app') - T37f, mute: at('3.7', 'mute') - T37f, btn: at('3.7', 'button') - T37f };
const HEY = [0.12, 0.95, 1.78], SLAP = F7.mute + 0.18, DOTS = [SLAP + 0.5, SLAP + 1.1];

function focusGroup(S) {
  const rm = rooms.room(S, { w: 10, d: 9, h: 5, wallZ: -1.9, wall: 0x8fb6e8, wall2: 0x6f97d6, floor: 'carpet', light: { focus: [0, 0.6, 0], size: 4.6 } });
  rm.addToWall(rooms.windowWall({ view: 'city', w: 2.6, h: 0.9, curtains: false }), 0.2, 2.05); rm.addToWall(rooms.poster({ text: 'be\nhonest', bg: 0xe8604c, w: 0.72, h: 0.86 }), -2.2, 1.95);
  rooms.plant({ parent: S.scene, pos: [3.0, 0, -1.3], kind: 'tall' });
  rb(S.scene, 0xf4e6cc, 3.9, 0.08, 0.86, 0.3, 0.5, 0.1); rb(S.scene, 0xffffff, 3.8, 0.46, 0.05, 0.3, 0.24, 0.46, 0.02); for (let i = 0; i < 6; i++) rb(S.scene, i % 2 ? 0xffd45e : 0xe8604c, 0.62, 0.16, 0.02, -1.27 + i * 0.63, 0.4, 0.492, 0.01);
  const R = { dogs: [COCOA, SPOT, undefined].map((colors, i) => new Dog({ parent: S.scene, seed: 3 + i * 4, ...(colors ? { colors } : {}) })), sci: cast('sciA'), clip: props.clipboard() };
  R.bowls = R.dogs.map((_, i) => K.petBowl({ parent: S.scene, name: '', color: [0x2f9e8f, 0x8a4fd6, 0xe8453c][i], scale: 0.95 }));
  R.bag = K.kibbleBag({ parent: S.scene, pos: [1.78, 0.54, 0.05], rot: [0, -0.2, 0], scale: 1.55 }); S.scene.add(R.sci.root); R.sci.attach(R.clip.root || R.clip, 'handL', { pos: [0, 0.08, 0.08], rot: [-0.5, -0.2, 0] });
  return R;
}
const DX = [-1.05, -0.12, 0.85];
const sitDog = (R, i, t) => { const d = R.dogs[i]; d.reset(t).idle(t); d.p.sit = 1; d.p.x = DX[i]; d.p.y = 0.18; d.p.z = -0.5; return d; };

function dayBoard(S, words, cols, scale = 1.5) {
  const R = { set: rooms.livingRoom(S, { time: 'day', pizza: 0 }), dog: new Dog({ parent: S.scene }) }; R.set.table.visible = false; R.set.tvGroup.visible = false;
  R.door = rooms.door({ parent: S.scene, pos: [1.75, 0, -1.9], color: 0x5aa8c8, outside: 'day' });
  R.sb = K.soundboard({ parent: S.scene, pos: [0, 0, 1.4], scale, ...(words ? { words, cols } : {}) }); return R;
}
/** a word popping out of a pressed button: the button itself is speaking (no translation) */
function soundCard(S, t, p3, text, t0, t1, col = '#ffc83d', dx = 0) {
  const q0 = S.stage.project(p3), q = [q0[0] + dx, q0[1]], k = pop(t, t0, 0.25) * (1 - tw(t, t1, t1 + 0.15, 0, 1)); if (t < t0 || k < 0.01) return; const y = q[1] - 40 - 130 * tw(t, t0, t0 + 0.3, 0, 1, ease.outBack);
  S.ov.add((c) => { c.save(); c.translate(q[0], y); c.scale(k, k); c.font = `900 76px ${FONT}`; const w = c.measureText(text).width + 170; c.shadowColor = 'rgba(20,10,40,.4)'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.fillStyle = col; c.beginPath(); c.roundRect(-w / 2, -62, w, 124, 34); c.fill(); c.beginPath(); c.moveTo(-24, 58); c.lineTo(24, 58); c.lineTo(0, 92); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = '#2a2d45'; const sx = -w / 2 + 34; c.beginPath(); c.moveTo(sx, -14); c.lineTo(sx + 16, -14); c.lineTo(sx + 36, -32); c.lineTo(sx + 36, 32); c.lineTo(sx + 16, 14); c.lineTo(sx, 14); c.fill(); c.strokeStyle = '#2a2d45'; c.lineWidth = 8; c.lineCap = 'round'; for (const r of [18, 34]) { c.beginPath(); c.arc(sx + 40, 0, r, -0.8, 0.8); c.globalAlpha = clamp((t - t0) * 4 - r / 34); c.stroke(); } c.globalAlpha = 1; txt(c, text, 42, 4, 76, '#2a2d45'); c.restore(); });
}

const s37 = [
  { id: '3.7a', start: T37a,
    build(S) { const R = { set: rooms.meetingRoom(S), boss: cast('boss'), a: cast('brad'), b: cast('date', { outfit: 'suit', top: 0x4a3f78 }) }; S.scene.add(R.boss.root, R.a.root, R.b.root); R.set.chairs.forEach((c, i) => { const s = R.set.anchors.seats[i]; if (s && s.side === 'near') (c.root || c).visible = false; }); return R; },
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([-0.2 + 0.2 * k, 1.6, 4.9 - 0.5 * k], [0, 1.45, -1.4], 31);
      R.set.screen.draw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); txt(c, 'customer feedback:', w / 2, h * 0.27, h * 0.17, '#fff'); txt(c, 'loading' + '.'.repeat(1 + Math.floor(t * 2.5) % 3), w / 2, h * 0.52, h * 0.17, '#ffc83d'); c.fillStyle = '#34406b'; c.beginPath(); c.roundRect(w * 0.15, h * 0.73, w * 0.7, h * 0.09, h * 0.045); c.fill(); c.fillStyle = '#ffc83d'; c.beginPath(); c.roundRect(w * 0.15, h * 0.73, w * 0.7 * clamp(0.1 + 0.2 * t - 0.08 * Math.max(0, t - 2.6)), h * 0.09, h * 0.045); c.fill(); });
      const P = [0, 1.9, -2.8], us = t > A7.honest + 0.05;
      const b = R.boss; b.reset(t).idle(t); b.p.x = -1.55; b.p.z = -1.65; b.p.yaw = 0.5; b.mood([[0, 'determined'], [A7.get, 'suspicious'], [A7.honest + 0.1, 'worried']], t); b.lookAt(us ? [0.2, 1.2, 4] : P, 0.65); b.gesture('cross'); b.apply();
      const m = R.a; m.reset(t).idle(t); m.p.x = 1.3; m.p.z = -1.65; m.p.yaw = -0.5; m.mood([[0, 'hopeful'], [A7.get, 'worried'], [A7.fb, 'scared']], t); m.p.sweat = tw(t, 0.6, 1.2, 0, 1); m.lookAt(P, 0.6); m.pose([[0, 'cheeks'], [A7.get - 0.1, 'wipeBrow'], [A7.fb, 'plead']], t); m.p.handR = [m.p.handR[0] + 0.06 * Math.sin(t * 9) * (t > A7.get && t < A7.fb ? 1 : 0), m.p.handR[1], m.p.handR[2]]; m.apply();
      const d = R.b; d.reset(t).idle(t); d.p.x = 2.3; d.p.z = -1.55; d.p.yaw = -0.5; d.mood([[0, 'neutral'], [A7.honest, 'shock'], [A7.fb + 0.2, 'worried']], t); d.lookAt(t > A7.fb ? [1.3, 1, -1.6] : P, 0.6); d.gesture(t > A7.honest ? 'chin' : 'hips'); d.apply();
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.4, 'tick', { n: 7, gain: -3 }], [A7.get, 'swish', { gain: -8 }], [A7.honest + 0.1, 'gulp'], [A7.fb + 0.3, 'beep', { gain: -8 }]],
    doc: { visual: 'A boardroom. The boss and two executives stare at a wall screen: “customer feedback: loading…”.', acting: 'The boss folds his arms, then shoots us a worried look; one executive mops his brow, the other freezes.', camera: 'Medium-wide over the long table, slow push-in.', env: 'Teal meeting room with a city view.', audio: 'Clock ticks, a gulp, one lonely beep.', transition: 'Cut to the focus group.' } },
  { id: '3.7b', start: T37b, build: focusGroup,
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([-0.2 + 0.25 * k, 1.3, 5.6 - 0.3 * k], [0.0, 0.98, 0], 31);
      R.bowls.forEach((b, i) => { b.root.position.set(DX[i], 0.54, 0.1); b.setFood(1); });
      R.dogs.forEach((_, i) => { const d = sitDog(R, i, t), look = B7.rev - 0.1 + 0.15 * i; d.express(i === 0 ? 'happy' : i === 1 ? 'neutral' : 'proud'); d.p.headPitch = 0.42 * tw(t, look, look + 0.25) - (i < 2 ? 0.42 * tw(t, B7.eat - 0.1, B7.eat + 0.15) : 0); d.p.headYaw = i < 2 ? (i ? 0.6 : 0.5) * tw(t, B7.eat - 0.05, B7.eat + 0.2) : 0; const bite = i === 2 ? tw(t, B7.eat - 0.12, B7.eat + 0.12, 0, 1, ease.inOut) : 0; d.p.headDrop = 0.75 * bite; d.p.headPitch += 0.25 * bite; d.p.tail = 0.8; d.apply(); });
      const s = R.sci; s.reset(t).idle(t); s.p.x = -2.05; s.p.z = 0.15; s.p.yaw = 0.6; s.mood([[0, 'happy'], [B7.eat, 'hopeful']], t); s.gesture('holdL'); s.p.handR = [-0.04 + 0.04 * Math.sin(t * 22) * bump(t, B7.cust, 0.7), 0.24, 0.42]; s.p.gripR = 'fist'; s.lookAt(t > B7.rev ? [0.4, 0.95, -0.4] : [-0.2, 1.6, 3], 0.7); s.apply();
    },
    sfx: [[0, 'swish', { gain: -6 }], [0.15, 'kibble', { gain: -4 }], [B7.rev, 'sniff', { gain: -4 }], [B7.cust, 'scribble', { gain: -7 }], [B7.eat + 0.05, 'crunch']],
    doc: { visual: 'A focus-group table: three dogs of different colours sit behind three bowls next to a big sack of dog food; a researcher with a clipboard waits.', acting: 'The dogs inspect their bowls like wine critics; Biscuit goes in first while the other two watch him.', camera: 'Wide table shot, drifting right.', env: 'Blue test room, poster “be honest”.', audio: 'Kibble, sniffing, pen, one crunch.', transition: 'Cut in on the verdict.' } },
  { id: '3.7c', start: T37c, build: focusGroup,
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([0.95 + 0.1 * k, 1.2, 3.95 - 0.2 * k], [0.72, 1.0, 0], 30);
      const nose = tw(t, C7.star + 0.25, C7.star + 0.42, 0, 1, ease.in), sh = tw(t, C7.star + 0.4, C7.star + 0.7, 0, 1, ease.out), go = tw(t, C7.bag - 0.6, C7.bag - 0.2, 0, 1, ease.inOut), chew = go >= 1 ? Math.sin((t - C7.bag) * 20) : 0;
      R.bowls.forEach((b, i) => { b.root.position.set(DX[i] - (i === 2 ? 0.34 * sh : 0), 0.54, 0.1 + (i === 2 ? 0.14 * sh : 0)); b.setFood(i === 2 ? 0.8 : 1); });
      const o = sitDog(R, 1, t); o.express(t > C7.tastes ? 'confused' : 'neutral'); o.p.headYaw = 0.75; o.apply(); const o2 = sitDog(R, 0, t); o2.express('happy'); o2.p.headYaw = 0.6; o2.apply();
      const d = sitDog(R, 2, t); d.mood([[0, 'neutral'], [C7.tastes - 0.05, 'sad'], [C7.bag - 0.35, 'excited']], t); d.p.mouth = 0.35 * Math.abs(Math.sin(t * 11)) * (t < C7.star + 0.2 ? 1 : 0) + 0.4 * bump(t, C7.tastes, 0.4); d.p.headYaw = -0.35 * nose * (1 - sh) - 0.1; d.p.headPitch = 0.45 * nose * (1 - tw(t, C7.star + 0.6, C7.star + 0.8)); d.p.headTilt = 0.18 * (1 - nose);
      d.p.x = DX[2] + 0.2 * go; d.p.z += 0.08 * go; d.p.yaw = 0.6 * go; if (go > 0) { d.p.headYaw = 0.35 * go; d.p.headPitch = 0.12 * go + 0.1 * chew; d.p.mouth = go >= 1 ? 0.6 + 0.3 * chew : d.p.mouth; d.p.headTilt = 0.28 * go + 0.12 * chew; d.p.tail = 1.8 * go; } d.apply();
      R.bag.position.x = 1.78 - 0.03 * go; R.bag.position.z = 0.05 - 0.2 * go; R.bag.rotation.z = 0.1 * go + 0.06 * chew; R.bag.rotation.y = -0.2 + 0.05 * chew;
      R.sci.root.visible = false;
      const c0 = C7.star + 0.1, kk = t > c0 ? lerp(1.9, 1, tw(t, c0, c0 + 0.12, 0, 1, ease.in)) : 0;
      paperCard(S, 440, 830, 620, 250, -0.06 + 0.03 * wobble(t, c0 + 0.12, 8, 7), kk, (c) => { for (let i = 0; i < 5; i++) ui.drawIcon(c, 'star', (i - 2) * 112, -32, 116, i ? '#d5d8e4' : '#ffb920'); txt(c, 'a very good boy', 0, 78, 44, '#7a8096', { w: 800 }); });
      const p = d.headWorld(0, 0.28, 0);
      tr.say(S, t, { text: 'one star.', from: 'dog', at: p, t0: C7.one - 0.08, t1: C7.tastes - 0.22, decode: 0, size: 62 });
      tr.say(S, t, { text: 'tastes like the bag.', from: 'dog', at: p, t0: C7.tastes - 0.08, decode: 0, size: 60 });
    },
    sfx: [[0.04, 'tr_ding'], [C7.star + 0.22, 'stamp'], [C7.star + 0.42, 'scrape'], [C7.tastes - 0.08, 'tr_ding'], [C7.bag - 0.15, 'rustle', { n: 1 }], [C7.bag + 0.05, 'crunch'], [C7.bag + 0.28, 'rustle'], [C7.bag + 0.42, 'crunch', { pitch: -2 }]],
    doc: { visual: 'Biscuit chews, considers, says “one star.” and nudges the bowl away with his nose. A review card slaps down: one star out of five. “tastes like the bag.” Then he starts chewing the actual bag.', acting: 'A solemn critic for two seconds, then pure delight with a mouthful of paper sack, tail going.', camera: 'Close on Biscuit, slow push-in.', env: 'Focus-group table, a second dog watching.', audio: 'Two chimes, card slap, bowl scrape, crunch and rustle.', transition: 'Cut to the toy lab.' } },
  { id: '3.7d', start: T37d,
    build(S) { const R = { set: stages.lab(S), des: cast('maker'), dog: new Dog({ parent: S.scene, colors: SPOT }) }; R.set.bench.visible = false; S.scene.add(R.des.root); props.pedestal({ parent: S.scene, pos: [0, 0, 0.3], h: 0.62 }); R.duck = K.squeakyToy({ parent: S.scene, kind: 'duck', scale: 3.4 }); R.top = 0.62; return R; },
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([0.25, 1.25, 4.9 - 0.45 * k], [0.12, 1.08, 0], 30);
      R.set.screen.draw((c, w, h) => { c.fillStyle = '#fff8e8'; c.fillRect(0, 0, w, h); txt(c, 'squeak quality', w * 0.42, h * 0.17, h * 0.15, '#2a2d45'); c.strokeStyle = '#39c86a'; c.lineWidth = 16; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); const n = 40 * clamp(t / 1.2); for (let i = 0; i <= n; i++) { const u = i / 40; c.lineTo(w * (0.1 + 0.74 * u), h * (0.88 - 0.55 * u * u)); } c.stroke(); if (t > 1.2) { c.fillStyle = '#39c86a'; c.beginPath(); c.moveTo(w * 0.8, h * 0.36); c.lineTo(w * 0.94, h * 0.36); c.lineTo(w * 0.87, h * 0.16); c.fill(); } });
      const sq = [0.12, D7.learns + 0.05, D7.squeak + 0.05], s = Math.max(...sq.map((x) => bump(t, x, 0.34)));
      R.duck.position.set(0, R.top + 0.03, 0.3); R.duck.rotation.y = 0.5; R.duck.scale.set(3.4 * (1 + 0.16 * s), 3.4 * (1 - 0.32 * s), 3.4 * (1 + 0.16 * s));
      const m = R.des; m.reset(t).idle(t); m.p.x = -0.82; m.p.z = 0.1; m.p.yaw = 0.6; m.mood([[0, 'grin'], [D7.never, 'proud']], t); m.reach('L', [-0.06, R.top + 0.5 - 0.12 * s, 0.32]); m.p.gripL = 'flat'; m.lookAt(t < D7.squeak ? [0, 0.9, 0.3] : [0.4, 1.3, 3], 0.7); m.p.bounce += 0.02 * s; m.apply();
      const d = R.dog; d.reset(t).idle(t, 0.25); d.p.sit = 1; d.p.x = 0.98; d.p.z = 0.35; d.p.yaw = -0.55; d.p.headYaw = -0.35; d.p.lookX = -0.6; d.express('neutral'); d.p.blink = 0.42; d.p.ears = -0.45; d.p.tail = 0; d.p.headDrop = 0.12 + 0.1 * k; d.apply();
      ui.tint(S, '#1a1038', 0.16 * tw(t, D7.never - 0.2, S.dur));
    },
    sfx: [[0.12, 'squeaky_toy'], [D7.learns + 0.05, 'squeaky_toy', { pitch: 1 }], [D7.squeak + 0.05, 'squeaky_toy', { pitch: 2 }], [D7.never, 'growl', { gain: -10, pitch: -2 }], [D7.never + 0.2, 'riser', { dur: 0.8, gain: -10 }]],
    doc: { visual: 'Toy lab: a designer proudly squeezes a rubber duck on a pedestal, a chart titled “squeak quality” climbs behind her. Beside them sits a spotted dog who only looks at the duck.', acting: 'She beams at every squeak; the dog does not move, eyes half shut, flat dark purpose.', camera: 'Medium two-shot, slowly tightening as the light falls.', env: 'Bright lab with a wall chart.', audio: 'Three squeaks, a very low growl, a small riser.', transition: 'Smash cut on “the point”.' } },
  { id: '3.7e', start: T37e,
    build(S) { stages.voidStage(S, { spot: false }); S.stage.look({ skyTop: 0x120c26, skyBottom: 0x3a1c40, lightCol: 0xffc890, shadeCol: 0x4a3a78, rimCol: 0xff7a5a, rim: 0.9 }); S.stage.light([0.95, 0.35, 0.35], [0, 0.5, 0], 3);
      const R = { dog: new Dog({ parent: S.scene, colors: SPOT }) }; K.toyRemains({ parent: S.scene, kind: 'duck', pos: [0.05, 0, 0.75], scale: 2.6, seed: 2 });
      R.fl = Array.from({ length: 34 }, (_, i) => mesh(geo.sphere(0.05, 10, 8), toon(0xfdf8ff, { rim: 0.4, flat: 0.45 }), { parent: S.scene, scale: [1 + 0.5 * hash(i), 0.7, 0.8 + 0.4 * hash(i + 5)] })); return R; },
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([-0.3 + 0.12 * k, 0.24, 3.75 - 0.3 * k], [0, 0.72, 0], 32);
      R.fl.forEach((q, i) => { const y = 2.4 * hash(i + 70) + 0.35 - t * (0.42 + 0.2 * hash(i + 30)) + (i % 3 ? 0 : 0.8); q.position.set(3.4 * (hash(i) - 0.5) + 0.12 * Math.sin(t * 2 + i), Math.max(0.04, y), 1.6 * hash(i + 20) - 0.6); });
      const d = R.dog; d.reset(t).idle(t, 0.3); d.p.z = 0.1; d.p.yaw = 0.2; d.p.pawFR = [-0.02, 0.0, 0.12]; d.express('proud'); d.p.blink = 0.38; d.p.ears = -0.2; d.p.headDrop = 0.1; d.p.headPitch = 0.12; d.p.headYaw = -0.2; d.p.tail = 0.25; d.p.tailLift = 0.8; d.apply();
      tr.say(S, t, { text: 'it knows what it did.', from: 'dog', at: d.headWorld(0, 0.3, 0), t0: 0.02, side: 'left', size: 58 });
      S.ov.label({ text: 'revenge', x: 1480, y: 330, size: 130, t, t0: E7.rev, color: '#ff6a55', rot: -0.06 });
    },
    sfx: [[0, 'rip'], [0.12, 'rip', { pitch: -3 }], [0.02, 'impact', { gain: -5 }], [0, 'music_stop', { dur: 1.9 }], [0.42, 'tr_ding', { pitch: -3 }], [E7.rev, 'timpani'], [1.2, 'wind', { dur: 1.1, gain: -12 }]],
    doc: { visual: 'Smash cut, low angle, hard side light: the duck torn open, stuffing drifting down like snow, the dog standing over it. Bubble: “it knows what it did.” Label: “revenge”.', acting: 'Perfectly calm. One paw forward, chin low, a single slow tail wag.', camera: 'Very low angle, slow push-in.', env: 'Dark void, one amber side light.', audio: 'Ripping, boom, music cut; wind and one low drum on “revenge”.', transition: 'Cut to 3 a.m.' } },
  { id: '3.7f', start: T37f,
    build(S) { const R = { set: rooms.bedroom(S, { time: 'night' }), mango: cast('mango'), dog: new Dog({ parent: S.scene }) }; S.scene.add(R.mango.root); S.stage.look({ exposure: 0xe6e8ff }); glow(0x9fb4ff, 3, 0.18, { parent: S.scene, pos: [-1.1, 1, 0.4] });
      R.phone = props.phone({ parent: S.scene, scale: 1.05, draw: (c, w, h) => tr.drawLive(c, w, h, { from: 'dog', state: 'result', text: 'hey.', t: 0 }) }); R.phone.root.position.set(0.5, 0.63, -0.42); R.phone.root.rotation.set(-PI / 2 + 0.12, 0, 0.2); return R; },
    update(S, t, R) {
      const k = push(S, t, ease.inOut); S.stage.cam([0.3 - 0.12 * k, 2.75, 3.35 - 0.35 * k], [-0.08, 0.74, -0.42], 31);
      R.set.setClock(3, 0, t, false);
      const up = tw(t, SLAP - 0.35, SLAP - 0.1, 0, 1, ease.out) * (1 - tw(t, SLAP - 0.1, SLAP, 0, 1, ease.in)), rest = tw(t, SLAP - 0.35, SLAP, 0, 1);
      const m = R.mango; m.reset(t).idle(t, 0.3); R.set.lieOn(m, 0); m.mood([[0, 'asleep'], [HEY[1] + 0.1, 'annoyed'], [SLAP + 0.15, 'relieved'], [DOTS[1] + 0.2, 'exhausted']], t); m.p.blink = 1; m.p.headYaw = -0.12; m.p.headPitch = 0.3; m.p.handWorldL = [lerp(0.42, 0.5, rest), 0.72 + 0.42 * up, lerp(-0.2, -0.42, rest)]; m.p.gripL = 'flat'; m.p.squash += 0.04 * bump(t, SLAP, 0.25); m.apply();
      const all = [...HEY, ...DOTS], hop = Math.max(...all.map((x) => bump(t, x, 0.3)));
      const d = R.dog; d.reset(t).idle(t); d.p.x = -1.16; d.p.z = -0.1; d.p.yaw = 1.05; d.p.headYaw = -0.25; d.p.bounce = 0.05 * hop; d.p.mouth = 0.6 * hop; d.p.tail = 1.9; d.p.wagSpeed = 1.6; d.express('excited'); d.apply();
      const p = d.headWorld(0, 0.28, 0);
      HEY.forEach((x, i) => tr.say(S, t, { text: 'hey.', from: 'dog', at: p, t0: x, t1: i < 2 ? HEY[i + 1] - 0.16 : SLAP - 0.02, decode: 0, size: 62 + 8 * i }));
      DOTS.forEach((x, i) => tr.say(S, t, { text: '…', from: 'dog', at: p, t0: x, t1: i ? 1e9 : DOTS[1] - 0.16, decode: 0, size: 78 }));
      const a = pop(t, F7.app + 0.15, 0.28), on = tw(t, SLAP, SLAP + 0.16, 0, 1, ease.outBack); if (t > F7.app + 0.15) S.ov.add((c) => { c.save(); c.translate(1490, 185); c.scale(a, a); c.shadowColor = 'rgba(5,5,30,.5)'; c.shadowBlur = 30; c.fillStyle = '#141a33'; c.beginPath(); c.roundRect(-330, -105, 660, 210, 60); c.fill(); c.shadowColor = 'transparent'; txt(c, 'mute', -150, 4, 100, '#fff'); c.fillStyle = on > 0.5 ? '#63f5e1' : '#4a5378'; c.beginPath(); c.roundRect(20, -58, 260, 116, 58); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(78 + 144 * on, 0, 46, 0, 7); c.fill(); c.restore(); });
    },
    sfx: [[0, 'cricket', { gain: -8 }], ...HEY.map((x, i) => [x, 'tr_ding', { gain: -4, seed: i + 1 }]), [F7.app + 0.15, 'pop'], [SLAP, 'pat'], [SLAP + 0.03, 'button'], [DOTS[0], 'tr_none'], [DOTS[1], 'tr_none', { pitch: 1 }], [SLAP + 0.3, 'tail_thump', { n: 5, gain: -4 }]],
    doc: { visual: 'Bedroom, 3 a.m. Biscuit beside the bed: “hey.” “hey.” “hey.” Mango, eyes shut, slaps the phone and a huge “mute” toggle flips on. The bubbles keep coming – they just say “…” now.', acting: 'The dog bounces and wags at full speed throughout; Mango smiles in relief for exactly one second.', camera: 'High angle over the bed, slow push-in.', env: 'Moonlit blue bedroom, alarm clock at three.', audio: 'Crickets, three chimes, a slap, the button; hollow blips and a thumping tail.', transition: 'Cut to a sunny living room.' } },
];

// ───────── 3.8 — a tiny piece of this is real ─────────
const A8 = { real: at('3.8', 'real') - T38a }, B8 = { press: at('3.8', 'press') - T38b, out: at('3.8', 'outside') - T38b, play: at('3.8', 'play', 2) - T38b };
const C8 = { study: at('3.8', 'twenty') - T38c, dogs: at('3.8', 'dogs responded') - T38c, str: at('3.8', 'stranger') - T38c, pressed: at('3.8', 'pressed') - T38c };
const D8 = { conv: at('3.8', 'conversation') - T38d, still: at('3.8', 'Still') - T38d };
const E8 = { works: at('3.8', 'works') - T38e, pets: at('3.8', 'pets') - T38e }, F8 = { like: at('3.8', 'already') - T38f, us: at('3.8', 'us') - T38f }, G8 = { point: at('3.8', 'point') - T38g, every: at('3.8', 'everybody') - T38g };
const pawPress = (d, side, k) => { d.p[side > 0 ? 'pawFL' : 'pawFR'] = [side * -0.1 * 0 + (side > 0 ? 0.1 : -0.1) * 0.9, 0.16 + 0.14 * Math.sin(PI * clamp(k)) * (k < 1 ? 1 : 0), 0.14]; };

function sofaNight(S) {
  const R = { set: rooms.livingRoom(S, { time: 'evening', pizza: 0 }), mango: cast('mango'), dog: new Dog({ parent: S.scene }), cat: new Cat({ parent: S.scene }) };
  R.set.table.visible = false; R.set.tvGroup.visible = false; R.set.sofa.scale.x = 1.3; R.set.window.setView('night'); S.scene.add(R.mango.root); R.set.sofa.updateMatrixWorld(true);
  R.at = (x, z = 0.14, y = 0.44) => { const v = R.set.sofa.localToWorld(mesh(geo.sphere(0.01), 0, {}).position.clone().set(x / 1.3, y, z)); return [v.x, v.y, v.z]; };
  R.tv = glow(0x8fd0ff, 4.5, 0.16, { parent: S.scene, pos: [0.5, 1.0, 1.6] });
  R.trio = (t) => { R.tv.material.opacity = 0.13 + 0.05 * noise1(t * 3, 4); const o = {};
    const m = R.mango, pm = R.at(0, 0.18); m.reset(t).idle(t, 0.5); m.p.x = pm[0]; m.p.z = pm[2]; m.p.yaw = 0.4; m.sit(0.44); o.m = m;
    const d = R.dog, pd = R.at(-0.74, 0.1); d.reset(t).idle(t, 0.7); d.p.sit = 1; [d.p.x, d.p.y, d.p.z] = pd; d.p.yaw = 0.4; o.d = d;
    const c = R.cat, pc = R.at(0.76, 0.1); c.reset(t).idle(t, 0.5); [c.p.x, c.p.y, c.p.z] = pc; c.p.yaw = 0.4; c.express('bored'); o.c = c; return o; };
  return R;
}
const WIN = [-0.1, 1.95];
/** a deep bay window with the neighbourhood in it, looking in */
function bay(S, R) {
  R.set.window.visible = false; const g = group({ parent: S.scene, pos: [WIN[0], WIN[1], 0] }), w = 2.7, h = 1.5, zb = -1.77, zf = -1.22;
  S.scene.traverse((o) => { const q = o.position; if ((Math.abs(q.x - 0.3) < 0.01 && Math.abs(q.z + 1.55) < 0.01) || (Math.abs(q.x - 1) < 0.01 && Math.abs(q.y - 2.35) < 0.01)) o.visible = false; });   // the plant and the clock behind the bay
  const sky = canvasTex(1024, 576, (c, W, H) => { const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#141b4a'); q.addColorStop(1, '#3b4a94'); c.fillStyle = q; c.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * hash(i)})`; c.beginPath(); c.arc(W * hash(i + 3), H * 0.6 * hash(i + 60), 1.5 + 2 * hash(i + 9), 0, 7); c.fill(); } c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(W * 0.83, H * 0.2, 46, 0, 7); c.fill(); c.fillStyle = '#1c2552'; [[0, 0.42, 0.2], [0.2, 0.55, 0.16], [0.4, 0.46, 0.22], [0.66, 0.6, 0.15], [0.82, 0.5, 0.2]].forEach(([x, y, ww]) => c.fillRect(W * x, H * y, W * ww, H)); });
  mesh(geo.plane(w, h), toon(0xffffff, { map: sky.tex, flat: 1, rim: 0 }), { parent: g, pos: [0, 0, zb], cast: false });
  const fr = toon(0xfff2dc), D = zf - zb; for (const s of [-1, 1]) { rb(g, fr, 0.1, h + 0.2, D, s * (w / 2 + 0.05), 0, (zb + zf) / 2, 0.02); rb(g, fr, w + 0.24, 0.1, D + (s < 0 ? 0.12 : 0), 0, s * (h / 2 + 0.05), (zb + zf) / 2 + (s < 0 ? 0.06 : 0), 0.02); rb(g, 0x6f9e7a, 0.34, h + 0.35, 0.1, s * (w / 2 + 0.25), 0.02, zf - 0.02, 0.04); }
  rb(g, fr, 0.05, h, 0.05, 0, 0, zf - 0.03, 0.01);
  R.pane = mesh(geo.plane(w, h), toon(0x18225c, { transparent: true, opacity: 0.4, flat: 1, rim: 0 }), { parent: g, pos: [0, 0, zf - 0.07], cast: false });
  const y0 = WIN[1] - h / 2, z = -1.55; R.wireY = y0 + 1.08; mesh(geo.cyl(0.008, 0.008, w, 8), 0x0d1230, { parent: S.scene, pos: [WIN[0], R.wireY, z], rot: [0, 0, PI / 2] });
  R.birds = ['robin', 'bluebird', 'finch', 'sparrow'].map((kind, i) => new Bird({ kind, parent: S.scene, scale: 1.75, seed: i + 2, pos: [WIN[0] - 1.1 + i * 0.32, R.wireY + 0.008, z] }));
  R.pigeon = new Pigeon({ parent: S.scene, pos: [WIN[0] - 0.95, y0, z + 0.08], scale: 1.1 }); R.squirrel = new Squirrel({ parent: S.scene, pos: [WIN[0] - 0.38, y0, z + 0.05], scale: 1.45 });
  K.wheelieBin({ parent: S.scene, pos: [WIN[0] + 0.72, y0 - 0.02, z - 0.02], scale: 0.62, label: '', bags: false }); R.coon = new Raccoon({ parent: S.scene, pos: [WIN[0] + 0.72, y0 + 0.59, z + 0.05], scale: 1.15 });
  R.watch = [...R.birds, R.pigeon, R.squirrel, R.coon];
}

const s38 = [
  { id: '3.8a', start: T38a, build: (S) => dayBoard(S),
    update(S, t, R) {
      const k = push(S, t, ease.inOut); S.stage.cam([0.5 - 0.2 * k, 2.3 - 0.2 * k, 4.9 - 0.7 * k], [0.05, 0.5, 0.9], 30);
      for (let i = 0; i < 6; i++) R.sb.press(i, 0.7 * bump(t, 0.5 + i * 0.12, 0.3));
      const d = R.dog; d.reset(t).idle(t); d.p.x = -0.1; d.p.z = 0.55; d.p.sit = 1; d.mood([[0, 'happy'], [A8.real, 'excited']], t); d.p.headPitch = 0.45 * (1 - tw(t, A8.real, A8.real + 0.3)); d.p.headYaw = 0.3 * Math.sin(t * 2.4) * (t < A8.real ? 1 : 0.2); d.p.headTilt = 0.2 * tw(t, A8.real + 0.3, A8.real + 0.6); d.apply();
      if (t < A8.real) tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.15, t1: A8.real - 0.12 }); else tr.fact(S, t, { kind: 'real', corner: 'tr', t0: A8.real, size: 46 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], ...[0, 1, 2, 3, 4, 5].map((i) => [0.5 + i * 0.12, 'blip', { pitch: i * 2, gain: -8 }]), [A8.real, 'ding'], [A8.real + 0.4, 'tail_thump', { n: 2, gain: -5 }]],
    doc: { visual: 'A mat of six big round talking buttons on the living-room floor, Biscuit sitting behind it. The corner pill flips from “made up (for now)” to “real today”.', acting: 'He studies the buttons, then looks up, proud.', camera: 'High three-quarter angle, slow descent.', env: 'Living room by day.', audio: 'Six rising blips, a ding on the pill.', transition: 'Cut to the paws.' } },
  { id: '3.8b', start: T38b, build: (S) => dayBoard(S),
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([0.25 - 0.15 * k, 1.75, 4.6 - 0.35 * k], [-0.08, 0.5, 1.0], 30);
      const o = B8.out - 0.05, p = B8.play - 0.05, hold = (x, d) => clamp((t - x) / 0.07) * (1 - clamp((t - x - d) / 0.12));
      const ko = hold(o, 0.45), kp = hold(p, 0.45); for (let i = 0; i < 6; i++) R.sb.press(i, i === 0 ? ko : i === 1 ? kp : 0);
      const ph = (x) => clamp((t - x + 0.4) / 0.4) * (1 - clamp((t - x - 0.5) / 0.25));
      const d = R.dog; d.reset(t).idle(t); const walk = clamp(t / 0.8); d.p.x = lerp(-0.7, -0.2, ease.inOut(walk)); d.p.z = lerp(0.45, 0.86, ease.inOut(walk)); if (walk < 1) d.walk(t * 2, 0.8);
      d.mood([[0, 'neutral'], [o + 0.15, 'happy'], [p + 0.15, 'excited']], t); d.p.headPitch = kf(t, [[0, 0.3], [o + 0.05, 0.45], [o + 0.3, 0], [p - 0.4, 0.4], [p + 0.05, 0.45], [p + 0.3, -0.05]]);
      for (const [x, side] of [[o, -1], [p, 1]]) { const a = ph(x), down = clamp((t - x + 0.1) / 0.1); if (a > 0) d.p[side > 0 ? 'pawFL' : 'pawFR'] = [side * 0.09 * a, a * (0.15 + 0.14 * (1 - down)), 0.12 * a]; }
      d.p.bounce = 0.02 * (ko + kp); d.p.tail = 0.6 + 0.9 * kp; d.apply();
      soundCard(S, t, R.sb.spot(0), 'outside', o + 0.05, p - 0.15, '#ffc83d', -230); soundCard(S, t, R.sb.spot(1), 'play', p + 0.05, 1e9, '#7fe08f', 270);
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: -1 });
    },
    sfx: [[0.1, 'footstep', { n: 3, gain: -8 }], [B8.out - 0.05, 'button', { gain: -4 }], [B8.out, 'beep'], [B8.play - 0.05, 'button', { gain: -4, pitch: 3 }], [B8.play, 'beep', { pitch: 4 }], [B8.play + 0.25, 'pant', { dur: 0.7, gain: -6 }]],
    doc: { visual: 'Biscuit steps up and presses a button with one paw: it lights up and the word “outside” pops out of it as a sound card. Then the next one: “play”. No translation – the button says the word.', acting: 'Concentrated aim, press, look up for a reaction; full wag on “play”.', camera: 'Medium, dog-height, gentle push-in.', env: 'Living-room rug with the button mat.', audio: 'Two button presses with plain beeps, happy panting.', transition: 'Cut on “and in a 2024 study”.' } },
  { id: '3.8c', start: T38c,
    build(S) { const R = dayBoard(S); R.p = extra(12, { outfit: 'labcoat', top: 0xf6f8fc, under: 0x6a8fd8, hat: null }); S.scene.add(R.p.root); R.clip = props.clipboard(); R.p.attach(R.clip.root || R.clip, 'handL', { pos: [0, 0.08, 0.08], rot: [-0.5, -0.2, 0] });
      R.stick = mesh(geo.cyl(0.014, 0.014, 1, 8), 0x7a4a2a, { parent: S.scene }); R.tip = mesh(geo.sphere(0.035, 12, 8), 0xe8453c, { parent: S.scene }); R.ball = K.tennisBall({ parent: S.scene, scale: 1.6 }); return R; },
    update(S, t, R) {
      const k = push(S, t, ease.inOut); S.stage.cam([0.25 + 0.15 * k, 1.75, 5.7 - 0.3 * k], [0.2 + 0.1 * k, 0.82, 0.3], 32);
      const p1 = C8.dogs - 0.2, p2 = C8.pressed - 0.15, hold = (x) => clamp((t - x) / 0.08) * (1 - clamp((t - x - 0.4) / 0.15)); for (let i = 0; i < 6; i++) R.sb.press(i, i === 1 ? hold(p1) : i === 0 ? hold(p2) : 0);
      const h = R.p; h.reset(t).idle(t, 0.6); h.walkBetween(t, -0.5, 0.95, [-2.9, 1.0], [-1.12, 1.0], { cycles: 4 }); if (t > 0.95) h.p.yaw = lerp(PI / 2, 0.75, tw(t, 0.95, 1.25)); h.gesture('holdL');
      const s0 = R.sb.spot(1), s1 = R.sb.spot(0), aim = [0, 1, 2].map((q) => lerp(s0[q], s1[q], tw(t, p1 + 1.2, p2 - 0.3, 0, 1, ease.inOut))), lift = 0.28 * (1 - Math.max(tw(t, p1 - 0.2, p1, 0, 1, ease.in) * (1 - tw(t, p1 + 0.45, p1 + 0.8)), tw(t, p2 - 0.2, p2, 0, 1, ease.in) * (1 - tw(t, p2 + 0.45, p2 + 0.8))));
      const tip = [aim[0], aim[1] + 0.02 + lift, aim[2]]; h.p.handWorldR = [h.p.x + 0.42, 0.62 + 0.3 * lift, 1.32]; h.p.gripR = 'fist'; h.p.lean = 0.12;
      const ballOn = p1 + 0.95, home = p1 + 1.75, gone = p2 + 0.12, door = p2 + 0.78;
      const pos = (u) => kf(u, [[0, [0.75, 0.75]], [p1 + 0.25, [0.75, 0.75]], [ballOn, [1.75, 1.25], ease.inOut], [home, [0.85, 0.95], ease.inOut], [gone, [0.85, 0.95]], [door, [1.7, -1.35], ease.inOut]]);
      const q = pos(t), q2 = pos(t + 0.04), mv = Math.hypot(q2[0] - q[0], q2[1] - q[1]) / 0.04, run = clamp(mv / 0.8);
      const d = R.dog; d.reset(t).idle(t); d.p.x = q[0]; d.p.z = q[1]; const still = t < p1 + 0.25 ? -0.35 : t < ballOn + 0.05 ? 1.1 : t < gone ? -0.45 : 0.25;
      d.p.yaw = run > 0.25 ? Math.atan2(q2[0] - q[0], q2[1] - q[1]) : still; if (run > 0.05) d.walk(t * 3.2, run); else d.p.sit = t < p1 ? 1 : t > door ? tw(t, door, door + 0.15) : t > home + 0.1 ? tw(t, home + 0.1, home + 0.3) * (1 - tw(t, p2, p2 + 0.2)) : 0;
      d.mood([[0, 'neutral'], [p1 + 0.08, 'excited'], [home, 'proud'], [p2 + 0.08, 'excited']], t); d.p.ears = 0.8 * (bump(t, p1 + 0.05, 0.5) + bump(t, p2 + 0.05, 0.5)); d.p.tail = 1.3; d.apply();
      const has = t > ballOn && t < gone - 0.05; if (has) { const b = d.headWorld(0, -0.13, 0.27); R.ball.position.set(b.x, b.y - 0.08, b.z); } else if (t < ballOn) R.ball.position.set(1.98, 0, 1.45); else R.ball.position.set(1.12, 0, 1.3);
      h.mood([[0, 'neutral'], [p1 + 0.6, 'surprise'], [home, 'happy'], [door - 0.1, 'wow']], t); h.lookAt(t > p1 + 0.2 && t < p2 - 0.6 || t > p2 + 0.25 ? [q[0], 0.6, q[1]] : tip, 0.8); h.apply();
      const hr = h.handWorld('R'), dx = tip[0] - hr.x, dy = tip[1] - hr.y, dz = tip[2] - hr.z, L = Math.hypot(dx, dy, dz); R.stick.position.set(hr.x + dx / 2, hr.y + dy / 2, hr.z + dz / 2); R.stick.scale.set(1, L, 1); R.stick.quaternion.setFromUnitVectors(hr.clone().set(0, 1, 0), hr.clone().set(dx / L, dy / L, dz / L)); R.tip.position.set(...tip);
      R.door.setOpen(0.85 * tw(t, door - 0.45, door - 0.05, 0, 1, ease.out));
      soundCard(S, t, s0, 'play', p1 + 0.04, p1 + 1.35, '#7fe08f'); soundCard(S, t, s1, 'outside', p2 + 0.04, 1e9, '#ffc83d');
      ui.tag(S, t, { text: '2024 study', icon: 'check', x: 330, y: 150, t0: C8.study, size: 56 });
      if (t > C8.str - 0.05) { const a = S.stage.project(h.headWorld(0, 0.45, 0)); S.ov.label({ text: 'a stranger', x: a[0] + 20, y: a[1] - 55, size: 84, t, t0: C8.str - 0.05 }); }
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: -1 });
    },
    sfx: [[0, 'footstep', { n: 4, gain: -6, pan: -0.4 }], [C8.study, 'pop'], [C8.dogs - 0.2, 'button', { gain: -5, pitch: 3 }], [C8.dogs - 0.15, 'beep', { pitch: 4 }], [C8.dogs + 0.1, 'footstep', { n: 6, gain: -8, pan: 0.4 }], [C8.dogs + 0.75, 'squeak', { gain: -6 }], [C8.str, 'pop', { gain: -4 }], [C8.pressed - 0.15, 'button', { gain: -5 }], [C8.pressed - 0.1, 'beep'], [C8.pressed + 0.25, 'door_open', { pan: 0.4, gain: -5 }]],
    doc: { visual: 'A stranger in a lab coat presses “play” with a pointer – Biscuit fetches the ball. She presses “outside” – he trots to the door. Tag: “2024 study ✓”; label: “a stranger”.', acting: 'Ears shoot up at each word before the body follows; the stranger notes it, increasingly impressed.', camera: 'Wide shot holding mat, stranger and door, slow push-in.', env: 'Living room with a blue front door.', audio: 'Button beeps, paws, a door.', transition: 'Cut on “a real conversation?”' } },
  { id: '3.8d', start: T38d, build: (S) => dayBoard(S, ['outside', 'play', 'food', 'walk', 'love you', 'later', 'ball', 'now', 'please'], 9, 1.2),
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([0.1, 2.1, 5.7 - 0.3 * k], [0, 0.86, 0.8], 31);
      const x = 0.75 * Math.sin(t * 2.6 - 0.6), beat = t * 7, L = Math.floor(beat) % 2, u = beat % 1, stop = t > D8.still + 0.2 ? 1 : 0;
      const idx = clamp(Math.round((x + (L ? 0.12 : -0.12)) / (0.27 * 1.2) + 4), 0, 8); for (let i = 0; i < 9; i++) R.sb.press(i, i === idx && !stop ? 1 - u * 0.5 : 0);
      const xx = stop ? 0.75 * Math.sin((D8.still + 0.2) * 2.6 - 0.6) : x, d = R.dog; d.reset(t).idle(t); d.p.x = xx; d.p.z = 0.86; d.mood([[0, 'excited'], [D8.still + 0.2, 'confused']], t); if (!stop) { d.p[L ? 'pawFL' : 'pawFR'] = [0, 0.13 + 0.12 * Math.sin(PI * u), 0.12]; d.p[L ? 'pawFR' : 'pawFL'] = [0, 0.13, 0.12]; d.p.bounce = 0.04 * Math.abs(Math.sin(beat * PI)); d.p.headTilt = 0.25 * Math.sin(t * 7); d.p.headPitch = -0.15; } else d.p.tail = 0.4; d.apply();
      const st = clamp((t - D8.still - 0.02) / 0.1);
      ui.bubble(S, t, { kind: 'thought', at: d.headWorld(0, 0.3, 0), t0: 0.15, w: 540, h: 330, side: 'up', dy: 6, draw: (c, w, h) => { c.save(); c.fillStyle = '#e9e4ff'; c.beginPath(); c.roundRect(0, 0, w, h, 40); c.fill(); tr.drawSpecies(c, 'dog', w * 0.5, h * 0.36 + 6 * Math.sin(t * 9), h * 0.56, '#c98242'); c.fillStyle = '#7a4a9a'; c.beginPath(); c.moveTo(w * 0.32, h * 0.6); c.lineTo(w * 0.68, h * 0.6); c.lineTo(w * 0.62, h); c.lineTo(w * 0.38, h); c.fill(); c.fillStyle = '#9b6bc0'; c.fillRect(w * 0.29, h * 0.56, w * 0.42, h * 0.07); tr.paw(c, w * 0.5, h * 0.8, h * 0.2, '#ffd45e', 0); c.strokeStyle = '#3a3f5c'; c.lineWidth = 7; c.beginPath(); c.moveTo(w * 0.64, h * 0.57); c.quadraticCurveTo(w * 0.66, h * 0.42, w * 0.59, h * 0.4); c.stroke();
        for (let i = 0; i < 3; i++) { const a = (t * 1.4 + i / 3) % 1; c.globalAlpha = 1 - a; c.strokeStyle = '#7a4a9a'; c.lineWidth = 7; c.beginPath(); c.arc(w * 0.68, h * 0.34, 30 + 90 * a, -0.6, 0.6); c.stroke(); c.beginPath(); c.arc(w * 0.32, h * 0.34, 30 + 90 * a, PI - 0.6, PI + 0.6); c.stroke(); } c.restore(); } });
      ui.stamp(S, t, { text: 'still imagination', x: 850, y: 330, t0: D8.still - 0.1, size: 128, rot: -0.07, color: '#8a4fd6' });
      if (t < D8.still) tr.fact(S, t, { kind: 'real', corner: 'tr', t0: -1, t1: D8.still - 0.15 }); else tr.fact(S, t, { kind: 'made', corner: 'tr', t0: D8.still });
    },
    sfx: [[0, 'swish', { gain: -7 }], ...Array.from({ length: 11 }, (_, i) => [0.05 + i / 7, 'beep', { pitch: [0, 4, 7, 12, 9, 5, 2, 7, 11, 4, 0][i], gain: -8 }]), [0.15, 'pop'], [D8.still + 0.04, 'stamp'], [D8.still + 0.1, 'pop', { pitch: -3 }]],
    doc: { visual: 'Biscuit hammers a long row of buttons like a concert pianist; his thought bubble shows a dog at a lectern giving a talk. Stamp: “still imagination”; the pill switches back to “made up (for now)”.', acting: 'Total commitment, head swaying – then the stamp lands and he stops, head tilted.', camera: 'Frontal medium-wide, slow push-in.', env: 'Living-room floor with nine buttons.', audio: 'A frantic beep melody cut off by a stamp.', transition: 'Cut to evening.' } },
  { id: '3.8e', start: T38e, build: sofaNight,
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([0.42 - 0.1 * k, 1.35, 3.95 - 0.35 * k], [-1.12, 1.0, -0.4], 32); const { m, d, c } = R.trio(t), px = (p, dx) => { const q = S.stage.project(p); return [q[0] + dx, q[1]]; }, d0 = 0.5, c0 = E8.pets - 0.75;
      m.mood([[0, 'pleased'], [c0 + 0.7, 'deadpan']], t); m.p.headPitch = 0.03; if (t > c0 + 0.6) { m.p.lookX = 0.9; m.p.headYaw = 0.2; } else m.p.lookX = -0.6 * bump(t, d0 + 0.5, 0.7); m.apply();
      d.express('excited'); d.p.tail = 1.4; d.p.mouth = 0.4 * bump(t, d0 + 0.35, 0.5); d.p.headTilt = 0.1 * Math.sin(t * 2); d.apply(); c.p.mouth = 0.3 * bump(t, c0 + 0.35, 0.4); c.p.lidU = 0.55 + 0.45 * bump(t, c0 + 1.0, 0.7); c.apply();
      tr.say(S, t, { text: 'i love this show.', from: 'dog', at: px(d.headWorld(0, 0.3, 0), -70), t0: d0, size: 54, maxWidth: 420 });
      tr.say(S, t, { text: "it's a screensaver.", from: 'cat', at: px(c.headWorld(0, 0.26, 0), 150), t0: c0, size: 54, maxWidth: 420 });
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: -1, t1: 1.5 });
    },
    sfx: [[0, 'whoosh', { gain: -8 }], [0.9, 'tr_ding', { gain: -4 }], [1.0, 'tail_thump', { n: 3, gain: -7 }], [E8.pets - 0.35, 'tr_ding', { gain: -4, seed: 2 }]],
    doc: { visual: 'Evening on the sofa: Mango between Biscuit and Duchess, all three watching TV. Dog: “i love this show.” Cat: “it’s a screensaver.”', acting: 'Biscuit is enthralled, Duchess answers with one slow blink, Mango side-eyes her.', camera: 'Frontal medium three-shot from the TV’s side, slow push-in.', env: 'Living room at dusk, lamp on, TV flicker.', audio: 'Two chimes, a thumping tail.', transition: 'Cut closer.' } },
  { id: '3.8f', start: T38f, build(S) { const R = sofaNight(S); R.h = F.hearts({ parent: S.scene, n: 7, size: 0.2 }); return R; },
    update(S, t, R) {
      const k = push(S, t); S.stage.cam([0.0 - 0.1 * k, 1.2, 3.35 - 0.2 * k], [-1.12, 1.02, -0.4], 32); const { m, d, c } = R.trio(t), ln = tw(t, 0.35, 0.8, 0, 1, ease.outBack), c0 = F8.us - 0.55;
      m.mood([[0, 'pleased'], [0.6, 'love'], [c0 + 0.6, 'deadpan']], t); m.p.rollZ = -0.1 * ln; m.p.headRoll += 0.12 * ln; m.p.squash -= 0.03 * ln; if (t > c0 + 0.5) { m.p.lookX = 0.9; m.p.headYaw = 0.2; } m.apply();
      const p = R.at(-0.74 + 0.2 * ln, 0.12); d.p.x = p[0]; d.p.z = p[2]; d.p.roll = -0.26 * ln; d.mood([[0, 'happy'], [0.7, 'sleepy']], t); d.p.headTilt = -0.2 * ln; d.p.tail = 1.1; d.apply();
      c.p.lidU = 0.55 + 0.45 * bump(t, c0 + 0.7, 0.8); c.p.mouth = 0.3 * bump(t, c0 + 0.35, 0.3); c.p.headYaw = 0; c.apply();
      const hp = d.headWorld(0.1, 0.25, 0.1); R.h.root.position.set(hp.x, hp.y, hp.z); R.h.update(t - 0.7);
      S.ov.label({ text: 'already like us*', x: 470, y: 160, size: 80, t, t0: F8.like - 0.1 });
      const cq = S.stage.project(c.headWorld(0, 0.26, 0)); tr.say(S, t, { text: 'tolerate.', from: 'cat', at: [cq[0] + 130, cq[1]], t0: c0, size: 52 });
    },
    sfx: [[0.55, 'pat'], [0.7, 'sparkle', { gain: -10 }], [0.8, 'tail_thump', { n: 3, gain: -5 }], [F8.like - 0.1, 'pop'], [F8.us - 0.15, 'tr_ding', { gain: -3, seed: 3 }], [1.0, 'purr', { dur: 2, gain: -8 }]],
    doc: { visual: 'Biscuit leans his entire weight on Mango, hearts rising. Label: “already like us*”. Duchess, without turning her head: “tolerate.”', acting: 'The dog melts, Mango melts back, then his eyes slide toward the cat, who only blinks.', camera: 'Closer three-shot, slight push-in.', env: 'Sofa in lamplight.', audio: 'Soft thump, tail, a faint purr, a dry chime.', transition: 'Cut on “the trouble starts”.' } },
  { id: '3.8g', start: T38g, build(S) { const R = sofaNight(S); bay(S, R); R.phone = props.phone({ parent: S.scene, scale: 1.5 }); const a = R.at(1.2, 0.2, 0.62); R.phone.root.position.set(a[0], a[1] + 0.2, a[2]); R.phone.root.rotation.set(-0.25, 0.25, 0); return R; },
    update(S, t, R) {
      const k = tw(t, 0.25, 2.1, 0, 1, ease.inOut), on = G8.every + 0.12;
      S.stage.cam([lerp(-0.1, 0.35, k), lerp(1.2, 1.5, k), lerp(3.3, 3.15, k) - 0.1 * tw(t, 2.1, S.dur)], [lerp(-1.1, 0.02, k), lerp(1.02, 1.58, k), lerp(-0.4, -1.4, k)], 32);
      const { m, d, c } = R.trio(t); m.express('pleased'); m.apply(); d.express('sleepy'); d.p.roll = -0.2; d.apply(); c.p.lidU = 0.6; c.apply();
      R.watch.forEach((a, i) => { a.reset(t); a.idle(t, 0.5); a.p.yaw = 0.12; a.express(['neutral', 'judging', 'neutral', 'alarmed', '', 'paranoid', 'sneaky'][i] || 'neutral'); if (a === R.pigeon) a.p.headTilt = 0.4 * tw(t, 2, 2.2); a.p.headTilt = (a.p.headTilt || 0) + 0.3 * tw(t, on + 0.1 + i * 0.04, on + 0.3 + i * 0.04) * (i % 2 ? 1 : -1); a.apply(); });
      R.pane.material.uniforms.uOpacity.value = lerp(0.42, 0.24, k);
      R.phone.setOn?.(t > on ? 1 : 0.1); R.phone.redraw((cc, w, h) => { if (t < on) { cc.fillStyle = '#0b0f20'; cc.fillRect(0, 0, w, h); } else tr.drawUpdate(cc, w, h, { title: 'update available: everything else', pct: 0.02, note: ' ' }); });
      const e = pop(t, on + 0.05, 0.3), q = S.stage.project(R.phone.root.position); if (t > on + 0.05) S.ov.add((cc) => { cc.save(); cc.translate(1425, 860); cc.scale(e, e); cc.shadowColor = 'rgba(5,5,30,.55)'; cc.shadowBlur = 34; cc.fillStyle = '#141a33'; cc.beginPath(); cc.roundRect(-405, -115, 810, 230, 50); cc.fill(); cc.shadowColor = 'transparent'; cc.strokeStyle = '#63f5e1'; cc.lineWidth = 7; cc.stroke(); tr.drawAppIcon(cc, -300, 0, 150); txt(cc, 'update available:', -195, -44, 58, '#fff', { al: 'left' }); txt(cc, 'everything else', -195, 40, 72, '#63f5e1', { al: 'left' }); cc.restore(); });
    },
    sfx: [[0.1, 'wind', { dur: 3.4, gain: -14 }], [1.0, 'cricket', { gain: -8 }], [1.7, 'flap', { gain: -8 }], [G8.point, 'raccoon', { gain: -9 }], [G8.every + 0.12, 'notify'], [G8.every + 0.2, 'music_stop', { dur: 1 }]],
    doc: { visual: 'The camera drifts from the cosy sofa up to the dark window: birds on a wire, a pigeon, a squirrel, a raccoon on the bin, all looking in. On the armrest the phone lights up: “update available: everything else”.', acting: 'Nobody on the sofa notices. Outside, every head tilts at once.', camera: 'Slow drift from sofa to window, then a hold.', env: 'Lamp-lit living room, moonlit neighbourhood outside.', audio: 'Night wind, crickets, a flutter – then the notification and silence.', transition: 'Holds into the chapter card.' } },
];

export const shots = [...s35, ...s36, ...s37, ...s38];
shots[shots.length - 1].end = END_T;
export const END = END_T;
