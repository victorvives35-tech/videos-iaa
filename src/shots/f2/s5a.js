// SECTION 5 (first quarter) · beats 5.1 – 5.4 · the first contract · jobs and the union · how bees really decide · the invoice
import * as THREE from 'three';
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, glow, V3 } from '../../engine/core.js';
import { at, bs, section } from '../../engine/timeline2.js';
import { cast, extra } from '../../engine/cast.js';
import { Dog, Cat, Pigeon } from '../../engine/animals.js';
import { Bird, Bee, waggleRun, swarmCluster, swarmCloud, birdBranch, treeHollow, birdhouse } from '../../engine/birds.js';
import { Sheep, farm, woolBale, hayBale } from '../../engine/farm.js';
import { FONT } from '../../engine/overlay.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as city from '../../engine/city.js';
import * as K from '../../engine/petkit.js';
import * as P from '../../engine/props.js';
import * as N from '../../engine/nature.js';
import { grandHall } from '../../engine/stages.js';

const PI = Math.PI, START = section(5).sting.end, END_T = bs('5.5') - 0.3;
const INK = '#1d1420', PAPER = '#fff8ea', CORAL = '#ff6f61', SUN = '#ffc83d';

// ───────── local helpers ─────────
const txt = (c, s, x, y, size, color = INK, align = 'center', weight = 900) => { c.fillStyle = color; c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
/** a sheet of paper that lands on the picture: draw(c, w, h) in px, origin top-left */
function card(S, t, { x, y, w, h, t0, t1, rot = 0, scale = 1, bg = PAPER, draw }) {
  if (t < t0 || (t1 !== undefined && t > t1 + 0.18)) return;
  const k = pop(t, t0, 0.32) * (t1 === undefined ? 1 : 1 - tw(t, t1, t1 + 0.18, 0, 1)); if (k <= 0.01) return;
  S.ov.add((c) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k * scale, k * scale); c.translate(-w / 2, -h / 2);
    c.shadowColor = 'rgba(20,10,40,0.4)'; c.shadowBlur = 26; c.shadowOffsetY = 12; c.fillStyle = bg; c.beginPath(); c.roundRect(0, 0, w, h, 22); c.fill(); c.shadowColor = 'transparent';
    c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); draw(c, w, h); c.restore(); });
}
const DARK = { cream: 0x7a4b32, white: 0x9a6a4a, caramel: 0x4a2a1c, line: 0x3a2016, lineC: 0x2a150d, brow: 0x24120b, collar: 0x3d6fb5, tag: 0xffd166 };
const COLLIE = { cream: 0xffffff, white: 0xffffff, caramel: 0x2a2833, line: 0x9a9aa8, lineC: 0x15141c, brow: 0x15141c, collar: 0xe8453c };
const LAB = { cream: 0xfff0cf, white: 0xfffaf0, caramel: 0xf1d79c, line: 0xc9a868, lineC: 0xb08c4c, brow: 0x9a7436, collar: 0x3d7bfd };
const SHEP = { cream: 0xd9a066, white: 0xe8bb88, caramel: 0x40302c, line: 0x8a5a30, lineC: 0x241a18, brow: 0x241a18, collar: 0x2fbf71 };
const GREY = { cream: 0xb9c0cc, white: 0xe3e7ee, caramel: 0x737c8e, line: 0x7d8596, lineC: 0x4d5566, brow: 0x3a4050, collar: 0xff8a3a };
const contractTex = (label) => canvasTex(200, 260, (c, w, h) => { c.fillStyle = PAPER; c.fillRect(0, 0, w, h); txt(c, label, w / 2, 34, 30); c.fillStyle = '#b8aebd'; for (let y = 66; y < 200; y += 20) c.fillRect(20, y, 110 + 50 * hash(y), 7); c.fillStyle = INK; c.fillRect(20, 228, 90, 4); }).tex;
const sheet = (parent, tex, w = 0.3, h = 0.39) => { const g = group({ parent }); mesh(geo.box(w, h, 0.012), toon(0xfff8ea), { parent: g }); mesh(geo.plane(w * 0.96, h * 0.96), toon(0xffffff, { map: tex, flat: 0.8, rim: 0 }), { parent: g, pos: [0, 0, 0.008], cast: false }); return g; };

// ───────── 5.1 ─────────
const T51a = START, T51b = at('5.1', 'First') - 0.12, T51c = at('5.1', 'The very') - 0.12, T51d = at('5.1', "It's") - 0.12, T51e = at('5.1', 'The dog gets') - 0.12, T51f = at('5.1', 'keep') - 0.12;
const T52a = bs('5.2') - 0.12;
const C1 = { sign: at('5.1', 'signed') - T51c, paw: at('5.1', 'his') - T51c };
const E1 = { walks: at('5.1', 'walks') - T51e - 0.1, couch: at('5.1', 'good') - T51e - 0.1, cheese: at('5.1', 'cheese') - T51e - 0.15, what: at('5.1', 'rights') - T51e - 0.05 };
E1.sign = E1.what + 0.78;
const F1 = { live: at('5.1', 'living') - T51f };

/** the negotiation room: Gary at the left end of the table, his dog on a stack of books at the right end */
const TW = 2.3, GX = -1.32, DX = 1.36, BOOKS = 0.5;
function dealRoom(S, o = {}) {
  const rm = rooms.room(S, { w: 11, wallZ: -2.4, wall: 0x3f8f97, wall2: 0x347a84, floor: 'carpet', baseboard: 0x2a5f68, look: { lightCol: 0xfff6ea, shadeCol: 0xa9b0e0, rimCol: 0xd8fbff }, light: { focus: [0, 0.7, 0], size: 4 } });
  rm.addToWall(rooms.windowWall({ view: 'city', w: 1.3, h: 1.4, curtains: false, frame: 0x9fb0b8 }), -2.6, 1.75);
  rm.addToWall(rooms.windowWall({ view: 'city', w: 1.3, h: 1.4, curtains: false, frame: 0x9fb0b8 }), 2.6, 1.75);
  rooms.plant({ parent: S.scene, pos: [-3.4, 0, -1.8], kind: 'tall' }); rooms.waterCooler({ parent: S.scene, pos: [3.6, 0, -2.0] });
  rooms.diningTable({ parent: S.scene, w: TW, d: 1.0, color: 0xe7c9a0, legColor: 0x2a5f68 });
  rooms.chair({ parent: S.scene, pos: [GX - 0.12, 0, 0], rot: [0, PI / 2, 0], color: 0xef8a62, legColor: 0x33333f });
  [[0x3d7bfd, 0.62, 0], [0xe8453c, 0.56, 0.12], [0xffc83d, 0.6, -0.08], [0x2fbf71, 0.54, 0.1], [0x9b5de5, 0.58, -0.05]].forEach(([col, w, r], i) => { const g = group({ parent: S.scene, pos: [DX, 0.05 + i * 0.1, 0], rot: [0, r, 0] }); mesh(geo.rbox(w, 0.095, 0.5, 0.02), toon(col), { parent: g }); mesh(geo.box(w - 0.04, 0.06, 0.48), toon(0xfff4dc), { parent: g, pos: [0, 0, 0.02] }); });
  const R = { gary: cast('gary'), dog: new Dog({ parent: S.scene, glasses: 'reading', colors: DARK }) }; S.scene.add(R.gary.root);
  const gl = R.glass = group({ parent: S.scene, pos: [-0.72, 0.68, 0.3] });
  mesh(geo.cyl(0.055, 0.045, 0.16, 16), toon(0xd8f4ff, { transparent: true, opacity: 0.45, spec: 0.8 }), { parent: gl, pos: [0, 0.08, 0], cast: false }); mesh(geo.cyl(0.048, 0.043, 0.1, 16), toon(0x7fd0ff, { transparent: true, opacity: 0.8 }), { parent: gl, pos: [0, 0.058, 0], cast: false });
  if (o.flags) for (const s of [-1, 1]) {
    const g = group({ parent: S.scene, pos: [s * 0.5, 0.68, -0.25] }); mesh(geo.cyl(0.07, 0.08, 0.03, 16), toon(0xffc83d), { parent: g }); mesh(geo.cyl(0.012, 0.012, 0.62, 8), toon(0xffc83d), { parent: g, pos: [0, 0.31, 0] });
    const tex = canvasTex(192, 128, (c, w, h) => { c.fillStyle = s < 0 ? '#3d7bfd' : '#e8453c'; c.fillRect(0, 0, w, h);
      if (s > 0) tr.paw(c, w / 2, h / 2, 96, '#fff', 0); else { c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = 15; c.beginPath(); c.roundRect(w / 2 - 28, 58, 56, 48, 16); c.fill(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(w / 2 - 21 + i * 14, 66); c.lineTo(w / 2 - 24 + i * 16, 26 + (i === 0 || i === 3 ? 9 : 0)); c.stroke(); } c.beginPath(); c.moveTo(w / 2 + 24, 84); c.lineTo(w / 2 + 44, 62); c.stroke(); } });
    mesh(geo.plane(0.36, 0.24), toon(0xffffff, { map: tex.tex, flat: 0.6, rim: 0, side: THREE.DoubleSide }), { parent: g, pos: [s * 0.19, 0.49, 0.01] }); }
  return R;
}
function sitGary(h, t, z = 0) { h.reset(t).idle(t); rooms.sitAt(h, { pos: [GX, 0.42, z], yaw: 0.7 }); }
function sitDog(d, t) { d.reset(t).idle(t, 0.35); d.p.x = DX; d.p.y = BOOKS; d.p.z = 0; d.p.yaw = -0.8; d.p.sit = 1; d.p.tail = 0; d.p.ears = -0.1; d.express('neutral'); d.p.pawFL = [0, 0.2, 0.17]; d.p.pawFR = [0, 0.2, 0.17]; }

const clauseArt = [
  (c, w, h) => { [[-1, '#e8453c'], [1, '#3d7bfd']].forEach(([s, col]) => { const x = w / 2 + s * 105; c.strokeStyle = col; c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); c.ellipse(x, 92, 38, 48, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x, 140); c.bezierCurveTo(x + 70, 175, x - 70, 200, x + 8, 245); c.stroke(); c.fillStyle = '#ffc83d'; c.beginPath(); c.arc(x + 8, 250, 15, 0, 7); c.fill(); }); txt(c, '2 walks / day', w / 2, h - 52, 58); },
  (c, w, h) => { const y = 120; const gr = c.createRadialGradient(150, y + 40, 10, 150, y + 40, 150); gr.addColorStop(0, 'rgba(255,200,61,0.95)'); gr.addColorStop(1, 'rgba(255,200,61,0)'); c.fillStyle = gr; c.fillRect(8, 8, 320, 280);
    c.fillStyle = '#5e8f6c'; c.beginPath(); c.roundRect(70, y - 40, w - 140, 110, 30); c.fill(); c.fillStyle = '#79ad87'; c.beginPath(); c.roundRect(98, y + 40, w / 2 - 102, 60, 16); c.fill(); c.beginPath(); c.roundRect(w / 2 + 4, y + 40, w / 2 - 102, 60, 16); c.fill();
    c.fillStyle = '#4b7658'; for (const x of [46, w - 98]) { c.beginPath(); c.roundRect(x, y, 52, 126, 22); c.fill(); } c.fillRect(80, y + 96, w - 160, 32);
    c.strokeStyle = '#4a4a58'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, x = w - 175 + 26 * Math.sin(u * 22), yy = y + 44 - 88 * u; i ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke();
    ui.drawIcon(c, 'star', 172, y + 14, 74, '#ffc83d'); txt(c, 'the good end', w / 2, h - 52, 58); },
  (c, w, h) => { c.fillStyle = '#ffd34d'; c.beginPath(); c.moveTo(110, 220); c.lineTo(w - 120, 220); c.lineTo(w - 120, 130); c.closePath(); c.fill(); c.fillStyle = '#ffe58a'; c.beginPath(); c.moveTo(110, 220); c.lineTo(w - 120, 130); c.lineTo(w - 190, 86); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(110, 220); c.lineTo(w - 190, 86); c.lineTo(w - 120, 130); c.lineTo(w - 120, 220); c.closePath(); c.stroke();
    c.fillStyle = '#e0a820'; [[250, 196, 13], [320, 175, 17], [205, 205, 8]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
    c.fillStyle = '#c4303a'; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, r = i % 2 ? 46 : 54; c.lineTo(w - 118 + r * Math.cos(a), 210 + r * Math.sin(a)); } c.fill(); tr.paw(c, w - 118, 210, 52, '#ffd9d4', 0); txt(c, 'cheese rights, §4', w / 2, h - 48, 52); },
];
function drawPage(c, w, h, i) {
  c.fillStyle = PAPER; c.fillRect(0, 0, w, h); txt(c, ['agreement', 'more terms', 'even more', 'cheese'][i], 40, 62, 46, INK, 'left'); txt(c, `${i + 1}/4`, w - 40, 62, 70, '#e8453c', 'right');
  c.fillStyle = INK; c.fillRect(36, 104, w - 72, 5);
  for (let r = 0; r < 30; r++) { const y = 128 + r * 18; if (r % 7 === 6) continue; c.fillStyle = '#8d8494'; c.fillRect(r % 7 ? 66 : 40, y, (w - 150) * (0.72 + 0.28 * hash(r + i * 40)), 7); }
  for (let r = 0; r < 4; r++) tr.paw(c, w - 58, 210 + r * 126, 46, '#7a4b32', 0.2 * (hash(r + i) - 0.5));
  tr.paw(c, w - 90, h - 56, 76, '#7a4b32', 0.2); txt(c, 'initials:', w - 150, h - 54, 28, '#7a6f66', 'right', 700);
}

