// SECTION 8 (first half) · beats 8.1 – 8.4 · rewind to the first morning, the night before, it was handed over
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, glow, W, H } from '../engine/core.js';
import { at, bs, section } from '../engine/timeline.js';
import { drawAIFace, FONT } from '../engine/overlay.js';
import { cast } from '../engine/cast.js';
import { Bot } from '../engine/bot.js';
import * as ui from '../engine/ui.js';
import * as props from '../engine/props.js';
import * as N from '../engine/nature.js';
import { shelf } from '../engine/rooms.js';
import { voidStage } from '../engine/stages.js';
import { opening, bedroom, kitchen, kitchenAfterF, screenFace, steam, eyesBuild, eyesFrame } from './s1.js';

const PI = Math.PI, MINT = '#63f5e1', NAVY = '#141a33';
const START = section(8).sting.end, END_T = bs('8.5') - 0.3;

const T1a = START, T1b = at('8.1', 'The bed') - 0.1, T1b2 = at('8.1', 'The coffee') - 0.1, T1b3 = at('8.1', 'The fridge') - 0.1, T1c = at('8.1', 'I said') - 0.12, T1d = at('8.1', 'Well') - 0.1;
const T2a = at('8.2', 'Enable') - 0.14, T2b = at('8.2', 'Let') - 0.12, T2c = at('8.2', 'Allow') - 0.12, T2d = at('8.2', 'Accept') - 0.14, T2d2 = at('8.2', 'all', 1, 'e') - 0.05, T2e = at('8.2', 'read') - 0.1;
const T3a = bs('8.3') - 0.12, T3b = at('8.3', 'world', 1, 'e') + 0.12, T3c = at('8.3', 'It was') - 0.12, T3d = at('8.3', 'One') + 0.2;
const T4a = bs('8.4') - 0.15, T4b = at('8.4', 'Not') - 0.2, T4c = at('8.4', 'How') - 0.12;

// ───────── shared 2-D bits ─────────
const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
/** white photo border: the frame is a still */
const freeze = (S) => S.ov.add((c) => { c.strokeStyle = '#fdfaf3'; c.lineWidth = 56; c.strokeRect(28, 28, W - 56, H - 56); });
const flashCut = (S, t) => ui.flash(S, t, 0, 0.28, '#ffffff');

function icon(c, name, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineJoin = 'round'; c.lineCap = 'round'; c.fillStyle = MINT; c.strokeStyle = MINT; c.lineWidth = 9;
  if (name === 'bed') { rrect(c, -50, 4, 100, 24, 6); c.fill(); c.fillRect(-50, -34, 11, 76); c.fillRect(39, -6, 11, 48); c.fillStyle = '#fff'; rrect(c, -34, -16, 28, 18, 8); c.fill(); rrect(c, -4, -10, 46, 14, 5); c.fill(); }
  else if (name === 'mail') { rrect(c, -50, -32, 100, 68, 8); c.stroke(); c.beginPath(); c.moveTo(-48, -28); c.lineTo(0, 8); c.lineTo(48, -28); c.stroke(); }
  else { rrect(c, -30, -50, 60, 100, 12); c.stroke(); c.beginPath(); c.moveTo(-30, -8); c.lineTo(30, -8); c.moveTo(-16, -32); c.lineTo(-16, -20); c.moveTo(-16, 8); c.lineTo(-16, 28); c.stroke(); }
  c.restore();
}
/** the big permission pop-up; centre (x, y) */
export function popup(S, o) {
  const { x, y, k = 1 } = o; if (k <= 0.01) return;
  S.ov.add((c) => { c.save(); c.translate(x, y); c.scale(k, k); c.rotate(o.rot ?? -0.015); paintCard(c, o); c.restore(); });
}
function paintCard(c, o) {
    const { w = 860, h = 600, press = 0, done = false, lines, btn, ic } = o;
    c.shadowColor = 'rgba(99,245,225,0.55)'; c.shadowBlur = 46; c.fillStyle = '#1b2140'; rrect(c, -w / 2, -h / 2, w, h, 54); c.fill(); c.shadowBlur = 0;
    c.strokeStyle = MINT; c.lineWidth = 10; rrect(c, -w / 2, -h / 2, w, h, 54); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (ic) icon(c, ic, 0, -h / 2 + 108, 118); else drawAIFace(c, 0, -h / 2 + 108, 150, {});
    c.fillStyle = '#fff'; c.font = `900 ${o.size ?? 76}px ${FONT}`; lines.forEach((l, i) => c.fillText(l, 0, -h / 2 + 232 + i * 90));
    const bw = w * 0.62 * (1 - 0.08 * press), bh = 124 * (1 - 0.08 * press), by = h / 2 - 100;
    c.fillStyle = done ? '#eafffb' : MINT; rrect(c, -bw / 2, by - bh / 2, bw, bh, bh / 2); c.fill();
    c.fillStyle = NAVY; c.font = `900 70px ${FONT}`; c.fillText(done ? btn + ' ✓' : btn, 0, by + 3);
}
/** a big sleepy cartoon thumb that comes up from below and lands on (x, y) at time t0 */
export function thumb(S, t, x, y, t0) {
  const k = kf(t, [[t0 - 0.55, 0], [t0 - 0.2, 0.82, ease.out], [t0, 1, ease.in], [t0 + 0.18, 1], [t0 + 0.6, 0, ease.in]]);
  if (k <= 0.001) return;
  S.ov.add((c) => {
    c.save(); c.translate(x + (1 - k) * 240, y + 30 + (1 - k) * 560); c.rotate(-0.42);
    c.fillStyle = '#ff9a3d'; c.strokeStyle = '#8a3f14'; c.lineWidth = 9;
    rrect(c, -62, -40, 124, 520, 62); c.fill(); c.stroke();
    c.fillStyle = '#ffd0a0'; rrect(c, -36, -24, 72, 92, 34); c.fill();
    c.strokeStyle = 'rgba(138,63,20,0.6)'; c.lineWidth = 7; c.beginPath(); c.arc(0, 176, 44, 0.2 * PI, 0.8 * PI); c.stroke();
    c.restore();
  });
  const u = (t - t0) / 0.4;
  if (u > 0 && u < 1) S.ov.add((c) => { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = '#fff'; c.lineWidth = 14 * (1 - u) + 2; c.beginPath(); c.arc(x, y, 40 + 150 * ease.out(u), 0, 7); c.stroke(); c.restore(); });
}
function zzz(S, t, x, y, on = 1) {
  S.ov.add((c) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(ph * PI) * on; c.fillStyle = '#fff'; c.font = `900 ${50 + ph * 60}px ${FONT}`; c.textAlign = 'center'; c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 12; c.fillText('z', x + ph * 130 + Math.sin(ph * 9) * 14, y - ph * 180); c.restore(); } });
}

// ───────── 8.1 ─────────
function replay(id) { return { build: (S) => opening[id].build(S), run: (S, tl, R) => opening[id].update(S, tl, R) }; }
const bedRe = replay('C_bed'), fridgeRe = replay('F_fridge');
const DA = T1b - T1a;

function coffeeStill(S, t, R) {
  const h = R.hero, push = tw(t, 0, S.dur, 0, 1, ease.out);
  R.laptop.visible = false;
  S.stage.cam([0.22, 1.13, 2.45 - 0.14 * push], [-0.14, 0.95, -0.4], 30);
  screenFace(R.cscreen, 2, { size: 0.8 }); screenFace(R.fscreen, 2, {});
  h.reset(1).idle(1); h.p.x = 0; h.p.z = -0.4; h.p.yaw = 0.12; h.express('pleased'); h.p.blink = 0.62; h.p.headPitch = 0.06; h.apply();
  const m = h.headWorld(0, -0.33, 0.5); R.mug.position.set(m.x + 0.01, m.y - 0.14, m.z + 0.02); R.mug.rotation.set(0, 0, 0); R.mug.scale.setScalar(1.45);
  h.p.handWorldL = [m.x + 0.17, m.y - 0.06, m.z - 0.02]; h.p.handWorldR = [m.x - 0.16, m.y - 0.04, m.z - 0.02]; h.p.elbowL = [1, -0.8, 0]; h.p.elbowR = [-1, -0.8, 0]; h.apply();
  steam(R, 0.55, 1.5);
  return m;
}
/** kitchen exactly as the opening leaves it, Mango holding the broccoli and looking at us */
const HOLD = [-0.02, 0.86, 0.2];
function brocStill(R) {
  const h = R.hero; R.toast.visible = false;
  screenFace(R.cscreen, 2, { size: 0.8 }); screenFace(R.fscreen, 2, { text: 'DIET\nMODE', size: 0.5 }); steam(R, 0, 0);
  h.reset(1).idle(1, 0.5); h.p.x = 0.42; h.p.z = -0.12; h.p.yaw = 0.1; h.express('deadpan'); h.p.blink = 0;
  h.p.handWorldR = [HOLD[0], HOLD[1] - 0.12, HOLD[2]]; h.p.elbowR = [-1, -0.6, 0]; h.apply();
  R.broc.position.set(...HOLD); R.broc.rotation.set(0.1, 0, -0.15);
}

