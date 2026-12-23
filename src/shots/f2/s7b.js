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
const T6a = START, T6b = at('7.6', 'It works') - 0.12, T6c = at('7.6', 'Not a') - 0.12, T6d = at('7.6', 'Something') - 0.12, T6e = at('7.6', "That's the most") - 0.12, T6f = at('7.6', "It's also") - 0.12, T7a = bs('7.7') - 0.12;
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
        for (let i = 0; i < N0; i++) { const d = i + 1 - f, s = 1.5 * Math.pow(0.74, d), b = Math.pow(clamp(s), 1.3); c.fillStyle = `rgb(${Math.round(2 + 12 * b)},${Math.round(8 + 76 * b)},${Math.round(24 + 126 * b)})`; c.beginPath(); c.ellipse(w / 2 + 16 * Math.sin(d * 0.9 + t), h * 0.52 + 10 * Math.cos(d * 1.1 + t * 0.8), w * 0.62 * s, h * 0.6 * s, 0.1 * Math.sin(d + t * 0.6), 0, 7); c.fill(); }
        for (let i = 0; i < 16; i++) { const u = (hash(i) + Math.max(0, t) * (0.12 + 0.1 * hash(i + 9))) % 1, a = hash(i + 30) * 6.28, r = (0.08 + 0.5 * u) * w; c.globalAlpha = u * 0.8; c.fillStyle = '#c9f0ff'; c.beginPath(); c.arc(w / 2 + r * Math.cos(a), h / 2 + r * Math.sin(a), 2 + 6 * u, 0, 7); c.fill(); } c.globalAlpha = 1; });
      if (z < 0.6) numCard(z > 0 ? { ...S, ov: { add: (fn) => S.ov.add((c) => { c.save(); c.translate(-1100 * ease.in(clamp(z / 0.45)), 0); fn(c); c.restore(); }) } } : S, t, { n: 3, text: 'the stranger', color: PCSS[2], tText: A6.str - 0.05 }); },
    sfx: [[0.05, 'thud'], [A6.str - 0.22, 'swish', { gain: 3 }], [A6.str + 0.05, 'gong', { gain: -8 }], [A6.str + 0.3, 'underwater', { dur: 1.1, gain: 3 }], [A6.str + 0.6, 'bubbles']],
    doc: { visual: 'Card: “3 – the stranger”. The third cover falls away, and there is no object behind it: only a frame full of dark water, going down and down.', acting: 'The cover flies off with a flourish; the water keeps sinking away from us.', camera: 'Medium close-up of the plinth, then a slow fall into the frame.', env: 'Game-show stage; the other two plinths are already open.', audio: 'Thud, cloth swish, a soft gong that turns into deep-water ambience.', transition: 'The camera dives through the frame into the next shot.' } },
  { id: '7.6b', start: T6b,
    build(S) { const R = { set: underwater(S, { depth: 'deep', look: { lightCol: 0x9fd0ff, shadeCol: 0x3a5aa8, groundCol: 0x2a4a8a, skyCol: 0x6fa8e8, fogNear: 14, fogFar: 40 }, light: [0.25, 0.75, 0.75], focus: [1, 2, 0], size: 9 }), w: new Whale({ parent: S.scene, scale: 5 }), m: mango(S) };
      const b = R.bell = group({ parent: S.scene }), Y = toon(0xffc02e, { spec: 0.4, side: 2 }), D = toon(0x2b3558, { rim: 0, side: 2 }), Br = toon(0xc98a2b, { spec: 0.5 }), sh = (r, th) => { const q = []; for (let i = 0; i <= 26; i++) { const a = lerp(th, PI, i / 26); q.push([Math.max(0.0001, r * Math.sin(a)), r * Math.cos(a)]); } return geo.lathe(q, 48); };
      const f = group({ parent: b, rot: [PI / 2, 0, 0] }); mesh(sh(0.98, 0.66), Y, { parent: f }); mesh(sh(0.93, 0.66), D, { parent: f, cast: false });
      mesh(geo.torus(0.6, 0.085, 14, 44), Br, { parent: b, pos: [0, 0, 0.77] }); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; mesh(geo.sphere(0.035, 10, 8), toon(0xffe08a), { parent: b, pos: [0.6 * Math.cos(a), 0.6 * Math.sin(a), 0.85], cast: false }); }
      mesh(geo.cyl(0.2, 0.3, 0.22, 24), Br, { parent: b, pos: [0, 1.0, 0] }); mesh(geo.cyl(0.03, 0.03, 9, 8), toon(0x2a2e48), { parent: b, pos: [0, 5.5, 0] }); mesh(geo.torus(0.99, 0.05, 10, 48), Br, { parent: b, rot: [PI / 2, 0, 0], pos: [0, -0.35, 0], scale: [0.93, 0.93, 1] });
      mesh(geo.circle(0.58, 40), toon(0xbfe8ff, { transparent: true, opacity: 0.12, spec: 0.6, rim: 0 }), { parent: b, pos: [0, 0, 0.8], cast: false }); R.lamp = glow(0xffd58a, 2.6, 0.32, { parent: b, pos: [0, 0, 0.5] });
      b.traverse((q) => { if (q.isMesh) q.castShadow = false; }); b.add(R.m.root); R.fill = glow(0xffc98a, 1.5, 0.3, { parent: b, pos: [0, 0.05, 1.0] }); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.inOut), { w, m, bell } = R; S.stage.cam([0.3 - 0.25 * p, 1.75, 8.6 - 0.7 * p], [0.15, 1.9, 0], 32); R.set.update(t);
      const ex = kf(t, [[0, -13.6], [B6.mind - 0.3, -2.3, ease.out], [S.dur, -1.85]]);            // where its eye is, metres along the frame
      w.reset(t); w.p.x = 0; w.p.y = 4; w.p.z = -4.6; w.p.yaw = PI / 2 - 0.06; w.idle(t, 0.4).swim(t * 1.4, 0.3); w.express(t < B6.real ? 'calm' : 'unreadable'); w.p.lookZ = 0.45 * s01(t, B6.real, B6.mind); w.p.lookX = 0; w.p.blink = bump(t, B6.nothing + 0.35, 1.0); w.apply(); w.p.x = ex - w.eyeWorld('R').x; w.p.y += 1.55 + 0.06 * Math.sin(t * 0.8) - w.eyeWorld('R').y; w.apply();
      bell.position.set(2.15 + 0.12 * Math.sin(t * 0.7), 1.55 + 0.1 * Math.sin(t * 0.9 + 1), 1.2); bell.rotation.set(0, -0.3, 0.05 * Math.sin(t * 0.8));
      m.reset(t).idle(t, 0.5); m.p.y = -0.93; m.p.z = 0.2; m.p.scale = 0.92; m.showLegs(false); m.mood([[0, 'surprise'], [B6.real - 0.4, 'shock'], [B6.mind + 0.4, 'wow']], t); m.p.lookX = -0.9; m.p.headYaw = -0.38; m.p.lookY = 0.15; m.apply();
      const e = w.eyeWorld('R'); tr.say(S, t, { text: 'the cold layer is singing wide tonight.', from: 'whale', at: [e.x + 0.5, e.y + 1.25, e.z], t0: B6.say, maxWidth: 700, size: 56 }); },
    sfx: [[0, 'underwater', { dur: 5.4, gain: 3 }], [0.25, 'whale_song', { gain: 2, dur: 3 }], [B6.say - 0.1, 'music_stop', { dur: 2.6 }], [B6.say + 0.4, 'tr_ding', { gain: -4 }], [B6.nothing + 0.3, 'whale_song', { gain: -5, pitch: -3 }], [0.6, 'bubbles', { gain: -6, pan: 0.4 }]],
    doc: { visual: 'Deep water. A whale the size of a street slides past a small yellow diving bell with Mango’s face at the porthole; its eye arrives and fills a third of the frame. Translated: “the cold layer is singing wide tonight.”', acting: 'The eye is calm and unreadable and closes once, slowly. Mango’s mouth falls open; fear turns to wonder.', camera: 'Almost still, the slowest possible push-in: the whale does the moving.', env: 'Near-black blue water, drifting particles, one warm lamp in the bell.', audio: 'A long whale song; the music stops for the sentence.', transition: 'Hard cut to a bright office.' } },
  { id: '7.6c', start: T6c,
    build(S) { const R = { set: stages.cyc(S, 'sky') };
      R.h = cast('brad', { skin: 0xf6dcb0, skinD: 0xd9b27a, muzzle: 0xfffaf0, ears: 'floppy', earColor: 0xb97434, earIn: 0xb97434, hairStyle: 'none', glasses: null, outfit: 'suit', top: 0x2c3f6e, legs: 0x2c3f6e, tie: 0xe8453c }); S.scene.add(R.h.root); R.h.attach(mesh(geo.sphere(0.075, 18, 12), toon(0x35262a, { spec: 0.6 }), { scale: [1.2, 0.85, 0.8] }), 'head', { pos: [0, -0.07, 0.42], scale: 1 }); R.tail = K.clipTail({ color: 0xf6dcb0, tip: 0xb97434, clip: 0x2c3f6e }); R.h.attach(R.tail.root, 'body', { pos: [0, 0.02, -0.26] });
      rooms.desk({ parent: S.scene, pos: [0.95, 0, -0.35], w: 1.5 }); rooms.monitor({ parent: S.scene, pos: [1.2, 0.66, -0.45], rot: [0, -0.35, 0], draw: (c, w, h) => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, w, h); [0.3, 0.5, 0.42, 0.75, 0.9].forEach((v, i) => { c.fillStyle = i % 2 ? '#ffb02e' : '#3f8fe0'; c.fillRect(w * (0.12 + i * 0.16), h * (0.92 - 0.8 * v), w * 0.11, h * 0.8 * v); }); } }); props.paperStack({ parent: S.scene, pos: [0.6, 0.66, -0.35], h: 0.16 });
      R.bc = props.briefcase({ parent: S.scene, scale: 1.1 }); return R; },
    update(S, t, R) { const p = push(t, S), h = R.h; S.stage.cam([0.5 - 0.15 * p, 1.05, 5.2 - 0.35 * p], [0.28, 0.82, 0], 30);
      h.reset(t).idle(t); h.p.x = -0.4; h.p.z = 0.35; h.p.yaw = 0.15; h.mood([[0, 'smug'], [C6.person + 0.1, 'proud'], [C6.x + 0.12, 'shock']], t); h.p.handL = t < C6.x ? [0.2, 0.3 + 0.02 * Math.sin(t * 9), 0.33] : [0.42, 0.45, 0.2]; h.p.handR = [-0.42, -0.1, 0.12]; h.p.bounce += 0.05 * bump(t, C6.x + 0.05, 0.3); h.p.lookX = 0.4 * (t < C6.person ? 1 : 0); h.apply(); R.tail.set(Math.sin(t * 7), 0.3);
      const q = h.handWorld('R'); R.bc.position.set(q.x, q.y - 0.02, q.z + 0.02); R.bc.rotation.set(0, PI / 2 - 0.5, 0);
      const c = S.stage.project([-0.4, 0.8, 0.35]); ui.crossOut(S, t, { x: c[0], y: c[1] + 20, w: 640, h: 720, width: 44, color: '#f0352b', t0: C6.x - 0.02 }); },
    sfx: [[0, 'whoosh', { gain: -4 }], [0.15, 'pop', { gain: -8 }], [C6.x, 'scribble', { gain: 3 }], [C6.x + 0.18, 'scribble', { gain: 3 }], [C6.x + 0.3, 'buzz', { gain: -6 }]],
    doc: { visual: 'A cartoon dog stands upright in a suit and tie at an office desk with a briefcase and straightens his tie – until a fat hand-drawn X goes right across him.', acting: 'Smug, prouder, then shocked by the X.', camera: 'Medium full shot, quick push-in.', env: 'Pale blue studio, one desk, a sales chart.', audio: 'Two marker strokes and a polite buzzer.', transition: 'Hard cut to three panels.' } },
  { id: '7.6d', start: T6d,
    build(S) { const R = {}, X = [-2.12, 0, 2.12]; S.stage.look({ skyTop: 0x141030, skyBottom: 0x141030, lightCol: 0xfff2e6, shadeCol: 0x8a7ac8, rim: 0.6, fogNear: 60, fogFar: 120 }); S.stage.light([0.3, 0.7, 0.9], [0, 0.8, 0], 4.2);
      [['#0d5aa0', '#04173f'], ['#7a2fb8', '#2a0f58'], ['#3b2440', '#0f0a1a']].forEach(([a, b], i) => { const tx = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 110, 10, 128, 128, 190); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }); mesh(geo.plane(2.6, 4), toon(0xffffff, { map: tx.tex, flat: 1, rim: 0 }), { parent: S.scene, pos: [X[i] * 1.12, 0.9, -1.0 - 0.02 * i], cast: false }); });
      R.rock = seaRock({ parent: S.scene, pos: [X[0], -0.02, 0], scale: 0.86, flat: true }); R.o = new Octopus({ parent: S.scene, scale: 1.45, colors: { skin: 0xff8a5c, skin2: 0x9a5cff } }); R.pb = mesh(geo.sphere(0.15, 20, 14), toon(0x7fd0b0, { spec: 0.3 }), { parent: S.scene, pos: [X[0] + 0.52, 0.6, 0.42], scale: [1.2, 0.75, 1] });
      R.fl = flower({ parent: S.scene, pos: [X[1] - 0.05, -0.62, 0], uv: 1, scale: 2.1 }); R.b = new Bee({ parent: S.scene, scale: 5 }); R.fg = glow(0xff4fe0, 2.2, 0.35, { parent: S.scene, pos: [X[1], 0.62, 0.3] });
      R.bat = new Bat({ parent: S.scene, scale: 2.5 }); roost({ parent: S.scene, pos: [X[2], 1.86, 0], len: 2, r: 0.1 }); return R; },
    update(S, t, R) { const p = push(t, S); S.stage.cam([0, 0.85, 7.4 - 0.25 * p], [0, 0.85, 0], 28); const { o, b, bat } = R;
      o.reset(t).idle(t).express(t < 1.2 ? 'curious' : 'amused'); o.p.x = -2.2; o.p.y = 0.45; o.p.yaw = 0.12; o.p.reachL = [0.36, 0.13 + 0.02 * Math.sin(t * 5), 0.3, s01(t, 0, 0.35)]; o.p.gripL = 0.8; o.p.tint = 0.5 + 0.5 * Math.sin(t * 3.2 - 1.2); o.p.headTilt = 0.18; o.p.lookX = 0.7; o.p.lookY = -0.5; o.apply();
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
      [R.a, R.b].forEach((h, i) => { h.reset(t).idle(t); h.p.x = i ? -0.42 : 0.4; h.p.z = i ? 0.02 : -0.45; h.p.yaw = PI + 0.55 + (i ? -0.3 : 0.32); h.mood([[0, 'wow'], [E6.exc + 0.05, i ? 'love' : 'laugh']], t); h.p.handL = [0.16, 0.2, 0.36]; const w = t * 21 + i * 2; h.p.handR = [-0.05 + 0.05 * Math.sin(w), 0.27 + 0.03 * Math.sin(w * 1.7), 0.42]; h.p.headPitch += 0.1 * Math.sin(t * 5 + i); h.p.lookY = t % 0.9 < 0.55 ? -0.7 : 0.1; h.p.lookX = t % 0.9 < 0.55 ? 0.1 : (i ? 0.8 : -0.8); h.p.bounce += 0.025 * Math.abs(Math.sin(t * 9 + i)); h.apply(); });
      S.stage.cam([-0.25 - 0.1 * p, 1.95, 6.6 - 0.4 * p], [-0.25, 1.42, 1.1], 28); },
    sfx: [[0, 'waves', { dur: 1.8, gain: 2 }], [0.1, 'scribble'], [0.45, 'scribble', { pitch: 2 }], [0.8, 'scribble'], [1.15, 'scribble', { pitch: 2 }], [1.4, 'paper', { gain: -5 }]],
    doc: { visual: 'The research boat at dusk: scientists A and B stand on deck, eyes shining, both writing as fast as they can.', acting: 'They glance at each other, laugh, and keep scribbling.', camera: 'Medium two-shot from the stern, push-in, the horizon rocking.', env: 'Violet and orange dusk, calm sea.', audio: 'Small waves and frantic pencils.', transition: 'Hard cut to a theatre.' } },
  { id: '7.6f', start: T6f,
    build(S) { const R = { set: stages.curtainStage(S, { label: 'me' }), m: mango(S), o: new Octopus({ parent: S.scene, scale: 1.25 }), tk: tank({ parent: S.scene, pos: [1.55, 0, -0.1], w: 1.7, h: 1.12, d: 0.95, stand: 0.5, color: 0xffc83d }), pc: props.popcorn({ parent: S.scene, scale: 1.1 }) }; R.set.easel.visible = false;
      for (const x of [-2.15, -1.05]) stages.cinemaSeat({ parent: S.scene, pos: [x, -0.5, 2.6], rot: [0, 1.55, 0], scale: 1.25, color: 0x7a3fc0 }); return R; },
    update(S, t, R) { const p = tw(t, F6.not, F6.main + 0.5, 0, 1, ease.inOut), { m, o } = R; S.stage.cam([0.1 + 0.2 * p, 1.5 - 0.05 * p, 7.0 + 0.6 * p], [0.1, 1.0 - 0.12 * p, 0], 33); R.set.setOpen(0.05); R.set.spot.setIntensity(0);
      const a = R.tk.anchor('inside'), ax = a.x ?? a[0], ay = a.y ?? a[1], az = a.z ?? a[2]; o.reset(t).idle(t).mood([[0, 'calm'], [F6.okay + 0.5, 'curious'], [F6.main, 'amused']], t); o.p.x = ax; o.p.y = ay; o.p.z = az + 0.05; o.p.yaw = -0.25; o.p.armUp = 0.45 * bump(t, F6.not - 0.1, 0.8); o.p.reachR = [-0.38, 0.5, 0.15, s01(t, F6.main, F6.main + 0.4) * (0.8 + 0.2 * Math.sin(t * 7))]; o.p.tint = 0.4 * s01(t, F6.okay + 0.4, F6.main); o.apply();
      const go = F6.main - 0.35, sit = go + 1.15; m.reset(t).idle(t, t > sit ? 0.6 : 1);
      if (t < sit) { const u = s01(t, go, sit); m.walkBetween(t, go, sit, [-0.6, 0.3], [-1.05, 2.4], { cycles: 2 }); if (t < go) m.p.yaw = 0; m.p.y = -0.5 * ease.in(clamp((u - 0.35) / 0.35)) + 0.12 * Math.sin(PI * u); m.pose([[0, 'armsWide'], [F6.okay + 0.45, 'rest'], [F6.not + 0.1, 'shrug'], [go, 'rest']], t, 0.2); }
      else { m.p.x = -1.05; m.p.z = 2.6; m.p.yaw = 0.85; m.sit(0.36); m.p.y -= 0.5; m.p.squash -= 0.1 * bump(t, sit, 0.25); m.p.handL = [0.12, 0.12, 0.38]; const c = bump(t, sit + 0.25, 0.5) + bump(t, sit + 0.95, 0.5); m.p.handR = [-0.1, 0.16 + 0.3 * c, 0.42]; m.p.headYaw = 0.25; m.p.lookX = 0.5; }
      m.mood([[0, 'proud'], [0.5, 'grin'], [F6.okay + 0.25, 'surprise'], [F6.not, 'awkward'], [go, 'neutral'], [sit + 0.1, 'pleased']], t); if (t > F6.okay && t < go) { m.p.lookX = 0.95; m.p.headYaw = 0.55; } m.apply();
      if (t > sit) { const q = m.handWorld('L'); R.pc.position.set(q.x - 0.02, q.y - 0.02, q.z + 0.06); } else R.pc.position.set(-1.5, -0.06, 2.95); 
      const k = tw(t, F6.okay - 0.05, F6.okay + 0.75, 0, 1, ease.inOut), A = S.stage.project([-0.6, 0.75, 0.3]), B = S.stage.project([ax, ay + 0.42, az]); ui.spotMask(S, { cx: lerp(A[0], B[0], k), cy: lerp(A[1], B[1], k) + 30 * Math.sin(PI * k), r: 300, alpha: lerp(0.7, 0.55, s01(t, sit - 0.3, sit + 0.2)) });
      S.ov.label({ text: 'not the main character', x: 760, y: 170, size: 84, t, t0: F6.main - 0.05, arrowTo: [450, 610], arrowFrom: [-180, 60], bend: 0.2 }); },
    sfx: [[0, 'applause', { dur: 1.5, gain: -5 }], [F6.okay - 0.05, 'servo', { gain: -3 }], [F6.okay + 0.7, 'clunk', { gain: -8, pan: 0.4 }], [F6.not + 0.1, 'swish', { gain: -6 }], [F6.main - 0.3, 'footstep', { n: 3, gain: -3, pan: -0.3 }], [F6.main - 0.05, 'pop'], [F6.main + 0.85, 'squeak', { gain: -5 }], [F6.main + 1.2, 'crunch', { pan: -0.4 }], [F6.main + 1.9, 'crunch', { gain: -3, pan: -0.4 }]],
    doc: { visual: 'Mango soaks up the spotlight, arms wide – until it slides off him and across the stage onto an octopus in its tank. Left in the dark, he climbs down and takes a front-row seat with popcorn. Label: “not the main character”.', acting: 'Proud grin → surprise → a shrug to himself → he sits, munches and is honestly fascinated. The octopus waves an arm.', camera: 'Theatre wide, easing back to include the front row.', env: 'Red-curtained stage, everything outside the spot in shadow.', audio: 'Applause that thins out, the spotlight motor, footsteps, popcorn.', transition: 'A quiet hard cut to the front step.' } },
];

