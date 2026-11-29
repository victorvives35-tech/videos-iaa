// Template: "something huge falls on you" short. A video page passes a config; see v/ballena/scene.html.
import {THREE, setup, skyTexture, buildStreet, car, makeCharacter, makeDust, makeMesh, M, RB, wordTimes, makeCaptions, makeLabeler,
  setCam, speedLines, driver, clamp, lerp, smooth, W, H, VO} from '/lib/lib.js';

export async function fallStory(cfg) {
  const ctx = await setup(); const {scene, camera, fx} = ctx;
  scene.background = skyTexture([[0, '#2f63b8'], [.55, '#7fb1e3'], [1, '#dcecf7']]);
  scene.fog = new THREE.Fog(0xcfe2f2, 70, 300);
  buildStreet(scene, cfg.street);
  car(scene, -15, 3.3, 0x3c9f6a); car(scene, 18, 5.2, 0xcc3b3b);
  const mesh = makeMesh(scene);
  const {ws, we} = wordTimes(WORDS);
  for (let i = 0; i < 16; i++) { const g = new THREE.Group(); scene.add(g);
    g.position.set(-90 + ((i * 37) % 180), 30 + ((i * 53) % 90), -35 - ((i * 29) % 50));
    for (let j = 0; j < 5; j++) mesh(new THREE.IcosahedronGeometry(2.2 + (j % 3), 1), M(0xffffff, {r: 1, f: true}), (j - 2) * 2.4, (j % 2) * 1.2, ((j * 7) % 3) - 1, g, false); }
  if (cfg.extraScene) cfg.extraScene({scene, mesh, THREE, M, RB});

  const CZ = 0.6;
  const ch = makeCharacter(scene, cfg.char);
  const trait = cfg.setupChar ? cfg.setupChar({ch, mesh, THREE, M, RB}) : {};
  const obj = cfg.buildObject({scene, mesh, THREE, M, RB}); // group, origin at bottom centre
  const R = cfg.R ?? 2, FZ = cfg.footZ ?? 1.2; // object half-size, footprint half-depth (z)
  const dust = makeDust(scene, 34);
  const C = cfg.cuts;
  const T = {B: ws(C.B) - 0.1, C: ws(C.C) - 0.05, D: ws(C.D) - 0.05, E: ws(C.E) - 0.05, F: ws(C.F) - 0.1, G: ws(C.G) - 0.1, END: we(C.last) + 0.55};
  const IMPACT = ws(C.impact) + 0.05;
  const L = makeLabeler(camera);
  const caption = makeCaptions(cfg.segs, ws);
  const lab = (key, x, y, t, t1) => { const l = cfg.labels[key]; if (l) L.label(l[0], x, y, t, ws(l[1]) - 0.05, (l[2] !== undefined ? ws(l[2]) - 0.1 : t1), !!l[3]); };
  const yC0 = cfg.yC ?? [70, 58], yD = cfg.yD ?? [48, 26], yE = cfg.yE ?? [21, 11];

  function draw(t) {
    ch.reset(t); ch.root.position.set(0, 0, CZ); dust.hide(); obj.visible = true; obj.scale.set(1, 1, 1);
    const phase = t < T.B ? 'A' : t < T.C ? 'B' : t < T.D ? 'C' : t < T.E ? 'D' : t < T.F ? 'E' : t < T.G ? 'F' : 'G';
    if (trait.pose) trait.pose(t, phase);
    let oy = 0, spin = cfg.spin ? cfg.spin(t) : [0, 0, 0];
    const at = (y) => { obj.position.set(0, y, CZ + (cfg.objZ ?? 0)); obj.rotation.set(...spin); };
    if (cfg.animate) cfg.animate(t, phase, obj);
    if (phase === 'A') { const k = t / T.B; at(200);
      setCam(camera, [lerp(1.2, 0.8, k), 1.7, lerp(7.4, 6.6, k)], [0, 1.4, CZ]);
    } else if (phase === 'B') { const k = (t - T.B) / (T.C - T.B); at(200);
      setCam(camera, [lerp(0.5, 0.3, k), 1.95, CZ + lerp(3.0, 2.7, k)], [0.05, 1.8, CZ]);
      lab('trait', 540, 1180, t, T.C - 0.02);
    } else if (phase === 'C') { const k = (t - T.C) / (T.D - T.C); oy = cfg.posC ? cfg.posC(t, k) : lerp(yC0[0], yC0[1], k); at(oy);
      const d = cfg.camC ?? [R * 1.6 + 6, -R * 0.5 - 2, R * 2.2 + 9];
      setCam(camera, [d[0] * lerp(1.1, 0.95, k), oy + d[1] + R * 0.4, d[2] * lerp(1.1, 0.95, k) + CZ], [0, oy + R * 0.4, CZ]);
      const lp = L.proj(new THREE.Vector3(0, oy + (cfg.H ?? 2) + 1.2, CZ)); lp[1] = Math.max(lp[1], 600);
      lab('name', lp[0], lp[1], t, T.D - 0.02); lab('mass', lp[0], lp[1], t, T.D - 0.02);
    } else if (phase === 'D') { const k = (t - T.D) / (T.E - T.D); oy = lerp(yD[0], yD[1], k); at(oy);
      const d = cfg.camD ?? [R * 1.3 + 5, -1.5, R * 1.8 + 7];
      setCam(camera, [d[0], oy + d[1], d[2] + CZ], [0, oy + R * 0.3, CZ], 0.04, t);
      speedLines(fx, t);
      const c = cfg.counter; if (c) { const v = Math.round(c.to * clamp((t - ws(c.idx) + 0.05) / 0.8));
        L.label(c.fmt ? c.fmt(v) : v + ' ' + c.unit, 790, 1300, t, ws(c.idx) - 0.1, T.E - 0.02, true, false); }
    } else if (phase === 'E') { const k = (t - T.E) / (T.F - T.E); oy = lerp(yE[0], yE[1], k); at(oy);
      setCam(camera, [lerp(7, 6, k), 2.4, lerp(32, 29, k)], [-1.5, lerp(9, 9.5, k), 0]);
      lab('place', 540, 1500, t, T.F - 0.02);
    } else if (phase === 'F') { const k = (t - T.F) / (T.G - T.F);
      if (t < IMPACT) { const q = clamp((t - T.F) / (IMPACT - T.F)); oy = lerp(yE[1] * 0.85, 0, q * q); at(oy);
        const up = smooth(T.F, T.F + 0.3, t); ch.head.rotation.x = -0.55 * up; if (up > 0.5) ch.scared();
        ch.armL.rotation.z = -2.5 * up; ch.armR.rotation.z = 2.5 * up;
        if (q > 0.75) ch.body.position.y = -0.15 * (q - 0.75) / 0.25;
        setCam(camera, [lerp(1.0, 1.4, k), 1.4, CZ + lerp(6, 6.6, k) + R * 0.9], [0, lerp(2.4, 3.2, k), CZ]);
      } else { const q = t - IMPACT; ch.root.visible = false; ch.pancake.visible = true; ch.pancake.position.set(0, 0.01, CZ + FZ - 0.3);
        const sq = Math.exp(-q * 7) * Math.sin(q * 25) * 0.18; at(Math.max(0, Math.sin(q * 9) * Math.exp(-q * 6) * 0.4)); obj.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5);
        if (cfg.landed) cfg.landed(t, q, obj);
        dust.update(q, 0, 0, CZ, {spread: 0.6 + R * 0.35, size: 0.7 + R * 0.25, rise: 1 + R * 0.2});
        fx.fillStyle = `rgba(255,255,255,${clamp(0.65 - q * 3)})`; fx.fillRect(0, 0, W, H);
        setCam(camera, [lerp(1.0, 1.4, k), 1.4 + R * 0.3, CZ + lerp(6, 6.6, k) + R * 1.1], [0, 1.6 + R * 0.2, CZ], Math.max(0, 0.3 * (1 - q / 0.6)), t); }
    } else { const k = (t - T.G) / (T.END - T.G), q = t - IMPACT; at(0);
      ch.root.visible = false; ch.pancake.visible = true; ch.pancake.position.set(0, 0.01, CZ + FZ - 0.3);
      if (cfg.landed) cfg.landed(t, q, obj);
      dust.update(q, 0, 0, CZ, {spread: 0.6 + R * 0.35, size: 0.7 + R * 0.25, rise: 1 + R * 0.2});
      const oa = cfg.orbitA ?? [-0.35, 0.25], a = lerp(oa[0], oa[1], k), rr = R * 1.4 + 6;
      setCam(camera, [Math.sin(a) * rr, R * 0.7 + 3.2, CZ + Math.cos(a) * rr], [0, R * 0.25 + 0.3, CZ + 0.5]);
    }
    if (cfg.post) cfg.post(t, phase, {fx, L, T, IMPACT, obj, ch});
  }
  window.renderAt = driver(ctx, {END: T.END, TOTAL: T.END + 2, caption, labeler: L, draw});
  window.__TOTAL = +(T.END + 2).toFixed(2);
  const pops = ['trait', 'name', 'mass'].filter(k => cfg.labels[k]).map(k => ws(cfg.labels[k][1]) - 0.05);
  if (cfg.counter) pops.push(ws(cfg.counter.idx) - 0.1);
  if (cfg.labels.place) pops.push(ws(cfg.labels.place[1]) - 0.05);
  pops.push(T.END);
  window.__audio = [
    {f: 'voice.mp3', t: VO, v: 1},
    {f: cfg.bgm ?? 'sfx/bgm.mp3', t: 0, v: cfg.bgmVol ?? 0.16, fadeOut: [T.END + 0.3, 1.6]},
    ...pops.map(t => ({f: 'sfx/pop.mp3', t, v: 0.5})),
    {f: 'sfx/whoosh.mp3', t: T.D - 0.05, v: 0.6},
    {f: 'sfx/fall.mp3', t: T.D + 0.3, v: 0.35, trim: IMPACT - T.D - 0.3, fadeOut: [Math.max(0, IMPACT - T.D - 0.8), 0.5]},
    {f: 'sfx/boom.mp3', t: IMPACT - 0.02, v: 0.8},
    {f: 'sfx/splat.mp3', t: IMPACT, v: 0.7},
    ...(cfg.audio ? cfg.audio({T, IMPACT, ws}) : []),
  ];
  window.__ready = true;
  return {T, IMPACT, ws};
}
