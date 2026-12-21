// SECTION 6 (first half) · beats 6.1 – 6.5 · the quiet city, science, energy, the Moon hotel → reality check
import { THREE, mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, glow, V3 } from '../engine/core.js';
import { at, bs, section } from '../engine/timeline.js';
import { FONT, drawAIFace } from '../engine/overlay.js';
import { cast, extra } from '../engine/cast.js';
import { Bot, Drone } from '../engine/bot.js';
import { Pigeon, Germ } from '../engine/animals.js';
import * as city from '../engine/city.js';
import * as N from '../engine/nature.js';
import * as rooms from '../engine/rooms.js';
import * as props from '../engine/props.js';
import * as ui from '../engine/ui.js';
import * as F from '../engine/fx.js';
import { cyc, newsStudio, displayCase } from '../engine/stages.js';

const START = section(6).sting.end, END_T = bs('6.6') - 0.3;
const PI = Math.PI, HP = PI / 2, MINT = '#63f5e1', INK = '#1d1420', INK_HEX = 0x1d1420;

// ───────── timing ─────────
const T1a = START, T1b = at('6.1', 'You') - 0.15, T1c = at('6.1', 'the', 2) - 0.2;
const T2a = bs('6.2') - 0.12, T2b = at('6.2', 'Cars') - 0.13, T2c = at('6.2', 'so') - 0.15, T2d = at('6.2', 'Buildings') - 0.12, T2e = at('6.2', 'Potholes') - 0.1,
  T2f = at('6.2', 'Drones') - 0.12, T2g = at('6.2', 'The city') - 0.14;
const T3a = bs('6.3') - 0.12, T3b = at('6.3', 'Discoveries') - 0.14, T3c = at('6.3', 'Diseases') - 0.14, T3d = at('6.3', 'Research') - 0.12, T3e = at('6.3', 'and summarized') - 0.05, T3f = at('6.3', 'words') - 0.05;
const T4a = bs('6.4') - 0.12, T4b = at('6.4', 'Deserts') - 0.12, T4c = at('6.4', "There's") - 0.1, T4d = at('6.4', 'The reviews') - 0.1;
const T5a = bs('6.5') - 0.14, T5b = at('6.5', 'AI') - 0.14, T5c = at('6.5', 'a job') - 0.13, T5d = at('6.5', 'Curing') - 0.13, T5e = at('6.5', "That's") - 0.12;

// ───────── helpers ─────────
const toonBox = (parent, color, w, h, d, pos, o = {}) => mesh(geo.rbox(w, h, d, o.r ?? Math.min(w, h, d) * 0.2), toon(color, o.mat), { parent, pos, rot: o.rot, cast: o.cast });
function card(parent, w, h, draw, pos, rot, o = {}) {
  const res = o.res ?? 512, tex = canvasTex(res, Math.round(res * h / w), draw, { dynamic: !!o.dynamic });
  const m = mesh(geo.plane(w, h), toon(0xffffff, { map: tex.tex, flat: o.flat ?? 0.85, rim: 0, transparent: !!o.transparent }), { parent, pos, rot, cast: false });
  m.userData.tex = tex; return m;
}
function txt(c, s, x, y, size, color = INK, align = 'center', weight = 900) { c.fillStyle = color; c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y); }
const fill = (c, color, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); };
const rrect = (c, x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const hero = (S, name, o) => { const h = cast(name, o); S.scene.add(h.root); return h; };
const mix = (a, b, k) => (Math.round(lerp(a >> 16, b >> 16, k)) << 16) | (Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, k)) << 8) | Math.round(lerp(a & 255, b & 255, k));
const pj = (S, p) => S.stage.project(p);
function ring(S, x, y, t, t0, r = 110, color = MINT) { const u = (t - t0) / 0.55; if (u <= 0 || u >= 1) return; S.ov.add((c) => { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = color; c.lineWidth = 12 * (1 - u) + 2; c.beginPath(); c.ellipse(x, y, 16 + r * ease.out(u), 8 + r * 0.42 * ease.out(u), 0, 0, 7); c.stroke(); c.restore(); }); }
/** a chain of soft spheres */
const blob = (parent, color, list, o) => list.map(([x, y, z, r]) => mesh(geo.sphere(r, 20, 14), toon(color, o), { parent, pos: [x, y, z] }));

// ═════════ 6.1a · ten years fly by ═════════
const A1 = { jump: at('6.1', 'jump') - T1a, ten: at('6.1', 'ten') - T1a, years: at('6.1', 'years') - T1a };
const s61a = {
  id: '6.1a', start: T1a,
  build(S) {
    const R = { set: city.mangoStreet(S, { time: 'day' }) };
    R.house2 = city.house({ parent: S.scene, pos: [-1.2, 0, 0], color: 0xbfead0, roof: 0x4fae6a });
    R.tree = city.tree({ parent: S.scene, pos: [1.55, 0, 2.7], kind: 'round', s: 1 });
    R.pages = Array.from({ length: 10 }, (_, i) => props.calendarPage({ parent: S.scene, title: 'years', big: '+' + (i + 1), scale: 0.95 }));
    R.puff = F.puff({ parent: S.scene, pos: [-1.2, 1.5, 0.9], r: 1.9, n: 22, color: 0xffffff });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut), paint = A1.years - 0.05;
    S.stage.cam([0.35, 1.9, 9.6 - 0.9 * push], [-0.55, 1.95, 0], 36);
    R.set.update(t);
    R.set.house.root.visible = t < paint; R.house2.root.visible = t >= paint;
    R.house2.root.scale.set(1 + 0.05 * wobble(t, paint, 6, 6), 1 - 0.07 * wobble(t, paint, 6, 6), 1);
    R.puff.update(t - paint + 0.12);
    const g = kf(t, [[0, 0.22], [A1.jump, 0.3, ease.out], [A1.ten, 0.55, ease.inOut], [A1.years + 0.35, 1.18, ease.outBack]]);
    R.tree.scale.setScalar(g); R.tree.rotation.z = 0.04 * wobble(t, A1.ten, 5, 3);
    // calendar pages peel off the stack and sail away
    R.pages.forEach((p, i) => {
      const t0 = 0.12 + i * 0.16, u = clamp((t - t0) / 0.75), x0 = -2.75, y0 = 0.95, z0 = 3.0 + (9 - i) * 0.006;
      const last = i === 9;
      p.root.visible = last ? true : u < 1;
      if (last) { p.root.position.set(x0, y0, z0 - 0.02); p.root.rotation.set(0, 0.2, -0.05 + 0.12 * wobble(t, t0, 6, 4)); p.root.scale.setScalar(0.95 + 0.14 * pop(t, t0, 0.3)); return; }
      p.root.position.set(x0 + u * (0.3 + 3.6 * hash(i + 3)), y0 + u * (1.4 + 2 * hash(i + 7)) + 0.3 * Math.sin(u * 6 + i), z0 + 0.5 * u);
      p.root.rotation.set(u * (3 + 4 * hash(i)), 0.2 + u * 5 * (hash(i + 1) - 0.5), u * (2 + 3 * hash(i + 2)));
      p.root.scale.setScalar(0.95 * (1 - 0.45 * u));
    });
    ui.flash(S, t, paint - 0.04, 0.25, '#ffffff');
    ui.bigTitle(S, t, { lines: ['10 years later'], t0: A1.ten - 0.08, y: 150, size: 140, accent: { word: '10 years', color: MINT } });
  },
  sfx: [[0.05, 'paper'], [0.45, 'paper', { pitch: 3 }], [0.9, 'paper', { pitch: 6 }], [A1.ten - 0.05, 'riser', { dur: 0.45, gain: -10 }], [A1.years - 0.05, 'magic'], [A1.years + 0.1, 'birds', { dur: 3.4, gain: -9 }]],
  doc: { visual: 'Mango’s house from the street: calendar pages marked +1 to +10 flutter off a stack, the sapling by the porch shoots up into a big tree, and in a puff the house gets a fresh mint coat with a green roof. Title: “10 years later”.',
    acting: 'The house squashes and wobbles as the new paint lands; the tree springs to full size.', camera: 'Wide on the house, slow push-in.',
    env: 'The candy-coloured street from the opening, morning sun.', audio: 'Page flicks climbing in pitch, a rising swell, a magic twinkle, birdsong.', transition: 'Cut on “You” to the front door.' } };

// ═════════ 6.1b · Mango steps out and listens ═════════
const B1 = { you: at('6.1', 'You') - T1b, out: at('6.1', 'outside') - T1b, notice: at('6.1', 'notice') - T1b, is: at('6.1', 'is') - T1b };
function porchSet(S) {
  const R = { set: city.mangoStreet(S, { time: 'day' }) };
  R.set.house.root.visible = false;
  R.house = city.house({ parent: S.scene, pos: [-1.2, 0, 0], color: 0xbfead0, roof: 0x4fae6a });
  city.tree({ parent: S.scene, pos: [1.55, 0, 2.7], kind: 'round', s: 1.18 });
  R.mango = hero(S, 'mango');
  return R;
}
const s61b = {
  id: '6.1b', start: T1b,
  build: porchSet,
  update(S, t, R) {
    const h = R.mango, k = tw(t, B1.out, S.dur, 0, 1, ease.inOut);
    S.stage.cam([lerp(-0.25, -0.85, k), lerp(1.4, 1.3, k), lerp(5.0, 3.55, k)], [lerp(-1.15, -1.2, k), lerp(1.12, 1.18, k), 0.4], 33);
    R.set.update(t); R.house.setOpen(tw(t, 0.02, 0.4, 0, 1, ease.outBack));
    h.reset(t).idle(t, 0.6);
    h.walkBetween(t, B1.you + 0.1, B1.out + 0.35, [-1.2, -0.3], [-1.2, 0.72], { cycles: 1.5 });
    h.p.y = 0.24;
    const listen = tw(t, B1.notice - 0.2, B1.notice + 0.2, 0, 1, ease.inOut);
    if (t > B1.out + 0.35) h.p.yaw = 0.12 * Math.sin((t - B1.out - 0.35) * 1.6);
    h.mood([[0, 'pleased'], [B1.out, 'happy'], [B1.notice - 0.15, 'neutral'], [B1.is, 'pleased']], t);
    const shut = tw(t, B1.out + 0.35, B1.out + 0.6, 0, 1);
    if (shut > 0.01) h.p.blink = shut;
    h.p.headRoll += 0.2 * listen; h.p.headPitch -= 0.08 * listen; h.p.lean += 0.06 * listen;
    h.p.handL = [lerp(0.4, 0.5, listen), lerp(0.1, 0.66, listen), 0.14 * listen]; h.p.gripL = 'open';
    h.p.bounce += 0.04 * bump(t, B1.is, 0.5);
    h.apply();
  },
  sfx: [[0.02, 'door_open'], [B1.you + 0.25, 'footstep'], [B1.you + 0.6, 'footstep'], [B1.out + 0.2, 'footstep'], [0.1, 'birds', { dur: 3, gain: -10 }]],
  doc: { visual: 'The same front door as in the opening swings open and Mango steps out onto the porch of his freshly painted house.',
    acting: 'Contented step → eyes close → head tilts and a hand cups behind his ear to listen.', camera: 'Medium on the doorway, easing into a close shot of his face.',
    env: 'Porch, awning, flower boxes, the now-grown tree.', audio: 'Door, three soft steps, birdsong.', transition: 'Cut to the wide street on “the quiet”.' } };

// ═════════ 6.1c · the quiet ★ ═════════
const C1 = { quiet: at('6.1', 'quiet') - T1c, land: T2a - T1c - 0.72 };
function leafShape() {
  const s = new THREE.Shape(); s.moveTo(0, -0.24); s.quadraticCurveTo(0.25, -0.05, 0, 0.27); s.quadraticCurveTo(-0.25, -0.05, 0, -0.24);
  return new THREE.ShapeGeometry(s, 10);
}
const s61c = {
  id: '6.1c', start: T1c,
  build(S) {
    const R = { set: city.street(S, { time: 'day', future: 1, traffic: 3, parked: 0 }), mango: hero(S, 'mango') };
    R.leaf = group({ parent: S.scene });
    mesh(leafShape(), toon(0xf2a23a, { side: THREE.DoubleSide }), { parent: R.leaf });
    mesh(geo.box(0.016, 0.42, 0.016), toon(0x8a5a2a), { parent: R.leaf, pos: [0, -0.04, 0.004] });
    city.tree({ parent: S.scene, pos: [3.3, 0, 1.2], kind: 'round', s: 1.05 });
    city.flowerBox({ parent: S.scene, pos: [-3.8, 0, 1.4], w: 1.4 });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out), h = R.mango;
    S.stage.cam([-0.5, 2.15 - 0.1 * push, 7.7 - 0.5 * push], [-0.3, 1.2, -3], 38);
    R.set.update(t * 0.45 + 4.1);
    h.reset(t).idle(t, 0.5); h.p.x = -2.05; h.p.z = 1.1; h.p.yaw = 0.25;
    h.mood([[0, 'pleased'], [C1.land + 0.08, 'surprise']], t);
    const peek = tw(t, C1.land + 0.05, C1.land + 0.2, 0, 1);
    h.p.blink = 1 - peek;
    if (peek > 0) h.lookAt([0.2, 0.05, 2.2], peek);
    h.apply();
    const u = clamp(t / C1.land), sway = (1 - u) * Math.sin(u * 9);
    R.leaf.position.set(0.25 + 0.55 * sway, lerp(2.9, 0.07, u), 2.2);
    R.leaf.rotation.set(-HP * ease.in(u) * 0.9 + 0.4 * sway, 0.3 * sway, 0.7 + 1.1 * sway);
    R.leaf.position.y += 0.05 * bump(t, C1.land, 0.16);
    const [lx, ly] = pj(S, [0.25, 0.03, 2.2]);
    ring(S, lx, ly, t, C1.land, 90, '#ffffff');
    if (t > C1.land) ui.handwrite(S, t - C1.land, { text: 'tink', x: lx + 105, y: ly - 60, dur: 0.18, size: 56, rot: -0.12 });
    S.ov.label({ text: 'the quiet', x: 1330, y: 215, size: 66, t, t0: C1.quiet });
  },
  sfx: [[0, 'music_stop', { dur: 2.1 }], [0, 'birds', { dur: 2.1, gain: -12 }], [C1.land, 'clink', { gain: -2, pitch: 9 }]],
  doc: { visual: 'Wide of the future street: pods glide without a sound past green roofs, trees and flower boxes. One orange leaf drifts down and lands with a tiny “tink”. Whisper-small label: “the quiet”.',
    acting: 'Mango stands with eyes shut, then pops one surprised look at the deafening leaf.', camera: 'Wide, barely creeping forward.',
    env: 'Greener, softer version of the city with garden roofs.', audio: 'The music drops out: faint birds and one tiny tink.', transition: 'Cut to the street exhibit on “No engines”.' } };

