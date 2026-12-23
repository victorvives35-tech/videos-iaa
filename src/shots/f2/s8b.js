// SECTION 8 (second half) · beats 8.5 – 8.8 + the outro card
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, glow, V3 } from '../../engine/core.js';
import { at, bs, TL } from '../../engine/timeline2.js';
import { cast, extra } from '../../engine/cast.js';
import { Dog, Cat } from '../../engine/animals.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as city from '../../engine/city.js';
import * as nature from '../../engine/nature.js';
import * as props from '../../engine/props.js';
import * as K from '../../engine/petkit.js';
import * as sea from '../../engine/sea.js';

const PI = Math.PI, TAU = PI * 2, FONT = 'Inter, sans-serif', MINT = '#63f5e1', INK = '#2a2440', SUN = '#ffd45c', SKY = '#8fdcff';
const v = (p) => (Array.isArray(p) ? p : [p.x, p.y, p.z]);
const D = (visual, acting, camera, env, audio, transition) => ({ visual, acting, camera, env, audio, transition });
const push = (S, t, e = ease.inOut) => tw(t, 0, S.dur, 0, 1, e);
const mix3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
const pill = (S, t, t0 = -2, t1) => tr.fact(S, t, { kind: 'real', corner: 'tr', t0, t1 });

// ═════════ helpers ═════════
const older = () => cast('mango', { acc: ['scarf'] });
/** on his knees: hips down, shins folded back, feet still on the floor */
function kneel(h, k = 1) { const p = h.p, q = 0.17 * k; p.y -= q; for (const [s, x] of [['L', 1], ['R', -1]]) { p['foot' + s] = [x * 0.15, q + 0.05 * k, lerp(0.02, -0.26, k)]; p['footPitch' + s] = 1.0 * k; } }
/** THE look: inner eyebrows up, big eyes from below. k 0..1 */
function eyebrows(d, k, extraLift = 0) { const p = d.p; p.browRot = lerp(p.browRot, -0.62, k); p.browY += 0.022 * k + extraLift; p.pupil = lerp(p.pupil, 1.22, k); p.lidU = lerp(p.lidU, 0.03, k); p.lidD = lerp(p.lidD, 0.05, k); p.ears = lerp(p.ears, -0.35, k); p.xPitch += 0.1 * k; p.xLookY += 0.3 * k; }

