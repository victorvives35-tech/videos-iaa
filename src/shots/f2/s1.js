// SECTION 1 · beats 1.1 – 1.4 — “The Hook”: the app appears, the dog's first words, the question, the promise
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, canvasTex, glow } from '../../engine/core.js';
import { FONT } from '../../engine/overlay.js';
import { at, bs, be, section } from '../../engine/timeline2.js';
import { cast } from '../../engine/cast.js';
import { Dog, Cat } from '../../engine/animals.js';
import { Bird } from '../../engine/birds.js';
import { Squirrel } from '../../engine/wild.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as props from '../../engine/props.js';
import * as K from '../../engine/petkit.js';
import * as city from '../../engine/city.js';
import * as fx from '../../engine/fx.js';
import { cyc } from '../../engine/stages.js';

const PI = Math.PI, START = 0, END_T = section(2).sting.start;
const MINT = '#63f5e1', NAVY = '#141a33', INK = '#2a2d45';

// ───────────────────────── shared helpers ─────────────────────────
const txt = (c, s, x, y, px, col, al = 'center', w = 900) => { c.font = `${w} ${px}px ${FONT}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const pyjama = (o = {}) => cast('mango', { outfit: 'shirt', stripes: 0x88aaff, hairStyle: 'messy', hairVol: 1.25, ...o });
const push = (S, t, e = ease.out) => tw(t, 0, S.dur, 0, 1, e);
const top = (d, dy = 0.3) => d.headWorld(0, dy, 0);
/** bark: every hit throws the head up, opens the mouth and lifts the chest */
function bark(d, t, hits, k = 1) {
  for (const h of hits) { const b = bump(t, h - 0.03, 0.26) * k; if (b <= 0) continue; d.p.mouth = Math.max(d.p.mouth, b); d.p.bounce += 0.045 * b; d.p.headPitch -= 0.24 * b; d.p.bodyPitch -= 0.06 * b; d.p.ears += 0.5 * b; }
}
/** a big phone slab with a crisp screen */
function bigPhone(S, pos, rot = [0, 0, 0], w = 0.62, h = 1.1) {
  const g = group({ parent: S.scene, pos, rot });
  mesh(geo.rbox(w + 0.07, h + 0.09, 0.06, 0.05), toon(0x2a2438, { spec: 0.4 }), { parent: g, pos: [0, 0, -0.034] });
  const tex = canvasTex(560, Math.round(560 * h / w), null, { dynamic: true });
  mesh(geo.plane(w, h), toon(0xffffff, { map: tex.tex, flat: 1, rim: 0 }), { parent: g, cast: false });
  glow(0x63f5e1, 2.0, 0.22, { parent: g, pos: [0, 0, -0.12] });
  // Mango's fingers around it (screen-right hand)
  const sk = toon(0xf28a2e, { rim: 0.4 }); g.hand = group({ parent: g });
  for (let i = 0; i < 4; i++) mesh(geo.capsule(0.045, 0.12, 6, 12), sk, { parent: g.hand, pos: [-w / 2 - 0.02, -0.12 - i * 0.1, 0.0], rot: [0, 0, PI / 2] });
  g.thumb = mesh(geo.capsule(0.055, 0.17, 6, 12), sk, { parent: g.hand, pos: [w / 2 + 0.07, -0.42, 0.01], rot: [0, 0, 0.75] });
  return { root: g, draw: (fn) => tex.redraw((c, a, b) => { c.clearRect(0, 0, a, b); fn(c, a, b); }) };
}
const vignette = (S, col, a) => S.ov.add((c) => { const g = c.createRadialGradient(960, 540, 420, 960, 540, 1120); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
const mailman = (S) => { const m = cast('friend', { hat: 'cap', hatColor: 0x3d6fb5, top: 0x3d6fb5 }); m.attach(K.mailBag(), 'body'); S.scene.add(m.root); return m; };

// ── the front room: a wall with a real window (sill 0.6 m), a window seat inside, the garden path and the letterbox outside.
//    inside = +z, outside = −z. weather: 'sun' | 'rain' | 'snow'
const SEAT = 0.46, BOX = [-1.45, 0, -1.75];
function frontRoom(S, o = {}) {
  const w = o.weather || 'sun', sc = S.scene, R = {};
  const sky = { sun: [0x4f9bf0, 0xcdeaff], rain: [0x66748f, 0xa9b6c6], snow: [0x9db4d6, 0xe9f1fb] }[w];
  S.stage.look({ skyTop: sky[0], skyBottom: sky[1], lightCol: w === 'sun' ? 0xfff0dc : w === 'rain' ? 0xc4cde0 : 0xeef2ff, shadeCol: w === 'rain' ? 0x8d8fc0 : 0xb9a9e6, rimCol: 0xffc98f, rim: 0.3, groundCol: 0xe6d3c8, fogNear: 80, fogFar: 200 });
  S.stage.light(o.outside ? [-0.45, 0.75, -0.6] : [-0.4, 0.8, 0.55], [0, 0.6, o.outside ? -0.8 : 0.2], 5);
  mesh(geo.plane(24, 8), toon(0xc98d5a, { rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], pos: [0, 0, 4], cast: false });
  for (let i = 0; i < 8; i++) mesh(geo.plane(24, 0.02), toon(0xa96f42, { rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], pos: [0, 0.004, 0.7 + i * 0.7], cast: false });
  const wall = toon(0xd9795a, { rim: 0 }), side = toon(0x8fd3c8, { rim: 0 }), sideD = toon(0x78bdb2, { rim: 0 }), wh = toon(0xfdf8ec);
  const X = 1.3, Y0 = 0.6, Y1 = 2.12, seg = (x0, x1, y0, y1) => { mesh(geo.box(x1 - x0, y1 - y0, 0.14), wall, { parent: sc, pos: [(x0 + x1) / 2, (y0 + y1) / 2, 0], cast: false }); mesh(geo.box(x1 - x0, y1 - y0, 0.02), side, { parent: sc, pos: [(x0 + x1) / 2, (y0 + y1) / 2, -0.09], cast: false }); };
  seg(-7, -X, 0, 5); seg(X, 7, 0, 5); seg(-X, X, 0, Y0); seg(-X, X, Y1, 5);
  if (o.outside) for (let i = 0; i < 14; i++) for (const s of [-1, 1]) mesh(geo.box(5.6, 0.025, 0.02), sideD, { parent: sc, pos: [s * (X + 2.8), 0.12 + i * 0.26, -0.105], cast: false });
  else mesh(geo.box(14, 0.14, 0.05), toon(0xf3efe6), { parent: sc, pos: [0, 0.07, 0.09], cast: false });
  for (const s of [-1, 1]) { mesh(geo.rbox(0.12, Y1 - Y0 + 0.2, 0.26, 0.03), wh, { parent: sc, pos: [s * X, (Y0 + Y1) / 2, 0], cast: false });
    if (!o.outside) { mesh(geo.rbox(0.34, 2.0, 0.1, 0.05), toon(0x6f9e7a), { parent: sc, pos: [s * (X + 0.2), 1.42, 0.16] }); for (const k of [-0.09, 0.07]) mesh(geo.rbox(0.05, 1.98, 0.03, 0.012), toon(0x5b8a68), { parent: sc, pos: [s * (X + 0.2) + k, 1.42, 0.21], cast: false }); } }
  mesh(geo.rbox(2 * X + 0.12, 0.12, 0.26, 0.03), wh, { parent: sc, pos: [0, Y1 + 0.03, 0], cast: false });
  mesh(geo.rbox(2 * X + 0.3, 0.07, 0.36, 0.025), wh, { parent: sc, pos: [0, Y0, 0], cast: false });
  if (!o.outside) mesh(geo.cyl(0.025, 0.025, 3.6, 10), toon(0x84512f), { parent: sc, pos: [0, 2.46, 0.2], rot: [0, 0, PI / 2] });
  // window seat
  mesh(geo.rbox(2.5, 0.36, 0.7, 0.03), toon(0xf3e6cf), { parent: sc, pos: [0, 0.18, 0.5] }); mesh(geo.rbox(2.46, 0.12, 0.7, 0.05), toon(0x6f9e7a), { parent: sc, pos: [0, SEAT - 0.06, 0.5] });
  // the far wall of the room (only seen from the garden)
  if (o.outside) { mesh(geo.plane(16, 6), toon(0xc4664c, { rim: 0 }), { parent: sc, pos: [0, 3, 4.6], rot: [0, PI, 0], cast: false }); rooms.poster({ parent: sc, pos: [0.9, 1.9, 4.55], rot: [0, PI, 0], text: 'relax', bg: 0x6f9e7a }); }
  // garden
  const white = w === 'snow', grass = white ? 0xf4f8ff : w === 'rain' ? 0x5fa06a : 0x7fcf6d;
  mesh(geo.plane(60, 40), toon(grass, { rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], pos: [0, -0.01, -20.1], cast: false });
  const stone = toon(white ? 0xdfe6f2 : 0xf0dcb8, { rim: 0 }); for (let i = 0; i < 9; i++) mesh(geo.rbox(0.85, 0.04, 0.5, 0.02), stone, { parent: sc, pos: [-0.95 + 0.06 * Math.sin(i * 2), 0.005, -1.7 - i * 0.62], cast: false });
  R.box = city.mailbox({ parent: sc, pos: o.outside ? [-1.95, 0, -0.75] : BOX, rot: [0, o.outside ? -0.7 : 0.4, 0], color: 0xe8453c });
  if (!o.outside) {
    city.fence({ parent: sc, len: 6, pos: [-4.6, 0, -7] }); city.fence({ parent: sc, len: 7, pos: [3.3, 0, -7] });
    mesh(geo.plane(60, 3), toon(white ? 0xc9d2e4 : 0x8a90ac, { rim: 0 }), { parent: sc, rot: [-PI / 2, 0, 0], pos: [0, 0.002, -9.6], cast: false });
    city.house({ parent: sc, pos: [-4.2, 0, -13], color: 0xffd166 }); city.house({ parent: sc, pos: [1.6, 0, -13.2], color: 0xff9a8b });
    for (const [x, z, s] of [[2.5, -6, 0.8], [4.8, -11.5, 1.2], [-1.4, -12.4, 1.1]]) city.tree({ parent: sc, pos: [x, 0, z], s, kind: white ? 'pine' : 'round' });
  }
  if (w === 'rain') R.wx = fx.rain({ parent: sc, pos: [0, 0, -3], area: [9, 4.6], n: 420, height: 4 }); if (w === 'snow') R.wx = fx.snow({ parent: sc, pos: [0, 0, -2.6], area: [8, 4], n: 420, height: 4, speed: 0.7 });
  R.dog = new Dog({ parent: sc }); R.mail = mailman(S);
  R.update = (t) => R.wx && R.wx.update(t + 9);
  return R;
}
/** Biscuit on the window seat, front paws up on the sill; yaw = PI looks straight out */
function onSill(d, t, x = 0.55, yaw = PI + 0.85) {
  d.reset(t).idle(t); d.p.x = x; d.p.y = SEAT; d.p.z = 0.42; d.p.yaw = yaw; d.p.sit = 1; d.p.pawFL = [0, 0.16, 0.13]; d.p.pawFR = [0, 0.16, 0.13]; d.p.bodyPitch = -0.1; return d;
}

// ───────────────────────── 1.1 ─────────────────────────
const T11 = { a: START, b: at('1.1', 'wake') - 0.14, c: at('1.1', "there's") - 0.1, d: at('1.1', 'You point') - 0.12, e: at('1.1', 'The dog') - 0.1, f: at('1.1', 'carrier') - 0.1, g: at('1.1', 'day for') - 0.1, h: be('1.1') && at('1.1', 'And for') - 0.12, i: at('1.1', 'you hear') - 0.14 };
const T12 = { a: bs('1.2') - 0.42, b: at('1.2', "He's") - 0.4, c: at('1.2', 'I did') - 0.12, d: at('1.2', "You're") - 0.14, e: at('1.2', "You're") + 0.95 };
const B = { open: at('1.1', 'wake') - T11.b + 0.04, grope: at('1.1', 'morning') - T11.b, slap: at('1.1', 'morning') - T11.b + 0.42 };
const C = { drop: at('1.1', 'app') - T11.c - 0.05, peek: at('1.1', 'phone') - T11.c, name: at('1.1', 'Translate') - T11.c, tap: at('1.1', 'Translate') - T11.c + 0.75 };
const D = { point: at('1.1', 'point') - T11.d, dog: at('1.1', 'dog') - T11.d };
const H = { clack: 0.1, up: 0.2, go: at('1.1', 'first') - T11.h - 0.05 }; H.land = H.go + 0.36;
const days = (T) => Math.round(kf(T, [[T11.e, 1], [T11.e + 0.75, 1], [T11.f, 640, ease.in], [T11.f + 0.35, 730], [T11.g - 0.25, 760], [T11.g + 0.1, 1640], [at('1.1', 'years') + 0.1, 2190, ease.out]]));
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');

function bed(S, o = {}) {
  const R = { set: rooms.bedroom(S, { time: 'morning' }), dog: new Dog({ parent: S.scene }), m: pyjama() };
  R.set.bump.scale.set(0.6, 0.36, 0.62); S.scene.add(R.m.root); R.set.setClock(7, 0, 0, false);
  if (o.phone !== false) { R.ph = props.phone({ parent: S.scene }); R.ph.root.scale.setScalar(1.25); }
  return R;
}
/** the home screen: a grid of ordinary apps, one free slot, and the newcomer */
const APPS = [['sun', '#ffb52e', 'weather'], ['mail', '#4f9bf0', 'mail'], ['music', '#ff6f91', 'music'], ['cam', '#7a6cf0', 'camera'], ['cal', '#ff7b54', 'calendar'], ['cart', '#33b679', 'shop'], ['pin', '#e8453c', 'maps'], ['chat', '#38b6c9', 'chat']];
function drawHome(c, w, h, t) {
  const s = w / 400; c.save(); c.scale(s, s); const Hh = h / s, g = c.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#ffb38a'); g.addColorStop(1, '#8f7bf0'); c.fillStyle = g; c.fillRect(0, 0, 400, Hh);
  txt(c, '7:00', 200, 84, 74, '#fff'); const shove = 7 * wobble(t, C.drop + 0.22, 7, 7);
  const cell = (i) => [82 + (i % 3) * 118, 196 + Math.floor(i / 3) * 140];
  APPS.forEach(([ic, col, nm], i) => { const [x, y] = cell(i), d = (i === 7 ? -1 : i === 5 ? -0.5 : 0) * shove; c.fillStyle = col; c.beginPath(); c.roundRect(x - 41 + d, y - 41, 82, 82, 22); c.fill(); ui.drawIcon(c, ic, x + d, y, 50, '#fff'); txt(c, nm, x, y + 58, 19, '#fff', 'center', 800); });
  const [x, y] = cell(8), k = clamp((t - C.drop) / 0.24);
  if (k > 0) { const yy = lerp(-120, y, ease.in(k)), z = 96 * (1 + 0.12 * wobble(t, C.drop + 0.24, 6, 6) + 0.2 * bump(t, C.name - 0.05, 0.35) - 0.16 * bump(t, C.tap, 0.24)); tr.drawAppIcon(c, x, yy, z, { blink: bump(t, C.name + 0.45, 0.16) });
    const n = pop(t, C.name - 0.08, 0.3); if (n > 0) { c.save(); c.translate(x, y + 66); c.scale(n, n); txt(c, 'translate', 0, 0, 27, '#fff'); c.restore(); }
    const b = pop(t, C.drop + 0.45, 0.3); if (b > 0) { c.save(); c.translate(x + 36, y - 50); c.scale(b, b); c.rotate(0.12); c.fillStyle = '#ff5a4d'; c.beginPath(); c.roundRect(-36, -19, 72, 38, 19); c.fill(); txt(c, 'new', 0, 1, 27, '#fff'); c.restore(); }
    const r = (t - C.tap - 0.05) / 0.5; if (r > 0 && r < 1) { c.globalAlpha = 1 - r; c.strokeStyle = MINT; c.lineWidth = 9; c.beginPath(); c.arc(x, y, 50 + 120 * ease.out(r), 0, 7); c.stroke(); } }
  c.restore();
}
/** Mango sitting up in bed, legs under the duvet */
function sitInBed(m, t, x = -0.32, z = -0.62) { m.reset(t).idle(t); m.p.x = x; m.p.z = z; m.p.y = 0.3; m.showLegs(false); return m; }

const montage = (id, start, weather, i) => ({ id, start,
  build: (S) => frontRoom(S, { weather }),
  update(S, t, R) {
    const p = push(S, t, ease.linear); S.stage.cam([-0.5 + 0.1 * i, 1.42, 3.75 - 0.18 * i - 0.14 * p], [-0.02, 1.12, -0.6], 34);
    R.update(t);
    const m = R.mail; m.reset(t).idle(t, 0.6); m.walkBetween(t, -0.5, S.dur + 0.25, [-0.8, -5.6], [-0.95, -2.35], { cycles: 5 }); m.mood([[0, ['happy', 'deadpan', 'pleased'][i]]], t); if (i === 0) { m.gesture('wave', bump(t, 0.35, 1.1)); } else m.gesture('holdR'); m.apply();
    const d = onSill(R.dog, t); d.express('excited'); d.p.browRot = -0.3; d.p.tongue = 0; d.p.yaw += 0.12; d.p.headYaw = 0.5; bark(d, t, [0.12, 0.38, 0.82, 1.08, 1.44, 1.66]); d.apply();
    tr.raw(S, t, { text: 'woof! woof!', at: d.headWorld(0, 0.12, 0.3), t0: 0.1, t1: S.dur, size: 92, side: 'left', dy: -150, seed: 2 + i });
    if (i === 1) S.ov.label({ text: 'still barking', x: 1500, y: 170, size: 78, t, t0: 0.15 });
    ui.counter(S, t, { x: 960, y: 930, fn: () => days(S.T), size: 104, prefix: 'days barked: ', mono: false, card: true, tIn: i ? -1 : 0.05 });
  },
  sfx: [[0, 'shutter', { gain: -4 }], [0.1, 'bark'], [0.8, 'bark', { pitch: 1, gain: -2 }], ...(i === 0 ? [[0, 'birds', { dur: 1.5, gain: -10 }]] : i === 1 ? [[0, 'rain', { dur: 1.4, gain: -5 }]] : [[0, 'wind', { dur: 1.8, gain: -8 }], [1.42, 'bark', { pitch: 2 }], [at('1.1', 'years') + 0.1 - start, 'ding']])],
  doc: { visual: ['Flash montage, picture one: a sunny morning, the mail carrier waves on his way up the garden path; Biscuit barks at him through the window. “days barked: 1”.', 'Picture two: the same window, the same dog, pouring rain. The counter races past 730. Label: “still barking”.', 'Picture three: the same window in thick snow. The counter lands on 2,190 on the words “six years”.'][i],
    acting: 'Biscuit, paws on the sill, throws his whole body into every bark; the mail carrier could not be calmer.', camera: 'The same wide framing each time, creeping a little closer.', env: `The terracotta front room; outside the window: ${['sunshine', 'rain', 'snow'][i]}, garden path, toy houses.`, audio: ['Camera shutter, barking, birdsong.', 'Shutter, barking, rain.', 'Shutter, barking, wind, a ding as the counter lands.'][i], transition: i < 2 ? 'Jump cut in the same framing: only the weather changes.' : 'Cut back to this morning.' } });

const s11 = [
  { id: '1.1a', start: T11.a, build: (S) => bed(S, { phone: false }),
    update(S, t, R) {
      const inn = tw(t, 0.42, 0.9, 0, 1, ease.inOut);
      R.m.root.visible = false; const d = R.dog; d.reset(t).idle(t); d.p.x = 0.1; d.p.y = 0.62; d.p.z = 0.2; d.express('happy'); d.p.tongue = 1; d.p.mouth = 0.85; d.p.eyeScale = 1.12; d.p.headTilt = 0.1 + 0.28 * inn; d.p.lookX = 0; d.p.lookY = 0.05; d.p.pupil = 1.25; d.p.blink = 0; d.p.headPitch = 0.05; bark(d, t, [0.36], 0.7);
      d.p.z += 0.09 * inn; d.apply(); const h = [0.1, 1.31, 0.52];
      S.stage.cam([h[0] - 0.02, h[1] - 0.02, h[2] + 0.84], [h[0], h[1] - 0.005, h[2]], 40, 0.03 * Math.sin(t * 2));
      // his breath on the lens
      S.ov.add((c) => { const a = 0.32 * Math.pow(0.5 + 0.5 * Math.sin(t * 20.5 / 2), 2) * (0.5 + inn); const g = c.createRadialGradient(1010, 830, 20, 1010, 830, 420); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
      tr.raw(S, t, { text: 'woof.', at: [1330, 780], t0: 0.3, size: 150, side: 'right', seed: 3 });
    },
    sfx: [[0, 'pant', { dur: 1.1, gain: 3 }], [0.33, 'bark']],
    doc: { visual: 'Cold open: a dog’s face fills the entire frame, nose first, tongue out, breath fogging the lens. “woof.”', acting: 'Biscuit stares, unblinking, pants, barks once, then tilts his head and leans in even closer.', camera: 'Extreme close-up with a wide lens, very slightly swaying – Mango’s point of view.', env: 'Bedroom in the first morning light behind the enormous head.', audio: 'Panting right in the ear, one bark.', transition: 'Smash cut on “wake up”.' } },
  { id: '1.1b', start: T11.b, build: bed,
    update(S, t, R) {
      S.stage.light([0.45, 0.8, 0.5], [0, 0.6, 0], 4);
      const p = tw(t, 0, 0.32, 1, 0, ease.out), q = push(S, t); S.stage.cam([2.85 - 0.9 * p, 2.0 - 0.3 * p, 1.2 - 0.3 * p - 0.15 * q], [0.12, 0.98, -0.5], 34 - 3 * q);
      const m = R.m; m.reset(t).idle(t, 0.4); R.set.lieOn(m, 0); m.showLegs(false); m.p.headPitch = 0.42;
      m.mood([[0, 'asleep'], [B.open, 'shock'], [B.grope + 0.05, 'deadpan'], [B.slap, 'annoyed']], t); m.p.lookY = 0.25; m.p.tuft = wobble(t, B.open, 6, 5);
      m.p.handR = [-0.3, 0.05, 0.3]; m.p.handL = [0.32, 0.1, 0.16]; m.p.headRoll += 0.3 * tw(t, B.grope, B.slap) * 0.4;
      const r = tw(t, B.grope, B.slap, 0, 1, ease.inOut); if (r > 0) { m.p.handWorldL = [lerp(0.35, 0.92, r), lerp(0.8, 0.66, r) + 0.28 * Math.sin(r * PI), lerp(-0.2, -1.05, r)]; } m.apply();
      R.ph.root.position.set(0.94, 0.54, -1.02); R.ph.root.rotation.set(-PI / 2, 0, 0.3);
      const d = R.dog; d.reset(t).idle(t); d.p.y = 0.83; d.p.z = 0.3; d.p.yaw = PI; d.p.headPitch = 0.5; d.express('excited'); d.p.tongue = 1; d.p.mouth = 0.7; d.p.tail = 2; d.p.tailLift = 0.6; d.p.headTilt = 0.25 * tw(t, B.grope, B.grope + 0.25); d.apply();
      const f = S.stage.project(m.headWorld(-0.1, 0.1, 0.36));
      S.ov.label({ text: 'you', x: f[0] + 360, y: f[1] - 250, size: 110, t, t0: B.open + 0.08, arrowTo: [f[0] + 110, f[1] - 70], arrowFrom: [-40, 64], bend: 0.25 });
    },
    sfx: [[0, 'whoosh'], [B.open, 'boing', { gain: -6 }], [0.05, 'pant', { dur: 1.4, gain: -4 }], [0.1, 'tail_thump', { n: 3, gain: -4 }], [B.open + 0.08, 'pop'], [B.slap, 'pat']],
    doc: { visual: 'He is standing on Mango’s chest. Mango, in striped pyjamas, wakes up nose to nose with him. Label with arrow: “you”. An arm feels its way to the phone on the nightstand.', acting: 'Mango’s eyes snap open in shock, then go flat – this happens every day; Biscuit’s tail is a propeller.', camera: 'Whips back to a high side angle on the bed, then a slow push.', env: 'Blue bedroom, sunrise in the window, seven o’clock on the alarm clock.', audio: 'Whoosh, spring boing, tail thumping on the duvet, a hand slapping the nightstand.', transition: 'Cut to the phone screen.' } },
  { id: '1.1c', start: T11.c,
    build(S) { const R = bed(S, { phone: false }); R.m.root.visible = false; R.big = bigPhone(S, [-0.3, 1.5, 1.5], [0, 0.1, 0.03]); R.sp = fx.sparkles({ parent: S.scene, pos: [-0.1, 1.17, 1.6], n: 7, r: 0.2, size: 0.07 }); return R; },
    update(S, t, R) {
      const q = tw(t, C.name - 0.4, C.name + 0.3, 0, 1, ease.inOut), a = push(S, t, ease.linear); S.stage.cam([0.05, 1.52 - 0.06 * q, 4.15 - 0.15 * a - 0.2 * q], [0.03 - 0.02 * q, 1.48 - 0.05 * q, 1.5], 30);
      R.big.root.position.y = 1.47 - 0.8 * (1 - tw(t, 0, 0.26, 0, 1, ease.outBack)) + 0.02 * wobble(t, C.drop + 0.22, 6, 7); R.big.root.rotation.z = 0.03 + 0.03 * wobble(t, C.drop + 0.22, 6, 6);
      const pr = bump(t, C.tap - 0.16, 0.36); R.big.root.thumb.position.set(0.38 - 0.13 * pr, -0.42 + 0.17 * pr, 0.01 + 0.03 * pr); R.big.draw((c, w, h) => drawHome(c, w, h, t)); R.sp.update(t > C.drop + 0.2 ? t - C.drop - 0.2 : -1);
      const d = R.dog, k = tw(t, C.peek - 0.1, C.peek + 0.3, 0, 1, ease.outBack); d.reset(t).idle(t); d.p.x = lerp(1.9, 0.62, k); d.p.y = 0.62; d.p.z = 1.0; d.p.yaw = -0.35; d.p.headYaw = -0.4; d.p.headTilt = -0.2 * k + 0.62 * tw(t, C.name + 0.15, C.name + 0.4); d.express(t < C.name ? 'happy' : 'confused'); d.p.lookX = -0.8; d.p.lookY = -0.1; d.p.ears = 0.8 * pop(t, C.name, 0.3); d.apply();
    },
    sfx: [[0, 'swish'], [C.drop + 0.2, 'notify'], [C.drop + 0.25, 'sparkle', { gain: -5 }], [C.drop + 0.45, 'pop', { pitch: 3 }], [C.peek - 0.05, 'sniff', { pan: 0.4, gain: -3 }], [C.name - 0.05, 'pop'], [C.tap, 'tap'], [C.tap + 0.05, 'tr_listen']],
    doc: { visual: 'The phone fills the frame: an ordinary home screen with one free slot. A new icon falls into it with a thump and a sparkle – navy, with a mint smiley – and a badge: “new”. Its name writes itself underneath: “translate”. A thumb opens it.', acting: 'Biscuit slides in beside the phone, sniffs, and tilts his head at it, ears up.', camera: 'Insert, pushing in toward the new icon on its name.', env: 'Bedroom, warm morning light.', audio: 'Notification bells, sparkle, a pop for the badge, a tap and the app’s own rising bloop.', transition: 'Cut on “You point it…”.' } },
  { id: '1.1d', start: T11.d, build: bed,
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([-0.25 + 0.15 * p, 1.75, 4.2 - 0.3 * p], [0.12, 1.2, -0.2], 31);
      const d = R.dog; d.reset(t).idle(t); d.p.x = 0.76; d.p.y = 0.56; d.p.z = 0.35; d.p.yaw = -0.6; d.p.sit = 1; d.express(t < D.dog ? 'happy' : 'confused'); d.p.headTilt = 0.42 * pop(t, D.dog, 0.3) - 0.05; d.p.ears = 0.5; d.p.lookX = -0.6; d.apply();
      const m = sitInBed(R.m, t, -0.5, -0.45); m.p.yaw = 0.65; m.mood([[0, 'sleepy'], [D.point + 0.1, 'suspicious'], [D.dog + 0.2, 'hopeful']], t); const r = tw(t, D.point - 0.15, D.point + 0.2, 0, 1, ease.outBack);
      m.p.handL = [0.3, 0.02, 0.2]; const hw = [lerp(-0.25, -0.06, r), lerp(0.85, 1.12, r), lerp(0.1, 0.22, r)]; m.p.handWorldR = hw; m.lookAt([0.66, 1.2, 0.5], 0.8); m.p.tuft = 0.4 * wobble(t, 0, 4, 4); m.apply();
      const q = m.handWorld('R'); R.ph.root.position.set(q.x, q.y + 0.1, q.z + 0.05); R.ph.root.rotation.set(0.1, PI + 1.15 + 0.7, 0); R.ph.root.rotation.y = -0.9;
      R.ph.redraw((c, w, h) => tr.drawLive(c, w, h, { state: 'listening', t }));
      const hd = d.headWorld(0, 0.02, 0.05); tr.listen(S, t, { at: hd, r: 205, t0: D.point + 0.15 }); tr.chip(S, t, { from: 'dog', state: 'listening', at: d.headWorld(0, 0.1, 0), dy: -262, size: 46, t0: D.dog - 0.1 });
    },
    sfx: [[0, 'rustle'], [D.point - 0.1, 'swish'], [D.point + 0.15, 'tr_listen'], [D.dog, 'squeak', { gain: -5 }], [D.dog + 0.1, 'tr_think', { dur: 0.7, gain: -3 }]],
    doc: { visual: 'Mango sits up in bed, hair in ruins, and points the phone at Biscuit on the duvet. Mint corner brackets lock onto the dog; a chip reads “dog · listening…”.', acting: 'Sleepy → suspicious squint → a flicker of hope; Biscuit tilts his head as far as it will go.', camera: 'Medium two-shot, slow push-in.', env: 'Bedroom, duvet, sunrise.', audio: 'Rustling duvet, the translator’s listening tone, soft decoding ticks.', transition: 'Hard cut into the flashback montage.' } },
  montage('1.1e', T11.e, 'sun', 0), montage('1.1f', T11.f, 'rain', 1), montage('1.1g', T11.g, 'snow', 2),
  { id: '1.1h', start: T11.h, build(S) { const R = bed(S); R.puff = fx.puff({ parent: S.scene, pos: [0.4, 0.75, 0.35], r: 0.45, color: 0xffffff, dur: 0.6 }); return R; },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([-0.55 - 0.25 * p, 1.6, 5.1 - 0.15 * p], [-0.55 - 0.3 * p, 1.05, 0], 33);
      const d = R.dog, u = clamp((t - H.go) / 0.36), v = clamp((t - H.land) / 0.42); d.reset(t).idle(t); d.express(t < H.up ? 'neutral' : 'excited');
      d.p.x = lerp(0.62, -1.15, u) - 2.6 * v; d.p.y = lerp(0.56, 0, ease.in(u)) + 0.5 * Math.sin(u * PI); d.p.z = lerp(0.35, 1.5, ease.out(u)) + 0.4 * v; d.p.sit = 1 - tw(t, H.go - 0.12, H.go); d.p.yaw = lerp(-0.3, -1.25, tw(t, H.go - 0.12, H.go + 0.05)); d.p.ears = 1.1 * pop(t, H.up, 0.16); d.p.tongue = 0;
      d.p.headYaw = -0.5 * tw(t, H.up, H.up + 0.1) * (1 - u); d.p.squash -= 0.2 * bump(t, H.go - 0.16, 0.18); if (v > 0 && v < 1) d.walk(v * 6, 1); if (u > 0 && u < 1) { d.p.pawFL = [0, 0.1, 0.2]; d.p.pawFR = [0, 0.1, 0.2]; } d.apply(); R.puff.update(t - H.go);
      const m = R.m, out = clamp((t - H.go - 0.22) / 0.34);
      if (out < 1) { sitInBed(m, t, lerp(-0.5, -1.0, out), lerp(-0.45, 0.95, out)); m.p.y = lerp(0.3, 0, out) + 0.35 * Math.sin(out * PI); if (out > 0) m.showLegs(true); m.p.yaw = lerp(0.6, -0.9, out); m.p.rollZ = 0.25 * Math.sin(out * PI); }
      else { m.reset(t).idle(t); m.showLegs(true); m.walkBetween(t, H.go + 0.56, S.dur + 0.35, [-1.0, 0.95], [-2.75, 1.5], { cycles: 3 }); m.p.yaw = -0.85; m.p.lean = 0.24; m.p.rollZ = 0.12 * Math.sin(t * 13); }
      m.mood([[0, 'hopeful'], [H.up + 0.1, 'confused'], [H.go + 0.1, 'shock'], [H.go + 0.7, 'worried']], t); m.gesture('holdR'); if (out > 0) { m.p.handL = [0.5, 0.4, 0.05]; m.p.handR = [-0.3, 0.32, 0.42]; } m.p.tuft = Math.sin(t * 15) * 0.4 * out; m.apply();
      const q = m.handWorld('R'); R.ph.root.position.set(q.x, q.y + 0.11, q.z + 0.05); R.ph.root.rotation.set(0.2, -0.5, 0);
      S.ov.label({ text: 'clack!', x: 330, y: 330, size: 92, t, t0: H.clack, t1: H.go + 0.55, rot: -0.12 });
    },
    sfx: [[H.clack, 'clunk', { pan: -0.7, gain: 2 }], [H.up, 'squeak'], [H.go, 'whoosh'], [H.go + 0.02, 'boing', { gain: -5 }], [H.land, 'footstep', { n: 5, pan: -0.4 }], [H.go + 0.56, 'thud'], [H.go + 0.65, 'footstep', { n: 3, pan: -0.2 }]],
    doc: { visual: 'Now. Somewhere in the house the letterbox goes “clack!”. Biscuit launches off the bed like a rocket; Mango tumbles out after him, phone held high.', acting: 'Biscuit: ears straight up, crouch, launch. Mango: hope → confusion → panic, one-legged stumble.', camera: 'Wide on the bed, drifting left with the chase.', env: 'Bedroom, duvet flying.', audio: 'A metallic clack from the left, spring, paws on wood, a heavy landing.', transition: 'Cut on “you hear”, running into the front room.' } },
  { id: '1.1i', start: T11.i, build(S) { const R = frontRoom(S); R.big = bigPhone(S, [-0.62, 1.12, 2.0], [0, 0.2, 0.05], 0.4, 0.68); return R; },
    update(S, t, R) {
      const p = push(S, t, ease.inOut); S.stage.cam([-0.15 + 0.13 * p, 1.4, 4.35 - 0.6 * p], [0.0 + 0.02 * p, 1.16, 0], 32);
      const m = R.mail; m.reset(t).idle(t, 0.6); m.walkBetween(t, -1, S.dur + 0.1, [-0.7, -6], [-0.8, -2.5], { cycles: 6 }); m.mood([[0, 'happy']], t); m.gesture('holdR'); m.apply();
      const d = onSill(R.dog, t, 0.62, PI + 1.05); d.express('excited'); d.p.tongue = 0; d.p.headYaw = 0.5; d.p.x += 1.1 * (1 - tw(t, 0, 0.22, 0, 1, ease.out)); const hush = tw(t, S.dur - 0.5, S.dur - 0.15); d.p.headPitch = -0.12 * hush; d.p.squash += 0.05 * hush; bark(d, t, [0.42, 0.68, 1.08, 1.32]); d.apply();
      const wob = 1 - tw(t, 0, 0.9); R.big.root.position.set(-0.62 + 0.05 * wob * Math.sin(t * 17), 1.12 + 0.05 * wob * Math.sin(t * 13) - 0.6 * (1 - tw(t, 0.05, 0.35, 0, 1, ease.out)), 2.0);
      R.big.draw((c, w, h) => { tr.drawLive(c, w, h, { state: 'listening', t, level: 0.4 + 0.6 * Math.abs(Math.sin(t * 9)) }); });
      if (t < 1.75) tr.raw(S, t, { text: 'woof! woof!', at: d.headWorld(0, 0.1, 0.3), t0: 0.4, t1: 1.6, size: 84, side: 'right', dy: -215, seed: 5 });
      const h = d.headWorld(0, 0.02, 0.05); tr.listen(S, t, { at: h, r: 180, t0: 0.75 });
    },
    sfx: [[0, 'footstep', { n: 2 }], [0.12, 'pat'], [0.4, 'bark'], [0.75, 'tr_listen'], [1.06, 'bark', { pitch: 1 }], [0.9, 'tr_think', { dur: 1.1 }], [bs('1.2') - 0.44 - T11.i, 'music_stop', { dur: 2.3 }]],
    doc: { visual: 'Over the phone, straight at the window: Biscuit is already on the window seat, barking his head off; outside, the mail carrier strolls up the path. On the screen the waveform dances – the app is listening, and something is coming through.', acting: 'Biscuit skids into place, barks, then draws a huge breath. The phone trembles in Mango’s hand.', camera: 'Slow push-in on dog and phone.', env: 'Terracotta front room, window onto a sunny garden and toy-town houses.', audio: 'Barks, the listening tone, decoding ticks – then the music stops dead.', transition: 'Cut in the silence to the other side of the glass.' } },
];

// ───────────────────────── 1.2 — the first translated words ─────────────────────────
const A2 = { i1: at('1.2', 'Intruder') - T12.a, i2: at('1.2', 'Intruder', 2) - T12.a };
const B2 = { he: at('1.2', "He's") - T12.b, end: at('1.2', 'leaving', 1, 'e') - T12.b };
const C2 = { did: at('1.2', 'I did') - T12.c, saved: at('1.2', 'I saved') - T12.c, house: at('1.2', 'house') - T12.c, again: at('1.2', 'Again') - T12.c };
const D2 = { w: at('1.2', "You're") - T12.d };
function heroRoom(S) { const R = frontRoom(S); R.m = pyjama(); S.scene.add(R.m.root); R.ph = props.phone(); R.m.attach(R.ph.root, 'handR', { pos: [0, 0.12, 0.05], rot: [0.4, PI, 0], scale: 1.25 }); return R; }

const s12 = [
  { id: '1.2a', start: T12.a, build(S) { const R = frontRoom(S, { outside: true }); R.letters = [0, 1].map((i) => props.paper({ parent: S.scene, w: 0.26, h: 0.17, draw: (c, w, h) => { c.fillStyle = i ? '#fff3c4' : '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9bfae'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, h * 0.55); c.lineTo(w, 0); c.stroke(); } })); return R; },
    update(S, t, R) {
      const k = tw(t, A2.i1 - 0.05, A2.i1 + 0.15, 0, 1, ease.outBack) + tw(t, A2.i2 - 0.05, A2.i2 + 0.12, 0, 1, ease.outBack), sh = 0.02 * (bump(t, A2.i1, 0.3) + bump(t, A2.i2, 0.3)) * Math.sin(t * 60);
      const k1 = Math.min(k, 1), k2 = Math.max(0, k - 1); S.stage.cam([-0.3 + 0.6 * k2 + sh, 1.36, -4.45 + 0.2 * k1 + 1.15 * k2], [-0.66 + 0.96 * k2, 1.4 + 0.03 * k2 + sh, 0], 31);
      const d = onSill(R.dog, t, 0.42, PI + 0.1); d.express('excited'); d.p.tongue = 0; d.p.browRot = -0.45; d.p.browY = -0.02; d.p.ears = 0.5; d.p.eyeScale = 1.1; const I = tw(t, 0, A2.i1 - 0.05); d.p.headPitch = -0.2 * I * (1 - tw(t, A2.i1, A2.i1 + 0.1));
      const roar = (h) => clamp((t - h) / 0.07) * (1 - clamp((t - h - 0.62) / 0.14)); const r = Math.max(roar(A2.i1), roar(A2.i2)); d.p.mouth = r * (1.05 + 0.15 * Math.sin(t * 38)); d.p.headPitch -= 0.42 * r; d.p.lidTilt = 0.35; d.p.lidU = 0.12; d.p.squash += 0.09 * r; d.p.ears = 0.5 + 0.7 * r; d.p.bounce += 0.05 * (bump(t, A2.i1, 0.28) + bump(t, A2.i2, 0.28)); d.p.headTilt += 0.05 * r * Math.sin(t * 42); d.p.z = 0.42 - 0.08 * r; d.apply();
      const m = R.mail; m.reset(t).idle(t); m.p.x = -1.36; m.p.z = -0.95; m.mood([[0, 'pleased'], [A2.i2 + 0.2, 'happy']], t); const drop = (t0) => bump(t, t0, 0.5);
      m.p.yaw = PI + 0.2; const inn = Math.max(drop(0.35), drop(1.25)); m.p.handWorldL = [lerp(-1.75, -1.88, inn), lerp(0.98, 1.06, inn), lerp(-1.5, -1.2, inn)]; m.p.headYaw = 0.25; m.p.headPitch = 0.12; m.p.bounce += 0.012 * Math.sin(t * 7); m.apply();
      const q = m.handWorld('L'); R.letters.forEach((l, i) => { const t1 = i ? 1.5 : 0.6; l.visible = t < t1 && (i === 0 || t > 0.75); l.position.set(q.x, q.y + 0.06, q.z - 0.08); l.rotation.set(0.2, PI + 0.3, 0.2); });
      const hp = S.stage.project(d.headWorld(0, -0.05, 0)); if (r > 0) S.ov.add((c) => { c.save(); c.globalAlpha = 0.9 * r; c.strokeStyle = '#fff'; c.lineWidth = 11; c.lineCap = 'round'; const R0 = 190 + 70 * k2 + 14 * Math.sin(t * 50); for (const a of [-0.5, -0.12, 0.26, PI - 0.26, PI + 0.12, PI + 0.5]) { c.beginPath(); c.moveTo(hp[0] + Math.cos(a) * R0, hp[1] + Math.sin(a) * R0); c.lineTo(hp[0] + Math.cos(a) * (R0 + 62), hp[1] + Math.sin(a) * (R0 + 62)); c.stroke(); } c.restore(); });
      const o = { from: 'dog', at: d.headWorld(0, 0.27, 0), mood: 'shout', size: 74, maxWidth: 900 };
      tr.say(S, t, { ...o, text: 'INTRUDER!', t0: A2.i1 - 0.4, t1: A2.i2 - 0.14, seed: 1 }); tr.say(S, t, { ...o, text: 'INTRUDER!', t0: A2.i2 - 0.08, decode: 0, seed: 4, size: 86 });
    },
    sfx: [[0, 'swish', { gain: -8 }], [A2.i1, 'tr_ding'], [A2.i1, 'bark', { gain: -3 }], [0.6, 'paper', { gain: -8, pan: 0.4 }], [A2.i2 - 0.05, 'tr_ding', { gain: -3 }], [A2.i2, 'bark', { gain: -2, pitch: 1 }], [1.52, 'clink', { gain: -8, pan: 0.4 }]],
    doc: { visual: 'From the garden: Biscuit behind the glass, paws on the sill, yelling – and for the first time we can read it. “INTRUDER!” … “INTRUDER!” In the foreground the mail carrier, half a metre away, calmly posts two letters.', acting: 'Biscuit takes a breath and gives it everything, brows down, whole head shaking; the mail carrier hums and sorts envelopes.', camera: 'Frontal through the window; punches in on each “INTRUDER!”.', env: 'Mint-painted house front, white window, red letterbox, morning sun.', audio: 'Silence, then the two-bell chime of the translator with each word, muffled barks, paper.', transition: 'Cut inside as he turns to go.' } },
  { id: '1.2b', start: T12.b, build(S) { const R = frontRoom(S); R.notes = fx.musicNotes({ parent: S.scene, pos: [-0.9, 1.5, -3], n: 4, size: 0.2, dur: 5 }); return R; },
    update(S, t, R) {
      const p = push(S, t); R.box.visible = false; S.stage.cam([1.75 - 0.1 * p, 1.62, 2.5 - 0.12 * p], [-0.25, 1.12, -0.9], 34);
      const m = R.mail; m.reset(t).idle(t); m.walkBetween(t, -0.4, 2.0, [-0.95, -2.5], [-0.5, -6.2], { cycles: 5 }); m.p.rollZ = 0.05 * Math.sin(t * 9); m.apply(); R.notes.root.position.set(m.p.x + 0.1, 1.35, m.p.z); R.notes.update(t + 1);
      const d = onSill(R.dog, t, 0.42, PI + 1.0); d.express(t < B2.end ? 'neutral' : 'proud'); d.p.headYaw = 0.85; d.p.ears = 0.3; d.p.lookX = -0.5; d.p.lidTilt = -0.1; bark(d, t, [B2.he, B2.he + 0.3], 0.4); const huff = bump(t, B2.end, 0.3); d.p.squash -= 0.06 * huff; d.p.mouth = Math.max(d.p.mouth, 0.3 * huff); d.p.headPitch += 0.12 * huff; d.apply();
      tr.say(S, t, { text: '…he’s leaving.', from: 'dog', mood: 'quiet', at: d.headWorld(0, 0.27, 0), t0: B2.he - 0.4, size: 72 });
    },
    sfx: [[B2.he, 'tr_ding', { gain: -4 }], [0.15, 'footstep', { n: 4, gain: -8, pan: -0.3 }], [B2.he + 0.25, 'tweet', { gain: -9, pan: -0.3 }], [B2.end, 'snort', { gain: -8 }]],
    doc: { visual: 'Over Biscuit’s shoulder: the mail carrier ambles back down the path, whistling. A small bubble: “…he’s leaving.”', acting: 'The bark deflates into a huff; Biscuit narrows his eyes and follows the man until he is truly gone.', camera: 'Over-the-shoulder, high three-quarter, gentle push.', env: 'Front room window, garden, street in the sun.', audio: 'Soft translator chime, receding steps, a whistled phrase, one huff through the nose.', transition: 'Cut on “I did it”.' } },
  { id: '1.2c', start: T12.c, build: heroRoom,
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([-0.1, 1.45, 4.75 - 0.3 * p], [-0.02, 1.27, 0.4], 32);
      const m = R.mail; m.root.visible = false;
      const d = R.dog, turn = tw(t, -0.1, 0.24, 0, 1, ease.out); d.reset(t).idle(t); d.p.x = 0.66; d.p.y = SEAT; d.p.z = 0.5; d.p.sit = 1; d.p.yaw = lerp(-2.3, -0.42, turn); d.express('proud'); d.p.tail = 1.8; d.p.tailLift = 0.8; d.p.lookX = -0.4;
      for (const [b, k] of [[C2.did, 1], [C2.saved, 0.7], [C2.house, 1.1], [C2.again, 1]]) { const u = bump(t, b - 0.03, 0.3) * k; d.p.bounce += 0.035 * u; d.p.mouth = Math.max(d.p.mouth, 0.7 * u); d.p.headPitch -= 0.14 * u; } d.p.bodyPitch = -0.1 - 0.06 * tw(t, C2.again, C2.again + 0.25); d.p.headPitch -= 0.08; d.apply();
      const h = R.m; h.reset(t).idle(t); h.p.x = -0.85; h.p.z = 0.85; h.p.yaw = 0.32; h.gesture('holdR'); h.p.handR = [-0.16, 0.24, 0.42];
      h.mood([[0, 'shock'], [C2.saved - 0.1, 'confused'], [C2.house + 0.1, 'suspicious'], [C2.again + 0.15, 'deadpan']], t);
      const down = kf(t, [[0, 0], [C2.did + 0.35, 0], [C2.did + 0.5, 1], [C2.saved + 0.1, 1], [C2.saved + 0.25, 0], [C2.house + 0.2, 0], [C2.house + 0.35, 1], [C2.again, 1], [C2.again + 0.18, 0]]);
      h.p.lookX = lerp(0.85, -0.2, down); h.p.lookY = lerp(0, -0.4, down); h.p.headYaw = lerp(0.38, -0.12, down); h.p.headPitch = 0.2 * down; h.p.blink = bump(t, C2.saved + 0.12, 0.16); h.apply();
      R.ph.redraw((c, w, hh) => tr.drawLive(c, w, hh, { state: 'result', text: t < C2.saved ? 'i did it.' : t < C2.again ? 'i saved the house.' : 'again.', t }));
      const o = { from: 'dog', at: d.headWorld(0, 0.27, 0), decode: 0, size: 66, maxWidth: 760 };
      tr.say(S, t, { ...o, text: 'i did it.', t0: C2.did - 0.08, t1: C2.saved - 0.2 }); tr.say(S, t, { ...o, text: 'i saved the house.', t0: C2.saved - 0.08, t1: C2.again - 0.2, seed: 2 }); tr.say(S, t, { ...o, text: 'again.', t0: C2.again - 0.08, seed: 3 });
    },
    sfx: [[0, 'swish', { gain: -6 }], [C2.did - 0.08, 'tr_ding', { gain: -4 }], [0.2, 'tail_thump', { n: 6, gain: -4 }], [C2.saved - 0.08, 'tr_ding', { gain: -4 }], [C2.again - 0.08, 'tr_ding', { gain: -4 }], [C2.again + 0.2, 'tail_thump', { n: 2, gain: -4 }]],
    doc: { visual: 'Biscuit turns to Mango, chest out: “i did it.” – “i saved the house.” – “again.” Mango stands there in his pyjamas with the phone.', acting: 'Biscuit swells with every line, tail thumping the cushion; Mango looks at the phone, at the dog, at the phone, at the dog: shock → doubt → deadpan.', camera: 'Medium two-shot, slow push-in.', env: 'Front room, garden behind the window – empty, safe.', audio: 'A translator chime per line, proud tail thumps.', transition: 'Cut to a close-up.' } },
  { id: '1.2d', start: T12.d, build: frontRoom,
    update(S, t, R) {
      R.mail.root.visible = false; const d = R.dog; d.reset(t).idle(t, 0.5); d.p.x = 0.3; d.p.y = SEAT; d.p.z = 0.5; d.p.sit = 1; d.p.yaw = -0.35; d.express('proud'); d.p.lidU = 0.46; d.p.headPitch = -0.12 - 0.1 * tw(t, D2.w, D2.w + 0.5); d.p.headTilt = 0.1; d.p.bodyPitch = -0.12; d.p.tongue = 0; d.p.mouth = 0.4 * bump(t, D2.w, 0.24) + 0.4 * bump(t, D2.w + 0.24, 0.3); d.p.blink = bump(t, D2.w + 0.62, 0.34); d.apply();
      const p = push(S, t); S.stage.cam([-0.2, 1.24, 2.6 - 0.22 * p], [0.12, 1.36, 0.6], 27);
      tr.say(S, t, { text: 'you’re welcome.', from: 'dog', at: d.headWorld(0, 0.24, 0), decode: 0, t0: D2.w - 0.1, size: 76, maxWidth: 900 });
    },
    sfx: [[D2.w - 0.08, 'tr_ding']],
    doc: { visual: 'Close-up of a hero. Biscuit, half-closed eyes, morning light on the brow: “you’re welcome.”', acting: 'Chin up, slow noble blink, not a trace of irony.', camera: 'Low close-up, creeping in.', env: 'Window and garden glowing behind him.', audio: 'One clean translator chime.', transition: 'Cut to Mango.' } },
  { id: '1.2e', start: T12.e, build: heroRoom,
    update(S, t, R) {
      R.mail.root.visible = false; const d = R.dog; d.reset(t).idle(t); d.p.x = 0.95; d.p.y = SEAT; d.p.z = 0.5; d.p.sit = 1; d.p.yaw = -0.8; d.express('happy'); d.p.tongue = 0.9; d.p.tail = 1.6; d.apply();
      const h = R.m, k = tw(t, 0.12, 0.5, 0, 1, ease.inOut); h.reset(t).idle(t, 0.4); h.p.x = -0.1; h.p.z = 0.95; h.p.yaw = 0.3; h.gesture('holdR'); h.p.handR = [-0.34, 0.0, 0.32]; h.mood([[0, 'deadpan']], t); h.p.lookX = lerp(0.85, -0.1, tw(t, 0.05, 0.25)); h.p.headYaw = lerp(0.45, -0.28, k); h.p.blink = bump(t, 0.6, 0.18); h.apply();
      const p = push(S, t); S.stage.cam([0.05, 1.42, 4.45 - 0.22 * p], [-0.2, 1.3, 0.9], 28);
      S.ov.label({ text: 'six years.', x: 390, y: 270, size: 100, t, t0: 0.12, arrowTo: [720, 480], arrowFrom: [60, 70], bend: 0.25 });
    },
    sfx: [[0.14, 'pop'], [0.35, 'cricket', { gain: -4 }], [0.1, 'pant', { dur: 0.9, gain: -8, pan: 0.4 }]],
    doc: { visual: 'Mango turns, very slowly, to the camera. Behind him the hero pants happily. Label: “six years.”', acting: 'Pure deadpan, one slow blink.', camera: 'Medium close-up, almost still.', env: 'Front room.', audio: 'A cricket, happy panting.', transition: 'Hard cut on “So”.' } },
];

// ───────────────────────── 1.3 — the question · the cartoon version · the realistic version ─────────────────────────
const T13 = { a: bs('1.3') - 0.1, b: at('1.3', 'Not the') - 0.14, c: at('1.3', 'The realistic') - 0.1, d: at('1.3', 'The one') - 0.12, e: at('1.3', 'file') - 0.12, f: at('1.3', 'complaint', 1, 'e') - 0.12 };
const T14 = { a: bs('1.4') - 0.12, b: at('1.4', 'This is') - 0.12, c: at('1.4', "and I'll") - 0.1, d: at('1.4', 'And stay') - 0.12, e: at('1.4', "and it's") - 0.1 };
const A3 = { hap: at('1.3', 'happens') - T13.a, title: at('1.3', 'what') - T13.a, talk: at('1.3', 'talk') - T13.a };
const B3 = { cart: at('1.3', 'cartoon') - T13.b, sing: at('1.3', 'sing') - T13.b, x: at('1.3', 'dishes') - T13.b + 0.08 };
const C3 = { real: at('1.3', 'realistic') - T13.c };
const D3 = { cat: at('1.3', 'cat') - T13.d };
const E3 = { file: at('1.3', 'file') - T13.e, comp: at('1.3', 'complaint') - T13.e };

function drawComplaint(c, w, h) {
  const s = w / 600; c.save(); c.scale(s, s); const Hh = h / s; c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 600, Hh); c.fillStyle = '#ff7b6b'; c.fillRect(0, 0, 600, 26);
  txt(c, 'complaint', 300, 112, 96, INK); txt(c, '#1 of 847', 300, 212, 84, '#e8453c');
  const rows = [['from', 'duchess'], ['about', 'you']]; rows.forEach(([a, b], i) => { const y = 330 + i * 92; txt(c, a, 50, y, 40, '#8a86a0', 'left', 800); txt(c, b, 210, y, 58, INK, 'left'); c.fillStyle = '#d9d2c2'; c.fillRect(50, y + 38, 500, 4); });
  tr.paw(c, 470, Hh - 90, 120, '#e8453c', -0.25); c.restore();
}
/** kitchen + a table in the foreground, Duchess on it */
function catDesk(S) {
  const R = { set: rooms.kitchen(S, { time: 'morning' }), m: cast('mango'), cat: new Cat({ parent: S.scene }) }; S.scene.add(R.m.root); R.set.laptop.visible = false; R.set.fscreen.face(0, { color: '#2c6f78', glow: 0 });
  rooms.diningTable({ parent: S.scene, pos: [-0.75, 0, 0.75], w: 2.3, d: 0.95, color: 0xf6efe0 });
  R.paper = props.paper({ parent: S.scene, w: 0.5, h: 0.62, draw: drawComplaint }); return R;
}
const TOP = 0.665;

const s13 = [
  { id: '1.3a', start: T13.a,
    build(S) { const R = { set: cyc(S, 'sun'), m: cast('mango'), dog: new Dog({ parent: S.scene }), cat: new Cat({ parent: S.scene }), hen: new Bird({ kind: 'hen', parent: S.scene, scale: 1.25 }), goose: new Bird({ kind: 'goose', parent: S.scene }), sq: new Squirrel({ parent: S.scene, scale: 1.55 }) }; S.scene.add(R.m.root); R.ph = props.phone({ parent: S.scene }); R.ph.root.scale.setScalar(1.35); R.glow = glow(0x63f5e1, 1.6, 0.4, { parent: S.scene }); return R; },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([0, 1.5 + 0.1 * p, 6.2 - 0.35 * p], [0, 1.38, 0], 30);
      const m = R.m, up = tw(t, 0.05, 0.4, 0, 1, ease.outBack); m.reset(t).idle(t); m.p.z = -0.35; m.mood([[0, 'determined'], [A3.hap, 'wow'], [A3.talk, 'grin']], t); m.p.handR = [-0.42, lerp(0.1, 0.62, up), 0.3]; m.p.handL = [0.34, 0.02, 0.22]; m.p.bounce += 0.02 * bump(t, A3.hap, 0.3); m.p.lookX = -0.7; m.p.lookY = 0.1; m.p.headYaw = -0.25; m.apply();
      const q = m.handWorld('R'), P = [q.x, q.y + 0.14, q.z + 0.05]; R.ph.root.position.set(...P); R.ph.root.rotation.set(0, 0.1, 0.06); R.ph.redraw((c, w, h) => { c.fillStyle = NAVY; c.fillRect(0, 0, w, h); tr.drawAppIcon(c, w / 2, h / 2, w * (0.78 + 0.05 * Math.sin(t * 6)), {}); }); R.glow.position.set(P[0], P[1], P[2] + 0.02); R.glow.material.opacity = 0.35 + 0.4 * bump(t, A3.hap - 0.05, 0.5);
      const look = tw(t, A3.hap - 0.02, A3.hap + 0.14, 0, 1, ease.outBack); const sees = (r, x, z, yaw, away, ey) => { r.p.x = x; r.p.z = z; r.p.yaw = yaw; let g = Math.atan2(P[0] - x, P[2] + 0.9 - z) - yaw; g = clamp(g, -0.95, 0.95); r.p.headYaw = lerp(away, g, look); r.p.headPitch = lerp(0, -0.22, look); };
      const d = R.dog; d.reset(t).idle(t); d.p.sit = 1; d.express(t < A3.hap ? 'neutral' : 'excited'); d.p.ears = 0.9 * look; d.p.tail = 1.5 * look; sees(d, -1.25, 0.35, 0.3, -0.7); d.apply();
      const c = R.cat; c.reset(t).idle(t); c.express('smug'); sees(c, 1.0, 0.45, -0.25, 0.6); c.p.headPitch *= 0.5; c.apply();
      const h = R.hen; h.reset(t).idle(t); h.express(t < A3.hap ? 'neutral' : 'alarmed'); h.p.peck = 1 - tw(t, A3.hap - 0.15, A3.hap); sees(h, -2.15, 0.2, 0.35, 0); h.apply();
      const g = R.goose; g.reset(t).idle(t); g.express('judging'); sees(g, 2.2, -0.2, -0.45, 0.8); g.p.beak = 0.8 * bump(t, A3.talk, 0.4); g.apply();
      const s = R.sq; s.reset(t).idle(t); s.express(t < A3.hap ? 'neutral' : 'shocked'); sees(s, 1.72, 0.7, -0.3, 0.7); s.p.tail = look; s.apply();
      ui.bigTitle(S, t, { lines: ['what happens when', 'AI lets animals talk?'], t0: A3.title - 0.05, y: 228, size: 128, perWord: (A3.talk - A3.title) / 8, accent: { word: 'animals talk?', color: MINT } });
    },
    sfx: [[0, 'whoosh'], [A3.title, 'pop'], [A3.hap, 'swish'], [A3.hap + 0.03, 'tr_listen', { gain: -2 }], [A3.hap + 0.3, 'cluck', { pan: -0.5, gain: -6 }], [A3.talk, 'goose', { pan: 0.5, gain: -4 }]],
    doc: { visual: 'Title moment. Mango, dressed now, holds the glowing phone up in the middle of a sunny studio; a hen, Biscuit, Duchess, a squirrel and a goose snap their heads round to it at the same instant. The title writes itself: “what happens when AI lets animals talk?”', acting: 'Everyone minds their own business – then five pairs of eyes lock on one phone. The goose has the last word.', camera: 'Wide, symmetrical, slow push-in.', env: 'Seamless yellow studio.', audio: 'Whoosh, the translator tone as the heads turn, a cluck, a honk on “talk”.', transition: 'Cut on “Not”.' } },
  { id: '1.3b', start: T13.b,
    build(S) {
      const R = { set: rooms.kitchen(S, { time: 'morning' }) }; R.set.fridge.visible = false; R.set.coffee.visible = false; R.set.mug.visible = false; R.set.laptop.visible = false; R.set.toaster.visible = false;
      S.stage.look({ lightCol: 0xffe3ee, shadeCol: 0xd9b8f0, rimCol: 0xfff2b0, rim: 0.7, skyCol: 0xffd9ee }); S.stage.light([-0.35, 0.8, 0.6], [-1.5, 0.8, -0.8], 3.4);
      R.birds = ['bluebird', 'robin', 'finch'].map((kind, i) => new Bird({ kind, parent: S.scene, scale: 2.1, seed: 5 + i }));
      R.plate = group({ parent: S.scene, pos: [-1.95, 1.04, -0.75] }); mesh(geo.cyl(0.3, 0.3, 0.035, 36), toon(0xffffff, { spec: 0.6 }), { parent: R.plate, rot: [PI / 2, 0, 0] }); mesh(geo.torus(0.23, 0.014, 8, 36), toon(0x7fb8ff), { parent: R.plate, pos: [0, 0, 0.02], cast: false });
      const tw1 = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#ff9ec4'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let i = 0; i < 8; i++) c.fillRect(i * 32, 0, 14, h); }); R.towel = [0, 1, 2, 3].map(() => mesh(geo.rbox(0.23, 0.2, 0.025, 0.01), toon(0xffffff, { map: tw1.tex }), { parent: S.scene }));
      R.sq = new Squirrel({ parent: S.scene, scale: 1.7, pos: [-0.62, 0.62, -1.0] }); R.cups = [0, 1, 2, 3].map((i) => { const g = group({ parent: S.scene }); mesh(geo.lathe([[0.03, 0], [0.09, 0.02], [0.11, 0.1], [0.095, 0.1], [0.07, 0.03]], 24), toon([0xffd6e8, 0xd6ecff, 0xfff0b8, 0xd9f7dc][i]), { parent: g }); mesh(geo.torus(0.032, 0.01, 8, 16), toon(0xffffff), { parent: g, pos: [0.13, 0.055, 0] }); return g; });
      R.sp = fx.sparkles({ parent: S.scene, pos: [-1.7, 1.25, -0.5], n: 18, r: 0.95, color: 0xfff2a8 }); return R; },
    update(S, t, R) {
      const p = push(S, t), stop = t > B3.x, a = Math.min(t, B3.x); S.stage.cam([-1.55, 1.4, 3.1 - 0.3 * p], [-1.55, 1.24, -0.8], 30, 0.015 * Math.sin(a * 1.6));
      const rub = 0.13 * Math.sin(a * 7), py = 1.04 + 0.03 * Math.sin(a * 3.5); R.plate.position.y = py; R.plate.rotation.z = a * 0.9;
      const E = [[-2.42 + rub, py + 0.24 - rub * 0.4, -0.52], [-1.48 + rub, py + 0.24 + rub * 0.4, -0.52]];
      R.birds.slice(0, 2).forEach((b, i) => { const s = i ? 1 : -1; b.reset(t).idle(a); b.express(stop ? 'alarmed' : 'happy'); b.p.fly = 1; b.flap(a * 4 + i * 0.4); b.p.x = E[i][0] + s * 0.17; b.p.y = E[i][1] - 0.1 + 0.03 * Math.sin(a * 9 + i); b.p.z = -0.52; b.p.yaw = -s * 1.0; b.p.headYaw = stop ? s * 0.5 : 0; b.p.beak = 0.3; b.apply(); });
      const f = R.birds[2]; f.reset(t).idle(a); f.express(stop ? 'alarmed' : 'happy'); f.p.x = -1.95; f.p.y = py + 0.3; f.p.z = -0.75; f.p.sing = stop ? 0 : 1; f.p.wingL = f.p.wingR = stop ? 0.1 : 0.5 + 0.3 * Math.sin(a * 6); f.p.sway = 0.15 * Math.sin(a * 5); f.apply();
      R.towel.forEach((m, i) => { const u = (i + 0.5) / 4, y = lerp(E[0][1], E[1][1], u) - 0.34 * Math.sin(u * PI) - 0.02; m.position.set(lerp(E[0][0], E[1][0], u), y, -0.6 + 0.05 * Math.sin(u * PI)); m.rotation.z = -0.95 * Math.cos(u * PI); });
      const s = R.sq; s.reset(t).idle(a); s.express(stop ? 'shocked' : 'smug'); s.p.yaw = 0.5; const top3 = tw(t, 0.9, 1.35, 0, 1, ease.inOut), top4 = tw(t, 1.7, 2.2, 0, 1, ease.inOut), y0 = 0.62, st = 0.075, cx = -0.2, lf = stop ? 0 : 1;
      s.p.armL = [0.1, 0.17 + 0.05 * Math.sin(a * 6) * lf, 0.07]; s.p.bounce = 0.006 * Math.abs(Math.sin(a * 6)); s.p.headYaw = 0.35; s.apply(); const tip = 0.12 * wobble(t, B3.x, 2.2, 1.6);
      R.cups.forEach((g, i) => { const k = i < 2 ? 1 : i === 2 ? top3 : top4; g.position.set(lerp(-0.45, cx, k) + tip * 0.25 * i, y0 + lerp(0.22, i * st, k) + 0.12 * Math.sin(k * PI), lerp(-0.85, -0.95, k)); g.visible = i < 2 || t > (i === 2 ? 0.6 : 1.45); g.rotation.z = -tip * i * 0.5; });
      R.sp.update(t + 1); vignette(S, '255,214,236', 0.95); ui.tint(S, '#ffd9f0', 0.12);
      tr.raw(S, t, { text: '♪ ♫ ♪', at: [1150, 520], t0: Math.max(0.1, B3.sing - 1.0), t1: B3.x - 0.02, size: 120, color: '#ffd23f', side: 'right', seed: 3 });
      ui.tag(S, t, { text: 'the cartoon version', icon: 'star', x: 960, y: 130, size: 62, t0: B3.cart - 0.1 });
      ui.crossOut(S, t, { x: 960, y: 590, w: 1080, h: 720, t0: B3.x, color: '#e8453c', width: 58 });
    },
    sfx: [[0, 'harp'], [0.3, 'tweet'], [0.8, 'tweet', { seed: 2, pan: -0.3 }], [B3.sing, 'tweet', { seed: 4 }], [B3.sing + 0.4, 'tweet', { seed: 3, pan: 0.3 }], [B3.cart - 0.1, 'pop', { gain: -5 }], [1.35, 'clink'], [2.2, 'clink', { pitch: 2 }], [B3.x, 'record_scratch'], [B3.x + 0.02, 'scribble']],
    doc: { visual: 'Storybook parody: a pastel kitchen full of sparkles. Two songbirds polish a floating plate with a tea towel, a third sings on top of it, a squirrel stacks teacups. Tag: “the cartoon version”. On “dishes” a fat red cross is scrawled over the whole thing.', acting: 'Blissful trilling and swaying; when the cross lands, everybody freezes, eyes wide.', camera: 'Dreamy, gently rolling push-in – which stops dead.', env: 'The kitchen in candy pastels, soft pink vignette.', audio: 'Harp glissando, birdsong, clinking china – record scratch.', transition: 'Hard cut to plain daylight.' } },
  { id: '1.3c', start: T13.c,
    build(S) {
      const R = { set: rooms.kitchen(S, { time: 'morning' }), dog: new Dog({ parent: S.scene }) }; S.stage.light([-0.35, 0.8, 0.6], [-2.4, 0.6, -0.5], 3.6); R.set.toaster.visible = false;
      const g = group({ parent: S.scene, pos: [-2.72, 0, -0.88] }), wh = toon(0xeef1f6), dk = toon(0x596078, { rim: 0 }), wire = toon(0xb9c2d4);
      mesh(geo.rbox(0.92, 0.5, 0.06, 0.02), dk, { parent: g, pos: [0, 0.29, 0.03], cast: false }); mesh(geo.rbox(0.92, 0.06, 0.6, 0.02), wh, { parent: g, pos: [0, 0.06, 0.34] }); mesh(geo.rbox(0.8, 0.02, 0.5, 0.01), dk, { parent: g, pos: [0, 0.095, 0.34], cast: false });
      for (const z of [0.12, 0.52]) mesh(geo.box(0.8, 0.02, 0.02), wire, { parent: g, pos: [0, 0.2, z] }); for (const x of [-0.4, 0.4]) mesh(geo.box(0.02, 0.02, 0.42), wire, { parent: g, pos: [x, 0.2, 0.32] });
      [-0.28, -0.14, 0.0, 0.16].forEach((x, i) => { const pl = mesh(geo.cyl(0.19, 0.19, 0.025, 28), toon([0xffffff, 0xbfe0ff, 0xffffff, 0xffffff][i]), { parent: g, pos: [x, 0.3, 0.3], rot: [0, 0, PI / 2] }); if (i === 3) { pl.rotation.set(0, 0.55, PI / 2 - 0.12); pl.position.z = 0.42; R.plate = pl; } });
      mesh(geo.rbox(1.24, 0.05, 0.2, 0.02), toon(0xffffff), { parent: S.scene, pos: [-3.3, 1.28, -1.52] });
      R.sp = ['sparrow', 'finch'].map((kind, i) => new Bird({ kind: 'sparrow', parent: S.scene, scale: 1.9, seed: 3 + i * 5 })); R.fry = mesh(geo.rbox(0.05, 0.05, 0.22, 0.02), toon(0xffd166), { parent: S.scene, pos: [-3.28, 1.33, -1.4], rot: [0, 1.2, 0] }); return R; },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([-2.1 - 0.05 * p, 1.35, 3.15 - 0.15 * p], [-2.4, 0.93, -0.8], 33); const mt = 0.38;
      const d = R.dog, lk = Math.sin(t * 13); d.reset(t).idle(t); d.p.x = -1.98; d.p.z = -0.28; d.p.yaw = -1.12; d.p.headDrop = 0.95; d.p.headPitch = 0.5 + 0.13 * lk; d.p.headYaw = 0.35 + 0.08 * Math.sin(t * 6.5); d.express('happy'); d.p.tongue = 1; d.p.mouth = 0.5 + 0.2 * lk; d.p.tail = 1.8; d.apply(); R.plate.rotation.x = 0.06 * lk;
      const [a, b] = R.sp; a.reset(t).idle(t); a.p.x = -3.55; a.p.y = 1.305; a.p.z = -1.44; a.p.yaw = 0.9; a.express('angry'); const y = clamp((t - mt) / 0.08) * (1 - clamp((t - mt - 0.75) / 0.2)); a.p.beak = y * (0.8 + 0.2 * Math.sin(t * 40)); a.p.fluff = 0.9 * y; a.p.wingL = a.p.wingR = 0.7 * y; a.p.lean = 0.3 * y; a.apply();
      b.reset(t).idle(t); b.p.x = -3.0 + 0.1 * tw(t, mt, mt + 0.15); b.p.y = 1.305; b.p.z = -1.44; b.p.yaw = -0.8; b.express(t < mt ? 'neutral' : 'alarmed'); b.p.lean = -0.3 * bump(t, mt, 0.8); b.apply();
      tr.say(S, t, { text: 'MINE!', from: 'sparrow', mood: 'shout', at: a.headWorld(0, 0.05, 0), side: 'up', decode: 0, t0: mt - 0.08, size: 58, seed: 2 });
      const q = S.stage.project(d.headWorld(0, 0.28, 0)); S.ov.label({ text: 'the realistic version', x: 1430, y: 225, size: 74, t, t0: C3.real - 0.12, arrowTo: [q[0] + 60, q[1] - 30], arrowFrom: [-10, 66], bend: -0.2 });
    },
    sfx: [[0, 'swish'], [0.1, 'slurp'], [0.38 - 0.05, 'tr_ding', { gain: -4, pan: -0.4 }], [0.4, 'tweet', { gain: 2, pan: -0.4, pitch: 3 }], [0.9, 'slurp', { pitch: 2 }], [C3.real - 0.1, 'pop']],
    doc: { visual: 'The same kitchen in ordinary light. Biscuit stands in the open dishwasher, licking a plate “clean”; on the windowsill one sparrow screams “MINE!” at another over a crumb. Label: “the realistic version”.', acting: 'Biscuit is devoted to the plate; the sparrow doubles in size with rage, the other leans back.', camera: 'Medium wide, locked, tiny push.', env: 'Yellow cabinets, white tiles, plain morning.', audio: 'Sloppy licking, one furious chirp, translator chime.', transition: 'Cut on “The one”.' } },
  { id: '1.3d', start: T13.d, build: catDesk,
    update(S, t, R) {
      const p = push(S, t, ease.inOut); S.stage.cam([-0.45, 1.5, 4.95 - 0.45 * p], [-0.42, 1.2, 0.5], 30);
      const c = R.cat; c.reset(t).idle(t, 0.4); c.p.x = -1.15; c.p.y = TOP; c.p.z = 0.72; c.p.yaw = 0.75; c.express('judging'); c.p.headYaw = 0.2; c.p.blink = 0; c.apply(); R.paper.position.set(-0.82, TOP + 0.006, 0.98); R.paper.rotation.set(-PI / 2, 0, 0.3);
      const m = R.m; m.reset(t).idle(t); m.p.x = 0.62; m.p.z = 0.55; m.p.yaw = -0.62; m.mood([[0, 'happy'], [D3.cat, 'surprise'], [D3.cat + 0.45, 'worried'], [D3.cat + 1.0, 'sheepish']], t); m.p.lookX = -0.85; m.p.headYaw = -0.3; m.pose([[0, 'holdR'], [D3.cat + 0.3, 'rest']], t); m.p.lean = -0.08 * tw(t, D3.cat, D3.cat + 0.3); m.apply();
      if (t < D3.cat + 0.4) { R.mug = R.mug || null; }
      const e = S.stage.project(c.headWorld(0, 0, 0.2)); const s = tw(t, D3.cat + 0.45, S.dur, 0, 1); if (s > 0) S.ov.add((x) => { const f = S.stage.project(m.headWorld(-0.1, 0.05, 0.35)); x.save(); x.globalAlpha = 0.85 * s; x.strokeStyle = '#fff'; x.lineWidth = 7; x.setLineDash([6, 22]); x.lineCap = 'round'; x.beginPath(); x.moveTo(e[0] + 90, e[1]); x.lineTo(lerp(e[0] + 90, f[0] - 150, s), lerp(e[1], f[1], s)); x.stroke(); x.restore(); });
    },
    sfx: [[0, 'whoosh', { gain: -8 }], [D3.cat, 'bell_small', { pan: -0.3 }], [D3.cat + 0.5, 'cricket', { gain: -6 }]],
    doc: { visual: 'Duchess sits on the kitchen table, bolt upright, staring at Mango. A dotted line of pure stare crosses the frame.', acting: 'She does not blink. Mango’s smile goes surprise → worry → guilt, leaning back.', camera: 'Medium two-shot, slow creeping push-in.', env: 'Morning kitchen, pale table.', audio: 'A tiny collar bell, then silence with one cricket.', transition: 'Cut on “file” to the tabletop.' } },
  { id: '1.3e', start: T13.e, build: catDesk,
    update(S, t, R) {
      const k = tw(t, E3.file - 0.05, E3.file + 0.4, 0, 1, ease.out), p = push(S, t); S.stage.cam([-0.5, 2.05 - 0.05 * p, 2.75 - 0.08 * p], [-0.72, 0.9, 0.7], 32);
      const c = R.cat; c.reset(t).idle(t, 0.3); c.p.x = -1.17; c.p.y = TOP; c.p.z = 0.6; c.p.yaw = 1.0; c.express('smug'); c.p.headPitch = -0.12; c.p.headYaw = 0.15; c.p.swipe = lerp(0.3, 1, k); c.p.blink = bump(t, E3.comp + 0.35, 0.4); c.apply();
      R.m.root.visible = false; R.paper.scale.setScalar(1.12); R.paper.position.set(lerp(-0.86, -0.54, k), TOP + 0.008, 0.88); R.paper.rotation.set(-PI / 2, 0, 0.1 - 0.06 * k);
    },
    sfx: [[E3.file - 0.05, 'scrape', { gain: -4 }], [E3.file, 'paper'], [E3.comp, 'stamp', { gain: -8 }]],
    doc: { visual: 'High insert: one white paw slides a form across the table. “complaint #1 of 847 · from: duchess · about: you”, signed with a paw print.', acting: 'A single, unhurried push, then a slow satisfied blink.', camera: 'High angle on the tabletop, slight push.', env: 'Pale kitchen table.', audio: 'Paper scraping over wood, a soft official thump.', transition: 'Cut to the defendant.' } },
  { id: '1.3f', start: T13.f, build: catDesk,
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([-0.35, 1.45, 3.95 - 0.15 * p], [0.12, 1.24, 0.5], 28);
      const m = R.m; m.reset(t).idle(t, 0.5); m.p.x = 0.62; m.p.z = 0.55; m.p.yaw = -0.35; m.mood([[0, 'worried'], [0.3, 'sheepish']], t); m.p.sweat = 1; const g = bump(t, 0.28, 0.34); m.p.squash -= 0.06 * g; m.p.headPitch = 0.12 - 0.16 * g; m.p.lookX = lerp(-0.5, -0.8, tw(t, 0.3, 0.4)); m.p.lookY = lerp(-0.7, 0, tw(t, 0.3, 0.4)); m.gesture('holdBoth'); m.apply(); m.root.updateMatrixWorld(true);
      const a = m.handWorld('L'), b = m.handWorld('R'); R.paper.scale.setScalar(0.62); R.paper.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.1, (a.z + b.z) / 2 + 0.02); R.paper.rotation.set(-0.35, -0.35 + PI, 0);
      const c = R.cat; c.reset(t).idle(t, 0.3); c.p.x = -0.78; c.p.y = TOP; c.p.z = 0.6; c.p.yaw = 0.6; c.express('smug'); c.p.headYaw = 0.25; c.p.swipe = 0.3 * (1 - tw(t, 0, 0.25)); c.apply();
    },
    sfx: [[0.28, 'gulp', { gain: 3 }], [0.05, 'paper', { gain: -5 }], [0.45, 'purr', { dur: 0.6, gain: 2 }]],
    doc: { visual: 'Mango holds the form and swallows. Duchess, beside him, is already purring.', acting: 'Eyes down the page, up at the cat, audible gulp, one drop of sweat.', camera: 'Tight two-shot.', env: 'Kitchen.', audio: 'Gulp, purr.', transition: 'Cut to a clean studio on “Quick disclaimer”.' } },
];

// ───────────────────────── 1.4 — the disclaimer and the promise ─────────────────────────
const A4 = { disc: at('1.4', 'disclaimer') - T14.a, nobody: at('1.4', 'nobody') - T14.a, stamp: at('1.4', 'translate') - T14.a + 0.05, today: at('1.4', 'today') - T14.a };
const B4 = { th: at('1.4', 'thought') - T14.b, real: at('1.4', 'real') - T14.b };
const C4 = { sci: at('1.4', 'science', 2) - T14.c, stops: at('1.4', 'stops') - T14.c, story: at('1.4', 'story') - T14.c };
const D4 = { stay: at('1.4', 'stay') - T14.d, one: at('1.4', 'one species') - T14.d, never: at('1.4', 'never') - T14.d };
const E4 = [at('1.4', 'not the') - T14.e, at('1.4', "one you'd") - T14.e + 0.18, at('1.4', 'expect') - T14.e + 0.02]; const E4end = at('1.4', 'expect', 1, 'e') - T14.e + 0.05;
// the line-up row: 7 badges of 185 px, pitch 1.26 · size
const ROW_Y = 330, LAST = [960 + 3 * 1.26 * 185, ROW_Y];
const LINE = { a: [-1.15, -2.0], b: [0.75, 1.35] };

function drawCloud(c, w, h) {
  c.clearRect(0, 0, w, h); const blobs = [[0.5, 0.46, 0.3], [0.27, 0.5, 0.2], [0.73, 0.5, 0.2], [0.37, 0.28, 0.18], [0.62, 0.26, 0.19], [0.4, 0.68, 0.19], [0.62, 0.68, 0.18]];
  for (const [col, ex] of [['#2a2d45', 9], ['#ffffff', 0]]) { c.fillStyle = col; blobs.forEach(([x, y, r]) => { c.beginPath(); c.arc(x * w, y * h, r * h + ex, 0, 7); c.fill(); }); }
}

const s14 = [
  { id: '1.4a', start: T14.a,
    build(S) {
      const R = { set: cyc(S, 'sky'), m: cast('mango') }; S.scene.add(R.m.root);
      R.clip = props.clipboard({ draw: (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); txt(c, 'disclaimer', w / 2, h * 0.24, w * 0.165, '#e8453c'); c.fillStyle = '#b9b4c6'; for (let i = 0; i < 5; i++) c.fillRect(w * 0.12, h * (0.42 + i * 0.1), w * (i % 2 ? 0.55 : 0.76), h * 0.032); } }); R.m.attach(R.clip, 'body', { pos: [-0.02, 0.17, 0.46], rot: [-0.08, 0, 0], scale: 2.05 });
      const g = R.stand = group({ parent: S.scene, pos: [1.25, 0, 0] }); mesh(geo.cyl(0.42, 0.5, 0.42, 28), toon(0xfdf8ec), { parent: g, pos: [0, 0.21, 0] }); mesh(geo.cyl(0.46, 0.46, 0.05, 28), toon(0xffc83d), { parent: g, pos: [0, 0.44, 0] });
      const ic = canvasTex(512, 512, (c, w) => { c.clearRect(0, 0, w, w); tr.drawAppIcon(c, w / 2, w / 2, w * 0.86, {}); }); R.icon = group({ parent: g, pos: [0, 1.08, 0] }); for (let i = 0; i < 4; i++) mesh(geo.plane(1.3, 1.3), toon(0xffffff, { map: ic.tex, flat: 0.8, rim: 0, transparent: true }), { parent: R.icon, pos: [0, 0, -0.02 * i], cast: false }); glow(0x63f5e1, 2.4, 0.3, { parent: g, pos: [0, 1.08, -0.2] });
      return R; },
    update(S, t, R) {
      const p = push(S, t), hit = A4.stamp + 0.14; S.stage.cam([0.15, 1.35, 5.3 - 0.35 * p + 0.03 * wobble(t, hit, 9, 8)], [0.15, 1.08, 0], 30);
      const m = R.m, wk = 0.55; m.reset(t).idle(t); m.walkBetween(t, -0.15, wk, [-3.0, 0.1], [-1.2, 0.1], { cycles: 2 }); if (t > wk) m.p.yaw = lerp(PI / 2, 0.3, tw(t, wk, wk + 0.2)); m.gesture('carry'); m.p.handL = [0.27, 0.12, 0.42]; m.p.handR = [-0.27, 0.12, 0.42];
      m.mood([[0, 'determined'], [A4.nobody, 'deadpan'], [hit, 'surprise'], [A4.today, 'sheepish']], t); if (t > A4.nobody && t < hit) { m.p.lookX = 0.8; m.p.headYaw = 0.35; } if (t > hit) { m.p.lookX = 0.7; m.p.headYaw = 0.3; m.p.lean = -0.1 * bump(t, hit, 0.4); } m.shake(t, A4.nobody + 0.05, 2); m.apply();
      R.icon.position.y = 1.08 + 0.03 * Math.sin(t * 2.4) * (t < hit ? 1 : 0) - 0.05 * tw(t, hit, hit + 0.1); R.icon.rotation.z = 0.12 * wobble(t, hit, 3, 4); R.icon.scale.setScalar(1 - 0.08 * bump(t, hit, 0.2));
      const q = S.stage.project([1.25, 1.08, 0]); ui.stamp(S, t, { text: 'doesn’t exist (yet)', x: q[0] - 60, y: q[1] + 10, t0: A4.stamp, rot: -0.12, size: 92, color: '#e8453c' });
    },
    sfx: [[0, 'footstep', { n: 3 }], [A4.disc, 'pat'], [A4.stamp + 0.14, 'stamp', { gain: 2 }], [A4.stamp + 0.2, 'wobble', { gain: -10 }]],
    doc: { visual: 'A clean blue studio. Mango marches in behind a clipboard marked “disclaimer” and stops beside the app icon on its pedestal. A big red stamp slams across it: “doesn’t exist (yet)”.', acting: 'Official and brisk; a deadpan shake of the head on “nobody”; jumps at the stamp, then an apologetic smile.', camera: 'Medium wide, slow push-in, a jolt on the stamp.', env: 'Seamless sky-blue studio, white and gold pedestal.', audio: 'Steps, a pat on the clipboard, a heavy stamp, a little wobble.', transition: 'Cut on “This is”.' } },
  { id: '1.4b', start: T14.b,
    build(S) {
      const R = { set: cyc(S, 'lilac'), dog: new Dog({ parent: S.scene }), sci: cast('sciA') }; S.scene.add(R.sci.root); mesh(geo.plane(12, 12), toon(0x2fae9f, { rim: 0 }), { parent: S.scene, pos: [6.0, 3, -1.9], cast: false }); mesh(geo.plane(12, 9), toon(0x26978a, { rim: 0 }), { parent: S.scene, pos: [6.0, 0.006, 2.6], rot: [-PI / 2, 0, 0], cast: false }); mesh(geo.box(0.05, 8, 0.05), toon(0xffffff, { flat: 1 }), { parent: S.scene, pos: [0, 4, -1.85], cast: false }); mesh(geo.box(0.05, 0.02, 9), toon(0xffffff, { flat: 1 }), { parent: S.scene, pos: [0, 0.01, 2.6], cast: false });
      const cl = canvasTex(1000, 760, drawCloud); R.cloud = group({ parent: S.scene, pos: [-1.5, 1.45, -0.5] }); mesh(geo.plane(2.7, 2.05), toon(0xffffff, { map: cl.tex, flat: 1, rim: 0, transparent: true }), { parent: R.cloud, cast: false });
      for (const [x, y, r] of [[-1.05, -0.98, 0.13], [-1.28, -1.2, 0.075]]) { mesh(geo.circle(r + 0.02), toon(0x2a2d45, { flat: 1, rim: 0 }), { parent: R.cloud, pos: [x, y, -0.01], cast: false }); mesh(geo.circle(r), toon(0xffffff, { flat: 1, rim: 0 }), { parent: R.cloud, pos: [x, y, 0], cast: false }); }
      const bt = canvasTex(300, 240, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = MINT; c.beginPath(); c.roundRect(8, 8, w - 16, 160, 60); c.fill(); c.beginPath(); c.moveTo(110, 150); c.lineTo(120, 232); c.lineTo(190, 150); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(22, 22, w - 44, 132, 48); c.fill(); txt(c, 'hi!', w / 2, 90, 92, NAVY); }); R.bub = mesh(geo.plane(0.46, 0.37), toon(0xffffff, { map: bt.tex, flat: 1, rim: 0, transparent: true }), { parent: S.scene, cast: false });
      R.desk = rooms.desk({ parent: S.scene, pos: [1.5, 0, 0.45], w: 1.7, d: 0.65, color: 0xfdf8ec, legColor: 0x4a5fa8 }); R.lap = props.laptop({ parent: S.scene, pos: [1.86, 0.67, 0.5], rot: [0, -0.3, 0], scale: 1.4 }); R.hp = props.headphones({ color: 0xffc83d }); R.sci.attach(R.hp.root || R.hp, 'head', { pos: [0, 0.03, 0], scale: 2.45 }); return R; },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([0, 1.45, 6.3 - 0.35 * p], [0, 1.3, 0], 30); const k = pop(t, B4.th - 0.3, 0.35);
      R.cloud.scale.setScalar(Math.max(0.001, k) * (1 + 0.012 * Math.sin(t * 3))); const d = R.dog; d.root.visible = R.bub.visible = k > 0.05; d.reset(t).idle(t); d.p.x = -1.66; d.p.y = 0.8 + 0.03 * Math.sin(t * 3); d.p.z = -0.2; d.p.yaw = 0.25; d.p.sit = 1; d.p.scale = 1.25 * Math.max(0.01, k); d.express('happy'); d.p.pawFL = [0.1, 0.24, 0.12]; d.p.lookX = 0.4; d.p.headTilt = 0.12 * Math.sin(t * 4); d.p.tail = 1.6; d.apply(); R.bub.position.set(-0.98, 1.66 + 0.03 * Math.sin(t * 3 + 0.6), 0.12); R.bub.scale.setScalar(Math.max(0.001, pop(t, B4.th + 0.1, 0.3))); R.bub.rotation.z = 0.06 * Math.sin(t * 4);
      const s = R.sci; s.reset(t).idle(t); s.p.x = 1.12; s.p.z = -0.12; s.p.scale = 1.2; s.p.yaw = 0.3; s.mood([[0, 'thinking'], [B4.real + 0.1, 'surprise'], [B4.real + 0.6, 'pleased']], t); s.p.handL = [0.3, 0.12, 0.42]; s.p.handR = [-0.44, lerp(0.1, 0.62, tw(t, B4.real - 0.1, B4.real + 0.15)), 0.12]; s.p.lookX = 0.55; s.p.lookY = -0.35; s.p.headYaw = 0.22; s.p.headPitch = 0.06; s.p.headRoll += 0.05 * Math.sin(t * 5); s.apply();
      R.lap.redraw((c, w, h) => { c.fillStyle = NAVY; c.fillRect(0, 0, w, h); tr.drawWave(c, 24, h * 0.1, w - 48, h * 0.36, { kind: 'speech', phase: t * 170 }); tr.drawWave(c, 24, h * 0.54, w - 48, h * 0.36, { kind: 'clicks', color: '#ffc83d', phase: t * 170, seed: 4 }); });
      const cp = S.stage.project([-1.5, 0.35, 0]); S.ov.label({ text: 'thought experiment', x: 500, y: 955, size: 78, t, t0: B4.th - 0.1 }); S.ov.label({ text: 'real science', x: S.stage.project([1.6, 0, 0])[0], y: 955, size: 78, t, t0: B4.real - 0.1, color: MINT });
    },
    sfx: [[0, 'swish'], [B4.th - 0.3, 'bubble_pop'], [B4.th - 0.1, 'pop', { pan: -0.4 }], [B4.th + 0.2, 'magic', { gain: -8, pan: -0.4 }], [B4.real - 0.1, 'pop', { pan: 0.4 }], [B4.real - 0.2, 'whale_clicks', { gain: -3, pan: 0.4 }]],
    doc: { visual: 'Split screen. Left, a hand-drawn thought cloud with Biscuit inside, holding up a tiny speech bubble (“hi!”) – “thought experiment”. Right, a scientist in headphones at a lab bench, sound waves crawling over her laptop – “real science”.', acting: 'Imaginary Biscuit waggles his bubble; the scientist concentrates, hears something and presses the headphones to her ear.', camera: 'Flat, graphic wide shot, small push-in.', env: 'Lilac studio on the left, teal laboratory on the right.', audio: 'Bubble pop and twinkle on the left, real clicks from the laptop on the right.', transition: 'Cut on “and I’ll tell you”.' } },
  { id: '1.4c', start: T14.c,
    build(S) {
      const R = { set: cyc(S, 'paper'), m: cast('mango'), dog: new Dog({ parent: S.scene }) }; S.scene.add(R.m.root); const [ax, az] = LINE.a, [bx, bz] = LINE.b, yaw = Math.atan2(bx - ax, bz - az), L = Math.hypot(bx - ax, bz - az); R.yaw = yaw; R.L = L;
      const fl = group({ parent: S.scene, pos: [ax, 0, az], rot: [0, yaw, 0] }); mesh(geo.plane(9, 16), toon(0x9be0a8, { rim: 0 }), { parent: fl, rot: [-PI / 2, 0, 0], pos: [-4.5, 0.004, 2], cast: false }); mesh(geo.plane(9, 16), toon(0xc9b2f5, { rim: 0 }), { parent: fl, rot: [-PI / 2, 0, 0], pos: [4.5, 0.004, 2], cast: false });
      R.dots = Array.from({ length: 15 }, (_, i) => mesh(geo.rbox(0.2, 0.02, 0.19, 0.008), toon(0xffffff, { flat: 0.7, rim: 0 }), { parent: fl, pos: [0, 0.014, (i + 0.4) * L / 14], cast: false }));
      const r = R.roller = group({ parent: S.scene }); R.wheel = mesh(geo.cyl(0.13, 0.13, 0.2, 20), toon(0xe8453c), { parent: r, pos: [0, 0.13, 0], rot: [0, 0, PI / 2] }); mesh(geo.rbox(0.34, 0.26, 0.3, 0.05), toon(0xffc83d), { parent: r, pos: [0, 0.38, -0.02] }); mesh(geo.rbox(0.24, 0.03, 0.2, 0.01), toon(0xffffff), { parent: r, pos: [0, 0.52, -0.02] }); for (const s of [-1, 1]) mesh(geo.capsule(0.02, 0.42, 4, 8), toon(0x596078), { parent: r, pos: [s * 0.15, 0.48, -0.24], rot: [-0.95, 0, 0] }); mesh(geo.capsule(0.026, 0.36, 4, 8), toon(0x2a2438), { parent: r, pos: [0, 0.61, -0.42], rot: [0, 0, PI / 2] }); return R; },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([-0.1, 3.0, 6.3 - 0.35 * p], [-0.1, 0.72, 0], 32);
      const u = kf(t, [[0, 0.12], [C4.story + 0.45, 1, ease.inOut]]), [ax, az] = LINE.a, [bx, bz] = LINE.b, rx = lerp(ax, bx, u), rz = lerp(az, bz, u), dir = [Math.sin(R.yaw), Math.cos(R.yaw)], go = 1 - tw(t, C4.story + 0.25, C4.story + 0.5);
      R.roller.position.set(rx, 0, rz); R.roller.rotation.y = R.yaw; R.wheel.rotation.x = u * R.L / 0.13; R.dots.forEach((m, i) => { const k = clamp((u * R.L - (i + 0.4) * R.L / 14 + 0.05) / 0.08); m.visible = k > 0; m.scale.setScalar(Math.max(0.01, k)); });
      const m = R.m; m.reset(t).idle(t); m.p.x = rx - dir[0] * 0.78; m.p.z = rz - dir[1] * 0.78; m.p.yaw = R.yaw; m.walk(u * 4.6, go); m.p.lean = 0.12 * go; m.mood([[0, 'determined'], [C4.story, 'happy']], t); m.p.handR = [-0.16, 0.16, 0.4]; m.p.handL = [0.16, 0.16, 0.4]; m.p.headPitch = 0.14 * go; m.p.lookY = -0.4 * go; if (t > C4.story + 0.5) { m.p.lookX = -0.5; } m.p.blink = bump(t, C4.stops + 0.1, 0.16); m.apply();
      const d = R.dog, w = tw(t, 0.5, C4.stops + 0.4, 0, 1, ease.inOut); d.reset(t).idle(t); d.p.x = lerp(-3.4, -1.18, w); d.p.z = lerp(0.9, 0.0, w); d.p.yaw = lerp(1.95, 1.35, w); if (w > 0 && w < 1) d.walk(w * 7, 1); const sn = tw(t, C4.stops + 0.3, C4.stops + 0.55) * (1 - tw(t, C4.story + 0.9, C4.story + 1.1)); d.p.headDrop = 0.95 * sn; d.p.headPitch = 0.45 * sn + 0.05 * Math.sin(t * 24) * sn; d.express(t > C4.story + 0.95 ? 'confused' : 'neutral'); d.p.tail = 1; if (sn < 0.1 && t > C4.story + 1) { d.p.headYaw = -1.1 + 0; d.p.tongue = 0.5; } d.apply();
      tr.fact(S, t, { kind: 'real', x: 470, y: 205, size: 82, rot: -0.04, t0: C4.sci - 0.1 }); tr.fact(S, t, { kind: 'made', x: 1370, y: 205, size: 82, rot: 0.04, t0: C4.story - 0.1 });
    },
    sfx: [[0, 'squeak', { gain: -6 }], [0.05, 'scrape', { dur: 2.4, gain: -9 }], [0.4, 'footstep', { n: 5, gain: -6 }], [C4.sci - 0.08, 'ding'], [C4.story - 0.08, 'pop'], [C4.story, 'sparkle', { gain: -4 }], [C4.stops + 0.4, 'sniff', { pan: -0.3 }]],
    doc: { visual: 'Seen from above, Mango pushes a line-marking roller across the floor and leaves a crisp dotted line: green ground on one side, purple on the other. The film’s two pills land large on their sides: “real today” with a green check, “made up (for now)” with a purple sparkle.', acting: 'Mango works like a groundsman, tongue-out precision, then proud; Biscuit trots up, sniffs the line, looks at us, puzzled.', camera: 'High angle, the line cuts the frame in two; slow push-in.', env: 'Studio floor in two colours.', audio: 'Squeaky wheel, a ding for the green pill, a sparkle for the purple one, sniffing.', transition: 'Cut on “And stay”.' } },
  { id: '1.4d', start: T14.d, build: qBuild,
    update(S, t, R) {
      const p = push(S, t); qRoom(S, t, R, 0); const per = (D4.one - D4.stay) / 6, m = R.m;
      const n = clamp((t - D4.stay) / per, 0, 6); m.reset(t).idle(t); m.p.x = -0.35; m.mood([[0, 'happy'], [D4.one - 0.1, 'surprise'], [D4.never, 'confused']], t); m.p.lookX = lerp(-0.9, 0.85, n / 6); m.p.lookY = 0.75; m.p.headYaw = lerp(-0.4, 0.4, n / 6); m.p.headPitch = -0.16; m.pose([[0, 'hips'], [D4.never + 0.05, 'scratch']], t); m.apply();
      const d = R.dog; d.reset(t).idle(t); d.p.x = 0.72; d.p.z = 0.1; d.p.yaw = -0.2; d.p.sit = 1; d.p.headPitch = -0.4; d.p.headYaw = lerp(-0.5, 0.45, n / 6); d.express(t < D4.never ? 'happy' : 'confused'); d.apply();
      tr.lineup(S, t, { items: ['dog', 'cat', 'bird', 'whale', 'cow', 'bee', '?'], y: ROW_Y, size: 185, t0: D4.stay - 0.05, per, ok: [0, 1, 2, 3, 4, 5] });
      tr.chip(S, t, { x: LAST[0] - 60, y: ROW_Y + 205, state: 'error', text: 'not supported', size: 50, t0: D4.never - 0.05 });
    },
    sfx: [...[0, 1, 2, 3, 4, 5].map((i) => [D4.stay + i * (D4.one - D4.stay) / 6, 'blip', { pitch: i * 2 }]), [D4.one, 'tr_none', { gain: 3 }], [D4.never - 0.05, 'tr_error']],
    doc: { visual: 'Round species badges pop in one after another, each with a green check: dog, cat, bird, whale, cow, bee. The seventh stays dark: “?”. A coral chip appears beneath it: “not supported”.', acting: 'Mango and Biscuit follow the row with their heads like a tennis match and get stuck on the last one; Mango scratches his head.', camera: 'Wide, low, looking up at the row.', env: 'Dark navy studio with a mint grid.', audio: 'Rising blips, then a hollow nothing and the translator’s error tone.', transition: 'The camera pushes straight into the “?”.' } },
  { id: '1.4e', start: T14.e, end: END_T, build: qBuild,
    update(S, t, R) {
      const p = tw(t, 0, 0.7, 0, 1, ease.inOut); qRoom(S, t, R, p); const m = R.m, d = R.dog, hits = E4.filter((x) => t >= x).length;
      m.reset(t).idle(t); m.p.x = -0.35 - 0.55 * p; m.p.yaw = 0.25; m.mood([[0, 'confused'], [E4[0], 'suspicious'], [E4[2] + 0.15, 'annoyed'], [E4end + 0.1, 'suspicious']], t); m.p.lookX = 0.75; m.p.lookY = 0.55; m.p.headYaw = 0.35; m.p.headPitch = -0.12; m.p.headRoll += 0.1 * (hits % 2 ? 1 : -1); m.p.lean = 0.1 * tw(t, E4end, E4end + 0.4); m.gesture('think'); m.apply();
      d.reset(t).idle(t); d.p.x = 0.72 + 1.75 * p; d.p.z = 0.1; d.p.yaw = -0.5; d.p.sit = 1; d.p.headPitch = -0.3; d.p.headYaw = -0.4; d.p.headTilt = 0.4 * (hits % 2 ? 1 : -1) * tw(t, 0.3, 0.5); d.express('confused'); d.apply();
      const x = lerp(LAST[0], 1130, p), y = lerp(ROW_Y, 470, p), z = lerp(185, 520, p) * (1 + 0.03 * tw(t, E4end, S.dur)); let sp = '?', sx = 0, no = 0, rot = 0;
      ['mosquito', 'octopus', 'goldfish'].forEach((n, i) => { const e = E4[i], u = t - e, L = (E4[i + 1] ?? E4end) - e; if (u >= 0 && u < L) { sp = n; no = clamp((u - 0.16) / 0.12); sx = 16 * Math.sin(u * 60) * bump(u, 0.16, 0.28); } }); if (t > E4end) rot = 0.2 * wobble(t, E4end, 2.6, 2.4);
      S.ov.add((c) => { c.save(); c.translate(x + sx, y); c.rotate(rot); const r = z / 2; c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = '#232a4d'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = no > 0 ? '#ff6b5e' : '#8f9ac8'; c.lineWidth = z * 0.03; c.setLineDash([z * 0.09, z * 0.065]); c.lineDashOffset = -t * 30; c.beginPath(); c.arc(0, 0, r * 0.94, 0, 7); c.stroke(); c.setLineDash([]);
        const g = sp === '?' ? 1 + 0.25 * bump(t, E4end, 0.25) : 1; if (sp === '?') txt(c, '?', 0, z * 0.03, z * 0.62 * g, MINT); else tr.drawSpecies(c, sp, 0, 0, z * 0.6, '#dfe6ff');
        if (no > 0) { c.strokeStyle = '#ff5a4d'; c.lineWidth = z * 0.075; c.lineCap = 'round'; const q = z * 0.27; c.beginPath(); c.moveTo(-q, -q); c.lineTo(lerp(-q, q, clamp(no * 2)), lerp(-q, q, clamp(no * 2))); if (no > 0.5) { c.moveTo(q, -q); c.lineTo(lerp(q, -q, no * 2 - 1), lerp(-q, q, no * 2 - 1)); } c.stroke(); } c.restore(); });
    },
    sfx: [[0, 'riser', { dur: 0.7, gain: -8 }], ...E4.flatMap((e, i) => [[e, 'blip', { pitch: i * 2 }], [e + 0.16, 'buzz', { gain: -6 }]]), [E4end, 'tr_none', { gain: 3 }], [E4end + 0.05, 'wobble', { gain: -6 }]],
    doc: { visual: 'The “?” badge grows until it owns the screen. Three guesses flicker inside it – a mosquito, an octopus, a goldfish – and each is crossed out. It falls back to “?” and keeps wobbling.', acting: 'Mango squints up at it, chin in hand, more annoyed with every miss; Biscuit tilts his head left, right, left.', camera: 'Push-in on the badge, then a hold.', env: 'Dark navy studio.', audio: 'Short riser, three soft buzzers, one hollow blip, a slow wobble.', transition: 'Hold – the chapter card follows.' } },
];
function qBuild(S) { const R = { set: cyc(S, 'navy'), m: cast('mango'), dog: new Dog({ parent: S.scene }) }; S.scene.add(R.m.root); return R; }
function qRoom(S, t, R, p) { S.stage.cam([0, 1.25 + 0.1 * p, 7.3 - 0.12 * Math.min(t, 5) - 1.0 * p], [0, 1.66 - 0.32 * p, 0], 32); }

export const shots = [...s11, ...s12, ...s13, ...s14];
export const END = END_T;
