// gallery_trui.js — contact sheets for src/engine/trui.js (the translator's 2-D language, film 2).
//   node src/render/sheet.cjs src/shots/gallery_trui.js build/trui/a.jpg "say*4,raw@2" 3 640
//   node src/render/still.cjs src/shots/gallery_trui.js build/trui "say@1.5"
// One shot per widget family over a plain mid-grey 3-D scene with a Dog in it, then three shots that tile every screen painter on ui.holo cards.
import { toon, mesh, geo, clamp, V3 } from '../engine/core.js';
import { Dog } from '../engine/animals.js';
import * as ui from '../engine/ui.js';
import * as tr from '../engine/trui.js';

const PI = Math.PI, UI = ui.UI;
function cap(S, text, x, y, size = 42) { S.ov.label({ text, x, y, size, t: 1, t0: 0, color: '#ffe14a' }); }
const dots = (S, pts) => S.ov.add((c) => { for (const [x, y] of pts) { c.fillStyle = '#1d1420'; c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); c.fillStyle = '#ffe14a'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); } });

function backdrop(S, o = {}) {
  const { floor = 0x9da1ab, wall = 0x7d8290, dogs = 1 } = o;
  S.stage.look({ lightCol: 0xfff6e6, shadeCol: 0xc4b6ea, rimCol: 0xffd9a0, rim: 0.3, groundCol: 0xb0b4bd, skyTop: wall, skyBottom: wall });
  S.stage.light([-0.35, 0.8, 0.6], [0, 0.6, 0], 5.5);
  mesh(geo.plane(40, 40), toon(floor, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
  mesh(geo.plane(40, 10), toon(wall, { rim: 0 }), { parent: S.scene, pos: [0, 5, -2.4], cast: false });
  const ds = []; for (let i = 0; i < dogs; i++) ds.push(new Dog({ parent: S.scene, seed: i + 1 }));
  return { dog: ds[0], ds };
}
const CAM1 = [[0, 1.0, 5.0], [0, 0.9, 0], 30], CAM3 = [[0, 1.15, 7.0], [0, 1.1, 0], 30];
function simple(id, dur, fx, o = {}) {
  const { dogs = 1, cam = CAM1, pose } = o;
  return { id, dur, build: (S) => backdrop(S, { dogs, wall: o.wall, floor: o.floor }),
    update(S, t, R) { S.stage.cam(...cam); R.ds.forEach((d, i) => { d.reset(t).idle(t); d.p.sit = 1; pose?.(d, i, t); d.apply(); }); fx(S, t, R); } };
}

// ───────── say: the translated bubble ─────────
const sayFx = (S, t, R) => {
  const [a, b, d] = R.ds.map((g) => g.headWorld(0, 0.27, 0));
  // A  three at once, the three moods
  tr.say(S, t, { text: 'you are home! you are home!', at: a, t0: 0.2, t1: 3.0, maxWidth: 460 });
  tr.say(S, t, { text: 'squirrel!!', at: b, t0: 0.5, t1: 3.0, mood: 'shout', seed: 2 });
  tr.say(S, t, { text: 'is it… bath day?', at: d, t0: 0.8, t1: 3.0, mood: 'quiet', seed: 3 });
  if (t < 3.15) cap(S, "say()   mood 'normal'  ·  'shout'  ·  'quiet'", 960, 1030);
  // B  sides, a long text, one word, typed
  tr.say(S, t, { text: 'i have been a very good boy for eleven whole minutes', at: a, t0: 3.3, t1: 6.1, side: 'right', maxWidth: 460, seed: 4 });
  tr.say(S, t, { text: 'no.', from: 'cat', at: b, t0: 3.6, t1: 6.1, seed: 5 });
  tr.say(S, t, { text: 'wait. is that the vet?', at: d, t0: 3.9, t1: 6.1, side: 'left', type: 26, decode: 0.5, maxWidth: 420, seed: 6 });
  if (t >= 3.15 && t < 6.25) cap(S, "say()   side 'right'  ·  one word  ·  side 'left' + type", 960, 1030);
  // C  anchors at the frame edges (pixels) and a long decode
  if (t >= 6.25) {
    const P = [[120, 70], [1850, 1040], [960, 60], [60, 600]];
    tr.say(S, t, { text: 'mine!', from: 'bird', at: P[0], t0: 6.4, t1: 8.9, seed: 7 });
    tr.say(S, t, { text: 'hello? hello?', from: 'goldfish', at: P[1], t0: 6.5, t1: 8.9, seed: 8 });
    tr.say(S, t, { text: 'flowers. north. go.', from: 'bee', at: P[2], t0: 6.6, t1: 8.9, seed: 9 });
    tr.say(S, t, { text: 'hm.', from: 'cow', at: P[3], t0: 6.7, t1: 8.9, seed: 10, side: 'left' });
    tr.say(S, t, { text: 'everyone turn left. now.', from: '300 birds', at: b, t0: 6.8, t1: 8.9, decode: 1.4, seed: 11 });
    dots(S, P); cap(S, 'say()   anchors at the frame edges  ·  decode: 1.4', 960, 1030);
  }
};
// bubbles over a light and a dark backdrop (same calls)
const sayBgFx = (S, t, R) => {
  const [a, b] = R.ds.map((g) => g.headWorld(0, 0.27, 0));
  tr.say(S, t, { text: 'i love you.', at: a, t0: 0.2, size: 64 });
  tr.say(S, t, { text: 'the red dot. where does it go?', from: 'cat', at: b, t0: 0.4, size: 40, maxWidth: 380, seed: 2, mood: 'quiet' });
};

// ───────── raw: untranslated sound ─────────
const rawFx = (S, t, R) => {
  const P = [[400, 400], [1380, 330], [230, 830], [1420, 830]];
  tr.raw(S, t, { text: 'woof!', at: R.dog.headWorld(0, -0.07, 0.22), t0: 0.2, t1: 3.6 });
  tr.raw(S, t, { text: 'meow.', at: P[0], t0: 0.4, t1: 3.6, color: '#ff8fb3', seed: 2, side: 'right' });
  tr.raw(S, t, { text: '♪ ♪ ♫', at: P[1], t0: 0.6, t1: 3.6, color: '#7fd6ff', seed: 3 });
  tr.raw(S, t, { text: 'click-click  click', at: P[2], t0: 0.8, t1: 3.6, color: '#ffffff', size: 54, seed: 4, side: 'right' });
  tr.raw(S, t, { text: 'moo.', at: P[3], t0: 1.0, t1: 3.6, color: '#c8f08a', size: 90, seed: 5 });
  dots(S, P); cap(S, 'raw()', 960, 1030);
};

// ───────── chips ─────────
const chipsFx = (S, t, R) => {
  const hd = R.dog.headWorld(0, 0.3, 0), L = 400, Rr = 1500;
  tr.chip(S, t, { from: 'dog', x: L, y: 150, t0: 0.2 });                                   cap(S, "chip()  state 'ok'", L, 208, 36);
  tr.chip(S, t, { from: 'cat', x: L, y: 300, t0: 0.3, state: 'listening' });               cap(S, "'listening'", L, 358, 36);
  tr.chip(S, t, { from: 'cow', x: L, y: 450, t0: 0.4, state: 'error' });                   cap(S, "'error'", L, 508, 36);
  tr.chip(S, t, { from: 'goldfish', x: L, y: 600, t0: 0.5, state: 'nothing' });            cap(S, "'nothing'", L, 658, 36);
  tr.chip(S, t, { from: 'whale', x: Rr, y: 160, t0: 0.6, size: 52 });                      cap(S, 'size 52', Rr, 236, 36);
  tr.chip(S, t, { from: 'bee', x: Rr, y: 320, t0: 0.7, size: 24 });                        cap(S, 'size 24', Rr, 370, 36);
  tr.chip(S, t, { from: 'pigeon', x: Rr, y: 450, t0: 0.8, state: 'error', text: 'too rude to translate' }); cap(S, "'error' + text", Rr, 508, 36);
  tr.chip(S, t, { from: 'dog', x: Rr, y: 600, t0: 0.9, text: '12 new words' });            cap(S, "'ok' + text", Rr, 658, 36);
  tr.chip(S, t, { from: 'dog', at: hd, t0: 0.3, t1: 2.2, state: 'listening', size: 40 });
  tr.chip(S, t, { from: 'dog', at: hd, t0: 2.2, size: 40 });
  cap(S, 'chip({ at })  listening → ok', 960, 1030, 36);
};

// ───────── listen + wave ─────────
const lwFx = (S, t, R) => {
  tr.listen(S, t, { at: R.dog.headWorld(0, 0, 0), r: 150, t0: 0.3 });
  ['noise', 'speech', 'clicks', 'song', 'rumble'].forEach((kind, i) => {
    const y = 84 + i * 186;
    tr.wave(S, t, { x: 880, y, w: 860, h: 92, t0: 0.2 + i * 0.1, kind, seed: i + 1, k: i === 1 ? clamp((t - 0.6) / 2.4) : 1 });
    cap(S, `wave()  kind '${kind}'` + (i === 1 ? '  ·  k draws it on' : ''), 1310, y + 138, 36);
  });
  cap(S, 'listen()', 330, 1030);
};

// ───────── codas ─────────
const codasFx = (S, t, R) => {
  tr.codas(S, t, { x: 700, y: 230, w: 1060, title: 'sperm whale codas', rows: [[0, 0.2, 0.4, 0.6, 0.8], [0, 0.3, 0.6, 0.72, 0.84], [0, 0.14, 0.28, 0.42, 0.84]],
    labels: ['5 regular', '1 + 1 + 3', '4 + 1'], t0: 0.2, highlight: 1 });
  tr.codas(S, t, { x: 700, y: 700, w: 700, rows: [[0, 0.25, 0.5, 0.75], [0, 0.1, 0.2, 0.75]], t0: 0.6, per: 0.2, color: UI.sunny });
  cap(S, 'codas()   title + labels + highlight   /   bare', 1230, 1030);
};

// ───────── subtitle ─────────
const subFx = (S, t, R) => {
  tr.subtitle(S, t, { text: "i'm fine.", state: 'error', t0: 0.3, y: 890 });                                   cap(S, "subtitle()  state 'error'", 330, 890, 36);
  tr.subtitle(S, t, { text: 'who wants to go for a walk?', note: 'walk: understood', t0: 0.5, y: 300 });       cap(S, "'ok' + note", 960, 420, 36);
  tr.subtitle(S, t, { text: 'no verdict: a plain subtitle', t0: 0.7, y: 110, size: 40 });
};

// ───────── lineup ─────────
const lineFx = (S, t, R) => {
  tr.lineup(S, t, { y: 290, t0: 0.3, ok: [0, 1, 2, 3, 4, 5], reveal: { index: 6, name: 'human', t0: 2.8 } });
  cap(S, 'lineup()   ok: [0…5]   reveal: { index: 6, name: human }', 960, 1030);
};
const speciesFx = (S, t, R) => {
  const all = tr.SPECIES;
  tr.lineup(S, t, { items: all.slice(0, 9), x: 880, y: 170, size: 124, t0: 0.1, per: 0.03 });
  tr.lineup(S, t, { items: [...all.slice(9), 'paw', '?'], x: 880, y: 420, size: 124, t0: 0.2, per: 0.03, ok: [1, 4] });
  S.ov.add((c) => {
    c.fillStyle = 'rgba(20,26,51,0.9)'; c.beginPath(); c.roundRect(60, 640, 1540, 120, 30); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(60, 780, 1540, 120, 30); c.fill();
    all.forEach((n, i) => { tr.drawSpecies(c, n, 120 + i * 88.5, 700, 88, '#ffffff'); tr.drawSpecies(c, n, 120 + i * 88.5, 840, 88, UI.navy); });
  });
  cap(S, 'drawSpecies(ctx, name, x, y, size, color)   ·   SPECIES', 960, 1030);
};

// ───────── stamps, facts, paw, app icon ─────────
const stampFx = (S, t, R) => {
  tr.fact(S, t, { kind: 'real', corner: 'tl', t0: 0.2 });
  tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.4 });
  tr.fact(S, t, { kind: 'debated', corner: 'bl', t0: 0.6 });
  tr.fact(S, t, { kind: 'real', text: 'real: whales have dialects', corner: 'br', t0: 0.8, size: 34 });
  tr.pawStamp(S, t, { x: 400, y: 440, t0: 0.5 });                                               cap(S, 'pawStamp()', 400, 560, 36);
  tr.pawStamp(S, t, { x: 1500, y: 400, t0: 0.9, size: 230, color: '#3d5afe', rot: 0.15 });      cap(S, 'size 230, color', 1500, 560, 36);
  tr.pawStamp(S, t, { x: 1130, y: 330, t0: 1.3, size: 130, ring: false, color: '#7a4a2a', rot: 0.3 }); cap(S, 'ring: false', 1130, 430, 36);
  S.ov.add((c) => { tr.paw(c, 250, 760, 130, '#ffffff', -0.3); tr.paw(c, 400, 730, 84, UI.mint, 0.25); tr.paw(c, 520, 790, 60, UI.navy, 0); tr.drawAppIcon(c, 1380, 760, 170); tr.drawAppIcon(c, 1560, 790, 90); tr.drawAppIcon(c, 1670, 800, 56); });
  cap(S, 'paw(ctx, x, y, size, color, rot)', 390, 880, 36); cap(S, 'drawAppIcon(ctx, x, y, size)', 1500, 880, 36); cap(S, 'fact()  ×4 corners', 960, 1030);
};

