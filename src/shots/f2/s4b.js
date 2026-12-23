// SECTION 4 (second half) · beats 4.5 – 4.9 — the farm, the small sentences, the menus, “we heard it”, the reality check
import { THREE, mesh, geo, toon, group, kf, tw, clamp, lerp, ease, bump, pop, wobble, hash, canvasTex, W, H } from '../../engine/core.js';
import { FONT, drawAIFace } from '../../engine/overlay.js';
import { at, bs, section } from '../../engine/timeline2.js';
import { cast, extra } from '../../engine/cast.js';
import { Bird } from '../../engine/birds.js';
import { Cow, farm, barn, gate, railFence, lorry } from '../../engine/farm.js';
import { PrairieDog } from '../../engine/wild.js';
import * as ui from '../../engine/ui.js';
import * as tr from '../../engine/trui.js';
import * as rooms from '../../engine/rooms.js';
import * as stages from '../../engine/stages.js';
import * as nature from '../../engine/nature.js';
import * as city from '../../engine/city.js';
import * as props from '../../engine/props.js';
import * as K from '../../engine/petkit.js';
import * as F from '../../engine/fx.js';

const PI = Math.PI, START = bs('4.5') - 0.3, END_T = section(5).sting.start;
const D = (visual, acting, camera, env, audio, transition) => ({ visual, acting, camera, env, audio, transition });
const mv = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
/** camera move from [pos, target, fov] to [pos, target, fov] */
const dolly = (S, a, b, k) => S.stage.cam(mv(a[0], b[0], k), mv(a[1], b[1], k), lerp(a[2], b[2] ?? a[2], k));
const put = (h, x, z, yaw = 0, y = 0) => { h.p.x = x; h.p.y = y; h.p.z = z; h.p.yaw = yaw; return h; };
const people = (S, list) => { for (const h of Object.values(list)) S.scene.add(h.root); return list; };
const farmerCast = () => cast('grandpa', { hat: 'straw' });
const live = (state = 'listening') => (c, w, h, t = 0) => tr.drawLive(c, w, h, { from: 'cow', state, t, text: 'same grass.' });
/** a phone in the right hand; its screen faces the holder */
const phoneIn = (h, o = {}) => { const ph = props.phone(o); h.attach(ph.root, 'handR', { pos: [0, 0.1, 0.05], rot: [0.12, PI, 0], scale: o.size || 1.35 }); return ph; };

// ───────── start times ─────────
const T = {
  a5: START, b5: at('4.5', 'There') - 0.12, c5: at('4.5', "That's") - 0.1, d5: at('4.5', 'And in') - 0.12,
  a6: at('4.6', 'The first') - 0.12, b6: at('4.6', "It's:") - 0.12, c6: at('4.6', 'But') - 0.12, d6: at('4.6', 'Small') - 0.1, e6: at('4.6', 'Where') - 0.3, f6: at('4.6', "don't") - 0.24,
  a7: at('4.7', 'And') - 0.12, b7: at('4.7', 'Nobody') - 0.12, c7: at('4.7', 'Menus') - 0.12, d7: at('4.7', 'Some') - 0.12, e7: at('4.7', 'Some', 2) - 0.12, f7: at('4.7', 'And a') - 0.12,
  a8: at('4.8', 'Because') - 0.12, b8: at('4.8', 'You') - 0.12, c8: at('4.8', 'It is') - 0.14, d8: at('4.8', 'the animals') - 0.14, e8: at('4.8', 'The only') - 0.14,
  a9: at('4.9', 'Could') - 0.12, b9: at('4.9', 'because') - 0.12, c9: at('4.9', 'Some') - 0.12, d9: at('4.9', 'Others') - 0.12, e9: at('4.9', 'That argument') - 0.14, f9: at('4.9', 'The cow') - 0.12,
};

// ───────── 4.5 ─────────
const A5 = { point: at('4.5', 'points') - T.a5 };
const B5 = { n: at('4.5', 'twenty-five') - T.b5, end: at('4.5', 'chickens') - T.b5 };
const C5 = { three: at('4.5', 'three') - T.c5, every: at('4.5', 'every') - T.c5 };
const D5 = { turn: at('4.5', 'they') - T.d5 - 0.05, voice: at('4.5', 'voice') - T.d5 };

/** many tiny identical hens far away, merged into three meshes */
function farHens(parent, spots) {
  const merge = (parts) => {
    const P = [], N = [], U = [], I = []; const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3();
    for (const [g, pos, rotY, sc, off] of parts) {
      m.compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY), new THREE.Vector3(1, 1, 1));
      m.multiply(new THREE.Matrix4().makeTranslation(...off)).multiply(new THREE.Matrix4().makeScale(...sc)); nm.getNormalMatrix(m);
      const b = P.length / 3, gp = g.attributes.position, gn = g.attributes.normal, gu = g.attributes.uv;
      for (let i = 0; i < gp.count; i++) { v.fromBufferAttribute(gp, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); U.push(gu.getX(i), gu.getY(i)); }
      for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + b);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  };
  const s = geo.sphere(1, 12, 8), k = 1.5, each = (sc, off) => spots.map(([x, z, yw]) => [s, [x, 0, z], yw, sc.map((a) => a * k), off.map((a) => a * k)]);
  mesh(merge([...each([0.12, 0.12, 0.15], [0, 0.18, -0.02]), ...each([0.075, 0.09, 0.075], [0, 0.31, 0.09])]), toon(0xfffaf0), { parent });
  mesh(merge(each([0.02, 0.035, 0.05], [0, 0.41, 0.08])), toon(0xe8453c), { parent, cast: false });
  mesh(merge([...each([0.02, 0.018, 0.04], [0, 0.3, 0.18]), ...each([0.05, 0.05, 0.02], [0, 0.03, 0.02])]), toon(0xffb02e), { parent, cast: false });
}
const FLOCK = Array.from({ length: 36 }, (_, i) => { const r = Math.floor(i / 6), q = i % 6; return [15.4 + (q - 2.5) * (0.86 + r * 0.05) + (hash(i) - 0.5) * 0.36 + (r % 2) * 0.35, 6.6 - r * 0.95 + (hash(i + 50) - 0.5) * 0.35, (hash(i + 90) - 0.5) * 2.2]; });
FLOCK[2] = [15.15, 7.35, 0.35];                                       // the hen that speaks
const FAR = Array.from({ length: 250 }, (_, i) => { const r = Math.floor(i / 25), q = i % 25; return [15.5 + (q - 12) * 0.95 + (hash(i + 7) - 0.5) * 0.5, 7.5 - r * 0.98 + (hash(i + 3) - 0.5) * 0.45, (hash(i + 31) - 0.5) * 2.6]; }).filter(([x, z]) => Math.abs(x - 15.4) > 3.2 + (6.6 - z) * 0.05 || z < 1.2);
function henField(S) {
  const R = { F: farm(S, { coop: false, trees: true }) };
  R.hens = FLOCK.map(([x, z, yaw], i) => new Bird({ parent: S.scene, kind: 'hen', lod: i === 2 ? 0 : 1, seed: i + 3, pos: [x, 0, z], rot: [0, yaw, 0], scale: 1.5, colors: i % 5 === 3 ? Bird.RUSSET : undefined }));
  farHens(S.scene, FAR); return R;
}
function henLife(R, t, cam, turnAt = 1e9) {
  R.hens.forEach((b, i) => {
    b.reset(t).idle(t);
    const on = clamp((t - turnAt) / 0.14), ph = (t * 0.45 + hash(i + 5)) % 1, peck = i % 3 ? 0 : bump(ph, 0.1, 0.35), want = Math.atan2(cam[0] - FLOCK[i][0], cam[2] - FLOCK[i][1]) - FLOCK[i][2];
    b.p.peck = peck * (1 - on); b.p.headYaw = lerp(b.p.headYaw + 0.5 * Math.sin(t * 1.3 + i * 2), clamp(want, -1.5, 1.5), on); b.p.headPitch *= 1 - on; b.p.headTilt *= 1 - on;
  });
}

const s45 = [
  { id: '4.5a', start: T.a5,
    build(S) {
      const R = { F: farm(S) }; Object.assign(R, people(S, { man: farmerCast() })); R.ph = phoneIn(R.man, { draw: (c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); drawAIFace(c, w / 2, h / 2, w * 0.7); } });
      R.cow = new Cow({ parent: S.scene }); R.gate = gate({ parent: S.scene, pos: [1.75, 0, 14] });
      R.hens = [[12.8, 3], [13.6, 5], [14.8, 3.6], [12.2, 6]].map(([x, z], i) => new Bird({ parent: S.scene, kind: 'hen', lod: 1, seed: i, pos: [x, 0, z], rot: [0, i * 1.7, 0], scale: 1.4 })); return R;
    },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut); dolly(S, [[7.4, 5.4, 27], [2.0, 1.0, 0], 34], [[6.6, 3.3, 23], [2.6, 1.15, 6], 34], k);
      S.stage.light([-0.45, 0.8, 0.55], [2, 0, 8], 13); R.F.update(t);
      const c = R.cow; c.reset(t).idle(t); [c.p.x, , c.p.z] = R.F.anchors.cowFence; c.p.yaw = PI / 2; c.express('calm'); c.apply();
      R.hens.forEach((b, i) => { b.reset(t).idle(t); b.p.peck = bump((t * 0.5 + i * 0.3) % 1, 0.1, 0.4); b.apply(); });
      const h = R.man, up = tw(t, A5.point - 0.25, A5.point + 0.3, 0, 1, ease.outBack);
      h.reset(t).idle(t); put(h, 4.0, 14.9, lerp(0.35, -0.85, tw(t, A5.point - 0.45, A5.point + 0.2)));
      h.mood([[0, 'confused'], [A5.point - 0.1, 'hopeful'], [A5.point + 0.9, 'wow']], t); h.gesture('phone'); h.p.handR = mv([-0.1, 0.27, 0.39], [-0.06, 0.56, 0.5], up); h.p.lookY = lerp(-0.6, 0.1, up); h.p.headPitch += 0.2 * (1 - up); h.apply();
    },
    sfx: [[0, 'birds', { dur: 3, gain: -7 }], [0.25, 'hens', { dur: 2.8, gain: -8, pan: 0.5 }], [A5.point - 0.1, 'swish', { gain: -8 }], [A5.point + 0.2, 'tr_listen', { gain: -4 }]],
    doc: D('A bright farm in one wide picture: red barn, two paddocks, the cow at the fence, hens on the right. In front, the old farmer frowns at his phone, then turns and points it at his animals.', 'The farmer goes from puzzled to curious to quietly amazed; the cow and hens carry on.', 'High wide shot sinking towards the farmer’s shoulder.', 'Sunny farm, green hills, small clouds.', 'Birdsong, distant hens, the app’s soft listening tone; the music thins out.', 'Cut on “There” to the hens.') },
  { id: '4.5b', start: T.b5, build: henField,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut), cam = mv([15.4, 1.0, 9.7], [15.4, 6.4, 13.4], k);
      S.stage.cam(cam, mv([15.3, 0.4, 5.5], [15.4, 0.2, 3.0], k), 34); S.stage.light([-0.4, 0.8, 0.5], [15.4, 0, 4], lerp(5, 9, k)); R.F.update(t);
      henLife(R, t, cam); R.hens.forEach((b) => b.apply());
      ui.counter(S, t, { x: 960, y: 900, fn: (u) => 25e9 * ease.out(clamp((u - B5.n + 0.2) / (B5.end - B5.n + 0.2))), suffix: '+', size: 116, label: 'chickens alive right now', card: true, mono: true, tIn: 0.35 });
      tr.fact(S, t, { kind: 'real', corner: 'tr', t0: 0.3 });
    },
    sfx: [[0, 'hens', { dur: 4.3, gain: 1 }], [0.6, 'cluck', { gain: -8, pan: -0.4 }], [B5.n - 0.2, 'type_on', { gain: -10 }], [B5.end + 0.2, 'ding', { gain: -9 }], [2.6, 'cluck', { gain: -10, pan: 0.5, n: 2 }]],
    doc: D('Hens, and more hens: as the camera rises there is no end to them. A counter runs up to “chickens alive right now: 25,000,000,000+”. Pill: “real today”.', 'Every hen has its own business: pecking, looking about, shuffling.', 'Crane from hen height up and back, the flock always filling the frame.', 'The open field beside the paddocks, bright day.', 'A big soft murmur of hens, counter ticks.', 'Cut on “That’s about” to a studio.') },
  { id: '4.5c', start: T.c5,
    build(S) {
      const R = stages.cyc(S, 'sky'); R.ppl = [cast('teacher', { lod: 1 }), cast('gary', { lod: 1 }), cast('mom', { lod: 1 }), cast('kidB', { lod: 1 })]; R.ppl.forEach((h) => S.scene.add(h.root));
      R.hens = Array.from({ length: 12 }, (_, i) => new Bird({ parent: S.scene, kind: 'hen', lod: 1, seed: i + 2, colors: i % 4 === 2 ? Bird.RUSSET : undefined })); return R;
    },
    update(S, t, R) {
      dolly(S, [[0.3, 1.5, 8.2], [0, 0.92, 0], 30], [[-0.2, 1.4, 7.5], [0, 0.95, 0], 30], tw(t, 0, S.dur));
      R.ppl.forEach((h, i) => {
        const x = (i - 1.5) * 1.55, t3 = C5.three + 0.38 + i * 0.1; h.reset(t).idle(t); put(h, x, 0, 0);
        h.mood([[0, 'neutral'], [C5.three - 0.2, 'surprise'], [t3 + 0.35, ['happy', 'deadpan', 'happy', 'grin'][i]]], t); h.p.lookY = kf(t, [[0, -0.5], [t3 - 0.1, -0.5], [t3 + 0.1, 0.9], [t3 + 0.9, 0.9], [t3 + 1.1, 0]]); h.p.squash -= 0.06 * bump(t, t3 + 0.12, 0.25); h.apply();
        for (let j = 0; j < 3; j++) {
          const b = R.hens[i * 3 + j], t0 = C5.three - 0.42 + j * 0.4 + i * 0.05, q = h.headWorld(0, 0.33, 0); b.reset(t).idle(t); b.root.visible = t > t0; b.p.scale = 1.25 * Math.max(0.01, pop(t, t0, 0.25));
          if (j < 2) { b.p.x = x + (j ? 0.52 : -0.52); b.p.z = 0.3; b.p.yaw = j ? -0.3 : 0.3; } else { b.p.x = q.x; b.p.y = q.y; b.p.z = q.z; b.p.crouch = tw(t, t0 + 0.25, t0 + 0.6); b.p.y += 0.25 * (1 - tw(t, t0, t0 + 0.2, 0, 1, ease.in)); }
          b.hop((t - C5.every - i * 0.12 - j * 0.05) / 0.35, 0.12); b.apply();
        }
      });
      S.ov.label({ text: '3 each', x: 960, y: 200, size: 108, t, t0: C5.three + 0.55 }); tr.fact(S, t, { kind: 'real', corner: 'tr', t0: 0 });
    },
    sfx: [[0, 'swish', { gain: -8 }], [C5.three - 0.42, 'pop', { gain: -3 }], [C5.three, 'pop', { gain: -3, pitch: 3 }], [C5.three + 0.38, 'cluck'], [C5.three + 0.55, 'pop', { pitch: 6 }], [C5.every, 'cluck', { n: 2, gain: -7, pan: 0.4 }]],
    doc: D('A living pictogram: four people in a row; pop, pop, pop, each gets three hens, one either side and one settling on the head. Label: “3 each”. Pill: “real today”.', 'The people look down, then up at the hen on their hair; surprise melts into smiles (one stays deadpan).', 'Straight-on group shot, slow push-in.', 'Clean sky-blue studio.', 'Three rising pops, clucks.', 'Cut on “And in our story” back to the field.') },
  { id: '4.5d', start: T.d5, build: henField,
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut), cam = mv([15.0, 1.75, 11.0], [15.1, 1.45, 10.35], k);
      S.stage.cam(cam, [15.25, 0.62, 6.2], 32); S.stage.light([-0.4, 0.8, 0.5], [15.4, 0, 5], 6); R.F.update(t * (t < D5.turn ? 1 : 0) + (t < D5.turn ? 0 : D5.turn));
      henLife(R, t, cam, D5.turn); const b = R.hens[2]; b.p.headTilt += 0.35 * tw(t, D5.voice - 0.1, D5.voice + 0.2, 0, 1, ease.outBack); b.p.beak = bump(t, D5.voice + 0.35, 0.3) * 0.8; R.hens.forEach((q) => q.apply());
      tr.say(S, t, { text: 'hello?', from: 'chicken', at: b.headWorld(0, 0.17, 0), t0: D5.voice - 0.05, mood: 'quiet', size: 60 });
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.35 });
    },
    sfx: [[0, 'hens', { dur: D5.turn, gain: -1 }], [D5.turn - 0.05, 'music_stop', { dur: 2.6 }], [D5.turn, 'swish', { gain: -12 }], [D5.voice + 0.35, 'tr_ding', { gain: -6 }]],
    doc: D('The field again. In the same instant every hen stops and turns its head to us. Silence. From the one in front, a small bubble: “hello?” Pill: “made up (for now)”.', 'A murmuring flock, then a wall of still, round eyes; the front hen tilts her head.', 'Low, nearly still, the slightest push-in.', 'Same field; even the clouds seem to stop.', 'The hens and the music cut out together; one soft translation chime.', 'Cut to the cow at the fence.') },
];

