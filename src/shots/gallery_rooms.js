// Catalogue of src/engine/rooms.js: one shot per preset (t<1 wide cam, t>=1 alternative cam) + furniture kit.
import { geo, mesh, toon, V3 } from '../engine/core.js';
import { Hero } from '../engine/hero.js';
import * as R from '../engine/rooms.js';

const hero = (S, at, sit = false) => { const h = new Hero(); S.scene.add(h.root); return { h, at, sit }; };
function pose(H, t) {
  const h = H.h; h.reset(t).idle(t);
  if (H.sit) R.sitAt(h, H.at); else { h.p.x = H.at[0]; h.p.y = H.at[1]; h.p.z = H.at[2]; }
  h.apply();
}
const preset = (id, start, make, at, alt, o = {}) => ({
  id, start, end: start + 2,
  build(S) { const P = make(S); const a = at(P); return { P, H: a ? hero(S, a.pos || a, !!a.pos) : null, H2: a && a.pos ? a : null }; },
  update(S, t, B) {
    const P = B.P;
    if (B.H) { if (B.H2) B.H.at = B.H2; pose(B.H, t); }
    if (o.upd) o.upd(P, t);
    const c = P.cams[t < 1 ? 'wide' : alt];
    S.stage.cam(c.pos, c.target, c.fov, 0, c.up);
    S.ov.label({ text: id.replace('_', ' '), x: 190, y: 90, size: 60, t: 1, t0: 0 });
  },
});

function catalogue(id, start, items, perRow, dx, dz, cam) {
  return {
    id, start, end: start + 1,
    build(S) {
      S.stage.look({ skyTop: 0xcfd8ee, skyBottom: 0xf1ebe2, lightCol: 0xfff4e6, shadeCol: 0xbbaee4 });
      S.stage.light([-0.4, 0.8, 0.55], [0, 0, 0], 7);
      mesh(geo.plane(60, 60), toon(0xe9e2d6, { rim: 0 }), { parent: S.scene, rot: [-Math.PI / 2, 0, 0], cast: false });
      const rows = Math.ceil(items.length / perRow);
      return items.map(([name, make, y = 0], i) => {
        const x = (i % perRow - (perRow - 1) / 2) * dx, z = (Math.floor(i / perRow) - (rows - 1) / 2) * dz;
        const o = make(); const n = o.root || o; n.position.set(x, y, z); S.scene.add(n);
        return { name, p: [x, 0, z + 0.55] };
      });
    },
    update(S, t, L) {
      S.stage.cam(...cam);
      for (const it of L) { const p = S.stage.project(it.p); S.ov.label({ text: it.name, x: p[0], y: p[1] + 14, size: 32, t: 1, t0: 0 }); }
    },
  };
}

