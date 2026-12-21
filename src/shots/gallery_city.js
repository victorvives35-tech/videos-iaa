// Catalogue / test gallery for engine/city.js
import { toon, mesh, geo, group, DEG } from '../engine/core.js';
import { Hero } from '../engine/hero.js';
import * as city from '../engine/city.js';

const shots = [];
let T = 0;
const add = (id, dur, build, update) => { shots.push({ id, start: T, end: T + dur, build, update }); T += dur; };
const label = (S, t, text, p, dy = 0, size = 30) => { const [x, y] = S.stage.project(p); S.ov.label({ text, x, y: y + dy, size, t: 1, t0: 0 }); };
const hero = (S, pos, yaw = 0, seed = 1) => { const h = new Hero({ seed }); S.scene.add(h.root); return { h, pos, yaw }; };
const pose = (a, t, mood = 'happy') => { const h = a.h; h.reset(t).idle(t).express(mood); [h.p.x, h.p.y, h.p.z] = a.pos; h.p.yaw = a.yaw; h.apply(); };

// preset shots: <name> (t = 0 wide cam, t = 1 second cam, t = 2 third cam)
function preset(id, make, camNames, at, extra) {
  add(id, camNames.length, (S) => { const set = make(S); return { set, a: at ? hero(S, ...at(set)) : null }; }, (S, t, R) => {
    const k = Math.min(camNames.length - 1, Math.floor(t + 1e-4)), c = R.set.cams[camNames[k]];
    R.set.update?.(t); extra?.(R.set, t, k);
    if (R.a) { pose(R.a, t); R.a.h.root.visible = camNames[k] !== 'out'; }
    S.stage.cam(c.pos, c.target, c.fov);
    S.ov.label({ text: `${id} · ${camNames[k]}`, x: 960, y: 1010, size: 40, t: 1, t0: 0 });
  });
}
preset('street', (S) => city.street(S), ['wide', 'low', 'high'], (s) => [s.anchors.sidewalk]);
preset('future', (S) => city.street(S, { future: 1, time: 'day' }), ['wide', 'high'], (s) => [s.anchors.sidewalk2]);
preset('mango', (S) => city.mangoStreet(S), ['wide', 'door', 'out', 'reveal'], (s) => [s.anchors.porch], (s, t, k) => s.house.setOpen(k ? 1 : 0));
preset('highway', (S) => city.highway(S), ['wide', 'top', 'low']);
preset('cross', (S) => city.intersection(S), ['wide', 'top', 'low'], (s) => [s.anchors.corner, -0.6]);
preset('night', (S) => city.cityNight(S), ['wide', 'wide', 'wide', 'low'], (s) => [s.anchors.sidewalk], (s, t, k) => s.smiley([0.25, 0.7, 1, 1][k]));
add('park', 4, (S) => { const set = city.parkingLot(S); return { set, a: hero(S, set.anchors.kid) }; }, (S, t, R) => {
  const k = Math.floor(t + 1e-4), p = [0, 0.45, 1, 1][k], c = R.set.cams[k === 3 ? 'sign' : 'wide'];
  R.set.setPark(p); pose(R.a, t); S.stage.cam(c.pos, c.target, c.fov);
  S.ov.label({ text: `park ${p}`, x: 960, y: 1010, size: 40, t: 1, t0: 0 });
});
add('roof', 4, (S) => {
  const set = city.rooftop(S), hs = ['sitA', 'sitB'].map((k, i) => { const g = group({ parent: S.scene, pos: set.anchors[k], rot: [0, set.yaw[k], 0] }); g.position.y += 0.05; return { g, h: new Hero({ seed: i + 1 }) }; });
  return { set, hs };
}, (S, t, R) => {
  const n = ['wide', 'two', 'back', 'reveal'][Math.floor(t + 1e-4)], c = R.set.cams[n];
  R.set.update(t);
  for (const a of R.hs) { a.h.reset(t).idle(t).express('happy'); city.sitIn(a.h, a.g); a.h.apply(); }
  S.stage.cam(c.pos, c.target, c.fov); S.ov.label({ text: `roof · ${n}`, x: 960, y: 1010, size: 40, t: 1, t0: 0 });
});
preset('alley', (S) => city.alley(S), ['wide', 'two', 'peek'], (s) => [s.anchors.buyer, 0.6]);
preset('square', (S) => city.townSquare(S), ['wide', 'high', 'low'], (s) => [s.anchors.hero]);
preset('times', (S) => city.street(S, { time: 'sunset' }), ['wide', 'low'], (s) => [s.anchors.sidewalk]);
preset('nightst', (S) => city.street(S, { time: 'night' }), ['wide'], (s) => [s.anchors.sidewalk]);
preset('ads', (S) => city.street(S, { smileys: false, time: 'dawn' }), ['wide'], (s) => [s.anchors.crossing]);

