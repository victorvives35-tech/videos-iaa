// Catalogue / test program for sea.js.  1 second = 1 "page":
//   node src/render/sheet.cjs src/shots/gallery_sea.js docs/api/img/sea_1.jpg "whale@0.5,whale@1.5,whale@2.5" 3 640
import { mesh, geo, toon } from '../engine/core.js';
import { cast } from '../engine/cast.js';
import { Whale, Octopus, Goldfish, fishbowl, fishFood, kelp, coral, seaRock, shell, underwater, seaSurface, researchBoat, hydrophone, cargoShip, tank, buoy, fish, school,
  WHALE_EXPR, OCTO_EXPR, GOLD_EXPR } from '../engine/sea.js';

const PI = Math.PI, T = 0.6, SUN = [0.4, 0.8, 0.7];
function studio(S, size = 4) {
  S.stage.look({ skyTop: 0x2f6fb0, skyBottom: 0x8fd0e8, shadeCol: 0x7f9fd0, groundCol: 0xcfe6ee });
  S.stage.light(SUN, [0, 0.3, 0], size);
  mesh(geo.plane(60, 60), toon(0x6aa9c9, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
}
// labels are queued and drawn after the camera of the page is set
const pending = [];
const tag = (text, world, size = 34) => pending.push({ text, world, size });
const flush = (S) => { for (const { text, world, size } of pending.splice(0)) { const [x, y] = S.stage.project(world); S.ov.label({ text, x, y, size, t: 1, t0: 0 }); } };
const title = (S, text, size = 40) => S.ov.label({ text, x: 960, y: 60, size, t: 1, t0: 0 });
const view = (S, c) => S.stage.cam(c.pos, c.target, c.fov);
const cam = (S, pos, target, fov) => S.stage.cam(pos, target, fov);
/** reset a rig, place it, idle at a fixed time, pose it, apply */
function put(d, pos, yaw, fn, t = T) { d.reset(t); d.p.x = pos[0]; d.p.y = pos[1]; d.p.z = pos[2]; d.p.yaw = yaw; d.p.blink = 0; if (fn) fn(d, d.p); d.apply(); return d; }
const hide = (...list) => list.forEach((d) => { (d.root || d).visible = false; });
const show = (d) => { (d.root || d).visible = true; return d; };

const PAGES = [
  // 0..5 expressions, 6 swim, 7 bend/tail/fluke, 8 jaw + flippers, 9 calf, 10 bubble + click points, 11 extremes
  { id: 'whale', end: 12,
    build(S) {
      const set = underwater(S, { depth: 'mid', particles: false, shafts: 2 });
      return { set, w: new Whale({ parent: S.scene }), w2: new Whale({ parent: S.scene, seed: 9 }), c: new Whale({ parent: S.scene, calf: true, scale: 0.45, seed: 2 }) };
    },
    update(S, t, R) {
      const page = Math.floor(t), { w, w2, c } = R, names = Object.keys(WHALE_EXPR);
      R.set.update(T); hide(w, w2, c);
      if (page < 6) {
        put(show(w), [-0.3, 2, 0], 0.85, (d) => d.express(names[page]));
        cam(S, [0.6, 2, 8.6], [0.6, 1.85, 0], 30); title(S, `Whale · express('${names[page]}')`);
      } else if (page === 6) {
        put(show(w), [-3.6, 2.2, 0], PI / 2, (d) => d.swim(0, 1)); put(show(w2), [3.6, 2.2, 0], PI / 2, (d) => d.swim(PI, 1));
        cam(S, [0, 2.2, 19], [0, 2.2, 0], 26); title(S, 'swim(0, 1)  ·  swim(PI, 1)  (side view)');
      } else if (page === 7) {
        put(show(w), [-3.6, 2.4, 0], PI / 2, (d, p) => { p.tail = 1; p.fluke = 1; }); put(show(w2), [3.6, 2, 0], PI, (d, p) => { p.bend = 1; p.pitch = 0.5; });
        tag('tail = 1 · fluke = 1', [-3.6, 4.4, 0]); tag('bend = 1 · pitch = 0.5 (from behind)', [3.8, 4.4, 0]);
        cam(S, [0, 5.5, 19], [0, 2, 0], 28);
      } else if (page === 8) {
        put(show(w), [-3.4, 2, 0], 0.35, (d, p) => { p.jaw = 1; p.flipL = 1; p.flipR = 1; d.express('pleased'); }); put(show(w2), [3.4, 2, 0], -0.35, (d, p) => { p.flipL = -1; p.flipR = -1; p.brow = -1; p.lookZ = 0.5; });
        tag("jaw 1 · flip 1 · 'pleased'", [-3.4, 4.2, 0]); tag('flip -1 · brow -1 · lookZ 0.5', [3.4, 4.2, 0]);
        cam(S, [0, 2.4, 17], [0, 2, 0], 27);
      } else if (page === 9) {
        put(show(w), [-1.6, 2.4, -0.6], 1.15); put(show(c), [2.7, 1.3, 1.4], 0.35, (d) => d.express('curious'));
        cam(S, [0.3, 2.2, 13], [0.3, 1.9, 0], 31); title(S, 'adult  ·  calf: true, scale: 0.45');
      } else if (page === 10) {
        put(show(w), [-0.3, 2, 0], 0.85);
        const h = w.headWorld(0, 1.2, 0), e = w.eyeWorld('L'), k = w.clickWorld();
        cam(S, [0.6, 2.2, 10], [0.6, 2.2, 0], 30);
        tag('headWorld(0, 1.2, 0)', [h.x, h.y, h.z]); tag("+ eyeWorld('L')", [e.x, e.y, e.z], 28); tag('+ clickWorld()', [k.x, k.y, k.z], 28);
      } else {
        put(show(w), [-3.4, 2, 0], 0.6, (d, p) => { p.jaw = 1.2; p.swim = 1.5; p.swimPh = 1; p.bend = -1.5; p.tail = -1.5; p.flipL = 1.2; p.flipR = -1; p.brow = 1; p.lookX = 1; p.lookY = 1; });
        put(show(w2), [3.4, 2, 0], -0.6, (d, p) => { p.squash = 1.1; p.roll = 0.4; p.blink = 1; d.express('sleepy', 0.5); });
        cam(S, [0, 2.4, 17], [0, 2, 0], 27); title(S, 'extremes (self-test)');
      }
      flush(S);
    } },

  // 0 expressions, 1 poses, 2 reach / grip, 3 tint + armUp + bubble point, 4 extremes
  { id: 'octo', end: 5,
    build(S) {
      studio(S, 4);
      const R = { o: [] };
      for (let i = 0; i < 5; i++) R.o.push(new Octopus({ parent: S.scene, seed: i ? i + 4 : 4 }));
      R.blue = new Octopus({ parent: S.scene, colors: { skin: 0x3fb8c9, skin2: 0xf2a23a } });
      R.stick = mesh(geo.cyl(0.02, 0.02, 0.4, 12), toon(0xffd23f), {});
      R.ball = mesh(geo.sphere(0.06, 16, 12), toon(0xe8433a), {});
      R.o[1].attach(R.stick, 'armL', { rot: [0, 0, 0.5] });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), D = R.o, names = Object.keys(OCTO_EXPR);
      hide(...D, R.blue, R.ball, R.stick);
      const row = (items, gap = 1.1) => items.forEach(([label, fn], i) => { const x = (i - (items.length - 1) / 2) * gap; put(show(D[i]), [x, 0, 0], -x * 0.08, fn); tag(label, [x, 0.92, 0]); });
      if (page === 0) {
        row(names.map((n) => [n, (d) => d.express(n)])); cam(S, [0, 0.9, 7.6], [0, 0.42, 0], 25); title(S, 'Octopus · expressions');
      } else if (page === 1) {
        row([['curl = 0', (d, p) => { p.curl = 0; }], ['curl = 1 · stick in armL', (d, p) => { p.curl = 1; show(R.stick); }], ['armUp = 1', (d, p) => { p.armUp = 1; }], ['tint = 1', (d, p) => { p.tint = 1; }], ['headTilt 0.4 · headYaw 0.6', (d, p) => { p.headTilt = 0.4; p.headYaw = 0.6; }]], 1.25);
        cam(S, [0, 1.3, 8.6], [0, 0.4, 0], 26); title(S, 'Octopus · poses');
      } else if (page === 2) {
        row([['reachL (points)', (d, p) => { p.reachL = [0.6, 0.55, 0.25]; }], ['reachR + gripR = 1', (d, p) => { p.reachR = [-0.42, 0.45, 0.35]; p.gripR = 1; }], ['reachL, w = 0.5', (d, p) => { p.reachL = [0.55, 0.6, 0.2, 0.5]; }]], 1.6);
        show(R.ball).position.set(-0.42, 0.45, 0.35);
        cam(S, [0, 1.0, 6.2], [0, 0.42, 0], 28); title(S, 'Octopus · reach / grip (targets in body space)');
      } else if (page === 3) {
        put(show(D[0]), [-0.8, 0, 0], 0.25, (d) => d.express('amused')); put(show(R.blue), [0.8, 0, 0], -0.25, (d, p) => { d.express('curious'); p.lookX = -0.8; });
        const h = D[0].headWorld(0, 0.18, 0); tag('headWorld(0, 0.18, 0)', [h.x, h.y, h.z]); tag('colors: { skin, skin2 }', [0.8, 0.95, 0]);
        cam(S, [0, 0.8, 4.2], [0, 0.42, 0], 27);
      } else {
        row([['extremes', (d, p) => { p.headTilt = -0.6; p.headPitch = 0.5; p.curl = 1; p.armUp = 1; p.bounce = 0.2; p.mouth = 1; p.life = 2; }], ['reach far', (d, p) => { p.reachL = [3, 2, 1]; p.gripL = 1; p.reachR = [0, 0, 0]; p.squash = 0.8; }]], 1.6);
        cam(S, [0, 1.0, 6.2], [0, 0.45, 0], 28);
      }
      flush(S);
    } },

  // 0 expressions, 1 swim + mouth, 2 bowl + food, 3 bowl options
  { id: 'gold', end: 4,
    build(S) {
      studio(S, 1.2);
      const R = { g: [] };
      for (let i = 0; i < 5; i++) R.g.push(new Goldfish({ parent: S.scene, seed: i + 2 }));
      R.bowl = fishbowl({ parent: S.scene });
      R.bare = fishbowl({ parent: S.scene, water: false, plant: false, r: 0.14 });
      R.clear = fishbowl({ parent: S.scene, gravel: false, r: 0.14 });
      R.food = fishFood({ parent: S.scene });
      R.food2 = fishFood({ parent: S.scene, color: 0x4dc9b0, lid: 0xffd23f });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), D = R.g, names = Object.keys(GOLD_EXPR);
      hide(...D, R.bowl, R.bare, R.clear, R.food, R.food2);
      if (page === 0) {
        names.forEach((n, i) => { const x = (i - 2) * 0.115; put(show(D[i]), [x, 0.2, 0], -x * 0.6, (d) => d.express(n)); tag(n, [x, 0.28, 0]); });
        cam(S, [0, 0.21, 1.15], [0, 0.205, 0], 18); title(S, 'Goldfish · expressions');
      } else if (page === 1) {
        [['side · swim(0)', PI / 2, (d) => d.swim(0, 1)], ['side · swim(PI)', PI / 2, (d) => d.swim(PI, 1)], ['mouth = 1', 0.15, (d, p) => { p.mouth = 1; }], ['finL = finR = 1', 0, (d, p) => { p.finL = 1; p.finR = 1; }], ['from behind · swim', PI * 0.85, (d) => d.swim(1.5, 1.5)]]
          .forEach(([n, yaw, fn], i) => { const x = (i - 2) * 0.125; put(show(D[i]), [x, 0.2, 0], yaw, fn); tag(n, [x, 0.285, 0], 28); });
        cam(S, [0, 0.23, 1.25], [0, 0.205, 0], 21); title(S, 'Goldfish · poses');
      } else if (page === 2) {
        show(R.bowl).position.set(0, 0, 0); show(R.food).position.set(0.34, 0, 0.05);
        const a = R.bowl.anchor('fish'); put(show(D[0]), [a.x, a.y, a.z], 0.5, (d) => d.express('judging'));
        const h = D[0].headWorld(0, 0.09, 0); tag('headWorld(0, 0.09, 0)', [h.x, 0.39, h.z], 30); tag('fishFood()', [0.34, 0.14, 0.05], 30);
        cam(S, [0.05, 0.34, 1.25], [0.05, 0.18, 0], 27); title(S, 'fishbowl({ r: 0.2 }) · fish at anchor("fish")');
      } else {
        show(R.bare).position.set(-0.36, 0, 0); show(R.clear).position.set(0.02, 0, 0); show(R.food2).position.set(0.34, 0, 0); show(R.food).position.set(0.44, 0, 0.02);
        R.food.rotation.z = 0;
        tag('water: false, plant: false', [-0.36, 0.3, 0], 30); tag('gravel: false', [0.02, 0.3, 0], 30); tag('color, lid', [0.36, 0.16, 0], 30);
        cam(S, [0.02, 0.36, 1.35], [0.02, 0.13, 0], 30);
      }
      flush(S);
    } },

  // 0 wide, 1 mid, 2 low, 3 up
  { id: 'shallow', end: 4,
    build(S) { const set = underwater(S, { depth: 'shallow', surface: true }); return { set, o: new Octopus({ parent: S.scene }), rock: seaRock({ parent: S.scene, flat: true, pos: [2, 0, 0] }) }; },
    update(S, t, R) {
      const page = Math.floor(t), name = ['wide', 'mid', 'low', 'up'][Math.min(3, page)];
      R.set.update(T); put(R.o, [2, 0.55, 0], -0.3, (d) => d.express('curious'));
      view(S, R.set.cams[name]); title(S, `underwater({ depth: 'shallow', surface: true }) · cams.${name}`, 34);
      if (page === 0) for (const n of ['center', 'left', 'right', 'front', 'far', 'desk']) tag(n, R.set.anchors[n], 28);
      flush(S);
    } },
  { id: 'mid', end: 2,
    build(S) { const set = underwater(S, { depth: 'mid', surface: true }); return { set, w: new Whale({ parent: S.scene }), s: school({ parent: S.scene, n: 20, pos: [-5, 5, -2] }), boat: researchBoat({ parent: S.scene, pos: [3, 13, -2] }) }; },
    update(S, t, R) {
      const page = Math.floor(t);
      R.set.update(T); R.s.update(T); put(R.w, [-1, 3, 0], 1.1); R.boat.lower(1);
      if (page === 0) { view(S, R.set.cams.wide); title(S, "depth: 'mid' · cams.wide · school()", 34); }
      else { cam(S, [2, 6, 27], [1.5, 7.5, 0], 36); title(S, "depth: 'mid' · researchBoat at y = surfaceY, lower(1)", 34); }
      flush(S);
    } },
  { id: 'deep', end: 2,
    build(S) { const set = underwater(S, { depth: 'deep' }); return { set, w: new Whale({ parent: S.scene }), h: hydrophone({ parent: S.scene }) }; },
    update(S, t, R) {
      const page = Math.floor(t);
      R.set.update(T); put(R.w, [-1, 2, 0], 1.0, (d) => d.express('unreadable')); R.h.position.set(2.6, 2.4, 2);
      view(S, R.set.cams[page ? 'mid' : 'wide']); title(S, `depth: 'deep' · cams.${page ? 'mid' : 'wide'} · hydrophone()`, 34);
      flush(S);
    } },

  // kelp, coral kinds, rocks, shells
  { id: 'dressing', end: 3,
    build(S) {
      studio(S, 7);
      const R = { a: [], b: [] };
      const add = (list, o, x, z, label, y) => { o.position.set(x, 0, z); S.scene.add(o); list.push({ o, label, at: [x, y, z] }); return o; };
      ['branch', 'brain', 'tube', 'fan', 'anemone'].forEach((kind, i) => add(R.a, coral({ kind }), -3 + i * 1.5, 0, `coral '${kind}'`, 1.15));
      R.k = add(R.a, kelp({ h: 3 }), 5, -0.5, 'kelp()', 3.3);
      add(R.b, seaRock(), -2.6, 0, 'seaRock()', 1.05); add(R.b, seaRock({ flat: true }), -0.6, 0, 'seaRock({ flat: true })', 0.85);
      ['scallop', 'star', 'conch'].forEach((kind, i) => add(R.b, shell({ kind }), 1 + i * 0.6, 0.6, kind, 0.3 + (i % 2) * 0.16));
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t);
      R.a.forEach((i) => { i.o.visible = page === 0; }); R.b.forEach((i) => { i.o.visible = page === 1 || (page === 2 && i.at[0] > 0.5); }); R.k.update(T);
      for (const i of page ? R.b : R.a) if (i.o.visible) tag(i.label, i.at, 30);
      if (page === 0) cam(S, [1, 2.6, 12], [1, 1.2, 0], 34);
      else if (page === 1) cam(S, [-0.4, 2.2, 7], [-0.4, 0.3, 0], 34);
      else cam(S, [1.6, 1.2, 2.8], [1.6, 0.1, 0.5], 32);
      flush(S);
    } },

  // 0 wide, 1 deck (lowered), 2 low, 3 lower(0)
  { id: 'day', end: 4,
    build(S) {
      const set = seaSurface(S, { time: 'day' }), boat = researchBoat({ parent: S.scene, rot: [0, 0.7, 0] }), m = cast('mango');
      boat.deck.add(m.root);
      return { set, boat, m, ship: cargoShip({ parent: S.scene, pos: [6, 0, -24], rot: [0, -1.25, 0] }), buoy: buoy({ parent: S.scene, pos: [-4.6, 0, 3] }) };
    },
    update(S, t, R) {
      const page = Math.floor(t), name = ['wide', 'deck', 'low', 'wide'][Math.min(3, page)];
      R.set.update(t); R.boat.update(t); R.boat.lower(page === 3 ? 0 : 1); R.set.bob(R.boat, t); R.set.bob(R.buoy, t); R.ship.update(t, 1);
      R.m.reset(t).idle(t); R.m.apply();
      view(S, R.set.cams[name]); title(S, `seaSurface day · cams.${name} · lower(${page === 3 ? 0 : 1})`, 34);
      flush(S);
    } },
  { id: 'dusk', end: 2,
    build(S) { const set = seaSurface(S, { time: 'dusk', islands: 2 }); return { set, boat: researchBoat({ parent: S.scene, rot: [0, -0.8, 0], stripe: 0x4dc9b0 }), ship: cargoShip({ parent: S.scene, pos: [9, 0, -22], rot: [0, -1.3, 0] }), buoy: buoy({ parent: S.scene, pos: [-4.6, 0, 2], text: 'quiet please' }) }; },
    update(S, t, R) {
      const page = Math.floor(t);
      R.set.update(t); R.boat.update(t); R.set.bob(R.boat, t); R.set.bob(R.buoy, t); R.ship.update(t, 1);
      view(S, R.set.cams[page ? 'low' : 'wide']); title(S, `seaSurface dusk · islands: 2 · cams.${page ? 'low' : 'wide'}`, 34);
      flush(S);
    } },

  // cargo ship close: side + stern (under water, seen in a studio)
  { id: 'ship', end: 2,
    build(S) { studio(S, 12); return { s: cargoShip({ parent: S.scene, pos: [0, 2, 0] }) }; },
    update(S, t, R) {
      const page = Math.floor(t);
      R.s.update(0.4, 1);
      R.s.rotation.y = page ? 0.5 : PI / 2;
      if (page === 0) { cam(S, [0, 7, 34], [0, 3, 0], 30); title(S, 'cargoShip() · side (lifted 2 m to show the hull)'); for (const n of ['bridge', 'funnel', 'bow', 'prop']) { const a = R.s.anchor(n); tag(n, [a.x, a.y, a.z], 28); } }
      else { cam(S, [-6, 3, -19], [0, 2, -3], 34); title(S, 'cargoShip() · stern, prop + wash, update(t, 1)'); }
      flush(S);
    } },

  // 0 tank, 1 buoy + fish + school
  { id: 'nice', end: 2,
    build(S) {
      studio(S, 5);
      const R = { tank: tank({ parent: S.scene }), g: new Goldfish({ parent: S.scene }), o: new Octopus({ parent: S.scene, scale: 0.6 }), buoy: buoy({ parent: S.scene, pos: [-1.6, 0.3, 0] }), fish: fish({ parent: S.scene, pos: [0, 1.2, 0], rot: [0, PI / 2, 0], scale: 2 }), sch: school({ parent: S.scene, pos: [2.2, 1.1, 0], r: 1, color: 0x6aa8ff }) };
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t);
      R.tank.visible = R.g.root.visible = R.o.root.visible = page === 0; R.buoy.visible = R.fish.visible = R.sch.visible = page > 0;
      R.sch.update(T);
      if (page === 0) {
        const a = R.tank.anchor('inside'), w = R.tank.anchor('water'); put(R.o, [a.x - 0.25, a.y, a.z], 0.2); put(R.g, [w.x + 0.15, w.y + 0.1, w.z + 0.15], -0.6, (d) => d.express('smug'));
        cam(S, [0.8, 1.6, 3.9], [0, 0.8, 0], 30); title(S, 'tank() · Octopus scale 0.6 at anchor("inside") + Goldfish');
      } else {
        cam(S, [0.3, 1.8, 8], [0.3, 1.0, 0], 30); tag('buoy()', [-1.6, 2.5, 0]); tag('fish({ scale: 2 })', [0, 1.6, 0]); tag('school({ r: 1 })', [2.2, 1.9, 0]);
      }
      flush(S);
    } },
];
// the shots play one after another; inside a shot, local second n = page n
let t0 = 0;
export const shots = PAGES.map((s) => { const o = { ...s, start: t0, end: t0 + s.end }; t0 = o.end; return o; });
export const END = t0;