/** a low sideboard with one real drawer; the goldfish lives on it */
function sideboard(parent, pos, rot = 0) {
  const g = group({ parent, pos, rot: [0, rot, 0] }), w = toon(0x3f7f86), wd = toon(0x336a72), top = toon(0xf3d9ae), gold = toon(0xffc83d);
  mesh(geo.rbox(1.4, 0.05, 0.46, 0.02), top, { parent: g, pos: [0, 0.645, 0] });
  mesh(geo.rbox(1.34, 0.32, 0.42, 0.03), w, { parent: g, pos: [0, 0.25, 0] });
  mesh(geo.box(1.34, 0.22, 0.03), wd, { parent: g, pos: [0, 0.51, -0.195] });
  for (const x of [-0.655, 0, 0.655]) mesh(geo.box(0.03, 0.22, 0.42), w, { parent: g, pos: [x, 0.51, 0] });
  for (const x of [-0.6, 0.6]) mesh(geo.cyl(0.03, 0.025, 0.1, 10), top, { parent: g, pos: [x, 0.05, 0.14] });
  for (const s of [-1, 1]) { mesh(geo.rbox(0.6, 0.24, 0.02, 0.01), wd, { parent: g, pos: [s * 0.325, 0.25, 0.215] }); mesh(geo.sphere(0.022, 10, 8), gold, { parent: g, pos: [s * 0.1, 0.27, 0.235] }); }
  const drawer = (x) => { const d = group({ parent: g, pos: [x, 0.51, 0] });
    mesh(geo.rbox(0.6, 0.19, 0.03, 0.012), wd, { parent: d, pos: [0, 0, 0.215] }); mesh(geo.box(0.56, 0.02, 0.36), top, { parent: d, pos: [0, -0.08, 0.02] });
    for (const s of [-1, 1]) mesh(geo.box(0.02, 0.13, 0.36), top, { parent: d, pos: [s * 0.27, -0.02, 0.02] }); mesh(geo.sphere(0.026, 10, 8), gold, { parent: d, pos: [0, 0, 0.245] }); return d; };
  const A = drawer(-0.325); drawer(0.325);
  const bowl = sea.fishbowl({ parent: g, pos: [0.38, 0.67, 0], r: 0.19 }), fish = new sea.Goldfish({ parent: g });
  return { root: g, setDrawer(k) { A.position.z = 0.3 * k; }, drawer: A,
    fish(t, mood = 'judging') { const a = bowl.anchors.fish; fish.reset(t); fish.p.x = 0.38 + a[0] + 0.03 * Math.sin(t * 0.7); fish.p.y = 0.67 + a[1]; fish.p.z = a[2]; fish.p.yaw = 0.5 * Math.sin(t * 0.5) - 0.3; fish.idle(t).express(mood); fish.apply(); } };
}
/** the living room without its TV and coffee table: sideboard and goldfish on the right */
function home(S, time, sx = 1.75) {
  const set = rooms.livingRoom(S, { time, pizza: 0 }); set.tvGroup.visible = false; set.table.visible = false; if (set.tvLight) set.tvLight.visible = false;
  set.sofa.updateMatrixWorld(true);
  return { set, side: sideboard(S.scene, [sx, 0, -1.55]) };
}
function panel(parent, w, h, px, draw, pos, rot, dynamic) {
  const tex = canvasTex(px, Math.round(px * h / w), draw, { dynamic: !!dynamic });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: tex.tex, flat: 1, rim: 0 }), { parent, pos, rot: rot || [0, 0, 0], cast: false });
  return { m, redraw: tex.redraw };
}
function notebook(parent) {
  const g = group({ parent });
  mesh(geo.rbox(0.44, 0.34, 0.03, 0.012), toon(0xf26a5a), { parent: g }); mesh(geo.box(0.42, 0.32, 0.02), toon(0xfff8ea), { parent: g, pos: [0, 0, -0.022] });
  panel(g, 0.4, 0.3, 480, (c, w, h) => { c.fillStyle = '#f26a5a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff8ea'; c.beginPath(); c.roundRect(26, 40, w - 52, h - 80, 22); c.fill(); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 104px ${FONT}`; c.fillText('dog —', w / 2, h * 0.34); c.font = `900 88px ${FONT}`; c.fillText('lesson 1', w / 2, h * 0.65); }, [0, 0, 0.017]);
  return g;
}
function pencil(parent) { const g = group({ parent }); mesh(geo.cyl(0.016, 0.016, 0.2, 8), toon(0xffc83d), { parent: g }); mesh(geo.cone(0.016, 0.04), toon(0x3a2a30), { parent: g, pos: [0, 0.12, 0] }); mesh(geo.cyl(0.017, 0.017, 0.03, 8), toon(0xff8f9c), { parent: g, pos: [0, -0.11, 0] }); return g; }

// ── flashcards: paper cards on the left third; the meaning is written on by hand
const stroke = (c, w, col, f) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); f(); c.stroke(); };
const ART = {
  wag(c, x, y, r) { tr.drawSpecies(c, 'dog', x, y + r * 0.1, r * 0.95, INK); for (const s of [-1, 1]) for (const q of [0.66, 0.84]) stroke(c, r * 0.07, INK, () => c.arc(x, y, r * q, s > 0 ? -0.5 : PI - 0.35, s > 0 ? 0.35 : PI + 0.5)); },
  yawn(c, x, y, r) { for (const s of [-1, 1]) { c.fillStyle = INK; c.save(); c.translate(x + s * r * 0.62, y - r * 0.12); c.rotate(-s * 0.35); c.beginPath(); c.ellipse(0, 0, r * 0.17, r * 0.4, 0, 0, TAU); c.fill(); c.restore(); stroke(c, r * 0.08, INK, () => c.arc(x + s * r * 0.26, y - r * 0.36, r * 0.15, 0.15 * PI, 0.85 * PI)); }
    c.fillStyle = INK; c.beginPath(); c.ellipse(x, y + r * 0.3, r * 0.3, r * 0.4, 0, 0, TAU); c.fill(); c.fillStyle = '#ff8f9c'; c.beginPath(); c.ellipse(x, y + r * 0.5, r * 0.18, r * 0.17, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(x, y - r * 0.12, r * 0.13, r * 0.09, 0, 0, TAU); c.fill(); },
  stare(c, x, y, r) { for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x + s * r * 0.4, y, r * 0.36, 0, TAU); c.fill(); stroke(c, r * 0.07, INK, () => c.arc(x + s * r * 0.4, y, r * 0.36, 0, TAU)); c.fillStyle = INK; c.beginPath(); c.arc(x + s * r * 0.4, y, r * 0.23, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + s * r * 0.4 + r * 0.08, y - r * 0.09, r * 0.07, 0, TAU); c.fill(); } },
  guilt(c, x, y, r) { for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x + s * r * 0.4, y + r * 0.1, r * 0.34, 0, TAU); c.fill(); stroke(c, r * 0.07, INK, () => c.arc(x + s * r * 0.4, y + r * 0.1, r * 0.34, 0, TAU)); c.fillStyle = INK; c.beginPath(); c.arc(x + s * r * 0.4 + r * 0.12, y - r * 0.04, r * 0.18, 0, TAU); c.fill(); stroke(c, r * 0.11, INK, () => { c.moveTo(x + s * r * 0.62, y - r * 0.33); c.lineTo(x + s * r * 0.2, y - r * 0.55); }); } },
  blank(c, x, y, r) { c.fillStyle = '#fffdf5'; c.beginPath(); c.arc(x, y, r - 3, 0, TAU); c.fill(); c.setLineDash([16, 16]); stroke(c, 6, '#b9afc4', () => c.arc(x, y, r * 0.72, 0, TAU)); c.setLineDash([]); },
};
const card = (title, n, art) => canvasTex(520, 780, (c, w, h) => tr.drawFlashcard(c, w, h, { title, sub: '', n, draw: ART[art] }), {}).canvas;
/** draw one card: slides in from the left at t0, its note writes on at tw0 */
function showCard(S, t, img, { t0 = -1, t1 = 1e9, x = 320, y = 620, note, tw0 = 0, rot = -0.045, w = 400 }) {
  const k = ease.outBack(clamp((t - t0) / 0.32)), o = ease.in(clamp((t - t1) / 0.25)); if (t < t0 || o >= 1) return;
  S.ov.add((c) => { const h = w * 1.5; c.save(); c.translate(x - 640 * (1 - k) - 80 * o, y + 1000 * o); c.rotate(rot - 0.25 * (1 - k) - 0.3 * o);
    c.shadowColor = 'rgba(20,10,40,0.4)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = '#fff8ea'; c.beginPath(); c.roundRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 36); c.fill(); c.shadowColor = 'transparent';
    c.drawImage(img, -w / 2, -h / 2, w, h);
    if (note) { let s = 50; c.font = `italic 900 ${s}px ${FONT}`; const m = c.measureText(note).width; if (m > w - 64) { s *= (w - 64) / m; c.font = `italic 900 ${s}px ${FONT}`; } const nw = Math.min(m, w - 64), q = clamp((t - tw0) / 0.5);
      c.translate(0, h * 0.33); c.rotate(-0.03); c.beginPath(); c.rect(-nw / 2 - 12, -60, (nw + 24) * q, 120); c.clip(); c.fillStyle = '#d8432f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(note, 0, 0); stroke(c, 5, '#d8432f', () => { c.moveTo(-nw / 2, s * 0.72); c.quadraticCurveTo(0, s * 0.95, nw / 2, s * 0.66); }); }
    c.restore(); });
}

// ── silhouettes (the glass door, the lit windows of the last shot)
function dogSil(c, x, y, s, wag, col) {       // sitting, facing us; (x, y) = floor under it, s = height
  c.fillStyle = col; const e = (a, b, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x + a * s, y - b * s, rx * s, ry * s, r, 0, TAU); c.fill(); };
  stroke(c, 0.085 * s, col, () => { c.moveTo(x + 0.14 * s, y - 0.1 * s); c.quadraticCurveTo(x + 0.36 * s, y - 0.1 * s, x + (0.38 + 0.16 * wag) * s, y - (0.42 - 0.07 * Math.abs(wag)) * s); });
  e(0, 0.24, 0.22, 0.27); e(0, 0.42, 0.15, 0.2); e(0, 0.76, 0.225, 0.215); e(-0.25, 0.72, 0.07, 0.18, 0.25); e(0.25, 0.72, 0.07, 0.18, -0.25); e(-0.1, 0.03, 0.1, 0.05); e(0.1, 0.03, 0.1, 0.05);
}
function catSil(c, x, y, s, col, tail = 0) {
  c.fillStyle = col; const e = (a, b, rx, ry) => { c.beginPath(); c.ellipse(x + a * s, y - b * s, rx * s, ry * s, 0, 0, TAU); c.fill(); };
  e(0, 0.27, 0.22, 0.29); e(0, 0.7, 0.2, 0.17); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(x + q * 0.19 * s, y - 0.72 * s); c.lineTo(x + q * 0.18 * s, y - 1.0 * s); c.lineTo(x + q * 0.03 * s, y - 0.84 * s); c.fill(); }
  stroke(c, 0.07 * s, col, () => { c.moveTo(x + 0.15 * s, y - 0.05 * s); c.quadraticCurveTo(x + 0.45 * s, y, x + (0.4 + 0.06 * tail) * s, y - 0.4 * s); });
}
function manSil(c, x, y, s, col, lean = 0) { c.fillStyle = col; c.save(); c.translate(x, y); c.rotate(lean); c.beginPath(); c.roundRect(-0.27 * s, -0.55 * s, 0.54 * s, 0.7 * s, 0.2 * s); c.fill(); c.beginPath(); c.arc(0, -0.74 * s, 0.25 * s, 0, TAU); c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 0.21 * s, -0.93 * s, 0.075 * s, 0, TAU); c.fill(); } c.restore(); }

// ═════════ 8.5 — learn five of his ═════════
const T85a = bs('8.5') - 0.3, T85b = at('8.5', 'You') - 0.12, T85c = at('8.5', 'already') - 0.1, T85d = at('8.5', 'The slow') - 0.35, T85e = at('8.5', 'The yawn') - 0.14, T85f = at('8.5', 'The look') - 0.14, T85g = at('8.5', 'and the look') - 0.12;
const T86a = bs('8.6') - 0.14;
const A = { best: at('8.5', 'best') - T85a };
const B = { wait: at('8.5', 'wait') - T85b, app: at('8.5', 'app.') - T85b }; B.drop = B.app + 0.12; B.shut = B.drop + 0.42;
const C = { n: at('8.5', 'eighty-nine') - T85c, words: at('8.5', 'words.') - T85c, you: at('8.5', 'You', 2) - T85c, five: at('8.5', 'five') - T85c }; C.lick = C.you - 0.25; C.card = C.five;
const E = { yawn: at('8.5', 'yawn') - T85e, not: at('8.5', "isn't") - T85e, sl: at('8.5', 'sleepy.') - T85e };
const F = { walk: at('8.5', '"walk"...') - T85f };
const G = { ate: at('8.5', '"I') - T85g, some: at('8.5', 'something."') - T85g }; G.tick = G.some + 0.35; G.turn = G.some + 0.72;

const s85 = [
  { id: '8.5a', start: T85a, end: T85b,
    build(S) {
      const R = home(S, 'day'); R.dog = new Dog({ parent: S.scene }); R.cat = new Cat({ parent: S.scene });
      const sun = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.filter = 'blur(3px)'; c.fillStyle = 'rgba(255,238,170,1)'; for (const [x, y] of [[0.08, 0.08], [0.53, 0.08], [0.08, 0.53], [0.53, 0.53]]) c.fillRect(x * w, y * h, 0.39 * w, 0.39 * h); });
      const g = group({ parent: S.scene, pos: [0.35, 0.05, 1.0], rot: [0, 0.32, 0] }); mesh(geo.plane(2.3, 1.5), toon(0xffffff, { map: sun.tex, flat: 1, rim: 0, transparent: true, opacity: 0.62 }), { parent: g, rot: [-PI / 2, 0, 0], cast: false });
      glow(0xffe6a0, 3.4, 0.28, { parent: S.scene, pos: [0.35, 0.5, 0.9] }); return R; },
    update(S, t, R) {
      const p = push(S, t, ease.out); S.stage.cam([0.75 - 0.15 * p, 1.75 - 0.25 * p, 4.9 - 0.75 * p], [0.3, 0.5, 0.45], 31); R.side.fish(t);
      const d = R.dog, roll = tw(t, A.best, A.best + 0.55, 0, 1, ease.inOut), up = tw(t, 0.75, 1.1, 0, 1, ease.inOut); d.reset(t).idle(t); d.p.x = 0.3; d.p.z = 1.0; d.p.yaw = 0.75; d.p.lie = 1; d.p.headDrop = 1 - up; d.mood([[0, 'sleepy'], [0.8, 'happy'], [A.best, 'excited']], t);
      d.p.headDrop *= 1 - roll; d.p.belly = roll; d.p.tail = lerp(up * 0.8, 1.2, roll); if (roll > 0) { const w = Math.sin(t * 9) * roll; d.p.sway += 0.13 * w; d.p.pawFL = [0, 0.03 * w, 0]; d.p.pawFR = [0, -0.03 * w, 0]; d.p.pawHL = [0, 0.05 * Math.sin(t * 11) * roll, 0]; d.p.lookX = -0.3; } d.apply();
      const c = R.cat, sf = R.set.sofa; const q = sf.localToWorld(V3(-0.1, 0.44, 0.1)); c.reset(t).idle(t); c.p.x = q.x; c.p.y = q.y; c.p.z = q.z; c.p.yaw = 0.65; c.p.loaf = 1; c.mood([[0, 'pleased'], [A.best + 0.6, 'judging']], t); c.p.headYaw = 0.35 * tw(t, A.best + 0.4, A.best + 0.7, 0, 1); c.apply();
      pill(S, t, 0.35);
    },
    sfx: [[0, 'birds', { dur: 4, gain: -8 }], [0.35, 'pop', { gain: -8, pan: 0.6 }], [0.9, 'tail_thump', { n: 2, gain: -9 }], [A.best + 0.1, 'swish', { gain: -9 }], [A.best + 0.6, 'pant', { dur: 1.4, gain: -7 }]],
    doc: D('Morning sun falls through the window onto the living-room floor; Biscuit lies stretched in the patch of light and rolls over for a wriggle. The pill “real today” appears.', 'Biscuit wakes, lifts his head, then rolls onto his back in pure delight; Duchess opens one eye at him from the sofa.', 'High wide shot, slow push-in and down.', 'Living room in the morning: green sofa, sideboard with the goldfish bowl.', 'Birdsong, soft tail thumps, happy panting; warm sparse music.', 'Hard cut on “You”.') },

  { id: '8.5b', start: T85b, end: T85c,
    build(S) { const R = home(S, 'day'); R.m = older(); S.scene.add(R.m.root);
      R.ph = props.phone({ parent: S.scene, scale: 1.75, draw: (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); tr.drawAppIcon(c, w / 2, h * 0.29, w * 0.58); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 44px ${FONT}`; ['coming:', 'someday.', 'maybe.'].forEach((s, i) => { c.fillStyle = i ? '#fff' : MINT; c.fillText(s, w / 2, h * (0.62 + 0.115 * i)); }); } }); return R; },
    update(S, t, R) {
      const p = push(S, t, ease.out); S.stage.cam([1.15, 1.22, 3.15 - 0.15 * p], [1.2, 0.86, -0.9], 27); R.side.fish(t);
      const m = R.m, down = tw(t, B.wait + 0.25, B.drop, 0, 1, ease.inOut), gone = t > B.drop, back = tw(t, B.drop + 0.05, B.drop + 0.2, 0, 1), sh = tw(t, B.shut - 0.17, B.shut, 0, 1, ease.in);
      const open = tw(t, B.wait, B.wait + 0.25, 0, 1, ease.out) * (1 - sh); R.side.setDrawer(open);
      m.reset(t).idle(t, 0.6); m.p.x = 0.72; m.p.z = -0.72; m.p.yaw = 0.35; m.mood([[0, 'thinking'], [0.5, 'deadpan'], [B.wait, 'relieved'], [B.shut, 'pleased']], t);
      const up = [1.32, 0.98, -0.42], dr = [1.38, 0.72, -0.98], hand = mix3(up, dr, down); if (gone) hand[1] += 0.05; hand[1] += 0.18 * Math.sin(down * PI);
      m.p.handWorldL = gone ? [1.38, 0.62 + 0.04 * back, lerp(-0.72, -1.2, sh) + 0.12] : hand; m.p.handR = [-0.42, 0.16 + 0.14 * bump(t, 0.5, 0.7), 0.16];
      m.p.bounce += 0.045 * bump(t, 0.5, 0.65); m.p.headRoll += 0.16 * bump(t, 0.5, 0.75); m.p.lookX = kf(t, [[0, 0.8], [B.wait, 0.8], [B.wait + 0.2, 0.7], [B.shut + 0.05, 0.6], [B.shut + 0.25, 0]]); m.p.lookY = kf(t, [[0, -0.1], [B.wait, -0.1], [B.wait + 0.2, -0.7], [B.shut + 0.05, -0.6], [B.shut + 0.25, 0]]); m.p.headYaw = 0.25 * (1 - tw(t, B.shut, B.shut + 0.25)); m.apply();
      const q = m.handWorld('L'), r = R.ph.root; if (!gone) { r.position.set(q.x, q.y + 0.2 - 0.12 * down, q.z + 0.09); r.rotation.set(-0.05 - 1.3 * down, -0.1, 0.04); r.visible = true; } else { r.position.set(1.43, 0.47, -1.45 + 0.3 * open); r.rotation.set(-PI / 2, 0, 0); r.visible = open > 0.15; }
      pill(S, t);
    },
    sfx: [[0, 'swish', { gain: -9 }], [B.wait, 'creak', { gain: -14, dur: 0.3 }], [B.drop, 'pat', { gain: -5 }], [B.shut - 0.05, 'door_close', { gain: -9 }]],
    doc: D('Mango looks at the phone – the translator icon and “coming: someday. maybe.” – and puts it away in a drawer.', 'A thoughtful look, a small shrug, then he drops the phone in and pushes the drawer shut, relieved.', 'Medium close-up, gentle push-in.', 'The sideboard beside the window; the goldfish watches.', 'A pat, a soft wooden drawer close.', 'Hard cut on “already”.') },

  { id: '8.5c', start: T85c, end: T85d,
    build(S) { const R = home(S, 'day'); R.m = older(); S.scene.add(R.m.root); R.dog = new Dog({ parent: S.scene }); R.nb = notebook(S.scene); R.pen = pencil(S.scene); R.card = card('slow wag', '1/5', 'wag');
      mesh(geo.cyl(0.3, 0.27, 0.3, 28), toon(0xf4b942), { parent: S.scene, pos: [0.05, 0.15, 0.75] }); return R; },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([0.25 + 0.1 * p, 1.35, 5.3 - 0.45 * p], [0.3, 1.0, 0.3], 30); R.side.fish(t);
      const m = R.m, d = R.dog, li = bump(t, C.lick, 0.75), look = clamp((t - C.card) / 0.2);
      m.reset(t).idle(t, 0.6); rooms.sitAt(m, [0.05, 0.32, 0.85], { yaw: 0.35 }); m.mood([[0, 'neutral'], [C.n, 'surprise'], [C.words, 'sheepish'], [C.lick, 'determined'], [C.card + 0.2, 'hopeful']], t);
      const nb = [0.23, 0.7, 1.32]; m.p.handWorldL = [nb[0] + 0.2, nb[1] - 0.08, nb[2]]; m.p.handWorldR = [-0.32, 0.78, 1.2];
      m.p.headYaw = kf(t, [[0, 0.35], [C.n, 0.35], [C.words, 0.1], [C.card, 0.1], [C.card + 0.3, -0.5]]); m.p.lookX = kf(t, [[0, 0.7], [C.n + 0.1, 0.4], [C.words, 0], [C.card, 0], [C.card + 0.15, -0.9]]); m.p.lookY = kf(t, [[0, 0], [C.n, 0.5], [C.words, 0.5], [C.words + 0.2, -0.5], [C.card, -0.3], [C.card + 0.2, -0.2]]); m.apply();
      if (li > 0) { const q = m.headWorld(-0.09, -0.2, 0.4); m.p.handWorldR = mix3([-0.32, 0.78, 1.2], [q.x - 0.05, q.y - 0.16, q.z + 0.03], ease.inOut(clamp(li * 1.4))); m.p.open = Math.max(m.p.open, 0.35 * li); m.apply(); }
      R.nb.position.set(nb[0], nb[1] + 0.05, nb[2]); R.nb.rotation.set(-0.12, 0.12, 0.05); const h = m.handWorld('R'); R.pen.position.set(h.x + 0.02, h.y + 0.07, h.z + 0.05); R.pen.rotation.set(-0.1, 0, lerp(-0.45, -0.15, li));
      d.reset(t).idle(t); d.p.x = 1.35; d.p.z = 0.75; d.p.yaw = -0.45; d.p.sit = 1; d.mood([[0, 'happy'], [C.n - 0.1, 'proud'], [C.you, 'happy'], [C.card, 'excited']], t); d.p.headYaw = -0.25; d.p.tail = 1; d.apply();
      const k = pop(t, C.n - 0.35, 0.3), n = Math.round(89 * ease.out(clamp((t - C.n + 0.3) / 0.75))), sh = wobble(t, C.you, 7, 5);
      S.ov.add((c) => { c.save(); c.translate(720, 155); c.scale(k, k); c.rotate(-0.012); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = '#23483f'; c.strokeStyle = '#d9a768'; c.lineWidth = 12; c.beginPath(); c.roundRect(-430, -72, 860, 144, 20); c.fill(); c.shadowColor = 'transparent'; c.stroke();
        c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = `900 62px ${FONT}`; c.fillStyle = '#fff8ea'; c.fillText('biscuit', -392, 4); c.fillText('you', 118, 4); c.fillStyle = SUN; c.font = `900 92px ${FONT}`; c.fillText(String(n), -140, 4); c.fillStyle = '#fff8ea'; c.beginPath(); c.arc(58, 4, 9, 0, TAU); c.fill(); c.save(); c.translate(318, 4); c.rotate(0.22 * sh); c.scale(1 + 0.3 * bump(t, C.you, 0.35), 1 + 0.3 * bump(t, C.you, 0.35)); c.fillStyle = '#ff9b8a'; c.textAlign = 'center'; c.fillText('0', 0, 0); c.restore(); c.restore(); });
      showCard(S, t, R.card, { t0: C.card }); pill(S, t);
    },
    sfx: [[C.n - 0.35, 'pop', { gain: -5 }], [C.n - 0.25, 'type_on', { gain: -10 }], [C.n + 0.45, 'ding', { gain: -9 }], [C.you, 'blip', { gain: -6, pitch: -5 }], [C.lick + 0.35, 'slurp', { gain: -16, pitch: 5, dur: 0.3 }], [C.card, 'paper', { gain: -3, pan: -0.5 }]],
    doc: D('A little chalkboard keeps score: “biscuit 89 · you 0”. Mango opens a notebook, “dog — lesson 1”, licks his pencil, and the first flashcard slides in: 1/5.', 'Biscuit swells with pride at 89; Mango is caught out by his zero, then turns studious.', 'Medium two-shot, slow push-in.', 'Living-room floor, Mango on a yellow pouf opposite his teacher.', 'Pop, tiny ticks, a ding, paper slide.', 'Cut on the silence before “The slow wag”.') },

  { id: '8.5d', start: T85d, end: T85e,
    build(S) { const R = home(S, 'day'); R.dog = new Dog({ parent: S.scene }); R.card = card('slow wag', '1/5', 'wag'); return R; },
    update(S, t, R) {
      const p = push(S, t, ease.out); S.stage.cam([-0.15 + 0.1 * p, 1.0, 3.75 - 0.2 * p], [-0.02, 0.58, 0.5], 30); R.side.fish(t);
      const d = R.dog, a = t * 4.6; d.reset(t).idle(t); d.p.x = 0.5; d.p.z = 0.6; d.p.yaw = 2.6; d.express('neutral'); d.p.headYaw = -2.0 + 0.1 * Math.sin(a * 0.5); d.p.headPitch = 0.14; d.p.headDrop = 0.35; d.p.ears = -0.25; d.p.browRot = -0.3; d.p.lookX = -0.2 - 0.3 * tw(t, 0.8, 1); d.p.tail = 0.95; d.p.wagSpeed = 0.24; d.p.tailLift = -0.42; d.p.pawFR = [0, 0.05 * bump(t, 0.7, 0.8), 0.03]; d.apply();
      const k = ease.out(clamp((t - 0.3) / 0.4)), tip = S.stage.project(d.root.localToWorld(V3(0, 0.5, -0.52)));
      S.ov.add((c) => { c.save(); c.lineCap = c.lineJoin = 'round'; for (const [w, col] of [[21, 'rgba(30,20,50,0.55)'], [11, '#ffffff']]) for (const s of [-1, 1]) { c.strokeStyle = col; c.lineWidth = w; const cx = tip[0] - 10, cy = tip[1] + 95, r = 215, a0 = -PI / 2 + s * 0.1, a1 = a0 + s * 0.5 * k, x = cx + r * Math.cos(a1), y = cy + r * Math.sin(a1), th = a1 + s * PI / 2; c.beginPath(); c.arc(cx, cy, r, a0, a1, s < 0); if (k > 0.4) for (const q of [-1, 1]) { c.moveTo(x, y); c.lineTo(x - 32 * Math.cos(th + q * 0.6), y - 32 * Math.sin(th + q * 0.6)); } c.stroke(); } c.restore(); });
      showCard(S, t, R.card, { note: '= not sure yet', tw0: 0.62 }); pill(S, t);
    },
    sfx: [[0.3, 'scribble', { gain: -8 }], [0.62, 'scribble', { gain: -5, pan: -0.5 }], [0.9, 'whine', { gain: -15 }]],
    doc: D('Biscuit from behind, tail low, sweeping slowly; hand-drawn arrows follow it. Card 1/5: “slow wag = not sure yet”.', 'He looks back over his shoulder, unsure, one paw half lifted.', 'Low medium shot, small push-in.', 'Living room in daylight.', 'Pencil scribbles, a tiny whine.', 'Hard cut on “The yawn”.') },

  { id: '8.5e', start: T85e, end: T85f,
    build(S) { const R = { set: city.mangoStreet(S, { time: 'day' }), dog: new Dog({ parent: S.scene }), st: cast('friend', { hat: 'none', skin: 0x8fc7a0, top: 0x9a6bd8, hairStyle: 'side' }) }; R.set.pod.root.visible = false; S.scene.add(R.st.root); R.card = card('yawn', '2/5', 'yawn'); return R; },
    update(S, t, R) {
      const p = push(S, t, ease.out); R.set.update(t); R.set.pod.root.visible = false; S.stage.cam([0.5, 1.1, 9.95 - 0.2 * p], [0.42, 0.84, 5.5], 30);
      const d = R.dog, y = clamp((t - E.yawn + 0.1) / 0.25) * (1 - clamp((t - E.sl - 0.1) / 0.3)), aw = tw(t, E.not, E.not + 0.35, 0, 1, ease.inOut);
      d.reset(t).idle(t); d.p.x = 0.55; d.p.y = 0.03; d.p.z = 5.6; d.p.yaw = 0.1; d.p.sit = 1; d.mood([[0, 'neutral'], [0.2, 'sad']], t, 0.15); d.p.mouth = 1.15 * y; d.p.tongue = 0.35 * y; d.p.lidU = lerp(d.p.lidU, 0.92, y); d.p.lidD = 0.25 * y; d.p.headPitch = -0.34 * y; d.p.headYaw = 0.3 * (1 - aw) - 0.75 * aw; d.p.lookX = 0.8 - 1.6 * aw; d.p.headTilt = 0.12 * y; d.p.ears = -0.5; d.p.squash += 0.05 * y; d.apply();
      const m = R.st, inn = tw(t, 0, 0.7, 0, 1, ease.out); m.reset(t).idle(t, 0.5); m.p.x = 1.72 - 0.2 * inn; m.p.y = 0.03; m.p.z = 5.35; m.p.yaw = -0.95; m.p.scale = 1.08; m.p.lean = 0.3 * inn; m.mood([[0, 'grin'], [E.sl, 'confused']], t); m.p.lookX = -0.4; m.p.lookY = -0.7; m.p.headPitch = 0.2; const pat = 0.03 * Math.sin(t * 9); m.p.handWorldR = [lerp(1.2, 0.8, inn), 1.03 + pat, 5.82]; m.p.handL = [0.4, 0.05, 0.05]; m.apply();
      showCard(S, t, R.card, { t0: 0, note: '= a bit nervous', tw0: E.yawn + 0.35 }); pill(S, t);
    },
    sfx: [[0, 'paper', { gain: -5, pan: -0.5 }], [E.yawn, 'whine', { gain: -8, pitch: -3, dur: 0.8 }], [E.yawn + 0.35, 'scribble', { gain: -5, pan: -0.5 }]],
    doc: D('On the pavement a friendly stranger looms over Biscuit with an outstretched hand. Biscuit yawns enormously and looks the other way. Card 2/5: “= a bit nervous”.', 'A stretched, squinting yawn, ears back, eyes sliding away; the stranger’s grin turns puzzled.', 'Low medium shot at dog height.', 'The street in front of the house, sunny.', 'Card slide, squeaky yawn, scribble.', 'Hard cut on “The look”.') },

  { id: '8.5f', start: T85f, end: T85g,
    build(S) { const R = { set: rooms.hallway(S, { time: 'day' }), dog: new Dog({ parent: S.scene }) }; const l = K.leash({}); R.dog.attach(l, 'mouth', { pos: [0, -0.09, 0.01], rot: [PI / 2, 0, 0], scale: 0.95 }); R.card = card('the look', '3/5', 'stare'); return R; },
    update(S, t, R) {
      const p = push(S, t, ease.inOut), h = 0.1 * wobble(t, F.walk, 5, 5); S.stage.cam([-0.2 + 0.05 * p, 1.02, 2.75 - 0.75 * p], [-0.28 + 0.06 * p, 0.58 + 0.03 * p, -0.75], 30);
      const d = R.dog; d.reset(t).idle(t, 0.25); d.p.x = 0.1; d.p.z = -0.6; d.p.sit = 1; d.p.lidU = 0; d.p.lidD = 0; d.p.blink = 0; d.p.pupil = 1.02 + 0.2 * tw(t, 0.2, F.walk); d.p.eyeScale = 1.05; d.p.browY = 0.012 + 0.022 * bump(t, F.walk, 0.5); d.p.ears = 0.22 + 0.25 * bump(t, F.walk, 0.5); d.p.lookX = 0; d.p.lookY = 0.12; d.p.headPitch = -0.05; d.p.tail = 1.1 * tw(t, F.walk - 0.05, F.walk + 0.1); d.p.tailLift = 0.2; d.p.squash += 0.03 + h * 0.2; d.apply();
      showCard(S, t, R.card, { t0: 0, note: '= walk.', tw0: F.walk }); pill(S, t);
    },
    sfx: [[0, 'paper', { gain: -5, pan: -0.5 }], [0.1, 'chain', { gain: -14, pitch: 6 }], [F.walk, 'scribble', { gain: -5, pan: -0.5 }], [F.walk + 0.05, 'tail_thump', { n: 2, gain: -6 }]],
    doc: D('Biscuit sits bolt upright in front of the door with the leash in his mouth, eyes drilling into us. Card 3/5: “= walk.”', 'No blink, pupils growing; one hopeful eyebrow and a tail thump on the word.', 'Mango’s point of view, steady push-in to the stare.', 'Hallway with the red front door.', 'A faint clink of the leash, scribble, tail thumps.', 'Hard cut on “and the look”.') },

  { id: '8.5g', start: T85g, end: T86a,
    build(S) { const R = home(S, 'day'); R.m = older(); S.scene.add(R.m.root); R.dog = new Dog({ parent: S.scene }); R.nb = notebook(S.scene); R.pen = pencil(S.scene); R.card = card('that look', '4/5', 'guilt'); R.last = card('your turn', '5/5', 'blank');
      const y = toon(0xf4c53a), w = toon(0xffffff), g = group({ parent: S.scene, pos: [-0.08, 0, 1.15] });
      mesh(geo.rbox(0.3, 0.3, 0.12, 0.05), y, { parent: g, pos: [-0.1, 0.1, -0.12], rot: [-1.0, 0.3, 0.2] }); mesh(geo.rbox(0.2, 0.17, 0.07, 0.03), y, { parent: g, pos: [0.22, 0.05, 0.12], rot: [-1.45, 0, 0.7] });
      for (let i = 0; i < 13; i++) { const a = hash(i) * TAU, r = 0.1 + 0.34 * hash(i + 40), s = 0.045 + 0.045 * hash(i + 80); mesh(geo.sphere(1, 12, 8), w, { parent: g, pos: [r * Math.cos(a), s * 0.7, r * Math.sin(a) * 0.7], scale: [s * 1.2, s * 0.8, s] }); }
      K.sock({ parent: S.scene, pos: [0.62, 0.03, 1.55], rot: [0, 0.5, 0], scale: 1.1 }); R.fluff = mesh(geo.sphere(0.035, 10, 8), w, { parent: S.scene }); return R; },
    update(S, t, R) {
      const p = push(S, t); S.stage.cam([0.1 + 0.08 * p, 1.35, 4.75 - 0.35 * p], [0.12, 0.6, 0.7], 30); R.side.fish(t);
      const d = R.dog; d.reset(t).idle(t, 0.6); d.p.x = 0.38; d.p.z = 0.72; d.p.yaw = 0.05; d.p.sit = 1; d.express('guilty'); d.p.xLookX = 0; d.p.headDrop = 0.95; d.p.xPitch = 0.2; d.p.lookX = kf(t, [[0, -0.7], [0.45, -0.7], [0.6, 0.75], [G.ate + 0.2, 0.75], [G.ate + 0.35, -0.6], [G.tick, -0.6], [G.tick + 0.2, 0.7]]); d.p.lookY = 0.35; d.p.pupil = 1.1; d.p.headYaw = 0.12 * d.p.lookX; d.p.tail = 0.5 * tw(t, G.tick + 0.1, G.tick + 0.4); d.p.tailLift = -0.5; d.apply();
      const f = d.headWorld(-0.02, -0.12, 0.26); R.fluff.position.set(f.x, f.y, f.z);
      const m = R.m, tk = clamp((t - G.tick) / 0.3); m.reset(t).idle(t, 0.6); m.p.x = 1.42; m.p.z = 0.6; m.p.yaw = -0.6; kneel(m); m.mood([[0, 'neutral'], [0.5, 'suspicious'], [G.some, 'happy']], t); m.p.headYaw = kf(t, [[0, -0.35], [G.tick - 0.15, -0.35], [G.tick, 0], [G.turn, 0], [G.turn + 0.2, -0.4]]); m.p.headRoll = 0.1 * tw(t, G.some, G.some + 0.3); m.p.lookX = -0.7; m.p.lookY = -0.25;
      const nb = [1.18, 0.55, 1.08]; m.p.handWorldL = [nb[0] + 0.2, nb[1] - 0.04, nb[2] - 0.02]; m.p.handWorldR = [0.8 + 0.1 * tk, 0.5 + 0.06 * bump(t, G.tick, 0.15) - 0.05 * bump(t, G.tick + 0.1, 0.15) + 0.03 * tk, 1.05]; m.apply();
      R.nb.position.set(...nb); R.nb.rotation.set(-0.25, -0.25, 0.04); const h = m.handWorld('R'); R.pen.position.set(h.x + 0.03, h.y + 0.05, h.z + 0.03); R.pen.rotation.set(0, 0, PI + 0.5);
      if (t > G.tick) S.ov.add((c) => { const q = S.stage.project([1.72, 0.52, 1.1]), e = clamp((t - G.tick - 0.1) / 0.22); c.save(); for (const [w, col] of [[26, 'rgba(30,20,50,0.5)'], [15, '#7ee08a']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(q[0] - 175, q[1] + 40); c.lineTo(q[0] - 175 + 26 * Math.min(1, e * 3), q[1] + 40 + 28 * Math.min(1, e * 3)); if (e > 0.33) c.lineTo(q[0] - 149 + 58 * (e - 0.33) / 0.67, q[1] + 68 - 78 * (e - 0.33) / 0.67); c.stroke(); } c.restore(); });
      showCard(S, t, R.card, { t0: 0, note: '= i ate something.', tw0: G.ate - 0.05, t1: 1e9 }); showCard(S, t, R.last, { t0: G.turn, x: 345, y: 640, rot: 0.05 }); pill(S, t);
    },
    sfx: [[0, 'paper', { gain: -5, pan: -0.5 }], [G.ate - 0.05, 'scribble', { gain: -5, pan: -0.5, dur: 0.5 }], [0.5, 'whine', { gain: -12 }], [G.tick + 0.05, 'ding', { gain: -11 }], [G.turn, 'paper', { gain: -3, pan: -0.5 }], [G.turn + 0.3, 'tail_thump', { gain: -10 }]],
    doc: D('The guilty look: head low, eyes up, beside a shredded cushion and one lone sock, a bit of stuffing still on his lip. Card 4/5: “= i ate something.” Card 5/5 lands on top, blank: “your turn”.', 'Biscuit’s eyes dart from the evidence to Mango and back; Mango, on his knees, ticks his notebook and melts.', 'Medium two-shot, slow push-in.', 'Living-room rug covered in stuffing.', 'A small whine, scribble, a quiet ding, paper.', 'Cut through the pause to the street at dusk.') },
];

