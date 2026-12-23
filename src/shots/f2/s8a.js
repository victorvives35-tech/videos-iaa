// SECTION 8 (first part) · beats 8.1 – 8.4 — the one species the app can't translate: us
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow } from '../../engine/core.js';
import { at, bs, section } from '../../engine/timeline2.js';
import { cast } from '../../engine/cast.js';
import { Dog, Cat } from '../../engine/animals.js';
import { Cow, hayBale } from '../../engine/farm.js';
import { Bird } from '../../engine/birds.js';
import { Whale } from '../../engine/sea.js';
import { drawAIFace, FONT } from '../../engine/overlay.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as stages from '../../engine/stages.js';
import * as city from '../../engine/city.js';
import * as F from '../../engine/fx.js';
import * as props from '../../engine/props.js';

const PI = Math.PI, UI = ui.UI;
const START = section(8).sting.end, END_T = bs('8.5') - 0.3;

// ───────── small shared helpers ─────────
const smooth01 = (t, a, b) => tw(t, a, b, 0, 1, ease.inOut);
const mango = (S) => { const m = cast('mango', { acc: ['scarf'] }); S.scene.add(m.root); return m; };          // ten years later: the scarf
function txt(c, s, x, y, size, col, { maxW, align = 'center', weight = 900 } = {}) { c.font = `${weight} ${size}px ${FONT}`; const w = c.measureText(s).width; if (maxW && w > maxW) c.font = `${weight} ${size * maxW / w}px ${FONT}`; c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); }
/** the giant phone of 2.6c: 1.02 × 1.86 m, screen canvas 540 × 1000 (= 400 × 740 virtual units) */
function bigPhone(S, pos) {
  const g = group({ parent: S.scene, pos }); mesh(geo.rbox(1.02, 1.86, 0.09, 0.1), toon(0x2a2438, { spec: 0.4 }), { parent: g });
  const tx = canvasTex(540, 1000, () => {}, { dynamic: true }); mesh(geo.plane(0.94, 1.74), toon(0xffffff, { map: tx.tex, flat: 1, rim: 0 }), { parent: g, pos: [0, 0, 0.0465], cast: false });
  return { g, tx };
}
const MANY = ['dog', 'cat', 'bird', 'whale', 'cow', 'pig', 'chicken', 'bee', 'elephant', 'bat', 'squirrel', 'deer', 'octopus', 'goose', 'mosquito', 'fish'];
const LONG = Array.from({ length: 64 }, (_, i) => MANY[i % MANY.length]);
/** the endless language list; blur 0..1 smears it vertically; band = the one coral row: { y (virtual), name, tape 0..1 } */
function langList(c, w, h, { scroll, t, blur = 0, band }) {
  tr.drawLangs(c, w, h, { items: LONG, scroll, t });
  if (blur > 0.02) { const top = 100 * w / 400; c.save(); c.globalAlpha = 0.34 * blur; for (const d of [26, -34, 58]) c.drawImage(c.canvas, 0, top, w, h - top, 0, top + d * blur, w, h - top); c.restore(); }
  c.save(); c.scale(w / 400, w / 400);
  c.fillStyle = UI.panelL || '#2a2d55'; c.beginPath(); c.roundRect(300, 27, 88, 50, 24); c.fill(); txt(c, '1M+', 344, 53, 27, UI.mint);
  if (band && band.y < 900 && band.y > -200) { const y = band.y;
    c.fillStyle = UI.navy; c.fillRect(0, y - 78, 400, 156); c.fillStyle = UI.coral; c.beginPath(); c.roundRect(10, y - 66, 380, 132, 30); c.fill();
    ui.drawIcon(c, 'warn', 68, y, 78, '#ffffff', { ink: UI.coral }); txt(c, 'error', 122, y - 32, 38, '#fff', { align: 'left' });
    if (band.name) txt(c, band.name, 122, y + 24, 66, '#fff', { align: 'left' });
    if (band.tape) { c.save(); c.translate(244, y + 24); c.rotate(-0.035 - 0.1 * band.lift); c.fillStyle = '#efe0b4'; c.beginPath(); c.moveTo(-132, -33); for (let i = 0; i <= 6; i++) c.lineTo(-132 + (i % 2 ? 7 : 0), -33 + i * 11); for (let i = 6; i >= 0; i--) c.lineTo(132 - (i % 2 ? 7 : 0), -33 + i * 11 - 16 * band.lift); c.closePath(); c.fill(); c.fillStyle = 'rgba(160,120,60,0.25)'; c.fillRect(-120, -8, 240, 5); c.fillRect(-120, 14, 240, 4); c.restore(); } }
  c.restore();
}
/** the kitchen-table laboratory of 8.2b / 8.2f */
function testLab(S) {
  const R = { set: rooms.room(S, { w: 11, d: 9, h: 5.2, wallZ: -2, wall: 0x6f8fe0, wall2: 0x6484d4, floor: 'wood', light: { dir: [-0.3, 0.8, 0.6], focus: [0, 0.7, 0.2], size: 3.2 } }) };
  R.set.addToWall(rooms.windowWall({ view: 'day', curtainColor: 0xffc62c }), -2.2, 1.95); R.set.addToWall(rooms.poster({ text: 'science!', bg: 0xffd35c, color: 0x2a2438, w: 1.0, h: 0.7 }), -0.45, 2.15); rooms.plant({ parent: S.scene, pos: [2.7, 0, -1.4], kind: 'tall' });
  rooms.diningTable({ parent: S.scene, pos: [0, 0, 0.2], w: 2.5, d: 0.95, color: 0xf4c98c }); rooms.stool({ parent: S.scene, pos: [-1.05, 0, -0.45], h: 0.5, color: 0xe8604c });
  R.dog = new Dog({ parent: S.scene, glasses: 'reading', labcoat: true }); R.cat = new Cat({ parent: S.scene });
  R.ph = props.phone({ parent: S.scene, scale: 1.75, glow: true }); R.mug = props.mug({ parent: S.scene, scale: 1.5, color: 0xff6b5e, steam: false }); return R;
}
/** a truly hideous hand-knitted jumper; origin = middle of the shoulder line */
function jumper(S) {
  const g = group({ parent: S.scene }), tx = canvasTex(512, 480, (c, w, h) => {
    const cols = ['#ff4fa3', '#a5e23b', '#ff8a1e', '#7a3be0']; for (let r = -1; r < 9; r++) { c.fillStyle = cols[(r + 4) % 4]; c.beginPath(); c.moveTo(0, r * 62); for (let i = 0; i <= 8; i++) c.lineTo(i * 64, r * 62 + (i % 2 ? 40 : 0)); for (let i = 8; i >= 0; i--) c.lineTo(i * 64, r * 62 + 64 + (i % 2 ? 40 : 0)); c.fill(); }
    c.fillStyle = '#c9a06a'; c.beginPath(); c.ellipse(250, 250, 138, 112, 0.09, 0, 7); c.fill(); for (const [x, y, d] of [[150, 165, -1], [352, 148, 1]]) { c.beginPath(); c.moveTo(x - 46, y + 36); c.lineTo(x + d * 20, y - 74); c.lineTo(x + 48, y + 28); c.fill(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(196, 226, 44, 0, 7); c.arc(318, 214, 27, 0, 7); c.fill(); c.fillStyle = '#1c1830'; c.beginPath(); c.arc(214, 240, 19, 0, 7); c.arc(306, 206, 12, 0, 7); c.fill();
    c.strokeStyle = '#1c1830'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(186, 300); c.quadraticCurveTo(238, 344, 262, 296); c.quadraticCurveTo(300, 330, 330, 282); c.stroke(); for (const s of [-1, 1]) for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(250 + s * 84, 280 + k * 10); c.lineTo(250 + s * 176, 262 + k * 28); c.stroke(); }
  });
  mesh(geo.rbox(0.58, 0.56, 0.1, 0.05), toon(0xff4fa3), { parent: g, pos: [0, -0.28, 0] }); mesh(geo.plane(0.55, 0.52), toon(0xffffff, { map: tx.tex, rim: 0 }), { parent: g, pos: [0, -0.285, 0.0515], cast: false });
  mesh(geo.torus(0.12, 0.035, 8, 20), toon(0xa5e23b), { parent: g, pos: [0, 0, 0], rot: [PI / 2, 0, 0] });
  g.arm = [[-1, 0xa5e23b, 0.3], [1, 0x7a3be0, 0.44]].map(([s, col, len]) => { const a = group({ parent: g, pos: [s * 0.3, -0.07, 0] }); mesh(geo.capsule(0.075, len), toon(col), { parent: a, pos: [0, -len / 2, 0] }); mesh(geo.sphere(0.07, 12, 10), toon(0xffd23c), { parent: a, pos: [0, -len - 0.1, 0.02] }); return a; });
  [[-0.2, -0.05], [0.2, -0.05], [0, -0.53]].forEach(([x, y], i) => mesh(geo.sphere(0.045, 12, 10), toon([0xffd23c, 0x37c8f0, 0xffd23c][i]), { parent: g, pos: [x, y, 0.07] })); return g;
}
// the giant “?” of 7.1a, built out of empty translation bubbles (hook, stem, dot); the dot is at the origin
const QM = []; for (let i = 0; i < 9; i++) { const a = PI * 1.02 - i / 8 * PI * 1.36; QM.push([0.95 * Math.cos(a), 1.795 + 0.79 * Math.sin(a)]); } QM.push([0.12, 0.89], [0.02, 0.585], [0, 0]);
function question(S) {
  const g = group({ parent: S.scene }), b = canvasTex(256, 192, (c) => { c.clearRect(0, 0, 256, 192); c.shadowColor = '#63f5e1'; c.shadowBlur = 16; c.fillStyle = '#fff'; c.strokeStyle = '#63f5e1'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); c.moveTo(96, 134); c.lineTo(112, 174); c.lineTo(146, 134); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.roundRect(26, 26, 204, 112, 40); c.fill(); c.stroke(); c.shadowBlur = 0; c.beginPath(); c.moveTo(100, 130); c.lineTo(113, 166); c.lineTo(141, 130); c.closePath(); c.fill(); });
  const m = QM.map(([x, y], i) => mesh(geo.plane(0.72, 0.54), toon(0xffffff, { map: b.tex, transparent: true, flat: 1, rim: 0 }), { parent: g, pos: [x, y, -0.02 * i], cast: false }));
  g.live = (t, amt = 1) => m.forEach((q, i) => { q.position.x = QM[i][0] + 0.03 * amt * Math.sin(t * 1.3 + i); q.position.y = QM[i][1] + 0.04 * amt * Math.sin(t * 1.7 + i * 1.9); q.rotation.z = 0.08 * Math.sin(t * 1.1 + i * 2); }); return g;
}
const wag = (d, t, k = 1) => { d.p.yaw += 0.07 * k * Math.sin(t * 19); d.p.sway += 0.05 * k * Math.sin(t * 19 + 0.6); };