const s51 = [
  { id: '5.1a', start: T51a,
    build(S) {
      const R = { set: city.townSquare(S, { banner: 'town square', confetti: false }) };
      const wall = group({ parent: S.scene, pos: [2.0, 0, -0.7] }); mesh(geo.rbox(1.9, 0.72, 0.4, 0.05), toon(0xd98f6a), { parent: wall, pos: [0, 0.36, 0] }); mesh(geo.rbox(2.02, 0.1, 0.5, 0.04), toon(0xf0d9c0), { parent: wall, pos: [0, 0.76, 0] });
      R.dog = new Dog({ parent: S.scene, colors: GREY }); R.goose = new Bird({ kind: 'goose', parent: S.scene }); R.cat = new Cat({ parent: S.scene, colors: { fur: 0xf0a050, dark: 0xb8662a } });
      R.hens = [0, 1].map((i) => new Bird({ kind: 'hen', lod: 1, seed: i + 3, parent: S.scene, colors: i ? Bird.RUSSET : undefined })); R.pig = [0, 1].map((i) => new Pigeon({ parent: S.scene, seed: i + 2 }));
      R.ppl = [cast('aunt'), extra(12, { lod: 1 }), extra(27, { lod: 1 })]; R.ppl.forEach((p) => S.scene.add(p.root)); S.stage.light([0.45, 0.8, 0.55], [0, 0.6, 0], 5); return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([-0.5 + 0.5 * push, 1.75, 7.3 - 0.7 * push], [0.1, 1.05, -0.6], 32); R.set.update(t);
      const d = R.dog, dx = kf(t, [[0, -3.0], [1.0, -1.75, ease.out]]), aunt = R.ppl[0];
      d.reset(t).idle(t).express('happy'); d.p.x = dx; d.p.z = 0.35; d.p.yaw = t < 0.9 ? 1.3 : lerp(1.3, 0.75, tw(t, 0.9, 1.15)); if (t < 1) d.walk((dx + 3) / Dog.STRIDE * 0.7, 1); d.p.mouth = 0.6 * bump(t, 0.75, 0.6); d.apply();
      aunt.reset(t).idle(t); aunt.p.x = -0.75; aunt.p.z = -0.25; aunt.p.yaw = -0.55; aunt.mood([[0, 'neutral'], [0.9, 'surprise'], [1.4, 'happy']], t); aunt.pose([[0, 'rest'], [1.2, 'wave']], t); aunt.lookAt(d.headWorld(0, 0, 0).toArray()); aunt.apply();
      R.ppl.slice(1).forEach((p, i) => { p.reset(t).idle(t); p.walkBetween(t, -1, 6, i ? [4.6, -3.4] : [-4.6, -2.9], i ? [-1.5, -3.6] : [2.5, -2.7], { cycles: 7 }); p.mood([[0, 'happy']], t); p.apply(); });
      const g = R.goose; g.reset(t).idle(t); const gx = 1.45 - 0.45 * Math.min(t, 1.35); g.p.x = gx; g.p.z = 1.05; g.p.yaw = t < 1.35 ? -1.1 : -0.35; if (t < 1.35) g.walk(t * 1.1); g.express(t > 1.3 ? 'judging' : 'neutral'); g.p.beak = 0.7 * bump(t, 1.75, 0.5); g.apply();
      R.hens.forEach((h, i) => { h.reset(t).idle(t); h.p.x = -0.2 - i * 0.55 + 0.1 * t; h.p.z = 1.65 - i * 0.25; h.p.yaw = 1.2; h.p.peck = clamp(Math.sin(t * 3 + i * 2.4) * 2 - 0.9); h.walk(t * 0.5 + i); h.apply(); });
      const c = R.cat; c.reset(t).idle(t); c.p.x = 2.05; c.p.y = 0.81; c.p.z = -0.7; c.p.yaw = -0.25; c.express(t > 2.1 ? 'judging' : 'neutral'); c.p.headYaw = -0.5 * tw(t, 2.0, 2.2) + 0.45 * tw(t, 3.1, 3.4); c.apply();
      const away = tw(t, 2.95, 3.5, 0, 1, ease.in);
      R.pig.forEach((p, i) => { p.reset(t).idle(t); p.p.x = i ? 1.32 - 1.6 * away : 2.7; p.p.y = i ? 0.81 + 1.3 * away : 0.81; p.p.z = -0.66; p.p.yaw = i ? 0.9 - 2 * tw(t, 2.9, 3.0) : -0.6; if (i && away > 0) p.flap(t * 6); p.apply(); });
      tr.say(S, t, { text: 'morning.', from: 'dog', at: d.headWorld(0, 0.32, 0), t0: 0.35, t1: 2.0, size: 46 });
      tr.say(S, t, { text: 'excuse me.', from: 'goose', at: g.headWorld(0, 0.35, 0), t0: 1.35, t1: 3.0, size: 46 });
      tr.say(S, t, { text: "that's my spot.", from: 'cat', at: c.headWorld(0, 0.3, 0), t0: 2.05, size: 46, dy: 10 });
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.2 });
    },
    sfx: [[0, 'birds', { dur: 3.8, gain: -8 }], [0, 'crowd_cheer', { gain: -20 }], [0.2, 'pop', { gain: -6 }], [0.75, 'tr_ding', { gain: -4, pan: -0.4 }], [1.75, 'tr_ding', { gain: -5 }], [2.45, 'tr_ding', { gain: -4, pan: 0.4 }], [2.95, 'flap', { pan: 0.3 }]],
    doc: { visual: 'A lively town square where people and animals simply share the pavement. Small translated bubbles pop up: a dog says “morning.”, a goose “excuse me.”, a cat on a wall “that’s my spot.” Pill: “made up (for now)”.', acting: 'The dog trots in and greets a lady, who is startled and then waves back; the goose waddles through the hens; the cat glares until a pigeon leaves her wall.', camera: 'Wide, slow push-in with a slight drift to the right.', env: 'Toy-town square with fountain, bunting and blossom trees.', audio: 'Birdsong, three translator dings, a flutter of wings.', transition: 'Out of the chapter wipe; hard cut on “First”.' } },
  { id: '5.1b', start: T51b, build: (S) => dealRoom(S),
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0, 1.6, 6.0 - 0.45 * push], [0, 1.12, 0], 30);
      const h = R.gary; sitGary(h, t); h.mood([[0, 'worried'], [1.2, 'awkward']], t); h.p.sweat = 0.9; h.p.blink = bump(t, 0.75, 0.16); h.lookAt([DX, 1.25, 0], 0.3); h.p.lookX = 0.7; h.p.lookX += 0.5 * bump(t, 1.4, 0.5);
      h.reach('R', [-0.72, 0.78, 0.3]); h.p.headRoll += 0.02 * Math.sin(t * 40) * clamp(t - 0.3); h.apply(); R.glass.position.x = -0.72 + 0.006 * Math.sin(t * 42); R.glass.rotation.z = 0.05 * Math.sin(t * 42);
      const d = R.dog; sitDog(d, t); d.p.lookX = 0; d.p.headPitch = 0.08 + 0.1 * bump(t, 1.0, 0.7); d.p.blink = bump(t, 1.05, 0.5); d.apply();
      S.ov.label({ text: 'the negotiation', x: 960, y: 215, size: 100, t, t0: at('5.1', 'negotiate') - T51b - 0.15 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'hum', { dur: 2.2, gain: -14 }], [0.3, 'clink', { gain: -8, pan: -0.3 }], [at('5.1', 'negotiate') - T51b - 0.15, 'pop'], [1.2, 'gulp', { pan: -0.3 }]],
    doc: { visual: 'A meeting room. At one end of the table sits Gary, sweating over a glass of water; at the other end his chocolate-brown dog, in reading glasses, on a stack of books, paws on the table. Label: “the negotiation”.', acting: 'Gary trembles so much that the glass rattles; the dog does not move, then blinks once, slowly.', camera: 'Symmetrical wide two-shot, slow push-in.', env: 'A teal meeting room with city windows and a water cooler.', audio: 'Air-conditioning hum, rattling glass, a gulp.', transition: 'Cut closer on “The very first deal”.' } },
  { id: '5.1c', start: T51c,
    build(S) {
      const R = dealRoom(S, { flags: true }); R.glass.visible = false;
      const g = group({ parent: S.scene, pos: [0, 1.0, 0.1], rot: [-0.42, 0, 0] }); mesh(geo.rbox(0.74, 0.9, 0.04, 0.02), toon(0x7a4b2e), { parent: g, pos: [0, 0, -0.03] }); mesh(geo.rbox(0.74, 0.05, 0.09, 0.02), toon(0x5f3820), { parent: g, pos: [0, -0.43, 0.01] });
      R.tex = canvasTex(560, 700, () => {}, { dynamic: true }); mesh(geo.plane(0.66, 0.825), toon(0xffffff, { map: R.tex.tex, flat: 0.9, rim: 0 }), { parent: g, pos: [0, 0, 0.002], cast: false });
      R.page = g; R.pen = group({ parent: S.scene }); mesh(geo.cyl(0.016, 0.016, 0.24, 10), toon(0x24304f), { parent: R.pen, pos: [0, 0.14, 0] }); mesh(geo.cone(0.016, 0.05), toon(0xffc83d), { parent: R.pen, pos: [0, 0, 0], rot: [PI, 0, 0] });
      R.lights = [[-2.2, 1.9, 1.2], [2.3, 1.8, 1.0], [0.6, 2.4, -1.5]].map((p) => glow(0xffffff, 1.8, 0, { parent: S.scene, pos: p })); return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, C1.sign, 0, 1, ease.inOut), p2 = tw(t, C1.sign, S.dur, 0, 1); S.stage.cam([0, 1.75 + 0.1 * push, 5.3 - 1.15 * push - 0.2 * p2], [0, 1.2 - 0.06 * push, 0], 28);
      const w = tw(t, C1.sign, C1.paw - 0.25), slam = tw(t, C1.paw - 0.22, C1.paw, 0, 1, ease.in), rel = tw(t, C1.paw + 0.22, C1.paw + 0.5);
      R.tex.redraw((c, W, H) => tr.drawDeal(c, W, H, { signed: w, paw: slam, clauses: ['2 walks a day.', 'the good end.', 'cheese rights.'] }));
      const h = R.gary, writing = tw(t, C1.sign - 0.3, C1.sign) * (1 - tw(t, C1.paw - 0.2, C1.paw));
      sitGary(h, t); h.mood([[0, 'awkward'], [0.9, 'worried'], [C1.sign - 0.1, 'determined'], [C1.paw - 0.15, 'worried'], [C1.paw + 0.15, 'relieved']], t); h.p.x += 0.22; h.p.sweat = 0.6;
      const tip = V3(-0.27 + 0.2 * w + 0.012 * Math.sin(t * 34), -0.27 + 0.03 * Math.sin(t * 27), 0.03); R.page.updateMatrixWorld(true); R.page.localToWorld(tip);
      if (t < C1.sign - 0.3) h.lookAt([1.6, 1.4, 5]); else { h.lookAt([-0.1, 0.8, 0.3], 0.25); h.p.lookX = 0.6; h.p.lookY = -0.6; }
      const rest = [-0.62, 0.82, 0.36]; h.reach('L', [lerp(rest[0], tip.x - 0.05, writing), lerp(rest[1], tip.y + 0.1, writing), lerp(rest[2], tip.z + 0.05, writing)]); h.apply();
      const hw = h.handWorld('L'); R.pen.position.set(lerp(hw.x + 0.02, tip.x, writing), lerp(hw.y - 0.05, tip.y + 0.02, writing), lerp(hw.z + 0.08, tip.z, writing)); R.pen.rotation.set(0.25, 0, 0.5);
      const d = R.dog; sitDog(d, t); d.p.x -= 0.12; d.p.yaw = -0.62; const lift = tw(t, C1.paw - 0.55, C1.paw - 0.24, 0, 1, ease.out) * (1 - slam), on = slam * (1 - rel);
      d.p.pawFR = [0, 0.2 + 0.34 * lift + 0.1 * on, 0.17 + 0.18 * lift + 0.3 * on]; d.p.headPitch = 0.05 + 0.22 * tw(t, C1.sign, C1.sign + 0.3); d.p.headYaw = -0.25 * tw(t, C1.sign, C1.sign + 0.3); d.p.squash = 1 - 0.06 * bump(t, C1.paw, 0.25); d.apply();
      R.lights.forEach((l, i) => { l.material.opacity = [0.35, 1.0, 1.7].reduce((a, q, j) => a + (j === i ? bump(t, q, 0.2) : 0), 0) + bump(t, C1.paw + 0.15 + 0.12 * i, 0.18); });
      for (const q of [0.4, 1.05, 1.75, C1.paw + 0.2]) if (t > q && t < q + 0.16) ui.tint(S, '#ffffff', 0.5 * (1 - (t - q) / 0.16));
    },
    sfx: [[0.38, 'shutter', { pan: -0.4 }], [1.03, 'shutter', { pan: 0.4 }], [1.73, 'shutter'], [C1.sign, 'scribble'], [C1.sign + 0.45, 'scribble', { gain: -2 }], [C1.sign + 0.95, 'scribble', { gain: -2 }], [C1.paw, 'stamp'], [C1.paw + 0.2, 'shutter', { pan: 0.3 }]],
    doc: { visual: 'The signing ceremony: two desk flags, one with a hand, one with a paw, and an agreement on a stand between Gary and the dog. Gary signs; the dog presses an inked paw onto the page. Camera flashes go off.', acting: 'Gary poses awkwardly for the press, then signs with great concentration; the dog follows the pen over his glasses and stamps with authority.', camera: 'Push-in from the two-shot to the document.', env: 'The meeting room, flags on the table.', audio: 'Camera shutters, a scratching pen, one heavy paw stamp.', transition: 'Cut to the pages.' } },
  { id: '5.1d', start: T51d,
    build(S) {
      S.stage.look({ skyTop: 0x3f8f97, skyBottom: 0x2a5f68 }); S.stage.light([-0.4, 0.75, 0.6], [0, 0, 0], 2);
      mesh(geo.plane(8, 8), toon(0xe7c9a0, { rim: 0 }), { parent: S.scene, pos: [0, 0, -0.06], cast: false }); for (let i = -4; i < 5; i++) mesh(geo.box(0.012, 8, 0.004), toon(0xd3b084, { rim: 0 }), { parent: S.scene, pos: [i * 0.55 + 0.1, 0, -0.058], cast: false });
      const back = toon(0xfbf1dc, { side: THREE.BackSide, flat: 0.9, rim: 0 });
      return { pg: [0, 1, 2, 3].map((i) => { const g = group({ parent: S.scene, pos: [-0.38, 0, 0.012 * (3 - i)] }); mesh(geo.plane(0.82, 1.02), toon(0xffffff, { map: canvasTex(640, 800, (c, w, h) => drawPage(c, w, h, i)).tex, flat: 0.85, rim: 0 }), { parent: g, pos: [0.41, 0, 0] }); mesh(geo.plane(0.82, 1.02), back, { parent: g, pos: [0.41, 0, -0.001] }); return g; }) };
    },
    update(S, t, R) {
      const push = t / S.dur; S.stage.cam([0.02, -0.25, 2.35 - 0.12 * push], [0.0, 0.0, 0], 28, 0.03 - 0.02 * push);
      R.pg.forEach((g, i) => { const u = i < 3 ? tw(t, 0.3 + i * 0.36, 0.62 + i * 0.36, 0, 1, ease.inOut) : 0; g.rotation.y = -PI * 0.985 * u; g.position.z = lerp(0.012 * (3 - i), 0.012 * i + 0.005, u); g.rotation.z = 0.015 * (i - 1.5); });
    },
    sfx: [[0, 'rustle', { gain: -4 }], [0.32, 'paper'], [0.68, 'paper', { pitch: 1 }], [1.04, 'paper', { pitch: 2 }]],
    doc: { visual: 'Insert of the contract. The pages flip past – 1/4, 2/4, 3/4, 4/4 – dense with tiny clauses and paw-print initials in the margin.', acting: 'The pages turn themselves, faster than anyone could read.', camera: 'Close overhead insert, slight push and roll.', env: 'The wooden table top.', audio: 'Three crisp page turns.', transition: 'Cut back to the table on “The dog gets”.' } },
  { id: '5.1e', start: T51e, build: (S) => { const R = dealRoom(S); R.glass.visible = false; return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([0, 1.45, 5.15 - 0.35 * push], [0, 1.28, 0], 30);
      const h = R.gary; sitGary(h, t); h.mood([[0, 'neutral'], [E1.walks, 'pleased'], [E1.couch, 'surprise'], [E1.couch + 0.8, 'sad'], [E1.cheese, 'confused'], [E1.sign + 0.15, 'scared']], t);
      if (t < E1.what) { h.p.headYaw += 0.1; h.p.lookY = 0.5; h.p.lookX = 0.5; } else { h.lookAt([DX, 1.3, 0], 0.3); h.p.lookX = 0.8; } if (t > E1.walks) h.nod(t, E1.walks + 0.1, 2); if (t > E1.what) { h.gesture('shrug', bump(t, E1.what, 0.9)); h.talkAuto(t, t < E1.what + 0.7 ? 1 : 0); } h.apply();
      const d = R.dog; sitDog(d, t); d.p.headPitch = 0.05 + 0.16 * (bump(t, E1.walks, 0.4) + bump(t, E1.couch, 0.4) + bump(t, E1.cheese, 0.4)); d.p.tail = 0.4 * tw(t, E1.cheese, E1.cheese + 0.2) * (1 - tw(t, E1.what + 0.3, E1.what + 0.5)); d.p.mouth = 0.5 * bump(t, E1.sign + 0.1, 0.3); d.p.headDrop = 0.12 * tw(t, E1.sign, E1.sign + 0.2); d.apply();
      const ts = [E1.walks, E1.couch, E1.cheese];
      ts.forEach((q, i) => { const dn = i < 2 ? tw(t, ts[i + 1] - 0.2, ts[i + 1] + 0.12, 0, 1, ease.inOut) : 0; card(S, t, { x: lerp(960, 960 + (i - 0.5) * 270, dn), y: lerp(310, 905, dn), w: 560, h: 400, rot: lerp([-0.03, 0.03, -0.02][i], [-0.06, 0.05][i] ?? 0, dn), scale: lerp(1, 0.44, dn), t0: q, draw: clauseArt[i] }); });
      ui.bubble(S, t, { text: 'what are cheese rights?', at: h.headWorld(0, 0.42, 0), t0: E1.what, size: 46, maxWidth: 360 });
      tr.say(S, t, { text: 'sign it.', from: 'dog', at: d.headWorld(0, 0.32, 0), t0: E1.sign, decode: 0.05, size: 54 });
    },
    sfx: [[E1.walks, 'stamp', { gain: -4 }], [E1.couch, 'stamp', { gain: -4, pitch: 1 }], [E1.couch + 0.25, 'boing', { gain: -5 }], [E1.cheese, 'stamp', { gain: -2, pitch: 2 }], [E1.cheese + 0.1, 'sparkle', { gain: -8 }], [E1.what, 'bubble_pop', { pan: -0.4 }], [E1.sign + 0.08, 'tr_ding', { pan: 0.4 }]],
    doc: { visual: 'Three clauses land above the table on their words: two leashes (“2 walks / day”), a sofa with one glowing end and one broken spring (“the good end”), a cheese wedge with a wax seal (“cheese rights, §4”). Gary: “what are cheese rights?” The dog: “sign it.”', acting: 'Gary nods along, then realises which end is his, then leans in, lost; the dog inclines his head at each clause and closes the subject.', camera: 'Two-shot, slow push-in.', env: 'The meeting room; earlier clauses pile up on the table.', audio: 'Three rubber stamps, a spring boing, a translator ding.', transition: 'Hard cut home on “keep living there”.' } },
  { id: '5.1f', start: T51f,
    build(S) {
      const R = { set: rooms.livingRoom(S, { time: 'day', pizza: 0 }), gary: cast('gary'), dog: new Dog({ parent: S.scene, glasses: 'reading', colors: DARK }) }; S.scene.add(R.gary.root);
      const w = new THREE.Shape(); w.moveTo(0, 0); w.lineTo(0.3, 0.07); w.lineTo(0.3, -0.07); w.closePath(); R.cheese = mesh(new THREE.ExtrudeGeometry(w, { depth: 0.09, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 }), toon(0xffd34d), { parent: S.scene, rot: [-PI / 2, 0, 0.5] });
      R.spring = group({ parent: R.set.sofa, pos: [0.96, 0.6, 0.34] }); for (let i = 0; i < 6; i++) mesh(geo.torus(0.075 - i * 0.004, 0.012, 6, 18), toon(0x8a8f9c, { spec: 0.6 }), { parent: R.spring, pos: [0, i * 0.045, 0], rot: [PI / 2 + 0.2, 0, 0] }); return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([-0.1, 1.2, 4.5 - 0.3 * push], [-0.4, 0.86, -0.3], 30);
      R.set.update?.(t); R.set.sofa.updateMatrixWorld(true); const sp = (x, y, z) => R.set.sofa.localToWorld(V3(x, y, z));
      const d = R.dog, a = sp(-0.18, 0.46, 0.08); d.reset(t).idle(t, 0.5); d.p.x = a.x; d.p.y = a.y; d.p.z = a.z; d.p.yaw = 0.4 - PI / 2 + 0.35; d.p.lie = 1; d.express('proud'); d.p.headYaw = 0.75; d.p.tail = 0.9; d.p.mouth = 0.25 * Math.abs(Math.sin(t * 6)); d.apply();
      const q = sp(-0.62, 0.5, 0.42); R.cheese.position.set(q.x - 0.1, q.y, q.z);
      const h = R.gary, g = sp(0.6, 0.44, 0.24); h.reset(t).idle(t); rooms.sitAt(h, { pos: [g.x, 0.5 + 0.03 * Math.sin(t * 9) * Math.exp(-t * 1.2), g.z], yaw: 0.05 }); h.mood([[0, 'worried'], [F1.live + 0.1, 'relieved'], [F1.live + 0.7, 'happy']], t); h.p.lean = 0.05; if (t > F1.live) h.gesture('thumbsUp', tw(t, F1.live, F1.live + 0.2)); h.p.rollZ = 0.05; h.p.bounce += 0.03 * bump(t, F1.live + 0.6, 0.3); h.apply();
      R.spring.scale.y = 1 + 0.2 * wobble(t, 0.05, 6, 3); R.spring.rotation.z = -0.35 + 0.15 * wobble(t, 0.05, 5, 3);
      card(S, t, { x: 1500, y: 300, w: 640, h: 250, rot: 0.04, t0: 0.12, draw: (c, w) => { txt(c, 'gary:', 46, 80, 60, '#7a6f66', 'left'); txt(c, 'may remain.', 46, 160, 88, INK, 'left'); c.fillStyle = '#e8453c'; c.fillRect(46, 212, (w - 110) * tw(t, 0.45, 0.8), 7); } });
    },
    sfx: [[0, 'boing', { gain: -5, pan: 0.2 }], [0.12, 'paper'], [0.45, 'scribble', { gain: -6 }], [F1.live, 'pop', { gain: -4 }], [F1.live + 0.6, 'tail_thump', { n: 2, pan: -0.2 }], [F1.live + 0.75, 'squeak', { gain: -6 }]],
    doc: { visual: 'Gary’s side of the contract is a single line: “gary: may remain.” At home the dog lies across the good end of the sofa with a slice of cheese; Gary perches on the end with the broken spring – and gives a relieved thumbs-up.', acting: 'The dog, gloriously horizontal, thumps his tail; Gary goes from worried to genuinely grateful.', camera: 'Medium shot of the sofa, slow push-in.', env: 'Gary’s living room, terracotta walls, green sofa.', audio: 'A sofa spring, paper, tail thumps.', transition: 'Hard cut to the job panels.' } },
];