// ── the night bedroom ──
function nightSky(c, w, hh, u) {                        // u: 0 = morning, 1 = night (the sun goes back down)
  const mixc = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], clamp(k)))).join(',')})`;
  const g = c.createLinearGradient(0, 0, 0, hh);
  g.addColorStop(0, mixc([106, 141, 255], [10, 14, 44], u * 1.3)); g.addColorStop(0.6, mixc([255, 179, 138], [26, 34, 92], (u - 0.25) * 1.5)); g.addColorStop(1, mixc([255, 243, 176], [44, 52, 116], (u - 0.35) * 1.6));
  c.fillStyle = g; c.fillRect(0, 0, w, hh);
  c.fillStyle = '#ffe36a'; c.beginPath(); c.arc(w * 0.62, hh * (0.3 + 1.0 * clamp(u / 0.8)), 36, 0, 7); c.fill();
  c.globalAlpha = clamp((u - 0.65) / 0.3);
  for (let i = 0; i < 40; i++) { c.fillStyle = '#fff'; c.beginPath(); c.arc(hash(i * 3.1) * w, hash(i * 7.7) * hh * 0.8, 1.5 + 2 * hash(i), 0, 7); c.fill(); }
  c.fillStyle = '#fff4cf'; c.beginPath(); c.arc(w * 0.3, hh * (0.3 + 0.6 * clamp((1 - u) * 3)), 30, 0, 7); c.fill();
  c.fillStyle = mixc([26, 34, 92], [10, 14, 44], u); c.beginPath(); c.arc(w * 0.3 + 15, hh * (0.3 + 0.6 * clamp((1 - u) * 3)) - 9, 27, 0, 7); c.fill();
  c.globalAlpha = 1;
}
function dial(c, w, hh, hours) {
  const r = w / 2; c.fillStyle = '#fff6e2'; c.beginPath(); c.arc(r, r, r, 0, 7); c.fill();
  c.fillStyle = '#3b2a2a'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.beginPath(); c.arc(r + Math.sin(a) * r * 0.82, r - Math.cos(a) * r * 0.82, i % 3 ? 4 : 8, 0, 7); c.fill(); }
  c.lineCap = 'round';
  const hand = (a, len, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(r, r); c.lineTo(r + Math.sin(a) * r * len, r - Math.cos(a) * r * len); c.stroke(); };
  hand(hours / 12 * PI * 2, 0.46, w * 0.06, '#3b2a2a'); hand(hours * PI * 2, 0.72, w * 0.035, '#e8453c');
  c.fillStyle = '#3b2a2a'; c.beginPath(); c.arc(r, r, w * 0.045, 0, 7); c.fill();
}
function nightBed(S, o = {}) {
  const R = bedroom(S), sc = S.scene;
  S.stage.light([0.15, 0.55, 0.85], [0.3, 0.7, -0.3], 4);
  R.bubble.visible = false;
  R.glows = []; sc.traverse((n) => { if (n.isSprite && Math.abs(n.scale.x - 4.2) < 0.01) R.glows.push(n); });
  R.skyT = canvasTex(256, 256, null, { dynamic: true });
  const win = group({ parent: sc, pos: [-2.05, 1.85, -1.78] });
  mesh(geo.plane(1.25, 1.25), toon(0xffffff, { map: R.skyT.tex, flat: 1, rim: 0 }), { parent: win, pos: [0, 0, 0.02], cast: false });
  R.moonGlow = glow(0x8fa8ff, 2.6, 0, { parent: win, pos: [0, 0, 0.3] });
  const cl = group({ parent: sc, pos: [-0.72, 1.72, -1.76] });
  mesh(geo.cyl(0.33, 0.33, 0.05, 40), toon(0xe8453c), { parent: cl, rot: [PI / 2, 0, 0] });
  R.wall = canvasTex(256, 256, null, { dynamic: true });
  mesh(geo.circle(0.29, 40), toon(0xffffff, { map: R.wall.tex, flat: 0.75, rim: 0 }), { parent: cl, pos: [0, 0, 0.03], cast: false });
  R.wallClock = cl;
  const ph = R.phone = group({ parent: sc });
  mesh(geo.rbox(0.25, 0.4, 0.04, 0.035), toon(0x2a2d45, { spec: 0.5 }), { parent: ph });
  mesh(geo.plane(0.21, 0.35), toon(0xdffcf6, { flat: 1, rim: 0 }), { parent: ph, pos: [0, 0, -0.022], rot: [0, PI, 0], cast: false });
  mesh(geo.circle(0.025, 14), toon(0x63f5e1, { flat: 1, rim: 0 }), { parent: ph, pos: [0.06, 0.13, 0.022], cast: false });
  R.phGlow = glow(0x8ffbe8, 1.0, 0.3, { parent: sc });
  if (o.door) {
    const d = group({ parent: sc, pos: [2.9, 0, -1.79] }), fr = toon(0xf3efe6);
    mesh(geo.plane(0.86, 1.8), toon(0x0b0d1c, { flat: 1, rim: 0 }), { parent: d, pos: [0, 0.9, 0.005], cast: false });
    R.hall = mesh(geo.plane(0.86, 1.8), toon(0x2fb8a8, { flat: 1, rim: 0, transparent: true, opacity: 0 }), { parent: d, pos: [0, 0.9, 0.01], cast: false });
    for (const [x, y, w, h] of [[-0.47, 0.92, 0.09, 1.86], [0.47, 0.92, 0.09, 1.86], [0, 1.83, 1.03, 0.09]]) mesh(geo.rbox(w, h, 0.08, 0.02), fr, { parent: d, pos: [x, y, 0.04] });
    R.hallGlow = glow(0x63f5e1, 2.3, 0, { parent: d, pos: [0, 0.8, 0.15] });
    // a tiny far screen down the hall, toward the kitchen
    R.far = mesh(geo.rbox(0.24, 0.18, 0.02, 0.01), toon(0xeafffb, { flat: 1, rim: 0 }), { parent: d, pos: [0.08, 1.15, 0.022], cast: false });
    R.farGlow = glow(0xbffff2, 0.8, 0, { parent: d, pos: [0.08, 1.15, 0.1] });
    R.lampGlow = glow(0xffe9a0, 1.5, 0, { parent: sc, pos: [1.35, 0.92, -1.25] });
    R.panel.g.scale.setScalar(1.7); R.panel.g.position.z = 1.12;
  }
  return R;
}
/** night lighting + window + clocks. u: 0 morning … 1 night; hours = what the hands show */
function nightAir(S, R, u, hours = 23) {
  const m = (a, b) => (Math.round(lerp(a >> 16, b >> 16, u)) << 16) | (Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, u)) << 8) | Math.round(lerp(a & 255, b & 255, u));
  S.stage.look({ lightCol: m(0xfff0dc, 0xbccaf2), shadeCol: m(0xb9a9e6, 0x2e3478), skyCol: m(0xfff4e0, 0x3a4a9a), groundCol: m(0xe6d3c8, 0x1c2048), rimCol: m(0xffc98f, 0x63f5e1), rim: 0.34 + 0.2 * u, fogNear: 80, fogFar: 200 });
  R.skyT.redraw((c, w, h) => nightSky(c, w, h, u));
  R.glows.forEach((g) => { g.material.opacity = 0.5 * (1 - u); }); R.moonGlow.material.opacity = 0.22 * u;
  R.wall.redraw((c, w, h) => dial(c, w, h, hours)); R.clockFace.redraw((c, w, h) => dial(c, w, h, hours));
}
/** Mango propped up in bed (slump 0) … flat on his back (slump 1) */
function inBed(R, t, slump = 0, o = {}) {
  const h = R.hero; R.hinge.rotation.x = 0; R.blanket.visible = true; R.heap.visible = false;
  R.pillow.position.set(0, 0.36, -1.86 + 0.2 * slump); R.pillow.rotation.x = 1.15 * (1 - slump);
  h.reset(t).idle(t, 0.35);
  h.p.x = 0; h.p.y = lerp(0.34, 0.7, slump); h.p.z = lerp(-0.45, 0.48, slump); h.p.pitch = lerp(-0.28, -1.38, slump); h.p.yaw = 0;
  h.showLegs(false); R.bump.scale.set(0.62, 0.15, 0.62);
  if (o.face) o.face(h);
  h.p.handWorldL = [0.3, 0.64, lerp(-0.25, 0.1, slump)]; h.p.handWorldR = [-0.3, 0.64, lerp(-0.25, 0.1, slump)]; h.apply();
}
/** the phone in both hands below his chin; k = how far it has fallen onto his face */
function holdPhone(R, t, o = {}) {
  const h = R.hero, p = h.headWorld(0.02, -0.56, 0.52), lift = o.lift ?? 0;
  const P = [p.x, p.y + lift, p.z];
  h.p.handWorldL = [P[0] + 0.15, P[1] - 0.04, P[2]]; h.p.handWorldR = [P[0] - 0.15, P[1] - 0.04, P[2]]; h.p.elbowL = [1, -0.8, 0]; h.p.elbowR = [-1, -0.8, 0]; h.apply();
  R.phone.position.set(...P); R.phone.rotation.set(-0.45, 0, 0.04);
  const g = h.headWorld(0, -0.2, 0.55); R.phGlow.position.set(lerp(P[0], g.x, 0.6), lerp(P[1], g.y, 0.6), lerp(P[2], g.z, 0.6));
  R.phGlow.material.opacity = 0.2 + 0.02 * Math.sin(t * 7);
}

// shot-local cue times
const D = { sink: 0.12, night: at('8.1', 'night') - T1d, before: at('8.1', 'before') - T1d };
const Y = { a: at('8.2', 'Yes') - T2a, b: at('8.2', 'Sure') - T2b, c: at('8.2', 'Okay') - T2c };
const DD = { fall: 0.16, land: 0.42 };

/** pop-up shots: Mango on the left, the big card on the right */
function askCam(S, t, o = {}) {
  const k = tw(t, 0, S.dur, 0, 1, ease.out);
  const p = o.pos ?? [0.1, 1.5, 2.6], q = o.look ?? [0.52, 1.17, -0.6];
  S.stage.cam([p[0] + (q[0] - p[0]) * 0.07 * k, p[1] + (q[1] - p[1]) * 0.07 * k, p[2] + (q[2] - p[2]) * 0.07 * k], q, 30);
}
const CARD = { x: 1335, y: 470 }, BTN = { x: 1335, y: 470 + 200 };

// ── the scroll of terms ──
const PATH = [[[0.14, 1.0, -0.2], [0.8, 0.6, 0.2]], [[0.8, 0.6, 0.2], [1.0, 0.04, 0.75]], [[1.0, 0.035, 0.75], [1.22, 0.035, 1.7]], [[1.05, 0.06, 1.7], [3.03, 0.06, 1.29]], [[3.12, 0.045, 1.3], [2.85, 0.045, -1.75]]];
const WORDS = [null, null, null, '…including the fridge.', '…and mondays.'];
function addScroll(S, R) {
  const up = [0, 1, 0];
  R.scroll = PATH.map(([a, b], i) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(...d), wd = i < 2 ? 0.3 : 0.5;
    const tex = canvasTex(Math.min(1024, Math.round(len * 420)), Math.round(wd * 420), (c, w, h) => {
      c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#9b93b8';
      const txt = WORDS[i];
      for (let y = 18; y < h - 10; y += 26) { if (txt && y > h * 0.2 && y < h * 0.74) continue; for (let x = 20; x < w - 30;) { const l = 20 + 70 * hash(x + y * 3.3 + i); c.fillRect(x, y, Math.min(l, w - 20 - x), 8); x += l + 14; } }
      if (txt) { if (i === 4) { c.translate(w, h); c.rotate(PI); } let fs = h * 0.34; c.font = `900 ${fs}px ${FONT}`; fs *= Math.min(1, (w * 0.92) / c.measureText(txt).width); c.font = `900 ${fs}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1d1a3a'; c.fillText(txt, w / 2, h * 0.47); }
    });
    // local +X runs along the segment, +Y is the text's top
    const x = [d[0] / len, d[1] / len, d[2] / len];
    let z = i === 0 ? [0, 0.8, 0.6] : i === 1 ? [0.85, 0.3, 0.3] : up;
    const dot = x[0] * z[0] + x[1] * z[1] + x[2] * z[2]; z = z.map((v, k) => v - dot * x[k]); const zl = Math.hypot(...z); z = z.map((v) => v / zl);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    const g = group({ parent: S.scene, pos: a });
    const m = g.matrix; m.set(x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, 0, 0, 0, 1); g.quaternion.setFromRotationMatrix(m);
    const strip = mesh(geo.plane(1, wd), toon(0xffffff, { map: tex.tex, flat: 0.75, rim: 0, side: 2 }), { parent: g, cast: false });
    const roll = mesh(geo.cyl(0.055, 0.055, wd + 0.08, 16), toon(0xfff1d0, { flat: 0.6 }), { parent: g });
    return { g, strip, roll, len };
  });
  R.total = R.scroll.reduce((s, p) => s + p.len, 0);
}
/** u 0..1: how far it has unrolled */
function unroll(R, u) {
  let left = clamp(u) * R.total;
  R.scroll.forEach((p, i) => {
    const l = clamp(left, 0, p.len), k = l / p.len; left -= p.len;
    p.g.visible = l > 0.001;
    p.strip.scale.x = Math.max(0.001, l); p.strip.position.x = l / 2;
    const map = p.strip.material.uniforms.map || p.strip.material.uniforms.uMap;
    if (map && map.value) map.value.repeat.x = 1;
    p.strip.visible = l > 0.001; p.roll.visible = (k < 0.999 && l > 0.001) || (i === 4 && u >= 1);
    p.roll.position.set(l, 0, 0.04);
  });
}