// ───────── 8.1 — back to version one, and forward to the one error ─────────
const T1a = START, T1b = at('8.1', 'Version') - 0.12, T1c = at('8.1', 'Ten') - 0.12, T1d = at('8.1', 'And') - 0.12, T2a = bs('8.2') - 0.12;
const A1 = { day: at('8.1', 'day') - T1a, land: at('8.1', 'launched') - T1a };
const L = ['dogs', 'cats', 'Birds', 'Whales'].map((w) => at('8.1', w) - T1b);
const C1 = { it: at('8.1', 'handles') - T1c, mil: at('8.1', 'millions') - T1c };
const D1 = { one: at('8.1', 'exactly') - T1d + 0.12, still: at('8.1', 'still') - T1d, err: at('8.1', 'error') - T1d };
const PH_D = [0.62, 1.05, 0], BAND = 408;                          // the coral row stops at this height (virtual px)
const errBuild = (S) => { const R = { set: stages.cyc(S, 'lilac'), ph: bigPhone(S, PH_D), m: mango(S) }; S.stage.light([-0.35, 0.8, 0.6], [0, 0.9, 0], 2.6); return R; };

const s81 = [
  { id: '8.1a', start: T1a,
    build(S) { const R = { set: stages.cyc(S, 'mint'), ph: bigPhone(S, [0.42, 0.98, 0]), m: mango(S) }; S.stage.light([0.3, 0.8, 0.5], [0, 1, 0], 2.8); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), rew = 1 - smooth01(t, A1.day - 0.1, A1.day + 0.15), { m, ph } = R; S.stage.cam([0.05, 1.2, 5.75 - 0.3 * p], [0.02, 1.08, 0], 28);
      const pages = [(c, w, h) => tr.drawLangs(c, w, h, { t, scroll: 1400 * (1 - t) }), (c, w, h) => tr.drawUpdate(c, w, h, { title: 'now speaks: whale', pct: 1 }), (c, w, h) => tr.drawUpdate(c, w, h, { title: 'now speaks: bird', pct: 0.7 }), (c, w, h) => tr.drawUpdate(c, w, h, { title: 'now speaks: cat', pct: 0.4 })], i = Math.max(0, Math.floor(t / (A1.day / 4)));
      ph.tx.redraw((c, w, h) => (i < 4 ? pages[i](c, w, h) : tr.drawStore(c, w, h, { name: 'translate', version: '1.0', speaks: 'dog', price: '$4.99' })));
      ph.g.rotation.y = -0.12 + (i < 4 ? 0.5 * Math.sin((t / A1.day * 4 % 1) * PI) * (i % 2 ? 1 : -1) : 0) + 0.04 * Math.sin(t * 1.6); ph.g.scale.setScalar(1 + 0.08 * wobble(t, A1.day, 4, 6));
      m.reset(t).idle(t); m.p.x = -1.2; m.p.z = 0.2; m.p.yaw = 0.55; m.mood([[0, 'dizzy'], [A1.day + 0.05, 'surprise'], [A1.land, 'happy']], t); m.p.lean = -0.2 * rew; m.p.tuft = -0.8 * rew; m.pose([[0, 'balance'], [A1.day, 'rest'], [A1.land - 0.1, 'pointL']], t, 0.2); m.p.lookX = 0.7; m.apply();
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.12 });
      if (rew > 0.02) ui.vhs(S, t, { amount: rew, label: '◀◀ rew', timecode: `year ${Math.max(0, 10 - Math.floor(t / A1.day * 10.5))}` });
    },
    sfx: [[0, 'rewind'], [A1.day, 'pop'], [A1.day + 0.02, 'thud', { gain: -8 }], [A1.land, 'ding', { gain: -6 }]],
    doc: { visual: 'Rewind: the giant phone flips backwards through ten years of updates and snaps to the very first store page – “translate 1.0 · speaks: dog · $4.99”. Pill: “made up (for now)”.', acting: 'Mango is blown back by the rewind, dizzy, then recognises the old page and points at it.', camera: 'Frontal medium wide, slow push-in.', env: 'Mint studio, videotape lines.', audio: 'Tape rewind, a pop and a soft thud as it lands.', transition: 'Out of the chapter card; hard cut on “Version one”.' } },
  { id: '8.1b', start: T1b,
    build(S) { const R = { set: stages.cyc(S, 'sun'), ph: bigPhone(S, [0, 1.05, -0.2]), d: new Dog({ parent: S.scene }), c: new Cat({ parent: S.scene }), b: new Bird({ kind: 'robin', parent: S.scene, scale: 2.6 }), w: new Whale({ parent: S.scene }) }; S.stage.light([-0.35, 0.8, 0.55], [0, 1, 0], 2.8); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut), n = L.filter((x) => t >= x).length; S.stage.cam([0.25 - 0.4 * p, 1.3, 5.6 - 0.45 * p], [0, 1.2, 0], 29);
      const last = L[Math.max(0, n - 1)]; R.ph.g.rotation.z = 0.02 * wobble(t, last, 5, 6); R.ph.g.position.y = 1.05 - 0.03 * bump(t, last, 0.25);
      R.ph.tx.redraw((c, w, h) => { tr.drawLangs(c, w, h, { items: ['dogs', 'cats', 'birds', 'whales'].slice(0, n), t }); if (n < 4) { const k = w / 400; c.save(); c.scale(k, k); c.strokeStyle = 'rgba(160,172,220,0.4)'; c.lineWidth = 5; c.setLineDash([14, 12]); for (let i = n; i < 4; i++) { c.beginPath(); c.roundRect(18, 108 + 150 * i, 364, 128, 30); c.stroke(); } c.restore(); } });
      const { d, c, b, w } = R, k = L.map((x) => Math.max(0.001, pop(t, x, 0.32)));
      d.reset(t).idle(t); const peek = smooth01(t, 0.35, 0.8), out = tw(t, L[0] - 0.12, L[0] + 0.22); d.p.x = lerp(lerp(-0.3, -0.62, peek), -1.12, out); d.p.z = lerp(-0.75, 0.25, out); d.p.y = 0.35 * Math.sin(PI * out); d.p.yaw = lerp(0.1, 0.35, out); d.p.sit = 1; d.p.headTilt += 0.25 * peek * (1 - out); d.express(t < L[0] ? 'neutral' : t < L[0] + 1 ? 'excited' : 'happy'); d.p.lookX = 0.4; d.apply();
      c.reset(t).idle(t); c.p.x = 1.12; c.p.z = 0.25; c.p.yaw = -0.3; c.p.scale = k[1]; c.p.lidU = Math.max(0.4, bump(t, L[1] + 1.1, 0.8)); c.apply();
      b.reset(t).idle(t); b.p.x = -0.2; b.p.y = 1.98; b.p.z = -0.2; b.p.yaw = 0.2; b.p.scale = 2.6 * k[2]; b.p.sing = bump(t, L[2] + 0.2, 0.8); b.express('happy'); b.apply();
      w.reset(t).idle(t); w.p.x = 1.33 + 0.03 * Math.sin(t * 2); w.p.y = 1.62 + 0.05 * Math.sin(t * 1.7); w.p.z = -0.35; w.p.yaw = -0.95; w.p.scale = 0.17 * k[3]; w.swim(t * 0.9, 0.7); w.apply();
    },
    sfx: [[0, 'whoosh', { gain: -7 }], ...L.map((x, i) => [x, 'ding', { pitch: [0, 2, 4, 7][i], gain: -5 }]), [L[0] + 0.15, 'bark', { gain: -8 }], [L[1] + 0.15, 'meow', { gain: -9 }], [L[2] + 0.15, 'tweet', { gain: -6 }], [L[3] + 0.12, 'whale_song', { gain: -11, dur: 1 }]],
    doc: { visual: 'The language list fills in row by row – dogs ✓, cats ✓, birds ✓, whales ✓ – and each time the animal itself pops up around the phone, down to a pocket-sized whale.', acting: 'Biscuit bounces in thrilled, Duchess arrives already bored, the robin sings from the top edge, the whale paddles in the air.', camera: 'Frontal, slow push and drift.', env: 'Yellow studio.', audio: 'Four rising dings, each with a bark, meow, tweet or whale moan.', transition: 'Cut on “Ten years later”.' } },
  { id: '8.1c', start: T1c,
    build(S) { const R = { set: stages.cyc(S, 'teal'), ph: bigPhone(S, [-1.35, 1.05, 0]) }; S.stage.light([-0.35, 0.8, 0.55], [-0.6, 1, 0], 2.8); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([0, 1.1, 4.7 + 0.25 * p], [0, 1.05, 0], 28); R.ph.g.rotation.set(0, 0.2 + 0.03 * Math.sin(t * 2), 0.006 * Math.sin(t * 40));
      const sc = 5000 * (1 - Math.exp(-Math.pow(t / 1.7, 2))) % 4200; R.ph.tx.redraw((c, w, h) => langList(c, w, h, { scroll: sc, t, blur: clamp(t / 1.0) }));
      const k = pop(t, 0.15, 0.3), hit = t >= C1.mil, n = Math.floor(Math.pow(10, 1 + 5 * clamp(t / C1.mil)) * (1 + 0.9 * hash(Math.floor(t * 30))));
      S.ov.add((c) => { c.save(); c.translate(1235, 235); c.scale(k, k); c.fillStyle = 'rgba(20,26,51,0.94)'; c.beginPath(); c.roundRect(-500, -118, 1000, 236, 44); c.fill(); txt(c, 'species supported', 0, -68, 46, '#c9d2f5'); const q = 1 + 0.18 * bump(t, C1.mil, 0.3); c.translate(0, 32); c.scale(q, q); txt(c, hit ? 'millions' : n.toLocaleString('en-US'), 0, 0, 128, UI.mint); c.restore(); });
      tr.lineup(S, t, { items: MANY.slice(0, 6), x: 1235, y: 500, size: 124, t0: 0.35, per: 0.09, ok: [0, 1, 2, 3, 4, 5] });
      tr.lineup(S, t, { items: MANY.slice(6, 12), x: 1235, y: 760, size: 124, t0: 0.95, per: 0.09, ok: [0, 1, 2, 3, 4, 5] });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.3, 'type_on', { gain: -7 }], [0.4, 'blip', { n: 5, gain: -9 }], [1.0, 'type_on', { gain: -7, pitch: 3 }], [C1.mil, 'success', { gain: -4 }]],
    doc: { visual: 'The list scrolls until it is only a blur while a counter spins up and lands on “species supported: millions”. Beside it two long rows of badges, every one with a green tick.', acting: 'The phone trembles with speed; badges pop in one after another.', camera: 'Wide frontal, slight pull-back.', env: 'Teal studio.', audio: 'Whoosh, fast ticking, a bright success chime on “millions”.', transition: 'Hard cut on “And”.' } },
  { id: '8.1d', start: T1d, build: errBuild,
    update(S, t, R) {
      const p = tw(t, D1.one, S.dur, 0, 1, ease.inOut), { m, ph } = R; S.stage.cam([0.05, 1.08, 4.75 - 0.75 * p], [0, 1.0, 0], 28);
      const stop = t >= D1.one, y = BAND + (stop ? 26 * wobble(t, D1.one, 5, 7) : 5200 * (D1.one - t)), jolt = wobble(t, D1.one, 6, 6);
      ph.g.rotation.z = 0.035 * jolt; ph.g.position.x = PH_D[0] + 0.03 * jolt;
      const lift = bump(t, D1.err + 0.55, 0.35) + smooth01(t, S.dur - 0.35, S.dur);
      ph.tx.redraw((c, w, h) => langList(c, w, h, { scroll: 1980 - (y - BAND), t, blur: stop ? 0 : 1, band: { y, name: '', tape: 1, lift: 0.5 * lift } }));
      const lean = tw(t, D1.one + 0.35, D1.err + 0.15, 0, 1, ease.inOut);
      m.reset(t).idle(t, 0.6); m.p.x = -1.12 + 0.3 * lean; m.p.z = 0.32; m.p.yaw = 0.75 + 0.3 * lean; m.p.lean = 0.3 * lean - 0.18 * bump(t, D1.one, 0.4); m.p.bounce += 0.08 * bump(t, D1.one, 0.3);
      m.mood([[0, 'happy'], [D1.one, 'shock'], [D1.one + 0.5, 'confused'], [D1.still + 0.1, 'suspicious'], [D1.err + 0.12, 'worried']], t); m.pose([[0, 'hips'], [D1.one, 'up'], [D1.one + 0.4, 'behind']], t, 0.2); m.p.lookX = 0.75; m.p.lookY = -0.05; m.apply();
    },
    sfx: [[0, 'type_on', { gain: -8 }], [D1.one, 'record_scratch', { gain: -3 }], [D1.one + 0.03, 'thud', { gain: -4 }], [D1.err, 'tr_error'], [D1.err + 0.55, 'rustle', { gain: -8 }], [D1.err + 0.75, 'cricket', { gain: -11 }]],
    doc: { visual: 'The scroll slams to a stop on a single coral row: a warning sign, “error”, and a species name hidden under a strip of tape.', acting: 'Mango jumps, then creeps closer and closer, eyes narrowed, until his nose almost touches the tape – whose corner lifts a little.', camera: 'Medium two-shot of Mango and the phone, pushing in with him.', env: 'Lilac studio.', audio: 'Scratch and thud, the translator’s two falling tones, a lone cricket.', transition: 'Same angle, closer, on “Us.”' } },
];