// ═════════ 6.2a · noise · extinct ═════════
const A2 = { engines: at('6.2', 'engines') - T2a, horns: at('6.2', 'horns') - T2a };
function carHorn(parent) {
  const g = group({ parent }), brass = () => toon(0xffc23d, { spec: 0.7 });
  toonBox(g, 0xc0324f, 0.66, 0.1, 0.42, [0, 0.05, 0], { r: 0.05 });
  mesh(geo.sphere(0.14, 20, 14), toon(0x2a2440, { spec: 0.5 }), { parent: g, pos: [-0.22, 0.24, 0] });
  mesh(geo.torus(0.1, 0.028, 8, 28, PI * 1.7), brass(), { parent: g, pos: [-0.04, 0.26, 0], rot: [0, 0, PI * 0.9] });
  mesh(geo.cyl(0.03, 0.05, 0.2, 14), brass(), { parent: g, pos: [0.1, 0.24, 0], rot: [0, 0, -HP] });
  mesh(geo.cyl(0.17, 0.045, 0.2, 24), brass(), { parent: g, pos: [0.28, 0.24, 0], rot: [0, 0, -HP] });
  mesh(geo.torus(0.17, 0.018, 8, 28), brass(), { parent: g, pos: [0.38, 0.24, 0], rot: [0, HP, 0] });
  return g;
}
const s62a = {
  id: '6.2a', start: T2a,
  build(S) {
    const R = { set: city.street(S, { time: 'day', future: 1, traffic: 4, parked: 0 }), pigeon: new Pigeon({ parent: S.scene }) };
    displayCase({ parent: S.scene, pos: [0, 0, 0.8], w: 1.1 });
    carHorn(group({ parent: S.scene, pos: [-0.04, 0.566, 0.8] }));
    N.textPanel({ parent: S.scene, w: 0.92, h: 0.4, text: 'noise', sub: 'extinct', bg: '#fbf3df', fg: '#2a2440', subFg: '#b3203a', border: '#c9992e', pos: [0, 0.28, 1.165] });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out), p = R.pigeon;
    S.stage.cam([0.35 - 0.15 * push, 1.5, 5.2 - 0.45 * push], [0, 0.98, 0.4], 30);
    R.set.update(t + 2.2);
    p.reset(t).idle(t); p.p.x = 0.14; p.p.y = 1.19; p.p.z = 0.8; p.p.scale = 1.15;
    p.p.yaw = kf(t, [[0, 0.9], [A2.horns - 0.2, 0.9], [A2.horns, -0.2]]);
    p.p.headPitch = -0.25 * bump(t, A2.horns + 0.05, 0.6); p.p.headTilt = 0.2 * wobble(t, A2.horns + 0.5, 5, 3);
    p.p.peck = bump(t, 0.5, 0.35); p.p.squash = 1 + 0.1 * bump(t, A2.horns, 0.3);
    p.apply();
    R.set.pods.forEach((pod, i) => {
      const [x, y] = pj(S, pod.root.position.clone().add(V3(0, 2.0, 0)));
      if (x > 150 && x < 1770) ui.tag(S, t, { text: 'shh', icon: null, x, y: clamp(y, 140, 330), t0: A2.engines + 0.1 + i * 0.08, size: 46, bg: '#ffffff', color: INK });
    });
    const [px, py] = pj(S, p.headWorld(0, 0.06, 0));
    ui.bubble(S, t, { text: 'COO.', kind: 'shout', at: [px - 40, py], t0: A2.horns + 0.05, size: 84, side: 'left' });
  },
  sfx: [[0, 'swish', { gain: -8 }], [A2.engines + 0.1, 'blip', { gain: -10, pitch: -5 }], [A2.horns + 0.05, 'squeak', { gain: 2, pitch: -7 }], [A2.horns + 0.22, 'squeak', { gain: 2, pitch: -9 }]],
  doc: { visual: 'A museum case out on the pavement: an old brass car horn on a red cushion, plaque “noise · extinct”. Pods whisper past, each tagged “shh”. A pigeon on top of the case coos, hugely.',
    acting: 'The pigeon pecks, turns to us and lets out a mighty “COO”.', camera: 'Medium on the exhibit, gentle push-in.',
    env: 'Green future street behind.', audio: 'Two loud coos in otherwise hushed air.', transition: 'Cut on “Cars” to a top view.' } };

// ═════════ 6.2b · the lazy river of pods ═════════
const LOOP = { a: 5.0, b: 2.9, r: 1.7 };
function loopPoint(s) {
  const { a, b, r } = LOOP, sx = 2 * (a - r), sz = 2 * (b - r), q = HP * r, L = 2 * sx + 2 * sz + 4 * q;
  let d = ((s % L) + L) % L;
  const legs = [[sx, (u) => [-(a - r) + u, b, HP]], [q, (u) => { const f = u / r; return [a - r + r * Math.sin(f), b - r + r * Math.cos(f), HP + f]; }],
    [sz, (u) => [a, b - r - u, PI]], [q, (u) => { const f = u / r; return [a - r + r * Math.cos(f), -(b - r) - r * Math.sin(f), PI + f]; }],
    [sx, (u) => [a - r - u, -b, -HP]], [q, (u) => { const f = u / r; return [-(a - r) - r * Math.sin(f), -(b - r) - r * Math.cos(f), -HP + f]; }],
    [sz, (u) => [-a, -(b - r) + u, 0]], [q, (u) => { const f = u / r; return [-(a - r) - r * Math.cos(f), b - r + r * Math.sin(f), f]; }]];
  for (const [len, fn] of legs) { if (d <= len) return fn(d); d -= len; }
  return legs[0][1](0);
}
const loopLen = 4 * (LOOP.a - LOOP.r) + 4 * (LOOP.b - LOOP.r) + 2 * PI * LOOP.r;
const s62b = {
  id: '6.2b', start: T2b,
  build(S) {
    city.skyDome(S, { time: 'day', focus: [0, 0, 0], shadow: 9 });
    city.ground({ parent: S.scene, pos: [0, -0.03, 0], color: 0x8fd474 });
    const k = 80;
    card(S.scene, 16, 11, (c, w, h) => {
      c.clearRect(0, 0, w, h); c.translate(w / 2, h / 2);
      const path = () => { c.beginPath(); c.roundRect(-LOOP.a * k, -LOOP.b * k, LOOP.a * 2 * k, LOOP.b * 2 * k, LOOP.r * k); };
      c.strokeStyle = '#f4efe4'; c.lineWidth = 1.85 * k; path(); c.stroke();
      c.strokeStyle = '#59c4e6'; c.lineWidth = 1.55 * k; path(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 8; c.setLineDash([46, 54]); path(); c.stroke();
    }, [0, 0.004, 0], [-HP, 0, 0], { res: 1280, transparent: true, flat: 0.45 });
    [[-2.9, -0.8, 0, 2], [-0.3, -0.9, 1, 1], [2.4, -0.8, 4, 2], [-2.0, 1.0, 5, 1], [1.2, 1.0, 6, 1]].forEach(([x, z, col, floors], i) => city.building({ parent: S.scene, pos: [x, 0, z], scale: 0.46, floors, color: [0xff9e8a, 0xffd166, 0x9fd8ff, 0x7fd8c4, 0xc9a8ff, 0xffb3c8, 0xfbf7ef][col], roof: i % 2 ? 'garden' : 'pitched' }));
    for (const [x, z, s] of [[-0.3, 0.9, 0.5], [3.2, 0.9, 0.55], [-3.6, 0.7, 0.45], [1.0, -0.8, 0.4], [-7, -2, 0.8], [7, 2, 0.8], [6.8, -2.6, 0.7], [-6.8, 2.6, 0.7]]) city.tree({ parent: S.scene, pos: [x, 0, z], s, kind: x > 0 ? 'blossom' : 'round' });
    const R = { pods: Array.from({ length: 13 }, (_, i) => city.pod({ parent: S.scene, color: [0xff8a80, 0xffd166, 0x8ed1fc, 0xc9a8ff, 0x7fd8c4][i % 5], simple: true, scale: 0.5 })) };
    R.rings = [1, 6, 10].map((i, k2) => { const g = group({ parent: S.scene }); mesh(geo.torus(0.74, 0.16, 12, 32), toon([0xff5f9e, 0xffffff, 0xff8a3d][k2], { spec: 0.6 }), { parent: g, rot: [HP, 0, 0], pos: [0, 0.34, 0] }); return { g, i }; });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([-0.8 + 1.0 * push, 11.6 - 0.8 * push, 7.4], [0, 0, 0.35], 34);
    const place = (obj, i) => { const [x, z, yaw] = loopPoint(i * loopLen / 13 + t * 1.15); obj.position.set(x, 0, z); obj.rotation.y = yaw; return [x, z]; };
    R.pods.forEach((p, i) => { place(p.root, i); p.update(t, 2); p.root.position.y += 0.03 * Math.sin(t * 3 + i * 2); });
    R.rings.forEach(({ g, i }) => place(g, i));
    const tube = R.rings[1].g.position;
    const [x, y] = pj(S, [tube.x, 0.6, tube.z]);
    S.ov.label({ text: 'lazy river', x: 960, y: 1000, size: 92, t, t0: at('6.2', 'keep') - T2b, arrowTo: [x, clamp(y + 40, 250, 930)], arrowFrom: [x < 960 ? -270 : 270, -20], bend: x < 960 ? 0.25 : -0.25 });
  },
  sfx: [[0, 'whoosh', { gain: -6 }], [0.3, 'wind', { dur: 2.6, gain: -16 }], [at('6.2', 'keep') - T2b, 'pop']],
  doc: { visual: 'Top view of one city block: candy pods drift round and round a blue road like a lazy river, a few wearing pool floats. Label: “lazy river”.',
    acting: 'Pods bob gently as they circulate.', camera: 'High overhead, slow sideways drift.',
    env: 'Little rooftops and trees inside the loop, lawns outside.', audio: 'Soft whoosh, airy glide, a pop on the label.', transition: 'Cut on “so” to a car park.' } };

// ═════════ 6.2c · P → PARK ★ ═════════
const C2 = { every: at('6.2', 'every') - T2c, lot: at('6.2', 'lot') - T2c, turned: at('6.2', 'turned') - T2c, into: at('6.2', 'into') - T2c, park: at('6.2', 'park', 2) - T2c };
const L2 = [0, C2.turned, C2.turned + 0.22, C2.into + 0.12];      // P · A · R · K
function drawPark(c, w, h, t) {
  c.clearRect(0, 0, w, h);
  const n = L2.filter((x) => t >= x).length, bw = 250 + (n - 1) * 215;
  rrect(c, (w - bw) / 2, 8, bw, h - 16, 46, '#ffffff'); rrect(c, (w - bw) / 2 + 16, 24, bw - 32, h - 48, 32, n < 4 ? '#2f7de1' : '#2fa84f');
  'PARK'.slice(0, n).split('').forEach((ch, i) => {
    const k = i ? pop(t, L2[i], 0.25) : 1;
    c.save(); c.translate(w / 2 - (n - 1) * 100 + i * 200, h / 2 + 8); c.scale(k, k); txt(c, ch, 0, 0, 230, '#fff'); c.restore();
  });
}
const s62c = {
  id: '6.2c', start: T2c,
  build(S) {
    const R = { set: city.parkingLot(S, { park: 0 }) };
    // the preset's own two signs stand at anchors.sign: ours replaces them
    const [sx, , sz] = R.set.anchors.sign;
    R.wideSign = S.scene.children.filter((o) => Math.abs(o.position.x - sx) < 0.01 && Math.abs(o.position.z - sz) < 0.01);
    mesh(geo.cyl(0.07, 0.07, 1.4, 12), toon(0x9aa0b0), { parent: S.scene, pos: [-1.3, 0.7, 3.1] });
    R.sign = card(S.scene, 3.0, 0.94, (c, w, h) => drawPark(c, w, h, 0), [-1.3, 1.75, 3.2], undefined, { res: 1024, dynamic: true, transparent: true, flat: 0.95 });
    R.kids = ['kidA', 'kidB', 'kidC'].map((n) => hero(S, n));
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([0.4 - 0.5 * push, 4.3 - 0.5 * push, 11.4 - 0.9 * push], [-0.2, 0.8, 0.5], 34);
    R.set.setPark(tw(t, C2.lot - 0.1, C2.into + 0.75, 0, 1)).update(t);
    R.set.sign.root.visible = false; R.wideSign.forEach((o) => { o.visible = false; });
    R.sign.userData.tex.redraw((c, w, h) => drawPark(c, w, h, t));
    R.sign.scale.setScalar(1 + 0.1 * bump(t, L2[3], 0.3));
    R.kids.forEach((k, i) => {
      const t0 = C2.turned - 0.35 + i * 0.12, t1 = t0 + 0.95;
      k.reset(t).idle(t);
      k.walkBetween(t, t0, t1, [[-5.6, 4.1], [-7.2, 3.7], [-8.2, 2.8]][i], [[0.55, 3.9], [-2.9, 3.6], [-4.2, 2.7]][i], { cycles: 4 });
      if (t > t1) k.p.yaw = [-0.25, 0.25, 0.45][i];
      k.mood([[0, 'grin'], [t1, i === 1 ? 'wow' : 'laugh']], t); k.pose([[0, 'cheer'], [t1 + 0.1, i === 1 ? 'armsWide' : 'cheer']], t);
      k.jump(t, t1 + 0.02 + i * 0.04, 0.3, 0.45);
      k.root.visible = t >= t0;
      k.apply();
    });
  },
  sfx: [[0, 'swish', { gain: -6 }], [C2.lot, 'harp', { gain: -5 }], [L2[1], 'pop'], [L2[2], 'pop', { pitch: 3 }], [L2[3], 'ding'], [C2.turned + 0.95, 'crowd_cheer', { dur: 1.0, gain: -10 }]],
  doc: { visual: 'A grey car park sprouts grass, trees, benches and a fountain as the old cars shrink away. The blue “P” sign gains letters one at a time until it reads “PARK”, and three kids run in.',
    acting: 'The kids sprint in, hop and cheer.', camera: 'High wide, gentle push-in toward the sign.',
    env: 'Car park turning into a flowery park, skyline behind.', audio: 'Harp sweep, two pops and a ding for the letters, small cheer.', transition: 'Cut on “Buildings” to a night sky.' } };

// ═════════ 6.2d · printed overnight ═════════
const D2 = { ding: at('6.2', 'overnight') - T2d + 0.05 };
D2.open = D2.ding + 0.05; D2.drop = D2.ding + 0.22;
const s62d = {
  id: '6.2d', start: T2d,
  build(S) {
    S.stage.light([-0.3, 0.7, 0.65], [0, 0.5, 0], 6);
    city.ground({ parent: S.scene, color: 0x8fd474 });
    city.skylineBackdrop({ parent: S.scene, pos: [0, 0, -12], w: 60, h: 4, layers: 1 });
    const R = { pr: city.constructionPrinter({ parent: S.scene, pos: [-1.7, 0, -2.4], w: 2.8, d: 2.0, floors: 2, color: 0xffd166 }) };
    R.stars = group({ parent: S.scene });
    for (let i = 0; i < 70; i++) mesh(geo.sphere(0.03 + 0.03 * hash(i + 4), 6, 4), toon(0xffffff, { flat: 1 }), { parent: R.stars, pos: [-13 + 26 * hash(i), 2.5 + 7 * hash(i + 90), -14], cast: false });
    R.sun = mesh(geo.sphere(0.7, 24, 16), toon(0xffd84a, { flat: 1, rim: 0 }), { parent: S.scene, cast: false });
    // the neighbour's window
    const W = group({ parent: S.scene, pos: [1.55, 0, 0.5] }), col = 0xff9e8a;
    toonBox(W, col, 1.9, 0.75, 0.24, [0, 0.375, 0]); toonBox(W, col, 1.9, 0.8, 0.24, [0, 2.55, 0]);
    for (const s of [-1, 1]) toonBox(W, col, 0.36, 1.4, 0.24, [s * 0.77, 1.45, 0]);
    toonBox(W, 0xfbf7ef, 1.36, 0.1, 0.42, [0, 0.76, 0.08]);
    mesh(geo.plane(1.2, 1.4), toon(0x5a3a6a, { flat: 0.6, rim: 0 }), { parent: W, pos: [0, 1.45, -0.75], cast: false });
    R.curtains = [-1, 1].map((s) => toonBox(W, 0xffd166, 0.6, 1.36, 0.06, [s * 0.3, 1.46, -0.05]));
    toonBox(W, 0x8a5a3a, 1.45, 0.07, 0.1, [0, 2.12, 0.12]);
    R.man = extra(11, { outfit: 'shirt', top: 0xdfe8ff, stripes: 0x6c86e8, hat: 'beanie', hatColor: 0x6c86e8 }); S.scene.add(R.man.root);
    R.mug = props.mug({ parent: S.scene, color: 0xfbf7ef, scale: 1.5 });
    return R;
  },
  update(S, t, R) {
    const day = tw(t, 0.1, D2.ding, 0, 1, ease.inOut), push = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.look({ skyTop: mix(0x0c1038, 0x4f9fe8, day), skyBottom: mix(0x2c2f6a, 0xffd9b0, day), lightCol: mix(0x8c9cff, 0xfff0d6, day), shadeCol: mix(0x3c3c80, 0xa488c8, day), rimCol: mix(0x6c8cff, 0xffd0a0, day), fogNear: 60, fogFar: 200 });
    S.stage.cam([0.1, 1.8, 6.9 - 0.45 * push], [-0.1, 1.72, -0.6], 34);
    R.stars.visible = day < 0.6; R.stars.position.y = 2 * day;
    R.sun.position.set(lerp(-6.5, -5.0, day), lerp(-1, 5.0, day), -13);
    R.pr.setProgress(tw(t, 0.02, D2.ding, 0.05, 1));
    R.pr.root.scale.y = 1 + 0.05 * wobble(t, D2.ding, 7, 6);
    const open = tw(t, D2.open, D2.open + 0.18, 0, 1, ease.outBack);
    R.curtains.forEach((m, i) => { const s = i ? 1 : -1; m.position.x = s * (0.3 + 0.32 * open); m.scale.x = 1 - 0.55 * open; });
    const h = R.man; h.reset(t).idle(t); h.p.x = 1.55; h.p.y = 0.62; h.p.z = -0.02; h.p.yaw = -0.3; h.showLegs(false);
    h.mood([[0, 'sleepy'], [D2.open + 0.14, 'shock'], [D2.drop + 0.35, 'wow']], t);
    if (t > D2.open + 0.1) h.lookAt([-1.7, 2, -2.4], 0.6);
    const hold = [1.2, 1.12, lerp(0.22, 0.8, open)];
    h.p.handWorldR = [hold[0], hold[1] + 0.2 * bump(t, D2.drop - 0.1, 0.2), hold[2]];
    if (t > D2.drop) { h.p.handWorldL = [2.0, 1.3, 0.75]; h.p.gripL = 'open'; }
    h.apply();
    const f = t - D2.drop, fy = Math.max(0.1, hold[1] - (f > 0 ? 6 * f * f : 0));
    R.mug.root.position.set(hold[0] - (f > 0 ? 0.35 * Math.min(f, 0.42) : 0), fy, hold[2] + 0.06 + (f > 0 ? 0.5 * Math.min(f, 0.42) : 0));
    R.mug.root.rotation.z = f > 0 ? Math.min(f, 0.42) * 6 : 0; R.mug.root.visible = open > 0.2; R.mug.update(t);
    const [dx, dy] = pj(S, [-1.7, 3.6, -1.4]);
    ui.tag(S, t, { text: 'ding!', icon: null, x: dx, y: Math.max(130, dy), t0: D2.ding, size: 74, bg: '#ffc83d', color: INK, rot: -0.1 });
  },
  sfx: [[0, 'printer', { gain: -4, dur: 0.9 }], [D2.ding, 'ding', { gain: 4 }], [D2.open, 'swish'], [D2.drop + 0.4, 'clunk', { pitch: 7 }]],
  doc: { visual: 'Night turns to morning in a blink while a gantry printer lays a building layer by layer and finishes with a microwave “ding!”. A neighbour in stripy pyjamas and a nightcap opens his curtains and drops his mug.',
    acting: 'Sleepy → eyes like saucers as the mug slips → gaping.', camera: 'Medium wide, small push-in.',
    env: 'Stars fade, sun pops up, new yellow building across from a pink window.', audio: 'Printer chatter, a bright ding, curtain swish, mug clunk.', transition: 'Cut on “Potholes” to the road.' } };

// ═════════ 6.2e · potholes fixed before they exist ★ ═════════
const E2 = { pot: at('6.2', 'Potholes') - T2e, fixed: at('6.2', 'fixed') - T2e, before: at('6.2', 'before') - T2e };
E2.sign = E2.before + 0.1;
const CRACK = [-1.3, 0.012, -2.7];
function hardHat(d) {
  const g = group({ parent: d.root, pos: [0, 0.13, 0] });
  mesh(geo.sphere(0.15, 18, 12), toon(0xffc22e, { spec: 0.6 }), { parent: g, scale: [1, 0.7, 1], pos: [0, 0.03, 0] });
  mesh(geo.cyl(0.2, 0.2, 0.025, 20), toon(0xffc22e), { parent: g, pos: [0, 0.02, 0] });
  mesh(geo.box(0.045, 0.04, 0.29), toon(0xffe37a), { parent: g, pos: [0, 0.125, 0] });
}
const s62e = {
  id: '6.2e', start: T2e,
  build(S) {
    const R = { set: city.street(S, { time: 'day', future: 0, traffic: 0, parked: 0 }), hole: city.pothole({ parent: S.scene, pos: CRACK, r: 0.5 }), mango: hero(S, 'mango') };
    R.crack = card(S.scene, 1.5, 0.7, (c, w, h) => {
      c.clearRect(0, 0, w, h); c.strokeStyle = '#1d1420'; c.lineCap = 'round'; c.lineJoin = 'round';
      const line = (pts, lw) => { c.lineWidth = lw; c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * w, y * h)); c.stroke(); };
      line([[0.04, 0.55], [0.2, 0.42], [0.33, 0.62], [0.49, 0.45], [0.63, 0.6], [0.8, 0.4], [0.96, 0.5]], 16);
      line([[0.33, 0.62], [0.36, 0.88]], 9); line([[0.63, 0.6], [0.7, 0.86]], 9); line([[0.49, 0.45], [0.45, 0.16]], 9);
    }, [CRACK[0], 0.03, CRACK[2]], [-HP, 0, 0], { transparent: true });
    R.drones = [0, 1, 2].map((i) => { const d = new Drone({ parent: S.scene, seed: i }); hardHat(d); return d; });
    R.patch = mesh(geo.cyl(0.66, 0.66, 0.016, 32), toon(0x565a74, { rim: 0 }), { parent: S.scene, pos: [CRACK[0], 0.03, CRACK[2]], cast: false });
    R.sign = group({ parent: S.scene, pos: [0.15, 0, -2.35] });
    for (const s of [-1, 1]) mesh(geo.cyl(0.035, 0.035, 0.5, 10), toon(0x8a6a4a), { parent: R.sign, pos: [s * 0.6, 0.25, -0.04] });
    N.textPanel({ parent: R.sign, w: 1.62, h: 0.82, text: 'sorry for the\ninconvenience', sub: '(there wasn’t any)', bg: '#ffd166', fg: '#2a2440', subFg: '#8a2b4a', border: '#2a2440', pos: [0, 0.83, 0] });
    R.puff = F.puff({ parent: S.scene, pos: [CRACK[0], 0.15, CRACK[2]], r: 0.32, n: 8, color: 0xf1ead8, dur: 0.45 });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([0.15, 2.15 - 0.15 * push, 2.3 - 0.4 * push], [-0.35, 0.55, -2.9], 34);
    R.set.update(t);
    const patched = tw(t, E2.fixed + 0.2, E2.fixed + 0.55, 0, 1, ease.outBack), grow = tw(t, E2.pot - 0.05, E2.pot + 0.45, 0, 1);
    R.hole.root.visible = false;
    R.crack.visible = patched < 0.8; R.crack.scale.set(Math.max(0.01, grow), 1, 1);
    R.patch.visible = patched > 0; R.patch.scale.set(Math.max(0.01, patched), 1, Math.max(0.01, patched) * 0.8);
    R.drones.forEach((d, i) => {
      const come = tw(t, E2.pot + 0.3 + i * 0.07, E2.fixed + 0.1 + i * 0.05, 0, 1, ease.outBack), up = tw(t, E2.sign + 0.05, E2.sign + 0.5, 0, 1, ease.inOut);
      const side = i - 1, work = 0.14 * Math.abs(Math.sin(t * 14 + i * 2)) * (1 - up);
      d.reset(t);
      d.p.x = CRACK[0] + side * 0.62 + (1 - come) * (side * 2 + 1.2) - up * 0.25; d.p.z = CRACK[2] + (i === 1 ? -0.45 : 0.15);
      d.p.y = 0.45 + work + (1 - come) * 2.6 + up * (0.6 + 0.12 * i); d.p.tilt = 0.3 * (1 - come) * (side || 1);
      d.apply(); d.root.visible = t > E2.pot + 0.25;
    });
    R.puff.update(t - E2.fixed - 0.2);
    const drop = clamp((t - E2.sign) / 0.18);
    R.sign.visible = drop > 0; R.sign.position.y = 1.6 * (1 - ease.in(drop));
    R.sign.rotation.z = 0.09 * wobble(t, E2.sign + 0.18, 7, 6);
    const h = R.mango; h.reset(t).idle(t);
    h.walkBetween(t, -0.4, S.dur + 0.3, [-4.0, -4.1], [2.4, -4.1], { cycles: 6 });
    h.p.blink = 1; h.mood([[0, 'pleased']], t); h.p.headRoll += 0.1 * Math.sin(t * 6); h.p.bounce += 0.03 * Math.abs(Math.sin(t * 7));
    h.apply();
  },
  sfx: [[E2.pot, 'creak', { gain: -3, pitch: 7 }], [E2.pot + 0.3, 'drone', { dur: 1.6, gain: -10 }], [E2.fixed + 0.2, 'pat'], [E2.fixed + 0.35, 'pat', { pitch: 4 }], [E2.sign + 0.18, 'thud', { gain: -4 }], [E2.sign + 0.3, 'ding', { gain: -6 }]],
  doc: { visual: 'A hairline crack creeps across the road; three drones in yellow hard hats swoop in, patch it and slam down a sign: “sorry for the inconvenience (there wasn’t any)”. Behind them Mango strolls past, none the wiser.',
    acting: 'Drones hammer busily then lift off; Mango hums along with eyes shut.', camera: 'High three-quarter on the road, slow push.',
    env: 'Green future street.', audio: 'Crack creak, rotor buzz, two pats, sign thud.', transition: 'Cut on “Drones” to a park railing.' } };

