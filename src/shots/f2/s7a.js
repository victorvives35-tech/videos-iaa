// SECTION 7 (first part) · beats 7.1 – 7.5 — the biggest question · the lion · his world is smell · the Mirror · the Smoke Alarm
import { mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow } from '../../engine/core.js';
import { at, bs, section } from '../../engine/timeline2.js';
import { cast } from '../../engine/cast.js';
import { Dog, Cat } from '../../engine/animals.js';
import { Cow, farm } from '../../engine/farm.js';
import { Bird, Bee, birdBranch, flower } from '../../engine/birds.js';
import { Elephant, Bat, PrairieDog, burrow } from '../../engine/wild.js';
import { drawAIFace, FONT } from '../../engine/overlay.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as K from '../../engine/petkit.js';
import * as rooms from '../../engine/rooms.js';
import * as stages from '../../engine/stages.js';
import * as city from '../../engine/city.js';
import * as N from '../../engine/nature.js';
import * as F from '../../engine/fx.js';
import * as props from '../../engine/props.js';

const PI = Math.PI, UI = ui.UI, W = 1920, H = 1080;
const START = section(7).sting.end, END_T = bs('7.6') - 0.3;

// ───────── small shared helpers ─────────
const smooth01 = (t, a, b) => tw(t, a, b, 0, 1, ease.inOut);
function txt(c, s, x, y, size, col, maxW) { c.font = `900 ${size}px ${FONT}`; const w = c.measureText(s).width; if (maxW && w > maxW) c.font = `900 ${size * maxW / w}px ${FONT}`; c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); }
/** an own canvas painted by a trui/ui painter, shown as a rounded card in screen space */
function card2d(w, h, q = 1) { const tx = canvasTex(Math.round(w * q), Math.round(h * q), null, { dynamic: true }); return { w, h, paint(fn, key) { if (key !== undefined && key === tx.key) return; tx.key = key; tx.redraw(fn); },
  show(S, x, y, { k = 1, rot = 0, r = 34, rim = UI.mint } = {}) { if (k <= 0.01) return; S.ov.add((c) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.shadowColor = 'rgba(8,8,30,0.5)'; c.shadowBlur = 40; c.shadowOffsetY = 14; c.fillStyle = rim; c.beginPath(); c.roundRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, r + 8); c.fill(); c.shadowColor = 'transparent'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r); c.clip(); c.drawImage(tx.ctx.canvas, -w / 2, -h / 2, w, h); c.restore(); }); } }; }
/** an EMPTY translated bubble with a blinking cursor */
function emptyBubble(S, t, { at: p, from, t0, dy = -120, w = 176, h = 92 }) {
  const k = pop(t, t0, 0.3); if (t < t0 || k <= 0.01) return; const [x, y] = S.stage.project(p);
  S.ov.add((c) => { c.save(); c.translate(x, y); c.scale(k, k); c.translate(0, dy);
    c.shadowColor = UI.mint; c.shadowBlur = 22; c.fillStyle = '#fff'; c.strokeStyle = UI.mint; c.lineWidth = 6; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-14, h / 2 - 4); c.lineTo(2, h / 2 + 30); c.lineTo(20, h / 2 - 4); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 30); c.fill(); c.shadowBlur = 0; c.stroke();
    c.beginPath(); c.moveTo(-12, h / 2 - 6); c.lineTo(2, h / 2 + 24); c.lineTo(17, h / 2 - 6); c.closePath(); c.fill();
    if ((t - t0) % 0.7 < 0.42) { c.fillStyle = UI.navy; c.fillRect(-w / 2 + 34, -24, 7, 48); }
    if (from) tr.drawChip(c, 0, -h / 2 - 16, { from, size: 23, t }); c.restore(); });
}
/** the numbered chapter card of the three futures */
function numCard(S, t, { n, text, color, t0 = 0.05, tText }) {
  const k = ease.outBack(clamp((t - t0) / 0.32)), k2 = ease.outBack(clamp((t - tText) / 0.26)); if (t < t0) return;
  S.ov.add((c) => { c.save(); c.translate(lerp(-500, 520, k), 520); c.rotate(-0.045); c.shadowColor = 'rgba(10,4,40,0.5)'; c.shadowBlur = 40; c.shadowOffsetY = 16;
    c.fillStyle = '#fff6e6'; c.beginPath(); c.roundRect(-370, -330, 740, 660, 60); c.fill(); c.shadowColor = 'transparent';
    c.strokeStyle = color; c.lineWidth = 16; c.beginPath(); c.roundRect(-342, -302, 684, 604, 44); c.stroke();
    txt(c, String(n), 0, -78, 390, color); if (t > tText) { c.translate(0, 190); c.scale(k2, k2); txt(c, text, 0, 0, 92, UI.ink, 620); } c.restore(); });
}
const lionCat = (S) => { const c = new Cat({ parent: S.scene }); c.attach(K.cardboardMane({ seed: 3 }), 'head');
  const ap = c.apply.bind(c); c.apply = () => { const o = ap(); c.eyes.forEach((e) => { e.pv.scale.z = 1.07; }); return o; }; return c; };   // narrowed cat pupils sink into the eyeball in close-ups: push them out a little
/** upright book facing +Z, spine on the left; setOpen(0..1) swings the cover */
function hingeBook({ parent, w = 0.9, h = 1.2, d = 0.2, color = 0x6a4bd6, lines, size = 0.13, back }) {
  const root = group({ parent }), m = toon(color, { spec: 0.2 }), pg = toon(0xfff6e6, { rim: 0 });
  mesh(geo.rbox(w, h, 0.03, 0.012), m, { parent: root, pos: [0, 0, -d / 2] }); mesh(geo.rbox(0.04, h, d, 0.015), m, { parent: root, pos: [-w / 2, 0, 0] });
  mesh(geo.box(w - 0.05, h - 0.06, d - 0.03), pg, { parent: root, pos: [0, 0, 0] });
  const hinge = group({ parent: root, pos: [-w / 2, 0, d / 2] }); mesh(geo.rbox(w, h, 0.03, 0.012), m, { parent: hinge, pos: [w / 2, 0, 0] });
  mesh(geo.plane(w - 0.06, h - 0.06), pg, { parent: hinge, pos: [w / 2, 0, -0.017], rot: [0, PI, 0], cast: false });
  const tx = canvasTex(512, Math.round(512 * h / w), (c, cw, ch) => { c.clearRect(0, 0, cw, ch); c.strokeStyle = 'rgba(255,220,140,0.9)'; c.lineWidth = 9; c.strokeRect(26, 26, cw - 52, ch - 52); lines.forEach((l, i) => txt(c, l, cw / 2, ch / 2 + (i - (lines.length - 1) / 2) * size * 1.25 * cw, size * cw, '#fff', cw * 0.84)); });
  mesh(geo.plane(w * 0.98, h * 0.98), toon(0xffffff, { map: tx.tex, transparent: true, flat: 0.6, rim: 0 }), { parent: hinge, pos: [w / 2, 0, 0.017], cast: false });
  return { root, setOpen: (k) => { hinge.rotation.y = -k * 2.75; } };
}
/** a person's speech bubble of two lines, tail straight down to `tip`; `lean` tilts the tail (the mirrored pair needs mirrored shapes) */
function speech(S, t, t0, lines, tip, lean) { const k = pop(t, t0, 0.26); if (k <= 0.01) return; S.ov.add((c) => { c.save(); c.translate(tip[0], tip[1]); c.scale(k, k); c.shadowColor = 'rgba(20,10,50,0.35)'; c.shadowBlur = 20; c.shadowOffsetY = 8; c.fillStyle = '#fff';
  c.beginPath(); c.roundRect(-195, -240, 390, 180, 50); c.fill(); c.shadowColor = 'transparent'; c.beginPath(); c.moveTo(-26 + 34 * lean, -70); c.quadraticCurveTo(14 * lean, -30, 0, -6); c.quadraticCurveTo(30 * lean + 14, -30, 26 + 34 * lean, -70); c.closePath(); c.fill();
  lines.forEach((l, i) => txt(c, l, 0, -182 + 66 * i, 60, UI.ink)); c.restore(); }); }
