// Catalogue / test program for stages.js. 1 shot per preset; time 0.x = wide cam, 1.x = second framing, 2.x = third.
//   node src/render/sheet.cjs src/shots/gallery_stages.js build/stages/a.jpg "cycs@0.5,cycs@1.5,..." 3 640
import * as ST from '../engine/stages.js';
import { group, mesh, geo, toon } from '../engine/core.js';
import { Hero } from '../engine/hero.js';

const THEMES = Object.keys(ST.CYC_THEMES);
function hero(S) { const h = new Hero(); S.scene.add(h.root); return h; }
function place(h, T, a, o = {}) {
  h.reset(T).idle(T, 0.3); h.p.x = a[0]; h.p.y = a[1]; h.p.z = a[2]; h.p.yaw = o.yaw || 0; h.p.blink = 0;
  h.express(o.mood || 'happy'); if (o.pose) h.gesture(o.pose); if (o.noLegs) h.showLegs(false); h.apply();
}
const cam = (S, c) => S.stage.cam(c.pos, c.target, c.fov);
const name = (S, s) => S.ov.label({ text: s, x: 960, y: 1000, size: 72, t: 1, t0: 0 });

let n = 0;
const shot = (id, dur, build, update) => ({ id, start: n, end: (n += dur), build, update });

/** one preset: views = [[camName, heroAnchor(R), heroOpts, before(R)]] */
function preset(id, make, views) {
  return shot(id, views.length, (S) => { const R = make(S); R.h = hero(S); return R; }, (S, t, R) => {
    const v = views[Math.min(views.length - 1, Math.floor(t))];
    const [cn, at, o = {}, before] = v;
    if (before) before(R);
    if (R.update) R.update(t);
    place(R.h, t, at(R), o);
    cam(S, R.cams[cn]); name(S, id + '  ·  ' + cn);
  });
}
const main = (R) => R.anchors.main;

export const shots = [
  // every theme: page i
  ...THEMES.map((k) => shot('cyc_' + k, 1, (S) => { const R = ST.cyc(S, k); R.h = hero(S); return R; }, (S, t, R) => {
    place(R.h, 0.5, [0, 0, 0], { pose: 'wave', yaw: -0.15 }); cam(S, R.cams.mid); name(S, `cyc(S, '${k}')`);
  })),
  preset('cyc_views', (S) => ST.cyc(S, { color: 'coral', stageDisc: true, grid: true, backdropGlow: true }), [['wide', main], ['high', main], ['close', main]]),
  preset('voidStage', (S) => ST.voidStage(S), [['wide', main, { mood: 'worried' }], ['close', main, { mood: 'suspicious' }], ['high', () => [1, 0, 0], { mood: 'shock' }, (R) => R.setSpot(1, 0, 1)]]),
  preset('gameShow', (S) => ST.gameShow(S), [['wide', main], ['wide', (R) => R.anchors.host, { pose: 'pointL', yaw: 0.4 }, (R) => R.doors.forEach((d) => d.setOpen(1))], ['door0', (R) => R.anchors.door[0], {}, (R) => R.doors[0].setOpen(1)]]),
  preset('comedyClub', (S) => ST.comedyClub(S), [['wide', main], ['comic', main, { mood: 'grin', pose: 'shrug' }], ['crowd', main]]),
  preset('cinema', (S) => ST.cinema(S), [['audience', (R) => [R.anchors.seats[8].pos[0], R.anchors.seats[8].seatY - 0.28, R.anchors.seats[8].pos[2]], { yaw: Math.PI, mood: 'wow', noLegs: true }], ['behind', (R) => R.anchors.front], ['close', (R) => [R.anchors.seats[8].pos[0], R.anchors.seats[8].seatY - 0.28, R.anchors.seats[8].pos[2]], { yaw: Math.PI, mood: 'shock', noLegs: true }]]),
  preset('news', (S) => ST.newsStudio(S), [['wide', main], ['anchor', main, { mood: 'deadpan' }]]),
  preset('weather', (S) => ST.newsStudio(S, { kind: 'weather' }), [['wide', main, { pose: 'pointL', yaw: 0.35 }], ['presenter', main, { pose: 'pointL', yaw: 0.35 }]]),
  preset('grandHall', (S) => ST.grandHall(S), [['wide', main, { mood: 'confused' }], ['podium', (R) => R.anchors.podium, { mood: 'confused' }], ['low', main], ['high', main]]),
  preset('lab', (S) => ST.lab(S), [['wide', main, { yaw: 0.4 }], ['bench', (R) => R.anchors.behindBench]]),
  preset('museum', (S) => ST.museum(S), [['wide', main, { yaw: 0.45, mood: 'ooh' }], ['exhibit', main, { yaw: 0.9, mood: 'ooh' }]]),
  preset('throneRoom', (S) => ST.throneRoom(S), [['wide', main], ['throne', (R) => [0, R.throneSeat[1] - 0.3, R.throneSeat[2]], { mood: 'smug', noLegs: true }], ['low', main]]),
  preset('curtainStage', (S) => ST.curtainStage(S), [['wide', main], ['reveal', (R) => R.anchors.reveal, { mood: 'grin' }, (R) => R.setOpen(1)], ['easel', (R) => [-1.2, 0, 0.5]]]),
  preset('server', (S) => ST.server(S), [['wide', main], ['mid', main, { mood: 'wow' }], ['high', main]]),
  // loose pieces
  shot('pieces', 1, (S) => {
    const R = ST.cyc(S, 'lilac'); const g = group({ parent: S.scene });
    const pd = ST.stagePodium({ parent: g, pos: [-2.3, 0, 0] }); R.pd = pd;
    ST.throne({ parent: g, pos: [-0.2, 0, -0.9] });
    ST.serverRack({ parent: g, pos: [1.2, 0, -0.9] });
    ST.cinemaSeat({ parent: g, pos: [2.4, 0, -0.4], rot: [0, -0.4, 0] });
    ST.displayCase({ parent: g, pos: [3.6, 0, -0.6] });
    ST.velvetRope({ parent: g, pos: [2.6, 0, 1.0] });
    ST.micStand({ parent: g, pos: [0.8, 0, 0.8] });
    ST.spotlight({ parent: g, from: [-0.7, 3, 0.8], radius: 0.5 }).aim(-0.6, 0.9);
    ST.curtain({ parent: g, w: 2, h: 1.8, pos: [-2.6, 0, -2] }).setOpen(0.4);
    R.h = hero(S); return R;
  }, (S, t, R) => {
    const p = R.pd.tops.first; place(R.h, 0.5, [p[0] - 2.3, p[1], p[2]], { pose: 'up', mood: 'grin' });
    S.stage.cam([0.4, 2.4, 8.2], [0.4, 0.75, -0.3], 32);
    [['stagePodium', [-2.3, 0, 0.5], 40], ['throne', [-0.2, 2.25, -0.9], -20], ['serverRack', [1.2, 2.2, -0.9], -20], ['cinemaSeat', [2.4, 1.15, -0.4], -20], ['displayCase', [3.7, 1.35, -0.6], -20],
      ['curtain + setOpen', [-2.6, 2.2, -2], -20], ['micStand', [0.8, 0, 1.0], 50], ['velvetRope', [2.6, 0, 1.3], 50], ['spotlight', [-0.6, 0, 1.4], 50]].forEach(([s, a, dy]) => { const [x, y] = S.stage.project(a); S.ov.label({ text: s, x, y: y + dy, size: 40, t: 1, t0: 0 }); });
  }),
];
export const END = n;
