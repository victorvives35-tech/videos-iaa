// SECTION 2 (second half) · beats 2.5 – 2.7 · everybody presses → the line gets crossed, quietly
import * as THREE from 'three';
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, glow } from '../engine/core.js';
import { at, bs, section } from '../engine/timeline.js';
import { cast, extra } from '../engine/cast.js';
import { Bot } from '../engine/bot.js';
import { Pigeon } from '../engine/animals.js';
import * as ui from '../engine/ui.js';
import * as city from '../engine/city.js';
import * as rooms from '../engine/rooms.js';
import * as P from '../engine/props.js';
import * as F from '../engine/fx.js';
import { cyc, grandHall, spotlight } from '../engine/stages.js';

const START = bs('2.5') - 0.3, END_T = section(3).sting.start;
const PI = Math.PI, MINT = '#63f5e1', FONT = 'Inter, sans-serif';

const T25a = START, T25b = at('2.5', 'Companies') - 0.12, T25c = at('2.5', 'Cities') - 0.12, T25d = at('2.5', 'Pretty') - 0.12, T25e = at('2.5', 'They') - 0.12;
const T26a = bs('2.6') - 0.2, T26b = at('2.6', 'No', 2) - 0.1, T26c = at('2.6', 'Just') - 0.12, T26d = at('2.6', 'choice', 1, 'e') - 0.12;
const T27a = at('2.7', 'one') - 0.14, T27b = at('2.7', 'a', 1) - 0.1, T27c = at('2.7', "There's") - 0.18, T27d = at('2.7', 'alarm') - 0.1, T27e = at('2.7', 'notices') + 0.3;

