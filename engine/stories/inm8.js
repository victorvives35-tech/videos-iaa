// «¿Qué pasaría si fueras inmortal?» — capítulo 8: El apagón (16:9). Un billón de años: el universo se ha estirado tanto que
// la luz de las otras galaxias ya no te llega. Las estrellas grandes mueren pronto (una supernova azul); las enanas rojas,
// como Próxima Centauri, brillan billones de años. El gas se acaba: dentro de 100 billones de años se encienden las últimas
// estrellas y se apagan una a una. Quedan estrellas muertas, planetas helados y agujeros negros; todo se enfría hacia el cero
// absoluto (el termómetro baja a −273 °C). Vagas entre restos fríos, pasas junto a un planeta muerto con las ruinas de una
// ciudad, ves a un agujero negro tragarse una estrella muerta sin un ruido. Quizá hasta los protones se desintegren: planetas,
// rocas y estrellas muertas se vuelven polvo de partículas... menos tú. Sin luz, sin calor; y lo peor todavía no ha llegado.
// Oscuro pero nunca negro: cielos en degradado, polvo tenue y luz de borde sobre ti en todos los planos.
// Every chapter shares engine/stories/inm_kit.js (the protagonist, the cosmos, the cards).
import * as THREE from 'three';
import { people } from '../people.js';
import { makeCamera } from '../shot.js';
import { mesh, toonMat, outline } from '../toon.js';
import * as IK from './inm_kit.js';

const { V, PI, hash, sstep, pulse, clamp01, lerp, box, cylM, ball, tex, letter, FONT, glowMat } = IK;
// shot.js places sx for a 9:16 frame (tan * 0.5625); this chapter is 16:9, so a wanted screen x is mapped back
const SXK = (16 / 9) / 0.5625, SX = (x) => 0.5 + (x - 0.5) * SXK;
const TAN = (fov) => Math.tan(fov * PI / 360);
const E3 = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const EIO = (x) => 0.5 - 0.5 * Math.cos(PI * clamp01(x));
const val = (x, t) => (typeof x === 'function' ? x(t) : x);

