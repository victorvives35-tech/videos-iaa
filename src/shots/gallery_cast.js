// Catalogue + checks for src/engine/cast.js
import { mesh, geo, toon, V3 } from '../engine/core.js';
import { Hero, CAST, EXPR, GEST, cast, extra } from '../engine/cast.js';

const NAMES = Object.keys(CAST);
function stage(S, size = 7) {
  S.stage.look({ skyTop: 0x8fb8f0, skyBottom: 0xf4e4d4, lightCol: 0xfff2e2, shadeCol: 0xbfb0e4, groundCol: 0xe6d3c8 });
  S.stage.light([-0.4, 0.8, 0.55], [0, 0.6, 0], size);
  mesh(geo.plane(60, 60), toon(0xe9cfae, { rim: 0 }), { parent: S.scene, rot: [-Math.PI / 2, 0, 0], cast: false });
}
const add = (S, h) => (S.scene.add(h.root), h);
const tag = (S, t, text, p, size = 34) => { const [x, y] = S.stage.project(p); S.ov.label({ text, x, y, size, t, t0: -5 }); };
const shot = (id, build, update) => ({ id, build, update });
const defs = [];

/** grid of characters: items = [{ text, make(), act(h, t) }] in rows (back row raised on a step) */
function grid(id, items, cols, o = {}) {
  const rows = Math.ceil(items.length / cols), dx = o.dx ?? 1.35;
  defs.push(shot(id, (S) => {
    stage(S);
    const hs = items.map((it, i) => { const h = add(S, it.make()); h._pos = [((i % cols) - (cols - 1) / 2) * dx, (rows - 1 - Math.floor(i / cols)) * 1.75, -(rows - 1 - Math.floor(i / cols)) * 1.0]; return h; });
    for (let r = 1; r < rows; r++) mesh(geo.rbox(cols * dx + 0.4, 0.1, 0.9, 0.04), toon(0xd8b48c, { rim: 0 }), { parent: S.scene, pos: [0, r * 1.75 - 0.05, -r * 1.0] });
    return hs;
  }, (S, t, hs) => {
    const d = o.dist ?? 8.6, cy = o.cy ?? (rows > 1 ? 1.48 : 0.66);
    S.stage.cam([0, cy + 0.6, d], [0, cy, -0.4], o.fov ?? 28);
    hs.forEach((h, i) => { h.reset(t); h.p.x = h._pos[0]; h.p.y = h._pos[1]; h.p.z = h._pos[2]; h.p.blink = 0; items[i].act?.(h, t); h.apply(); tag(S, t, items[i].text, [h._pos[0], h._pos[1] - (rows > 1 ? 0.14 : 0.2), h._pos[2] + 0.35], o.text ?? 32); });
  }));
}
const chunk = (a, n) => a.reduce((r, x, i) => (i % n ? r[r.length - 1].push(x) : r.push([x]), r), []);
chunk(NAMES, 8).forEach((g, i) => grid('lineup' + 'ABCD'[i], g.map((n) => ({ text: n, make: () => cast(n), act: (h) => h.express('happy', 0.5) })), 4, { dx: 1.45, fov: 27, dist: 9.4 }));
chunk(Object.keys(EXPR), 10).forEach((g, i) => grid('expr' + (i + 1), g.map((n) => ({ text: n, make: () => cast(i % 2 ? 'brad' : 'mango'), act: (h) => { h.express(n); if (n === 'cry' || n === 'sob') h.p.tears = 1; if (n === 'scared' || n === 'awkward') h.p.sweat = 1; } })), 5, { dx: 1.2, fov: 26, dist: 8.6 }));
chunk(Object.keys(GEST), 10).forEach((g, i) => grid('gest' + (i + 1), g.map((n) => ({ text: n, make: () => cast('mango'), act: (h) => h.gesture(n) })), 5, { dx: 1.3, fov: 28, dist: 8.8 }));

// close-ups
const FACES = ['brad', 'gary', 'dave', 'boss', 'doctor', 'teacher', 'aunt', 'grandpa', 'baby', 'lemonKid', 'unplugger', 'dealer', 'doomsayer', 'mayor', 'panda', 'date'];
const EX = ['neutral', 'happy', 'angry', 'shock', 'smug', 'grin', 'worried', 'laugh'];
FACES.forEach((n, i) => defs.push(shot('face_' + n, (S) => { stage(S, 3); return add(S, cast(n)); }, (S, t, h) => {
  h.reset(t); h.p.blink = 0; h.express(EX[i % 8]); h.apply();
  const c = h.headWorld(0, -0.02, 0); S.stage.cam([c.x + 0.7 * h.scale, c.y + 0.15, 3.3 * Math.max(0.6, h.scale)], [c.x, c.y - 0.08 * h.scale, 0], 30); tag(S, t, n + ' · ' + EX[i % 8], [0, c.y - 0.75 * h.scale, 0.4], 56);
})));