// ───────── small helpers ─────────
const rr = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const txt = (c, s, x, y, size, col, weight = 900) => { c.fillStyle = col; c.font = `${weight} ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const decal = (parent, w, h, cw, ch, draw, pos, o = {}) => { const tx = canvasTex(cw, ch, draw); return mesh(geo.plane(w, h), toon(0xffffff, { map: tx.tex, flat: 1, rim: 0, transparent: true }), { parent, pos, cast: false, ...o }); };
const add = (S, ...hs) => hs.forEach((h) => S.scene.add(h.root));

// ───────── the façade: a grid of windows with little people (2.5a, 2.6c, 2.6d) ─────────
const SKINS = ['#f2a27a', '#8a5a44', '#ffd9a8', '#b58be0', '#7fc4f0', '#e8798f'];
const SHIRTS = ['#ef6f6c', '#3d8ee8', '#3fae6a', '#ffc83d', '#9b5de5', '#ff8fb0'];
/** one window picture (256×272). kind 'day' = person with a phone · 'dark' · 'press' | 'idle' = silhouette in a mint window */
function paneTex(kind, v) {
  return canvasTex(256, 272, (c, w, h) => {
    const lit = kind === 'press' || kind === 'idle';
    const g = c.createLinearGradient(0, 0, 0, h);
    const cols = kind === 'day' ? ['#fff3d6', '#ffd9a0'] : kind === 'dark' ? ['#2b315e', '#1d2248'] : ['#d6fff8', '#63f5e1'];
    g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (kind === 'dark') { c.fillStyle = 'rgba(255,255,255,0.07)'; c.beginPath(); c.moveTo(20, h); c.lineTo(120, 0); c.lineTo(160, 0); c.lineTo(60, h); c.fill(); return; }
    const ink = '#17304a', skin = lit ? ink : SKINS[v % 6], shirt = lit ? ink : SHIRTS[(v + 2) % 6];
    const x = lit ? 96 : 108;
    rr(c, x - 56, 184, 112, 110, 44, shirt);
    c.fillStyle = skin; c.beginPath(); c.arc(x, 138, 52, 0, 7); c.fill();
    c.fillStyle = lit ? ink : ['#3b2a2a', '#7a4a2a', '#d8d0e8', '#2a2438'][v % 4];
    if (v % 4 === 0) { c.beginPath(); c.arc(x, 82, 24, 0, 7); c.fill(); }
    else if (v % 4 === 1) { rr(c, x - 54, 82, 108, 34, 17, c.fillStyle); rr(c, x + 20, 100, 58, 15, 7, c.fillStyle); }
    else if (v % 4 === 2) for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x - 44 + i * 22, 98 - (i % 2) * 8, 20, 0, 7); c.fill(); }
    else { c.beginPath(); c.ellipse(x, 100, 52, 24, 0, PI, 2 * PI); c.fill(); }
    if (!lit) { for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + 8 + s * 20, 140, 13, 16, 0, 0, 7); c.fill(); c.fillStyle = '#1d1420'; c.beginPath(); c.arc(x + 14 + s * 20, 145, 7, 0, 7); c.fill(); } c.strokeStyle = '#1d1420'; c.lineWidth = 5; c.beginPath(); c.arc(x + 10, 165, 13, 0.3, 2.8); c.stroke(); }
    const arm = (x1, y1, x2, y2) => { c.strokeStyle = shirt; c.lineWidth = 28; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.fillStyle = skin; c.beginPath(); c.arc(x2, y2, 17, 0, 7); c.fill(); };
    if (kind === 'day') {
      const gr = c.createRadialGradient(196, 196, 5, 196, 196, 78); gr.addColorStop(0, 'rgba(60,245,220,0.95)'); gr.addColorStop(1, 'rgba(60,245,220,0)'); c.fillStyle = gr; c.fillRect(100, 100, 156, 172);
      rr(c, 172, 158, 50, 82, 12, '#141a33'); rr(c, 178, 166, 38, 60, 8, MINT); arm(146, 222, 180, 232);
    } else if (kind === 'press') {
      rr(c, 196, 186, 34, 86, 8, ink); rr(c, 188, 176, 50, 22, 11, '#ffffff'); arm(138, 214, 200, 170);
    } else arm(140, 216, 150, 268);
  }).tex;
}
const paneMat = (tx) => toon(0xffffff, { map: tx, flat: 1, rim: 0 });
/** cols×rows windows on a wall; `live(ix,iy)` windows are individual meshes whose picture can change, the rest are instanced dark panes */
function facade(S, o) {
  const { cols, rows, cw = 0.92, fh = 0.98, y0 = 1.25, wall = 0x7b6fb8, trim = 0xa79ad8, live = () => true, first } = o, ww = 0.66, wh = 0.7;
  const root = group({ parent: S.scene }), W = cols * cw + 0.7, H = rows * fh + y0;
  mesh(geo.rbox(W, H, 1.2, 0.18), toon(wall, { rim: 0.15 }), { parent: root, pos: [0, H / 2, -0.62], cast: false });
  mesh(geo.rbox(W + 0.3, 0.26, 1.45, 0.08), toon(trim), { parent: root, pos: [0, H, -0.6], cast: false });
  const pos = (ix, iy) => [-(cols * cw) / 2 + (ix + 0.5) * cw, y0 + 0.25 + iy * fh, 0.02];
  const M = new THREE.Matrix4(), inst = (g, m, list, dy, z) => { const im = new THREE.InstancedMesh(g, m, list.length); list.forEach(([ix, iy], i) => { const p = pos(ix, iy); im.setMatrixAt(i, M.makeTranslation(p[0], p[1] + dy, z)); }); im.frustumCulled = false; root.add(im); return im; };
  const all = [], dead = [], panes = new Map();
  for (let iy = 0; iy < rows; iy++) for (let ix = 0; ix < cols; ix++) { all.push([ix, iy]); if (!live(ix, iy)) dead.push([ix, iy]); }
  inst(geo.box(ww + 0.11, wh + 0.11, 0.04), toon(trim), all, 0, -0.012);
  inst(geo.box(ww + 0.18, 0.07, 0.15), toon(trim), all, -wh / 2 - 0.07, 0.06);
  if (dead.length) inst(geo.plane(ww, wh), paneMat(paneTex('dark', 0)), dead, 0, 0.02);
  for (const [ix, iy] of all) if (live(ix, iy)) panes.set(iy * cols + ix, mesh(geo.plane(ww, wh), first, { parent: root, pos: pos(ix, iy), cast: false }));
  return { root, pos, panes, W, H, set(ix, iy, m) { panes.get(iy * cols + ix).material = m; } };
}

// ═════════ 2.5 — it's not only you ═════════
// 2.5a  every window has someone with a phone
const A = { only: at('2.5', 'only') - T25a };
function phonesStreet(S) {
  city.skyDome(S, { time: 'day', focus: [0, 0, 0], shadow: 10 });
  const sky = city.clouds({ parent: S.scene, n: 6, pos: [0, 15, -45], seed: 7 });
  city.ground({ parent: S.scene, pos: [0, -0.04, 0], color: 0xa7d98a });
  city.sidewalk({ parent: S.scene, len: 30, d: 3.4, pos: [0, 0, 1.3] });
  const mats = [0, 1, 2, 3, 4, 5].map((v) => paneMat(paneTex('day', v)));
  const f = facade(S, { cols: 6, rows: 6, cw: 0.92, fh: 0.98, y0: 1.0, wall: 0xef8a62, trim: 0xfbf7ef, first: mats[0] });
  for (let iy = 0; iy < 6; iy++) for (let ix = 0; ix < 6; ix++) { f.set(ix, iy, mats[(ix + iy * 5 + Math.floor(3 * hash(ix + iy * 9))) % 6]); }
  const glows = [...f.panes.values()].map((m) => glow(0x63f5e1, 0.42, 0.4, { parent: S.scene, pos: [m.position.x + 0.17, m.position.y - 0.14, 0.12] }));
  city.building({ parent: S.scene, pos: [-5.2, 0, -0.3], w: 3.8, floors: 2, color: 0x5ab8d8, shop: true });
  city.building({ parent: S.scene, pos: [5.2, 0, -0.3], w: 3.8, floors: 3, color: 0xffc83d, shop: true });
  city.tree({ parent: S.scene, pos: [-3.4, 0, 0.7], s: 0.9 }); city.streetLamp({ parent: S.scene, pos: [3.4, 0, 0.7] });
  const walkers = [extra(3, { lod: 1 }), extra(11, { lod: 1 })]; add(S, ...walkers);
  const phones = walkers.map(() => P.phone({ parent: S.scene, scale: 0.9 }));
  return { sky, glows, walkers, phones };
}

// 2.5b  the boss presses
const B = { press: at('2.5', 'press') - T25b, sched: at('2.5', 'scheduling') - T25b, hire: at('2.5', 'hiring') - T25b, price: at('2.5', 'pricing') - T25b };
const drawSched = (c, w, h, t) => {
  c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); txt(c, 'scheduling', w / 2, h * 0.14, h * 0.16, '#fff');
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const k = i + j * 5, on = t > B.sched + 0.15 + 0.045 * k; rr(c, w * (0.07 + i * 0.176), h * (0.28 + j * 0.22), w * 0.155, h * 0.18, 10, on && hash(k + 3) > 0.3 ? [MINT, '#ffc83d', '#ff8fb0'][k % 3] : '#2e3763'); }
};
const drawHired = (c, w, h, t) => {
  c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); const k = pop(t, B.hire + 0.12, 0.35);
  c.fillStyle = '#ffd9a8'; c.beginPath(); c.arc(w * 0.22, h * 0.42, h * 0.17, 0, 7); c.fill(); rr(c, w * 0.22 - h * 0.23, h * 0.63, h * 0.46, h * 0.28, h * 0.12, '#3d8ee8');
  c.save(); c.translate(w * 0.65, h * 0.5); c.rotate(-0.08); c.scale(k, k); rr(c, -w * 0.29, -h * 0.2, w * 0.58, h * 0.4, h * 0.2, '#3fd17a'); txt(c, 'hired ✓', 0, h * 0.01, h * 0.22, '#08321f'); c.restore();
};
const drawPrice = (c, w, h, t) => {
  c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); txt(c, 'pricing', w / 2, h * 0.14, h * 0.16, '#fff');
  [['$4', '$6'], ['$9', '$7'], ['$2', '$5']].forEach(([a, b], i) => {
    const u = clamp((t - B.price - 0.12 - i * 0.16) / 0.3), x = w * (0.2 + i * 0.3), sy = Math.abs(Math.cos(u * PI));
    c.save(); c.translate(x, h * 0.6); c.scale(1, Math.max(0.05, sy)); rr(c, -w * 0.12, -h * 0.27, w * 0.24, h * 0.54, 18, u > 0.5 ? '#ffc83d' : '#fbf7ef'); c.fillStyle = '#141a33'; c.beginPath(); c.arc(0, -h * 0.17, 9, 0, 7); c.fill(); txt(c, u > 0.5 ? b : a, 0, h * 0.06, h * 0.2, '#141a33'); c.restore();
  });
};
function bossRoom(S) {
  const R = { set: rooms.bossOffice(S, { time: 'evening' }), boss: cast('boss', { shoe: 0xc9803a, sole: 0xffe9c4 }) }; add(S, R.boss);
  R.set.button.root.position.set(-0.46, 0.66, 0.06);
  R.cards = [drawSched, drawHired, drawPrice].map((draw, i) => ui.screenCard(S, { px: [390, 960, 1530][i], py: [215, 150, 215][i], pw: 420, ph: 250, dist: 2.4, bob: 7, draw }));
  return R;
}

// 2.5c  the mayor presses
const C = { press: at('2.5', 'press', 2) - T25c, traffic: at('2.5', 'traffic') - T25c, power: at('2.5', 'power') - T25c, garbage: at('2.5', 'garbage') - T25c };
function civic(S) {
  city.skyDome(S, { time: 'day', focus: [0, 0, -1], shadow: 9 });
  const sky = city.clouds({ parent: S.scene, n: 6, pos: [0, 17, -55], seed: 3 });
  city.ground({ parent: S.scene, pos: [0, -0.04, 0], color: 0xa7d98a });
  city.sidewalk({ parent: S.scene, len: 30, d: 3.6, pos: [0, 0, 0.8] });
  city.roadPiece({ parent: S.scene, len: 30, lanes: 1, pos: [0, 0, -2.6] });
  [[-6.5, 2, 0x5ab8d8], [-2.3, 1, 0xf2a9b8], [2.1, 1, 0xffc83d], [6.6, 2, 0x9b8ae0]].forEach(([x, f, col]) => city.building({ parent: S.scene, pos: [x, 0, -6], w: 3.9, floors: f, color: col }));
  const lights = [-0.55, 0.75].map((x) => city.trafficLight({ parent: S.scene, pos: [x, 0, -1.4], scale: 0.82, state: 'off' }));
  const blink = lights.map((l) => [2.63, 2.3, 1.97].map((y) => glow(0x2ff5d0, 0.55, 0, { parent: S.scene, pos: [l.root.position.x, y * 0.82, -1.08] })));
  const mintM = toon(0x3df0d0, { flat: 1, rim: 0 });
  const discs = lights.flatMap((l) => [2.63, 2.3, 1.97].map((y) => mesh(geo.circle(0.1, 20), mintM, { parent: S.scene, pos: [l.root.position.x, y * 0.82, -1.19], cast: false })));
  const pylons = [-3.9, 3.9].map((x) => city.powerPylon({ parent: S.scene, pos: [x, 0, -3.8], h: 3.5 }));
  const lines = [city.powerLine({ parent: S.scene, from: [-9, 3.4, -3.8], to: [-3.9, 3.55, -3.8], sag: 0.25 }), city.powerLine({ parent: S.scene, from: [-3.9, 3.55, -3.8], to: [3.9, 3.55, -3.8], sag: 0.4, r: 0.045 }), city.powerLine({ parent: S.scene, from: [3.9, 3.55, -3.8], to: [9, 3.4, -3.8], sag: 0.25 })];
  const sparks = [0, 1, 2].map(() => glow(0x63f5e1, 0.7, 0, { parent: S.scene }));
  const truck = city.garbageTruck({ parent: S.scene, pos: [2.75, 0, -1.55], rot: [0, -PI / 2, 0], scale: 0.62 });
  const mayor = cast('mayor'); add(S, mayor);
  const stand = P.pedestal({ parent: S.scene, pos: [-1.5, 0, 0.75], h: 0.55, color: 0xfbf7ef });
  const button = P.pushButton({ parent: S.scene, pos: [-1.5, 0.55, 0.75], label: 'go', color: 0x2fd8c0, r: 0.2 });
  // the ribbon
  const gold = toon(0xffc83d, { spec: 0.5 });
  for (const x of [-2.75, -0.4]) { mesh(geo.cyl(0.035, 0.05, 0.62, 10), gold, { parent: S.scene, pos: [x, 0.31, 1.25] }); mesh(geo.sphere(0.07, 12, 10), gold, { parent: S.scene, pos: [x, 0.65, 1.25] }); }
  const halves = [-1, 1].map((s) => { const g = group({ parent: S.scene, pos: [-1.575 + s * 1.175, 0.56, 1.25] }); mesh(geo.box(1.17, 0.09, 0.012), toon(0xe8453c), { parent: g, pos: [-s * 0.585, 0, 0] }); return g; });
  const conf = F.confetti({ parent: S.scene, pos: [-1.5, 0.9, 0.8], n: 60, area: 0.5, up: 2.6 });
  return { sky, lights, discs, blink, lines, sparks, truck, mayor, button, halves, conf };
}

// 2.5d  my AI emails your AI
const D = { my: at('2.5', 'my') - T25d, email: at('2.5', 'emailing') - T25d, your: at('2.5', 'your') - T25d };
function split(S) {
  S.stage.look({ skyTop: 0xffb59a, skyBottom: 0xffd9c0, lightCol: 0xfff4e8, shadeCol: 0xb9a0d8, rimCol: 0xffffff, rim: 0.35 });
  S.stage.light([0.3, 0.8, 0.6], [0, 0.6, 0], 4);
  for (const [s, wall, floor, stripe] of [[-1, 0xff9a76, 0xf2c48a, 0xffac8c], [1, 0x7d8cf0, 0x9fd8c8, 0x8d9cf6]]) {
    mesh(geo.plane(6, 6), toon(floor, { rim: 0 }), { parent: S.scene, pos: [s * 3, 0, 0], rot: [-PI / 2, 0, 0], cast: false });
    mesh(geo.plane(6, 5), toon(wall, { rim: 0 }), { parent: S.scene, pos: [s * 3, 2.5, -2.2], cast: false });
    for (let i = 0; i < 5; i++) mesh(geo.plane(0.34, 5), toon(stripe, { rim: 0 }), { parent: S.scene, pos: [s * (0.55 + i * 0.85), 2.5, -2.19], cast: false });
  }
  const R = { mango: cast('mango'), pip: cast('friend'), bots: [], envs: [], zz: [] };
  add(S, R.mango, R.pip);
  for (const [s, tint] of [[-1, 'white'], [1, 'lilac']]) {
    rooms.desk({ parent: S.scene, pos: [s * 1.2, 0, 0.55], w: 0.9, d: 0.5, color: s < 0 ? 0x18b7a6 : 0xffc83d, legColor: 0x4a4668, scale: 0.85 });
    R.bots.push(new Bot({ parent: S.scene, pos: [s * 1.2, 0, 0.2], shellTint: tint, scale: 0.95 }));
    const chair = rooms.armchair({ parent: S.scene, pos: [s * 2.25, 0, -1.45], color: s < 0 ? 0xd9566a : 0x3fae6a }); chair.rotation.y = -s * 0.25;
    R.zz.push(F.zzz({ parent: S.scene, pos: [s * 1.95, 1.5, -1.1], size: 0.3 }));
  }
  for (let i = 0; i < 7; i++) R.envs.push(P.envelope({ parent: S.scene, w: 0.3 }));
  return R;
}

// 2.5e  the meeting neither of us attends
const E = { sched: at('2.5', 'schedule') - T25e, neither: at('2.5', 'Neither') - T25e, attends: at('2.5', 'attends') - T25e, it: at('2.5', 'It', 3) - T25e, great: at('2.5', 'great') - T25e };
function cone(S, scoop) { const g = group({ parent: S.scene }); mesh(geo.cone(0.075, 0.2, 14), toon(0xd9a05a), { parent: g, pos: [0, -0.02, 0], rot: [PI, 0, 0] }); mesh(geo.sphere(0.095, 16, 12), toon(scoop, { spec: 0.3 }), { parent: g, pos: [0, 0.12, 0] }); return g; }
function meeting(S) {
  city.skyDome(S, { time: 'day', focus: [0, 0, -1], shadow: 7 });
  mesh(geo.plane(30, 30), toon(0x8fd470, { rim: 0 }), { parent: S.scene, pos: [0, -0.03, -17], rot: [-PI / 2, 0, 0], cast: false });
  mesh(geo.plane(14, 6.2), toon(0x3f8f97, { rim: 0 }), { parent: S.scene, pos: [0, 0, 0.9], rot: [-PI / 2, 0, 0], cast: false });
  [[-3.6, -5.5, 1.3], [0.2, -7, 1.1], [3.9, -5, 1.2], [-1.6, -9, 1]].forEach(([x, z, s]) => city.tree({ parent: S.scene, pos: [x, 0, z], s }));
  city.bench({ parent: S.scene, pos: [-0.2, 0, -4.3] });
  // the glass wall: frames and two faint glints, nothing across the faces outside
  const frame = toon(0x2a4f66);
  for (const x of [-3.5, -1.05, 0.55, 3.5]) mesh(geo.box(0.09, 3.4, 0.09), frame, { parent: S.scene, pos: [x, 1.7, -2.2] });
  for (const y of [0.05, 2.62]) mesh(geo.box(7.2, 0.1, 0.11), frame, { parent: S.scene, pos: [0, y, -2.2] });
  decal(S.scene, 7, 2.55, 700, 256, (c) => { c.fillStyle = 'rgba(190,235,255,0.10)'; c.fillRect(0, 0, 700, 256); c.fillStyle = 'rgba(255,255,255,0.16)'; for (const x of [40, 120, 430, 640]) { c.beginPath(); c.moveTo(x, 256); c.lineTo(x + 100, 0); c.lineTo(x + 125, 0); c.lineTo(x + 25, 256); c.fill(); } }, [0, 1.33, -2.2]);
  mesh(geo.box(7.2, 0.9, 0.2), toon(0x347a84), { parent: S.scene, pos: [0, 3.1, -2.2], cast: false });
  rooms.diningTable({ parent: S.scene, pos: [0, 0, -0.05], w: 3.9, d: 0.9, color: 0xe7c9a0, legColor: 0x2a5f68 });
  const chart = rooms.screen(S.scene, 1.5, 1.0, { pos: [-1.95, 1.75, -2.05], res: 512, frame: 0x2a2d45 });
  for (const [x, name] of [[-1.5, 'mango'], [1.5, 'pip']]) {
    rooms.chair({ parent: S.scene, pos: [x, 0, -0.85], color: 0xef8a62, legColor: 0x2a2d45 });
    P.nameplate({ parent: S.scene, pos: [x, 0.665, 0.2], text: name, scale: 1.5 });
  }
  const bots = [new Bot({ parent: S.scene, pos: [-0.55, 0, -0.1] }), new Bot({ parent: S.scene, pos: [0.55, 0, -0.1], shellTint: 'lilac' })];
  const mango = cast('mango'), pip = cast('friend'); add(S, mango, pip);
  return { chart, bots, mango, pip, ice: [cone(S, 0xff8fb0), cone(S, 0x9be8c8)] };
}

const s25 = [
  { id: '2.5a', start: T25a, build: phonesStreet,
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([0.9 - 1.2 * u, 1.0 + 4.0 * u, 7.4 + 1.6 * u], [0, 1.45 + 2.5 * u, 0], 36);
      R.sky.update(t);
      R.glows.forEach((g, i) => { g.material.opacity = 0.2 + 0.25 * (0.5 + 0.5 * Math.sin(t * 4 + i * 2.1)) + 0.4 * bump(t, A.only + 0.02 * (i % 6), 0.5); });
      R.walkers.forEach((h, i) => {
        const s = i ? -1 : 1; h.reset(t).idle(t); h.walkBetween(t, 0, S.dur, [-s * (2.6 - i * 0.4), 1.2 + i * 0.6], [-s * (1.0 - i * 0.4), 1.2 + i * 0.6], { cycles: 2 });
        h.p.yaw = s * 0.9; h.gesture('phone'); h.p.headPitch += 0.2; h.express(i ? 'happy' : 'pleased'); h.apply();
        const p = h.handWorld('R'); R.phones[i].root.position.set(p.x, p.y + 0.09, p.z + 0.06); R.phones[i].root.rotation.y = h.p.yaw + PI;
      });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.05, 'birds', { dur: 2, gain: -10 }], [A.only, 'notify', { gain: -6 }], [A.only + 0.25, 'notify', { gain: -9, pitch: 4 }]],
    doc: { visual: 'A coral apartment block: in every window a little person holds a phone that glows mint; two passers-by below do the same.', acting: 'Everyone taps and smiles at their own screen; the glows ripple on “only”.', camera: 'Crane up from the pavement past six floors of windows.',
      env: 'Sunny toy-town street with shops, a tree and a lamp post.', audio: 'Birdsong and two stacked notification chimes.', transition: 'Cut on “Companies” to the boss’s office.' } },
  { id: '2.5b', start: T25b, build: bossRoom,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), hit = bump(t, B.press, 0.3), sh = F.shake(t, B.press, 0.035, 0.3);
      const side = tw(t, B.sched + 0.1, B.price + 0.2, 0, 1, ease.inOut);
      S.stage.cam([-0.25 + 0.35 * push - 1.9 * side + sh[0], 1.62 + 0.13 * side + sh[1], 4.3 - 0.35 * push - 0.15 * side], [-0.05 * side, 1.28 + 0.05 * side, -0.4], 32);
      const b = R.boss, back = tw(t, B.sched + 0.25, B.hire + 0.25, 0, 1, ease.inOut);
      b.reset(t).idle(t); b.p.z = -0.64; b.sit(lerp(0.5, 0.56, back));
      b.mood([[0, 'smug'], [B.press - 0.25, 'determined'], [B.press + 0.12, 'grin'], [B.sched, 'wow'], [B.hire, 'pleased'], [B.price, 'smug']], t);
      // wind-up, slam, then hands behind the head
      const wind = tw(t, 0.02, B.press - 0.14, 0, 1) * (1 - tw(t, B.press - 0.1, B.press, 0, 1, ease.in));
      const down = tw(t, B.press - 0.1, B.press, 0, 1, ease.in) * (1 - tw(t, B.press + 0.35, B.press + 0.6, 0, 1));
      if (wind + down > 0.001) b.p.handWorldR = [lerp(-0.5, -0.46, down), 1.15 + 0.55 * wind - 0.3 * down, -0.3 + 0.36 * down];
      if (back > 0.01) {
        const s = b.p.scale * b.scale, lift = Math.sin(back * PI) * 0.18;
        for (const [k, x] of [['L', 1], ['R', -1]]) { const f = b.p['foot' + k]; b.p['foot' + k] = [lerp(f[0], x * 0.3, back), lerp(f[1], (0.82 - b.p.y) / s, back) + lift, lerp(f[2], (0.14 - b.p.z) / s, back)]; b.p['footPitch' + k] = lerp(0.25, -1.35, back); }
        b.p.lean = -0.2 * back;
        if (t > B.press + 0.6) { b.p.handL = [lerp(b.p.handL[0], 0.46, back), lerp(b.p.handL[1], 0.56, back), lerp(b.p.handL[2], -0.28, back)]; b.p.handR = [lerp(b.p.handR[0], -0.46, back), lerp(b.p.handR[1], 0.56, back), lerp(b.p.handR[2], -0.28, back)]; b.p.elbowL = [1, 0.2, 0]; b.p.elbowR = [-1, 0.2, 0]; }
      }
      if (t < B.press) b.lookAt([-0.46, 0.8, 0.06]); else if (t > B.sched && t < B.price + 0.5) b.lookAt([t < B.hire ? -2 : t < B.price ? 0 : 2, 2.3, 1]);
      b.p.squash += 0.06 * hit; b.apply();
      R.set.button.press(bump(t, B.press - 0.02, 0.45));
      [B.sched, B.hire, B.price].forEach((t0, i) => R.cards[i].update(t, pop(t, t0 - 0.04, 0.3)));
      const bp = S.stage.project([-0.46, 0.85, 0.06]);
      F.impactStar(S, t, { x: bp[0] - 120, y: bp[1] - 40, t0: B.press, size: 110, color: MINT, dur: 0.4 });
    },
    sfx: [[B.press, 'button'], [B.press, 'thud', { gain: -3 }], [B.sched, 'pop'], [B.hire, 'pop', { pitch: 3 }], [B.price, 'pop', { pitch: 5 }], [B.price + 0.2, 'cash', { gain: -6 }], [B.hire + 0.25, 'creak', { gain: -8 }]],
    doc: { visual: 'The boss slams a huge desk button, “let AI handle it”; three holo cards pop up: a filling calendar (“scheduling”), a “hired ✓” badge and price tags flipping (“pricing”). He ends with his shoes on the desk.', acting: 'Wind-up, gleeful slam, wide-eyed at each card, then a smug lean back with hands behind his head.', camera: 'Medium shot over the desk, shake on the slam, slow push-in.',
      env: 'Purple boss office with trophies, city window and monitor.', audio: 'The button bloop and a thud, three rising pops, a cash ching, chair creak.', transition: 'Cut on “Cities” to the street.' } },
  { id: '2.5c', start: T25c, build: civic,
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.5 + 0.5 * u, 1.9, 6.9 - 0.5 * u], [0.05, 1.5, -1], 36);
      R.sky.update(t);
      const on = t > C.press, m = R.mayor;
      m.reset(t).idle(t); m.p.x = -2.05; m.p.z = 0.55; m.p.yaw = 0.5;
      m.mood([[0, 'pleased'], [C.press - 0.2, 'determined'], [C.press + 0.1, 'grin'], [C.power, 'wow'], [C.garbage + 0.2, 'laugh']], t);
      const lift = tw(t, 0, C.press - 0.15, 0, 1), hit = tw(t, C.press - 0.12, C.press, 0, 1, ease.in), rel = tw(t, C.press + 0.35, C.press + 0.6, 0, 1);
      if (rel < 1) m.p.handWorldL = [lerp(-1.55, -1.5, hit), lerp(1.0 + 0.3 * lift, 0.7, hit) + 0.4 * rel, 0.75];
      else m.gesture('cheer', 0.9);
      m.lookAt(t < C.press ? [-1.5, 0.65, 0.75] : t < C.power ? [0, 2.2, -1.4] : t < C.garbage ? [0, 3.6, -3.8] : [2.5, 1, -1.5], 0.45);
      m.p.bounce += 0.08 * bump(t, C.press + 0.55, 0.3); m.apply();
      R.button.press(bump(t, C.press - 0.02, 0.4));
      R.halves.forEach((g, i) => { g.rotation.z = (i ? 1 : -1) * 1.35 * ease.outBounce(clamp((t - C.press) / 0.55)); });
      R.conf.update(t - C.press);
      const beat = on ? (Math.sin((t - C.traffic) * 11) > 0 ? 1 : 0.15) : 0;
      R.lights.forEach((l) => l.set('off'));
      R.blink.forEach((gs) => gs.forEach((g) => { g.material.opacity = beat * clamp((t - C.press) / 0.1); }));
      R.discs.forEach((d) => { d.visible = on && beat > 0.5; });
      const pu = (t - C.power + 0.1) / 1.1;
      R.lines.forEach((l, i) => l.pulse(pu * 1.8 - 0.4 * i - 0.0));
      R.sparks.forEach((g, i) => { g.material.opacity = bump(t, C.power - 0.05 + i * 0.22, 0.6); g.position.set(-3.9 + i * 3.9, 3.55, -3.7); g.scale.setScalar(1.2); });
      const dance = clamp((t - C.garbage + 0.1) / 0.15), tr = R.truck;
      tr.update(t, 0);
      tr.root.position.y = 0.16 * dance * Math.abs(Math.sin((t - C.garbage) * 8)); tr.root.rotation.z = 0.09 * dance * Math.sin((t - C.garbage) * 8);
      tr.setBin(dance * (0.5 - 0.5 * Math.cos((t - C.garbage) * 8)));
      tr.screens.forEach((s) => s.show({ wink: bump(t, C.garbage + 0.35, 0.45) }));
      const lp = S.stage.project([0.1, 2.3, -1.4]), pp = S.stage.project([1.9, 3.25, -3.8]), gp = S.stage.project([2.6, 1.4, -1.5]);
      S.ov.label({ text: 'traffic lights', x: 560, y: 190, size: 84, t, t0: C.traffic, t1: C.garbage - 0.05, arrowTo: [lp[0] - 62, lp[1] - 20], arrowFrom: [20, 75], bend: 0.2 });
      S.ov.label({ text: 'power grids', x: 1400, y: 130, size: 84, t, t0: C.power, arrowTo: [pp[0], pp[1] - 5], arrowFrom: [-40, 70], bend: -0.2 });
      S.ov.label({ text: 'garbage trucks', x: 1420, y: 960, size: 84, t, t0: C.garbage, arrowTo: [gp[0] + 30, gp[1] + 130], arrowFrom: [-40, -75], bend: 0.2 });
    },
    sfx: [[C.press, 'button'], [C.press + 0.05, 'confetti', { gain: -6 }], [C.traffic, 'blip'], [C.traffic + 0.28, 'blip', { pitch: 4 }], [C.power, 'zap', { gain: -8, pitch: 5 }], [C.garbage, 'boing', { gain: -6 }], [C.garbage + 0.4, 'honk', { gain: -8, pan: 0.5 }]],
    doc: { visual: 'The mayor cuts the ribbon by pressing a big mint button: traffic lights blink in sync, a mint pulse races along the power lines and a smiley garbage truck dances with its bin. Labels name each on its word.', acting: 'Ceremonial wind-up, press, arms up, laughing at the dancing truck.', camera: 'Wide street view, slow push-in.',
      env: 'Toy-town street, pylons and pastel houses.', audio: 'Button bloop, confetti, two blips, a zap, a boing and a happy honk.', transition: 'Cut on “Pretty soon” to a split screen.' } },
  { id: '2.5d', start: T25d, build: split,
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0, 1.75, 5.9 - 0.4 * u], [0, 1.02, -0.2], 32);
      [R.mango, R.pip].forEach((h, i) => {
        const s = i ? 1 : -1, br = Math.sin(t * 2.3 + i * 2);
        h.reset(t).idle(t, 0.4); h.p.x = s * 2.2; h.p.z = -1.3; h.p.yaw = -s * 0.25; h.sit(0.44); h.express('asleep'); h.p.headRoll = -s * 0.28; h.p.headPitch = 0.15 + 0.04 * br; h.p.squash += 0.02 * br; h.apply();
        R.zz[i].update(t + i * 0.7);
      });
      R.bots.forEach((b, i) => {
        const s = i ? 1 : -1, send = i === 0 ? bump(t, D.email - 0.1, 0.45) + bump(t, D.email + 1.0, 0.45) : bump(t, D.your - 0.05, 0.45) + bump(t, D.your + 0.7, 0.45);
        b.reset(t).idle(t); b.p.x = s * 1.2; b.p.z = 0.2; b.p.y = 0.45; b.p.yaw = -s * 0.55; b.p.eyes = send > 0.4 ? 'happy' : 'pill';
        b.p.handWorldL = i ? [s * 1.2 - 0.24, 0.72 + 0.03 * Math.sin(t * 22), 0.55] : [s * 1.2 + 0.24 + 0.1 * send, 0.72 + 0.3 * send + 0.03 * Math.sin(t * 22), 0.55];
        b.p.handWorldR = i ? [s * 1.2 + 0.24 - 0.1 * send, 0.72 + 0.3 * send + 0.03 * Math.cos(t * 22), 0.55] : [s * 1.2 - 0.24, 0.72 + 0.03 * Math.cos(t * 22), 0.55];
        if (i) { const a = b.p.handWorldL; b.p.handWorldL = b.p.handWorldR; b.p.handWorldR = a; }
        b.apply();
      });
      const t0 = D.email - 0.25;
      R.envs.forEach((e, i) => {
        const v = (t - t0 - i * 0.24) / 0.95, dir = i % 2 ? -1 : 1;
        e.visible = v > 0 && v < 1; if (!e.visible) return;
        const k = ease.inOut(v);
        e.position.set(lerp(-0.9, 0.9, dir > 0 ? k : 1 - k), 1.05 + Math.sin(v * PI) * (dir > 0 ? 0.85 : 0.5), 0.35);
        e.rotation.z = dir * (0.45 - 0.9 * v); e.scale.setScalar(Math.min(1, v * 6, (1 - v) * 6) * 1.05);
      });
      S.ov.add((c) => { c.fillStyle = '#fff'; c.fillRect(953, 0, 14, 1080); });
      const a = S.stage.project([-1.2, 1.3, 0.2]), b = S.stage.project([1.2, 1.3, 0.2]);
      S.ov.label({ text: 'my AI', x: 480, y: 170, size: 104, t, t0: D.my, arrowTo: [a[0] - 40, a[1] - 20], arrowFrom: [-70, 70], bend: 0.25 });
      S.ov.label({ text: 'your AI', x: 1440, y: 170, size: 104, t, t0: D.your, arrowTo: [b[0] + 40, b[1] - 20], arrowFrom: [70, 70], bend: -0.25 });
    },
    sfx: [[0, 'whoosh'], [0.3, 'snore', { gain: -12, pan: -0.5 }], [D.email - 0.25, 'swish'], [D.email, 'bot_talk', { pan: -0.4 }], [D.email + 0.5, 'blip'], [D.your, 'bot_talk', { pan: 0.4, pitch: 4 }], [D.email + 1.0, 'swish', { gain: -6 }]],
    doc: { visual: 'Split screen, coral half and blue half: Mango’s bot and Pip’s lilac bot type at tiny desks while envelopes arc across the divide; behind them Mango and Pip nap in armchairs. Labels “my AI”, “your AI”.', acting: 'Bots tap busily and smile on each send; the humans snore with drooping heads.', camera: 'Flat symmetrical wide, slow push-in.',
      env: 'Two striped mini-rooms in contrasting colours.', audio: 'Whoosh, soft snore, envelope swishes and alternating robot chirps.', transition: 'Cut on “They” to the meeting room.' } },
  { id: '2.5e', start: T25e, end: T26a, build: meeting,
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.inOut), side = bump(t, E.neither - 0.1, 1.5);
      S.stage.cam([0.1 + 0.2 * side, 1.85, 5.35 - 0.5 * u], [0.05, 1.02, -0.8], 32);
      R.chart.draw((c, w, h) => {
        txt(c, 'meeting:', w / 2, h * 0.13, h * 0.13, '#fff'); txt(c, '100% productive', w / 2, h * 0.29, h * 0.14, MINT);
        for (let i = 0; i < 5; i++) { const k = ease.outBack(clamp((t - E.sched - i * 0.12) / 0.4)), bh = h * (0.14 + 0.085 * i) * k; rr(c, w * (0.13 + i * 0.155), h * 0.91 - bh, w * 0.11, bh, 8, i === 4 ? '#ffc83d' : MINT); }
      });
      const five = tw(t, E.great - 0.32, E.great, 0, 1, ease.in), apart = tw(t, E.great + 0.05, E.great + 0.35, 0, 1), shake = 0.055 * Math.sin(t * 17) * (1 - tw(t, E.great - 0.5, E.great - 0.3, 0, 1));
      R.bots.forEach((b, i) => {
        const s = i ? 1 : -1;
        b.reset(t).idle(t); b.p.x = s * 0.55; b.p.z = -0.1; b.p.y = 0.62 + 0.1 * bump(t, E.great, 0.35); b.p.yaw = -s * 0.75;
        b.p.eyes = t > E.it ? 'happy' : 'pill';
        const hand = [s * (0.05 + 0.1 * apart), lerp(0.93 + shake, 1.52, five) - 0.15 * apart, 0.22];
        if (i) b.p.handWorldR = hand; else b.p.handWorldL = hand;
        b.nod(t, E.neither + 0.2 + i * 0.25); b.apply();
      });
      [R.mango, R.pip].forEach((h, i) => {
        h.reset(t).idle(t); h.p.x = i ? 2.65 : 1.7; h.p.z = -2.95; h.p.yaw = i ? -0.6 : 0.5; h.p.y = 0.12;
        const lick = Math.pow(Math.max(0, Math.sin(t * 2.6 + i * 2.4)), 2);
        h.mood(i ? [[0, 'happy'], [E.attends, 'pleased'], [E.great, 'laugh']] : [[0, 'pleased'], [E.neither + 0.3, 'happy'], [E.great - 0.2, 'love']], t);
        h.gesture('holdR'); h.p.handR = [-0.3 + 0.18 * lick, 0.26 + 0.2 * lick, 0.3];
        h.p.headYaw += (i ? -0.25 : 0.25) * bump(t, E.it, 1.2); h.apply();
        const p = h.handWorld('R'); R.ice[i].position.set(p.x, p.y + 0.06, p.z + 0.08);
      });
      const hp = S.stage.project([0, 1.55, 0.22]);
      F.impactStar(S, t, { x: hp[0], y: hp[1], t0: E.great, size: 70, color: '#ffc83d', dur: 0.4 });
      S.ov.label({ text: 'it goes great', x: 960, y: 150, size: 100, t, t0: E.it, arrowTo: [hp[0] + 5, hp[1] - 70], arrowFrom: [20, 75], bend: 0.2 });
    },
    sfx: [[E.sched, 'success', { gain: -8 }], [E.sched + 0.3, 'pat'], [E.neither, 'cricket', { gain: -8 }], [E.it, 'pop'], [E.great - 0.02, 'pat'], [E.great, 'bot_happy'], [E.attends, 'slurp', { gain: -10, pan: 0.5 }]],
    doc: { visual: 'The two bots shake hands over the long table under a chart “meeting: 100% productive”; the chairs carry name cards “mango” and “pip” and stay empty. Through the glass wall Mango and Pip lick ice creams in the park. The bots high-five: “it goes great”.', acting: 'Earnest handshake and nods; the humans are blissfully busy with ice cream.', camera: 'Frontal wide, gentle drift and push-in.',
      env: 'Teal meeting room with a glass wall onto a sunny park.', audio: 'Success arpeggio, crickets for the empty chairs, high-five pat and happy chirps.', transition: 'Cut to the empty grand hall.' } },
];

// ═════════ 2.6 — there's no vote ═════════
const V = { never: at('2.6', 'never') - T26a, theres: at('2.6', "There's") - T26a, vote: at('2.6', 'vote') - T26a };
const K = { big: at('2.6', 'big') - T26b, hum: at('2.6', 'humanity') - T26b, hand: at('2.6', 'hand') - T26b, keys: at('2.6', 'keys') - T26b };
const MASK = ['.............', '...##...##...', '...##...##...', '...##...##...', '.............', '.............', '.##.......##.', '.###.....###.', '..#########..', '....#####....', '.............'];
const inMask = (ix, iy) => MASK[10 - iy][ix] === '#';
const STARS = [[3, 8], [9, 7], [6, 1]];                                   // the three close-up windows (all part of the smiley)
const isStar = (ix, iy) => STARS.some(([a, b]) => a === ix && b === iy);
const FIRST = [4, 7];
const ORDER = (() => { const l = []; for (let iy = 0; iy < 11; iy++) for (let ix = 0; ix < 13; ix++) if (inMask(ix, iy) && !isStar(ix, iy)) l.push([ix, iy]); const key = ([x, y]) => Math.hypot(x - FIRST[0], y - FIRST[1]) + 6 * hash(x * 31 + y * 7); l.sort((a, b) => key(a) - key(b)); const i = l.findIndex(([a, b]) => a === FIRST[0] && b === FIRST[1]); l.unshift(...l.splice(i, 1)); return l; })();
const NC = 22, litTime = (i) => 0.45 + (T26d - T26c - 0.75) * Math.pow(i / (NC - 1), 0.55);
function nightBlock(S) {
  city.skyDome(S, { time: 'night', focus: [0, 4, 0], shadow: 10, sunDir: [0.6, 0.35, -1] });
  S.stage.look({ lightCol: 0xe8f4ff, shadeCol: 0x7a70b8, rimCol: 0x63f5e1, rim: 0.5 });
  city.ground({ parent: S.scene, pos: [0, -0.04, 0], color: 0x3a3c6c });
  city.skylineBackdrop({ parent: S.scene, time: 'night', pos: [0, 0, -9], w: 70, h: 5 });
  const mats = { dark: paneMat(paneTex('dark', 0)), press: [0, 1, 2, 3].map((v) => paneMat(paneTex('press', v))), idle: [0, 1, 2, 3].map((v) => paneMat(paneTex('idle', v))), blank: toon(0xc4fff4, { flat: 1, rim: 0 }) };
  const f = facade(S, { cols: 13, rows: 11, cw: 0.92, fh: 0.98, y0: 1.0, wall: 0x473f7c, trim: 0x6a5fa8, live: inMask, first: mats.dark });
  const glows = new Map(); for (const [ix, iy] of [...ORDER, ...STARS]) { const p = f.pos(ix, iy); glows.set(iy * 13 + ix, glow(0x63f5e1, 1.35, 0, { parent: S.scene, pos: [p[0], p[1], 0.3] })); }
  return { f, mats, glows };
}
function setWin(R, ix, iy, age, v, mat) {
  const g = R.glows.get(iy * 13 + ix), on = age >= 0;
  R.f.set(ix, iy, !on ? R.mats.dark : mat || (age < 0.5 ? R.mats.press[v % 4] : R.mats.idle[v % 4]));
  g.material.opacity = on ? 0.32 + 0.4 * bump(age, 0, 0.35) : 0;
}

const s26 = [
  { id: '2.6a', start: T26a,
    build(S) {
      grandHall(S);
      const stuff = group({ parent: S.scene, pos: [0.55, 0, -0.2] });
      rooms.diningTable({ parent: stuff, w: 1.25, d: 0.6, h: 0.62, color: 0x8a5a3c, legColor: 0x5e3a28 });
      P.ballotBox({ parent: stuff, pos: [0, 0.625, 0], label: 'VOTE', scale: 1.15 });
      const a = P.cobweb({ parent: stuff, pos: [0.285, 0.63, 0.06], size: 0.34 }), b = P.cobweb({ parent: stuff, pos: [-0.285, 0.63, 0.06], size: 0.24, spider: false });
      a.root.rotation.z = PI / 2; b.root.rotation.z = PI;
      const weed = P.tumbleweed({ parent: S.scene, pos: [-0.5, 0, -5], r: 0.27 }); weed.root.rotation.y = -PI / 2;
      const dust = F.dustMotes({ parent: S.scene, pos: [0, 1.6, -0.5], n: 40, area: [4, 2, 3] });
      return { weed, a, dust };
    },
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.3 - 0.25 * u, 1.45 - 0.1 * u, 4.5 - 1.1 * u], [0.1, 1.05, -1.6], 34);
      R.weed.update(t + 0.15, 1.6); R.a.update(t); R.dust.update(t);
      const p = S.stage.project([0.62, 1.2, -0.2]);
      S.ov.label({ text: 'votes: 0', x: 1400, y: 320, size: 110, t, t0: V.theres + 0.05, arrowTo: [p[0] + 60, p[1] - 20], arrowFrom: [-30, 80], bend: 0.25 });
    },
    sfx: [[0, 'wind', { dur: T26b - T26a, gain: -10 }], [V.theres + 0.05, 'music_stop', { dur: 1.1 }], [0.35, 'rustle', { pan: -0.3 }], [V.never, 'rustle'], [V.theres + 0.05, 'pop'], [V.vote + 0.25, 'cricket', { gain: -6 }]],
    doc: { visual: 'A vast empty hall with a lonely cobwebbed ballot box on a little table; a tumbleweed rolls down the aisle. Label “votes: 0”.', acting: 'Only the tumbleweed, the dangling spider and drifting dust move.', camera: 'Low view up the aisle, slow push-in.',
      env: 'Marble columns, tall windows, rows of empty chairs.', audio: 'Wind and rustling weed; the music drops out on the label, then a lone cricket.', transition: 'Cut to the handover podium.' } },
  { id: '2.6b', start: T26b,
    build(S) {
      grandHall(S, { banner: 'handover ceremony — today!' });
      P.pedestal({ parent: S.scene, pos: [-0.75, 0, -1.6], h: 0.82, cushion: true, color: 0xfbf7ef, scale: 1.1 });
      const key = P.goldKey({ parent: S.scene, pos: [-0.75, 1.13, -1.6], scale: 1.15 });
      const spot = spotlight({ parent: S.scene, pos: [-0.75, 0, -1.6], from: [0, 4.6, 0.3], radius: 0.8, opacity: 0.22, poolOpacity: 0.35 });
      const shine = glow(0xffe08a, 1.0, 0.35, { parent: S.scene, pos: [-0.75, 1.15, -1.45] });
      const jan = cast('gary', { outfit: 'apron', top: 0x3d6ea8, under: 0x2a4f80 }); add(S, jan);
      const broom = group({ parent: S.scene });
      mesh(geo.cyl(0.025, 0.025, 1.0, 8), toon(0xc98a4a), { parent: broom, pos: [0, 0.5, 0] });
      mesh(geo.rbox(0.36, 0.09, 0.14, 0.02), toon(0xe8453c), { parent: broom, pos: [0, 0.05, 0] });
      mesh(geo.rbox(0.34, 0.12, 0.12, 0.02), toon(0xf2d16b), { parent: broom, pos: [0, -0.04, 0] });
      return { key, spot, shine, jan, broom };
    },
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([0.45 - 0.55 * u, 2.25, 3.9 - 0.45 * u], [0, 1.4, -3.5], 36);
      R.key.rotation.z = 0.08 * Math.sin(t * 1.6); R.shine.material.opacity = 0.3 + 0.15 * Math.sin(t * 5);
      const h = R.jan, stop = tw(t, K.hand - 0.25, K.hand, 0, 1), sweep = Math.sin(t * 7) * (1 - stop);
      h.reset(t).idle(t); h.p.x = lerp(1.1, 0.65, ease.out(clamp(t / K.hand))); h.p.z = -1.0; h.p.yaw = -0.45 + 0.4 * stop;
      h.walk(t * 1.1, 0.5 * (1 - stop));
      h.mood([[0, 'bored'], [K.hand - 0.2, 'confused'], [K.hand + 0.35, 'deadpan']], t);
      h.p.twist = 0.18 * sweep;
      if (t < K.hand) { h.p.handL = [0.05 + 0.1 * sweep, 0.3, 0.38]; h.p.handR = [-0.12 + 0.1 * sweep, 0.08, 0.4]; h.p.headPitch += 0.22; }
      else { h.gesture('shrug', clamp((t - K.hand) / 0.2)); if (t < K.hand + 0.4) h.lookAt([-0.75, 1.1, -1.6]); else h.lookAt([0.3, 1.8, 4]); }
      h.apply();
      if (t < K.hand) { const a = h.handWorld('L'), b = h.handWorld('R'), dx = b.x - a.x, dz = b.z - a.z; R.broom.position.set(b.x + dx * 0.8, 0.1, b.z + dz * 0.8); R.broom.rotation.set(-Math.atan2(dz * 1.6, 0.8), 0, Math.atan2(dx * 1.6, 0.8)); }
      else { R.broom.position.set(h.p.x + 0.62, 0.1, -1.2); R.broom.rotation.set(0, 0, -0.14 * tw(t, K.hand, K.hand + 0.3, 0, 1, ease.outBounce)); }
      const kp = S.stage.project([-0.75, 1.2, -1.6]);
      S.ov.label({ text: 'attendance: 0', x: 440, y: 440, size: 96, t, t0: K.hum, arrowTo: [kp[0] - 95, kp[1] - 5], arrowFrom: [-20, 80], bend: 0.25 });
    },
    sfx: [[0, 'swish'], [0.45, 'swish', { gain: -8 }], [0.9, 'swish', { gain: -8 }], [K.hum, 'pop'], [K.hand, 'bonk', { gain: -10, pan: 0.4 }], [K.hand + 0.1, 'sour_note', { gain: -10 }], [K.keys, 'sparkle', { gain: -8 }]],
    doc: { visual: 'A golden key on a red velvet cushion under a spotlight, a banner “handover ceremony — today!”, empty chairs. A janitor sweeps past, stops and shrugs. Label “attendance: 0”.', acting: 'Bored sweeping → confused glance at the key → deadpan shrug.', camera: 'Wide, drifting slowly towards the key.',
      env: 'The same grand hall.', audio: 'Broom swishes, label pop, a sour little note on the shrug, sparkle on “keys”.', transition: 'Cut to night outside.' } },
  { id: '2.6c', start: T26c, build: nightBlock,
    update(S, t, R) {
      const u = tw(t, 0.45, S.dur, 0, 1, ease.inOut), p = R.f.pos(...FIRST);
      const tx = lerp(p[0], 0, u), ty = lerp(p[1] - 0.05, 5.9, u), d = lerp(3.0, 17.5, u);
      S.stage.cam([tx + 0.6 * (1 - u), ty - 0.2, d], [tx, ty, 0], 30);
      ORDER.forEach(([ix, iy], i) => setWin(R, ix, iy, i < NC ? t - litTime(i) + (i ? 0 : 0.12) : -1, Math.floor(hash(i + 2) * 4)));
      for (const [ix, iy] of STARS) setWin(R, ix, iy, -1, 0);
    },
    sfx: [...[0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20].map((i, k) => [Math.max(0.05, litTime(i) - (i ? 0 : 0.12)), 'blip', { pitch: k, gain: -5, pan: (hash(i) - 0.5) * 0.8 }]), [0.05, 'hum', { dur: 5, gain: -14 }], [litTime(14), 'riser', { gain: -10, dur: 1.8 }]],
    doc: { visual: 'Night. A tall apartment block: one window lights mint and a tiny silhouette presses a button; then another, and another, faster and faster.', acting: 'Each little figure reaches out, presses and lowers its arm.', camera: 'Starts on a single window and pulls steadily back.',
      env: 'Purple block against a starry city night.', audio: 'A rising run of blips that accelerates into a swell.', transition: 'Cut into a window on “Eh”.' } },
  { id: '2.6d', start: T26d, end: T27a,
    build(S) {
      const R = nightBlock(S);
      R.ppl = STARS.map((_, i) => extra([4, 9, 17][i], { lod: 1 })); add(S, ...R.ppl);
      return R;
    },
    update(S, t, R) {
      const EACH = 0.46, N = 3 * EACH, i = Math.min(2, Math.floor(t / EACH)), u = tw(t, N, N + 0.85, 0, 1, ease.inOut);
      const p = R.f.pos(...STARS[i]), lt = t - i * EACH;
      if (t < N) S.stage.cam([p[0] + [0.2, -0.2, 0.05][i], p[1], 2.1 - 0.12 * lt], [p[0], p[1] + 0.05, 0], 30);
      else S.stage.cam([lerp(p[0], 0, u), lerp(p[1], 5.95, u), lerp(2.3, 25.2, u) - 0.8 * tw(t, N + 0.85, S.dur, 0, 1)], [lerp(p[0], 0, u), lerp(p[1], 5.95, u), 0], 30);
      ORDER.forEach(([ix, iy], k) => setWin(R, ix, iy, k < NC ? 2 : t - (N + 0.1 + 0.65 * (k - NC) / (ORDER.length - NC)), Math.floor(hash(k + 2) * 4)));
      STARS.forEach(([ix, iy], k) => {
        setWin(R, ix, iy, 2, k, u < 0.45 ? R.mats.blank : null);
        const h = R.ppl[k], q = R.f.pos(ix, iy), s = 0.6, sh = tw(t, k * EACH + 0.02, k * EACH + 0.2, 0, 1, ease.outBack);
        h.root.visible = u < 0.45; h.reset(t).idle(t); h.p.x = q[0]; h.p.z = 0.17; h.p.scale = s / h.scale; h.p.y = q[1] - 0.33 - 0.33 * s; h.showLegs(false);
        h.mood([[0, 'bored'], [k * EACH + 0.08, ['deadpan', 'pleased', 'bored'][k]]], t);
        h.gesture('shrug', clamp(sh)); h.p.headRoll += (k % 2 ? -0.18 : 0.18) * sh; h.apply();
      });
      const hum = 0.12 * bump(t, N + 1.05, 0.9);
      for (const g of R.glows.values()) g.material.opacity *= t < N ? 0.25 : 1 + hum * 3;
      if (t < N) { const h = R.ppl[i].headWorld(i === 1 ? -0.42 : 0.42, 0.12, 0.1); ui.bubble(S, lt, { text: 'eh.', at: h, t0: 0.05, size: 96, side: i === 1 ? 'left' : 'right' }); }
    },
    sfx: [[0.05, 'bubble_pop'], [0.51, 'bubble_pop', { pitch: 3 }], [0.97, 'bubble_pop', { pitch: -2 }], [1.38, 'whoosh'], [1.48, 'riser', { dur: 0.75, gain: -10 }], [2.23, 'music_stop', { dur: 1.3 }], [2.23, 'chime'], [2.25, 'sparkle', { gain: -5 }]],
    doc: { visual: 'Three quick window close-ups of neighbours shrugging, each with an “eh.” bubble; then a big pull-back: the lit windows form one giant mint smiley across the façade. Hold.', acting: 'Deadpan, contented and bored shrugs.', camera: 'Three punchy close-ups, then a long pull-back and a near-still hold.',
      env: 'The night block and city skyline.', audio: 'Three bubble pops, a whoosh, then the music stops on a single glassy chime.', transition: 'Hard cut to broad daylight.' } },
];

// ═════════ 2.7 — the line gets crossed ═════════
const G = { one: at('2.7', 'one') - T27a, comp: at('2.7', 'completely') - T27a, ord: at('2.7', 'ordinary') - T27a, tue: at('2.7', 'Tuesday') - T27a };
const Q = { line: at('2.7', 'line') - T27b, for: at('2.7', 'For') - T27b, more: at('2.7', 'more') - T27b, dec: at('2.7', 'decisions') - T27b, mach: at('2.7', 'machines') - T27b, people: at('2.7', 'people') - T27b };
Q.tick = Q.mach + 0.45;
const N = { head: at('2.7', 'headline') - T27c };
const Y = { bec: at('2.7', 'because') - T27e, life: at('2.7', 'life') - T27e, gets: at('2.7', 'gets') - T27e, better: at('2.7', 'better') - T27e };

function busScene(S) {
  city.skyDome(S, { time: 'day', focus: [0, 0, -0.5], shadow: 7 });
  const sky = city.clouds({ parent: S.scene, n: 6, pos: [0, 16, -55], seed: 9 });
  city.ground({ parent: S.scene, pos: [0, -0.04, 0], color: 0xa7d98a });
  city.sidewalk({ parent: S.scene, len: 24, d: 3.4, pos: [0, 0, 0.3] });
  city.roadPiece({ parent: S.scene, len: 24, lanes: 2, pos: [0, 0, -4.5] });
  [[-5.6, 2, 0x5ab8d8], [-1.4, 1, 0xf2a9b8], [2.9, 2, 0xffc83d], [7.2, 1, 0x9b8ae0]].forEach(([x, f, col]) => city.building({ parent: S.scene, pos: [x, 0, -10], w: 3.9, floors: f, color: col }));
  city.busStop({ parent: S.scene, pos: [-0.75, 0, -0.5] });
  city.tree({ parent: S.scene, pos: [2.9, 0, -1.2] });
  const cal = P.calendarPage({ parent: S.scene, pos: [-0.95, 1.42, -0.82], title: 'today', big: 'TUE', scale: 1.15 });
  const bird = new Pigeon({ parent: S.scene, pos: [-0.12, 0, 0.1], scale: 1.2 });
  const mango = cast('mango'); add(S, mango);
  return { sky, cal, bird, mango, cup: P.coffeeCup({ parent: S.scene, scale: 1.1 }) };
}

function seesaw(S) {
  const R = { set: cyc(S, 'sky') };
  mesh(geo.cyl(0.04, 0.42, 0.55, 3), toon(0xef6f6c), { parent: S.scene, pos: [0, 0.27, 0], rot: [0, PI, 0] });
  const plank = R.plank = group({ parent: S.scene, pos: [0, 0.6, 0] });
  mesh(geo.rbox(3.9, 0.1, 0.7, 0.035), toon(0xf0b45a), { parent: plank });
  mesh(geo.sphere(0.08, 14, 10), toon(0x3a3a48), { parent: plank, pos: [0, 0, 0.36] });
  R.folk = [];
  const eyeW = toon(0xffffff, { flat: 1, rim: 0 }), eyeB = toon(0x1d1420, { flat: 1, rim: 0 });
  for (let i = 0; i < 16; i++) {
    const row = i % 2, g = group({ parent: plank, pos: [-1.82 + Math.floor(i / 2) * 0.17 + row * 0.08, 0.05, row ? 0.17 : -0.14] });
    const col = [0xef6f6c, 0x3d8ee8, 0x3fae6a, 0xffc83d, 0x9b5de5, 0xff8fb0][(i * 5) % 6], skin = [0xf2a27a, 0x8a5a44, 0xffd9a8, 0xb58be0, 0x7fc4f0][(i * 3) % 5];
    mesh(geo.capsule(0.075, 0.1), toon(col), { parent: g, pos: [0, 0.13, 0] });
    mesh(geo.sphere(0.095, 16, 12), toon(skin), { parent: g, pos: [0, 0.34, 0] });
    for (const s of [-1, 1]) { mesh(geo.sphere(0.027, 8, 8), eyeW, { parent: g, pos: [s * 0.036 + 0.012, 0.355, 0.082], cast: false }); mesh(geo.sphere(0.013, 8, 8), eyeB, { parent: g, pos: [s * 0.036 + 0.018, 0.355, 0.106], cast: false }); }
    R.folk.push(g);
  }
  R.bot = new Bot({ parent: plank, pos: [1.55, 0.05, 0], scale: 0.85 });
  return R;
}

const s27 = [
  { id: '2.7a', start: T27a, build: busScene,
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.45 - 0.2 * u, 1.45, 4.75 - 0.35 * u], [-0.05, 1.42, -0.2], 32);
      R.sky.update(t);
      R.cal.setTear(tw(t, 0.08, 0.75, 0, 1, ease.in));
      const b = R.bird; b.reset(t).idle(t); b.p.yaw = 0.5; b.p.peck = bump(t, 0.35, 0.35) + bump(t, 0.8, 0.35); b.p.headYaw += -0.6 * tw(t, G.ord, G.ord + 0.15, 0, 1); b.apply();
      const h = R.mango, yawn = tw(t, G.comp - 0.1, G.comp + 0.25, 0, 1) * (1 - tw(t, G.tue - 0.1, G.tue + 0.2, 0, 1));
      h.reset(t).idle(t); h.p.x = 0.9; h.p.z = 0.3; h.p.yaw = -0.2;
      h.mood([[0, 'sleepy'], [G.tue + 0.2, 'bored']], t);
      h.gesture('holdR'); h.p.handL = [lerp(0.36, 0.16, yawn), lerp(0.05, 0.42, yawn), lerp(0.05, 0.42, yawn)];
      if (yawn > 0.01) { h.p.open = Math.max(h.p.open, yawn); h.p.blink = yawn > 0.5 ? 1 : -1; h.p.headPitch -= 0.2 * yawn; h.p.squash += 0.04 * yawn; }
      h.apply();
      const c = h.handWorld('R'); R.cup.position.set(c.x, c.y + 0.05, c.z + 0.07);
      S.ov.label({ text: 'tuesday. nothing special.', x: 590, y: 140, size: 84, t, t0: G.ord - 0.1 });
    },
    sfx: [[0, 'birds', { dur: 2.6, gain: -7 }], [0.08, 'paper'], [0.8, 'tap', { gain: -8 }], [G.comp, 'balloon', { gain: -16, pitch: -5 }], [G.ord - 0.1, 'pop']],
    doc: { visual: 'A bus stop: a tear-off calendar sheds a page to show “TUE”, a pigeon pecks, Mango yawns enormously with a coffee. Label “tuesday. nothing special.”', acting: 'Sleepy → huge eyes-shut yawn → bored; the pigeon pecks and turns its head.', camera: 'Medium wide, slow push-in.',
      env: 'Sunny toy-town street with a shelter and a tree.', audio: 'Birdsong, paper rip, a soft deflating yawn, label pop.', transition: 'Cut on “a line” to the see-saw.' } },
  { id: '2.7b', start: T27b, build: seesaw,
    update(S, t, R) {
      const open = tw(t, 0, Q.for + 0.3, 0, 1, ease.out), near = tw(t, Q.tick + 0.15, Q.tick + 1.0, 0, 1, ease.inOut);
      S.stage.cam([0.45 * near, lerp(1.2, 1.75, open) - 0.15 * near, lerp(5.2, 5.8, open) - 0.5 * near], [0.3 * near, lerp(0.8, 1.35, open), 0], 30);
      const val = kf(t, [[0, 0.24], [Q.for, 0.27], [Q.more + 0.4, 0.36], [Q.dec + 0.5, 0.43], [Q.mach, 0.47], [Q.tick - 0.04, 0.494], [Q.tick + 0.04, 0.51], [S.dur, 0.51]]);
      const ang = (0.5 - val) * 0.55 - 0.055 * tw(t, Q.tick, Q.tick + 0.9, 0, 1, ease.out);
      R.plank.rotation.z = ang + 0.012 * wobble(t, 0.1, 5, 3) - 0.008 * wobble(t, Q.tick, 9, 6);
      R.folk.forEach((g, i) => { const hop = bump(t, 0.12 + 0.05 * i, 0.3); g.position.y = 0.05 + 0.2 * hop + 0.012 * Math.abs(Math.sin(t * 3 + i * 1.7)); g.rotation.z = -R.plank.rotation.z * 0.7; g.rotation.y = 0.5 * tw(t, Q.tick + 0.2, Q.tick + 0.5 + 0.04 * i, 0, 1) * Math.sin(i * 2.3) + 0.15 * Math.sin(t * 1.4 + i); });
      const b = R.bot; b.reset(t).idle(t, 0.5); b.p.x = 1.6; b.p.y = -0.07; b.p.ground = 0.05; b.p.ring = 0; b.p.yaw = -0.35; b.p.eyes = t > Q.tick + 0.3 ? 'happy' : 'pill';
      b.p.headRoll = 0.12 * Math.sin(t * 1.3); b.wave(t, Q.line, 'L', 0.9); b.apply();
      ui.dial(S, t, { x: 960, y: 405, r: 250, value: val, t0: Q.for - 0.1 });
      if (t > Q.tick) S.ov.label({ text: 'tick', x: 1390, y: 210, size: 60, t, t0: Q.tick, rot: 0.1 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.15, 'pat'], [0.45, 'pat', { pitch: 3 }], [Q.for - 0.1, 'pop'], [Q.more, 'creak', { gain: -10 }], [Q.dec + 0.5, 'creak', { gain: -12, pitch: 2 }], [Q.tick, 'tick'], [Q.tick + 0.6, 'cricket', { gain: -12 }]],
    doc: { visual: 'A see-saw: a crowd of tiny people on one end, one small bot on the other. A gauge creeps from “people” towards “machines”; the bot’s end sinks gently past level and the needle reads 51% with the tiniest “tick”.', acting: 'The crowd hops aboard and fidgets; the bot waves, then smiles.', camera: 'Close on the bot, then pull out to the whole see-saw.',
      env: 'Seamless sky-blue studio.', audio: 'Little pats, wooden creaks, one tiny tick, a cricket. Deliberately no fanfare.', transition: 'A newspaper spins in.' } },
  { id: '2.7c', start: T27c,
    build(S) {
      const R = { set: cyc(S, 'navy', {}) };
      R.paper = P.newspaper({ parent: S.scene, headline: 'LOCAL CAT STILL FAT', sub: 'also: nothing else happened', masthead: 'the daily blip',
        photo: (c, w, h) => {
          const x = w / 2, y = h * 0.62, E2 = (ex, ey, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, 7); c.fill(); };
          E2(x, h * 0.93, w * 0.42, h * 0.05, '#8fb4cc'); E2(x, y, w * 0.42, h * 0.33, '#f29a3d');
          c.fillStyle = '#f29a3d'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * w * 0.08, h * 0.18); c.lineTo(x + s * w * 0.19, h * 0.05); c.lineTo(x + s * w * 0.22, h * 0.28); c.fill(); }
          E2(x, h * 0.34, w * 0.2, h * 0.19, '#f29a3d'); E2(x, y + h * 0.1, w * 0.25, h * 0.19, '#ffe2bd');
          for (const s of [-1, 1]) { E2(x + s * w * 0.075, h * 0.32, w * 0.038, h * 0.012, '#1d1420'); E2(x + s * w * 0.14, h * 0.88, w * 0.07, h * 0.04, '#ffe2bd'); c.strokeStyle = '#1d1420'; c.lineWidth = 3; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + s * w * 0.1, h * 0.39); c.lineTo(x + s * w * 0.29, h * (0.39 + 0.035 * k)); c.stroke(); } }
          c.strokeStyle = '#1d1420'; c.lineWidth = 4; c.beginPath(); c.arc(x - w * 0.025, h * 0.38, w * 0.025, 0, PI); c.arc(x + w * 0.025, h * 0.38, w * 0.025, 0, PI); c.stroke();
        } });
      return R;
    },
    update(S, t, R) {
      const k = ease.out(clamp(t / 0.45)), u = tw(t, 0.45, S.dur, 0, 1), g = R.paper.root;
      S.stage.cam([0, 1.2, 2.2 - 0.14 * u], [0, 1.2, 0], 30);
      g.position.set(0, 1.2, lerp(-4, 0, k)); g.rotation.z = (1 - k) * PI * 4 - 0.055 + 0.04 * wobble(t, 0.45, 7, 7); g.scale.setScalar(lerp(0.25, 1, k));
    },
    sfx: [[0, 'whoosh'], [0.05, 'paper'], [0.45, 'thud'], [N.head + 0.15, 'meow', { gain: -8 }]],
    doc: { visual: 'A newspaper spins out of the dark and lands: “LOCAL CAT STILL FAT”, a very round cat, “also: nothing else happened”.', acting: 'The page lands with a little shiver.', camera: 'Flat on, slight push-in.',
      env: 'Deep navy studio.', audio: 'Spinning whoosh, a thud and a contented meow.', transition: 'Hard cut to a red box on a wall.' } },
  { id: '2.7d', start: T27d,
    build(S) {
      S.stage.look({ skyTop: 0x8a86b8, skyBottom: 0xb7b0d8, lightCol: 0xfff0d8, shadeCol: 0x8a7cc0, rimCol: 0xffd9c0, rim: 0.35 });
      S.stage.light([-0.45, 0.7, 0.6], [0, 1.2, 0], 2.5);
      mesh(geo.plane(12, 8), toon(0x7d78b0, { rim: 0 }), { parent: S.scene, pos: [0, 2, -0.2], cast: false });
      const box = group({ parent: S.scene, pos: [0, 1.25, 0] }), red = toon(0xe8453c, { spec: 0.3 });
      mesh(geo.box(1.3, 1.4, 0.05), toon(0x232848, { rim: 0 }), { parent: box, pos: [0, 0, -0.16] });
      for (const [x, y, w, h] of [[-0.68, 0, 0.12, 1.62], [0.68, 0, 0.12, 1.62], [0, 0.68, 1.48, 0.28], [0, -0.68, 1.48, 0.28]]) mesh(geo.rbox(w, h, 0.34, 0.04), red, { parent: box, pos: [x, y, 0] });
      decal(box, 1.25, 0.19, 640, 96, (c, w, h) => txt(c, 'in case of takeover', w / 2, h / 2, 60, '#fff'), [0, 0.68, 0.176]);
      decal(box, 1.25, 0.19, 640, 96, (c, w, h) => txt(c, 'break glass', w / 2, h / 2, 68, '#fff'), [0, -0.68, 0.176]);
      const bell = group({ parent: box, pos: [0, -0.04, 0.0] });
      mesh(geo.lathe([[0.34, -0.26], [0.31, -0.2], [0.26, -0.08], [0.24, 0.1], [0.18, 0.24], [0.08, 0.3], [0, 0.31]]), toon(0xffc83d, { spec: 0.7, side: THREE.DoubleSide }), { parent: bell });
      mesh(geo.sphere(0.07, 14, 10), toon(0xc98a2a), { parent: bell, pos: [0, -0.3, 0] });
      mesh(geo.torus(0.06, 0.022, 8, 20), toon(0xc98a2a), { parent: bell, pos: [0, 0.36, 0] });
      decal(bell, 0.44, 0.3, 256, 176, (c) => { c.strokeStyle = '#4a2a1a'; c.lineWidth = 9; c.lineCap = 'round'; for (const x of [76, 180]) { c.beginPath(); c.arc(x, 52, 24, 0.25, PI - 0.25); c.stroke(); } c.beginPath(); c.ellipse(128, 122, 13, 17, 0, 0, 7); c.stroke(); c.fillStyle = 'rgba(232,69,60,0.45)'; for (const x of [44, 212]) { c.beginPath(); c.arc(x, 104, 20, 0, 7); c.fill(); } }, [0, -0.01, 0.3]);
      decal(box, 1.24, 1.08, 512, 448, (c, w, h) => { c.fillStyle = 'rgba(200,230,255,0.08)'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.2)'; for (const [x, k] of [[30, 40], [95, 16], [400, 24]]) { c.beginPath(); c.moveTo(x, h * 0.75); c.lineTo(x + 110, 0); c.lineTo(x + 110 + k, 0); c.lineTo(x + k, h * 0.75); c.fill(); } }, [0, 0, 0.34]);
      const web = P.cobweb({ parent: box, pos: [-0.62, 0.54, 0.36], size: 0.46 }), web2 = P.cobweb({ parent: S.scene, pos: [0.74, 0.44, 0.0], size: 0.5, spider: false });
      web2.root.rotation.z = 0;
      const zz = F.zzz({ parent: S.scene, pos: [0.2, 1.22, 0.55], size: 0.18 });
      return { bell, web, zz };
    },
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.75 - 0.45 * u, 1.4, 4.1 - 0.6 * u], [0.05, 1.22, 0], 30);
      const br = Math.sin(t * 3.4);
      R.bell.scale.set(1 + 0.035 * br, 1 - 0.035 * br, 1); R.bell.rotation.z = 0.07 + 0.02 * Math.sin(t * 1.7);
      R.web.update(t); R.zz.update(t + 0.6);
    },
    sfx: [[0, 'click'], [0.1, 'snore', { gain: -6 }], [1.35, 'snore', { gain: -9 }]],
    doc: { visual: 'A red wall box, “in case of takeover — break glass”, untouched and cobwebbed; inside, the alarm bell is fast asleep, snoring Zs.', acting: 'The bell breathes, eyes shut, mouth a little o; the spider dangles.', camera: 'Slow push-in from a slight angle.',
      env: 'A dim lilac corridor wall.', audio: 'Gentle snoring.', transition: 'Cut to a sunny street.' } },
  { id: '2.7e', start: T27e, end: END_T,
    build(S) {
      const R = { set: city.street(S, { time: 'day', traffic: 2, parked: false }), mango: cast('mango'), folk: [extra(5, { lod: 1 }), extra(8, { lod: 1 }), extra(14, { lod: 1 })] };
      add(S, R.mango, ...R.folk);
      R.bb = city.billboard({ w: 2.7, h: 1.6, legs: 1.55, parent: S.scene, pos: [-0.6, 0, -1.25] });
      R.cups = [0, 1, 2, 3].map(() => P.coffeeCup({ parent: S.scene, scale: 1.05 }));
      R.sun = glow(0xfff2b0, 16, 0, { parent: S.scene, pos: [6, 17, -30] });
      return R;
    },
    update(S, t, R) {
      const up = tw(t, Y.better - 0.45, Y.better + 0.55, 0, 1, ease.inOut), u = tw(t, 0, S.dur, 0, 1);
      S.stage.cam([0.3 + 0.35 * u, 1.55 + 0.2 * up, 5.9 - 0.3 * u], [0.1 + 0.35 * u, lerp(1.55, 12.8, up), lerp(-1.2, -7, up)], 36);
      R.set.update(t);
      R.bb.screen.show({ wink: bump(t, Y.life - 0.05, 0.65) });
      const put = (h, cup) => { h.apply(); const p = h.handWorld('R'); cup.position.set(p.x, p.y + 0.05, p.z + 0.07); };
      const m = R.mango; m.reset(t).idle(t); m.walkBetween(t, -0.5, S.dur, [-2.3, 0.45], [2.9, 0.45], { cycles: 7 }); m.p.yaw = 0.95; m.gesture('holdR');
      m.mood([[0, 'happy'], [Y.bec, 'pleased'], [Y.life + 0.4, 'grin']], t); m.p.bounce += 0.02 * Math.abs(Math.sin(t * 8)); put(m, R.cups[0]);
      R.folk.forEach((h, i) => {
        const from = [4.6, -4.2, 4.0][i], to = [2.1, -2.3, 1.7][i], z = [0.75, -0.3, -0.55][i];
        h.reset(t).idle(t); h.walkBetween(t, -0.5, S.dur, [from, z], [to, z], { cycles: 5 }); h.p.yaw = to > from ? 1.0 : -1.0; h.gesture('holdR'); h.express(['happy', 'grin', 'pleased'][i]); put(h, R.cups[i + 1]);
      });
      R.sun.material.opacity = 0.75 * up;
      if (up > 0.01) S.ov.add((c) => {
        c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(1380, 260, 20, 1380, 260, 1500); g.addColorStop(0, `rgba(255,244,190,${0.75 * up})`); g.addColorStop(1, `rgba(150,220,255,${0.22 * up})`); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); c.restore();
        for (let i = 0; i < 18; i++) { const k = 0.5 + 0.5 * Math.sin(t * (4 + 2 * hash(i)) + i * 2), s = (26 + 46 * hash(i + 4)) * (0.35 + 0.65 * k) * up; ui.drawIcon(c, 'sparkle', 130 + 1660 * hash(i + 11), 110 + 760 * hash(i + 23), s, '#ffffff'); }
      });
    },
    sfx: [[0, 'birds', { dur: END_T - T27e, gain: -7 }], [0.2, 'footstep', { n: 5, gain: -8 }], [Y.life - 0.05, 'ding', { pan: -0.3 }], [Y.better - 0.4, 'harp', { gain: -6 }], [Y.better + 0.4, 'sparkle']],
    doc: { visual: 'A sunny street of happy people with coffees. Mango strolls past a huge smiley billboard, which winks behind his back; the camera tilts up into an impossibly bright, sparkling sky.', acting: 'Contented strolls, a big grin from Mango; the billboard wink goes unnoticed.', camera: 'Gentle tracking, then a smooth tilt up to the sky.',
      env: 'Toy-town street, blue sky, sun glare.', audio: 'Birdsong, footsteps, a ding on the wink, a harp glissando and sparkles.', transition: 'Holds on the sky into the chapter sting.' } },
];

export const shots = [...s25, ...s26, ...s27];
export const END = END_T;
