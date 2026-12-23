// SECTION 7 (second part) · beats 7.6 – 7.10 — the Stranger · we never needed a machine · would we listen? · nobody knows · the promise
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow } from '../../engine/core.js';
import { at, bs, section } from '../../engine/timeline2.js';
import { cast } from '../../engine/cast.js';
import { Dog, Cat } from '../../engine/animals.js';
import { Cow, farm, lorry } from '../../engine/farm.js';
import { Bee, flower } from '../../engine/birds.js';
import { Bat, roost } from '../../engine/wild.js';
import { Whale, Octopus, underwater, seaSurface, researchBoat, seaRock, tank } from '../../engine/sea.js';
import { FONT } from '../../engine/overlay.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as K from '../../engine/petkit.js';
import * as rooms from '../../engine/rooms.js';
import * as stages from '../../engine/stages.js';
import * as city from '../../engine/city.js';
import * as N from '../../engine/nature.js';
import * as props from '../../engine/props.js';

const PI = Math.PI, UI = ui.UI, W = 1920, H = 1080;
const START = bs('7.6') - 0.3, END_T = section(8).sting.start;
const mango = (S) => { const m = cast('mango', { acc: ['scarf'] }); S.scene.add(m.root); return m; };

// ───────── small shared helpers ─────────
const s01 = (t, a, b) => tw(t, a, b, 0, 1, ease.inOut);
const push = (t, S) => tw(t, 0, S.dur, 0, 1, ease.out);
function txt(c, s, x, y, size, col, maxW) { c.font = `900 ${size}px ${FONT}`; const w = c.measureText(s).width; if (maxW && w > maxW) c.font = `900 ${size * maxW / w}px ${FONT}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
/** the numbered chapter card of the three futures */
function numCard(S, t, { n, text, color, t0 = 0.05, tText }) {
  const k = ease.outBack(clamp((t - t0) / 0.32)), k2 = ease.outBack(clamp((t - tText) / 0.26)); if (t < t0) return;
  S.ov.add((c) => { c.save(); c.translate(lerp(-500, 520, k), 520); c.rotate(-0.045); c.shadowColor = 'rgba(10,4,40,0.5)'; c.shadowBlur = 40; c.shadowOffsetY = 16;
    c.fillStyle = '#fff6e6'; c.beginPath(); c.roundRect(-370, -330, 740, 660, 60); c.fill(); c.shadowColor = 'transparent';
    c.strokeStyle = color; c.lineWidth = 16; c.beginPath(); c.roundRect(-342, -302, 684, 604, 44); c.stroke();
    txt(c, String(n), 0, -78, 390, color); if (t > tText) { c.translate(0, 190); c.scale(k2, k2); txt(c, text, 0, 0, 92, UI.ink, 620); } c.restore(); });
}
// ───────── the three futures: one game-show set ─────────
const PX = [-2.35, -0.55, 1.25], PC = [0x3f8fe0, 0xe8553f, 0x8a4fd8], PCSS = ['#3f8fe0', '#e8553f', '#8a4fd8'], PTOP = 0.6, PZ = -1.3;
function showSet(S, open = -1) {
  const R = stages.gameShow(S); R.doors.forEach((d) => { d.root.visible = false; });
  const vt = PCSS.map((col) => canvasTex(512, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { const g = c.createLinearGradient(i * 32, 0, i * 32 + 32, 0); g.addColorStop(0, 'rgba(20,0,50,0.42)'); g.addColorStop(0.45, 'rgba(255,255,255,0.2)'); g.addColorStop(1, 'rgba(20,0,50,0.42)'); c.fillStyle = g; c.fillRect(i * 32, 0, 32, h); } }));
  R.plinths = PX.map((x, i) => { const g = group({ parent: S.scene, pos: [x, 0.14, PZ] }); mesh(geo.rbox(1.16, PTOP - 0.14, 0.95, 0.05), toon(0xf6eefc), { parent: g, pos: [0, (PTOP - 0.14) / 2, 0] }); mesh(geo.rbox(1.24, 0.07, 1.02, 0.03), toon(0xffc83d, { spec: 0.4 }), { parent: g, pos: [0, PTOP - 0.16, 0] });
    const n = canvasTex(128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.fillStyle = PCSS[i]; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); txt(c, String(i + 1), 64, 70, 96, '#fff'); }); mesh(geo.plane(0.36, 0.36), toon(0xffffff, { map: n.tex, transparent: true, flat: 0.8, rim: 0 }), { parent: g, pos: [0, 0.21, 0.485], cast: false });
    const cv = group({ parent: S.scene, pos: [x, PTOP, PZ] }), vm = toon(0xffffff, { map: vt[i].tex, spec: 0.15, side: 2 }); mesh(geo.lathe([[0.62, 0], [0.55, 0.12], [0.5, 0.5], [0.47, 0.95], [0.4, 1.12], [0.2, 1.2], [0, 1.22]], 48), vm, { parent: cv }); mesh(geo.sphere(0.07, 16, 12), toon(0xffc83d, { spec: 0.5 }), { parent: cv, pos: [0, 1.27, 0] });
    const sp = stages.spotlight({ parent: S.scene, color: 0xfff2d0, from: [x * 0.6, 4.6, 1.4], radius: 0.75, opacity: 0.26, poolOpacity: 0.2, lamp: false }); sp.aim(x, PZ); return { g, cv, sp, x }; });
  return R;
}
const whip = (P, t, t0, dir = 1) => { const u = clamp((t - t0) / 0.42); P.cv.position.set(P.x + dir * 2.6 * ease.in(u), PTOP + 2.7 * ease.out(u), PZ + 0.5 * u); P.cv.rotation.z = -dir * 1.2 * u; P.cv.scale.set(1 + 0.25 * u, 1 - 0.25 * bump(t, t0 - 0.16, 0.2), 1); P.cv.visible = u < 1; };
/** the generic marble thinker of 7.1c */
function bust(S) {
      const g = group({ parent: S.scene, pos: [0.45, 0, 0] }), M = toon(0xf2f1f6, { spec: 0.25, shade: 0.8 }), D = toon(0x8d8aa6, { rim: 0 });
      mesh(geo.rbox(0.8, 0.1, 0.8, 0.03), toon(0x7a4b2c), { parent: g, pos: [0, 0.05, 0] }); mesh(geo.rbox(0.66, 0.72, 0.66, 0.03), toon(0x8f5a34), { parent: g, pos: [0, 0.44, 0] }); mesh(geo.rbox(0.78, 0.08, 0.78, 0.03), toon(0x7a4b2c), { parent: g, pos: [0, 0.84, 0] });
      const b = group({ parent: g, pos: [0, 0.88, 0], rot: [0, -0.22, 0] }), add = (ge, pos, scale = [1, 1, 1], mat = M, rot = [0, 0, 0]) => mesh(ge, mat, { parent: b, pos, scale, rot });
      add(geo.cyl(0.13, 0.19, 0.12, 24), [0, 0.06, 0]); add(geo.sphere(0.32, 28, 18), [0, 0.28, 0], [1.05, 0.62, 0.6]); add(geo.cyl(0.11, 0.14, 0.24, 20), [0, 0.52, 0]);
      add(geo.sphere(0.25, 28, 20), [0, 0.8, 0], [0.88, 1.12, 0.95]);
      for (let i = 0; i < 9; i++) { const a = PI * (0.02 + i / 8 * 0.96); add(geo.sphere(0.085, 14, 10), [0.225 * Math.cos(a), 0.86 + 0.21 * Math.sin(a), -0.03]); }
      for (let i = 0; i < 7; i++) add(geo.sphere(0.075, 14, 10), [-0.17 + i * 0.057, 0.64 - 0.075 * Math.sin(i / 6 * PI), 0.13 + 0.07 * Math.sin(i / 6 * PI)]);
      add(geo.sphere(0.05, 14, 10), [0, 0.785, 0.245], [0.75, 1.35, 1]); add(geo.rbox(0.14, 0.028, 0.03, 0.01), [0, 0.68, 0.245], [0.7, 1, 1], D);
      for (const s of [-1, 1]) { add(geo.sphere(0.05, 16, 12), [s * 0.093, 0.83, 0.2], [1, 0.8, 0.6]); add(geo.rbox(0.13, 0.034, 0.05, 0.014), [s * 0.095, 0.892, 0.218], [1, 1, 1], M, [0, 0, s * -0.22]); add(geo.rbox(0.085, 0.012, 0.02, 0.005), [s * 0.093, 0.822, 0.232], [1, 1, 1], D); }
      const pl = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#d9a63a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a5f17'; c.lineWidth = 7; c.strokeRect(9, 9, w - 18, h - 18); txt(c, 'a famous philosopher', w / 2, h / 2 + 3, 44, '#4a2f0c', w - 50); });
      mesh(geo.plane(0.62, 0.155), toon(0xffffff, { map: pl.tex, flat: 0.6, rim: 0 }), { parent: g, pos: [0, 0.5, 0.336], cast: false });
  return b; }
const phoneIn = (h) => { const ph = props.phone(); h.attach(ph.root, 'handR', { pos: [0, 0.1, 0.05], rot: [0.12, PI, 0], scale: 1.35 }); return ph; };
const live = (ph, t) => ph.redraw((c, w, h) => tr.drawLive(c, w, h, { from: 'animals', state: 'listening', t }));
/** a hand-drawn marker line through pts, drawn on by k */
function marker(S, pts, k, col, width) { if (k <= 0) return; S.ov.add((c) => { c.save(); c.lineCap = c.lineJoin = 'round'; const n = (pts.length - 1) * clamp(k); for (const [cc, ww] of [['rgba(20,16,50,0.35)', width + 8], [col, width]]) { c.strokeStyle = cc; c.lineWidth = ww; c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i <= Math.ceil(n); i++) { const f = Math.min(1, n - i + 1), a = pts[i - 1], b = pts[i]; c.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); } c.stroke(); } c.restore(); }); }
/** S whose overlay is zoomed by z around the frame centre, looking at pixel (cx, cy) */
const zoomed = (S, z, cx, cy) => ({ ...S, ov: { add: (fn) => S.ov.add((c) => { c.save(); c.translate(960, 540); c.scale(z, z); c.translate(-cx, -cy); fn(c); c.restore(); }) } });

// ───────── 7.6 — three: the Stranger ─────────
const T6a = START, T6b = at('7.6', 'It works') - 0.12, T6c = at('7.6', 'Not a') - 0.12, T6d = at('7.6', 'Something') - 0.12, T6e = at('7.6', "That's") - 0.12, T6f = at('7.6', "It's also") - 0.12, T7a = bs('7.7') - 0.12;
const A6 = { str: at('7.6', 'Stranger') - T6a };
const B6 = { real: at('7.6', 'a real') - T6b, mind: at('7.6', 'mind') - T6b, nothing: at('7.6', 'nothing') - T6b }; B6.say = B6.mind - 0.35;
const C6 = { person: at('7.6', 'person') - T6c, x: at('7.6', 'coat') - T6c };
const D6 = { t0: [0.1, 0.55, 1.0] }, E6 = { exc: at('7.6', 'exciting') - T6e };
const F6 = { okay: at('7.6', 'okay') - T6f, not: at('7.6', 'not being') - T6f, main: at('7.6', 'main') - T6f, end: at('7.6', 'character', 1, 'e') - T6f };

const s76 = [
  { id: '7.6a', start: T6a,
    build(S) { const R = showSet(S), x = PX[2], g = R.pg = group({ parent: S.scene, pos: [x, PTOP, PZ - 0.1] });
      R.tx = canvasTex(512, 640, null, { dynamic: true });
      const G = toon(0xffc83d, { spec: 0.4 }); mesh(geo.rbox(1.0, 1.18, 0.12, 0.05), G, { parent: g, pos: [0, 0.6, 0] });
      mesh(geo.plane(0.86, 1.04), toon(0xffffff, { map: R.tx.tex, flat: 1, rim: 0 }), { parent: g, pos: [0, 0.6, 0.064], cast: false }); R.gl = glow(0x2f8fff, 2.4, 0.3, { parent: g, pos: [0, 0.6, 0.2] }); return R; },
    update(S, t, R) { const p = push(t, S), t0 = A6.str - 0.2, x = PX[2], z = tw(t, A6.str + 0.35, S.dur, 0, 1, ease.in); S.stage.cam([lerp(x - 0.6 + 0.2 * p, x, z), lerp(1.5, 1.2, z), lerp(3.2 - 0.3 * p, 0.05, z)], [lerp(x - 0.85, x, z), 1.16, PZ], 30); R.update(t);
      R.plinths.forEach((P, i) => P.sp.setIntensity(i === 2 ? 1 : 0.1)); R.plinths[0].cv.visible = R.plinths[1].cv.visible = false; whip(R.plinths[2], t, t0); R.pg.visible = t > t0; R.gl.material.opacity = 0.32 * s01(t, t0, t0 + 0.6) * (1 - z);
      R.tx.redraw((c, w, h) => { c.fillStyle = '#01040f'; c.fillRect(0, 0, w, h); const N0 = 11, f = (t * 0.55) % 1;      // endless rings of water, one below the other
        for (let i = 0; i < N0; i++) { const d = i + 1 - f, s = 1.5 * Math.pow(0.74, d), b = Math.pow(clamp(s), 0.75); c.fillStyle = `rgb(${Math.round(6 + 34 * b)},${Math.round(16 + 150 * b)},${Math.round(40 + 190 * b)})`; c.beginPath(); c.ellipse(w / 2 + 16 * Math.sin(d * 0.9 + t), h * 0.52 + 10 * Math.cos(d * 1.1 + t * 0.8), w * 0.62 * s, h * 0.6 * s, 0.1 * Math.sin(d + t * 0.6), 0, 7); c.fill(); }
        for (let i = 0; i < 16; i++) { const u = (hash(i) + t * (0.12 + 0.1 * hash(i + 9))) % 1, a = hash(i + 30) * 6.28, r = (0.08 + 0.5 * u) * w; c.globalAlpha = u * 0.8; c.fillStyle = '#c9f0ff'; c.beginPath(); c.arc(w / 2 + r * Math.cos(a), h / 2 + r * Math.sin(a), 2 + 6 * u, 0, 7); c.fill(); } c.globalAlpha = 1; });
      if (z < 0.6) numCard(z > 0 ? { ...S, ov: { add: (fn) => S.ov.add((c) => { c.save(); c.translate(-1100 * ease.in(clamp(z / 0.45)), 0); fn(c); c.restore(); }) } } : S, t, { n: 3, text: 'the stranger', color: PCSS[2], tText: A6.str - 0.05 }); },
    sfx: [[0.05, 'thud'], [A6.str - 0.22, 'swish', { gain: 3 }], [A6.str + 0.05, 'gong', { gain: -8 }], [A6.str + 0.3, 'underwater', { dur: 1.1, gain: 3 }], [A6.str + 0.6, 'bubbles']],
    doc: { visual: 'Card: “3 – the stranger”. The third cover falls away, and there is no object behind it: only a frame full of dark water, going down and down.', acting: 'The cover flies off with a flourish; the water keeps sinking away from us.', camera: 'Medium close-up of the plinth, then a slow fall into the frame.', env: 'Game-show stage; the other two plinths are already open.', audio: 'Thud, cloth swish, a soft gong that turns into deep-water ambience.', transition: 'The camera dives through the frame into the next shot.' } },
  { id: '7.6b', start: T6b,
    build(S) { const R = { set: underwater(S, { depth: 'deep', look: { lightCol: 0x9fd0ff, shadeCol: 0x3a5aa8, groundCol: 0x2a4a8a, skyCol: 0x6fa8e8, fogNear: 14, fogFar: 40 }, light: [0.25, 0.75, 0.75], focus: [1, 2, 0], size: 9 }), w: new Whale({ parent: S.scene, scale: 2.5 }), m: mango(S) };
      const b = R.bell = group({ parent: S.scene }), Y = toon(0xffc02e, { spec: 0.4, side: 2 }), D = toon(0x2b3558, { rim: 0, side: 2 }), Br = toon(0xc98a2b, { spec: 0.5 }), sh = (r, th) => { const q = []; for (let i = 0; i <= 26; i++) { const a = lerp(th, PI, i / 26); q.push([Math.max(0.0001, r * Math.sin(a)), r * Math.cos(a)]); } return geo.lathe(q, 48); };
      const f = group({ parent: b, rot: [PI / 2, 0, 0] }); mesh(sh(0.98, 0.66), Y, { parent: f }); mesh(sh(0.93, 0.66), D, { parent: f, cast: false });
      mesh(geo.torus(0.6, 0.085, 14, 44), Br, { parent: b, pos: [0, 0, 0.77] }); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; mesh(geo.sphere(0.035, 10, 8), toon(0xffe08a), { parent: b, pos: [0.6 * Math.cos(a), 0.6 * Math.sin(a), 0.85], cast: false }); }
      mesh(geo.cyl(0.2, 0.3, 0.22, 24), Br, { parent: b, pos: [0, 1.0, 0] }); mesh(geo.cyl(0.03, 0.03, 9, 8), toon(0x2a2e48), { parent: b, pos: [0, 5.5, 0] }); mesh(geo.torus(0.99, 0.05, 10, 48), Br, { parent: b, rot: [PI / 2, 0, 0], pos: [0, -0.35, 0], scale: [0.93, 0.93, 1] });
      mesh(geo.circle(0.58, 40), toon(0xbfe8ff, { transparent: true, opacity: 0.12, spec: 0.6, rim: 0 }), { parent: b, pos: [0, 0, 0.8], cast: false }); R.lamp = glow(0xffd58a, 2.6, 0.32, { parent: b, pos: [0, 0, 0.5] });
      b.add(R.m.root); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.inOut), { w, m, bell } = R; S.stage.cam([0.3 - 0.25 * p, 1.75, 8.6 - 0.7 * p], [0.15, 1.9, 0], 32); R.set.update(t);
      const ex = kf(t, [[0, -8.5], [B6.mind - 0.3, -1.95, ease.out], [S.dur, -1.55]]);            // where its eye is, metres along the frame
      w.reset(t); w.p.x = 0; w.p.y = 2.75; w.p.z = -2.6; w.p.yaw = PI / 2 - 0.06; w.idle(t, 0.4).swim(t * 1.4, 0.3); w.express(t < B6.real ? 'calm' : 'unreadable'); w.p.lookZ = 0.45 * s01(t, B6.real, B6.mind); w.p.lookX = 0; w.p.blink = bump(t, B6.nothing + 0.35, 1.0); w.apply(); w.p.x = ex - w.eyeWorld('R').x; w.apply();
      bell.position.set(2.15 + 0.12 * Math.sin(t * 0.7), 1.55 + 0.1 * Math.sin(t * 0.9 + 1), 1.2); bell.rotation.set(0, -0.3, 0.05 * Math.sin(t * 0.8));
      m.reset(t).idle(t, 0.5); m.p.y = -0.93; m.p.z = 0.2; m.p.scale = 0.92; m.showLegs(false); m.mood([[0, 'curious' in {} ? '' : 'surprise'], [B6.real - 0.4, 'shock'], [B6.mind + 0.4, 'wow']], t); m.p.lookX = -0.9; m.p.headYaw = -0.38; m.p.lookY = 0.15; m.apply();
      const e = w.eyeWorld('R'); tr.say(S, t, { text: 'the cold layer is singing wide tonight.', from: 'whale', at: [e.x + 0.1, e.y + 0.95, e.z], t0: B6.say, maxWidth: 700, size: 56 }); },
    sfx: [[0, 'underwater', { dur: 5.4, gain: 3 }], [0.25, 'whale_song', { gain: 2, dur: 3 }], [B6.say - 0.1, 'music_stop', { dur: 2.6 }], [B6.say + 0.4, 'tr_ding', { gain: -4 }], [B6.nothing + 0.3, 'whale_song', { gain: -5, pitch: -3 }], [0.6, 'bubbles', { gain: -6, pan: 0.4 }]],
    doc: { visual: 'Deep water. A whale the size of a street slides past a small yellow diving bell with Mango’s face at the porthole; its eye arrives and fills a third of the frame. Translated: “the cold layer is singing wide tonight.”', acting: 'The eye is calm and unreadable and closes once, slowly. Mango’s mouth falls open; fear turns to wonder.', camera: 'Almost still, the slowest possible push-in: the whale does the moving.', env: 'Near-black blue water, drifting particles, one warm lamp in the bell.', audio: 'A long whale song; the music stops for the sentence.', transition: 'Hard cut to a bright office.' } },
  { id: '7.6c', start: T6c,
    build(S) { const R = { set: stages.cyc(S, 'coral') };
      R.h = cast('brad', { skin: 0xf6dcb0, skinD: 0xd9b27a, muzzle: 0xfffaf0, ears: 'floppy', earColor: 0xb97434, earIn: 0xb97434, hairStyle: 'none', glasses: null, outfit: 'suit', top: 0x2c3f6e, legs: 0x2c3f6e, tie: 0xe8453c }); S.scene.add(R.h.root); R.tail = K.clipTail({ color: 0xf6dcb0, tip: 0xb97434, clip: 0x2c3f6e }); R.h.attach(R.tail.root, 'body', { pos: [0, 0.02, -0.26] });
      rooms.desk({ parent: S.scene, pos: [0.95, 0, -0.35], w: 1.5 }); rooms.monitor({ parent: S.scene, pos: [1.2, 0.66, -0.45], rot: [0, -0.35, 0], draw: (c, w, h) => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, w, h); [0.3, 0.5, 0.42, 0.75, 0.9].forEach((v, i) => { c.fillStyle = i % 2 ? '#ffb02e' : '#3f8fe0'; c.fillRect(w * (0.12 + i * 0.16), h * (0.92 - 0.8 * v), w * 0.11, h * 0.8 * v); }); } }); props.paperStack({ parent: S.scene, pos: [0.6, 0.66, -0.35], h: 0.16 });
      R.bc = props.briefcase({ parent: S.scene, scale: 1.1 }); return R; },
    update(S, t, R) { const p = push(t, S), h = R.h; S.stage.cam([0.5 - 0.15 * p, 1.05, 5.2 - 0.35 * p], [0.28, 0.82, 0], 30);
      h.reset(t).idle(t); h.p.x = -0.4; h.p.z = 0.35; h.p.yaw = 0.15; h.mood([[0, 'smug'], [C6.person + 0.1, 'proud'], [C6.x + 0.12, 'shock']], t); h.p.handL = t < C6.x ? [0.2, 0.3 + 0.02 * Math.sin(t * 9), 0.33] : [0.42, 0.45, 0.2]; h.p.handR = [-0.42, -0.1, 0.12]; h.p.bounce += 0.05 * bump(t, C6.x + 0.05, 0.3); h.p.lookX = 0.4 * (t < C6.person ? 1 : 0); h.apply(); R.tail.set(Math.sin(t * 7), 0.3);
      const q = h.handWorld('R'); R.bc.position.set(q.x, q.y - 0.02, q.z + 0.02); R.bc.rotation.set(0, PI / 2 - 0.5, 0);
      const c = S.stage.project([-0.4, 0.8, 0.35]); ui.crossOut(S, t, { x: c[0], y: c[1] + 20, w: 640, h: 720, width: 44, t0: C6.x - 0.02 }); },
    sfx: [[0, 'whoosh', { gain: -4 }], [0.15, 'pop', { gain: -8 }], [C6.x, 'scribble', { gain: 3 }], [C6.x + 0.18, 'scribble', { gain: 3 }], [C6.x + 0.3, 'buzz', { gain: -6 }]],
    doc: { visual: 'A cartoon dog stands upright in a suit and tie at an office desk with a briefcase and straightens his tie – until a fat hand-drawn X goes right across him.', acting: 'Smug, prouder, then shocked by the X.', camera: 'Medium full shot, quick push-in.', env: 'Coral studio, one desk, a sales chart.', audio: 'Two marker strokes and a polite buzzer.', transition: 'Hard cut to three panels.' } },
  { id: '7.6d', start: T6d,
    build(S) { const R = {}, X = [-2.12, 0, 2.12]; S.stage.look({ skyTop: 0x141030, skyBottom: 0x141030, lightCol: 0xfff2e6, shadeCol: 0x8a7ac8, rim: 0.6, fogNear: 60, fogFar: 120 }); S.stage.light([0.3, 0.7, 0.9], [0, 0.8, 0], 4.2);
      [['#0d5aa0', '#04173f'], ['#7a2fb8', '#2a0f58'], ['#3b2440', '#0f0a1a']].forEach(([a, b], i) => { const tx = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 110, 10, 128, 128, 190); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }); mesh(geo.plane(2.6, 4), toon(0xffffff, { map: tx.tex, flat: 1, rim: 0 }), { parent: S.scene, pos: [X[i] * 1.12, 0.9, -1.0 - 0.02 * i], cast: false }); });
      R.rock = seaRock({ parent: S.scene, pos: [X[0], -0.2, 0], scale: 0.86, flat: true }); R.o = new Octopus({ parent: S.scene, scale: 1.45, colors: { skin: 0xff8a5c, skin2: 0x9a5cff } }); R.pb = mesh(geo.sphere(0.15, 20, 14), toon(0x7fd0b0, { spec: 0.3 }), { parent: S.scene, pos: [X[0] + 0.52, 0.42, 0.42], scale: [1.2, 0.75, 1] });
      R.fl = flower({ parent: S.scene, pos: [X[1] - 0.05, -0.62, 0], uv: 1, scale: 2.1 }); R.b = new Bee({ parent: S.scene, scale: 5 }); R.fg = glow(0xff4fe0, 2.2, 0.35, { parent: S.scene, pos: [X[1], 0.62, 0.3] });
      R.bat = new Bat({ parent: S.scene, scale: 2.5 }); roost({ parent: S.scene, pos: [X[2], 1.86, 0], len: 2, r: 0.1 }); return R; },
    update(S, t, R) { const p = push(t, S); S.stage.cam([0, 0.85, 7.4 - 0.25 * p], [0, 0.85, 0], 28); const { o, b, bat } = R;
      o.reset(t).idle(t).express(t < 1.2 ? 'curious' : 'amused'); o.p.x = -2.2; o.p.y = 0.27; o.p.yaw = 0.12; o.p.reachL = [0.36, 0.13 + 0.02 * Math.sin(t * 5), 0.3, s01(t, 0, 0.35)]; o.p.gripL = 0.8; o.p.tint = 0.5 + 0.5 * Math.sin(t * 3.2 - 1.2); o.p.headTilt = 0.18; o.p.lookX = 0.7; o.p.lookY = -0.5; o.apply();
      const c = R.fl.anchor('centre'); b.reset(t).idle(t).express('happy'); b.p.x = c[0] + 0.32 + 0.1 * Math.sin(t * 2.2); b.p.y = c[1] + 0.62 + 0.05 * Math.sin(t * 4); b.p.z = c[2] + 0.12; b.p.yaw = -0.45; b.p.headPitch = 0.2; b.apply(); R.fg.material.opacity = 0.28 + 0.14 * Math.sin(t * 4);
      bat.reset(t).idle(t).express('smug'); bat.p.x = 2.12; bat.p.y = 1.78; bat.p.mouth = 0.7 * bump((t * 1.6) % 1, 0, 0.4); bat.p.ears = 1; bat.p.headYaw += 0.2 * Math.sin(t * 2); bat.apply();
      // the echo draws a room in light: only what the last call has reached is visible
      const e = S.stage.project(bat.headWorld(0, 0, 0.1)), L = 1312, Rr = 1890;
      S.ov.add((x) => { x.save(); x.beginPath(); x.rect(L, 0, Rr - L + 40, H); x.clip(); x.lineCap = 'round';
        for (let i = 0; i < 5; i++) { const t1 = i * 0.62, u = (t - t1) / 1.1; if (u <= 0 || u >= 1) continue; x.globalAlpha = (1 - u) * 0.9; x.strokeStyle = '#ffe9a0'; x.lineWidth = 7 * (1 - u) + 2; x.beginPath(); x.arc(e[0], e[1], 40 + 560 * u, 0, 7); x.stroke(); }
        const rr = 60 + 600 * clamp(t / 1.2); x.globalAlpha = 0.85; x.beginPath(); x.arc(e[0], e[1], rr, 0, 7); x.clip(); x.strokeStyle = '#ffd76a'; x.lineWidth = 6; x.setLineDash([3, 13]);
        const ln = (...q) => { x.beginPath(); q.forEach(([a, b1], i) => (i ? x.lineTo(a, b1) : x.moveTo(a, b1))); x.stroke(); };
        ln([L + 20, 30], [L + 105, 170], [Rr - 90, 170], [Rr + 10, 30]); ln([L + 105, 170], [L + 105, 700], [L + 10, 800]); ln([Rr - 90, 170], [Rr - 90, 700], [Rr + 10, 800]); ln([L + 105, 700], [Rr - 90, 700]); ln([L + 128, 700], [L + 128, 500], [L + 238, 500], [L + 238, 700]); ln([Rr - 220, 420], [Rr - 220, 290], [Rr - 120, 290], [Rr - 120, 420], [Rr - 220, 420]); x.restore(); });
      S.ov.add((x) => { x.fillStyle = '#fff6e6'; for (const q of [640, 1280]) x.fillRect(q - 9, 0, 18, H); });
      [['the taste of that shadow.', 'octopus', 320], ['(no word) is open.', 'bee', 960], ['the wall is loud.', 'bat', 1600]].forEach(([text, from, x], i) => tr.say(S, t, { text, from, at: [x, 770], side: 'down', t0: D6.t0[i], decode: 0.15, size: 46, maxWidth: 400, seed: i + 2 })); },
    sfx: [[0, 'swish', { gain: -4 }], [0.35, 'tr_ding', { gain: -4, pan: -0.5 }], [0.8, 'tr_ding', { gain: -5, seed: 2 }], [1.25, 'tr_ding', { gain: -5, seed: 3, pan: 0.5 }], [0.1, 'bloop', { pan: -0.5 }], [0.3, 'bee', { dur: 2.4, gain: -4 }], [0.62, 'bat', { gain: -5, pan: 0.5 }], [1.86, 'bat', { gain: -7, pan: 0.5 }]],
    doc: { visual: 'Three panels: an octopus tasting a stone with an arm tip while colour blooms over its skin (“the taste of that shadow.”), a bee over a flower’s ultraviolet bullseye (“(no word) is open.”), a bat whose echoes draw a room in dotted light (“the wall is loud.”).', acting: 'Each animal is absorbed in its own sense: arm curling, hovering, calling.', camera: 'Frontal triptych, tiny push-in.', env: 'Deep blue, ultraviolet and near-black panels with cream gutters.', audio: 'Bloop, buzz, chitter and three translation chimes.', transition: 'Hard cut to the open sea.' } },
  { id: '7.6e', start: T6e,
    build(S) { const R = { sea: seaSurface(S, { time: 'dusk' }), boat: researchBoat({ parent: S.scene, rot: [0, PI - 0.55, 0] }), a: cast('sciA'), b: cast('sciB') }; R.boat.deck.add(R.a.root, R.b.root); S.stage.look({ skyTop: 0x4a3f94, skyBottom: 0xffa27a, horizon: 0xffd9a0, horizonAmt: 0.6, lightCol: 0xffe6cc, shadeCol: 0xa88fd0, rimCol: 0xffc080, rim: 0.7, fogNear: 60, fogFar: 160 }); S.stage.light([-0.35, 0.6, 0.85], [0.3, 1.2, 1.2], 4);
      R.cl = [R.a, R.b].map((h) => { const c = props.clipboard(); h.attach(c, 'handL', { pos: [-0.08, 0.09, 0.05], rot: [-0.9, PI, 0], scale: 1.0 }); const p = mesh(geo.cyl(0.014, 0.014, 0.2, 8), toon(0xffc83d)); h.attach(p, 'handR', { pos: [0.02, 0.07, 0.03], rot: [0.5, 0, -0.4] }); return c; }); return R; },
    update(S, t, R) { const p = push(t, S); R.sea.update(t); R.boat.update(t); R.sea.bob(R.boat, t, { amp: 0.6 });
      [R.a, R.b].forEach((h, i) => { h.reset(t).idle(t); h.p.x = i ? -0.5 : 0.42; h.p.z = -0.35; h.p.yaw = PI - 0.45 + (i ? 0.25 : 0.0) + 0.55 * (i ? -1 : 1) * 0.6; h.mood([[0, 'wow'], [E6.exc + 0.05, i ? 'love' : 'laugh']], t); h.p.handL = [0.16, 0.2, 0.36]; const w = t * 21 + i * 2; h.p.handR = [-0.05 + 0.05 * Math.sin(w), 0.27 + 0.03 * Math.sin(w * 1.7), 0.42]; h.p.headPitch += 0.1 * Math.sin(t * 5 + i); h.p.lookY = t % 0.9 < 0.55 ? -0.7 : 0.1; h.p.lookX = t % 0.9 < 0.55 ? 0.1 : (i ? 0.8 : -0.8); h.p.bounce += 0.025 * Math.abs(Math.sin(t * 9 + i)); h.apply(); });
      S.stage.cam([0.25 - 0.1 * p, 2.0, 6.3 - 0.4 * p], [0.35, 1.45, 1.1], 28); },
    sfx: [[0, 'waves', { dur: 1.8, gain: 2 }], [0.1, 'scribble'], [0.45, 'scribble', { pitch: 2 }], [0.8, 'scribble'], [1.15, 'scribble', { pitch: 2 }], [1.4, 'paper', { gain: -5 }]],
    doc: { visual: 'The research boat at dusk: scientists A and B stand on deck, eyes shining, both writing as fast as they can.', acting: 'They glance at each other, laugh, and keep scribbling.', camera: 'Medium two-shot from the stern, push-in, the horizon rocking.', env: 'Violet and orange dusk, calm sea.', audio: 'Small waves and frantic pencils.', transition: 'Hard cut to a theatre.' } },
  { id: '7.6f', start: T6f,
    build(S) { const R = { set: stages.curtainStage(S, { label: 'me' }), m: mango(S), o: new Octopus({ parent: S.scene, scale: 1.25 }), tk: tank({ parent: S.scene, pos: [1.55, 0, -0.1], w: 1.7, h: 1.12, d: 0.95, stand: 0.5, color: 0xffc83d }), pc: props.popcorn({ parent: S.scene, scale: 1.1 }) }; R.set.easel.visible = false;
      for (const x of [-2.15, -1.05]) stages.cinemaSeat({ parent: S.scene, pos: [x, -0.5, 2.6], rot: [0, 1.55, 0], scale: 1.25, color: 0x7a3fc0 }); return R; },
    update(S, t, R) { const p = tw(t, F6.not, F6.main + 0.5, 0, 1, ease.inOut), { m, o } = R; S.stage.cam([0.1 + 0.2 * p, 1.5 - 0.05 * p, 7.0 + 0.6 * p], [0.1, 1.0 - 0.12 * p, 0], 33); R.set.setOpen(0.05); R.set.spot.setIntensity(0);
      const a = R.tk.anchor('inside'), ax = a.x ?? a[0], ay = a.y ?? a[1], az = a.z ?? a[2]; o.reset(t).idle(t).mood([[0, 'calm'], [F6.okay + 0.5, 'curious'], [F6.main, 'amused']], t); o.p.x = ax; o.p.y = ay; o.p.z = az + 0.05; o.p.yaw = -0.25; o.p.armUp = 0.45 * bump(t, F6.not - 0.1, 0.8); o.p.reachR = [-0.38, 0.5, 0.15, s01(t, F6.main, F6.main + 0.4) * (0.8 + 0.2 * Math.sin(t * 7))]; o.p.tint = 0.4 * s01(t, F6.okay + 0.4, F6.main); o.apply();
      const go = F6.main - 0.35, sit = go + 1.15; m.reset(t).idle(t, t > sit ? 0.6 : 1);
      if (t < sit) { const u = s01(t, go, sit); m.walkBetween(t, go, sit, [-0.6, 0.3], [-1.05, 2.4], { cycles: 2 }); if (t < go) m.p.yaw = 0; m.p.y = -0.5 * ease.in(clamp((u - 0.35) / 0.35)) + 0.12 * Math.sin(PI * u); m.pose([[0, 'armsWide'], [F6.okay + 0.45, 'rest'], [F6.not + 0.1, 'shrug'], [go, 'rest']], t, 0.2); }
      else { m.p.x = -1.05; m.p.z = 2.6; m.p.yaw = 1.1; m.sit(0.36); m.p.y -= 0.5; m.p.squash -= 0.1 * bump(t, sit, 0.25); m.p.handL = [0.12, 0.12, 0.38]; const c = bump(t, sit + 0.25, 0.5) + bump(t, sit + 0.95, 0.5); m.p.handR = [-0.1, 0.16 + 0.3 * c, 0.42]; m.p.headYaw = 0.25; m.p.lookX = 0.5; }
      m.mood([[0, 'proud'], [0.5, 'grin'], [F6.okay + 0.25, 'surprise'], [F6.not, 'awkward'], [go, 'neutral'], [sit + 0.1, 'pleased']], t); if (t > F6.okay && t < go) { m.p.lookX = 0.95; m.p.headYaw = 0.55; } m.apply();
      if (t > sit) { const q = m.handWorld('L'); R.pc.position.set(q.x - 0.02, q.y - 0.02, q.z + 0.06); } else R.pc.position.set(-1.5, -0.06, 2.95); 
      const k = tw(t, F6.okay - 0.05, F6.okay + 0.75, 0, 1, ease.inOut), A = S.stage.project([-0.6, 0.75, 0.3]), B = S.stage.project([ax, ay + 0.42, az]); ui.spotMask(S, { cx: lerp(A[0], B[0], k), cy: lerp(A[1], B[1], k) + 30 * Math.sin(PI * k), r: 300, alpha: lerp(0.7, 0.55, s01(t, sit - 0.3, sit + 0.2)) });
      S.ov.label({ text: 'not the main character', x: 760, y: 170, size: 84, t, t0: F6.main - 0.05, arrowTo: [430, 640], arrowFrom: [-180, 60], bend: 0.2 }); },
    sfx: [[0, 'applause', { dur: 1.5, gain: -5 }], [F6.okay - 0.05, 'servo', { gain: -3 }], [F6.okay + 0.7, 'clunk', { gain: -8, pan: 0.4 }], [F6.not + 0.1, 'swish', { gain: -6 }], [F6.main - 0.3, 'footstep', { n: 3, gain: -3, pan: -0.3 }], [F6.main - 0.05, 'pop'], [F6.main + 0.85, 'squeak', { gain: -5 }], [F6.main + 1.2, 'crunch', { pan: -0.4 }], [F6.main + 1.9, 'crunch', { gain: -3, pan: -0.4 }]],
    doc: { visual: 'Mango soaks up the spotlight, arms wide – until it slides off him and across the stage onto an octopus in its tank. Left in the dark, he climbs down and takes a front-row seat with popcorn. Label: “not the main character”.', acting: 'Proud grin → surprise → a shrug to himself → he sits, munches and is honestly fascinated. The octopus waves an arm.', camera: 'Theatre wide, easing back to include the front row.', env: 'Red-curtained stage, everything outside the spot in shadow.', audio: 'Applause that thins out, the spotlight motor, footsteps, popcorn.', transition: 'A quiet hard cut to the front step.' } },
];
