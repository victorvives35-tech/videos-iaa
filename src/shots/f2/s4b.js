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
const live = (state = 'listening') => (c, w, h, t = 0) => tr.drawLive(c, w, h, { from: 'cow', state, t, text: '' });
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
      const k = tw(t, 0, S.dur, 0, 1, ease.inOut); dolly(S, [[7.4, 5.0, 25.5], [2.0, 2.0, -4], 36], [[6.0, 3.1, 22.4], [1.9, 1.7, 0], 36], k);
      S.stage.light([-0.45, 0.8, 0.55], [2, 0, 8], 13); R.F.update(t);
      const c = R.cow; c.reset(t).idle(t); [c.p.x, , c.p.z] = R.F.anchors.cowFence; c.p.yaw = PI / 2; c.express('calm'); c.apply();
      R.hens.forEach((b, i) => { b.reset(t).idle(t); b.p.peck = bump((t * 0.5 + i * 0.3) % 1, 0.1, 0.4); b.apply(); });
      const h = R.man, up = tw(t, A5.point - 0.25, A5.point + 0.3, 0, 1, ease.outBack);
      h.reset(t).idle(t); put(h, 4.0, 15.6, lerp(0.35, -1.25, tw(t, A5.point - 0.45, A5.point + 0.2)));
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
  const spots = { a: [1.85, 0.05, -1.35], b: [2.62, 0.45, -1.4], man: [2.0, 1.95, -1.75], snap: [3.35, 0.95, -1.4] };
  for (const [n, [x, z, y]] of Object.entries(spots)) { const h = R[n]; h.reset(te).idle(te, 0.35); put(h, x, z, y); h.lookAt(eye); h.p.lean += 0.1; }
  R.a.gesture('plead'); R.man.gesture('think'); R.snap.gesture('holdBoth'); R.b.gesture('write');
  R.tri.ph.screen.redraw((q, w, h) => live(o.talk > 0 || te > A ? 'result' : 'listening')(q, w, h, te));
}
const s46 = [
  { id: '4.6a', start: T.a6, build: crewSet,
    update(S, t, R) {
      dolly(S, [[2.4, 2.3, 9.6], [0.5, 0.95, 0.4], 28], [[1.9, 1.8, 8.1], [0.5, 0.98, 0.5], 28], tw(t, 0, S.dur)); S.stage.light([-0.45, 0.8, 0.55], [0.6, 0, 0.6], 5);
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
      dolly(S, [[2.3, 1.65, 5.9], [0.72, 1.12, 0.6], 31], [[2.1, 1.6, 5.4], [0.78, 1.14, 0.6], 31], tw(t, 0, S.dur, 0, 1, ease.out)); S.stage.light([-0.45, 0.8, 0.55], [0.6, 0, 0.6], 4);
      const te = t + T.b6 - T.a6; crewPose(S, te, R, { talk: t > B6.say && t < B6.end ? 1 : 0, sayAt: T.b6 - T.a6 + B6.say });
      const l = B6.same + 0.45, k = tw(t, l, l + 0.25); R.a.mood([[0, 'wow'], [B6.same, 'confused'], [l + 0.2, 'awkward']], t); R.b.mood([[0, 'hopeful'], [B6.same + 0.1, 'thinking'], [l + 0.35, 'proud']], t); R.man.mood([[0, 'hopeful'], [B6.same, 'happy']], t); R.snap.mood([[0, 'ooh'], [B6.same, 'confused']], t);
      if (k > 0) { R.a.lookAt([2.62, 1.0, 0.9], k * (1 - tw(t, l + 1, l + 1.2))); R.b.lookAt(t < l + 0.45 ? [1.85, 1.0, 0.5] : [2.4, 0.4, 1.2], k); }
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
      const c = R.cow; c.reset(t).idle(t); put(c, -5.2, -1.2, 0.3); c.express('sad'); c.p.headPitch += 0.2; c.p.shiver = 0.25 + 0.3 * bump(t, 0.4, 1.4); c.p.earL = c.p.earR = -0.6; c.p.lookY = kf(t, [[0, -0.5], [D6.say - 0.2, -0.5], [D6.say + 0.2, 0.15]]); c.p.headYaw += 0.1; c.p.mouth = 0.2 * bump(t, D6.say, 0.5); c.apply();
      F.rainOverlay(S, t, { amount: 0.25 }); tr.say(S, t, { text: "i'm cold.", from: 'cow', at: c.headWorld(0, 0.5, 0), t0: D6.say - 0.4, mood: 'quiet', size: 56 });
    },
    sfx: [[0, 'rain', { dur: 2.6, gain: -6 }], [D6.say, 'tr_ding', { gain: -9 }]],
    doc: D('Drizzle. The cow stands with her head low, shivering a little. A small quiet bubble: “i’m cold.”', 'Ears down, eyes on the grass, then up at us for a second.', 'Medium close, almost still.', 'Grey paddock in light rain.', 'Rain, one very soft chime.', 'Straight cut, same weather.') },
  { id: '4.6e', start: T.e6,
    build(S) { const R = { F: farm(S, { time: 'overcast' }), cow: new Cow({ parent: S.scene }) }; R.rain = F.rain({ parent: S.scene, pos: [-4.2, 0, 0.6], area: [7, 5], n: 70, height: 4 }); return R; },
    update(S, t, R) {
      dolly(S, [[-2.7, 2.0, 5.9], [-3.95, 0.95, -1.4], 30], [[-2.8, 1.95, 5.6], [-3.95, 0.95, -1.4], 30], tw(t, 0, S.dur, 0, 1, ease.linear)); S.stage.light([-0.3, 0.9, 0.4], [-4.3, 0, -1], 4); R.F.update(t); R.rain.update(t + 2);
      const c = R.cow, look = tw(t, 0.75, 1.15); c.reset(t).idle(t, 0.6); put(c, -5.2, -1.2, 0.3); c.express('worried', 0.5 * (1 - look)); c.express('sad'); c.p.earL = c.p.earR = -0.8; c.p.headYaw = lerp(0.85, 0.05, look); c.p.headPitch = lerp(0.3, 0.05, look); c.p.lookX = lerp(0.8, 0.1, look); c.p.lookY = lerp(-0.5, 0.1, look); c.apply();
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
