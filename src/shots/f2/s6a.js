// SECTION 6 (first part) · beats 6.1 – 6.3 · ten years later: signs in Pigeon, green bridges, the ocean's complaints department
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow, V3 } from '../../engine/core.js';
import { at, bs, section } from '../../engine/timeline2.js';
import { cast, extra } from '../../engine/cast.js';
import { Dog, Pigeon } from '../../engine/animals.js';
import { Deer, Raccoon, Squirrel, acorn } from '../../engine/wild.js';
import { Whale, Octopus, Goldfish, underwater, seaSurface, researchBoat, cargoShip, buoy, school } from '../../engine/sea.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as city from '../../engine/city.js';
import * as N from '../../engine/nature.js';
import * as props from '../../engine/props.js';
import * as petkit from '../../engine/petkit.js';

const PI = Math.PI, INK = '#141a33', FONT = 'Inter, sans-serif', W = 1920, H = 1080;
const START = section(6).sting.end, END_T = bs('6.4') - 0.3;

// ───────── small helpers ─────────
const mango = () => cast('mango', { acc: ['scarf'] });
const biscuit = (o) => new Dog({ ...o });     // the same Biscuit as in every other part (the rig has no greying muzzle; Mango's scarf carries the ten years)
const push = (S, t) => tw(t, 0, S.dur, 0, 1, ease.out);
/** a painted board: rounded panel + picture on the front; draw(ctx, w, h) */
function board(w, h, draw, o = {}) {
  const g = group({ parent: o.parent, pos: o.pos, rot: o.rot }), px = o.px ?? 512, ct = canvasTex(px, Math.round(px * h / w), draw, { dynamic: true });
  mesh(geo.rbox(w + 0.06, h + 0.06, 0.06, 0.028), toon(o.frame ?? 0xfffaf0), { parent: g });
  mesh(geo.plane(w, h), toon(0xffffff, { map: ct.tex, flat: 0.85, rim: 0 }), { parent: g, pos: [0, 0, 0.032], cast: false });
  g.paint = (fn) => ct.redraw(fn); return g;
}
/** centred bold lines on a colour */
const lines = (txt, bg, fg = '#ffffff', edge = '#ffffff') => (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = edge; c.lineWidth = w * 0.014; c.beginPath(); c.roundRect(w * 0.022, w * 0.022, w * 0.956, h - w * 0.044, w * 0.03); c.stroke();
  const L = txt.split('\n'); let s = h * 0.72 / L.length; c.font = `900 ${s}px ${FONT}`; const m = Math.max(...L.map((l) => c.measureText(l).width)); if (m > w * 0.86) { s *= w * 0.86 / m; c.font = `900 ${s}px ${FONT}`; }
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; L.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * s * 1.08));
};
const pigeonese = (bg, seed) => (c, w, h) => { lines('', bg)(c, w, h); tr.pigeonScript(c, w * 0.09, h * 0.27, w * 0.84, h * 0.46, seed, '#ffd75e'); };
const post = (parent, x, z, h, col = 0x5b6680) => mesh(geo.cyl(0.035, 0.045, h, 10), toon(col), { parent, pos: [x, h / 2, z] });
const made = (S, t, t0 = 0.2, t1 = 1e9) => tr.fact(S, t, { kind: 'made', corner: 'tr', t0, t1 });
const real = (S, t, t0 = 0.2, t1 = 1e9, text) => tr.fact(S, t, { kind: 'real', corner: 'tr', t0, t1, ...(text ? { text } : {}) });

// ───────── 6.1 — “Now jump ahead ten years… One of them is Pigeon.” ─────────
const T61a = START, T61b = at('6.1', 'You step') - 0.12, T61c = at('6.1', 'They come') - 0.12, T61d = at('6.1', 'One of') - 0.12, T62a = bs('6.2') - 0.14;
const A = { jump: at('6.1', 'jump') - T61a, ten: at('6.1', 'ten') - T61a };
const B = { step: at('6.1', 'step') - T61b, first: at('6.1', 'first') - T61b, is: at('6.1', 'is...') - T61b, signs: at('6.1', 'signs') - T61b };
const C = { four: at('6.1', 'four') - T61c, lang: at('6.1', 'languages') - T61c };
const D = { pig: at('6.1', 'Pigeon') - T61d }; D.p1 = D.pig + 0.55; D.p2 = D.p1 + 0.24;