// ═════════ 6.2f · the new pigeons ★ ═════════
const F2 = { basic: at('6.2', 'basically') - T2f, new_: at('6.2', 'new') - T2f, except: at('6.2', 'except') - T2f, these: at('6.2', 'these') - T2f, bring: at('6.2', 'bring') - T2f, soup: at('6.2', 'soup') - T2f };
F2.take = F2.bring + 0.45;
const s62f = {
  id: '6.2f', start: T2f,
  build(S) {
    const R = { set: N.park(S, { time: 'day', bench: false, chess: false, skyline: true }) };
    N.parkBench({ parent: S.scene, pos: [-0.9, 0, 0] });
    R.lady = hero(S, 'teacher');
    const rail = group({ parent: S.scene, pos: [1.2, 0, -0.35] });
    toonBox(rail, 0x34508a, 2.5, 0.07, 0.07, [0, 0.9, 0]); toonBox(rail, 0x34508a, 2.5, 0.05, 0.05, [0, 0.45, 0]);
    for (let i = 0; i < 5; i++) toonBox(rail, 0x34508a, 0.07, 0.92, 0.07, [-1.22 + i * 0.61, 0.46, 0]);
    R.perch = [0.28, 1.06, 1.84].map((x, i) => ({ x, d: new Drone({ parent: S.scene, seed: i + 3, scale: 1.4 }) }));
    R.server = new Drone({ parent: S.scene, seed: 9, scale: 1.25 });
    R.soup = props.soupBowl({ parent: S.scene, color: 0xff8a5c, scale: 1.15 });
    R.pigeons = [0, 1].map((i) => new Pigeon({ parent: S.scene, seed: i + 1 }));
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([0.4 - 0.25 * push, 1.42, 4.75 - 0.45 * push], [0.18 - 0.18 * push, 0.86, 0], 32);
    R.set.update(t);
    R.perch.forEach(({ x, d }, i) => {
      d.reset(t); d.p.x = x; d.p.y = 1.13 + 0.05 * bump(t, 0.3 + i * 0.37, 0.25) + 0.05 * bump(t, F2.take + 0.2 + i * 0.1, 0.25); d.p.z = -0.35;
      d.p.yaw = kf(t, [[0, -0.2 + 0.4 * (i % 2)], [0.7 + i * 0.2, 0.5 - 0.3 * i], [1.8 + i * 0.1, -0.3 + 0.2 * i], [F2.take, -0.7]]);
      d.p.tilt = 0.12 * bump(t, 1.1 + i * 0.5, 0.4); d.p.hover = 0; d.p.spin = 0; d.apply();
    });
    const lady = R.lady; lady.reset(t).idle(t); lady.p.x = -0.9; lady.p.z = 0.12; lady.p.yaw = 0.25; lady.sit(0.36);
    lady.mood([[0, 'neutral'], [F2.these, 'surprise'], [F2.take - 0.1, 'happy'], [F2.soup + 0.15, 'love']], t);
    const open = tw(t, F2.these, F2.these + 0.4, 0, 1, ease.inOut);
    lady.p.handL = [lerp(0.2, 0.19, open), lerp(0.02, 0.2, open), lerp(0.2, 0.46, open)];
    lady.p.handR = [-lady.p.handL[0], lady.p.handL[1], lady.p.handL[2]];
    const come = tw(t, F2.except + 0.05, F2.take, 0, 1, ease.inOut), away = tw(t, F2.take + 0.1, F2.take + 0.7, 0, 1, ease.in);
    if (come < 0.98) lady.lookAt([lerp(1.2, -0.7, come), 1.1, 0.6], open);
    else { lady.p.lookY = -0.7; lady.p.headPitch += 0.1 - 0.1 * tw(t, F2.soup + 0.1, F2.soup + 0.35, 0, 1); }
    lady.apply();
    const hl = lady.handWorld('L'), hr = lady.handWorld('R'), goal = hl.clone().add(hr).multiplyScalar(0.5); goal.y += 0.04; goal.z += 0.04;
    const from = V3(2.3, 2.5, 0.6);
    const bowl = from.clone().lerp(goal, come); bowl.y += 0.45 * Math.sin(PI * come);
    R.soup.root.position.copy(bowl); R.soup.update(t);
    R.server.reset(t); R.server.p.x = bowl.x + 0.05 + 2.6 * away; R.server.p.y = bowl.y + 0.55 + 1.6 * away; R.server.p.z = bowl.z - 0.05; R.server.p.tilt = -0.25 * away; R.server.apply();
    // two real pigeons, deeply offended
    R.pigeons.forEach((p, i) => {
      p.reset(t).idle(t); p.p.x = 0.45 + i * 0.52; p.p.z = 1.05 + 0.12 * i; p.p.scale = 1.1;
      p.p.yaw = kf(t, [[0, -0.9], [F2.except, -1.1], [F2.take + 0.2 + i * 0.12, 0.15]]);
      p.p.peck = bump(t, 0.4 + i * 0.6, 0.4) + bump(t, 1.5 + i * 0.3, 0.35);
      p.p.headPitch = -0.3 * tw(t, F2.except, F2.except + 0.2, 0, 1); p.p.headTilt = (i ? -0.3 : 0.3) * tw(t, F2.take + 0.35, F2.take + 0.55, 0, 1);
      p.p.squash = 1 + 0.12 * bump(t, F2.except + i * 0.1, 0.3);
      p.apply();
    });
    const [ax, ay] = pj(S, [1.06, 1.35, -0.35]);
    S.ov.label({ text: 'the new pigeons', x: 1330, y: 180, size: 88, t, t0: F2.new_, t1: F2.take + 0.3, arrowTo: [ax + 60, ay - 30], arrowFrom: [-60, 75], bend: 0.2 });
    const [ex, ey] = pj(S, R.pigeons[1].headWorld(0, 0.1, 0));
    ui.bubble(S, t, { text: 'seriously?', at: [ex, ey], t0: F2.take + 0.35, size: 54, side: 'up' });
  },
  sfx: [[0, 'drone', { dur: 1.5, gain: -14 }], [F2.new_, 'pop'], [F2.except, 'squeak', { pitch: -5, gain: -3 }], [F2.except + 0.1, 'drone', { dur: 1.6, gain: -9 }], [F2.take, 'clink'], [F2.take + 0.35, 'bubble_pop'], [F2.soup + 0.2, 'slurp', { gain: -8 }]],
  doc: { visual: 'Drones perch along a park railing exactly like pigeons (“the new pigeons”). One lowers a steaming bowl of soup into the hands of an old lady on a bench, while two real pigeons watch: “seriously?”',
    acting: 'Lady surprised → delighted → in love with the soup; pigeons puff up and glare at us.', camera: 'Medium wide, slow push toward the bench.',
    env: 'Sunny park, pond, trees.', audio: 'Rotor hum, pop, offended squeak, bowl clink, slurp.', transition: 'Cut on “The city” to the billboard.' } };

