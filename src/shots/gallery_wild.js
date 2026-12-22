// Catalogue / test program for wild.js.  1 second = 1 page:
//   node src/render/sheet.cjs src/shots/gallery_wild.js build/wild/a.jpg "elephant@0.5,elephant@1.5,bat@0.5" 3 640
import { mesh, geo, toon, group } from '../engine/core.js';
import { Hero } from '../engine/hero.js';
import { C } from '../engine/palette.js';
import { Elephant, Bat, Squirrel, Raccoon, PrairieDog, Deer, roost, cave, fig, acorn, acornPile, burrow } from '../engine/wild.js';

const PI = Math.PI, T = 0.6;
const LOOKS = {
  lilac: { top: 0x6c5ce7, bottom: 0xa29bfe, floor: 0x8d83e8, shade: 0x9d93d6 },
  sand: { top: 0x58a8e8, bottom: 0xffe2a8, floor: 0xe8b860, shade: 0xb08ac8 },
  green: { top: 0x58a8e8, bottom: 0xcdeeff, floor: 0x7fcf6c, shade: 0x9a8fd0 },
};
function studio(S, look = 'lilac', size = 5, focus = [0, 0.4, 0]) {
  const L = LOOKS[look];
  S.stage.look({ skyTop: L.top, skyBottom: L.bottom, shadeCol: L.shade, groundCol: 0xd8cfe6 });
  S.stage.light([0.5, 0.8, 0.6], focus, size);
  mesh(geo.plane(120, 120), toon(L.floor, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
}
// labels are queued and drawn after the camera of the page is set
const pending = [];
const tag = (text, world, o = {}) => pending.push({ text, world, o });
const flush = (S) => { for (const { text, world, o } of pending.splice(0)) { const [x, y] = S.stage.project(world); S.ov.label({ text, x: x + (o.dx || 0), y: y + (o.dy || 0), size: o.size || 38, t: 1, t0: 0 }); } };
const begin = (list) => list.forEach((c) => { c.reset(T); c.root.visible = false; });
const put = (c, x, z, yaw, label, h, fn) => { c.root.visible = true; c.p.x = x; c.p.z = z; c.p.yaw = yaw; c.p.blink = 0; if (fn) fn(c, c.p); c.apply(); if (label) tag(label, [x, h, z]); return c; };
const ball = (r, color) => mesh(geo.sphere(r, 20, 14), toon(color, { rim: 0.6 }));

export const shots = [
  { id: 'elephant', start: 0, end: 5,
    build(S) {
      studio(S, 'sand', 9, [0, 1.2, 0]);
      const R = { e: [0, 1, 2, 3].map((i) => new Elephant({ parent: S.scene, seed: i + 1 })), calf: new Elephant({ parent: S.scene, calf: true, scale: 0.45, seed: 9 }) };
      R.ball = ball(0.17, C.red); R.e[1].attach(R.ball, 'trunk'); R.melon = ball(0.2, C.green); S.scene.add(R.melon);
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), E = R.e; begin([...E, R.calf]); R.ball.visible = page === 3; R.melon.visible = page === 3;
      if (page === 0) {
        put(E[0], -3.6, 0, 0.5, 'rumble = 1', 3.5, (e, p) => { p.rumble = 1; p.trunk = -0.75; });
        put(E[1], 1.0, -0.8, -0.95, "headYaw + 'listening'", 3.5, (e, p) => { e.express('listening'); p.headYaw = 0.6; });
        put(R.calf, 4.2, 1.0, -0.35, 'calf: true, scale: 0.45', 1.85, (e, p) => { e.express('happy'); p.trunk = 0.8; });
        S.stage.cam([0, 2.5, 16.5], [0.3, 1.5, 0], 30);
      } else if (page === 1) {
        ['calm', 'happy', 'surprised'].forEach((n, i) => put(E[i], -3.4 + i * 3.4, 0, 0.3 - i * 0.3, n, 3.45, (e) => e.express(n)));
        S.stage.cam([0, 2.2, 12.5], [0, 1.75, 0], 30);
      } else if (page === 2) {
        put(E[0], -3.4, 0, 0.3, 'sad', 3.45, (e) => e.express('sad'));
        put(E[1], 0, 0, 0, 'listening', 3.45, (e) => e.express('listening'));
        put(E[2], 3.4, 0, -0.5, 'trunk = 1, mouth', 3.95, (e, p) => { e.express('happy'); p.trunk = 1; p.mouth = 0.8; });
        S.stage.cam([0, 2.2, 12.5], [0, 1.85, 0], 30);
      } else if (page === 3) {
        put(E[0], -3.6, 0, 0.7, 'trunk = 0', 3.45, (e, p) => { p.trunk = 0; });
        put(E[1], 0, 0, 0.7, "trunkCurl = 1 + attach(.., 'trunk')", 3.45, (e, p) => { p.trunk = -0.4; p.trunkCurl = 1; });
        R.melon.position.set(5.2, 0.2, 1.6);
        put(E[2], 3.6, 0, 0.7, 'trunkTip = [x, y, z]', 3.45, (e, p) => { p.trunkTip = [0.1, 0.5, 2.55]; e.express('happy'); });
        S.stage.cam([0, 2.2, 13.5], [0.3, 1.6, 0], 30);
      } else {
        for (let i = 0; i < 4; i++) put(E[i], -6 + i * 4, 0, PI / 2 - 0.2, 'walk ' + (i / 4).toFixed(2), 3.45, (e) => e.walk(i / 4));
        S.stage.cam([0, 2.2, 20], [0, 1.5, 0], 30);
      }
      flush(S);
    } },
  { id: 'bat', start: 5, end: 8,
    build(S) {
      const R = cave(S), n0 = Math.floor(R.spots.length / 2) - 2;
      R.b = [0, 1, 2, 3, 4].map((i) => new Bat({ parent: S.scene, pos: R.spots[n0 + i], seed: i + 1 }));
      R.b[2].attach(fig(), 'wingL');
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), b = R.b; b.forEach((c) => c.reset(T).idle(T));
      b[0].express('angry'); b[0].p.lean = 0.75; b[0].p.wingL = 0.75; b[0].p.mouth = 0.8; b[0].p.headYaw = 0.5;
      b[1].express('annoyed'); b[1].p.lean = -0.45; b[1].p.wingR = 0.45; b[1].p.headYaw = -0.5; b[1].p.lookX = -0.6;
      b[2].express('smug'); b[2].p.headYaw = 0.25;
      b[3].express('sleepy');
      b[4].express('shocked'); b[4].p.wrap = 0.25; b[4].p.headYaw = -0.5; b[4].p.lookX = -0.5;
      b.forEach((c) => c.apply());
      const c = [R.cams.row, R.cams.wide, R.cams.close][page] || R.cams.row;
      if (page === 2) S.stage.cam([c.pos[0] - 0.55, c.pos[1], c.pos[2]], [c.target[0] - 0.55, c.target[1], c.target[2]], c.fov); else S.stage.cam(c.pos, c.target, c.fov);
      tag(['cave: cams.row', 'cave: cams.wide', 'cave: cams.close'][page] || '', [0, page === 1 ? 3.3 : R.anchors.roost[1] + 0.32, 0], { dx: page === 2 ? -300 : 0 });
      flush(S);
    } },
  { id: 'batkit', start: 8, end: 12,
    build(S) {
      studio(S, 'lilac', 3, [0, 0.9, 0]);
      const R = { r: roost({ parent: S.scene, pos: [0, 1.4, 0], len: 3.4, kind: 'root', gap: 0.5 }), r2: roost({ parent: S.scene, pos: [0, 1.4, -1.2], len: 2.4 }) };
      R.b = [0, 1, 2, 3, 4, 5].map((i) => new Bat({ parent: S.scene, seed: i + 1 }));
      R.fig = fig(); R.b[4].attach(R.fig, 'wingR'); fig({ parent: S.scene, pos: [1.15, 0.03, 0.9], scale: 2 });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), b = R.b, sp = R.r.spots, y0 = 1.4; begin(b); R.r.root.visible = page < 2; R.r2.root.visible = false; R.fig.visible = page === 1;
      const hang = (i, label, fn) => put(b[i], sp[i][0], sp[i][2], 0, label, y0 + sp[i][1] + 0.24, (c, p) => { p.y = y0 + sp[i][1]; if (fn) fn(c, p); });
      if (page === 0) {
        ['neutral', 'annoyed', 'angry', 'smug', 'sleepy', 'shocked'].forEach((n, i) => hang(i, n, (c) => c.express(n)));
        S.stage.cam([0, 1.2, 2.9], [0, 1.2, 0], 30);
      } else if (page === 1) {
        hang(0, 'wrap = 1'); hang(1, 'wrap = 0.5', (c, p) => { p.wrap = 0.5; }); hang(2, 'wrap = 0', (c, p) => { p.wrap = 0; c.express('smug'); });
        hang(3, 'wingL = 0.8', (c, p) => { p.wingL = 0.8; p.lean = 0.4; c.express('angry'); p.headYaw = 0.5; });
        hang(4, "fig() in 'wingR'", (c, p) => { c.express('smug'); });
        hang(5, 'lean = -1', (c, p) => { p.lean = -1; c.express('annoyed'); });
        S.stage.cam([0, 1.2, 2.9], [0, 1.2, 0], 30);
      } else if (page === 2) {
        [0, 0.25, 0.5, 0.75].forEach((f, i) => put(b[i], -1.05 + i * 0.7, 0, [0, 0.5, 0.9, PI / 2][i], 'hang = 0, flap ' + f, 1.55, (c, p) => { p.hang = 0; p.y = 1.1; c.flap(f); p.mouth = i === 0 ? 0.9 : 0.2; if (i === 0) c.express('shocked'); }));
        S.stage.cam([0, 1.2, 2.9], [0, 1.1, 0], 30);
      } else {
        R.r.root.visible = true;
        hang(2, null, (c, p) => { p.wrap = 1; p.headYaw = 0.3; }); hang(3, null, (c, p) => { p.wrap = 0; c.express('shocked'); });
        S.stage.cam([0.25, 1.2, 1.25], [0.25, 1.19, 0], 30);
      }
      flush(S);
    } },
  { id: 'squirrel', start: 12, end: 15,
    build(S) {
      studio(S, 'green', 2.2, [0, 0.15, 0]);
      const R = { s: [0, 1, 2, 3, 4, 5].map((i) => new Squirrel({ parent: S.scene, seed: i + 1 })) };
      R.ac = [0, 2].map((i) => R.s[i].attach(acorn(), 'hands'));
      R.props = group({ parent: S.scene }); acornPile({ parent: R.props, pos: [0.75, 0, 0.35] }); acorn({ parent: R.props, pos: [1.0, 0.027, 0.4] });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), s = R.s; begin(s); R.props.visible = page === 1; R.ac.forEach((a) => { a.visible = page !== 1; });
      if (page === 0) {
        put(s[0], -0.95, 0, 0.5, "neutral + acorn() in 'hands'", 0.5);
        put(s[1], -0.57, 0, 0.3, 'paranoid, armL = [..]', 0.5, (c, p) => { c.express('paranoid'); p.armL = [0.13, 0.22, 0.05]; p.headYaw = 0.35; });
        put(s[2], -0.19, 0, 0.1, 'smug, cheeks = 1', 0.5, (c, p) => { c.express('smug'); p.cheeks = 1; });
        put(s[3], 0.19, 0, -0.1, 'guilty', 0.5, (c, p) => { c.express('guilty'); });
        put(s[4], 0.57, 0, -0.3, 'shocked, grabs head', 0.5, (c, p) => { c.express('shocked'); p.armL = [0.06, 0.285, 0.03]; p.armR = [-0.06, 0.285, 0.03]; });
        put(s[5], 0.95, 0, -0.5, 'thinking', 0.5, (c, p) => { c.express('thinking'); p.armR = [-0.02, 0.2, 0.085]; });
        S.stage.cam([0, 0.42, 2.5], [0, 0.2, 0], 30);
      } else if (page === 1) {
        put(s[0], -1.0, 0, PI / 2 - 0.5, 'up = 0', 0.46, (c, p) => { p.up = 0; });
        [0, 0.25, 0.5, 0.75].forEach((f, i) => put(s[i + 1], -0.6 + i * 0.36, 0, PI / 2 - 0.2, 'run ' + f, 0.46, (c) => c.run(f)));
        tag('acornPile()', [0.75, 0.2, 0.35]); tag('acorn()', [1.02, 0.12, 0.4]);
        S.stage.cam([0, 0.42, 2.5], [0, 0.18, 0], 30);
      } else {
        put(s[1], -0.2, 0, 0.45, null, 0, (c, p) => { c.express('paranoid'); p.armL = [0.13, 0.22, 0.05]; p.headYaw = 0.3; });
        put(s[2], 0.2, 0, -0.35, null, 0, (c, p) => { c.express('neutral'); p.cheeks = 1; });
        S.stage.cam([0, 0.26, 0.95], [0, 0.19, 0], 30);
      }
      flush(S);
    } },
  { id: 'raccoon', start: 15, end: 18,
    build(S) {
      studio(S, 'green', 2.6, [0, 0.25, 0]);
      const R = { r: [0, 1, 2, 3, 4, 5].map((i) => new Raccoon({ parent: S.scene, seed: i + 1 })) };
      const stick = R.stick = group(); mesh(geo.capsule(0.012, 0.5, 4, 8), toon(C.steel), { parent: stick, pos: [0, 0.22, 0] }); mesh(geo.rbox(0.09, 0.16, 0.014, 0.01), toon(C.navy), { parent: stick, pos: [0, 0.53, 0] });
      R.r[3].attach(stick, 'handR', { rot: [0.5, 0, 0.25] });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), r = R.r; begin(r);
      if (page === 0) {
        put(r[0], -1.5, 0, 0.5, 'default', 0.78);
        put(r[1], -0.9, 0, 0.3, 'handL + handR, delighted', 0.78, (c, p) => { c.express('delighted'); p.handL = [0.2, 0.5, 0.1]; p.handR = [-0.2, 0.5, 0.1]; });
        put(r[2], -0.3, 0, 0.1, "gripR = 'pinch'", 0.78, (c, p) => { c.express('delighted'); p.handR = [-0.05, 0.4, 0.2]; p.gripR = 'pinch'; p.mouth = 0; p.headTilt = 0.15; });
        put(r[3], 0.3, 0, -0.1, "gripR = 'fist' (selfie stick)", 0.78, (c, p) => { c.express('smug'); p.handR = [-0.22, 0.36, 0.16]; p.gripR = 'fist'; p.headYaw = -0.2; });
        put(r[4], 0.95, 0, PI / 2 - 0.4, 'stand = 0, walk', 0.78, (c, p) => { p.stand = 0; c.walk(0.15); });
        put(r[5], 1.6, 0, PI / 2 - 0.3, 'walk', 0.78, (c, p) => { c.walk(0.15); });
        S.stage.cam([0, 0.75, 4.2], [0, 0.34, 0], 30);
      } else if (page === 1) {
        ['neutral', 'delighted', 'smug', 'sneaky', 'shocked', 'serious'].forEach((n, i) => put(r[i], -1.25 + i * 0.5, 0, 0.4 - i * 0.16, n, 0.76, (c) => c.express(n)));
        S.stage.cam([0, 0.6, 3.3], [0, 0.36, 0], 30);
      } else {
        put(r[0], -0.34, 0, 0.4, null, 0); put(r[3], 0.34, 0, -0.3, null, 0, (c, p) => { c.express('serious'); p.handR = [-0.22, 0.36, 0.16]; p.gripR = 'fist'; });
        S.stage.cam([0, 0.42, 1.6], [0, 0.34, 0], 30);
      }
      flush(S);
    } },
  { id: 'prairie', start: 18, end: 20,
    build(S) {
      studio(S, 'sand', 2.4, [0, 0.1, 0]);
      const R = { d: [0, 1, 2, 3, 4, 5].map((i) => new PrairieDog({ parent: S.scene, seed: i + 1 })), holes: group({ parent: S.scene }) };
      for (let i = 0; i < 5; i++) burrow({ parent: R.holes, pos: [-1.6 + i * 0.7, 0, 0] });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), d = R.d; begin(d); R.holes.visible = page === 0;
      if (page === 0) {
        [['alarm = 0', 0, 0], ['alarm = 0.5', 0.5, 0], ['alarm = 1', 1, 0], ['duck = 0.5', 0, 0.5], ['duck = 1', 0, 1]].forEach(([n, al, dk], i) => put(d[i], -1.6 + i * 0.7, 0, 0.3 - i * 0.12, n, 0.52, (c, p) => { p.alarm = al; p.duck = dk; if (al) c.express('alarmed'); }));
        put(d[5], 1.9, 0.25, -0.5, 'no burrow', 0.52);
        S.stage.cam([0.1, 0.75, 3.6], [0.1, 0.2, 0], 30);
      } else {
        ['neutral', 'alarmed', 'judging', 'bored'].forEach((n, i) => put(d[i], -0.42 + i * 0.28, 0, 0.25 - i * 0.16, n, 0.43, (c) => c.express(n)));
        S.stage.cam([0, 0.3, 1.5], [0, 0.2, 0], 30);
      }
      flush(S);
    } },
  { id: 'deer', start: 20, end: 23,
    build(S) {
      studio(S, 'green', 5, [0, 0.6, 0]);
      const R = { d: [0, 1, 2, 3].map((i) => new Deer({ parent: S.scene, seed: i + 1, glasses: i === 3 ? 'shades' : null })), buck: new Deer({ parent: S.scene, antlers: true, seed: 7 }), fawn: new Deer({ parent: S.scene, fawn: true, scale: 0.6, seed: 8 }) };
      R.paper = mesh(geo.rbox(0.2, 0.27, 0.004, 0.002), toon(0xffffff, { rim: 0.2 })); R.d[3].attach(R.paper, 'mouth', { pos: [0, -0.13, 0.012], rot: [0.25, 0, 0] });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), d = R.d; begin([...d, R.buck, R.fawn]);
      if (page === 0) {
        for (let i = 0; i < 4; i++) put(d[i], -2.55 + i * 1.7, 0, PI / 2 - 0.2, 'walk ' + (i / 4).toFixed(2), 1.75, (c) => c.walk(i / 4));
        S.stage.cam([0, 1.3, 9], [0, 0.75, 0], 30);
      } else if (page === 1) {
        put(d[0], -3.0, 0, 0.9, 'graze = 1', 1.75, (c, p) => { p.graze = 1; });
        put(d[1], -1.6, 0, 0.3, 'squint', 1.75, (c) => c.express('squint'));
        put(R.buck, -0.3, 0, 0.4, 'antlers: true, alert', 1.95, (c) => c.express('alert'));
        put(R.fawn, 0.9, 0, 0.5, 'fawn: true, scale: 0.6', 1.15, (c) => c.express('pleased'));
        put(d[2], 2.0, 0, PI + 0.5, 'flag = 1', 1.75, (c, p) => { p.flag = 1; c.express('alert'); });
        put(d[3], 3.2, 0, -0.5, "glasses + attach(.., 'mouth')", 1.75);
        S.stage.cam([0, 1.3, 9], [0.1, 0.8, 0], 30);
      } else {
        ['calm', 'alert', 'squint', 'annoyed'].forEach((n, i) => put(d[i], -1.65 + i * 0.85, 0, 0.3 - i * 0.2, n, 1.72, (c) => c.express(n)));
        put(R.buck, 1.75, 0, -0.5, 'pleased', 1.9, (c) => c.express('pleased'));
        S.stage.cam([0, 1.35, 4.6], [0, 1.25, 0], 30);
      }
      flush(S);
    } },
  { id: 'lineup', start: 23, end: 24,
    build(S) {
      studio(S, 'lilac', 6, [0, 1, 0]);
      const R = { e: new Elephant({ parent: S.scene }), calf: new Elephant({ parent: S.scene, calf: true, scale: 0.45 }), d: new Deer({ parent: S.scene, antlers: true }), f: new Deer({ parent: S.scene, fawn: true, scale: 0.6 }), r: new Raccoon({ parent: S.scene }),
        s: new Squirrel({ parent: S.scene }), p: new PrairieDog({ parent: S.scene }), b: new Bat({ parent: S.scene }), b2: new Bat({ parent: S.scene }), hero: new Hero() };
      S.scene.add(R.hero.root);
      mesh(geo.rbox(0.5, 1, 0.5, 0.03), toon(0xfff6e6), { parent: S.scene, pos: [2.1, 0.5, 0] });
      for (let i = 1; i < 10; i++) mesh(geo.box(0.51, 0.012, 0.51), toon(i === 5 ? C.red : C.charcoal), { parent: S.scene, pos: [2.1, i * 0.1, 0], cast: false });
      R.roost = roost({ parent: S.scene, pos: [6.0, 1.3, 0], len: 0.9 });
      return R;
    },
    update(S, t, R) {
      begin([R.e, R.calf, R.d, R.f, R.r, R.s, R.p, R.b, R.b2]);
      put(R.e, -3.4, -0.3, 0.45, 'Elephant', 3.45); put(R.calf, -0.6, 0.3, 0.3, 'calf', 1.8);
      put(R.d, 0.75, 0, 0.5, 'Deer', 2.05); put(R.f, 1.5, 0.5, 0.5, 'fawn', 1.1);
      tag('1 m', [2.1, 1.22, 0]);
      R.hero.reset(T); R.hero.p.x = 2.95; R.hero.apply(); tag('Mango', [2.95, 1.55, 0]);
      put(R.r, 3.75, 0, 0.2, 'Raccoon', 0.82); put(R.s, 4.4, 0, 0.2, 'Squirrel', 0.62); put(R.p, 5.0, 0, 0, 'PrairieDog', 0.56);
      put(R.b, 6.0, 0, 0, 'Bat', 1.5, (c, p) => { p.y = 1.3 + R.roost.spots[0][1]; }); put(R.b2, 6.0, 0.9, -0.4, null, 0, (c, p) => { p.hang = 0; p.y = 0.45; c.flap(0.2); });
      S.stage.cam([1.2, 1.9, 15.5], [1.2, 1.35, 0], 30);
      flush(S);
    } },
];
