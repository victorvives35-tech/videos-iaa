// Catalogue / test program for birds.js.  1 second = 1 "page":
//   node src/render/sheet.cjs src/shots/gallery_birds.js build/birds/a.jpg "songbirds@0.5,songbirds@1.5,hens@4.5" 3 960
import { THREE, mesh, geo, toon, group, V3, clamp, lerp, ease, bump, hash, DEG } from '../engine/core.js';
import { Bird, Bee, Mosquito, waggleRun, swarmCluster, swarmCloud, birdBranch, hiveBox, treeHollow, birdhouse, fries, fry, flower, nest } from '../engine/birds.js';

const PI = Math.PI;
function studio(S, o = {}) {
  S.stage.look({ skyTop: o.top ?? 0x6c5ce7, skyBottom: o.bottom ?? 0xa29bfe, shadeCol: o.shade ?? 0x9d93d6, groundCol: 0xd8cfe6, ...(o.look || {}) });
  S.stage.light(o.light || [0.5, 0.8, 0.6], o.focus || [0, 0.4, 0], o.size || 5);
  mesh(geo.plane(80, 80), toon(o.floor ?? 0x8d83e8, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
}
// labels are queued and drawn after the camera of the page is set
const pending = [];
const tag = (S, text, world, o = {}) => pending.push({ text, world, o });
const flush = (S) => { for (const { text, world, o } of pending.splice(0)) { const [x, y] = S.stage.project(world); S.ov.label({ text, x: x + (o.dx || 0), y: y + (o.dy || 0), size: o.size || 34, t: 1, t0: 0 }); } };
const hide = (list, T) => list.forEach((r) => { r.reset(T); r.root.visible = false; });
/** show a rig at pos with a label `h` metres above its origin */
const put = (S, r, pos, yaw, label, fn, h = 0.2, lo) => {
  r.root.visible = true; const p = r.p; p.x = pos[0]; p.y = pos[1]; p.z = pos[2]; p.yaw = yaw; p.blink = 0;
  if (fn) fn(r, p); r.apply();
  if (label) tag(S, label, [pos[0], pos[1] + h, pos[2]], lo);
};
const paper = () => { const g = group(); mesh(geo.rbox(0.05, 0.065, 0.002, 0.0008), toon(0xffffff, { rim: 0 }), { parent: g });
  for (let i = 0; i < 4; i++) mesh(geo.box(i === 3 ? 0.02 : 0.036, 0.004, 0.001), toon(i ? 0x8a93a8 : 0xff6b5e, { rim: 0, flat: 1 }), { parent: g, pos: [i === 3 ? -0.008 : 0, 0.02 - i * 0.012, 0.0016], cast: false });
  return g; };
const SONG = ['robin', 'bluebird', 'finch', 'sparrow'], EXPR = ['neutral', 'happy', 'angry', 'smug', 'alarmed', 'sleepy', 'judging', 'sad'];

export const shots = [
  // ───────────────────────── songbirds ─────────────────────────
  { id: 'songbirds', start: 0, end: 8,
    build(S) {
      studio(S, { focus: [0, 0.08, 0], size: 1.1 });
      const R = { b: [], s: [] };
      for (let i = 0; i < 8; i++) R.b.push(new Bird({ parent: S.scene, kind: SONG[i % 4], seed: i + 1 }));
      for (let i = 0; i < 4; i++) R.s.push(new Bird({ parent: S.scene, kind: SONG[i], seed: i + 11 }));
      R.s[0].attach(mesh(geo.capsule(0.006, 0.05, 4, 8), toon(0xff8fa3)), 'beak', { rot: [0, 0, PI / 2 + 0.2] });
      R.s[1].attach(mesh(geo.cone(0.03, 0.06, 16), toon(0xffd166)), 'head', { pos: [0, 0.028, 0] });
      R.s[2].attach(mesh(geo.rbox(0.05, 0.04, 0.05, 0.008), toon(0xff6b5e)), 'back', { pos: [0, 0.02, 0] });
      R.s[3].attach(mesh(geo.cyl(0.045, 0.03, 0.01, 20), toon(0xffffff)), 'wingR', { rot: [0.3, 0, 1.2] });
      R.parrots = [0, 1].map((i) => new Bird({ parent: S.scene, kind: 'parrot', seed: i + 3 }));
      R.all = [...R.b, ...R.s, ...R.parrots];
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), T = 0.6, B = R.b; hide(R.all, T);
      const row = (n, sp = 0.18) => (i) => [(i - (n - 1) / 2) * sp, 0, 0];
      if (page === 0) {
        const at = row(4); SONG.forEach((k, i) => put(S, B[i], at(i), 0.5 - i * 0.33, k, null));
        S.stage.cam([0, 0.14, 0.85], [0, 0.078, 0], 30);
      } else if (page === 1 || page === 2) {
        const at = row(4); for (let i = 0; i < 4; i++) { const n = EXPR[(page - 1) * 4 + i]; put(S, B[i], at(i), 0.35 - i * 0.2, n, (b) => b.express(n)); }
        S.stage.cam([0, 0.13, 0.8], [0, 0.078, 0], 30);
      } else if (page === 3) {
        const at = row(6, 0.19);
        put(S, B[0], at(0), 0.5, 'sing: 1', (b, p) => { p.sing = 1; });
        put(S, B[1], at(1), 0.3, 'wings on hips', (b, p) => { p.wingL = p.wingR = 0.3; b.express('angry'); });
        put(S, B[2], at(2), 0.1, 'fluff: 1', (b, p) => { p.fluff = 1; b.express('sleepy'); });
        put(S, B[3], at(3), PI / 2 - 0.3, 'peck: 1', (b, p) => { p.peck = 1; });
        put(S, B[4], at(4), -0.3, 'crouch: 1', (b, p) => { p.crouch = 1; b.express('happy'); });
        put(S, B[5], at(5), -0.5, 'hop(0.5)', (b, p) => { b.hop(0.5); b.express('happy'); });
        S.stage.cam([0, 0.17, 1.2], [0, 0.085, 0], 30);
      } else if (page === 4) {
        const at = row(4, 0.24);
        for (let i = 0; i < 4; i++) put(S, B[i], [at(i)[0], 0.1, 0], PI / 2 - 0.55, 'flap(' + (i / 4) + ')', (b, p) => { p.fly = 1; b.flap(i / 4); }, 0.23);
        put(S, B[4], [-0.2, 0.38, -0.1], 0.2, 'fly, front', (b, p) => { p.fly = 1; b.flap(0.25); b.express('happy'); }, 0.2);
        put(S, B[5], [0.2, 0.38, -0.1], -2.6, 'fly, back', (b, p) => { p.fly = 1; b.flap(0.1); }, 0.2);
        S.stage.cam([0, 0.3, 1.35], [0, 0.26, 0], 30);
      } else if (page === 5) {
        put(S, B[0], [0, 0, 0], 0.45, null, (b, p) => { p.sing = 1; p.fluff = 0.5; b.express('angry'); });
        S.stage.cam([0.02, 0.1, 0.46], [0, 0.085, 0], 30);
      } else if (page === 6) {
        const at = row(4, 0.2), nm = ["attach(x, 'beak')", "'head'", "'back'", "'wingR'"];
        R.s.forEach((b, i) => put(S, b, at(i), [0.5, 0.2, 2.4, -0.5][i], nm[i], (bb, p) => { if (i === 3) { p.wingR = 0.45; bb.express('happy'); } }, 0.24));
        S.stage.cam([0, 0.16, 0.9], [0, 0.085, 0], 30);
      } else {
        put(S, R.parrots[0], [-0.42, 0, 0], 0.5, "kind: 'parrot'", (b) => b.express('smug'), 0.34);
        put(S, R.parrots[1], [-0.05, 0.16, 0], PI / 2 - 0.6, 'flap', (b, p) => { p.fly = 1; b.flap(0.2); }, 0.36);
        for (let i = 0; i < 3; i++) put(S, B[i], [0.22 + i * 0.19, 0, 0], PI / 2 - 0.4, 'walk ' + (i / 3).toFixed(2), (b) => b.walk(i / 3));
        S.stage.cam([0.05, 0.2, 1.45], [0.05, 0.14, 0], 30);
      }
      flush(S);
    } },

  // ───────────────────────── tree full of lod:1 birds ─────────────────────────
  { id: 'tree', start: 8, end: 11,
    build(S) {
      studio(S, { focus: [0, 1.3, 0], size: 3.4 });
      const R = { b: [], at: [] };
      treeHollow({ parent: S.scene, h: 2.5, pos: [0, 0, -0.12] });
      for (const [x, y, z, r] of [[0, 3.2, -0.3, 1.25], [-0.9, 2.95, -0.5, 0.9], [0.95, 2.9, -0.45, 0.95]]) mesh(geo.sphere(r, 20, 14), toon(0x4fb85f, { rim: 0.4 }), { parent: S.scene, pos: [x, y, z] });
      const defs = [{ pos: [1.02, 1.0, 0], rot: [0, 0, 0.06], len: 1.7 }, { pos: [-1.02, 1.35, 0], rot: [0, 0, -0.05], len: 1.7, flip: true },
        { pos: [0.97, 1.8, -0.04], rot: [0, 0, 0.1], len: 1.6 }, { pos: [-0.92, 2.12, -0.04], len: 1.5, flip: true }];
      R.br = defs.map((d, i) => birdBranch({ parent: S.scene, seed: i + 1, ...d }));
      const per = [5, 4, 4, 3]; let k = 0;
      per.forEach((n, bi) => { for (let j = 0; j < n; j++, k++) { R.b.push(new Bird({ parent: S.scene, kind: SONG[(k * 3 + bi) % 4], lod: 1, seed: k + 1 })); R.at.push(R.br[bi].spot(j + 1)); } });
      R.hi = new Bird({ parent: S.scene, kind: 'robin', seed: 2 }); R.lo = new Bird({ parent: S.scene, kind: 'robin', lod: 1, seed: 2 });
      R.hi2 = new Bird({ parent: S.scene, kind: 'finch', seed: 5 }); R.lo2 = new Bird({ parent: S.scene, kind: 'finch', lod: 1, seed: 5 });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), T = 0.6; hide([...R.b, R.hi, R.lo, R.hi2, R.lo2], T);
      if (page < 2) {
        R.b.forEach((b, i) => put(S, b, R.at[i], (hash(i * 3.3) - 0.5) * 0.9, null, (bb, p) => { p.scale = 1.5; const m = i % 4;
          if (m === 0) { p.sing = 1; bb.express('angry'); } else if (m === 1) { p.sing = 0.8; bb.express('happy'); } else if (m === 2) { bb.express('judging'); p.headYaw = 0.6; } else { p.fluff = 0.8; bb.express('sleepy'); }
          p.lookX += 0.2 * (hash(i) - 0.5); }));
        if (page === 0) { tag(S, "16 × Bird({ lod: 1 }) on 4 × birdBranch()", [0, 0.2, 1]); S.stage.cam([0, 1.75, 5.6], [0, 1.6, 0], 30); }
        else S.stage.cam([0.95, 1.32, 1.75], [0.95, 1.22, 0], 30);
      } else {
        put(S, R.hi, [-0.3, 0, 2], 0.4, 'lod 0', (b) => b.express('angry')); put(S, R.lo, [-0.1, 0, 2], 0.4, 'lod 1', (b) => b.express('angry'));
        put(S, R.hi2, [0.1, 0, 2], -0.3, 'lod 0', (b, p) => { p.sing = 1; }); put(S, R.lo2, [0.3, 0, 2], -0.3, 'lod 1', (b, p) => { p.sing = 1; });
        S.stage.light([0.5, 0.8, 0.6], [0, 0.1, 2], 1.1);
        S.stage.cam([0, 0.14, 2.85], [0, 0.078, 2], 30);
      }
      if (page < 2) S.stage.light([0.5, 0.8, 0.6], [0, 1.3, 0], 3.4);
      flush(S);
    } },

  // ───────────────────────── seagull ─────────────────────────
  { id: 'seagull', start: 11, end: 15,
    build(S) {
      studio(S, { focus: [0, 0.2, 0], size: 2.2 });
      const R = { g: [] };
      for (let i = 0; i < 6; i++) R.g.push(new Bird({ parent: S.scene, kind: 'seagull', seed: i + 1 }));
      R.g[5].attach(fry(), 'beak', { rot: [0, 0.25, 0.1] });
      R.cone = fries({ parent: S.scene, pos: [0.45, 0.05, 0.1], rot: [0.2, 0, -1.265] });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), T = 0.6, G = R.g; hide(G, T); R.cone.visible = page === 1;
      if (page === 0) {
        for (let i = 0; i < 5; i++) put(S, G[i], [-1.3 + i * 0.65, 0, 0], PI / 2 - 0.3, 'walk ' + (i / 5).toFixed(1), (b) => b.walk(i / 5), 0.55);
        S.stage.cam([0, 0.55, 3.5], [0, 0.24, 0], 30);
      } else if (page === 1) {
        put(S, G[0], [-0.95, 0, 0], 0.5, 'seagull', null, 0.55);
        put(S, G[5], [-0.25, 0, 0], 0.35, "fry in 'beak' + smug", (b) => b.express('smug'), 0.55);
        put(S, G[1], [1.0, 0, 0], -0.5, 'judging', (b) => b.express('judging'), 0.55);
        tag(S, 'fries()', [0.45, 0.22, 0.1]);
        S.stage.cam([0, 0.5, 2.7], [0, 0.24, 0], 30);
      } else if (page === 2) {
        put(S, G[5], [0, 0, 0], 0.4, null, (b, p) => { b.express('smug'); p.headTilt = 0.08; });
        S.stage.cam([0.05, 0.34, 1.15], [0, 0.26, 0], 30);
      } else {
        for (let i = 0; i < 3; i++) put(S, G[i], [-1.3 + i * 0.85, 0.5, 0], PI / 2 - 0.6, 'flap(' + (i / 3).toFixed(2) + ')', (b, p) => { p.fly = 1; b.flap(i / 3); }, 0.6);
        put(S, G[3], [1.3, 0, 0], -0.4, 'wings 1, alarmed', (b, p) => { p.wingL = p.wingR = 1; b.express('alarmed'); }, 0.75);
        S.stage.cam([0, 0.6, 4.3], [0, 0.48, 0], 30);
      }
      flush(S);
    } },

  // ───────────────────────── goose ─────────────────────────
  { id: 'goose', start: 15, end: 20,
    build(S) {
      studio(S, { focus: [0, 0.4, 0], size: 3.4 });
      const R = { g: [] };
      for (let i = 0; i < 5; i++) R.g.push(new Bird({ parent: S.scene, kind: 'goose', seed: i + 1 }));
      R.desk = group({ parent: S.scene }); mesh(geo.rbox(1.9, 0.74, 0.6, 0.03), toon(0x7a5a8a), { parent: R.desk, pos: [0, 0.37, 0.45] }); mesh(geo.rbox(1.6, 0.45, 0.5, 0.03), toon(0x5a4a7a), { parent: R.desk, pos: [0, 0.225, -0.15] });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), T = 0.6, G = R.g; hide(G, T); R.desk.visible = page === 2;
      if (page === 0) {
        put(S, G[0], [-1.6, 0, 0], 0.5, 'neck: 1', null, 1.0);
        put(S, G[1], [-0.45, 0, 0], PI / 2 - 0.35, 'neck: 0 (hiss)', (b, p) => { p.neck = 0; p.beak = 0.9; p.wingL = p.wingR = 0.25; b.express('angry'); }, 0.8);
        put(S, G[2], [0.75, 0, 0], 0.15, 'judging', (b) => b.express('judging'), 1.0);
        put(S, G[3], [1.75, 0, 0], -0.7, 'smug', (b) => b.express('smug'), 1.0);
        S.stage.cam([0, 0.8, 5.2], [0, 0.45, 0], 30);
      } else if (page === 1) {
        for (let i = 0; i < 5; i++) put(S, G[i], [-1.9 + i * 0.95, 0, 0], PI / 2 - 0.3, 'walk ' + (i / 5).toFixed(1), (b) => b.walk(i / 5), 1.0);
        S.stage.cam([0, 0.8, 5.6], [0, 0.42, 0], 30);
      } else if (page === 2) {
        put(S, G[0], [0.3, 0.45, -0.15], 0.08, 'on a 0.45 m seat behind a 0.74 m desk', (b, p) => { b.express('judging'); p.headTilt = 0.06; }, 0.98);
        put(S, G[1], [-0.5, 0.45, -0.15], 0.5, null, (b, p) => { b.express('smug'); p.headYaw = 0.4; });
        S.stage.cam([0.1, 1.05, 3.3], [0, 0.72, 0], 30);
      } else if (page === 3) {
        put(S, G[0], [0, 0, 0], 0.3, null, (b, p) => { b.express('judging'); p.headYaw = -0.1; });
        S.stage.cam([0.05, 0.78, 1.25], [0, 0.7, 0], 30);
      } else {
        put(S, G[0], [-1.5, 0.5, 0], PI / 2 - 0.6, 'fly + flap', (b, p) => { p.fly = 1; b.flap(0.2); }, 0.75);
        put(S, G[1], [0.1, 0, 0], 0.5, 'wings 1 + hiss', (b, p) => { p.neck = 0.15; p.beak = 1; p.wingL = p.wingR = 1; b.express('angry'); }, 1.0);
        put(S, G[2], [1.6, 0, 0], -0.3, 'sleepy, crouch', (b, p) => { p.crouch = 1; b.express('sleepy'); }, 0.9);
        S.stage.cam([0, 0.8, 5.6], [0, 0.5, 0], 30);
      }
      flush(S);
    } },

  // ───────────────────────── hens, chicks, the crowd ─────────────────────────
  { id: 'hens', start: 20, end: 27,
    build(S) {
      studio(S, { focus: [0, 0.3, -0.6], size: 4.2 });
      const R = { h: [], c: [], crowd: [] };
      for (let i = 0; i < 4; i++) R.h.push(new Bird({ parent: S.scene, kind: 'hen', seed: i + 1 }));
      R.russet = new Bird({ parent: S.scene, kind: 'hen', colors: Bird.RUSSET, seed: 9 });
      R.rooster = new Bird({ parent: S.scene, kind: 'rooster', seed: 4 });
      for (let i = 0; i < 3; i++) R.c.push(new Bird({ parent: S.scene, kind: 'chick', seed: i + 1 }));
      for (let i = 0; i < 36; i++) R.crowd.push(new Bird({ parent: S.scene, kind: 'hen', lod: 1, seed: i + 20, colors: i % 5 === 2 ? Bird.RUSSET : undefined }));
      R.all = [...R.h, R.russet, R.rooster, ...R.c, ...R.crowd];
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), T = 0.6, H = R.h; hide(R.all, T);
      const CAM = [0, 1.55, 4.9];
      if (page === 0 || page === 1) {
        for (let i = 0; i < 4; i++) { const n = EXPR[page * 4 + i]; put(S, H[i], [(i - 1.5) * 0.52, 0, 0], 0.4 - i * 0.25, n, (b) => b.express(n), 0.56); }
        S.stage.cam([0, 0.38, 2.35], [0, 0.24, 0], 30);
      } else if (page === 2) {
        put(S, H[0], [-0.28, 0, 0], 0.45, null, (b, p) => { b.express('judging'); });
        put(S, R.russet, [0.3, 0, -0.05], -0.4, null, (b, p) => { b.express('alarmed'); });
        S.stage.cam([0, 0.36, 1.45], [0, 0.26, 0], 30);
      } else if (page === 3) {
        put(S, H[1], [-0.75, 0, 0], 0.6, 'hen', (b) => b.express('happy'), 0.56);
        R.c.forEach((c, i) => put(S, c, [-0.32 + i * 0.17, 0, 0.12], [0.5, -0.1, -0.6][i], i === 1 ? 'chick' : null, (b, p) => { if (i === 0) b.express('happy'); if (i === 2) { p.wingL = p.wingR = 0.8; b.express('alarmed'); } }, 0.19));
        put(S, R.russet, [0.42, 0, 0], PI / 2 - 0.4, 'colors: Bird.RUSSET, peck', (b, p) => { p.peck = 1; }, 0.56);
        put(S, R.rooster, [1.05, 0, 0], -0.5, "kind: 'rooster'", (b, p) => { b.express('smug'); }, 0.68);
        S.stage.cam([0.12, 0.42, 2.9], [0.12, 0.25, 0], 30);
      } else if (page === 4 || page === 5 || page === 6) {
        R.crowd.forEach((b, i) => { const c = i % 9, r = Math.floor(i / 9), x = (c - 4) * 0.6 + (r % 2) * 0.3 + (hash(i * 1.7) - 0.5) * 0.22, z = 0.6 - r * 0.72 + (hash(i * 2.3) - 0.5) * 0.2, yaw = (hash(i * 5.1) - 0.5) * 3.4;
          put(S, b, [x, 0, z], yaw, null, (bb, p) => {
            if (page === 5) { const m = i % 3; if (m === 0) p.peck = 1; else if (m === 1) { p.headYaw = (hash(i * 9.3) - 0.5) * 1.6; bb.walk(hash(i * 4.1)); } else p.headYaw = (hash(i * 7.7) - 0.5) * 1.2; return; }
            let d = Math.atan2(CAM[0] - x, CAM[2] - z) - yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
            p.headYaw = clamp(d, -1.5, 1.5); p.headPitch = -0.12; bb.express(page === 6 ? 'alarmed' : 'judging', 0.9); }); });
        tag(S, page === 5 ? '36 × hen lod 1 — busy' : '36 × hen lod 1 — all look at the camera', [0, 0.05, 1.6]);
        S.stage.cam(CAM, [0, 0.28, -0.55], 30);
      }
      flush(S);
    } },

  // ───────────────────────── bee & wasp ─────────────────────────
  { id: 'bee', start: 27, end: 33,
    build(S) {
      studio(S, { focus: [0, 0.1, 0], size: 1.1 });
      const R = { b: [], w: [] };
      for (let i = 0; i < 14; i++) R.b.push(new Bee({ parent: S.scene, seed: i + 1 }));
      for (let i = 0; i < 4; i++) R.w.push(new Bee({ parent: S.scene, kind: 'wasp', seed: i + 1 }));
      R.inv = new Bee({ parent: S.scene, seed: 3 }); R.inv.attach(paper(), 'armR', { pos: [-0.022, 0.012, 0.004], rot: [-0.2, 0.3, 0.15] });
      R.all = [...R.b, ...R.w, R.inv];
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), T = 0.6, B = R.b, W = R.w; hide(R.all, T);
      if (page === 0) {
        put(S, B[0], [-0.36, 0.14, 0], 0.5, 'fly', (b) => b.idle(T), 0.13);
        put(S, B[1], [-0.12, 0.14, 0], PI / 2, 'fly, side', (b) => b.idle(T), 0.13);
        put(S, B[2], [0.12, 0, 0], 0.5, 'land: 1, wings: 0', (b, p) => { p.land = 1; p.wings = 0; }, 0.15);
        put(S, B[3], [0.36, 0, 0], PI / 2, 'land, side', (b, p) => { p.land = 1; p.wings = 0; }, 0.15);
        S.stage.cam([0, 0.16, 0.95], [0, 0.085, 0], 30);
      } else if (page === 1) {
        ['neutral', 'happy', 'determined', 'annoyed', 'proud'].forEach((n, i) => put(S, B[i], [(i - 2) * 0.19, 0.12, 0], 0.3 - i * 0.15, n, (b) => { b.idle(T); b.express(n); }, 0.12));
        S.stage.cam([0, 0.14, 0.95], [0, 0.11, 0], 30);
      } else if (page === 2) {
        for (let c = 0; c < 2; c++) for (let i = 0; i < 7; i++) { const u = c + i / 7, w = waggleRun(u, { len: 0.7 }), cx = c ? 0.5 : -0.5;
          put(S, B[c * 7 + i], [cx + w.x, 0, w.z], w.yaw, i === 0 ? 'waggleRun(' + c + ' … ' + (c + 1) + ')' : (u % 1).toFixed(2), (b, p) => { p.land = 1; p.wings = 0; p.waggle = w.waggle; b.t = T + i * 0.013; }, 0.09, { size: 26 }); }
        S.stage.cam([0, 1.35, 1.05], [0, 0, 0.06], 30);
      } else if (page === 3) {
        put(S, R.inv, [-0.3, 0.14, 0], 0.35, "sheet in 'armR'", (b, p) => { b.idle(T); p.armR = [-0.034, -0.012, 0.03]; b.express('proud'); }, 0.13);
        put(S, B[0], [-0.06, 0.14, 0], -0.2, 'arms up', (b, p) => { b.idle(T); p.armL = [0.03, 0.006, 0.02]; p.armR = [-0.03, 0.006, 0.02]; b.express('happy'); }, 0.13);
        put(S, W[0], [0.16, 0.14, 0], 0.4, "kind: 'wasp'", (b) => b.idle(T), 0.13);
        put(S, W[1], [0.38, 0, 0], PI / 2 - 0.2, 'wasp, landed', (b, p) => { p.land = 1; p.wings = 0; }, 0.15);
        S.stage.cam([0, 0.16, 0.95], [0, 0.1, 0], 30);
      } else if (page === 4) {
        ['angry', 'neutral', 'happy', 'annoyed'].forEach((n, i) => put(S, W[i], [(i - 1.5) * 0.2, 0.12, 0], 0.3 - i * 0.2, i ? 'wasp ' + n : 'wasp (default)', (b) => { b.idle(T); if (i) b.express(n); }, 0.12));
        S.stage.cam([0, 0.14, 0.85], [0, 0.11, 0], 30);
      } else {
        put(S, B[0], [-0.08, 0.14, 0], 0.4, null, (b) => { b.idle(T); b.express('happy'); });
        put(S, W[0], [0.1, 0.14, 0], -0.4, null, (b) => { b.idle(T); });
        S.stage.cam([0, 0.15, 0.44], [0, 0.14, 0], 30);
      }
      flush(S);
    } },

  // ───────────────────────── swarms ─────────────────────────
  { id: 'swarm', start: 33, end: 36,
    build(S) {
      studio(S, { focus: [0, 1.0, 0], size: 3 });
      const R = {};
      R.br = birdBranch({ parent: S.scene, pos: [0, 1.6, 0], len: 1.8, seed: 3 });
      const sp = R.br.spot(3);
      R.cluster = swarmCluster({ parent: S.scene, pos: [sp[0], sp[1] - 0.09, sp[2]], n: 60, r: 0.3 });
      R.cloud = swarmCloud({ parent: S.scene, pos: [0, 1.1, 0], n: 40, r: 1 });
      R.hive = hiveBox({ parent: S.scene, pos: [1.7, 0, -0.3], rot: [0, -0.5, 0] });
      R.sp = sp;
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t);
      R.cluster.update(t * 4); R.cloud.update(t * 2);
      R.cluster.root.visible = R.br.root.visible = page < 2; R.cloud.root.visible = R.hive.visible = page === 2;
      if (page === 0) { tag(S, 'swarmCluster({ n: 60, r: 0.3 })', [R.sp[0], 0.62, 0]); S.stage.cam([0, 1.35, 3.6], [0, 1.25, 0], 30); }
      else if (page === 1) S.stage.cam([R.sp[0] + 0.3, 1.25, 1.5], [R.sp[0], 1.18, 0], 30);
      else { tag(S, 'swarmCloud({ n: 40, r: 1 })', [0, 2.35, 0]); S.stage.cam([0, 1.2, 5.2], [0.3, 1.05, 0], 30); }
      flush(S);
    } },

  // ───────────────────────── mosquito ─────────────────────────
  { id: 'mosquito', start: 36, end: 39,
    build(S) {
      studio(S, { focus: [0, 0.1, 0], size: 1.1 });
      const R = { m: [] };
      for (let i = 0; i < 5; i++) R.m.push(new Mosquito({ parent: S.scene, seed: i + 1 }));
      R.arm = mesh(geo.capsule(0.05, 1.1, 6, 16), toon(0xf2c4a0, { rim: 0.6 }), { parent: S.scene, pos: [0, 0.05, 0], rot: [0, 0, PI / 2] });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), T = 0.6, M = R.m; hide(M, T); R.arm.visible = page !== 1;
      if (page === 0) {
        put(S, M[0], [-0.4, 0.24, 0], 0.5, 'fly', (b) => b.idle(T), 0.12);
        put(S, M[1], [-0.2, 0.1, 0], 0.6, 'land: 1', (b, p) => { p.land = 1; p.wings = 0; }, 0.14);
        [0, 0.5, 1].forEach((d, i) => put(S, M[2 + i], [0.02 + i * 0.2, 0.1, 0], PI / 2 - 0.5, 'drink: ' + d, (b, p) => { p.land = 1; p.wings = 0; p.drink = d; if (d) b.express('delighted', d); }, 0.14));
        S.stage.cam([0, 0.2, 0.95], [0, 0.13, 0], 30);
      } else if (page === 1) {
        ['neutral', 'smug', 'delighted', 'unbothered'].forEach((n, i) => put(S, M[i], [(i - 1.5) * 0.17, 0.12, 0], 0.3 - i * 0.2, n, (b) => { b.idle(T); b.express(n); }, 0.1));
        S.stage.cam([0, 0.14, 0.7], [0, 0.12, 0], 30);
      } else {
        put(S, M[0], [0, 0.1, 0], 0.7, null, (b, p) => { p.land = 1; p.wings = 0; p.drink = 0.7; b.express('smug'); });
        S.stage.cam([0.03, 0.17, 0.4], [0, 0.13, 0], 30);
      }
      flush(S);
    } },

  // ───────────────────────── props ─────────────────────────
  { id: 'props', start: 39, end: 42,
    build(S) {
      studio(S, { focus: [0, 0.6, 0], size: 3.4 });
      const R = { a: group({ parent: S.scene }), b: group({ parent: S.scene }), c: group({ parent: S.scene }) };
      R.branch = birdBranch({ parent: R.a, pos: [-1.5, 1.25, 0] }); R.bare = birdBranch({ parent: R.a, pos: [-1.5, 0.55, 0], len: 1.2, leaves: false, flip: true });
      R.hive = hiveBox({ parent: R.a, pos: [-0.1, 0, 0], rot: [0, 0.4, 0] });
      R.hollow = treeHollow({ parent: R.a, pos: [1.0, 0, 0], rot: [0, -0.2, 0] });
      R.house = birdhouse({ parent: R.a, pos: [2.0, 0, 0], rot: [0, -0.4, 0] });
      R.fries = fries({ parent: R.b, pos: [-0.62, 0.13, 0] }); R.fry = fry({ parent: R.b, pos: [-0.4, 0.012, 0.05], rot: [0, 0.5, 0] });
      R.nest = nest({ parent: R.b, pos: [-0.15, 0, 0] });
      R.fl = [0, 0.5, 1].map((k, i) => flower({ parent: R.b, pos: [0.25 + i * 0.5, 0, 0], uv: k }));
      R.big = flower({ parent: R.c, pos: [0, 0, 0], color: 0xfff2a8 });
      R.bee = new Bee({ parent: R.c, seed: 2 }); R.sitter = new Bird({ parent: R.b, kind: 'bluebird', seed: 3 });
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), T = 0.6; R.a.visible = page === 0; R.b.visible = page === 1; R.c.visible = page === 2;
      R.bee.reset(T); R.sitter.reset(T);
      if (page === 0) {
        tag(S, 'birdBranch()', [-1.5, 1.62, 0]); tag(S, '{ leaves: false, flip: true }', [-1.5, 0.82, 0]); tag(S, 'hiveBox()', [-0.1, 0.95, 0]); tag(S, 'treeHollow()', [1.0, 1.68, 0]); tag(S, 'birdhouse()', [2.0, 1.85, 0]);
        S.stage.cam([0.25, 1.1, 6.3], [0.25, 0.85, 0], 30);
      } else if (page === 1) {
        const n = R.nest.anchor('sit'); put(S, R.sitter, [n[0], n[1] - 0.03, n[2]], 0.5, null, (b, p) => { p.crouch = 1; b.express('happy'); });
        tag(S, 'fries()', [-0.62, 0.36, 0]); tag(S, 'fry()', [-0.4, 0.09, 0.05]); tag(S, 'nest()', [-0.15, 0.3, 0]);
        [0, 0.5, 1].forEach((k, i) => tag(S, 'flower · setUV(' + k + ')', [0.25 + i * 0.5, 0.98, 0], { size: 28 }));
        S.stage.cam([0.3, 0.55, 2.9], [0.3, 0.4, 0], 30);
      } else {
        R.big.setUV(clamp((t - page) * 1.2));
        const c = R.big.anchor('centre'); put(S, R.bee, [c[0] + 0.02, c[1] + 0.02, c[2] + 0.03], -0.6, null, (b, p) => { p.land = 1; p.wings = 0; p.pitch = 0.5; b.express('happy'); });
        S.stage.cam([0.25, 0.9, 1.05], [0, 0.62, 0.05], 30);
      }
      flush(S);
    } },
];