// ═════════ 6.2g · rain in 4 min. sorry! ★ ═════════
const G2 = { knows: at('6.2', 'knows') - T2g, clouds: at('6.2', 'clouds') - T2g, do_: at('6.2', 'do') - T2g, has: at('6.2', 'and has') - T2g, sorry: at('6.2', 'apologized') - T2g };
G2.flip = G2.knows + 0.2; G2.drop = G2.do_ + 0.15; G2.cloud = G2.has - 0.05; G2.rain = G2.cloud + 0.85;
function canopy(parent) {
  const g = group({ parent });
  for (let i = 0; i < 8; i++) mesh(new THREE.SphereGeometry(0.72, 5, 6, i / 8 * PI * 2, PI / 4, 0, 1.05), toon(i % 2 ? 0xff5f6e : 0xfbf7ef, { side: THREE.DoubleSide }), { parent: g, pos: [0, -0.72, 0] });
  mesh(geo.cyl(0.02, 0.02, 0.22, 8), toon(0x8a90a8), { parent: g, pos: [0, 0.08, 0] });
  return g;
}
const s62g = {
  id: '6.2g', start: T2g,
  build(S) {
    const R = { set: city.street(S, { time: 'day', future: 1, traffic: 0, parked: 0 }), mango: hero(S, 'mango'), drone: new Drone({ parent: S.scene }) };
    R.bb = city.billboard({ w: 3.3, h: 1.85, legs: 1.45, parent: S.scene, pos: [1.55, 0, -0.85], rot: [0, -0.15, 0] });
    R.umb = canopy(S.scene);
    R.drop = group({ parent: S.scene });
    mesh(geo.sphere(0.075, 14, 10), toon(0x4fb8ff, { spec: 0.8 }), { parent: R.drop }); mesh(geo.cone(0.066, 0.15, 12), toon(0x4fb8ff), { parent: R.drop, pos: [0, 0.095, 0] });
    R.cloud = group({ parent: S.scene });
    blob(R.cloud, 0xc4ccea, [[0, 0, 0, 0.3], [-0.33, -0.05, 0, 0.22], [0.34, -0.04, 0, 0.23], [0.12, 0.17, -0.02, 0.22], [-0.16, 0.14, -0.02, 0.2]], { rim: 0.3 });
    R.eyes = [-0.11, 0.11].map((x) => { mesh(geo.sphere(0.07, 14, 10), toon(0xffffff), { parent: R.cloud, pos: [x, 0.02, 0.28] }); return mesh(geo.sphere(0.036, 10, 8), toon(INK_HEX), { parent: R.cloud, pos: [x, 0.01, 0.34] }); });
    for (const s of [-1, 1]) mesh(geo.sphere(0.05, 10, 8), toon(0xff9ab0, { flat: 1 }), { parent: R.cloud, pos: [s * 0.21, -0.07, 0.27], scale: [1.2, 0.7, 0.4] });
    R.rain = F.rain({ parent: S.scene, area: [0.8, 0.4], n: 38, height: 2.3, speed: 4, color: 0x6fc4ff });
    R.splash = F.puff({ parent: S.scene, r: 0.2, n: 8, color: 0xd8f0ff, dur: 0.3 });
    return R;
  },
  update(S, t, R) {
    const h = R.mango, MX = -0.85, k = tw(t, G2.cloud - 0.1, G2.cloud + 0.7, 0, 1, ease.inOut), grey = tw(t, G2.do_ - 0.6, G2.do_ + 0.4, 0, 1);
    S.stage.look({ skyTop: mix(0x4f9fe8, 0x6a7cb8, grey), skyBottom: mix(0xbfe6ff, 0xc4cbe4, grey), lightCol: mix(0xfff0d6, 0xdde4ff, grey) });
    S.stage.cam([lerp(0.1, -0.35, k), lerp(1.5, 1.55, k), lerp(6.4, 5.7, k)], [lerp(0.25, -0.35, k), lerp(1.6, 1.65, k), -0.3], 34);
    R.set.update(t);
    const flipU = clamp((t - G2.flip + 0.12) / 0.24), again = clamp((t - G2.sorry + 0.12) / 0.24);
    R.bb.screen.mesh.scale.y = Math.max(0.04, Math.abs(Math.cos(PI * flipU)) * Math.abs(Math.cos(PI * again)));
    R.bb.screen.show(t < G2.flip ? { wink: bump(t, 0.2, 0.4) } : t < G2.sorry ? { text: 'rain in 4 min.\nsorry! :)' } : { text: 'really sorry.\n:)' });
    h.reset(t).idle(t); h.p.x = MX; h.p.z = 0.5; h.p.yaw = 0.2;
    h.mood([[0, 'happy'], [G2.flip + 0.2, 'confused'], [G2.clouds, 'worried'], [G2.drop + 0.05, 'surprise'], [G2.drop + 0.55, 'pleased'], [G2.cloud + 0.45, 'deadpan'], [G2.sorry + 0.4, 'pleased']], t);
    if (t > G2.flip && t < G2.clouds - 0.2) h.lookAt([1.55, 2.3, -1.3]);
    else if (t < G2.drop) h.lookAt([MX, 4, 1.5], 0.8);
    else if (t < G2.cloud) h.lookAt([MX + 0.4, 2.6, 0.8], 0.8);
    else h.lookAt([-2.0, 2.5, 0.4], 0.75 * k);
    if (t < G2.flip) h.pose([[0, 'rest']], t);
    h.apply();
    const come = tw(t, G2.clouds - 0.15, G2.drop - 0.12, 0, 1, ease.out), open = tw(t, G2.drop - 0.14, G2.drop + 0.04, 0, 1, ease.outBack);
    const ux = lerp(1.6, MX, come), uy = lerp(3.4, 2.02, come) - 0.06 * bump(t, G2.drop, 0.25);
    R.drone.reset(t); R.drone.p.x = ux; R.drone.p.y = uy + 0.3; R.drone.p.z = 0.5; R.drone.p.tilt = -0.25 * (1 - come); R.drone.apply();
    R.umb.position.set(ux, uy, 0.5); R.umb.scale.set(0.15 + 0.85 * open, 1.8 - 0.8 * open, 0.15 + 0.85 * open); R.umb.rotation.z = 0.06 * wobble(t, G2.drop, 7, 5);
    R.drone.root.visible = R.umb.visible = t > G2.clouds - 0.15;
    const fall = clamp((t - G2.drop + 0.45) / 0.45);
    R.drop.visible = fall > 0 && fall < 1; R.drop.position.set(MX + 0.1, lerp(3.6, 2.06, ease.in(fall)), 0.62); R.drop.scale.setScalar(1.5);
    R.splash.root.position.set(MX + 0.1, 2.08, 0.65); R.splash.update(t - G2.drop);
    // the little cloud, late and out of breath
    const run = tw(t, G2.cloud, G2.cloud + 0.8, 0, 1, ease.outBack), pant = Math.sin((t - G2.cloud) * 15) * Math.exp(-Math.max(0, t - G2.cloud - 0.8) * 1.6);
    R.cloud.visible = t > G2.cloud;
    R.cloud.position.set(lerp(-4.6, -2.05, run), 2.5 + 0.06 * Math.abs(pant), 0.3);
    R.cloud.scale.set(1 + 0.06 * pant, 1 - 0.07 * pant, 1);
    R.cloud.rotation.z = -0.18 * (1 - tw(t, G2.cloud + 0.55, G2.cloud + 0.85, 0, 1)) - 0.14 * bump(t, G2.sorry, 0.9);
    R.eyes.forEach((e) => { e.position.y = t > G2.sorry ? -0.015 : 0.02; });
    R.rain.root.position.set(R.cloud.position.x, 0, 0.3); R.rain.root.visible = t > G2.rain; R.rain.update(t - G2.rain);
  },
  sfx: [[G2.flip - 0.1, 'swish'], [G2.flip, 'notify'], [G2.clouds - 0.1, 'drone', { dur: 1.4, gain: -10 }], [G2.drop - 0.12, 'cork', { pitch: -4 }], [G2.drop, 'splash', { gain: -10, pitch: 9 }], [G2.cloud, 'slide', { pitch: 8, gain: -6 }], [G2.rain, 'rain', { dur: 1.3, gain: -10 }], [G2.sorry, 'sad_trombone', { gain: -12, pitch: 7, dur: 1.0 }]],
  doc: { visual: 'A billboard flips from a wink to “rain in 4 min. sorry! :)”. A drone pops an umbrella over Mango exactly as the first fat drop lands. A small, out-of-breath cloud scuttles in late; the billboard flips again: “really sorry.”',
    acting: 'Mango happy → puzzled → startled → cosy → deadpan at the cloud; the cloud pants, blushes and bows.', camera: 'Wide with the billboard, easing over to Mango and the cloud.',
    env: 'Street under a sky turning grey-blue.', audio: 'Flip and chime, rotor, umbrella pop, plink, slide whistle, drizzle, tiny sad trombone.', transition: 'Cut on “Science” to open sky.' } };

// ═════════ 6.3a · science goes off the rails ═════════
const A3 = { off: at('6.3', 'off') - T3a, good: at('6.3', 'good') - T3a };
const END_X = 0.3, RAIL_Y = 0.55;
function trainPath(t) {
  const u = t - A3.off;
  if (u <= 0) return { x: END_X - 1.25 * -u - 0.6, y: RAIL_Y, a: 0 };
  const g = Math.max(0, t - A3.good);
  const x = END_X - 0.6 + 1.9 * u - 0.55 * u * u * (u < 1.3 ? 1 : 0) - (u >= 1.3 ? 0.55 * (2.6 * u - 1.69) : 0) + 0.35 * g * g;
  const y = RAIL_Y - 0.35 * bump(u, 0, 0.55) + 0.25 * u * u * (u < 1 ? 1 : 0) + (u >= 1 ? 0.25 + 0.5 * (u - 1) : 0) + 0.3 * g * g;
  return { x, y, a: kf(u, [[0, 0], [0.25, -0.22], [0.8, 0.28], [1.3, 0.38], [3, 0.6]]) };
}
function rider(S, parent, name, x, y, o) { const h = cast(name, o); parent.add(h.root); return { h, x, y }; }
const s63a = {
  id: '6.3a', start: T3a,
  build(S) {
    const R = { sky: N.sky(S, { time: 'day', size: 8 }) };
    R.clouds = N.clouds({ n: 9, area: [90, 30], center: [0, 12, -50], s: 4, seed: 5 }); S.scene.add(R.clouds);
    city.ground({ parent: S.scene, color: 0x8fd474 });
    for (let i = 0; i < 16; i++) city.tree({ parent: S.scene, pos: [-13 + i * 1.8, 0, -6 - 3 * hash(i)], s: 0.7 + 0.4 * hash(i + 2), kind: i % 3 ? 'round' : 'pine' });
    for (let i = 0; i < 26; i++) { const x = END_X - 0.1 - i * 0.34; toonBox(S.scene, 0x8a5a3a, 0.16, 0.08, 0.95, [x, RAIL_Y - 0.12, 0]); if (i % 4 === 0) toonBox(S.scene, 0xc9885a, 0.16, RAIL_Y - 0.12, 0.6, [x, (RAIL_Y - 0.12) / 2, 0]); }
    for (const z of [-0.3, 0.3]) { toonBox(S.scene, 0x9aa0b8, 9, 0.07, 0.07, [END_X - 4.5, RAIL_Y - 0.05, z]); toonBox(S.scene, 0x9aa0b8, 0.45, 0.07, 0.07, [END_X + 0.17, RAIL_Y + 0.03, z], { rot: [0, 0, 0.4] }); }
    R.train = group({ parent: S.scene });
    const inner = group({ parent: R.train, pos: [0, 0, 0] });
    toonBox(inner, 0xe8453c, 0.95, 0.42, 0.66, [0.85, 0.38, 0], { r: 0.1 });
    mesh(geo.cyl(0.25, 0.25, 0.5, 22), toon(0x3d5afe, { spec: 0.5 }), { parent: inner, pos: [1.15, 0.62, 0], rot: [0, 0, HP] });
    mesh(geo.cyl(0.14, 0.08, 0.3, 14), toon(0x2a2d45), { parent: inner, pos: [1.22, 0.96, 0] });
    mesh(geo.cone(0.22, 0.3, 16), toon(0xffd166), { parent: inner, pos: [1.52, 0.55, 0], rot: [0, 0, -HP] });
    toonBox(inner, 0xffd166, 1.75, 0.46, 0.72, [-0.55, 0.4, 0], { r: 0.08 });
    for (const x of [-1.15, -0.45, 0.6, 1.15]) for (const z of [-0.38, 0.38]) { mesh(geo.cyl(0.17, 0.17, 0.1, 20), toon(0x2a2d45), { parent: inner, pos: [x, 0.16, z], rot: [HP, 0, 0] }); mesh(geo.cyl(0.06, 0.06, 0.12, 12), toon(0xffd166), { parent: inner, pos: [x, 0.16, z], rot: [HP, 0, 0] }); }
    N.textPanel({ parent: inner, w: 1.5, h: 0.4, text: 'science', bg: '#ffffff', fg: '#2a2440', pos: [-0.55, 0.42, 0.375], flat: true });
    R.riders = [rider(S, inner, 'sciA', -0.98, 0.33), rider(S, inner, 'sciB', -0.14, 0.33)];
    R.flame = group({ parent: inner, pos: [-1.45, 0.38, 0] });
    [[0xff7a2a, 0.24, 0.9], [0xffc83d, 0.17, 0.66], [0xfff3b0, 0.09, 0.4]].forEach(([c, r, l], i) => mesh(geo.cone(r, l, 16), toon(c, { flat: 1, rim: 0 }), { parent: R.flame, pos: [-l / 2, 0, i * 0.03], rot: [0, 0, HP], cast: false }));
    R.spark = [0, 1].map(() => F.sparkles({ parent: S.scene, r: 0.55, n: 14, size: 0.22, color: 0xfff3b0 }));
    R.smoke = Array.from({ length: 14 }, () => mesh(geo.sphere(0.16, 12, 8), toon(0xffffff, { rim: 0.2 }), { parent: S.scene, cast: false }));
    return R;
  },
  update(S, t, R) {
    R.sky.update?.(t); R.clouds.update(t);
    const p = trainPath(t), fly = tw(t, A3.off, A3.off + 1.2, 0, 1, ease.inOut), rocket = t > A3.good;
    const cx = lerp(-1.1, p.x + 0.1, fly), cy = lerp(1.05, p.y + 0.55, fly);
    S.stage.cam([cx + 0.6 - 1.0 * fly, cy + 0.2 - 0.55 * fly, 6.4 - 0.7 * fly], [cx, cy, 0], 34);
    R.train.position.set(p.x, p.y, 0); R.train.rotation.z = p.a;
    R.riders.forEach(({ h, x, y }, i) => {
      h.reset(t).idle(t); h.p.x = x; h.p.y = y + 0.04 * Math.abs(Math.sin(t * 9 + i * 2)); h.p.z = -0.02; h.p.scale = 0.66; h.p.yaw = 0.3; h.showLegs(false);
      h.mood([[0, 'happy'], [A3.off - 0.1 + i * 0.08, 'shock'], [A3.good - 0.05 + i * 0.1, i ? 'laugh' : 'grin']], t);
      h.pose([[0, 'rest'], [A3.off + i * 0.08, 'cheeks'], [A3.good + i * 0.08, 'cheer']], t, 0.2);
      h.apply();
    });
    R.flame.visible = rocket; R.flame.scale.set(pop(t, A3.good, 0.3) * (1 + 0.18 * Math.sin(t * 31)), 1 + 0.12 * Math.sin(t * 23), 1);
    R.smoke.forEach((m, i) => {
      const te = t - 0.07 * (i + 1), q = trainPath(te);
      m.visible = te > A3.good;
      m.position.set(q.x - 1.9 * Math.cos(q.a), q.y + 0.38 - 1.9 * Math.sin(q.a) + 0.05 * Math.sin(i * 3), -0.2);
      m.scale.setScalar(0.7 + i * 0.13);
    });
    R.spark.forEach((s, i) => { s.root.position.set(p.x - 1.6 - i * 1.0, p.y - 0.1 - i * 0.4, 0.4); s.root.visible = t > A3.good + i * 0.15; s.update(t); });
    if (rocket) F.speedLines(S, t, { cx: 960, cy: 540, amount: 0.28 * tw(t, A3.good, A3.good + 0.3, 0, 1), color: '#ffffff', inner: 0.72, n: 36 });
    ui.wipeOut(S, t, { t0: S.dur - 0.2, dur: 0.2, dir: 'left', color: MINT });
  },
  sfx: [[0, 'whoosh'], [0.1, 'tick', { n: 4, gain: -8 }], [A3.off, 'slide', { pitch: -4, gain: -4 }], [A3.good, 'riser', { dur: 0.6, gain: -6 }], [A3.good + 0.15, 'whoosh', { gain: 2, pitch: -5 }], [A3.good + 0.25, 'crowd_cheer', { dur: 1.6, gain: -9 }], [A3.good + 0.4, 'sparkle']],
  doc: { visual: 'A toy train labelled “science” rattles to the end of its raised track, shoots off – and instead of crashing, ignites and climbs into the sky trailing smoke and sparkles with two scientists aboard.',
    acting: 'Happy → hands to cheeks in horror → arms up, cheering and laughing.', camera: 'Side-on, then tracking the train upward.',
    env: 'Blue sky, puffy clouds, treetops.', audio: 'Clacks, falling whistle, rocket swell, cheer and sparkle.', transition: 'Mint wipe to the weather studio.' } };

