// SECTION 7 (first half) · beats 7.1 – 7.6 · “the biggest question”: the data is a dog; three futures
import { THREE, mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, noise1, canvasTex, glow, V3 } from '../engine/core.js';
import { at, bs, section } from '../engine/timeline.js';
import { cast } from '../engine/cast.js';
import * as ui from '../engine/ui.js';
import * as P from '../engine/props.js';
import * as F from '../engine/fx.js';
import * as N from '../engine/nature.js';
import * as rooms from '../engine/rooms.js';
import * as stages from '../engine/stages.js';
import { Bot, Drone } from '../engine/bot.js';
import { Dog } from '../engine/animals.js';
import { FONT, drawAIFace } from '../engine/overlay.js';

const PI = Math.PI, MINT = '#63f5e1', INK = '#1d1420';
const START = section(7).sting.end, END_T = bs('7.7') - 0.3;

const T1a = START, T1b = at('7.1', 'Can') - 0.12, T1c = at('7.1', 'Good') - 0.12, T1d = at('7.1', 'Bad') - 0.12;
const T2a = at('7.2', 'Think') - 0.12, T2b = at('7.2', "can't") - 0.14, T2c = at('7.2', 'vote') - 0.22, T2d = at('7.2', 'read') - 0.12, T2e = at('7.2', 'And') - 0.1, T2f = at('7.2', 'as long') - 0.12;
const T3a = at('7.3', 'So') - 0.12;
const T4a = at('7.4', 'One') - 0.12, T4b = at('7.4', 'safe') - 0.12, T4c = at('7.4', 'and completely') - 0.12, T4d = at('7.4', 'Like') - 0.12, T4e = at('7.4', 'Nobody') - 0.12;
const T5a = at('7.5', 'Two') - 0.12, T5b = at('7.5', 'The machines') - 0.12, T5c = at('7.5', 'and stop') - 0.12, T5d = at('7.5', 'Honestly') - 0.05;
const T6a = at('7.6', 'Three') - 0.12, T6b = at('7.6', 'The machines') - 0.12, T6c = at('7.6', 'and humans') - 0.12, T6d = at('7.6', 'Not') - 0.5, T6e = at('7.6', 'Because', 2) - 0.14;

const local = (beat, T) => (phrase, n = 1, edge = 's') => at(beat, phrase, n, edge) - T;

// ───────────────────────── small helpers ─────────────────────────
const addCast = (S, name, o) => { const h = cast(name, o); S.scene.add(h.root); return h; };
const flat = (c) => toon(c, { flat: 1, rim: 0 });
const push = (S, t, p0, p1, tg0, tg1 = tg0, fov = 30, e = ease.out) => { const k = tw(t, 0, S.dur, 0, 1, e); S.stage.cam(p0.map((v, i) => lerp(v, p1[i], k)), tg0.map((v, i) => lerp(v, tg1[i], k)), fov); };
/** a label whose arrow tip sits on a world point */
function tagLabel(S, t, text, x, y, p3, o = {}) {
  const q = p3 ? S.stage.project(p3) : null;
  S.ov.label({ text, x, y, size: o.size ?? 92, t, t0: o.t0 ?? 0.2, t1: o.t1, arrowTo: q ? [q[0] + (o.dx ?? 0), q[1] + (o.dy ?? 0)] : undefined, arrowFrom: o.from, bend: o.bend ?? 0.25 });
}
function textCanvas(w, h, draw, parent, pos, o = {}) {
  const ct = canvasTex(Math.round(w * (o.res ?? 400)), Math.round(h * (o.res ?? 400)), draw, o.dynamic ? { dynamic: true } : undefined);
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: ct.tex, flat: 1, rim: 0, transparent: !!o.transparent }), { parent, pos, rot: o.rot, cast: false });
  return { m, ct };
}
const words = (c, w, h, lines, size, color = INK) => { c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${size}px ${FONT}`; lines.forEach((s, i) => c.fillText(s, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.12)); };
const card = (bg, lines, k = 0.2, color) => (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); words(c, w, h, lines, h * k, color); };

/** the numbered game-show door, free-standing in front of a world: the leaf swings open and the camera flies through */
function portal(S, num, color, z, light) {
  const g = group({ parent: S.scene, pos: [0, 0, z] }), W = 1.3, H = 2.0, wall = flat(0x4a1f86), gold = toon(0xffc53d, { spec: 0.5, shin: 25 });
  for (const s of [-1, 1]) mesh(geo.plane(14, 14), wall, { parent: g, pos: [s * (W / 2 + 7), 5, 0], cast: false });
  mesh(geo.plane(W, 8), wall, { parent: g, pos: [0, H + 4, 0], cast: false });
  mesh(geo.plane(30, 8), flat(0x2e1460), { parent: g, pos: [0, -4, 0.001], cast: false });
  for (const s of [-1, 1]) mesh(geo.rbox(0.18, H + 0.1, 0.16, 0.05), gold, { parent: g, pos: [s * (W / 2 + 0.09), H / 2, 0.04], cast: false });
  mesh(geo.rbox(W + 0.36, 0.2, 0.16, 0.05), gold, { parent: g, pos: [0, H + 0.1, 0.04], cast: false });
  const bulbs = [flat(0xffffff), flat(0xffc13d), flat(0xffc13d)];
  let k = 0;
  for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) mesh(geo.sphere(0.042, 8, 6), bulbs[k++ % 3], { parent: g, pos: [s * (W / 2 + 0.09), 0.12 + i * 0.236, 0.14], cast: false });
  mesh(geo.cyl(0.3, 0.3, 0.1, 32), gold, { parent: g, pos: [0, H + 0.46, 0.06], rot: [PI / 2, 0, 0], cast: false });
  textCanvas(0.5, 0.5, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#' + color.toString(16).padStart(6, '0'); c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 7); c.fill(); words(c, w, h + 10, [String(num)], w * 0.72, '#fff'); }, g, [0, H + 0.46, 0.115], { transparent: true });
  const hinge = group({ parent: g, pos: [-W / 2, 0, 0.02] });
  mesh(geo.rbox(W, H, 0.07, 0.03), toon(color, { spec: 0.25, flat: 0.35 }), { parent: hinge, pos: [W / 2, H / 2, 0], cast: false });
  for (const y of [1.45, 0.55]) mesh(geo.rbox(W - 0.3, 0.68, 0.04, 0.03), toon(light, { flat: 0.4 }), { parent: hinge, pos: [W / 2, y, 0.03], cast: false });
  mesh(geo.sphere(0.075, 16, 12), gold, { parent: hinge, pos: [W - 0.16, 1.0, 0.1], cast: false });
  const names = ['the zoo', 'the goodbye', 'the partnership'];
  textCanvas(0.98, 0.5, (c, w, h) => { c.clearRect(0, 0, w, h); const n = names[num - 1].split(' '); c.font = `900 70px ${FONT}`; words(c, w, h, n, num === 3 ? 52 : 68, '#fff'); }, hinge, [W / 2, 1.45, 0.058], { transparent: true });
  const spill = glow(0xfff2c0, 3, 0, { parent: g, pos: [0, 1.1, -0.15] });
  return (t, t0 = 0.3) => { const u = tw(t, t0, t0 + 0.55, 0, 1, ease.inOut); hinge.rotation.y = -u * 1.9; spill.material.opacity = 0.4 * bump(t, t0, 1.0); g.visible = true; bulbs.forEach((m, i) => m.color.set((Math.floor(t * 7) + i) % 3 === 0 ? 0xfffbe0 : 0xd98a3a)); };
}
/** fly from the closed door into the framing `end` = {pos, target} */
function portalCam(S, t, end, fov = 32, t0 = 0.55, t1 = 1.45) {
  const k = tw(t, t0, t1, 0, 1, ease.inOut), z = end.pos[2] + 0.7, d = tw(t, t1, S.dur, 0, 1, ease.out);
  const p0 = [0, 1.3, z + 5.1 - 0.35 * tw(t, 0, t0, 0, 1)], tg0 = [0, 1.3, z];
  S.stage.cam(p0.map((v, i) => lerp(v, end.pos[i] - (i === 2 ? 0.2 * d : 0), k)), tg0.map((v, i) => lerp(v, end.target[i], k)), lerp(30, fov, k));
}

const dogApply = (d, t, pos, yaw = 0) => { d.reset(t).idle(t); d.p.x = pos[0]; d.p.y = pos[1]; d.p.z = pos[2]; d.p.yaw = yaw; return d; };

// ───────── 7.1 ─────────
function qmark(parent) {
  const g = group({ parent }), m = toon(0xffd166, { spec: 0.5, shin: 20, emissive: 0x3a2200 });
  const R = 0.6, r = 0.2, cy = 2.05;
  mesh(geo.torus(R, r, 18, 48, PI * 1.5), m, { parent: g, pos: [0, cy, 0], rot: [0, 0, -PI / 2] });
  mesh(geo.sphere(r, 20, 14), m, { parent: g, pos: [-R, cy, 0] });
  mesh(geo.sphere(r, 20, 14), m, { parent: g, pos: [0, cy - R, 0] });
  mesh(geo.capsule(r, 0.3, 8, 18), m, { parent: g, pos: [0, cy - R - 0.17, 0] });
  mesh(geo.sphere(0.25, 24, 18), m, { parent: g, pos: [0, 0.55, 0] });
  return g;
}
const L1a = local('7.1', T1a), L1b = local('7.1', T1b), L1c = local('7.1', T1c), L1d = local('7.1', T1d);
const A1 = { biggest: L1a('biggest'), q: L1a('question') };
const B1 = { share: L1b('share'), smart: L1b('smarter'), us: L1b('us') };
const C1 = { good: L1c('Good'), we: L1c('we'), data: L1c('data') };
C1.yank = C1.data - 0.08;
const D1 = { data: L1d('data', 2), dog: L1d('dog') };
D1.open = D1.data - 0.15; D1.tilt = D1.dog + 0.55;

function stageData(S) {
  const R = { set: stages.curtainStage(S, { label: 'THE DATA' }), hero: addCast(S, 'mango', { outfit: 'labcoat', top: 0xf6f8fc, under: 0x18b7a6, acc: ['goggles'] }) };
  R.ped = P.pedestal({ parent: S.scene, h: 0.45, pos: [0, 0, -1.55] });
  R.dog = new Dog({ parent: S.scene, goggles: true });
  R.rope = group({ parent: S.scene, pos: [-1.3, 0, 0.45] });
  mesh(geo.cyl(0.018, 0.018, 2.6, 8), toon(0xffd166), { parent: R.rope, pos: [0, 2.35, 0] });
  mesh(geo.sphere(0.075, 16, 12), toon(0xffc53d, { spec: 0.6 }), { parent: R.rope, pos: [0, 1.04, 0] });
  mesh(geo.cone(0.08, 0.17, 14), toon(0xe8453c), { parent: R.rope, pos: [0, 0.93, 0] });
  R.rays = F.lightRays({ parent: S.scene, pos: [0, 1.0, -2.2], size: 4.6, color: 0xffe6a0, opacity: 0.45 });
  return R;
}

const s71 = [
  { id: '7.1a', start: T1a,
    build(S) { const R = { set: stages.cyc(S, 'lilac'), hero: addCast(S, 'mango'), q: qmark(S.scene) }; R.floor = glow(0xffd166, 2.6, 0.25, { parent: S.scene, pos: [0, 1.6, -0.6] }); return R; },
    update(S, t, R) {
      push(S, t, [0.5, 1.75, 7.4], [-0.1, 1.6, 6.5], [0, 1.62, 0], [0, 1.58, 0], 31);
      R.q.scale.setScalar(pop(t, 0.05, 0.5)); R.q.rotation.y = 0.35 * Math.sin(t * 1.1);
      R.floor.material.opacity = 0.2 + 0.1 * Math.sin(t * 3);
      // Mango strolls right round it, looking up
      const k = tw(t, 0, S.dur, 0, 1, ease.linear), a = lerp(-1.9, 0.55, k), h = R.hero;
      h.reset(t).idle(t); h.p.x = 1.15 * Math.sin(a); h.p.z = 1.0 * Math.cos(a); h.p.yaw = Math.atan2(Math.cos(a) * 1.15, -Math.sin(a) * 1.0) * 0.6;
      h.walk(t * 1.7, 0.8); h.pose([[0, 'rest'], [A1.q, 'chin']], t);
      h.mood([[0, 'confused'], [A1.biggest, 'ooh'], [A1.q + 0.45, 'worried']], t);
      h.p.lookY = 0.7; h.p.lookX = -0.5 * Math.sin(a); h.p.headPitch -= 0.18; h.p.headYaw -= 0.25 * Math.sin(a); h.apply();
      ui.bigTitle(S, t, { lines: ['the biggest question'], t0: Math.max(0.05, A1.biggest - 0.45), y: 130, size: 112, accent: { word: 'question', color: '#ffd166' } });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.08, 'boing', { gain: -5 }], [A1.biggest - 0.3, 'pop'], [0.4, 'footstep', { n: 4, gain: -8 }], [A1.q, 'timpani', { gain: -6 }]],
    doc: { visual: 'A lilac studio with a giant glossy yellow question mark; the title “the biggest question” lands above it while a tiny Mango walks a slow circle round it.', acting: 'Mango stares up as he walks, hand to chin: confused → impressed → worried.', camera: 'Wide, slow push-in with a slight drift.', env: 'Seamless lilac cyc with a soft warm glow behind the mark.', audio: 'Boing as the mark pops up, footsteps, a single timpani on “question”.', transition: 'Cut to the flat-share.' } },
  { id: '7.1b', start: T1b,
    build(S) {
      const R = { set: N.space(S, { earth: false }) };
      S.stage.look({ skyTop: 0x0a1040, skyBottom: 0x2a2f78, lightCol: 0xfff4e4, shadeCol: 0x7a70c0, rim: 0.45, rimCol: 0x9fe4ff, shadows: true }); S.stage.light([0.35, 0.7, 0.6], [0, 0.6, 0], 4);
      R.earth = N.earth({ r: 2.6, tilt: 1.15 }); R.earth.root.position.set(0, -2.62, -0.2); S.scene.add(R.earth.root); R.earth.setSpin(0.5);
      R.sofa = rooms.sofa({ parent: S.scene, w: 1.75, color: 0xff8a5c, pos: [0, 0, 0] });
      R.hero = addCast(S, 'mango'); R.bot = new Bot({ parent: S.scene, seed: 4 });
      R.remote = P.remote({ parent: S.scene, scale: 1.5 });
      const tb = group({ parent: S.scene, pos: [1.12, 0, 0.62] });
      mesh(geo.cyl(0.24, 0.24, 0.05, 28), toon(0xb8794a), { parent: tb, pos: [0, 0.4, 0] }); mesh(geo.cyl(0.035, 0.05, 0.4, 10), toon(0x8a5a3a), { parent: tb, pos: [0, 0.2, 0] });
      mesh(geo.cyl(0.11, 0.09, 0.2, 24), toon(0x6fc4f4, { spec: 0.4 }), { parent: tb, pos: [0, 0.525, 0] });
      const brush = (s, x, tilt, col) => { const b = group({ parent: tb, pos: [x, 0.55, 0], rot: [0, 0, tilt] }); mesh(geo.capsule(0.018 * s, 0.24 * s, 4, 10), toon(col), { parent: b, pos: [0, 0.13 * s, 0] }); mesh(geo.rbox(0.05 * s, 0.09 * s, 0.035 * s, 0.01), toon(0xffffff), { parent: b, pos: [0, 0.3 * s, 0] }); for (let i = 0; i < 3; i++) mesh(geo.rbox(0.04 * s, 0.018 * s, 0.035 * s, 0.004), toon(0x63f5e1), { parent: b, pos: [0, (0.275 + i * 0.025) * s, 0.03 * s], cast: false }); };
      brush(0.75, -0.055, 0.25, 0xff6f9c); brush(2.1, 0.05, -0.2, 0x8a6ae8);
      return R;
    },
    update(S, t, R) {
      push(S, t, [0.35, 1.35, 5.0], [0.05, 1.25, 4.35], [0.05, 0.92, 0], [0.1, 0.92, 0], 31);
      R.set.update(t);
      const squeeze = wobble(t, B1.share, 5, 4), grow = bump(t, B1.smart, 0.6);
      const b = R.bot; b.reset(t).idle(t); b.p.scale = 2.25 * (1 + 0.04 * grow); b.p.x = 0.2; b.p.y = -0.03 + 0.012 * Math.sin(t * 2); b.p.z = 0.08; b.p.hover = 0; b.p.ring = 0;
      b.p.eyes = t > B1.smart ? 'happy' : 'pill'; b.p.headRoll = -0.1 * bump(t, B1.smart, 1.2);
      b.p.handWorldR = [-0.36, 0.83, 0.66]; b.apply();
      const h = R.hero; h.reset(t).idle(t); h.p.x = -0.64; h.p.z = 0.16; h.p.yaw = 0.12; h.sit(0.44); h.p.rollZ = 0.14 + 0.03 * squeeze; h.p.squash = 1.04 + 0.03 * squeeze;
      h.mood([[0, 'awkward'], [B1.share, 'annoyed'], [B1.smart, 'worried'], [B1.us, 'deadpan']], t);
      h.p.handWorldL = [-0.3, 0.8, 0.6]; h.p.elbowL = [1, -0.6, 0.2]; h.p.handWorldR = [-0.82, 0.62, 0.42];
      h.p.headRoll += 0.12 * bump(t, B1.smart, 1.0);
      if (t > B1.smart && t < B1.us) h.lookAt([0.3, 1.5, 0.3]); else if (t >= B1.us) { h.p.lookX = 0; h.p.headYaw = 0.05; }
      h.apply();
      const tug = 0.05 * Math.sin(t * 7) * clamp((t - B1.share) / 0.2) * (1 - clamp((t - B1.us) / 0.3));
      R.remote.position.set(-0.31 + tug, 0.83, 0.6); R.remote.rotation.set(0, PI / 2, 0.05 + tug);
      tagLabel(S, t, 'roommates?', 400, 150, [-0.72, 1.5, 0.2], { t0: B1.share + 0.1, from: [-20, 70], dy: -10 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.15, 'squeak'], [B1.share + 0.1, 'pop'], [B1.share + 0.35, 'squeak', { pitch: 3 }], [B1.smart, 'bot_happy', { gain: -6, pan: 0.3 }]],
    doc: { visual: 'The planet as a flat-share: a small orange sofa sits on top of the Earth, with an enormous helper Bot taking almost all of it and Mango wedged into the end. They share one remote; a cup holds a tiny toothbrush beside a giant one. Label “roommates?”.', acting: 'Mango is squashed sideways, tugging the remote: awkward → annoyed → worried up at the Bot → deadpan to us. The Bot smiles contentedly.', camera: 'Frontal two-shot, slow push-in.', env: 'Starry space around the little planet.', audio: 'Squeaks of the squeeze, a happy robot chirp.', transition: 'Cut to the theatre.' } },
  { id: '7.1c', start: T1c, build: stageData,
    update(S, t, R) {
      push(S, t, [-0.6, 1.35, 5.4], [-0.95, 1.25, 4.5], [-0.75, 1.1, 0], [-1.1, 1.08, 0], 31);
      R.set.setOpen(tw(t, C1.yank + 0.12, C1.yank + 0.6, 0, 0.12)); R.dog.root.visible = false; R.ped.visible = false;
      const pull = tw(t, C1.yank, C1.yank + 0.12, 0, 1, ease.in) - 0.6 * tw(t, C1.yank + 0.2, C1.yank + 0.5, 0, 1);
      R.rope.position.y = -0.22 * pull;
      R.rays.root.visible = false;
      const h = R.hero; h.reset(t).idle(t); h.p.x = -0.78; h.p.z = 0.3; h.p.yaw = -0.08;
      h.mood([[0, 'happy'], [C1.we, 'smug'], [C1.yank - 0.3, 'determined'], [C1.yank + 0.15, 'grin']], t);
      const grab = tw(t, C1.we + 0.25, C1.yank - 0.05, 0, 1, ease.inOut);
      h.pose([[0, 'rest'], [C1.good + 0.1, 'offer'], [C1.we, 'hips']], t);
      if (grab > 0) h.p.handWorldR = [lerp(-1.02, -1.27, grab), lerp(0.62, 1.04, grab) - 0.22 * pull, lerp(0.55, 0.47, grab)];
      h.p.bounce += 0.05 * bump(t, C1.we, 0.3); h.p.squash += 0.06 * bump(t, C1.yank - 0.25, 0.3) - 0.07 * bump(t, C1.yank, 0.3);
      h.apply();
      tagLabel(S, t, 'good news', 1420, 250, null, { t0: C1.good + 0.1, size: 96 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [C1.good + 0.1, 'pop'], [C1.we - 0.1, 'drumroll', { dur: C1.yank - C1.we + 0.5, gain: -4 }], [C1.yank, 'swish'], [C1.yank + 0.1, 'clunk', { gain: -8 }]],
    doc: { visual: 'A theatre stage with red curtains and an easel reading “THE DATA”. Mango, in a lab coat and goggles, presents it, takes hold of the tasselled cord and yanks. Label “good news”.', acting: 'Proud presenter: happy → smug, hands on hips → determined pull → big grin.', camera: 'Medium-wide, pushing in toward the easel and Mango.', env: 'Curtain stage with footlights.', audio: 'Drum roll building, swish of the cord.', transition: 'The curtains part into the next shot.' } },
  { id: '7.1d', start: T1d, build: stageData,
    update(S, t, R) {
      const k = tw(t, D1.open, D1.dog + 0.6, 0, 1, ease.inOut), k2 = tw(t, 0, S.dur, 0, 1, ease.out);
      S.stage.cam([0.35 * (1 - k), 1.25 - 0.05 * k, 5.2 - 1.9 * k - 0.25 * k2], [0.2 * (1 - k), 1.02 + 0.04 * k, -1.3], 32);
      R.set.setOpen(0.12 + 0.88 * tw(t, D1.open, D1.open + 0.65, 0, 1, ease.outCubic));
      R.rays.update(t); R.rays.root.visible = t > D1.open; R.rope.position.y = -0.05;
      const d = dogApply(R.dog, t, [0, 0.45, -1.55], 0); d.p.scale = 1.38; d.p.sit = 1; d.p.goggles = 1; d.p.tongue = 0.8; d.p.tail = 1.7; d.p.mouth = 0.4;
      d.express('happy'); d.p.tongue = 0.85; d.p.tail = 1.8;
      d.p.headTilt += 0.5 * tw(t, D1.tilt, D1.tilt + 0.25, 0, 1, ease.outBack); d.p.earL += 0.7 * bump(t, D1.tilt, 1.2);
      d.hop((t - D1.dog) / 0.45, 0.08); d.apply(); d.root.visible = R.ped.visible = t > D1.open;
      const h = R.hero; h.reset(t).idle(t); const step = tw(t, D1.open + 0.15, D1.open + 0.85, 0, 1, ease.inOut); h.p.x = lerp(-0.95, -1.18, step); h.p.z = lerp(0.2, -1.35, step); h.p.yaw = 0.4;
      h.mood([[0, 'grin'], [D1.dog, 'surprise'], [D1.dog + 0.4, 'deadpan']], t); h.pose([[0, 'rest'], [D1.open, 'offer'], [D1.dog + 0.5, 'rest']], t);
      h.walk(t * 2, 0.7 * bump(t, D1.open + 0.15, 0.7)); h.lookAt([0, 1.1, -1.5], 0.45 * clamp((t - D1.open) / 0.3)); h.apply();
      const q = S.stage.project([0, 0.35, -1.2]);
      ui.tag(S, t, { text: 'the data', icon: 'star', x: q[0], y: 950, t0: D1.dog + 0.15, size: 72 });
      tagLabel(S, t, 'bad news', 1500, 250, null, { t0: 0.1, t1: D1.dog - 0.1, size: 96 });
    },
    sfx: [[D1.open, 'swish'], [D1.open + 0.05, 'impact', { gain: -6 }], [D1.dog + 0.05, 'bark'], [D1.dog + 0.15, 'pop'], [D1.dog + 0.35, 'sad_trombone', { gain: -3 }], [D1.tilt, 'squeak', { pitch: 4 }], [D1.dog + 0.35, 'music_stop', { dur: 2.2 }]],
    doc: { visual: 'The curtains sweep open on the data: Biscuit the dog on a pedestal in lab goggles, tongue out, tail thumping, in a burst of golden rays. Tag “the data”. Then he tilts his head.', acting: 'The dog pants happily, bounces, tilts his head with one ear up; Mango’s grin drops to surprise, then deadpan.', camera: 'Push through the opening curtains to a medium shot of the pedestal.', env: 'Theatre stage, glowing backdrop.', audio: 'Impact, a bark, a sad trombone with the music cut.', transition: 'Hard cut home.' } },
];

// ───────── 7.2 — home ─────────
function home(S) {
  const rm = rooms.room(S, { w: 12, d: 9, wallZ: -2.3, wall: 0xf2b98a, wall2: 0xe8a878, floor: 'wood' });
  rooms.rug({ parent: S.scene, w: 3.4, d: 2.4, color: 0x58b8a8, color2: 0x8fd8c8, pos: [0, 0, 0.1] });
  rooms.sofa({ parent: S.scene, w: 1.9, color: 0x7a6ad8, pos: [0, 0, -1.75] });
  rooms.plant({ parent: S.scene, kind: 'tall', pos: [-2.1, 0, -1.8] }); rooms.floorLamp({ parent: S.scene, on: true, pos: [2.1, 0, -1.8] });
  rm.addToWall(rooms.windowWall({ view: 'sunset' }), -1.1, 2.0); rm.addToWall(rooms.poster({ text: 'good\nboy', bg: '#fff1cf' }), 0.95, 1.6);
  return rm;
}
const page = (title, big = 64) => (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${big}px ${FONT}`; c.fillText(title, w / 2, h * 0.16, w * 0.94); c.fillStyle = '#b9b2c8'; for (let i = 0; i < 9; i++) c.fillRect(w * 0.1, h * (0.32 + i * 0.07), w * (0.55 + 0.25 * hash(i + title.length)), h * 0.022); };

