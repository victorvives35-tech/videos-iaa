// Catalogue / test program for nature.js.  1 second = 1 page.
//   node src/render/sheet.cjs src/shots/gallery_nature.js build/nature/a.jpg "park@0.5,park_b@0.5" 2 960
import { mesh, geo, toon, DEG } from '../engine/core.js';
import { Hero } from '../engine/hero.js';
import * as N from '../engine/nature.js';

const PI = Math.PI;
const hero = (S, a, yaw = 0, mood = 'happy', t = 0.3) => { const h = new Hero(); S.scene.add(h.root); h.reset(t).idle(t); h.express(mood); h.p.x = a[0]; h.p.y = a[1]; h.p.z = a[2]; h.p.yaw = yaw; h.apply(); return h; };
const sitter = (S, a, yaw = 0, mood = 'happy') => { const h = new Hero(); S.scene.add(h.root); h.reset(0.3).idle(0.3); h.express(mood); N.sitAt(h, a, { yaw }); h.apply(); return h; };
const tag = (S, text, world, o = {}) => { const [x, y] = S.stage.project(world); S.ov.label({ text, x, y: y + (o.dy || 0), size: o.size || 34, t: 1, t0: 0 }); };

const shots = [];
const page = (id, build, update) => { const i = shots.length; shots.push({ id, start: i, end: i + 1, build, update }); };
/** preset page: build(S) → R, actors, camera name */
function preset(id, make, cam, act) {
  page(id, (S) => { const R = make(S); if (act) act(S, R); return R; },
    (S, t, R) => { R.update(1.3 + t); const c = R.cams[cam]; S.stage.cam(c.pos, c.target, c.fov); });
}
preset('park', (S) => N.park(S), 'wide', (S, R) => { sitter(S, R.anchors.sitL, -0.12); hero(S, [-2.9, 0, -2.2], PI / 2, 'happy'); });
preset('park_b', (S) => N.park(S), 'chess', (S, R) => { sitter(S, R.anchors.chessA, -PI / 2, 'suspicious'); sitter(S, R.anchors.chessB, PI / 2, 'deadpan'); });
preset('forest', (S) => N.forest(S), 'wide', (S, R) => hero(S, [0.2, 0, 0.2], 0.2));
preset('forest_b', (S) => N.forest(S), 'chop', (S, R) => hero(S, [0.4, 0, -0.1], 0.9, 'pleased'));
preset('beach', (S) => N.beach(S), 'wide', (S, R) => { hero(S, [0.2, 0, 0.7], 0.2); sitter(S, R.anchors.lounger0, -0.35, 'pleased'); });
preset('beach_b', (S) => N.beach(S), 'hammock', (S, R) => { const h = hero(S, R.anchors.hammock, PI / 2, 'asleep'); h.p.y = R.anchors.hammock[1] + 0.22; h.p.x = R.anchors.hammock[0] + 0.55; h.p.pitch = -1.35; h.p.yaw = PI / 2; h.apply(); });
preset('campsite', (S) => N.campsite(S), 'wide', (S, R) => { R.seats.forEach((s, i) => sitter(S, s.pos, s.yaw, ['happy', 'surprise', 'deadpan'][i])); });
preset('campsite_b', (S) => N.campsite(S, { time: 'night' }), 'sky', (S, R) => sitter(S, R.seats[2].pos, 0, 'wow'));
preset('desert', (S) => N.desert(S, { garden: 1 }), 'wide', (S) => hero(S, [0, 0, 0], 0));
preset('savanna', (S) => N.savanna(S), 'wide', (S) => hero(S, [-1.2, 0, 0], PI / 2, 'grin'));
preset('savanna_b', (S) => N.savanna(S), 'run', (S) => hero(S, [0, 0, 0], PI / 2 - 0.4, 'grin'));
preset('road', (S) => N.countryRoad(S), 'wide', (S, R) => { hero(S, R.pointAt(0.1), 0.1); });
preset('road_b', (S) => N.countryRoad(S, { time: 'sunset', finish: 'finish', sub: '(of what?)' }), 'low', (S, R) => hero(S, R.pointAt(0.12), PI, 'happy'));
preset('village', (S) => N.village(S), 'wide', (S, R) => hero(S, R.anchors.center, 0));
preset('village_b', (S) => { const R = N.village(S); R.light(1, 1); return R; }, 'signs', (S) => hero(S, [-1.9, 0, -0.3], 0.5, 'wow'));
preset('tennis', (S) => N.tennisCourt(S), 'wide', (S, R) => { hero(S, R.anchors.playerL, PI / 2); hero(S, R.anchors.playerR, -PI / 2); sitter(S, R.seats[1], 0, 'sleepy'); });
preset('tennis_b', (S) => N.tennisCourt(S), 'stands', (S, R) => { sitter(S, R.seats[1], 0, 'sleepy'); sitter(S, R.anchors.umpire, 0, 'deadpan'); });
preset('football', (S) => N.footballPitch(S), 'wide', (S, R) => { hero(S, [-0.4, 0, 0.3], PI / 2, 'grin'); hero(S, [1.2, 0, -0.2], -PI / 2, 'shock'); });
preset('football_b', (S) => N.footballPitch(S), 'goal', (S) => hero(S, [-2.6, 0, 0.3], PI / 2 - 0.5, 'wow'));
preset('zoo', (S) => N.zoo(S), 'wide', (S, R) => { sitter(S, R.anchors.sit, 0.2, 'deadpan'); hero(S, R.anchors.visitorL, PI - 0.3); });
preset('zoo_b', (S) => N.zoo(S, { habitat: 'panda' }), 'inside', (S, R) => sitter(S, R.anchors.sit, 0.2, 'deadpan'));
preset('hilltop', (S) => N.hilltop(S), 'wide', (S, R) => hero(S, R.anchors.stand, 0.3, 'wow'));
preset('hilltop_b', (S) => N.hilltop(S, { time: 'night', bench: true }), 'back', (S, R) => sitter(S, R.anchors.sit, PI, 'neutral'));
preset('wedding', (S) => N.wedding(S), 'wide', (S, R) => { hero(S, R.anchors.bride, PI / 2 - 0.4); hero(S, R.anchors.groom, -PI / 2 + 0.4); sitter(S, R.anchors.seat5, PI, 'sad'); });
preset('wedding_b', (S) => N.wedding(S), 'couple', (S, R) => { hero(S, R.anchors.bride, 0.5); hero(S, R.anchors.groom, -0.5, 'pleased'); });
preset('moon', (S) => N.moonBase(S), 'wide', (S, R) => { hero(S, [0, 0, 0.3], 0, 'wow'); });
preset('moon_b', (S) => N.moonBase(S), 'pool', (S, R) => sitter(S, R.anchors.lounger, -0.7, 'pleased'));

