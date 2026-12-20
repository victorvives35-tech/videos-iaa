// "He flooded his own basement before the river did"
export default async function ({ core, ov, cue, sfx }) {
  const { THREE, setup, box, block, cyl, group, mat, waterMat, C, tree, bush, person, walk, pose, camTrack, toScreen, seg, eseg, ease, easeOut, pop, lerp, clamp, rng } = core;
  const { renderer, scene, camera } = setup({ sun: [14, 26, 16], shadowSize: 34 });

  const H1 = 0, H2 = 11; // house centers
  const HW = 3, HD = 6, BD = 3.3; // half width, depth, basement depth

  // ---------- soil with animatable (wet) colors ----------
  const soilCols = [[0x8a5a3a, 0x5a3b2a], [0x734a2f, 0x4a3024], [0x5c3925, 0x3e2a20]];
  const soilM = soilCols.map(c => new THREE.MeshStandardMaterial({ color: c[0], roughness: 0.95, flatShading: true }));
  const grassM = mat(C.grass);
  const bands = [[-1.2, 0, 0], [-BD, -1.2, 1]];
  const xr = [[-60, H1 - HW], [H1 + HW, H2 - HW], [H2 + HW, 70]];
  const soilBox = (x0, x1, y0, y1, z0, z1, m) => { const b = box(scene, x1 - x0, y1 - y0, z1 - z0, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, { cast: false }); return b; };
  for (const [x0, x1] of xr) for (const [y0, y1, bi] of bands) soilBox(x0, x1, y0, y1 - 0.15, -40, 0, soilM[bi]);
  for (const c of [H1, H2]) for (const [y0, y1, bi] of bands) soilBox(c - HW, c + HW, y0, y1 - 0.15, -40, -HD, soilM[bi]);
  soilBox(-60, 70, -40, -BD, -40, 0, soilM[2]);
  for (const [x0, x1] of xr) soilBox(x0, x1, -0.15, 0, -40, 0, grassM);
  for (const c of [H1, H2]) soilBox(c - HW, c + HW, -0.15, 0, -40, -HD, grassM);
  // pebbles on the cut face
  { const r = rng(3); for (let i = 0; i < 70; i++) { const s = 0.1 + r() * 0.22; const x = -12 + r() * 36; if (Math.abs(x - H1) < HW + 0.2 || Math.abs(x - H2) < HW + 0.2) continue; const m = box(scene, s, s * 0.7, 0.06, r() > 0.5 ? 0x9b948c : 0x6e655c, x, -0.4 - r() * 7.8, 0.02, { cast: false }); m.rotation.z = r() * 3; } }

  // background: river + trees + far houses
  const river = box(scene, 120, 1, 16, waterMat(0x3c8fd6, 0.9), 5, -0.9, -36, { cast: false });
  box(scene, 120, 1.6, 2, C.soil, 5, -0.8, -27.6, { cast: false });
  { const r = rng(11); for (let i = 0; i < 26; i++) tree(scene, -22 + i * 1.9 + r(), -21 - r() * 4, 0.9 + r() * 0.6); }
  for (let i = 0; i < 4; i++) { const g = group(scene, -18 + i * 13.5 + (i > 1 ? 9 : 0), 0, -15); block(g, 4, 2.4, 4, 0xe9dcc4, 0, 0, 0); const r = block(g, 4.6, 0.5, 4.6, C.roofRed, 0, 2.4, 0); r.scale.set(1, 1, 1); }
  for (const x of [-6.5, 4.4, 5.8, 15.8]) bush(scene, x, -3, 1.4);

  // ---------- houses ----------
  function house(cx, { wall = C.wall, roof = C.roofRed } = {}) {
    const H = group(scene, cx, 0, 0);
    const conc = 0xb9b6ae, t = 0.25;
    // basement
    const B = {};
    B.floor = block(H, 2 * HW, 0.3, HD, 0xa9a59c, 0, -BD, -HD / 2);
    B.back = block(H, 2 * HW, BD, t, 0xcfcac0, 0, -BD, -HD + t / 2);
    B.lPivot = group(H, -HW + t / 2, -BD + 0.3, 0); B.left = block(B.lPivot, t, BD - 0.3, HD, conc, 0, 0, -HD / 2);
    B.rPivot = group(H, HW - t / 2, -BD + 0.3, 0); B.right = block(B.rPivot, t, BD - 0.3, HD, conc, 0, 0, -HD / 2);
    // stairs
    for (let i = 0; i < 9; i++) block(H, 0.36, 0.34 * (i + 1), 1.1, C.wood, 1.0 + i * 0.18, -BD + 0.3, -HD + 1.0);
    // basement props
    block(H, 0.8, 1.0, 0.8, 0xf2f2f2, -1.9, -BD + 0.3, -HD + 0.8); box(H, 0.5, 0.5, 0.02, 0x7a8a99, -1.9, -BD + 0.85, -HD + 1.21);
    block(H, 0.7, 1.4, 0.7, 0xe0e0e0, -0.9, -BD + 0.3, -HD + 0.7);
    for (const [x, z, s] of [[-2.1, -2.0, 0.6], [-1.5, -2.3, 0.45], [-2.2, -2.8, 0.5]]) block(H, s, s, s, 0xc79a62, x, -BD + 0.3, z);
    const lamp = box(H, 0.3, 0.08, 0.3, 0xfff3c4, -0.5, -0.2, -3, { cast: false });
    // ground floor
    block(H, 2 * HW, 0.18, HD, 0xc89863, 0, -0.18, -HD / 2);
    block(H, 2 * HW, 2.9, t, wall, 0, 0, -HD + t / 2);
    block(H, t, 2.9, HD, wall, -HW + t / 2, 0, -HD / 2); block(H, t, 2.9, HD, wall, HW - t / 2, 0, -HD / 2);
    box(H, 1.2, 1.0, 0.05, 0xbfe3ff, -1.3, 1.6, -HD + 0.27); box(H, 1.3, 1.1, 0.04, 0xffffff, -1.3, 1.6, -HD + 0.26);
    // furniture
    block(H, 1.8, 0.45, 0.8, 0x4f7ac9, -1.4, 0, -HD + 0.7); block(H, 1.8, 0.5, 0.25, 0x4f7ac9, -1.4, 0.45, -HD + 0.38);
    block(H, 0.9, 0.5, 0.6, 0x8b5e3c, -1.4, 0, -3.2);
    // ceiling + gable roof (cut section)
    block(H, 2 * HW, 0.15, HD, 0xf6efe3, 0, 2.9, -HD / 2);
    const rg = group(H, 0, 3.05, -HD / 2);
    for (const s of [-1, 1]) { const r = box(rg, 3.9, 0.28, HD + 0.6, roof, s * 1.6, 1.0, 0); r.rotation.z = -s * 0.56; }
    const gable = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-HW, 0), new THREE.Vector2(HW, 0), new THREE.Vector2(0, 1.95)])), mat(0xe4d6bf, { side: THREE.DoubleSide }));
    gable.position.set(0, 3.05, -HD + 0.01); H.add(gable);
    return { H, B, lamp };
  }
  const A = house(H1), N = house(H2, { wall: 0xe8d9c9, roof: 0x3e6fb0 });

  // cracks on neighbor back wall
  const cracks = group(scene, H2, 0, -HD + 0.27);
  { const r = rng(5); const segs = [[-1.2, -0.6, 0.0, -1.4], [0.0, -1.4, 0.6, -2.1], [0.6, -2.1, 1.3, -2.6], [0.0, -1.4, -0.7, -2.2], [1.6, -0.4, 1.1, -1.3], [1.1, -1.3, 1.7, -2.0], [-2.2, -1.8, -1.5, -2.9]];
    segs.forEach(([x1, y1, x2, y2], i) => { const l = Math.hypot(x2 - x1, y2 - y1); const m = box(cracks, l, 0.07, 0.03, 0x2b2622, (x1 + x2) / 2, (y1 + y2) / 2, 0, { cast: false }); m.rotation.z = Math.atan2(y2 - y1, x2 - x1); m.userData.i = i; }); }

  // inside water (his) and mud (neighbor)
  const wIn = box(scene, 2 * HW - 0.5, 1, HD - 0.3, waterMat(0x46a8ef, 0.62), H1, -BD + 0.3, -HD / 2 + 0.1, { cast: false });
  const mud = box(scene, 2 * HW - 0.5, 1, HD - 0.3, new THREE.MeshStandardMaterial({ color: 0x6b4a2c, roughness: 0.6, transparent: true, opacity: 0.93 }), H2, -BD + 0.3, -HD / 2 + 0.1, { cast: false });
  const mudChunks = group(scene, H2, 0, 0);
  { const r = rng(9); for (let i = 0; i < 16; i++) { const s = 0.2 + r() * 0.35; const m = box(mudChunks, s, s, s, r() > 0.5 ? 0x5a3b24 : 0x7d5a3a, 2.2 - r() * 1.6, -0.5 - r() * 2.4, -1 - r() * 4); m.rotation.set(r() * 3, r() * 3, r() * 3); m.userData.v = 0.6 + r(); } }

  // flood water outside
  const flood = group(scene);
  const fM = waterMat(0x4a9fe0, 0.78);
  const fPieces = [];
  for (const [x0, x1] of xr) fPieces.push(box(flood, x1 - x0, 1, 40, fM, (x0 + x1) / 2, 0, -20, { cast: false }));
  for (const c of [H1, H2]) fPieces.push(box(flood, 2 * HW, 1, 40 - HD, fM, c, 0, -HD - (40 - HD) / 2, { cast: false }));

  // hose
  const hoseCurve = new THREE.CatmullRomCurve3([[1.6, 1.15, -2.3], [1.3, 0.6, -2.8], [0.6, -0.4, -3.2], [-0.1, -1.6, -3.4], [-0.4, -2.0, -3.3]].map(p => new THREE.Vector3(p[0] + H1, p[1], p[2])));
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 60, 0.07, 8), mat(0x2f9a3e)); hose.castShadow = true; scene.add(hose);
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 8, 20), mat(0x2f9a3e)); coil.rotation.x = Math.PI / 2; coil.position.set(H1 + 2.4, 0.1, -1.2); scene.add(coil);
  const stream = cyl(scene, 0.08, 0.13, 1, waterMat(0x8fd0ff, 0.8), H1 - 0.45, -2.5, -3.3, 8, { cast: false });

  // pressure arrows (3D)
  function arrow3(color, len = 1.4) {
    const g = new THREE.Group();
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, len, 10), mat(color, { emissive: color, emissiveIntensity: 0.25 }));
    s.rotation.z = -Math.PI / 2; s.position.x = -len / 2; g.add(s);
    const h = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.55, 12), mat(color, { emissive: color, emissiveIntensity: 0.25 }));
    h.rotation.z = -Math.PI / 2; h.position.x = 0.25; g.add(h); scene.add(g); return g;
  }
  const P = []; // soil arrows: {g, base}
  const mk = (x, y, dir, c = 0xff3b30, fl = 0) => { const g = arrow3(c, fl ? 0.9 : 1.1); g.userData.floor = fl; g.position.set(x, y, 0.35); g.rotation.z = dir; g.userData.base = g.position.clone(); g.userData.dir = dir; P.push(g); return g; };
  for (const c of [H1, H2]) for (const y of [-1.0, -2.3]) { mk(c - HW - 0.45, y, 0); mk(c + HW + 0.45, y, Math.PI); }
  for (const c of [H1, H2]) for (const x of [-1.6, 1.6]) mk(c + x, -BD - 0.45, Math.PI / 2, 0xff3b30, 1);
  const Pin = [];
  for (const y of [-1.0, -2.3]) for (const s of [-1, 1]) { const g = arrow3(0x2f8cff, 1.0); g.position.set(H1 + s * (HW - 0.55), y, 0.35); g.rotation.z = s < 0 ? Math.PI : 0; Pin.push(g); }
  { const g = arrow3(0x2f8cff, 1.0); g.position.set(H1, -BD + 0.95, 0.35); g.rotation.z = -Math.PI / 2; Pin.push(g); }

  // pump (end)
  const pump = group(scene, H1 + 0.6, 0, -1.2); block(pump, 0.6, 0.5, 0.5, 0xd8402f, 0, 0, 0); cyl(pump, 0.05, 0.05, 3.0, 0x333333, -0.2, -1.4, 0, 6);

  // sandbags at neighbor
  const bags = group(scene, H2 + HW + 0.6, 0, -1.5);
  { let i = 0; for (let row = 0; row < 3; row++) for (let k = 0; k < 4 - row; k++) { const b = box(bags, 0.6, 0.3, 0.9, 0xc9b07a, 0, 0.15 + row * 0.3, (k - (3 - row) / 2) * 0.62); b.userData.i = i++; } }

  // characters
  const hero = person(scene, { shirt: 0x17a39a, pants: 0x2a3550, vest: 0xffd21f, hat: 0xff7a1a, x: H1 + 1.9, y: 0, z: -2.0 });
  hero.rotation.y = -Math.PI / 2;
  const nb = person(scene, { shirt: 0x6fbf4a, pants: 0x3d3d48, vest: null, hat: null, hair: 0x5a3a22, x: H2 + HW + 1.6, y: 0, z: -2.6 });
  nb.rotation.y = -Math.PI / 2.6;
  const nb2 = person(scene, { shirt: 0xd9534f, pants: 0x34405e, vest: null, hat: null, hair: 0x2b1d14, x: H2 - 1.2, y: 0, z: -2.8, s: 0.95 });
  nb2.rotation.y = -Math.PI / 2;

  // ---------- timing ----------
  const T = {
    notHim: cue('Not him'), hose: cue('grabs a hose'), floods: cue('floods his own'), laugh: cue('The neighbors laugh'),
    know: cue("But here's what"), soaks: cue('When the ground soaks'), pushes: cue('pushes on basement'), tons: cue('tons of pressure'),
    empty: cue('An empty basement'), crack: cue('walls crack'), lid: cue('floor lifts'), full: cue('His basement is full'),
    cancels: cue('cancels out'), arrives: cue('The flood arrives'), next: cue('Next door'), caves: cue('caves in'), mud: cue('mud pours'),
    house: cue('His house'), single: cue('Not a single crack'), drops: cue('when the river drops'), pump: cue("doesn't pump"),
    little: cue('Just a little'), never: cue('never pushed again'), end: cue('The guy who'), saved: cue('saved it'),
  };

  const cam = camTrack(camera, [
    { t: 0, p: [5.5, 21, 40], l: [5.5, -0.5, -14], fov: 40 },
    { t: T.notHim - 0.05, p: [5.5, 13, 33], l: [5.5, -0.5, -10], fov: 40 },
    { t: T.notHim, cut: 1, p: [H1 + 0.8, 2.4, 13], l: [H1 + 0.8, 1.2, -3] },
    { t: T.floods - 0.1, p: [H1 + 0.6, 1.8, 14.5], l: [H1 + 0.6, 0.6, -3] },
    { t: T.floods, cut: 1, p: [H1, 1.9, 19], l: [H1, 0.3, -3] },
    { t: T.laugh - 0.05, p: [H1, 1.5, 17], l: [H1, 0.2, -3] },
    { t: T.laugh, cut: 1, p: [H2 + 5.2, 2, 6.5], l: [H2 + 3.6, 1.3, -2] },
    { t: T.know - 0.05, p: [H2 + 4.8, 1.8, 5.5], l: [H2 + 3.6, 1.3, -2] },
    { t: T.know, cut: 1, p: [5.5, 4, 30], l: [5.5, -1.5, -3] },
    { t: T.pushes, p: [5.5, 0.7, 19], l: [5.5, -0.6, -3] },
    { t: T.empty - 0.05, p: [5.5, 0.5, 18], l: [5.5, -0.6, -3] },
    { t: T.empty, cut: 1, p: [H2, 1.3, 19], l: [H2, -0.3, -3] },
    { t: T.full - 0.05, p: [H2 - 0.3, 0.7, 16.5], l: [H2, -0.6, -3] },
    { t: T.full, cut: 1, p: [H1, 1.3, 19], l: [H1, -0.3, -3] },
    { t: T.arrives - 0.05, p: [H1 + 0.3, 0.7, 16.5], l: [H1, -0.5, -3] },
    { t: T.arrives, cut: 1, p: [5.5, 9, 34], l: [5.5, -1, -6] },
    { t: T.next - 0.05, p: [5.5, 7, 30], l: [5.5, -1, -5] },
    { t: T.next, cut: 1, p: [H2, 2.3, 19], l: [H2, 0.3, -3] },
    { t: T.house - 0.05, p: [H2 + 0.3, 1.5, 16.5], l: [H2, 0, -3] },
    { t: T.house, cut: 1, p: [H1, 2.5, 19], l: [H1, 0.7, -3] },
    { t: T.drops - 0.05, p: [H1, 2.1, 17.5], l: [H1, 0.5, -3] },
    { t: T.drops, cut: 1, p: [H1 + 1, 4.8, 24], l: [H1 + 0.5, 0.8, -4] },
    { t: T.end - 0.05, p: [H1 + 0.6, 2.3, 19], l: [H1 + 0.3, 0.3, -3] },
    { t: T.end, cut: 1, p: [5.5, 1.5, 30], l: [5.5, -0.3, -3] },
    { t: T.saved + 2, p: [5.5, 6, 42], l: [5.5, -0.5, -4] },
  ]);

  // sfx plan
  sfx('water_rise', 0, 0.35); sfx('pop', T.hose + 0.1); sfx('water_fill', T.floods, 0.8); sfx('laugh', T.laugh, 0.7);
  sfx('whoosh', T.know, 0.6); sfx('rumble', T.pushes, 0.6); sfx('crack', T.crack, 0.9); sfx('crack', T.lid + 0.1, 0.6);
  sfx('ding', T.cancels + 0.1, 0.7); sfx('water_rush', T.arrives, 0.9); sfx('collapse', T.caves, 1.0); sfx('mud', T.mud, 0.8);
  sfx('ding', T.single + 0.2, 0.7); sfx('pump', T.pump, 0.5); sfx('whoosh', T.end, 0.5); sfx('success', T.saved, 0.8);
  for (const t of [T.notHim, T.floods, T.laugh, T.empty, T.full, T.arrives, T.next, T.house, T.drops]) sfx('swish', t - 0.05, 0.35);

  const scr = (v) => toScreen(camera, v);
  let shake = 0;

  function update(t) {
    // river rises, then overtops
    const fl = lerp(-0.6, 0.55, eseg(t, T.arrives - 0.3, T.arrives + 1.6)) - lerp(0, 1.2, eseg(t, T.drops, T.drops + 3));
    river.position.y = lerp(-1.1, -0.45, seg(t, 0, T.arrives)) + Math.max(0, fl + 0.45) * 0.6;
    flood.visible = fl > -0.12;
    for (const p of fPieces) { const h = Math.max(0.02, fl + 0.12); p.scale.y = h; p.position.y = h / 2 - 0.12; }
    // soil gets wet
    const wet = eseg(t, T.soaks, T.pushes + 0.5);
    soilM.forEach((m, i) => m.color.setHex(soilCols[i][0]).lerp(new THREE.Color(soilCols[i][1]), clamp(wet * 1.6 - i * 0.35)));
    // sandbags
    bags.children.forEach(b => { const k = pop(t, 1.3 + b.userData.i * 0.22, 0.3); b.scale.setScalar(Math.max(0.001, k)); });
    // neighbor carries / stands
    walk(nb, t * 6, t < 3.6 ? 0.8 : 0); nb.position.z = t < 3.6 ? -2.6 + Math.sin(t * 2) * 0.2 : -2.6;
    // hero
    const grab = t > T.hose;
    coil.visible = !grab;
    hose.visible = grab && t < T.drops;
    pose(hero, { armL: [0, 0, grab ? -0.9 : 0], armR: [0, 0, 0] });
    if (t > T.house + 0.4 && t < T.drops) pose(hero, { armL: [0, 0, -2.8], armR: [0, 0, 0] });
    if (t > T.saved - 0.2) pose(hero, { armL: [0, 0, -2.9], armR: [0, 0, -2.9] });
    walk(hero, 0, 0); hero.position.y = (t > T.saved - 0.2) ? Math.abs(Math.sin((t - T.saved) * 7)) * 0.25 : 0;
    // inside water
    const wl = eseg(t, T.floods + 0.2, T.laugh + 1.5) * 2.75 * (1 - 0.33 * eseg(t, T.little, T.little + 0.6) - 0.33 * eseg(t, T.little + 1.0, T.little + 1.6) - 0.33 * eseg(t, T.never, T.never + 0.6));
    wIn.visible = wl > 0.02; wIn.scale.y = Math.max(0.01, wl); wIn.position.y = -BD + 0.3 + wl / 2;
    wIn.position.y += Math.sin(t * 3) * 0.01;
    stream.visible = t > T.floods + 0.1 && t < T.know; stream.scale.y = Math.max(0.05, 1.0 - wl * 0.3); stream.position.y = -2.1 - stream.scale.y / 2;
    pump.visible = t > T.pump - 0.2 && t < T.end; pump.scale.setScalar(Math.max(0.001, pop(t, T.pump - 0.2)));
    // pressure arrows
    const aOn = seg(t, T.pushes, T.pushes + 0.4) * (1 - seg(t, T.arrives - 0.3, T.arrives)) + seg(t, T.next, T.next + 0.3) * (1 - seg(t, T.house + 0.3, T.house + 0.6));
    const big = 1 + 0.45 * eseg(t, T.tons, T.tons + 0.5);
    P.forEach((g, i) => {
      const isN = g.userData.base.x > 5;
      let on = aOn; if (t > T.next - 0.2 && !isN) on = 0; if (g.userData.floor) on *= (t > T.lid - 0.3 && t < T.full) || (t > T.next && t < T.house) ? 1 : 0;
      const pulse = 1 + Math.sin(t * 9 + i) * 0.08;
      g.visible = on > 0.01; g.scale.setScalar(Math.max(0.001, on * big * pulse * (g.userData.floor ? 0.8 : 1)));
      const d = g.userData.dir; const push = Math.sin(t * 9 + i) * 0.08;
      g.position.set(g.userData.base.x + Math.cos(d) * push, g.userData.base.y + Math.sin(d) * push, 0.35);
    });
    const inOn = seg(t, T.full + 0.5, T.full + 0.9) * (1 - seg(t, T.arrives - 0.3, T.arrives));
    Pin.forEach((g, i) => { g.visible = inOn > 0.01; g.scale.setScalar(Math.max(0.001, inOn * (1.1 + Math.sin(t * 9 + i) * 0.08))); });
    // neighbor damage
    const crackK = seg(t, T.crack, T.crack + 0.5) + seg(t, T.caves, T.caves + 0.5);
    cracks.children.forEach(m => { const k = clamp(crackK * 3 - m.userData.i * 0.35); m.visible = k > 0; m.scale.x = Math.max(0.001, k); });
    const lift = eseg(t, T.lid, T.lid + 0.6) * 0.35 + eseg(t, T.caves, T.caves + 0.6) * 0.5;
    N.B.floor.position.y = -BD + 0.15 + lift * 0.6; N.B.floor.rotation.z = lift * 0.12;
    N.B.rPivot.rotation.z = eseg(t, T.crack, T.crack + 0.4) * 0.05 + eseg(t, T.caves, T.caves + 0.45) * 0.55;
    N.B.lPivot.rotation.z = -eseg(t, T.crack, T.crack + 0.4) * 0.04;
    const ml = eseg(t, T.mud - 0.2, T.mud + 1.4) * 2.0;
    mud.visible = ml > 0.02; mud.scale.y = Math.max(0.01, ml); mud.position.y = -BD + 0.3 + ml / 2;
    mudChunks.visible = t > T.caves;
    mudChunks.children.forEach((m, i) => { const k = seg(t, T.caves + i * 0.05, T.caves + 1.2 + i * 0.05); m.position.x = 2.4 - k * (1.5 + (i % 4) * 0.5); m.position.y = Math.max(-BD + 0.5, -0.6 - k * k * 3 * m.userData.v); });
    // neighbors pose
    const lg = t > T.laugh && t < T.know + 0.5;
    pose(nb, { armL: [0, 0, lg ? -0.6 : 0], armR: [0, 0, lg ? -0.4 : 0], body: [0, 0, lg ? Math.sin(t * 22) * 0.06 - 0.1 : 0] });
    pose(nb2, { armL: [0, 0, t > T.caves ? -2.9 : 0], armR: [0, 0, t > T.caves ? -2.9 : 0] });
    // lights
    A.lamp.material = mat(0xfff3c4, { emissive: 0xffe8a0, emissiveIntensity: 0.8 });
    // shake
    shake = (t > T.caves && t < T.caves + 0.8) ? (1 - seg(t, T.caves, T.caves + 0.8)) * 0.18 : (t > T.crack && t < T.crack + 0.4 ? 0.06 : 0);
    cam(t);
    if (shake) { camera.position.x += Math.sin(t * 90) * shake; camera.position.y += Math.cos(t * 77) * shake; }
    renderer.render(scene, camera);
  }

  function overlay(g, t) {
    // "?" over hero at "Not him"
    if (t > T.notHim && t < T.hose + 0.2) { const s = scr(new THREE.Vector3(H1 + 1.9, 2.7, -2)); ov.bubble(g, s.x, s.y, pop(t, T.notHim + 0.15), '?', ov.COL.blue); }
    // HA HA
    if (t > T.laugh && t < T.know) { ov.floatText(g, 300, 900 + Math.sin(t * 20) * 10, 'HA HA', pop(t, T.laugh + 0.1), ov.COL.yellow, 110, -0.18); ov.floatText(g, 790, 760 + Math.cos(t * 18) * 10, 'HA!', pop(t, T.laugh + 0.4), ov.COL.yellow, 90, 0.15); }
    // labels during pressure
    if (t > T.pushes && t < T.empty) ov.pill(g, 'SOIL + WATER', 540, 1500, pop(t, T.pushes + 0.2), '#ff3b30', '#fff', 58);
    if (t > T.empty && t < T.full) { ov.pill(g, 'EMPTY', 540, 1520, pop(t, T.empty + 0.1), '#fff', '#111', 64); }
    if (t > T.crack && t < T.full) { const s = scr(new THREE.Vector3(H2 + 2.2, -0.4, 0)); ov.bubble(g, s.x, s.y, pop(t, T.crack + 0.1), '!', ov.COL.red, 52); }
    if (t > T.full && t < T.arrives) {
      ov.pill(g, 'FULL OF WATER', 540, 1520, pop(t, T.full + 0.2), '#2f8cff', '#fff', 58);
      if (t > T.cancels) { ov.pill(g, 'PRESSURE  =  PRESSURE', 540, 1660, pop(t, T.cancels), '#ffd21f', '#111', 50); }
    }
    if (t > T.next && t < T.house) { const s = scr(new THREE.Vector3(H2 - 1.2, 3.3, -2.8)); ov.bubble(g, s.x, s.y, pop(t, T.caves), '!', ov.COL.red, 50); }
    if (t > T.single && t < T.drops) { ov.bubble(g, 540, 1500, pop(t, T.single + 0.1), 'check', ov.COL.green, 90); }
    if (t > T.little && t < T.end) {
      const d = t < T.little + 1.0 ? 'DAY 1' : t < T.never ? 'DAY 2' : 'DAY 3';
      ov.pill(g, d, 540, 1560, pop(t, T.little), '#fff', '#111', 64);
    }
    if (t > T.end) {
      const a = scr(new THREE.Vector3(H1, 5.8, -3)), b = scr(new THREE.Vector3(H2, 5.8, -3));
      ov.bubble(g, a.x, a.y, pop(t, T.end + 0.4), 'check', ov.COL.green, 70); ov.bubble(g, b.x, b.y, pop(t, T.end + 0.8), 'x', ov.COL.red, 70);
    }
    ov.flash(g, t, T.caves, 0.2);
  }

  return {
    update, overlay,
    keywords: { river: ov.COL.blue, floods: ov.COL.blue, flood: ov.COL.blue, floodwater: ov.COL.blue, water: ov.COL.blue, laugh: ov.COL.yellow, pressure: ov.COL.red, crack: ov.COL.red, cancels: ov.COL.green, mud: ov.COL.orange, saved: ov.COL.green, empty: ov.COL.yellow, lid: ov.COL.yellow, caves: ov.COL.red, never: ov.COL.green, tons: ov.COL.red, hose: ov.COL.green, basement: ov.COL.yellow, basements: ov.COL.yellow },
  };
}