// ───────── painters on holo cards ─────────
function screens(id, dur, land, items) {
  const cw = land ? 1.5 : 0.64, ch = land ? 0.98 : 1.1, pitch = cw + (land ? 0.17 : 0.15), per = land ? 3 : 6, dist = land ? 6.3 : 5.4, dx = land ? -0.42 : 0;
  const slot = (i) => [(i % per - (per - 1) / 2) * pitch + dx, i < per ? 2.25 : 0.84, 0];
  return { id, dur,
    build(S) { const R = backdrop(S); R.cards = items.map(([, fn], i) => ui.holo(S, { w: cw, h: ch, res: land ? 760 : 440, pos: slot(i), draw: () => {} })); return R; },   // painted in update (every frame)
    update(S, t, R) {
      S.stage.cam([0, 1.47, dist], [0, 1.47, 0], 30);
      const d = R.dog; d.reset(t).idle(t); d.p.sit = 1; d.p.x = land ? 2.72 : slot(11)[0]; d.p.yaw = land ? -0.5 : -0.3; d.apply();
      R.cards.forEach((card, i) => { card.draw((c, w, h) => items[i][1](c, w, h, t), t); const p = slot(i), [x, y] = S.stage.project(V3(p[0], p[1] - ch / 2 - 0.1, 0)); cap(S, items[i][0], x, y, land ? 30 : 26); });
    } };
}
const icon = (c, w, h) => { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#3a3f63'; c.fillRect(0, 0, w, h); tr.drawAppIcon(c, w / 2, h * 0.3, w * 0.62); tr.drawAppIcon(c, w * 0.3, h * 0.68, w * 0.3); tr.drawAppIcon(c, w * 0.66, h * 0.7, w * 0.16); };
const S1 = [
  ['drawAppIcon', icon],
  ['drawStore', (c, w, h, t) => tr.drawStore(c, w, h, { pressed: clamp((t - 1) * 4) * clamp((1.6 - t) * 4) })],
  ['drawStore installing', (c, w, h, t) => tr.drawStore(c, w, h, { installing: clamp(t / 3) })],
  ["drawLive 'listening'", (c, w, h, t) => tr.drawLive(c, w, h, { t })],
  ["drawLive 'result'", (c, w, h, t) => tr.drawLive(c, w, h, { state: 'result', text: 'you are back! you are back!', t })],
  ["drawLive 'error'", (c, w, h, t) => tr.drawLive(c, w, h, { from: 'cat', state: 'error', t })],
  ["drawLive 'nothing'", (c, w, h, t) => tr.drawLive(c, w, h, { from: 'goldfish', state: 'nothing', t })],
  ['drawLangs (4 rows)', (c, w, h, t) => tr.drawLangs(c, w, h, { items: [{ name: 'dog', state: 'ok' }, { name: 'cat', state: 'new' }, { name: 'bird', state: 'loading' }, { name: 'goldfish', state: 'error' }], t })],
  ['drawLangs (40, scroll)', (c, w, h, t) => tr.drawLangs(c, w, h, { scroll: 60 + t * 700, t })],
  ['drawUpdate', (c, w, h, t) => tr.drawUpdate(c, w, h, { pct: clamp(t / 3) })],
  ['drawTranscript', (c, w, h, t) => tr.drawTranscript(c, w, h, {})],
];
const S2 = [
  ['drawChat', (c, w, h, t) => tr.drawChat(c, w, h, {})],
  ['drawChat k', (c, w, h, t) => tr.drawChat(c, w, h, { k: clamp(t / 3) * 0.72 })],
  ['drawMenu', (c, w, h, t) => tr.drawMenu(c, w, h, { k: clamp(t / 2) })],
  ['drawFlashcard', (c, w, h, t) => tr.drawFlashcard(c, w, h, {})],
  ['drawFlashcard draw()', (c, w, h, t) => tr.drawFlashcard(c, w, h, { title: 'tail up', sub: 'friendly. come closer.', n: '3/5', draw: (g, cx, cy, r) => { tr.drawSpecies(g, 'cat', cx, cy, r * 1.4, UI.navy); } })],
  ['drawDeal', (c, w, h, t) => tr.drawDeal(c, w, h, { signed: clamp(t / 1.2), paw: clamp((t - 1.5) / 0.4) })],
  ['drawDeal (other text)', (c, w, h, t) => tr.drawDeal(c, w, h, { title: 'peace treaty', parties: ['the cat', 'the dog'], clauses: ['the sunny spot is shared.', 'no more ambushes on the stairs.'], signed: 0, paw: 1 })],
  ['drawInvoice', (c, w, h, t) => tr.drawInvoice(c, w, h, {})],
  ['drawInvoice stamp', (c, w, h, t) => tr.drawInvoice(c, w, h, { from: 'the cows', to: 'gary', lines: [['milk', '310'], ['being stared at', '4']], stamp: 'overdue' })],
  ['drawStore open', (c, w, h, t) => tr.drawStore(c, w, h, { installing: 1, speaks: 'cat', name: 'translate', version: '2.0' })],
  ['drawUpdate ready', (c, w, h, t) => tr.drawUpdate(c, w, h, { title: 'now speaks: whale', pct: 1 })],
];
const S3 = [
  ['drawXray', (c, w, h, t) => tr.drawXray(c, w, h, {})],
  ['drawDictionary', (c, w, h, t) => tr.drawDictionary(c, w, h, {})],
  ['drawPigeonSign', (c, w, h, t) => tr.drawPigeonSign(c, w, h, {})],
  ['drawBrow k = 0', (c, w, h, t) => tr.drawBrow(c, w, h, { k: 0 })],
  ['drawBrow k = 1', (c, w, h, t) => tr.drawBrow(c, w, h, { k: 1 })],
  ['drawMenu (landscape)', (c, w, h, t) => tr.drawMenu(c, w, h, {})],
];

// close-ups for checking (not part of the catalogue): four painters straight onto the frame, 960×540 each
const ZC = [], zc = (i) => ZC[i] || (ZC[i] = Object.assign(document.createElement('canvas'), { width: 960, height: 540 }));
const ZOOM = [
  [(c, w, h) => tr.drawBrow(c, w, h, { k: 0 }), (c, w, h) => tr.drawBrow(c, w, h, { k: 1 }), (c, w, h) => tr.drawXray(c, w, h, {}), (c, w, h) => tr.drawDictionary(c, w, h, {})],
  [(c, w, h) => tr.drawPigeonSign(c, w, h, {}), (c, w, h) => tr.drawMenu(c, w, h, {}), (c, w, h, t) => tr.drawLive(c, w, h, { state: 'result', text: 'again! again! throw it again!', t }), (c, w, h) => tr.drawXray(c, w, h, { thing: 'ball', label: 'x-ray · rex' })],
  [(c, w, h) => tr.drawStore(c, w, h, { pressed: 1 }), (c, w, h) => tr.drawDeal(c, w, h, { signed: 0.55, paw: 0.5 }), (c, w, h) => tr.drawChat(c, w, h, { k: 0.87 }), (c, w, h) => tr.drawMenu(c, w, h, { k: 0.5 })],
];
const ZNAME = [['drawBrow k = 0', 'drawBrow k = 1', 'drawXray', 'drawDictionary'], ['drawPigeonSign', 'drawMenu (landscape)', 'drawLive on a wide canvas', "drawXray thing: 'ball'"], ['drawStore pressed: 1', 'drawDeal signed: 0.55, paw: 0.5', 'drawChat k: 0.87 (wide canvas)', 'drawMenu k: 0.5']];
const zoomFx = (S, t) => { zoomS(S, t); ZNAME[t < 2 ? 0 : t < 4 ? 1 : 2].forEach((n, i) => cap(S, n, (i % 2) * 960 + 480, (i >> 1) * 540 + 520, 34)); };
const zoomS = (S, t) => S.ov.add((c) => ZOOM[t < 2 ? 0 : t < 4 ? 1 : 2].forEach((fn, i) => { const cv = zc(i), g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 960, 540); fn(g, 960, 540, t); if (!i) { c.fillStyle = '#0c1024'; c.fillRect(0, 0, 1920, 1080); } c.drawImage(cv, (i % 2) * 960 + 44, (i >> 1) * 540 + 8, 872, 490.5); }));