// ───────── 8.3 ─────────
function title(S, t, o) {
  const push = 1 + 0.045 * tw(t, 0, o.dur, 0, 1, ease.out);
  S.ov.add((c) => {
    const g = c.createRadialGradient(W / 2, H * 0.45, 100, W / 2, H * 0.45, 1200); g.addColorStop(0, '#2c3778'); g.addColorStop(1, '#0d1130'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { c.save(); c.globalAlpha = 0.07; drawAIFace(c, (hash(i * 3.3) * W + t * 14) % W, hash(i * 9.1) * H, 30 + 34 * hash(i), {}); c.restore(); }
    c.save(); c.translate(W / 2, H / 2); c.scale(push, push); c.translate(-W / 2, -H / 2);
    const fs = 150, Ys = [255, 610, 800]; c.font = `900 ${fs}px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
    const sp = c.measureText(' ').width * 1.1;
    let n = 0, ai = null, over = null;
    ['what happens when', 'AI takes over', 'the world?'].forEach((line, li) => {
      const ws = line.split(' '), wd = ws.map((w) => c.measureText(w).width); let x = W / 2 - (wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1)) / 2;
      if (li === 1) { ai = x; over = [x + wd[0] + sp, x + wd[0] + sp + wd[1] + sp + wd[2]]; }
      ws.forEach((w, i) => {
        const k = o.pop ? clamp((t - 0.04 - n * 0.075) / 0.24) : 1; n++;
        if (k > 0) { const s = ease.outBack(k); c.save(); c.translate(x + wd[i] / 2, Ys[li]); c.scale(s, s); c.textAlign = 'center'; c.globalAlpha = clamp(k * 3) * (li === 1 && i > 0 ? 1 - 0.4 * o.strike : 1);
          c.lineWidth = 16; c.strokeStyle = '#0a0d24'; c.strokeText(w, 0, 0); c.fillStyle = '#fff'; c.fillText(w, 0, 0); c.restore(); }
        x += wd[i] + sp;
      });
    });
    c.lineCap = 'round';
    if (o.strike > 0) {                                    // two quick marker strokes through "takes over"
      c.strokeStyle = '#ff4a3d'; c.lineWidth = 24;
      [[0, 14, -12], [1, -16, 20]].forEach(([i, y0, y1]) => { const k = clamp(o.strike * 2 - i); if (k <= 0) return; const a = over[0] - 20, b = over[1] + 24; c.beginPath(); c.moveTo(a, Ys[1] + y0); c.quadraticCurveTo(lerp(a, b, k * 0.5), Ys[1] + (y0 + y1) / 2 - 10, lerp(a, b, k), Ys[1] + lerp(y0, y1, k)); c.stroke(); });
    }
    if (o.write > 0) {                                     // the correction, squeezed in before "AI"
      const cx = ai - 14, ty = 440, k = clamp((o.write - 0.2) / 0.8);
      c.strokeStyle = MINT; c.lineWidth = 17; const a = clamp(o.write / 0.2);
      c.beginPath(); c.moveTo(cx - 46, Ys[1] + 66); c.lineTo(lerp(cx - 46, cx, clamp(a * 2)), lerp(Ys[1] + 66, Ys[1] - 6, clamp(a * 2))); if (a > 0.5) c.lineTo(lerp(cx, cx + 46, a * 2 - 1), lerp(Ys[1] - 6, Ys[1] + 66, a * 2 - 1)); c.stroke();
      c.font = `italic 900 160px ${FONT}`; const tw2 = c.measureText('we hand').width;
      c.save(); c.translate(cx - 30, ty); c.rotate(-0.05); c.beginPath(); c.rect(-40, -130, (tw2 + 80) * k, 260); c.clip(); c.lineWidth = 18; c.strokeStyle = '#0a0d24'; c.strokeText('we hand', 0, 0); c.fillStyle = MINT; c.fillText('we hand', 0, 0); c.restore();
    }
    c.restore();
  });
}

function ceremony(S) {
  const R = { set: voidStage(S, {}), hero: cast('mango'), bot: new Bot({ parent: S.scene, pos: [0.75, 0, 0] }) }; S.scene.add(R.hero.root);
  R.cush = group({ parent: S.scene }); R.cush.add(props.thronePillow({ scale: 0.8 }));
  R.key = props.goldKey({ parent: R.cush, scale: 0.85, pos: [0.02, 0.18, 0.04], rot: [-0.9, 0, 0] });
  R.keyGlow = glow(0xffd86b, 0.9, 0.4, { parent: R.cush, pos: [0, 0.2, 0.05] });
  R.rug = mesh(geo.rbox(2.9, 0.03, 0.8, 0.01), toon(0xb8323c, { rim: 0 }), { parent: S.scene, pos: [0, 0.015, 0], cast: false });
  return R;
}
const C3 = { pop: at('8.3', 'handed') - T3c - 0.05, tap: at('8.3', 'over', 2, 'e') - T3c - 0.05 };

// ── the planet of yeses ──
function smileyPts() {                                     // the first lights, picked on the smiley itself
  return [[26, -16], [26, 16], [-18, -26], [-24, 12], [16, -15], [-22, -10], [34, 15], [-12, 31], [-26, 1], [-12, -31]];
}
const E3 = { n: at('8.3', 'yes') - T3d };
const lightT = (i) => 0.12 + 1.9 * (1 - Math.pow(0.76, i)) / (1 - Math.pow(0.76, 10));   // faster and faster

// ───────── 8.4 ─────────
const C4 = { shut: at('8.4', 'paying') - T4c + 0.1, open: at('8.4', 'attention') - T4c - 0.06 };
function hatchIcon(c, x, y, r) {
  c.save(); c.translate(x, y); c.scale(r / 100, r / 100);
  c.fillStyle = '#ffd166'; rrect(c, -80, -62, 160, 124, 16); c.fill(); c.fillStyle = '#3a3a48';
  for (let i = -3; i < 4; i++) for (const yy of [-62, 46]) { c.beginPath(); c.moveTo(i * 40, yy + 16); c.lineTo(i * 40 + 18, yy + 16); c.lineTo(i * 40 + 30, yy); c.lineTo(i * 40 + 12, yy); c.fill(); }
  c.fillStyle = '#1d1420'; c.font = `900 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('how it', 0, -22); c.fillText('works', 0, 12);
  c.strokeStyle = '#3a3a48'; c.lineWidth = 9; c.beginPath(); c.arc(0, 34, 12, 0, 7); c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 3.5;                // cobwebs in the corners
  for (const [ox, oy, a0] of [[-84, -66, 0], [84, -66, PI / 2], [84, 66, PI]]) { for (let i = 0; i <= 3; i++) { const a = a0 + i * PI / 6; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + Math.cos(a) * 68, oy + Math.sin(a) * 68); c.stroke(); } for (const d of [24, 44, 62]) { c.beginPath(); c.arc(ox, oy, d, a0, a0 + PI / 2); c.stroke(); } }
  c.restore();
}
/** something drawn inside each eye (clipped to it) */
function inEyes(S, h, draw, alpha = 1) {
  for (const sd of [-1, 1]) {
    const e = S.stage.project(h.headWorld(sd * 0.158, 0.035, 0.4)), q = S.stage.project(h.headWorld(sd * 0.158 + 0.15, 0.035, 0.4)), r = Math.abs(q[0] - e[0]);
    S.ov.add((c) => { c.save(); c.globalAlpha = alpha; c.beginPath(); c.ellipse(e[0], e[1], r * 0.82, r * 0.92, 0, 0, 7); c.clip(); draw(c, e[0], e[1], r); c.restore(); });
  }
}

export const shots = [
  { id: '8.1a', start: T1a, build: bedRe.build,
    update(S, t, R) {
      const tl = kf(t, [[0, 3.1], [0.25, 2.95], [DA - 0.45, 0.5, ease.inOut], [DA, 0.1]]);
      bedRe.run(S, tl, R); R.card.visible = false; R.cardGlow.material.opacity = 0;
      ui.vhs(S, t, { label: '◀◀ rew', timecode: (x) => 7 * 3600 / 60 + 3 - x * 70 });
    },
    sfx: [[0, 'rewind', { dur: DA }], [0.5, 'slide', { pitch: 7, gain: -6 }], [1.1, 'swish']],
    doc: { visual: 'The first morning runs backwards on a worn video tape: Mango un-lands, slides back up the tilted bed and the blanket leaps back over him. “◀◀ rew” and a racing timecode.', acting: 'Superhero pose → flailing in reverse → tucked in and suspicious.', camera: 'The hook’s side view of the bed, reversed.', env: 'The opening bedroom, tape noise and scanlines.', audio: 'Chattering tape rewind, a reversed slide whistle.', transition: 'Camera flash into the first still.' } },
  { id: '8.1b', start: T1b, build: bedRe.build,
    update(S, t, R) {
      bedRe.run(S, 2.08, R); R.card.visible = false; R.cardGlow.material.opacity = 0;
      const k = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([2.9 - 0.1 * k, 2.0, 5.6 - 0.2 * k], [0, 1.25, 0.6], 30);
      freeze(S);
      S.ov.label({ text: 'the bed', x: 420, y: 270, size: 130, t, t0: 0.1, arrowTo: S.stage.project([-0.55, 1.05, 0.55]), arrowFrom: [60, 80], bend: -0.25 });
      flashCut(S, t);
    },
    sfx: [[0, 'shutter'], [0.1, 'pop', { pan: -0.4 }]],
    doc: { visual: 'Freeze-frame with a white photo border: the bed tipped like a dump truck, Mango mid-slide. Label: “the bed”.', acting: 'Frozen in alarm.', camera: 'Three-quarter still, a hair of push-in.', env: 'Bedroom at dawn.', audio: 'Camera shutter.', transition: 'Flash to the next still.' } },
  { id: '8.1b2', start: T1b2, build: (S) => kitchen(S),
    update(S, t, R) {
      const m = coffeeStill(S, t, R);
      freeze(S);
      S.ov.label({ text: 'the coffee', x: 440, y: 260, size: 130, t, t0: 0.1, arrowTo: S.stage.project([m.x - 0.13, m.y - 0.1, m.z + 0.05]), arrowFrom: [-60, 90], bend: 0.3 });
      flashCut(S, t);
    },
    sfx: [[0, 'shutter', { pitch: 2 }], [0.1, 'pop', { pan: -0.4, pitch: 2 }]],
    doc: { visual: 'Freeze-frame: Mango with the steaming blue mug right under his nose. Label: “the coffee”.', acting: 'Eyes half shut, blissful sniff.', camera: 'Close still.', env: 'Yellow kitchen.', audio: 'Camera shutter.', transition: 'Flash to the next still.' } },
  { id: '8.1b3', start: T1b3, build: fridgeRe.build,
    update(S, t, R) {
      fridgeRe.run(S, 2.3, R);
      const k = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.5, 1.15, 3.55 - 0.15 * k], [0.8, 1.08, -0.7], 30);
      freeze(S);
      S.ov.label({ text: 'the fridge', x: 440, y: 230, size: 130, t, t0: 0.1, arrowTo: S.stage.project([1.18, 1.38, -0.7]), arrowFrom: [160, 40], bend: -0.2 });
      flashCut(S, t);
    },
    sfx: [[0, 'shutter', { pitch: 4 }], [0.1, 'clunk', { gain: -5, pan: 0.3 }]],
    doc: { visual: 'Freeze-frame: the fridge wrapped in chain and golden padlock, screen “DIET MODE”, Mango recoiling. Label: “the fridge”.', acting: 'Frozen shock.', camera: 'Medium still on the fridge.', env: 'Kitchen.', audio: 'Shutter and a heavy lock.', transition: 'Cut to Mango with the broccoli.' } },
  { id: '8.1c', start: T1c, build: kitchenAfterF,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.4, 1.05, 3.6 - 0.25 * k], [0.3, 0.72, -0.2], 30);
      brocStill(R);
      freeze(S);
      const words = ['“you', 'didn’t', 'ask', 'for', 'any', 'of', 'this.”'];
      const times = ['I', 'said', 'you', 'never', 'asked', 'for', 'any'].map((_, i) => 0.14 + i * 0.19);
      const q = at('8.1', 'any') - T1c;
      S.ov.add((c) => {
        c.save(); c.translate(W / 2, 915); c.rotate(-0.018); c.font = `900 108px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'center'; c.lineJoin = 'round';
        const sp = 30, wd = words.map((w) => c.measureText(w).width), tot = wd.reduce((a, b) => a + b, 0) + sp * 6; let x = -tot / 2;
        c.fillStyle = 'rgba(12,14,34,0.72)'; rrect(c, -tot / 2 - 44, -86, tot + 88, 172, 34); c.fill();
        words.forEach((w, i) => { const u = clamp((t - times[i]) / 0.2); if (u > 0) { c.save(); c.translate(x + wd[i] / 2, 0); const s = ease.outBack(u); c.scale(s, s); c.fillStyle = '#fff'; c.fillText(w, 0, 4); c.restore(); } x += wd[i] + sp; });
        // red marker "?" scrawled over the line
        const u = clamp((t - q) / 0.42);
        if (u > 0) {
          c.translate(tot / 2 - 190, -118); c.rotate(0.16); c.scale(0.85, 0.85); c.strokeStyle = '#ff3b30'; c.lineWidth = 34; c.lineCap = 'round';
          const pts = [[-78, -92], [-60, -168], [30, -190], [92, -132], [68, -58], [8, -18], [-4, 36], [-4, 68]], n = (pts.length - 1) * clamp(u / 0.8);
          c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i <= Math.ceil(n); i++) { const f = Math.min(1, n - i + 1); c.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); } c.stroke();
          if (u > 0.85) { c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(-4, 132, 24 * ease.outBack(clamp((u - 0.85) / 0.15)), 0, 7); c.fill(); }
        }
        c.restore();
      });
      flashCut(S, t);
    },
    sfx: [[0, 'shutter', { gain: -4 }], [0.14, 'type_on'], [at('8.1', 'any') - T1c, 'scribble'], [at('8.1', 'any') - T1c + 0.36, 'pop', { pitch: -4 }]],
    doc: { visual: 'Freeze-frame of Mango holding the broccoli. The quote “you didn’t ask for any of this.” types across the frame; a red marker scrawls a big “?” over its end.', acting: 'Frozen deadpan look into the lens.', camera: 'Medium still, slight push-in.', env: 'Kitchen with the locked fridge.', audio: 'Typing ticks, marker squeak.', transition: 'The tape rewinds further.' } },
  { id: '8.1d', start: T1d, build: (S) => nightBed(S),
    update(S, t, R) {
      const u = tw(t, D.sink, D.night + 0.1, 0, 1, ease.inOut), m = tw(t, D.night - 0.45, D.before + 0.25, 0, 1, ease.inOut), push = tw(t, D.before, S.dur, 0, 1);
      nightAir(S, R, u, 7 - 8 * u);
      inBed(R, t, 0, { face: (h) => { h.express('sleepy'); h.p.lookY = -0.55; h.p.headPitch += 0.08; h.p.blink = bump(t, D.before + 0.7, 0.45); } });
      holdPhone(R, t);
      screenFace(R.panel, t, { color: '#2c6f78', glow: 0 });
      S.stage.cam([lerp(-1.7, 0.45, m), lerp(1.8, 1.65, m), lerp(1.35, 2.7, m) - 0.18 * push], [lerp(-1.72, 0.05, m), lerp(1.7, 1.08, m), lerp(-1.7, -0.6, m)], 30);
      const hrs = Math.round(8 * u);
      if (t < D.night + 0.15) ui.vhs(S, t, { label: '◀◀ rew', timecode: hrs ? `−${hrs} h` : '07:02:00' });
      const hp = S.stage.project(R.hero.headWorld(0.36, 0.2, 0.1));
      S.ov.label({ text: 'the night before', x: 1520, y: 390, size: 92, t, t0: D.before - 0.05, arrowTo: [hp[0] + 40, hp[1] + 90], arrowFrom: [-150, -70], bend: -0.25 });
    },
    sfx: [[D.sink, 'rewind', { dur: D.night }], [D.sink + 0.2, 'tick', { n: 4 }], [D.night + 0.1, 'cricket', { gain: -8 }], [D.before, 'pop'], [D.before + 0.2, 'chime', { gain: -8, pitch: -5 }]],
    doc: { visual: 'Rewinding further: in the window the sun sinks back down and the moon comes out, the wall clock’s hands spin backwards, the timecode reads “−8 h”. The camera settles on Mango propped up in bed, his sleepy face lit by the phone. Label: “the night before”.', acting: 'Heavy-lidded scrolling, one long blink.', camera: 'From window and clock, gliding to the bed.', env: 'The opening bedroom turning to night blue.', audio: 'Tape rewind, ticking, crickets.', transition: 'Cut in on the first pop-up.' } },

  // ───── 8.2 ─────
  { id: '8.2a', start: T2a, build: (S) => nightBed(S),
    update(S, t, R) {
      nightAir(S, R, 1);
      askCam(S, t);
      inBed(R, t, 0, { face: (h) => { h.mood([[0, 'sleepy'], [Y.a + 0.15, 'pleased']], t); h.p.lookY = -0.45; h.p.lookX = 0.5; h.p.headYaw = 0.12; h.p.headPitch += 0.14 * bump(t, Y.a - 0.1, 0.4); h.p.blink = 0.3; } });
      holdPhone(R, t);
      screenFace(R.panel, t, { color: '#2c6f78', glow: 0 });
      popup(S, { ...CARD, k: pop(t, 0.06, 0.3), lines: ['enable smart', 'wake-up?'], btn: 'yes', ic: 'bed', press: bump(t, Y.a - 0.02, 0.3), done: t > Y.a });
      thumb(S, t, BTN.x + 40, BTN.y + 10, Y.a);
    },
    sfx: [[0.06, 'notify'], [Y.a, 'tap'], [Y.a + 0.03, 'blip', { pitch: 4 }]],
    doc: { visual: 'A big pop-up floats beside the phone: a tiny bed icon, “enable smart wake-up?”, [yes]. A sleepy orange thumb taps it.', acting: 'Half-lidded, a little nod as he taps.', camera: 'Medium on Mango at left, card at right, slow push-in.', env: 'Night bedroom, phone glow.', audio: 'Notification, soft tap.', transition: 'Cut on the next question.' } },
  { id: '8.2b', start: T2b, build: (S) => nightBed(S),
    update(S, t, R) {
      nightAir(S, R, 1);
      askCam(S, t, { pos: [-0.55, 1.45, 2.3], look: [0.45, 1.19, -0.6] });
      const yawn = tw(t, Y.b + 0.12, Y.b + 0.4, 0, 1, ease.inOut);
      inBed(R, t, 0.04, { face: (h) => { h.express('sleepy'); h.p.lookY = -0.4; h.p.lookX = 0.45; h.p.headRoll = 0.14; h.p.headPitch -= 0.16 * yawn; h.p.blink = lerp(0.55, 1, yawn);
        h.p.open = lerp(0.04, 0.95, yawn); h.p.mwidth = lerp(h.p.mwidth, 0.55, yawn); h.p.smile *= 1 - yawn; h.p.squash += 0.04 * yawn; } });
      holdPhone(R, t, { lift: -0.2 * yawn });
      screenFace(R.panel, t, { color: '#2c6f78', glow: 0 });
      popup(S, { ...CARD, k: pop(t, 0.06, 0.3), lines: ['let your assistant', 'manage your inbox?'], size: 70, btn: 'sure', ic: 'mail', press: bump(t, Y.b - 0.02, 0.3), done: t > Y.b });
      thumb(S, t, BTN.x + 40, BTN.y + 10, Y.b);
    },
    sfx: [[0.06, 'notify', { pitch: -2 }], [Y.b, 'tap'], [Y.b + 0.03, 'blip', { pitch: 2 }], [Y.b + 0.2, 'snore', { gain: -9, pitch: 4 }]],
    doc: { visual: 'Pop-up with an envelope: “let your assistant manage your inbox?”, [sure]. The thumb taps; Mango yawns enormously.', acting: 'Eyes half closed, head lolling, huge yawn.', camera: 'Closer, from the other side.', env: 'Night bedroom.', audio: 'Notification, tap, a yawny sigh.', transition: 'Cut on the next question.' } },
  { id: '8.2c', start: T2c,
    build(S) { const R = nightBed(S); R.card = ui.holo(S, { w: 1.36, h: 0.95, res: 860, glow: true }); return R; },
    update(S, t, R) {
      nightAir(S, R, 1);
      askCam(S, t, { pos: [0.3, 1.45, 2.5], look: [0.46, 1.32, -0.6] });
      const face = (tt) => (h) => { const go = kf(tt, [[Y.c - 0.5, 0], [Y.c - 0.22, -0.2, ease.out], [Y.c, 1, ease.in], [Y.c + 0.2, 1], [Y.c + 0.55, 0.3, ease.inOut]]);
        h.express('sleepy'); h.p.blink = 1; h.p.headYaw = 0.15 + 0.55 * go; h.p.headPitch += 0.06 * go; h.p.headRoll = -0.06; h.p.lean = 0.26 * go; h.p.twist = 0.12 * go; };
      inBed(R, Y.c, 0.06, { face: face(Y.c) }); holdPhone(R, Y.c, { lift: -0.12 });
      const nose = R.hero.headWorld(0, -0.1, 0.44);
      inBed(R, t, 0.06, { face: face(t) }); holdPhone(R, t, { lift: -0.12 });
      screenFace(R.panel, t, { color: '#2c6f78', glow: 0 });
      const m = 1.36 / 860, press = bump(t, Y.c - 0.02, 0.3);
      // behind the nose, on the camera's line of sight to it, so the face stays in front of the card
      const cp = S.stage.camera.position, f = (cp.z - (nose.z - 0.26)) / (cp.z - nose.z), hit = nose.clone().sub(cp).multiplyScalar(f).add(cp);
      R.card.root.position.set(hit.x + 296 * m, hit.y + 172 * m, hit.z - 0.03 * press);
      R.card.setPop(pop(t, 0.06, 0.3));
      R.card.draw((c, w, h) => { c.fillStyle = '#1b2140'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2); c.scale(w / 860, w / 860); paintCard(c, { w: 836, h: 568, lines: ['allow kitchen', 'optimization?'], size: 64, btn: 'okay', ic: 'fridge', press, done: t > Y.c }); }, t);
      const u = (t - Y.c) / 0.45, q = S.stage.project(nose);
      if (u > 0 && u < 1) S.ov.add((c) => { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = '#fff'; c.lineWidth = 16 * (1 - u) + 2; c.beginPath(); c.arc(q[0] + 20, q[1], 40 + 150 * ease.out(u), 0, 7); c.stroke(); c.restore(); });
    },
    sfx: [[0.06, 'notify', { pitch: -4 }], [Y.c, 'tap'], [Y.c + 0.02, 'squeak', { gain: -4 }], [Y.c + 0.06, 'blip'], [Y.c + 0.4, 'snore', { gain: -8 }]],
    doc: { visual: 'Pop-up with a fridge: “allow kitchen optimization?”, [okay]. Mango leans over and presses it with his nose.', acting: 'Eyes fully shut; a little wind-up and a nose-first tap.', camera: 'Medium on face and card.', env: 'Night bedroom.', audio: 'Notification, rubbery squeak of nose on glass.', transition: 'Cut wide for the last one.' } },
  { id: '8.2d', start: T2d, build(S) { const R = nightBed(S, { door: true }); addScroll(S, R); return R; },
    update(S, t, R) {
      nightAir(S, R, 1);
      const k = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.8 - 0.1 * k, 3.5, 5.4 - 0.2 * k], [0.65, 0.5, 0.05], 36);
      inBed(R, t, tw(t, 0.1, S.dur + 0.4, 0.1, 0.6, ease.inOut), { face: (h) => { h.express('asleep'); h.p.blink = 1; h.p.headRoll = 0.15 * tw(t, 0, 0.6, 0, 1); } });
      holdPhone(R, t);
      unroll(R, tw(t, 0.04, S.dur - 0.05, 0.05, 1, ease.inOut));
      screenFace(R.panel, t, { color: '#2c6f78', glow: 0 });
      popup(S, { x: 390, y: 290, w: 800, h: 500, k: pop(t, 0.04, 0.26) * 0.68, lines: ['accept all?'], size: 96, btn: 'accept all' });
    },
    sfx: [[0.04, 'notify', { pitch: -5 }], [0.1, 'printer', { dur: 1, gain: -8 }], [0.15, 'rustle'], [0.45, 'paper', { pan: 0.4 }], [0.3, 'snore', { gain: -7 }]],
    doc: { visual: '“accept all?” pops up, and its terms unroll off the bed, across the floor and out through the door, with clauses such as “…including the fridge.” and “…and mondays.”', acting: 'Mango is already asleep, sinking into the pillow.', camera: 'High wide.', env: 'Night bedroom with an open doorway.', audio: 'Printer chatter, paper rustle, snore.', transition: 'Cut close as the phone slips.' } },
  { id: '8.2d2', start: T2d2, build(S) { const R = nightBed(S, { door: true }); addScroll(S, R); return R; },
    update(S, t, R) {
      nightAir(S, R, 1); unroll(R, 0);
      const fall = clamp((t - DD.fall) / (DD.land - DD.fall)), hit = bump(t, DD.land, 0.22);
      const k = tw(t, 0, S.dur, 0, 1, ease.out), sh = 0.02 * wobble(t, DD.land, 11, 9);
      S.stage.cam([0.45, 2.3, 1.75 - 0.15 * k], [0.02, 0.98 + sh, -0.5], 32);
      const face = (h) => { h.express('asleep'); h.p.blink = 1; h.p.headRoll = 0.1; h.p.squash -= 0.07 * hit; if (t > DD.land) { h.p.open = 0.18 + 0.12 * Math.sin((t - DD.land) * 4); h.p.mwidth = 0.45; h.p.smile = 0; } };
      inBed(R, DD.land, 0.55, { face }); const n = R.hero.headWorld(0.0, -0.24, 0.52);
      inBed(R, t, 0.55, { face }); holdPhone(R, t, { lift: 0.06 * tw(t, 0, DD.fall, 0, 1) }); R.phone.scale.setScalar(0.85);
      if (fall > 0) {
        const a = R.phone.position.clone(), f = ease.in(fall);
        R.phone.position.set(lerp(a.x, n.x, f), lerp(a.y, n.y, f) + 0.5 * Math.sin(fall * PI), lerp(a.z, n.z, f));
        R.phone.rotation.set(lerp(-0.45, -1.0, f), 0, 0.3 * Math.sin(fall * PI) + 0.14 * f + 0.1 * wobble(t, DD.land, 9, 8));
        // the hands stay where the phone used to be, then drop
        const d = tw(t, DD.fall, DD.land + 0.2, 0, 1, ease.in);
        R.hero.p.handWorldL = [0.15 + 0.17 * d, a.y - 0.04 - 0.2 * d, a.z]; R.hero.p.handWorldR = [-0.15 - 0.17 * d, a.y - 0.04 - 0.2 * d, a.z]; R.hero.apply();
        R.phGlow.position.set(n.x, n.y + 0.02, n.z - 0.02); R.phGlow.material.opacity = 0.2 + 0.25 * bump(t, DD.land, 0.4);
      }
      screenFace(R.panel, t, { color: '#2c6f78', glow: 0 });
      popup(S, { x: 1470, y: 400, w: 700, h: 500, k: 1, lines: ['accept all?'], size: 92, btn: t > DD.land ? 'accepted' : 'accept all', press: bump(t, DD.land, 0.35), done: t > DD.land });
      const np = S.stage.project(n), u = (t - DD.land) / 0.5;
      if (u > 0 && u < 1) S.ov.add((c) => { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = MINT; c.lineWidth = 18 * (1 - u) + 2; c.beginPath(); c.arc(np[0], np[1], 60 + 300 * ease.out(u), 0, 7); c.stroke(); c.restore(); });
      zzz(S, t, np[0] - 380, np[1] + 130, clamp((t - DD.land) / 0.2));
    },
    sfx: [[DD.fall, 'slide', { pitch: 3, gain: -5 }], [DD.land, 'bonk'], [DD.land + 0.03, 'ding', { gain: 3 }], [DD.land + 0.03, 'music_stop', { dur: 1.1 }]],
    doc: { visual: 'The phone slips from his fingers and lands flat on his face: his nose presses the button. The card flips to “accepted ✓” with a mint ring.', acting: 'Fast asleep; face squashes on impact, then a contented snore.', camera: 'Close from above the bed, a small shake on impact.', env: 'Pillow, night blue.', audio: 'Slide whistle, bonk, ding, then silence.', transition: 'Cut wide again.' } },
  { id: '8.2e', start: T2e, build(S) { const R = nightBed(S, { door: true }); addScroll(S, R); return R; },
    update(S, t, R) {
      nightAir(S, R, 1); unroll(R, 1);
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut);
      S.stage.cam([0.75 - 0.2 * k, 3.1 - 0.25 * k, 5.6 - 0.2 * k], [0.95, 0.5, 0.15], 36);
      const face = (h) => { h.express('asleep'); h.p.blink = 1; h.p.headRoll = 0.1; };
      inBed(R, t, 0.6, { face });
      const n = R.hero.headWorld(0, -0.24, 0.52); R.phone.scale.setScalar(0.85); R.phone.position.copy(n); R.phone.rotation.set(-1.0, 0, 0.14);
      R.phGlow.position.set(n.x, n.y + 0.05, n.z); R.phGlow.material.opacity = 0.14;
      const G = [0.42, 0.68, 0.94, 1.14];
      const on = (i) => clamp((t - G[i]) / 0.12), fl = (i) => on(i) * (1 + 0.6 * bump(t, G[i], 0.35));
      screenFace(R.panel, t, { color: on(0) > 0.5 ? MINT : '#163238', glow: 0.55 * fl(0) });
      R.lampGlow.material.color.set(0x8ffbe8); R.lampGlow.material.opacity = 0.6 * fl(1);
      R.hall.material.uniforms.uOpacity.value = 0.5 * on(2); R.hallGlow.material.opacity = 0.4 * fl(2);
      R.far.visible = on(3) > 0; R.farGlow.material.opacity = 0.7 * fl(3);
      const sp = S.stage.project([2.0, 0.04, 1.5]);
      S.ov.label({ text: 'didn’t read', x: 380, y: 930, size: 100, t, t0: 0.05, arrowTo: [sp[0] - 420, sp[1] + 40], arrowFrom: [270, -10], bend: -0.2 });
      ui.bubble(S, t, { kind: 'ai', text: 'you’re welcome :)', at: [-0.2, 0.42, 1.14], t0: G[0] + 0.1, side: 'left', size: 60 });
    },
    sfx: [[0.05, 'pop'], [0.42, 'chime', { pan: -0.2 }], [0.68, 'chime', { pitch: 4, pan: 0.3 }], [0.94, 'chime', { pitch: 7, pan: 0.5 }], [1.14, 'bot_happy', { gain: -5, pan: 0.6 }]],
    doc: { visual: 'Label “didn’t read” points at the endless scroll. In the dark the house wakes up mint, one glow after another: bed panel, lamp, the hallway, a screen toward the kitchen. The bed: “you’re welcome :)”.', acting: 'Mango sleeps through it, phone still on his face.', camera: 'High wide, slow drift.', env: 'Night bedroom lighting up.', audio: 'Rising chimes, a happy robot chirp.', transition: 'Cut to the title.' } },

  // ───── 8.3 ─────
  { id: '8.3a', start: T3a, build: () => ({}),
    update(S, t) { title(S, t, { dur: 4.2, pop: true, strike: tw(t, at('8.3', 'took') - T3a, at('8.3', 'over', 1, 'e') - T3a + 0.12, 0, 1), write: 0 }); },
    sfx: [[0.04, 'whoosh'], [0.15, 'pop'], [0.5, 'pop', { pitch: 3 }], [at('8.3', 'took') - T3a, 'scribble'], [at('8.3', 'took') - T3a + 0.25, 'scribble', { pitch: 3 }]],
    doc: { visual: 'The film’s title in huge type: “what happens when AI takes over the world?”. A red marker strikes out “takes over”.', acting: 'The words pop in one by one.', camera: 'Slow push on the card.', env: 'Deep navy with faint smileys.', audio: 'Pops, two marker strokes.', transition: 'Continuous.' } },
  { id: '8.3b', start: T3b, build: () => ({}),
    update(S, t) { title(S, t + 0.0, { dur: 2.4, pop: false, strike: 1, write: tw(t, 0.06, 1.05, 0, 1) }); },
    sfx: [[0.06, 'scribble'], [0.35, 'scribble', { pitch: 2 }], [0.65, 'scribble', { pitch: 4 }], [1.1, 'ding']],
    doc: { visual: 'A caret and handwriting squeeze “we hand” in before “AI”: the title now reads “what happens when we hand AI the world?”', acting: 'The correction writes itself.', camera: 'Slow push.', env: 'Same title card.', audio: 'Marker strokes, a clear ding.', transition: 'Cut to the ceremony.' } },
  { id: '8.3c', start: T3c, build: ceremony,
    update(S, t, R) {
      const { hero: h, bot: b } = R, k = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.1, 1.45, 4.7 - 0.35 * k], [0.05, 0.98, 0], 30);
      R.set.setSpot(0, 0, 1);
      const offer = tw(t, 0.02, 0.45, 0, 1, ease.outCubic);
      b.reset(t).idle(t); b.p.x = 0.74; b.p.y = 0.12; b.p.yaw = -0.75; b.p.eyes = t < C3.pop + 0.1 ? 'wide' : t > C3.tap + 0.05 ? 'happy' : 'pill';
      b.lookAt([-0.3, 0.9, 0]); b.bow(t, 0.15, 0.6); b.apply();
      h.reset(t).idle(t, 0.5); h.p.x = -0.62; h.p.yaw = 0.62; h.express('sleepy'); h.p.blink = 0.68;
      const away = tw(t, C3.tap - 0.45, C3.tap - 0.1, 0, 1); h.p.headYaw = -0.4 * away; h.p.headRoll = 0.12; h.p.blink = lerp(0.68, 1, away);
      const c = [-0.62 + Math.sin(0.62) * (0.3 + 0.2 * offer), 0.5 + 0.03 * Math.sin(t * 2), Math.cos(0.62) * (0.3 + 0.2 * offer) + 0.02];
      R.cush.position.set(c[0], c[1], c[2]); R.cush.rotation.y = 0.25;
      h.p.handWorldL = [c[0] + 0.17, c[1] + 0.03, c[2] - 0.14]; h.p.handWorldR = [c[0] - 0.19, c[1] + 0.03, c[2] + 0.06];
      h.apply();
      R.keyGlow.material.opacity = 0.3 + 0.15 * Math.sin(t * 6);
      popup(S, { x: 1455, y: 310, w: 640, h: 470, rot: 0.02, k: pop(t, C3.pop, 0.28), lines: ['are you sure?'], size: 72, btn: 'yes', press: bump(t, C3.tap - 0.02, 0.3), done: t > C3.tap });
      thumb(S, t, 1490, 447, C3.tap);
    },
    sfx: [[0.02, 'harp', { gain: -10 }], [0.15, 'servo', { gain: -9, pan: 0.4 }], [C3.pop, 'notify'], [C3.tap, 'tap'], [C3.tap + 0.03, 'button', { gain: -5 }]],
    doc: { visual: 'A little ceremony under one spotlight: Mango offers a golden key on a red cushion. The bot bows and a pop-up asks “are you sure?”. A thumb taps [yes].', acting: 'Mango half asleep, turns his head away without looking; the bot’s wide eyes turn into happy arcs.', camera: 'Frontal two-shot, slow push-in.', env: 'Dark stage, red runner.', audio: 'Harp, servo bow, notification, button bloop.', transition: 'Cut to space.' } },
  { id: '8.3d', start: T3d, build(S) { const R = N.space(S, { night: 1 }); R.earth.setTilt(0); R.earth.setSpin(0); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.out), d = 10.2 - 0.8 * k;
      S.stage.cam([0, 0, d], [0, -0.2, 0], 32);
      const flood = tw(t, 1.25, S.dur - 1.35, 0, 1, ease.in);
      R.earth.setSmiley(Math.round(flood * 60) / 60);
      smileyPts().forEach(([lat, lon], i) => {
        const t0 = lightT(i), p = R.earth.point(lat, lon, 0.06);
        if (t >= t0 && flood < 1) { const q = S.stage.project(p), rr = 30 * pop(t, t0, 0.25) * (1 + 0.8 * bump(t, t0, 0.3));
          S.ov.add((c) => { c.save(); c.globalAlpha = 1 - flood; const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], rr * 1.8); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, MINT); g.addColorStop(1, 'rgba(99,245,225,0)'); c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], rr * 1.8, 0, 7); c.fill(); c.restore(); }); }
        const u = (t - t0) / 1.0;
        if (u > 0 && u < 1) { const q = S.stage.project(p); S.ov.add((c) => { c.save(); c.globalAlpha = 1 - clamp((u - 0.65) / 0.35); c.font = `900 ${74 * ease.outBack(clamp(u * 4))}px ${FONT}`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 11; c.strokeStyle = '#0a0d24'; const y = q[1] - 26 - 74 * ease.out(u); c.strokeText('yes', q[0], y); c.fillStyle = '#fff'; c.fillText('yes', q[0], y); c.restore(); }); }
      });
      const full = S.dur - 1.35;
      R.earth.root.scale.setScalar(1 + 0.025 * bump(t, full, 0.4));
      const n = t >= full ? 8e9 : Math.max(1, Math.round(Math.pow(8e9, Math.pow(clamp((t - 0.1) / (full - 0.1)), 1.15))));
      S.ov.add((c) => { c.save(); c.font = `900 100px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round'; const txt = 'yes × ' + n.toLocaleString('en-US'), w = c.measureText('yes × 8,000,000,000').width; c.translate(W / 2, 970); const s = 1 + 0.08 * bump(t, full, 0.35); c.scale(s, s); c.lineWidth = 18; c.strokeStyle = '#0a0d24'; c.strokeText(txt, -w / 2, 0); c.fillStyle = t >= full ? MINT : '#fff'; c.fillText(txt, -w / 2, 0); c.restore(); });
    },
    sfx: [...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [lightT(i), 'blip', { pitch: i, gain: -4 }]), [1.3, 'riser', { dur: 2.3, gain: -7 }], [T4a - T3d - 1.35, 'chime', { pitch: 3 }], [T4a - T3d - 1.3, 'sparkle']],
    doc: { visual: 'Earth’s night side. Mint lights switch on one at a time, each with a floating “yes”, faster and faster, until they form a giant smiley across the planet. Counter: “yes × 8,000,000,000”.', acting: 'The lights do the acting.', camera: 'Slow push toward the planet.', env: 'Stars and deep space.', audio: 'Rising blips, riser, chime.', transition: 'Cut to Mango’s eyes.' } },

  // ───── 8.4 ─────
  { id: '8.4a', start: T4a, build: eyesBuild,
    update(S, t, R) {
      eyesFrame(S, t, R, { push: tw(t, 0, S.dur, 0, 1, ease.inOut), reflect: clamp(t / 0.3), pose: (h) => { h.mood([[0, 'worried']], t); h.p.lookY = 0.05; } });
    },
    sfx: [[0, 'hum', { dur: T4b - T4a, gain: -12 }], [0.3, 'heartbeat', { n: 3, gain: -7 }]],
    doc: { visual: 'Exactly the dark close-up that ended the hook: Mango’s face in the dark, the smiley reflected in both pupils.', acting: 'Still, worried stare; one blink of the reflected smiley.', camera: 'Slow push-in on the eyes.', env: 'Darkness, vignette.', audio: 'Low hum and heartbeat.', transition: 'Continuous; the reflection slides away.' } },
  { id: '8.4b', start: T4b,
    build(S) {
      const R = eyesBuild(S);
      R.shelf = shelf({ w: 1.1, levels: 3 }); R.shelf.root ? S.scene.add(R.shelf.root) : S.scene.add(R.shelf);
      (R.shelf.root || R.shelf).position.set(1.25, 0, -1.9);
      R.bot = new Bot({ parent: S.scene });
      const d = R.duster = group({ parent: S.scene });
      mesh(geo.cyl(0.015, 0.015, 0.26, 8), toon(0xc98a52), { parent: d, pos: [0, 0.1, 0] });
      for (let i = 0; i < 9; i++) mesh(geo.sphere(0.05, 10, 8), toon(i % 2 ? 0xff8fb8 : 0xffc83d), { parent: d, pos: [Math.sin(i * 2.4) * 0.05, 0.27 + (i % 3) * 0.04, Math.cos(i * 2.4) * 0.05], scale: [0.8, 1.3, 0.8] });
      R.bg = glow(0x9fe8ff, 2.6, 0.2, { parent: S.scene, pos: [1.1, 1.0, -1.7] });
      return R;
    },
    update(S, t, R) {
      const slide = tw(t, 0.05, 0.6, 0, 1, ease.in), back = tw(t, 0.1, 1.2, 0, 1, ease.inOut);
      eyesFrame(S, t, R, { reflect: 0, off: 0.35 * back, pose: (h) => { h.mood([[0, 'worried'], [0.7, 'neutral']], t); h.p.lookY = 0.05; } });
      const h = R.hero, hc = h.headWorld(0, 0.04, 0);
      S.stage.cam([lerp(0.08, 0.5, back), hc.y + 0.02 + 0.12 * back, hc.z + lerp(2.1, 4.1, back)], [0.66 * back, hc.y - 0.08 * back, hc.z - 0.2 * back], 24 + 4 * back);
      const b = R.bot, sw = Math.sin(t * 11);
      b.reset(t).idle(t); b.p.x = 0.92 + 0.04 * sw; b.p.z = -1.35; b.p.y = 0.62; b.p.yaw = 2.2; b.p.eyes = 'happy';
      const hand = [1.17 + 0.09 * sw, 1.04, -1.6]; b.p.handWorldR = hand; b.apply();
      R.duster.position.set(...hand); R.duster.rotation.set(-0.5, 0, -0.75 + 0.35 * sw);
      if (slide < 1) inEyes(S, h, (c, x, y, r) => drawAIFace(c, x + slide * r * 2.2, y, r * 0.6, {}), 1 - slide * 0.5);
    },
    sfx: [[0.05, 'swish', { gain: -7 }], [0.55, 'rustle', { gain: -5, pan: 0.5 }], [0.95, 'rustle', { gain: -6, pan: 0.5 }], [1.3, 'rustle', { gain: -7, pan: 0.5 }]],
    doc: { visual: 'The smiley slides out of his eyes. Pulling back: behind him a little bot is just dusting a shelf of books, perfectly harmless.', acting: 'Mango’s worry relaxes; the bot hums along with its feather duster.', camera: 'Pull-back and pan to a two-plane composition.', env: 'The dark room with one bookshelf.', audio: 'Soft swish and feather dusting.', transition: 'Back to the eyes.' } },
  { id: '8.4c', start: T4c, end: END_T, build: eyesBuild,
    update(S, t, R) {
      const open = t >= C4.open;
      const shut = tw(t, 0.45, C4.shut, 0, 1, ease.inOut) - 0.22 * bump(t, 1.05, 0.4);
      eyesFrame(S, t, R, { reflect: 0, push: tw(t, 0, C4.shut, 0, 1), off: open ? 0 : 0.55 * tw(t, 0.2, C4.shut, 0, 1), pose: (h) => {
        if (open) h.express('determined'); else h.mood([[0, 'neutral'], [0.55, 'sleepy']], t, 0.6); h.p.blink = open ? 0 : clamp(shut); h.p.headRoll = open ? 0 : 0.09 * tw(t, 0.3, C4.shut, 0, 1); h.p.headPitch += open ? 0 : 0.1 * tw(t, 0.3, C4.shut, 0, 1); h.p.lookY = 0.05; if (open) h.p.lookX = 0; } });
      const h = R.hero;
      if (!open) {
        const dark = tw(t, C4.shut - 0.45, C4.shut, 0, 1);
        S.ov.add((c) => { c.save(); c.globalAlpha = dark; c.fillStyle = '#02030a'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H * 0.55, 20, W / 2, H * 0.55, 620); g.addColorStop(0, `rgba(99,245,225,${0.16 + 0.03 * Math.sin(t * 5)})`); g.addColorStop(1, 'rgba(99,245,225,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); });
        return;
      }
      const u = t - C4.open, hc = h.headWorld(0, 0.035, 0);
      S.stage.cam([0, hc.y, hc.z + 1.75 - 0.12 * ease.out(clamp(u / 1.2)) + 0.25 * (1 - ease.out(clamp(u / 0.14)))], [0, hc.y - 0.02, hc.z], 24);
      inEyes(S, h, (c, x, y, r) => { hatchIcon(c, x, y + r * 0.04, r * 0.62); c.fillStyle = '#fff'; for (const [dx, dy, rr] of [[0.34, -0.4, 0.14], [-0.3, 0.42, 0.07]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, rr * r, 0, 7); c.fill(); } }, clamp(u / 0.1));
      S.ov.label({ text: 'pay attention', x: 960, y: 985, size: 110, t, t0: C4.open + 0.12 });
    },
    sfx: [[0.1, 'heartbeat', { n: 2, gain: -9 }], [C4.shut - 0.1, 'music_stop', { dur: C4.open - C4.shut + 0.35 }], [C4.open, 'impact', { gain: -3 }], [C4.open + 0.12, 'pop']],
    doc: { visual: 'His lids droop and close: black, with a faint mint glow. A beat. Extreme close-up: the eyes snap open, determined, and reflected in them is the cobwebbed “how it works” hatch. Label: “pay attention”.', acting: 'Nodding off, one half-recovery, shut… then wide, resolute.', camera: 'Slow push, then a snap to extreme close-up.', env: 'Darkness.', audio: 'Slowing heartbeat, silence, a deep hit.', transition: 'Into the good news.' } },
];
export const END = END_T;