// ═════════ 6.3b · the discovery forecast ★ ═════════
const B3 = { drop: at('6.3', 'drop') - T3b, daily: at('6.3', 'daily') - T3b, weather: at('6.3', 'weather') - T3b };
const DAYS = [['mon', 'better\nbatteries', 'bolt'], ['tue', 'new\nantibiotic', 'pill'], ['wed', 'cure\n(afternoon)', 'heart'], ['thu', 'scattered\nbreak-\nthroughs', 'cloud'], ['fri', '80%\nchance of\neureka', 'bulb']];
function drawWeek(c, w, h, sel) {
  fill(c, '#bfe4ff', w, h); c.fillStyle = '#2b3170'; c.fillRect(0, 0, w, h * 0.19); txt(c, 'discovery forecast', w / 2, h * 0.1, h * 0.115, '#fff');
  const cw = w / 5;
  DAYS.forEach(([d, s, icon], i) => {
    const on = i === sel, x = cw * (i + 0.5);
    rrect(c, x - cw * 0.47, h * (on ? 0.21 : 0.24), cw * 0.94, h * (on ? 0.77 : 0.72), 18, on ? '#ffe566' : '#ffffff');
    txt(c, d, x, h * 0.33, h * 0.12, '#2b3170');
    ui.drawIcon(c, icon, x, h * 0.55, h * (on ? 0.27 : 0.22), ['#f5a623', '#e8453c', '#ff5f9e', '#8a9ac8', '#f5a623'][i]);
    s.split('\n').forEach((ln, k) => { let fs = h * 0.082; c.font = `900 ${fs}px ${FONT}`; const m = c.measureText(ln).width; if (m > cw * 0.88) fs *= cw * 0.88 / m; txt(c, ln, x, h * (0.73 + k * 0.095), fs, '#2b3170'); });
  });
}
const s63b = {
  id: '6.3b', start: T3b,
  build(S) {
    const R = { set: newsStudio(S, { kind: 'weather' }), who: hero(S, 'comedian') };
    R.scr = card(S.scene, 3.9, 2.0, (c, w, h) => drawWeek(c, w, h, 0), [0.55, 1.45, -2.05], undefined, { res: 1024, dynamic: true, flat: 0.95 });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([-0.1 + 0.2 * push, 1.35, 3.55 - 0.3 * push], [-0.05 + 0.1 * push, 1.32, -1.6], 36);
    const sel = Math.min(4, Math.max(0, Math.floor((t - 0.25) / ((S.dur - 0.9) / 5))));
    R.scr.userData.tex.redraw((c, w, h) => drawWeek(c, w, h, sel));
    const h = R.who; h.reset(t).idle(t); h.p.x = -1.95; h.p.z = -1.1; h.p.yaw = 0.35;
    h.mood([[0, 'grin'], [B3.drop, 'happy'], [B3.daily + 0.2, 'wow'], [B3.weather + 0.2, 'wink']], t);
    h.gesture('pointL'); h.p.handL = [0.56, 0.3 + 0.07 * sel + 0.04 * Math.sin(t * 8), 0.2]; h.talkAuto(t, 1);
    h.p.bounce += 0.05 * Math.abs(Math.sin(t * 5.5));
    h.apply();
    ui.wipeIn(S, t, { t0: 0, dur: 0.2, dir: 'left', color: MINT });
  },
  sfx: [[0.25, 'blip'], [0.25 + (T3c - T3b - 0.9) * 0.2, 'blip', { pitch: 2 }], [0.25 + (T3c - T3b - 0.9) * 0.4, 'blip', { pitch: 4 }], [0.25 + (T3c - T3b - 0.9) * 0.6, 'blip', { pitch: 6 }], [0.25 + (T3c - T3b - 0.9) * 0.8, 'ding', { gain: -4 }]],
  doc: { visual: 'A TV weather studio with a five-day “discovery forecast”: better batteries, new antibiotic, cure (afternoon), scattered breakthroughs, 80% chance of eureka. The presenter runs through it day by day.',
    acting: 'Chirpy patter, pointing higher with each day, finishing on a wink.', camera: 'Presenter and board, slow push-in.',
    env: 'Navy studio with spotlights.', audio: 'A rising blip per day, a ding on Friday.', transition: 'Cut on “Diseases” to a dark living room.' } };

// ═════════ 6.3c · cured on a Wednesday ★ ═════════
const C3 = { gp: at('6.3', 'grandparents') - T3c, cured: at('6.3', 'cured') - T3c, wed: at('6.3', 'Wednesday') - T3c, noon: at('6.3', 'afternoon') - T3c };
C3.hit = C3.cured + 0.12; C3.line = C3.noon + 0.1;
const s63c = {
  id: '6.3c', start: T3c,
  build(S) {
    const R = { rm: rooms.room(S, { w: 12, d: 9, wallZ: -1.6, wall: 0x6f6ab8, wall2: 0x6762ae, floor: 'wood', light: { dir: [0.2, 0.7, 0.65], focus: [0, 0.8, 0], size: 4 } }) };
    rooms.sofa({ parent: S.scene, pos: [-1.6, 0, 0.1], w: 2.0, color: 0xd9663f });
    R.gp = hero(S, 'grandpa'); R.aunt = hero(S, 'aunt');
    R.germ = new Germ({ parent: S.scene });
    R.mark = N.textPanel({ parent: S.scene, w: 0.95, h: 0.38, text: 'CURED', bg: '#ffffff', fg: '#1f9d55', border: '#1f9d55', flat: true });
    R.bot = new Bot({ parent: S.scene, labcoat: true });
    R.stamp = props.stampTool({ parent: S.scene, scale: 1.4 });
    R.cal = N.textPanel({ parent: S.scene, w: 1.75, h: 0.72, text: 'wednesday', sub: '3:14 pm', bg: '#fffbf2', fg: '#d9363e', subFg: '#2a2440', pos: [0.1, 2.33, -1.56] });
    R.spot = F.spotCone({ parent: S.scene, pos: [0.6, 0, -0.2], height: 3.6, r: 1.1, color: 0xff6a5a, opacity: 0.22 });
    R.puff = F.puff({ parent: S.scene, pos: [0.6, 0.8, 0.3], r: 1.2, color: 0xfff3b0 });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut), safe = tw(t, C3.hit, C3.hit + 0.35, 0, 1);
    S.stage.look({ lightCol: mix(0xc0a8d8, 0xfff0d6, safe), shadeCol: mix(0x5a4a80, 0x9c82c4, safe), rimCol: mix(0xff8878, 0xffd9a0, safe) });
    const sh = F.shake(t, C3.hit, 0.06, 0.3);
    S.stage.cam([0.15 - 0.35 * push + sh[0], 1.55 + sh[1], 6.0 - 0.5 * push], [-0.1 - 0.15 * push, 1.18, -0.3], 32);
    R.spot.update(t); R.spot.root.visible = safe < 0.5;
    const g = R.germ; g.reset(t).idle(t); g.p.x = 0.6; g.p.z = -0.2; g.p.scale = 2.55; g.p.yaw = -0.05;
    g.mood([[0, 'menacing'], [C3.cured - 0.2, 'scared'], [C3.hit + 0.05, 'plush']], t);
    g.p.shrink = tw(t, C3.hit + 0.02, C3.hit + 0.45, 0, 1, ease.outBack); g.p.plush = tw(t, C3.hit, C3.hit + 0.3, 0, 1);
    g.p.shake = bump(t, C3.cured - 0.35, 0.45); g.p.arms = t < C3.cured - 0.2 ? 0.6 + 0.4 * Math.sin(t * 6) : 0;
    g.p.y = 0.06 * Math.abs(Math.sin(t * 4)) * (1 - safe);
    g.apply();
    const come = tw(t, C3.gp - 0.1, C3.cured, 0, 1, ease.inOut), strike = bump(t, C3.hit - 0.14, 0.3);
    const b = R.bot; b.reset(t).idle(t); b.p.x = lerp(3.4, 1.7, come) - 0.3 * strike; b.p.z = 0.55; b.p.yaw = -0.85; b.p.y = 0.12;
    const sp = [lerp(b.p.x - 0.35, 0.95, strike), lerp(0.8 + 0.5 * tw(t, C3.cured - 0.25, C3.cured, 0, 1) * (1 - safe), 0.85, strike), lerp(0.75, 0.55, strike)];
    b.p.handWorldR = sp; b.p.eyes = t > C3.hit + 0.2 ? 'happy' : 'pill';
    b.apply();
    R.stamp.position.set(sp[0], sp[1] - 0.2, sp[2]);
    const mk = pop(t, C3.hit, 0.3);
    R.mark.mesh.visible = mk > 0.01; R.mark.mesh.position.set(0.6, lerp(0.95, 0.13, g.p.shrink), lerp(1.0, 0.85, g.p.shrink)); R.mark.mesh.scale.setScalar(Math.max(0.01, mk * (1 - 0.42 * g.p.shrink))); R.mark.mesh.rotation.z = -0.14;
    R.puff.update(t - C3.hit);
    const cal = pop(t, C3.wed - 0.1, 0.35);
    R.cal.mesh.visible = cal > 0.01; R.cal.mesh.scale.setScalar(Math.max(0.01, cal));
    // behind the sofa: two veterans of the bad old days
    [[R.gp, -2.05, 0.3], [R.aunt, -1.05, 0.12]].forEach(([h, x, yaw], i) => {
      const up = tw(t, C3.hit + 0.35 + i * 0.1, C3.hit + 0.75 + i * 0.1, 0, 1, ease.outBack);
      h.reset(t).idle(t); h.p.x = x; h.p.z = -0.45; h.p.yaw = yaw; h.p.y = lerp(0.2, 0.34, up) + 0.012 * Math.sin(t * 30 + i * 2) * (1 - up);
      h.mood([[0, 'worried'], [C3.gp + i * 0.1, 'scared'], [C3.hit + 0.15 + i * 0.1, 'surprise'], [C3.wed + i * 0.15, i ? 'relieved' : 'confused'], [C3.line, i ? 'happy' : 'annoyed']], t);
      h.lookAt(t > C3.wed && t < C3.line ? [0.1, 2.3, -1.5] : [0.6, 0.8, -0.2], 0.85);
      if (i === 0 && t > C3.line - 0.05) { h.p.handL = [0.5, 0.42, 0.34]; h.p.gripL = 'open'; h.talkAuto(t, t < C3.line + 0.6 ? 1 : 0); }
      h.apply();
    });
    const [mx, my] = pj(S, R.gp.headWorld(0, 0.42, 0));
    ui.bubble(S, t, { text: 'that’s it?!', at: [mx, my], t0: C3.line, size: 64, side: 'up' });
  },
  sfx: [[0, 'timpani', { gain: -5 }], [C3.gp + 0.1, 'servo', { gain: -12 }], [C3.hit, 'stamp', { gain: 3 }], [C3.hit + 0.06, 'balloon', { pitch: 8, gain: -6, dur: 0.6 }], [C3.hit + 0.45, 'squeak', { pitch: 6 }], [C3.wed - 0.1, 'pop'], [C3.line, 'bubble_pop']],
  doc: { visual: 'A huge snarling germ looms in a red spotlight while grandpa and the aunt cower behind a sofa. A little robot in a lab coat strolls up and stamps it “CURED”; it shrinks into a squishy plush. A wall calendar pops up: “wednesday 3:14 pm”. Grandpa: “that’s it?!”',
    acting: 'Germ menacing → terrified → cuddly; the pair scared → stunned → aunt relieved, grandpa miffed at the anticlimax.', camera: 'Wide with a slow drift and a shake on the stamp.',
    env: 'Moody purple living room that warms up once it is cured.', audio: 'Timpani, stamp thump, deflating squeal, squeak, bubble pop.', transition: 'Cut on “Research” to a conveyor.' } };

// ═════════ 6.3d · written by AI, checked by AI ═════════
const D3 = { papers: at('6.3', 'papers') - T3d, written: at('6.3', 'written') - T3d, checked: at('6.3', 'checked') - T3d };
const s63d = {
  id: '6.3d', start: T3d,
  build(S) {
    const R = { set: cyc(S, 'lilac') };
    toonBox(S.scene, 0x2a2d45, 3.6, 0.14, 0.62, [-0.45, 0.46, 0.25], { r: 0.06 });
    for (const x of [-2.1, -0.9, 0.3, 1.2]) toonBox(S.scene, 0x4a4f78, 0.14, 0.42, 0.45, [x, 0.21, 0.25]);
    R.stripes = Array.from({ length: 12 }, () => toonBox(S.scene, 0x565c8c, 0.08, 0.012, 0.58, [0, 0.535, 0.25]));
    R.writer = new Bot({ parent: S.scene, shellTint: 'sky' }); R.checker = new Bot({ parent: S.scene, shellTint: 'lilac', seed: 4 });
    R.glass = props.magnifier({ parent: S.scene, scale: 1.3 });
    const page = (ok) => (c, w, h) => { fill(c, '#fffbf2', w, h); c.fillStyle = '#8a84a8'; for (let i = 0; i < 9; i++) c.fillRect(20, 26 + i * 26, (w - 40) * (i % 4 === 3 ? 0.6 : 1), 10); if (ok) { c.strokeStyle = '#1f9d55'; c.lineWidth = 28; c.lineCap = 'round'; c.beginPath(); c.moveTo(40, h * 0.55); c.lineTo(w * 0.42, h * 0.8); c.lineTo(w - 30, h * 0.2); c.stroke(); } };
    R.sheets = Array.from({ length: 6 }, () => { const g = group({ parent: S.scene }); const a = card(g, 0.34, 0.42, page(false), [0, 0, 0], [-HP, 0, 0], { res: 200 }); const b = card(g, 0.34, 0.42, page(true), [0, 0.002, 0], [-HP, 0, 0], { res: 200 }); return { g, a, b }; });
    R.pile = Array.from({ length: 64 }, (_, i) => toonBox(S.scene, i % 3 ? 0xfffbf2 : 0xe6e0f2, 0.56, 0.058, 0.46, [1.75 + 0.05 * (hash(i) - 0.5), 0.03 + i * 0.062, 0.25], { r: 0.008, rot: [0, 0.3 * (hash(i + 5) - 0.5), 0] }));
    return R;
  },
  update(S, t, R) {
    const up = tw(t, D3.checked + 0.25, S.dur - 0.35, 0, 1, ease.inOut);
    S.stage.cam([-0.1 + 0.3 * up, 1.6 + 0.4 * up, 4.9 + 0.8 * up], [-0.1 + 0.35 * up, 0.85 + 0.85 * up, 0], 33);
    R.stripes.forEach((m, i) => { m.position.x = -2.2 + ((i * 0.29 + t * 1.6) % 3.45); });
    const RATE = 0.36;
    R.sheets.forEach((s, i) => {
      const u = ((t / RATE + i) % 6) / 6, x = -1.6 + u * 3.35;
      s.g.position.set(x, 0.555 + (x > 1.0 ? (x - 1.0) * 1.2 : 0), 0.25);
      s.a.visible = x > -1.2 && x <= 0.3; s.b.visible = x > 0.3;
    });
    const w = R.writer; w.reset(t).idle(t); w.p.x = -1.35; w.p.z = -0.3; w.p.y = 0.3; w.p.yaw = 0.3;
    w.p.handWorldL = [-1.08 + 0.09 * Math.sin(t * 29), 0.72 + 0.04 * Math.abs(Math.sin(t * 37)), 0.2]; w.p.handWorldR = [-1.5 + 0.07 * Math.sin(t * 23), 0.7, 0.2];
    w.p.lookY = -0.6; w.p.eyes = 'pill'; w.apply();
    const c = R.checker; c.reset(t).idle(t); c.p.x = 0.25; c.p.z = -0.3; c.p.y = 0.3; c.p.yaw = -0.15;
    const hand = [0.45, 0.78 + 0.06 * Math.abs(Math.sin(t / RATE * PI)), 0.3];
    c.p.handWorldL = hand; c.p.lookY = -0.6; c.p.eyes = t > D3.checked ? 'happy' : 'wide'; c.nod(t, D3.checked, 2); c.apply();
    R.glass.position.set(hand[0], hand[1] - 0.05, hand[2] + 0.06); R.glass.rotation.set(-0.5, 0, 0.45);
    const n = Math.floor(kf(t, [[0, 6], [D3.written, 12], [D3.checked, 22], [S.dur - 0.45, 64, ease.in]]));
    R.pile.forEach((m, i) => { m.visible = i < n; });
    const [wx, wy] = pj(S, w.headWorld(0, 0.3, 0)), [cx, cy] = pj(S, c.headWorld(0, 0.3, 0));
    ui.tag(S, t, { text: 'writes', icon: null, x: wx, y: wy - 30, t0: D3.written, size: 52, bg: '#ffffff', color: INK });
    ui.tag(S, t, { text: 'checks', icon: 'check', x: cx + 30, y: cy - 30, t0: D3.checked, size: 52 });
  },
  sfx: [[0, 'typing', { dur: 1.6, gain: -6 }], [D3.written, 'bot_talk', { pan: -0.4 }], [D3.checked, 'blip', { pan: 0.1 }], [D3.checked + 0.36, 'blip', { pitch: 3 }], [D3.checked + 0.72, 'blip', { pitch: 6 }], [D3.checked + 0.3, 'riser', { dur: 1.2, gain: -12 }]],
  doc: { visual: 'A paper conveyor: one robot scribbles at blur speed, another ticks each page under a magnifying glass, and the finished stack shoots up out of frame.',
    acting: 'The writer’s hands flutter; the checker nods happily.', camera: 'Front-on, then rising and pulling back with the stack.',
    env: 'Lilac studio.', audio: 'Frantic typing, rising ticks, a swell.', transition: 'Cut on “and summarized” to a press.' } };

