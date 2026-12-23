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
const biscuit = (o) => new Dog({ colors: { cream: 0xf1e6d2, caramel: 0xc39263, white: 0xeef0f4 }, ...o });     // ten years older, a little paler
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
  add(0.8, 0.3, lines('sniff here', coral), [-3.1, 0.42, 2.66], { k: 3 }); add(0.74, 0.3, lines('good dogs →', coral), [0.55, 0.42, 3.16], { k: 4 }); add(0.8, 0.3, lines('no digging', coral), [2.5, 0.42, 2.46], { k: 5 });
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
      const p = push(S, t); S.stage.cam([0.75 - 0.25 * p, 1.65, 8.2 - 0.8 * p], [-0.35, 1.5, 0.4], 36);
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
      S.stage.cam([lerp(0.35, -0.15, back), lerp(1.3, 2.0, back), lerp(6.1, 10.1, back) - 0.25 * p], [lerp(-0.95, -0.3, back), lerp(1.1, 1.72, back), 0.8], 35);
      R.set.update(t + 6); R.set.house.setOpen(tw(t, 0, 0.4, 0, 1, ease.outBack)); R.tree.scale.setScalar(1.22);
      const m = R.m, d = R.d, up = B.is + 0.1;
      m.reset(t).idle(t); m.walkBetween(t, 0.2, 1.45, [-1.2, -0.3], [-1.45, 2.3], { cycles: 3 }); m.p.y = 0.24 * (1 - tw(t, 0.75, 1.0, 0, 1));
      m.p.yaw = t > 1.4 ? 0.05 : m.p.yaw;
      m.mood([[0, 'pleased'], [B.first, 'happy'], [B.is - 0.1, 'confused'], [B.signs - 0.6, 'surprise'], [B.signs, 'wow']], t); m.pose([[0, 'rest'], [B.signs - 0.05, 'armsWide']], t);
      if (t > B.first) m.lookAt(kf(t, [[B.first, [-3.1, 1.7, 5]], [B.is, [-3.1, 1.7, 5]], [B.is + 0.25, [2.5, 1.7, 5]], [B.signs - 0.3, [2.5, 1.7, 5]], [B.signs - 0.05, [-0.6, 4.6, 6]]]));
      m.apply();
      d.reset(t).idle(t); const w = tw(t, 0.7, 1.95, 0, 1, ease.inOut); d.p.x = lerp(-1.2, -0.45, w); d.p.z = lerp(-0.3, 2.9, w); d.p.y = 0.24 * (1 - tw(t, 1.0, 1.3, 0, 1)); d.p.yaw = w < 1 ? 0.2 : 0.45; if (w > 0 && w < 1) d.walk(w * 9, 1);
      d.p.tail = 1.5; d.express(t > up ? 'excited' : 'happy'); if (t > up) { d.p.headYaw = 0.55; d.p.headPitch = 0.1; } d.p.y += 0.1 * bump(t, B.signs, 0.35); d.apply();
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
      ui.counter(S, t, { x: 560, y: 175, from: 2, to: 400, t0: 0.25, t1: C.lang + 0.15, size: 96, prefix: 'languages: ', tIn: 0.05 });
    },
    sfx: [[0, 'swish'], [0.2, 'type_on', { gain: -4 }], [0.75, 'type_on', { gain: -4 }], [1.3, 'type_on', { gain: -5 }], [C.lang + 0.15, 'ding', { gain: -5 }]],
    doc: { visual: 'One huge blue street sign: “welcome / bienvenue / willkommen / bienvenido…” scrolls and scrolls. A counter races up to “languages: 400”.', acting: 'Mango reads down, up, down, hands on his cheeks, until he is dizzy; Biscuit nods along with the scrolling, head tilted.', camera: 'Medium shot, gentle push-in.', env: 'A greener high street with flower boxes and roof gardens.', audio: 'Ratcheting text ticks, a ding on 400.', transition: 'Cut in on “One of them”.' } },
  { id: '6.1d', start: T61d, build: signStreet,
    update(S, t, R) {
      const tilt = tw(t, 0.02, D.pig - 0.1, 0, 1, ease.inOut), p = push(S, t); R.set.update(t + 3); R.m.root.visible = false; R.d.root.visible = false;
      S.stage.cam([SX + 0.25, lerp(1.6, 0.92, tilt), 3.35 - 0.25 * p], [SX + 0.05, lerp(1.75, 0.84, tilt), 0.4], 27);
      const pk = Math.max(bump(t, D.p1 - 0.1, 0.2), bump(t, D.p2 - 0.1, 0.2));
      R.sign.paint(paintWelcome(1, t > D.p2 ? 2 : t > D.p1 ? 1 : 0, clamp((t - D.pig + 0.2) / 0.2)));
      const g = R.pg, read = tw(t, 0.15, D.pig, 0, 1); g.reset(t).idle(t, 0.3); g.p.x = lerp(SX + 0.3, SX + 0.98, tw(t, 0.25, D.pig + 0.25, 0, 1, ease.inOut)); g.p.y = SY - SH / 2 - 0.035; g.p.z = 0.64; if (t > 0.25 && t < D.pig + 0.25) g.walk(t * 4);
      g.p.yaw = -PI / 2 - 0.35 + 1.25 * bump(t, D.p2 + 0.3, 5); g.p.headYaw = -0.25 + 0.3 * Math.sin(read * 14); g.p.headPitch = 0.3 * (bump(t, D.pig + 0.05, 0.2) + bump(t, D.pig + 0.28, 0.2)); g.p.peck = 0.42 * pk; g.p.x -= 0.12 * pk; g.apply();
      const q = S.stage.project([SX - 0.55, 0.86, 0.4]); S.ov.label({ text: 'pigeon', x: 430, y: 330, size: 110, t, t0: D.pig, arrowTo: [q[0], q[1] - 50], arrowFrom: [30, 75], bend: -0.25 });
    },
    sfx: [[0.05, 'swish', { gain: -6 }], [D.pig, 'pop'], [D.pig + 0.12, 'pigeon'], [D.p1, 'tap'], [D.p2, 'tap', { pitch: 2 }], [D.p2 + 0.12, 'ding', { gain: -8 }]],
    doc: { visual: 'Tilt down to the last line of the sign: three-toed footprints and peck marks. A pigeon paces along it, reading – then pecks in a correction, twice. Label: “pigeon”.', acting: 'Head jerks from word to word, two satisfied nods, tap-tap, then an editor’s look at us.', camera: 'Close-up, tilting down the sign.', env: 'The foot of the welcome sign, a yellow ledge.', audio: 'A coo, two dry pecks, a tiny ding.', transition: 'Hard cut to the planning meeting.' } },
];

