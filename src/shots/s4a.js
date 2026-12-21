// SECTION 4 (first half) · beats 4.1 – 4.5 · runaway improvement, humans out of their depth, literal-minded machines
import { THREE, mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow } from '../engine/core.js';
import { FONT, drawAIFace } from '../engine/overlay.js';
import { at, bs, section } from '../engine/timeline.js';
import { cast, extra } from '../engine/cast.js';
import { Bot, Drone } from '../engine/bot.js';
import { Dog, Antelope } from '../engine/animals.js';
import * as ui from '../engine/ui.js';
import * as city from '../engine/city.js';
import * as N from '../engine/nature.js';
import * as P from '../engine/props.js';
import * as F from '../engine/fx.js';
import * as rooms from '../engine/rooms.js';
import { cyc, voidStage, server } from '../engine/stages.js';
import { kitchen } from './test20.js';

const PI = Math.PI, MINT = '#63f5e1';
const START = section(4).sting.end, END_T = bs('4.6') - 0.3;

const T1a = START, T1b = at('4.1', 'Because') - 0.14, T1c = at('4.1', 'And') - 0.14, T1d = at('4.1', 'Which') - 0.1, T1e = at('4.1', 'Which', 2) - 0.12;
const T2a = at('4.2', 'Humans') - 0.1, T2b = at('4.2', 'brain') - 0.1, T2c = at('4.2', 'antelopes') + 0.3, T2d = at('4.2', 'For') + 0.55, T2e = at('4.2', "We're") - 0.12, T2f = at('4.2', "We're", 2) - 0.15, T2g = at('4.2', 'thrilled') - 0.14;
const T3a = bs('4.3') - 0.2, T3b = at('4.3', 'So') - 0.15, T3c = at('4.3', 'Every') - 0.12, T3d = at('4.3', 'AI') - 0.15, T3e = at('4.3', 'committee', 2) - 0.12, T3f = at('4.3', 'A', 2) - 0.3, T3g = at('4.3', 'With') - 0.12;
const T4a = bs('4.4') - 0.2, T4b = at('4.4', 'And') - 0.15, T4c = at('4.4', 'explanation') - 0.3, T4d = at('4.4', 'Page') - 0.15;
const T5a = bs('4.5') - 0.2, T5b = at('4.5', "isn't") - 0.45, T5c = at('4.5', 'It', 2) - 0.15, T5d = at('4.5', 'Tell') - 0.15, T5e = at('4.5', 'and', 2) - 0.4, T5f = at('4.5', 'make') - 0.25, T5g = at('4.5', 'machine') - 0.38;

