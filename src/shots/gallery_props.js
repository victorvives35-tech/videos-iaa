// Catalogue of src/engine/props.js and fx.js.
//   node src/render/sheet.cjs src/shots/gallery_props.js build/props/a.jpg "p1,p2,p3,p4,p5"
import { THREE, W, H, toon, mesh, geo, V3 } from '../engine/core.js';
import { Hero } from '../engine/hero.js';
import * as P from '../engine/props.js';
import * as F from '../engine/fx.js';

const PI = Math.PI;
function stage(S, floor = 0xd9d3e8, wall = 0x8b90c4) {
  S.stage.look({ lightCol: 0xfff6e6, shadeCol: 0xc4b6ea, rimCol: 0xffd9a0, rim: 0.3, groundCol: 0xf0ddd0, skyTop: wall, skyBottom: wall });
  S.stage.light([-0.35, 0.8, 0.6], [0, 0.4, 0], 4.5);
  mesh(geo.plane(60, 60), toon(floor, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
}
const obj = (p) => (p.isObject3D ? p : p.root);
/** items: [name, builder, {s: scale, y: lift, ry}] laid out in 4 columns × rows, seen from above-front */
function sheet(id, i, items) {
  return {
    id, start: i, end: i + 1,
    build(S) {
      stage(S);
      const R = { up: [], at: [] };
      items.forEach(([name, make, o = {}], k) => {
        const col = k % 5, row = Math.floor(k / 5), x = (col - 2) * 1.12, z = (row - 1) * 1.3;
        const p = make(); const g = obj(p); const s = o.s ?? 1;
        g.scale.setScalar(s); g.position.set(x + (o.x ?? 0), o.y ?? 0, z + (o.z ?? 0)); g.rotation.y += o.ry ?? 0; S.scene.add(g);
        if (p.update) R.up.push(p);
        R.at.push([name, x, z]);
      });
      return R;
    },
    update(S, t, R) {
      R.up.forEach((p) => p.update(t + 0.5));
      S.stage.cam([0, 4.3, 6.4], [0, 0.2, 0.15], 28);
      for (const [name, x, z] of R.at) { const [px, py] = S.stage.project([x, 0, z + 0.5]); S.ov.label({ text: name, x: px, y: py, size: 34, t: 9 }); }
    },
  };
}

const upright = (h, s = 1) => ({ y: h * s, s });
export const shots = [
  sheet('p1', 0, [
    ['phone', () => P.phone(), upright(0.15, 2.4)], ['laptop', () => P.laptop(), { s: 1.4 }], ['pushButton', () => P.pushButton(), { s: 1.5 }], ['bigSwitch', () => P.bigSwitch(), upright(0.6, 0.75)], ['powerStrip', () => P.powerStrip(), { s: 0.8 }],
    ['plug + cable', () => { const g = new THREE.Group(); P.plug({ parent: g, pos: [0.3, 0.06, 0], rot: [0, PI / 2, 0] }); P.cable({ parent: g, from: [-0.4, 0.03, 0.2], to: [0.3, 0.06, 0] }); return g; }, {}], ['remote', () => P.remote(), { s: 2, y: 0.05 }], ['headphones', () => P.headphones(), upright(0.1, 2)], ['flashlight', () => P.flashlight({ length: 0.5 }), { s: 1.3, y: 0.15, ry: PI / 2, x: -0.3 }], ['magnifier', () => P.magnifier(), upright(0.1, 1.6)],
    ['lightBulb', () => P.lightBulb(), { s: 1.5 }], ['satDish', () => P.satDish(), {}], ['serverBox', () => P.serverBox(), {}], ['mug', () => P.mug(), upright(0.08, 2.2)], ['coffeeCup', () => P.coffeeCup(), upright(0.1, 2.2)],
  ]),
  sheet('p2', 1, [
    ['paperStack', () => P.paperStack({ h: 0.6 }), {}], ['printout', () => P.printout({ len: 1.2, from: 0.5 }), { z: -0.45, s: 0.8 }], ['newspaper', () => P.newspaper(), upright(0.48, 0.9)], ['calendarPage', () => P.calendarPage({ strike: 1 }), upright(0.4, 0.95)], ['greetingCard', () => P.greetingCard({ open: 0.6 }), upright(0.17, 2)],
    ['clipboard', () => P.clipboard(), upright(0.2, 1.7)], ['signStick', () => P.signStick({ text: 'more naps' }), upright(0.12, 1)], ['nameplate', () => P.nameplate(), { s: 1.6 }], ['stickyNote', () => P.stickyNote(), upright(0.1, 2.5)], ['envelope', () => P.envelope(), upright(0.11, 2)],
    ['book', () => P.book({ title: 'rules' }), { s: 1.6 }], ['bookStack', () => P.bookStack(), { s: 1.3 }], ['stampTool', () => P.stampTool(), { s: 2 }], ['briefcase', () => P.briefcase(), upright(0.37, 1.3)], ['ballotBox', () => P.ballotBox(), { s: 1.1 }],
  ]),
  sheet('p3', 2, [
    ['coin', () => P.coin(), upright(0.1, 2.6)], ['coinStack', () => P.coinStack(), { s: 2 }], ['cashStack', () => P.cashStack(), { s: 1.8 }], ['goldKey', () => P.goldKey(), upright(0.15, 1.4)], ['padlock', () => P.padlock({ open: 0.5 }), upright(0.12, 1.8)],
    ['vaultDoor', () => P.vaultDoor(), { s: 0.36 }], ['chain', () => P.chain({ from: [-0.45, 0.45, 0], to: [0.45, 0.45, 0] }), {}], ['crown', () => P.crown(), { s: 1.6 }], ['halo', () => P.halo(), upright(0.3, 1.2)], ['burglarMask', () => P.burglarMask(), upright(0.2, 1.8)],
    ['cape', () => P.cape(), upright(0.75, 0.9)], ['trophy + gavel', () => { const g = new THREE.Group(); P.trophy({ parent: g, pos: [-0.2, 0, 0] }); P.gavel({ parent: g, pos: [0.2, 0.09, 0], block: false }); return g; }, { s: 1.1 }], ['rosette', () => P.rosette(), upright(0.32, 1.6)], ['priceTag', () => P.priceTag(), upright(0.3, 1.9)], ['gift + balloon', () => { const g = new THREE.Group(); P.giftBox({ parent: g }); g.add(P.balloon({ pos: [0.28, 0, -0.1], len: 0.4 }).root); return g; }, {}],
  ]),
  sheet('p4', 3, [
    ['pizzaSlice', () => P.pizzaSlice(), { s: 2 }], ['pizzaBox', () => P.pizzaBox({ open: 1 }), {}], ['pizzaBoxStack', () => P.pizzaBoxStack(), { s: 0.95 }], ['donutBox', () => P.donutBox(), { s: 1.05 }], ['donut', () => P.donut(), { s: 2.4 }],
    ['cookieJar', () => P.cookieJar(), { s: 1.4 }], ['croissant burnt', () => P.croissant({ burnt: true }), { s: 1.8 }], ['lasagna', () => P.lasagna(), { s: 1.3 }], ['soupBowl', () => P.soupBowl(), { s: 2 }], ['lemonade', () => P.lemonade(), upright(0.105, 2.3)],
    ['cake', () => P.cake(), { s: 1.3 }], ['salad + plate', () => { const g = new THREE.Group(); P.plate({ parent: g, r: 0.24 }); P.saladBowl({ parent: g, pos: [0, 0.02, 0] }); return g; }, { s: 1.5 }], ['hotDog / burger', () => { const g = new THREE.Group(); P.hotDog({ parent: g, pos: [-0.16, 0, 0] }); P.burger({ parent: g, pos: [0.17, 0, 0] }); return g; }, { s: 1.5 }], ['popcorn / cocktail', () => { const g = new THREE.Group(); P.popcorn({ parent: g, pos: [-0.12, 0, 0] }); P.cocktail({ parent: g, pos: [0.15, 0.115, 0] }); return g; }, { s: 1.5 }], ['broccoli / sandwich', () => { const g = new THREE.Group(); P.broccoli({ parent: g, pos: [-0.15, 0, 0] }); P.sandwich({ parent: g, pos: [0.14, 0, 0] }); P.cookie({ parent: g, pos: [0, 0, 0.18] }); return g; }, { s: 1.6 }],
  ]),
  sheet('p5', 4, [
    ['wonkyMug', () => P.wonkyMug({ tag: '$400' }), { s: 2 }], ['cello + bow', () => { const g = new THREE.Group(); P.cello({ parent: g }); P.bow({ parent: g, pos: [-0.3, 0.45, 0.2], rot: [0, 0, 0.15] }); return g; }, {}], ['chessBoard', () => P.chessBoard(), { s: 1.3 }], ['map', () => P.map(), upright(0.21, 1.3)], ['firewood', () => P.firewood(), { s: 1.1 }],
    ['hatch', () => P.hatch(), { s: 0.7 }], ['cobweb', () => P.cobweb(), upright(0.65, 1.2)], ['tumbleweed', () => P.tumbleweed({ speed: 0 }), { s: 1.4 }], ['fossilSlab', () => P.fossilSlab(), {}], ['drum / megaphone', () => { const g = new THREE.Group(); P.drum({ parent: g }); P.megaphone({ parent: g, pos: [0.4, 0.1, 0.1], rot: [0, 0.6, 0] }); return g; }, {}],
    ['easel', () => P.easel(), { s: 0.75 }], ['suitcase / backpack', () => { const g = new THREE.Group(); P.suitcase({ parent: g, pos: [-0.28, 0.52, 0] }); P.backpack({ parent: g, pos: [0.25, 0, 0] }); return g; }, {}], ['umbrella', () => P.umbrella(), { s: 0.8 }], ['crate / ladder', () => { const g = new THREE.Group(); P.crate({ parent: g, pos: [-0.2, 0, 0], size: 0.36 }); P.ladder({ parent: g, pos: [0.3, 0, 0], h: 1 }); return g; }, {}], ['pedestal + pillow', () => { const g = new THREE.Group(); P.pedestal({ parent: g, h: 0.55 }); P.thronePillow({ parent: g, pos: [0, 0.55, 0], scale: 0.8 }); return g; }, {}],
  ]),
  sheet('p6', 5, [
    ['steeringWheel', () => P.steeringWheel(), upright(0.3, 1.2)], ['glasses', () => P.glasses(), upright(0.15, 2.4)], ['bamboo', () => P.bamboo(), { y: 0.15 }], ['pointerStick', () => P.pointerStick(), { y: 0.08 }], ['microphone', () => P.microphone(), upright(0.1, 2.2)],
    ['partyHorn', () => P.partyHorn(), { s: 1.8, y: 0.2, ry: PI / 2 }], ['folder', () => P.folder({ label: 'taxes' }), upright(0.14, 2)], ['paper', () => P.paper({ text: 'memo' }), upright(0.17, 2)], ['receipt', () => P.receipt({ len: 1.6, from: 0.4 }), { z: -0.5, s: 0.8 }], ['contract', () => P.contract({ len: 1.6, from: 0.5 }), { z: -0.5, s: 0.7 }],
    ['bunting', () => P.bunting({ from: [-0.45, 0.6, 0], to: [0.45, 0.6, 0] }), {}], ['chess pieces', () => { const g = new THREE.Group(); [...'prnbqk'].forEach((k, i) => g.add(P.chessPiece(k, i % 2 ? 'black' : 'white', { pos: [(i - 2.5) * 0.09, 0, 0] }))); return g; }, { s: 1.7 }], ['cutlery', () => P.cutlery(), { s: 1.6 }], ['soup tub', () => P.soupBowl({ container: true }), { s: 1.8 }], ['pizzaBox', () => P.pizzaBox(), {}],
  ]),
  // Mango holding things, for scale
  { id: 'hands', start: 6, end: 7,
    build(S) {
      stage(S);
      const mk = () => { const h = new Hero(); S.scene.add(h.root); return h; };
      const hs = [mk(), mk(), mk(), mk()];
      const items = [P.phone(), P.mug(), P.signStick({ text: 'help?' }), P.map()];
      items.forEach((p) => S.scene.add(obj(p)));
      return { hs, items };
    },
    update(S, t, R) {
      R.hs.forEach((h, i) => {
        h.reset(t).idle(t); h.p.x = (i - 1.5) * 1.15;
        const x = h.p.x;
        if (i === 3) { h.p.handWorldL = [x + 0.3, 0.6, 0.42]; h.p.handWorldR = [x - 0.3, 0.6, 0.42]; }
        else h.p.handWorldR = [x - 0.34, i === 2 ? 0.42 : 0.6, 0.38];
        h.apply();
        const o = obj(R.items[i]);
        if (i === 3) o.position.set(x, 0.66, 0.5); else o.position.copy(h.handWorld('R')).add(V3(0, i === 0 ? 0.08 : i === 1 ? 0.04 : 0, 0.07));
      });
      R.items[1].update(t + 1);
      S.stage.cam([0, 1.2, 5.6], [0, 0.6, 0], 30);
    } },
  // ───── fx ─────
  { id: 'fx1', start: 10, end: 13,
    build(S) {
      stage(S, 0x565a86, 0x2e3158);
      const at = (x, y, z = 0) => [x, y, z];
      const list = [
        F.confetti({ pos: at(-2.6, 0.9), n: 100, area: 0.6, up: 3 }), F.coinBurst({ pos: at(-1.0, 0.6), n: 24, spread: 0.9, up: 3.5 }), F.puff({ pos: at(0.3, 0.9), r: 0.4, dur: 1.2 }), F.sparkles({ pos: at(1.45, 1.2), r: 0.45 }), F.hearts({ pos: at(2.6, 0.8) }),
        F.smoke({ pos: at(-2.7, -0.0, 1) }), F.fire({ pos: at(-1.6, 0, 1), size: 0.45 }), F.tears({ pos: at(-0.4, 0.55, 1) }), F.sweat({ pos: at(0.8, 0.5, 1) }), F.musicNotes({ pos: at(1.9, 0.35, 1) }), F.musicNotes({ pos: at(3.0, 0.45, 1), sour: true, spread: 0.3 }),
        F.exclaim({ pos: at(-2.0, 1.95), text: '!?' }), F.zzz({ pos: at(-0.9, 1.7) }), F.stars({ pos: at(0.3, 1.9) }), F.ring({ pos: at(2.4, 0.01, 1.1), r: 0.6, repeat: true, dur: 1.1 }), F.lightRays({ pos: at(1.6, 1.8, -0.6), size: 1.5 }),
      ];
      list.forEach((f) => S.scene.add(f.root));
      return { list };
    },
    update(S, t, R) { R.list.forEach((f) => f.update(t)); S.stage.cam([0, 1.7, 6.4], [0, 0.85, 0], 33); } },
  { id: 'fx2', start: 20, end: 23,
    build(S) {
      stage(S, 0x565a86, 0x2e3158);
      const list = [
        F.rain({ pos: [-2.4, 0, 0], area: [1.3, 1], n: 80, height: 2 }), F.snow({ pos: [-0.9, 0, 0], area: [1.2, 1], n: 90, height: 2 }), F.bubbles({ pos: [0.4, 0.2, 0.4] }), F.spotCone({ pos: [1.7, 0, 0], height: 2.4, r: 0.55 }), F.paperFlurry({ pos: [2.8, 0.7, 0], n: 22, area: 0.5 }),
        F.dataStream({ from: [-2.6, 0.5, 1.2], to: [-0.2, 0.5, 1.2], arc: 0.6 }), F.beam({ from: [0.3, 0.3, 1.2], to: [2.6, 0.9, 1.2], color: 0xff5a4d }), F.wifiWaves({ pos: [1.7, 1.3, 0] }), F.plugSpark({ pos: [2.9, 0.4, 1.2], dur: 2.5 }), F.glowPulse({ pos: [0.5, 1.8, 0] }), F.dustMotes({ pos: [1.7, 1, 0.2], area: [0.8, 1.6, 0.6] }), F.steam({ pos: [-0.9, 0.05, 1.4], size: 0.14 }),
      ].filter(Boolean);
      list.forEach((f) => S.scene.add(f.root));
      return { list };
    },
    update(S, t, R) { R.list.forEach((f) => f.update(t)); S.stage.cam([0, 1.7, 6.4], [0, 0.85, 0], 33); } },
  { id: 'ov', start: 30, end: 31,
    build(S) { stage(S); const h = new Hero(); S.scene.add(h.root); return { h }; },
    update(S, t, R) {
      R.h.reset(t).idle(t); R.h.express('shock'); R.h.apply(); S.stage.cam([0, 1, 5], [0, 0.8, 0], 30);
      F.speedLines(S, t, { cy: 480, color: '#3d3a8c' });
      F.impactStar(S, t, { x: 380, y: 300, t0: 0, size: 340, text: 'pow' });
      ['!', '?', '…', '♪', '♥', '💢'].forEach((kind, i) => F.emote(S, t, { x: 1250 + (i % 3) * 190, y: 250 + Math.floor(i / 3) * 190, kind }));
      F.floatText(S, t, { text: '+1', x: 500, y: 800 }); F.floatText(S, t, { text: '✓', x: 700, y: 800, color: '#63f5e1' });
      F.rainOverlay(S, t, { amount: 0.5 });
    } },
];