// ═════════ 8.6 — the door ═════════  (a clean frame: no pill, no labels, no bubbles)
const T86b = at('8.6', 'look at') - 0.14, T86c = at('8.6', 'No') - 0.18, T86d = at('8.6', 'And somehow') - 0.12, T87a = bs('8.7') - 0.3;
const H = { two: at('8.6', 'two species') - T86a };
const J = { open: 0.05, go: 0.3, hit: 0.95 };
const L = { cat: at('8.6', 'both') - T86d - 0.3, touch: at('8.6', 'exactly') - T86d };

function bagOf(parent) {
  const g = group({ parent }), pb = toon(0xd9b27c);
  mesh(geo.rbox(0.3, 0.3, 0.19, 0.02), pb, { parent: g, pos: [0, -0.2, 0] }); mesh(geo.box(0.25, 0.02, 0.14), toon(0x8a6238, { rim: 0 }), { parent: g, pos: [0, -0.045, 0], cast: false });
  for (const s of [-1, 1]) mesh(geo.torus(0.07, 0.01, 6, 16, PI), toon(0x9c7142), { parent: g, pos: [0, -0.06, s * 0.07] });
  mesh(geo.capsule(0.04, 0.3, 6, 12), toon(0xe0a050), { parent: g, pos: [0.08, 0.02, 0.0], rot: [0, 0, -0.28] }); for (const [x, c] of [[-0.09, 0x6fcf6a], [-0.01, 0xe8604c]]) mesh(geo.sphere(0.055, 12, 10), toon(c), { parent: g, pos: [x, -0.02, 0.01] });
  return g;
}
const hall = (S) => { const R = { set: rooms.hallway(S, { time: 'night', open: 1 }), m: older(), dog: new Dog({ parent: S.scene }), cat: new Cat({ parent: S.scene }), bag: bagOf(S.scene) }; S.scene.add(R.m.root); S.stage.look({ lightCol: 0xffdfb4, exposure: 0xfff4ea });
  R.loose = [[0xe8604c, 0.05], [0x6fcf6a, 0.055], [0xe8604c, 0.05]].map(([c, r]) => mesh(geo.sphere(r, 14, 10), toon(c), { parent: S.scene })); return R; };