// ═════════ 6.3e · the press ═════════
const E3 = { slam: at('6.3', 'summarized') - T3e + 0.28, humans: at('6.3', 'humans') - T3e };
E3.lift = E3.slam + 0.4; E3.note = E3.lift + 0.15;
const noteDraw = (c, w, h) => { fill(c, '#ffe566', w, h); c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(0, 0, w, h * 0.13); txt(c, 'good news.', w / 2, h * 0.42, w * 0.165); txt(c, 'again.', w / 2, h * 0.68, w * 0.19); };
const s63e = {
  id: '6.3e', start: T3e,
  build(S) {
    const R = { set: cyc(S, 'lilac') };
    toonBox(S.scene, 0x4a4f78, 1.7, 0.46, 0.9, [0, 0.23, 0], { r: 0.08 });
    for (const s of [-1, 1]) toonBox(S.scene, 0x2a2d45, 0.2, 3.0, 0.3, [s * 0.95, 1.5, -0.1]);
    toonBox(S.scene, 0x2a2d45, 2.3, 0.34, 0.45, [0, 3.0, -0.1]);
    R.plate = group({ parent: S.scene });
    toonBox(R.plate, 0xff6f61, 1.65, 0.36, 0.85, [0, 0.18, 0], { r: 0.08 });
    mesh(geo.cyl(0.14, 0.14, 2.0, 16), toon(0x9aa0b8, { spec: 0.6 }), { parent: R.plate, pos: [0, 1.3, 0] });
    R.pile = group({ parent: S.scene, pos: [0, 0.46, 0] });
    for (let i = 0; i < 18; i++) toonBox(R.pile, i % 3 ? 0xfffbf2 : 0xe6e0f2, 0.9 + 0.2 * hash(i), 0.066, 0.6, [0.14 * (hash(i + 3) - 0.5), 0.035 + i * 0.07, 0], { r: 0.01, rot: [0, 0.35 * (hash(i + 9) - 0.5), 0] });
    R.note = card(S.scene, 0.62, 0.62, noteDraw, [0, 0, 0], undefined, { res: 512, flat: 0.95 });
    R.puff = F.puff({ parent: S.scene, pos: [0, 0.6, 0.55], r: 0.6, n: 10, color: 0xf6f0ff, dur: 0.45 });
    R.sheets = F.paperFlurry({ parent: S.scene, pos: [0, 0.7, 0.2], n: 22, area: 1.2, up: 2.6 });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut), sh = F.shake(t, E3.slam, 0.09, 0.35);
    S.stage.cam([0.5 - 0.35 * push + sh[0], 1.4 + sh[1], 5.2 - 1.6 * push], [0, 1.2 - 0.05 * push, 0], 33);
    const down = tw(t, E3.slam - 0.22, E3.slam, 0, 1, ease.in), lift = tw(t, E3.lift, E3.lift + 0.35, 0, 1, ease.inOut);
    const y = lerp(lerp(2.05, 0.5, down), 2.1, lift);
    R.plate.position.set(0, y + 0.03 * Math.sin(t * 20) * (1 - down), 0);
    R.pile.scale.y = Math.max(0.02, lerp(1, 0.03, down)); R.pile.visible = t < E3.slam + 0.05;
    R.puff.update(t - E3.slam); R.sheets.update(t - E3.slam);
    const k = pop(t, E3.note, 0.4), fly = tw(t, E3.note, E3.note + 0.45, 0, 1, ease.outBack);
    R.note.visible = t > E3.note;
    R.note.position.set(0, 0.5 + 0.72 * fly, 0.55 + 0.2 * fly); R.note.scale.setScalar(Math.max(0.01, k));
    R.note.rotation.z = -0.07 + 0.3 * wobble(t, E3.note, 4, 4);
    if (t > E3.note) { const [x, yy] = pj(S, R.note.position); ring(S, x, yy, t, E3.note, 300, '#ffe566'); }
  },
  sfx: [[E3.slam - 0.2, 'slide', { pitch: -6, gain: -8 }], [E3.slam, 'impact', { gain: -3 }], [E3.slam + 0.05, 'paper'], [E3.lift, 'servo', { gain: -8 }], [E3.note, 'pop'], [E3.note + 0.15, 'ding', { gain: -5 }]],
  doc: { visual: 'A giant press slams the whole paper mountain flat in a burst of loose sheets; when it lifts, a single sticky note pops out: “good news. again.”',
    acting: 'The pile squashes to nothing; the note springs up and wobbles.', camera: 'Front-on, pushing in to the note, shake on the slam.',
    env: 'Lilac studio with a toy-factory press.', audio: 'Falling whistle, boom, paper, servo, pop and ding.', transition: 'Cut on “words” to Mango with the note.' } };

// ═════════ 6.3f · the summary ★ ═════════
const F3 = { good: at('6.3', 'Good', 2) - T3f, again: at('6.3', 'Again') - T3f };
F3.shrug = F3.good + 0.8; F3.stick = F3.again + 0.1;
const GAP = [0.72, 1.3, -0.68];
const s63f = {
  id: '6.3f', start: T3f,
  build(S) {
    const R = { set: cyc(S, 'peach'), mango: hero(S, 'mango') };
    card(S.scene, 7.4, 3.9, (c, w, h) => {
      fill(c, '#8a7ab8', w, h);
      const k = w / 7.4, step = 0.42 * k;
      for (let j = 0; j < 10; j++) for (let i = -1; i < 19; i++) {
        const x = (3.7 + GAP[0]) * k + (i - 10) * step, y = h - GAP[1] * k + (j - 6) * step;
        if (i - 10 === 0 && j === 6) continue;
        c.save(); c.translate(x, y); c.rotate((hash(i * 7 + j * 13) - 0.5) * 0.2); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(-step * 0.43 + 4, -step * 0.43 + 5, step * 0.86, step * 0.86);
        c.translate(-step * 0.43, -step * 0.43); noteDraw(c, step * 0.86, step * 0.86); c.restore();
      }
    }, [0, 1.95, -0.7], undefined, { res: 1024, flat: 0.75 });
    R.note = card(S.scene, 0.46, 0.46, noteDraw, [0, 0, 0], undefined, { res: 384, flat: 0.95 });
    return R;
  },
  update(S, t, R) {
    const h = R.mango, pull = tw(t, F3.shrug - 0.2, S.dur - 0.4, 0, 1, ease.inOut);
    S.stage.cam([0.1 + 0.1 * pull, 1.2 + 0.12 * pull, 3.4 + 0.9 * pull], [0.08 + 0.1 * pull, 0.98 + 0.12 * pull, 0], 32);
    const stick = tw(t, F3.stick - 0.22, F3.stick, 0, 1, ease.in);
    h.reset(t).idle(t); h.p.x = -0.2; h.p.z = 0.1; h.p.yaw = 0.15 + 0.35 * bump(t, F3.stick - 0.3, 0.55);
    h.mood([[0, 'neutral'], [F3.good, 'thinking'], [F3.shrug, 'deadpan'], [F3.stick + 0.25, 'pleased']], t);
    const sh = bump(t, F3.shrug - 0.05, 0.75);
    const reach = bump(t, F3.stick - 0.28, 0.55);
    const hold = [0.32, 0.68, 0.55];
    const hand = [lerp(hold[0], 0.55, stick), lerp(hold[1], 1.05, stick), lerp(hold[2], -0.1, stick)];
    if (t < F3.stick) h.p.handWorldL = [hand[0], hand[1] - 0.06 + 0.05 * sh, hand[2] - 0.03];
    else h.p.handL = [lerp(0.42, 0.55, reach), lerp(0.08, 0.5, reach), 0.1];
    h.p.handR = [-0.46 - 0.08 * sh, lerp(0.1, 0.34, sh), 0.12]; h.p.gripR = 'open';
    h.p.bounce += 0.09 * sh; h.p.headRoll += 0.16 * sh;
    if (t < F3.shrug) { h.p.lookX = 0.7; h.p.lookY = -0.35; h.p.headPitch += 0.08; h.p.headYaw = 0.2; }
    else if (t < F3.stick + 0.2) { h.p.lookX = 0.8 * tw(t, F3.stick - 0.35, F3.stick - 0.2, 0, 1); }
    h.apply();
    const fly = tw(t, F3.stick - 0.1, F3.stick + 0.06, 0, 1, ease.in);
    R.note.position.set(lerp(hand[0] + 0.05, GAP[0], fly), lerp(hand[1] + 0.14, GAP[1], fly), lerp(hand[2] + 0.03, -0.68, fly));
    R.note.rotation.z = -0.08 + 0.2 * wobble(t, F3.stick + 0.06, 6, 6); R.note.scale.setScalar(lerp(1, 0.78, fly) * (1 + 0.2 * bump(t, F3.stick + 0.06, 0.25)));
    const [nx, ny] = pj(S, [GAP[0], GAP[1], -0.68]);
    ring(S, nx, ny, t, F3.stick + 0.06, 120, '#ffffff');
    S.ov.label({ text: 'the summary', x: 420, y: 160, size: 92, t, t0: F3.shrug, arrowTo: [nx - 110, ny - 80], arrowFrom: [330, 0], bend: -0.2 });
  },
  sfx: [[0, 'paper'], [F3.shrug, 'swish'], [F3.stick + 0.05, 'pat', { gain: 5 }], [F3.stick + 0.2, 'blip', { gain: -6 }], [F3.shrug, 'pop']],
  doc: { visual: 'Mango holds the note “good news. again.”, shrugs, and slaps it onto a wall already tiled floor to ceiling with identical notes. Label: “the summary”.',
    acting: 'Reads → thinks → deadpan shrug → neat slap → mildly pleased.', camera: 'Medium, then pulling back to reveal how many notes there are.',
    env: 'A wall of yellow sticky notes.', audio: 'Paper rustle, shrug swish, pop and a flat pat.', transition: 'Cut on “Energy” to an electricity meter.' } };

// ═════════ 6.4a · $0.00 ═════════
const A4 = { cheap: at('6.4', 'cheap') - T4a, barely: at('6.4', 'barely') - T4a, meas: at('6.4', 'measuring') - T4a };
const s64a = {
  id: '6.4a', start: T4a,
  build(S) {
    const R = { set: cyc(S, 'sky') };
    toonBox(S.scene, 0xffc9a0, 4.6, 2.9, 0.3, [0, 1.45, -0.75], { r: 0.05 });
    for (let i = 0; i < 6; i++) toonBox(S.scene, 0xf2b48c, 4.6, 0.025, 0.02, [0, 0.45 + i * 0.45, -0.59], { cast: false });
    const M = group({ parent: S.scene, pos: [0.15, 1.3, -0.52] });
    toonBox(M, 0x8a90a8, 0.98, 0.78, 0.18, [0, 0, 0], { r: 0.08 });
    card(M, 0.82, 0.36, (c, w, h) => { fill(c, '#14241c', w, h); txt(c, '$0.00', w / 2, h * 0.55, h * 0.74, '#63f5a0'); }, [0, 0.1, 0.095], undefined, { flat: 1 });
    for (let i = 0; i < 3; i++) mesh(geo.circle(0.075, 24), toon(0xfbf7ef), { parent: M, pos: [-0.24 + i * 0.24, -0.23, 0.095] });
    R.needles = [0, 1, 2].map((i) => toonBox(M, 0xd9363e, 0.012, 0.062, 0.008, [-0.24 + i * 0.24, -0.205, 0.105]));
    mesh(geo.cyl(0.04, 0.04, 0.9, 10), toon(0x6a7088), { parent: S.scene, pos: [0.15, 0.45, -0.55] });
    R.web = [props.cobweb({ parent: S.scene, size: 0.55, pos: [-0.4, 1.76, -0.38] }), props.cobweb({ parent: S.scene, size: 0.36, pos: [0.68, 1.72, -0.38], rot: [0, 0, -HP], spider: false })];
    rooms.chair({ parent: S.scene, pos: [-1.0, 0, 0.0], rot: [0, 0.45, 0], color: 0x5a7ad8 });
    R.man = extra(23, { hat: 'cap', hatColor: 0x34508a, outfit: 'shirt', top: 0x8ed1fc, moustache: 'big' }); S.scene.add(R.man.root);
    R.board = props.clipboard({ parent: S.scene });
    R.zzz = F.zzz({ parent: S.scene, size: 0.22, color: 0x34508a });
    R.bill = group({ parent: S.scene });
    toonBox(R.bill, 0x2a2440, 0.93, 0.93, 0.02, [0, 0, -0.012], { r: 0.008 });
    card(R.bill, 0.89, 0.89, (c, w, h) => {
      fill(c, '#fffbf2', w, h); c.fillStyle = '#3d5afe'; c.fillRect(0, 0, w, h * 0.2); txt(c, 'energy bill', w / 2, h * 0.11, w * 0.12, '#fff');
      txt(c, 'you owe:', w / 2, h * 0.37, w * 0.13); txt(c, 'nothing', w / 2, h * 0.58, w * 0.21, '#1f9d55'); txt(c, '(again)', w / 2, h * 0.8, w * 0.13, '#8a84a8');
    }, [0, 0, 0], undefined, { res: 640, flat: 0.95 });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([0.3 - 0.3 * push, 1.3, 5.0 - 0.6 * push], [0.05, 1.02, -0.3], 32);
    R.web.forEach((w) => w.update(t));
    R.needles.forEach((n, i) => { n.rotation.z = 0; n.position.x = -0.24 + i * 0.24; });
    const h = R.man, br = Math.sin(t * 2.4);
    h.reset(t).idle(t, 0.3); h.p.x = -1.0; h.p.z = 0.1; h.p.yaw = 0.45; h.sit(0.42);
    h.mood([[0, 'asleep']], t); h.p.headRoll = -0.24; h.p.headPitch = 0.14 + 0.05 * br; h.p.squash = 1 + 0.02 * br;
    h.p.handL = [0.16, 0.05, 0.34]; h.p.handR = [-0.16, 0.05, 0.34];
    h.apply();
    const lap = h.handWorld('L').add(h.handWorld('R')).multiplyScalar(0.5);
    R.board.position.set(lap.x, lap.y + 0.04, lap.z + 0.04); R.board.rotation.set(-1.0, 0.45, 0.2);
    const head = h.headWorld(0.35, 0.35, 0.1); R.zzz.root.position.copy(head); R.zzz.update(t);
    const out = tw(t, A4.barely - 0.1, A4.barely + 0.35, 0, 1, ease.outBack);
    R.bill.visible = t > A4.barely - 0.1;
    R.bill.position.set(lerp(0.3, 1.34, out), lerp(1.2, 1.0, out), lerp(-0.45, 0.2, out)); R.bill.scale.setScalar(Math.max(0.05, lerp(0.15, 1, out)));
    R.bill.rotation.set(0, -0.12, -0.06 + 0.12 * wobble(t, A4.barely + 0.3, 4, 3));
  },
  sfx: [[0.1, 'snore', { gain: -7 }], [A4.cheap, 'coin', { gain: -10, pitch: -7 }], [A4.barely - 0.1, 'paper', { gain: 2 }], [A4.barely + 0.25, 'pop'], [A4.meas + 0.3, 'snore', { gain: -8, pitch: 2 }]],
  doc: { visual: 'An electricity meter reading “$0.00”, draped in cobwebs, with the meter reader fast asleep in a chair beside it. A bill slides out: “you owe: nothing (again)”.',
    acting: 'The reader snores, head lolling, clipboard in his lap.', camera: 'Frontal medium, slow push-in.',
    env: 'Peach house wall under a pale sky.', audio: 'Snores, a sad little coin, paper and a pop.', transition: 'Cut on “Deserts”.' } };