// ───────── 8.2 — us ─────────
const T2b = at('8.2', 'Point') + 0.06, T2c = at('8.2', 'Somebody') - 0.12, T2d = at('8.2', 'We should') - 0.12, T2e = at('8.2', 'No, no') - 0.12, T2f = at('8.2', 'The translator') - 0.06, T3a = bs('8.3') - 0.12;
const U = { us: at('8.2', 'Us') - T2a };
const B2 = { human: at('8.2', 'human') - T2b, apart: at('8.2', 'falls') - T2b };
const C2 = { fine: at('8.2', "I'm") - T2c, app: at('8.2', 'app') - T2c, un: at('8.2', 'unclear') - T2c };
const D2 = { we: at('8.2', 'We should') - T2d, tot: at('8.2', 'totally') - T2d, no: at('8.2', 'No matching') - T2d };
const E2 = { love: at('8.2', 'love') - T2e, just: at('8.2', 'just') - T2e };
const F2 = { heat: at('8.2', 'overheats') - T2f }; F2.crack = F2.heat + 0.62; F2.look = F2.crack + 0.4;

const s82 = [
  { id: '8.2a', start: T2a, build: errBuild,
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), { m, ph } = R; S.stage.cam([-0.02, 1.06, 3.62 - 0.12 * p], [-0.06, 1.0, 0], 28);
      const off = tw(t, U.us - 0.02, U.us + 0.42, 0, 1, ease.in), hit = bump(t, U.us + 0.02, 0.3); ph.g.position.x = 0.62;
      ph.tx.redraw((c, w, h) => langList(c, w, h, { scroll: 1980, t, band: { y: BAND, name: 'human', tape: off <= 0 ? 1 : 0, lift: 0.5 } }));
      m.reset(t).idle(t, 0.5); m.p.x = -0.84; m.p.z = 0.3; m.p.yaw = lerp(1.0, 0.25, tw(t, U.us + 0.22, U.us + 0.5)); m.p.lean = 0.2 * (1 - tw(t, U.us + 0.1, U.us + 0.35));
      m.mood([[-1, 'worried'], [U.us + 0.08, 'shock'], [U.us + 0.62, 'awkward']], t); const k = tw(t, U.us + 0.2, U.us + 0.42, 0, 1, ease.outBack); m.gesture('behind', 1 - k); if (k > 0) { m.p.handR = [lerp(-0.4, -0.04, k), lerp(-0.1, 0.32, k), lerp(0, 0.36, k)]; m.p.gripR = 'point'; m.p.elbowR = [-1, -0.2, 0.1]; m.p.handL = [0.42, -0.02, 0.12]; } m.p.lookX = t < U.us + 0.35 ? 0.8 : 0; m.apply();
      if (off > 0 && off < 1) { const q = S.stage.project([PH_D[0] + 0.1, 0.9, 0.05]); S.ov.add((c) => { c.save(); c.translate(q[0] + 420 * off, q[1] - 190 * Math.sin(off * PI * 0.75) + 260 * off * off); c.rotate(0.9 * off); c.scale(1, 1 - 0.6 * Math.abs(Math.sin(off * 5))); c.fillStyle = '#efe0b4'; c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 16; c.fillRect(-190, -46, 380, 92); c.restore(); }); }
      if (hit > 0) { const q = S.stage.project([PH_D[0], 0.95, 0.05]); S.ov.add((c) => { c.save(); c.globalAlpha = hit; c.strokeStyle = '#fff'; c.lineWidth = 12; c.beginPath(); c.roundRect(q[0] - 285, q[1] - 110, 570, 220, 50); c.stroke(); c.restore(); }); }
    },
    sfx: [[0, 'music_stop', { dur: 1.35 }], [U.us - 0.02, 'rip'], [U.us + 0.05, 'timpani', { gain: -5 }], [U.us + 0.36, 'pop', { gain: -10 }]],
    doc: { visual: 'The tape peels off: “error – human”.', acting: 'Mango’s jaw drops; slowly he turns to the lens and points a finger at his own chest. Me?', camera: 'Tight two-shot, almost still.', env: 'Lilac studio.', audio: 'Music stops dead; tape rip, one timpani.', transition: 'Hard cut to the experiment.' } },
  { id: '8.2b', start: T2b,
    build(S) { const R = testLab(S); R.m = mango(S); rooms.chair({ parent: S.scene, pos: [1.25, 0, -0.42], rot: [0, -0.7, 0], color: 0xffc62c }); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), { m, dog, cat, ph, mug } = R; S.stage.cam([-0.25 + 0.2 * p, 1.35, 4.85 - 0.3 * p], [0.02, 1.0, 0], 29);
      ph.root.position.set(0.12, 0.925, 0.3); ph.root.rotation.set(-0.16, -0.62, 0); mug.root.position.set(0.37, 0.78, 0.14); ph.redraw((c, w, h) => tr.drawLive(c, w, h, { from: 'human', state: 'listening', t }));
      m.reset(t).idle(t); m.p.x = 1.22; m.p.z = -0.36; m.p.yaw = -0.7; m.sit(0.44); m.mood([[0, 'confused'], [B2.human, 'awkward'], [B2.apart, 'sheepish']], t); m.p.lookX = -0.5; m.p.lookY = -0.15; m.pose([[0, 'rest'], [B2.human - 0.1, 'wave'], [B2.apart, 'cheeks']], t, 0.2); m.apply();
      dog.reset(t).idle(t); dog.p.x = -1.08; dog.p.y = 0.5; dog.p.z = -0.42; dog.p.yaw = 0.5; dog.p.sit = 1; dog.mood([[0, 'neutral'], [B2.apart, 'confused']], t); dog.p.headPitch = 0.16 * bump(t, 0.35, 0.4) + 0.16 * bump(t, 0.85, 0.4); dog.apply();
      cat.reset(t).idle(t); cat.p.x = -0.4; cat.p.y = 0.66; cat.p.z = 0.1; cat.p.yaw = 0.5; cat.express('judging'); cat.p.headTilt = 0.12 * smooth01(t, B2.apart, B2.apart + 0.3); cat.apply();
      tr.listen(S, t, { at: m.headWorld(0, 0, 0), r: 215, t0: 0.12, t1: 1.35 }); tr.chip(S, t, { from: 'human', state: 'listening', x: 1370, y: 175, size: 46, t0: 0.3 });
    },
    sfx: [[0, 'pop', { gain: -8 }], [0.12, 'tr_listen'], [0.4, 'scribble', { gain: -9 }], [B2.apart, 'tr_think', { dur: 1, gain: -4 }]],
    doc: { visual: 'Role reversal: the phone leans on a mug and points at Mango. Behind it sit the scientists – Biscuit in lab coat and reading glasses, Duchess on the table. Chip: “human · listening…”.', acting: 'Mango gives a small wave, then squirms; Biscuit nods professionally and tilts his head; Duchess judges.', camera: 'Medium three-shot, gentle push.', env: 'A blue kitchen-table laboratory with a “science!” poster.', audio: 'The translator’s listening bloop and quiet ticking.', transition: 'Cut on “Somebody says”.' } },
  { id: '8.2c', start: T2c,
    build(S) {
      const R = { set: rooms.room(S, { w: 11, d: 9, h: 5.2, wallZ: -1.8, wall: 0x3f9d92, wall2: 0x38938a, floor: 'wood', light: { dir: [-0.4, 0.8, 0.6], focus: [0, 0.9, 0], size: 3 } }), h: cast('aunt') }; S.scene.add(R.h.root);
      R.pic = rooms.poster({ text: 'live\nlaugh\nlove', bg: 0xfff1d0, color: 0xc44f6a, w: 0.8, h: 1.0 }); R.set.addToWall(R.pic, 1.25, 1.75); rooms.plant({ parent: S.scene, pos: [-1.9, 0, -1.1], kind: 'cactus' });
      rooms.sideTable({ parent: S.scene, pos: [-1.05, 0, -0.75], w: 0.7, h: 0.62 }); R.las = props.lasagna({ parent: S.scene, pos: [-1.05, 0.62, -0.75], scale: 1.3, burnt: true }); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut), h = R.h, tense = smooth01(t, C2.app - 0.1, C2.un); S.stage.cam([-0.25 + 0.2 * p, 1.12, 4.1 - 0.75 * p], [0.02, 0.92, 0], 28); R.las.update?.(t + 3);
      R.pic.rotation.z = -0.5 * clamp(1 - Math.cos(clamp((t - C2.app - 0.35) / 0.5) * 2.2)) + 0.12 * wobble(t, C2.app + 0.85, 3, 4);
      h.reset(t).idle(t, 0.4); h.p.yaw = 0.12; h.mood([[0, 'annoyed'], [C2.fine - 0.3, 'grin']], t); h.gesture('cross'); if (t > C2.fine - 0.2) { const tk = Math.floor(t * 9); h.p.blink = 0; h.p.lidU_L = hash(tk) > 0.45 ? 0.55 + 0.25 * Math.sin(t * 40) : 0.1; h.p.lidU_R = 0; h.p.headRoll += 0.012 * Math.sin(t * 47) * (0.4 + tense); }
      h.p.squash += 0.025 * bump(t, C2.fine, 0.35); h.p.lookX = kf(t, [[0, 0.8], [C2.fine - 0.35, 0.8], [C2.fine - 0.2, 0], [C2.un + 0.35, 0], [C2.un + 0.5, -0.8]]); h.p.sweat = tense; h.apply();
      if (t > C2.app - 0.4) tr.listen(S, t, { at: h.headWorld(0, 0, 0), r: 290, t0: C2.app - 0.2, t1: C2.un - 0.05 });
      tr.subtitle(S, t, { text: "i'm fine.", state: 'error', note: 'meaning unclear', t0: C2.fine - 0.05, noteAt: C2.un - 0.03, y: 895, size: 64 });
    },
    sfx: [[0, 'whoosh', { gain: -8 }], [0.1, 'steam', { gain: -9 }], [C2.fine - 0.1, 'squeak', { gain: -9 }], [C2.app - 0.2, 'tr_listen'], [C2.app + 0.75, 'creak', { gain: -8 }], [C2.un, 'tr_error']],
    doc: { visual: 'An aunt with folded arms, lasagne smoking behind her. Subtitle: “i’m fine.” The app’s coral verdict pops underneath: “meaning unclear”. A picture slips sideways on the wall.', acting: 'A frown snaps into a fixed smile; one eyelid twitches, the head trembles with effort, sweat appears.', camera: 'Medium close-up, slow relentless push.', env: 'Teal living room.', audio: 'Hiss of the burnt dish, listening bloop, picture creak, error tones.', transition: 'Cut on “We should”.' } },
  { id: '8.2d', start: T2d,
    build(S) { const R = { set: city.street(S, { time: 'day', traffic: 1, smileys: false }), a: cast('brad'), b: cast('friend') }; S.scene.add(R.a.root, R.b.root); S.stage.light([-0.4, 0.8, 0.55], [0, 0.8, 0.3], 4.2); return R; },
    update(S, t, R) {
      const u = clamp((t - 0.3) / (S.dur - 0.3)), dx = 0.62 + 1.55 * Math.pow(u, 1.15); R.set.update(t); S.stage.cam([0, 1.35, 5.1 + 0.9 * u], [0, 0.62, 0.2], 31);
      [[R.a, -1], [R.b, 1]].forEach(([h, s], i) => { h.reset(t).idle(t); h.p.x = s * dx; h.p.z = 0.35; h.p.yaw = -s * 0.8; h.p.lean = -0.08; h.walk(-t * 1.9 - i * 0.4, clamp(t / 0.35) * 0.9);
        h.mood([[0, 'grin'], [D2.tot, i ? 'laugh' : 'happy'], [D2.no - 0.1, 'grin'], [D2.no + 0.7, 'awkward']], t); const w = 0.1 * Math.sin(t * 11 + i); if (s < 0) { h.gesture('raiseL'); h.p.handL = [0.56 + w, 0.62, 0.1]; h.p.gripL = 'open'; h.p.handR = [-0.38, -0.05, 0.05]; } else { h.gesture('raiseR'); h.p.handR = [-0.56 - w, 0.62, 0.1]; h.p.gripR = 'open'; h.p.handL = [0.38, -0.05, 0.05]; } h.talkAuto(t + i, i ? 0 : t < D2.no ? 1 : 0); h.apply(); });
      tr.subtitle(S, t, { text: 'we should totally hang out sometime.', state: 'error', note: 'no matching intent', t0: D2.we - 0.06, noteAt: D2.no - 0.03, y: 890, size: 58 });
    },
    sfx: [[0, 'swish', { gain: -5 }], [0.1, 'birds', { dur: 3.6, gain: -10 }], [0.35, 'footstep', { n: 6, gain: -6 }], [D2.no, 'tr_error'], [D2.no + 0.7, 'cricket', { gain: -12 }]],
    doc: { visual: 'Two friends wave warmly at each other – while both walk backwards, away. Subtitle: “we should totally hang out sometime.” Verdict: “no matching intent”.', acting: 'Huge grins and keen waving on top, legs in full retreat below; the smiles turn awkward at the verdict.', camera: 'Wide, pulling back as the gap grows.', env: 'Sunny toy-town pavement.', audio: 'Birds, busy little steps, error tones.', transition: 'Cut on “No, no”.' } },
  { id: '8.2e', start: T2e,
    build(S) {
      const R = { set: rooms.kitchen(S, { time: 'morning' }), m: cast('mango', { acc: ['scarf'], hat: 'party' }), a: cast('aunt', { hat: 'party' }), j: jumper(S) }; S.scene.add(R.m.root, R.a.root); S.stage.light([-0.35, 0.8, 0.6], [0, 0.7, 0.8], 3.4);
      rooms.roundTable({ parent: S.scene, pos: [1.75, 0, 0.25], r: 0.52, h: 0.62 }); props.cake({ parent: S.scene, pos: [1.75, 0.63, 0.25], candles: 5, scale: 1.25 }); R.bal = [[-2.3, 0xff5f7a], [2.5, 0x37c8f0], [2.15, 0xffd23c]].map(([x, col], i) => { const b = props.balloon({ parent: S.scene, pos: [x, 0.95 + 0.12 * i, -0.15 - 0.2 * i], color: col, scale: 1.3 }); return b; });
      props.bunting({ parent: S.scene, from: [-2.7, 2.35, -0.3], to: [2.8, 2.35, -0.3], sag: 0.28 }); for (let i = 0; i < 5; i++) mesh(geo.rbox(0.24, 0.03, 0.2, 0.012), toon(i % 2 ? 0xff7ab0 : 0xffe27a), { parent: S.scene, pos: [0.05 + 0.75 * (hash(i) - 0.3), 0.03, 1.15 + 0.28 * hash(i + 9)], rot: [0.25 * hash(i + 3), hash(i) * 3, 0.3] }); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), up = tw(t, 0, 0.42, 0, 1, ease.outBack), { m, a, j } = R; S.stage.cam([0.15 - 0.1 * p, 1.15, 5.75 - 0.35 * p], [0.12, 0.76, 0.3], 28); R.set.setSteam?.(t, 0); R.bal.forEach((b, i) => { b.update?.(t + i); });
      m.reset(t).idle(t, 0.6); m.p.x = 0.42; m.p.z = 0.75; m.p.yaw = -0.08; m.mood([[0, 'shock'], [0.2, 'grin'], [E2.love, 'laugh'], [E2.just - 0.15, 'grin']], t, 0.1); const y = lerp(0.3, 0.64, up) + 0.02 * Math.sin(t * 9); m.p.handWorldL = [m.p.x + 0.3, y - 0.02, 1.2]; m.p.handWorldR = [m.p.x - 0.3, y - 0.02, 1.2]; m.p.gripL = m.p.gripR = 'fist';
      if (t > 0.3) { m.p.headRoll += 0.02 * Math.sin(t * 40); m.p.sweat = clamp((t - 0.3) / 0.4); if (t < E2.love || t > E2.just) { m.p.blink = 0; m.p.lidU_L = hash(Math.floor(t * 9)) > 0.4 ? 0.5 + 0.25 * Math.sin(t * 40) : 0.05; } } m.nod(t, E2.love - 0.1, 3); m.p.lookX = kf(t, [[0, 0], [0.25, 0], [0.4, -0.8], [E2.just + 0.4, -0.8], [E2.just + 0.55, 0]]); m.apply();
      j.position.set(m.p.x, y, 1.2); j.rotation.set(-0.05, -0.05, 0.02 * Math.sin(t * 9)); j.arm.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * (0.16 + 0.12 * Math.sin(t * 7 + i * 2)) + 0.3 * wobble(t, 0.3, 3, 4); });
      a.reset(t).idle(t); a.p.x = -1.02; a.p.z = 0.45; a.p.yaw = 0.62; a.mood([[0, 'hopeful'], [E2.love, 'love']], t); a.gesture('clap'); a.p.bounce += 0.04 * Math.abs(Math.sin(t * 8)); a.p.lookX = 0.6; a.apply();
      const c1 = E2.love - 0.45, second = t > E2.just + 0.05, dots = '.'.repeat(1 + Math.floor(t * 5) % 3);
      tr.subtitle(S, t, { text: "no, no, i love it. it's just what i wanted.", state: 'error', note: `processing${dots}`, t0: 0.08, noteAt: second ? E2.just + 0.05 : c1, x: 960 + (second ? 3 * Math.sin(t * 50) : 0), y: 925, size: 54 });
    },
    sfx: [[0, 'party_horn', { gain: -9 }], [0.05, 'rustle'], [0.3, 'boing', { gain: -7 }], [E2.love - 0.45, 'tr_think', { dur: 0.9 }], [E2.just + 0.05, 'tr_think', { dur: 1.0, pitch: 4 }], [E2.just + 0.05, 'tr_error', { gain: -8 }]],
    doc: { visual: 'A birthday. Out of the wrapping paper Mango lifts the ugliest jumper ever knitted: neon zigzags, a cross-eyed cat, sleeves of two lengths. Subtitle: “no, no, i love it. it’s just what i wanted.” Chip: “processing…”, “processing…”.', acting: 'One frame of horror, then a mask of joy with sweat and a twitching lid; the aunt who made it melts with pride.', camera: 'Medium two-shot, push-in.', env: 'Kitchen with cake, balloons and bunting.', audio: 'Party horn, paper, boing, the translator ticking faster and faster.', transition: 'Cut on “The translator”.' } },
  { id: '8.2f', start: T2f,
    build(S) { const R = testLab(S); R.st = [-0.09, 0, 0.09].map((x, i) => F.steam({ parent: S.scene, pos: [x, 1.2, 0.34], rate: 16, rise: 1.3, size: 0.24, opacity: 0.75, life: 0.7 })); R.sp = group({ parent: S.scene, pos: [0.17, 0.96, 0.36] });
      for (let i = 0; i < 9; i++) mesh(geo.torus(0.045, 0.011, 6, 14), toon(0xc9d0e0, { spec: 0.6 }), { parent: R.sp, pos: [0.025 * i, 0, 0], rot: [0, PI / 2 - 0.35, 0] }); mesh(geo.sphere(0.035, 10, 8), toon(0xff5f5f), { parent: R.sp, pos: [0.24, 0, 0] }); return R; },
    update(S, t, R) {
      const { dog, cat, ph, mug, sp } = R, back = tw(t, F2.look - 0.35, F2.look + 0.05, 0, 1, ease.inOut), hot = clamp(t / F2.heat), sh = 0.012 * hot * (t < F2.crack ? 1 : 0.15), sx = sh * Math.sin(t * 71), boom = t >= F2.crack;
      S.stage.cam([0, lerp(1.0, 1.25, back), lerp(2.35, 3.95, back) - 0.05 * t], [0, lerp(0.99, 1.06, back), 0.2], 28);
      ph.root.position.set(sx, 0.945, 0.34); ph.root.rotation.set(-0.12, 0, 0.8 * sh * Math.sin(t * 53)); mug.root.position.set(0.05, 0.78, 0.06); ph.root.scale.setScalar(1.95 * (1 + 0.06 * hot * Math.abs(Math.sin(t * 13)) * !boom + 0.12 * bump(t, F2.crack, 0.2)));
      ph.redraw((c, w, h) => {
        if (!boom) { c.fillStyle = `rgb(${lerp(20, 226, hot)},${lerp(26, 62, hot)},${lerp(51, 60, hot)})`; c.fillRect(0, 0, w, h); const x = w / 2, y = h * 0.42, s = 7 * Math.sin(t * 30) * hot; c.fillStyle = '#fff'; for (const q of [-1, 1]) { c.beginPath(); c.arc(x + q * 52, y - 40, 42, 0, 7); c.fill(); } c.fillStyle = '#141a33'; const cr = clamp((t - 0.25) / 0.3); for (const q of [-1, 1]) { c.beginPath(); c.arc(x + q * (52 - 25 * cr), y - 40 + q * 8 * cr + s, 17, 0, 7); c.fill(); } c.strokeStyle = '#fff'; c.lineWidth = 15; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 12; i++) c[i ? 'lineTo' : 'moveTo'](x - 72 + 12 * i, y + 62 + 14 * Math.sin(i * 1.5 + t * 22) * hot + 22 * (1 - hot) * Math.sin(i / 12 * PI)); c.stroke(); txt(c, 'human?', w / 2, h * 0.82, 52, '#fff'); }
        else { c.fillStyle = '#e8453c'; c.fillRect(0, 0, w, h); ui.drawIcon(c, 'warn', w / 2, 76, 100, '#fff', { ink: '#e8453c' }); ['species', 'not', 'supported:'].forEach((s, i) => txt(c, s, w / 2, 172 + 56 * i, 47, '#fff', { maxW: 228 })); txt(c, 'human', w / 2, 384, 74, '#ffe27a', { maxW: 232 }); c.strokeStyle = 'rgba(30,10,30,0.75)'; c.lineWidth = 4; for (const l of [[[256, 20], [205, 60], [222, 110], [170, 130]], [[205, 60], [150, 40], [118, 0]], [[0, 430], [50, 440], [70, 480]], [[222, 110], [256, 140]]]) { c.beginPath(); l.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.stroke(); } }
      });
      R.st.forEach((s, i) => s.update(t - F2.heat + 0.15 - 0.06 * i)); const k = t < F2.heat + 0.25 ? 0.001 : pop(t, F2.heat + 0.25, 0.25); sp.scale.set(Math.max(0.001, k * (1 + 0.35 * wobble(t, F2.heat + 0.35, 5, 3))), 1, 1); sp.visible = k > 0.01; sp.position.x = 0.165 + sx; sp.rotation.z = 0.25 + 0.3 * wobble(t, F2.heat + 0.3, 4, 3);
      const L2 = tw(t, F2.look, F2.look + 0.22);
      dog.reset(t).idle(t); dog.p.x = -0.86; dog.p.y = 0.5; dog.p.z = -0.4; dog.p.yaw = 0.35; dog.p.sit = 1; dog.mood([[0, 'neutral'], [F2.heat, 'confused'], [F2.look, 'neutral']], t); dog.p.headYaw += 0.55 * L2 + 0.2 * (1 - L2); dog.p.headPitch += 0.18 * (1 - L2); dog.p.lookX = 0.5; dog.p.ears = lerp(dog.p.ears, 0.8, bump(t, F2.crack, 0.5)); dog.apply();
      cat.reset(t).idle(t); cat.p.x = 0.78; cat.p.y = 0.66; cat.p.z = 0.0; cat.p.yaw = -0.35; cat.express('judging'); cat.p.headYaw += -0.6 * L2 - 0.15 * (1 - L2); cat.p.lookX = -0.6; cat.p.headPitch += 0.12 * (1 - L2); cat.p.lidU = Math.max(cat.p.lidU || 0, bump(t, F2.look + 0.35, 0.55)); cat.apply();
    },
    sfx: [[0, 'tr_think', { dur: 0.8, pitch: 6 }], [F2.heat - 0.35, 'overheat'], [F2.heat + 0.25, 'boing'], [F2.crack, 'glitch'], [F2.crack + 0.04, 'clink'], [F2.crack + 0.12, 'tr_error'], [F2.look + 0.35, 'cricket', { gain: -8 }]],
    doc: { visual: 'The app’s face goes red and cross-eyed; steam jets out of the top, a spring pops out of the side, the glass cracks: “⚠ species not supported: human”.', acting: 'The phone shakes itself to pieces; Biscuit, in his lab coat, and Duchess slowly turn and look at each other. She blinks once.', camera: 'Close on the phone, then a pull-back to reveal the two scientists.', env: 'The kitchen-table laboratory.', audio: 'Rising whine, steam, boing, glass tick, error tones, cricket.', transition: 'Hard cut into the clean line-up.' } },
];