// ───────── 5.2 ─────────
const T52b = at('5.2', 'Now they') - 0.12, T52c = at('5.2', 'Sniffer dogs get') - 0.12, T52d = at('5.2', 'Sheepdogs want') - 0.12, T52e = at('5.2', 'cats') - 0.12, T52f = at('5.2', 'and turn') - 0.14, T53a = bs('5.3') - 0.12;
const A2 = { jobs: at('5.2', 'jobs') - T52a, work: at('5.2', 'always') - T52a, open: [at('5.2', 'guide') - T52a - 0.15, at('5.2', 'sheepdogs') - T52a - 0.15, at('5.2', 'sniffer') - T52a - 0.15] };
const D2 = { cut: at('5.2', 'cut') - T52d - 0.1, wool: at('5.2', 'wool') - T52d }; 
const PW = 1.8, PCOL = ['#ffc83d', '#5fd17a', '#ff8a70'], PNAME = ['guide dog', 'sheepdog', 'sniffer dog'];
const SW = [0.42, 0.78, 1.14, 1.5];                                // when Duchess pushes each contract
const JOBS = ['mouse control', 'lap warmer', 'ceo', 'astronaut'];

function fair(S) {
  rooms.room(S, { w: 13, wallZ: -2.6, wall: 0x7f86d9, wall2: 0x6f77cc, floor: 'carpet', baseboard: 0x4d55a8, light: { focus: [0, 0.8, -0.2], size: 4.5 } });
  const R = { signs: [], rec: [], con: [] };
  JOBS.forEach((j, i) => {
    const x = (i - 1.5) * 1.5, col = [0xff8a70, 0xffc83d, 0x3dd6c0, 0xf28acb][i], g = group({ parent: S.scene, pos: [x, 0, -1.7] });
    for (const s of [-1, 1]) mesh(geo.cyl(0.035, 0.035, 2.1, 10), toon(0xf4f1ff), { parent: g, pos: [s * 0.66, 1.05, 0] }); mesh(geo.rbox(1.36, 0.6, 0.4, 0.04), toon(col), { parent: g, pos: [0, 0.3, 0] });
    const tex = canvasTex(512, 170, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#' + col.toString(16).padStart(6, '0'); c.fillRect(0, h - 24, w, 24); txt(c, j, w / 2, 76, j.length > 9 ? 70 : 88); });
    const sg = group({ parent: g, pos: [0, 2.12, 0.05] }); mesh(geo.rbox(1.42, 0.5, 0.06, 0.03), toon(col), { parent: sg }); mesh(geo.plane(1.36, 0.45), toon(0xffffff, { map: tex.tex, flat: 0.9, rim: 0 }), { parent: sg, pos: [0, 0, 0.035], cast: false }); R.signs.push(sg);
    const h = i === 3 ? cast('sciB', { lod: 1 }) : i === 2 ? cast('boss', { lod: 1 }) : extra([5, 0, 0][i] || 31, { lod: 1 }); S.scene.add(h.root); R.rec.push(h); const s = sheet(S.scene, contractTex(['mice', 'laps', 'ceo', 'space'][i])); R.con.push(s);
  });
  mesh(geo.rbox(3.3, 0.6, 0.85, 0.05), toon(0x7a3f86), { parent: S.scene, pos: [0, 0.3, 0.35] }); mesh(geo.rbox(3.4, 0.07, 0.95, 0.03), toon(0xf4e2c8), { parent: S.scene, pos: [0, 0.63, 0.35] });
  mesh(geo.sphere(0.38, 24, 12), toon(0xc4305a), { parent: S.scene, pos: [0, 0.73, 0.2], scale: [1.15, 0.26, 0.8] }); for (const s of [-1, 1]) mesh(geo.sphere(0.045), toon(0xffc83d), { parent: S.scene, pos: [s * 0.44, 0.73, 0.36] });
  R.cat = new Cat({ parent: S.scene }); R.glass = group({ parent: S.scene }); mesh(geo.cyl(0.055, 0.045, 0.16, 16), toon(0xd8f4ff, { transparent: true, opacity: 0.5, spec: 0.8 }), { parent: R.glass, pos: [0, 0.08, 0], cast: false }); mesh(geo.cyl(0.048, 0.043, 0.1, 16), toon(0x5fc0ff, { transparent: true, opacity: 0.85 }), { parent: R.glass, pos: [0, 0.058, 0], cast: false });
  return R;
}
const beltScene = (S) => { rooms.room(S, { w: 14, wallZ: -1.8, wall: 0x9fc4e6, wall2: 0x8cb4da, floor: 'tile', baseboard: 0x5f86b0, light: { focus: [0, 0.7, 0.2], size: 4 } }); };

const s52 = [
  { id: '5.2a', start: T52a,
    build(S) {
      S.stage.look({ skyTop: 0x5fa8ea, skyBottom: 0xbfe3ff, fogNear: 60, fogFar: 200 }); S.stage.light([-0.35, 0.7, 0.8], [0, 0.6, 0], 3.6);
      const R = {}; const back = [0x8fd0ff, 0xbfe9ff, 0xc3cfe6], floor = [0xd9d3e6, 0x6cc96a, 0xe9eef6];
      for (let i = 0; i < 3; i++) { const x = (i - 1) * PW; mesh(geo.plane(PW * 1.085, 5), toon(back[i], { flat: 1, rim: 0 }), { parent: S.scene, pos: [x * 1.085, 1.5, -1.05], cast: false }); const L = (i - 1.5) * PW, e = (q, z) => q * (12.3 - z) / 12.3, sh = new THREE.Shape(); sh.moveTo(e(L, 1.5), -1.5); sh.lineTo(e(L + PW, 1.5), -1.5); sh.lineTo(e(L + PW, -1.05), 1.05); sh.lineTo(e(L, -1.05), 1.05); sh.closePath();
        mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: false }), toon(floor[i], { rim: 0 }), { parent: S.scene, pos: [0, -0.8, 0], rot: [-PI / 2, 0, 0], cast: false }); }
      // 1 · guide dog and the lady with dark glasses
      for (const [x, w, h, col] of [[-2.35, 0.55, 1.7, 0xffb37a], [-1.75, 0.6, 2.2, 0xf28acb], [-1.15, 0.45, 1.5, 0xffd166]]) mesh(geo.box(w, h, 0.1), toon(col, { rim: 0 }), { parent: S.scene, pos: [x, h / 2, -0.95], cast: false });
      R.lady = cast('teacher', { glasses: 'shades' }); S.scene.add(R.lady.root); R.guide = new Dog({ parent: S.scene, colors: LAB }); R.guide.attach(K.vest({ text: 'guide dog' }), 'back'); R.cane = mesh(geo.cyl(0.014, 0.014, 0.85, 8), toon(0xffffff), { parent: S.scene }); R.harness = mesh(geo.cyl(0.014, 0.014, 1, 8), toon(0x5a3a2a), { parent: S.scene });
      // 2 · sheepdog on the hill
      mesh(geo.sphere(1, 32, 18), toon(0x5dbb5c, { rim: 0 }), { parent: S.scene, pos: [0, -0.35, -0.5], scale: [0.86, 0.95, 0.42], cast: false }); R.collie = new Dog({ parent: S.scene, colors: COLLIE }); R.sheep = [0, 1, 2].map((i) => new Sheep({ parent: S.scene, seed: i + 5, lod: 1, scale: 0.62 }));
      // 3 · sniffer dog at the belt
      R.belt = K.suitcaseBelt({ parent: S.scene, pos: [PW, 0, -0.45], len: 0.5, n: 2, speed: 0.4, scale: 0.6 }); R.sniff = new Dog({ parent: S.scene, colors: SHEP }); R.sniff.attach(K.vest({ text: 'sniffer' }), 'back'); return R;
    },
    update(S, t, R) {
      S.stage.cam([0, 1.0, 12.4 - 0.25 * t / S.dur], [0, 1.0, 0], 14);
      const [o0, o1, o2] = A2.open, tap = (i) => 0.05 * Math.abs(Math.sin(t * 7 + i)) * tw(t, A2.work, A2.work + 0.2);
      const g = R.guide; g.reset(t).idle(t); g.p.x = -1.42; g.p.z = 0.35; g.p.yaw = 0.55; g.express(t > o0 ? 'proud' : 'neutral'); g.p.pawFL = [0, tap(0), 0]; g.p.tail = 0.7; g.apply();
      const l = R.lady; l.reset(t).idle(t); l.p.x = -2.13; l.p.yaw = 0.25; l.p.scale = 0.98; l.mood([[0, 'neutral'], [o0 + 0.2, 'happy']], t); l.gesture('holdR', 0.6); l.apply();
      const lh = l.handWorld('L'), rh = l.handWorld('R'); R.cane.position.set(rh.x - 0.02, rh.y - 0.3, rh.z + 0.12); R.cane.rotation.set(-0.3, 0, -0.1);
      const bk = V3(-1.5, 0.64, 0.25), m = lh.clone().add(bk).multiplyScalar(0.5), v = bk.clone().sub(lh); R.harness.position.copy(m); R.harness.scale.y = v.length(); R.harness.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize());
      const c = R.collie; c.reset(t).idle(t); c.p.x = 0.18; c.p.y = 0.56; c.p.z = -0.35; c.p.yaw = -0.7; c.express(t > o1 + 0.6 ? 'proud' : 'neutral'); c.p.headYaw = 0.5 * Math.sin(t * 1.6); c.p.pawFR = [0, tap(1), 0]; c.apply();
      R.sheep.forEach((s, i) => { s.reset(t).idle(t); s.p.x = [-0.55, -0.06, 0.4][i] + 0.1 * tw(t, o1, o1 + 1.4); s.p.z = [0.55, 0.8, 0.55][i]; s.p.yaw = 1.0; s.walk(t * 1.2 + i * 0.3, 1 - tw(t, o1 + 1.3, o1 + 1.6)); s.apply(); });
      R.belt.update(t + 1.0); const s = R.sniff, dip = t > o2 ? 0.5 + 0.5 * Math.sin((t - o2) * 9) : 0; s.reset(t).idle(t); s.p.x = 1.72; s.p.z = 0.42; s.p.yaw = 0.95; s.p.headYaw = 0.35; s.p.headPitch = 0.12 + 0.14 * dip; s.p.pawFL = [0, tap(2), 0]; s.express(t > o2 + 0.8 ? 'excited' : 'neutral'); s.apply();
      // the shutters
      S.ov.add((k) => { for (let i = 0; i < 3; i++) { const x = i * 640, inn = tw(t, 0.05 + 0.13 * i, 0.4 + 0.13 * i, 0, 1, ease.outCubic), up = 0.2 * tw(t, A2.work - 0.1 + 0.1 * i, A2.work + 0.3 + 0.1 * i, 0, 1, ease.outBack) + 0.86 * tw(t, A2.open[i], A2.open[i] + 0.36, 0, 1, ease.inOut), y = -1080 * (1 - inn) - 1080 * up;
        if (y > -1080) { k.fillStyle = PCOL[i]; k.fillRect(x, y, 640, 1080); k.fillStyle = 'rgba(29,20,32,0.10)'; for (let q = 1; q < 9; q++) k.fillRect(x, y + q * 120 - 4, 640, 8); k.fillStyle = INK; k.fillRect(x, y + 1066, 640, 14); tr.drawSpecies(k, 'dog', x + 320, y + 440, 300 * (1 + 0.06 * bump(t, A2.jobs, 0.35)), INK); txt(k, `job #${i + 1}`, x + 320, y + 690, 84); }
        if (inn < 1 && y < 0) { k.fillStyle = '#fff'; k.fillRect(x, y + 1080, 640, -y); } }
        k.fillStyle = '#fff'; for (const x of [640, 1280]) k.fillRect(x - 13, 0, 26, 1080); });
      PNAME.forEach((n, i) => ui.tag(S, t, { text: n, x: 320 + 640 * i, y: 985, t0: A2.open[i] + 0.25, size: 52 }));
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: A2.open[0] });
    },
    sfx: [[0.05, 'swish'], [0.18, 'swish', { pan: 0 }], [0.31, 'swish', { pan: 0.4 }], [A2.jobs, 'pop'], [A2.work, 'squeak'], [A2.work + 0.4, 'footstep', { n: 4, gain: -6 }], [A2.open[0], 'whoosh', { pan: -0.4 }], [A2.open[1], 'whoosh', { pan: 0 }], [A2.open[1] + 0.4, 'baa', { gain: -5 }], [A2.open[2], 'whoosh', { pan: 0.4 }], [A2.open[2] + 0.4, 'sniff', { pan: 0.4 }]],
    doc: { visual: 'Three bright shutters (“job #1–3”) drop in, lift a little to show impatient paws, then roll up one after the other: a guide dog in harness beside a lady in dark glasses; a black-and-white sheepdog on a hill with sheep; a sniffer dog at the baggage belt. Pill: “real today”.', acting: 'The guide dog stands proud, the sheepdog scans his flock, the sniffer’s nose never stops.', camera: 'A flat, graphic triptych with a barely visible push-in.', env: 'Three small dioramas: a street, a green hill, an airport.', audio: 'Shutters, tapping paws, a bleat, sniffing.', transition: 'Hard cut on “Now”.' } },
  { id: '5.2b', start: T52b,
    build(S) {
      rooms.room(S, { w: 12, h: 5.4, wallZ: -3.4, wall: 0x9a5a4a, wall2: 0x8a4d40, floor: 'wood', baseboard: 0x5f3328, light: { focus: [0, 0.8, -0.8], size: 4.8 } });
      const tex = canvasTex(1024, 220, (c, w, h) => { c.fillStyle = '#c4303a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd166'; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28); txt(c, 'united working dogs', w / 2, 84, 82, '#fff'); txt(c, '· local 1 ·', w / 2, 165, 58, '#ffd166'); });
      mesh(geo.plane(4.0, 0.86), toon(0xffffff, { map: tex.tex, flat: 0.85, rim: 0 }), { parent: S.scene, pos: [-0.4, 2.66, -3.3], cast: false });
      mesh(geo.rbox(3.4, 0.4, 1.4, 0.05), toon(0x6f3f2c), { parent: S.scene, pos: [0, 0.2, -2.3] }); const l = group({ parent: S.scene, pos: [0, 0.4, -1.85] }); mesh(geo.rbox(0.72, 0.62, 0.36, 0.04), toon(0xc98a4e), { parent: l, pos: [0, 0.31, 0] }); mesh(geo.rbox(0.84, 0.06, 0.46, 0.02), toon(0x9a6232), { parent: l, pos: [0, 0.64, 0] });
      const pt = canvasTex(128, 128, (c, w) => { c.clearRect(0, 0, w, w); tr.paw(c, 64, 64, 110, '#ffd166', 0); }); mesh(geo.plane(0.34, 0.34), toon(0xffffff, { map: pt.tex, transparent: true, flat: 1 }), { parent: l, pos: [0, 0.32, 0.186], cast: false });
      const R = { gavel: P.gavel({ parent: S.scene, block: false }), boss: new Dog({ parent: S.scene, colors: GREY }), rows: [] };
      [[-1.55, 0.35, LAB, 'guide dog'], [-0.55, 0.35, SHEP, 'union'], [0.55, 0.35, DARK, 'guide dog'], [1.55, 0.35, COLLIE, 'union'], [-1.05, -0.65, COLLIE, 'union'], [1.05, -0.65, LAB, 'union']].forEach(([x, z, colors, text], i) => { const d = new Dog({ parent: S.scene, colors, seed: i + 2 }); d.at = [x, z]; d.attach(K.vest({ text }), 'back'); if (i === 1) d.attach(K.picketSign({ text: 'fair treats', w: 0.62, h: 0.42 }), 'mouth', { rot: [0, 0, 0.35] }); R.rows.push(d); }); return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), hit = [0.45, 0.75].reduce((a, q) => a + bump(t, q - 0.13, 0.26), 0); S.stage.cam([0.25, 1.75 - 0.1 * push, 5.1 - 0.4 * push], [0, 1.35, -1.6], 34);
      const b = R.boss; b.reset(t).idle(t); b.p.y = 0.62; b.p.z = -2.2; b.p.sit = 1; b.express('proud'); b.p.pawFR = [0, 0.38 + 0.22 * (1 - hit), 0.2]; b.p.pawFL = [0, 0.4, 0.18]; b.p.mouth = 0.6 * bump(t, 1.0, 0.6); b.p.headPitch = -0.1 + 0.15 * hit; b.apply();
      R.gavel.position.set(-0.26, 1.2 - 0.12 * hit, -1.72); R.gavel.rotation.set(0, 0.4, 0.75 - 0.75 * hit);
      R.rows.forEach((d, i) => { d.reset(t).idle(t); const [x, z] = d.at, turn = i === 1; d.p.x = x; d.p.z = z; d.p.sit = 1; d.p.yaw = turn ? PI - 2.35 : PI + 0.12 * x; d.p.tail = 1.3; d.p.y = 0.09 * bump(t, 0.95 + 0.08 * i, 0.3); d.p.ears = 0.5; d.express(turn ? 'proud' : 'happy'); d.apply(); });
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.1 });
    },
    sfx: [[0, 'murmur', { dur: 1.7 }], [0.45, 'bonk'], [0.75, 'bonk'], [1.0, 'bark', { gain: -5, pan: -0.3 }], [1.15, 'bark', { gain: -8, pan: 0.4, pitch: -3 }]],
    doc: { visual: 'A union hall full of working dogs in vests under a red banner: “united working dogs · local 1”. A grey dog at the lectern bangs a gavel; in the front row one holds a picket sign in his mouth: “fair treats”. Pill: “made up (for now)”.', acting: 'The chair-dog is all dignity; the members hop on their seats and wag as one.', camera: 'From the back rows towards the stage, push-in.', env: 'Wood-panelled union hall with a small stage.', audio: 'Hall murmur, two gavel knocks, barks of approval.', transition: 'Hard cut to the baggage belt.' } },
  { id: '5.2c', start: T52c,
    build(S) { beltScene(S); const R = { belt: K.suitcaseBelt({ parent: S.scene, pos: [0, 0, -0.35], len: 3.4, n: 6, speed: 1.05 }), dog: new Dog({ parent: S.scene, colors: SHEP }) }; R.dog.attach(K.vest({ text: 'union' }), 'back'); return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), hits = [0.35, 0.95, 1.55], n = hits.filter((q) => t > q + 0.1).length, slip = at('5.2', 'by the') - T52c; S.stage.cam([0.1, 1.35, 4.5 - 0.3 * push], [0.1, 0.92, 0], 30);
      R.belt.update(t + 2.2);
      const d = R.dog, sn = hits.reduce((a, q) => a + bump(t, q - 0.15, 0.4), 0); d.reset(t).idle(t, 0.5); d.p.x = -0.75; d.p.z = 0.6; d.p.yaw = 0.95; d.p.headYaw = 0.35; d.p.headPitch = 0.22 * sn; d.p.lean = 0; d.express(sn > 0.3 ? 'neutral' : 'proud'); d.p.tail = 0.6 + n * 0.4; d.p.ears = 0.4 * sn; d.apply();
      hits.forEach((q, i) => S.ov.label({ text: '+1 treat', x: 560 + i * 60, y: 400 - 40 * i - 60 * clamp((t - q) / 0.7), size: 78, color: SUN, t, t0: q + 0.1, t1: q + 0.62 }));
      const out = tw(t, slip, slip + 0.45, 0, 1, ease.outCubic); card(S, t, { x: 1500, y: 400, w: 470, h: 400, rot: 0.04, t0: slip, draw: (c, w) => { txt(c, 'pay slip', w / 2, 62, 62); c.fillStyle = INK; c.fillRect(30, 104, w - 60, 5); [['suitcases', 412 + n], ['treats', 412 + n]].forEach(([a, b], i) => { c.globalAlpha = tw(out, 0.2 + i * 0.3, 0.4 + i * 0.3); txt(c, a, 34, 158 + i * 66, 46, '#7a6f66', 'left', 700); txt(c, String(b), w - 34, 158 + i * 66, 52, INK, 'right'); }); c.globalAlpha = 1; txt(c, 'who’s a good boy: him', w / 2, 334, 38, '#e8453c'); } });
      if (t < 1.2) tr.fact(S, t, { kind: 'made', corner: 'tr', t0: -2, t1: 0.95 });
    },
    sfx: [[0, 'engine', { gain: -22 }], ...[0.35, 0.95, 1.55].flatMap((q, i) => [[q - 0.15, 'sniff', { gain: -2, pan: -0.2 }], [q + 0.1, 'coin', { pitch: i * 2, gain: -3 }]]), [at('5.2', 'by the') - T52c, 'printer', { gain: -6, pan: 0.4 }]],
    doc: { visual: 'Suitcases roll past the sniffer dog in his red union vest. Each one gets a professional sniff and a floating “+1 treat”. A pay slip prints: suitcases, treats – the same number.', acting: 'Nose down, verdict, proud look – three times in a row, the tail getting faster with the balance.', camera: 'Medium shot along the belt, gentle push-in.', env: 'An airport baggage corner.', audio: 'Three sniffs, three rising coins, a little printer.', transition: 'Hard cut to the farm.' } },
  { id: '5.2d', start: T52d,
    build(S) {
      const R = { set: farm(S, { coop: false }), dog: new Dog({ parent: S.scene, colors: COLLIE }), sheep: new Sheep({ parent: S.scene, scale: 1.12 }) }, g = group({ parent: S.scene, pos: [4.6, 0, 1.2] }); R.g = g; g.add(R.dog.root); g.add(R.sheep.root);
      hayBale({ parent: g, pos: [0, 0, 0.1], scale: [1.0, 0.72, 0.9] }); woolBale({ parent: g, pos: [-0.5, 0, -0.75], scale: 0.95 }); woolBale({ parent: g, pos: [0.45, 0, -0.8], scale: 0.95 }); woolBale({ parent: g, pos: [0, 0.77, -0.8], scale: 0.85 });
      const tw_ = group(); mesh(geo.sphere(0.36, 20, 14), toon(0x7fd0ff), { parent: tw_, scale: [1.0, 0.76, 0.95], pos: [0, -0.18, -0.12] }); mesh(geo.torus(0.27, 0.05, 8, 24), toon(0xffffff), { parent: tw_, pos: [0, -0.18, 0.06], scale: [1.1, 0.95, 1] }); mesh(geo.torus(0.27, 0.05, 8, 24), toon(0xffffff), { parent: tw_, pos: [0, -0.18, -0.28], scale: [1.1, 0.95, 1] }); R.sheep.attach(tw_, 'back'); return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), X = 4.6, Z = 1.2; S.stage.light([-0.45, 0.75, 0.6], [X, 0.6, Z], 3.5); S.stage.cam([X, 1.4, Z + 5.0 - 0.3 * push], [X, 0.98, Z], 29); R.set.update(t);
      const d = R.dog; d.reset(t).idle(t); d.p.x = -1.1; d.p.z = 0.15; d.p.yaw = 0.85; d.p.sit = 1; d.express(t > D2.wool ? 'guilty' : 'proud'); d.p.pawFR = [0, 0.18 * tw(t, 0.4, 0.6), 0.16]; d.p.headTilt = 0.12 * tw(t, D2.cut, D2.cut + 0.2); d.p.mouth = 0.5 * bump(t, 0.6, 0.6); d.apply();
      const s = R.sheep; s.reset(t).idle(t); s.p.x = 1.12; s.p.z = 0.15; s.p.yaw = -0.75; s.p.shorn = 1; s.mood([[0, 'suspicious'], [D2.wool - 0.2, 'alarmed'], [D2.wool + 0.7, 'suspicious']], t); s.p.mouth = 0.7 * bump(t, D2.wool, 0.6); s.p.headPitch = -0.15 * bump(t, D2.wool, 0.5); s.p.bounce = 0.07 * bump(t, D2.wool, 0.25); s.p.shiver = 0.4; s.apply();
      card(S, t, { x: 560, y: 285, w: 520, h: 330, rot: -0.03, t0: D2.cut - 0.25, draw: (c, w, h) => { const k = tw(t, D2.cut, D2.cut + 0.35, 0, 1, ease.outBack), cx = 158, cy = h / 2, r = 112; c.fillStyle = '#e9e2ee'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); const o = 16 * k; c.fillStyle = '#e8453c'; c.beginPath(); c.moveTo(cx + o, cy - o * 0.6); c.arc(cx + o, cy - o * 0.6, r, -0.75, -0.75 + 0.628 * k); c.closePath(); c.fill(); c.stroke(); txt(c, 'wool:', 300, 118, 60, '#7a6f66', 'left'); txt(c, 'dogs', 300, 182, 56, INK, 'left'); txt(c, '10%', 300, 246, 72, '#e8453c', 'left'); } });
      const hp = s.headWorld(0, 0.32, 0); tr.say(S, t, { text: "it's MY wool.", from: 'sheep', at: hp, t0: D2.wool - 0.4, decode: 0.15, size: 56 });
    },
    sfx: [[0, 'birds', { dur: 2.3, gain: -10 }], [D2.cut - 0.25, 'paper', { pan: -0.3 }], [D2.cut, 'pop', { pan: -0.3 }], [D2.wool - 0.12, 'baa', { pan: 0.4 }], [D2.wool - 0.1, 'tr_ding', { pan: 0.3, gain: -3 }]],
    doc: { visual: 'Talks over a hay bale on the farm. The sheepdog on one side, a freshly shorn sheep wrapped in a towel on the other, bales of wool behind them. A pie chart: “wool: dogs 10%”. The sheep: “it’s MY wool.”', acting: 'The dog lays a paw on the hay as if closing a deal; the sheep hops with indignation; the dog looks guilty.', camera: 'Eye-level two-shot, slow push-in.', env: 'Green paddock with hay and wool bales.', audio: 'Birdsong, a pop for the pie slice, one offended bleat.', transition: 'Hard cut on “cats”.' } },
  { id: '5.2e', start: T52e, build: fair,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.4 - 0.4 * push, 1.7, 5.7 - 0.45 * push], [0, 1.32, -0.4], 32);
      R.glass.position.set(1.25, 0.665, 0.5);
      const c = R.cat; c.reset(t).idle(t, 0.7); c.p.y = 0.8; c.p.z = 0.2; c.express('bored'); c.p.lidU = Math.max(c.p.lidU ?? 0, bump(t, 1.3, 0.8)); c.p.headPitch = -0.08; c.apply();
      R.rec.forEach((h, i) => { const q = 0.25 + i * 0.36, k = tw(t, q, q + 0.35, 0, 1, ease.outBack), x = [-1.55, -0.78, 0.78, 1.55][i], s = x < 0 ? -1 : 1; h.reset(t).idle(t); h.p.x = x * 1.05; h.p.z = lerp(-1.15, -0.62, k); h.p.yaw = -s * 0.35 * k; h.p.y = 0.2; h.p.lean = 0.12 * k; h.mood([[0, 'neutral'], [q, 'grin'], [2.0, 'hopeful']], t); h.p.headRoll += 0.04 * Math.sin(t * 5 + i);
        const side = s < 0 ? 'L' : 'R', px = x * (Math.abs(x) > 1 ? 0.92 : 0.8), pt = [px, 0.8, lerp(-0.6, 0.05, k)]; h.reach(side, pt); h.apply(); const w = h.handWorld(side); R.con[i].position.set(w.x - s * 0.1, 0.8, w.z + 0.12); R.con[i].scale.setScalar(0.8); R.con[i].rotation.set(-0.35, -s * 0.12, 0.05 * Math.sin(t * 6 + i));
        R.signs[i].scale.setScalar(1 + 0.1 * bump(t, q, 0.3)); });
    },
    sfx: [[0, 'murmur', { dur: 2.7 }], ...[0, 1, 2, 3].flatMap((i) => [[0.25 + i * 0.36, 'pop', { pitch: i * 2, pan: -0.5 + i * 0.33 }], [0.35 + i * 0.36, 'paper', { gain: -8, pan: -0.5 + i * 0.33 }]])],
    doc: { visual: 'A job fair with four booths – “mouse control”, “lap warmer”, “ceo”, “astronaut” – and Duchess on a velvet cushion in the middle. One after another the recruiters lean in and hold out contracts.', acting: 'Four desperate grins; Duchess answers with one very slow blink.', camera: 'Wide frontal shot, push-in.', env: 'A lavender exhibition hall with candy-coloured booths.', audio: 'Hall murmur, four pops with paper.', transition: 'Cut in tight on “and turn down”.' } },
  { id: '5.2f', start: T52f, build: fair,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), GL = 1.95; S.stage.cam([0, 1.45, 4.3 - 0.3 * push], [0, 1.2, 0.2], 28); R.signs.forEach((g) => { g.visible = false; });
      const xs = [-0.93, -0.36, 0.3, 0.88], c = R.cat; let aim = 0, sw = 0; [...SW, GL].forEach((q, i) => { const k = bump(t, q - 0.17, 0.36); if (k > 0) { sw = Math.max(sw, k); } aim += k * (i < 4 ? [-0.6, -0.22, 0.25, 0.6][i] : 0.75); });
      c.reset(t).idle(t, 0.4); const lf = tw(t, 2.3, 2.65, 0, 1, ease.inOut); c.p.y = 0.8 - 0.01 * lf; c.p.z = 0.18; c.p.yaw = aim * 0.8; c.p.headYaw = -aim * 0.75; c.express('judging'); c.p.swipe = 0.95 * sw; c.p.loaf = lf; c.p.lidU = Math.max(c.p.lidU ?? 0, 0.45 + 0.55 * bump(t, 2.6, 0.45)); c.apply();
      const fall = (o, x, q, y0) => { const u = tw(t, q - 0.03, q + 0.13, 0, 1, ease.out), f = Math.max(0, t - q - 0.08); o.position.set(x, y0 - 4.9 * f * f * 1.3, 0.62 + 0.22 * u + 0.5 * f); return f; };
      R.con.forEach((s, i) => { const f = fall(s, xs[i], SW[i], 0.68); s.rotation.set(-PI / 2 + 0.5 + f * 4, 0, [0.1, -0.06, 0.08, -0.12][i] + f); s.position.y += 0.08; s.visible = f < 0.75; });
      const f = fall(R.glass, 1.22, GL, 0.665); R.glass.rotation.x = f * 5; R.glass.visible = f < 0.75;
      R.rec.forEach((h, i) => { const x = [-1.75, -0.95, 0.95, 1.75][i]; h.reset(t).idle(t); h.p.x = x; h.p.z = -0.85; h.p.yaw = -0.2 * Math.sign(x); h.mood([[0, 'hopeful'], [SW[i], 'shock'], [SW[i] + 0.7, 'sad']], t); h.pose([[0, 'plead'], [SW[i], 'cheeks'], [2.1, 'rest']], t); h.p.lookY = -0.6; h.apply(); });
      SW.forEach((q, i) => ui.stamp(S, t, { text: 'declined', x: [330, 740, 1180, 1590][i], y: [935, 965, 965, 935][i], rot: [-0.1, 0.06, -0.05, 0.09][i], t0: q + 0.04, size: 70, color: '#e8453c' }));
      tr.say(S, t, { text: 'no.', from: 'cat', at: c.headWorld(0, 0.3, 0), t0: 0.1, decode: 0.1, t1: 2.4, size: 60 });
    },
    sfx: [[0.3, 'tr_ding', { gain: -3 }], ...SW.flatMap((q, i) => [[q, 'swish', { gain: -5, pan: -0.4 + i * 0.27 }], [q + 0.18, 'stamp', { gain: -4, pan: -0.4 + i * 0.27 }]]), [1.9, 'scrape', { gain: -4, pan: 0.4 }], [2.3, 'clink', { pan: 0.4 }], [2.5, 'purr', { dur: 0.7 }]],
    doc: { visual: 'Close on Duchess. With one paw, without breaking eye contact with us, she pushes contract after contract off the table – “no.” – and four red stamps land: “declined”. The glass of water goes too. Then she folds into a loaf.', acting: 'Half-closed eyes locked on the lens; only the paw moves. Behind her the recruiters go from hope to heartbreak, one by one.', camera: 'Medium close-up, slow push-in.', env: 'The job fair, booths behind her.', audio: 'Four swishes and stamps, a glass scraping and dropping, a satisfied purr.', transition: 'Hard cut to the orchard; the comedy steps back.' } },
];
// ───────── 5.3 — real: how a swarm chooses a home ─────────
const T53b = at('5.3', 'Real') - 0.12, T53c = at('5.3', 'come back') - 0.12, T53d = at('5.3', 'Better') - 0.12, T53e = at('5.3', 'More') - 0.12, T53e2 = at('5.3', 'whole') - 0.3, T53f = at('5.3', 'No boss') - 0.12, T53g = at('5.3', 'Bees were') - 0.12, T53g2 = at('5.3', 'long') - 0.1, T53g3 = at('5.3', 'invented') + 0.35, T54a = bs('5.4') - 0.12;
const B3 = { home: at('5.3', 'home') - T53b, out: at('5.3', 'scouts') - T53b - 0.1 };
const F3 = { boss: at('5.3', 'boss') - T53f - 0.1, shout: at('5.3', 'shouting') - T53f - 0.1 };

