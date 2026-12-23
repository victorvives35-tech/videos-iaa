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
  for (const x of [-0.2, 0, 0.2]) mesh(geo.sphere(1, 16, 10), toon(0x2a2d45), { parent: g, pos: [x, 0.35 - Math.abs(x) * 0.3, 0.26], scale: [0.045, 0.06, 0.18], rot: [0.75, 0, 0], cast: false });
  for (const s of [-1, 1]) mesh(geo.capsule(0.014, 0.36), toon(0x2a2d45), { parent: g, pos: [s * 0.36, -0.07, 0.1], rot: [0, 0, -s * 0.28] }); return g;
}

// ───────── start times ─────────
const T = {
  a4: START, b4: at('6.4', 'We') - 0.1, c4: at('6.4', 'An') - 0.12, d4: at('6.4', 'It asks') - 0.12, e4: at('6.4', 'Seems') - 0.42,
  a5: bs('6.5') - 0.12, b5: at('6.5', 'Scientists') - 0.12, c5: at('6.5', 'And') - 0.12, d5: at('6.5', 'for the first') - 0.12, e5: at('6.5', 'Interviewing') - 0.12,
  a6: bs('6.6') - 0.12, b6: at('6.6', 'Animals') - 0.12, c6: at('6.6', 'But') - 0.12, d6: at('6.6', 'The United') - 0.12, e6: at('6.6', 'Nobody') - 0.12, f6: at('6.6', 'and nobody') - 0.12,
  a7: bs('6.7') - 0.14, b7: at('6.7', 'Not') - 0.12, b72: at('6.7', 'Because', 2) - 0.12, b73: at('6.7', 'small') - 0.16, c7: at('6.7', 'fastest-growing') - 0.28, d7: at('6.7', 'Just') - 0.12, e7: at('6.7', 'The translator', 2) - 0.14, f7: at('6.7', 'Everyone') - 0.12,
};

// ───────── 6.4 — science goes wild ─────────
const A4 = { wild: at('6.4', 'wild') - T.a4, lit: at('6.4', 'Literally') - T.a4 };
const B4 = { cut: at('6.4', 'and') - T.b4 - 0.08, down: 0.55, talk: at('6.4', 'interviewing') - T.b4 };
const C4 = { q: at('6.4', 'gets') - T.c4 - 0.1, arms: at('6.4', 'arms') - T.c4, brain: at('6.4', 'brain') - T.c4 };
const D4 = { say: at('6.4', 'what', 2) - T.d4 - 0.4, yours: at('6.4', 'yours') - T.d4, head: at('6.4', 'yours') - T.d4 + 0.25 };
const E4 = { say: 0.02, cut: at('6.4', 'risky') - T.e4 + 0.72 };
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
  R.bath = group({ parent: S.scene, pos: [GX, 0.1, -0.2] }); R.tank = tank({ w: 1.25, h: 0.68, d: 0.95, stand: 0.34, parent: R.bath }); seaRock({ flat: true, parent: R.bath, pos: [0, 0.36, 0], scale: [0.5, 0.6, 0.42] });
  R.wh = [[-0.5, 0.35], [0.5, 0.35], [-0.5, -0.35], [0.5, -0.35]].map(([x, z]) => { const w = group({ parent: R.bath, pos: [x, -0.02, z] }); mesh(geo.cyl(0.08, 0.08, 0.05, 16), toon(0x23263f), { parent: w, rot: [PI / 2, 0, 0] }); mesh(geo.rbox(0.11, 0.02, 0.055, 0.005), toon(0xdfe5f5), { parent: w }); return w; });
  R.oct = new Octopus({ parent: S.scene, scale: 1.35 }); R.mic = props.microphone({}); R.mic.scale.setScalar(1.15);
  if (o.host !== false) { rooms.armchair({ parent: S.scene, pos: [HX, 0.05, -0.3], rot: [0, 0.6, 0], color: 0x2f9a8a }); Object.assign(R, people(S, { host: cast('sciB') })); }
  R.screen = (fn) => R.set.screen.draw(fn); return R;
}
const showScreen = (t) => (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2a4ac0'); g.addColorStop(1, '#8a3fb0'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(255,255,255,${0.06 + 0.05 * hash(i)})`; c.beginPath(); c.arc(w * hash(i + 3), (h * (1.2 - ((t * 0.12 + hash(i + 9)) % 1.3))), 12 + 22 * hash(i + 5), 0, 7); c.fill(); } };
function octo(R, t, o = {}) { const q = R.oct; q.reset(t); q.p.x = R.bath.position.x; q.p.y = R.bath.position.y + 0.68; q.p.z = R.bath.position.z; q.p.yaw = o.yaw ?? -0.55; q.idle(t); return q; }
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
      const h = host(R, t); h.attach(R.mic, 'handR', { pos: [0, 0.09, 0.03], rot: [0.2, 0, -0.2] }); h.mood([[0, 'grin'], [B4.talk, 'happy']], t); h.p.handR = [-0.16, 0.14, 0.44]; h.p.gripR = 'fist'; h.p.handL = [0.42, 0.34 + 0.05 * Math.sin(u * 9), 0.3]; h.p.gripL = 'open'; h.lookAt([GX, 1.3, 0], 0.5); h.nod(t, B4.talk + 0.1, 2); h.apply();
      ui.lowerThird(S, t, { name: 'the interview', role: 'tonight: an octopus', t0: B4.cut + 0.2, y: 880 }); tr.fact(S, t, { kind: 'made', corner: 'tr', t0: B4.cut + 0.1 });
    },
    sfx: [[B4.down - 0.08, 'pat'], [B4.down - 0.05, 'paper', { gain: -8 }], [B4.down + 0.34, 'swish', { gain: -6 }], [B4.cut, 'fanfare', { gain: -10 }], [B4.cut + 0.05, 'applause', { gain: -10 }], [B4.cut + 0.2, 'pop', { gain: -7 }], [B4.cut + 0.5, 'bubbles', { gain: -9, pan: 0.4 }]],
    doc: D('From above, a hand lays down a clipboard marked “observation notes” and picks up a microphone. Cut to a glossy talk show: a scientist in one armchair, and in the guest’s place a glass tank with an octopus. Lower third: “the interview – tonight: an octopus”. Pill: “made up (for now)”.', 'The hand is decisive; the host beams; the octopus waves an arm like a seasoned guest.', 'Top-down insert, then a wide talk-show frame drifting in.', 'Dark blue studio with light bars and a pink rug.', 'Clipboard pat, little fanfare, applause, bubbles.', 'Cut closer on “An octopus”.') },
  { id: '6.4c', start: T.c4, build: studio,
    update(S, t, R) {
      dolly(S, [[-0.15, 1.42, 4.9], [0.02, 1.36, -0.4], 32], [[0.05, 1.42, 4.6], [0.02, 1.38, -0.4], 32], tw(t, 0, S.dur)); R.screen((c, w, h) => drawBrainArms(c, w, h, t, tw(t, C4.brain - 0.1, C4.arms - 0.1)));
      const q = octo(R, t); q.mood([[0, 'curious'], [C4.brain, 'calm'], [C4.arms, 'amused']], t); q.p.headTilt = -0.12 * tw(t, C4.q, C4.q + 0.4); const w = tw(t, C4.arms - 0.05, C4.arms + 0.3); q.p.reachL = [0.38, 0.52 + 0.05 * Math.sin(t * 6), 0.16, w]; q.p.lookX = -0.5; q.p.lookY = 0.2; if (t > C4.arms) { q.p.lookX = 0.8; q.p.headYaw += 0.3 * w; } q.apply();
      const h = host(R, t); h.attach(R.mic, 'handR', { pos: [0, 0.09, 0.03], rot: [0.5, 0, -0.5] }); h.mood([[0, 'happy'], [C4.q, 'thinking'], [C4.brain, 'wow'], [C4.arms + 0.3, 'hopeful']], t); const o = tw(t, C4.arms, C4.arms + 0.35); h.p.handR = mv([-0.12, 0.2, 0.44], [0.02, 0.24, 0.58], o); h.p.gripR = 'fist'; h.lookAt([GX, 1.35, 0], 0.55); h.p.lean = 0.08 + 0.1 * o; h.talkAuto(t, t > C4.q && t < C4.arms + 0.3 ? 1 : 0); h.p.handL = [0.42, 0.3 + 0.07 * Math.sin(t * 5), 0.32]; h.apply();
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
      const q = octo(R, t, { yaw: -0.6 }); q.mood([[0, 'calm'], [D4.say + 0.2, 'curious'], [D4.yours, 'sceptical']], t); const g = tw(t, 0.02, 0.35), p = tw(t, D4.yours - 0.15, D4.yours + 0.15, 0, 1, ease.outBack); q.p.reachL = [0.2, 0.17, 0.4]; q.p.gripL = 1; q.p.reachR = [-0.6, 0.4, 0.34, p]; q.p.mouth = t > D4.say + 0.35 && t < S.dur - 0.35 ? 0.25 + 0.25 * Math.abs(Math.sin(t * 11)) : 0; q.p.lookX = -0.7; q.apply();
      const tip = q.slots.armL.getWorldPosition(new THREE.Vector3()), from = [-0.35, 1.2, 0.3], mp = mv(from, arr(tip), g); S.scene.add(R.mic); R.mic.scale.setScalar(0.9); R.mic.position.set(mp[0], mp[1], mp[2] + 0.04); R.mic.rotation.set(0.1, 0, lerp(-0.5, 0.3, g));
      tr.say(S, t, { text: "what's it like keeping all of yours in one place?", from: 'octopus', at: q.headWorld(0, 0.32, 0), t0: D4.say, size: 46, maxWidth: 560 });
    },
    sfx: [[0.05, 'swish'], [0.3, 'squeak', { gain: -8, pan: 0.4 }], [D4.say + 0.4, 'tr_ding'], [D4.yours - 0.05, 'boing', { gain: -11 }], [D4.head + 0.6, 'pat', { gain: -8, pan: -0.4 }]],
    doc: D('The octopus has taken the microphone in one arm and points another straight at the host’s head: “what’s it like keeping all of yours in one place?”', 'Surprise, then doubt: the host’s hand travels slowly up to her own head and checks that it is still there.', 'Medium two-shot from the guest’s side.', 'Talk-show set.', 'A wet squeak, the translation chime, a tiny boing, a pat on hair.', 'Cut to a close-up for the verdict.') },
  { id: '6.4e', start: T.e4,
    build(S) { const R = studio(S); R.host.attach(bikeHelmet(), 'head', { pos: [0, 0.07, -0.03], rot: [-0.2, 0, 0] }); return R; },
    update(S, t, R) {
      const wide = t >= E4.cut, u = t - E4.cut; if (!wide) dolly(S, [[0.55, 1.42, 3.15], [0.92, 1.38, -0.1], 27], [[0.6, 1.4, 2.75], [0.92, 1.38, -0.1], 27], t / E4.cut); else dolly(S, [[-0.05, 1.45, 5.2], [0, 1.18, -0.4], 32], [[-0.1, 1.42, 4.95], [0, 1.18, -0.4], 32], tw(u, 0, S.dur - E4.cut));
      R.screen((c, w, h) => drawBrainArms(c, w, h, t + 9, 1));
      const q = octo(R, t, { yaw: wide ? -0.5 : -0.3 }); q.express('sceptical'); q.p.tint = clamp(0.5 - 0.5 * Math.cos(clamp((t - 0.25) / 1.1) * PI * (wide ? 1 : 1))); q.p.headTilt = 0.14 * tw(t, 0.3, 0.7); q.p.lookX = wide ? -0.6 : -0.55; q.p.reachL = [0.2, 0.17, 0.4]; q.p.gripL = 1; q.p.mouth = bump(t, 0.42, 0.25) * 0.4 + bump(t, 0.78, 0.4) * 0.45; q.apply();
      const tip = q.slots.armL.getWorldPosition(new THREE.Vector3()); R.mic.scale.setScalar(0.9); R.mic.position.set(tip.x, tip.y, tip.z + 0.04); R.mic.rotation.set(0.1, 0, 0.3); S.scene.add(R.mic);
      const h = host(R, t); h.express('neutral'); h.p.smile = 0; h.p.yaw = 0.3; h.p.lookX = h.p.lookY = 0; h.p.handL = [0.24, 0.08, 0.38]; h.p.handR = [-0.24, 0.08, 0.38]; if (wide) { h.p.blink = bump(u, 0.55, 0.18); h.p.squash -= 0.05 * bump(u, 0, 0.25); } h.apply();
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
      mesh(geo.rbox(4.5, 0.12, 0.72, 0.05), toon(0x3b4260), { parent: S.scene, pos: [0.35, 0.3, 0.5] }); for (const x of [-1.3, 0.3, 1.9]) mesh(geo.rbox(0.14, 0.26, 0.5, 0.03), toon(0x59628a), { parent: S.scene, pos: [x, 0.13, 0.5] });
      R.rib = Array.from({ length: 15 }, () => mesh(geo.rbox(0.05, 0.02, 0.68, 0.008), toon(0x7d88b8), { parent: S.scene, cast: false }));
      R.vols = [0, 1, 2, 3, 4, 5].map((i) => { const g = group({ parent: S.scene, scale: 0.8 }); mesh(geo.rbox(0.52, 0.62, 0.17, 0.03), toon(VCOL[i]), { parent: g, pos: [0, 0.31, 0] }); card(g, 0.46, 0.56, [0, 0.31, 0.088], (c, w, h) => { c.fillStyle = hexs(VCOL[i]); c.fillRect(0, 0, w, h); c.strokeStyle = '#ffe9a8'; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); tr.drawSpecies(c, VOL[i] === 'frog' ? 'paw' : VOL[i], w / 2, h * 0.38, w * 0.55, '#fffbf2'); txt(c, VOL[i], w / 2, h * 0.8, h * 0.19, '#fffbf2', w * 0.85); }, { res: 256 }); return g; });
      const pc = R.pc = group({ parent: S.scene, pos: [2.5, 0.02, 0.6], scale: 0.74 }); mesh(geo.rbox(1.0, 1.04, 0.86, 0.12), toon(0xf4f6fb), { parent: pc, pos: [0, 0.56, 0] }); mesh(geo.rbox(0.86, 0.72, 0.06, 0.06), toon(0x2a2d45), { parent: pc, pos: [0, 0.62, 0.42] }); mesh(geo.rbox(0.05, 0.62, 0.5, 0.02), toon(0x1d1f36), { parent: pc, pos: [-0.5, 0.86, 0] });
      R.face = card(pc, 0.76, 0.62, [0, 0.62, 0.456], () => {}, { dynamic: true, flat: 1, res: 384 }); props.headphones({ parent: pc, pos: [0, 0.68, 0.1], r: 0.56, color: 0xff6f61 }); return R;
    },
    update(S, t, R) {
      dolly(S, [[-0.05, 2.0, 7.1], [-0.02, 1.62, 0], 30], [[0.12, 1.95, 6.8], [0.05, 1.56, 0], 30], tw(t, 0, S.dur));
      const sp = 0.85; R.rib.forEach((m, i) => { m.position.set(-1.5 + ((i * 0.3 + t * sp) % 3.6), 0.365, 0.5); });
      let near = 0; R.vols.forEach((g, i) => { const x = -1.35 + ((i * 0.86 + t * sp + 0.55) % 5.16); g.visible = x < 2.12; g.position.set(x, 0.372, 0.5); g.rotation.z = 0.05 * Math.sin(t * 9 + i * 2); near = Math.max(near, clamp(1 - Math.abs(x - 2.1) / 0.2)); });
      R.pc.scale.set(0.74 + 0.04 * near, 0.74 - 0.04 * near, 0.74); R.face.redraw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2 + 8 * Math.sin(t * 5), h * 0.52 + 6 * Math.abs(Math.sin(t * 5))); c.rotate(0.09 * Math.sin(t * 5)); drawAIFace(c, 0, 0, h * 0.72); c.restore(); });
      const h = R.a; h.reset(t).idle(t); put(h, -1.72, 0.35, 0.75); h.mood([[0, 'determined'], [1.4, 'proud'], [3.0, 'grin']], t); const c = (t * sp + 0.55) % 0.86 / 0.86, p = 1 - ease.inOut(c); h.p.handR = [-0.12, 0.08 + 0.18 * p, 0.42]; h.p.handL = [0.2 + 0.1 * (1 - p), 0.08 + 0.18 * p, 0.45]; h.p.lean = 0.08 * (1 - p); h.lookAt([-0.4 + t * 0.4, 0.9, 0.6], 0.6); h.apply();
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