// ───────── 4.6 ─────────
const A6 = { cow: at('4.6', 'cow') - T.a6, not: at('4.6', 'not') - T.a6 };
const B6 = { say: at('4.6', 'The grass') - T.b6, same: at('4.6', 'same') - T.b6, end: at('4.6', 'grass', 2, 'e') - T.b6 };
const E6 = { say: at('4.6', 'Where') - T.e6 }, D6 = { say: at('4.6', "I'm") - T.d6 }, F6 = { say: at('4.6', "don't") - T.f6, end: at('4.6', 'truck', 1, 'e') - T.f6 };

function tripod(parent, pos, yaw) {
  const g = group({ parent, pos, rot: [0, yaw, 0] }), m = toon(0x3a3a48);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; mesh(geo.cyl(0.018, 0.018, 1.05), m, { parent: g, pos: [0.16 * Math.sin(a), 0.51, 0.16 * Math.cos(a)], rot: [-0.3 * Math.cos(a), 0, 0.3 * Math.sin(a)] }); }
  const ph = props.phone({ parent: g, pos: [0, 1.18, 0], scale: 1.35 }); return { g, ph };
}
function crewSet(S) {
  const R = { F: farm(S), cow: new Cow({ parent: S.scene }) };
  Object.assign(R, people(S, { man: farmerCast(), a: cast('sciA'), b: cast('sciB'), snap: extra(12) }));
  R.tri = tripod(S.scene, [0.95, 0, 1.15], PI / 2 - 0.5);
  R.pad = props.clipboard({}); R.b.attach(R.pad, 'handL', { pos: [0, 0.08, 0.05], rot: [-0.9, 0, 0] });
  const cam = group({}); mesh(geo.rbox(0.24, 0.16, 0.12, 0.03), toon(0x2a2d45), { parent: cam }); mesh(geo.cyl(0.055, 0.055, 0.1), toon(0x55597a), { parent: cam, pos: [0, 0, 0.1], rot: [PI / 2, 0, 0] }); R.snap.attach(cam, 'body', { pos: [0, 0.34, 0.5] });
  return R;
}
/** the famous first interview; te = seconds since 4.6a started */
function crewPose(S, te, R, o) {
  R.F.update(te); const c = R.cow, A = o.sayAt;
  c.reset(te).idle(te, 0.7); [c.p.x, , c.p.z] = R.F.anchors.cowFence; c.p.yaw = PI / 2; c.express('deadpan'); c.p.chew = o.talk > 0 ? 0 : 0.8;
  c.p.headYaw += kf(te, [[0, -0.55], [A - 0.7, -0.55], [A - 0.25, 0.15], [A + 0.45, 0.15], [A + 0.9, -0.6]]); c.p.mouth = o.talk * 0.45 * Math.abs(Math.sin(te * 9)); c.apply();
  const eye = [-0.3, 1.35, 1];
  const spots = { a: [1.62, -0.35, -0.95], b: [3.12, 0.25, -0.95], man: [2.36, -0.75, -0.95], snap: [3.95, -0.2, -0.95] };
  for (const [n, [x, z, y]] of Object.entries(spots)) { const h = R[n]; h.reset(te).idle(te, 0.35); put(h, x, z, y); h.lookAt(eye); h.p.lean += 0.1; }
  R.a.gesture('plead'); R.man.gesture('think'); R.snap.gesture('holdBoth'); R.b.gesture('write');
  R.tri.ph.screen.redraw((q, w, h) => live(o.talk > 0 || te > A ? 'result' : 'listening')(q, w, h, te));
}
const s46 = [
  { id: '4.6a', start: T.a6, build: crewSet,
    update(S, t, R) {
      dolly(S, [[1.9, 2.3, 9.8], [0.85, 0.95, 0.3], 28], [[1.5, 1.8, 8.5], [0.85, 0.98, 0.3], 28], tw(t, 0, S.dur)); S.stage.light([-0.45, 0.8, 0.55], [0.6, 0, 0.6], 5);
      crewPose(S, t, R, { talk: 0, sayAt: T.b6 - T.a6 + B6.say });
      R.a.mood([[0, 'hopeful'], [A6.cow, 'wow']], t); R.b.mood([[0, 'determined'], [A6.not, 'hopeful']], t); R.man.mood([[0, 'neutral'], [1.2, 'worried'], [A6.not, 'hopeful']], t); R.snap.mood([[0, 'surprise'], [A6.cow, 'ooh']], t);
      const hold = tw(t, A6.cow, A6.cow + 0.5); for (const n of ['a', 'b', 'man', 'snap']) { const h = R[n]; h.p.squash += 0.035 * hold; h.apply(); }
      tr.chip(S, t, { from: 'cow', at: R.cow.headWorld(0, 0.62, 0), t0: 0.35, state: 'listening', size: 44 });
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0.2 });
    },
    sfx: [[0, 'birds', { dur: 4.3, gain: -10 }], [0.35, 'tr_listen', { gain: -5 }], [1.5, 'tr_think', { dur: 2.6, gain: -6 }], [2.0, 'cowbell', { gain: -14, pan: -0.4 }], [3.1, 'shutter', { gain: -8, pan: 0.5 }]],
    doc: D('A cow chews at a fence between two identical paddocks. Around a phone on a tripod: the farmer, two scientists and a photographer, leaning in and holding their breath. Chip: “cow · listening…”.', 'Hands clasped, chests full of air, nobody blinks; the cow is in no hurry.', 'Wide group shot, slow push-in.', 'The paddocks on a bright day, barn behind.', 'Birds, soft decoding ticks, one camera click.', 'Cut closer on “It’s”.') },
  { id: '4.6b', start: T.b6, build: crewSet,
    update(S, t, R) {
      dolly(S, [[1.5, 1.65, 6.1], [1.0, 1.14, 0.3], 31], [[1.4, 1.6, 5.7], [1.05, 1.16, 0.3], 31], tw(t, 0, S.dur, 0, 1, ease.out)); S.stage.light([-0.45, 0.8, 0.55], [0.6, 0, 0.6], 4);
      const te = t + T.b6 - T.a6; crewPose(S, te, R, { talk: t > B6.say && t < B6.end ? 1 : 0, sayAt: T.b6 - T.a6 + B6.say });
      const l = B6.same + 0.45, k = tw(t, l, l + 0.25); R.a.mood([[0, 'wow'], [B6.same, 'confused'], [l + 0.2, 'awkward']], t); R.b.mood([[0, 'hopeful'], [B6.same + 0.1, 'thinking'], [l + 0.35, 'proud']], t); R.man.mood([[0, 'hopeful'], [B6.same, 'happy']], t); R.snap.mood([[0, 'ooh'], [B6.same, 'confused']], t);
      if (k > 0) { R.a.lookAt([3.12, 1.0, 0.9], k * (1 - tw(t, l + 1, l + 1.2))); R.b.lookAt(t < l + 0.45 ? [1.62, 1.0, 0.4] : [2.9, 0.4, 1.0], k); }
      if (t > l + 0.5) { R.b.p.handR = [0.02 + 0.05 * Math.sin(t * 16), 0.3, 0.42]; R.b.nod(t, l + 0.6, 1); }
      for (const n of ['a', 'b', 'man', 'snap']) R[n].apply();
      tr.say(S, t, { text: 'the grass over there is the same grass.', from: 'cow', at: R.cow.headWorld(0, 0.52, 0), t0: B6.say - 0.4, maxWidth: 640 });
      tr.fact(S, t, { kind: 'made', corner: 'tr', t0: 0 });
    },
    sfx: [[B6.say, 'tr_ding'], [B6.same + 0.95, 'scribble', { gain: -5, pan: 0.4 }], [B6.same + 1.3, 'scribble', { gain: -8, pan: 0.4 }]],
    doc: D('The cow looks over the fence at the other paddock and delivers it, deadpan: “the grass over there is the same grass.” The scientists look at each other; one of them writes it down with reverence.', 'She turns away chewing; awe turns into confusion, then into careful note-taking.', 'Medium shot, cow on the left, the crew on the right.', 'Same fence; the two fields really are identical.', 'Translation chime, pencil on paper.', 'Cut on “But” to a grey afternoon.') },
  { id: '4.6c', start: T.c6,
    build(S) { const R = { F: farm(S, { time: 'overcast' }), cow: new Cow({ parent: S.scene }) }; R.ph = props.phone({ parent: S.scene, pos: [0, 1.4, 2.05], rot: [-0.12, PI / 2 - 0.5, 0], scale: 1.5 }); return R; },
    update(S, t, R) {
      dolly(S, [[1.75, 1.85, 4.3], [-1.9, 1.05, 0], 30], [[1.45, 1.8, 4.2], [-2.1, 1.05, 0], 30], tw(t, 0, S.dur, 0, 1, ease.linear)); S.stage.light([-0.3, 0.9, 0.4], [-2.5, 0, 0.5], 5.5); R.F.update(t);
      const c = R.cow; c.reset(t).idle(t); put(c, -4.3, -0.9, 0.75); c.express('calm'); c.p.graze = 1 - tw(t, 0.3, 1.6); c.p.headYaw += 0.25 * tw(t, 1.0, 1.9); c.apply();
      R.ph.screen.redraw((q, w, h) => live()(q, w, h, t));
    },
    sfx: [[0, 'wind', { dur: 2.3, gain: -10 }], [0.3, 'tr_think', { dur: 1.8, gain: -12 }]],
    doc: D('Later. The day has turned grey and the crew has gone; the phone is still on the fence post, listening. Behind it the cow lifts her head from the grass.', 'She raises her head slowly, as if remembering something.', 'Phone large in front, cow behind; a very slow drift.', 'Overcast paddock.', 'Light wind, the faint ticking of the app.', 'Soft cut on “Small ones”.') },
  { id: '4.6d', start: T.d6,
    build(S) { const R = { F: farm(S, { time: 'overcast' }), cow: new Cow({ parent: S.scene }) }; R.rain = F.rain({ parent: S.scene, pos: [-4.8, 0, 0.6], area: [6, 5], n: 110, height: 4 }); return R; },
    update(S, t, R) {
      dolly(S, [[-3.0, 1.6, 4.2], [-4.55, 1.2, -0.2], 28], [[-3.2, 1.55, 3.85], [-4.6, 1.2, -0.2], 28], tw(t, 0, S.dur, 0, 1, ease.linear)); S.stage.light([-0.3, 0.9, 0.4], [-5, 0, -0.8], 3.5); R.F.update(t); R.rain.update(t);
      const c = R.cow; c.reset(t).idle(t); put(c, -5.2, -1.2, 0.3); c.express('sad').express('worried', 0.55); c.p.headPitch += 0.2; c.p.shiver = 0.25 + 0.3 * bump(t, 0.4, 1.4); c.p.earL = c.p.earR = -0.6; c.p.lookY = kf(t, [[0, -0.5], [D6.say - 0.2, -0.5], [D6.say + 0.2, 0.15]]); c.p.headYaw += 0.1; c.p.mouth = 0.2 * bump(t, D6.say, 0.5); c.apply();
      F.rainOverlay(S, t, { amount: 0.25 }); tr.say(S, t, { text: "i'm cold.", from: 'cow', at: c.headWorld(0, 0.5, 0), t0: D6.say - 0.4, mood: 'quiet', size: 56 });
    },
    sfx: [[0, 'rain', { dur: 2.6, gain: -6 }], [D6.say, 'tr_ding', { gain: -9 }]],
    doc: D('Drizzle. The cow stands with her head low, shivering a little. A small quiet bubble: “i’m cold.”', 'Ears down, eyes on the grass, then up at us for a second.', 'Medium close, almost still.', 'Grey paddock in light rain.', 'Rain, one very soft chime.', 'Straight cut, same weather.') },
  { id: '4.6e', start: T.e6,
    build(S) { const R = { F: farm(S, { time: 'overcast' }), cow: new Cow({ parent: S.scene }) }; R.rain = F.rain({ parent: S.scene, pos: [-4.2, 0, 0.6], area: [7, 5], n: 70, height: 4 }); return R; },
    update(S, t, R) {
      dolly(S, [[-2.7, 2.0, 5.9], [-3.95, 0.95, -1.4], 30], [[-2.8, 1.95, 5.6], [-3.95, 0.95, -1.4], 30], tw(t, 0, S.dur, 0, 1, ease.linear)); S.stage.light([-0.3, 0.9, 0.4], [-4.3, 0, -1], 4); R.F.update(t); R.rain.update(t + 2);
      const c = R.cow, look = tw(t, 0.75, 1.15); c.reset(t).idle(t, 0.6); put(c, -5.2, -1.2, 0.3); c.express('sad').express('worried', 0.55); c.p.earL = c.p.earR = -0.8; c.p.headYaw = lerp(0.85, 0.05, look); c.p.headPitch = lerp(0.3, 0.05, look); c.p.lookX = lerp(0.8, 0.1, look); c.p.lookY = lerp(-0.5, 0.1, look); c.apply();
      tr.say(S, t, { text: 'where did my friend go?', from: 'cow', at: c.headWorld(0, 0.5, 0), t0: 0, decode: 0.1, mood: 'quiet', size: 56, maxWidth: 760 });
    },
    sfx: [[0, 'rain', { dur: 1.9, gain: -11 }]],
    doc: D('She looks at the flattened, empty patch of grass beside her, then at us. “where did my friend go?”', 'Ears down; the head turns slowly from the empty place to the lens and stays there.', 'Wider, so the empty place takes half of the frame. No move to speak of.', 'Same paddock, same drizzle, nobody next to her.', 'Only rain; no effect, no cue.', 'Cut on “I don’t like”.') },
  { id: '4.6f', start: T.f6,
    build(S) { const R = { F: farm(S, { time: 'overcast' }), cow: new Cow({ parent: S.scene }), L: lorry({ parent: S.scene }) }; Object.assign(R, people(S, { man: farmerCast() })); R.ph = phoneIn(R.man); return R; },
    update(S, t, R) {
      dolly(S, [[-3.7, 1.8, 5.4], [-2.7, 1.25, -6.5], 35], [[-3.75, 1.75, 5.1], [-2.8, 1.25, -6.5], 35], tw(t, 0, S.dur, 0, 1, ease.linear)); S.stage.light([-0.3, 0.9, 0.4], [-3, 0, -3], 8); R.F.update(t);
      const u = 0.835 + 0.036 * t, q = R.F.trackAt(u); R.L.root.position.set(...q.pos); R.L.root.rotation.y = q.yaw; R.L.update(t, 1.5, 0.5);
      const c = R.cow, st = tw(t, F6.say + 0.45, F6.say + 1.5), ph = -0.45 * st; c.reset(t).idle(t, 0.6).walk(ph, st > 0 && st < 1 ? 1 : 0); put(c, -5.35 - 0.12 * st, -1.2 + 0.33 * st, 0.32); c.express('worried'); c.p.earL = c.p.earR = -1; c.p.headYaw = kf(t, [[0, 0.95], [F6.say + 0.5, 0.95], [F6.say + 1.1, 0.35]]); c.p.lookX = 0.9; c.apply();
      const h = R.man, dn = tw(t, F6.end - 0.35, F6.end + 0.6); h.reset(t).idle(t, 0.5); put(h, -1.75, 0.7, -0.75); h.mood([[0, 'neutral'], [F6.say + 0.2, 'worried'], [F6.end + 0.1, 'sad']], t); h.gesture('phone'); h.p.handR = mv([-0.12, 0.45, 0.45], [-0.3, -0.02, 0.2], dn); h.lookAt([c.p.x, 1.3, c.p.z + 1]); h.p.headPitch += 0.18 * dn; h.apply();
      tr.say(S, t, { text: "i don't like that truck.", from: 'cow', at: c.headWorld(0, 0.5, 0), t0: 0, decode: 0.1, mood: 'quiet', size: 56, maxWidth: 760 });
    },
    sfx: [[0, 'truck', { dur: 2.5, gain: -5, pan: 0.4 }]],
    doc: D('Far behind the paddock an ordinary lorry rolls along the track. The cow’s ears go back and she takes one step away: “i don’t like that truck.” By the fence the farmer slowly lowers his phone.', 'She watches the lorry, then moves; his face goes from listening to thinking.', 'Deep composition: cow left, lorry in the distance, farmer right.', 'Overcast farm, the barn on the left.', 'A low, distant diesel; nothing else.', 'Hold into the silence, then cut indoors.') },
];