/** a sunny orchard; the swarm hangs from a branch at the origin */
function orchard(S, o = {}) {
  const sky = N.sky(S, { time: 'day' }); N.terrain({ parent: S.scene, size: 120, color: 0x83cf62, color2: 0x6abb55, hills: 0.5, flat: 9 });
  const cl = N.clouds({ parent: S.scene, n: 6, seed: 4 });
  for (const [x, z, s, sd] of o.trees ?? [[-4.6, -5, 0.8, 1], [-1.6, -7.5, 0.85, 2], [2.0, -7, 0.8, 3], [5.0, -5.2, 0.8, 4], [7.5, -9, 0.9, 5], [-8, -9, 0.9, 6]]) N.tree({ parent: S.scene, kind: 'fruit', s, seed: sd, pos: [x, 0, z] });
  N.flowers({ parent: S.scene, n: 40, area: [9, 5], pos: [0, 0, -1.5] }); N.tufts({ parent: S.scene, n: 50, area: [12, 7], pos: [0, 0, -1.5] });
  return (t) => { sky.update(t); cl.update(t); };
}
/** the tree the swarm hangs from: trunk on the left, one long branch */
function swarmTree(S, x = 0, n = 90) {
  const g = group({ parent: S.scene, pos: [x, 0, 0] }), bark = toon(0x8a5a3a);
  mesh(geo.cyl(0.2, 0.32, 3.4, 14), bark, { parent: g, pos: [-1.25, 1.7, -0.25] }); mesh(geo.cyl(0.07, 0.12, 1.4, 10), bark, { parent: g, pos: [-0.6, 1.63, -0.12], rot: [0, 0, PI / 2 + 0.1] });
  const br = birdBranch({ parent: g, pos: [0.45, 1.7, 0], len: 1.9 });
  for (const [a, b, c, r] of [[-1.6, 3.2, -0.5, 0.95], [-0.5, 3.35, -0.7, 0.85], [-2.4, 2.9, -0.4, 0.7]]) mesh(geo.sphere(r, 20, 14), toon(0x4fae52), { parent: g, pos: [a, b, c] });
  const sw = swarmCluster({ parent: g, pos: [0.25, 1.66, 0], n, r: 0.27, size: 0.1 }); return { g, br, sw };
}
/** a patch of the swarm's surface, facing us: a warm honey-coloured mat of bees with a clear dance floor */
function comb(S, floors = [[0, 0, 0.42]]) {
  S.stage.look({ skyTop: 0xf6b545, skyBottom: 0xd98a2a, lightCol: 0xfff2cc, shadeCol: 0xc08a6a, rimCol: 0xffe9a8, fogNear: 30, fogFar: 60 }); S.stage.light([-0.4, 0.65, 0.8], [0, 0, 0], 1.1);
  const tex = canvasTex(1024, 640, (c, w, h) => { c.fillStyle = '#7a4a1c'; c.fillRect(0, 0, w, h); const px = (x) => (x / 2.4 + 0.5) * w, py = (y) => (0.5 - y / 1.5) * h;
    for (let i = 0; i < 520; i++) { const x = hash(i) * w, y = hash(i + 900) * h, a = hash(i + 77) * 6.28; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(40,20,5,0.35)'; c.beginPath(); c.ellipse(3, 6, 31, 15, 0, 0, 7); c.fill(); c.fillStyle = ['#e8a02c', '#d98d22', '#f2b440'][i % 3]; c.beginPath(); c.ellipse(0, 0, 29, 13, 0, 0, 7); c.fill(); c.fillStyle = '#4a2a10'; for (const q of [-17, -7, 3]) c.fillRect(q, -12, 5, 24); c.beginPath(); c.arc(25, 0, 10, 0, 7); c.fill(); c.fillStyle = 'rgba(255,248,225,0.6)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(1, s * 8, 17, 6, s * 0.35, 0, 7); c.fill(); } c.restore(); }
    c.fillStyle = 'rgba(70,35,8,0.28)'; c.fillRect(0, 0, w, h);
    for (const [x, y, r] of floors) { const R = r / 2.4 * w, g = c.createRadialGradient(px(x), py(y), R * 0.7, px(x), py(y), R); g.addColorStop(0, 'rgba(247,190,84,0.8)'); g.addColorStop(1, 'rgba(247,190,84,0)'); c.fillStyle = g; c.beginPath(); c.arc(px(x), py(y), R, 0, 7); c.fill(); } });
  mesh(geo.plane(2.4, 1.5), toon(0xffffff, { map: tex.tex, flat: 0.55, rim: 0 }), { parent: S.scene, cast: false });
  return group({ parent: S.scene, pos: [0, 0, 0.03], rot: [PI / 2, 0, 0] });                    // local x,z → the surface; run up = dir PI
}
function dance(b, t, u, cx, cy, o = {}) { const w = waggleRun(u, { len: o.len ?? 0.26, turn: o.turn ?? 0.8, dir: o.dir ?? PI - 0.45 }); b.reset(t); b.express('happy'); b.p.x = cx + w.x; b.p.z = -cy + w.z; b.p.yaw = w.yaw; b.p.waggle = w.waggle * 1.0; b.p.land = 1; b.p.wings = 0.25 * (w.waggle > 0 ? 1 : 0); b.apply(); return w; }
function stand(b, t, x, y, tx, ty) { b.reset(t).idle(t); b.p.x = x; b.p.z = -y; b.p.yaw = Math.atan2(tx - x, -(ty - y)); b.p.land = 1; b.p.wings = 0; b.express('neutral'); b.p.headYaw += 0.15 * Math.sin(t * 3 + x * 9); b.apply(); }
/** a small picture of the hollow tree */
const treeIcon = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#fff8ea'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 78, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#4fae52'; for (const [a, b, r] of [[-24, -34, 26], [24, -34, 26], [0, -48, 24]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } c.fillStyle = '#8a5a3a'; c.beginPath(); c.roundRect(-19, -26, 38, 84, 8); c.fill(); c.fillStyle = '#24160f'; c.beginPath(); c.ellipse(0, 12, 10, 14, 0, 0, 7); c.fill(); c.restore(); };
const boxIcon = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#fff8ea'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 78, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#84512f'; c.fillRect(-7, 6, 14, 54); c.fillStyle = '#6f93b8'; c.beginPath(); c.roundRect(-42, -36, 84, 46, [22, 22, 4, 4]); c.fill(); c.fillStyle = '#24160f'; c.fillRect(-26, -16, 34, 9); c.fillStyle = '#e8453c'; c.fillRect(30, -56, 6, 30); c.fillRect(30, -56, 18, 11); c.restore(); };
/** horizontal bar with a caption, honey style */
const bar = (S, t, { x, y, w, k, text, t0, color = SUN }) => { const a = pop(t, t0, 0.3); if (a <= 0) return; S.ov.add((c) => { c.save(); c.globalAlpha = clamp(a); c.fillStyle = INK; c.beginPath(); c.roundRect(x, y, w, 58, 29); c.fill(); c.fillStyle = color; c.beginPath(); c.roundRect(x + 7, y + 7, Math.max(44, (w - 14) * clamp(k)), 44, 22); c.fill(); c.lineWidth = 12; c.strokeStyle = INK; c.lineJoin = 'round'; c.font = `900 48px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.strokeText(text, x + 8, y - 36); c.fillStyle = '#fff'; c.fillText(text, x + 8, y - 36); c.restore(); }); };
const HOMES = [[-3.3, 0.86, -1.5], [1.75, 1.5, -3.7], [3.3, 0.96, -1.1]];
const oldBox = (S, pos) => { const g = city.mailbox({ parent: S.scene, pos, rot: [0.03, -0.35, 0.1], color: 0x6f93b8, scale: 1.05 }); return g; };

const s53 = [
  { id: '5.3a', start: T53a,
    build(S) {
      const R = { env: orchard(S), tree: swarmTree(S, -0.55, 110), dog: new Dog({ parent: S.scene, colors: GREY }), bee: new Bee({ parent: S.scene, scale: 1.7 }) }; S.stage.light([0.45, 0.8, 0.6], [0.2, 0.8, 0], 2.8);
      R.dog.attach(K.vest({ text: 'union' }), 'back'); R.clip = P.clipboard({ parent: S.scene, draw: (c, w, h) => { c.fillStyle = PAPER; c.fillRect(0, 0, w, h); txt(c, 'join us!', w / 2, h * 0.2, w * 0.2); for (let i = 0; i < 4; i++) { c.fillStyle = '#9b95ab'; c.fillRect(w * 0.12, h * (0.4 + i * 0.13), w * 0.7, h * 0.03); } } });
      const f = R.flag = group(); mesh(geo.cyl(0.011, 0.011, 0.6, 8), toon(0xc98a4e), { parent: f, pos: [0, 0.2, 0] }); const tx = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#c4303a'; c.fillRect(0, 0, w, h); tr.paw(c, w / 2, h / 2, 120, '#ffd166', 0); }); mesh(geo.plane(0.36, 0.23), toon(0xffffff, { map: tx.tex, side: THREE.DoubleSide, flat: 0.7, rim: 0 }), { parent: f, pos: [0.18, 0.38, 0] }); R.dog.attach(f, 'mouth', { rot: [0, 0, -0.25] }); return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), no = at('5.3', 'never') - T53a; S.stage.cam([0.35, 1.15, 4.4 - 0.4 * push], [0.2, 1.1, 0], 30); R.env(t); R.tree.sw.update(t * 4);
      const arr = tw(t, 0.1, 1.1, 0, 1, ease.out), d = R.dog, x = lerp(2.9, 1.05, arr); d.reset(t).idle(t); d.p.x = x; d.p.z = 0.25; d.p.yaw = lerp(-1.4, -0.75, tw(t, 0.95, 1.25)); if (t < 1.1) d.walk((2.9 - x) / Dog.STRIDE * 0.8, 1); d.p.sit = tw(t, 1.15, 1.4); d.mood([[0, 'excited'], [2.0, 'neutral'], [no, 'confused'], [no + 0.6, 'sad']], t); d.p.headPitch = -0.12; d.p.headTilt += 0.12 * tw(t, no, no + 0.2); d.p.ears = 0.4 - 0.9 * tw(t, no + 0.2, no + 0.6); d.p.tail = t < no ? 1.4 : 0.3; d.p.pawFR = [0.02, 0.26 * tw(t, 1.3, 1.5), 0.2 * tw(t, 1.3, 1.5)]; d.apply();
      R.clip.visible = true; const cp = V3(-0.2, 0.52, 0.36).applyAxisAngle(V3(0, 1, 0), d.p.yaw); R.clip.position.set(d.p.x + cp.x, (t < 1.3 ? 0.42 : 0.5) + 0.02, d.p.z + cp.z + 0.08); R.clip.rotation.set(-0.15, -0.35, 0.06); R.clip.scale.setScalar(0.9);
      const b = R.bee, f = tw(t, 1.0, 1.75, 0, 1, ease.inOut); b.reset(t).idle(t); b.p.x = lerp(-0.3, 0.42, f); b.p.y = lerp(1.3, 1.22, f) + 0.12 * Math.sin(f * PI); b.p.z = 0.5; b.p.yaw = lerp(0.3, 0.75, f); b.express('neutral'); b.p.smile = 0.7; if (t > 1.7) { b.p.armL = [0.036, 0.012 + 0.006 * Math.sin(t * 13), 0.016]; b.p.headYaw = 0.22 * Math.sin((t - 1.7) * 7) * (1 - tw(t, 3.0, 3.4)); b.p.headTilt = 0.15; b.p.roll = 0.08 * Math.sin(t * 13); } b.apply();
      if (t > 1.9) tr.raw(S, t, { text: 'bzz.', at: b.headWorld(0, 0.9, 0), t0: 1.95, t1: 3.5, size: 64, side: 'left' });
    },
    sfx: [[0, 'swarm', { dur: 3.9, gain: -3 }], [0, 'birds', { dur: 3.8, gain: -12 }], [0.1, 'footstep', { n: 4, gain: -5, pan: 0.4 }], [1.1, 'bee', { dur: 2.4 }], [1.95, 'pop', { gain: -8 }], [2.9, 'whine', { gain: -8, pan: 0.3 }]],
    doc: { visual: 'An orchard. A swarm of bees hangs from a branch like a beard. The union dog arrives with a flag in his mouth and a clipboard – and a single bee flies up and politely waves him away. “bzz.”', acting: 'The dog bounces in, sits, offers the clipboard; the bee shakes her head with a smile; his ears sink.', camera: 'Eye-level medium shot, slow push-in.', env: 'Sunny orchard with fruit trees and flowers.', audio: 'Soft swarm hum, birdsong, one bee, a tiny disappointed whine.', transition: 'Cut to the documentary view on “Real fact”.' } },
  { id: '5.3b', start: T53b,
    build(S) {
      const R = { env: orchard(S, { trees: [[-7.5, -6, 0.8, 1], [-3.2, -9.5, 0.85, 2], [4.4, -9.5, 0.8, 3], [8, -6, 0.8, 4]] }), tree: swarmTree(S, 0, 80) }; S.stage.light([0.45, 0.8, 0.5], [0, 0.6, -1.6], 5.6);
      R.tree.g.scale.setScalar(0.95); R.homes = [treeHollow({ parent: S.scene, pos: [-3.3, 0, -1.8], rot: [0, 0.3, 0], scale: 1.1 }), birdhouse({ parent: S.scene, pos: [1.75, 0, -3.8], color: 0xe8453c, scale: 1.1 }), oldBox(S, [3.3, 0, -1.4])];
      R.bees = [0, 1, 2].map((i) => new Bee({ parent: S.scene, seed: i + 4, scale: 2.4 })); return R;
    },
    update(S, t, R) {
      const pull = tw(t, 0, B3.out + 0.6, 0, 1, ease.inOut); S.stage.cam([lerp(0.7, 0.1, pull), lerp(1.6, 3.9, pull), lerp(3.9, 7.6, pull)], [lerp(0.2, 0, pull), lerp(1.3, 1.2, pull), lerp(0, -1.2, pull)], lerp(30, 34, pull)); R.env(t); R.tree.sw.update(t * 4);
      const from = V3(0.24, 1.2, 0.3), names = ['hollow tree', 'birdhouse', 'old mailbox'], off = [[0, -250], [-40, -170], [60, -190]];
      R.bees.forEach((b, i) => {
        const to = V3(HOMES[i][0] + [0.35, 0.1, -0.3][i], HOMES[i][1] + 0.18, HOMES[i][2] + [0.35, 0.5, 0.45][i]), mid = from.clone().lerp(to, 0.5).add(V3([-0.2, 0.7, 0.2][i], [0.95, 0.75, 1.0][i], 0.5)), pt = (u) => { const a = from.clone().lerp(mid, u), q = mid.clone().lerp(to, u); return a.lerp(q, u); };
        const u = tw(t, B3.out + i * 0.16, B3.out + 0.95 + i * 0.16, 0, 1, ease.inOut), p = pt(u), n = pt(Math.min(1, u + 0.03)); b.reset(t).idle(t); b.p.x = p.x; b.p.y = p.y; b.p.z = p.z; b.p.yaw = u > 0.96 ? [-0.5, 0.3, 0.4][i] : Math.atan2(n.x - p.x, n.z - p.z); b.express('determined'); b.apply(); b.root.visible = t > B3.out - 0.3;
        if (u > 0.02) { const pts = Array.from({ length: 22 }, (_, k) => S.stage.project(pt(u * k / 21))); S.ov.add((c) => { c.save(); c.setLineDash([4, 24]); c.lineCap = 'round'; for (const [lw, col] of [[15, INK], [9, '#ffe27a']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((q, k) => (k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); } c.restore(); }); }
        const h = S.stage.project(HOMES[i]); ui.tag(S, t, { text: names[i], x: clamp(h[0] + off[i][0], 270, 1650), y: Math.max(230, h[1] + off[i][1]), t0: B3.home - 0.15 + i * 0.25, size: 52 });
        R.homes[i].scale.setScalar([1.1, 1.1, 1.05][i] * (1 + 0.1 * bump(t, B3.home - 0.15 + i * 0.25, 0.3)));
      });
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: 0.15 });
    },
    sfx: [[0, 'swarm', { dur: 4.6, gain: -5 }], [0.15, 'pop', { gain: -4 }], ...[0, 1, 2].flatMap((i) => [[B3.home - 0.15 + i * 0.25, 'pop', { pitch: i * 2, pan: [-0.5, 0, 0.5][i], gain: -5 }]]), [B3.out, 'bee', { dur: 1.3 }], [B3.out + 0.1, 'whoosh', { gain: -10 }]],
    doc: { visual: 'Pill: “real today”. The view pulls up and back like a map: the swarm in the middle, three possible homes around it – a hollow tree, a birdhouse, an old mailbox. Three scouts leave in three directions, drawing dotted lines.', acting: 'The scouts fly with visible purpose; the swarm stays calm.', camera: 'Crane up and back from the swarm to a high wide view.', env: 'Orchard clearing.', audio: 'Swarm hum, three soft pops, three bees leaving.', transition: 'Cut to a macro view on “come back”.' } },
  { id: '5.3c', start: T53c,
    build(S) { const g = comb(S, [[0, -0.02, 0.33]]); return { b: new Bee({ parent: g, scale: 1.6 }), w: [0, 1, 2, 3].map((i) => new Bee({ parent: g, seed: i + 9, scale: 1.45 })) }; },
    update(S, t, R) {
      const push = t / S.dur, land = tw(t, 0, 0.45, 0, 1, ease.out), DIR = PI - 0.5; S.stage.cam([0.05, -0.32, 1.55 - 0.1 * push], [0, 0.0, 0], 30);
      const u = Math.max(0, t - 0.42) * 0.72; dance(R.b, t, u, -0.03, -0.05, { dir: DIR, len: 0.27, turn: 0.85 }); if (land < 1) { R.b.p.x += -0.3 * (1 - land); R.b.p.y = 0.3 * (1 - land); R.b.p.wings = 1; R.b.p.land = land; R.b.apply(); }
      [[-0.42, 0.1], [-0.36, -0.2], [0.36, -0.2], [0.42, 0.06]].forEach(([x, y], i) => stand(R.w[i], t, x, y, R.b.p.x, -R.b.p.z));
      const a0 = 0.55; if (t > a0) { const p0 = S.stage.project([0.13, 0.1, 0.05]), p1 = S.stage.project([0.215, 0.245, 0.05]); ui.arrow(S, t, { from: [p0[0], p0[1]], to: [p1[0], p1[1]], bend: 0.02, size: 100, t0: a0 }); const k = pop(t, a0 + 0.3, 0.35); S.ov.add((c) => { if (k > 0) treeIcon(c, p1[0] + 95, p1[1] - 75 + 6 * Math.sin(t * 3), 1.15 * k); }); }
      S.ov.label({ text: 'the waggle dance', x: 520, y: 190, size: 88, t, t0: 0.95 }); tr.raw(S, t, { text: 'bzz', at: [620, 760], t0: 0.5, t1: 1.5, size: 56, side: 'left' }); tr.fact(S, t, { kind: 'real', corner: 'tr', t0: -1 });
    },
    sfx: [[0, 'bee', { dur: 0.5 }], [0, 'swarm', { dur: 3.1, gain: -6 }], [0.45, 'bee', { dur: 0.6, pitch: 3 }], [0.55, 'scribble', { gain: -6 }], [0.95, 'pop'], [1.85, 'bee', { dur: 0.6, pitch: 3 }]],
    doc: { visual: 'Macro on the surface of the swarm. A scout lands and does the waggle dance: a straight, shaking run, a loop back, and again. A hand-drawn arrow extends the run towards a little icon of the hollow tree. Label: “the waggle dance”.', acting: 'She dances with total conviction; four bees turn their heads after her.', camera: 'Macro, almost frontal, slow push-in.', env: 'A living mat of honey-coloured bees.', audio: 'Short buzzing bursts on each run over the swarm hum.', transition: 'Cut to a comparison.' } },
  { id: '5.3d', start: T53d,
    build(S) { const g = comb(S, [[-0.42, 0.02, 0.26], [0.42, 0.02, 0.26]]); return { a: new Bee({ parent: g, scale: 1.6 }), b: new Bee({ parent: g, seed: 5, scale: 1.6 }), w: [0, 1, 2].map((i) => new Bee({ parent: g, seed: i + 9, scale: 1.4 })) }; },
    update(S, t, R) {
      const push = t / S.dur; S.stage.cam([0, -0.2, 1.78 - 0.06 * push], [0, -0.01, 0], 30);
      const stop = 0.8, u = t * 0.8; dance(R.a, t, u, -0.42, 0.0, { len: 0.24, turn: 0.75 });
      dance(R.b, t, Math.min(t, stop) * 1.5 + 0.3, 0.42, 0.0, { len: 0.13, turn: 0.9, dir: PI + 0.6 }); if (t > stop) { R.b.idle(t); R.b.p.yaw = lerp(R.b.p.yaw, 0.2, tw(t, stop, stop + 0.25)); R.b.p.waggle = 0; R.b.express('neutral'); R.b.p.smile = -0.2; R.b.p.headTilt = 0.25; R.b.apply(); }
      [[-0.68, -0.12], [-0.17, -0.14], [0.68, -0.1]].forEach(([x, y], i) => stand(R.w[i], t, x, y, i < 2 ? R.a.p.x : 0.42, i < 2 ? -R.a.p.z : 0));
      S.ov.add((c) => { c.fillStyle = '#fff'; c.fillRect(954, 0, 12, 1080); treeIcon(c, 180, 330, 1.0); boxIcon(c, 1740, 330, 1.0); });
      S.ov.label({ text: 'great spot', x: 510, y: 170, size: 92, t, t0: 0.12 }); S.ov.label({ text: 'meh spot', x: 1340, y: 170, size: 92, t, t0: 0.35 });
      bar(S, t, { x: 130, y: 900, w: 720, k: 0.08 + 0.92 * tw(t, 0.1, 1.65), text: 'dance', t0: 0.05 }); bar(S, t, { x: 1080, y: 900, w: 720, k: 0.08 + 0.14 * tw(t, 0.1, stop), text: 'dance', t0: 0.05, color: '#b9c0cc' });
    },
    sfx: [[0, 'swarm', { dur: 2.2, gain: -7 }], [0.05, 'bee', { dur: 1.9, pitch: 3, pan: -0.4 }], [0.05, 'bee', { dur: 0.75, pan: 0.5 }], [0.12, 'pop', { pan: -0.4 }], [0.35, 'pop', { pan: 0.4, pitch: -3 }]],
    doc: { visual: 'Split screen. Left, the scout for the hollow tree keeps dancing and her “dance” bar grows long (“great spot”). Right, the scout for the mailbox dances briefly and stops; her bar stays short (“meh spot”).', acting: 'One bee unstoppable; the other gives up and tilts her head.', camera: 'Frontal macro, locked split with a tiny push.', env: 'Two dance floors on the swarm.', audio: 'A long buzz on the left, a short one on the right.', transition: 'Cut on “More and more”.' } },
  { id: '5.3e', start: T53e,
    build(S) { const g = comb(S, [[0, -0.03, 0.42]]); return { a: new Bee({ parent: g, scale: 1.5 }), f: Array.from({ length: 11 }, (_, i) => new Bee({ parent: g, seed: i + 9, scale: 1.3 })) }; },
    update(S, t, R) {
      S.stage.cam([0, -0.25, 1.5 + 0.35 * tw(t, 0, S.dur, 0, 1, ease.out)], [0, 0.05, 0], 30); dance(R.a, t, t * 0.8, 0, -0.04, { len: 0.22, turn: 0.7 });
      const spots = [[-0.36, 0.12], [0.36, -0.02], [-0.3, -0.2], [0.3, 0.2], [-0.58, -0.04], [0.6, 0.1], [0.02, -0.29], [-0.55, 0.22], [0.55, -0.22], [-0.52, -0.27], [0.12, 0.3]];
      R.f.forEach((b, i) => { const q = i < 1 ? 0 : i < 4 ? 0.35 : 0.75 + (i - 4) * 0.07, k = tw(t, q, q + 0.3, 0, 1, ease.out), x = spots[i][0], y = spots[i][1] * 0.75 - 0.06; dance(b, t, t * 0.8 + i * 0.13, x, y, { len: 0.13, turn: 0.55 }); b.p.x = lerp(x * 1.9, b.p.x, k); b.p.y = 0.25 * (1 - k); if (k < 1) { b.p.wings = 1; b.p.land = k; } b.root.visible = k > 0; b.apply(); });
      const k = tw(t, 0.2, 1.5, 0, 1, ease.inOut); bar(S, t, { x: 110, y: 170, w: 760, k: 0.3 + 0.7 * k, text: 'hollow tree', t0: -1 }); bar(S, t, { x: 1050, y: 170 + 0, w: 420, k: 0.45 * (1 - k), text: 'mailbox', t0: -1, color: '#b9c0cc' });
    },
    sfx: [[0, 'swarm', { dur: 2.0 }], [0.0, 'bee', { dur: 1.9, pitch: 3 }], [0.35, 'pop', { gain: -8 }], [0.75, 'pop', { gain: -8, pitch: 2 }], [1.0, 'pop', { gain: -8, pitch: 4 }]],
    doc: { visual: 'Followers land and join the good dance: two bees, five, a dozen, all waggling the same way. Two tally bars: “hollow tree” fills, “mailbox” empties.', acting: 'The dancers fall into step like a very small flash mob.', camera: 'Macro, pulling back to make room for them.', env: 'The surface of the swarm.', audio: 'The swarm hum thickens.', transition: 'Cut wide on “the whole swarm agrees”.' } },
  { id: '5.3e2', start: T53e2,
    build(S) { const R = { env: orchard(S), tree: swarmTree(S, 1.6, 90) }; S.stage.light([0.45, 0.8, 0.55], [0, 0.9, 0], 4); R.home = treeHollow({ parent: S.scene, pos: [-2.0, 0, 0.1], rot: [0, 0.35, 0], scale: 1.35 }); R.cloud = swarmCloud({ parent: S.scene, n: 110, r: 0.75, size: 0.1 }); R.trail = swarmCloud({ parent: S.scene, n: 40, r: 0.5, size: 0.1, seed: 5 }); return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([0.5 - 0.5 * push, 1.35, 6.2 - 0.3 * push], [0.15 - 0.35 * push, 1.25, 0], 32); R.env(t);
      const lift = tw(t, 0.15, 0.7), go = tw(t, 0.5, 2.0, 0, 1, ease.inOut), go2 = tw(t, 0.7, 2.25, 0, 1, ease.inOut); R.tree.sw.update(t * 4); R.tree.sw.root.scale.setScalar(Math.max(0.001, 1 - lift)); R.tree.sw.root.visible = lift < 0.98;
      const at_ = (o, g) => { o.root.position.set(lerp(1.85, -1.5, g), 1.35 + 0.95 * Math.sin(g * PI) - 0.15 * g, 0.35 + 0.25 * g); o.root.scale.setScalar(Math.max(0.001, clamp(lift * 1.4) * (1 - 0.35 * g))); o.update(t * 1.6); }; at_(R.cloud, go); at_(R.trail, go2);
    },
    sfx: [[0, 'swarm', { dur: 2.2, gain: 3, pitch: 2 }], [0.3, 'whoosh', { gain: -8, dur: 1 }], [1.6, 'sparkle', { gain: -12 }]],
    doc: { visual: 'The whole swarm lifts off the branch as one glittering cloud and streams across the orchard to the hollow tree.', acting: 'A hundred bees, one decision.', camera: 'Wide shot, drifting with the cloud.', env: 'The sunny orchard; branch on the right, hollow tree on the left.', audio: 'Swarm hum rises and sweeps across.', transition: 'Hard cut to the twig.' } },
  { id: '5.3f', start: T53f,
    build(S) {
      const R = { env: orchard(S) }; S.stage.light([0.45, 0.8, 0.6], [0, 1.2, 0], 1.2); R.br = birdBranch({ parent: S.scene, pos: [0, 1.0, 0], len: 1.9 });
      const l = R.lec = group({ parent: S.scene, pos: [-0.3, 1.035, 0.02], rot: [0, 0.25, 0] }); mesh(geo.rbox(0.13, 0.17, 0.08, 0.012), toon(0xc98a4e), { parent: l, pos: [0, 0.085, 0] }); mesh(geo.rbox(0.17, 0.018, 0.12, 0.008), toon(0x9a6232), { parent: l, pos: [0, 0.18, 0.005], rot: [0.25, 0, 0] }); mesh(geo.cyl(0.005, 0.005, 0.09, 6), toon(0x33333f), { parent: l, pos: [0.04, 0.23, 0] }); mesh(geo.sphere(0.014), toon(0x33333f), { parent: l, pos: [0.04, 0.275, 0] }); mesh(geo.circle(0.035, 20), toon(0xffc83d), { parent: l, pos: [0, 0.095, 0.041], cast: false });
      const m = R.meg = group({ parent: S.scene, pos: [0.32, 1.12, 0.03], rot: [0.05, 0.75, 0] }); mesh(geo.cyl(0.085, 0.025, 0.19, 20), toon(0xe8453c), { parent: m, rot: [PI / 2, 0, 0] }); mesh(geo.torus(0.085, 0.011, 8, 24), toon(0xffffff), { parent: m, pos: [0, 0, 0.095] }); mesh(geo.circle(0.08, 24), toon(0x6a1a20), { parent: m, pos: [0, 0, 0.09], cast: false }); mesh(geo.rbox(0.025, 0.075, 0.03, 0.006), toon(0x33333f), { parent: m, pos: [0, -0.055, -0.03] });
      R.bee = new Bee({ parent: S.scene }); return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.05, 1.22, 1.85 - 0.1 * push], [0, 1.16, 0], 29); R.env(t);
      const a = pop(t, F3.boss - 0.05, 0.3), b = pop(t, F3.shout - 0.05, 0.3); R.lec.scale.setScalar(Math.max(0.001, a)); R.meg.scale.setScalar(Math.max(0.001, b));
      const e = R.bee, u = tw(t, 0.5, 2.0); e.reset(t).idle(t); e.p.x = lerp(-0.95, 0.95, u); e.p.y = 1.42 + 0.04 * Math.sin(t * 5); e.p.z = 0.1; e.p.yaw = 1.2 - 1.4 * bump(t, 0.9, 0.5); e.express('neutral'); e.apply();
      const l = S.stage.project([-0.3, 1.02, 0]), m = S.stage.project([0.32, 1.02, 0]); ui.tag(S, t, { text: 'not needed', x: l[0], y: 860, t0: F3.boss + 0.25, size: 56, rot: -0.04 }); ui.tag(S, t, { text: 'not needed', x: m[0], y: 860, t0: F3.shout + 0.25, size: 56, rot: 0.04 });
    },
    sfx: [[0, 'birds', { dur: 2.1, gain: -8 }], [F3.boss, 'pop', { pan: -0.3 }], [F3.boss + 0.25, 'pat', { pan: -0.3 }], [0.5, 'bee', { dur: 1.4 }], [F3.shout, 'pop', { pan: 0.3, pitch: 2 }], [F3.shout + 0.25, 'pat', { pan: 0.3 }]],
    doc: { visual: 'Two tiny props on a twig, unused: a bee-sized lectern and a bee-sized megaphone, each tagged “not needed”.', acting: 'A bee flies past, glances at them and carries on.', camera: 'Close-up, soft push-in.', env: 'Twig in front of the orchard.', audio: 'Birdsong, two small pops, one passing bee.', transition: 'Cut to the hollow tree.' } },
  { id: '5.3g', start: T53g,
    build: beesHome, update(S, t, R) { beesMoveIn(S, t, R, 0); },
    sfx: [[0, 'swarm', { dur: 1.7, gain: -4 }], [0, 'birds', { dur: 1.7, gain: -10 }]],
    doc: { visual: 'The bees move calmly into their hollow tree, in single file.', acting: 'No pushing; one waits at the entrance and nods the others in.', camera: 'Close on the knothole, gentle push-in.', env: 'Sunlit hollow tree in the orchard.', audio: 'A low, contented hum.', transition: 'Smash cut on “long before we”.' } },
  { id: '5.3g2', start: T53g2,
    build(S) {
      const R = { hall: grandHall(S, { banner: 'town meeting' }), mayor: cast('mayor'), gavel: P.gavel({ parent: S.scene, block: false }) }; S.scene.add(R.mayor.root); S.stage.light([-0.3, 0.75, 0.65], [0, 1, -4.6], 4.2);
      R.ppl = [cast('gary', { lod: 1 }), cast('aunt', { lod: 1 }), cast('dave', { lod: 1 }), cast('grandpa', { lod: 1 }), cast('mom', { lod: 1 })]; R.ppl.forEach((p) => S.scene.add(p.root));
      R.pap = Array.from({ length: 16 }, () => mesh(geo.plane(0.2, 0.27), toon(0xfffdf4, { side: THREE.DoubleSide, flat: 0.6 }), { parent: S.scene })); return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.2 + 0.02 * Math.sin(t * 31), 1.6 + 0.015 * Math.sin(t * 37), 0.9 - 0.4 * push], [0, 1.4, -5], 32);
      const m = R.mayor, hit = Math.pow(0.5 + 0.5 * Math.sin(t * 17), 2); m.reset(t).idle(t); m.p.y = 0.4; m.p.z = -6.95; m.p.scale = 1.15; m.mood([[0, 'angry']], t); m.p.open = 0.7; m.reach('R', [-0.42, 1.35 + 0.3 * (1 - hit), -6.35]); m.apply(); const w = m.handWorld('R'); R.gavel.position.set(w.x, w.y, w.z + 0.08); R.gavel.rotation.set(0, 0.3, 0.9 - 0.9 * hit);
      R.ppl.forEach((p, i) => { const x = [-1.75, -0.95, 1.0, 1.85, 0][i], z = [-3.9, -4.7, -4.7, -3.9, -3.1][i]; if (i === 4) { p.root.visible = false; return; } p.reset(t).idle(t); p.p.x = x; p.p.z = z; p.p.yaw = -Math.sign(x) * 0.95; p.mood([[0, i % 2 ? 'angry' : 'shock'], [0.6, 'angry']], t); p.p.open = 0.5 + 0.45 * Math.sin(t * 13 + i * 2); p.pose([[0, i % 2 ? 'raiseR' : 'up']], t); p.p.bounce += 0.05 * Math.abs(Math.sin(t * 9 + i)); p.apply(); });
      R.pap.forEach((q, i) => { const u = t * 1.1 + hash(i) * 2; q.position.set(-2.6 + 5.2 * hash(i + 5) + 0.3 * Math.sin(t * 4 + i), 0.9 + ((u * 0.9) % 2.2), -4.5 + 1.2 * hash(i + 9)); q.rotation.set(t * 5 + i, t * 3 + i * 2, i); });
    },
    sfx: [[0, 'crowd_gasp'], [0, 'murmur', { dur: 1.2, gain: 6 }], [0.05, 'bonk'], [0.42, 'bonk', { pitch: 1 }], [0.79, 'bonk', { pitch: 2 }], [0.3, 'rustle', { n: 2 }], [0.2, 'buzz', { gain: -14 }]],
    doc: { visual: 'A human town meeting: everybody shouts at once, papers fly, the mayor hammers his gavel.', acting: 'Raised fists, wide mouths, a purple-faced mayor.', camera: 'Handheld-style wide, shaking.', env: 'The grand hall with a “town meeting” banner.', audio: 'Uproar, gavel blows, rustling paper.', transition: 'Smash cut back to the quiet tree.' } },
  { id: '5.3g3', start: T53g3,
    build: beesHome, update(S, t, R) { beesMoveIn(S, t, R, 1); S.ov.label({ text: 'town meetings:', x: 1310, y: 165, size: 88, t, t0: 0.1 }); S.ov.label({ text: 'bees did it first', x: 1310, y: 280, size: 88, t, t0: 0.35 }); },
    sfx: [[0, 'swarm', { dur: 1.6, gain: -5 }], [0.1, 'pop'], [0.35, 'ding', { gain: -4 }]],
    doc: { visual: 'Back at the hollow tree: peace. The last bees go in. Label: “town meetings: bees did it first”.', acting: 'The doorkeeper bee looks at us, modestly proud, and follows the others inside.', camera: 'Slightly wider on the tree, slow push-in.', env: 'The hollow tree in afternoon sun.', audio: 'Contented hum, a small ding.', transition: 'Hard cut to Mango’s front door.' } },
];
function beesHome(S) { const R = { env: orchard(S) }; S.stage.light([0.4, 0.75, 0.75], [0, 0.95, 0.3], 1.8); R.tree = treeHollow({ parent: S.scene, pos: [0, 0, 0], h: 2.0, scale: 1.15 }); R.file = [0, 1, 2, 3, 4].map((i) => new Bee({ parent: S.scene, seed: i + 3, scale: 1.05 })); R.door = new Bee({ parent: S.scene, seed: 30, scale: 1.25 }); R.cloud = swarmCloud({ parent: S.scene, pos: [1.3, 1.6, -0.3], n: 26, r: 0.5, size: 0.08 }); return R; }
function beesMoveIn(S, t, R, last) {
  const push = tw(t, 0, S.dur, 0, 1, ease.out); if (last) S.stage.cam([0.45, 1.15, 2.95 - 0.15 * push], [0.42, 1.08, 0], 30); else S.stage.cam([0.2, 1.15, 2.2 - 0.12 * push], [0.14, 1.02, 0.2], 30); R.env(t); R.cloud.update(t); R.cloud.root.visible = !last;
  const H = V3(0, 0.99, 0.46);
  R.file.forEach((b, i) => { const u = (t * 0.55 + i / 5 + 0.1) % 1, s = 1 - u, on = !last || i < 4; b.reset(t).idle(t); b.p.x = H.x + 0.95 * s; b.p.y = H.y + 0.32 * Math.sin(s * 2.2) * s; b.p.z = H.z + 0.3 * s; b.p.yaw = lerp(-1.35, -2.6, tw(u, 0.7, 0.95)); b.p.scale = clamp((1 - u) / 0.12) * clamp(u / 0.08 + 0.2); b.root.visible = on; b.express('neutral'); b.apply(); });
  const d = R.door; d.reset(t).idle(t); d.p.x = -0.31; d.p.y = 1.02; d.p.z = 0.55; d.p.yaw = last ? lerp(0.9, 0.25, tw(t, 0.3, 0.5)) : 0.9; d.express(last && t > 0.4 ? 'proud' : 'happy'); d.p.headPitch = 0.2 * Math.abs(Math.sin(t * 5)) * (last ? 0 : 1); d.p.armL = last ? [0.021, -0.029, 0.022] : [0.034, -0.005 + 0.005 * Math.sin(t * 8), 0.02]; d.apply();
}

// ───────── 5.4 — the invoice ─────────
const T54b = at('5.4', "It's") - 0.12, T54c = at('5.4', 'Going') - 0.12;
const A4 = { ring: at('5.4', 'send') - T54a, msg: at('5.4', 'one') - T54a }, C4 = { ten: at('5.4', 'ten') - T54c, years: at('5.4', 'years') - T54c };
const LINES = [['apples', 'a lot'], ['almonds', 'a lot'], ['coffee', 'so much'], ['every flower you ever liked', 'yes']];
const PORCH = [-1.2, 0.24, 0.5], BELL = [-0.5, 1.12, 0.1];
function envelope(parent, w = 0.2) { const g = group({ parent }), h = w * 0.64; const tx = canvasTex(256, 164, (c, W, H) => { c.fillStyle = '#fff4d8'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9a868'; c.lineWidth = 7; c.strokeRect(3, 3, W - 6, H - 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(W / 2, H * 0.58); c.lineTo(W, 0); c.stroke(); c.fillStyle = '#e8453c'; c.beginPath(); c.arc(W / 2, H * 0.56, 25, 0, 7); c.fill(); }); mesh(geo.box(w, h, 0.012), toon(0xfff4d8), { parent: g }); mesh(geo.plane(w, h), toon(0xffffff, { map: tx.tex, flat: 0.8, rim: 0 }), { parent: g, pos: [0, 0, 0.008], cast: false }); return g; }
/** a paper ribbon along a poly-line; show(u) reveals the first part */
function ribbon(S, pts, w) {
  const cv = new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)), false, 'centripetal'), n = 260, L = cv.getLength(), pos = [], uv = [], idx = [], P_ = []; let run = 0, prev = null;
  for (let i = 0; i <= n; i++) { const u = Math.pow(i / n, 1.6), p = cv.getPoint(u), q = cv.getPoint(Math.min(1, u + 0.002)), o = cv.getPoint(Math.max(0, u - 0.002)), d = q.sub(o); let s = V3(-d.z, 0, d.x); s = s.lengthSq() < 1e-9 ? V3(-1, 0, 0) : s.normalize(); if (prev) run += p.distanceTo(prev); prev = p.clone(); P_.push(p); for (const k of [-1, 1]) { pos.push(p.x + s.x * k * w / 2, p.y, p.z + s.z * k * w / 2); uv.push(k > 0 ? 1 : 0, -run / 1.1); } if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const tex = canvasTex(256, 512, (c, W, H) => { c.fillStyle = PAPER; c.fillRect(0, 0, W, H); for (let r = 0; r < 8; r++) { const y = 24 + r * 64; txt(c, ['apples', 'pears', 'plums', 'coffee', 'cherries', 'almonds', 'apples', 'melons'][r], 16, y, 30, INK, 'left', 800); c.fillStyle = '#e8453c'; c.fillRect(W - 60, y - 6, 44, 12); c.fillStyle = 'rgba(29,20,32,0.2)'; c.fillRect(12, y + 26, W - 24, 3); } }, { repeat: true });
  const m = mesh(g, toon(0xffffff, { map: tex.tex, flat: 0.75, rim: 0, side: THREE.DoubleSide }), { parent: S.scene }); m.frustumCulled = false; const roll = mesh(geo.cyl(0.09, 0.09, w + 0.02, 18), toon(0xfff8ea), { parent: S.scene });
  return (u) => { const k = Math.round(clamp(u) * n); g.setDrawRange(0, k * 6); const p = P_[k], q = P_[Math.min(n, k + 1)], o = P_[Math.max(0, k - 1)]; roll.position.set(p.x, p.y + 0.08, p.z); roll.rotation.set(0, Math.atan2(q.x - o.x, q.z - o.z), PI / 2, 'YXZ'); roll.visible = u > 0 && u < 1; };
}
const s54 = [
  { id: '5.4a', start: T54a,
    build(S) {
      const R = { set: city.mangoStreet(S, {}), m: cast('mango'), bee: new Bee({ parent: S.scene, scale: 2.4 }) }; S.scene.add(R.m.root); S.stage.light([0.4, 0.75, 0.7], [-0.9, 1, 0.6], 3); R.env = envelope(S.scene, 0.24);
      const b = group({ parent: S.scene, pos: BELL }); mesh(geo.rbox(0.13, 0.2, 0.04, 0.02), toon(0xffffff), { parent: b }); R.btn = mesh(geo.cyl(0.04, 0.04, 0.04, 20), toon(0xffc83d, { spec: 0.5 }), { parent: b, pos: [0, 0, 0.03], rot: [PI / 2, 0, 0] }); return R;
    },
    update(S, t, R) {
      const A = A4, push = tw(t, 0, S.dur, 0, 1, ease.inOut), open = tw(t, A.ring + 0.5, A.ring + 0.85, 0, 1, ease.outBack); S.stage.cam([-0.45 + 0.05 * push, 1.35, 4.5 - 0.5 * push], [-0.85, 1.18, 0.3], 30); R.set.update(t); R.set.house.setOpen(open);
      const b = R.bee, a1 = tw(t, 0.1, A.ring - 0.35, 0, 1, ease.out), press = bump(t, A.ring - 0.16, 0.32), off = tw(t, A.ring + 0.15, A.ring + 0.75, 0, 1, ease.inOut); b.reset(t).idle(t);
      b.p.x = lerp(lerp(1.5, -0.24, a1), -0.22, off) - 0.1 * press; b.p.y = lerp(lerp(1.9, 1.14, a1), 1.12, off); b.p.z = lerp(lerp(2.0, 0.42, a1), 0.95, off); b.p.yaw = lerp(lerp(-1.1, -1.9, a1), -0.75, off); b.express(t > A.msg ? 'determined' : 'neutral'); b.p.pitch = 0.1 * press;
      const give = tw(t, A.msg - 0.3, A.msg, 0, 1, ease.outBack); b.p.armL = [0.012, -0.03, 0.036 + 0.004 * give]; b.p.armR = [-0.012, -0.03, 0.036 + 0.004 * give]; b.apply();
      const h = V3(0, -0.07 + 0.02 * give, 0.13 + 0.1 * give).applyAxisAngle(V3(0, 1, 0), b.p.yaw); R.env.position.set(b.root.position.x + h.x, b.p.y + h.y - 0.05, b.p.z + h.z); R.env.rotation.set(-0.1, b.p.yaw + (off > 0.5 ? 0.5 : 0), 0); R.btn.position.z = 0.03 - 0.02 * press;
      const m = R.m, up = tw(t, A.ring + 0.6, A.ring + 1.05); m.reset(t).idle(t); m.p.x = PORCH[0] - 0.05; m.p.y = PORCH[1]; m.p.z = lerp(-0.5, 0.42, up); m.p.yaw = 0.3; m.root.visible = open > 0.05; if (up > 0 && up < 1) m.walk(up * 1.5, 1);
      m.mood([[0, 'neutral'], [A.ring + 1.1, 'confused'], [A.ring + 1.45, 'surprise'], [A.msg + 0.05, 'wow'], [A.msg + 0.5, 'hopeful']], t); m.p.headYaw = kf(t, [[A.ring + 0.9, 0], [A.ring + 1.1, -0.4], [A.ring + 1.3, -0.35], [A.ring + 1.5, 0.25]]); m.p.lookX = kf(t, [[A.ring + 0.9, 0], [A.ring + 1.05, -0.9], [A.ring + 1.3, -0.8], [A.ring + 1.45, 0.8]]); if (t > A.msg) { const k = tw(t, A.msg, A.msg + 0.3, 0, 1, ease.out), e = R.env.position; m.reach('L', [lerp(-0.85, e.x - 0.14, k), lerp(0.7, e.y - 0.02, k), lerp(0.75, e.z, k)]); } m.apply();
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.2 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.1, 'bee', { dur: 4.2, pan: 0.2 }], [A4.ring, 'ding'], [A4.ring + 0.18, 'ding', { pitch: -4 }], [A4.ring + 0.5, 'door_open'], [A4.ring + 0.75, 'footstep', { n: 2 }], [A4.msg - 0.2, 'paper', { gain: -4 }]],
    doc: { visual: 'Mango’s front door. A single bee hovers at eye level with an envelope in her front legs and presses the doorbell. Mango opens, looks over her, then finds her – and the envelope is held out. Pill: “made up (for now)”.', acting: 'The bee is a small official on duty; Mango goes from puzzled to charmed.', camera: 'Medium shot on the door, slow push-in.', env: 'Mango’s porch in the morning.', audio: 'One bee, a doorbell, the door.', transition: 'Cut to the letter.' } },
  { id: '5.4b', start: T54b,
    build(S) { const R = { set: city.mangoStreet(S, {}) }; S.stage.light([0.4, 0.75, 0.7], [-1.2, 1, 1], 1.5); R.g = group({ parent: S.scene, pos: [-1.2, 1.3, 1.5] }); R.tex = canvasTex(720, 920, () => {}, { dynamic: true }); mesh(geo.plane(0.94, 1.2), toon(0xffffff, { map: R.tex.tex, flat: 0.9, rim: 0 }), { parent: R.g, cast: false }); mesh(geo.plane(0.94, 1.2), toon(0xf4ead6), { parent: R.g, pos: [0, 0, -0.004] });
      R.th = [-1, 1].map((s) => { const h = group({ parent: R.g, pos: [s * 0.51, 0.16, 0.02], rot: [0, 0, s * 0.95] }); mesh(geo.sphere(0.13, 20, 14), toon(0xff8a2b), { parent: h, pos: [0, -0.1, -0.06], scale: [1, 1.1, 0.7] }); mesh(geo.capsule(0.05, 0.11), toon(0xff8a2b), { parent: h, pos: [0, 0.02, 0.03] }); return h; }); return R; },
    update(S, t, R) {
      const push = t / S.dur; R.set.update(t); S.stage.cam([-1.2, 1.3, 4.25 - 0.15 * push], [-1.2, 1.27, 1.5], 28); R.g.rotation.set(-0.04, 0.03 * Math.sin(t * 1.3), 0.012 * Math.sin(t * 2) + 0.01); R.g.position.y = 1.28 - 1.1 * (1 - tw(t, 0, 0.28, 0, 1, ease.outBack));
      const n = [0.35, 0.7, 1.05, 1.4].filter((q) => t > q).length; R.tex.redraw((c, w, h) => tr.drawInvoice(c, w, h, { from: 'the bees', to: 'humanity', lines: LINES.map((l, i) => (i < n ? l : ['', ''])), total: t > 1.85 ? 'see below' : '' }));
    },
    sfx: [[0, 'paper'], ...[0.35, 0.7, 1.05, 1.4].map((q, i) => [q, 'type_on', { gain: -6, pitch: i }]), [1.85, 'ding', { gain: -5 }]],
    doc: { visual: 'Insert: an invoice in Mango’s hands. From: the bees. To: humanity. Lines appear one by one: apples, almonds, coffee, every flower you ever liked. Total: “see below”.', acting: 'His thumbs hold the paper a little tighter with every line.', camera: 'Point-of-view insert, slow push-in.', env: 'The porch out of focus behind the paper.', audio: 'Paper, typewriter ticks, one ding.', transition: 'Cut wide on “Going back”.' } },
  { id: '5.4c', start: T54c, end: END_T,
    build(S) {
      const R = { set: city.mangoStreet(S, {}), m: cast('mango'), bee: new Bee({ parent: S.scene, scale: 2.6 }) }; S.scene.add(R.m.root); R.set.house.setOpen(1); S.stage.light([0.3, 0.75, 0.7], [0, 0.8, 3], 6);
      const X = -1.2; R.rib = ribbon(S, [[X, 1.0, 1.02], [X, 0.62, 1.16], [X, 0.3, 1.3], [X, 0.08, 1.75], [X, 0.07, 2.6], [X, 0.07, 3.8], [X + 0.2, 0.09, 4.9], [X + 1.2, 0.12, 5.6], [X + 3, 0.12, 5.75], [7, 0.12, 5.5], [16, 0.12, 4.0], [32, 0.2, -1.5], [60, 0.35, -10]], 0.5); return R;
    },
    update(S, t, R) {
      const pull = tw(t, 0, 1.5, 0, 1, ease.inOut); S.stage.cam([lerp(-2.0, -3.5, pull), lerp(1.5, 2.5, pull), lerp(4.4, 8.4, pull)], [lerp(-1.1, 1.2, pull), lerp(1.1, 1.05, pull), lerp(0.8, 3.3, pull)], lerp(30, 42, pull)); R.set.update(t); R.rib(tw(t, 0.05, C4.years + 0.1, 0.02, 1, ease.inOut));
      const m = R.m, tot = C4.years - 0.2; m.reset(t).idle(t); m.p.x = -1.2; m.p.y = 0.24; m.p.z = 0.62; m.p.yaw = -0.08; m.mood([[0, 'confused'], [0.45, 'surprise'], [C4.ten + 0.1, 'shock'], [tot + 0.5, 'deadpan']], t); m.p.handWorldL = [-1.0, 1.0, 1.0]; m.p.handWorldR = [-1.4, 1.0, 1.0];
      m.p.lookX = kf(t, [[0, 0], [0.4, 0], [C4.years, 0.95], [tot + 0.8, 0.9], [tot + 1.0, 0]]); m.p.lookY = -0.4; m.p.headYaw = 0.3 * tw(t, 0.4, C4.years) - 0.3 * tw(t, tot + 0.8, tot + 1); const tw_ = t > tot + 0.9 ? Math.max(0, Math.sin((t - tot - 0.9) * 24)) * 0.55 : 0; m.p.blink = tw_ > 0.05 ? tw_ : -1; m.p.headRoll += 0.03 * tw_; m.apply();
      const b = R.bee, tap = t > 1.4 ? Math.abs(Math.sin((t - 1.4) * 10)) : 0; b.reset(t).idle(t, 0.3); b.p.x = -0.15; b.p.y = 1.235 + 0.018 * tap; b.p.z = 4.42; b.p.yaw = -0.45; b.p.land = 1; b.p.wings = 0; b.express('annoyed'); b.p.roll = 0.07 * tap; b.p.armL = [0.026, -0.014, 0.012]; b.p.armR = [-0.026, -0.014, 0.012]; b.apply();
      card(S, t, { x: 1110, y: 200, w: 720, h: 230, rot: -0.02, t0: tot, draw: (c) => { txt(c, 'total', 44, 62, 50, '#7a6f66', 'left', 800); c.fillStyle = 'rgba(255,209,102,0.7)'; c.fillRect(30, 104, 660, 92); txt(c, 'please sit down.', 360, 152, 78); } });
      ui.stamp(S, t, { text: 'net 30 days', x: 1290, y: 375, t0: tot + 0.62, size: 78, color: '#e8453c', rot: -0.08 });
    },
    sfx: [[0.05, 'paper'], [0.1, 'printer', { gain: -8 }], [0.3, 'whoosh', { gain: -6 }], [C4.years - 0.2, 'impact', { gain: -8 }], [C4.years + 0.56, 'stamp'], [1.4, 'tick', { n: 4, gain: -2 }], [C4.years + 0.72, 'squeak', { gain: -6 }]],
    doc: { visual: 'The invoice unrolls out of Mango’s hands, down the steps, along the path, round the corner and down the street to the horizon. The total: “please sit down.” A red stamp: “net 30 days”. The bee waits on the mailbox.', acting: 'Mango follows the paper with his eyes until he runs out of street; then deadpan, one eye twitching. The bee, hands on hips, taps a foot.', camera: 'From a medium shot, pulling back and up to the wide street.', env: 'Mango’s street, morning sun.', audio: 'Rolling paper, a deep hit on the total, a stamp, an impatient tapping.', transition: 'The paper runs on; cut to the next idea.' } },
];
export const shots = [...s51, ...s52, ...s53, ...s54];
export const END = END_T;