// ───────── 7.7 — we never needed a machine (no bubbles, no UI) ─────────
const T7b = at('7.7', 'For') - 0.12, T7c = at('7.7', 'Pain') - 0.14, T7c2 = at('7.7', 'Fear') - 0.12, T7c3 = at('7.7', 'Boredom') - 0.12, T7c4 = at('7.7', 'Joy') - 0.12, T7d = at('7.7', 'A tail') - 0.12, T7d2 = at('7.7', 'A pair') - 0.12, T7e = at('7.7', 'A cow') - 0.12, T7f = at('7.7', 'That signal') - 0.12, T7g = at('7.7', 'When') - 0.14, T8a = bs('7.8') - 0.12;
const A7 = { worth: at('7.7', 'worth') - T7a, sit: at('7.7', 'sitting') - T7a };
const B7 = { need: at('7.7', 'need') - T7b, we: at('7.7', 'we') - T7b, never: at('7.7', 'never') - T7b, mach: at('7.7', 'machine') - T7b };
const F7 = { was: at('7.7', 'was') - T7f, always: at('7.7', 'always', 2) - T7f, read: at('7.7', 'read') - T7f }, G7 = { conv: at('7.7', 'convenient') - T7g };
const Dk = 0.24, MX = -1.46, DX = -0.56;                                   // porch deck height; where he and Biscuit sit
const LAY = [-2.02, Dk + 0.035, 0.98];