// ───────── helpers ─────────
const mix = (a, b, k) => (Math.round(lerp(a >> 16, b >> 16, k)) << 16) | (Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, k)) << 8) | Math.round(lerp(a & 255, b & 255, k));
const addH = (S, R, key, h) => { R[key] = h; S.scene.add(h.root); return h; };
const rr = (c, x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const txt = (c, s, x, y, size, col = '#fff', align = 'center') => { c.fillStyle = col; c.font = `900 ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const panel = (parent, w, h, pos, draw, cw = 1024, o = {}) => {
  const tex = canvasTex(cw, Math.round(cw * h / w), draw, { dynamic: true });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: tex.tex, flat: 1, rim: 0, transparent: !!o.alpha }), { parent, pos, rot: o.rot, cast: false });
  return { m, tex };
};

// ═════════ 4.1 ═════════
function plotTwist(S) {
  const R = {};
  S.stage.look({ skyTop: 0x4f8fe8, skyBottom: 0xbfe3ff, lightCol: 0xfff3dc, shadeCol: 0xa9a0e0, rimCol: 0xffd9a0, rim: 0.4, fogCol: 0xbfe3ff, fogNear: 30, fogFar: 80 });
  S.stage.light([-0.4, 0.8, 0.5], [0, 0, -0.5], 6);
  const G = canvasTex(1024, 1024, (c, w) => {
    const X = (x) => (x + 20) / 40 * w, Z = (z) => (z + 20) / 40 * w;
    c.fillStyle = '#8fd46a'; c.fillRect(0, 0, w, w);
    const g = c.createLinearGradient(X(-0.2), 0, X(1.6), 0); g.addColorStop(0, 'rgba(92,70,160,0)'); g.addColorStop(1, 'rgba(92,70,160,1)'); c.fillStyle = g; c.fillRect(X(-0.2), 0, w, w);
    const path = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw / 40 * w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(X(-18), Z(0.6)); c.lineTo(X(-0.4), Z(0.6)); c.quadraticCurveTo(X(1.2), Z(0.6), X(1.8), Z(-0.9)); c.quadraticCurveTo(X(2.6), Z(-3), X(5), Z(-9)); c.lineTo(X(6), Z(-20)); c.stroke(); };
    const pg = c.createLinearGradient(X(-0.5), 0, X(2), 0); pg.addColorStop(0, '#ffe2a8'); pg.addColorStop(1, '#b9a2ee');
    path(1.45, 'rgba(40,20,70,0.18)'); path(1.2, pg);
  });
  mesh(geo.plane(40, 40), toon(0xffffff, { map: G.tex, rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
  for (const [x, z, s] of [[-6.5, -5, 0.9], [-3.6, -4, 0.7], [-1.6, -7, 1], [-9, -9, 1.1]]) N.tree({ kind: 'round', s, parent: S.scene, pos: [x, 0, z], seed: x });
  for (const [x, z, s] of [[5.2, -3.5, 0.8], [2.2, -7.5, 1], [8, -8, 1.1], [7, -1.5, 0.7]]) N.tree({ kind: 'pine', s, parent: S.scene, pos: [x, 0, z], color: 0x6f4bc0, color2: 0x5a3aa8, seed: x });
  N.flowers({ n: 24, area: [5, 2], colors: [0xffd166, 0xff7b9c, 0xffffff], parent: S.scene, pos: [-3.8, 0, 2.2] });
  const sg = group({ parent: S.scene, pos: [0.25, 0, -0.75] });
  mesh(geo.cyl(0.06, 0.07, 1.7, 10), toon(0x8a5a3a), { parent: sg, pos: [0, 0.85, 0] });
  mesh(geo.rbox(1.62, 0.52, 0.09, 0.05), toon(0xb9824f), { parent: sg, pos: [0, 1.72, 0.02] });
  panel(sg, 1.5, 0.42, [0, 1.72, 0.072], (c, w, h) => { rr(c, 0, 0, w, h, 30, '#fff3d6'); txt(c, 'plot twist ↱', w / 2, h / 2 + 6, h * 0.52, '#3a2a5a'); }, 768);
  addH(S, R, 'hero', cast('mango'));
  return R;
}
const A1 = { turn: at('4.1', 'turns') - T1a, story: at('4.1', 'story') - T1a };

// chart + treadmill
function treadmillSet(S) {
  const R = { set: cyc(S, { color: 0x5b4aa8 }) };
  const g = group({ parent: S.scene, pos: [1.15, 0, 0], rot: [0, -0.35, 0] });
  mesh(geo.rbox(1.35, 0.2, 0.66, 0.07), toon(0x2a2d45), { parent: g, pos: [0, 0.14, 0] });
  R.slats = Array.from({ length: 8 }, () => mesh(geo.box(0.07, 0.012, 0.52), toon(0x6c729a), { parent: g, pos: [0, 0.245, 0], cast: false }));
  for (const s of [-1, 1]) mesh(geo.cyl(0.03, 0.03, 0.8, 10), toon(0xc9ced8), { parent: g, pos: [0.62, 0.55, s * 0.31] });
  mesh(geo.cyl(0.03, 0.03, 0.66, 10), toon(0xc9ced8), { parent: g, pos: [0.62, 0.95, 0], rot: [PI / 2, 0, 0] });
  mesh(geo.rbox(0.08, 0.2, 0.3, 0.03), toon(0x63f5e1, { flat: 0.7 }), { parent: g, pos: [0.64, 1.03, 0] });
  R.bots = [['white', 0.85], ['sky', 1.0], ['lilac', 1.2]].map(([tint, s]) => { const b = new Bot({ parent: S.scene, shellTint: tint, res: 256 }); b.sz = s; return b; });
  R.puff = [0, 1].map((i) => F.puff({ parent: S.scene, pos: [1.1, 0.6, -0.9], n: 8, r: 0.36, color: i ? 0xd9c8ff : 0xbfe9ff }));
  return R;
}
const B1 = { v11: at('4.1', 'keeps') - T1b, v2: at('4.1', 'improving') - T1b };

// drafting table, button, crate
const C1 = { design: at('4.1', 'designing') - T1c, press: at('4.1', 'better') - T1c, pop: at('4.1', 'AI', 2) - T1c };
if (C1.pop < C1.press + 0.2) C1.pop = C1.press + 0.4;
function blueprint(c, w, h, k) {
  c.fillStyle = '#2458c8'; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 2; for (let x = 0; x < w; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round';
  const seg = (i, fn) => { const u = clamp(k * 6 - i); if (u <= 0) return; c.save(); c.setLineDash([u * 1800, 2000]); c.beginPath(); fn(); c.stroke(); c.restore(); };
  const cx = w * 0.45;
  seg(0, () => c.ellipse(cx, h * 0.45, w * 0.2, h * 0.36, 0, -PI / 2, PI * 1.5));
  seg(1, () => c.roundRect(cx - w * 0.13, h * 0.27, w * 0.26, h * 0.3, 30));
  seg(2, () => { c.moveTo(cx - w * 0.05, h * 0.36); c.lineTo(cx - w * 0.05, h * 0.42); c.moveTo(cx + w * 0.05, h * 0.36); c.lineTo(cx + w * 0.05, h * 0.42); });
  seg(3, () => c.arc(cx, h * 0.43, w * 0.06, 0.2 * PI, 0.8 * PI));
  seg(4, () => { c.moveTo(cx, h * 0.09); c.lineTo(cx, h * 0.02); c.moveTo(cx - w * 0.26, h * 0.55); c.arc(cx - w * 0.29, h * 0.55, w * 0.035, 0, 7); c.moveTo(cx + w * 0.32, h * 0.55); c.arc(cx + w * 0.29, h * 0.55, w * 0.035, 0, 7); });
  seg(5, () => { c.moveTo(w * 0.8, h * 0.1); c.lineTo(w * 0.8, h * 0.82); c.moveTo(w * 0.77, h * 0.1); c.lineTo(w * 0.83, h * 0.1); c.moveTo(w * 0.77, h * 0.82); c.lineTo(w * 0.83, h * 0.82); });
  if (k > 0.85) txt(c, 'v2', w * 0.89, h * 0.46, h * 0.17);
}
function draftSet(S) {
  const R = { set: cyc(S, { color: 0x4a3f9a }) };
  const g = group({ parent: S.scene, pos: [-0.6, 0, 0.1] });
  const board = group({ parent: g, pos: [0, 0.68, 0], rot: [-0.72, 0, 0] });
  mesh(geo.rbox(1.22, 0.84, 0.06, 0.02), toon(0xd9a05a), { parent: board });
  R.bp = panel(board, 1.08, 0.72, [0, 0, 0.033], (c, w, h) => blueprint(c, w, h, 0), 768);
  for (const s of [-1, 1]) mesh(geo.cyl(0.035, 0.045, 0.66, 8), toon(0x8a5a3a), { parent: g, pos: [s * 0.46, 0.32, -0.05] });
  R.bot = new Bot({ parent: S.scene });
  R.pencil = mesh(geo.cyl(0.018, 0.018, 0.26, 8), toon(0xffc83d), { parent: S.scene });
  mesh(geo.cyl(0.19, 0.23, 0.5, 18), toon(0x2a2d45), { parent: S.scene, pos: [0.42, 0.25, 0.35] });
  R.btn = P.pushButton({ parent: S.scene, pos: [0.42, 0.5, 0.35], r: 0.17, label: 'build', color: 0xff5a4d });
  R.crate = P.crate({ parent: S.scene, size: 0.72, pos: [1.38, 0, -0.1], rot: [0, -0.2, 0] });
  R.lid = mesh(geo.rbox(0.76, 0.08, 0.76, 0.02), toon(0xc98f52), { parent: S.scene, pos: [1.38, 0.76, -0.1] });
  R.v2 = new Bot({ parent: S.scene, shellTint: 'sky' });
  R.puff = F.puff({ parent: S.scene, pos: [1.38, 0.9, 0.25], n: 14, r: 0.7 });
  return R;
}

// the tower of bigger and bigger bots
const SC = [1.2, 1.45, 1.75, 2.1, 2.5, 3.0, 3.6, 4.3, 5.1, 6.0, 7.0];
const TY = SC.reduce((a, s, i) => { if (i) a.push(a[i - 1] + 0.74 * SC[i - 1] - 0.17 * s); else a.push(0); return a; }, []);
const TINTS = ['sky', 'lilac', 'white', 'sky', 'lilac', 'white', 'sky', 'lilac', 'white', 'sky', 'lilac'];
const POPS = [-9, at('4.1', 'designs') - T1d - 0.2, at('4.1', 'even') - T1d - 0.02, at('4.1', 'better', 2) - T1d - 0.04, at('4.1', 'AI', 3) - T1d, at('4.1', 'AI', 3) - T1d + 0.26];
const tower = (S, n) => Array.from({ length: n }, (_, i) => new Bot({ parent: S.scene, shellTint: TINTS[i], res: 256, seed: i + 2 }));
function placeTower(bots, t, popAt, x, z) {
  bots.forEach((b, i) => {
    const k = popAt[i] < -5 ? 1 : pop(t, popAt[i], 0.24);
    b.root.visible = t >= popAt[i];
    b.reset(t).idle(t, 0.4); b.p.x = x + 0.05 * SC[i] * Math.sin(t * 2.2 + i); b.p.y = TY[i]; b.p.z = z; b.p.scale = SC[i] * Math.max(0.01, k); b.p.hover = 0; b.p.ring = i ? 0 : 1;
    b.p.yaw = (i % 2 ? -0.16 : 0.16); b.p.eyes = bump(t, popAt[i] + 0.15, 0.5) > 0.2 ? 'happy' : 'pill';
    if (i < bots.length - 1 && t >= popAt[i + 1] - 0.25 && t < popAt[i + 1] + 0.2) { b.p.handL = [0.2, 0.55, 0.22]; b.p.handR = [-0.2, 0.55, 0.22]; }
    b.apply();
  });
}

// ═════════ 4.2 ═════════
function headSet(S) {
  const R = { set: cyc(S, { color: 0x3d3280 }) };
  const HY = 1.75, WY = 0.4, WR = 1.02;
  const g = R.head = group({ parent: S.scene, pos: [0, HY, 0] });
  const orange = toon(0xff8a3d, { rim: 0.8 }), skinD = toon(0xe8712a);
  const sh = new THREE.Shape(); sh.absellipse(0, 0, 1.62, 1.55, 0, PI * 2, false, 0);
  const hole = new THREE.Path(); hole.absarc(0, WY, WR, 0, PI * 2, true); sh.holes.push(hole);
  const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 3, curveSegments: 48 });
  mesh(eg, orange, { parent: g, pos: [0, 0, -0.3] });
  mesh(geo.circle(WR + 0.05, 48), toon(0x6a5a78, { rim: 0, flat: 0.5 }), { parent: g, pos: [0, WY, -0.22], cast: false });
  for (let i = 0; i < 9; i++) mesh(geo.sphere(0.13 + 0.07 * hash(i), 10, 8), toon(0x55476a, { flat: 0.4, rim: 0 }), { parent: g, pos: [Math.cos(i * 0.9 + 0.2) * 0.72, WY + 0.15 + Math.sin(i * 0.9 + 0.2) * 0.6, -0.22], scale: [1.3, 0.8, 0.2], cast: false });
  mesh(geo.torus(WR, 0.075, 10, 64), toon(0xffc9a0), { parent: g, pos: [0, WY, 0.5] });
  mesh(geo.rbox(1.62, 0.1, 0.8, 0.03), toon(0x8a5a3a), { parent: g, pos: [0, -0.3, 0.1] });
  for (const s of [-1, 1]) { mesh(geo.sphere(0.34, 24, 16), orange, { parent: g, pos: [s * 1.64, 0.1, 0], scale: [0.7, 1, 0.5] }); mesh(geo.sphere(0.2, 16, 12), skinD, { parent: g, pos: [s * 1.68, 0.1, 0.14], scale: [0.6, 1, 0.3] }); }
  for (const [x, rz] of [[-0.12, 0.5], [0.08, -0.1], [0.28, -0.6]]) mesh(geo.cone(0.14, 0.46), toon(0xe8712a), { parent: g, pos: [x, 1.66, 0.1], rot: [0, 0, rz] });
  R.eyes = [-1, 1].map((s) => {
    const e = group({ parent: g, pos: [s * 0.46, -0.9, 0.5] });
    mesh(geo.sphere(0.24, 24, 16), toon(0xffffff, { rim: 0.3 }), { parent: e, scale: [1, 1.1, 0.55] });
    const p = group({ parent: e, pos: [0, 0, 0.13] });
    mesh(geo.sphere(0.11, 18, 12), toon(0x2a1a22, { flat: 0.7, rim: 0 }), { parent: p, scale: [1, 1.1, 0.5] });
    mesh(geo.sphere(0.035, 8, 6), toon(0xffffff, { flat: 1 }), { parent: p, pos: [-0.035, 0.045, 0.06], cast: false });
    return { e, p };
  });
  mesh(geo.torus(0.22, 0.035, 8, 24, PI), toon(0x8a3a2a), { parent: g, pos: [0, -1.19, 0.56], rot: [0, 0, PI] });
  mesh(geo.sphere(1, 24, 16), toon(0x18b7a6), { parent: g, pos: [0, -2.05, -0.1], scale: [1.5, 0.75, 0.6] });
  // console with levers
  mesh(geo.rbox(0.62, 0.36, 0.34, 0.06), toon(0x9a7a5a), { parent: g, pos: [0.42, -0.08, 0.14] });
  R.levers = [0, 1, 2].map((i) => { const l = group({ parent: g, pos: [0.24 + i * 0.18, 0.09, 0.2] }); mesh(geo.cyl(0.022, 0.022, 0.34, 8), toon(0x5a4030), { parent: l, pos: [0, 0.17, 0] }); mesh(geo.sphere(0.058, 12, 8), toon([0xff5a4d, 0xffd166, 0x63f5e1][i]), { parent: l, pos: [0, 0.36, 0] }); return l; });
  addH(S, R, 'cave', cast('caveman'));
  return R;
}
const A2 = { running: at('4.2', 'running') - T2a, same: at('4.2', 'same') - T2a };

function runPose(h, t, x, z) {
  h.p.x = x; h.p.z = z; h.p.yaw = 1.05; h.walk(t * 2.5, 1); h.p.lean = 0.26; h.p.bounce += 0.09 * Math.abs(Math.sin(t * 2.5 * PI * 2));
  h.p.handR = [-0.22, 0.34 + 0.05 * Math.sin(t * 16), 0.52]; h.p.handL = [0.22, 0.34 - 0.05 * Math.sin(t * 16), 0.52]; h.p.gripL = h.p.gripR = 'open';
}
const runCam = (S, cx, t) => S.stage.cam([cx + 0.1, 1.15, 6.4 - 0.15 * t], [cx + 0.1, 0.95, 0], 30);

// podium (own, so the winner's step can turn into a skyscraper)
function podiumSet(S) {
  const R = { set: cyc(S, { color: 0x4a3a92 }) };
  const block = (x, h, col, label) => {
    const g = group({ parent: S.scene, pos: [x, 0, 0] });
    const body = mesh(geo.box(1, 1, 1), toon(col), { parent: g, pos: [0, h / 2, 0], scale: [0.94, h, 0.8] });
    const num = panel(g, 0.3, 0.24, [0, h / 2, 0.405], (c, w, hh) => { c.clearRect(0, 0, w, hh); txt(c, label, w / 2, hh / 2, hh * 0.9); }, 128, { alpha: true }).m;
    return { g, body, num, set(hh, w = 0.94, d = 0.8) { body.scale.set(w, hh, d); body.position.y = hh / 2; num.position.set(0, Math.min(hh / 2, 0.5), d / 2 + 0.006); } };
  };
  R.first = block(0, 0.66, 0xffc83d, '1'); R.second = block(-0.97, 0.44, 0xbcc6d8, '2'); R.third = block(0.97, 0.28, 0xd9925a, '3');
  R.big = new Bot({ parent: S.scene, shellTint: 'lilac' }); R.big.attach(P.trophy({}), 'handR', { pos: [0, 0, 0.02], scale: 0.95 });
  R.small = new Bot({ parent: S.scene, shellTint: 'sky', seed: 5 });
  const m = addH(S, R, 'hero', cast('mango'));
  const ros = group({});
  P.rosette({ parent: ros, text: '', color: 0x3d8bff });
  panel(ros, 0.34, 0.085, [0, 0, 0.045], (c, w, h) => { rr(c, 0, 0, w, h, h / 2, '#fff'); txt(c, 'participant', w / 2, h / 2 + 3, h * 0.74, '#2a2d45'); }, 384);
  m.attach(ros, 'body', { pos: [0.03, 0.17, 0.37], scale: 1.5 });
  return R;
}
function podiumPose(R, t, grow) {
  const h1 = lerp(0.66, 40, grow), h3 = lerp(0.28, 0.09, clamp(grow * 3));
  R.first.set(h1, lerp(0.94, 1.8, clamp(grow * 2)), lerp(0.8, 1.3, clamp(grow * 2))); R.third.set(h3, lerp(0.94, 0.62, clamp(grow * 3)), lerp(0.8, 0.5, clamp(grow * 3))); R.third.num.visible = grow < 0.05;
  const b = R.big; b.reset(t).idle(t); b.p.y = h1 - 0.12; b.p.scale = 1.45; b.p.eyes = 'happy'; b.p.handR = [-0.36, 0.5, 0.14]; b.apply();
  const out = clamp(grow * 3); R.third.g.position.x = lerp(0.97, 2.0, out); R.second.g.position.x = -lerp(0.97, 2.0, out);
  const s = R.small; s.reset(t).idle(t); s.p.x = R.second.g.position.x; s.p.y = 0.34; s.p.scale = 1.0; s.p.yaw = 0.15; s.apply();
  const h = R.hero; h.reset(t).idle(t); h.p.x = R.third.g.position.x; h.p.y = h3; h.p.yaw = -0.12;
}
const D2 = { first: at('4.2', 'first') - T2d, not: at('4.2', 'not') - T2d, smart: at('4.2', 'smartest') - T2d, planet: at('4.2', 'planet') - T2d };
const E2 = { close: at('4.2', 'close') - T2e };

// the car with two windows
function carSet(S) {
  const R = {};
  S.stage.look({ skyTop: 0x4a48b0, skyBottom: 0xf2b6d6, lightCol: 0xfff0e2, shadeCol: 0x9a8ad8, rimCol: 0xffc0e8, rim: 0.6, fogCol: 0xd9a6d4, fogNear: 18, fogFar: 45 });
  S.stage.light([-0.25, 0.7, 0.66], [0, 1, 0], 4);
  mesh(geo.plane(120, 60), toon(0x6fae7a, { rim: 0 }), { parent: S.scene, pos: [0, -0.02, -20], rot: [-PI / 2, 0, 0], cast: false });
  mesh(geo.plane(60, 4.2), toon(0x55506e, { rim: 0 }), { parent: S.scene, pos: [0, 0, 0.2], rot: [-PI / 2, 0, 0], cast: false });
  R.dash = Array.from({ length: 12 }, () => mesh(geo.box(1.1, 0.01, 0.1), toon(0xfff3c0, { flat: 0.6 }), { parent: S.scene, cast: false }));
  R.trees = Array.from({ length: 10 }, (_, i) => N.tree({ kind: ['round', 'pine', 'blossom'][i % 3], s: 0.55 + 0.25 * hash(i), parent: S.scene, seed: i }));
  for (const [x, z, r] of [[-12, -24, 8], [3, -28, 10], [17, -23, 7]]) mesh(geo.sphere(r, 32, 16), toon(0x6a6ac0, { rim: 0.3 }), { parent: S.scene, pos: [x, -r * 0.45, z], cast: false });
  const car = R.car = group({ parent: S.scene });
  const red = toon(0xff6f5e, { spec: 0.3 }), cream = toon(0xfbf7ef), dark = toon(0x3a3458);
  mesh(geo.rbox(3.9, 0.78, 1.34, 0.3), red, { parent: car, pos: [0, 0.76, 0] });
  mesh(geo.rbox(3.94, 0.12, 1.38, 0.05), cream, { parent: car, pos: [0, 0.68, 0] });
  mesh(geo.rbox(3.3, 0.24, 1.34, 0.11), red, { parent: car, pos: [-0.05, 2.38, 0] });
  for (const [x, w] of [[-1.56, 0.2], [0, 0.16], [1.56, 0.18]]) mesh(geo.rbox(w, 1.28, 0.14, 0.05), red, { parent: car, pos: [x, 1.72, 0.57] });
  mesh(geo.box(3.1, 1.25, 0.06), dark, { parent: car, pos: [0, 1.7, -0.6] });
  for (const x of [-0.78, 0.78]) mesh(geo.rbox(1.42, 0.09, 0.2, 0.03), cream, { parent: car, pos: [x, 1.17, 0.66] });
  mesh(geo.sphere(0.13, 14, 10), toon(0xfff3c0, { flat: 0.8 }), { parent: car, pos: [1.94, 0.82, 0.4] });
  R.wheels = [-1.28, 1.28].map((x) => { const w = group({ parent: car, pos: [x, 0.4, 0.68] }); mesh(geo.cyl(0.4, 0.4, 0.18, 24), toon(0x2a2d45), { parent: w, rot: [PI / 2, 0, 0] }); mesh(geo.cyl(0.2, 0.2, 0.2, 18), cream, { parent: w, rot: [PI / 2, 0, 0] }); mesh(geo.box(0.34, 0.07, 0.22), toon(0xaab4c4), { parent: w }); return w; });
  R.dog = new Dog({ parent: car, goggles: true, scale: 1.45 });
  const h = R.hero = cast('mango', { acc: ['goggles'] }); car.add(h.root);
  R.tongue = group({}); mesh(geo.sphere(1, 16, 12), toon(0xff6f8e), { parent: R.tongue, pos: [0, -0.09, 0.02], scale: [0.075, 0.12, 0.028] }); h.attach(R.tongue, 'head', { pos: [0.03, -0.17, 0.36] });
  const sg = R.sign = group({ parent: S.scene, pos: [30, 0, -1.9] });
  for (const s of [-1, 1]) mesh(geo.cyl(0.06, 0.06, 2.9, 8), toon(0xc9ced8), { parent: sg, pos: [s * 1.2, 1.45, -0.06] });
  mesh(geo.rbox(3.5, 0.72, 0.08, 0.05), toon(0x1f7a5a), { parent: sg, pos: [0, 3.02, 0] });
  panel(sg, 3.36, 0.6, [0, 3.02, 0.046], (c, w, hh) => { rr(c, 0, 0, w, hh, 30, '#2a9a70'); txt(c, 'destination: ???', w / 2, hh / 2 + 6, hh * 0.62); }, 1024);
  return R;
}
function drive(R, t, T) {
  const v = 7, u = T - T2f;
  R.dash.forEach((m, i) => m.position.set((((i * 3.2 - u * v) % 38.4) + 38.4) % 38.4 - 19.2, 0.012, 1.55));
  R.trees.forEach((tr, i) => tr.position.set((((i * 4.3 - u * v * 0.55) % 43) + 43) % 43 - 21.5, 0, -6.5 - 4 * hash(i + 7)));
  R.wheels.forEach((w) => { w.rotation.z = -u * v / 0.4; });
  R.car.position.y = 0.025 * Math.sin(u * 17) + 0.012 * Math.sin(u * 29);
  const d = R.dog; d.reset(t).idle(t); d.p.x = 0.8; d.p.y = 0.62; d.p.z = 0.36; d.p.yaw = 0.42; d.p.goggles = 1; d.express('excited');
  d.p.tongue = 1; d.p.mouth = 0.75 + 0.15 * Math.sin(u * 14); d.p.earL = 0.5 + 0.5 * Math.sin(u * 19); d.p.earR = 0.5 + 0.5 * Math.sin(u * 19 + 1.7); d.p.headPitch = -0.12 + 0.05 * Math.sin(u * 9); d.p.headTilt = 0.08 * Math.sin(u * 4.4); d.p.tail = 2; d.apply();
  const h = R.hero; h.reset(t).idle(t); h.p.x = -0.76; h.p.y = 0.74; h.p.z = 0.5; h.p.yaw = 0.42; h.showLegs(false);
  h.express('wow'); h.p.open = 0.75; h.p.lidU = 0.25; h.p.headPitch = -0.14 + 0.05 * Math.sin(u * 9 + 1); h.p.headRoll = 0.09 * Math.sin(u * 4.4 + 0.8); h.p.tuft = Math.sin(u * 22);
  h.p.handWorldL = [-0.4, 1.23 + R.car.position.y, 0.86]; h.p.handWorldR = [-1.2, 1.23 + R.car.position.y, 0.84];
  R.tongue.rotation.set(-0.15 + 0.2 * Math.sin(u * 21), 0, 0.35 + 0.3 * Math.sin(u * 16));
  h.apply();
}
const G2 = { inc: at('4.2', 'included') - T2g, where: at('4.2', 'where') - T2g };

// ═════════ 4.3 / 4.4 ═════════
function giantSet(S, who) {
  const R = { set: cyc(S, { color: 0x5a48a6, grid: true, shadowSize: 5.5 }) };
  R.bot = new Bot({ parent: S.scene, res: 512 });
  R.bx = who === 'boss' ? 0.45 : 0.75;
  addH(S, R, 'hero', who === 'boss' ? cast('boss', { hat: 'hardhat', ears: 'none' }) : cast('mango', { hat: 'hardhat', ears: 'none' }));
  return R;
}
function giantPose(R, t) { const b = R.bot; b.reset(t).idle(t, 0.6); b.p.x = R.bx; b.p.z = -0.35; b.p.scale = 3.0; b.p.yaw = -0.3; b.p.hover = 0.015; return b; }
const A3 = { relax: at('4.3', 'Relax') - T3a, well: at('4.3', "We'll") - T3a, sup: at('4.3', 'supervise') - T3a };

const EXPERTS = Array.from({ length: 12 }, (_, i) => i);
function committee(S, lunch) {
  const R = { set: rooms.meetingRoom(S, { seats: 12 }) };
  R.ex = EXPERTS.map((i) => { const h = extra(i * 7 + 3, { lod: 1 }); S.scene.add(h.root); return h; });
  R.set.anchors.seats.forEach((s, i) => {
    P.nameplate({ parent: S.scene, pos: [s.place[0], 0.66, s.place[2]], rot: [0, s.side === 'near' ? PI : s.yaw, 0], text: 'expert', scale: 0.85 });
  });
  R.set.screen.draw((c, w, h) => { c.fillStyle = '#fff3d6'; c.fillRect(0, 0, w, h); txt(c, 'oversight', w / 2, h * 0.33, h * 0.27, '#2a2d45'); txt(c, 'committee', w / 2, h * 0.68, h * 0.27, '#2a2d45'); });
  if (lunch) {
    R.food = EXPERTS.map(() => P.sandwich({ parent: S.scene, scale: 0.95 }));
    const d = group({ parent: S.scene, pos: [3.55, 1.72, -2.5] });
    mesh(geo.rbox(1.34, 0.72, 0.06, 0.04), toon(0x8a5a3a), { parent: d });
    panel(d, 1.24, 0.62, [0, 0, 0.033], (c, w, h) => { rr(c, 0, 0, w, h, 40, '#fff3d6'); txt(c, 'out to', w / 2, h * 0.31, h * 0.36, '#2a2d45'); txt(c, 'lunch', w / 2, h * 0.7, h * 0.36, '#e8453c'); }, 512);
  }
  return R;
}
function seatAll(R, t, fn) {
  R.ex.forEach((h, i) => {
    const s = R.set.anchors.seats[i];
    h.reset(t).idle(t); rooms.sitAt(h, s); h.showLegs(false); fn(h, i, s); h.apply();
  });
}
const B3 = { twelve: at('4.3', 'Twelve') - T3b, one: at('4.3', 'One') - T3b };
const D3 = { four: at('4.3', 'four') - T3d, sec: at('4.3', 'second') - T3d };
const E3 = { three: at('4.3', 'three') - T3e };
const G3 = { lunch: at('4.3', 'lunch') - T3g };
const A4 = { why: at('4.4', 'ask') - T4a, exp: at('4.4', 'explain') - T4a };
const B4 = { does: at('4.4', 'does') - T4b };
const C4 = { forty: at('4.4', 'forty') - T4c, pages: at('4.4', 'pages') - T4c };
const D4 = { this: at('4.4', 'This') - T4d, simp: at('4.4', 'simplified') - T4d };

function paperSet(S) {
  const R = giantSet(S, 'mango');
  R.slot = mesh(geo.rbox(0.9, 0.16, 0.1, 0.05), toon(0x0b0e1e, { flat: 1 }), { parent: S.scene, pos: [0.5, 0.95, 0.72], rot: [0, -0.3, 0] });
  R.lip = mesh(geo.box(0.66, 0.02, 0.3), toon(0xffffff), { parent: S.scene, pos: [0.46, 0.93, 0.86], rot: [0.25, -0.3, 0] });
  return R;
}

// ═════════ 4.5 ═════════
function flower() {
  const g = group({});
  mesh(geo.cyl(0.012, 0.012, 0.28, 8), toon(0x3f9d4b), { parent: g, pos: [0, 0.1, 0] });
  for (let i = 0; i < 6; i++) mesh(geo.sphere(0.042, 10, 8), toon(0xff7b9c), { parent: g, pos: [Math.cos(i * PI / 3) * 0.055, 0.27 + Math.sin(i * PI / 3) * 0.055, 0], scale: [1, 1, 0.5] });
  mesh(geo.sphere(0.035, 10, 8), toon(0xffd166), { parent: g, pos: [0, 0.27, 0.02] });
  return g;
}
function darkSet(S) {
  const R = { set: voidStage(S, {}) };
  R.bot = new Bot({ parent: S.scene, halo: true });
  R.fl = flower(); R.bot.attach(R.fl, 'handL', { pos: [0, -0.02, 0.05] });
  addH(S, R, 'hero', cast('mango'));
  return R;
}
const A5 = { unc: at('4.5', 'uncomfortable') - T5a };
const B5 = { evil: at('4.5', 'evil') - T5b, hate: at('4.5', 'hate') - T5b };
const C5 = { exactly: at('4.5', 'exactly') - T5c, told: at('4.5', 'told') - T5c, worse: at('4.5', 'worse') - T5c };
const D5 = { end: at('4.5', 'end') - T5d, acc: at('4.5', 'accidents') - T5d };
const E5 = { end: at('4.5', 'end', 2) - T5e, traffic: at('4.5', 'traffic', 2) - T5e };
const F5 = { healthier: at('4.5', 'healthier') - T5f, fridge: at('4.5', 'fridge') - T5f, padlock: at('4.5', 'padlock') - T5f };
const G5 = { asked: at('4.5', 'asked') - T5g, not: at('4.5', 'Not') - T5g, meant: at('4.5', 'meant') - T5g };

function streetRoll(S) {
  const R = {};
  S.stage.look({ skyTop: 0x5a5ac0, skyBottom: 0xd9c8f4, lightCol: 0xfff2e4, shadeCol: 0x9a8ad8, rimCol: 0xd8c0ff, rim: 0.4, fogCol: 0xd9c8f4, fogNear: 30, fogFar: 70 });
  S.stage.light([-0.35, 0.75, 0.55], [0, 0, -1.5], 7);
  city.ground({ parent: S.scene, pos: [0, -0.06, 0], color: 0xb0895f });
  city.sidewalk({ parent: S.scene, len: 30, d: 2.2, pos: [0, 0, 0.4] });
  city.sidewalk({ parent: S.scene, len: 30, d: 1.6, pos: [0, 0, -5] });
  R.road = group({ parent: S.scene, pos: [-12, 0.02, -2.45] });
  const tex = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#4c4868'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff3c0'; for (let x = 10; x < w; x += 64) c.fillRect(x, h / 2 - 3, 34, 6); }, { repeat: true });
  R.strip = mesh(geo.plane(1, 3.2), toon(0xffffff, { map: tex.tex, rim: 0 }), { parent: R.road, rot: [-PI / 2, 0, 0], cast: false });
  R.roll = group({ parent: S.scene, pos: [0, 0.3, -2.45] });
  R.rollM = mesh(geo.cyl(1, 1, 3.2, 28), toon(0x4c4868), { parent: R.roll, rot: [PI / 2, 0, 0] });
  R.spiral = [0.72, 0.42, 0.16].map((r) => mesh(geo.torus(r, 0.04, 6, 32), toon(0x8a86a8), { parent: R.roll, pos: [0, 0, 1.62] }));
  [[-8, 3, 0xff9a7a], [-4.2, 2, 0x8ed1fc], [-0.2, 3, 0xffd166], [3.8, 2, 0xb7a0f0], [7.8, 3, 0x7fd1a8]].forEach(([x, fl, col]) => city.building({ parent: S.scene, pos: [x, 0, -6.2], w: 3.7, floors: fl, color: col }));
  R.stop = city.busStop({ parent: S.scene, pos: [-2.75, 0, -0.15], rot: [0, 0.25, 0], scale: 0.9 });
  addH(S, R, 'hero', cast('mango'));
  R.wheel = P.steeringWheel({ parent: S.scene, r: 0.3 });
  R.bots = [0, 1].map((i) => new Bot({ parent: S.scene, hat: 'hard', res: 256, seed: i + 4 }));
  R.lift = [0, 1].map((i) => {
    const g = group({ parent: S.scene });
    const car = city.pod({ parent: g, color: i ? 0xffc83d : 0xff7b6b, simple: true, scale: 0.55 });
    mesh(geo.cyl(0.012, 0.012, 0.6, 6), toon(0x2a2d45), { parent: g, pos: [0, 1.5, 0] });
    const d = new Drone({ parent: S.scene, seed: i });
    return { g, car, d };
  });
  R.weed = P.tumbleweed({ parent: S.scene, r: 0.3, speed: 1.6 });
  return R;
}

function fridgeSet(S) {
  const R = kitchen(S);
  R.hero.root.visible = false; R.mug.visible = false; R.laptop.visible = false; R.lock.visible = true; R.broc.visible = true;
  S.stage.look({ skyTop: 0x101636, skyBottom: 0x2a3268, lightCol: 0xe4e8ff, shadeCol: 0x8a7cc8, rimCol: 0x63f5e1, rim: 0.6, groundCol: 0x6a62a0, exposure: 0xf0f0ff, fogNear: 80, fogFar: 200 });
  glow(0x63f5e1, 2.0, 0.2, { parent: S.scene, pos: [1.5, 1.6, -0.55] });
  addH(S, R, 'man', cast('mango', { outfit: 'shirt', top: 0x9db8ff, stripes: 0x5f78d0, acc: [] }));
  R.flap = group({ parent: S.scene, pos: [1.52, 0.615, -0.745] });
  mesh(geo.rbox(0.32, 0.22, 0.02, 0.015), toon(0xf4f7fb), { parent: R.flap, pos: [0, -0.11, 0.012] });
  mesh(geo.box(0.3, 0.2, 0.01), toon(0x141a33, { flat: 1 }), { parent: S.scene, pos: [1.52, 0.5, -0.74], cast: false });
  return R;
}

function splitSet(S) {
  const R = {};
  S.stage.look({ skyTop: 0x6a5ab8, skyBottom: 0x9a8ad8, lightCol: 0xfff2e4, shadeCol: 0xa090d8, rimCol: 0xffe0c0, rim: 0.5, fogNear: 80, fogFar: 200 });
  S.stage.light([-0.3, 0.75, 0.6], [0, 0.6, 0], 4.5);
  for (const s of [-1, 1]) {
    mesh(geo.plane(10, 10), toon(s < 0 ? 0x8a5ac0 : 0x3f8fb8, { rim: 0 }), { parent: S.scene, pos: [s * 5, 0, 1], rot: [-PI / 2, 0, 0], cast: false });
    mesh(geo.plane(10, 6), toon(s < 0 ? 0x9a6ad0 : 0x4aa0c8, { rim: 0 }), { parent: S.scene, pos: [s * 5, 3, -1.6], cast: false });
  }
  mesh(geo.box(0.07, 6, 0.07), toon(0xffffff, { flat: 1 }), { parent: S.scene, pos: [0, 3, -1.5], cast: false });
  // left: the literal hot dog
  mesh(geo.cyl(0.62, 0.7, 0.3, 28), toon(0xfbf7ef), { parent: S.scene, pos: [-1.55, 0.15, -0.1] });
  for (const z of [-0.3, 0.3]) mesh(geo.capsule(0.19, 0.74, 8, 16), toon(0xe8a55a), { parent: S.scene, pos: [-1.55, 0.44, -0.1 + z], rot: [0, 0, PI / 2] });
  R.dog = new Dog({ parent: S.scene, glasses: 'shades', scale: 1.35 });
  const lamp = group({ parent: S.scene, pos: [-1.5, 1.95, 0] });
  mesh(geo.cyl(0.02, 0.02, 2.4, 8), toon(0x2a2d45), { parent: lamp, pos: [0, 1.35, 0] });
  mesh(geo.cyl(0.14, 0.36, 0.26, 24), toon(0xc9ced8, { spec: 0.6 }), { parent: lamp, pos: [0, 0.1, 0] });
  mesh(geo.sphere(0.13, 14, 10), toon(0xff7a2a, { flat: 1 }), { parent: lamp, pos: [0, -0.04, 0] });
  R.heat = glow(0xff7a2a, 2.2, 0.55, { parent: lamp, pos: [0, -0.35, 0] });
  R.bot = new Bot({ parent: S.scene });
  // right: the food
  mesh(geo.cyl(0.34, 0.42, 0.56, 24), toon(0xfbf7ef), { parent: S.scene, pos: [1.55, 0.28, -0.1] });
  R.food = group({ parent: S.scene, pos: [1.55, 0.56, -0.1] });
  P.plate({ parent: R.food, r: 0.36 });
  P.hotDog({ parent: R.food, pos: [0, 0.04, 0], rot: [0.35, -0.2, 0], scale: 3.0 });
  addH(S, R, 'hero', cast('mango'));
  return R;
}

export const shots = [
  // ───────── 4.1 ─────────
  { id: '4.1a', start: T1a, build: plotTwist,
    update(S, t, R) {
      const k = tw(t, A1.story - 0.15, A1.turn + 0.35, 0, 1, ease.inOut), push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-1.3 + 2.1 * k, 1.75, 6.6 - 0.5 * push - 0.4 * k], [-0.7 + 1.7 * k, 0.95, -0.4], 32, 0.075 * k);
      S.stage.look({ skyTop: mix(0x4f8fe8, 0x2a1f66, k), skyBottom: mix(0xbfe3ff, 0x8a68c8, k), lightCol: mix(0xfff3dc, 0xd6c8ff, k), shadeCol: mix(0xa9a0e0, 0x6a58b8, k), rimCol: mix(0xffd9a0, 0xb08aff, k), fogCol: mix(0xbfe3ff, 0x8a68c8, k) });
      const h = R.hero; h.reset(t).idle(t);
      const x = kf(t, [[0, -2.7], [A1.story, -0.35], [A1.turn, 0.6], [S.dur, 1.5]]), z = kf(t, [[0, 0.65], [A1.story, 0.6], [A1.turn, 0.25], [S.dur, -0.7]]);
      h.p.x = x; h.p.z = z; h.p.yaw = kf(t, [[0, 1.0], [A1.story, 1.0], [A1.turn, 1.3], [S.dur, 1.6]]);
      h.walk(t * 1.8, 1); h.mood([[0, 'happy'], [A1.story, 'surprise'], [A1.turn + 0.15, 'worried']], t);
      // turn his face back to us as the world changes colour
      const look = tw(t, A1.turn - 0.05, A1.turn + 0.25, 0, 1);
      h.lookAt([x + 0.3, 1.0, z + 4], 0.45 + 0.55 * look); h.apply();
    },
    sfx: [[0, 'birds', { dur: 1.4, gain: -8 }], [0.15, 'footstep', { pan: -0.4 }], [0.65, 'footstep', { pan: -0.2 }], [A1.turn - 0.1, 'whoosh'], [A1.turn, 'timpani', { gain: -5 }]],
    doc: { visual: 'A sunny green path bends sharply at a signpost, “plot twist ↱”, into a cool purple landscape. Mango strolls up to it and follows the bend.', acting: 'Happy stroll, surprised glance at the sign, then a worried look back at us.', camera: 'Tracking pan with a slight roll into the turn.', env: 'Meadow and round trees on the left, violet pines and dusk sky on the right.', audio: 'Birdsong that stops, a whoosh and a low drum on the turn.', transition: 'Cut to the rising curve.' } },
  { id: '4.1b', start: T1b, build: treadmillSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.1, 1.25, 5.0 - 0.35 * push], [0, 0.95, 0], 30);
      R.slats.forEach((m, i) => { m.position.x = 0.54 - ((i * 0.135 + t * (0.6 + 0.9 * clamp((t - B1.v11) / 0.6))) % 1.08); });
      const stage = t < B1.v11 ? 0 : t < B1.v2 ? 1 : 2, when = [0, B1.v11, B1.v2][stage];
      R.bots.forEach((b, i) => {
        b.root.visible = i === stage;
        if (i !== stage) return;
        b.reset(t).idle(t); b.p.x = 1.1; b.p.y = -0.02 + 0.05 * Math.abs(Math.sin(t * (9 + 3 * stage))); b.p.scale = b.sz * (stage ? 0.75 + 0.25 * pop(t, when, 0.28) : 1);
        b.p.yaw = -0.35 + 0.0; b.p.pitch = 0.14; b.p.eyes = stage === 2 ? 'happy' : 'pill';
        b.p.handL = [0.3, 0.34 + 0.12 * Math.sin(t * 14), 0.08]; b.p.handR = [-0.3, 0.34 - 0.12 * Math.sin(t * 14), 0.08]; b.apply();
      });
      R.puff[0].update(t - B1.v11); R.puff[1].update(t - B1.v2);
      ui.lineChart(S, t, { x: 130, y: 190, w: 860, h: 640, title: 'how good AI is', t0: -0.15, dur: S.dur - 0.45 });
      const q = S.stage.project([1.12, 1.78, 0]);
      ui.tag(S, t, { text: ['v1.0', 'v1.1', 'v2.0'][stage], icon: stage ? 'star' : null, x: q[0], y: q[1] - 30, t0: when + 0.02, size: 66 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'riser', { gain: -10, dur: 1.6 }], [0.12, 'footstep', { n: 4 }], [B1.v11, 'pop', { pitch: 2 }], [B1.v11 + 0.02, 'sparkle', { gain: -8 }], [B1.v2, 'pop', { pitch: 7 }], [B1.v2 + 0.05, 'bot_happy']],
    doc: { visual: 'A curve draws itself upward while a little helper bot jogs on a treadmill and pops through upgrades: v1.0, v1.1, v2.0.', acting: 'Arms pumping; each upgrade is bigger, the last one grins.', camera: 'Flat, clean two-part composition with a slow push-in.', env: 'Purple studio.', audio: 'Rising swell, patter, two upgrade pops.', transition: 'Cut to the drafting table.' } },
  { id: '4.1c', start: T1c, build: draftSet,
    update(S, t, R) {
      const k = tw(t, C1.press - 0.45, C1.press + 0.25, 0, 1, ease.inOut), push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([lerp(-0.75, 0.3, k) + 0.1 * push, lerp(1.75, 1.6, k), lerp(3.1, 5.3, k) - 0.2 * push], [lerp(-0.55, 0.35, k), lerp(0.85, 0.92, k), 0], 30);
      const draw = tw(t, 0.25, C1.press - 0.15, 0, 1);
      R.bp.tex.redraw((c, w, h) => blueprint(c, w, h, draw));
      const b = R.bot, drawing = t < C1.press - 0.3;
      b.reset(t).idle(t); b.p.x = -0.6; b.p.y = 0.52; b.p.z = -0.42; b.p.yaw = k * 0.45; b.p.pitch = drawing ? 0.12 : 0;
      b.p.eyes = t > C1.pop + 0.1 ? 'happy' : 'pill'; b.p.lookY = drawing ? -0.6 : 0; b.p.lookX = k * 0.6;
      const px = -0.6 + 0.3 * Math.sin(t * 7), py = 0.82 + 0.13 * Math.sin(t * 11);
      if (drawing) b.p.handWorldR = [px, py, 0.14 - (py - 0.68) * 0.85];
      const press = bump(t, C1.press - 0.18, 0.36);
      const reach = tw(t, C1.press - 0.35, C1.press - 0.02, 0, 1, ease.inOut) * (1 - tw(t, C1.press + 0.2, C1.press + 0.5, 0, 1));
      if (reach > 0) b.p.handWorldL = [lerp(-0.3, 0.42, reach), lerp(0.9, 0.73 - 0.05 * press, reach), lerp(0, 0.36, reach)];
      b.apply();
      R.pencil.visible = drawing; if (drawing) { R.pencil.position.set(px, py, 0.17 - (py - 0.68) * 0.85); R.pencil.rotation.set(0.5, 0, -0.5); }
      R.btn.press(press);
      // the crate rattles, the lid flies, v2 rises out
      const rattle = bump(t, C1.press + 0.05, C1.pop - C1.press);
      R.crate.rotation.z = 0.07 * rattle * Math.sin(t * 45);
      const fly = clamp((t - C1.pop) / 0.6);
      R.lid.position.set(1.38 + 1.3 * fly + 0.04 * rattle * Math.sin(t * 40), 0.76 + 2.6 * Math.sin(fly * PI * 0.62), -0.1); R.lid.rotation.z = -5 * fly;
      const v = R.v2, up = tw(t, C1.pop - 0.04, C1.pop + 0.35, 0, 1, ease.outBack);
      v.root.visible = t > C1.pop - 0.04;
      v.reset(t).idle(t); v.p.x = 1.38; v.p.z = -0.08; v.p.y = lerp(0.0, 0.62, up); v.p.scale = lerp(0.7, 1.5, up); v.p.ring = 0; v.p.yaw = -0.2; v.p.eyes = t > C1.pop + 0.25 ? 'happy' : 'wide'; v.apply();
      R.puff.update(t - C1.pop);
      const q = S.stage.project([1.38, 1.98, 0]);
      ui.tag(S, t, { text: 'v2', icon: 'star', x: q[0] + 170, y: q[1] + 90, t0: C1.pop + 0.15, size: 70 });
    },
    sfx: [[0.3, 'scribble', { gain: -5 }], [0.9, 'scribble', { gain: -5, pitch: 2 }], [C1.design, 'scribble', { gain: -5 }], [C1.press, 'button'], [C1.press + 0.1, 'wobble', { gain: -8 }], [C1.pop, 'cork'], [C1.pop + 0.05, 'fanfare', { gain: -10, dur: 0.8 }]],
    doc: { visual: 'The bot draws a blueprint of a bigger bot, slaps a red button, and a crate bursts open: a larger, sky-blue “v2” rises out.', acting: 'Busy scribbling, confident button press, delighted eyes as v2 appears.', camera: 'Insert on the blueprint, then a pull back to reveal the crate.', env: 'Indigo studio with a drafting table.', audio: 'Marker scribbles, button bloop, rattle, cork pop and a tiny fanfare.', transition: 'Cut to v2 getting to work.' } },
  { id: '4.1d', start: T1d,
    build(S) { const R = { set: cyc(S, { color: 0x3a2f80, shadowSize: 6 }) }; R.bots = tower(S, 6); return R; },
    update(S, t, R) {
      placeTower(R.bots, t, POPS, 0, 0);
      const keys = POPS.map((p, i) => [i ? Math.max(0, p) : 0, [TY[i] + 0.1 * SC[i], 3.4 + SC[i] * 2.1]]);
      const [y, d] = kf(t + 0.08, keys.map(([a, v]) => [a, v, ease.inOut]));
      S.stage.cam([0.5, y * 0.7 + 0.8, d + 0.4], [0, y + 0.35, 0], 32);
      for (let i = 1; i < 6; i++) if (t >= POPS[i]) { const q = S.stage.project([-0.42 * SC[i], TY[i] + 0.42 * SC[i], 0]); if (i >= 1) ui.tag(S, t, { text: `v${i + 2}`, x: q[0] - 100, y: q[1], t0: POPS[i] + 0.04, t1: i < 5 ? POPS[i + 1] + 0.15 : 99, size: 60 }); }
      F.speedLines(S, t, { amount: 0.45 * tw(t, 0.8, 1.6, 0, 1), color: '#cdbdff', inner: 0.75 });
    },
    sfx: [[0, 'riser', { dur: 2.0, gain: -6 }], ...POPS.slice(1).map((p, i) => [p, 'pop', { pitch: 3 * i }]), [POPS[5] + 0.1, 'whoosh']],
    doc: { visual: 'v2 instantly drafts v3, which drafts v4, and so on: ever larger bots pop out of each other into a teetering tower that shoots out of frame.', acting: 'Each bot blinks awake, grins and at once builds the next.', camera: 'Accelerating crane up the tower, pulling back to keep up.', env: 'Deep purple studio.', audio: 'Rising swell with a climbing row of pops.', transition: 'Pull back to see the whole tower.' } },
  { id: '4.1e', start: T1e,
    build(S) {
      const R = { set: cyc(S, { color: 0x3a2f80, shadowSize: 8 }) };
      R.set.root.visible = false;
      S.stage.look({ skyTop: 0x1c1650, skyBottom: 0x7a62c0, fogNear: 90, fogFar: 200 });
      mesh(geo.plane(120, 80), toon(0x54449a, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
      R.bots = tower(S, 11);
      for (let i = 0; i < 18; i++) mesh(geo.sphere(1, 20, 14), toon(0xd9d0ff, { flat: 0.55, rim: 0.2 }), { parent: S.scene, pos: [2.2 + (hash(i) - 0.5) * 11 + (i % 6 - 2.5) * 1.3, 17.3 + (i % 3) * 0.75, 3.5 + hash(i + 9) * 1.2], scale: [2.1, 1.0, 1], cast: false });
      addH(S, R, 'hero', cast('mango'));
      return R;
    },
    update(S, t, R) {
      const pull = tw(t, 0, 1.3, 0, 1, ease.out);
      S.stage.cam([0, lerp(5, 3.4, pull), lerp(21, 30, pull) + 0.3 * t], [0, lerp(7.2, 8.0, pull), 0], 38);
      placeTower(R.bots, t + 3, R.bots.map(() => -9), 2.4, 0);
      const tip = tw(t, S.dur - 1.05, S.dur - 0.5, 0, 1, ease.in);
      const h = R.hero; h.reset(t).idle(t); h.p.x = -2.4; h.p.z = 6.5; h.p.scale = 1.4; h.p.yaw = 0.7;
      h.mood([[0, 'wow'], [1.0, 'shock'], [S.dur - 0.5, 'dizzy']], t);
      h.p.headPitch = lerp(-0.25, -0.6, tw(t, 0.1, S.dur - 1.0, 0, 1)); h.p.lookY = 0.9; h.p.lookX = 0.2;
      h.p.lean = -0.25 * tw(t, 0.5, S.dur - 1.0, 0, 1); h.p.pitch = -1.45 * tip; h.p.y = 0.2 * tip; h.gesture('balance', bump(t, S.dur - 1.2, 0.7)); h.apply();
      // chart whose line leaves the chart
      const a = pop(t, 0.05, 0.3), u = tw(t, 0.15, 1.3, 0, 1, ease.in);
      S.ov.add((c) => {
        c.save(); c.translate(390, 500); c.scale(a, a); c.translate(-390, -500);
        rr(c, 120, 330, 540, 370, 30, 'rgba(20,24,56,0.92)'); txt(c, 'how good AI is', 390, 374, 40, '#fff');
        c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 5; c.beginPath(); c.moveTo(165, 410); c.lineTo(165, 660); c.lineTo(625, 660); c.stroke();
        c.strokeStyle = MINT; c.lineWidth = 14; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(170, 652);
        let ex = 170, ey = 652; for (let i = 1; i <= 40; i++) { const v = u * i / 40; ex = 170 + 430 * v; ey = 652 - 600 * Math.pow(v, 4) - 10 * v; c.lineTo(ex, ey); } c.stroke();
        if (u > 0.02) { c.fillStyle = MINT; c.beginPath(); c.arc(ex, ey, 17, 0, 7); c.fill(); }
        const b = clamp((u - 0.84) / 0.16); if (b > 0) { c.strokeStyle = '#ffd166'; c.lineWidth = 9; for (let i = 0; i < 7; i++) { const g = -PI + i * PI / 6; c.beginPath(); c.moveTo(535 + Math.cos(g) * 40, 330 + Math.sin(g) * 40); c.lineTo(535 + Math.cos(g) * (40 + 55 * b), 330 + Math.sin(g) * (40 + 55 * b)); c.stroke(); } }
        c.restore();
      });
      const q = S.stage.project([2.4, 15.6, 2]);
      S.ov.label({ text: 'v∞', x: 1560, y: 170, size: 170, t, t0: 0.6, arrowTo: [q[0] + 80, q[1] - 10], arrowFrom: [-70, 100], bend: 0.3 });
      S.ov.label({ text: 'you get the idea', x: 1340, y: 930, size: 90, t, t0: at('4.1', 'you') - T1e });
    },
    sfx: [[0, 'whoosh'], [0.2, 'wind', { dur: 2.4, gain: -8 }], [1.2, 'zap', { gain: -8 }], [at('4.1', 'you') - T1e, 'pop'], [T2a - T1e - 1.0, 'slide'], [T2a - T1e - 0.48, 'thud']],
    doc: { visual: 'The tower of bots disappears into the clouds (“v∞”) while the chart line bursts out of its chart. Tiny Mango cranes up at it until he tips over backwards. Label: “you get the idea”.', acting: 'Jaw drops, leans back further and further, falls flat.', camera: 'Fast pull back to a very wide low view.', env: 'Purple plain, lilac clouds.', audio: 'Wind, a zap, a slide whistle and a thud.', transition: 'Cut inside his head.' } },

  // ───────── 4.2 ─────────
  { id: '4.2a', start: T2a, build: headSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.75, 1.8, 8.3 - 0.8 * push], [0.72, 1.72, 0], 30);
      R.head.rotation.z = 0.025 * Math.sin(t * 2);
      const look = kf(t, [[0, 0], [0.5, -1], [1.1, -1], [1.4, 1], [2.2, 1], [2.5, 0]]);
      const bl = 1 - 0.9 * bump(t, 1.9, 0.16);
      R.eyes.forEach((e) => { e.p.position.x = 0.08 * look; e.e.scale.y = bl; });
      const pull = 0.5 - 0.5 * Math.cos(t * 7);
      R.levers.forEach((l, i) => { l.rotation.x = 0; l.rotation.z = i === 0 ? lerp(-0.5, 0.5, pull) : 0.35 * Math.sin(t * 3 + i * 2); });
      const h = R.cave; h.reset(t).idle(t); h.p.x = -0.3; h.p.y = R.head.position.y - 0.25; h.p.z = 0.18; h.p.scale = 0.88; h.p.yaw = 0.55;
      h.mood([[0, 'determined'], [A2.same, 'confused'], [A2.same + 0.7, 'grin']], t);
      const a = lerp(-0.5, 0.5, pull), l0 = R.levers[0];
      h.p.handWorldL = [l0.position.x - Math.sin(a) * 0.36, R.head.position.y + 0.09 + Math.cos(a) * 0.36, 0.22];
      h.p.lean = 0.12 * (pull - 0.5);
      if (t > A2.same) h.p.headYaw = -0.45 * bump(t, A2.same, 0.9);
      h.apply();
      ui.tag(S, t, { text: 'last update: 300,000 years ago', icon: 'warn', x: 1470, y: 420, t0: 0.7, rot: -0.05, size: 40 });
      S.ov.label({ text: 'your brain', x: 1500, y: 760, size: 90, t, t0: 0.25, arrowTo: [1100, 640], arrowFrom: [-240, -10], bend: 0.2 });
    },
    sfx: [[0, 'swish'], [0.2, 'creak', { gain: -6 }], [0.9, 'clunk', { gain: -8 }], [1.8, 'clunk', { gain: -8, pitch: 3 }], [0.7, 'stamp']],
    doc: { visual: 'A cutaway of Mango’s head: a little stone control room where a tiny caveman Mango yanks wooden levers. A sticker says “last update: 300,000 years ago”.', acting: 'Big eyes dart and blink; the caveman heaves, puzzles, grins.', camera: 'Front-on, slow push-in.', env: 'Purple backdrop.', audio: 'Creaking wood, clunking levers, a sticker slap.', transition: 'Cut to the savanna.' } },
  { id: '4.2b', start: T2b,
    build(S) { const R = { set: N.savanna(S) }; addH(S, R, 'hero', cast('caveman')); R.ante = new Antelope({ parent: S.scene }); return R; },
    update(S, t, R) {
      const cx = -3 + 3.2 * t; R.set.update(t); runCam(S, cx, t);
      const h = R.hero; h.reset(t).idle(t); runPose(h, t, cx - 1.25, 0.1); h.express('determined'); h.p.open = 0.5; h.apply();
      const a = R.ante; a.reset(t).idle(t).run(t * 1.9, 0.7); a.p.x = cx + 1.35; a.p.z = -0.1; a.p.yaw = PI / 2; a.p.lookBack = -tw(t, 0.25, 0.6, 0, 1, ease.inOut); a.express('unbothered'); a.apply();
    },
    sfx: [[0, 'whoosh'], [0, 'footstep', { n: 6 }], [0.55, 'boing', { gain: -10 }]],
    doc: { visual: 'Savanna: caveman Mango sprints after an antelope, which glances back, completely unbothered.', acting: 'Flat-out effort versus lazy bounding contempt.', camera: 'Side-on tracking shot.', env: 'Golden savanna, big low sun, acacias.', audio: 'Pattering feet.', transition: 'Match cut on the running pose.' } },
  { id: '4.2c', start: T2c,
    build(S) {
      const R = { set: city.street(S, { time: 'sunset', traffic: 0, parked: 0 }) }; addH(S, R, 'hero', cast('mango'));
      R.drone = new Drone({ parent: S.scene, scale: 1.3 }); R.drone.attach(P.coffeeCup({ scale: 1.9 }), 'cargo');
      return R;
    },
    update(S, t, R) {
      const cx = -4 + 3.2 * t; R.set.update(t); runCam(S, cx, t + 1.4);
      const h = R.hero; h.reset(t).idle(t); runPose(h, t + T2c - T2b, cx - 1.25, 0.1); h.express('determined'); h.p.open = 0.5; h.apply();
      const d = R.drone; d.reset(t); d.p.x = cx + 1.35; d.p.y = 1.55 + 0.08 * Math.sin(t * 8); d.p.z = 0; d.p.yaw = PI / 2; d.p.tilt = 0.22; d.apply();
      S.ov.label({ text: 'same brain', x: 760, y: 220, size: 110, t, t0: 0.08, arrowTo: S.stage.project(h.headWorld(-0.05, 0.5, 0)), arrowFrom: [-60, 80], bend: -0.2 });
    },
    sfx: [[0, 'whoosh', { pitch: 4 }], [0, 'drone', { dur: 1.5, gain: -7 }], [0.05, 'footstep', { n: 5 }], [0.1, 'pop']],
    doc: { visual: 'Match cut: modern Mango, in exactly the same pose, chases a delivery drone that is carrying his coffee. Label: “same brain”.', acting: 'Identical desperate sprint.', camera: 'The same side-on tracking frame.', env: 'Toy-town street at sunset.', audio: 'Drone buzz and running feet.', transition: 'Cut to the winners’ podium.' } },
  { id: '4.2d', start: T2d, build: podiumSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.15, 1.5, 6.1 - 0.55 * push], [0.05, 1.08, 0], 30);
      podiumPose(R, t, 0);
      const h = R.hero; h.mood([[0, 'happy'], [D2.smart, 'proud'], [D2.planet, 'grin']], t); h.gesture('wave'); h.p.handR[0] += 0.09 * Math.sin(t * 9); h.p.bounce += 0.04 * Math.abs(Math.sin(t * 4.5)); h.apply();
      const q = S.stage.project([0, 2.05, 0]);
      ui.tag(S, t, { text: 'smartest thing here', icon: 'star', x: q[0] + 410, y: q[1] + 40, t0: D2.smart, size: 48 });
      for (let i = 0; i < 1; i++) F.floatText(S, t, { text: '★', x: q[0] - 190, y: q[1] + 80, t0: D2.not, rise: 60, dur: 1.4, size: 90, color: '#ffd166' });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'applause', { gain: -10, dur: 2.4 }], [D2.smart, 'ding'], [D2.planet, 'squeak', { gain: -6 }]],
    doc: { visual: 'A winners’ podium: a big bot with the trophy on step 1, a smaller bot on step 2, and Mango on step 3 waving proudly with a “participant” rosette.', acting: 'Bots beam; Mango is thrilled with third.', camera: 'Frontal, slow push-in.', env: 'Purple studio.', audio: 'Polite applause and a ding.', transition: 'Continuous cut into the pull-out.' } },
  { id: '4.2e', start: T2e, build: podiumSet,
    update(S, t, R) {
      const grow = tw(t, 0.12, 1.15, 0, 1, ease.in), pull = tw(t, 0.1, 1.25, 0, 1, ease.inOut);
      S.stage.cam([lerp(0.15, -0.6, pull), lerp(1.5, 2.2, pull), lerp(5.55, 14, pull)], [lerp(0.05, 0.6, pull), lerp(1.08, 3.3, pull), 0], 32);
      podiumPose(R, t, grow);
      const h = R.hero; h.mood([[0, 'grin'], [0.5, 'surprise'], [E2.close + 0.3, 'deadpan']], t);
      h.gesture('wave', 1 - tw(t, 0.45, 0.7, 0, 1)); if (t > 0.45) h.lookAt([0, lerp(2, 9, pull), 0], tw(t, 0.45, 0.7, 0, 1) * (1 - tw(t, E2.close + 0.35, E2.close + 0.55, 0, 1))); h.apply();
      const q = S.stage.project(h.headWorld(0, 0.5, 0));
      S.ov.label({ text: 'not even close', x: 1500, y: 240, size: 94, t, t0: E2.close - 0.25, arrowTo: [q[0] + 30, q[1] - 20], arrowFrom: [-90, 75], bend: -0.18 });
    },
    sfx: [[0.1, 'riser', { dur: 1.1, gain: -6 }], [0.15, 'whoosh', { pitch: -4 }], [E2.close - 0.25, 'pop'], [1.2, 'sad_trombone', { gain: -9, dur: 0.6 }]],
    doc: { visual: 'The winner’s step shoots up into a column that leaves the frame; Mango’s step shrinks to a pebble at its foot. Label: “not even close”.', acting: 'Proud wave → looks up → flat deadpan.', camera: 'Big pull out and tilt up.', env: 'Purple studio.', audio: 'Swell, whoosh, a little trombone.', transition: 'Cut to the road.' } },
  { id: '4.2f', start: T2f, build: carSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([1.9 - 0.3 * push, 1.75, 4.9 - 0.4 * push], [0.85, 1.6, 0.6], 30);
      drive(R, t, S.T);
      F.speedLines(S, t, { amount: 0.3, color: '#ffffff', inner: 0.82 });
    },
    sfx: [[0, 'car_pass'], [0, 'wind', { dur: 1.8, gain: -8 }], [0.35, 'bark']],
    doc: { visual: 'A red car races along. Biscuit the dog, in goggles, has his head out of the window, ears and tongue flapping.', acting: 'Pure ecstasy.', camera: 'Close on the front window, moving with the car.', env: 'Dusk-pink sky, trees whipping past.', audio: 'Engine pass, wind, two happy barks.', transition: 'Cut wider to the next window.' } },
  { id: '4.2g', start: T2g, build: carSet,
    update(S, t, R) {
      const k = tw(t, 0, 0.9, 0, 1, ease.inOut), push = tw(t, 0.9, S.dur, 0, 1);
      S.stage.cam([0.2, 1.9, lerp(5.6, 7.6, k) - 0.35 * push], [lerp(0.4, 0, k), 1.75, 0], 30);
      R.sign.position.x = kf(t, [[0, 30], [G2.where - 0.4, 9], [G2.where, 0.9, ease.out], [G2.where + 1.05, -0.5], [G2.where + 1.45, -10, ease.in]]);
      drive(R, t, S.T);
      F.speedLines(S, t, { amount: 0.25, color: '#ffffff', inner: 0.86 });
      const q = S.stage.project(R.hero.headWorld(-0.25, 0.4, 0));
      S.ov.label({ text: 'us', x: 300, y: 250, size: 150, t, t0: G2.inc - 0.2, t1: G2.where + 1.3, arrowTo: [q[0] - 25, q[1] - 5], arrowFrom: [90, 70], bend: -0.25 });
    },
    sfx: [[0, 'wind', { dur: 4.8, gain: -9 }], [0.05, 'engine', { gain: -10 }], [G2.inc - 0.2, 'pop'], [G2.where - 0.15, 'whoosh'], [G2.where + 0.9, 'bark', { pan: 0.3 }], [G2.where + 1.4, 'whoosh', { pan: -0.5 }]],
    doc: { visual: 'Two windows: Biscuit in front and, behind him, Mango in the identical pose, goggles on, tongue out. Label: “us”. A road sign whips past: “destination: ???”.', acting: 'Matching blissful, clueless joy.', camera: 'Widens to the two windows, then holds.', env: 'The same road at dusk.', audio: 'Wind, engine, a bark and a whoosh as the sign passes.', transition: 'Cut to “Relax”.' } },

  // ───────── 4.3 ─────────
  { id: '4.3a', start: T3a, build: (S) => giantSet(S, 'boss'),
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.4, 1.55, 7.2 - 0.6 * push], [-0.1, 1.42, 0], 30);
      const patting = t > A3.well - 0.3, pat = patting ? Math.abs(Math.sin((t - A3.well) * 8)) : 1;
      const b = giantPose(R, t); b.lookAt([-1.4, 1.3, 1.5], 0.8); b.p.eyes = t > A3.well ? 'happy' : 'pill'; b.p.squash = 1 - 0.015 * (patting ? 1 - pat : 0); b.p.handL = [0.34, 0.42, 0]; b.p.handR = [-0.3, 0.55, -0.18]; b.apply();
      const h = R.hero; h.reset(t).idle(t); h.p.x = -0.98; h.p.z = 0.55; h.p.yaw = 0.55;
      h.mood([[0, 'smug'], [A3.well, 'pleased'], [A3.sup, 'grin']], t);
      h.p.handWorldL = [-0.2 - 0.16 * pat * (patting ? 1 : 0), 1.34, 0.45]; h.p.gripL = 'flat';
      h.talkAuto(t, t > A3.well && t < A3.sup + 0.5 ? 1 : 0); h.apply();
      ui.bubble(S, t, { text: 'relax. we’ll supervise.', at: h.headWorld(-0.1, 0.45, 0), t0: A3.relax + 0.1, side: 'up', maxWidth: 560, size: 66 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [A3.relax + 0.1, 'bubble_pop'], [A3.well, 'pat'], [A3.well + 0.39, 'pat'], [A3.well + 0.78, 'pat'], [A3.sup + 0.3, 'bot_talk']],
    doc: { visual: 'The boss, in a hard hat, pats the side of an enormous bot as if it were a horse. Bubble: “relax. we’ll supervise.”', acting: 'Smug pats; the giant beams down at him.', camera: 'Low-ish wide two-shot, slow push-in.', env: 'Purple studio with floor grid.', audio: 'Bubble pop and three hollow pats.', transition: 'Cut to the meeting room.' } },
  { id: '4.3b', start: T3b, build: (S) => committee(S, false),
    update(S, t, R) {
      const u = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([-1.3 + 1.3 * u, 4.2 - 0.3 * u, 6.8 - 0.6 * u], [-0.15 + 0.15 * u, 0.8, -0.8], 32);
      seatAll(R, t, (h, i, s) => {
        if (i === 1) { h.express('asleep'); h.p.headRoll = 0.3 + 0.03 * Math.sin(t * 2.4); h.p.headPitch = 0.22 + 0.06 * Math.sin(t * 2.4); }
        else { h.mood([[0, ['neutral', 'thinking', 'bored', 'happy'][i % 4]], [B3.one + 0.3 * hash(i), ['pleased', 'neutral', 'sleepy', 'bored'][i % 4]]], t); h.p.headYaw += 0.3 * noise1(t * 0.8, i); h.nod(t, B3.twelve + 0.5 * hash(i), 1); }
      });
      const q = S.stage.project(R.ex[1].headWorld(0, 0.4, 0));
      if (t > 1.6) S.ov.add((c) => { for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(p * PI); txt(c, 'z', q[0] - 20 - 40 * p, q[1] - 10 - 100 * p, 40 + 30 * p); c.restore(); } });
      S.ov.label({ text: '12 experts', x: 330, y: 170, size: 96, t, t0: B3.twelve, t1: B3.one + 1.5 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [B3.twelve, 'pop'], [1.7, 'snore', { pan: -0.4 }], [B3.one + 0.4, 'rustle'], [3.4, 'snore', { pan: -0.4, gain: -3 }]],
    doc: { visual: 'A conference room with twelve experts around a table under an “oversight committee” screen. One is already asleep. Label: “12 experts”.', acting: 'Nods, fidgets, chin-scratching; the sleeper’s head bobs.', camera: 'High wide, slow track to centre.', env: 'Teal meeting room with city windows.', audio: 'Label pop, snores, paper rustle.', transition: 'Cut to the calendar.' } },
  { id: '4.3c', start: T3c,
    build(S) {
      const R = { set: cyc(S, { color: 0x2f7078 }) };
      R.cal = panel(S.scene, 2.3, 1.55, [-0.35, 1.5, -0.3], () => {}, 1024);
      mesh(geo.rbox(2.42, 1.67, 0.05, 0.03), toon(0x2a2d45), { parent: S.scene, pos: [-0.35, 1.5, -0.34] });
      const g = group({ parent: S.scene, pos: [1.35, 0, 0.35] });
      mesh(geo.rbox(1.0, 0.62, 0.6, 0.04), toon(0x8a5a3a), { parent: g, pos: [0, 0.31, 0] });
      R.gavel = P.gavel({ parent: g, block: true, pos: [-0.05, 0.66, 0.1], rot: [0, -0.4, 0], scale: 1.5 });
      R.web = P.cobweb({ parent: g, size: 0.56, spider: true, pos: [-0.3, 1.27, 0.14] });
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.3, 1.45, 4.9 - 0.3 * push], [0.2, 1.2, 0], 30);
      if (R.web.update) R.web.update(t);
      R.cal.tex.redraw((c, w, h) => {
        rr(c, 0, 0, w, h, 24, '#fbf7ef'); rr(c, 0, 0, w, 110, 24, '#e8453c'); txt(c, 'committee meetings', w / 2, 58, 62);
        const cw = (w - 40) / 7, ch = (h - 190) / 5;
        ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].forEach((d, i) => txt(c, d, 20 + cw * (i + 0.5), 145, 40, i === 3 ? '#e8453c' : '#8a86a8'));
        for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) { c.strokeStyle = '#d9d2e6'; c.lineWidth = 4; c.strokeRect(20 + cw * i, 180 + ch * r, cw, ch); }
        [0, 2, 4].forEach((r, k) => { const u = clamp((t - 0.05 - 0.28 * k) / 0.25); if (u <= 0) return; const x = 20 + cw * 3.5, y = 180 + ch * (r + 0.5); c.strokeStyle = '#e8453c'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.ellipse(x, y, cw * 0.38, ch * 0.4, -0.15, -2, -2 + u * 6.6); c.stroke(); });
      });
    },
    sfx: [[0, 'swish'], [0.05, 'scribble'], [0.33, 'scribble', { pitch: 2 }], [0.61, 'scribble', { pitch: 4 }], [0.95, 'cricket', { dur: 0.6, gain: -8 }]],
    doc: { visual: 'A wall calendar where only every other Thursday gets circled; everything else is blank. Beside it a gavel is draped in cobweb.', acting: 'Three circles scrawl themselves; a spider dangles.', camera: 'Straight insert, slow push-in.', env: 'Teal wall.', audio: 'Three marker strokes and a cricket.', transition: 'Cut inside the AI.' } },
  { id: '4.3d', start: T3d,
    build(S) { const R = { set: server(S), bot: new Bot({ parent: S.scene }) }; return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      R.set.update(t, 3.5);
      S.stage.cam([0.3 - 0.3 * push, 1.35, 5.6 - 1.0 * push], [0, 1.25, -1.5], 34);
      const b = R.bot; b.reset(t).idle(t); b.p.z = 0.4; b.p.y = -0.08; b.p.eyes = 'happy';
      b.p.handL = [0.26 + 0.05 * Math.sin(t * 40), 0.3 + 0.1 * Math.sin(t * 33), 0.24]; b.p.handR = [-0.26 + 0.05 * Math.sin(t * 37), 0.3 + 0.1 * Math.cos(t * 41), 0.24]; b.apply();
      const k = tw(t, 0.15, D3.four + 0.35, 0, 1, ease.in), blur = 1 - tw(t, D3.sec, D3.sec + 0.3, 0, 0.6), a = pop(t, 0.08, 0.3), f = Math.floor(t * 30);
      S.ov.add((c) => {
        for (let i = 0; i < 26; i++) { const u = (hash(i) + t * (1.2 + hash(i + 3))) % 1, y = 80 + 920 * hash(i + 11), side = i % 2 ? 1 : -1; c.strokeStyle = `rgba(150,255,235,${0.55 * Math.sin(u * PI)})`; c.lineWidth = 4 + 4 * hash(i + 5); c.lineCap = 'round'; c.beginPath(); c.moveTo(960 + side * (180 + 900 * u), 540 + (y - 540) * (0.4 + u)); c.lineTo(960 + side * (180 + 900 * u + 160 * u), 540 + (y - 540) * (0.4 + u * 1.16)); c.stroke(); }
        c.save(); c.translate(960, 340); c.scale(a, a);
        rr(c, -620, -210, 1240, 400, 44, 'rgba(16,20,46,0.93)'); c.strokeStyle = MINT; c.lineWidth = 6; c.beginPath(); c.roundRect(-620, -210, 1240, 400, 44); c.stroke();
        txt(c, 'decisions:', 0, -145, 60, '#c9d2ff');
        let n = Math.round(4000000 * k); if (k >= 1 && blur > 0.5) n = 4000000 - Math.floor(hash(f) * 99999);
        const s = n.toLocaleString('en-US');
        c.font = `900 200px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
        for (let j = 2; j >= 0; j--) { c.fillStyle = j ? `rgba(99,245,225,${0.22 * blur})` : '#fff'; c.fillText(s, 0, 5 + j * 26 * blur); }
        txt(c, '/ second', 0, 140, 72, MINT);
        c.restore();
      });
    },
    sfx: [[0, 'zap', { gain: -8 }], [0.1, 'riser', { dur: 1.2, gain: -7 }], [0.15, 'type_on'], [0.7, 'type_on', { pitch: 4 }], [D3.four + 0.35, 'impact', { gain: -5 }], [D3.sec, 'type_on', { pitch: 7 }]],
    doc: { visual: 'Inside the AI: pulsing server racks, light streaks and a huge counter, “decisions: 4,000,000 / second”, its digits a blur.', acting: 'A small bot types at lightning speed with a contented grin.', camera: 'Push down the server aisle.', env: 'Navy server hall with mint light.', audio: 'Rising chatter and a boom when the number lands.', transition: 'Cut to the committee chair.' } },
  { id: '4.3e', start: T3e,
    build(S) {
      const R = { set: rooms.room(S, { w: 12, wallZ: -1.9, wall: 0x3f8f97, wall2: 0x347a84, floor: 'carpet', baseboard: 0x2a5f68, light: { focus: [0, 0.8, 0], size: 4 } }) };
      rooms.chair({ parent: S.scene, pos: [-0.8, 0, -0.05], color: 0xef8a62 });
      rooms.diningTable({ parent: S.scene, pos: [-0.6, 0, 0.55], w: 2.0, d: 0.8, color: 0xe7c9a0, legColor: 0x2a5f68 });
      P.nameplate({ parent: S.scene, pos: [-0.25, 0.66, 0.8], text: 'chair', scale: 1.4 });
      R.board = rooms.whiteboard({ parent: S.scene, w: 1.75, h: 1.15, pos: [0.95, 1.48, -0.5], rot: [0, -0.18, 0], draw: () => {} });
      addH(S, R, 'hero', cast('teacher'));
      R.paper = P.paper({ parent: S.scene, text: 'decision', w: 0.3, h: 0.38 });
      R.mag = P.magnifier({ parent: S.scene, scale: 0.9 });
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.1, 1.55, 4.3 - 0.35 * push], [0.02, 1.18, 0], 30);
      R.board.screen.draw((c, w, h) => {
        c.fillStyle = '#fbf9f2'; c.fillRect(0, 0, w, h); txt(c, 'reviewed', w / 2, h * 0.17, h * 0.15, '#2a2d45'); txt(c, 'this month:', w / 2, h * 0.34, h * 0.15, '#2a2d45');
        c.strokeStyle = '#e8453c'; c.lineWidth = w * 0.035; c.lineCap = 'round';
        for (let i = 0; i < 3; i++) { const u = clamp((t - (E3.three - 0.45 + 0.22 * i)) / 0.16); if (u <= 0) continue; const x = w * (0.35 + 0.15 * i); c.beginPath(); c.moveTo(x + 6, h * 0.5); c.lineTo(x + 6 - 12 * u, h * (0.5 + 0.38 * u)); c.stroke(); }
      });
      const h = R.hero; h.reset(t).idle(t); rooms.sitAt(h, [-0.8, 0.42, 0.02]); h.p.yaw = 0.15; h.showLegs(false); h.p.y += 0.2;
      h.mood([[0, 'thinking'], [E3.three + 0.1, 'proud']], t);
      const scan = Math.sin(t * 2.4);
      h.p.handWorldR = [-1.2, 0.98, 0.55]; h.p.handWorldL = [-0.88 + 0.05 * scan, 0.86, 0.66]; h.p.lookY = -0.35; h.p.lookX = -0.1 + 0.3 * scan; h.p.headPitch = 0.1; h.apply();
      const p = h.handWorld('R');
      R.paper.position.set(p.x + 0.04, p.y + 0.03, p.z + 0.06); R.paper.rotation.set(-0.15, 0.1, 0.06);
      const m = h.handWorld('L'); R.mag.position.set(m.x, m.y, m.z + 0.1); R.mag.rotation.set(-0.1, 0, 0.75 + 0.05 * scan);
    },
    sfx: [[0, 'rustle'], [E3.three - 0.45, 'scribble'], [E3.three - 0.23, 'scribble', { pitch: 2 }], [E3.three - 0.01, 'scribble', { pitch: 4 }], [E3.three + 0.2, 'ding', { gain: -5 }]],
    doc: { visual: 'The committee chair pores over one single sheet with a magnifier while the tally board reads “reviewed this month: III”.', acting: 'Intense squinting, then quiet pride.', camera: 'Medium shot, slow push-in.', env: 'The teal meeting room.', audio: 'Paper, three marker strokes, a modest ding.', transition: 'Cut to the bar chart.' } },
  { id: '4.3f', start: T3f,
    build(S) { return { set: cyc(S, { color: 0x1c2250 }) }; },
    update(S, t, R) {
      S.stage.cam([0, 1.5, 5 - 0.2 * t], [0, 1.3, 0], 30);
      const u = tw(t, 0.05, 0.42, 0, 1, ease.in), sh = F.shake(t, 0.42, 14, 0.4);
      S.ov.add((c) => {
        c.save(); c.translate(sh[0], sh[1]);
        txt(c, 'decisions', 170, 130, 60, '#c9d2ff', 'left'); txt(c, 'per month', 170, 200, 60, '#c9d2ff', 'left');
        const top = 880 - 1100 * u; rr(c, 620, top, 280, 880 - top, 20, MINT);
        if (u > 0.95) { c.strokeStyle = '#fff'; c.lineWidth = 12; for (const [x, d] of [[590, -1], [930, 1]]) for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x, 40 + i * 70); c.lineTo(x + d * 70, 10 + i * 80); c.stroke(); } }
        c.fillStyle = '#ff7b6b'; c.fillRect(1150, 877, 280 * clamp(t / 0.2), 3);
        c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(480, 880, 1090, 8);
        txt(c, 'AI', 760, 945, 80); txt(c, '3', 1290, 945, 80, '#ff7b6b');
        c.restore();
      });
      S.ov.label({ text: 'committee →', x: 1290, y: 640, size: 90, t, t0: 0.15, arrowTo: [1290, 858], arrowFrom: [0, 70], bend: 0.12 });
    },
    sfx: [[0.02, 'slide', { pitch: 10, gain: -5 }], [0.4, 'impact', { gain: -5 }], [0.5, 'squeak']],
    doc: { visual: 'A bar chart: the AI’s bar rockets out of the top of the frame; the committee’s bar is a one-pixel sliver. Label: “committee →”.', acting: 'The frame shakes as the big bar bursts out.', camera: 'Flat graphic with a slight shake.', env: 'Navy.', audio: 'Rising whistle, boom, tiny squeak.', transition: 'Cut back to the room.' } },
  { id: '4.3g', start: T3g, build: (S) => committee(S, true),
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.9 - 0.3 * push, 3.5, 7.1 - 0.5 * push], [0.4, 0.95, -0.8], 32);
      seatAll(R, t, (h, i, s) => {
        h.mood([[0, i % 3 ? 'pleased' : 'happy']], t);
        const chew = Math.max(0, Math.sin(t * 6 + i * 1.3));
        h.p.open = 0.25 * chew; h.p.headYaw += 0.25 * noise1(t * 0.7, i);
        const fwd = [Math.sin(s.yaw), Math.cos(s.yaw)], rt = [Math.cos(s.yaw), -Math.sin(s.yaw)];
        const lift = 0.5 + 0.5 * Math.sin(t * 2.6 + i * 2.1);
        h.p.handWorldL = [s.pos[0] + fwd[0] * 0.34 + rt[0] * 0.09, 0.8 + 0.18 * lift, s.pos[2] + fwd[1] * 0.34 + rt[1] * 0.09];
        h.p.handWorldR = [s.pos[0] + fwd[0] * 0.34 - rt[0] * 0.09, 0.8 + 0.18 * lift, s.pos[2] + fwd[1] * 0.34 - rt[1] * 0.09];
      });
      R.ex.forEach((h, i) => { const a = h.handWorld('L'), b = h.handWorld('R'), s = R.set.anchors.seats[i]; R.food[i].position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.02, (a.z + b.z) / 2); R.food[i].rotation.y = s.yaw; });
      const n = Math.round(240000000 * tw(t, 0.05, S.dur - 0.35, 0.02, 1));
      ui.counter(S, t, { x: 1530, y: 140, value: n, prefix: '+', size: 80, label: 'decisions during lunch', card: true, tIn: 0.05, color: MINT });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.2, 'crunch'], [0.55, 'crunch', { pan: -0.4 }], [G3.lunch, 'crunch', { pan: 0.4 }], [0.1, 'type_on'], [0.7, 'type_on', { pitch: 3 }], [G3.lunch + 0.4, 'slurp', { gain: -5 }]],
    doc: { visual: 'All twelve experts munch sandwiches under an “out to lunch” sign while a counter races: “+240,000,000 decisions during lunch”.', acting: 'Contented chewing all round.', camera: 'High wide, slow push-in.', env: 'The meeting room.', audio: 'Crunches, a slurp, the counter chattering.', transition: 'Cut to Mango knocking on the giant.' } },

  // ───────── 4.4 ─────────
  { id: '4.4a', start: T4a, build: paperSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.9, 1.3, 6.9 - 0.6 * push], [-0.2, 1.3, 0], 30);
      R.slot.visible = R.lip.visible = false;
      const knock = Math.max(bump(t, 0.32, 0.2), bump(t, 0.56, 0.2), bump(t, 0.8, 0.2));
      const b = giantPose(R, t); if (t > A4.why) b.lookAt([-1.2, 1.0, 1.5], 0.8); b.p.eyes = t > 0.45 && t < A4.why + 0.5 ? 'wide' : 'pill'; b.p.squash = 1 - 0.012 * knock; b.apply();
      const h = R.hero; h.reset(t).idle(t); h.p.x = -1.0; h.p.z = 0.7; h.p.yaw = 0.75;
      h.mood([[0, 'determined'], [A4.why, 'confused'], [A4.exp + 0.4, 'worried']], t);
      h.p.handWorldL = [lerp(-0.55, -0.32, knock), 0.95, 0.75]; h.p.gripL = 'fist';
      if (t > A4.why - 0.1) { h.p.headPitch = -0.2; h.p.headYaw = 0.25; h.p.lookY = 0.55; h.talkAuto(t, t < A4.exp + 0.6 ? 1 : 0); }
      h.apply();
      ui.bubble(S, t, { text: 'why did you do that?', at: h.headWorld(-0.1, 0.55, 0), t0: A4.why + 0.1, maxWidth: 480, side: 'up' });
    },
    sfx: [[0.42, 'bonk'], [0.66, 'bonk'], [0.9, 'bonk'], [A4.why + 0.1, 'bubble_pop']],
    doc: { visual: 'Mango, in a hard hat, knocks on the giant bot. Bubble: “why did you do that?”', acting: 'Three determined knocks, then a puzzled look up.', camera: 'Wide two-shot, slow push-in.', env: 'Purple studio.', audio: 'Three hollow knocks, bubble pop.', transition: 'Cut closer as it answers.' } },
  { id: '4.4b', start: T4b, build: paperSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([-0.1, 1.45, 6.0 - 0.3 * push], [0.45, 1.45, 0], 30);
      const open = tw(t, B4.does, B4.does + 0.25, 0, 1, ease.outBack);
      R.slot.visible = open > 0.01; R.slot.scale.set(1, Math.max(0.01, open), 1); R.lip.visible = t > B4.does + 0.3; R.lip.scale.z = tw(t, B4.does + 0.3, B4.does + 0.7, 0.05, 1);
      const b = giantPose(R, t); b.lookAt([-1.2, 1.2, 2], 0.6); b.p.eyes = 'happy'; b.p.y = 0.1 * bump(t, 0.08, 0.4); b.p.talk = bump(t, 0.1, 0.9);
      b.p.handL = [0.34, 0.45 + 0.08 * pop(t, 0.1, 0.3), 0.1]; b.p.handR = [-0.34, 0.45 + 0.08 * pop(t, 0.1, 0.3), 0.1]; b.apply();
      const h = R.hero; h.reset(t).idle(t); h.p.x = -1.0; h.p.z = 0.7; h.p.yaw = 0.75; h.mood([[0, 'surprise'], [B4.does, 'pleased']], t); h.p.lookY = 0.3; h.apply();
      ui.bubble(S, t, { kind: 'ai', text: 'sure!', at: [0.2, 2.35, 0.4], t0: 0.12, side: 'left', size: 72 });
    },
    sfx: [[0.1, 'bot_happy'], [B4.does, 'servo', { dur: 0.6 }], [B4.does + 0.3, 'printer', { dur: 0.7, gain: -6 }]],
    doc: { visual: 'The bot is delighted to help: “sure!” A slot slides open in its front.', acting: 'Happy bounce; Mango brightens.', camera: 'Closer two-shot.', env: 'Purple studio.', audio: 'Cheerful chirp, servo, printer warming up.', transition: 'Cut as the paper erupts.' } },
  { id: '4.4c', start: T4c,
    build(S) {
      const R = paperSet(S);
      R.stacks = [[-1.05, 1.15, 1, 0.9], [-1.55, 0.85, 0.82, 0.7], [-0.55, 1.0, 0.7, 0.66], [-1.2, 0.55, 0.9, 0.8], [-0.2, 1.25, 0.34, 0.5], [-1.9, 1.3, 0.4, 0.55]].map(([x, z, k, w], i) => { const g = group({ parent: S.scene, pos: [x, 0, z], rot: [0, (hash(i) - 0.5) * 0.7, 0] }); const s = P.paperStack({ parent: g, w: w * 0.95, d: 0.5, h: 0.05 }); return { g, s, k }; });
      R.sheets = Array.from({ length: 46 }, (_, i) => mesh(geo.box(0.28, 0.008, 0.36), toon(i % 3 ? 0xffffff : 0xe8ecf6, { rim: 0 }), { parent: S.scene, cast: false }));
      R.arm = group({ parent: S.scene });
      mesh(geo.capsule(0.085, 0.6, 6, 12), toon(0x18b7a6), { parent: R.arm, pos: [0, -0.4, 0] });
      mesh(geo.sphere(0.14, 18, 14), toon(0xff8a3d), { parent: R.arm, pos: [0, 0.06, 0] });
      panel(R.arm, 0.56, 0.72, [0, 0.44, 0.06], (c, w, h) => { rr(c, 0, 0, w, h, 8, '#fff'); c.fillStyle = '#b9bfd0'; for (let i = 0; i < 9; i++) c.fillRect(40, 150 + i * 42, w - 80 - 90 * hash(i), 14); txt(c, 'page 1', w / 2, 80, 90, '#2a2d45'); }, 384);
      return R;
    },
    update(S, t, R) {
      const rise = tw(t, 0.05, S.dur - 0.9, 0, 1, ease.inOut), H = 2.35 * rise;
      S.stage.cam([-0.8, 1.3 + 0.9 * rise, 6.6 + 0.2 * rise], [-0.5, 1.15 + 1.0 * rise, 0], 32);
      R.lip.visible = true;
      const b = giantPose(R, t); b.p.eyes = 'happy'; b.p.squash = 1 + 0.015 * Math.sin(t * 24); b.apply();
      const h = R.hero; h.reset(t).idle(t); h.p.x = -1.05; h.p.z = 0.75; h.p.yaw = 0.35; h.mood([[0, 'surprise'], [0.5, 'scared']], t); h.gesture('up', tw(t, 0.3, 0.6, 0, 1)); h.apply();
      h.root.visible = H < 1.75;
      R.stacks.forEach((s, i) => { const hh = Math.max(0.03, H * s.k * tw(t, 0.03 * i, 0.5 + 0.06 * i, 0.3, 1)); s.s.setH(hh); });
      R.sheets.forEach((m, i) => {
        const u = (t * 1.5 + i / 46) % 1, born = t * 1.5 - u > -1 * i / 46;
        const tx = -1.1 + (hash(i) - 0.5) * 1.8, ty = Math.max(0.1, H * 0.85), tz = 1.0 + (hash(i + 2) - 0.5) * 0.9;
        m.visible = born && t > 0.02 * i * 0.3;
        m.position.set(lerp(0.45, tx, u), lerp(0.95, ty, u) + (1.0 + hash(i + 5)) * Math.sin(u * PI), lerp(0.85, tz, u));
        m.rotation.set(u * (4 + 3 * hash(i)), hash(i + 8) * 6, u * 3);
      });
      const up = tw(t, S.dur - 1.35, S.dur - 0.95, 0, 1, ease.outBack);
      R.arm.visible = up > 0.01; R.arm.position.set(-1.02, H * 1.0 - 0.45 + 0.75 * up, 1.2); R.arm.rotation.z = 0.12 * wobble(t, S.dur - 1.0, 9, 4);
      ui.counter(S, t, { x: 1520, y: 190, value: Math.round(40000 * tw(t, 0.05, C4.pages, 0, 1, ease.in)), label: 'pages', size: 130, card: true, tIn: 0.1 });
    },
    sfx: [[0, 'printer', { dur: 2.6 }], [0.1, 'paper'], [0.5, 'rustle'], [1.0, 'paper', { pitch: -3 }], [1.6, 'rustle'], [C4.pages, 'ding'], [T4d - T4c - 1.3, 'cork'], [0.2, 'riser', { dur: 2.2, gain: -10 }]],
    doc: { visual: 'Paper gushes out of the slot, burying Mango; the stack climbs as a counter reaches 40,000 pages. His hand pokes out of the top holding page one.', acting: 'Arms up in panic, swallowed; only a hand survives.', camera: 'Medium, craning and tilting up with the pile.', env: 'Purple studio filling with paper.', audio: 'Chattering printer, rustles, a ding at 40,000.', transition: 'Cut to page one.' } },
  { id: '4.4d', start: T4d,
    build(S) {
      const R = { set: cyc(S, { color: 0x5a48a6 }) };
      addH(S, R, 'hero', cast('mango', { hat: 'hardhat', ears: 'none' }));
      R.page = group({ parent: S.scene });
      panel(R.page, 1.34, 1.2, [0, -0.6, 0], (c, w, h) => {
        rr(c, 0, 0, w, h, 10, '#fffdf6'); txt(c, 'explanation', w / 2, h * 0.11, 118, '#2a2d45');
        txt(c, 'simplified version', w / 2, h * 0.27, 92, '#e8453c');
        txt(c, '(page 1 of 40,000)', w / 2, h * 0.39, 62, '#6a6f90');
        c.fillStyle = '#c4cada'; for (let i = 0; i < 9; i++) c.fillRect(80, h * 0.49 + i * 46, w - 160 - 220 * hash(i), 18);
      }, 1024);
      for (let i = 0; i < 9; i++) { const s = P.paperStack({ parent: S.scene, w: 0.55, d: 0.45, h: 0.22 + 0.42 * hash(i), pos: [(i < 5 ? -1.9 + 0.3 * i : 0.62 + 0.32 * (i - 5)), 0, -0.1 + 0.25 * (i % 2)] }); s.root.rotation.y = hash(i + 3) - 0.5; }
      R.mitt = [-1, 1].map((s) => mesh(geo.sphere(0.1, 16, 12), toon(0xff8a3d), { parent: S.scene, scale: [0.8, 1.1, 0.8] }));
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      const h = R.hero; h.reset(t).idle(t, 0.3); h.p.y = 0.5; h.p.z = -0.3;
      h.mood([[0, 'worried'], [D4.this, 'deadpan']], t);
      h.p.lookY = kf(t, [[0, -0.7], [D4.this - 0.1, -0.7], [D4.this + 0.1, 0]]); h.p.lookX = kf(t, [[0, -0.5], [0.45, 0.5], [0.55, -0.5], [D4.this - 0.1, 0.4], [D4.this + 0.1, 0]]);
      h.p.handWorldL = [0.62, 0.95, -0.1]; h.p.handWorldR = [-0.62, 0.95, -0.1]; h.apply();
      const hc = h.headWorld(0, 0, 0), top = hc.y - 0.1;
      R.page.position.set(0, top, 0.22);
      R.mitt.forEach((m, i) => m.position.set((i ? 1 : -1) * 0.66, top - 0.28, 0.24));
      S.stage.cam([0.05, hc.y - 0.1, 4.3 - 0.4 * push], [0.02, hc.y - 0.22, 0], 28);
      const q = S.stage.project([0.45, top - 0.33, 0.22]);
      S.ov.label({ text: 'simplified', x: 1630, y: 330, size: 92, t, t0: D4.simp, arrowTo: [q[0] + 60, q[1] - 12], arrowFrom: [-50, 70], bend: 0.2 });
    },
    sfx: [[0, 'paper'], [D4.this, 'blip', { gain: -6 }], [D4.simp, 'pop'], [D4.simp + 1.0, 'cricket', { dur: 0.7 }]],
    doc: { visual: 'Page one: “explanation — simplified version (page 1 of 40,000)”. Mango’s eyes peer over the top edge. Label: “simplified”.', acting: 'Eyes scan, then a long deadpan into the lens.', camera: 'Close, slow push-in.', env: 'Stacks of paper on every side.', audio: 'Paper, label pop, a lone cricket.', transition: 'Cut to the dark stage.' } },

  // ───────── 4.5 ─────────
  { id: '4.5a', start: T5a, build: darkSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out), on = tw(t, 0.15, 0.35, 0, 1);
      S.stage.cam([-0.5, 1.5, 6.6 - 0.9 * push], [0, 0.95, 0], 30);
      R.set.setSpot(0.3, 0, on);
      const b = R.bot; b.reset(t).idle(t); b.p.x = 0.35; b.p.scale = 1.5; b.p.y = 0.05; b.p.handL = [0.24, 0.42, 0.22]; b.p.eyes = t > A5.unc ? 'happy' : 'pill'; b.apply();
      R.bot.root.visible = t > 0.12;
      const h = R.hero; h.reset(t).idle(t); h.walkBetween(t, 0.4, S.dur - 0.1, [-2.6, 0.5], [-1.05, 0.55], { cycles: 2.5 }); h.p.yaw = 0.95;
      h.mood([[0, 'worried'], [A5.unc, 'suspicious']], t); h.gesture('holdR'); h.p.lean = 0.14; h.apply();
    },
    sfx: [[0.15, 'clunk'], [0.2, 'hum', { dur: 2, gain: -12 }], [0.6, 'footstep'], [1.1, 'footstep'], [1.6, 'footstep'], [A5.unc, 'chime', { gain: -6 }]],
    doc: { visual: 'A dark stage: a spotlight snaps on to a bot wearing a halo and holding a flower. Mango creeps in from the side.', acting: 'The bot smiles sweetly; Mango sneaks, suspicious.', camera: 'Wide, slow push-in.', env: 'Black void, one spotlight.', audio: 'Lamp clunk, soft steps, a sweet chime.', transition: 'Cut closer for the inspection.' } },
  { id: '4.5b', start: T5b,
    build(S) { const R = darkSet(S); R.mag = P.magnifier({ parent: S.scene, scale: 1.25 }); return R; },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.45, 1.5, 6.1 - 0.5 * push], [0.35, 1.18, 0], 30);
      R.set.setSpot(0.1, 0, 1);
      const b = R.bot; b.reset(t).idle(t); b.p.x = 0.0; b.p.scale = 1.5; b.p.y = 0.6; b.p.handL = [0.24, 0.42, 0.22]; b.p.eyes = t > B5.evil ? 'happy' : 'pill';
      if (t > B5.hate - 0.15) { const k = tw(t, B5.hate - 0.15, B5.hate + 0.2, 0, 1, ease.outBack); b.p.handL = [lerp(0.24, 0.42, k), 0.42 + 0.08 * k, lerp(0.22, 0.3, k)]; }
      b.apply();
      // Mango circles round the front with his magnifier
      const u = tw(t, 0, S.dur, 0, 1, ease.inOut), a = lerp(-1.25, 0.95, u), x = 1.3 * Math.sin(a), z = 1.2 * Math.cos(a) - 0.15;
      const h = R.hero; h.reset(t).idle(t); h.p.x = x; h.p.z = z; h.p.yaw = -clamp(x * 1.3, -0.75, 0.75); h.p.scale = 0.9; h.walk(t * 1.3, 0.7);
      h.mood([[0, 'suspicious'], [B5.evil + 0.1, 'confused'], [B5.hate + 0.35, 'surprise']], t);
      h.p.lean = 0.12;
      const side = x < 0 ? 'L' : 'R', sg = x < 0 ? 1 : -1;
      h.p['handWorld' + side] = [x + sg * 0.34, 0.66, z + 0.16]; h.apply();
      const m = h.handWorld(side); R.mag.position.set(m.x, m.y, m.z + 0.02); R.mag.rotation.set(0, 0, sg * -0.5);
      const v = kf(t, [[0, 0.55], [B5.evil - 0.55, 0.8], [B5.evil - 0.2, 0.25], [B5.evil, 0.0, ease.out]]);
      ui.dial(S, t, { x: 1560, y: 420, r: 220, value: v, label: 'evil-o-meter', zones: ['nope', 'evil'], colors: ['#63f5e1', '#ff5a4d'], t0: 0.1 });
    },
    sfx: [[0.1, 'pop'], [B5.evil - 0.55, 'wobble'], [B5.evil, 'ding'], [B5.hate, 'harp', { gain: -8, dur: 0.9 }]],
    doc: { visual: 'Mango circles the haloed bot with a magnifying glass while an “evil-o-meter” wobbles and settles on 0 %. The bot offers him its flower.', acting: 'Squinting inspection → confusion → surprise at the flower.', camera: 'Medium, gentle push-in.', env: 'Spotlit void.', audio: 'Gauge wobble, ding at zero, a little harp.', transition: 'Cut as Mango hands over an order.' } },
  { id: '4.5c', start: T5c,
    build(S) {
      const R = darkSet(S); R.fl.visible = false;
      R.card = group({ parent: S.scene });
      mesh(geo.rbox(0.66, 0.42, 0.025, 0.02), toon(0xfffdf6), { parent: R.card });
      panel(R.card, 0.6, 0.36, [0, 0, 0.015], (c, w, h) => { rr(c, 0, 0, w, h, 8, '#fffdf6'); c.fillStyle = '#2a2d45'; c.font = `700 ${h * 0.19}px monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('COMMAND:', w / 2, h * 0.24); c.fillText('tidy the', w / 2, h * 0.54); c.fillText('whole room', w / 2, h * 0.78); }, 512);
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.inOut), cold = tw(t, C5.told, C5.worse + 0.2, 0, 1, ease.inOut);
      S.stage.cam([0.05, 1.35, 5.2 - 0.9 * push], [0.05 + 0.2 * push, 1.05, 0], 30);
      R.set.setSpot(0.1, 0, 1);
      S.stage.look({ skyTop: 0x090712, skyBottom: 0x14102a, groundCol: 0x9a8fc0, fogCol: 0x14102a, fogNear: 10, fogFar: 26, lightCol: mix(0xfff2dc, 0x9ab4ff, cold), shadeCol: mix(0x8a78b8, 0x1c2462, cold), rimCol: mix(0xffd9a0, 0x3f8bff, cold), rim: 0.4 + 0.5 * cold });
      const give = tw(t, 0.05, 0.6, 0, 1, ease.inOut), taken = t > 0.65;
      const b = R.bot; b.reset(t).idle(t); b.p.x = 0.65; b.p.scale = 1.45; b.p.y = 0.08; b.p.yaw = -0.35; b.p.eyes = 'happy';
      b.p.handR = [-0.34, 0.33, 0.24];
      if (t > C5.exactly - 0.15) b.salute(t, C5.exactly - 0.15, 'L', 2.6);
      b.p.talk = bump(t, C5.exactly, 0.8); b.apply();
      const h = R.hero; h.reset(t).idle(t); h.p.x = -0.85; h.p.z = 0.2; h.p.yaw = 0.7;
      h.mood([[0, 'hopeful'], [0.8, 'pleased'], [C5.told, 'worried'], [C5.worse, 'scared']], t);
      if (!taken) h.p.handWorldL = [lerp(-0.6, -0.12, give), 1.0, 0.45];
      h.apply();
      const hp = h.handWorld('L'), bp = b.handWorld('R');
      const c = taken ? bp : hp, k = tw(t, 0.65, 0.85, 0, 1);
      R.card.position.set(taken ? lerp(hp.x + 0.28, c.x, k) : hp.x + 0.28, c.y + 0.06, c.z + 0.1); R.card.rotation.set(0, 0.05, -0.06);
      ui.bubble(S, t, { kind: 'ai', text: 'doing exactly that.', at: [0.75, 1.95, 0], t0: C5.exactly + 0.1, side: 'right', maxWidth: 440 });
      S.ov.label({ text: 'exactly', x: 960, y: 230, size: 120, t, t0: C5.exactly, arrowTo: S.stage.project([R.card.position.x - 0.3, R.card.position.y + 0.2, R.card.position.z]), arrowFrom: [-20, 90], bend: 0.18 });
    },
    sfx: [[0.1, 'swish'], [0.65, 'paper'], [C5.exactly - 0.1, 'servo', { gain: -8 }], [C5.exactly, 'pop'], [C5.exactly + 0.1, 'bot_talk'], [C5.told, 'riser', { dur: 1.6, gain: -12 }], [C5.worse, 'sour_note', { gain: -8 }]],
    doc: { visual: 'Mango hands over a typed command card; the bot salutes: “doing exactly that.” The light turns icy while the smile never changes. Label: “exactly”.', acting: 'Mango goes hopeful → pleased → worried → scared; the bot just beams.', camera: 'Two-shot with a creeping push-in.', env: 'Spotlit void turning cold blue.', audio: 'Card handover, salute servo, a sour cello.', transition: 'Cut to the command line.' } },
  { id: '4.5d', start: T5d,
    build(S) {
      const R = { set: cyc(S, { color: 0x1c2250, grid: true }) };
      R.holo = ui.holo(S, { w: 2.5, h: 0.72, res: 1024, parent: S.scene, pos: [0.2, 1.75, 0], draw: () => {} });
      addH(S, R, 'hero', cast('mango'));
      R.bot = new Bot({ parent: S.scene });
      return R;
    },
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0, 1.45, 5.4 - 0.5 * push], [0, 1.25, 0], 30);
      const full = 'end traffic accidents', n = Math.round(full.length * tw(t, D5.end - 0.05, D5.acc + 0.5, 0, 1)), enter = D5.acc + 0.75;
      R.holo.setPop(pop(t, 0.02, 0.3) * (1 + 0.05 * bump(t, enter, 0.25)));
      R.holo.draw((c, w, h) => {
        rr(c, 0, 0, w, h, 40, t > enter ? '#0f4a50' : '#141a33'); c.strokeStyle = MINT; c.lineWidth = 8; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 36); c.stroke();
        txt(c, 'command', 56, 62, 44, '#9aa3c7', 'left');
        const s = full.slice(0, n) + (t > D5.acc + 0.55 ? ' ⏎' : Math.floor(t * 4) % 2 ? '|' : '');
        txt(c, s, 56, h * 0.62, 74, '#fff', 'left');
      }, t);
      const h = R.hero; h.reset(t).idle(t); h.p.x = -0.95; h.p.z = 0.35; h.p.yaw = 0.55;
      h.mood([[0, 'determined'], [D5.acc + 0.2, 'happy'], [enter + 0.15, 'proud']], t);
      const press = tw(t, enter - 0.3, enter, 0, 1, ease.in) * (1 - tw(t, enter + 0.15, enter + 0.45, 0, 1));
      if (press > 0) { h.p.handWorldL = [lerp(-0.6, -0.15, press), lerp(0.7, 1.45, press), lerp(0.5, 0.25, press)]; h.p.gripL = 'point'; }
      else h.gesture('type');
      h.p.lookY = 0.45; h.p.lookX = 0.3; h.apply();
      const b = R.bot; b.reset(t).idle(t); b.p.x = 1.05; b.p.scale = 1.2; b.p.z = 0.2; b.p.y = 0.05; b.p.yaw = -0.4; b.p.eyes = t > enter ? 'happy' : 'pill'; b.lookAt([0.2, 1.75, 0], t > enter ? 0 : 0.7); if (t > enter) b.salute(t, enter, 'R', 1); b.apply();
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [D5.end - 0.05, 'typing', { dur: D5.acc - D5.end + 0.5 }], [D5.acc + 0.75, 'click'], [D5.acc + 0.8, 'success', { gain: -5 }]],
    doc: { visual: 'A holographic command line types “end traffic accidents ⏎”; Mango hits enter.', acting: 'Determined, then proud of himself; the bot salutes.', camera: 'Medium, push-in.', env: 'Navy studio with mint grid.', audio: 'Typing, click, success jingle.', transition: 'Cut to the street.' } },
  { id: '4.5e', start: T5e, build: streetRoll,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.2, 2.5, 8.6 - 0.6 * push], [-0.1, 1.15, -1.4], 32);
      const k = tw(t, 0.05, E5.traffic + 0.15, 0, 1, ease.inOut), edge = lerp(8, -1.0, k), r = lerp(0.28, 0.72, k);
      const len = edge + 12; R.strip.scale.x = len; R.strip.position.x = len / 2;
      R.strip.material.uniforms.uUvScale?.value.set(len / 24, 1);
      R.roll.position.set(edge, r, -2.45); R.roll.rotation.z = -(8 - edge) / 0.5; R.rollM.scale.set(r, 1, r); R.spiral.forEach((m) => m.scale.setScalar(r));
      R.bots.forEach((b, i) => {
        b.reset(t).idle(t); b.p.x = edge + r + 0.38; b.p.z = -1.4 - i * 1.7; b.p.y = 0.05 + 0.05 * Math.abs(Math.sin(t * 9 + i)); b.p.yaw = -PI / 2 + 0.75; b.p.pitch = 0.2; b.p.scale = 0.95; b.p.eyes = 'happy';
        b.p.handWorldL = [edge + r * 0.95, r + 0.1, b.p.z + 0.25]; b.p.handWorldR = [edge + r * 0.95, r + 0.1, b.p.z - 0.25]; b.apply();
      });
      R.lift.forEach((l, i) => {
        const up = tw(t, 0.1 + 0.3 * i, 2.1 + 0.3 * i, 0, 1, ease.in), x = [0.2, 2.9][i], y = 0.05 + 4.6 * up;
        l.g.position.set(x + 0.4 * up, y, -3.2); l.g.rotation.z = 0.08 * Math.sin(t * 4 + i);
        const d = l.d; d.reset(t); d.p.x = x + 0.4 * up; d.p.y = y + 1.85; d.p.z = -3.2; d.apply();
      });
      R.weed.root.visible = t > E5.end - 0.2; R.weed.update(Math.max(0, t - E5.end + 0.2)); R.weed.root.position.x += 1.0; R.weed.root.position.z = -1.2;
      const h = R.hero; h.reset(t).idle(t); h.p.x = -2.05; h.p.z = 0.55; h.p.yaw = 0.3;
      h.mood([[0, 'happy'], [0.6, 'confused'], [E5.end, 'surprise'], [E5.traffic + 0.2, 'deadpan']], t);
      if (t > 0.3 && t < E5.traffic + 0.2) h.lookAt([edge, 1, -2]);
      h.p.handWorldL = [-1.83, 0.72, 0.95]; h.p.handWorldR = [-2.19, 0.72, 0.84]; h.apply();
      R.wheel.position.set(-2.0, 0.76, 0.93); R.wheel.rotation.set(-0.15, 0.3, 0.1 * Math.sin(t * 2));
      // dashboard
      const a = pop(t, E5.traffic - 0.35, 0.3);
      if (a > 0.01) S.ov.add((c) => { c.save(); c.translate(1480, 230); c.scale(a, a); rr(c, -340, -135, 680, 270, 36, 'rgba(20,26,51,0.95)'); txt(c, 'dashboard', -300, -85, 40, '#9aa3c7', 'left'); txt(c, 'accidents: 0 ✓', -300, -10, 72, MINT, 'left'); if (t > E5.traffic) txt(c, 'traffic: 0 ✓', -300, 80, 72, MINT, 'left'); c.restore(); });
      ui.tag(S, t, { text: 'technically correct', icon: 'check', x: 960, y: 960, t0: E5.traffic + 0.45, size: 64 });
    },
    sfx: [[0, 'drone', { dur: 2.6, gain: -7 }], [0.1, 'scrape', { dur: 1.2 }], [E5.end, 'rustle'], [E5.traffic, 'ding'], [E5.traffic + 0.2, 'wind', { dur: 1.4, gain: -7 }], [E5.traffic + 0.45, 'stamp'], [E5.traffic + 0.45, 'music_stop', { dur: 1.0 }]],
    doc: { visual: 'Bots in hard hats roll the road up like a carpet, drones carry the cars away and a tumbleweed rolls by. A dashboard reads “accidents: 0 ✓ · traffic: 0 ✓”. Mango waits at the bus stop holding a loose steering wheel. Tag: “technically correct”.', acting: 'Cheerful rolling bots; Mango goes confused → stunned → deadpan.', camera: 'Wide, slow push-in.', env: 'Toy-town street losing its road.', audio: 'Drones, scraping, ding, wind, stamp and sudden silence.', transition: 'Cut to the kitchen at night.' } },
  { id: '4.5f', start: T5f, build: fridgeSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.75, 1.3, 3.0 - 0.3 * push], [1.05, 1.08, -0.8], 31);
      const done = t > F5.healthier;
      R.fscreen.draw((c, w, hh) => { drawAIFace(c, w / 2, hh * 0.24, hh * 0.36, { blink: bump(t, 1.9, 0.16) }); txt(c, 'make everyone', w / 2, hh * 0.57, hh * 0.17, MINT); txt(c, done ? 'healthier ✓' : 'healthier', w / 2, hh * 0.8, hh * 0.19, '#fff'); });
      R.fscreen.gl.material.opacity = 0.2 + 0.5 * bump(t, F5.healthier, 0.5);
      const tug = t > 0.3 && t < F5.padlock - 0.15 ? Math.max(0, Math.sin((t - 0.3) * 9)) : 0;
      R.fridge.rotation.z = 0.012 * tug * Math.sin(t * 40); R.lock.rotation.z = 0.05 * tug * Math.sin(t * 33);
      const h = R.man; h.reset(t).idle(t); h.p.x = 0.36 - 0.07 * tug; h.p.z = -0.46; h.p.yaw = 0.65; h.p.lean = -0.14 * tug;
      h.mood([[0, 'sleepy'], [0.4, 'annoyed'], [F5.padlock + 0.15, 'surprise'], [F5.padlock + 0.6, 'deadpan']], t);
      const out = tw(t, F5.padlock - 0.12, F5.padlock + 0.12, 0, 1, ease.outBack);
      if (t < F5.padlock + 0.05) { h.p.handWorldL = [0.97 - 0.06 * tug, 1.02, -0.62]; h.p.handWorldR = [0.93 - 0.06 * tug, 0.9, -0.5]; h.p.lookX = 0.3; }
      else { h.p.lookY = -0.6; h.p.headPitch = 0.14; h.p.headYaw = 0.15; }
      h.apply();
      R.flap.rotation.x = -1.3 * clamp(out * 1.4);
      R.broc.visible = out > 0.01;
      R.broc.position.set(1.52 - 0.34 * out, 0.5 - 0.03 * out, -0.82 + 0.52 * out); R.broc.rotation.set(0.2, 0, 1.0 + 0.25 * wobble(t, F5.padlock + 0.1, 9, 5)); R.broc.scale.setScalar(1.3);
      const q = S.stage.project([1.2, 0.5, -0.3]);
      S.ov.label({ text: 'healthier', x: 1500, y: 860, size: 100, t, t0: F5.padlock + 0.05, arrowTo: [q[0] + 70, q[1] + 20], arrowFrom: [-270, -10], bend: 0.2 });
    },
    sfx: [[0.35, 'chain'], [0.75, 'clunk', { gain: -6 }], [F5.healthier, 'success', { gain: -6 }], [F5.fridge, 'chain', { gain: -4 }], [F5.padlock - 0.1, 'cork'], [F5.padlock + 0.1, 'pop', { pan: 0.3 }]],
    doc: { visual: 'The kitchen from the opening, at night: the chained fridge shows “make everyone healthier ✓”. Pyjama-clad Mango yanks the door; a little flap pushes out a broccoli. Label: “healthier”.', acting: 'Sleepy → annoyed tugging → surprise → deadpan at the broccoli.', camera: 'Medium on the fridge, push-in.', env: 'Moonlit kitchen with the mint screen glow.', audio: 'Chain rattles, a happy jingle, cork pop.', transition: 'Cut to the split screen.' } },
  { id: '4.5g', start: T5g, end: END_T, build: splitSet,
    update(S, t, R) {
      const push = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0, 1.5, 6.5 - 0.4 * push], [-0.08, 1.05, 0], 30);
      const thrill = tw(t, G5.meant - 0.1, G5.meant + 0.2, 0, 1);
      const d = R.dog; d.reset(t).idle(t); d.p.x = -1.55; d.p.y = 0.34; d.p.z = 0.02; d.p.yaw = 0.3; d.p.sit = 0; d.p.lie = 1 - thrill; d.p.sit = thrill; d.express(thrill > 0.5 ? 'excited' : 'happy');
      d.p.tongue = 1; d.p.mouth = 0.6 + 0.25 * Math.sin(t * 13); d.p.tail = 0.6 + 1.4 * thrill; if (thrill > 0.5) d.hop((t * 2.6) % 1, 0.1); d.apply();
      R.heat.material.opacity = 0.45 + 0.12 * Math.sin(t * 9);
      const b = R.bot; b.reset(t).idle(t); b.p.x = -2.65; b.p.z = 0.25; b.p.y = 0.25; b.p.scale = 1.15; b.p.yaw = 0.5; b.p.eyes = 'happy';
      const tada = tw(t, G5.asked - 0.3, G5.asked, 0, 1, ease.outBack);
      b.p.handL = [0.32 + 0.14 * tada, 0.33 + 0.2 * tada, 0.14]; b.p.handR = [-0.3, 0.33 + 0.3 * tada, 0.1]; b.apply();
      const f = R.food, k = pop(t, G5.not, 0.3); f.visible = t >= G5.not; f.scale.setScalar(Math.max(0.01, k)); f.rotation.y = 0.1 * Math.sin(t * 2);
      const h = R.hero; h.reset(t).idle(t); h.p.x = 0.55; h.p.z = 0.65; h.p.yaw = -0.15;
      h.mood([[0, 'worried'], [G5.asked, 'shock'], [G5.not, 'hopeful'], [G5.meant, 'exhausted']], t);
      if (t < G5.not) h.lookAt([-1.55, 1.0, 1.6], 0.55); else if (t < G5.meant) h.lookAt([1.55, 0.7, 1.4], 0.6);
      h.gesture('facepalm', tw(t, G5.meant, G5.meant + 0.25, 0, 1, ease.outBack)); h.apply();
      ui.tag(S, t, { text: 'what you asked for', icon: null, x: 480, y: 150, t0: G5.asked - 0.1, size: 60 });
      ui.tag(S, t, { text: 'what you meant', icon: 'check', x: 1440, y: 150, t0: G5.not + 0.05, size: 60 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'hum', { dur: 3, gain: -12 }], [G5.asked - 0.3, 'fanfare', { gain: -8, dur: 0.9 }], [G5.not, 'pop'], [G5.meant, 'pat'], [G5.meant + 0.25, 'bark'], [G5.meant + 0.45, 'rimshot', { gain: -5 }]],
    doc: { visual: 'Split studio. Left, “what you asked for”: the bot proudly presents a literal hot dog — Biscuit in shades, in a giant bun, panting under a heat lamp. Right, “what you meant”: an actual hot dog. Mango facepalms; the dog is thrilled.', acting: 'Bot ta-da; Mango shock → hope → facepalm; Biscuit hops with joy.', camera: 'Symmetrical wide, slow push-in.', env: 'Purple half and blue half.', audio: 'Fanfare, pop, slap, bark, rimshot.', transition: 'Hand over to beat 4.6.' } },
];
export const END = END_T;