// ═════════ 6.4b · deserts grow gardens ═════════
const B4 = { grow: at('6.4', 'grow') - T4b, gardens: at('6.4', 'gardens') - T4b };
const s64b = {
  id: '6.4b', start: T4b,
  build(S) {
    const R = { set: N.desert(S, { garden: 0 }), man: hero(S, 'maker', { hat: 'straw' }) };
    R.cactus = group({ parent: S.scene, pos: [1.2, 0, 1.0] });
    const green = () => toon(0x3f9e62);
    mesh(geo.capsule(0.21, 0.72), green(), { parent: R.cactus, pos: [0, 0.57, 0] });
    for (const s of [-1, 1]) { mesh(geo.capsule(0.085, 0.2), green(), { parent: R.cactus, pos: [s * 0.3, 0.55 + 0.08 * s, 0], rot: [0, 0, HP] }); mesh(geo.capsule(0.085, 0.24), green(), { parent: R.cactus, pos: [s * 0.4, 0.71 + 0.08 * s, 0] }); }
    R.eyes = [-0.09, 0.09].map((x) => { mesh(geo.sphere(0.075, 16, 12), toon(0xffffff), { parent: R.cactus, pos: [x, 0.86, 0.17] }); return mesh(geo.sphere(0.038, 10, 8), toon(INK_HEX), { parent: R.cactus, pos: [x - 0.03, 0.85, 0.24] }); });
    R.brows = [-0.09, 0.09].map((x) => toonBox(R.cactus, INK_HEX, 0.13, 0.028, 0.03, [x, 0.96, 0.22]));
    mesh(geo.sphere(0.07, 10, 8), toon(0xff8fb3), { parent: R.cactus, pos: [0.04, 1.16, 0] });
    R.tom = group({ parent: S.scene, pos: [0.3, 0, 1.1] });
    blob(R.tom, 0x4fb862, [[0, 0.24, 0, 0.2], [-0.15, 0.17, 0.03, 0.15], [0.14, 0.18, 0.02, 0.15], [0.02, 0.42, 0, 0.15]]);
    blob(R.tom, 0xf0402e, [[-0.1, 0.3, 0.2, 0.085], [0.12, 0.24, 0.17, 0.075], [0.03, 0.49, 0.14, 0.072]], { spec: 0.6 });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out);
    S.stage.cam([0.4, 1.45 - 0.15 * push, 5.0 - 0.6 * push], [0.05, 0.75, -0.6], 34);
    R.set.setGarden(tw(t, 0.05, B4.gardens + 0.45, 0, 1)); R.set.update(t);
    R.tom.scale.setScalar(Math.max(0.01, 1.15 * pop(t, B4.grow - 0.2, 0.45))); R.tom.visible = t > B4.grow - 0.2;
    const h = R.man; h.reset(t).idle(t); h.p.x = -0.85; h.p.z = 0.55; h.p.yaw = 0.35;
    h.mood([[0, 'surprise'], [B4.grow, 'wow'], [B4.gardens + 0.15, 'happy']], t);
    h.pose([[0, 'rest'], [B4.grow, 'armsWide'], [B4.gardens + 0.2, 'hips']], t, 0.2); h.apply();
    const eye = tw(t, B4.gardens - 0.05, B4.gardens + 0.15, 0, 1);
    R.eyes.forEach((e, i) => { e.position.x = (i ? 0.09 : -0.09) - 0.035 * eye; e.position.y = 0.86 - 0.025 * eye; });
    R.brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * 0.35 * eye; b.position.y = 0.97 - 0.02 * eye; });
    R.cactus.rotation.z = 0.12 * eye + 0.02 * Math.sin(t * 3);
  },
  sfx: [[0, 'harp', { gain: -4 }], [B4.grow - 0.2, 'pop'], [B4.gardens, 'splash', { gain: -12, pitch: 5 }], [B4.gardens + 0.1, 'sour_note', { gain: -13, dur: 0.6 }]],
  doc: { visual: 'Dunes turn into green crop rows with sprinklers and fruit trees. A gardener in a straw hat flings her arms wide while a cactus glares jealously at her brand-new tomatoes.',
    acting: 'Gardener stunned → delighted → proud; the cactus lowers its brows and leans in.', camera: 'Low wide, small push.',
    env: 'Desert blooming into a garden.', audio: 'Harp, tomato pop, sprinkler hiss, a sour little note.', transition: 'Cut to the Moon on “There’s”.' } };

// ═════════ 6.4c · hotel luna ═════════
const C4 = { hotel: at('6.4', 'hotel') - T4c, moon: at('6.4', 'Moon') - T4c };
function helmet(h) {
  const g = group();
  mesh(geo.sphere(0.54, 28, 20), toon(0xbfe4ff, { transparent: true, opacity: 0.22, rim: 2.6, spec: 0.9 }), { parent: g, cast: false, order: 4 });
  mesh(geo.torus(0.36, 0.06, 10, 28), toon(0xfbf7ef, { spec: 0.5 }), { parent: g, pos: [0, -0.4, 0], rot: [HP, 0, 0] });
  mesh(geo.torus(0.33, 0.014, 6, 24, PI * 0.35), toon(0xffffff, { flat: 1 }), { parent: g, pos: [0, 0.08, 0.4], rot: [0, 0, PI * 0.55], cast: false });
  h.attach(g, 'head', { pos: [0, 0.03, 0.02] });
}
function moonSet(S) {
  const R = { set: N.moonBase(S), dave: hero(S, 'dave') };
  helmet(R.dave);
  return R;
}
const s64c = {
  id: '6.4c', start: T4c,
  build(S) {
    const R = moonSet(S);
    R.glass = props.cocktail({ parent: S.scene, scale: 1.6 });
    R.blobs = Array.from({ length: 7 }, (_, i) => mesh(geo.sphere(0.05 - i * 0.003, 14, 10), toon(0xff5f93, { spec: 0.8 }), { parent: S.scene }));
    return R;
  },
  update(S, t, R) {
    const k = tw(t, 0.15, S.dur, 0, 1, ease.inOut);
    S.stage.cam([0.3 + 0.55 * k, 1.5 - 0.2 * k, 5.7 - 1.7 * k], [0.15 + 0.6 * k, 1.5 - 0.42 * k, -1.2], 40);
    R.set.update(t);
    const h = R.dave; h.reset(t).idle(t); h.p.x = 0.85; h.p.z = 0.5; h.p.yaw = -0.25;
    h.mood([[0, 'happy'], [C4.moon - 0.45, 'surprise'], [C4.moon + 0.1, 'confused']], t);
    const hand = [0.4, 0.7, 0.85];
    h.p.handWorldR = hand;
    const float = tw(t, C4.moon - 0.65, S.dur, 0, 1);
    if (float > 0.05) h.lookAt([0.4, 1.0 + 0.9 * float, 0.9], 0.9);
    h.apply();
    R.glass.position.set(hand[0], hand[1] + 0.14, hand[2] + 0.04);
    R.blobs.forEach((b, i) => {
      const u = clamp((float - i * 0.07) * 1.6);
      b.visible = u > 0;
      b.position.set(hand[0] + 0.22 * Math.sin(i * 2.4 + t * 2) * u - 0.08 * u, hand[1] + 0.27 + u * (1.0 - i * 0.08), hand[2] + 0.06);
      b.scale.set(1 + 0.15 * Math.sin(t * 9 + i), 1 - 0.15 * Math.sin(t * 9 + i), 1).multiplyScalar(1.3 * Math.min(1, u * 4));
    });
  },
  sfx: [[0, 'whoosh'], [C4.hotel, 'chime', { gain: -5 }], [C4.moon - 0.6, 'bubble_pop', { pitch: -5 }], [C4.moon - 0.3, 'bubble_pop'], [C4.moon, 'wobble', { gain: -10 }]],
  doc: { visual: 'The lunar surface: a kitschy domed hotel with a neon “hotel luna — vacancy” sign, a little pool and Earth hanging in the black sky. Tourist Dave, in a bubble helmet, watches his cocktail float out of the glass.',
    acting: 'Holiday smile → surprised → baffled, eyes following the blobs.', camera: 'Wide, pushing in on Dave under the sign.',
    env: 'Grey craters, stars, neon glow.', audio: 'Chime, bloops, wobbly tone.', transition: 'Cut on “The reviews” to the review.' } };

// ═════════ 6.4d · great view. no atmosphere. ★★ ═════════
const D4 = { mixed: at('6.4', 'mixed') - T4d, great: at('6.4', 'Great') - T4d, no: at('6.4', 'No') - T4d, end: at('6.4', 'atmosphere', 1, 'e') - T4d };
function star(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -HP + i * PI / 5, q = i % 2 ? r * 0.45 : r; c[i ? 'lineTo' : 'moveTo'](x + q * Math.cos(a), y + q * Math.sin(a)); } c.closePath(); c.fill(); }
function reviewCard(S, t, t0, { x, y, w, h, stars, lines, by, rot, big }) {
  const k = pop(t, t0, 0.35); if (k <= 0.01) return;
  S.ov.add((c) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k);
    c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 30; c.shadowOffsetY = 12; rrect(c, -w / 2, -h / 2, w, h, 36, '#fffbf2'); c.shadowColor = 'transparent';
    const sr = big ? 40 : 24;
    for (let i = 0; i < 5; i++) star(c, -w / 2 + 70 + sr + i * sr * 2.3 - (big ? 0 : 24), -h / 2 + sr + 34, sr * pop(t, t0 + 0.12 + i * 0.05, 0.2), i < stars ? '#ffb400' : '#d8d2e0');
    lines.forEach(([s, at_], i) => { if (t >= at_) { const u = pop(t, at_, 0.2); c.save(); c.translate(-w / 2 + (big ? 70 : 50), -h / 2 + (big ? 205 + i * 112 : 135)); c.scale(u, u); txt(c, s, 0, 0, big ? 88 : 46, INK, 'left'); c.restore(); } });
    txt(c, by, w / 2 - 45, h / 2 - (big ? 54 : 34), big ? 52 : 34, '#8a84a8', 'right', 800);
    c.restore();
  });
}
const s64d = {
  id: '6.4d', start: T4d,
  build: moonSet,
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([0.7 - 0.2 * push, 1.1, 4.9 - 0.45 * push], [0.45 - 0.1 * push, 1.02, 0], 32);
    R.set.update(t);
    const h = R.dave, sh = tw(t, D4.end + 0.05, D4.end + 0.3, 0, 1, ease.outBack);
    h.reset(t).idle(t); h.p.x = -0.4; h.p.z = 0.35; h.p.yaw = 0.3;
    h.mood([[0, 'happy'], [D4.mixed, 'thinking'], [D4.great + 0.1, 'pleased'], [D4.no + 0.15, 'awkward'], [D4.end + 0.05, 'sheepish']], t);
    if (t < D4.end) h.lookAt([1.8, 1.4, 1.5], 0.6);
    h.p.handL = [lerp(0.42, 0.6, sh), lerp(0.08, 0.42, sh), 0.14]; h.p.handR = [lerp(-0.42, -0.6, sh), lerp(0.08, 0.42, sh), 0.14];
    h.p.gripL = h.p.gripR = 'open'; h.p.bounce += 0.08 * bump(t, D4.end + 0.05, 0.4); h.p.headRoll += 0.18 * sh;
    h.apply();
    reviewCard(S, t, 0.15, { x: 1310, y: 385, w: 940, h: 500, stars: 3, lines: [['“great view.', D4.great], ['no atmosphere.”', D4.no]], by: '— dave', rot: -0.025, big: true });
    reviewCard(S, t, D4.mixed, { x: 1420, y: 820, w: 620, h: 220, stars: 2, lines: [['“pool floated away.”', D4.mixed + 0.15]], by: '— also dave', rot: 0.045, big: false });
    const [bx, by] = pj(S, [-0.4, 0.3, 0.5]);
    S.ov.label({ text: 'dave', x: 960, y: 930, size: 90, t, t0: 0.4, arrowTo: [bx + 80, by], arrowFrom: [-140, -10] });
  },
  sfx: [[0.15, 'pop'], [D4.mixed, 'pop', { pitch: -3 }], [D4.great, 'type_on'], [D4.no, 'type_on', { pitch: -3 }], [D4.end + 0.02, 'music_stop', { dur: 0.9 }], [D4.end + 0.06, 'rimshot', { gain: 2 }]],
  doc: { visual: 'Review cards pop up beside Dave on the Moon: three stars, “great view. no atmosphere.” — dave; and two stars, “pool floated away.” Dave shrugs in his bubble helmet.',
    acting: 'Proud → pondering → pleased → awkward → big sheepish shrug.', camera: 'Medium on Dave with the cards to the right, slow push.',
    env: 'Moon hotel behind.', audio: 'Pops, typing ticks, music stops for a rimshot.', transition: 'Hard cut to the reality check.' } };

// ═════════ 6.5 · reality check ═════════
const R5 = {
  t0: at('6.5', 'reality') - 0.3, predict: at('6.5', 'helping') - 0.05, cure: at('6.5', 'Curing'), moon: at('6.5', 'Moon'), roll: at('6.5', "That's") + 0.05,
};
const ROWS = () => [
  { text: 'AI helps predict protein shapes', kind: 'real', at: R5.predict },
  { text: 'curing everything by wednesday', kind: 'made', at: R5.cure },
  { text: 'moon hotels', kind: 'made', at: R5.moon },
];
const chart = (S, o = {}) => ui.realityCheck(S, S.T, { t0: R5.t0, t1: R5.roll, rows: ROWS(), ...o });
function host(S) {
  const R = { set: cyc(S, 'mint'), mango: hero(S, 'mango') };
  const g = group();
  for (const s of [-1, 1]) {
    mesh(geo.torus(0.095, 0.028, 10, 24), toon(0x2f7de1, { spec: 0.6 }), { parent: g, pos: [s * 0.115, 0, 0] });
    mesh(geo.circle(0.09, 24), toon(0xbfe9ff, { transparent: true, opacity: 0.55, spec: 0.9 }), { parent: g, pos: [s * 0.115, 0, 0], cast: false });
    toonBox(g, 0x2a2d45, 0.2, 0.04, 0.04, [s * 0.27, 0, -0.07], { rot: [0, s * 0.7, 0] });
  }
  toonBox(g, 0x2a2d45, 0.06, 0.03, 0.03, [0, 0, 0]);
  R.mango.attach(g, 'head', { pos: [0, 0.23, 0.33], rot: [-0.55, 0, 0] });
  R.ptr = props.pointerStick({ parent: S.scene, len: 0.85 });
  return R;
}
/** pointer from his left hand toward a world point */
function aimPointer(R, p) { const hl = R.mango.handWorld('L'); R.ptr.position.copy(hl); R.ptr.quaternion.setFromUnitVectors(V3(0, 1, 0), V3(...p).sub(hl).normalize()); }

const A5 = { here: at('6.5', 'here') - T5a };
const s65a = {
  id: '6.5a', start: T5a,
  build: host,
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.out), h = R.mango;
    S.stage.cam([1.15, 1.3, 4.7 - 0.25 * push], [1.1, 0.92, 0], 30);
    h.reset(t).idle(t); h.p.x = -0.38; h.p.yaw = 0.35;
    h.mood([[0, 'surprise'], [0.55, 'deadpan'], [A5.here, 'determined']], t);
    if (t < 0.6) h.lookAt([1.6, 2.4, 0.3]); else if (t > A5.here) h.lookAt([2.2, 1.5, 0.8], 0.55);
    h.pose([[0, 'rest'], [0.6, 'pointL']], t, 0.25); h.p.handR = [-0.42, 0.06, 0.12];
    h.apply(); aimPointer(R, [1.2, 1.3, 0.3]);
    chart(S);
  },
  sfx: [[R5.t0 - T5a, 'slide', { pitch: 6, gain: -8 }], [R5.t0 - T5a + 0.45, 'thud', { gain: -8 }], [R5.t0 - T5a + 0.5, 'scribble', { gain: -6 }], [A5.here, 'tap', { gain: 3 }]],
  doc: { visual: 'The “reality check” chart drops in on its strings. Mango, lab goggles on and pointer in hand, takes up position beside it.',
    acting: 'Glances up at the falling chart → deadpan → down to business.', camera: 'Mango on the left third, gentle push-in.',
    env: 'Mint studio.', audio: 'Slide, soft thud, marker scribble, pointer tap.', transition: 'Cut on “AI” to the lab demo.' } };