function stepSet(S) { const R = { set: city.mangoStreet(S, { time: 'day' }), m: mango(S), d: new Dog({ parent: S.scene }), ph: props.phone({ parent: S.scene, scale: 1.3 }) }; R.gl = glow(0x63f5e1, 0.9, 0, { parent: S.scene });
  S.stage.look({ skyTop: 0x6f8fd8, skyBottom: 0xffe2c0, lightCol: 0xffecd0, shadeCol: 0xb8a4dc, rimCol: 0xffd79a, rim: 0.5, fogCol: 0xffe2c0, fogNear: 40, fogFar: 110 }); S.stage.light([-0.5, 0.65, 0.75], [-1, 0.5, 0.8], 3.5); return R; }
/** both sit on the edge of the porch. o: down 0..1 (phone turned face down on the step), glow 0..1, pat 0..1 */
function stepPose(S, t, R, o, faces) { const { m, d, ph } = R, k = o.down, q0 = [MX - 0.2, 0.98, 1.38];
  R.set.update(t); R.set.house.setOpen(0);
  m.reset(t).idle(t, 0.7); m.p.x = MX; m.p.z = 0.92; m.p.yaw = 0.16; m.sit(Dk + 0.16); faces(m, d);
  const mid = Math.sin(PI * k), P = [lerp(q0[0], LAY[0], k), lerp(q0[1], LAY[1], k) + 0.12 * mid, lerp(q0[2], LAY[2], k) + 0.1 * mid];
  const hold = 1 - s01(o.t ?? t, o.off, o.off + 0.35); if (hold > 0.01) m.p.handWorldR = [P[0] + 0.02, P[1] - 0.08 * (1 - k) + 0.09 * k, P[2] - 0.04]; else m.p.handR = [-0.24, 0.06, 0.26];
  if (o.pat > 0) m.p.handWorldL = [DX - 0.06, Dk + lerp(0.62, 0.52, o.pat) + 0.03 * Math.sin(t * 5), 0.72]; m.apply();
  ph.root.position.set(...P); ph.root.rotation.set(lerp(-0.45, PI / 2, s01(k, 0.15, 0.85)), PI * (1 - k) * 0.86, 0, 'YXZ'); live(ph, t); ph.setOn(o.glow);
  R.gl.position.set(P[0], P[1] + 0.02, P[2] + 0.05); R.gl.material.opacity = 0.4 * o.glow;
  d.apply(); }

