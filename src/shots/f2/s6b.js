// SECTION 6 (second half) · beats 6.4 – 6.7 — interviewing an octopus, the reality check, the goose at the assembly, dinner and the carrot
import { THREE, mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, glow } from '../../engine/core.js';
import { FONT, drawAIFace } from '../../engine/overlay.js';
import { at, bs } from '../../engine/timeline2.js';
import { cast, extra, CAST } from '../../engine/cast.js';
import { Dog } from '../../engine/animals.js';
import { Bird } from '../../engine/birds.js';
import { Cow, farm, railFence } from '../../engine/farm.js';
import { Deer, Squirrel } from '../../engine/wild.js';
import { Octopus, tank, seaRock } from '../../engine/sea.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as stages from '../../engine/stages.js';
import * as nature from '../../engine/nature.js';
import * as props from '../../engine/props.js';
import * as K from '../../engine/petkit.js';
import * as F from '../../engine/fx.js';

const PI = Math.PI, START = bs('6.4') - 0.3, END_T = bs('6.8') - 0.3, MINT = '#63f5e1';
const D = (visual, acting, camera, env, audio, transition) => ({ visual, acting, camera, env, audio, transition });
const mv = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
/** camera move from [pos, target, fov] to [pos, target, fov] */
const dolly = (S, a, b, k) => S.stage.cam(mv(a[0], b[0], k), mv(a[1], b[1], k), lerp(a[2], b[2] ?? a[2], k));
const put = (h, x, z, yaw = 0, y = 0) => { h.p.x = x; h.p.y = y; h.p.z = z; h.p.yaw = yaw; return h; };
const people = (S, list) => { for (const h of Object.values(list)) S.scene.add(h.root); return list; };
const arr = (v) => [v.x, v.y, v.z];
const txt = (c, s, x, y, size, color = '#1d1420', maxW = 1e9, weight = 900) => { c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${weight} ${size}px ${FONT}`; const w = c.measureText(s).width; if (w > maxW) c.font = `${weight} ${size * maxW / w}px ${FONT}`; c.fillText(s, x, y); };
/** a flat painted card (w × h metres) */
function card(parent, w, h, pos, draw, o = {}) {
  const pw = o.res ?? 512, tex = canvasTex(pw, Math.round(pw * h / w), draw, o.dynamic ? { dynamic: true } : undefined);
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: tex.tex, flat: o.flat ?? 0.7, rim: 0, transparent: !!o.transparent }), { parent, pos, rot: o.rot || [0, 0, 0], cast: false }); m.redraw = tex.redraw; return m;
}
const paper = (c, w, h, bg = '#fffbf2', line = '#1d1420') => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = line; c.lineWidth = h * 0.05; c.strokeRect(c.lineWidth, c.lineWidth, w - 2 * c.lineWidth, h - 2 * c.lineWidth); };
/** a phone in the right hand; its screen faces the holder */
const phoneIn = (h, o = {}) => { const ph = props.phone(o); h.attach(ph.root, 'handR', { pos: [0, 0.1, 0.05], rot: [0.12, PI, 0], scale: o.size || 1.35 }); return ph; };
const DOME = new THREE.SphereGeometry(1, 30, 14, 0, PI * 2, 0, PI / 2);
/** pith helmet; origin = head centre */
function safariHat() {
  const g = group({}); mesh(DOME, toon(0xe9d3a0), { parent: g, pos: [0, 0.14, -0.02], scale: [0.4, 0.34, 0.39] });
  mesh(geo.cyl(0.55, 0.58, 0.035, 36), toon(0xd9bf86), { parent: g, pos: [0, 0.15, 0.02], rot: [0.06, 0, 0] }); mesh(geo.cyl(0.408, 0.412, 0.07, 36), toon(0x8a5a34), { parent: g, pos: [0, 0.2, -0.02] }); mesh(geo.sphere(0.035), toon(0xd9bf86), { parent: g, pos: [0, 0.49, -0.02] }); return g;
}
function bikeHelmet() {
  const g = group({}); mesh(DOME, toon(0xff5a4d, { spec: 0.6 }), { parent: g, pos: [0, 0.12, -0.02], scale: [0.45, 0.38, 0.47] }); mesh(geo.torus(0.445, 0.03, 8, 40), toon(0x2a2d45), { parent: g, pos: [0, 0.13, -0.02], rot: [PI / 2, 0, 0], scale: [1, 1.04, 1] });
  for (const x of [-0.2, 0, 0.2]) mesh(geo.sphere(1, 16, 10), toon(0x2a2d45), { parent: g, pos: [x, 0.38 - Math.abs(x) * 0.28, 0.19], scale: [0.05, 0.05, 0.2], rot: [0.5, 0, 0], cast: false });
  for (const s of [-1, 1]) mesh(geo.capsule(0.014, 0.36), toon(0x2a2d45), { parent: g, pos: [s * 0.36, -0.07, 0.1], rot: [0, 0, -s * 0.28] }); return g;
}

// ───────── start times ─────────
const T = {
  a4: START, b4: at('6.4', 'We') - 0.1, c4: at('6.4', 'An') - 0.12, d4: at('6.4', 'It asks') - 0.12, e4: at('6.4', 'Seems') - 0.42,
  a5: bs('6.5') - 0.12, b5: at('6.5', 'Scientists') - 0.12, c5: at('6.5', 'And') - 0.12, d5: at('6.5', 'for the first') - 0.12, e5: at('6.5', 'Interviewing') - 0.12,
  a6: bs('6.6') - 0.12, b6: at('6.6', 'Animals') - 0.12, c6: at('6.6', 'But') - 0.12, d6: at('6.6', 'The United') - 0.12, e6: at('6.6', 'Nobody') - 0.12, f6: at('6.6', 'and nobody') - 0.12,
  a7: bs('6.7') - 0.14, b7: at('6.7', 'Not') - 0.12, b72: at('6.7', 'Because') - 0.12, b73: at('6.7', 'small') - 0.16, c7: at('6.7', 'fastest-growing') - 0.28, d7: at('6.7', 'Just') - 0.12, e7: at('6.7', 'The translator') - 0.14, f7: at('6.7', 'Everyone') - 0.12,
};

// ───────── 6.4 — science goes wild ─────────
const A4 = { wild: at('6.4', 'wild') - T.a4, lit: at('6.4', 'Literally') - T.a4 };
const B4 = { cut: at('6.4', 'and') - T.b4 - 0.08, down: 0.55, talk: at('6.4', 'interviewing') - T.b4 };
const C4 = { q: at('6.4', 'gets') - T.c4 - 0.1, arms: at('6.4', 'arms') - T.c4, brain: at('6.4', 'brain') - T.c4 };
const D4 = { say: at('6.4', 'what', 2) - T.d4 - 0.4, yours: at('6.4', 'yours') - T.d4, head: at('6.4', 'yours') - T.d4 + 0.25 };
const E4 = { say: 0.02, cut: at('6.4', 'risky', 1, 'e') - T.e4 + 0.12 };
const GX = 0.98, HX = -1.05;

/** the octopus as a talk-show diagram: a small dim brain, eight glowing arms */
function drawBrainArms(c, w, h, t, k) {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#23307c'); g.addColorStop(1, '#4b2f8a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const x0 = w / 2, y0 = h * 0.36; c.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const s = i < 4 ? -1 : 1, j = i % 4, pts = []; for (let u = 0; u <= 1.001; u += 0.1) pts.push([x0 + s * (w * 0.03 + u * w * (0.13 + 0.075 * j)), y0 + h * 0.1 + h * (0.42 - 0.13 * j) * Math.sin(u * 1.9) + 10 * Math.sin(u * 7 + t * 3 + i)]);
    const line = (col, lw, a = 1) => { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((p, n) => (n ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); c.globalAlpha = 1; };
    line('#8b7bd6', 20); if (k > 0) { line(MINT, 32, 0.28 * k); line(MINT, 13, k); const q = pts[Math.floor(((t * 0.9 + i * 0.13) % 1) * 10)]; c.fillStyle = '#fff'; c.globalAlpha = k; c.beginPath(); c.arc(q[0], q[1], 6, 0, 7); c.fill(); c.globalAlpha = 1; }
  }
  c.fillStyle = '#a594ea'; c.beginPath(); c.ellipse(x0, y0 - h * 0.05, w * 0.085, h * 0.23, 0, 0, 7); c.fill();
  c.fillStyle = '#1d1420'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x0 + s * w * 0.036, y0 + h * 0.08, 7, 0, 7); c.fill(); }
  c.fillStyle = MINT; c.globalAlpha = 0.75; c.beginPath(); c.arc(x0, y0 - h * 0.1, 9 + 2 * Math.sin(t * 5), 0, 7); c.fill(); c.globalAlpha = 1;
}
/** the talk show: host on a chair at the left, the guest's bath at the right */
function studio(S, o = {}) {
  const R = { set: stages.newsStudio(S, { kind: 'news' }) }; R.set.desk.visible = false;
  mesh(geo.cyl(2.3, 2.3, 0.05, 48), toon(0xe0567a, { rim: 0 }), { parent: S.scene, pos: [0, 0.03, -0.2], scale: [1, 1, 0.55], cast: false });
  R.bath = group({ parent: S.scene, pos: [GX, 0.1, -0.2] }); R.tank = tank({ w: 1.25, h: 0.68, d: 0.95, stand: 0.34, parent: R.bath }); seaRock({ flat: true, parent: R.bath, pos: [0, 0.36, 0], scale: [0.5, 0.42, 0.42] });
  R.wh = [[-0.5, 0.35], [0.5, 0.35], [-0.5, -0.35], [0.5, -0.35]].map(([x, z]) => { const w = group({ parent: R.bath, pos: [x, -0.02, z] }); mesh(geo.cyl(0.08, 0.08, 0.05, 16), toon(0x23263f), { parent: w, rot: [PI / 2, 0, 0] }); mesh(geo.rbox(0.11, 0.02, 0.055, 0.005), toon(0xdfe5f5), { parent: w }); return w; });
  R.oct = new Octopus({ parent: S.scene, scale: 1.35 }); R.mic = props.microphone({}); R.mic.scale.setScalar(1.15);
  if (o.host !== false) { rooms.armchair({ parent: S.scene, pos: [HX, 0.05, -0.3], rot: [0, 0.6, 0], color: 0x2f9a8a }); Object.assign(R, people(S, { host: cast('sciB') })); }
  R.screen = (fn) => R.set.screen.draw(fn); return R;
}
const showScreen = (t) => (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2a4ac0'); g.addColorStop(1, '#8a3fb0'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(255,255,255,${0.06 + 0.05 * hash(i)})`; c.beginPath(); c.arc(w * hash(i + 3), (h * (1.2 - ((t * 0.12 + hash(i + 9)) % 1.3))), 12 + 22 * hash(i + 5), 0, 7); c.fill(); } txt(c, 'the interview', w / 2, h * 0.36, h * 0.24, '#ffffff', w * 0.86); };
function octo(R, t, o = {}) { const q = R.oct; q.reset(t); q.p.x = R.bath.position.x; q.p.y = R.bath.position.y + 0.58; q.p.z = R.bath.position.z; q.p.yaw = o.yaw ?? -0.55; q.idle(t); return q; }
function host(R, t) { const h = R.host; h.reset(t).idle(t, 0.5); rooms.sitAt(h, { pos: [HX, 0.47, -0.12], yaw: 0.62 }); return h; }

