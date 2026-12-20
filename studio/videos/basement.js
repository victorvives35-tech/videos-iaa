// "He flooded his own basement before the river did" — v2
export default async function ({ core, ov, cue, sfx, words }) {
  const { THREE, W, H, setup, box, block, cyl, group, mat, C, tree, bush, person, walk, pose, camTrack, toScreen, seg, eseg, ease, easeOut, easeIn, pop, lerp, clamp, rng, WaterVolume, makeRain, cloud, particles } = core;
  const { renderer, scene, camera, sunLight, hemi } = setup({ sun: [14, 26, 16], shadowSize: 34, canvasSky: true });
  const camB = camera.clone();

  const H1 = 0, H2 = 11, HW = 3, HD = 6, BD = 3.3, cx = 5.5;

  // ---------------- timing (narration cues) ----------------
  const T = {
    crushed: cue('One basement'), survived: cue('and the other'), because: cue('because its owner'), rewind: cue("Let's rewind"),
    story: cue('The river is rising'), notHim: cue('Not him'), hose: cue('grabs a hose'), floods: cue('floods his own'),
    laugh: cue('The neighbors laugh'), know: cue("But here's what"), soaks: cue('When the ground soaks'), pushes: cue('pushes on basement'),
    tons: cue('tons of pressure'), empty: cue('An empty basement'), crack: cue('walls crack'), lid: cue('floor lifts'), full: cue('His basement is full'),
    cancels: cue('cancels out'), arrives: cue('The flood arrives'), next: cue('Next door'), caves: cue('caves in'), mud: cue('mud pours'),
    house: cue('His house'), single: cue('Not a single crack'), drops: cue('when the river drops'), pump: cue("doesn't pump"),
    little: cue('Just a little'), end: cue('Sometimes'), crazy: cue('completely crazy'),
  };
  const lastWord = words[words.length - 1].e;
  const CARD = lastWord + 0.5, DUR = CARD + 3.6;

  // story-state time: the hook shows the future, the rewind scrubs back to the start
  const hookEnd = T.mud + 0.9 + (T.rewind - T.survived) * 0.4;
  function stOf(t) {
    if (t < T.crushed) return lerp(T.arrives + 0.6, T.arrives + 1.9, seg(t, 0, T.crushed));
    if (t < T.survived) return lerp(T.caves - 0.3, T.mud + 0.9, seg(t, T.crushed, T.survived));
    if (t < T.rewind) return T.mud + 0.9 + (t - T.survived) * 0.4;
    if (t < T.story) return lerp(hookEnd, T.story, ease(seg(t, T.rewind + 0.15, T.story - 0.1)));
    return t;
  }

  // ---------------- soil ----------------
  const soilCols = [[0x8a5a3a, 0x4d3426], [0x734a2f, 0x3f2a20], [0x5c3925, 0x3b281e]];
  const soilM = soilCols.map(c => new THREE.MeshStandardMaterial({ color: c[0], roughness: 0.95, flatShading: true }));
  const grassM = mat(C.grass);
  const bands = [[-1.2, 0, 0], [-BD, -1.2, 1]];
  const xr = [[-60, H1 - HW], [H1 + HW, H2 - HW], [H2 + HW, 70]];
  const sb = (x0, x1, y0, y1, z0, z1, m) => box(scene, x1 - x0, y1 - y0, z1 - z0, m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, { cast: false });
  for (const [x0, x1] of xr) for (const [y0, y1, bi] of bands) sb(x0, x1, y0, y1 - 0.15, -40, 0, soilM[bi]);
  for (const c of [H1, H2]) for (const [y0, y1, bi] of bands) sb(c - HW, c + HW, y0, y1 - 0.15, -40, -HD, soilM[bi]);
  sb(-60, 70, -40, -BD, -40, 0, soilM[2]);
  for (const [x0, x1] of xr) sb(x0, x1, -0.15, 0, -40, 0, grassM);
  for (const c of [H1, H2]) sb(c - HW, c + HW, -0.15, 0, -40, -HD, grassM);
  { const r = rng(3); for (let i = 0; i < 90; i++) { const s = 0.1 + r() * 0.22; const x = -14 + r() * 40; if (Math.abs(x - H1) < HW + 0.2 || Math.abs(x - H2) < HW + 0.2) continue; const m = box(scene, s, s * 0.7, 0.06, r() > 0.5 ? 0x9b948c : 0x6e655c, x, -0.4 - r() * 9, 0.02, { cast: false }); m.rotation.z = r() * 3; } }
  const satM = new THREE.MeshBasicMaterial({ color: 0x3f8fe0, transparent: true, opacity: 0.3, depthWrite: false });
  const sat = []; for (const [x0, x1] of [[-14, H1 - HW], [H1 + HW, H2 - HW], [H2 + HW, 26]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 1), satM); m.position.set((x0 + x1) / 2, 0, 0.035); scene.add(m); sat.push(m); }
  const drops = particles(scene, 40, 0x6fb6ff, 0.09, 21);

  // ---------------- background ----------------
  const river = new WaterVolume(scene, { color: 0x3c8fd6, opacity: 0.9, segX: 40, segZ: 8, amp: 0.12, freq: 0.9, speed: 2.5 });
  box(scene, 140, 1.8, 2, C.soil, 5, -0.9, -27.6, { cast: false });
  { const r = rng(11); for (let i = 0; i < 26; i++) tree(scene, -22 + i * 1.9 + r(), -21 - r() * 4, 0.9 + r() * 0.6); }
  for (let i = 0; i < 4; i++) { const g = group(scene, -18 + i * 13.5 + (i > 1 ? 9 : 0), 0, -15); block(g, 4, 2.4, 4, 0xe9dcc4, 0, 0, 0); block(g, 4.6, 0.5, 4.6, C.roofRed, 0, 2.4, 0); }
  for (const x of [-6.5, 4.4, 6.6, 16.8]) bush(scene, x, -3, 1.4);
  const clouds = []; { const r = rng(8); for (let i = 0; i < 9; i++) clouds.push(cloud(scene, -25 + i * 7 + r() * 3, 14 + r() * 5, -30 - r() * 12, 1.4 + r())); }
  const rain = makeRain(scene, { n: 900, x: [-16, 28], y: [-3, 20], z: [-22, 8] });

  // ---------------- houses ----------------
  function house(hx, { wall = C.wall, roof = C.roofRed } = {}) {
    const Hh = group(scene, hx, 0, 0), t = 0.25, B = {};
    B.floor = block(Hh, 2 * HW, 0.3, HD, 0xa9a59c, 0, -BD, -HD / 2);
    block(Hh, 2 * HW, BD, t, 0xcfcac0, 0, -BD, -HD + t / 2);
    B.wallM = new THREE.MeshStandardMaterial({ color: 0xb9b6ae, roughness: 0.9, flatShading: true });
    B.lPivot = group(Hh, -HW + t / 2, -BD + 0.3, 0); block(B.lPivot, t, BD - 0.3, HD, B.wallM, 0, 0, -HD / 2);
    B.rPivot = group(Hh, HW - t / 2, -BD + 0.3, 0); block(B.rPivot, t, BD - 0.3, HD, B.wallM, 0, 0, -HD / 2);
    for (let i = 0; i < 9; i++) block(Hh, 0.36, 0.34 * (i + 1), 1.1, C.wood, 1.0 + i * 0.18, -BD + 0.3, -HD + 1.0);
    B.props = group(Hh);
    block(B.props, 0.8, 1.0, 0.8, 0xf2f2f2, -1.9, -BD + 0.3, -HD + 0.8); box(B.props, 0.5, 0.5, 0.02, 0x7a8a99, -1.9, -BD + 0.85, -HD + 1.21);
    block(B.props, 0.7, 1.4, 0.7, 0xe0e0e0, -0.9, -BD + 0.3, -HD + 0.7);
    for (const [x, z, s] of [[-2.1, -2.0, 0.6], [-1.5, -2.3, 0.45], [-2.2, -2.8, 0.5]]) block(B.props, s, s, s, 0xc79a62, x, -BD + 0.3, z);
    box(Hh, 0.3, 0.08, 0.3, mat(0xfff3c4, { emissive: 0xffe8a0, emissiveIntensity: 0.8 }), -0.5, -0.2, -3, { cast: false });
    block(Hh, 2 * HW, 0.18, HD, 0xc89863, 0, -0.18, -HD / 2);
    block(Hh, 2 * HW, 2.9, t, wall, 0, 0, -HD + t / 2);
    block(Hh, t, 2.9, HD, wall, -HW + t / 2, 0, -HD / 2); block(Hh, t, 2.9, HD, wall, HW - t / 2, 0, -HD / 2);
    box(Hh, 1.2, 1.0, 0.05, 0xbfe3ff, -1.3, 1.6, -HD + 0.27); box(Hh, 1.3, 1.1, 0.04, 0xffffff, -1.3, 1.6, -HD + 0.26);
    block(Hh, 1.8, 0.45, 0.8, 0x4f7ac9, -1.4, 0, -HD + 0.7); block(Hh, 1.8, 0.5, 0.25, 0x4f7ac9, -1.4, 0.45, -HD + 0.38);
    block(Hh, 0.9, 0.5, 0.6, 0x8b5e3c, -1.4, 0, -3.2);
    block(Hh, 2 * HW, 0.15, HD, 0xf6efe3, 0, 2.9, -HD / 2);
    const rg = group(Hh, 0, 3.05, -HD / 2);
    for (const s of [-1, 1]) { const r = box(rg, 3.9, 0.28, HD + 0.6, roof, s * 1.6, 1.0, 0); r.rotation.z = -s * 0.56; }
    const gable = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-HW, 0), new THREE.Vector2(HW, 0), new THREE.Vector2(0, 1.95)])), mat(0xe4d6bf, { side: THREE.DoubleSide }));
    gable.position.set(0, 3.05, -HD + 0.01); Hh.add(gable);
    return { H: Hh, B };
  }
  const A = house(H1), N = house(H2, { wall: 0xe8d9c9, roof: 0x3e6fb0 });

  const cracks = group(scene, H2, 0, -HD + 0.27);
  { const segs = [[-1.2, -0.6, 0.0, -1.4], [0.0, -1.4, 0.6, -2.1], [0.6, -2.1, 1.3, -2.6], [0.0, -1.4, -0.7, -2.2], [1.6, -0.4, 1.1, -1.3], [1.1, -1.3, 1.7, -2.0], [-2.2, -1.8, -1.5, -2.9], [-0.7, -2.2, -1.2, -2.8], [1.3, -2.6, 2.4, -2.9]];
    segs.forEach(([x1, y1, x2, y2], i) => { const l = Math.hypot(x2 - x1, y2 - y1); const m = box(cracks, l, 0.08, 0.03, 0x2b2622, (x1 + x2) / 2, (y1 + y2) / 2, 0, { cast: false }); m.rotation.z = Math.atan2(y2 - y1, x2 - x1); m.userData.i = i; }); }

  // ---------------- water / particles ----------------
  const wIn = new WaterVolume(scene, { color: 0x46a8ef, opacity: 0.6, segX: 28, segZ: 18, amp: 0.035, freq: 2.2, speed: 2.4 });
  const mud = new WaterVolume(scene, { color: 0x6b4a2c, opacity: 0.95, segX: 24, segZ: 16, amp: 0.09, freq: 2.0, speed: 3.2 });
  const debris = particles(scene, 34, 0x5a3b24, 0.28, 12);
  const dust = particles(scene, 40, 0xc9bca8, 0.16, 13);
  const splash = particles(scene, 26, 0xbfe6ff, 0.08, 14);
  const foam = particles(scene, 30, 0xffffff, 0.22, 15);
  const fM = { color: 0x4a9fe0, opacity: 0.78, amp: 0.07, freq: 1.2, speed: 2.6 };
  const floodP = [...xr.map(([x0, x1]) => ({ v: new WaterVolume(scene, { ...fM, segX: 40, segZ: 20 }), x0: Math.max(x0, -20), x1: Math.min(x1, 30), z0: -26, z1: 0 })),
    ...[H1, H2].map(c => ({ v: new WaterVolume(scene, { ...fM, segX: 8, segZ: 16 }), x0: c - HW, x1: c + HW, z0: -26, z1: -HD }))];

  const hoseCurve = new THREE.CatmullRomCurve3([[2.45, 0.12, -1.25], [2.2, 0.6, -1.6], [1.75, 1.15, -2.05], [1.3, 0.6, -2.8], [0.6, -0.4, -3.2], [-0.1, -1.6, -3.4], [-0.4, -2.0, -3.3]].map(p => new THREE.Vector3(p[0] + H1, p[1], p[2])));
  const hoseGeo = new THREE.TubeGeometry(hoseCurve, 80, 0.07, 8); const hose = new THREE.Mesh(hoseGeo, mat(0x2f9a3e)); hose.castShadow = true; scene.add(hose);
  const hoseIdx = hoseGeo.index.count;
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 8, 20), mat(0x2f9a3e)); coil.rotation.x = Math.PI / 2; coil.position.set(H1 + 2.4, 0.1, -1.2); scene.add(coil);
  const stream = cyl(scene, 0.07, 0.12, 1, new THREE.MeshStandardMaterial({ color: 0xa8dcff, transparent: true, opacity: 0.85, roughness: 0.1 }), H1 - 0.45, -2.5, -3.3, 8, { cast: false });
  const mug = box(scene, 0.14, 0.18, 0.14, 0xffffff, 0, 0, 0);

  // ---------------- pressure arrows ----------------
  function arrow3(color, len = 1.1) {
    const g = new THREE.Group(), m = mat(color, { emissive: color, emissiveIntensity: 0.3 });
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, len, 10), m); s.rotation.z = -Math.PI / 2; s.position.x = -len / 2; g.add(s);
    const h = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.55, 12), m); h.rotation.z = -Math.PI / 2; h.position.x = 0.25; g.add(h); scene.add(g); return g;
  }
  const P = []; let ai = 0;
  const mk = (x, y, dir, fl = 0) => { const g = arrow3(0xff3b30, fl ? 0.9 : 1.1); g.position.set(x, y, 0.35); g.rotation.z = dir; Object.assign(g.userData, { base: g.position.clone(), dir, floor: fl, i: ai++ }); P.push(g); };
  for (const c of [H1, H2]) for (const y of [-1.0, -2.3]) { mk(c - HW - 0.45, y, 0); mk(c + HW + 0.45, y, Math.PI); }
  for (const c of [H1, H2]) for (const x of [-1.6, 1.6]) mk(c + x, -BD - 0.45, Math.PI / 2, 1);
  const Pin = [];
  for (const y of [-1.0, -2.3]) for (const s of [-1, 1]) { const g = arrow3(0x2f8cff, 0.9); g.position.set(H1 + s * (HW - 0.55), y, 0.35); g.rotation.z = s < 0 ? Math.PI : 0; Pin.push(g); }

  const pump = group(scene, H1 + 0.6, 0, -1.2); block(pump, 0.6, 0.5, 0.5, 0xd8402f, 0, 0, 0); cyl(pump, 0.05, 0.05, 3.0, 0x333333, -0.2, -1.4, 0, 6);
  const bags = group(scene, H2 + HW + 0.6, 0, -1.5);
  { let i = 0; for (let row = 0; row < 3; row++) for (let k = 0; k < 4 - row; k++) { const b = box(bags, 0.6, 0.3, 0.9, 0xc9b07a, 0, 0.15 + row * 0.3, (k - (3 - row) / 2) * 0.62); b.userData.i = i++; } }
  const carried = box(scene, 0.55, 0.28, 0.8, 0xc9b07a, 0, 0, 0);
  const rainbow = group(scene, cx, -2, -24);
  [0xff4d4d, 0xffa53d, 0xffe14d, 0x5fd35f, 0x4da6ff, 0x8a5cff].forEach((c, i) => rainbow.add(new THREE.Mesh(new THREE.TorusGeometry(16 - i * 0.7, 0.36, 6, 48, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0 }))));

  // ---------------- characters ----------------
  const hero = person(scene, { shirt: 0x17a39a, pants: 0x2a3550, vest: 0xffd21f, hat: 0xff7a1a });
  const nb = person(scene, { shirt: 0x6fbf4a, pants: 0x3d3d48, vest: null, hat: null, hair: 0x5a3a22 });
  const nb2 = person(scene, { shirt: 0xd9534f, pants: 0x34405e, vest: null, hat: null, hair: 0x2b1d14, x: H2 - 1.2, y: 0, z: -2.8, s: 0.95 }); nb2.rotation.y = -Math.PI / 2;

  // ---------------- cameras ----------------
  const cam = camTrack(camera, [
    { t: T.crushed, p: [H2 + 1.2, -0.4, 11], l: [H2 + 0.6, -1.8, -3], fov: 42 },
    { t: T.survived - 0.05, p: [H2 + 0.2, -1.0, 8.5], l: [H2 + 0.6, -1.9, -3], fov: 36 },
    { t: T.survived, cut: 1, p: [H1 - 2.2, -0.6, 10.5], l: [H1, -1.6, -3], fov: 40 },
    { t: T.because - 0.05, p: [H1 + 1.6, -1.0, 10], l: [H1, -1.6, -3], fov: 40 },
    { t: T.because, cut: 1, p: [H1 + 0.4, 1.9, 6.2], l: [H1 + 1.8, 1.7, -2], fov: 36 },
    { t: T.rewind, p: [H1 + 0.8, 1.9, 5.0], l: [H1 + 1.8, 1.8, -2], fov: 34 },
    { t: T.story - 0.1, p: [cx, 20, 40], l: [cx, -0.5, -14], fov: 40 },
    { t: T.notHim - 0.1, p: [cx - 1, 11, 31], l: [cx - 1, -0.5, -9], fov: 40 },
    { t: T.notHim, cut: 1, p: [H1 + 3.4, 2.1, 9], l: [H1 + 1.7, 1.5, -2], fov: 40 },
    { t: T.hose - 0.05, p: [H1 + 2.6, 2.0, 7.4], l: [H1 + 1.7, 1.4, -2], fov: 38 },
    { t: T.hose, cut: 1, p: [H1 + 3.4, 0.6, 3.4], l: [H1 + 2.2, 0.5, -1.6], fov: 40 },
    { t: T.floods, p: [H1 + 2.6, 1.2, 6], l: [H1 + 1.6, 0.4, -2.4], fov: 40 },
    { t: T.floods + 1.2, p: [H1 + 0.5, -0.5, 10], l: [H1, -1.9, -3], fov: 40 },
    { t: T.laugh - 0.05, p: [H1 - 0.5, 0.3, 14.5], l: [H1, -1.3, -3], fov: 40 },
    { t: T.laugh, cut: 1, p: [H2 + 5.6, 0.9, 6.2], l: [H2 + 3.4, 1.7, -2], fov: 40 },
    { t: T.know - 0.05, p: [H2 + 4.6, 1.0, 5.6], l: [H2 + 3.4, 1.6, -2], fov: 38 },
    { t: T.know, cut: 1, p: [cx, 1.4, 9], l: [cx, 0.2, -3], fov: 40 },
    { t: T.soaks, p: [cx, -0.6, 15], l: [cx, -1.6, -3], fov: 40 },
    { t: T.pushes, p: [cx, -0.8, 17], l: [cx, -1.7, -3], fov: 42 },
    { t: T.tons, p: [cx, -1.2, 14.5], l: [cx, -1.8, -3], fov: 38 },
    { t: T.empty - 0.05, p: [cx, -1.3, 14], l: [cx, -1.8, -3], fov: 38 },
    { t: T.empty, cut: 1, p: [H2 - 2, 0.6, 18], l: [H2, -1.3, -3], fov: 40 },
    { t: T.crack - 0.05, p: [H2 - 0.5, 0.2, 16.5], l: [H2, -1.5, -3], fov: 40 },
    { t: T.crack, cut: 1, p: [H2 + 0.4, -1.2, 4.5], l: [H2 + 0.3, -1.8, -5.7], fov: 40 },
    { t: T.lid - 0.05, p: [H2 + 0.2, -1.4, 3.6], l: [H2 + 0.3, -1.9, -5.7], fov: 38 },
    { t: T.lid, cut: 1, p: [H2 - 1.5, -2.6, 9], l: [H2, -2.8, -3], fov: 42 },
    { t: T.full - 0.05, p: [H2 + 1.2, -2.4, 8], l: [H2, -2.6, -3], fov: 40 },
    { t: T.arrives, cut: 1, p: [cx, 13, 36], l: [cx, -0.5, -8], fov: 40 },
    { t: T.next - 0.05, p: [cx + 3, 8, 29], l: [cx + 2, -0.5, -5], fov: 40 },
    { t: T.next, cut: 1, p: [H2, 1.2, 19.5], l: [H2, -0.9, -3], fov: 40 },
    { t: T.house - 0.05, p: [H2 + 0.6, 0.0, 15.5], l: [H2, -1.4, -3], fov: 38 },
    { t: T.house, cut: 1, p: [H1 + 3, 0.4, 13], l: [H1, -1.2, -3], fov: 40 },
    { t: T.drops - 0.05, p: [H1 - 1.5, 0.0, 12.5], l: [H1, -1.3, -3], fov: 38 },
    { t: T.drops, cut: 1, p: [H1 + 1, 4.5, 26], l: [H1 + 1, -0.3, -5], fov: 40 },
    { t: T.little, p: [H1 + 0.6, 1.8, 19], l: [H1 + 0.4, -0.7, -3], fov: 40 },
    { t: T.end - 0.05, p: [H1 + 0.2, 1.4, 17.5], l: [H1 + 0.2, -0.8, -3], fov: 40 },
    { t: T.end, cut: 1, p: [cx, 0.8, 20], l: [cx, 0.4, -3], fov: 40 },
    { t: DUR, p: [cx, 7, 44], l: [cx, 0.5, -6], fov: 40 },
  ]);
  const splitOn = t => t < T.crushed || (t >= T.full && t < T.arrives);
  function splitCams(t) {
    if (t < T.crushed) {
      const k = ease(seg(t, 0, T.crushed));
      camera.position.set(H2 + lerp(1.2, 0.2, k), lerp(1.0, 0.3, k), lerp(17, 13.2, k)); camera.lookAt(H2, -0.9, -3);
      camB.position.set(H1 - lerp(1.2, 0.2, k), lerp(1.0, 0.3, k), lerp(17, 13.2, k)); camB.lookAt(H1, -0.9, -3);
    } else {
      const k = ease(seg(t, T.full, T.arrives));
      camera.position.set(H2 + lerp(-0.8, 0.8, k), lerp(-0.2, -0.6, k), lerp(16, 13.8, k)); camera.lookAt(H2, -1.6, -3);
      camB.position.set(H1 + lerp(0.8, -0.8, k), lerp(-0.2, -0.6, k), lerp(16, 13.8, k)); camB.lookAt(H1, -1.6, -3);
    }
    for (const c of [camera, camB]) { c.fov = 34; c.aspect = W / (H / 2); c.updateProjectionMatrix(); }
  }

  // ---------------- sound design ----------------
  const S = sfx;
  S('rain', 0, 0.35); S('thunder', 0.05, 0.6); S('crack', T.crushed + 0.35, 0.9); S('collapse', T.crushed + 0.5, 0.9); S('debris', T.crushed + 0.7, 0.6);
  S('splash', T.survived + 0.1, 0.4); S('whoosh', T.survived - 0.08, 0.5); S('swish', T.because - 0.05, 0.4); S('rewind', T.rewind + 0.1, 0.8);
  S('water_rise', T.story, 0.35); S('rain', T.story + 1, 0.12);
  [0, 1, 2, 3].forEach(i => S('bag', T.story + (T.notHim - T.story) * (i + 0.5) / 4, 0.6));
  S('swish', T.notHim - 0.05, 0.35); S('sip', T.notHim + 0.5, 0.6); S('pop', T.hose + 0.15, 0.7); S('water_fill', T.floods, 0.8); S('splash', T.floods + 0.4, 0.5);
  S('whoosh', T.laugh - 0.08, 0.4); S('laugh', T.laugh + 0.05, 0.7); S('whoosh', T.know - 0.08, 0.6); S('water_rise', T.soaks, 0.35);
  [0, 1, 2, 3].forEach(i => S('thud', T.pushes + 0.1 + i * 0.22, 0.35)); S('stress', T.tons, 0.6); S('rumble', T.empty, 0.4);
  S('crack', T.crack, 0.9); S('stress', T.lid, 0.6); S('crack', T.lid + 0.3, 0.5); S('swish', T.full - 0.05, 0.4); S('ding', T.cancels + 0.1, 0.8);
  S('thunder', T.arrives - 0.1, 0.8); S('wave', T.arrives + 0.1, 0.9); S('rain', T.arrives, 0.3);
  S('swish', T.next - 0.05, 0.4); S('crack', T.caves - 0.15, 0.8); S('collapse', T.caves, 1.0); S('debris', T.caves + 0.2, 0.8); S('mud', T.mud, 0.8);
  S('whoosh', T.house - 0.08, 0.5); S('ding', T.single + 0.15, 0.8); S('swish', T.drops - 0.05, 0.4); S('pump', T.pump, 0.45); S('tick', T.little, 0.5);
  S('birds', T.end - 0.5, 0.5); S('whoosh', T.end - 0.08, 0.4); S('success', T.crazy + 0.3, 0.7); S('pop', CARD + 0.1, 0.6); S('pop', CARD + 0.85, 0.5); S('pop', CARD + 1.4, 0.5);

  const transitions = [
    { t: T.crushed, type: 'zoom' }, { t: T.survived, type: 'whip', dir: -1 }, { t: T.because, type: 'whip' },
    { t: T.notHim, type: 'whip' }, { t: T.hose, type: 'zoom' }, { t: T.laugh, type: 'whip' }, { t: T.know, type: 'zoom' }, { t: T.empty, type: 'whip' },
    { t: T.crack, type: 'zoom' }, { t: T.lid, type: 'whip', dir: -1 }, { t: T.full, type: 'dip', d: 0.12 }, { t: T.arrives, type: 'dip', d: 0.12 }, { t: T.next, type: 'whip' },
    { t: T.house, type: 'whip', dir: -1 }, { t: T.drops, type: 'zoom' }, { t: T.end, type: 'dip', d: 0.18 },
  ];

  // ---------------- environment ----------------
  const stormOf = st => clamp(seg(st, T.story, T.laugh) * 0.55 + seg(st, T.soaks, T.arrives) * 0.25 + seg(st, T.arrives - 0.5, T.arrives) * 0.2 - seg(st, T.drops, T.little) * 0.9);
  const nightOf = t => (t > T.little - 0.2 && t < T.end) ? Math.pow(Math.sin(clamp((t - T.little + 0.2) / (T.end - T.little + 0.2)) * Math.PI * 3), 2) : 0;
  const mix = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
  const stepK = (t, a) => eseg(t, a, a + 0.5);
  const backOutS = k => { const c1 = 1.70158, c3 = c1 + 1; return k <= 0 ? 0 : 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const scr = (v, c = camera) => toScreen(c, v);
  let storm = 0, night = 0;
  const L3 = (T.end - T.little) / 3;

  function update(t) {
    const st = stOf(t);
    storm = stormOf(st); night = nightOf(t);
    sunLight.intensity = lerp(2.4, 0.9, storm) * (1 - 0.75 * night); hemi.intensity = lerp(1.25, 0.85, storm) * (1 - 0.6 * night);
    sunLight.color.setHex(night > 0.3 ? 0xffb070 : 0xfff1dc);
    clouds.forEach((c, i) => { c.position.x = -25 + i * 7 + Math.sin(i) * 3 + t * 0.25; c.userData.mat.color.set(mix(0xffffff, 0x7b8796, storm)); c.position.y = lerp(17, 11, storm) + Math.sin(i * 2) * 2; });
    rain.update(t, clamp(storm * 1.4 - 0.2));
    // river + flood
    const fl = lerp(-0.6, 0.55, eseg(st, T.arrives - 0.3, T.arrives + 1.6)) - lerp(0, 1.25, eseg(st, T.drops, T.drops + 3.5));
    const front = lerp(30, -21, easeOut(seg(st, T.arrives - 0.2, T.arrives + 1.8)));
    const rl = lerp(-1.1, -0.4, seg(st, T.story, T.arrives)) + Math.max(0, fl + 0.45) * 0.5 - (st > T.drops ? 0.5 * eseg(st, T.drops, T.drops + 3) : 0);
    river.setBox(-60, 70, -1.8, rl, -44, -28.6); river.update(t, 1 + storm);
    for (const f of floodP) { const xa = Math.max(f.x0, front); f.v.setBox(xa, f.x1, -0.15, (xa < f.x1 && fl > -0.1) ? fl : -0.15, f.z0, f.z1); f.v.update(t, 1.5 + storm); }
    foam.mesh.visible = st > T.arrives - 0.2 && st < T.arrives + 1.9 && fl > -0.1;
    if (foam.mesh.visible) foam.burst((t * 0.7) % 1, new THREE.Vector3(front, Math.max(0, fl) + 0.1, -6), { spread: 1.2, up: 1.5, g: 4, life: 0.8, loop: true });
    // soil saturation
    const wet = eseg(st, T.soaks, T.pushes + 0.8) - eseg(t, T.end, T.end + 2) * 0.5;
    soilM.forEach((m, i) => m.color.setHex(soilCols[i][0]).lerp(new THREE.Color(soilCols[i][1]), clamp(wet * 1.6 - i * 0.35)));
    const satH = Math.max(0.001, wet * (BD + 1.2));
    sat.forEach(m => { m.visible = wet > 0.01; m.scale.y = satH; m.position.y = -satH / 2; });
    drops.mesh.visible = st > T.soaks && st < T.empty;
    if (drops.mesh.visible) drops.burst((t * 0.5) % 1, new THREE.Vector3(cx, -0.1, 0.06), { spread: 1.6, up: 0, g: 3.0, life: 1.0, loop: true });
    // sandbags + neighbor
    const trip = st > T.story && st < T.notHim ? seg(st, T.story, T.notHim) * 4 : (st >= T.notHim ? 4 : 0);
    bags.children.forEach(b => b.scale.setScalar(Math.max(0.001, backOutS(clamp((trip - b.userData.i * 0.4) * 3)))));
    if (st > T.story && st < T.notHim) {
      const ph = trip % 1, go = ph < 0.5, kx = go ? ph * 2 : (1 - ph) * 2;
      nb.position.set(lerp(H2 + HW + 4.5, H2 + HW + 1.4, ease(kx)), 0, -2.0); nb.rotation.y = go ? Math.PI : 0; walk(nb, t * 10, 1);
      carried.visible = go; carried.position.set(nb.position.x - 0.45, 1.35, -2.0); pose(nb, { armL: [0, 0, go ? -1.3 : 0], armR: [0, 0, go ? -1.3 : 0] });
    } else {
      carried.visible = false; nb.position.set(H2 + HW + 1.6, 0, -2.6); nb.rotation.y = -Math.PI / 2.6; walk(nb, 0, 0);
      const lg = st > T.laugh && st < T.know + 0.5;
      pose(nb, { armL: [0, 0, lg ? -1.5 : 0], armR: [0, 0, lg ? -0.3 : 0], body: [0, 0, lg ? Math.sin(t * 22) * 0.07 - 0.12 : 0] });
      if (t > T.end) { nb.position.set(H2 - 1.6, 0, -2.4); nb.rotation.y = -Math.PI / 2; pose(nb, { armR: [-0.4, 0, -2.4], head: [0, 0, Math.sin(t * 3) * 0.15] }); }
    }
    // hero
    const grab = st > T.hose + 0.15;
    coil.visible = !grab; hose.visible = grab && st < T.drops;
    hoseGeo.setDrawRange(0, Math.floor(hoseIdx * clamp(eseg(st, T.hose + 0.15, T.floods + 0.6)) / 6) * 6);
    walk(hero, 0, 0); hero.position.set(H1 + 1.9, 0, -2.0); hero.rotation.y = -Math.PI / 2;
    const sip = st > T.notHim && st < T.hose;
    mug.visible = st < T.hose + 0.1 && st > T.story - 1;
    if (sip) { const s = Math.max(0, Math.sin((st - T.notHim) * 3)); pose(hero, { armL: [0, 0, -1.6 - s * 0.9], armR: [0, 0, 0], head: [0, 0, s * 0.25] }); }
    else pose(hero, { armL: [0, 0, grab ? -0.9 : 0], armR: [0, 0, 0] });
    if (t > T.because && t < T.rewind + 0.2) pose(hero, { armL: [0, 0, -0.9], armR: [0, 0, -2.7], head: [0, 0, 0.1] });
    if (st > T.house + 0.4 && st < T.drops) pose(hero, { armL: [0, 0, -0.9], armR: [0, 0, -2.8] });
    if (t > T.end) pose(hero, { armL: [0, 0, -2.9 + Math.sin(t * 9) * 0.3], armR: [0, 0, 0] });
    hero.updateMatrixWorld(true);
    { const hand = new THREE.Vector3(0, -0.8, 0); hero.userData.P.armL.localToWorld(hand); mug.position.copy(hand); }
    // inside water
    const wl = eseg(st, T.floods + 0.3, T.laugh + 1.6) * 2.75 * (1 - 0.33 * stepK(t, T.little) - 0.33 * stepK(t, T.little + L3) - 0.33 * stepK(t, T.little + 2 * L3));
    const ripK = st > T.floods && st < T.know ? 0.05 : (st > T.arrives && st < T.house ? 0.015 : 0);
    wIn.ripples = ripK ? [{ x: H1 - 0.45, z: -3.3, a: ripK }] : [];
    wIn.setBox(H1 - HW + 0.25, H1 + HW - 0.25, -BD + 0.3, -BD + 0.3 + Math.max(0.001, wl), -HD + 0.25, -0.02); wIn.update(t, st > T.floods && st < T.know ? 1.5 : 1);
    stream.visible = st > T.floods + 0.1 && st < T.know && t > T.story;
    const surf = -BD + 0.3 + wl;
    stream.scale.y = Math.max(0.05, -2.0 - surf); stream.position.y = -2.0 - stream.scale.y / 2;
    splash.mesh.visible = stream.visible; if (stream.visible) splash.burst((t * 1.3) % 1, new THREE.Vector3(H1 - 0.45, surf, -3.3), { spread: 0.7, up: 2.2, g: 9, life: 0.5, loop: true });
    pump.visible = t > T.pump - 0.2 && t < T.end; pump.scale.setScalar(Math.max(0.001, pop(t, T.pump - 0.2)));
    // arrows
    const aOn = seg(st, T.pushes, T.pushes + 0.9) * (1 - seg(st, T.arrives - 0.3, T.arrives)) + seg(st, T.next, T.next + 0.3) * (1 - seg(st, T.house - 0.2, T.house));
    const big = 1 + 0.4 * eseg(st, T.tons, T.tons + 0.5);
    P.forEach((g, i) => {
      const isN = g.userData.base.x > cx; let on = clamp(aOn * 4 - (st < T.empty ? g.userData.i * 0.25 : 0));
      if (st > T.next - 0.2 && !isN) on = 0;
      if (g.userData.floor) on *= ((st > T.lid - 0.3 && st < T.arrives) || (st > T.next && st < T.house)) ? 1 : 0;
      if (t < T.story && t >= T.crushed) on = 0;
      g.visible = on > 0.01; g.scale.setScalar(Math.max(0.001, on * big * (1 + Math.sin(t * 9 + i) * 0.08) * (g.userData.floor ? 0.8 : 1)));
      const d = g.userData.dir, push = Math.sin(t * 9 + i) * 0.08;
      g.position.set(g.userData.base.x + Math.cos(d) * push, g.userData.base.y + Math.sin(d) * push, 0.35);
    });
    const inOn = seg(st, T.full + 0.4, T.full + 0.9) * (1 - seg(st, T.arrives - 0.3, T.arrives));
    Pin.forEach((g, i) => { g.visible = inOn > 0.01; g.scale.setScalar(Math.max(0.001, inOn * (1.05 + Math.sin(t * 9 + i + 1.5) * 0.08))); });
    // neighbor stress + damage
    const stress = clamp(aOn) * (st > T.pushes ? 1 : 0) * (0.4 + 0.6 * Math.abs(Math.sin(t * 6)));
    N.B.wallM.emissive.setHex(0xff2a1a); N.B.wallM.emissiveIntensity = st < T.house ? stress * 0.35 : 0;
    A.B.wallM.emissive.setHex(0xff2a1a); A.B.wallM.emissiveIntensity = (st > T.pushes && st < T.full) ? stress * 0.25 : 0;
    const crackK = seg(st, T.crack, T.crack + 0.6) + seg(st, T.caves - 0.2, T.caves + 0.4);
    cracks.children.forEach(m => { const k = clamp(crackK * 3 - m.userData.i * 0.3); m.visible = k > 0; m.scale.x = Math.max(0.001, k); });
    const lift = eseg(st, T.lid, T.lid + 0.7) * 0.35 + eseg(st, T.caves, T.caves + 0.6) * 0.5;
    N.B.floor.position.y = -BD + 0.15 + lift * 0.6; N.B.floor.rotation.z = lift * 0.12;
    N.B.rPivot.rotation.z = eseg(st, T.crack, T.crack + 0.4) * 0.05 + easeIn(seg(st, T.caves, T.caves + 0.35)) * 0.55;
    N.B.lPivot.rotation.z = -eseg(st, T.crack, T.crack + 0.4) * 0.04;
    N.B.props.position.y = lift * 0.3; N.B.props.rotation.z = lift * 0.05;
    const ml = eseg(st, T.mud - 0.3, T.mud + 1.6) * 2.1;
    mud.setBox(H2 - HW + 0.25, H2 + HW - 0.25, -BD + 0.3, -BD + 0.3 + Math.max(0.001, ml), -HD + 0.25, -0.02);
    mud.ripples = [{ x: H2 + 2.4, z: -3, a: 0.06 * (1 - seg(st, T.mud, T.house)) }]; mud.update(t, 1.2);
    debris.mesh.visible = st > T.caves && st < T.caves + 2.5; if (debris.mesh.visible) debris.burst(st - T.caves, new THREE.Vector3(H2 + 2.6, -0.6, -3), { spread: 1.6, up: 1.5, g: 9, floor: -BD + 0.4 + ml * 0.5, life: 3 });
    dust.mesh.visible = st > T.caves && st < T.caves + 1.6; if (dust.mesh.visible) dust.burst(st - T.caves, new THREE.Vector3(H2 + 2.4, -1.5, -2.5), { spread: 2.2, up: 1.2, g: -0.5, life: 1.6 });
    pose(nb2, { armL: [0, 0, st > T.caves ? -2.9 + Math.sin(t * 14) * 0.2 : 0], armR: [0, 0, st > T.caves ? -2.9 - Math.sin(t * 14) * 0.2 : 0] });
    rainbow.children.forEach(m => m.material.opacity = 0.75 * seg(t, T.end + 0.3, T.end + 2.5));
    // render
    let shake = 0;
    if (t > T.crushed + 0.4 && t < T.crushed + 1.2) shake = 0.12 * (1 - seg(t, T.crushed + 0.4, T.crushed + 1.2));
    if (t > T.caves && t < T.caves + 0.9) shake = 0.18 * (1 - seg(t, T.caves, T.caves + 0.9));
    if (t > T.crack && t < T.crack + 0.35) shake = 0.05;
    if (t > T.arrives && t < T.arrives + 1.5) shake = 0.04;
    if (splitOn(t)) {
      splitCams(t);
      renderer.setScissorTest(true);
      renderer.setViewport(0, H / 2, W, H / 2); renderer.setScissor(0, H / 2, W, H / 2); renderer.render(scene, camera);
      renderer.setViewport(0, 0, W, H / 2); renderer.setScissor(0, 0, W, H / 2); renderer.render(scene, camB);
      renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H);
    } else {
      camera.aspect = W / H; cam(t);
      if (shake) { camera.position.x += Math.sin(t * 90) * shake; camera.position.y += Math.cos(t * 77) * shake; }
      renderer.render(scene, camera);
    }
  }

  function sky(t) {
    let top = mix(0x5aa8e6, 0x4a5563, storm), bot = mix(0xcfe9fb, 0x8d98a4, storm);
    if (night > 0) { top = mix(top, 0x1c2550, night); bot = mix(bot, 0xf09a5a, night * 0.8); }
    if (t > T.end) { const k = seg(t, T.end, T.end + 1.5); top = mix(top, 0x4aa3ea, k); bot = mix(bot, 0xffe3b8, k); }
    return [top, bot];
  }

  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const tg = tmp.getContext('2d');
  function grade(g, t) {
    for (const lt of [0.05, T.arrives - 0.1]) { const k = (t > lt && t < lt + 0.35) ? (Math.sin((t - lt) * 60) > 0 ? 1 : 0.3) * (1 - (t - lt) / 0.35) : 0; if (k > 0) { g.fillStyle = `rgba(230,240,255,${0.5 * k})`; g.fillRect(0, 0, W, H); } }
    if (t > T.rewind && t < T.story) {
      const k = Math.sin(clamp((t - T.rewind) / (T.story - T.rewind)) * Math.PI);
      tg.clearRect(0, 0, W, H); tg.drawImage(g.canvas, 0, 0);
      g.save(); g.filter = `saturate(${1 - 0.8 * k}) contrast(${1 + 0.15 * k}) sepia(${0.25 * k})`; g.drawImage(tmp, 0, 0); g.restore();
      g.fillStyle = `rgba(0,0,0,${0.12 * k})`; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2);
      g.fillStyle = `rgba(255,255,255,${0.12 * k})`; g.fillRect(0, (t * 900) % H, W, 40);
    }
    if (night > 0) { g.fillStyle = `rgba(20,30,80,${0.3 * night})`; g.fillRect(0, 0, W, H); }
    if (splitOn(t)) { g.fillStyle = '#111'; g.fillRect(0, H / 2 - 9, W, 18); g.fillStyle = '#fff'; g.fillRect(0, H / 2 - 5, W, 10); }
    const fo = seg(t, DUR - 0.6, DUR); if (fo > 0) { g.fillStyle = `rgba(0,0,0,${fo})`; g.fillRect(0, 0, W, H); }
  }

  const TAG = { his: '#2f8cff', nb: '#ff3b30' };
  function overlay(g, t) {
    if (t < T.crushed) { ov.pill(g, 'NEIGHBOR · EMPTY', 540, 150, pop(t, 0.1), TAG.nb, '#fff', 48); ov.pill(g, 'HIM · FLOODED', 540, H - 360, pop(t, 0.35), TAG.his, '#fff', 48); }
    if (t > T.crushed && t < T.survived) { ov.bubble(g, 540, 1220, pop(t, T.crushed + 0.6), 'x', ov.COL.red, 90); ov.pill(g, 'CRUSHED', 540, 1380, pop(t, T.crushed + 0.75), TAG.nb, '#fff', 64); }
    if (t > T.survived && t < T.because) { ov.bubble(g, 540, 1220, pop(t, T.survived + 0.25), 'check', ov.COL.green, 90); ov.pill(g, 'SURVIVED', 540, 1380, pop(t, T.survived + 0.4), '#3ddc5a', '#111', 64); }
    if (t > T.rewind && t < T.story) ov.pill(g, '◀◀  REWIND', 540, 1300, pop(t, T.rewind + 0.05), '#111', '#fff', 64);
    if (t > T.story && t < T.notHim) {
      const a = scr(new THREE.Vector3(H1, 6.0, -3)), b = scr(new THREE.Vector3(H2, 6.0, -3));
      ov.pill(g, 'HIM', a.x, a.y, pop(t, T.story + 0.6), TAG.his, '#fff', 40); ov.pill(g, 'NEIGHBOR', b.x, b.y, pop(t, T.story + 0.9), TAG.nb, '#fff', 40);
    }
    if (t > T.notHim && t < T.hose) { const s = scr(new THREE.Vector3(H1 + 1.9, 2.75, -2)); ov.bubble(g, s.x, s.y, pop(t, T.notHim + 0.2), '?', ov.COL.blue, 44); }
    if (t > T.laugh && t < T.know) { ov.floatText(g, 330, 1000 + Math.sin(t * 20) * 10, 'HA HA', pop(t, T.laugh + 0.1), ov.COL.yellow, 110, -0.18); ov.floatText(g, 780, 860 + Math.cos(t * 18) * 10, 'HA!', pop(t, T.laugh + 0.4), ov.COL.yellow, 90, 0.15); }
    if (t > T.tons && t < T.empty) ov.pill(g, 'WATER + SOIL PUSH IN', 540, 1300, pop(t, T.tons), '#ff3b30', '#fff', 50);
    if (t > T.empty && t < T.crack) ov.pill(g, 'EMPTY = NO PUSH BACK', 540, 1300, pop(t, T.empty + 0.3), '#fff', '#111', 52);
    if (t > T.crack && t < T.full) ov.bubble(g, 540, 1300, pop(t, T.crack + 0.15), '!', ov.COL.red, 70);
    if (t > T.full && t < T.arrives) {
      ov.pill(g, 'NEIGHBOR · EMPTY', 540, 150, pop(t, T.full + 0.1), TAG.nb, '#fff', 48); ov.bubble(g, 900, 150, pop(t, T.cancels + 0.1), 'x', ov.COL.red, 44);
      ov.pill(g, 'HIM · FULL OF WATER', 540, H - 360, pop(t, T.full + 0.3), TAG.his, '#fff', 48); ov.bubble(g, 960, H - 360, pop(t, T.cancels + 0.1), 'check', ov.COL.green, 44);
      if (t > T.cancels) ov.pill(g, 'PUSH IN  =  PUSH OUT', 540, H - 500, pop(t, T.cancels), '#ffd21f', '#111', 46);
    }
    if (t > T.arrives && t < T.next) {
      const a = scr(new THREE.Vector3(H1, 6.0, -3)), b = scr(new THREE.Vector3(H2, 6.0, -3));
      ov.pill(g, 'HIM', a.x, a.y, 1, TAG.his, '#fff', 40); ov.pill(g, 'NEIGHBOR', b.x, b.y, 1, TAG.nb, '#fff', 40);
    }
    if (t > T.next && t < T.house) ov.bubble(g, 540, 1300, pop(t, T.caves + 0.2), 'x', ov.COL.red, 80);
    if (t > T.single && t < T.drops) ov.bubble(g, 540, 1300, pop(t, T.single + 0.1), 'check', ov.COL.green, 90);
    if (t > T.little && t < T.end) { const d = t < T.little + L3 ? 'DAY 1' : t < T.little + 2 * L3 ? 'DAY 2' : 'DAY 3'; ov.pill(g, d, 540, 1300, pop(t, T.little), '#fff', '#111', 64); }
    if (t > T.end + 0.3 && t < CARD) {
      const a = scr(new THREE.Vector3(H1, 5.9, -3)), b = scr(new THREE.Vector3(H2, 5.9, -3));
      ov.bubble(g, a.x, a.y, pop(t, T.end + 0.5), 'check', ov.COL.green, 56); ov.bubble(g, b.x, b.y, pop(t, T.end + 0.8), 'x', ov.COL.red, 56);
    }
    if (t > CARD) {
      g.fillStyle = `rgba(10,16,28,${0.55 * seg(t, CARD, CARD + 0.3)})`; g.fillRect(0, 0, W, H);
      ov.card(g, t, CARD, { title: 'SAME FLOOD', color: '#16202c', stagger: 0.6, rows: [
        { icon: 'x', col: ov.COL.red, text: 'Empty basement', sub: 'walls crushed, mud inside' },
        { icon: 'check', col: ov.COL.green, text: 'Flooded basement', sub: 'pressure balanced, no cracks' },
        { icon: 'check', col: '#ffb020', text: 'Drain it slowly', sub: 'a little every day' },
      ] }, { y: 900, w: 900 });
    }
  }

  return {
    duration: DUR, update, overlay, sky, grade, transitions, phrase: true,
    captionOpts: { y: t => (splitOn(t) ? H / 2 : 330), size: 100, emph: { crushed: ov.COL.red, survived: ov.COL.green, crack: ov.COL.red, cancels: ov.COL.green, crazy: ov.COL.green } },
    capOff: t => t > CARD,
  };
}
