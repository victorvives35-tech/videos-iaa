// Catalogue / test program for farm.js.  1 second = 1 "page":
//   node src/render/sheet.cjs src/shots/gallery_farm.js build/farm/cow.jpg "cow@0.5,cow@1.5,cow@2.5" 3 960
import { mesh, geo, toon, group, hash } from '../engine/core.js';
import { Hero } from '../engine/hero.js';
import { rainOverlay } from '../engine/fx.js';
import { Cow, Sheep, Pig, farm, barn, silo, chickenCoop, hayBale, trough, gate, railFence, lorry, milkCan, feedSack, woolBale, farmSign } from '../engine/farm.js';

const PI = Math.PI, T = 0.6, SUN = [0.5, 0.8, 0.6];
function studio(S, o = {}) {
  S.stage.look({ skyTop: o.top ?? 0x6c5ce7, skyBottom: o.bottom ?? 0xa29bfe, shadeCol: o.shade ?? 0x9d93d6, groundCol: 0xd8cfe6, ...(o.look || {}) });
  S.stage.light(SUN, o.focus || [0, 0.4, 0], o.size || 5);
  mesh(geo.plane(160, 160), toon(o.floor ?? 0x8d83e8, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
}
// labels are queued and drawn after the camera of the page is set
const pending = [];
const tag = (S, text, world, o = {}) => pending.push({ text, world, o });
const flush = (S) => { for (const { text, world, o } of pending.splice(0)) { const [x, y] = S.stage.project(world); S.ov.label({ text, x: x + (o.dx || 0), y: y + (o.dy || 0), size: o.size || 40, t: 1, t0: 0 }); } };
const title = (S, text, size = 44) => S.ov.label({ text, x: 960, y: 60, size, t: 1, t0: 0 });
const meshes = (obj) => { let n = 0; obj.traverse((o) => { if (o.isMesh) n++; }); return n; };
const view = (S, pos, target, fov, size = 5, focus) => { S.stage.cam(pos, target, fov); S.stage.light(SUN, focus || [target[0], 0, target[2]], size); };
/** show rig d at (x, z) with a pose; label above its head */
function put(S, d, x, z, yaw, label, fn, dy = 0.5) {
  d.root.visible = true; d.p.x = x; d.p.z = z; d.p.yaw = yaw; d.p.blink = 0; if (fn) fn(d, d.p); d.apply();
  if (label) { const h = d.headWorld(0, 0, 0); tag(S, label, [h.x, h.y + dy, h.z]); }
  return d;
}
const mango = (R, S, x, z, yaw = 0, label = 'Mango') => { const h = R.hero; h.root.visible = true; h.p.x = x; h.p.z = z; h.p.yaw = yaw; h.express('happy'); h.apply(); if (label) tag(S, label, [x, 1.55, z]); };
/** stand-in hens (white blobs with a red comb) until birds.js lands */
function hens(S, at, n = 40) {
  const g = group({ parent: S.scene }), white = toon(0xfffaf0), red = toon(0xe8453c), cols = 8, rows = Math.ceil(n / cols);
  for (let i = 0; i < n; i++) {
    const x = at[0] + ((i % cols) - (cols - 1) / 2) * 0.85 + (hash(i * 3.1) - 0.5) * 0.5, z = at[2] + (Math.floor(i / cols) - (rows - 1) / 2) * 0.9 + (hash(i * 5.7 + 2) - 0.5) * 0.5;
    mesh(geo.sphere(1, 12, 9), white, { parent: g, pos: [x, 0.2, z], scale: [0.15, 0.17, 0.2] }); mesh(geo.sphere(0.055, 8, 6), red, { parent: g, pos: [x, 0.4, z + 0.08] });
  }
  return g;
}
const at = (d, a, yaw) => { d.p.x = a[0]; d.p.z = a[2]; d.p.yaw = yaw; };

const PAGES = [
  { id: 'cow', start: 0, end: 9,
    build(S) {
      studio(S, { size: 6 });
      const R = { cows: [] }, mk = (o) => R.cows.push(new Cow({ parent: S.scene, ...o }));
      mk({ seed: 1 }); mk({ seed: 2 }); mk({ seed: 3 }); mk({ seed: 1, bell: true }); mk({ seed: 2, colors: Cow.BROWN, tag: '8' }); mk({ seed: 3, calf: true }); mk({ seed: 5, tag: false });
      R.hero = new Hero(); S.scene.add(R.hero.root);
      R.n = meshes(R.cows[0].root);
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), D = R.cows;
      D.forEach((d) => { d.reset(T); d.root.visible = false; }); R.hero.reset(T); R.hero.root.visible = false;
      const P = (i, x, z, yaw, label, fn, dy) => put(S, D[i], x, z, yaw, label, fn, dy);
      if (page < 2) {
        (page ? ['sad', 'worried', 'content'] : ['calm', 'deadpan', 'curious']).forEach((n, i) => P(i, -1.5 + i * 1.5, 0, 0.45 - i * 0.45, `express('${n}')`, (d) => d.express(n)));
        view(S, [0, 1.45, 6.3], [0, 1.32, 0.9], 21, 4);
      } else if (page === 2) {
        for (let i = 0; i < 4; i++) P(i, -3.9 + i * 2.6, 0, PI / 2, 'walk(' + (i / 4).toFixed(2) + ')', (d) => d.walk(i / 4));
        view(S, [0, 1.5, 15], [0, 0.95, 0], 24, 7); title(S, `Cow · ${R.n} meshes · 1.35 m at the shoulder`);
      } else if (page === 3) {
        P(0, -3.9, 0, 0.9, 'graze = 1', (d, p) => { p.graze = 1; }, 0.9);
        P(1, -1.3, 0, 0.7, 'chew = 1', (d, p) => { p.chew = 1; });
        P(2, 1.3, 0, 0.5, "brace = 1 · 'worried'", (d, p) => { p.brace = 1; d.express('worried'); }, 0.75);
        P(3, 3.9, 0, 0.3, "shiver = 1 · 'sad'", (d, p) => { p.shiver = 1; d.express('sad'); });
        view(S, [0, 1.8, 14], [0, 0.9, 0.3], 24, 7);
      } else if (page === 4) {
        ['seed: 1', 'seed: 2', 'seed: 3', 'bell: true', 'colors: Cow.BROWN', 'calf: true', 'tag: false'].forEach((n, i) => P(i, -6.6 + i * 1.8, 0, 0.75 - i * 0.12, n, (d, p) => { if (i === 5) d.express('curious'); }, (i === 5 ? 0.36 : 0.5) + (i % 2 && i !== 5 ? 0.32 : 0)));
        mango(R, S, 5.9, 0.3, -0.4);
        view(S, [0, 1.9, 17.5], [-0.2, 0.9, 0], 26, 9);
      } else if (page === 5) {
        const d = P(0, 0, 0, 0.55, null, (c, p) => { c.express('sad'); p.headYaw = 0.2; p.headTilt = -0.06; p.lookX = 0.3; });
        const h = d.headWorld(0, 0, 0); view(S, [h.x + 1.5, 1.5, h.z + 3.2], [h.x, h.y - 0.02, h.z], 20, 3.5); title(S, "close-up · express('sad')", 36);
      } else if (page === 6) {
        const d = P(3, 0, 0, PI / 2, null, (c, p) => { c.express('deadpan'); });
        const h = d.headWorld(0, 0, 0); view(S, [h.x - 0.3, 1.4, 4.4], [h.x - 0.35, h.y - 0.12, h.z], 22, 3.5); title(S, "profile · express('deadpan') · bell", 36);
      } else if (page === 7) {
        P(0, -1.5, 0, 2.5, 'from behind', null, 0.6); P(4, 1.5, 0, 0, 'front', (d) => d.express('content'));
        view(S, [0, 1.6, 8], [0, 0.95, 0], 26, 5);
      } else {                                                                 // live: walk on the spot + idle (ears, blink, tail, chewing) at the real time
        const u = (t - 8) * 3; D[0].reset(u).idle(u).walk(u / 1.3); D[3].reset(u).idle(u);
        P(0, -1.3, 0, 0.95, 'walk + idle  t = ' + u.toFixed(2)); D[0].p.blink = -1; D[0].apply(); P(3, 1.4, 0, 0.4, 'idle (chewing)'); D[3].p.blink = -1; D[3].apply();
        view(S, [0, 1.6, 8.2], [0, 0.95, 0.3], 26, 5);
      }
      flush(S);
    } },

  { id: 'sheep', start: 0, end: 3,
    build(S) {
      studio(S, { size: 5 });
      const R = { sheep: [], flock: [] };
      for (let i = 0; i < 5; i++) R.sheep.push(new Sheep({ parent: S.scene, seed: i + 1 }));
      for (let i = 0; i < 12; i++) R.flock.push(new Sheep({ parent: S.scene, seed: i + 11, lod: 1 }));
      R.hero = new Hero(); S.scene.add(R.hero.root);
      R.n = meshes(R.sheep[0].root); R.n1 = meshes(R.flock[0].root);
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), D = R.sheep;
      [...D, ...R.flock].forEach((d) => { d.reset(T); d.root.visible = false; }); R.hero.reset(T); R.hero.root.visible = false;
      const P = (i, x, z, yaw, label, fn) => put(S, D[i], x, z, yaw, label, fn, 0.3);
      if (page === 0) {
        ['neutral', 'alarmed', 'blissful', 'suspicious'].forEach((n, i) => P(i, -1.2 + i * 0.8, 0, 0.45 - i * 0.3, n, (d) => d.express(n)));
        view(S, [0, 0.72, 4.6], [0, 0.5, 0.3], 24, 3); title(S, `Sheep · ${R.n} meshes · lod 1: ${R.n1}`);
      } else if (page === 1) {
        [0, 0.5, 1].forEach((k, i) => P(i, -2.0 + i * 1.0, 0, 0.8, 'shorn = ' + k, (d, p) => { p.shorn = k; if (k === 1) d.express('alarmed'); }));
        P(3, 1.0, 0, PI / 2, 'walk(0.3)', (d) => d.walk(0.3)); P(4, 2.0, 0, 0.9, 'graze = 1', (d, p) => { p.graze = 1; });
        view(S, [0, 1.0, 6.8], [0, 0.42, 0], 26, 4);
      } else {
        R.flock.forEach((d, i) => put(S, d, -2.6 + (i % 4) * 1.0 + (hash(i * 3.3) - 0.5) * 0.5, -1.6 + Math.floor(i / 4) * 1.1 + (hash(i * 7.1) - 0.5) * 0.4, (hash(i * 1.7) - 0.5) * 2.4, i === 1 ? 'lod: 1 (a flock of 12)' : null, (s, p) => { if (i % 3 === 0) p.graze = 1; if (i % 4 === 1) s.walk(i / 12); p.headYaw = (hash(i * 9.9) - 0.5) * 0.8; }, 0.45));
        P(0, 2.2, 0.8, -0.5, 'lod: 0'); mango(R, S, 3.3, 0.4, -0.5);
        view(S, [0, 2.3, 8.2], [0.3, 0.35, 0], 30, 5);
      }
      flush(S);
    } },

  { id: 'pig', start: 0, end: 3,
    build(S) {
      studio(S, { size: 4 });
      const R = { pigs: [] };
      for (let i = 0; i < 5; i++) R.pigs.push(new Pig({ parent: S.scene, seed: i + 1 }));
      R.hero = new Hero(); S.scene.add(R.hero.root);
      R.n = meshes(R.pigs[0].root);
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), D = R.pigs;
      D.forEach((d) => { d.reset(T); d.root.visible = false; }); R.hero.reset(T); R.hero.root.visible = false;
      const P = (i, x, z, yaw, label, fn) => put(S, D[i], x, z, yaw, label, fn, 0.36);
      if (page === 0) {
        P(0, -0.42, 0, 0.22, "express('happy')", (d) => d.express('happy')); P(1, 0.42, 0, -0.22, "express('unhappy')", (d) => d.express('unhappy'));
        view(S, [0, 0.66, 2.7], [0, 0.4, 0.2], 24, 2.5); title(S, `Pig · ${R.n} meshes · 0.6 m`);
      } else if (page === 1) {
        P(0, -2.0, 0, 0.5, 'neutral'); P(1, -1.0, 0, 0.25, 'surprised', (d) => d.express('surprised')); P(2, 0, 0, 0.6, 'sit = 1', (d, p) => { p.sit = 1; d.express('happy'); });
        P(3, 1.0, 0, -0.3, 'wiggle = 1', (d, p) => { p.wiggle = 1; d.express('happy'); }); P(4, 2.0, 0, PI / 2, 'walk(0.2)', (d) => d.walk(0.2));
        view(S, [0, 0.95, 6.6], [0, 0.34, 0], 26, 4);
      } else {
        P(0, -1.3, 0, 2.6, 'from behind'); P(1, -0.35, 0, -PI / 2, 'side', (d) => d.express('unhappy')); P(2, 0.6, 0, 0.1, 'from above', (d) => d.express('happy')); P(3, 1.5, 0, -0.2, 'grunt()', (d) => d.grunt(T, 0.3));
        mango(R, S, 2.5, 0, -0.4);
        view(S, [0, 2.6, 6.2], [0.5, 0.45, 0], 28, 4);
      }
      flush(S);
    } },

  { id: 'farm_day', start: 0, end: 9,
    build(S) {
      const F = farm(S, { time: 'day', hay: 6 }), R = { F, n: meshes(S.scene) };
      R.cow = new Cow({ parent: S.scene, seed: 1 }); R.cow2 = new Cow({ parent: S.scene, seed: 2, colors: Cow.BROWN, tag: '12' });
      R.hero = new Hero(); S.scene.add(R.hero.root); R.lorry = lorry({ parent: S.scene }); R.hens = hens(S, F.anchors.crowd);
      return R;
    },
    update(S, t, R) {
      const F = R.F, A = F.anchors, names = ['wide', 'fence', 'cow', 'field', 'coop', 'crowd', 'track', 'gate', 'barn'], name = names[Math.min(names.length - 1, Math.floor(t))];
      F.update(t);
      const c = R.cow.reset(T); at(c, A.cowFence, F.yaw.cowFence); c.p.blink = 0; c.express('deadpan'); c.apply();
      const k = F.trackAt(name === 'track' ? 0.86 : 0.66), c2 = R.cow2.reset(T); at(c2, A.cowField, F.yaw.cowField); c2.p.blink = 0;
      if (name === 'track') { c2.p.yaw = Math.atan2(k.pos[0] - c2.p.x, k.pos[2] - c2.p.z) + 0.3; c2.express('worried'); c2.p.headYaw = -0.5; c2.p.lookX = -0.3; } else c2.p.graze = name === 'field' ? 0 : 1;
      c2.apply();
      const h = R.hero.reset(T); at(h, A.visitor, F.yaw.visitor); h.apply();
      R.lorry.root.position.set(...k.pos); R.lorry.root.rotation.y = k.yaw; R.lorry.update(t, 5);
      F.barn.door(name === 'barn' ? 0.85 : 0); F.gate.open(name === 'gate' ? 0.6 : 0);
      F.view(name); title(S, `farm({ time: 'day' }) · cams.${name}` + (name === 'wide' ? ` · ${R.n} meshes` : ''));
      if (name === 'wide') for (const n in A) tag(S, n, [A[n][0], 0.1, A[n][2]], { size: 24, dy: n === 'emptySpot' || n === 'trough' || n === 'coopFront' ? 26 : 0 });
      flush(S);
    } },

  { id: 'farm_overcast', start: 0, end: 4,
    build(S) { const F = farm(S, { time: 'overcast' }), R = { F, n: meshes(S.scene) }; R.cow = new Cow({ parent: S.scene, seed: 1 }); return R; },
    update(S, t, R) {
      const F = R.F, A = F.anchors, page = Math.floor(t), c = R.cow.reset(T);
      F.update(t);
      at(c, A.cowField, F.yaw.cowField); c.p.blink = 0; c.express('sad'); c.p.headYaw = 0.55; c.p.lookX = 0.5; c.p.lookY = -0.25; if (page === 3) c.p.shiver = 0.6; c.apply();
      if (page === 0) { F.view('field'); title(S, "farm({ time: 'overcast' }) · cams.field · cow at cowField looks at emptySpot", 34); }
      else if (page === 1) { F.view('wide'); title(S, `farm({ time: 'overcast' }) · cams.wide · ${R.n} meshes`, 34); }
      else { const hw = c.headWorld(0, 0, 0); F.view({ pos: [hw.x + 2.1, 1.45, hw.z + 2.6], target: [hw.x, hw.y - 0.05, hw.z], fov: 22, focus: [hw.x, 0, hw.z], size: 4 }); if (page === 3) rainOverlay(S, t, { amount: 0.5 }); title(S, page === 3 ? 'overcast + fx rainOverlay · shiver 0.6' : 'overcast · close-up', 34); }
      flush(S);
    } },

  { id: 'farm_dusk', start: 0, end: 2,
    build(S) { const F = farm(S, { time: 'dusk' }), R = { F }; R.cow = new Cow({ parent: S.scene, seed: 1 }); return R; },
    update(S, t, R) {
      const F = R.F, A = F.anchors, c = R.cow.reset(T);
      F.update(t); at(c, A.cowFence, F.yaw.cowFence); c.p.blink = 0; c.express('content'); c.apply();
      F.view(t < 1 ? 'wide' : 'fence'); title(S, `farm({ time: 'dusk' }) · cams.${t < 1 ? 'wide' : 'fence'}`, 36);
      flush(S);
    } },

  { id: 'fence', start: 0, end: 3,
    build(S) { const F = farm(S, { time: 'day' }), R = { F }; R.cow = new Cow({ parent: S.scene, seed: 1 }); return R; },
    update(S, t, R) {
      const F = R.F, A = F.anchors, page = Math.floor(t), c = R.cow.reset(T);
      F.update(t); at(c, A.cowFence, F.yaw.cowFence); c.p.blink = 0; c.express('deadpan'); if (page === 2) { c.p.headYaw = -0.6; c.p.lookX = -0.2; } c.apply();
      F.view(page ? 'cow' : 'fence'); title(S, page === 0 ? "cow at anchors.cowFence · cams.fence · 'deadpan'" : page === 1 ? 'cams.cow' : 'cams.cow · headYaw −0.6 (the look to camera)', 36);
      flush(S);
    } },

  { id: 'lorry', start: 0, end: 4,
    build(S) {
      studio(S, { size: 9 });
      const R = { L: lorry({ parent: S.scene }), cow: new Cow({ parent: S.scene, seed: 2 }) };
      R.hero = new Hero(); S.scene.add(R.hero.root); R.n = meshes(R.L.root);
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), L = R.L, c = R.cow.reset(T); R.hero.reset(T); R.hero.root.visible = page < 3; c.root.visible = page < 3;
      L.update(t, 4); L.ramp(page === 2 ? 1 : 0);
      if (page === 0) { L.root.rotation.y = PI / 2; put(S, c, -5.6, 0, PI / 2, 'Cow'); mango(R, S, 5.2, 0.4, -0.5); view(S, [0, 2.2, 16], [0, 1.5, 0], 28, 9); title(S, `lorry() · ${R.n} meshes · 6.1 × 2.5 × 3.1 m`); }
      else if (page === 1) { L.root.rotation.y = 0.75; put(S, c, -4.6, 1.2, 0.6, null); mango(R, S, 4.6, 1.5, -0.5, null); view(S, [0, 2.4, 14], [0, 1.4, 0], 28, 9); title(S, 'lorry() · front 3/4'); }
      else if (page === 2) { L.root.rotation.y = 2.45; const b = L.anchor('back'); put(S, c, b[0] + 1.3, b[2] + 1.6, 2.45 + PI + 0.2, "ramp(1) · cow brace = 1", (d, p) => { p.brace = 1; d.express('worried'); }, 0.75); mango(R, S, -4.8, 2.2, 0.6, null); view(S, [0, 2.6, 15], [0.6, 1.2, 0], 28, 10); }
      else { L.root.rotation.y = -PI / 2 + 0.3; view(S, [0, 3, 46], [0, 1.5, 0], 30, 9); title(S, 'lorry() from 46 m'); }
      flush(S);
    } },

  { id: 'nice', start: 0, end: 3,
    build(S) {
      studio(S, { size: 12 });
      const R = { items: [] }, add = (label, obj, x, z, ly, ry = 0) => { const root = obj.root || obj; root.position.set(x, 0, z); root.rotation.y = ry; S.scene.add(root); R.items.push({ root, label, at: [x, ly, z] }); return obj; };
      R.g1 = group({ parent: S.scene }); R.g2 = group({ parent: S.scene }); R.g3 = group({ parent: S.scene });
      const A = (g, ...a) => { const o = add(...a); g.add(o.root || o); R.items[R.items.length - 1].g = g; return o; };
      A(R.g1, 'chickenCoop()', chickenCoop(), -6.2, -3.4, 2.5, 0.3); A(R.g1, "farmSign({ text, sub })", farmSign({ text: 'sunny acres', sub: 'est. long ago' }), -3.0, -3.6, 2.7, 0.15);
      R.gate = A(R.g1, 'gate() · open(0.5)', gate(), 0.4, -3.6, 1.8); A(R.g1, 'railFence({ len: 6 })', railFence({ len: 6 }), 5.2, -3.6, 1.55);
      A(R.g1, 'hayBale()', hayBale(), -6.0, 2.0, 1.0, 0.3); A(R.g1, 'hayBale({ round: true })', hayBale({ round: true }), -3.7, 1.8, 1.75, 0.5); A(R.g1, 'trough()', trough(), -1.2, 2.0, 0.75, 0.2);
      A(R.g1, 'milkCan()', milkCan(), 0.8, 2.1, 0.95); A(R.g1, "feedSack({ label })", feedSack(), 2.5, 2.1, 1.0, -0.2); A(R.g1, "woolBale({ label })", woolBale(), 4.3, 2.0, 1.08, -0.3);
      R.barn = A(R.g2, 'barn() · door(0.6)', barn(), -3, -2, 9.3); A(R.g2, 'silo()', silo(), 5, -2, 10.0); R.lorry = A(R.g2, 'lorry()', lorry(), 10.5, 3, 3.6, -0.6);
      R.cow = new Cow({ parent: R.g3, seed: 1 }); R.calf = new Cow({ parent: R.g3, seed: 2, calf: true }); R.sheep = new Sheep({ parent: R.g3 }); R.pig = new Pig({ parent: R.g3 });
      R.hero = new Hero(); S.scene.add(R.hero.root);
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), g = [R.g1, R.g2, R.g3][page] || R.g1;
      R.g1.visible = g === R.g1; R.g2.visible = g === R.g2; R.g3.visible = g === R.g3; R.hero.reset(T); R.hero.root.visible = false;
      R.gate.open(0.5); R.barn.door(0.6); R.lorry.update(t, 0);
      for (const it of R.items) if (it.g === g) tag(S, it.label, it.at, { size: 28 });
      if (page === 0) { mango(R, S, 6.0, 2.0, -0.3); view(S, [0, 4.2, 14.5], [0, 0.7, -0.6], 32, 10); }
      else if (page === 1) { mango(R, S, 1.5, 4, 0); view(S, [3, 5.5, 34], [3, 4.2, 0], 30, 16); }
      else {
        [R.cow, R.calf, R.sheep, R.pig].forEach((d) => d.reset(T));
        put(S, R.cow, -2.6, 0, 0.7, 'Cow'); put(S, R.calf, -0.8, 0.3, 0.6, 'Cow({ calf: true })', (d) => d.express('curious'), 0.42); put(S, R.sheep, 0.5, 0.5, 0.5, 'Sheep', null, 0.3); put(S, R.pig, 1.5, 0.6, 0.3, 'Pig', null, 0.36); mango(R, S, 2.6, 0.5, -0.3);
        view(S, [0, 1.7, 9.5], [0, 0.85, 0], 28, 5);
      }
      flush(S);
    } },
];
// the shots play one after another; inside a shot, local second n = page n
let t0 = 0;
export const shots = PAGES.map((s) => { const o = { ...s, start: t0, end: t0 + s.end }; t0 = o.end; return o; });