/** one silent portrait with its small word */
const word = (S, t, text, x = 330, y = 930) => S.ov.label({ text, x, y, size: 78, t, t0: 0.1, rot: -0.03 });
function lawn(S, o = {}) { const R = { sky: N.sky(S, { time: 'day' }), c: N.clouds({ parent: S.scene, n: 5 }) }; mesh(geo.plane(60, 60), toon(0x86cf6a, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
  N.flowers({ parent: S.scene, pos: [0, 0, -2.2], n: 26, area: [9, 2.4] }); N.tufts({ parent: S.scene, pos: [0, 0, -0.6], n: 26, area: [8, 4] }); N.tree({ parent: S.scene, pos: [o.tree ?? 3.4, 0, -5.5], s: 1.1, kind: 'round' }); N.bush({ parent: S.scene, pos: [-2.8, 0, -3.6] }); N.bush({ parent: S.scene, pos: [1.0, 0, -4.6] });
  S.stage.light([-0.4, 0.75, 0.6], [0, 0.3, 0], 3); return R; }
const GREYDOG = { cream: 0xe9e6e2, caramel: 0x8b8f9e, collar: 0x4a78b8, line: 0x9a96a2, lineC: 0x5d6070, brow: 0x3f4150 }, BROWNDOG = { cream: 0xb98352, caramel: 0x7a4a2a, collar: 0x3c9a78, line: 0x8a5a34, lineC: 0x55301a, brow: 0x3e2412, white: 0xf2dcc0 };

const s77 = [
  { id: '7.7a', start: T7a, build: stepSet,
    update(S, t, R) { const p = push(t, S), k = s01(t, A7.worth, A7.sit + 0.35); S.stage.cam([-0.78 - 0.05 * p, 1.05, 4.15 - 0.25 * p], [-1.06, 0.84, 0.8], 39);
      stepPose(S, t, R, { down: k, off: A7.sit + 0.5, glow: 1 - 0.35 * k, pat: s01(t, A7.sit + 0.3, S.dur) }, (m, d) => { m.mood([[0, 'neutral'], [A7.worth, 'thinking'], [A7.sit + 0.6, 'relieved']], t); m.p.headPitch += 0.16; m.p.lookX = -0.3 * (1 - k) - 0.5 * k * (1 - s01(t, A7.sit + 0.4, A7.sit + 0.7)); m.p.lookY = -0.55; m.p.headYaw = -0.25 * k * (1 - s01(t, A7.sit + 0.4, A7.sit + 0.8));
        d.reset(t).idle(t, 0.6); d.p.x = DX; d.p.y = Dk; d.p.z = 0.66; d.p.sit = 1; d.p.yaw = -0.25; d.p.roll = 0.1; d.express('happy', 0.35); d.p.headYaw = -0.3; d.p.lookX = -0.4; d.p.tail = 0.4; }); },
    sfx: [[0, 'birds', { dur: 2.4, gain: -9 }], [A7.sit + 0.3, 'pat', { gain: -2 }], [A7.sit + 0.33, 'click', { gain: -10 }]],
    doc: { visual: 'Late afternoon on the front step. Mango sits with Biscuit leaning against his side. He looks at the phone and turns it face down on the step.', acting: 'Thoughtful, unhurried; the shoulders come down.', camera: 'Quiet eye-level two-shot, slow push-in.', env: 'Mango’s porch in warm light.', audio: 'Distant birds, one soft tap as the phone lands; the score thins out.', transition: 'Cut closer on the same step.' } },
  { id: '7.7b', start: T7b, build: stepSet,
    update(S, t, R) { const k = s01(t, 0.3, S.dur - 0.6); S.stage.cam([lerp(-0.6, -0.2, k), 0.95, lerp(4.2, 3.95, k)], [lerp(-1.2, -0.92, k), lerp(0.84, 0.92, k), 0.75], lerp(33, 29.5, k));
      const g = 0.65 * (1 - s01(t, 0.35, 1.25)), lk = s01(t, B7.need - 0.3, B7.need + 0.15);
      stepPose(S, t + 2.4, R, { down: 1, off: -9, glow: g, pat: 1 }, (m, d) => { m.mood([[0, 'neutral'], [B7.need, 'happy'], [B7.never, 'love'], [B7.never + 0.01, 'pleased']], t); m.p.headYaw = 0.55 * lk; m.p.lookX = 0.8 * lk; m.p.lookY = -0.5; m.p.headPitch += 0.14; m.p.headRoll += -0.08 * lk;
        d.reset(t + 2.4).idle(t + 2.4, 0.6); d.p.x = DX; d.p.y = Dk; d.p.z = 0.66; d.p.sit = 1; d.p.yaw = -0.25; d.p.roll = 0.1; d.express('happy', 0.35 + 0.35 * s01(t, B7.we, B7.never)); d.p.headYaw = -0.3 - 0.28 * s01(t, 0.7, 1.1); d.p.headPitch = -0.3 * s01(t, 0.7, 1.1); d.p.lookX = -0.6; d.p.lookY = 0.6; d.p.headTilt = 0.22 * s01(t, B7.never, B7.never + 0.4); d.p.tail = 0.4 + 0.9 * s01(t, B7.need, B7.we); }); },
    sfx: [[0.4, 'tr_none', { gain: -12 }], [B7.we, 'tail_thump', { n: 3, gain: -4, pan: 0.2 }]],
    doc: { visual: 'The phone’s mint glow fades out. Biscuit looks up at Mango. Nothing appears over his head – and nothing is missing.', acting: 'Biscuit lifts his eyes, tilts his head, the tail starts; Mango looks down at him and understands perfectly well.', camera: 'Close two-shot that settles on Biscuit.', env: 'The porch, warm light.', audio: 'The glow dies with a tiny hollow blip; a tail thumps on wood.', transition: 'Cut to four silent portraits.' } },
  { id: '7.7c', start: T7c,
    build(S) { const R = lawn(S); N.path({ parent: S.scene, pts: [[-6, 0.3], [6, -0.2]], w: 1.5, color: 0xe6cfa4 }); R.d = new Dog({ parent: S.scene, colors: GREYDOG }); return R; },
    update(S, t, R) { const p = push(t, S), d = R.d; S.stage.cam([0.35, 0.62, 3.0 - 0.16 * p], [-0.02, 0.45, 0], 28); d.reset(t).idle(t, 0.6).express('sad'); d.p.yaw = 0.55; d.p.x = 0.1; d.p.ears = -1; d.p.pawFR = [-0.02, 0.2 + 0.012 * Math.sin(t * 16), 0.11]; d.p.headPitch = 0.12; d.p.headDrop = 0.15; d.p.lookX = -0.4; d.p.lookY = 0.5; d.p.y = 0; d.p.roll = -0.04; d.apply(); word(S, t, 'pain'); },
    sfx: [[0.1, 'whine', { gain: -3 }]],
    doc: { visual: 'Portrait one: a grey dog stands on a path holding one front paw off the ground. Small word: “pain”.', acting: 'Ears back, weight shifted, the paw trembling slightly, eyes asking.', camera: 'Low close portrait.', env: 'Meadow path.', audio: 'One small whine.', transition: 'Straight cut.' } },
  { id: '7.7c2', start: T7c2,
    build(S) { const rm = rooms.room(S, { w: 8, d: 6, h: 4, wallZ: -1.9, wall: 0x7a86b8, wall2: 0x707cae, floor: 'wood', look: { lightCol: 0xe8e4ff, shadeCol: 0x8a82c0, skyCol: 0xdcd8f4 }, light: { dir: [0.35, 0.45, 0.9], focus: [0, 0.3, 0], size: 2.6 } });
      const w = toon(0x9a6238), g = group({ parent: S.scene }); mesh(geo.rbox(3.4, 0.24, 1.9, 0.05), w, { parent: g, pos: [0, 0.8, -0.5] }); for (const x of [-1.25, 1.25]) mesh(geo.rbox(0.16, 0.7, 0.16, 0.04), w, { parent: g, pos: [x, 0.35, 0.3] });
      mesh(geo.rbox(3.3, 0.3, 1.86, 0.1), toon(0xf6f1e7), { parent: g, pos: [0, 1.04, -0.5] }); mesh(geo.rbox(2.6, 0.42, 1.98, 0.08), toon(0x4a5fe0), { parent: g, pos: [0.5, 1.02, -0.5] }); mesh(geo.plane(4, 0.9), toon(0x2a2748, { rim: 0 }), { parent: g, pos: [0, 0.4, -1.4], cast: false });
      return { c: new Cat({ parent: S.scene, scale: 1.25, colors: { fur: 0xe9a35a, dark: 0xb86e2c, line: 0x6a3a14 } }) }; },
    update(S, t, R) { const p = push(t, S), c = R.c; S.stage.cam([0.2, 0.36, 2.75 - 0.16 * p], [0.0, 0.41, 0], 27); c.reset(t).idle(t, 0.3).express('alarmed'); c.p.loaf = 1; c.p.mouth = -0.8; c.p.x = 0.1 + 0.004 * Math.sin(t * 60); c.p.z = -0.12 - 0.04 * p; c.p.squash = 0.8; c.p.earBack = 1.1; c.p.earOut = 0.7; c.p.headPitch = 0.08; c.p.tail = 0; c.p.headYaw = 0.12; c.p.lookX = 0.35 * Math.sin(t * 5); c.apply(); word(S, t, 'fear', 330, 930); },
    sfx: [[0.05, 'heartbeat', { gain: 0 }]],
    doc: { visual: 'Portrait two: a ginger cat pressed flat under a bed. Small word: “fear”.', acting: 'Ears sideways, eyes huge, trembling, shrinking back.', camera: 'Floor level, looking under the bed.', env: 'Dim bedroom, blue light.', audio: 'One heartbeat.', transition: 'Straight cut.' } },
  { id: '7.7c3', start: T7c3,
    build(S) { const rm = rooms.room(S, { w: 8, d: 6, h: 4, wallZ: -0.8, wall: 0xd9c7a4, wall2: 0xd0bd98, floor: 'wood', light: { dir: [-0.5, 0.7, 0.7], focus: [0, 0.4, 0], size: 2.6 } }); rooms.door({ parent: S.scene, pos: [-0.35, 0, -0.74], open: 0, outside: false }); K.leash({ parent: S.scene, hang: true, pos: [0.62, 1.28, -0.72] }); rooms.rug({ parent: S.scene, pos: [0, 0.005, 0.1], w: 1.7, d: 0.9, color: 0x7f9a86, color2: 0x9ab4a0 }); return { d: new Dog({ parent: S.scene, colors: BROWNDOG }) }; },
    update(S, t, R) { const p = push(t, S), d = R.d, sg = bump(t, 0.2, 0.75); S.stage.cam([0.75, 0.75, 3.35 - 0.12 * p], [0.08, 0.5, 0], 30); d.reset(t).idle(t, 0.3).express('sleepy', 0.75); d.p.lie = 1; d.p.headDrop = 1; d.p.yaw = 0.65; d.p.x = -0.05; d.p.squash = 1 + 0.05 * sg; d.p.ears = -0.3; d.p.lookX = -0.6 + 0.9 * s01(t, 0.45, 0.6); d.p.lookY = 0.45; d.p.tail = 0; d.apply(); word(S, t, 'boredom', 390); },
    sfx: [[0.3, 'sniff', { gain: -8, pitch: -5 }], [0, 'tick', { n: 2, gain: -6 }]],
    doc: { visual: 'Portrait three: a brown dog lies by the front door, chin on his paws, the leash hanging unused beside it. Small word: “boredom”.', acting: 'One long sigh; only the eyes move.', camera: 'Low portrait.', env: 'Hallway, afternoon light.', audio: 'A sigh and a clock.', transition: 'Straight cut.' } },
  { id: '7.7c4', start: T7c4,
    build(S) { const R = lawn(S, { tree: -3.2 }); R.d = new Dog({ parent: S.scene }); return R; },
    update(S, t, R) { const d = R.d, x = lerp(-1.5, 1.05, t / S.dur), u = clamp((t - 0.05) / 0.78); S.stage.cam([x * 0.62, 0.55, 3.5], [x * 0.8, 0.7, 0], 30); d.reset(t).idle(t).express('excited'); d.p.yaw = 0.95; d.hop(u, 0.3); d.p.x = x; d.p.z = 0; d.p.pitch = lerp(-0.4, 0.3, u); d.p.pawFL = [0, 0.09, 0.16]; d.p.pawFR = [0, 0.05, 0.18]; d.p.pawHL = [0, 0.03, -0.17]; d.p.pawHR = [0, 0.06, -0.15]; d.p.ears = 1; d.p.tail = 2; d.apply(); word(S, t, 'joy', 270); },
    sfx: [[0.05, 'swish'], [0.12, 'bark', { gain: -3 }], [0.82, 'pat']],
    doc: { visual: 'Portrait four: Biscuit in the middle of his zoomies, all four paws off the grass. Small word: “joy”.', acting: 'Ears up, tongue out, completely airborne.', camera: 'Low tracking shot.', env: 'Sunny lawn.', audio: 'A rush of air and one happy bark.', transition: 'Straight cut.' } },
  { id: '7.7d', start: T7d,
    build(S) { const R = lawn(S); R.d = new Dog({ parent: S.scene }); return R; },
    update(S, t, R) { const p = push(t, S), d = R.d; S.stage.cam([0.02, 0.74, 1.3 - 0.06 * p], [-0.14, 0.68, 0.1], 23); d.reset(t).idle(t, 0.5).express('happy'); d.p.yaw = PI - 0.5; d.p.z = -0.2; d.p.tail = 1.5; d.p.tailLift = 0.8; d.p.sway = 0.05 * Math.sin(t * 12); d.apply(); },
    sfx: [[0.05, 'swish', { gain: -8 }], [0.32, 'swish', { gain: -8 }], [0.6, 'swish', { gain: -8 }]],
    doc: { visual: 'Extreme close-up: a wagging tail.', acting: 'Everything there is to say, said with one tail.', camera: 'Extreme close-up from behind.', env: 'Lawn, soft background.', audio: 'Soft brushing.', transition: 'Straight cut.' } },
  { id: '7.7d2', start: T7d2,
    build(S) { const R = lawn(S); R.c = new Cat({ parent: S.scene, colors: { fur: 0x8f97a8, dark: 0x5f6678, line: 0x33384a } }); return R; },
    update(S, t, R) { const p = push(t, S), c = R.c, k = s01(t, at('7.7', 'ears') - T7d2 - 0.02, at('7.7', 'ears') - T7d2 + 0.28); c.reset(t).idle(t, 0.3); c.express('neutral', 1 - k); if (k > 0) c.express('judging', k * 0.4); c.p.earBack = k * 1.1; c.p.earOut = 0.75 * k; c.p.headPitch = 0.1; c.p.headYaw = 0; c.apply(); const h = c.headWorld(0, 0.13, 0); S.stage.cam([0.1, h.y + 0.1, h.z + 1.14 - 0.06 * p], [0, h.y + 0.03, h.z], 28); },
    sfx: [[at('7.7', 'ears') - T7d2, 'swish', { gain: -9 }]],
    doc: { visual: 'Extreme close-up: a cat’s ears go from pricked to flat.', acting: 'Only the ears move; the eyes narrow a little.', camera: 'Extreme close-up on the top of the head.', env: 'Garden, out of the way.', audio: 'Almost nothing.', transition: 'Straight cut to the farm.' } },
  { id: '7.7e', start: T7e,
    build(S) { const R = { F: farm(S, { time: 'overcast', coop: false }), c: new Cow({ parent: S.scene, scale: 1 }), L: lorry({ parent: S.scene, pos: [21.35, 0, 0.5], rot: [0, PI / 2, 0] }), m: cast('grandpa', { hat: 'straw' }) }; S.scene.add(R.m.root); S.stage.light([-0.35, 0.8, 0.6], [15.5, 0.6, 1], 6); return R; },
    update(S, t, R) { const p = push(t, S), { c, m } = R; S.stage.cam([14.75 + 0.15 * p, 1.35, 8.3 - 0.35 * p], [15.6, 1.1, 0.5], 29.5); R.F.update(t); R.L.update(t, 0, 0.3); R.L.ramp(1);
      c.reset(t).idle(t, 0.6).express('worried'); c.p.x = 14.75 - 0.05 * s01(t, 0.2, 0.9); c.p.z = 0.6; c.p.yaw = PI / 2 - 0.12; c.p.brace = 0.92; c.p.braceSide = -1; c.p.tail = 0.3; c.p.lookX = -0.2; c.apply();
      const n = c.headWorld(0.12, 0.02, -0.2); m.reset(t).idle(t, 0.6); m.p.x = 16.28; m.p.z = 0.0; m.p.yaw = -0.7; m.p.scale = 1.12; m.mood([[0, 'worried'], [1.0, 'sad']], t); m.lookAt([n.x + 0.2, n.y + 0.1, n.z], 0.9); m.p.handWorldR = [n.x + 0.1, n.y + 0.22 + 0.02 * Math.sin(t * 3), n.z - 0.1]; m.apply(); },
    sfx: [[0, 'truck', { dur: 2.4, gain: -9, pan: 0.5 }], [0.9, 'snort', { gain: -8 }]],
    doc: { visual: 'The cow at the foot of a lorry’s ramp, feet planted, leaning back, head turned away. The farmer stands beside her with a hand on her neck. He is not pulling.', acting: 'She does not move an inch; he looks at her and says nothing.', camera: 'Wide and level, held almost still.', env: 'Overcast farmyard, barn far behind.', audio: 'A quiet diesel idle, one snort.', transition: 'The picture shrinks and becomes one of many.' } },
  { id: '7.7f', start: T7f,
    build(S) { const R = { im: wall(S) }; S.stage.look({ skyTop: 0x2c2748, skyBottom: 0x2c2748 }); return R; },
    update(S, t, R) { S.stage.cam([0, 0, 5], [0, 0, 0], 30); const o = s01(t, 0.05, 0.8), i = tw(t, S.dur - 0.5, S.dur, 0, 1, ease.inOut), Z = W / TW, z = i > 0 ? Math.pow(Z, i) : Math.pow(Z, 1 - o), A = tile(i > 0 ? 8 : 7), f = (z - 1) / (Z - 1), k = Z * (1 - 1 / z) / (Z - 1);
      const cx = lerp(960, A.x, k), cy = lerp(540, A.y, k);
      S.ov.add((c) => { const g = c.createRadialGradient(960, 540, 100, 960, 540, 1100); g.addColorStop(0, '#4a4270'); g.addColorStop(1, '#221d3c'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.translate(960, 540); c.scale(z, z); c.translate(-cx, -cy); c.imageSmoothingQuality = 'high';
        R.im.forEach((im, n) => { const q = tile(n); c.save(); c.shadowColor = 'rgba(8,4,24,0.5)'; c.shadowBlur = 22; c.shadowOffsetY = 8; c.fillStyle = '#fff6e6'; c.beginPath(); c.roundRect(q.x - TW / 2 - 7 * (1 - f), q.y - TH / 2 - 7 * (1 - f), TW + 14 * (1 - f), TH + 14 * (1 - f), 16 * (1 - f) + 0.01); c.fill(); c.restore(); c.save(); c.beginPath(); c.roundRect(q.x - TW / 2, q.y - TH / 2, TW, TH, 12 * (1 - f) + 0.01); c.clip(); c.drawImage(im, q.x - TW / 2, q.y - TH / 2, TW, TH); c.restore(); }); c.restore(); });
      const Sz = zoomed(S, z, cx, cy); TICKS.forEach((tk, n) => { const q = tile(n), x = q.x + 178, y = q.y + 72, a = n === 8 ? 1 - i * 3 : 1; if (a > 0) marker(Sz, [[x - 46, y - 4], [x - 14, y + 34], [x + 58, y - 56]], ease.out(clamp((t - tk) / 0.2)), '#7df08a', 19); }); },
    sfx: [[0, 'whoosh', { gain: -9 }], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => [F7.was - 0.05 + n * 0.235, 'scribble', { gain: -5, pitch: n % 3 }]), [S_IN(), 'whoosh', { gain: -10 }]],
    doc: { visual: 'All those pictures tile into a wall of small frames; a hand-drawn tick lands on each one: readable, readable, readable.', acting: 'Nine animals, nine perfectly clear messages.', camera: 'Pulls back from the cow and the truck to the whole wall, then into the last frame.', env: 'Dark violet wall of framed pictures.', audio: 'A marker, nine short strokes.', transition: 'Push into the ninth frame, which comes alive.' } },
  { id: '7.7g', start: T7g,
    build(S) { const R = { F: farm(S, { time: 'overcast' }), c: new Cow({ parent: S.scene }), m: mango(S) }; R.ph = phoneIn(R.m); R.gl = glow(0x63f5e1, 0.9, 0.35, { parent: S.scene }); S.stage.light([-0.3, 0.85, 0.5], [0, 0.5, 1], 4.5); return R; },
    update(S, t, R) { const p = push(t, S), { c, m } = R; S.stage.cam([0.75, 1.75, 7.2 - 0.25 * p], [0.0, 1.08, 0.6], 32); R.F.update(t);
      const u = t / S.dur; m.reset(t).idle(t, 0.5); m.p.x = 1.05; m.p.z = lerp(-3.2, 2.9, u); m.p.yaw = 0.06; m.walk(t * 1.55, 1); m.gesture('phone'); m.express('neutral'); m.p.headPitch += 0.24; m.p.lookY = -0.75; m.p.lookX = -0.25; m.p.headYaw = -0.1; m.apply(); live(R.ph, t); const q = m.handWorld('R'); R.gl.position.set(q.x, q.y + 0.15, q.z + 0.05);
      c.reset(t).idle(t, 0.5).mood([[0, 'curious'], [1.7, 'sad']], t); c.p.x = -1.5; c.p.z = 0.9; c.p.yaw = PI / 2 - 0.35; const mo = bump(t, 0.3, 1.1); c.p.mouth = 0.85 * mo; c.p.chew = 0; const a = Math.atan2(m.p.x - c.p.x - 0.9, m.p.z - 0.9) - c.p.yaw; c.p.headYaw = clamp(a, -1.0, 0.55); c.p.headPitch = -0.2 * mo; c.p.earL = c.p.earR = lerp(0.8, -0.8, s01(t, 1.5, 2.1)); c.p.lookX = clamp(a, -0.6, 0.6); c.apply();
      S.ov.label({ text: 'when it was convenient.', x: 960, y: 975, size: 62, t, t0: G7.conv - 0.05 }); },
    sfx: [[0.3, 'moo', { pan: -0.2 }], [0.05, 'footstep', { n: 5, gain: -7, pan: 0.2 }], [G7.conv - 0.1, 'music_stop', { dur: 2.0 }]],
    doc: { visual: 'The last frame comes alive: the cow at the fence, lowing. Mango walks straight past her with his eyes on his phone. Small line underneath: “when it was convenient.”', acting: 'She calls, follows him with her head, and her ears sink. He never looks up.', camera: 'Level medium-wide, held.', env: 'Overcast paddock.', audio: 'One gentle moo, footsteps; then the music goes out.', transition: 'Silence, then a plain cut.' } },
];

// the wall of 7.7f: every picture is a real frame of the shot it comes from, rendered once per worker
const TW = 560, TH = 315, tile = (n) => ({ x: 960 + (n % 3 - 1) * (TW + 26), y: 540 + (Math.floor(n / 3) - 1) * (TH + 24) });
function S_IN() { return T7g - T7f - 0.5; }
const TICKS = Array.from({ length: 9 }, (_, n) => F7.was - 0.05 + n * 0.235);
let WALL = null; const MUTE = new Proxy({}, { get: () => () => {} });
function wall(S) { if (WALL) return WALL; const L = [['7.7b', 3.4], ['7.7c', 0.6], ['7.7c2', 0.5], ['7.7c3', 0.5], ['7.7c4', 0.5], ['7.7d', 0.45], ['7.7d2', 0.9], ['7.7e', 9], ['7.7g', 0]], out = L.map(([id, t0]) => {
    const i = shots.findIndex((x) => x.id === id), sh = shots[i], dur = shots[i + 1].start - sh.start, t = Math.min(t0, dur - 0.02), Q = { ...S, scene: S.stage.newScene(), dur, T: sh.start + t, shot: sh, ov: MUTE }, R = sh.build(Q) || {}; sh.update(Q, t, R); sh.update(Q, t, R); S.stage.render();
    const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; if (id !== '7.7g' && id !== '7.7e') { cv.width = 960; cv.height = 540; } const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(S.stage.canvas, 0, 0, cv.width, cv.height); return cv; });
  S.scene = S.stage.newScene(); return (WALL = out); }

// ───────── 7.8 — would we listen? ─────────
const T8b = at('7.8', "It's") - 0.12, T8c = at('7.8', 'And that') - 0.14, T9a = bs('7.9') - 0.12;
const A8 = { real: at('7.8', 'real') - T8a, never: at('7.8', 'never') - T8a }, B8 = { would: at('7.8', 'would') - T8b, end: at('7.8', 'listen', 1, 'e') - T8b };
const C8 = { we: at('7.8', 'we', 2) - T8c, start: at('7.8', 'start') - T8c, today: at('7.8', 'today') - T8c, no: at('7.8', 'No app') - T8c };

const s78 = [
  { id: '7.8a', start: T8a,
    build(S) { const set = stages.cyc(S, 'teal'), F = `900 200px ${FONT}`; let x = 0;      // the words are painted once and only moved afterwards
      const ws = ['can', 'animals', 'talk?'].map((w) => { const cv = document.createElement('canvas'); let c = cv.getContext('2d'); c.font = F; const n = c.measureText(w).width; cv.width = n + 90; cv.height = 330; c = cv.getContext('2d'); c.font = F; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.shadowColor = 'rgba(10,30,50,0.45)'; c.shadowBlur = 18; c.shadowOffsetY = 10; c.strokeStyle = '#1d3f55'; c.lineWidth = 26; c.strokeText(w, 45, 160); c.shadowColor = 'transparent'; c.fillStyle = '#fff'; c.fillText(w, 45, 160); const o = { cv, x: x + n / 2 }; x += n + 54; return o; });
      const tot = x - 54, sc = Math.min(1, 1640 / tot); ws.forEach((o) => { o.x = 960 + (o.x - tot / 2) * sc; o.sc = sc; }); return { set, ws }; },
    update(S, t, R) { const p = push(t, S); S.stage.cam([0, 1.3, 7 - 0.5 * p], [0, 1.2, 0], 30); const Z = zoomed(S, 1 + 0.05 * t / S.dur, 960, 520);
      R.ws.forEach((o, i) => { const k = pop(t, A8.real - 0.1 + 0.12 * i, 0.3) * o.sc; if (k > 0.01) Z.ov.add((c) => { c.save(); c.translate(o.x, 520); c.scale(k, k); c.drawImage(o.cv, -o.cv.width / 2, -160); c.restore(); }); });
      const q = []; for (let i = 0; i <= 30; i++) { const u = i / 30; q.push([130 + 1660 * u, 556 - 46 * u + 9 * Math.sin(u * 17) + 6 * Math.sin(u * 41)]); } marker(Z, q, ease.inOut(clamp((t - A8.never) / 0.4)), UI.coral, 34); },
    sfx: [[A8.real - 0.1, 'pop'], [A8.real + 0.02, 'pop', { pitch: 2 }], [A8.real + 0.14, 'pop', { pitch: 4 }], [A8.never, 'scribble', { gain: 4 }]],
    doc: { visual: 'Big lettering on a plain studio: “can animals talk?” On “never”, a thick hand-drawn line strikes it through.', acting: '–', camera: 'Slow push-in on the words.', env: 'Clean teal studio, nothing else.', audio: 'Three soft pops, one long marker stroke.', transition: 'Cut on “It’s”.' } },
  { id: '7.8b', start: T8b,
    build(S) { return { set: stages.cyc(S, 'teal'), m: mango(S), d: new Dog({ parent: S.scene, scale: 1.1 }) }; },
    update(S, t, R) { const p = push(t, S), { m, d } = R; S.stage.cam([0, 0.95, 6.9 - 0.35 * p], [0, 1.32, 0], 30);
      m.reset(t).idle(t); m.p.x = -0.62; m.p.yaw = 0.12; m.mood([[0, 'surprise'], [B8.would + 0.35, 'thinking'], [B8.end - 0.15, 'awkward']], t); m.p.headPitch -= 0.26 * s01(t, 0, 0.35); m.p.lookY = 0.9 * s01(t, 0, 0.2); m.p.lookX = kf(t, [[0, -0.5], [B8.would, -0.6], [B8.end, 0.7]]); m.pose([[0, 'rest'], [B8.would + 0.35, 'behind']], t); m.apply();
      d.reset(t).idle(t); d.p.x = 0.62; d.p.sit = 1; d.p.yaw = -0.12; d.express(t < B8.end - 0.2 ? 'neutral' : 'happy', 0.7); d.p.headPitch = -0.32; d.p.lookY = 0.8; d.p.lookX = kf(t, [[0, -0.6], [B8.end, 0.6]]); d.p.headTilt = 0.25 * s01(t, B8.end - 0.2, B8.end + 0.1); d.apply();
      ui.handwrite(S, t, { text: 'would we listen?', x: 960, y: 265, size: 190, t0: B8.would - 0.1, dur: B8.end - B8.would, rot: -0.025 }); },
    sfx: [[B8.would - 0.1, 'scribble', { gain: 2 }], [B8.would + 0.35, 'scribble', { gain: 2, pitch: 1 }], [B8.would + 0.75, 'scribble', { gain: 2 }]],
    doc: { visual: 'New lettering writes itself across the same studio: “would we listen?” Mango and Biscuit stand underneath, both looking up.', acting: 'Their eyes follow the pen; Mango’s hands go behind his back – a fair question; Biscuit tilts his head.', camera: 'Low medium-wide, slow push-in.', env: 'Clean teal studio.', audio: 'A marker writing.', transition: 'Cut closer to the two of them.' } },
  { id: '7.8c', start: T8c,
    build(S) { const R = { set: stages.cyc(S, 'teal'), m: mango(S), d: new Dog({ parent: S.scene, scale: 1.1 }), ph: props.phone({ parent: S.scene, scale: 1.3 }) }; S.stage.light([-0.4, 0.8, 0.6], [0, 0.5, 0], 3); return R; },
    update(S, t, R) { const p = tw(t, C8.we, C8.start + 0.5, 0, 1, ease.inOut), { m, d } = R, kn = s01(t, C8.we, C8.start + 0.1), sc = s01(t, C8.start, C8.start + 0.35), pk = s01(t, 0.25, 0.75); S.stage.cam([0.1 + 0.1 * p, 1.05 - 0.1 * p, lerp(5.6, 4.35, p) - 0.03 * t], [0.12, lerp(0.85, 0.72, p), 0], 30);
      m.reset(t).idle(t, 0.7); m.p.x = -0.42; m.p.yaw = lerp(0.35, 0.8, kn); if (kn > 0) { m.sit(lerp(0.44, 0.17, kn)); m.p.lean += 0.12 * kn; }
      m.mood([[0, 'determined'], [C8.we, 'happy'], [C8.today, 'love'], [C8.today + 0.9, 'pleased']], t); m.p.lookX = 0.2; m.p.lookY = -0.45; m.p.headPitch += 0.08;
      d.reset(t).idle(t, 0.6); d.p.x = 0.52; d.p.z = 0.02; d.p.sit = 1; d.p.yaw = -0.5; d.express(t < C8.start ? 'happy' : 'proud', 0.8); d.p.tail = 1.4; const rub = Math.sin(t * 11) * sc; d.p.headTilt = 0.3 * sc + 0.05 * rub; d.p.headYaw = -0.2 * sc; if (sc > 0.5) { d.p.blink = 0.9 * s01(t, C8.start + 0.5, C8.start + 0.75); d.p.pawHR = [0, 0.05 * Math.max(0, Math.sin(t * 24)), 0]; } d.apply();
      const e = d.headWorld(-0.19, 0.12, -0.02); m.p.handR = [-0.24, lerp(0.34, 0.0, pk), lerp(0.34, 0.12, pk)]; if (sc > 0.02) { m.p.handWorldL = [lerp(0.05, e.x + 0.02, sc), lerp(0.4, e.y + 0.05, sc) + 0.025 * rub, lerp(0.4, e.z + 0.12, sc) + 0.025 * Math.cos(t * 11) * sc]; } m.apply();
      const q = m.handWorld('R'); R.ph.root.visible = pk < 0.93; R.ph.root.position.set(q.x, q.y + 0.1 * (1 - pk), q.z + 0.05); R.ph.root.rotation.set(-0.3 + 0.8 * pk, 0.6, 0); R.ph.root.scale.setScalar(1.3 * (1 - 0.35 * s01(pk, 0.7, 1))); live(R.ph, 1);
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: C8.start, size: 48 });
      S.ov.label({ text: 'no app required', x: 455, y: 128, size: 90, t, t0: C8.no - 0.05 }); },
    sfx: [[0.65, 'pat', { gain: -3 }], [C8.we + 0.1, 'rustle', { gain: -6 }], [C8.start, 'pop', { gain: -4 }], [C8.start + 0.35, 'rustle', { gain: -8 }], [C8.today, 'tail_thump', { n: 5 }], [C8.no - 0.05, 'pop'], [C8.today + 0.3, 'pant', { dur: 1.6, gain: -8 }]],
    doc: { visual: 'Mango puts the phone away, gets down on the floor and scratches Biscuit behind the ears. Pill: “real today”. Label: “no app required”.', acting: 'Decided → soft → delighted. Biscuit leans into the hand, eyes closing, a hind leg twitching.', camera: 'Medium two-shot that comes down and in with him.', env: 'Clean teal studio.', audio: 'Fur, a thumping tail, happy panting.', transition: 'Cut to a close-up of Biscuit.' } },
];