page('hq', (S) => { const R = studio(S, [['treehouse', 0, 0, N.treehouse()]], { floor: 0x74cf68, size: 5 }); N.sky(S, { time: 'day', size: 5 }); hero(S, [0.55, 1.62, 0.45], -0.2, 'smug'); return R; }, (S) => S.stage.cam([0.6, 2.4, 6.2], [0.2, 2.0, 0], 34));
page('lemon', (S) => { const R = studio(S, [['lemonadeStand', 0, 0, N.lemonadeStand()]], { floor: 0x74cf68, size: 3 }); N.sky(S, { time: 'day', size: 3 }); hero(S, [0, 0, -0.62], 0, 'smug'); return R; }, (S) => S.stage.cam([0.5, 1.4, 4.0], [0, 0.85, 0], 32));
// morphs
for (const g of [0, 0.5, 1]) preset('garden' + g * 100, (S) => N.desert(S, { garden: g }), 'wide', (S) => { hero(S, [0, 0, 0], 0); tag(S, 'garden ' + g, [0, 2.4, -1]); });
preset('earth_day', (S) => N.space(S, { moon: true }), 'full');
preset('earth_night', (S) => { const R = N.space(S); R.earth.setNight(1); return R; }, 'full');
preset('earth_smile', (S) => { const R = N.space(S); R.earth.setNight(1); R.earth.setSmiley(1); return R; }, 'full');
preset('earth_horizon', (S) => { const R = N.space(S, { horizon: true }); R.earth.setSpin(1.6); return R; }, 'horizon');

