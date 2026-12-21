// Gallery / catalogue of src/engine/ui.js (overlay widgets, screen UI kit, holo cards).
//   node src/render/sheet.cjs src/shots/gallery_ui.js build/ui/a.jpg "bubbles*6"
//   node src/render/still.cjs src/shots/gallery_ui.js build/ui "reality@3.5"
import { THREE, W, H, toon, mesh, group, geo, tw, kf, bump, pop, wobble, ease, clamp, lerp, hash, noise1, V3, DEG, canvasTex, glow } from '../engine/core.js';
import { Hero } from '../engine/hero.js';
import { drawAIFace } from '../engine/overlay.js';
import * as ui from '../engine/ui.js';

const PI = Math.PI;
/** simple backdrop: coloured floor + wall + Mango */
function backdrop(S, o = {}) {
  const { floor = 0xf3c9a0, wall = 0x6f7fd9, heroes = 1 } = o;
  S.stage.look({ lightCol: 0xfff6e6, shadeCol: 0xc4b6ea, rimCol: 0xffd9a0, rim: 0.3, groundCol: 0xf0ddd0, skyTop: wall, skyBottom: wall });
  S.stage.light([-0.35, 0.8, 0.6], [0, 0.6, 0], 5.5);
  mesh(geo.plane(40, 40), toon(floor, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
  mesh(geo.plane(40, 10), toon(wall, { rim: 0 }), { parent: S.scene, pos: [0, 5, -2.4], cast: false });
  mesh(geo.box(40, 0.16, 0.06), toon(0xfbf7ef), { parent: S.scene, pos: [0, 0.08, -2.37] });
  const hs = []; for (let i = 0; i < heroes; i++) { const h = new Hero({ seed: i + 1 }); S.scene.add(h.root); hs.push(h); }
  return { hero: hs[0], hs };
}
/** names of the widgets on screen (small yellow captions, the gallery's own annotation) */
function cap(S, text, x, y) { S.ov.label({ text, x, y, size: 34, t: 1, t0: 0, color: '#ffe14a' }); }

function simple(id, dur, fx) {
  return { id, dur, build: (S) => backdrop(S, { wall: id === 'reality' ? 0xbfe3ff : 0x6f7fd9 }),
    update(S, t, R) { S.stage.cam([0, 1.2, 5.4], [0, 0.95, 0], 30); const h = R.hero; h.reset(t).idle(t); if (id === 'reality') { h.p.x = -1.35; h.gesture('pointL'); } h.apply(); fx(S, t); } };
}
/** tile the screen painters on planes (a UI kit): 2 rows */
function screens(id, list) {
  return { id, dur: 2,
    build(S) {
      S.stage.look({ skyTop: 0x3a3f63, skyBottom: 0x3a3f63 });
      const n = list.length, cols = Math.ceil(n / 3);
      list.forEach(([fn, w, h, o], i) => {
        const ct = canvasTex(w, h, (c) => fn(c, w, h, o)), k = Math.min(1.9 / w, 2.2 / h), col = i % cols, row = Math.floor(i / cols);
        mesh(geo.plane(w * k, h * k), toon(0xffffff, { map: ct.tex, flat: 1, rim: 0 }), { parent: S.scene, pos: [(col - (cols - 1) / 2) * 2.0, (1 - row) * 2.35, 0], cast: false });
      });
      return { cols, list, dist: Math.max((cols * 2.0 + 0.2) / 2 / (Math.tan(15 * DEG) * 16 / 9), 3.85 / Math.tan(15 * DEG)) };
    },
    update(S, t, R) { S.stage.cam([0, 0, R.dist], [0, 0, 0], 30);
      R.list.forEach(([fn], i) => { const p = S.stage.project([(i % R.cols - (R.cols - 1) / 2) * 2.0, (1 - Math.floor(i / R.cols)) * 2.35 - 1.17, 0]); cap(S, fn.name || 'drawAIButton', p[0], p[1]); }); } };
}

const defs = [
  { id: 'bubbles', dur: 6,
    build(S) {
      const R = backdrop(S, { heroes: 3 });
      const dev = R.dev = group({ parent: S.scene, pos: [3.0, 0, 0] });
      mesh(geo.rbox(0.5, 0.62, 0.5, 0.06), toon(0xfbf7ef), { parent: dev, pos: [0, 0.31, 0] });
      R.scr = canvasTex(256, 160, null, { dynamic: true });
      mesh(geo.rbox(0.56, 0.4, 0.3, 0.05), toon(0x2a2d45), { parent: dev, pos: [0, 0.82, 0] });
      mesh(geo.plane(0.48, 0.3), toon(0xffffff, { map: R.scr.tex, flat: 1, rim: 0 }), { parent: dev, pos: [0, 0.82, 0.152], cast: false });
      return R;
    },
    update(S, t, R) {
      S.stage.cam([0.3, 1.25, 7.4], [0.3, 1.05, 0], 30);
      const moods = ['worried', 'pleased', 'shock'], gest = ['shrug', 'think', 'balance'];
      R.hs.forEach((h, i) => { h.reset(t).idle(t); h.p.x = -2.9 + i * 1.95; h.p.yaw = 0.25 - i * 0.2; h.mood([[0, 'neutral'], [0.3 + i * 0.7, moods[i]]], t); h.pose([[0, 'rest'], [0.3 + i * 0.7, gest[i]]], t); h.apply(); });
      R.scr.redraw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); drawAIFace(c, w / 2, h / 2, h * 0.62, { blink: bump(t, 2.2, 0.16) }); });
      ui.bubble(S, t, { text: 'wait… who approved that?', at: R.hs[0].headWorld(0, 0.42, 0), t0: 0.3, t1: 5.3, kind: 'speech', side: 'up' });
      ui.bubble(S, t, { text: 'pizza on thursday', at: R.hs[1].headWorld(0.3, 0.3, 0), t0: 1.0, t1: 5.4, kind: 'thought', side: 'right', maxWidth: 330 });
      ui.bubble(S, t, { text: 'not the fridge!!', at: R.hs[2].headWorld(0.1, 0.42, 0), t0: 1.7, t1: 5.5, kind: 'shout', side: 'up', dy: -190 });
      ui.bubble(S, t, { text: "you've been sitting for two hours.", at: R.dev.localToWorld(V3(0, 1.06, 0)), t0: 2.4, t1: 5.6, kind: 'ai', side: 'up', maxWidth: 430, type: 34 });
      ui.iconBubble(S, t, { icon: 'heart', at: R.hs[0].headWorld(-0.42, 0.1, 0), t0: 3.2, t1: 5.7, side: 'left', size: 44 });
      ui.iconBubble(S, t, { icon: 'dots', at: R.hs[2].headWorld(0.42, -0.1, 0), t0: 3.6, t1: 5.7, side: 'right', size: 40, kind: 'ai', w: 110, h: 60 });
      cap(S, "bubble kind:'speech'", 330, 1010); cap(S, "'thought' side:'right'", 800, 1010); cap(S, "'shout'", 1210, 1010); cap(S, "'ai' type:34", 1600, 1010);
    } },
  simple('labels', 4, (S, t) => {
    ['check', 'star', 'cross', 'warn', null].forEach((icon, i) => ui.tag(S, t, { text: ['real today', 'made up (for now)', 'not this', 'technically correct', 'real fact'][i], icon, x: 330, y: 190 + i * 100, t0: 0.1 + i * 0.15 }));
    ui.stamp(S, t, { text: 'approved', x: 1000, y: 280, t0: 0.4, color: '#3fae6a' }); ui.stamp(S, t, { text: 'not this', x: 1540, y: 420, t0: 0.9, rot: 0.1 });
    ui.counter(S, t, { x: 1050, y: 620, from: 0, to: 4000000, t0: 0.2, t1: 2.5, suffix: '', label: 'decisions per second' });
    ui.counter(S, t, { x: 1600, y: 700, value: 1, prefix: 'views: ', size: 80, card: true });
    ui.lowerThird(S, t, { name: 'brad', role: 'accounting', t0: 0.5 }); ui.lowerThird(S, t, { name: 'gary', role: 'drives himself', t0: 0.8, side: 'right' });
  }),
  simple('charts', 4, (S, t) => {
    ui.dial(S, t, { x: 420, y: 430, r: 240, value: (u) => tw(u, 0.3, 2.5, 0.2, 0.51), label: 'who decides?' });
    ui.lineChart(S, t, { x: 850, y: 100, w: 960, h: 520, title: 'AI improving', xLabel: 'time', yLabel: 'skill' });
    ui.barChart(S, t, { x: 100, y: 680, w: 700, h: 310, bars: [{ label: 'you', value: 3 }, { label: 'brad', value: 5 }, { label: 'bot', value: 40 }] });
    ui.progress(S, t, { x: 950, y: 960, w: 780, value: (u) => u / 3, label: 'installing…' });
    ui.checklist(S, t, { x: 1000, y: 560, w: 640, items: [{ text: 'wake up', at: 0.6 }, { text: 'approve all', at: 1.4 }] });
  }),
  simple('title', 4, (S, t) => { ui.bigTitle(S, t, { lines: ['what happens when', 'AI takes over', 'the world?'], t0: 0.2, t1: 3.5, accent: { word: 'takes over' } }); }),
  simple('reality', 7, (S, t) => {
    const o = { t0: 0.2, t1: 6.2, rows: [{ text: 'apps already pick your videos', kind: 'real', at: 1 }, { text: 'software sorts job applications', kind: 'real', at: 1.9 }, { text: 'one AI that runs the whole world', kind: 'made', at: 2.8 }, { text: 'your fridge has opinions about you', kind: 'made', at: 3.7 }], note: 'to be fair, pieces are here' };
    ui.realityCheck(S, t, o);
    const r = ui.realityCheck.rect(o).rows[2]; ui.arrow(S, t, { from: [420, 560], to: [r.x + 5, r.y + r.h / 2], t0: 3.4, t1: 6 });
  }),
  simple('sting', 3, (S, t) => { ui.sting(S, t, { from: 12, pct: 27, part: 2, title: 'the beginning', line: 'calibrating your mornings' }); }),
  simple('end', 7, (S, t) => { ui.endCard(S, t, {}); }),
  simple('fx', 4, (S, t) => {
    ui.spotMask(S, { cx: 960, cy: 620, r: 300, alpha: 0.55 }); ui.letterbox(S, 0.7);
    ui.circleMark(S, t, { x: 960, y: 620, rx: 230, ry: 270, t0: 0.3 }); ui.handwrite(S, t, { text: 'exhibit a', x: 480, y: 330, t0: 0.4 }); ui.underline(S, t, { x: 340, y: 385, w: 280, t0: 1.1 });
    ui.crossOut(S, t, { x: 1500, y: 330, w: 260, h: 140, t0: 1 }); ui.keycap(S, t, { x: 380, y: 720, text: 'enter', press: [2] });
    ui.cursor(S, t, { path: [[0, 1700, 900], [1.8, 1500, 720]], clicks: [2] });
    ui.wipeOut(S, t, { t0: 2.9, dur: 0.5 });
  }),
  simple('rewind', 3, (S, t) => { ui.vhs(S, t, {}); ui.glitch(S, t, { t0: 1.4, dur: 0.4 }); ui.iris(S, t, { t0: 2, dur: 1, cy: 640 }); }),
  simple('button', 3, (S, t) => { ui.aiButton(S, t, { t0: 0.2, press: [1.8] }); }),
  screens('screens1', [
    [ui.drawPhoneHome, 400, 720, { notify: 'you have been sitting for two hours' }], [ui.drawInbox, 500, 640, { answered: 3 }], [ui.drawEmail, 500, 640, {}],
    [ui.drawPopup, 640, 520, { body: 'the assistant picks the best time.', buttons: ['yes'] }], [ui.drawMoviePicker, 720, 480, { scroll: 90 }], [ui.drawBill, 500, 640, { split: 3 }],
    [ui.drawCalendar, 640, 480, { events: { 4: 'gym', 12: 'date' }, highlight: 12, strike: [18] }], [ui.drawWeek, 640, 480, {}], [ui.drawTaxForm, 500, 640, { stamped: 'filed' }],
    [ui.drawMap, 640, 480, { label: '4 min faster' }], [ui.drawGraph, 640, 480, { value: '+212%' }], [ui.drawCode, 640, 480, {}], [ui.drawLoading, 640, 480, {}], [ui.drawDiagnosis, 500, 640, {}],
  ]),
  screens('screens2', [
    [ui.drawNewsFront, 500, 640, { sub: 'robot returns lost sock' }], [ui.drawReportCard, 500, 640, {}], [ui.drawReview, 640, 480, {}], [ui.drawTerms, 500, 640, { clause: 'the company may borrow your sofa on tuesdays.' }],
    [ui.drawVideoPlayer, 960, 540, { chosen: 0, glow: 1 }], [ui.drawForecast, 960, 540, {}], [ui.drawScore, 640, 480, { note: 'match point' }], [ui.drawSign, 640, 400, { text: 'closed for improvement', sub: 'back never' }],
    [ui.drawPoster, 420, 640, {}], [ui.drawForm, 500, 640, { title: 'new idea', fields: [['idea', 'faster soup'], 'risk'] }], [ui.drawTicket, 500, 640, {}],
    [(c, w, h) => { c.fillStyle = '#2a2d45'; c.fillRect(0, 0, w, h); ui.drawAIButton(c, w / 2, h / 2, w * 0.88, {}); }, 640, 240, {}],
  ]),
  { id: 'holo', dur: 3,
    build(S) { const R = backdrop(S); R.h = ui.holo(S, { w: 1.3, h: 0.85, pos: [1.0, 1.25, 0], rot: [0, -0.25, 0], draw: (c, w, h) => ui.drawForecast(c, w, h) });
      R.card = ui.screenCard(S, { px: 420, py: 330, pw: 560, ph: 380, draw: (c, w, h) => ui.drawInbox(c, w, h, { answered: 2 }) }); return R; },
    update(S, t, R) { S.stage.cam([0, 1.2, 4.6], [0, 0.95, 0], 32); const h = R.hero; h.reset(t).idle(t); h.p.x = -0.2; h.apply(); R.h.setPop(pop(t, 0.2)); R.card.update(t, pop(t, 0.5)); cap(S, 'holo()', 1500, 1010); cap(S, 'screenCard()', 420, 1010); } },
];

let T0 = 0;
export const shots = defs.map((d) => { const s = { id: d.id, start: T0, end: T0 + d.dur, build: d.build, update: d.update }; T0 += d.dur; return s; });
