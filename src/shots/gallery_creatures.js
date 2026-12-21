// Catalogue / test program for animals.js and bot.js.  1 second = 1 "page":
//   node src/render/sheet.cjs src/shots/gallery_creatures.js build/creatures/dog.jpg "dog@0.5,dog@1.5,dog@2.5" 3 960
import { THREE, mesh, geo, toon, group, V3, kf, tw, clamp, lerp, ease, bump, DEG } from '../engine/core.js';
import { Hero } from '../engine/hero.js';
import { Bot, Drone, EvilRobot, laser, parcel, soupBowl, aiScreen } from '../engine/bot.js';
import { Dog, Cat, Antelope, Pigeon, Germ, bone } from '../engine/animals.js';

const PI = Math.PI;
function studio(S, o = {}) {
  S.stage.look({ skyTop: o.top ?? 0x6c5ce7, skyBottom: o.bottom ?? 0xa29bfe, shadeCol: o.shade ?? 0x9d93d6, groundCol: 0xd8cfe6, ...(o.look || {}) });
  S.stage.light(o.light || [0.5, 0.8, 0.6], o.focus || [0, 0.4, 0], o.size || 5);
  mesh(geo.plane(80, 80), toon(o.floor ?? 0x8d83e8, { rim: 0 }), { parent: S.scene, rot: [-PI / 2, 0, 0], cast: false });
}
// labels are queued and drawn after the camera of the page is set
const pending = [];
const tag = (S, text, world, o = {}) => pending.push({ text, world, o });
const flush = (S) => { for (const { text, world, o } of pending.splice(0)) { const [x, y] = S.stage.project(world); S.ov.label({ text, x: x + (o.dx || 0), y: y + (o.dy || 0), size: o.size || 40, t: 1, t0: 0 }); } };

