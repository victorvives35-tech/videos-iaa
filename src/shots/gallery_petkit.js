// Catalogue / test program for src/engine/petkit.js.  1 second = 1 "page" (belt: time runs).
//   node src/render/sheet.cjs src/shots/gallery_petkit.js build/petkit/a.jpg "home@0.5,home@1.5,worn@0.5,worn@1.5" 2 960
import { THREE, G, mesh, geo, toon, group } from '../engine/core.js';
import { Dog, Cat } from '../engine/animals.js';
import { cast } from '../engine/cast.js';
import * as city from '../engine/city.js';
import * as K from '../engine/petkit.js';

const PI = Math.PI;
function studio(S, o = {}) {
  S.stage.look({ skyTop: o.top ?? 0x6c5ce7, skyBottom: o.bottom ?? 0xa29bfe, shadeCol: o.shade ?? 0x9d93d6, groundCol: 0xd8cfe6 });
  mesh(geo.plane(160, 160), toon(o.floor ?? 0x8d83e8, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
}
// labels are queued and drawn once the camera of the page is set
const pending = [];
const tag = (text, world, o = {}) => pending.push({ text, world, o });
const view = (S, pos, target, fov, size = 6, focus = null) => {
  S.stage.light([0.5, 0.8, 0.6], focus ?? [target[0], 0.4, target[2]], size); S.stage.cam(pos, target, fov);
  for (const { text, world, o } of pending.splice(0)) { const [x, y] = S.stage.project(world); S.ov.label({ text, x: x + (o.dx || 0), y: y + (o.dy || 0), size: o.size || 32, t: 9 }); }
};
const T = 0.6;   // rigs are posed at a fixed time so pages are stills

export const shots = [
  // ───────── at home ─────────
  { id: 'home', start: 0, end: 2,
    build(S) {
      studio(S);
      const sc = S.scene, R = { tags: [[], []] }, L = (p, text, at) => R.tags[p].push([text, at]);
      mesh(geo.box(7.2, 2.3, 0.1), toon(0xb7b0ee, { rim: 0 }), { parent: sc, pos: [0, 1.15, -1.65] });
      K.leash({ parent: sc, hang: true, pos: [-2.75, 1.5, -1.6] }); L(0, 'leash hang', [-2.75, 1.72, -1.6]);
      K.kibbleBag({ parent: sc, pos: [-1.9, 0, -0.75], rot: [0, 0.25, 0] }); L(0, 'kibbleBag', [-1.9, 0.72, -0.75]);
      K.kibbleBag({ parent: sc, pos: [-2.45, 0, -0.35], rot: [0, 0.5, 0], label: 'cat food', sub: 'fish', color: 0x4f9cf0 });
      R.bowl = K.petBowl({ parent: sc, pos: [-1.3, 0, 0.35] }); L(0, 'petBowl', [-1.05, 0.3, 0.5]);
      K.petBowl({ parent: sc, pos: [-0.8, 0, 0.8], name: 'duchess', color: 0x7b6cf0, food: 0.35 });
      K.dogBed({ parent: sc, pos: [0.35, 0, -0.4] }); L(0, 'dogBed', [0.35, 1.0, -0.4]);
      R.dog = new Dog({ parent: sc });
      K.cardboardBox({ parent: sc, pos: [1.8, 0, -0.55], rot: [0, -0.3, 0], label: 'fragile' }); L(0, 'cardboardBox', [1.8, 0.78, -0.55]);
      K.cardboardBox({ parent: sc, pos: [2.5, 0, 0.3], rot: [0, 0.4, 0], open: false, w: 0.42, h: 0.3, d: 0.4, label: 'toys' }); L(0, 'open: false', [2.5, 0.48, 0.3]);
      R.sb = K.soundboard({ parent: sc, pos: [0.25, 0, 1.25] }); L(0, 'soundboard  press(1, 1)', [0.25, 0.02, 1.85]);
      R.sb.press(1, 1); R.sb.press(5, 0.5);
      // page 1: the small things, close
      const z = 20;
      [['bone', -1.2], ['duck', -0.72], ['ball', -0.28]].forEach(([kind, x]) => { K.squeakyToy({ parent: sc, kind, pos: [x, 0, z - 0.35], rot: [0, 0.4, 0] }); L(1, 'squeakyToy ' + kind, [x, 0.3, z - 0.35]); });
      [['bone', 0.3], ['duck', 0.9], ['ball', 1.45]].forEach(([kind, x]) => { K.toyRemains({ parent: sc, kind, pos: [x, 0, z - 0.35], seed: 2 }); L(1, 'toyRemains ' + kind, [x, 0.3, z - 0.35]); });
      K.tennisBall({ parent: sc, pos: [-1.25, 0, z + 0.4] }); L(1, 'tennisBall', [-1.25, 0.2, z + 0.4]);
      K.sock({ parent: sc, pos: [-0.75, 0, z + 0.4] }); L(1, 'sock', [-0.75, 0.2, z + 0.4]);
      K.sock({ parent: sc, pos: [-0.25, 0, z + 0.45], rot: [0, 2.2, 0], color: 0x4f9cf0, stripes: false });
      K.leash({ parent: sc, pos: [0.35, 0, z + 0.4] }); L(1, 'leash', [0.35, 0.2, z + 0.4]);
      K.petBowl({ parent: sc, pos: [0.95, 0, z + 0.4], food: 0.6 }); L(1, 'petBowl food: .6', [0.95, 0.25, z + 0.4]);
      K.carrot({ parent: sc, pos: [1.5, 0.037, z + 0.4], rot: [0, 0.5, 0] }); L(1, 'carrot', [1.5, 0.2, z + 0.4]);
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), d = R.dog;
      d.reset(T).idle(T); d.p.x = 0.35; d.p.z = -0.37; d.p.y = 0.1; d.p.lie = 1; d.express('sleepy'); d.apply();
      R.tags[page].forEach(([text, at]) => tag(text, at));
      if (page === 0) view(S, [0, 2.5, 5.7], [0, 0.4, 0], 30, 5);
      else view(S, [0.1, 1.3, 22.7], [0.1, 0.06, 20], 30, 3);
    },
  },
  // ───────── wearables on the real rigs ─────────
  { id: 'worn', start: 2, end: 5,
    build(S) {
      studio(S, { floor: 0x8fb7e8, top: 0x3f7fd8, bottom: 0xa9d4ff, shade: 0x93a8d8 });
      const sc = S.scene, R = { dogs: [], cats: [], heroes: [], tags: [[], [], []] }, L = (p, text, at) => R.tags[p].push([text, at]);
      const dog = (x, yaw, name, o, dress, pose) => { const d = new Dog({ parent: sc, ...o }); dress(d); R.dogs.push([d, x, yaw, pose]); L(0, name, [x, 1.12, 0]); };
      dog(-2.7, 0.55, "vest 'security' + guardCap + shades", { glasses: 'shades' }, (d) => { d.attach(K.vest({ text: 'security' }), 'back'); d.attach(K.guardCap(), 'head'); }, (d) => d.express('proud'));
      dog(-1.4, PI / 2 - 0.2, "vest 'guide dog'", {}, (d) => d.attach(K.vest({ text: 'guide dog' }), 'back'), (d) => d.express('happy'));
      dog(-0.15, -PI / 2 + 0.25, "vest 'union'", {}, (d) => d.attach(K.vest({ text: 'union' }), 'back'), (d) => { d.p.sit = 1; });
      dog(1.15, 0.12, 'vetCone', {}, (d) => d.attach(K.vetCone(), 'head'), (d) => { d.p.sit = 1; d.express('sad'); });
      dog(2.5, 1.15, 'vetCone', {}, (d) => d.attach(K.vetCone(), 'head'), (d) => d.express('guilty'));
      // cats, page 1
      const zc = -12;
      const cat = (x, yaw, name, dress, pose) => { const c = new Cat({ parent: sc }); if (dress) dress(c); R.cats.push([c, x, yaw, pose]); L(1, name, [x, 0.95, zc]); };
      K.cardboardBox({ parent: sc, pos: [-2.0, 0, zc] });
      cat(-2.0, 0, 'cardboardBox + sit', null, (c) => { c.p.z -= 0.03; c.p.y = 0.012; c.hideTail = true; });
      K.cardboardBox({ parent: sc, pos: [-0.95, 0, zc], rot: [0, PI / 2, 0] });
      cat(-0.95, 0, 'box turned 90° + loaf', null, (c) => { c.p.loaf = 1; c.p.y = 0.17; c.p.z -= 0.04; c.hideTail = true; });
      cat(0.1, 0, 'cardboardMane', (c) => c.attach(K.cardboardMane(), 'head'), null);
      cat(1.1, 0.8, 'cardboardMane', (c) => c.attach(K.cardboardMane({ seed: 3 }), 'head'), (c) => c.express('pleased'));
      cat(2.1, -1.2, 'mane + loaf', (c) => c.attach(K.cardboardMane({ seed: 5 }), 'head'), (c) => { c.p.loaf = 1; });
      // people, page 2
      const zp = -24;
      const hero = (x, yaw, name, h, pose) => { sc.add(h.root); R.heroes.push([h, x, yaw, pose]); L(2, name, [x, 1.72, zp]); return h; };
      const withDogKit = () => { const h = cast('mango'), tail = K.clipTail(); h.attach(K.dogEars(), 'head'); h.attach(tail.root, 'body', { pos: [0, 0.04, -0.262] }); tail.set(0.5, 0.2); return h; };
      hero(-2.5, 0.3, 'dogEars + clipTail', withDogKit(), (h) => h.express('happy'));
      hero(-1.25, PI - 0.6, 'clipTail', withDogKit(), null);
      const carrier = () => { const h = cast('friend', { hat: 'cap', hatColor: 0x3d6fd8 }); h.attach(K.mailBag(), 'body'); return h; };
      hero(0.1, 0.35, 'mailBag', carrier(), (h) => h.express('happy'));
      hero(1.4, -2.3, 'mailBag', carrier(), null);
      const sh = cast('mango'), stick = K.selfieStick();
      sh.attach(stick.root, 'handR', { rot: [0.95, 0, 0] });
      hero(2.8, 0.5, 'selfieStick', sh, (h) => { h.gesture('holdR'); h.express('grin'); });
      K.mailBag({ parent: sc, worn: false, pos: [3.55, 0, zp + 0.5], rot: [0, -0.4, 0] }); L(2, 'worn: false', [3.55, 0.55, zp + 0.5]);
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t);
      for (const [d, x, yaw, pose] of R.dogs) { d.reset(T).idle(T); d.p.x = x; d.p.yaw = yaw; d.p.blink = 0; if (pose) pose(d); d.apply(); }
      for (const [c, x, yaw, pose] of R.cats) {
        c.reset(T).idle(T); c.p.x = x; c.p.z = -12; c.p.yaw = yaw; c.p.blink = 0; if (pose) pose(c); c.apply();
        if (c.hideTail) { if (c.tail && c.tail.mesh) c.tail.mesh.visible = false; if (c.tailTip) c.tailTip.visible = false; }
      }
      for (const [h, x, yaw, pose] of R.heroes) { h.reset(T).idle(T); h.p.x = x; h.p.z = -24; h.p.yaw = yaw; if (pose) pose(h); h.apply(); }
      R.tags[page].forEach(([text, at]) => tag(text, at));
      if (page === 0) view(S, [0, 1.25, 6.7], [-0.1, 0.5, 0], 30, 5);
      else if (page === 1) view(S, [0.05, 0.95, -12 + 5.3], [0.05, 0.36, -12], 30, 4);
      else view(S, [0.5, 1.2, -24 + 7.8], [0.5, 0.78, -24], 30, 5.5);
    },
  },
  // ───────── set pieces ─────────
  { id: 'pieces', start: 5, end: 8,
    build(S) {
      studio(S, { floor: 0xd9c9a8, top: 0xe58a5c, bottom: 0xffd9a8, shade: 0xc9a0b0 });
      const sc = S.scene, R = { tags: [[], [], []], up: [] }, L = (p, text, at) => R.tags[p].push([text, at]);
      K.directorChair({ parent: sc, pos: [-2.8, 0, 0], rot: [0, 0.55, 0] }); L(0, 'directorChair', [-2.8, 1.25, 0]);
      K.directorChair({ parent: sc, pos: [-1.65, 0, 0], rot: [0, PI - 0.5, 0], name: 'duchess', color: 0xd8342c }); L(0, "name: 'duchess'", [-1.65, 1.25, 0]);
      [['green', 0, -0.4, 0.3], ['grey', 0.5, 0.55, -0.3], ['blue', 1, 1.5, -0.6]].forEach(([color, lid, x, ry]) => { K.wheelieBin({ parent: sc, color, lid, pos: [x, 0, 0], rot: [0, ry, 0] }); L(0, `wheelieBin lid: ${lid}`, [x, lid ? 1.75 : 1.2, 0]); });
      mesh(geo.box(1.5, 0.06, 1.1), toon(0xfbf7ef, { rim: 0 }), { parent: sc, pos: [3.0, 2.03, 0], cast: false });
      R.up.push([K.smokeAlarm({ parent: sc, pos: [2.65, 2.0, 0.2] }), 0], [K.smokeAlarm({ parent: sc, pos: [3.35, 2.0, 0.2] }), 1]); L(0, 'smokeAlarm · alarm 1', [3.0, 1.62, 0.2]);
      mesh(geo.box(0.7, 0.5, 0.5), toon(0xfbf7ef), { parent: sc, pos: [3.0, 0.25, 0.3] });
      K.carrot({ parent: sc, pos: [2.85, 0.537, 0.42], rot: [0, 0.3, 0] }); K.carrot({ parent: sc, pos: [3.15, 0.537, 0.22], rot: [0, -0.9, 0], leaves: false }); L(0, 'carrot', [3.0, 0.82, 0.3]);
      // page 1: cork board
      K.corkBoard({ parent: sc, pos: [-0.2, 0, -12] }); L(1, 'corkBoard', [-0.2, 2.0, -12]);
      R.dog = new Dog({ parent: sc });
      // page 2: mirrors
      const zm = -24;
      R.mA = K.standingMirror({ parent: sc, pos: [-1.2, 0, zm] }); L(2, 'standingMirror (twin at behind)', [-1.2, 1.95, zm]);
      R.twin = cast('mango'); R.mA.root.add(R.twin.root);
      R.real = cast('mango'); sc.add(R.real.root);
      R.mB = K.standingMirror({ parent: sc, pos: [1.7, 0, zm], rot: [0, -0.45, 0] }); L(2, 'reflection group', [1.7, 1.95, zm]);
      R.dA = new Dog({ parent: R.mB.root }); R.dB = new Dog({ parent: R.mB.reflection });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t);
      R.up.forEach(([a, k]) => a.update(t * 1 + 0.05, k));
      const d = R.dog; d.reset(T).idle(T); d.p.x = 1.25; d.p.z = -11.2; d.p.yaw = -2.4; d.p.sit = 1; d.p.headYaw = 0.3; d.express('confused'); d.apply();
      const tw = R.twin; tw.reset(T).idle(T); tw.p.x = 0; tw.p.z = -0.6; tw.p.yaw = 0; tw.express('happy'); tw.gesture('wave'); tw.apply();
      const re = R.real; re.reset(T).idle(T); re.p.x = -1.75; re.p.z = -24 + 0.95; re.p.yaw = PI - 0.4; re.gesture('wave'); re.apply();
      for (const g of [R.dA, R.dB]) { g.reset(T).idle(T); g.p.x = 0.05; g.p.z = 0.75; g.p.yaw = PI - 0.5; g.p.sit = 1; g.p.blink = 0; g.express('confused'); g.apply(); }
      R.tags[page].forEach(([text, at]) => tag(text, at));
      if (page === 0) view(S, [0.25, 1.45, 8.2], [0.25, 0.95, 0], 30, 6);
      else if (page === 1) view(S, [0.35, 1.3, -12 + 3.7], [0.2, 1.15, -12], 30, 4);
      else view(S, [0.4, 1.3, -24 + 5.6], [0.3, 0.9, -24], 30, 5);
    },
  },
  // ───────── baggage belt: time runs; from 3 s the camera sits at the curtain ─────────
  { id: 'belt', start: 8, end: 14,
    build(S) {
      studio(S, { floor: 0xcfd6e6, top: 0x7f8fb8, bottom: 0xdfe6f4, shade: 0xa8b0d0 });
      return { belt: K.suitcaseBelt({ parent: S.scene }) };
    },
    update(S, t, R) {
      R.belt.update(t + 1.2);
      tag('suitcaseBelt', [0, 1.9, 0]);
      if (t < 3) view(S, [0.6, 2.5, 7.6], [0, 0.75, 0], 30, 6);
      else view(S, [-0.4, 1.35, 2.7], [-1.85, 0.8, 0], 34, 4);
    },
  },
  // ───────── wildlife bridge on the highway set ─────────
  { id: 'bridge', start: 14, end: 17,
    build(S) {
      const set = city.highway(S, {}), X = 14;
      const br = K.wildlifeBridge({ parent: S.scene, pos: [X, 0, 0] });
      const R = { set, br, X, dogs: [] };
      for (let i = 0; i < 2; i++) R.dogs.push(new Dog({ parent: br.root }));
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), X = R.X, d = G.uLightDir.value;
      R.set.update(t + 4);
      R.dogs.forEach((g, i) => { const u = 0.42 + i * 0.13, p = R.br.path(u), q = R.br.path(u + 0.01); g.reset(T).idle(T); g.walk(1.3 + i, 1); [g.p.x, g.p.y, g.p.z] = p; g.p.yaw = Math.atan2(q[0] - p[0], q[2] - p[2]); g.apply(); });
      S.stage.light([d.x, d.y, d.z], [X, 2, 0], 26);
      tag('wildlifeBridge', [X, 6.6, 0]);
      const cams = [[[-10, 2.1, -2.2], [X, 3.1, 0.6], 44], [[X - 27, 25, 27], [X, 1.5, 0], 36], [[X + 13, 7.5, 27], [X - 1, 3.2, 0], 36]][page];
      S.stage.cam(...cams);
      for (const { text, world } of pending.splice(0)) { const [x, y] = S.stage.project(world); S.ov.label({ text, x, y, size: 34, t: 9 }); }
    },
  },
  // ───────── scent on a street ─────────
  { id: 'scent', start: 17, end: 20,
    build(S) {
      const set = city.street(S, { time: 'day' }), sc = S.scene, R = { set, fx: [] };
      R.fx.push(K.scentTrail({ parent: sc, color: 0xffc94d, points: [[-5, 0, 1.3], [-2.5, 0, 0.5], [-0.5, 0, 1.2], [1.6, 0, 0.2], [2.2, 0, -0.9]], seed: 1 }));
      R.fx.push(K.scentTrail({ parent: sc, color: 0xff7fb0, points: [[5.5, 0, 1.5], [3.2, 0, 0.9], [1.2, 0, 1.5], [-1, 0, 0.3], [-3.5, 0, -0.6], [-6, 0, -0.9]], seed: 2 }));
      R.fx.push(K.scentTrail({ parent: sc, color: 0x7fa8ff, points: [[-4, 0, -1.0], [-1.5, 0, 0.9], [0.8, 0, 0.6], [2.6, 0, 1.6], [5, 0, 0.6]], seed: 3, w: 0.16 }));
      R.fx.push(K.scentPuff({ parent: sc, color: 0xffc94d, pos: [2.2, 0, -1.0] }));
      R.fx.push(K.scentPuff({ parent: sc, color: 0xff7fb0, pos: [-1.4, 0, 1.4], size: 0.7, seed: 4 }));
      R.dog = new Dog({ parent: sc });
      return R;
    },
    update(S, t, R) {
      R.set.update(t);
      R.fx.forEach((f, i) => f.update(t * 1 + 2, i === 1 && t >= 1 && t < 2 ? 0.55 : 1));
      const d = R.dog; d.reset(T).idle(T); d.p.x = -2.6; d.p.z = 1.2; d.p.yaw = 1.2; d.p.headDrop = 0.6; d.express('excited'); d.apply();
      tag('scentTrail × 3', [-0.5, 1.15, 1.2]); tag('scentPuff', [2.2, 1.25, -1.0]);
      if (t < 2) S.stage.cam([0.2, 2.3, 7.4], [0, 0.5, -0.2], 34); else S.stage.cam([-5.2, 0.9, 3.2], [1.5, 0.55, -0.2], 38);
      for (const { text, world } of pending.splice(0)) { const [x, y] = S.stage.project(world); S.ov.label({ text, x, y, size: 34, t: 9 }); }
    },
  },
  // ───────── extras ─────────
  { id: 'nice', start: 20, end: 21,
    build(S) {
      studio(S);
      const sc = S.scene, R = { tags: [] }, L = (text, at) => R.tags.push([text, at]);
      K.ringLight({ parent: sc, pos: [-2.2, 0, 0], rot: [0, 0.3, 0] }); L('ringLight', [-2.2, 1.9, 0]);
      K.takeANumber({ parent: sc, pos: [-1.0, 0, 0] }); L('takeANumber', [-1.0, 2.1, 0]);
      R.d1 = new Dog({ parent: sc }); R.d1.attach(K.picketSign({ text: 'more walks' }), 'mouth', { rot: [0, 0, 0.5] }); L('picketSign', [0.35, 1.45, 0]);
      R.d2 = new Dog({ parent: sc }); R.stick = K.selfieStick(); R.d2.attach(R.stick, 'mouth', { rot: [0.75, 0, 0] }); L('selfieStick in the mouth', [1.7, 1.45, 0]);
      mesh(geo.box(0.6, 0.6, 0.5), toon(0xfbf7ef), { parent: sc, pos: [2.9, 0.3, 0] });
      K.woolScissors({ parent: sc, pos: [2.9, 0.62, 0.05], rot: [-PI / 2 + 0.2, 0, 0.5] }); L('woolScissors', [2.9, 1.0, 0]);
      return R;
    },
    update(S, t, R) {
      R.d1.reset(T).idle(T); R.d1.p.x = 0.35; R.d1.p.yaw = 0.2; R.d1.p.sit = 1; R.d1.apply();
      R.d2.reset(T).idle(T); R.d2.p.x = 1.7; R.d2.p.yaw = -0.9; R.d2.p.sit = 1; R.d2.express('happy'); R.d2.apply();
      R.tags.forEach(([text, at]) => tag(text, at));
      view(S, [0.3, 1.4, 7.2], [0.3, 0.9, 0], 30, 5);
    },
  },
];