const s64 = [
  { id: '6.4a', start: T.a4,
    build(S) {
      const R = { set: stages.lab(S) }; for (const [k, n, o] of [['a', 'sciA', { hairStyle: 'side' }], ['b', 'sciB', {}]]) {
        R[k + 1] = cast(n); R[k + 2] = cast(n, { ...o, outfit: 'shirt', top: 0xcdb27a, under: 0xcdb27a, legs: 0x9a8050, acc: ['scarf'], accColor: { scarf: 0xc9553a } }); S.scene.add(R[k + 1].root, R[k + 2].root); R['h' + k] = safariHat(); R[k + 2].attach(R['h' + k], 'head', { pos: [0, 0, 0] });
        R['f' + k] = group({ parent: S.scene }); R['f' + k].add(safariHat());
      }
      mesh(geo.rbox(2.3, 0.05, 0.24, 0.02), toon(0xf4f6fb), { parent: S.scene, pos: [-2.75, 1.97, -1.86] });
      R.deer = new Deer({ parent: S.scene, antlers: true }); R.hen = new Bird({ kind: 'hen', parent: S.scene }); R.sq = new Squirrel({ parent: S.scene });
      R.pa = F.puff({ parent: S.scene, pos: [-1.5, 0.7, 0.75], r: 0.7, color: 0xfff3d8 }); R.pb = F.puff({ parent: S.scene, pos: [1.55, 0.7, 0.75], r: 0.7, color: 0xfff3d8 }); return R;
    },
    update(S, t, R) {
      dolly(S, [[0.1, 1.75, 6.1], [0.05, 1.12, -0.7], 32], [[-0.05, 1.62, 5.45], [0.05, 1.08, -0.7], 32], tw(t, 0, S.dur, 0, 1, ease.out));
      const on = t >= A4.wild, hit = A4.wild;
      for (const [k, x, yaw] of [['a', -1.5, 0.45], ['b', 1.55, -0.45]]) {
        R[k + 1].root.visible = !on; R[k + 2].root.visible = on; const h = on ? R[k + 2] : R[k + 1], s = k === 'a' ? 1 : -1; h.reset(t).idle(t); put(h, x, 0.62, yaw);
        h.mood([[0, k === 'a' ? 'thinking' : 'neutral'], [0.55, 'surprise'], [hit, 'wow'], [A4.lit + (k === 'a' ? 0.1 : 0.4), k === 'a' ? 'grin' : 'happy']], t);
        h.pose([[0, k === 'a' ? 'write' : 'hips'], [0.55, 'shrug'], [hit, 'hips'], [A4.lit, k === 'a' ? 'armsWide' : 'thumbsUp']], t); if (!on && t > 0.5) h.p.lookY = 0.8; h.p.squash -= 0.12 * bump(t, hit, 0.3); if (on) h.lookAt(k === 'a' ? [lerp(-2.3, 0.6, t / S.dur), 1.2, -0.95] : [0, 1.3, -0.95], 0.7); h.apply();
        const f = R['f' + k], u = clamp((t - (hit - 0.4)) / 0.4), hw = h.headWorld(0, 0, 0); f.visible = !on && u > 0; f.position.set(hw.x, hw.y + 1.5 * (1 - u * u), hw.z); f.rotation.set(0, yaw, 0.35 * s * (1 - u));
      }
      R.pa.update(t - hit); R.pb.update(t - hit);
      const ph = t * 1.05, d = R.deer; d.reset(t).idle(t).walk(ph, 1); put(d, -2.45 + Deer.STRIDE * ph + 0.55 * t, -0.92, PI / 2); d.mood([[0, 'calm'], [A4.lit, 'pleased']], t); d.p.headYaw = -0.5 * tw(t, A4.lit - 0.1, A4.lit + 0.3); d.apply();
      const q = R.hen; q.reset(t).idle(t); put(q, 3.3, -1.78, -0.35, 1.12); q.p.crouch = 0.8; q.express('smug'); q.p.wingL = q.p.wingR = 0.5 * bump(t, hit, 0.6); q.apply();
      const s = R.sq, r = clamp((t - 0.3) / 1.6); s.reset(t).idle(t); put(s, lerp(-3.75, -1.85, r), -1.84, r < 1 ? PI / 2 : 0.4, 2.0); s.express(r < 1 ? 'neutral' : 'smug'); s.p.scale = 1.25; if (r < 1) s.run(r * 4.4, 1); s.apply();
      const hh = S.stage.project(R.b2.headWorld(0, 0.45, 0)); if (on) S.ov.label({ text: 'new dress code', x: 960, y: 178, size: 88, t, t0: A4.lit - 0.1, arrowTo: [hh[0] - 40, hh[1] - 10], arrowFrom: [260, 40], bend: -0.25 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.35, 'squirrel', { gain: -8, pan: -0.6 }], [0.6, 'footstep', { n: 4, gain: -10 }], [A4.wild - 0.4, 'slide', { gain: -9 }], [A4.wild, 'pop'], [A4.wild + 0.03, 'thud', { gain: -8 }], [A4.wild + 0.25, 'cluck', { pan: 0.7, gain: -5 }], [A4.lit - 0.1, 'scribble', { gain: -8 }]],
    doc: D('A tidy laboratory where a deer strolls between the benches, a hen broods on the microscope and a squirrel runs along the flask shelf. Two safari helmets drop from above and the scientists’ lab coats turn into khaki. Label: “new dress code”.', 'The scientists look up, are hit by the hats, and are instantly delighted; the deer walks on unbothered.', 'Wide shot, slow push-in.', 'Bright turquoise lab with flasks and a smiley screen.', 'Whoosh, hooves, a slide whistle and pop, one offended cluck.', 'Hard cut to a tabletop on “We stop”.') },
  { id: '6.4b', start: T.b4,
    build(S) {
      const R = studio(S), g = R.ins = group({ parent: S.scene, pos: [0, 0, 40] });
      mesh(geo.plane(9, 9), toon(0xf0b765, { rim: 0 }), { parent: g, rot: [-PI / 2, 0, 0], cast: false }); mesh(geo.rbox(1.25, 0.03, 0.95, 0.02), toon(0x2f9a8a, { rim: 0 }), { parent: g, pos: [0, 0.012, 0], cast: false });
      R.clip = group({ parent: g }); props.clipboard({ parent: R.clip, rot: [-PI / 2, 0, 0], scale: 1.75, draw: (c, w, h) => { c.fillStyle = '#fffbf2'; c.fillRect(0, 0, w, h); txt(c, 'observation', w / 2, h * 0.17, h * 0.12, '#2a2d45', w * 0.88); txt(c, 'notes', w / 2, h * 0.3, h * 0.12, '#2a2d45'); c.strokeStyle = '#b9bdd6'; c.lineWidth = 7; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(w * 0.12, h * (0.45 + i * 0.1)); c.lineTo(w * (0.6 + 0.28 * hash(i)), h * (0.45 + i * 0.1)); c.stroke(); } } });
      R.mic2 = group({ parent: g }); props.microphone({ parent: R.mic2, rot: [PI / 2, 0, 0], scale: 1.7 });
      const sk = toon(CAST.sciB.skin); R.hand = group({ parent: g }); mesh(geo.sphere(1, 22, 16), sk, { parent: R.hand, scale: [0.115, 0.075, 0.12] }); for (let i = 0; i < 4; i++) mesh(geo.capsule(0.031, 0.07), sk, { parent: R.hand, pos: [-0.082 + i * 0.054, -0.02, -0.12 + 0.014 * Math.abs(i - 1.5)], rot: [PI / 2 - 0.5, 0, 0] }); mesh(geo.capsule(0.034, 0.07), sk, { parent: R.hand, pos: [-0.125, -0.02, -0.01], rot: [PI / 2, 0, 0.7] });
      mesh(geo.cyl(0.09, 0.13, 0.75, 22), toon(0xdfeaf6), { parent: R.hand, pos: [0, 0.03, 0.47], rot: [PI / 2, 0, 0] }); return R;
    },
    update(S, t, R) {
      const cut = t >= B4.cut; R.ins.visible = !cut;
      if (!cut) {
        S.stage.light([-0.4, 0.8, 0.35], [0, 0, 40], 2); dolly(S, [[0, 2.0, 41.25], [0, 0, 39.98], 32], [[0, 1.86, 41.1], [0, 0, 39.98], 32], t / B4.cut);
        const a = tw(t, 0, B4.down, 0, 1, ease.out), b = tw(t, B4.down + 0.08, B4.down + 0.34), c = tw(t, B4.down + 0.36, B4.cut + 0.05, 0, 1, ease.in);
        R.clip.position.set(-0.36, 0.02 + 0.3 * (1 - a), 0.5 * (1 - a)); R.clip.rotation.y = 0.12 + 0.2 * (1 - a); const hp = mv(mv([-0.2, 0.14 + 0.3 * (1 - a), 0.32 + 0.5 * (1 - a)], [0.38, 0.12, 0.17], b), [0.3, 0.75, 0.1], c); R.hand.position.set(...hp); R.hand.rotation.set(0.5 * c, lerp(0.25, -0.12, b), 0);
        R.mic2.position.set(0.38 + (hp[0] - 0.38) * c, 0.07 + (hp[1] - 0.12) * c, 0.02 + 0.05 * c); R.mic2.rotation.x = PI + 0.9 * c; return;
      }
      const u = t - B4.cut; S.stage.light([0.3, 0.75, 0.6], [0, 0.6, 0], 4); dolly(S, [[-0.5, 1.75, 6.3], [0.02, 1.2, -0.4], 32], [[-0.1, 1.55, 5.5], [0.02, 1.16, -0.4], 32], tw(u, 0, S.dur - B4.cut, 0, 1, ease.out)); R.screen(showScreen(t));
      const q = octo(R, t); q.mood([[0, 'curious'], [B4.talk + 0.2, 'amused']], t); q.p.reachR = [-0.42, 0.5 + 0.06 * Math.sin(u * 14), 0.2, tw(u, 0.35, 0.6)]; q.apply();
      const h = host(R, t); h.attach(R.mic, 'handR', { pos: [0, 0.09, 0.03], rot: [0.2, 0, -0.2] }); h.mood([[0, 'grin'], [B4.talk, 'happy']], t); h.p.handR = [-0.1, 0.3, 0.42]; h.p.gripR = 'fist'; h.p.handL = [0.42, 0.34 + 0.05 * Math.sin(u * 9), 0.3]; h.p.gripL = 'open'; h.lookAt([GX, 1.3, 0], 0.5); h.nod(t, B4.talk + 0.1, 2); h.apply();
      ui.lowerThird(S, t, { name: 'the interview', role: 'tonight: an octopus', t0: B4.cut + 0.2, y: 880 }); tr.fact(S, t, { kind: 'made', corner: 'tr', t0: B4.cut + 0.1 });
    },
    sfx: [[B4.down - 0.08, 'pat'], [B4.down - 0.05, 'paper', { gain: -8 }], [B4.down + 0.34, 'swish', { gain: -6 }], [B4.cut, 'fanfare', { gain: -10 }], [B4.cut + 0.05, 'applause', { gain: -10 }], [B4.cut + 0.2, 'pop', { gain: -7 }], [B4.cut + 0.5, 'bubbles', { gain: -9, pan: 0.4 }]],
    doc: D('From above, a hand lays down a clipboard marked “observation notes” and picks up a microphone. Cut to a glossy talk show: a scientist in one armchair, and in the guest’s place a glass tank with an octopus. Lower third: “the interview – tonight: an octopus”. Pill: “made up (for now)”.', 'The hand is decisive; the host beams; the octopus waves an arm like a seasoned guest.', 'Top-down insert, then a wide talk-show frame drifting in.', 'Dark blue studio with light bars and a pink rug.', 'Clipboard pat, little fanfare, applause, bubbles.', 'Cut closer on “An octopus”.') },
  { id: '6.4c', start: T.c4, build: studio,
    update(S, t, R) {
      dolly(S, [[-0.15, 1.42, 4.9], [0.02, 1.36, -0.4], 32], [[0.05, 1.42, 4.6], [0.02, 1.38, -0.4], 32], tw(t, 0, S.dur)); R.screen((c, w, h) => drawBrainArms(c, w, h, t, tw(t, C4.brain - 0.1, C4.arms - 0.1)));
      const q = octo(R, t); q.mood([[0, 'curious'], [C4.brain, 'calm'], [C4.arms, 'amused']], t); q.p.headTilt = -0.12 * tw(t, C4.q, C4.q + 0.4); const w = tw(t, C4.arms - 0.05, C4.arms + 0.3); q.p.reachL = [0.38, 0.52 + 0.05 * Math.sin(t * 6), 0.16, w]; q.p.lookX = -0.5; q.p.lookY = 0.2; if (t > C4.arms) { q.p.lookX = 0.8; q.p.headYaw += 0.3 * w; } q.apply();
      const h = host(R, t); h.attach(R.mic, 'handR', { pos: [0, 0.09, 0.03], rot: [0.5, 0, -0.5] }); h.mood([[0, 'happy'], [C4.q, 'thinking'], [C4.brain, 'wow'], [C4.arms + 0.3, 'hopeful']], t); const o = tw(t, C4.arms, C4.arms + 0.35); h.p.handR = mv([-0.06, 0.32, 0.42], [0.06, 0.32, 0.56], o); h.p.gripR = 'fist'; h.lookAt([GX, 1.35, 0], 0.55); h.p.lean = 0.08 + 0.1 * o; h.talkAuto(t, t > C4.q && t < C4.arms + 0.3 ? 1 : 0); h.p.handL = [0.42, 0.3 + 0.07 * Math.sin(t * 5), 0.32]; h.apply();
      ui.bubble(S, t, { text: "what's it like, having most of your brain in your arms?", at: h.headWorld(-0.05, 0.42, 0), t0: C4.q, size: 46, maxWidth: 560 });
      tr.fact(S, t, { kind: 'real', text: 'real: most of its neurons are in its arms', corner: 'tr', size: 34, t0: C4.brain });
    },
    sfx: [[0, 'swish', { gain: -7 }], [C4.q, 'bubble_pop', { gain: -4 }], [C4.brain - 0.05, 'sparkle', { gain: -10 }], [C4.brain, 'pop', { gain: -8, pitch: 3 }], [C4.arms + 0.1, 'bubbles', { gain: -8, pan: 0.4 }]],
    doc: D('The host asks: “what’s it like, having most of your brain in your arms?” On the screen behind them a diagram of an octopus: a tiny brain, eight glowing arms. Pill: “real: most of its neurons are in its arms”.', 'The host is fascinated and leans in with the microphone; the octopus tilts its head, then admires one of its own arms.', 'Medium two-shot, slow push-in.', 'Talk-show set, glowing diagram on the big screen.', 'Bubble pop, shimmer as the arms light up, water bubbles.', 'Cut to the reverse angle on “It asks”.') },
  { id: '6.4d', start: T.d4, build: studio,
    update(S, t, R) {
      dolly(S, [[1.0, 1.35, 4.7], [-0.02, 1.3, -0.3], 31], [[0.8, 1.38, 4.3], [-0.05, 1.32, -0.3], 31], tw(t, 0, S.dur)); R.screen((c, w, h) => drawBrainArms(c, w, h, t + 5, 1));
      const h = host(R, t); h.mood([[0, 'hopeful'], [D4.say + 0.5, 'surprise'], [D4.yours, 'confused'], [D4.head + 0.5, 'worried']], t); const u = tw(t, D4.head, D4.head + 0.75, 0, 1, ease.inOut); h.lookAt([GX, 1.35, 0], 0.55 * (1 - 0.5 * u)); h.p.lookY = 0.7 * u; h.p.handL = [0.3, 0.1, 0.36]; h.p.gripR = 'open'; h.p.handR = [-0.3, 0.12, 0.36]; h.apply();
      const a = arr(h.handWorld('R')), b = arr(h.headWorld(-0.36, 0.16, 0.14)); h.p.handWorldR = mv(a, b, u); h.p.elbowR = [-1, -0.2, 0.2]; h.apply();
      const q = octo(R, t, { yaw: -0.6 }); q.mood([[0, 'calm'], [D4.say + 0.2, 'curious'], [D4.yours, 'sceptical']], t); const g = tw(t, 0.02, 0.35), p = tw(t, D4.yours - 0.15, D4.yours + 0.15, 0, 1, ease.outBack); q.p.reachL = [0.13, 0.27, 0.36]; q.p.gripL = 1; q.p.reachR = [-0.56, 0.52, 0.24, p]; q.p.mouth = t > D4.say + 0.35 && t < S.dur - 0.35 ? 0.25 + 0.25 * Math.abs(Math.sin(t * 11)) : 0; q.p.lookX = -0.7; q.apply();
      const tip = q.slots.armL.getWorldPosition(new THREE.Vector3()), from = [-0.35, 1.2, 0.3], mp = mv(from, arr(tip), g); S.scene.add(R.mic); R.mic.position.set(mp[0], mp[1] + 0.02, mp[2] + 0.04); R.mic.rotation.set(0.25, 0, lerp(-0.5, 0.15, g));
      tr.say(S, t, { text: "what's it like keeping all of yours in one place?", from: 'octopus', at: q.headWorld(0, 0.32, 0), t0: D4.say, size: 46, maxWidth: 560 });
    },
    sfx: [[0.05, 'swish'], [0.3, 'squeak', { gain: -8, pan: 0.4 }], [D4.say + 0.4, 'tr_ding'], [D4.yours - 0.05, 'boing', { gain: -11 }], [D4.head + 0.6, 'pat', { gain: -8, pan: -0.4 }]],
    doc: D('The octopus has taken the microphone in one arm and points another straight at the host’s head: “what’s it like keeping all of yours in one place?”', 'Surprise, then doubt: the host’s hand travels slowly up to her own head and checks that it is still there.', 'Medium two-shot from the guest’s side.', 'Talk-show set.', 'A wet squeak, the translation chime, a tiny boing, a pat on hair.', 'Cut to a close-up for the verdict.') },
  { id: '6.4e', start: T.e4,
    build(S) { const R = studio(S); R.host.attach(bikeHelmet(), 'head', { pos: [0, 0, 0] }); return R; },
    update(S, t, R) {
      const wide = t >= E4.cut, u = t - E4.cut; if (!wide) dolly(S, [[0.55, 1.42, 3.15], [0.92, 1.38, -0.1], 27], [[0.6, 1.4, 2.75], [0.92, 1.38, -0.1], 27], t / E4.cut); else dolly(S, [[-0.05, 1.45, 5.2], [0, 1.18, -0.4], 32], [[-0.1, 1.42, 4.95], [0, 1.18, -0.4], 32], tw(u, 0, S.dur - E4.cut));
      R.screen((c, w, h) => drawBrainArms(c, w, h, t + 9, 1));
      const q = octo(R, t, { yaw: wide ? -0.5 : -0.3 }); q.express('sceptical'); q.p.tint = clamp(0.5 - 0.5 * Math.cos(clamp((t - 0.25) / 1.1) * PI * (wide ? 1 : 1))); q.p.headTilt = 0.14 * tw(t, 0.3, 0.7); q.p.lookX = wide ? -0.6 : -0.55; q.p.reachL = [0.13, 0.25, 0.36]; q.p.gripL = 1; q.p.mouth = bump(t, 0.42, 0.25) * 0.4 + bump(t, 0.78, 0.4) * 0.45; q.apply();
      const tip = q.slots.armL.getWorldPosition(new THREE.Vector3()); R.mic.position.set(tip.x, tip.y + 0.02, tip.z + 0.04); R.mic.rotation.set(0.25, 0, 0.15); S.scene.add(R.mic);
      const h = host(R, t); h.express('deadpan'); h.p.yaw = 0.35; h.p.handL = [0.24, 0.08, 0.38]; h.p.handR = [-0.24, 0.08, 0.38]; if (wide) { h.p.blink = bump(u, 0.55, 0.18); h.p.squash -= 0.05 * bump(u, 0, 0.25); } h.apply();
      if (!wide) tr.say(S, t, { text: 'seems risky.', from: 'octopus', at: q.headWorld(0.02, 0.36, 0), t0: E4.say, size: 66, side: 'left' });
    },
    sfx: [[0, 'swish', { gain: -9 }], [E4.say + 0.4, 'tr_ding'], [0.4, 'magic', { gain: -15 }], [E4.cut, 'music_stop', { dur: 1.1 }], [E4.cut + 0.03, 'clunk', { gain: -7, pan: -0.3 }], [E4.cut + 0.5, 'cricket', { gain: -8 }]],
    doc: D('Close on the octopus, its skin drifting from one colour to another: “seems risky.” Cut wide: the host is now wearing a bicycle helmet.', 'The octopus gives a long sceptical look; the host sits bolt upright, deadpan, and blinks once.', 'Close-up, then a wide shot that holds the joke.', 'Talk-show set.', 'Translation chime, a buckle click, music out, one cricket.', 'The reality-check panel drops in.') },
];