// ───────── 6.6 — a seat for the goose ─────────
const B6 = { reach: at('6.6', 'vote') - T.b6 - 0.35, not: at('6.6', 'Not') - T.b6, shrug: at('6.6', 'yet') - T.b6 + 0.12 };
const C6 = { seat: at('6.6', 'get', 2) - T.c6, set: at('6.6', 'seat') - T.c6 };
const D6 = { non: at('6.6', 'non-human') - T.d6, goose: at('6.6', 'goose') - T.d6 - 0.1 };
const E6 = { chose: at('6.6', 'chose') - T.e6, look: at('6.6', 'goose', 2) - T.e6, sit: at('6.6', 'simply') - T.e6 };
const F6 = { brave: at('6.6', 'brave') - T.f6, turn: at('6.6', 'enough') - T.f6, say: at('6.6', 'ask') - T.f6 - 0.05 };
F6.back = F6.say + 0.95;
const drawPlate = (s, col = '#2a2d45') => (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffc83d'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); txt(c, s, w / 2, h * 0.53, h * 0.52, '#fff6dc', w * 0.88); };
/** a standing name plate: front text, and a second text on the back (turn it by PI) */
function plate(parent, w, a, b) { const g = group({ parent }), q = group({ parent: g, pos: [0, 0.12, 0] }); mesh(geo.rbox(w, 0.22, 0.05, 0.02), toon(0x2a2d45), { parent: q }); card(q, w * 0.96, 0.19, [0, 0, 0.027], drawPlate(a), { res: 640 }); if (b) card(q, w * 0.96, 0.19, [0, 0, -0.027], drawPlate(b), { res: 640, rot: [0, PI, 0] }); g.spin = q; return g; }
/** the great hall; the empty chairs of the preset are replaced by delegates' desks. No flags, a plain ring of dots */
function hall(S, o = {}) {
  const set = stages.grandHall(S, { banner: 'the general assembly' }); set.root.traverse((m) => { if (m.isInstancedMesh) m.visible = false; }); if (o.podium === false) set.podium.visible = false;
  card(set.root, 1.9, 1.9, [0, 5.15, -9.9], (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = '#ffd97a'; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; c.beginPath(); c.arc(w / 2 + Math.cos(a) * w * 0.4, w / 2 + Math.sin(a) * w * 0.4, w * 0.052, 0, 7); c.fill(); } c.beginPath(); c.arc(w / 2, w / 2, w * 0.13, 0, 7); c.fill(); }, { transparent: true, flat: 1 });
  return set;
}
const desk = (S, w, x, z) => { const g = group({ parent: S.scene, pos: [x, 0, z] }); mesh(geo.rbox(w, 0.6, 0.42, 0.05), toon(0x8a5530), { parent: g, pos: [0, 0.3, 0] }); mesh(geo.rbox(w + 0.1, 0.07, 0.56, 0.03), toon(0xd9a86c), { parent: g, pos: [0, 0.63, 0] }); return g; };
function earpiece(g) { const e = group({}); mesh(geo.torus(0.036, 0.012, 8, 20), toon(0x2a2d45), { parent: e, rot: [0, PI / 2, 0] }); mesh(geo.sphere(0.026), toon(0x63f5e1, { emissive: 0x1a5a52 }), { parent: e, pos: [0, 0, 0] }); mesh(geo.capsule(0.008, 0.07), toon(0x2a2d45), { parent: e, pos: [0, -0.05, 0.03], rot: [0.5, 0, 0] }); g.attach(e, 'head', { pos: [0.108, -0.1, -0.02], scale: 1.1 }); return e; }
/** the front view of the delegates' row: desk, two neighbours, a row behind */
function row(S, seeds = [3, 8, 21, 14, 30]) {
  const R = { set: hall(S, { podium: false }) }; desk(S, 6.4, 0, 0); desk(S, 7, 0, -2.0); S.stage.light([-0.45, 0.75, 0.6], [0, 0.6, -0.4], 5);
  R.del = [[-1.75, -0.55], [1.75, -0.55], [-1.15, -2.55], [0.1, -2.55], [1.3, -2.55]].map(([x, z], i) => { const h = extra(seeds[i], { lod: i < 2 ? 0 : 1, outfit: 'suit' }); h.at0 = [x, z]; S.scene.add(h.root); return h; });
  R.box = mesh(geo.rbox(0.62, 0.42, 0.42, 0.05), toon(0xa63048), { parent: S.scene, pos: [-0.05, 0.21, -0.6] }); R.goose = new Bird({ kind: 'goose', parent: S.scene, scale: 1.3 }); R.del[3].root.visible = false; return R;
}
const delegates = (R, t, fn) => R.del.forEach((h, i) => { h.reset(t).idle(t); put(h, h.at0[0], h.at0[1], h.at0[0] < 0 ? 0.25 : -0.25); h.sit(0.42); fn(h, i); h.apply(); });