export const shots = [
  { id: 'dog', start: 0, end: 6,
    build(S) {
      studio(S, { size: 4.5 });
      const R = { dogs: [] };
      for (let i = 0; i < 7; i++) R.dogs.push(new Dog({ parent: S.scene, seed: i + 1, goggles: i === 3 || i === 5, labcoat: i === 5 }));
      R.dogs[6].attach(bone(), 'mouth', { rot: [0, 0, 0.12] });
      R.hero = new Hero(); S.scene.add(R.hero.root);
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), D = R.dogs, T = 0.6;
      D.forEach((d) => { d.reset(T); d.root.visible = false; });
      R.hero.reset(T); R.hero.root.visible = false;
      const put = (i, x, z, yaw, label, fn) => { const d = D[i]; d.root.visible = true; d.p.x = x; d.p.z = z; d.p.yaw = yaw; d.p.blink = 0; if (fn) fn(d, d.p); d.apply(); if (label) tag(S, label, [x, 1.02, z]); };
      if (page === 0) {
        put(0, -2.0, 0, 0.5, 'stand');
        put(1, -1.0, 0, 0.35, 'sit', (d, p) => { p.sit = 1; d.express('happy'); });
        put(2, 0.0, 0, 0.0, "express('confused')", (d, p) => { p.sit = 1; d.express('confused'); });
        put(3, 1.0, 0, -0.3, 'tongue + goggles', (d, p) => { p.sit = 1; p.goggles = 1; d.express('excited'); });
        put(4, 2.1, 0, -0.9, 'belly', (d, p) => { p.belly = 1; d.express('happy'); p.tongue = 0.8; });
        S.stage.cam([0, 1.25, 5.4], [0, 0.42, 0], 30);
      } else if (page === 1) {
        for (let i = 0; i < 5; i++) put(i, -2.0 + i, 0, PI / 2 - 0.25, 'walk ' + (i / 5).toFixed(1), (d, p) => { d.walk(i / 5); d.express('happy'); });
        S.stage.cam([0, 1.1, 5.4], [0, 0.42, 0], 30);
      } else if (page === 2) {
        put(0, 0, 0, 0.3, null, (d, p) => { p.sit = 1; d.express('confused'); p.lookX = -0.3; });
        S.stage.cam([0, 0.72, 2.5], [0, 0.52, 0], 30);
      } else if (page === 3) {
        ['happy', 'confused', 'sad', 'excited', 'sleepy', 'proud', 'guilty'].forEach((n, i) => put(i, -2.1 + i * 0.7, 0, 0.9 - i * 0.3, n, (d, p) => { p.sit = 1; d.express(n); }));
        S.stage.cam([0, 1.1, 5.7], [0, 0.5, 0], 30);
      } else if (page === 4) {
        put(0, -2.1, 0, 0.6, 'lie', (d, p) => { p.lie = 1; d.express('sleepy'); p.headDrop = 1; });
        put(1, -1.1, 0, 0.9, 'hop', (d, p) => { d.hop(0.5); d.express('excited'); });
        put(5, -0.1, 0, 0.5, 'labcoat', (d, p) => { p.sit = 1; d.express('proud'); });
        put(6, 0.9, 0, -0.4, "attach(bone(), 'mouth')", (d, p) => { d.express('proud'); p.tail = 1; });
        R.hero.root.visible = true; R.hero.p.x = 2.0; R.hero.p.yaw = -0.4; R.hero.express('happy'); R.hero.apply();
        S.stage.cam([0, 1.3, 5.6], [0, 0.55, 0], 30);
      } else {
        put(0, -0.5, 0, 0.7, null, (d, p) => { d.express('happy'); });
        put(4, 0.5, 0, -2.2, null, (d, p) => { p.belly = 1; d.express('excited'); });
        S.stage.cam([0, 0.9, 3.0], [0, 0.4, 0], 30);
      }
      flush(S);
    } },
  { id: 'cat', start: 6, end: 10,
    build(S) {
      studio(S, { size: 3 });
      const R = { c: [] };
      for (let i = 0; i < 6; i++) R.c.push(new Cat({ parent: S.scene, seed: i + 1, crown: i === 5, fat: i === 4 ? 1 : 0 }));
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), T = 0.6;
      R.c.forEach((c) => { c.reset(T); c.root.visible = false; });
      const put = (i, x, z, yaw, label, fn) => { const c = R.c[i]; c.root.visible = true; c.p.x = x; c.p.z = z; c.p.yaw = yaw; c.p.blink = 0; if (fn) fn(c, c.p); c.apply(); if (label) tag(S, label, [x, 0.82, z]); };
      if (page === 0) {
        put(0, -1.55, 0, 0, 'sit (smug)'); put(1, -0.75, 0, 0.5, 'loaf', (c, p) => { p.loaf = 1; c.express('bored'); });
        put(2, 0.05, 0, 1.25, 'walk', (c) => c.walk(0.1)); put(3, 0.85, 0, 0.3, 'lick', (c, p) => { p.lick = 1; });
        put(4, 1.65, 0, 0.2, 'fat: 1', (c) => c.express('judging'));
        S.stage.cam([0, 1.1, 4.3], [0, 0.34, 0], 30);
      } else if (page === 1) {
        ['smug', 'bored', 'judging', 'pleased', 'alarmed'].forEach((n, i) => put(i, -1.4 + i * 0.7, 0, 0.3 - i * 0.15, n, (c) => c.express(n)));
        put(5, 0, 0.9, 0.2, null, (c, p) => { p.swipe = 1; });
        S.stage.cam([0, 1.1, 4.0], [0, 0.34, 0.2], 30);
      } else if (page === 2) {
        put(5, 0, 0, 0.25, null); S.stage.cam([0, 0.55, 1.9], [0, 0.36, 0], 30);
      } else {
        put(0, -0.45, 0, -1.3, 'walk side', (c) => c.walk(0.3)); put(3, 0.45, 0, -1.0, 'swipe', (c, p) => { p.swipe = 1; });
        S.stage.cam([0, 0.7, 2.4], [0, 0.34, 0], 30);
      }
      flush(S);
    } },
  { id: 'others', start: 10, end: 13,
    build(S) {
      studio(S, { size: 4 });
      const R = { a: [0, 1, 2, 3].map(() => new Antelope({ parent: S.scene })), p: [0, 1, 2, 3].map((i) => new Pigeon({ parent: S.scene, seed: i })), g: [0, 1, 2, 3].map(() => new Germ({ parent: S.scene })) };
      R.hero = new Hero(); S.scene.add(R.hero.root);
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), T = 0.6, all = [...R.a, ...R.p, ...R.g];
      all.forEach((c) => { c.reset(T); c.root.visible = false; });
      R.hero.reset(T); R.hero.root.visible = false;
      const put = (c, x, z, yaw, label, h, fn) => { c.root.visible = true; c.p.x = x; c.p.z = z; c.p.yaw = yaw; c.p.blink = 0; if (fn) fn(c, c.p); c.apply(); if (label) tag(S, label, [x, h, z]); };
      if (page === 0) {
        put(R.a[0], -2.6, 0, 0.45, 'antelope', 1.65);
        [0, 0.25, 0.5].forEach((ph, i) => put(R.a[i + 1], -0.9 + i * 1.5, 0, PI / 2 - 0.15, 'run ' + ph, 1.65, (c, p) => { c.run(ph); p.lookBack = i === 1 ? 1 : 0; }));
        R.hero.root.visible = true; R.hero.p.x = 3.1; R.hero.apply();
        S.stage.cam([0, 1.7, 8.2], [0, 0.7, 0], 30);
      } else if (page === 1) {
        put(R.p[0], -1.2, 0, 0.5, 'pigeon', 0.55); put(R.p[1], -0.55, 0, 1.3, 'walk', 0.55, (c) => c.walk(0.15));
        put(R.p[2], 0.15, 0, 0.6, 'flap', 0.8, (c, p) => { c.flap(0.2); p.y = 0.25; }); put(R.p[3], 0.85, 0, 1.0, 'peck', 0.55, (c, p) => { p.peck = 1; });
        S.stage.cam([-0.1, 0.8, 3.0], [-0.1, 0.25, 0], 30);
      } else {
        ['menacing', 'scared', 'shrinking', 'plush'].forEach((n, i) => put(R.g[i], -1.2 + i * 0.8, 0, 0.15 - i * 0.1, n, 0.82, (c) => c.express(n)));
        S.stage.cam([0, 0.8, 3.6], [0, 0.34, 0], 30);
      }
      flush(S);
    } },
  { id: 'bot', start: 13, end: 18,
    build(S) {
      studio(S, { size: 4.5 });
      const sc = S.scene, mk = (o) => new Bot({ parent: sc, ...o });
      const R = { a: ['pill', 'happy', 'wide', 'sleep', 'dots', 'heart'].map((e, i) => mk({ seed: i, eyes: e })),
        b: [mk({ halo: true }), mk({ bowtie: true, shellTint: 'lilac' }), mk({ baby: true, scale: 0.75 }), mk({ hat: 'chef' }), mk({ hat: 'party', shellTint: 'sky' }), mk({ hat: 'grad' }), mk({ hat: 'hard' }), mk({ headset: true, labcoat: true })],
        c: [mk({ scale: 0.4 }), mk({ scale: 1, shellTint: 'lilac' }), mk({ scale: 2, shellTint: 'sky' }), mk({ scale: 3 })],
        d: [mk({}), mk({}), mk({}), mk({ text: 'need anything?' })] };
      R.d[1].attach(parcel({ size: 's' }), 'front', { pos: [0, -0.05, 0.05] });
      R.scr = aiScreen(sc, 0.9, 0.52, { res: 512 });
      R.hero = new Hero(); sc.add(R.hero.root);
      return R;
    },
    update(S, t, R) {
      const page = Math.floor(t), T = 0.6;
      [...R.a, ...R.b, ...R.c, ...R.d].forEach((b) => { b.reset(T); b.root.visible = false; });
      R.hero.reset(T); R.hero.root.visible = false; R.scr.g.visible = false;
      const put = (b, x, z, yaw, label, h, fn) => { b.root.visible = true; b.p.x = x; b.p.z = z; b.p.yaw = yaw; b.p.blink = 0; if (fn) fn(b, b.p); b.apply(); if (label) tag(S, label, [x, h, z]); };
      if (page === 0) {
        ['pill', 'happy', 'wide', 'sleep', 'dots', 'heart'].forEach((n, i) => put(R.a[i], -1.75 + i * 0.7, 0, 0.15 - i * 0.06, n, 1.02));
        S.stage.cam([0, 0.85, 4.6], [0, 0.55, 0], 30);
      } else if (page === 1) {
        put(R.a[0], 0, 0, 0.35, null, 0, (b) => b.idle(T));
        S.stage.cam([0, 0.72, 2.0], [0, 0.55, 0], 30);
      } else if (page === 2) {
        ['halo', 'bowtie + lilac', 'baby', 'chef'].forEach((n, i) => put(R.b[i], -1.2 + i * 0.8, 0, 0.3 - i * 0.2, n, 1.12));
        ['party + sky', 'grad', 'hard', 'headset + labcoat'].forEach((n, i) => put(R.b[i + 4], -1.2 + i * 0.8, 1.1, 0.3 - i * 0.2, n, 0.04));
        S.stage.cam([0, 2.7, 5.4], [0, 0.5, 0.45], 30);
      } else if (page === 3) {
        put(R.d[0], -1.5, 0, 0.3, 'pointAt', 1.05, (b) => { b.pointAt([-0.2, 1.3, 0.6], 'L'); b.lookAt([-0.2, 1.3, 0.6]); });
        put(R.d[1], -0.55, 0, -0.1, 'holding parcel', 1.05, (b, p) => { p.handL = [0.135, 0.3, 0.24]; p.handR = [-0.135, 0.3, 0.24]; });
        put(R.d[2], 0.4, 0, 0, 'wave', 1.05, (b) => b.wave(T, 0));
        put(R.d[3], 1.35, 0, -0.25, 'text + salute', 1.05, (b) => b.salute(T, 0));
        R.scr.g.visible = true; R.scr.g.position.set(0, 1.55, -0.3); R.scr.face({ eyes: 'pill', wink: 1 }); tag(S, 'aiScreen', [0, 1.95, -0.3]);
        S.stage.cam([0, 1.2, 4.6], [0, 0.85, 0], 30);
      } else {
        [['0.4', -2.2], ['1', -1.45], ['2', -0.2], ['3', 1.9]].forEach(([n, x], i) => put(R.c[i], x, 0, 0.2 - i * 0.12, 'scale ' + n, 0.02));
        R.hero.root.visible = true; R.hero.p.x = -3.1; R.hero.p.yaw = 0.3; R.hero.apply();
        S.stage.cam([0, 1.8, 9.5], [-0.2, 1.05, 0], 30);
      }
      flush(S);
    } },
  { id: 'drone', start: 18, end: 20,
    build(S) {
      studio(S, { size: 4 });
      const R = { d: [0, 1, 2].map((i) => new Drone({ parent: S.scene, seed: i })), soup: soupBowl() };
      R.d[1].attach(parcel({ size: 'm' })); R.d[2].attach(R.soup);
      for (const [i, s] of ['s', 'm', 'l'].entries()) parcel({ size: s, parent: S.scene, pos: [-0.75 + i * 0.5, 0, 0.35], rot: [0, -0.3, 0] });
      R.soup2 = soupBowl({ parent: S.scene, pos: [0.85, 0, 0.35], color: 0x4f8fe8 });
      return R;
    },
    update(S, t, R) {
      const T = 0.6 + (t % 1) * 0.2; R.soup.update(T); R.soup2.update(T);
      R.d.forEach((d, i) => { d.reset(T); d.p.x = -0.75 + i * 0.75; d.p.y = 0.8; d.p.yaw = 0.35 - i * 0.35; });
      R.d[0].p.beam = 1; R.d.forEach((d) => d.apply());
      if (t < 1) { S.stage.cam([0, 1.1, 3.6], [0, 0.45, 0], 30); tag(S, 'beam', [-0.75, 1.02, 0]); tag(S, 'parcel', [0, 1.02, 0]); tag(S, 'soupBowl', [0.75, 1.02, 0]); }
      else S.stage.cam([0.75, 1.05, 1.5], [0.6, 0.7, 0], 30);
      flush(S);
    } },
  { id: 'evil', start: 20, end: 22,
    build(S) {
      studio(S, { size: 5, top: 0x241a3d, bottom: 0x6b3f6e, floor: 0x5b4a72 });
      const R = { e: new EvilRobot({ parent: S.scene }), hero: new Hero() }; S.scene.add(R.hero.root);
      R.l = [laser([0, 0, 0], [0, 0, 1], { parent: S.scene }), laser([0, 0, 0], [0, 0, 1], { parent: S.scene })];
      return R;
    },
    update(S, t, R) {
      const e = R.e; e.reset(0.6); e.p.x = -0.5; e.p.yaw = 0.35;
      if (t >= 1) { e.stomp(0.2); e.p.armL = 0.9; e.p.armR = 0.5; }
      e.apply();
      R.hero.reset(0.6); R.hero.p.x = 1.2; R.hero.p.yaw = -0.5; R.hero.express('surprise'); R.hero.apply();
      R.l.forEach((l, i) => l.set(e.eyeWorld(i ? 'R' : 'L'), [1.4 + i * 0.5, 0.02, 1.2], t >= 1 ? 1 : 0));
      S.stage.cam([0, 1.5, 6], [0.1, 1.1, 0], 30);
      tag(S, t < 1 ? 'EvilRobot' : 'stomp + arms + laser', [-0.5, 2.55, 0]);
      flush(S);
    } },
];