export async function build(ctx) {
  const { scene, tl } = ctx;
  const NAMES = ['deep', 'fab', 'stars', 'neb', 'off', 'dark', 'cold', 'debris', 'ruin', 'bh', 'atoms', 'atom', 'row', 'dust', 'end'];
  const O = {}; NAMES.forEach((k, i) => { O[k] = V(i * 4000, 0, 0); });
  const G = {}; for (const k of NAMES) { G[k] = new THREE.Group(); G[k].position.copy(O[k]); scene.add(G[k]); }
  Object.assign(O, { darkBH: O.dark, bhC: O.bh });
  const W3 = (s, x, y, z) => V(O[s].x + x, O[s].y + y, O[s].z + z);
  const S = makeCamera(ctx, W3), P = people(ctx, { O, W3 });
  const { guy, reach, headW, front, place, crossArms, scratchHead } = P;
  const fx = IK.fxPool(scene, 760, 4), spr = fx.spr, light = fx.light;
  const wT = (text, n = 0, after = 0) => IK.wordT(tl, text, n, after);
  const CT = {}; for (const q of tl.cues) if (q.name === 'cam') CT[q.arg.replace('!', '')] = q.t; CT.END = tl.duration;
  // framings for the 16:9 frame (sx = the wanted screen x)
  const A = (T, o = {}) => S.aim(T, { ...o, sx: SX(o.sx ?? 0.5) });
  const AF = (Pp, T, o = {}) => S.aimFrom(Pp, T, { ...o, sx: SX(o.sx ?? 0.5) });
  // the world direction that lands on screen (sx, sy) for a framing (set-local arrays)
  const dirAt = (fr, sx, sy) => { const p = V(...fr.pos), f = V(...fr.look).sub(p).normalize(), r = f.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(f), th = TAN(fr.fov ?? 40);
    return f.addScaledVector(r, (sx - 0.5) * 2 * th * 16 / 9).addScaledVector(u, (0.5 - sy) * 2 * th).normalize(); };
  const onScreen = (fr, sx, sy, d) => V(...fr.pos).addScaledVector(dirAt(fr, sx, sy), d);
  const LT = ctx.lights;
  const props = []; const pp = (o) => { o.visible = false; o.userData.s0 = o.userData.s0 || o.scale.x; scene.add(o); props.push(o); return o; };

  // ---------------------------------------------------------------- cast
  const you = IK.makeYou(ctx, 'gastada');
  const HU = 0.64; // your head centre above the middle of the body (floating, upright)
  const HD = [0, HU, 0];

  // ---------------------------------------------------------------- skies: the late universe (A) and the dark era (B); never black
  // (the filmic tone curve crushes dark blues, so the painted gradient is brighter than it looks on screen)
  const skyA = IK.spaceSky(scene, { seed: 81, top: '#3a3c84', mid: '#3e3a86', bottom: '#4e3a84', nebula: ['#5a2a8a', '#244a8a', '#7a2a5a', '#1a6a7a'], stars: 2600 });
  const skyB = IK.spaceSky(scene, { seed: 83, top: '#34367e', mid: '#38387c', bottom: '#463676', nebula: ['#3a2460', '#1e3060', '#4a2048'], band: false, stars: 2000 });
  const skyOn = (k) => () => { skyA.visible = k === 'A'; skyB.visible = k === 'B'; };

  // ---------------------------------------------------------------- shared props
  const rockGeo = (seed) => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.22 * Math.sin(x * 2.7 + seed) * Math.sin(y * 3.1 + seed * 1.7) + 0.16 * Math.sin(z * 3.7 + seed * 0.7 + x); p.setXYZ(i, x * n, y * n * 0.82, z * n); }
    g.computeVertexNormals(); return g; };
  const rock = (seed, s, col, th = 0.02) => { const m = outline(mesh(rockGeo(seed), toonMat(col), { cast: false }), th); m.scale.setScalar(s); return m; };
  const ICE = ['#a8c4e8', '#8a98b8', '#b8d0f0', '#7a84a0', '#98a8c8'];
  // a dead star (black dwarf): a dark crust with dim ember cracks and a faint red halo
  const crackT = (em) => tex(512, 256, (c, W, H) => { c.fillStyle = em ? '#000000' : '#3a3238'; c.fillRect(0, 0, W, H);
    if (!em) for (let i = 0; i < 60; i++) { c.fillStyle = ['#2a2428', '#463c42', '#30282c'][i % 3]; c.beginPath(); c.ellipse(hash(i, 291) * W, hash(i, 292) * H, 10 + 30 * hash(i, 293), 6 + 16 * hash(i, 294), 0, 0, 7); c.fill(); }
    c.strokeStyle = em ? '#ff7a3a' : '#1a1416'; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 46; i++) { let x = hash(i, 301) * W, y = H * (0.1 + 0.8 * hash(i, 302)); c.lineWidth = 2 + 3 * hash(i, 303); c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (hash(i * 7 + k, 304) - 0.5) * 50; y += (hash(i * 7 + k, 305) - 0.5) * 30; c.lineTo(x, y); } c.stroke(); } });
  const DS_MAP = crackT(false), DS_EM = crackT(true);
  DS_MAP.wrapS = DS_EM.wrapS = THREE.RepeatWrapping;
  function deadStar(r, o = {}) { const g = new THREE.Group();
    const m = new THREE.MeshToonMaterial({ color: o.col || '#ffffff', map: DS_MAP, emissive: new THREE.Color(o.em || '#ff5a1a'), emissiveMap: DS_EM, emissiveIntensity: o.ei ?? 0.9, gradientMap: IK.PLANET_GRAD() });
    const b = mesh(new THREE.SphereGeometry(r, 48, 32), m, { cast: false }); g.add(outline(b, Math.min(0.05, r * 0.02))); b.rotation.set(hash(r * 9, 1) * 3, hash(r * 9, 2) * 6, 0);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: IK.spriteTex('glow'), color: o.halo || '#ff4a2a', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o.hop ?? 0.32, fog: false })); h.scale.setScalar(r * 3.4); g.add(h);
    g.userData = { body: b, mat: m, halo: h, r }; return g; }
  const frozen = (r, o = {}) => { const p = IK.planet({ kind: 'moon', r, tint: o.tint || '#a8c4ec', atmo: o.atmo || '#6aa8ff', spin: o.spin ?? 0.02, sunDir: o.sunDir || [-0.6, 0.5, 0.6] }); return p; };
  // a kit star under manual control: look(t, { k brightness, tint (core), glow (halo colour), glowK, halo, halo2, rays, spike, hs })
  const _c = new THREE.Color();
  function sunRig(o) { const s = IK.sun(o); s.userData.tick = null; const U = s.userData;
    const b = { core: U.core.material.color.clone(), halo: U.halo.material.color.clone(), halo2: U.halo2.material.color.clone(), rays: U.rays.material.color.clone() };
    U.look = (t, Lk = {}) => { U.at(t); const k = Lk.k ?? 1;
      U.core.material.color.copy(b.core).multiplyScalar(k); if (Lk.tint) U.core.material.color.multiply(_c.set(Lk.tint));
      for (const n of ['halo', 'halo2', 'rays']) { const m = U[n].material; m.color.copy(b[n]); if (Lk.glow) m.color.lerp(_c.set(Lk.glow), Lk.glowK ?? 1); }
      U.halo.material.opacity *= (Lk.halo ?? 1) * Math.min(1, k); U.halo2.material.opacity *= (Lk.halo2 ?? 1) * Math.min(1, k); U.rays.material.opacity *= (Lk.rays ?? 1) * Math.min(1, k); U.spike.material.opacity *= (Lk.spike ?? 1) * Math.min(1, k);
      if (Lk.hs != null) for (const n of ['halo', 'halo2', 'rays', 'spike']) U[n].scale.multiplyScalar(Lk.hs); };
    return s; }
  // screen-size labels (a dark pill with a pointer): show(s, worldPos, height as a share of the frame, fov, k)
  const labelTex = (txt, col) => tex(768, 176, (c, W) => { c.font = `900 66px ${FONT}`; const w = Math.min(W - 24, c.measureText(txt).width + 76), x0 = (W - w) / 2;
    c.lineJoin = 'round'; c.fillStyle = '#111111'; c.beginPath(); c.moveTo(W / 2 - 22, 118); c.lineTo(W / 2, 160); c.lineTo(W / 2 + 22, 118); c.closePath(); c.fill(); c.strokeStyle = col; c.lineWidth = 7; c.stroke();
    c.beginPath(); c.roundRect(x0, 10, w, 110, 30); c.fill(); c.lineWidth = 8; c.stroke(); letter(c, txt, W / 2, 68, 62, col); });
  const labels = [];
  const label = (txt, col = '#ffd43b') => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(txt, col), sizeAttenuation: false, depthTest: false, depthWrite: false, transparent: true, fog: false }));
    s.center.set(0.5, 16 / 176); s.renderOrder = 40; s.visible = false; scene.add(s); labels.push(s); return s; };
  const show = (s, Pw, h = 0.075, fov = 40, k = 1) => { const kk = clamp01(k); s.visible = kk > 0.01; if (!s.visible) return; const sz = h * 2 * TAN(fov) * (0.6 + 0.4 * E3(kk));
    s.position.copy(Pw); s.scale.set(sz * 768 / 176, sz, 1); s.material.opacity = Math.min(1, kk * 1.6); };
  const lb = { prox: label('PRÓXIMA CENTAURI', '#ff9a7a'), sun: label('EL SOL', '#cfe4ff'), proton: label('PROTÓN', '#ff8a7a') };

  // ================================================================ DEEP: a trillion years; you adrift in an empty sky
  const fgRock = pp(rock(11, 0.2, '#9aa8c8'));
  { const RK = [[-3.4, 1.4, -4, 0.35, 0], [4.4, -1.6, -6, 0.5, 1], [-6.5, -2.4, -9, 0.75, 2], [7.5, 2.6, -12, 0.95, 3], [-9.5, 3.2, -16, 1.2, 4], [10.5, -3.2, -3, 0.6, 1], [-12, -1.2, -2, 0.85, 0], [2.6, 3.6, -7, 0.3, 2], [-2.2, -3.4, -5, 0.4, 3]];
    RK.forEach(([x, y, z, s, ci], i) => { const r = rock(40 + i, s, ICE[ci]); r.position.set(x, y, z); r.rotation.set(i, i * 2, i * 0.5); G.deep.add(r); }); }
  IK.cosmicDust(G.deep, { center: [0, 0, -4], size: [30, 14, 30], n: 320, cols: ['#a8b8ff', '#ffc8e8'], s: 0.05, speed: 0.008, op: 0.55 });
  const FR_C8B = [A(HD, { yaw: -0.25, pitch: 0.02, d: 3.3, sx: 0.36, sy: 0.45, fov: 40 }), A(HD, { yaw: -0.4, pitch: 0.05, d: 3.0, sx: 0.36, sy: 0.45, fov: 40 })];
  // three faint far galaxies behind you (c8b): they fade away while you look for them
  const faint = [0, 1, 2].map((i) => { const g = IK.galaxy({ kind: i === 1 ? 'andromeda' : 'espiral', r: [26, 34, 22][i], n: 5000, seed: 61 + i, spin: 0.01 }); G.deep.add(g);
    g.position.copy(onScreen(FR_C8B[0], [0.6, 0.76, 0.9][i], [0.3, 0.52, 0.24][i], [300, 380, 260][i])); G.deep.updateMatrixWorld(true); g.lookAt(W3('deep', ...FR_C8B[0].pos)); g.rotateX(-1.0 + 0.3 * i); g.rotateZ(i * 0.7); return g; });

  // ================================================================ FAB: the fabric of space stretches; the galaxies race away
  const FAB_N = 9, FAB_D = 10;
  const fabric = (() => { const pos = [], col = [], c0 = new THREE.Color('#5ab8ff'), fade = (i, j) => Math.max(0, 1 - Math.max(Math.abs(i), Math.abs(j)) / (FAB_N + 0.3));
    for (let i = -FAB_N; i <= FAB_N; i++) for (let j = -FAB_N; j < FAB_N; j++) {
      const a = fade(i, j) * 0.7, b = fade(i, j + 1) * 0.7;
      pos.push(i * FAB_D, 0, j * FAB_D, i * FAB_D, 0, (j + 1) * FAB_D); col.push(c0.r * a, c0.g * a, c0.b * a, c0.r * b, c0.g * b, c0.b * b);
      const a2 = fade(j, i) * 0.7, b2 = fade(j + 1, i) * 0.7;
      pos.push(j * FAB_D, 0, i * FAB_D, (j + 1) * FAB_D, 0, i * FAB_D); col.push(c0.r * a2, c0.g * a2, c0.b * a2, c0.r * b2, c0.g * b2, c0.b * b2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.frustumCulled = false; return m; })();
  fabric.position.y = -5; G.fab.add(fabric);
  const FG_NODES = [[-2, -1], [1, -2], [0, 1], [2, 1], [-1, 2], [3, -1], [-3, 1], [1, 3], [-2, -3], [3, 2]];
  const fabGal = FG_NODES.map(([i, k], n) => { const g = IK.galaxy({ kind: n % 3 === 0 ? 'andromeda' : 'espiral', r: 3.4 + 1.4 * hash(n, 5), n: 6000, seed: 70 + n, spin: 0.05 }); g.userData.node = [i * FAB_D, k * FAB_D]; g.rotation.y = hash(n, 6) * 6; G.fab.add(g); return g; });
  IK.cosmicDust(G.fab, { center: [0, 0, 0], size: [140, 30, 140], n: 500, cols: ['#a8b8ff', '#ffc8e8'], s: 0.18, speed: 0.004, op: 0.5 });

  // ================================================================ STARS: a blue giant (dies young), red dwarfs, Próxima Centauri, the old Sun
  const blueG = sunRig({ kind: 'brillante', r: 1.25 }); G.stars.add(blueG);
  const remnant = sunRig({ kind: 'enana', r: 0.06 }); G.stars.add(remnant);
  const rdHand = sunRig({ kind: 'gigante', r: 0.26 }); G.stars.add(rdHand);
  const RDS = [[0.66, 0.3, 9, 0.5], [0.83, 0.62, 7, 0.4], [0.93, 0.25, 13, 0.6], [0.58, 0.68, 11, 0.45], [0.1, 0.22, 12, 0.5]]; // screen x, y, distance, radius (red2 framing)
  const rdMany = RDS.map(([, , , r]) => { const s = sunRig({ kind: 'gigante', r }); G.stars.add(s); return s; });
  const prox = sunRig({ kind: 'gigante', r: 0.55 }); G.stars.add(prox);
  const oldSun = sunRig({ kind: 'enana', r: 0.075 }); G.stars.add(oldSun);
  const PX = V(-2.5, 0.55, -0.6), SUNP = V(3.4, 0.9, -1.1);
  const proxDots = Array.from({ length: 30 }, (_, i) => i);
  IK.cosmicDust(G.stars, { center: [0, 0, -4], size: [34, 16, 30], n: 300, cols: ['#ffb8a0', '#b8c8ff'], s: 0.05, speed: 0.01, op: 0.5 });
  { const RK = [[-6, -2.6, -8, 0.55, 1], [7.5, 2.8, -10, 0.7, 3], [-9, 3.2, -14, 0.9, 0], [11, -2.2, -6, 0.45, 2]]; RK.forEach(([x, y, z, s, ci], i) => { const r = rock(50 + i, s, ICE[ci]); r.position.set(x, y, z); r.rotation.set(i * 2, i, 0); G.stars.add(r); }); }
  const starsNeb = IK.nebula(G.stars, { pos: [10, 8, -160], size: 260, colors: ['#3a5aff', '#ff5a7a', '#7a3ad8'], seed: 21, op: 0.35 }); void starsNeb;

  // ================================================================ NEB: the last gas (it frays and runs out), the last stars switch on
  const nebBig = IK.nebula(G.neb, { pos: [4, 6, -70], size: 170, colors: ['#ff5aa0', '#3ad8c8', '#7a5aff', '#ffb03a'], seed: 11, op: 0.7 });
  const WISP = Array.from({ length: 46 }, (_, i) => ({ p: V((hash(i, 401) - 0.5) * 22, (hash(i, 402) - 0.4) * 9, -3 - 22 * hash(i, 403)), col: ['#ff6aa8', '#3ad8c8', '#8a6aff', '#ffb060', '#ff8a5a'][i % 5],
    s: 3 + 5 * hash(i, 404), rot: hash(i, 405) * 6, dir: V(hash(i, 406) - 0.5, (hash(i, 407) - 0.5) * 0.5, hash(i, 408) - 0.5).normalize() }));
  const BABY = Array.from({ length: 9 }, (_, i) => V((hash(i, 411) - 0.5) * 18, (hash(i, 412) - 0.3) * 7, -6 - 18 * hash(i, 413)));
  IK.cosmicDust(G.neb, { center: [0, 0, -6], size: [30, 14, 30], n: 300, cols: ['#ffc8e8', '#a8f0ff'], s: 0.05, speed: 0.01, op: 0.5 });

  // ================================================================ OFF: a dome of bright stars over you, they go out one by one
  const DOME = Array.from({ length: 34 }, (_, i) => { const az = hash(i, 421) * PI * 2, el = 0.25 + 1.15 * Math.pow(hash(i, 422), 0.8);
    return { d: V(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)), s: 0.9 + 1.6 * hash(i, 423), col: ['#ffffff', '#cfe0ff', '#ffe8c0', '#ffd0a0', '#bcd0ff'][i % 5], off: 0 }; });
  // the order they switch off: two clear single ones on «una a una», then the cascade on «apagan»
  const _ord = DOME.map((_, i) => i).sort((a, b) => hash(a, 431) - hash(b, 431));
  IK.cosmicDust(G.off, { center: [0, 0, 0], size: [24, 14, 24], n: 260, cols: ['#c8d8ff', '#ffd8e8'], s: 0.05, speed: 0.008, op: 0.5 });

  // ================================================================ DARK: dead stars, frozen planets, black holes
  const DS = [deadStar(2.3), deadStar(1.3, { ei: 0.7 }), deadStar(0.8, { ei: 0.6 })];
  DS[0].position.set(-15, 1.2, -16); DS[1].position.set(-8, -2.6, -27); DS[2].position.set(-20, -3, -9); DS.forEach((d) => G.dark.add(d));
  const FP = [frozen(3.0), frozen(1.7, { tint: '#b8c8e0' }), frozen(1.1, { tint: '#98b8e0' })];
  FP[0].position.set(9, 0.4, -18); FP[1].position.set(17, 3.4, -30); FP[2].position.set(3, -3.2, -12); FP.forEach((p) => G.dark.add(p));
  const BH1 = IK.blackHole({ size: 2.6, tilt: 0.3, spin: 0.8 }); BH1.position.set(2, 1, -70); G.dark.add(BH1);
  IK.cosmicDust(G.dark, { center: [0, 0, -14], size: [60, 20, 50], n: 420, cols: ['#8a9ad8', '#c8a8e8'], s: 0.06, speed: 0.006, op: 0.45 });
  { const RK = [[-4, -1.5, -6, 0.4, 3], [6, 2.2, -8, 0.6, 1], [-10, 2.8, -20, 1.0, 4], [13, -3, -14, 0.8, 0]]; RK.forEach(([x, y, z, s, ci], i) => { const r = rock(60 + i, s, ICE[ci]); r.position.set(x, y, z); G.dark.add(r); }); }

  // ================================================================ COLD: a giant thermometer falls to −273 °C
  const thermo = new THREE.Group(); G.cold.add(thermo);
  const TB = -1.25, TT = 1.95; // −273 °C and +20 °C on the scale (local y)
  const tY = (cC) => TB + (cC + 273) / 293 * (TT - TB);
  const BY0 = -1.55, BY1 = 2.35; // the board: bottom, top
  const thermoFace = tex(256, 1024, (c, W, H) => { c.clearRect(0, 0, W, H); const py = (y) => (BY1 - y) / (BY1 - BY0) * H;
    c.strokeStyle = '#1a2440'; c.lineCap = 'round';
    for (let k = -270; k <= 20; k += 10) { const y = py(tY(k)), big = k % 50 === 0; c.lineWidth = big ? 6 : 3; c.beginPath(); c.moveTo(108, y); c.lineTo(108 + (big ? 48 : 26), y); c.stroke(); }
    for (const [k, s] of [[0, '0 °C'], [-100, '−100'], [-200, '−200']]) letter(c, s, 196, py(tY(k)) + 2, 32, '#1a2440');
    c.fillStyle = '#d8302a'; c.fillRect(100, py(tY(-273)) - 4, 140, 8); letter(c, '−273', 192, py(tY(-273)) - 26, 36, '#d8302a'); });
  { thermo.add(box(1.1, BY1 - BY0, 0.14, '#e8ecf4', 0.05, (BY0 + BY1) / 2, -0.16, 0.02, 0.1));
    thermo.add(box(1.22, 0.16, 0.2, '#b8c0d0', 0.05, BY1 + 0.02, -0.14, 0.015)); thermo.add(box(1.22, 0.16, 0.2, '#b8c0d0', 0.05, BY0 - 0.02, -0.14, 0.015));
    const face = mesh(new THREE.PlaneGeometry(1.0, BY1 - BY0), new THREE.MeshToonMaterial({ map: thermoFace, transparent: true, color: '#ffffff', gradientMap: IK.PLANET_GRAD() }), { cast: false }); face.position.set(0.05, (BY0 + BY1) / 2, -0.085); thermo.add(face);
    const tube = mesh(new THREE.CylinderGeometry(0.095, 0.095, TT - TB + 0.55, 24), new THREE.MeshToonMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.35, depthWrite: false, gradientMap: IK.PLANET_GRAD() }), { cast: false });
    tube.position.set(-0.22, (TB + TT) / 2 + 0.1, 0); tube.renderOrder = 4; thermo.add(outline(tube, 0.012));
    const bulb = mesh(new THREE.SphereGeometry(0.25, 28, 20), new THREE.MeshToonMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.35, depthWrite: false, gradientMap: IK.PLANET_GRAD() }), { cast: false });
    bulb.position.set(-0.22, TB - 0.3, 0); bulb.renderOrder = 4; thermo.add(outline(bulb, 0.012)); }
  const liqM = new THREE.MeshBasicMaterial({ color: '#ff3a2a' });
  const liqGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 16); liqGeo.translate(0, 0.5, 0);
  const liq = mesh(liqGeo, liqM, { cast: false }); liq.position.set(-0.22, TB - 0.12, 0); thermo.add(liq);
  const liqB = mesh(new THREE.SphereGeometry(0.19, 20, 14), liqM, { cast: false }); liqB.position.set(-0.22, TB - 0.3, 0); thermo.add(liqB);
  const tempAt = (t) => { const a = sstep(CT.cold - 0.05, wT('cero') + 0.25, t), b = sstep(wT('cero') + 0.1, wT('273') + 1.3, t); return lerp(lerp(15, -255, E3(a)), -273, b); };
  IK.cosmicDust(G.cold, { center: [0, 0, -2], size: [24, 12, 20], n: 380, cols: ['#e8f4ff', '#b8d8ff'], s: 0.05, speed: 0.012, op: 0.6 });
  { const RK = [[-5, -1.8, -6, 0.45, 2], [6, 2.6, -9, 0.7, 0], [-8.5, 3, -14, 1.1, 4], [9, -2.6, -5, 0.5, 1]]; RK.forEach(([x, y, z, s, ci], i) => { const r = rock(70 + i, s, ICE[ci]); r.position.set(x, y, z); G.cold.add(r); }); }
  const YCOLD = [1.55, -0.15, 0.35]; // you beside the thermometer (middle of the body)

  // ================================================================ DEBRIS: you drift among cold remains
  const DEB = [];
  for (let i = 0; i < 70; i++) { const x = (hash(i, 441) - 0.5) * 70, y = (hash(i, 442) - 0.5) * 18, z = -30 + 36 * hash(i, 443);
    if (Math.abs(y - 0.5) < 2.6 && z > -4 && z < 7) continue; // keep the lane of you and the camera free
    const s = 0.25 + 1.4 * Math.pow(hash(i, 444), 2), r = rock(80 + i, s, ICE[i % 5]); r.position.set(x, y, z); r.rotation.set(i, i * 1.7, i * 0.3); G.debris.add(r); DEB.push({ r, w: V(hash(i, 445) - 0.5, hash(i, 446) - 0.5, hash(i, 447) - 0.5).multiplyScalar(0.4), r0: r.rotation.clone() }); }
  // foreground chunks that cross between the camera and you (parallax), and the chunk you nudge away
  const FGD = [[-3.2, -1.05, 2.3, 0.22], [1.6, 1.85, 2.6, 0.3], [5.2, -0.95, 2.0, 0.18], [8.4, 2.1, 2.4, 0.26]].map(([x, y, z, s], i) => { const r = rock(150 + i, s, ICE[(i + 2) % 5]); r.position.set(x, y, z); G.debris.add(r); return r; });
  const nudge = pp(rock(160, 0.16, '#b8d0f0'));
  IK.cosmicDust(G.debris, { center: [0, 0, -4], size: [40, 16, 30], n: 360, cols: ['#c8d8ff', '#e8c8ff'], s: 0.05, speed: 0.01, op: 0.5 });
  const xDrift = (t) => -1.6 + 0.62 * (t - CT.drift);

  // ================================================================ RUIN: a dead planet with the ruins of a city
  const RR = 36; // the planet's radius; its north pole is the local origin
  const ruinPl = IK.planet({ kind: 'moon', r: RR, tint: '#9a9cb8', atmo: '#7a8ae0', spin: 0, sunDir: [-0.5, 0.7, 0.5] }); ruinPl.position.set(0, -RR, 0); ruinPl.userData.tick = null; G.ruin.add(ruinPl);
  const winT = tex(128, 256, (c, W, H) => { c.fillStyle = '#8a90a6'; c.fillRect(0, 0, W, H); for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) { const k = hash(x + y * 4, 451); c.fillStyle = k < 0.7 ? '#1c1e2a' : k < 0.85 ? '#3a3e52' : '#8a90a6'; c.fillRect(10 + x * 30, 10 + y * 31, 18, 21); } c.fillStyle = '#e8f0ff'; c.fillRect(0, 0, W, 5); });
  winT.wrapS = winT.wrapT = THREE.RepeatWrapping;
  const ruins = new THREE.Group(); G.ruin.add(ruins);
  const onPole = (ang, dist, h0 = 0) => { const th = dist / RR, n = V(Math.sin(th) * Math.cos(ang), Math.cos(th), Math.sin(th) * Math.sin(ang)); return { p: n.clone().multiplyScalar(RR + h0).add(V(0, -RR, 0)), n }; };
  for (let i = 0; i < 34; i++) { const ang = i / 34 * PI * 2 + (hash(i, 461) - 0.5) * 0.3, dist = 6.5 + 13 * hash(i, 462), w = 1.3 + 2.2 * hash(i, 463), d = 1.3 + 1.8 * hash(i, 464), h = 2.8 + 9 * Math.pow(hash(i, 465), 1.4);
    const fall = hash(i, 466) < 0.18, tx = winT.clone(); tx.needsUpdate = true; tx.repeat.set(Math.max(1, Math.round(w / 1.2)), Math.max(1, Math.round(h / 2.4)));
    const b = outline(mesh(new THREE.BoxGeometry(w, h, d), toonMat('#ffffff', { map: tx }), { cast: false }), 0.03);
    const { p, n } = onPole(ang, dist); const g = new THREE.Group(); g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, 1, 0), n); ruins.add(g);
    if (fall) { b.rotation.set(0, ang, PI / 2 - 0.15); b.position.set(0, w / 2, 0); } else { b.position.y = h / 2 - 0.3; b.rotation.set((hash(i, 467) - 0.5) * 0.18, hash(i, 468) * 3, (hash(i, 469) - 0.5) * 0.18); }
    g.add(b);
    if (!fall) { // a broken top: two slanted slabs and a frosted cap
      const top = h - 0.3; for (let k = 0; k < 2; k++) { const sl = box(w * (0.4 + 0.3 * hash(i, 470 + k)), 0.5 + 1.2 * hash(i, 472 + k), d * 0.8, '#7a8096', (k ? 1 : -1) * w * 0.22, top + 0.3, 0, 0.02); sl.rotation.z = (k ? -1 : 1) * (0.3 + 0.4 * hash(i, 474 + k)); b.add(sl); sl.position.y = h / 2 + 0.2; sl.position.x = (k ? 1 : -1) * w * 0.2; }
      const cap = box(w * 0.9, 0.12, d * 0.9, '#e8f0ff', 0, h / 2 + 0.05, 0, 0.01); b.add(cap); }
    for (let k = 0; k < 3; k++) { const rb = rock(500 + i * 3 + k, 0.25 + 0.4 * hash(i, 480 + k), '#7a8098', 0.015); rb.position.set((hash(i, 483 + k) - 0.5) * (w + 2), 0.1, (hash(i, 486 + k) - 0.5) * (d + 2)); g.add(rb); } }
  // a broken street lamp and a fallen sign in the plaza (someone lived here)
  const LAMP = V(), SIGN = V();
  { const { p, n } = onPole(2.4, 3.6); const g = new THREE.Group(); g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, 1, 0), n); ruins.add(g);
    LAMP.copy(p).add(V(0.9, 2.9, 0)); SIGN.copy(p).add(V(-1.2, 0.3, 1.2));
    const pole = cylM(0.06, 0.08, 3.4, '#5a6078', 0, 1.7, 0, 0.012, 10); pole.rotation.z = 0.35; g.add(pole); const head = box(0.5, 0.18, 0.25, '#4a5068', 0.62, 3.2, 0, 0.012); head.rotation.z = 0.35; g.add(head);
    const sign = box(1.4, 0.6, 0.06, '#3a7a5a', -1.2, 0.25, 1.2, 0.012); sign.rotation.set(-1.3, 0.4, 0.1); g.add(sign); }
  IK.cosmicDust(G.ruin, { center: [0, 6, 0], size: [40, 20, 40], n: 360, cols: ['#e8f0ff', '#c8c8ff'], s: 0.05, speed: 0.01, op: 0.5 });
  const YRUIN = [1.4, 8.2, 0.9]; // you floating over the plaza (middle of the body)
  const YRUIN3 = [0.9, 1.55, 0.9]; // drift3: you come down among the towers, over the plaza

  // ================================================================ BH: a black hole swallows a dead star
  const BHB = IK.blackHole({ size: 0.62, tilt: 0.34, spin: 1.1 }); G.bh.add(BHB);
  const victim = deadStar(0.4, { ei: 1.0, hop: 0.5 }); G.bh.add(victim);
  // framing of bh!: the camera and you; the black hole sits in the foreground on the left
  const FR_BH = [AF([-3.2, 1.25, 8.6], HD, { sx: 0.72, sy: 0.43, fov: 40 }), AF([-2.7, 1.1, 7.6], HD, { sx: 0.72, sy: 0.43, fov: 40 })];
  const BHP = onScreen(FR_BH[1], 0.27, 0.46, 9.6); BHB.position.copy(BHP);
  IK.cosmicDust(G.bh, { center: [0, 0, -2], size: [26, 12, 24], n: 320, cols: ['#ffc8a0', '#c8b8ff'], s: 0.05, speed: 0.01, op: 0.5 });
  { const RK = [[-6, 3, -9, 0.6, 1], [7, -2.4, -11, 0.8, 3], [10, 3.4, -5, 0.5, 0]]; RK.forEach(([x, y, z, s, ci], i) => { const r = rock(170 + i, s, ICE[ci]); r.position.set(x, y, z); G.bh.add(r); }); }
  const swallowU = (t) => sstep(wT('agujero') - 0.2, wT('muerta') + 0.15, t);
  const victimAt = (t) => { const u = swallowU(t), S0 = V(3.2, 1.3, 0.6), a = 2.4 * PI * Math.pow(u, 1.15), rr = Math.pow(1 - u, 1.25);
    const q = S0.clone().applyAxisAngle(V(0.15, 1, 0.25).normalize(), a).multiplyScalar(rr); return BHP.clone().add(q); };

  // ================================================================ ATOMS: a rock in your hand crumbles
  const rockHand = pp(rock(190, 0.15, '#9aa8c8', 0.008));
  const chips = Array.from({ length: 8 }, (_, i) => pp(rock(200 + i, 0.035 + 0.02 * hash(i, 491), '#8a98b8', 0.004)));
  IK.cosmicDust(G.atoms, { center: [0, 0, -3], size: [22, 12, 22], n: 320, cols: ['#ffe0b0', '#c8d8ff'], s: 0.05, speed: 0.01, op: 0.5 });
  { const RK = [[-5, -1.6, -6, 0.5, 2], [6, 2.4, -8, 0.7, 0], [-8, 2.8, -12, 0.9, 4]]; RK.forEach(([x, y, z, s, ci], i) => { const r = rock(210 + i, s, ICE[ci]); r.position.set(x, y, z); G.atoms.add(r); }); }

  // ================================================================ ATOM: an atom, then one proton (that falls apart)
  const atom = new THREE.Group(); G.atom.add(atom);
  const nucl = new THREE.Group(); atom.add(nucl);
  for (let i = 0; i < 14; i++) { const y = 1 - (i + 0.5) / 14 * 2, rr = Math.sqrt(1 - y * y), a = i * 2.39996; nucl.add(ball(0.24, i % 2 ? '#ff4a3a' : '#7a9ae0', Math.cos(a) * rr * 0.36, y * 0.36, Math.sin(a) * rr * 0.36, 0.012, 18)); }
  const orbits = [0, 1, 2].map((k) => { const g = new THREE.Group(); g.rotation.set(0.4 + k * 1.05, k * 0.7, 0.3 * k); atom.add(g);
    g.add(mesh(new THREE.TorusGeometry(2.3, 0.022, 8, 128), glowMat('#6ac8ff'), { cast: false })); const e = ball(0.13, '#aef0ff', 2.3, 0, 0, 0.008, 14); g.add(e); return { g, e }; });
  const proton = new THREE.Group(); proton.position.set(60, 0, 0); G.atom.add(proton);
  const pShellM = new THREE.MeshToonMaterial({ color: '#ff6a5a', transparent: true, opacity: 0.5, depthWrite: false, gradientMap: IK.PLANET_GRAD(), emissive: new THREE.Color('#7a1a10'), emissiveIntensity: 0.6 });
  const pShell = mesh(new THREE.SphereGeometry(1.25, 40, 28), pShellM, { cast: false }); pShell.renderOrder = 5; proton.add(pShell);
  const quarks = ['#ff3a3a', '#3ad85a', '#3a7aff'].map((col, i) => { const b = ball(0.33, col, Math.cos(i * 2.094 + 0.3) * 0.5, Math.sin(i * 2.094 + 0.3) * 0.5, 0, 0.014, 20); proton.add(b); return b; });
  IK.cosmicDust(G.atom, { center: [30, 0, -10], size: [110, 30, 40], n: 500, cols: ['#ffd8a0', '#a8d8ff'], s: 0.08, speed: 0.01, op: 0.5 });
  IK.nebula(G.atom, { pos: [30, 0, -120], size: 260, colors: ['#3a2a8a', '#8a2a5a', '#1a5a8a'], seed: 31, op: 0.4 });

  // ================================================================ ROW: planets, rocks, dead stars turn to dust
  const rowPl = frozen(2.4, { tint: '#b0c4e4' }); rowPl.position.set(-6.6, 0.7, -1); G.row.add(rowPl);
  const rowRocks = new THREE.Group(); rowRocks.position.set(0, -0.3, 0.5); G.row.add(rowRocks);
  [[0, 0, 0, 1.15], [1.5, 0.9, -0.6, 0.7], [-1.4, 0.7, 0.4, 0.6], [0.7, -1.1, 0.5, 0.5], [-0.9, -0.9, -0.7, 0.45]].forEach(([x, y, z, s], i) => { const r = rock(220 + i, s, ICE[i % 5]); r.position.set(x, y, z); r.rotation.set(i, i * 2, 0); rowRocks.add(r); });
  const rowDS = deadStar(2.1, { ei: 0.9 }); rowDS.position.set(6.6, 0.5, -1.2); G.row.add(rowDS);
  IK.cosmicDust(G.row, { center: [0, 0, -4], size: [50, 16, 24], n: 300, cols: ['#c8d8ff', '#ffc8a8'], s: 0.06, speed: 0.008, op: 0.45 });
  const ROWO = [{ o: rowPl, R: 2.4, at: wT('planetas', 0, 60), col: ['#bfe0ff', '#ffffff', '#8ab8ff'] }, { o: rowRocks, R: 1.6, at: wT('rocas'), col: ['#d8e4ff', '#ffe8c0', '#a8c0ff'] }, { o: rowDS, R: 2.1, at: wT('estrellas', 0, 62), col: ['#ffb070', '#ffd890', '#ff7a4a'] }];

  // ================================================================ DUST: everything turned to glowing dust; you, intact
  IK.cosmicDust(G.dust, { center: [0, 0, 20], size: [34, 18, 120], n: 2600, cols: ['#ffd890', '#9ad8ff', '#ffa8d8', '#ffffff'], s: 0.09, speed: 0.006, op: 0.95 });
  IK.cosmicDust(G.dust, { center: [0, 0, 20], size: [60, 30, 140], n: 900, cols: ['#ffe0a0', '#c8a8ff'], s: 0.3, speed: 0.004, op: 0.35 });
  IK.nebula(G.dust, { pos: [0, 0, -120], size: 300, colors: ['#4a2a8a', '#8a4a2a', '#2a4a8a'], seed: 41, op: 0.45 });

  // ================================================================ END: the half-light; far away, a black hole waits
  const bhFar = IK.blackHole({ size: 7, tilt: 0.3, spin: 0.5 }); G.end.add(bhFar);
  IK.cosmicDust(G.end, { center: [0, 0, -4], size: [26, 14, 26], n: 360, cols: ['#a8b0e8', '#d8b8ff'], s: 0.05, speed: 0.006, op: 0.5 });
  const FR_E3 = [A(HD, { yaw: -0.5, pitch: 0.08, d: 3.2, sx: 0.6, sy: 0.45, fov: 40 }), A(HD, { yaw: -0.25, pitch: 0.22, d: 15, sx: 0.62, sy: 0.52, fov: 40 })];
  bhFar.position.copy(onScreen(FR_E3[1], 0.24, 0.36, 260));

  // ---------------------------------------------------------------- small helpers
  // you floating: the body turns about its middle (C = local centre of the body), o.rx/ry/rz the turn, the rest goes to guy()
  function floatYou(t, set, C, o = {}) {
    const { rx = 0, ry = 0, rz = 0, ...g } = o;
    for (const k of Object.keys(g)) if (typeof g[k] === 'function') g[k] = g[k](t); // people.js takes numbers or keys, not functions
    guy(you, t, set, C[0], C[2], { ...g, y: 0, yaw: 0 });
    const r = you.root; r.rotation.order = 'YXZ'; r.rotation.set(val(rx, t), val(ry, t), val(rz, t));
    const s = r.scale.x, off = V(0, 0.95 * s, 0).applyEuler(r.rotation);
    r.position.copy(W3(set, C[0], C[1], C[2])).sub(off); r.updateMatrixWorld(true);
  }
  const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
  const motes = (C0, t, n, sx, sy, sz, col, size, speed = 0.3, kind = 'dust', op = 0.5) => { for (let i = 0; i < n; i++) { const u = ((t * speed * (0.6 + 0.8 * hash(i, 3)) + hash(i, 4)) % 1);
    spr(kind, C0.clone().add(V((hash(i, 5) - 0.5) * sx + (u - 0.5) * sx * 0.6, (hash(i, 6) - 0.5) * sy + Math.sin(t + i) * 0.1, (hash(i, 7) - 0.5) * sz)), size * (0.6 + 0.6 * hash(i, 8)), { op: op * Math.sin(PI * u), col, rot: i + t * 0.3 }); } };
  // cold breath: little clouds from your mouth
  const breath = (t, t0 = 0, per = 0.95, k = 1) => { if (k <= 0) return; const H = headW(you), f = you.head.getWorldDirection(V());
    for (let i = 0; i < 3; i++) { const u = ((t - t0) / per + i / 3) % 1; spr('smoke', H.clone().addScaledVector(f, 0.4 + 0.4 * u).add(V(0, -0.2 + 0.16 * u, 0)), (0.12 + 0.34 * u) * k, { op: 0.55 * Math.sin(PI * u) * k, col: '#e8f4ff', rot: i + t }); } };
  // frost on your hair and shoulders
  const frost = (k) => { if (k <= 0) return; const H = headW(you); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; spr('dust', H.clone().add(V(Math.cos(a) * 0.38, 0.28 + 0.1 * hash(i, 9), Math.sin(a) * 0.3)), 0.08 * k, { op: 0.9 * k, col: '#f0f8ff', rot: i }); } };
  const zzz = (t, k = 1) => { if (k <= 0) return; const H = headW(you); for (let i = 0; i < 3; i++) { const u = (t * 0.55 + i / 3) % 1; spr('zzz', H.clone().add(V(0.35 + 0.35 * u, 0.4 + 0.6 * u, 0.15)), (0.14 + 0.16 * u) * k, { op: Math.sin(PI * u) * k, rot: -0.2 }); } };
  // a star: a core, a halo, a spike (sprites) — for the dome, the last stars
  const starSpr = (Pw, s, col, k = 1, add = 1) => { if (k <= 0.01) return; spr('glow', Pw, s * 2.6 * k, { add: true, col, op: 0.55 * k * add, fog: false }); spr('spark', Pw, s * 1.4 * k, { add: true, col: '#ffffff', op: 0.95 * k, fog: false, rot: 0.2 }); spr('glow', Pw, s * 0.7 * k, { add: true, col: '#ffffff', op: k, fog: false }); };
  // crumble: an object shrinks and streams out as glowing particles (k 0 whole .. 1 gone)
  const crumble = (o, Cw, R, k, t, cols, n = 70) => { const kk = clamp01(k); o.visible = kk < 0.995; o.scale.setScalar((o.userData.s1 ?? 1) * (1 - 0.9 * E3(kk)) * (1 + 0.04 * Math.sin(t * 40) * pulse(kk, 0, 0.5, 0.1))); crumbleFx(Cw, R, kk, t, cols, n); };
  const crumbleFx = (Cw, R, kk, t, cols, n = 70) => { if (kk <= 0 || kk >= 1) return; for (let i = 0; i < n; i++) { const dn = V(hash(i, 511) - 0.5, hash(i, 512) - 0.5, hash(i, 513) - 0.5).normalize(), st = hash(i, 514) * 0.55, u = clamp01((kk - st) / 0.6);
      if (u <= 0 || u >= 1) continue; const p = Cw.clone().addScaledVector(dn, R * (1 - 0.6 * kk) + R * 2.2 * E3(u)).add(V(0, 0.6 * R * u * hash(i, 515), 0));
      spr(i % 3 ? 'spark' : 'glow', p, R * (0.13 + 0.12 * hash(i, 516)) * (1 - 0.5 * u), { add: true, col: cols[i % cols.length], op: Math.sin(PI * Math.min(1, u * 1.4)) * 0.95, fog: false, rot: t + i }); } };

  // word times (absolute seconds)
  const T = { billon: wT('billón'), anos: wT('años'), galaxias: wT('galaxias'), estirado: wT('estirado'), luz: wT('luz'), llega: wT('llega'),
    grandes: wT('grandes'), viven: wT('viven'), poco: wT('poco'), pequenas: wT('pequeñas'), enanas: wT('enanas'), billones: wT('billones'), proxima: wT('próxima'), vecina: wT('vecina'), sol: wT('sol'),
    gas: wT('gas'), acaba: wT('acaba'), n100: wT('100'), encienden: wT('encienden'), ultimas: wT('últimas'), una: wT('una', 0, 25), una2: wT('una', 1, 25), apagan: wT('apagan'),
    oscuras: wT('oscuras'), muertas: wT('estrellas', 0, 30), helados: wT('planetas'), agujeros: wT('agujeros'), enfria: wT('enfría'), cero: wT('cero'), n273: wT('273'), cero2: wT('cero', 1),
    vagas: wT('vagas'), restos: wT('restos'), planeta: wT('planeta'), preguntas: wT('preguntas'), vivio: wT('vivió'),
    agujero: wT('agujero'), tragarse: wT('tragarse'), muerta: wT('muerta'), ruido: wT('ruido'), nada: wT('nada'),
    materia: wT('materia'), deshaga: wT('deshaga'), protones: wT('protones'), desintegran: wT('desintegran'), polvo: wT('polvo'), menos: wT('menos'), tu: wT('tú'),
    luz2: wT('luz', 1), calor: wT('calor'), aun: wT('aun'), peor: wT('peor'), llegado: wT('llegado') };
  const C8C_CUT = T.luz - 0.14; // inside c8c: the stretching fabric, then you and the light that never arrives
  const ATOM_CUT = T.protones - 0.14; // inside atoms2: the atom, then one proton
  const offT = (j) => { // when the j-th dome star (in switch-off order) goes out
    if (j === 0) return T.una + 0.1; if (j === 1) return T.una2 + 0.05; if (j === 2) return T.una2 + 0.45; return T.apagan - 0.12 + (j - 3) / (DOME.length - 3) * 1.0; };
  DOME.forEach((s, i) => { s.off = offT(_ord.indexOf(i)); });
  // the three dome stars that go out first are the ones in view of off! (low over the camera side)
  [0, 1, 2].forEach((j) => { const s = DOME[_ord[j]]; s.d.set([0.35, -0.3, 0.1][j], [0.75, 0.82, 0.95][j], [0.6, 0.55, 0.3][j]).normalize(); s.s = 1.8; });

  // the c8c light wave: from off-screen left towards your hand; it stretches (redder) and never gets there
  const FR_C8C_B = [A(HD, { yaw: 1.05, pitch: 0.04, d: 3.0, sx: 0.64, sy: 0.45, fov: 40 }), A(HD, { yaw: 0.92, pitch: 0.05, d: 2.6, sx: 0.64, sy: 0.45, fov: 40 })];
  const WAVE0L = onScreen(FR_C8C_B[0], -0.1, 0.42, 3.4), WAVE0 = W3('deep', ...WAVE0L.toArray());

  // the last three stars (gas3): placed from its framing, to the right of you, at about your depth
  const FR_GAS3 = A(HD, { yaw: 0.5, pitch: 0.04, d: 3.1, sx: 0.34, sy: 0.46, fov: 40 });
  const NEWS = [[0.62, 0.3, 3.6], [0.8, 0.52, 4.4], [0.7, 0.66, 3.3]].map(([x, y, d]) => onScreen(FR_GAS3, x, y, d));
  // the blue giant (red!) and the red dwarfs (red2) are placed from the framings, beside you
  const STAR_BLUE = onScreen(A(HD, { yaw: -0.46, pitch: -0.06, d: 4.9, sx: 0.3, sy: 0.47, fov: 42 }), 0.74, 0.4, 5.2); blueG.position.copy(STAR_BLUE);
  const FR_RED2 = [A(HD, { yaw: 0.12, pitch: 0.04, d: 3.0, sx: 0.36, sy: 0.45, fov: 40 }), A(HD, { yaw: 0.2, pitch: 0.05, d: 2.7, sx: 0.36, sy: 0.45, fov: 40 })];
  const RD_POS = RDS.map(([sx, sy, d]) => onScreen(FR_RED2[0], sx, sy, d));

  // ================================================================ shots
  const shots = {
    // ---------------------------------------------------------------- «Un billón de años»: you adrift; the camera pulls back into an empty sky
    c8: { set: 'deep',
      cam: S.cams('deep', [S.move(A(HD, { yaw: 0.32, pitch: 0.05, d: 2.1, sx: 0.64, sy: 0.45, fov: 40 }), A(HD, { yaw: 0.5, pitch: 0.12, d: 4.9, sx: 0.66, sy: 0.5, fov: 40 }), { ease: 'out' })]),
      act(c) { const t = c.t;
        floatYou(t, 'deep', [0, 0, 0], { expr: [[0, 'tired'], [T.billon - 0.05, 'shock'], [T.anos + 0.3, 'sad']], at: [[0, 'cam'], [T.anos + 0.25, W3('deep', -5, 1.5, 5)]],
          pose: [[0, 'idle'], [T.billon, 'open', { dur: 0.35 }]], react: [[T.billon, 'take']], rz: (tt) => 0.1 * Math.sin(tt * 0.6) - 0.04, rx: (tt) => 0.05 * Math.sin(tt * 0.5), ry: 0.38 });
        const u = clamp01((t - 0.1) / 2.1); place(fgRock, W3('deep', lerp(2.0, -1.4, u), lerp(-0.55, -0.2, u), lerp(1.25, 1.6, u)), t * 1.3, { rx: t * 0.9 });
        light(W3('deep', 1.5, 1.2, 2), '#9ab8ff', 1.2, 8);
        c.focus = headW(you); } },
    // «Hace mucho que no ves otras galaxias»: you search with a hand over your eyes; far behind you the last smudges fade out
    c8b: { set: 'deep',
      cam: S.cams('deep', [S.move(FR_C8B[0], FR_C8B[1], { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(T.galaxias + 0.1, CT.c8c - 0.05, t);
        faint.forEach((g, i) => { g.visible = true; g.userData.setOp(0.7 * (1 - k) * (0.75 + 0.25 * Math.sin(t * 2.3 + i * 2))); g.userData.at(t); });
        floatYou(t, 'deep', [0, 0, 0], { expr: [[0, 'neutral'], [T.galaxias - 0.1, 'sad']], at: [[0, W3('deep', 5.5, 2.0, 5)], [CT.c8b + 0.85, W3('deep', -6, 2.0, 5)], [T.galaxias + 0.05, 'cam']],
          pose: [[0, 'salute'], [T.galaxias, 'shrug', { dur: 0.35 }]], react: [[T.galaxias + 0.1, 'shake']], rz: (tt) => 0.05 * Math.sin(tt * 0.7), ry: -0.28 });
        light(W3('deep', -1.5, 1.4, 2.5), '#9ab8ff', 1.0, 8);
        c.focus = headW(you); } },
    // «el universo se ha estirado tanto...»: the fabric of space stretches, the galaxies race away; cut: «...que su luz ya no te llega»
    c8c: { set: (c) => (c.t < C8C_CUT ? 'fab' : 'deep'),
      cam: S.cams('fab', [{ t1: C8C_CUT, ...S.move({ pos: [-4, 30, 74], look: [2, -4, -6], fov: 40 }, { pos: [6, 36, 92], look: [0, -4, -10], fov: 40 }, { ease: 'io' }) },
        { cut: true, set: 'deep', ...S.move(FR_C8C_B[0], FR_C8C_B[1], { ease: 'io' }) }]),
      dof: 0,
      act(c) { const t = c.t, k = E3(sstep(T.estirado - 0.25, C8C_CUT + 0.2, t));
        if (t < C8C_CUT) { const s = 1 + 1.7 * k; fabric.scale.set(s, 1, s);
          fabGal.forEach((g, n) => { g.visible = true; const [x, z] = g.userData.node; g.position.set(x * s, 3 + 1.5 * Math.sin(n + t * 0.4), z * s); g.userData.at(t); g.userData.setOp(1 - 0.55 * k);
            const Pw = W3('fab', g.position.x, g.position.y, g.position.z); spr('glow', Pw, 9 * (0.4 + 0.6 * k), { add: true, col: '#ff4a2a', op: 0.32 * k, fog: false }); });
          // little arrows: every galaxy runs away from every other
          c.focus = W3('fab', 0, 0, 0); }
        else {
          const a = sstep(C8C_CUT, T.llega + 0.05, t), die = sstep(T.llega, T.llega + 0.55, t);
          const hand = front(you, 0.5, 0.15, -0.45);
          floatYou(t, 'deep', [0, 0, 0], { expr: [[0, 'neutral'], [T.luz + 0.3, 'shock'], [T.llega + 0.25, 'sad']], at: [[0, WAVE0], [T.llega + 0.3, 'cam']], headPitch: 0.05,
            pose: [[0, 'idle'], [T.llega + 0.3, 'shrug', { dur: 0.4 }]], ry: yawTo(HD, WAVE0L.toArray()) * 0.55 + 1.0 * 0.45, rz: 0.04 * Math.sin(t) });
          const rk = sstep(T.luz, T.luz + 0.4, t) * (1 - sstep(T.llega + 0.15, T.llega + 0.5, t));
          if (rk > 0.01) reach(you, 1, front(you, 0.55, -0.05, -0.38).lerp(WAVE0, 0.12 * rk));
          // the wave: blue at first, stretched and red as it crawls on; it fades just short of your fingers
          const tip = front(you, 0.75, -0.05, -0.35), len = WAVE0.distanceTo(tip), dir = tip.clone().sub(WAVE0).normalize(), up = V(0, 1, 0), lam = lerp(0.32, 1.25, a), f = 0.86 * E3(a);
          const col = '#' + _c.set('#8ad8ff').lerp(new THREE.Color('#ff4a2a'), a).getHexString();
          for (let i = 0; i < 64; i++) { const s = i / 63 * f * len; const p = WAVE0.clone().addScaledVector(dir, s).addScaledVector(up, 0.16 * Math.sin((s / lam) * PI * 2 - t * 9));
            spr('glow', p, 0.13, { add: true, col, op: (0.95 - 0.5 * a) * (1 - die) * (0.4 + 0.6 * s / Math.max(0.1, f * len)), fog: false }); }
          if (die < 1) spr('glow', WAVE0.clone().addScaledVector(dir, f * len), 0.4, { add: true, col, op: 0.8 * (1 - die), fog: false });
          light(W3('deep', -1.2, 1.0, 1.4), col, 1.6 * (1 - die), 6);
          c.focus = headW(you); } } },
    // ---------------------------------------------------------------- «Las estrellas grandes viven poco»: a blue giant beside you blows up
    red: { set: 'stars',
      cam: S.cams('stars', [S.move(A(HD, { yaw: -0.42, pitch: -0.05, d: 5.2, sx: 0.29, sy: 0.47, fov: 42 }), A(HD, { yaw: -0.5, pitch: -0.08, d: 4.6, sx: 0.3, sy: 0.47, fov: 42 }), { ease: 'io' })]),
      act(c) { const t = c.t, b = t - T.poco, ex = clamp01(b / 0.3), BP = W3('stars', ...STAR_BLUE.toArray());
        blueG.visible = b < 0.12; if (blueG.visible) { const pz = 1 + 0.06 * Math.sin(t * 14) * sstep(T.viven - 0.1, T.poco, t) + 0.35 * E3(ex); blueG.scale.setScalar(pz); blueG.userData.look(t, { tint: '#b8d0ff', glow: '#5a9aff', glowK: 1, hs: 0.85, k: 1 + 0.6 * ex }); }
        light(BP, '#9ac0ff', b < 0 ? 3.2 : 7 * (1 - sstep(0, 1.2, b)) + 1, 14);
        if (b > 0) { const k = clamp01(b / 1.1);
          spr('glow', BP, 4 + 8 * E3(k), { add: true, col: '#cfe0ff', op: (1 - k) * 0.7, fog: false });
          spr('ring', BP, 2 + 16 * E3(k), { add: true, col: '#8ac0ff', op: 0.9 * (1 - k), fog: false }); spr('ring', BP, 1 + 9 * E3(clamp01((b - 0.15) / 0.9)), { add: true, col: '#ff9ad0', op: 0.7 * (1 - k), fog: false });
          for (let i = 0; i < 40; i++) { const dn = V(hash(i, 21) - 0.5, hash(i, 22) - 0.5, hash(i, 23) - 0.5).normalize(); spr('glow', BP.clone().addScaledVector(dn, 0.8 + 6.5 * E3(k) * (0.5 + hash(i, 24))), 0.5 + 0.7 * hash(i, 25), { add: true, col: ['#8ab8ff', '#ffffff', '#ff9ad0', '#ffd08a'][i % 4], op: (1 - k) * 0.9, fog: false }); }
          remnant.visible = true; remnant.position.copy(STAR_BLUE); remnant.userData.look(t, { hs: 0.5, k: 0.9 }); }
        floatYou(t, 'stars', [0, 0, 0], { expr: [[0, 'happy'], [T.viven, 'neutral'], [T.poco + 0.02, 'shock']], at: [[0, BP], [T.poco + 0.5, 'cam']],
          pose: [[0, 'idle'], [T.grandes, 'present', { dur: 0.35 }], [T.poco, 'cower', { dur: 0.12 }]], react: [[T.poco + 0.02, 'flinch', { amp: 0.6 }]], ry: yawTo(HD, STAR_BLUE.toArray()) * 0.7 - 0.42 * 0.3, rz: (tt) => 0.04 * Math.sin(tt) - 0.12 * pulse(tt, T.poco, T.poco + 0.8, 0.1) });
        IK.glow(you, 0.12 + 0.25 * (1 - sstep(T.poco, T.poco + 1, t)) * sstep(T.poco - 0.05, T.poco, t), '#9ac8ff');
        c.flash = 0.4 * pulse(t, T.poco, T.poco + 0.18, 0.03); c.shake = 0.04 * pulse(t, T.poco, T.poco + 0.7, 0.05); c.focus = headW(you); } },
    // «Las más pequeñas, las enanas rojas»: a red dwarf small as a ball in front of you; on «enanas rojas» more light up around
    red2: { set: 'stars',
      cam: S.cams('stars', [S.move(FR_RED2[0], FR_RED2[1], { ease: 'io' })]),
      act(c) { const t = c.t; const BALL = front(you, 0.62, -0.32, -0.55);
        floatYou(t, 'stars', [0, 0, 0], { expr: [[0, 'neutral'], [T.pequenas, 'happy'], [T.enanas + 0.1, 'shock'], [T.enanas + 0.8, 'happy']], at: [[0, rdHand], [T.enanas + 0.05, W3('stars', 5, 2.5, 3)], [T.enanas + 0.9, 'cam']], headPitch: [[0, 0.15], [T.enanas, 0]],
          pose: [[0, 'idle'], [T.enanas + 0.1, 'open', { dur: 0.3 }]], ry: 0.15, rz: 0.04 * Math.sin(t) });
        rdHand.visible = true; rdHand.position.copy(BALL.clone().sub(O.stars)); rdHand.userData.look(t, { hs: 0.75 });
        const poke = pulse(t, T.pequenas - 0.2, T.enanas - 0.05, 0.15); if (poke > 0) reach(you, -1, BALL.clone().lerp(front(you, 0.5, -0.2, -0.5), 0.25 + 0.12 * Math.sin(t * 9)), {});
        light(BALL, '#ff6a3a', 2.2, 4);
        rdMany.forEach((s, i) => { const t0 = T.enanas - 0.1 + i * 0.12, k = sstep(t0, t0 + 0.25, t); s.visible = k > 0.01; if (!s.visible) return; s.position.copy(RD_POS[i]); s.scale.setScalar(k); s.userData.look(t, { hs: 0.8 });
          if (t - t0 < 0.5) spr('ring', W3('stars', ...RD_POS[i].toArray()), RDS[i][3] * (1 + 6 * clamp01((t - t0) / 0.5)), { add: true, col: '#ff8a5a', op: 0.8 * (1 - clamp01((t - t0) / 0.5)), fog: false }); });
        c.focus = headW(you); } },
    // «pueden brillar billones de años»: time-lapse; you doze by the little red star, the sky wheels round, it keeps shining
    red3: { set: 'stars',
      cam: S.cams('stars', [S.move(A([0.3, HU - 0.3, 0], { yaw: 0.22, pitch: 0.1, d: 3.5, sx: 0.5, sy: 0.47, fov: 40 }), A([0.3, HU - 0.3, 0], { yaw: 0.04, pitch: 0.14, d: 3.1, sx: 0.5, sy: 0.47, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, a = t - CT.red3, spin = a * 0.6 + 2.4 * sstep(T.billones - 0.2, CT.red4, t) * (t - T.billones + 0.2);
        skyA.rotation.set(0.3, spin, 0.2);
        // the little red star floats beside you like a campfire; you warm your hand at it and doze off
        const D = W3('stars', 0.78, -0.12, 0.3); rdHand.visible = true; rdHand.position.copy(D.clone().sub(O.stars)); rdHand.scale.setScalar(1.15); rdHand.userData.look(t, { hs: 0.8, k: 1 + 0.05 * Math.sin(t * 3) });
        floatYou(t, 'stars', [-0.15, -0.3, 0], { sit: 1, expr: 'tired', at: D, headPitch: (tt) => 0.12 + 0.1 * Math.sin(tt * 2.2), headRoll: (tt) => 0.12 * Math.sin(tt * 1.1),
          pose: 'idle', ry: 0.55, rz: (tt) => 0.06 * Math.sin(tt * 0.8), rx: -0.08 });
        reach(you, 1, D.clone().add(V(-0.36, 0.06 + 0.03 * Math.sin(t * 2), 0.08)), { pole: [0.7, -1, -0.2] });
        light(D, '#ff6a3a', 1.1, 4); zzz(t, 1 - sstep(T.billones, T.billones + 0.3, t) * 0.4);
        for (let i = 0; i < 18; i++) { const u = (a * 0.9 + hash(i, 31)) % 1; spr('spark', W3('stars', (hash(i, 32) - 0.5) * 16, -2 + 9 * hash(i, 33), -6 - 8 * hash(i, 34)).add(V(Math.cos(spin + i) * 2, Math.sin(spin + i) * 1, 0)), 0.18, { add: true, col: '#ffffff', op: 0.6 * Math.sin(PI * u), fog: false }); }
        c.focus = headW(you); } },
    // «Como Próxima Centauri, la vecina más cercana del Sol»: travelling from Próxima to the old Sun; you wave across to it
    red4: { set: 'stars',
      cam: S.cams('stars', [S.move(A([-1.1, 0.55, -0.4], { yaw: 0.06, pitch: 0.06, d: 6.2, sx: 0.5, sy: 0.47, fov: 40 }), A([1.3, 0.62, -0.5], { yaw: -0.08, pitch: 0.05, d: 6.4, sx: 0.5, sy: 0.47, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t, PXw = W3('stars', ...PX.toArray()), SPw = W3('stars', ...SUNP.toArray());
        prox.visible = true; prox.position.copy(PX); prox.userData.look(t, { hs: 0.85 }); oldSun.visible = true; oldSun.position.copy(SUNP); oldSun.userData.look(t, { hs: 0.55, k: 0.85 });
        floatYou(t, 'stars', [0, 0, 0], { expr: [[0, 'happy'], [T.vecina, 'smirk'], [T.sol + 0.1, 'happy']], at: [[0, PXw], [T.vecina - 0.1, SPw], [T.sol + 0.5, 'cam']],
          pose: [[0, 'idle'], [T.proxima - 0.1, 'point', { dur: 0.3 }], [T.vecina, 'wave', { dur: 0.3 }], [T.sol + 0.6, 'hips', { dur: 0.4 }]], ry: (tt) => lerp(-0.45, 0.45, sstep(T.vecina - 0.3, T.vecina + 0.2, tt)), rz: 0.04 * Math.sin(t) });
        show(lb.prox, PXw.clone().add(V(0, 0.75, 0)), 0.065, 40, sstep(T.proxima - 0.1, T.proxima + 0.2, t)); show(lb.sun, SPw.clone().add(V(0, 0.42, 0)), 0.065, 40, sstep(T.sol - 0.1, T.sol + 0.2, t));
        const k = sstep(T.vecina, T.sol + 0.1, t); for (const i of proxDots) { const u = (i + 0.5) / proxDots.length; if (u > k) continue; spr('glow', PXw.clone().lerp(SPw, u).add(V(0, -0.65 * Math.sin(PI * u), 0)), 0.09, { add: true, col: '#ffd43b', op: 0.9, fog: false }); }
        light(PXw, '#ff6a3a', 2.6, 6); light(SPw, '#cfe0ff', 1.6, 5);
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Pero el gas para formar estrellas nuevas se acaba»: you grab a wisp; the gas frays and thins out
    gas: { set: 'neb',
      cam: S.cams('neb', [S.truck(null, A(HD, { yaw: 0.28, pitch: -0.14, d: 3.6, sx: 0.4, sy: 0.46, fov: 40 }), 1.1, { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(T.acaba - 0.35, CT.gas2, t);
        nebAt(t, 1 - 0.6 * k, k);
        const W0 = W3('neb', -1.0, 0.35, 1.2);
        floatYou(t, 'neb', [0, 0, 0], { expr: [[0, 'happy'], [T.acaba - 0.1, 'shock'], [T.acaba + 0.45, 'sad']], at: [[0, W0], [T.acaba + 0.5, 'cam']],
          pose: [[0, 'idle'], [T.acaba + 0.4, 'shrug', { dur: 0.4 }]], ry: 0.05, rz: 0.04 * Math.sin(t) });
        const g = pulse(t, T.gas - 0.3, T.acaba + 0.4, 0.2); if (g > 0) reach(you, -1, W0.clone().lerp(front(you, 0.5, 0.3, -0.4), 0.35 + 0.1 * Math.sin(t * 3)), {});
        for (let i = 0; i < 8; i++) { const u = clamp01((t - T.acaba + 0.2) / 0.9); spr('smoke', W0.clone().add(V((hash(i, 41) - 0.5) * 0.9 * (1 + 2 * u), (hash(i, 42) - 0.5) * 0.6 + 0.4 * u, (hash(i, 43) - 0.5) * 0.6)), 0.5 + 0.4 * u, { add: true, col: ['#ff6aa8', '#3ad8c8', '#8a6aff'][i % 3], op: 0.5 * (1 - u), rot: i + t * 0.3, fog: false }); }
        light(W3('neb', -1.5, 1.5, 2), '#ff8ad0', 1.4, 8);
        c.focus = headW(you); } },
    // «Dentro de unos 100 billones de años»: the thin last wisps; you small under the counter
    gas2: { set: 'neb', dof: 0,
      cam: S.cams('neb', [S.move(A(HD, { yaw: -0.25, pitch: 0.12, d: 11, sx: 0.66, sy: 0.6, fov: 40 }), A(HD, { yaw: -0.15, pitch: 0.22, d: 14, sx: 0.66, sy: 0.6, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t; nebAt(t, 0.32, 1);
        floatYou(t, 'neb', [0, 0, 0], { expr: [[0, 'sad'], [T.n100 + 0.3, 'neutral']], at: [[0, W3('neb', -3, 4, -6)], [T.n100 + 0.4, 'cam']], pose: [[0, 'pocket']], ry: -0.2, rz: 0.06 * Math.sin(t * 0.8), rx: 0.05 });
        c.focus = headW(you); } },
    // «se encienden las últimas»: three little stars switch on beside you, one after another
    gas3: { set: 'neb',
      cam: S.cams('neb', [S.push(null, FR_GAS3, 0.88, { ease: 'io' })]),
      act(c) { const t = c.t; nebAt(t, 0.3, 1);
        let lit = 0; NEWS.forEach((p, i) => { const t0 = [T.encienden + 0.05, T.encienden + 0.3, T.ultimas + 0.05][i], k = sstep(t0, t0 + 0.18, t); lit += k; const Pw = W3('neb', ...p.toArray());
          if (k > 0) { starSpr(Pw, 0.22, '#ffd08a', k * (1 + 0.6 * pulse(t, t0, t0 + 0.35, 0.05))); if (t - t0 < 0.45) spr('ring', Pw, 0.3 + 2.2 * clamp01((t - t0) / 0.45), { add: true, col: '#ffe0a0', op: 0.9 * (1 - clamp01((t - t0) / 0.45)), fog: false }); } });
        floatYou(t, 'neb', [0, 0, 0], { expr: [[0, 'neutral'], [T.encienden + 0.1, 'shock'], [T.ultimas + 0.35, 'happy']], at: W3('neb', ...NEWS[1].toArray()), pose: [[0, 'idle'], [T.encienden + 0.15, 'open', { dur: 0.3 }]], react: [[T.encienden + 0.08, 'take']], ry: 0.95, rz: 0.03 * Math.sin(t) });
        light(W3('neb', ...NEWS[1].toArray()).lerp(headW(you), 0.4), '#ffc880', 0.45 * lit, 6); IK.glow(you, 0.03 * lit, '#ffb060');
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Y una a una...»: from below, the dome of stars over you; they go out one by one
    off: { set: 'off',
      cam: S.cams('off', [S.move(A(HD, { yaw: 0.05, pitch: -0.6, d: 3.4, sx: 0.34, sy: 0.57, fov: 44 }), A(HD, { yaw: 0.2, pitch: -0.68, d: 3.1, sx: 0.36, sy: 0.57, fov: 44 }), { ease: 'io' })]),
      act(c) { const t = c.t; const lit = domeAt(t);
        floatYou(t, 'off', [0, 0, 0], { expr: [[0, 'happy'], [T.una + 0.15, 'neutral'], [T.una2 + 0.1, 'sad']], at: [[0, domeP(DOME[_ord[0]])], [T.una + 0.25, domeP(DOME[_ord[1]])], [T.una2 + 0.2, domeP(DOME[_ord[2]])]], headPitch: -0.3,
          pose: 'pocket', react: [[T.una + 0.12, 'flinch', { amp: 0.25 }], [T.una2 + 0.08, 'flinch', { amp: 0.25 }]], ry: 0.15, rz: 0.03 * Math.sin(t) });
        light(W3('off', 0, 6, 3), '#dfe8ff', 0.5 + 1.6 * lit, 14); c.focus = headW(you); } },
    // «se apagan»: close on you; the last lights behind you go, the glow on your face with them
    off2: { set: 'off',
      cam: S.cams('off', [S.push(null, A(HD, { yaw: -0.3, pitch: -0.1, d: 2.2, sx: 0.42, sy: 0.44, fov: 40 }), 0.88, { ease: 'io' })]),
      act(c) { const t = c.t; const lit = domeAt(t);
        floatYou(t, 'off', [0, 0, 0], { expr: [[0, 'sad'], [T.apagan + 0.3, 'tired']], at: [[0, W3('off', 2, 6, -4)], [T.apagan + 0.15, W3('off', -3, 5, -3)], [T.apagan + 0.6, 'cam']], headPitch: [[0, -0.2], [T.apagan + 0.5, 0.05, { dur: 0.4 }]],
          pose: 'pocket', ry: -0.3, rz: 0.03 * Math.sin(t) });
        light(W3('off', 0.5, 4, 2), '#dfe8ff', 0.3 + 2.2 * lit, 10); IK.glow(you, 0.1 * lit, '#cfe0ff'); c.focus = headW(you); } },
    // ---------------------------------------------------------------- «El universo se queda a oscuras»: the camera flies away; you, a speck in the dark
    dark: { set: 'dark',
      cam: S.cams('dark', [{ fn: (u) => { const e = E3(sstep(0.0, 1, u)), d = 3.2 * Math.pow(46 / 3.2, e); const fr = A(HD, { yaw: 0.25 + 0.35 * e, pitch: 0.06 + 0.2 * e, d, sx: lerp(0.5, 0.42, e), sy: 0.47, fov: 40 }); return { pos: fr.pos, look: fr.look, fov: 40 }; }, meta: { move: 'pull', size: 'ms' } }]),
      act(c) { const t = c.t;
        floatYou(t, 'dark', [0, 0, 0], { expr: [[0, 'sad'], [T.oscuras, 'tired']], at: [[0, W3('dark', 6, 3, 4)], [CT.dark + 0.8, W3('dark', -6, 2, 5)], [T.oscuras + 0.3, 'cam']], pose: [[0, 'pocket'], [T.oscuras, 'cower', { dur: 0.5 }]], sit: (tt) => 0.6 * sstep(T.oscuras, T.oscuras + 0.6, tt), ry: 0.3, rz: (tt) => 0.05 * Math.sin(tt * 0.6), rx: 0.05 });
        darkObjs(t); c.focus = headW(you); } },
    // «Solo quedan estrellas muertas, planetas helados»: a travelling past the corpses of stars, then the frozen planets
    dark2: { set: 'dark', dof: 0,
      cam: S.cams('dark', [S.move({ pos: [-17.5, 1.2, 4], look: [-12.5, -0.2, -17], fov: 40 }, { pos: [7.5, 2.0, 7], look: [11, 0.4, -19], fov: 40 }, { ease: 'io' })]),
      act(c) { const t = c.t; darkObjs(t);
        const kd = sstep(T.muertas - 0.2, T.muertas + 0.4, t), kp = sstep(T.helados - 0.25, T.helados + 0.35, t);
        DS.forEach((d, i) => { d.userData.mat.emissiveIntensity = (0.5 + 0.5 * kd) * (0.85 + 0.15 * Math.sin(t * 2 + i)); });
        FP.forEach((p) => { if (p.userData.atmo) p.userData.atmo.material.uniforms.uI.value = 0.6 + 0.8 * kp; });
        c.focus = W3('dark', 0, 0, -18); } },
    // «y agujeros negros»: the black hole lights its disk
    dark3: { set: 'darkBH', dof: 0,
      cam: S.cams('darkBH', [S.move({ pos: [-6, 5, -38], look: [1.6, 0.6, -70], fov: 40 }, { pos: [-4.2, 4.1, -45], look: [1.8, 0.7, -70], fov: 40 }, { ease: 'io' })]),
      act(c) { const t = c.t; darkObjs(t); const k = sstep(T.agujeros - 0.2, T.agujeros + 0.4, t); BH1.userData.setOp(0.35 + 0.65 * k); BH1.userData.at(t);
        c.shake = 0.01 * pulse(t, T.agujeros, T.agujeros + 0.6, 0.1); c.focus = W3('dark', 2, 1, -70); } },
    // ---------------------------------------------------------------- «Todo se enfría hacia el cero absoluto»: the thermometer plunges; you shiver beside it
    cold: { set: 'cold',
      cam: S.cams('cold', [S.orbit([0.6, 0.45, 0], { yaw: 0.22, pitch: 0.03, d: 6.6, sx: SX(0.5), sy: 0.46, fov: 40 }, -0.18, { ease: 'io' })]),
      act(c) { const t = c.t; thermoAt(t); const cold = sstep(CT.cold, T.cero + 0.6, t);
        floatYou(t, 'cold', YCOLD, { expr: [[0, 'neutral'], [T.enfria, 'shock'], [T.cero + 0.4, 'tired']], at: [[0, W3('cold', -0.2, tY(tempAt(t)), 0.2)], [T.cero + 0.6, 'cam']], mouth: (tt) => 0.1 + 0.1 * Math.abs(Math.sin(tt * 34)) * cold,
          pose: 'idle', ry: -0.35, rz: (tt) => 0.03 * Math.sin(tt * 47) * cold + 0.03 * Math.sin(tt) });
        crossArms(you, sstep(T.enfria - 0.1, T.enfria + 0.4, t)); breath(t, CT.cold, 0.9, cold); frost(cold * 0.6);
        c.focus = W3('cold', 0.8, 0.5, 0); } },
    // «273 grados bajo cero»: the column hits the bottom mark and freezes; you, frosted, blow on your hands
    cold2: { set: 'cold',
      cam: S.cams('cold', [S.move(AF([-1.7, -0.2, 3.6], [0.45, -0.3, 0], { sx: 0.5, sy: 0.5, fov: 40 }), AF([-1.4, 0.05, 3.3], [0.55, -0.2, 0], { sx: 0.5, sy: 0.5, fov: 40 }), { ease: 'io' })]),
      act(c) { const t = c.t; thermoAt(t); const z = sstep(T.n273 + 1.0, T.n273 + 1.5, t);
        floatYou(t, 'cold', YCOLD, { expr: [[0, 'tired'], [T.n273 + 1.3, 'shock'], [T.cero2 + 0.2, 'tired']], at: [[0, W3('cold', -0.2, TB, 0.2)], [T.cero2, 'cam']], mouth: (tt) => 0.12 + 0.12 * Math.abs(Math.sin(tt * 36)),
          pose: 'idle', ry: -0.55, rz: (tt) => 0.035 * Math.sin(tt * 51) });
        handsToMouth(t, sstep(T.cero2 - 0.6, T.cero2 - 0.2, t)); if (t < T.cero2 - 0.4) crossArms(you, 1);
        breath(t, CT.cold2, 0.8, 1); frost(0.6 + 0.4 * z);
        if (z > 0) { const Pw = W3('cold', -0.22, TB, 0.12); spr('ring', Pw, 0.3 + 1.2 * z, { add: true, col: '#bfe8ff', op: 0.9 * (1 - z) + 0.15, fog: false }); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; spr('star', Pw.clone().add(V(Math.cos(a) * (0.2 + 0.5 * z), Math.sin(a) * (0.2 + 0.5 * z), 0.1)), 0.08 * z, { col: '#e8f8ff', op: 0.9, rot: a }); } }
        c.focus = W3('cold', 0.4, 0, 0); } },
    // ---------------------------------------------------------------- «Durante una eternidad, vagas entre restos fríos»: a travelling beside you, drifting through the debris
    drift: { set: 'debris',
      cam: S.cams('debris', [S.follow((t) => [xDrift(t), HU, 0], { yaw: 0.32, pitch: 0.05, d: 4.3, sx: SX(0.42), sy: 0.46, fov: 40 })]),
      act(c) { const t = c.t, X = xDrift(t);
        DEB.forEach((d) => { d.r.rotation.set(d.r0.x + d.w.x * t, d.r0.y + d.w.y * t, d.r0.z + d.w.z * t); });
        FGD.forEach((r, i) => { r.rotation.set(t * 0.4 + i, t * 0.3, 0); });
        floatYou(t, 'debris', [X, 0, 0], { expr: [[0, 'bored'], [T.restos, 'neutral'], [T.restos + 0.6, 'sad']], at: [[0, W3('debris', X + 3, 1, 4)], [T.restos - 0.3, nudge], [T.restos + 0.7, 'cam']],
          pose: [[0, 'pocket'], [T.restos + 0.6, 'idle', { dur: 0.4 }]], rx: -0.12, ry: (tt) => 0.25 + 0.06 * Math.sin(tt * 0.5), rz: (tt) => -0.22 + 0.06 * Math.sin(tt * 0.7) });
        // the chunk that drifts into your face; you push it away and it spins off
        const tp = T.restos + 0.05, H = headW(you); let NP;
        if (t < tp) NP = H.clone().add(V(0.95 - 0.55 * sstep(CT.drift, tp, t), 0.05, 0.55)); else { const a = t - tp; NP = H.clone().add(V(0.4 + 1.6 * a, 0.05 + 0.6 * a, 0.55 + 0.4 * a)); }
        place(nudge, NP, t * 0.8, { rx: t * (t < tp ? 0.5 : 4) }); const pk = pulse(t, tp - 0.3, tp + 0.25, 0.1); if (pk > 0) reach(you, -1, NP.clone().lerp(front(you, 0.4, 0.4, -0.3), 0.15), {});
        c.focus = H; } },
    // «A veces pasas junto a un planeta muerto...»: the camera sinks to show the ruined city under you
    drift2: { set: 'ruin', dof: 0,
      cam: S.cams('ruin', [S.move(AF([-5.6, 9.6, 7.4], [YRUIN[0], YRUIN[1] + HU, YRUIN[2]], { sx: 0.62, sy: 0.4, fov: 40 }), AF([-12.5, 11.0, 16.5], [YRUIN[0] - 1.0, YRUIN[1] - 2.5, YRUIN[2]], { sx: 0.56, sy: 0.5, fov: 42 }), { ease: 'io' })]),
      act(c) { const t = c.t;
        floatYou(t, 'ruin', YRUIN, { expr: [[0, 'neutral'], [T.planeta, 'sad']], at: [[0, W3('ruin', -5, 9, 6)], [T.planeta - 0.4, W3('ruin', -2, 1, 2)]], headPitch: [[0, 0], [T.planeta - 0.3, 0.35, { dur: 0.5 }]],
          pose: 'pocket', ry: -0.6, rx: 0.12, rz: (tt) => 0.05 * Math.sin(tt * 0.6) });
        c.focus = headW(you); } },
    // «...y te preguntas quién vivió allí»: from the empty plaza up at you, between the broken towers
    drift3: { set: 'ruin',
      cam: S.cams('ruin', [S.move(AF([-0.6, 2.25, 4.35], [YRUIN3[0], YRUIN3[1] + HU, YRUIN3[2]], { sx: 0.64, sy: 0.42, fov: 42 }), AF([-0.3, 2.0, 4.0], [YRUIN3[0], YRUIN3[1] + HU, YRUIN3[2]], { sx: 0.64, sy: 0.43, fov: 42 }), { ease: 'io' })]),
      act(c) { const t = c.t; if (ruinPl.userData.atmo) ruinPl.userData.atmo.visible = false; // down here we are inside the haze shell: hide it
        floatYou(t, 'ruin', YRUIN3, { expr: [[0, 'sad'], [T.vivio + 0.2, 'neutral']], at: [[0, W3('ruin', ...LAMP.toArray())], [T.preguntas + 0.3, W3('ruin', ...SIGN.toArray())], [T.vivio, W3('ruin', -7, 5.5, 3)]],
          pose: [[0, 'pocket'], [T.preguntas, 'think', { dur: 0.5 }]], ry: -0.55, rx: 0.08, rz: (tt) => 0.04 * Math.sin(tt * 0.6) });
        motes(W3('ruin', -0.5, 1.6, 1.5), t, 20, 7, 3, 4, '#e8f0ff', 0.05, 0.2, 'dust', 0.45);
        light(W3('ruin', -1.5, 3.5, 4), '#b8c8ff', 1.2, 9);
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Ves a un agujero negro tragarse una estrella muerta»: it spirals in, stretched, and is gone
    bh: { set: 'bh',
      cam: S.cams('bh', [S.move(FR_BH[0], FR_BH[1], { ease: 'io' })]),
      act(c) { const t = c.t; bhAt(t); const u = swallowU(t), VP = victimAt(t);
        victim.visible = u < 0.995; victim.position.copy(VP); const dv = BHP.clone().sub(VP).normalize(); victim.quaternion.setFromUnitVectors(V(1, 0, 0), dv); victim.scale.set(1 + 2.4 * u * u, 1 - 0.6 * u, 1 - 0.6 * u);
        if (u > 0.3 && u < 1) for (let i = 0; i < 10; i++) { const w = i / 10; spr('glow', W3('bh', ...VP.clone().lerp(BHP, w * 0.9).toArray()), 0.22 * (1 - w), { add: true, col: '#ff8a3a', op: 0.7 * u * (1 - w), fog: false }); }
        const gl = pulse(t, T.muerta, T.muerta + 0.6, 0.08); if (gl > 0) spr('glow', W3('bh', ...BHP.toArray()), 4.5 * gl, { add: true, col: '#ffb060', op: 0.6 * gl, fog: false });
        floatYou(t, 'bh', [0, 0, 0], { expr: [[0, 'neutral'], [T.tragarse, 'shock'], [T.muerta + 0.4, 'sad']], at: [[0, W3('bh', ...VP.toArray())], [T.muerta + 0.2, W3('bh', ...BHP.toArray())]],
          pose: [[0, 'idle'], [T.tragarse + 0.1, 'cower', { dur: 0.3 }]], ry: yawTo(HD, BHP.toArray()) * 0.6, rz: 0.03 * Math.sin(t) });
        light(W3('bh', ...BHP.toArray()), '#ff8a3a', 3.5, 18); c.focus = headW(you); } },
    // «Sin un ruido»: you cup your ear; nothing
    bh2: { set: 'bh',
      cam: S.cams('bh', [S.push(null, A(HD, { yaw: 1.2, pitch: 0.04, d: 2.4, sx: 0.66, sy: 0.44, fov: 40 }), 0.9, { ease: 'io' })]),
      act(c) { const t = c.t; bhAt(t);
        floatYou(t, 'bh', [0, 0, 0], { expr: [[0, 'neutral'], [T.ruido + 0.25, 'sad']], at: [[0, W3('bh', 3.5, 0.9, 4.5)], [T.ruido + 0.3, 'cam']], pose: 'idle', react: [[T.ruido + 0.2, 'shake']], ry: 0.75, rz: 0.03 * Math.sin(t) });
        scratchHead(you, t, sstep(CT.bh2 + 0.05, CT.bh2 + 0.35, t), 1);
        light(W3('bh', ...BHP.toArray()), '#ff8a3a', 3.2 + 0.6 * Math.sin(t * 7), 18); c.focus = headW(you); } },
    // «Sin dejar nada»: the black hole alone; the last spark at its edge goes out
    bh3: { set: 'bhC', dof: 0,
      cam: S.cams('bhC', [S.push(null, A(BHP.toArray(), { yaw: 0.3, pitch: 0.16, d: 6.2, sx: 0.5, sy: 0.5, fov: 40 }), 0.85, { ease: 'io' })]),
      act(c) { const t = c.t; bhAt(t, 1 - 0.25 * sstep(T.nada, T.nada + 0.6, t)); const k = sstep(CT.bh3, T.nada + 0.05, t);
        const sp = BHP.clone().add(V(0.9 * (1 - k), 0.25 * (1 - k), 0.3)); if (k < 1) spr('glow', W3('bh', ...sp.toArray()), 0.35 * (1 - k * 0.7), { add: true, col: '#ffd090', op: 1 - k * 0.5, fog: false });
        const r = clamp01((t - T.nada - 0.05) / 0.5); if (r > 0 && r < 1) spr('ring', W3('bh', ...BHP.toArray()), 0.5 + 2 * r, { add: true, col: '#ffb070', op: 0.7 * (1 - r), fog: false });
        c.focus = W3('bh', ...BHP.toArray()); } },
    // ---------------------------------------------------------------- «Y puede que hasta la materia se deshaga»: the rock in your hand crumbles into light
    atoms: { set: 'atoms',
      cam: S.cams('atoms', [S.push(null, A([0.12, HU - 0.25, 0.25], { yaw: 0.38, pitch: 0.12, d: 2.6, sx: 0.5, sy: 0.45, fov: 40 }), 0.72, { ease: 'io' })]),
      act(c) { const t = c.t, k = sstep(T.deshaga - 0.1, CT.atoms2 + 0.1, t);
        floatYou(t, 'atoms', [0, 0, 0], { expr: [[0, 'neutral'], [T.materia, 'smirk'], [T.deshaga, 'shock']], at: rockHand, headPitch: 0.25, pose: 'hold', react: [[T.deshaga + 0.05, 'take']], ry: 0.25, rz: 0.03 * Math.sin(t) });
        const RP = front(you, 0.5, -0.12, -0.42); place(rockHand, RP, t * 0.3, { rx: 0.4, s: 1 - 0.75 * E3(k) }); reach(you, -1, RP.clone().add(V(0, -0.1, 0)), {});
        chips.forEach((ch, i) => { const t0 = T.deshaga - 0.05 + i * 0.06, a = t - t0; if (a < 0) return; ch.visible = a < 1.4; place(ch, RP.clone().add(V((hash(i, 61) - 0.5) * 0.3 * (1 + a), -0.5 * a * a - 0.05 + (hash(i, 62) - 0.3) * 0.2 * a, (hash(i, 63) - 0.5) * 0.3 * (1 + a))), a * 5 + i, { rx: a * 7, s: 1 - 0.6 * clamp01(a / 1.4) }); });
        crumbleFx(RP, 0.15, k * 0.9, t, ['#ffe08a', '#bfe0ff', '#ffffff'], 40);
        light(RP.clone().add(V(0, -0.25, 0.1)), '#ffd8a0', 0.45 * k, 2.5); c.focus = RP.clone().lerp(headW(you), 0.6); } },
    // «algunos físicos creen que los protones...»: inside the rock, an atom; cut: one proton, «...con el tiempo, se desintegran»
    atoms2: { set: 'atom', dof: 0,
      cam: S.cams('atom', [{ t1: ATOM_CUT, ...S.orbit([0, 0, 0], { yaw: -0.3, pitch: 0.22, d: 7.2, sx: SX(0.5), sy: 0.5, fov: 40 }, 0.5, { ease: 'io' }) },
        { cut: true, ...S.push(null, A([60, 0, 0], { yaw: 0.2, pitch: 0.06, d: 7.8, sx: 0.62, sy: 0.52, fov: 40 }), 0.82, { ease: 'io' }) }]),
      act(c) { const t = c.t;
        if (t < ATOM_CUT) { atom.rotation.set(0.2, t * 0.4, 0); nucl.rotation.set(t * 0.5, t * 0.7, 0); orbits.forEach((o, k) => { const a = t * (3 + k) + k * 2; o.e.position.set(Math.cos(a) * 2.3, Math.sin(a) * 2.3, 0); spr('glow', o.e.getWorldPosition(V()), 0.6, { add: true, col: '#8ae8ff', op: 0.8, fog: false }); });
          spr('glow', W3('atom', 0, 0, 0), 2.6, { add: true, col: '#ff9a7a', op: 0.35, fog: false });
          c.focus = W3('atom', 0, 0, 0); }
        else { const sh = pulse(t, T.desintegran - 0.35, T.desintegran + 0.1, 0.08), b = clamp01((t - T.desintegran - 0.05) / 0.9);
          proton.position.set(60 + 0.06 * Math.sin(t * 50) * sh, 0.06 * Math.cos(t * 43) * sh, 0); proton.rotation.set(0, t * 0.6, t * 0.3);
          pShell.visible = b < 0.98; pShell.scale.setScalar(1 + 0.8 * E3(b)); pShellM.opacity = 0.5 * (1 - b);
          quarks.forEach((q, i) => { const a = i * 2.094 + 0.3; q.position.set(Math.cos(a) * (0.5 + 3.5 * E3(b)), Math.sin(a) * (0.5 + 3.5 * E3(b)), 0); q.scale.setScalar(1 - 0.85 * b); q.visible = b < 0.98;
            if (b < 0.2) spr('glow', q.getWorldPosition(V()), 0.6, { add: true, col: ['#ff7a7a', '#7aff9a', '#7aa8ff'][i], op: 0.5, fog: false }); });
          if (b > 0) { spr('glow', W3('atom', 60, 0, 0), 3 + 4 * b, { add: true, col: '#fff0d0', op: 0.9 * (1 - b), fog: false }); spr('ring', W3('atom', 60, 0, 0), 1 + 7 * E3(b), { add: true, col: '#ffd0a0', op: 0.9 * (1 - b), fog: false });
            for (let i = 0; i < 30; i++) { const dn = V(hash(i, 71) - 0.5, hash(i, 72) - 0.5, (hash(i, 73) - 0.5) * 0.5).normalize(); spr('spark', W3('atom', 60, 0, 0).addScaledVector(dn, 0.6 + 5 * E3(b) * (0.5 + hash(i, 74))), 0.25 * (1 - b), { add: true, col: ['#ffe08a', '#ffffff', '#ff9a7a'][i % 3], op: 1 - b, fog: false }); } }
          show(lb.proton, W3('atom', 60, 1.55, 0), 0.06, 40, sstep(T.protones, T.protones + 0.25, t) * (1 - sstep(T.desintegran, T.desintegran + 0.2, t)));
          c.shake = 0.012 * sh; c.flash = 0.25 * pulse(t, T.desintegran + 0.05, T.desintegran + 0.3, 0.04); c.focus = W3('atom', 60, 0, 0); } } },
    // «Planetas, rocas, estrellas muertas...»: one by one they fall apart into glowing dust (a travelling along the row)
    atoms3: { set: 'row', dof: 0,
      cam: S.cams('row', [S.move({ pos: [-3.0, 2.2, 14.2], look: [-1.8, 0.3, -1], fov: 40 }, { pos: [2.8, 1.5, 12.6], look: [1.9, 0.4, -1], fov: 40 }, { ease: 'io' })]),
      act(c) { const t = c.t; ROWO.forEach((r, i) => { const k = sstep(r.at - 0.05, r.at + 1.4, t), Cw = W3('row', ...r.o.position.toArray()); crumble(r.o, Cw, r.R, k, t, r.col, 90);
          // what is left: a cloud of glowing grains that hangs where the thing was
          const L = sstep(r.at + 0.2, r.at + 1.1, t); if (L > 0) for (let n = 0; n < 60; n++) { const dn = V(hash(n + i * 50, 531) - 0.5, hash(n + i * 50, 532) - 0.5, hash(n + i * 50, 533) - 0.5).normalize(), rr = r.R * (0.25 + 1.1 * Math.pow(hash(n + i * 50, 534), 0.6)) * (0.8 + 0.25 * L);
            spr(n % 4 ? 'spark' : 'glow', Cw.clone().addScaledVector(dn, rr).add(V(0.15 * Math.sin(t * 0.7 + n), 0.12 * Math.cos(t * 0.6 + n), 0)), r.R * (0.12 + 0.12 * hash(n, 535)), { add: true, col: r.col[n % 3], op: 0.8 * L * (0.6 + 0.4 * Math.sin(t * 3 + n)), fog: false, rot: n + t }); }
          if (L > 0) spr('glow', Cw, r.R * 3.2, { add: true, col: r.col[0], op: 0.22 * L, fog: false }); });
        rowDS.userData.mat.emissiveIntensity = 0.9 + 0.6 * pulse(t, ROWO[2].at - 0.1, ROWO[2].at + 0.8, 0.2);
        c.focus = W3('row', 0, 0, 0); } },
    // «todo se convertiría en polvo de partículas»: flying through the glowing dust
    atoms4: { set: 'dust', dof: 0,
      cam: S.cams('dust', [S.move({ pos: [0.6, 1.2, 74], look: [0, 0.5, 40], fov: 44, roll: 0.06 }, { pos: [-0.4, 0.8, 30], look: [0, 0.6, -8], fov: 42, roll: -0.04 }, { ease: 'lin' })]),
      act(c) { const t = c.t, k = pulse(t, T.polvo - 0.2, CT.atoms5, 0.3);
        for (let i = 0; i < 40; i++) { const u = ((t - CT.atoms4) * 0.45 + hash(i, 81)) % 1, z = lerp(70, 10, ((t - CT.atoms4) / 2.88 + hash(i, 82)) % 1);
          spr('glow', W3('dust', (hash(i, 83) - 0.5) * 8, (hash(i, 84) - 0.5) * 4.5, z), 0.25 + 0.5 * hash(i, 85), { add: true, col: ['#ffd890', '#9ad8ff', '#ffa8d8'][i % 3], op: (0.5 + 0.5 * k) * Math.sin(PI * u), fog: false }); }
        c.focus = W3('dust', 0, 0.6, 20); } },
    // «Todo... menos tú»: you, intact, floating in the dust; you look at your hands, then at us
    atoms5: { set: 'dust',
      cam: S.cams('dust', [S.push(null, A(HD, { yaw: 0.2, pitch: 0.05, d: 4.4, sx: 0.5, sy: 0.45, fov: 40 }), 0.58, { ease: 'io' })]),
      act(c) { const t = c.t, hk = pulse(t, T.menos - 0.35, T.tu + 0.35, 0.15);
        floatYou(t, 'dust', [0, 0, 0], { expr: [[0, 'neutral'], [CT.atoms5 + 0.3, 'shock'], [T.tu + 0.2, 'smirk']], at: [[0, W3('dust', 4, 2, 3)], [T.menos - 0.35, front(you, 0.5, 0, -0.5)], [T.tu + 0.2, 'cam']], headPitch: [[0, 0], [T.menos - 0.3, 0.3], [T.tu + 0.2, 0]],
          pose: [[0, 'idle'], [T.menos - 0.35, 'present', { dur: 0.3 }], [T.tu + 0.25, 'open', { dur: 0.4 }]], ry: 0.18, rz: 0.03 * Math.sin(t) });
        if (hk > 0) for (const s of [-1, 1]) reach(you, s, front(you, 0.5, s * -0.18, -0.55), { pole: [s * 0.7, -1, -0.3] });
        IK.glow(you, 0.1 + 0.06 * Math.sin(t * 2), '#ffd890'); light(W3('dust', 1.5, 2, 2.5), '#ffe0b0', 1.6, 8);
        motes(headW(you), t, 26, 5, 3, 4, '#ffe0a0', 0.07, 0.25, 'glow', 0.5);
        c.focus = headW(you); } },
    // ---------------------------------------------------------------- «Sin luz. Sin calor.»: you curled up in the half-light
    end: { set: 'end',
      cam: S.cams('end', [S.orbit([0, HU - 0.3, 0], { yaw: 0.85, pitch: 0.1, d: 3.6, sx: SX(0.44), sy: 0.46, fov: 40 }, -0.3, { ease: 'io' })]),
      act(c) { const t = c.t, cl = sstep(T.calor - 0.1, T.calor + 0.3, t);
        floatYou(t, 'end', [0, -0.3, 0], { sit: 1, expr: [[0, 'sad'], [T.calor, 'tired']], at: [[0, W3('end', 4, -1, 4)], [T.calor + 0.3, W3('end', 3, -1.5, 6)]], headPitch: 0.25, pose: 'cower',
          ry: 0.6, rx: 0.1, rz: (tt) => 0.04 * Math.sin(tt * 0.7) + 0.025 * Math.sin(tt * 47) * cl });
        crossArms(you, 0.8); breath(t, T.calor, 0.9, cl);
        c.focus = headW(you); } },
    // «Y aun así...»: close on your face; you lift your eyes
    end2: { set: 'end',
      cam: S.cams('end', [S.push(null, A([0, HU - 0.3 + 0.02, 0], { yaw: 0.25, pitch: 0.04, d: 2.35, sx: 0.58, sy: 0.43, fov: 40 }), 0.9, { ease: 'io' })]),
      act(c) { const t = c.t;
        floatYou(t, 'end', [0, -0.3, 0], { sit: 1, expr: [[0, 'tired'], [T.aun + 0.1, 'neutral']], at: [[0, W3('end', 2, -2, 4)], [T.aun, W3('end', -6, 1.5, 5)]], headPitch: [[0, 0.3], [T.aun, -0.05, { dur: 0.5 }]], pose: 'cower', ry: 0.25, rz: 0.02 * Math.sin(t) });
        crossArms(you, 0.8); c.focus = headW(you); } },
    // «lo peor todavía no ha llegado»: the camera pulls away until you are a speck; far off, a black hole glows
    end3: { set: 'end',
      cam: S.cams('end', [{ fn: (u) => { const e = EIO(sstep(0, 0.85, u)), d = 3.2 * Math.pow(15 / 3.2, e); const fr = A(HD, { yaw: lerp(-0.5, -0.25, e), pitch: lerp(0.08, 0.22, e), d, sx: lerp(0.6, 0.62, e), sy: lerp(0.45, 0.52, e), fov: 40 }); return { pos: fr.pos, look: fr.look, fov: 40 }; }, meta: { move: 'pull', size: 'ms' } }]),
      act(c) { const t = c.t, k = sstep(T.peor - 0.2, T.llegado + 0.6, t);
        bhFar.visible = true; bhFar.userData.setOp(0.35 + 0.55 * k); bhFar.userData.at(t);
        floatYou(t, 'end', [0, 0, 0], { expr: [[0, 'neutral'], [T.peor, 'sad']], at: [[0, 'cam'], [T.peor + 0.4, W3('end', ...bhFar.position.toArray())]], pose: 'pocket', ry: -0.45, rz: (tt) => 0.04 * Math.sin(tt * 0.6) });
        c.focus = headW(you); } },
  };

  // ================================================================ per-shot helpers (hoisted)
  function nebAt(t, op, fray) { nebBig.userData.setOp(op); WISP.forEach((w, i) => { const p = w.p.clone().addScaledVector(w.dir, 6 * fray * (0.5 + hash(i, 409))).add(V(Math.sin(t * 0.3 + i) * 0.3, 0, 0));
    spr('smoke', W3('neb', ...p.toArray()), w.s * (1 + 0.6 * fray), { add: true, col: w.col, op: (0.3 - 0.22 * fray) * (0.8 + 0.2 * Math.sin(t + i)), rot: w.rot + t * 0.04, fog: false }); });
    BABY.forEach((p, i) => { const k = (1 - fray) * (0.6 + 0.4 * Math.sin(t * 2 + i * 1.7)); starSpr(W3('neb', ...p.toArray()), 0.25, '#ffe0c0', k, 0.7); }); }
  function domeP(s) { return W3('off', ...s.d.clone().multiplyScalar(34).toArray()); }
  function domeAt(t) { let lit = 0; DOME.forEach((s) => { const a = t - s.off, k = a < 0 ? 1 : Math.max(0, 1 - a / 0.12); lit += k; const Pw = domeP(s);
    if (k > 0) starSpr(Pw, s.s, s.col, k * (1 + 0.15 * Math.sin(t * 5 + s.s * 9))); if (a > 0 && a < 0.4) spr('ring', Pw, s.s * (1 + 4 * a / 0.4), { add: true, col: s.col, op: 0.6 * (1 - a / 0.4), fog: false }); });
    return lit / DOME.length; }
  function darkObjs(t) { DS.forEach((d, i) => { d.userData.body.rotation.y = t * 0.05 + i; }); }
  function thermoAt(t) { const cC = tempAt(t), h = tY(cC) - (TB - 0.12); liq.scale.set(1, Math.max(0.01, h), 1); const k = clamp01((15 - cC) / 288);
    liqM.color.set('#' + _c.set('#ff3a2a').lerp(new THREE.Color('#3ab0ff'), k).getHexString());
    for (let i = 0; i < 26; i++) { const y = lerp(TB - 0.4, TT, hash(i, 91)); if ((y - TB) / (TT - TB) > k * 1.2) continue; spr('dust', W3('cold', -0.22 + (hash(i, 92) - 0.5) * 0.26, y, 0.1), 0.1 + 0.08 * hash(i, 93), { col: '#f0f8ff', op: 0.85 * k, rot: i }); } }
  function bhAt(t, op = 1) { BHB.userData.setOp(op); BHB.userData.at(t); }
  function handsToMouth(t, k) { if (k <= 0) return; for (const s of [-1, 1]) reach(you, s, front(you, 0.3, s * -0.08, -0.32), { toFace: true, pole: [s * 0.9, -1, 0] }); }

  // ================================================================ sets
  const sets = {
    deep: { group: G.deep, env: IK.spaceEnv({ sunDir: [0.6, 0.5, 0.8], key: '#c8d4ff', I: 1.5, rimCol: '#9ab8ff', rim: 1.4, fill: 0.45, bloom: 0.5 }), apply: skyOn('A') },
    fab: { group: G.fab, env: IK.spaceEnv({ bloom: 0.6, bloomThreshold: 0.85 }), apply: skyOn('A') },
    stars: { group: G.stars, env: IK.spaceEnv({ sunDir: [0.7, 0.3, 0.6], key: '#d8e4ff', I: 1.5, rimCol: '#ff9a7a', rim: 1.3, fill: 0.45, bloom: 0.6 }), apply: skyOn('A') },
    neb: { group: G.neb, env: IK.spaceEnv({ sunDir: [-0.4, 0.5, 0.8], key: '#ffd8ec', I: 1.6, rimCol: '#7ad8ff', rim: 1.4, fill: 0.45, bloom: 0.6 }), apply: skyOn('A') },
    off: { group: G.off, env: IK.spaceEnv({ sunDir: [0.2, 0.9, 0.4], key: '#dfe8ff', I: 1.2, rimCol: '#9ab8ff', rim: 1.4, fill: 0.4, bloom: 0.6 }), apply: skyOn('A') },
    dark: { group: G.dark, env: IK.spaceEnv({ sunDir: [-0.6, 0.5, 0.6], key: '#9aa8ff', I: 1.1, rimCol: '#c0a8ff', rim: 1.5, fill: 0.4, bloom: 0.5 }), apply: skyOn('B') },
    darkBH: { group: G.dark, env: IK.spaceEnv({ sunDir: [-0.6, 0.5, 0.6], key: '#9aa8ff', I: 1.1, rimCol: '#c0a8ff', rim: 1.5, fill: 0.4, bloom: 0.35 }), apply: skyOn('B') },
    cold: { group: G.cold, env: { ...IK.spaceEnv({ sunDir: [-0.5, 0.6, 0.8], key: '#d8ecff', I: 1.7, rimCol: '#bfe8ff', rim: 1.5, fill: 0.5, bloom: 0.45 }), warm: -0.5 }, apply: skyOn('B') },
    debris: { group: G.debris, env: IK.spaceEnv({ sunDir: [-0.4, 0.6, 0.7], key: '#b8c4f0', I: 1.4, rimCol: '#c8b0ff', rim: 1.4, fill: 0.45, bloom: 0.45 }), apply: skyOn('B') },
    ruin: { group: G.ruin, env: IK.spaceEnv({ sunDir: [-0.5, 0.7, 0.5], key: '#b8c0f0', I: 1.5, rimCol: '#a8b8ff', rim: 1.4, fill: 0.5, bloom: 0.45 }), apply: skyOn('B') },
    bh: { group: G.bh, env: IK.spaceEnv({ sunDir: [-0.7, 0.3, 0.4], key: '#ffb880', I: 1.3, rimCol: '#ff9a5a', rim: 1.3, fill: 0.45, bloom: 0.35 }), apply: skyOn('B') },
    bhC: { group: G.bh, env: IK.spaceEnv({ sunDir: [-0.7, 0.3, 0.4], key: '#ffb880', I: 1.3, rimCol: '#ff9a5a', rim: 1.3, fill: 0.45, bloom: 0.35 }), apply: skyOn('B') },
    atoms: { group: G.atoms, env: IK.spaceEnv({ sunDir: [0.5, 0.6, 0.7], key: '#ffe8c8', I: 1.6, rimCol: '#ffd08a', rim: 1.3, fill: 0.5, bloom: 0.6 }), apply: skyOn('B') },
    atom: { group: G.atom, env: IK.spaceEnv({ sunDir: [0.5, 0.6, 0.7], key: '#fff0e0', I: 2.0, rimCol: '#8ad8ff', rim: 1.2, fill: 0.6, bloom: 0.6 }), apply: skyOn('B') },
    row: { group: G.row, env: IK.spaceEnv({ sunDir: [-0.5, 0.5, 0.7], key: '#c8d0ff', I: 1.5, rimCol: '#c8a8ff', rim: 1.3, fill: 0.5, bloom: 0.6 }), apply: skyOn('B') },
    dust: { group: G.dust, env: IK.spaceEnv({ sunDir: [0.4, 0.6, 0.7], key: '#ffe8c8', I: 1.5, rimCol: '#ffd890', rim: 1.5, fill: 0.5, bloom: 0.65 }), apply: skyOn('B') },
    end: { group: G.end, env: IK.spaceEnv({ sunDir: [-0.5, 0.4, 0.6], key: '#8a98d8', I: 0.9, rimCol: '#a8b8ff', rim: 1.6, fill: 0.4, bloom: 0.45, vig: 0.3 }), apply: skyOn('B') },
  };

  // ================================================================ cards (the chapter card in the script plus the facts, cued on their words)
  const CARDS = {
    c8: IK.card.chapter('1 BILLÓN DE AÑOS', 'CAPÍTULO 8', { size: 's', x: 0.32 }),
    n100: IK.card.count(100, 'BILLONES DE AÑOS', { cdelay: 0.05, cdur: 0.55, size: 'm', x: 0.4 }),
    k273: IK.card.count(273, null, { prefix: '−', suffix: ' °C', pill: 'CERO ABSOLUTO', pillCls: 'blue', cdelay: 0.0, cdur: 1.3, size: 'm', x: 0.5 }),
    prot: IK.card.fact('PROTONES', null, { pill: 'HIPÓTESIS', pillCls: 'blue', size: 's', x: 0.27 }),
  };
  IK.cue(tl, 'n100', T.n100 - 0.62); IK.cue(tl, 'k273', T.n273 + 0.02); IK.cue(tl, 'prot', T.protones - 0.05);
  tl.cues.sort((a, b) => a.t - b.t);

  return {
    sets, shots, cards: CARDS, css: IK.CSS, dbg: { O, you, T, CT, STAR_BLUE, BHP },
    cine: { whip: 'yaw', sway: 'shot', snapShadows: true, dof: 'auto' },
    frame(t) {
      fx.reset();
      for (const l of [LT.sun, LT.fill, LT.rim]) if (l.userData.base != null) l.intensity = l.userData.base;
      you.root.rotation.order = 'XYZ'; you.root.rotation.x = 0; you.root.rotation.z = 0; IK.resetLook(you);
      for (const s of labels) s.visible = false;
      for (const p of props) p.visible = false;
      faint.forEach((g) => { g.visible = false; });
      fabGal.forEach((g) => { g.visible = false; }); fabric.scale.set(1, 1, 1);
      blueG.visible = false; blueG.scale.setScalar(1); remnant.visible = false; rdHand.visible = false; rdHand.scale.setScalar(1); rdMany.forEach((s) => { s.visible = false; }); prox.visible = false; oldSun.visible = false;
      skyA.rotation.set(0, 0, 0);
      victim.visible = false; victim.scale.set(1, 1, 1);
      bhFar.visible = false; if (ruinPl.userData.atmo) ruinPl.userData.atmo.visible = true;
      [rowPl, rowRocks, rowDS].forEach((o) => { o.visible = true; o.scale.setScalar(1); });
      pShell.visible = true; pShell.scale.setScalar(1); pShellM.opacity = 0.5; quarks.forEach((q) => { q.visible = true; q.scale.setScalar(1); });
      // the stars switch off as the chapter goes on (rank order: one by one)
      const off = t < CT.off ? lerp(0.3, 0.45, sstep(0, CT.off, t)) : lerp(0.45, 0.985, sstep(CT.off, CT.dark + 1.2, t));
      skyA.userData.stars.userData.setOff(off); skyB.userData.stars.userData.setOff(0.93);
      skyA.userData.at(t); skyB.userData.at(t);
    },
  };
}