// ───────── 8.3 — every other animal means it ─────────
const T3b = at('8.3', 'A dog') - 0.12, T3c = at('8.3', "When he's") - 0.12, T3d = at('8.3', 'When a cat') - 0.12, T3e = at('8.3', 'We are') - 0.12, T4a = bs('8.4') - 0.12;
const A3 = { every: at('8.3', 'every') - T3a, com: at('8.3', 'common') - T3a };
const B3 = { opp: at('8.3', 'opposite') - T3b, never: at('8.3', 'never') - T3b };
const C3 = [at('8.3', 'happy') - T3c, at('8.3', 'the entire') - T3c, at('8.3', 'dog', 2) - T3c - 0.12, at('8.3', 'happy', 2) - T3c - 0.05];
const D3 = { done: at('8.3', 'done') - T3d, you: at('8.3', 'you,') - T3d, know: at('8.3', "you'll") - T3d };
const E3 = { sub: at('8.3', 'subtitles') - T3e, lang: at('8.3', 'language') - T3e };

const s83 = [
  { id: '8.3a', start: T3a,
    build(S) { const sc = S.scene; return { set: stages.cyc(S, { color: 'coral', shadowSize: 5 }), d: new Dog({ parent: sc }), c: new Cat({ parent: sc }), cow: new Cow({ parent: sc }), hen: new Bird({ kind: 'hen', parent: sc, scale: 1.35 }), g: new Bird({ kind: 'goose', parent: sc, scale: 1.2 }), rb: new Bird({ kind: 'robin', parent: sc, scale: 2.2 }) }; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut), look = (i) => tw(t, A3.every + 0.1 + 0.09 * i, A3.every + 0.32 + 0.09 * i, 0, 1, ease.outBack), { d, c, cow, hen, g, rb } = R; S.stage.cam([-0.4 + 0.4 * p, 1.1, 5.75 - 0.45 * p], [0, 0.82, 0], 28);
      cow.reset(t).idle(t); cow.p.x = 0.05; cow.p.z = -1.35; cow.p.yaw = 0.12; cow.express(look(2) > 0.5 ? 'curious' : 'content'); cow.p.headYaw = lerp(0.6, -0.1, look(2)); cow.p.chew = 0.5; cow.apply();
      d.reset(t).idle(t); d.p.x = -1.0; d.p.z = 0.3; d.p.sit = 1; d.p.yaw = 0.1; d.express('happy'); d.p.headYaw += lerp(0.9, -0.05, look(0)); d.apply();
      c.reset(t).idle(t); c.p.x = 0.95; c.p.z = 0.3; c.p.yaw = -0.1; c.p.headYaw += lerp(-0.8, 0.05, look(4)); c.p.lidU = Math.max(0.42, bump(t, A3.com + 0.1, 0.7)); c.apply();
      hen.reset(t).idle(t); hen.p.x = -1.85; hen.p.z = 0.35; hen.p.yaw = 0.35; hen.express('neutral'); hen.p.headYaw = lerp(-0.7, -0.3, look(1)); hen.p.headTilt = 0.35 * look(1); hen.p.peck = bump(t, 0.1, 0.6); hen.apply();
      g.reset(t).idle(t); g.p.x = 1.85; g.p.z = 0.15; g.p.yaw = -0.35; g.express('judging'); g.p.headYaw = lerp(0.9, 0.3, look(5)); g.apply();
      rb.reset(t).idle(t); rb.p.x = -0.05; rb.p.z = 0.75; rb.p.hop = 0.06 * Math.abs(Math.sin(clamp(t / 0.6) * PI * 2)); rb.express('happy'); rb.p.headYaw = lerp(0.8, 0, look(3)); rb.apply();
    },
    sfx: [[0, 'pop'], [0.1, 'cluck', { gain: -8 }], ...[0, 1, 2, 3, 4, 5].map((i) => [A3.every + 0.12 + 0.09 * i, 'blip', { gain: -9, pitch: i }]), [A3.com + 0.05, 'cowbell', { gain: -9 }]],
    doc: { visual: 'A clean family portrait: Biscuit, Duchess, the cow, a hen, the goose and a robin.', acting: 'They are all busy looking elsewhere; then, one after another, every head turns to the lens and stays there. Duchess gives one slow blink.', camera: 'Frontal group shot, slow push-in.', env: 'Coral studio.', audio: 'Quiet clucks and a soft tick for each turning head.', transition: 'Cut on “A dog”.' } },
  { id: '8.3b', start: T3b,
    build(S) { const R = { set: stages.cyc(S, 'sky'), d: new Dog({ parent: S.scene }) }; S.stage.light([-0.35, 0.8, 0.55], [-0.6, 0.5, 0], 2.2); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), d = R.d; S.stage.cam([0.1, 0.85, 3.75 - 0.25 * p], [0.05, 0.72, 0], 28);
      d.reset(t).idle(t); d.p.x = -0.68; d.p.yaw = 0.6; d.p.headYaw -= 0.4; d.p.sit = 1; d.mood([[0, 'happy'], [0.35, 'excited'], [B3.never, 'happy'], [B3.opp, 'excited']], t); wag(d, t, 0.8); d.p.bounce += 0.03 * Math.abs(Math.sin(t * 9)); d.p.headTilt += 0.14 * Math.sin(t * 2.2); d.apply();
      tr.say(S, t, { text: "i'm happy.", from: 'dog', at: d.headWorld(0, 0.27, 0), t0: 0.15, size: 60 });
      ui.handwrite(S, t, { text: 'says = means', x: 1330, y: 560, size: 128, t0: B3.opp - 0.3, dur: 0.6, color: UI.sunny }); ui.underline(S, t, { x: 890, y: 668, w: 880, width: 12, t0: B3.opp + 0.35, color: '#ffffff' });
    },
    sfx: [[0, 'pant', { dur: 3.4, gain: -6 }], [0.55, 'tr_ding'], [0.7, 'tail_thump', { n: 5, gain: -4 }], [B3.opp - 0.3, 'scribble'], [B3.opp + 0.35, 'scribble', { pitch: 3 }]],
    doc: { visual: 'Biscuit alone: “i’m happy.” And he obviously is. A hand-drawn equation writes itself beside him: “says = means”.', acting: 'Tail and tongue going, head tilting left and right, bouncing on the spot.', camera: 'Medium shot, dog on the left third, light push-in.', env: 'Sky-blue studio.', audio: 'Panting, translator chime, thumping tail, marker strokes.', transition: 'Cut on “When he’s happy”.' } },
  { id: '8.3c', start: T3c,
    build(S) { const R = { set: stages.cyc(S, 'grass'), d: new Dog({ parent: S.scene }) }; S.stage.light([0.25, 0.8, 0.6], [0, 0.5, 0], 1.9); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), d = R.d, k = tw(t, 0, C3[3], 0.5, 1.5); S.stage.cam([0.15 - 0.15 * p, 0.95, 3.75 - 0.2 * p], [0, 0.6, 0], 27);
      d.reset(t).idle(t); d.p.yaw = 1.0; d.p.x = -0.08; d.express('excited'); d.p.tail = 2; d.p.tailLift = 0.75; wag(d, t, k); d.p.headYaw += -0.62; d.p.bounce += 0.05 * k * Math.abs(Math.sin(t * 10)); d.p.ears = 0.5 + 0.35 * Math.sin(t * 20); d.p.tongue = 1; d.p.mouth = 0.85; [[0, 'pawFL'], [PI, 'pawFR'], [PI, 'pawHL'], [0, 'pawHR']].forEach(([a, n]) => { d.p[n] = [0, 0.04 * k * Math.max(0, Math.sin(t * 19 + a)), 0]; }); d.apply();
      const to = (v) => { const q = S.stage.project(v); return [q[0], q[1]]; }, h = to(d.headWorld(0.27, 0.05, 0)), tg = to(d.headWorld(0.02, -0.2, 0.26)), tl = to([-0.62, 0.74, -0.22]), bd = to([-0.2, 0.36, 0.05]);
      const lab = (text, x, y, i, arrowTo, arrowFrom, bend) => S.ov.label({ text, x, y, size: 100, t, t0: C3[i], arrowTo, arrowFrom, bend, color: ['#ffffff', '#ffe27a', '#ffffff', '#ffb3c6'][i] });
      lab('happy', 330, 270, 0, [tl[0] + 110, tl[1] + 25], [60, 70], 0.25); lab('happy', 1500, 190, 1, [h[0] + 40, h[1] - 10], [-150, 40], 0.25); lab('happy', 350, 860, 2, [bd[0] - 60, bd[1] + 20], [150, -40], -0.25); lab('also happy', 1500, 800, 3, [tg[0] + 40, tg[1] + 20], [-60, -70], -0.25);
    },
    sfx: [[0, 'pant', { dur: 3, gain: -7 }], ...C3.map((x, i) => [x, 'pop', { pitch: i * 3, gain: -3 }]), ...C3.map((x) => [x + 0.12, 'scribble', { gain: -9 }]), [0.2, 'tail_thump', { n: 8, gain: -6 }], [C3[3] + 0.25, 'bark', { gain: -7 }]],
    doc: { visual: 'The entire dog, annotated. Hand-drawn labels with arrows land one after another: “happy” (tail), “happy” (ears), “happy” (the wiggle), “also happy” (tongue).', acting: 'Biscuit dances on the spot, the wag runs from the tail through the whole body and gets stronger with every label.', camera: 'Medium close three-quarter view, slight push.', env: 'Green studio.', audio: 'Four rising pops and marker strokes, panting, one bark.', transition: 'Cut on “When a cat”.' } },
  { id: '8.3d', start: T3d,
    build(S) { const R = { set: rooms.livingRoom(S, { time: 'day', pizza: 0 }), m: mango(S), c: new Cat({ parent: S.scene }) }; R.pl = group({}); mesh(geo.capsule(0.05, 0.06), toon(0xffe3bd), { parent: R.pl }); mesh(geo.rbox(0.105, 0.05, 0.105, 0.02), toon(0xff8fa8), { parent: R.pl });
      R.puff = F.puff({ parent: S.scene, pos: [-0.62, 0.75, -0.2], r: 0.5, color: 0xffffff }); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut), { m, c } = R, go = D3.you + 0.02, gone = tw(t, go, go + 0.2, 0, 1, ease.in), ann = tw(t, D3.done - 0.1, D3.done + 0.08), a = R.set.anchors, zm = tw(t, D3.you + 0.1, D3.know + 0.2, 0, 1, ease.inOut); R.set.update?.(t); S.stage.cam([-0.35 - 0.1 * p - 0.25 * zm, 1.2, 3.55 - 0.2 * p - 0.65 * zm], [-1.02 - 0.05 * zm, 0.97 + 0.07 * zm, -0.35], 29);
      m.reset(t).idle(t); rooms.sitAt(m, a.sofaR, { yaw: 0.35 }); const st = Math.sin(t * 5), after = tw(t, D3.know - 0.12, D3.know + 0.12, 0, 1, ease.outBack); m.mood([[0, 'love'], [D3.done + 0.2, 'worried'], [go, 'shock'], [D3.know + 0.15, 'deadpan']], t, 0.1);
      if (t < go + 0.15) { m.p.handWorldL = [-0.86 + 0.07 * st, 1.07 + 0.02 * Math.cos(t * 5), -0.2]; m.p.lookX = 0.7; m.p.headYaw = 0.35; } else { m.p.handL = [lerp(0.35, 0.44, after), lerp(0.1, 0.42, after), 0.32]; m.p.gripL = 'point'; m.p.lookX = 0.6 * (1 - tw(t, D3.know + 0.45, D3.know + 0.6)); m.p.lookY = 0.1; m.p.headYaw = 0.2; } m.apply();
      R.pl.visible = t > D3.know - 0.05; m.attach(R.pl, 'handL', { align: 'hand', pos: [0, 0.12, 0] }); m.apply();
      const s = a.sofaL.pos; c.reset(t).idle(t); c.p.x = s[0] + 0.1 + 3.2 * gone; c.p.y = 0.45 + 0.55 * Math.sin(gone * PI * 0.8); c.p.z = s[2] + 0.12 + 0.5 * gone; c.p.yaw = 0.2 + 1.2 * tw(t, go - 0.04, go + 0.05); c.p.squash += 0.22 * gone - 0.1 * bump(t, go - 0.12, 0.14); c.express(t < D3.done - 0.05 ? 'pleased' : 'bored'); if (t < D3.done - 0.15) c.p.lidU = 0.85; c.p.earOut = 0.9 * ann; c.p.earBack = 0.5 * ann; c.p.tail = 1 + 3 * bump(t, D3.done - 0.05, 0.4); c.p.headYaw += -0.35 * ann * (1 - gone); c.root.visible = gone < 1; c.apply();
      R.puff.update(t - go - 0.02); if (gone > 0 && t < go + 0.4) { const q = S.stage.project([-0.3, 0.85, -0.2]); S.ov.add((x) => { x.save(); x.globalAlpha = 1 - clamp((t - go) / 0.4); x.strokeStyle = '#fff'; x.lineCap = 'round'; for (let i = 0; i < 5; i++) { x.lineWidth = 10 - i; x.beginPath(); x.moveTo(q[0] - 60 + 40 * hash(i), q[1] - 110 + 55 * i); x.lineTo(q[0] + 420 + 160 * hash(i + 5), q[1] - 150 + 62 * i); x.stroke(); } x.restore(); }); }
      const f = m.handWorld('L'), fp = S.stage.project([f.x, f.y + 0.12, f.z]); S.ov.label({ text: "you'll know", x: 1480, y: 270, size: 104, t, t0: D3.know - 0.02, arrowTo: [fp[0] + 60, fp[1] + 5], arrowFrom: [-120, 80], bend: -0.25 });
    },
    sfx: [[0, 'purr', { dur: D3.done + 0.05, gain: -1 }], [D3.done, 'swish', { gain: -5 }], [D3.you, 'hiss', { gain: -4 }], [D3.you + 0.04, 'whoosh', { pan: 0.4 }], [D3.know, 'pop']],
    doc: { visual: 'Mango strokes a purring Duchess on the sofa. One tail flick, the ears swivel – and there is only a puff of fur where she was, and a neat plaster on his finger. Label: “you’ll know”.', acting: 'Bliss; then Duchess’s eyes flatten; Mango’s smile freezes, he startles, then shows the plastered finger and gives the lens a deadpan look.', camera: 'Medium two-shot, slow push-in.', env: 'Mango’s living room.', audio: 'Purr that stops short, swish, a hiss, a whoosh out to the right, pop.', transition: 'Cut on “We are”.' } },
  { id: '8.3e', start: T3e,
    build(S) { const R = { set: city.street(S, { time: 'day', traffic: 1, smileys: false }), a: cast('mom'), b: cast('gary', { hat: null, hairStyle: 'mohawk', hair: 0x8fe03a, hairVol: 1.25, moustache: null, outfit: 'cardigan', top: 0xb05ad0, under: 0xffffff }) }; S.scene.add(R.a.root, R.b.root); S.stage.light([-0.4, 0.8, 0.55], [0, 0.8, 0.3], 3); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut), { a, b } = R; R.set.update(t + 4); S.stage.cam([0.15 - 0.15 * p, 1.2, 4.9 - 0.45 * p], [0, 0.86, 0.3], 29); const rd = E3.lang + 0.25;
      a.reset(t).idle(t); a.p.x = -0.78; a.p.z = 0.35; a.p.yaw = 0.8; a.mood([[0, 'grin'], [E3.sub - 0.25, 'awkward'], [E3.sub + 0.7, 'grin'], [rd + 0.35, 'scared']], t); a.pose([[0, 'cheeks'], [1.2, 'clap'], [E3.sub, 'behind']], t, 0.25); a.p.lookY = kf(t, [[0, 0], [0.9, 0], [1.05, 0.9], [1.5, 0.9], [1.6, 0], [E3.sub, 0], [E3.sub + 0.15, 0.95]]); a.p.lookX = 0.5; a.talkAuto(t, t > 0.2 && t < 1.5 ? 1 : 0); a.apply();
      b.reset(t).idle(t); b.p.x = 0.78; b.p.z = 0.35; b.p.yaw = -0.8; b.mood([[0, 'happy'], [0.8, 'smug'], [rd, 'confused'], [rd + 0.45, 'shock']], t); b.pose([[0, 'hips'], [0.9, 'raiseR'], [2.3, 'hips']], t, 0.25); b.p.headRoll += t < rd ? 0.12 * Math.sin(t * 3) : 0; b.p.lookX = t > rd ? 0.1 : -0.5; b.p.lookY = t > rd ? -0.95 : 0; b.p.headPitch += t > rd ? 0.22 * tw(t, rd, rd + 0.2) : 0; b.apply();
      ui.bubble(S, t, { text: 'love the new haircut!', at: a.headWorld(0, 0.5, 0), t0: 0.2, size: 56 });
      tr.subtitle(S, t, { text: '[what did you do to your head]', t0: E3.sub - 0.05, y: 930, size: 60 }); S.ov.label({ text: 'subtitles', x: 1580, y: 730, size: 90, t, t0: E3.sub + 0.55, arrowTo: [1475, 905], arrowFrom: [20, 60], bend: -0.25 });
    },
    sfx: [[0, 'swish', { gain: -6 }], [0.05, 'birds', { dur: 4.5, gain: -11 }], [0.2, 'bubble_pop'], [E3.sub - 0.05, 'type_on', { gain: -5 }], [E3.sub + 0.55, 'pop'], [E3.lang + 0.7, 'record_scratch', { gain: -9 }]],
    doc: { visual: 'Two neighbours on the pavement, one with a violently green mohawk. Bubble: “love the new haircut!” And under the picture, a subtitle: “[what did you do to your head]”. Label: “subtitles”.', acting: 'She beams while her eyes keep creeping up to the hair; he poses, proud – until he looks down and reads the subtitle.', camera: 'Medium two-shot, slow push-in.', env: 'Sunny toy-town street.', audio: 'Birds, bubble pop, typing ticks, a small scratch.', transition: 'Cut into the last beat of the promise.' } },
];

