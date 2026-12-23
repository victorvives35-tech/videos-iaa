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
  R.set.addToWall(rooms.windowWall({ view: 'day', curtainColor: 0xffc62c }), -2.2, 1.95); R.set.addToWall(rooms.poster({ text: 'science!', bg: '#ffd35c', color: '#2a2438', w: 1.0, h: 0.7 }), 0.35, 2.15); rooms.plant({ parent: S.scene, pos: [2.7, 0, -1.4], kind: 'tall' });
  rooms.diningTable({ parent: S.scene, pos: [0, 0, 0.2], w: 2.5, d: 0.95, color: 0xf4c98c }); rooms.stool({ parent: S.scene, pos: [-0.98, 0, -0.52], h: 0.5, color: 0xe8604c });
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
    build(S) { const R = { set: stages.cyc(S, 'mint'), ph: bigPhone(S, [0.62, 1.05, 0]), m: mango(S) }; S.stage.light([0.3, 0.8, 0.5], [0, 1, 0], 2.8); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), rew = 1 - smooth01(t, A1.day - 0.1, A1.day + 0.15), { m, ph } = R; S.stage.cam([0.05, 1.15, 5.3 - 0.3 * p], [0, 1.04, 0], 28);
      const pages = [(c, w, h) => tr.drawLangs(c, w, h, { t, scroll: 1400 * (1 - t) }), (c, w, h) => tr.drawUpdate(c, w, h, { title: 'now speaks: whale', pct: 1 }), (c, w, h) => tr.drawUpdate(c, w, h, { title: 'now speaks: bird', pct: 0.7 }), (c, w, h) => tr.drawUpdate(c, w, h, { title: 'now speaks: cat', pct: 0.4 })], i = Math.max(0, Math.floor(t / (A1.day / 4)));
      ph.tx.redraw((c, w, h) => (i < 4 ? pages[i](c, w, h) : tr.drawStore(c, w, h, { name: 'translate', version: '1.0', speaks: 'dog', price: '$4.99' })));
      ph.g.rotation.y = -0.12 + (i < 4 ? 0.5 * Math.sin((t / A1.day * 4 % 1) * PI) * (i % 2 ? 1 : -1) : 0) + 0.04 * Math.sin(t * 1.6); ph.g.scale.setScalar(1 + 0.08 * wobble(t, A1.day, 4, 6));
      m.reset(t).idle(t); m.p.x = -1.08; m.p.z = 0.2; m.p.yaw = 0.55; m.mood([[0, 'dizzy'], [A1.day + 0.05, 'surprise'], [A1.land, 'happy']], t); m.p.lean = -0.2 * rew; m.p.tuft = -0.8 * rew; m.pose([[0, 'balance'], [A1.day, 'rest'], [A1.land - 0.1, 'pointL']], t, 0.2); m.p.lookX = 0.7; m.apply();
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.12 });
      if (rew > 0.02) ui.vhs(S, t, { amount: rew, label: '◀◀ rew', timecode: `year ${Math.max(0, 10 - Math.floor(t / A1.day * 10.5))}` });
    },
    sfx: [[0, 'rewind'], [A1.day, 'pop'], [A1.day + 0.02, 'thud', { gain: -8 }], [A1.land, 'ding', { gain: -6 }]],
    doc: { visual: 'Rewind: the giant phone flips backwards through ten years of updates and snaps to the very first store page – “translate 1.0 · speaks: dog · $4.99”. Pill: “made up (for now)”.', acting: 'Mango is blown back by the rewind, dizzy, then recognises the old page and points at it.', camera: 'Frontal medium wide, slow push-in.', env: 'Mint studio, videotape lines.', audio: 'Tape rewind, a pop and a soft thud as it lands.', transition: 'Out of the chapter card; hard cut on “Version one”.' } },
  { id: '8.1b', start: T1b,
    build(S) { const R = { set: stages.cyc(S, 'sun'), ph: bigPhone(S, [0, 1.05, -0.2]), d: new Dog({ parent: S.scene }), c: new Cat({ parent: S.scene }), b: new Bird({ kind: 'robin', parent: S.scene, scale: 2.6 }), w: new Whale({ parent: S.scene }) }; S.stage.light([-0.35, 0.8, 0.55], [0, 1, 0], 2.8); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut), n = L.filter((x) => t >= x).length; S.stage.cam([0.25 - 0.4 * p, 1.2, 5.0 - 0.45 * p], [0, 1.12, 0], 29);
      const last = L[Math.max(0, n - 1)]; R.ph.g.rotation.z = 0.02 * wobble(t, last, 5, 6); R.ph.g.position.y = 1.05 - 0.03 * bump(t, last, 0.25);
      R.ph.tx.redraw((c, w, h) => { tr.drawLangs(c, w, h, { items: ['dogs', 'cats', 'birds', 'whales'].slice(0, n), t }); if (n < 4) { const k = w / 400; c.save(); c.scale(k, k); c.strokeStyle = 'rgba(160,172,220,0.4)'; c.lineWidth = 5; c.setLineDash([14, 12]); for (let i = n; i < 4; i++) { c.beginPath(); c.roundRect(18, 108 + 150 * i, 364, 128, 30); c.stroke(); } c.restore(); } });
      const { d, c, b, w } = R, k = L.map((x) => Math.max(0.001, pop(t, x, 0.32)));
      d.reset(t).idle(t); d.p.x = -1.12; d.p.z = 0.25; d.p.yaw = 0.35; d.p.sit = 1; d.p.scale = k[0]; d.express(t < L[0] + 1 ? 'excited' : 'happy'); d.p.lookX = 0.4; d.apply();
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
      if (stop) R.gl = 0;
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
      m.mood([[-1, 'worried'], [U.us + 0.08, 'shock'], [U.us + 0.62, 'awkward']], t); const k = tw(t, U.us + 0.2, U.us + 0.42, 0, 1, ease.outBack); m.gesture('behind', 1 - k); if (k > 0) { m.p.handR = [lerp(-0.4, -0.05, k), lerp(-0.1, 0.17, k), lerp(0, 0.4, k)]; m.p.gripR = 'point'; m.p.elbowR = [-1, -0.2, 0.1]; m.p.handL = [0.42, -0.02, 0.12]; } m.p.lookX = t < U.us + 0.35 ? 0.8 : 0; m.apply();
      if (off > 0 && off < 1) { const q = S.stage.project([PH_D[0] + 0.1, 0.9, 0.05]); S.ov.add((c) => { c.save(); c.translate(q[0] + 420 * off, q[1] - 190 * Math.sin(off * PI * 0.75) + 260 * off * off); c.rotate(0.9 * off); c.scale(1, 1 - 0.6 * Math.abs(Math.sin(off * 5))); c.fillStyle = '#efe0b4'; c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 16; c.fillRect(-190, -46, 380, 92); c.restore(); }); }
      if (hit > 0) { const q = S.stage.project([PH_D[0], 0.95, 0.05]); S.ov.add((c) => { c.save(); c.globalAlpha = hit; c.strokeStyle = '#fff'; c.lineWidth = 12; c.beginPath(); c.roundRect(q[0] - 285, q[1] - 110, 570, 220, 50); c.stroke(); c.restore(); }); }
    },
    sfx: [[0, 'music_stop', { dur: 1.35 }], [U.us - 0.02, 'rip'], [U.us + 0.05, 'timpani', { gain: -5 }], [U.us + 0.36, 'pop', { gain: -10 }]],
    doc: { visual: 'The tape peels off: “error – human”.', acting: 'Mango’s jaw drops; slowly he turns to the lens and points a finger at his own chest. Me?', camera: 'Tight two-shot, almost still.', env: 'Lilac studio.', audio: 'Music stops dead; tape rip, one timpani.', transition: 'Hard cut to the experiment.' } },
  { id: '8.2b', start: T2b,
    build(S) { const R = testLab(S); R.m = mango(S); rooms.chair({ parent: S.scene, pos: [1.25, 0, -0.42], rot: [0, -0.7, 0], color: 0xffc62c }); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.out), { m, dog, cat, ph, mug } = R; S.stage.cam([-0.25 + 0.2 * p, 1.35, 4.85 - 0.3 * p], [0.02, 1.0, 0], 29);
      ph.root.position.set(-0.12, 0.925, 0.28); ph.root.rotation.set(-0.16, -0.62, 0); mug.root.position.set(0.14, 0.78, 0.12); ph.redraw((c, w, h) => tr.drawLive(c, w, h, { from: 'human', state: 'listening', t }));
      m.reset(t).idle(t); m.p.x = 1.22; m.p.z = -0.36; m.p.yaw = -0.7; m.sit(0.44); m.mood([[0, 'confused'], [B2.human, 'awkward'], [B2.apart, 'sheepish']], t); m.p.lookX = -0.5; m.p.lookY = -0.15; m.pose([[0, 'rest'], [B2.human - 0.1, 'wave'], [B2.apart, 'cheeks']], t, 0.2); m.apply();
      dog.reset(t).idle(t); dog.p.x = -0.98; dog.p.y = 0.5; dog.p.z = -0.52; dog.p.yaw = 0.62; dog.p.sit = 1; dog.mood([[0, 'neutral'], [B2.apart, 'confused']], t); dog.p.headPitch = 0.16 * bump(t, 0.35, 0.4) + 0.16 * bump(t, 0.85, 0.4); dog.apply();
      cat.reset(t).idle(t); cat.p.x = -0.62; cat.p.y = 0.66; cat.p.z = 0.12; cat.p.yaw = 0.6; cat.express('judging'); cat.p.headTilt = 0.12 * smooth01(t, B2.apart, B2.apart + 0.3); cat.apply();
      tr.listen(S, t, { at: m.headWorld(0, 0, 0), r: 215, t0: 0.12 }); tr.chip(S, t, { from: 'human', state: 'listening', x: 1290, y: 175, size: 46, t0: 0.3 });
    },
    sfx: [[0, 'pop', { gain: -8 }], [0.12, 'tr_listen'], [0.4, 'scribble', { gain: -9 }], [B2.apart, 'tr_think', { dur: 1, gain: -4 }]],
    doc: { visual: 'Role reversal: the phone leans on a mug and points at Mango. Behind it sit the scientists – Biscuit in lab coat and reading glasses, Duchess on the table. Chip: “human · listening…”.', acting: 'Mango gives a small wave, then squirms; Biscuit nods professionally and tilts his head; Duchess judges.', camera: 'Medium three-shot, gentle push.', env: 'A blue kitchen-table laboratory with a “science!” poster.', audio: 'The translator’s listening bloop and quiet ticking.', transition: 'Cut on “Somebody says”.' } },
  { id: '8.2c', start: T2c,
    build(S) {
      const R = { set: rooms.room(S, { w: 11, d: 9, h: 5.2, wallZ: -1.8, wall: 0x3f9d92, wall2: 0x38938a, floor: 'wood', light: { dir: [-0.4, 0.8, 0.6], focus: [0, 0.9, 0], size: 3 } }), h: cast('aunt') }; S.scene.add(R.h.root);
      R.pic = rooms.poster({ text: 'live\nlaugh\nlove', bg: '#fff1d0', color: '#c44f6a', w: 0.8, h: 1.0 }); R.set.addToWall(R.pic, 1.25, 1.75); rooms.plant({ parent: S.scene, pos: [-1.9, 0, -1.1], kind: 'cactus' });
      rooms.sideTable({ parent: S.scene, pos: [-1.05, 0, -0.75], w: 0.7, h: 0.62 }); R.las = props.lasagna({ parent: S.scene, pos: [-1.05, 0.62, -0.75], scale: 1.3, burnt: true }); return R; },
    update(S, t, R) {
      const p = tw(t, 0, S.dur, 0, 1, ease.inOut), h = R.h, tense = smooth01(t, C2.app - 0.1, C2.un); S.stage.cam([-0.25 + 0.2 * p, 1.12, 4.1 - 0.75 * p], [0.02, 0.92, 0], 28); R.las.update?.(t + 3);
      R.pic.rotation.z = -0.5 * clamp(1 - Math.cos(clamp((t - C2.app - 0.35) / 0.5) * 2.2)) + 0.12 * wobble(t, C2.app + 0.85, 3, 4);
      h.reset(t).idle(t, 0.4); h.p.yaw = 0.12; h.mood([[0, 'annoyed'], [C2.fine - 0.3, 'grin']], t); h.gesture('cross'); if (t > C2.fine - 0.2) { const tk = Math.floor(t * 9); h.p.blink = hash(tk) > 0.62 ? 0.5 * Math.abs(Math.sin(t * 28)) : 0.04; h.p.headRoll += 0.012 * Math.sin(t * 47) * (0.4 + tense); }
      h.p.squash += 0.025 * bump(t, C2.fine, 0.35); h.p.lookX = kf(t, [[0, 0.8], [C2.fine - 0.35, 0.8], [C2.fine - 0.2, 0], [C2.un + 0.35, 0], [C2.un + 0.5, -0.8]]); h.p.sweat = tense; h.apply();
      if (t > C2.app - 0.4) tr.listen(S, t, { at: h.headWorld(0, 0, 0), r: 290, t0: C2.app - 0.2, t1: C2.un - 0.05 });
      tr.subtitle(S, t, { text: "i'm fine.", state: 'error', note: 'meaning unclear', t0: C2.fine - 0.05, noteAt: C2.un - 0.03, y: 895, size: 64 });
    },
    sfx: [[0, 'whoosh', { gain: -8 }], [0.1, 'steam', { gain: -9 }], [C2.fine - 0.1, 'squeak', { gain: -9 }], [C2.app - 0.2, 'tr_listen'], [C2.app + 0.75, 'creak', { gain: -8 }], [C2.un, 'tr_error']],
    doc: { visual: 'An aunt with folded arms, lasagne smoking behind her. Subtitle: “i’m fine.” The app’s coral verdict pops underneath: “meaning unclear”. A picture slips sideways on the wall.', acting: 'A frown snaps into a fixed smile; one eyelid twitches, the head trembles with effort, sweat appears.', camera: 'Medium close-up, slow relentless push.', env: 'Teal living room.', audio: 'Hiss of the burnt dish, listening bloop, picture creak, error tones.', transition: 'Cut on “We should”.' } },
  { id: '8.2d', start: T2d,
    build(S) { const R = { set: city.street(S, { time: 'day', traffic: 1, smileys: false }), a: cast('brad'), b: cast('friend') }; S.scene.add(R.a.root, R.b.root); S.stage.light([-0.4, 0.8, 0.55], [0, 0.8, 0.3], 4.2); return R; },
    update(S, t, R) {
      const u = clamp((t - 0.3) / (S.dur - 0.3)), dx = 0.62 + 1.55 * Math.pow(u, 1.15); R.set.update(t); S.stage.cam([0, 1.35, 5.1 + 0.9 * u], [0, 0.92, 0.2], 31);
      [[R.a, -1], [R.b, 1]].forEach(([h, s], i) => { h.reset(t).idle(t); h.p.x = s * dx; h.p.z = 0.35; h.p.yaw = -s * 0.8; h.p.lean = -0.08; h.walk(-t * 1.9 - i * 0.4, clamp(t / 0.35) * 0.9);
        h.mood([[0, 'grin'], [D2.tot, i ? 'laugh' : 'happy'], [D2.no - 0.1, 'grin'], [D2.no + 0.7, 'awkward']], t); const w = 0.1 * Math.sin(t * 11 + i); if (s < 0) { h.gesture('raiseL'); h.p.handL = [0.42 + w, 0.52, 0.2]; h.p.gripL = 'open'; h.p.handR = [-0.38, -0.05, 0.05]; } else { h.gesture('raiseR'); h.p.handR = [-0.42 - w, 0.52, 0.2]; h.p.gripR = 'open'; h.p.handL = [0.38, -0.05, 0.05]; } h.talkAuto(t + i, i ? 0 : t < D2.no ? 1 : 0); h.apply(); });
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
      const p = tw(t, 0, S.dur, 0, 1, ease.out), up = tw(t, 0, 0.42, 0, 1, ease.outBack), { m, a, j } = R; S.stage.cam([0.15 - 0.1 * p, 1.2, 5.0 - 0.45 * p], [0.05, 0.98, 0.3], 29); R.set.setSteam?.(t, 0); R.bal.forEach((b, i) => { b.update?.(t + i); });
      m.reset(t).idle(t, 0.6); m.p.x = 0.42; m.p.z = 0.75; m.p.yaw = -0.08; m.mood([[0, 'shock'], [0.2, 'grin'], [E2.love, 'laugh'], [E2.just - 0.15, 'grin']], t, 0.1); const y = lerp(0.3, 0.64, up) + 0.02 * Math.sin(t * 9); m.p.handWorldL = [m.p.x + 0.3, y - 0.02, 1.2]; m.p.handWorldR = [m.p.x - 0.3, y - 0.02, 1.2]; m.p.gripL = m.p.gripR = 'fist';
      if (t > 0.3) { m.p.headRoll += 0.02 * Math.sin(t * 40); m.p.sweat = clamp((t - 0.3) / 0.4); m.p.blink = hash(Math.floor(t * 8) + 3) > 0.7 ? 0.45 : 0; } m.nod(t, E2.love - 0.1, 3); m.p.lookX = kf(t, [[0, 0], [0.25, 0], [0.4, -0.8], [E2.just + 0.4, -0.8], [E2.just + 0.55, 0]]); m.apply();
      j.position.set(m.p.x, y, 1.2); j.rotation.set(-0.05, -0.05, 0.02 * Math.sin(t * 9)); j.arm.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * (0.16 + 0.12 * Math.sin(t * 7 + i * 2)) + 0.3 * wobble(t, 0.3, 3, 4); });
      a.reset(t).idle(t); a.p.x = -1.02; a.p.z = 0.45; a.p.yaw = 0.62; a.mood([[0, 'hopeful'], [E2.love, 'love']], t); a.gesture('clap'); a.p.bounce += 0.04 * Math.abs(Math.sin(t * 8)); a.p.lookX = 0.6; a.apply();
      const c1 = E2.love - 0.45, second = t > E2.just + 0.05, dots = '.'.repeat(1 + Math.floor(t * 5) % 3); tr.subtitle(S, t, { text: "no, no, i love it. it's just what i wanted.", t0: 0.08, y: 890, size: 56 });
      if (t > c1) tr.chip(S, t, { state: 'error', text: `processing${dots}`, x: 960 + 6 * Math.sin(t * 50) * second, y: 968, size: 38, t0: second ? E2.just + 0.05 : c1, rot: -0.02 });
    },
    sfx: [[0, 'party_horn', { gain: -9 }], [0.05, 'rustle'], [0.3, 'boing', { gain: -7 }], [E2.love - 0.45, 'tr_think', { dur: 0.9 }], [E2.just + 0.05, 'tr_think', { dur: 1.0, pitch: 4 }], [E2.just + 0.05, 'tr_error', { gain: -8 }]],
    doc: { visual: 'A birthday. Out of the wrapping paper Mango lifts the ugliest jumper ever knitted: neon zigzags, a cross-eyed cat, sleeves of two lengths. Subtitle: “no, no, i love it. it’s just what i wanted.” Chip: “processing…”, “processing…”.', acting: 'One frame of horror, then a mask of joy with sweat and a twitching lid; the aunt who made it melts with pride.', camera: 'Medium two-shot, push-in.', env: 'Kitchen with cake, balloons and bunting.', audio: 'Party horn, paper, boing, the translator ticking faster and faster.', transition: 'Cut on “The translator”.' } },
  { id: '8.2f', start: T2f,
    build(S) { const R = testLab(S); R.st = [-0.09, 0, 0.09].map((x, i) => F.steam({ parent: S.scene, pos: [x, 1.2, 0.34], rate: 16, rise: 1.3, size: 0.24, opacity: 0.75, life: 0.7 })); R.sp = group({ parent: S.scene, pos: [0.17, 0.96, 0.36] });
      for (let i = 0; i < 9; i++) mesh(geo.torus(0.045, 0.011, 6, 14), toon(0xc9d0e0, { spec: 0.6 }), { parent: R.sp, pos: [0.034 * i, 0, 0], rot: [0, PI / 2 - 0.35, 0] }); mesh(geo.sphere(0.035, 10, 8), toon(0xff5f5f), { parent: R.sp, pos: [0.32, 0, 0] }); return R; },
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
export const shots = [...s81, ...s82]; shots[shots.length-1].end = T3a; export const END = T3a;