const tick = (S, x, y, k, s = 150) => { if (k <= 0.01) return; S.ov.add((c) => { c.save(); c.translate(x, y); c.scale(k, k); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 18; c.fillStyle = UI.green; c.beginPath(); c.arc(0, 0, s / 2, 0, 7); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#fff'; c.lineWidth = s * 0.13; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-s * 0.22, s * 0.02); c.lineTo(-s * 0.05, s * 0.19); c.lineTo(s * 0.24, -s * 0.17); c.stroke(); c.restore(); }); };

// ───────── 7.1 — the biggest question of all ─────────
const T1a = START, T1b = at('7.1', 'Would') - 0.12, T1c = at('7.1', 'A famous') - 0.12, T1d = at('7.1', 'if a lion') - 0.12, T1e = at('7.1', 'Not because') - 0.12, T1f = at('7.1', 'Because of', 2) - 0.12;
const T2a = bs('7.2') - 0.12;
const Q = { big: at('7.1', 'biggest') - T1a, q: at('7.1', 'question') - T1a };
const L1 = { any: at('7.1', 'anything') - T1b, say: at('7.1', 'say') - T1b };
const L3 = { lion: at('7.1', 'lion') - T1d, talk: at('7.1', 'talk') - T1d, not: at('7.1', "wouldn't") - T1d, und: at('7.1', 'understand') - T1d };
const L4 = { gram: at('7.1', 'grammar') - T1e }, L5 = { lion: at('7.1', 'lion', 2) - T1f };
// the bubbles that make the “?” (hook, stem, dot)
const QM = []; for (let i = 0; i < 9; i++) { const a = PI * 1.02 - i / 8 * PI * 1.36; QM.push([0.95 * Math.cos(a), 3.35 + 0.85 * Math.sin(a)]); } QM.push([0.12, 2.38], [0.02, 2.05], [0, 1.42]); QM.forEach((q) => { q[1] = 2.0 + (q[1] - 1.42) * 0.93; });

const s71 = [
  { id: '7.1a', start: T1a,
    build(S) { const R = { set: stages.voidStage(S), m: cast('mango', { acc: ['scarf'] }) }; S.scene.add(R.m.root);
      const b = canvasTex(256, 192, (c) => { c.clearRect(0, 0, 256, 192); c.shadowColor = '#63f5e1'; c.shadowBlur = 16; c.fillStyle = '#fff'; c.strokeStyle = '#63f5e1'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); c.moveTo(96, 134); c.lineTo(112, 174); c.lineTo(146, 134); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.roundRect(26, 26, 204, 112, 40); c.fill(); c.stroke(); c.shadowBlur = 0; c.beginPath(); c.moveTo(100, 130); c.lineTo(113, 166); c.lineTo(141, 130); c.closePath(); c.fill(); });
      R.b = QM.map(([x, y], i) => mesh(geo.plane(0.72, 0.54), toon(0xffffff, { map: b.tex, transparent: true, flat: 1, rim: 0 }), { parent: S.scene, pos: [x, y, 0.1 - 0.02 * i], cast: false }));
      R.g = glow(0x63f5e1, 5, 0.2, { parent: S.scene, pos: [0, 3, -0.6] }); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([1.1 - 0.7 * p, 0.95, 10.4 - 0.9 * p], [0, 2.3, 0], 32);
      R.b.forEach((b, i) => { const k = pop(t, 0.12 + i * 0.12, 0.3) * (1 + 0.14 * bump(t, Q.q + 0.03 * i, 0.4)); b.scale.setScalar(Math.max(0.001, k * (i === 11 ? 1.15 : 1))); b.position.set(QM[i][0] + 0.03 * Math.sin(t * 1.3 + i), QM[i][1] + 0.04 * Math.sin(t * 1.7 + i * 1.9), 0.1 - 0.02 * i); b.rotation.z = 0.08 * Math.sin(t * 1.1 + i * 2); });
      R.g.material.opacity = 0.1 + 0.14 * clamp(t / 1.5) + 0.15 * bump(t, Q.q, 0.5);
      const m = R.m; m.reset(t).idle(t); m.p.z = 0.7; m.p.yaw = 0.45; m.mood([[0, 'confused'], [0.7, 'surprise'], [Q.q, 'wow']], t); m.p.headPitch -= 0.42 * clamp(t / 0.7); m.p.lookY = clamp(t / 0.5); m.p.lean = -0.1 * clamp(t / 0.8); m.pose([[0, 'rest'], [Q.big, 'scratch']], t, 0.3); m.apply(); },
    sfx: [[0.1, 'pop', { gain: -8 }], [0.48, 'pop', { gain: -8, pitch: 2 }], [0.86, 'pop', { gain: -8, pitch: 4 }], [1.24, 'pop', { gain: -8, pitch: 6 }], [Q.q, 'timpani', { gain: -5 }]],
    doc: { visual: 'An enormous question mark, built entirely out of empty translation bubbles, assembles itself in the dark above a tiny Mango.', acting: 'Mango leans back, looks all the way up and slowly scratches his head; confusion turns to awe.', camera: 'Very wide and low, slow drift and push-in.', env: 'Black-violet void with one spotlight.', audio: 'Rising bubble pops, one soft timpani on “question”.', transition: 'Hard cut on “Would”.' } },
  { id: '7.1b', start: T1b,
    build(S) { const R = { set: stages.cyc(S, { color: 'teal', shadowSize: 5.5 }), m: cast('mango', { acc: ['scarf'] }), d: new Dog({ parent: S.scene, scale: 1.18 }), c: new Cat({ parent: S.scene, scale: 1.25 }), cow: new Cow({ parent: S.scene }), g: new Bird({ kind: 'goose', parent: S.scene, scale: 1.25 }), b: new Bee({ parent: S.scene, scale: 4.4 }), ph: props.phone({ parent: S.scene, scale: 1.25 }) }; S.scene.add(R.m.root); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.35 - 0.3 * p, 1.5, 8.5 - 0.5 * p], [0.1, 1.17, 0], 31);
      const { m, d, c, cow, g, b } = R;
      m.reset(t).idle(t); m.p.x = -3.0; m.p.z = 0.35; m.p.yaw = 0.95; m.p.lean = 0.16 * smooth01(t, 0.1, 0.5) + 0.12 * smooth01(t, L1.say - 0.2, L1.say + 0.2); m.mood([[0, 'hopeful'], [L1.any, 'surprise'], [L1.say + 0.5, 'awkward']], t); m.reach('R', [-2.38, 0.66, 0.85]); m.p.lookX = 0.4; m.apply();
      const q = m.handWorld('R'); R.ph.root.position.set(q.x + 0.04, q.y + 0.1, q.z + 0.05); R.ph.root.rotation.set(-0.15, -0.9, 0); R.ph.redraw((x, w, h) => tr.drawLive(x, w, h, { from: 'animals', state: 'listening', t }));
      d.reset(t).idle(t); d.p.x = -1.75; d.p.sit = 1; d.p.yaw = -0.2; d.express(t < L1.any ? 'happy' : 'confused'); d.p.headYaw += kf(t, [[0, -0.4], [L1.any, -0.4], [L1.any + 0.2, 0.6]]); d.apply();
      c.reset(t).idle(t); c.p.x = -0.65; c.p.lidU = Math.max(0.42, bump(t, 1.4, 0.8)); c.p.headYaw = 0.1; c.apply();
      cow.reset(t).idle(t).express('deadpan'); cow.p.x = 0.82; cow.p.z = -1.25; cow.p.yaw = -0.12; cow.p.chew = 0.5; cow.apply();
      g.reset(t).idle(t).express('judging'); g.p.x = 2.3; g.p.yaw = -0.45; g.p.headYaw += 0.5 * bump(t, L1.any, 0.8); g.apply();
      b.reset(t).idle(t).express(t < L1.say ? 'neutral' : 'determined'); b.p.x = 3.3; b.p.y = 1.0 + 0.05 * Math.sin(t * 3); b.p.z = 0.2; b.p.yaw = -0.5; b.apply();
      [[d.headWorld(0, 0.26, 0), 'dog'], [c.headWorld(0, 0.28, 0), 'cat'], [cow.headWorld(0, 0.45, 0), 'cow'], [g.headWorld(0, 0.17, 0), 'goose'], [b.headWorld(0, 0.6, 0), 'bee']].forEach(([a, from], i) => emptyBubble(S, t, { at: a, from, t0: 0.25 + 0.17 * i, dy: -98 })); },
    sfx: [[0, 'whoosh', { gain: -8 }], [0.05, 'tr_listen', { gain: -4 }], ...[0, 1, 2, 3, 4].map((i) => [0.25 + 0.17 * i, 'pop', { gain: -8, pitch: i, pan: -0.4 + 0.25 * i }]), [L1.say + 0.35, 'cricket', { gain: -3 }]],
    doc: { visual: 'Mango holds out the phone to a line of animals – Biscuit, Duchess, the cow, the goose and a bee. Over every head hangs an empty translated bubble with a blinking cursor.', acting: 'Mango leans in, hopeful, then awkward; Biscuit glances down the line for help, Duchess blinks slowly, the cow chews, the goose judges. Nobody speaks.', camera: 'Frontal group shot, slow push-in.', env: 'Clean teal studio.', audio: 'Five small pops, then one lonely cricket.', transition: 'Hard cut to the study.' } },
  { id: '7.1c', start: T1c,
    build(S) { const rm = rooms.room(S, { w: 11, d: 9, h: 5, wallZ: -1.8, wall: 0x2f4f4a, wall2: 0x294641, floor: 'wood', look: { lightCol: 0xffe9c8, shadeCol: 0x7a6aa8 }, light: { dir: [0.5, 0.8, 0.5], focus: [0, 0.8, 0], size: 4 } });
      for (const x of [-2.15, 0, 2.15]) rooms.shelf({ parent: S.scene, pos: [x, 0, -1.6], w: 2.05, levels: 5 });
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
      const sh = stages.lightShaft({ parent: S.scene, color: 0xfff0c0, from: [2.6, 4.4, 1.0], to: [0.45, 0.9, 0], r0: 0.15, r1: 0.75, opacity: 0.32 }), dust = F.dustMotes({ parent: S.scene, pos: [0.9, 1.7, 0.4], n: 30, area: [1.6, 1.6, 1] });
      const m = cast('mango', { acc: ['scarf'] }); S.scene.add(m.root); return { rm, sh, dust, m }; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.5 - 0.3 * p, 1.3, 4.7 - 0.45 * p], [-0.05, 1.12, 0], 30); R.dust.update(t); R.sh.setOpacity(0.18 + 0.2 * clamp(t / 0.5));
      const m = R.m; m.reset(t).idle(t); m.p.x = -1.02; m.p.z = 0.3; m.p.yaw = 0.75; m.mood([[0, 'surprise'], [0.75, 'thinking'], [1.75, 'proud']], t); m.pose([[0, 'behind'], [0.75, 'chin']], t, 0.3); m.p.lookX = 0.7 * (1 - smooth01(t, 1.7, 1.9)); m.p.lookY = 0.3; m.p.headPitch -= 0.12 * smooth01(t, 1.7, 2); m.apply(); },
    sfx: [[0, 'whoosh', { gain: -8 }], [0.15, 'magic', { gain: -12 }], [0.75, 'swish', { gain: -8 }]],
    doc: { visual: 'A study lined with books. A beam of light falls on the marble bust of a bearded, entirely generic thinker; the brass plate says “a famous philosopher”.', acting: 'Mango studies the bust, then copies its pose – hand on chin, chin up, very deep.', camera: 'Medium two-shot, slow push-in.', env: 'Dark green study, wall-to-wall books, dust in the light.', audio: 'A faint shimmer and cloth swish.', transition: 'Hard cut to a theatre.' } },
  { id: '7.1d', start: T1d,
    build(S) { const R = stages.curtainStage(S); R.easel.visible = false; R.mic = stages.micStand({ parent: S.scene, pos: [-0.4, 0, 0.6], rot: [0, 0.5, 0], h: 0.3 }); R.c = lionCat(S); R.sp = stages.spotlight({ parent: S.scene, color: 0xfff0c8, from: [-1.2, 4.2, 2.2], radius: 0.8, opacity: 0.2, poolOpacity: 0.4, lamp: false }); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.1, 0.85, 4.4 - 0.75 * p], [0.05, 0.76, 0.2], 28); R.sp.aim(0, 0.3);
      S.stage.look({ skyTop: 0x0c0718, skyBottom: 0x160d28, lightCol: 0xfff0d8, shadeCol: 0x7a62a8 });
      const c = R.c, w = clamp(t / 0.85); c.reset(t).idle(t); c.p.x = 1.55 * (1 - w); c.p.z = 0.3; c.walk(-c.p.x / Cat.STRIDE, w < 1 ? 1 : 0); if (w >= 1) c.p.stand = 1 - smooth01(t, 0.85, 1.05); c.p.yaw = -PI / 2 * (1 - smooth01(t, 0.72, 0.98));
      const talk = t > L3.talk && t < L3.und ? 0.35 + 0.6 * Math.abs(Math.sin((t - L3.talk) * 7)) : 0; c.p.mouth = talk; c.p.headPitch = -0.12 * clamp(talk); c.p.headTilt = 0.08 * Math.sin(t * 3) * clamp(talk); if (t > L3.und + 0.1) c.p.lidU = 0.5; c.apply();
      const a = c.headWorld(0, 0.36, 0), hq = S.stage.project(c.headWorld(0, -0.05, 0)); S.ov.add((x) => { const g = x.createRadialGradient(hq[0], hq[1], 260, hq[0], hq[1], 800); g.addColorStop(0, 'rgba(12,4,26,0)'); g.addColorStop(1, 'rgba(12,4,26,0.8)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }); tr.say(S, t, { text: 'roar and so on and so on', from: 'lion', at: a, t0: L3.talk + 0.05, t1: L3.und - 0.08, decode: 9, maxWidth: 380 });
      tr.chip(S, t, { state: 'error', text: 'meaning unclear', x: 960, y: 215, size: 62, t0: L3.und, rot: -0.02 }); },
    sfx: [[0, 'clunk', { gain: -6 }], [0.2, 'footstep', { n: 3, gain: -10 }], [L3.talk, 'meow', { pitch: -7 }], [L3.talk + 0.4, 'tr_think', { dur: 1.1 }], [L3.und, 'tr_error']],
    doc: { visual: 'A theatre, one spotlight, a small microphone. Duchess strolls on in a cardboard lion’s mane and speaks. The “lion → english” bubble never stops scribbling, then gives up: “meaning unclear”.', acting: 'Unhurried entrance, sits, delivers her line with full conviction, then half-closes her eyes.', camera: 'Low stage-front framing, push-in.', env: 'Red velvet curtain, footlights.', audio: 'Spotlight clunk, four soft paws, one very low meow, decoding ticks, error tones.', transition: 'Hard cut on “Not”.' } },
  { id: '7.1e', start: T1e,
    build(S) { const R = { set: stages.cyc(S, 'paper'), bk: hingeBook({ parent: S.scene, w: 1.05, h: 1.4, d: 0.09, color: 0xc8553d, lines: ['lion', 'grammar', '', 'complete'], size: 0.17 }), c: lionCat(S) }; return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), k = ease.outBack(clamp(t / 0.36)); S.stage.cam([0.05, 1.0, 4.4 - 0.2 * p], [0.02, 0.88, 0], 28);
      R.bk.root.position.set(lerp(3.4, 0.42, k), 0.78, 0); R.bk.root.rotation.set(-0.05, -0.18, 0.03 * wobble(t, 0.36, 5, 6)); R.bk.root.scale.setScalar(1 - 0.03 * (bump(t, 0.5, 0.14) + bump(t, 0.72, 0.14) + bump(t, 0.94, 0.14)));
      const c = R.c; c.reset(t).idle(t); c.p.x = -0.95; c.p.z = 0.25; c.p.yaw = 0.3; c.p.headYaw = 0.35 * (1 - smooth01(t, 0.95, 1.2)); c.p.lidU = 0.35 + 0.65 * bump(t, 1.05, 0.4); c.apply();
      [0, 1, 2].forEach((i) => { const q = S.stage.project([0.41 - 0.27 + 0.27 * i, 0.67, 0.06]); tick(S, q[0], q[1] + 2 - 3 * i, ease.outBack(clamp((t - 0.46 - 0.22 * i) / 0.16)), 104); }); },
    sfx: [[0, 'swish'], [0.46, 'ding', { gain: -4 }], [0.68, 'ding', { gain: -4, pitch: 2 }], [0.9, 'ding', { gain: -4, pitch: 4 }]],
    doc: { visual: 'A slim book slides in: “lion grammar – complete”. Three green ticks land on it.', acting: 'Duchess, still in the mane, glances at it and blinks. Obviously.', camera: 'Clean product shot, tiny push-in.', env: 'Paper-coloured studio.', audio: 'A swish and three rising dings.', transition: 'Cut on “Because” to an extreme close-up.' } },
  { id: '7.1f', start: T1f,
    build(S) { const R = stages.curtainStage(S); R.easel.visible = false; R.c = lionCat(S); return R; },
    update(S, t, R) { S.stage.look({ skyTop: 0x0c0718, skyBottom: 0x160d28, lightCol: 0xfff0d8, shadeCol: 0x6a5298, rim: 0.7, shadows: false }); S.stage.light([0.35, 0.55, 0.8], [0, 0.5, 0.3], 1.6);
      const c = R.c; c.reset(t).idle(t, 0.35).express('neutral'); c.p.z = 0.3; c.p.headYaw = c.p.headTilt = 0; c.p.lookX = c.p.lookY = 0; c.p.lidU = 0.24 + 0.76 * bump(t, L5.lion + 0.75, 0.62); c.p.blink = 0; c.apply();
      const h = c.headWorld(0, 0, 0), p = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([h.x, h.y + 0.02, h.z + 1.6 - 0.62 * p], [h.x, h.y - 0.015, h.z], 24); S.ov.add((x) => { const g = x.createRadialGradient(W / 2, 500, 330, W / 2, 500, 1000); g.addColorStop(0, 'rgba(10,3,20,0)'); g.addColorStop(1, 'rgba(10,3,20,0.92)'); x.fillStyle = g; x.fillRect(0, 0, W, H); });
      S.ov.label({ text: 'because of the lion', x: 960, y: 955, size: 96, t, t0: L5.lion - 0.02 }); },
    sfx: [[0, 'music_stop', { dur: 1.5 }], [0.1, 'heartbeat', { n: 2, gain: -8 }], [L5.lion, 'purr', { dur: 1.3, gain: -4, pitch: -4 }]],
    doc: { visual: 'Extreme close-up of her eyes inside the cardboard mane: calm, flat, unreadable. Label: “because of the lion”.', acting: 'She looks straight into the lens. One slow blink. Nothing else.', camera: 'Very slow push-in on the eyes.', env: 'The dark theatre, blurred to black and red.', audio: 'Music drops out; a heartbeat, then a deep purr.', transition: 'Cut to a clean diagram.' } },
];

