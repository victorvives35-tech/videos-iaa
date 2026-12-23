// SECTION 2 (second half) · beats 2.4 – 2.7 — your dog's 89 words → reality check → the app ships → the first answer
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, glow, V3 } from '../../engine/core.js';
import { FONT } from '../../engine/overlay.js';
import { at, bs, section } from '../../engine/timeline2.js';
import { cast } from '../../engine/cast.js';
import { Dog } from '../../engine/animals.js';
import { Pig } from '../../engine/farm.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as props from '../../engine/props.js';
import * as N from '../../engine/nature.js';
import * as K from '../../engine/petkit.js';
import { cyc, lab } from '../../engine/stages.js';

const PI = Math.PI, MINT = '#63f5e1', INK = '#1d1420', PAPER = '#fbf7ef';
const START = bs('2.4') - 0.3, END_T = section(3).sting.start;

// ───────── shared helpers ─────────
const say2 = (c, s, x, y, size, col = INK, al = 'center', w = 900) => { c.font = `${w} ${size}px ${FONT}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };
/** a rounded paper / navy card drawn on the overlay, centred at x, y; fn paints in centred coordinates */
function card2d(S, { x, y, w, h, rot = 0, k = 1, bg = PAPER, line = INK, r = 26 }, fn) {
  if (k <= 0.01) return;
  S.ov.add((c) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.shadowColor = 'rgba(20,10,30,0.35)'; c.shadowBlur = 22; c.shadowOffsetY = 9;
    c.fillStyle = bg; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = line; c.lineWidth = 7; c.stroke(); fn(c, w, h); c.restore(); });
}
/** flat printed panel in the world */
const print = (parent, w, h, draw, pos, rot, res = 512) => mesh(geo.plane(w, h), toon(0xffffff, { map: canvasTex(res, Math.round(res * h / w), draw).tex, flat: 0.75, rim: 0 }), { parent, pos, rot, cast: false });
function living(S) {
  const R = { set: rooms.livingRoom(S, { time: 'day', pizza: 0 }), mango: cast('mango'), dog: new Dog({ parent: S.scene }) };
  R.set.table.visible = false; R.set.tv.draw((c, w, h) => { c.fillStyle = '#1a2036'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.06)'; c.beginPath(); c.moveTo(w * 0.55, 0); c.lineTo(w * 0.8, 0); c.lineTo(w * 0.5, h); c.lineTo(w * 0.25, h); c.fill(); });
  S.scene.add(R.mango.root); return R;
}
function gradCap(dog) {
  const slot = group({}), g = group({ parent: slot }), m = toon(0x2b2740), gold = toon(0xffc62c);
  mesh(geo.cyl(0.15, 0.17, 0.1, 24), m, { parent: g, pos: [0, 0.02, 0] }); mesh(geo.rbox(0.44, 0.03, 0.44, 0.012), m, { parent: g, pos: [0, 0.085, 0] });
  mesh(geo.sphere(0.025, 10, 8), gold, { parent: g, pos: [0, 0.105, 0] }); mesh(geo.cyl(0.008, 0.008, 0.21, 6), gold, { parent: g, pos: [0.1, 0.105, 0.1], rot: [PI / 2, 0, PI / 4], cast: false });
  g.tassel = group({ parent: g, pos: [0.18, 0.1, 0.18] }); mesh(geo.cyl(0.009, 0.009, 0.13, 6), gold, { parent: g.tassel, pos: [0, -0.065, 0] }); mesh(geo.capsule(0.024, 0.05), gold, { parent: g.tassel, pos: [0, -0.15, 0] });
  dog.attach(slot, 'head'); return g;
}
/** Mango on the sofa, turned to the rug */
function sofaMango(R, t) { const m = R.mango; m.reset(t).idle(t); rooms.sitAt(m, R.set.anchors.sofaMid, { yaw: 0.62 }); return m; }
function rugDog(R, t, sit = 1) { const d = R.dog; d.reset(t).idle(t); d.p.x = 0.62; d.p.z = 0.62; d.p.yaw = -0.82; d.p.headYaw += -0.14; d.p.sit = sit; return d; }

// ───────── 2.4 ─────────
const T24a = START, T24b = at('2.4', 'In one') - 0.12, T24c = at('2.4', 'Eighty-nine!', 1) > at('2.4', 'words.') ? at('2.4', 'Eighty-nine!', 1) - 0.12 : at('2.4', 'words.', 1, 'e') + 0.1;
const T24d = at('2.4', 'Now') - 0.12, T24e = at('2.4', 'Exactly') - 0.12, T24f = at('2.4', 'In your') - 0.12;
const T25a = bs('2.5') - 0.2;
const WORDS = ['sit', 'walk', 'treat', 'ball', 'bed', 'vet'].map((w, i) => ({ w, t0: 0.12 + 0.68 * i }));          // evenly spread under “owners reported that their dogs respond to…”
const HIT = WORDS.map((o) => o.t0 + 0.5), B89 = at('2.4', 'eighty-nine') - T24b;
const D4 = { woof: 0.32, card: at('2.4', 'words', 2) - T24d - 0.05, you: at('2.4', 'you', 2) - T24d - 0.05 };
const F4 = { dog: at('2.4', 'the dog') - T24f, second: at('2.4', 'second') - T24f };

function wordCards(S, t, from, to) {
  WORDS.forEach((o, i) => {
    const u = t - o.t0; if (u < 0 || u > 0.66) return;
    const f = ease.inOut(clamp((u - 0.2) / 0.34)), a = S.stage.project(from), b = S.stage.project(to), k = pop(t, o.t0, 0.18) * (1 - clamp((u - 0.52) / 0.13));
    const x = lerp(a[0] + 235, b[0], f), y = lerp(a[1] - 10, b[1] - 40, f) - 130 * Math.sin(f * PI);
    card2d(S, { x, y, w: 92 + o.w.length * 40, h: 118, rot: -0.1 + 0.2 * f + 0.05 * (i % 2 ? 1 : -1), k, bg: i === 5 ? '#ffb3a7' : PAPER }, (c) => say2(c, o.w, 0, 4, 72));
  });
}

const s24 = [
  { id: '2.4a', start: T24a, build: living,
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.25 - 0.1 * p, 1.35, 5.5 - 0.5 * p], [-0.22, 0.72, 0], 30);
      const d = rugDog(R, t), m = sofaMango(R, t), k = at('2.4', 'further') - T24a;
      m.mood([[0, 'neutral'], [0.5, 'confused'], [k + 0.1, 'suspicious'], [k + 1.1, 'worried']], t); m.lookAt([0.62, 0.75, 0.62]);
      m.p.lean = kf(t, [[0, 0], [k, 0], [k + 0.4, 0.16]]); m.p.headRoll += 0.12 * tw(t, 0.5, 0.8); m.apply();
      d.express('happy'); d.p.ears = kf(t, [[0, 0.1], [0.35, 0.1], [0.5, 0.9]]); d.p.lookX = -0.35; d.p.eyeScale = 1.07; d.p.lidU = 0; d.p.headPitch = -0.06; d.p.tail = 1.1;
      d.p.squash += 0.05 * bump(t, 0.35, 0.25); d.p.headTilt += 0.16 * tw(t, k + 0.5, k + 0.75); d.p.bounce += 0.02 * Math.max(0, Math.sin(t * 9)) * bump(t, 1.4, 1.2); d.apply();
    },
    sfx: [[0, 'swish', { gain: -6 }], [0.38, 'squeak', { gain: -8 }], [0.9, 'tail_thump', { n: 3, gain: -6 }], [0.3, 'birds', { dur: 2.6, gain: -14 }]],
    doc: { visual: 'Biscuit sits on the rug in front of Mango’s sofa like the keenest student in the front row, eyes locked on him.', acting: 'The dog’s ears snap up and his tail sweeps; Mango leans in, puzzled, then suspicious, then a little worried.', camera: 'Medium two-shot, slow push-in.', env: 'Mango’s sunny living room with green sofa and round rug.', audio: 'Soft tail thumps, distant birds.', transition: 'Cut on “In one survey”.' } },
  { id: '2.4b', start: T24b, build(S) { const R = living(S); R.drool = [0, 1, 2].map(() => mesh(geo.sphere(0.02, 10, 8), toon(0x8fd8ff, { spec: 0.6 }), { parent: S.scene })); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([0.1 - 0.25 * p, 1.6, 5.3], [-0.15 - 0.1 * p, 0.85, 0], 32);
      const run = tw(t, HIT[5] + 0.12, HIT[5] + 0.62, 0, 1, ease.inOut), sit = kf(t, [[0, 0], [HIT[0], 0], [HIT[0] + 0.16, 1], [HIT[1], 1], [HIT[1] + 0.1, 0], [HIT[2] - 0.1, 0], [HIT[2] + 0.05, 1], [HIT[3], 1], [HIT[3] + 0.05, 0]]);
      const d = rugDog(R, t, sit);
      d.mood([[0, 'happy'], [HIT[1], 'excited'], [HIT[2], 'excited'], [HIT[4], 'sleepy'], [HIT[5], 'guilty']], t);
      d.p.yaw += 2 * PI * tw(t, HIT[1], HIT[1] + 0.5, 0, 1, ease.inOut); d.hop((t - HIT[1]) / 0.5, 0.18); d.hop((t - HIT[3]) / 0.5, 0.42);
      if (t > HIT[2] && t < HIT[3]) { d.p.tongue = 1; d.p.mouth = 0.9; }
      d.p.lie = tw(t, HIT[4], HIT[4] + 0.2) * (1 - tw(t, HIT[5], HIT[5] + 0.1)); d.p.eyeScale = 1 + 0.18 * bump(t, HIT[5] - 0.02, 0.4);
      if (run > 0) { d.p.x = lerp(0.62, 0.02, run); d.p.z = lerp(0.62, -1.12, run); d.p.yaw = run < 1 ? lerp(-0.82, -2.7, clamp(run * 4)) : 0.25; d.walk(run * 5, 1 - clamp((run - 0.9) * 10)); if (run >= 1) { d.p.headTilt = -0.25; d.p.headYaw = -0.25; d.p.headDrop = 0.15; d.p.squash += 0.02 * Math.sin(t * 50); } }
      d.apply();
      R.drool.forEach((o, i) => { const u = clamp((t - HIT[2] - 0.1 - 0.16 * i) / 0.32), h = d.headWorld(0.03 * (i - 1), -0.17, 0.24); o.visible = u > 0 && u < 1; o.position.set(h.x, lerp(h.y, 0.03, u * u), h.z); });
      const m = sofaMango(R, t), last = [...WORDS].reverse().find((o) => t > o.t0 - 0.05), talk = last && t < last.t0 + 0.32;
      m.mood([[0, 'neutral'], [HIT[0], 'surprise'], [HIT[1], 'happy'], [HIT[3], 'wow'], [HIT[5] + 0.15, 'sheepish'], [HIT[5] + 0.7, 'awkward']], t);
      m.lookAt(run > 0.3 ? [0.02, 0.8, -1.1] : [d.p.x, 0.75, d.p.z]); if (talk) m.p.open = Math.max(m.p.open, 0.55 * bump(t, last.t0 - 0.05, 0.36)); m.p.headPitch -= 0.06 * (talk ? 1 : 0); m.p.squash += 0.03 * bump(t, last ? last.t0 : 0, 0.2);
      m.apply();
      wordCards(S, t, m.headWorld(0.1, -0.1, 0.35), d.headWorld(0, 0, 0));
      ui.counter(S, t, { x: 430, y: 965, value: Math.round(89 * tw(t, 0.3, B89 + 0.25, 0, 1, ease.in)), size: 118, prefix: 'words: ', card: true, tIn: 0.15 });
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: 0.5 });
      const k = clamp((t - 0.8) / 0.2); if (k > 0) S.ov.add((c) => { c.save(); c.globalAlpha = k; c.font = `800 38px ${FONT}`; c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = INK; c.lineWidth = 10; c.strokeText('owner survey', 1660, 188); c.fillStyle = '#fff'; c.fillText('owner survey', 1660, 188); c.restore(); });
    },
    sfx: [...WORDS.map((o, i) => [o.t0, 'pop', { pitch: i, gain: -5 }]), [0.5, 'ding', { gain: -10 }], [HIT[0], 'pat'], [HIT[1], 'boing', { gain: -6 }], [HIT[2], 'slurp', { gain: -4 }], [HIT[3], 'bark', { gain: -8 }], [HIT[4], 'thud', { gain: -8 }], [HIT[5], 'whine'], [HIT[5] + 0.15, 'footstep', { n: 4, gain: -4 }], [B89 + 0.2, 'ding']],
    doc: { visual: 'Mango says words; each leaves his mouth as a card – “sit”, “walk”, “treat”, “ball”, “bed”, “vet” – and flies to Biscuit, who sits, spins, drools, leaps, flops and finally hides behind the sofa. A counter climbs to “words: 89”. Pill: “real today”, note “owner survey”.', acting: 'Six instant, whole-body reactions from the dog; Mango goes from testing to delighted to guilty.', camera: 'Wider two-shot from slightly above, drifting left after the dog.', env: 'Living room, afternoon sun.', audio: 'Rising pops for the cards, boing, slurp, yap, whine and scurrying paws.', transition: 'Cut on “Eighty-nine!”.' } },
  { id: '2.4c', start: T24c, build(S) { const R = living(S); R.cap = gradCap(R.dog); R.mango.root.visible = false; return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), land = 0.5;
      S.stage.cam([0.5, 0.8, 4.35 - 0.2 * p], [0.45, 0.99, 0.6], 28);
      const d = R.dog; d.reset(t).idle(t, 0.6); d.p.x = 0.45; d.p.z = 0.6; d.p.sit = 1; d.mood([[0, 'happy'], [land, 'proud']], t); d.p.lookY = t < land ? 0.7 : 0; d.p.squash -= 0.12 * bump(t, land, 0.22); d.p.tail = 1.2; d.apply();
      const u = clamp((t - 0.12) / (land - 0.12)); R.cap.visible = t > 0.12; R.cap.position.y = 1.1 * (1 - u * u) + 0.05 * bump(t, land, 0.2); R.cap.rotation.set(0, 0.5 + 1.4 * (1 - u), 0.12 * wobble(t, land, 6, 6)); R.cap.tassel.rotation.z = 0.7 * wobble(t, land, 4, 4);
      ui.stamp(S, t, { text: '89!', x: 960, y: 235, t0: 0, rot: -0.07, size: 215, color: '#e8453c' });
    },
    sfx: [[0.13, 'stamp'], [0.5, 'pat'], [0.55, 'fanfare', { gain: -8 }], [0.8, 'tail_thump', { n: 2, gain: -6 }]],
    doc: { visual: 'A huge red stamp “89!” slams in above Biscuit as a graduation cap drops onto his head.', acting: 'He glances up, takes the cap with a tiny squash, then lifts his chin, enormously proud.', camera: 'Low, heroic close shot with a short push.', env: 'Living-room rug.', audio: 'Stamp, soft landing, a small brass fanfare.', transition: 'Cut back to the two-shot on “Now”.' } },
  { id: '2.4d', start: T24d, build(S) { const R = living(S); R.cap = gradCap(R.dog); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.6, 1.2, 4.9 - 0.35 * p], [-0.6, 0.9, 0], 30);
      const d = rugDog(R, t); d.p.x = 0.6; d.mood([[0, 'neutral'], [D4.card, 'proud']], t); const b = bump(t, D4.woof, 0.3); d.p.mouth = b; d.p.headPitch = -0.2 * b; d.p.squash += 0.06 * b; d.p.headTilt += 0.18 * tw(t, D4.you, D4.you + 0.2); d.apply();
      const m = sofaMango(R, t); m.mood([[0, 'neutral'], [D4.woof + 0.1, 'confused'], [D4.card + 0.15, 'worried'], [D4.you + 0.1, 'embarrassed']], t);
      m.p.sweat = tw(t, D4.card + 0.3, D4.card + 0.6); const l = tw(t, D4.card, D4.card + 0.12); m.p.lookX = lerp(0.6, -0.75, l); m.p.lookY = 0.25 * l; m.p.headYaw = lerp(0.2, -0.55, l); m.p.headRoll += 0.03 * Math.sin(t * 22) * l; m.apply();
      tr.raw(S, t, { text: 'woof.', at: d.headWorld(0, 0.02, 0.25), t0: D4.woof, t1: D4.you, side: 'right', size: 86, dy: -170 });
      card2d(S, { x: 275, y: 400, w: 340, h: 450, rot: -0.06 + 0.03 * Math.sin(t * 3), k: pop(t, D4.card, 0.28), r: 34 }, (c) => { tr.paw(c, 0, -130, 120, '#ff9a2e'); say2(c, 'woof', 0, 10, 104); say2(c, '= ?', 0, 140, 130, '#e8453c'); });
      card2d(S, { x: 760, y: 960, w: 860, h: 140, k: pop(t, D4.you, 0.26), bg: '#20284a', line: MINT, r: 40 }, (c) => { say2(c, 'biscuit', -385, 4, 66, '#fff', 'left'); say2(c, '89', -45, 4, 92, MINT); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(48, -44, 6, 88); say2(c, 'you', 100, 4, 66, '#fff', 'left'); say2(c, '0', 335, 4, 92, '#ff7a6b'); });
    },
    sfx: [[D4.woof, 'bark', { pitch: -2 }], [D4.card, 'pop'], [D4.card + 0.35, 'tick', { n: 3 }], [D4.you, 'pop', { pitch: 3 }], [D4.you + 0.25, 'sad_trombone', { gain: -16 }]],
    doc: { visual: 'The lesson reverses: Biscuit gives one clear “woof.” and a flashcard pops up beside Mango: “woof = ?”. Scoreboard: “biscuit 89 · you 0”.', acting: 'The dog waits with professorial patience, cap on; Mango stares at the card, trembling and sweating.', camera: 'Frontal two-shot, closer, slow push.', env: 'Living room.', audio: 'One bark, card pop, ticking clock.', transition: 'Cut in on “Exactly”.' } },
  { id: '2.4e', start: T24e, build(S) { const R = living(S); R.cap = gradCap(R.dog); return R; },
    update(S, t, R) {
      const m = sofaMango(R, t), p = tw(t, 0, S.dur, 0, 1), k = tw(t, 0.12, 0.5, 0, 1, ease.inOut);
      const d = rugDog(R, t); d.apply();
      m.p.yaw = 0.35; m.mood([[0, 'worried'], [0.32, 'deadpan']], t); m.p.sweat = 0.8; m.p.headYaw = lerp(-0.6, -0.33, k); m.p.lookX = lerp(-0.8, 0, k); m.p.lookY = 0; m.p.blink = bump(t, 0.68, 0.16); m.apply();
      const h = m.headWorld(0, 0, 0); S.stage.cam([h.x + 0.05, h.y + 0.05, h.z + 3.5 - 0.15 * p], [h.x, h.y - 0.08, h.z], 24);
    },
    sfx: [[0.15, 'cricket']],
    doc: { visual: 'Close-up: Mango, still sweating, turns his head slowly to the lens.', acting: 'Worry drains into a perfect deadpan and one slow blink.', camera: 'Tight close-up, almost still.', env: 'Sofa and window behind him.', audio: 'A lone cricket.', transition: 'Hard cut to the classroom.' } },
  { id: '2.4f', start: T24f,
    build(S) {
      const sc = S.scene, R = { set: rooms.classroom(S, { desks: 'none', text: 'today: verbs' }), mango: cast('mango'), dog: new Dog({ parent: sc, glasses: 'reading' }) };
      sc.add(R.mango.root); R.cap = gradCap(R.dog);
      rooms.desk({ parent: sc, pos: [0.75, 0, 0.35], w: 1.15, d: 0.5, color: 0xf0c98a, legColor: 0x3d8ee8, scale: 0.86 }); mesh(geo.rbox(0.62, 0.36, 0.5, 0.06), toon(0xef6f6c), { parent: sc, pos: [0.75, 0.18, -0.22] });
      rooms.stool({ parent: sc, pos: [-1.5, 0, -0.9], color: 0xef6f6c });
      const book = R.book = group({ parent: sc, pos: [0.75, 0.57, 0.42] });
      for (const s of [-1, 1]) { const g = group({ parent: book, rot: [-0.12, -s * 0.22, 0] }); mesh(geo.rbox(0.35, 0.34, 0.03, 0.01), toon(0x3d5afe), { parent: g, pos: [s * 0.175, 0.17, 0] }); mesh(geo.rbox(0.32, 0.31, 0.03, 0.008), toon(0xfbf7ef), { parent: g, pos: [s * 0.165, 0.175, -0.025] }); }
      R.cover = print(book, 0.68, 0.3, (c, w, h) => { c.fillStyle = '#3d5afe'; c.fillRect(0, 0, w, h); say2(c, 'english', w / 2, h * 0.36, 112, '#fff'); say2(c, 'level 2', w / 2, h * 0.76, 70, '#ffd84d'); }, [0, 0.17, 0.055], [-0.12, 0, 0], 640);
      R.page = mesh(geo.plane(0.3, 0.3), toon(0xffffff, { side: 2 }), { parent: book, pos: [0, 0.2, -0.05] });
      R.dfb = group({ parent: sc }); mesh(geo.rbox(0.62, 0.44, 0.05, 0.015), toon(0xe8453c), { parent: R.dfb });
      print(R.dfb, 0.58, 0.4, (c, w, h) => { c.fillStyle = '#e8453c'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2); c.rotate(PI); say2(c, 'dog', 0, -95, 150, '#fff'); say2(c, 'for beginners', 0, 35, 72, '#fff'); tr.paw(c, 0, 120, 90, '#ffd84d'); }, [0, 0, 0.027]);
      return R;
    },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([-0.3 + 0.35 * p, 1.45, 4.75 - 0.3 * p], [-0.3 + 0.1 * p, 0.95, -0.2], 31);
      const d = R.dog; d.reset(t).idle(t, 0.7); d.p.x = 0.75; d.p.z = -0.22; d.p.y = 0.36; d.p.sit = 1; d.p.yaw = -0.05; d.mood([[0, 'neutral'], [F4.dog, 'happy'], [F4.second, 'proud']], t);
      d.p.lookX = 0.5 * Math.sin(t * 3.4) * (1 - tw(t, F4.second, F4.second + 0.1)); d.p.headPitch += 0.1 * (1 - tw(t, F4.second, F4.second + 0.2)) + 0.07 * bump(t, 1.0, 0.3) + 0.07 * bump(t, 1.4, 0.3); d.p.lookY = -0.4 * (1 - tw(t, F4.second, F4.second + 0.1)); d.p.tail = 0.9;
      d.p.pawFR = [0, 0.1 * bump(t, 0.75, 0.5), 0.05]; d.p.eyeScale = 1.05; d.apply();
      const pg = clamp((t - 0.75) / 0.45); R.page.rotation.y = -PI * ease.inOut(pg); R.page.visible = pg > 0 && pg < 1; R.page.position.x = 0.15 * Math.cos(PI * pg);
      const m = R.mango; m.reset(t).idle(t); m.p.x = -1.5; m.p.z = -0.86; m.p.yaw = 0.18; m.sit(0.44); m.mood([[0, 'thinking'], [F4.dog, 'confused'], [F4.second - 0.1, 'suspicious'], [F4.second + 0.5, 'sad']], t);
      m.p.handL = [0.27, 0.2, 0.42]; m.p.handR = [-0.27, 0.2, 0.42]; m.p.gripL = m.p.gripR = 'fist'; m.p.headRoll = 0.5 * tw(t, 0.6, 1.1, 0, 1, ease.inOut) * (1 - tw(t, F4.second - 0.2, F4.second)); 
      const side = tw(t, F4.second, F4.second + 0.15); m.p.lookY = -0.6 * (1 - side); m.p.lookX = side; m.p.headYaw = 0.45 * side; m.p.headPitch += 0.1 * (1 - side); m.apply();
      const a = m.handWorld('L'), b = m.handWorld('R'); R.dfb.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.02, (a.z + b.z) / 2 + 0.02); R.dfb.rotation.set(-0.15, 0.18, 0.06 * Math.sin(t * 2));
      const h = S.stage.project(d.headWorld(0.12, 0.36, 0));
      S.ov.label({ text: 'bilingual', x: 1530, y: 215, size: 108, t, t0: F4.second - 0.1, arrowTo: [h[0] + 70, h[1] + 25], arrowFrom: [-60, 62], bend: 0.28 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.75, 'paper'], [1.2, 'scribble', { gain: -10 }], [F4.second - 0.1, 'pop'], [F4.second + 0.15, 'ding'], [F4.second + 0.6, 'tail_thump', { n: 2, gain: -5 }]],
    doc: { visual: 'Classroom. Biscuit studies at a little desk in round glasses and graduation cap, book “english – level 2”; in the corner Mango sits on the stool with “dog for beginners” upside down. Label: “bilingual” → Biscuit.', acting: 'The dog turns a page and nods along, then looks up proudly; Mango tilts his whole head to read, then side-eyes the star pupil and wilts.', camera: 'Wide, slowly drifting toward the dog.', env: 'Yellow classroom with chalkboard and alphabet.', audio: 'Page turn, chalky scribble, label pop, ding.', transition: 'Cut to the clean reality-check studio.' } },
];

// ───────── 2.5 reality check ─────────
const T25b = at('2.5', 'Finding') - 0.12, T25c = at('2.5', 'Telling') - 0.12, T25d = at('2.5', 'But') - 0.1, T25e = at('2.5', 'Everything') - 0.12, T26a = bs('2.6') - 0.12;
const PULL = at('2.5', 'quick') - T25a - 0.12;
const RC = { x: 830, w: 1000, t0: PULL, t1: T25e - T25a - 0.02, rows: [
  { text: 'patterns in animal calls', kind: 'real', at: at('2.5', 'calls') - T25a },
  { text: 'happy pig or unhappy pig: about 9 in 10', kind: 'real', at: at('2.5', 'one:') - T25a },
  { text: 'bark → sentence', kind: 'made', tag: 'made up', at: at('2.5', "doesn't") - T25a - 0.1 }] };
const panel = (S) => ui.realityCheck(S, S.T - T25a, RC);
function studio(S) { const R = { set: cyc(S, { color: 'sky', shadowSize: 4.5 }), mango: cast('mango') }; S.stage.light([0.32, 0.82, 0.5], [-1.2, 0.4, 0], 3.6); S.scene.add(R.mango.root); return R; }
const PIG = { happy: at('2.5', 'happy') - T25c, un: at('2.5', 'unhappy') - T25c, comp: at('2.5', 'A computer') - T25c - 0.1, nine: at('2.5', 'nine') - T25c, ten: at('2.5', 'ten.') - T25c };
const MC = { bark: at('2.5', 'bark') - T25d, print: at('2.5', 'into') - T25d + 0.15, out: at('2.5', 'sentence') - T25d + 0.1, no: at('2.5', "doesn't") - T25d };
const LN = { go: 0.35, cross: at('2.5', 'here on') - T25e, what: at('2.5', 'what if') - T25e };

const s25 = [
  { id: '2.5a', start: T25a, build: studio,
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), real = at('2.5', 'real.') - T25a;
      S.stage.cam([0, 1.15, 5.75 - 0.15 * p], [0, 1.05, 0], 30);
      const m = R.mango, yank = tw(t, PULL - 0.05, PULL + 0.28, 0, 1, ease.in), gone = tw(t, PULL + 0.6, PULL + 0.95);
      const hy = lerp(1.28, 0.38, yank) + 0.03 * Math.sin(t * 5) * (1 - yank);
      m.reset(t).idle(t); m.p.x = -1.12; m.p.z = 0.1; m.p.yaw = 0.3; m.mood([[0, 'determined'], [PULL + 0.1, 'angry'], [PULL + 0.5, 'proud'], [PULL + 1.3, 'happy'], [real - 0.1, 'grin']], t);
      m.pose([[0, 'rest'], [PULL + 1.0, 'clap'], [PULL + 1.9, 'pointL'], [real - 0.15, 'thumbsUp']], t, 0.22); if (t > PULL + 1.0 && t < PULL + 1.9) { const c = 0.07 * Math.sin(t * 15); m.p.handL = [0.06 + c, 0.25, 0.4]; m.p.handR = [-0.06 - c, 0.25, 0.4]; }
      const hx = -0.36, hz = 0.38; if (gone < 0.5) m.p.handWorldL = [hx, hy, hz], m.p.gripL = 'fist';
      m.p.bounce -= 0.09 * bump(t, PULL + 0.05, 0.5); m.p.squash -= 0.08 * bump(t, PULL + 0.15, 0.4); m.p.lean = 0.12 * yank * (1 - gone); m.p.lookX = 0.5; m.p.lookY = kf(t, [[0, 0.6], [PULL, 0.6], [PULL + 0.3, -0.3], [PULL + 0.6, 0.4], [real - 0.2, 0.4], [real, 0]]);
      if (t > real - 0.15) { m.p.lookX = 0; m.p.headYaw = -0.3; } m.nod(t, real, 2); m.apply();
      const q = S.stage.project([hx, hy, hz]), rel = ease.outBack(gone), cy = lerp(q[1], 790, rel);
      S.ov.add((c) => { c.save(); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(q[0], -20); c.lineTo(q[0], cy); c.stroke(); c.fillStyle = '#ffc62c'; c.beginPath(); c.arc(q[0], cy + 14, 20, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); c.restore(); });
      panel(S);
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.15, 'squeak'], [PULL, 'slide', { gain: -8 }], [PULL + 0.3, 'thud'], [PULL + 1.05, 'pat', { n: 3 }], [at('2.5', 'real.') - T25a, 'ding', { gain: -6 }]],
    doc: { visual: 'In a clean blue studio Mango yanks a cord and a big paper chart unrolls like a blind: “reality check”.', acting: 'Whole-body pull with a squash, then he dusts off his hands, presents the chart and gives a thumbs-up.', camera: 'Static-feeling medium-wide, tiny push; Mango on the left, chart on the right.', env: 'Seamless sky-blue studio.', audio: 'Cord squeak, slide, thud, two hand pats.', transition: 'Cut closer on “Finding”.' } },
  { id: '2.5b', start: T25b, build: studio,
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), first = at('2.5', 'patterns') - T25b, real = at('2.5', 'real.', 2) - T25b;
      S.stage.cam([0.35, 1.2, 4.55 - 0.15 * p], [0.35, 1.0, 0], 30);
      const m = R.mango; m.reset(t).idle(t); m.p.x = -1.02; m.p.yaw = 0.4; m.mood([[0, 'happy'], [first, 'wow'], [first + 1.1, 'pleased'], [real - 0.05, 'grin']], t);
      m.pose([[0, 'hips'], [first - 0.1, 'pointL'], [real - 0.1, 'fistPump']], t, 0.2); m.p.lookX = 0.8; m.p.lookY = kf(t, [[0, 0.2], [first, -0.5], [first + 1, -0.5], [first + 1.2, 0.3]]); m.p.headYaw = 0.15; m.nod(t, real, 2); m.apply();
      panel(S);
      ['whale', 'elephant', 'bat'].forEach((n, i) => { const t0 = first + 0.22 * i, k = pop(t, t0, 0.3) * (1 + 0.05 * Math.sin(t * 4 + i)); card2d(S, { x: 1070 + 260 * i, y: 872, w: 214, h: 214, r: 107, k, bg: '#20284a', line: MINT, rot: 0.06 * Math.sin(t * 3 + i * 2) }, (c) => tr.drawSpecies(c, n, 0, 0, 152, MINT)); });
    },
    sfx: [[at('2.5', 'patterns') - T25b, 'whale_clicks', { gain: -8 }], [at('2.5', 'patterns') - T25b + 0.22, 'pop', { pitch: 2 }], [at('2.5', 'patterns') - T25b + 0.44, 'bat', { gain: -10 }], [at('2.5', 'calls') - T25b, 'scribble'], [at('2.5', 'calls') - T25b + 0.42, 'stamp', { gain: -8 }], [at('2.5', 'real.', 2) - T25b, 'success', { gain: -8 }]],
    doc: { visual: 'Row one writes itself: “patterns in animal calls” – ✓ real today. Under the chart, round badges of a whale, an elephant and a bat pop in.', acting: 'Mango points, follows the badges with his eyes and pumps a fist on “real”.', camera: 'Closer medium shot, small push.', env: 'Blue studio with the chart.', audio: 'Whale clicks, pops, marker scribble, stamp.', transition: 'Cut to the pigs on “Telling”.' } },
  { id: '2.5c', start: T25c,
    build(S) {
      const sc = S.scene, R = { set: cyc(S, { color: 'peach', shadowSize: 4.5 }) }; S.stage.light([0.32, 0.82, 0.5], [-1.3, 0.4, 0], 3);
      mesh(geo.cyl(1.0, 1.05, 0.14, 48), toon(0xffffff), { parent: sc, pos: [-1.38, 0.07, 0], scale: [1.02, 1, 0.75] }); mesh(geo.cyl(0.97, 0.97, 0.03, 48), toon(0xe76f8a, { rim: 0 }), { parent: sc, pos: [-1.38, 0.15, 0], scale: [1.02, 1, 0.75] });
      R.a = new Pig({ parent: sc, seed: 6 }); R.b = new Pig({ parent: sc, seed: 9, colors: { pink: 0xe9a0b4 } });
      mesh(geo.rbox(1.0, 0.7, 0.4, 0.05), toon(0x5a6484), { parent: sc, pos: [-1.38, 0.5, -0.55] });
      R.lap = props.laptop({ parent: sc, pos: [-1.38, 0.85, -0.5], scale: 1.9, open: 1 }); return R;
    },
    update(S, t, R) {
      const cut = t >= PIG.comp, p = tw(t, cut ? PIG.comp : 0, cut ? S.dur : PIG.comp, 0, 1, ease.out);
      if (!cut) S.stage.cam([-0.25, 1.35, 5.1 - 0.15 * p], [-0.15, 0.92, 0], 30); else S.stage.cam([-0.5, 1.85, 4.85 - 0.2 * p], [-0.24, 1.0, -0.2], 29);
      const g1 = bump(t, PIG.happy, 0.3) + bump(t, PIG.happy + 0.38, 0.28), g2 = bump(t, PIG.un, 0.4);
      const a = R.a; a.reset(t).idle(t); a.p.x = -1.86; a.p.y = 0.165; a.p.z = 0.22; a.p.yaw = 0.35; a.p.scale = 0.95; a.express('happy'); a.p.wiggle = clamp((t - 0.1) / 0.2); a.p.bounce += 0.05 * Math.abs(Math.sin(t * 8)); a.grunt(PIG.happy).grunt(PIG.happy + 0.38); if (cut) a.grunt(PIG.nine); a.apply();
      const b = R.b; b.reset(t).idle(t); b.p.x = -0.92; b.p.y = 0.165; b.p.z = 0.22; b.p.yaw = -0.3; b.p.scale = 0.95; b.express('unhappy'); b.p.sit = 1; b.p.headPitch = 0.12; b.p.earL = b.p.earR = -0.6; b.p.headYaw = 0.12 * Math.sin(t * 1.2); b.grunt(PIG.un, 0.4); b.apply();
      R.lap.redraw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); [['happy', '#7be08a', PIG.happy, 5, 'speech'], ['unhappy', '#ff8d7e', PIG.un, 8, 'rumble']].forEach(([n, col, t0, sd, kind], i) => { const y = 20 + i * 150, k = clamp((t - t0) / 0.7), on = clamp((t - t0 - 0.75) / 0.12);
        c.fillStyle = '#232b50'; c.beginPath(); c.roundRect(16, y, w - 32, 132, 22); c.fill(); if (k > 0) tr.drawWave(c, 30, y + 14, w - 60 - 200 * on, 104, { kind, color: col, seed: sd, k, amp: 1.1, phase: 0 });
        if (on > 0) { c.globalAlpha = on; c.fillStyle = col; c.beginPath(); c.roundRect(w - 226, y + 32, 200, 68, 34); c.fill(); say2(c, n, w - 126, y + 68, 42, '#141a33'); c.globalAlpha = 1; } }); });
      if (!cut) { tr.raw(S, t, { text: 'oink!', at: a.headWorld(-0.05, 0.05, 0.2), t0: PIG.happy, t1: PIG.un, side: 'left', size: 62, dy: 45 }); tr.raw(S, t, { text: 'oink.', at: b.headWorld(0, 0.05, 0.2), t0: PIG.un, t1: PIG.comp - 0.25, side: 'right', size: 56, dy: 45, color: '#b9b3d6' }); }
      panel(S);
      if (cut) { const n = 10; card2d(S, { x: 1330, y: 872, w: 980, h: 170, r: 85, k: pop(t, PIG.comp + 0.1, 0.25), bg: '#20284a', line: '#20284a' }, (c) => { for (let i = 0; i < n; i++) { const t0 = i < 9 ? lerp(PIG.comp + 0.5, PIG.nine + 0.3, i / 8) : PIG.ten, on = pop(t, t0, 0.2), x = -405 + 90 * i; c.fillStyle = '#39426b'; c.beginPath(); c.arc(x, 0, 34, 0, 7); c.fill(); if (on > 0) { c.fillStyle = i < 9 ? '#5fd17a' : '#8c93ad'; c.beginPath(); c.arc(x, 0, 36 * on, 0, 7); c.fill(); ui.drawIcon(c, i < 9 ? 'check' : 'cross', x, 0, 46 * on, '#fff'); } } }); }
    },
    sfx: [[PIG.happy, 'oink', { pitch: 3 }], [PIG.happy + 0.38, 'oink', { pitch: 4, gain: -4 }], [PIG.un, 'oink', { pitch: -3 }], [PIG.happy + 0.75, 'blip'], [PIG.un + 0.75, 'blip', { pitch: -4 }], [at('2.5', 'one:') - T25c + 0.42, 'stamp', { gain: -8 }], ...Array.from({ length: 9 }, (_, i) => [lerp(PIG.comp + 0.5, PIG.nine + 0.3, i / 8), 'blip', { pitch: i, gain: -5 }]), [PIG.ten, 'tr_none']],
    doc: { visual: 'Two pigs on a little round stage: one wiggling with joy, one glum. The laptop behind them draws both grunts as waveforms and tags them “happy” / “unhappy”. Ten dots light up: nine green, one grey. Row two: ✓ real today.', acting: 'The happy pig bounces and grunts twice; the glum one sits, ears down, and gives a single low grunt.', camera: 'Medium on the stage, then a closer, higher angle on “A computer”.', env: 'Peach studio, chart on the right.', audio: 'High happy oinks, one low oink, nine rising blips and one hollow one.', transition: 'Cut on “But”.' } },
  { id: '2.5d', start: T25d,
    build(S) {
      const sc = S.scene, R = { set: cyc(S, { color: 'lilac', shadowSize: 4.5 }), dog: new Dog({ parent: sc }) }; S.stage.light([0.32, 0.82, 0.5], [-1.2, 0.4, 0.1], 3.2);
      const g = R.mc = group({ parent: sc, pos: [-0.72, 0, -0.05] }); mesh(geo.rbox(0.72, 0.86, 0.56, 0.08), toon(0x3d8ee8), { parent: g, pos: [0, 0.5, 0] }); mesh(geo.rbox(0.6, 0.09, 0.6, 0.03), toon(0x2a2d45), { parent: g, pos: [0, 0.06, 0] });
      mesh(geo.lathe([[0.07, 0], [0.09, 0.12], [0.2, 0.28], [0.3, 0.34]], 28), toon(0xffc62c, { side: 2, spec: 0.4 }), { parent: g, pos: [-0.32, 0.72, 0.08], rot: [0, 0, PI / 2 - 0.12] });
      print(g, 0.5, 0.2, (c, w, h) => { c.fillStyle = '#141a33'; c.beginPath(); c.roundRect(0, 0, w, h, 40); c.fill(); say2(c, 'bark in', w / 2, h / 2, 100, '#fff'); }, [0, 0.72, 0.283]);
      R.lights = [0, 1, 2].map((i) => mesh(geo.sphere(0.045, 14, 10), toon(0xffffff), { parent: g, pos: [-0.16 + 0.16 * i, 0.98, 0.1], cast: false })); mesh(geo.rbox(0.06, 0.32, 0.36, 0.02), toon(0x2a2d45), { parent: g, pos: [0.36, 0.36, 0.12] });
      R.lid = mesh(geo.cyl(0.07, 0.09, 0.14, 14), toon(0xe8453c), { parent: g, pos: [0.2, 1.0, -0.12] });
      R.strip = print(sc, 1.2, 0.26, (c, w, h) => { c.fillStyle = '#fbf7ef'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8d0c4'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); say2(c, '???', w * 0.62, h * 0.54, 150); }, [0, 0.29, 0.13], [0, 0, 0], 768); return R;
    },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), rat = clamp((t - MC.bark - 0.2) / 0.2) * (1 - clamp((t - MC.out - 0.1) / 0.2));
      S.stage.cam([0.1, 1.0, 5.35 - 0.2 * p], [0.1, 0.98, 0], 30);
      const d = R.dog; d.reset(t).idle(t); d.p.x = -1.92; d.p.z = 0.1; d.p.yaw = 0.95; const b = bump(t, MC.bark, 0.26) + bump(t, MC.bark + 0.22, 0.2);
      d.mood([[0, 'happy'], [MC.bark + 0.5, 'neutral'], [MC.out + 0.2, 'confused']], t); d.p.mouth = b; d.p.headPitch = -0.15 * b; d.p.bounce += 0.05 * b; d.p.headDrop = 0.1; d.p.headYaw += 0.2; d.apply();
      R.mc.position.x = -0.72 + 0.018 * Math.sin(t * 62) * rat; R.mc.rotation.z = 0.025 * Math.sin(t * 47) * rat; R.mc.scale.set(1 + 0.04 * Math.sin(t * 25) * rat, 1 - 0.05 * Math.sin(t * 25) * rat, 1);
      R.lid.position.y = 1.0 + 0.08 * Math.abs(Math.sin(t * 21)) * rat; R.lights.forEach((l, i) => l.material.color.set(rat > 0.1 && Math.floor(t * 9) % 3 === i ? 0x63f5e1 : t > MC.no ? 0xff6b5e : 0x53609a));
      const k = tw(t, MC.print, MC.out + 0.25, 0, 1), kk = Math.floor(k * 9) / 9 * 0.7 + k * 0.3; R.strip.position.x = lerp(-0.95, 0.24, kk); R.strip.visible = k > 0; const vis = clamp((R.strip.position.x + 0.6 + 0.36) / 1.2);
      R.strip.scale.x = Math.max(0.01, vis); R.strip.position.x = -0.36 + 0.6 * vis;
      tr.raw(S, t, { text: 'woof!', at: d.headWorld(0, 0.1, 0.2), t0: MC.bark, t1: MC.out + 0.2, side: 'left', size: 74 });
      panel(S);
    },
    sfx: [[MC.bark, 'bark'], [MC.bark + 0.25, 'wobble', { gain: -6 }], [MC.print, 'printer', { gain: -4 }], [MC.out + 0.25, 'tr_none'], [MC.no + 0.32, 'buzz'], [at('2.5', 'exist') - T25d + 0.3, 'whine', { gain: -9 }]],
    doc: { visual: 'Biscuit barks into the funnel of a big blue machine. It rattles, blinks and prints a paper strip that says only “???”. Row three: “bark → sentence” – made up.', acting: 'The dog gives it a hopeful “woof!”, waits, then tilts his head at the result; the machine shakes and hops.', camera: 'Medium-wide side view, slow push.', env: 'Lilac studio, chart above the paper strip.', audio: 'Bark, rattling, printer bursts, hollow blip, buzzer.', transition: 'The chart rolls up as we cut to the line.' } },
  { id: '2.5e', start: T25e, end: T26a,
    build(S) {
      const sc = S.scene, R = { set: cyc(S, { color: 'sky', shadowSize: 5 }), mango: cast('mango'), dog: new Dog({ parent: sc }) }; sc.add(R.mango.root); S.stage.light([0.32, 0.82, 0.5], [0, 0.4, 0.2], 4.2);
      mesh(geo.plane(12, 14), toon(0xa98bf0, { rim: 0 }), { parent: sc, pos: [6.1, 0.006, 2], rot: [-PI / 2, 0, 0], cast: false }); mesh(geo.plane(12, 9), toon(0xb79cf5, { rim: 0, flat: 0.6 }), { parent: sc, pos: [6.1, 4.4, -2.3], cast: false });
      for (let i = 0; i < 9; i++) mesh(geo.rbox(0.13, 0.02, 0.4, 0.01), toon(0xffffff, { rim: 0 }), { parent: sc, pos: [0.1, 0.012, -2 + i * 0.62], cast: false });
      const sg = (x, txt, bg, ry) => { const g = group({ parent: sc, pos: [x, 0, -1.0], rot: [0, ry, 0] }); mesh(geo.cyl(0.035, 0.035, 1.3, 10), toon(0x8a5a34), { parent: g, pos: [0, 0.65, 0] }); mesh(geo.rbox(1.12, 0.42, 0.07, 0.04), toon(bg), { parent: g, pos: [0, 1.4, 0.03] }); print(g, 1.04, 0.36, (c, w, h) => { c.fillStyle = '#' + bg.toString(16).padStart(6, '0'); c.fillRect(0, 0, w, h); say2(c, txt, w / 2, h * 0.52, 118, '#fff'); }, [0, 1.4, 0.068]); };
      sg(-1.55, 'science', 0x2f9e5b, 0.12); sg(2.0, 'story', 0x7a4fd6, -0.12);
      R.sp = Array.from({ length: 10 }, (_, i) => glow(i % 2 ? 0xffe28a : 0xffffff, 0.22, 0.8, { parent: sc, pos: [0.6 + 2.2 * hash(i), 0.3 + 1.7 * hash(i + 20), -0.5 + hash(i + 40)] })); return R;
    },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut), c0 = LN.cross;
      S.stage.cam([-0.35 + 0.55 * p, 1.35, 5.7 - 0.3 * p], [-0.2 + 0.35 * p, 0.92, 0], 31);
      const m = R.mango; m.reset(t).idle(t); const wx = kf(t, [[0, -1.25], [LN.go, -1.25], [c0, -0.28], [c0 + 0.35, -0.28], [c0 + 0.75, 0.52]]), ph = (wx + 1.25) * 1.6;
      m.p.x = wx; m.p.z = 0.25; m.p.yaw = t > LN.what + 0.35 ? lerp(1.0, 0.25, tw(t, LN.what + 0.35, LN.what + 0.6)) : 1.0;
      const stepK = bump(t, c0 + 0.3, 0.5), moving = (t > LN.go && t < c0) || (t > c0 + 0.33 && t < c0 + 0.78); if (moving) m.walk(ph, 1); m.p.bounce += 0.1 * stepK;
      m.mood([[0, 'happy'], [c0 - 0.1, 'suspicious'], [c0 + 0.5, 'surprise'], [LN.what + 0.3, 'wow']], t); m.p.lookY = kf(t, [[0, 0], [c0 - 0.25, -0.8], [c0 + 0.3, -0.8], [c0 + 0.7, 0.5]]); if (t > c0 + 0.8) m.gesture('armsWide', tw(t, c0 + 0.8, c0 + 1.0)); m.p.squash -= 0.07 * bump(t, c0 + 0.75, 0.25); m.apply();
      const d = R.dog, dx = kf(t, [[0, -2.0], [LN.go, -2.0], [c0 + 0.1, -0.55], [LN.what, -0.55], [LN.what + 0.42, 1.35]]), hu = clamp((t - LN.what) / 0.42);
      d.reset(t).idle(t); d.p.x = dx; d.p.z = 1.0; d.p.yaw = hu >= 1 ? 0.5 : 1.35; if (t > LN.go && t < c0 + 0.1) d.walk((dx + 2) / 0.45, 1); d.hop(hu, 0.42); d.express(hu > 0 ? 'excited' : 'happy'); if (t > c0 + 0.1 && hu <= 0) { d.p.headPitch = 0.35; d.p.headDrop = 0.4; } d.p.sit = tw(t, LN.what + 0.5, LN.what + 0.7); d.apply();
      R.sp.forEach((g, i) => { g.material.opacity = 0.75 * tw(t, c0 + 0.6, c0 + 0.9) * (0.5 + 0.5 * Math.sin(t * 5 + i * 2)); });
      if (S.T < T25e + 0.5) panel(S);
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: at('2.5', 'Everything', 1, 'e') - T25e, size: 48 });
    },
    sfx: [[0, 'paper'], [LN.go, 'footstep', { n: 3, gain: -4 }], [at('2.5', 'Everything', 1, 'e') - T25e, 'pop'], [LN.cross, 'sniff', { gain: -5 }], [LN.cross + 0.75, 'pat'], [LN.cross + 0.6, 'magic', { gain: -6 }], [LN.what + 0.36, 'squeak']],
    doc: { visual: 'The dotted line from the opening. Mango and Biscuit step over it, from the side signed “science” to the side signed “story”. Pill: “made up (for now)”.', acting: 'Mango stops, studies the line, takes one deliberate big step and opens his arms in wonder; Biscuit sniffs it and leaps across.', camera: 'Wide, tracking gently right with them.', env: 'Blue floor on the science side, sparkling violet on the story side.', audio: 'Paper roll-up, steps, sniff, twinkle.', transition: 'Cut to the lab on “What if”.' } },
];
// ───────── 2.6 the app ships ─────────
const T26b = at('2.6', 'until') - 0.1, T26c = at('2.6', 'Version') - 0.12, T26d = at('2.6', 'And within') - 0.12, T26e = at('2.6', 'and asked') - 0.1, T26f = at('2.6', "Who's") - 0.14, T27a = bs('2.7') - 0.14;
const L6 = { keep: at('2.6', 'keep') - T26a, pile: at('2.6', 'piling') - T26a, up: at('2.6', 'up...') - T26a };
const O6 = { tue: at('2.6', 'ordinary') - T26b, cut: at('2.6', 'a company') - T26b - 0.12, ship: at('2.6', 'ships') - T26b };
const P6 = { langs: at('2.6', 'speaks') - T26c - 0.1, four: at('2.6', 'four') - T26c, tap: at('2.6', 'ninety-nine') - T26c + 0.08 };
const V6 = [0, at('2.6', 'half') - T26d - 0.05, at('2.6', 'pointed') - T26d + 0.02], C6 = { cut: at('2.6', 'for thousands') - T26e - 0.1 };
const BLOCK_H = 0.29, BLOCK_COL = [0xff8a5c, 0x3d8ee8, 0xffc62c, 0x9b5de5, 0x5fd17a, 0xef6f8c];

/** hold a phone at the hand; the screen looks along yaw (world) */
const holdPhone = (h, ph, side, yaw, k = 1.45, pitch = -0.12) => { const p = h.handWorld(side); ph.root.position.set(p.x, p.y + 0.12, p.z + 0.03); ph.root.rotation.set(pitch, yaw, 0); ph.root.scale.setScalar(k); };
/** cartoon thumb from the lower right (overlay) */
function thumb(S, x, y, k) { if (k >= 1) return; S.ov.add((c) => { c.save(); c.translate(x + 330 * k, y + 420 * k); c.rotate(-0.5); c.fillStyle = '#ff9a2e'; c.strokeStyle = '#a8500f'; c.lineWidth = 9; c.beginPath(); c.roundRect(-62, -30, 124, 760, 62); c.fill(); c.stroke(); c.fillStyle = '#ffd3a0'; c.beginPath(); c.roundRect(-36, -14, 72, 78, 34); c.fill(); c.fillStyle = '#18b7a6'; c.beginPath(); c.roundRect(-92, 330, 184, 600, 40); c.fill(); c.restore(); }); }

const s26 = [
  { id: '2.6a', start: T26a,
    build(S) {
      const sc = S.scene, R = { set: lab(S), a: cast('sciA') }; sc.add(R.a.root); R.set.bench.visible = false; S.stage.light([-0.35, 0.82, 0.48], [0, 1.2, 0], 4);
      R.ladder = props.ladder({ parent: sc, h: 1.75, pos: [-0.72, 0, 0.05], rot: [0, 0.75, 0], color: 0xffc62c });
      R.blocks = Array.from({ length: 13 }, (_, i) => { const g = group({ parent: sc }), m = toon(BLOCK_COL[i % 6]); mesh(geo.rbox(0.56, BLOCK_H - 0.01, 0.42, 0.04), m, { parent: g, pos: [0, BLOCK_H / 2, 0] });
        const dots = [[0, 0.2, 0.4, 0.8], [0, 0.5, 0.65, 0.8], [0, 0.15, 0.3, 0.45, 0.9], [0, 0.4, 0.8]][i % 4]; for (const x of dots) mesh(geo.circle(0.034), toon(0xffffff, { flat: 1 }), { parent: g, pos: [-0.18 + 0.42 * x, BLOCK_H / 2, 0.2115], cast: false }); g.m = m; return g; });
      R.gl = [0.6, 1.6, 2.6, 3.4].map((y) => glow(0x63f5e1, 2.4, 0, { parent: sc, pos: [0.25, y, 0.3] })); return R;
    },
    update(S, t, R) {
      const p = tw(t, 0.2, S.dur, 0, 1, ease.inOut), g = tw(t, L6.up - 0.1, L6.up + 0.5), up = 0.95 * p;
      S.stage.cam([0.5, 1.5 + 0.25 * up, 5.6 + 1.5 * p], [-0.05, 1.4 + up * 0.62, 0], 32);
      const land = (i) => (i < 5 ? -1 : i === 5 ? 0.62 : L6.keep + 0.05 + 0.15 * (i - 6)), lean = 0.05 * Math.sin(t * 5) * g;
      const a = R.a; a.reset(t).idle(t); a.p.x = -0.8; a.p.z = 0.16; a.p.y = 0.6; a.p.yaw = 0.75; a.mood([[0, 'determined'], [0.65, 'happy'], [L6.pile, 'wow'], [L6.up + 0.2, 'love']], t);
      const u = tw(t, 0.12, 0.58, 0, 1, ease.inOut), bx = [lerp(-0.42, 0.25, u), lerp(1.35, BLOCK_H * 5, u) + 0.16 * Math.sin(u * PI), lerp(0.4, 0, u)];
      if (t < 0.75) { a.p.handWorldL = [bx[0] - 0.12, bx[1] + 0.12, bx[2] - 0.05]; a.p.handWorldR = [bx[0] - 0.22, bx[1] + 0.12, bx[2] + 0.22]; a.p.lookX = 0.4; } else { a.gesture(t > L6.pile ? 'cheeks' : 'hips'); a.p.headPitch = -0.3 * tw(t, 0.8, 1.3); a.p.lookY = 0.8; a.p.lookX = 0.4; }
      a.apply();
      R.blocks.forEach((b, i) => { const t0 = land(i), y = BLOCK_H * i, v = clamp((t - t0 + 0.22) / 0.22); b.visible = i < 6 || t > t0 - 0.22; b.position.set(0.25 + 0.035 * (hash(i + 3) - 0.5) * 2 + lean * i * 0.05, y + (i > 5 ? 1.6 * (1 - v * v) : 0), 0); b.rotation.y = 0.16 * (hash(i) - 0.5) * 2; if (i === 5) b.position.set(bx[0], bx[1], bx[2]); if (i > 4) b.scale.set(1 + 0.12 * bump(t, t0, 0.2), 1 - 0.18 * bump(t, t0, 0.2), 1);
        const e = g * (0.17 + 0.07 * Math.sin(t * 6 - i * 0.6)); b.m.emissive.setRGB(0.2 * e, 1.0 * e, 0.9 * e); });
      R.gl.forEach((o, i) => { o.material.opacity = 0.17 * tw(t, L6.up - 0.1 + 0.08 * i, L6.up + 0.3 + 0.08 * i); });
      R.set.screen.draw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); tr.drawWave(c, 30, h * 0.2, w - 60, h * 0.6, { kind: 'speech', color: MINT, phase: t * 120 }); });
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: -1 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.6, 'pat'], ...[0, 1, 2, 3, 4, 5, 6].map((i) => [L6.keep + 0.05 + 0.15 * i, 'pat', { pitch: i * 2 }]), [L6.pile, 'riser', { dur: 1.1, gain: -8 }], [L6.up, 'magic']],
    doc: { visual: 'In the lab a scientist on a ladder adds one more pattern block to a tower; then more blocks rain down by themselves, the tower shoots up and starts to glow mint.', acting: 'Careful concentration, then her jaw drops and she grabs her cheeks, eyes climbing with the tower.', camera: 'Craning up and back as the tower grows.', env: 'Pale-blue lab, waveform on the big screen.', audio: 'Rising wooden taps, a riser, a magical shimmer.', transition: 'Hard cut on “until”.' } },
  { id: '2.6b', start: T26b,
    build(S) {
      const sc = S.scene, R = { set: rooms.office(S, { approve: false, sign: 'almost done', desks: 4 }), dave: cast('dave') }; sc.add(R.dave.root); R.set.monitor.g ? (R.set.monitor.g.parent.visible = false) : 0;
      const cg = R.cal = group({ parent: sc, pos: [20, 1.5, 0] }); mesh(geo.plane(9, 6), toon(0xaebbd4, { rim: 0 }), { parent: cg, pos: [0, 0, -0.05], cast: false });
      const page = (day, n, note) => (c, w, h) => { c.fillStyle = PAPER; c.fillRect(0, 0, w, h); c.fillStyle = '#e8453c'; c.fillRect(0, 0, w, h * 0.27); say2(c, day, w / 2, h * 0.145, 84, '#fff'); say2(c, n, w / 2, h * 0.53, 210); if (note) { c.save(); c.translate(w / 2, h * 0.84); c.rotate(-0.05); say2(c, note, 0, 0, 76, '#3d5afe'); c.restore(); } };
      mesh(geo.rbox(1.0, 1.2, 0.05, 0.03), toon(0x5d6f96), { parent: cg, pos: [0, 0, 0] }); print(cg, 0.92, 1.12, page('tuesday', '12', 'bins out'), [0, 0, 0.03]);
      R.flip = group({ parent: cg, pos: [0, 0.56, 0.034] }); print(R.flip, 0.92, 1.12, page('monday', '11', ''), [0, -0.56, 0]); for (const x of [-0.25, 0.25]) mesh(geo.torus(0.05, 0.014, 8, 18), toon(0x2a2d45), { parent: cg, pos: [x, 0.58, 0.03], rot: [0, PI / 2, 0] });
      const k = R.key = group({ parent: sc, pos: [-0.36, 0.665, 0.66] }); mesh(geo.rbox(0.66, 0.08, 0.44, 0.035), toon(0x2a2d45), { parent: k, pos: [0, 0.04, 0] });
      R.cap = group({ parent: k, pos: [0, 0.08, 0] }); mesh(geo.rbox(0.56, 0.17, 0.36, 0.05), toon(0x63f5e1), { parent: R.cap, pos: [0, 0.085, 0] }); print(R.cap, 0.5, 0.15, (c, w, h) => { c.fillStyle = MINT; c.fillRect(0, 0, w, h); say2(c, 'ship it', w / 2, h * 0.5, 122, '#141a33'); }, [0, 0.095, 0.1815]);
      R.gl = glow(0x63f5e1, 1.5, 0, { parent: k, pos: [0, 0.2, 0.25] }); return R;
    },
    update(S, t, R) {
      const m = R.dave, pr = bump(t, O6.ship - 0.08, 0.35);
      if (t < O6.cut) { const p = tw(t, 0, O6.cut, 0, 1, ease.out); S.stage.light([0.35, 0.7, 0.62], [20, 1.5, 0], 1.6); S.stage.cam([20.25 - 0.1 * p, 1.5, 3.3 - 0.25 * p], [20, 1.5, 0], 30); }
      else { const p = tw(t, O6.cut, S.dur, 0, 1, ease.out); S.stage.light([0.3, 0.8, 0.55], [0, 0.7, 0.3], 2.6); S.stage.cam([0.05, 1.6, 4.1 - 0.25 * p], [-0.08, 0.98, 0.3], 28); }
      const f = tw(t, O6.tue - 0.1, O6.tue + 0.3, 0, 1, ease.in); R.flip.rotation.x = -0.08 * Math.sin(clamp(t / 0.3) * PI) - 2.6 * f; R.flip.visible = f < 1; if (f > 0) R.flip.position.y = 0.56 + 0.9 * f; 
      m.reset(t).idle(t); rooms.sitAt(m, R.set.anchors.deskSeat); m.mood([[0, 'neutral'], [O6.cut + 0.25, 'pleased'], [O6.ship + 0.15, 'surprise'], [O6.ship + 0.6, 'grin']], t);
      const down = tw(t, O6.ship - 0.22, O6.ship - 0.04, 0, 1, ease.in), lift = tw(t, O6.ship + 0.35, O6.ship + 0.6); m.p.handWorldR = [-0.37, lerp(1.2, 0.99, down) - 0.03 * pr + 0.12 * lift, 0.6]; m.p.gripR = 'point'; m.p.elbowR = [-1, 0.2, 0]; m.p.lookY = kf(t, [[0, -0.5], [O6.ship + 0.4, -0.5], [O6.ship + 0.6, 0]]); m.p.headPitch += 0.12 * (1 - lift); m.p.lean = 0.06; m.p.lookX = -0.4 * (1 - lift); m.p.headYaw = -0.15 * (1 - lift); m.apply();
      R.cap.position.y = 0.08 - 0.03 * clamp(pr * 2); R.gl.material.opacity = 0.7 * bump(t, O6.ship, 0.9);
      if (t > O6.ship && t < O6.ship + 0.7) { const q = S.stage.project([-0.36, 0.86, 0.8]), u = (t - O6.ship) / 0.7; S.ov.add((c) => { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = MINT; c.lineWidth = 16 * (1 - u) + 2; for (const k of [0, 0.35]) { c.beginPath(); c.ellipse(q[0], q[1], (180 + 700 * ease.out(u)) * (1 - k * 0.4), (90 + 380 * ease.out(u)) * (1 - k * 0.4), 0, 0, 7); c.stroke(); } c.restore(); }); }
      if (t < O6.cut) tr.fact(S, t, { kind: 'made', corner: 'tr', t0: -1 });
    },
    sfx: [[0, 'tick', { n: 2 }], [O6.tue, 'paper'], [O6.tue + 0.35, 'pop', { gain: -8 }], [O6.cut, 'swish', { gain: -6 }], [O6.ship, 'button'], [O6.ship + 0.05, 'clunk', { gain: -8 }]],
    doc: { visual: 'A wall calendar flips from monday to “tuesday – bins out”. Cut to a small office: one finger presses a single big mint key marked “ship it”.', acting: 'A relaxed developer lowers one finger, is startled by the flash, then grins.', camera: 'Calendar close-up; then a medium close shot across the desk, slow push.', env: 'Plain wall; blue open-plan office with city windows.', audio: 'Clock ticks, paper flip, the signature button bloop.', transition: 'Cut on “Version one”.' } },
  { id: '2.6c', start: T26c,
    build(S) {
      const R = { set: cyc(S, 'mint') }; S.stage.light([0.3, 0.8, 0.5], [0, 1, 0], 2.5);
      R.ph = ['store', 'langs'].map((n, i) => { const g = group({ parent: S.scene, pos: [0, 1.05, i ? -0.1 : 0] }); mesh(geo.rbox(1.02, 1.86, 0.09, 0.1), toon(0x2a2438, { spec: 0.4 }), { parent: g }); const tx = canvasTex(540, 1000, () => {}, { dynamic: true }); mesh(geo.plane(0.94, 1.74), toon(0xffffff, { map: tx.tex, flat: 1, rim: 0 }), { parent: g, pos: [0, 0, 0.0465], cast: false }); g.tx = tx; return g; }); return R;
    },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), sl = tw(t, P6.langs, P6.langs + 0.45, 0, 1, ease.outBack), [a, b] = R.ph, press = bump(t, P6.tap - 0.05, 0.3), ins = t > P6.tap + 0.15 ? tw(t, P6.tap + 0.12, P6.tap + 0.6, 0, 1, ease.inOut) : null;
      S.stage.cam([0, 1.15, 4.85 - 0.2 * p], [0, 1.05, 0], 27);
      a.position.x = -0.72 * sl; a.position.y = 1.05 - 1.6 * (1 - tw(t, -0.12, 0.25, 0, 1, ease.outBack)); a.rotation.set(0, 0.16 * sl + 0.03 * Math.sin(t * 1.6), -0.03 * press); b.visible = sl > 0; b.position.x = lerp(-0.2, 0.68, sl); b.rotation.y = -0.16 * sl + 0.03 * Math.sin(t * 1.6 + 1); 
      a.tx.redraw((c, w, h) => tr.drawStore(c, w, h, { name: 'translate', version: '1.0', speaks: 'dog', price: '$4.99', pressed: press, installing: ins }));
      if (sl > 0) b.tx.redraw((c, w, h) => { tr.drawLangs(c, w, h, { items: ['dog', 'cat', 'everything else'], t }); const k = w / 400; c.save(); c.scale(k, k); for (const i of [1, 2]) { const y = 104 + 150 * i; c.fillStyle = '#1c2340'; c.beginPath(); c.roundRect(14, y, 372, 136, 34); c.fill(); c.globalAlpha = 0.65; if (i === 1) tr.drawSpecies(c, 'cat', 64, y + 68, 58, '#a9b2d6'); else tr.paw(c, 64, y + 68, 54, '#a9b2d6'); say2(c, i === 1 ? 'cat' : 'everything else', 106, y + 46, 32, '#dfe4fa', 'left'); say2(c, 'coming soon', 106, y + 92, 30, '#a9b2d6', 'left', 700); c.globalAlpha = 1; } c.restore(); });
      const q = S.stage.project([a.position.x + 0.08, 0.36, 0.06]); thumb(S, q[0], q[1], 1 - kf(t, [[P6.four - 0.2, 0], [P6.tap - 0.03, 1, ease.out], [P6.tap + 0.12, 1], [P6.tap + 0.45, 0, ease.in]]));
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [P6.langs, 'swish'], [P6.langs + 0.4, 'pop', { gain: -6 }], [P6.tap, 'tap'], [P6.tap + 0.05, 'cash'], [P6.tap + 0.6, 'ding']],
    doc: { visual: 'A giant phone: “translate 1.0 · speaks: dog · $4.99”. A second one slides out beside it with the language list: dog ✓, cat – coming soon, everything else – coming soon. A thumb taps “get” and the install bar fills.', acting: 'The phones bounce in; the thumb swoops, presses, retreats.', camera: 'Frontal product shot, small push.', env: 'Mint studio.', audio: 'Whoosh, swish, tap, cash register, ding.', transition: 'Whoosh into the montage.' } },
  { id: '2.6d', start: T26d,
    build(S) {
      const sc = S.scene, R = { v: [] };
      S.stage.look({ skyTop: 0xffd98a, skyBottom: 0xffc56a, lightCol: 0xfff6e6, shadeCol: 0xc0aee6, rimCol: 0xffffff, rim: 0.4, fogNear: 80, fogFar: 200 });
      [['aunt', {}, 0xffa6b8, 0xf2879c], ['kidA', {}, 0x8fd3f7, 0x6fc07a], ['grandpa', {}, 0xffd27a, 0xb9744a]].forEach(([n, o, wall, floor], i) => { const X = i * 30, g = group({ parent: sc, pos: [X, 0, 0] });
        mesh(geo.plane(16, 9), toon(wall, { rim: 0, flat: 0.6 }), { parent: g, pos: [0, 4, -2.2], cast: false }); mesh(geo.plane(16, 9), toon(floor, { rim: 0 }), { parent: g, rot: [-PI / 2, 0, 0], pos: [0, 0, 1.5], cast: false }); mesh(geo.rbox(16, 0.16, 0.06, 0.02), toon(0xffffff), { parent: g, pos: [0, 0.08, -2.15] });
        const h = cast(n, o); sc.add(h.root); R.v.push({ X, h, ph: props.phone({ parent: sc, color: [0xe8453c, 0xffc62c, 0x3d8ee8][i] }) }); });
      R.v[0].d = new Dog({ parent: sc, seed: 5, colors: { cream: 0xfff6ea, caramel: 0xd8c3ae, collar: 0xe86aa6 } }); R.v[1].d = new Dog({ parent: sc, seed: 8, colors: { cream: 0x8a6a55, caramel: 0x5b3f33, collar: 0x3d8ee8 } }); R.v[2].d = new Dog({ parent: sc, seed: 11, colors: { cream: 0xc7ccd6, caramel: 0x7d8799, collar: 0x5fd17a } });
      K.dogBed({ parent: sc, pos: [60.75, 0, 0.1], scale: 1.05 }); rooms.plant({ parent: sc, pos: [-1.9, 0, -1.6], kind: 'bush' }); N.tree({ parent: sc, pos: [27.6, 0, -1.6], s: 0.6 }); rooms.floorLamp({ parent: sc, pos: [58, 0, -1.5], on: 1 }); return R;
    },
    update(S, t, R) {
      const i = t < V6[1] ? 0 : t < V6[2] ? 1 : 2, u = t - V6[i], V = R.v[i], X = V.X, big = i === 1, end = [V6[1], V6[2], S.dur][i] - V6[i];
      const wh = 1.3 * (1 - ease.out(clamp(u / 0.18))) - (i < 2 ? 1.3 * ease.in(clamp((u - end + 0.1) / 0.1)) : 0);
      S.stage.light([0.35, 0.8, 0.5], [X, 0.6, 0], 3); S.stage.cam([X + wh * 1.6 + 0.1, big ? 1.0 : 1.35, (big ? 5.9 : 4.7) - 0.25 * u], [X + wh * 1.6, big ? 0.98 : 0.72, 0], 30);
      R.v.forEach((o, j) => { o.h.root.visible = o.d.root.visible = o.ph.root.visible = j === i; });
      const d = V.d, h = V.h; d.reset(t).idle(t); d.p.x = X + 0.72; d.p.z = 0.1; d.p.yaw = -0.7;
      if (i === 0) { d.p.scale = 0.5; d.p.sit = 1; d.express('happy'); d.p.headPitch = -0.25; d.p.squash += 0.03 * Math.sin(t * 30); }
      if (i === 1) { d.p.scale = 2.05; d.p.x = X + 0.95; d.p.z = -0.35; d.p.sit = 1; d.express('happy'); d.p.headPitch = 0.3; d.p.headYaw = -0.2; d.p.lookY = -0.6; d.p.lookX = -0.4; }
      if (i === 2) { d.p.x = 60.75; d.p.z = 0.13; d.p.y = 0.1; d.p.lie = 1; d.p.yaw = -0.35; d.express('sleepy'); d.p.blink = 1; d.p.squash += 0.03 * Math.sin(t * 3.4); d.p.tail = 0; }
      d.apply();
      h.reset(t).idle(t); h.p.x = X + (big ? -1.05 : -0.72); h.p.z = 0.25; h.p.yaw = 0.62; h.p.lean = i === 1 ? -0.1 : 0.1; const hd = d.headWorld(0, 0, 0); h.lookAt([hd.x, hd.y, hd.z]);
      h.mood([[0, 'happy'], [V6[1] - 0.2, 'wow'], [V6[2], 'hopeful'], [V6[2] + 0.75, 'awkward']], t); h.reach('R', [X + (big ? -0.7 : -0.15), big ? 0.34 : 0.42, 0.72]); h.p.gripR = 'fist'; h.apply();
      holdPhone(h, V.ph, 'R', -0.75, big ? 1.15 : 1.35, i === 1 ? -0.3 : 0.05); V.ph.redraw((c, w, hh) => tr.drawLive(c, w, hh, { state: 'listening', t }));
      tr.listen(S, t, { at: hd, r: [92, 210, 150][i], t0: V6[i] + 0.16, t1: V6[i] + end - 0.12 });
      if (i === 2) ui.iconBubble(S, t, { icon: 'zzz', at: d.headWorld(0.05, 0.2, 0), side: 'right', t0: V6[2] + 0.4, w: 130, h: 100, kind: 'thought' });
    },
    sfx: [...V6.map((v) => [v, 'whoosh', { gain: -5 }]), ...V6.map((v, i) => [v + 0.2, 'tr_listen', { pitch: i * 2, gain: -3 }]), [V6[0] + 0.5, 'squeak', { gain: -8 }], [V6[1] + 0.5, 'pant', { dur: 0.6, pitch: -5 }], [V6[2] + 0.4, 'snore', { gain: -4 }]],
    doc: { visual: 'Three quick vignettes: the aunt aims her phone at a tiny dog; a kid aims at an enormous dog; grandpa aims at a dog fast asleep. Mint listening rings lock on each time.', acting: 'Cooing, awed and politely hopeful; the tiny dog trembles, the giant looks down, the sleeper breathes.', camera: 'Three matching two-shots joined by whip-pans.', env: 'Pink room, blue-and-green yard, amber living room.', audio: 'Whooshes, three listening bloops, a snore.', transition: 'Hard cut back in time.' } },
  { id: '2.6e', start: T26e,
    build(S) {
      const sc = S.scene, R = { cave: cast('caveman'), lord: cast('boss', { hairStyle: 'curly', hair: 0xf4efe6, moustache: 'curl', top: 0x7d2348, under: 0xf6f1e6, legs: 0x3b2a55, acc: ['cape'], accColor: { cape: 0x2f3f8f } }) }; sc.add(R.cave.root, R.lord.root);
      R.sky = N.sky(S, { time: 'night', size: 4, focus: [0, 0.6, 0], look: { lightCol: 0xffc890, shadeCol: 0x54509a, skyCol: 0x6a78c8, rimCol: 0xffa860, rim: 0.7 } });
      mesh(geo.plane(26, 16), toon(0x6d5a5c, { rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], cast: false }); for (const [x, z, s] of [[-2.6, -1.8, 2.6], [2.9, -2.1, 3.2], [-3.6, -0.6, 1.8], [1.5, -2.9, 2]]) N.rock({ parent: sc, pos: [x, 0, z], s });
      R.fire = N.campfire({ parent: sc, pos: [0.02, 0, -0.75], scale: 1.35 }); R.warm = glow(0xff9a40, 5, 0.22, { parent: sc, pos: [0, 0.7, -0.9] });
      R.d1 = new Dog({ parent: sc, seed: 14, colors: { cream: 0x9a8a78, caramel: 0x6b5644, white: 0xc9bca8, collar: 0x9a8a78, tag: 0x9a8a78 } }); for (const [x, z, r] of [[0, 0, 0], [-0.06, 0.02, 0.5], [0.06, -0.02, -0.5]]) { const g = group({}); mesh(geo.cone(0.03, 0.15), toon(0x6b5644), { parent: g, pos: [x, 0.05, z], rot: [0, 0, r] }); R.d1.attach(g, 'head'); }
      const g = group({ parent: sc, pos: [40, 0, 0] }), wall = toon(0x6b2536, { rim: 0 }), gold = toon(0xe0a92e, { spec: 0.6, shin: 30 }), W2 = 1.42, H2 = 1.92, Y0 = 0.16;
      for (const [x, y, w, h] of [[-4 - W2, 1, 8, 9], [4 + W2, 1, 8, 9], [0, H2 + 2.5, 2 * W2, 5], [0, Y0 - 2.5, 2 * W2, 5]]) mesh(geo.plane(w, h), wall, { parent: g, pos: [x, y, 0.9], cast: false });
      for (const [r0, z, c] of [[0.09, 0.95, gold], [0.035, 1.02, toon(0xffd871, { spec: 0.6 })]]) { for (const y of [Y0, H2]) mesh(geo.rbox(2 * W2 + 2 * r0, r0 * 2, 0.14, 0.03), c, { parent: g, pos: [0, y, z] }); for (const s of [-1, 1]) mesh(geo.rbox(r0 * 2, H2 - Y0 + 2 * r0, 0.14, 0.03), c, { parent: g, pos: [s * W2, (H2 + Y0) / 2, z] }); }
      for (const x of [-W2, W2]) for (const y of [Y0, H2]) mesh(geo.sphere(0.15, 18, 12), gold, { parent: g, pos: [x, y, 1.0] });
      g.traverse((o) => { o.castShadow = false; });
      print(g, 7, 4.4, (c, w, h) => { const q = c.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.36); q.addColorStop(0, '#a98a52'); q.addColorStop(1, '#3f3a24'); c.fillStyle = q; c.fillRect(0, 0, w, h); }, [0, 1.6, -1.1]); mesh(geo.plane(8, 3), toon(0x4d3a26, { rim: 0 }), { parent: g, rot: [-PI / 2, 0, 0], pos: [0, 0, 0] });
      R.d2 = new Dog({ parent: sc, seed: 17, colors: { cream: 0xe9d9bd, caramel: 0x3b2a22, collar: 0xe0a92e } }); return R;
    },
    update(S, t, R) {
      const old = t < C6.cut, u = old ? t : t - C6.cut, dur = old ? C6.cut : S.dur - C6.cut, p = tw(u, 0, dur, 0, 1, ease.out), X = old ? 0 : 40, h = old ? R.cave : R.lord, d = old ? R.d1 : R.d2;
      R.cave.root.visible = R.d1.root.visible = old; R.lord.root.visible = R.d2.root.visible = !old; R.sky.update(t); R.fire.update(t); R.warm.material.opacity = 0.22 + 0.05 * Math.sin(t * 13);
      if (old) { S.stage.look({ skyTop: 0x0f1740, skyBottom: 0x2c3a7c, horizon: 0x5a5aa8, horizonAmt: 0.5, fogCol: 0x2c3a7c, fogNear: 60, fogFar: 200, lightCol: 0xffc890, shadeCol: 0x54509a, rimCol: 0xffa860, rim: 0.7 }); S.stage.light([0.15, 0.6, 0.7], [0, 0.5, 0], 3); S.stage.cam([0.3 - 0.15 * p, 1.15, 5.0 - 0.45 * p], [0, 0.82, 0], 30); }
      else { S.stage.look({ lightCol: 0xffffff, shadeCol: 0xd8c4cc, rimCol: 0xffe0a0, rim: 0.4, fogNear: 60, fogFar: 200 }); S.stage.light([-0.12, 0.3, 0.95], [40, 0.9, 0], 3); S.stage.cam([40, 1.08, 5.25 - 0.3 * p], [40, 1.03, 0], 30); }
      const b = tw(u, 0.25, 0.75, 0, 1, ease.inOut); h.reset(t).idle(t); h.p.x = X - 0.62; h.p.z = 0.1; h.p.y = 0; h.p.yaw = 0.85; h.p.lean = 0.42 * b; if (!old) h.p.scale = 0.92;
      h.mood([[0, 'happy'], [0.8, 'hopeful'], [C6.cut, 'smug'], [C6.cut + 0.6, 'hopeful']], t); h.p.handR = [-0.16, 0.0, 0.42]; h.p.handL = [0.16, 0.0, 0.42]; h.p.headRoll = -0.14 * b;
      const mouth = u > 0.7 ? 0.5 + 0.5 * Math.sin((u - 0.7) * 11) : 0; h.p.open = Math.max(h.p.open || 0, 0.45 * mouth); h.p.mwidth = lerp(h.p.mwidth ?? 1, 0.55, mouth); h.p.headPitch += 0.1 * b - 0.05 * mouth; h.apply();
      d.reset(t).idle(t); d.p.x = X + 0.68; d.p.z = 0.1; d.p.yaw = -0.85; d.p.sit = 1; d.express('happy'); d.p.headTilt += 0.35 * tw(u, 0.9, 1.15); d.p.ears = 0.6 * tw(u, 0.85, 1.05); d.p.headPitch -= 0.08; d.apply();
    },
    sfx: [[0, 'fire', { dur: C6.cut, gain: -2 }], [0, 'swish', { gain: -6 }], [1.0, 'whine', { gain: -12 }], [C6.cut, 'harp', { gain: -10 }], [C6.cut + 0.95, 'tail_thump', { gain: -4 }]],
    doc: { visual: 'A caveman by a fire bends toward a scruffy dog, mouth forming the question; then, in a gilt-framed portrait, a wigged nobleman does exactly the same to his hound.', acting: 'Identical bow, hopeful face and moving lips in both ages; both dogs tilt their heads.', camera: 'Medium two-shot, then a matching frontal shot of the painting, both pushing in.', env: 'Rocky camp under stars; burgundy gallery wall.', audio: 'Fire crackle, a questioning whine, a small harp run.', transition: 'Match cut on the same pose to Mango.' } },
  { id: '2.6f', start: T26f, build: crouchScene,
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.1, 1.05, 5.0 - 0.3 * p], [0.0, 1.0, 0.5], 30);
      const m = crouch(R, t), boy = at('2.6', 'boy') - T26f; m.mood([[0, 'happy'], [boy, 'hopeful']], t); if (t > 0.1 && t < boy + 0.35) m.talkAuto(t); m.p.headRoll = 0.12 * Math.sin(t * 6) * (1 - tw(t, boy, boy + 0.4)); endCrouch(S, t, R, m, 'listening');
      const d = goodBoy(R, t); d.mood([[0, 'happy'], [boy + 0.25, 'neutral']], t); d.p.headTilt += 0.42 * tw(t, boy + 0.3, boy + 0.55, 0, 1, ease.outBack); d.p.ears = 0.7 * tw(t, boy + 0.25, boy + 0.45); d.p.tail = 1; d.apply();
      ui.bubble(S, t, { text: 'who’s a good boy?', at: m.headWorld(0.12, 0.36, 0.1), t0: 0.02, size: 62, maxWidth: 760, tail: false });
      const q = S.stage.project(m.headWorld(0.12, 0.36, 0.1)), tk = clamp((t - 0.14) / 0.12);      // own tail: ui.bubble's downward tail leaves a hole where it overlaps the body
      if (tk > 0) S.ov.add((c) => { c.save(); c.globalAlpha = tk; const x = q[0], y = q[1] - 65; c.beginPath(); c.moveTo(x - 24, y - 7); c.lineTo(x + 6, y + 44); c.lineTo(x + 24, y - 7); c.fillStyle = '#fff'; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = 'rgba(20,16,40,0.62)'; c.stroke(); c.fill(); c.restore(); });
    },
    sfx: [[0, 'swish', { gain: -6 }], [0.02, 'bubble_pop'], [at('2.6', 'boy') - T26f + 0.32, 'squeak', { gain: -6 }]],
    doc: { visual: 'Living room: Mango crouches in front of Biscuit, phone in hand, and asks “who’s a good boy?”.', acting: 'Mango wobbles his head in full baby-talk; the dog’s ears go up and his head tilts.', camera: 'Low, level two-shot, slow push.', env: 'Sunny living room, sofa behind.', audio: 'Bubble pop, tiny squeak on the head tilt.', transition: 'Music drops out into 2.7.' } },
];

// ───────── 2.7 somebody answers ─────────
const PHPOS = [0.0, 0.3, 1.2];
function crouchScene(S) { const R = living(S); R.ph = props.phone({ parent: S.scene }); S.stage.light([0.3, 0.8, 0.55], [0, 0.5, 0.7], 2.6); return R; }
function crouch(R, t) { const m = R.mango; m.reset(t).idle(t); m.p.x = -0.68; m.p.z = 0.72; m.p.yaw = 0.62; m.sit(0.2); m.p.lean = 0.12; m.p.handL = [0.24, 0.02, 0.36]; m.lookAt([0.62, 0.75, 0.8]); return m; }
function goodBoy(R, t) { const d = R.dog; d.reset(t).idle(t); d.p.x = 0.62; d.p.z = 0.78; d.p.yaw = -0.72; d.p.sit = 1; d.p.lookX = -0.2; return d; }
/** the hand and the phone; drop: seconds since he let go */
function endCrouch(S, t, R, m, state, drop = -1, text) {
  m.p.handWorldR = [PHPOS[0] - 0.05, PHPOS[1] - 0.02 + 0.12 * tw(drop, 0.02, 0.3), PHPOS[2] - 0.03]; m.p.gripR = drop > 0 ? 'open' : 'fist'; m.apply();
  const u = clamp(drop / 0.3), r = R.ph.root; r.scale.setScalar(1.4); r.position.set(PHPOS[0] + 0.1 * u, lerp(PHPOS[1] + 0.13, 0.04, u * u) + 0.05 * bump(drop, 0.3, 0.18), PHPOS[2] + 0.14 * u); r.rotation.set(lerp(-0.12, -PI / 2, u * u), lerp(-0.42, -0.1, u), lerp(-0.08, 0.5, u));
  R.ph.redraw((c, w, h) => tr.drawLive(c, w, h, { state, t, text, level: 0.8 }));
}
const T27b = at('2.7', 'Me.') - 0.5, T27c = at('2.7', "We've") - 0.22;
const E7 = { some: at('2.7', 'somebody') - T27a, me: at('2.7', 'Me.') - T27b, its: at('2.7', "It's") - T27b, over: at('2.7', 'over') - T27c, this: at('2.7', 'this', 1, 'e') - T27c };
E7.jaw = E7.this + 0.05; E7.drop = E7.this + 0.42;

const s27 = [
  { id: '2.7a', start: T27a, build: crouchScene,
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([0.1 + 0.25 * p, 1.0 - 0.06 * p, 4.7 - 0.85 * p], [0.0 + 0.1 * p, 0.86 - 0.06 * p, 0.6], 29);
      const m = crouch(R, t); m.mood([[0, 'hopeful'], [0.9, 'surprise'], [E7.some, 'worried']], t); const hold = tw(t, 0.8, 1.3); m.p.squash += 0.05 * hold; m.p.eyeScale = 1.06; m.p.lean += 0.05 * hold; m.p.headRoll += 0.012 * Math.sin(t * 40) * tw(t, E7.some, S.dur); endCrouch(S, t, R, m, 'listening');
      const d = goodBoy(R, t); d.express('neutral'); d.p.headTilt += 0.42 * (1 - tw(t, E7.some + 0.2, E7.some + 0.55, 0, 1, ease.inOut)); d.p.ears = 0.7 - 0.4 * tw(t, E7.some, E7.some + 0.4); d.p.lookX = kf(t, [[0, -0.2], [1.2, -0.2], [1.35, -0.8], [2.0, -0.8], [2.15, -0.2]]); d.p.lookY = kf(t, [[1.2, 0], [1.35, -0.5], [2.0, -0.5], [2.15, 0]]); d.p.tail = 0; d.p.blink = bump(t, 2.5, 0.18); d.apply();
      const h = d.headWorld(0, 0, 0); tr.listen(S, t, { at: h, r: 185, t0: 0.15 }); tr.chip(S, t, { from: 'dog', at: h, dy: 250, t0: 0.4, state: 'listening', size: 46 });
    },
    sfx: [[0, 'music_stop', { dur: T27c - T27a + 1.6 }], [0.15, 'tr_listen'], [0.7, 'tr_think', { dur: S27(), gain: -4 }], [1.3, 'heartbeat', { n: 2, gain: -4 }]],
    doc: { visual: 'Slow push in on Biscuit as the mint listening ring locks on: chip “dog · listening…”, the waveform wobbling on the phone.', acting: 'The dog looks at the phone, straightens his head and blinks; Mango puffs up and holds his breath, trembling slightly.', camera: 'Long, slow push toward the dog.', env: 'Living room, suddenly very quiet.', audio: 'Music cuts out; soft decoding ticks and two heartbeats.', transition: 'Cut closer on the answer.' } },
  { id: '2.7b', start: T27b, build: crouchScene,
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.75, 0.95, 4.25 - 0.12 * p], [0.32, 0.95, 0.7], 27);
      const m = crouch(R, t); m.mood([[0, 'worried'], [E7.me + 0.12, 'surprise'], [E7.its + 0.1, 'shock']], t); m.p.blink = bump(t, E7.me + 0.4, 0.12); m.p.lean -= 0.12 * tw(t, E7.me + 0.05, E7.me + 0.2); m.p.bounce += 0.05 * bump(t, E7.me + 0.05, 0.25); endCrouch(S, t, R, m, t > E7.me - 0.1 ? 'result' : 'listening', -1, t > E7.its ? 'it’s me.' : 'me.');
      const d = goodBoy(R, t); d.express('neutral'); const a = bump(t, E7.me, 0.24), b = bump(t, E7.its, 0.2) + bump(t, E7.its + 0.24, 0.26); d.p.mouth = 0.6 * a + 0.5 * b; d.p.headPitch = -0.1 * a - 0.06 * b; d.p.ears = 0.25; d.p.tail = 1.6 * bump(t, E7.its + 0.45, 0.3); d.p.headPitch += 0.1 * bump(t, E7.its + 0.24, 0.35); d.apply();
      const h = d.headWorld(0, 0.3, 0); tr.say(S, t, { text: 'me.', from: 'dog', at: h, t0: E7.me - 0.4, t1: E7.its - 0.16, size: 72 }); tr.say(S, t, { text: 'it’s me.', from: 'dog', at: h, t0: E7.its - 0.12, decode: 0, size: 72, seed: 2 });
    },
    sfx: [[E7.me, 'tr_ding'], [E7.its - 0.08, 'tr_ding', { seed: 2, gain: -3 }], [E7.its + 0.45, 'tail_thump', { gain: 2 }]],
    doc: { visual: 'The first translated bubble of the story: “me.” A beat. “it’s me.”', acting: 'Biscuit is completely matter-of-fact, one small nod and a single tail thump; Mango rocks back, eyes growing.', camera: 'Closer two-shot favouring the dog, almost still.', env: 'Living room.', audio: 'Two warm translator chimes, one tail thump, no music.', transition: 'Cut in to the dog.' } },
  { id: '2.7c', start: T27c, end: END_T, build: crouchScene,
    update(S, t, R) {
      const k = tw(t, E7.this - 0.12, E7.this + 0.3, 0, 1, ease.inOut), p = tw(t, 0, S.dur);
      S.stage.cam([lerp(0.3, 0.12, k), lerp(0.9, 1.0, k), lerp(3.0, 4.75, k) - 0.1 * p], [lerp(0.8, 0.0, k), lerp(0.93, 0.78, k), 0.75], 28);
      const drop = t - E7.drop, m = crouch(R, t); m.express('shock'); const j = tw(t, E7.jaw, E7.jaw + 0.25, 0, 1, ease.outBack); m.p.open = Math.max(m.p.open, 1.0 * j); m.p.smile = (m.p.smile ?? 0) * (1 - j); m.p.squash += 0.05 * j; m.p.headYaw -= 0.35 * j; m.p.lookX += 0.3 * j; m.p.blink = Math.max(bump(t, E7.drop + 0.62, 0.14), bump(t, E7.drop + 0.84, 0.14)); endCrouch(S, t, R, m, 'result', drop, 'we’ve been over this.');
      const d = goodBoy(R, t); d.express('neutral'); const talk = t > 0.18 && t < E7.this ? Math.abs(Math.sin((t - 0.18) * 9.5)) : 0; d.p.mouth = 0.45 * talk; d.p.headPitch = -0.05 * talk + 0.04; d.p.ears = 0.15; const br = tw(t, E7.over - 0.1, E7.over + 0.1, 0, 1, ease.outBack); d.p.browY_L = 0.03 * br; d.p.lidU_R = 0.3 * br; d.p.headTilt += -0.13 * br; d.p.tail = 0; d.p.lookY = kf(t, [[E7.drop + 0.3, 0], [E7.drop + 0.42, -0.7], [E7.drop + 0.85, -0.7], [E7.drop + 0.97, 0]]); d.p.lookX = -0.25; d.p.blink = bump(t, E7.this + 0.05, 0.22); d.apply();
      tr.say(S, t, { text: 'we’ve been over this.', from: 'dog', at: d.headWorld(0, 0.3, 0), t0: 0.02, decode: 0.08, size: 66, maxWidth: 420, seed: 3 });
    },
    sfx: [[0.12, 'tr_ding', { seed: 3 }], [E7.jaw, 'squeak', { pitch: -6, gain: -4 }], [E7.drop, 'swish', { gain: -8 }], [E7.drop + 0.3, 'thud'], [E7.drop + 0.55, 'tail_thump', { gain: -2 }]],
    doc: { visual: 'Close-up on the dog: “we’ve been over this.” Then back to the two of them as Mango’s jaw drops and the phone slides out of his hand onto the rug.', acting: 'One patient eyebrow, a slow blink; Mango is frozen with his mouth open and blinks twice; the dog glances at the fallen phone and back.', camera: 'Close-up, then a smooth pull-back to a two-shot that holds.', env: 'Living room.', audio: 'Translator chime, phone thud, silence, one tail thump.', transition: 'Holds until the chapter card.' } },
];
function S27() { return Math.max(1, T27b - T27a - 0.8); }

export const shots = [...s24, ...s25, ...s26, ...s27];
export const END = END_T;