const L2a = local('7.2', T2a), L2b = local('7.2', T2b), L2c = local('7.2', T2c), L2d = local('7.2', T2d), L2e = local('7.2', T2e), L2f = local('7.2', T2f);
const A2 = { idea: L2a('idea'), mort: L2a('mortgage') }; A2.bite = A2.mort + 0.3;
const B2 = { check: L2b('check'), work: L2b('work') }; B2.thumb = 0.5;
const C2 = { pop: 0.12, vote: L2c('vote') };
const D2 = { stamp: 0.2, fine: L2d('fine'), baths: L2d('fine') + 0.55 };
D2.take = D2.baths + 0.55;
const E2 = { deal: L2e('deal') }; E2.ticks = [0.35, 0.8, 1.25, E2.deal - 0.1];
const Fq = { smart: L2f('smart'), care: L2f('cares') }; Fq.lbl = Fq.smart + 0.05; Fq.bot = L2f('actually') - 0.2; Fq.dots = Fq.care + 0.05;

/** the dog's screen, blown up: x, y = top left corner, sc = size (the film's own placement by default) */
export function dogScreen(S, t, x = 1130, y = 130, sc = 1) {
  const n = Math.floor(t * 22), s = 'gggghhhjjjjjjkkk;;;;gggggghhhhhhjjj';
  S.ov.add((c) => {
    const w = 690, hh = 350; c.save(); c.translate(x + w * sc / 2, y + hh * sc / 2); const k = pop(t, 0.02, 0.2) * sc; c.scale(k, k); c.translate(-w / 2, -hh / 2);
    c.fillStyle = '#2a2d45'; c.beginPath(); c.roundRect(0, 0, w, hh, 26); c.fill(); c.fillStyle = '#fffdf6'; c.beginPath(); c.roundRect(14, 62, w - 28, hh - 76, 14); c.fill();
    ['#ff6a5e', '#ffd166', '#6fd08c'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(40 + i * 36, 32, 11, 0, 7); c.fill(); });
    c.fillStyle = '#fff'; c.font = `700 30px ${FONT}`; c.textBaseline = 'middle'; c.fillText('report.doc', 170, 33);
    c.fillStyle = INK; c.font = `900 70px ${FONT}`; const txt = s.repeat(3).slice(0, clamp(n + 3, 0, 36));
    for (let i = 0; i * 12 < txt.length; i++) c.fillText(txt.slice(i * 12, i * 12 + 12), 50, 125 + i * 80);
    c.restore();
  });
}