/** shift the dog so that its forehead rests against Mango's */
function snug(d, m, gap) { const a = m.headWorld(0, 0, 0), b = d.headWorld(0, 0, 0); d.p.x += a.x - gap[0] - b.x; d.p.z += a.z + gap[2] - b.z; d.p.y += a.y + gap[1] - b.y; d.apply(); }

const s86 = [
  { id: '8.6a', start: T86a, end: T86b,
    build(S) { const R = { set: city.mangoStreet(S, { time: 'sunset' }), m: older(), old: cast('grandpa', { hat: 'flatcap' }), pal: new Dog({ parent: S.scene, scale: 0.62, seed: 9, colors: { cream: 0xb9b4bd, caramel: 0x6d6a78, white: 0xf2eff2, collar: 0x3d8fe0 } }), bag: bagOf(S.scene) }; S.scene.add(R.m.root, R.old.root); return R; },
    update(S, t, R) {
      const p = push(S, t, ease.linear); R.set.update(t); R.set.pod.root.visible = false; const x = -5.1 + 0.62 * t;
      S.stage.cam([x + 1.75 - 0.25 * p, 1.25, 9.75], [x + 0.45, 1.0, 5.4], 32);
      const see = tw(t, H.two, H.two + 0.4, 0, 1, ease.inOut), soft = tw(t, H.two + 0.7, H.two + 1.2, 0, 1), m = R.m; m.reset(t); m.p.x = x; m.p.y = 0.02; m.p.z = 5.85; m.p.yaw = 1.15; m.walk(t * 1.15, 0.62); m.idle(t, 0.5); m.mood([[0, 'exhausted'], [H.two, 'neutral'], [H.two + 0.7, 'hopeful'], [H.two + 1.6, 'pleased']], t); m.p.sweat = 0;
      m.p.lean += 0.12 * (1 - 0.6 * soft); m.p.headPitch += 0.2 * (1 - see); m.p.headYaw = -0.5 * bump(t, H.two, 2.2); m.p.lookX = -0.5 * see; m.p.lookY = -0.4 * (1 - see); m.p.handL = [0.33, 0.0, 0.03]; m.p.handR = [-0.36, 0.03 + 0.015 * Math.sin(t * 7), 0.05]; m.p.gripR = 'fist'; m.apply();
      const h = m.handWorld('R'); R.bag.position.set(h.x, h.y + 0.02, h.z); R.bag.rotation.set(0, 1.15, 0.07 * Math.sin(t * 7.2));
      const gx = -1.05 - 0.8 * t, g = R.old; g.reset(t); g.p.x = gx; g.p.y = 0.02; g.p.z = 4.95; g.p.yaw = -1.25; g.walk(t * 1.75, 0.8); g.idle(t); g.express('happy'); g.p.headYaw = 0.35; g.p.headPitch = 0.15; g.p.lookX = 0.5; g.p.lookY = -0.6; g.apply();
      const d = R.pal; d.reset(t).idle(t); d.p.x = gx - 0.1; d.p.y = 0.02; d.p.z = 5.45; d.p.yaw = -1.4; d.walk(t * 4.6, 1); d.express('happy'); d.p.headPitch = -0.35; d.p.headYaw = -0.5; d.p.tail = 1.2; d.apply();
    },
    sfx: [[0, 'birds', { dur: 4.8, gain: -15 }], ...[0.3, 1.17, 2.04, 2.91, 3.78].map((x) => [x, 'footstep', { n: 2, gain: -8 }]), [H.two, 'bell_small', { gain: -10, pan: 0.3 }]],
    doc: D('Dusk. Mango trudges home with a bag of shopping. An old man and his little grey dog stroll past, looking at each other the whole way.', 'Shoulders down, heavy steps; he watches the pair go by and his face softens.', 'Tracking shot walking ahead of him.', 'His street at sunset, lilac sky, long warm light.', 'Slow footsteps, a tiny collar bell, one bird.', 'Hard cut on “look”.') },

  { id: '8.6b', start: T86b, end: T86c,
    build(S) {
      const R = { set: city.mangoStreet(S, { time: 'sunset' }), cat: new Cat({ parent: S.scene }) }, h = R.set.house;
      const fr = toon(0xfbf0dc), warm = toon(0xffcf7a, { flat: 1, rim: 0 });
      mesh(geo.rbox(0.8, 1.42, 0.03, 0.03), fr, { parent: h.door, pos: [0.49, 0.99, 0.055] });
      R.glass = panel(h.door, 0.66, 1.28, 300, () => {}, [0.49, 0.99, 0.078], null, true);
      const b = group({ parent: h.root, pos: [-1.216, 1.02, 0.05] });                                        // the lit bay window with its sill
      mesh(geo.plane(0.98, 0.86), warm, { parent: b, pos: [0, 0.44, 0.02], cast: false }); mesh(geo.rbox(1.12, 0.07, 0.5, 0.02), fr, { parent: b, pos: [0, 0, 0.24] }); mesh(geo.rbox(1.12, 0.07, 0.5, 0.02), fr, { parent: b, pos: [0, 0.9, 0.24] });
      for (const s of [-1, 1]) { mesh(geo.box(0.05, 0.86, 0.05), fr, { parent: b, pos: [s * 0.52, 0.45, 0.45] }); mesh(geo.box(0.04, 0.86, 0.05), fr, { parent: b, pos: [s * 0.52, 0.45, 0.04] }); }
      glow(0xffc870, 2.6, 0.3, { parent: h.root, pos: [-1.2, 1.4, 0.5] }); R.dg = glow(0xffc870, 2.8, 0.35, { parent: h.root, pos: [0, 1.2, 0.45] }); return R; },
    update(S, t, R) {
      const p = push(S, t, ease.inOut); R.set.update(t); R.set.pod.root.visible = false; S.stage.cam([-1.55, 1.5, 5.3 - 0.65 * p], [-1.72, 1.32, 0], 30);
      const wag = Math.sin(t * TAU * 1.6), hop = 0.02 * Math.abs(Math.sin(t * TAU * 1.6));
      R.glass.redraw((c, w, h) => { const g = c.createRadialGradient(w / 2, h * 0.6, 20, w / 2, h * 0.6, h * 0.62); g.addColorStop(0, '#ffe7a8'); g.addColorStop(1, '#ffb75c'); c.fillStyle = g; c.fillRect(0, 0, w, h); dogSil(c, w * 0.44, h * (0.985 - hop), h * 0.58, wag, '#6b3a2c'); c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.moveTo(w * 0.62, 0); c.lineTo(w * 0.8, 0); c.lineTo(w * 0.2, h); c.lineTo(w * 0.02, h); c.fill(); });
      const c = R.cat, q = R.set.house.root, pk = bump(t, 0.75, 0.85); c.reset(t).idle(t, 0.5); c.p.scale = 0.98; c.p.x = q.position.x - 1.2; c.p.y = 1.055; c.p.z = 0.32; c.p.yaw = -0.25; c.p.headYaw = -0.55 + 0.85 * pk; c.mood([[0, 'bored'], [0.75, 'neutral'], [1.6, 'judging']], t); c.p.xLookX = 0; c.p.lookX = -0.5 + 0.9 * pk; c.p.headPitch = -0.12 * (1 - pk); c.p.tail = 0.4; c.apply();
    },
    sfx: [[0, 'cricket', { gain: -14 }], ...[0.1, 0.72, 1.35, 1.97].map((x) => [x, 'tail_thump', { gain: -8 }])],
    doc: D('His front door from outside: through the lit glass the silhouette of Biscuit, tail beating like a metronome. In the window Duchess, very much not waiting.', 'Biscuit sits rigid with hope; Duchess steals one glance down the path and turns her nose up again.', 'Slow walk-up towards the door, eye level.', 'Warm windows in the blue-orange dusk.', 'A cricket, muffled tail thumps.', 'Hard cut on “No translator”.') },

  { id: '8.6c', start: T86c, end: T86d, build: hall,
    update(S, t, R) {
      const p = push(S, t, ease.out), shake = wobble(t, J.hit, 9, 7); S.stage.cam([0.35 - 0.15 * p, 1.15 + 0.012 * shake, 3.55 - 0.35 * p], [0.08, 0.78, -0.7], 32);
      R.set.setOpen(tw(t, J.open - 0.25, J.open + 0.3, 0, 1, ease.out));
      const m = R.m, inn = tw(t, 0, 0.5, 0, 1, ease.out), dn = tw(t, 0.6, J.hit, 0, 1, ease.inOut), back = tw(t, J.hit, J.hit + 0.3, 0, 1, ease.out);
      m.reset(t).idle(t, 0.5); m.p.x = 0.1 + 0.33 * dn + 0.05 * back; m.p.z = lerp(-1.75, -0.72, inn); m.p.yaw = -0.3 - 0.62 * dn; if (inn < 1) m.walk(t * 2, 0.6 * (1 - inn)); kneel(m, dn); m.mood([[0, 'relieved'], [0.35, 'surprise'], [0.7, 'laugh'], [1.7, 'love']], t); m.p.pitch = -0.13 * back + 0.06 * shake; m.p.squash += -0.05 * bump(t, J.hit, 0.25);
      m.p.lookX = -0.5; m.p.lookY = -0.2; m.p.headYaw = -0.25; m.p.headRoll = 0.1 * back + 0.05 * Math.sin(t * 8) * back;
      if (dn < 0.5) { m.p.handR = [-0.36, 0.05, 0.08]; m.p.gripR = 'fist'; } m.apply();
      const d = R.dog, run = clamp((t - J.go) / (0.42)), fly = clamp((t - J.go - 0.3) / (J.hit - J.go - 0.3)), on = t >= J.hit; d.reset(t).idle(t); d.express('excited');
      const lx = m.p.x - 0.7; d.p.x = lerp(-3.0, lx, ease.linear(clamp((t - J.go + 0.1) / (J.hit - J.go + 0.1)))); d.p.z = lerp(-0.3, -0.62, run); d.p.yaw = 1.35; d.p.tail = 2;
      if (!on) { d.walk(t * 6, 1.1 * (1 - fly)); d.hop(0.2 + 0.4 * fly, 0.36); } else { const j = Math.abs(Math.sin((t - J.hit) * 9)) * 0.05 * Math.exp(-(t - J.hit) * 0.7); d.p.yaw = 1.2; d.p.bodyPitch = -0.62; d.p.bounce = 0.13 + j; d.p.headPitch = -0.18; d.p.headTilt = 0.2 * Math.sin((t - J.hit) * 7); d.p.pawFL = [0, 0.4 + j, 0.14]; d.p.pawFR = [0, 0.38 + j, 0.14]; d.p.sway = 0.05 * Math.sin(t * 14); } d.apply();
      if (dn >= 0.5) { const q = d.root.localToWorld(V3(-0.08, 0.5, -0.05)), k = clamp((dn - 0.5) * 2), r = d.root.localToWorld(V3(0.1, 0.42, 0.1)); m.p.handWorldR = mix3([m.p.x - 0.42, 0.62, m.p.z + 0.36], [q.x, q.y + 0.03 * Math.sin(t * 13) * back, q.z + 0.06], k * clamp(fly * 1.4 - 0.4)); m.p.handWorldL = mix3([m.p.x + 0.12, 0.62, m.p.z + 0.5], [r.x + 0.04, r.y, r.z + 0.2], k * clamp(fly * 1.4 - 0.4)); m.apply(); }
      // the bag: in his hand, then forgotten
      const dt = t - 0.62, h = m.handWorld('R'); if (dt < 0) { R.bag.position.set(h.x, h.y + 0.02, h.z); R.bag.rotation.set(0, -0.3, 0.1 * Math.sin(t * 9)); R.loose.forEach((o) => { o.visible = false; }); }
      else { const f = clamp(dt / 0.24), a = ease.outBounce(f); R.bag.position.set(0.95, lerp(0.4, 0.17, ease.in(f)), -0.12); R.bag.rotation.set(0, 0.4, -1.42 * ease.out(clamp(dt / 0.35))); R.loose.forEach((o, i) => { const u = clamp((dt - 0.18) / (0.9 + 0.2 * i)); o.visible = dt > 0.16; o.position.set(1.2 + (0.22 + 0.2 * i) * ease.out(u), 0.055, -0.1 + (0.2 + 0.22 * i) * ease.out(u)); }); }
      const c = R.cat; c.reset(t).idle(t); c.p.x = 1.48; c.p.z = -1.2; c.p.y = 0.5; c.p.yaw = -0.35; c.mood([[0, 'bored'], [J.hit + 0.15, 'judging']], t); c.p.headYaw = -0.3 * tw(t, J.hit, J.hit + 0.2); c.p.scale = 0.9; c.apply();
      R.set.lamp.root.visible = false;
    },
    sfx: [[0, 'door_open', { gain: -4 }], [J.go, 'bark', { gain: -5, pan: -0.5 }], [J.go + 0.1, 'footstep', { n: 4, gain: -8, pitch: 6 }], [0.84, 'rustle', { gain: -3 }], [0.86, 'thud', { gain: -9 }], [J.hit, 'pat', { gain: -2 }], [J.hit + 0.1, 'pant', { dur: 1.2, gain: -6 }]],
    doc: D('The door swings open, Biscuit launches himself down the hall, the shopping hits the floor and Mango drops to his knees to catch him.', 'Tired relief, surprise, then a full laugh; Biscuit is all paws and tail. Duchess watches from the side table.', 'Side-on hallway shot, a tiny jolt on impact.', 'Warm hallway, dusk behind the open door.', 'Door, one bark, galloping paws, a paper bag landing, panting.', 'Cut in on “And somehow”.') },

  { id: '8.6d', start: T86d, end: T87a, build: hall,
    update(S, t, R) {
      const p = push(S, t, ease.inOut), br = Math.sin(t * 1.9); S.stage.cam([0.05, 0.88 - 0.04 * p, 2.85 - 0.45 * p], [0.12, 0.68, -0.5], 30); R.set.setOpen(1); R.set.lamp.root.visible = false;
      const m = R.m, tch = bump(t, L.touch - 0.15, 1.1); m.reset(t).idle(t, 0.25); m.p.x = 0.42; m.p.z = -0.55; m.p.yaw = -0.68; kneel(m); m.mood([[0, 'relieved'], [L.touch, 'pleased']], t, 0.3); m.p.blink = 1; m.p.headPitch = 0.2 + 0.012 * br; m.p.headYaw = -0.12; m.p.headRoll = 0; m.p.lean = 0.09 + 0.008 * br; m.p.bounce += 0.012 * tch; m.apply();
      const d = R.dog; d.reset(t).idle(t, 0.15); d.p.sit = 1; d.p.yaw = 1.0; d.p.x = -0.4; d.p.z = -0.5; d.p.lidU = 0.98; d.p.lidD = 0.3; d.p.blink = 1; d.p.browRot = -0.25; d.p.browY = 0.01; d.p.ears = -0.2; d.p.headPitch = 0.14 + 0.01 * br; d.p.tail = 0.75; d.p.wagSpeed = 0.34; d.p.tailLift = -0.2; d.p.mouth = 0.05; d.apply(); snug(d, m, [0.53, -0.04, 0.2]);
      const e = d.headWorld(-0.02, -0.03, -0.2), n = d.root.localToWorld(V3(-0.03, 0.42, 0.16)); m.p.handWorldR = [n.x + 0.02, n.y - 0.02, n.z + 0.2]; m.p.handWorldL = [e.x + 0.05, e.y - 0.12, e.z - 0.1]; m.apply();
      R.bag.position.set(1.45, 0.15, 0.25); R.bag.rotation.set(0, 0.4, -1.42); R.loose.forEach((o, i) => o.position.set(1.5 + 0.2 * i, 0.055, 0.5 + 0.1 * i));
      // Duchess comes out from behind his back, tail dragging across it, and leaves towards us
      const c = R.cat, u = clamp((t - L.cat) / (S.dur - L.cat + 0.5)), path = (q) => [kf(q, [[0, 0.5, ease.linear], [0.3, 0.82, ease.inOut], [0.6, 0.86, ease.inOut], [1, 1.8, ease.inOut]]), lerp(-1.3, 0.9, q)], a = path(u), b = path(Math.min(1, u + 0.02)), a0 = path(Math.max(0, u - 0.02));
      c.reset(t).idle(t, 0.4); c.p.x = a[0]; c.p.z = a[1]; c.p.yaw = Math.atan2(b[0] - a0[0], b[1] - a0[1]); c.walk(t * 1.7, 1); c.mood([[0, 'smug'], [L.touch + 0.2, 'pleased'], [L.touch + 1.1, 'smug']], t); c.p.tail = 1.1; c.p.sway -= 0.1 * tch; c.apply();
    },
    sfx: [[0.1, 'tail_thump', { gain: -13 }], [1.3, 'tail_thump', { gain: -14 }], [L.cat + 0.3, 'purr', { dur: 2.2, gain: -5, pan: 0.3 }], [2.6, 'tail_thump', { gain: -14 }]],
    doc: D('Forehead to forehead on the hallway floor, eyes closed. Duchess strolls past and drags her tail across his back, once.', 'Nobody does anything but breathe; the tail sweeps slowly, Mango’s smile deepens at the touch.', 'Close two-shot, long slow push-in.', 'Lamplit hallway, dusk in the doorway.', 'Soft tail thumps and a purr; the music leaves room.', 'Holds through the silence, then a cut on “Oh”.') },
];

