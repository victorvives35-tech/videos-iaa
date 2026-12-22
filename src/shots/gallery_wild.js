// Catalogue / test program for wild.js.  1 second = 1 page, times are relative to the shot:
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
const flush = (S) => { for (const { text, world, o } of pending.splice(0)) { const [x, y] = S.stage.project(world); S.ov.label({ text, x: x + (o.dx || 0), y: y + (o.dy || 0), size: o.size || 40, t: 1, t0: 0 }); } };
const begin = (list) => list.forEach((c) => { c.reset(T); c.root.visible = false; });
const put = (c, x, z, yaw, label, h, fn) => { c.root.visible = true; c.p.x = x; c.p.z = z; c.p.yaw = yaw; c.p.blink = 0; if (fn) fn(c, c.p); c.apply(); if (label) tag(label, [x, h, z]); return c; };
const ball = (r, color) => mesh(geo.sphere(r, 20, 14), toon(color, { rim: 0.6 }));
const count = (root) => { let n = 0; root.traverse((o) => { if (o.isMesh || o.isSprite) n++; }); return n; };

const SHOTS = [
  { id: 'elephant', pages: 6,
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
        put(E[1], 0, 0, 0.7, "trunkCurl = 1, ball in 'trunk'", 3.45, (e, p) => { p.trunk = -0.4; p.trunkCurl = 1; });
        R.melon.position.set(5.02, 0.2, 1.52);
        put(E[2], 3.6, 0, 0.7, 'trunkTip = [x, y, z]', 3.45, (e, p) => { p.trunkTip = [0.1, 0.52, 2.0]; e.express('happy'); });
        S.stage.cam([0, 2.2, 13.5], [0.3, 1.6, 0], 30);
      } else if (page === 4) {
        for (let i = 0; i < 4; i++) put(E[i], -6 + i * 4, 0, PI / 2 - 0.2, 'walk ' + (i / 4).toFixed(2), 3.45, (e) => e.walk(i / 4));
        S.stage.cam([0, 2.2, 20], [0, 1.5, 0], 30);
      } else {
        put(E[0], -1.2, 0, 0.55, null, 0, (e, p) => { e.idle(T); e.express('happy'); p.trunk = -0.55; p.trunkCurl = 0.5; });
        put(R.calf, 2.1, 1.5, -0.45, null, 0, (e, p) => { e.idle(T); e.express('surprised'); p.trunk = 0.3; });
        S.stage.cam([0.8, 2.0, 8.2], [0.5, 1.6, 0], 30);
      }
      flush(S);
    } },
  { id: 'bat', pages: 3,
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
      tag(['cave(S): cams.row', 'cave(S): cams.wide, ' + count(R.root) + ' meshes', 'cams.close (moved to the two that shove)'][page] || '', [page === 2 ? -0.55 : 0, page === 1 ? 3.3 : R.anchors.roost[1] + (page === 2 ? 0.1 : 0.3), 0]);
      flush(S);
    } },
  { id: 'batkit', pages: 4,
    build(S) {
      studio(S, 'lilac', 3, [0, 0.9, 0]);
      const R = { r: roost({ parent: S.scene, pos: [0, 1.4, 0], len: 3.4, kind: 'root', gap: 0.5, n: 6 }), r2: roost({ parent: S.scene, pos: [0, 1.4, 0], len: 1.6 }) };
      R.b = [0, 1, 2, 3, 4, 5].map((i) => new Bat({ parent: S.scene, seed: i + 1 }));
      R.fig = fig(); R.b[4].attach(R.fig, 'wingR'); R.fig2 = fig({ parent: S.scene, pos: [1.05, 1.02, 0.2], scale: 1 });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), b = R.b, sp = R.r.spots, y0 = 1.4; begin(b); R.r.root.visible = page < 2; R.r2.root.visible = page === 3; R.fig.visible = page === 1; R.fig2.visible = page === 1;
      const hang = (i, label, fn) => put(b[i], sp[i][0], sp[i][2], 0, label, y0 + sp[i][1] + 0.24 + (i % 2) * 0.07, (c, p) => { p.y = y0 + sp[i][1]; if (fn) fn(c, p); });
      if (page === 0) {
        ['neutral', 'annoyed', 'angry', 'smug', 'sleepy', 'shocked'].forEach((n, i) => hang(i, n, (c) => c.express(n)));
        tag("roost({ kind: 'root', len: 3.4, gap: 0.5 })", [0, 0.6, 0]);
        S.stage.cam([0, 1.2, 3.3], [0, 1.2, 0], 30);
      } else if (page === 1) {
        hang(0, 'wrap = 1'); hang(1, 'wrap = 0.5', (c, p) => { p.wrap = 0.5; }); hang(2, 'wrap = 0', (c, p) => { p.wrap = 0; c.express('smug'); });
        hang(3, 'wingL = 0.8', (c, p) => { p.wingL = 0.8; p.lean = 0.4; c.express('angry'); p.headYaw = 0.5; });
        hang(4, "fig() in 'wingR'", (c, p) => { c.express('smug'); });
        hang(5, 'lean = -1', (c, p) => { p.lean = -1; c.express('annoyed'); });
        tag('fig()', [1.05, 0.96, 0.2]);
        S.stage.cam([0, 1.2, 3.3], [0, 1.2, 0], 30);
      } else if (page === 2) {
        [0, 0.25, 0.5, 0.75].forEach((f, i) => put(b[i], -1.05 + i * 0.7, 0, [0, 0.5, 0.9, PI / 2][i], 'hang = 0, flap ' + f, 1.55, (c, p) => { p.hang = 0; p.y = 1.1; c.flap(f); p.mouth = i === 0 ? 0.9 : 0.2; if (i === 0) c.express('shocked'); }));
        S.stage.cam([0, 1.2, 2.9], [0, 1.1, 0], 30);
      } else {
        const s2 = R.r2.spots;
        put(b[0], s2[1][0], 0, 0, null, 0, (c, p) => { p.y = y0 + s2[1][1]; p.headYaw = 0.3; });
        put(b[1], s2[2][0], 0, 0, null, 0, (c, p) => { p.y = y0 + s2[2][1]; p.wrap = 0; c.express('smug'); });
        put(b[2], 0.72, 0.25, -0.5, null, 0, (c, p) => { p.hang = 0; p.y = 1.18; c.flap(0.12); p.mouth = 0.8; });
        tag('roost({ len: 1.6 })', [0.32, 1.5, 0]);
        S.stage.cam([0.3, 1.2, 1.45], [0.3, 1.19, 0], 30);
      }
      flush(S);
    } },
  { id: 'squirrel', pages: 4,
    build(S) {
      studio(S, 'green', 2.2, [0, 0.15, 0]);
      const R = { s: [0, 1, 2, 3, 4, 5].map((i) => new Squirrel({ parent: S.scene, seed: i + 1 })) };
      R.ac = [0, 2].map((i) => R.s[i].attach(acorn(), 'hands')); R.ac2 = R.s[3].attach(acorn(), 'mouth', { rot: [1.2, 0, 0] });
      R.props = group({ parent: S.scene }); acornPile({ parent: R.props, pos: [1.15, 0, 0.1] }); acorn({ parent: R.props, pos: [1.0, 0.027, 0.95] });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), s = R.s; begin(s); R.props.visible = page === 1; R.ac.forEach((a) => { a.visible = page !== 1; }); R.ac2.visible = page === 3;
      if (page === 0) {
        put(s[0], -0.95, 0, 0.5, "acorn() in 'hands'", 0.5);
        put(s[1], -0.57, 0, 0.3, 'paranoid + armL', 0.63, (c, p) => { c.express('paranoid'); p.armL = [0.13, 0.22, 0.05]; p.headYaw = 0.35; });
        put(s[2], -0.19, 0, 0.1, 'smug, cheeks = 1', 0.5, (c, p) => { c.express('smug'); p.cheeks = 1; });
        put(s[3], 0.19, 0, -0.1, 'guilty', 0.63, (c, p) => { c.express('guilty'); });
        put(s[4], 0.57, 0, -0.3, 'shocked + both arms', 0.5, (c, p) => { c.express('shocked'); p.armL = [0.06, 0.285, 0.03]; p.armR = [-0.06, 0.285, 0.03]; });
        put(s[5], 0.95, 0, -0.5, 'thinking', 0.63, (c, p) => { c.express('thinking'); p.armR = [-0.02, 0.2, 0.085]; });
        S.stage.cam([0, 0.42, 2.5], [0, 0.2, 0], 30);
      } else if (page === 1) {
        put(s[0], -1.25, 0, PI / 2 - 0.5, 'up = 0', 0.5, (c, p) => { p.up = 0; });
        [0, 0.25, 0.5, 0.75].forEach((f, i) => put(s[i + 1], -0.7 + i * 0.5, 0, PI / 2 - 0.2, 'run ' + f, 0.5, (c) => c.run(f)));
        tag('acornPile()', [1.15, 0.27, 0.1]); tag('acorn()', [1.0, 0.15, 0.95]);
        S.stage.cam([0, 0.45, 3.3], [0, 0.17, 0], 30);
      } else if (page === 2) {
        put(s[1], -0.2, 0, 0.45, null, 0, (c, p) => { c.express('paranoid'); p.armL = [0.13, 0.22, 0.05]; p.headYaw = 0.3; });
        put(s[2], 0.2, 0, -0.35, null, 0, (c, p) => { c.express('neutral'); p.cheeks = 1; });
        S.stage.cam([0, 0.26, 0.95], [0, 0.19, 0], 30);
      } else {
        put(s[0], -0.4, 0, PI / 2 - 0.35, null, 0, (c) => c.run(0.2));
        put(s[3], 0.02, 0, 0.9, null, 0, (c, p) => { p.up = 0; p.headYaw = -0.5; });
        put(s[4], 0.42, 0, -0.5, null, 0, (c, p) => { c.express('guilty'); p.tail = 1; });
        S.stage.cam([0, 0.3, 1.35], [0, 0.15, 0], 30);
      }
      flush(S);
    } },
  { id: 'raccoon', pages: 5,
    build(S) {
      studio(S, 'green', 2.6, [0, 0.25, 0]);
      const R = { r: [0, 1, 2, 3, 4, 5].map((i) => new Raccoon({ parent: S.scene, seed: i + 1 })) };
      const stick = R.stick = group(); mesh(geo.capsule(0.011, 0.3, 4, 8), toon(C.steel), { parent: stick, pos: [0, 0.14, 0] }); mesh(geo.rbox(0.16, 0.016, 0.085, 0.007), toon(C.navy), { parent: stick, pos: [0, 0.3, 0.02], rot: [0.5, 0, 0] });
      R.r[3].attach(stick, 'handR', { pos: [0, -0.02, -0.02], rot: [-0.2, 0, 0.5] });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), r = R.r; begin(r); R.stick.visible = page !== 1 && page !== 4;
      const selfie = (c, p) => { c.express('smug'); p.handR = [-0.13, 0.4, 0.27]; p.gripR = 'fist'; p.headYaw = -0.25; p.lookX = -0.4; };
      if (page === 0) {
        put(r[0], -1.5, 0, 0.5, 'default', 0.78);
        put(r[1], -0.9, 0, 0.3, 'handL + handR', 0.98, (c, p) => { c.express('delighted'); p.handL = [0.2, 0.5, 0.1]; p.handR = [-0.2, 0.5, 0.1]; });
        put(r[2], -0.3, 0, 0.1, "gripR = 'pinch'", 0.78, (c, p) => { c.express('delighted'); p.handR = [-0.05, 0.4, 0.2]; p.gripR = 'pinch'; p.mouth = 0; p.headTilt = 0.15; });
        put(r[3], 0.3, 0, 0.9, "gripR = 'fist'", 0.98, selfie);
        put(r[4], 0.95, 0, PI / 2 - 0.4, 'stand = 0', 0.6, (c, p) => { p.stand = 0; c.walk(0.15); });
        put(r[5], 1.6, 0, PI / 2 - 0.3, 'walk', 0.78, (c, p) => { c.walk(0.15); });
        S.stage.cam([0, 0.75, 4.2], [0, 0.34, 0], 30);
      } else if (page === 1) {
        ['neutral', 'delighted', 'smug', 'sneaky', 'shocked', 'serious'].forEach((n, i) => put(r[i], -1.25 + i * 0.5, 0, 0.4 - i * 0.16, n, 0.76, (c) => c.express(n)));
        S.stage.cam([0, 0.6, 3.3], [0, 0.36, 0], 30);
      } else if (page === 2) {
        put(r[0], -0.36, 0, 0.4, null, 0, (c, p) => { c.idle(T); }); put(r[3], 0.3, 0, 0.75, null, 0, selfie);
        S.stage.cam([0, 0.5, 2.0], [0, 0.4, 0], 30);
      } else if (page === 4) {
        [0, 0.25, 0.5].forEach((f, i) => put(r[i], -1.75 + i * 0.6, 0, PI / 2 - 0.15, 'walk ' + f, 0.8, (c) => c.walk(f)));
        [0, 0.25, 0.5].forEach((f, i) => put(r[i + 3], 0.3 + i * 0.85, 0, PI / 2 - 0.15, (i ? '' : 'stand = 0: walk ') + f, 0.62, (c, p) => { p.stand = 0; c.walk(f); }));
        S.stage.cam([0.15, 0.65, 4.9], [0.15, 0.3, 0], 30);
      } else {
        put(r[0], -0.62, 0, 0.7, null, 0, (c, p) => { p.stand = 0; p.headYaw = -0.4; });
        put(r[1], -0.02, 0, PI / 2 - 0.25, null, 0, (c, p) => { p.stand = 0; c.walk(0.4); });
        put(r[2], 0.6, 0, -0.3, null, 0, (c, p) => { c.express('delighted'); p.handR = [-0.085, 0.35, 0.19]; p.gripR = 'pinch'; p.headTilt = 0.12; });
        S.stage.cam([0, 0.44, 2.2], [0, 0.26, 0], 30);
      }
      flush(S);
    } },
  { id: 'prairie', pages: 3,
    build(S) {
      studio(S, 'sand', 2.4, [0, 0.1, 0]);
      const R = { d: [0, 1, 2, 3, 4, 5].map((i) => new PrairieDog({ parent: S.scene, seed: i + 1 })), holes: group({ parent: S.scene }), hole2: group({ parent: S.scene }) };
      for (let i = 0; i < 5; i++) burrow({ parent: R.holes, pos: [-1.24 + i * 0.62, 0, 0], r: 0.28 });
      for (let i = 0; i < 2; i++) burrow({ parent: R.hole2, pos: [-0.3 + i * 0.75, 0, 0] });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), d = R.d; begin(d); R.holes.visible = page === 0; R.hole2.visible = page === 2;
      if (page === 0) {
        [['alarm = 0', 0, 0], ['alarm = 0.5', 0.5, 0], ['alarm = 1', 1, 0], ['duck = 0.5', 0, 0.5], ['duck = 1', 0, 1]].forEach(([n, al, dk], i) => put(d[i], -1.24 + i * 0.62, 0, 0.3 - i * 0.12, n, 0.52, (c, p) => { p.alarm = al; p.duck = dk; if (al) c.express('alarmed'); }));
        tag('burrow({ r: 0.28 })', [0, 0.0, 0.75]);
        S.stage.cam([0, 0.8, 3.3], [0, 0.17, 0], 30);
      } else if (page === 1) {
        ['neutral', 'alarmed', 'judging', 'bored'].forEach((n, i) => put(d[i], -0.42 + i * 0.28, 0, 0.25 - i * 0.16, n, 0.43, (c) => c.express(n)));
        S.stage.cam([0, 0.3, 1.5], [0, 0.2, 0], 30);
      } else {
        put(d[0], -0.3, 0, 0.3, 'burrow()', 0.42, (c, p) => { c.express('judging'); p.duck = 0.3; });
        put(d[1], 0.45, 0, -0.2, 'alarm = 1', 0.5, (c, p) => { c.express('alarmed'); p.alarm = 1; });
        put(d[2], 0.66, 0.5, -2.2, null, 0, (c, p) => { p.headYaw = 0.9; });
        S.stage.cam([0.1, 0.75, 1.9], [0.15, 0.14, 0], 30);
      }
      flush(S);
    } },
  { id: 'deer', pages: 4,
    build(S) {
      studio(S, 'green', 5, [0, 0.6, 0]);
      const R = { d: [0, 1, 2, 3].map((i) => new Deer({ parent: S.scene, seed: i + 1, glasses: i === 3 ? 'shades' : null })), buck: new Deer({ parent: S.scene, antlers: true, seed: 7 }), fawn: new Deer({ parent: S.scene, fawn: true, scale: 0.6, seed: 8 }) };
      R.paper = mesh(geo.rbox(0.2, 0.27, 0.004, 0.002), toon(0xffffff, { rim: 0.2 })); R.d[3].attach(R.paper, 'mouth', { pos: [0, -0.13, 0.012], rot: [0.25, 0, 0] });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), d = R.d; begin([...d, R.buck, R.fawn]);
      if (page === 0) {
        for (let i = 0; i < 4; i++) put(d[i], -2.55 + i * 1.7, 0, PI / 2 - 0.2, 'walk ' + (i / 4).toFixed(2), 1.85, (c) => c.walk(i / 4));
        S.stage.cam([0, 1.3, 9], [0, 0.75, 0], 30);
      } else if (page === 1) {
        put(d[0], -3.0, 0, 0.9, 'graze = 1', 1.3, (c, p) => { p.graze = 1; });
        put(d[1], -1.6, 0, 0.3, 'squint', 1.85, (c) => c.express('squint'));
        put(R.buck, -0.3, 0, 0.4, 'antlers: true', 2.2, (c) => c.express('alert'));
        put(R.fawn, 0.9, 0, 0.5, 'fawn: true', 1.12, (c) => c.express('pleased'));
        put(d[2], 2.0, 0, PI + 0.5, 'flag = 1', 1.85, (c, p) => { p.flag = 1; c.express('alert'); });
        put(d[3], 3.2, 0, -0.5, "glasses: 'shades'", 2.05);
        S.stage.cam([0, 1.3, 9], [0.1, 0.8, 0], 30);
      } else if (page === 2) {
        ['calm', 'alert', 'squint', 'annoyed'].forEach((n, i) => put(d[i], -1.75 + i * 0.9, 0, 0.3 - i * 0.2, n, 1.9, (c) => c.express(n)));
        put(R.buck, 1.9, 0, -0.5, 'pleased', 2.1, (c) => c.express('pleased'));
        S.stage.cam([0, 1.4, 5.2], [0, 1.3, 0], 30);
      } else {
        put(R.buck, -0.75, 0, 0.65, null, 0, (c, p) => { c.idle(T); c.express('alert'); });
        put(R.fawn, 0.6, 0.5, -0.4, null, 0, (c, p) => { c.idle(T); c.express('pleased'); p.headTilt = 0.1; });
        S.stage.cam([0, 1.0, 4.6], [0, 0.85, 0], 30);
      }
      flush(S);
    } },
  { id: 'lineup', pages: 2,
    build(S) {
      studio(S, 'lilac', 6, [0, 1, 0]);
      const R = { e: new Elephant({ parent: S.scene }), calf: new Elephant({ parent: S.scene, calf: true, scale: 0.45 }), d: new Deer({ parent: S.scene, antlers: true }), f: new Deer({ parent: S.scene, fawn: true, scale: 0.6 }), r: new Raccoon({ parent: S.scene }),
        s: new Squirrel({ parent: S.scene }), p: new PrairieDog({ parent: S.scene }), b: new Bat({ parent: S.scene }), b2: new Bat({ parent: S.scene }), hero: new Hero() };
      S.scene.add(R.hero.root);
      mesh(geo.rbox(0.5, 1, 0.5, 0.03), toon(0xfff6e6), { parent: S.scene, pos: [2.1, 0.5, 0] });
      for (let i = 1; i < 10; i++) mesh(geo.box(0.51, 0.012, 0.51), toon(i === 5 ? C.red : C.charcoal), { parent: S.scene, pos: [2.1, i * 0.1, 0], cast: false });
      R.roost = roost({ parent: S.scene, pos: [6.0, 1.0, 0], len: 0.9 });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), L = (s) => (page === 0 ? null : s);
      begin([R.e, R.calf, R.d, R.f, R.r, R.s, R.p, R.b, R.b2]);
      put(R.e, -3.4, -0.3, 0.45, 'Elephant', 3.5); put(R.calf, -0.6, 0.3, 0.3, 'calf', 1.85);
      put(R.d, 0.6, 0, 0.5, 'Deer', 2.2); put(R.f, 1.35, 0.5, 0.5, page === 0 ? 'fawn' : null, 1.12);
      tag(page === 0 ? '1 m' : '1 m block', [2.1, page === 0 ? 1.36 : 1.14, 0]);
      R.hero.reset(T); R.hero.p.x = 2.95; R.hero.apply(); tag('Mango', [2.95, page === 0 ? 1.6 : 1.5, 0]);
      put(R.r, 3.75, 0, 0.2, L('Raccoon'), 0.82); put(R.s, 4.4, 0, 0.2, L('Squirrel'), 0.62); put(R.p, 5.0, 0, 0, L('PrairieDog'), 0.56);
      if (page === 1) tag('meshes: E ' + count(R.e.root) + ' calf ' + count(R.calf.root) + ' D ' + count(R.d.root) + ' fawn ' + count(R.f.root) + ' R ' + count(R.r.root) + ' S ' + count(R.s.root) + ' P ' + count(R.p.root) + ' B ' + count(R.b.root), [4.1, 1.95, 0], { size: 30 });
      put(R.b, 6.0, 0, 0, L('Bat'), 1.22, (c, p) => { p.y = 1.0 + R.roost.spots[0][1]; }); put(R.b2, 5.6, 0.5, -0.4, null, 0, (c, p) => { p.hang = 0; p.y = 0.35; c.flap(0.2); });
      if (page === 0) S.stage.cam([1.2, 1.9, 15.5], [1.2, 1.35, 0], 30); else S.stage.cam([4.1, 0.75, 5.9], [4.1, 0.6, 0], 30);
      flush(S);
    } },
  // things that move: walks at their STRIDE (feet must not slide), idles, blinks, moods
  { id: 'lifeBig', pages: 4,
    build(S) {
      studio(S, 'sand', 10, [0, 1.2, 0]);
      for (let i = -8; i <= 8; i++) mesh(geo.box(0.04, 0.01, 6), toon(0xc99a50, { rim: 0 }), { parent: S.scene, pos: [i, 0.005, 0.5], cast: false });      // a line every metre
      return { e: new Elephant({ parent: S.scene, seed: 3 }), calf: new Elephant({ parent: S.scene, calf: true, scale: 0.45, seed: 4 }), d: new Deer({ parent: S.scene, antlers: true, seed: 5 }), f: new Deer({ parent: S.scene, fawn: true, scale: 0.6, seed: 6 }) };
    },
    update(S, t, R) {
      const we = t * 0.55, wc = t * 0.9, wd = t * 1.1;
      R.e.reset(t).idle(t).walk(we); R.e.p.x = -6 + Elephant.STRIDE * we; R.e.p.z = -1; R.e.p.yaw = PI / 2; R.e.apply();
      R.calf.reset(t).idle(t).walk(wc).mood([[0, 'calm'], [1.5, 'happy'], [3, 'surprised']], t); R.calf.p.x = -3 + Elephant.STRIDE * 0.45 * wc; R.calf.p.z = 1; R.calf.p.yaw = PI / 2; R.calf.p.trunk = -1 + 1.6 * Math.max(0, Math.sin(t * 1.5)); R.calf.apply();
      R.d.reset(t).idle(t).walk(wd); R.d.p.x = 0.8 + Deer.STRIDE * wd; R.d.p.z = 2; R.d.p.yaw = PI / 2; R.d.apply();
      R.f.reset(t).idle(t).mood([[0, 'calm'], [2, 'alert']], t); R.f.p.x = 5.2; R.f.p.z = 3; R.f.p.yaw = -0.5; R.f.p.graze = Math.max(0, Math.cos(t * 1.6)); R.f.p.flag = t > 2 ? 1 : 0; R.f.apply();
      S.stage.cam([0, 2.6, 17], [0, 1.3, 0], 30);
    } },
  { id: 'lifeSmall', pages: 4,
    build(S) {
      studio(S, 'green', 2.6, [0, 0.3, 0]);
      for (let i = -15; i <= 15; i++) mesh(geo.box(0.008, 0.004, 1.6), toon(0x5fae54, { rim: 0 }), { parent: S.scene, pos: [i * 0.1, 0.002, 0.2], cast: false });   // a line every 10 cm
      const R = { r: new Raccoon({ parent: S.scene, seed: 3 }), r4: new Raccoon({ parent: S.scene, seed: 4 }), s: new Squirrel({ parent: S.scene, seed: 5 }), s2: new Squirrel({ parent: S.scene, seed: 6 }), p: new PrairieDog({ parent: S.scene, seed: 7 }),
        b: new Bat({ parent: S.scene, seed: 8 }), b2: new Bat({ parent: S.scene, seed: 9 }), roost: roost({ parent: S.scene, pos: [1.25, 0.95, 0], len: 0.9, kind: 'root' }) };
      burrow({ parent: S.scene, pos: [0.55, 0, 0.1], r: 0.3 });
      return R;
    },
    update(S, t, R) {
      const wr = t * 1.6, ws = t * 2.2;
      R.r.reset(t).idle(t).walk(wr); R.r.p.x = -1.5 + Raccoon.STRIDE * wr; R.r.p.z = 0.5; R.r.p.yaw = PI / 2; R.r.apply();
      R.r4.reset(t).idle(t).walk(wr); R.r4.p.stand = 0; R.r4.p.x = -1.5 + Raccoon.STRIDE * wr; R.r4.p.z = -0.2; R.r4.p.yaw = PI / 2; R.r4.apply();
      R.s.reset(t).run(ws); R.s.p.x = -1.2 + Squirrel.STRIDE * ws; R.s.p.z = 1.0; R.s.p.yaw = PI / 2; R.s.apply();
      R.s2.reset(t).idle(t).mood([[0, 'neutral'], [1, 'paranoid'], [2.4, 'guilty']], t); R.s2.p.x = 0.05; R.s2.p.z = 0.75; R.s2.p.yaw = 0.2; R.s2.p.cheeks = Math.min(1, t / 2); R.s2.apply();
      R.p.reset(t).idle(t); R.p.p.x = 0.55; R.p.p.z = 0.1; R.p.p.alarm = Math.max(0, Math.sin(t * 3)); R.p.p.duck = t > 3 ? Math.min(1, (t - 3) * 2) : 0; R.p.apply();
      R.b.reset(t).idle(t).mood([[0, 'sleepy'], [1.2, 'annoyed'], [2.5, 'shocked']], t); R.b.p.x = 1.25; R.b.p.y = 0.95 + R.roost.spots[0][1]; R.b.p.wrap = t < 2.5 ? 1 : Math.max(0, 1 - (t - 2.5) * 1.4); R.b.apply();
      R.b2.reset(t).flap(t * 3); R.b2.p.hang = 0; R.b2.p.x = 1.2 - 0.5 * t; R.b2.p.y = 0.75 + 0.03 * Math.sin(t * 3); R.b2.p.z = 0.9; R.b2.p.yaw = -PI / 2 + 0.5; R.b2.p.mouth = 0.5 + 0.5 * Math.sin(t * 20); R.b2.apply();
      S.stage.cam([0, 0.75, 4.4], [0, 0.42, 0], 30);
    } },
  // from behind and from above: no holes, tails attached
  { id: 'backs', pages: 3,
    build(S) {
      studio(S, 'lilac', 6, [0, 0.8, 0]);
      const R = { e: new Elephant({ parent: S.scene }), calf: new Elephant({ parent: S.scene, calf: true, scale: 0.45 }), d: new Deer({ parent: S.scene, antlers: true }), f: new Deer({ parent: S.scene, fawn: true, scale: 0.6 }),
        r: new Raccoon({ parent: S.scene }), r4: new Raccoon({ parent: S.scene }), s: new Squirrel({ parent: S.scene }), s4: new Squirrel({ parent: S.scene }), p: new PrairieDog({ parent: S.scene }), b: new Bat({ parent: S.scene }), b2: new Bat({ parent: S.scene }), b3: new Bat({ parent: S.scene }) };
      R.all = [R.e, R.calf, R.d, R.f, R.r, R.r4, R.s, R.s4, R.p, R.b, R.b2, R.b3];
      R.roost = roost({ parent: S.scene, pos: [0, 1.0, 0], len: 1.4 });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t); begin(R.all); R.roost.root.visible = page === 2;
      if (page === 0) {
        put(R.e, -2.6, 0, 2.5, null, 0, (c) => c.idle(T)); put(R.calf, 0.2, 0.8, -2.4, null, 0, (c) => c.idle(T)); put(R.d, 1.9, 0, 2.6, null, 0, (c) => c.idle(T)); put(R.f, 3.3, 0.6, -2.5, null, 0, (c) => c.idle(T));
        S.stage.cam([0.3, 3.2, 11.5], [0.3, 1.3, 0], 30);
      } else if (page === 1) {
        put(R.r, -0.75, 0, 2.5, null, 0, (c) => c.idle(T)); put(R.r4, -0.2, 0.1, -2.3, null, 0, (c, p) => { p.stand = 0; }); put(R.s, 0.35, 0, 2.5, null, 0, (c) => c.idle(T)); put(R.s4, 0.75, 0.15, -2.4, null, 0, (c, p) => { p.up = 0; }); put(R.p, 1.15, 0, 2.6);
        S.stage.cam([0.2, 0.95, 2.9], [0.2, 0.2, 0], 30);
      } else {
        const sp = R.roost.spots;
        put(R.b, sp[0][0], 0, PI, null, 0, (c, p) => { p.y = 1.0 + sp[0][1]; }); put(R.b2, sp[2][0], 0, 2.3, null, 0, (c, p) => { p.y = 1.0 + sp[2][1]; p.wrap = 0; });
        put(R.b3, 0.75, 0.3, 2.6, null, 0, (c, p) => { p.hang = 0; p.y = 0.72; c.flap(0.3); });
        S.stage.cam([0.2, 1.0, 1.9], [0.2, 0.8, 0], 30);
      }
    } },
  // torture test (no need to look at it): extreme pose values must never give NaN geometry — smoke.cjs reports the throw
  { id: 'edge', pages: 2,
    build(S) {
      studio(S, 'lilac', 6, [0, 0.8, 0]);
      return { e: new Elephant({ parent: S.scene, pos: [-3, 0, 0] }), b: new Bat({ parent: S.scene, pos: [0, 2, 0] }), s: new Squirrel({ parent: S.scene, pos: [1, 0, 0] }), r: new Raccoon({ parent: S.scene, pos: [2, 0, 0] }),
        p: new PrairieDog({ parent: S.scene, pos: [3, 0, 0] }), d: new Deer({ parent: S.scene, pos: [4.5, 0, 0], antlers: true, fawn: true, glasses: 'shades' }) };
    },
    update(S, t, R) {
      const k = Math.floor(t * 15) % 6, big = [0, 1, -1, 5, -5, 0.5][k], far = [[0, 0, 50], [0, 2.06, 1.62], [0, -9, 0], [0.043, 0.166, 0.026], [0.085, 0.3, 0.02], [0, 0, 0]][k];
      for (const c of Object.values(R)) c.reset(t).idle(t * 7, 3);
      Object.assign(R.e.p, { trunk: big, trunkCurl: big, trunkSway: big, earL: big, earR: -big, rumble: big, mouth: big, tail: big, headYaw: big, trunkTip: k % 2 ? far : null }); R.e.walk(t * 9, big);
      Object.assign(R.b.p, { hang: Math.abs(big) % 1.01, wrap: big, sway: big, lean: big, wingL: big, wingR: -big, mouth: big, ears: big }); R.b.flap(t * 9, big);
      Object.assign(R.s.p, { up: big, armL: far, armR: k % 2 ? far : null, cheeks: big, tail: big, tailSide: big, mouth: big }); R.s.run(t * 9, Math.abs(big));
      Object.assign(R.r.p, { stand: big, handL: far, handR: k % 2 ? far : null, gripL: 'nope', gripR: 'pinch', tail: big, mouth: big, hunch: big }); R.r.walk(t * 9, big);
      Object.assign(R.p.p, { alarm: big, duck: big, mouth: big, headYaw: big, lean: big });
      Object.assign(R.d.p, { graze: big, earL: big, earR: -big, flag: big, mouth: big, headYaw: big }); R.d.walk(t * 9, big);
      for (const [n, c] of Object.entries(R)) {
        const ex = Object.keys(c.XT); c.express(ex[k % ex.length], big); c.apply();
        c.root.traverse((o) => { if (!o.isMesh) return; const a = o.geometry.attributes.position.array, e = o.matrixWorld.elements;
          for (let i = 0; i < 16; i++) if (!Number.isFinite(e[i])) throw new Error('NaN matrix in ' + n + ' (case ' + k + ')');
          for (let i = 0; i < a.length; i += 7) if (!Number.isFinite(a[i])) throw new Error('NaN geometry in ' + n + ' (case ' + k + ')'); });
      }
      S.stage.cam([0.5, 2, 13], [0.5, 1.2, 0], 30);
    } },
];
let t0 = 0;
export const shots = SHOTS.map((s) => { const o = { id: s.id, start: t0, end: t0 + s.pages, build: s.build, update: s.update }; t0 += s.pages; return o; });