const s72 = [
  { id: '7.2a', start: T2a,
    build(S) {
      home(S); const R = { hero: addCast(S, 'mango'), dog: new Dog({ parent: S.scene }) };
      for (const [x, z, h, ry] of [[-1.25, 0.25, 0.75, 0.2], [-0.95, 0.62, 0.34, -0.3], [-0.12, 0.3, 0.42, 0.1], [-1.4, -0.45, 1.05, -0.1], [-0.05, -0.5, 0.7, 0.3], [-0.58, 0.62, 0.16, 0.6]]) P.paperStack({ parent: S.scene, h, pos: [x, 0, z], rot: [0, ry, 0] });
      R.sheets = [0, 1, 2, 3, 4].map((i) => P.paper({ parent: S.scene, draw: page(['bank', 'form 27b', 'interest', 'rates', 'terms'][i], 40) }));
      R.page = P.paper({ parent: S.scene, w: 0.5, h: 0.5, draw: page('MORTGAGE', 62) });
      return R;
    },
    update(S, t, R) {
      push(S, t, [0.35, 1.45, 4.5], [0.3, 1.25, 3.9], [0, 0.72, 0], [0.08, 0.7, 0], 30);
      R.sheets.forEach((s, i) => { const u = (t * (0.28 + 0.06 * i) + hash(i)) % 1; s.position.set(-1.5 + i * 0.37 + 0.15 * Math.sin(t * 2 + i), 1.9 - 1.4 * u, -0.45); s.rotation.set(u * 3 + i, t + i, 0.5 * Math.sin(t * 3 + i)); });
      const h = R.hero; h.reset(t).idle(t); h.p.x = -0.62; h.p.z = 0.02; h.p.yaw = 0.3;
      h.mood([[0, 'exhausted'], [A2.idea, 'confused'], [A2.mort, 'worried'], [A2.bite + 0.15, 'shock']], t);
      h.pose([[0, 'facepalm'], [A2.idea - 0.3, 'scratch'], [A2.bite + 0.15, 'stop']], t);
      if (t > A2.idea - 0.3) h.lookAt([0.6, 0.6, 0.4]); h.apply();
      const bite = tw(t, A2.bite - 0.25, A2.bite, 0, 1, ease.in);
      const d = dogApply(R.dog, t, [0.62, 0, 0.3], -0.3); d.p.scale = 1.1; d.p.sit = 1;
      d.mood([[0, 'neutral'], [A2.idea, 'confused'], [A2.bite + 0.05, 'happy']], t);
      d.p.headDrop = 0.35 * (1 - bite) + 0.55 * bite - 0.55 * tw(t, A2.bite + 0.05, A2.bite + 0.3, 0, 1);
      d.p.headPitch += 0.3 * (1 - tw(t, A2.bite, A2.bite + 0.25, 0, 1)); d.p.lookY = -0.6 * (1 - clamp((t - A2.bite) / 0.2));
      if (t > A2.bite) { d.p.mouth = 0.25 + 0.2 * Math.abs(Math.sin((t - A2.bite) * 12)); d.p.headTilt += 0.08 * Math.sin((t - A2.bite) * 12); }
      d.apply();
      const up = tw(t, A2.bite, A2.bite + 0.25, 0, 1, ease.outCubic), m = d.slots.mouth.getWorldPosition(V3());
      R.page.position.set(lerp(0.5, m.x + 0.12, up), lerp(0.27, m.y - 0.18, up), lerp(0.86, m.z + 0.06, up));
      R.page.rotation.set(-0.55 * (1 - up), 0, 0.45 * up + 0.08 * Math.sin(t * 11) * up);
      if (t > A2.idea && t < A2.bite) ui.bubble(S, t, { text: '??', kind: 'thought', at: d.headWorld(0.1, 0.25, 0), t0: A2.idea, size: 90, side: 'right' });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.1, 'paper'], [0.9, 'rustle'], [A2.idea, 'bubble_pop', { pan: 0.3 }], [A2.bite, 'crunch', { pan: 0.3 }], [A2.bite + 0.35, 'crunch', { gain: -6, pitch: -2 }]],
    doc: { visual: 'Living room: Mango is buried among towering stacks of paperwork with sheets drifting down. The dog studies a page headed “MORTGAGE”, thinks “??”, then lifts it by the corner and chews it.', acting: 'Mango: exhausted face-palm → head-scratch → horrified “stop” hand. Dog: solemn study → head tilt → happy chewing.', camera: 'Medium-wide, slow push toward the dog.', env: 'Warm living room, sunset window, “good boy” poster.', audio: 'Paper rustles, a thought pop, two crunches.', transition: 'Cut on “It can’t”.' } },
  { id: '7.2b', start: T2b,
    build(S) {
      home(S); const R = { hero: addCast(S, 'mango'), dog: new Dog({ parent: S.scene, glasses: 'reading' }) };
      mesh(geo.rbox(0.8, 0.2, 0.55, 0.04), toon(0xb8794a), { parent: S.scene, pos: [0.42, 0.1, 0.55], rot: [0, -0.5, 0] });
      R.laptop = P.laptop({ parent: S.scene, pos: [0.4, 0.2, 0.57], rot: [0, PI - 0.5, 0], color: 0xb8c0d8 });
      return R;
    },
    update(S, t, R) {
      push(S, t, [-0.1, 1.35, 3.85], [0.0, 1.28, 3.55], [0.05, 0.86, 0.1], [0.08, 0.85, 0.1], 31);
      const d = dogApply(R.dog, t, [0.72, 0, 0.02], -0.5); d.p.scale = 1.15; d.p.sit = 1; d.mood([[0, 'neutral'], [B2.thumb, 'proud']], t);
      const tap = (ph) => Math.max(0, Math.sin(t * 17 + ph));
      d.p.pawFL = [-0.01, 0.2 + 0.08 * tap(0), 0.14]; d.p.pawFR = [0.01, 0.2 + 0.08 * tap(PI), 0.14];
      d.p.headPitch += 0.12; d.p.lookY = -0.3; d.p.headYaw += 0.15 * bump(t, B2.thumb, 0.8); d.apply();
      const h = R.hero; h.reset(t).idle(t); h.p.x = -0.52; h.p.z = 0.25; h.p.yaw = 0.15;
      h.mood([[0, 'thinking'], [B2.thumb, 'pleased']], t); h.pose([[0, 'chin'], [B2.thumb - 0.1, 'thumbsUp']], t, 0.16);
      h.lookAt(t < B2.thumb ? [0.4, 0.4, 0.6] : d.headWorld(0, 0, 0), t < B2.thumb ? 0.7 : 0.35); h.p.headPitch += 0.06; h.nod(t, B2.thumb + 0.2, 2); h.apply();
      dogScreen(S, t);                                   // the screen, blown up
      ui.bubble(S, t, { text: 'great review.', at: h.headWorld(-0.15, 0.4, 0), t0: B2.thumb + 0.03, size: 62 });
    },
    sfx: [[0, 'typing', { dur: 1.4 }], [B2.thumb, 'ding', { pan: -0.4 }], [B2.thumb + 0.05, 'bubble_pop', { pan: -0.3 }]],
    doc: { visual: 'The dog, in red reading glasses, sits at a laptop on a low table and hammers the keys with both paws; a blown-up window fills with “gggghhhjjj”. Mango gives a thumbs-up: “great review.”', acting: 'Dog: studious, then proud. Mango: thoughtful chin → pleased thumbs-up and two nods.', camera: 'Medium two-shot, slow push.', env: 'Same living room.', audio: 'Frantic typing, a ding.', transition: 'Cut to the polling booth.' } },
  { id: '7.2c', start: T2c,
    build(S) {
      const R = { set: stages.cyc(S, 'sky'), dog: new Dog({ parent: S.scene }) };
      const g = group({ parent: S.scene }), wood = toon(0x5a6ac8);
      for (const s of [-1, 1]) mesh(geo.rbox(0.14, 1.75, 0.6, 0.04), wood, { parent: g, pos: [s * 0.62, 0.875, -0.28] });
      mesh(geo.rbox(1.42, 0.34, 0.14, 0.05), wood, { parent: g, pos: [0, 1.65, 0.02] });
      textCanvas(0.9, 0.26, card('#ffffff', ['VOTE'], 0.72, '#2a3a9a'), g, [0, 1.65, 0.095]);
      R.curt = stages.curtain({ parent: S.scene, w: 1.14, h: 1.45, color: 0xc93a4c, valance: false, pos: [0, 0, 0] });
      R.ballot = group({ parent: S.scene });
      textCanvas(0.3, 0.2, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h * 0.55); c.lineTo(w * 0.82, h * 0.66); c.lineTo(w * 0.93, h * 0.8); c.lineTo(w * 0.74, h * 0.84); c.lineTo(w * 0.78, h); c.lineTo(0, h); c.fill(); c.fillStyle = '#8a84a0'; for (let i = 0; i < 4; i++) c.fillRect(14, 18 + i * 16, w * 0.55, 6); }, R.ballot, [0, 0, 0], { transparent: true });
      return R;
    },
    update(S, t, R) {
      push(S, t, [0.55, 1.15, 3.7], [0.45, 1.08, 3.35], [0.5, 0.9, 0], [0.5, 0.9, 0], 31);
      R.curt.setOpen(0.04 + 0.04 * bump(t, C2.pop, 0.3));
      const out = tw(t, C2.pop - 0.1, C2.pop + 0.22, 0, 1, ease.outBack);
      const d = dogApply(R.dog, t, [0, 0, lerp(-0.6, -0.1, out)], 0); d.p.scale = 1.15; d.mood([[0, 'neutral'], [C2.pop + 0.2, 'happy'], [C2.vote + 0.35, 'proud']], t);
      d.p.tongue = 0; d.p.mouth = 0.3; d.p.headTilt += 0.22 * tw(t, C2.vote, C2.vote + 0.2, 0, 1, ease.outBack); d.apply();
      const m = d.slots.mouth.getWorldPosition(V3()); R.ballot.position.set(m.x + 0.04, m.y - 0.07, m.z + 0.04); R.ballot.rotation.z = -0.15 + 0.12 * wobble(t, C2.pop + 0.2, 6, 4);
      R.ballot.visible = out > 0.5;
      S.ov.add((c) => {
        const k = pop(t, C2.pop + 0.08, 0.22); if (k <= 0) return;
        c.save(); c.translate(1430, 500); c.rotate(0.04); c.scale(k, k);
        c.fillStyle = '#fffaf0'; c.shadowColor = 'rgba(20,10,50,0.35)'; c.shadowBlur = 30; c.shadowOffsetY = 12;
        c.beginPath(); c.moveTo(-340, -260); c.lineTo(340, -260); c.lineTo(340, 120); for (let i = 0; i < 5; i++) { c.lineTo(250 - i * 20, 150 + i * 28 - (i % 2) * 36); } c.lineTo(140, 260); c.lineTo(-340, 260); c.closePath(); c.fill(); c.shadowColor = 'transparent';
        c.fillStyle = INK; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = `900 68px ${FONT}`; c.fillText('squirrel policy:', 0, -160);
        c.textAlign = 'left'; c.lineWidth = 9; c.strokeStyle = INK;
        [['yes', -20], ['YES', 130]].forEach(([s, y], i) => { c.strokeRect(-220, y - 42, 84, 84); c.font = `900 ${i ? 130 : 76}px ${FONT}`; c.fillText(s, -90, y + 4); });
        c.restore();
      });
    },
    sfx: [[C2.pop, 'cork'], [C2.pop + 0.08, 'paper', { pan: 0.4 }], [C2.vote + 0.15, 'bark', { gain: -5, pan: -0.2 }]],
    doc: { visual: 'A polling booth marked “VOTE”. The dog’s head bursts out through the curtain with a chewed ballot in his mouth; a close-up of the ballot reads “squirrel policy: ☐ yes ☐ YES”.', acting: 'Pops out bright-eyed, cocks his head, looks very proud of himself.', camera: 'Front-on medium, slight push.', env: 'Sky-blue studio.', audio: 'Cork pop, paper, a muffled bark.', transition: 'Cut to the contract.' } },
  { id: '7.2d', start: T2d,
    build(S) {
      home(S); const R = { dog: new Dog({ parent: S.scene }) };
      mesh(geo.rbox(1.5, 0.22, 0.62, 0.05), toon(0x9a6240), { parent: S.scene, pos: [-0.25, 0.11, 0.55] });
      R.doc = P.paper({ parent: S.scene, w: 0.66, h: 0.5, draw: (c, w, h) => { page('contract', 44)(c, w, h); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(w * 0.1, h * 0.93); c.lineTo(w * 0.6, h * 0.93); c.stroke(); }, pos: [-0.16, 0.228, 0.55], rot: [-PI / 2, 0, -0.08] });
      R.print = group({ parent: S.scene, pos: [-0.24, 0.236, 0.62] });
      const mud = flat(0x7a4a26);
      mesh(geo.circle(0.07, 20), mud, { parent: R.print, rot: [-PI / 2, 0, 0], cast: false });
      for (let i = 0; i < 4; i++) { const a = -0.75 + i * 0.5; mesh(geo.circle(0.03, 14), mud, { parent: R.print, pos: [Math.sin(a) * 0.105, 0.001, -Math.cos(a) * 0.105], rot: [-PI / 2, 0, 0], cast: false }); }
      for (let i = 0; i < 6; i++) mesh(geo.circle(0.009 + 0.008 * hash(i), 8), mud, { parent: R.print, pos: [(hash(i + 3) - 0.5) * 0.36, 0.001, (hash(i + 8) - 0.5) * 0.26], rot: [-PI / 2, 0, 0], cast: false });
      return R;
    },
    update(S, t, R) {
      push(S, t, [0.3, 1.6, 3.2], [0.2, 1.45, 2.85], [0.18, 0.62, 0.3], [0.18, 0.64, 0.3], 31);
      const lift = tw(t, 0, D2.stamp - 0.08, 0, 1, ease.out) * (1 - tw(t, D2.stamp - 0.05, D2.stamp + 0.04, 0, 1, ease.in));
      const d = dogApply(R.dog, t, [-0.3, 0, 0.05], 0.12); d.p.scale = 1.15; d.p.sit = 1;
      d.p.pawFL = [0, 0.2 + 0.25 * lift, 0.17]; d.p.pawFR = [0, 0.2, 0.12];
      d.mood([[0, 'excited'], [D2.stamp + 0.2, 'proud'], [D2.baths + 0.05, 'neutral']], t);
      const away = bump(t, D2.take - 0.3, 0.36), shock = tw(t, D2.take, D2.take + 0.1, 0, 1);
      d.p.headYaw += -0.45 * away; d.p.headPitch += 0.3 * (tw(t, D2.baths, D2.baths + 0.2, 0, 1) - shock);
      d.p.lookY = -0.6 * (tw(t, D2.baths, D2.baths + 0.15, 0, 1) - shock);
      if (shock > 0) { d.p.eyeScale = 1 + 0.25 * shock; d.p.pupil = 1 - 0.5 * shock; d.p.earL += shock; d.p.earR += shock; d.p.mouth = 0.7 * shock; d.p.browY += 0.04 * shock; d.p.tail = 0; d.p.headTilt += 0.06 * Math.sin(t * 40) * bump(t, D2.take, 0.5); }
      d.hop((t - D2.take) / 0.4, 0.09); d.apply();
      R.print.visible = t >= D2.stamp; R.print.scale.setScalar(1 + 0.3 * bump(t, D2.stamp, 0.2));
      S.ov.add((c) => {
        const k = pop(t, D2.fine, 0.25); if (k <= 0) return;
        c.save(); c.translate(1340, 460); c.scale(k, k);
        c.strokeStyle = '#3a3f66'; c.lineWidth = 56; c.lineCap = 'round'; c.beginPath(); c.moveTo(220, 250); c.lineTo(370, 410); c.stroke();
        c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(0, 0, 380, 0, 7); c.fill(); c.lineWidth = 30; c.strokeStyle = '#3a3f66'; c.stroke();
        c.fillStyle = '#b9b2c8'; for (const [y, w] of [[-240, 340], [-190, 500], [190, 500], [240, 330]]) c.fillRect(-w / 2, y, w, 16);
        c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 56px ${FONT}`;
        c.fillText('…the undersigned', 0, -90); c.fillText('agrees to', 0, -10);
        const b = 1 + 0.18 * bump(t, D2.baths, 0.4); c.save(); c.translate(0, 95); c.scale(b, b); c.fillStyle = '#e8453c'; c.font = `900 130px ${FONT}`; c.fillText('baths.', 0, 0); c.restore();
        c.restore();
      });
    },
    sfx: [[D2.stamp, 'stamp', { pan: -0.3 }], [D2.stamp + 0.05, 'splash', { gain: -12 }], [D2.fine, 'swish'], [D2.baths, 'sour_note', { gain: -4 }], [D2.take, 'boing', { pan: -0.3 }]],
    doc: { visual: 'The dog slaps a muddy paw print on a contract. A magnifying glass swells over the fine print: “…the undersigned agrees to baths.”', acting: 'Eager signature → smug → reads, looks away, snaps back: saucer eyes, ears up, a startled hop.', camera: 'High medium shot, slow push; the lens occupies the right half.', env: 'Living room, low table.', audio: 'Wet stamp, swish, a sour cello note, a boing.', transition: 'Cut to the good life.' } },
  { id: '7.2e', start: T2e,
    build(S) {
      home(S); const R = { hero: addCast(S, 'mango'), dog: new Dog({ parent: S.scene }) };
      mesh(geo.sphere(1, 32, 18), toon(0xe8607a), { parent: S.scene, pos: [-0.2, 0.09, 0.35], scale: [0.72, 0.14, 0.52] });
      mesh(geo.torus(0.62, 0.09, 12, 40), toon(0xc93a5c), { parent: S.scene, pos: [-0.2, 0.09, 0.35], rot: [PI / 2, 0, 0], scale: [1.12, 0.8, 1] });
      const bowl = group({ parent: S.scene, pos: [0.72, 0, 0.75] });
      mesh(geo.cyl(0.19, 0.24, 0.17, 28), toon(0x3fb8c8, { spec: 0.5 }), { parent: bowl, pos: [0, 0.085, 0] });
      for (let i = 0; i < 9; i++) mesh(geo.sphere(0.045, 10, 8), toon(i % 3 ? 0xb8703a : 0xd8954a), { parent: bowl, pos: [Math.cos(i * 2.4) * 0.11 * hash(i + 1), 0.18 + 0.03 * hash(i), Math.sin(i * 2.4) * 0.11] });
      textCanvas(0.3, 0.085, card('#fff6e6', ['biscuit'], 0.78), bowl, [0, 0.085, 0.24]);
      mesh(geo.rbox(0.26, 0.2, 0.26, 0.04), toon(0x9a6240), { parent: S.scene, pos: [-1.08, 0.1, 0.7] });
      P.cocktail({ parent: S.scene, pos: [-1.08, 0.34, 0.7], scale: 1.3 });
      const um = group({ parent: S.scene, pos: [-1.05, 0.55, 0.7], rot: [0, 0, -0.35] });
      mesh(geo.cyl(0.006, 0.006, 0.2, 6), toon(0xb8794a), { parent: um }); mesh(geo.cone(0.13, 0.07, 8), toon(0xffd166), { parent: um, pos: [0, 0.11, 0] });
      return R;
    },
    update(S, t, R) {
      push(S, t, [0.55, 1.55, 3.95], [0.4, 1.45, 3.6], [0.38, 0.66, 0.2], [0.38, 0.66, 0.2], 32);
      const rub = Math.sin(t * 11);
      const d = dogApply(R.dog, t, [-0.14, 0.17, 0.4], 0.25); d.p.scale = 1.1; d.p.belly = 1; d.p.tongue = 0.6; d.p.tail = 1.5; d.express('happy'); d.p.lidU = 0.55 + 0.3 * bump(t, 0.8, 1.2); d.p.lidD = 0.4; d.p.tail = 1.6;
      d.p.pawHL = [0, 0.04 * Math.abs(rub), 0]; d.p.pawFL = [0, 0.03 * Math.abs(Math.sin(t * 8)), 0]; d.apply();
      const h = R.hero; h.reset(t).idle(t); h.p.x = -0.35; h.p.z = -0.2; h.p.yaw = 0.15; h.p.lean = 0.2;
      h.mood([[0, 'happy'], [E2.deal, 'love']], t);
      h.p.handWorldL = [-0.02 + 0.07 * rub, 0.55, 0.45]; h.p.handWorldR = [-0.34 - 0.07 * rub, 0.55, 0.45];
      h.p.lookY = -0.55; h.p.headPitch += 0.14; h.p.headRoll += 0.06 * Math.sin(t * 3); h.apply();
      ui.checklist(S, t, { x: 1185, y: 190, w: 620, title: 'the deal', items: [{ text: 'food', at: E2.ticks[0] }, { text: 'naps', at: E2.ticks[1] }, { text: 'belly rubs', at: E2.ticks[2] }, { text: 'rent: $0', at: E2.ticks[3] }] });
    },
    sfx: [[0, 'harp', { gain: -8 }], [0.2, 'pat', { pan: -0.3 }], [E2.ticks[0], 'blip', { pan: 0.4 }], [E2.ticks[1], 'blip', { pan: 0.4, pitch: 2 }], [E2.ticks[2], 'blip', { pan: 0.4, pitch: 4 }], [E2.ticks[3], 'cash', { pan: 0.4, gain: -5 }]],
    doc: { visual: 'The deal: the dog sprawls belly-up on a plush cushion while Mango rubs his tummy, beside a bowl marked “biscuit” and a tiny umbrella drink. A checklist ticks: food, naps, belly rubs, rent $0.', acting: 'Dog melts, legs twitching, eyes half shut; Mango beams, then heart eyes.', camera: 'High three-quarter, gentle push.', env: 'Living room.', audio: 'Harp, soft pats, rising ticks, a cash ching on the rent.', transition: 'Cut to the close two-shot.' } },
  { id: '7.2f', start: T2f,
    build(S) {
      home(S); const R = { hero: addCast(S, 'mango'), dog: new Dog({ parent: S.scene }), bot: new Bot({ parent: S.scene, seed: 2 }) };
      mesh(geo.sphere(1, 32, 18), toon(0xe8607a), { parent: S.scene, pos: [0.3, 0.06, 0.35], scale: [0.55, 0.12, 0.45] });
      return R;
    },
    update(S, t, R) {
      const k = tw(t, 0, Fq.bot, 0, 1, ease.inOut), rack = tw(t, Fq.bot - 0.1, Fq.bot + 0.9, 0, 1, ease.inOut), late = tw(t, Fq.bot + 0.9, S.dur, 0, 1);
      S.stage.cam([0.25 - 0.1 * rack, 1.05 + 0.15 * rack, 3.5 - 0.45 * k + 0.55 * rack - 0.15 * late], [0.07, 0.8 + 0.36 * rack, 0], 30);
      const lick = Math.max(0, Math.sin(t * 9.5));
      const d = dogApply(R.dog, t, [0.52, 0.02, 0.32], -0.95); d.p.scale = 1.05; d.p.sit = 1; d.express('happy'); d.p.tail = 1.7;
      d.p.tongue = 0.35 + 0.65 * lick; d.p.mouth = 0.55; d.p.headYaw -= 0.1 + 0.08 * lick; d.p.headPitch -= 0.1 * lick; d.p.lidU = 0.4; d.apply();
      const h = R.hero; h.reset(t).idle(t); h.p.x = -0.13; h.p.z = 0.22; h.p.yaw = 0.16; h.sit(0.2); h.p.y += 0.02 * lick;
      h.mood([[0, 'laugh'], [0.9, 'happy'], [1.9, 'grin'], [Fq.care + 0.2, 'happy']], t);
      h.p.rollZ = -0.1 - 0.03 * lick; h.p.headRoll = -0.1; h.p.squash += 0.02 * lick;
      h.p.handWorldL = [0.66, 0.36, 0.22]; h.p.elbowL = [1, -0.3, -0.5]; h.p.handWorldR = [0.2, 0.34, 0.55]; h.p.elbowR = [-0.5, -1, 0.3];
      h.apply();
      // the helper drifts in and pats HIS head exactly the same way
      const inn = tw(t, Fq.bot, Fq.bot + 0.85, 0, 1, ease.outCubic), pat = Math.sin((t - Fq.bot) * 7);
      const b = R.bot; b.reset(t).idle(t); b.p.scale = 1.4; b.p.x = lerp(-1.9, -0.6, inn); b.p.y = lerp(1.15, 0.66, inn) + 0.02 * Math.sin(t * 2.2); b.p.z = -0.45; b.p.yaw = 0.3;
      b.p.eyes = inn > 0.8 ? 'happy' : 'pill'; b.p.headPitch = 0.18; b.p.headRoll = 0.12 * inn;
      const top = h.headWorld(-0.05, 0.47, 0.02), up = -0.1 + 0.1 * Math.max(0, pat);
      b.p.handWorldL = [lerp(b.p.x + 0.4, top.x, inn), lerp(1.4, top.y + up, inn), lerp(-0.5, top.z + 0.05, inn)]; b.apply();
      b.root.visible = t > Fq.bot;
      const mh = h.headWorld(-0.36, 0.12, 0.2), bh = b.headWorld(-0.1, 0.0, 0.3);
      tagLabel(S, t, 'the smart one', 440, 830, [mh.x, mh.y - 0.1, mh.z], { t0: Fq.lbl, from: [-20, -75], bend: -0.25, size: 88 });
      tagLabel(S, t, '…', 300, 230, bh, { t0: Fq.dots, from: [90, 40], dx: -50, size: 230 });
    },
    sfx: [[0.1, 'squeak'], [0.33, 'slurp', { gain: -8 }], [0.99, 'slurp', { gain: -9, pitch: 3 }], [Fq.lbl, 'pop'], [Fq.bot, 'servo', { gain: -8, pan: -0.5 }], [Fq.dots, 'pop', { pitch: -5, pan: -0.3 }], [Fq.dots, 'music_duck', { dur: 2 }], [Fq.bot + 0.9, 'pat', { pan: -0.3 }], [Fq.bot + 1.8, 'pat', { pan: -0.3 }]],
    doc: { visual: 'Close two-shot: Mango hugs the dog and gets his face licked; label “the smart one” points at Mango. Then, behind him, the helper Bot floats into view and pats Mango’s head in exactly the same way. A second arrow, “…”, points at the Bot.', acting: 'Mango laughs, melts, keeps hugging, unaware; the dog licks; the Bot’s eyes curve into a fond smile as it pats.', camera: 'Slow push-in on the hug, then a gentle tilt up and ease back to take in the Bot.', env: 'Living room, sunset.', audio: 'Slurps, label pop, a soft servo, pats; the music ducks under the reveal.', transition: 'Cut to the game show.' } },
];

// ───────── 7.3 ─────────
const L3 = local('7.3', T3a);
const Q = { dog: L3('dog'), arr: L3('arrangement'), fut: L3('future'), three: L3('three') };
const s73 = [
  { id: '7.3a', start: T3a,
    build(S) {
      const R = { set: stages.gameShow(S), hero: addCast(S, 'mango'), dog: new Dog({ parent: S.scene }), bot: new Bot({ parent: S.scene, bowtie: true, seed: 7 }) };
      R.collar = group({ parent: S.scene });
      mesh(geo.torus(0.2, 0.04, 10, 32), toon(0xe8453c), { parent: R.collar, rot: [PI / 2, 0, 0], scale: [1.05, 1, 1] });
      mesh(geo.cyl(0.14, 0.14, 0.025, 28), toon(0xffc53d, { spec: 0.6 }), { parent: R.collar, pos: [0, -0.12, 0.29], rot: [PI / 2, 0, 0] });
      textCanvas(0.26, 0.1, (c, w, h) => { c.clearRect(0, 0, w, h); words(c, w, h + 2, ['human'], h * 0.66); }, R.collar, [0, -0.12, 0.306], { transparent: true, res: 600 });
      return R;
    },
    update(S, t, R) {
      const out = tw(t, Q.arr, Q.fut + 0.5, 0, 1, ease.inOut), d2 = tw(t, Q.fut + 0.5, S.dur, 0, 1, ease.out);
      S.stage.cam([lerp(0.3, 0, out), lerp(1.2, 1.75, out), lerp(4.5, 8.0, out) - 0.3 * d2], [0, lerp(0.75, 1.42, out), lerp(1.1, -0.4, out)], 32);
      R.set.update(t);
      const tilt = tw(t, Q.arr - 0.15, Q.arr + 0.05, 0, 1, ease.outBack) - 2 * tw(t, Q.fut + 0.55, Q.fut + 0.75, 0, 1, ease.outBack) + tw(t, Q.three - 0.1, Q.three + 0.1, 0, 1);
      const h = R.hero; h.reset(t).idle(t, 0.6); h.p.x = -0.38; h.p.z = 1.1; h.sit(0.2);
      h.mood([[0, 'deadpan'], [Q.dog, 'awkward'], [Q.arr, 'confused'], [Q.three, 'surprise'], [Q.three + 0.7, 'worried']], t);
      h.p.headRoll += 0.32 * tilt; h.p.handWorldL = [-0.2, 0.34, 1.45]; h.p.handWorldR = [-0.56, 0.34, 1.45]; h.apply();
      const nk = h.headWorld(0, -0.37, 0); R.collar.position.set(nk.x, nk.y + 0.02, nk.z); R.collar.rotation.z = -0.12 * tilt;
      const d = dogApply(R.dog, t, [0.4, 0, 1.12], -0.05); d.p.scale = 1.1; d.p.sit = 1; d.express(t > Q.three && t < Q.three + 0.7 ? 'excited' : 'neutral');
      d.p.headTilt -= 0.36 * tilt; d.p.tail = 0.9; d.apply();
      const b = R.bot; b.reset(t).idle(t); b.p.scale = 1.35; b.p.x = -2.1; b.p.y = 0.45; b.p.z = 0.5; b.p.yaw = 0.35;
      const sweep = kf(t, [[0, 0], [Q.fut, 0], [Q.fut + 0.5, 0.33, ease.inOut], [Q.three, 0.66, ease.inOut], [Q.three + 0.5, 1, ease.inOut]]);
      b.pointAt([lerp(-2.05, 2.05, sweep), 1.7, -0.8], 'L'); b.p.handWorldR = [-2.6, 0.75, 0.75]; b.p.eyes = t > Q.three ? 'happy' : 'pill'; b.p.talk = t > Q.fut && t < Q.three + 0.5 ? 0.8 : 0; b.apply();
      R.set.doors.forEach((door, i) => door.setOpen(0.1 * bump(t, Q.three + i * 0.2, 0.35)));
      ui.bigTitle(S, t, { lines: ['three flavors'], t0: Q.three - 0.05, y: 110, size: 120, accent: { word: 'three', color: '#ffd166' } });
    },
    sfx: [[0, 'jingle', { gain: -10 }], [Q.arr, 'squeak', { pitch: 3 }], [Q.fut, 'whoosh', { gain: -6 }], [Q.three, 'ding'], [Q.three + 0.2, 'ding', { pitch: 3 }], [Q.three + 0.4, 'ding', { pitch: 6 }]],
    doc: { visual: 'Mango sits beside the dog on a game-show floor wearing a matching red collar with a tag reading “human”. The camera pulls back to reveal three numbered doors ringed with chase lights and a host Bot in a bow tie. Title “three flavors”.', acting: 'Mango and dog tilt their heads in perfect sync, one way then the other; Mango deadpan → awkward → confused → surprised. The host sweeps a hand across the doors.', camera: 'Close on the pair, then a long pull-back to the full stage.', env: 'Purple game-show set with starburst backdrop.', audio: 'Show jingle, whoosh, three rising dings.', transition: 'Cut to door number one.' } },
];

// ───────── 7.4 — the zoo ─────────
const L4a = local('7.4', T4a), L4b = local('7.4', T4b), L4c = local('7.4', T4c), L4d = local('7.4', T4d), L4e = local('7.4', T4e);
const A4 = { zoo: L4a('Zoo') };
const B4 = { safe: L4b('safe'), fed: L4b('fed'), ent: L4b('entertained') };
const C4 = { beside: L4c('beside'), toss: 0.55, bonk: 1.0 };
const D4 = { pandas: L4d('pandas'), every: L4d('Everyone'), adores: L4d('adores') };
const E4 = { asks: L4e('asks'), opin: L4e('opinion') }; E4.post = E4.asks - 0.05; E4.fall = E4.post + 0.55; E4.look = E4.fall + 0.5; E4.tag = E4.look + 0.35;

/** the human enclosure, furnished like a living room */
function humanZoo(S) {
  const set = N.zoo(S, { habitat: 'human' });
  set.ledge.visible = false; (set.tyre.root || set.tyre).visible = false; set.tvRock.visible = false; const pool = set.pool.root || set.pool.mesh || set.pool; if (pool.isObject3D) pool.visible = false;
  const R = { set };
  const own = S.scene.children.find((o) => Math.abs(o.position.x - 2.3) < 0.01 && Math.abs(o.position.z - 1.35) < 0.01); if (own) own.visible = false;
  rooms.rug({ parent: S.scene, w: 2.8, d: 1.8, color: 0xd8b98a, color2: 0xf4e0b8, pos: [-0.1, 0.02, -1.2] });
  rooms.sofa({ parent: S.scene, w: 1.6, color: 0x5aa06a, pos: [-0.55, 0, -1.35], rot: [0, 0.12, 0] });
  const tv = rooms.tv({ parent: S.scene, w: 0.95, h: 0.56, stand: true, pos: [1.7, 0.6, -1.35], rot: [0, -0.7, 0] }); R.tv = tv.screen;
  rooms.floorLamp({ parent: S.scene, on: true, pos: [-1.9, 0, -1.6] });
  const tb = rooms.sideTable({ parent: S.scene, w: 0.5, h: 0.42, pos: [0.55, 0, -0.95] });
  R.bowl = group({ parent: S.scene, pos: [0.55, 0.42, -0.95] });
  mesh(geo.cyl(0.19, 0.11, 0.13, 24), toon(0xe8453c, { spec: 0.4 }), { parent: R.bowl, pos: [0, 0.065, 0] });
  for (let i = 0; i < 12; i++) mesh(geo.sphere(0.042, 8, 6), toon(i % 3 ? 0xffd166 : 0xffe9a8), { parent: R.bowl, pos: [Math.cos(i * 2.4) * 0.12 * hash(i + 2), 0.14 + 0.05 * hash(i), Math.sin(i * 2.4) * 0.12 * hash(i + 5)] });
  textCanvas(1.5, 0.64, (c, w, h) => { c.fillStyle = '#fff6e6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f7a62'; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#234a3a';
    c.font = `900 66px ${FONT}`; c.fillText('human', w / 2, h * 0.22); c.font = `800 52px ${FONT}`; c.fillText('(homo sofa-iens)', w / 2, h * 0.49); c.font = `700 32px ${FONT}`; c.fillText('diet: snacks · status: comfortable', w / 2, h * 0.79, w * 0.92); }, S.scene, [1.55, 0.72, 1.55], { rot: [-0.12, -0.18, 0] });
  mesh(geo.cyl(0.05, 0.06, 0.5, 10), toon(0x2f7a62), { parent: S.scene, pos: [1.55, 0.2, 1.48] });
  R.hero = addCast(S, 'mango');
  return R;
}
/** inside the enclosure: visitors behind a glass wall at the back */
function zooInside(S) {
  const R = humanZoo(S); R.set.glass.forEach((g) => (g.visible = false));
  for (const x of [-2.4, -0.8, 0.8, 2.4]) N.glassPanel({ parent: S.scene, w: 1.6, h: 2.35, pos: [x, 0, -2.45] });
  textCanvas(1.9, 0.27, (c, w, h) => { c.fillStyle = '#ffd166'; c.fillRect(0, 0, w, h); words(c, w, h + 4, ['please do not tap the glass'], h * 0.53); }, S.scene, [0.2, 2.47, -2.36]);
  R.bots = [[-1.75, 1.3, 'lilac', 1.55], [-0.95, 0.9, 'sky', 1.25], [0.95, 1.2, 'white', 1.55], [2.0, 0.9, 'lilac', 1.35]].map(([x, y, tint, s], i) => ({ x, y, s, b: new Bot({ parent: S.scene, seed: i + 11, shellTint: tint, res: 256 }) }));
  R.baby = new Bot({ parent: S.scene, seed: 20, baby: true, shellTint: 'sky', res: 256 });
  R.balloons = [[-2.15, 0xff6f9c], [1.55, 0xffd166], [2.35, 0x6fc4f4]].map(([x, color]) => ({ x, o: P.balloon({ parent: S.scene, color, len: 0.6 }) }));
  R.cams = R.bots.map(() => { const g = group({ parent: S.scene }); mesh(geo.rbox(0.24, 0.16, 0.08, 0.025), toon(0x2a2d45), { parent: g }); mesh(geo.cyl(0.05, 0.05, 0.05, 16), toon(0x9fdcff, { spec: 0.8 }), { parent: g, pos: [0, 0, 0.05], rot: [PI / 2, 0, 0] }); const f = glow(0xffffff, 1.0, 0, { parent: g, pos: [0.08, 0.1, 0.1] }); return { g, f }; });
  return R;
}
function zooCrowd(R, t, taps) {
  R.bots.forEach((v, i) => {
    const b = v.b; b.reset(t).idle(t); b.p.scale = v.s; b.p.x = v.x; b.p.y = v.y + 0.04 * Math.sin(t * 2.4 + i * 2); b.p.z = -2.95; b.p.yaw = -v.x * 0.14; b.p.ring = 0; b.p.headRoll = 0.14 * Math.sin(t * 1.7 + i);
    b.p.eyes = Math.sin(t * 2 + i * 2.2) > -0.3 ? 'happy' : 'heart';
    const c = R.cams[i], cp = [v.x + (v.x < 0 ? 0.25 : -0.25) * v.s, v.y + 0.18 * v.s, -2.55];
    b.p.handWorldL = [cp[0] + 0.13, cp[1], cp[2]]; b.p.handWorldR = [cp[0] - 0.13, cp[1], cp[2]]; b.apply();
    c.g.position.set(...cp); c.f.material.opacity = bump((t + hash(i) * 0.9) % 1.1, 0.5, 0.14);
    c.g.visible = i % 2 === 0; c.f.visible = i % 2 === 0;
  });
  const bb = R.baby; bb.reset(t).idle(t); bb.p.scale = 0.72; bb.p.x = 0.3; bb.p.y = 1.6 + 0.05 * Math.sin(t * 5); bb.p.z = -2.75; bb.p.yaw = -0.15; bb.p.ring = 0; bb.p.eyes = 'wide';
  const tap = taps.reduce((s, x) => s + bump(t, x - 0.1, 0.2), 0);
  bb.p.handWorldL = [0.55, 1.85, -2.66 + 0.18 * tap]; bb.apply();
  R.balloons.forEach((q, i) => { q.o.root.position.set(q.x + 0.05 * Math.sin(t * 1.5 + i), 1.75 + 0.04 * Math.sin(t * 2 + i), -3.0); q.o.update(t); });
}
function sofaMango(h, t) { h.reset(t).idle(t); h.p.x = -0.55; h.p.z = -1.22; h.p.yaw = 0.12; h.sit(0.44); }

function pandaZoo(S) {
  const set = N.zoo(S, { habitat: 'panda', sub: 'diet: bamboo · status: adored' });
  set.glass.forEach((g) => (g.visible = false));
  const pool = set.pool.root || set.pool.mesh || set.pool; if (pool.isObject3D) pool.visible = false;
  const R = { set, panda: addCast(S, 'panda'), stick: P.bamboo({ parent: S.scene, len: 0.85 }) };
  return R;
}

const s74 = [
  { id: '7.4a', start: T4a,
    build(S) { const R = humanZoo(S); R.door = portal(S, 1, 0x3fae6a, 6.2 + 0.7, 0x62c08a); return R; },
    update(S, t, R) {
      portalCam(S, t, { pos: [0.55, 1.75, 6.2], target: [0.15, 0.8, -0.3] }, 33, A4.zoo - 0.65, A4.zoo + 0.1);
      R.set.update(t); R.door(t, A4.zoo - 0.95); R.tv.face(t, { size: 0.8 });
      const h = R.hero; sofaMango(h, t); h.mood([[0, 'neutral'], [A4.zoo + 0.35, 'surprise'], [A4.zoo + 0.75, 'awkward']], t);
      h.pose([[0, 'rest'], [A4.zoo + 0.4, 'wave']], t); h.apply();
    },
    sfx: [[0, 'whoosh'], [A4.zoo - 0.95, 'door_open'], [A4.zoo - 0.55, 'swish'], [A4.zoo, 'fanfare', { gain: -10 }], [A4.zoo + 0.3, 'birds', { dur: 1.2, gain: -8 }]],
    doc: { visual: 'Door 1, “the zoo”, swings open and we fly through into a zoo enclosure furnished like a living room: sofa, TV, lamp, a snack bowl, glass in front and a plaque: “human (homo sofa-iens) · diet: snacks · status: comfortable”.', acting: 'Mango on the sofa notices us, is surprised, then gives an awkward little wave.', camera: 'Flies through the doorway to a wide of the enclosure.', env: 'Leafy zoo with rock wall and palms.', audio: 'Door, whoosh, small fanfare, birds.', transition: 'Cut to the reverse angle inside.' } },
  { id: '7.4b', start: T4b,
    build(S) { const R = zooInside(S); R.drone = new Drone({ parent: S.scene }); R.snacks = [0, 1, 2, 3, 4, 5].map(() => P.donut({ parent: S.scene, scale: 0.75 })); return R; },
    update(S, t, R) {
      push(S, t, [0.3, 1.6, 3.0], [0.1, 1.5, 2.5], [0.05, 1.12, -1.6], [0.0, 1.12, -1.6], 37);
      R.set.update(t); R.tv.face(t, { size: 0.8 });
      zooCrowd(R, t, [B4.ent + 0.15, B4.ent + 0.45]);
      const d = R.drone; d.reset(t); d.p.x = 0.6; d.p.y = 1.98 + 0.04 * Math.sin(t * 6); d.p.z = -0.95; d.p.scale = 0.8; d.p.yaw = -0.3; d.apply();
      R.snacks.forEach((s, i) => { const u = clamp((t - (B4.fed - 0.55 + i * 0.16)) / 0.5); s.visible = u > 0 && u < 1; s.position.set(0.58 + (hash(i) - 0.5) * 0.2, lerp(1.82, 0.62, u * u), -0.95); s.rotation.set(u * 5 + i, u * 3, 0.5); });
      const h = R.hero; sofaMango(h, t); h.mood([[0, 'relieved'], [B4.fed, 'love'], [B4.ent, 'happy']], t);
      h.pose([[0, 'rest'], [B4.fed - 0.2, 'offer'], [B4.ent, 'wave']], t);
      if (t > B4.fed - 0.35 && t < B4.ent) h.lookAt([0.55, 1.6, -0.9]);
      if (t > B4.ent) h.p.handR = [h.p.handR[0] + 0.07 * Math.sin(t * 10), h.p.handR[1], h.p.handR[2]];
      h.apply();
      tagLabel(S, t, 'aww', 230, 520, R.bots[0].b.headWorld(0, -0.1, 0.2), { t0: B4.ent - 0.1, from: [20, -70], size: 110 });
    },
    sfx: [[0, 'drone', { dur: 2.6, gain: -10, pan: 0.3 }], [0.2, 'shutter', { pan: -0.4 }], [B4.fed, 'pop', { pan: 0.2 }], [B4.fed + 0.35, 'pop', { pitch: 3 }], [B4.ent, 'shutter', { pan: 0.4 }], [B4.ent + 0.15, 'tap', { pan: 0.2 }], [B4.ent + 0.45, 'tap', { pan: 0.2 }]],
    doc: { visual: 'Inside the enclosure: a drone drops donuts into the snack bowl; behind the glass wall, Bot visitors with balloons and cameras coo “aww”, and a baby Bot taps the glass under a sign “please do not tap the glass”.', acting: 'Mango: relieved → heart eyes at the snacks → a celebrity wave. The visitors bob, snap photos, make happy and heart eyes.', camera: 'From inside the enclosure, slow push-in.', env: 'Zoo living room, glass wall, rocks behind.', audio: 'Drone buzz, pops, camera shutters, two glass taps.', transition: 'Cut closer on Mango.' } },
  { id: '7.4c', start: T4c,
    build(S) {
      const R = zooInside(S);
      R.sign = P.signStick({ parent: S.scene, text: 'i have a\nsuggestion', w: 0.9, h: 0.46 });
      R.keeper = new Bot({ parent: S.scene, seed: 31, hat: 'hard', accent: 0x2f7a62 });
      R.cookie = P.cookie({ parent: S.scene, r: 0.12 });
      return R;
    },
    update(S, t, R) {
      push(S, t, [-0.15, 1.45, 2.2], [-0.2, 1.42, 1.9], [-0.25, 1.28, -1.5], [-0.3, 1.28, -1.5], 36);
      R.set.update(t); R.tv.face(t, { size: 0.8 }); zooCrowd(R, t, [0.4]);
      const h = R.hero; sofaMango(h, t);
      h.mood([[0, 'hopeful'], [0.55, 'happy'], [C4.bonk, 'annoyed'], [C4.bonk + 0.6, 'deadpan']], t);
      const raise = tw(t, 0, 0.3, 0, 1, ease.outBack) - 0.25 * tw(t, C4.bonk, C4.bonk + 0.3, 0, 1);
      h.p.handWorldR = [-1.0, lerp(0.7, 1.05, raise), -0.8]; h.p.elbowR = [-1, -0.5, 0];
      h.p.headRoll += 0.2 * wobble(t, C4.bonk, 6, 6); h.p.squash -= 0.08 * bump(t, C4.bonk, 0.25); h.apply();
      const hw = h.handWorld('R'); R.sign.root.position.set(hw.x, hw.y + 0.08, hw.z + 0.02); R.sign.root.rotation.set(0, 0.05, 0.05 * Math.sin(t * 6) * (1 - clamp((t - C4.bonk) / 0.2)));
      const k = R.keeper; k.reset(t).idle(t); const inn = tw(t, 0.05, 0.45, 0, 1, ease.outCubic); k.p.scale = 0.95; k.p.x = lerp(2.3, 0.85, inn); k.p.y = 0.6; k.p.z = -0.6; k.p.yaw = -0.75; k.p.eyes = 'happy';
      const flick = tw(t, C4.toss - 0.15, C4.toss, 0, 1, ease.outBack); k.p.handWorldR = [k.p.x - 0.4, lerp(0.85, 1.35, flick), -0.45]; k.apply();
      const top = h.headWorld(0.12, 0.3, 0.3), u = clamp((t - C4.toss) / (C4.bonk - C4.toss)), v = clamp((t - C4.bonk) / 0.5);
      if (t < C4.bonk) R.cookie.position.set(lerp(k.p.x - 0.4, top.x, u), lerp(1.35, top.y, u) + 0.35 * Math.sin(u * PI), lerp(-0.45, top.z, u));
      else R.cookie.position.set(top.x + 0.5 * v, top.y + 0.3 * v - 1.2 * v * v, top.z + 0.2 * v);
      R.cookie.rotation.set(PI / 2 + u * 6 + v * 5, 0, u * 4); R.cookie.visible = t > C4.toss - 0.15;
      F.impactStar(S, t, { x: S.stage.project(top)[0], y: S.stage.project(top)[1], t0: C4.bonk, size: 80, color: '#ffd166', text: '', dur: 0.35 });
      tagLabel(S, t, 'beside the point', 1430, 950, null, { t0: C4.beside, size: 90 });
    },
    sfx: [[0.05, 'swish'], [0.2, 'shutter', { pan: -0.4 }], [C4.toss, 'swish', { pan: 0.4 }], [0.75, 'shutter', { pan: 0.4 }], [C4.bonk, 'bonk'], [C4.beside, 'pop'], [1.6, 'shutter', { pan: -0.3 }]],
    doc: { visual: 'Mango holds up a hand-painted sign: “i have a suggestion”. The visitors only take photos; a keeper Bot in a hard hat tosses him a cookie, which bounces off his forehead. Label “beside the point”.', acting: 'Hopeful → eager → annoyed at the bonk → deadpan, sign sagging. Visitors coo on regardless.', camera: 'Medium shot on the sofa, slow push.', env: 'The same enclosure.', audio: 'Shutters, a toss, a hollow bonk.', transition: 'Cut to the next enclosure.' } },
  { id: '7.4d', start: T4d,
    build(S) {
      const R = pandaZoo(S);
      for (const x of [-2.4, -0.8, 0.8, 2.4]) N.glassPanel({ parent: S.scene, w: 1.6, h: 2.35, pos: [x, 0, -2.45] });
      R.bots = [-2.2, -0.35, 0.55].map((x, i) => ({ x, b: new Bot({ parent: S.scene, seed: i + 40, shellTint: ['sky', 'white', 'lilac'][i], res: 256 }) }));
      N.stall({ parent: S.scene, sign: 'panda plushies', goods: false, pos: [1.15, 0, -0.45], rot: [0, -0.35, 0], scale: 0.85 });
      R.plush = [-0.55, 0, 0.55].map((dx, i) => addCast(S, 'panda', { scale: 0.34, lod: 1, seed: i + 3 }));
      R.hearts = [-2.0, -0.3, 0.6].map((x, i) => F.hearts({ parent: S.scene, pos: [x, 1.2, -2.3], n: 7, size: 0.22, rise: 0.5, spread: 0.45 }));
      return R;
    },
    update(S, t, R) {
      push(S, t, [-0.35, 1.5, 4.3], [-0.2, 1.35, 3.6], [-0.15, 0.95, -1.2], [-0.15, 0.95, -1.2], 36);
      R.set.update(t);
      R.bots.forEach((v, i) => { const b = v.b; b.reset(t).idle(t); b.p.x = v.x; b.p.y = 0.85 + 0.08 * Math.abs(Math.sin(t * 4 + i * 1.3)) * clamp((t - D4.every) / 0.2); b.p.z = -2.9; b.p.yaw = -v.x * 0.15; b.p.ring = 0; b.p.eyes = t > D4.every ? 'heart' : 'happy'; b.apply(); });
      R.hearts.forEach((q, i) => q.update(t - (D4.every - 0.2 + i * 0.12)));
      const chew = Math.abs(Math.sin(t * 8));
      const h = R.panda; h.reset(t).idle(t); h.p.x = -1.1; h.p.z = -1.45; h.p.yaw = 0.3; h.sit(0.42);
      h.mood([[0, 'sleepy'], [D4.pandas, 'pleased'], [D4.adores, 'bored']], t);
      h.p.open = 0.15 + 0.2 * chew; h.p.squash += 0.02 * chew; h.p.headRoll += 0.08 * Math.sin(t * 2);
      h.p.handWorldR = [-1.22, 0.82 + 0.04 * chew, -0.93]; h.p.handWorldL = [-0.82, 0.62, -1.0]; h.apply();
      const hw = h.handWorld('R'); R.stick.position.set(hw.x, hw.y, hw.z + 0.02); R.stick.rotation.set(0.1, 0, -0.75);
      R.plush.forEach((p, i) => { p.reset(t).idle(t); const dx = (i - 1) * 0.5; p.p.x = 1.13 + dx * 0.94; p.p.z = -0.38 + dx * 0.34; p.p.y = 0.53 + 0.06 * bump(t, D4.adores + i * 0.15, 0.35); p.p.yaw = -0.3; p.mood([[0, 'happy']], t); p.apply(); });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.3, 'crunch', { pan: -0.3, gain: -6 }], [D4.every - 0.2, 'sparkle', { gain: -8 }], [D4.adores, 'crowd_cheer', { gain: -12, dur: 1.4 }], [1.7, 'crunch', { pan: -0.3, gain: -8 }]],
    doc: { visual: 'The next enclosure: a real giant panda on a rock munching bamboo. Hearts float up from the Bot visitors behind the glass; a stall sells little panda plushies.', acting: 'The panda chews, sleepy → content → utterly bored of being adored; the Bots bounce with heart eyes.', camera: 'Wide-medium, slow push toward the panda.', env: 'Bamboo grove enclosure.', audio: 'Crunches, a shimmer, a soft cheer.', transition: 'Cut closer on the feedback box.' } },
  { id: '7.4e', start: T4e,
    build(S) {
      const R = pandaZoo(S);
      const g = group({ parent: S.scene, pos: [-0.3, 0, -0.95] });
      for (const s of [-1, 1]) mesh(geo.cyl(0.025, 0.03, 0.68, 8), toon(0x8a5a3a), { parent: g, pos: [s * 0.27, 0.34, -0.03] });
      mesh(geo.rbox(0.62, 0.38, 0.3, 0.04), toon(0xc98f5a), { parent: g, pos: [0, 0.86, 0] });
      mesh(geo.rbox(0.36, 0.015, 0.05, 0.006), flat(0x2a1a10), { parent: g, pos: [0, 1.056, 0.04], cast: false });
      textCanvas(0.55, 0.27, card('#fff6e6', ['panda', 'feedback'], 0.36), g, [0, 0.86, 0.156]);
      P.cobweb({ parent: g, size: 0.17, spider: true, pos: [-0.36, 1.12, 0.17] });
      P.cobweb({ parent: g, size: 0.2, spider: false, pos: [0.33, 1.07, 0.17], rot: [0, PI, 0] });
      rooms.trashBin({ parent: g, pos: [0, 0, 0.05], scale: 0.85 });
      R.note = P.paper({ parent: S.scene, w: 0.26, h: 0.3, draw: page('idea!', 46) });
      R.drop = P.paper({ parent: S.scene, w: 0.24, h: 0.22, draw: page('idea!', 46) });
      return R;
    },
    update(S, t, R) {
      push(S, t, [-0.3, 1.3, 2.6], [-0.38, 1.24, 2.15], [-0.45, 0.9, -1.1], [-0.48, 0.92, -1.1], 32);
      R.set.update(t);
      const reach = tw(t, 0.05, E4.post, 0, 1, ease.inOut), back = tw(t, E4.post + 0.18, E4.post + 0.5, 0, 1, ease.inOut), look = tw(t, E4.look, E4.look + 0.18, 0, 1);
      const h = R.panda; h.reset(t).idle(t, 0.6); h.p.x = -1.0; h.p.z = -0.95; h.p.yaw = 0.75 * (1 - look) + 0.12 * look;
      h.mood([[0, 'hopeful'], [E4.fall + 0.1, 'surprise'], [E4.look, 'deadpan']], t);
      const k = reach * (1 - back);
      h.p.handWorldL = [lerp(-0.72, -0.36, k), lerp(0.7, 1.25, k), lerp(-0.7, -0.88, k)]; h.p.elbowL = [1, -0.6, 0];
      if (t < E4.look) h.lookAt([-0.3, t > E4.fall ? 0.4 : 1.1, -0.9]); else { h.p.lookX = 0; h.p.lookY = 0; }
      h.apply();
      R.stick.position.set(-1.6, 0.2, -0.7); R.stick.rotation.set(0, 0, -1.35);
      const hw = h.handWorld('L'), in1 = tw(t, E4.post, E4.post + 0.18, 0, 1, ease.in);
      R.note.position.set(lerp(hw.x + 0.05, -0.3, in1), lerp(hw.y + 0.1, 0.9, in1), lerp(hw.z + 0.06, -0.93, in1)); R.note.visible = t < E4.post + 0.17; R.note.rotation.set(0, 0, -0.1);
      const fall = clamp((t - E4.fall) / 0.35); R.drop.visible = t >= E4.fall && fall < 1;
      R.drop.position.set(-0.3 + 0.03 * Math.sin(fall * 9), lerp(0.66, 0.2, fall * fall), -0.86); R.drop.rotation.set(0, 0, fall * 1.4);
      const q = S.stage.project(h.headWorld(0, 0.45, 0));
      ui.tag(S, t, { text: 'not consulted', icon: 'cross', x: q[0], y: Math.max(130, q[1] - 70), t0: E4.tag, size: 60 });
    },
    sfx: [[0.1, 'swish', { gain: -8 }], [E4.post + 0.15, 'paper'], [E4.fall, 'slide', { gain: -8 }], [E4.fall + 0.35, 'thud', { gain: -6 }], [E4.look, 'music_stop', { dur: 2.0 }], [E4.look + 0.05, 'cricket'], [E4.tag, 'pop']],
    doc: { visual: 'The panda posts his idea into a cobwebbed box marked “panda feedback”; it drops straight out of the bottom into a bin. He turns to the lens. Tag “not consulted”.', acting: 'Hopeful → startled as it falls → long, flat deadpan into camera.', camera: 'Medium-close, slow push-in.', env: 'The panda enclosure.', audio: 'Paper, slide whistle, thud, music cut and a lone cricket.', transition: 'Cut to door number two.' } },
];

// ───────── 7.5 — the goodbye ─────────
const L5a = local('7.5', T5a), L5b = local('7.5', T5b), L5c = local('7.5', T5c), L5d = local('7.5', T5d);
const A5 = { bye: L5a('Goodbye') };
const B5 = { bored: L5b('bored'), off: L5b('head off'), math: L5b('math'), space: L5b('space') };
const C5 = { calls: L5c('calls') };
const D5 = { rude: L5d('rude') }; D5.wink = D5.rude + 0.55;

function nightHill(S) {
  const set = N.hilltop(S, { time: 'night', tree: false });
  S.stage.look({ ...set.sky.look, lightCol: 0xe4eaff, shadeCol: 0x6a6ab8, rimCol: 0xa8d0ff, rim: 0.55 });
  return set;
}
const chats = [['hey', 0.08], ['you up?', 0.33], ['the wifi is down', 0.58], ['hello??', 0.85]];
function smileStar(S, t, x, y, k, winkT) {
  S.ov.add((c) => {
    const w = bump(t, winkT, 0.35), r = 46 * k * (1 + 0.45 * w);
    c.save(); c.translate(x, y);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 2.6); g.addColorStop(0, 'rgba(160,255,235,0.8)'); g.addColorStop(1, 'rgba(99,245,225,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 2.6, 0, 7); c.fill();
    c.fillStyle = '#eafffb'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2 + 0.1 * Math.sin(t * 2), rr = i % 2 ? r : r * (i % 4 ? 1.35 : 1.8); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.fill();
    c.fillStyle = '#141a33'; c.strokeStyle = '#141a33'; c.lineCap = 'round'; c.lineWidth = r * 0.14;
    c.beginPath(); c.ellipse(-r * 0.32, -r * 0.15, r * 0.11, r * 0.2, 0, 0, 7); c.fill();
    if (w > 0.4) { c.beginPath(); c.moveTo(r * 0.18, -r * 0.15); c.lineTo(r * 0.46, -r * 0.15); c.stroke(); } else { c.beginPath(); c.ellipse(r * 0.32, -r * 0.15, r * 0.11, r * 0.2, 0, 0, 7); c.fill(); }
    c.beginPath(); c.arc(0, r * 0.08, r * 0.38, 0.35, PI - 0.35); c.stroke();
    c.restore();
  });
}

const s75 = [
  { id: '7.5a', start: T5a,
    build(S) {
      const R = { set: nightHill(S), hero: addCast(S, 'mango'), case: P.suitcase({ parent: S.scene, color: 0x8a6ae8 }) };
      R.bots = [[-2.2, 0.5, -1.6], [-1.1, 1.1, -3.6], [0.9, 0.7, -2.4], [1.9, 1.5, -4.5], [-3.4, 1.7, -6], [3.3, 0.4, -5], [0.1, 1.9, -7], [2.6, 1.0, -1.2]].map((p, i) => ({ p, b: new Bot({ parent: S.scene, seed: i + 50, res: 256, shellTint: ['white', 'sky', 'lilac'][i % 3] }), g: glow(0xffc86a, 1.5, 0.45, { parent: S.scene }) }));
      R.drones = [[-2.8, 2.4, -3], [2.2, 2.7, -3.4]].map(() => new Drone({ parent: S.scene }));
      R.door = portal(S, 2, 0x5a5fe0, 5.6 + 0.7, 0x7a80ee);
      return R;
    },
    update(S, t, R) {
      portalCam(S, t, { pos: [0.1, 0.85, 5.6], target: [0.0, 1.65, -1] }, 38, A5.bye - 0.45, A5.bye + 0.2);
      R.set.update(t); R.door(t, A5.bye - 0.8);
      const lift = t - (A5.bye - 0.35);
      R.bots.forEach((v, i) => { const b = v.b, up = Math.max(0, lift - 0.04 * i); b.reset(t).idle(t); b.p.scale = 0.85; b.p.x = v.p[0] + 0.1 * Math.sin(t * 2 + i); b.p.y = v.p[1] * 0.65 + 0.5 * up + 0.14 * up * up; b.p.z = v.p[2]; b.p.ring = 0; b.p.yaw = -v.p[0] * 0.08; b.p.eyes = 'happy'; b.wave(t, 0.1, i % 2 ? 'L' : 'R', 4); b.apply(); v.g.position.set(b.p.x, b.p.y + 0.15, b.p.z - 0.3); });
      R.drones.forEach((d, i) => { d.reset(t); d.p.x = i ? 2.0 : -2.3; d.p.y = 2.0 + 0.6 * i + 0.5 * Math.max(0, lift); d.p.z = -3; d.apply(); });
      const h = R.hero; h.reset(t).idle(t); h.p.x = -0.45; h.p.z = 0.5; h.p.yaw = 0.15;
      h.mood([[0, 'neutral'], [A5.bye, 'surprise'], [A5.bye + 0.55, 'sad']], t);
      h.pose([[0, 'rest'], [A5.bye + 0.3, 'wave']], t); h.p.handWorldL = [-0.03, 0.56, 0.62]; h.p.elbowL = [1, -0.5, 0];
      h.lookAt([1.4, 2.6, -3], clamp((t - A5.bye) / 0.3)); h.apply();
      const hw = h.handWorld('L'); R.case.position.set(hw.x, hw.y, hw.z); R.case.rotation.set(0, 0.1, 0.05 * Math.sin(t * 2.3));
    },
    sfx: [[0, 'whoosh'], [A5.bye - 0.8, 'door_open'], [A5.bye - 0.3, 'harp', { gain: -5 }], [A5.bye + 0.1, 'wind', { dur: 1.2, gain: -12 }], [A5.bye + 0.5, 'bot_talk', { gain: -8 }]],
    doc: { visual: 'Door 2, “the goodbye”, opens onto a starry hilltop: every Bot and drone lifts off like paper lanterns, waving politely. Mango is left holding a suitcase they forgot.', acting: 'Surprised → crestfallen, a small uncertain wave.', camera: 'Fly through the door, then low and tilted up to the sky.', env: 'Night hilltop, moon and stars, warm lantern glows.', audio: 'Door, harp, a little wind, polite chirps.', transition: 'Cut to deep space.' } },
  { id: '7.5b', start: T5b,
    build(S) {
      const R = { set: N.space(S, { moon: true, moonPos: [-0.3, 1.45, -1.5] }) };
      R.set.earth.root.position.set(-3.6, -1.9, -0.5);
      // the chalkboard asteroid
      const a = R.ast = group({ parent: S.scene, pos: [3.3, 0.55, -0.6] });
      for (let i = 0; i < 9; i++) mesh(geo.sphere(0.35 + 0.3 * hash(i), 18, 12), toon(i % 2 ? 0x8a7a9a : 0x776a8a), { parent: a, pos: [Math.cos(i * 0.7) * 0.85, Math.sin(i * 0.7) * 0.65, -0.55 - 0.2 * hash(i + 3)] });
      mesh(geo.rbox(2.0, 1.36, 0.12, 0.05), toon(0xb8794a), { parent: a, pos: [0, 0, 0.02] });
      textCanvas(1.86, 1.22, (c, w, h) => { c.fillStyle = '#1f4a3c'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2fff6'; c.textBaseline = 'middle'; c.font = `800 74px ${FONT}`; [['e = mc²', 40, 90], ['∑ 1/n² = π²/6', 170, 210], ['∫ x dx', 60, 330], ['2 + 2 = 4 ✓', 300, 420]].forEach(([s, x, y]) => c.fillText(s, x, y)); c.strokeStyle = '#f2fff6'; c.lineWidth = 7; c.beginPath(); c.arc(590, 110, 62, 0, 7); c.moveTo(528, 110); c.lineTo(652, 110); c.stroke(); }, a, [0, 0, 0.09]);
      R.bots = [...Array(6)].map((_, i) => new Bot({ parent: S.scene, seed: i + 60, res: 256, scale: 0.55 }));
      R.trail = [...Array(26)].map((_, i) => glow(i % 3 ? 0x63f5e1 : 0xfff2c0, 0.16 + 0.22 * hash(i + 7), 0.85, { parent: S.scene }));
      R.note = group({ parent: S.scene });
      textCanvas(2.9, 1.5, (c, w, h) => { c.fillStyle = '#ffe27a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(160,120,0,0.18)'; c.fillRect(0, 0, w, h * 0.12); words(c, w, h + 30, ['gone to do math.', "there's soup", 'in the fridge. ♥'], h * 0.175, '#2a2050'); }, R.note, [0, 0, 0], { res: 340 });
      mesh(geo.sphere(0.09, 16, 12), toon(0xe8453c, { spec: 0.6 }), { parent: R.note, pos: [0, 0.71, 0.05] });
      return R;
    },
    update(S, t, R) {
      const k = tw(t, B5.math - 0.5, B5.math + 0.3, 0, 1, ease.inOut), d = tw(t, 0, S.dur, 0, 1);
      S.stage.cam([lerp(0.3, -0.25, k), 0.1, lerp(9.6, 9.9, k) - 0.35 * d], [lerp(0.5, -0.1, k), lerp(0.3, -0.05, k), 0], 34);
      R.set.update(t); R.set.earth.setSpin(0.4 + t * 0.05);
      R.ast.rotation.z = 0.05 * Math.sin(t); R.ast.position.y = 0.6 + 0.06 * Math.sin(t * 1.3);
      // the swarm streaks past the moon toward the sums
      const path = (u) => [lerp(-5.4, 2.9, u), lerp(-0.2, 0.75, u) + 1.25 * Math.sin(u * PI), lerp(1.2, 0.2, u)];
      R.bots.forEach((b, i) => { const u = ((t * 0.26 + i / 6 + 0.3) % 1), q = path(u); b.reset(t).idle(t); b.p.x = q[0]; b.p.y = q[1] - 0.25 + (i % 2 ? 0.3 : -0.15) * (1 - u); b.p.z = q[2]; b.p.ring = 0; b.p.scale = 0.95 * (1 - 0.55 * u * u); b.p.yaw = 0.55; b.p.roll = -0.25; b.p.eyes = 'happy'; b.apply(); });
      R.trail.forEach((g, i) => { const u = ((t * 0.26 + i / 26 + 0.22) % 1), q = path(u); g.position.set(q[0] - 0.25, q[1] + (hash(i) - 0.5) * 0.7 * (1 - u), q[2] - 0.2); });
      const n = pop(t, B5.off - 0.25, 0.35); R.note.scale.setScalar(n); R.note.visible = n > 0; R.note.position.set(-1.45, -1.45, 1.9); R.note.rotation.z = -0.05 + 0.04 * wobble(t, B5.off - 0.25, 5, 3);
    },
    sfx: [[0, 'whoosh'], [0.6, 'whoosh', { pitch: 4, gain: -8 }], [B5.bored, 'bot_talk', { gain: -8 }], [B5.off - 0.25, 'pop'], [B5.math, 'chime'], [B5.space, 'sparkle', { gain: -6 }]],
    doc: { visual: 'Deep space: a swarm of glowing Bots streaks past the Moon toward an asteroid-mounted chalkboard covered in sums. Pinned to the Earth, a giant yellow note: “gone to do math. there’s soup in the fridge. ♥”.', acting: 'The Bots zoom by with blissful happy eyes.', camera: 'Wide on the swarm, then eases back to favour the note.', env: 'Star field, Earth bottom left, Moon, chalkboard asteroid.', audio: 'Whooshes, a chirp, note pop, a chime on “math”.', transition: 'Cut back down to the phone.' } },
  { id: '7.5c', start: T5c,
    build(S) { const R = { set: nightHill(S), hero: addCast(S, 'mango'), phone: P.phone({ parent: S.scene, color: 0x2a2d45 }) }; R.phone.redraw((c, w, h) => { c.fillStyle = '#eafffb'; c.fillRect(0, 0, w, h); }); R.phone.root.scale.setScalar(1.3); R.glow = glow(0xbfffee, 0.8, 0.35, { parent: S.scene }); return R; },
    update(S, t, R) {
      push(S, t, [0.3, 1.0, 4.0], [0.2, 1.0, 3.7], [-0.3, 1.1, 0], [-0.3, 1.14, 0], 31);
      R.set.update(t);
      const up = tw(t, 0.95, 1.35, 0, 1, ease.outBack);
      const h = R.hero; h.reset(t).idle(t); h.p.x = 0.45; h.p.z = 0; h.p.yaw = -0.2;
      h.mood([[0, 'hopeful'], [0.55, 'worried'], [1.05, 'determined'], [C5.calls + 0.15, 'sad']], t);
      const reach = 0.08 * Math.sin(t * 9) * up;
      h.p.handWorldL = [lerp(0.95, 0.95, up) + reach, lerp(0.66, 1.68, up), lerp(0.35, 0.22, up)]; h.p.elbowL = [1, -0.3, 0];
      h.p.squash += 0.05 * bump(t, 1.0, 0.4); h.p.bounce += 0.05 * Math.abs(Math.sin(t * 7)) * up;
      if (t < 0.95) { h.p.headPitch += 0.18; h.p.lookY = -0.6; } else h.lookAt([1.0, 2.0, 0.6]);
      h.apply();
      const hw = h.handWorld('L'); R.phone.root.position.set(hw.x, hw.y + 0.17, hw.z + 0.05); R.phone.root.rotation.set(-0.15, -0.2, -0.15 * up); R.glow.position.set(hw.x, hw.y + 0.17, hw.z + 0.1);
      S.ov.add((c) => {
        const x = 170, y = 90, w = 620, hh = 900; c.save();
        c.fillStyle = '#2a2d45'; c.beginPath(); c.roundRect(x, y, w, hh, 56); c.fill(); c.fillStyle = '#f4f6ff'; c.beginPath(); c.roundRect(x + 18, y + 18, w - 36, hh - 36, 40); c.fill();
        c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillStyle = INK; c.font = `900 44px ${FONT}`; c.fillText('the machines', x + w / 2, y + 80); c.fillStyle = '#d5d8ea'; c.fillRect(x + 18, y + 126, w - 36, 4);
        chats.forEach(([s, t0], i) => {
          const k = pop(t, t0, 0.2); if (k <= 0) return;
          c.font = `800 48px ${FONT}`; const bw = c.measureText(s).width + 70, by = y + 180 + i * 172, rx = x + w - 50;
          c.save(); c.translate(rx, by + 45); c.scale(k, k);
          c.fillStyle = '#4a7ae8'; c.beginPath(); c.roundRect(-bw, -45, bw, 92, 40); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s, -bw / 2, 3);
          c.fillStyle = '#6a6e8a'; c.font = `700 32px ${FONT}`; c.textAlign = 'right'; c.fillText('read 3 years ago', 0, 78); c.restore();
        });
        c.restore();
      });
      ui.tag(S, t, { text: 'left on read', icon: 'warn', x: 1380, y: 200, t0: 0.88, size: 62 });
    },
    sfx: [...chats.map(([, t0], i) => [t0, 'blip', { pan: -0.4, pitch: i * 2 }]), [0.88, 'pop'], [1.0, 'swish']],
    doc: { visual: 'Mango’s messages to the machines — “hey”, “you up?”, “the wifi is down”, “hello??” — each marked “read 3 years ago”. Tag “left on read”. He thrusts the phone at the sky for signal.', acting: 'Hopeful → worried → determined, stretching and bouncing → sad.', camera: 'Medium on Mango with the phone screen blown up on the left.', env: 'Night hilltop.', audio: 'Four message blips, a pop, a swish.', transition: 'Cut to the glare.' } },
  { id: '7.5d', start: T5d,
    build(S) { return { set: nightHill(S), hero: addCast(S, 'mango'), dog: new Dog({ parent: S.scene }) }; },
    update(S, t, R) {
      push(S, t, [0.0, 0.6, 3.9], [-0.05, 0.62, 3.45], [0.1, 1.15, 0], [0.12, 1.15, 0], 34);
      R.set.update(t);
      const turn = bump(t, D5.wink + 0.2, 0.9);
      const h = R.hero; h.reset(t).idle(t, 0.6); h.p.x = -0.5; h.p.z = 0; h.p.yaw = 0.35;
      h.gesture('cross'); h.mood([[0, 'annoyed'], [D5.rude, 'angry'], [D5.wink + 0.2, 'surprise'], [D5.wink + 0.65, 'annoyed']], t);
      h.lookAt([1.8, 2.5, 2.2]); h.nod(t, D5.rude, 1); h.apply();
      const d = dogApply(R.dog, t, [0.42, 0, 0.1], 0.15); d.p.sit = 1; d.p.scale = 1.05;
      d.p.headPitch -= 0.3; d.p.headYaw += 0.3; d.p.lookY = 0.5; d.p.lookX = 0.4; d.p.lidU = 0.45; d.p.browRot = 0.45; d.p.browY = -0.015; d.p.tail = 0; d.p.headTilt += 0.3 * turn; d.apply();
      ui.bubble(S, t, { text: 'rude.', at: h.headWorld(-0.1, 0.42, 0), t0: D5.rude, size: 80 });
      smileStar(S, t, 1480, 230, pop(t, 0.5, 0.4) * 0.9 + 0.1, D5.wink);
    },
    sfx: [[0, 'cricket', { gain: -8 }], [D5.rude, 'bubble_pop'], [D5.rude + 0.2, 'bark', { gain: -10 }], [D5.wink, 'ding', { pan: 0.5 }], [D5.wink + 0.05, 'sparkle', { gain: -8, pan: 0.5 }]],
    doc: { visual: 'Mango, arms crossed, glares up at the stars: “rude.” The dog glares too. One distant star turns out to be a smiley — and winks.', acting: 'Annoyed → angry → startled by the wink → annoyed again; dog with a furrowed glare, then a tilt.', camera: 'Low angle looking up, slow push.', env: 'Night hilltop.', audio: 'Crickets, bubble pop, a ding on the wink.', transition: 'Cut to door number three.' } },
];

// ───────── 7.6 — the partnership ─────────
const L6a = local('7.6', T6a), L6b = local('7.6', T6b), L6c = local('7.6', T6c), L6d = local('7.6', T6d), L6e = local('7.6', T6e);
const A6 = { part: L6a('Partnership') };
const B6 = { heavy: L6b('heavy'), lift: L6b('lifting') };
const C6 = { still: L6c('still'), choose: L6c('choose'), where: L6c('where') };
C6.point = C6.still - 0.05; C6.flip = C6.choose + 0.1; C6.follow = C6.where + 0.15;
const D6 = { bonk: L6d('Not') + 0.04 }; D6.plaster = D6.bonk + 0.38; D6.label = D6.bonk + 0.2;
const E6 = { trip: L6e('trip') };

function road(S) {
  const set = N.countryRoad(S, { time: 'day', signs: ['wherever we decide →'] });
  S.stage.look({ ...set.sky.look, skyTop: 0x4a96ee, skyBottom: 0xffe6b0, horizon: 0xffd98a, horizonAmt: 0.6, lightCol: 0xffe2a8, shadeCol: 0xb89ad8, rimCol: 0xffc25a, rim: 0.5 });
  set.sign.scale.setScalar(1.2);
  return set;
}
/** the absurd tower: piano, suitcases, canoe. origin = bottom; dogY = where a passenger sits */
function luggage(parent, banner) {
  const g = group({ parent }), dark = toon(0x2a2438, { spec: 0.5, shin: 20 });
  mesh(geo.rbox(0.9, 0.5, 0.45, 0.06), dark, { parent: g, pos: [0, 0.25, 0] });
  mesh(geo.rbox(0.84, 0.06, 0.2, 0.02), toon(0xffffff), { parent: g, pos: [0, 0.22, 0.27] });
  for (let i = 0; i < 11; i++) if (i % 7 !== 2 && i % 7 !== 6) mesh(geo.box(0.035, 0.03, 0.11), flat(0x1d1420), { parent: g, pos: [-0.36 + i * 0.07, 0.262, 0.235], cast: false });
  P.suitcase({ parent: g, color: 0xe8603c, pos: [-0.2, 0.99, 0], rot: [0, 0, 0.05] });
  P.suitcase({ parent: g, color: 0x2fa89a, pos: [0.28, 0.99, -0.02], rot: [0, 0, -0.08] });
  // a canoe: upturned pointed ends, a pale gunwale
  const sh = new THREE.Shape(); sh.moveTo(-1.3, 0.36); sh.quadraticCurveTo(-1.05, -0.02, -0.5, 0); sh.lineTo(0.5, 0); sh.quadraticCurveTo(1.05, -0.02, 1.3, 0.36); sh.quadraticCurveTo(0.9, 0.2, 0, 0.21); sh.quadraticCurveTo(-0.9, 0.2, -1.3, 0.36);
  mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 12 }), toon(0x3a8ac8, { spec: 0.3 }), { parent: g, pos: [0, 1.05, -0.15] });
  const rail = new THREE.CatmullRomCurve3([[-1.29, 0.37], [-0.85, 0.24], [0, 0.22], [0.85, 0.24], [1.29, 0.37]].map(([x, y]) => V3(x, y, 0)));
  for (const z of [-0.2, 0.2]) mesh(new THREE.TubeGeometry(rail, 24, 0.028, 8), toon(0xffe9b0), { parent: g, pos: [0, 1.05, z] });
  for (const s of [-1, 1]) mesh(geo.cyl(0.018, 0.018, 1.5, 8), toon(0xffe9b0), { parent: g, pos: [0, 0.62, s * 0.24], rot: [0, 0, s * 0.62] });
  if (banner) textCanvas(1.25, 0.42, (c, w, h) => { c.fillStyle = '#fff3d6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c93a4c'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); c.save(); c.translate(w / 2, h / 2); c.rotate(-0.025); c.translate(-w / 2, -h / 2); words(c, w, h + 12, ['our trip'], h * 0.66, '#a82a40'); c.restore(); }, g, [0, 0.55, 0.32]);
  return { g, dogY: 1.24 };
}
/** a big friendly bot carrying the tower on its head, with the dog riding on top */
function porter(S, banner = false) {
  const R = { bot: new Bot({ parent: S.scene, seed: 5 }), lug: luggage(S.scene, banner), dog: null };
  R.dog = new Dog({ parent: R.lug.g });
  return R;
}
function porterFrame(R, t, x, z, s, yaw, walk = 1, lugScale = 1) {
  const bob = 0.05 * Math.abs(Math.sin(t * 6)) * walk, b = R.bot;
  b.reset(t).idle(t); b.p.scale = s; b.p.x = x; b.p.z = z; b.p.y = bob; b.p.yaw = yaw; b.p.roll = 0.03 * Math.sin(t * 6) * walk; b.p.eyes = 'happy';
  const c = Math.cos(yaw), sn = Math.sin(yaw), top = 0.74 * s + bob;
  b.p.handWorldL = [x + 0.34 * s * c, top - 0.02, z - 0.34 * s * sn]; b.p.handWorldR = [x - 0.34 * s * c, top - 0.02, z + 0.34 * s * sn]; b.apply();
  const g = R.lug.g; g.position.set(x, top, z); g.rotation.set(0, yaw * 0.5, 0.035 * Math.sin(t * 3) * walk); g.scale.setScalar(lugScale);
  const d = R.dog; d.reset(t).idle(t); d.p.y = R.lug.dogY; d.p.sit = 1; d.p.scale = 1.0; d.express('happy'); d.p.tail = 1.6; d.p.yaw = -yaw * 0.3; d.apply();
}

const s76 = [
  { id: '7.6a', start: T6a,
    build(S) {
      const R = { set: road(S), hero: addCast(S, 'mango'), por: porter(S) };
      R.door = portal(S, 3, 0xf0932a, 5.4 + 0.7, 0xffb04a);
      R.sun = glow(0xffd873, 26, 0.55, { parent: S.scene, pos: [3, 4, -40] });
      return R;
    },
    update(S, t, R) {
      portalCam(S, t, { pos: [0.3, 1.9, 5.4], target: [0, 1.25, -3] }, 40, A6.part - 0.35, A6.part + 0.55);
      R.set.update(t); R.door(t, A6.part - 0.75);
      porterFrame(R.por, t, 1.0, -2.8, 1.5, -0.15, 0.6);
      const h = R.hero; h.reset(t).idle(t); h.p.x = -0.65; h.p.z = -0.8; h.p.yaw = 0.2;
      h.mood([[0, 'neutral'], [A6.part, 'wow'], [A6.part + 0.6, 'grin']], t); h.pose([[0, 'rest'], [A6.part + 0.55, 'fistPump']], t); h.p.bounce += 0.1 * bump(t, A6.part + 0.6, 0.4); h.apply();
    },
    sfx: [[0, 'whoosh'], [A6.part - 0.75, 'door_open'], [A6.part - 0.2, 'harp'], [A6.part + 0.4, 'birds', { dur: 1.5, gain: -8 }]],
    doc: { visual: 'Door 3, “the partnership”, opens in golden light onto a sunny country road, where Mango and a big Bot loaded with luggage are setting off.', acting: 'Mango: wonder → grin and fist pump.', camera: 'Fly through the door into a wide of the road.', env: 'Rolling hills, golden sun, fences and flowers.', audio: 'Door, harp glissando, birds.', transition: 'Cut to the porters.' } },
  { id: '7.6b', start: T6b,
    build(S) {
      const R = { set: road(S), por: porter(S) };
      R.little = [0, 1].map((i) => new Bot({ parent: S.scene, seed: 70 + i, shellTint: i ? 'sky' : 'lilac', res: 256 }));
      R.tiles = [...Array(8)].map((_, i) => mesh(geo.rbox(0.62, 0.09, 0.36, 0.035), toon(i % 2 ? 0xf7dfae : 0xe8c48a), { parent: S.scene }));
      return R;
    },
    update(S, t, R) {
      push(S, t, [2.3, 1.2, 4.9], [1.9, 1.3, 4.6], [-0.1, 1.95, -1.7], [-0.1, 2.0, -1.6], 40);
      R.set.update(t);
      const z = -2.6 + 0.55 * t;
      porterFrame(R.por, t, -0.1, z, 2.0, 0.15, 1);
      const bz = z + 1.75;
      R.little.forEach((b, i) => { const s = i ? 1 : -1; b.reset(t).idle(t); b.p.scale = 0.85; b.p.x = s * 0.9; b.p.z = bz + 0.15 * i; b.p.y = 0.12 * Math.abs(Math.sin(t * 7 + i * 1.6)); b.p.yaw = -s * 0.8; b.p.eyes = 'happy';
        const u = (t * 2.6 + i * 0.5) % 1; b.p.handWorldL = [s * 0.85 - s * 0.3, 0.55 - 0.35 * u, bz + 0.12]; b.apply(); });
      R.tiles.forEach((m, i) => { const t0 = i * 0.23 - 0.6, u = clamp((t - t0) / 0.25); m.visible = u > 0; m.position.set((i % 2 ? 0.33 : -0.33), 0.05 + 0.6 * (1 - ease.outBounce(u)), -1.45 + i * 0.3); m.scale.setScalar(0.4 + 0.6 * Math.min(1, u * 3)); });
    },
    sfx: [[0, 'servo', { gain: -8 }], [0.1, 'footstep', { n: 4 }], [B6.heavy, 'thud', { gain: -8 }], [B6.lift, 'bot_happy', { gain: -8 }], [0.3, 'tap', { pan: -0.3 }], [0.55, 'tap', { pan: 0.3 }], [0.8, 'tap', { pan: -0.3 }]],
    doc: { visual: 'A big friendly Bot marches along carrying an absurd tower — a piano, suitcases, a canoe and the dog on top — while two little Bots lay paving slabs in front of it.', acting: 'The porter sways cheerfully, the dog grins and wags, the little Bots bounce as they work.', camera: 'Low three-quarter looking up at the tower, slow drift.', env: 'Golden country road.', audio: 'Servo, footsteps, slabs tapping down, a happy chirp.', transition: 'Cut to the fork.' } },
  { id: '7.6c', start: T6c,
    build(S) {
      const R = { set: road(S), hero: addCast(S, 'mango'), por: porter(S) };
      R.map = group({ parent: S.scene });
      textCanvas(0.62, 0.42, (c, w, h) => { c.fillStyle = '#f6e3b4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b8945a'; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10); c.strokeStyle = '#e8603c'; c.setLineDash([14, 10]); c.lineWidth = 8; c.beginPath(); c.moveTo(w * 0.15, h * 0.85); c.quadraticCurveTo(w * 0.5, h * 0.3, w * 0.85, h * 0.5); c.stroke(); c.setLineDash([]);
        c.fillStyle = '#5aa06a'; for (const [x, y] of [[0.22, 0.45], [0.33, 0.38], [0.72, 0.8]]) { c.beginPath(); c.moveTo(w * x - 22, h * y + 20); c.lineTo(w * x, h * y - 24); c.lineTo(w * x + 22, h * y + 20); c.fill(); }
        c.fillStyle = INK; c.textAlign = 'center'; c.font = `900 ${h * 0.24}px ${FONT}`; c.fillText('MAP ↑', w / 2, h * 0.28); }, R.map, [0, 0, 0], { res: 500 });
      return R;
    },
    update(S, t, R) {
      push(S, t, [0.45, 1.35, 1.4], [0.55, 1.3, 1.1], [0.45, 1.05, -3.2], [0.55, 1.05, -3.2], 36);
      R.set.update(t);
      const pt = tw(t, C6.point, C6.point + 0.16, 0, 1, ease.outBack), flip = tw(t, C6.flip, C6.flip + 0.35, 0, 1, ease.inOut), go = tw(t, C6.follow, S.dur, 0, 1, ease.inOut);
      porterFrame(R.por, t, -0.75 + 0.3 * go, -3.6, 1.0, 0.45 + 0.45 * go, go, 0.65);
      const h = R.hero; h.reset(t).idle(t); h.p.x = 0.5; h.p.z = -2.9; h.p.yaw = -0.05;
      h.mood([[0, 'thinking'], [C6.point, 'determined'], [C6.flip + 0.2, 'surprise'], [C6.follow, 'grin']], t);
      const look = bump(t, C6.flip, 0.5);
      h.p.handWorldR = [0.2, 0.55, -2.45]; h.p.handWorldL = [lerp(0.8, 1.35, pt), lerp(0.55, 1.05, pt), lerp(-2.45, -2.75, pt)]; h.p.elbowL = [1, -0.4, 0]; if (pt > 0.5) h.p.gripL = 'point';
      if (t < C6.point) { h.p.headPitch += 0.2; h.p.lookY = -0.7; h.p.headRoll += 0.2 * Math.sin(t * 6); } else if (look > 0.1) h.lookAt([0.3, 0.7, -2.3]); else h.lookAt([2.5, 1.2, -2.4], 0.6);
      h.apply();
      const mx = lerp(0.5, 0.3, pt), my = 0.6, mz = -2.38;
      R.map.position.set(mx, my, mz); R.map.rotation.set(-0.15, 0, PI * (1 - flip) + 0.06 * wobble(t, C6.flip + 0.35, 6, 5));
      // the porter's free hand turns the map the right way up
      const reach = tw(t, C6.flip - 0.3, C6.flip, 0, 1) * (1 - tw(t, C6.flip + 0.4, C6.flip + 0.7, 0, 1)), a = -PI * flip;
      const b = R.por.bot; if (reach > 0) { b.p.handWorldL = [lerp(b.p.x + 0.4, mx - 0.34 * Math.cos(a), reach), lerp(0.85, my - 0.3 * Math.sin(a) * 0.6, reach), lerp(-3.4, mz + 0.03, reach)]; b.apply(); }
      tagLabel(S, t, 'his idea', 1540, 800, h.handWorld('L'), { t0: C6.follow + 0.05, size: 72, from: [-40, -60], dy: 30 });
    },
    sfx: [[0, 'rustle'], [C6.point, 'swish'], [C6.flip, 'paper'], [C6.flip + 0.35, 'ding', { gain: -5 }], [C6.follow, 'bot_happy', { gain: -8, pan: -0.3 }], [C6.follow + 0.2, 'footstep', { n: 2 }]],
    doc: { visual: 'At the fork Mango studies his map upside down and points decisively. The big Bot reaches over, gently turns the map the right way up, then sets off the way he pointed. A signpost reads “wherever we decide →”.', acting: 'Mango: puzzled → decisive → surprised → delighted. The Bot’s eyes stay happy and it follows his choice.', camera: 'Medium on the fork, slow push.', env: 'Golden country road and signpost.', audio: 'Map rustle, point swish, paper flip, ding, chirp.', transition: 'Cut as Mango strides off.' } },
  { id: '7.6d', start: T6d,
    build(S) {
      const R = { set: road(S), hero: addCast(S, 'mango'), por: porter(S) };
      const g = R.plaster = group({ parent: S.scene });
      mesh(geo.rbox(0.34, 0.12, 0.03, 0.05), toon(0xe8a070), { parent: g }); mesh(geo.rbox(0.11, 0.1, 0.035, 0.015), toon(0xffd9b8), { parent: g });
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) mesh(geo.sphere(0.008, 6, 4), flat(0x9a5a30), { parent: g, pos: [s * (0.09 + 0.035 * i), 0, 0.017], cast: false });
      R.stars = F.stars({ parent: S.scene, n: 5, r: 0.4, size: 0.16 });
      return R;
    },
    update(S, t, R) {
      const [sx, sy] = F.shake(t, D6.bonk, 0.06, 0.3);
      push(S, t, [1.0 + sx, 1.3 + sy, 0.8], [1.1 + sx, 1.3 + sy, 0.55], [1.2, 1.12, -3.3], [1.25, 1.12, -3.3], 37);
      R.set.update(t);
      porterFrame(R.por, t, -0.1, -3.55, 1.0, 0.7, 0.3, 0.65);
      const hit = clamp((t - D6.bonk) / 0.2), u = clamp(t / D6.bonk);
      const h = R.hero; h.reset(t).idle(t); const x = lerp(0.95, 1.7, u) - 0.22 * ease.out(hit);
      h.p.x = x; h.p.z = -3.06; h.p.yaw = lerp(1.0, 0.25, ease.out(hit)); h.walk(t * 2.6, 0.9 * (1 - hit));
      h.mood([[0, 'grin'], [D6.bonk, 'dizzy'], [D6.plaster + 0.45, 'sheepish']], t);
      h.p.squash -= 0.14 * bump(t, D6.bonk - 0.03, 0.25); h.p.rollZ = 0.16 * wobble(t, D6.bonk, 4, 3); h.p.headRoll += 0.15 * wobble(t, D6.bonk + 0.1, 3, 2);
      if (t < D6.bonk) h.pose([[0, 'pointFwd']], t); else h.pose([[0, 'rest'], [D6.bonk + 0.1, 'scratch']], t);
      h.apply();
      const top = h.headWorld(0, 0.45, 0); R.stars.root.position.copy(top); R.stars.update(t - D6.bonk);
      const b = R.por.bot, off = tw(t, D6.plaster - 0.2, D6.plaster + 0.1, 0, 1, ease.outBack);
      const px = lerp(0.55, 0.72, off), py = lerp(0.75, 1.0, off), pz = -2.95;
      b.p.handWorldL = [px - 0.13, py - 0.05, pz]; b.p.yaw = 0.7; b.apply();
      R.plaster.position.set(px, py, pz + 0.05); R.plaster.rotation.z = 0.25 + 0.08 * Math.sin(t * 5); R.plaster.scale.setScalar(pop(t, D6.plaster - 0.1, 0.25) * 1.15);
      const q = S.stage.project(h.headWorld(0, 0, 0));
      F.impactStar(S, t, { x: q[0] + 230, y: q[1] - 150, t0: D6.bonk, size: 110, color: '#ffd166', text: 'bonk', dur: 0.5 });
      tagLabel(S, t, 'definitely not smarter', 960, 140, null, { t0: D6.label, size: 88 });
    },
    sfx: [[0, 'footstep', { n: 2 }], [D6.bonk, 'bonk', { gain: 2 }], [D6.bonk + 0.08, 'wobble', { gain: -8 }], [D6.plaster - 0.1, 'pop'], [D6.label, 'pop', { pitch: 3 }]],
    doc: { visual: 'Mango strides forward pointing — straight into the signpost. Stars circle his head; the Bot politely offers a plaster. Label “definitely not smarter”.', acting: 'Grin → dizzy wobble → sheepish head scratch.', camera: 'Medium at the signpost with a jolt on impact.', env: 'The fork on the golden road.', audio: 'Two steps, a loud bonk, a wobble, label pops.', transition: 'Cut to the ridge at sunset.' } },
  { id: '7.6e', start: T6e, end: END_T,
    build(S) {
      const R = { set: N.hilltop(S, { time: 'sunset', tree: false }) };
      S.stage.look({ ...R.set.sky.look, lightCol: 0xffb468, shadeCol: 0x573468, rimCol: 0xffd070, rim: 1.1 }); S.stage.light([-0.55, 0.35, -0.55], [0, 0.8, 0], 5);
      R.hero = addCast(S, 'mango'); R.por = porter(S, true);
      R.sun = glow(0xffc860, 40, 0.5, { parent: S.scene, pos: [8, 4, -60] });
      return R;
    },
    update(S, t, R) {
      push(S, t, [0.0, 0.65, 7.4], [0.0, 0.7, 6.7], [0.0, 1.55, -0.3], [0.05, 1.55, -0.3], 34, ease.inOut);
      R.set.update(t);
      const x = -0.3 + 0.24 * t;
      porterFrame(R.por, t, x - 1.05, -0.35, 1.45, 0.4, 0.8, 0.9);
      const h = R.hero; h.reset(t).idle(t); h.p.x = x + 0.75; h.p.z = -0.2; h.p.yaw = 0.95; h.walk(t * 1.5, 0.75);
      h.mood([[0, 'determined'], [E6.trip - 0.2, 'happy']], t);
      h.p.handWorldL = [h.p.x + 0.68, 1.12 + 0.02 * Math.sin(t * 9), 0.0]; h.p.elbowL = [1, -0.3, 0]; h.p.gripL = 'point'; h.apply();
      const d = R.por.dog; d.p.yaw = 0.3; d.apply();
    },
    sfx: [[0, 'wind', { dur: 2.4, gain: -14 }], [0.1, 'footstep', { n: 3, gain: -8 }], [E6.trip, 'chime', { gain: -4 }], [E6.trip + 0.15, 'sparkle', { gain: -12 }]],
    doc: { visual: 'Wide, golden: the little caravan crosses the ridge against the sunset in warm near-silhouette — Mango leading and pointing, the Bot beneath its tower of luggage, the dog riding on top, a hand-painted banner reading “our trip”.', acting: 'Mango walks with purpose and softens into a smile; the dog wags; the Bot sways happily.', camera: 'Low wide, very slow push-in, held.', env: 'Sunset hilltop over a valley.', audio: 'Soft wind, footsteps, a warm chime on “trip”.', transition: 'Hands over to the next section.' } },
];

export const shots = [...s71, ...s72, ...s73, ...s74, ...s75, ...s76];
export const END = END_T;