const kit1 = [
  ['sofa', () => R.sofa()], ['armchair', () => R.armchair()], ['bed', () => R.bed({ scale: 0.8 })], ['diningTable', () => R.diningTable({ w: 1.4 })], ['roundTable', () => R.roundTable()], ['chair', () => R.chair()],
  ['stool', () => R.stool()], ['officeChair', () => R.officeChair()], ['desk', () => R.desk()], ['monitor', () => R.monitor(), 0.3], ['tv (stand)', () => R.tv({ stand: true, w: 1.3, h: 0.75 })], ['shelf', () => R.shelf()],
  ['sideTable', () => R.sideTable()], ['lamp', () => R.lamp({ on: 1 }), 0.3], ['floorLamp', () => R.floorLamp({ on: 1 })], ['plant bush', () => R.plant()], ['plant tall', () => R.plant({ kind: 'tall' })], ['plant cactus', () => R.plant({ kind: 'cactus' })],
  ['rug', () => R.rug({ w: 1.5, d: 1.0 })], ['door', () => R.door({ open: 0.35 })], ['windowWall', () => R.windowWall({ view: 'sunset' }), 0.9], ['poster', () => R.poster({ text: 'hi!' }), 0.6], ['wallClock', () => R.wallClock({ scale: 1.6 }), 0.6], ['bigButton', () => R.bigButton({ scale: 1.8 }), 0.2],
];
const kit2 = [
  ['whiteboard', () => R.whiteboard({ w: 1.4, h: 0.85 }), 0.8], ['blackboard', () => R.blackboard({ w: 1.4, h: 0.85 }), 0.8], ['counter', () => R.counter({ w: 1.5 })], ['fridge', () => R.fridge({ lock: true })], ['fridge open', () => R.fridge({ open: 0.6 })], ['stove', () => R.stove()],
  ['sink', () => R.sink()], ['coffeeMachine', () => R.coffeeMachine(), 0.2], ['waterCooler', () => R.waterCooler()], ['filingCabinet', () => R.filingCabinet()], ['trashBin', () => R.trashBin()], ['coatRack', () => R.coatRack()],
  ['examBed', () => R.examBed({ scale: 0.9 })], ['podium', () => R.podium()], ['receptionDesk', () => R.receptionDesk({ scale: 0.85 })], ['pendantLamp', () => R.pendantLamp({ len: 0.5 }), 0.7], ['pizzaBoxes', () => R.pizzaBoxes()], ['tv (wall)', () => R.tv({ w: 1.2, h: 0.7 }), 0.7],
];

export const shots = [
  preset('bedroom', 0, (S) => R.bedroom(S), (P) => P.anchors.bedside, 'bed'),
  preset('bedroom_night', 2, (S) => R.bedroom(S, { time: 'night' }), (P) => P.anchors.bedside, 'top'),
  preset('kitchen', 4, (S) => R.kitchen(S), (P) => P.anchors.center, 'fridge', { upd: (P, t) => { P.fscreen.face(t, t < 1 ? {} : { text: 'DIET\nMODE' }); P.setLock(t < 1 ? 0 : 1); } }),
  preset('livingRoom', 6, (S) => R.livingRoom(S), (P) => P.anchors.sofaMid, 'overShoulder'),
  preset('livingRoom_night', 8, (S) => R.livingRoom(S, { time: 'night', pizza: 5 }), (P) => P.anchors.stand, 'sofa'),
  preset('office', 10, (S) => R.office(S), (P) => P.anchors.deskSeat, 'desk'),
  preset('meetingRoom', 12, (S) => R.meetingRoom(S, { seats: 12 }), (P) => P.anchors.seats[2], 'side'),
  preset('bossOffice', 14, (S) => R.bossOffice(S), (P) => P.anchors.deskSeat, 'button'),
  preset('doctorOffice', 16, (S) => R.doctorOffice(S), (P) => P.anchors.stand, 'desk'),
  preset('classroom', 18, (S) => R.classroom(S), (P) => P.anchors.teacher, 'kids'),
  preset('classroom_future', 20, (S) => R.classroom(S, { variant: 'future' }), (P) => P.anchors.teacher, 'board'),
  preset('restaurant', 22, (S) => R.restaurant(S), (P) => P.anchors.seats[3], 'along'),
  preset('cafe', 24, (S) => R.cafe(S), (P) => P.anchors.seatA, 'two'),
  preset('hallway', 26, (S) => R.hallway(S), (P) => P.anchors.insideSide, 'side', { upd: (P, t) => P.setOpen(t < 1 ? 0 : 1) }),
  preset('hallway_rain', 28, (S) => R.hallway(S, { time: 'rain', open: 1 }), (P) => P.anchors.doorway, 'door'),
  catalogue('kit1', 30, kit1, 6, 2.0, 2.3, [[0, 8.2, 10.6], [0, 0, 0.35], 37]),
  catalogue('kit2', 31, kit2, 6, 2.0, 2.5, [[0, 8.2, 10.6], [0, 0.1, 0.35], 37]),
];