// ───────── 7.2 — he lives in smell ─────────
const T2b = at('7.2', 'But') - 0.12, T2c = at('7.2', 'To him') - 0.1, T2d = at('7.2', 'A bee') - 0.08, T2e = at('7.2', 'A bat') - 0.1, T2f = at('7.2', 'So') - 0.12, T2g = at('7.2', 'There') - 0.12, T3a = bs('7.3') - 0.12;
const D1 = { needs: at('7.2', 'needs') - T2a, tr: at('7.2', 'translator') - T2a, two: at('7.2', 'two') - T2a, share: at('7.2', 'share') - T2a, world: at('7.2', 'world') - T2a };
const D2 = { dog: at('7.2', 'dog') - T2b, not: at('7.2', "doesn't") - T2b, your: at('7.2', 'your', 2) - T2b, he: at('7.2', 'He lives') - T2b, smell: at('7.2', 'smell') - T2b };
const D3 = { post: at('7.2', 'lamp') - T2c, chat: at('7.2', 'chat') - T2c }, D4 = { colors: at('7.2', 'colors') - T2d, names: at('7.2', 'names') - T2d };
const D6 = { word: at('7.2', 'word') - T2f, smell: at('7.2', 'smell', 2) - T2f }, D7 = { one: at('7.2', 'one', 1) - T2g };
const SCENT = ['255,92,150', '255,204,64', '120,226,90', '96,170,255', '196,120,255'];
/** scent, painted in light over a greyed world: ribbons along the pavement and puffs from the posts */
function scents(S, t, { x0 = -3, x1 = 7, clipX = 0, k = 1, posts = [], rows = 5, zs = [-0.75, -0.35, 0.05], ys = [0.14, 0.23, 0.32] }) {
  const rib = SCENT.slice(0, rows).map((col, i) => { const pts = []; for (let j = 0; j <= 44; j++) { const x = lerp(x0, x1, j / 44), q = S.stage.project([x, ys[i] + (ys[i] > 0.1 ? 0.09 : 0.03) * Math.sin(x * 2 + t * 1.7 + i), zs[i] + 0.22 * Math.sin(x * 1.1 + i * 1.9 - t * 0.6)]); if (q[2] < 1) pts.push(q); } return { col, pts }; });
  const pf = []; posts.forEach(([x, y, z], n) => { for (let i = 0; i < 6; i++) { const u = (t * 0.55 + i / 6 + n * 0.17) % 1, q = S.stage.project([x + 0.2 * Math.sin(i * 2.4 + u * 4), y + 1.15 * u, z + 0.1]), e = S.stage.project([x, y, z]), f = S.stage.project([x + 1, y, z]); pf.push([q[0], q[1], (0.12 + 0.2 * u) * Math.abs(f[0] - e[0]), SCENT[(i + n) % 5], Math.sin(u * PI)]); } });
  S.ov.add((c) => { c.save(); c.beginPath(); c.rect(clipX, 0, W - clipX, H); c.clip(); c.globalCompositeOperation = 'screen'; c.lineCap = c.lineJoin = 'round';
    for (const { col, pts } of rib) { if (pts.length < 2) continue; for (const [w, a] of [[60, 0.14], [30, 0.26], [12, 0.75]]) { c.strokeStyle = `rgba(${col},${a * k})`; c.lineWidth = w; c.beginPath(); pts.forEach((q, j) => (j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); } }
    for (const [x, y, r, col, a] of pf) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${0.62 * a * k})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    c.restore(); });
}
/** drain the colour out of everything right of clipX, except a soft hole around the dog */
function greyWorld(S, clipX, [hx, hy], r, k = 1) { S.ov.add((c) => { c.save(); c.beginPath(); c.rect(clipX, 0, W - clipX, H); c.clip();
  for (const [op, col, a] of [['saturation', '128,128,128', 1], ['multiply', '92,96,140', 0.85]]) { const g = c.createRadialGradient(hx, hy, r * 0.5, hx, hy, r); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a * k})`); c.globalCompositeOperation = op; c.fillStyle = g; c.fillRect(0, 0, W, H); }
  c.restore(); }); }
const POST = [2.2, 0, -1.15];
function sniffBuild(S) { const R = { set: city.street(S, { time: 'day', smileys: false, traffic: 0 }), d: new Dog({ parent: S.scene }) }; S.stage.light([0.45, 0.8, 0.55], [2, 0.3, -0.8], 3); return R; }
/** Biscuit, nose at the foot of the lamp post; u = how deep the sniff is */
function sniffDog(R, t, u) { const d = R.d; d.reset(t).idle(t, 0.5); d.p.x = 1.42; d.p.z = -0.92; d.p.yaw = 1.62; d.p.headDrop = 0.85 * u; d.p.headPitch = 0.42 * u + 0.05 * Math.sin(t * 22) * u; d.p.headYaw = -0.25 + 0.05 * Math.sin(t * 5); d.p.tail = 1; return d; }

const s72 = [
  { id: '7.2a', start: T2a,
    build: (S) => ({ set: stages.cyc(S, 'sky') }),
    update(S, t) { const p = tw(t, 0, S.dur, 0, 1); S.stage.cam([0, 1.4, 6 - 0.4 * p], [0, 1.2, 0], 30);
      const h1 = pop(t, 0.12, 0.35), h2 = pop(t, 0.3, 0.35), c1 = ease.outBack(clamp((t - D1.needs) / 0.4)), c2 = ease.outBack(clamp((t - D1.two + 0.05) / 0.4)), sh = smooth01(t, D1.share - 0.25, D1.share + 0.3), face = pop(t, D1.tr - 0.1, 0.35), dx = lerp(330, 178, sh), sway = 5 * Math.sin(t * 1.6);
      S.ov.add((c) => { c.save(); c.translate(960, 540); c.scale(1 + 0.03 * p, 1 + 0.03 * p); c.translate(-960, -540);
        const world = (s, k, col, line) => { if (k <= 0) return; const x = 960 + s * dx, y = 385 + s * sway; c.fillStyle = `rgba(${col},0.78)`; c.strokeStyle = line; c.lineWidth = 9; c.beginPath(); c.arc(x, y, 292 * k, 0, 7); c.fill(); c.stroke(); c.save(); c.translate(x + s * 120, y); c.scale(k, k); txt(c, 'my', 0, -34, 58, UI.navy); txt(c, 'world', 0, 34, 58, UI.navy); c.restore();
          c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(960 + s * (dx + 205 - 24 * i + (i - 2) * 10), 672 + 28 * i, (17 - 4 * i) * k, 0, 7); c.fill(); } };
        world(-1, c1, '255,196,92', '#fff'); world(1, c2, '255,140,170', '#fff');
        const icon = face * (1 - sh); if (icon > 0.01) { c.fillStyle = UI.navy; c.beginPath(); c.roundRect(960 - 95 * icon, 385 - 95 * icon, 190 * icon, 190 * icon, 52 * icon); c.fill(); }
        if (sh > 0) { c.save(); c.beginPath(); c.arc(960 - dx, 385 - sway, 292, 0, 7); c.clip(); c.beginPath(); c.arc(960 + dx, 385 + sway, 292, 0, 7); c.fillStyle = `rgba(20,26,51,${0.92 * sh})`; c.fill(); c.restore(); }
        if (face > 0) drawAIFace(c, 960, 385 - 10 * sh * Math.abs(Math.sin((t - D1.share) * 4)), lerp(118, 170, sh) * face, { blink: bump(t, D1.world + 0.3, 0.18) });
        for (const [s, k, sp] of [[-1, h1, 'human'], [1, h2, 'dog']]) { if (k <= 0) continue; const x = 960 + s * (dx + 300), y = 880 + 6 * Math.sin(t * 2.2 + s); c.save(); c.translate(x, y); c.rotate(s * 0.04 * Math.sin(t * 2 + s)); tr.drawSpecies(c, sp, 0, 0, 300 * k, UI.navy); c.restore(); }
        c.restore(); });
      S.ov.label({ text: 'shared world', x: 960, y: 905, size: 88, t, t0: D1.world - 0.05, arrowTo: [960, 640], arrowFrom: [0, -62], bend: 0.12 }); },
    sfx: [[0, 'swish'], [0.12, 'pop'], [0.3, 'pop', { pitch: 3 }], [D1.tr - 0.1, 'bot_talk', { gain: -6 }], [D1.needs, 'bubble_pop'], [D1.two - 0.05, 'bubble_pop', { pitch: 3 }], [D1.share + 0.22, 'chime'], [D1.world, 'scribble', { gain: -8 }]],
    doc: { visual: 'A clean diagram: a human head and a dog’s head, each with a big circle, “my world”. The app’s smiley waits, small, between them; the circles slide together and it sits happily in the overlap: “shared world”.', acting: 'The heads bob; the smiley hops and blinks, proud of its spot.', camera: 'Flat graphic with a gentle push-in.', env: 'Pale blue studio.', audio: 'Soft pops, a chime when the circles meet.', transition: 'Hard cut to the street on “But”.' } },
  { id: '7.2b', start: T2b,
    build(S) { const R = { set: city.street(S, { time: 'day', smileys: false, traffic: 2 }), m: cast('mango', { acc: ['scarf'] }), d: new Dog({ parent: S.scene }), l: props.cable({ parent: S.scene, from: [0, 0.6, 0], to: [1, 0.5, 0], sag: 0.12, color: 0xe8453c, r: 0.014 }) }; S.scene.add(R.m.root); return R; },
    update(S, t, R) { const x = -1.35 + 0.42 * t, { m, d } = R; S.stage.cam([x + 1.05, 1.25, 5.6], [x + 1.05, 1.0, -0.3], 32); S.stage.light([0.45, 0.8, 0.55], [x + 1, 0.4, 0], 4.5); R.set.update(t);
      m.reset(t).idle(t); m.p.x = x; m.p.z = 0.15; m.p.yaw = PI / 2 - 0.45; m.walk(t * 1.15, 0.8); m.mood([[0, 'happy'], [D2.not, 'confused'], [D2.your + 0.3, 'pleased']], t); m.reach('R', [x + 0.42, 0.62, 0.42]); m.p.lookX = 0.35; m.p.lookY = -0.2; m.apply();
      const sn = smooth01(t, D2.he - 0.1, D2.he + 0.35); d.reset(t).idle(t); d.p.x = x + 1.75; d.p.z = 0.25; d.p.yaw = PI / 2 - 0.4; d.walk(t * 0.42 / Dog.STRIDE, 1); d.express(t < D2.he ? 'happy' : 'excited'); d.p.headPitch += 0.28 * sn; d.p.headYaw += 0.25 * Math.sin(t * 3) * sn; d.apply();
      const h = m.handWorld('R'), n = d.headWorld(0, -0.26, -0.06); R.l.set([h.x, h.y, h.z], [n.x, n.y, n.z], 0.12);
      const w = tw(t, D2.not - 0.1, D2.your + 0.15, 0, 1, ease.inOut), cx = lerp(W + 40, 900, w), c0 = d.headWorld(0, -0.18, -0.12), q = S.stage.project(c0);
      if (w > 0) { greyWorld(S, cx, q, 265); scents(S, t, { x0: x - 1, x1: x + 5.5, clipX: cx, k: 0.6 + 0.4 * sn, zs: [-1.0, -0.62, 0.95, 1.4, 1.85], ys: [0.62, 0.3, 0.05, 0.05, 0.05], posts: [POST, [x + 3.2, 0, 0.5]] }); S.ov.add((c) => { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 24; c.fillStyle = '#fff'; c.fillRect(cx - 5, 0, 10, H); c.restore(); }); }
      S.ov.label({ text: 'his world', x: 1450, y: 215, size: 104, t, t0: D2.he, arrowTo: [q[0] + 70, q[1] - 105], arrowFrom: [-40, 70], bend: -0.2 }); },
    sfx: [[0, 'birds', { dur: 3.4, gain: -10 }], [0.1, 'footstep', { n: 5, gain: -10 }], [D2.not - 0.1, 'whoosh'], [D2.your + 0.1, 'magic', { gain: -6 }], [D2.he, 'pop'], [D2.he + 0.3, 'sniff'], [D2.smell + 0.1, 'sniff', { pitch: 1 }]],
    doc: { visual: 'Mango walks Biscuit down the street. A wipe crosses the frame and stops between them: on Mango’s side the sunny street, on Biscuit’s side the same street drained of colour, with glowing ribbons of scent along the pavement and puffs rising from every post. Label: “his world”.', acting: 'Mango strolls, notices nothing; Biscuit’s nose goes down and his tail speeds up.', camera: 'Sideways tracking shot.', env: 'Toy-town street, half sun, half scent.', audio: 'Birdsong, steps, a whoosh, a shimmer, sniffing.', transition: 'Cut close to the lamp post.' } },
  { id: '7.2c', start: T2c,
    build(S) { const R = sniffBuild(S); R.card = card2d(520, 930, 0.75); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), join = 1.92; S.stage.cam([2.55, 0.62, 2.35 - 0.2 * p], [2.52, 0.62, -1.1], 30); R.set.update(t);
      const d = sniffDog(R, t, 1 - 0.75 * smooth01(t, join, join + 0.25)); d.mood([[0, 'neutral'], [D3.post + 0.1, 'happy'], [join + 0.05, 'excited']], t); d.p.blink = t < join ? 0.75 : -1; d.apply(); const q = S.stage.project(d.headWorld(0, -0.1, 0));
      greyWorld(S, 0, [q[0] - 60, q[1] + 60], 520, 0.75); scents(S, t, { x0: 0, x1: 5, posts: [POST, [2.25, 0.02, -1.05]], rows: 3, k: 0.8 });
      const msgs = ['rex was here', 'rex was here again', 'who is rex', 'new here. hi.'].map((text, i) => ({ who: ['rex', 'rex', 'bella', 'momo'][i], text })), k = clamp((Math.floor(t * 15) / 15 - 0.27) / 1.45);
      R.card.paint((c, w, h) => { tr.drawChat(c, w, h, { title: 'lamp post', sub: '14 members', msgs, k }); const a = pop(t, join, 0.3); if (a > 0.01) { c.save(); c.translate(w / 2, h - 46); c.scale(a * 0.75, a * 0.75); c.fillStyle = UI.mint; c.beginPath(); c.roundRect(-235, -34, 470, 68, 34); c.fill(); txt(c, 'biscuit joined the chat', 0, 2, 36, UI.navy, 430); c.restore(); } }, k + '/' + pop(t, join, 0.3).toFixed(3));
      R.card.show(S, 1480, 540, { k: ease.outBack(clamp((t - 0.04) / 0.28)), rot: 0.025 }); },
    sfx: [[0, 'sniff', { gain: 2 }], [0.05, 'swish', { gain: -6 }], [0.35, 'notify', { gain: -8 }], [0.7, 'blip'], [1.06, 'blip', { pitch: 2 }], [1.4, 'blip', { pitch: 4 }], [1.92, 'notify'], [2.05, 'bark', { gain: -7 }]],
    doc: { visual: 'Biscuit sniffs the foot of a lamp post. Beside him its group chat opens – “lamp post · 14 members”: “rex was here”, “rex was here again”, “who is rex”, “new here. hi.” Then: “biscuit joined the chat”.', acting: 'Deep, eyes-half-shut concentration; then his head pops up and he beams.', camera: 'Low close-up at nose height, slow push-in.', env: 'The greyed street, colours curling round the post.', audio: 'Big sniff, message blips, a notification and one happy yap.', transition: 'Hard cut to a flower on “A bee”.' } },
  { id: '7.2d', start: T2d,
    build(S) { const R = { set: stages.cyc(S, { color: 'grass' }), f: flower({ parent: S.scene, pos: [0.1, 0, 0.1], scale: 1.75, color: 0xffd52e, centre: 0xe89a1c, tilt: 0.55 }), b: new Bee({ parent: S.scene, scale: 2.7 }), m: cast('mango', { acc: ['scarf'] }) }; S.scene.add(R.m.root); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), u = ease.out(clamp(t / 1.05)), uv = smooth01(t, D4.colors - 0.1, D4.colors + 0.45); S.stage.cam([0.1, 1.2, 3.75 - 0.25 * p], [0.05, 0.92, 0], 30); R.f.setUV(uv);
      const m = R.m; m.reset(t).idle(t); m.p.x = -0.98; m.p.z = -0.12; m.p.yaw = 0.7; m.mood([[0, 'pleased'], [D4.colors + 0.2, 'confused'], [D4.names, 'suspicious']], t); m.p.lookX = 0.6; m.p.lean = 0.1 + 0.08 * smooth01(t, D4.colors, D4.names); m.gesture('behind'); m.apply();
      const b = R.b; b.reset(t).idle(t).express(uv > 0.3 ? 'happy' : 'determined'); b.p.x = lerp(2.4, 0.9, u) + 0.05 * Math.sin(t * 2.3); b.p.y = lerp(1.65, 1.22, u) + 0.04 * Math.sin(t * 5); b.p.z = 0.35; b.p.yaw = -0.95; b.apply();
      if (uv > 0) { const q = S.stage.project(R.f.anchor('centre')); S.ov.add((c) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], 330); g.addColorStop(0, `rgba(220,60,255,${0.42 * uv})`); g.addColorStop(1, 'rgba(120,40,255,0)'); c.fillStyle = g; c.fillRect(q[0] - 330, q[1] - 330, 660, 660); c.restore(); }); }
      S.ov.label({ text: 'yellow.', x: 330, y: 165, size: 92, color: '#ffe14a', t, t0: 0.3 });
      const k = pop(t, D4.names - 0.75, 0.3); if (k > 0.01) S.ov.add((c) => { c.save(); c.translate(1585, 830); c.rotate(0.03); c.scale(k, k); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 26; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-170, -165, 340, 330, 28); c.fill(); c.shadowColor = 'transparent'; const g = c.createLinearGradient(-150, -145, 150, 70); g.addColorStop(0, '#ff3fd0'); g.addColorStop(0.5, '#8a2bff'); g.addColorStop(1, `hsl(${265 + 25 * Math.sin(t * 3)},90%,30%)`); c.fillStyle = g; c.beginPath(); c.roundRect(-150, -145, 300, 215, 16); c.fill(); txt(c, '(no word)', 0, 118, 56, UI.ink); c.restore(); });
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: 0.12 }); },
    sfx: [[0, 'bee', { dur: 2.7 }], [0.3, 'pop', { gain: -4 }], [D4.colors - 0.05, 'magic', { gain: -4 }], [D4.names - 0.75, 'pop', { pitch: 4 }]],
    doc: { visual: 'A big plain daisy. As a bee flies up, a hidden ultraviolet bullseye lights up on its petals. Mango’s caption: “yellow.” The bee’s caption: a colour swatch labelled “(no word)”. Pill: “real today”.', acting: 'Mango is content with “yellow”, then leans in, suspicious; the bee is delighted.', camera: 'Medium close-up, slow push-in.', env: 'Plain grass-green studio.', audio: 'A buzzing bee, a shimmer as the pattern appears.', transition: 'Smash cut to darkness.' } },
  { id: '7.2e', start: T2e,
    build(S) { S.stage.look({ skyTop: 0x05060f, skyBottom: 0x0b0e22, lightCol: 0xe4eaff, shadeCol: 0x3a4478, skyCol: 0x46549a, groundCol: 0x0c1024, rimCol: 0x8fb0ff, rim: 0.5, fogNear: 30, fogFar: 60 }); S.stage.light([-0.3, 0.8, 0.5], [0, 0.8, 0], 5);
      const D = toon(0x161b3a, { rim: 0.3 }); mesh(geo.plane(30, 20), toon(0x0d1124, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false }); mesh(geo.plane(30, 10), toon(0x0a0d1e, { rim: 0 }), { parent: S.scene, pos: [0, 4, -2.2], cast: false });
      // [centre, size]: armchair · table · bookcase · picture · side table and lamp
      const B = [[[-2.3, 0.35, -0.6], [1.3, 0.4, 0.9]], [[-2.3, 0.85, -0.95], [1.3, 0.75, 0.25]], [[-3.0, 0.62, -0.6], [0.22, 0.32, 0.95]], [[-1.6, 0.62, -0.6], [0.22, 0.32, 0.95]],
        [[0.25, 0.62, 0.1], [1.5, 0.08, 0.75]], [[-0.4, 0.29, 0.1], [0.08, 0.58, 0.6]], [[0.9, 0.29, 0.1], [0.08, 0.58, 0.6]], [[0.2, 0.83, 0.05], [0.24, 0.34, 0.24]],
        [[2.6, 1.05, -1.5], [1.4, 2.1, 0.5]], [[2.6, 0.72, -1.24], [1.22, 0.05, 0.05]], [[2.6, 1.38, -1.24], [1.22, 0.05, 0.05]], [[-0.1, 1.95, -2.15], [1.2, 0.85, 0.05]]];
      B.forEach(([p, s]) => mesh(geo.rbox(...s, 0.02), D, { parent: S.scene, pos: p })); return { B, b: new Bat({ parent: S.scene, scale: 2.1, colors: {} }), gl: glow(0x8fb4ff, 2.6, 0.32, { parent: S.scene }) }; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1), cam = [0.35 - 0.5 * p, 1.75, 7.0 - 0.35 * p]; S.stage.cam(cam, [0, 1.22, -0.4], 31);
      const pos = (s) => [lerp(-3.1, 2.3, clamp((s + 0.1) / 2.7)), 2.05 + 0.1 * Math.sin(s * 2.4), 0.7], P = pos(t), b = R.b;
      b.reset(t).flap(t * 3); b.p.hang = 0; b.p.yaw = 0.75; [b.p.x, b.p.y, b.p.z] = P; b.p.roll = 0.1 * Math.sin(t * 2.4); const PINGS = [0.08, 0.55, 1.02, 1.49, 1.96], V = 4.4; b.p.mouth = 0.45 + 0.5 * PINGS.reduce((a, q) => a + bump(t, q - 0.06, 0.3), 0); b.p.ears = 1; b.apply(); R.gl.position.set(P[0], P[1], P[2] - 0.5);
      const lines = [], src = PINGS.filter((q) => t > q).map((q) => [pos(q), (t - q) * V]);
      for (const [c, s] of R.B) { const h = s.map((v) => v / 2 + 0.004), vis = (ax, sg) => (cam[ax] - (c[ax] + sg * h[ax])) * sg > 0;
        for (let ax = 0; ax < 3; ax++) for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) { const a1 = (ax + 1) % 3, a2 = (ax + 2) % 3; if (!vis(a1, s1) && !vis(a2, s2)) continue; const n = Math.max(1, Math.round(s[ax] / 0.24)); let prev = null;
          for (let i = 0; i <= n; i++) { const q = [0, 0, 0]; q[ax] = c[ax] + lerp(-h[ax], h[ax], i / n); q[a1] = c[a1] + s1 * h[a1]; q[a2] = c[a2] + s2 * h[a2]; let e = 0; for (const [o, r] of src) { const d = r - Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]); if (d > -0.15) e = Math.max(e, d < 0 ? 1 + d / 0.15 : Math.exp(-d * 0.62)); }
            const sp = S.stage.project(q), pt = [sp[0] + 2.5 * noise1(i * 3.1 + ax, s1 + 5), sp[1] + 2.5 * noise1(i * 2.3 + ax, s2 + 9), e]; if (prev) lines.push([prev, pt]); prev = pt; } } }
      const rings = src.map(([o, r]) => { const q = S.stage.project(o), q2 = S.stage.project([o[0] + 1, o[1], o[2]]); return [q[0] + 30, q[1], r * (q2[0] - q[0]), r]; });
      S.ov.add((c) => { c.save(); c.lineCap = 'round'; const lv = Array.from({ length: 11 }, () => []); for (const l of lines) lv[Math.round((l[0][2] + l[1][2]) * 5)].push(l); for (const [w, al] of [[13, 0.16], [4.5, 1]]) { c.lineWidth = w; lv.forEach((ls, n) => { if (!n || !ls.length) return; c.strokeStyle = `rgba(150,225,255,${n / 10 * al})`; c.beginPath(); for (const [a, z] of ls) { c.moveTo(a[0], a[1]); c.lineTo(z[0], z[1]); } c.stroke(); }); }
        rings.forEach(([x, y, r, m], i) => { const a = clamp(1 - m / 5.2) * 0.75; if (a <= 0 || r < 40) return; c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 7 - m * 0.7; c.beginPath(); for (let j = 0; j <= 60; j++) { const g = j / 60 * 2 * PI, rr = r * (1 + 0.014 * Math.sin(g * 5 + i * 2)); c[j ? 'lineTo' : 'moveTo'](x + rr * Math.cos(g), y + rr * Math.sin(g)); } c.stroke(); }); c.restore(); });
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: 0.12 }); },
    sfx: [[0, 'bat', { gain: -2 }], [0.05, 'flap', { n: 6, gain: -8 }], [0.08, 'sonar', { gain: -2 }], [0.55, 'sonar', { gain: -5 }], [1.02, 'sonar', { gain: -5 }], [1.1, 'bat', { gain: -6 }], [1.49, 'sonar', { gain: -6 }]],
    doc: { visual: 'A pitch-dark room. A bat flies through, mouth open; hand-drawn rings spread from it, and wherever a ring passes, the outlines of armchair, table and bookcase light up and fade. Pill: “real today”.', acting: 'The bat flaps steadily, mouth opening on every ping.', camera: 'Wide, drifting against the flight.', env: 'A living room that only exists while it is being heard.', audio: 'Bat chitter, wing flaps, soft sonar pings.', transition: 'Hard cut back to the street.' } },
  { id: '7.2f', start: T2f,
    build(S) { const R = sniffBuild(S); R.card = card2d(940, 660); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1), s = smooth01(t, D6.smell - 0.35, D6.smell); S.stage.cam([2.65 - 0.1 * p, 0.85, 2.75 - 0.2 * p], [2.62, 0.72, -1.1], 32); R.set.update(t);
      const d = sniffDog(R, t, 1); d.mood([[0, 'neutral'], [D6.word, 'happy'], [D6.smell, 'proud']], t); d.p.blink = 0.75; d.apply(); const q = S.stage.project(d.headWorld(0, -0.1, 0));
      greyWorld(S, 0, [q[0] - 60, q[1] + 60], 480, 0.75 * clamp(0.3 + s)); scents(S, t, { x0: 0, x1: 5, posts: [POST], rows: 3, k: 0.35 + 0.65 * s });
      R.card.paint((c, w, h) => tr.drawDictionary(c, w, h, { title: 'english', entries: [{ word: 'smell', def: 'something a nose does.' }, { word: '' }, { word: 'who', def: 'a person. which one?' }, { word: '' }, { word: 'was', def: 'is, but earlier.' }, { word: '' }, { word: 'here', def: 'not there.' }, { word: 'yesterday', def: 'the day before today.' }], holes: [1, 3, 5] }), 'dict');
      const k = ease.outBack(clamp((t - 0.05) / 0.35)); R.card.show(S, 1320, lerp(1500, 560, k), { rot: 0.03 + 0.008 * Math.sin(t * 2), rim: '#7a3b2a', r: 18 });
      tr.chip(S, t, { text: 'translating…', at: [1.42, 1.18, -0.92], t0: D6.word - 0.1, size: 48 }); if (t > D6.word) { const e = S.stage.project([1.42, 1.18, -0.92]); S.ov.add((c) => { c.save(); c.translate(e[0], e[1] - 88); c.rotate(t * 6); c.strokeStyle = UI.mint; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 25, 0, 4.4); c.stroke(); c.restore(); }); } },
    sfx: [[0, 'swish'], [0.1, 'paper'], [D6.word - 0.1, 'pop', { gain: -4 }], [D6.word, 'tr_think', { dur: 2.4 }], [D6.smell, 'sniff'], [D6.smell + 1, 'sniff', { gain: -4 }]],
    doc: { visual: 'An English dictionary lies open: between “smell”, “who”, “was”, “here” and “yesterday”, whole entries are just ragged holes. Beside it Biscuit is still reading the lamp post, under a spinning “translating…”.', acting: 'Biscuit sniffs with the calm of an expert.', camera: 'Low two-part composition, slow push-in.', env: 'The scent-coloured street corner.', audio: 'Paper rustle, decoding ticks, two sniffs.', transition: 'Cut on “There”.' } },
  { id: '7.2g', start: T2g,
    build(S) { const R = { set: city.street(S, { time: 'day', smileys: false, traffic: 0 }), m: cast('mango', { acc: ['scarf'] }), d: new Dog({ parent: S.scene }) }; S.scene.add(R.m.root); S.stage.light([0.45, 0.8, 0.55], [0, 0.5, 0.3], 3); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), pat = 0.55 * smooth01(t, 0.75, 0.95) + 0.45 * (bump(t, 1.0, 0.24) + bump(t, 1.3, 0.24)), { m, d } = R; S.stage.cam([-0.1, 0.95, 4.5 - 0.3 * p], [-0.05, 0.84, 0.3], 30); R.set.update(t);
      m.reset(t).idle(t); m.p.x = 0.42; m.p.z = 0.3; m.p.yaw = -0.62; m.mood([[0, 'hopeful'], [0.35, 'confused'], [1.1, 'awkward']], t); m.p.lookX = -0.6; m.p.lookY = -0.7; m.p.headPitch += 0.2; m.pose([[0, 'rest'], [0.35, 'shrug'], [1.1, 'rest']], t); m.p.bounce -= 0.015 * bump(t, 1.08, 0.2); m.apply();
      d.reset(t).idle(t); d.p.x = -0.3; d.p.z = 0.46; d.p.yaw = 0.95; d.p.sit = 1; d.express('sad'); d.p.headPitch -= 0.28; d.p.headTilt = 0.16 * smooth01(t, 0.5, 0.8); d.p.lookX = 0.4; d.p.lookY = 0.6; d.p.tail = 0.3; d.p.pawFL = [0, 0.15 * smooth01(t, 0.7, 0.95) + 0.07 * (bump(t, 1.0, 0.24) + bump(t, 1.3, 0.24)), 0.2 * smooth01(t, 0.7, 0.95)]; d.apply();
      tr.chip(S, t, { state: 'error', text: 'no english word.', x: 620, y: 165, size: 64, t0: 0.12 }); },
    sfx: [[0.1, 'tr_error'], [1.12, 'pat'], [1.42, 'pat'], [1.55, 'whine', { gain: -10 }]],
    doc: { visual: 'Coral chip: “no english word.” Biscuit looks up at Mango with something like pity and pats his shin with one paw.', acting: 'Mango shrugs, lost; Biscuit tilts his head – poor thing – and gives two consoling pats.', camera: 'Medium two-shot, slow push-in.', env: 'The street in ordinary daylight, as Mango sees it.', audio: 'Error tones, two soft pats, a tiny whine.', transition: 'Cut to the game show.' } },
];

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
const T4a = bs('7.4') - 0.12, T4b = at('7.4', 'The translator') - 0.12, T4c = at('7.4', 'Because') - 0.12, T4d = at('7.4', 'and it\'s') - 0.12, T4e = at('7.4', "We'd") - 0.12, T4f = at('7.4', 'And feeling') - 0.12;
const T5a = bs('7.5') - 0.14, T5b = at('7.5', 'It works') - 0.12, T5c = at('7.5', 'No stories') - 0.12, T5d = at('7.5', 'No opinions') - 0.12, T5e = at('7.5', 'Just') - 0.12, T5f = at('7.5', 'food') - 0.12, T5g = at('7.5', 'mine') - 0.12, T5h = at('7.5', 'come') - 0.12, T5i = at('7.5', 'Honest') - 0.12;
const G3 = { built: at('7.3', 'built') - T3a, three: at('7.3', 'three') - T3a, go: at('7.3', 'go') - T3a };
const G4 = { mir: at('7.4', 'Mirror') - T4a, works: at('7.4', 'works') - T4b, an: at('7.4', 'animals') - T4b, ex: at('7.4', 'exactly') - T4b, exp: at('7.4', 'expected') - T4b, learned: at('7.4', 'learned') - T4c, own: at('7.4', 'own') - T4d, back: at('7.4', 'back') - T4d, tail: at('7.4', 'tail') - T4d, talk: at('7.4', 'talking') - T4e, very: at('7.4', 'very') - T4f };

function mirrorSet(S) { const R = { set: stages.cyc(S, 'lilac'), mir: K.standingMirror({ parent: S.scene, pos: [0.45, 0, -0.2], rot: [0, -0.16, 0], w: 1.3, h: 1.85, depth: 1.5 }), m: cast('mango', { acc: ['scarf'] }), r: cast('mango', { acc: ['scarf'] }), ears: K.dogEars(), tail: K.clipTail() };
  S.scene.add(R.m.root); R.mir.root.add(R.r.root); R.r.attach(R.ears, 'head'); R.r.attach(R.tail.root, 'body', { pos: [0, 0.04, -0.262] }); return R; }

const s73 = [
  { id: '7.3a', start: T3a,
    build(S) { const R = showSet(S), y = 0; R.m = cast('mango', { acc: ['scarf'] }); S.scene.add(R.m.root); R.d = new Dog({ parent: S.scene });
      const g = group({ parent: S.scene, pos: [2.75, y, 0.75], rot: [0, -0.55, 0] }); mesh(geo.rbox(1.75, 0.6, 0.42, 0.06), toon(0x2fbfae), { parent: g, pos: [0, 0.3, 0] }); mesh(geo.rbox(1.88, 0.07, 0.52, 0.03), toon(0xffc83d, { spec: 0.4 }), { parent: g, pos: [0, 0.62, 0] }); mesh(geo.cyl(0.42, 0.45, 0.24, 24), toon(0x7a3fc0), { parent: S.scene, pos: [2.42, 0.12, 0.05] }); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.inOut); S.stage.cam([-0.9 + 1.1 * p, 2.0 - 0.25 * p, 8.1 - 0.8 * p], [0.28, 1.12, -0.5], 31); R.update(t);
      const seq = [G3.built - 0.9, G3.built - 0.35, G3.built + 0.2], on = (i) => bump(t, seq[i], 0.8) + (t > G3.three + 0.1 * i ? clamp((t - G3.three - 0.1 * i) / 0.12) * (i === 0 ? 1 : 1 - 0.8 * smooth01(t, G3.go + 0.05, G3.go + 0.35)) : 0);
      R.plinths.forEach((P, i) => { const k = clamp(on(i)); P.sp.setIntensity(0.12 + 0.95 * k); P.cv.scale.setScalar(1 + 0.05 * bump(t, G3.three + 0.1 * i, 0.3)); });
      const tx = kf(t, [[0, 0], [seq[0], PX[0]], [seq[1], PX[0]], [seq[1] + 0.3, PX[1]], [seq[2], PX[1]], [seq[2] + 0.3, PX[2]], [G3.three, PX[2]], [G3.go, 0], [G3.go + 0.3, PX[0]]]), { m, d } = R;
      m.reset(t).idle(t); m.p.x = 3.14; m.p.y = 0.24; m.p.z = 0.1; m.p.yaw = -0.72; m.mood([[0, 'surprise'], [seq[0], 'ooh'], [G3.built + 0.2, 'worried'], [G3.three, 'hopeful'], [G3.go, 'ooh']], t); m.lookAt([tx, 1.2, PZ + 1], 0.75); m.p.handL = [0.2, 0.2, 0.32]; m.p.handR = [-0.2, 0.2 + 0.03 * Math.sin(t * 14) * (t > G3.go ? 1 : 0), 0.32]; m.apply();
      d.reset(t).idle(t); d.p.x = 2.42; d.p.y = 0.24; d.p.z = 0.05; d.p.sit = 1; d.p.yaw = -0.35; d.express(t < G3.three ? 'confused' : 'excited'); d.p.headYaw += clamp((tx - 2.4) * 0.16, -0.7, 0); d.apply(); },
    sfx: [[0, 'whoosh'], [G3.built - 0.9, 'clunk', { gain: -7, pan: -0.5 }], [G3.built - 0.35, 'clunk', { gain: -7 }], [G3.built + 0.2, 'clunk', { gain: -7, pan: 0.4 }], [G3.three - 0.4, 'drumroll', { dur: 1.5, gain: -4 }], [G3.three, 'pop', { gain: -5 }]],
    doc: { visual: 'A game-show stage: three gold-rimmed plinths, numbered 1, 2 and 3, each hidden under a velvet cover. Mango and Biscuit wait at the contestants’ desk while spotlights sweep across.', acting: 'Mango’s and Biscuit’s eyes follow the light from cover to cover; nerves, then hope; Biscuit wags.', camera: 'Slow crane down and push-in.', env: 'Purple starburst studio, chase lights.', audio: 'Three spotlight clunks and a short drum roll.', transition: 'Cut in on plinth one.' } },
];

// ───────── 7.4 — one: the Mirror ─────────
const s74 = [
  { id: '7.4a', start: T4a,
    build(S) { const R = showSet(S); K.standingMirror({ parent: S.scene, pos: [PX[0], PTOP + 0.02, PZ + 0.18], scale: 0.62, w: 1.15, h: 1.75, depth: 0.7 }); R.sk = F.sparkles({ parent: S.scene, pos: [PX[0], 1.3, PZ + 0.4], n: 8, r: 0.6 }); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), t0 = G4.mir - 0.22, x = PX[0]; S.stage.cam([x - 0.6 + 0.2 * p, 1.5, 3.3 - 0.35 * p], [x - 0.85, 1.12, PZ], 30); R.update(t); R.plinths.forEach((P, i) => P.sp.setIntensity(i ? 0.1 : 1)); whip(R.plinths[0], t, t0); R.sk.update(Math.max(0, t - t0 - 0.2)); R.sk.root.visible = t > t0 + 0.2; numCard(S, t, { n: 1, text: 'the mirror', color: PCSS[0], tText: G4.mir - 0.05 }); },
    sfx: [[0.05, 'thud'], [G4.mir - 0.25, 'swish', { gain: 3 }], [G4.mir, 'sparkle', { gain: -3 }]],
    doc: { visual: 'A big card slides in: “1 – the mirror”. The velvet cover is whipped away and a standing mirror gleams on the plinth.', acting: 'The cover crouches, then flies off in one flourish.', camera: 'Medium close-up of the plinth, push-in.', env: 'Game-show stage, one spotlight.', audio: 'Card thud, cloth swish, sparkle.', transition: 'Hard cut to the living room.' } },
  { id: '7.4b', start: T4b,
    build(S) { const R = { set: rooms.livingRoom(S, { time: 'day', pizza: 0 }), m: cast('mango', { acc: ['scarf'] }), d: new Dog({ parent: S.scene }) }; S.scene.add(R.m.root); S.stage.light([0.4, 0.8, 0.6], [0, 0.6, 1.4], 4); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), { m, d } = R, L = [G4.works - 0.75, G4.an - 0.12, G4.ex + 0.62]; S.stage.cam([0.25, 1.2, 6.0 - 0.35 * p], [0.12, 1.08, 1.4], 30);
      m.reset(t).idle(t); m.p.x = 0.95; m.p.z = 1.5; m.p.yaw = -0.8; m.mood([[0, 'happy'], [L[0] + 0.7, 'pleased'], [L[1] + 0.5, 'smug'], [L[2] + 0.5, 'love']], t); m.pose([[0, 'rest'], [L[1] + 0.4, 'hips'], [L[2] + 0.45, 'cheeks']], t); m.p.lookX = -0.3; m.p.lookY = -0.45; m.nod(t, L[0] + 0.75, 2); m.nod(t, L[1] + 0.6, 2); m.apply();
      const talk = L.reduce((a, q) => a + (t > q + 0.3 && t < q + 0.95 ? Math.abs(Math.sin((t - q) * 13)) : 0), 0); d.reset(t).idle(t); d.p.x = -0.5; d.p.z = 1.55; d.p.sit = 1; d.p.yaw = 0.8; d.mood([[0, 'happy'], [L[1] + 0.3, 'proud'], [L[2] + 0.3, 'excited']], t); d.p.headPitch -= 0.18; d.p.mouth = Math.max(d.p.mouth || 0, 0.8 * talk); d.p.tail = 1.6; d.apply();
      ["you're my best friend.", "you're so smart.", 'i love your cooking.'].forEach((text, i) => tr.say(S, t, { text, from: 'dog', at: d.headWorld(0, 0.27, 0), t0: L[i], t1: i < 2 ? L[i + 1] - 0.08 : undefined, maxWidth: 440, decode: 0.2, seed: i + 1 })); },
    sfx: [[G4.works - 0.42, 'tr_ding', { gain: -2 }], [G4.an + 0.2, 'tr_ding', { gain: -4, seed: 2 }], [G4.ex + 0.95, 'tr_ding', { gain: -4, seed: 3 }], [0.2, 'tail_thump', { n: 4, gain: -8 }]],
    doc: { visual: 'Living room. Biscuit, translated: “you’re my best friend.” – “you’re so smart.” – “i love your cooking.”', acting: 'Mango nods along, delighted, hands on hips, then hands on cheeks – exactly as he always thought. Biscuit wags at every line.', camera: 'Eye-level two-shot, slow push-in.', env: 'Mango’s sunny living room.', audio: 'Three translation chimes over a thumping tail.', transition: 'Cut behind the scenes on “Because”.' } },
  { id: '7.4c', start: T4c,
    build(S) { const R = { set: stages.server(S) }; props.bookStack({ parent: S.scene, pos: [-0.28, 0, 0.1], n: 7, scale: 1.25 }); props.bookStack({ parent: S.scene, pos: [0.32, 0, 0.0], n: 6, scale: 1.25, rot: [0, 0.4, 0] });
      R.a = hingeBook({ parent: S.scene, w: 0.95, h: 1.25, d: 0.16, color: 0xe8553f, lines: ['what', 'dogs think', '', '(by people)'], size: 0.15 }); R.b = hingeBook({ parent: S.scene, w: 0.95, h: 1.25, d: 0.16, color: 0x3f8fe0, lines: ['my dog', 'and me'], size: 0.19 }); R.f = card2d(300, 300); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.15 - 0.15 * p, 1.2, 4.7 - 0.35 * p], [0, 0.98, 0], 30); R.set.update(t);
      R.a.root.position.set(-1.22, 0.68 + 0.02 * Math.sin(t * 3), 0.15); R.a.root.rotation.set(-0.04, 0.25, 0.04); R.b.root.position.set(1.22, 0.68 + 0.02 * Math.sin(t * 3 + 2), 0.15); R.b.root.rotation.set(-0.04, -0.25, -0.04);
      const q = S.stage.project([0, 1.42, 0.2]), side = Math.sin(t * 5.5) > 0 ? 1 : -1, talk = Math.abs(Math.sin(t * 13));
      S.ov.add((c) => { c.save(); c.translate(q[0], q[1] - 8 * talk); c.rotate(0.05 * Math.sin(t * 5.5)); c.fillStyle = '#141a33'; c.strokeStyle = UI.mint; c.lineWidth = 10; c.shadowColor = UI.mint; c.shadowBlur = 50; c.beginPath(); c.roundRect(-175, -160, 350, 320, 90); c.fill(); c.shadowBlur = 0; c.stroke();
        const ex = 9 * Math.sin(t * 5.5); c.fillStyle = UI.mint; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s * 68 + ex - 15, -58, 30, 62, 15); c.fill(); } c.beginPath(); c.moveTo(-52, 52); c.quadraticCurveTo(0, 62, 52, 52); c.quadraticCurveTo(38, 70 + 55 * talk, 0, 74 + 52 * talk); c.quadraticCurveTo(-38, 70 + 55 * talk, -52, 52); c.fill();
        c.strokeStyle = '#ffd166'; c.lineWidth = 9; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 68, -26, 50, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(-18, -30); c.quadraticCurveTo(0, -42, 18, -30); c.stroke();
        c.lineCap = 'round'; c.strokeStyle = UI.mint; c.lineWidth = 9; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const u = (t * 1.8 + i / 3) % 1; c.globalAlpha = Math.sin(u * PI); c.beginPath(); c.arc(s * 160, 20, 50 + 80 * u, s > 0 ? -0.55 : PI - 0.55, s > 0 ? 0.55 : PI + 0.55); c.stroke(); } c.restore(); }); },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.15, 'bot_talk'], [0.6, 'paper', { gain: -4 }], [0.8, 'bot_talk', { pitch: 2 }], [1.35, 'bot_talk', { pitch: 1 }]],
    doc: { visual: 'Inside the app: the smiley, in reading glasses, reads aloud from piles of human-written books – “what dogs think (by people)”, “my dog and me”.', acting: 'Its eyes run along the lines, its mouth never stops.', camera: 'Symmetrical medium shot, push-in.', env: 'Dark server aisle with mint light lines.', audio: 'Robot chatter, a page turning.', transition: 'Cut to the mirror.' } },
  { id: '7.4d', start: T4d, build: mirrorSet,
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), { m, r } = R, turn = smooth01(t, G4.back - 0.05, G4.tail + 0.02); S.stage.cam([-0.15 + 0.25 * p, 1.28, 4.7 - 0.45 * p], [0.02, 1.0, 0], 30);
      const ek = pop(t, G4.own - 0.1, 0.3); R.ears.scale.setScalar(Math.max(0.001, ek)); R.tail.root.visible = t > G4.back - 0.1; R.tail.set(Math.sin(t * 13), 0.5);
      m.reset(t).idle(t); m.p.x = -0.9; m.p.z = 1.0; m.p.yaw = PI - 0.95; m.mood([[0, 'pleased'], [G4.own, 'surprise'], [G4.tail, 'confused']], t); m.pose([[0, 'wave'], [G4.own, 'up'], [G4.tail, 'behind']], t); m.p.handR[1] += 0.03 * Math.sin(t * 16) * (t < G4.own ? 1 : 0); m.p.lookX = -0.5; m.p.twist = 0.35 * smooth01(t, G4.tail, G4.tail + 0.3); m.apply();
      r.reset(t).idle(t); r.p.z = -0.62; r.p.x = 0; r.p.yaw = -0.25 + 1.55 * turn; r.mood([[0, 'pleased'], [G4.own, 'surprise'], [G4.back, 'grin']], t); r.pose([[0, 'wave'], [G4.own, 'up'], [G4.back, 'hips']], t); r.p.headYaw = -0.65 * turn; r.p.bounce += 0.04 * Math.abs(Math.sin(t * 6)) * turn; r.apply(); },
    sfx: [[0, 'swish'], [G4.own - 0.1, 'boing', { gain: -4 }], [G4.back - 0.1, 'pop'], [G4.tail, 'squeaky_toy'], [G4.tail + 0.15, 'tail_thump', { n: 3, gain: -4 }]],
    doc: { visual: 'Mango looks into the mirror. His reflection grows floppy dog ears – then turns to show off a clip-on tail, wagging hard.', acting: 'Mango waves, freezes, checks his own behind; the reflection grins, hands on hips, bouncing.', camera: 'Over-the-shoulder on the mirror, push-in.', env: 'Lilac studio with one standing mirror.', audio: 'A boing for the ears, squeaky toy and tail thumps for the tail.', transition: 'Continuous cut, closer.' } },
  { id: '7.4e', start: T4e, build: mirrorSet,
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), { m, r } = R; S.stage.cam([-0.55, 1.4, 5.15 - 0.25 * p], [0.0, 1.22, 0], 30); R.tail.set(Math.sin(t * 13), 0.5);
      for (const [h, yaw] of [[m, PI - 1.15], [r, -0.3]]) { h.reset(t).idle(t); h.p.yaw = yaw; h.mood([[0, 'happy'], [0.75, 'grin']], t); h.p.lean = 0.12 * bump(t, 0.1, 1.2); h.gesture('plead'); h.p.open = Math.max(h.p.open || 0, t > 0.15 && t < 1 ? 0.7 * Math.abs(Math.sin(t * 12)) : 0); h.p.bounce += 0.03 * Math.abs(Math.sin(t * 7)); }
      m.p.x = -1.0; m.p.z = 0.95; r.p.z = -0.6; m.apply(); r.apply();
      speech(S, t, 0.08, ["who's a", 'good boy?'], S.stage.project(m.headWorld(0.05, 0.36, 0)), 1); speech(S, t, 0.08, ['?yob doog', "a s'ohw"], S.stage.project(r.headWorld(0.02, 0.36, 0)), -1); },
    sfx: [[0.08, 'bubble_pop', { pan: -0.4 }], [0.1, 'bubble_pop', { pan: 0.4, pitch: -3 }], [0.7, 'tail_thump', { n: 3, gain: -6 }]],
    doc: { visual: 'Mango and his dog-eared reflection say the same thing at the same moment: “who’s a good boy?” – “?yob doog a s’ohw”.', acting: 'Both lean in, hands clasped, adoring each other.', camera: 'Slightly wider two-shot, small push-in.', env: 'Lilac studio, the mirror.', audio: 'Two bubble pops, one in each ear.', transition: 'Hard cut to the side view.' } },
  { id: '7.4f', start: T4f,
    build(S) { const R = { set: stages.cyc(S, 'peach'), mir: K.standingMirror({ parent: S.scene, pos: [-0.95, 0, 0], rot: [0, 1.32, 0], w: 1.3, h: 1.85, depth: 1.0 }), m: cast('mango', { acc: ['scarf'] }), d: new Dog({ parent: S.scene }) }; S.scene.add(R.m.root); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.inOut), { m, d } = R, hug = smooth01(t, 0.1, 0.55); S.stage.cam([0.45 + 0.1 * p, 1.1, 5.4 - 0.2 * p], [0.35, 0.88, 0], 30);
      m.reset(t).idle(t); m.p.x = -0.38; m.p.z = 0.12; m.p.yaw = -1.25; m.mood([[0, 'love'], [0.45, 'relieved']], t); m.p.blink = clamp((t - 0.35) / 0.15); m.p.headYaw = 0.75 * hug; m.p.headRoll = 0.12 * hug + 0.03 * Math.sin(t * 2.4); m.p.lean = 0.06 * hug; m.p.tilt = 0.03 * Math.sin(t * 2.4); m.p.handWorldL = [lerp(-0.4, -0.86, hug), 0.78, -0.42]; m.p.handWorldR = [lerp(-0.4, -0.72, hug), 0.62 + 0.05 * Math.sin(t * 6) * hug, 0.72]; m.apply();
      d.reset(t).idle(t); d.p.x = 1.55; d.p.z = 0.2; d.p.sit = 1; d.p.yaw = -0.5; d.express(t < 0.7 ? 'neutral' : 'confused'); d.p.headTilt += 0.22 * smooth01(t, 0.7, 1.0) - 0.4 * smooth01(t, 2.0, 2.3); d.p.tail = 0.2; d.apply();
      S.ov.label({ text: 'very understood', x: 960, y: 145, size: 100, t, t0: G4.very - 0.05, arrowTo: [800, 330], arrowFrom: [-70, 66], bend: -0.2 }); },
    sfx: [[0, 'swish', { gain: -5 }], [0.45, 'squeak', { gain: -4 }], [G4.very, 'pop'], [G4.very + 0.5, 'whine', { gain: -5, pitch: 3 }]],
    doc: { visual: 'Mango hugs the mirror, eyes shut, blissful. To one side the real Biscuit watches, with no bubble at all. Label: “very understood”.', acting: 'Mango rocks and pats the frame; Biscuit tilts his head one way, then the other.', camera: 'Side-on medium wide, almost still.', env: 'Peach studio, lots of empty space between them.', audio: 'A squeak of cheek on glass, one small questioning whine.', transition: 'Cut back to the game show.' } },
];

// ───────── 7.5 — two: the Smoke Alarm ─────────
const H5 = { al: at('7.5', 'Smoke') - T5a, perf: at('7.5', 'perfectly') - T5b, less: at('7.5', 'less') - T5b, hoped: at('7.5', 'hoped') - T5b, urg: at('7.5', 'Urgent') - T5i, and: at('7.5', 'And short') - T5i, short: at('7.5', 'short') - T5i };
const dangerT = at('7.5', 'danger') - T5e;
const s75 = [
  { id: '7.5a', start: T5a,
    build(S) { const R = showSet(S), x = PX[1], g = group({ parent: S.scene, pos: [x, PTOP, PZ] }), M = toon(0xffc83d, { spec: 0.4 }); for (const s of [-1, 1]) mesh(geo.cyl(0.03, 0.03, 0.98, 12), M, { parent: g, pos: [s * 0.4, 0.49, -0.1] }); mesh(geo.rbox(0.94, 0.07, 0.6, 0.02), toon(0xffffff), { parent: g, pos: [0, 1.0, 0], rot: [-0.42, 0, 0] }); R.al = K.smokeAlarm({ parent: g, pos: [0, 0.965, 0.02], rot: [-0.42, 0, 0], scale: 2.6 }); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), x = PX[1], t0 = H5.al - 0.12; S.stage.cam([x - 0.55, 1.05, 3.0 - 0.35 * p], [x - 0.8, 1.2, PZ], 30); R.update(t); R.plinths.forEach((P, i) => P.sp.setIntensity(i === 1 ? 1 : 0.1)); R.plinths[0].cv.visible = false; whip(R.plinths[1], t, t0); R.al.update(t, t > t0 + 0.3 ? 1 : 0); numCard(S, t, { n: 2, text: 'the smoke alarm', color: PCSS[1], tText: H5.al - 0.05 }); },
    sfx: [[0.05, 'thud'], [H5.al - 0.14, 'swish', { gain: 3 }], [H5.al + 0.3, 'beep'], [H5.al + 0.7, 'beep'], [H5.al + 1.1, 'beep']],
    doc: { visual: 'Card: “2 – the smoke alarm”. Cover two flies off a small gantry with a ceiling smoke alarm, its red light flashing.', acting: 'The alarm shakes with each beep, very sure of itself.', camera: 'Low medium close-up, looking slightly up; push-in.', env: 'Game-show stage; plinth one is already open.', audio: 'Thud, cloth swish, three beeps.', transition: 'Hard cut to the sofa.' } },
  { id: '7.5b', start: T5b,
    build(S) { const R = { set: rooms.livingRoom(S, { time: 'evening', pizza: 0 }), m: cast('mango', { acc: ['headphones', 'scarf'] }), pc: props.popcorn({ parent: S.scene, scale: 1.15 }), card: card2d(430, 800) }; S.scene.add(R.m.root); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), a = R.set.anchors.sofaMid, m = R.m, x = a.pos[0], z = a.pos[2]; S.stage.cam([x + 0.95, 1.25, z + 4.3 - 0.3 * p], [x + 0.62, 0.98, z], 30);
      m.reset(t).idle(t); rooms.sitAt(m, a, { yaw: 0.35 }); m.mood([[0, 'grin'], [H5.perf, 'ooh'], [H5.less, 'confused'], [H5.hoped - 0.05, 'deadpan']], t); m.p.handL = [0.2, 0.12, 0.4]; m.p.handR = [-0.22, 0.14 + 0.24 * bump(t, 0.35, 0.7), 0.42]; m.p.lookX = kf(t, [[0, -0.1], [H5.less - 0.1, 0.1], [H5.less + 0.1, 0.8], [H5.hoped + 0.25, 0.8], [H5.hoped + 0.4, 0]]); m.p.headYaw += 0.25 * smooth01(t, H5.less - 0.1, H5.less + 0.15); m.p.bounce += 0.02 * Math.sin(t * 10) * (t < H5.less ? 1 : 0); m.apply(); const q = m.handWorld('L'); R.pc.position.set(q.x - 0.03, q.y - 0.02, q.z + 0.07);
      R.card.paint((c, w, h) => { c.fillStyle = UI.navy; c.fillRect(0, 0, w, h); c.fillStyle = UI.panel; c.fillRect(0, 0, w, 128); tr.drawAppIcon(c, 66, 64, 76, { blink: bump(t, 1.5, 0.2) }); c.textAlign = 'left'; c.font = `900 34px ${FONT}`; c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.fillText('every animal', 122, 48); c.font = `700 27px ${FONT}`; c.fillStyle = UI.mute; c.fillText('total: 4 lines', 122, 88);
        [120, 82, 88, 170].forEach((lw, i) => { const k = clamp((t - 0.7 - 0.28 * i) / 0.2); if (k <= 0) return; c.fillStyle = i % 2 ? '#fff' : UI.mint; c.globalAlpha = k; c.beginPath(); c.roundRect(36, 164 + i * 58, lw * k, 30, 15); c.fill(); c.globalAlpha = 1; });
        if (t % 0.8 < 0.45) { c.fillStyle = UI.mute; c.fillRect(38, 402, 5, 34); } }, `${Math.floor(Math.min(t, 1.8) * 20)}|${t % 0.8 < 0.45}|${bump(t, 1.5, 0.2) > 0 ? t.toFixed(2) : ''}`);
      R.card.show(S, 1465, lerp(1650, 545, ease.outBack(clamp((t - 0.25) / 0.4))), { rot: 0.03, r: 50, rim: '#2a2d45' }); },
    sfx: [[0, 'swish'], [0.3, 'whoosh', { gain: -9 }], [0.7, 'blip'], [0.98, 'blip', { pitch: 1 }], [1.26, 'blip', { pitch: 2 }], [1.54, 'blip', { pitch: 3 }], [0.6, 'crunch', { gain: -5 }], [H5.hoped + 0.1, 'cricket', { gain: -4 }]],
    doc: { visual: 'Mango on the sofa with headphones and popcorn, ready for the stories of the animal kingdom. The phone’s list: four very short lines, and then a great deal of empty screen.', acting: 'Giddy anticipation, popcorn on the way; then a look at the screen, confusion, deadpan.', camera: 'Medium shot, push-in, the phone large beside him.', env: 'Living room in the evening.', audio: 'Crunch, four blips – and a cricket.', transition: 'Cut on “No stories”.' } },
  { id: '7.5c', start: T5c,
    build(S) { const R = { rm: rooms.room(S, { w: 11, d: 9, h: 5, wallZ: -1.4, wall: 0x7f6cc4, wall2: 0x7563b8, floor: 'carpet', light: { focus: [0, 0.8, -0.3], size: 4 } }), m: cast('mango', { acc: ['scarf'] }) }; S.scene.add(R.m.root); rooms.shelf({ parent: S.scene, pos: [0.65, 0, -1.05], w: 2.3, levels: 3, books: false });
      const sg = canvasTex(1024, 176, (c, w, h) => { c.fillStyle = '#ffd166'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a4b2c'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); txt(c, 'animal literature', w / 2, h / 2 + 4, 104, UI.ink, w - 70); }); mesh(geo.rbox(2.24, 0.4, 0.06, 0.02), toon(0x7a4b2c), { parent: S.scene, pos: [0.65, 1.66, -0.95] }); mesh(geo.plane(2.18, 0.375), toon(0xffffff, { map: sg.tex, flat: 0.5, rim: 0 }), { parent: S.scene, pos: [0.65, 1.66, -0.915], cast: false });
      R.web = props.cobweb({ parent: S.scene, pos: [-0.45, 1.3, -0.88], size: 0.34, spider: true }); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), m = R.m; S.stage.cam([0.2 + 0.15 * p, 1.2, 4.5 - 0.25 * p], [0.12, 1.02, -0.5], 32); R.web.update(t);
      m.reset(t).idle(t); m.p.x = -1.2; m.p.z = -0.1; m.p.yaw = 0.95; m.mood([[0, 'hopeful'], [0.35, 'surprise'], [0.85, 'sad']], t); m.p.lookX = kf(t, [[0, 0.6], [0.4, 0.2], [0.8, 0.7]]); m.p.headPitch += kf(t, [[0, -0.15], [0.7, 0.18]]); m.p.lean = 0.14; m.pose([[0, 'rest'], [0.25, 'up'], [0.8, 'rest']], t); m.apply(); },
    sfx: [[0, 'creak', { gain: -5 }], [0.35, 'tr_none']],
    doc: { visual: 'A proud bookcase labelled “animal literature”. Every shelf is bare, except for one cobweb.', acting: 'Mango leans in, looks along the shelves from top to bottom and deflates.', camera: 'Medium wide, small push-in.', env: 'A quiet violet library corner.', audio: 'Wood creak, one hollow blip.', transition: 'Cut on “No opinions”.' } },
  { id: '7.5d', start: T5d,
    build(S) { const R = { set: stages.cyc(S, 'coral'), bk: hingeBook({ parent: S.scene, w: 1.05, h: 1.35, d: 0.34, color: 0x2a3d8f, lines: ['what', 'they think', 'of us'], size: 0.165 }), moth: group({ parent: S.scene }) }; R.bk.root.position.set(0.28, 0.72, 0); R.bk.root.rotation.y = 0.08;
      const wm = toon(0xd9c3a0, { side: 2 }); R.w = [-1, 1].map((s) => { const g = group({ parent: R.moth }); mesh(geo.sphere(0.1, 16, 10), wm, { parent: g, pos: [s * 0.09, 0.03, 0], scale: [1, 0.8, 0.08] }); mesh(geo.sphere(0.07, 14, 10), wm, { parent: g, pos: [s * 0.065, -0.06, 0], scale: [1, 0.85, 0.08] }); mesh(geo.sphere(0.022, 10, 8), toon(0x8a6a48), { parent: g, pos: [s * 0.1, 0.04, 0.012], scale: [1, 1, 0.3], cast: false }); return g; });
      mesh(geo.capsule(0.026, 0.09), toon(0x8a6a48), { parent: R.moth }); for (const s of [-1, 1]) { mesh(geo.sphere(0.024, 12, 10), toon(0xffffff), { parent: R.moth, pos: [s * 0.022, 0.075, 0.02], cast: false }); mesh(geo.sphere(0.011, 8, 6), toon(0x1d1420), { parent: R.moth, pos: [s * 0.022, 0.075, 0.042], cast: false }); } R.moth.scale.setScalar(1.6); R.moth.traverse((o) => { o.castShadow = false; }); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out); S.stage.cam([0.05, 1.0, 4.4 - 0.3 * p], [0, 0.86, 0], 30); R.bk.setOpen(ease.inOut(clamp((t - 0.42) / 0.3))); const u = clamp((t - 0.6) / 0.95); R.moth.visible = u > 0; R.moth.position.set(0.3 + 0.95 * u + 0.1 * Math.sin(u * 14), 0.75 + 0.62 * ease.out(u) + 0.06 * Math.sin(u * 19), 0.4 + 0.3 * u); R.moth.rotation.z = 0.3 * Math.sin(u * 14); R.w.forEach((g, i) => { g.rotation.y = (i ? -1 : 1) * 0.85 * Math.abs(Math.sin(t * 20)); }); },
    sfx: [[0, 'thud', { gain: -5 }], [0.42, 'paper'], [0.62, 'flap', { n: 4, gain: -4, pitch: 6 }]],
    doc: { visual: 'A thick volume, “what they think of us”, falls open: blank pages. A moth flutters out.', acting: 'The moth looks as surprised as we are.', camera: 'Frontal close shot, push-in.', env: 'Coral studio.', audio: 'Book thud, page, tiny papery wingbeats.', transition: 'Rapid cuts, one per word.' } },
  { id: '7.5e', start: T5e,
    build(S) { const R = N.savanna(S); burrow({ parent: S.scene, pos: [0, 0, 1.5] }); R.pd = new PrairieDog({ parent: S.scene, pos: [0, 0, 1.5] }); S.stage.light([0.5, 0.7, 0.6], [0, 0.2, 1.5], 1.5); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), pd = R.pd, a = dangerT; R.update(t); S.stage.cam([0.12, 0.36, 3.3 - 0.15 * p], [0.0, 0.33, 1.5], 28); pd.reset(t).idle(t, t < a ? 1 : 0.2); pd.p.duck = 0.8 * (1 - ease.outBack(clamp((t - 0.02) / 0.22))); pd.express(t < a - 0.1 ? 'neutral' : 'alarmed'); pd.p.alarm = bump(t, a - 0.05, 0.5); pd.p.headYaw = t < a ? pd.p.headYaw : 0; pd.apply();
      tr.say(S, t, { text: 'danger!', from: 'prairie dog', at: pd.headWorld(0, 0.13, 0), t0: a - 0.08, decode: 0, mood: 'shout', side: 'right', size: 64 }); },
    sfx: [[0.02, 'pop'], [dangerT, 'prairie', { n: 2 }], [dangerT - 0.05, 'tr_ding', { gain: -6 }]],
    doc: { visual: 'A prairie dog shoots up out of its burrow, bolt upright: “danger!”', acting: 'Jump-yip, arms up, eyes wide.', camera: 'Ground-level close-up.', env: 'Golden savanna-like grassland.', audio: 'Pop, two yips, chime.', transition: 'Cut on the next word.' } },
  { id: '7.5f', start: T5f,
    build(S) { const R = { set: farm(S), h: new Bird({ kind: 'hen', parent: S.scene }) }; const a = R.set.anchors.emptySpot; R.a = a; for (let i = 0; i < 16; i++) mesh(geo.sphere(0.013, 8, 6), toon(0xffd052), { parent: S.scene, pos: [a[0] - 0.18 + 0.36 * hash(i), 0.02, a[2] + 0.2 + 0.2 * hash(i + 40)] }); S.stage.light([0.5, 0.8, 0.6], [a[0], 0.2, a[2]], 1.6); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), [x, , z] = R.a, h = R.h; R.set.update(t); S.stage.cam([x + 0.2, 0.5, z + 2.0 - 0.12 * p], [x + 0.12, 0.4, z], 28); h.reset(t).idle(t, 0.4).express('happy'); h.p.x = x - 0.08; h.p.z = z; h.p.yaw = 0.55; h.p.peck = 0.85 * bump(t, 0.55, 0.3); h.p.beak = 0.7 * bump(t, 0.1, 0.3); h.apply(); tr.say(S, t, { text: 'food.', from: 'chicken', at: h.headWorld(0, 0.5, 0), t0: 0.04, decode: 0, side: 'right', size: 64 }); },
    sfx: [[0.06, 'cluck'], [0.06, 'tr_ding', { gain: -6 }], [0.62, 'tick', { gain: -4 }]],
    doc: { visual: 'A hen among scattered grain: “food.”', acting: 'She states it, then proves it with a peck.', camera: 'Low close-up.', env: 'Sunny farm meadow.', audio: 'One cluck, chime, a peck.', transition: 'Cut on the next word.' } },
  { id: '7.5g', start: T5g,
    build(S) { const R = { set: stages.cyc(S, 'sky'), br: birdBranch({ parent: S.scene, pos: [0, 0.8, 0], len: 1.3 }) }; R.b = new Bird({ kind: 'robin', parent: S.scene, pos: R.br.spot(3), scale: 1.5 }); S.stage.light([0.5, 0.8, 0.6], [0, 0.9, 0], 1.1); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), b = R.b, a = R.br.spot(3); S.stage.cam([a[0] + 0.03, 0.98, 1.02 - 0.05 * p], [a[0] + 0.05, 0.98, 0], 28); b.reset(t).idle(t, 0.3).express('angry'); b.p.yaw = 0.3; b.p.fluff = 0.8 * pop(t, 0.05, 0.2); b.p.wingL = b.p.wingR = 0.35 * pop(t, 0.05, 0.2); b.p.beak = 0.9 * bump(t, 0.08, 0.35); b.apply(); tr.say(S, t, { text: 'mine!', from: 'robin', at: b.headWorld(0.42, 0.5, 0), dy: -30, t0: 0.04, decode: 0, mood: 'shout', side: 'right', size: 64 }); },
    sfx: [[0.05, 'tweet', { pitch: 2 }], [0.06, 'tr_ding', { gain: -6 }]],
    doc: { visual: 'A robin on its branch, puffed up: “mine!”', acting: 'Wings on hips, chest out, glare.', camera: 'Tight close-up.', env: 'Clear blue sky.', audio: 'A sharp tweet, chime.', transition: 'Cut on the next word.' } },
  { id: '7.5h', start: T5h,
    build(S) { const R = N.savanna(S); R.e = new Elephant({ parent: S.scene }); R.k = new Elephant({ parent: S.scene, calf: true, scale: 0.45, seed: 9 }); S.stage.light([0.5, 0.7, 0.6], [0.5, 1, 0.5], 5); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.out), { e, k } = R; R.update(t); S.stage.cam([0.8, 1.7, 9.8 - 0.4 * p], [0.75, 1.75, 0], 30);
      e.reset(t).idle(t).express('happy'); e.p.x = -1.1; e.p.yaw = 0.75; e.p.headPitch = 0.18; e.p.trunk = -0.25 + 0.2 * bump(t, 0.1, 0.9); e.p.rumble = bump(t, 0.05, 0.9); e.p.mouth = 0.5 * bump(t, 0.05, 0.6); e.apply();
      const ph = clamp((t - 0.25) / 0.8) * 1.3; k.reset(t).idle(t).express('happy'); k.walk(ph, t > 0.25 ? 1 : 0); k.p.x = 3.0 - 0.4 * ph; k.p.z = 1.0; k.p.yaw = -1.0; k.p.earL = k.p.earR = 0.7; k.apply(); tr.say(S, t, { text: 'come here.', from: 'elephant', at: e.headWorld(0.2, 0.7, 0), t0: 0.04, decode: 0, side: 'up', size: 60 }); },
    sfx: [[0.02, 'rumble'], [0.06, 'tr_ding', { gain: -6 }], [0.4, 'footstep', { n: 3, gain: -5 }]],
    doc: { visual: 'An elephant to her calf: “come here.” The calf trots over.', acting: 'She lowers her head and reaches out her trunk; the calf’s ears go up.', camera: 'Wide, slow push-in.', env: 'Savanna in low golden light.', audio: 'A deep rumble, chime, small heavy steps.', transition: 'Cut to Mango on “Honest”.' } },
  { id: '7.5i', start: T5i, end: END_T,
    build(S) { const R = { set: stages.cyc(S, 'sun'), m: cast('mango', { acc: ['scarf'] }), bk: hingeBook({ parent: S.scene, w: 0.46, h: 0.58, d: 0.035, color: 0x1f7a6d, lines: ['complete', 'dictionary', '', '(4 words)'], size: 0.155 }) }; S.scene.add(R.m.root); return R; },
    update(S, t, R) { const p = tw(t, 0, S.dur, 0, 1, ease.inOut), m = R.m, turn = smooth01(t, H5.urg + 0.35, H5.urg + 0.62) - smooth01(t, H5.and + 0.12, H5.and + 0.4), open = 1 - ease.in(clamp((t - H5.urg + 0.12) / 0.2)); S.stage.cam([0.05, 1.08, 4.1 - 0.3 * p], [0.08, 0.93, 0], 30);
      m.reset(t).idle(t); m.p.x = 0; m.p.yaw = 0.06; m.mood([[0, 'surprise'], [0.6, 'ooh'], [H5.urg, 'deadpan'], [H5.urg + 0.5, 'confused'], [H5.and + 0.35, 'thinking'], [H5.short, 'proud']], t); m.p.lookY = t < H5.short - 0.1 ? -0.7 : 0; m.p.headPitch += 0.14 * (1 - smooth01(t, H5.short - 0.15, H5.short)); m.nod(t, H5.short + 0.1, 1); m.p.handR = [-0.23, 0.15, 0.44]; m.p.handL = [0.23, 0.15, 0.44]; m.apply();
      const a = m.handWorld('L'), b = m.handWorld('R'), g = R.bk.root; g.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.02, (a.z + b.z) / 2 + 0.12); g.rotation.set(-0.12, turn * PI + 0.03 * Math.sin(t * 2), 0); g.scale.setScalar(1 + 0.05 * bump(t, H5.urg, 0.2)); R.bk.setOpen(open);
      const q = S.stage.project([g.position.x + 0.03, g.position.y + 0.03, g.position.z + 0.1]);
      ['danger!', 'food.', 'mine!', 'come here.'].forEach((w, i) => { const t0 = 0.12 + 0.15 * i, u = ease.in(clamp((t - t0 - 0.12) / 0.28)); if (u >= 1) return; const sx = [330, 1590, 330, 1590][i], sy = [260, 260, 700, 700][i], x = lerp(sx, q[0], u), y = lerp(sy, q[1], u) - 90 * Math.sin(u * PI), s = lerp(1, 0.16, u) * clamp(t / 0.1); S.ov.add((c) => { c.save(); c.translate(x, y); c.rotate((i % 2 ? 1 : -1) * 0.5 * u); c.scale(s, s); c.font = `900 60px ${FONT}`; const bw = c.measureText(w).width + 84; c.shadowColor = UI.mint; c.shadowBlur = 22; c.fillStyle = '#fff'; c.strokeStyle = UI.mint; c.lineWidth = 7; c.beginPath(); c.roundRect(-bw / 2, -62, bw, 124, 38); c.fill(); c.shadowBlur = 0; c.stroke(); txt(c, w, 0, 3, 60, UI.ink); c.restore(); }); });
      S.ov.label({ text: 'short.', x: 1530, y: 420, size: 110, t, t0: H5.short - 0.04, arrowTo: [q[0] + 175, q[1] - 20], arrowFrom: [-50, 78], bend: -0.25 }); },
    sfx: [[0.12, 'swish', { gain: -6 }], [0.5, 'pop'], [0.65, 'pop', { pitch: 1 }], [0.8, 'pop', { pitch: 2 }], [0.95, 'pop', { pitch: 3 }], [H5.urg + 0.06, 'pat', { gain: 3 }], [H5.urg + 0.4, 'paper', { gain: -4 }], [H5.short, 'pop'], [H5.short + 0.25, 'ding', { gain: -8 }]],
    doc: { visual: 'The four bubbles fly into a tiny booklet in Mango’s hands. It snaps shut: “complete dictionary (4 words)”. He turns it over – that’s all. Label: “short.”', acting: 'Curious, then deadpan; checks the back, thinks about it, and gives it a small respectful nod.', camera: 'Medium close-up, slow push-in.', env: 'Warm yellow studio.', audio: 'Four pops, a soft clap of covers, one modest ding.', transition: 'Holds on the nod; the next part takes over.' } },
];

export const shots = [...s71, ...s72, ...s73, ...s74, ...s75];
export const END = END_T;