// ═════════ 8.7 — the eyebrow muscle ═════════
const T87b = at('8.7', 'Real fact') - 0.12, T87c = at('8.7', 'Scientists') - 0.14, T87d = at('8.7', 'because') - 0.12, T87e = at('8.7', 'the translator') - 0.4, T87f = at('8.7', 'They') - 0.14, T88a = bs('8.8') - 0.3;
const M = { that: at('8.7', 'That') - T87a, look: at('8.7', 'look?') - T87a };
const N = { tiny: at('8.7', 'tiny') - T87b, lifts: at('8.7', 'lifts') - T87b, brows: at('8.7', 'eyebrows,') - T87b, wolf: at('8.7', 'wolves') - T87b, have: at('8.7', 'barely') - T87b };
const O = { ev: at('8.7', 'evolved') - T87c, living: at('8.7', 'living') - T87c };
const P = { works: at('8.7', 'works') - T87d, us: at('8.7', 'us.', 2) - T87d };
const Q = { on: at('8.7', 'translator') - T87e, ex: at('8.7', 'exists.') - T87e };
const U = { own: at('8.7', 'own') - T87f, on: at('8.7', 'On their') - T87f };

function table(S) {
  const R = { set: rooms.kitchen(S, { time: 'evening' }), m: older(), dog: new Dog({ parent: S.scene }), sw: props.sandwich({ parent: S.scene, scale: 1.2 }) }; S.scene.add(R.m.root); R.set.laptop.visible = false; R.set.mug.visible = false; R.set.fscreen.draw(() => {}); S.stage.look({ exposure: 0xfffaf2 });
  mesh(geo.rbox(2.0, 0.06, 0.75, 0.025), toon(0xf7efe2), { parent: S.scene, pos: [0.1, 0.63, 0.42] }); mesh(geo.rbox(1.96, 0.42, 0.7, 0.03), toon(0x4aa3b5), { parent: S.scene, pos: [0.1, 0.41, 0.42] });
  mesh(geo.rbox(1.96, 0.05, 0.71, 0.02), toon(0xffffff), { parent: S.scene, pos: [0.1, 0.2, 0.42] }); for (const x of [-0.75, 0.95]) for (const z of [0.15, 0.68]) mesh(geo.cyl(0.035, 0.03, 0.22, 10), toon(0xb9824c), { parent: S.scene, pos: [x, 0.11, z] });
  props.plate({ parent: S.scene, pos: [-0.32, 0.66, 0.5], scale: 1.15 }); mesh(geo.cyl(0.055, 0.045, 0.16, 16), toon(0x9fdcff, { transparent: true, opacity: 0.6 }), { parent: S.scene, pos: [-0.85, 0.74, 0.45] });
  return R;
}
/** both at the table: Mango seated behind it (left), Biscuit's chin on its edge (right) */
function seat(R, t) { const m = R.m, d = R.dog; m.reset(t).idle(t, 0.5); m.p.x = -0.36; m.p.z = -0.12; m.p.y = 0.08; m.p.yaw = 0.18; d.reset(t).idle(t, 0.4); d.p.x = 0.62; d.p.z = -0.18; d.p.y = 0.085; d.p.sit = 1; d.p.yaw = -0.18; }
function wolfish(S, i) { const u = i / 2, mx = (a, b) => { let o = 0; for (const s of [16, 8, 0]) o |= Math.round(lerp((a >> s) & 255, (b >> s) & 255, u)) << s; return o; };
  const o = i === 2 ? {} : { colors: { cream: mx(0x8b8f9c, 0xfbe6c0), white: mx(0xd5d7dd, 0xfffaf0), caramel: mx(0x565b6b, 0xc9843e), line: mx(0x5a5e6c, 0xb98a55), lineC: mx(0x3a3e4a, 0x8a5220), brow: 0x3a2c2c } }; const d = new Dog({ parent: S.scene, seed: 3 + i, ...o });
  if (i < 2) { d.collar.visible = d.tag.visible = false; const fur = toon(mx(0x8b8f9c, 0xfbe6c0)); for (const s of [-1, 1]) for (let k = 0; k < 3 - i; k++) mesh(geo.cone(0.05, 0.13), fur, { parent: d.headC, pos: [s * (0.19 - 0.02 * k), -0.05 - 0.05 * k, 0.02], rot: [0, 0, -s * (1.9 + 0.35 * k)] }); }
  if (i === 0) { for (const s of [-1, 1]) { d.ears[s > 0 ? 'L' : 'R'].visible = false; mesh(geo.cone(0.075, 0.19), toon(0x565b6b), { parent: d.headC, pos: [s * 0.135, 0.2, -0.02], rot: [0, 0, -s * 0.25] }); mesh(geo.cone(0.045, 0.13), toon(0xb79a9a), { parent: d.headC, pos: [s * 0.135, 0.19, 0.025], rot: [0, 0, -s * 0.25] }); } }
  return d; }