const B5 = { pred: at('6.5', 'predicting') - T5b, shapes: at('6.5', 'shapes') - T5b, prot: at('6.5', 'proteins') - T5b };
B5.five = B5.prot + 0.15;
function ribbon(parent) {
  const g = group({ parent });
  const pt = (u) => { const a = u * PI * 2 * 3.2; return V3(0.17 * Math.cos(a) + 0.13 * Math.sin(u * 7), (u - 0.5) * 0.68 + 0.04 * Math.sin(a), 0.17 * Math.sin(a) + 0.11 * Math.cos(u * 9)); };
  const cols = [0xff5f7e, 0xff9a3d, 0xffd23d, 0x54d66a, 0x3dc9ff, 0x8a6cff];
  cols.forEach((col, i) => {
    const curve = new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, k) => pt((i + k / 14) / cols.length)));
    mesh(new THREE.TubeGeometry(curve, 40, 0.042, 9), toon(col, { spec: 0.6 }), { parent: g });
  });
  for (const u of [0, 1]) mesh(geo.sphere(0.055, 14, 10), toon(cols[u ? 5 : 0]), { parent: g, pos: pt(u).toArray() });
  return g;
}
const s65b = {
  id: '6.5b', start: T5b,
  build(S) {
    const R = { set: cyc(S, 'mint'), sci: hero(S, 'sciA'), bot: new Bot({ parent: S.scene, scale: 1.05 }) };
    R.rib = ribbon(S.scene);
    R.base = group({ parent: S.scene, pos: [-1.3, 0, -0.25] });
    mesh(geo.cyl(0.26, 0.32, 0.5, 24), toon(0x2a2d45), { parent: R.base, pos: [0, 0.25, 0] });
    mesh(geo.torus(0.22, 0.02, 8, 30), toon(0x63f5e1, { flat: 1 }), { parent: R.base, pos: [0, 0.51, 0], rot: [HP, 0, 0] });
    R.glow = glow(0x63f5e1, 1.4, 0.35, { parent: S.scene, pos: [-1.3, 1.45, -0.5] });
    R.spark = F.sparkles({ parent: S.scene, r: 0.3, n: 10, size: 0.16, color: 0xfff3b0 });
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut);
    S.stage.cam([-0.15 + 0.15 * push, 1.4, 5.85 - 0.35 * push], [0, 1.06, 0], 30);
    R.rib.position.set(-1.3, 1.62, -0.25); R.rib.rotation.set(0.12, t * 1.1, 0.12); R.rib.scale.setScalar(Math.max(0.01, pop(t, 0.15, 0.5) * (1 + 0.08 * bump(t, B5.shapes, 0.4))));
    R.glow.material.opacity = 0.3 + 0.08 * Math.sin(t * 3);
    const five = tw(t, B5.five - 0.3, B5.five, 0, 1, ease.in) * (1 - tw(t, B5.five + 0.25, B5.five + 0.55, 0, 1));
    const meet = [-1.27, 0.88, 0.45];
    const h = R.sci; h.reset(t).idle(t); h.p.x = lerp(-0.42, -0.68, five); h.p.z = 0.25; h.p.yaw = -0.35;
    h.mood([[0, 'thinking'], [B5.pred, 'wow'], [B5.five, 'laugh'], [B5.five + 0.6, 'happy']], t);
    if (t < B5.five - 0.4) { h.lookAt([-1.3, 1.62, -0.25], 0.7); h.pose([[0, 'chin'], [B5.pred, 'clap']], t, 0.25); }
    else { h.lookAt([-1.8, 0.9, 0.5], 0.7); h.pose([[0, 'rest']], t); }
    const rest = h.p.handR ? [...h.p.handR] : [-0.3, 0.2, 0.2];
    if (five > 0) h.p.handWorldR = [lerp(-0.95, meet[0] + 0.09, five), lerp(0.55, meet[1], five), meet[2]]; else h.p.handR = rest;
    h.jump(t, B5.five - 0.15, 0.12, 0.4); h.apply();
    const b = R.bot; b.reset(t).idle(t); b.p.x = -2.1; b.p.z = 0.3; b.p.yaw = 0.55; b.p.y = 0.12;
    b.p.eyes = t > B5.pred ? 'happy' : 'pill';
    if (t < B5.five - 0.4) b.lookAt([-1.3, 1.62, -0.25]);
    if (five > 0) b.p.handWorldL = [lerp(-1.75, meet[0] - 0.09, five), lerp(0.6, meet[1], five), meet[2]];
    b.apply();
    R.spark.root.position.set(meet[0], meet[1] + 0.08, meet[2] + 0.1); R.spark.root.visible = t > B5.five && t < B5.five + 0.6; R.spark.update(t);
    const [mx, my] = pj(S, meet);
    ring(S, mx, my, t, B5.five, 130, '#ffffff');
    chart(S, { w: 860 });
  },
  sfx: [[0.15, 'magic', { gain: -6 }], [R5.predict - T5b, 'scribble'], [R5.predict - T5b + 0.42, 'ding'], [B5.shapes, 'sparkle', { gain: -8 }], [B5.five, 'pat', { gain: 6 }], [B5.five + 0.02, 'success', { gain: -8 }]],
  doc: { visual: 'Row one writes itself: “AI helps predict protein shapes — real today”. Beside the chart a little robot and a wild-haired scientist admire a rotating hologram of a colourful twisted ribbon, then high-five.',
    acting: 'Chin-stroking → wowed clapping → a hopping high five.', camera: 'Wide with the pair on the left third, slow push.',
    env: 'Mint studio with the chart on the right.', audio: 'Magic shimmer, marker and ding, slap and success jingle.', transition: 'Flash to “the old way”.' } };

const C5 = { used: at('6.5', 'used') - T5c, take: at('6.5', 'take') - T5c };
C5.now = C5.take - 0.05;
const s65c = {
  id: '6.5c', start: T5c,
  build(S) {
    const R = { set: cyc(S, 'paper'), old: hero(S, 'sciB', { beard: 'long', hair: 0xc9c4d4 }), bot: new Bot({ parent: S.scene }), sci: hero(S, 'sciB') };
    R.old3 = group({ parent: S.scene });
    toonBox(R.old3, 0x8a5a3a, 1.2, 0.07, 0.5, [0, 0.6, 0.45]);
    for (const x of [-0.52, 0.52]) toonBox(R.old3, 0x6a4228, 0.08, 0.58, 0.4, [x, 0.29, 0.45]);
    R.webs = [props.cobweb({ parent: R.old3, size: 0.42, pos: [-0.52, 0.56, 0.72] }), props.cobweb({ parent: R.old3, size: 0.55, pos: [-1.25, 1.75, -0.2], spider: true })];
    R.tube = group({ parent: S.scene, pos: [0.36, 0.64, 0.55], scale: 1.4 });
    mesh(geo.cyl(0.06, 0.06, 0.3, 16), toon(0xbfe4ff, { transparent: true, opacity: 0.4, rim: 1.6 }), { parent: R.tube, pos: [0, 0.17, 0], cast: false });
    mesh(geo.cyl(0.048, 0.048, 0.14, 14), toon(0x54d66a), { parent: R.tube, pos: [0, 0.1, 0] });
    toonBox(R.tube, 0xc9885a, 0.2, 0.05, 0.14, [0, 0.015, 0]);
    R.pages = Array.from({ length: 9 }, () => props.calendarPage({ parent: S.scene, title: 'year', big: '…', scale: 0.55 }));
    R.rib = ribbon(S.scene);
    return R;
  },
  update(S, t, R) {
    const now = t >= C5.now, push = tw(t, 0, S.dur, 0, 1, ease.out);
    if (!now) S.stage.cam([0.15, 1.2, 4.2 - 0.3 * push], [0.05, 0.98, 0], 30);
    else S.stage.cam([-0.1, 1.25, 3.9 - 0.25 * push], [0, 0.98, 0], 30);
    S.stage.look({ lightCol: now ? 0xfff8ee : 0xe8cfa0 });
    R.old3.visible = R.old.root.visible = R.tube.visible = !now; R.bot.root.visible = R.sci.root.visible = R.rib.visible = now;
    R.webs.forEach((w) => w.update(t));
    const o = R.old; o.reset(t).idle(t, 0.4); o.p.x = -0.2; o.p.z = 0; o.p.yaw = 0.35; o.p.lean = 0.12;
    o.mood([[0, 'exhausted'], [0.6, 'bored']], t); o.p.handWorldL = [0.2, 0.75, 0.5]; o.p.handWorldR = [-0.42, 0.7, 0.55]; o.p.lookX = 0.5; o.p.lookY = -0.5;
    o.p.headRoll += 0.08 * Math.sin(t * 1.3); o.apply();
    R.pages.forEach((p, i) => {
      const u = ((t * 1.25 + i / 9) % 1);
      p.root.visible = !now;
      p.root.position.set(1.35 - u * 0.4 + 0.25 * Math.sin(i * 2), 0.5 + u * 1.7, -0.5 + 0.4 * hash(i));
      p.root.rotation.set(Math.sin(u * 5 + i) * 0.7, Math.sin(i) * 0.6, u * 4 * (i % 2 ? 1 : -1));
    });
    const b = R.bot, k = pop(t, C5.now + 0.1, 0.35);
    b.reset(t).idle(t); b.p.x = -0.6; b.p.z = 0.2; b.p.y = 0.14; b.p.yaw = 0.3; b.p.eyes = 'happy';
    b.wave(t, C5.now + 0.2, 'R', 1.4); b.apply();
    const s = R.sci; s.reset(t).idle(t); s.p.x = 0.75; s.p.z = -0.1; s.p.yaw = -0.35;
    s.mood([[C5.now, 'surprise'], [C5.now + 0.45, 'grin']], t); s.lookAt([0, 1.35, 0.2], 0.8); s.gesture('cheeks'); s.apply();
    R.rib.position.set(0.02, 1.5, 0.2); R.rib.rotation.set(0.12, t * 2, 0.12); R.rib.scale.setScalar(Math.max(0.01, k * 0.85));
    if (now) { const [x, y] = pj(S, b.headWorld(0, 0.3, 0)); ui.tag(S, t, { text: 'ding!', icon: null, x: x - 40, y: y - 60, t0: C5.now + 0.08, size: 66, bg: '#ffc83d', color: INK, rot: -0.1 }); }
    ui.flash(S, t, C5.now - 0.05, 0.22, '#ffffff');
    ui.tag(S, t, { text: 'used to take years', icon: null, x: 960, y: 955, t0: C5.used - 0.3, size: 58, bg: '#2a2d45', color: '#ffffff' });
  },
  sfx: [[0, 'rewind', { dur: 0.5, gain: -10 }], [0.15, 'paper'], [0.55, 'paper', { pitch: -3 }], [C5.used - 0.3, 'pop'], [C5.now, 'ding', { gain: 4 }], [C5.now + 0.12, 'sparkle', { gain: -8 }]],
  doc: { visual: 'Flashback: a scientist with a long grey beard and cobwebs slumps beside a single test tube while calendar pages fly. Flash – a robot goes “ding!” and the protein shape appears in seconds. Tag: “used to take years”.',
    acting: 'Utterly exhausted → hands-to-cheeks delight.', camera: 'Medium, small push; reframes on the flash.',
    env: 'Dusty paper-coloured studio that brightens.', audio: 'Tape rewind, pages, ding and sparkle.', transition: 'Cut back to the chart on “Curing”.' } };

const D5 = { wed: at('6.5', 'Wednesday') - T5d, moon: R5.moon - T5d };
const s65d = {
  id: '6.5d', start: T5d,
  build(S) {
    const R = host(S);
    return R;
  },
  update(S, t, R) {
    const push = tw(t, 0, S.dur, 0, 1, ease.inOut), h = R.mango;
    S.stage.cam([1.0, 1.2, 4.3 - 0.3 * push], [1.0, 0.9, 0], 30);
    h.reset(t).idle(t); h.p.x = -0.38; h.p.yaw = 0.3;
    h.mood([[0, 'suspicious'], [D5.wed, 'awkward'], [D5.moon - 0.15, 'thinking'], [D5.moon + 0.5, 'sly']], t);
    h.pose([[0, 'pointL'], [D5.wed + 0.3, 'shrug'], [D5.moon - 0.1, 'pointL']], t, 0.25);
    h.shake(t, D5.wed + 0.15, 2);
    if (t < D5.wed || (t > D5.moon && t < D5.moon + 0.6)) h.lookAt([2.2, 1.4, 0.8], 0.6);
    h.apply();
    R.ptr.visible = t < D5.wed + 0.25 || t > D5.moon;
    aimPointer(R, [1.2, 1.1, 0.3]);
    chart(S);
  },
  sfx: [[R5.cure - T5d, 'scribble'], [R5.cure - T5d + 0.42, 'buzz', { gain: -8 }], [R5.moon - T5d, 'scribble'], [R5.moon - T5d + 0.42, 'buzz', { gain: -8, pitch: 3 }]],
  doc: { visual: 'Two more rows: “curing everything by wednesday” and “moon hotels”, both stamped “made up (for now)”.',
    acting: 'Suspicious → wincing head shake and shrug → sly look at the lens.', camera: 'Mango left, chart right, slow push.',
    env: 'Mint studio.', audio: 'Marker squeaks and two polite buzzers.', transition: 'The chart rolls up on “That’s”.' } };

// ═════════ 6.5e · our story gets carried away ★ ═════════
const E5 = { carried: at('6.5', 'carried') - T5e, away: at('6.5', 'away') - T5e };
const s65e = {
  id: '6.5e', start: T5e, end: END_T,
  build(S) {
    const R = { set: cyc(S, 'sun'), mango: hero(S, 'mango'), book: group({ parent: S.scene }) };
    toonBox(R.book, 0x35457e, 1.02, 0.8, 0.1, [0, 0, 0], { r: 0.025 });
    toonBox(R.book, 0xfbf7ef, 0.97, 0.76, 0.085, [0.014, 0.012, -0.014], { r: 0.008 });
    card(R.book, 0.97, 0.76, (c, w, h) => {
      fill(c, '#35457e', w, h); c.strokeStyle = '#ffd166'; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36);
      txt(c, 'what happens', w / 2, h * 0.19, 98, '#fff'); txt(c, 'when AI takes', w / 2, h * 0.37, 98, '#fff'); txt(c, 'over the world?', w / 2, h * 0.55, 98, '#fff');
      drawAIFace(c, w / 2, h * 0.8, h * 0.24);
    }, [0, 0, 0.055], undefined, { res: 1024 });
    R.balloons = [[-0.62, 0.98], [-0.32, 1.2], [0.02, 1.02], [0.34, 1.24], [0.64, 0.98], [-0.02, 1.4]].map(([x, y], i) => {
      const g = group({ parent: S.scene });
      mesh(geo.sphere(0.2, 22, 16), toon([0xff5f6e, 0xffd23d, 0x3dc9ff, 0x54d66a, 0xc98aff, 0xff9a3d][i], { spec: 0.8 }), { parent: g, scale: [1, 1.2, 1] });
      mesh(geo.cone(0.045, 0.07, 10), toon(0x2a2d45), { parent: g, pos: [0, -0.26, 0] });
      const str = mesh(geo.cyl(0.006, 0.006, 1, 6), toon(0x2a2440, { flat: 1 }), { parent: S.scene, cast: false });
      return { g, str, x, y, i };
    });
    props.bookStack({ parent: S.scene, pos: [-1.05, 0, -0.1], n: 5 });
    R.rope = mesh(geo.cyl(0.014, 0.014, 1, 8), toon(0x8a5a3a), { parent: S.scene, cast: false });
    return R;
  },
  update(S, t, R) {
    const lift = tw(t, E5.carried - 0.1, E5.carried + 1.0, 0, 1, ease.inOut), drift = Math.max(0, t - E5.carried);
    const tug = 0.12 * bump(t, E5.carried - 0.45, 0.4);
    S.stage.cam([0, 1.4 + 0.15 * lift, 7.1 + 0.6 * lift], [0, 1.45 + 0.5 * lift, 0], 30);
    const h = R.mango, sway = 0.13 * Math.sin(drift * 3.4) * lift;
    h.reset(t).idle(t, 0.5); h.p.x = 0.1 + sway + 0.12 * drift * lift; h.p.y = 0.85 * lift + 0.05 * drift * lift; h.p.yaw = 0.1; h.p.rollZ = -sway * 0.8;
    h.mood([[0, 'happy'], [E5.carried - 0.4, 'surprise'], [E5.carried + 0.1, 'shock'], [E5.away + 0.25, 'deadpan']], t);
    if (t < E5.carried - 0.1) h.lookAt([0, 3.2, 1.5], 0.8);
    h.p.handR = [-0.64, 0.7, 0.12]; h.p.gripR = 'fist'; h.p.handL = [0.55, 0.2 + 0.16 * Math.sin(t * 9) * lift, 0.15]; h.p.gripL = 'open';
    if (lift > 0) h.walk(t * 1.8, 0.5 * lift);
    h.apply();
    const hand = h.handWorld('R');
    const bx = hand.x + 0.3 - 0.5 * sway, by = hand.y + 0.86 + tug + 0.06 * lift, bz = 0.05;
    R.book.position.set(bx, by, bz); R.book.rotation.set(-0.04, -0.06, 0.05 * Math.sin(t * 2.3) - sway * 0.6);
    const link = (m, a, b) => { const d = b.clone().sub(a), len = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, len, 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); };
    link(R.rope, hand, V3(bx - 0.32, by - 0.38, bz));
    R.balloons.forEach(({ g, str, x, y, i }) => {
      const p = V3(bx + x + 0.04 * Math.sin(t * 2 + i * 1.7) - sway * 0.3, by + y - 0.3 + 0.05 * Math.sin(t * 2.6 + i) + tug, bz - 0.1 + 0.05 * (i % 3));
      g.position.copy(p); g.rotation.z = -x * 0.3 + 0.05 * Math.sin(t * 3 + i);
      link(str, V3(bx + x * 0.45, by + 0.4, bz), p.clone().add(V3(0, -0.28, 0)));
    });
    chart(S);
  },
  sfx: [[R5.roll - T5e, 'paper'], [R5.roll - T5e + 0.05, 'slide', { pitch: 9, gain: -10 }], [E5.carried - 0.45, 'squeak', { pitch: 5 }], [E5.carried, 'boing', { gain: -3 }], [E5.carried + 0.1, 'wind', { dur: 1.5, gain: -10 }], [E5.away + 0.2, 'wobble', { gain: -10 }]],
  doc: { visual: 'The chart rolls up. The storybook “what happens when AI takes over the world?” is literally carried off by a bunch of balloons, and Mango, hanging on to its string, leaves the floor with it.',
    acting: 'Happy → startled tug → horrified flailing and pedalling feet → resigned deadpan to camera.', camera: 'Centred wide, tilting up gently with the lift.',
    env: 'Sunny studio.', audio: 'Roll-up, balloon squeak, boing, breeze.', transition: 'Holds for the next beat.' } };

export const shots = [s61a, s61b, s61c, s62a, s62b, s62c, s62d, s62e, s62f, s62g, s63a, s63b, s63c, s63d, s63e, s63f, s64a, s64b, s64c, s64d, s65a, s65b, s65c, s65d, s65e];
export const END = END_T;