// ───────── 6.5 — reality check ─────────
const rowT = (p) => at('6.5', p) - T.a5;
const RC = { t0: 0.12, x: 830, w: 1000, rows: [{ text: 'AI trained on huge libraries of animal sounds', kind: 'real', at: rowT('training') }, { text: 'a prize for two-way communication', kind: 'real', at: rowT('prize') + 0.1 }, { text: 'interviewing an octopus', kind: 'made', at: rowT('octopus') - 0.25 }] };
const C5 = { tag: at('6.5', 'worth') - T.c5 };
const D5 = { cut: at('6.5', 'two-way') - T.d5 - 0.1, nob: at('6.5', 'Nobody') - T.d5, un: at('6.5', 'claimed') - T.d5 - 0.25 };
const E5 = { roll: at('6.5', 'story') - T.e5 + 0.1, wave: at('6.5', 'carried') - T.e5 };
const VOL = ['whale', 'bat', 'frog', 'bird', 'pig', 'cow', 'bee', 'wolf', 'fish', 'dog'], VCOL = [0x3d6fd6, 0x7a4fc0, 0x3aa35c, 0xe8753a, 0xe0668c, 0xb0453a, 0xd99a1f, 0x5a6484, 0x1f9aa8, 0x9a6a3c];
const hexs = (n) => '#' + n.toString(16).padStart(6, '0');
/** the prize on its plinth, under a glass dome */
function prize(S, pos = [0, 0, 0]) {
  const g = group({ parent: S.scene, pos }); mesh(geo.rbox(1.06, 0.1, 0.8, 0.03), toon(0x6d3b52), { parent: g, pos: [0, 0.05, 0] }); mesh(geo.rbox(0.94, 0.72, 0.68, 0.04), toon(0x8d4a68), { parent: g, pos: [0, 0.44, 0] }); mesh(geo.rbox(1.06, 0.08, 0.8, 0.03), toon(0xffc83d, { spec: 0.5 }), { parent: g, pos: [0, 0.82, 0] });
  card(g, 0.82, 0.5, [0, 0.45, 0.346], (c, w, h) => { paper(c, w, h, '#f7e3a8', '#a8781a'); txt(c, 'for two-way communication', w / 2, h * 0.24, h * 0.135, '#3a2410', w * 0.86); txt(c, 'with another species', w / 2, h * 0.42, h * 0.135, '#3a2410', w * 0.86); txt(c, 'winner: ________', w / 2, h * 0.74, h * 0.17, '#a63048', w * 0.86); }, { res: 900 });
  props.trophy({ parent: g, pos: [0, 0.86, 0], scale: 1.25 }); const gl = toon(0xdff4ff, { transparent: true, opacity: 0.17, rim: 1.6, spec: 0.9 });
  mesh(geo.cyl(0.35, 0.35, 0.5, 36, true), gl, { parent: g, pos: [0, 1.11, 0], cast: false, order: 3 }); mesh(DOME, gl, { parent: g, pos: [0, 1.36, 0], scale: [0.35, 0.3, 0.35], cast: false, order: 3 }); mesh(geo.sphere(0.04), toon(0xffc83d), { parent: g, pos: [0, 1.69, 0] });
  glow(0xffe08a, 1.5, 0.35, { parent: g, pos: [0, 1.2, -0.45] }); return g;
}
const s65 = [
  { id: '6.5a', start: T.a5, build: (S) => studio(S, { host: false }),
    update(S, t, R) {
      dolly(S, [[2.35, 1.35, 5.7], [2.35, 1.12, -0.2], 30], [[2.3, 1.35, 5.45], [2.3, 1.12, -0.2], 30], tw(t, 0, S.dur)); R.screen(showScreen(t));
      const q = octo(R, t, { yaw: 0.35 }); q.mood([[0, 'calm'], [0.42, 'alarmed'], [1.0, 'curious']], t); q.p.lookX = 0.8 * tw(t, 0.3, 0.5); q.p.lookY = 0.7; q.p.bounce += 0.05 * bump(t, 0.42, 0.35); q.p.tint = 1 - tw(t, 0.4, 0.9); q.apply(); ui.realityCheck(S, t, RC);
    },
    sfx: [[RC.t0, 'whoosh', { gain: -4 }], [0.5, 'thud'], [0.55, 'bubbles', { gain: -9, pan: -0.5 }], [0.75, 'scribble', { gain: -8 }]],
    doc: D('The “reality check” panel drops in on its strings and swings to a stop beside the startled octopus.', 'The octopus flinches, changes colour and then studies the panel with interest.', 'Medium shot, guest on the left third, panel on the right.', 'Talk-show set.', 'Whoosh, a paper thud, bubbles.', 'Hard cut to the library; the panel stays.') },
  { id: '6.5b', start: T.b5,
    build(S) {
      const R = { set: stages.cyc(S, { color: 'teal' }), ...people(S, { a: cast('sciA') }) };
      const bc = group({ parent: S.scene, pos: [-3.05, 0, -0.75] }), wood = toon(0x8a5530); mesh(geo.rbox(2.35, 2.95, 0.1, 0.03), toon(0x5e3820), { parent: bc, pos: [0, 1.475, -0.28] }); for (const x of [-1.17, 1.17]) mesh(geo.rbox(0.1, 3.0, 0.62, 0.03), wood, { parent: bc, pos: [x, 1.5, 0] });
      [0.05, 0.78, 1.51, 2.24, 2.97].forEach((y) => mesh(geo.rbox(2.4, 0.08, 0.64, 0.02), wood, { parent: bc, pos: [0, y, 0] }));
      let n = 0; for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { if ((r === 1 && i === 4) || (r === 0 && i === 1)) { n++; continue; } const j = (n++ * 3 + r) % 10, h = 0.52 + 0.08 * hash(n), w = 0.3 + 0.05 * hash(n + 9), x = -0.92 + i * 0.37; mesh(geo.rbox(w, h, 0.42, 0.03), toon(VCOL[j]), { parent: bc, pos: [x, 0.1 + r * 0.73 + h / 2, 0.02] });
        card(bc, w * 0.86, h * 0.86, [x, 0.1 + r * 0.73 + h / 2, 0.235], (c, cw, ch) => { c.fillStyle = hexs(VCOL[j]); c.fillRect(0, 0, cw, ch); c.fillStyle = '#ffe9a8'; c.fillRect(0, ch * 0.05, cw, 7); c.fillRect(0, ch * 0.92, cw, 7); c.save(); c.translate(cw / 2, ch / 2); c.rotate(-PI / 2); txt(c, VOL[j], 0, 0, cw * 0.62, '#fffbf2', ch * 0.8); c.restore(); }, { res: 128 }); }
      mesh(geo.rbox(4.5, 0.12, 0.72, 0.05), toon(0x3b4260), { parent: S.scene, pos: [0.65, 0.5, 0.5] }); for (const x of [-1.3, 0.4, 2.2]) mesh(geo.rbox(0.14, 0.46, 0.5, 0.03), toon(0x59628a), { parent: S.scene, pos: [x, 0.23, 0.5] });
      R.rib = Array.from({ length: 15 }, () => mesh(geo.rbox(0.05, 0.02, 0.68, 0.008), toon(0x7d88b8), { parent: S.scene, cast: false }));
      R.vols = [0, 1, 2, 3, 4, 5].map((i) => { const g = group({ parent: S.scene }); mesh(geo.rbox(0.52, 0.62, 0.17, 0.03), toon(VCOL[i]), { parent: g, pos: [0, 0.31, 0] }); card(g, 0.46, 0.56, [0, 0.31, 0.088], (c, w, h) => { c.fillStyle = hexs(VCOL[i]); c.fillRect(0, 0, w, h); c.strokeStyle = '#ffe9a8'; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); tr.drawSpecies(c, VOL[i] === 'frog' ? 'paw' : VOL[i], w / 2, h * 0.38, w * 0.55, '#fffbf2'); txt(c, VOL[i], w / 2, h * 0.8, h * 0.19, '#fffbf2', w * 0.85); }, { res: 256 }); return g; });
      const pc = R.pc = group({ parent: S.scene, pos: [2.85, 0.02, 0.5] }); mesh(geo.rbox(1.0, 1.04, 0.86, 0.12), toon(0xf4f6fb), { parent: pc, pos: [0, 0.56, 0] }); mesh(geo.rbox(0.86, 0.72, 0.06, 0.06), toon(0x2a2d45), { parent: pc, pos: [0, 0.62, 0.42] }); mesh(geo.rbox(0.05, 0.62, 0.5, 0.02), toon(0x1d1f36), { parent: pc, pos: [-0.5, 0.86, 0] });
      R.face = card(pc, 0.76, 0.62, [0, 0.62, 0.456], () => {}, { dynamic: true, flat: 1, res: 384 }); props.headphones({ parent: pc, pos: [0, 0.68, 0.1], r: 0.56, color: 0xff6f61 }); return R;
    },
    update(S, t, R) {
      dolly(S, [[-0.05, 2.0, 7.1], [-0.05, 1.5, 0], 30], [[0.12, 1.95, 6.8], [0.02, 1.47, 0], 30], tw(t, 0, S.dur));
      const sp = 0.85; R.rib.forEach((m, i) => { m.position.set(-1.5 + ((i * 0.3 + t * sp) % 4.35), 0.565, 0.5); });
      let near = 0; R.vols.forEach((g, i) => { const x = -1.35 + ((i * 0.86 + t * sp + 0.55) % 5.16); g.visible = x < 2.42; g.position.set(x, 0.575, 0.5); g.rotation.z = 0.05 * Math.sin(t * 9 + i * 2); near = Math.max(near, clamp(1 - Math.abs(x - 2.35) / 0.2)); });
      R.pc.scale.set(1 + 0.05 * near, 1 - 0.05 * near, 1); R.face.redraw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2 + 8 * Math.sin(t * 5), h * 0.52 + 6 * Math.abs(Math.sin(t * 5))); c.rotate(0.09 * Math.sin(t * 5)); drawAIFace(c, 0, 0, h * 0.72); c.restore(); });
      const h = R.a; h.reset(t).idle(t); put(h, -1.72, 0.35, 0.75); h.mood([[0, 'determined'], [1.4, 'proud'], [3.0, 'grin']], t); const c = (t * sp + 0.55) % 0.86 / 0.86, p = 1 - ease.inOut(c); h.p.handR = [-0.12, 0.2 + 0.1 * p, 0.42]; h.p.handL = [0.2 + 0.1 * (1 - p), 0.2 + 0.1 * p, 0.45]; h.p.lean = 0.08 * (1 - p); h.lookAt([-0.4 + t * 0.4, 0.9, 0.6], 0.6); h.apply();
      ui.realityCheck(S, t + T.b5 - T.a5, RC);
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0.1, 'servo', { dur: 4, gain: -13 }], [0.5, 'pat', { gain: -8 }], [RC.rows[0].at + T.a5 - T.b5, 'scribble', { gain: -5 }], [RC.rows[0].at + T.a5 - T.b5 + 0.42, 'ding', { gain: -5 }], [1.5, 'pat', { gain: -8 }], [2.3, 'whale_song', { gain: -13, dur: 1 }], [3.3, 'tweet', { gain: -9 }], [3.9, 'oink', { gain: -10 }]],
    doc: D('A library of sound: a tall bookcase of thick volumes with spines like “whale”, “bat”, “frog”. A scientist sends them along a conveyor belt into a chunky computer whose mint smiley wears big headphones. Row one: “AI trained on huge libraries of animal sounds” – real today.', 'The scientist loads volume after volume, prouder each time; the smiley nods along to the sounds.', 'Wide shot, slow drift along the belt.', 'Teal studio with a giant wooden bookcase.', 'Belt hum, soft book pats, a whale, a tweet and a grunt fed into the machine, a ding for the tick.', 'Hard cut to the trophy; the panel stays.') },
  { id: '6.5c', start: T.c5,
    build(S) { const R = { set: stages.cyc(S, { color: 'lilac', spot: true }) }; R.p = prize(S); R.sp = F.sparkles({ parent: S.scene, pos: [0, 1.2, 0.1], n: 9, r: 0.5, color: 0xffe08a }); return R; },
    update(S, t, R) {
      dolly(S, [[1.35, 1.25, 4.7], [1.22, 1.0, 0], 30], [[1.18, 1.2, 4.35], [1.14, 1.0, 0], 30], tw(t, 0, S.dur, 0, 1, ease.out)); R.p.rotation.y = 0.12 * Math.sin(t * 0.7 - 0.6); R.sp.update(t);
      ui.realityCheck(S, t + T.c5 - T.a5, RC); ui.tag(S, t, { text: 'up to $10,000,000', icon: 'star', x: 430, y: 130, t0: C5.tag + 0.1, size: 54 });
    },
    sfx: [[0, 'sparkle', { gain: -6 }], [RC.rows[1].at + T.a5 - T.c5, 'scribble', { gain: -5 }], [RC.rows[1].at + T.a5 - T.c5 + 0.42, 'ding', { gain: -5 }], [C5.tag + 0.1, 'cash', { gain: -4 }]],
    doc: D('A gold trophy gleams under a glass dome on a plinth. A tag pops up: “up to $10,000,000”. Row two: “a prize for two-way communication” – real today.', 'The trophy sparkles, waiting.', 'Medium close-up, slow push-in, plinth on the left third.', 'Lilac gallery with a spotlight.', 'Shimmer, marker, cash register.', 'Cut to the plaque.') },
  { id: '6.5d', start: T.d5,
    build(S) { const R = { set: stages.cyc(S, { color: 'lilac', spot: true }), ...people(S, { a: cast('sciA'), b: cast('sciB') }) }; prize(S); props.cobweb({ parent: S.scene, pos: [-0.36, 1.62, 0.22], size: 0.34 }); R.dog = new Dog({ colors: { cream: 0xe8e4dc, caramel: 0x5a5f78, collar: 0xffc83d } }); S.scene.add(R.dog.root); return R; },
    update(S, t, R) {
      const wide = t >= D5.cut, u = t - D5.cut; if (!wide) dolly(S, [[-0.28, 0.75, 1.95], [0, 0.55, 0.3], 30], [[0.02, 0.62, 1.62], [0, 0.46, 0.3], 30], tw(t, 0, D5.cut)); else dolly(S, [[0.25, 1.25, 5.3], [0, 0.98, 0], 31], [[0.1, 1.2, 4.95], [0, 0.98, 0], 31], tw(u, 0, S.dur - D5.cut));
      for (const [k, x] of [['a', -1.42], ['b', 1.42]]) { const h = R[k], s = Math.sign(x); h.root.visible = wide; h.reset(t).idle(t); put(h, x, -0.05, -s * 0.8); h.mood([[0, 'wow'], [D5.nob + 0.1, 'sad'], [D5.un + 0.35, k === 'a' ? 'hopeful' : 'deadpan']], t); h.gesture(k === 'a' ? 'plead' : 'think'); h.lookAt([0, 1.25, 0], 0.7); if (t > D5.un + 0.3 && k === 'b') { h.p.lookX = 0.5; h.p.lookY = -0.5; } h.apply(); }
      const d = R.dog, a = 0.62, tin = D5.nob - 0.55, v = 1.65, x = t < tin ? a + v * (tin - t) : t < D5.nob + 0.55 ? a : a - v * (t - D5.nob - 0.55), go = Math.abs(x - a) > 0.001; d.root.visible = wide; d.reset(t).idle(t); put(d, x, 0.92, -PI / 2); if (go) d.walk((a - x) / Dog.STRIDE, 1); d.express(go ? 'happy' : 'confused'); if (!go) { d.p.yaw = -PI / 2 - 0.55; d.p.headPitch = 0.3 + 0.09 * Math.sin(t * 24); } d.apply();
      S.ov.label({ text: 'unclaimed', x: 960, y: 145, size: 108, t, t0: D5.nob + 0.05 }); },
    sfx: [[0, 'swish', { gain: -7 }], [0.3, 'sparkle', { gain: -14 }], [D5.cut, 'pop', { gain: -10 }], [D5.cut + 0.3, 'footstep', { n: 5, gain: -10, pan: 0.5 }], [D5.nob - 0.45, 'sniff'], [D5.nob + 0.05, 'pop', { gain: -4 }], [D5.nob + 0.6, 'footstep', { n: 4, gain: -9, pan: -0.4 }], [D5.un + 0.2, 'cricket', { gain: -10 }]],
    doc: D('The brass plaque: “for two-way communication with another species – winner: ________”. Pull back: two scientists gaze at the trophy, a cobweb hangs on the dome, and a grey dog trots in, sniffs the plinth and moves on. Label: “unclaimed”.', 'Awe sinks into longing; the dog is not interested in the prize at all.', 'Macro on the plaque, then a symmetrical wide shot.', 'Lilac gallery, single spotlight.', 'Paws, three sniffs, paws, a cricket.', 'Back to the studio on “Interviewing”.') },
  { id: '6.5e', start: T.e5,
    build(S) { const R = studio(S, { host: false }); Object.assign(R, people(S, { hand: extra(12, { hat: 'cap', hatColor: 0x23263f, outfit: 'tee', top: 0x3a3f5e, acc: ['headphones'] }) })); return R; },
    update(S, t, R) {
      dolly(S, [[2.3, 1.35, 5.5], [2.3, 1.12, -0.2], 30], [[2.2, 1.35, 5.4], [2.2, 1.12, -0.2], 30], tw(t, 0, S.dur)); R.screen(showScreen(t + 8));
      const u = clamp((t - E5.roll) / (S.dur - 0.45 - E5.roll)), x = GX - 2.35 * u * u * (1.6 - 0.6 * u); R.bath.position.x = x; R.wh.forEach((w) => { w.rotation.z = (GX - x) / 0.08; }); R.bath.rotation.z = -0.02 * bump(t, E5.roll, 0.4);
      const q = octo(R, t, { yaw: 0.25 }); q.mood([[0, 'curious'], [RC.rows[2].at + T.a5 - T.e5 + 0.4, 'sceptical'], [E5.roll, 'alarmed'], [E5.wave, 'amused']], t); q.p.lookX = t < E5.wave ? 0.7 : 0.2; q.p.lookY = t < E5.wave ? 0.4 : 0; const w = tw(t, E5.wave - 0.1, E5.wave + 0.25); q.p.armUp = 0.55 * w; q.p.reachL = [0.36, 0.6, 0.16 + 0.12 * Math.sin(t * 11), w]; q.p.reachR = [-0.36, 0.6, 0.16 + 0.12 * Math.sin(t * 11 + 2), w]; q.apply();
      const h = R.hand, sp = u > 0 && u < 1; h.reset(t).idle(t); put(h, Math.max(x + 0.92, 0), -0.35, -PI / 2); h.p.x = x + 0.98 + 1.6 * (1 - tw(t, E5.roll - 1.0, E5.roll - 0.1)); if (t < E5.roll - 0.1 && t > E5.roll - 1) h.walk(t * 1.8, 0.8); if (sp) h.walk((GX - x) * 1.6, 0.9); h.mood([[0, 'neutral'], [E5.wave, 'deadpan']], t); h.p.lean = 0.2 * tw(t, E5.roll - 0.1, E5.roll + 0.2); h.p.handL = [0.2, 0.25, 0.46]; h.p.handR = [-0.2, 0.25, 0.46]; h.apply();
      ui.realityCheck(S, t + T.e5 - T.a5, RC);
    },
    sfx: [[0, 'swish', { gain: -6 }], [RC.rows[2].at + T.a5 - T.e5, 'scribble', { gain: -5 }], [RC.rows[2].at + T.a5 - T.e5 + 0.42, 'pop', { gain: -3 }], [E5.roll, 'squeak', { gain: -6 }], [E5.roll + 0.1, 'servo', { dur: 2, gain: -14 }], [E5.roll + 0.7, 'squeak', { gain: -8, pan: -0.4 }], [E5.wave, 'bubbles', { gain: -6, pan: -0.4 }], [E5.roll + 1.5, 'squeak', { gain: -10, pan: -0.7 }]],
    doc: D('Back in the studio, row three lands: “interviewing an octopus” – made up (for now). From behind the panel a stagehand in a headset wheels the whole tank off the set; the octopus waves goodbye with several arms at once.', 'The octopus reads the verdict sceptically, is startled by the tank moving, then waves like a star; the stagehand has seen it all.', 'Locked medium shot with a slight drift.', 'Talk-show set.', 'Marker, pop, four squeaky wheels, bubbles.', 'Cut to the great hall.') },
];
//@@PART2
export const shots = [...s64, ...s65];
shots[shots.length - 1].end ??= T.a6;
export const END = END_T;