// ───────── 7.9 — nobody knows ─────────
const T9b = at('7.9', 'Not the') - 0.12, T9c = at('7.9', 'Not the', 2) - 0.12, T9d = at('7.9', 'And definitely') - 0.14, T10a = bs('7.10') - 0.12;
const A9 = { going: at('7.9', 'really') - T9a, head: at('7.9', 'head') - T9a }, B9 = { sci: at('7.9', 'scientists') - T9b }, C9 = { phil: at('7.9', 'philosophers') - T9c }, D9 = { voice: at('7.9', 'voice') - T9d, min: at('7.9', 'minutes') - T9d };

const s79 = [
  { id: '7.9a', start: T9a,
    build(S) { const R = { set: stages.cyc(S, 'sun'), d: new Dog({ parent: S.scene }) }; S.stage.light([-0.4, 0.8, 0.7], [0, 0.6, 0], 2.2); return R; },
    update(S, t, R) { const p = push(t, S), d = R.d; S.stage.cam([0.25 - 0.2 * p, 0.95, 3.15 - 0.3 * p], [0.02, 1.0, 0], 28); d.reset(t).idle(t); d.p.sit = 1; d.p.yaw = 0.12; d.mood([[0, 'neutral'], [A9.going + 0.3, 'confused'], [A9.head + 0.1, 'happy']], t); d.p.lookX = kf(t, [[0, 0], [A9.going, 0], [A9.going + 0.15, 0.6], [A9.head - 0.2, 0.5], [A9.head, 0]]); d.p.lookY = kf(t, [[0, 0], [A9.going, 0], [A9.going + 0.15, 0.8], [A9.head - 0.2, 0.8], [A9.head, 0]]); d.apply();
      const h = S.stage.project(d.headWorld(0.1, 0.24, 0)), k = clamp((t - 0.35) / 0.9), kq = pop(t, A9.going, 0.3);
      S.ov.add((c) => { c.save(); c.strokeStyle = '#fff'; c.fillStyle = 'rgba(255,255,255,0.22)'; c.lineCap = 'round'; c.lineWidth = 11; c.setLineDash([1, 25]); c.shadowColor = 'rgba(90,40,0,0.55)'; c.shadowBlur = 10;
        const bx = 1080, by = 270, pt = []; for (let i = 0; i <= 160; i++) { const a = -PI * 0.7 + i / 160 * 2 * PI, r = 1 + 0.09 * Math.abs(Math.sin(a * 4)); pt.push([bx + 235 * r * Math.cos(a), by + 158 * r * Math.sin(a) + 3 * Math.sin(t * 2)]); }
        const n = Math.floor(160 * k); if (n > 1) { c.beginPath(); pt.slice(0, n + 1).forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); if (k >= 1) c.fill(); c.stroke(); }
        [[0.16, 13], [0.6, 24]].forEach(([u, r], i) => { const ka = pop(t, 0.1 + i * 0.13, 0.25); if (ka <= 0.01) return; c.setLineDash([1, 15]); c.lineWidth = 8; c.beginPath(); c.arc(lerp(h[0] + 10, bx - 70, u), lerp(h[1], by + 175, u), r * ka, 0, 7); c.stroke(); });
        if (kq > 0.01) { c.setLineDash([]); c.translate(bx, by + 6); c.rotate(0.07 * Math.sin(t * 2.2)); c.scale(kq, kq); txt(c, '?', 0, 0, 230, '#fff'); } c.restore(); }); },
    sfx: [[0.1, 'pop', { gain: -8 }], [0.24, 'pop', { gain: -8, pitch: 2 }], [0.35, 'scribble'], [A9.going, 'pop'], [A9.head, 'sniff', { gain: -7 }]],
    doc: { visual: 'Biscuit in close-up. A dotted, hand-drawn thought bubble grows out of his head; inside it there is only “?”.', acting: 'He looks up at it, tilts his head, and goes back to being cheerful about everything.', camera: 'Close-up, slow push-in.', env: 'Sunny yellow studio.', audio: 'Two pops, a scribble, a pop.', transition: 'Hard cut on “Not”.' } },
  { id: '7.9b', start: T9b,
    build(S) { const R = { set: stages.lab(S), a: cast('sciA'), b: cast('sciB') }; S.scene.add(R.a.root, R.b.root); return R; },
    update(S, t, R) { const p = push(t, S); S.stage.cam([0, 1.2, 5.0 - 0.3 * p], [0, 1.02, 1], 30); const up = B9.sci - 0.08;
      [R.a, R.b].forEach((h, i) => { const s = i ? 1 : -1; h.reset(t); h.idle(t, 0.3); h.p.x = s * 0.72; h.p.z = 1.2; h.p.yaw = -s * 0.22; h.mood([[0, 'thinking'], [up, 'awkward']], t); h.pose([[0, 'rest'], [up, 'shrug']], t, 0.16); h.p.bounce += 0.07 * bump(t, up, 0.35); h.p.headRoll = 0.14 * s01(t, up, up + 0.2); h.p.blink = bump(t, up + 0.45, 0.16); h.p.lookX = t < up ? -s * 0.8 : 0; h.apply(); }); },
    sfx: [[B9.sci - 0.08, 'swish'], [B9.sci + 0.05, 'boing', { gain: -9 }]],
    doc: { visual: 'Scientists A and B look at each other and shrug in perfect sync.', acting: 'One glance, one shrug, one blink – identical.', camera: 'Symmetrical medium two-shot.', env: 'The lab.', audio: 'Cloth swish, tiny boing.', transition: 'Hard cut on “Not”.' } },
  { id: '7.9c', start: T9c,
    build(S) { const rm = rooms.room(S, { w: 11, d: 9, h: 5, wallZ: -1.8, wall: 0x2f4f4a, wall2: 0x294641, floor: 'wood', look: { lightCol: 0xffe9c8, shadeCol: 0x7a6aa8 }, light: { dir: [0.5, 0.8, 0.5], focus: [0.4, 1.2, 0], size: 2.4 } });
      for (const x of [-2.15, 0, 2.15]) rooms.shelf({ parent: S.scene, pos: [x, 0, -1.6], w: 2.05, levels: 5 }); const b = bust(S), tx = canvasTex(256, 256, (c) => { c.fillStyle = '#ffe14a'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(180,130,0,0.25)'; c.fillRect(0, 0, 256, 34); txt(c, '?', 128, 146, 200, '#2a2440'); });
      const n = group({ parent: b, pos: [0, 1.075, 0.225], rot: [-0.3, 0, 0.09], scale: 1 }); mesh(geo.plane(0.2, 0.2), toon(0xffffff, { map: tx.tex, flat: 0.5, rim: 0, side: 2 }), { parent: n, pos: [0, -0.1, 0.012], cast: false }); return { n }; },
    update(S, t, R) { const p = push(t, S), t0 = C9.phil - 0.1, k = clamp((t - t0) / 0.16); S.stage.cam([0.1 + 0.05 * p, 1.75, 2.75 - 0.2 * p], [0.45, 1.6, 0], 28); R.n.visible = t > t0; R.n.scale.setScalar(lerp(2.6, 1, ease.in(k))); R.n.rotation.x = -0.3 + 0.35 * wobble(t, t0 + 0.16, 5, 6); },
    sfx: [[C9.phil + 0.06, 'pat', { gain: 3 }], [C9.phil + 0.08, 'paper', { gain: -4 }]],
    doc: { visual: 'The marble bust of the famous philosopher; a yellow sticky note slaps onto its forehead: “?”.', acting: 'Marble dignity, one fluttering note.', camera: 'Close-up, slightly from the side.', env: 'The book-lined study.', audio: 'A soft slap and paper.', transition: 'Hard cut to a recording booth.' } },
  { id: '7.9d', start: T9d,
    build(S) { S.stage.look({ skyTop: 0x2a2148, skyBottom: 0x2a2148, lightCol: 0xffe6c4, shadeCol: 0x8a76c0, rimCol: 0xffb070, rim: 0.45, groundCol: 0xb8a0c8, fogNear: 60, fogFar: 120 }); S.stage.light([-0.45, 0.7, 0.85], [0, 0.9, 0], 3.4);
      const foam = canvasTex(256, 256, (c) => { c.fillStyle = '#4a3f7a'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64, y = j * 64; [['#5b4e92', [x + 4, y + 60, x + 32, y + 4, x + 60, y + 60]], ['#3c3266', [x + 32, y + 4, x + 60, y + 60, x + 60, y + 4]]].forEach(([k, q]) => { c.fillStyle = k; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.lineTo(q[4], q[5]); c.fill(); }); } }, { repeat: true });
      const wx = 0.95, wy = 1.62, ww = 1.45, wh = 1.0, Zw = -1.0, bx = (x0, x1, y0, y1) => mesh(geo.box(x1 - x0, y1 - y0, 0.2), toon(0xffffff, { map: foam.tex, uvScale: [(x1 - x0) / 1.1, (y1 - y0) / 1.1], rim: 0 }), { parent: S.scene, pos: [(x0 + x1) / 2, (y0 + y1) / 2, Zw], cast: false });
      bx(-5, wx - ww / 2, 0, 4); bx(wx + ww / 2, 5, 0, 4); bx(wx - ww / 2, wx + ww / 2, 0, wy - wh / 2); bx(wx - ww / 2, wx + ww / 2, wy + wh / 2, 4);
      const fr = toon(0xf6eefc); for (const s of [-1, 1]) { mesh(geo.rbox(0.09, wh + 0.16, 0.12, 0.03), fr, { parent: S.scene, pos: [wx + s * ww / 2, wy, Zw + 0.1] }); mesh(geo.rbox(ww + 0.16, 0.09, 0.14, 0.03), fr, { parent: S.scene, pos: [wx, wy + s * wh / 2, Zw + 0.1] }); }
      const bk = canvasTex(256, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#ffd98a'); g.addColorStop(1, '#ff9f6a'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); }); mesh(geo.plane(4, 2.6), toon(0xffffff, { map: bk.tex, flat: 0.9, rim: 0 }), { parent: S.scene, pos: [wx, wy, -2.6], cast: false });
      mesh(geo.plane(20, 12), toon(0x6a4a6a, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false }); rooms.desk({ parent: S.scene, pos: [0, 0, 0.35], w: 3.1, d: 0.8 });
      const R = { ch: rooms.officeChair({ parent: S.scene, pos: [-1.35, 0.26, -0.4], color: 0xe8604c }), d: new Dog({ parent: S.scene }) }, St = toon(0x3a3a52, { spec: 0.5 });
      const arm = group({ parent: S.scene, pos: [-0.78, 0.66, 0.35] }); mesh(geo.cyl(0.13, 0.15, 0.03, 24), St, { parent: arm, pos: [0, 0.015, 0] }); mesh(geo.cyl(0.018, 0.018, 0.5, 10), St, { parent: arm, pos: [0, 0.27, 0] }); props.microphone({ parent: arm, pos: [0, 0.6, 0], scale: 1.7 }); const pf = group({ parent: arm, pos: [0.27, 0.86, 0.14], rot: [0, 0.35, 0] }); mesh(geo.torus(0.155, 0.014, 8, 32), St, { parent: pf }); mesh(geo.circle(0.15, 28), toon(0x1c1a30, { transparent: true, opacity: 0.45, rim: 0, side: 2 }), { parent: pf, cast: false }); mesh(geo.cyl(0.01, 0.01, 0.76, 8), St, { parent: arm, pos: [0.27, 0.36, 0.14] });
      const pg = canvasTex(512, 640, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 512, 640); txt(c, 'dog voice', 256, 92, 76, '#2a2440'); txt(c, '(gruff)', 256, 176, 74, '#e8453c'); c.strokeStyle = '#8f88b0'; c.lineWidth = 13; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(60, 275 + i * 58); c.lineTo(150 + 300 * hash(i + 4), 275 + i * 58); c.stroke(); } c.strokeStyle = '#ffb02e'; c.lineWidth = 9; c.beginPath(); c.ellipse(256, 134, 232, 112, -0.04, 0, 7); c.stroke(); });
      const ps = group({ parent: S.scene, pos: [-0.02, 0.68, 0.42], rot: [-0.24, 0.08, 0] }); mesh(geo.rbox(0.62, 0.75, 0.02, 0.01), toon(0x8f5a34), { parent: ps, pos: [0, 0.38, -0.02] }); mesh(geo.plane(0.56, 0.7), toon(0xffffff, { map: pg.tex, flat: 0.5, rim: 0 }), { parent: ps, pos: [0, 0.38, 0.0], cast: false });
      const mg = canvasTex(1024, 256, (c) => { c.fillStyle = '#18b7a6'; c.fillRect(0, 0, 1024, 256); txt(c, 'narrator', 512, 134, 78, '#fff'); }), mu = group({ parent: S.scene, pos: [0.86, 0.66, 0.55] }); mesh(geo.cyl(0.17, 0.155, 0.32, 36), toon(0xffffff, { map: mg.tex, spec: 0.2 }), { parent: mu, pos: [0, 0.16, 0], rot: [0, PI - 0.12, 0] }); mesh(geo.torus(0.085, 0.024, 10, 24), toon(0x18b7a6), { parent: mu, pos: [0.2, 0.16, 0] });
      R.red = mesh(geo.sphere(0.07, 16, 12), toon(0xff3b3b, { flat: 0.8 }), { parent: S.scene, pos: [-0.35, 2.08, Zw + 0.14], cast: false }); R.rg = glow(0xff4a4a, 0.7, 0.5, { parent: S.scene, pos: [-0.35, 2.08, Zw + 0.2] }); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.inOut), d = R.d; S.stage.cam([-0.15 + 0.45 * p, 1.42, lerp(5.1, 4.1, p)], [0.02 + 0.2 * p, lerp(1.22, 1.32, p), 0], 30); R.ch.setSwivel(0.5 + 0.35 * Math.exp(-t * 0.6) * Math.sin(t * 2.2)); R.rg.material.opacity = 0.35 + 0.2 * Math.sin(t * 4);
      const rise = tw(t, 1.0, 1.6, 0, 1, ease.outBack), ta = D9.min - 0.2; d.reset(t).idle(t, 0.6); d.p.x = 1.0; d.p.z = -1.62; d.p.scale = 1.35; d.p.y = lerp(-0.35, 0.62, rise); d.p.sit = 1; d.p.yaw = -0.12; d.express('neutral'); d.p.lidU = 0.48; d.p.lookX = kf(t, [[0, -0.7], [D9.voice, -0.7], [D9.voice + 0.15, 0], [D9.min + 0.9, 0]]); d.p.headYaw = kf(t, [[1.6, -0.35], [D9.voice, -0.35], [D9.voice + 0.2, 0]]); d.p.mouth = t > ta && t < ta + 0.9 ? 0.5 * Math.abs(Math.sin((t - ta) * 12)) : 0; d.p.tongue = 0; d.p.tail = 0; d.p.ears = -0.1; d.p.blink = bump(t, D9.min + 0.75, 0.3); d.apply();
      if (t > 0.98) tr.say(S, t, { text: "i don't sound like that.", from: 'dog', at: d.headWorld(-0.05, 0.27, 0), t0: D9.min - 0.62, size: 50, side: 'up', maxWidth: 700, dy: -10 }); },
    sfx: [[0, 'click'], [0.05, 'hum', { dur: 6, gain: -12 }], [0.25, 'creak', { gain: -8, pan: -0.4 }], [1.0, 'sniff', { gain: -6, pan: 0.3 }], [D9.min - 0.22, 'tr_ding']],
    doc: { visual: 'A recording booth with nobody in the chair: microphone, pop shield, a script page headed “dog voice (gruff)”, a mug that says “narrator”. Biscuit rises in the booth window and looks in: “i don’t sound like that.”', acting: 'The empty chair still turns a little. Biscuit studies the script, then us; half-lidded, thoroughly unimpressed.', camera: 'Slow push-in past the microphone towards the window.', env: 'Small foam-walled booth, red recording light, warm control room behind glass.', audio: 'Dead room tone, chair creak, a sniff, the translation chime.', transition: 'Hold the look, then a clean cut.' } },
];