// ───────── 6.2 — green bridges ─────────
const T62b = at('6.2', 'Highways') - 0.12, T62c = at('6.2', 'That part') - 0.12, T62d = at('6.2', 'The difference') - 0.14, T62e = at('6.2', 'And') - 0.12;
const E = { bec: at('6.2', 'because') - T62a, res: at('6.2', 'residents') - T62a, asked: at('6.2', 'asked') - T62a };
const F = { so: at('6.2', 'so animals') - T62b - 0.1 };
const G = { real: at('6.2', 'real') - T62c, chart: at('6.2', 'and where') - T62c - 0.1, coll: at('6.2', 'collisions') - T62c, drop: at('6.2', 'dropped') - T62c };
const I = { deer: at('6.2', 'deer') - T62d, file: at('6.2', 'file') - T62d, them: at('6.2', 'themselves') - T62d }; I.st = I.them + 0.12;
const J = { word: at('6.2', 'word') - T62e, head: at('6.2', 'headlights') - T62e }; J.cut = 0.92; J.dim = J.head + 0.6; J.sh = J.dim + 0.32;

/** deer + fawn + raccoon walking over the bridge; u0 = where the deer is on the path at t = 0 */
function bridgeSet(S) {
  const R = { set: city.highway(S, { n: 16, speed: 6 }), br: petkit.wildlifeBridge({ parent: S.scene, pos: [14, 0, 0] }) }, P = R.br.root;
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
  tr.drawSpecies(c, 'deer', w * 0.24, h * 0.86, h * 0.17, '#9a6240');
  if (stamped) { c.save(); c.translate(w * 0.58, h * 0.77); c.rotate(-0.18); c.strokeStyle = c.fillStyle = '#e03d32'; c.lineWidth = 8; c.strokeRect(-w * 0.35, -h * 0.08, w * 0.7, h * 0.16); c.font = `900 ${h * 0.1}px ${FONT}`; c.fillText('approved', 0, 2, w * 0.62); c.restore(); } };