function frontYard(S, signs = true) {
  const R = { set: city.mangoStreet(S, { time: 'day' }), m: mango(), d: biscuit({ parent: S.scene }) }; S.scene.add(R.m.root);
  R.tree = city.tree({ parent: S.scene, pos: [0.95, 0, 1.5], seed: 3 });
  R.signs = [];
  const add = (w, h, draw, pos, o = {}) => { const b = board(w, h, draw, { parent: S.scene, pos, frame: o.frame, rot: o.rot }); b.k = o.k ?? 0; R.signs.push(b); return b; };
  if (!signs) return R;
  const sc = S.scene, blue = '#3554d1', green = '#2f9e62', coral = '#e8604c', plum = '#7a4fc0';
  // lamp posts of the front path: people height + dog height
  for (const [x, z, h] of [[-3.1, 2.6, 2.1], [0.55, 3.1, 2.1], [2.5, 2.4, 2.1]]) post(sc, x, z, h);
  add(1.12, 0.5, lines('mind\nthe hedgehogs', blue), [-3.1, 1.72, 2.66], { k: 0 }); add(1.1, 0.42, lines('bees: keep left', green), [2.5, 1.75, 2.46], { k: 1 }); add(0.86, 0.36, lines('people →', plum), [0.55, 1.78, 3.16], { k: 2 });
  add(0.8, 0.3, lines('sniff here', coral), [-3.1, 0.42, 2.66], { k: 3 }); add(0.74, 0.3, lines('good dogs →', coral), [0.55, 0.42, 3.16], { k: 4 }); add(0.8, 0.3, lines('no digging', coral), [2.5, 0.68, 2.46], { k: 5 });
  // bird height: clipped to the wire
  const f = [-6.4, 3.32, 2.2], q = [5.2, 3.32, 2.2]; city.powerLine({ parent: sc, from: f, to: q, sag: 0.16, r: 0.022 });
  [[-3.9, pigeonese('#3554d1', 2)], [-2.35, lines('seat taken', '#2f9e62')], [0.15, pigeonese('#e8604c', 5)], [1.75, lines('no singing\nbefore 5', '#7a4fc0')]].forEach(([x, dr], i) => { const u = (x - f[0]) / (q[0] - f[0]); add(1.0, 0.36, dr, [x, 3.32 - 0.64 * u * (1 - u) - 0.24, 2.2], { k: 6 + i }); });
  R.pg = [new Pigeon({ parent: sc, pos: [-0.85, 3.17, 2.2] }), new Pigeon({ parent: sc, pos: [2.65, 3.21, 2.2], seed: 4 })];
  return R;
}
/** the welcome sign: all four hundred languages scroll by, the last line is Pigeon. scroll 0..1; fix = number of pecked corrections */
const WELCOME = ['welcome', 'bienvenue', 'willkommen', 'bienvenido', 'benvenuti', 'bem-vindos', 'welkom', 'velkommen', 'witamy', 'tervetuloa', 'karibu', 'aloha', 'hoş geldiniz', 'selamat datang', 'välkommen', 'croeso', 'vítejte', 'fàilte'];
const paintWelcome = (scroll, fix = 0, hot = 0) => (c, w, h) => {
  c.fillStyle = '#3554d1'; c.fillRect(0, 0, w, h); const rh = h / 5.1, y0 = rh * 0.05 - scroll * (WELCOME.length + 1 - 5) * rh;
  WELCOME.forEach((s, i) => { const y = y0 + (i + 0.5) * rh; if (y < -rh || y > h + rh) return; c.font = `900 ${rh * (i ? 0.62 : 0.76)}px ${FONT}`; c.fillStyle = i % 2 ? '#cfdcff' : '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, w / 2, y); });
  const yp = y0 + WELCOME.length * rh; if (yp < h) {
    c.fillStyle = `rgba(20,26,51,${0.35 + 0.25 * hot})`; c.fillRect(0, yp, w, rh * 1.05); tr.pigeonScript(c, w * 0.07, yp + rh * 0.2, w * 0.66, rh * 0.6, 3, '#ffd75e');
    c.fillStyle = c.strokeStyle = '#ff7a66'; c.lineWidth = rh * 0.075; c.lineCap = 'round';
    for (let i = 0; i < fix; i++) { const x = w * (0.775 + 0.08 * i), y = yp + rh * 0.66; for (const a of [-0.6, 0, 0.6]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * rh * 0.36, y - Math.cos(a) * rh * 0.36); c.stroke(); } }
  }
  c.strokeStyle = '#ffffff'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
};
const SX = 0.95, SY = 1.62, SW = 2.7, SH = 2.3;
function signStreet(S) {
  const R = { set: city.street(S, { time: 'day', smileys: false, traffic: 1, future: 0.7 }), m: mango(), d: biscuit({ parent: S.scene }), pg: new Pigeon({ parent: S.scene, scale: 1.35 }) }; S.scene.add(R.m.root);
  R.sign = board(SW, SH, paintWelcome(0), { parent: S.scene, pos: [SX, SY, 0.35], px: 820 });
  for (const x of [-1, 1]) post(S.scene, SX + x * (SW / 2 - 0.25), 0.27, 1.0);
  mesh(geo.rbox(SW + 0.3, 0.07, 0.5, 0.03), toon(0xffc83d), { parent: S.scene, pos: [SX, SY - SH / 2 - 0.07, 0.56] });       // the ledge the pigeon reads from
  S.stage.light([0.45, 0.7, 0.75], [0.3, 1, 0.4], 4); return R;
}

const s61 = [
  { id: '6.1a', start: T61a,
    build(S) { const R = frontYard(S, false); R.m.root.visible = false; R.d.rig ? (R.d.root.visible = false) : 0;
      R.pages = Array.from({ length: 13 }, (_, i) => { const n = Math.min(10, 1 + Math.floor(i * 0.8)); return board(0.62, 0.72, (c, w, h) => { c.fillStyle = '#fffbf2'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8453c'; c.fillRect(0, 0, w, h * 0.24); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `900 ${h * 0.15}px ${FONT}`; c.fillText('year', w / 2, h * 0.13); c.fillStyle = INK; c.font = `900 ${h * 0.56}px ${FONT}`; c.fillText(String(n), w / 2, h * 0.64); }, { parent: S.scene, px: 256 }); });
      return R; },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([0.4 - 0.25 * p, 1.65, 8.4 - 0.8 * p], [-0.72, 1.5, 0.4], 36);
      R.set.update(t * 2 + 1); R.set.house.setOpen(0);
      const grow = tw(t, A.jump - 0.1, 1.45, 0, 1, ease.inOut); R.tree.scale.setScalar(0.24 + 1.0 * grow + 0.05 * wobble(t, 1.45, 5, 6)); R.tree.rotation.z = 0.05 * Math.sin(t * 9) * (1 - grow);
      R.pages.forEach((g, i) => { const t0 = 0.02 + i * 0.095, u = (t - t0) / 0.72; g.visible = u > 0 && u < 1; if (!g.visible) return;
        g.position.copy(S.stage.screenToWorld(lerp(-280, 2200, u), 330 + 330 * hash(i * 3.7) + 180 * Math.sin(u * PI + i), 2.6 + 1.1 * hash(i + 2))); g.rotation.set(0.5 * Math.sin(u * 5 + i), 0.7 * Math.cos(u * 4 + i * 2), 0.5 * Math.sin(u * 3 + i * 1.7)); });
      ui.lowerThird(S, t, { name: '10 years later', t0: A.ten - 0.1, y: 850 });
      made(S, t, 0.25);
    },
    sfx: [[0, 'whoosh'], [0.1, 'rewind', { pitch: 5, gain: -4 }], [0.5, 'paper', { gain: -5 }], [0.9, 'paper', { gain: -5, pan: 0.3 }], [1.4, 'boing', { gain: -9, pitch: 4 }], [A.ten - 0.05, 'pop']],
    doc: { visual: 'Mango’s front door again. Calendar pages numbered year 1 to year 10 whirl past the lens while a sapling beside the path shoots up into a full tree. Title: “10 years later”; pill: “made up (for now)”.', acting: 'The tree does the acting: it stretches, wobbles and settles.', camera: 'Wide on the house front, slow push-in.', env: 'Candy-coloured street, morning sun, flower boxes.', audio: 'High-speed tape rewind, fluttering paper, a small boing as the tree settles, birds.', transition: 'Out of the chapter card; hard cut to the opening door.' } },
  { id: '6.1b', start: T61b, build: (S) => frontYard(S),
    update(S, t, R) {
      const back = tw(t, B.first - 0.25, B.is + 0.35, 0, 1, ease.inOut), p = push(S, t);
      S.stage.cam([lerp(-2.0, -0.4, back), lerp(1.3, 2.0, back), lerp(6.0, 10.1, back) - 0.25 * p], [lerp(-1.2, -0.3, back), lerp(1.1, 1.72, back), 0.8], 35);
      R.set.update(t + 6); R.set.house.setOpen(tw(t, 0, 0.4, 0, 1, ease.outBack)); R.tree.scale.setScalar(1.22);
      const m = R.m, d = R.d, up = B.is + 0.1;
      m.reset(t).idle(t); m.walkBetween(t, 0.2, 1.45, [-1.2, -0.3], [-1.45, 2.3], { cycles: 3 }); m.p.y = 0.24 * (1 - tw(t, 0.75, 1.0, 0, 1));
      m.p.yaw = t > 1.4 ? 0.05 : m.p.yaw;
      m.mood([[0, 'pleased'], [B.first, 'happy'], [B.is - 0.1, 'confused'], [B.signs - 0.6, 'surprise'], [B.signs, 'wow']], t); m.pose([[0, 'rest'], [B.signs - 0.05, 'armsWide']], t);
      if (t > B.first) m.lookAt(kf(t, [[B.first, [-3.1, 1.7, 5]], [B.is, [-3.1, 1.7, 5]], [B.is + 0.25, [2.5, 1.7, 5]], [B.signs - 0.3, [2.5, 1.7, 5]], [B.signs - 0.05, [-0.6, 4.6, 6]]]));
      m.apply();
      d.reset(t).idle(t); const w = tw(t, 0.7, 1.95, 0, 1, ease.inOut); d.p.x = lerp(-1.2, -2.0, w); d.p.z = lerp(-0.3, 2.9, w); d.p.y = 0.24 * (1 - tw(t, 1.0, 1.3, 0, 1)); d.p.yaw = w < 1 ? -0.3 : -0.5; if (w > 0 && w < 1) d.walk(w * 9, 1);
      d.p.tail = 1.5; d.express(t > up ? 'excited' : 'happy'); if (t > up) { d.p.headYaw = -0.35 + 0.6 * tw(t, B.signs, B.signs + 0.3, 0, 1); d.p.headPitch = 0.05; } d.p.y += 0.1 * bump(t, B.signs, 0.35); d.apply();
      R.signs.forEach((g) => { const t0 = B.first + 0.45 + 0.13 * g.k, k = Math.max(0.001, pop(t, t0, 0.3)); g.scale.setScalar(k); g.rotation.z = 0.12 * wobble(t, t0 + 0.1, 3, 3) + 0.01 * Math.sin(t * 2 + g.k); });
      R.pg.forEach((g, i) => { g.reset(t + i).idle(t + i); g.p.headTilt = 0.3 * bump(t, B.signs + i * 0.2, 0.6); g.apply(); });
      made(S, t, -1);
    },
    sfx: [[0, 'door_open'], [0.1, 'birds', { dur: 4, gain: -6 }], [0.45, 'footstep', { n: 3, gain: -5 }], ...[0, 2, 4, 6, 8].map((k) => [B.first + 0.45 + 0.13 * k, 'pop', { pitch: k, gain: -7, pan: (k % 3 - 1) * 0.4 }]), [B.signs, 'bark', { gain: -9 }]],
    doc: { visual: 'Mango (now in a scarf) and an older Biscuit step out of the door – and there are signs everywhere, at three heights: people height, knee-high for dogs, and clipped to the overhead wire for birds, some of them in little footprints.', acting: 'Contented stroll, a confused look left and right, then a wow with both arms wide; Biscuit goes straight for the dog-height sign, tail going.', camera: 'Starts tight on the porch, then pulls back and up as the signs pop in.', env: 'Front yard, lamp posts, overhead wire with two pigeons.', audio: 'Door, steps, a rising run of pops, a bark.', transition: 'Hard cut on “They” to the biggest sign.' } },
  { id: '6.1c', start: T61c, build: signStreet,
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([0.15 + 0.1 * p, 1.5, 6.6 - 0.45 * p], [0.12, 1.42, 0.3], 32); R.set.update(t);
      const sc = tw(t, 0.15, S.dur - 0.15, 0, 0.92, ease.inOut); R.sign.paint(paintWelcome(sc));
      const m = R.m, d = R.d; m.reset(t).idle(t); m.p.x = -1.25; m.p.z = 0.75; m.p.yaw = 0.75; m.mood([[0, 'surprise'], [C.four, 'wow'], [C.lang + 0.3, 'dizzy']], t); m.pose([[0, 'rest'], [C.four, 'cheeks']], t);
      m.lookAt([SX, 2.4 - 1.4 * ((t * 1.7) % 1), 0.9]); m.apply();
      d.reset(t).idle(t); d.p.x = -0.62; d.p.z = 1.35; d.p.yaw = 0.95; d.p.sit = 1; d.express('confused'); d.p.headPitch = -0.2 + 0.1 * Math.sin(t * 9); d.apply(); R.pg.root.visible = false;
      ui.counter(S, t, { x: 450, y: 170, from: 2, to: 400, t0: 0.25, t1: C.lang + 0.15, size: 80, prefix: 'languages: ', tIn: 0.05 });
    },
    sfx: [[0, 'swish'], [0.2, 'type_on', { gain: -4 }], [0.75, 'type_on', { gain: -4 }], [1.3, 'type_on', { gain: -5 }], [C.lang + 0.15, 'ding', { gain: -5 }]],
    doc: { visual: 'One huge blue street sign: “welcome / bienvenue / willkommen / bienvenido…” scrolls and scrolls. A counter races up to “languages: 400”.', acting: 'Mango reads down, up, down, hands on his cheeks, until he is dizzy; Biscuit nods along with the scrolling, head tilted.', camera: 'Medium shot, gentle push-in.', env: 'A greener high street with flower boxes and roof gardens.', audio: 'Ratcheting text ticks, a ding on 400.', transition: 'Cut in on “One of them”.' } },
  { id: '6.1d', start: T61d, build: signStreet,
    update(S, t, R) {
      const tilt = tw(t, 0.02, D.pig - 0.1, 0, 1, ease.inOut), p = push(S, t); R.set.update(t + 3); R.m.root.visible = false; R.d.root.visible = false;
      S.stage.cam([SX + 0.25, lerp(1.6, 0.92, tilt), 3.35 - 0.25 * p], [SX + 0.2, lerp(1.75, 0.84, tilt), 0.4], 27);
      const pk = Math.max(bump(t, D.p1 - 0.1, 0.2), bump(t, D.p2 - 0.1, 0.2));
      R.sign.paint(paintWelcome(1, t > D.p2 ? 2 : t > D.p1 ? 1 : 0, clamp((t - D.pig + 0.2) / 0.2)));
      const g = R.pg, read = tw(t, 0.15, D.pig, 0, 1); g.reset(t).idle(t, 0.3); g.p.x = lerp(SX + 0.4, SX + 1.02, tw(t, 0.25, D.pig + 0.25, 0, 1, ease.inOut)) + 0.24 * tw(t, D.p2 + 0.08, D.p2 + 0.3, 0, 1, ease.out); g.p.y = SY - SH / 2 - 0.035; g.p.z = 0.64; if (t > 0.25 && t < D.pig + 0.25) g.walk(t * 4);
      g.p.yaw = -PI / 2 - 0.35 + 1.25 * bump(t, D.p2 + 0.3, 5); g.p.headYaw = -0.25 + 0.3 * Math.sin(read * 14); g.p.headPitch = 0.3 * (bump(t, D.pig + 0.05, 0.2) + bump(t, D.pig + 0.28, 0.2)); g.p.peck = 0.42 * pk; g.p.x -= 0.12 * pk; g.apply();
      const q = S.stage.project([SX - 0.55, 0.86, 0.4]); S.ov.label({ text: 'pigeon', x: 470, y: 965, size: 110, t, t0: D.pig, arrowTo: [q[0] + 60, q[1] + 95], arrowFrom: [30, -70], bend: 0.25 });
    },
    sfx: [[0.05, 'swish', { gain: -6 }], [D.pig, 'pop'], [D.pig + 0.12, 'pigeon'], [D.p1, 'tap'], [D.p2, 'tap', { pitch: 2 }], [D.p2 + 0.12, 'ding', { gain: -8 }]],
    doc: { visual: 'Tilt down to the last line of the sign: three-toed footprints and peck marks. A pigeon paces along it, reading – then pecks in a correction, twice. Label: “pigeon”.', acting: 'Head jerks from word to word, two satisfied nods, tap-tap, then an editor’s look at us.', camera: 'Close-up, tilting down the sign.', env: 'The foot of the welcome sign, a yellow ledge.', audio: 'A coo, two dry pecks, a tiny ding.', transition: 'Hard cut to the planning meeting.' } },
];

// ───────── 6.2 — green bridges ─────────
const T62b = at('6.2', 'Highways') - 0.12, T62c = at('6.2', 'That part') - 0.12, T62d = at('6.2', 'The difference') - 0.14, T62e = at('6.2', "And they'd") - 0.12;
const E = { bec: at('6.2', 'because') - T62a, res: at('6.2', 'residents') - T62a, asked: at('6.2', 'asked') - T62a };
const F = { so: at('6.2', 'so animals') - T62b - 0.1 };
const G = { real: at('6.2', 'real') - T62c, chart: at('6.2', 'and where') - T62c - 0.1, coll: at('6.2', 'collisions') - T62c, drop: at('6.2', 'dropped') - T62c };
const I = { deer: at('6.2', 'deer') - T62d, file: at('6.2', 'file') - T62d, them: at('6.2', 'themselves') - T62d }; I.st = I.them + 0.12;
const J = { word: at('6.2', 'word') - T62e, head: at('6.2', 'headlights') - T62e }; J.cut = 0.92; J.dim = J.head + 0.6; J.sh = J.dim + 0.32;

/** deer + fawn + raccoon walking over the bridge; u0 = where the deer is on the path at t = 0 */
function bridgeSet(S) {
  const R = { set: city.highway(S, { n: 20, speed: 6 }), br: petkit.wildlifeBridge({ parent: S.scene, pos: [14, 0, 0] }) }, P = R.br.root;
  R.deer = new Deer({ parent: P, scale: 1.45 }); R.fawn = new Deer({ parent: P, fawn: true, scale: 0.92, seed: 4 }); R.rac = new Raccoon({ parent: P, scale: 1.7 });
  S.stage.light([0.45, 0.8, 0.55], [14, 2, 0], 20); return R;
}
function crossing(R, t, u0, dir = 1, v = 0.95) {
  const go = (r, du, stride, sc, yOff = 0) => { const u = clamp(u0 + dir * (v * t / 44 - du), 0.01, 0.98), p = R.br.path(u), q = R.br.path(u + dir * 0.01); r.p.x = p[0]; r.p.y = p[1] + yOff; r.p.z = p[2]; r.p.yaw = Math.atan2(q[0] - p[0], q[2] - p[2]); r.walk(v * t / (stride * sc), 1); };
  const { deer: a, fawn: b, rac: c } = R;
  a.reset(t).idle(t); go(a, 0, Deer.STRIDE, 1.45); a.express('pleased'); b.reset(t).idle(t); go(b, 0.05, Deer.STRIDE, 0.92); b.express('calm'); b.p.y += 0.12 * Math.abs(Math.sin(t * 5)); c.reset(t).idle(t); go(c, 0.092, Raccoon.STRIDE * 1.6, 1.7); c.express('delighted');
}
/** two bars, no numbers: “collisions — before / after” */
const drawBars = (t) => (c, w, h) => {
  c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(0, 0, w, h, 34); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK;
  c.font = `900 ${h * 0.115}px ${FONT}`; c.fillText('collisions', w / 2, h * 0.115); const base = h * 0.76, bw = w * 0.22;
  const bar = (x, k, col, lab) => { const hh = h * 0.53 * k; c.fillStyle = col; c.beginPath(); c.roundRect(x - bw / 2, base - hh, bw, hh, [14, 14, 0, 0]); c.fill(); c.fillStyle = INK; c.font = `900 ${h * 0.078}px ${FONT}`; c.fillText(lab, x, base + h * 0.065); };
  bar(w * 0.3, tw(t, 0.15, 0.6, 0, 1, ease.outBack), '#ff6b5a', 'before');
  bar(w * 0.7, tw(t, 0.35, 0.8, 0, 1, ease.outBack) * (1 - 0.86 * tw(t, G.drop - G.chart - 0.05, G.drop - G.chart + 0.55, 0, 1, ease.outBounce)), '#35b56a', 'after');
  c.fillStyle = INK; c.fillRect(w * 0.1, base, w * 0.8, 6); c.font = `700 ${h * 0.062}px ${FONT}`; c.fillStyle = '#5b6680'; c.fillText('where crossings were built', w / 2, h * 0.92);
};
const drawForm = (stamped) => (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f6fd6'; c.fillRect(0, 0, w, h * 0.2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `900 ${h * 0.125}px ${FONT}`; c.fillText('form 12-b:', w / 2, h * 0.105);
  c.fillStyle = INK; c.font = `900 ${h * 0.135}px ${FONT}`; c.fillText('bridge', w / 2, h * 0.32); c.fillText('request', w / 2, h * 0.45); c.strokeStyle = '#a9b2c8'; c.lineWidth = 5; for (const y of [0.6, 0.7]) { c.beginPath(); c.moveTo(w * 0.12, h * y); c.lineTo(w * 0.88, h * y); c.stroke(); }
  if (stamped) { c.save(); c.translate(w * 0.5, h * 0.78); c.rotate(-0.18); c.strokeStyle = c.fillStyle = '#e03d32'; c.lineWidth = 8; c.strokeRect(-w * 0.35, -h * 0.08, w * 0.7, h * 0.16); c.font = `900 ${h * 0.1}px ${FONT}`; c.fillText('approved', 0, 2, w * 0.62); c.restore(); } };

const s62 = [
  { id: '6.2a', start: T62a,
    build(S) {
      const R = { set: rooms.meetingRoom(S, { seats: 6 }) }, sc = S.scene; R.set.chairs.forEach((c) => { c.visible = true; }); const hide = (c) => { (c.root || c).visible = false; }; hide(R.set.chairs[4]); hide(R.set.chairs[5]);
      R.may = cast('mayor'); R.eng = cast('maker', { hat: 'hardhat', hatColor: 0xffc83d, ears: 'none' }); sc.add(R.may.root, R.eng.root);
      R.deer = new Deer({ parent: sc }); R.rac = new Raccoon({ parent: sc, scale: 1.55 }); R.sq = new Squirrel({ parent: sc, scale: 1.45 }); R.pg = new Pigeon({ parent: sc, scale: 1.05 });
      mesh(geo.cyl(0.3, 0.34, 0.62, 18), toon(0xffc83d), { parent: sc, pos: [1.98, 0.31, -0.1] });                             // the raccoon's stool
      const y = 0.66, tb = group({ parent: sc, pos: [0, y, -0.42] }), box = (w, h, d, col, x, z) => mesh(geo.rbox(w, h, d, 0.015), toon(col), { parent: tb, pos: [x, h / 2, z] });
      box(1.9, 0.03, 0.86, 0x8fd474, 0, 0); box(1.9, 0.034, 0.12, 0x5a6078, 0, 0.22); box(0.12, 0.034, 0.86, 0x5a6078, -0.42, 0); mesh(geo.cyl(0.2, 0.2, 0.04, 28), toon(0xf4ead2), { parent: tb, pos: [0.12, 0.02, -0.06] });
      [[-0.75, -0.25, 0.26, 0xff8a80], [-0.62, 0.02, 0.16, 0xffd166], [-0.2, -0.3, 0.3, 0x6aa8ff], [0.5, -0.28, 0.24, 0xc6a4ff], [0.75, -0.2, 0.34, 0xff9f43], [0.78, 0.04, 0.15, 0x4dc9b0]].forEach(([x, z, h, c]) => { box(0.16, h, 0.15, c, x, z); mesh(geo.cone(0.12, 0.08, 4), toon(0x7a4fc0), { parent: tb, pos: [x, h + 0.04, z], rot: [0, PI / 4, 0] }); });
      R.statue = group({ parent: tb }); mesh(geo.cyl(0.05, 0.06, 0.07, 14), toon(0xb9c0cf), { parent: R.statue, pos: [0, 0.035, 0] }); { const p = new Pigeon({ parent: R.statue, pos: [0, 0.07, 0], scale: 0.5 }); p.reset(0); p.apply(); p.root.traverse((o) => { if (o.isMesh) o.material = toon(0xd9b25a, { spec: 0.5 }); }); }
      R.tree = city.tree({ parent: tb, pos: [-0.86, 0.02, 0.2], s: 0.13 });
      const note = (text, color, pos, ry = 0) => props.stickyNote({ text, size: 0.3, color, parent: sc, pos, rot: [-0.12, ry, 0] });
      note('more\ntrees', 0x9be36e, [-0.72, y + 0.15, 0.09], 0.05); note('more\nstatues', 0x8fd0ff, [1.02, y + 0.15, 0.06], -0.1);
      R.nD = note('bridge,\nplease', 0xffe36e, [0, 0, 0]); R.nR = note('bins:\nlids off', 0xffa9c8, [0, 0, 0]);
      R.set.screen.draw((c, w, h) => { c.fillStyle = '#1b2140'; c.fillRect(0, 0, w, h); c.fillStyle = '#63f5e1'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * 0.25}px ${FONT}`; c.fillText('new town plan', w / 2, h * 0.27, w * 0.9); });
      return R;
    },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([0.35 - 0.3 * p, 2.0 - 0.1 * p, 4.9 - 0.55 * p], [-0.08, 1.02, -0.6], 35);
      const sit = (h, i, yaw = 0) => { const a = R.set.anchors.seats[i]; h.p.x = a.pos[0]; h.p.z = a.pos[2]; h.p.yaw = yaw; h.sit(0.42); };
      const push1 = tw(t, E.res - 0.25, E.asked, 0, 1, ease.inOut), sx = lerp(0.52, 0.12, push1), plant = E.bec + 0.35;
      R.statue.position.set(sx, 0.045, lerp(0.02, -0.06, push1)); R.tree.scale.setScalar(Math.max(0.001, pop(t, plant + 0.1, 0.35)));
      const m = R.may, e = R.eng; m.reset(t).idle(t); sit(m, 1, 0.1); m.mood([[0, 'proud'], [plant + 0.1, 'surprise'], [E.res, 'suspicious'], [E.asked + 0.05, 'pleased']], t); m.lookAt(t < plant - 0.1 ? [-2.2, 1.2, 0.4] : t < E.res - 0.2 ? [-0.9, 0.7, 0] : [sx, 0.75, 0]); if (t > E.asked) m.nod(t, E.asked + 0.05, 2); m.apply();
      e.reset(t).idle(t); sit(e, 2, -0.1); e.mood([[0, 'neutral'], [E.bec, 'thinking'], [E.res, 'surprise'], [E.asked, 'happy']], t); e.lookAt(t < E.bec ? [2, 1, 0.3] : [sx, 0.75, 0]); e.gesture('chin'); e.apply();
      const d = R.deer; d.reset(t).idle(t); d.p.x = -2.25; d.p.z = 0.0; d.p.yaw = 1.0; d.express(t > E.asked ? 'pleased' : 'calm'); d.p.earL = 0.6; d.p.headYaw = 0.15 * Math.sin(t); d.p.headPitch += 0.25 * bump(t, 0.7, 0.4); d.apply();
      { const q = d.headWorld(0, -0.1, 0.24); R.nD.position.set(q.x + 0.06, q.y - 0.16, q.z + 0.06); R.nD.rotation.set(0, 0.25, 0.06); }
      const r = R.rac; r.reset(t).idle(t); r.p.x = 1.98; r.p.y = 0.62; r.p.z = -0.1; r.p.yaw = -0.6; r.mood([[0, 'sneaky'], [E.bec + 0.2, 'smug'], [E.asked, 'delighted']], t); r.p.handR = [-0.16, 0.36 + 0.03 * Math.sin(t * 5), 0.17]; r.p.gripR = 'fist'; r.apply(); { const q = r.headWorld(0, -0.17, 0); R.nR.position.set(q.x - 0.34, q.y - 0.12, q.z + 0.3); R.nR.rotation.set(0, -0.12, -0.08 + 0.05 * Math.sin(t * 5)); }
      const s = R.sq; s.reset(t).idle(t); s.p.x = -1.1; s.p.y = 0.67; s.p.z = -0.22; s.p.yaw = 0.75; s.mood([[0, 'thinking'], [plant + 0.15, 'smug'], [E.res, 'neutral']], t); const pt = bump(t, plant - 0.2, 0.5); s.p.bodyPitch = 0.35 * pt; s.p.tail = bump(t, plant + 0.2, 0.4); if (pt > 0) { s.p.armL = [0.06, 0.1, 0.1]; s.p.armR = [-0.02, 0.1, 0.11]; } s.apply();
      const g = R.pg; g.reset(t).idle(t, 0.4); g.p.x = sx + 0.25 - 0.02 * bump(t, E.asked, 0.3); g.p.y = 0.69; g.p.z = -0.42 + 0.0; g.p.yaw = -PI / 2 + 0.3 + (t > E.asked + 0.1 ? 0.9 * ease.out(clamp((t - E.asked - 0.1) / 0.2)) : 0); if (push1 > 0 && push1 < 1) { g.walk(t * 3.5); g.p.headPitch = 0.25; } g.apply();
    },
    sfx: [[0, 'murmur', { dur: 3, gain: -4 }], [E.bec + 0.45, 'pop'], [E.bec + 0.5, 'squirrel', { gain: -8, pan: -0.3 }], [E.res - 0.2, 'scrape', { gain: -10 }], [E.res + 0.3, 'scrape', { gain: -10 }], [E.asked, 'clink'], [E.asked + 0.15, 'pigeon', { gain: -6, pan: 0.2 }]],
    doc: { visual: 'A town-planning meeting around a model of the city: mayor, engineer – and a deer, a raccoon, a squirrel and a pigeon, each with a sticky note. The squirrel plants a tiny tree; the pigeon shoves a tiny golden pigeon statue into the middle of the square.', acting: 'The mayor goes from proud to suspicious to charmed and nods; the raccoon grins behind its note; the pigeon steps back and admires its work.', camera: 'Wide over the table, slow push-in toward the model.', env: 'Bright teal meeting room, wall screen “new town plan”.', audio: 'Meeting murmur, a pop for the tree, small scrapes of the statue, a proud coo.', transition: 'Hard cut to the motorway.' } },
  { id: '6.2b', start: T62b, build: bridgeSet,
    update(S, t, R) {
      if (t < F.so) { const u = clamp(t / F.so); S.stage.cam([1.6 + 1.0 * u, 4.3, 4.2], [14, 5.1, 0.4], 31); } else { const u = (t - F.so) / (S.dur - F.so); S.stage.cam([4.4 + 0.5 * u, 13.2 - 0.6 * u, 10.5 - 1.2 * u], [14, 3.7, 0.4], 34); }
      R.set.update(t); crossing(R, t, 0.49, 1, 1.05); R.deer.apply(); R.fawn.apply(); R.rac.apply();
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.1, 'car_pass', { gain: -6 }], [F.so, 'swish', { gain: -7 }], [F.so + 0.1, 'birds', { dur: 1.7, gain: -4 }], [F.so + 0.5, 'car_pass', { gain: -10 }]],
    doc: { visual: 'Cars stream along a motorway and under a broad green overpass with trees on it. On top, a deer and her fawn stroll across at their own pace, a raccoon waddling behind.', acting: 'The deer unhurried and content, the fawn with a skip in its step, the raccoon delighted.', camera: 'First from the road driving toward the bridge, then a cut to a high aerial drifting in.', env: 'Sunny motorway, candy skyline, planted green bridge.', audio: 'Traffic whoosh, then up on the bridge just birdsong.', transition: 'Cut to the bridge up close on “That part is real”.' } },
  { id: '6.2c', start: T62c,
    build(S) { const R = bridgeSet(S); R.card = ui.screenCard(S, { px: 1210, py: 600, pw: 980, ph: 740, dist: 3, bob: 3, glow: false, parent: S.scene, draw: () => {} }); return R; },
    update(S, t, R) {
      const p = push(S, t), k = tw(t, G.chart - 0.1, G.chart + 0.35, 0, 1, ease.inOut);
      S.stage.cam([6.6 + 0.5 * p, 6.9, 7.6 - 0.5 * p], [14.3 + 0.4 * k, 5.1, 1.2 + 4.0 * k], 30);
      R.set.update(t + 4); crossing(R, t, 0.47, 1, 0.62); if (t > G.chart) { R.deer.p.headYaw = 0; } R.deer.apply(); R.fawn.apply(); R.rac.apply();
      R.card.update(t, Math.max(0, pop(t, G.chart, 0.35)), drawBars(t - G.chart));
      real(S, t, G.real - 0.25);
    },
    sfx: [[0, 'birds', { dur: 3.6, gain: -5 }], [G.real - 0.1, 'success', { gain: -8 }], [G.chart, 'pop'], [G.coll, 'blip'], [G.drop, 'slide', { gain: -8 }], [G.drop + 0.45, 'thud', { gain: -9 }]],
    doc: { visual: 'Close on the animals walking over the planted bridge; pill “real today”. Then a plain two-bar chart: “collisions – before” (tall) and “after”, which drops to a stub on “dropped”. Caption: “where crossings were built”.', acting: 'Deer, fawn and raccoon simply walk; the bar does the falling.', camera: 'Eye-level with the animals, then a pan aside to make room for the chart.', env: 'Green bridge above the motorway.', audio: 'Birdsong, a soft success chime, a slide and a small thud for the falling bar.', transition: 'Hard cut to an office on “The difference is”.' } },
  { id: '6.2d', start: T62d,
    build(S) {
      const sc = S.scene, R = { set: rooms.office(S, { desks: 2, approve: false, sign: 'teamwork!' }) };
      mesh(geo.rbox(0.8, 0.86, 1.05, 0.05), toon(0x3f8f97), { parent: sc, pos: [0.4, 0.43, 1.35] }); mesh(geo.rbox(0.95, 0.07, 1.2, 0.03), toon(0xe7c9a0), { parent: sc, pos: [0.4, 0.89, 1.35] });
      R.sign = board(1.95, 0.42, lines('roads department', '#234a7a'), { parent: sc, pos: [-0.3, 2.42, 1.0] }); for (const x of [-1.1, 0.5]) post(sc, x, 1.06, 2.2, 0x9aa7b4);
      R.num = petkit.takeANumber({ parent: sc, pos: [-2.15, 0, 1.0], rot: [0, 0.3, 0], serving: 12, next: 13 });
      R.deer = new Deer({ parent: sc, antlers: true, scale: 1.02 }); R.cl = cast('teacher'); sc.add(R.cl.root);
      R.form = board(0.6, 0.78, drawForm(false), { parent: sc, px: 420 }); R.stamp = props.stampTool({ parent: sc }); S.stage.light([0.35, 0.8, 0.7], [0, 0.9, 1.6], 4); return R;
    },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([-0.1 + 0.15 * p, 1.65, 6.35 - 0.45 * p], [-0.05, 1.32, 1.5], 31);
      const come = tw(t, 0, 0.75, 0, 1, ease.out), hit = bump(t, I.st - 0.16, 0.32), done = t > I.st, d = R.deer;
      d.reset(t).idle(t); d.p.x = lerp(-1.9, -1.02, come); d.p.z = 1.75; d.p.yaw = 1.0; if (come < 1) d.walk(come * 1.6, 1); d.mood([[0, 'calm'], [I.file, 'alert'], [I.st + 0.1, 'pleased']], t); d.p.earL = d.p.earR = 0.5; d.p.headPitch += 0.12 * bump(t, I.file, 0.35) - 0.12 * bump(t, I.st + 0.2, 0.5); d.apply();
      const mo = d.headWorld(0, -0.1, 0.24), f = R.form; f.position.set(mo.x + 0.16, mo.y - 0.36 - 0.03 * hit, mo.z + 0.34); f.rotation.set(0, 0.16, 0.04 * Math.sin(t * 3) * (done ? 0 : 1) - 0.03); f.paint(drawForm(done));
      const c = R.cl, st = f.localToWorld(V3(0.1, -0.2, 0.05)); c.reset(t).idle(t); c.p.x = 1.35; c.p.z = 1.55; c.p.yaw = -0.8; c.mood([[0, 'bored'], [I.deer, 'neutral'], [I.file + 0.1, 'surprise'], [I.them - 0.2, 'determined'], [I.st + 0.15, 'pleased']], t); c.lookAt(t < I.deer - 0.1 ? [0.4, 0.9, 2.2] : [mo.x, mo.y + (t < I.file ? 0.25 : -0.2), mo.z]);
      const rest = V3(0.62, 0.98, 1.72), k = tw(t, I.st - 0.5, I.st, 0, 1, ease.in) * (1 - tw(t, I.st + 0.12, I.st + 0.5, 0, 1, ease.out)), h = rest.clone().lerp(st, k); h.y += 0.35 * bump(t, I.st - 0.5, 0.5); if (t > 0.9) c.p.handWorldR = [h.x + 0.12, h.y + 0.1, h.z + 0.05]; c.p.gripR = 'fist'; c.apply();
      R.stamp.position.set(h.x, h.y - (1 - k) * 0.06, h.z); R.stamp.rotation.set(0, 0, 1.45 * k); R.num.set(t < 0.5 ? 12 : 13, 14);
      made(S, t, 0.25);
    },
    sfx: [[0, 'murmur', { dur: 2, gain: -8 }], [0.1, 'footstep', { n: 3, gain: -6 }], [0.5, 'ding', { gain: -6, pan: -0.5 }], [I.file, 'snort', { gain: -7 }], [I.st, 'stamp'], [I.st + 0.3, 'success', { gain: -8 }]],
    doc: { visual: 'A counter under the sign “roads department”. A buck steps up from the take-a-number post with a form in its mouth – “form 12-b: bridge request” – and the clerk stamps it: “approved”. Pill: “made up (for now)”.', acting: 'The buck is patient and correct, then pleased; the clerk goes bored → surprised → determined → stamp.', camera: 'Medium two-shot across the counter, slow push-in.', env: 'City office, counter, number dispenser.', audio: 'Counter ding, hooves, a snort, a firm stamp.', transition: 'Hard cut to a dark road.' } },
  { id: '6.2e', start: T62e,
    build(S) {
      const sc = S.scene, R = N.countryRoad(S, { time: 'night' }); R.sign.root ? R.sign.root.visible = false : R.sign.visible = false;
      S.stage.look({ skyTop: 0x080c30, skyBottom: 0x1f2c74, horizon: 0x3a489c, horizonAmt: 0.5, lightCol: 0xc4ceff, shadeCol: 0x8a92dc, skyCol: 0x7a86cc, groundCol: 0x4a5296, rimCol: 0xa8c4ff, rim: 0.5, fogCol: 0x1f2c74, fogNear: 25, fogFar: 160 }); mesh(geo.plane(1.6, 0.9), toon(0xcdefff, { transparent: true, opacity: 0.16, rim: 0, flat: 0.8, side: 2 }), { parent: sc, pos: [0.86, 1.36, 0.15], rot: [0, PI / 2, 0], cast: false }); S.stage.light([0.5, 0.7, 0.8], [0.8, 0.8, 0.5], 5);
      R.car = city.pod({ parent: sc, color: 0x35c7b4, noGlass: true, pos: [0, 0.03, 0.2] }); R.car.screen.mesh.visible = false; R.m = mango(); R.deer = new Deer({ parent: sc, glasses: 'shades' });
      const plain = new Deer({}), a = [], b = []; R.deer.root.traverse((o) => o.isMesh && a.push(o)); plain.root.traverse((o) => o.isMesh && b.push(o)); const i0 = Math.max(0, a.findIndex((o, i) => !b[i] || o.geometry.attributes.position.count !== b[i].geometry.attributes.position.count)); R.shades = a.slice(i0, i0 + a.length - b.length);
      R.gl = [-0.66, 0.66].map((x) => glow(0xfff0b8, 2.2, 1, { parent: sc, pos: [x, 0.7, 1.75] })); R.spot = mesh(geo.circle(1, 40), toon(0xfff2b0, { transparent: true, opacity: 0.4, flat: 1, rim: 0 }), { parent: sc, pos: [0, 0.06, 5.2], rot: [-PI / 2, 0, 0], scale: [2.1, 3.0, 1], cast: false }); return R;
    },
    update(S, t, R) {
      R.update(t); const dim = tw(t, J.dim, J.dim + 0.12, 1, 0.16), d = R.deer, m = R.m, first = t < J.cut, sh = tw(t, J.sh, J.sh + 0.3, 0, 1, ease.in);
      R.car.update(t, 0); R.gl.forEach((g) => { g.material.opacity = 0.95 * dim; g.scale.setScalar(first ? 1.2 : 0.7 + 1.5 * dim); g.visible = !first; }); R.spot.material.uniforms.uOpacity.value = 0.42 * dim;
      d.reset(t).idle(t, first ? 0.3 : 1);
      S.stage.light(first ? [0.25, 0.5, -0.9] : [0.25, 0.55, 0.9], first ? [0, 0.6, 5.2] : [0.8, 0.8, 0.5], 5);
      if (first) { S.stage.cam([0.75, 1.5, 0.9 + 0.35 * t], [-0.1, 0.98, 5.2], 30); d.p.x = -0.1; d.p.z = 5.4; d.p.yaw = PI - 0.45; d.express('squint'); d.p.headYaw -= 0.1; R.car.root.visible = false; }
      else { const u = (t - J.cut) / (S.dur - J.cut); S.stage.cam([0.4 - 0.08 * u, 1.5, 5.5 - 0.3 * u], [0.98, 1.2, 0.1], 29); R.car.root.visible = true;
        const w = tw(t, J.cut - 0.3, J.cut + 0.3, 0, 1, ease.out), tp = bump(t, J.cut + 0.42, 0.16) + bump(t, J.cut + 0.64, 0.16); d.p.x = lerp(2.5, 1.82, w); d.p.z = lerp(1.3, 0.3, w); d.p.yaw = -1.0; if (w < 1) d.walk(w * 1.5, 1);
        d.mood([[0, 'annoyed'], [J.dim + 0.1, 'calm'], [J.sh + 0.3, 'pleased']], t); d.p.x -= 0.12 * tp; d.p.headPitch += 0.22 * tp; d.p.mouth = 0.5 * Math.abs(Math.sin(t * 11)) * (t > J.word - 0.1 && t < J.head + 0.5 ? 1 : 0); d.p.headTilt += -0.12 * bump(t, J.sh + 0.25, 0.4); if (sh >= 1) d.p.headYaw = 0.5 * ease.out(clamp((t - J.sh - 0.35) / 0.2)); }
      d.apply(); R.shades.forEach((o) => { o.visible = sh > 0; o.position.y = 0.55 * (1 - sh); });
      m.reset(t).idle(t); city.sitIn(m, R.car.seats[0]); m.p.yaw = 0.35; m.mood([[0, 'shock'], [J.word + 0.15, 'confused'], [J.head, 'sheepish'], [J.sh + 0.35, 'surprise']], t); m.gesture('drive'); if (!first) { m.p.headYaw = 0.12; m.p.lookX = 0.9; } m.p.lean = 0.12 * bump(t, J.dim - 0.1, 0.3); m.apply();
      if (!first) tr.say(S, t, { text: 'we need to talk about these.', from: 'deer', at: d.headWorld(0, 0.3, 0), t0: J.cut + 0.05, t1: J.sh - 0.1, decode: 0.15, side: 'up', maxWidth: 520 });
      if (first) S.ov.add((c) => { for (const x of [-40, 1960]) { const g = c.createRadialGradient(x, 1010, 10, x, 1010, 700); g.addColorStop(0, 'rgba(255,246,205,0.95)'); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } });
    },
    sfx: [[0, 'cricket', { gain: -8 }], [0.02, 'hum', { dur: 0.9, gain: -8 }], [J.cut - 0.15, 'footstep', { n: 2, gain: -5 }], [J.cut + 0.45, 'tr_ding'], [J.cut + 0.5, 'tap'], [J.cut + 0.72, 'tap'], [J.dim, 'click'], [J.sh + 0.28, 'clink'], [J.sh + 0.34, 'rimshot', { gain: -9 }]],
    doc: { visual: 'A country road at night: a deer in full beam, squinting. Instead of freezing it walks round to the driver’s window and taps on the glass: “we need to talk about these.” Mango dips the lights. A pair of sunglasses drops onto the deer’s nose.', acting: 'Squint → annoyed double tap → satisfied nod toward us; Mango shocked → confused → sheepish.', camera: 'From behind the headlights, then a cut to the driver’s window with the car’s lights flaring into the lens.', env: 'Starry night, winding lane.', audio: 'Crickets, two taps on glass, the switch clicks, a small rimshot.', transition: 'Hard cut into the sunlit sea.' } },
];
// ───────── 6.3 — the ocean's complaints department ─────────
const T63a = bs('6.3') - 0.12, T63b = at('6.3', 'It is') - 0.5, T63c = at('6.3', 'Whales') - 0.1, T63d = at('6.3', 'So ships') - 0.12, T63e = at('6.3', 'And after') - 0.12, T63f = at('6.3', 'the first') - 0.12;
const K = { gets: at('6.3', 'gets') - T63a, comp: at('6.3', 'complaints') - T63a };
const L = { talk: at('6.3', 'talk') - T63c, noise: at('6.3', 'noise') - T63c, cent: at('6.3', 'about') - T63c };
const M = { slow: at('6.3', 'slow') - T63d, lanes: at('6.3', 'Shipping') - T63d - 0.1, move: at('6.3', 'move.') - T63d };
const Q = { is: at('6.3', 'is', 2) - T63f, fin: at('6.3', 'Finally', 2) - T63f, now: at('6.3', 'Now') - T63f, about: at('6.3', 'About the') - T63f, boats: at('6.3', 'boats') - T63f };
Q.cork = Q.about - 0.32; Q.frz = Q.about + 0.12;

/** a glass diving helmet for a cast head */
function helmet(h) { const g = group({}); mesh(geo.sphere(0.6, 28, 20), toon(0xcdefff, { transparent: true, opacity: 0.2, rim: 1, spec: 0.8, shin: 40 }), { parent: g, cast: false }); mesh(geo.torus(0.4, 0.06, 10, 30), toon(0xe0a63a, { spec: 0.5 }), { parent: g, pos: [0, -0.42, 0], rot: [PI / 2, 0, 0] }); for (const s of [-1, 1]) mesh(geo.cyl(0.09, 0.09, 0.08, 14), toon(0xe0a63a, { spec: 0.5 }), { parent: g, pos: [s * 0.59, 0, 0], rot: [0, 0, PI / 2] }); h.attach(g, 'head', { pos: [0, 0.03, 0] }); return g; }
/** a string of rising bubbles from world point p */
function bubbleString(parent, n = 7) { const b = Array.from({ length: n }, () => mesh(geo.sphere(1, 10, 8), toon(0xeafcff, { transparent: true, opacity: 0.55, rim: 1, flat: 0.5 }), { parent, cast: false })); return (t, p) => b.forEach((m, i) => { const u = (t * 0.45 + i / n) % 1; m.position.set(p.x + 0.12 * Math.sin(u * 9 + i), p.y + u * 2.6, p.z); m.scale.setScalar((0.03 + 0.035 * hash(i)) * (0.5 + u)); }); }
function seaDesk(S) {
  const sc = S.scene, R = { set: underwater(S, { depth: 'shallow', surface: true, kelp: 5, coral: 5, rocks: 3 }) }, dk = group({ parent: sc, pos: [-1.2, 0, 0] });
  mesh(geo.rbox(1.9, 0.72, 0.62, 0.05), toon(0xd8894a), { parent: dk, pos: [0, 0.36, 0.2] }); mesh(geo.rbox(2.05, 0.08, 0.78, 0.035), toon(0xf6d59a), { parent: dk, pos: [0, 0.75, 0.2] });
  R.sign = board(2.3, 0.5, lines('complaints', '#e8604c'), { parent: dk, pos: [0, 2.32, 0.05] }); for (const x of [-1.0, 1.0]) post(dk, x, 0, 2.2, 0xfff7ea);
  for (let i = 0; i < 9; i++) mesh(geo.box(0.34, 0.012, 0.42), toon(i % 2 ? 0xffffff : 0xe9eef8), { parent: dk, pos: [-0.62, 0.8 + i * 0.014, 0.18], rot: [0, 0.2 * hash(i), 0] });
  R.num = petkit.takeANumber({ parent: sc, pos: [-3.05, 0, 0.5], rot: [0, 0.25, 0], serving: 4, next: 5 }); R.clerk = cast('sciA'); sc.add(R.clerk.root); helmet(R.clerk); R.bub = bubbleString(sc);
  R.oct = new Octopus({ parent: sc, scale: 1.7, pos: [0.55, 0, 1.0] }); R.sc = school({ parent: sc, pos: [2.5, 2.7, -3.5], color: 0xffb347, n: 12 }); R.stamp = props.stampTool({ parent: dk, pos: [0.55, 0.79, 0.25] });
  return R;
}
function clerkPose(R, t, k) { const h = R.clerk; h.reset(t).idle(t); h.p.x = -1.2; h.p.z = -0.42; h.p.yaw = 0.15; h.p.y = 0.12 + 0.03 * Math.sin(t * 2); k(h); h.apply(); R.bub(t, h.headWorld(0.35, 0.5, 0)); }
const ticket = (n, w, h, o) => board(w, h, (c, cw, ch) => { c.fillStyle = '#fff3c4'; c.fillRect(0, 0, cw, ch); c.setLineDash([16, 12]); c.lineWidth = 6; c.strokeStyle = '#e8604c'; c.strokeRect(14, 14, cw - 28, ch - 28); c.setLineDash([]); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${ch * 0.42}px ${FONT}`; c.fillText(n, cw / 2, ch * 0.53, cw * 0.86); }, o);

/** the shipping chart: k bends the dotted lane away from the whale */
const drawLane = (S, t, k) => S.ov.add((c) => {
  c.fillStyle = '#0f3b66'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,0.09)'; c.lineWidth = 3; for (let x = 0; x < W; x += 160) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 60; y < H; y += 160) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.fillStyle = '#3f9d6b'; c.strokeStyle = '#f3dca0'; c.lineWidth = 16; c.beginPath(); c.moveTo(-20, 1100); c.lineTo(-20, 900); c.bezierCurveTo(300, 830, 420, 1010, 800, 960); c.bezierCurveTo(1100, 930, 1300, 1040, 1500, 1100); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-20, -20); c.lineTo(-20, 150); c.bezierCurveTo(180, 190, 330, 110, 480, -20); c.fill(); c.stroke();
  const y = (x) => 640 - 390 * k * Math.exp(-(((x - 960) / 400) ** 2)); c.setLineDash([34, 28]); c.lineCap = 'round'; c.lineWidth = 15;
  if (k > 0.03) { c.globalAlpha = 0.22; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(-40, 640); c.lineTo(1960, 640); c.stroke(); c.globalAlpha = 1; }
  c.strokeStyle = '#ffd75e'; c.lineDashOffset = -t * 90; c.beginPath(); for (let x = -40; x <= 1960; x += 20) x === -40 ? c.moveTo(x, y(x)) : c.lineTo(x, y(x)); c.stroke(); c.setLineDash([]);
  c.fillStyle = 'rgba(99,245,225,0.13)'; c.beginPath(); c.arc(960, 660, 230 + 8 * Math.sin(t * 5), 0, 7); c.fill(); tr.drawSpecies(c, 'whale', 960, 660, 300, '#eaf6ff');
  const sx = lerp(180, 1180, clamp((t - 0.05) / 1.6)), sy = y(sx), a = Math.atan2(y(sx + 10) - sy, 10); c.save(); c.translate(sx, sy); c.rotate(a); c.fillStyle = '#ff6b5a'; c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(-70, -26); c.lineTo(40, -26); c.quadraticCurveTo(84, -14, 92, 0); c.quadraticCurveTo(84, 14, 40, 26); c.lineTo(-70, 26); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) c.fillRect(-54 + i * 32, -13, 22, 26); c.restore();
});

const BX = -1.55, BZ = 0;                                                         // the research boat, stern toward the camera
function boatSet(S) {
  const sc = S.scene, R = { sea: seaSurface(S, { time: 'day', islands: 0 }), boat: researchBoat({ parent: sc, pos: [BX, 0, BZ], rot: [0, PI, 0] }), w: new Whale({ parent: sc }), a: cast('sciA'), b: cast('sciB'), m: mango() }; sc.add(R.a.root, R.b.root, R.m.root);
  R.ship = cargoShip({ parent: sc, pos: [15, 0, -34], rot: [0, -PI / 2 + 0.25, 0] }); const sp = R.sp = group({ parent: sc });
  mesh(geo.rbox(0.62, 0.62, 0.36, 0.05), toon(0x2a2d45), { parent: sp, pos: [0, 0.31, 0] }); R.cone = mesh(geo.cyl(0.21, 0.21, 0.05, 24), toon(0x6b7392), { parent: sp, pos: [0, 0.32, 0.19], rot: [PI / 2, 0, 0] }); mesh(geo.sphere(0.09, 16, 12), toon(0x63f5e1, { flat: 0.6 }), { parent: sp, pos: [0, 0.32, 0.21], scale: [1, 1, 0.5] });
  R.bot = group({ parent: sc }); mesh(geo.cyl(0.075, 0.085, 0.3, 16), toon(0x2f8c55, { spec: 0.6 }), { parent: R.bot }); mesh(geo.cyl(0.032, 0.07, 0.16, 14), toon(0x2f8c55, { spec: 0.6 }), { parent: R.bot, pos: [0, 0.22, 0] }); mesh(geo.cyl(0.036, 0.036, 0.1, 12), toon(0xffd75e), { parent: R.bot, pos: [0, 0.3, 0] }); mesh(geo.cyl(0.079, 0.079, 0.1, 16), toon(0xfff3d0), { parent: R.bot, pos: [0, 0, 0] });
  R.cork = mesh(geo.cyl(0.075, 0.06, 0.15, 12), toon(0xdba56f), { parent: sc }); R.foam = Array.from({ length: 9 }, () => mesh(geo.sphere(1, 10, 8), toon(0xfffdf0, { flat: 0.5 }), { parent: sc, cast: false })); R.spray = Array.from({ length: 26 }, () => mesh(geo.sphere(1, 10, 8), toon(0xf2fbff, { transparent: true, opacity: 0.8, flat: 0.6, rim: 0 }), { parent: sc, cast: false }));
  S.stage.light([-0.25, 0.7, 0.75], [0.6, 1, 0.8], 5.5); return R;
}
/** everything on and beside the boat; tb = time since 6.3e started, tf = time since 6.3f started (negative in 6.3e) */
function boatPose(S, tb, tf, R) {
  const { sea, boat, w, a, b, m } = R, frozen = tf > Q.frz, tz = Math.min(tf, Q.frz), ti = tb - tf + tz;           // the people stop dead at Q.frz; sea and whale do not
  sea.update(tb); boat.update(tb); boat.lower(0.9); sea.bob(boat, tb, { amp: 0.6 }); R.ship.update(tb, 0.5); boat.updateWorldMatrix(true, true);
  const dk = boat.anchor('deck'), y = dk.y, up = tw(tb, 0.15, 2.0, 0, 1, ease.inOut);
  w.reset(tb); w.p.x = 3.0; w.p.y = lerp(-2.4, 1.32, up); w.p.z = 1.1; w.p.yaw = -1.05; w.p.pitch = -0.5; w.idle(tb, 0.5); w.mood([[0, 'unreadable'], [T63f - T63e + Q.fin - 0.35, 'annoyed'], [T63f - T63e + Q.now - 0.1, 'unreadable'], [T63f - T63e + Q.about - 0.1, 'annoyed']], tb); w.p.jaw = 0.5 * (bump(tf, Q.fin, 0.6) + bump(tf, Q.now, 0.35) + bump(tf, Q.about, 0.9)); w.p.brow = 0.6 * bump(tf, Q.now, 0.5);
  if (tf > Q.about) { w.p.lookY = 0.3; w.p.blink = 0; } w.apply();
  const pt = tw(tf, Q.now - 0.05, Q.about - 0.15, 0, 1, ease.outBack); if (pt > 0) { const pv = w.flip.L, q0 = pv.quaternion.clone(), wp = pv.getWorldPosition(V3()), dir = V3(0.7, 0.72, 0.2).normalize(), il = pv.parent.worldToLocal(wp.clone().add(dir)).sub(pv.position).normalize(); q0.slerp(pv.quaternion.clone().setFromUnitVectors(V3(0, -1, 0), il), pt); pv.quaternion.copy(q0); pv.rotateX(0.05 * Math.sin(tb * 6)); } w.flip.L.scale.setScalar(1 + 0.5 * pt);
  // the crew
  R.sp.position.set(BX + 0.62, y + 0.4, 2.5); R.sp.scale.setScalar(0.72); R.cone.scale.setScalar(1 + 0.12 * Math.max(0, Math.sin(ti * 21)) * (frozen ? 0 : 1));
  const eye = w.eyeWorld('L'), sees = tb > 1.5, joy = tf > Q.fin + 0.25, late = tf > Q.boats + 0.35;
  const face = (h, base, s) => { h.mood([[-99, base], [Q.fin - 0.35, 'hopeful'], [Q.fin + 0.2 + s, 'surprise'], [Q.fin + 0.45 + s, 'grin'], [Q.frz + 0.35, 'surprise'], [Q.boats + 0.3 + s, 'awkward']], tf); };
  a.reset(ti).idle(ti); a.p.x = dk.x - 0.98; a.p.y = y; a.p.z = dk.z + 0.1; a.p.yaw = joy ? 0.3 : 0.5; face(a, 'determined', 0); if (!joy) { a.gesture('cheeks'); a.p.lean = 0.16; } else a.gesture('cheer');
  b.reset(ti).idle(ti); b.p.x = dk.x - 0.02; b.p.y = y; b.p.z = dk.z - 0.42; b.p.yaw = 0.3; face(b, 'thinking', 0.08); if (!joy) { b.gesture('chin'); b.p.lean = 0.12; } else b.gesture('cheer');
  m.reset(ti).idle(ti); m.p.x = dk.x + 1.05; m.p.y = y; m.p.z = dk.z + 0.32; m.p.yaw = 0.25; face(m, 'hopeful', 0.04);
  [a, b, m].forEach((h, i) => { const hop = joy ? 0.2 * Math.abs(Math.sin((tz - Q.fin - 0.25) * 6.2 + i * 0.7)) * clamp((tz - Q.fin - 0.25) * 8) : 0; h.p.y += hop; h.lookAt(sees ? [eye.x, eye.y + 0.1, eye.z] : [BX + 0.62, y + 0.6, 2.7]); if (late) { h.p.headYaw -= 0.15; h.p.lookX = 1; h.p.lookY = 0.35; } });
  m.p.handR = joy ? [-0.4, 0.86, 0.16] : [-0.36, -0.04, 0.3]; m.p.gripR = 'fist'; m.p.handL = joy ? [0.52, 0.8, 0.12] : [0.3, 0.02, 0.32]; a.apply(); b.apply(); m.apply();
  // the champagne: pops at Q.cork, hangs in the air from Q.frz on
  const hp = m.handWorld('R'); R.bot.position.set(hp.x, hp.y + 0.05, hp.z + 0.06); R.bot.rotation.set(0.1, 0, joy ? 0.35 : 0.12); R.bot.updateWorldMatrix(true, false); const lip = R.bot.localToWorld(V3(0, 0.38, 0)), c = tz - Q.cork;
  if (c <= 0) { R.cork.position.copy(lip); R.cork.rotation.copy(R.bot.rotation); } else { R.cork.position.set(lip.x - 0.75 * c, lip.y + 2.9 * c - 3.2 * c * c, lip.z + 0.25 * c); R.cork.rotation.set(c * 7, 0, c * 9); }
  R.foam.forEach((f, i) => { f.visible = c > 0; const u = clamp(c / 0.44); f.position.set(lip.x - (0.05 + 0.3 * hash(i)) * u, lip.y + (0.05 + 0.5 * hash(i + 9)) * u, lip.z + 0.14 * (hash(i + 4) - 0.5)); f.scale.setScalar(0.025 + 0.035 * hash(i + 2)); });
  // the blow: one long “finally”
  const nose = w.headWorld(0, -0.02, 0.5), t0 = Q.fin - 0.3; R.spray.forEach((s, i) => { const u = (tf - t0 - i * 0.026) / 0.95; s.visible = u > 0 && u < 1; if (!s.visible) return; const r = (hash(i * 5.3) - 0.5) * 1.5; s.position.set(nose.x + 0.1 + r * u, nose.y + 2.7 * u - 1.5 * u * u, nose.z + (hash(i * 2.1) - 0.5) * u); s.scale.setScalar(0.05 + 0.2 * Math.sin(u * PI) * (0.5 + hash(i))); });
}

const s63 = [
  { id: '6.3a', start: T63a, build: seaDesk,
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([-0.75 - 0.2 * p, 1.75, 7.0 - 0.7 * p], [-0.85, 1.4, 0], 32); R.set.update(t); R.sc.update(t); const st = bump(t, K.comp + 0.35, 0.3) + bump(t, K.comp + 0.8, 0.3);
      R.stamp.position.set(0.55 - 1.17 * clamp(st * 1.6), 0.79 + 0.13 * clamp(st * 1.6) + 0.25 * Math.sin(PI * clamp(st)) * (st < 0.95 ? 1 : 0), 0.25);
      clerkPose(R, t, (h) => { h.mood([[0, 'bored'], [K.gets, 'surprise'], [K.comp, 'relieved'], [K.comp + 0.5, 'deadpan']], t); h.lookAt(t < K.gets ? [-1, 0.8, 1.5] : [0.7, 0.9, 1.4]); h.gesture('type'); });
      const come = tw(t, 0.4, 1.5, 0, 1, ease.out), o = R.oct; o.reset(t).idle(t); o.p.x = lerp(2.6, 0.55, come); o.p.y = 0.25 * Math.abs(Math.sin(come * 9)) * (1 - come); o.p.z = 1.0; o.p.yaw = -0.75; o.mood([[0, 'calm'], [K.comp + 0.2, 'sceptical']], t); o.p.reachL = null; o.p.reachR = [-0.32, 0.42 + 0.06 * Math.sin(t * 9), 0.24, tw(t, 1.5, 1.8, 0, 1)]; o.apply(); R.num.set(4, 5);
    },
    sfx: [[0, 'splash', { gain: -6 }], [0.1, 'underwater', { dur: 3 }], [0.3, 'bubbles', { gain: -5 }], [K.comp - 0.1, 'bell_small'], [K.comp + 0.5, 'stamp', { gain: -7 }], [K.comp + 0.95, 'stamp', { gain: -9 }]],
    doc: { visual: 'On the sunlit seabed stands a wooden desk under a red sign: “complaints”. Behind it a scientist in a glass diving helmet; beside it a take-a-number post. An octopus slides up to the counter, already waving an arm.', acting: 'The clerk looks up from bored, is delighted to have a customer, then gets on with stamping.', camera: 'Medium-wide, slow push-in.', env: 'Shallow reef, light shafts, coral, a passing school of fish.', audio: 'Splash into muffled water, helmet bubbles, a small desk bell, stamps.', transition: 'The next shot starts from the same desk and pulls back.' } },
  { id: '6.3b', start: T63b,
    build(S) {
      const R = seaDesk(S), sc = S.scene; R.now = board(2.1, 1.3, (c, w, h) => { lines('', '#141a33', '#fff', '#ff9b5a')(c, w, h); c.fillStyle = '#fff'; c.font = `900 ${h * 0.2}px ${FONT}`; c.fillText('now serving', w / 2, h * 0.24); c.fillStyle = '#ffb45e'; c.font = `900 ${h * 0.62}px ${FONT}`; c.fillText('4', w / 2, h * 0.65); }, { parent: sc, pos: [-3.75, 2.55, -0.3], rot: [0, 0.2, 0] }); for (const x of [-4.45, -3.05]) post(sc, x, -0.35, 2.0, 0xfff7ea); R.num.root.visible = false;
      R.w = new Whale({ parent: sc, seed: 2 }); R.tk = ticket('9,000,417', 2.3, 0.86, { parent: sc }); R.bag = group({ parent: sc, pos: [2.15, 0.75, 1.2] }); mesh(geo.sphere(0.34, 22, 16), toon(0xd8f6ff, { transparent: true, opacity: 0.32, rim: 1, spec: 0.8 }), { parent: R.bag, scale: [1, 1.12, 0.9], cast: false }); mesh(geo.cone(0.17, 0.26, 12), toon(0xd8f6ff, { transparent: true, opacity: 0.5, rim: 1 }), { parent: R.bag, pos: [0, 0.48, 0], rot: [PI, 0, 0], cast: false }); mesh(geo.torus(0.06, 0.022, 8, 16), toon(0xff5a4d), { parent: R.bag, pos: [0, 0.38, 0], rot: [PI / 2, 0, 0] }); R.gf = new Goldfish({ parent: sc, scale: 3.4 });
      R.oct2 = new Octopus({ parent: sc, scale: 1.5, colors: { skin: 0x7bbf6a } }); R.far = [[8.6, 3.6, -7, 1], [2.5, 4.4, -11, 0.9], [-3.6, 5.0, -15, 0.9]].map(([x, y, z, s], i) => { const w = new Whale({ parent: sc, seed: i + 5, scale: s }); w.at = [x, y, z]; return w; }); R.line = school({ parent: sc, pos: [3.6, 0.9, 0.3], n: 10, r: 0.75, color: 0xffd166 }); return R;
    },
    update(S, t, R) {
      const u = tw(t, 0, 1.0, 0, 1, ease.inOut), v = push(S, t); S.stage.cam([lerp(-0.6, 1.5, u), lerp(1.75, 2.9, u), lerp(6.2, 13.6, u) + 0.35 * v], [lerp(-0.85, 1.25, u), lerp(1.4, 1.95, u), 0], 33); R.set.update(t + 3); R.sc.update(t + 3); R.line.update(t);
      clerkPose(R, t + 3, (h) => { h.mood([[0, 'deadpan'], [0.5, 'surprise'], [0.95, 'worried']], t); h.lookAt([4, 1.6, 1.5]); h.p.sweat = 1; });
      const o = R.oct; o.reset(t).idle(t); o.p.x = 0.55; o.p.z = 1.0; o.p.yaw = -0.75; o.express('sceptical'); o.p.reachR = [-0.32, 0.42 + 0.06 * Math.sin(t * 9), 0.24]; o.apply(); const q = R.oct2; q.reset(t).idle(t); q.p.x = 1.35; q.p.z = 0.5; q.p.yaw = -0.4; q.express('curious'); q.apply();
      const g = R.gf; g.reset(t); g.p.x = 2.15; g.p.y = 0.75; g.p.z = 1.2; g.p.yaw = -0.85; g.idle(t).express('judging'); g.apply(); R.bag.position.y = 0.75 + 0.03 * Math.sin(t * 2);
      const w = R.w; w.reset(t); w.p.x = 6.2; w.p.y = 2.3; w.p.z = -0.4; w.p.yaw = -PI / 2 + 0.42; w.idle(t).express('unreadable'); w.p.lookZ = 0.3; w.apply(); const cw = w.clickWorld(0.15); R.tk.position.set(cw.x + 0.35, cw.y + 0.05 - 1.25 + 0.05 * Math.sin(t * 2), cw.z + 1.0); R.tk.rotation.set(0, 0, -0.05 + 0.04 * Math.sin(t * 2.3)); R.tk.scale.setScalar(Math.max(0.001, pop(t, 0.62, 0.3)));
      R.far.forEach((f, i) => { f.reset(t); [f.p.x, f.p.y, f.p.z] = f.at; f.p.yaw = i % 2 ? 1.2 : -1.2; f.idle(t + i).express('sleepy'); f.apply(); });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.1, 'underwater', { dur: 2.2 }], [0.3, 'murmur', { dur: 1.8, gain: 2 }], [0.65, 'tr_none'], [0.7, 'pop'], [1.1, 'whale_clicks', { gain: -8, pan: 0.4 }], [0.85, 'bloop', { pan: 0.1 }]],
    doc: { visual: 'The camera pulls back and back: behind the octopus waits a second octopus, a goldfish in a bag of water, a school of fish, a sperm whale, and more whales fading into the blue. The display reads “now serving: 4”; the whale’s ticket reads “9,000,417”.', acting: 'The clerk’s face falls as the queue is revealed; the whale waits with infinite, unreadable patience.', camera: 'Fast pull-back and rise from the desk to a very wide shot.', env: 'Seabed, light shafts, blue haze.', audio: 'Underwater murmur of a waiting room, a pop for the ticket, one weary coda.', transition: 'Hard cut to open water, looking up.' } },
  { id: '6.3c', start: T63c,
    build(S) { const R = { set: underwater(S, { depth: 'mid', surface: true, shafts: 3 }) }, sc = S.scene; R.ship = cargoShip({ parent: sc, rot: [0, -PI / 2, 0], pos: [6, 11.2, -4] }); R.w = new Whale({ parent: sc }); R.f = new Whale({ parent: sc, seed: 5, scale: 0.8 }); return R; },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([0, 3.6, 17 - 0.6 * p], [0, 6.5, 0], 42); R.set.update(t); R.ship.position.x = 5.2 - 1.5 * t; R.ship.update(t, 1);
      const w = R.w, f = R.f; w.reset(t); w.p.x = -5.6; w.p.y = 4.3; w.p.z = 1.5; w.p.yaw = 1.05; w.idle(t); w.mood([[0, 'calm'], [L.talk + 0.35, 'annoyed']], t); w.p.brow = -0.5 * tw(t, L.noise, L.noise + 0.2, 0, 1); w.p.jaw = 0.6 * bump(t, L.cent, 0.5); w.p.pitch -= 0.1 * bump(t, L.cent, 0.6); w.apply();
      f.reset(t); f.p.x = 6.4; f.p.y = 4.6; f.p.z = -1; f.p.yaw = -1.05; f.idle(t + 2).express(t > L.noise ? 'curious' : 'calm'); f.p.roll = 0.15 * tw(t, L.noise, L.noise + 0.5, 0, 1); f.apply();
      const [hx, hy] = S.stage.project(R.ship.localToWorld(V3(0, -1.0, -4))), a = S.stage.project(w.clickWorld(0.1)), bw = 420, bx = clamp(hx, 880, 1130), k = tw(t, 0.05, 0.6, 0, 1, ease.out);
      S.ov.add((c) => { c.save(); c.translate(bx, hy + 10); c.rotate(PI / 2); const g = c.createLinearGradient(0, 0, H, 0); g.addColorStop(0, 'rgba(255,107,90,0.42)'); g.addColorStop(1, 'rgba(255,107,90,0.12)'); c.fillStyle = g; const len = (H - hy + 30) * k; c.fillRect(0, -bw / 2, len, bw); c.beginPath(); c.rect(0, -bw, len, bw * 2); c.clip(); tr.drawWave(c, 0, -bw / 2, H, bw, { kind: 'noise', color: '#ff8a70', seed: 2, amp: 1, phase: t * 420 }); c.restore();
        // the whale's codas run into the noise and are gone
        const edge = bx - bw / 2, burst = (t0, r, n) => { for (let i = 0; i < n; i++) { const u = (t - t0 - i * 0.13) / 0.75; if (u <= 0 || u >= 1) continue; const x = lerp(a[0], edge + 130, u), y = a[1] + 14 * Math.sin(u * 5 + i), fade = 1 - clamp((x - edge + 20) / 120); if (fade <= 0) continue; c.save(); c.globalAlpha = fade; c.fillStyle = '#63f5e1'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(x, y + (1 - fade) * 40 * Math.sin(t * 60 + i), r * (0.55 + 0.45 * fade), 0, 7); c.fill(); c.stroke(); c.restore(); } };
        burst(0.45, 17, 5); burst(L.talk + 0.45, 19, 5); burst(L.cent, 34, 5); });
      real(S, t, 0.3);
    },
    sfx: [[0, 'ship_engine', { dur: 4.1, gain: 5 }], [0.05, 'underwater', { dur: 4 }], [0.45, 'whale_clicks', { pan: -0.5, gain: -4 }], [L.talk + 0.45, 'whale_clicks', { pan: -0.5, gain: -3 }], [L.cent, 'whale_clicks', { pan: -0.5, gain: 2, pitch: -2 }]],
    doc: { visual: 'Seen from below, a container ship grinds past against the bright surface. Its engine noise hangs under it as a wide, jagged red band. A sperm whale’s click dots fly toward another whale and are swallowed by the band, again and again – even the bigger ones. Pill: “real today”.', acting: 'The whale is calm, then annoyed; it puts its whole head into the last, louder coda. The other whale tilts, hearing nothing.', camera: 'Low wide angle looking up, slow push-in.', env: 'Open blue water, light shafts, hull and propeller above.', audio: 'Heavy engine throb over three increasingly loud click codas.', transition: 'Cut up into the air.' } },
  { id: '6.3d', start: T63d,
    build(S) { const sc = S.scene, R = { sea: seaSurface(S, { time: 'day' }), ship: cargoShip({ parent: sc, rot: [0, -PI / 2, 0] }), b: buoy({ parent: sc, pos: [-2.4, 0, 6.2], text: ' ', scale: 1.25 }) }; R.sg = board(1.75, 0.82, lines('slow:\nwhales talking', '#fff7ea', INK, '#ff5a4d'), { parent: R.b, pos: [0, 1.32, 0.12] }); return R; },
    update(S, t, R) {
      const T0 = M.slow - 0.15, T1 = M.slow + 0.55, sp = 1 - 0.72 * tw(t, T0, T1, 0, 1), turns = t < T0 ? t : t < T1 ? t - 0.36 * (t - T0) ** 2 / (T1 - T0) : T1 - 0.36 * (T1 - T0) + 0.28 * (t - T1);
      const p = push(S, t); S.stage.cam([0.2, 2.7, 16.6 - 0.5 * p], [0, 2.0, 0], 32); R.sea.update(t); R.ship.position.set(8.2 - 4.6 * turns, 0, -4.5); R.ship.update(t, sp, turns * 1.4); R.sea.bob(R.ship, t, { amp: 0.4 }); R.sea.bob(R.b, t);
      if (t > M.lanes) drawLane(S, t - M.lanes, tw(t, M.move - 0.4, M.move + 0.25, 0, 1, ease.outBack));
      real(S, t, 0.2, 1e9, 'real: a few places already do');
    },
    sfx: [[0, 'waves', { dur: 2.4 }], [0.05, 'ship_engine', { dur: 1.2, gain: 2 }], [M.slow - 0.1, 'ship_horn', { gain: -10 }], [M.slow + 0.2, 'bell_small', { gain: -3 }], [M.lanes, 'paper'], [M.move - 0.35, 'scribble'], [M.move, 'ding', { gain: -7 }]],
    doc: { visual: 'A container ship passes a red buoy that reads “slow: whales talking”; it slows down and its bow wave shrinks. Then a sea chart: the dotted shipping lane bends in an arc around a whale. Pill: “real: a few places already do”.', acting: 'The ship visibly holds back; the buoy bobs like a crossing guard.', camera: 'Wide at sea level, then a full-frame chart.', env: 'Open sea by day; a navy nautical chart.', audio: 'Engine easing off, a short horn, the buoy’s bell; paper and a pencil stroke on the chart.', transition: 'Hard cut to the research boat.' } },
  { id: '6.3e', start: T63e, build: boatSet,
    update(S, t, R) { const p = push(S, t); S.stage.cam([0.15 + 0.1 * p, 2.45, 8.6 - 0.75 * p], [0.35, 1.62, 0.4], 32); boatPose(S, t, t - (T63f - T63e), R); },
    sfx: [[0, 'waves', { dur: 2.7 }], [0.15, 'whale_clicks', { gain: -7 }], [0.6, 'drumroll', { dur: 2.0, gain: -5 }], [0.9, 'splash', { gain: -5, pan: 0.4 }], [1.6, 'bubbles', { gain: -8, pan: 0.4 }]],
    doc: { visual: 'On the deck of the research boat two scientists and Mango (holding a bottle, just in case) press around a loudspeaker; the hydrophone cable runs taut into the water. Beside them a sperm whale rises until its eye is level with theirs.', acting: 'Breath held: hands on cheeks, hand on chin, leaning in; then three heads turn to one very large eye.', camera: 'Medium-wide over the stern, slow push-in.', env: 'Calm open sea, small island, a container ship on the horizon.', audio: 'Clicks from the speaker, water pouring off the whale, a drum roll.', transition: 'Match cut closer on “the first thing”.' } },
  { id: '6.3f', start: T63f, build: boatSet,
    update(S, t, R) {
      const tb = t + T63f - T63e, wide = t >= Q.about - 0.1, u = tw(t, 0, Q.about - 0.1, 0, 1, ease.inOut), v = tw(t, Q.about - 0.1, S.dur, 0, 1);
      if (!wide) S.stage.cam([0.5 + 0.1 * u, 2.2, 8.7 - 0.6 * u], [0.6, 1.8, 0.4], 31); else S.stage.cam([0.3, 2.7, 10.3 - 0.4 * v], [0.95, 2.05, 0], 33);
      boatPose(S, tb, t, R); const e = R.w.clickWorld(0.1);
      tr.say(S, t, { text: 'finally.', from: 'whale', at: e, t0: Q.fin - 0.4, t1: Q.now - 0.45, side: 'left' });
      tr.say(S, t, { text: 'now.', from: 'whale', at: e, t0: Q.now - 0.4, t1: Q.about - 0.42, side: 'left' });
      tr.say(S, t, { text: 'about the boats.', from: 'whale', at: R.w.headWorld(0, 0.35, -0.2), t0: Q.about - 0.4, side: 'up' });
    },
    sfx: [[0, 'drumroll', { dur: Q.is - 0.05, gain: -5 }], [Q.is + 0.05, 'music_stop', { dur: 5 }], [Q.is + 0.1, 'waves', { dur: 4.8, gain: -4 }], [Q.fin - 0.3, 'steam', { dur: 1.1, gain: 2 }], [Q.fin, 'tr_ding'], [Q.fin + 0.3, 'crowd_cheer', { gain: -7, dur: 1.4 }], [Q.now, 'tr_ding'], [Q.cork, 'cork'], [Q.about, 'tr_ding'], [Q.boats + 0.45, 'ship_horn', { gain: -12, pan: 0.5 }]],
    doc: { visual: 'The whale exhales one long blow: “finally.” The crew erupts. “now.” It lifts a flipper out of the water and points at the container ship on the horizon: “about the boats.” The celebration freezes: arms in the air, champagne foam and cork hanging above the bottle.', acting: 'Hope → jumping joy → frozen mid-cheer; only the eyes move, over to the ship, and the grins turn awkward. The whale does not blink first.', camera: 'Close three-shot with the whale, slow push-in; cut wide on “about the boats” to bring in the ship.', env: 'Research boat, flat sea, the ship far behind.', audio: 'Drum roll, then the music stops dead; blow, cheer, cork – and just waves, and one distant horn.', transition: 'Holds on the freeze, then a hard cut.' } },
];
export const shots = [...s61, ...s62, ...s63];
shots[shots.length - 1].end = END_T;
export const END = END_T;