// ───────── 7.10 — the promise ─────────
const T10b = at('7.10', 'At the') - 0.12, T10c = at('7.10', 'the one') - 0.12;
const A10 = { owe: at('7.10', 'owe') - T10a, some: at('7.10', 'something') - T10a }, B10 = { prom: at('7.10', 'promised') - T10b, sur: at('7.10', 'surprise') - T10b }, C10 = { never: at('7.10', 'never') - T10c, out: at('7.10', 'out', 1, 'e') - T10c };
B10.on = B10.prom - 0.25; A10.note = A10.owe - 0.75;
const ROW = { items: ['dog', 'cat', 'bird', 'whale', 'cow', 'bee', '?'], ok: [0, 1, 2, 3, 4, 5], y: 540 }, QX = 1527;

const s710 = [
  { id: '7.10a', start: T10a,
    build(S) { return { set: stages.cyc(S, 'lilac'), m: mango(S) }; },
    update(S, t, R) { const p = push(t, S), m = R.m; S.stage.cam([0.3 - 0.1 * p, 1.1, 5.0 - 0.3 * p], [0.75, 0.98, 0], 30); m.reset(t).idle(t); m.p.x = -0.45; m.p.yaw = 0.3; m.mood([[0, 'surprise'], [A10.note + 0.2, 'sheepish'], [A10.some + 0.3, 'hopeful']], t); m.pose([[0, 'stop'], [A10.note + 0.2, 'scratch'], [A10.some + 0.3, 'behind']], t); m.p.lookX = 0.8 * s01(t, A10.note + 0.1, A10.note + 0.25) * (1 - s01(t, A10.some + 0.25, A10.some + 0.4)); m.apply();
      const t0 = A10.note, k = clamp((t - t0) / 0.22); if (k > 0) S.ov.add((c) => { c.save(); c.translate(1330, lerp(-420, 170, ease.out(k))); c.rotate(-0.05 + 0.16 * wobble(t, t0 + 0.2, 2.2, 2.2)); c.shadowColor = 'rgba(30,10,60,0.45)'; c.shadowBlur = 36; c.shadowOffsetY = 18; c.fillStyle = '#fff3b8'; c.beginPath(); c.roundRect(-390, -40, 780, 560, 14); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = 'rgba(120,150,220,0.45)'; c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-350, 110 + i * 88); c.lineTo(350, 110 + i * 88); c.stroke(); }
        const w = (s, x, y, size, a, b, col) => { const u = clamp((t - a) / (b - a)); if (u <= 0) return; c.save(); c.beginPath(); c.rect(-380, y - size, 760 * u, size * 2); c.clip(); txt(c, s, x, y, size, col); c.restore(); }; w('i.o.u.', 0, 145, 170, t0 + 0.25, t0 + 0.7, '#2a2440'); w('– one surprise.', 0, 345, 94, t0 + 0.88, t0 + 1.35, '#e8453c');
        c.fillStyle = '#e8453c'; c.beginPath(); c.arc(0, -8, 30, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(-9, -17, 9, 0, 7); c.fill(); c.restore(); }); },
    sfx: [[0, 'swish', { gain: -5 }], [A10.note + 0.18, 'pat', { gain: 3, pan: 0.3 }], [A10.note + 0.2, 'paper', { pan: 0.3 }], [A10.note + 0.28, 'scribble'], [A10.note + 0.9, 'scribble', { pitch: 1 }]],
    doc: { visual: 'Mango holds up a hand – one more thing. A handwritten note is pinned to the frame beside him: “i.o.u. – one surprise.”', acting: 'Remembers, scratches his head, sheepish; then hopeful, hands behind his back.', camera: 'Medium shot, he on the left, the note swinging on the right.', env: 'Lilac studio.', audio: 'Pin, paper, pencil.', transition: 'The film rewinds.' } },
  { id: '7.10b', start: T10b,
    build(S) { return { set: stages.cyc(S, 'navy') }; },
    update(S, t) { const p = push(t, S); S.stage.cam([0, 1.5, 7 - 0.3 * p], [0, 1.2, 0], 32); if (t > B10.on) { tr.lineup(S, t, { ...ROW, t0: B10.on, per: 0.05 }); tr.chip(S, t, { x: QX, y: 738, state: 'error', text: 'not supported', t0: B10.sur - 0.05, size: 32 }); }
      const v = 1 - s01(t, B10.on - 0.05, B10.on + 0.25); if (v > 0.01) { if (t < B10.on) { const u = 1 - (t / B10.on) * 0.9; tr.lineup(zoomed(S, 1, 960 + 1500 * Math.sin(t * 9) * u, 540), 9, ROW); } ui.vhs(S, t, { amount: v, label: '◀◀ rew', timecode: (q) => Math.max(0, 1160 - 1110 * clamp(q / B10.on)) }); } },
    sfx: [[0, 'rewind', { dur: 1.1 }], [B10.on, 'whoosh', { gain: -6 }], ...[0, 1, 2, 3, 4, 5].map((i) => [B10.on + 0.05 * i + 0.24, 'blip', { gain: -5, pitch: i }]), [B10.sur - 0.05, 'tr_error', { gain: -3 }]],
    doc: { visual: 'The picture rewinds to the start of the film: the row of species badges snaps back on – dog, cat, bird, whale, cow, bee, all with green checks – and one dark badge with a “?”. Coral chip: “not supported”.', acting: 'Six confident pops and one that stays dark.', camera: 'Frontal, slow push-in.', env: 'Navy studio with a mint grid.', audio: 'Tape rewind, six quick blips, an error tone.', transition: 'Continues into the next shot without a cut.' } },
  { id: '7.10c', start: T10c, end: END_T,
    build(S) { return { set: stages.cyc(S, 'navy') }; },
    update(S, t) { const p = tw(t, 0, S.dur, 0, 1, ease.inOut), z = Math.pow(2.9, p); S.stage.cam([1.3 * p, 1.5, 6.7 - 2.6 * p], [1.3 * p, 1.2, 0], 32); const Z = zoomed(S, z * (1 + 0.012 * bump(t % 0.8, 0, 0.25) * p), lerp(960, QX, ease.out(clamp(t / 2.6))), lerp(540, 622, p));
      const g = 0.25 + 0.35 * p; Z.ov.add((c) => { const r = c.createRadialGradient(QX, 540, 20, QX, 540, 260); r.addColorStop(0, `rgba(99,245,225,${g * 0.7})`); r.addColorStop(1, 'rgba(99,245,225,0)'); c.fillStyle = r; c.fillRect(QX - 300, 240, 600, 600); for (let i = 0; i < 5; i++) { const u = (t - 0.7 - i * 0.62) / 0.9; if (u <= 0 || u >= 1) continue; c.globalAlpha = 1 - u; c.strokeStyle = UI.mint; c.lineWidth = 5 * (1 - u) + 1; c.beginPath(); c.arc(QX, 540, 80 + 90 * u, 0, 7); c.stroke(); } });
      tr.lineup(Z, 20 + t, ROW); const a = C10.never - 0.95, b = C10.out - 0.1; if (t < a) tr.chip(Z, 5, { x: QX, y: 738, state: 'error', text: 'not supported', t0: 0, size: 32 }); else if (t < b) tr.chip(Z, t, { x: QX, y: 738, from: '?', state: 'listening', t0: a, size: 32 }); else tr.chip(Z, t, { x: QX, y: 738, state: 'error', text: 'not supported', t0: b, size: 32 });
      S.ov.add((c) => { const r = c.createRadialGradient(960, 500, 330, 960, 540, 1100); r.addColorStop(0, 'rgba(6,8,24,0)'); r.addColorStop(1, `rgba(6,8,24,${0.75 * p})`); c.fillStyle = r; c.fillRect(0, 0, W, H); }); },
    sfx: [[0.3, 'drumroll', { dur: END_T - T10c - 0.35, gain: -3 }], [C10.never - 0.95, 'tr_listen', { gain: -4 }], [C10.never - 0.5, 'tr_think', { dur: 1.2 }], [C10.out - 0.1, 'tr_error'], [0.7, 'heartbeat', { n: 4, gain: -6 }]],
    doc: { visual: 'A slow push towards the one dark badge. The translator listens to it once more… “not supported”. It is still a “?” when the chapter card takes over.', acting: 'Rings of light keep trying the badge; nothing answers.', camera: 'Long, slow push-in until the “?” dominates the frame.', env: 'Navy studio falling into shadow.', audio: 'A growing drum roll, a heartbeat, the error tone.', transition: 'Chapter card (added by the film assembler).' } },
];

export const shots = [...s76, ...s77, ...s78, ...s79, ...s710];
export const END = END_T;