const s62 = [
  { id: '6.2a', start: T62a,
    build(S) {
      const R = { set: rooms.meetingRoom(S, { seats: 6 }) }, sc = S.scene; R.set.chairs.forEach((c) => { c.visible = true; }); const hide = (c) => { (c.root || c).visible = false; }; hide(R.set.chairs[4]); hide(R.set.chairs[5]);
      R.may = cast('mayor'); R.eng = cast('maker', { hat: 'hardhat', ears: 'none' }); sc.add(R.may.root, R.eng.root);
      R.deer = new Deer({ parent: sc }); R.rac = new Raccoon({ parent: sc, scale: 1.55 }); R.sq = new Squirrel({ parent: sc, scale: 1.45 }); R.pg = new Pigeon({ parent: sc, scale: 1.05 });
      mesh(geo.cyl(0.3, 0.34, 0.62, 18), toon(0xffc83d), { parent: sc, pos: [1.98, 0.31, -0.1] });                             // the raccoon's stool
      const y = 0.66, tb = group({ parent: sc, pos: [0, y, -0.42] }), box = (w, h, d, col, x, z) => mesh(geo.rbox(w, h, d, 0.015), toon(col), { parent: tb, pos: [x, h / 2, z] });
      box(1.9, 0.03, 0.86, 0x8fd474, 0, 0); box(1.9, 0.034, 0.12, 0x5a6078, 0, 0.22); box(0.12, 0.034, 0.86, 0x5a6078, -0.42, 0); mesh(geo.cyl(0.2, 0.2, 0.04, 28), toon(0xf4ead2), { parent: tb, pos: [0.12, 0.02, -0.06] });
      [[-0.75, -0.25, 0.26, 0xff8a80], [-0.62, 0.02, 0.16, 0xffd166], [-0.2, -0.3, 0.3, 0x6aa8ff], [0.5, -0.28, 0.24, 0xc6a4ff], [0.75, -0.2, 0.34, 0xff9f43], [0.78, 0.04, 0.15, 0x4dc9b0]].forEach(([x, z, h, c]) => { box(0.16, h, 0.15, c, x, z); mesh(geo.cone(0.12, 0.08, 4), toon(0x7a4fc0), { parent: tb, pos: [x, h + 0.04, z], rot: [0, PI / 4, 0] }); });
      R.statue = group({ parent: tb }); mesh(geo.cyl(0.05, 0.06, 0.07, 14), toon(0xb9c0cf), { parent: R.statue, pos: [0, 0.035, 0] }); { const p = new Pigeon({ parent: R.statue, pos: [0, 0.07, 0], scale: 0.5 }); p.reset(0); p.apply(); p.root.traverse((o) => { if (o.isMesh) o.material = toon(0xd9b25a, { spec: 0.5 }); }); }
      R.tree = city.tree({ parent: tb, pos: [-0.24, 0.02, 0.0], s: 0.13 });
      const note = (text, color, pos, ry = 0) => props.stickyNote({ text, size: 0.3, color, parent: sc, pos, rot: [-0.12, ry, 0] });
      note('more\ntrees', 0x9be36e, [-0.98, y + 0.15, 0.06], 0.1); note('more\nstatues', 0x8fd0ff, [1.02, y + 0.15, 0.06], -0.1);
      R.nD = note('bridge,\nplease', 0xffe36e, [0, 0, 0]); R.nR = note('bins:\nlids off', 0xffa9c8, [0, 0, 0]);
      R.set.screen.draw((c, w, h) => { c.fillStyle = '#1b2140'; c.fillRect(0, 0, w, h); c.fillStyle = '#63f5e1'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * 0.25}px ${FONT}`; c.fillText('new town plan', w / 2, h * 0.36, w * 0.9); c.fillStyle = '#fff'; c.font = `700 ${h * 0.14}px ${FONT}`; c.fillText('comments: everyone', w / 2, h * 0.68, w * 0.86); });
      return R;
    },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([0.35 - 0.3 * p, 2.0 - 0.1 * p, 4.7 - 0.55 * p], [0, 1.02, -0.6], 34);
      const sit = (h, i, yaw = 0) => { const a = R.set.anchors.seats[i]; h.p.x = a.pos[0]; h.p.z = a.pos[2]; h.p.yaw = yaw; h.sit(0.42); };
      const push1 = tw(t, E.res - 0.25, E.asked, 0, 1, ease.inOut), sx = lerp(0.52, 0.12, push1), plant = E.bec + 0.35;
      R.statue.position.set(sx, 0.045, lerp(0.02, -0.06, push1)); R.tree.scale.setScalar(Math.max(0.001, pop(t, plant + 0.1, 0.35)));
      const m = R.may, e = R.eng; m.reset(t).idle(t); sit(m, 1, 0.1); m.mood([[0, 'proud'], [plant + 0.1, 'surprise'], [E.res, 'suspicious'], [E.asked + 0.05, 'pleased']], t); m.lookAt(t < plant - 0.1 ? [-2.2, 1.2, 0.4] : t < E.res - 0.2 ? [-0.3, 0.7, 0] : [sx, 0.75, 0]); if (t > E.asked) m.nod(t, E.asked + 0.05, 2); m.apply();
      e.reset(t).idle(t); sit(e, 2, -0.1); e.mood([[0, 'neutral'], [E.bec, 'thinking'], [E.res, 'surprise'], [E.asked, 'happy']], t); e.lookAt(t < E.bec ? [2, 1, 0.3] : [sx, 0.75, 0]); e.gesture('chin'); e.apply();
      const d = R.deer; d.reset(t).idle(t); d.p.x = -2.35; d.p.z = 0.05; d.p.yaw = 1.0; d.express(t > E.asked ? 'pleased' : 'calm'); d.p.earL = 0.6; d.p.headYaw = 0.15 * Math.sin(t); d.p.headPitch += 0.25 * bump(t, 0.7, 0.4); d.apply();
      { const q = d.headWorld(0, -0.1, 0.24); R.nD.position.set(q.x + 0.06, q.y - 0.16, q.z + 0.06); R.nD.rotation.set(0, 0.25, 0.06); }
      const r = R.rac; r.reset(t).idle(t); r.p.x = 1.98; r.p.y = 0.62; r.p.z = -0.1; r.p.yaw = -0.6; r.mood([[0, 'sneaky'], [E.bec + 0.2, 'smug'], [E.asked, 'delighted']], t); r.p.handR = [-0.16, 0.36 + 0.03 * Math.sin(t * 5), 0.17]; r.p.gripR = 'fist'; r.apply(); { const q = r.headWorld(0, -0.17, 0); R.nR.position.set(q.x - 0.34, q.y - 0.12, q.z + 0.3); R.nR.rotation.set(0, -0.12, -0.08 + 0.05 * Math.sin(t * 5)); }
      const s = R.sq; s.reset(t).idle(t); s.p.x = -0.5; s.p.y = 0.69; s.p.z = -0.2 + 0.02; s.p.yaw = 0.75; s.mood([[0, 'thinking'], [plant + 0.15, 'smug'], [E.res, 'neutral']], t); const pt = bump(t, plant - 0.2, 0.5); s.p.bodyPitch = 0.35 * pt; s.p.tail = bump(t, plant + 0.2, 0.4); if (pt > 0) { s.p.armL = [0.06, 0.1, 0.1]; s.p.armR = [-0.02, 0.1, 0.11]; } s.apply();
      const g = R.pg; g.reset(t).idle(t, 0.4); g.p.x = sx + 0.25 - 0.02 * bump(t, E.asked, 0.3); g.p.y = 0.69; g.p.z = -0.42 + 0.0; g.p.yaw = -PI / 2 + 0.3 + (t > E.asked + 0.1 ? 0.9 * ease.out(clamp((t - E.asked - 0.1) / 0.2)) : 0); if (push1 > 0 && push1 < 1) { g.walk(t * 3.5); g.p.headPitch = 0.25; } g.apply();
    },
    sfx: [[0, 'murmur', { dur: 3, gain: -4 }], [E.bec + 0.45, 'pop'], [E.bec + 0.5, 'squirrel', { gain: -8, pan: -0.3 }], [E.res - 0.2, 'scrape', { gain: -10 }], [E.res + 0.3, 'scrape', { gain: -10 }], [E.asked, 'clink'], [E.asked + 0.15, 'pigeon', { gain: -6, pan: 0.2 }]],
    doc: { visual: 'A town-planning meeting around a model of the city: mayor, engineer – and a deer, a raccoon, a squirrel and a pigeon, each with a sticky note. The squirrel plants a tiny tree; the pigeon shoves a tiny golden pigeon statue into the middle of the square.', acting: 'The mayor goes from proud to suspicious to charmed and nods; the raccoon grins behind its note; the pigeon steps back and admires its work.', camera: 'Wide over the table, slow push-in toward the model.', env: 'Bright teal meeting room, wall screen “new town plan – comments: everyone”.', audio: 'Meeting murmur, a pop for the tree, small scrapes of the statue, a proud coo.', transition: 'Hard cut to the motorway.' } },
  { id: '6.2b', start: T62b, build: bridgeSet,
    update(S, t, R) {
      if (t < F.so) { const u = clamp(t / F.so); S.stage.cam([1.2 + 0.9 * u, 3.0, 0.4], [14, 5.2, 0.2], 36); } else { const u = (t - F.so) / (S.dur - F.so); S.stage.cam([4.4 + 0.5 * u, 13.2 - 0.6 * u, 10.5 - 1.2 * u], [14, 3.7, 0.4], 34); }
      R.set.update(t); crossing(R, t, 0.49, 1, 1.05); R.deer.apply(); R.fawn.apply(); R.rac.apply();
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.1, 'car_pass', { gain: -6 }], [F.so, 'swish', { gain: -7 }], [F.so + 0.1, 'birds', { dur: 1.7, gain: -4 }], [F.so + 0.5, 'car_pass', { gain: -10 }]],
    doc: { visual: 'Cars stream along a motorway and under a broad green overpass with trees on it. On top, a deer and her fawn stroll across at their own pace, a raccoon waddling behind.', acting: 'The deer unhurried and content, the fawn with a skip in its step, the raccoon delighted.', camera: 'First from the road driving toward the bridge, then a cut to a high aerial drifting in.', env: 'Sunny motorway, candy skyline, planted green bridge.', audio: 'Traffic whoosh, then up on the bridge just birdsong.', transition: 'Cut to the bridge up close on “That part is real”.' } },
  { id: '6.2c', start: T62c,
    build(S) { const R = bridgeSet(S); R.card = ui.screenCard(S, { px: 1210, py: 600, pw: 980, ph: 740, dist: 3, bob: 3, glow: false, parent: S.scene, draw: () => {} }); return R; },
    update(S, t, R) {
      const p = push(S, t), k = tw(t, G.chart - 0.1, G.chart + 0.35, 0, 1, ease.inOut);
      S.stage.cam([6.6 + 0.5 * p, 6.9, 7.6 - 0.5 * p], [14.3 + 0.4 * k, 5.1, 1.2 - 3.6 * k], 30);
      R.set.update(t + 4); crossing(R, t, 0.47, 1, 0.62); if (t > G.chart) { R.deer.p.headYaw = 0; } R.deer.apply(); R.fawn.apply(); R.rac.apply();
      R.card.update(t, Math.max(0, pop(t, G.chart, 0.35)), drawBars(t - G.chart));
      real(S, t, G.real - 0.25);
    },
    sfx: [[0, 'birds', { dur: 3.6, gain: -5 }], [G.real - 0.1, 'success', { gain: -8 }], [G.chart, 'pop'], [G.coll, 'blip'], [G.drop, 'slide', { gain: -8 }], [G.drop + 0.45, 'thud', { gain: -9 }]],
    doc: { visual: 'Close on the animals walking over the planted bridge; pill “real today”. Then a plain two-bar chart: “collisions – before” (tall) and “after”, which drops to a stub on “dropped”. Caption: “where crossings were built”.', acting: 'Deer, fawn and raccoon simply walk; the bar does the falling.', camera: 'Eye-level with the animals, then a pan aside to make room for the chart.', env: 'Green bridge above the motorway.', audio: 'Birdsong, a soft success chime, a slide and a small thud for the falling bar.', transition: 'Hard cut to an office on “The difference is”.' } },
  { id: '6.2d', start: T62d,
    build(S) {
      const sc = S.scene, R = { set: rooms.office(S, { desks: 2, approve: false, sign: 'teamwork!' }) };
      mesh(geo.rbox(0.8, 0.86, 1.5, 0.05), toon(0x3f8f97), { parent: sc, pos: [0.35, 0.43, 1.7] }); mesh(geo.rbox(0.95, 0.07, 1.65, 0.03), toon(0xe7c9a0), { parent: sc, pos: [0.35, 0.89, 1.7] });
      R.sign = board(2.3, 0.46, lines('roads department', '#234a7a'), { parent: sc, pos: [0.35, 2.36, 1.1] }); for (const x of [-0.6, 1.3]) post(sc, x, 1.06, 2.2, 0x9aa7b4);
      R.num = petkit.takeANumber({ parent: sc, pos: [-2.15, 0, 1.0], rot: [0, 0.3, 0], serving: 12, next: 13 });
      R.deer = new Deer({ parent: sc, antlers: true, scale: 1.02 }); R.cl = cast('teacher'); sc.add(R.cl.root);
      R.form = board(0.6, 0.78, drawForm(false), { parent: sc, px: 420 }); R.stamp = props.stampTool({ parent: sc }); S.stage.light([0.35, 0.8, 0.7], [0, 0.9, 1.6], 4); return R;
    },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([-0.1 + 0.15 * p, 1.65, 6.35 - 0.45 * p], [-0.05, 1.32, 1.5], 31);
      const come = tw(t, 0, 0.75, 0, 1, ease.out), hit = bump(t, I.st - 0.16, 0.32), done = t > I.st, d = R.deer;
      d.reset(t).idle(t); d.p.x = lerp(-1.9, -1.02, come); d.p.z = 1.75; d.p.yaw = 1.0; if (come < 1) d.walk(come * 1.6, 1); d.mood([[0, 'calm'], [I.file, 'alert'], [I.st + 0.1, 'pleased']], t); d.p.earL = d.p.earR = 0.5; d.p.headPitch += 0.12 * bump(t, I.file, 0.35) - 0.12 * bump(t, I.st + 0.2, 0.5); d.apply();
      const mo = d.headWorld(0, -0.1, 0.24), f = R.form; f.position.set(mo.x + 0.16, mo.y - 0.36 - 0.03 * hit, mo.z + 0.26); f.rotation.set(0, 0.16, 0.04 * Math.sin(t * 3) * (done ? 0 : 1) - 0.03); f.paint(drawForm(done));
      const c = R.cl, st = f.localToWorld(V3(0.1, -0.2, 0.05)); c.reset(t).idle(t); c.p.x = 1.35; c.p.z = 1.55; c.p.yaw = -0.8; c.mood([[0, 'bored'], [I.deer, 'neutral'], [I.file + 0.1, 'surprise'], [I.them - 0.2, 'determined'], [I.st + 0.15, 'pleased']], t); c.lookAt(t < I.deer - 0.1 ? [0.4, 0.9, 2.2] : [mo.x, mo.y + (t < I.file ? 0.25 : -0.2), mo.z]);
      const rest = V3(0.55, 1.0, 2.1), k = tw(t, I.st - 0.5, I.st, 0, 1, ease.in) * (1 - tw(t, I.st + 0.12, I.st + 0.5, 0, 1, ease.out)), h = rest.clone().lerp(st, k); h.y += 0.35 * bump(t, I.st - 0.5, 0.5); if (t > 0.9) c.p.handWorldR = [h.x + 0.12, h.y + 0.1, h.z + 0.05]; c.p.gripR = 'fist'; c.apply();
      R.stamp.position.set(h.x, h.y - (1 - k) * 0.06, h.z); R.stamp.rotation.set(0, 0, 1.45 * k); R.num.set(t < 0.5 ? 12 : 13, 14);
      made(S, t, 0.25);
    },
    sfx: [[0, 'murmur', { dur: 2, gain: -8 }], [0.1, 'footstep', { n: 3, gain: -6 }], [0.5, 'ding', { gain: -6, pan: -0.5 }], [I.file, 'snort', { gain: -7 }], [I.st, 'stamp'], [I.st + 0.3, 'success', { gain: -8 }]],
    doc: { visual: 'A counter under the sign “roads department”. A buck steps up from the take-a-number post with a form in its mouth – “form 12-b: bridge request” – and the clerk stamps it: “approved”. Pill: “made up (for now)”.', acting: 'The buck is patient and correct, then pleased; the clerk goes bored → surprised → determined → stamp.', camera: 'Medium two-shot across the counter, slow push-in.', env: 'City office, counter, number dispenser.', audio: 'Counter ding, hooves, a snort, a firm stamp.', transition: 'Hard cut to a dark road.' } },
  { id: '6.2e', start: T62e,
    build(S) {
      const sc = S.scene, R = N.countryRoad(S, { time: 'night' }); R.sign.root ? R.sign.root.visible = false : R.sign.visible = false;
      S.stage.look({ lightCol: 0xc9d6ff, shadeCol: 0x7a82cc }); S.stage.light([0.5, 0.7, 0.8], [0.8, 0.8, 0.5], 5);
      R.car = city.pod({ parent: sc, color: 0x35c7b4, pos: [0, 0.03, 0.2] }); R.car.screen.mesh.visible = false; R.m = mango(); R.deer = new Deer({ parent: sc, glasses: 'shades' });
      const plain = new Deer({}), a = [], b = []; R.deer.root.traverse((o) => o.isMesh && a.push(o)); plain.root.traverse((o) => o.isMesh && b.push(o)); const i0 = Math.max(0, a.findIndex((o, i) => !b[i] || o.geometry.attributes.position.count !== b[i].geometry.attributes.position.count)); R.shades = a.slice(i0, i0 + a.length - b.length);
      R.gl = [-0.66, 0.66].map((x) => glow(0xfff0b8, 2.2, 1, { parent: sc, pos: [x, 0.7, 1.75] })); R.spot = mesh(geo.circle(1, 40), toon(0xfff2b0, { transparent: true, opacity: 0.4, flat: 1, rim: 0 }), { parent: sc, pos: [0, 0.06, 5.2], rot: [-PI / 2, 0, 0], scale: [2.1, 3.0, 1], cast: false }); return R;
    },
    update(S, t, R) {
      R.update(t); const dim = tw(t, J.dim, J.dim + 0.12, 1, 0.16), d = R.deer, m = R.m, first = t < J.cut, sh = tw(t, J.sh, J.sh + 0.3, 0, 1, ease.in);
      R.car.update(t, 0); R.gl.forEach((g) => { g.material.opacity = 0.95 * dim; g.scale.setScalar(first ? 1.2 : 0.7 + 1.5 * dim); g.visible = !first; }); R.spot.material.uniforms.uOpacity.value = 0.42 * dim;
      d.reset(t).idle(t, first ? 0.3 : 1);
      if (first) { S.stage.cam([0.75, 1.5, 0.9 + 0.35 * t], [-0.1, 0.98, 5.2], 30); d.p.x = -0.1; d.p.z = 5.4; d.p.yaw = PI + 0.25; d.express('squint'); R.car.root.visible = false; }
      else { const u = (t - J.cut) / (S.dur - J.cut); S.stage.cam([2.0 - 0.12 * u, 1.55, 5.3 - 0.3 * u], [0.92, 1.18, 0.1], 29); R.car.root.visible = true;
        const w = tw(t, J.cut - 0.3, J.cut + 0.3, 0, 1, ease.out), tp = bump(t, J.cut + 0.42, 0.16) + bump(t, J.cut + 0.64, 0.16); d.p.x = lerp(2.5, 1.82, w); d.p.z = lerp(1.3, 0.3, w); d.p.yaw = -1.0; if (w < 1) d.walk(w * 1.5, 1);
        d.mood([[0, 'annoyed'], [J.dim + 0.1, 'calm'], [J.sh + 0.3, 'pleased']], t); d.p.x -= 0.12 * tp; d.p.headPitch += 0.22 * tp; d.p.mouth = 0.5 * Math.abs(Math.sin(t * 11)) * (t > J.word - 0.1 && t < J.head + 0.5 ? 1 : 0); d.p.headTilt += -0.12 * bump(t, J.sh + 0.25, 0.4); if (sh >= 1) d.p.headYaw = 0.5 * ease.out(clamp((t - J.sh - 0.35) / 0.2)); }
      d.apply(); R.shades.forEach((o) => { o.visible = sh > 0; o.position.y = 0.55 * (1 - sh); });
      m.reset(t).idle(t); city.sitIn(m, R.car.seats[0]); m.p.yaw = 0.35; m.mood([[0, 'shock'], [J.word + 0.15, 'confused'], [J.head, 'sheepish'], [J.sh + 0.35, 'surprise']], t); m.gesture('drive'); if (!first) { m.p.headYaw = 0.45; m.p.lookX = 0.7; } m.p.lean = 0.12 * bump(t, J.dim - 0.1, 0.3); m.apply();
      if (!first) tr.say(S, t, { text: 'we need to talk about these.', from: 'deer', at: d.headWorld(0, 0.3, 0), t0: J.cut + 0.05, t1: J.sh - 0.1, decode: 0.15, side: 'up', maxWidth: 520 });
      if (first) S.ov.add((c) => { for (const x of [-40, 1960]) { const g = c.createRadialGradient(x, 1010, 10, x, 1010, 700); g.addColorStop(0, 'rgba(255,246,205,0.95)'); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } });
    },
    sfx: [[0, 'cricket', { gain: -8 }], [0.02, 'hum', { dur: 0.9, gain: -8 }], [J.cut - 0.15, 'footstep', { n: 2, gain: -5 }], [J.cut + 0.45, 'tr_ding'], [J.cut + 0.5, 'tap'], [J.cut + 0.72, 'tap'], [J.dim, 'click'], [J.sh + 0.28, 'clink'], [J.sh + 0.34, 'rimshot', { gain: -9 }]],
    doc: { visual: 'A country road at night: a deer in full beam, squinting. Instead of freezing it walks round to the driver’s window and taps on the glass: “we need to talk about these.” Mango dips the lights. A pair of sunglasses drops onto the deer’s nose.', acting: 'Squint → annoyed double tap → satisfied nod toward us; Mango shocked → confused → sheepish.', camera: 'From behind the headlights, then a cut to the driver’s window with the car’s lights flaring into the lens.', env: 'Starry night, winding lane.', audio: 'Crickets, two taps on glass, the switch clicks, a small rimshot.', transition: 'Hard cut into the sunlit sea.' } },
];
export const shots = [...s61, ...s62];
export const END = bs("6.3") - 0.12; shots.at(-1).end = END;