const s66 = [
  { id: '6.6a', start: T.a6,
    build(S) {
      const R = { set: hall(S), ...people(S, { sp: cast('mayor', { hat: undefined }) }) }; desk(S, 4.2, -2.75, -3.4); desk(S, 4.2, 2.75, -3.4); desk(S, 4.2, -2.75, -1.2); desk(S, 4.2, 2.75, -1.2);
      R.del = [[-3.7, -2.8], [-2.3, -2.8], [1.9, -2.8], [3.4, -2.8], [-2.9, -0.55], [-1.5, -0.55], [2.2, -0.55]].map(([x, z], i) => { const h = extra(i * 7 + 2, { lod: 1, outfit: 'suit' }); h.at0 = [x, z]; S.scene.add(h.root); return h; });
      for (const s of [-1, 1]) { const b = group({ parent: S.scene, pos: [s * 5.55, 1.7, -8.6], rot: [0, -s * 0.3, 0] }); mesh(geo.rbox(2.3, 1.7, 0.9, 0.08), toon(0x7a5a78), { parent: b }); mesh(geo.rbox(2.0, 1.0, 0.05, 0.04), toon(0xffe2a0, { flat: 0.8 }), { parent: b, pos: [0, 0.15, 0.45], cast: false }); for (const x of [-0.5, 0.5]) { mesh(geo.sphere(0.24), toon(x < 0 ? 0x7fb8e8 : 0xe8a07a), { parent: b, pos: [x, 0.08, 0.5] }); mesh(geo.torus(0.26, 0.035, 8, 24, PI), toon(0x2a2d45), { parent: b, pos: [x, 0.1, 0.52] }); } } return R;
    },
    update(S, t, R) {
      dolly(S, [[2.5, 3.6, 5.6], [-0.1, 1.75, -5], 38], [[1.5, 3.2, 4.4], [0, 1.8, -5], 38], tw(t, 0, S.dur, 0, 1, ease.out));
      const m = R.sp; m.reset(t).idle(t); put(m, 0, -6.95, 0, 0.4); m.mood([[0, 'determined'], [0.8, 'worried'], [1.4, 'exhausted']], t); m.pose([[0, 'pointR'], [0.7, 'armsWide'], [1.35, 'facepalm']], t); m.talkAuto(t, t < 1.3 ? 1 : 0); m.p.scale = 1.12; m.apply();
      R.del.forEach((h, i) => { h.reset(t).idle(t); put(h, h.at0[0], h.at0[1], PI + 0.25 * Math.sin(i)); h.sit(0.42); if (i === 1 || i === 6) { h.gesture('reachUpR'); h.p.bounce += 0.04 * Math.abs(Math.sin(t * 7 + i)); } else if (i === 3) h.gesture('armsWide'); h.p.headYaw += 0.35 * Math.sin(t * 3 + i * 2); h.apply(); });
      [[1, 'exclaim', 0.15, -40], [3, 'question', 0.4, 30], [6, 'warn', 0.7, 0]].forEach(([i, icon, t0, dx]) => { const p = S.stage.project(R.del[i].headWorld(0, 0.45, 0)); ui.iconBubble(S, t, { icon, at: [p[0], p[1]], t0, w: 130, h: 110, seed: i }); });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0, 'murmur', { dur: 2.4 }], [0.15, 'bubble_pop', { gain: -7, pan: -0.4 }], [0.4, 'bubble_pop', { gain: -7, pan: 0.5, pitch: 3 }], [0.7, 'bubble_pop', { gain: -7, pan: -0.5, pitch: -3 }], [1.45, 'pat', { gain: -8 }]],
    doc: D('The great assembly: delegates at long desks, interpreters in their lit booths, a speaker at the rostrum under a plain ring of dots. Hands shoot up, bubbles with “!”, “?” and a warning sign pop out of the rows.', 'Everybody has an objection at once; the speaker argues, spreads his arms and ends with his face in his hand.', 'High wide shot, craning down and in.', 'Vast stone hall with tall windows and light shafts.', 'Hall murmur, three pops, a palm on a forehead.', 'Cut to the ballot box.') },
  { id: '6.6b', start: T.b6,
    build(S) {
      const R = { set: hall(S, { podium: false }), dog: new Dog() }; S.scene.add(R.dog.root); mesh(geo.rbox(1.2, 0.5, 0.7, 0.05), toon(0x8a5530), { parent: S.scene, pos: [0.45, 0.25, 0] });
      const b = group({ parent: S.scene, pos: [0.5, 0.5, 0] }); mesh(geo.rbox(0.62, 0.42, 0.44, 0.04), toon(0x5b7cf0), { parent: b, pos: [0, 0.21, 0] }); mesh(geo.rbox(0.68, 0.06, 0.5, 0.02), toon(0xfff2d8), { parent: b, pos: [0, 0.44, 0] }); mesh(geo.box(0.34, 0.012, 0.05), toon(0x1d1420, { flat: 1 }), { parent: b, pos: [0, 0.472, 0], cast: false }); card(b, 0.46, 0.2, [0, 0.21, 0.222], (c, w, h) => { c.clearRect(0, 0, w, h); txt(c, 'votes', w / 2, h / 2, h * 0.8, '#ffffff'); }, { transparent: true });
      R.sign = group({ parent: b, pos: [0.04, 0.47, 0.03] }); mesh(geo.cyl(0.014, 0.014, 0.3, 10), toon(0x8a5530), { parent: R.sign, pos: [0, 0.15, 0] }); mesh(geo.rbox(0.62, 0.27, 0.03, 0.02), toon(0xfffbf2), { parent: R.sign, pos: [0, 0.38, 0] }); card(R.sign, 0.58, 0.23, [0, 0.38, 0.017], (c, w, h) => { paper(c, w, h, '#fffbf2', '#e8753a'); txt(c, 'not yet', w / 2, h * 0.53, h * 0.52, '#2a2d45'); });
      R.bal = group({ parent: S.scene }); mesh(geo.rbox(0.2, 0.15, 0.012, 0.004), toon(0xffffff), { parent: R.bal }); mesh(geo.box(0.2, 0.006, 0.016), toon(0xc9cde0), { parent: R.bal, cast: false }); card(R.bal, 0.1, 0.1, [0, 0, 0.008], (c, w) => { c.clearRect(0, 0, w, w); tr.paw(c, w / 2, w / 2, w * 0.85, '#3a2d55'); }, { transparent: true, res: 128 }); return R;
    },
    update(S, t, R) {
      const un = ease.out(tw(t, B6.shrug - 0.05, B6.shrug + 0.35)); dolly(S, [[0.25, 1.2, 2.7], [0.02, 0.85, 0], 30], [[0.0, 1.12, 3.0], [-0.02, 0.84, 0], 30], 0.4 * t / S.dur + 0.6 * un); S.stage.light([-0.45, 0.75, 0.6], [0, 0.5, 0], 3);
      const d = R.dog, r = tw(t, 0.05, B6.reach + 0.1, 0, 1, ease.inOut), bk = tw(t, B6.not + 0.12, B6.not + 0.55); d.reset(t).idle(t); put(d, -0.52, -0.02, 0.62, 0.28); d.p.scale = 1.05; d.p.sit = 1; d.mood([[0, 'excited'], [B6.not + 0.05, 'confused'], [B6.shrug + 0.1, 'sad']], t);
      const off = mv(mv([0.02, 0.24, 0.1], [0.12, 0.36, 0.3], r), [0.0, 0.1, 0.06], bk); d.p.pawFL = off; if (t < B6.not) { d.p.lookX = 0.6; d.p.lookY = -0.1; } else { d.p.headYaw = -0.55 * tw(t, B6.shrug - 0.1, B6.shrug + 0.15); d.p.lookX = 0; d.p.headTilt += 0.2 * un; } d.p.bounce = (d.p.bounce || 0) + 0.03 * bump(t, B6.shrug, 0.45); if (t > B6.shrug) d.p.ears = -0.7; d.apply();
      const q = d.root.localToWorld(new THREE.Vector3(0.1 + off[0], 0.1 + off[1], 0.24 + off[2])); R.bal.position.set(q.x + 0.05, q.y - 0.0, q.z + 0.07); R.bal.rotation.set(0, 0.1, -0.15 + 0.3 * bk);
      const s = pop(t, B6.not - 0.06, 0.28); R.sign.scale.set(1, Math.max(0.001, s), 1); R.sign.rotation.z = 0.12 * wobble(t, B6.not + 0.05, 5, 4); R.sign.visible = s > 0;
    },
    sfx: [[0, 'swish', { gain: -7 }], [0.3, 'pant', { dur: 1, gain: -10, pan: -0.3 }], [0.4, 'paper', { gain: -9 }], [B6.not - 0.04, 'boing', { gain: -7, pan: 0.2 }], [B6.shrug + 0.15, 'whine', { gain: -8, pan: -0.3 }]],
    doc: D('Biscuit stretches a paw with a folded ballot (marked with a paw print) towards the slot of a ballot box. A small, polite sign pops out of it: “not yet”.', 'Tail-wagging enthusiasm, a puzzled head tilt, then he looks at us with flat ears: oh well.', 'Medium close-up, easing back on the reaction.', 'A table in the assembly hall.', 'Panting, paper, a springy boing, a tiny whine.', 'Cut to the empty seat on “But”.') },
  { id: '6.6c', start: T.c6,
    build(S) { const R = row(S); R.goose.root.visible = false; R.box.visible = false; R.del[1].root.visible = false; rooms.chair({ parent: S.scene, pos: [-0.05, 0, -0.62], color: 0xa63048 }); Object.assign(R, people(S, { u: cast('waiter') })); R.pl = plate(S.scene, 1.25, 'non-human delegate', 'goose'); return R; },
    update(S, t, R) {
      dolly(S, [[0.55, 1.6, 4.3], [0.05, 0.95, -0.4], 31], [[0.3, 1.5, 3.95], [0.02, 0.92, -0.4], 31], tw(t, 0, S.dur, 0, 1, ease.out));
      const dn = tw(t, C6.set - 0.35, C6.set + 0.02, 0, 1, ease.in), aw = tw(t, C6.set + 0.12, C6.set + 0.5), u = R.u; u.reset(t).idle(t, 0.5); put(u, 1.12, -0.6, -0.45); u.mood([[0, 'neutral'], [C6.set + 0.05, 'proud']], t); u.p.lean = 0.16 * bump(t, C6.set - 0.4, 0.9); const p = mv([0.12, 1.02, -0.06], [-0.05, 0.667, 0.06], dn); u.p.handWorldR = mv([p[0] + 0.63, p[1] + 0.1, p[2] - 0.04], [0.86, 0.72, -0.2], aw); u.p.handWorldL = [1.42, 0.72, -0.22]; u.lookAt([p[0], p[1], 0.2], 0.7 * (1 - aw)); u.nod(t, C6.set + 0.4, 1); u.apply();
      R.pl.position.set(...p); R.pl.rotation.z = -0.08 * (1 - dn); delegates(R, t, (h, i) => { h.mood([[0, 'neutral'], [0.5 + i * 0.12, i % 2 ? 'confused' : 'suspicious']], t); h.lookAt([p[0], 0.9, 0], i < 2 ? 0.8 : 0.5); });
    },
    sfx: [[0, 'swish', { gain: -8 }], [0, 'murmur', { dur: 1.8, gain: -4 }], [C6.set, 'clunk', { gain: -6 }], [C6.set + 0.4, 'squeak', { gain: -12 }]],
    doc: D('An usher sets a new name plate on an empty desk between two delegates: “non-human delegate”.', 'The usher places it with ceremony and straightens up, proud; the neighbours lean in, puzzled and suspicious.', 'Medium-wide frontal shot, slow push-in.', 'Rows of desks in the great hall.', 'Murmur, a firm wooden clunk.', 'Cut closer for the welcome.') },
  { id: '6.6d', start: T.d6,
    build(S) { const R = row(S); R.pl = plate(S.scene, 1.25, 'non-human delegate', 'goose'); R.pl.position.set(-0.05, 0.667, 0.06); earpiece(R.goose); R.gl = [[-2.6, 1.9, -3.6], [2.4, 1.7, -3.4], [0.9, 2.2, -3.8], [-1.1, 1.6, -3.5]].map((p) => glow(0xffffff, 1.6, 0, { parent: S.scene, pos: p })); return R; },
    update(S, t, R) {
      const k = tw(t, 0, D6.goose, 0, 1, ease.inOut), z = tw(t, D6.goose, S.dur, 0, 1, ease.out); S.stage.cam([lerp(-0.6, 0.1, k), 1.45 + 0.02 * z, lerp(4.9, 4.45, k) - 0.3 * z], [-0.05, lerp(0.95, 1.12, k), -0.4], 30);
      const up = clamp((t - D6.goose) / 0.38), g = R.goose; g.reset(t).idle(t, 0.5); put(g, -0.05, -0.62, 0.1, 0.42 - 0.95 * (1 - ease.outBack(up))); g.mood([[0, 'neutral'], [D6.goose + 0.1, 'smug'], [D6.goose + 1.0, 'judging']], t); g.p.headYaw = 0.5 * bump(t, D6.goose + 0.5, 0.8) - 0.45 * tw(t, D6.goose + 1.2, D6.goose + 1.5); g.p.beak = bump(t, D6.goose + 0.12, 0.3); g.p.wingL = g.p.wingR = 0.35 * bump(t, D6.goose + 0.05, 0.5); g.root.visible = up > 0; g.apply();
      R.pl.spin.rotation.x = PI * 0; R.pl.spin.rotation.y = PI * tw(t, D6.goose + 0.12, D6.goose + 0.42, 0, 1, ease.inOut); R.pl.spin.position.y = 0.12 + 0.12 * bump(t, D6.goose + 0.1, 0.35);
      delegates(R, t, (h, i) => { h.mood([[0, 'happy'], [D6.goose + 0.12 + i * 0.05, 'shock'], [D6.goose + 0.9, i % 2 ? 'sheepish' : 'awkward']], t); h.gesture('clap'); const c = 0.07 * Math.abs(Math.sin(t * 9 + i)); if (t < D6.goose + 0.15 || t > D6.goose + 0.95) { h.p.handL = [h.p.handL[0] + c, h.p.handL[1], h.p.handL[2]]; h.p.handR = [h.p.handR[0] - c, h.p.handR[1], h.p.handR[2]]; } h.lookAt([-0.05, t < D6.goose ? 0.8 : 1.4, -0.3], 0.7); if (i < 2) h.p.lean = -0.1 * bump(t, D6.goose + 0.1, 0.7); });
      [0.5, 1.4, D6.goose + 0.2, D6.goose + 0.6, D6.goose + 1.0].forEach((f, i) => { const b = bump(t, f, 0.22); if (b > 0) { ui.tint(S, '#ffffff', 0.2 * b); } if (i < 4) R.gl[i].material.opacity = b; });
      ui.lowerThird(S, t, { name: 'first non-human delegate', role: 'live from the general assembly', t0: D6.non, y: 900 });
    },
    sfx: [[0, 'applause', { gain: -6 }], [0.5, 'shutter', { pan: -0.4 }], [1.4, 'shutter', { pan: 0.4 }], [D6.non, 'pop', { gain: -8 }], [D6.goose - 0.5, 'drumroll', { dur: 0.5, gain: -12 }], [D6.goose + 0.1, 'goose'], [D6.goose + 0.2, 'shutter'], [D6.goose + 0.6, 'shutter', { pan: 0.3 }], [D6.goose + 0.75, 'applause', { gain: -8 }], [D6.goose + 1.0, 'shutter', { pan: -0.3 }]],
    doc: D('Applause and flashbulbs for a seat that still looks empty. On “a goose”, a goose rises from behind the desk like a periscope, interpreter’s earpiece in place; the name plate flips over to “goose”. Lower third: “first non-human delegate”.', 'The neighbours clap, freeze, and then clap again very carefully; the goose surveys the room, neck at full height, judging everyone.', 'Slow arc and push-in towards the seat.', 'Great hall, rows of delegates, camera flashes.', 'Applause, shutters, one honk, uncertain applause.', 'Flashback cut on “Nobody”.') },
  { id: '6.6e', start: T.e6,
    build(S) {
      const rm = rooms.room(S, { w: 11, wallZ: -2.4, wall: 0xb7a2b4, wall2: 0xa893a8, floor: 'tile', baseboard: 0x8a6f86, light: { dir: [-0.35, 0.8, 0.55], focus: [0, 0.6, 0], size: 5 } });
      const R = { rm, ...people(S, { a: cast('boss', { outfit: 'shirt', top: 0x34497d, tie: 0x1d2440, hat: 'cap', hatColor: 0x25345c }), b: cast('dave', { outfit: 'shirt', top: 0x34497d, tie: 0x1d2440, hat: 'cap', hatColor: 0x25345c }) }) };
      mesh(geo.rbox(2.5, 2.5, 0.1, 0.04), toon(0xe6dac8), { parent: S.scene, pos: [0, 1.25, -2.36] }); mesh(geo.plane(1.9, 2.1), toon(0xfff0bf, { flat: 1 }), { parent: S.scene, pos: [0, 1.06, -2.29], cast: false }); 
      for (const s of [-1, 1]) { const l = group({ parent: S.scene, pos: [s * 0.96, 0, -2.26], rot: [0, s * 1.95, 0] }); mesh(geo.rbox(0.92, 2.1, 0.08, 0.03), toon(0x8a5530), { parent: l, pos: [-s * 0.46, 1.06, 0] }); mesh(geo.rbox(0.62, 0.7, 0.1, 0.03), toon(0xa86a3c), { parent: l, pos: [-s * 0.46, 1.5, 0] }); mesh(geo.sphere(0.05), toon(0xffc83d, { spec: 0.6 }), { parent: l, pos: [-s * 0.8, 1.0, 0.07] }); }
      mesh(geo.plane(1.5, 8), toon(0xa63048, { rim: 0 }), { parent: S.scene, pos: [0, 0.006, 1.6], rot: [-PI / 2, 0, 0], cast: false }); glow(0xfff0c0, 4, 0.35, { parent: S.scene, pos: [0, 1.2, -2.1] });
      rooms.chair({ parent: S.scene, pos: [0.62, 0, 1.45], rot: [0, -0.45, 0], color: 0xa63048 }); R.g = new Bird({ kind: 'goose', parent: S.scene, scale: 1.15 }); return R;
    },
    update(S, t, R) {
      dolly(S, [[0.6, 1.35, 6.2], [0, 1.15, -0.8], 31], [[0.4, 1.3, 5.7], [0, 1.12, -0.6], 31], tw(t, 0, S.dur, 0, 1, ease.out));
      const st = Bird.STRIDE.goose * 1.15, hopT = E6.sit + 0.1, zE = 0.95, v = (zE + 2.0) / (hopT + 0.02), z = t < hopT ? -2.0 + v * t : zE, u = clamp((t - hopT) / 0.42), g = R.g; g.reset(t).idle(t, 0.4); put(g, -0.05 + 0.67 * u, z + 0.48 * u, u >= 1 ? -0.3 : 0.9 * Math.sin(PI * u), 0.42 * ease.out(u) + 0.3 * Math.sin(PI * u)); if (t < hopT) g.walk((z + 2) / st); g.express(t < hopT ? 'neutral' : 'smug'); g.p.headYaw = 0.3 * Math.sin(t * 2.2); if (u > 0 && u < 1) g.p.wingL = g.p.wingR = 0.5 * Math.sin(PI * u); if (u >= 1) { g.p.crouch = tw(t, hopT + 0.45, hopT + 0.75); g.p.fluff = bump(t, hopT + 0.5, 0.5); } g.apply();
      for (const [k, x] of [['a', -1.55], ['b', 1.55]]) { const h = R[k], s = Math.sign(x); h.reset(t).idle(t); put(h, x, -1.0, -s * 0.35); h.mood([[0, 'bored'], [E6.chose, 'surprise'], [E6.look + 0.1, 'confused'], [E6.look + 0.95, 'worried'], [hopT + 0.4, 'sheepish']], t); if (t < E6.look) h.lookAt([0, 0.8, z], 0.8 * tw(t, 0.3, 0.6)); else if (t < E6.look + 0.95) h.lookAt([-x, 1.3, -1.0], 0.9); else h.lookAt([0, 0.9, z], 0.7); if (k === 'b' ? t > E6.look + 0.35 : t > E6.look + 0.5) h.gesture('shrug', t < E6.look + 1.3 ? 1 : 0); h.apply(); }
      S.ov.label({ text: 'earlier that morning', x: 520, y: 150, size: 74, t, t0: 0.05, t1: 1.9 });
    },
    sfx: [[0, 'whoosh', { gain: -7 }], [0.05, 'door_open', { gain: -4 }], [0.35, 'footstep', { n: 5, gain: -6, pitch: 4 }], [E6.look + 0.35, 'swish', { gain: -9 }], [E6.sit + 0.1, 'flap'], [E6.sit + 0.52, 'pat'], [E6.sit + 0.8, 'goose', { gain: -9, pitch: -2 }]],
    doc: D('Earlier that morning: the hall doors stand open, and a goose simply walks in between two guards, hops onto the delegate’s chair, folds its feet and settles.', 'The bored guards notice too late, look at each other, shrug in turn; the goose never once looks unsure.', 'Symmetrical low-wide shot, gentle push-in.', 'Entrance of the assembly hall, sunlight behind the doors, red carpet.', 'Doors, flat webbed footsteps, one flap, a satisfied honk.', 'Cut back to the desk on “and nobody”.') },
  { id: '6.6f', start: T.f6,
    build(S) { const R = row(S); R.pl = plate(S.scene, 1.25, 'goose'); R.pl.position.set(-0.05, 0.667, 0.06); R.del[1].root.visible = false; earpiece(R.goose); Object.assign(R, people(S, { a: cast('dave', { outfit: 'shirt', top: 0x34497d, tie: 0x1d2440, hat: 'cap', hatColor: 0x25345c }) })); R.a.attach(props.clipboard({}), 'handL', { pos: [0, 0.1, 0.06], rot: [-0.3, PI, 0], scale: 1.1 }); return R; },
    update(S, t, R) {
      dolly(S, [[0.55, 1.5, 4.1], [0.35, 1.12, -0.4], 30], [[0.45, 1.45, 3.7], [0.35, 1.13, -0.4], 30], tw(t, 0, F6.say + 0.4));
      const g = R.goose, tn = tw(t, F6.brave + 0.1, F6.turn + 0.5, 0, 1, ease.inOut), lo = tw(t, F6.say - 0.1, F6.say + 0.3, 0, 1, ease.inOut) * (1 - tw(t, F6.back + 0.35, F6.back + 0.8)); g.reset(t).idle(t, 0.35); put(g, -0.05, -0.62, 0.1 + 0.75 * tn, 0.42); g.mood([[0, 'smug'], [F6.brave + 0.1, 'judging'], [F6.say - 0.1, 'angry'], [F6.back + 0.4, 'smug']], t); g.p.headYaw = 0.5 * tn * (1 - lo) - 0.7 * tw(t, F6.back + 0.45, F6.back + 0.8); g.p.neck = 1 - 0.55 * lo; g.p.beak = Math.max(0.75 * lo * (0.7 + 0.3 * Math.sin(t * 26)), 0); g.p.wingL = g.p.wingR = 0.32 * lo; g.apply();
      const h = R.a, inn = tw(t, 0, F6.brave, 0, 1, ease.out), out = tw(t, F6.back + 0.3, S.dur + 0.3, 0, 1, ease.in); h.reset(t).idle(t); put(h, 1.95 - 0.5 * inn + 1.3 * out, -0.6, -0.7); if (inn < 1) h.walk(t * 1.7, 0.7); if (out > 0) h.walk(-t * 2.2, 0.7); h.mood([[0, 'determined'], [F6.brave + 0.1, 'awkward'], [F6.turn + 0.3, 'worried'], [F6.say + 0.25, 'shock'], [F6.back, 'scared']], t); h.pose([[0, 'holdL'], [F6.back, 'salute']], t, 0.18); if (t < F6.back) h.p.handL = [0.18, 0.14, 0.42]; h.lookAt([-0.05, 1.3, -0.5], 0.8); h.p.lean = -0.2 * tw(t, F6.say, F6.say + 0.35); h.p.sweat = tw(t, F6.turn, F6.say); h.p.squash += 0.06 * bump(t, F6.back, 0.25); h.apply();
      delegates(R, t, (d, i) => { if (i === 1) return; d.mood([[0, 'neutral'], [F6.turn, 'worried'], [F6.say + 0.2, 'shock'], [F6.back + 0.3, 'relieved']], t); d.lookAt(t < F6.say ? [1.4, 1.2, -0.5] : [-0.05, 1.2, -0.5], 0.7); if (i === 0) { d.p.lean = -0.12 * lo; d.p.x -= 0.12 * lo; } });
      tr.say(S, t, { text: 'try it.', from: 'goose', at: g.headWorld(0, 0.3, 0), t0: F6.say, size: 66, side: 'up', dy: 40 }); S.ov.label({ text: 'delegate for life', x: 1420, y: 170, size: 84, t, t0: F6.back + 0.12 });
    },
    sfx: [[0, 'footstep', { n: 3, gain: -7, pan: 0.5 }], [F6.turn - 0.05, 'creak', { gain: -12, pitch: 5 }], [F6.say - 0.05, 'music_stop', { dur: 1.3 }], [F6.say + 0.05, 'hiss'], [F6.say + 0.4, 'tr_ding'], [F6.back, 'pat', { gain: -5, pan: 0.4 }], [F6.back + 0.12, 'pop'], [F6.back + 0.35, 'footstep', { n: 4, gain: -8, pan: 0.6, pitch: 2 }]],
    doc: D('A guard approaches with a clipboard. The goose turns its head very slowly, lowers its neck, spreads its wings a little: “try it.” The guard salutes and backs out of the frame. Label: “delegate for life”.', 'The guard’s courage lasts two steps, then sweat, shock and a perfect salute; the goose returns to smug.', 'Medium shot, tension push-in that stops dead on the hiss.', 'Assembly hall, delegates watching.', 'Footsteps, a slow creak, music out, a hiss, the chime, retreating steps.', 'Hard cut to dinner.') },
];