// flow: 3 times, the last with a bubble around Gary
add('flow', 3, (S) => { const set = city.highway(S); const gary = city.oldCar({ parent: S.scene, rot: [0, 90 * DEG, 0], pos: [0, 0, 1.5], color: 0xd0603c }); return { set, gary }; }, (S, t, R) => {
  const k = Math.floor(t + 1e-4), tt = [0, 0.6, 2.2][k];
  R.gary.root.visible = k === 2; R.gary.update(tt, 5);
  R.set.update(tt, { gap: k === 2 ? { x: 0, z: 1.5, r: 5.5 } : null });
  const c = R.set.cams[k === 2 ? 'top' : 'wide']; S.stage.cam(c.pos, c.target, c.fov);
});

// ───── catalogue ─────
function studio(S, sky = 0xbfd8f4) {
  S.stage.look({ skyTop: sky, skyBottom: sky, fogNear: 200, fogFar: 300 }); S.stage.light([0.5, 0.7, 0.55], [0, 0, 0], 11);
  mesh(geo.plane(80, 80), toon(0xe9e2ee, { rim: 0 }), { parent: S.scene, rot: [-90 * DEG, 0, 0], cast: false });
}
/** lay items out on a grid; items = [name, builder] */
function sheet(id, items, cols, dx, dz, cam, tweak) {
  add(id, 1, (S) => {
    studio(S);
    const placed = items.map(([name, make], i) => {
      const x = (i % cols - (cols - 1) / 2) * dx, z = (Math.floor(i / cols) - (Math.ceil(items.length / cols) - 1) / 2) * dz;
      const g = group({ parent: S.scene, pos: [x, 0, z] }); const r = make(g);
      if (r && r.isObject3D) g.add(r); else if (r?.root) g.add(r.root);
      return { name, x, z, r };
    });
    return { placed, extra: tweak?.(S, placed) };
  }, (S, t, R) => {
    S.stage.cam(cam[0], cam[1], cam[2]);
    R.extra?.(t);
    for (const p of R.placed) label(S, t, p.name, [p.x, 0, p.z + dz * 0.4], 0, 28);
  });
}
sheet('kit1', [
  ['tree round', () => city.tree()], ['tree pine', () => city.tree({ kind: 'pine' })], ['tree palm', () => city.tree({ kind: 'palm' })], ['tree blossom', () => city.tree({ kind: 'blossom' })], ['bush', () => city.bush()], ['flowerBox', () => city.flowerBox()],
  ['streetLamp', () => city.streetLamp({ on: true })], ['bench', () => city.bench()], ['trashCan', () => city.trashCan()], ['mailbox', () => city.mailbox()], ['hydrant', () => city.hydrant()], ['parkingMeter', () => city.parkingMeter()],
  ['trafficLight', () => city.trafficLight()], ['sign stop', () => city.roadSign({ kind: 'stop' })], ['sign warning', () => city.roadSign({ kind: 'warning', text: 'CAUTION:\nGARY' })], ['sign parking', () => city.roadSign({ kind: 'parking' })], ['sign info', () => city.roadSign({ text: 'destination: ???' })], ['fence', () => city.fence({ len: 1.8 })],
], 6, 2.6, 4.6, [[0, 17, 18], [0, 0, 0.6], 36]);
sheet('kit2', [
  ['busStop', () => city.busStop()], ['billboard', () => city.billboard({ draw: { text: 'sugar: discouraged :)', sub: 'have you considered celery?' } })], ['powerPylon', () => city.powerPylon({ h: 4.5 })], ['fountain', () => city.fountain()],
  ['pothole', () => city.pothole()], ['shopFront', () => city.shopFront({ sign: 'donuts' })], ['house', () => city.house({})], ['printer 0.55', () => city.constructionPrinter({ progress: 0.55 })],
  ['building pitched', () => city.building({ floors: 2, roof: 'pitched', color: city.CANDY[0] })], ['building garden', () => city.building({ floors: 2, roof: 'garden', color: city.CANDY[2] })], ['building shop', () => city.building({ floors: 2, shop: true, sign: 'bakery', color: city.CANDY[1] })], ['building screen', () => city.building({ floors: 2, screen: true, color: city.CANDY[4] })],
], 4, 6.5, 10.5, [[0, 34, 29], [0, 0, 1.5], 37]);
const veh = [['pod', (o) => city.pod(o)], ['taxiPod', (o) => city.taxiPod(o)], ['oldCar', (o) => city.oldCar(o)], ['oldCar mask', (o) => city.oldCar({ ...o, mask: true, color: 0x7a86a0 })], ['garbageTruck', (o) => city.garbageTruck(o)], ['deliveryVan', (o) => city.deliveryVan(o)], ['bus', (o) => city.bus(o)], ['pod open', (o) => city.pod({ ...o, color: 0xc9a7f5, open: true })]];
sheet('vehicles', veh.map(([n, f]) => [n, (g) => f({ parent: g, rot: [0, 35 * DEG, 0] })]), 4, 4.4, 6.5, [[0, 12.5, 14], [0, 0, 0.6], 36], (S, placed) => {
  const hs = placed.map((p) => new Hero());
  return (t) => placed.forEach((p, i) => { p.r.update(t, 2); const h = hs[i]; h.reset(t).express('happy'); city.sitIn(h, p.r.seats[0]); h.apply(); });
});
export { shots };