const s87 = [
  { id: '8.7a', start: T87a, end: T87b, build: table,
    update(S, t, R) {
      const p = push(S, t, ease.inOut); S.stage.cam([0.2 + 0.12 * p, 1.28, 4.0 - 0.45 * p], [0.16, 0.98, 0], 28); seat(R, t);
      const m = R.m, d = R.dog, bite = tw(t, 0.35, 0.95, 0, 1, ease.inOut) * (1 - 0.7 * tw(t, M.that + 0.1, M.that + 0.6, 0, 1, ease.inOut)), stare = tw(t, 1.05, 1.2);
      m.mood([[0, 'happy'], [1.1, 'deadpan'], [M.look - 0.1, 'worried']], t); m.p.open = Math.max(m.p.open, 0.85 * bump(t, 0.6, 0.75)); m.p.lookX = kf(t, [[0, -0.1], [1.0, -0.1], [1.12, 0.95], [1.75, 0.95], [1.87, -0.5], [M.look - 0.1, -0.5], [M.look, 0.95]]); m.p.lookY = -0.2; m.p.headYaw = 0.22 * tw(t, M.look - 0.05, M.look + 0.2); m.apply();
      const q = m.headWorld(0, -0.27, 0.46), low = [-0.3, 0.8, 0.42], hw = mix3(low, [q.x, q.y, q.z], bite); m.p.handWorldR = [hw[0] - 0.13, hw[1] - 0.04, hw[2]]; m.p.handWorldL = [hw[0] + 0.13, hw[1] - 0.04, hw[2]]; m.apply(); R.sw.position.set(hw[0], hw[1] + 0.02, hw[2] + 0.02); R.sw.rotation.set(0.5, 0.1, 0);
      const k = tw(t, M.look - 0.12, M.look + 0.25, 0.45, 1, ease.outBack); d.express('neutral'); eyebrows(d, k); d.p.lookX = -0.62; d.p.lookY = 0.25; d.p.headYaw = -0.18; d.p.headTilt = 0.1 * tw(t, M.look, M.look + 0.4, 0, 1, ease.inOut); d.p.tail = 0; d.apply(); pill(S, t, 0.5);
    },
    sfx: [[0.5, 'pop', { gain: -9, pan: 0.6 }], [1.12, 'blip', { gain: -10 }], [M.look, 'whine', { gain: -8, pan: 0.3 }]],
    doc: D('Kitchen table. Mango is about to bite into a sandwich; at the table edge rests a chin, and above it a pair of eyebrows goes up. Pill “real today”.', 'Mango freezes mid-bite, eyes slide sideways, back, sideways again; Biscuit deploys the look.', 'Medium two-shot, slow push-in.', 'Kitchen in the evening light.', 'Pop, a blip for the side-eye, one small whine.', 'Hard cut on “Real fact”.') },

  { id: '8.7b', start: T87b, end: T87c,
    build(S) { S.stage.look({ skyTop: 0x1b2350, skyBottom: 0x33407f, lightCol: 0xfff0dc, shadeCol: 0x8f8ad8, rimCol: 0x8fdcff, rim: 0.4, fogNear: 60, fogFar: 200 }); S.stage.light([-0.4, 0.8, 0.6], [0, 0.6, 0], 5); mesh(geo.plane(40, 40), toon(0x2b3570, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
      const R = { dog: new Dog({ parent: S.scene }) }; R.holo = ui.holo(S, { w: 3.0, h: 1.875, res: 960, pos: [0.34, 1.27, -0.5], draw: (c, w, h) => tr.drawBrow(c, w, h, { k: 0 }) }); return R; },
    update(S, t, R) {
      const k1 = tw(t, N.tiny, N.tiny + 0.35, 0, 0.35, ease.inOut) + tw(t, N.lifts, N.brows + 0.1, 0, 0.65, ease.inOut), k = t < N.brows + 0.5 ? k1 : 0.72 + 0.28 * Math.cos((t - N.brows - 0.5) * 3.2), w = tw(t, N.wolf - 0.1, N.wolf + 0.5, 0, 1, ease.inOut), p = push(S, t, ease.linear);
      S.stage.cam([lerp(0.05, 0.25, w), 1.3, lerp(5.05 - 0.15 * p, 4.75, w)], [lerp(0.1, 0.2, w), 1.27, -0.4], 30);
      R.holo.setPop(ease.outBack(clamp((t + 0.05) / 0.35))); R.holo.root.position.y = 1.27 + 0.015 * Math.sin(t * 1.6); R.holo.draw((c, W, H_) => tr.drawBrow(c, W, H_, { k }), t);
      const d = R.dog; d.reset(t).idle(t); d.p.x = -1.42; d.p.z = 0.55; d.p.yaw = 0.42; d.p.sit = 1; d.express('neutral'); eyebrows(d, k); d.p.xPitch = 0; d.p.xLookY = 0; d.p.lookX = 0.25 * (1 - w) + 0.7 * w; d.p.lookY = 0.3; d.p.headYaw = 0.15 + 0.35 * w; d.p.tail = 0.6 * bump(t, N.brows, 1.2); d.apply();
      const a = S.stage.project(R.holo.root.localToWorld(V3(0.72, 0.1, 0.02))); ui.circleMark(S, t, { x: a[0], y: a[1], rx: 215, ry: 205, t0: N.wolf, dur: 0.5, color: SKY, width: 9 }); pill(S, t);
    },
    sfx: [[0, 'swish', { gain: -5 }], [N.tiny, 'sparkle', { gain: -10 }], [N.lifts, 'squeak', { gain: -9, pitch: 4 }], [N.brows, 'ding', { gain: -10 }], [N.wolf, 'scribble', { gain: -5, pan: 0.4 }], [N.have + 0.3, 'tr_none', { gain: -6, pan: 0.4 }]],
    doc: D('A diagram compares a dog’s and a wolf’s face: the tiny muscle above the dog’s inner eyebrow glows mint and lifts; the wolf’s is only a dotted outline.', 'Biscuit, sitting beside the card, does the eyebrow lift in sync, then peers over at the wolf.', 'Wide on the card, then a slow drift towards the wolf half.', 'Calm navy studio floor.', 'Sparkle, a rubbery squeak on the lift, hollow blip for the wolf.', 'Hard cut on “Scientists”.') },

  { id: '8.7c', start: T87c, end: T87d,
    build(S) { const R = { set: nature.campsite(S, { time: 'dusk', banner: false }), man: cast('caveman') }; S.scene.add(R.man.root); R.set.tent.visible = false; R.set.lantern.visible = false; S.stage.look({ lightCol: 0xffe4c4, shadeCol: 0xa99be0, exposure: 0xffffff }); R.dogs = [0, 1, 2].map((i) => wolfish(S, i)); glow(0xffa050, 3.4, 0.28, { parent: S.scene, pos: [0, 0.7, 0.2] }); for (const x of [2.3, 3.6]) glow(0xffc080, 2.4, 0.16, { parent: S.scene, pos: [x, 0.7, 0.4] }); S.stage.light([-0.6, 0.6, 0.65], [1.6, 0.5, 0], 5); return R; },
    update(S, t, R) {
      R.set.update(t); const k = tw(t, O.ev - 0.25, O.living + 0.45, 0, 1, ease.inOut); S.stage.cam([lerp(0.15, 2.0, k), lerp(1.15, 1.05, k), lerp(4.5, 4.95, k)], [lerp(0.15, 1.95, k), lerp(0.74, 0.66, k), lerp(0, 0.9, k)], 30);
      const m = R.man; m.reset(t).idle(t); rooms.sitAt(m, [-1.1, 0.34, 0.12], { yaw: 0.75 }); m.mood([[0, 'neutral'], [0.4, 'hopeful']], t); m.p.lookX = 0.8; m.p.lookY = -0.2; m.p.handL = [0.38, 0.12, 0.42]; m.apply();
      R.dogs.forEach((d, i) => { const e = [0.0, 0.5, 1][i], show = i === 0 ? 0 : O.ev + 0.05 + 0.3 * i; d.reset(t).idle(t, 0.6); d.p.x = [1.12, 1.95, 2.8][i]; d.p.z = [0.45, 1.1, 1.65][i]; d.p.yaw = i === 0 ? lerp(-0.75, -0.05, tw(t, O.ev, O.ev + 0.4)) : -0.12; d.p.sit = 1; d.p.scale = [1.1, 1.05, 1][i]; d.express('neutral'); eyebrows(d, e * tw(t, show, show + 0.4, 0, 1, ease.outBack)); d.p.xPitch *= 0.4; d.p.xLookY = 0; if (i === 0) { d.p.browRot = 0.2; d.p.pupil = 0.78; d.p.lidU = 0.24; d.p.lookX = -0.4; } if (i === 1) d.p.pupil = 1.02; if (i === 2) { d.p.pupil = 1.24; d.p.tail = 0.8; } d.apply(); });
      S.ov.label({ text: 'scientists think', x: 940, y: 150, size: 72, t, t0: 0.12 }); pill(S, t);
    },
    sfx: [[0, 'fire', { dur: 2.2, gain: -7 }], [0.12, 'pop', { gain: -8 }], [O.ev, 'swish', { gain: -8 }], [O.ev + 0.65, 'magic', { gain: -14 }]],
    doc: D('A campfire long ago: a caveman and a rough, wolfish dog eye each other. The camera glides along three dogs, each softer in the face and richer in eyebrow, ending on Biscuit. Label “scientists think”.', 'The first dog is all narrow-eyed caution; the last one is pure appeal.', 'Lateral track from the fire along the row.', 'Forest clearing at dusk.', 'Crackling fire, a soft shimmer.', 'Hard cut on “because”.') },

  { id: '8.7d', start: T87d, end: T87e, build: table,
    update(S, t, R) {
      const p = push(S, t, ease.out); S.stage.cam([0.02, 1.2, 3.75 - 0.2 * p], [-0.14, 0.96, 0], 28); seat(R, t); const m = R.m, d = R.dog, give = tw(t, P.works + 0.02, P.us + 0.02, 0, 1, ease.inOut), got = t > P.us + 0.05;
      m.mood([[0, 'determined'], [0.3, 'worried'], [P.works - 0.05, 'sad'], [P.us + 0.15, 'deadpan']], t); m.p.lookX = lerp(0.9, 0.95, give); if (t > P.us + 0.45) m.p.lookX = 0; m.p.lookY = -0.15; m.p.headYaw = 0.28 * (1 - tw(t, P.us + 0.4, P.us + 0.6)); m.p.headRoll = 0.09 * tw(t, P.works, P.us); m.p.bounce -= 0.05 * tw(t, P.works, P.us, 0, 1, ease.inOut); m.apply();
      const sh = t < P.works ? 0.006 * Math.sin(t * 60) : 0, near = [-0.42 + sh, 0.9, 0.4]; d.express('neutral'); eyebrows(d, got ? 0.25 : 1); d.p.lookX = -0.55 * (got ? 0.4 : 1); d.p.lookY = 0.2; d.p.headYaw = -0.2; d.p.tail = got ? 1.5 : 0; if (got) { d.p.mouth = 0.45; d.p.lidD = 0.5; d.p.ears = 0.25; d.p.xPitch = -0.08; d.p.bounce += 0.02 * Math.abs(Math.sin(t * 9)); } d.apply();
      const mo = d.headWorld(0, -0.17, 0.3), hw = mix3(near, [mo.x - 0.02, mo.y, mo.z], give), away = tw(t, P.us + 0.1, P.us + 0.4, 0, 1, ease.inOut); m.p.handWorldL = mix3([hw[0] + (give < 0.2 ? 0.12 : -0.05), hw[1] - 0.06, hw[2]], [0.12, 0.72, 0.42], away); m.p.handWorldR = mix3([-0.55, 0.86, 0.4], [-0.62, 0.72, 0.42], tw(t, P.works, P.us)); m.apply();
      const s = got ? [mo.x, mo.y, mo.z] : hw; R.sw.position.set(...s); R.sw.rotation.set(lerp(0.6, 0.12, give), lerp(0.1, 0, give), 0);
      const val = kf(t, [[0, 0.62], [0.35, 0.55], [P.works, 0.4], [P.us + 0.05, 0]]) + (t < P.works ? 0.02 * Math.sin(t * 25) : 0); ui.dial(S, t, { x: 330, y: 680, r: 170, value: val, label: `resistance: ${Math.round(clamp(val) * 100)}%`, zones: ['weak', 'iron'], readout: false, t0: -1 }); pill(S, t, -2, S.dur - 0.12);
    },
    sfx: [[0.05, 'wobble', { gain: -13 }], [P.works, 'slide', { gain: -13 }], [P.us + 0.05, 'pat', { gain: -5 }], [P.us + 0.2, 'crunch', { gain: -8, pan: 0.3 }], [P.us + 0.35, 'tail_thump', { n: 3, gain: -6 }]],
    doc: D('Mango clutches the sandwich, holds out for a second… and hands over the whole thing. A dial drops: “resistance: 0%”.', 'Determined, wavering, defeated; then a deadpan glance at us with empty hands. Biscuit’s eyebrows switch off the moment he has it.', 'Medium two-shot, slight push-in.', 'Kitchen table, evening.', 'Trembling wobble, slide down, crunch, happy tail.', 'Soft cut on “the translator”.') },

  { id: '8.7e', start: T87e, end: T87f, build: table,
    update(S, t, R) {
      const p = push(S, t, ease.inOut); S.stage.cam([0.5 + 0.05 * p, 0.98, 2.15 - 0.25 * p], [0.56, 0.87, 0], 28); seat(R, t); const m = R.m, d = R.dog; m.p.x = -1.1; m.express('pleased'); m.apply(); R.sw.visible = false;
      d.express('neutral'); eyebrows(d, 0.8, -0.034); d.p.xPitch = 0; d.p.xLookY = 0; d.p.lookX = 0; d.p.lookY = 0.05; d.p.yaw = 0; d.p.headYaw = 0; d.p.headTilt = 0; d.p.tail = 0.8; d.p.lidD = 0.15 + 0.2 * tw(t, Q.ex, Q.ex + 0.3); d.apply();
      const W = (x, y, z) => S.stage.project(d.headWorld(x, y, z)), eL = W(-0.098, 0.04, 0.215), eR = W(0.098, 0.04, 0.215), mo = W(0, -0.112, 0.25), up = tw(t, 0, Q.on + 0.25, 0, 1, ease.out), k = tw(t, Q.on + 0.35, Q.ex, 0, 1, ease.inOut), out = tw(t, Q.ex + 0.45, Q.ex + 1.0, 0, 1);
      const face = [(eL[0] + eR[0]) / 2, (eL[1] + mo[1]) / 2], ic = [lerp(360, face[0], k), lerp(1240, 560, up) * (1 - k) + face[1] * k], s = 250;
      S.ov.add((c) => { c.save(); c.globalAlpha = 1 - ease.in(k); c.shadowColor = 'rgba(99,245,225,0.6)'; c.shadowBlur = 40; c.fillStyle = '#1b2350'; c.strokeStyle = MINT; c.lineWidth = 12; const z = s * lerp(1, 1.5, k) / 2; c.beginPath(); c.roundRect(ic[0] - z, ic[1] - z, 2 * z, 2 * z, z * 0.5); c.fill(); c.stroke(); c.restore();
        c.save(); c.globalAlpha = 1 - out; c.shadowColor = MINT; c.shadowBlur = 26; c.strokeStyle = MINT; c.lineCap = 'round'; const hx = lerp(48, (eR[0] - eL[0]) / 2, k), ey = lerp(ic[1] - 34, eL[1], k), pl = lerp(24, 40, k);
        for (const q of [-1, 1]) { c.lineWidth = lerp(26, 22, k); c.beginPath(); c.moveTo(ic[0] + q * hx, ey - pl); c.lineTo(ic[0] + q * hx, ey + pl); c.stroke(); }
        const mw = lerp(50, 62, k), my = lerp(ic[1] + 38, mo[1] - 12, k); c.lineWidth = lerp(16, 14, k); c.beginPath(); c.moveTo(ic[0] - mw, my); c.quadraticCurveTo(ic[0], my + lerp(46, 58, k), ic[0] + mw, my); c.stroke(); c.restore(); });
    },
    sfx: [[0.05, 'bloop', { gain: -8, pan: -0.4 }], [Q.on + 0.35, 'swish', { gain: -11 }], [Q.ex, 'chime', { gain: -7 }]],
    doc: D('The translator’s mint smiley floats up beside Biscuit’s face, glides over and melts into it: the same two eyes, the same curve.', 'Biscuit looks straight at us, brows raised, softening into a smile.', 'Close-up, slow push-in.', 'Kitchen, softly out of the way.', 'A bubble, a glassy chime.', 'Cut in even closer on “They built it”.') },

  { id: '8.7f', start: T87f, end: T88a, build: table,
    update(S, t, R) {
      const p = push(S, t, ease.inOut), l = tw(t, U.own - 0.05, U.own + 0.14, 0, 1, ease.outBack) * (1 - 0.45 * tw(t, U.own + 1.3, U.own + 1.7, 0, 1, ease.inOut)); S.stage.cam([0.5, 0.98, 1.36 - 0.1 * p], [0.5, 0.9, 0], 28); seat(R, t); R.m.root.visible = false; R.sw.visible = false;
      const d = R.dog; d.express('neutral'); d.p.yaw = 0; d.p.headYaw = 0; eyebrows(d, 0.25 + 0.75 * l, -0.05 + 0.02 * l); d.p.xPitch = 0.02; d.p.xLookY = 0.05; d.p.lookX = 0; d.p.lookY = 0.05 + 0.1 * l; d.p.tail = 0.4; d.apply();
      const b = S.stage.project(d.headWorld(-0.12, 0.15, 0.2)); S.ov.label({ text: 'translator v0.1', x: 480, y: 185, size: 92, t, t0: U.on - 0.05, arrowTo: [b[0] - 38, b[1] - 22], arrowFrom: [90, 70], bend: 0.22 });
    },
    sfx: [[U.on - 0.05, 'pop', { gain: -6 }], [U.on + 0.1, 'scribble', { gain: -7 }], [U.own, 'squeak', { gain: -8, pitch: 5 }], [U.own + 0.15, 'tr_ding', { gain: -9 }]],
    doc: D('Extreme close-up of Biscuit’s eyebrows. One tiny lift. Label “translator v0.1” points at the brow.', 'He holds our gaze; the inner brows rise a few millimetres and the whole face pleads.', 'Extreme close-up, barely moving.', 'Kitchen, out of frame.', 'Pop, a rubbery squeak, the translator’s own chime.', 'Hold, then cut to the evening sofa.') },
];

// ═════════ 8.8 — we can do ourselves ═════════
const T88b = at('8.8', 'And remember') - 0.12, T88c = at('8.8', 'Turns') - 0.12, TOUT = TL.outro.start;
const V = { scr: at('8.8', 'Scratch') - T88a, ears: at('8.8', 'ears.') - T88a };
const X = { mach: at('8.8', 'machine') - T88b, lis: at('8.8', 'listening') - T88b, voice: at('8.8', 'voice') - T88b, yet: at('8.8', 'yet.') - T88b };
const Y = { woof: at('8.8', 'part...') - T88c + 0.02, we: at('8.8', 'we can') - T88c };

/** the sofa in the evening: Mango left, Biscuit against him, Duchess along the back */
function sofaScene(S) {
  const R = home(S, 'evening', 1.4); R.m = older(); S.scene.add(R.m.root); R.dog = new Dog({ parent: S.scene }); R.cat = new Cat({ parent: S.scene });
  const at_ = (x, y, z) => { const q = R.set.sofa.localToWorld(V3(x, y, z)); return [q.x, q.y, q.z]; };
  R.sm = at_(-0.5, 0.44, 0.14); R.sd = at_(0.14, 0.44, 0.1); R.sc = at_(0.84, 0.93, -0.33); glow(0xffd9a0, 2.6, 0.3, { parent: S.scene, pos: [-2.75, 1.55, -1.1] }); glow(0x8fe6ff, 1.3, 0.34, { parent: S.scene, pos: [1.78, 0.92, -1.4] });
  return R;
}
function sofaPose(S, t, R, scratch) {
  const m = R.m, d = R.dog, c = R.cat; R.side.fish(t, 'neutral');
  m.reset(t).idle(t, 0.5); rooms.sitAt(m, R.sm, { yaw: 0.42 }); m.p.headYaw = 0.12; m.p.headRoll = 0.05;
  d.reset(t).idle(t, 0.5); [d.p.x, , d.p.z] = R.sd; d.p.y = 0.43; d.p.yaw = 0.22; d.p.sit = 1; d.express('happy'); d.p.tongue = 0; d.p.mouth = 0.22 * scratch; d.p.lidU = lerp(0.35, 0.9, scratch); d.p.lidD = lerp(0.2, 0.42, scratch); d.p.headTilt += 0.24 * scratch; d.p.headYaw = -0.12; d.p.headPitch = -0.1 * scratch; d.p.tail = 0.5; d.p.earR += 0.12 * scratch * Math.sin(t * 17);
  const th = scratch * Math.abs(Math.sin(t * 21)); d.p.pawHL = [0, 0.07 * th, 0.03 * th]; d.apply();
  c.reset(t).idle(t); [c.p.x, c.p.y, c.p.z] = R.sc; c.p.y += 0.0; c.p.yaw = -0.75; c.p.loaf = 1; c.express('pleased'); c.p.headYaw = 0.5; c.p.tail = 0.5;
}
const petting = (R, t, amt) => { const e = R.dog.headWorld(0.215, 0.09, 0.03); R.m.p.handWorldL = [e.x + 0.03 * amt * Math.cos(t * 17), e.y - 0.01 + 0.022 * amt * Math.sin(t * 17), e.z + 0.02]; R.m.p.handR = [-0.27, 0.07, 0.24]; R.m.p.gripL = 'fist'; };

function clicks(S, t, { from, to, t0, pat, dur = 0.8, color = SUN, r = 19 }) {
  const a = S.stage.project(v(from)), b = S.stage.project(v(to));
  pat.forEach((p) => { const u = (t - t0 - p) / dur; if (u <= 0 || u >= 1.25) return; const k = clamp(u), x = lerp(a[0], b[0], k), y = lerp(a[1], b[1], k) - 46 * Math.sin(k * PI), out = clamp((u - 1) / 0.25);
    S.ov.add((c) => { c.save(); if (out > 0) { c.globalAlpha = 1 - out; c.strokeStyle = color; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r + 34 * out, 0, TAU); c.stroke(); }
      else { c.fillStyle = color; c.globalAlpha = 0.28; c.beginPath(); c.arc(x, y, r * 1.9, 0, TAU); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(x, y, r * ease.outBack(clamp(u * 7)), 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.32, r * 0.27, 0, TAU); c.fill(); } c.restore(); }); });
}

// ── the terrace of lit windows, seen from the street
const WINZ = 3.45;
function winArt(seed) { return (c, w, h) => {
  const g = c.createRadialGradient(w * 0.5, h * 0.35, 10, w * 0.5, h * 0.5, w * 0.8); g.addColorStop(0, ['#ffe9b0', '#ffdf9a', '#ffe3bd'][seed % 3]); g.addColorStop(1, ['#f2a14e', '#ee9450', '#f0a96a'][seed % 3]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const col = '#4a2836', kind = seed % 4, f = seed % 2 ? 1 : -1, H_ = h;
  manSil(c, w / 2 - f * w * 0.19, H_ * 1.0, h * [0.74, 0.8, 0.7, 0.76][kind], col, f * [0.1, 0.16, 0.05, 0.13][kind]);
  if (kind === 0 || kind === 3) dogSil(c, w / 2 + f * w * 0.21, H_ * 1.02, h * 0.56, 0.6 * f, col); else catSil(c, w / 2 + f * w * 0.22, H_ * 1.01, h * 0.5, col);
  c.strokeStyle = 'rgba(74,40,54,0.9)'; c.lineWidth = w * 0.035; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h * 0.24); c.moveTo(0, h * 0.24); c.lineTo(w, h * 0.24); c.stroke(); }; }
function terrace(S) {
  const g = group({ parent: S.scene }), flat = (c) => toon(c, { flat: 0.72, rim: 0 }), W = 3.3, X0 = -0.95, frame = flat(0x8d86b8), cols = [0x3d4a86, 0x5a3f78, 0x35507f, 0x4a4488, 0x2f5a78, 0x5b4470, 0x3f4c90];
  const hx = 0.98, y0 = 0.62, y1 = 1.98;                                                                      // the hole of our own window
  for (let i = -3; i <= 3; i++) {
    const x = X0 + i * W, c = flat(cols[i + 3]), top = 5.7 + 0.45 * hash(i + 9);
    if (i) mesh(geo.box(W + 0.02, top, 0.2), c, { parent: g, pos: [x, top / 2, WINZ], cast: false });
    else { mesh(geo.box(W + 0.02, y0, 0.2), c, { parent: g, pos: [x, y0 / 2, WINZ], cast: false }); mesh(geo.box(W + 0.02, top - y1, 0.2), c, { parent: g, pos: [x, (top + y1) / 2, WINZ], cast: false }); for (const s of [-1, 1]) mesh(geo.box((W + 0.02) / 2 - hx, y1 - y0, 0.2), c, { parent: g, pos: [x + s * (hx + (W / 2 + 0.01 - hx) / 2), (y0 + y1) / 2, WINZ], cast: false }); }
    mesh(geo.box(W + 0.02, 0.16, 0.42), frame, { parent: g, pos: [x, top, WINZ + 0.04], cast: false });
    const win = (wx, wy, w, h, seed) => { mesh(geo.box(w + 0.16, h + 0.16, 0.06), frame, { parent: g, pos: [wx, wy, WINZ + 0.12], cast: false }); mesh(geo.box(w + 0.28, 0.08, 0.2), frame, { parent: g, pos: [wx, wy - h / 2 - 0.08, WINZ + 0.18], cast: false }); panel(g, w, h, 230, winArt(seed), [wx, wy, WINZ + 0.16]); };
    win(x - 0.05, 3.95, 1.5, 1.25, i + 12); if (i) { const s = i < 0 ? -1 : 1; win(x - 0.5 * s + 0.12, 1.5, 1.35, 1.2, i * 3 + 23); const dx = x + 0.92 * s; mesh(geo.box(0.86, 1.95, 0.06), frame, { parent: g, pos: [dx, 0.98, WINZ + 0.1], cast: false }); mesh(geo.box(0.7, 1.82, 0.06), flat([0xb0506a, 0x3f8f8a, 0xc08a45][(i + 3) % 3]), { parent: g, pos: [dx, 0.92, WINZ + 0.13], cast: false }); }
  }
  for (const [px, py, w, h] of [[0, y0 - 0.02, 2 * hx + 0.24, 0.1], [0, y1 + 0.02, 2 * hx + 0.24, 0.1], [-hx - 0.04, (y0 + y1) / 2, 0.1, y1 - y0], [hx + 0.04, (y0 + y1) / 2, 0.1, y1 - y0]]) mesh(geo.box(w, h, 0.32), frame, { parent: g, pos: [X0 + px, py, WINZ + 0.05], cast: false });
  mesh(geo.box(34, 0.1, 2.6), flat(0x59598f), { parent: g, pos: [0, 0.0, WINZ + 1.4], cast: false }); mesh(geo.box(34, 0.06, 16), flat(0x2a2d55), { parent: g, pos: [0, -0.01, WINZ + 10.7], cast: false });
  for (const x of [-5.9, 4.0]) { mesh(geo.cyl(0.05, 0.07, 2.9, 10), flat(0x20234a), { parent: g, pos: [x, 1.45, WINZ + 2.2], cast: false }); mesh(geo.sphere(0.17, 14, 10), toon(0xffe9b0, { flat: 1, rim: 0 }), { parent: g, pos: [x, 3.0, WINZ + 2.2], cast: false }); glow(0xffd58a, 3.2, 0.4, { parent: g, pos: [x, 3.0, WINZ + 2.3] }); const p = glow(0xffc46a, 3.4, 0.22, { parent: g, pos: [x, 0.25, WINZ + 2.3] }); p.scale.y *= 0.3; }
  for (let i = 0; i < 26; i++) mesh(geo.sphere(0.035 + 0.04 * hash(i + 5), 6, 5), toon(0xffffff, { flat: 1, rim: 0 }), { parent: g, pos: [lerp(-17, 16, hash(i + 70)), lerp(7.2, 14, hash(i + 170)), -8], cast: false });
  return g;
}

const s88 = [
  { id: '8.8a', start: T88a, end: T88b, build: sofaScene,
    update(S, t, R) {
      const p = push(S, t, ease.inOut), k = tw(t, V.scr - 0.1, V.scr + 0.35, 0, 1, ease.inOut); S.stage.cam([-0.3 - 0.1 * p, 1.4, 4.15 - 0.85 * p], [-0.45 - 0.27 * p, 0.88, -0.4], 32);
      sofaPose(S, t, R, k); const m = R.m; m.mood([[0, 'relieved'], [0.55, 'pleased'], [V.ears, 'happy']], t); m.p.bounce -= 0.03 * tw(t, 0.2, 0.7, 0, 1, ease.inOut); m.p.lookX = 0.75; m.p.headYaw = 0.3; m.apply(); petting(R, t, k); m.apply(); const c = R.cat; c.p.lidU = 0.75; c.apply();
    },
    sfx: [[0, 'purr', { dur: 3.4, gain: -8, pan: 0.3 }], [V.scr + 0.1, 'rustle', { gain: -13 }], [V.scr + 0.4, 'tail_thump', { n: 4, gain: -6 }]],
    doc: D('Evening on the sofa, one lamp. Mango scratches Biscuit behind the ear and a hind leg starts drumming; Duchess is folded along the back of the sofa, the goldfish bowl glows on the sideboard.', 'Mango sinks and smiles; Biscuit leans into the hand, eyes nearly shut.', 'Medium wide, slow push-in.', 'Living room, sunset in the window, lamplight.', 'Purring, soft thumping leg.', 'Dissolves in feeling, cuts in fact, on “And remember”.') },

  { id: '8.8b', start: T88b, end: T88c,
    build(S) { const R = { set: sea.underwater(S, { depth: 'mid', surface: true, shafts: 7, look: { lightCol: 0xfff2de, shadeCol: 0x6f9ae6, rimCol: 0xffd9a0 } }), mum: new sea.Whale({ parent: S.scene, seed: 3 }), kid: new sea.Whale({ parent: S.scene, calf: true, scale: 0.5, seed: 5 }), hy: sea.hydrophone({ parent: S.scene, scale: 1.45 }) };
      R.cable = mesh(geo.cyl(0.016, 0.016, 8, 8), toon(0x1c2440), { parent: S.scene, cast: false }); R.lamp = glow(0x63f5e1, 1.5, 0, { parent: S.scene }); return R; },
    update(S, t, R) {
      const p = push(S, t, ease.inOut), dn = tw(t, X.mach - 0.9, X.mach + 0.5, 0, 1, ease.inOut); S.stage.cam([0.45 - 0.1 * p, 2.75, 10.2 - 1.9 * p], [0.45 - 0.05 * p, 2.95, 0], 30); R.set.update(t);
      const c1 = [0.25, 3.0, 4.85], c2 = [1.35, 4.0, 5.75], near = tw(t, X.voice + 0.2, X.yet + 0.3, 0, 1, ease.inOut), m = R.mum.reset(t), k = R.kid.reset(t), pulse = (a) => a.reduce((s, q) => s + bump(t, q, 0.7), 0), hop = pulse(c2), low = pulse(c1);
      m.p.x = -2.45 + 0.1 * near; m.p.y = 3.05; m.p.yaw = 1.1; m.idle(t, 0.7); m.mood([[0, 'calm'], [X.lis, 'curious'], [X.yet, 'pleased']], t); m.p.jaw = 0.22 * clamp(hop); m.p.flipL = 0.4 * hop; m.apply();
      k.p.x = 3.3 - 0.35 * near; k.p.y = 2.5 + 0.12 * near; k.p.z = 0.6; k.p.yaw = -1.02; k.idle(t + 1, 0.8); k.mood([[0, 'curious'], [2, 'pleased'], [X.lis, 'curious']], t); k.p.jaw = 0.28 * clamp(low); k.apply();
      const hyY = 6.8 - 2.75 * dn + 0.04 * Math.sin(t * 1.3), hx = 0.62 + 0.03 * Math.sin(t * 0.9); R.hy.position.set(hx, hyY, 1.6); R.hy.rotation.set(0, 0.4, 0.035 * Math.sin(t * 0.9)); R.cable.position.set(hx, hyY + 4, 1.6);
      let near2 = 0; [...c1, ...c2].forEach((q) => { for (const o of [0, 0.12, 0.36]) near2 += bump(t, q + o + 0.2, 0.42); }); R.lamp.position.set(hx, hyY - 0.55, 1.95); R.lamp.material.opacity = 0.16 * dn + 0.34 * clamp(near2) * dn;
      const a = k.clickWorld(), b = m.clickWorld(), pat = [0, 0.12, 0.36]; c1.forEach((q) => clicks(S, t, { from: a, to: m.eyeWorld('L'), t0: q, pat, dur: 0.75, color: SKY, r: 16 })); c2.forEach((q) => clicks(S, t, { from: b, to: k.eyeWorld('R'), t0: q, pat, dur: 0.75, r: 22 }));
    },
    sfx: [[0, 'underwater', { dur: 7, gain: -2 }], [0.25, 'whale_clicks', { pan: 0.4, pitch: 6, seed: 7, gain: -8 }], [1.35, 'whale_clicks', { pan: -0.3, seed: 7, gain: -7 }], [3.0, 'whale_clicks', { pan: 0.4, pitch: 6, seed: 7, gain: -8 }], [4.0, 'whale_clicks', { pan: -0.3, seed: 7, gain: -7 }], [4.9, 'whale_clicks', { pan: 0.4, pitch: 6, seed: 7, gain: -10 }], [5.75, 'whale_clicks', { pan: -0.3, seed: 7, gain: -10 }]],
    doc: D('Blue water again: the whale and her calf trade clicks, drawn as dots, exactly as at the start. A hydrophone sinks slowly into view between them on its cable and glows faintly each time a click goes by.', 'Mother and calf answer each other, then both look at the small listening thing.', 'Wide, one long slow push-in.', 'Sunlit mid-water with light shafts.', 'Quiet whale clicks, deep-water hush.', 'Hard cut on “Turns out”.') },

  { id: '8.8c', start: T88c, end: TOUT,
    build(S) { const R = sofaScene(S); terrace(S); S.scene.traverse((o) => { if (o.isMesh && Math.abs(o.position.x) > 5 && Math.abs(o.position.x) < 6 && o.parent === R.set.room.root) o.visible = false; }); S.stage.look({ skyTop: 0x0d1238, skyBottom: 0x3a3f86, horizon: 0x5a4a8c, horizonAmt: 0.5 }); return R; },
    update(S, t, R) {
      const k = tw(t, Y.we - 0.05, S.dur - 0.35, 0, 1, ease.inOut), q = ease.in(k) * 0.35 + k * 0.65; S.stage.cam([lerp(-0.72, -0.95, clamp(k * 3)) + 0.3 * q, lerp(1.22, 2.75, k * k), lerp(2.75, 18.2, q)], [lerp(-0.95, -0.85, q), lerp(1.02, 2.85, k), -0.3], lerp(31, 32, k));
      sofaPose(S, t, R, 0.15); const m = R.m, d = R.dog, w = bump(t, Y.woof, 0.3), got = tw(t, Y.woof + 0.34, Y.woof + 0.6, 0, 1, ease.inOut);
      m.mood([[0, 'relieved'], [Y.woof + 0.34, 'happy']], t, 0.25); m.p.blink = 1; m.p.open *= 0.2; m.p.headYaw = 0.22; m.p.headRoll = 0.1 + 0.05 * got; m.p.headPitch = 0.02 + 0.05 * bump(t, Y.woof + 0.4, 0.5); m.apply(); petting(R, t, 0); m.apply();
      d.p.lidU = 0.12; d.p.lidD = 0.12; d.p.mouth = 0.75 * w; d.p.headPitch = -0.12 * w; d.p.headYaw = -0.42; d.p.headTilt = 0.05; d.p.lookX = -0.5; d.p.lookY = 0.2; d.p.browY = 0.0; d.p.ears = 0.1 + 0.3 * w; d.p.tail = 0.6 + 0.5 * got; d.p.pawHL = [0, 0, 0]; d.apply(); const c = R.cat; c.apply();
      tr.raw(S, t, { text: 'woof.', at: d.headWorld(0.5, -0.1, 0.1), t0: Y.woof, t1: Y.we + 0.25, size: 62, side: 'right', seed: 2, dy: 10 });
    },
    sfx: [[Y.woof, 'bark', { gain: -11, pitch: -3, n: 1 }], [Y.woof + 0.55, 'tail_thump', { gain: -10 }], [Y.we + 0.1, 'swish', { gain: -15 }], [Y.we + 0.8, 'cricket', { gain: -15 }]],
    doc: D('The sofa again. Biscuit gives one soft, untranslated “woof.”; Mango, eyes closed, smiles: got it. The camera glides back out through the window into the night street: a whole terrace of lit windows, and in every one somebody with a dog or a cat.', 'Mango only listens; the smile arrives before the eyes would open.', 'Close, then one long pull-back through the window frame to a wide of the street.', 'Lamplit living room, then a starry street.', 'One quiet woof, a tail thump, a cricket, music resolving.', 'Straight cut to the end card.') },

  { id: 'outro', start: TOUT, end: TL.total,
    build(S) { S.stage.look({ skyTop: 0x0f1430, skyBottom: 0x141a33, horizon: 0x141a33, horizonAmt: 0, lightCol: 0xfff0dc, shadeCol: 0x9a90dc, rimCol: 0x8fdcff, rim: 0.45, fogNear: 60, fogFar: 200 }); S.stage.light([-0.35, 0.85, 0.55], [0, 0.4, 0], 3);
      mesh(geo.plane(60, 60), toon(0x141a33, { flat: 0.8, rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
      const tex = canvasTex(256, 256, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(120,132,220,0.95)'); g.addColorStop(0.55, 'rgba(70,82,160,0.6)'); g.addColorStop(1, 'rgba(20,26,51,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }); mesh(geo.plane(5.6, 3.6), toon(0xffffff, { map: tex.tex, transparent: true, rim: 0, flat: 0.6 }), { parent: S.scene, pos: [0, 0.006, 0.15], rot: [-PI / 2, 0, 0], cast: false });
      return { dog: new Dog({ parent: S.scene }), cat: new Cat({ parent: S.scene }) }; },
    update(S, t, R) {
      const p = push(S, t, ease.out); S.stage.cam([0, 0.85, 4.95 - 0.2 * p], [0, 0.72, 0], 28);
      const d = R.dog, c = R.cat, ask = 2.2, say = 3.6; d.reset(t).idle(t); d.p.x = -0.42; d.p.yaw = 0.14; d.p.sit = 1; d.mood([[0, 'happy'], [ask - 0.1, 'excited'], [say + 0.6, 'confused'], [say + 1.7, 'happy']], t); d.p.tail = t > say + 0.7 && t < say + 1.6 ? 0.35 : 1.7; d.p.wagSpeed = 0.62; d.p.tailLift = -0.45; d.p.headTilt += 0.1 * bump(t, ask, 0.7); d.p.lookX = kf(t, [[0, 0], [say + 0.35, 0], [say + 0.5, 0.8], [say + 1.5, 0.8], [say + 1.7, 0]]); d.p.headYaw = 0.3 * bump(t, say + 0.4, 1.4); d.p.squash += 0.03 * bump(t, ask, 0.4); d.apply();
      c.reset(t).idle(t); c.p.x = 0.46; c.p.yaw = -0.14; c.mood([[0, 'smug'], [ask + 0.35, 'bored'], [say, 'smug'], [say + 1.4, 'pleased']], t); c.p.xLookX = 0; c.p.lookX = kf(t, [[0, 0], [ask + 0.4, 0], [ask + 0.55, -0.8], [say - 0.1, -0.8], [say + 0.05, 0]]); c.p.headYaw = -0.25 * bump(t, ask + 0.4, 1.1); c.p.mouth = 0.25 * bump(t, say + 0.35, 0.35); c.apply();
      const L1 = 'thanks for listening.', k2 = pop(t, 0.95, 0.35);
      S.ov.add((g) => { g.save(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `900 118px ${FONT}`; const words = L1.split(' '), sp = 34; let x = 960 - (words.reduce((a, w) => a + g.measureText(w).width, 0) + sp * 2) / 2;
        words.forEach((w, i) => { const wd = g.measureText(w).width, k = pop(t, 0.15 + 0.13 * i, 0.34); if (k > 0.01) { g.save(); g.translate(x + wd / 2, 180); g.scale(k, k); g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.fillText(w, 0, 0); g.restore(); } x += wd + sp; });
        if (k2 > 0.01) { g.translate(960, 300); g.scale(k2, k2); g.rotate(-0.012); g.textAlign = 'center'; g.font = `900 62px ${FONT}`; g.fillStyle = MINT; g.fillText('(they noticed.)', 0, 0); } g.restore();
        g.save(); g.globalAlpha = clamp(t / 0.4); g.font = `700 36px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b9c0de'; g.fillText('this was a thought experiment. the listening part is real.', 960, 1008); g.restore(); });
      tr.say(S, t, { text: 'subscribe?', from: 'dog', at: d.headWorld(-0.18, 0.04, 0), t0: ask, side: 'left' }); tr.say(S, t, { text: 'or don’t.', from: 'cat', at: c.headWorld(0.2, 0.02, 0), t0: say, side: 'right' });
    },
    sfx: [[0.15, 'pop', { gain: -9 }], [0.4, 'tail_thump', { n: 3, gain: -10 }], [0.95, 'pop', { gain: -8, pitch: 4 }], [2.2 + 0.4, 'tr_ding', { gain: -4, pan: -0.3 }], [3.6 + 0.4, 'tr_ding', { gain: -4, pan: 0.3 }], [5.4, 'tail_thump', { n: 3, gain: -9 }]],
    doc: D('End card on dark navy: Biscuit and Duchess side by side in a pool of light. “thanks for listening.” – “(they noticed.)”. Biscuit: “subscribe?” Duchess: “or don’t.” Bottom line: “this was a thought experiment. the listening part is real.”', 'Biscuit sweeps the floor with his tail, asks, and tilts his head at her answer; Duchess barely moves.', 'Locked frontal two-shot with the gentlest push-in.', 'Dark navy stage.', 'Two translator chimes, soft tail thumps, closing music.', 'End of the film.') },
];

export const shots = [...s85, ...s86, ...s87, ...s88];
export const END = TL.total;