// ───────── 8.4 — the surprise ─────────
const T4b = at('8.4', 'The animals') - 0.12, T4c = at('8.4', "They've") - 0.12, T4d = at('8.4', "We're the ones") - 0.12;
const A4 = { paid: at('8.4', 'promised') - T4a - 0.22 };
const B4 = { never: at('8.4', 'never') - T4b, mys: at('8.4', 'mystery') - T4b };
const C4 = { p2: at('8.4', 'exactly') - T4c - 0.05, p3: at('8.4', 'feel') - T4c - 0.1, loud: at('8.4', 'loudly') - T4c - 0.1 };
const D4 = { hard: at('8.4', 'hard') - T4d, read: at('8.4', 'read') - T4d };

const s84 = [
  { id: '8.4a', start: T4a,
    build(S) { const R = { set: stages.cyc(S, 'peach'), m: mango(S), st: props.stampTool({ parent: S.scene, scale: 1.5 }) }; S.stage.light([-0.35, 0.8, 0.55], [0, 0.8, 0], 2.6);
      R.n = group({ parent: S.scene, pos: [0.5, 1.08, 0] }); const tx = canvasTex(1000, 760, (c, w, h) => { c.fillStyle = '#fff3cf'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,140,220,0.35)'; c.lineWidth = 4; for (let y = 150; y < h; y += 96) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.save(); c.translate(w / 2, 0); c.transform(1, 0, -0.14, 1, 0, 0); txt(c, 'i.o.u.', 30, 220, 230, '#2b3a86'); txt(c, 'one surprise', 80, 410, 118, '#2b3a86'); c.strokeStyle = '#2b3a86'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-210, 480); c.quadraticCurveTo(80, 505, 400, 474); c.stroke(); c.restore(); });
      mesh(geo.rbox(1.66, 1.27, 0.025, 0.012), toon(0xffe9b0), { parent: R.n }); mesh(geo.plane(1.64, 1.25), toon(0xffffff, { map: tx.tex, rim: 0, flat: 0.5 }), { parent: R.n, pos: [0, 0, 0.014], cast: false }); mesh(geo.sphere(0.055, 14, 10), toon(0xe8453c, { spec: 0.6 }), { parent: R.n, pos: [0, 0.55, 0.05] }); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), hit = A4.paid + 0.14, { m, n, st } = R, shk = wobble(t, hit, 9, 9); S.stage.cam([0.12, 1.1, 4.35 - 0.2 * p + 0.03 * shk], [0.02, 1.0 + 0.012 * shk, 0], 29); n.rotation.set(0, -0.06, 0.03 + 0.05 * wobble(t, 0, 3, 4) + 0.03 * shk);
      const wind = tw(t, 0.2, A4.paid - 0.05, 0, 1, ease.inOut), sl = tw(t, A4.paid - 0.02, hit, 0, 1, ease.in), bk = tw(t, hit + 0.12, hit + 0.42, 0, 1, ease.inOut);
      m.reset(t).idle(t); m.p.x = -1.12; m.p.z = 0.35; m.p.yaw = 0.6; m.mood([[0, 'sly'], [A4.paid - 0.1, 'determined'], [hit + 0.12, 'proud']], t); m.p.lean = 0.18 * sl * (1 - bk) - 0.1 * wind * (1 - sl); m.p.lookX = 0.7 * (1 - bk);
      m.p.handWorldL = [lerp(lerp(-0.6, -0.46, wind), lerp(-0.42, -0.6, bk), sl), lerp(lerp(0.62, 1.0, wind), lerp(0.92, 0.62, bk), sl), 0.62]; m.p.gripL = 'fist'; m.apply(); const q = m.handWorld('L'); st.position.copy(q); st.position.y -= 0.16; st.position.z += 0.05; st.rotation.set(-1.0 * sl * (1 - bk), 0, -0.4);
      ui.stamp(S, t, { text: 'paid', x: 1330, y: 715, t0: A4.paid, rot: -0.12, size: 125, color: '#1fa35a' });
    },
    sfx: [[0, 'paper', { gain: -5 }], [A4.paid - 0.12, 'swish', { gain: -5 }], [A4.paid + 0.14, 'stamp'], [A4.paid + 0.35, 'ding', { gain: -6 }]],
    doc: { visual: 'The handwritten note – “i.o.u. one surprise” – gets a big green stamp: “paid”.', acting: 'Mango, sly, winds up with the stamp, slams it with his whole body and stands back, proud.', camera: 'Medium shot, tiny shake on the hit.', env: 'Peach studio.', audio: 'Paper, swish, heavy stamp, ding.', transition: 'Cut to the void on “The animals”.' } },
  { id: '8.4b', start: T4b,
    build(S) { const sc = S.scene, R = { set: stages.voidStage(S), q: question(S), d: new Dog({ parent: sc }), c: new Cat({ parent: sc }), cow: new Cow({ parent: sc }), g: new Bird({ kind: 'goose', parent: sc, scale: 1.2 }), hen: new Bird({ kind: 'hen', parent: sc, scale: 1.3 }) }; R.gl = glow(0x63f5e1, 4.5, 0.25, { parent: sc }); glow(0x7a6cf0, 6.5, 0.4, { parent: sc, pos: [0, 0.9, -1.9] }); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut), dr = tw(t, B4.never - 0.1, S.dur + 0.5, 0, 1, ease.inOut), { q, d, c, cow, g, hen } = R; S.stage.cam([0.2, 1.3, 8.4 - 0.5 * p], [0.3, 1.98, 0], 31);
      const x = -0.1 + 3.1 * dr, y = 2.0 + 0.12 * Math.sin(dr * PI * 0.6); q.position.set(x, y, 0.1); q.rotation.z = -0.22 * Math.sin(clamp(dr * 1.6) * PI); q.scale.setScalar(0.7); q.live(t); R.gl.position.set(x, y + 1.2, -0.5);
      const e = clamp((x + 0.1) / 3.1), k = smooth01(t, B4.never, B4.never + 0.4), up = -0.3 * (1 - 0.35 * k);
      cow.reset(t).idle(t); cow.p.x = 0; cow.p.z = -1.1; cow.express(k > 0.5 ? 'content' : 'curious'); cow.p.headPitch = up * 0.5; cow.p.headYaw = 0.75 * e + 0.1; cow.apply();
      d.reset(t).idle(t); d.p.x = -0.95; d.p.z = 0.5; d.p.sit = 1; d.p.yaw = 0.1; d.express(k > 0.5 ? 'happy' : 'confused'); d.p.headPitch += up; d.p.headYaw += 0.9 * e; d.p.lookY = 0.5; d.apply();
      c.reset(t).idle(t); c.p.x = 0.95; c.p.z = 0.5; c.p.headYaw += -0.1 + 0.8 * e; c.p.headPitch += up * 0.6; c.apply();
      hen.reset(t).idle(t); hen.p.x = -1.75; hen.p.z = 0.35; hen.p.yaw = 0.3; hen.p.headPitch = up; hen.p.headYaw = 0.6 * e; hen.express('neutral'); hen.apply(); g.reset(t).idle(t); g.p.x = 1.75; g.p.z = 0.2; g.p.yaw = -0.2; g.express('judging'); g.p.headPitch = up; g.p.headYaw = -0.3 + 0.9 * e; g.apply();
    },
    sfx: [[0, 'harp', { gain: -11 }], [B4.never - 0.05, 'swish', { gain: -7, pan: 0.2 }], [B4.mys, 'sparkle', { gain: -8 }]],
    doc: { visual: 'The giant question mark made of empty bubbles hangs over the animals in the dark – and drifts off them, away to the right.', acting: 'Five heads look up at it, puzzled, and follow it calmly as it leaves; Biscuit’s tail starts again.', camera: 'Low and very wide, slow push-in.', env: 'Black-violet void, one spotlight.', audio: 'Soft harp, a breath of air, a glimmer.', transition: 'Hard cut on “They’ve”.' } },
  { id: '8.4c', start: T4c,
    build(S) {
      const sc = S.scene, R = {}; S.stage.look({ skyTop: 0x8fd0ff, skyBottom: 0xffe2b0, lightCol: 0xfff3e0, shadeCol: 0xb0a0dc, rimCol: 0xffffff, rim: 0.4, fogNear: 60, fogFar: 150 }); S.stage.light([-0.3, 0.8, 0.65], [0, 0.6, 0], 4.2);
      [[0xf0a35e, 0xc98a4c], [0x9ed8f5, 0x86c25e], [0xb79cf0, 0xe9c79a]].forEach(([w, f], i) => { const X = (i - 1) * 2.3; mesh(geo.plane(2.3, 5), toon(w, { rim: 0, flat: 0.6 }), { parent: sc, pos: [X, 2.5, -1.75], cast: false }); mesh(geo.plane(2.3, 6), toon(f, { rim: 0 }), { parent: sc, pos: [X, 0, 1.2], rot: [-PI / 2, 0, 0], cast: false }); });
      for (const x of [-1.15, 1.15]) mesh(geo.box(0.07, 6, 3.2), toon(0xffffff, { flat: 0.6, rim: 0 }), { parent: sc, pos: [x, 3, -0.15], cast: false });
      const cave = mesh(geo.sphere(1.05, 20, 14), toon(0x8a5a3a, { rim: 0 }), { parent: sc, pos: [-2.35, 0.15, -1.9], scale: [1, 1.25, 0.25] }); mesh(geo.sphere(0.75, 20, 14), toon(0x3b2430, { rim: 0, flat: 0.7 }), { parent: sc, pos: [-2.35, 0.1, -1.72], scale: [1, 1.3, 0.15], cast: false }); R.cave = cave;
      hayBale({ parent: sc, pos: [-0.72, 0, -1.2], scale: 0.8 }); rooms.floorLamp({ parent: sc, pos: [3.1, 0, -1.3], on: 1 });
      R.m = [cast('caveman'), cast('grandpa', { hat: 'straw', outfit: 'vest', top: 0xf4ead4, under: 0x8a5a3a, legs: 0x5b4a3a }), mango(S)]; sc.add(R.m[0].root, R.m[1].root);
      R.wolf = new Dog({ parent: sc, seed: 5, colors: { cream: 0xb9ab98, caramel: 0x7a6552, collar: 0xb9ab98, tag: 0xb9ab98 } }); R.cow = new Cow({ parent: sc, scale: 0.8 }); R.d = new Dog({ parent: sc });
      props.firewood({ parent: sc, pos: [-2.62, 0, 0.95], scale: 0.7 }); R.rk = [0, 1].map((i) => mesh(geo.sphere(0.085, 7, 5), toon(0x8c8f9e), { parent: sc })); R.np = props.newspaper({ parent: sc, headline: 'WEATHER', sub: 'same as yesterday', w: 0.6, h: 0.5 }); R.ph = props.phone({ parent: sc, scale: 1.1 }); return R; },
    update(S, t, R) {
      const w = ease.inOut, X = kf(t, [[0, -2.3], [C4.p2 - 0.2, -2.26], [C4.p2 + 0.06, 0, w], [C4.p3 - 0.2, 0.04], [C4.p3 + 0.06, 2.3, w], [C4.loud - 0.12, 2.34], [C4.loud + 0.22, 0, w]]), out = tw(t, C4.loud - 0.12, C4.loud + 0.22, 0, 1, w), sl = tw(t, C4.loud, S.dur, 0, 1, ease.linear);
      S.stage.cam([X, lerp(1.1, 1.3, out), lerp(4.6, 8.1, out) - 0.3 * sl], [X, lerp(0.92, 1.12, out), 0], 29);
      const vis = (i) => out > 0 || Math.abs(X - (i - 1) * 2.3) < 2.4, yell = (i, t0) => Math.max(bump(t, t0, 0.75), t > C4.loud ? 0.35 + 0.65 * Math.abs(Math.sin((t - C4.loud) * 3.6 + i * 0.5)) : 0), [cv, fm, mg] = R.m, y0 = yell(0, 0.1), y1 = yell(1, C4.p2 + 0.1), y2 = yell(2, C4.p3 + 0.1);
      cv.root.visible = vis(0); cv.reset(t).idle(t); cv.p.x = -2.72; cv.p.z = 0.35; cv.p.yaw = -0.15; cv.mood([[0, 'determined'], [C4.loud + 0.8, 'annoyed']], t); const bang = Math.abs(Math.sin(t * 6)); cv.p.handL = [0.05 + 0.13 * bang, 0.08, 0.4]; cv.p.handR = [-0.05 - 0.13 * bang, 0.08, 0.4]; cv.p.gripL = cv.p.gripR = 'fist'; cv.p.headPitch += 0.22; cv.p.lookY = -0.7; cv.apply(); ['L', 'R'].forEach((s, i) => { const q = cv.handWorld(s); R.rk[i].position.set(q.x, q.y + 0.03, q.z + 0.06); });
      const sp = S.stage.project([-2.72, 0.62, 0.82]); if (bang < 0.25) S.ov.add((c) => { c.save(); c.strokeStyle = '#ffe27a'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.3; c.beginPath(); c.moveTo(sp[0] + 16 * Math.cos(a), sp[1] + 16 * Math.sin(a)); c.lineTo(sp[0] + 36 * Math.cos(a), sp[1] + 36 * Math.sin(a)); c.stroke(); } c.restore(); });
      const wf = R.wolf; wf.reset(t).idle(t); wf.p.x = -1.72; wf.p.z = 0.5; wf.p.yaw = -0.45; wf.p.sit = 1; wf.express('neutral'); wf.p.headPitch = -0.6 * y0; wf.p.mouth = 0.2 + 0.6 * y0; wf.p.blink = y0 > 0.4 ? 1 : -1; wf.p.squash += 0.05 * y0; wf.apply();
      fm.reset(t).idle(t); fm.p.x = -0.5; fm.p.z = 0.45; fm.p.yaw = -0.1; fm.express('thinking'); fm.p.handL = [0.27, 0.04, 0.42]; fm.p.handR = [-0.27, 0.04, 0.42]; fm.p.headPitch += 0.2; fm.p.lookY = -0.7; fm.p.lookX = 0.3 * Math.sin(t * 2); fm.apply(); { const a = fm.handWorld('L'), b = fm.handWorld('R'); R.np.root.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.02, (a.z + b.z) / 2 + 0.05); R.np.root.rotation.set(-0.35, -0.1, 0); }
      const cw = R.cow; cw.reset(t).idle(t); cw.p.x = 0.45; cw.p.z = -0.75; cw.p.yaw = -0.12; cw.express('deadpan'); cw.p.mouth = y1; cw.p.headPitch = -0.3 * y1; cw.p.headYaw = -0.2; cw.apply();
      mg.reset(t).idle(t); mg.p.x = 1.88; mg.p.z = 0.35; mg.p.yaw = 0.1; mg.mood([[0, 'bored'], [C4.loud + 1.2, 'happy']], t); mg.gesture('phone'); mg.p.handR = [-0.1, 0.18, 0.42]; mg.p.handL = [0.3, -0.1, 0.15]; mg.p.lookY = -0.75; mg.p.headPitch += 0.2; mg.apply(); { const q = mg.handWorld('R'); R.ph.root.position.set(q.x + 0.03, q.y + 0.1, q.z + 0.06); R.ph.root.rotation.set(-0.3, PI, 0); }
      const d = R.d; d.reset(t).idle(t); d.p.x = 2.82; d.p.z = 0.5; d.p.yaw = -0.5; d.express('excited'); d.p.mouth = 0.3 + 0.7 * y2; d.p.y = 0.16 * y2; d.p.headPitch = -0.2 * y2; wag(d, t); d.apply();
      const L4 = out > 0.5, raw = (text, at3, t0, t1, col, seed, side, size = 92) => tr.raw(S, t, { text, at: at3, t0, t1, color: col, seed, side, size });
      raw('a-wooo!', wf.headWorld(0, 0.2, 0.1), 0.15, C4.p2 - 0.25, '#ffd23c', 2, 'right'); if (t > C4.p2) raw('mooo!', cw.headWorld(0, 0.45, 0), C4.p2 + 0.12, C4.p3 - 0.25, '#ffffff', 3, 'right'); if (t > C4.p3) raw('woof!', d.headWorld(0, 0.3, 0), C4.p3 + 0.12, C4.loud - 0.15, '#ff9ac0', 4, 'right');
      if (L4) { const x = (v) => S.stage.project(v)[0], n = Math.sin(t * 14) * 6; raw('a-wooo!', [x([-1.62, 1, 0.4]) + n, 330], C4.loud + 0.2, S.dur + 1, '#ffd23c', 2, 'left', 70); raw('mooo!', [x([0.35, 1, -0.4]) - n, 300], C4.loud + 0.35, S.dur + 1, '#ffffff', 3, 'right', 70); raw('woof!', [x([2.3, 1, 0.4]) + n, 330], C4.loud + 0.5, S.dur + 1, '#ff9ac0', 4, 'right', 76); }
      ['long ago', 'less long ago', 'today'].forEach((s, i) => { const x = S.stage.project([(i - 1) * 2.3, 1, 0.3])[0]; if (L4) ui.tag(S, t, { text: s, x, y: 985, size: 46, bg: '#fff6e6', color: '#2a2438', t0: C4.loud + 0.12 + 0.12 * i }); });
    },
    sfx: [[0.1, 'howl', { gain: -3, pan: -0.2 }], [0.15, 'tick', { n: 2, gain: -8 }], [C4.p2 - 0.15, 'swish', { gain: -5 }], [C4.p2 + 0.1, 'moo', { gain: -3 }], [C4.p3 - 0.15, 'swish', { gain: -5 }], [C4.p3 + 0.12, 'bark'], [C4.loud - 0.1, 'whoosh', { gain: -5 }], [C4.loud + 0.35, 'howl', { gain: -7, pan: -0.5 }], [C4.loud + 0.8, 'moo', { gain: -7 }], [C4.loud + 1.0, 'bark', { gain: -6, pan: 0.5 }], [C4.loud + 1.7, 'bark', { gain: -7, pan: 0.5 }]],
    doc: { visual: 'Three panels: a caveman and a scruffy dog howling its head off; a farmer in old-fashioned clothes and a mooing cow; today, Mango and a barking Biscuit. Then all three at once: “long ago”, “less long ago”, “today”.', acting: 'The animals could not be clearer; the humans bang stones, read the weather and scroll a phone without looking up.', camera: 'Whip-pan from panel to panel, then a pull-back to the whole triptych.', env: 'Three coloured dioramas separated by white walls.', audio: 'Howl, moo, bark – then all together.', transition: 'Hard cut on “We’re”.' } },
  { id: '8.4d', start: T4d, end: END_T,
    build(S) { const R = { set: stages.voidStage(S), q: question(S), m: mango(S), d: new Dog({ parent: S.scene }) }; R.gl = glow(0x63f5e1, 1.6, 0.25, { parent: S.scene }); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut), { m, d, q } = R, land = D4.hard + 0.02, f = tw(t, -0.1, land, 0, 1, ease.inOut), on = t >= land; S.stage.cam([0.15 - 0.1 * p, 1.2, 5.6 - 0.5 * p], [0.1, 1.22, 0], 29);
      m.reset(t).idle(t); m.p.x = -0.55; m.p.yaw = 0.15; m.mood([[0, 'neutral'], [0.3, 'surprise'], [land, 'confused'], [D4.read + 0.35, 'deadpan'], [D4.read + 1.0, 'sheepish']], t); m.p.squash -= 0.07 * bump(t, land, 0.28); m.p.lookY = kf(t, [[0, 0.2], [0.3, 1], [D4.read + 0.45, 1], [D4.read + 0.6, 0]]); m.p.lookX = kf(t, [[0, 0], [D4.read + 0.45, 0], [D4.read + 0.6, 0.8]]); m.p.headPitch -= 0.12 * (1 - tw(t, land - 0.1, land + 0.1)); m.pose([[0, 'rest'], [land + 0.15, 'shrug'], [D4.read + 0.3, 'rest']], t, 0.25); m.apply();
      const h = m.headWorld(0, 0.44, 0), s = lerp(0.5, 0.24, f), sway = Math.sin(t * 3.2) * (1 - f); q.position.set(h.x + 0.55 * sway + 0.6 * (1 - f), h.y + 0.06 + 1.5 * (1 - f), h.z + 0.12); q.scale.setScalar(s); q.rotation.z = -0.25 * sway + (on ? -0.06 + 0.16 * wobble(t, land, 3, 3) - m.p.headRoll : 0); q.live(t, 0.5); R.gl.position.set(q.position.x, q.position.y + 0.4, -0.3);
      d.reset(t).idle(t); d.p.x = 0.78; d.p.z = 0.25; d.p.sit = 1; d.p.yaw = -0.35; d.mood([[0, 'neutral'], [land + 0.1, 'happy']], t); d.p.headYaw += -0.35 + 0.35 * tw(t, D4.read + 1.05, D4.read + 1.25); d.p.headPitch += -0.25 * (1 - tw(t, D4.read, D4.read + 0.2)); d.apply();
      tr.say(S, t, { text: 'took you long enough.', from: 'dog', at: d.headWorld(0, 0.27, 0), t0: D4.read - 0.05, decode: 0.2, size: 54, maxWidth: 480 });
    },
    sfx: [[0, 'harp', { gain: -12 }], [D4.hard + 0.02, 'bubble_pop'], [D4.hard + 0.06, 'pat', { gain: -5 }], [D4.read + 0.3, 'tr_ding'], [D4.read + 0.7, 'tail_thump', { n: 2, gain: -4 }]],
    doc: { visual: 'The question mark, now hat-sized, floats down and settles on Mango’s head. Biscuit: “took you long enough.”', acting: 'Mango follows it with his eyes, feels it land, shrugs, then side-eyes the dog, caught; Biscuit wags, without a grain of irony.', camera: 'Medium two-shot, slow push-in.', env: 'The dark void, one warm pool of light.', audio: 'Soft harp, a small pat, the translator chime, two tail thumps.', transition: 'Hands over to the best news of the film.' } },
];

export const shots = [...s81, ...s82, ...s83, ...s84];
export const END = END_T;