const defs = [
  simple('say', 9, sayFx, { dogs: 3, cam: CAM3, pose: (d, i) => { d.p.x = (i - 1) * 2.5; d.express(['happy', 'excited', 'guilty'][i]); } }),
  simple('raw', 4, rawFx),
  simple('chips', 4, chipsFx),
  simple('listen_wave', 4, lwFx, { pose: (d) => { d.p.x = -1.56; d.p.yaw = 0.3; } }),
  simple('codas', 6.5, codasFx, { pose: (d) => { d.p.x = -1.7; d.p.yaw = 0.4; } }),
  simple('subtitle', 4, subFx),
  simple('lineup', 5, lineFx),
  simple('stamps_facts', 4, stampFx),
  simple('species', 3, speciesFx, { pose: (d) => { d.p.x = 1.98; d.p.yaw = -0.35; } }),
  simple('say_light', 3, sayBgFx, { dogs: 2, cam: CAM3, wall: 0xf2ead8, floor: 0xe6dcc6, pose: (d, i) => { d.p.x = (i - 0.5) * 3.2; } }),
  simple('say_dark', 3, sayBgFx, { dogs: 2, cam: CAM3, wall: 0x161a2c, floor: 0x23283d, pose: (d, i) => { d.p.x = (i - 0.5) * 3.2; } }),
  screens('screens1', 4, false, S1),
  screens('screens2', 4, false, S2),
  screens('screens3', 4, true, S3),
  simple('zoom', 6, zoomFx),
];
let T0 = 0;
export const shots = defs.map((d) => { const s = { id: d.id, start: T0, end: T0 + d.dur, build: d.build, update: d.update }; T0 += d.dur; return s; });