// ───────── 6.7 — dinner, small conversations and the carrot ─────────
const A7 = { ch: at('6.7', 'changes') - T.a7 }, B7 = { law: at('6.7', 'law') - T.b7 };
const C7 = { never: at('6.7', 'never') - T.c7 };
const D7 = { some: at('6.7', 'somebody') - T.d7, carrot: at('6.7', 'carrot') - T.d7, thr: at('6.7', 'through') - T.d7 };
const E7 = { not: at('6.7', 'nothing') - T.e7 };
const F7 = { relief: 0.14, bite: at('6.7', 'extremely') - T.f7 + 0.55 }; F7.cheer = F7.bite + 0.72;
const produce = { tomato: 0xe8453c, bean: 0x4fb34a, mush: 0xf0dcc0, carrot: 0xff8a2a, plum: 0x6d3f9a, corn: 0xffcf3d };
function crateOf(parent, kind, pos, rot = 0, sticker = true) {
  const g = group({ parent, pos, rot: [0, rot, 0] }), W = 0.62, col = toon(produce[kind], { spec: 0.4 }); mesh(geo.rbox(W, 0.27, 0.42, 0.02), toon(0xc98f5a), { parent: g, pos: [0, 0.135, 0] }); mesh(geo.rbox(W - 0.06, 0.03, 0.36, 0.01), toon(0x6b4426), { parent: g, pos: [0, 0.265, 0] });
  for (let i = 0; i < 9; i++) { const x = -0.2 + (i % 4) * 0.135 + (i > 7 ? 0.1 : 0), z = -0.1 + Math.floor(i / 4) * 0.1, y = 0.32 + 0.05 * hash(i + pos[0] * 9), a = hash(i * 3 + 1) * 3;
    if (kind === 'bean') mesh(geo.capsule(0.036, 0.17), col, { parent: g, pos: [x, y - 0.01, z], rot: [PI / 2, 0, a] }); else if (kind === 'carrot') { if (i % 2 === 0) K.carrot({ parent: g, pos: [x + 0.03, y, z], rot: [0, 1.2 + a * 0.3, 0.15], scale: 1.25 }); } else if (kind === 'mush') { mesh(geo.sphere(0.075, 14, 10), toon(i % 2 ? 0xc98a5a : 0xf4e6cc), { parent: g, pos: [x, y + 0.05, z], scale: [1, 0.7, 1] }); mesh(geo.cyl(0.03, 0.036, 0.09, 10), toon(0xfff6e4), { parent: g, pos: [x, y, z] }); } else if (kind === 'plum') mesh(geo.sphere(0.085, 14, 10), col, { parent: g, pos: [x, y + 0.02, z], scale: [0.85, 1.25, 0.85], rot: [0.3, 0, a - 1.5] }); else if (kind === 'corn') mesh(geo.capsule(0.05, 0.16), col, { parent: g, pos: [x, y, z], rot: [PI / 2 - 0.3, 0, (a - 1.5) * 0.4] }); else mesh(geo.sphere(0.075, 16, 12), col, { parent: g, pos: [x, y + 0.02, z] }); }
  if (sticker) card(g, 0.54, 0.21, [0, 0.135, 0.212], (c, w, h) => { paper(c, w, h, '#fff6dc', '#3aa35c'); txt(c, 'never said', w / 2, h * 0.32, h * 0.34, '#2a4a2c', w * 0.86); txt(c, 'a word', w / 2, h * 0.69, h * 0.34, '#2a4a2c', w * 0.86); }); return g;
}
function vegPlate(parent, pos, big = 1, seed = 0) {
  const g = group({ parent, pos, scale: big }); props.plate({ parent: g }); props.broccoli({ parent: g, pos: [-0.05, 0.02, -0.03], scale: 0.6 }); K.carrot({ parent: g, pos: [0.05, 0.05, 0.05], rot: [0, 0.4 + seed, 0.1], scale: 0.6 });
  [[0.05, -0.05, 0xe8453c], [-0.08, 0.05, 0xffcf3d], [-0.03, 0.085, 0x6d3f9a], [0.09, 0, 0xe8453c]].forEach(([x, z, c]) => mesh(geo.sphere(0.034, 14, 10), toon(c, { spec: 0.5 }), { parent: g, pos: [x, 0.045, z] })); return g;
}
function darkLab(S) {
  const R = { set: stages.lab(S) }; R.set.bench.visible = false; R.ped = props.pedestal({ parent: S.scene, pos: [0, 0, 0], h: 0.62, cushion: 0x6d3f9a }); R.car = K.carrot({ parent: S.scene, scale: 1.9 });
  Object.assign(R, people(S, { m: cast('mango', { acc: ['scarf'] }), a: cast('sciA'), b: cast('sciB'), c: cast('doctor') })); return R;
}
const dim = (S) => S.stage.look({ skyTop: 0x1a2040, skyBottom: 0x27305c, lightCol: 0x8f9cd8, shadeCol: 0x4a4f8c, rimCol: 0x9fd0ff, rim: 0.7, groundCol: 0x5a5f98, fogNear: 80, fogFar: 200, exposure: 0xd8dcff });

