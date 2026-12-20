// "Soldiers are searching your house and you vanish into the attic"
export default async function ({ core, ov, cue, sfx }) {
  const { THREE, setup, box, block, cyl, group, mat, glass, C, tree, bush, car, person, soldier, walk, pose, camTrack, toScreen, seg, eseg, ease, pop, lerp, clamp, rng, moveAlong, track, FACE_CAM } = core;
  const { renderer, scene, camera, sunLight, hemi } = setup({ sky: 0xb7d3e6, sun: [10, 24, 18], shadowSize: 30 });

  const T = {
    yours: cue('yours is next'), two: cue('You have two'), down: cue('Downstairs'), up: cue('go up'), hatch: cue('You open the hatch'),
    climb: cue('climb in'), pull: cue('pull the ladder'), now: cue('Now the hatch'), ceil: cue('ceiling', 1), but: cue('But the attic'),
    wrong: cue('One wrong step'), creaks: cue('creaks'), heads: cue('their heads'), beams: cue('So you only'), joists: cue('joists'),
    boots: cue('Boots'), open: cue('They open the'), look: cue('They look up'), coats: cue('old coats'), freezing: cue('The attic is freezing'),
    blanket: cue('blanket'), move: cue("don't move"), hours: cue('Hours later'), searched: cue('They searched'), except: cue('except the one'), end: cue('above them') + 0.6,
  };

  // ---------- ground & street ----------
  box(scene, 200, 0.4, 200, C.grass, 0, -0.2, 0, { cast: false });
  box(scene, 200, 0.05, 6, C.road, 0, 0.02, 7, { cast: false });
  for (let i = -20; i < 20; i++) box(scene, 1.2, 0.02, 0.18, 0xeeeeee, i * 3, 0.06, 7, { cast: false });
  box(scene, 200, 0.12, 1.6, 0xcfc8bb, 0, 0.06, 3.3, { cast: false });
  { const r = rng(4); for (let i = 0; i < 18; i++) tree(scene, -40 + i * 4.8 + r() * 2, -14 - r() * 6, 1 + r() * 0.5, 0x4c9a3a); }
  // neighbouring houses
  for (const [x, c, rc] of [[-12, 0xe8dcc8, 0x7a4a3a], [12, 0xdfe6ea, 0x4d5d70], [-24, 0xe9e0d0, 0x8a3c30], [24, 0xece2cf, 0x6a4a3a]]) {
    const g = group(scene, x, 0, -3); block(g, 7, 5.6, 6, c, 0, 0, 0);
    const r1 = box(g, 4.6, 0.3, 6.6, rc, -1.75, 6.7, 0); r1.rotation.z = 0.6; const r2 = box(g, 4.6, 0.3, 6.6, rc, 1.75, 6.7, 0); r2.rotation.z = -0.6;
    const gb = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-3.5, 0), new THREE.Vector2(3.5, 0), new THREE.Vector2(0, 2.5)])), mat(c, { side: THREE.DoubleSide })); gb.position.set(0, 5.6, 3.01); g.add(gb);
    for (const wx of [-1.8, 1.8]) for (const wy of [1.6, 4.2]) box(g, 1.1, 1.0, 0.05, 0x9fc9e8, wx, wy, 3.02);
    box(g, 1.0, 2.0, 0.05, 0x6a4128, 0, 1.0, 3.03);
  }

  // ---------- main house (cutaway) ----------
  const HX = 4, HD = 6, F1 = 3.05, F2 = 6.05; // half width, depth, floor heights
  const wallC = 0xf1e8da, wallIn = 0xe8dfd0, t = 0.22;
  const H = group(scene);
  block(H, 2 * HX + 0.4, 0.3, HD + 0.4, 0xb8b2a6, 0, -0.3, -HD / 2);
  block(H, 2 * HX, 0.08, HD, 0xc99a66, 0, 0, -HD / 2); // floor
  block(H, 2 * HX, F2 + 0.1, t, wallIn, 0, 0, -HD + t / 2); // back wall
  block(H, t, F2 + 0.1, HD, wallC, -HX + t / 2, 0, -HD / 2); // left
  // right wall with door gap z [-3.4,-2.2] on ground floor
  block(H, t, F2 + 0.1, HD - 3.4, wallC, HX - t / 2, 0, -HD + (HD - 3.4) / 2);
  block(H, t, F2 + 0.1, 2.2, wallC, HX - t / 2, 0, -1.1);
  block(H, t, F2 + 0.1 - 2.3, 1.2, wallC, HX - t / 2, 2.3, -2.8);
  const doorP = group(H, HX - t / 2, 0, -3.4); block(doorP, 0.08, 2.25, 1.2, 0x7a4a2a, 0, 0, 0.6);
  // first floor slab with stair opening (x 0.6..HX, z -6..-4.6)
  block(H, HX + 0.6, 0.16, HD, 0xc99a66, (-HX + 0.6) / 2, F1 - 0.16, -HD / 2);
  block(H, HX - 0.6, 0.16, HD - 1.4, 0xc99a66, (HX + 0.6) / 2, F1 - 0.16, -(HD - 1.4) / 2);
  box(H, 2 * HX, 0.06, 0.04, 0xb08860, 0, F1 - 0.1, 0.0);
  // stairs ground->first along +x at z [-5.9,-4.7]
  for (let i = 0; i < 12; i++) block(H, 0.3, (i + 1) * F1 / 12, 1.2, 0xa8743f, 0.75 + i * 0.27, 0, -5.3);
  // ground floor furniture
  block(H, 2.2, 0.5, 0.9, 0x7a5a9e, -2.2, 0.08, -5.3); block(H, 2.2, 0.55, 0.25, 0x7a5a9e, -2.2, 0.58, -5.65);
  block(H, 1.0, 0.45, 0.7, 0x8b5e3c, -2.2, 0.08, -3.8);
  block(H, 1.4, 0.75, 0.8, 0x9a6a3c, 1.2, 0.08, -1.6); block(H, 0.4, 0.45, 0.4, 0x5a3a24, 0.6, 0.08, -0.8); block(H, 0.4, 0.45, 0.4, 0x5a3a24, 1.8, 0.08, -0.8);
  box(H, 1.4, 1.0, 0.05, 0x9fd3f2, -2.2, 1.8, -HD + 0.25); box(H, 1.5, 1.1, 0.04, 0xffffff, -2.2, 1.8, -HD + 0.24);
  // first floor: bed + closet
  block(H, 1.9, 0.5, 1.4, 0xffffff, 1.6, F1, -3.0); block(H, 1.9, 0.12, 1.4, 0x3f74c4, 1.6, F1 + 0.5, -3.0); block(H, 0.15, 0.9, 1.4, 0x8a5a32, 2.6, F1, -3.0); block(H, 0.5, 0.15, 0.9, 0xffffff, 2.25, F1 + 0.62, -3.0);
  box(H, 1.2, 1.0, 0.05, 0x9fd3f2, 1.2, F1 + 1.8, -HD + 0.25); box(H, 1.3, 1.1, 0.04, 0xffffff, 1.2, F1 + 1.8, -HD + 0.24);
  // closet: x [-HX, -2.0], z [-HD, -2.4]; wall at x=-2.0 with door gap z [-3.7,-2.7]
  const CX = -2.0;
  block(H, t, 2.9, 2.3, wallIn, CX, F1, -HD + 1.15);
  block(H, t, 2.9, 0.3, wallIn, CX, F1, -2.55);
  block(H, t, 0.6, 1.0, wallIn, CX, F1 + 2.3, -3.2);
  block(H, 2.0, 2.9, t, wallIn, -3.0, F1, -2.4 - t / 2 + 0.0).visible = false; // (front of closet open for cutaway)
  const closetDoor = group(H, CX, F1, -3.7); block(closetDoor, 0.07, 2.25, 1.0, 0xd8c3a0, 0, 0, 0.5);
  cyl(H, 0.03, 0.03, 1.8, 0x888888, -3.0, F1 + 2.1, -5.4, 6).rotation.z = Math.PI / 2;
  const coats = group(H, -3.0, F1 + 2.05, -5.4);
  [[0x7a2e2e, -0.68], [0x2e4a7a, -0.34], [0x8a8a3e, 0.0], [0x3a3a3a, 0.34], [0xa0602e, 0.68]].forEach(([c, x], i) => { const m = block(coats, 0.3, 1.3, 0.55, c, x, -1.35, i % 2 ? 0.05 : -0.05); m.rotation.y = (i - 2) * 0.12; });
  // attic floor: joists + thin drywall between, hatch above closet
  const joists = [];
  for (let i = 0; i < 7; i++) { const x = -HX + 0.35 + i * 1.22; const j = block(H, 0.2, 0.3, HD, 0xb07a43, x, F2, -HD / 2); joists.push(j); }
  const dryM = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.9, flatShading: true });
  const boards = [];
  for (let i = 0; i < 6; i++) {
    const x0 = -HX + 0.45 + i * 1.22, x1 = x0 + 1.02, xm = (x0 + x1) / 2;
    if (i === 0) { // around hatch: hatch spans z [-4.2,-3.2] in bay 0
      boards.push(block(H, 1.02, 0.06, 1.8, dryM, xm, F2, -5.1)); boards.push(block(H, 1.02, 0.06, 3.2, dryM, xm, F2, -1.6));
    } else boards.push(block(H, 1.02, 0.06, HD, dryM, xm, F2, -HD / 2));
  }
  const bentBoard = boards[3]; // the "wrong step" board (bay 2) -> index 3 because bay0 has 2 pieces
  const hatchP = group(H, -HX + 0.45, F2 + 0.03, -3.2); const hatch = block(hatchP, 1.02, 0.06, 1.0, 0xefe9dd, 0.51, -0.03, -0.5);
  // ladder (pivot at hatch edge)
  const ladP = group(H, -HX + 0.95, F2, -3.2);
  const ladder = group(ladP);
  for (const s of [-0.3, 0.3]) block(ladder, 0.06, 3.0, 0.06, 0xb88a52, s, -3.0, 0);
  for (let i = 0; i < 8; i++) box(ladder, 0.66, 0.05, 0.06, 0xb88a52, 0, -0.25 - i * 0.37, 0);
  // roof gable (cutaway section)
  const roofC = 0x4f5f78;
  const RG = group(H, 0, F2 + 0.1, -HD / 2);
  for (const s of [-1, 1]) { const r = box(RG, 5.6, 0.3, HD + 0.7, roofC, s * 2.25, 1.55, 0); r.rotation.z = -s * 0.62; }
  const gab = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-HX, 0), new THREE.Vector2(HX, 0), new THREE.Vector2(0, 3.1)])), mat(0xd9c6a6, { side: THREE.DoubleSide }));
  gab.position.set(0, F2 + 0.1, -HD + 0.02); H.add(gab);
  // attic junk
  block(H, 0.7, 0.5, 0.6, 0xc79a62, 1.6, F2 + 0.3, -4.8); block(H, 0.5, 0.4, 0.5, 0xb88a52, 2.3, F2 + 0.3, -5.0); block(H, 0.9, 0.3, 0.5, 0x6f7f8f, 0.4, F2 + 0.3, -5.1);
  // attic lamp-light (cold blue later)
  const atticLight = new THREE.PointLight(0xffffff, 0, 8); atticLight.position.set(0, F2 + 1.6, -2); scene.add(atticLight);

  // trucks
  function truck(x, z) {
    const g = group(scene, x, 0, z);
    block(g, 3.6, 1.7, 1.9, 0x4f5a33, -0.6, 0.55, 0); block(g, 3.7, 0.15, 2.0, 0x3f4828, -0.6, 2.25, 0);
    block(g, 1.3, 1.4, 1.8, 0x56623a, 1.95, 0.55, 0); box(g, 0.05, 0.6, 1.5, glass(0x22303d, 0.9), 2.6, 1.6, 0, { cast: false });
    for (const [wx, wz] of [[1.8, 0.85], [-1.4, 0.85], [1.8, -0.85], [-1.4, -0.85], [-0.4, 0.85], [-0.4, -0.85]]) { const w = cyl(g, 0.42, 0.42, 0.3, 0x1e1e1e, wx, 0.42, wz, 12); w.rotation.x = Math.PI / 2; }
    return g;
  }
  const trucks = [truck(11, 7.6), truck(18, 7.6)];
  trucks.forEach(tr => tr.rotation.y = Math.PI);

  // characters
  const hero = person(scene, { shirt: 0x17a39a, pants: 0x2a3550, vest: 0xffd21f, hat: 0xff7a1a });
  const blanket = group(hero, 0, 0, 0); block(blanket, 0.75, 1.5, 0.95, 0xb5523b, 0, 0.55, 0); for (let i = 0; i < 4; i++) box(blanket, 0.77, 0.08, 0.97, 0xe9c46a, 0, 0.75 + i * 0.32, 0);
  const sold = [0, 1, 2].map(i => soldier(scene, {}));

  // hero path: first floor bedroom -> closet -> climb ladder -> attic
  const hk = [[0, 1.0, F1, -1.4], [T.up, 1.0, F1, -1.4], [T.hatch - 0.1, -3.0, F1, -3.2], [T.climb, -3.4, F1, -3.2]];
  // soldiers: street -> door -> inside ground -> up stairs -> closet
  const sk = (i) => {
    const o = i * 0.9, d = i * 0.35;
    return [[0, 9 + o * 1.4, 0, 5.2 + (i % 2) * 0.8], [T.two, 6.5 + o, 0, 3.8 + (i % 2) * 0.5], [T.down + 0.6 + d, 5.0, 0, -2.8],
      [T.down + 1.6 + d, 3.0, 0, -2.6 + i * 0.3], [T.hatch + 1.5 + d, -0.6 + i * 1.3, 0, -1.4 - i * 0.7], [T.wrong + d, -2.4 + i * 1.6, 0, -2.6 + i * 0.5],
      [T.boots + d, -2.4 + i * 1.6, 0, -2.6 + i * 0.5], [T.boots + 0.8 + d, 0.5, 0, -5.3], [T.boots + 1.6 + d, 3.75, F1, -5.3], [T.boots + 2.0 + d, 3.2, F1, -3.9],
      [T.open - 0.1, -0.9 + i * 0.85, F1, -3.3 + (i - 1) * 0.55], [T.hours, -0.9 + i * 0.85, F1, -3.3 + (i - 1) * 0.55], [T.hours + 0.6, 3.2, F1, -3.9], [T.hours + 1.0, 3.75, F1, -5.3], [T.hours + 1.6, 0.5, 0, -5.3], [T.hours + 2.4, 5.5, 0, -2.8]];
  };
  const S = [0, 1, 2].map(sk);

  // ---------- camera ----------
  const cam = camTrack(camera, [
    { t: 0, p: [5, 7.5, 31], l: [3.5, 3, -2], fov: 40 },
    { t: T.two - 0.05, p: [6, 5.5, 24], l: [4, 2.5, -2] },
    { t: T.two, cut: 1, p: [1.2, F1 + 1.6, 5.5], l: [0.8, F1 + 1.3, -2] },
    { t: T.down - 0.05, p: [1.0, F1 + 1.5, 4.6], l: [0.8, F1 + 1.3, -2] },
    { t: T.down, cut: 1, p: [0, 4.5, 21], l: [0, 4.0, -3] },
    { t: T.hatch - 0.05, p: [0, 4.5, 19.5], l: [0, 4.0, -3] },
    { t: T.hatch, cut: 1, p: [-2.4, F1 + 2.0, 7.5], l: [-3.0, F1 + 2.0, -3.2] },
    { t: T.now - 0.05, p: [-2.6, F1 + 2.8, 6.6], l: [-3.0, F1 + 2.6, -3.2] },
    { t: T.now, cut: 1, p: [-3.0, F1 + 1.2, 5.5], l: [-3.1, F2, -3.7] },
    { t: T.but - 0.05, p: [-3.0, F1 + 1.0, 4.6], l: [-3.1, F2, -3.7] },
    { t: T.but, cut: 1, p: [-2.4, F2 + 2.4, 7.5], l: [-2.2, F2 + 0.5, -3] },
    { t: T.creaks, p: [-0.5, 5.0, 19], l: [-0.5, 3.6, -3] },
    { t: T.beams - 0.05, p: [-0.5, 4.8, 18], l: [-0.5, 3.5, -3] },
    { t: T.beams, cut: 1, p: [0.6, F2 + 1.9, 5.5], l: [0, F2 + 0.4, -3] },
    { t: T.boots - 0.05, p: [0.5, F2 + 1.6, 4.5], l: [0, F2 + 0.4, -3.5] },
    { t: T.boots, cut: 1, p: [1.5, 2.6, 12], l: [1.5, 2.0, -3] },
    { t: T.open - 0.05, p: [1.5, 4.0, 12], l: [1.0, 3.8, -3] },
    { t: T.open, cut: 1, p: [-0.4, F1 + 2.4, 10], l: [-1.6, F1 + 2.3, -3.2] },
    { t: T.coats + 0.6, p: [-0.8, F1 + 2.8, 9], l: [-1.8, F1 + 2.6, -3.2] },
    { t: T.freezing - 0.05, p: [-0.8, F1 + 2.8, 8.9], l: [-1.8, F1 + 2.6, -3.2] },
    { t: T.freezing, cut: 1, p: [1.4, F2 + 1.7, 4.6], l: [0, F2 + 0.7, -4.5] },
    { t: T.hours - 0.05, p: [1.0, F2 + 1.4, 3.2], l: [0, F2 + 0.7, -4.5] },
    { t: T.hours, cut: 1, p: [8, 6, 30], l: [8, 2.5, 0] },
    { t: T.searched - 0.05, p: [10, 5, 27], l: [9, 2.5, 0] },
    { t: T.searched, cut: 1, p: [0, 4.6, 20.5], l: [0, 4.4, -3] },
    { t: T.end + 1.5, p: [0, 5, 26], l: [0, 4.4, -3] },
  ]);

  sfx('heartbeat', 0, 0.5); sfx('truck', 0.2, 0.3); sfx('footsteps', 0.8, 0.4); sfx('thud', T.two, 0.6); sfx('door', T.down + 0.4, 0.7);
  sfx('swish', T.down - 0.05, 0.35); sfx('door', T.hatch + 0.2, 0.5); sfx('ladder', T.pull + 0.1, 0.9); sfx('pop', T.ceil, 0.6);
  sfx('creak', T.creaks, 1.0); sfx('heartbeat', T.heads, 0.6); sfx('ding', T.joists, 0.6); sfx('footsteps', T.boots, 0.9);
  sfx('door', T.open + 0.1, 0.8); sfx('heartbeat', T.look, 0.7); sfx('wind', T.freezing, 0.6); sfx('truck', T.hours, 0.8); sfx('success', T.except + 0.3, 0.7);
  for (const tt of [T.two, T.hatch, T.now, T.but, T.beams, T.boots, T.open, T.freezing, T.hours, T.searched]) sfx('swish', tt - 0.05, 0.3);

  const snow = group(scene); { const r = rng(2); for (let i = 0; i < 60; i++) { const m = box(snow, 0.05, 0.05, 0.05, 0xffffff, -HX + r() * 2 * HX, F2 + 0.4 + r() * 2.6, -r() * HD, { cast: false }); m.userData.s = r(); } }

  function update(t) {
    // door opens when soldiers enter
    doorP.rotation.y = -1.4 * eseg(t, T.down + 0.3, T.down + 0.8) * (1 - eseg(t, T.hours + 2.5, T.hours + 3));
    closetDoor.rotation.y = -1.6 * eseg(t, T.open, T.open + 0.5) * (1 - eseg(t, T.hours, T.hours + 0.3));
    // hatch + ladder
    const hOpen = eseg(t, T.hatch + 0.15, T.hatch + 0.6) * (1 - eseg(t, T.pull + 0.5, T.pull + 1.0));
    hatchP.rotation.x = 0; hatchP.rotation.z = 0; hatch.rotation.set(0, 0, 0);
    hatchP.rotation.z = -hOpen * 1.5;
    const ladOut = eseg(t, T.hatch + 0.4, T.hatch + 0.9) * (1 - eseg(t, T.pull, T.pull + 0.6));
    ladder.visible = ladOut > 0.02; ladder.scale.y = Math.max(0.01, ladOut); ladP.rotation.x = 0;
    // hero
    if (t < T.climb) { moveAlong(hero, t, hk, { idleYaw: FACE_CAM }); pose(hero, { armL: [0, 0, 0], armR: [0, 0, 0] }); }
    else if (t < T.pull + 0.2) {
      const k = eseg(t, T.climb, T.pull - 0.1);
      hero.position.set(-3.45, lerp(F1, F2 + 0.06, k), -3.4); hero.rotation.y = 0;
      walk(hero, t * 10, 1 - k * 0.5); pose(hero, { armL: [0, 0, -2.6 + Math.sin(t * 10) * 0.3], armR: [0, 0, -2.6 - Math.sin(t * 10) * 0.3] });
    } else if (t < T.beams) {
      // standing in attic, then wrong step on board (bay 2)
      const k = eseg(t, T.wrong - 0.2, T.wrong + 0.5);
      hero.position.set(lerp(-3.4, -1.0, k), F2 + 0.06 - (t > T.creaks ? 0.1 * eseg(t, T.creaks, T.creaks + 0.3) : 0), -3.4); hero.rotation.y = k > 0 && k < 1 ? 0 : FACE_CAM;
      walk(hero, t * 9, k > 0 && k < 1 ? 1 : 0); pose(hero, { armL: [0, 0, t > T.creaks ? -1.2 : 0], armR: [0, 0, t > T.creaks ? 1.2 : 0] });
    } else if (t < T.freezing) {
      // walk on joists from bay2 to joist x=-0.69.. along z
      const jx = joists[3].position.x;
      const k = seg(t, T.beams + 0.3, T.boots - 0.2);
      hero.position.set(jx, F2 + 0.3, lerp(-1.3, -4.5, ease(k))); hero.rotation.y = Math.PI / 2 * (k > 0 && k < 1 ? 1 : 0) + (k >= 1 || k <= 0 ? FACE_CAM : 0);
      walk(hero, t * 7, k > 0 && k < 1 ? 0.6 : 0); pose(hero, { armL: [0, 0, 0], armR: [0, 0, 0], legL: [0, 0, 0] });
      if (k > 0 && k < 1) { walk(hero, t * 7, 0.6); hero.userData.P.armL.rotation.x = -1.2; hero.userData.P.armR.rotation.x = 1.2; }
    } else {
      hero.position.set(joists[3].position.x, F2 + 0.3, -4.5); hero.rotation.y = FACE_CAM; walk(hero, 0, 0);
      pose(hero, { armL: [0, 0, 0], armR: [0, 0, 0] });
      if (t > T.except) pose(hero, { armL: [0, 0, 0], armR: [0, 0, -2.9] });
    }
    blanket.visible = t > T.blanket && t < T.except;
    if (blanket.visible) { hero.position.y -= 0.45; hero.userData.P.legL.rotation.z = hero.userData.P.legR.rotation.z = 1.3; }
    const shiver = t > T.freezing && t < T.blanket + 0.3 ? Math.sin(t * 60) * 0.02 : 0; hero.position.x += shiver;
    if (blanket.visible) { hero.userData.P.armL.visible = hero.userData.P.armR.visible = false; } else { hero.userData.P.armL.visible = hero.userData.P.armR.visible = true; }
    // wrong-step board bends
    const bend = t > T.creaks ? Math.min(1, (t - T.creaks) * 5) * (1 - seg(t, T.beams, T.beams + 0.3)) : 0;
    bentBoard.rotation.x = 0; bentBoard.position.y = F2 + 0.03 - bend * 0.12; bentBoard.material = bend > 0 ? mat(0xe0c9b0) : dryM;
    // joist highlight
    const hl = seg(t, T.joists - 0.2, T.joists + 0.3) * (1 - seg(t, T.boots, T.boots + 0.3));
    joists.forEach(j => { j.material = hl > 0.5 ? mat(0x7bdc4a, { emissive: 0x4caf20, emissiveIntensity: 0.4 + Math.sin(t * 10) * 0.2 }) : mat(0xb07a43); });
    // soldiers
    sold.forEach((s, i) => {
      const r = moveAlong(s, t, S[i], { idleYaw: null, speed: 8 });
      if (!r.moving) { s.rotation.y = (t > T.open && t < T.hours) ? Math.PI : (t > T.creaks && t < T.boots ? FACE_CAM : s.rotation.y); }
      const lookUp = (t > T.look && t < T.hours) || (t > T.creaks + 0.2 && t < T.beams);
      s.userData.P.head.rotation.z = lookUp ? 0.5 : 0;
      s.visible = !(t > T.hours + 2.0);
    });
    // trucks leave
    trucks.forEach((tr, i) => { tr.position.x = (i ? 18 : 11) - 40 * Math.pow(seg(t, T.hours + 0.3 + i * 0.4, T.hours + 4), 2); });
    // freezing: cold light + snow
    const cold = seg(t, T.freezing, T.freezing + 0.6) * (1 - seg(t, T.hours, T.hours + 0.1));
    atticLight.intensity = cold * 25; atticLight.color.setHex(0x9fd0ff);
    snow.visible = cold > 0.01; snow.children.forEach(m => { m.position.y = F2 + 0.4 + ((m.userData.s * 2.6 - t * 0.35) % 2.6 + 2.6) % 2.6; m.position.x += Math.sin(t * 2 + m.userData.s * 9) * 0.003; });
    cam(t);
    if (t > T.creaks && t < T.creaks + 0.35) { camera.position.y += Math.sin(t * 80) * 0.05; }
    renderer.render(scene, camera);
  }

  const scr = v => toScreen(camera, v);
  function overlay(g, t) {
    if (t < T.two) { const s = scr(new THREE.Vector3(7.4, 2.9, 4.2)); ov.bubble(g, s.x, s.y, pop(t, 0.5), '!', ov.COL.red, 46); }
    if (t > T.two && t < T.down) {
      const left = Math.max(0, 120 - (t - T.two) * 9); const m = Math.floor(left / 60), sec = Math.floor(left % 60);
      ov.pill(g, `${m}:${String(sec).padStart(2, '0')}`, 540, 1460, pop(t, T.two + 0.1), '#ff3b30', '#fff', 110);
    }
    if (t > T.hatch && t < T.now) { const s = scr(new THREE.Vector3(-3.4, F2 + 0.6, -3.7)); ov.arrow(g, s.x + 220, s.y - 200, s.x + 30, s.y - 20, seg(t, T.hatch + 0.1, T.hatch + 0.4), ov.COL.yellow); }
    if (t > T.ceil && t < T.but) ov.pill(g, 'JUST CEILING', 540, 1500, pop(t, T.ceil), '#fff', '#111', 64);
    if (t > T.creaks && t < T.beams) {
      const s = scr(new THREE.Vector3(-1.0, F2 - 0.2, -3.4)); ov.floatText(g, s.x + 130, s.y + 60, 'CREAK!', pop(t, T.creaks), ov.COL.red, 80, 0.12);
      sold.forEach(so => { const p = scr(so.position.clone().add(new THREE.Vector3(0, 2.6, 0))); ov.bubble(g, p.x, p.y, pop(t, T.creaks + 0.3), '?', ov.COL.blue, 36); });
      const p = scr(new THREE.Vector3(-1.0, F2 + 2.6, -3.4)); ov.bubble(g, p.x, p.y, pop(t, T.creaks + 0.1), 'x', ov.COL.red, 44);
    }
    if (t > T.joists && t < T.boots) { ov.pill(g, 'JOISTS = SAFE', 540, 1520, pop(t, T.joists), '#3ddc5a', '#111', 60); }
    if (t > T.coats && t < T.freezing) { const s = scr(new THREE.Vector3(-3.4, F2 + 0.4, -3.7)); ov.bubble(g, s.x, s.y - 40, pop(t, T.coats), 'check', ov.COL.green, 50); }
    if (t > T.freezing && t < T.hours) { ov.pill(g, '-5°C', 540, 1500, pop(t, T.freezing + 0.2), '#3fa9ff', '#fff', 80); }
    if (t > T.searched) {
      const a = scr(new THREE.Vector3(-0.7, F2 + 2.9, -4.5)); ov.bubble(g, a.x, a.y, pop(t, T.except), 'check', ov.COL.green, 56);
      ov.arrow(g, 540, 1420, 540, 1180, seg(t, T.except + 0.2, T.except + 0.6), ov.COL.yellow, 22);
    }
    ov.flash(g, t, T.two, 0.15);
    if (t > T.creaks && t < T.creaks + 0.3) ov.flash(g, t, T.creaks, 0.3, '255,60,40');
  }

  return {
    update, overlay,
    keywords: { soldiers: ov.COL.red, next: ov.COL.red, minutes: ov.COL.red, up: ov.COL.yellow, hatch: ov.COL.yellow, ladder: ov.COL.yellow, ceiling: ov.COL.green, thin: ov.COL.red, creaks: ov.COL.red, beams: ov.COL.green, joists: ov.COL.green, boots: ov.COL.red, coats: ov.COL.green, freezing: ov.COL.blue, blanket: ov.COL.orange, away: ov.COL.green, above: ov.COL.yellow, room: ov.COL.yellow },
  };
}