const EXTRAS = [['hardhat', { hat: 'hardhat' }], ['party', { hat: 'party' }], ['chef', { hat: 'chef', outfit: 'apron', top: 0xf4f0e8, under: 0xe8e4f8 }], ['crown+cape', { hat: 'crown', acc: ['cape'] }], ['gradcap', { hat: 'gradcap' }], ['goggles+coat', { outfit: 'labcoat', top: 0xf6f8fc, under: 0x18b7a6, acc: ['goggles'] }], ['headphones', { acc: ['headphones'] }], ['hoodUp+shades', { acc: ['hoodUp'], glasses: 'shades' }], ['scarf+cap', { acc: ['scarf'], hat: 'cap' }], ['lanyard+mohawk', { outfit: 'shirt', top: 0xbcd4ff, acc: ['lanyard'], hairStyle: 'mohawk' }]];
grid('costumes', EXTRAS.map(([n, o]) => ({ text: n, make: () => cast('mango', o) })), 5, { dx: 1.3, fov: 28, dist: 8.8 });

// helpers
defs.push(shot('helpers', (S) => {
  stage(S, 6);
  const sc = S.scene, box = (w, h, d, c, p) => mesh(geo.rbox(w, h, d, 0.03), toon(c), { parent: sc, pos: p });
  box(0.6, 0.42, 0.5, 0x9a6240, [-2.6, 0.21, 0]); box(0.6, 0.42, 0.5, 0x9a6240, [-1.6, 0.21, 0]); box(1.7, 0.3, 0.95, 0xf6f1e7, [2.9, 0.15, 0.3]);
  const R = { sit: add(S, cast('brad')), sitK: add(S, cast('kidA')), lie: add(S, cast('grandpa')), walk: add(S, cast('dave')), look: add(S, cast('friend')), hold: add(S, cast('doctor')), pt: add(S, cast('teacher')) };
  R.cube = mesh(geo.rbox(0.14, 0.2, 0.05, 0.015), toon(0x2a2d45), {}); R.ball = mesh(geo.sphere(0.12, 16, 12), toon(0xe8453c), { parent: sc, pos: [0.7, 1.9, 0.6] });
  return R;
}, (S, t, R) => {
  S.stage.cam([0.6, 2.4, 7.6], [0, 0.6, 0], 34);
  const go = (h, f) => { h.reset(t); f(h); h.apply(); };
  go(R.sit, (h) => { h.sit(0.42); h.p.x = -2.6; h.p.z = 0.02; h.gesture('phone'); h.attach(R.cube, 'handR', { pos: [0, 0.05, 0.03] }); });
  go(R.sitK, (h) => { h.sit(0.42); h.p.x = -1.6; h.express('happy'); });
  go(R.lie, (h) => { h.p.yaw = Math.PI / 2; h.lie(0.3); h.p.x = 3.3; h.p.z = 0.3; h.express('asleep'); });
  go(R.walk, (h) => { h.walkBetween(t, 0, 3, [-1.4, 1.7], [0.2, 1.7]); });
  go(R.look, (h) => { h.p.x = -0.5; h.p.z = -0.8; h.lookAt([0.7, 1.9, 0.6]); h.pointAt([0.7, 1.9, 0.6], 'L'); h.express('wow'); });
  go(R.hold, (h) => { h.p.x = 0.65; h.p.z = -0.4; h.reach('R', [0.3, 0.75, 0.0]); h.jump(t, 0.75, 0.35, 0.5); h.talkAuto(t); });
  go(R.pt, (h) => { h.p.x = 1.45; h.p.z = 0.6; h.p.yaw = -0.3; h.p.sweat = 1; h.p.tears = 1; h.express('sob'); });
  for (const [k, l] of [['sit', 'sit'], ['sitK', 'sit (kid)'], ['lie', 'lie'], ['walk', 'walkBetween'], ['look', 'lookAt + pointAt'], ['hold', 'reach + jump'], ['pt', 'tears + sweat']]) { const p = R[k].headWorld(0, 0.62, 0); tag(S, t, l, [p.x, p.y, p.z], 30); }
}));

// crowd of extras at lod 1
defs.push(shot('crowd', (S) => {
  stage(S, 6);
  return Array.from({ length: 14 }, (_, i) => { const h = add(S, extra(i + 1, { lod: 1 })); h._pos = [((i % 7) - 3) * 0.95 + (i > 6 ? 0.45 : 0), 0, i > 6 ? -1.1 : 0.2]; return h; });
}, (S, t, hs) => {
  S.stage.cam([0, 2.2, 7.2], [0, 0.6, -0.3], 32);
  hs.forEach((h, i) => { h.reset(t).idle(t); h.p.x = h._pos[0]; h.p.z = h._pos[2]; h.express(['neutral', 'happy', 'worried', 'surprise'][i % 4]); h.gesture(['rest', 'rest', 'hips', 'up', 'clap'][i % 5]); h.apply(); });
}));

// mesh counts / build timing (read by the probe)
export function stats() {
  const n = (h) => { let c = 0; h.root.traverse((o) => { if (o.isMesh) c++; }); return c; };
  const out = {};
  for (const lod of [0, 1]) { const t0 = performance.now(); const hs = NAMES.map((k) => cast(k, { lod })); out['lod' + lod] = { msPer: (performance.now() - t0) / NAMES.length, mango: n(hs[0]), avg: hs.reduce((a, h) => a + n(h), 0) / hs.length, max: Math.max(...hs.map(n)) }; }
  return out;
}
export const shots = defs.map((d, i) => ({ ...d, start: i * 4, end: i * 4 + 4 }));