const s67 = [
  { id: '6.7a', start: T.a7,
    build(S) {
      const R = { set: rooms.restaurant(S, { seats: 7 }) }; S.stage.look({ skyTop: 0xffe6c0, skyBottom: 0xfff2dc, lightCol: 0xfff8ec, shadeCol: 0xd8a8a0, rimCol: 0xffe0a8, rim: 0.35, groundCol: 0xf2d0b0 }); R.set.lamps.forEach((l) => l.setOn(1));
      R.set.plates.forEach((p) => { p.visible = false; }); R.set.anchors.seats.forEach((s, i) => vegPlate(S.scene, s.place, 1.5, i)); Object.assign(R, people(S, { m: cast('mango', { acc: ['scarf'] }), f: cast('friend'), w: cast('waiter') })); R.ex = [0, 4, 5].map((i) => { const h = extra(i * 5 + 4, { lod: 1 }); S.scene.add(h.root); h.seat = R.set.anchors.seats[i]; return h; }); R.fork = [0, 1].map(() => { const g = group({ parent: S.scene }); mesh(geo.capsule(0.01, 0.16), toon(0xdfe5f5), { parent: g }); mesh(geo.sphere(0.042), toon(0xe8453c, { spec: 0.5 }), { parent: g, pos: [0, 0.11, 0] }); return g; }); return R;
    },
    update(S, t, R) {
      dolly(S, [[-0.5, 1.85, 4.6], [0, 0.98, -0.8], 32], [[0.1, 1.55, 3.6], [0.0, 0.98, -0.9], 32], tw(t, 0, S.dur, 0, 1, ease.out)); const s = R.set.anchors.seats;
      const m = R.m, f = R.f, bite = bump(t, 0.75, 0.6); m.reset(t).idle(t); rooms.sitAt(m, s[2]); m.mood([[0, 'happy'], [0.85, 'wow'], [1.4, 'love'], [2.3, 'happy']], t); m.p.handR = [-0.2 + 0.1 * bite, 0.2 + 0.16 * bite, 0.42]; m.p.gripR = 'fist'; m.p.handL = [0.26, 0.12, 0.4]; if (t > 1.5) m.lookAt([f.p.x, 1.2, f.p.z], 0.6); else m.p.lookY = -0.3; m.apply();
      f.reset(t).idle(t); rooms.sitAt(f, s[3]); f.mood([[0, 'grin'], [1.2, 'laugh'], [2.2, 'happy']], t); f.p.handR = [-0.22, 0.24 + 0.05 * Math.sin(t * 6), 0.42]; f.p.gripR = 'fist'; f.p.handL = [0.26, 0.12, 0.4]; f.lookAt([m.p.x, 1.2, m.p.z], 0.55); f.talkAuto(t, t < 1.2 ? 1 : 0); f.apply();
      [m, f].forEach((h, i) => { const p = h.handWorld('R'); R.fork[i].position.set(p.x, p.y + 0.07, p.z + 0.03); R.fork[i].rotation.z = -0.2; }); R.ex.forEach((h, i) => { h.reset(t).idle(t); rooms.sitAt(h, h.seat); h.express(i % 2 ? 'grin' : 'happy'); h.p.headYaw += 0.3 * Math.sin(t * 1.7 + i * 2); h.p.handR = [-0.2, 0.18 + 0.1 * Math.max(0, Math.sin(t * 3 + i)), 0.4]; h.apply(); });
      const w = R.w; w.reset(t).idle(t); put(w, 1.75 - 0.35 * tw(t, 0, S.dur), -1.75, -0.4); w.walk(t * 0.9, 0.5); w.express('proud'); w.gesture('holdR'); w.apply();
      S.ov.label({ text: 'ten years later', x: 960, y: 955, size: 92, t, t0: 0.3 });
    },
    sfx: [[0, 'whoosh', { gain: -6 }], [0, 'murmur', { dur: 3 }], [0.3, 'pop', { gain: -7 }], [0.6, 'clink', { gain: -7 }], [1.05, 'crunch', { gain: -7 }], [1.9, 'clink', { gain: -10, pan: 0.4 }]],
    doc: D('The restaurant ten years on: warmer, brighter and full. Mango, now with a red scarf, and a friend eat from plates piled with colourful vegetables. Label: “ten years later”.', 'Mango tries a forkful and melts; the friend laughs with him; the guests around them chat and eat.', 'Wide to medium, gliding in along the table.', 'The same restaurant with all its lamps lit.', 'Happy room murmur, cutlery, a crunch.', 'Cut to the law book on “Not”.') },
  { id: '6.7b', start: T.b7,
    build(S) {
      const R = { set: stages.cyc(S, { color: 'navy', grid: false, spot: true }) }; mesh(geo.rbox(2.2, 0.1, 1.2, 0.04), toon(0x7a4a2a), { parent: S.scene, pos: [0, 0.6, 0] }); for (const x of [-0.9, 0.9]) mesh(geo.rbox(0.12, 0.58, 0.8, 0.03), toon(0x5e3820), { parent: S.scene, pos: [x, 0.29, 0] });
      const b = group({ parent: S.scene, pos: [-0.05, 0.65, 0], rot: [0, 0.22, 0] }); props.book({ parent: b, color: 0x7a2030, w: 0.85, d: 0.62, h: 0.24 }); card(b, 0.72, 0.2, [0.02, 0.125, 0.312], (c, w, h) => { c.fillStyle = '#fbf0d4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e4d4ac'; c.lineWidth = 4; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(0, h * i / 6); c.lineTo(w, h * i / 6); c.stroke(); } txt(c, 'the law', w / 2, h * 0.52, h * 0.72, '#7a2030'); });
      props.gavel({ parent: b, pos: [0.2, 0.36, -0.08], rot: [0, -0.15, PI / 2 + 0.03], scale: 1.9 });
      for (let i = 0; i < 9; i++) mesh(geo.sphere(1, 10, 8), toon(0xb8b2c4, { rim: 0 }), { parent: b, pos: [-0.3 + 0.62 * hash(i), 0.243, -0.2 + 0.44 * hash(i + 20)], scale: [0.09 + 0.05 * hash(i + 4), 0.012, 0.06], cast: false }); R.dust = F.dustMotes({ parent: S.scene, pos: [0, 1.1, 0.1], n: 40, area: [2, 0.9, 1] }); return R;
    },
    update(S, t, R) { dolly(S, [[0.55, 1.75, 2.75], [0, 0.88, 0], 30], [[0.3, 1.6, 2.45], [0, 0.88, 0], 30], tw(t, 0, S.dur)); S.stage.light([-0.4, 0.8, 0.5], [0, 0.7, 0], 2); R.dust.update(t + 3); },
    sfx: [[0, 'thud', { gain: -8 }], [B7.law, 'creak', { gain: -12 }]],
    doc: D('A thick book, “the law”, under a layer of dust, with a gavel lying asleep on top. Nobody needed it.', 'Nothing moves but the dust.', 'Slow, slightly high push-in.', 'A desk in a pool of light on dark blue.', 'A dull thud, a faint creak, near silence.', 'Cut to a sunny garden fence on “Because”.') },
  { id: '6.7b2', start: T.b72,
    build(S) { const R = { F: farm(S, { time: 'day' }), ...people(S, { k: cast('kidA') }) }; railFence({ parent: S.scene, pos: [-6, 0, 4.5], len: 6, h: 0.78 }); R.h = new Bird({ kind: 'hen', parent: S.scene, colors: Bird.RUSSET, scale: 1.25 }); return R; },
    update(S, t, R) {
      R.F.update(t); dolly(S, [[-5.75, 1.25, 8.6], [-5.95, 0.92, 4.6], 28], [[-5.85, 1.2, 8.2], [-5.95, 0.92, 4.6], 28], tw(t, 0, S.dur)); S.stage.light([-0.4, 0.7, 0.6], [-6, 0.5, 4.8], 3);
      const k = R.k; k.reset(t).idle(t); put(k, -6.5, 4.95, 0.85); k.mood([[0, 'happy'], [0.5, 'laugh'], [1.2, 'pleased']], t); k.p.handL = [0.22, 0.24, 0.34]; k.talkAuto(t, t < 0.7 ? 1 : 0); k.lookAt([-5.5, 1.1, 4.9], 0.7); k.nod(t, 0.9, 1); k.apply();
      const h = R.h; h.reset(t).idle(t); put(h, -5.42, 4.95, -0.8, 0.0); h.p.y = 0.42; h.express('happy'); h.p.headTilt = 0.25 * bump(t, 0.1, 0.7); h.p.beak = t > 0.7 ? 0.6 * Math.abs(Math.sin(t * 13)) : 0; h.apply(); },
    sfx: [[0, 'birds', { dur: 1.5, gain: -9 }], [0.72, 'cluck', { gain: -5, pan: 0.2 }]],
    doc: D('A child and a russet hen on a hay bale by the garden fence, deep in conversation. No subtitles: it is between them.', 'The child talks and laughs, the hen tilts her head and answers.', 'Eye-level two-shot, gentle push-in.', 'Green paddock in morning sun.', 'Birdsong, one friendly cluck.', 'Dissolve in mood: cut to dusk on “small conversations”.') },
  { id: '6.7b3', start: T.b73,
    build(S) { const R = { F: farm(S, { time: 'dusk' }), cow: new Cow({ parent: S.scene }), ...people(S, { g: cast('grandpa', { hat: 'straw' }) }) }; S.stage.look({ lightCol: 0xffc890, shadeCol: 0x9a78b0 }); return R; },
    update(S, t, R) {
      R.F.update(t); dolly(S, [[-3.6, 1.55, 6.9], [-4.5, 1.12, 0.6], 31], [[-3.7, 1.5, 6.5], [-4.5, 1.14, 0.6], 31], tw(t, 0, S.dur)); S.stage.light([-0.75, 0.42, 0.62], [-4.5, 0.6, 0.6], 4);
      const c = R.cow; c.reset(t).idle(t); put(c, -3.75, 0.3, -0.5); c.express('content'); c.p.headYaw = -0.15 + 0.35 * bump(t, 0.5, 1.4); c.apply();
      const h = R.g; h.reset(t).idle(t); put(h, -5.45, 1.05, -0.3); h.mood([[0, 'pleased'], [1.0, 'happy']], t); h.gesture('behind'); if (t > 0.45 && t < 1.4) h.lookAt([-4.4, 1.4, 1.3], 0.6); else h.p.lookY = 0.25; h.nod(t, 0.95, 1); h.apply();
      ui.tint(S, '#ff7a2a', 0.13); S.ov.label({ text: 'small conversations', x: 960, y: 165, size: 84, t, t0: 0.2 });
    },
    sfx: [[0.1, 'cricket', { gain: -12 }], [0.6, 'cowbell', { gain: -12 }], [0.2, 'pop', { gain: -12 }]],
    doc: D('The farmer and the black-and-white cow stand side by side and watch the sun go down. Label: “small conversations”.', 'They glance at each other, he nods, and they go back to the view.', 'Quiet medium-wide two-shot, barely moving.', 'The farm at dusk, golden light on their faces.', 'One cricket, a soft bell.', 'Bright cut to the market.') },
  { id: '6.7c', start: T.c7,
    build(S) {
      const R = nature.park(S, { chess: false, bench: false, skyline: false }); nature.stall({ parent: S.scene, pos: [0, 0, 0], scale: [1.5, 1.12, 1.15], goods: false, sign: 'fresh & quiet', color: 0x3aa35c });
      card(S.scene, 3.3, 0.46, [0, 2.32, 0.35], (c, w, h) => { paper(c, w, h, '#fff6dc', '#e8753a'); txt(c, 'no opinions — guaranteed', w / 2, h * 0.53, h * 0.5, '#2a2d45', w * 0.9); }, { res: 1024 });
      [['tomato', -0.95], ['mush', -0.3], ['corn', 0.36], ['bean', 1.0]].forEach(([k, x]) => crateOf(S.scene, k, [x, 0.7, 0.06], 0)); crateOf(S.scene, 'carrot', [-1.62, 0, 0.75], 0.25); crateOf(S.scene, 'plum', [1.62, 0, 0.72], -0.25);
      Object.assign(R, people(S, { v: cast('maker'), f: cast('aunt') })); R.mu = group({ parent: S.scene }); mesh(geo.sphere(0.1, 18, 12), toon(0xc98a5a), { parent: R.mu, pos: [0, 0.07, 0], scale: [1, 0.72, 1] }); mesh(geo.cyl(0.04, 0.05, 0.12, 14), toon(0xfff6e4), { parent: R.mu }); return R;
    },
    update(S, t, R) {
      R.update(t); dolly(S, [[-0.5, 1.6, 6.2], [0.3, 1.22, 0], 32], [[0.25, 1.45, 5.5], [0.4, 1.24, 0], 32], tw(t, 0, S.dur, 0, 1, ease.out)); S.stage.light([-0.35, 0.72, 0.62], [0, 0.8, 0.3], 4);
      const v = R.v; v.reset(t).idle(t); put(v, -0.35, -0.62, 0.15, 0.3); v.mood([[0, 'grin'], [C7.never, 'proud']], t); v.pose([[0, 'armsWide'], [1.6, 'hips'], [C7.never, 'thumbsUp']], t); v.lookAt([1.6, 1.2, 1], 0.5); v.apply();
      const f = R.f, l = tw(t, 0.9, 1.4, 0, 1, ease.inOut); f.reset(t).idle(t); put(f, 2.2, 0.2, -0.5); f.mood([[0, 'pleased'], [1.2, 'suspicious'], [C7.never - 0.5, 'thinking'], [C7.never + 0.35, 'relieved']], t); f.apply(); const e = arr(f.headWorld(-0.45, 0.0, 0.3)), a = [1.75, 0.95, 0.6]; f.p.handWorldR = mv(a, e, l * (1 - tw(t, C7.never + 0.3, C7.never + 0.7))); f.p.headRoll = 0.14 * l; f.p.lookX = -0.6 * l; f.nod(t, C7.never + 0.4, 2); f.apply(); const q = f.handWorld('R'); R.mu.position.set(q.x, q.y + 0.06, q.z + 0.05);
    },
    sfx: [[0, 'whoosh', { gain: -7 }], [0, 'birds', { dur: 4.4, gain: -10 }], [0.2, 'cash', { gain: -11 }], [1.35, 'cricket', { gain: -9, pan: 0.5 }], [C7.never + 0.35, 'ding', { gain: -8 }]],
    doc: D('A market stall heaped with tomatoes, mushrooms, corn, beans, carrots and aubergines under a banner “no opinions — guaranteed”; every crate wears a sticker “never said a word”. A customer holds a mushroom to her ear to be sure.', 'The vendor beams with professional pride; the customer listens, thinks, and nods, relieved.', 'Wide shot gliding in to medium-wide.', 'A sunny green park.', 'Birds, a cash register, a cricket while she listens, a ding.', 'Cut to darkness on “Just”.') },
  { id: '6.7d', start: T.d7,
    build(S) { const R = darkLab(S); dim(S); stages.spotlight({ parent: S.scene, color: 0xfff0c0, from: [0, 4.4, 0.2], radius: 0.75, opacity: 0.26, poolOpacity: 0.45 }).aim(0, 0); glow(0xffd98a, 1.3, 0.5, { parent: S.scene, pos: [0, 0.85, -0.3] }); R.ph = phoneIn(R.m, { draw: (c, w, h) => tr.drawLive(c, w, h, { from: 'carrot', state: 'listening', t: 0 }) }); return R; },
    update(S, t, R) {
      dolly(S, [[0.6, 1.75, 5.3], [0, 0.98, -0.2], 31], [[0.1, 1.35, 3.95], [0, 0.98, -0.2], 31], tw(t, 0, S.dur, 0, 1, ease.inOut)); R.set.screen.draw((c, w, h) => { c.fillStyle = '#0d1228'; c.fillRect(0, 0, w, h); tr.drawWave(c, w * 0.1, h * 0.3, w * 0.8, h * 0.4, { kind: 'noise', amp: 0.08, phase: t * 160 }); });
      R.car.position.set(0.05, 0.82, 0); const m = R.m, ext = tw(t, D7.some - 0.15, D7.some + 0.35, 0, 1, ease.inOut); m.reset(t).idle(t, 0.4); put(m, -1.2, 0.12, 0.72); m.mood([[0, 'worried'], [D7.some, 'determined'], [D7.thr, 'scared']], t); m.p.handWorldR = mv([-0.95, 0.75, 0.6], [-0.62, 0.98, 0.6], ext); m.p.lean = 0.12 * ext; m.p.headYaw = -0.2 * tw(t, D7.thr, D7.thr + 0.3); m.lookAt([0, 0.85, 0.3], 0.5); m.p.sweat = tw(t, D7.carrot, D7.carrot + 0.3); m.apply();
      for (const [k, x, z, yaw, g] of [['a', -0.42, -1.25, 0.2, 'plead'], ['c', 0.62, -1.15, -0.25, 'cheeks'], ['b', 1.45, 0.05, -0.95, 'hugSelf']]) { const h = R[k]; h.reset(t).idle(t, 0.5); put(h, x, z, yaw); h.mood([[0, 'worried'], [D7.thr, 'scared']], t); h.gesture(g); h.lookAt([0, 0.85, 0], 0.7); h.p.bounce += 0.004 * Math.sin(t * 40 + x); h.p.lean = 0.1; h.apply(); }
      tr.listen(S, t, { at: [0.02, 0.84, 0], r: 135, t0: D7.carrot - 0.1 }); tr.chip(S, t, { from: 'carrot', state: 'listening', x: 960, y: 170, size: 44, t0: D7.carrot + 0.15 });
    },
    sfx: [[0, 'clunk', { gain: -6 }], [0.4, 'heartbeat', { n: 4 }], [D7.some, 'swish', { gain: -9 }], [D7.carrot - 0.1, 'tr_listen'], [D7.thr + 0.2, 'gulp', { gain: -7, pan: -0.4 }], [D7.thr + 0.3, 'tr_think', { dur: 0.8, gain: -4 }]],
    doc: D('The lab, lights down. A single carrot lies on a cushioned pedestal in a spotlight, ringed by scientists. Mango holds the phone out at arm’s length; mint brackets lock on. Chip: “carrot · listening…”.', 'Everybody holds their breath: hands on cheeks, hands clasped, Mango sweating and leaning as far away as his arm allows.', 'Slow, tense push-in from wide to medium.', 'Darkened laboratory, one spotlight.', 'A switch, a heartbeat, the listening tone, a gulp.', 'Cut to the phone on “The translator”.') },
  { id: '6.7e', start: T.e7,
    build(S) { const R = darkLab(S); dim(S); stages.spotlight({ parent: S.scene, color: 0xfff0c0, from: [0, 4.4, 0.2], radius: 0.75, opacity: 0.26, poolOpacity: 0.45 }).aim(0, 0); glow(0xffd98a, 1.3, 0.5, { parent: S.scene, pos: [0, 0.85, -0.3] }); R.m.root.visible = false; R.card = ui.holo(S, { w: 0.62, h: 1.08, res: 440, pos: [-0.52, 1.0, 1.35], rot: [0, 0.18, 0], draw: () => {} }); mesh(geo.rbox(0.7, 1.18, 0.06, 0.06), toon(0x23263f), { parent: S.scene, pos: [-0.532, 1.0, 1.3], rot: [0, 0.18, 0] }); const g = R.th = group({ parent: S.scene, pos: [-0.9, 0.72, 1.4] }); mesh(geo.capsule(0.06, 0.2), toon(0xff9a2e), { parent: g, pos: [0.1, 0, 0.03], rot: [0, 0, -1.1] }); mesh(geo.sphere(0.16), toon(0xff9a2e), { parent: g, pos: [-0.07, -0.13, -0.02] }); mesh(geo.capsule(0.15, 0.6), toon(0x18b7a6), { parent: g, pos: [-0.24, -0.52, -0.06], rot: [0, 0, -0.35] }); return R; },
    update(S, t, R) {
      dolly(S, [[0.1, 1.15, 4.05], [0.05, 0.98, 0.4], 29], [[0.08, 1.12, 3.75], [0.07, 0.98, 0.4], 29], tw(t, 0, S.dur)); R.car.position.set(0.55, 0.82, 0); R.ped.position.x = 0.5; const non = t > E7.not - 0.1;
      R.card.draw((c, w, h) => tr.drawLive(c, w, h, { from: 'carrot', state: non ? 'nothing' : 'listening', t }), t);
      for (const [k, x, z, yaw] of [['c', 1.05, -1.15, -0.3], ['a', -0.15, -1.35, 0.3]]) { const h = R[k]; h.reset(t).idle(t, 0.5); put(h, x + 0.1, z, yaw); h.mood([[0, 'scared'], [E7.not, 'surprise']], t); h.gesture(k === 'c' ? 'cheeks' : 'plead'); h.lookAt([0.5, 0.85, 0], 0.7); h.apply(); } const b = R.b; b.reset(t).idle(t, 0.5); put(b, 1.95, -0.3, -0.9); b.mood([[0, 'scared'], [E7.not, 'surprise']], t); b.gesture('hugSelf'); b.lookAt([0.5, 0.85, 0], 0.7); b.apply();
      const p = S.stage.project([0.57, 1.0, 0]); tr.chip(S, t, { state: 'nothing', x: p[0], y: p[1] - 70, size: 50, t0: E7.not - 0.05 });
    },
    sfx: [[0, 'heartbeat', { n: 2 }], [0.1, 'tr_think', { dur: 1.3, gain: -3 }], [E7.not - 0.05, 'tr_none', { gain: 2 }], [E7.not - 0.05, 'music_stop', { dur: 0.7 }]],
    doc: D('The phone in the foreground is still listening to the carrot. Then the screen gives up: “(nothing)”. A grey chip with the same verdict pops up over the carrot.', 'Three frightened faces behind the pedestal wait, then widen.', 'Over-the-shoulder close-up of the phone, carrot in the light beyond.', 'Darkened laboratory.', 'Heartbeat, ticking translator, one hollow blip, silence.', 'Smash cut to the lights coming on.') },
  { id: '6.7f', start: T.f7, end: END_T,
    build(S) { const R = darkLab(S); S.stage.light([-0.35, 0.82, 0.48], [0, 0.5, 0], 4); Object.assign(R, people(S, { g: cast('gary', { hat: undefined, outfit: 'labcoat', top: 0xf4f6fa }) })); R.conf = F.confetti({ parent: S.scene, pos: [0, 1.5, 0.2], n: 50 }); R.fan = props.folder({ parent: S.scene }); return R; },
    update(S, t, R) {
      dolly(S, [[0.25, 1.6, 5.5], [0.02, 0.95, -0.2], 32], [[0.02, 1.42, 4.75], [0, 1.0, -0.2], 32], tw(t, 0, S.dur, 0, 1, ease.out)); const B = F7.bite, C = F7.cheer, gasp = t >= B + 0.06 && t < C, ch = t >= C, hop = (i) => (ch ? 0.09 * Math.abs(Math.sin((t - C) * 8 + i)) : 0);
      const m = R.m, up = tw(t, B - 0.45, B - 0.1, 0, 1, ease.inOut), dn = tw(t, B + 0.1, B + 0.45); m.reset(t).idle(t); put(m, 0, 0.72, 0.05); m.mood([[0, 'relieved'], [B - 0.5, 'hopeful'], [B - 0.02, 'pleased'], [B + 0.3, 'awkward'], [C + 0.05, 'grin']], t); m.apply(); const mo = arr(m.headWorld(-0.12, -0.17, 0.45)), hd = [-0.3, 0.72, 1.12]; const hw = mv(mv(hd, [mo[0] - 0.13, mo[1] - 0.06, mo[2] + 0.02], up), [-0.5, 0.78, 1.1], dn); m.p.handWorldR = hw; m.p.gripR = 'fist'; if (ch) { m.p.handL = [0.42, 0.75, 0.1]; m.p.gripL = 'fist'; } const wide = bump(t, B - 0.22, 0.26); if (wide > 0) { m.p.open = Math.max(m.p.open, 0.9 * wide); m.p.smile *= 1 - wide; } if (t > B && t < C + 0.6) { m.p.open = Math.max(m.p.open, 0.16 * Math.abs(Math.sin((t - B) * 11))); } if (gasp) m.p.lookX = 0.8 * Math.sin((t - B) * 7); m.p.bounce += hop(0) * 0.6; m.apply();
      const h2 = m.handWorld('R'); R.car.position.set(h2.x + 0.07, h2.y + 0.04, h2.z + 0.07); R.car.rotation.set(0, 0.2, lerp(0.15, 0.35, dn)); R.car.scale.set(t > B ? 1.3 : 1.9, 1.9, 1.9);
      // relief: a hug on the left, a slide down the bench on the right, a faint being fanned
      const face1 = [[0, 'relieved'], [0.6, 'cry'], [B + 0.06, 'shock'], [C, 'laugh']];
      for (const [k, x, yaw] of [['a', -1.72, 0.75], ['c', -1.12, -0.75]]) { const h = R[k], ap = gasp || ch ? 0.12 : 0; h.reset(t).idle(t); put(h, x + (k === 'a' ? -ap : ap * 0.4), -0.15, gasp || ch ? 0.3 : yaw); h.mood(face1, t); if (t < B) { const s = k === 'a' ? 1 : -1; h.p.handL = [s > 0 ? 0.3 : 0.24, 0.2, 0.46]; h.p.handR = [s > 0 ? -0.24 : -0.3, 0.2, 0.46]; h.p.sway = 0; h.p.rollZ = 0.05 * Math.sin(t * 7) * s; h.p.tears = t > 0.5 ? 0.6 : 0; } else h.gesture(gasp ? 'cheeks' : 'cheer'); if (gasp) h.lookAt([0, 1.1, 0.8], 0.7); h.p.bounce += hop(k === 'a' ? 1 : 2); h.apply(); }
      const b = R.b, sl = tw(t, 0.1, 0.85, 0, 1, ease.in), ri = tw(t, C, C + 0.35, 0, 1, ease.outBack); b.reset(t).idle(t); put(b, 2.2, -1.3, -0.35); b.mood([[0, 'relieved'], [0.8, 'exhausted'], [B + 0.06, 'shock'], [C, 'laugh']], t); if (sl > 0) b.sit(lerp(0.42, 0.14, sl * (1 - ri))); if (t < 0.12 || ri > 0.5) { b.p.y = 0; b.reset(t).idle(t); put(b, 2.2, -1.2, -0.35); b.mood([[0, 'relieved'], [C, 'laugh']], t); } if (ri > 0.5) b.gesture('cheer'); if (gasp) b.lookAt([0, 1.1, 0.8], 0.6); b.p.bounce += hop(3); b.apply();
      const g = R.g; g.reset(t).idle(t); put(g, 1.12, 0.2, 0.3); g.mood([[0, 'relieved'], [B + 0.06, 'shock'], [C, 'grin']], t); if (t < B) g.p.handR = [-0.42, 0.26, 0.36]; else g.gesture(gasp ? 'cheeks' : 'cheer'); g.lookAt(gasp ? [0, 1.1, 0.8] : [0.2, 1.2, 1.5], 0.5); g.p.bounce += hop(4); g.apply(); const gp = g.handWorld('R'); R.fan.position.set(gp.x, gp.y + 0.12, gp.z + 0.05); R.fan.rotation.set(0, 0.5 + 0.7 * Math.sin(t * 16), 0.2); R.fan.visible = t < B;
      R.conf.update(t - C); if (gasp) ui.tint(S, '#141a33', 0.22 * bump(t, B, C - B + 0.05));
    },
    sfx: [[0, 'clunk', { gain: -9 }], [F7.relief, 'crowd_cheer', { gain: -7 }], [0.5, 'balloon', { gain: -13 }], [0.8, 'slide', { gain: -10, pan: 0.5 }], [F7.bite, 'crunch', { gain: 2 }], [F7.bite + 0.08, 'crowd_gasp'], [F7.cheer, 'crowd_cheer'], [F7.cheer, 'confetti', { gain: -5 }]],
    doc: D('Lights on, and the room collapses in relief: two scientists hug and weep, one slides down the wall, one fans himself with a folder. Mango takes a loud bite of the carrot. Everyone gasps. Nothing happens. Everyone cheers.', 'Relief, tears, frozen horror with hands on cheeks, then jumping joy; Mango chews guiltily in between.', 'Wide shot, slow push-in towards Mango.', 'The bright laboratory, empty pedestal behind Mango.', 'Cheer, slide whistle, one enormous crunch, a gasp, silence, cheer and confetti.', 'Hard cut to the next chapter beat.') },
];

export const shots = [...s64, ...s65, ...s66, ...s67];
export const END = END_T;