// ───────── 4.7 ─────────
const A7 = { fun: at('4.7', 'fun') - T.a7, unc: at('4.7', 'uncomfortable') - T.a7, inv: at('4.7', 'invention') - T.a7, his: at('4.7', 'history') - T.a7 };
const B7 = { cut: at('4.7', 'Nobody', 2) - T.b7 - 0.08 };
const C7 = { to: at('4.7', 'to') - T.c7, cut: at('4.7', 'differently') - T.c7 - 0.05 }, D7 = { swap: at('4.7', 'change') - T.d7, plate: at('4.7', 'plate') - T.d7 };
const E7 = { sw: at('4.7', 'switch') - T.e7, off: at('4.7', 'off') - T.e7, din: at('4.7', 'dinner') - T.e7 }, F7 = { field: at('4.7', 'field') - T.f7, sorry: at('4.7', 'apologize') - T.f7, end: at('4.7', 'chicken', 1, 'e') - T.f7 };

function fork(parent, bite) { const g = group({ parent }), m = toon(0xc9d2e4, { spec: 0.5 }); mesh(geo.cyl(0.012, 0.012, 0.22), m, { parent: g }); mesh(geo.rbox(0.055, 0.03, 0.014, 0.006), m, { parent: g, pos: [0, 0.12, 0] }); for (const x of [-0.021, 0, 0.021]) mesh(geo.cyl(0.006, 0.006, 0.07), m, { parent: g, pos: [x, 0.16, 0] }); if (bite) props.broccoli({ parent: g, pos: [0, 0.17, 0], scale: 0.42 }); return g; }
function vegPlate(parent, pos, big = 1) {
  const g = group({ parent, pos, scale: big }); props.plate({ parent: g });
  for (const [x, z, s] of [[-0.05, -0.03, 0.62], [0.045, -0.055, 0.55]]) props.broccoli({ parent: g, pos: [x, 0.02, z], scale: s });
  for (const [x, z, a] of [[0.05, 0.05, 0.5], [0.0, 0.07, 0.1]]) K.carrot({ parent: g, pos: [x, 0.05, z], rot: [0, a, 0.1], scale: 0.6 });
  for (const [x, z] of [[-0.09, 0.045], [-0.055, 0.085], [-0.105, 0.0]]) mesh(geo.sphere(0.032, 14, 10), toon(0xe8453c, { spec: 0.5 }), { parent: g, pos: [x, 0.045, z] }); return g;
}
const face = (c, w, h, o = {}) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); drawAIFace(c, w / 2, h / 2, w * 0.78, o); };
/** pencil doodles on the menu: hen, pig, cow. up 0..1 = looks up at the reader, bl = blink */
function doodle(c, kind, x, y, s, up, bl) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#5b5570'; c.fillStyle = '#5b5570'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; c.rotate(0.14 * (1 - up));
  const P = (fn, fill) => { c.beginPath(); fn(); if (fill) { c.save(); c.fillStyle = fill; c.fill(); c.restore(); } c.stroke(); };
  if (kind === 'hen') { P(() => { c.moveTo(-14, -30); c.quadraticCurveTo(-16, -48, -4, -38); c.quadraticCurveTo(2, -54, 8, -38); c.quadraticCurveTo(20, -46, 15, -30); }); P(() => { c.moveTo(-36, 46); c.bezierCurveTo(-34, 0, -30, -34, 0, -34); c.bezierCurveTo(30, -34, 34, 0, 36, 46); }, '#fffaf0'); P(() => { c.moveTo(-8, 4); c.lineTo(0, 18); c.lineTo(8, 4); c.closePath(); }); }
  if (kind === 'pig') { P(() => { c.moveTo(-32, -18); c.lineTo(-34, -44); c.lineTo(-12, -32); }); P(() => { c.moveTo(32, -18); c.lineTo(34, -44); c.lineTo(12, -32); }); P(() => c.ellipse(0, 4, 40, 38, 0, 0, 7), '#fffaf0'); P(() => c.ellipse(0, 16, 17, 12, 0, 0, 7)); for (const q of [-6, 6]) { c.beginPath(); c.arc(q, 16, 2.6, 0, 7); c.fill(); } }
  if (kind === 'cow') { for (const q of [-1, 1]) { P(() => { c.moveTo(q * 20, -30); c.quadraticCurveTo(q * 34, -36, q * 30, -54); }); P(() => c.ellipse(q * 44, -14, 15, 9, q * 0.3, 0, 7)); } P(() => { c.moveTo(-30, -20); c.bezierCurveTo(-28, -44, 28, -44, 30, -20); c.lineTo(27, 26); c.bezierCurveTo(22, 50, -22, 50, -27, 26); c.closePath(); }, '#fffaf0'); P(() => c.ellipse(0, 28, 26, 15, 0, 0, 7)); for (const q of [-9, 9]) { c.beginPath(); c.arc(q, 27, 3, 0, 7); c.fill(); } }
  for (const q of [-14, 14]) { c.fillStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.ellipse(q, -8, 9, 10 * Math.max(0.06, 1 - bl), 0, 0, 7); c.fill(); c.stroke(); if (bl < 0.7) { c.fillStyle = '#2a2438'; c.beginPath(); c.arc(q, lerp(-2, -9, up), 4.6, 0, 7); c.fill(); } }
  c.restore();
}
function paintMenu(c, w, h, t) {
  c.fillStyle = '#fbf3e0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7a2030'; c.lineWidth = 8; c.strokeRect(20, 20, w - 40, h - 40); c.lineWidth = 3; c.strokeRect(34, 34, w - 68, h - 68);
  c.fillStyle = '#7a2030'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 84px ${FONT}`; c.fillText('menu', w / 2, 100);
  [['chicken soup', '9', 'hen'], ['ham sandwich', '8', 'pig'], ['house burger', '12', 'cow'], ['garden salad', '7']].forEach(([n, p, k], i) => {
    const y = 235 + i * 158, t0 = C7.to - 0.1 + i * 0.14; c.fillStyle = '#2a2438'; c.font = `900 52px ${FONT}`; c.textAlign = 'left'; c.fillText(n, 215, y); c.textAlign = 'right'; c.fillText(p, w - 70, y); c.globalAlpha = 0.25; c.fillRect(215, y + 40, w - 285, 4); c.globalAlpha = 1;
    if (k) doodle(c, k, 130, y, 1.18, tw(t, t0, t0 + 0.22, 0, 1, ease.outBack), Math.max(bump(t, t0 + 0.42, 0.2), bump(t, t0 + 0.72, 0.18)));
  });
}
const hat = (parent) => { const g = group({ parent }); mesh(geo.cyl(0.2, 0.2, 0.025), toon(0xf0c860), { parent: g }); mesh(geo.cyl(0.1, 0.12, 0.12), toon(0xf0c860), { parent: g, pos: [0, 0.07, 0] }); mesh(geo.cyl(0.122, 0.125, 0.035), toon(0xe8453c), { parent: g, pos: [0, 0.03, 0] }); return g; };

const s47 = [
  { id: '4.7a', start: T.a7,
    build(S) {
      const rm = rooms.room(S, { w: 11, wallZ: -2.4, wall: 0x4f8f8b, wall2: 0x3f7a77, floor: 'wood', baseboard: 0xe8dcc0, look: { lightCol: 0xffe6c0 }, light: { dir: [-0.35, 0.85, 0.5], focus: [0, 0.6, -0.3], size: 4.5 } });
      rm.addToWall(rooms.windowWall({ view: 'sunset', w: 1.3, h: 1.2 }), -2.6, 1.8); rm.addToWall(rooms.poster({ text: 'home', bg: 0xffcf5a }), 2.6, 1.9); rooms.pendantLamp({ parent: S.scene, pos: [0, 2.35, -0.4], color: 0xff8a5a });
      rooms.diningTable({ parent: S.scene, pos: [0, 0, -0.2], w: 2.5, d: 1.05, color: 0xe2a866 });
      const seats = { mango: [-0.48, -1.0, 0], aunt: [0.48, -1.0, 0], old: [-1.62, -0.2, PI / 2 - 0.35], kid: [1.6, -0.2, -PI / 2 + 0.35] };
      for (const [x, z, y] of Object.values(seats)) rooms.chair({ parent: S.scene, pos: [x, 0, z], rot: [0, y, 0], color: 0xe85d5d });
      for (const [x, z] of [[-0.55, -0.45], [0.55, -0.45], [-0.98, -0.02], [0.98, -0.02]]) vegPlate(S.scene, [x, 0.665, z], 0.95);
      const R = { seats, ...people(S, { mango: cast('mango'), aunt: cast('aunt'), old: cast('grandpa'), kid: cast('kidA') }) }; R.forks = {}; for (const n of Object.keys(seats)) { R.forks[n] = fork(S.scene, n !== 'mango'); }
      R.ph = props.phone({ parent: S.scene, pos: [0, 0.86, 0.02], rot: [-0.25, 0, 0], scale: 1.5 }); mesh(geo.rbox(0.26, 0.05, 0.16, 0.02), toon(0x8a5a3a), { parent: S.scene, pos: [0, 0.685, -0.02] });
      R.pea = mesh(geo.sphere(0.03, 12, 8), toon(0x5fc24a), { parent: S.scene }); return R;
    },
    update(S, t, R) {
      dolly(S, [[0.15, 1.95, 5.3], [0, 0.95, -0.5], 32], [[0, 1.62, 3.9], [0, 0.94, -0.45], 31], tw(t, 0, S.dur, 0, 1, ease.inOut));
      R.ph.screen.redraw((c, w, h) => face(c, w, h, { blink: bump(t, A7.unc - 0.4, 0.2) + bump(t, A7.his + 0.35, 0.2) }));
      const P = [0, 0.8, 0.1], lk = { mango: [[0, P], [A7.unc, [0.48, 0.95, -0.6]], [A7.inv + 0.2, [-0.5, 0.7, -0.3]], [A7.his, P]], aunt: [[0, P], [A7.unc + 0.15, [0.55, 0.66, -0.4]], [A7.his + 0.1, P]], old: [[0, P], [A7.unc + 0.3, [-0.48, 1, -0.6]], [A7.his, P]], kid: [[0, P], [A7.unc + 0.1, [0.9, 0.66, 0]], [A7.inv, [-1.6, 1, -0.2]], [A7.his + 0.1, P]] };
      const md = { mango: [[0, 'surprise'], [A7.fun, 'worried'], [A7.unc, 'awkward'], [A7.his, 'worried']], aunt: [[0, 'shock'], [A7.unc, 'embarrassed'], [A7.his, 'worried']], old: [[0, 'surprise'], [A7.unc, 'sad'], [A7.his, 'confused']], kid: [[0, 'wow'], [A7.unc, 'worried'], [A7.his, 'surprise']] };
      for (const [n, [x, z, y]] of Object.entries(R.seats)) {
        const h = R[n]; h.reset(t).idle(t, 0.25); put(h, x + 0.1 * Math.sin(y), z + 0.1 * Math.cos(y), y); h.sit(0.42); h.mood(md[n], t); const L = lk[n]; let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++;
        h.lookAt(L[i][1], 0.8); const q = tw(t, L[i][0], L[i][0] + 0.2); if (i > 0 && q < 1) { h.p.headYaw *= q; h.p.headPitch *= q; }
        const lower = n === 'kid' ? tw(t, A7.his - 0.1, A7.his + 0.4) : 0; h.p.handR = [-0.34, 0.46 - 0.2 * lower, 0.4]; h.p.gripR = 'fist'; h.apply();
        const p = h.handWorld('R'); R.forks[n].position.set(p.x, p.y + 0.1, p.z); R.forks[n].rotation.set(0.15, 0, n === 'old' ? -0.2 : 0.1);
      }
      const f = R.forks.mango.position, d = clamp((t - A7.inv) / 0.36), b = clamp((t - A7.inv - 0.36) / 0.4); R.pea.position.set(f.x + 0.12 * b, lerp(f.y + 0.21, 0.7, d * d) + 0.12 * Math.sin(b * PI), f.z + 0.12 * d + 0.2 * b);
    },
    sfx: [[0, 'hum', { dur: 5.8, gain: -14 }], [A7.inv + 0.36, 'tick', { gain: -4 }], [A7.inv + 0.76, 'tick', { gain: -9 }], [1.6, 'clink', { gain: -14, pan: 0.4 }]],
    doc: D('Dinner at home. In the middle of the table stands the phone with its cheerful smiley. Mango, the aunt, grandpa and a kid sit frozen round it, forks in mid-air over plates of vegetables. One pea falls off a fork.', 'All eyes on the phone, then on each other, then on the plates, then back to the phone.', 'Table-wide shot, very slow push towards the phone.', 'A warm dining room at sunset.', 'Room hum and the tick of one pea.', 'Hard cut to a still.') },
  { id: '4.7b', start: T.b7,
    build(S) {
      const rm = rooms.room(S, { w: 16, wallZ: -1.6, wall: 0x8c86c8, wall2: 0x7a74b8, floor: 'carpet', baseboard: 0xe8e2f4, light: { dir: [-0.35, 0.85, 0.5], focus: [0, 0.8, -0.8], size: 5.5 } });
      const wb = rooms.whiteboard({ w: 2.3, h: 1.25, draw: (c, w, h) => { c.fillStyle = '#f7fafd'; c.fillRect(0, 0, w, h); c.fillStyle = '#3d5afe'; c.font = `900 ${h * 0.19}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('agenda:', w * 0.09, h * 0.2); } }); wb.root.position.set(-3, 1.5, -1.5); S.scene.add(wb.root);
      for (const x of [-3.9, -3, -2.1]) rooms.chair({ parent: S.scene, pos: [x, 0, -0.25], rot: [0, PI, 0], color: 0x4a5fa8 });
      rooms.diningTable({ parent: S.scene, pos: [3, 0, -0.5], w: 1.8, d: 0.8, color: 0xd8b07a }); props.ballotBox({ parent: S.scene, pos: [3, 0.66, -0.4], scale: 1.55, label: 'vote' });
      const R = { web: props.cobweb({ parent: S.scene, pos: [3.41, 1.31, -0.04], rot: [0, 0, -PI / 2], size: 0.34, spider: false }) }; R.web2 = props.cobweb({ parent: S.scene, pos: [2.6, 1.31, -0.04], size: 0.26, spider: true }); return R;
    },
    update(S, t, R) {
      const second = t > B7.cut, u = second ? (t - B7.cut) / (S.dur - B7.cut) : t / B7.cut;
      if (!second) S.stage.cam([-3.15 + 0.1 * u, 1.35, 3.0 - 0.1 * u], [-3, 1.22, -1], 32); else S.stage.cam([3.5 - 0.1 * u, 1.45, 2.4 - 0.12 * u], [3.0, 1.02, -0.4], 30);
      S.stage.light([-0.35, 0.85, 0.5], [second ? 3 : -3, 0.8, -0.8], 3); R.web.update?.(t); R.web2.update?.(t);
    },
    sfx: [[0.05, 'shutter', { gain: -8 }], [0.4, 'tick', { n: 2, gain: -8 }], [B7.cut, 'shutter', { gain: -8 }], [B7.cut + 0.4, 'creak', { gain: -16 }]],
    doc: D('Two quick stills. A meeting-room whiteboard that says “agenda:” and nothing else, in front of empty chairs. Then a ballot box with a cobweb over the slot.', 'No people; a small spider is the only one present.', 'Two locked-off shots with a hint of drift.', 'An empty meeting room; a table by the wall.', 'A camera click on each still, a clock ticking.', 'Hard cut to the restaurant.') },
  { id: '4.7c', start: T.c7,
    build(S) {
      const R = { set: rooms.restaurant(S, { seats: 4 }), ...people(S, { mango: cast('mango'), waiter: cast('waiter') }) };
      const g = R.ins = group({ parent: S.scene, pos: [0, 0, 40] }); mesh(geo.plane(8, 6), toon(0xc9394a, { flat: 1 }), { parent: g, pos: [0, 0, -0.4], cast: false }); mesh(geo.rbox(1.5, 1.72, 0.05, 0.04), toon(0x7a2030), { parent: g, pos: [0, 0, -0.03] });
      R.tex = canvasTex(800, 920, null, { dynamic: true }); mesh(geo.plane(1.4, 1.61), toon(0xffffff, { map: R.tex.tex, flat: 1, rim: 0 }), { parent: g, cast: false });
      R.th = [-1, 1].map((s) => { const q = group({ parent: g, pos: [s * 0.78, -0.62, 0.08], rot: [0, 0, s * 0.35] }); mesh(geo.sphere(1, 20, 14), toon(0xff9a2e), { parent: q, pos: [0, -0.06, -0.02], scale: [0.15, 0.19, 0.11] }); mesh(geo.capsule(0.055, 0.13), toon(0xff9a2e), { parent: q, pos: [-s * 0.13, 0.06, 0.05], rot: [0, 0, s * 1.1] }); mesh(geo.capsule(0.17, 0.7), toon(0x18b7a6), { parent: q, pos: [s * 0.12, -0.58, -0.04], rot: [0, 0, s * 0.18] }); return q; });
      R.bk = group({ parent: S.scene }); for (const s of [-1, 1]) { const q = group({ parent: R.bk }); mesh(geo.rbox(0.3, 0.42, 0.018, 0.008), toon(0x7a2030), { parent: q, pos: [s * 0.15, 0, 0] }); mesh(geo.plane(0.27, 0.39), toon(0xfbf3e0, { rim: 0 }), { parent: q, pos: [s * 0.15, 0, -0.012], rot: [0, PI, 0], cast: false }); R.bk['q' + s] = q; } return R;
    },
    update(S, t, R) {
      const cut = t >= C7.cut; R.ins.visible = !cut; R.bk.visible = cut;
      if (!cut) { const u = t / C7.cut; S.stage.cam([0.05, 0.12 - 0.06 * u, 43.35 - 0.25 * u], [0, -0.02, 40], 32); S.stage.light([-0.3, 0.6, 0.8], [0, 0, 40], 2); R.tex.redraw((c, w, h) => paintMenu(c, w, h, t)); R.ins.rotation.z = -0.02 + 0.015 * Math.sin(t * 1.5); return; }
      const u = t - C7.cut, k = tw(u, 0, S.dur - C7.cut); S.stage.cam([0.35 - 0.06 * k, 1.42, 3.0 - 0.12 * k], [0.12, 1.02, -1.0], 31);
      const a = R.set.anchors.seats[0], h = R.mango, shut = tw(u, 0.08, 0.7); h.reset(t).idle(t, 0.4); rooms.sitAt(h, a); h.mood([[0, 'worried'], [C7.cut + 0.55, 'awkward'], [C7.cut + 0.95, 'sheepish']], t);
      h.p.handL = [0.2, 0.26, 0.42]; h.p.handR = [-0.2, 0.26, 0.42]; h.p.gripL = h.p.gripR = 'fist'; h.p.lookX = 0.8 * tw(u, 0.6, 0.75); h.p.headYaw = 0.35 * tw(u, 0.62, 0.85); h.p.lookY = -0.6 * (1 - tw(u, 0.55, 0.75)); h.apply();
      const l = h.handWorld('L'), r = h.handWorld('R'); R.bk.position.set((l.x + r.x) / 2, l.y + 0.05, l.z + 0.06); R.bk.rotation.x = -0.35; R.bk.position.x += 0.15 * shut; R.bk['q-1'].rotation.y = lerp(-0.45, 0, shut); R.bk.q1.rotation.y = lerp(0.45, PI - 0.04, shut);
      const w = R.waiter; w.reset(t).idle(t); put(w, 0.98, -1.35, -0.45); w.mood([[0, 'relieved'], [C7.cut + 0.3, 'happy']], t); w.gesture('plead'); w.lookAt([a.pos[0], 1, a.pos[2]]); w.p.lean = 0.1; w.nod(t, C7.cut + 0.35, 1); w.talkAuto(t, u > 0.2 && u < 1.1 ? 1 : 0); w.apply();
      ui.bubble(S, t, { text: "it's been that kind of week.", at: w.headWorld(0, 0.4, 0), t0: C7.cut + 0.05, size: 54, maxWidth: 560 });
    },
    sfx: [[0, 'paper', { gain: -4 }], [C7.to - 0.1, 'scribble', { gain: -8 }], [C7.to + 0.32, 'blip', { gain: -10 }], [C7.to + 0.46, 'blip', { gain: -10, pitch: -3 }], [C7.to + 0.6, 'blip', { gain: -10, pitch: -7 }], [C7.cut + 0.05, 'bubble_pop', { gain: -6 }], [C7.cut + 0.65, 'pat', { gain: -5 }]],
    doc: D('A restaurant menu in Mango’s hands. Beside three of the dishes little pencil doodles – a hen, a pig, a cow – look up from the page and blink at him. He closes it slowly. The waiter, kindly: “it’s been that kind of week.”', 'The drawings blink one after another; Mango shrinks behind the closing menu; the waiter nods like a nurse.', 'His point of view on the page, then a medium two-shot.', 'A dark red restaurant with candles.', 'Paper, three tiny blips, the menu shutting.', 'Cut along the table on “Some people”.') },
  { id: '4.7d', start: T.d7,
    build(S) {
      const R = { set: rooms.restaurant(S, { seats: 4 }), ...people(S, { aunt: cast('aunt'), waiter: cast('waiter') }) }; R.set.chairs[1].visible = false; R.set.chairs[3].visible = false; R.set.plates.forEach((p) => { p.visible = false; });
      R.clo = group({ parent: S.scene }); props.plate({ parent: R.clo }); mesh(geo.sphere(0.15, 24, 16), toon(0xd3dae8, { spec: 0.9, shin: 40 }), { parent: R.clo, pos: [0, 0.03, 0], scale: [1, 0.85, 1] }); mesh(geo.sphere(0.026), toon(0xffc83d), { parent: R.clo, pos: [0, 0.175, 0] }); R.veg = vegPlate(S.scene, [0, 0, 0], 1.25); return R;
    },
    update(S, t, R) {
      dolly(S, [[-0.75, 1.45, 3.1], [0.12, 0.95, -1.0], 31], [[-0.6, 1.38, 2.75], [0.12, 0.95, -1.0], 31], tw(t, 0, S.dur));
      const a = R.set.anchors.seats[0], P = [a.place[0], 0.665, a.place[2] + 0.02], go = tw(t, D7.swap - 0.25, D7.swap + 0.3), dn = tw(t, D7.swap + 0.1, D7.plate - 0.1, 0, 1, ease.inOut);
      const w = R.waiter; w.reset(t).idle(t, 0.4); put(w, 0.72, -1.3, -0.45); w.mood([[0, 'neutral'], [D7.swap, 'happy'], [D7.plate, 'pleased']], t); w.lookAt([P[0], 0.8, P[2]]); w.p.lean = 0.14;
      const cl = mv([P[0] + 0.1, P[1], P[2] + 0.02], [1.25, 1.0, -0.85], go), vg = mv([0.28, 1.0, -0.72], [P[0] + 0.03, P[1], P[2]], dn); cl[1] += 0.15 * Math.sin(go * PI); w.p.handWorldL = [Math.max(cl[0], 0.7), cl[1] + 0.03, cl[2]]; w.p.handWorldR = [Math.max(vg[0] + 0.2, 0.2), vg[1] + 0.05, vg[2] - 0.02]; w.p.gripL = w.p.gripR = 'flat'; w.apply();
      R.clo.position.set(...cl); R.veg.position.set(...vg); R.veg.rotation.y = 0.5 * dn;
      const h = R.aunt; h.reset(t).idle(t); rooms.sitAt(h, a); h.mood([[0, 'awkward'], [D7.swap + 0.1, 'hopeful'], [D7.plate - 0.05, 'relieved'], [D7.plate + 0.4, 'happy']], t); h.lookAt(t < D7.swap + 0.5 ? cl : t < D7.plate ? vg : [0.72, 1.0, -0.9], 0.45); h.nod(t, D7.plate + 0.1, 2); h.apply();
    },
    sfx: [[D7.swap - 0.2, 'clink', { gain: -5 }], [D7.swap, 'swish', { gain: -9 }], [D7.plate - 0.1, 'clink'], [D7.plate + 0.1, 'sparkle', { gain: -14 }]],
    doc: D('The waiter lifts a covered dish away and sets down a plate piled with bright vegetables in front of the aunt.', 'She sits stiffly, then her shoulders drop and she nods twice, relieved; the waiter approves.', 'Three-quarter angle from the other side, slow push-in.', 'The same restaurant, candlelight.', 'Porcelain, a soft swish.', 'Cut to another table.') },
  { id: '4.7e', start: T.e7,
    build(S) { const R = { set: rooms.cafe(S, { time: 'evening' }), ...people(S, { brad: cast('brad') }) }; R.set.cups?.forEach((c) => { c.visible = false; }); R.ph = props.phone({ parent: S.scene, scale: 1.45 });
      const n = R.nap = group({}); mesh(geo.rbox(0.27, 0.27, 0.025, 0.012), toon(0xffffff), { parent: n, rot: [0, 0, PI / 4] }); mesh(geo.rbox(0.035, 0.27, 0.03, 0.012), toon(0xe8453c), { parent: n, rot: [0, 0, PI / 4], pos: [0.05, -0.05, 0.002] }); R.brad.attach(n, 'body', { pos: [0, 0.23, 0.31], rot: [-0.1, 0, 0], scale: 0.9 });
      vegPlate(S.scene, [R.set.anchors.seatA.place?.[0] ?? -0.2, 0.665, (R.set.anchors.seatA.place?.[2] ?? 0) + 0.02], 0.9); R.notes = F.musicNotes({ parent: S.scene, n: 4, size: 0.16, rise: 0.35, spread: 0.2 }); return R; },
    update(S, t, R) {
      const a = R.set.anchors.seatA, h = R.brad, yaw = 0.62, x = a.pos[0], z = a.pos[2]; dolly(S, [[x + 1.5, 1.4, z + 3.4], [x + 0.35, 0.98, z], 30], [[x + 1.4, 1.35, z + 3.15], [x + 0.35, 1.0, z], 30], tw(t, 0, S.dur));
      const nap = tw(t, E7.din - 0.12, E7.din + 0.16, 0, 1, ease.outBack), flip = tw(t, E7.off + 0.02, E7.off + 0.3), up = [x + 0.66, 0.96, z + 0.22], dn = [x + 0.62, 0.7, z + 0.34], p = mv(up, dn, flip);
      h.reset(t).idle(t); rooms.sitAt(h, a, { yaw }); h.mood([[0, 'thinking'], [E7.off, 'determined'], [E7.din, 'pleased']], t); h.p.handWorldL = flip < 1 ? [p[0] + 0.05, p[1] - 0.08, p[2] - 0.02] : null; if (flip >= 1) h.p.handL = t < E7.din + 0.2 ? [0.12, 0.34, 0.38] : [0.27, 0.07, 0.24];
      if (t > E7.din - 0.2) { h.p.handR = t < E7.din + 0.2 ? [-0.12, 0.34, 0.38] : [-0.27, 0.07, 0.24]; h.p.open = 0.22; h.p.mwidth = 0.35; h.p.smile = 0; h.p.headRoll += 0.08 * Math.sin((t - E7.din) * 9); h.p.lookX = -0.5; h.p.lookY = 0.6; } else h.lookAt(p); h.apply();
      R.ph.root.position.set(...p); R.ph.root.rotation.set(-0.1 + (PI / 2 + 0.1) * flip, 0.45 * (1 - flip), 0); R.ph.screen.redraw((c, w, q) => face(c, w, q, { blink: clamp((t - E7.sw) * 5) })); R.nap.visible = nap > 0.02; R.nap.scale.setScalar(Math.max(0.01, nap));
      const m = h.headWorld(0.62, -0.05, 0.4); R.notes.root.position.copy(m); R.notes.root.visible = t > E7.din + 0.1; R.notes.update(t - E7.din + 0.4);
      const k = pop(t, 0.22, 0.25) * (1 - tw(t, E7.din + 0.12, E7.din + 0.27)), on = 1 - tw(t, E7.sw + 0.12, E7.sw + 0.3), press = bump(t, E7.sw, 0.3);
      if (k > 0.01) S.ov.add((c) => { c.save(); c.translate(1420, 330); c.scale(k, k); c.fillStyle = '#141a33'; c.strokeStyle = '#63f5e1'; c.lineWidth = 6; c.beginPath(); c.roundRect(-330, -80, 660, 160, 44); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = `900 56px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(on > 0.5 ? 'translate: on' : 'translate: off', -285, 3);
        c.translate(225, 0); c.scale(1 - 0.1 * press, 1 - 0.1 * press); c.fillStyle = on > 0.5 ? '#63f5e1' : '#5a6484'; c.beginPath(); c.roundRect(-62, -34, 124, 68, 34); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(lerp(-28, 28, on), 0, 27, 0, 7); c.fill(); c.restore(); });
    },
    sfx: [[0.22, 'pop', { gain: -8 }], [E7.sw + 0.1, 'click', { gain: 2 }], [E7.off + 0.28, 'pat'], [E7.din - 0.1, 'swish', { gain: -8 }], [E7.din + 0.25, 'tweet', { gain: -9, pitch: -5 }]],
    doc: D('Another table. Brad flips a small toggle to “translate: off”, lays the phone face down, tucks in his napkin and whistles.', 'A brief thought, a decision, then perfect calm; the film does not judge him.', 'Neutral eye-level medium shot, slight push-in.', 'A small café in the evening.', 'Toggle click, phone on wood, a whistled phrase.', 'Cut outside on “And a surprising number”.') },
  { id: '4.7f', start: T.f7,
    build(S) {
      const R = { set: nature.countryRoad(S, { time: 'day', signs: ['← town', 'farm →'] }), ...people(S, { mango: cast('mango') }) };
      R.cars = [0xffc83d, 0x6fb8ff, 0xe8705a, 0x9fd87a].map((color, i) => { const c = city.oldCar({ color, smoke: false, parent: S.scene, pos: [0.42 + [0, 0.05, 0.35, 0.05][i], 0.02, -0.6 - i * 3.3], rot: [0, [0.02, -0.06, 0.1, 0.25][i], 0] }); if (!c.root.parent) S.scene.add(c.root); return c; });
      R.q = ['mom', 'gary', 'dave', 'teacher', 'optimist', 'boss'].map((n, i) => { const h = i < 2 ? cast(n) : cast(n, { lod: 1 }); S.scene.add(h.root); return h; });
      R.hen = new Bird({ parent: S.scene, kind: 'hen', scale: 1.5, seed: 9 }); R.hat = hat(S.scene); R.fl = nature.flowers({ parent: S.scene, pos: [-1.2, 0, 3.1], n: 6, area: [0.6, 0.3], seed: 5 }); return R;
    },
    update(S, t, R) {
      const k = tw(t, 0.9, F7.sorry - 0.25, 0, 1, ease.inOut), p = tw(t, F7.sorry, S.dur); dolly(S, [[2.4, 3.6, 7.6], [-0.4, 0.6, -2.6], 38], [[0.55 - 0.1 * p, 1.05, 5.75 - 0.25 * p], [-1.05, 0.72, 1.9], 32], k); S.stage.light([-0.4, 0.8, 0.5], [-0.8, 0, lerp(-1.5, 1.6, k)], lerp(8, 4, k)); R.set.update?.(t);
      R.q.forEach((h, i) => { const z = -0.35 - i * 0.95; h.reset(t).idle(t); put(h, -1.5 + 0.1 * Math.sin(i * 2), z, 0.15 + 0.2 * Math.sin(i * 3)); h.gesture(['plead', 'behind', 'holdBoth', 'chin', 'behind', 'cross'][i]); h.mood([[0, ['worried', 'sheepish', 'awkward', 'worried', 'sheepish', 'sad'][i]], [F7.end + 0.5, ['awkward', 'surprise', 'worried', 'worried', 'awkward', 'sad'][i]]], t); h.p.headRoll += (i % 2 ? 0.16 : -0.16) * tw(t, 0.7 + i * 0.15, 1.1 + i * 0.15); h.apply(); });
      const m = R.mango, sad = tw(t, F7.sorry - 0.3, F7.sorry + 0.1), up = tw(t, F7.end + 0.2, F7.end + 0.4); m.reset(t).idle(t, 0.5); put(m, -1.62, 1.85, 0.95, -0.14); m.p.footL = [0.14, 0.19, -0.2]; m.p.footR = [-0.14, 0.19, -0.2]; m.p.handL = [0.1, 0.16, 0.38]; m.p.handR = [-0.1, 0.16, 0.38];
      m.mood([[0, 'worried'], [F7.sorry - 0.1, 'sad'], [F7.end + 0.3, 'awkward']], t); m.lookAt([-0.4, 0.45, 2.45]); m.p.headPitch += 0.16 * sad * (1 - up); m.p.lean = 0.12 * sad; m.p.open = Math.max(m.p.open, 0.25 * Math.abs(Math.sin(t * 8)) * (t > F7.sorry && t < F7.sorry + 0.9 ? 1 : 0)); m.apply();
      const l = m.handWorld('L'), r = m.handWorld('R'); R.hat.position.set((l.x + r.x) / 2 + 0.05, (l.y + r.y) / 2 + 0.02, (l.z + r.z) / 2 + 0.05); R.hat.rotation.set(0.5, 0.95, 0.12 * Math.sin(t * 5));
      const b = R.hen; b.reset(t).idle(t, 0.5); b.p.x = -0.4; b.p.z = 2.45; b.p.yaw = -0.4; b.express('judging', tw(t, F7.end, F7.end + 0.2)); b.p.peck = bump(t, 0.4, 0.5) + bump(t, 1.5, 0.5); const lk = tw(t, F7.sorry + 0.2, F7.sorry + 0.32); b.p.headYaw = lerp(b.p.headYaw, -0.6, lk); b.p.headTilt = 0.45 * tw(t, F7.end - 0.1, F7.end + 0.1, 0, 1, ease.outBack); b.p.beak = 0.7 * bump(t, F7.end, 0.3); b.apply();
      ui.bubble(S, t, { text: "i'm… so sorry.", at: m.headWorld(-0.05, 0.56, 0), t0: F7.sorry - 0.05, t1: F7.end - 0.2, size: 58 });
      tr.say(S, t, { text: '…who are you?', from: 'chicken', at: b.headWorld(0, 0.17, 0), t0: F7.end - 0.12, decode: 0, size: 60, side: 'right' });
    },
    sfx: [[0, 'birds', { dur: 5, gain: -9 }], [0.3, 'footstep', { n: 2, gain: -10 }], [1.0, 'whoosh', { gain: -12 }], [F7.sorry - 0.05, 'bubble_pop', { gain: -5 }], [F7.end - 0.15, 'music_stop', { dur: 1.5 }], [F7.end - 0.12, 'tr_ding'], [F7.end + 0.1, 'cluck', { gain: -4 }]],
    doc: D('A country road lined with parked cars; a queue of people waits along the fence. At the front Mango kneels in the grass, hat in his hands: “i’m… so sorry.” The hen looks him up and down: “…who are you?”', 'Everyone in the queue fidgets with guilt; Mango bows his head; the hen tilts hers, unmoved; he freezes.', 'Crane from the whole line of cars down to a close two-shot with the hen.', 'Green countryside, bright day.', 'Birds, a sad little pause, music out, chime and a cluck.', 'Cut to the quiet paddock.') },
];

// ───────── 4.8 ─────────
const B8 = { moo: at('4.8', 'ignore') - T.b8 }, C8 = { say: 0.32 }, D8 = { exact: at('4.8', 'exactly') - T.d8, last: at('4.8', 'last') - T.d8 }, E8 = { heard: at('4.8', 'we heard') - T.e8 };
C8.stop = 0.72; C8.off = C8.stop + 0.35; C8.fetch = C8.off + 0.75; C8.lay = C8.fetch + 0.75;
const checks = canvasTex(256, 256, (c) => { c.fillStyle = '#d9604f'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(255,240,215,0.55)'; for (let i = 0; i < 4; i++) { c.fillRect(i * 64 + 8, 0, 14, 256); c.fillRect(0, i * 64 + 8, 256, 14); } c.fillStyle = 'rgba(120,30,40,0.35)'; for (let i = 0; i < 4; i++) { c.fillRect(i * 64 + 32, 0, 22, 256); c.fillRect(0, i * 64 + 32, 256, 22); } });
function fenceWalk(S) {
  const R = { F: farm(S, { time: 'overcast' }), cow: new Cow({ parent: S.scene }), ...people(S, { m1: cast('mango', { acc: ['headphones', 'scarf'] }), m2: cast('mango', { acc: ['headphones'] }) }) }; R.p1 = phoneIn(R.m1); R.p2 = phoneIn(R.m2);
  const cloth = toon(0xffffff, { map: checks.tex, rim: 0.2, side: THREE.DoubleSide }); R.fold = group({ parent: S.scene, pos: [0, 1.12, -1.55] }); mesh(geo.rbox(0.24, 0.05, 0.7, 0.02), cloth, { parent: R.fold, pos: [0, 0.06, 0] }); for (const s of [-1, 1]) mesh(geo.rbox(0.04, 0.42, 0.7, 0.018), cloth, { parent: R.fold, pos: [s * 0.11, -0.13, 0] });
  R.over = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.6, 1.0, 28, 1, true, -PI / 2, PI), cloth); R.over.rotation.set(-PI / 2, 0, 0); R.wrap = group({ parent: S.scene }); R.wrap.add(R.over); R.over.castShadow = true;
  R.sc = group({ parent: S.scene }); mesh(geo.rbox(0.1, 0.44, 0.05, 0.02), toon(0xe8453c), { parent: R.sc, pos: [0, -0.2, 0] }); mesh(geo.rbox(0.1, 0.3, 0.05, 0.02), toon(0xd43a34), { parent: R.sc, pos: [0.07, -0.13, 0.03] }); return R;
}
const WALK = (S, k) => dolly(S, [[6.9, 1.75, 0.75], [-0.4, 1.05, -0.15], 27], [[6.6, 1.72, 0.7], [-0.4, 1.05, -0.15], 27], k);
function cowSide(c, t, o = {}) { c.reset(t).idle(t, 0.8); put(c, -1.25, -0.35, 0); c.express(o.e || 'calm'); c.p.headYaw = o.yaw ?? 0.85; c.p.headPitch = 0.05; }
const s48 = [
  { id: '4.8a', start: T.a8,
    build(S) { return { F: farm(S, { time: 'overcast' }), cow: new Cow({ parent: S.scene }) }; },
    update(S, t, R) {
      dolly(S, [[1.95, 1.5, 3.35], [-0.36, 1.36, 1.05], 25], [[1.8, 1.48, 3.1], [-0.36, 1.36, 1.05], 25], tw(t, 0, S.dur, 0, 1, ease.linear)); S.stage.light([-0.2, 0.75, 0.6], [-0.6, 0.8, 1], 2.6); R.F.update(t);
      const c = R.cow; c.reset(t).idle(t, 0.7); [c.p.x, , c.p.z] = R.F.anchors.cowFence; c.p.yaw = PI / 2; c.express('calm'); c.p.chew = 0; c.p.headYaw = -0.72; c.p.lookX = -0.1; c.p.lookY = 0; c.p.squash += 0.01 * Math.sin(t * 2.2); c.p.blink = bump(t, 1.15, 0.32); c.p.earL += 0.3 * bump(t, 1.9, 0.3); c.apply();
    },
    sfx: [[0, 'wind', { dur: 2.6, gain: -13 }]],
    doc: D('The cow at the fence, close, looking straight at us. Nothing else.', 'She breathes, blinks once, flicks an ear.', 'Close-up, barely moving in.', 'Grey, soft afternoon light.', 'A little wind.', 'Cut wide on “You can”.') },
  { id: '4.8b', start: T.b8, build: fenceWalk,
    update(S, t, R) {
      WALK(S, tw(t, 0, S.dur)); S.stage.light([0.35, 0.85, 0.3], [-0.4, 0, -0.2], 4); R.F.update(t); R.m2.root.visible = R.p2.root.visible = R.wrap.visible = R.sc.visible = false;
      const c = R.cow, mo = bump(t, B8.moo, 1.1); cowSide(c, t); c.p.mouth = 0.75 * mo; c.p.headPitch -= 0.22 * mo; c.apply();
      const m = R.m1, z = lerp(-1.35, 2.75, t / S.dur); m.reset(t).idle(t, 0.4); put(m, 0.85, z, 0.12); m.walk(t * 1.7, 0.9); m.mood([[0, 'pleased']], t); m.gesture('phone'); m.p.lookY = -0.7; m.p.headPitch += 0.22; m.p.headRoll += 0.07 * Math.sin(t * 7); m.apply();
      tr.raw(S, t, { text: 'moo.', at: c.headWorld(0, 0.3, 0.2), t0: B8.moo + 0.1, size: 84, color: '#ffffff', seed: 2 });
    },
    sfx: [[B8.moo, 'moo'], [0.1, 'footstep', { n: 4, gain: -10 }]],
    doc: D('The cow lows over the fence: “moo.” Mango strolls past in headphones, eyes on his phone, and does not turn.', 'She calls after him; he bobs to his music.', 'Side-on, level with the fence; remember this framing.', 'Overcast paddock, folded blanket on the fence rail.', 'One moo, footsteps on grass.', 'Cut to the same walk again.') },
  { id: '4.8c', start: T.c8, build: fenceWalk,
    update(S, t, R) {
      WALK(S, tw(t, 0, S.dur)); S.stage.light([0.35, 0.85, 0.3], [-0.4, 0, -0.2], 4); R.F.update(t);
      const bare = t > C8.off + 0.12, m = bare ? R.m2 : R.m1; R.m1.root.visible = !bare; R.m2.root.visible = bare;
      const c = R.cow, warm = tw(t, C8.lay + 0.35, C8.lay + 0.8); cowSide(c, t, { e: t > C8.lay + 0.3 ? 'content' : 'sad', yaw: lerp(0.85, 0.75, warm) }); c.p.shiver = 0.3 * (1 - warm); c.p.earL = c.p.earR = lerp(-0.6, 0.1, warm); c.p.blink = bump(t, C8.lay + 0.75, 0.3); c.apply();
      const z = kf(t, [[0, -1.35], [C8.stop, -0.05, ease.linear], [C8.fetch - 0.1, 0.0], [C8.fetch + 0.35, -1.2], [C8.lay + 0.1, -1.3], [C8.lay + 0.9, -1.75]]), mvg = (t < C8.stop ? 1 : 0) + bump(t, C8.fetch - 0.1, 0.5) + bump(t, C8.fetch + 0.35, 0.5);
      const reach = tw(t, C8.lay - 0.1, C8.lay + 0.3) * (1 - tw(t, C8.lay + 0.42, C8.lay + 0.75)); m.reset(t).idle(t, 0.4); put(m, 0.85 - 0.22 * tw(t, C8.fetch, C8.lay), z, kf(t, [[0, 0.12], [C8.stop, 0.12], [C8.stop + 0.25, 0.35], [C8.fetch - 0.1, 0.1], [C8.fetch + 0.15, -2.2], [C8.fetch + 0.4, -1.9], [C8.lay, -0.75], [C8.lay + 0.4, -0.6], [C8.lay + 0.8, 0.45]]), 0.26 * reach); if (mvg > 0.05) m.walk(t * 1.7, 0.9 * Math.min(1, mvg));
      m.mood([[0, 'pleased'], [C8.stop - 0.15, 'surprise'], [C8.stop + 0.35, 'worried'], [C8.fetch - 0.25, 'determined'], [C8.lay + 0.4, 'relieved']], t);
      if (t < C8.stop + 0.1) { m.gesture('phone'); m.p.lookY = -0.7 * (1 - tw(t, C8.stop - 0.2, C8.stop)); m.p.headPitch += 0.22 * (1 - tw(t, C8.stop - 0.2, C8.stop)); }
      else if (t < C8.fetch - 0.05) { const o = tw(t, C8.off, C8.off + 0.3); m.p.handL = [0.16, lerp(0.48, 0.32, o), lerp(0.24, 0.42, o)]; m.p.handR = [-0.16, lerp(0.48, 0.32, o), lerp(0.24, 0.42, o)]; if (t < C8.off + 0.25 || t > C8.off + 0.5) m.lookAt([-1.1, 1.3, 0.9]); else { m.p.lookY = -0.7; m.p.headPitch += 0.2; } }
      else if (t < C8.lay - 0.1) { m.p.handL = [0.2, 0.34, 0.42]; m.p.handR = [-0.2, 0.34, 0.42]; }
      else if (t < C8.lay + 0.72) { m.p.handWorldL = [lerp(0.35, -0.55, reach), lerp(1.0, 1.3, reach), z + 0.45]; m.p.handWorldR = [lerp(0.35, -0.55, reach), lerp(1.0, 1.3, reach), z + 0.05]; m.lookAt([-1.1, 1.3, 0.9], 0.8); } else { m.gesture('holdBoth'); m.lookAt([-1.1, 1.3, 0.9]); }
      m.apply(); R.p1.root.visible = t < C8.stop + 0.1; R.p2.root.visible = false;
      const l = m.handWorld('L'), r = m.handWorld('R'), hold = [(l.x + r.x) / 2, (l.y + r.y) / 2, (l.z + r.z) / 2]; R.sc.visible = bare; const drop = tw(t, C8.fetch - 0.05, C8.fetch + 0.1); R.sc.position.set(...mv([hold[0], hold[1] + 0.08, hold[2]], [0.13, 1.13, 0.55], drop));
      const got = t > C8.fetch + 0.3, laid = tw(t, C8.lay - 0.05, C8.lay + 0.3); R.fold.position.set(...(got ? [hold[0], hold[1] - 0.05, hold[2]] : [0, 1.12, -1.55])); R.fold.visible = laid < 0.3;
      R.wrap.visible = laid >= 0.3; R.wrap.position.set(lerp(-0.4, -1.25, laid), lerp(1.3, 0.93, laid) + 0.2 * Math.sin(laid * PI) + c.p.bounce, -0.55); R.wrap.scale.set(lerp(0.5, 1, laid), 1, 1); R.wrap.rotation.z = -0.5 * (1 - laid);
      tr.say(S, t, { text: "i'm cold.", from: 'cow', at: c.headWorld(0, 0.45, 0), t0: 0.04, decode: 0.2, t1: C8.lay + 0.6, mood: 'quiet', size: 58 });
    },
    sfx: [[0, 'wind', { dur: 4, gain: -14 }], [0.1, 'footstep', { n: 2, gain: -10 }], [0.36, 'tr_ding', { gain: -7 }], [C8.off, 'rustle', { gain: -8 }], [C8.fetch + 0.3, 'rustle', { gain: -8 }], [C8.lay + 0.15, 'swish', { gain: -9 }]],
    doc: D('The same walk, the same framing. But this time a quiet bubble appears: “i’m cold.” He stops in mid-step, takes off his scarf, sees that it is far too small, fetches the blanket from the fence rail and lays it over her back.', 'Surprise, then worry, a second of hesitation, then he simply does it; her ears come up.', 'Identical framing to the shot before.', 'Overcast paddock.', 'Footsteps stop; one soft chime; cloth.', 'Cut on “the animals”.') },
  { id: '4.8d', start: T.d8,
    build(S) {
      S.stage.look({ skyTop: 0xf2e6cc, skyBottom: 0xf2e6cc, fogNear: 200, fogFar: 400 }); const R = { side: [] };
      const sky = canvasTex(512, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6fb4ee'); g.addColorStop(1, '#d6f0ff'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#6cc070'; c.beginPath(); c.ellipse(110, 400, 230, 120, 0, 0, 7); c.fill(); c.fillStyle = '#56ad68'; c.beginPath(); c.ellipse(430, 420, 240, 130, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; for (const [x, y, r] of [[120, 110, 26], [150, 100, 34], [185, 112, 26], [380, 170, 20], [405, 162, 28], [432, 172, 20]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });
      for (const s of [-1, 1]) {
        const g = group({ parent: S.scene, pos: [s * 2.03, 0, 0], rot: [0, -Math.atan(s * 2.03 / 26), 0] }); mesh(geo.plane(4.3, 4.4), toon(0xffffff, { map: sky.tex, flat: 1, rim: 0 }), { parent: g, pos: [0, 1.0, -3.4], cast: false }); mesh(geo.plane(4.0, 6), toon(0x8ed861, { rim: 0 }), { parent: g, pos: [0, 0, -0.8], rot: [-PI / 2, 0, 0], cast: false });
        barn({ parent: g, pos: [-0.75, 0, -2.6], scale: 0.17 }); railFence({ parent: g, len: 3.9, pos: [0, 0, -1.15], h: 0.8, span: 1.3 });
        const cow = new Cow({ parent: g }), hens = [0, 1, 2].map((i) => new Bird({ parent: g, kind: 'hen', lod: 1, seed: i + 2, colors: i === 1 ? Bird.RUSSET : undefined })), man = farmerCast(); g.add(man.root); const ph = s > 0 ? phoneIn(man, { size: 1.7, draw: (c, w, h) => face(c, w, h) }) : null; if (ph) { man.attach(ph.root, 'handR', { pos: [0, 0.12, 0.06], rot: [0.1, PI - 2.4, 0], scale: 1.7 }); } R.side.push({ g, cow, hens, man, ph });
      } return R;
    },
    update(S, t, R) {
      const k = tw(t, 0, S.dur, 0, 1, ease.linear), fov = 9.9 - 0.15 * k; S.stage.cam([0, 3.6, 26], [0, 1.0, 0], fov); S.stage.light([-0.4, 0.8, 0.6], [0, 0.6, -0.5], 4.6);
      R.side.forEach((q) => {
        const c = q.cow; c.reset(t).idle(t, 0.7); c.p.scale = 0.78; c.p.x = -0.55; c.p.z = -0.25; c.p.yaw = 0.75; c.express('calm'); c.p.headYaw -= 0.3; c.apply();
        q.hens.forEach((b, i) => { b.reset(t).idle(t); b.p.scale = 0.95; b.p.x = [0.28, -1.25, 0.05][i]; b.p.z = [0.6, 0.75, 0.95][i]; b.p.yaw = [0.5, 0.9, -0.7][i]; b.p.peck = i === 2 ? bump((t * 0.45) % 1, 0.2, 0.4) : 0; b.apply(); });
        const h = q.man; h.reset(t).idle(t, 0.6); h.p.scale = 0.95; put(h, 1.02, 0.1, -0.5); h.express('neutral'); h.p.handR = [-0.42, 0.27, 0.36]; h.p.gripR = 'fist'; h.p.lookX = -0.2; h.apply();
      });
      const X = [480, 1440], bw = 800, bh = 640, y0 = 150;
      S.ov.add((c) => { c.save(); c.fillStyle = '#f2e6cc'; c.beginPath(); c.rect(0, 0, W, H); X.forEach((x) => c.roundRect(x - bw / 2, y0, bw, bh, 26)); c.fill('evenodd'); c.strokeStyle = '#fffdf6'; c.lineWidth = 22; X.forEach((x) => { c.beginPath(); c.roundRect(x - bw / 2 - 4, y0 - 4, bw + 8, bh + 8, 30); c.stroke(); }); c.restore(); });
      ['last year', 'this year'].forEach((s, i) => ui.handwrite(S, t, { text: s, x: X[i], y: 890, size: 86, color: '#2a2438', outline: false, rot: i ? 0.02 : -0.02, t0: 0.15 + i * 0.35, dur: 0.4 }));
      const q = R.side[1].ph.root; q.updateWorldMatrix(true, false); const p = S.stage.project(new THREE.Vector3().setFromMatrixPosition(q.matrixWorld)); ui.circleMark(S, t, { x: p[0], y: p[1], rx: 88, ry: 104, t0: D8.last - 0.55, color: '#e8453c', width: 13 });
    },
    sfx: [[0.05, 'paper', { gain: -6 }], [0.5, 'paper', { gain: -8 }], [D8.last - 0.55, 'scribble', { gain: -3, pan: 0.4 }]],
    doc: D('Two identical pictures side by side, “last year” and “this year”: same cow, same hens, same farmer, same poses. A hand-drawn circle finds the only difference: the phone in the farmer’s hand.', 'Both halves move in perfect step: the same blink, the same peck.', 'Locked, flat, like a spot-the-difference page.', 'Cream paper, two framed farm pictures.', 'Paper, one pencil stroke.', 'Cut to the real phone at dusk.') },
  { id: '4.8e', start: T.e8,
    build(S) {
      const R = { F: farm(S, { time: 'dusk', look: { shadeCol: 0xb08ab8 } }), cow: new Cow({ parent: S.scene }), ...people(S, { man: farmerCast() }) }; R.ph = phoneIn(R.man, { size: 1.5 }); R.man.attach(R.ph.root, 'handR', { pos: [0, 0.2, 0.03], rot: [0.12, PI, 0], scale: 1.5 });
      R.hens = [[12.6, 4.5], [13.6, 2.4], [14.8, 4.0], [12.0, 6.6], [15.4, 1.8]].map(([x, z], i) => new Bird({ parent: S.scene, kind: 'hen', lod: 1, seed: i, pos: [x, 0, z], rot: [0, i * 1.7 - 2, 0], scale: 1.4 })); return R;
    },
    update(S, t, R) {
      const k = tw(t, 0.5, S.dur - 0.5, 0, 1, ease.inOut); dolly(S, [[4.35, 1.35, 13.0], [3.62, 1.12, 11], 27], [[6.6, 6.6, 27], [2.6, 1.0, -3], 36], k); S.stage.light([-0.25, 0.6, 0.8], mv([3, 0.8, 11], [2, 0, 2], k), lerp(2.5, 14, k)); R.F.update(t);
      const c = R.cow; c.reset(t).idle(t); [c.p.x, , c.p.z] = R.F.anchors.cowFence; c.p.yaw = PI / 2; c.p.headYaw = -0.3; c.express('calm'); c.apply(); R.hens.forEach((b, i) => { b.reset(t).idle(t); b.p.crouch = i % 2 ? 0.9 : 0; b.apply(); });
      const h = R.man; h.reset(t).idle(t, 0.5); put(h, 2.75, 11.3, PI + 0.25); h.p.handR = [-0.5, 0.52, 0.22]; h.p.gripR = 'fist'; h.p.elbowR = [-1, -0.5, 0]; h.apply(); R.ph.screen.redraw((q, w, hh) => face(q, w, hh, { blink: bump(t, 0.7, 0.2) }));
      const b = R.hens, sm = { mood: 'quiet', size: 42, decode: 0.2 }; tr.say(S, t, { ...sm, text: "i'm cold.", from: 'cow', at: c.headWorld(0, 0.6, 0), t0: 1.7 }); tr.say(S, t, { ...sm, text: 'hello?', from: 'chicken', at: b[1].headWorld(0, 0.3, 0), t0: 2.75 }); 
      S.ov.label({ text: 'we heard it.', x: 960, y: 960, size: 72, t, t0: E8.heard + 0.35 });
    },
    sfx: [[0, 'cricket', { gain: -14 }], [1.6, 'cricket', { gain: -15, pan: -0.5 }], [1.95, 'tr_ding', { gain: -12, pan: -0.3 }], [3.0, 'tr_ding', { gain: -13, pan: 0.5 }], [3.6, 'cowbell', { gain: -16, pan: -0.4 }]],
    doc: D('The smiley on the farmer’s phone; the camera draws back and back until the whole farm lies there at dusk, with small quiet bubbles over the fields. Small label: “we heard it.”', 'The farmer stands still, holding the phone up like a lantern.', 'One long, slow pull back from the phone to the widest view.', 'The farm at dusk, long shadows.', 'Crickets, two faint chimes, a distant cowbell.', 'Hold, then the reality check.') },
];

// ───────── 4.9 ─────────
const A9 = { row: 0.62, honest: at('4.9', 'Honest') - T.a9, nobody: at('4.9', 'nobody') - T.a9 }, B9 = { inside: at('4.9', "what's") - T.b9 + 0.1 };
const C9 = { words: at('4.9', 'words') - T.c9, close: at('4.9', 'something') - T.c9 }, D9 = { alarm: at('4.9', 'smoke') - T.d9, real: at('4.9', 'real') - T.d9, zero: at('4.9', 'zero') - T.d9 };
const E9 = { real: at('4.9', 'real', 2) - T.e9 }, F9 = { ours: at('4.9', 'ours') - T.f9, op: at('4.9', 'opinions') - T.f9 };

/** a row on the reality-check board with an open question mark (the library's own rows are ticks: real / made up) */
function openRow(S, t, rect, i, lines, at0, size = 50) {
  const r = rect.rows[i], k = clamp((t - at0) / 0.55), q = pop(t, at0, 0.3); if (k <= 0) return;
  S.ov.add((c) => { c.save(); c.translate(r.x + 58, r.y + r.h / 2); c.scale(q, q); c.fillStyle = '#ffc83d'; c.beginPath(); c.arc(0, 0, 41, 0, 7); c.fill(); ui.drawIcon(c, 'question', 0, 0, 60, '#1d1420', { k: 1 }); c.restore();
    c.save(); c.font = `900 ${size}px ${FONT}`; c.fillStyle = '#1d1420'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.beginPath(); c.rect(r.x + 118, r.y - 10, (r.w - 110) * k, r.h + 20); c.clip(); lines.forEach((l, j) => c.fillText(l, r.x + 124, r.y + r.h / 2 + (j - (lines.length - 1) / 2) * size * 1.12)); c.restore(); });
}
const STRIP = { x: 90, y: -142, w: 1080, rows: [{ text: '', kind: 'real', at: 1e8 }] };           // only the row of the board hangs into the frame
const strip = (S, t, lines, at0) => { ui.realityCheck(S, t, { ...STRIP, t0: -0.1 }); openRow(S, t, ui.realityCheck.rect(STRIP), 0, lines, at0, 47); };

function labSet(S, o = {}) {
  const R = { L: stages.lab(S), ...people(S, { a: cast('sciA'), b: cast('sciB') }) }; R.L.bench.visible = !!o.bench;
  R.L.screen.draw((c, w, h) => { c.fillStyle = '#141a33'; c.fillRect(0, 0, w, h); tr.drawWave(c, w * 0.08, h * 0.25, w * 0.84, h * 0.5, { kind: 'speech', color: '#63f5e1', seed: 3 }); }); return R;
}
function board(S, x, z, yaw, draw) {
  const g = group({ parent: S.scene, pos: [x, 0, z], rot: [0, yaw, 0] }), wb = rooms.whiteboard({ w: 1.75, h: 1.05, draw }); wb.root.position.set(0, 1.18, 0); g.add(wb.root);
  for (const q of [-0.8, 0.8]) { mesh(geo.cyl(0.025, 0.025, 1.5), toon(0x9aa3b8), { parent: g, pos: [q, 0.75, -0.06] }); mesh(geo.rbox(0.07, 0.06, 0.5, 0.02), toon(0x9aa3b8), { parent: g, pos: [q, 0.05, -0.06] }); } return Object.assign(g, { wb });
}
const ink = (c, h, k = 0.02) => { c.fillStyle = '#f7fafd'; c.fillRect(0, 0, c.canvas.width, h); c.strokeStyle = c.fillStyle = '#2f49c8'; c.lineWidth = h * k; c.lineCap = c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle'; };

const s49 = [
  { id: '4.9a', start: T.a9,
    build(S) { const R = { set: stages.cyc(S, 'lilac'), ...people(S, { mango: cast('mango') }) }; return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur); S.stage.cam([0.1, 1.15, 5.3 - 0.35 * k], [0.85, 0.98, 0], 30); R.set.update?.(t); const RC = { t0: 0.02, y: 190, note: ' ', rows: [{ text: '', kind: 'real', at: 1e8 }] }, rect = ui.realityCheck.rect(RC), n = A9.nobody;
      const h = R.mango; h.reset(t).idle(t); put(h, -0.55, 0, 0.35); h.mood([[0, 'surprise'], [A9.row + 0.3, 'thinking'], [A9.honest, 'awkward'], [n, 'confused'], [n + 0.75, 'sheepish']], t); h.pose([[0, 'rest'], [A9.row + 0.2, 'chin'], [n - 0.15, 'shrug']], t, 0.2);
      if (t < n - 0.2) h.lookAt([1.6, 1.7, 1.4], 0.8); const sh = tw(t, n - 0.1, n + 0.15, 0, 1, ease.outBack); h.p.headRoll += 0.2 * sh; h.p.squash += 0.05 * bump(t, n - 0.12, 0.4); h.p.bounce += 0.08 * bump(t, n - 0.1, 0.35); if (sh > 0) { h.p.handL = mv(h.p.handL, [0.56, 0.44, 0.2], sh); h.p.handR = mv(h.p.handR, [-0.56, 0.44, 0.2], sh); } h.apply();
      ui.realityCheck(S, t, RC); openRow(S, t, rect, 0, ['could it really go that way?'], A9.row, 56);
      ui.handwrite(S, t, { text: 'nobody knows', x: rect.x + rect.w / 2, y: rect.y + rect.h - 66, size: 104, color: '#7a5cd6', outline: false, t0: n - 0.05, dur: 0.6, rot: -0.03 });
    },
    sfx: [[0, 'whoosh', { gain: -5 }], [0.4, 'paper'], [A9.row, 'scribble', { gain: -6 }], [A9.nobody - 0.05, 'scribble'], [A9.nobody + 0.2, 'scribble', { gain: -4, pitch: 2 }], [A9.nobody, 'boing', { gain: -13 }]],
    doc: D('The “reality check” board drops in. First row, with a question mark: “could it really go that way?” Across the board, by hand: “nobody knows”. Next to it Mango gives the biggest shrug of the film.', 'He reads, scratches his chin, then shoulders, eyebrows and hands all go up.', 'Medium shot, board on the right, gentle push-in.', 'A plain lilac studio.', 'Board drop, marker strokes, a small spring for the shrug.', 'Cut on “because”.') },
  { id: '4.9b', start: T.b9,
    build(S) {
      const R = { set: stages.cyc(S, 'night'), ...people(S, { a: cast('sciA') }) }; R.box = group({ parent: S.scene, pos: [0.65, 0, 0], rot: [0, -0.22, 0] }); mesh(geo.rbox(1.7, 1.45, 1.3, 0.05), toon(0xc58a4e), { parent: R.box, pos: [0, 0.73, 0] });
      const ct = canvasTex(1024, 870, (c, w, h) => { c.fillStyle = '#d79d5f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a9713c'; c.lineWidth = 8; for (const y of [0.25, 0.5, 0.75]) { c.beginPath(); c.moveTo(0, h * y); c.lineTo(w, h * y); c.stroke(); } c.strokeStyle = '#8d5a2c'; c.lineWidth = 60; c.strokeRect(20, 20, w - 40, h - 40); c.fillStyle = '#4a2c18'; c.font = `900 128px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText("what's in", w / 2, h * 0.24); c.fillText('there?', w / 2, h * 0.42); c.fillStyle = '#ffc83d'; c.beginPath(); c.roundRect(w / 2 - 78, h * 0.55, 156, 250, 30); c.fill(); c.fillStyle = '#1a1020'; c.beginPath(); c.arc(w / 2, h * 0.655, 40, 0, 7); c.fill(); c.beginPath(); c.moveTo(w / 2 - 14, h * 0.67); c.lineTo(w / 2 + 14, h * 0.67); c.lineTo(w / 2 + 34, h * 0.79); c.lineTo(w / 2 - 34, h * 0.79); c.fill(); });
      mesh(geo.plane(1.66, 1.41), toon(0xffffff, { map: ct.tex, rim: 0 }), { parent: R.box, pos: [0, 0.73, 0.653], cast: false }); R.fl = props.flashlight({ parent: S.scene, on: true, scale: 1.3 }); return R;
    },
    update(S, t, R) {
      const k = tw(t, 0, B9.inside, 0, 1, ease.inOut); S.stage.cam([0.2 + 0.2 * k, 1.05, 5.2 - 0.7 * k], [0.0 + 0.2 * k, 0.75 - 0.08 * k, 0], 30); R.set.update?.(t); S.stage.look({ exposure: 0xffffff }); S.stage.light([-0.3, 0.6, 0.8], [0, 0.6, 0], 3);
      const hole = [0.55, 0.45, 0.75], h = R.a, dn = tw(t, 0.05, 0.45); h.reset(t).idle(t, 0.5); put(h, -0.85, 0.75, 0.85, -0.06 * dn); h.mood([[0, 'thinking'], [0.6, 'hopeful'], [B9.inside - 0.3, 'wow']], t); h.p.lean = 0.2 * dn; h.lookAt(hole, 0.6); h.p.handWorldR = [-0.2, 0.72, 1.12]; h.apply(); const p = h.handWorld('R'); R.fl.root.position.set(p.x + 0.05, p.y + 0.03, p.z); R.fl.root.lookAt(...hole);
      const u = t - B9.inside; if (u > -0.12) S.ov.add((c) => {                                       // through the keyhole
        const z = ease.out(clamp((u + 0.12) / 0.32)), s = lerp(0.12, 1, z), cx = W / 2, cy = H / 2 - 40; c.save(); c.globalAlpha = clamp((u + 0.12) / 0.12); c.fillStyle = '#120b18'; c.fillRect(0, 0, W, H); c.translate(cx, cy); c.scale(s, s); c.beginPath(); c.arc(0, -90, 330, 0, 7); c.moveTo(-130, 120); c.lineTo(130, 120); c.lineTo(290, 560); c.lineTo(-290, 560); c.closePath(); c.fillStyle = '#ffc83d'; c.save(); c.shadowColor = '#ffc83d'; c.shadowBlur = 60; c.fill(); c.restore(); c.clip();
        c.fillStyle = '#4a2f6e'; c.fillRect(-500, -500, 1000, 1200); const g = c.createRadialGradient(60 * Math.sin(t * 2), -60, 20, 0, -60, 420); g.addColorStop(0, 'rgba(255,240,190,0.75)'); g.addColorStop(1, 'rgba(60,30,90,0)'); c.fillStyle = g; c.fillRect(-500, -500, 1000, 1200);
        c.translate(0, -60 + 22 * Math.sin(t * 3)); c.rotate(0.12 * Math.sin(t * 2.2)); c.font = `900 430px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#1d1420'; c.lineWidth = 34; c.strokeText('?', 0, 0); c.fillStyle = '#ffffff'; c.fillText('?', 0, 0); c.restore(); });
    },
    sfx: [[0, 'click', { gain: -2 }], [0.35, 'creak', { gain: -12 }], [B9.inside - 0.12, 'whoosh', { gain: -9 }], [B9.inside + 0.1, 'tr_none']],
    doc: D('A closed crate stencilled “what’s in there?” with a big keyhole. Scientist A shines a torch into it; through the keyhole we find only a floating “?”.', 'She bends down, hopeful, torch first; the question mark bobs, unbothered.', 'Push-in to the lock, then through the keyhole.', 'A dim studio with one crate.', 'Torch click, creak, a hollow blip.', 'Cut to the lab.') },
  { id: '4.9c', start: T.c9,
    build(S) {
      const R = labSet(S); R.wb = board(S, 0.75, 0.1, -0.18, (c, w, h) => { ink(c, h); });
      const draw = (k) => (c, w, h) => { ink(c, h); c.globalAlpha = 1; tr.drawSpecies(c, 'squirrel', 0, -9999, 10, '#2f49c8'); const u = h * 0.0052, px = w * 0.24, py = h * 0.4; c.save(); c.translate(px, py); c.scale(u, u); c.lineWidth = 4.5; c.beginPath(); c.moveTo(-20, 52); c.bezierCurveTo(-34, 10, -26, -18, -18, -26); c.bezierCurveTo(-22, -54, 22, -54, 18, -26); c.bezierCurveTo(26, -18, 34, 10, 20, 52); c.closePath(); c.stroke(); for (const q of [-8, 8]) { c.beginPath(); c.arc(q, -32, 3.4, 0, 7); c.fill(); c.beginPath(); c.moveTo(q * 2, -8); c.lineTo(q * 0.4, 6); c.stroke(); } c.beginPath(); c.arc(0, -24, 3, 0, 7); c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 15, -45, 5, 0, 7); c.stroke(); } c.restore();
        tr.drawSpecies(c, 'whale', w * 0.72, h * 0.4, h * 0.46, '#2f49c8'); c.globalAlpha = clamp(k * 3); c.font = `900 ${h * 0.2}px ${FONT}`; c.fillStyle = '#e8453c'; c.fillText('≈ words?', w * 0.5, h * 0.82); }; R.draw = draw; return R;
    },
    update(S, t, R) {
      dolly(S, [[0.35, 1.5, 5.3], [0.05, 1.2, 0.2], 30], [[0.2, 1.45, 4.95], [0.05, 1.2, 0.2], 30], tw(t, 0, S.dur)); const wk = tw(t, C9.words - 0.25, C9.words, 0, 1); R.wb.wb.screen.draw(R.draw(wk)); R.a.root.visible = false;
      const h = R.b; h.reset(t).idle(t, 0.6); put(h, -0.98, 0.55, 0.3); h.mood([[0, 'neutral'], [C9.close, 'thinking'], [C9.words, 'happy']], t); if (t > 0.35) { h.pointAt(t < C9.close ? [0.25, 1.35, 0.25] : t < C9.words - 0.25 ? [1.15, 1.35, 0.25] : [0.5, 0.95, 0.3], 'L'); } if (t < C9.close || (t > C9.words - 0.3 && t < C9.words + 0.3)) h.lookAt([0.5, 1.2, 0.3], tw(t, 0.2, 0.4)); else h.lookAt([0.3, 1.3, 5], 1); h.talkAuto(t, t > 0.5 && t < 3.2 ? 0.7 : 0); h.nod(t, C9.words + 0.2, 1); h.apply();
      strip(S, t, ['some: a few species have', 'something close to words'], 0.3); tr.fact(S, t, { kind: 'debated', corner: 'tr', t0: 0.6 });
    },
    sfx: [[0, 'swish', { gain: -9 }], [0.3, 'scribble', { gain: -7 }], [0.6, 'pop', { gain: -9 }], [C9.words - 0.25, 'scribble', { gain: -5, pan: 0.3 }]],
    doc: D('In the lab, scientist B explains her whiteboard: a prairie dog, a whale, and “≈ words?”. Board row: “some: a few species have something close to words”. Pill: “scientists disagree”.', 'Calm and credible: points at each drawing, turns to us, a small nod.', 'Medium shot, slow push-in.', 'A bright lab with flasks and screens.', 'Marker strokes.', 'Cut to the opposite side on “Others”.') },
  { id: '4.9d', start: T.d9,
    build(S) {
      const R = labSet(S); R.b.root.visible = false; R.draw = (k) => (c, w, h) => { ink(c, h); c.font = `900 ${h * 0.17}px ${FONT}`; c.fillText('alarm = information', w / 2, h * 0.3, w * 0.9); c.globalAlpha = clamp(k * 3); c.fillStyle = '#e8453c'; c.fillText('no grammar', w / 2, h * 0.66); c.strokeStyle = '#e8453c'; c.beginPath(); c.moveTo(w * 0.24, h * 0.8); c.quadraticCurveTo(w * 0.5, h * 0.77, w * (0.24 + 0.52 * clamp(k)), h * 0.8); c.stroke(); };
      R.wb = board(S, -0.8, 0.1, 0.18, (c, w, h) => { ink(c, h); }); mesh(geo.rbox(1.1, 0.08, 0.6, 0.02), toon(0xf4f6fb), { parent: S.scene, pos: [1.0, 1.99, 0.4] }); for (const q of [-0.45, 0.45]) mesh(geo.cyl(0.02, 0.02, 1.2), toon(0x9aa3b8), { parent: S.scene, pos: [1.0 + q, 2.6, 0.4] });
      R.al = K.smokeAlarm({ parent: S.scene, pos: [1.0, 1.95, 0.5], scale: 1.5 }); return R;
    },
    update(S, t, R) {
      dolly(S, [[-0.25, 1.35, 5.4], [0.02, 1.22, 0.2], 30], [[-0.12, 1.32, 5.05], [0.02, 1.22, 0.2], 30], tw(t, 0, S.dur)); R.wb.wb.screen.draw(R.draw(tw(t, D9.zero, D9.zero + 0.4)));
      const beep = t > D9.alarm && t < D9.real + 0.2 ? 1 : 0; R.al.update(t, beep); const h = R.a; h.reset(t).idle(t, 0.6); put(h, 1.0, 0.55, -0.3); h.mood([[0, 'neutral'], [D9.alarm + 0.1, 'surprise'], [D9.alarm + 0.6, 'happy'], [D9.zero, 'thinking'], [D9.zero + 0.8, 'pleased']], t);
      if (t > D9.alarm - 0.15 && t < D9.real) { h.p.handR = mv([-0.3, 0, 0.1], [-0.36, 0.86, 0.12], tw(t, D9.alarm - 0.15, D9.alarm + 0.1)); h.p.gripR = 'point'; h.p.lookY = 1; h.p.headPitch -= 0.25 * tw(t, D9.alarm - 0.1, D9.alarm + 0.1); } else if (t >= D9.real) { h.pointAt(t < D9.zero ? [-0.4, 1.4, 0.3] : [-0.4, 1.0, 0.3], 'R'); h.lookAt(t < D9.zero ? [-0.4, 1.4, 0.3] : [0, 1.3, 5]); } else h.lookAt([0, 1.3, 5]);
      h.talkAuto(t, t > 0.3 && t < D9.zero + 0.9 ? 0.7 : 0); h.apply(); strip(S, t, ['others: more like a smoke alarm'], D9.alarm - 0.9); tr.fact(S, t, { kind: 'debated', corner: 'tr', t0: 0 });
    },
    sfx: [[0, 'swish', { gain: -9 }], [D9.alarm - 0.9, 'scribble', { gain: -7 }], [D9.alarm + 0.05, 'beep', { gain: -3 }], [D9.alarm + 0.35, 'beep', { gain: -3 }], [D9.alarm + 0.65, 'beep', { gain: -5 }], [D9.zero, 'scribble', { gain: -5, pan: -0.3 }]],
    doc: D('Scientist A stands under a smoke alarm, which obligingly beeps, next to a whiteboard: “alarm = information”, then “no grammar”. Board row: “others: more like a smoke alarm”. Pill: “scientists disagree”.', 'Points up at the alarm, then at the board; just as calm, just as credible.', 'Mirror image of the previous framing, so both sides get the same weight.', 'The same lab, other side.', 'Three beeps, marker strokes.', 'Cut wide on “That argument”.') },
  { id: '4.9e', start: T.e9,
    build(S) { const R = labSet(S, { bench: true }); R.pap = F.paperFlurry({ parent: S.scene, pos: [0, 0.8, 0.1], n: 26, area: 1.6, up: 3.4 }); return R; },
    update(S, t, R) {
      const k = tw(t, 0, S.dur); S.stage.cam([-0.5 + 0.9 * k, 1.5, 5.3 - 0.3 * k], [0, 0.98, 0], 30); R.pap.update(t + 0.12);
      [[R.b, -1.35, 1, 0], [R.a, 1.35, -1, 1]].forEach(([h, x, d, n]) => { const beat = Math.sin(t * 7.5 + n * PI); h.reset(t).idle(t); put(h, x, 0.35, d * 0.72); h.lookAt([-x, 1, 0.35], 0.9); h.mood(n ? [[0, 'determined'], [0.7, 'happy'], [1.3, 'determined']] : [[0, 'happy'], [0.6, 'determined'], [1.2, 'laugh']], t); h.gesture(n ? 'offer' : 'armsWide'); h.p.handL = [0.42, 0.4 + 0.13 * beat, 0.3]; h.p.handR = [-0.42, 0.4 - 0.13 * beat, 0.34]; h.p.lean = 0.12 + 0.05 * beat; h.p.bounce += 0.03 * Math.abs(beat); h.talkAuto(t + n * 0.3, 1); h.apply(); });
      ui.stamp(S, t, { text: 'real today', x: 1070, y: 205, t0: E9.real - 0.12, rot: -0.06, size: 130, color: '#2f9e5b' }); const q = pop(t, E9.real + 0.05, 0.25); if (q > 0) S.ov.add((c) => { c.save(); c.translate(600, 190); c.scale(q, q); c.fillStyle = '#2f9e5b'; c.beginPath(); c.arc(0, 0, 62, 0, 7); c.fill(); ui.drawIcon(c, 'check', 0, 0, 94, '#fff', { k: clamp((t - E9.real - 0.05) / 0.25) }); c.restore(); });
    },
    sfx: [[0, 'paper'], [0.15, 'rustle'], [0.3, 'murmur', { dur: 1.4, gain: -3 }], [E9.real + 0.02, 'stamp'], [E9.real + 0.2, 'ding', { gain: -10 }]],
    doc: D('Both scientists debate across the workbench, papers in the air. A green stamp lands on the argument: ✓ “real today”.', 'Friendly and intense: hands chopping, leaning in, one of them laughs.', 'Wide two-shot, drifting sideways.', 'The whole lab.', 'Paper, voices, a stamp.', 'Cut on “The cow”.') },
  { id: '4.9f', start: T.f9, end: END_T,
    build(S) {
      const R = labSet(S); R.a.root.visible = R.b.root.visible = false; Object.assign(R, people(S, { mango: cast('mango') }), { cow: new Cow({ parent: S.scene }) });
      const ct = canvasTex(700, 860, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7a5cd6'); g.addColorStop(1, '#4b3aa8'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd166'; c.lineWidth = 14; c.strokeRect(28, 28, w - 56, h - 56); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 80px ${FONT}`; ['what happens', 'when AI lets', 'animals', 'talk?'].forEach((l, i) => { c.fillStyle = i === 2 ? '#63f5e1' : '#fff'; c.fillText(l, w / 2, 130 + i * 100); }); tr.drawSpecies(c, 'cow', w / 2, h - 220, 270, '#ffd166'); });
      R.book = group({ parent: S.scene }); mesh(geo.rbox(0.62, 0.76, 0.09, 0.02), toon(0x3a2d8a), { parent: R.book }); mesh(geo.rbox(0.58, 0.72, 0.07, 0.01), toon(0xfbf3e0), { parent: R.book, pos: [0.025, 0, 0] }); mesh(geo.plane(0.6, 0.737), toon(0xffffff, { map: ct.tex, flat: 0.8, rim: 0 }), { parent: R.book, pos: [0, 0, 0.047], cast: false }); return R;
    },
    update(S, t, R) {
      const k = tw(t, 0, S.dur); S.stage.cam([0.1, 1.4, 5.5 - 0.3 * k], [0.05, 1.02, 0], 31); S.stage.light([-0.35, 0.82, 0.48], [0, 0.4, 0], 4.5);
      const c = R.cow, tEnd = 2.1, u = Math.min(t, tEnd) * 0.75, x = -3.15 + u, wk = 1 - tw(t, tEnd - 0.3, tEnd + 0.1); c.reset(t).idle(t).walk(u / c.stride, wk); put(c, x, -0.55, PI / 2 - 0.25); c.express('deadpan'); c.p.chew = 1; c.p.headYaw = -0.55 - 0.45 * tw(t, 0.9, 1.4); c.apply();
      const h = R.mango, me = tw(t, F9.ours - 0.35, F9.ours, 0, 1, ease.outBack), up = tw(t, 0.25, 0.65, 0, 1, ease.outBack); h.reset(t).idle(t); put(h, 1.05, 0.9, -0.18); h.mood([[0, 'neutral'], [0.4, 'proud'], [F9.op, 'smug'], [F9.ours - 0.1, 'sheepish'], [F9.ours + 0.6, 'grin']], t); h.p.lookX = 0.7 * bump(t, F9.op - 0.4, 0.9) * -1; h.p.headYaw -= 0.35 * bump(t, F9.op - 0.4, 0.9);
      h.p.handR = [-0.5, lerp(0.12, 0.36, up), 0.42]; h.p.gripR = 'fist'; h.p.handL = mv([0.34, 0.02, 0.1], [0.1, 0.17, 0.4], me); if (me > 0.3) h.p.gripL = 'point'; h.p.elbowL = [1, -0.2, 0.1]; h.nod(t, F9.ours + 0.25, 2); h.apply();
      const p = h.handWorld('R'); R.book.position.set(p.x - 0.2, p.y + 0.12, p.z + 0.09); R.book.rotation.set(-0.05, 0.12, 0.05 + 0.05 * Math.sin(t * 2)); R.book.scale.setScalar(1.12);
      const e = S.stage.project(c.headWorld(-0.5, 0.02, 0.02)), sw = 0.09 * Math.sin(t * 4) * (0.4 + 0.6 * wk), q = pop(t, 0.5, 0.3); if (q > 0) S.ov.add((g) => { g.save(); g.translate(e[0], e[1] + 6); g.rotate(sw); g.scale(q, q); g.strokeStyle = '#fff6e0'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 78); g.stroke(); g.fillStyle = '#8b5cf6'; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.roundRect(-128, 74, 256, 122, 24); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = `900 46px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('made up', 0, 114); g.fillText('(for now)', 0, 162); g.restore(); });
    },
    sfx: [[0.1, 'footstep', { n: 4, gain: -8, pan: -0.4 }], [0.4, 'cowbell', { gain: -8, pan: -0.4 }], [0.5, 'pop', { gain: -6 }], [F9.ours - 0.05, 'pat'], [F9.ours + 0.5, 'moo', { gain: -9, pan: -0.3 }]],
    doc: D('The cow ambles through the back of the lab, chewing, a purple tag swinging from her ear: “made up (for now)”. In front Mango holds up a storybook, “what happens when AI lets animals talk?”, and points at himself: ours.', 'She gives us the deadpan look; he goes from proud to sheepish and nods.', 'Wide two-plane shot, slow push-in.', 'The lab, entirely unprepared for a cow.', 'Hooves, a cowbell, one last moo.', 'The chapter card follows.') },
];

export const shots = [...s45, ...s46, ...s47, ...s48, ...s49];
export const END = END_T;