// kit catalogue
function studio(S, items, o = {}) {
  S.stage.look({ skyTop: 0x6c5ce7, skyBottom: 0xa29bfe, shadeCol: 0x9d93d6, groundCol: 0xd8cfe6 });
  S.stage.light([0.5, 0.8, 0.6], [0, 0.5, -1], o.size || 9);
  mesh(geo.plane(120, 120), toon(o.floor ?? 0x8d83e8, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
  const R = { items: [] };
  for (const [name, x, z, obj, ly, s] of items) { obj.position.set(x, 0, z); if (s) obj.scale.multiplyScalar(s); S.scene.add(obj); R.items.push({ name, pos: [x, ly ?? 0, z + 0.6] }); if (obj.update) obj.update(0.7); }
  return R;
}
function kitPage(id, make, cam, o) {
  page(id, (S) => studio(S, make(S), o), (S, t, R) => { S.stage.cam(...cam); for (const i of R.items) tag(S, i.name, i.pos, { dy: 16, size: 30 }); });
}
kitPage('kit_trees', () => [['round', -7.5, -2, N.tree({ kind: 'round' })], ['pine', -5, -2, N.tree({ kind: 'pine' })], ['palm', -2.8, -2, N.tree({ kind: 'palm' })], ['birch', 0, -2, N.tree({ kind: 'birch' })], ['blossom', 2.6, -2, N.tree({ kind: 'blossom' })], ['bamboo', 4.8, -2, N.tree({ kind: 'bamboo' })], ['acacia', 7.8, -2, N.tree({ kind: 'acacia' })],
  ['cactus', -7, 2, N.tree({ kind: 'cactus' })], ['fruit', -4.4, 2, N.tree({ kind: 'fruit' }), 0, 0.6], ['bush', -2.2, 2, N.bush({ berries: true })], ['rock', -0.3, 2, N.rock({ moss: true })], ['log', 1.7, 2, N.log()], ['stump', 3.3, 2, N.stump({ axe: true })], ['flowers', 5, 2, N.flowers({ area: [1.4, 1] })], ['mushrooms', 6.7, 2, N.mushrooms()], ['tufts', 8, 2, N.tufts({ area: [1, 1], n: 10 })]], [[0, 5.5, 15], [0, 1.4, -0.5], 36]);
kitPage('kit_camp', () => [['tent', -5, -1.5, N.tent()], ['cabin', -1.6, -2.2, N.cabin()], ['treehouse', 2.8, -2.2, N.treehouse()], ['campfire', -5, 1.6, N.campfire()], ['lantern', -3.6, 1.8, N.lantern()], ['picnicTable', -1.8, 1.6, N.picnicTable()], ['parkBench', 0.4, 1.8, N.parkBench()], ['chessTable', 2.6, 1.8, N.chessTable()], ['well', 4.6, 1.5, N.well()], ['lampPost', 6, 0, N.lampPost({ on: true })]], [[0.4, 4.2, 11.5], [0.4, 1.1, -0.5], 36]);
kitPage('kit_fair', () => [['stall', -5.6, -2, N.stall({ sign: 'handmade mugs' })], ['lemonadeStand', -3, -2, N.lemonadeStand()], ['finishArch', 0.6, -2.4, N.finishArch({ text: 'finish', sub: '(of what?)' })], ['signpost', 3.8, -2, N.signpost({ text: ['nowhere →', '← home'] })], ['woodSign', 6, -2, N.woodSign({ text: 'unplugged zone', h: 0.4 })],
  ['weddingArch', -5.4, 1.4, N.weddingArch(), 0, 0.7], ['gardenChair', -3.4, 2, N.gardenChair()], ['beachUmbrella', -2, 1.4, N.beachUmbrella(), 0, 0.8], ['sunLounger', -0.3, 2, N.sunLounger()], ['drinkCrate', 1.3, 2.2, N.drinkCrate()], ['hammock', 4.6, 1.4, N.hammock(), 0, 0.65]], [[0.2, 4.4, 12.5], [0.2, 0.9, -0.3], 36]);
kitPage('kit_sport', () => [['goal', -4.6, -1.5, N.goal()], ['scoreboard', -1.8, -1.8, N.scoreboard()], ['bleachers', 1.6, -1.6, N.bleachers()], ['umpireChair', 4.4, -1.6, N.umpireChair()], ['tennisNet', -3.6, 1.6, N.tennisNet({ w: 3 })], ['fenceWood', -0.4, 1.8, N.fenceWood({ len: 2.4 })], ['glassPanel', 2, 1.6, N.glassPanel()], ['rockLedge', 4, 1.8, N.rockLedge()], ['tyreSwing', 6, 0, N.tyreSwing()]], [[0.4, 4.0, 10.5], [0.4, 0.8, -0.3], 36]);
kitPage('kit_land', () => [['hill', -9, -6, N.hill({ r: 4, h: 2 })], ['mountain', 0, -14, N.mountain({ r: 7, h: 7 })], ['cloud', 8, -6, N.cloud({ s: 1 })], ['pond', -5, 1.5, N.pond({ r: 1.4 })], ['water', 0, 1.5, N.water({ w: 3, d: 2 })], ['path', 4.5, 1.5, N.path({ pts: [[-1, 1.5], [0.3, 0], [-0.5, -1.8]] })]], [[0, 6, 14], [0, 1.6, -3], 38]);
export { shots };
